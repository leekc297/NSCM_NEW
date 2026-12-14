-- SOURCE-FRESH: SCM_MGR.PKG_SSP0060 PACKAGE BODY LAST_DDL=2026-12-09 17:53:20 FETCHED=2026-12-09 17:56 DB=ZIOUI1
-- PKG_SSP0060 메인 조회(P_SSP0060_GET_SHIPMENT_PLAN) 속도 개선. PACKAGE BODY 1개. 바꿀 곳 4곳을 먼저 전부 확인함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 아무것도 바꾸지 않고 멈춤
-- 4-1 WH_STOCK, 4-3 SHIP_AVAL_GAP : 작업 표 GT_0060_RESULT 를 행마다 다시 읽던 합계 → 누적 합계 1번 읽기
-- 1. BOH ESS Packer 분기 2곳 : SSP_DNM_ESS_PACKER_STOCK_V 를 같은 원문 인라인 뷰로 바꾸고 A.CUTOFF_DATE = V_BOH_DATE + 1 추가(SCM_STOCK_H 를 기준일 인덱스로 읽음)
-- 클라우드 SSP_DNM_ESS_PACKER_STOCK_V 원문이 사내와 다르면(띄어쓰기 제외) 멈춤. 원문의 CR(CHR(13))은 빼고 비교, 치환함
SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0060_PERF_20261209';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0060_PERF_20261209 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  SRC   CLOB;
  ORG   CLOB;
  STATE VARCHAR2(10) := 'NEW';
  BAD   NUMBER := 0;
  CHG   NUMBER := 0;
  E     NUMBER := 0;
  VT    VARCHAR2(32767);

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE A(P_OLD VARCHAR2, P_NEW VARCHAR2) IS
    /* 띄어쓰기, 줄바꿈, '--' 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음 */
    O   VARCHAR2(32767) := REPLACE(P_OLD, CHR(13));
    X   VARCHAR2(32767) := REPLACE(P_NEW, CHR(13));
    TYPE T_TOK IS TABLE OF VARCHAR2(4000) INDEX BY PLS_INTEGER;
    TK  T_TOK;
    NT  PLS_INTEGER := 0;
    LN  VARCHAR2(32767);
    WD  VARCHAR2(4000);
    P   PLS_INTEGER;
    Q   PLS_INTEGER;
    K   NUMBER := 0;
    I   NUMBER := 1;
    EP  NUMBER;
    Q0  NUMBER;
    FS  NUMBER;
    FE  NUMBER;
    LEN NUMBER;
    LNO NUMBER;
    C   VARCHAR2(4);
    OK  BOOLEAN;
  BEGIN
    IF DBMS_LOB.INSTR(SRC, X) > 0 THEN
      W('[건너뜀] 이미 바뀐 곳: ' || SUBSTR(REPLACE(X, CHR(10), ' '), 1, 120)); RETURN;
    END IF;
    P := 1;
    WHILE P <= LENGTH(O) LOOP
      Q := INSTR(O, CHR(10), P);
      IF Q = 0 THEN Q := LENGTH(O) + 1; END IF;
      LN := REPLACE(SUBSTR(O, P, Q - P), CHR(9), ' ');
      P := Q + 1;
      IF LTRIM(LN) LIKE '--%' THEN
        LN := NULL;
      END IF;
      LOOP
        LN := LTRIM(LN);
        EXIT WHEN LN IS NULL;
        Q := INSTR(LN, ' ');
        IF Q = 0 THEN WD := LN; LN := NULL; ELSE WD := SUBSTR(LN, 1, Q - 1); LN := SUBSTR(LN, Q); END IF;
        NT := NT + 1; TK(NT) := WD;
      END LOOP;
    END LOOP;
    LEN := DBMS_LOB.GETLENGTH(SRC);
    LOOP
      I := DBMS_LOB.INSTR(SRC, TK(1), I);
      EXIT WHEN NVL(I, 0) = 0;
      EP := I + LENGTH(TK(1));
      OK := TRUE;
      FOR J IN 2 .. NT LOOP
        Q0 := EP;
        WHILE EP <= LEN LOOP
          C := DBMS_LOB.SUBSTR(SRC, 1, EP);
          IF C IN (' ', CHR(9), CHR(10)) THEN
            EP := EP + 1;
          ELSIF DBMS_LOB.SUBSTR(SRC, 2, EP) = '--' THEN
            Q := DBMS_LOB.INSTR(SRC, CHR(10), EP);
            IF NVL(Q, 0) = 0 THEN EP := LEN + 1; ELSE EP := Q + 1; END IF;
          ELSE
            EXIT;
          END IF;
        END LOOP;
        IF EP = Q0 OR NVL(DBMS_LOB.SUBSTR(SRC, LENGTH(TK(J)), EP), CHR(0)) <> TK(J) THEN
          OK := FALSE; EXIT;
        END IF;
        EP := EP + LENGTH(TK(J));
      END LOOP;
      IF OK THEN K := K + 1; FS := I; FE := EP; END IF;
      I := I + 1;
    END LOOP;
    IF K <> 1 THEN
      BAD := BAD + 1; W('[중지] 바꿀 곳 ' || K || '건, 기대 1건: ' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 160));
    ELSE
      LNO := 1; Q := 1;
      LOOP
        Q := DBMS_LOB.INSTR(SRC, CHR(10), Q);
        EXIT WHEN NVL(Q, 0) = 0 OR Q >= FS;
        LNO := LNO + 1; Q := Q + 1;
      END LOOP;
      W('[일치] ' || LNO || '줄부터: ' || SUBSTR(REPLACE(X, CHR(10), ' '), 1, 100));
      SRC := SUBSTR(SRC, 1, FS - 1) || LTRIM(X, ' ' || CHR(9)) || SUBSTR(SRC, FE);
      CHG := CHG + 1;
    END IF;
  END;
