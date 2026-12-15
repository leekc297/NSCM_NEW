-- 90_VERIFY_DIVISION (2026-12-15 14:30 · 20번 V2, 30번 적용 뒤 사업부 81, 40, 82 별 확인 · 4차 점검과 같은 사례 + [H7] 표본 추정, 임시 표 설정)
-- ==============================================================================================================
-- 목적 : SCP0049 메인 조회(PKG_SCP0049.P_GET_CAPA) 사업부별 병목 확인
--   [H1] PKG_SCP0049 상태, 변경 표시 건수(ITEMJOIN 3, DS2 1 기대)
--   [H2] PKG 본문 마지막 적용 뒤 화면 조회 기록, 사업부별 DB 시간 최소·평균·최대
--   [H6] 임시 표 GT_SCP0049* 인덱스, 실행계획에서 쓰는 문장 수
--   [D81A]~[D82ALL] 사업부 81, 40, 82 각각 묶음 A, ALL 1회씩 실행. 프로시저 시간, 결과 읽기 시간, 임시 표 행 수,
--        세션 통계 차이(읽은 블록, 블록 변경, redo, undo, 임시 공간 쓰기), 세션 대기 차이, 문장별 소요(CPU, 디스크, 클러스터, 동시성), 상위 2문장 실행계획
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일(SCM_MGR). 결과는 전부 DBMS_OUTPUT 으로 나옴
-- 결과 : 실행 폴더의 UI_SCP0049_20261215_1430_RESULT.log 파일 1개를 회신
-- DB 변경 없음 : 프로시저 COMMIT 막기 + 사례마다 ROLLBACK. 임시 표 행은 세션 종료 때 사라짐
-- 사례 조건 = 화면 로그 조건(기준일 20261213, 202612~202712, 월 단위, 라인·택트·수율 Y). 사업부, 묶음만 바꿈
-- ==============================================================================================================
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
SPOOL UI_SCP0049_20261215_1430_RESULT.log APPEND
PROMPT
PROMPT ===== START UI_SCP0049_20261215_1430

PROMPT
PROMPT ===== [H0] 스키마 고정, COMMIT 막기, 행 단위 실행 통계 켬
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
ALTER SESSION DISABLE COMMIT IN PROCEDURE;
ALTER SESSION SET STATISTICS_LEVEL = ALL;
PROMPT ===== END [H0]

PROMPT
PROMPT ===== [H1] 클라우드 PKG_SCP0049 상태와 이번 변경 표시
DECLARE
    V_CNT NUMBER;
BEGIN
    FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
                FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE) LOOP
        DBMS_OUTPUT.PUT_LINE('[H1] ' || RPAD(R.OBJECT_TYPE, 14) || ' ' || R.STATUS || ' LAST_DDL = ' || R.LAST_DDL);
    END LOOP;
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049ITEMJOIN]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049ITEMJOIN] 건수 = ' || V_CNT || ' (3 기대)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049DS2]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049DS2] 건수 = ' || V_CNT || ' (1 기대)');
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H1] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [H1]
PROMPT
PROMPT ===== [H7] 표본 추정, 임시 표 되돌림 기록 설정과 임시 표 통계
DECLARE
    V_TXT VARCHAR2(400 CHAR);
    V_RC  SYS_REFCURSOR;
BEGIN
    BEGIN
        OPEN V_RC FOR q'[SELECT RPAD(NAME, 34) || ' = ' || VALUE || ' 기본값 ' || ISDEFAULT FROM V$PARAMETER
                          WHERE NAME IN ('optimizer_dynamic_sampling', 'temp_undo_enabled', 'optimizer_features_enable', 'compatible',
                                         'optimizer_adaptive_statistics', 'optimizer_adaptive_plans', 'pga_aggregate_target', 'cluster_database') ORDER BY NAME]';
        LOOP FETCH V_RC INTO V_TXT; EXIT WHEN V_RC%NOTFOUND; DBMS_OUTPUT.PUT_LINE('[H7] 설정 ' || V_TXT); END LOOP;
        CLOSE V_RC;
    EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H7] 설정 조회 못함 ' || SQLERRM);
    END;
    DBMS_OUTPUT.PUT_LINE('[H7] 통계 수집 기본 GLOBAL_TEMP_TABLE_STATS = ' || DBMS_STATS.GET_PREFS('GLOBAL_TEMP_TABLE_STATS'));
    FOR R IN (SELECT TABLE_NAME, NVL(SCOPE, '-') AS SCOPE, NVL(TO_CHAR(NUM_ROWS), '없음') AS NR,
                     NVL(TO_CHAR(LAST_ANALYZED, 'YYYY-MM-DD HH24:MI'), '없음') AS LA, NVL(STATTYPE_LOCKED, '-') AS LK
                FROM ALL_TAB_STATISTICS
               WHERE OWNER = 'SCM_MGR' AND TABLE_NAME IN ('GT_SCP0049_ALL', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD',
                                                         'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP')
               ORDER BY TABLE_NAME, SCOPE) LOOP
        DBMS_OUTPUT.PUT_LINE('[H7] 통계 ' || RPAD(R.TABLE_NAME, 28) || ' 범위 ' || RPAD(R.SCOPE, 7) || ' 행수 ' || R.NR || ' 수집 ' || R.LA || ' 잠금 ' || R.LK);
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H7] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [H7]

PROMPT
PROMPT ===== [H2] PKG 본문 마지막 적용(20번) 뒤 화면 조회 기록(DB 호출 시간, 화면 전체 시간)
-- SCM_COM_SQL_LOG 는 최근 300,000행 안에서만 찾음(LOG_SEQ 범위)
DECLARE
    V_DDL  DATE;
    V_MAX  NUMBER;
    V_N    NUMBER := 0;
BEGIN
    SELECT LAST_DDL_TIME INTO V_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    DBMS_OUTPUT.PUT_LINE('[H2] 기준 시각(PKG 본문 LAST_DDL) = ' || TO_CHAR(V_DDL, 'YYYY-MM-DD HH24:MI:SS'));
    SELECT MAX(LOG_SEQ) INTO V_MAX FROM SCM_COM_SQL_LOG;
    FOR R IN (SELECT L.LOG_SEQ, TO_CHAR(L.EXECUTE_TIME, 'MM-DD HH24:MI:SS') AS T, L.ELAPSED_MS, L.RESULT_COUNT, L.CREATED_BY
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 2) AS P_FROM
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 3) AS P_TO
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 4) AS P_DIV
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 5) AS P_GRP
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 14) AS P_BUCKET
                   , DBMS_LOB.SUBSTR(L.EXCEPTION, 120, 1) AS EXC
                FROM SCM_COM_SQL_LOG L
               WHERE L.LOG_SEQ > V_MAX - 300000
                 AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                 AND L.EXECUTE_TIME >= CAST(V_DDL AS TIMESTAMP)
                 AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%PKG\_SCP0049.P\_GET\_CAPA%' ESCAPE '\'
               ORDER BY L.LOG_SEQ DESC
               FETCH FIRST 60 ROWS ONLY) LOOP
        V_N := V_N + 1;
        DBMS_OUTPUT.PUT_LINE('[H2] SQL_LOG ' || R.LOG_SEQ || ' ' || R.T || ' DB_MS = ' || R.ELAPSED_MS || ' ROWS = ' || R.RESULT_COUNT
                             || ' DIV = ' || R.P_DIV || ' GRP = ' || R.P_GRP || ' ' || R.P_FROM || '~' || R.P_TO || ' BUCKET = ' || R.P_BUCKET
                             || ' USER = ' || R.CREATED_BY || CASE WHEN R.EXC IS NOT NULL THEN ' EXC = ' || R.EXC END);
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[H2] SQL_LOG 건수 = ' || V_N);
    FOR R IN (SELECT P_DIV, P_GRP, COUNT(*) AS CNT, MIN(ELAPSED_MS) AS MN, ROUND(AVG(ELAPSED_MS)) AS AV, MAX(ELAPSED_MS) AS MX
                FROM (SELECT L.ELAPSED_MS
                           , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 4) AS P_DIV
                           , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 5) AS P_GRP
                        FROM SCM_COM_SQL_LOG L
                       WHERE L.LOG_SEQ > V_MAX - 300000
                         AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                         AND L.EXECUTE_TIME >= CAST(V_DDL AS TIMESTAMP)
                         AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%PKG\_SCP0049.P\_GET\_CAPA%' ESCAPE '\')
               GROUP BY P_DIV, P_GRP ORDER BY P_DIV, P_GRP) LOOP
        DBMS_OUTPUT.PUT_LINE('[H2] 사업부별 DIV = ' || R.P_DIV || ' GRP = ' || R.P_GRP || ' 건수 = ' || R.CNT || ' DB_MS 최소 ' || R.MN || ' 평균 ' || R.AV || ' 최대 ' || R.MX);
    END LOOP;
    V_N := 0;
    FOR R IN (SELECT TO_CHAR(L.CREATION_DATE, 'MM-DD HH24:MI:SS') AS T, L.MNU_BTN_CD, L.SHT_NM, L.CREATED_BY
                   , ROUND((CAST(L.TRNM_END_DTM AS DATE) - CAST(L.TRNM_ST_DTM AS DATE)) * 86400, 1) AS TOTAL_SEC
                   , ROUND((CAST(L.DB_TRNM_END_DTM AS DATE) - CAST(L.DB_TRNM_ST_DTM AS DATE)) * 86400, 1) AS DB_SEC
                   , SUBSTR(TRIM(L.EXCT_MSG_CTN), 1, 120) AS EXC
                FROM SCM_COM_SYS_LOG L
               WHERE L.MNU_ID = 'SCP0049'
                 AND L.CREATION_DATE >= V_DDL
               ORDER BY L.CREATION_DATE DESC
               FETCH FIRST 40 ROWS ONLY) LOOP
        V_N := V_N + 1;
        DBMS_OUTPUT.PUT_LINE('[H2] SYS_LOG ' || R.T || ' BTN = ' || R.MNU_BTN_CD || ' SHEET = ' || R.SHT_NM
                             || ' TOTAL_SEC = ' || R.TOTAL_SEC || ' DB_SEC = ' || R.DB_SEC || ' USER = ' || R.CREATED_BY
                             || CASE WHEN R.EXC IS NOT NULL THEN ' EXC = ' || R.EXC END);
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[H2] SYS_LOG 건수 = ' || V_N);
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H2] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [H2]

