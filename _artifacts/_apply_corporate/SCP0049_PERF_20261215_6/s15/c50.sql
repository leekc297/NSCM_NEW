ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
-- 50_SCP0049_ALL_IN_ONE (2026-12-15 19:30 · 1700, 1740, 1830 PKG 변경과 92, 90, 95 점검을 한 번에)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 18:27:02) FETCHED=2026-12-15 19:30:35
/* 실행 계정 SCM_MGR, 이 파일만 전체 F5 1번. 결과는 실행 폴더 UI_SCP0049_20261215_1930_RESULT.log 1개.
 * [1/6]~[3/6] PKG_SCP0049 변경 3건을 순서대로 적용. 이미 적용된 건은 SKIP(반복 실행 안전). 컴파일 오류면 그 건의 원문 복원.
 * [4/6]~[6/6] 읽기 전용 점검. 원본 표 변경 없음.
 * 되돌리기 = 98_ROLLBACK_ALL.sql */
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
SET EXITCOMMIT OFF
WHENEVER SQLERROR CONTINUE

SPOOL UI_SCP0049_20261215_1930_RESULT.log
PROMPT
PROMPT ===== START 50_SCP0049_ALL_IN_ONE
PROMPT
PROMPT ##### [1/6] 1700 패키지 42번 LTY_RESULT 복사 적재 제거 (1700 패키지 42_PKG_SCP0049_LTYRS.sql)
-- 42_PKG_SCP0049_LTYRS (2026-12-15 17:00 · 빈 값 조건 N 일 때 LTY_RESULT 복사 적재를 없애고 데이터 합치기가 LTY 표를 바로 읽게 바꿈)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 16:24:49) FETCHED=2026-12-15 16:42:07
/* 대상 : P_GET_CAPA 의 'LTY 최종 결과 테이블 생성' ELSE 갈래(빈 값 조건 N)와 바로 뒤 '데이터 합치기' 문장의 LTY_RESULT 읽기 1곳
 * 변경 전 : 빈 값 조건 N 이면 GT_SCP0049_LTY_NX 를 GT_SCP0049_LTY_RESULT 로 그대로 복사(사업부 81 109,693행)한 뒤 데이터 합치기가 LTY_RESULT 를 읽음
 *           화면 호출마다 복사 적재가 생기고, 다음 호출 시작 때 같은 행 수를 지움
 * 변경 후 : ELSE 갈래는 NULL. 데이터 합치기는 빈 값 조건 Y 면 LTY_RESULT, 아니면 LTY 표를 읽음. 변경 표시 [E20261215-SCP0049LTYRS] 2곳
 * 두 표 칸 구성(이름, 형식, 길이, 자리수)이 다르면 바꾸지 않고 멈춤(-20018)
 * 사내 결과 : 조건 10개 결과 해시 같음. 시간은 00_README.md
 * 이번 변경 표시 2건이면 SKIP. 바꿀 문장이 1곳이 아니면 중단(1530 패키지 _NX 표 이름 바꿈이 먼저 있어야 함). 컴파일 오류면 원문 복원
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 결과 = DBMS_OUTPUT 의 SKIP / APPLY 줄
 * PKG_SCP0049 를 60초 넘게 실행 중인 세션이 있으면 바꾸지 않고 멈춤(-20016)
 * 되돌리기 = 97_ROLLBACK_LTYRS.sql
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_old   VARCHAR2(32767);
    v_rep   VARCHAR2(32767);
    v_p     PLS_INTEGER;
    v_cnt   PLS_INTEGER;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    c_mk    CONSTANT VARCHAR2(40) := '[E20261215-SCP0049LTYRS]';
    FUNCTION cnt(c CLOB, t VARCHAR2) RETURN PLS_INTEGER IS
        n PLS_INTEGER := 0; p PLS_INTEGER := 1;
    BEGIN
        LOOP
            p := DBMS_LOB.INSTR(c, t, p);
            EXIT WHEN NVL(p, 0) = 0;
            n := n + 1; p := p + LENGTH(t);
        END LOOP;
        RETURN n;
    END;
BEGIN
    IF SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') <> 'SCM_MGR' THEN
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || SYS_CONTEXT('USERENV', 'SESSION_USER') || ' / CURRENT_SCHEMA ' || SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') || ' 가 SCM_MGR 아님. 변경 전에 멈춤');
    END IF;
    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);
    FOR r IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, '중단. 클라우드에 PACKAGE BODY PKG_SCP0049 없음. 원문 무변경');
    END IF;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));
    v_cnt := cnt(v_src, c_mk);
    IF v_cnt = 2 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 변경 표시 ' || v_cnt || '건. 이미 반영. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 변경 표시 ' || v_cnt || '건(0 또는 2 기대). 원문 무변경');
    END IF;
    SELECT COUNT(*) INTO v_cnt FROM (
        SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, DATA_SCALE FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_SCP0049_LTY_NX'
        MINUS
        SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, DATA_SCALE FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_SCP0049_LTY_RESULT');
    SELECT v_cnt + COUNT(*) INTO v_cnt FROM (
        SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, DATA_SCALE FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_SCP0049_LTY_RESULT'
        MINUS
        SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, DATA_SCALE FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_SCP0049_LTY_NX');
    IF v_cnt <> 0 THEN
        RAISE_APPLICATION_ERROR(-20018, '중단. GT_SCP0049_LTY_NX 와 GT_SCP0049_LTY_RESULT 칸 구성 차이 ' || v_cnt || '건. 원문 무변경');
    END IF;
    v_old := q'~         ELSE~' || CHR(10)
        || q'~            INSERT INTO GT_SCP0049_LTY_RESULT~' || CHR(10)
        || q'~                      ( DIVISION_ID~' || CHR(10)
        || q'~                      , COMPANY_ID~' || CHR(10)
        || q'~                      , SITE_ID~' || CHR(10)
        || q'~                      , PLANT_ID~' || CHR(10)
        || q'~                      , FACTORY_ID~' || CHR(10)
        || q'~                      , LINE_ID~' || CHR(10)
        || q'~                      , ELECTRODE_TYPE~' || CHR(10)
        || q'~                      , OPERATION_ID~' || CHR(10)
        || q'~                      , LOSS_CODE~' || CHR(10)
        || q'~                      , ITEM_ID~' || CHR(10)
        || q'~                      , LANE_QTY~' || CHR(10)
        || q'~                      , YYYYMMDD~' || CHR(10)
        || q'~                      , YYYYMM~' || CHR(10)
        || q'~                      , YYYY~' || CHR(10)
        || q'~                      , ITEM_VALUE )~' || CHR(10)
        || q'~            SELECT DIVISION_ID~' || CHR(10)
        || q'~                 , COMPANY_ID~' || CHR(10)
        || q'~                 , SITE_ID~' || CHR(10)
        || q'~                 , PLANT_ID~' || CHR(10)
        || q'~                 , FACTORY_ID~' || CHR(10)
        || q'~                 , LINE_ID~' || CHR(10)
        || q'~                 , ELECTRODE_TYPE~' || CHR(10)
        || q'~                 , OPERATION_ID~' || CHR(10)
        || q'~                 , LOSS_CODE~' || CHR(10)
        || q'~                 , ITEM_ID~' || CHR(10)
        || q'~                 , LANE_QTY~' || CHR(10)
        || q'~                 , YYYYMMDD~' || CHR(10)
        || q'~                 , YYYYMM~' || CHR(10)
        || q'~                 , YYYY~' || CHR(10)
        || q'~                 , ITEM_VALUE~' || CHR(10)
        || q'~              FROM GT_SCP0049_LTY_NX;~' || CHR(10)
        || q'~         END IF;~' || CHR(10)
        || q'~~' || CHR(10)
        || q'~         /* /////////////////////////////////////////////////////////////////////////////// */~' || CHR(10)
        || q'~         /* 데이터 합치기                                                                   */~' || CHR(10)
        || q'~         /* /////////////////////////////////////////////////////////////////////////////// */~' || CHR(10)
        || q'~         INSERT INTO GT_SCP0049_ALL_NX~' || CHR(10)
        || q'~                   ( DIVISION_ID~' || CHR(10)
        || q'~                   , COMPANY_ID~' || CHR(10)
        || q'~                   , SITE_ID~' || CHR(10)
        || q'~                   , PLANT_ID~' || CHR(10)
        || q'~                   , FACTORY_ID~' || CHR(10)
        || q'~                   , LINE_ID~' || CHR(10)
        || q'~                   , ELECTRODE_TYPE~' || CHR(10)
        || q'~                   , OPERATION_ID~' || CHR(10)
        || q'~                   , LOSS_CODE~' || CHR(10)
        || q'~                   , ITEM_ID~' || CHR(10)
        || q'~                   , LANE_QTY~' || CHR(10)
        || q'~                   , YYYYMMDD~' || CHR(10)
        || q'~                   , YYYYMM~' || CHR(10)
        || q'~                   , YYYY~' || CHR(10)
        || q'~                   , ITEM_VALUE~' || CHR(10)
        || q'~                   , BEF_M6~' || CHR(10)
        || q'~                   , BEF_M5~' || CHR(10)
        || q'~                   , BEF_M4~' || CHR(10)
        || q'~                   , BEF_M3~' || CHR(10)
        || q'~                   , BEF_M2~' || CHR(10)
        || q'~                   , BEF_M1~' || CHR(10)
        || q'~                   , BEF_M6_RESULT~' || CHR(10)
        || q'~                   , BEF_M5_RESULT~' || CHR(10)
        || q'~                   , BEF_M4_RESULT~' || CHR(10)
        || q'~                   , BEF_M3_RESULT~' || CHR(10)
        || q'~                   , BEF_M2_RESULT~' || CHR(10)
        || q'~                   , BEF_M1_RESULT )~' || CHR(10)
        || q'~         SELECT LK.DIVISION_ID~' || CHR(10)
        || q'~              , LK.COMPANY_ID~' || CHR(10)
        || q'~              , LK.SITE_ID~' || CHR(10)
        || q'~              , LK.PLANT_ID~' || CHR(10)
        || q'~              , LK.FACTORY_ID~' || CHR(10)
        || q'~              , LK.LINE_ID~' || CHR(10)
        || q'~              , LK.ELECTRODE_TYPE~' || CHR(10)
        || q'~              , LK.OPERATION_ID~' || CHR(10)
        || q'~              , LK.LOSS_CODE~' || CHR(10)
        || q'~              , '-'                                        /* ITEM_ID */~' || CHR(10)
        || q'~              , NULL                                       /* LANE_QTY */~' || CHR(10)
        || q'~              , LK.YYYYMMDD~' || CHR(10)
        || q'~              , LK.YYYYMM~' || CHR(10)
        || q'~              , LK.YYYY~' || CHR(10)
        || q'~              , LK.ITEM_VALUE~' || CHR(10)
        || q'~              , 0                                          /* BEF_M6 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M5 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M4 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M3 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M2 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M1 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M6_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M5_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M4_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M3_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M2_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M1_RESULT */~' || CHR(10)
        || q'~           FROM GT_SCP0049_ADD_STD LK~' || CHR(10)
        || q'~~' || CHR(10)
        || q'~         UNION ALL~' || CHR(10)
        || q'~~' || CHR(10)
        || q'~         SELECT LTY.DIVISION_ID~' || CHR(10)
        || q'~              , LTY.COMPANY_ID~' || CHR(10)
        || q'~              , LTY.SITE_ID~' || CHR(10)
        || q'~              , LTY.PLANT_ID~' || CHR(10)
        || q'~              , LTY.FACTORY_ID~' || CHR(10)
        || q'~              , LTY.LINE_ID~' || CHR(10)
        || q'~              , LTY.ELECTRODE_TYPE~' || CHR(10)
        || q'~              , LTY.OPERATION_ID~' || CHR(10)
        || q'~              , LTY.LOSS_CODE~' || CHR(10)
        || q'~              , LTY.ITEM_ID~' || CHR(10)
        || q'~              , LTY.LANE_QTY~' || CHR(10)
        || q'~              , LTY.YYYYMMDD~' || CHR(10)
        || q'~              , LTY.YYYYMM~' || CHR(10)
        || q'~              , LTY.YYYY~' || CHR(10)
        || q'~              , LTY.ITEM_VALUE~' || CHR(10)
        || q'~              , 0                                          /* BEF_M6 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M5 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M4 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M3 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M2 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M1 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M6_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M5_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M4_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M3_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M2_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M1_RESULT */~' || CHR(10)
        || q'~           FROM GT_SCP0049_LTY_RESULT LTY;~' || CHR(10);
    v_rep := q'~         ELSE~' || CHR(10)
        || q'~            NULL;   /* [E20261215-SCP0049LTYRS] 빈 값 조건 N 이면 LTY 표를 LTY_RESULT 로 그대로 복사하던 적재 제거. 아래 데이터 합치기가 LTY 표를 바로 읽음 */~' || CHR(10)
        || q'~         END IF;~' || CHR(10)
        || q'~~' || CHR(10)
        || q'~         /* /////////////////////////////////////////////////////////////////////////////// */~' || CHR(10)
        || q'~         /* 데이터 합치기                                                                   */~' || CHR(10)
        || q'~         /* /////////////////////////////////////////////////////////////////////////////// */~' || CHR(10)
        || q'~         INSERT INTO GT_SCP0049_ALL_NX~' || CHR(10)
        || q'~                   ( DIVISION_ID~' || CHR(10)
        || q'~                   , COMPANY_ID~' || CHR(10)
        || q'~                   , SITE_ID~' || CHR(10)
        || q'~                   , PLANT_ID~' || CHR(10)
        || q'~                   , FACTORY_ID~' || CHR(10)
        || q'~                   , LINE_ID~' || CHR(10)
        || q'~                   , ELECTRODE_TYPE~' || CHR(10)
        || q'~                   , OPERATION_ID~' || CHR(10)
        || q'~                   , LOSS_CODE~' || CHR(10)
        || q'~                   , ITEM_ID~' || CHR(10)
        || q'~                   , LANE_QTY~' || CHR(10)
        || q'~                   , YYYYMMDD~' || CHR(10)
        || q'~                   , YYYYMM~' || CHR(10)
        || q'~                   , YYYY~' || CHR(10)
        || q'~                   , ITEM_VALUE~' || CHR(10)
        || q'~                   , BEF_M6~' || CHR(10)
        || q'~                   , BEF_M5~' || CHR(10)
        || q'~                   , BEF_M4~' || CHR(10)
        || q'~                   , BEF_M3~' || CHR(10)
        || q'~                   , BEF_M2~' || CHR(10)
        || q'~                   , BEF_M1~' || CHR(10)
        || q'~                   , BEF_M6_RESULT~' || CHR(10)
        || q'~                   , BEF_M5_RESULT~' || CHR(10)
        || q'~                   , BEF_M4_RESULT~' || CHR(10)
        || q'~                   , BEF_M3_RESULT~' || CHR(10)
        || q'~                   , BEF_M2_RESULT~' || CHR(10)
        || q'~                   , BEF_M1_RESULT )~' || CHR(10)
        || q'~         SELECT LK.DIVISION_ID~' || CHR(10)
        || q'~              , LK.COMPANY_ID~' || CHR(10)
        || q'~              , LK.SITE_ID~' || CHR(10)
        || q'~              , LK.PLANT_ID~' || CHR(10)
        || q'~              , LK.FACTORY_ID~' || CHR(10)
        || q'~              , LK.LINE_ID~' || CHR(10)
        || q'~              , LK.ELECTRODE_TYPE~' || CHR(10)
        || q'~              , LK.OPERATION_ID~' || CHR(10)
        || q'~              , LK.LOSS_CODE~' || CHR(10)
        || q'~              , '-'                                        /* ITEM_ID */~' || CHR(10)
        || q'~              , NULL                                       /* LANE_QTY */~' || CHR(10)
        || q'~              , LK.YYYYMMDD~' || CHR(10)
        || q'~              , LK.YYYYMM~' || CHR(10)
        || q'~              , LK.YYYY~' || CHR(10)
        || q'~              , LK.ITEM_VALUE~' || CHR(10)
        || q'~              , 0                                          /* BEF_M6 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M5 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M4 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M3 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M2 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M1 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M6_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M5_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M4_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M3_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M2_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M1_RESULT */~' || CHR(10)
        || q'~           FROM GT_SCP0049_ADD_STD LK~' || CHR(10)
        || q'~~' || CHR(10)
        || q'~         UNION ALL~' || CHR(10)
        || q'~~' || CHR(10)
        || q'~         SELECT LTY.DIVISION_ID~' || CHR(10)
        || q'~              , LTY.COMPANY_ID~' || CHR(10)
        || q'~              , LTY.SITE_ID~' || CHR(10)
        || q'~              , LTY.PLANT_ID~' || CHR(10)
        || q'~              , LTY.FACTORY_ID~' || CHR(10)
        || q'~              , LTY.LINE_ID~' || CHR(10)
        || q'~              , LTY.ELECTRODE_TYPE~' || CHR(10)
        || q'~              , LTY.OPERATION_ID~' || CHR(10)
        || q'~              , LTY.LOSS_CODE~' || CHR(10)
        || q'~              , LTY.ITEM_ID~' || CHR(10)
        || q'~              , LTY.LANE_QTY~' || CHR(10)
        || q'~              , LTY.YYYYMMDD~' || CHR(10)
        || q'~              , LTY.YYYYMM~' || CHR(10)
        || q'~              , LTY.YYYY~' || CHR(10)
        || q'~              , LTY.ITEM_VALUE~' || CHR(10)
        || q'~              , 0                                          /* BEF_M6 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M5 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M4 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M3 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M2 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M1 */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M6_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M5_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M4_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M3_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M2_RESULT */~' || CHR(10)
        || q'~              , 0                                          /* BEF_M1_RESULT */~' || CHR(10)
        || q'~           FROM ( SELECT DIVISION_ID, COMPANY_ID, SITE_ID, PLANT_ID, FACTORY_ID, LINE_ID, ELECTRODE_TYPE, OPERATION_ID, LOSS_CODE, ITEM_ID, LANE_QTY, YYYYMMDD, YYYYMM, YYYY, ITEM_VALUE~' || CHR(10)
        || q'~                    FROM GT_SCP0049_LTY_RESULT~' || CHR(10)
        || q'~                   WHERE P_CHECK_EMPTY = 'Y'          /* 빈 값 조건 Y: 걸러 낸 LTY_RESULT */~' || CHR(10)
        || q'~                  UNION ALL~' || CHR(10)
        || q'~                  SELECT DIVISION_ID, COMPANY_ID, SITE_ID, PLANT_ID, FACTORY_ID, LINE_ID, ELECTRODE_TYPE, OPERATION_ID, LOSS_CODE, ITEM_ID, LANE_QTY, YYYYMMDD, YYYYMM, YYYY, ITEM_VALUE~' || CHR(10)
        || q'~                    FROM GT_SCP0049_LTY_NX~' || CHR(10)
        || q'~                   WHERE LNNVL(P_CHECK_EMPTY = 'Y')   /* 빈 값 조건 N, NULL: LTY 표 그대로 [E20261215-SCP0049LTYRS] */~' || CHR(10)
        || q'~                ) LTY;~' || CHR(10);
    v_cnt := cnt(v_src, v_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 LTY 결과 적재, 데이터 합치기 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_src, v_old);
    v_new := SUBSTR(v_src, 1, v_p - 1) || v_rep || SUBSTR(v_src, v_p + LENGTH(v_old));
    IF cnt(v_new, c_mk) <> 2 OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) - LENGTH(v_old) + LENGTH(v_rep) THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 2, 길이). 원문 무변경');
    END IF;
    BEGIN
        v_cnt := 0;
        FOR a IN (SELECT A.SID, S.USERNAME, S.MACHINE, S.PROGRAM, S.STATUS, S.LAST_CALL_ET
                    FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID
                   WHERE A.OWNER = 'SCM_MGR' AND A.OBJECT = 'PKG_SCP0049' AND A.SID <> TO_NUMBER(SYS_CONTEXT('USERENV', 'SID'))
                     AND S.STATUS = 'ACTIVE' AND S.LAST_CALL_ET >= 60) LOOP
            v_cnt := v_cnt + 1;
            DBMS_OUTPUT.PUT_LINE('  60초 넘게 실행 중인 세션 SID ' || a.SID || ' ' || a.USERNAME || ' ' || a.STATUS || ' ' || a.LAST_CALL_ET || '초 · ' || a.MACHINE || ' · ' || a.PROGRAM);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('  사용 세션 확인 못함 ' || SQLERRM || '. 그대로 진행');
        v_cnt := 0;
    END;
    IF v_cnt > 0 THEN
        RAISE_APPLICATION_ERROR(-20016, '중단. PKG_SCP0049 를 60초 넘게 실행 중인 세션 ' || v_cnt || '개. 그 세션이 끝난 뒤 다시 실행. 원문 무변경');
    END IF;
    BEGIN
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_new;
    EXCEPTION WHEN OTHERS THEN
        NULL;   -- 컴파일 오류 동반 생성도 예외로 옴. 아래 STATUS 검사에서 판정하고 원문 복원
    END;
    SELECT STATUS INTO v_st FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0049 컴파일 실패(' || v_st || ', 오류 ' || v_err || '). 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 · 변경 표시 2건 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;

