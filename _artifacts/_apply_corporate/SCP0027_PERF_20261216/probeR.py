import sys, io, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); cx.call_timeout=150000; c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
D="'20261109'"
IA=f"""SELECT DISTINCT DIVISION_ID, ITEM_ID FROM SCP_ANL_PRODUCTION_PLAN
 WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82')
   AND PLAN_START_YYYYMMDD >= {D} AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND'"""
TAIL="""AND XA.DIVISION_ID = XD.DIVISION_ID AND XA.CHILD_ITEM_ID = XD.ITEM_ID
 AND XA.CHILD_DIVISION_ID = XB.DIVISION_ID AND XA.CHILD_ITEM_ID = XB.ITEM_ID AND XA.CHILD_COMPANY_ID = XB.COMPANY_ID AND XA.CHILD_SITE_ID = XB.SITE_ID
 AND XA.DIVISION_ID = XC.DIVISION_ID AND XA.MODEL_ID = XC.ITEM_ID AND XA.COMPANY_ID = XC.COMPANY_ID AND XA.SITE_ID = XC.SITE_ID
 AND XA.ALT_PRIORITY = 'Y' AND XB.ACTIVE_FLAG = 'Y' AND XC.ACTIVE_FLAG = 'Y' AND XD.OPERATION_GROUP_ID = 'E'"""
SEL="SELECT {h} DISTINCT XA.DIVISION_ID, XA.MODEL_ID, XA.CHILD_ITEM_ID, XD.OPERATION_GROUP_ID FROM "
V={
 # 지금 원문(힌트 포함)
 'V0': SEL.format(h="/*+ NO_MERGE NO_MERGE(IA) LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */")+f"({IA}) IA, SCM_MST_MODEL_BOM XA, SCM_MST_FINAL_ITEM_V XD, SCM_MST_ITEM_SN XB, SCM_MST_ITEM_SN XC WHERE XA.DIVISION_ID = IA.DIVISION_ID AND XA.MODEL_ID = IA.ITEM_ID "+TAIL,
 # 구조 변경: 힌트 없음, 생산계획 품목은 IN 반조인
 'R1': SEL.format(h="")+f"SCM_MST_MODEL_BOM XA, SCM_MST_FINAL_ITEM_V XD, SCM_MST_ITEM_SN XB, SCM_MST_ITEM_SN XC WHERE (XA.DIVISION_ID, XA.MODEL_ID) IN ({IA}) "+TAIL,
 # 클라우드 모사(IX03 없음): 시험용 NO_INDEX
 'R1_noIX03': SEL.format(h="/*+ NO_INDEX(XA IX03_SCM_MST_MODEL_BOM) */")+f"SCM_MST_MODEL_BOM XA, SCM_MST_FINAL_ITEM_V XD, SCM_MST_ITEM_SN XB, SCM_MST_ITEM_SN XC WHERE (XA.DIVISION_ID, XA.MODEL_ID) IN ({IA}) "+TAIL,
 'V0nohint_noIX03': SEL.format(h="/*+ NO_INDEX(XA IX03_SCM_MST_MODEL_BOM) */")+f"({IA}) IA, SCM_MST_MODEL_BOM XA, SCM_MST_FINAL_ITEM_V XD, SCM_MST_ITEM_SN XB, SCM_MST_ITEM_SN XC WHERE XA.DIVISION_ID = IA.DIVISION_ID AND XA.MODEL_ID = IA.ITEM_ID "+TAIL,
}
io.open('probeR_sql.txt','w',encoding='utf-8').write('\n\n'.join(k+'\n'+v for k,v in V.items()))
for k in sys.argv[1:]:
    for i in range(2):
        t=time.time()
        try:
            c.execute(f"SELECT COUNT(*), SUM(ORA_HASH(DIVISION_ID||'|'||MODEL_ID||'|'||CHILD_ITEM_ID||'|'||OPERATION_GROUP_ID)) FROM ({V[k]})"); r=c.fetchone()
        except Exception as e: r=str(e)[:80]
        print(k,i,r,round(time.time()-t,2),flush=True)
        if isinstance(r,str): break
    try:
        c.execute(f"EXPLAIN PLAN SET STATEMENT_ID='{k}' FOR {V[k]}")
        c.execute(f"select plan_table_output from table(dbms_xplan.display('PLAN_TABLE','{k}','BASIC'))")
        print('\n'.join(r[0] for r in c if 'MODEL_BOM' in r[0] or 'HASH' in r[0] or 'NESTED' in r[0])[:1500])
    except Exception as e: print('plan err',e)
