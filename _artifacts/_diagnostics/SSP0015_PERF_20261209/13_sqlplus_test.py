# -*- coding: utf-8 -*-
"""클라우드 패키지 SQL 을 사내 ZIOUI1 에서 sqlplus 로 파일 전체 실행(클라우드 F5 와 같은 방식)
  python -u 13_sqlplus_test.py restore 00_PRECHECK.sql 95_PERF_CHECK.sql 10_PATCH.sql ...
restore = 사내 본문을 ASIS 로 되돌림(리허설 시작점). 파일마다 로그 13_test_<순번>_<파일>.log, ORA-/PLS-/SP2- 줄 검사, 실행 뒤 본문이 TOBE/ASIS 중 무엇인지 출력"""
import sys, os, pathlib, subprocess, datetime
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent
ADB = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0015_PERF_CLOUD_20261209/A_DB')
SQLPLUS = sys.argv[1] if sys.argv[1].endswith('.exe') else r'C:\oracle\instantclient_23_26\sqlplus.exe'
files = [f for f in sys.argv[1:] if not f.endswith('.exe')]
rd = lambda f: open(H / f, encoding='utf-8', newline='').read()
ASIS, TEAM, TOBE = rd('PKG_SSP0015.BODY.ASIS.sql'), rd('PKG_SSP0015.BODY.TOBE.sql'), rd('PKG_SSP0015.BODY.TOBE2.sql')
u, p, d = ora.conn_info(); cur = oracledb.connect(user=u, password=p, dsn=d).cursor()
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert cur.fetchone()[0] == 'ZIOUI1'
def state():
    cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0015' AND TYPE='PACKAGE BODY' ORDER BY LINE"); s = ''.join(r[0] for r in cur.fetchall()).replace('\r', '')
    cur.execute("SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0015' AND OBJECT_TYPE='PACKAGE BODY'")
    return ('TOBE' if s == TOBE.replace('\r', '') else 'ASIS' if s == ASIS.replace('\r', '') else '다름'), cur.fetchone()
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8'); ok_all = True
for i, fn in enumerate(files, 1):
    if fn in ('restore', 'restoreteam', 'final'):
        cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); cur.execute('CREATE OR REPLACE ' + {'restore': ASIS, 'restoreteam': TEAM, 'final': TOBE}[fn])
        cur.execute("SELECT COUNT(*) FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME='ZB_SSP0015_PERF_20261209'")
        if cur.fetchone()[0]: cur.execute('DROP TABLE SCM_MGR.ZB_SSP0015_PERF_20261209 PURGE')
        print(f'=== {i} restore · 본문 = {state()}', flush=True); continue
    if fn == 'dropzb':
        cur.execute('DROP TABLE SCM_MGR.ZB_SSP0015_PERF_20261209 PURGE'); print(f'=== {i} 보관 표 삭제', flush=True); continue
    runner = H / '_runner.sql'; runner.write_bytes(f"@\"{ADB / fn}\"\nEXIT\n".encode('utf-8'))
    t0 = datetime.datetime.now()
    r = subprocess.run([SQLPLUS, '-S', '-L', f'{u}/"{p}"@{d}', f'@{runner}'], capture_output=True, env=env, timeout=900)
    out = (r.stdout + r.stderr).decode('utf-8', errors='replace'); (H / f'13_test_{i}_{fn}.log').write_text(out, encoding='utf-8')
    bad = [l for l in out.splitlines() if l.startswith(('ORA-', 'PLS-', 'SP2-', 'ERROR'))]
    if fn.startswith('95'): bad = [l for l in bad if 'ORA-00942' not in l]
    ok = r.returncode == 0 and not bad; ok_all &= ok
    print(f'=== {i} {fn} {t0:%H:%M:%S} rc={r.returncode} 오류줄 {len(bad)} {"OK" if ok else "FAIL"} · 실행 뒤 본문 = {state()} · {(datetime.datetime.now()-t0).total_seconds():.1f}초', flush=True)
    print(out.strip()[-1800:], flush=True); runner.unlink()
print('== 전체', 'OK' if ok_all else 'FAIL')
