-- 99_ROLLBACK_NOIX (2026-12-15 15:30 · 40번 되돌리기. PKG_SCP0049 가 GT_SCP0049_ALL, GT_SCP0049_LTY 를 다시 씀)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 15:33:15) FETCHED=2026-12-15 15:34:00
/* GT_SCP0049_ALL_NX, GT_SCP0049_LTY_NX 표는 남겨 둠. 지우려면 맨 아래 주석 2줄을 풀어 실행
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED

/* PKG_SCP0049 가 원래 임시 표 GT_SCP0049_ALL, GT_SCP0049_LTY 를 다시 쓰게 바꿈 */
DECLARE
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_cnt   PLS_INTEGER;
    v_old   PLS_INTEGER;
    v_nx    PLS_INTEGER;
    v_rep   PLS_INTEGER := 0;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    c_old   CONSTANT VARCHAR2(200) := '(^|[^A-Za-z0-9_$#])(GT_SCP0049_(ALL|LTY))([^A-Za-z0-9_$#]|$)';
    c_nx    CONSTANT VARCHAR2(200) := '(^|[^A-Za-z0-9_$#])GT_SCP0049_(ALL|LTY)_NX([^A-Za-z0-9_$#]|$)';
BEGIN
    IF SYS_CONTEXT('USERENV', 'SESSION_USER') <> 'SCM_MGR' OR SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') <> 'SCM_MGR' THEN
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || SYS_CONTEXT('USERENV', 'SESSION_USER') || ' / CURRENT_SCHEMA ' || SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') || ' 가 SCM_MGR 아님. 변경 전에 멈춤');
    END IF;
    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);
    FOR r IN (SELECT TEXT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, '중단. 클라우드에 PACKAGE BODY PKG_SCP0049 없음. 원문 무변경');
    END IF;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));
    v_old := REGEXP_COUNT(v_src, c_old, 1, 'i');
    v_nx  := REGEXP_COUNT(v_src, c_nx, 1, 'i');
    DBMS_OUTPUT.PUT_LINE('  바꾸기 전 이름 수 GT_SCP0049_ALL/LTY = ' || v_old || ', _NX = ' || v_nx);
    IF v_nx = 0 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. _NX 표 이름 없음(이미 원래 표 사용). 원문 무변경');
        RETURN;
    END IF;
    IF v_old > 0 THEN
        RAISE_APPLICATION_ERROR(-20034, '중단. 원래 이름 ' || v_old || '건, _NX 이름 ' || v_nx || '건(원래 0건 기대). 원문 무변경');
    END IF;
    v_new := v_src;
    FOR k IN 1 .. 5 LOOP
        v_cnt := REGEXP_COUNT(v_new, c_nx, 1, 'i');
        EXIT WHEN v_cnt = 0;
        v_rep := v_rep + v_cnt;
        v_new := REGEXP_REPLACE(v_new, c_nx, '\1GT_SCP0049_\2\3', 1, 0, 'i');
    END LOOP;
    IF REGEXP_COUNT(v_new, c_nx, 1, 'i') <> 0
       OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) - 3 * v_rep THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(남은 _NX 이름 0, 길이 차 -' || (3 * v_rep) || ' 기대). 원문 무변경');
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
    SELECT STATUS INTO v_st FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0049 컴파일 실패(' || v_st || ', 오류 ' || v_err || '). 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 · 이름 ' || v_rep || '곳 원래 표로 되돌림 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
-- DROP TABLE GT_SCP0049_ALL_NX;
-- DROP TABLE GT_SCP0049_LTY_NX;
