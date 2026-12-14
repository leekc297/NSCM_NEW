# -*- coding: utf-8 -*-
"""배치 프로시저 속도 측정 생성기(VMO GENCAND G1|BATCH+JOB+속도+개선, 개선안 20261211204341_SELF).

배치 속도 개선 때 AI 가 _artifacts/_diagnostics/<대상>_PERF_<일자>/ 에 새로 쓰던 스크립트
(00_fetch 원문 받기, 02_hist 실행 이력, 07_measure_full 측정, 결과 대조)를 하위 명령 4개로 대신함.

  python -u tools/Gen/batch_perf_bench.py fetch <PROC>... --dir <작업폴더> [--owner SCM_MGR]
  python -u tools/Gen/batch_perf_bench.py hist  <PROC> [--dir .] [--days 14] [--owner SCM_MGR]
  python -u tools/Gen/batch_perf_bench.py run   <PROC> --args args.json --result-sql result.sql --label <라벨>
                                                [--agg] [--bind k=v ...] [--ds0] [--timeout 600] [--dir .] [--top 15]
  python -u tools/Gen/batch_perf_bench.py diff  <전 json> <후 json>
  python tools/Gen/batch_perf_bench.py --selftest          DB 없이 인자 대조, 해시 문장, diff 표 시험

<PROC> = 프로시저 이름 또는 PKG.PROC. args.json = {"P_PLAN_CYCLE":"WEEKLY", ...}(키 = ALL_ARGUMENTS 인자 이름, 대소문자 무시).
OUT 인자는 넣지 않음(자동으로 받음). 기본값 없는 IN 인자가 빠지거나 없는 인자 이름이 있으면 입력 오류.
result.sql = 실행 뒤 결과를 읽는 SELECT 1개. 기본은 그 SELECT 를 감싸 행 수, ORA_HASH 합(모든 칸 '|' 연결), 수량 합(--qty-col, 기본 QTY/Q 칸)을 셈.
--agg = result.sql 이 (행 수, 해시, 수량 합) 1행을 직접 돌려줌(07_measure_full.py 방식).
result.sql 의 :이름 바인드는 --bind 값, 없으면 args.json 같은 이름 값으로 채움.

넣지 않은 일: DDL, 컴파일, COMMIT, 메일, git 원격 작업. run 은 끝에 ROLLBACK 함.
COMMIT 하는 본 프로시저를 run 으로 돌리면 프로시저 안 COMMIT 은 막지 못함. COMMIT 을 뺀 시험 사본으로 잼(매뉴얼 S3).
접속: tools/Analysis/perf_check/perf_check.connect() 그대로.
종료 코드: 0 정상, 1 실행 오류(DB 오류, 시간 초과), 2 입력 오류(프로시저 없음, 인자 불일치, SELECT 아님, 파일 없음).
"""
import sys, os, io, re, json, time, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
TOP_DEFAULT = 15


class InputError(Exception):
    pass


# ---------- 순수 함수(DB 없음) ----------
def parse_name(s):
    m = re.fullmatch(r'([A-Za-z0-9_$#]+)(?:\.([A-Za-z0-9_$#]+))?', (s or '').strip())
    if not m:
        raise InputError('이름 형식 틀림: %r' % s)
    a, b = m.group(1).upper(), (m.group(2) or '').upper()
    return (a, b) if b else (None, a)          # (패키지, 프로시저)


def match_args(arg_rows, given):
    """arg_rows = [(이름, IN_OUT, DATA_TYPE, DEFAULTED)], given = dict. 반환 (in 바인드 dict, out 목록[(이름, 형)])."""
    g = {str(k).upper(): v for k, v in (given or {}).items()}
    names = [r[0] for r in arg_rows if r[0]]
    unknown = sorted(k for k in g if k not in names)
    if unknown:
        raise InputError('ALL_ARGUMENTS 에 없는 인자: %s (있는 인자 %s)' % (', '.join(unknown), ', '.join(names)))
    ins, outs, missing = {}, [], []
    for name, io_, dt, dflt in arg_rows:
        if not name:
            continue
        if io_ == 'OUT':
            if name in g:
                raise InputError('OUT 인자는 args.json 에 넣지 않음: %s' % name)
            outs.append((name, dt))
            continue
        if io_ == 'IN/OUT':
            raise InputError('IN/OUT 인자는 지원하지 않음: %s' % name)
        if name in g:
            ins[name] = g[name]
        elif (dflt or 'N') != 'Y':
            missing.append(name)
    if missing:
        raise InputError('기본값 없는 IN 인자 빠짐: %s' % ', '.join(missing))
    return ins, outs