PROMPT
PROMPT
PROMPT ===== [H6] 임시 표 GT_SCP0049* 인덱스, 실행계획에서 쓰는 문장 수
DECLARE
    V_N   NUMBER;
    V_TXT VARCHAR2(400 CHAR);
BEGIN
    FOR R IN (SELECT I.TABLE_NAME, I.INDEX_NAME, I.UNIQUENESS, I.STATUS
                   , LISTAGG(C.COLUMN_NAME, ', ') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) AS COLS
                FROM ALL_INDEXES I
                JOIN ALL_IND_COLUMNS C ON C.INDEX_OWNER = I.OWNER AND C.INDEX_NAME = I.INDEX_NAME
               WHERE I.TABLE_OWNER = 'SCM_MGR' AND I.TABLE_NAME LIKE 'GT\_SCP0049%' ESCAPE '\'
               GROUP BY I.TABLE_NAME, I.INDEX_NAME, I.UNIQUENESS, I.STATUS
               ORDER BY I.TABLE_NAME, I.INDEX_NAME) LOOP
        DBMS_OUTPUT.PUT_LINE('[H6] ' || RPAD(R.TABLE_NAME, 28) || ' ' || RPAD(R.INDEX_NAME, 32) || ' ' || R.UNIQUENESS || ' ' || R.STATUS || ' (' || R.COLS || ')');
        V_N := 0;
        FOR S IN (SELECT DISTINCT Q.SQL_ID FROM V$SQL Q
                   WHERE Q.PARSING_SCHEMA_NAME = 'SCM_MGR' AND Q.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\' AND ROWNUM <= 2000) LOOP
            FOR P IN (SELECT 1 FROM V$SQL_PLAN WHERE SQL_ID = S.SQL_ID AND OBJECT_OWNER = 'SCM_MGR' AND OBJECT_NAME = R.INDEX_NAME AND ROWNUM = 1) LOOP
                V_N := V_N + 1;
                IF V_N <= 20 THEN
                    SELECT MAX(SUBSTR(REGEXP_REPLACE(SQL_TEXT, '\s+', ' '), 1, 150)) INTO V_TXT FROM V$SQL WHERE SQL_ID = S.SQL_ID;
                    DBMS_OUTPUT.PUT_LINE('[H6]     ' || S.SQL_ID || ' ' || V_TXT);
                END IF;
            END LOOP;
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('[H6]     실행계획 사용 문장 수 = ' || V_N);
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[H6] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [H6]

PROMPT
PROMPT ===== [D81A] 사업부 81 묶음 A 1회 실행: 단계 시간, 문장별 소요(CPU, 디스크, 클러스터, 동시성), 세션 대기, 세션 통계, 상위 2문장 실행계획
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    B_ELA T_NUM; B_EXE T_NUM; B_GET T_NUM; B_ROW T_NUM; B_CPU T_NUM; B_IO T_NUM; B_CL T_NUM; B_CC T_NUM; B_RD T_NUM;
    TYPE T_REC IS RECORD (K VARCHAR2(40), SQL_ID VARCHAR2(13), CHILD NUMBER, LINE NUMBER, D_ELA NUMBER, D_EXE NUMBER, D_GET NUMBER, D_ROW NUMBER
                        , D_CPU NUMBER, D_IO NUMBER, D_CL NUMBER, D_CC NUMBER, D_RD NUMBER, TXT VARCHAR2(400 CHAR));
    TYPE T_TAB IS TABLE OF T_REC INDEX BY PLS_INTEGER;
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    TYPE T_NT IS TABLE OF NUMBER;
    V_T      T_TAB;
    V_TMP    T_REC;
    V_OID    NUMBER;
    V_24     SYS_REFCURSOR;
    V_25     SYS_REFCURSOR;
    V_26     SYS_REFCURSOR;
    V_27     SYS_REFCURSOR;
    V_CUR    INTEGER;
    V_COLS   INTEGER;
    V_DESC   DBMS_SQL.DESC_TAB2;
    V_ROWS   NUMBER;
    V_CNT    NUMBER;
    V_T0     NUMBER;
    V_T1     NUMBER;
    V_T2     NUMBER;
    V_N      PLS_INTEGER := 0;
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_W1 T_NT; E_N2 T_VC; E_V2 T_NT; E_W2 T_NT;
    M_S  T_NUM; M_E T_NUM; M_W T_NUM;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT     T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
    C_STAT CONSTANT VARCHAR2(2000) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN ('
        || '''session logical reads'', ''db block changes'', ''redo size'', ''undo change vector size'', ''physical reads'', ''physical writes direct temporary tablespace'', '
        || '''CPU used by this session'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''gc cr blocks received'', ''gc current blocks received'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    CURSOR C_SQL IS
        SELECT S.SQL_ID || ':' || S.CHILD_NUMBER AS K, S.SQL_ID, S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.EXECUTIONS, S.BUFFER_GETS, S.ROWS_PROCESSED
             , S.CPU_TIME, S.USER_IO_WAIT_TIME, S.CLUSTER_WAIT_TIME, S.CONCURRENCY_WAIT_TIME, S.DISK_READS
             , SUBSTR(REPLACE(REPLACE(S.SQL_TEXT, CHR(10), ' '), CHR(13), ' '), 1, 90) AS TXT
          FROM V$SQL S
         WHERE S.PARSING_SCHEMA_NAME = 'SCM_MGR'
           AND (S.PROGRAM_ID = V_OID OR S.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\')
           AND S.SQL_TEXT NOT LIKE '%V$SQL%'
           AND S.SQL_TEXT NOT LIKE 'DECLARE%';
    FUNCTION SEC(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0) / 1000000, 'FM99990.00'), 7); END;
BEGIN
    SELECT OBJECT_ID INTO V_OID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    FOR S IN C_SQL LOOP
        B_ELA(S.K) := S.ELAPSED_TIME; B_EXE(S.K) := S.EXECUTIONS; B_GET(S.K) := S.BUFFER_GETS; B_ROW(S.K) := S.ROWS_PROCESSED;
        B_CPU(S.K) := S.CPU_TIME; B_IO(S.K) := S.USER_IO_WAIT_TIME; B_CL(S.K) := S.CLUSTER_WAIT_TIME; B_CC(S.K) := S.CONCURRENCY_WAIT_TIME; B_RD(S.K) := S.DISK_READS;
    END LOOP;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] 세션 통계 조회 못함 ' || SQLERRM); END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1, E_W1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] 세션 대기 조회 못함 ' || SQLERRM); END;
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202712'
      , P_DIVISION_ID => '81'
      , P_GROUP => 'A'
      , P_PLANT_ID => 'ALL'
      , P_FACTORY_ID => 'ALL'
      , P_VERSION_ID => 'Current'
      , P_LINE_ID => 'ALL'
      , P_OPERATION_ID => 'ALL'
      , P_MODEL_ID => 'ALL'
      , P_ITEM_ID => 'ALL'
      , P_NICK_NAME => 'ALL'
      , P_BUCKET => 'M'
      , P_CHECK_LOSS => 'N'
      , P_CHECK_LINE => 'Y'
      , P_CHECK_TACT => 'Y'
      , P_CHECK_YIELD => 'Y'
      , P_CHECK_EMPTY => 'N'
      , P_USER_ID => NULL
      , P_USER_AUTH => 'ADMIN'
      , P_SEARCH_TYPE => 'CAPA'
      , P_DEBUG_MODE => 'F'
      , O_RC => V_24
      , O_RC2 => V_25
      , O_RC3 => V_26
      , O_RESULT_CURSOR => V_27
    );
    V_T1 := DBMS_UTILITY.GET_TIME;
    V_ROWS := 0;
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP
        V_ROWS := V_ROWS + 1;
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T2 := DBMS_UTILITY.GET_TIME;
    BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2, E_W2; EXCEPTION WHEN OTHERS THEN NULL; END;
    DBMS_OUTPUT.PUT_LINE('[D81A] 사업부 81 묶음 A O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[D81A] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[D81A] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
        DBMS_OUTPUT.PUT_LINE('[D81A] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
    END LOOP;
    /* 세션 통계 차이 */
    IF S_N1 IS NOT NULL AND S_N2 IS NOT NULL THEN
        FOR I IN 1 .. S_N1.COUNT LOOP M_S(S_N1(I)) := S_V1(I); END LOOP;
        FOR I IN 1 .. S_N2.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('[D81A] 세션통계 ' || RPAD(S_N2(I), 46) || ' = ' || (S_V2(I) - CASE WHEN M_S.EXISTS(S_N2(I)) THEN M_S(S_N2(I)) ELSE 0 END));
        END LOOP;
    END IF;
    /* 세션 대기 차이(0.05초 이상) */
    IF E_N1 IS NOT NULL AND E_N2 IS NOT NULL THEN
        FOR I IN 1 .. E_N1.COUNT LOOP M_E(E_N1(I)) := E_V1(I); M_W(E_N1(I)) := E_W1(I); END LOOP;
        FOR I IN 1 .. E_N2.COUNT LOOP
            IF E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                DBMS_OUTPUT.PUT_LINE('[D81A] 세션대기 ' || RPAD(E_N2(I), 46) || ' 초 = ' || SEC(E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END)
                                     || ' 횟수 = ' || (E_W2(I) - CASE WHEN M_W.EXISTS(E_N2(I)) THEN M_W(E_N2(I)) ELSE 0 END));
            END IF;
        END LOOP;
    END IF;
    FOR S IN C_SQL LOOP
        V_TMP.D_ELA := S.ELAPSED_TIME - CASE WHEN B_ELA.EXISTS(S.K) THEN B_ELA(S.K) ELSE 0 END;
        V_TMP.D_EXE := S.EXECUTIONS   - CASE WHEN B_EXE.EXISTS(S.K) THEN B_EXE(S.K) ELSE 0 END;
        IF V_TMP.D_EXE > 0 OR V_TMP.D_ELA > 0 THEN
            V_N := V_N + 1;
            V_TMP.K := S.K; V_TMP.SQL_ID := S.SQL_ID; V_TMP.CHILD := S.CHILD_NUMBER; V_TMP.LINE := S.PROGRAM_LINE#;
            V_TMP.D_GET := S.BUFFER_GETS - CASE WHEN B_GET.EXISTS(S.K) THEN B_GET(S.K) ELSE 0 END;
            V_TMP.D_ROW := S.ROWS_PROCESSED - CASE WHEN B_ROW.EXISTS(S.K) THEN B_ROW(S.K) ELSE 0 END;
            V_TMP.D_CPU := S.CPU_TIME - CASE WHEN B_CPU.EXISTS(S.K) THEN B_CPU(S.K) ELSE 0 END;
            V_TMP.D_IO  := S.USER_IO_WAIT_TIME - CASE WHEN B_IO.EXISTS(S.K) THEN B_IO(S.K) ELSE 0 END;
            V_TMP.D_CL  := S.CLUSTER_WAIT_TIME - CASE WHEN B_CL.EXISTS(S.K) THEN B_CL(S.K) ELSE 0 END;
            V_TMP.D_CC  := S.CONCURRENCY_WAIT_TIME - CASE WHEN B_CC.EXISTS(S.K) THEN B_CC(S.K) ELSE 0 END;
            V_TMP.D_RD  := S.DISK_READS - CASE WHEN B_RD.EXISTS(S.K) THEN B_RD(S.K) ELSE 0 END;
            V_TMP.TXT := S.TXT;
            V_T(V_N) := V_TMP;
        END IF;
    END LOOP;
    FOR I IN 1 .. V_N LOOP
        FOR J IN I + 1 .. V_N LOOP
            IF V_T(J).D_ELA > V_T(I).D_ELA THEN V_TMP := V_T(I); V_T(I) := V_T(J); V_T(J) := V_TMP; END IF;
        END LOOP;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D81A] 이번 실행 문장 수 = ' || V_N || ' (소요 큰 순 상위 20)');
    DBMS_OUTPUT.PUT_LINE('[D81A] 순위 | PKG줄 | SQL_ID:CHILD | 실행 | 소요초 | CPU초 | 디스크초 | 클러스터초 | 동시성초 | 읽은블록 | 디스크블록 | 처리행 | 문장 앞부분');
    FOR I IN 1 .. LEAST(V_N, 20) LOOP
        DBMS_OUTPUT.PUT_LINE('[D81A] ' || LPAD(I, 2) || ' | ' || LPAD(NVL(TO_CHAR(V_T(I).LINE), '-'), 6) || ' | ' || RPAD(V_T(I).K, 16)
                             || ' | ' || LPAD(V_T(I).D_EXE, 4) || ' | ' || SEC(V_T(I).D_ELA) || ' | ' || SEC(V_T(I).D_CPU) || ' | ' || SEC(V_T(I).D_IO)
                             || ' | ' || SEC(V_T(I).D_CL) || ' | ' || SEC(V_T(I).D_CC)
                             || ' | ' || LPAD(V_T(I).D_GET, 9) || ' | ' || LPAD(V_T(I).D_RD, 7) || ' | ' || LPAD(V_T(I).D_ROW, 7) || ' | ' || V_T(I).TXT);
    END LOOP;
    FOR I IN 1 .. LEAST(V_N, 2) LOOP
        DBMS_OUTPUT.PUT_LINE('[D81A] ===== 실행계획 ' || I || '위 ' || V_T(I).K || ' PKG줄 ' || V_T(I).LINE);
        BEGIN
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(I).SQL_ID, V_T(I).CHILD, 'ALLSTATS LAST +COST -NOTE -PREDICATE'))) LOOP
                DBMS_OUTPUT.PUT_LINE('[D81A] ' || P.T);
            END LOOP;
        EXCEPTION
            WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] 실행계획 오류 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[D81A] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END [D81A]

