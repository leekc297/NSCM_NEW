-- 20_PKG_PKG_SCP0049_DS2 (2026-12-15 13:50 · 결과 조회문 첫 줄에 표본 추정 수준 2 지정 1곳)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 13:37:36) FETCHED=2026-12-15 13:35:10
/* 클라우드 원문을 그대로 두고 P_GET_CAPA 결과 조회문 첫 줄 1곳만 바꿈
 * 변경 전 : SELECT XA.DIVISION_ID
 * 변경 후 : SELECT 뒤에 OPT_PARAM('optimizer_dynamic_sampling' 2) 힌트와 변경 표시 [E20261215-SCP0049DS2] 주석
 * 앞 변경 [E20261215-SCP0049ITEMJOIN] 3건이 있어야 진행. 이번 변경 표시 1건이면 SKIP. 기준 문구가 1건이 아니면 중단. 컴파일 오류면 원문 복원
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 결과 = DBMS_OUTPUT 의 SKIP / APPLY 줄
 * 되돌리기 = 99_ROLLBACK.sql
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_cnt   PLS_INTEGER;
    v_pos   PLS_INTEGER;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    c_old   CONSTANT VARCHAR2(4000) := q'~V_MEXEC := V_MEXEC || q'[
SELECT XA.DIVISION_ID
~';
    c_new   CONSTANT VARCHAR2(4000) := q'~V_MEXEC := V_MEXEC || q'[
SELECT /*+ OPT_PARAM('optimizer_dynamic_sampling' 2) */ /* [E20261215-SCP0049DS2] 임시 표 추정 행 수 보정(클라우드 표본 추정 0) */ XA.DIVISION_ID
~';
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
    IF cnt(v_src, '[E20261215-SCP0049DS2]') = 1 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 이번 변경 이미 반영. 원문 무변경');
        RETURN;
    END IF;
    IF cnt(v_src, '[E20261215-SCP0049DS2]') <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 이번 변경 표시 ' || cnt(v_src, '[E20261215-SCP0049DS2]') || '건(0 또는 1 기대). 원문 무변경');
    END IF;
    IF cnt(v_src, '[E20261215-SCP0049ITEMJOIN]') <> 3 THEN
        RAISE_APPLICATION_ERROR(-20015, '중단. 앞 변경 [E20261215-SCP0049ITEMJOIN] ' || cnt(v_src, '[E20261215-SCP0049ITEMJOIN]') || '건(3 기대). SCP0049_CLOUD_DB_MOD_20261215_1143 의 20_PKG_PKG_SCP0049_V2.sql 먼저 실행. 원문 무변경');
    END IF;
    v_cnt := cnt(v_src, c_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 결과 조회문 기준 문구 ' || v_cnt || '건(1 기대). 원문 무변경');
    END IF;
    v_pos := DBMS_LOB.INSTR(v_src, c_old);
    v_new := SUBSTR(v_src, 1, v_pos - 1) || c_new || SUBSTR(v_src, v_pos + LENGTH(c_old));
    IF cnt(v_new, '[E20261215-SCP0049DS2]') <> 1 OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) + (107) THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 1건, 길이 차 107 기대). 원문 무변경');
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
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
