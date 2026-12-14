import sys,io; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); c=t.cursor()
for ty,fn in (('PACKAGE BODY','body_before.sql'),('PACKAGE','spec_before.sql')):
    c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SSP0026' and type=:t order by line", t=ty)
    s=''.join(r[0] for r in c.fetchall()); io.open(fn,'w',encoding='utf-8',newline='').write(s); print(fn,len(s))
c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0026' and object_type='PACKAGE BODY'"); print(c.fetchone())
