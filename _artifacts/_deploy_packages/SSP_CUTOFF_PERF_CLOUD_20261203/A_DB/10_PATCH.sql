-- SOURCE-FRESH: SCM_MGR.PR_SSP_PLN_SHIP_PLAN_CUTOFF PROCEDURE LAST_DDL=2026-12-03 09:56:22 FETCHED=2026-12-03 10:14 DB=ZIOUI1
-- SOURCE-FRESH: SCM_MGR.PR_SSP_ANL_SHIP_PLAN_CUTOFF PROCEDURE LAST_DDL=2026-12-03 09:56:22 FETCHED=2026-12-03 10:14 DB=ZIOUI1
-- SSP 출하계획 CUTOFF 속도 개선(프로시저 2개). 바꿀 곳을 먼저 전부 확인하고, 하나라도 맞지 않으면 아무것도 바꾸지 않고 멈춤. 이미 적용한 프로시저는 건너뜀
-- 1) PR_SSP_PLN_SHIP_PLAN_CUTOFF : ERP 재고 확인(SCM_DNM_STOCK_V) ORG_CUTOFF_DATE 조건 + 1건 확인
-- 2) PR_SSP_ANL_SHIP_PLAN_CUTOFF : WH_STOCK, BALANCE 스칼라 서브쿼리 -> 누계(분석함수), 사전 합계 외부조인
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP_CUTOFF_PERF_20261203';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP_CUTOFF_PERF_20261203 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  TYPE T_C IS TABLE OF CLOB INDEX BY VARCHAR2(128);
  TYPE T_S IS TABLE OF VARCHAR2(4000) INDEX BY VARCHAR2(128);
  SRC T_C; ORG T_C; STATE T_S;
  V   VARCHAR2(128);
  BAD NUMBER := 0;
  E   NUMBER := 0;
  N   NUMBER;
  MARK CONSTANT VARCHAR2(200) := q'~ * 2026.12.03   ZIONEX       속도 개선 :~';

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE LD(P VARCHAR2) IS
    C CLOB;
  BEGIN
    IF SRC.EXISTS(P) THEN RETURN; END IF;
    DBMS_LOB.CREATETEMPORARY(C, TRUE);
    FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = P ORDER BY LINE) LOOP
      DBMS_LOB.WRITEAPPEND(C, LENGTH(R.TEXT), R.TEXT);
    END LOOP;
    SRC(P) := C; STATE(P) := 'NEW';
    DBMS_LOB.CREATETEMPORARY(C, TRUE);
    IF DBMS_LOB.GETLENGTH(SRC(P)) > 0 THEN
      DBMS_LOB.COPY(C, SRC(P), DBMS_LOB.GETLENGTH(SRC(P)));
    END IF;
    ORG(P) := C;
    IF DBMS_LOB.GETLENGTH(SRC(P)) = 0 THEN
      STATE(P) := 'BAD'; BAD := BAD + 1; W('[중지] ' || P || ' 원문 없음');
    ELSIF DBMS_LOB.INSTR(SRC(P), MARK) > 0 THEN
      STATE(P) := 'DONE'; W('[건너뜀] ' || P || ' 이미 적용됨');
    END IF;
  END;

  PROCEDURE A(P VARCHAR2, P_CNT NUMBER, P_OLD VARCHAR2, P_NEW VARCHAR2) IS
    O VARCHAR2(32767) := REPLACE(P_OLD, CHR(13)); X VARCHAR2(32767) := REPLACE(P_NEW, CHR(13)); K NUMBER := 0; I NUMBER := 1;
  BEGIN
    LD(P);
    IF STATE(P) <> 'NEW' THEN RETURN; END IF;
    LOOP
      I := DBMS_LOB.INSTR(SRC(P), O, I);
      EXIT WHEN NVL(I, 0) = 0;
      K := K + 1; I := I + LENGTH(O);
    END LOOP;
    IF K <> P_CNT THEN
      STATE(P) := 'BAD'; BAD := BAD + 1; W('[중지] ' || P || ' 바꿀 곳 ' || K || '건, 기대 ' || P_CNT || '건: ' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 80));
    ELSE
      SRC(P) := REPLACE(SRC(P), O, X);
    END IF;
  END;

  PROCEDURE H(P VARCHAR2, P_LINE VARCHAR2) IS
    I NUMBER; L NUMBER;
  BEGIN
    IF STATE(P) <> 'NEW' THEN RETURN; END IF;
    I := DBMS_LOB.INSTR(SRC(P), '*/');
    L := DBMS_LOB.INSTR(SRC(P), CHR(10), 1, REGEXP_COUNT(DBMS_LOB.SUBSTR(SRC(P), I - 1, 1), CHR(10)));
    SRC(P) := SUBSTR(SRC(P), 1, L) || P_LINE || CHR(10) || SUBSTR(SRC(P), L + 1);
  END;
