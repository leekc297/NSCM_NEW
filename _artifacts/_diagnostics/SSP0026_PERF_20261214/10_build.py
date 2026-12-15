# PKG_SSP0026 조회 속도 12-14 : 출하계획 원장 바로 읽기(Pack, Cell), 생산계획 1번 읽기, 결과/피벗 적재 조인, 빈 조건 호출 때 적재 건너뜀
import re,json,pathlib
H=pathlib.Path(__file__).resolve().parent; wr=lambda f,s:open(H/f,'w',encoding='utf-8',newline='').write(s)
a=s=open(H/'PKG_SSP0026.BODY.ASIS.sql',encoding='utf-8',newline='').read(); assert '\r' not in a; P=[]
pk=(a.index('    PROCEDURE P_SSP0026_GET_SHIPMENT_REQUEST_PACK\n'),a.index('    END P_SSP0026_GET_SHIPMENT_REQUEST_PACK;')); cl=(pk[1],a.index('    END P_SSP0026_GET_SHIPMENT_REQUEST_CELL;'))
R=[]   # (위치, 옛, 새, 이름)
def rep(nm,o,n,rg):
    i=a.index(o,rg[0]); assert i<rg[1] and a.find(o,i+1,rg[1])<0,(nm,'여러 곳'); R.append((i,o,n,nm))
M='2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026'
SEQ="REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$')"
for rg in(pk,cl):
    rep('변수',"        V_SCP_SEQ                   NUMBER;\n" if rg is pk else re.search(r" +V_SCP_SEQ +NUMBER;\n",a[rg[0]:rg[1]])[0],(re.search(r" +V_SCP_SEQ +NUMBER;\n",a[rg[0]:rg[1]])[0])+f"        V_SCP_PLAN_TAB              SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST();   /* {M}FG] 최신 주간 계획의 PLAN_ID */\n"+(f"        V_ONE_TAB                   SYS.ODCINUMBERLIST   := SYS.ODCINUMBERLIST(1);    /* {M}RES] 값 1개 목록 */\n" if rg is pk else ''),rg)
    o="                V_SCP_SEQ                 := NULL;\n        END;\n"
    G=f"""
        /* {M}FG] 계획 유형, 차수는 PLAN_ID 글자에서 잘라 쓰므로 PLAN_ID 를 먼저 1번 구해 둠 */
        IF V_DIVISION_ID IS NOT NULL AND V_SCP_PLAN_START_YYYYMMDD IS NOT NULL THEN
            SELECT DISTINCT M.PLAN_ID
              BULK COLLECT INTO V_SCP_PLAN_TAB
              FROM SCP_EGN_OTPT_SIPM_M M
             WHERE M.DIVISION_ID         = V_DIVISION_ID
               AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
               AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
               AND CASE WHEN REGEXP_LIKE({SEQ}, '^[0-9]+$')
                        THEN TO_NUMBER({SEQ})
                   END                   = V_SCP_SEQ;
        END IF;
"""
    if rg is pk: G+=f"""
        /* {M}OPEN] 화면을 열 때 빈 조건으로 부르는 호출은 담을 행이 없어 적재를 건너뜀. 빈 값으로 만든 실행계획을 실제 조회가 다시 쓰는 것도 막음 */
        IF V_DIVISION_ID IS NOT NULL AND V_FROM_YYYYMMDD IS NOT NULL AND V_TO_YYYYMMDD IS NOT NULL THEN
"""
    rep('계획번호',o,o+G,rg)
