import sys, io, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
A=io.open('branchA.sql',encoding='utf-8').read()
qs={'A_all':'SELECT COUNT(*) FROM ('+A+')',
    'IA':"SELECT COUNT(*) FROM (SELECT DISTINCT DIVISION_ID, ITEM_ID FROM SCP_ANL_PRODUCTION_PLAN WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82') AND PLAN_START_YYYYMMDD >= FN_GET_BUCKET_YYYYMMDD(-1) AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND')",
    'FINAL_V_E':"SELECT COUNT(*) FROM SCM_MST_FINAL_ITEM_V WHERE OPERATION_GROUP_ID='E'",
    'FINAL_V':"SELECT COUNT(*) FROM SCM_MST_FINAL_ITEM_V"}
for r in range(2):
    for k,q in qs.items():
        t=time.time(); c.execute(q); n=c.fetchone()[0]; print(r,k,n,round(time.time()-t,2),flush=True)
