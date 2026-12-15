-- 40_PKG_SCP0049_NOIX_TABLE (2026-12-15 15:30 · 임시 표 인덱스는 그대로 두고 PKG_SCP0049 가 인덱스 없는 같은 구성 임시 표를 쓰게 바꿈)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 14:00:59) FETCHED=2026-12-15 15:27:19
/* 1단계 : GT_SCP0049_ALL, GT_SCP0049_LTY 와 칸 구성이 같은 임시 표 GT_SCP0049_ALL_NX, GT_SCP0049_LTY_NX 를 만듦(ON COMMIT PRESERVE ROWS, 인덱스 없음)
 *          원래 표의 SELECT 등 권한을 같은 대상에게 줌. 이미 있으면 칸 수만 확인하고 SKIP
 * 2단계 : PACKAGE BODY PKG_SCP0049 안의 GT_SCP0049_ALL, GT_SCP0049_LTY 이름을 _NX 표로 바꿈(앞뒤가 이름 글자가 아닌 곳만. GT_SCP0049_LTY_RESULT 등은 그대로)
 *          이미 _NX 로 바뀌어 있으면 SKIP. 컴파일 오류면 원문 복원
 * 원래 표 GT_SCP0049_ALL, GT_SCP0049_LTY 와 인덱스 IX01_GT_SCP0049_ALL, IX01_GT_SCP0049_LTY 는 지우거나 바꾸지 않음
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 결과 = DBMS_OUTPUT 의 SKIP / APPLY 줄
 * PKG 교체는 PKG_SCP0049 를 60초 넘게 실행 중인 세션이 있으면 바꾸지 않고 멈춤(-20016)
 * 되돌리기 = 99_ROLLBACK_NOIX.sql
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED

/* 1단계 : 인덱스 없는 임시 표 */
DECLARE
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    v_src  T_VC := T_VC('GT_SCP0049_ALL', 'GT_SCP0049_LTY');
    v_dur  VARCHAR2(30);
    v_n1   PLS_INTEGER;
    v_n2   PLS_INTEGER;
    v_nx   VARCHAR2(128);
BEGIN
    IF SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') <> 'SCM_MGR' THEN
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || SYS_CONTEXT('USERENV', 'SESSION_USER') || ' / CURRENT_SCHEMA ' || SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') || ' 가 SCM_MGR 아님. 변경 전에 멈춤');
    END IF;
    FOR i IN 1 .. v_src.COUNT LOOP
        v_nx := v_src(i) || '_NX';
        BEGIN
            SELECT DURATION INTO v_dur FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = v_src(i) AND TEMPORARY = 'Y';
        EXCEPTION WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(-20030, '중단. 원래 임시 표 ' || v_src(i) || ' 없음. 변경 없음');
        END;
        IF v_dur <> 'SYS$SESSION' THEN
            RAISE_APPLICATION_ERROR(-20031, '중단. ' || v_src(i) || ' DURATION ' || v_dur || '(SYS$SESSION 기대). 변경 없음');
        END IF;
        SELECT COUNT(*) INTO v_n1 FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = v_src(i);
        SELECT COUNT(*) INTO v_n2 FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = v_nx;
        IF v_n2 = 0 THEN
            EXECUTE IMMEDIATE 'CREATE GLOBAL TEMPORARY TABLE ' || v_nx || ' ON COMMIT PRESERVE ROWS AS SELECT * FROM ' || v_src(i) || ' WHERE 1 = 0';
            SELECT COUNT(*) INTO v_n2 FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = v_nx;
            DBMS_OUTPUT.PUT_LINE('> APPLY 임시 표 ' || v_nx || ' 만듦. 칸 ' || v_n2 || ' (원래 ' || v_n1 || ')');
        ELSE
            DBMS_OUTPUT.PUT_LINE('> SKIP  임시 표 ' || v_nx || ' 이미 있음. 칸 ' || v_n2 || ' (원래 ' || v_n1 || ')');
        END IF;
        IF v_n1 <> v_n2 THEN
            RAISE_APPLICATION_ERROR(-20032, '중단. ' || v_nx || ' 칸 수 ' || v_n2 || ', 원래 ' || v_n1 || '. PKG 무변경');
        END IF;
        FOR c IN (SELECT COLUMN_NAME FROM ALL_TAB_COLUMNS T WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = v_src(i)
                  MINUS
                  SELECT COLUMN_NAME FROM ALL_TAB_COLUMNS T WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = v_nx) LOOP
            RAISE_APPLICATION_ERROR(-20033, '중단. ' || v_nx || ' 에 칸 ' || c.COLUMN_NAME || ' 없음. PKG 무변경');
        END LOOP;
        FOR g IN (SELECT DISTINCT GRANTEE, PRIVILEGE FROM ALL_TAB_PRIVS WHERE TABLE_SCHEMA = 'SCM_MGR' AND TABLE_NAME = v_src(i)
                  MINUS
                  SELECT GRANTEE, PRIVILEGE FROM ALL_TAB_PRIVS WHERE TABLE_SCHEMA = 'SCM_MGR' AND TABLE_NAME = v_nx) LOOP
            EXECUTE IMMEDIATE 'GRANT ' || g.PRIVILEGE || ' ON ' || v_nx || ' TO "' || g.GRANTEE || '"';
            DBMS_OUTPUT.PUT_LINE('> APPLY 권한 ' || g.PRIVILEGE || ' ON ' || v_nx || ' TO ' || g.GRANTEE);
        END LOOP;
    END LOOP;
