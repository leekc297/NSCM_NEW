import sys,time; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=90000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
k.execute("select object_name,object_id from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0026' and object_type='PACKAGE BODY'"); oid=k.fetchone()[1]
k.execute("select table_name,duration,num_rows,blocks from all_tables where owner='SCM_MGR' and table_name like 'GT_0026%'"); print(k.fetchall())
k.execute("select line,text from all_source where owner='SCM_MGR' and name='PKG_SSP0026' and type='PACKAGE BODY' and line between 826 and 905 order by line"); pass
def snap(): k.execute("SELECT PROGRAM_LINE#,SQL_ID,SUM(ELAPSED_TIME),SUM(BUFFER_GETS),SUM(EXECUTIONS) FROM V$SQL WHERE LAST_ACTIVE_TIME>SYSDATE-1/1440 AND :o>0 GROUP BY PROGRAM_LINE#,SQL_ID",o=oid); return {r[:2]:r[2:] for r in k.fetchall()}
def go(div,n=''):
    a=snap(); t=time.time(); rc=[k.var(oracledb.CURSOR) for _ in range(2)]
    k.callproc('PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK',['pack',div,'ALL','ALL','ALL','ALL',None,None,'20261214','20270211','perfchk',None]+rc); v=rc[0].getvalue(); r=len(v.fetchall()); t=time.time()-t; c.rollback(); b=snap()
    z=sorted(((b[q][0]-a.get(q,(0,0,0))[0],b[q][1]-a.get(q,(0,0,0))[1],q) for q in b),reverse=True)[:6]; print(div,n,round(t,2),r,[(q[2],round(q[0]/1e6,3),q[1]) for q in z if q[0]>3000],'',flush=True)
go('81');go('81');go('81')
k.execute("select sql_id,program_line#,elapsed_time/1e6/greatest(executions,1) e,buffer_gets/greatest(executions,1),executions,plan_hash_value,substr(sql_text,1,200) from v$sql where last_active_time>sysdate-10/86400 and parsing_schema_name not in('SYS') and buffer_gets/greatest(executions,1)>5000 order by 3 desc"); [print(r) for r in k.fetchall()]