PROMPT
PROMPT ===== [D81ALL] 사업부 81 묶음 ALL 1회 실행: 단계 시간, 문장별 소요(CPU, 디스크, 클러스터, 동시성), 세션 대기, 세션 통계, 상위 2문장 실행계획
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    B_ELA T_NUM; B_EXE T_NUM; B_GET T_NUM; B_ROW T_NUM; B_CPU T_NUM; B_IO T_NUM; B_CL T_NUM; B_CC T_NUM; B_RD T_NUM;
    TYPE T_REC IS RECORD (K VARCHAR2(40), SQL_ID VARCHAR2(13), CHILD NUMBER, LINE NUMBER, D_ELA NUMBER, D_EXE NUMBER, D_GET NUMBER, D_ROW NUMBER
                        , D_CPU NUMBER, D_IO NUMBER, D_CL NUMBER, D_CC NUMBER, D_RD NUMBER, TXT VARCHAR2(400 CHAR));
    TYPE T_TAB IS TABLE OF T_REC INDEX BY PLS_INTEGER;
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    TYPE T_NT IS TABLE OF NUMBER;
    V_T      T_TAB;
    V_TMP    T_REC;
    V_OID    NUMBER;
    V_24     SYS_REFCURSOR;
    V_25     SYS_REFCURSOR;
    V_26     SYS_REFCURSOR;
    V_27     SYS_REFCURSOR;
    V_CUR    INTEGER;
    V_COLS   INTEGER;
    V_DESC   DBMS_SQL.DESC_TAB2;
    V_ROWS   NUMBER;
    V_CNT    NUMBER;
    V_T0     NUMBER;
    V_T1     NUMBER;
    V_T2     NUMBER;
    V_N      PLS_INTEGER := 0;
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_W1 T_NT; E_N2 T_VC; E_V2 T_NT; E_W2 T_NT;
    M_S  T_NUM; M_E T_NUM; M_W T_NUM;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT     T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
    C_STAT CONSTANT VARCHAR2(2000) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN ('
        || '''session logical reads'', ''db block changes'', ''redo size'', ''undo change vector size'', ''physical reads'', ''physical writes direct temporary tablespace'', '
        || '''CPU used by this session'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''gc cr blocks received'', ''gc current blocks received'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    CURSOR C_SQL IS
        SELECT S.SQL_ID || ':' || S.CHILD_NUMBER AS K, S.SQL_ID, S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.EXECUTIONS, S.BUFFER_GETS, S.ROWS_PROCESSED
             , S.CPU_TIME, S.USER_IO_WAIT_TIME, S.CLUSTER_WAIT_TIME, S.CONCURRENCY_WAIT_TIME, S.DISK_READS
             , SUBSTR(REPLACE(REPLACE(S.SQL_TEXT, CHR(10), ' '), CHR(13), ' '), 1, 90) AS TXT
          FROM V$SQL S
         WHERE S.PARSING_SCHEMA_NAME = 'SCM_MGR'
           AND (S.PROGRAM_ID = V_OID OR S.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\')
           AND S.SQL_TEXT NOT LIKE '%V$SQL%'
           AND S.SQL_TEXT NOT LIKE 'DECLARE%';
    FUNCTION SEC(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0) / 1000000, 'FM99990.00'), 7); END;
