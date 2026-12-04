-- SOURCE-FRESH: SCM_MGR.PKG_SSP0045 PACKAGE BODY LAST_DDL=2026-12-03 14:40:27 FETCHED=2026-12-03 14:40 DB=ZIOUI1
-- PKG_SSP0045 조회 속도 개선(PACKAGE BODY 1개). 바꿀 곳 4곳을 먼저 전부 확인하고, 하나라도 맞지 않으면 아무것도 바꾸지 않고 멈춤. 이미 적용했으면 건너뜀
-- P_SSP0045_GET_SHIPMENT_REQUEST : GT_SSP0045_SHIP_ROW INSERT 안 '7. Inspection plan'(SCM_DNM_PLAN_FROZEN_V) 분기를 별도 INSERT 로 옮기고
--   특성 공정(LOOKUP OPERATION_CHAR) 목록을 변수 10개 IN 목록으로 넘김. 10개 넘으면 종전 서브쿼리 문장으로 실행
-- 원문의 CR(CHR(13))은 빼고 비교·치환함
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0045_PERF_20261203';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0045_PERF_20261203 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  SRC   CLOB;
  ORG   CLOB;
  STATE VARCHAR2(10) := 'NEW';
  BAD   NUMBER := 0;
  E     NUMBER := 0;
  MARK  CONSTANT VARCHAR2(200) := q'~ * 2026.12.03   ZIONEX       속도 개선 : P_SSP0045_GET_SHIPMENT_REQUEST~';

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE A(P_OLD VARCHAR2, P_NEW VARCHAR2) IS
    O VARCHAR2(32767) := REPLACE(P_OLD, CHR(13)); X VARCHAR2(32767) := REPLACE(P_NEW, CHR(13)); K NUMBER := 0; I NUMBER := 1;
  BEGIN
    IF STATE <> 'NEW' THEN RETURN; END IF;
    LOOP
      I := DBMS_LOB.INSTR(SRC, O, I);
      EXIT WHEN NVL(I, 0) = 0;
      K := K + 1; I := I + LENGTH(O);
    END LOOP;
    IF K <> 1 THEN
      BAD := BAD + 1; W('[중지] 바꿀 곳 ' || K || '건, 기대 1건: ' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 100));
    ELSE
      SRC := REPLACE(SRC, O, X);
    END IF;
  END;
