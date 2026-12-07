# -*- coding: utf-8 -*-
"""클라우드 패키지 SQL 을 사내 ZIOUI1 에서 sqlplus 로 파일 전체 실행(클라우드 F5 와 같은 방식)
  python 12_sqlplus_test.py <라벨> 00_PRECHECK.sql [10_PATCH.sql ...]
파일마다 출력 저장(12_test_<라벨>_<파일>.log) + ORA-/PLS-/SP2- 줄 검사. 끝에 사내 원문이 TOBE, ASIS 중 무엇과 같은지 출력.
"""
import sys, os, pathlib, subprocess, datetime
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import ora
import perf_check as P

HERE = pathlib.Path(__file__).resolve().parent
ADB = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP_XLS_PSI_GLOBAL_PERF_CLOUD_20261204/A_DB')
SQLPLUS = r'C:\oracle\instantclient_23_26\sqlplus.exe'
NAME = 'PR_SCP_XLS_PSI_GLOBAL'
label = sys.argv[1]
u, p, d = ora.conn_info()
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
ok_all = True
for fn in sys.argv[2:]:
    runner = HERE / '_runner.sql'
    runner.write_bytes(f"@\"{ADB / fn}\"\nEXIT\n".encode('utf-8'))
    t0 = datetime.datetime.now()
    r = subprocess.run([SQLPLUS, '-S', '-L', f'{u}/"{p}"@{d}', f'@{runner}'], capture_output=True, env=env, timeout=900)
    out = (r.stdout + r.stderr).decode('utf-8', errors='replace')
    (HERE / f'12_test_{label}_{fn}.log').write_text(out, encoding='utf-8')
    bad = [l for l in out.splitlines() if l.startswith(('ORA-', 'PLS-', 'SP2-', 'ERROR'))]
    ok = r.returncode == 0 and not bad
    ok_all &= ok
    print(f'=== {fn} {t0:%H:%M:%S} rc={r.returncode} 오류줄 {len(bad)} {"OK" if ok else "FAIL"}', flush=True)
    print(out.strip()[-2500:], flush=True)
    runner.unlink()

t, c = P.connect()
c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=NAME)
now = ''.join(r[0] or '' for r in c.fetchall()).replace('\r', '')
c.execute("SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=NAME)
meta = c.fetchone()
tobe = (HERE / (NAME + '.TOBE.sql')).read_text(encoding='utf-8').replace('\r', '')
asis = (HERE / (NAME + '.ASIS.sql')).read_text(encoding='utf-8').replace('\r', '')
st = 'TOBE' if now == tobe else 'ASIS' if now == asis else '다름'
print(f'  {NAME} {meta} 원문 = {st}', flush=True)
print('== 전체', 'OK' if ok_all else 'FAIL')