BEGIN
    SELECT OBJECT_ID INTO V_OID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    FOR S IN C_SQL LOOP
        B_ELA(S.K) := S.ELAPSED_TIME; B_EXE(S.K) := S.EXECUTIONS; B_GET(S.K) := S.BUFFER_GETS; B_ROW(S.K) := S.ROWS_PROCESSED;
        B_CPU(S.K) := S.CPU_TIME; B_IO(S.K) := S.USER_IO_WAIT_TIME; B_CL(S.K) := S.CLUSTER_WAIT_TIME; B_CC(S.K) := S.CONCURRENCY_WAIT_TIME; B_RD(S.K) := S.DISK_READS;
    END LOOP;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81ALL] 세션 통계 조회 못함 ' || SQLERRM); END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1, E_W1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81ALL] 세션 대기 조회 못함 ' || SQLERRM); END;
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202712'
      , P_DIVISION_ID => '81'
      , P_GROUP => 'ALL'
      , P_PLANT_ID => 'ALL'
      , P_FACTORY_ID => 'ALL'
      , P_VERSION_ID => 'Current'
      , P_LINE_ID => 'ALL'
      , P_OPERATION_ID => 'ALL'
      , P_MODEL_ID => 'ALL'
      , P_ITEM_ID => 'ALL'
      , P_NICK_NAME => 'ALL'
      , P_BUCKET => 'M'
      , P_CHECK_LOSS => 'N'
      , P_CHECK_LINE => 'Y'
      , P_CHECK_TACT => 'Y'
      , P_CHECK_YIELD => 'Y'
      , P_CHECK_EMPTY => 'N'
      , P_USER_ID => NULL
      , P_USER_AUTH => 'ADMIN'
      , P_SEARCH_TYPE => 'CAPA'
      , P_DEBUG_MODE => 'F'
      , O_RC => V_24
      , O_RC2 => V_25
      , O_RC3 => V_26
      , O_RESULT_CURSOR => V_27
    );
    V_T1 := DBMS_UTILITY.GET_TIME;
    V_ROWS := 0;
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP
        V_ROWS := V_ROWS + 1;
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T2 := DBMS_UTILITY.GET_TIME;
    BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2, E_W2; EXCEPTION WHEN OTHERS THEN NULL; END;
    DBMS_OUTPUT.PUT_LINE('[D81ALL] 사업부 81 묶음 ALL O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[D81ALL] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[D81ALL] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
        DBMS_OUTPUT.PUT_LINE('[D81ALL] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
    END LOOP;
    /* 세션 통계 차이 */
    IF S_N1 IS NOT NULL AND S_N2 IS NOT NULL THEN
        FOR I IN 1 .. S_N1.COUNT LOOP M_S(S_N1(I)) := S_V1(I); END LOOP;
        FOR I IN 1 .. S_N2.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('[D81ALL] 세션통계 ' || RPAD(S_N2(I), 46) || ' = ' || (S_V2(I) - CASE WHEN M_S.EXISTS(S_N2(I)) THEN M_S(S_N2(I)) ELSE 0 END));
        END LOOP;
    END IF;
    /* 세션 대기 차이(0.05초 이상) */
    IF E_N1 IS NOT NULL AND E_N2 IS NOT NULL THEN
        FOR I IN 1 .. E_N1.COUNT LOOP M_E(E_N1(I)) := E_V1(I); M_W(E_N1(I)) := E_W1(I); END LOOP;
        FOR I IN 1 .. E_N2.COUNT LOOP
            IF E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                DBMS_OUTPUT.PUT_LINE('[D81ALL] 세션대기 ' || RPAD(E_N2(I), 46) || ' 초 = ' || SEC(E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END)
                                     || ' 횟수 = ' || (E_W2(I) - CASE WHEN M_W.EXISTS(E_N2(I)) THEN M_W(E_N2(I)) ELSE 0 END));
            END IF;
        END LOOP;
    END IF;
    FOR S IN C_SQL LOOP
        V_TMP.D_ELA := S.ELAPSED_TIME - CASE WHEN B_ELA.EXISTS(S.K) THEN B_ELA(S.K) ELSE 0 END;
        V_TMP.D_EXE := S.EXECUTIONS   - CASE WHEN B_EXE.EXISTS(S.K) THEN B_EXE(S.K) ELSE 0 END;
        IF V_TMP.D_EXE > 0 OR V_TMP.D_ELA > 0 THEN
            V_N := V_N + 1;
            V_TMP.K := S.K; V_TMP.SQL_ID := S.SQL_ID; V_TMP.CHILD := S.CHILD_NUMBER; V_TMP.LINE := S.PROGRAM_LINE#;
            V_TMP.D_GET := S.BUFFER_GETS - CASE WHEN B_GET.EXISTS(S.K) THEN B_GET(S.K) ELSE 0 END;
            V_TMP.D_ROW := S.ROWS_PROCESSED - CASE WHEN B_ROW.EXISTS(S.K) THEN B_ROW(S.K) ELSE 0 END;
            V_TMP.D_CPU := S.CPU_TIME - CASE WHEN B_CPU.EXISTS(S.K) THEN B_CPU(S.K) ELSE 0 END;
            V_TMP.D_IO  := S.USER_IO_WAIT_TIME - CASE WHEN B_IO.EXISTS(S.K) THEN B_IO(S.K) ELSE 0 END;
            V_TMP.D_CL  := S.CLUSTER_WAIT_TIME - CASE WHEN B_CL.EXISTS(S.K) THEN B_CL(S.K) ELSE 0 END;
            V_TMP.D_CC  := S.CONCURRENCY_WAIT_TIME - CASE WHEN B_CC.EXISTS(S.K) THEN B_CC(S.K) ELSE 0 END;
            V_TMP.D_RD  := S.DISK_READS - CASE WHEN B_RD.EXISTS(S.K) THEN B_RD(S.K) ELSE 0 END;
            V_TMP.TXT := S.TXT;
            V_T(V_N) := V_TMP;
        END IF;
    END LOOP;
    FOR I IN 1 .. V_N LOOP
        FOR J IN I + 1 .. V_N LOOP
            IF V_T(J).D_ELA > V_T(I).D_ELA THEN V_TMP := V_T(I); V_T(I) := V_T(J); V_T(J) := V_TMP; END IF;
        END LOOP;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D81ALL] 이번 실행 문장 수 = ' || V_N || ' (소요 큰 순 상위 20)');
    DBMS_OUTPUT.PUT_LINE('[D81ALL] 순위 | PKG줄 | SQL_ID:CHILD | 실행 | 소요초 | CPU초 | 디스크초 | 클러스터초 | 동시성초 | 읽은블록 | 디스크블록 | 처리행 | 문장 앞부분');
    FOR I IN 1 .. LEAST(V_N, 20) LOOP
        DBMS_OUTPUT.PUT_LINE('[D81ALL] ' || LPAD(I, 2) || ' | ' || LPAD(NVL(TO_CHAR(V_T(I).LINE), '-'), 6) || ' | ' || RPAD(V_T(I).K, 16)
                             || ' | ' || LPAD(V_T(I).D_EXE, 4) || ' | ' || SEC(V_T(I).D_ELA) || ' | ' || SEC(V_T(I).D_CPU) || ' | ' || SEC(V_T(I).D_IO)
                             || ' | ' || SEC(V_T(I).D_CL) || ' | ' || SEC(V_T(I).D_CC)
                             || ' | ' || LPAD(V_T(I).D_GET, 9) || ' | ' || LPAD(V_T(I).D_RD, 7) || ' | ' || LPAD(V_T(I).D_ROW, 7) || ' | ' || V_T(I).TXT);
    END LOOP;
    FOR I IN 1 .. LEAST(V_N, 2) LOOP
        DBMS_OUTPUT.PUT_LINE('[D81ALL] ===== 실행계획 ' || I || '위 ' || V_T(I).K || ' PKG줄 ' || V_T(I).LINE);
        BEGIN
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(I).SQL_ID, V_T(I).CHILD, 'ALLSTATS LAST +COST -NOTE -PREDICATE'))) LOOP
                DBMS_OUTPUT.PUT_LINE('[D81ALL] ' || P.T);
            END LOOP;
        EXCEPTION
            WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81ALL] 실행계획 오류 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[D81ALL] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END [D81ALL]

PROMPT
PROMPT ===== [D40A] 사업부 40 묶음 A 1회 실행: 단계 시간, 문장별 소요(CPU, 디스크, 클러스터, 동시성), 세션 대기, 세션 통계, 상위 2문장 실행계획
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    B_ELA T_NUM; B_EXE T_NUM; B_GET T_NUM; B_ROW T_NUM; B_CPU T_NUM; B_IO T_NUM; B_CL T_NUM; B_CC T_NUM; B_RD T_NUM;
    TYPE T_REC IS RECORD (K VARCHAR2(40), SQL_ID VARCHAR2(13), CHILD NUMBER, LINE NUMBER, D_ELA NUMBER, D_EXE NUMBER, D_GET NUMBER, D_ROW NUMBER
                        , D_CPU NUMBER, D_IO NUMBER, D_CL NUMBER, D_CC NUMBER, D_RD NUMBER, TXT VARCHAR2(400 CHAR));
    TYPE T_TAB IS TABLE OF T_REC INDEX BY PLS_INTEGER;
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    TYPE T_NT IS TABLE OF NUMBER;
    V_T      T_TAB;
    V_TMP    T_REC;
    V_OID    NUMBER;
    V_24     SYS_REFCURSOR;
    V_25     SYS_REFCURSOR;
    V_26     SYS_REFCURSOR;
    V_27     SYS_REFCURSOR;
    V_CUR    INTEGER;
    V_COLS   INTEGER;
    V_DESC   DBMS_SQL.DESC_TAB2;
    V_ROWS   NUMBER;
    V_CNT    NUMBER;
    V_T0     NUMBER;
    V_T1     NUMBER;
    V_T2     NUMBER;
    V_N      PLS_INTEGER := 0;
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_W1 T_NT; E_N2 T_VC; E_V2 T_NT; E_W2 T_NT;
    M_S  T_NUM; M_E T_NUM; M_W T_NUM;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT     T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
    C_STAT CONSTANT VARCHAR2(2000) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN ('
        || '''session logical reads'', ''db block changes'', ''redo size'', ''undo change vector size'', ''physical reads'', ''physical writes direct temporary tablespace'', '
        || '''CPU used by this session'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''gc cr blocks received'', ''gc current blocks received'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    CURSOR C_SQL IS
        SELECT S.SQL_ID || ':' || S.CHILD_NUMBER AS K, S.SQL_ID, S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.EXECUTIONS, S.BUFFER_GETS, S.ROWS_PROCESSED
             , S.CPU_TIME, S.USER_IO_WAIT_TIME, S.CLUSTER_WAIT_TIME, S.CONCURRENCY_WAIT_TIME, S.DISK_READS
             , SUBSTR(REPLACE(REPLACE(S.SQL_TEXT, CHR(10), ' '), CHR(13), ' '), 1, 90) AS TXT
          FROM V$SQL S
         WHERE S.PARSING_SCHEMA_NAME = 'SCM_MGR'
           AND (S.PROGRAM_ID = V_OID OR S.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\')
           AND S.SQL_TEXT NOT LIKE '%V$SQL%'
           AND S.SQL_TEXT NOT LIKE 'DECLARE%';
    FUNCTION SEC(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0) / 1000000, 'FM99990.00'), 7); END;
