-- UI_속도점검_SCP0049_20261215_1127_2차 (2차 점검. 1차 = UI_속도점검_SCP0049_20261215_1038)
-- ==============================================================================================================
-- 목적 : 1차 회신 [U4-1] PKG_SCP0049.P_GET_CAPA 결과 읽기 130.27초(사내 0.72초) 원인 확인
--        결과 읽기 단계 = PKG_SCP0049 4537~5063행 동적 조회문(OPEN O_RC FOR V_MEXEC) 실행 시간
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일. 결과는 전부 DBMS_OUTPUT 으로 나옴(질의 결과 탭 없음)
-- 결과 : 실행 폴더의 UI_SCP0049_20261215_1127_RESULT.log 파일 1개를 회신
-- DB 변경 없음 : 프로시저 COMMIT 막기 + 끝에서 ROLLBACK. 임시 테이블 행만 생기고 세션 종료 때 사라짐
-- 소요 : 1차 회신 기준 [F1] 1건이 약 135초. 나머지 블록은 조회만 함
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
SPOOL UI_SCP0049_20261215_1127_RESULT.log APPEND
PROMPT
PROMPT ===== START UI_SCP0049_20261215_1127

PROMPT
PROMPT ===== [F0] 스키마 고정, COMMIT 막기, 행 단위 실행 통계 켬
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
ALTER SESSION DISABLE COMMIT IN PROCEDURE;
ALTER SESSION SET STATISTICS_LEVEL = ALL;
PROMPT ===== END [F0]

PROMPT
PROMPT ===== [F1] PKG_SCP0049.P_GET_CAPA 1회 실행 + 임시 테이블 건수
-- 조건 = 1차 [U4-1] 와 같음(종료월 202705)
DECLARE
    V_24         SYS_REFCURSOR;
    V_25         SYS_REFCURSOR;
    V_26         SYS_REFCURSOR;
    V_27         SYS_REFCURSOR;
    V_CUR        INTEGER;
    V_COLS       INTEGER;
    V_DESC       DBMS_SQL.DESC_TAB2;
    V_ROWS       NUMBER;
    V_CNT        NUMBER;
    V_T0         NUMBER;
    V_T1         NUMBER;
    V_T2         NUMBER;
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_GT         T_NAMES := T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT'
                                  , 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP');
