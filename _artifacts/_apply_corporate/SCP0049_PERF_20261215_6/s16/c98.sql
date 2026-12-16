ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
-- 98_ROLLBACK_HJS_LOC3 (2026-12-15 19:45 · 60번 PKG 변경 2건 되돌리기(45 → 43 순서))
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 19:45:28) FETCHED=2026-12-15 19:46:19
/* 실행 계정 SCM_MGR, 전체 F5. 변경 표시가 없는 건은 SKIP. 결과는 UI_SCP0049_20261215_1945_ROLLBACK.log */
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

SPOOL UI_SCP0049_20261215_1945_ROLLBACK.log
PROMPT
PROMPT ===== START 98_ROLLBACK_HJS_LOC3
PROMPT
PROMPT ##### [1/2] 45번 되돌리기
-- 97_ROLLBACK_LOC3 1945 판 (2026-12-15 19:45 · 45번 되돌리기, 1945 판과 같은 보완)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 19:45:28) FETCHED=2026-12-15 19:46:19
/* 45_PKG_SCP0049_LOC3 가 바꾼 두 곳을 원래 문장으로 되돌림. 변경 표시 [E20261215-SCP0049LOC3] 0건이면 SKIP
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
    IF v_cnt = 0 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 변경 표시 ' || v_cnt || '건. 이미 되돌림. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> 2 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 변경 표시 ' || v_cnt || '건(2 또는 0 기대). 원문 무변경');
    END IF;
    v_new := v_src;
    v_old := q'~            SELECT /*+ LEADING(I YE) USE_HASH(YE) FULL(YE) */ YE.DIVISION_ID  /* [E20261215-SCP0049LOC3] 수율 원본 해시 표를 기준 품목 쪽으로 만듦 */~' || CHR(10)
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
    v_rep := q'~            SELECT YE.DIVISION_ID~' || CHR(10)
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
        || q'~            AND A.USER_ID IN (SELECT M2.USER_ID_1 FROM SCM_MASTER_MANAGER_M_SN M2 WHERE M2.USER_ID_1 IS NOT NULL)   /* [E20261215-SCP0049LOC3] 담당자 표에 있는 사용자만 연결(사용자 142,673행 전체 연결 제거) */~' || CHR(10)
        || q'~       ) C~' || CHR(10);
    v_rep := q'~           FROM SCM_MST_SSO_USER_INFO A~' || CHR(10)
        || q'~              , SCM_MST_SSO_DEPT_INFO B~' || CHR(10)
        || q'~          WHERE A.DEPT_ID = B.DEPT_ID~' || CHR(10)
        || q'~       ) C~' || CHR(10);
    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        show(v_old);
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 결과 조회 담당자 연결 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    IF cnt(v_new, c_mk) <> 0 OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) + -286 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 0, 길이). 원문 무변경');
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
    DBMS_OUTPUT.PUT_LINE('> ROLLBACK PACKAGE BODY PKG_SCP0049 · 변경 표시 0건 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;

PROMPT ##### END [1/2]
PROMPT
PROMPT ##### [2/2] 43번 되돌리기
-- 96_ROLLBACK_HJS 1945 판 (2026-12-15 19:45 · 43번 되돌리기, 1945 판과 같은 보완)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 19:45:28) FETCHED=2026-12-15 19:46:19
/* 43_PKG_SCP0049_HJS 가 바꾼 세 곳을 원래 문장으로 되돌림. 변경 표시 [E20261215-SCP0049HJS] 0건이면 SKIP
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
    c_mk    CONSTANT VARCHAR2(40) := '[E20261215-SCP0049HJS]';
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
    IF v_cnt = 0 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 변경 표시 ' || v_cnt || '건. 이미 되돌림. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> 3 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 변경 표시 ' || v_cnt || '건(3 또는 0 기대). 원문 무변경');
    END IF;
    v_new := v_src;
    v_old := q'~           , ( SELECT /*+ NO_MERGE LEADING(IA IB) USE_HASH(IB) FULL(IB) */ DISTINCT  /* [E20261215-SCP0049HJS] 해시 표를 기준 키(GT_SCP0049_STD 중복 제거) 쪽으로 만듦. 예전 = 라인 배정 원본 50만 행으로 해시 표를 만들고 EXISTS */~' || CHR(10)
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
    v_rep := q'~           , ( SELECT /*+ NO_MERGE FULL(IB) */ DISTINCT~' || CHR(10)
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
    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        show(v_old);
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
        || q'~            SELECT /*+ LEADING(I LE) USE_HASH(LE) FULL(LE) */ LE.DIVISION_ID  /* [E20261215-SCP0049HJS] 해시 표를 기준 품목(GT_SCP0049_STD_ITEM) 쪽으로 만듦. 예전 = 라인 배정 원본 46만 행으로 해시 표를 만듦 */~' || CHR(10);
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
        || q'~            SELECT LE.DIVISION_ID~' || CHR(10);
    v_cnt := cnt(v_new, v_old);
    IF v_cnt = 1 THEN
        v_p := DBMS_LOB.INSTR(v_new, v_old);
        v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    ELSE
        /* [1945 보완] 클라우드 원문에는 사내 원문 주석 '여기부터' 가 없어 문장 전체가 맞지 않음(1930 회신 -20011).
           바꾸는 줄은 마지막 SELECT 줄 1줄뿐이라 그 줄만 찾아 바꿈. */
        v_o2 := SUBSTR(v_old, INSTR(v_old, CHR(10), -1, 2) + 1);
        v_r2 := SUBSTR(v_rep, INSTR(v_rep, CHR(10), -1, 2) + 1);
        v_cnt := 0;
        v_q := 0;
        v_q1 := 0;
        v_ca := 0;
        v_p := 1;
        LOOP
            v_p := DBMS_LOB.INSTR(v_new, v_o2, v_p);
            EXIT WHEN NVL(v_p, 0) = 0;
            v_cnt := v_cnt + 1;
            v_q := v_p;
            v_p := v_p + LENGTH(v_o2);
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('  Line Priority 월별 적재: 문장 전체 일치 0곳, SELECT 줄로 찾은 곳 ' || v_cnt || '곳');
        IF v_cnt <> 1 THEN
            show(v_old);
            RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 Line Priority 월별 적재 SELECT 줄 ' || v_cnt || '곳(1 기대). 원문 무변경');
        END IF;
        v_new := SUBSTR(v_new, 1, v_q - 1) || v_r2 || SUBSTR(v_new, v_q + LENGTH(v_o2));
        DBMS_OUTPUT.PUT_LINE('  Line Priority 월별 적재: 바꾼 줄 ' || (LENGTH(SUBSTR(v_new, 1, v_q)) - LENGTH(REPLACE(SUBSTR(v_new, 1, v_q), CHR(10))) + 1));
    END IF;
    v_old := q'~              FROM ( SELECT /*+ NO_MERGE LEADING(I TE LV) USE_HASH(TE LV) FULL(TE) */ TE.DIVISION_ID  /* [E20261215-SCP0049HJS] 해시 표를 기준 품목(GT_SCP0049_STD_ITEM_TACT) 쪽으로 만듦. 예전 = TACT TIME 원본 35만 행으로 해시 표를 만듦 */~' || CHR(10);
    v_rep := q'~              FROM ( SELECT TE.DIVISION_ID~' || CHR(10);
    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        show(v_old);
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 TACT TIME 월별 적재 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    IF cnt(v_new, c_mk) <> 0 OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) + -672 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 0, 길이). 원문 무변경');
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
    DBMS_OUTPUT.PUT_LINE('> ROLLBACK PACKAGE BODY PKG_SCP0049 · 변경 표시 0건 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;

PROMPT ##### END [2/2]
PROMPT
PROMPT ===== END 98_ROLLBACK_HJS_LOC3
SPOOL OFF
EXIT
