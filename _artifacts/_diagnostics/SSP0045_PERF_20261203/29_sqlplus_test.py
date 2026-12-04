# -*- coding: utf-8 -*-
"""클라우드 패키지 SQL 을 사내 ZIOUI1 에서 sqlplus 로 파일 전체 실행 (클라우드 F5 와 같은 방식)
  python -u 13_sqlplus_test.py 00_PRECHECK.sql [10_PATCH.sql ...]
파일마다 출력 저장(29_test_<순번>_<파일>.log) + ORA-/PLS-/SP2- 줄 검사. 실행 뒤 PKG_SSP0045 본문이 TOBE / ASIS(CR 제외) 중 무엇과 같은지 출력.
"""
import sys, os, pathlib, subprocess, datetime, importlib.util
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

HERE = pathlib.Path(__file__).resolve().parent
ADB = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0045_OPTPARAM_CLOUD_20261203/A_DB')
SQLPLUS = r'C:\oracle\instantclient_23_26\sqlplus.exe'
files = sys.argv[1:]
sys.argv = [sys.argv[0], 'none']
spec = importlib.util.spec_from_file_location('m11', HERE / '11_apply_tuning.py')
m11 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m11)

u, p, d = ora.conn_info()
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
ok_all = True
c, cur = m11.conn()
for i, fn in enumerate(files, 1):
    runner = HERE / '_runner.sql'
    runner.write_bytes(f"@\"{ADB / fn}\"\nEXIT\n".encode('utf-8'))   # BOM 없음
    t0 = datetime.datetime.now()
    r = subprocess.run([SQLPLUS, '-S', '-L', f'{u}/"{p}"@{d}', f'@{runner}'], capture_output=True, env=env, timeout=900)
    out = (r.stdout + r.stderr).decode('utf-8', errors='replace')
    (HERE / f'29_test_{i}_{fn}.log').write_text(out, encoding='utf-8')
    bad = [l for l in out.splitlines() if l.startswith(('ORA-', 'PLS-', 'SP2-', 'ERROR'))]
    ok = r.returncode == 0 and not bad
    ok_all &= ok
    src = m11.db_src(cur).replace('\r', '')
    st = 'TOBE2' if src == m11.rd(HERE / 'PKG_SSP0045.BODY.TOBE2.sql').replace('\r', '') else 'TOBE' if src == m11.rd(m11.TOBE).replace('\r', '') else 'ASIS' if src == m11.rd(m11.ASIS).replace('\r', '') else '다름'
    print(f'=== {i} {fn} {t0:%H:%M:%S} rc={r.returncode} 오류줄 {len(bad)} {"OK" if ok else "FAIL"} · 실행 뒤 본문 = {st} {m11.ddl_time(cur)}', flush=True)
    print(out.strip()[-2500:], flush=True)
    runner.unlink()
print('== 전체', 'OK' if ok_all else 'FAIL')
