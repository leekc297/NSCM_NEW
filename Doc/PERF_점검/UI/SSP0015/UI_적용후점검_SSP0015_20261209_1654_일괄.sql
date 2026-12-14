-- ==============================================================================================================
-- UI_적용후점검_SSP0015_20261209_1654 일괄 실행
-- 목적 : 클라우드에 SSP0015_PERF_CLOUD_20261209 를 적용한 뒤에도 조회가 71초 걸린 원인을 가림. 조회만 하고 끝에 ROLLBACK 함
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : 실행 폴더의 UI_SSP0015_20261209_1654_RESULT.log 파일 1개를 회신
-- 블록 오류 = ORA- 줄 또는 [키] 오류 줄. 다음 블록으로 진행함. V$, ASH 조회 권한이 없으면 그 블록만 ORA-00942 로 빠짐
-- 기준 시각 = PKG_SSP0015 본문 마지막 컴파일 시각(적용 시각). 이 시각 뒤 기록만 봄
-- ==============================================================================================================
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET LONG 100000
SET LONGCHUNKSIZE 32767
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
SET EXITCOMMIT OFF
SET COLSEP ' |~| '
WHENEVER SQLERROR CONTINUE
SPOOL UI_SSP0015_20261209_1654_RESULT.log APPEND
PROMPT
PROMPT ===== START UI_SSP0015_20261209_1654
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;

PROMPT
PROMPT ===== [A0-0] 현재 스키마 고정(파일 첫 쿼리)
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== END [A0-0]

PROMPT
PROMPT ===== [A0-1] 적용 상태
-- ==============================================================================================================
-- 확인 : BODY STATUS = VALID, ERR_CNT = 0, TEAM_CNT = 3, WHS_CNT = 2 이면 10_PATCH 5곳 적용됨
-- LAST_DDL = 아래 블록들의 기준 시각
-- ==============================================================================================================
SELECT O.OBJECT_TYPE
     , O.STATUS
     , TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261209-SSP0015TEAM]') > 0) AS TEAM_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261209-SSP0015WHS]') > 0) AS WHS_CNT
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PKG_SSP0015'
   AND O.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY')
 ORDER BY O.OBJECT_TYPE;
PROMPT
PROMPT ===== END [A0-1]

PROMPT
PROMPT ===== [A0-2] 바뀐 줄 위치
-- ==============================================================================================================
-- 확인 : 표시 줄 5건. LINE = 클라우드 본문 줄 번호. 아래 [A3] SRC_LINE 과 대조
-- ==============================================================================================================
SELECT S.LINE
     , SUBSTR(TRIM(S.TEXT), 1, 200) AS TEXT
  FROM ALL_SOURCE S
 WHERE S.OWNER = 'SCM_MGR'
   AND S.NAME = 'PKG_SSP0015'
   AND S.TYPE = 'PACKAGE BODY'
   AND (INSTR(S.TEXT, '[E20261209-SSP0015TEAM]') > 0 OR INSTR(S.TEXT, '[E20261209-SSP0015WHS]') > 0)
 ORDER BY S.LINE;
PROMPT
PROMPT ===== END [A0-2]

PROMPT
PROMPT ===== [A1] 적용 뒤 조회 호출(SCM_COM_SQL_LOG)
-- ==============================================================================================================
-- 확인 : 71초 걸린 호출이 어느 프로시저인지, 조건값, 시각. 최근 로그 300000행 안에서 찾음
-- ==============================================================================================================
WITH BASE AS (SELECT CAST(MAX(O.LAST_DDL_TIME) AS TIMESTAMP) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015' AND O.OBJECT_TYPE = 'PACKAGE BODY')
, RNG AS (SELECT MAX(X.LOG_SEQ) - 300000 AS FROM_SEQ FROM SCM_COM_SQL_LOG X)
SELECT L.LOG_SEQ
     , L.EXECUTE_TIME
     , L.ELAPSED_MS
     , L.RESULT_COUNT
     , L.CREATED_BY
     , DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1) AS SQL_TEXT
     , DBMS_LOB.SUBSTR(L.EXCEPTION, 200, 1) AS EXCEPTION
  FROM SCM_COM_SQL_LOG L
     , RNG
     , BASE
 WHERE L.LOG_SEQ > RNG.FROM_SEQ
   AND L.SQL_ID = 'com.lgcns.nscm.callProc'
   AND L.EXECUTE_TIME >= BASE.T0
   AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%PKG\_SSP0015%' ESCAPE '\'
 ORDER BY L.EXECUTE_TIME;