o="        DBMS_LOB.CREATETEMPORARY(V_PIVOT, TRUE);\n"; rep('빈 조건 끝',o,"        END IF;   /* [E20261214-SSP0026OPEN] */\n\n"+o,pk)
pr=lambda op: f"""                                        WHERE M.DIVISION_ID         = V_DIVISION_ID
                                          AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                                          AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
{op}"""
def ship(al,semi,og): return f"""( /* {M}FG] 출하 뷰 대신 원장을 바로 읽음. 집계 단위와 값 만드는 식은 뷰와 같음 */
                                   SELECT V_DIVISION_ID                              AS DIVISION_ID
                                        , V_SCP_PLAN_START_YYYYMMDD                  AS PLAN_START_YYYYMMDD
                                        , V_SCP_PLAN_TYPE                            AS PLAN_TYPE
                                        , V_SCP_SEQ                                  AS SEQ
                                        , S.SEQ_TXT
                                        , S.ORDER_ID
                                        , NVL(S.OPERATION_GROUP, '-')                AS OPERATION_GROUP
                                        , CAST(S.ITEM_ID AS VARCHAR2(50 CHAR))       AS ITEM_ID
                                        , NVL(S.TO_SITE_ID, '-')                     AS TO_SITE
                                        , NVL(S.FROM_SITE_ID, '-')                   AS FROM_SITE
                                        , S.BOD_ID
                                        , S.TRANSPORT_MODE
                                        , 'SHIP_PLAN'                                AS MEASURE
                                        , S.DEPARTURE_DATE                           AS YYYYMMDD
                                        , S.LAST_UPDATED_BY
                                        , S.LAST_UPDATE_DATE
                                     FROM ( SELECT {SEQ} AS SEQ_TXT
                                                 , M.ORDER_ID
                                                 , M.FROM_SITE_ID
                                                 , M.TO_SITE_ID
                                                 , M.ITEM_ID
                                                 , M.BOD_ID
                                                 , M.TRANSPORT_MODE
                                                 , M.OPERATION_GROUP
                                                 , M.DEPARTURE_DATE
                                                 , MAX(M.LAST_UPDATED_BY)            AS LAST_UPDATED_BY
                                                 , MAX(M.LAST_UPDATE_DATE)           AS LAST_UPDATE_DATE
                                              FROM SCP_EGN_OTPT_SIPM_M M
                                             WHERE M.DIVISION_ID         = V_DIVISION_ID
                                               AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                                               AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
{og}                                               AND M.DEPARTURE_DATE     >= V_FROM_YYYYMMDD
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
                                          ) S
                                        , SCM_MST_PLAN P
{semi}                                 )  {al}
"""
def peg(al): return f"""                               , ( /* 오더 × 수요 단위 수량. 페깅 뷰가 함께 읽던 순소요 DM_PLN_NET_DEMAND 는 여기서 쓰지 않아 읽지 않음 */
                                   SELECT {SEQ} AS SEQ_TXT
                                        , M.ORDER_ID
                                        , CASE WHEN NVL(M.DEMAND_ID, 'UNPEGGING') = 'UNPEGGING' THEN '-' ELSE NVL(MAX(M.FCST_TYPE), '-') END AS FCST_TYPE
                                        , CAST(NVL(SUM(M.QTY), 0) AS NUMBER(20,10))  AS ALLOCATION_QTY
                                     FROM SCP_EGN_OTPT_SIPM_M M
                                    WHERE M.DIVISION_ID         = V_DIVISION_ID
                                      AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                                      AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                                    GROUP BY M.PLAN_ID
                                           , M.ORDER_ID
                                           , NVL(M.DEMAND_ID, 'UNPEGGING')
                                           , M.ITEM_ID
                                 )  {al}
"""
PW="""                                    WHERE P.DIVISION_ID = V_DIVISION_ID
                                      AND P.PLAN_NAME   = V_SCP_PLAN_START_YYYYMMDD
                                      AND P.PLAN_CYCLE  = 'WEEKLY'
"""
TS="""                                        , ( SELECT SCM_SITE_ID, MAX(SITE_TYPE) AS SITE_TYPE FROM SCM_MST_SITE GROUP BY SCM_SITE_ID ) TS
"""
I=' '*27
rep('Pack 원장',f"{I} FROM SCP_OPT_SHIPMENT_PLAN_V           A\n{I}    , SCP_OPT_SHIPMENT_PLAN_PEGGING_V   D\n",f"{I} FROM "+ship('A',PW,'')+peg('D'),pk)
rep('Cell 원장',f"{I} FROM SCP_OPT_SHIPMENT_PLAN_V           B\n{I}    , SCP_OPT_SHIPMENT_PLAN_PEGGING_V   A\n",f"{I} FROM "+ship('B',TS+PW+"                                      AND S.TO_SITE_ID  = TS.SCM_SITE_ID(+)\n                                      AND NVL(TS.SITE_TYPE, '-') <> 'PLANT'\n","                                               AND M.OPERATION_GROUP     = 'A'\n")+peg('A'),cl)
def keys(x,y): return ''.join(f"{I}{'WHERE' if i==0 else '  AND'} {x+'.'+c:<21} = {y}.{c}\n" for i,c in enumerate(['MASTER_ID','PLAN_ID','OUT_VERSION_ID','DIVISION_ID','PLAN_START_YYYYMMDD','PLAN_TYPE','SEQ','ORDER_ID']))
for x,y,rg in(('A','D',pk),('A','B',cl)):
    m=re.search(r" +WHERE A\.MASTER_ID +=.*?\n(?: +AND A\.\w+ += "+y+r"\.\w+\n){7}",a[rg[0]:rg[1]]); o=m[0]
    rep('원장 조인',o,f"{I}WHERE A.SEQ_TXT               = {y}.SEQ_TXT\n{I}  AND A.ORDER_ID              = {y}.ORDER_ID\n",rg)
