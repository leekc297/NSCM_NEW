# -*- coding: utf-8 -*-
"""PKG 조회 속도 개선 측정 생성기(VMO GENCAND G1|조회+속도+개선, 개선안 20261209232854_SELF).

조회 속도 개선 요청 때 AI 가 Doc/PERF_점검/UI/<ID>/_work 에 새로 쓰던 측정 스크립트
(s1_info 호출 이력, s2_dump 원문 저장, s3_run/s13_base 조건별 측정, pickle 대조)를 하위 명령 4개로 대신함.

  python -u tools/Gen/pkg_perf_bench.py calls <PKG> [--proc P] [--out cases.json] [--max 60] [--span 2000000] [--step 200000]
  python -u tools/Gen/pkg_perf_bench.py dump  <PKG> [--dir .] [--owner SCM_MGR]
  python -u tools/Gen/pkg_perf_bench.py run   <PKG.PROC> --cases cases.json --out result.json [--no-sql] [--top 25]
                                            [--repeat 2] [--arraysize 1000] [--session "ALTER SESSION SET ..."]...
  python -u tools/Gen/pkg_perf_bench.py diff  <전 json> <후 json>
  python -u tools/Gen/pkg_perf_bench.py plan  <SQL_ID> [자식번호...]   자식 커서, 갈린 이유, 실행 계획
(개선안 20261211204345_SELF: SCP0027 측정 03_measure 반복·세션 설정, 04_fetchsize, 13_plan, 셋째 결과 커서 대조 추가)
  python tools/Gen/pkg_perf_bench.py --selftest          DB 없이 해시, diff, 인자 검사 시험

넣지 않은 일: DDL, 패키지 컴파일, 커밋, 메일, git 원격 작업. run 은 조건마다 rollback 함.
접속: tools/DbConn/dbconn.connect('tobe'), call_timeout 600000.
종료 코드: 0 정상, 1 diff 불일치 또는 실행 오류, 2 입력 오류(PKG 없음, cases 빔, 인자 틀림).
cases 형식: [[인자...], ...] 또는 [{"args":[인자...]}, ...](s13_base 결과 json 그대로 받음). '' 와 null 은 NULL 로 넘김.
결과 행 형식은 s13_base.py 와 같음(args, rows, hash, shash, res, proc, fetch) + sql(v$sql 차이 상위).
"""
import sys, os, io, re, json, time, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
CALL_SQL_ID = 'com.lgcns.nscm.callProc'


class InputError(Exception):
    pass


# ---------- 순수 함수(DB 없음) ----------
def row_hash(rows):
    return hashlib.md5(repr(rows).encode()).hexdigest()


def set_hash(rows):
    return hashlib.md5(repr(sorted(rows, key=repr)).encode()).hexdigest()


def parse_name(s, need_proc):
    m = re.fullmatch(r'([A-Za-z0-9_$#]+)(?:\.([A-Za-z0-9_$#]+))?', (s or '').strip())
    if not m:
        raise InputError('이름 형식 틀림: %r (PKG 또는 PKG.PROC)' % s)
    pkg, proc = m.group(1).upper(), (m.group(2) or '').upper()
    if need_proc and not proc:
        raise InputError('PKG.PROC 형식이 필요함: %r' % s)
    return pkg, proc


def parse_call_args(text):
    """'{call PKG.P( 'a', NULL, '', 12)}' 에서 인자 목록을 뽑음. NULL 은 None, 숫자는 문자열."""
    m = re.search(r'\(\s*(.*)\)\s*\}?\s*$', text or '', re.S)
    if not m:
        return None
    body, out, i, n = m.group(1), [], 0, len(m.group(1))
    while i < n:
        ch = body[i]
        if ch in ' \t\r\n,':
            i += 1
            continue
        if ch == "'":
            j, buf = i + 1, []
            while j < n:
                if body[j] == "'" and j + 1 < n and body[j + 1] == "'":
                    buf.append("'"); j += 2; continue
                if body[j] == "'":
                    break
                buf.append(body[j]); j += 1
            out.append(''.join(buf)); i = j + 1
            continue
        j = i
        while j < n and body[j] != ',':
            j += 1
        tok = body[i:j].strip(); i = j
        out.append(None if tok.upper() == 'NULL' else tok)
    return out


