-- 99_ROLLBACK_INDEX (2026-12-15 14:30 · 30번 되돌리기 · 4차 회신 H6 칸 구성 그대로 다시 만듦)
/* 이미 있으면 SKIP. 임시 표 사용 세션이 남아 있으면 ORA-14452 로 막힘. WAS 재기동 직후 화면 조회 전에 실행
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    v_own VARCHAR2(128) := SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA');
    PROCEDURE mk(p_idx VARCHAR2, p_tab VARCHAR2, p_cols VARCHAR2) IS
        n PLS_INTEGER;
    BEGIN
        SELECT COUNT(*) INTO n FROM ALL_INDEXES WHERE OWNER = v_own AND INDEX_NAME = p_idx;
        IF n > 0 THEN
            DBMS_OUTPUT.PUT_LINE('[99] SKIP ' || p_idx || ' 있음');
            RETURN;
        END IF;
        EXECUTE IMMEDIATE 'CREATE INDEX ' || v_own || '.' || p_idx || ' ON ' || v_own || '.' || p_tab || ' (' || p_cols || ')';
        DBMS_OUTPUT.PUT_LINE('[99] CREATE ' || p_idx);
    END;
BEGIN
    mk('IX01_GT_SCP0049_ALL', 'GT_SCP0049_ALL', 'DIVISION_ID, COMPANY_ID, SITE_ID, PLANT_ID, FACTORY_ID, LINE_ID, ELECTRODE_TYPE, OPERATION_ID, LOSS_CODE, ITEM_ID');
    mk('IX01_GT_SCP0049_LTY', 'GT_SCP0049_LTY', 'LOSS_CODE, DIVISION_ID, COMPANY_ID, SITE_ID, PLANT_ID, FACTORY_ID, LINE_ID, ELECTRODE_TYPE, OPERATION_ID, ITEM_ID');
END;
/
