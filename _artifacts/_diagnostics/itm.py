import sys,time; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=90000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
src=open('SSP0022_PERF_20261214/05_measure.py',encoding='utf-8').read(); ns={}; i=src.index("U='minyonglee1'"); exec(src[i:src.index("if __name__")],ns)
x=ns['psi']('82','NB00','20261115','20261103','20270109',item='APCAN1083A')
for n in range(3):
    for pk in('SSP0022','SSP0022_PT'):
        k.execute("select name,value from v$mystat s join v$statname n using(statistic#) where name in('parse time elapsed','parse count (hard)','DB time')"); a=dict(k.fetchall())
        t=time.time(); k.callproc(f'PKG_{pk}.{x[0]}',[z or None for z in x[1]]+[k.var(oracledb.CURSOR) for _ in range(2)]); t=time.time()-t; c.rollback()
        k.execute("select name,value from v$mystat s join v$statname n using(statistic#) where name in('parse time elapsed','parse count (hard)','DB time')"); print(pk,round(t,2),{q:v-a[q] for q,v in k.fetchall()})
k.execute("select sql_id,child_number,plan_hash_value,round(elapsed_time/1e6,2),executions,buffer_gets,program_line#,substr(replace(sql_text,chr(10),' '),1,60) from v$sql where program_id=(select object_id from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0022_PT' and object_type='PACKAGE BODY') and last_active_time>sysdate-1/1440 order by elapsed_time/greatest(executions,1) desc fetch first 6 rows only"); [print(r) for r in k.fetchall()]
