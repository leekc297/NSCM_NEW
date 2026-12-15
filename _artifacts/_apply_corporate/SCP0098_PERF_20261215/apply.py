# 사내 ZIOUI1 PKG_SCP0098 BODY 적용. 적용 직전 ALL_SOURCE == BEFORE 확인(FRESH-GATE), 불일치면 중단
import sys, io, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
def body():
    cur.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0098' and type='PACKAGE BODY' order by line")
    return ''.join(r[0] for r in cur)
def ddl():
    cur.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS'), status from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0098' and object_type='PACKAGE BODY'"); return cur.fetchone()
src = sys.argv[1]
before = io.open('PKG_SCP0098.BODY.AFTER6.sql', encoding='utf-8', newline='').read()
new = io.open(src, encoding='utf-8', newline='').read()
cur_body = body()
print('pre LAST_DDL', ddl(), 'db len', len(cur_body))
if sys.argv[2:] != ['--rollback'] and cur_body != before:
    print('FRESH-GATE 불일치: 중단'); sys.exit(2)
cur.execute('CREATE OR REPLACE ' + new)
cur.execute("select line, position, text from all_errors where owner='SCM_MGR' and name='PKG_SCP0098'"); err = cur.fetchall()
print('post', ddl(), 'errors', err)
after = body()
print('db == file', after == new, len(after), hashlib.sha1(after.encode('utf-8')).hexdigest()[:12])
cur.execute("select object_name, object_type, status from all_objects where owner='SCM_MGR' and status<>'VALID' and object_name like 'PKG_SCP0098%'"); print('invalid', cur.fetchall())
