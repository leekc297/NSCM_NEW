# -*- coding: utf-8 -*-
"""SSP BATCH JOB VALIDATION 시험 도구(2026-11-30 사용자 지시)
  python vt.py install              ZIOUI1 에 시험 엔진 설치(ZZ_SSPVT, ZZ_SSPVT_*)
  python vt.py drop                 시험 엔진과 백업 테이블 삭제(원복 안 된 케이스가 있으면 멈춤)
  python vt.py parse [묶음]         케이스 블록 전부 파싱(실행 안 함) + SQL 문구 파싱
  python vt.py run <케이스|묶음> [--kinds 1,2,3]   사내에서 실행하고 바로 원복
  python vt.py block|unblock|restore-all|report
  python vt.py gen                  Doc/verify/_common/SSP_BATCH_VT 파일 만들기
케이스 정의 = cases/<묶음>.py 의 CASES 목록. 형식은 cases/README.md"""
import sys, os, re, csv, json, importlib.util, datetime
sys.dont_write_bytecode = True
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
HERE = os.path.dirname(os.path.abspath(__file__))
# 2026-12-03 VMO 20261202234731_SELF_2: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()(NSCM = 종전 값). import 실패 = 종전 계산
import os as _vc_os, sys as _vc_sys
_HARNESS_DIR = _vc_os.path.join(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__)))), 'Harness')
try:
    if _HARNESS_DIR not in _vc_sys.path:
        _vc_sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    ROOT = _vc.project_root()
    TOOLS = _vc.tools_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
    TOOLS = _vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__))))
sys.path[:0] = [os.path.join(TOOLS, 'Docs'), os.path.join(TOOLS, 'DbConn')]
import user_manual  # noqa 경로 설정
from dbconn import connect
OUT = os.path.join(ROOT, 'Doc', 'verify', '_common', 'SSP_BATCH_VT'); FACTS = os.path.join(HERE, 'facts')
GROUPS = ['CUTOFF', 'P40', 'PACKER', 'EE', 'ALLESS', 'RCV_WMS', 'RCV_MES', 'RCV_SCS', 'ERP', 'SEND', 'KPI', 'SMS', 'MAIL', 'DNM']
KIND = {1: '건너뜀', 2: '오류', 3: '알림', 4: '제외'}


def db():
    cx = connect('tobe'); cx.call_timeout = 0; c = cx.cursor(); c.execute('alter session set current_schema=SCM_MGR'); c.callproc('dbms_output.enable', [None]); return cx, c


def lines(c):
    n = c.var(int); t = c.var(str, 32767); out = []
    while True:
        c.callproc('dbms_output.get_line', [t, n])
        if n.getvalue() != 0:
            return out
        out.append(t.getvalue() or '')


def src_fp():
    d = {}
    with open(os.path.join(FACTS, 'src_hash.csv'), encoding='utf-8-sig') as fh:
        for r in csv.DictReader(fh):
            s = open(os.path.join(FACTS, 'src', r['sp'] + '.sql'), encoding='utf8').read(); d[r['sp']] = r
    return d


_fp = {}


def fp(sp):
    """ALL_SOURCE 줄 수와 글자 수(CR 제외)"""
    if not _fp:
        cx, c = db()
        c.execute("select name,count(*),sum(length(replace(text,chr(13)))) from all_source where owner='SCM_MGR' and type='PROCEDURE' group by name")
        _fp.update({n: (a, b) for n, a, b in c.fetchall()})
    return _fp.get(sp, (None, None))


def load(g):
    f = os.path.join(HERE, 'cases', g + '.py')
    if not os.path.exists(f):
        return []
    sp = importlib.util.spec_from_file_location('cases_' + g, f); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    import dedup
    for x in m.CASES:
        x['group'] = g
    import fix6_lines
    return fix6_lines.apply(dedup.apply(m.CASES))


def q(s):
    s = str(s)
    for a, b in ('[]', '{}', '<>', '!!', '~~', '##'):
        if b + "'" not in s and s[-1:] != b:
            return f"q'{a}{s}{b}'"
    raise ValueError('인용 부호 없음: ' + s[:80])


