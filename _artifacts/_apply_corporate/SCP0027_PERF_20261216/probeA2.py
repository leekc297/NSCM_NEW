import sys, io, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
A=io.open('branchA.sql',encoding='utf-8').read()
D=sys.argv[1]
A2=A.replace('FN_GET_BUCKET_YYYYMMDD(-1)',"'%s'"%D); assert A2!=A
IA="SELECT DISTINCT DIVISION_ID, ITEM_ID FROM SCP_ANL_PRODUCTION_PLAN WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82') AND PLAN_START_YYYYMMDD >= '%s' AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND'"%D
for r in range(2):
    for k,q in (('IA','SELECT COUNT(*) FROM ('+IA+')'),('IA_rows',"SELECT COUNT(*) FROM SCP_ANL_PRODUCTION_PLAN WHERE PLAN_START_YYYYMMDD >= '%s' AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND'"%D),('A_all','SELECT COUNT(*) FROM ('+A2+')')):
        t=time.time(); c.execute(q); n=c.fetchone()[0]; print(D,r,k,n,round(time.time()-t,2),flush=True)
c.execute("select sql_id, round(elapsed_time/1e6,2), buffer_gets, disk_reads from v$sql where sql_text like 'SELECT COUNT(*) FROM (SELECT /*+ NO_MERGE NO_MERGE(IA)%' and last_active_time > sysdate-1/96")
print(c.fetchall())
