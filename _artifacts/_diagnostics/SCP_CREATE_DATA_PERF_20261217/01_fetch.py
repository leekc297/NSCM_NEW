import sys, os, datetime
sys.path.insert(0,'tools/DbConn'); import dbconn
D='_artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217/src'
c=dbconn.connect('tobe'); cur=c.cursor()
print('FETCHED', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
for n in ['PR_SCP_XLS_PSI_GLOBAL_SMALL','PR_SCP_XLS_PSI_GLOBAL_SMALL_S','PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S']:
    cur.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS'),status from all_objects where owner='SCM_MGR' and object_name=:n and object_type='PROCEDURE'",n=n)
    ddl,st=cur.fetchone()
    cur.execute("select text from all_source where owner='SCM_MGR' and name=:n and type='PROCEDURE' order by line",n=n)
    src=''.join(r[0] for r in cur.fetchall())
    open(f'{D}/{n}.ASIS.sql','w',encoding='utf-8',newline='').write(src)
    print(n, ddl, st, src.count('\n'), len(src))