PROMPT ##### END [1/6]
PROMPT
PROMPT ##### [2/6] 1740 패키지 43번 원본 3문장 해시 방향 (1740 패키지 43_PKG_SCP0049_HJS.sql)
-- 43_PKG_SCP0049_HJS (2026-12-15 17:40 · 원본 표 3문장의 해시 표를 작은 기준 표 쪽으로 만들게 바꿈)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 17:24:15) FETCHED=2026-12-15 17:24:47
/* 대상 : P_GET_CAPA 에서 원본 표를 통째로 읽어 연결하는 문장 3곳(사업부 81 기준 클라우드 소요 상위 2, 3, 4위)
 *   1) 'LINE ASSIGN 기준 테이블 생성' GT_SCP0049_STD_ITEM_DATA 적재의 B 집합(라인 배정 원본)
 *   2) Line Priority 월별(LA001) GT_SCP0049_LTY_NX 적재(라인 배정 원본)
 *   3) TACT TIME 월별(LA002, LA999, LA998) GT_SCP0049_LTY_NX 적재(TACT TIME 원본)
 * 변경 전 : 원본 35만~50만 행으로 해시 표를 만든 뒤 기준 표를 맞춰 봄. 클라우드 사업부 81 2회째 1) 0.99초 2) 0.77초 3) 1.23초(1630 회신 90번)
 * 변경 후 : 해시 표를 기준 표(GT_SCP0049_STD 키 544행, GT_SCP0049_STD_ITEM 3,365행, GT_SCP0049_STD_ITEM_TACT 3,365행) 쪽으로 만들고 원본은 한 번 훑으며 맞춰 봄
 *           1) 은 EXISTS 를 중복 제거한 기준 키와의 연결로 바꿈. 결과 행은 같음. 변경 표시 [E20261215-SCP0049HJS] 3곳
 * 사내 결과 : 조건 10개 결과 해시 같음. 시간은 00_README.md
 * 이번 변경 표시 3건이면 SKIP. 바꿀 문장이 곳마다 1곳이 아니면 중단. 컴파일 오류면 원문 복원
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 결과 = DBMS_OUTPUT 의 SKIP / APPLY 줄
 * PKG_SCP0049 를 60초 넘게 실행 중인 세션이 있으면 바꾸지 않고 멈춤(-20016)
 * 되돌리기 = 96_ROLLBACK_HJS.sql
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_old   VARCHAR2(32767);
    v_rep   VARCHAR2(32767);
    v_p     PLS_INTEGER;
    v_cnt   PLS_INTEGER;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    c_mk    CONSTANT VARCHAR2(40) := '[E20261215-SCP0049HJS]';
    FUNCTION cnt(c CLOB, t VARCHAR2) RETURN PLS_INTEGER IS
        n PLS_INTEGER := 0; p PLS_INTEGER := 1;
    BEGIN
        LOOP
            p := DBMS_LOB.INSTR(c, t, p);
            EXIT WHEN NVL(p, 0) = 0;
            n := n + 1; p := p + LENGTH(t);
        END LOOP;
        RETURN n;
    END;
BEGIN
    IF SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') <> 'SCM_MGR' THEN
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || SYS_CONTEXT('USERENV', 'SESSION_USER') || ' / CURRENT_SCHEMA ' || SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') || ' 가 SCM_MGR 아님. 변경 전에 멈춤');
    END IF;
    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);
    FOR r IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, '중단. 클라우드에 PACKAGE BODY PKG_SCP0049 없음. 원문 무변경');
    END IF;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));
    v_cnt := cnt(v_src, c_mk);
    IF v_cnt = 3 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 변경 표시 ' || v_cnt || '건. 이미 반영. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 변경 표시 ' || v_cnt || '건(0 또는 3 기대). 원문 무변경');
    END IF;
    v_new := v_src;
    v_old := q'~           , ( SELECT /*+ NO_MERGE FULL(IB) */ DISTINCT~' || CHR(10)
        || q'~                      IB.COMPANY_ID~' || CHR(10)
        || q'~                    , IB.DIVISION_ID~' || CHR(10)
        || q'~                    , IB.SITE_ID~' || CHR(10)
        || q'~                    , IB.PLANT_ID~' || CHR(10)
        || q'~                    , IB.FACTORY_ID~' || CHR(10)
        || q'~                    , IB.LINE_ID~' || CHR(10)
        || q'~                    , IB.OPERATION_ID~' || CHR(10)
        || q'~                    , IB.ELECTRODE_TYPE~' || CHR(10)
        || q'~                    , IB.ITEM_ID~' || CHR(10)
        || q'~                    , IB.LANE_QTY~' || CHR(10)
        || q'~                    , IB.PRIORITY~' || CHR(10)
        || q'~                 FROM SCM_MST_ITEM_LINE_ASSIGN_SN IB~' || CHR(10)
        || q'~                WHERE EXISTS ( SELECT 1~' || CHR(10)
        || q'~                                 FROM GT_SCP0049_STD IA~' || CHR(10)
        || q'~                                WHERE IA.DIVISION_ID  = IB.DIVISION_ID~' || CHR(10)
        || q'~                                  AND IA.SITE_ID      = IB.SITE_ID~' || CHR(10)
        || q'~                                  AND IA.PLANT_ID     = IB.PLANT_ID~' || CHR(10)
        || q'~                                  AND IA.FACTORY_ID   = IB.FACTORY_ID~' || CHR(10)
        || q'~                                  AND IA.LINE_ID      = IB.LINE_ID~' || CHR(10)
        || q'~                                  AND IA.OPERATION_ID = IB.OPERATION_ID~' || CHR(10)
        || q'~                                  AND UPPER(IA.ELECTRODE_TYPE) = UPPER(IB.ELECTRODE_TYPE) )~' || CHR(10)
        || q'~                  AND IB.MONTH >= V_START_MONTH~' || CHR(10)
        || q'~                  AND SUBSTR(IB.MONTH, 1, 4) <= V_END_YEAR ) B~' || CHR(10);
    v_rep := q'~           , ( SELECT /*+ NO_MERGE LEADING(IA IB) USE_HASH(IB) FULL(IB) */ DISTINCT  /* [E20261215-SCP0049HJS] 해시 표를 기준 키(GT_SCP0049_STD 중복 제거) 쪽으로 만듦. 예전 = 라인 배정 원본 50만 행으로 해시 표를 만들고 EXISTS */~' || CHR(10)
        || q'~                      IB.COMPANY_ID~' || CHR(10)
        || q'~                    , IB.DIVISION_ID~' || CHR(10)
        || q'~                    , IB.SITE_ID~' || CHR(10)
        || q'~                    , IB.PLANT_ID~' || CHR(10)
        || q'~                    , IB.FACTORY_ID~' || CHR(10)
        || q'~                    , IB.LINE_ID~' || CHR(10)
        || q'~                    , IB.OPERATION_ID~' || CHR(10)
        || q'~                    , IB.ELECTRODE_TYPE~' || CHR(10)
        || q'~                    , IB.ITEM_ID~' || CHR(10)
        || q'~                    , IB.LANE_QTY~' || CHR(10)
        || q'~                    , IB.PRIORITY~' || CHR(10)
        || q'~                 FROM ( SELECT DISTINCT~' || CHR(10)
        || q'~                               DIVISION_ID~' || CHR(10)
        || q'~                             , SITE_ID~' || CHR(10)
        || q'~                             , PLANT_ID~' || CHR(10)
        || q'~                             , FACTORY_ID~' || CHR(10)
        || q'~                             , LINE_ID~' || CHR(10)
        || q'~                             , OPERATION_ID~' || CHR(10)
        || q'~                             , UPPER(ELECTRODE_TYPE) AS ELECTRODE_TYPE_U~' || CHR(10)
        || q'~                          FROM GT_SCP0049_STD ) IA~' || CHR(10)
        || q'~                    , SCM_MST_ITEM_LINE_ASSIGN_SN IB~' || CHR(10)
        || q'~                WHERE IA.DIVISION_ID      = IB.DIVISION_ID~' || CHR(10)
        || q'~                  AND IA.SITE_ID          = IB.SITE_ID~' || CHR(10)
        || q'~                  AND IA.PLANT_ID         = IB.PLANT_ID~' || CHR(10)
        || q'~                  AND IA.FACTORY_ID       = IB.FACTORY_ID~' || CHR(10)
        || q'~                  AND IA.LINE_ID          = IB.LINE_ID~' || CHR(10)
        || q'~                  AND IA.OPERATION_ID     = IB.OPERATION_ID~' || CHR(10)
        || q'~                  AND IA.ELECTRODE_TYPE_U = UPPER(IB.ELECTRODE_TYPE)~' || CHR(10)
        || q'~                  AND IB.MONTH >= V_START_MONTH~' || CHR(10)
        || q'~                  AND SUBSTR(IB.MONTH, 1, 4) <= V_END_YEAR ) B~' || CHR(10);
    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 라인 배정 기준 품목 적재 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    v_old := q'~            INSERT INTO GT_SCP0049_LTY_NX  /* 여기부터 */~' || CHR(10)
        || q'~                      ( DIVISION_ID~' || CHR(10)
        || q'~                      , COMPANY_ID~' || CHR(10)
        || q'~                      , SITE_ID~' || CHR(10)
        || q'~                      , PLANT_ID~' || CHR(10)
        || q'~                      , FACTORY_ID~' || CHR(10)
        || q'~                      , LINE_ID~' || CHR(10)
        || q'~                      , ELECTRODE_TYPE~' || CHR(10)
        || q'~                      , OPERATION_ID~' || CHR(10)
        || q'~                      , LOSS_CODE~' || CHR(10)
        || q'~                      , ITEM_ID~' || CHR(10)
        || q'~                      , LANE_QTY~' || CHR(10)
        || q'~                      , YYYYMMDD~' || CHR(10)
        || q'~                      , YYYYMM~' || CHR(10)
        || q'~                      , YYYY~' || CHR(10)
        || q'~                      , ITEM_VALUE )~' || CHR(10)
        || q'~            SELECT LE.DIVISION_ID~' || CHR(10);
    v_rep := q'~            INSERT INTO GT_SCP0049_LTY_NX  /* 여기부터 */~' || CHR(10)
        || q'~                      ( DIVISION_ID~' || CHR(10)
        || q'~                      , COMPANY_ID~' || CHR(10)
        || q'~                      , SITE_ID~' || CHR(10)
        || q'~                      , PLANT_ID~' || CHR(10)
        || q'~                      , FACTORY_ID~' || CHR(10)
        || q'~                      , LINE_ID~' || CHR(10)
        || q'~                      , ELECTRODE_TYPE~' || CHR(10)
        || q'~                      , OPERATION_ID~' || CHR(10)
        || q'~                      , LOSS_CODE~' || CHR(10)
        || q'~                      , ITEM_ID~' || CHR(10)
        || q'~                      , LANE_QTY~' || CHR(10)
        || q'~                      , YYYYMMDD~' || CHR(10)
        || q'~                      , YYYYMM~' || CHR(10)
        || q'~                      , YYYY~' || CHR(10)
        || q'~                      , ITEM_VALUE )~' || CHR(10)
        || q'~            SELECT /*+ LEADING(I LE) USE_HASH(LE) FULL(LE) */ LE.DIVISION_ID  /* [E20261215-SCP0049HJS] 해시 표를 기준 품목(GT_SCP0049_STD_ITEM) 쪽으로 만듦. 예전 = 라인 배정 원본 46만 행으로 해시 표를 만듦 */~' || CHR(10);
    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 Line Priority 월별 적재 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    v_old := q'~              FROM ( SELECT TE.DIVISION_ID~' || CHR(10);
    v_rep := q'~              FROM ( SELECT /*+ NO_MERGE LEADING(I TE LV) USE_HASH(TE LV) FULL(TE) */ TE.DIVISION_ID  /* [E20261215-SCP0049HJS] 해시 표를 기준 품목(GT_SCP0049_STD_ITEM_TACT) 쪽으로 만듦. 예전 = TACT TIME 원본 35만 행으로 해시 표를 만듦 */~' || CHR(10);
    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 TACT TIME 월별 적재 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    IF cnt(v_new, c_mk) <> 3 OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) + 672 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 3, 길이). 원문 무변경');
    END IF;
    BEGIN
        v_cnt := 0;
        FOR a IN (SELECT A.SID, S.USERNAME, S.MACHINE, S.PROGRAM, S.STATUS, S.LAST_CALL_ET
                    FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID
                   WHERE A.OWNER = 'SCM_MGR' AND A.OBJECT = 'PKG_SCP0049' AND A.SID <> TO_NUMBER(SYS_CONTEXT('USERENV', 'SID'))
                     AND S.STATUS = 'ACTIVE' AND S.LAST_CALL_ET >= 60) LOOP
            v_cnt := v_cnt + 1;
            DBMS_OUTPUT.PUT_LINE('  60초 넘게 실행 중인 세션 SID ' || a.SID || ' ' || a.USERNAME || ' ' || a.STATUS || ' ' || a.LAST_CALL_ET || '초 · ' || a.MACHINE || ' · ' || a.PROGRAM);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('  사용 세션 확인 못함 ' || SQLERRM || '. 그대로 진행');
        v_cnt := 0;
    END;
    IF v_cnt > 0 THEN
        RAISE_APPLICATION_ERROR(-20016, '중단. PKG_SCP0049 를 60초 넘게 실행 중인 세션 ' || v_cnt || '개. 그 세션이 끝난 뒤 다시 실행. 원문 무변경');
    END IF;
    BEGIN
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_new;
    EXCEPTION WHEN OTHERS THEN
        NULL;   -- 컴파일 오류 동반 생성도 예외로 옴. 아래 STATUS 검사에서 판정하고 원문 복원
    END;
    SELECT STATUS INTO v_st FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0049 컴파일 실패(' || v_st || ', 오류 ' || v_err || '). 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 · 변경 표시 3건 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;