BEGIN
    SELECT OBJECT_ID INTO V_OID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    FOR S IN C_SQL LOOP
        B_ELA(S.K) := S.ELAPSED_TIME; B_EXE(S.K) := S.EXECUTIONS; B_GET(S.K) := S.BUFFER_GETS; B_ROW(S.K) := S.ROWS_PROCESSED;
        B_CPU(S.K) := S.CPU_TIME; B_IO(S.K) := S.USER_IO_WAIT_TIME; B_CL(S.K) := S.CLUSTER_WAIT_TIME; B_CC(S.K) := S.CONCURRENCY_WAIT_TIME; B_RD(S.K) := S.DISK_READS;
    END LOOP;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D40A] 세션 통계 조회 못함 ' || SQLERRM); END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1, E_W1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D40A] 세션 대기 조회 못함 ' || SQLERRM); END;
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202712'
      , P_DIVISION_ID => '40'
      , P_GROUP => 'A'
      , P_PLANT_ID => 'ALL'
      , P_FACTORY_ID => 'ALL'
      , P_VERSION_ID => 'Current'
      , P_LINE_ID => 'ALL'
      , P_OPERATION_ID => 'ALL'
      , P_MODEL_ID => 'ALL'
      , P_ITEM_ID => 'ALL'
      , P_NICK_NAME => 'ALL'
      , P_BUCKET => 'M'
      , P_CHECK_LOSS => 'N'
      , P_CHECK_LINE => 'Y'
      , P_CHECK_TACT => 'Y'
      , P_CHECK_YIELD => 'Y'
      , P_CHECK_EMPTY => 'N'
      , P_USER_ID => NULL
      , P_USER_AUTH => 'ADMIN'
      , P_SEARCH_TYPE => 'CAPA'
      , P_DEBUG_MODE => 'F'
      , O_RC => V_24
      , O_RC2 => V_25
      , O_RC3 => V_26
      , O_RESULT_CURSOR => V_27
    );
    V_T1 := DBMS_UTILITY.GET_TIME;
    V_ROWS := 0;
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP
        V_ROWS := V_ROWS + 1;
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T2 := DBMS_UTILITY.GET_TIME;
    BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2, E_W2; EXCEPTION WHEN OTHERS THEN NULL; END;
    DBMS_OUTPUT.PUT_LINE('[D40A] 사업부 40 묶음 A O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[D40A] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[D40A] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
        DBMS_OUTPUT.PUT_LINE('[D40A] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
    END LOOP;
    /* 세션 통계 차이 */
    IF S_N1 IS NOT NULL AND S_N2 IS NOT NULL THEN
        FOR I IN 1 .. S_N1.COUNT LOOP M_S(S_N1(I)) := S_V1(I); END LOOP;
        FOR I IN 1 .. S_N2.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('[D40A] 세션통계 ' || RPAD(S_N2(I), 46) || ' = ' || (S_V2(I) - CASE WHEN M_S.EXISTS(S_N2(I)) THEN M_S(S_N2(I)) ELSE 0 END));
        END LOOP;
    END IF;
    /* 세션 대기 차이(0.05초 이상) */
    IF E_N1 IS NOT NULL AND E_N2 IS NOT NULL THEN
        FOR I IN 1 .. E_N1.COUNT LOOP M_E(E_N1(I)) := E_V1(I); M_W(E_N1(I)) := E_W1(I); END LOOP;
        FOR I IN 1 .. E_N2.COUNT LOOP
            IF E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                DBMS_OUTPUT.PUT_LINE('[D40A] 세션대기 ' || RPAD(E_N2(I), 46) || ' 초 = ' || SEC(E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END)
                                     || ' 횟수 = ' || (E_W2(I) - CASE WHEN M_W.EXISTS(E_N2(I)) THEN M_W(E_N2(I)) ELSE 0 END));
            END IF;
        END LOOP;
    END IF;
    FOR S IN C_SQL LOOP
        V_TMP.D_ELA := S.ELAPSED_TIME - CASE WHEN B_ELA.EXISTS(S.K) THEN B_ELA(S.K) ELSE 0 END;
        V_TMP.D_EXE := S.EXECUTIONS   - CASE WHEN B_EXE.EXISTS(S.K) THEN B_EXE(S.K) ELSE 0 END;
        IF V_TMP.D_EXE > 0 OR V_TMP.D_ELA > 0 THEN
            V_N := V_N + 1;
            V_TMP.K := S.K; V_TMP.SQL_ID := S.SQL_ID; V_TMP.CHILD := S.CHILD_NUMBER; V_TMP.LINE := S.PROGRAM_LINE#;
            V_TMP.D_GET := S.BUFFER_GETS - CASE WHEN B_GET.EXISTS(S.K) THEN B_GET(S.K) ELSE 0 END;
            V_TMP.D_ROW := S.ROWS_PROCESSED - CASE WHEN B_ROW.EXISTS(S.K) THEN B_ROW(S.K) ELSE 0 END;
            V_TMP.D_CPU := S.CPU_TIME - CASE WHEN B_CPU.EXISTS(S.K) THEN B_CPU(S.K) ELSE 0 END;
            V_TMP.D_IO  := S.USER_IO_WAIT_TIME - CASE WHEN B_IO.EXISTS(S.K) THEN B_IO(S.K) ELSE 0 END;
            V_TMP.D_CL  := S.CLUSTER_WAIT_TIME - CASE WHEN B_CL.EXISTS(S.K) THEN B_CL(S.K) ELSE 0 END;
            V_TMP.D_CC  := S.CONCURRENCY_WAIT_TIME - CASE WHEN B_CC.EXISTS(S.K) THEN B_CC(S.K) ELSE 0 END;
            V_TMP.D_RD  := S.DISK_READS - CASE WHEN B_RD.EXISTS(S.K) THEN B_RD(S.K) ELSE 0 END;
            V_TMP.TXT := S.TXT;
            V_T(V_N) := V_TMP;
        END IF;
    END LOOP;
    FOR I IN 1 .. V_N LOOP
        FOR J IN I + 1 .. V_N LOOP
            IF V_T(J).D_ELA > V_T(I).D_ELA THEN V_TMP := V_T(I); V_T(I) := V_T(J); V_T(J) := V_TMP; END IF;
        END LOOP;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D40A] 이번 실행 문장 수 = ' || V_N || ' (소요 큰 순 상위 20)');
    DBMS_OUTPUT.PUT_LINE('[D40A] 순위 | PKG줄 | SQL_ID:CHILD | 실행 | 소요초 | CPU초 | 디스크초 | 클러스터초 | 동시성초 | 읽은블록 | 디스크블록 | 처리행 | 문장 앞부분');
    FOR I IN 1 .. LEAST(V_N, 20) LOOP
        DBMS_OUTPUT.PUT_LINE('[D40A] ' || LPAD(I, 2) || ' | ' || LPAD(NVL(TO_CHAR(V_T(I).LINE), '-'), 6) || ' | ' || RPAD(V_T(I).K, 16)
                             || ' | ' || LPAD(V_T(I).D_EXE, 4) || ' | ' || SEC(V_T(I).D_ELA) || ' | ' || SEC(V_T(I).D_CPU) || ' | ' || SEC(V_T(I).D_IO)
                             || ' | ' || SEC(V_T(I).D_CL) || ' | ' || SEC(V_T(I).D_CC)
                             || ' | ' || LPAD(V_T(I).D_GET, 9) || ' | ' || LPAD(V_T(I).D_RD, 7) || ' | ' || LPAD(V_T(I).D_ROW, 7) || ' | ' || V_T(I).TXT);
    END LOOP;
    FOR I IN 1 .. LEAST(V_N, 2) LOOP
        DBMS_OUTPUT.PUT_LINE('[D40A] ===== 실행계획 ' || I || '위 ' || V_T(I).K || ' PKG줄 ' || V_T(I).LINE);
        BEGIN
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(I).SQL_ID, V_T(I).CHILD, 'ALLSTATS LAST +COST -NOTE -PREDICATE'))) LOOP
                DBMS_OUTPUT.PUT_LINE('[D40A] ' || P.T);
            END LOOP;
        EXCEPTION
            WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D40A] 실행계획 오류 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[D40A] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END [D40A]

PROMPT
PROMPT ===== [D40ALL] 사업부 40 묶음 ALL 1회 실행: 단계 시간, 문장별 소요(CPU, 디스크, 클러스터, 동시성), 세션 대기, 세션 통계, 상위 2문장 실행계획
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    B_ELA T_NUM; B_EXE T_NUM; B_GET T_NUM; B_ROW T_NUM; B_CPU T_NUM; B_IO T_NUM; B_CL T_NUM; B_CC T_NUM; B_RD T_NUM;
    TYPE T_REC IS RECORD (K VARCHAR2(40), SQL_ID VARCHAR2(13), CHILD NUMBER, LINE NUMBER, D_ELA NUMBER, D_EXE NUMBER, D_GET NUMBER, D_ROW NUMBER
                        , D_CPU NUMBER, D_IO NUMBER, D_CL NUMBER, D_CC NUMBER, D_RD NUMBER, TXT VARCHAR2(400 CHAR));
    TYPE T_TAB IS TABLE OF T_REC INDEX BY PLS_INTEGER;
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    TYPE T_NT IS TABLE OF NUMBER;
    V_T      T_TAB;
    V_TMP    T_REC;
    V_OID    NUMBER;
    V_24     SYS_REFCURSOR;
    V_25     SYS_REFCURSOR;
    V_26     SYS_REFCURSOR;
    V_27     SYS_REFCURSOR;
    V_CUR    INTEGER;
    V_COLS   INTEGER;
    V_DESC   DBMS_SQL.DESC_TAB2;
    V_ROWS   NUMBER;
    V_CNT    NUMBER;
    V_T0     NUMBER;
    V_T1     NUMBER;
    V_T2     NUMBER;
    V_N      PLS_INTEGER := 0;
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_W1 T_NT; E_N2 T_VC; E_V2 T_NT; E_W2 T_NT;
    M_S  T_NUM; M_E T_NUM; M_W T_NUM;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT     T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
    C_STAT CONSTANT VARCHAR2(2000) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN ('
        || '''session logical reads'', ''db block changes'', ''redo size'', ''undo change vector size'', ''physical reads'', ''physical writes direct temporary tablespace'', '
        || '''CPU used by this session'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''gc cr blocks received'', ''gc current blocks received'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    CURSOR C_SQL IS
        SELECT S.SQL_ID || ':' || S.CHILD_NUMBER AS K, S.SQL_ID, S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.EXECUTIONS, S.BUFFER_GETS, S.ROWS_PROCESSED
             , S.CPU_TIME, S.USER_IO_WAIT_TIME, S.CLUSTER_WAIT_TIME, S.CONCURRENCY_WAIT_TIME, S.DISK_READS
             , SUBSTR(REPLACE(REPLACE(S.SQL_TEXT, CHR(10), ' '), CHR(13), ' '), 1, 90) AS TXT
          FROM V$SQL S
         WHERE S.PARSING_SCHEMA_NAME = 'SCM_MGR'
           AND (S.PROGRAM_ID = V_OID OR S.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\')
           AND S.SQL_TEXT NOT LIKE '%V$SQL%'
           AND S.SQL_TEXT NOT LIKE 'DECLARE%';
    FUNCTION SEC(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0) / 1000000, 'FM99990.00'), 7); END;
