import sys,time; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=90000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
src=open('SSP0023_PERF_20261214/05_measure.py',encoding='utf-8').read(); ns={}; i=src.index("U='minyonglee1'"); exec(src[i:src.index("if __name__")],ns)
pk=sys.argv[1]
x=ns['pln']('40','NJ00','20260913','20260901','20261107',model='MCCM350415A1'); print(x)
t=time.time(); k.callproc(f'PKG_{pk}.{x[0]}',[z or None for z in x[1]]+[k.var(oracledb.CURSOR)]); print('sec',time.time()-t); c.rollback()
k.execute("select sql_id,plan_hash_value,round(elapsed_time/1e6,2),executions,buffer_gets,rows_processed,program_line#,round(cpu_time/1e6,2),parse_calls,child_number,substr(replace(sql_text,chr(10),' '),1,90) from v$sql where program_id=(select object_id from all_objects where owner='SCM_MGR' and object_name=:1 and object_type='PACKAGE BODY') and last_active_time>sysdate-2/1440 order by elapsed_time desc fetch first 8 rows only",['PKG_'+pk])
R=k.fetchall(); [print(r) for r in R]
k.execute("select plan_table_output from table(dbms_xplan.display_cursor(:1,:2,'TYPICAL +PREDICATE'))",[R[0][0],R[0][9]]); open('SSP0023_PERF_20261214/run/mdl_plan.txt','w',encoding='utf-8').write('\n'.join(r[0] or '' for r in k.fetchall()))
