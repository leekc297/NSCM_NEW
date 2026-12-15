# PKG_SSP0046 4차 : 선적계획 적재(GT_SSP0046_PLAN_FG)에서 페깅 뷰, 선적계획 뷰 대신 원장 SCP_EGN_OTPT_SIPM_M 을 바로 읽음
import sys,re,json,pathlib,oracledb,difflib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; wr=lambda f,s:open(H/f,'w',encoding='utf-8',newline='').write(s)
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
def src(t): k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0046' AND TYPE=:t ORDER BY LINE",t=t); return ''.join(r[0] for r in k.fetchall())
f=H/'PKG_SSP0046.BODY.ASIS.sql'
if not f.exists(): wr(f.name,src('PACKAGE BODY')); wr('PKG_SSP0046.SPEC.ASIS.sql',src('PACKAGE'))
RAW=open(f,encoding='utf-8',newline='').read(); assert RAW==src('PACKAGE BODY') and RAW==open(H.parent/'SSP0046_PERF_20261214F/PKG_SSP0046.BODY.TOBE.sql',encoding='utf-8',newline='').read(),'DB 원문이 직전 판과 다름'
assert RAW.count('\n')==RAW.count('\r\n'); a=s=RAW.replace('\r\n','\n'); P=[]
i=a.index("      FROM (SELECT B.DIVISION_ID\n                 , B.PLAN_START_YYYYMMDD\n"); e="               AND A.SEQ                     = V_SCP_SEQ\n"; j=a.index(e,i)+len(e); o=a[i:j]; assert a.count(o)==1 and 'PEGGING_V' in o
SEQ="REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$')"
W="""                     WHERE M.DIVISION_ID         = V_DIVISION_ID
                       AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                       AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
"""
n=f"""      FROM (/* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046FG] 뷰 2개(SCP_OPT_SHIPMENT_PLAN_PEGGING_V, SCP_OPT_SHIPMENT_PLAN_V) 대신 원장을 사업부, 계획 시작일로 바로 읽음 */
            /*   뷰는 여기서 쓰지 않는 수요 우선순위, 내수수출 구분을 만들려고 순소요 DM_PLN_NET_DEMAND 를 함께 읽음. 집계 단위와 값 만드는 식은 뷰와 같음                          */
            SELECT V_DIVISION_ID                                            AS DIVISION_ID
                 , V_SCP_PLAN_START_YYYYMMDD                                AS PLAN_START_YYYYMMDD
                 , V_SCP_PLAN_TYPE                                          AS PLAN_TYPE
                 , V_SCP_SEQ                                                AS SEQ
                 , B.OPERATION_GROUP
                 , A.PROJECT_CODE
                 , CASE WHEN A.DEMAND_ID = 'UNPEGGING' THEN '-' ELSE NVL(A.FCST_TYPE, '-') END AS FCST_TYPE
                 , CAST(B.ITEM_ID AS VARCHAR2(50 CHAR))                     AS ITEM_ID
                 , NVL(B.TO_SITE_ID, '-')                                   AS TO_SITE
                 , (SELECT X.SSP_INCOTERMS
                      FROM SCP_MST_BOD_N_V X
                     WHERE X.DIVISION_ID = V_DIVISION_ID
                       AND X.BOD_ID      = B.BOD_ID
                       AND ROWNUM        = 1)                               AS INCOTERMS
                 , NVL(B.FROM_SITE_ID, '-')                                 AS FROM_SITE
                 , B.BOD_ID
                 , B.TRANSPORT_MODE
                 , 'SHIP_PLAN'                                              AS MEASURE
                 , B.DEPARTURE_DATE                                         AS YYYYMMDD
                 , CAST(NVL(A.QTY, 0) AS NUMBER(20,10))                     AS QTY
              FROM (/* 오더 × 수요 단위 수량 */
                    SELECT {SEQ}               AS SEQ_TXT
                         , M.ORDER_ID
                         , NVL(M.DEMAND_ID, 'UNPEGGING')                    AS DEMAND_ID
                         , MAX(M.PROJECT_CODE)                              AS PROJECT_CODE
                         , MAX(M.FCST_TYPE)                                 AS FCST_TYPE
                         , SUM(M.QTY)                                       AS QTY
                      FROM SCP_EGN_OTPT_SIPM_M M
{W}                     GROUP BY M.PLAN_ID
                            , M.ORDER_ID
                            , NVL(M.DEMAND_ID, 'UNPEGGING')
                            , M.ITEM_ID
                   ) A
                 , (/* 오더 단위 출하 */
                    SELECT {SEQ}               AS SEQ_TXT
                         , M.ORDER_ID
                         , M.FROM_SITE_ID
                         , M.TO_SITE_ID
                         , M.ITEM_ID
                         , M.BOD_ID
                         , M.TRANSPORT_MODE
                         , M.OPERATION_GROUP
                         , M.DEPARTURE_DATE
                      FROM SCP_EGN_OTPT_SIPM_M M
{W}                       AND M.OPERATION_GROUP     = V_BIZ_TYPE
                       AND M.DEPARTURE_DATE     >= V_FROM_YYYYMMDD
                       AND M.DEPARTURE_DATE     <= V_TO_YYYYMMDD
                     GROUP BY M.PLAN_ID
                            , M.ORDER_ID
                            , M.FROM_SITE_ID
                            , M.TO_SITE_ID
                            , M.ITEM_ID
                            , M.INCOTERMS
                            , M.BOD_ID
                            , M.TRANSPORT_MODE
                            , M.OPERATION_GROUP
                            , M.DEPARTURE_DATE
                            , M.ARRIVAL_DATE
                    HAVING UPPER(NVL(MAX(M.ATTRIBUTE1), '-')) NOT LIKE '%SHIP_REQ%'
                   ) B
                 , SCM_MST_PLAN P
                 , (SELECT SCM_SITE_ID
                         , MAX(SITE_TYPE)                                   AS SITE_TYPE
                      FROM SCM_MST_SITE
                     GROUP BY SCM_SITE_ID
                   ) TS
             WHERE A.ORDER_ID                = B.ORDER_ID
               AND A.SEQ_TXT                 = B.SEQ_TXT
               AND P.DIVISION_ID             = V_DIVISION_ID
               AND P.PLAN_NAME               = V_SCP_PLAN_START_YYYYMMDD
               AND P.PLAN_CYCLE              = 'WEEKLY'
               AND B.TO_SITE_ID              = TS.SCM_SITE_ID(+)
               AND NVL(TS.SITE_TYPE, '-')   <> 'PLANT'
               AND NVL(B.TO_SITE_ID, '-') NOT IN (SELECT SEGMENT1
                                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                                   WHERE LOOKUP_TYPE = 'AS_SITE_PLANT'
                                                     AND VALID_YN    = 'Y'
                                                     AND SEGMENT3    = V_DIVISION_ID)
"""
P.append(('선적계획 원장 바로 읽기',o,n)); s=s.replace(o,n)
o1="    V_SCP_SEQ                   NUMBER;\n"; n1=o1+"    V_SCP_PLAN_TAB              SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST();   /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046FG] 최신 주간 계획의 PLAN_ID */\n"; assert a.count(o1)==1; s=s.replace(o1,n1); P.append(('계획번호 변수',o1,n1))
o2="            V_SCP_SEQ                 := NULL;\n    END;\n"; assert a.count(o2)==1
n2=o2+f"""
    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046FG] 계획 유형, 차수는 PLAN_ID 글자에서 잘라 쓰므로 PLAN_ID 를 먼저 1번 구해 둠 */
    SELECT DISTINCT M.PLAN_ID
      BULK COLLECT INTO V_SCP_PLAN_TAB
      FROM SCP_EGN_OTPT_SIPM_M M
     WHERE M.DIVISION_ID         = V_DIVISION_ID
       AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
       AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
       AND CASE WHEN REGEXP_LIKE({SEQ}, '^[0-9]+$')
                THEN TO_NUMBER({SEQ})
           END                   = V_SCP_SEQ;
"""
s=s.replace(o2,n2); P.append(('계획번호 먼저 구함',o2,n2))
wr('PKG_SSP0046.BODY.TOBE.sql',s.replace('\n','\r\n')); json.dump(P,open(H/'pairs.json','w',encoding='utf-8'),ensure_ascii=False)
pt=lambda t:'CREATE OR REPLACE '+re.sub(r'PKG_SSP0046\b','PKG_SSP0046_PT',t)
wr('PT.BODY.sql',pt(s)); wr('PT.SPEC.sql',pt(open(H/'PKG_SSP0046.SPEC.ASIS.sql',encoding='utf-8',newline='').read())); print(len(o),len(n))
