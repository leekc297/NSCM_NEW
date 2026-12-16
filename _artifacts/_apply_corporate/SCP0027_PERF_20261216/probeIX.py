import sys, io, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
A=io.open('branchA.sql',encoding='utf-8').read().replace('FN_GET_BUCKET_YYYYMMDD(-1)',"'20261109'")
for tag,h in [('IX03',None),('IX01','INDEX(XA IX01_SCM_MST_MODEL_BOM)')]:
    q=A if h is None else A.replace('INDEX(XA IX03_SCM_MST_MODEL_BOM)',h)
    q='SELECT /*+ GATHER_PLAN_STATISTICS */ COUNT(*), SUM(ORA_HASH(DIVISION_ID||MODEL_ID||CHILD_ITEM_ID)) FROM ('+q+')' if False else q
    for i in range(2):
        t=time.time(); c.execute('SELECT COUNT(*) FROM ('+q+')'); print(tag,i,c.fetchone(),round(time.time()-t,2),flush=True)