PROMPT
PROMPT ===== END [A1]

PROMPT
PROMPT ===== [A2] 적용 뒤 버튼별 처리 시간(SCM_COM_SYS_LOG)
-- ==============================================================================================================
-- 확인 : TOTAL_SEC 와 DB_SEC 차이. 차이가 크면 DB 밖(화면, 서버) 시간
-- ==============================================================================================================
WITH BASE AS (SELECT MAX(O.LAST_DDL_TIME) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015' AND O.OBJECT_TYPE = 'PACKAGE BODY')
SELECT L.CREATION_DATE
     , L.MNU_BTN_CD
     , L.SHT_NM
     , ROUND((CAST(L.TRNM_END_DTM AS DATE) - CAST(L.TRNM_ST_DTM AS DATE)) * 86400, 1) AS TOTAL_SEC
     , ROUND((CAST(L.DB_TRNM_END_DTM AS DATE) - CAST(L.DB_TRNM_ST_DTM AS DATE)) * 86400, 1) AS DB_SEC
     , SUBSTR(TRIM(L.EXCT_MSG_CTN), 1, 200) AS ERR_MSG
  FROM SCM_COM_SYS_LOG L
     , BASE
 WHERE L.MNU_ID = 'SSP0015'
   AND L.CREATION_DATE >= BASE.T0
   AND L.LOG_TP_CD IN ('BUTTON', 'EXCELUPLOAD')
 ORDER BY L.CREATION_DATE;
PROMPT
PROMPT ===== END [A2]

PROMPT
PROMPT ===== [A3] 적용 뒤 PKG 문장별 소요(V$SQL)
-- ==============================================================================================================
-- 확인 : SRC_LINE = 클라우드 본문 줄 번호. ELAPSED_SEC 큰 문장, CPU_SEC 와 IO_WAIT_SEC 중 어느 쪽이 큰지
-- FIRST_LOAD 가 적용 시각 뒤면 적용 뒤 새로 해석된 문장
-- ==============================================================================================================
WITH BASE AS (SELECT MAX(O.LAST_DDL_TIME) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015' AND O.OBJECT_TYPE = 'PACKAGE BODY')
SELECT S.PROGRAM_LINE# AS SRC_LINE
     , S.SQL_ID
     , S.CHILD_NUMBER
     , S.EXECUTIONS
     , ROUND(S.ELAPSED_TIME / 1000000, 2) AS ELAPSED_SEC
     , ROUND(S.ELAPSED_TIME / NULLIF(S.EXECUTIONS, 0) / 1000000, 2) AS SEC_PER_EXEC
     , ROUND(S.CPU_TIME / 1000000, 2) AS CPU_SEC
     , ROUND(S.USER_IO_WAIT_TIME / 1000000, 2) AS IO_WAIT_SEC
     , ROUND(S.CONCURRENCY_WAIT_TIME / 1000000, 2) AS CONC_WAIT_SEC
     , S.BUFFER_GETS
     , S.DISK_READS
     , S.ROWS_PROCESSED
     , S.PLAN_HASH_VALUE
     , S.FIRST_LOAD_TIME AS FIRST_LOAD
     , TO_CHAR(S.LAST_ACTIVE_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_ACT
     , SUBSTR(S.SQL_TEXT, 1, 100) AS SQL_TEXT
  FROM V$SQL S
     , BASE
 WHERE S.LAST_ACTIVE_TIME >= BASE.T0
   AND S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015' AND O.OBJECT_TYPE = 'PACKAGE BODY')
 ORDER BY S.ELAPSED_TIME DESC
 FETCH FIRST 20 ROWS ONLY;
PROMPT
PROMPT ===== END [A3]

PROMPT
PROMPT ===== [A4] 적용 뒤 PKG 실행 중 대기 종류(ASH, 1초 표본)
-- ==============================================================================================================
-- 확인 : SAMPLES = 초. EVENT = ON CPU 면 계산, db file / cell 로 시작하면 디스크 읽기
-- ==============================================================================================================
WITH BASE AS (SELECT CAST(MAX(O.LAST_DDL_TIME) AS TIMESTAMP) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015' AND O.OBJECT_TYPE = 'PACKAGE BODY')
SELECT H.SQL_ID
     , NVL(H.EVENT, 'ON CPU') AS EVENT
     , COUNT(*) AS SAMPLES
     , TO_CHAR(MIN(H.SAMPLE_TIME), 'HH24:MI:SS') AS FROM_T
     , TO_CHAR(MAX(H.SAMPLE_TIME), 'HH24:MI:SS') AS TO_T
     , COUNT(DISTINCT H.SESSION_ID || ',' || H.SESSION_SERIAL#) AS SESS_CNT
  FROM V$ACTIVE_SESSION_HISTORY H
     , BASE
 WHERE H.SAMPLE_TIME >= BASE.T0
   AND H.PLSQL_ENTRY_OBJECT_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015')
 GROUP BY H.SQL_ID
        , NVL(H.EVENT, 'ON CPU')
 ORDER BY SAMPLES DESC
 FETCH FIRST 30 ROWS ONLY;
PROMPT
PROMPT ===== END [A4]

PROMPT
PROMPT ===== [A5] 적용 뒤 상위 3문장 실행계획 단계별 시간(ASH)
-- ==============================================================================================================
-- 확인 : PLAN_LINE = 실행계획 Id. 표본이 몰린 단계와 대상 객체
-- ==============================================================================================================
WITH BASE AS (SELECT CAST(MAX(O.LAST_DDL_TIME) AS TIMESTAMP) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015' AND O.OBJECT_TYPE = 'PACKAGE BODY')
, H AS (
SELECT A.*
  FROM V$ACTIVE_SESSION_HISTORY A
     , BASE
 WHERE A.SAMPLE_TIME >= BASE.T0
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015')
   AND A.SQL_ID IS NOT NULL
)
, TOP3 AS (SELECT H.SQL_ID FROM H GROUP BY H.SQL_ID ORDER BY COUNT(*) DESC FETCH FIRST 3 ROWS ONLY)
SELECT H.SQL_ID
     , H.SQL_PLAN_HASH_VALUE AS PLAN_HASH
     , H.SQL_PLAN_LINE_ID AS PLAN_LINE
     , H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS AS OPERATION
     , (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = H.CURRENT_OBJ#) AS OBJ_NAME
     , NVL(H.EVENT, 'ON CPU') AS EVENT
     , COUNT(*) AS SAMPLES
  FROM H
 WHERE H.SQL_ID IN (SELECT TOP3.SQL_ID FROM TOP3)
 GROUP BY H.SQL_ID
        , H.SQL_PLAN_HASH_VALUE
        , H.SQL_PLAN_LINE_ID
        , H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS
        , H.CURRENT_OBJ#
        , NVL(H.EVENT, 'ON CPU')
HAVING COUNT(*) >= 2
 ORDER BY H.SQL_ID
        , SAMPLES DESC;
PROMPT
PROMPT ===== END [A5]

PROMPT
PROMPT ===== [A6] 적용 뒤 소요 상위 5문장 실행계획
-- ==============================================================================================================
-- 확인 : TABLE ACCESS STORAGE FULL, VIEW PUSHED PREDICATE 가 걸린 단계와 예상 행 수
-- ==============================================================================================================
WITH BASE AS (SELECT MAX(O.LAST_DDL_TIME) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015' AND O.OBJECT_TYPE = 'PACKAGE BODY')
SELECT T.PLAN_TABLE_OUTPUT
  FROM (SELECT S.SQL_ID
             , S.CHILD_NUMBER
          FROM V$SQL S
             , BASE
         WHERE S.LAST_ACTIVE_TIME >= BASE.T0
           AND S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0015' AND O.OBJECT_TYPE = 'PACKAGE BODY')
         ORDER BY S.ELAPSED_TIME DESC
         FETCH FIRST 5 ROWS ONLY) X
     , TABLE(DBMS_XPLAN.DISPLAY_CURSOR(X.SQL_ID, X.CHILD_NUMBER, 'TYPICAL')) T;
PROMPT
PROMPT ===== END [A6]

PROMPT
PROMPT ===== [A7] 실행계획 관련 설정 값
-- ==============================================================================================================
-- 확인 : optimizer_dynamic_sampling 값(사내 ZIOUI1 = 2)
-- ==============================================================================================================
SELECT P.NAME
     , P.VALUE
     , P.ISDEFAULT
  FROM V$PARAMETER P
 WHERE P.NAME IN ('optimizer_dynamic_sampling', 'optimizer_features_enable', 'optimizer_adaptive_plans', 'optimizer_adaptive_statistics', 'statistics_level', 'cursor_sharing', 'optimizer_mode')
 ORDER BY P.NAME;
PROMPT
PROMPT ===== END [A7]

PROMPT
PROMPT ===== [A8-0] 저장 프로시저 COMMIT 막기(재실행 전 필수)
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
ALTER SESSION DISABLE COMMIT IN PROCEDURE;
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== END [A8-0]

PROMPT
PROMPT ===== [A8-1] Shipment PSI 2회, Shipment Result 1회 재실행과 회차별 문장 소요
-- ==============================================================================================================
-- 확인 : [회차] 줄 = 조회 소요 초와 행 수. 그 아래 [문장] 줄 = 그 회차에서 0.5초 넘게 걸린 PKG 문장(줄 번호, 초, 읽기, 디스크)
-- 1회차와 2회차 차이가 크면 첫 조회 때 디스크 읽기가 원인. V$SQL 권한이 없으면 [문장] 줄 대신 [문장 생략] 줄이 나옴
-- 조건 : 사업부 40, 출하계획 최신 계획 시작일 ~ +31일(16:15 사용자 조회와 같은 방식), Shipment Result 최근 30일
-- ==============================================================================================================
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(40);
    TYPE T_TXT IS TABLE OF VARCHAR2(60) INDEX BY VARCHAR2(40);
    B_ELA T_NUM; B_GET T_NUM; B_DSK T_NUM;
    A_ELA T_NUM; A_GET T_NUM; A_DSK T_NUM; A_INF T_TXT;
    V_OK   BOOLEAN := TRUE;
    V_PL   VARCHAR2(8);
    V_TO   VARCHAR2(8) := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_FROM VARCHAR2(8) := TO_CHAR(SYSDATE - 30, 'YYYYMMDD');
    RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; RC3 SYS_REFCURSOR;
    V_CUR INTEGER; V_N NUMBER; V_T0 NUMBER; V_T1 NUMBER;
    PROCEDURE SNAP(P_ELA IN OUT T_NUM, P_GET IN OUT T_NUM, P_DSK IN OUT T_NUM, P_INF IN OUT T_TXT) IS
        RC SYS_REFCURSOR; K VARCHAR2(40); L NUMBER; E NUMBER; G NUMBER; D NUMBER; PH NUMBER;
    BEGIN
        P_ELA.DELETE; P_GET.DELETE; P_DSK.DELETE; P_INF.DELETE;
        IF NOT V_OK THEN RETURN; END IF;
        OPEN RC FOR 'SELECT S.SQL_ID || '':'' || S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.BUFFER_GETS, S.DISK_READS, S.PLAN_HASH_VALUE FROM V$SQL S'
                 || ' WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = ''SCM_MGR'' AND O.OBJECT_NAME = ''PKG_SSP0015'' AND O.OBJECT_TYPE = ''PACKAGE BODY'')';
        LOOP
            FETCH RC INTO K, L, E, G, D, PH;
            EXIT WHEN RC%NOTFOUND;
            P_ELA(K) := E; P_GET(K) := G; P_DSK(K) := D; P_INF(K) := '줄 ' || L || ', ' || K || ', 계획 ' || PH;
        END LOOP;
        CLOSE RC;
    EXCEPTION
        WHEN OTHERS THEN
            V_OK := FALSE;
            DBMS_OUTPUT.PUT_LINE('[문장 생략] V$SQL 조회 불가 : ' || SQLERRM);
    END;
    PROCEDURE DIFF(P_TAG VARCHAR2) IS
        K VARCHAR2(40);
    BEGIN
        IF NOT V_OK THEN RETURN; END IF;
        K := A_ELA.FIRST;
        WHILE K IS NOT NULL LOOP
            IF A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END >= 500000 THEN
                DBMS_OUTPUT.PUT_LINE('[문장] ' || P_TAG || ' ' || A_INF(K)
                    || ', ' || TO_CHAR((A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END) / 1000000, 'FM9999990.00') || '초'
                    || ', 읽기 ' || (A_GET(K) - CASE WHEN B_GET.EXISTS(K) THEN B_GET(K) ELSE 0 END)
                    || ', 디스크 ' || (A_DSK(K) - CASE WHEN B_DSK.EXISTS(K) THEN B_DSK(K) ELSE 0 END));
            END IF;
            K := A_ELA.NEXT(K);
        END LOOP;
    END;
BEGIN
    SAVEPOINT SP_RUN;
    SELECT MAX(PLAN_START_YYYYMMDD) INTO V_PL FROM SSP_ANL_SHIP_PLAN_40 WHERE DIVISION_ID = '40' AND PLAN_START_YYYYMMDD <= V_TO;
    FOR K IN 1 .. 2 LOOP
        SNAP(B_ELA, B_GET, B_DSK, A_INF);
        V_T0 := DBMS_UTILITY.GET_TIME;
        PKG_SSP0015.P_SSP0015_GET_SHIPMENT_PSI('40', '', '', V_PL, 'SP', V_PL, TO_CHAR(TO_DATE(V_PL, 'YYYYMMDD') + 31, 'YYYYMMDD'), 'perfchk', 'N', 'SSP0015', 'Shipment PSI(Mobility ' || CHR(38) || ' IT)', 'F', '1', 'N', 'N', 'Y', 'N', RC1, RC2, RC3);
        V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(RC1); V_N := 0;
        WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_N := V_N + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(V_CUR);
        IF RC2%ISOPEN THEN CLOSE RC2; END IF;
        IF RC3%ISOPEN THEN CLOSE RC3; END IF;
        V_T1 := DBMS_UTILITY.GET_TIME;
        DBMS_OUTPUT.PUT_LINE('[회차] SHIPMENT_PSI 계획 ' || V_PL || ' ' || K || '회차 ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00') || '초, 행 ' || V_N);
        SNAP(A_ELA, A_GET, A_DSK, A_INF);
        DIFF('PSI' || K);
    END LOOP;
    SNAP(B_ELA, B_GET, B_DSK, A_INF);
    V_T0 := DBMS_UTILITY.GET_TIME;
    PKG_SSP0015.P_SSP0015_GET_SHIPMENT_RESULT('40', NULL, NULL, V_FROM, V_TO, NULL, 'perfchk', NULL, 'N', 'N', 'N', 'N', 'Y', 'Y', V_FROM, RC1);
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(RC1); V_N := 0;
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_N := V_N + 1; END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    V_T1 := DBMS_UTILITY.GET_TIME;
    DBMS_OUTPUT.PUT_LINE('[회차] SHIPMENT_RESULT ' || V_FROM || '~' || V_TO || ' 1회차 ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00') || '초, 행 ' || V_N);
    SNAP(A_ELA, A_GET, A_DSK, A_INF);
    DIFF('RESULT1');
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[A8-1] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK TO SP_RUN;
END;
/
PROMPT
PROMPT ===== END [A8-1]

PROMPT
PROMPT ===== [A9] 되돌림
ROLLBACK;
PROMPT
PROMPT ===== END [A9]

PROMPT
PROMPT ===== [A9-1] COMMIT 막기 해제
ALTER SESSION ENABLE COMMIT IN PROCEDURE;
PROMPT
PROMPT ===== END [A9-1]

SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
PROMPT
PROMPT ===== END UI_SSP0015_20261209_1654
SPOOL OFF
