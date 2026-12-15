-- 30_DROP_GT_SCP0049_INDEX (2026-12-15 14:30 · 선택 실행, 사용자 결정 · 임시 표 인덱스 2개 삭제)
/* 대상 : IX01_GT_SCP0049_ALL (GT_SCP0049_ALL), IX01_GT_SCP0049_LTY (GT_SCP0049_LTY). 사내에는 두 인덱스가 없음
 * 이유 : 4차 회신 사업부 40 묶음 ALL 에서 GT_SCP0049_ALL 적재 6.03초 400,982블록(사내 1.05초 71,165블록)
 *        사내 재현 727,245행 적재: 인덱스 없음 0.54초 76,946블록, 같은 인덱스 있음 2.23초 601,853블록
 *        4차 회신 실행계획에서 IX01_GT_SCP0049_ALL 을 쓰는 문장 0개
 * 확인 : 인덱스가 없으면 SKIP. PKG, SP 원문에 인덱스 이름이 있으면 중단(-20021)
 *        그 임시 표를 쓴 세션(WAS 연결 포함)이 남아 있으면 삭제가 막힘(ORA-14452). 이때 삭제하지 않고 세션 목록을 적고 중단(-20022)
 *        행을 DELETE 하고 COMMIT 한 연결도 세션이 끝날 때까지 남음(사내 시험 확인). WAS 재기동 직후 화면 조회 전에 실행
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전) · 되돌리기 = 99_ROLLBACK_INDEX.sql
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    TYPE t_arr IS TABLE OF VARCHAR2(128);
    v_idx   t_arr := t_arr('IX01_GT_SCP0049_ALL', 'IX01_GT_SCP0049_LTY');
    v_own   VARCHAR2(128) := SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA');
    v_tab   VARCHAR2(128);
    v_cols  VARCHAR2(4000);
    v_cnt   PLS_INTEGER;
    v_objid NUMBER;
    v_blk   PLS_INTEGER := 0;
    v_rc    SYS_REFCURSOR;
    v_line  VARCHAR2(4000);
BEGIN
    FOR i IN 1 .. v_idx.COUNT LOOP
        SELECT COUNT(*) INTO v_cnt FROM ALL_INDEXES WHERE OWNER = v_own AND INDEX_NAME = v_idx(i);
        IF v_cnt = 0 THEN
            DBMS_OUTPUT.PUT_LINE('[30] SKIP ' || v_idx(i) || ' 없음');
            CONTINUE;
        END IF;
        SELECT TABLE_NAME INTO v_tab FROM ALL_INDEXES WHERE OWNER = v_own AND INDEX_NAME = v_idx(i);
        SELECT LISTAGG(COLUMN_NAME, ', ') WITHIN GROUP (ORDER BY COLUMN_POSITION) INTO v_cols
          FROM ALL_IND_COLUMNS WHERE INDEX_OWNER = v_own AND INDEX_NAME = v_idx(i);
        DBMS_OUTPUT.PUT_LINE('[30] ' || v_idx(i) || ' ON ' || v_tab || ' (' || v_cols || ')');

        SELECT COUNT(*) INTO v_cnt FROM ALL_SOURCE WHERE OWNER = v_own AND UPPER(TEXT) LIKE '%' || v_idx(i) || '%';
        IF v_cnt > 0 THEN
            FOR r IN (SELECT TYPE, NAME, LINE FROM ALL_SOURCE WHERE OWNER = v_own AND UPPER(TEXT) LIKE '%' || v_idx(i) || '%' AND ROWNUM <= 20) LOOP
                DBMS_OUTPUT.PUT_LINE('[30]   원문 사용 ' || r.TYPE || ' ' || r.NAME || ' ' || r.LINE || '줄');
            END LOOP;
            RAISE_APPLICATION_ERROR(-20021, v_idx(i) || ' 를 원문에서 씀. 삭제하지 않음');
        END IF;

        SELECT OBJECT_ID INTO v_objid FROM ALL_OBJECTS WHERE OWNER = v_own AND OBJECT_NAME = v_tab AND OBJECT_TYPE = 'TABLE';
        v_cnt := 0;
        BEGIN
            OPEN v_rc FOR q'[SELECT 'SID ' || S.SID || ',' || S.SERIAL# || ' USER ' || S.USERNAME || ' ' || S.STATUS || ' ' || S.MACHINE || ' ' || S.PROGRAM || ' LOGON ' || TO_CHAR(S.LOGON_TIME, 'MM-DD HH24:MI')
                               FROM V$LOCK L JOIN V$SESSION S ON S.SID = L.SID
                              WHERE L.TYPE = 'TO' AND L.ID1 = :1 AND S.SID <> SYS_CONTEXT('USERENV', 'SID')]' USING v_objid;
            LOOP
                FETCH v_rc INTO v_line;
                EXIT WHEN v_rc%NOTFOUND;
                v_cnt := v_cnt + 1;
                IF v_cnt <= 30 THEN DBMS_OUTPUT.PUT_LINE('[30]   ' || v_tab || ' 사용 세션 ' || v_line); END IF;
            END LOOP;
            CLOSE v_rc;
        EXCEPTION WHEN OTHERS THEN
            DBMS_OUTPUT.PUT_LINE('[30]   사용 세션 확인 못함(' || SQLERRM || '). 삭제를 시도함');
            v_cnt := 0;
        END;
        IF v_cnt > 0 THEN
            DBMS_OUTPUT.PUT_LINE('[30] BLOCKED ' || v_idx(i) || ' 사용 세션 ' || v_cnt || '개. 삭제하지 않음');
            v_blk := v_blk + 1;
            CONTINUE;
        END IF;

        BEGIN
            EXECUTE IMMEDIATE 'DROP INDEX ' || DBMS_ASSERT.ENQUOTE_NAME(v_own, FALSE) || '.' || DBMS_ASSERT.ENQUOTE_NAME(v_idx(i), FALSE);
            DBMS_OUTPUT.PUT_LINE('[30] DROP ' || v_idx(i));
        EXCEPTION WHEN OTHERS THEN
            IF SQLCODE = -14452 THEN
                DBMS_OUTPUT.PUT_LINE('[30] BLOCKED ' || v_idx(i) || ' ORA-14452 임시 표 사용 세션 있음. 삭제하지 않음');
                v_blk := v_blk + 1;
            ELSE
                RAISE;
            END IF;
        END;
    END LOOP;
    IF v_blk > 0 THEN
        RAISE_APPLICATION_ERROR(-20022, '임시 표 사용 세션 때문에 인덱스 ' || v_blk || '개를 지우지 못함. WAS 재기동 직후 화면 조회 전에 다시 실행');
    END IF;
    DBMS_OUTPUT.PUT_LINE('[30] 끝');
END;
/