PROMPT ##### END [2/6]
PROMPT
PROMPT ##### [3/6] 1830 패키지 45번 수율 월별 해시 방향, 담당자 연결 범위 (1830 패키지 45_PKG_SCP0049_LOC3.sql)
-- 45_PKG_SCP0049_LOC3 (2026-12-15 18:30 · 수율 월별 해시 방향, 결과 조회 담당자 연결 범위)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 17:25:04) FETCHED=2026-12-15 18:26:19
/* 대상 : P_GET_CAPA 2곳(사내 로컬 3초 목표 보완)
 *   1) 수율 월별(LA003) GT_SCP0049_LTY_NX 적재: 수율 원본 39만 행으로 해시 표를 만들던 것을 기준 품목(GT_SCP0049_STD_ITEM_YIELD) 쪽으로 만듦
 *   2) 메인 결과 조회(O_RC): 담당자 이름 연결에서 사용자 142,673행 전체 대신 담당자 표(SCM_MASTER_MANAGER_M) USER_ID_1 에 있는 사용자만 연결
 * 결과 행은 같음. 변경 표시 [E20261215-SCP0049LOC3] 2곳. 사내 결과는 00_README.md
 * 이번 변경 표시 2건이면 SKIP. 바꿀 곳이 곳마다 1곳이 아니면 중단. 컴파일 오류면 원문 복원
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 결과 = DBMS_OUTPUT 의 SKIP / APPLY 줄
 * PKG_SCP0049 를 60초 넘게 실행 중인 세션이 있으면 바꾸지 않고 멈춤(-20016)
 * 되돌리기 = 97_ROLLBACK_LOC3.sql
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_old   VARCHAR2(32767);
    v_rep   VARCHAR2(32767);
    v_p     PLS_INTEGER;
    v_cnt   PLS_INTEGER;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    c_mk    CONSTANT VARCHAR2(40) := '[E20261215-SCP0049LOC3]';
    FUNCTION cnt(c CLOB, t VARCHAR2) RETURN PLS_INTEGER IS
        n PLS_INTEGER := 0; p PLS_INTEGER := 1;
    BEGIN
        LOOP
            p := DBMS_LOB.INSTR(c, t, p);
            EXIT WHEN NVL(p, 0) = 0;
            n := n + 1; p := p + LENGTH(t);
        END LOOP;
        RETURN n;
    END;
BEGIN
    IF SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') <> 'SCM_MGR' THEN
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || SYS_CONTEXT('USERENV', 'SESSION_USER') || ' / CURRENT_SCHEMA ' || SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') || ' 가 SCM_MGR 아님. 변경 전에 멈춤');
    END IF;
    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);
    FOR r IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, '중단. 클라우드에 PACKAGE BODY PKG_SCP0049 없음. 원문 무변경');
    END IF;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));
    v_cnt := cnt(v_src, c_mk);
    IF v_cnt = 2 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 변경 표시 ' || v_cnt || '건. 이미 반영. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 변경 표시 ' || v_cnt || '건(0 또는 2 기대). 원문 무변경');
    END IF;
    v_new := v_src;
    v_old := q'~            SELECT YE.DIVISION_ID~' || CHR(10)
        || q'~                 , YE.COMPANY_ID~' || CHR(10)
        || q'~                 , YE.SITE_ID~' || CHR(10)
        || q'~                 , YE.PLANT_ID~' || CHR(10)
        || q'~                 , YE.FACTORY_ID~' || CHR(10)
        || q'~                 , YE.LINE_ID~' || CHR(10)
        || q'~                 , '-'                                     /* ELECTRODE_TYPE */   --I.ELECTRODE_TYPE~' || CHR(10)
        || q'~                 , YE.OPERATION_ID~' || CHR(10)
        || q'~                 , 'LA003'                                 /* LOSS_CODE */~' || CHR(10)
        || q'~                 , YE.ITEM_ID~' || CHR(10)
        || q'~                 , 0                                       /* LANE_QTY */~' || CHR(10)
        || q'~                 , NULL                                    /* YYYYMMDD */~' || CHR(10)
        || q'~                 , YE.MONTH                                /* YYYYMM */~' || CHR(10);
    v_rep := q'~            SELECT /*+ LEADING(I YE) USE_HASH(YE) FULL(YE) */ YE.DIVISION_ID  /* [E20261215-SCP0049LOC3] 수율 원본 해시 표를 기준 품목 쪽으로 만듦 */~' || CHR(10)
        || q'~                 , YE.COMPANY_ID~' || CHR(10)
        || q'~                 , YE.SITE_ID~' || CHR(10)
        || q'~                 , YE.PLANT_ID~' || CHR(10)
        || q'~                 , YE.FACTORY_ID~' || CHR(10)
        || q'~                 , YE.LINE_ID~' || CHR(10)
        || q'~                 , '-'                                     /* ELECTRODE_TYPE */   --I.ELECTRODE_TYPE~' || CHR(10)
        || q'~                 , YE.OPERATION_ID~' || CHR(10)
        || q'~                 , 'LA003'                                 /* LOSS_CODE */~' || CHR(10)
        || q'~                 , YE.ITEM_ID~' || CHR(10)
        || q'~                 , 0                                       /* LANE_QTY */~' || CHR(10)
        || q'~                 , NULL                                    /* YYYYMMDD */~' || CHR(10)
        || q'~                 , YE.MONTH                                /* YYYYMM */~' || CHR(10);
    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 수율 월별 적재 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    v_old := q'~           FROM SCM_MST_SSO_USER_INFO A~' || CHR(10)
        || q'~              , SCM_MST_SSO_DEPT_INFO B~' || CHR(10)
        || q'~          WHERE A.DEPT_ID = B.DEPT_ID~' || CHR(10)
        || q'~       ) C~' || CHR(10);
    v_rep := q'~           FROM SCM_MST_SSO_USER_INFO A~' || CHR(10)
        || q'~              , SCM_MST_SSO_DEPT_INFO B~' || CHR(10)
        || q'~          WHERE A.DEPT_ID = B.DEPT_ID~' || CHR(10)
        || q'~            AND A.USER_ID IN (SELECT M2.USER_ID_1 FROM SCM_MASTER_MANAGER_M_SN M2 WHERE M2.USER_ID_1 IS NOT NULL)   /* [E20261215-SCP0049LOC3] 담당자 표에 있는 사용자만 연결(사용자 142,673행 전체 연결 제거) */~' || CHR(10)
        || q'~       ) C~' || CHR(10);
    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 결과 조회 담당자 연결 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    IF cnt(v_new, c_mk) <> 2 OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) + 286 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 2, 길이). 원문 무변경');
    END IF;
    BEGIN
        v_cnt := 0;
        FOR a IN (SELECT A.SID, S.USERNAME, S.MACHINE, S.PROGRAM, S.STATUS, S.LAST_CALL_ET
                    FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID
                   WHERE A.OWNER = 'SCM_MGR' AND A.OBJECT = 'PKG_SCP0049' AND A.SID <> TO_NUMBER(SYS_CONTEXT('USERENV', 'SID'))
                     AND S.STATUS = 'ACTIVE' AND S.LAST_CALL_ET >= 60) LOOP
            v_cnt := v_cnt + 1;
            DBMS_OUTPUT.PUT_LINE('  60초 넘게 실행 중인 세션 SID ' || a.SID || ' ' || a.USERNAME || ' ' || a.STATUS || ' ' || a.LAST_CALL_ET || '초 · ' || a.MACHINE || ' · ' || a.PROGRAM);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('  사용 세션 확인 못함 ' || SQLERRM || '. 그대로 진행');
        v_cnt := 0;
    END;
    IF v_cnt > 0 THEN
        RAISE_APPLICATION_ERROR(-20016, '중단. PKG_SCP0049 를 60초 넘게 실행 중인 세션 ' || v_cnt || '개. 그 세션이 끝난 뒤 다시 실행. 원문 무변경');
    END IF;
    BEGIN
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_new;
    EXCEPTION WHEN OTHERS THEN
        NULL;   -- 컴파일 오류 동반 생성도 예외로 옴. 아래 STATUS 검사에서 판정하고 원문 복원
    END;
    SELECT STATUS INTO v_st FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0049 컴파일 실패(' || v_st || ', 오류 ' || v_err || '). 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 · 변경 표시 2건 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;

