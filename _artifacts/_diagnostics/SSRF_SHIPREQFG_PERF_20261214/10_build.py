import pathlib,json,re
H=pathlib.Path(__file__).resolve().parent
a=open(H/'PR_SSP_ANL_SHIP_REQ_FG.ASIS.sql',encoding='utf-8',newline='').read()
crlf='\r\n' in a; s=a.replace('\r\n','\n'); M='[E20261214-SSRFFG]'; P=[]
def rp(o,n):
    global s
    assert s.count(o)==1,(s.count(o),o[:80]); s=s.replace(o,n); P.append([o,n])
rp(""" * 2026.10.30   ZIONEX       [PJ202650304] 티라엔진 제거 - SCP_PLN_SHIPMENT_PLAN(+PEGGING) -> SCP_OPT_SHIPMENT_PLAN_V(+PEGGING_V) 교체
""",""" * 2026.10.30   ZIONEX       [PJ202650304] 티라엔진 제거 - SCP_PLN_SHIPMENT_PLAN(+PEGGING) -> SCP_OPT_SHIPMENT_PLAN_V(+PEGGING_V) 교체
 * 2026.12.14   ZIONEX       """+M+""" 배치 멈춤 조치 - 선적계획 적재를 뷰 2개 대신 SCP_EGN_OTPT_SIPM_M 으로 바로 읽음
""")
rp("""  V_SCP_SEQ                   PLS_INTEGER;
""","""  V_SCP_SEQ                   PLS_INTEGER;
  V_SCP_PLAN_TAB              SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST();  /* """+M+""" 확정 주간 계획의 원장 PLAN_ID */
""")
rp("""      /* AS-IS : A LEFT OUTER JOIN B 이나 WHERE B.DIVISION_ID IS NOT NULL 로 결과는 A·B 내부 조인과 같다. C 는 B 기준 외부 조인 유지 */
""","""      /* """+M+""" 계획 유형, 차수는 원장 PLAN_ID 글자에서 잘라 쓰므로 대상 PLAN_ID 를 먼저 1번 구해 둠 */
      SELECT DISTINCT M.PLAN_ID
        BULK COLLECT INTO V_SCP_PLAN_TAB
        FROM SCP_EGN_OTPT_SIPM_M M
       WHERE M.DIVISION_ID         = V_DIVISION_ID
         AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
         AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
         AND CASE WHEN REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')
                  THEN TO_NUMBER(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'))
             END                   = V_SCP_SEQ;

      /* AS-IS : A LEFT OUTER JOIN B 이나 WHERE B.DIVISION_ID IS NOT NULL 로 결과는 A·B 내부 조인과 같다. C 는 B 기준 외부 조인 유지 */
""")
i=s.index("        FROM ( SELECT B.DIVISION_ID\n                    , B.PLAN_START_YYYYMMDD  "); j=s.index("             ) X\n       GROUP BY X.DIVISION_ID\n")
rp(s[i:j],"""        FROM ( /* """+M+""" 뷰 SCP_OPT_SHIPMENT_PLAN_PEGGING_V, SCP_OPT_SHIPMENT_PLAN_V 대신 원장을 바로 읽음. 집계 단위와 값 만드는 식은 뷰와 같음 */
               /* 페깅 뷰는 여기서 쓰지 않는 수요 우선순위, 내수수출 구분을 만들려고 엔진 수요 행마다 DM_PLN_NET_DEMAND 를 다시 집계함 */
               SELECT V_DIVISION_ID                     AS DIVISION_ID
                    , V_SCP_PLAN_START_YYYYMMDD         AS PLAN_START_YYYYMMDD
                    , V_SCP_PLAN_TYPE                   AS PLAN_TYPE
                    , V_SCP_SEQ                         AS SEQ
                    , B.OPERATION_GROUP
                    , A.PROJECT_CODE
                    , CAST(CASE WHEN A.DEMAND_ID = 'UNPEGGING' THEN '-'
                                ELSE NVL(A.FCST_TYPE, '-')
                           END AS VARCHAR2(20 CHAR))    AS FCST_TYPE
                    , CAST(B.ITEM_ID AS VARCHAR2(50 CHAR)) AS ITEM_ID
                    , NVL(B.TO_SITE_ID, '-')            AS TO_SITE
                    /* 2020.09.18  KBK  법인간 거래 - 실제 매출 Incoterms 적용 */
                    , NVL((SELECT C.SSP_INCOTERMS
                             FROM SCP_MST_BOD_N_V C
                            WHERE C.DIVISION_ID = V_DIVISION_ID
                              AND C.BOD_ID      = B.BOD_ID
                              AND ROWNUM        = 1)
                         , CAST(B.INCOTERMS AS VARCHAR2(10 CHAR))) AS INCOTERMS
                    , NVL(B.FROM_SITE_ID, '-')          AS FROM_SITE
                    , B.BOD_ID
                    , B.TRANSPORT_MODE
                    , 'SHIP_PLAN'                       AS MEASURE
                    , B.DEPARTURE_DATE                  AS YYYYMMDD
                    , CAST(NVL(A.QTY, 0) AS NUMBER(20,10)) AS QTY
                 FROM ( /* 오더 × 수요 단위 수량 */
                        SELECT M.ORDER_ID
                             , NVL(M.DEMAND_ID, 'UNPEGGING') AS DEMAND_ID
                             , MAX(M.PROJECT_CODE)      AS PROJECT_CODE
                             , MAX(M.FCST_TYPE)         AS FCST_TYPE
                             , SUM(M.QTY)               AS QTY
                          FROM SCP_EGN_OTPT_SIPM_M M
                         WHERE M.DIVISION_ID         = V_DIVISION_ID
                           AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                           AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                         GROUP BY M.PLAN_ID
                                , M.ORDER_ID
                                , NVL(M.DEMAND_ID, 'UNPEGGING')
                                , M.ITEM_ID
                      ) A
                    , ( /* 오더 단위 출하. SHIP_REQ 표시가 있는 오더는 제외 */
                        SELECT M.ORDER_ID
                             , M.FROM_SITE_ID
                             , M.TO_SITE_ID
                             , M.ITEM_ID
                             , M.INCOTERMS
                             , M.BOD_ID
                             , M.TRANSPORT_MODE
                             , CAST(NVL(M.OPERATION_GROUP, '-') AS VARCHAR2(10 CHAR)) AS OPERATION_GROUP
                             , M.DEPARTURE_DATE
                          FROM SCP_EGN_OTPT_SIPM_M M
                         WHERE M.DIVISION_ID         = V_DIVISION_ID
                           AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                           AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                           AND (V_DIVISION_ID <> '40' OR M.OPERATION_GROUP = 'A')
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
                    , ( /* 도착지가 PLANT 면 반제품이라 제외 */
                        SELECT S.SCM_SITE_ID
                             , MAX(S.SITE_TYPE)         AS SITE_TYPE
                          FROM SCM_MST_SITE S
                         GROUP BY S.SCM_SITE_ID
                      ) TS
                WHERE A.ORDER_ID              = B.ORDER_ID
                  AND B.TO_SITE_ID            = TS.SCM_SITE_ID(+)
                  AND NVL(TS.SITE_TYPE, '-') <> 'PLANT'
""")
t=s  # CR 없이 컴파일(클라우드 10_PATCH 와 같은 원문)
open(H/'PR_SSP_ANL_SHIP_REQ_FG.TOBE.sql','w',encoding='utf-8',newline='').write(t); json.dump(P,open(H/'pairs.json','w',encoding='utf-8'),ensure_ascii=False)
# 시험 사본 : COMMIT, 로그, 마지막 GT 비우기 제거. 오류는 그대로 올림
def test(x,n):
    x=x.replace('\r\n','\n'); x=re.sub(r'PROCEDURE PR_SSP_ANL_SHIP_REQ_FG','PROCEDURE '+n,x,count=1)
    x=re.sub(r'^\s*PR_SCM_SYS_LOG_BATCH\(.*$','    NULL;',x,flags=re.M); x=re.sub(r'\n  DELETE FROM GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG;\n  COMMIT;','\n',x)
    x=x.replace('    WHEN OTHERS THEN\n      ROLLBACK;','    WHEN OTHERS THEN\n      RAISE;',1); x=re.sub(r'\bCOMMIT;','NULL;',x); return x
for x,n in((a,'ZZ_SSRF_O'),(t,'ZZ_SSRF_N')): open(H/(n+'.sql'),'w',encoding='utf-8',newline='').write(test(x,n))
print('crlf',crlf,'pairs',len(P),len(t.splitlines()))
