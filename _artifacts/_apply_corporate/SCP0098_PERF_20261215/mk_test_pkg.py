# 시험 패키지 PKG_SCP0098_T 컴파일(AFTER 본문) / drop
import sys, io, re
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
if sys.argv[1] == 'drop':
    cur.execute('DROP PACKAGE PKG_SCP0098_T'); print('dropped'); sys.exit()
spec = io.open('PKG_SCP0098.SPEC.FRESH.sql', encoding='utf-8', newline='').read()
body = io.open((sys.argv[2] if len(sys.argv)>2 else 'PKG_SCP0098.BODY.AFTER7.sql'), encoding='utf-8', newline='').read()
spec = re.sub(r'\bPKG_SCP0098\b', 'PKG_SCP0098_T', spec); body = re.sub(r'\bPKG_SCP0098\b', 'PKG_SCP0098_T', body)
for s in (spec, body):
    cur.execute('CREATE OR REPLACE ' + s.rstrip().rstrip('/'))
cur.execute("select object_type, status from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0098_T'"); print(cur.fetchall())
cur.execute("select line, position, text from all_errors where owner='SCM_MGR' and name='PKG_SCP0098_T'"); print(cur.fetchall())
