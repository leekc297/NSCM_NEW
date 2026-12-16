import sys, io, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); cx.call_timeout=200000; c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
H="/*+ NO_MERGE NO_MERGE(IA) LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */"
D=sys.argv[1]
A=io.open('branchA.sql',encoding='utf-8').read().replace('FN_GET_BUCKET_YYYYMMDD(-1)',D)
R4=io.open('branchA_R4.sql',encoding='utf-8').read().replace("'20261109'",D)
assert A.count(H)==1 and R4.count(H)==1
NOIX="/*+ NO_INDEX(XA IX03_SCM_MST_MODEL_BOM) */"
M="/*+ NO_MERGE NO_MERGE(IA) LEADING(IA XA XD XB XC) USE_NL(XB XC) USE_HASH(XD) */"
V={'V0':A,'M':A.replace(H,M),'M_noIX03':A.replace(H,M.replace(' */',' NO_INDEX(XA IX03_SCM_MST_MODEL_BOM) */')),'N0':A.replace(H,''),'N0_noIX03':A.replace(H,NOIX),'N4':R4.replace(H,''),'N4_noIX03':R4.replace(H,NOIX)}
HK="DIVISION_ID||'|'||MODEL_ID||'|'||CHILD_ITEM_ID||'|'||OPERATION_GROUP_ID"
for k in sys.argv[2:]:
    for i in range(2):
        t=time.time()
        try: c.execute(f"SELECT /*+ GATHER_PLAN_STATISTICS */ COUNT(*), SUM(ORA_HASH({HK})) FROM ({V[k]})"); r=c.fetchone()
        except Exception as e: r=str(e)[:80]
        print(D,k,i,r,round(time.time()-t,2),flush=True)
        if isinstance(r,str): break
    c.execute("select plan_table_output from table(dbms_xplan.display_cursor(null,null,'ALLSTATS LAST'))")
    print('\n'.join(l[:160] for l in (x[0] for x in c) if 'MODEL_BOM' in l or '|   0 |' in l))