def check_select(sql):
    body = re.sub(r'/\*.*?\*/', ' ', sql or '', flags=re.S)
    body = re.sub(r'--[^\n]*', ' ', body).strip().rstrip(';').strip()
    if not re.match(r'(?is)^(SELECT|WITH)\b', body):
        raise InputError('result.sql 이 SELECT 가 아님')
    if ';' in body:
        raise InputError('result.sql 에 문장이 2개 이상임')
    return body


def bind_names(sql):
    s = re.sub(r"'(?:[^']|'')*'", "''", sql)
    return sorted(set(n.upper() for n in re.findall(r'(?<![:\w]):([A-Za-z_][A-Za-z0-9_]*)', s)))


def resolve_binds(names, binds, args):
    a = {str(k).upper(): v for k, v in (args or {}).items()}
    b = {str(k).upper(): v for k, v in (binds or {}).items()}
    out, missing = {}, []
    for n in names:
        if n in b:
            out[n] = b[n]
        elif n in a:
            out[n] = a[n]
        elif 'P_' + n in a:
            out[n] = a['P_' + n]
        else:
            missing.append(n)
    if missing:
        raise InputError('result.sql 바인드 값 없음: %s (--bind 이름=값)' % ', '.join(missing))
    return out


def hash_sql(body, cols, qty_col=None):
    """cols = [(이름, 형)]. 행 수, ORA_HASH 합, 수량 합 SELECT."""
    if not cols:
        raise InputError('result.sql 칸 없음')
    parts = []
    for n, t in cols:
        q = '"%s"' % n.replace('"', '')
        parts.append("TO_CHAR(%s,'YYYYMMDDHH24MISS')" % q if t == 'DATE' else q)
    names = [n.upper() for n, _ in cols]
    qc = (qty_col or '').upper()
    if not qc:
        qc = next((c for c in ('QTY', 'Q') if c in names), '')
    elif qc not in names:
        raise InputError('--qty-col 칸 없음: %s (칸 %s)' % (qc, ', '.join(names)))
    qexpr = 'SUM("%s")' % cols[names.index(qc)][0] if qc else 'NULL'
    return ("SELECT COUNT(*), SUM(ORA_HASH(%s)), %s FROM (\n%s\n)" % ("||'|'||".join(parts), qexpr, body)), qc


def top_stmts(pre, post, top=TOP_DEFAULT):
    """pre = {(sql_id, child): (ela, gets, rows)}, post = [(sql_id, child, plan, line, ela, gets, rows)]."""
    out = []
    for sid, ch, ph, ln, e, g, rp in post:
        e0, g0, r0 = pre.get((sid, ch), (0, 0, 0))
        if (e or 0) - e0 > 0:
            out.append({'sec': round(((e or 0) - e0) / 1e6, 2), 'sql_id': sid, 'plan': ph, 'line': ln,
                        'gets': (g or 0) - g0, 'rows': (rp or 0) - r0})
    out.sort(key=lambda x: -x['sec'])
    return out[:top]


def _num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def diff_runs(a, b):
    ra, rb = a.get('result') or {}, b.get('result') or {}
    keys = ('rows', 'hash', 'qtysum')
    same = {}
    for k in keys:
        x, y = ra.get(k), rb.get(k)
        if k == 'qtysum' and _num(x) is not None and _num(y) is not None:
            same[k] = abs(_num(x) - _num(y)) <= 1e-6 * max(1.0, abs(_num(x)))
        else:
            same[k] = (x == y)
    lines = ['| 항목 | 전 (%s) | 후 (%s) | 일치 |' % (a.get('label', ''), b.get('label', '')), '|---|---|---|---|']
    for k in keys:
        lines.append('| %s | %s | %s | %s |' % (k, ra.get(k), rb.get(k), 'Y' if same[k] else 'N'))
    for k in ('elapsed_sec', 'logical_reads', 'temp_writes'):
        lines.append('| %s | %s | %s | - |' % (k, a.get(k), b.get(k)))
    ok = all(same.values())
    lines.append('결과 %d/3 일치%s' % (sum(same.values()), '' if ok else ' (불일치)'))
    return ok, same, '\n'.join(lines)