BEGIN
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SCP0049.P_GET_CAPA(
        P_TODAY_YYYYMMDD => '20261213'
      , P_FROM_YYYYMM => '202612'
      , P_TO_YYYYMM => '202705'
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
    DBMS_OUTPUT.PUT_LINE('[F1] O_RC ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);
    DBMS_OUTPUT.PUT_LINE('[F1] PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));
    DBMS_OUTPUT.PUT_LINE('[F1] FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));
    FOR I IN 1 .. V_GT.COUNT LOOP
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
        DBMS_OUTPUT.PUT_LINE('[F1] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[F1] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
END;
/
PROMPT ===== END [F1]

PROMPT
PROMPT ===== [F2] 결과 읽기 조회문(4537~5063행) 실행계획과 단계별 실제 행 수
-- V$SQL, DBMS_XPLAN 권한 필요. 권한 오류면 [F2] 오류 줄이 나옴
DECLARE
    V_SQL_ID     VARCHAR2(13);
    V_CHILD      NUMBER;
    V_ELA        NUMBER;
    V_GETS       NUMBER;
    V_READS      NUMBER;
BEGIN
    SELECT SQL_ID, CHILD_NUMBER, ROUND(ELAPSED_TIME / 1000000, 2), BUFFER_GETS, DISK_READS
      INTO V_SQL_ID, V_CHILD, V_ELA, V_GETS, V_READS
      FROM ( SELECT SQL_ID, CHILD_NUMBER, ELAPSED_TIME, BUFFER_GETS, DISK_READS
               FROM V$SQL
              WHERE PARSING_SCHEMA_NAME = 'SCM_MGR'
                AND DBMS_LOB.INSTR(SQL_FULLTEXT, 'GT_SCP0049_LOOKUP LK') > 0
                AND DBMS_LOB.INSTR(SQL_FULLTEXT, 'SCM_MASTER_MANAGER_M_SN M') > 0
                AND SQL_TEXT NOT LIKE '%V$SQL%'
              ORDER BY LAST_ACTIVE_TIME DESC )
     WHERE ROWNUM = 1;
    DBMS_OUTPUT.PUT_LINE('[F2] SQL_ID = ' || V_SQL_ID || ' , CHILD = ' || V_CHILD
                         || ' , 누적 ELAPSED_SEC = ' || V_ELA || ' , BUFFER_GETS = ' || V_GETS || ' , DISK_READS = ' || V_READS);
    FOR R IN ( SELECT PLAN_TABLE_OUTPUT AS T
                 FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_SQL_ID, V_CHILD, 'ALLSTATS LAST +COST +OUTLINE +NOTE')) ) LOOP
        DBMS_OUTPUT.PUT_LINE('[F2] ' || R.T);
    END LOOP;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('[F2] 오류 V$SQL 에서 조회문을 찾지 못함');
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[F2] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [F2]

PROMPT
PROMPT ===== [F3] 옵티마이저 설정과 임시 테이블 통계 기본값
DECLARE
BEGIN
    FOR R IN ( SELECT NAME, VALUE
                 FROM V$PARAMETER
                WHERE NAME IN ('optimizer_dynamic_sampling', 'optimizer_features_enable', 'optimizer_mode'
                             , 'optimizer_adaptive_plans', 'optimizer_adaptive_statistics', 'statistics_level'
                             , 'optimizer_index_cost_adj', 'optimizer_use_sql_plan_baselines')
                ORDER BY NAME ) LOOP
        DBMS_OUTPUT.PUT_LINE('[F3] ' || RPAD(R.NAME, 34) || ' = ' || R.VALUE);
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[F3] GLOBAL_TEMP_TABLE_STATS(GT_SCP0049_ALL) = '
                         || DBMS_STATS.GET_PREFS('GLOBAL_TEMP_TABLE_STATS', 'SCM_MGR', 'GT_SCP0049_ALL'));
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[F3] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [F3]

PROMPT
PROMPT ===== [F4] 조회문 참조 테이블 통계
BEGIN
    FOR R IN ( SELECT OWNER, TABLE_NAME, NUM_ROWS, BLOCKS
                    , TO_CHAR(LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LAST_ANALYZED
                    , STALE_STATS, STATTYPE_LOCKED, SCOPE
                 FROM ALL_TAB_STATISTICS
                WHERE PARTITION_NAME IS NULL
                  AND ( ( OWNER = 'SCM_MGR' AND TABLE_NAME IN ('GT_SCP0049_ALL', 'GT_SCP0049_STD', 'GT_SCP0049_STD_ITEM_TACT'
                                                             , 'GT_SCP0049_STD_ITEM_YIELD', 'GT_SCP0049_LOOKUP'
                                                             , 'SCM_MST_SSO_USER_INFO', 'SCM_MST_SSO_DEPT_INFO') )
                     OR ( OWNER = 'FP_MGR' AND TABLE_NAME IN ('SCM_ITEM_M', 'SCM_MASTER_MANAGER_M', 'SCM_SYS_LOOKUP_VALUE') ) )
                ORDER BY OWNER, TABLE_NAME, SCOPE ) LOOP
        DBMS_OUTPUT.PUT_LINE('[F4] ' || R.OWNER || '.' || RPAD(R.TABLE_NAME, 28)
                             || ' NUM_ROWS = ' || NVL(TO_CHAR(R.NUM_ROWS), '(없음)')
                             || ' , BLOCKS = ' || NVL(TO_CHAR(R.BLOCKS), '(없음)')
                             || ' , LAST_ANALYZED = ' || NVL(R.LAST_ANALYZED, '(없음)')
                             || ' , STALE = ' || NVL(R.STALE_STATS, '-')
                             || ' , LOCKED = ' || NVL(R.STATTYPE_LOCKED, '-')
                             || ' , SCOPE = ' || NVL(R.SCOPE, '-'));
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[F4] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [F4]

PROMPT
PROMPT ===== [F5] 조회문 참조 테이블 인덱스
BEGIN
    FOR R IN ( SELECT I.TABLE_OWNER, I.TABLE_NAME, I.INDEX_NAME, I.STATUS
                    , LISTAGG(C.COLUMN_NAME, ', ') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) AS COLS
                 FROM ALL_INDEXES I
                    , ALL_IND_COLUMNS C
                WHERE C.INDEX_OWNER = I.OWNER
                  AND C.INDEX_NAME  = I.INDEX_NAME
                  AND ( ( I.TABLE_OWNER = 'SCM_MGR' AND I.TABLE_NAME IN ('SCM_MST_SSO_USER_INFO', 'SCM_MST_SSO_DEPT_INFO') )
                     OR ( I.TABLE_OWNER = 'FP_MGR' AND I.TABLE_NAME IN ('SCM_ITEM_M', 'SCM_MASTER_MANAGER_M', 'SCM_SYS_LOOKUP_VALUE') ) )
                GROUP BY I.TABLE_OWNER, I.TABLE_NAME, I.INDEX_NAME, I.STATUS
                ORDER BY I.TABLE_OWNER, I.TABLE_NAME, I.INDEX_NAME ) LOOP
        DBMS_OUTPUT.PUT_LINE('[F5] ' || R.TABLE_OWNER || '.' || RPAD(R.TABLE_NAME, 22) || ' ' || RPAD(R.INDEX_NAME, 32)
                             || ' ' || R.STATUS || ' (' || R.COLS || ')');
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[F5] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [F5]

PROMPT
PROMPT ===== [F9] 되돌림, COMMIT 막기 해제, 실행 통계 원래대로
ROLLBACK;
ALTER SESSION ENABLE COMMIT IN PROCEDURE;
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
PROMPT ===== END [F9]

PROMPT
PROMPT ===== END UI_SCP0049_20261215_1127
SPOOL OFF