BEGIN
    SELECT OBJECT_ID INTO V_OID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    FOR S IN C_SQL LOOP
        B_ELA(S.K) := S.ELAPSED_TIME; B_EXE(S.K) := S.EXECUTIONS; B_GET(S.K) := S.BUFFER_GETS; B_ROW(S.K) := S.ROWS_PROCESSED;
        B_CPU(S.K) := S.CPU_TIME; B_IO(S.K) := S.USER_IO_WAIT_TIME; B_CL(S.K) := S.CLUSTER_WAIT_TIME; B_CC(S.K) := S.CONCURRENCY_WAIT_TIME; B_RD(S.K) := S.DISK_READS;
    END LOOP;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D40ALL] 세션 통계 조회 못함 ' || SQLERRM); END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1, E_W1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D40ALL] 세션 대기 조회 못함 ' || SQLERRM); END;
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202712'
      , P_DIVISION_ID => '40'
      , P_GROUP => 'ALL'
      , P_PLANT_ID => 'ALL'
      , P_FACTORY_ID => 'ALL'
      , P_VERSION_ID => 'Current'
      , P_LINE_ID => 'ALL'
      , P_OPERATION_ID => 'ALL'
      , P_MODEL_ID => 'ALL'
      , P_ITEM_ID => 'ALL'
      , P_NICK_NAME => 'ALL'
      , P_BUCKET => 'M'
      , P_CHECK_LOSS => 'N'
      , P_CHECK_LINE => 'Y'
      , P_CHECK_TACT => 'Y'
      , P_CHECK_YIELD => 'Y'
      , P_CHECK_EMPTY => 'N'
      , P_USER_ID => NULL
      , P_USER_AUTH => 'ADMIN'
      , P_SEARCH_TYPE => 'CAPA'
      , P_DEBUG_MODE => 'F'
      , O_RC => V_24
      , O_RC2 => V_25
      , O_RC3 => V_26
      , O_RESULT_CURSOR => V_27
    );
    V_T1 := DBMS_UTILITY.GET_TIME;
    V_ROWS := 0;
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP
        V_ROWS := V_ROWS + 1;
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T2 := DBMS_UTILITY.GET_TIME;
    BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2, E_W2; EXCEPTION WHEN OTHERS THEN NULL; END;
    DBMS_OUTPUT.PUT_LINE('[D40ALL] 사업부 40 묶음 ALL O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[D40ALL] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[D40ALL] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
        DBMS_OUTPUT.PUT_LINE('[D40ALL] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
    END LOOP;
    /* 세션 통계 차이 */
    IF S_N1 IS NOT NULL AND S_N2 IS NOT NULL THEN
        FOR I IN 1 .. S_N1.COUNT LOOP M_S(S_N1(I)) := S_V1(I); END LOOP;
        FOR I IN 1 .. S_N2.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('[D40ALL] 세션통계 ' || RPAD(S_N2(I), 46) || ' = ' || (S_V2(I) - CASE WHEN M_S.EXISTS(S_N2(I)) THEN M_S(S_N2(I)) ELSE 0 END));
        END LOOP;
    END IF;
    /* 세션 대기 차이(0.05초 이상) */
    IF E_N1 IS NOT NULL AND E_N2 IS NOT NULL THEN
        FOR I IN 1 .. E_N1.COUNT LOOP M_E(E_N1(I)) := E_V1(I); M_W(E_N1(I)) := E_W1(I); END LOOP;
        FOR I IN 1 .. E_N2.COUNT LOOP
            IF E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                DBMS_OUTPUT.PUT_LINE('[D40ALL] 세션대기 ' || RPAD(E_N2(I), 46) || ' 초 = ' || SEC(E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END)
                                     || ' 횟수 = ' || (E_W2(I) - CASE WHEN M_W.EXISTS(E_N2(I)) THEN M_W(E_N2(I)) ELSE 0 END));
            END IF;
        END LOOP;
    END IF;
    FOR S IN C_SQL LOOP
        V_TMP.D_ELA := S.ELAPSED_TIME - CASE WHEN B_ELA.EXISTS(S.K) THEN B_ELA(S.K) ELSE 0 END;
        V_TMP.D_EXE := S.EXECUTIONS   - CASE WHEN B_EXE.EXISTS(S.K) THEN B_EXE(S.K) ELSE 0 END;
        IF V_TMP.D_EXE > 0 OR V_TMP.D_ELA > 0 THEN
            V_N := V_N + 1;
            V_TMP.K := S.K; V_TMP.SQL_ID := S.SQL_ID; V_TMP.CHILD := S.CHILD_NUMBER; V_TMP.LINE := S.PROGRAM_LINE#;
            V_TMP.D_GET := S.BUFFER_GETS - CASE WHEN B_GET.EXISTS(S.K) THEN B_GET(S.K) ELSE 0 END;
            V_TMP.D_ROW := S.ROWS_PROCESSED - CASE WHEN B_ROW.EXISTS(S.K) THEN B_ROW(S.K) ELSE 0 END;
            V_TMP.D_CPU := S.CPU_TIME - CASE WHEN B_CPU.EXISTS(S.K) THEN B_CPU(S.K) ELSE 0 END;
            V_TMP.D_IO  := S.USER_IO_WAIT_TIME - CASE WHEN B_IO.EXISTS(S.K) THEN B_IO(S.K) ELSE 0 END;
            V_TMP.D_CL  := S.CLUSTER_WAIT_TIME - CASE WHEN B_CL.EXISTS(S.K) THEN B_CL(S.K) ELSE 0 END;
            V_TMP.D_CC  := S.CONCURRENCY_WAIT_TIME - CASE WHEN B_CC.EXISTS(S.K) THEN B_CC(S.K) ELSE 0 END;
            V_TMP.D_RD  := S.DISK_READS - CASE WHEN B_RD.EXISTS(S.K) THEN B_RD(S.K) ELSE 0 END;
            V_TMP.TXT := S.TXT;
            V_T(V_N) := V_TMP;
        END IF;
    END LOOP;
    FOR I IN 1 .. V_N LOOP
        FOR J IN I + 1 .. V_N LOOP
            IF V_T(J).D_ELA > V_T(I).D_ELA THEN V_TMP := V_T(I); V_T(I) := V_T(J); V_T(J) := V_TMP; END IF;
        END LOOP;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D40ALL] 이번 실행 문장 수 = ' || V_N || ' (소요 큰 순 상위 20)');
    DBMS_OUTPUT.PUT_LINE('[D40ALL] 순위 | PKG줄 | SQL_ID:CHILD | 실행 | 소요초 | CPU초 | 디스크초 | 클러스터초 | 동시성초 | 읽은블록 | 디스크블록 | 처리행 | 문장 앞부분');
    FOR I IN 1 .. LEAST(V_N, 20) LOOP
        DBMS_OUTPUT.PUT_LINE('[D40ALL] ' || LPAD(I, 2) || ' | ' || LPAD(NVL(TO_CHAR(V_T(I).LINE), '-'), 6) || ' | ' || RPAD(V_T(I).K, 16)
                             || ' | ' || LPAD(V_T(I).D_EXE, 4) || ' | ' || SEC(V_T(I).D_ELA) || ' | ' || SEC(V_T(I).D_CPU) || ' | ' || SEC(V_T(I).D_IO)
                             || ' | ' || SEC(V_T(I).D_CL) || ' | ' || SEC(V_T(I).D_CC)
                             || ' | ' || LPAD(V_T(I).D_GET, 9) || ' | ' || LPAD(V_T(I).D_RD, 7) || ' | ' || LPAD(V_T(I).D_ROW, 7) || ' | ' || V_T(I).TXT);
    END LOOP;
    FOR I IN 1 .. LEAST(V_N, 2) LOOP
        DBMS_OUTPUT.PUT_LINE('[D40ALL] ===== 실행계획 ' || I || '위 ' || V_T(I).K || ' PKG줄 ' || V_T(I).LINE);
        BEGIN
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(I).SQL_ID, V_T(I).CHILD, 'ALLSTATS LAST +COST -NOTE -PREDICATE'))) LOOP
                DBMS_OUTPUT.PUT_LINE('[D40ALL] ' || P.T);
            END LOOP;
        EXCEPTION
            WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D40ALL] 실행계획 오류 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[D40ALL] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END [D40ALL]

PROMPT
PROMPT ===== [D82A] 사업부 82 묶음 A 1회 실행: 단계 시간, 문장별 소요(CPU, 디스크, 클러스터, 동시성), 세션 대기, 세션 통계, 상위 2문장 실행계획
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    B_ELA T_NUM; B_EXE T_NUM; B_GET T_NUM; B_ROW T_NUM; B_CPU T_NUM; B_IO T_NUM; B_CL T_NUM; B_CC T_NUM; B_RD T_NUM;
    TYPE T_REC IS RECORD (K VARCHAR2(40), SQL_ID VARCHAR2(13), CHILD NUMBER, LINE NUMBER, D_ELA NUMBER, D_EXE NUMBER, D_GET NUMBER, D_ROW NUMBER
                        , D_CPU NUMBER, D_IO NUMBER, D_CL NUMBER, D_CC NUMBER, D_RD NUMBER, TXT VARCHAR2(400 CHAR));
    TYPE T_TAB IS TABLE OF T_REC INDEX BY PLS_INTEGER;
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    TYPE T_NT IS TABLE OF NUMBER;
    V_T      T_TAB;
    V_TMP    T_REC;
    V_OID    NUMBER;
    V_24     SYS_REFCURSOR;
    V_25     SYS_REFCURSOR;
    V_26     SYS_REFCURSOR;
    V_27     SYS_REFCURSOR;
    V_CUR    INTEGER;
    V_COLS   INTEGER;
    V_DESC   DBMS_SQL.DESC_TAB2;
    V_ROWS   NUMBER;
    V_CNT    NUMBER;
    V_T0     NUMBER;
    V_T1     NUMBER;
    V_T2     NUMBER;
    V_N      PLS_INTEGER := 0;
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_W1 T_NT; E_N2 T_VC; E_V2 T_NT; E_W2 T_NT;
    M_S  T_NUM; M_E T_NUM; M_W T_NUM;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT     T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
    C_STAT CONSTANT VARCHAR2(2000) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN ('
        || '''session logical reads'', ''db block changes'', ''redo size'', ''undo change vector size'', ''physical reads'', ''physical writes direct temporary tablespace'', '
        || '''CPU used by this session'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''gc cr blocks received'', ''gc current blocks received'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    CURSOR C_SQL IS
        SELECT S.SQL_ID || ':' || S.CHILD_NUMBER AS K, S.SQL_ID, S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.EXECUTIONS, S.BUFFER_GETS, S.ROWS_PROCESSED
             , S.CPU_TIME, S.USER_IO_WAIT_TIME, S.CLUSTER_WAIT_TIME, S.CONCURRENCY_WAIT_TIME, S.DISK_READS
             , SUBSTR(REPLACE(REPLACE(S.SQL_TEXT, CHR(10), ' '), CHR(13), ' '), 1, 90) AS TXT
          FROM V$SQL S
         WHERE S.PARSING_SCHEMA_NAME = 'SCM_MGR'
           AND (S.PROGRAM_ID = V_OID OR S.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\')
           AND S.SQL_TEXT NOT LIKE '%V$SQL%'
           AND S.SQL_TEXT NOT LIKE 'DECLARE%';
    FUNCTION SEC(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0) / 1000000, 'FM99990.00'), 7); END;
