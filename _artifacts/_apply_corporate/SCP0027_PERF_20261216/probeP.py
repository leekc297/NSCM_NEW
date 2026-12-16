import sys, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
c.execute("select count(*), min(partition_name), max(high_value_length) from all_tab_partitions where table_owner='SCM_MGR' and table_name='SCP_ANL_PRODUCTION_PLAN'"); print('parts', c.fetchone())
D=sys.argv[1]
base="SELECT DISTINCT DIVISION_ID, ITEM_ID FROM SCP_ANL_PRODUCTION_PLAN WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82') AND PLAN_START_YYYYMMDD >= '%s' AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND'"%D
pr=base+" AND PLAN_START_YYYYMMDD_DATE >= TO_DATE('%s','YYYYMMDD')"%D
for r in range(3):
    for k,q in (('O',base),('P',pr)):
        t=time.time(); c.execute('SELECT /*+ GATHER_PLAN_STATISTICS */ * FROM ('+q+') ORDER BY 1,2'); rows=c.fetchall(); el=round(time.time()-t,2)
        c2=cx.cursor(); c2.execute("select sum(last_cr_buffer_gets) from v$sql_plan_statistics where sql_id=(select prev_sql_id from v$session where sid=sys_context('userenv','sid'))")
        print(D,r,k,len(rows),hash(tuple(rows)),el,c2.fetchone(),flush=True)
