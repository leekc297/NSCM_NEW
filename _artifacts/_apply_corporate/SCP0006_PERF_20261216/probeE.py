import sys, io, time, re
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); cx.call_timeout=300000; c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
DIV=sys.argv[1]; path=sys.argv[2]   # path 81 -> lines 633-734 , 82 -> 1219-1313
L=io.open('body_before.sql',encoding='utf-8').read().split('\n')
a,b=(633,734) if path=='81' else (1219,1313)
S='\n'.join(L[a-1:b]).rstrip().rstrip(';')
S=re.sub(r"AND \(V_PROJECT_ALL = 'Y' OR .*\n","\n",S); S=re.sub(r"AND \(V_ITEM_ALL *= 'Y' OR .*\n","\n",S)
S=S.replace('P_DIVISION_ID',':DIV').replace('V_P_FROM_YYYYMMDD',':F').replace('V_P_TO_YYYYMMDD',':T')
assert 'V_' not in S, [l for l in S.split('\n') if 'V_' in l]
c.callproc('DBMS_OUTPUT.ENABLE',[None])
rc=c.var(oracledb.CURSOR) if False else None
import oracledb
rc=cx.cursor(); code=c.var(str); msg=c.var(str)
c.callproc('PKG_SCP0006.P_SCP0006_GET_PROJECT_ROUTE_SITE',[DIV,'ALL','','','202612','202711','ALL','T',rc,code,msg])
lv=c.var(str); st=c.var(int); F=T=None
while True:
    c.callproc('DBMS_OUTPUT.GET_LINE',(lv,st))
    if st.getvalue()!=0: break
    s=lv.getvalue() or ''
    if s.startswith('@p_from_yyyymmdd'): F=s.split('=')[1].strip()
    m=re.match(r'@v_to_yyyymmdd *= *(\d+)',s)
print('code',code.getvalue(),'F',F)
# P_TO: read from function output not printed; derive from GT? use V_TO via debug line list
c.execute("select count(*) from GT_0006_FINAL_ITEM"); print('final_item',c.fetchone())
EXI=S[S.index('WHERE EXISTS (SELECT /*+ NO_UNNEST */'):S.index(') IB')]
NEW="""WHERE IA.ITEM_ID IN (SELECT XC.PARENT_ITEM_ID
                                      FROM (SELECT XB.PARENT_ITEM_ID, XB.KEY_DATE, XB.EFF_END_DATE
                                                 , MAX(XB.KEY_DATE) OVER (PARTITION BY XB.PARENT_ITEM_ID) AS MAX_KEY_DATE
                                              FROM SCM_MST_BOM_ENG_SN XB
                                             WHERE XB.DIVISION_ID = :DIV) XC
                                     WHERE XC.KEY_DATE      = XC.MAX_KEY_DATE
                                       AND XC.EFF_END_DATE >= SYSDATE)
               """
HI="INDEX(B.SCM_MST_MODEL_BOM IX03_SCM_MST_MODEL_BOM)"; NOI="NO_INDEX(B.SCM_MST_MODEL_BOM IX03_SCM_MST_MODEL_BOM)"
V={'V0':S,'E1':S.replace(EXI,NEW),'U0':S.replace('WHERE EXISTS (SELECT /*+ NO_UNNEST */','WHERE EXISTS (SELECT',1)}
if HI in S: V['V0_noIX03']=S.replace(HI,NOI); V['E1_noIX03']=V['E1'].replace(HI,NOI); V['E1_noIXhint']=V['E1'].replace(' '+HI,'')
else: V['V0_noIX03']=S.replace('*/ DISTINCT',NOI.replace('B.SCM','B.SCM')+' */ DISTINCT',1); V['E1_noIX03']=V['E1'].replace('*/ DISTINCT',NOI+' */ DISTINCT',1)
TO=sys.argv[3]
def stat():
    c.execute("select n.name, s.value from v$mystat s, v$statname n where n.statistic#=s.statistic# and n.name in ('session logical reads','physical reads')"); return dict(c.fetchall())
for k in sys.argv[4:]:
    for i in range(2):
        s0=stat(); t=time.time()
        try:
            c.execute(f"SELECT COUNT(*), SUM(ORA_HASH(DIVISION_ID||'|'||SCM_SITE_ID||'|'||PROJECT_CODE||'|'||MODEL_ID||'|'||PLANT_PER_ITEM||'|'||CMPLTD_STATUS)) FROM ({V[k]})",DIV=DIV,F=F,T=TO); r=c.fetchone()
        except Exception as e: r=str(e)[:100]
        s1=stat(); print(DIV,k,i,r,round(time.time()-t,2),'gets',s1['session logical reads']-s0['session logical reads'],'phys',s1['physical reads']-s0['physical reads'],flush=True)
        if isinstance(r,str): break