BEGIN
  SELECT TEXT INTO VT FROM ALL_VIEWS WHERE OWNER = 'SCM_MGR' AND VIEW_NAME = 'SSP_DNM_ESS_PACKER_STOCK_V';
  IF TRIM(REGEXP_REPLACE(REPLACE(VT, CHR(13)), '\s+', ' ')) <> TRIM(REGEXP_REPLACE(q'^SELECT IA.SCM_SITE_ID
     , NVL(A.COMPANY_ID, '*')                                       AS COMPANY_ID
     , A.DIVISION_ID
     , NVL(A.SITE_ID, '*')                                          AS SITE_ID
     , NVL(A.PLANT_ID, '*')                                         AS PLANT_ID
     , NVL(A.FACTORY_ID, '*')                                       AS FACTORY_ID
     , NVL(A.STORAGE_ID, '*')                                       AS STORAGE_ID
     , A.CUTOFF_DATE - 1                                            AS CUTOFF_DATE   /* STOCK은 BOH 일자 기준 처리되어 EOH 기준일자로 변경 */
     , A.SEQ
     , A.STOCK_TYPE
     , A.ITEM_ID
     , A.ITEM_ID                                                    AS ORIGIN_ITEM_ID
     , NVL(A.QTY2, 0) + NVL(A.MOVING_QTY, 0) + NVL(A.DEFECT_QTY, 0) AS SCM_QTY       /* 출하가능재고에서 MOVING_QTY 제외 */
     , NVL(A.QTY2, 0)                                               AS SSP_QTY
     , A.LANE
     , A.PRODUCTION_TYPE
     , A.AVAILABLE_DATE
     , A.REMAIN_LEAD_TIME
     , A.HOLDING_DATE
     , A.QTY
     , A.QTY_UOM
     , A.STOCK_STATUS
     , A.OPERATION_ID
     , A.LINE_ID
     , A.OUTSOURCING_FLAG
     , A.OUTSOURCING_FACTORY
     , A.DESCRIPTION
     , A.FP_APPLY_OPERATION_ID
     , A.FP_APPLY_ITEM_ID
     , A.FP_APPLY_WIPQTY
     , FN_SCM_SYS_NVL(A.WIPHOLD_YN, 'N')                            AS WIPHOLD_YN
     , FN_SCM_SYS_NVL(A.QMS_HOLD_YN, 'N')                           AS QMS_HOLD_YN
     , A.WIP_TYPE_CODE
     , A.QTY2
     , A.MODIFY_FP_APPLY_WIPQTY
     , A.MODIFY_DESCRIPTION
     , A.CAL_QTY
     , A.FORMATION_REWORK_TYPE
     , A.INSERT_ID
     , A.INSERT_TIME
     , A.UPDATE_ID
     , A.UPDATE_TIME
     , A.LOCATION
     , A.MOVING_QTY
     , A.CAPA_GRD_CODE
     , A.VLTG_GRD_CODE
     , A.RSST_GRD_CODE
     , A.DEFECT_QTY
     , A.UNHOLD_EXP_DATE
     , A.MES_MAP_SLOC
  FROM SCM_DNM_STOCK_SN A
     , ( SELECT D.DIVISION_ID
              , D.PLANT_ID
              , D.SITE_ID
              , D.COMPANY_ID
              , D.SCM_SITE_ID
              , C.ITEM_ID
           FROM SCM_MST_SITE_ITEM C
              , SCM_MST_SITE       D
          WHERE C.DIVISION_ID = D.DIVISION_ID
            AND C.SCM_SITE_ID = D.SCM_SITE_ID
            AND D.SITE_TYPE   = 'PLANT'
            AND D.OSP_YN      = 'Y'
            AND D.VALID_YN    = 'Y' ) IA
     , SCM_MST_ITEM_SN B
 WHERE IA.DIVISION_ID = A.DIVISION_ID
   AND IA.SITE_ID     = A.SITE_ID
   AND IA.ITEM_ID     = A.ITEM_ID
   AND A.COMPANY_ID   = B.COMPANY_ID
   AND A.DIVISION_ID  = B.DIVISION_ID
   AND A.SITE_ID      = B.SITE_ID
   AND A.ITEM_ID      = B.ITEM_ID
   AND A.STORAGE_ID  IN (SELECT COLUMN_VALUE
                           FROM TABLE(FN_LIST_LOOKUP_VALUE('SSP_DNM_ESS_PACKER_STOCK_V', 'PEOPLEWORK_STORAGE')))
   AND B.ITEM_TYPE    = 'P'
   AND A.DIVISION_ID  = '82'
   AND A.CUTOFF_DATE  > TRUNC(SYSDATE) - 3
   AND A.CUTOFF_DATE <= TRUNC(SYSDATE)^', '\s+', ' ')) THEN
    BAD := BAD + 1; W('[중지] SSP_DNM_ESS_PACKER_STOCK_V 원문이 사내와 다름(띄어쓰기 제외). 05_SOURCE_DUMP 결과 파일을 회신');
  ELSE
    W('[일치] SSP_DNM_ESS_PACKER_STOCK_V 원문 사내와 같음');
  END IF;
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0060' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0060 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'^, (SELECT NVL(SUM(CASE WHEN SA.MEASURE = 'SHIP_PLAN' THEN -1 * NVL(SA.QTY, 0)
                                        WHEN SA.MEASURE = 'INTN_MOVEMENT' THEN -1 * NVL(SA.QTY, 0)
                                        WHEN SA.MEASURE = 'PROD_PLAN' THEN NVL(SA.QTY, 0)
                                        ELSE 0.0
                                   END), 0)
                      FROM GT_0060_RESULT SA
                     WHERE SA.DIVISION_ID = IA.DIVISION_ID
                       AND SA.FROM_SITE = IA.FROM_SITE
                       AND SA.ITEM_ID = IA.ITEM_ID
                       AND SA.MEASURE IN ('SHIP_PLAN', 'PROD_PLAN', 'INTN_MOVEMENT')
                       AND SA.YYYYMMDD >= P_PLAN_START_YYYYMMDD
                       AND SA.YYYYMMDD < IA.YYYYMMDD) + NVL(B.BOH_QTY, 0) AS QTY
                 , NULL AS EDIT_YN
              FROM (SELECT DIVISION_ID
                         , FROM_SITE
                         , PRODUCT_LEVEL1
                         , ITEM_ID
                         , YYYYMMDD
                         , CONFIRM_DAY
                      FROM GT_0060_RESULT
                     GROUP BY DIVISION_ID, FROM_SITE, PRODUCT_LEVEL1, ITEM_ID, YYYYMMDD, CONFIRM_DAY) IA^', q'^, IA.NET_QTY + NVL(B.BOH_QTY, 0) AS QTY   /* [E20261209-SSP0060RUN] 전일까지 누적, 행마다 다시 읽지 않음 */
                 , NULL AS EDIT_YN
              FROM (SELECT DIVISION_ID
                         , FROM_SITE
                         , PRODUCT_LEVEL1
                         , ITEM_ID
                         , YYYYMMDD
                         , CONFIRM_DAY
                         , CASE WHEN MAX(KEY_NULL) = 1 THEN 0
                                ELSE SUM(SUM(NET_QTY)) OVER (PARTITION BY DIVISION_ID, FROM_SITE, ITEM_ID ORDER BY YYYYMMDD)
                                   - SUM(SUM(NET_QTY)) OVER (PARTITION BY DIVISION_ID, FROM_SITE, ITEM_ID, YYYYMMDD)
                           END AS NET_QTY
                      FROM (SELECT DIVISION_ID
                                 , FROM_SITE
                                 , PRODUCT_LEVEL1
                                 , ITEM_ID
                                 , YYYYMMDD
                                 , CONFIRM_DAY
                                 , CASE WHEN DIVISION_ID IS NULL OR FROM_SITE IS NULL OR ITEM_ID IS NULL OR YYYYMMDD IS NULL THEN 1 ELSE 0 END AS KEY_NULL
                                 , CASE WHEN DIVISION_ID IS NULL OR FROM_SITE IS NULL OR ITEM_ID IS NULL OR YYYYMMDD IS NULL THEN 0
                                        WHEN YYYYMMDD >= P_PLAN_START_YYYYMMDD
                                        THEN CASE WHEN MEASURE = 'SHIP_PLAN' THEN -1 * NVL(QTY, 0)
                                                  WHEN MEASURE = 'INTN_MOVEMENT' THEN -1 * NVL(QTY, 0)
                                                  WHEN MEASURE = 'PROD_PLAN' THEN NVL(QTY, 0)
                                                  ELSE 0
                                             END
                                        ELSE 0
                                   END AS NET_QTY
                              FROM GT_0060_RESULT)
                     GROUP BY DIVISION_ID, FROM_SITE, PRODUCT_LEVEL1, ITEM_ID, YYYYMMDD, CONFIRM_DAY) IA^');   /* 4-1 WH_STOCK */
  A(q'^, (SELECT NVL(SUM(CASE WHEN SA.MEASURE = 'SHIP_PLAN' THEN -1 * NVL(SA.QTY, 0)
                                        WHEN SA.MEASURE = 'SHIP_AVAL' THEN NVL(SA.QTY, 0)
                                        ELSE 0.0
                                   END), 0)
                      FROM GT_0060_RESULT SA
                     WHERE SA.DIVISION_ID = IA.DIVISION_ID
                       AND SA.FROM_SITE = IA.FROM_SITE
                       AND SA.ITEM_ID = IA.ITEM_ID
                       AND SA.MEASURE IN ('SHIP_PLAN', 'SHIP_AVAL')
                       AND SA.YYYYMMDD >= P_PLAN_START_YYYYMMDD
                       AND SA.YYYYMMDD <= IA.YYYYMMDD) AS QTY
                 , NULL AS EDIT_YN
              FROM (SELECT DIVISION_ID
                         , FROM_SITE
                         , PRODUCT_LEVEL1
                         , ITEM_ID
                         , TO_SITE
                         , TRANSPORT_MODE
                         , INCOTERMS
                         , FCST_TYPE
                         , YYYYMMDD
                         , CONFIRM_DAY
                      FROM GT_0060_RESULT
                     GROUP BY DIVISION_ID, FROM_SITE, PRODUCT_LEVEL1, ITEM_ID
                            , TO_SITE, TRANSPORT_MODE, INCOTERMS, FCST_TYPE
                            , YYYYMMDD, CONFIRM_DAY) IA;^', q'^, IA.NET_QTY AS QTY   /* [E20261209-SSP0060RUN] 당일까지 누적, 행마다 다시 읽지 않음 */
                 , NULL AS EDIT_YN
              FROM (SELECT DIVISION_ID
                         , FROM_SITE
                         , PRODUCT_LEVEL1
                         , ITEM_ID
                         , TO_SITE
                         , TRANSPORT_MODE
                         , INCOTERMS
                         , FCST_TYPE
                         , YYYYMMDD
                         , CONFIRM_DAY
                         , CASE WHEN MAX(KEY_NULL) = 1 THEN 0
                                ELSE SUM(SUM(NET_QTY)) OVER (PARTITION BY DIVISION_ID, FROM_SITE, ITEM_ID ORDER BY YYYYMMDD)
                           END AS NET_QTY
                      FROM (SELECT DIVISION_ID
                                 , FROM_SITE
                                 , PRODUCT_LEVEL1
                                 , ITEM_ID
                                 , TO_SITE
                                 , TRANSPORT_MODE
                                 , INCOTERMS
                                 , FCST_TYPE
                                 , YYYYMMDD
                                 , CONFIRM_DAY
                                 , CASE WHEN DIVISION_ID IS NULL OR FROM_SITE IS NULL OR ITEM_ID IS NULL OR YYYYMMDD IS NULL THEN 1 ELSE 0 END AS KEY_NULL
                                 , CASE WHEN DIVISION_ID IS NULL OR FROM_SITE IS NULL OR ITEM_ID IS NULL OR YYYYMMDD IS NULL THEN 0
                                        WHEN YYYYMMDD >= P_PLAN_START_YYYYMMDD
                                        THEN CASE WHEN MEASURE = 'SHIP_PLAN' THEN -1 * NVL(QTY, 0)
                                                  WHEN MEASURE = 'SHIP_AVAL' THEN NVL(QTY, 0)
                                                  ELSE 0
                                             END
                                        ELSE 0
                                   END AS NET_QTY
                              FROM GT_0060_RESULT)
                     GROUP BY DIVISION_ID, FROM_SITE, PRODUCT_LEVEL1, ITEM_ID
                            , TO_SITE, TRANSPORT_MODE, INCOTERMS, FCST_TYPE
                            , YYYYMMDD, CONFIRM_DAY) IA;^');   /* 4-3 SHIP_AVAL_GAP */
  A(q'^NVL(XA.SSP_QTY, 0) AS BOH_QTY
                     , 11 AS SEQ                                                /* MEASURE 위치와 동일하게 */
                  FROM SSP_DNM_ESS_PACKER_STOCK_V XA^', q'^NVL(XA.SSP_QTY, 0) AS BOH_QTY
                     , 11 AS SEQ                                                /* MEASURE 위치와 동일하게 */
                  FROM (/* [E20261209-SSP0060ESS] SSP_DNM_ESS_PACKER_STOCK_V 원문 + 기준일 조건(뷰 CUTOFF_DATE = A.CUTOFF_DATE - 1) */
                      SELECT IA.SCM_SITE_ID
                           , NVL(A.COMPANY_ID, '*')                                       AS COMPANY_ID
                           , A.DIVISION_ID
                           , NVL(A.SITE_ID, '*')                                          AS SITE_ID
                           , NVL(A.PLANT_ID, '*')                                         AS PLANT_ID
                           , NVL(A.FACTORY_ID, '*')                                       AS FACTORY_ID
                           , NVL(A.STORAGE_ID, '*')                                       AS STORAGE_ID
                           , A.CUTOFF_DATE - 1                                            AS CUTOFF_DATE   /* STOCK은 BOH 일자 기준 처리되어 EOH 기준일자로 변경 */
                           , A.SEQ
                           , A.STOCK_TYPE
                           , A.ITEM_ID
                           , A.ITEM_ID                                                    AS ORIGIN_ITEM_ID
                           , NVL(A.QTY2, 0) + NVL(A.MOVING_QTY, 0) + NVL(A.DEFECT_QTY, 0) AS SCM_QTY       /* 출하가능재고에서 MOVING_QTY 제외 */
                           , NVL(A.QTY2, 0)                                               AS SSP_QTY
                           , A.LANE
                           , A.PRODUCTION_TYPE
                           , A.AVAILABLE_DATE
                           , A.REMAIN_LEAD_TIME
                           , A.HOLDING_DATE
                           , A.QTY
                           , A.QTY_UOM
                           , A.STOCK_STATUS
                           , A.OPERATION_ID
                           , A.LINE_ID
                           , A.OUTSOURCING_FLAG
                           , A.OUTSOURCING_FACTORY
                           , A.DESCRIPTION
                           , A.FP_APPLY_OPERATION_ID
                           , A.FP_APPLY_ITEM_ID
                           , A.FP_APPLY_WIPQTY
                           , FN_SCM_SYS_NVL(A.WIPHOLD_YN, 'N')                            AS WIPHOLD_YN
                           , FN_SCM_SYS_NVL(A.QMS_HOLD_YN, 'N')                           AS QMS_HOLD_YN
                           , A.WIP_TYPE_CODE
                           , A.QTY2
                           , A.MODIFY_FP_APPLY_WIPQTY
                           , A.MODIFY_DESCRIPTION
                           , A.CAL_QTY
                           , A.FORMATION_REWORK_TYPE
                           , A.INSERT_ID
                           , A.INSERT_TIME
                           , A.UPDATE_ID
                           , A.UPDATE_TIME
                           , A.LOCATION
                           , A.MOVING_QTY
                           , A.CAPA_GRD_CODE
                           , A.VLTG_GRD_CODE
                           , A.RSST_GRD_CODE
                           , A.DEFECT_QTY
                           , A.UNHOLD_EXP_DATE
                           , A.MES_MAP_SLOC
                        FROM SCM_DNM_STOCK_SN A
                           , ( SELECT D.DIVISION_ID
                                    , D.PLANT_ID
                                    , D.SITE_ID
                                    , D.COMPANY_ID
                                    , D.SCM_SITE_ID
                                    , C.ITEM_ID
                                 FROM SCM_MST_SITE_ITEM C
                                    , SCM_MST_SITE       D
                                WHERE C.DIVISION_ID = D.DIVISION_ID
                                  AND C.SCM_SITE_ID = D.SCM_SITE_ID
                                  AND D.SITE_TYPE   = 'PLANT'
                                  AND D.OSP_YN      = 'Y'
                                  AND D.VALID_YN    = 'Y' ) IA
                           , SCM_MST_ITEM_SN B
                       WHERE IA.DIVISION_ID = A.DIVISION_ID
                         AND IA.SITE_ID     = A.SITE_ID
                         AND IA.ITEM_ID     = A.ITEM_ID
                         AND A.COMPANY_ID   = B.COMPANY_ID
                         AND A.DIVISION_ID  = B.DIVISION_ID
                         AND A.SITE_ID      = B.SITE_ID
                         AND A.ITEM_ID      = B.ITEM_ID
                         AND A.STORAGE_ID  IN (SELECT COLUMN_VALUE
                                                 FROM TABLE(FN_LIST_LOOKUP_VALUE('SSP_DNM_ESS_PACKER_STOCK_V', 'PEOPLEWORK_STORAGE')))
                         AND B.ITEM_TYPE    = 'P'
                         AND A.DIVISION_ID  = '82'
                         AND A.CUTOFF_DATE  > TRUNC(SYSDATE) - 3
                         AND A.CUTOFF_DATE <= TRUNC(SYSDATE)
                         AND A.CUTOFF_DATE = V_BOH_DATE + 1   /* XA.CUTOFF_DATE = V_BOH_DATE 와 같은 조건, 인덱스로 읽음 */
                       ) XA^');   /* ESS SEQ 11 */
  A(q'^NVL(XA.SSP_QTY, 0) AS BOH_QTY
                     , 9 AS SEQ                                                 /* MEASURE 위치와 동일하게 */
                  FROM SSP_DNM_ESS_PACKER_STOCK_V XA^', q'^NVL(XA.SSP_QTY, 0) AS BOH_QTY
                     , 9 AS SEQ                                                 /* MEASURE 위치와 동일하게 */
                  FROM (/* [E20261209-SSP0060ESS] SSP_DNM_ESS_PACKER_STOCK_V 원문 + 기준일 조건(뷰 CUTOFF_DATE = A.CUTOFF_DATE - 1) */
                      SELECT IA.SCM_SITE_ID
                           , NVL(A.COMPANY_ID, '*')                                       AS COMPANY_ID
                           , A.DIVISION_ID
                           , NVL(A.SITE_ID, '*')                                          AS SITE_ID
                           , NVL(A.PLANT_ID, '*')                                         AS PLANT_ID
                           , NVL(A.FACTORY_ID, '*')                                       AS FACTORY_ID
                           , NVL(A.STORAGE_ID, '*')                                       AS STORAGE_ID
                           , A.CUTOFF_DATE - 1                                            AS CUTOFF_DATE   /* STOCK은 BOH 일자 기준 처리되어 EOH 기준일자로 변경 */
                           , A.SEQ
                           , A.STOCK_TYPE
                           , A.ITEM_ID
                           , A.ITEM_ID                                                    AS ORIGIN_ITEM_ID
                           , NVL(A.QTY2, 0) + NVL(A.MOVING_QTY, 0) + NVL(A.DEFECT_QTY, 0) AS SCM_QTY       /* 출하가능재고에서 MOVING_QTY 제외 */
                           , NVL(A.QTY2, 0)                                               AS SSP_QTY
                           , A.LANE
                           , A.PRODUCTION_TYPE
                           , A.AVAILABLE_DATE
                           , A.REMAIN_LEAD_TIME
                           , A.HOLDING_DATE
                           , A.QTY
                           , A.QTY_UOM
                           , A.STOCK_STATUS
                           , A.OPERATION_ID
                           , A.LINE_ID
                           , A.OUTSOURCING_FLAG
                           , A.OUTSOURCING_FACTORY
                           , A.DESCRIPTION
                           , A.FP_APPLY_OPERATION_ID
                           , A.FP_APPLY_ITEM_ID
                           , A.FP_APPLY_WIPQTY
                           , FN_SCM_SYS_NVL(A.WIPHOLD_YN, 'N')                            AS WIPHOLD_YN
                           , FN_SCM_SYS_NVL(A.QMS_HOLD_YN, 'N')                           AS QMS_HOLD_YN
                           , A.WIP_TYPE_CODE
                           , A.QTY2
                           , A.MODIFY_FP_APPLY_WIPQTY
                           , A.MODIFY_DESCRIPTION
                           , A.CAL_QTY
                           , A.FORMATION_REWORK_TYPE
                           , A.INSERT_ID
                           , A.INSERT_TIME
                           , A.UPDATE_ID
                           , A.UPDATE_TIME
                           , A.LOCATION
                           , A.MOVING_QTY
                           , A.CAPA_GRD_CODE
                           , A.VLTG_GRD_CODE
                           , A.RSST_GRD_CODE
                           , A.DEFECT_QTY
                           , A.UNHOLD_EXP_DATE
                           , A.MES_MAP_SLOC
                        FROM SCM_DNM_STOCK_SN A
                           , ( SELECT D.DIVISION_ID
                                    , D.PLANT_ID
                                    , D.SITE_ID
                                    , D.COMPANY_ID
                                    , D.SCM_SITE_ID
                                    , C.ITEM_ID
                                 FROM SCM_MST_SITE_ITEM C
                                    , SCM_MST_SITE       D
                                WHERE C.DIVISION_ID = D.DIVISION_ID
                                  AND C.SCM_SITE_ID = D.SCM_SITE_ID
                                  AND D.SITE_TYPE   = 'PLANT'
                                  AND D.OSP_YN      = 'Y'
                                  AND D.VALID_YN    = 'Y' ) IA
                           , SCM_MST_ITEM_SN B
                       WHERE IA.DIVISION_ID = A.DIVISION_ID
                         AND IA.SITE_ID     = A.SITE_ID
                         AND IA.ITEM_ID     = A.ITEM_ID
                         AND A.COMPANY_ID   = B.COMPANY_ID
                         AND A.DIVISION_ID  = B.DIVISION_ID
                         AND A.SITE_ID      = B.SITE_ID
                         AND A.ITEM_ID      = B.ITEM_ID
                         AND A.STORAGE_ID  IN (SELECT COLUMN_VALUE
                                                 FROM TABLE(FN_LIST_LOOKUP_VALUE('SSP_DNM_ESS_PACKER_STOCK_V', 'PEOPLEWORK_STORAGE')))
                         AND B.ITEM_TYPE    = 'P'
                         AND A.DIVISION_ID  = '82'
                         AND A.CUTOFF_DATE  > TRUNC(SYSDATE) - 3
                         AND A.CUTOFF_DATE <= TRUNC(SYSDATE)
                         AND A.CUTOFF_DATE = V_BOH_DATE + 1   /* XA.CUTOFF_DATE = V_BOH_DATE 와 같은 조건, 인덱스로 읽음 */
                       ) XA^');   /* ESS SEQ 9 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    STATE := 'DONE'; W('[건너뜀] PKG_SSP0060 4곳 모두 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
  END IF;

  IF STATE = 'NEW' THEN
    INSERT INTO SCM_MGR.ZB_SSP0060_PERF_20261209 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0060', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0060'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0060_PERF_20261209 B WHERE B.OBJ_NAME = 'PKG_SSP0060');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0060 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0060');
    END;
  END IF;

  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0060';
  W('컴파일 오류 ' || E || '건');
END;
/
