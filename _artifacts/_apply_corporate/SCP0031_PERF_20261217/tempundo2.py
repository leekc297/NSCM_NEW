import sys, time, json, oracledb
sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_diagnostics'); import ora
u,p,d=ora.conn_info()
args=['20261116','20271114','81','','','','','20261116','FN','3','SCP0031','Global PSI','VQ_CHECK','DAILY','Y','F']
SQLQ="select sum(elapsed_time),sum(executions) from v$sql where sql_id='84bts8qp36pyy'"
for mode in ['FALSE']:
    c=oracledb.connect(user=u,password=p,dsn=d); cur=c.cursor()
    cur.execute("alter session set temp_undo_enabled="+mode)
    cur.execute("alter session set current_schema=SCM_MGR")
    m=c.cursor()
    for i in range(3):
        if i==1: cur.execute('alter session set temp_undo_enabled=TRUE'); print('-- 2회차 전 세션 설정 TRUE', flush=True)
        m.execute(SQLQ); e0,x0=m.fetchone()
        r1=c.cursor(); r2=c.cursor()
        t=time.time(); cur.callproc('PKG_SCP0031.P_SCP0031_GET_GLOBAL_PSI', args+[r1,r2]); tp=time.time()-t
        n=len(r1.fetchall()); tf=time.time()-t-tp
        m.execute(SQLQ); e1,x1=m.fetchone()
        cur.execute("select n.name, s.value from v$mystat s join v$statname n on n.statistic#=s.statistic# where n.name in ('redo size','undo change vector size')")
        st=dict(cur.fetchall())
        print(mode, i+1, '프로시저 %.2f초 결과 %.2f초 %d행 DELETE %.2f초 redo %dMB undo %dMB'%(tp,tf,n,(e1-e0)/1e6,st['redo size']/1048576,st['undo change vector size']/1048576), flush=True)
    c.close()
