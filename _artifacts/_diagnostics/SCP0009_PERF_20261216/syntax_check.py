# 클라우드 20, 99 파일 전체를 사내에서 SQL*Plus 로 실행(SYSTEM 이라 계정 확인에서 변경 전에 멈춰야 함)
import sys, subprocess, os
sys.path.insert(0, '_artifacts/_diagnostics'); sys.stdout.reconfigure(encoding='utf-8')
import ora
u, p, d = ora.conn_info()
SP = r'C:\oracle\instantclient_23_26\sqlplus.exe'
P = '_artifacts/_deploy_packages/SCP0009_CLOUD_DB_MOD_20261216_1145/A_DB/'
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
for f in ('20_PKG_PKG_SCP0009.sql', '99_ROLLBACK.sql'):
    inp = 'ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n@' + os.path.abspath(P + f) + '\nEXIT\n'
    r = subprocess.run([SP, '-S', '-L', '%s/"%s"@%s' % (u, p, d)], input=inp.encode('utf-8'), capture_output=True, timeout=180, env=env)
    out = r.stdout.decode('utf-8', 'replace')
    print('=====', f, 'rc', r.returncode)
    print(out[-3500:])
