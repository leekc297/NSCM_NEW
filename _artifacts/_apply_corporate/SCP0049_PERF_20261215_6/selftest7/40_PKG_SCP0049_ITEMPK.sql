-- 40_PKG_SCP0049_ITEMPK (2026-12-15 16:00 · 결과 조회문의 품목 마스터 연결 3곳을 품목 번호 조회로 바꿈)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 15:33:15) FETCHED=2026-12-15 15:54:50
/* 대상 : P_GET_CAPA 결과 조회문(변경 표시 [E20261215-SCP0049DS2] 부터 OPEN O_RC FOR V_MEXEC 앞까지)만 바꿈. 다른 조회문은 그대로
 * 변경 전 : SCM_ITEM_M_SN SIM 외부 연결 2곳(사용 중지 품목 거르기), SCM_ITEM_M_SN UM 외부 연결 1곳(품목 구분, 셀 유형, 단위)
 *           품목 마스터 801,588행을 해시 표로 2번 통째로 읽음
 * 변경 후 : 같은 값을 품목 번호(PK_SCM_ITEM_M) 하위 조회로 가져옴. 변경 표시 [E20261215-SCP0049ITEMPK] 5곳
 * 사내 결과 : 사업부 81 묶음 A 결과 조회 1.95초 → 1.17~1.23초, 40 묶음 A 3.28~3.43초 → 2.30~2.34초. 결과 해시 같음
 * 앞 변경 [E20261215-SCP0049DS2] 1건이 있어야 진행. 이번 변경 표시 5건이면 SKIP. 바꿀 위치 수가 다르면 중단. 컴파일 오류면 원문 복원
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 결과 = DBMS_OUTPUT 의 SKIP / APPLY 줄
 * PKG_SCP0049 를 60초 넘게 실행 중인 세션이 있으면 바꾸지 않고 멈춤(-20016)
 * 되돌리기 = 99_ROLLBACK_ITEMPK.sql
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_r     CLOB;
    v_a     PLS_INTEGER;
    v_b     PLS_INTEGER;
    v_cnt   PLS_INTEGER;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    c_mk    CONSTANT VARCHAR2(40) := '[E20261215-SCP0049ITEMPK]';
    c_k1    CONSTANT VARCHAR2(200) := 'SIM.ITEM_ID = T1.ITEM_ID AND SIM.COMPANY_ID = T1.COMPANY_ID AND SIM.DIVISION_ID = T1.DIVISION_ID AND SIM.SITE_ID = T1.SITE_ID';
    c_k2    CONSTANT VARCHAR2(200) := 'U.ITEM_ID = XA.ITEM_ID AND U.COMPANY_ID = XA.COMPANY_ID AND U.DIVISION_ID = XA.DIVISION_ID AND U.SITE_ID = XA.SITE_ID';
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
    PROCEDURE rep(p_old VARCHAR2, p_new VARCHAR2, p_n PLS_INTEGER, p_tag VARCHAR2) IS
        n PLS_INTEGER := cnt(v_r, p_old);
    BEGIN
        IF n <> p_n THEN
            RAISE_APPLICATION_ERROR(-20011, '중단. ' || p_tag || ' 기준 문구 ' || n || '건(' || p_n || ' 기대). 원문 무변경');
        END IF;
        v_r := REPLACE(v_r, p_old, p_new);
    END;
    PROCEDURE rex(p_pat VARCHAR2, p_n PLS_INTEGER, p_tag VARCHAR2) IS
        n PLS_INTEGER := REGEXP_COUNT(v_r, p_pat);
    BEGIN
        IF n <> p_n THEN
            RAISE_APPLICATION_ERROR(-20011, '중단. ' || p_tag || ' 기준 줄 ' || n || '건(' || p_n || ' 기대). 원문 무변경');
        END IF;
        v_r := REGEXP_REPLACE(v_r, p_pat, '');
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
    IF v_cnt = 5 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 이번 변경 이미 반영. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 이번 변경 표시 ' || v_cnt || '건(0 또는 5 기대). 원문 무변경');
    END IF;
    IF cnt(v_src, '[E20261215-SCP0049DS2]') <> 1 THEN
        RAISE_APPLICATION_ERROR(-20015, '중단. 앞 변경 [E20261215-SCP0049DS2] ' || cnt(v_src, '[E20261215-SCP0049DS2]') || '건(1 기대). 원문 무변경');
    END IF;
    v_a := DBMS_LOB.INSTR(v_src, '[E20261215-SCP0049DS2]');
    v_b := DBMS_LOB.INSTR(v_src, 'OPEN O_RC FOR V_MEXEC', v_a);
    IF NVL(v_b, 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20017, '중단. 결과 조회문 끝(OPEN O_RC FOR V_MEXEC) 못 찾음. 원문 무변경');
    END IF;
    v_r := SUBSTR(v_src, v_a, v_b - v_a);

    /* 사용 중지 품목 거르기 2곳 */
    rep('                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */' || CHR(10), NULL, 2, '품목 연결 SIM');
    rex(' *AND T1\.[A-Z_]+ += SIM\.[A-Z_]+\(\+\)' || CHR(10), 8, '품목 연결 SIM 조건');
    rep(q'~AND NVL(TRIM(SIM.ACTIVE_FLAG), 'Y') <> 'N'~',
        q'~AND NVL((SELECT TRIM(SIM.ACTIVE_FLAG) FROM SCM_ITEM_M_SN SIM WHERE ~' || c_k1 || q'~), 'Y') <> 'N'   /* [E20261215-SCP0049ITEMPK] 품목 번호 조회(품목 마스터 전체 읽기 제거) */~', 2, '사용 중지 조건');
    /* 품목 구분, 셀 유형, 단위 */
    rep('     , SCM_ITEM_M_SN UM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */' || CHR(10), NULL, 1, '품목 연결 UM');
    rex(' *AND XA\.[A-Z_]+ += UM\.[A-Z_]+\(\+\)' || CHR(10), 4, '품목 연결 UM 조건');
    rep('     , UM.ITEM_CLASS' || CHR(10),
        '     , (SELECT U.ITEM_CLASS FROM SCM_ITEM_M_SN U WHERE ' || c_k2 || ') AS ITEM_CLASS   /* [E20261215-SCP0049ITEMPK] */' || CHR(10), 1, '품목 구분');
    rep(q'~     , NVL(TRIM(UM.CELL_TYPE), '-') AS CELL_TYPE~' || CHR(10),
        q'~     , NVL(TRIM((SELECT U.CELL_TYPE FROM SCM_ITEM_M_SN U WHERE ~' || c_k2 || q'~)), '-') AS CELL_TYPE   /* [E20261215-SCP0049ITEMPK] */~' || CHR(10), 1, '셀 유형');
    rep('THEN UM.ITEM_UOM',
        'THEN (SELECT U.ITEM_UOM FROM SCM_ITEM_M_SN U WHERE ' || c_k2 || ') /* [E20261215-SCP0049ITEMPK] */', 1, '단위');
    IF REGEXP_COUNT(v_r, '(^|[^A-Z_])SIM\.') <> 10 OR REGEXP_COUNT(v_r, '(^|[^A-Z_])UM\.') <> 0 OR cnt(v_r, c_mk) <> 5 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(SIM. 10, UM. 0, 변경 표시 5 기대). 원문 무변경');
    END IF;
    v_new := SUBSTR(v_src, 1, v_a - 1) || v_r || SUBSTR(v_src, v_b);
    IF cnt(v_new, c_mk) <> 5 OR cnt(v_new, '[E20261215-SCP0049DS2]') <> 1 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 5, DS2 1 기대). 원문 무변경');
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
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 · 변경 표시 5곳 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