PROMPT ##### END [3/6]
PROMPT
PROMPT ##### [4/6] 1700 패키지 92번 통계 점검(읽기 전용) (1700 패키지 92_STATS_CHECK.sql)
-- UI_속도점검_SCP0049_20261215_1705_STATS (원본 표 3개 통계 상태 점검. 읽기 전용)
-- ==============================================================================================================
-- 목적 : 클라우드 실행 계획 추정 행 수가 실제보다 작은 원본 표 3개(SCM_TACT_TIME_M, SCM_ITEM_LINE_ASSIGN_M, SCM_YIELD_M)의
--        통계 수집 시각, 통계 행 수, 실제 행 수, 오래된 통계 표시, 잠금 여부, 수집 설정을 봄
--   [S0] 표 소유 계정(ALL_TABLES)
--   [S1] 표 통계(NUM_ROWS, BLOCKS, LAST_ANALYZED, STALE_STATS, STATTYPE_LOCKED)와 실제 행 수
--   [S2] 마지막 수집 뒤 변경 건수(ALL_TAB_MODIFICATIONS)
--   [S3] 인덱스 통계(NUM_ROWS, DISTINCT_KEYS, LAST_ANALYZED, STALE_STATS)
--   [S4] 칸 통계 수집 시각 범위와 히스토그램 칸 수
--   [S5] 수집 설정(STALE_PERCENT, ESTIMATE_PERCENT, METHOD_OPT, INCREMENTAL, PUBLISH)
--   [S6] 자동 통계 수집 작업 상태(권한 없으면 '조회 못함')
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일(SCM_MGR). 결과는 DBMS_OUTPUT
-- 결과 : 실행 폴더의 UI_SCP0049_20261215_1705_RESULT.log 에 이어 씀
-- DB 변경 없음 : 조회만 함. 통계 다시 수집 문장은 맨 아래 주석(DBA 판단 뒤 실행)
-- ==============================================================================================================

SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== START UI_SCP0049_20261215_1705_STATS
DECLARE
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_T   T_NAMES := T_NAMES('SCM_TACT_TIME_M', 'SCM_ITEM_LINE_ASSIGN_M', 'SCM_YIELD_M');
    V_CNT NUMBER;
    V_S   VARCHAR2(400);
    V_P   T_NAMES := T_NAMES('STALE_PERCENT', 'ESTIMATE_PERCENT', 'METHOD_OPT', 'INCREMENTAL', 'PUBLISH');
BEGIN
    FOR I IN 1 .. V_T.COUNT LOOP
      FOR O IN (SELECT OWNER FROM ALL_TABLES WHERE TABLE_NAME = V_T(I) ORDER BY OWNER) LOOP
        DBMS_OUTPUT.PUT_LINE('[S0] ' || RPAD(V_T(I), 24) || ' 소유 = ' || O.OWNER);
        BEGIN
            EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || O.OWNER || '.' || V_T(I) INTO V_CNT;
        EXCEPTION WHEN OTHERS THEN V_CNT := NULL;
        END;
        FOR R IN (SELECT NUM_ROWS, BLOCKS, TO_CHAR(LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LA, STALE_STATS, STATTYPE_LOCKED
                    FROM ALL_TAB_STATISTICS
                   WHERE OWNER = O.OWNER AND TABLE_NAME = V_T(I) AND OBJECT_TYPE = 'TABLE') LOOP
            DBMS_OUTPUT.PUT_LINE('[S1] ' || RPAD(V_T(I), 24) || ' 통계행 = ' || NVL(TO_CHAR(R.NUM_ROWS), '없음') || ' , 실제행 = ' || NVL(TO_CHAR(V_CNT), '조회 못함')
                                 || ' , BLOCKS = ' || R.BLOCKS || ' , 수집 = ' || NVL(R.LA, '없음') || ' , 오래됨 = ' || NVL(R.STALE_STATS, '-')
                                 || ' , 잠금 = ' || NVL(R.STATTYPE_LOCKED, '없음'));
        END LOOP;
        FOR R IN (SELECT INSERTS, UPDATES, DELETES, TRUNCATED, TO_CHAR(TIMESTAMP, 'YYYY-MM-DD HH24:MI') AS TS
                    FROM ALL_TAB_MODIFICATIONS
                   WHERE TABLE_OWNER = O.OWNER AND TABLE_NAME = V_T(I) AND PARTITION_NAME IS NULL) LOOP
            DBMS_OUTPUT.PUT_LINE('[S2] ' || RPAD(V_T(I), 24) || ' 수집 뒤 INSERT = ' || R.INSERTS || ' , UPDATE = ' || R.UPDATES
                                 || ' , DELETE = ' || R.DELETES || ' , TRUNCATE = ' || R.TRUNCATED || ' , 기록 = ' || R.TS);
        END LOOP;
        FOR R IN (SELECT INDEX_NAME, NUM_ROWS, DISTINCT_KEYS, TO_CHAR(LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LA, STALE_STATS
                    FROM ALL_IND_STATISTICS
                   WHERE TABLE_OWNER = O.OWNER AND TABLE_NAME = V_T(I) AND OBJECT_TYPE = 'INDEX'
                   ORDER BY INDEX_NAME) LOOP
            DBMS_OUTPUT.PUT_LINE('[S3] ' || RPAD(V_T(I), 24) || ' ' || RPAD(R.INDEX_NAME, 30) || ' 통계행 = ' || NVL(TO_CHAR(R.NUM_ROWS), '없음')
                                 || ' , 키 = ' || R.DISTINCT_KEYS || ' , 수집 = ' || NVL(R.LA, '없음') || ' , 오래됨 = ' || NVL(R.STALE_STATS, '-'));
        END LOOP;
        FOR R IN (SELECT COUNT(*) AS N, SUM(CASE WHEN HISTOGRAM <> 'NONE' THEN 1 ELSE 0 END) AS H, SUM(CASE WHEN LAST_ANALYZED IS NULL THEN 1 ELSE 0 END) AS NN,
                         TO_CHAR(MIN(LAST_ANALYZED), 'YYYY-MM-DD HH24:MI') AS MN, TO_CHAR(MAX(LAST_ANALYZED), 'YYYY-MM-DD HH24:MI') AS MX
                    FROM ALL_TAB_COL_STATISTICS
                   WHERE OWNER = O.OWNER AND TABLE_NAME = V_T(I)) LOOP
            DBMS_OUTPUT.PUT_LINE('[S4] ' || RPAD(V_T(I), 24) || ' 통계 있는 칸 = ' || R.N || ' , 히스토그램 칸 = ' || R.H || ' , 수집 시각 없는 칸 = ' || R.NN
                                 || ' , 칸 수집 ' || NVL(R.MN, '없음') || ' ~ ' || NVL(R.MX, '없음'));
        END LOOP;
        FOR J IN 1 .. V_P.COUNT LOOP
            BEGIN
                V_S := DBMS_STATS.GET_PREFS(V_P(J), O.OWNER, V_T(I));
            EXCEPTION WHEN OTHERS THEN V_S := '조회 못함 ' || SQLCODE;
            END;
            DBMS_OUTPUT.PUT_LINE('[S5] ' || RPAD(V_T(I), 24) || ' ' || RPAD(V_P(J), 18) || ' = ' || V_S);
        END LOOP;
      END LOOP;
    END LOOP;
    BEGIN
        FOR R IN (SELECT CLIENT_NAME, STATUS FROM DBA_AUTOTASK_CLIENT WHERE CLIENT_NAME LIKE 'auto optimizer%') LOOP
            DBMS_OUTPUT.PUT_LINE('[S6] ' || R.CLIENT_NAME || ' = ' || R.STATUS);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[S6] 자동 통계 수집 작업 조회 못함 ' || SQLCODE);
    END;
END;
/
PROMPT ===== END UI_SCP0049_20261215_1705_STATS
/*
-- 통계 다시 수집(DBA 판단 뒤 실행. 이 파일 F5 로는 실행되지 않음)
BEGIN
    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => '<S0 소유 계정>', TABNAME => 'SCM_TACT_TIME_M', CASCADE => TRUE, NO_INVALIDATE => FALSE);
    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => '<S0 소유 계정>', TABNAME => 'SCM_ITEM_LINE_ASSIGN_M', CASCADE => TRUE, NO_INVALIDATE => FALSE);
    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => '<S0 소유 계정>', TABNAME => 'SCM_YIELD_M', CASCADE => TRUE, NO_INVALIDATE => FALSE);
END;
/
*/

PROMPT ##### END [4/6]
PROMPT
PROMPT ##### [5/6] 1830 패키지 90번 사업부 81 상세(읽기 전용, 임시 표만 씀) (1830 패키지 90_VERIFY_81_DETAIL.sql)
-- UI_속도점검_SCP0049_20261215_1830_13차 (사업부 81 상세 구간 진단. 8차와 같은 항목 + 원본 표 해시 연결 방향 변경 표시 건수)
-- ==============================================================================================================
-- 목적 : SCP0049 메인 조회(PKG_SCP0049.P_GET_CAPA) 병목 구간 진단. 읽기 전용
--   [H1] PKG_SCP0049 상태, 변경 표시 건수(DS2 1, ITEMPK 5 = 1600 패키지 40번 뒤, TACT1 2 = 1630 패키지 41번 뒤, LTYRS 2 = 1700 패키지 42번 뒤, HJS 3 = 1740 패키지 43번 뒤, LOC3 2 = 1830 패키지 45번 뒤), _NX 표 사용 줄 수, 임시 표 인덱스 목록
--   [H2] 최근 3시간 화면 조회 기록(사업부, DB 호출 시간)
--   [H7] DB 설정, CPU 수, 지금 서버 부하
--   [A1] 실제 화면 호출마다 구간별 소요(대기 이름 또는 CPU @ PKG 줄). 세션 표본 기록(ASH)
--   [D81A][D81B] 사업부 81 묶음 A 2번 실행(1회째, 2회째). PKG 줄 순서 문장별 소요와 누적, SQL 밖 처리 시간, 오래 걸린 문장 6개 실행 계획 단계별 시간
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일(SCM_MGR). 결과는 전부 DBMS_OUTPUT
-- 결과 : 실행 폴더의 UI_SCP0049_20261215_1830_RESULT.log 파일 1개를 회신
-- DB 변경 없음 : 프로시저 COMMIT 막기 + 사례마다 ROLLBACK
-- 화면 조회 직후(3시간 안)에 실행. [A1] 은 그 시간 화면 호출을 읽음
-- ==============================================================================================================

SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
SET EXITCOMMIT OFF
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== START UI_SCP0049_20261215_1830

PROMPT
PROMPT ===== [H0] 스키마 고정, COMMIT 막기, 행 단위 실행 통계 켬
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
ALTER SESSION DISABLE COMMIT IN PROCEDURE;
ALTER SESSION SET STATISTICS_LEVEL = ALL;
PROMPT ===== END [H0]


PROMPT
PROMPT ===== [H1] 클라우드 PKG_SCP0049 상태와 이번 변경 표시
DECLARE
    V_CNT NUMBER;
BEGIN
    FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
                FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE) LOOP
        DBMS_OUTPUT.PUT_LINE('[H1] ' || RPAD(R.OBJECT_TYPE, 14) || ' ' || R.STATUS || ' LAST_DDL = ' || R.LAST_DDL);
    END LOOP;
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049ITEMJOIN]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049ITEMJOIN] 건수 = ' || V_CNT || ' (1600 패키지 40번 전 3, 뒤 0)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049ITEMPK]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049ITEMPK] 건수 = ' || V_CNT || ' (1600 패키지 40번 뒤 5)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049TACT1]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049TACT1] 건수 = ' || V_CNT || ' (1630 패키지 41번 뒤 2)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049LTYRS]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049LTYRS] 건수 = ' || V_CNT || ' (1700 패키지 42번 전 0, 뒤 2)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049HJS]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049HJS] 건수 = ' || V_CNT || ' (1740 패키지 43번 전 0, 뒤 3)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049LOC3]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049LOC3] 건수 = ' || V_CNT || ' (1830 패키지 45번 전 0, 뒤 2)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND REGEXP_LIKE(TEXT, 'GT_SCP0049_(ALL|LTY)_NX', 'i');
    DBMS_OUTPUT.PUT_LINE('[H1] 인덱스 없는 _NX 표를 쓰는 PKG 줄 수 = ' || V_CNT || ' (1530 패키지 40번 뒤 72)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049DS2]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049DS2] 건수 = ' || V_CNT || ' (1 기대)');
    V_CNT := 0;
    FOR R IN (SELECT I.TABLE_NAME, I.INDEX_NAME FROM ALL_INDEXES I WHERE I.TABLE_OWNER = 'SCM_MGR' AND I.TABLE_NAME LIKE 'GT\_SCP0049%' ESCAPE '\' ORDER BY 1, 2) LOOP
        V_CNT := V_CNT + 1;
        DBMS_OUTPUT.PUT_LINE('[H1] 임시 표 인덱스 ' || R.TABLE_NAME || ' ' || R.INDEX_NAME);
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[H1] 임시 표 GT_SCP0049* 인덱스 수 = ' || V_CNT || ' (원래 표 2개는 남아도 됨)');
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H1] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [H1]