BEGIN
    SELECT OBJECT_ID INTO V_OID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    FOR S IN C_SQL LOOP
        B_ELA(S.K) := S.ELAPSED_TIME; B_EXE(S.K) := S.EXECUTIONS; B_GET(S.K) := S.BUFFER_GETS; B_ROW(S.K) := S.ROWS_PROCESSED;
        B_CPU(S.K) := S.CPU_TIME; B_IO(S.K) := S.USER_IO_WAIT_TIME; B_CL(S.K) := S.CLUSTER_WAIT_TIME; B_CC(S.K) := S.CONCURRENCY_WAIT_TIME; B_RD(S.K) := S.DISK_READS;
    END LOOP;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D82A] 세션 통계 조회 못함 ' || SQLERRM); END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1, E_W1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D82A] 세션 대기 조회 못함 ' || SQLERRM); END;
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202712'
      , P_DIVISION_ID => '82'
      , P_GROUP => 'A'
      , P_PLANT_ID => 'ALL'
      , P_FACTORY_ID => 'ALL'
      , P_VERSION_ID => 'Current'
      , P_LINE_ID => 'ALL'
      , P_OPERATION_ID => 'ALL'
      , P_MODEL_ID => 'ALL'
      , P_ITEM_ID => 'ALL'
      , P_NICK_NAME => 'ALL'
      , P_BUCKET => 'M'
      , P_CHECK_LOSS => 'N'
      , P_CHECK_LINE => 'Y'
      , P_CHECK_TACT => 'Y'
      , P_CHECK_YIELD => 'Y'
      , P_CHECK_EMPTY => 'N'
      , P_USER_ID => NULL
      , P_USER_AUTH => 'ADMIN'
      , P_SEARCH_TYPE => 'CAPA'
      , P_DEBUG_MODE => 'F'
      , O_RC => V_24
      , O_RC2 => V_25
      , O_RC3 => V_26
      , O_RESULT_CURSOR => V_27
    );
    V_T1 := DBMS_UTILITY.GET_TIME;
    V_ROWS := 0;
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP
        V_ROWS := V_ROWS + 1;
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T2 := DBMS_UTILITY.GET_TIME;
    BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2, E_W2; EXCEPTION WHEN OTHERS THEN NULL; END;
    DBMS_OUTPUT.PUT_LINE('[D82A] 사업부 82 묶음 A O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[D82A] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[D82A] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
        DBMS_OUTPUT.PUT_LINE('[D82A] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
    END LOOP;
    /* 세션 통계 차이 */
    IF S_N1 IS NOT NULL AND S_N2 IS NOT NULL THEN
        FOR I IN 1 .. S_N1.COUNT LOOP M_S(S_N1(I)) := S_V1(I); END LOOP;
        FOR I IN 1 .. S_N2.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('[D82A] 세션통계 ' || RPAD(S_N2(I), 46) || ' = ' || (S_V2(I) - CASE WHEN M_S.EXISTS(S_N2(I)) THEN M_S(S_N2(I)) ELSE 0 END));
        END LOOP;
    END IF;
    /* 세션 대기 차이(0.05초 이상) */
    IF E_N1 IS NOT NULL AND E_N2 IS NOT NULL THEN
        FOR I IN 1 .. E_N1.COUNT LOOP M_E(E_N1(I)) := E_V1(I); M_W(E_N1(I)) := E_W1(I); END LOOP;
        FOR I IN 1 .. E_N2.COUNT LOOP
            IF E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                DBMS_OUTPUT.PUT_LINE('[D82A] 세션대기 ' || RPAD(E_N2(I), 46) || ' 초 = ' || SEC(E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END)
                                     || ' 횟수 = ' || (E_W2(I) - CASE WHEN M_W.EXISTS(E_N2(I)) THEN M_W(E_N2(I)) ELSE 0 END));
            END IF;
        END LOOP;
    END IF;
    FOR S IN C_SQL LOOP
        V_TMP.D_ELA := S.ELAPSED_TIME - CASE WHEN B_ELA.EXISTS(S.K) THEN B_ELA(S.K) ELSE 0 END;
        V_TMP.D_EXE := S.EXECUTIONS   - CASE WHEN B_EXE.EXISTS(S.K) THEN B_EXE(S.K) ELSE 0 END;
        IF V_TMP.D_EXE > 0 OR V_TMP.D_ELA > 0 THEN
            V_N := V_N + 1;
            V_TMP.K := S.K; V_TMP.SQL_ID := S.SQL_ID; V_TMP.CHILD := S.CHILD_NUMBER; V_TMP.LINE := S.PROGRAM_LINE#;
            V_TMP.D_GET := S.BUFFER_GETS - CASE WHEN B_GET.EXISTS(S.K) THEN B_GET(S.K) ELSE 0 END;
            V_TMP.D_ROW := S.ROWS_PROCESSED - CASE WHEN B_ROW.EXISTS(S.K) THEN B_ROW(S.K) ELSE 0 END;
            V_TMP.D_CPU := S.CPU_TIME - CASE WHEN B_CPU.EXISTS(S.K) THEN B_CPU(S.K) ELSE 0 END;
            V_TMP.D_IO  := S.USER_IO_WAIT_TIME - CASE WHEN B_IO.EXISTS(S.K) THEN B_IO(S.K) ELSE 0 END;
            V_TMP.D_CL  := S.CLUSTER_WAIT_TIME - CASE WHEN B_CL.EXISTS(S.K) THEN B_CL(S.K) ELSE 0 END;
            V_TMP.D_CC  := S.CONCURRENCY_WAIT_TIME - CASE WHEN B_CC.EXISTS(S.K) THEN B_CC(S.K) ELSE 0 END;
            V_TMP.D_RD  := S.DISK_READS - CASE WHEN B_RD.EXISTS(S.K) THEN B_RD(S.K) ELSE 0 END;
            V_TMP.TXT := S.TXT;
            V_T(V_N) := V_TMP;
        END IF;
    END LOOP;
    FOR I IN 1 .. V_N LOOP
        FOR J IN I + 1 .. V_N LOOP
            IF V_T(J).D_ELA > V_T(I).D_ELA THEN V_TMP := V_T(I); V_T(I) := V_T(J); V_T(J) := V_TMP; END IF;
        END LOOP;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D82A] 이번 실행 문장 수 = ' || V_N || ' (소요 큰 순 상위 20)');
    DBMS_OUTPUT.PUT_LINE('[D82A] 순위 | PKG줄 | SQL_ID:CHILD | 실행 | 소요초 | CPU초 | 디스크초 | 클러스터초 | 동시성초 | 읽은블록 | 디스크블록 | 처리행 | 문장 앞부분');
    FOR I IN 1 .. LEAST(V_N, 20) LOOP
        DBMS_OUTPUT.PUT_LINE('[D82A] ' || LPAD(I, 2) || ' | ' || LPAD(NVL(TO_CHAR(V_T(I).LINE), '-'), 6) || ' | ' || RPAD(V_T(I).K, 16)
                             || ' | ' || LPAD(V_T(I).D_EXE, 4) || ' | ' || SEC(V_T(I).D_ELA) || ' | ' || SEC(V_T(I).D_CPU) || ' | ' || SEC(V_T(I).D_IO)
                             || ' | ' || SEC(V_T(I).D_CL) || ' | ' || SEC(V_T(I).D_CC)
                             || ' | ' || LPAD(V_T(I).D_GET, 9) || ' | ' || LPAD(V_T(I).D_RD, 7) || ' | ' || LPAD(V_T(I).D_ROW, 7) || ' | ' || V_T(I).TXT);
    END LOOP;
    FOR I IN 1 .. LEAST(V_N, 2) LOOP
        DBMS_OUTPUT.PUT_LINE('[D82A] ===== 실행계획 ' || I || '위 ' || V_T(I).K || ' PKG줄 ' || V_T(I).LINE);
        BEGIN
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(I).SQL_ID, V_T(I).CHILD, 'ALLSTATS LAST +COST -NOTE -PREDICATE'))) LOOP
                DBMS_OUTPUT.PUT_LINE('[D82A] ' || P.T);
            END LOOP;
        EXCEPTION
            WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D82A] 실행계획 오류 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[D82A] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END [D82A]

PROMPT
PROMPT ===== [D82ALL] 사업부 82 묶음 ALL 1회 실행: 단계 시간, 문장별 소요(CPU, 디스크, 클러스터, 동시성), 세션 대기, 세션 통계, 상위 2문장 실행계획
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    B_ELA T_NUM; B_EXE T_NUM; B_GET T_NUM; B_ROW T_NUM; B_CPU T_NUM; B_IO T_NUM; B_CL T_NUM; B_CC T_NUM; B_RD T_NUM;
    TYPE T_REC IS RECORD (K VARCHAR2(40), SQL_ID VARCHAR2(13), CHILD NUMBER, LINE NUMBER, D_ELA NUMBER, D_EXE NUMBER, D_GET NUMBER, D_ROW NUMBER
                        , D_CPU NUMBER, D_IO NUMBER, D_CL NUMBER, D_CC NUMBER, D_RD NUMBER, TXT VARCHAR2(400 CHAR));
    TYPE T_TAB IS TABLE OF T_REC INDEX BY PLS_INTEGER;
    TYPE T_VC IS TABLE OF VARCHAR2(128);
    TYPE T_NT IS TABLE OF NUMBER;
    V_T      T_TAB;
    V_TMP    T_REC;
    V_OID    NUMBER;
    V_24     SYS_REFCURSOR;
    V_25     SYS_REFCURSOR;
    V_26     SYS_REFCURSOR;
    V_27     SYS_REFCURSOR;
    V_CUR    INTEGER;
    V_COLS   INTEGER;
    V_DESC   DBMS_SQL.DESC_TAB2;
    V_ROWS   NUMBER;
    V_CNT    NUMBER;
    V_T0     NUMBER;
    V_T1     NUMBER;
    V_T2     NUMBER;
    V_N      PLS_INTEGER := 0;
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_W1 T_NT; E_N2 T_VC; E_V2 T_NT; E_W2 T_NT;
    M_S  T_NUM; M_E T_NUM; M_W T_NUM;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT     T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_RESULT', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT', 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
    C_STAT CONSTANT VARCHAR2(2000) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN ('
        || '''session logical reads'', ''db block changes'', ''redo size'', ''undo change vector size'', ''physical reads'', ''physical writes direct temporary tablespace'', '
        || '''CPU used by this session'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''gc cr blocks received'', ''gc current blocks received'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    CURSOR C_SQL IS
        SELECT S.SQL_ID || ':' || S.CHILD_NUMBER AS K, S.SQL_ID, S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.EXECUTIONS, S.BUFFER_GETS, S.ROWS_PROCESSED
             , S.CPU_TIME, S.USER_IO_WAIT_TIME, S.CLUSTER_WAIT_TIME, S.CONCURRENCY_WAIT_TIME, S.DISK_READS
             , SUBSTR(REPLACE(REPLACE(S.SQL_TEXT, CHR(10), ' '), CHR(13), ' '), 1, 90) AS TXT
          FROM V$SQL S
         WHERE S.PARSING_SCHEMA_NAME = 'SCM_MGR'
           AND (S.PROGRAM_ID = V_OID OR S.SQL_TEXT LIKE '%GT\_SCP0049%' ESCAPE '\')
           AND S.SQL_TEXT NOT LIKE '%V$SQL%'
           AND S.SQL_TEXT NOT LIKE 'DECLARE%';
    FUNCTION SEC(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0) / 1000000, 'FM99990.00'), 7); END;
