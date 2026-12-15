# PKG_SSP0060 4차: oWMS 재고 1번 읽기, 품목 목록 1번 실행. ASIS(DB 새 원문) -> TOBE, _PT, pairs.json
import sys,re,json,pathlib,oracledb,difflib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; wr=lambda f,s:open(H/f,'w',encoding='utf-8',newline='').write(s)
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
def src(t): k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0060' AND TYPE=:t ORDER BY LINE",t=t); return ''.join(r[0] for r in k.fetchall())
f=H/'PKG_SSP0060.BODY.ASIS.sql'
if not f.exists(): wr(f.name,src('PACKAGE BODY')); wr('PKG_SSP0060.SPEC.ASIS.sql',src('PACKAGE'))
a=open(f,encoding='utf-8',newline='').read(); s=a; P=[]
assert a==open(H.parent/'SSP0060_PERF_20261214C/PKG_SSP0060.BODY.TOBE.sql',encoding='utf-8',newline='').read(),'DB 원문이 직전 판과 다름'
def r(nm,o,n):
    global s
    assert s.count(o)==1 and a.count(o)==1,(nm,s.count(o),a.count(o)); s=s.replace(o,n); P.append((nm,o,n))
def owms(nm,seq,sa,sb):
    i=a.index(seq); i=a.index(f"FROM SSP_ANL_OWMS_STOCK_C2 {sa}\n",i); i=a.rindex('\n',0,i)+1
    e=f"GROUP BY {sa}.DIVISION_ID, {sa}.FROM_SITE, {sa}.ITEM_ID, {sa}.CUTOFF_DATE"; j=a.index(e,i); o=a[i:j]; assert len(o)<2500 and o.count('FROM SSP_ANL')==1,(nm,len(o))
    L=o.split('\n'); ind=' '*(len(L[0])-len(L[0].lstrip())); G=' '*8
    cond=o[o.index(f"AND {sa}.DIVISION_ID = P_DIVISION_ID"):].rstrip(); cond=re.sub(r'(?m)^(?!--)(?=.)',G,cond); cond=cond.replace(G+'AND','AND',1)
    cond=re.sub(r'(?m)^--(?= )','--'+G,cond)
    T=f"{sa}.DIVISION_ID, {sa}.FROM_SITE, {sa}.ITEM_ID, {sa}.CUTOFF_DATE, {sa}.STOCK_STATUS"; b=ind+'      '
    col='\n'.join(b+(' SELECT ' if x==0 else '     , ').replace(' SELECT ','SELECT ')+v for x,v in enumerate([f'{sa}.DIVISION_ID',f'{sa}.FROM_SITE',f'{sa}.ITEM_ID',f'{sa}.CUTOFF_DATE',f'{sa}.STOCK_STATUS',f'SUM({sa}.AVAILABLE_QTY) AS AVAILABLE_QTY'])).lstrip()
    n=(f"{ind}FROM (/* [E20261214-SSP0060OWM] 재고를 1번만 읽어 상태값별로 더한 뒤 상태값 목록과 맞춤. ROWNUM 은 목록보다 먼저 읽게 함 */\n{b}{col}\n{b}  FROM SSP_ANL_OWMS_STOCK_C2 {sa}\n{b} WHERE ROWNUM >= 1\n{b}   {cond}\n{b} GROUP BY {T}) {sa}\n"
       f"{ind}   , SCM_ADM_LOOKUP_MASTER_DETAIL {sb}\n{ind[:-1]}WHERE {sb}.LOOKUP_TYPE = 'OWMS_STOCK_STATUS'     /* C20220419-000607 */\n{ind} AND {sb}.VALID_YN = 'Y'\n{ind} AND {sb}.ATTRIBUTE1 = 'Y'\n{ind} AND {sb}.SEGMENT1 = {sa}.STOCK_STATUS\n")
    r(nm,o,n+o[len(o.rstrip(' ')):] )
owms('메인 BOH oWMS 재고',"                             , SUM(SA.AVAILABLE_QTY) AS BOH_QTY\n                             , 11 AS SEQ",'SA','SB')
owms('메인 oWMS 재고',"                     , SUM(XA.AVAILABLE_QTY) AS BOH_QTY\n                     , 7 AS SEQ",'XA','XB')
# 품목 목록 1번 : PSI Comment 본문을 목록을 받는 내부 프로시저로 옮기고, 원래 프로시저는 목록을 만들어 부름
b=a.index("    PROCEDURE P_SSP0060_GET_SHIPMENT_PSI_COMMENTS\n"); OP="        OPEN O_RC1 FOR\n"; e=a.index(OP,b)+len(OP); o=a[b:e]
arg=o[o.index('    (\n'):o.index('    )\n')]; hd=o[o.index('/*\n'):o.index('        V_ITEM_TAB  ')]
n=("    PROCEDURE P_SSP0060_PSI_COMMENTS_SUB\n"+arg.replace("       ,O_RC1 ","       ,V_ITEM_TAB              IN  T_STR_TAB\n       ,O_RC1 ")+"    )\n    IS\n/*\n * Program ID   : P_SSP0060_PSI_COMMENTS_SUB\n * Description  : [E20261214-SSP0060ITM] Shipment Plan Confrim COMMENTS LOAD. 품목 목록을 받아 씀(목록을 다시 만들지 않음)\n */\n    BEGIN\n"+OP)
r('PSI Comment 내부 프로시저',o,n)
ed="    END P_SSP0060_GET_SHIPMENT_PSI_COMMENTS;\n"
pub=o[:o.index("        V_ITEM_TAB := ")]+"        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);\n\n        P_SSP0060_PSI_COMMENTS_SUB(P_DIVISION_ID, P_COMPANY_ID, P_PLAN_START_YYYYMMDD, P_FROM_SITE, P_ITEM_ID, P_FROM_YYYYMMDD, P_TO_YYYYMMDD, V_ITEM_TAB, O_RC1);\n\n"
r('PSI Comment 끝',ed,"    END P_SSP0060_PSI_COMMENTS_SUB;\n\n"+pub+ed)
x="        P_SSP0060_GET_SHIPMENT_PSI_COMMENTS(P_DIVISION_ID, P_COMPANY_ID, P_PLAN_START_YYYYMMDD, P_FROM_SITE, P_ITEM_ID, P_FROM_YYYYMMDD, P_TO_YYYYMMDD, O_RC2);\n"
r('메인 NOTE',x,x.replace('GET_SHIPMENT_PSI_COMMENTS','PSI_COMMENTS_SUB').replace('P_TO_YYYYMMDD, O_RC2','P_TO_YYYYMMDD, V_ITEM_TAB, O_RC2').replace(';\n',';    /* [E20261214-SSP0060ITM] */\n'))
wr('PKG_SSP0060.BODY.TOBE.sql',s); json.dump(P,open(H/'pairs.json','w',encoding='utf-8'),ensure_ascii=False)
pt=lambda t:'CREATE OR REPLACE '+re.sub(r'PKG_SSP0060\b','PKG_SSP0060_PT',t)
wr('PT.BODY.sql',pt(s)); wr('PT.SPEC.sql',pt(open(H/'PKG_SSP0060.SPEC.ASIS.sql',encoding='utf-8',newline='').read()))
print('바꾼 곳',[(n,len(o),len(w)) for n,o,w in P]); D='\n'.join(difflib.unified_diff(a.split('\n'),s.split('\n'),lineterm='',n=2)); open(H/'diff.txt','w',encoding='utf-8').write(D); print(D)
