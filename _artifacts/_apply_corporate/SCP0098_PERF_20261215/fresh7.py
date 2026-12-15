import sys, io
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cx = dbconn.connect('tobe'); c = cx.cursor()
c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0098' and type='PACKAGE BODY' order by line")
b=''.join(r[0] for r in c)
c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS'), status from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0098' and object_type='PACKAGE BODY'"); print(c.fetchone())
io.open('PKG_SCP0098.BODY.FRESH7.sql','w',encoding='utf-8',newline='').write(b)
print('== AFTER6', b == io.open('PKG_SCP0098.BODY.AFTER6.sql',encoding='utf-8',newline='').read(), len(b))
c.execute("select name, type, line from all_dependencies d join all_source s on 1=0 where 1=0")
c.execute("""select name, type, count(*) from all_source where owner='SCM_MGR' and upper(text) like '%GT_SCP0098_%' and name <> 'PKG_SCP0098' group by name, type""")
print('other users of GT_SCP0098', c.fetchall())
c.execute("""select table_name, duration from all_tables where owner='SCM_MGR' and table_name like 'GT_SCP0098%' order by 1"""); print(c.fetchall())
