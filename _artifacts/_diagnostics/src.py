import sys; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
for t in sys.argv[1:]:
    k.execute("select text from all_source where owner='SCM_MGR' and name=:1 order by type,line",[t]); print('#####',t); print(''.join(r[0] for r in k).replace('\r',''))
