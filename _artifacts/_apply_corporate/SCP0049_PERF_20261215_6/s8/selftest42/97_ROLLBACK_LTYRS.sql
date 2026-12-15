-- 97_ROLLBACK_LTYRS (2026-12-15 17:00 · 42_PKG_SCP0049_LTYRS 되돌리기)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 16:24:49) FETCHED=2026-12-15 16:42:07
/* 42_PKG_SCP0049_LTYRS 가 바꾼 두 곳을 원래 문장(LTY_RESULT 복사 적재, LTY_RESULT 읽기)으로 되돌림. 변경 표시 [E20261215-SCP0049LTYRS] 0건이면 SKIP
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 컴파일 오류면 원문 복원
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
    IF v_cnt = 0 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 변경 표시 ' || v_cnt || '건. 이미 되돌림. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> 2 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 변경 표시 ' || v_cnt || '건(2 또는 0 기대). 원문 무변경');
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
    v_rep := q'~         ELSE~' || CHR(10)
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
    v_cnt := cnt(v_src, v_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 LTY 결과 적재, 데이터 합치기 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_src, v_old);
    v_new := SUBSTR(v_src, 1, v_p - 1) || v_rep || SUBSTR(v_src, v_p + LENGTH(v_old));
    IF cnt(v_new, c_mk) <> 0 OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) - LENGTH(v_old) + LENGTH(v_rep) THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 0, 길이). 원문 무변경');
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
    DBMS_OUTPUT.PUT_LINE('> ROLLBACK PACKAGE BODY PKG_SCP0049 · 변경 표시 0건 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