# ---------- DB ----------
def _connect():
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'Analysis', 'perf_check'))
    import perf_check as P
    return P.connect()


def _obj_id(c, owner, pkg, proc):
    if pkg:
        c.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER=:o AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'", o=owner, n=pkg)
    else:
        c.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER=:o AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", o=owner, n=proc)
    r = c.fetchone()
    if not r:
        raise InputError('프로시저 없음: %s.%s' % (owner, (pkg + '.' if pkg else '') + proc))
    return r[0]


def _arg_rows(c, owner, pkg, proc):
    c.execute("""SELECT ARGUMENT_NAME, IN_OUT, DATA_TYPE, DEFAULTED, NVL(OVERLOAD,'0'), POSITION FROM ALL_ARGUMENTS
                 WHERE OWNER=:o AND OBJECT_NAME=:n AND NVL(PACKAGE_NAME,'~')=NVL(:p,'~') AND DATA_LEVEL=0 ORDER BY OVERLOAD, POSITION""",
              o=owner, n=proc, p=pkg)
    rows = c.fetchall()
    if len(set(r[4] for r in rows)) > 1:
        raise InputError('오버로드가 있는 프로시저는 지원하지 않음: %s' % proc)
    return [r[:4] for r in rows]


def cmd_fetch(names, d, owner):
    os.makedirs(d, exist_ok=True)
    t, c = _connect()
    out = {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'owner': owner, 'objects': []}
    for s in names:
        pkg, proc = parse_name(s)
        obj = pkg or proc
        c.execute("SELECT OBJECT_TYPE, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'), STATUS FROM ALL_OBJECTS WHERE OWNER=:o AND OBJECT_NAME=:n AND OBJECT_TYPE IN ('PROCEDURE','FUNCTION','PACKAGE','PACKAGE BODY') ORDER BY OBJECT_TYPE", o=owner, n=obj)
        metas = c.fetchall()
        if not metas:
            raise InputError('객체 없음: %s.%s' % (owner, obj))
        e = {'name': s.upper(), 'types': []}
        for typ, ddl, st in metas:
            c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER=:o AND NAME=:n AND TYPE=:t ORDER BY LINE", o=owner, n=obj, t=typ)
            src = [r[0] or '' for r in c.fetchall()]
            c.execute("SELECT SUM(ORA_HASH(TEXT)) FROM ALL_SOURCE WHERE OWNER=:o AND NAME=:n AND TYPE=:t", o=owner, n=obj, t=typ)
            h = c.fetchone()[0]
            suffix = {'PACKAGE': '.SPEC', 'PACKAGE BODY': '.BODY'}.get(typ, '')
            fn = '%s%s.ASIS.sql' % (obj, suffix)
            with open(os.path.join(d, fn), 'w', encoding='utf-8', newline='') as f:
                f.write(''.join(src))
            e['types'].append({'type': typ, 'last_ddl': ddl, 'status': st, 'lines': len(src), 'orahash': h, 'file': fn})
            print('%s %s lines=%d ddl=%s status=%s orahash=%s -> %s' % (obj, typ, len(src), ddl, st, h, fn), flush=True)
        c.execute("""SELECT ARGUMENT_NAME, IN_OUT, DATA_TYPE, DEFAULTED, POSITION FROM ALL_ARGUMENTS
                     WHERE OWNER=:o AND OBJECT_NAME=:n AND NVL(PACKAGE_NAME,'~')=NVL(:p,'~') AND DATA_LEVEL=0 ORDER BY OVERLOAD, POSITION""",
                  o=owner, n=proc, p=pkg)
        e['arguments'] = [dict(zip(('name', 'in_out', 'type', 'defaulted', 'position'), r)) for r in c.fetchall()]
        c.execute("SELECT REFERENCED_OWNER, REFERENCED_NAME, REFERENCED_TYPE FROM ALL_DEPENDENCIES WHERE OWNER=:o AND NAME=:n AND REFERENCED_OWNER NOT IN ('SYS','PUBLIC') ORDER BY 3, 2", o=owner, n=obj)
        e['references'] = [dict(zip(('owner', 'name', 'type'), r)) for r in c.fetchall()]
        c.execute("SELECT OWNER, NAME, TYPE FROM ALL_DEPENDENCIES WHERE REFERENCED_OWNER=:o AND REFERENCED_NAME=:n ORDER BY 3, 2", o=owner, n=obj)
        e['callers'] = [dict(zip(('owner', 'name', 'type'), r)) for r in c.fetchall()]
        print('  args=%d refs=%d callers=%d' % (len(e['arguments']), len(e['references']), len(e['callers'])), flush=True)
        out['objects'].append(e)
    t.rollback()
    p = os.path.join(d, 'fetch.json')
    json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
    print('saved', p)
    return 0