def block(x):
    """케이스 정의 → 실행 블록"""
    n, ch = fp(x['sp']); P = 'ZZ_SSPVT.'; L = ['BEGIN', f"  {P}P_BEGIN('{x['id']}', '{x['sp']}', '{KIND[x['kind']]}', {q(x['title'])}, '{x.get('mode', 'BK')}', {n or 'NULL'}, {ch or 'NULL'});"]
    for s in x['steps']:
        op, *a = s
        if op == 'var':
            L.append(f"  {P}P_VAR('{a[0]}', {q(a[1])}{', ' + q(a[2]) if len(a) > 2 else ''});")
        elif op == 'backup':
            L.append(f"  {P}P_BACKUP('{a[0]}', {q(a[1])}{', ' + str(a[2]) if len(a) > 2 else ''});")
        elif op in ('snap', 'same', 'changed', 'info'):
            L.append(f"  {P}P_{op.upper()}({q(a[0])}, {q(a[1])});")
        elif op == 'dml':
            L.append(f"  {P}P_DML({q(a[0])}{', ' + str(a[1]) if len(a) > 1 else ''});")
        elif op == 'run':
            L.append(f"  {P}P_RUN({q(a[0])});")
        elif op == 'eq':
            L.append(f"  {P}P_EQ({q(a[0])}, {q(a[1])}, {q(a[2])});")
        elif op == 'ge':
            L.append(f"  {P}P_GE({q(a[0])}, {q(a[1])}, {a[2]});")
        elif op == 'log':
            L.append(f"  {P}P_LOG('{a[0]}', '{a[1]}', {a[2]}{', ' + ('NULL' if a[3] is None else str(a[3])) if len(a) > 3 else ''}{', ' + q(a[4]) if len(a) > 4 else ''});")
        elif op in ('raised', 'outlike'):
            L.append(f"  {P}P_{op.upper()}({'NULL' if a[0] is None else q(a[0])});")
        elif op == 'sms':
            L.append(f"  {P}P_SMS({', '.join(str(v) for v in a)});")
        else:
            raise ValueError(f"{x['id']} 모르는 단계 {op}")
    return '\n'.join(L + [f'  {P}P_END;', 'EXCEPTION', f'  WHEN OTHERS THEN {P}P_ABORT(SQLERRM);', 'END;'])


def check_case(x):
    bad = []
    for k in ('id', 'sp', 'kind', 'title', 'line', 'cond', 'force', 'expect', 'steps'):
        if k not in x:
            bad.append('칸 없음 ' + k)
    ops = [s[0] for s in x.get('steps', [])]
    if not x.get('skip'):
        if 'run' not in ops:
            bad.append('run 없음')
        if not set(ops) & {'same', 'changed', 'eq', 'ge', 'log', 'raised', 'outlike', 'sms'}:
            bad.append('판정 없음')
        if 'dml' in ops and 'backup' not in ops:
            bad.append('dml 있는데 backup 없음')
        if 'dml' in ops and 'backup' in ops and ops.index('dml') < len(ops) - 1 - ops[::-1].index('backup'):
            bad.append('backup 이 dml 뒤에 있음')
    return bad


def cases(sel=None):
    out = []
    for g in GROUPS:
        for x in load(g):
            if not sel or sel in (g, x['id']) or x['id'] in sel.split(','):
                out.append(x)
    return out


SUB = [(r'\{D[+-]?\d*\}', '20261130'), (r'\{d\}', '261130'), (r'\{[A-Za-z_][A-Za-z_0-9]*\}', '0')]


def parse(sel):
    cx, c = db(); n = bad = 0; seen = set()
    p = "declare h integer:=dbms_sql.open_cursor; begin dbms_sql.parse(h,:b,dbms_sql.native); dbms_sql.close_cursor(h); end;"
    for x in cases(sel):
        e = check_case(x)
        if x['id'] in seen:
            e.append('번호 중복')
        seen.add(x['id'])
        if not x.get('skip'):
            try:
                c.execute(p, b=block(x))
            except Exception as ex:
                e.append('블록 ' + str(ex)[:300])
            for s in x['steps']:
                t = None
                if s[0] in ('var', 'snap', 'same', 'changed', 'eq', 'ge', 'info'):
                    t = s[2] if s[0] not in ('eq', 'ge') else s[2]
                elif s[0] == 'dml':
                    t = s[1]
                elif s[0] == 'backup':
                    t = f'select * from {s[1]} where {s[2]}'
                elif s[0] == 'run':
                    t = s[1]
                if t:
                    if re.match(r'\s*(alter|create|drop|truncate)', t, re.I):
                        e.append('DDL 금지 ' + t[:60]); continue
                    for a, b in SUB:
                        t = re.sub(a, b, t)
                    try:
                        c.execute(p, b=t)
                    except Exception as ex:
                        e.append(f'{s[0]}: {str(ex)[:160]} | {t[:200]}')
        n += 1
        if e:
            bad += 1; print(x['id'], x['sp']); [print('   ', y) for y in e]
    print(f'파싱 {n}건, 오류 {bad}건'); return bad


LOCK = os.path.join(HERE, 'facts', 'run.lock')


def lock():
    """사내 실행은 한 번에 한 케이스. 다른 실행이 있으면 기다림. 45분 넘은 잠금은 지움"""
    import time
    while True:
        try:
            fd = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.write(fd, str(os.getpid()).encode()); os.close(fd); return
        except FileExistsError:
            try:
                if open(LOCK).read().strip() == str(os.getpid()):
                    os.remove(LOCK); continue
                if time.time() - os.path.getmtime(LOCK) > 2700:
                    os.remove(LOCK); continue
            except OSError:
                pass
            time.sleep(3)


def unlock():
    """Windows 에서 다른 프로세스가 잠금을 보는 순간 삭제가 거부되면 다시 시도(2026-11-30 18:49 DNM 실행이 자기 잠금을 기다린 사고)"""
    import time
    for _ in range(100):
        try:
            os.remove(LOCK); return
        except FileNotFoundError:
            return
        except OSError:
            time.sleep(0.1)
    print('!! 잠금 파일을 지우지 못함', LOCK)