BEGIN
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0045' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0045 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));
  IF DBMS_LOB.INSTR(SRC, MARK) > 0 THEN
    STATE := 'DONE'; W('[건너뜀] PKG_SSP0045 이미 적용됨');
  END IF;

  A(q'~ * 2026.09.29   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
~', q'~ * 2026.09.29   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 2026.12.03   ZIONEX       속도 개선 : P_SSP0045_GET_SHIPMENT_REQUEST Inspection plan(SCM_DNM_PLAN_FROZEN_V) 별도 INSERT, 특성 공정 목록 변수 전달
~');
  A(q'~        V_ITEM_TAB                  T_STR_TAB := T_STR_TAB();
    BEGIN

        V_PLAN_START_YYYYMMDD   := TO_CHAR(SYSDATE, 'YYYYMMDD');
~', q'~        V_ITEM_TAB                  T_STR_TAB := T_STR_TAB();
        /* 2026.12.03 속도 : 특성 공정(LOOKUP OPERATION_CHAR) 목록. 10개까지 변수 IN 목록으로 넘겨 SCM_DNM_PLAN_FROZEN_V 안 공정 조건으로 전달 */
        V_OP_CHAR_CNT               NUMBER := 0;
        V_FILTER_CNT                NUMBER := 0;
        V_OP_CHAR_01                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_02                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_03                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_04                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_05                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_06                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_07                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_08                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_09                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
        V_OP_CHAR_10                SCM_ADM_LOOKUP_MASTER_DETAIL.SEGMENT1%TYPE;
    BEGIN

        V_PLAN_START_YYYYMMDD   := TO_CHAR(SYSDATE, 'YYYYMMDD');
~');
  A(q'~                  UNION ALL
                 /*---------------------------------------------
                  * 7. Inspection plan : FP 특성계획
                  *---------------------------------------------*/
                 SELECT FP.DIVISION_ID
                      , FP.ITEM_ID
                      , FP.SCM_SITE_ID                        AS FROM_SITE
                      , '-'                                   AS TO_SITE
                      , '-'                                   AS TR_MODE
                      , '-'                                   AS INCOTERMS
                      , '-'                                   AS BOD_ID      /* BOD 2단계 개발 */
                      , 'INSP_PLAN'                           AS MEASURE
                      , TO_CHAR(FP.PLAN_DATE, 'YYYYMMDD')     AS YYYYMMDD
                      , FP.PLAN_QTY                           AS QTY
                      , '-'                                   AS PROJECT_CODE
                      , '-'                                   AS FCST_TYPE
                      , 7                                     AS SEQ
                   FROM SCM_DNM_PLAN_FROZEN_V       FP
                      , SCM_MST_SITE                FS
                      , GT_SSP0045_FILTER           F
                  WHERE FP.DIVISION_ID      = FS.DIVISION_ID
                    AND FP.SCM_SITE_ID      = FS.SCM_SITE_ID
                    AND FP.DIVISION_ID      = F.DIVISION_ID
                    AND FP.ITEM_ID          = F.ITEM_ID
                    AND FP.SCM_SITE_ID      = F.FROM_SITE
                    AND FS.SITE_TYPE        = 'PLANT'
                    AND FS.OPERATION_GROUP  = P_OPERATION_GROUP
                    /* 2021.10.21 : W/S AS 수정 , OSP_YN 조건 제거 */
                    AND FS.VALID_YN         = 'Y'
                    AND FP.DIVISION_ID      = P_DIVISION_ID
                    AND FP.PLAN_DATE       >= TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                    AND FP.PLAN_DATE       <= TO_DATE(P_TO_YYYYMMDD, 'YYYYMMDD')
                    AND FP.PLAN_QTY         > 0
                    AND FP.PLAN_IN_QTY      > 0
                    /* (참고) division_id <> '40' 일때는 'F6000' 데이터만 존재하므로 operation_id 조건에'F5300', 'F5500', 'F5600' 도 포함시켜도 상관없음 */
                    AND FP.OPERATION_ID IN (SELECT SEGMENT1
                                              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                             WHERE LOOKUP_TYPE = 'OPERATION_CHAR'
                                               AND VALID_YN    = 'Y')
                    AND FP.DIVISION_ID     <> '40'            /* C20201016-000147 : 소형(40) 제외,KHJ79 */
                    AND ( TRIM(P_SCM_SITE_ID) IS NULL
                          OR UPPER(P_SCM_SITE_ID) = 'ALL'
                          OR FP.SCM_SITE_ID IN (SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_SCM_SITE_ID, ','))) )
                    AND ( TRIM(P_ITEM_ID) IS NULL
--                        OR UPPER(P_ITEM_ID) = 'ALL'
                          OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'
--                        OR FP.ITEM_ID IN (SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))) )
                          OR FP.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)) )
