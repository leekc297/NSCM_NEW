# -*- coding: utf-8 -*-
"""클라우드 패키지 SQL 을 사내 ZIOUI1 에서 sqlplus 로 파일 전체 실행 (클라우드 F5 와 같은 방식)
  python 12_sqlplus_test.py 00_PRECHECK.sql [10_PATCH.sql ...]
파일마다 출력 저장(12_test_<파일>.log) + ORA-/PLS-/SP2- 줄 검사. 실행 뒤 대상 프로시저 원문이 09 TOBE / ASIS 중 무엇과 같은지 출력.
"""
import sys, os, pathlib, subprocess, datetime, importlib.util
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

HERE = pathlib.Path(__file__).resolve().parent
ADB = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP_CUTOFF_PERF_CLOUD_20261203/A_DB')
SQLPLUS = r'C:\oracle\instantclient_23_26\sqlplus.exe'
spec = importlib.util.spec_from_file_location('m09', HERE / '09_apply_tuning.py')
m09 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m09)

u, p, d = ora.conn_info()
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
ok_all = True
for fn in sys.argv[1:]:
    runner = HERE / '_runner.sql'
    runner.write_bytes(f"@\"{ADB / fn}\"\nEXIT\n".encode('utf-8'))   # BOM 없음
    t0 = datetime.datetime.now()
    r = subprocess.run([SQLPLUS, '-S', '-L', f'{u}/"{p}"@{d}', f'@{runner}'], capture_output=True, env=env, timeout=900)
    out = (r.stdout + r.stderr).decode('utf-8', errors='replace')
    (HERE / f'12_test_{fn}.log').write_text(out, encoding='utf-8')
    bad = [l for l in out.splitlines() if l.startswith(('ORA-', 'PLS-', 'SP2-', 'ERROR'))]
    ok = r.returncode == 0 and not bad
    ok_all &= ok
    print(f'=== {fn} {t0:%H:%M:%S} rc={r.returncode} 오류줄 {len(bad)} {"OK" if ok else "FAIL"}', flush=True)
    print(out.strip()[-3000:], flush=True)
    runner.unlink()

c = m09.connect()
cur = c.cursor()
for n in [m09.MAIN, m09.SUB]:
    meta, now = m09.fetch(cur, n)
    st = 'TOBE' if now == m09.path(n, 'TOBE').read_text(encoding='utf-8') else 'ASIS' if now == m09.path(n, 'ASIS').read_text(encoding='utf-8') else '다름'
    print(f'  {n} {meta} 원문 = {st}', flush=True)
print('== 전체', 'OK' if ok_all else 'FAIL')