BEGIN
    SELECT OBJECT_ID INTO V_OID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    FOR S IN C_SQL LOOP
        B_ELA(S.K) := S.ELAPSED_TIME; B_EXE(S.K) := S.EXECUTIONS; B_GET(S.K) := S.BUFFER_GETS; B_ROW(S.K) := S.ROWS_PROCESSED;
        B_CPU(S.K) := S.CPU_TIME; B_IO(S.K) := S.USER_IO_WAIT_TIME; B_CL(S.K) := S.CLUSTER_WAIT_TIME; B_CC(S.K) := S.CONCURRENCY_WAIT_TIME; B_RD(S.K) := S.DISK_READS;
    END LOOP;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D82ALL] 세션 통계 조회 못함 ' || SQLERRM); END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1, E_W1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D82ALL] 세션 대기 조회 못함 ' || SQLERRM); END;
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202712'
      , P_DIVISION_ID => '82'
      , P_GROUP => 'ALL'
      , P_PLANT_ID => 'ALL'
      , P_FACTORY_ID => 'ALL'
      , P_VERSION_ID => 'Current'
      , P_LINE_ID => 'ALL'
      , P_OPERATION_ID => 'ALL'
      , P_MODEL_ID => 'ALL'
      , P_ITEM_ID => 'ALL'
      , P_NICK_NAME => 'ALL'
      , P_BUCKET => 'M'
      , P_CHECK_LOSS => 'N'
      , P_CHECK_LINE => 'Y'
      , P_CHECK_TACT => 'Y'
      , P_CHECK_YIELD => 'Y'
      , P_CHECK_EMPTY => 'N'
      , P_USER_ID => NULL
      , P_USER_AUTH => 'ADMIN'
      , P_SEARCH_TYPE => 'CAPA'
      , P_DEBUG_MODE => 'F'
      , O_RC => V_24
      , O_RC2 => V_25
      , O_RC3 => V_26
      , O_RESULT_CURSOR => V_27
    );
    V_T1 := DBMS_UTILITY.GET_TIME;
    V_ROWS := 0;
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP
        V_ROWS := V_ROWS + 1;
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T2 := DBMS_UTILITY.GET_TIME;
    BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2, E_W2; EXCEPTION WHEN OTHERS THEN NULL; END;
    DBMS_OUTPUT.PUT_LINE('[D82ALL] 사업부 82 묶음 ALL O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[D82ALL] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[D82ALL] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
        DBMS_OUTPUT.PUT_LINE('[D82ALL] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
    END LOOP;
    /* 세션 통계 차이 */
    IF S_N1 IS NOT NULL AND S_N2 IS NOT NULL THEN
        FOR I IN 1 .. S_N1.COUNT LOOP M_S(S_N1(I)) := S_V1(I); END LOOP;
        FOR I IN 1 .. S_N2.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('[D82ALL] 세션통계 ' || RPAD(S_N2(I), 46) || ' = ' || (S_V2(I) - CASE WHEN M_S.EXISTS(S_N2(I)) THEN M_S(S_N2(I)) ELSE 0 END));
        END LOOP;
    END IF;
    /* 세션 대기 차이(0.05초 이상) */
    IF E_N1 IS NOT NULL AND E_N2 IS NOT NULL THEN
        FOR I IN 1 .. E_N1.COUNT LOOP M_E(E_N1(I)) := E_V1(I); M_W(E_N1(I)) := E_W1(I); END LOOP;
        FOR I IN 1 .. E_N2.COUNT LOOP
            IF E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                DBMS_OUTPUT.PUT_LINE('[D82ALL] 세션대기 ' || RPAD(E_N2(I), 46) || ' 초 = ' || SEC(E_V2(I) - CASE WHEN M_E.EXISTS(E_N2(I)) THEN M_E(E_N2(I)) ELSE 0 END)
                                     || ' 횟수 = ' || (E_W2(I) - CASE WHEN M_W.EXISTS(E_N2(I)) THEN M_W(E_N2(I)) ELSE 0 END));
            END IF;
        END LOOP;
    END IF;
    FOR S IN C_SQL LOOP
        V_TMP.D_ELA := S.ELAPSED_TIME - CASE WHEN B_ELA.EXISTS(S.K) THEN B_ELA(S.K) ELSE 0 END;
        V_TMP.D_EXE := S.EXECUTIONS   - CASE WHEN B_EXE.EXISTS(S.K) THEN B_EXE(S.K) ELSE 0 END;
        IF V_TMP.D_EXE > 0 OR V_TMP.D_ELA > 0 THEN
            V_N := V_N + 1;
            V_TMP.K := S.K; V_TMP.SQL_ID := S.SQL_ID; V_TMP.CHILD := S.CHILD_NUMBER; V_TMP.LINE := S.PROGRAM_LINE#;
            V_TMP.D_GET := S.BUFFER_GETS - CASE WHEN B_GET.EXISTS(S.K) THEN B_GET(S.K) ELSE 0 END;
            V_TMP.D_ROW := S.ROWS_PROCESSED - CASE WHEN B_ROW.EXISTS(S.K) THEN B_ROW(S.K) ELSE 0 END;
            V_TMP.D_CPU := S.CPU_TIME - CASE WHEN B_CPU.EXISTS(S.K) THEN B_CPU(S.K) ELSE 0 END;
            V_TMP.D_IO  := S.USER_IO_WAIT_TIME - CASE WHEN B_IO.EXISTS(S.K) THEN B_IO(S.K) ELSE 0 END;
            V_TMP.D_CL  := S.CLUSTER_WAIT_TIME - CASE WHEN B_CL.EXISTS(S.K) THEN B_CL(S.K) ELSE 0 END;
            V_TMP.D_CC  := S.CONCURRENCY_WAIT_TIME - CASE WHEN B_CC.EXISTS(S.K) THEN B_CC(S.K) ELSE 0 END;
            V_TMP.D_RD  := S.DISK_READS - CASE WHEN B_RD.EXISTS(S.K) THEN B_RD(S.K) ELSE 0 END;
            V_TMP.TXT := S.TXT;
            V_T(V_N) := V_TMP;
        END IF;
    END LOOP;
    FOR I IN 1 .. V_N LOOP
        FOR J IN I + 1 .. V_N LOOP
            IF V_T(J).D_ELA > V_T(I).D_ELA THEN V_TMP := V_T(I); V_T(I) := V_T(J); V_T(J) := V_TMP; END IF;
        END LOOP;
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[D82ALL] 이번 실행 문장 수 = ' || V_N || ' (소요 큰 순 상위 20)');
    DBMS_OUTPUT.PUT_LINE('[D82ALL] 순위 | PKG줄 | SQL_ID:CHILD | 실행 | 소요초 | CPU초 | 디스크초 | 클러스터초 | 동시성초 | 읽은블록 | 디스크블록 | 처리행 | 문장 앞부분');
    FOR I IN 1 .. LEAST(V_N, 20) LOOP
        DBMS_OUTPUT.PUT_LINE('[D82ALL] ' || LPAD(I, 2) || ' | ' || LPAD(NVL(TO_CHAR(V_T(I).LINE), '-'), 6) || ' | ' || RPAD(V_T(I).K, 16)
                             || ' | ' || LPAD(V_T(I).D_EXE, 4) || ' | ' || SEC(V_T(I).D_ELA) || ' | ' || SEC(V_T(I).D_CPU) || ' | ' || SEC(V_T(I).D_IO)
                             || ' | ' || SEC(V_T(I).D_CL) || ' | ' || SEC(V_T(I).D_CC)
                             || ' | ' || LPAD(V_T(I).D_GET, 9) || ' | ' || LPAD(V_T(I).D_RD, 7) || ' | ' || LPAD(V_T(I).D_ROW, 7) || ' | ' || V_T(I).TXT);
    END LOOP;
    FOR I IN 1 .. LEAST(V_N, 2) LOOP
        DBMS_OUTPUT.PUT_LINE('[D82ALL] ===== 실행계획 ' || I || '위 ' || V_T(I).K || ' PKG줄 ' || V_T(I).LINE);
        BEGIN
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(I).SQL_ID, V_T(I).CHILD, 'ALLSTATS LAST +COST -NOTE -PREDICATE'))) LOOP
                DBMS_OUTPUT.PUT_LINE('[D82ALL] ' || P.T);
            END LOOP;
        EXCEPTION
            WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D82ALL] 실행계획 오류 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[D82ALL] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END [D82ALL]

PROMPT
PROMPT ===== [H9] 되돌림, COMMIT 막기 해제, 실행 통계 원래대로
ROLLBACK;
ALTER SESSION ENABLE COMMIT IN PROCEDURE;
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
PROMPT ===== END [H9]

PROMPT
PROMPT ===== END UI_SCP0049_20261215_1430
SPOOL OFF