BEGIN
  /* 1) 의 ORG_CUTOFF_DATE 조건은 뷰에 이 열이 있어야 컴파일됨 */
  SELECT COUNT(*) INTO N FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'SCM_DNM_STOCK_V' AND COLUMN_NAME = 'ORG_CUTOFF_DATE';
  IF N = 0 THEN
    BAD := BAD + 1; W('[중지] SCM_DNM_STOCK_V 에 ORG_CUTOFF_DATE 열 없음');
  END IF;

  A('PR_SSP_PLN_SHIP_PLAN_CUTOFF', 1, q'~            SELECT COUNT(*)
              INTO N_ERP_STOCK_CNT
              FROM SCM_DNM_STOCK_V
             WHERE CUTOFF_DATE = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD')   /* '20190825' */
               AND COMPANY_ID  = V_COMPANY_ID                         /* 'G480' */
               AND STOCK_TYPE  = 'INVENTORY';
~', q'~            /* 2026.12.03 속도 : N_ERP_STOCK_CNT 는 166행 > 0 판정에만 쓰므로 1건 확인(ROWNUM = 1)에서 멈춤.
               ORG_CUTOFF_DATE(원장 마감일 = CUTOFF_DATE + 1) 조건으로 원장 마감일 인덱스를 탐. 대상 행은 CUTOFF_DATE 조건과 같음 */
            SELECT COUNT(*)
              INTO N_ERP_STOCK_CNT
              FROM SCM_DNM_STOCK_V
             WHERE CUTOFF_DATE     = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD')       /* '20190825' */
               AND ORG_CUTOFF_DATE = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD') + 1
               AND COMPANY_ID      = V_COMPANY_ID                             /* 'G480' */
               AND STOCK_TYPE      = 'INVENTORY'
               AND ROWNUM          = 1;
~');
  H('PR_SSP_PLN_SHIP_PLAN_CUTOFF', q'~ * 2026.12.03   ZIONEX       속도 개선 : ERP 재고 확인(SCM_DNM_STOCK_V) ORG_CUTOFF_DATE 조건 + 1건 확인~');
  A('PR_SSP_ANL_SHIP_PLAN_CUTOFF', 1, q'~             /* 전일 PROD_PLAN , 전일 SHIP_PLAN */
             , (SELECT NVL(SUM(CASE SA.MEASURE WHEN 'SHIP_PLAN'     THEN -1 * NVL(SA.QTY, 0)
                                               WHEN 'INTN_MOVEMENT' THEN -1 * NVL(SA.QTY, 0)
                                               WHEN 'PROD_PLAN'     THEN      NVL(SA.QTY, 0)
                                               ELSE 0.0
                                END), 0)
                  FROM GT_SSP_ANL_SHIP_PLAN_C SA
                 WHERE 1 = 1
                   AND SA.DIVISION_ID         = Z.DIVISION_ID
                   AND SA.COMPANY_ID          = Z.COMPANY_ID
                   AND SA.PLAN_START_YYYYMMDD = Z.PLAN_START_YYYYMMDD
                   AND SA.ITEM_ID             = Z.ITEM_ID
                   AND SA.FROM_SITE           = Z.FROM_SITE
                   AND SA.MEASURE IN ('SHIP_PLAN', 'PROD_PLAN', 'INTN_MOVEMENT')
                   AND SA.YYYYMMDD            >= V_DATA_START_YYYYMMDD
                   AND SA.YYYYMMDD            <  Z.YYYYMMDD)
               /* 당일  재고 */
               + NVL(BOH.QTY, 0)  AS QTY
~', q'~             /* 전일 PROD_PLAN , 전일 SHIP_PLAN (2026.12.03 속도 : 스칼라 서브쿼리 -> Z.PREV_QTY 누계) */
             , Z.PREV_QTY
               /* 당일  재고 */
               + NVL(BOH.QTY, 0)  AS QTY
~');
  A('PR_SSP_ANL_SHIP_PLAN_CUTOFF', 1, q'~          FROM (SELECT DISTINCT
                       IZ.DIVISION_ID
                     , IZ.COMPANY_ID
                     , IZ.PLAN_START_YYYYMMDD
                     , IZ.ITEM_ID
                     , IZ.FROM_SITE
                     , IZ.YYYYMMDD
                  FROM GT_SSP_ANL_SHIP_PLAN_C IZ
~', q'~          FROM (SELECT IZ.DIVISION_ID
                     , IZ.COMPANY_ID
                     , IZ.PLAN_START_YYYYMMDD
                     , IZ.ITEM_ID
                     , IZ.FROM_SITE
                     , IZ.YYYYMMDD
                     /* 2026.12.03 속도 : 원본 스칼라 서브쿼리(같은 키, V_DATA_START_YYYYMMDD <= 일자 < 당일 합)
                        = 일자별 합의 앞 일자까지 누계. ITEM_ID, FROM_SITE 가 NULL 이면 원본 등호가 성립하지 않아 0 */
                     , CASE WHEN IZ.ITEM_ID IS NULL OR IZ.FROM_SITE IS NULL THEN 0
                            ELSE NVL(SUM(SUM(CASE IZ.MEASURE WHEN 'SHIP_PLAN'     THEN -1 * NVL(IZ.QTY, 0)
                                                             WHEN 'INTN_MOVEMENT' THEN -1 * NVL(IZ.QTY, 0)
                                                             WHEN 'PROD_PLAN'     THEN      NVL(IZ.QTY, 0)
                                                             ELSE 0.0
                                              END))
                                        OVER (PARTITION BY IZ.DIVISION_ID, IZ.COMPANY_ID, IZ.PLAN_START_YYYYMMDD, IZ.ITEM_ID, IZ.FROM_SITE
                                                  ORDER BY IZ.YYYYMMDD
                                                  ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0)
                       END  AS PREV_QTY
                  FROM GT_SSP_ANL_SHIP_PLAN_C IZ
~');
  A('PR_SSP_ANL_SHIP_PLAN_CUTOFF', 1, q'~             , B.QTY - (SELECT SUM(SC.QTY)
                          FROM GT_SSP_ANL_SHIP_PLAN_C SC
                         WHERE 1 = 1
                           AND B.DIVISION_ID         = SC.DIVISION_ID
                           AND B.COMPANY_ID          = SC.COMPANY_ID
                           AND B.PLAN_START_YYYYMMDD = SC.PLAN_START_YYYYMMDD
                           AND B.ITEM_ID             = SC.ITEM_ID
                           AND B.FROM_SITE           = SC.FROM_SITE
                           AND B.YYYYMMDD            = SC.YYYYMMDD
                           AND SC.MEASURE IN ('SHIP_PLAN')
                         GROUP BY SC.DIVISION_ID
                                , SC.COMPANY_ID
                                , SC.PLAN_START_YYYYMMDD
                                , SC.ITEM_ID
                                , SC.FROM_SITE
                                , SC.YYYYMMDD)  AS QTY
             , B.INCOTERMS
             , B.TRANSPORT_MODE
             , B.PROJECT_CODE
             , B.FCST_TYPE
             , '-'         AS CONFIRM_ID
          FROM GT_SSP_ANL_SHIP_PLAN_C B
         WHERE 1 = 1
           AND B.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           AND B.MEASURE             = 'WH_STOCK'
           AND B.COMPANY_ID          = V_COMPANY_ID
           AND B.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;   /* '20180429' */
~', q'~             /* 2026.12.03 속도 : 스칼라 서브쿼리 -> 같은 키, 일자 SHIP_PLAN 합(SC) 외부조인. SC 가 없으면 NULL (원본 서브쿼리 0행과 같음) */
             , B.QTY - SC.SHIP_QTY  AS QTY
             , B.INCOTERMS
             , B.TRANSPORT_MODE
             , B.PROJECT_CODE
             , B.FCST_TYPE
             , '-'         AS CONFIRM_ID
          FROM GT_SSP_ANL_SHIP_PLAN_C B
             , (SELECT S.DIVISION_ID
                     , S.COMPANY_ID
                     , S.PLAN_START_YYYYMMDD
                     , S.ITEM_ID
                     , S.FROM_SITE
                     , S.YYYYMMDD
                     , SUM(S.QTY)  AS SHIP_QTY
                  FROM GT_SSP_ANL_SHIP_PLAN_C S
                 WHERE 1 = 1
                   AND S.MEASURE             = 'SHIP_PLAN'
                   AND S.COMPANY_ID          = V_COMPANY_ID
                   AND S.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                 GROUP BY S.DIVISION_ID
                        , S.COMPANY_ID
                        , S.PLAN_START_YYYYMMDD
                        , S.ITEM_ID
                        , S.FROM_SITE
                        , S.YYYYMMDD) SC
         WHERE 1 = 1
           AND B.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           AND B.MEASURE             = 'WH_STOCK'
           AND B.COMPANY_ID          = V_COMPANY_ID
           AND B.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD    /* '20180429' */
           AND SC.DIVISION_ID(+)         = B.DIVISION_ID
           AND SC.COMPANY_ID(+)          = B.COMPANY_ID
           AND SC.PLAN_START_YYYYMMDD(+) = B.PLAN_START_YYYYMMDD
           AND SC.ITEM_ID(+)             = B.ITEM_ID
           AND SC.FROM_SITE(+)           = B.FROM_SITE
           AND SC.YYYYMMDD(+)            = B.YYYYMMDD;
~');
  H('PR_SSP_ANL_SHIP_PLAN_CUTOFF', q'~ * 2026.12.03   ZIONEX       속도 개선 : WH_STOCK, BALANCE 스칼라 서브쿼리 -> 누계(분석함수), 사전 합계 외부조인~');

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 프로시저 0개. 위 [중지] 줄을 회신');
  END IF;

  V := SRC.FIRST;
  WHILE V IS NOT NULL LOOP
    IF STATE(V) = 'NEW' THEN
      INSERT INTO SCM_MGR.ZB_SSP_CUTOFF_PERF_20261203 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
      SELECT V, (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = V), SYSDATE, ORG(V)
        FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP_CUTOFF_PERF_20261203 B WHERE B.OBJ_NAME = V);
      COMMIT;
      BEGIN
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC(V);
        W('[적용] ' || V);
      EXCEPTION
        WHEN OTHERS THEN
          IF SQLCODE <> -24344 THEN RAISE; END IF;
          /* 컴파일 오류: 원문으로 되돌림 */
          EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG(V);
          E := E + 1;
          W('[컴파일 오류, 원문 복원] ' || V);
      END;
    END IF;
    V := SRC.NEXT(V);
  END LOOP;

  FOR R IN (SELECT DISTINCT D.NAME, D.TYPE FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
             WHERE D.OWNER = 'SCM_MGR' AND D.REFERENCED_OWNER = 'SCM_MGR' AND O.STATUS <> 'VALID' AND D.TYPE IN ('PACKAGE BODY', 'PROCEDURE') AND D.REFERENCED_NAME IN (
           'PR_SSP_PLN_SHIP_PLAN_CUTOFF',
           'PR_SSP_ANL_SHIP_PLAN_CUTOFF')) LOOP
    BEGIN
      IF R.TYPE = 'PROCEDURE' THEN
        EXECUTE IMMEDIATE 'ALTER PROCEDURE SCM_MGR.' || R.NAME || ' COMPILE';
      ELSE
        EXECUTE IMMEDIATE 'ALTER PACKAGE SCM_MGR.' || R.NAME || ' COMPILE BODY';
      END IF;
      W('[재컴파일] ' || R.NAME);
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        W('[재컴파일 오류] ' || R.NAME);
    END;
  END LOOP;

  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 해당 프로시저는 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME IN (
           'PR_SSP_PLN_SHIP_PLAN_CUTOFF',
           'PR_SSP_ANL_SHIP_PLAN_CUTOFF');
  W('컴파일 오류 ' || E || '건');
END;
/
