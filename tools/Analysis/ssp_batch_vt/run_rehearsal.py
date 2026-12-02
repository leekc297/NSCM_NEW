# -*- coding: utf-8 -*-
"""RUN 폴더 전체를 sqlplus 로 사내에서 리허설(다시 실행 강제). python run_rehearsal.py <작업 폴더>"""
import sys, os, shutil, subprocess, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import vt, dbconn
W = sys.argv[1]; shutil.rmtree(W, ignore_errors=True); shutil.copytree(os.path.join(vt.OUT, 'RUN'), W)
for f in os.listdir(W):
    if '_RUN_' in f and f != '00_RUN_ALL.sql' and f.endswith('.sql'):
        p = os.path.join(W, f); s = open(p, encoding='utf8').read(); open(p, 'w', encoding='utf8', newline='\n').write(s.replace("G_RERUN := 'N'", "G_RERUN := 'Y'"))
cx, c = vt.db(); cfg = dbconn.resolve('tobe')
vt.lock(); stop = False


def beat():
    while not stop:
        try:
            os.utime(vt.LOCK)
        except OSError:
            pass
        time.sleep(60)


threading.Thread(target=beat, daemon=True).start()
try:
    s = 'connect %s/"%s"@%s\n@00_RUN_ALL.sql\nexit\n' % (cx.username, cfg['password'], cx.dsn)
    t = time.time()
    with open(os.path.join(W, 'stdout.log'), 'wb') as fh:
        subprocess.run([r'C:\oracle\instantclient_23_26\sqlplus.exe', '-S', '/nolog'], input=s.encode(), stdout=fh, stderr=subprocess.STDOUT, env=dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8'), cwd=W, timeout=5400)
    print('소요', round(time.time() - t), '초')
finally:
    stop = True; vt.unlock()