rep('Cell 반제품',"                             AND B.SEMI_YN               = 'N'\n","",cl)
# PACK_FP
i=a.index("        SELECT /*+ NO_MERGE(IA) NO_PUSH_PRED(IA) */\n               A.DIVISION_ID\n             , A.ITEM_ID\n             , A.SCM_SITE_ID                    AS FROM_SITE\n             , '-'                              AS TO_SITE\n             , 'PACK_FP'"); j=a.index(';\n',i)+2
rep('생산계획 1번 읽기',a[i:j],f"""        /* {M}FP] 모델, 사이트별 최신 CUTOFF_DATE 를 구하려고 생산계획을 2번 읽던 것을 1번으로 줄임 */
        SELECT V_DIVISION_ID                    AS DIVISION_ID
             , A.ITEM_ID
             , A.SCM_SITE_ID                    AS FROM_SITE
             , '-'                              AS TO_SITE
             , 'PACK_FP'                        AS MEASURE
             , A.PROD_DATE                      AS YYYYMMDD
             , '-'                              AS BOD_ID
             , SUM(A.PROD_QTY)                  AS QTY
             , '-'                              AS INCOTERMS
             , '-'                              AS TRANSPORT_MODE
             , '-'                              AS FCST_TYPE
             , 4                                AS SEQ
             , '-'                              AS LAST_UPDATED_BY
             , NULL                             AS LAST_UPDATE_DATE
             , '-'                              AS REMARK
          FROM ( SELECT G.*
                      , MAX(G.CUTOFF_DATE) OVER (PARTITION BY G.SCM_SITE_ID, G.PACK_MODEL_CODE) AS MAX_CUTOFF_DATE
                   FROM ( SELECT T.SCM_SITE_ID
                               , T.PACK_MODEL_CODE
                               , T.CUTOFF_DATE
                               , CASE WHEN T.PROD_DATE BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD THEN T.PROD_DATE END AS PROD_DATE   /* 기간 밖은 최신 일자 계산에만 씀 */
                               , CASE WHEN T.PROD_DATE BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD THEN T.ITEM_ID   END AS ITEM_ID
                               , SUM(NVL(T.PROD_QTY, 0)) AS PROD_QTY
                            FROM SCM_DNM_SCS_PROD_PLAN  T
                           WHERE T.DIVISION_ID      = V_DIVISION_ID
                             AND T.PACK_MODEL_CODE IS NOT NULL
                             AND T.CUTOFF_DATE     IS NOT NULL
                             AND T.SCM_SITE_ID     IN ( SELECT C.SCM_SITE_ID
                                                          FROM SCM_MST_SITE  C
                                                         WHERE C.DIVISION_ID     = V_DIVISION_ID
                                                           AND C.SITE_TYPE       = 'PLANT'
                                                           AND C.VALID_YN        = 'Y'
                                                           AND C.OSP_YN          = 'Y'
                                                           AND C.OPERATION_GROUP = 'P' )
                           GROUP BY T.SCM_SITE_ID
                                  , T.PACK_MODEL_CODE
                                  , T.CUTOFF_DATE
                                  , CASE WHEN T.PROD_DATE BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD THEN T.PROD_DATE END
                                  , CASE WHEN T.PROD_DATE BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD THEN T.ITEM_ID   END
                        )  G
               )  A
         WHERE A.CUTOFF_DATE  = A.MAX_CUTOFF_DATE
           AND A.PROD_DATE   IS NOT NULL
         GROUP BY A.SCM_SITE_ID
                , A.ITEM_ID
                , A.PROD_DATE;
""",pk)
# RESULT
C0="""                      , T.BOD_ID
                      , T.QTY
                      , T.INCOTERMS
                      , T.TRANSPORT_MODE
                      , T.FCST_TYPE
                      , TT1.COLUMN_NAME                 AS MEASURE
                      , TT1.COLUMN_LABEL_NAME           AS MEASURE_NAME
                      , TT1.ATTRIBUTE3                  AS BACK_COLOR
"""
FR="""                   FROM GT_0026_ROWDATA         T
                      , SCM_MST_SHEET_MEASURE   TT1
                  WHERE TT1.PROGRAM_ID = C_PROGRAM_ID
--                  AND TT1.SHEET_NAME = P_SHEET_NAME
                    AND TT1.SHEET_NAME = V_SHEET_NAME
"""
for nm,h1,keep,al in(('결과 합계행',"                 FROM",0,'IA'),('결과 상세행','',1,'IB')):
    x=a.index(f"          FROM ( SELECT DISTINCT T.DIVISION_ID\n",a.index("        INSERT INTO GT_0026_RESULT\n",pk[0]) if al=='IA' else a.index("        SELECT /*+ NO_MERGE(IB) NO_PUSH_PRED(IB) */ DISTINCT\n",pk[0])); y=a.index(f"               )  {al}\n",x); o=a[x:y]; assert C0 in o and FR in o
    n=o.replace(C0,("                      , T.BOD_ID\n                      , T.INCOTERMS\n                      , T.TRANSPORT_MODE\n                      , T.FCST_TYPE\n" if keep else '')+"                      , TT1.COLUMN_NAME                 AS MEASURE\n")
    n=n.replace(FR,FR.replace("TT1\n                  WHERE",f"TT1\n                      , TABLE(V_ONE_TAB)        T1    /* {M}RES] 값 1개 목록. 작업 표를 1행으로 짐작해 행마다 다시 읽는 계획을 피함. 안 쓰는 칸은 빼서 중복 행을 줄임 */\n                  WHERE"))
    rep(nm,o,n,pk)