END;
/

/* 2단계 : PKG_SCP0049 가 _NX 표를 쓰게 바꿈 */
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
    v_old := REGEXP_COUNT(v_src, c_old, 1, 'i');
    v_nx  := REGEXP_COUNT(v_src, c_nx, 1, 'i');
    DBMS_OUTPUT.PUT_LINE('  바꾸기 전 이름 수 GT_SCP0049_ALL/LTY = ' || v_old || ', _NX = ' || v_nx);
    IF v_old = 0 AND v_nx > 0 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 이미 _NX 표 사용. 원문 무변경');
        RETURN;
    END IF;
    IF v_nx > 0 OR v_old = 0 THEN
        RAISE_APPLICATION_ERROR(-20034, '중단. 원래 이름 ' || v_old || '건, _NX 이름 ' || v_nx || '건(원래 1건 이상, _NX 0건 기대). 원문 무변경');
    END IF;
    v_new := v_src;
    FOR k IN 1 .. 5 LOOP
        v_cnt := REGEXP_COUNT(v_new, c_old, 1, 'i');
        EXIT WHEN v_cnt = 0;
        v_rep := v_rep + v_cnt;
        v_new := REGEXP_REPLACE(v_new, c_old, '\1\2_NX\4', 1, 0, 'i');
    END LOOP;
    IF REGEXP_COUNT(v_new, c_old, 1, 'i') <> 0
       OR REGEXP_COUNT(v_new, c_nx, 1, 'i') < v_old
       OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) + 3 * v_rep
       OR REGEXP_COUNT(v_new, 'GT_SCP0049_LTY_RESULT', 1, 'i') <> REGEXP_COUNT(v_src, 'GT_SCP0049_LTY_RESULT', 1, 'i') THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(남은 원래 이름 0, 길이 차 ' || (3 * v_rep) || ', LTY_RESULT 수 같음 기대). 원문 무변경');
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
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 · 이름 ' || v_rep || '곳 _NX 로 바꿈 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. PKG VALID, 오류 0, _NX 표 인덱스 0, 원래 표 인덱스 그대로 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME IN ('PKG_SCP0049', 'GT_SCP0049_ALL_NX', 'GT_SCP0049_LTY_NX') ORDER BY OBJECT_NAME, OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
SELECT TABLE_NAME, INDEX_NAME, STATUS FROM ALL_INDEXES WHERE TABLE_OWNER = 'SCM_MGR' AND TABLE_NAME IN ('GT_SCP0049_ALL', 'GT_SCP0049_LTY', 'GT_SCP0049_ALL_NX', 'GT_SCP0049_LTY_NX') ORDER BY 1, 2;