~', q'~                 /* 7. Inspection plan(FP 특성계획, 소형(40) 제외) : 2026.12.03 속도 개선으로 이 INSERT 다음 별도 INSERT 로 옮김 */
~');
  A(q'~                , TOT.SEQ
                , TOT.BOD_ID;                                  /* BOD 2단계 개발 */

        /* LT DAY 삭제 */
~', q'~                , TOT.SEQ
                , TOT.BOD_ID;                                  /* BOD 2단계 개발 */

        /* 2026.12.03 속도 : 대상 품목이 없으면 Inspection plan 조회 건너뜀(F 조인이라 결과 0행) */
        SELECT COUNT(*) INTO V_FILTER_CNT FROM GT_SSP0045_FILTER WHERE ROWNUM = 1;

        IF V_FILTER_CNT > 0 THEN
            /*---------------------------------------------
             * 7. Inspection plan : FP 특성계획 (소형(40) 제외)
             *    2026.12.03 속도 : 915행 INSERT 에서 떼어 냄. 특성 공정 목록을 변수 IN 목록으로 넘기면
             *    공정 조건이 SCM_DNM_PLAN_FROZEN_V 안 FP_DAILY_PRODUCTIOIN_PLAN_H 까지 전달됨(서브쿼리는 전달 안 됨).
             *    집계 키(MEASURE = 'INSP_PLAN', SEQ = 7, DIVISION_ID <> '40')가 915행 다른 분기와 겹치지 않아 결과 같음.
             *    공정이 10개를 넘으면 종전 서브쿼리 문장으로 실행
             *---------------------------------------------*/
            SELECT COUNT(*)
                 , MAX(CASE WHEN RN =  1 THEN SEGMENT1 END), MAX(CASE WHEN RN =  2 THEN SEGMENT1 END)
                 , MAX(CASE WHEN RN =  3 THEN SEGMENT1 END), MAX(CASE WHEN RN =  4 THEN SEGMENT1 END)
                 , MAX(CASE WHEN RN =  5 THEN SEGMENT1 END), MAX(CASE WHEN RN =  6 THEN SEGMENT1 END)
                 , MAX(CASE WHEN RN =  7 THEN SEGMENT1 END), MAX(CASE WHEN RN =  8 THEN SEGMENT1 END)
                 , MAX(CASE WHEN RN =  9 THEN SEGMENT1 END), MAX(CASE WHEN RN = 10 THEN SEGMENT1 END)
              INTO V_OP_CHAR_CNT
                 , V_OP_CHAR_01, V_OP_CHAR_02, V_OP_CHAR_03, V_OP_CHAR_04, V_OP_CHAR_05
                 , V_OP_CHAR_06, V_OP_CHAR_07, V_OP_CHAR_08, V_OP_CHAR_09, V_OP_CHAR_10
              FROM ( SELECT SEGMENT1
                          , ROW_NUMBER() OVER (ORDER BY SEGMENT1)  AS RN
                       FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                      WHERE LOOKUP_TYPE = 'OPERATION_CHAR'
                        AND VALID_YN    = 'Y' )  OC;

            IF V_OP_CHAR_CNT <= 10 THEN
                INSERT INTO GT_SSP0045_SHIP_ROW
                ( DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, TR_MODE, INCOTERMS, BOD_ID
                , LT_DAY, MEASURE, YYYYMMDD, QTY, PROJECT_CODE, FCST_TYPE, SEQ )
                SELECT TOT.DIVISION_ID
                     , TOT.ITEM_ID
                     , MAX(NVL(I.NICK_NAME, ' '))                     AS NICK_NAME
                     , TOT.FROM_SITE
                     , TOT.TO_SITE
                     , TOT.TR_MODE
                     , TOT.INCOTERMS
                     , TOT.BOD_ID                                     AS BOD_ID      /* BOD 2단계 개발 */
                     , TO_CHAR(MAX(NVL(BOD.LT_TOTAL, 0)))             AS LT_DAY
                     , TOT.MEASURE
                     , TOT.YYYYMMDD
                     , SUM(ROUND(TOT.QTY, 0))                         AS QTY
                     , TOT.PROJECT_CODE
                     , TOT.FCST_TYPE
                     , TOT.SEQ
                  FROM (
                         /*---------------------------------------------
                          * 7. Inspection plan : FP 특성계획
                          *---------------------------------------------*/
                         SELECT FP.DIVISION_ID
                              , FP.ITEM_ID
                              , FP.SCM_SITE_ID                        AS FROM_SITE
                              , '-'                                   AS TO_SITE
                              , '-'                                   AS TR_MODE
                              , '-'                                   AS INCOTERMS
                              , '-'                                   AS BOD_ID      /* BOD 2단계 개발 */
                              , 'INSP_PLAN'                           AS MEASURE
                              , TO_CHAR(FP.PLAN_DATE, 'YYYYMMDD')     AS YYYYMMDD
                              , FP.PLAN_QTY                           AS QTY
                              , '-'                                   AS PROJECT_CODE
                              , '-'                                   AS FCST_TYPE
                              , 7                                     AS SEQ
                           FROM SCM_DNM_PLAN_FROZEN_V       FP
                              , SCM_MST_SITE                FS
                              , GT_SSP0045_FILTER           F
                          WHERE FP.DIVISION_ID      = FS.DIVISION_ID
                            AND FP.SCM_SITE_ID      = FS.SCM_SITE_ID
                            AND FP.DIVISION_ID      = F.DIVISION_ID
                            AND FP.ITEM_ID          = F.ITEM_ID
                            AND FP.SCM_SITE_ID      = F.FROM_SITE
                            AND FS.SITE_TYPE        = 'PLANT'
                            AND FS.OPERATION_GROUP  = P_OPERATION_GROUP
                            /* 2021.10.21 : W/S AS 수정 , OSP_YN 조건 제거 */
                            AND FS.VALID_YN         = 'Y'
                            AND FP.DIVISION_ID      = P_DIVISION_ID
                            AND FP.PLAN_DATE       >= TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                            AND FP.PLAN_DATE       <= TO_DATE(P_TO_YYYYMMDD, 'YYYYMMDD')
                            AND FP.PLAN_QTY         > 0
                            AND FP.PLAN_IN_QTY      > 0
                            /* (참고) division_id <> '40' 일때는 'F6000' 데이터만 존재하므로 operation_id 조건에'F5300', 'F5500', 'F5600' 도 포함시켜도 상관없음 */
                            AND FP.OPERATION_ID IN ( V_OP_CHAR_01, V_OP_CHAR_02, V_OP_CHAR_03, V_OP_CHAR_04, V_OP_CHAR_05
                                                   , V_OP_CHAR_06, V_OP_CHAR_07, V_OP_CHAR_08, V_OP_CHAR_09, V_OP_CHAR_10 )
                            AND FP.DIVISION_ID     <> '40'            /* C20201016-000147 : 소형(40) 제외,KHJ79 */
                            AND ( TRIM(P_SCM_SITE_ID) IS NULL
                                  OR UPPER(P_SCM_SITE_ID) = 'ALL'
                                  OR FP.SCM_SITE_ID IN (SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_SCM_SITE_ID, ','))) )
                            AND ( TRIM(P_ITEM_ID) IS NULL
        --                        OR UPPER(P_ITEM_ID) = 'ALL'
                                  OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'
        --                        OR FP.ITEM_ID IN (SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))) )
                                  OR FP.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)) )
                       )  TOT
                     , SCP_MST_BOD_N_V         BOD
                     /* 7. 분기 품목은 GT_SSP0045_FILTER 품목(915행 INSERT 의 NICK_NAME 대상 품목에 포함)이라 같은 NICK_NAME */
                     , ( SELECT ITEM_ID
                              , MAX(NICK_NAME)                        AS NICK_NAME
                           FROM SCM_MST_ITEM_SN
                          WHERE NICK_NAME IS NOT NULL
                            AND ITEM_ID IN (SELECT XE.ITEM_ID
                                              FROM GT_SSP0045_FILTER XE)
                          GROUP BY ITEM_ID )  I
                 WHERE TOT.DIVISION_ID   = BOD.DIVISION_ID(+)
                   AND TOT.BOD_ID        = BOD.BOD_ID(+)
                   AND TOT.ITEM_ID       = I.ITEM_ID(+)
                 GROUP BY TOT.DIVISION_ID
                        , TOT.ITEM_ID
                        , TOT.FROM_SITE
                        , TOT.TO_SITE
                        , TOT.TR_MODE
                        , TOT.INCOTERMS
                        , TOT.MEASURE
                        , TOT.YYYYMMDD
                        , TOT.PROJECT_CODE
                        , TOT.FCST_TYPE
                        , TOT.SEQ
                        , TOT.BOD_ID;
            ELSE
                INSERT INTO GT_SSP0045_SHIP_ROW
                ( DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, TR_MODE, INCOTERMS, BOD_ID
                , LT_DAY, MEASURE, YYYYMMDD, QTY, PROJECT_CODE, FCST_TYPE, SEQ )
                SELECT TOT.DIVISION_ID
                     , TOT.ITEM_ID
                     , MAX(NVL(I.NICK_NAME, ' '))                     AS NICK_NAME
                     , TOT.FROM_SITE
                     , TOT.TO_SITE
                     , TOT.TR_MODE
                     , TOT.INCOTERMS
                     , TOT.BOD_ID                                     AS BOD_ID      /* BOD 2단계 개발 */
                     , TO_CHAR(MAX(NVL(BOD.LT_TOTAL, 0)))             AS LT_DAY
                     , TOT.MEASURE
                     , TOT.YYYYMMDD
                     , SUM(ROUND(TOT.QTY, 0))                         AS QTY
                     , TOT.PROJECT_CODE
                     , TOT.FCST_TYPE
                     , TOT.SEQ
                  FROM (
                         /*---------------------------------------------
                          * 7. Inspection plan : FP 특성계획
                          *---------------------------------------------*/
                         SELECT FP.DIVISION_ID
                              , FP.ITEM_ID
                              , FP.SCM_SITE_ID                        AS FROM_SITE
                              , '-'                                   AS TO_SITE
                              , '-'                                   AS TR_MODE
                              , '-'                                   AS INCOTERMS
                              , '-'                                   AS BOD_ID      /* BOD 2단계 개발 */
                              , 'INSP_PLAN'                           AS MEASURE
                              , TO_CHAR(FP.PLAN_DATE, 'YYYYMMDD')     AS YYYYMMDD
                              , FP.PLAN_QTY                           AS QTY
                              , '-'                                   AS PROJECT_CODE
                              , '-'                                   AS FCST_TYPE
                              , 7                                     AS SEQ
                           FROM SCM_DNM_PLAN_FROZEN_V       FP
                              , SCM_MST_SITE                FS
                              , GT_SSP0045_FILTER           F
                          WHERE FP.DIVISION_ID      = FS.DIVISION_ID
                            AND FP.SCM_SITE_ID      = FS.SCM_SITE_ID
                            AND FP.DIVISION_ID      = F.DIVISION_ID
                            AND FP.ITEM_ID          = F.ITEM_ID
                            AND FP.SCM_SITE_ID      = F.FROM_SITE
                            AND FS.SITE_TYPE        = 'PLANT'
                            AND FS.OPERATION_GROUP  = P_OPERATION_GROUP
                            /* 2021.10.21 : W/S AS 수정 , OSP_YN 조건 제거 */
                            AND FS.VALID_YN         = 'Y'
                            AND FP.DIVISION_ID      = P_DIVISION_ID
                            AND FP.PLAN_DATE       >= TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                            AND FP.PLAN_DATE       <= TO_DATE(P_TO_YYYYMMDD, 'YYYYMMDD')
                            AND FP.PLAN_QTY         > 0
                            AND FP.PLAN_IN_QTY      > 0
                            /* (참고) division_id <> '40' 일때는 'F6000' 데이터만 존재하므로 operation_id 조건에'F5300', 'F5500', 'F5600' 도 포함시켜도 상관없음 */
                            AND FP.OPERATION_ID IN (SELECT SEGMENT1
                                                      FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                                     WHERE LOOKUP_TYPE = 'OPERATION_CHAR'
                                                       AND VALID_YN    = 'Y')
                            AND FP.DIVISION_ID     <> '40'            /* C20201016-000147 : 소형(40) 제외,KHJ79 */
                            AND ( TRIM(P_SCM_SITE_ID) IS NULL
                                  OR UPPER(P_SCM_SITE_ID) = 'ALL'
                                  OR FP.SCM_SITE_ID IN (SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_SCM_SITE_ID, ','))) )
                            AND ( TRIM(P_ITEM_ID) IS NULL
        --                        OR UPPER(P_ITEM_ID) = 'ALL'
                                  OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'
        --                        OR FP.ITEM_ID IN (SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))) )
                                  OR FP.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)) )
                       )  TOT
                     , SCP_MST_BOD_N_V         BOD
                     /* 7. 분기 품목은 GT_SSP0045_FILTER 품목(915행 INSERT 의 NICK_NAME 대상 품목에 포함)이라 같은 NICK_NAME */
                     , ( SELECT ITEM_ID
                              , MAX(NICK_NAME)                        AS NICK_NAME
                           FROM SCM_MST_ITEM_SN
                          WHERE NICK_NAME IS NOT NULL
                            AND ITEM_ID IN (SELECT XE.ITEM_ID
                                              FROM GT_SSP0045_FILTER XE)
                          GROUP BY ITEM_ID )  I
                 WHERE TOT.DIVISION_ID   = BOD.DIVISION_ID(+)
                   AND TOT.BOD_ID        = BOD.BOD_ID(+)
                   AND TOT.ITEM_ID       = I.ITEM_ID(+)
                 GROUP BY TOT.DIVISION_ID
                        , TOT.ITEM_ID
                        , TOT.FROM_SITE
                        , TOT.TO_SITE
                        , TOT.TR_MODE
                        , TOT.INCOTERMS
                        , TOT.MEASURE
                        , TOT.YYYYMMDD
                        , TOT.PROJECT_CODE
                        , TOT.FCST_TYPE
                        , TOT.SEQ
                        , TOT.BOD_ID;
            END IF;
        END IF;

        /* LT DAY 삭제 */
~');

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄을 회신');
  END IF;

  IF STATE = 'NEW' THEN
    INSERT INTO SCM_MGR.ZB_SSP0045_PERF_20261203 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0045', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0045'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0045_PERF_20261203 B WHERE B.OBJ_NAME = 'PKG_SSP0045');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0045 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0045');
    END;
  END IF;

  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0045';
  W('컴파일 오류 ' || E || '건');
END;
/