PROMPT
PROMPT ===== [H2] 최근 3시간 화면 조회 기록(DB 호출 시간). [A1] 호출 시각과 맞춰 사업부를 봄
-- SCM_COM_SQL_LOG 는 최근 300,000행 안에서만 찾음(LOG_SEQ 범위)
DECLARE
    V_DDL  DATE;
    V_MAX  NUMBER;
    V_N    NUMBER := 0;
BEGIN
    V_DDL := SYSDATE - 3 / 24;
    DBMS_OUTPUT.PUT_LINE('[H2] 기준 시각 = ' || TO_CHAR(V_DDL, 'YYYY-MM-DD HH24:MI:SS'));
    SELECT MAX(LOG_SEQ) INTO V_MAX FROM SCM_COM_SQL_LOG;
    FOR R IN (SELECT L.LOG_SEQ, TO_CHAR(L.EXECUTE_TIME, 'MM-DD HH24:MI:SS') AS T, L.ELAPSED_MS, L.RESULT_COUNT, L.CREATED_BY
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 2) AS P_FROM
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 3) AS P_TO
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 4) AS P_DIV
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 5) AS P_GRP
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 14) AS P_BUCKET
                   , DBMS_LOB.SUBSTR(L.EXCEPTION, 120, 1) AS EXC
                FROM SCM_COM_SQL_LOG L
               WHERE L.LOG_SEQ > V_MAX - 300000
                 AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                 AND L.EXECUTE_TIME >= CAST(V_DDL AS TIMESTAMP)
                 AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%PKG\_SCP0049.P\_GET\_CAPA%' ESCAPE '\'
               ORDER BY L.LOG_SEQ DESC
               FETCH FIRST 60 ROWS ONLY) LOOP
        V_N := V_N + 1;
        DBMS_OUTPUT.PUT_LINE('[H2] SQL_LOG ' || R.LOG_SEQ || ' ' || R.T || ' DB_MS = ' || R.ELAPSED_MS || ' ROWS = ' || R.RESULT_COUNT
                             || ' DIV = ' || R.P_DIV || ' GRP = ' || R.P_GRP || ' ' || R.P_FROM || '~' || R.P_TO || ' BUCKET = ' || R.P_BUCKET
                             || ' USER = ' || R.CREATED_BY || CASE WHEN R.EXC IS NOT NULL THEN ' EXC = ' || R.EXC END);
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[H2] SQL_LOG 건수 = ' || V_N);
    FOR R IN (SELECT P_DIV, P_GRP, COUNT(*) AS CNT, MIN(ELAPSED_MS) AS MN, ROUND(AVG(ELAPSED_MS)) AS AV, MAX(ELAPSED_MS) AS MX
                FROM (SELECT L.ELAPSED_MS
                           , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 4) AS P_DIV
                           , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 5) AS P_GRP
                        FROM SCM_COM_SQL_LOG L
                       WHERE L.LOG_SEQ > V_MAX - 300000
                         AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                         AND L.EXECUTE_TIME >= CAST(V_DDL AS TIMESTAMP)
                         AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%PKG\_SCP0049.P\_GET\_CAPA%' ESCAPE '\')
               GROUP BY P_DIV, P_GRP ORDER BY P_DIV, P_GRP) LOOP
        DBMS_OUTPUT.PUT_LINE('[H2] 사업부별 DIV = ' || R.P_DIV || ' GRP = ' || R.P_GRP || ' 건수 = ' || R.CNT || ' DB_MS 최소 ' || R.MN || ' 평균 ' || R.AV || ' 최대 ' || R.MX);
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H2] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [H2]

PROMPT
PROMPT ===== [H7] DB 설정, CPU 수, 지금 부하
DECLARE
    V_TXT VARCHAR2(400 CHAR);
    V_RC  SYS_REFCURSOR;
    PROCEDURE P(Q VARCHAR2, T VARCHAR2) IS
    BEGIN
        OPEN V_RC FOR Q;
        LOOP FETCH V_RC INTO V_TXT; EXIT WHEN V_RC%NOTFOUND; DBMS_OUTPUT.PUT_LINE('[H7] ' || T || ' ' || V_TXT); END LOOP;
        CLOSE V_RC;
    EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H7] ' || T || ' 조회 못함 ' || SQLERRM);
    END;
BEGIN
    P(q'[SELECT RPAD(NAME, 34) || ' = ' || VALUE FROM V$PARAMETER
          WHERE NAME IN ('optimizer_dynamic_sampling', 'temp_undo_enabled', 'optimizer_features_enable', 'compatible', 'cpu_count',
                         'parallel_degree_policy', 'pga_aggregate_target', 'cluster_database', 'resource_manager_plan') ORDER BY NAME]', '설정');
    P(q'[SELECT RPAD(STAT_NAME, 34) || ' = ' || VALUE FROM V$OSSTAT WHERE STAT_NAME IN ('NUM_CPUS', 'NUM_CPU_CORES', 'LOAD') ORDER BY STAT_NAME]', '서버');
    P(q'[SELECT 'INST ' || INST_ID || ' ' || RPAD(METRIC_NAME, 34) || ' = ' || ROUND(VALUE, 1) || ' ' || METRIC_UNIT FROM GV$SYSMETRIC
          WHERE GROUP_ID = 2 AND METRIC_NAME IN ('Host CPU Utilization (%)', 'Average Active Sessions', 'CPU Usage Per Sec', 'Database CPU Time Ratio')
          ORDER BY INST_ID, METRIC_NAME]', '지금 부하(최근 1분)');
    P(q'[SELECT 'INST ' || INST_ID || ' 활성 세션 ' || COUNT(*) FROM GV$SESSION WHERE STATUS = 'ACTIVE' AND TYPE = 'USER' GROUP BY INST_ID ORDER BY INST_ID]', '지금 부하');
    P(q'[SELECT 'INST ' || INST_ID || ' 소비자 그룹 ' || NVL(RESOURCE_CONSUMER_GROUP, '-') FROM GV$SESSION WHERE SID = SYS_CONTEXT('USERENV', 'SID') AND INST_ID = SYS_CONTEXT('USERENV', 'INSTANCE')]', '이 세션');
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H7] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [H7]

PROMPT
PROMPT ===== [A1] 실제 화면 호출의 구간별 소요(세션 표본 기록 ASH). 최근 3시간 V$ 1표본 = 활성 1초, 없으면 최근 24시간 DBA_HIST 1표본 = 10초
-- 구간 = 대기 이름(CPU 포함) @ PKG줄(SQL_ID). PL/SQL = SQL 밖 PKG 처리. 같은 세션 표본 간격이 5초(DBA_HIST 25초) 넘으면 다른 호출
DECLARE
    TYPE T_TS IS TABLE OF TIMESTAMP;
    TYPE T_NB IS TABLE OF NUMBER;
    TYPE T_VC IS TABLE OF VARCHAR2(200);
    TYPE T_CNT IS TABLE OF NUMBER INDEX BY VARCHAR2(200);
    TYPE T_LN IS TABLE OF VARCHAR2(30) INDEX BY VARCHAR2(13);
    A_TS T_TS; A_INST T_NB; A_SID T_NB; A_SER T_NB; A_SQL T_VC; A_EVT T_VC; A_SUB T_NB; A_MOD T_VC;
    M_LN  T_LN;
    C_ALL T_CNT;
    C_ONE T_CNT;
    V_OIDS VARCHAR2(200);
    V_SUBID NUMBER;
    V_SRC VARCHAR2(60);
    V_W NUMBER; V_GAP NUMBER; V_HR NUMBER;
    V_ST TIMESTAMP; V_EN TIMESTAMP; V_SMP NUMBER; V_CAPA BOOLEAN; V_MOD VARCHAR2(200); V_SESS VARCHAR2(60);
    V_TOT NUMBER := 0; V_CALLS PLS_INTEGER := 0; V_CAPAN PLS_INTEGER := 0;
    TYPE T_OUT IS TABLE OF VARCHAR2(4000) INDEX BY PLS_INTEGER;
    O_TXT T_OUT; O_TOP T_OUT; O_KEY T_TS := T_TS();
    V_K VARCHAR2(200);
    V_SQLID VARCHAR2(13);
    V_TMPS VARCHAR2(4000); V_TMPT TIMESTAMP;
    FUNCTION TOPN(P IN T_CNT, N PLS_INTEGER, W NUMBER, TOT NUMBER) RETURN VARCHAR2 IS
        X T_CNT := P; R VARCHAR2(4000); K VARCHAR2(200); BK VARCHAR2(200); BV NUMBER;
    BEGIN
        FOR I IN 1 .. N LOOP
            BK := NULL; BV := -1; K := X.FIRST;
            WHILE K IS NOT NULL LOOP
                IF X(K) > BV THEN BV := X(K); BK := K; END IF;
                K := X.NEXT(K);
            END LOOP;
            EXIT WHEN BK IS NULL;
            R := R || CASE WHEN R IS NOT NULL THEN CHR(10) END || '[A1]     ' || LPAD(BV * W, 5) || '초 ' || LPAD(ROUND(BV * 100 / NULLIF(TOT, 0)), 3) || '% ' || BK;
            X.DELETE(BK);
        END LOOP;
        RETURN R;
    END;
    PROCEDURE CLOSE_CALL IS
    BEGIN
        IF V_SMP IS NULL OR V_SMP = 0 THEN RETURN; END IF;
        V_CALLS := V_CALLS + 1;
        IF V_CAPA THEN
            V_CAPAN := V_CAPAN + 1;
            V_K := C_ONE.FIRST;
            WHILE V_K IS NOT NULL LOOP
                C_ALL(V_K) := CASE WHEN C_ALL.EXISTS(V_K) THEN C_ALL(V_K) ELSE 0 END + C_ONE(V_K);
                V_K := C_ONE.NEXT(V_K);
            END LOOP;
            V_TOT := V_TOT + V_SMP;
        END IF;
        O_KEY.EXTEND; O_KEY(O_KEY.COUNT) := V_ST;
        O_TXT(O_KEY.COUNT) := '[A1] 호출 시작 ' || TO_CHAR(V_ST, 'MM-DD HH24:MI:SS') || ' 끝 ' || TO_CHAR(V_EN, 'HH24:MI:SS')
            || ' 길이 ' || ROUND(EXTRACT(MINUTE FROM (V_EN - V_ST)) * 60 + EXTRACT(SECOND FROM (V_EN - V_ST)) + V_W) || '초 활성 ' || (V_SMP * V_W) || '초'
            || ' 세션 ' || V_SESS || ' 구분 ' || CASE WHEN V_CAPA THEN 'P_GET_CAPA' ELSE '다른 PKG_SCP0049 호출' END || ' 모듈 ' || V_MOD;
        O_TOP(O_KEY.COUNT) := TOPN(C_ONE, 6, V_W, V_SMP);
    END;
