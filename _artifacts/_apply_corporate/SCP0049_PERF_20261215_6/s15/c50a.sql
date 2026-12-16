ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
-- c50a (2026-12-15 19:30 · 적용 3건만)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 18:27:02) FETCHED=2026-12-15 19:30:35
/* SKIP 확인 */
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

SPOOL c50a.log
PROMPT
PROMPT ===== START c50a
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
PROMPT ===== END c50a
SPOOL OFF
EXIT
