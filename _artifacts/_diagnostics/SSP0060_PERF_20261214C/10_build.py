# PKG_SSP0060 3차 속도 개선: ASIS(DB 새 원문) -> TOBE, _PT 시험 사본, pairs.json
import sys,re,json,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; wr=lambda f,s:open(H/f,'w',encoding='utf-8',newline='').write(s)
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
def src(t): k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0060' AND TYPE=:t ORDER BY LINE",t=t); return ''.join(r[0] for r in k.fetchall())
f=H/'PKG_SSP0060.BODY.ASIS.sql'
if not f.exists(): wr(f.name,src('PACKAGE BODY')); wr('PKG_SSP0060.SPEC.ASIS.sql',src('PACKAGE'))
a=open(f,encoding='utf-8',newline='').read(); s=a; P=[]
assert a==open(H.parent/'SSP0046_SSP0060_PERF_20261214/PKG_SSP0060.BODY.TOBE.sql',encoding='utf-8',newline='').read(),'DB 원문이 직전 판과 다름'
def r(nm,o,n):
    global s
    assert s.count(o)==1 and a.count(o)==1,(nm,s.count(o),a.count(o)); s=s.replace(o,n); P.append((nm,o,n))
def ctx(anchor,o):   # anchor 뒤 첫 o 의 위치로 유일한 덩어리를 만듦
    i=a.index(anchor); j=a.index(o,i)+len(o); return a[i:j]
FN='''
    END FN_SSP0060_ITEM_TAB;

    FUNCTION FN_SSP0060_STOCK_SITE_TAB
    (
        P_DIVISION_ID           IN  VARCHAR2
       ,P_COMPANY_ID            IN  VARCHAR2
       ,P_FROM_SITE             IN  VARCHAR2
    )
    RETURN T_STR_TAB
    IS
/*
 * Program ID   : FN_SSP0060_STOCK_SITE_TAB
 * Description  : [E20261214-SSP0060MES] SSP_DNM_GMES_STOCK_81_82 에 있는 출하 사이트 목록. PK 에서 사이트마다 1번만 읽음
 *                목록을 조건에 넣으면 PK(사업부, 회사, 사이트, 일자)를 일자까지 좁혀 읽음
 */
        V_SITE_TAB              T_STR_TAB := T_STR_TAB();
        V_SITE                  VARCHAR2(4000);
        V_CNT                   NUMBER;
    BEGIN
        SELECT MIN(FROM_SITE)
          INTO V_SITE
          FROM SSP_DNM_GMES_STOCK_81_82
         WHERE DIVISION_ID = P_DIVISION_ID
           AND COMPANY_ID = P_COMPANY_ID;

        WHILE V_SITE IS NOT NULL LOOP
            V_CNT := 1;
            IF TRIM(P_FROM_SITE) IS NOT NULL THEN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))
                 WHERE COLUMN_VALUE = V_SITE;
            END IF;
            IF V_CNT > 0 THEN
                V_SITE_TAB.EXTEND;
                V_SITE_TAB(V_SITE_TAB.COUNT) := V_SITE;
            END IF;

            SELECT MIN(FROM_SITE)
              INTO V_SITE
              FROM SSP_DNM_GMES_STOCK_81_82
             WHERE DIVISION_ID = P_DIVISION_ID
               AND COMPANY_ID = P_COMPANY_ID
               AND FROM_SITE > V_SITE;
        END LOOP;

        RETURN V_SITE_TAB;

    END FN_SSP0060_STOCK_SITE_TAB;

    FUNCTION FN_SSP0060_ESS_OPGRP_TAB
    (
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2
       ,P_PLAN_TYPE             IN  VARCHAR2
       ,P_SEQ                   IN  NUMBER
    )
    RETURN T_STR_TAB
    IS
/*
 * Program ID   : FN_SSP0060_ESS_OPGRP_TAB
 * Description  : [E20261214-SSP0060OPG] ESS(82) 생산계획 버전 1개에 있는 공정 그룹 목록. PK 에서 그룹마다 1번만 읽음
 *                목록을 조건에 넣으면 PK(사업부, 버전, 공정 그룹, 사이트)를 사이트까지 좁혀 읽음
 */
        V_OPGRP_TAB             T_STR_TAB := T_STR_TAB();
        V_OPGRP                 VARCHAR2(4000);
    BEGIN
        SELECT MIN(OPERATION_GROUP)
          INTO V_OPGRP
          FROM SCP_ANL_PRODUCTION_PLAN
         WHERE DIVISION_ID = '82'
           AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE = P_PLAN_TYPE
           AND SEQ = P_SEQ;

        WHILE V_OPGRP IS NOT NULL LOOP
            V_OPGRP_TAB.EXTEND;
            V_OPGRP_TAB(V_OPGRP_TAB.COUNT) := V_OPGRP;

            SELECT MIN(OPERATION_GROUP)
              INTO V_OPGRP
              FROM SCP_ANL_PRODUCTION_PLAN
             WHERE DIVISION_ID = '82'
               AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
               AND PLAN_TYPE = P_PLAN_TYPE
               AND SEQ = P_SEQ
               AND OPERATION_GROUP > V_OPGRP;
        END LOOP;

        RETURN V_OPGRP_TAB;

    END FN_SSP0060_ESS_OPGRP_TAB;
'''
r('목록 함수 2개 추가','\n    END FN_SSP0060_ITEM_TAB;\n',FN)
SITE="AND {a}FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(V_STOCK_SITE_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060MES] */\n"
DECL="        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();\n"; D1="        V_STOCK_SITE_TAB        T_STR_TAB := T_STR_TAB();                       /* [E20261214-SSP0060MES] 재고가 있는 출하 사이트 */\n"
CALL="        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);\n"; C1="        V_STOCK_SITE_TAB := FN_SSP0060_STOCK_SITE_TAB(P_DIVISION_ID, P_COMPANY_ID, P_FROM_SITE);\n"
BC=DECL+"    BEGIN\n"+CALL; BN=DECL+D1+"    BEGIN\n"+CALL+C1
# 메인 선언부
o="        V_ESS_PLAN_SEQ          NUMBER;\n"+BC
r('메인 선언부',o,o.replace(BC,BN.replace(D1,D1+"        V_ESS_OPGRP_TAB         T_STR_TAB := T_STR_TAB();                       /* [E20261214-SSP0060OPG] ESS(82) 생산계획 공정 그룹 */\n")))
Y="YYYYMMDD = P_PLAN_START_YYYYMMDD\n"
def gm(nm,anchor,ind,al,start=0):
    i=a.index(anchor,start); j=a.index(Y,i)+len(Y); o=a[i:j]; assert j-i<2500,(nm,j-i); r(nm,o,o+' '*ind+SITE.format(a=al)); return j
