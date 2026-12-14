-- SOURCE-FRESH: SCM_MGR.PKG_SSP0015 PACKAGE BODY LAST_DDL=2026-12-09 16:41:02 FETCHED=2026-12-09 16:42 DB=ZIOUI1
-- PKG_SSP0015 조회 속도 개선(PACKAGE BODY 1개). 바꿀 곳 5곳을 먼저 전부 확인함. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 맞지 않으면 아무것도 바꾸지 않고 멈춤
-- P_SSP0015_GET_SHIPMENT_RESULT : TEAM 스칼라 서브쿼리 3곳. SCM_ADM_USER_M x SCM_MST_SSO_DEPT_INFO 전체 조인 뒤 담당자 필터 → 담당자(SCM_MST_SITE_ITEM.OWNER) 먼저 좁힌 뒤 PK 조인
-- P_SSP0015_GET_SHIPMENT_PSI : [I]WH_STOCK 적재문 B, IA 뷰에 ROWNUM > 0. 작업 테이블 행 수를 1행으로 잘못 보면(동적 샘플링 0) 행마다 SCP_MST_FINAL_ITEM 전체를 다시 읽던 것을 한 번만 계산
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0015_PERF_20261209';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0015_PERF_20261209 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE A(P_OLD VARCHAR2, P_NEW VARCHAR2) IS
    O VARCHAR2(32767) := REPLACE(P_OLD, CHR(13)); X VARCHAR2(32767) := REPLACE(P_NEW, CHR(13)); K NUMBER := 0; I NUMBER := 1;
  BEGIN
    IF DBMS_LOB.INSTR(SRC, X) > 0 AND NVL(DBMS_LOB.INSTR(SRC, O), 0) = 0 THEN
      W('[건너뜀] 이미 바뀐 곳: ' || SUBSTR(REPLACE(X, CHR(10), ' '), 1, 120)); RETURN;
    END IF;
    LOOP
      I := DBMS_LOB.INSTR(SRC, O, I);
      EXIT WHEN NVL(I, 0) = 0;
      K := K + 1; I := I + LENGTH(O);
    END LOOP;
    IF K <> 1 THEN
      BAD := BAD + 1; W('[중지] 바꿀 곳 ' || K || '건, 기대 1건: ' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 160));
    ELSE
      SRC := REPLACE(SRC, O, X); CHG := CHG + 1;
    END IF;
  END;