def load_cases(obj):
    if isinstance(obj, dict) and 'cases' in obj:
        obj = obj['cases']
    if not isinstance(obj, list) or not obj:
        raise InputError('cases 가 비었음')
    res = []
    for k, c in enumerate(obj):
        a = c.get('args') if isinstance(c, dict) else c
        if not isinstance(a, list):
            raise InputError('cases[%d] 에 인자 목록 없음' % k)
        res.append(a)
    return res


def bind_args(case, sig):
    """sig = [(이름, in_out, data_type)] 위치 순. IN 은 case 에서 차례로(모자라면 None), OUT 은 표시만."""
    ins = [s for s in sig if s[1] == 'IN']
    if len(case) > len(ins):
        raise InputError('조건 인자 %d개가 IN 인자 %d개보다 많음' % (len(case), len(ins)))
    vals, k = [], 0
    for s in sig:
        if s[1] == 'IN':
            v = case[k] if k < len(case) else None
            vals.append(None if v == '' else v); k += 1
        else:
            vals.append(('OUT', s[2]))
    return vals


def check_session_sql(items):
    """run --session 값 검사. ALTER SESSION SET 한 문장만 받음(03_measure NOFB, KO 비교용)."""
    out = []
    for s in items:
        s2 = (s or '').strip().rstrip(';').strip()
        if not re.match(r'(?is)ALTER\s+SESSION\s+SET\s+\S', s2) or ';' in s2:
            raise InputError('--session 은 ALTER SESSION SET 한 문장만 받음: %r' % s)
        out.append(s2)
    return out


def diff_results(a, b):
    lines, bad = [], 0
    n = max(len(a), len(b))
    lines.append('n | args | rows 전/후 | hash | shash | res | proc 전→후 | fetch 전→후')
    for i in range(n):
        x = a[i] if i < len(a) else None
        y = b[i] if i < len(b) else None
        if x is None or y is None:
            bad += 1; lines.append('%d | 한쪽 없음 | - | - | - | - | - | -' % (i + 1)); continue
        same_args = x.get('args') == y.get('args')
        # res_more = 셋째 이후 결과 커서(SCP0027 RC3 등). 'res' 칸 대조에 같이 넣음
        eq = [x.get(k) == y.get(k) for k in ('rows', 'hash', 'shash')] + [
            x.get('res') == y.get('res') and x.get('res_more') == y.get('res_more')]
        ok = same_args and all(eq)
        bad += 0 if ok else 1
        lines.append('%d | %s | %s/%s | %s | %s | %s | %s→%s | %s→%s%s' % (
            i + 1, ','.join('' if v is None else str(v) for v in (x.get('args') or []))[:60],
            x.get('rows'), y.get('rows'), *['같음' if e else '다름' for e in eq[1:]],
            x.get('proc'), y.get('proc'), x.get('fetch'), y.get('fetch'),
            '' if same_args else ' (조건 다름)'))
    sa = sum(float(r.get('proc') or 0) + float(r.get('fetch') or 0) for r in a)
    sb = sum(float(r.get('proc') or 0) + float(r.get('fetch') or 0) for r in b)
    lines.append('일치 %d/%d · 합계 초 %.2f → %.2f' % (n - bad, n, sa, sb))
    return bad, lines


# ---------- DB ----------
def connect(timeout_ms=600000):
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))
    import dbconn
    t = dbconn.connect('tobe'); t.call_timeout = timeout_ms
    return t


def q(c, sql, **k):
    t0 = time.time(); c.execute(sql, **k); r = c.fetchall()
    print('  [%.2fs] %d행' % (time.time() - t0, len(r)), flush=True)
    return r


def pkg_exists(c, owner, pkg):
    return q(c, "select count(*) from all_objects where owner=:o and object_name=:p and object_type='PACKAGE'", o=owner, p=pkg)[0][0] > 0


def signature(c, owner, pkg, proc):
    rows = q(c, "select nvl(overload,'0'), position, argument_name, in_out, data_type from all_arguments "
                "where owner=:o and package_name=:p and object_name=:n and data_level=0 and position>0 "
                "order by nvl(overload,'0'), position", o=owner, p=pkg, n=proc)
    if not rows:
        raise InputError('%s.%s.%s 인자 정보 없음(프로시저 없음)' % (owner, pkg, proc))
    ovs = sorted(set(r[0] for r in rows))
    if len(ovs) > 1:
        print('  overload %d개 · 첫 overload %s 사용' % (len(ovs), ovs[0]), flush=True)
    return [(r[2], r[3], r[4]) for r in rows if r[0] == ovs[0]]


