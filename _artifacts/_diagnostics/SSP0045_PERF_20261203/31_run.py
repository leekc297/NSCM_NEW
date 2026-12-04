# -*- coding: utf-8 -*-
"""점검 SQL 파일 전체를 사내 ZIOUI1 sqlplus 로 실행(클라우드 F5 와 같은 방식). 31_run/ 에서 실행, 출력 31_run/<파일>.out
  python -u 31_run.py <sql 파일 경로>"""
import sys, os, pathlib, subprocess, datetime
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora
HERE = pathlib.Path(__file__).resolve().parent
f = pathlib.Path(sys.argv[1])
RUN = HERE / '31_run'
RUN.mkdir(exist_ok=True)
u, p, d = ora.conn_info()
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
runner = RUN / '_runner.sql'
runner.write_bytes(f"@\"{f}\"\nEXIT\n".encode('utf-8'))
t0 = datetime.datetime.now()
r = subprocess.run([r'C:\oracle\instantclient_23_26\sqlplus.exe', '-S', '-L', f'{u}/"{p}"@{d}', f'@{runner}'],
                   capture_output=True, env=env, timeout=900, cwd=RUN)
out = (r.stdout + r.stderr).decode('utf-8', errors='replace')
(RUN / (f.stem + '.out')).write_text(out, encoding='utf-8')
runner.unlink()
bad = [l for l in out.splitlines() if l.startswith(('ORA-', 'PLS-', 'SP2-', 'ERROR'))]
print(t0.strftime('%H:%M:%S'), '->', datetime.datetime.now().strftime('%H:%M:%S'), 'rc', r.returncode, '오류 줄', len(bad))
for l in bad[:20]: print(' ', l)
