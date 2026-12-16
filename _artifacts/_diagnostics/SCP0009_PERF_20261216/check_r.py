# 적용점검 쿼리 사내 실행 확인(SPOOL 경로만 로컬로 바꿈)
import sys, subprocess, os, io
sys.path.insert(0, '_artifacts/_diagnostics'); sys.stdout.reconfigure(encoding='utf-8')
import ora
u, p, d = ora.conn_info()
src = io.open('Doc/PERF_점검/UI/SCP0009/UI_적용점검_SCP0009_20261216_1145.sql', encoding='utf-8').read()
loc = os.path.abspath('_artifacts/_diagnostics/SCP0009_PERF_20261216/check_r_result.log')
if os.path.exists(loc): os.remove(loc)
src = src.replace(r'C:\TRANFILE\RECEIVE\UI_SCP0009_20261216_1145_RESULT.log', loc)
tmp = os.path.abspath('_artifacts/_diagnostics/SCP0009_PERF_20261216/check_r_tmp.sql')
io.open(tmp, 'w', encoding='utf-8', newline='\n').write(src + '\nEXIT\n')
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
r = subprocess.run([r'C:\oracle\instantclient_23_26\sqlplus.exe', '-S', '-L', '%s/"%s"@%s' % (u, p, d), '@' + tmp], capture_output=True, timeout=280, env=env)
t = io.open(loc, encoding='utf-8', errors='replace').read()
print('rc', r.returncode, 'blocks', t.count('===== END ['), 'ORA-', t.count('ORA-'), 'SP2-', t.count('SP2-'))
for line in t.split('\n'):
    if line.startswith('=====') or 'ORA-' in line or 'SP2-' in line or '행이 선택' in line or '선택된 레코드' in line: print(line[:160])