def cmd_calls(a):
    pkg, proc = parse_name(a.name, False)
    proc = (a.proc or proc or '').upper()
    t = connect(60000); c = t.cursor()
    if not pkg_exists(c, a.owner, pkg):
        raise InputError('%s.%s 패키지 없음' % (a.owner, pkg))
    mx = q(c, 'select max(log_seq) from scm_com_sql_log')[0][0] or 0
    pat = '%' + pkg + '.' + (proc or '') + '%'
    hi, got = mx, []
    while hi > mx - a.span and len(got) < a.max:
        lo = hi - a.step
        rows = q(c, "select log_seq, to_char(execute_time,'YYYY-MM-DD HH24:MI:SS'), elapsed_ms, dbms_lob.substr(sql_text,3000,1) "
                    "from scm_com_sql_log where log_seq>:a and log_seq<=:b and sql_id=:s and dbms_lob.substr(sql_text,300,1) like :p "
                    "order by log_seq desc", a=lo, b=hi, s=CALL_SQL_ID, p=pat)
        got += rows; print('range %d~%d %d건' % (lo, hi, len(rows)), flush=True); hi = lo
    cases, seen = [], set()
    for seq, ts, ms, txt in got[:a.max]:
        m = re.search(r'call\s+([A-Za-z0-9_$#]+)\.([A-Za-z0-9_$#]+)\s*\(', txt or '', re.I)
        if not m:
            continue
        p2 = m.group(2).upper()
        args = parse_call_args(txt)
        if args is None:
            continue
        sig = signature(c, a.owner, pkg, p2) if (proc == '' or p2 == proc) else None
        if sig is None:
            continue
        ins = [args[i] for i, s in enumerate(sig) if s[1] == 'IN' and i < len(args)]
        key = (p2, json.dumps(ins, ensure_ascii=False))
        print('%s %s %sms %s.%s %s' % (seq, ts, ms, pkg, p2, ins), flush=True)
        if key in seen:
            continue
        seen.add(key)
        cases.append({'proc': pkg + '.' + p2, 'log_seq': seq, 'time': ts, 'elapsed_ms': ms, 'args': ins})
    if not cases:
        raise InputError('호출 이력 없음(log_seq %d~%d)' % (mx - a.span, mx))
    out = a.out or 'cases.json'
    io.open(out, 'w', encoding='utf-8').write(json.dumps(cases, ensure_ascii=False, indent=1))
    print('cases %d건 → %s' % (len(cases), out), flush=True)


def cmd_dump(a):
    pkg, _ = parse_name(a.name, False)
    t = connect(60000); c = t.cursor()
    if not pkg_exists(c, a.owner, pkg):
        raise InputError('%s.%s 패키지 없음' % (a.owner, pkg))
    os.makedirs(a.dir, exist_ok=True)
    for ty, fn in (('PACKAGE BODY', 'body_before.sql'), ('PACKAGE', 'spec_before.sql')):
        rows = q(c, 'select text from all_source where owner=:o and name=:n and type=:t order by line', o=a.owner, n=pkg, t=ty)
        s = ''.join(r[0] for r in rows)
        io.open(os.path.join(a.dir, fn), 'w', encoding='utf-8', newline='').write(s)
        print(fn, len(s), flush=True)
    r = q(c, "select object_type, to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS'), status from all_objects "
             "where owner=:o and object_name=:n and object_type in ('PACKAGE','PACKAGE BODY') order by object_type", o=a.owner, n=pkg)
    for x in r:
        print('LAST_DDL', *x, flush=True)


def sql_snap(c):
    c.execute("select s.sql_id, s.child_number, s.elapsed_time, s.executions, s.buffer_gets, s.rows_processed, "
              "nvl(o.object_name,'-')||':'||s.program_line#||' '||substr(s.sql_text,1,80), s.plan_hash_value "
              "from v$sql s left join dba_objects o on o.object_id=s.program_id "
              "where s.parsing_schema_name in ('SCM_MGR','SYSTEM') and s.last_active_time > sysdate - 1/24 "
              "and s.sql_text not like 'select s.sql_id, s.child_number%'")  # 이 조회 자신은 뺌
    return {(r[0], r[1]): r for r in c.fetchall()}