BEGIN
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0015' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0015 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'~                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                  FROM SCM_MST_SSO_DEPT_INFO SA
--                                     , TB_FX_USER SB
--                                   AND SB.USERID IN (SELECT OWNER
                                     , SCM_ADM_USER_M SB
                                 WHERE SA.DEPT_ID = SB.DEPT_ID
                                   AND SB.USER_ID IN (SELECT OWNER
                                                       FROM SCM_MST_SITE_ITEM
                                                      WHERE 1 = 1
                                                        AND DIVISION_ID  = E.DIVISION_ID
                                                        AND SCM_SITE_ID  = E.TO_SCM_SITE_ID
                                                        AND ITEM_ID      = E.ITEM_ID
                                                        AND PROJECT_CODE = (SELECT MIN(SC.PROJECT_CODE)
                                                                              FROM SSP_ANL_SHIP_CONFIRM SC
                                                                             WHERE SC.CONFIRM_ID = E.CONFIRM_ID)
                                                        AND VALID_YN     = 'Y'
                                                        AND OWNER IS NOT NULL)) AS TEAM
                             , SUM(E.EXFACTORY_QTY)   AS RESULT_QTY~', q'~                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                     FROM (SELECT DISTINCT SO.OWNER   /* [E20261209-SSP0015TEAM] 담당자 먼저 좁힘 */
                                             FROM SCM_MST_SITE_ITEM SO
                                            WHERE 1 = 1
                                              AND DIVISION_ID  = E.DIVISION_ID
                                              AND SCM_SITE_ID  = E.TO_SCM_SITE_ID
                                              AND ITEM_ID      = E.ITEM_ID
                                              AND PROJECT_CODE = (SELECT MIN(SC.PROJECT_CODE)
                                                                    FROM SSP_ANL_SHIP_CONFIRM SC
                                                                   WHERE SC.CONFIRM_ID = E.CONFIRM_ID)
                                              AND VALID_YN     = 'Y'
                                              AND OWNER IS NOT NULL) SO
                                    , SCM_ADM_USER_M SB
                                    , SCM_MST_SSO_DEPT_INFO SA
                                WHERE SB.USER_ID = SO.OWNER
                                  AND SA.DEPT_ID = SB.DEPT_ID) AS TEAM
                             , SUM(E.EXFACTORY_QTY)   AS RESULT_QTY~');
  A(q'~                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                  FROM SCM_MST_SSO_DEPT_INFO SA
--                                     , TB_FX_USER SB
--                                   AND SB.USERID IN (SELECT OWNER
                                     , SCM_ADM_USER_M SB
                                 WHERE SA.DEPT_ID = SB.DEPT_ID
                                   AND SB.USER_ID IN (SELECT OWNER
                                                       FROM SCM_MST_SITE_ITEM
                                                      WHERE 1 = 1
                                                        AND DIVISION_ID = E.DIVISION_ID
                                                        AND SCM_SITE_ID = E.TO_SCM_SITE_ID
                                                        AND ITEM_ID     = E.ITEM_ID
                                                        AND VALID_YN    = 'Y'
                                                        AND OWNER IS NOT NULL)) AS TEAM
                             , SUM(E.EXFACTORY_QTY)   AS QTY~', q'~                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                     FROM (SELECT DISTINCT SO.OWNER   /* [E20261209-SSP0015TEAM] 담당자 먼저 좁힘 */
                                             FROM SCM_MST_SITE_ITEM SO
                                            WHERE 1 = 1
                                              AND DIVISION_ID = E.DIVISION_ID
                                              AND SCM_SITE_ID = E.TO_SCM_SITE_ID
                                              AND ITEM_ID     = E.ITEM_ID
                                              AND VALID_YN    = 'Y'
                                              AND OWNER IS NOT NULL) SO
                                    , SCM_ADM_USER_M SB
                                    , SCM_MST_SSO_DEPT_INFO SA
                                WHERE SB.USER_ID = SO.OWNER
                                  AND SA.DEPT_ID = SB.DEPT_ID) AS TEAM
                             , SUM(E.EXFACTORY_QTY)   AS QTY~');
  A(q'~                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                  FROM SCM_MST_SSO_DEPT_INFO SA
--                                     , TB_FX_USER SB
--                                   AND SB.USERID IN (SELECT OWNER
                                     , SCM_ADM_USER_M SB
                                 WHERE SA.DEPT_ID = SB.DEPT_ID
                                   AND SB.USER_ID IN (SELECT OWNER
                                                       FROM SCM_MST_SITE_ITEM
                                                      WHERE 1 = 1
                                                        AND DIVISION_ID = A.DIVISION_ID
                                                        AND SCM_SITE_ID = A.TO_SITE
                                                        AND ITEM_ID     = A.ITEM_ID
                                                        AND VALID_YN    = 'Y'
                                                        AND OWNER IS NOT NULL)) AS TEAM
                          FROM SSP_DNM_SHIP_RESULT_OWMS A~', q'~                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                     FROM (SELECT DISTINCT SO.OWNER   /* [E20261209-SSP0015TEAM] 담당자 먼저 좁힘 */
                                             FROM SCM_MST_SITE_ITEM SO
                                            WHERE 1 = 1
                                              AND DIVISION_ID = A.DIVISION_ID
                                              AND SCM_SITE_ID = A.TO_SITE
                                              AND ITEM_ID     = A.ITEM_ID
                                              AND VALID_YN    = 'Y'
                                              AND OWNER IS NOT NULL) SO
                                    , SCM_ADM_USER_M SB
                                    , SCM_MST_SSO_DEPT_INFO SA
                                WHERE SB.USER_ID = SO.OWNER
                                  AND SA.DEPT_ID = SB.DEPT_ID) AS TEAM
                          FROM SSP_DNM_SHIP_RESULT_OWMS A~');
  A(q'~                       AND V_REAL_FLAG = 'Y'
                     GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.ITEM_ID, A.FROM_SITE, C.SEGMENT3) B~', q'~                       AND V_REAL_FLAG = 'Y'
                       AND ROWNUM > 0  /* [E20261209-SSP0015WHS] 계획 행 수 추정과 무관하게 한 번만 계산 */
                     GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.ITEM_ID, A.FROM_SITE, C.SEGMENT3) B~');
  A(q'~                       AND C.BASIS_YYYYMMDD  < V_DATA_END_YYYYMMDD
                     GROUP BY H.DIVISION_ID, H.FROM_SITE, H.ITEM_ID, C.BASIS_YYYYMMDD) IA~', q'~                       AND C.BASIS_YYYYMMDD  < V_DATA_END_YYYYMMDD
                       AND ROWNUM > 0  /* [E20261209-SSP0015WHS] 계획 행 수 추정과 무관하게 한 번만 계산 */
                     GROUP BY H.DIVISION_ID, H.FROM_SITE, H.ITEM_ID, C.BASIS_YYYYMMDD) IA~');

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄을 회신');
  END IF;
  IF CHG = 0 THEN
    STATE := 'DONE'; W('[건너뜀] PKG_SSP0015 5곳 모두 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
  END IF;

  IF STATE = 'NEW' THEN
    INSERT INTO SCM_MGR.ZB_SSP0015_PERF_20261209 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0015', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0015'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0015_PERF_20261209 B WHERE B.OBJ_NAME = 'PKG_SSP0015');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0015 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0015');
    END;
  END IF;

  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0015';
  W('컴파일 오류 ' || E || '건');
END;
/
