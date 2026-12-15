-- 새 적재 문장 속도 점검. 조회만 함. 최신 확정(FN) 주간 계획으로 적재 SELECT 만 실행하고 자료는 쓰지 않음
SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
COLUMN OBJECT_NAME FORMAT A30
COLUMN LINES_CHARS FORMAT A18
COLUMN CORP_LINES_CHARS FORMAT A18
COLUMN ERR_TEXT FORMAT A120
COLUMN NAME FORMAT A30
COLUMN START_TIME FORMAT A20
COLUMN SESSION_INFO FORMAT A24
COLUMN PROGRAM FORMAT A30
COLUMN DESCRIPTION FORMAT A70
COLUMN LOG_TYPE FORMAT A10
PROMPT === 1. 적재 SELECT 소요 (사업부별 1줄. 조치 전에는 81_ST 가 2시간 58분 넘게 끝나지 않음)
DECLARE
  V_DIVISION_ID VARCHAR2(30 CHAR); V_SCP_PLAN_START_YYYYMMDD VARCHAR2(8 CHAR); V_SCP_PLAN_TYPE VARCHAR2(10 CHAR); V_SCP_SEQ PLS_INTEGER;
  V_SCP_PLAN_TAB SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST(); N NUMBER; Q NUMBER; T0 NUMBER;
BEGIN
  FOR R IN (SELECT * FROM (SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, SUBSTR(A.PLAN_TYPE, 1, 10) AS PLAN_TYPE, A.PLAN_SEQ, A.PLAN_ID
                                , ROW_NUMBER() OVER (PARTITION BY A.DIVISION_ID ORDER BY A.PLAN_START_YYYYMMDD DESC, A.PLAN_SEQ DESC) AS RN
                             FROM SCP_PLAN_VERSION_V A WHERE A.PLAN_CYCLE = 'WEEKLY' AND A.PLAN_TYPE = 'FN') WHERE RN = 1 ORDER BY DIVISION_ID) LOOP
    V_DIVISION_ID := R.DIVISION_ID; V_SCP_PLAN_START_YYYYMMDD := R.PLAN_START_YYYYMMDD; V_SCP_PLAN_TYPE := R.PLAN_TYPE; V_SCP_SEQ := R.PLAN_SEQ; T0 := DBMS_UTILITY.GET_TIME;
      SELECT DISTINCT M.PLAN_ID
        BULK COLLECT INTO V_SCP_PLAN_TAB
        FROM SCP_EGN_OTPT_SIPM_M M
       WHERE M.DIVISION_ID         = V_DIVISION_ID
         AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
         AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
         AND CASE WHEN REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')
                  THEN TO_NUMBER(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'))
             END                   = V_SCP_SEQ;
      SELECT COUNT(*), SUM(QTY) INTO N, Q FROM (
      SELECT X.DIVISION_ID
           , X.PLAN_START_YYYYMMDD
           , X.PLAN_TYPE
           , X.SEQ
           , MAX(X.OPERATION_GROUP)    AS BIZ_TYPE
           , NVL(X.PROJECT_CODE, '-')  AS PROJECT_CODE
           , X.FCST_TYPE
           , X.ITEM_ID
           , X.TO_SITE
           , X.INCOTERMS
           , X.FROM_SITE
           , X.BOD_ID
           , X.TRANSPORT_MODE
           , X.MEASURE
           , X.YYYYMMDD
           , SUM(X.QTY)                AS QTY
        FROM (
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
                 FROM (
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
                    , (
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
                    , (
                        SELECT S.SCM_SITE_ID
                             , MAX(S.SITE_TYPE)         AS SITE_TYPE
                          FROM SCM_MST_SITE S
                         GROUP BY S.SCM_SITE_ID
                      ) TS
                WHERE A.ORDER_ID              = B.ORDER_ID
                  AND B.TO_SITE_ID            = TS.SCM_SITE_ID(+)
                  AND NVL(TS.SITE_TYPE, '-') <> 'PLANT'
             ) X
       GROUP BY X.DIVISION_ID
              , X.PLAN_START_YYYYMMDD
              , X.PLAN_TYPE
              , X.SEQ
              , NVL(X.PROJECT_CODE, '-')
              , X.FCST_TYPE
              , X.ITEM_ID
              , X.TO_SITE
              , X.INCOTERMS
              , X.FROM_SITE
              , X.TRANSPORT_MODE
              , X.BOD_ID
              , X.MEASURE
              , X.YYYYMMDD
      );
    DBMS_OUTPUT.PUT_LINE('[적재] ' || R.DIVISION_ID || ', PLAN_ID ' || R.PLAN_ID || ', ' || R.PLAN_START_YYYYMMDD || '-' || R.PLAN_TYPE || '-' || R.PLAN_SEQ || ', 원장 계획 ' || V_SCP_PLAN_TAB.COUNT || '개, ' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9990.00') || '초, 행 ' || N || ', 수량 ' || Q);
  END LOOP;
END;
/
PROMPT === 2. 오늘 배치 로그 (배치를 다시 실행한 뒤 보면 START, TXN, END 가 나옴)
SELECT TO_CHAR(EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS') AS START_TIME, PROGRAM_NAME AS OBJECT_NAME, LOG_TYPE, SUBSTR(DESCRIPTION, 1, 70) AS DESCRIPTION
  FROM SCM_SYS_LOG_BATCH
 WHERE PROGRAM_NAME IN ('PR_SSP_ANL_SHIP_REQ_FG', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_PLN_PEGGING_PLAN') AND EVENT_DATE >= TRUNC(SYSDATE)
 ORDER BY EVENT_DATE;
EXIT