BEGIN
    SELECT LISTAGG(OBJECT_ID, ',') WITHIN GROUP (ORDER BY OBJECT_ID) INTO V_OIDS FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049';
    SELECT MIN(SUBPROGRAM_ID) INTO V_SUBID FROM ALL_PROCEDURES WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND PROCEDURE_NAME = 'P_GET_CAPA';
    DBMS_OUTPUT.PUT_LINE('[A1] PKG_SCP0049 OBJECT_ID = ' || V_OIDS || ' P_GET_CAPA SUBPROGRAM_ID = ' || V_SUBID);
    BEGIN
        EXECUTE IMMEDIATE 'SELECT SQL_ID, MAX(PROGRAM_LINE#) FROM GV$SQL WHERE PROGRAM_ID IN (' || V_OIDS || ') GROUP BY SQL_ID' BULK COLLECT INTO A_SQL, A_SID;
        FOR I IN 1 .. A_SQL.COUNT LOOP M_LN(A_SQL(I)) := 'PKG줄 ' || A_SID(I); END LOOP;
    EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[A1] PKG 문장 줄 조회 못함 ' || SQLERRM);
    END;
    FOR SRC IN 1 .. 2 LOOP
        IF SRC = 1 THEN V_SRC := 'GV$ACTIVE_SESSION_HISTORY'; V_W := 1; V_GAP := 5; V_HR := 3;
        ELSE V_SRC := 'DBA_HIST_ACTIVE_SESS_HISTORY'; V_W := 10; V_GAP := 25; V_HR := 24; END IF;
        BEGIN
            EXECUTE IMMEDIATE 'SELECT CAST(H.SAMPLE_TIME AS TIMESTAMP), ' || CASE WHEN SRC = 1 THEN 'H.INST_ID' ELSE 'H.INSTANCE_NUMBER' END
                || ', H.SESSION_ID, H.SESSION_SERIAL#, H.SQL_ID'
                || ', CASE WHEN H.SESSION_STATE = ''ON CPU'' THEN ''CPU'' ELSE SUBSTR(H.EVENT, 1, 60) END'
                || ', NVL(H.PLSQL_ENTRY_SUBPROGRAM_ID, -1), SUBSTR(NVL(H.MODULE, ''-''), 1, 60)'
                || ' FROM ' || V_SRC || ' H WHERE H.SAMPLE_TIME > SYSTIMESTAMP - NUMTODSINTERVAL(' || V_HR || ', ''HOUR'')'
                || ' AND (H.PLSQL_ENTRY_OBJECT_ID IN (' || V_OIDS || ') OR H.SQL_ID IN (SELECT SQL_ID FROM GV$SQL WHERE PROGRAM_ID IN (' || V_OIDS || ')))'
                || ' ORDER BY 2, 3, 4, 1'
              BULK COLLECT INTO A_TS, A_INST, A_SID, A_SER, A_SQL, A_EVT, A_SUB, A_MOD;
        EXCEPTION WHEN OTHERS THEN
            DBMS_OUTPUT.PUT_LINE('[A1] ' || V_SRC || ' 조회 못함 ' || SQLERRM);
            A_TS := T_TS();
        END;
        DBMS_OUTPUT.PUT_LINE('[A1] 자료 ' || V_SRC || ' 최근 ' || V_HR || '시간 표본 ' || A_TS.COUNT || '개');
        EXIT WHEN A_TS.COUNT > 0;
    END LOOP;
    FOR I IN 1 .. A_TS.COUNT LOOP
        IF I = 1 OR A_INST(I) <> A_INST(I - 1) OR A_SID(I) <> A_SID(I - 1) OR A_SER(I) <> A_SER(I - 1)
           OR A_TS(I) - A_TS(I - 1) > NUMTODSINTERVAL(V_GAP, 'SECOND') THEN
            CLOSE_CALL;
            C_ONE.DELETE; V_SMP := 0; V_ST := A_TS(I); V_CAPA := FALSE; V_MOD := A_MOD(I);
            V_SESS := A_INST(I) || ':' || A_SID(I) || ',' || A_SER(I);
        END IF;
        V_EN := A_TS(I); V_SMP := V_SMP + 1;
        IF A_SUB(I) = V_SUBID THEN V_CAPA := TRUE; END IF;
        V_SQLID := A_SQL(I);
        V_K := A_EVT(I) || ' @ ' || CASE WHEN V_SQLID IS NULL THEN 'PL/SQL'
                                         WHEN M_LN.EXISTS(V_SQLID) THEN M_LN(V_SQLID) || ' (' || V_SQLID || ')'
                                         ELSE 'SQL ' || V_SQLID END;
        C_ONE(V_K) := CASE WHEN C_ONE.EXISTS(V_K) THEN C_ONE(V_K) ELSE 0 END + 1;
    END LOOP;
    CLOSE_CALL;
    /* 최근 호출부터 */
    FOR I IN 1 .. O_KEY.COUNT LOOP
        FOR J IN I + 1 .. O_KEY.COUNT LOOP
            IF O_KEY(J) > O_KEY(I) THEN
                V_TMPT := O_KEY(I); O_KEY(I) := O_KEY(J); O_KEY(J) := V_TMPT;
                V_TMPS := O_TXT(I); O_TXT(I) := O_TXT(J); O_TXT(J) := V_TMPS;
                V_TMPS := O_TOP(I); O_TOP(I) := O_TOP(J); O_TOP(J) := V_TMPS;
            END IF;
        END LOOP;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[A1] 찾은 호출 ' || V_CALLS || '건, P_GET_CAPA ' || V_CAPAN || '건 (최근 30건 출력)');
    FOR I IN 1 .. LEAST(O_KEY.COUNT, 30) LOOP
        DBMS_OUTPUT.PUT_LINE(O_TXT(I));
        DBMS_OUTPUT.PUT_LINE(O_TOP(I));
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[A1] ===== P_GET_CAPA 호출 ' || V_CAPAN || '건 합계 활성 ' || (V_TOT * V_W) || '초 구간별 상위 20');
    DBMS_OUTPUT.PUT_LINE(TOPN(C_ALL, 20, V_W, V_TOT));
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[A1] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
END;
/
PROMPT ===== END [A1]


PROMPT
PROMPT ===== [D81A] 사업부 81 묶음 A 1회째 실행: PKG 줄 순서 문장별 소요, 누적, SQL 밖 처리 시간, 세션 대기, 세션 통계
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    B_ELA T_NUM; B_EXE T_NUM; B_GET T_NUM; B_ROW T_NUM; B_CPU T_NUM; B_IO T_NUM; B_CL T_NUM; B_CC T_NUM; B_RD T_NUM;
    TYPE T_REC IS RECORD (K VARCHAR2(40), SQL_ID VARCHAR2(13), CHILD NUMBER, LINE NUMBER, D_ELA NUMBER, D_EXE NUMBER, D_GET NUMBER, D_ROW NUMBER
                        , D_CPU NUMBER, D_IO NUMBER, D_CL NUMBER, D_CC NUMBER, D_RD NUMBER, TXT VARCHAR2(400 CHAR));
    TYPE T_TAB IS TABLE OF T_REC INDEX BY PLS_INTEGER;
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    TYPE T_NT IS TABLE OF NUMBER;
    V_T      T_TAB;
    V_TMP    T_REC;
    V_OID    NUMBER;
    V_24     SYS_REFCURSOR;
    V_25     SYS_REFCURSOR;
    V_26     SYS_REFCURSOR;
    V_27     SYS_REFCURSOR;
    V_CUR    INTEGER;
    V_COLS   INTEGER;
    V_DESC   DBMS_SQL.DESC_TAB2;
    V_ROWS   NUMBER;
    V_CNT    NUMBER;
    V_T0     NUMBER;
    V_T1     NUMBER;
    V_T2     NUMBER;
    V_N      PLS_INTEGER := 0;
    V_SUM    NUMBER;
    V_ACC    NUMBER;
    TYPE T_DONE IS TABLE OF PLS_INTEGER INDEX BY PLS_INTEGER;
    V_DONE   T_DONE;
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_W1 T_NT; E_N2 T_VC; E_V2 T_NT; E_W2 T_NT;
    M_S  T_NUM; M_E T_NUM; M_W T_NUM;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT     T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_ALL_NX', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_NX', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
    C_STAT CONSTANT VARCHAR2(2000) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN ('
        || '''session logical reads'', ''db block changes'', ''redo size'', ''undo change vector size'', ''physical reads'', ''physical writes direct temporary tablespace'', '
        || '''CPU used by this session'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''gc cr blocks received'', ''gc current blocks received'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    CURSOR C_SQL IS
        SELECT S.SQL_ID || ':' || S.CHILD_NUMBER AS K, S.SQL_ID, S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.EXECUTIONS, S.BUFFER_GETS, S.ROWS_PROCESSED
             , S.CPU_TIME, S.USER_IO_WAIT_TIME, S.CLUSTER_WAIT_TIME, S.CONCURRENCY_WAIT_TIME, S.DISK_READS
             , SUBSTR(REPLACE(REPLACE(S.SQL_TEXT, CHR(10), ' '), CHR(13), ' '), 1, 90) AS TXT
          FROM V$SQL S
         WHERE S.PARSING_SCHEMA_NAME = 'SCM_MGR'
           AND (S.PROGRAM_ID = V_OID OR S.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\')
           AND S.SQL_TEXT NOT LIKE '%V$SQL%'
           AND S.SQL_TEXT NOT LIKE 'DECLARE%';
    FUNCTION SEC(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0) / 1000000, 'FM99990.00'), 7); END;