# PIVOT_TEMP
o="          FROM GT_0026_RESULT      A\n             , SCM_SYS_CALENDAR_M  B\n"; assert a.find(o,pk[0],pk[1])>0
rep('피벗 적재',o,f"""          FROM ( SELECT R.DIVISION_ID
                      , R.ITEM_ID
                      , R.FROM_SITE
                      , R.TO_SITE
                      , R.MEASURE
                      , R.YYYYMMDD
                      , R.BOD_ID
                      , R.QTY
                      , R.INCOTERMS
                      , R.TRANSPORT_MODE
                      , R.SEQ
                   FROM GT_0026_RESULT     R
                      , TABLE(V_ONE_TAB)   T1    /* {M}RES] 값 1개 목록. 작업 표를 1행으로 짐작해 사이트 마스터를 행마다 다시 읽는 계획을 피함 */
                  WHERE ROWNUM >= 1
               )  A
             , SCM_SYS_CALENDAR_M  B
""",pk)
for i,o,n,nm in sorted(R,reverse=True): assert s[i:i+len(o)]==o,nm; s=s[:i]+n+s[i+len(o):]
wr('PKG_SSP0026.BODY.TOBE.sql',s); json.dump([(nm,o,n) for i,o,n,nm in sorted(R)],open(H/'pairs.json','w',encoding='utf-8'),ensure_ascii=False)
pt=lambda t:'CREATE OR REPLACE '+re.sub(r'PKG_SSP0026\b','PKG_SSP0026_PT',t); wr('PT.BODY.sql',pt(s)); wr('PT.SPEC.sql',pt(open(H/'PKG_SSP0026.SPEC.ASIS.sql',encoding='utf-8',newline='').read())); print([(nm,len(o),len(n)) for i,o,n,nm in sorted(R)])
