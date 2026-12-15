import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor()
c.execute("select last_ddl_time from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0049' and object_type='PACKAGE BODY'"); print('LAST_DDL',c.fetchone())
rows=c.execute("select line,text from all_source where owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' and line between 1170 and 1200 or (owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' and line between 4990 and 5400) order by line").fetchall()
with open(r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/src_5013.txt','w',encoding='utf-8') as f:
    for l,t in rows: f.write('%5d %s'%(l,t if t.endswith('\n') else t+'\n'))
print(len(rows))
