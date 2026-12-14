import sys, os, subprocess, pathlib
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H = pathlib.Path(__file__).resolve().parent
F = r"C:/Projects/NSCM/Doc/PERF_점검/UI/SSP0015/UI_적용후점검_SSP0015_20261209_1654_일괄.sql"
u, p, d = ora.conn_info()
(H/'runner.sql').write_bytes(f'@"{F}"\nEXIT\n'.encode('utf-8'))
r = subprocess.run([r'C:\oracle\instantclient_23_26\sqlplus.exe','-S','-L',f'{u}/"{p}"@{d}','@runner.sql'], cwd=H, capture_output=True, env=dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8'), timeout=600)
print('rc', r.returncode)
