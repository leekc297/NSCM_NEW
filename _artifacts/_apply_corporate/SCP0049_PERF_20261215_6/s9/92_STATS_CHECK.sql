-- UI_속도점검_SCP0049_20261215_1705_STATS (원본 표 3개 통계 상태 점검. 읽기 전용)
-- ==============================================================================================================
-- 목적 : 클라우드 실행 계획 추정 행 수가 실제보다 작은 원본 표 3개(SCM_TACT_TIME_M, SCM_ITEM_LINE_ASSIGN_M, SCM_YIELD_M)의
--        통계 수집 시각, 통계 행 수, 실제 행 수, 오래된 통계 표시, 잠금 여부, 수집 설정을 봄
--   [S0] 표 소유 계정(ALL_TABLES)
--   [S1] 표 통계(NUM_ROWS, BLOCKS, LAST_ANALYZED, STALE_STATS, STATTYPE_LOCKED)와 실제 행 수
--   [S2] 마지막 수집 뒤 변경 건수(ALL_TAB_MODIFICATIONS)
--   [S3] 인덱스 통계(NUM_ROWS, DISTINCT_KEYS, LAST_ANALYZED, STALE_STATS)
--   [S4] 칸 통계 수집 시각 범위와 히스토그램 칸 수
--   [S5] 수집 설정(STALE_PERCENT, ESTIMATE_PERCENT, METHOD_OPT, INCREMENTAL, PUBLISH)
--   [S6] 자동 통계 수집 작업 상태(권한 없으면 '조회 못함')
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일(SCM_MGR). 결과는 DBMS_OUTPUT
-- 결과 : 실행 폴더의 UI_SCP0049_20261215_1705_RESULT.log 에 이어 씀
-- DB 변경 없음 : 조회만 함. 통계 다시 수집 문장은 맨 아래 주석(DBA 판단 뒤 실행)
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
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0049_20261215_1705_RESULT.log APPEND
PROMPT
PROMPT ===== START UI_SCP0049_20261215_1705_STATS
DECLARE
    TYPE T_NAMES IS TABLE OF VARCHAR2(30);
    V_T   T_NAMES := T_NAMES('SCM_TACT_TIME_M', 'SCM_ITEM_LINE_ASSIGN_M', 'SCM_YIELD_M');
    V_CNT NUMBER;
    V_S   VARCHAR2(400);
    V_P   T_NAMES := T_NAMES('STALE_PERCENT', 'ESTIMATE_PERCENT', 'METHOD_OPT', 'INCREMENTAL', 'PUBLISH');
