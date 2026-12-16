import sys, io, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); cx.call_timeout=200000; c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
A=io.open('branchA.sql',encoding='utf-8').read().replace('FN_GET_BUCKET_YYYYMMDD(-1)',"'20261109'")
old_ia_start="FROM (SELECT DISTINCT DIVISION_ID"
assert A.count(old_ia_start)==1
# 생산계획 품목 IA 에 공장 칸을 붙임
IA_OLD=A[A.index(old_ia_start):A.index(') IA')+4]
DIVF="""DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82')"""
IA_NEW=f"""FROM (SELECT DISTINCT PA.DIVISION_ID, PA.ITEM_ID, PB.PLANT_ID
                                  FROM (SELECT DISTINCT DIVISION_ID, ITEM_ID FROM SCP_ANL_PRODUCTION_PLAN
                                         WHERE {DIVF} AND PLAN_START_YYYYMMDD >= '20261109' AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND') PA
                                     , (SELECT DISTINCT DIVISION_ID, PLANT_ID FROM SCM_MST_MODEL_BOM WHERE {DIVF}) PB
                                 WHERE PB.DIVISION_ID = PA.DIVISION_ID
                               ) IA"""
R4=A.replace(IA_OLD,IA_NEW).replace("WHERE XA.DIVISION_ID        = IA.DIVISION_ID","WHERE XA.DIVISION_ID        = IA.DIVISION_ID\n                           AND XA.PLANT_ID           = IA.PLANT_ID")
assert R4.count('IA.PLANT_ID')==1
io.open('branchA_R4.sql','w',encoding='utf-8').write(R4)
SIM=lambda s: s.replace('INDEX(XA IX03_SCM_MST_MODEL_BOM)','NO_INDEX(XA IX03_SCM_MST_MODEL_BOM)')
V={'V0':A,'R4':R4,'R4_noIX03':SIM(R4),'PB_only':f"SELECT DISTINCT DIVISION_ID, PLANT_ID FROM SCM_MST_MODEL_BOM WHERE {DIVF}"}
for k in sys.argv[1:]:
    q=V[k]
    for i in range(2):
        t=time.time()
        try:
            c.execute("SELECT /*+ GATHER_PLAN_STATISTICS */ COUNT(*), SUM(ORA_HASH(" + ("DIVISION_ID||'|'||PLANT_ID" if k=='PB_only' else "DIVISION_ID||'|'||MODEL_ID||'|'||CHILD_ITEM_ID||'|'||OPERATION_GROUP_ID") + ")) FROM ("+q+")"); r=c.fetchone()
        except Exception as e: r=str(e)[:90]
        print(k,i,r,round(time.time()-t,2),flush=True)
        if isinstance(r,str): break
    c.execute("select plan_table_output from table(dbms_xplan.display_cursor(null,null,'ALLSTATS LAST'))")
    L=[x[0] for x in c]
    print('\n'.join(l[:175] for l in L if 'MODEL_BOM' in l or 'Id  |' in l or '|   0 |' in l or '|   1 |' in l))