def cmd_run(a):
    import oracledb
    pkg, proc = parse_name(a.name, True)
    cases = load_cases(json.load(io.open(a.cases, encoding='utf-8')))
    t = connect(600000); c = t.cursor()
    if not pkg_exists(c, a.owner, pkg):
        raise InputError('%s.%s 패키지 없음' % (a.owner, pkg))
    sig = signature(c, a.owner, pkg, proc)
    full = '%s.%s' % (pkg, proc) if a.owner == 'SCM_MGR' else '%s.%s.%s' % (a.owner, pkg, proc)
    use_sql = not a.no_sql
    for s in check_session_sql(a.session or []):
        c.execute(s); print('세션 설정:', s, flush=True)
    out, t_all = [], time.time()
    for k, case in enumerate(cases):
      runs, hashes = [], set()
      for rep in range(max(1, a.repeat)):
        vals = bind_args(case, sig)
        params, curs = [], []
        for v in vals:
            if isinstance(v, tuple):
                cv = c.var(oracledb.CURSOR) if v[1] == 'REF CURSOR' else c.var(str, 4000)
                params.append(cv)
                if v[1] == 'REF CURSOR':
                    curs.append(cv)
            else:
                params.append(v)
        s0 = None
        if use_sql:
            try:
                s0 = sql_snap(c)
            except Exception as e:
                print('  v$sql 조회 안 됨, 이후 생략: %s' % str(e).splitlines()[0], flush=True); use_sql = False
        t0 = time.time(); c.callproc(full, params); t1 = time.time()
        if a.arraysize:
            for cv in curs:
                if cv.getvalue() is not None:
                    cv.getvalue().arraysize = a.arraysize; cv.getvalue().prefetchrows = a.arraysize
        rows = curs[0].getvalue().fetchall() if curs and curs[0].getvalue() is not None else []
        t2 = time.time()
        more = []
        for cv in curs[1:]:
            rc = cv.getvalue()
            more.append([list(map(str, x)) for x in rc.fetchall()] if rc is not None else None)
        h, hs = row_hash(rows), set_hash(rows)
        rec = dict(args=case, rows=len(rows), hash=h, shash=hs, res=more[0] if more else None,
                   proc=round(t1 - t0, 2), fetch=round(t2 - t1, 2))
        if len(more) > 1:
            rec['res_more'] = more[1:]
        if use_sql and s0 is not None:
            s1, d = sql_snap(c), []
            for key, v in s1.items():
                o = s0.get(key); e = v[2] - (o[2] if o else 0); n = v[3] - (o[3] if o else 0)
                if e > 50000:
                    d.append((round(e / 1e6, 2), n, v[4] - (o[4] if o else 0), v[0], v[7], v[6]))
            rec['sql'] = [dict(sec=x[0], execs=x[1], gets=x[2], sql_id=x[3], phv=x[4], where=x[5])
                          for x in sorted(d, reverse=True)[:a.top]]
        runs.append([rec['proc'], rec['fetch']])
        hashes.add((h, json.dumps(rec['res'], ensure_ascii=False), json.dumps(rec.get('res_more'), ensure_ascii=False)))
        print('%d%s %s proc %.2fs fetch %.2fs rows %d ord %s set %s %s' % (
            k + 1, '#%d' % (rep + 1) if a.repeat > 1 else '', ','.join('' if v is None else str(v) for v in case)[:80],
            t1 - t0, t2 - t1, len(rows), h[:10], hs[:10], rec['res']), flush=True)
        for x in rec.get('sql', [])[:5]:
            print('   %.2fs ex=%d gets=%d %s phv=%s %s' % (x['sec'], x['execs'], x['gets'], x['sql_id'], x['phv'], x['where']), flush=True)
        t.rollback()
      # 반복하면 마지막 회차 값을 남기고 회차별 [proc, fetch] 는 runs 에 둠. 회차끼리 결과가 다르면 표시
      if a.repeat > 1:
          rec['runs'] = runs
          if len(hashes) > 1:
              rec['repeat_mismatch'] = True; print('  회차끼리 결과 다름', flush=True)
      out.append(rec)
    io.open(a.out, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
    print('조건 %d건 · 전체 %.2f초 → %s' % (len(out), time.time() - t_all, a.out), flush=True)


def cmd_plan(a):
    """13_plan 대신: SQL_ID 의 자식 커서, 자식이 갈린 이유, 지정한 자식의 실행 계획(ALLSTATS LAST +PEEKED_BINDS)."""
    if not re.fullmatch(r'[0-9a-z]{13}', a.sql_id or ''):
        raise InputError('sql_id 형식 틀림(소문자, 숫자 13자): %r' % a.sql_id)
    t = connect(120000); c = t.cursor()
    rows = q(c, "select child_number, plan_hash_value, executions, round(elapsed_time/1e6,2), buffer_gets, rows_processed, "
                "to_char(last_active_time,'HH24:MI:SS'), is_bind_sensitive, is_bind_aware, optimizer_env_hash_value "
                "from v$sql where sql_id=:s order by child_number", s=a.sql_id)
    if not rows:
        raise InputError('v$sql 에 %s 없음(공유 풀에서 밀려남)' % a.sql_id)
    print('child | phv | execs | sec | gets | rows | last | bind_sens | bind_aware | env_hash')
    for r in rows:
        print(' | '.join(str(x) for x in r))
    for ch, why in q(c, 'select child_number, reason from v$sql_shared_cursor where sql_id=:s', s=a.sql_id):
        txt = why.read() if why is not None and hasattr(why, 'read') else (why or '')
        print('WHY', ch, re.findall(r'<reason>(.*?)</reason>', txt)[:3])
    for ch in a.child:
        for r in q(c, "select plan_table_output from table(dbms_xplan.display_cursor(:s, :c, 'ALLSTATS LAST +PEEKED_BINDS'))",
                   s=a.sql_id, c=int(ch)):
            print(r[0])


def cmd_diff(a):
    x = json.load(io.open(a.before, encoding='utf-8')); y = json.load(io.open(a.after, encoding='utf-8'))
    if not isinstance(x, list) or not isinstance(y, list) or not x or not y:
        raise InputError('결과 json 이 비었거나 목록이 아님')
    bad, lines = diff_results(x, y)
    for l in lines:
        print(l)
    return 1 if bad else 0


# ---------- selftest ----------
def selftest():
    res = []

    def ok(name, cond, got=''):
        res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name, got)

    rows = [(1, 'a'), (2, 'b')]
    ok('순서 해시 = md5(repr(rows)) s13_base 와 같음', row_hash(rows) == hashlib.md5(repr(rows).encode()).hexdigest())
    ok('순서 바꾸면 순서 해시 다름', row_hash(rows) != row_hash(rows[::-1]))
    ok('순서 바꿔도 집합 해시 같음', set_hash(rows) == set_hash(rows[::-1]))
    ok('빈 행 해시 = d7517139...', row_hash([]) == 'd751713988987e9331980363e24189ce')
    ok('PKG.PROC 파싱', parse_name('pkg_ssp0026.p_x', True) == ('PKG_SSP0026', 'P_X'))
    for bad in ('', 'a b', 'A.B.C'):
        try:
            parse_name(bad, False); ok('잘못된 이름 거부 %r' % bad, False)
        except InputError:
            ok('잘못된 이름 거부 %r' % bad, True)
    try:
        parse_name('PKG_A', True); ok('run 은 PROC 필수', False)
    except InputError:
        ok('run 은 PROC 필수', True)
    a = parse_call_args("{call PKG_A.P_B( 'pack', NULL, '', 'O''K', 12, NULL)}")
    ok('호출 글 인자 파싱', a == ['pack', None, '', "O'K", '12', None], a)
    sig = [('A', 'IN', 'VARCHAR2'), ('B', 'IN', 'VARCHAR2'), ('C', 'IN', 'VARCHAR2'), ('O1', 'OUT', 'REF CURSOR'), ('O2', 'OUT', 'REF CURSOR')]
    v = bind_args(['x', ''], sig)
    ok('IN 모자라면 None, 빈 글은 None, OUT 표시', v == ['x', None, None, ('OUT', 'REF CURSOR'), ('OUT', 'REF CURSOR')], v)
    try:
        bind_args(['1', '2', '3', '4'], sig); ok('IN 보다 많은 인자 거부', False)
    except InputError:
        ok('IN 보다 많은 인자 거부', True)
    for bad in ([], {'cases': []}, [{'x': 1}]):
        try:
            load_cases(bad); ok('빈/틀린 cases 거부 %r' % (bad,), False)
        except InputError:
            ok('빈/틀린 cases 거부 %r' % (bad,), True)
    ok('s13_base 결과 형식 cases 받음', load_cases([{'args': ['a']}, ['b']]) == [['a'], ['b']])
    r1 = [dict(args=['a'], rows=2, hash='h', shash='s', res=[['0', 'SUCCESS', '0']], proc=10.0, fetch=1.0)]
    r2 = [dict(args=['a'], rows=2, hash='h', shash='s', res=[['0', 'SUCCESS', '0']], proc=1.0, fetch=0.5)]
    bad, lines = diff_results(r1, r2)
    ok('diff 같으면 불일치 0, 합계 초 11.00 → 1.50', bad == 0 and '11.00 → 1.50' in lines[-1], lines[-1])
    r3 = [dict(r2[0], hash='z')]
    ok('diff 해시 다르면 불일치 1', diff_results(r1, r3)[0] == 1)
    ok('diff 결과 커서 다르면 불일치 1', diff_results(r1, [dict(r2[0], res=[['-1', 'ERR', '0']])])[0] == 1)
    ok('diff 건수 다르면 불일치 1', diff_results(r1, r1 + r2)[0] == 1)
    ok('diff 조건 다르면 불일치 1', diff_results(r1, [dict(r2[0], args=['b'])])[0] == 1)
    ok('diff 셋째 결과 커서(res_more) 다르면 불일치 1',
       diff_results([dict(r1[0], res_more=[[['1']]])], [dict(r2[0], res_more=[[['2']]])])[0] == 1)
    ok('diff 셋째 결과 커서 같으면 불일치 0',
       diff_results([dict(r1[0], res_more=[[['1']]])], [dict(r2[0], res_more=[[['1']]])])[0] == 0)
    ok('--session ALTER SESSION 받음', check_session_sql(['alter session set "_optimizer_use_feedback"=false;'])
       == ['alter session set "_optimizer_use_feedback"=false'])
    for bad in ('drop table x', 'alter session set a=1; drop table x', 'ALTER SYSTEM SET x=1'):
        try:
            check_session_sql([bad]); ok('--session 다른 문장 거부 %r' % bad, False)
        except InputError:
            ok('--session 다른 문장 거부 %r' % bad, True)
    ok('plan sql_id 형식 틀리면 종료 코드 2', main(['plan', 'BAD']) == 2)
    print('ALL PASS' if all(res) else 'SOME FAIL  PASS %d  FAIL %d' % (res.count(True), res.count(False)))
    return 0 if all(res) else 1


