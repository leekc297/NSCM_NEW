import sys, os, pathlib, subprocess
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora
f = pathlib.Path(r"C:/Projects/NSCM/Doc/PERF_점검/UI/SSP0045/UI_구간점검02_SSP0045_20261203_1527.sql")
b = f.read_bytes().replace(b'\r\n', b'\n').replace(b'\n', b'\r\n'); f.write_bytes(b)
print('CRLF lines', b.count(b'\r\n'), 'bare LF', b.count(b'\n') - b.count(b'\r\n'))
u, p, d = ora.conn_info()
run = pathlib.Path('_runner_c.sql'); run.write_bytes(f'@"{f}"\nEXIT\n'.encode('utf-8'))
r = subprocess.run([r'C:\oracle\instantclient_23_26\sqlplus.exe', '-S', '-L', f'{u}/"{p}"@{d}', f'@{run}'], capture_output=True, env=dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8'), timeout=100)
out = (r.stdout + r.stderr).decode('utf-8', errors='replace'); run.unlink()
pathlib.Path('24_corp_C.log').write_text(out, encoding='utf-8')
print('rc', r.returncode, 'err lines', [l for l in out.splitlines() if l.startswith(('ORA-','SP2-','PLS-'))])