BEGIN
    SELECT OBJECT_ID INTO V_OID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    FOR S IN C_SQL LOOP
        B_ELA(S.K) := S.ELAPSED_TIME; B_EXE(S.K) := S.EXECUTIONS; B_GET(S.K) := S.BUFFER_GETS; B_ROW(S.K) := S.ROWS_PROCESSED;
        B_CPU(S.K) := S.CPU_TIME; B_IO(S.K) := S.USER_IO_WAIT_TIME; B_CL(S.K) := S.CLUSTER_WAIT_TIME; B_CC(S.K) := S.CONCURRENCY_WAIT_TIME; B_RD(S.K) := S.DISK_READS;
    END LOOP;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] 세션 통계 조회 못함 ' || SQLERRM); END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1, E_W1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] 세션 대기 조회 못함 ' || SQLERRM); END;
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202712'
      , P_DIVISION_ID => '81'
      , P_GROUP => 'A'
      , P_PLANT_ID => 'ALL'
      , P_FACTORY_ID => 'ALL'
      , P_VERSION_ID => 'Current'
      , P_LINE_ID => 'ALL'
      , P_OPERATION_ID => 'ALL'
      , P_MODEL_ID => 'ALL'
      , P_ITEM_ID => 'ALL'
      , P_NICK_NAME => 'ALL'
      , P_BUCKET => 'M'
      , P_CHECK_LOSS => 'N'
      , P_CHECK_LINE => 'Y'
      , P_CHECK_TACT => 'Y'
      , P_CHECK_YIELD => 'Y'
      , P_CHECK_EMPTY => 'N'
      , P_USER_ID => NULL
      , P_USER_AUTH => 'ADMIN'
      , P_SEARCH_TYPE => 'CAPA'
      , P_DEBUG_MODE => 'F'
      , O_RC => V_24
      , O_RC2 => V_25
      , O_RC3 => V_26
      , O_RESULT_CURSOR => V_27
    );
    V_T1 := DBMS_UTILITY.GET_TIME;
    V_ROWS := 0;
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP
        V_ROWS := V_ROWS + 1;
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T2 := DBMS_UTILITY.GET_TIME;
    BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2, E_W2; EXCEPTION WHEN OTHERS THEN NULL; END;
    DBMS_OUTPUT.PUT_LINE('[D81A] 사업부 81 묶음 A O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[D81A] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[D81A] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        BEGIN
            EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
            DBMS_OUTPUT.PUT_LINE('[D81A] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
        EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] ' || RPAD(V_GT(I), 28) || ' 없음');
        END;
    END LOOP;
    /* 세션 통계 차이 */
    IF S_N1 IS NOT NULL AND S_N2 IS NOT NULL THEN
        FOR I IN 1 .. S_N1.COUNT LOOP M_S(S_N1(I)) := S_V1(I); END LOOP;
        FOR I IN 1 .. S_N2.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('[D81A] 세션통계 ' || RPAD(S_N2(I), 46) || ' = ' || (S_V2(I) - CASE WHEN M_S.EXISTS(S_N2(I)) THEN M_S(S_N2(I)) ELSE 0 END));
        END LOOP;
    END IF;
    /* 세션 대기 차이(0.05초 이상) */
    IF E_N1 IS NOT NULL AND E_N2 IS NOT NULL THEN
        FOR I IN 1 .. E_N1.COUNT LOOP M_E(E_N1(I)) := E_V1(I); M_W(E_N1(I)) := E_W1(I); END LOOP;
        FOR I IN 1 .. E_N2.COUNT LOOP
            IF E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                DBMS_OUTPUT.PUT_LINE('[D81A] 세션대기 ' || RPAD(E_N2(I), 46) || ' 초 = ' || SEC(E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END)
                                     || ' 횟수 = ' || (E_W2(I) - CASE WHEN M_W.EXISTS(E_N2(I)) THEN M_W(E_N2(I)) ELSE 0 END));
            END IF;
        END LOOP;
    END IF;
    FOR S IN C_SQL LOOP
        V_TMP.D_ELA := S.ELAPSED_TIME - CASE WHEN B_ELA.EXISTS(S.K) THEN B_ELA(S.K) ELSE 0 END;
        V_TMP.D_EXE := S.EXECUTIONS   - CASE WHEN B_EXE.EXISTS(S.K) THEN B_EXE(S.K) ELSE 0 END;
        IF V_TMP.D_EXE > 0 OR V_TMP.D_ELA > 0 THEN
            V_N := V_N + 1;
            V_TMP.K := S.K; V_TMP.SQL_ID := S.SQL_ID; V_TMP.CHILD := S.CHILD_NUMBER; V_TMP.LINE := S.PROGRAM_LINE#;
            V_TMP.D_GET := S.BUFFER_GETS - CASE WHEN B_GET.EXISTS(S.K) THEN B_GET(S.K) ELSE 0 END;
            V_TMP.D_ROW := S.ROWS_PROCESSED - CASE WHEN B_ROW.EXISTS(S.K) THEN B_ROW(S.K) ELSE 0 END;
            V_TMP.D_CPU := S.CPU_TIME - CASE WHEN B_CPU.EXISTS(S.K) THEN B_CPU(S.K) ELSE 0 END;
            V_TMP.D_IO  := S.USER_IO_WAIT_TIME - CASE WHEN B_IO.EXISTS(S.K) THEN B_IO(S.K) ELSE 0 END;
            V_TMP.D_CL  := S.CLUSTER_WAIT_TIME - CASE WHEN B_CL.EXISTS(S.K) THEN B_CL(S.K) ELSE 0 END;
            V_TMP.D_CC  := S.CONCURRENCY_WAIT_TIME - CASE WHEN B_CC.EXISTS(S.K) THEN B_CC(S.K) ELSE 0 END;
            V_TMP.D_RD  := S.DISK_READS - CASE WHEN B_RD.EXISTS(S.K) THEN B_RD(S.K) ELSE 0 END;
            V_TMP.TXT := S.TXT;
            V_T(V_N) := V_TMP;
        END IF;
    END LOOP;
    FOR I IN 1 .. V_N LOOP
        FOR J IN I + 1 .. V_N LOOP
            IF NVL(V_T(J).LINE, 0) < NVL(V_T(I).LINE, 0) THEN V_TMP := V_T(I); V_T(I) := V_T(J); V_T(J) := V_TMP; END IF;
        END LOOP;
    END LOOP;
    V_SUM := 0;
    FOR I IN 1 .. V_N LOOP V_SUM := V_SUM + V_T(I).D_ELA; END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D81A] 이번 실행 문장 수 = ' || V_N || ' (PKG 줄 순서, 0.01초 이상)');
    DBMS_OUTPUT.PUT_LINE('[D81A] PKG줄 | SQL_ID:CHILD | 실행 | 소요초 | 누적초 | 비율 | CPU초 | 디스크초 | 클러스터초 | 동시성초 | 읽은블록 | 디스크블록 | 처리행 | 문장 앞부분');
    V_ACC := 0;
    FOR I IN 1 .. V_N LOOP
        V_ACC := V_ACC + V_T(I).D_ELA;
        IF V_T(I).D_ELA >= 10000 THEN
            DBMS_OUTPUT.PUT_LINE('[D81A] ' || LPAD(NVL(TO_CHAR(V_T(I).LINE), '-'), 6) || ' | ' || RPAD(V_T(I).K, 16)
                                 || ' | ' || LPAD(V_T(I).D_EXE, 4) || ' | ' || SEC(V_T(I).D_ELA) || ' | ' || SEC(V_ACC)
                                 || ' | ' || LPAD(ROUND(V_T(I).D_ELA * 100 / NULLIF(V_SUM, 0)), 3) || '%' || ' | ' || SEC(V_T(I).D_CPU) || ' | ' || SEC(V_T(I).D_IO)
                                 || ' | ' || SEC(V_T(I).D_CL) || ' | ' || SEC(V_T(I).D_CC)
                                 || ' | ' || LPAD(V_T(I).D_GET, 9) || ' | ' || LPAD(V_T(I).D_RD, 7) || ' | ' || LPAD(V_T(I).D_ROW, 7) || ' | ' || V_T(I).TXT);
        END IF;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D81A] 합계 프로시저+읽기 ' || TO_CHAR((V_T2 - V_T0) / 100, 'FM9990.00') || '초, 문장 합 ' || TRIM(SEC(V_SUM))
                         || '초, SQL 밖 처리(PL/SQL, 호출 왕복) ' || TO_CHAR((V_T2 - V_T0) / 100 - V_SUM / 1000000, 'FM9990.00') || '초');
    /* 오래 걸린 문장 6개 실행 계획(단계별 실제 행, 시간, 읽은블록) */
    FOR K IN 1 .. LEAST(6, V_N) LOOP
        DECLARE V_MAXI PLS_INTEGER := 0; V_MAXE NUMBER := -1;
        BEGIN
            FOR I IN 1 .. V_N LOOP
                IF V_T(I).D_ELA > V_MAXE AND NOT V_DONE.EXISTS(I) THEN V_MAXE := V_T(I).D_ELA; V_MAXI := I; END IF;
            END LOOP;
            EXIT WHEN V_MAXI = 0 OR V_MAXE < 50000;
            V_DONE(V_MAXI) := 1;
            DBMS_OUTPUT.PUT_LINE('[D81A] ===== 계획 ' || K || ' PKG줄 ' || V_T(V_MAXI).LINE || ' ' || V_T(V_MAXI).K || ' 소요 ' || TRIM(SEC(V_MAXE)) || '초');
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(V_MAXI).SQL_ID, V_T(V_MAXI).CHILD, 'ALLSTATS LAST -PREDICATE -NOTE'))) LOOP
                IF P.T LIKE '|%' OR P.T LIKE 'Plan hash%' THEN DBMS_OUTPUT.PUT_LINE('[D81A] ' || SUBSTR(P.T, 1, 250)); END IF;
            END LOOP;
        EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] 계획 조회 못함 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[D81A] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END [D81A]

PROMPT
PROMPT ===== [D81B] 사업부 81 묶음 A 2회째 실행(바로 앞 1회째로 데워진 상태): PKG 줄 순서 문장별 소요, 누적, SQL 밖 처리 시간, 세션 대기, 세션 통계
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    B_ELA T_NUM; B_EXE T_NUM; B_GET T_NUM; B_ROW T_NUM; B_CPU T_NUM; B_IO T_NUM; B_CL T_NUM; B_CC T_NUM; B_RD T_NUM;
    TYPE T_REC IS RECORD (K VARCHAR2(40), SQL_ID VARCHAR2(13), CHILD NUMBER, LINE NUMBER, D_ELA NUMBER, D_EXE NUMBER, D_GET NUMBER, D_ROW NUMBER
                        , D_CPU NUMBER, D_IO NUMBER, D_CL NUMBER, D_CC NUMBER, D_RD NUMBER, TXT VARCHAR2(400 CHAR));
    TYPE T_TAB IS TABLE OF T_REC INDEX BY PLS_INTEGER;
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    TYPE T_NT IS TABLE OF NUMBER;
    V_T      T_TAB;
    V_TMP    T_REC;
    V_OID    NUMBER;
    V_24     SYS_REFCURSOR;
    V_25     SYS_REFCURSOR;
    V_26     SYS_REFCURSOR;
    V_27     SYS_REFCURSOR;
    V_CUR    INTEGER;
    V_COLS   INTEGER;
    V_DESC   DBMS_SQL.DESC_TAB2;
    V_ROWS   NUMBER;
    V_CNT    NUMBER;
    V_T0     NUMBER;
    V_T1     NUMBER;
    V_T2     NUMBER;
    V_N      PLS_INTEGER := 0;
    V_SUM    NUMBER;
    V_ACC    NUMBER;
    TYPE T_DONE IS TABLE OF PLS_INTEGER INDEX BY PLS_INTEGER;
    V_DONE   T_DONE;
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_W1 T_NT; E_N2 T_VC; E_V2 T_NT; E_W2 T_NT;
    M_S  T_NUM; M_E T_NUM; M_W T_NUM;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT     T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_ALL_NX', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_NX', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
    C_STAT CONSTANT VARCHAR2(2000) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN ('
        || '''session logical reads'', ''db block changes'', ''redo size'', ''undo change vector size'', ''physical reads'', ''physical writes direct temporary tablespace'', '
        || '''CPU used by this session'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''gc cr blocks received'', ''gc current blocks received'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    CURSOR C_SQL IS
        SELECT S.SQL_ID || ':' || S.CHILD_NUMBER AS K, S.SQL_ID, S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.EXECUTIONS, S.BUFFER_GETS, S.ROWS_PROCESSED
             , S.CPU_TIME, S.USER_IO_WAIT_TIME, S.CLUSTER_WAIT_TIME, S.CONCURRENCY_WAIT_TIME, S.DISK_READS
             , SUBSTR(REPLACE(REPLACE(S.SQL_TEXT, CHR(10), ' '), CHR(13), ' '), 1, 90) AS TXT
          FROM V$SQL S
         WHERE S.PARSING_SCHEMA_NAME = 'SCM_MGR'
           AND (S.PROGRAM_ID = V_OID OR S.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\')
           AND S.SQL_TEXT NOT LIKE '%V$SQL%'
           AND S.SQL_TEXT NOT LIKE 'DECLARE%';
    FUNCTION SEC(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0) / 1000000, 'FM99990.00'), 7); END;
