import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=30000; k=c.cursor()
k.execute("SELECT SQL_FULLTEXT,PROGRAM_ID FROM V$SQL WHERE SQL_ID='8zawunaf2a0wh' AND ROWNUM=1"); r=k.fetchone(); print(r[0].read(),r[1])
k.execute("SELECT OWNER,OBJECT_NAME,OBJECT_TYPE FROM ALL_OBJECTS WHERE OBJECT_ID=:i",i=r[1]); n=k.fetchone(); print(n)
if 'PACKAGE' not in n[2]:
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n ORDER BY LINE",n=n[1]); print(''.join(x[0] for x in k))