BEGIN
    FOR I IN 1 .. V_T.COUNT LOOP
      FOR O IN (SELECT OWNER FROM ALL_TABLES WHERE TABLE_NAME = V_T(I) ORDER BY OWNER) LOOP
        DBMS_OUTPUT.PUT_LINE('[S0] ' || RPAD(V_T(I), 24) || ' 소유 = ' || O.OWNER);
        BEGIN
            EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || O.OWNER || '.' || V_T(I) INTO V_CNT;
        EXCEPTION WHEN OTHERS THEN V_CNT := NULL;
        END;
        FOR R IN (SELECT NUM_ROWS, BLOCKS, TO_CHAR(LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LA, STALE_STATS, STATTYPE_LOCKED
                    FROM ALL_TAB_STATISTICS
                   WHERE OWNER = O.OWNER AND TABLE_NAME = V_T(I) AND OBJECT_TYPE = 'TABLE') LOOP
            DBMS_OUTPUT.PUT_LINE('[S1] ' || RPAD(V_T(I), 24) || ' 통계행 = ' || NVL(TO_CHAR(R.NUM_ROWS), '없음') || ' , 실제행 = ' || NVL(TO_CHAR(V_CNT), '조회 못함')
                                 || ' , BLOCKS = ' || R.BLOCKS || ' , 수집 = ' || NVL(R.LA, '없음') || ' , 오래됨 = ' || NVL(R.STALE_STATS, '-')
                                 || ' , 잠금 = ' || NVL(R.STATTYPE_LOCKED, '없음'));
        END LOOP;
        FOR R IN (SELECT INSERTS, UPDATES, DELETES, TRUNCATED, TO_CHAR(TIMESTAMP, 'YYYY-MM-DD HH24:MI') AS TS
                    FROM ALL_TAB_MODIFICATIONS
                   WHERE TABLE_OWNER = O.OWNER AND TABLE_NAME = V_T(I) AND PARTITION_NAME IS NULL) LOOP
            DBMS_OUTPUT.PUT_LINE('[S2] ' || RPAD(V_T(I), 24) || ' 수집 뒤 INSERT = ' || R.INSERTS || ' , UPDATE = ' || R.UPDATES
                                 || ' , DELETE = ' || R.DELETES || ' , TRUNCATE = ' || R.TRUNCATED || ' , 기록 = ' || R.TS);
        END LOOP;
        FOR R IN (SELECT INDEX_NAME, NUM_ROWS, DISTINCT_KEYS, TO_CHAR(LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LA, STALE_STATS
                    FROM ALL_IND_STATISTICS
                   WHERE TABLE_OWNER = O.OWNER AND TABLE_NAME = V_T(I) AND OBJECT_TYPE = 'INDEX'
                   ORDER BY INDEX_NAME) LOOP
            DBMS_OUTPUT.PUT_LINE('[S3] ' || RPAD(V_T(I), 24) || ' ' || RPAD(R.INDEX_NAME, 30) || ' 통계행 = ' || NVL(TO_CHAR(R.NUM_ROWS), '없음')
                                 || ' , 키 = ' || R.DISTINCT_KEYS || ' , 수집 = ' || NVL(R.LA, '없음') || ' , 오래됨 = ' || NVL(R.STALE_STATS, '-'));
        END LOOP;
        FOR R IN (SELECT COUNT(*) AS N, SUM(CASE WHEN HISTOGRAM <> 'NONE' THEN 1 ELSE 0 END) AS H, SUM(CASE WHEN LAST_ANALYZED IS NULL THEN 1 ELSE 0 END) AS NN,
                         TO_CHAR(MIN(LAST_ANALYZED), 'YYYY-MM-DD HH24:MI') AS MN, TO_CHAR(MAX(LAST_ANALYZED), 'YYYY-MM-DD HH24:MI') AS MX
                    FROM ALL_TAB_COL_STATISTICS
                   WHERE OWNER = O.OWNER AND TABLE_NAME = V_T(I)) LOOP
            DBMS_OUTPUT.PUT_LINE('[S4] ' || RPAD(V_T(I), 24) || ' 통계 있는 칸 = ' || R.N || ' , 히스토그램 칸 = ' || R.H || ' , 수집 시각 없는 칸 = ' || R.NN
                                 || ' , 칸 수집 ' || NVL(R.MN, '없음') || ' ~ ' || NVL(R.MX, '없음'));
        END LOOP;
        FOR J IN 1 .. V_P.COUNT LOOP
            BEGIN
                V_S := DBMS_STATS.GET_PREFS(V_P(J), O.OWNER, V_T(I));
            EXCEPTION WHEN OTHERS THEN V_S := '조회 못함 ' || SQLCODE;
            END;
            DBMS_OUTPUT.PUT_LINE('[S5] ' || RPAD(V_T(I), 24) || ' ' || RPAD(V_P(J), 18) || ' = ' || V_S);
        END LOOP;
      END LOOP;
    END LOOP;
    BEGIN
        FOR R IN (SELECT CLIENT_NAME, STATUS FROM DBA_AUTOTASK_CLIENT WHERE CLIENT_NAME LIKE 'auto optimizer%') LOOP
            DBMS_OUTPUT.PUT_LINE('[S6] ' || R.CLIENT_NAME || ' = ' || R.STATUS);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[S6] 자동 통계 수집 작업 조회 못함 ' || SQLCODE);
    END;
END;
/
PROMPT ===== END UI_SCP0049_20261215_1705_STATS
SPOOL OFF
/*
-- 통계 다시 수집(DBA 판단 뒤 실행. 이 파일 F5 로는 실행되지 않음)
BEGIN
    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => '<S0 소유 계정>', TABNAME => 'SCM_TACT_TIME_M', CASCADE => TRUE, NO_INVALIDATE => FALSE);
    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => '<S0 소유 계정>', TABNAME => 'SCM_ITEM_LINE_ASSIGN_M', CASCADE => TRUE, NO_INVALIDATE => FALSE);
    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => '<S0 소유 계정>', TABNAME => 'SCM_YIELD_M', CASCADE => TRUE, NO_INVALIDATE => FALSE);
END;
/
*/