def run(sel, kinds):
    R = []
    if 4 in kinds:
        print('종류 4(제외)는 사내에서 실행하지 않음'); kinds = [k for k in kinds if k != 4]
    for x in cases(sel):
        if x.get('skip') or x['kind'] not in kinds:
            continue
        if x.get('inhouse') == 'N':
            print('[사내 실행 안 함]', x['id'], x.get('why', '')); continue
        lock()
        try:
            cx, c = db(); cx.call_timeout = 1800000
            try:
                c.execute(block(x)); [print(l) for l in lines(c)]
            except Exception as e:
                print('!! 실행 오류', x['id'], str(e)[:300])
            cx, c = db(); cx.call_timeout = 1800000
            c.execute("select status,result from zz_sspvt_ledger where case_id=:1 order by run_no desc fetch first 1 rows only", [x['id']]); st = c.fetchone()
            if st and st[0] in ('RAN', 'RUNNING'):
                c.execute("begin ZZ_SSPVT.P_RESTORE(:1); end;", [x['id']]); [print(l) for l in lines(c)]
                c.execute("select status,result from zz_sspvt_ledger where case_id=:1 order by run_no desc fetch first 1 rows only", [x['id']]); st = c.fetchone()
            R.append((x['id'], *(st or ('시작 안 됨', ''))))
            c.execute("select bk_table from zz_sspvt_bk where case_id=:1 and restored_yn='Y' and diff_cnt=0", [x['id']])
            for (t,) in c.fetchall():
                try:
                    c.execute(f'drop table SCM_MGR.{t} purge')
                except Exception:
                    pass
        finally:
            unlock()
        if R and R[-1][1] in ('RAN', 'RUNNING'):
            print('!! 원복 안 됨. 중지', x['id']); break
        sys.stdout.flush()
    print(); print('결과', len(R)); [print(*r) for r in R]


def main():
    a = sys.argv[1:] or ['']
    if a[0] == 'install':
        cx, c = db(); s = open(os.path.join(HERE, 'engine.sql'), encoding='utf8').read()
        for z in ('alter table SCM_MGR.ZZ_SSPVT_BK add (CNT_ALL number)', 'alter table SCM_MGR.ZZ_SSPVT_LOG modify (NAME varchar2(2000))'):
            try:
                c.execute(z)
            except Exception:
                pass
        for st in [t.strip() for t in re.split(r'^/\s*$', s, flags=re.M) if t.strip()]:
            if st.upper().startswith('CREATE TABLE'):
                nm = st.split()[2]; c.execute("select count(*) from all_tables where owner='SCM_MGR' and table_name=:1", [nm])
                if c.fetchone()[0]:
                    continue
                st = st.replace('CREATE TABLE ', 'CREATE TABLE SCM_MGR.', 1)
            else:
                st = re.sub(r'(PACKAGE (BODY )?)ZZ_SSPVT', r'\1SCM_MGR.ZZ_SSPVT', st, count=1)
            c.execute(st)
        c.execute("select line,text from all_errors where owner='SCM_MGR' and name='ZZ_SSPVT' order by sequence"); e = c.fetchall(); print('설치', '오류 %d건' % len(e)); [print(x) for x in e]
    elif a[0] == 'drop':
        cx, c = db(); c.execute("select count(*) from zz_sspvt_ledger where status in('RUNNING','RAN')")
        if c.fetchone()[0]:
            print('원복 안 된 케이스 있음. 중지'); return 1
        c.execute("select table_name from all_tables where owner='SCM_MGR' and table_name like 'ZZ\\_SSPVT\\_%' escape '\\'")
        for (t,) in c.fetchall():
            c.execute(f'drop table SCM_MGR.{t} purge')
        c.execute('drop package SCM_MGR.ZZ_SSPVT'); print('삭제함')
    elif a[0] == 'parse':
        return 1 if parse(a[1] if len(a) > 1 else None) else 0
    elif a[0] == 'run':
        k = [int(v) for v in a[a.index('--kinds') + 1].split(',')] if '--kinds' in a else [1, 2, 3]; run(a[1], k)
    elif a[0] in ('block', 'unblock', 'restore-all'):
        cx, c = db(); c.execute('begin ZZ_SSPVT.%s; end;' % {'block': 'P_BLOCK', 'unblock': 'P_UNBLOCK', 'restore-all': 'P_RESTORE_ALL'}[a[0]]); [print(l) for l in lines(c)]
    elif a[0] == 'report':
        cx, c = db(); c.execute("select case_id,run_no,status,result,substr(run_err,1,100),substr(note,1,120) from zz_sspvt_ledger order by start_dt"); [print(*r) for r in c.fetchall()]
    elif a[0] == 'block-sql':
        print(block(cases(a[1])[0]))
    elif a[0] == 'gen':
        import gen; gen.main()
    else:
        print(__doc__)


if __name__ == '__main__':
    sys.exit(main() or 0)