def cmd_hist(name, d, days, owner):
    os.makedirs(d, exist_ok=True)
    pkg, proc = parse_name(name)
    t, c = _connect()
    t.call_timeout = 180 * 1000
    oid = _obj_id(c, owner, pkg, proc)
    out = {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'name': name.upper(), 'object_id': oid, 'days': days}
    prog = proc if not pkg else pkg + '.' + proc
    try:
        c.execute("""SELECT * FROM (SELECT TO_CHAR(CREATION_DATE,'YYYY-MM-DD HH24:MI:SS'), LOG_TYPE, SUBSTR(DESCRIPTION,1,300), CREATED_BY
                     FROM %s.SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME IN (:a,:b) ORDER BY CREATION_DATE DESC) WHERE ROWNUM<=60""" % owner, a=proc, b=prog)
        out['batch_log'] = [dict(zip(('at', 'type', 'desc', 'by'), r)) for r in c.fetchall()]
    except Exception as e:  # noqa: BLE001
        out['batch_log_error'] = str(e).splitlines()[0]
    try:
        c.execute("""SELECT MODULE, SQL_ID, SQL_PLAN_HASH_VALUE, COUNT(*)*10 SEC, COUNT(DISTINCT SESSION_ID||','||SESSION_SERIAL#) SESS,
                            TO_CHAR(MIN(SAMPLE_TIME),'YYYY-MM-DD HH24:MI'), TO_CHAR(MAX(SAMPLE_TIME),'YYYY-MM-DD HH24:MI')
                       FROM DBA_HIST_ACTIVE_SESS_HISTORY
                      WHERE SNAP_ID >= (SELECT NVL(MIN(SNAP_ID),0) FROM DBA_HIST_SNAPSHOT WHERE BEGIN_INTERVAL_TIME > SYSDATE - :d)
                        AND SAMPLE_TIME > SYSDATE - :d AND (PLSQL_ENTRY_OBJECT_ID = :o OR PLSQL_OBJECT_ID = :o)
                      GROUP BY MODULE, SQL_ID, SQL_PLAN_HASH_VALUE ORDER BY 4 DESC FETCH FIRST 30 ROWS ONLY""", d=days, o=oid)
        out['ash'] = [dict(zip(('module', 'sql_id', 'plan', 'sec', 'sessions', 'from', 'to'), r)) for r in c.fetchall()]
    except Exception as e:  # noqa: BLE001
        out['ash_error'] = str(e).splitlines()[0]
    t.rollback()
    for r in out.get('batch_log', [])[:10]:
        print('  log %s | %s | %s' % (r['at'], r['type'], (r['desc'] or '')[:100]))
    for r in out.get('ash', [])[:15]:
        print('  ash %s sql=%s plan=%s sec=%s sess=%s' % (r['module'], r['sql_id'], r['plan'], r['sec'], r['sessions']))
    for k in ('batch_log_error', 'ash_error'):
        if k in out:
            print('  %s %s' % (k, out[k]))
    p = os.path.join(d, 'hist.json')
    json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
    print('log=%d ash=%d saved %s' % (len(out.get('batch_log', [])), len(out.get('ash', [])), p))
    return 0


def _stats(c):
    c.execute("SELECT N.NAME, M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC#=M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical writes direct temporary tablespace')")
    return dict(c.fetchall())