BEGIN
    SELECT OBJECT_ID INTO V_OID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    FOR S IN C_SQL LOOP
        B_ELA(S.K) := S.ELAPSED_TIME; B_EXE(S.K) := S.EXECUTIONS; B_GET(S.K) := S.BUFFER_GETS; B_ROW(S.K) := S.ROWS_PROCESSED;
        B_CPU(S.K) := S.CPU_TIME; B_IO(S.K) := S.USER_IO_WAIT_TIME; B_CL(S.K) := S.CLUSTER_WAIT_TIME; B_CC(S.K) := S.CONCURRENCY_WAIT_TIME; B_RD(S.K) := S.DISK_READS;
    END LOOP;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81B] 세션 통계 조회 못함 ' || SQLERRM); END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1, E_W1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81B] 세션 대기 조회 못함 ' || SQLERRM); END;
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202712'
      , P_DIVISION_ID => '81'
      , P_GROUP => 'A'
      , P_PLANT_ID => 'ALL'
      , P_FACTORY_ID => 'ALL'
      , P_VERSION_ID => 'Current'
      , P_LINE_ID => 'ALL'
      , P_OPERATION_ID => 'ALL'
      , P_MODEL_ID => 'ALL'
      , P_ITEM_ID => 'ALL'
      , P_NICK_NAME => 'ALL'
      , P_BUCKET => 'M'
      , P_CHECK_LOSS => 'N'
      , P_CHECK_LINE => 'Y'
      , P_CHECK_TACT => 'Y'
      , P_CHECK_YIELD => 'Y'
      , P_CHECK_EMPTY => 'N'
      , P_USER_ID => NULL
      , P_USER_AUTH => 'ADMIN'
      , P_SEARCH_TYPE => 'CAPA'
      , P_DEBUG_MODE => 'F'
      , O_RC => V_24
      , O_RC2 => V_25
      , O_RC3 => V_26
      , O_RESULT_CURSOR => V_27
    );
    V_T1 := DBMS_UTILITY.GET_TIME;
    V_ROWS := 0;
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP
        V_ROWS := V_ROWS + 1;
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T2 := DBMS_UTILITY.GET_TIME;
    BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2, E_W2; EXCEPTION WHEN OTHERS THEN NULL; END;
    DBMS_OUTPUT.PUT_LINE('[D81B] 사업부 81 묶음 A O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[D81B] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[D81B] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        BEGIN
            EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
            DBMS_OUTPUT.PUT_LINE('[D81B] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
        EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81B] ' || RPAD(V_GT(I), 28) || ' 없음');
        END;
    END LOOP;
    /* 세션 통계 차이 */
    IF S_N1 IS NOT NULL AND S_N2 IS NOT NULL THEN
        FOR I IN 1 .. S_N1.COUNT LOOP M_S(S_N1(I)) := S_V1(I); END LOOP;
        FOR I IN 1 .. S_N2.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('[D81B] 세션통계 ' || RPAD(S_N2(I), 46) || ' = ' || (S_V2(I) - CASE WHEN M_S.EXISTS(S_N2(I)) THEN M_S(S_N2(I)) ELSE 0 END));
        END LOOP;
    END IF;
    /* 세션 대기 차이(0.05초 이상) */
    IF E_N1 IS NOT NULL AND E_N2 IS NOT NULL THEN
        FOR I IN 1 .. E_N1.COUNT LOOP M_E(E_N1(I)) := E_V1(I); M_W(E_N1(I)) := E_W1(I); END LOOP;
        FOR I IN 1 .. E_N2.COUNT LOOP
            IF E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                DBMS_OUTPUT.PUT_LINE('[D81B] 세션대기 ' || RPAD(E_N2(I), 46) || ' 초 = ' || SEC(E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END)
                                     || ' 횟수 = ' || (E_W2(I) - CASE WHEN M_W.EXISTS(E_N2(I)) THEN M_W(E_N2(I)) ELSE 0 END));
            END IF;
        END LOOP;
    END IF;
    FOR S IN C_SQL LOOP
        V_TMP.D_ELA := S.ELAPSED_TIME - CASE WHEN B_ELA.EXISTS(S.K) THEN B_ELA(S.K) ELSE 0 END;
        V_TMP.D_EXE := S.EXECUTIONS   - CASE WHEN B_EXE.EXISTS(S.K) THEN B_EXE(S.K) ELSE 0 END;
        IF V_TMP.D_EXE > 0 OR V_TMP.D_ELA > 0 THEN
            V_N := V_N + 1;
            V_TMP.K := S.K; V_TMP.SQL_ID := S.SQL_ID; V_TMP.CHILD := S.CHILD_NUMBER; V_TMP.LINE := S.PROGRAM_LINE#;
            V_TMP.D_GET := S.BUFFER_GETS - CASE WHEN B_GET.EXISTS(S.K) THEN B_GET(S.K) ELSE 0 END;
            V_TMP.D_ROW := S.ROWS_PROCESSED - CASE WHEN B_ROW.EXISTS(S.K) THEN B_ROW(S.K) ELSE 0 END;
            V_TMP.D_CPU := S.CPU_TIME - CASE WHEN B_CPU.EXISTS(S.K) THEN B_CPU(S.K) ELSE 0 END;
            V_TMP.D_IO  := S.USER_IO_WAIT_TIME - CASE WHEN B_IO.EXISTS(S.K) THEN B_IO(S.K) ELSE 0 END;
            V_TMP.D_CL  := S.CLUSTER_WAIT_TIME - CASE WHEN B_CL.EXISTS(S.K) THEN B_CL(S.K) ELSE 0 END;
            V_TMP.D_CC  := S.CONCURRENCY_WAIT_TIME - CASE WHEN B_CC.EXISTS(S.K) THEN B_CC(S.K) ELSE 0 END;
            V_TMP.D_RD  := S.DISK_READS - CASE WHEN B_RD.EXISTS(S.K) THEN B_RD(S.K) ELSE 0 END;
            V_TMP.TXT := S.TXT;
            V_T(V_N) := V_TMP;
        END IF;
    END LOOP;
    FOR I IN 1 .. V_N LOOP
        FOR J IN I + 1 .. V_N LOOP
            IF NVL(V_T(J).LINE, 0) < NVL(V_T(I).LINE, 0) THEN V_TMP := V_T(I); V_T(I) := V_T(J); V_T(J) := V_TMP; END IF;
        END LOOP;
    END LOOP;
    V_SUM := 0;
    FOR I IN 1 .. V_N LOOP V_SUM := V_SUM + V_T(I).D_ELA; END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D81B] 이번 실행 문장 수 = ' || V_N || ' (PKG 줄 순서, 0.01초 이상)');
    DBMS_OUTPUT.PUT_LINE('[D81B] PKG줄 | SQL_ID:CHILD | 실행 | 소요초 | 누적초 | 비율 | CPU초 | 디스크초 | 클러스터초 | 동시성초 | 읽은블록 | 디스크블록 | 처리행 | 문장 앞부분');
    V_ACC := 0;
    FOR I IN 1 .. V_N LOOP
        V_ACC := V_ACC + V_T(I).D_ELA;
        IF V_T(I).D_ELA >= 10000 THEN
            DBMS_OUTPUT.PUT_LINE('[D81B] ' || LPAD(NVL(TO_CHAR(V_T(I).LINE), '-'), 6) || ' | ' || RPAD(V_T(I).K, 16)
                                 || ' | ' || LPAD(V_T(I).D_EXE, 4) || ' | ' || SEC(V_T(I).D_ELA) || ' | ' || SEC(V_ACC)
                                 || ' | ' || LPAD(ROUND(V_T(I).D_ELA * 100 / NULLIF(V_SUM, 0)), 3) || '%' || ' | ' || SEC(V_T(I).D_CPU) || ' | ' || SEC(V_T(I).D_IO)
                                 || ' | ' || SEC(V_T(I).D_CL) || ' | ' || SEC(V_T(I).D_CC)
                                 || ' | ' || LPAD(V_T(I).D_GET, 9) || ' | ' || LPAD(V_T(I).D_RD, 7) || ' | ' || LPAD(V_T(I).D_ROW, 7) || ' | ' || V_T(I).TXT);
        END IF;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D81B] 합계 프로시저+읽기 ' || TO_CHAR((V_T2 - V_T0) / 100, 'FM9990.00') || '초, 문장 합 ' || TRIM(SEC(V_SUM))
                         || '초, SQL 밖 처리(PL/SQL, 호출 왕복) ' || TO_CHAR((V_T2 - V_T0) / 100 - V_SUM / 1000000, 'FM9990.00') || '초');
    /* 오래 걸린 문장 6개 실행 계획(단계별 실제 행, 시간, 읽은블록) */
    FOR K IN 1 .. LEAST(6, V_N) LOOP
        DECLARE V_MAXI PLS_INTEGER := 0; V_MAXE NUMBER := -1;
        BEGIN
            FOR I IN 1 .. V_N LOOP
                IF V_T(I).D_ELA > V_MAXE AND NOT V_DONE.EXISTS(I) THEN V_MAXE := V_T(I).D_ELA; V_MAXI := I; END IF;
            END LOOP;
            EXIT WHEN V_MAXI = 0 OR V_MAXE < 50000;
            V_DONE(V_MAXI) := 1;
            DBMS_OUTPUT.PUT_LINE('[D81B] ===== 계획 ' || K || ' PKG줄 ' || V_T(V_MAXI).LINE || ' ' || V_T(V_MAXI).K || ' 소요 ' || TRIM(SEC(V_MAXE)) || '초');
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(V_MAXI).SQL_ID, V_T(V_MAXI).CHILD, 'ALLSTATS LAST -PREDICATE -NOTE'))) LOOP
                IF P.T LIKE '|%' OR P.T LIKE 'Plan hash%' THEN DBMS_OUTPUT.PUT_LINE('[D81B] ' || SUBSTR(P.T, 1, 250)); END IF;
            END LOOP;
        EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81B] 계획 조회 못함 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[D81B] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END [D81B]


PROMPT
PROMPT ===== [H9] 되돌림, COMMIT 막기 해제, 실행 통계 원래대로
ROLLBACK;
ALTER SESSION ENABLE COMMIT IN PROCEDURE;
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
PROMPT ===== END [H9]
PROMPT
PROMPT ===== END UI_SCP0049_20261215_1830

PROMPT ##### END [5/6]
PROMPT
PROMPT ##### [6/6] 1815 패키지 95번 연산 속도(읽기 전용) (1815 패키지 95_CPU_SPEED_CHECK.sql)
-- UI_속도점검_SCP0049_20261215_1815_12차 (코어 1개 연산 속도 비교: 같은 일을 클라우드와 사내에서 몇 초에 끝내는지)
-- ==============================================================================================================
-- 목적 : 같은 실행 계획 문장이 클라우드에서 사내보다 1.5~8배 오래 걸리는 원인이 코어 1개 속도인지 확인. 읽기 전용, DB 변경 없음
--   [B1] PL/SQL 숫자 계산 반복 20,000,000번 3회. 표를 읽지 않음
--   [B2] SQL 중복 제거(해시) 2,000,000행 3회. 메모리 안 계산만 함, 표를 읽지 않음
--   [B3] SQL 정렬 1,000,000행 3회
--   각 줄에 걸린 초와 CPU 초를 적음. CPU 초가 걸린 초보다 작으면 CPU 순서를 기다린 시간이 있음
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일(SCM_MGR). 2~3분 걸림
-- 결과 : 실행 폴더의 UI_SCP0049_20261215_1815_RESULT.log 파일 1개를 회신
-- ==============================================================================================================

SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== START UI_SCP0049_20261215_1815
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

PROMPT
PROMPT ===== [B0] 실행 위치
DECLARE
    V_I NUMBER; V_H VARCHAR2(200); V_N VARCHAR2(100); V_C NUMBER; V_L NUMBER;
BEGIN
    SELECT INSTANCE_NUMBER, HOST_NAME, INSTANCE_NAME INTO V_I, V_H, V_N FROM V$INSTANCE;
    SELECT MAX(CASE WHEN STAT_NAME = 'NUM_CPUS' THEN VALUE END), MAX(CASE WHEN STAT_NAME = 'LOAD' THEN VALUE END) INTO V_C, V_L FROM V$OSSTAT WHERE STAT_NAME IN ('NUM_CPUS', 'LOAD');
    DBMS_OUTPUT.PUT_LINE('[B0] INST ' || V_I || ' ' || V_N || ' HOST ' || V_H || ' CPU수 ' || V_C || ' LOAD ' || ROUND(V_L, 1) || ' 시각 ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[B0] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [B0]

PROMPT
PROMPT ===== [B1][B2][B3] 연산 속도 3회씩
DECLARE
    T0 NUMBER; C0 NUMBER; T1 NUMBER; C1 NUMBER;
    X  NUMBER;
    S  PLS_INTEGER;
    PROCEDURE OUT(P_TAG VARCHAR2, P_K PLS_INTEGER) IS
    BEGIN
        DBMS_OUTPUT.PUT_LINE(P_TAG || ' ' || P_K || '회 걸린 초 = ' || TO_CHAR((T1 - T0) / 100, 'FM9990.00')
            || ' , CPU 초 = ' || TO_CHAR((C1 - C0) / 100, 'FM9990.00')
            || ' , CPU 순서 기다린 초 = ' || TO_CHAR(GREATEST((T1 - T0) - (C1 - C0), 0) / 100, 'FM9990.00'));
    END;
BEGIN
    FOR K IN 1 .. 3 LOOP
        T0 := DBMS_UTILITY.GET_TIME; C0 := DBMS_UTILITY.GET_CPU_TIME;
        S := 0;
        FOR I IN 1 .. 20000000 LOOP
            S := MOD(S + I * 7, 1000003);
        END LOOP;
        T1 := DBMS_UTILITY.GET_TIME; C1 := DBMS_UTILITY.GET_CPU_TIME;
        OUT('[B1] PL/SQL 계산 20,000,000번', K);
    END LOOP;
    FOR K IN 1 .. 3 LOOP
        T0 := DBMS_UTILITY.GET_TIME; C0 := DBMS_UTILITY.GET_CPU_TIME;
        SELECT /*+ NO_MERGE(V) */ COUNT(*) INTO X
          FROM (SELECT DISTINCT MOD(LEVEL * 7, 1000003) AS K1, MOD(LEVEL, 977) AS K2 FROM DUAL CONNECT BY LEVEL <= 2000000) V;
        T1 := DBMS_UTILITY.GET_TIME; C1 := DBMS_UTILITY.GET_CPU_TIME;
        OUT('[B2] SQL 중복 제거 2,000,000행', K);
    END LOOP;
    FOR K IN 1 .. 3 LOOP
        T0 := DBMS_UTILITY.GET_TIME; C0 := DBMS_UTILITY.GET_CPU_TIME;
        SELECT MAX(RN) INTO X
          FROM (SELECT ROW_NUMBER() OVER (ORDER BY MOD(LEVEL * 7919, 1000003), LEVEL) AS RN FROM DUAL CONNECT BY LEVEL <= 1000000);
        T1 := DBMS_UTILITY.GET_TIME; C1 := DBMS_UTILITY.GET_CPU_TIME;
        OUT('[B3] SQL 정렬 1,000,000행', K);
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[B] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [B1][B2][B3]
PROMPT
PROMPT ===== END UI_SCP0049_20261215_1815

PROMPT ##### END [6/6]
PROMPT
PROMPT ===== END 50_SCP0049_ALL_IN_ONE
SPOOL OFF
EXIT
