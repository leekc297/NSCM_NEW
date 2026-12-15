import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn, datetime
c=dbconn.connect('tobe').cursor()
c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0049' and object_type='PACKAGE BODY'"); ld=c.fetchone()[0]
rows=c.execute("select line,text from all_source where owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' order by line").fetchall()
with open(sys.argv[1],'w',encoding='utf-8') as f:
    for l,t in rows: f.write('%5d %s'%(l,t if t.endswith('\n') else t+'\n'))
print('LAST_DDL',ld,'FETCHED',datetime.datetime.now().strftime('%H:%M:%S'),'lines',len(rows))
