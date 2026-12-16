ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
-- cbad (2026-12-15 19:45 · bad)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 19:45:28) FETCHED=2026-12-15 19:46:19
/* bad */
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

SPOOL cbad.log
PROMPT
PROMPT ===== START cbad
PROMPT
PROMPT ##### [1/1] 45 bad
-- 45_PKG_SCP0049_LOC3 1945 판 (2026-12-15 19:45 · 1830 판 45번 + 실행 중 세션 판정 보완, 못 찾으면 원문 줄 출력)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 19:45:28) FETCHED=2026-12-15 19:46:19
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
    v_q     PLS_INTEGER;
    v_q1    PLS_INTEGER;
    v_ca    PLS_INTEGER;
    v_o2    VARCHAR2(32767);
    v_r2    VARCHAR2(32767);
    v_sub   VARCHAR2(4000);
    /* [1945 보완] 바꿀 곳을 못 찾으면 원문 줄을 log 에 남김(다음 판 보완용) */
    PROCEDURE show(p_old VARCHAR2) IS
        a VARCHAR2(400) := TRIM(SUBSTR(p_old, 1, INSTR(p_old || CHR(10), CHR(10)) - 1));
        n PLS_INTEGER := 0;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('  [원문 확인] 찾는 첫 줄 = ' || a);
        FOR h IN (SELECT LINE FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, a) > 0 ORDER BY LINE) LOOP
            n := n + 1;
            EXIT WHEN n > 6;
            FOR s IN (SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND LINE BETWEEN h.LINE - 3 AND h.LINE + 20 ORDER BY LINE) LOOP
                DBMS_OUTPUT.PUT_LINE('  [원문 ' || s.LINE || '] [' || RTRIM(s.TEXT, CHR(13) || CHR(10)) || ']');
            END LOOP;
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('  [원문 확인] 첫 줄 나온 곳 ' || n || '곳');
    END;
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
    v_old := q'~            SELECT YE.DIVISION_IDX~' || CHR(10)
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
        show(v_old);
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
        show(v_old);
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 결과 조회 담당자 연결 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    IF cnt(v_new, c_mk) <> 2 OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) + 286 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 2, 길이). 원문 무변경');
    END IF;
    BEGIN
        v_cnt := 0;
        /* [1945 보완] PKG_SCP0049 를 지금 실행 중인 세션만 봄(진입 객체, 실행 중 객체, 지금 SQL 을 낸 객체). 예전 = 한 번 불렀던 세션 전부(V$ACCESS) */
        FOR a IN (SELECT S.INST_ID, S.SID, S.USERNAME, S.MACHINE, S.PROGRAM, S.STATUS, S.LAST_CALL_ET
                    FROM GV$SESSION S
                   WHERE NOT (S.INST_ID = TO_NUMBER(SYS_CONTEXT('USERENV', 'INSTANCE')) AND S.SID = TO_NUMBER(SYS_CONTEXT('USERENV', 'SID')))
                     AND S.STATUS = 'ACTIVE' AND S.LAST_CALL_ET >= 60
                     AND (S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049')
                       OR S.PLSQL_OBJECT_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049')
                       OR EXISTS (SELECT 1 FROM GV$SQL Q
                                   WHERE Q.INST_ID = S.INST_ID AND Q.SQL_ID = S.SQL_ID AND Q.CHILD_NUMBER = S.SQL_CHILD_NUMBER
                                     AND Q.PROGRAM_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049')))) LOOP
            v_cnt := v_cnt + 1;
            DBMS_OUTPUT.PUT_LINE('  60초 넘게 PKG_SCP0049 실행 중인 세션 INST ' || a.INST_ID || ' SID ' || a.SID || ' ' || a.USERNAME || ' ' || a.STATUS || ' ' || a.LAST_CALL_ET || '초 · ' || a.MACHINE || ' · ' || a.PROGRAM);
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

PROMPT ##### END [1/1]
PROMPT
PROMPT ===== END cbad
SPOOL OFF
EXIT
