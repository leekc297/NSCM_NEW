import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor()
print(c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0049' and object_type='PACKAGE BODY'").fetchone())
with open('src13.txt','w',encoding='utf-8') as f:
    for l,t in c.execute("select line,text from all_source where owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' order by line"): f.write('%d\t%s'%(l,t if t.endswith('\n') else t+'\n'))
for t in ('GT_SCP0049_LTY_NX','GT_SCP0049_ALL_NX'):
    print(t,[r[0] for r in c.execute("select column_name from all_tab_columns where owner='SCM_MGR' and table_name=:1 order by column_id",[t])])