def main(argv):
    if argv[:1] == ['--selftest']:
        return selftest()
    import argparse
    ap = argparse.ArgumentParser(prog='pkg_perf_bench.py')
    sp = ap.add_subparsers(dest='cmd')
    p = sp.add_parser('calls'); p.add_argument('name'); p.add_argument('--proc'); p.add_argument('--out')
    p.add_argument('--max', type=int, default=60); p.add_argument('--span', type=int, default=2000000)
    p.add_argument('--step', type=int, default=200000); p.add_argument('--owner', default='SCM_MGR')
    p = sp.add_parser('dump'); p.add_argument('name'); p.add_argument('--dir', default='.'); p.add_argument('--owner', default='SCM_MGR')
    p = sp.add_parser('run'); p.add_argument('name'); p.add_argument('--cases', required=True); p.add_argument('--out', required=True)
    p.add_argument('--no-sql', action='store_true'); p.add_argument('--top', type=int, default=25); p.add_argument('--owner', default='SCM_MGR')
    p.add_argument('--repeat', type=int, default=1); p.add_argument('--arraysize', type=int, default=0)
    p.add_argument('--session', action='append')
    p = sp.add_parser('diff'); p.add_argument('before'); p.add_argument('after')
    p = sp.add_parser('plan'); p.add_argument('sql_id'); p.add_argument('child', nargs='*')
    try:
        a = ap.parse_args(argv)
    except SystemExit as e:
        return 2 if e.code else 0
    if not a.cmd:
        ap.print_help(); return 2
    try:
        r = {'calls': cmd_calls, 'dump': cmd_dump, 'run': cmd_run, 'diff': cmd_diff, 'plan': cmd_plan}[a.cmd](a)
        return r or 0
    except InputError as e:
        print('입력 오류: %s' % e, flush=True); return 2
    except FileNotFoundError as e:
        print('입력 오류: 파일 없음 %s' % e.filename, flush=True); return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
