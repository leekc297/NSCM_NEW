# -*- coding: utf-8 -*-
"""전달 파일을 실제 sqlplus 로 실행해 확인. python sqlplus_run.py <파일...>"""
import sys, subprocess, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import vt, dbconn
cx, c = vt.db(); cfg = dbconn.resolve('tobe')
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
s = 'connect %s/"%s"@%s\n' % (cx.username, cfg['password'], cx.dsn) + ''.join('@%s\n' % os.path.join(vt.OUT, f) for f in sys.argv[1:]) + 'exit\n'
r = subprocess.run([r'C:\oracle\instantclient_23_26\sqlplus.exe', '-S', '/nolog'], input=s.encode(), capture_output=True, env=env, timeout=900)
o = r.stdout.decode('utf8', 'replace'); print(o[-6000:]); print('오류줄', [l.strip() for l in o.split('\n') if 'ORA-' in l or 'SP2-' in l][:6])