def cmd_run(name, o):
    pkg, proc = parse_name(name)
    if not os.path.isfile(o.args):
        raise InputError('args.json 없음: %s' % o.args)
    if not os.path.isfile(o.result_sql):
        raise InputError('result.sql 없음: %s' % o.result_sql)
    given = json.load(open(o.args, encoding='utf-8-sig'))
    if not isinstance(given, dict):
        raise InputError('args.json 은 {"인자":"값"} 형식')
    body = check_select(open(o.result_sql, encoding='utf-8-sig').read())
    binds = resolve_binds(bind_names(body), dict(kv.split('=', 1) for kv in (o.bind or [])), given)
    t, c = _connect()
    t.call_timeout = int(o.timeout) * 1000
    c.execute("ALTER SESSION SET CURRENT_SCHEMA = %s" % o.owner)
    oid = _obj_id(c, o.owner, pkg, proc)
    ins, outs = match_args(_arg_rows(c, o.owner, pkg, proc), given)
    log_path = os.path.join(o.dir, 'run_%s.log' % o.label)
    os.makedirs(o.dir, exist_ok=True)
    log = open(log_path, 'w', encoding='utf-8')

    def w(s):
        line = '%s %s' % (datetime.datetime.now().strftime('%H:%M:%S'), s)
        print(line, flush=True)
        log.write(line + '\n')
        log.flush()
    if o.ds0:
        c.execute("ALTER SESSION SET optimizer_dynamic_sampling = 0")
    tag = 'PERF_' + o.label
    c.execute("BEGIN DBMS_APPLICATION_INFO.SET_MODULE(:m, :a); DBMS_SESSION.SET_IDENTIFIER(:m); END;", m=tag[:48], a=proc[:32])
    s0 = _stats(c)
    c.execute("SELECT SQL_ID, CHILD_NUMBER, ELAPSED_TIME, BUFFER_GETS, ROWS_PROCESSED FROM V$SQL WHERE PROGRAM_ID=:o", o=oid)
    pre = {(r[0], r[1]): (r[2], r[3], r[4]) for r in c.fetchall()}
    full = (pkg + '.' if pkg else '') + proc
    w('proc=%s oid=%s args=%s ds0=%s module=%s' % (full, oid, ins, bool(o.ds0), tag))
    vars_, bnd = {}, dict(('i_' + k, v) for k, v in ins.items())
    for n, dt in outs:
        vars_[n] = c.var(float if dt in ('NUMBER', 'BINARY_INTEGER', 'PLS_INTEGER', 'FLOAT') else
                         (datetime.datetime if dt == 'DATE' else str), *(() if dt != 'VARCHAR2' else (4000,)))
        bnd['o_' + n] = vars_[n]
    call = 'BEGIN %s(%s); END;' % (full, ', '.join(['%s=>:i_%s' % (k, k) for k in ins] + ['%s=>:o_%s' % (n, n) for n, _ in outs]))
    t0 = time.time()
    c.execute(call, bnd)
    el = time.time() - t0
    s1 = _stats(c)
    ret = {n: v.getvalue() for n, v in vars_.items()}
    lr = s1.get('session logical reads', 0) - s0.get('session logical reads', 0)
    tw = s1.get('physical writes direct temporary tablespace', 0) - s0.get('physical writes direct temporary tablespace', 0)
    w('elapsed=%.1f out=%s gets=%s tempwrites=%s' % (el, ret, lr, tw))
    c.execute("SELECT SQL_ID, CHILD_NUMBER, PLAN_HASH_VALUE, PROGRAM_LINE#, ELAPSED_TIME, BUFFER_GETS, ROWS_PROCESSED FROM V$SQL WHERE PROGRAM_ID=:o", o=oid)
    stmts = top_stmts(pre, c.fetchall(), o.top)
    for x in stmts:
        w('  stmt sec=%s sql=%s plan=%s line=%s gets=%s rows=%s' % (x['sec'], x['sql_id'], x['plan'], x['line'], x['gets'], x['rows']))
    t1 = time.time()
    if o.agg:
        c.execute(body, binds)
        r = c.fetchone() or (None, None, None)
        if len(r) < 3:
            raise InputError('--agg 인데 result.sql 칸이 3개 미만')
        qc = '(result.sql)'
    else:
        c.execute('SELECT * FROM (\n%s\n) WHERE 1=0' % body, binds)
        cols = [(d[0], getattr(d[1], 'name', str(d[1])).replace('DB_TYPE_', '')) for d in c.description]
        sql, qc = hash_sql(body, cols, o.qty_col)
        c.execute(sql, binds)
        r = c.fetchone()
    res = {'rows': r[0], 'hash': r[1], 'qtysum': r[2], 'qty_col': qc, 'sec': round(time.time() - t1, 1)}
    w('final rows,hash,qtysum=%s' % ((r[0], r[1], r[2]),))
    t.rollback()
    w('rollback done')
    out = {'label': o.label, 'proc': full, 'object_id': oid, 'args': ins, 'binds': binds, 'ds0': bool(o.ds0),
           'elapsed_sec': round(el, 1), 'out': ret, 'logical_reads': lr, 'temp_writes': tw, 'stmts': stmts, 'result': res,
           'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
    p = os.path.join(o.dir, 'run_%s.json' % o.label)
    json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
    w('saved %s' % p)
    return 0


def cmd_diff(a, b):
    for p in (a, b):
        if not os.path.isfile(p):
            raise InputError('파일 없음: %s' % p)
    ok, _, table = diff_runs(json.load(open(a, encoding='utf-8')), json.load(open(b, encoding='utf-8')))
    print(table)
    return 0


# ---------- 자기 시험 ----------
def selftest():
    res = []

    def chk(name, cond):
        res.append(bool(cond))
        print('%s %s' % ('PASS' if cond else 'FAIL', name))

    def raises(f):
        try:
            f()
        except InputError:
            return True
        return False
    rows = [('P_PLAN_CYCLE', 'IN', 'VARCHAR2', 'N'), ('P_PLAN_ID', 'IN', 'VARCHAR2', 'N'),
            ('P_USER_ID', 'IN', 'VARCHAR2', 'Y'), ('O_RETURN', 'OUT', 'NUMBER', 'N')]
    ins, outs = match_args(rows, {'p_plan_cycle': 'WEEKLY', 'P_PLAN_ID': '1457'})
    chk('인자 대조 소문자 키, 기본값 인자 생략', ins == {'P_PLAN_CYCLE': 'WEEKLY', 'P_PLAN_ID': '1457'} and outs == [('O_RETURN', 'NUMBER')])
    chk('없는 인자 = 입력 오류', raises(lambda: match_args(rows, {'P_PLAN_CYCLE': 'W', 'P_PLAN_ID': '1', 'P_X': 1})))
    chk('기본값 없는 인자 빠짐 = 입력 오류', raises(lambda: match_args(rows, {'P_PLAN_CYCLE': 'W'})))
    chk('OUT 인자 넣음 = 입력 오류', raises(lambda: match_args(rows, {'P_PLAN_CYCLE': 'W', 'P_PLAN_ID': '1', 'O_RETURN': 1})))
    chk('이름 PKG.PROC', parse_name('pkg_a.pr_b') == ('PKG_A', 'PR_B') and parse_name('PR_X') == (None, 'PR_X'))
    chk('이름 틀림 = 입력 오류', raises(lambda: parse_name('A B')))
    chk('SELECT 통과', check_select('/* c */ SELECT 1 FROM DUAL;') == 'SELECT 1 FROM DUAL')
    chk('WITH 통과', check_select('WITH a AS (SELECT 1 x FROM DUAL) SELECT * FROM a').startswith('WITH'))
    chk('DELETE = 입력 오류', raises(lambda: check_select('DELETE FROM T')))
    chk('문장 2개 = 입력 오류', raises(lambda: check_select('SELECT 1 FROM DUAL; SELECT 2 FROM DUAL')))
    chk('바인드 이름(문자열 안 제외)', bind_names("SELECT ':x' FROM T WHERE A=:pet AND B=:Div") == ['DIV', 'PET'])
    chk('바인드 채움 --bind 우선, P_ 접두', resolve_binds(['PET', 'DIVISION_ID'], {'pet': '20260901'}, {'P_DIVISION_ID': '81'}) == {'PET': '20260901', 'DIVISION_ID': '81'})
    chk('바인드 없음 = 입력 오류', raises(lambda: resolve_binds(['Z'], {}, {})))
    s, qc = hash_sql('SELECT A, D, QTY FROM T', [('A', 'VARCHAR'), ('D', 'DATE'), ('QTY', 'NUMBER')])
    chk('해시 문장 칸 연결, DATE 형식, 수량 칸 자동', qc == 'QTY' and "\"A\"||'|'||TO_CHAR(\"D\",'YYYYMMDDHH24MISS')||'|'||\"QTY\"" in s and 'SUM("QTY")' in s and s.startswith('SELECT COUNT(*), SUM(ORA_HASH('))
    s2, qc2 = hash_sql('SELECT A FROM T', [('A', 'VARCHAR')])
    chk('수량 칸 없으면 NULL', qc2 == '' and ', NULL FROM' in s2)
    chk('--qty-col 없는 칸 = 입력 오류', raises(lambda: hash_sql('SELECT A FROM T', [('A', 'VARCHAR')], 'Q')))
    pre = {('s1', 0): (1000000, 10, 5)}
    st = top_stmts(pre, [('s1', 0, 11, 97, 3500000, 110, 9), ('s2', 0, 22, 50, 500000, 5, 1), ('s3', 0, 33, 60, 0, 0, 0)], 15)
    chk('문장 차이 상위(초 내림차순, 0초 제외)', [x['sql_id'] for x in st] == ['s1', 's2'] and st[0]['sec'] == 2.5 and st[0]['gets'] == 100 and st[0]['rows'] == 4)
    a = {'label': 'OLD', 'elapsed_sec': 120.0, 'result': {'rows': 1592850, 'hash': 3422755540530479, 'qtysum': -5519119272.040469}}
    b = {'label': 'NEW', 'elapsed_sec': 67.3, 'result': {'rows': 1592850, 'hash': 3422755540530479, 'qtysum': -5519119272.04047}}
    ok, same, table = diff_runs(a, b)
    chk('diff 일치 3/3(수량 합 소수 끝자리 차이 허용)', ok and '결과 3/3 일치' in table and '| elapsed_sec | 120.0 | 67.3 | - |' in table)
    b2 = dict(b, result=dict(b['result'], hash=1))
    ok2, same2, table2 = diff_runs(a, b2)
    chk('diff 해시 불일치 표시', not ok2 and not same2['hash'] and '| hash | 3422755540530479 | 1 | N |' in table2 and '2/3 일치 (불일치)' in table2)
    print('ALL PASS' if all(res) else 'SOME FAIL  PASS %d  FAIL %d' % (res.count(True), res.count(False)))
    return 0 if all(res) else 1


def main(argv):
    import argparse
    if argv[:1] == ['--selftest']:
        return selftest()
    ap = argparse.ArgumentParser(prog='batch_perf_bench.py')
    sp = ap.add_subparsers(dest='cmd', required=True)
    f = sp.add_parser('fetch'); f.add_argument('names', nargs='+'); f.add_argument('--dir', required=True); f.add_argument('--owner', default='SCM_MGR')
    h = sp.add_parser('hist'); h.add_argument('name'); h.add_argument('--dir', default='.'); h.add_argument('--days', type=int, default=14); h.add_argument('--owner', default='SCM_MGR')
    r = sp.add_parser('run'); r.add_argument('name'); r.add_argument('--args', required=True); r.add_argument('--result-sql', required=True)
    r.add_argument('--label', required=True); r.add_argument('--agg', action='store_true'); r.add_argument('--bind', action='append')
    r.add_argument('--qty-col'); r.add_argument('--ds0', action='store_true'); r.add_argument('--timeout', type=int, default=600)
    r.add_argument('--dir', default='.'); r.add_argument('--top', type=int, default=TOP_DEFAULT); r.add_argument('--owner', default='SCM_MGR')
    d = sp.add_parser('diff'); d.add_argument('a'); d.add_argument('b')
    o = ap.parse_args(argv)
    if o.cmd == 'run' and not re.fullmatch(r'[A-Za-z0-9_]+', o.label):
        raise InputError('--label 은 영문, 숫자, _ 만')
    if o.cmd == 'fetch':
        return cmd_fetch(o.names, o.dir, o.owner.upper())
    if o.cmd == 'hist':
        return cmd_hist(o.name, o.dir, o.days, o.owner.upper())
    if o.cmd == 'run':
        o.owner = o.owner.upper()
        return cmd_run(o.name, o)
    return cmd_diff(o.a, o.b)


if __name__ == '__main__':
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace', line_buffering=True)
    except Exception:  # noqa: BLE001
        pass
    try:
        sys.exit(main(sys.argv[1:]))
    except InputError as e:
        print('입력 오류: %s' % e)
        sys.exit(2)
    except SystemExit:
        raise
    except Exception as e:  # noqa: BLE001
        print('실행 오류: %s' % str(e).splitlines()[0] if str(e) else repr(e))
        sys.exit(1)