gm('메인 BOH MES 재고',"                             , 11 AS SEQ\n                          FROM (SELECT DIVISION_ID\n",35,'')
gm('메인 MES 재고',"                     , 8 AS SEQ\n                  FROM (SELECT DIVISION_ID\n",27,'')
o="                    V_ESS_PLAN_SEQ := NULL;\n            END;\n"; r('메인 공정 그룹 목록',o,o+"            V_ESS_OPGRP_TAB := FN_SSP0060_ESS_OPGRP_TAB(V_ESS_PLAN_START, V_ESS_PLAN_TYPE, V_ESS_PLAN_SEQ);\n")
o="                       AND XA.SEQ = V_ESS_PLAN_SEQ\n"; r('메인 생산계획',o,o+"                       AND XA.OPERATION_GROUP IN (SELECT COLUMN_VALUE FROM TABLE(V_ESS_OPGRP_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060OPG] */\n")
# 팝업 2개: 선언부 ~ 첫 문장 조건, 둘째 문장 조건을 각각 한 덩어리로
for nm,pr,ind in (('재고 팝업','GET_MES_STOCK',27),('재고 상세 팝업','GET_MES_STOCK_DETAIL',19)):
    b=a.index(f"    PROCEDURE P_SSP0060_{pr}\n"); e=a.index(f"    END P_SSP0060_{pr};",b)
    i=a.index(BC,b); j=a.index(Y,i)+len(Y); assert j<e; o=a[i:j]; r(nm+' 더블클릭',o,o.replace(BC,BN)+' '*ind+SITE.format(a='A.'))
    i=a.index("        /* 2. btnSearch */",j); j2=a.index(Y,i)+len(Y); assert j2<e; o=a[i:j2]; r(nm+' 조회 버튼',o,o+' '*ind+SITE.format(a='A.'))
wr('PKG_SSP0060.BODY.TOBE.sql',s); json.dump(P,open(H/'pairs.json','w',encoding='utf-8'),ensure_ascii=False)
pt=lambda t:'CREATE OR REPLACE '+re.sub(r'PKG_SSP0060\b','PKG_SSP0060_PT',t)
wr('PT.BODY.sql',pt(s)); wr('PT.SPEC.sql',pt(open(H/'PKG_SSP0060.SPEC.ASIS.sql',encoding='utf-8',newline='').read()))
print('바꾼 곳',len(P),[(n,len(o),len(w)) for n,o,w in P],'줄',a.count('\n'),s.count('\n'))
import difflib; open(H/'diff.txt','w',encoding='utf-8').write('\n'.join(difflib.unified_diff(a.split('\n'),s.split('\n'),lineterm='',n=2)))
