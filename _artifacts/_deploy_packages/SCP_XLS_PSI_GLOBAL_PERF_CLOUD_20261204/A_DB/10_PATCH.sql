-- SOURCE-FRESH: SCM_MGR.PR_SCP_XLS_PSI_GLOBAL PROCEDURE LAST_DDL=2026-12-04 17:12:05 FETCHED=2026-12-04 17:12 DB=ZIOUI1
-- PR_SCP_XLS_PSI_GLOBAL 속도 개선 [E20261204-LINELOAD]
-- 4727줄 INSERT GT_XGLB_PSI_GLOBAL_AUTO 의 생산 부하 집계(#LineLoad)를 임시 테이블 GT_XGLS_LINELOAD 에 한 번 담고 조인함
-- 바꿀 곳을 먼저 확인하고, 맞지 않으면 아무것도 바꾸지 않고 멈춤. 이미 적용했으면 건너뜀. 적용 전 원문은 ZB_SCP_XLS_PSI_GLOBAL_20261204 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SCP_XLS_PSI_GLOBAL_20261204';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SCP_XLS_PSI_GLOBAL_20261204 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  P    CONSTANT VARCHAR2(128) := 'PR_SCP_XLS_PSI_GLOBAL';
  MARK CONSTANT VARCHAR2(200) := '[E20261204-LINELOAD]';
  SRC  CLOB;
  ORG  CLOB;
  NL   VARCHAR2(2) := CHR(10);
  O    VARCHAR2(32767);
  X    VARCHAR2(32767);
  HL   VARCHAR2(4000);
  K    NUMBER := 0;
  I    NUMBER := 1;
  L    NUMBER;
  N    NUMBER;
  E    NUMBER := 0;
  PROCEDURE W(S VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(S); END;
BEGIN
  DBMS_LOB.CREATETEMPORARY(SRC, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = P ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(SRC, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(SRC) = 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '[중지] ' || P || ' 원문 없음');
  END IF;
  IF DBMS_LOB.INSTR(SRC, MARK) > 0 THEN
    W('[건너뜀] ' || P || ' 이미 적용됨');
    RETURN;
  END IF;
  SELECT COUNT(*) INTO N FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_XGLS_LINELOAD'
     AND COLUMN_NAME IN ('DIVISION_ID','SCM_SITE_ID','OPERATION_GROUP','OPERATION_ID','LINE_ID','MEASURE','QTY','CAPA_TACT','WORKING_TIME','YYYYMMDD','ISO_YYYYWW','TIME_TERM','WEEK_COLUMN');
  IF N <> 13 THEN
    RAISE_APPLICATION_ERROR(-20999, '[중지] GT_XGLS_LINELOAD 칸 ' || N || '개, 기대 13개. 바꾼 것 없음');
  END IF;
  IF DBMS_LOB.INSTR(SRC, CHR(13) || CHR(10)) > 0 THEN
    NL := CHR(13) || CHR(10);
  END IF;
  O  := REPLACE(q'~        INSERT
          INTO GT_XGLB_PSI_GLOBAL_AUTO
             ( DIVISION_ID
             , OPERATION_GROUP
             , CELL_ITEM_ID
             , ITEM_ID
             , TO_SITE
             , PROJECT_CODE
             , TO_BOH_QTY
             , FROM_BOH_QTY
             , INCOTERMS
             , FROM_SITE
             , TRANSPORT_MODE
             , PROD_LINE
             , MEASURE
             , YYYYMMDD
             , QTY
             , SORT_ORDER_NO
             , COLUMN_LABEL_NAME
             , BOD_ID
             , ATTRIBUTE1
             , ATTRIBUTE9
             )
        SELECT DISTINCT
               A.DIVISION_ID
             , A.OPERATION_GROUP
             , A.CELL_ITEM_ID
             , A.ITEM_ID
             , '-'                     AS TO_SITE
             , A.PROJECT_CODE
             , A.TO_BOH_QTY
             , A.FROM_BOH_QTY
             , '-'                     AS INCOTERMS
             , A.FROM_SITE
             , '-'                     AS TRANSPORT_MODE
             , A.PROD_LINE
             , B.MEASURE
             , A.YYYYMMDD
             , B.QTY
             , M.SORT_ORDER_NO
             , M.COLUMN_LABEL_NAME
             , A.BOD_ID
             , A.ATTRIBUTE1
             , A.ATTRIBUTE9
          FROM GT_XGLB_PSI_GLOBAL_AUTO A
             , (SELECT /* DISTINCT */
                       A.DIVISION_ID
                     , A.SCM_SITE_ID
                     , A.OPERATION_GROUP
                     , A.OPERATION_ID
                     , A.LINE_ID
                     , (CASE WHEN A.MEASURE = 'PROD_PLAN_AMEND' AND A.OPERATION_GROUP = 'P' THEN 'PACK_PROD_LOAD'
                             WHEN A.MEASURE = 'PROD_PLAN_AMEND' AND A.OPERATION_GROUP = 'A' THEN 'CELL_PROD_LOAD'
                         END)                                                                                  AS MEASURE
                     , CASE WHEN D.WORKING_TIME <= 0.0 THEN 0
                            ELSE NVL(((ROUND(SUM(A.QTY * (E.TACT_TIME / 60)), 0) / D.WORKING_TIME)), 0) * 100
                        END                                                                                    AS QTY
                     , NVL(ROUND(SUM(A.QTY * (E.TACT_TIME / 60)), 0), 0)                                       AS CAPA_TACT
                     , NVL(D.WORKING_TIME, 0)                                                                  AS WORKING_TIME
                     , A.YYYYMMDD                                                                              AS YYYYMMDD
                     , C.ISO_YYYYWW                                                                            AS ISO_YYYYWW
                     , M.TIME_TERM                                                           /* -- 형교환(Model Change) */
                     , 'WQTY' || LPAD(TO_CHAR(DENSE_RANK() OVER(PARTITION BY A.LINE_ID ORDER BY C.ISO_YYYYWW)), 2, '0') AS WEEK_COLUMN
                  FROM SCP_ANL_PRODUCTION_PLAN A
                     , SCM_SYS_CALENDAR_M      C
                     , GT_XGLB_LINE_WORKTIME   D
                     , SCP_ANL_TACT_TIME       E
                     , SCM_WORK_CALENDAR_M_SN  M
                 WHERE A.YYYYMMDD                      = C.BASIS_YYYYMMDD
                   AND A.DIVISION_ID                   = D.DIVISION_ID(+)
                   AND A.OPERATION_ID                  = D.OPERATION_ID(+)
                   AND A.SCM_SITE_ID                   = D.SCM_SITE_ID(+)
                   AND A.LINE_ID                       = D.LINE_ID(+)
                   AND A.YYYYMMDD                      = D.YYYYMMDD(+)
                   AND A.DIVISION_ID                   = E.DIVISION_ID(+)
                   AND A.OPERATION_ID                  = E.OPERATION_ID(+)
                   AND A.SCM_SITE_ID                   = E.SCM_SITE_ID(+)
                   AND A.LINE_ID                       = E.LINE_ID(+)
                   AND A.ITEM_ID                       = E.ITEM_ID(+)
                   AND A.YYYYMMDD                      = E.YYYYMMDD(+)
                   /* -- PJ20214907 LGES SCP 계획 수립 시간 단축 및 분석 기능 강화 - CAPA. 형교환 입력(Load Ratio 표시) 및 저장기능 구현 */
                   /* -- 형교환(Model Change) 적용 - start */
                   AND A.DIVISION_ID                   = M.DIVISION_ID(+)
                   AND SUBSTR(A.SCM_SITE_ID, 1, 4)     = M.PLANT_ID(+)
                   AND A.OPERATION_ID                  = M.OPERATION_ID(+)
                   AND TO_DATE(A.YYYYMMDD, 'YYYYMMDD') = M.WORK_DATE(+)
                   AND A.LINE_ID                       = M.LINE_ID(+)
                   AND M.LOSS_CODE(+)                  = 'XC031'
                   /* -- 형교환(Model Change) 적용 - end */
                   AND A.DIVISION_ID                   = V_DIVISION_ID
                   AND A.PLAN_START_YYYYMMDD           = V_PLAN_START_YYYYMMDD
                   AND A.PLAN_TYPE                     = P_PLAN_TYPE
                   AND A.SEQ                           = V_SEQ
                   AND A.YYYYMMDD                     >= V_PLAN_START_YYYYMMDD
                   AND A.YYYYMMDD                     <= V_P_TO_YYYYMMDD   /* --말일포함(KSK, 20240814) */
                   /* --                    AND A.MEASURE             IN ('CELL_PROD','PACK_PROD') */
                   AND A.MEASURE                      IN ('PROD_PLAN_AMEND')
                 GROUP BY A.DIVISION_ID
                        , A.SCM_SITE_ID
                        , A.OPERATION_ID
                        , A.LINE_ID
                        , A.YYYYMMDD
                        , D.WORKING_TIME
                        , C.ISO_YYYYWW
                        , A.OPERATION_GROUP
                        , (CASE WHEN A.MEASURE = 'PROD_PLAN_AMEND' AND A.OPERATION_GROUP = 'P' THEN 'PACK_PROD_LOAD'
                                WHEN A.MEASURE = 'PROD_PLAN_AMEND' AND A.OPERATION_GROUP = 'A' THEN 'CELL_PROD_LOAD'
                            END)
                        , M.TIME_TERM   /* -- 형교환(Model Change) */
                   /* -- 2025.04.22 KIMCD HASH JOIN 3곳 추가 (Oracle 은 조인 힌트 문법 없음) */
               )                       B   /* #LineLoad */~', CHR(10), NL);
  X  := REPLACE(q'~        /* [E20261204-LINELOAD] 인라인 뷰 B(#LineLoad)를 바깥 GT_XGLB_PSI_GLOBAL_AUTO 행마다 다시 계산하던 계획
           (클라우드 81 MA 회차 소요의 79 ~ 82%) → AS-IS #LineLoad 처럼 임시 테이블에 한 번 담고 조인함.
           GT_XGLS_LINELOAD 는 칸 13개가 B 와 같고, PR_SCP_XLS_PSI_GLOBAL_S 가 시작할 때 DELETE 후 다시 채움 */
        DELETE
          FROM GT_XGLS_LINELOAD;

        INSERT
          INTO GT_XGLS_LINELOAD
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_GROUP
             , OPERATION_ID
             , LINE_ID
             , MEASURE
             , QTY
             , CAPA_TACT
             , WORKING_TIME
             , YYYYMMDD
             , ISO_YYYYWW
             , TIME_TERM
             , WEEK_COLUMN
             )
        SELECT /* DISTINCT */
              A.DIVISION_ID
            , A.SCM_SITE_ID
            , A.OPERATION_GROUP
            , A.OPERATION_ID
            , A.LINE_ID
            , (CASE WHEN A.MEASURE = 'PROD_PLAN_AMEND' AND A.OPERATION_GROUP = 'P' THEN 'PACK_PROD_LOAD'
                    WHEN A.MEASURE = 'PROD_PLAN_AMEND' AND A.OPERATION_GROUP = 'A' THEN 'CELL_PROD_LOAD'
                END)                                                                                  AS MEASURE
            , CASE WHEN D.WORKING_TIME <= 0.0 THEN 0
                   ELSE NVL(((ROUND(SUM(A.QTY * (E.TACT_TIME / 60)), 0) / D.WORKING_TIME)), 0) * 100
               END                                                                                    AS QTY
            , NVL(ROUND(SUM(A.QTY * (E.TACT_TIME / 60)), 0), 0)                                       AS CAPA_TACT
            , NVL(D.WORKING_TIME, 0)                                                                  AS WORKING_TIME
            , A.YYYYMMDD                                                                              AS YYYYMMDD
            , C.ISO_YYYYWW                                                                            AS ISO_YYYYWW
            , M.TIME_TERM                                                           /* -- 형교환(Model Change) */
            , 'WQTY' || LPAD(TO_CHAR(DENSE_RANK() OVER(PARTITION BY A.LINE_ID ORDER BY C.ISO_YYYYWW)), 2, '0') AS WEEK_COLUMN
         FROM SCP_ANL_PRODUCTION_PLAN A
            , SCM_SYS_CALENDAR_M      C
            , GT_XGLB_LINE_WORKTIME   D
            , SCP_ANL_TACT_TIME       E
            , SCM_WORK_CALENDAR_M_SN  M
        WHERE A.YYYYMMDD                      = C.BASIS_YYYYMMDD
          AND A.DIVISION_ID                   = D.DIVISION_ID(+)
          AND A.OPERATION_ID                  = D.OPERATION_ID(+)
          AND A.SCM_SITE_ID                   = D.SCM_SITE_ID(+)
          AND A.LINE_ID                       = D.LINE_ID(+)
          AND A.YYYYMMDD                      = D.YYYYMMDD(+)
          AND A.DIVISION_ID                   = E.DIVISION_ID(+)
          AND A.OPERATION_ID                  = E.OPERATION_ID(+)
          AND A.SCM_SITE_ID                   = E.SCM_SITE_ID(+)
          AND A.LINE_ID                       = E.LINE_ID(+)
          AND A.ITEM_ID                       = E.ITEM_ID(+)
          AND A.YYYYMMDD                      = E.YYYYMMDD(+)
          /* -- PJ20214907 LGES SCP 계획 수립 시간 단축 및 분석 기능 강화 - CAPA. 형교환 입력(Load Ratio 표시) 및 저장기능 구현 */
          /* -- 형교환(Model Change) 적용 - start */
          AND A.DIVISION_ID                   = M.DIVISION_ID(+)
          AND SUBSTR(A.SCM_SITE_ID, 1, 4)     = M.PLANT_ID(+)
          AND A.OPERATION_ID                  = M.OPERATION_ID(+)
          AND TO_DATE(A.YYYYMMDD, 'YYYYMMDD') = M.WORK_DATE(+)
          AND A.LINE_ID                       = M.LINE_ID(+)
          AND M.LOSS_CODE(+)                  = 'XC031'
          /* -- 형교환(Model Change) 적용 - end */
          AND A.DIVISION_ID                   = V_DIVISION_ID
          AND A.PLAN_START_YYYYMMDD           = V_PLAN_START_YYYYMMDD
          AND A.PLAN_TYPE                     = P_PLAN_TYPE
          AND A.SEQ                           = V_SEQ
          AND A.YYYYMMDD                     >= V_PLAN_START_YYYYMMDD
          AND A.YYYYMMDD                     <= V_P_TO_YYYYMMDD   /* --말일포함(KSK, 20240814) */
          /* --                    AND A.MEASURE             IN ('CELL_PROD','PACK_PROD') */
          AND A.MEASURE                      IN ('PROD_PLAN_AMEND')
        GROUP BY A.DIVISION_ID
               , A.SCM_SITE_ID
               , A.OPERATION_ID
               , A.LINE_ID
               , A.YYYYMMDD
               , D.WORKING_TIME
               , C.ISO_YYYYWW
               , A.OPERATION_GROUP
               , (CASE WHEN A.MEASURE = 'PROD_PLAN_AMEND' AND A.OPERATION_GROUP = 'P' THEN 'PACK_PROD_LOAD'
                       WHEN A.MEASURE = 'PROD_PLAN_AMEND' AND A.OPERATION_GROUP = 'A' THEN 'CELL_PROD_LOAD'
                   END)
               , M.TIME_TERM   /* -- 형교환(Model Change) */
          /* -- 2025.04.22 KIMCD HASH JOIN 3곳 추가 (Oracle 은 조인 힌트 문법 없음) */
        ;

        INSERT
          INTO GT_XGLB_PSI_GLOBAL_AUTO
             ( DIVISION_ID
             , OPERATION_GROUP
             , CELL_ITEM_ID
             , ITEM_ID
             , TO_SITE
             , PROJECT_CODE
             , TO_BOH_QTY
             , FROM_BOH_QTY
             , INCOTERMS
             , FROM_SITE
             , TRANSPORT_MODE
             , PROD_LINE
             , MEASURE
             , YYYYMMDD
             , QTY
             , SORT_ORDER_NO
             , COLUMN_LABEL_NAME
             , BOD_ID
             , ATTRIBUTE1
             , ATTRIBUTE9
             )
        SELECT DISTINCT
               A.DIVISION_ID
             , A.OPERATION_GROUP
             , A.CELL_ITEM_ID
             , A.ITEM_ID
             , '-'                     AS TO_SITE
             , A.PROJECT_CODE
             , A.TO_BOH_QTY
             , A.FROM_BOH_QTY
             , '-'                     AS INCOTERMS
             , A.FROM_SITE
             , '-'                     AS TRANSPORT_MODE
             , A.PROD_LINE
             , B.MEASURE
             , A.YYYYMMDD
             , B.QTY
             , M.SORT_ORDER_NO
             , M.COLUMN_LABEL_NAME
             , A.BOD_ID
             , A.ATTRIBUTE1
             , A.ATTRIBUTE9
          FROM GT_XGLB_PSI_GLOBAL_AUTO A
             , GT_XGLS_LINELOAD        B   /* #LineLoad [E20261204-LINELOAD] */~', CHR(10), NL);
  HL := q'~ * 2026.12.04   ZIONEX       속도 개선 [E20261204-LINELOAD] : 생산 부하(#LineLoad)를 임시 테이블 GT_XGLS_LINELOAD 에 한 번 담고 조인함. 바깥 행마다 생산 계획을 다시 읽던 계획 제거~' || NL;
  LOOP
    I := DBMS_LOB.INSTR(SRC, O, I);
    EXIT WHEN NVL(I, 0) = 0;
    K := K + 1; I := I + LENGTH(O);
  END LOOP;
  IF K <> 1 THEN
    RAISE_APPLICATION_ERROR(-20999, '[중지] 바꿀 곳 ' || K || '건, 기대 1건. 바꾼 것 없음. 15_DIFF_SOURCE.sql 결과를 회신');
  END IF;
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  DBMS_LOB.COPY(ORG, SRC, DBMS_LOB.GETLENGTH(SRC));
  SRC := REPLACE(SRC, O, X);
  -- 머리 주석 이력 끝(첫 별표 슬래시 줄) 앞에 이력 1줄
  I := DBMS_LOB.INSTR(SRC, NL || ' */');
  SRC := SUBSTR(SRC, 1, I + LENGTH(NL) - 1) || TO_CLOB(HL) || SUBSTR(SRC, I + LENGTH(NL));
  INSERT INTO SCM_MGR.ZB_SCP_XLS_PSI_GLOBAL_20261204 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
  SELECT P, (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = P), SYSDATE, ORG
    FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SCP_XLS_PSI_GLOBAL_20261204 B WHERE B.OBJ_NAME = P);
  COMMIT;
  BEGIN
    EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
    W('[적용] ' || P);
  EXCEPTION
    WHEN OTHERS THEN
      IF SQLCODE <> -24344 THEN RAISE; END IF;
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
      E := 1;
      W('[컴파일 오류, 원문 복원] ' || P);
  END;
  FOR R IN (SELECT DISTINCT D.NAME, D.TYPE FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS OB ON OB.OWNER = D.OWNER AND OB.OBJECT_NAME = D.NAME AND OB.OBJECT_TYPE = D.TYPE
             WHERE D.OWNER = 'SCM_MGR' AND D.REFERENCED_OWNER = 'SCM_MGR' AND OB.STATUS <> 'VALID' AND D.TYPE IN ('PACKAGE BODY', 'PROCEDURE') AND D.REFERENCED_NAME = P) LOOP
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
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = P;
  W('컴파일 오류 ' || E || '건');
END;
/
