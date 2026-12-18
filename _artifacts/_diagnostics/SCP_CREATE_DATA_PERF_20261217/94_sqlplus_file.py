# -*- coding: utf-8 -*-
"""SQL 파일 하나를 사내 ZIOUI1 sqlplus 로 전체 실행, 출력 저장, ORA-/PLS-/SP2- 줄 수
  python 94_sqlplus_file.py <SQL 파일 경로> <출력 로그>"""
import sys, os, pathlib, subprocess, datetime
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora
HERE = pathlib.Path(__file__).resolve().parent
SQLPLUS = r'C:\oracle\instantclient_23_26\sqlplus.exe'
u, p, d = ora.conn_info()
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
runner = HERE / '_runner94.sql'
runner.write_bytes(f"SET LINESIZE 400\nSET PAGESIZE 200\n@\"{sys.argv[1]}\"\nEXIT\n".encode('utf-8'))
t0 = datetime.datetime.now()
r = subprocess.run([SQLPLUS, '-S', '-L', f'{u}/"{p}"@{d}', f'@{runner}'], capture_output=True, env=env, timeout=1700)
out = (r.stdout + r.stderr).decode('utf-8', errors='replace')
pathlib.Path(sys.argv[2]).write_text(out, encoding='utf-8')
bad = [l for l in out.splitlines() if l.startswith(('ORA-', 'PLS-', 'SP2-', 'ERROR'))]
print(f'{t0:%H:%M:%S} → {datetime.datetime.now():%H:%M:%S} rc={r.returncode} 오류줄 {len(bad)}')
for l in bad[:10]: print('  ', l)
runner.unlink()
