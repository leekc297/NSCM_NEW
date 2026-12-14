-- ==============================================================================================================
-- UI_상세점검_SSP0060_20261214_1600 일괄 실행
-- 목적 : 클라우드 SSP0060 조회 10초의 병목 구간(호출, 문장, 실행계획 단계, 디스크 읽기, DB 밖)을 1회 실행으로 가림. 조회만 하고 끝에 ROLLBACK 함
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 순서 : 화면에서 SSP0060 을 1회 조회해 느린 것을 확인한 뒤 바로 실행. [B5] 가 최근 3일 로그에서 가장 느린 메인, 상세 호출 값을 읽어 다시 실행함
-- 결과 : 실행 폴더의 UI_SSP0060_DETAIL_20261214_1600_RESULT.log 파일 1개를 회신
-- 블록 오류 = ORA- 줄 또는 [키] 오류 줄. 다음 블록으로 진행함. V$, ASH 조회 권한이 없으면 그 블록만 ORA-00942 로 빠짐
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
SPOOL UI_SSP0060_DETAIL_20261214_1600_RESULT.log APPEND
PROMPT
PROMPT ===== START UI_SSP0060_DETAIL_20261214_1600
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;

PROMPT
PROMPT ===== [B0-0] 현재 스키마 고정(파일 첫 쿼리)
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== END [B0-0]

PROMPT
PROMPT ===== [B0-1] 적용 상태
-- ==============================================================================================================
-- 확인 : RUN_CNT, ESS_CNT 가 1 이상이면 12-09 적용분, VER_CNT, DTL_CNT 가 1 이상이면 12-14 적용분이 들어 있음
-- CORP_LINES_CHARS = 사내 적용본. LINES_CHARS 와 같으면 같은 원문
-- ==============================================================================================================
SELECT O.OBJECT_TYPE
     , O.STATUS
     , TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261209-SSP0060RUN]') > 0) AS RUN_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261209-SSP0060ESS]') > 0) AS ESS_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261214-SSP0060VER]') > 0) AS VER_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261214-SSP0060DTL]') > 0) AS DTL_CNT
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , '8602 / 463965' AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PKG_SSP0060'
   AND O.OBJECT_TYPE = 'PACKAGE BODY';
PROMPT
PROMPT ===== END [B0-1]

PROMPT
PROMPT ===== [B0-2] 조회 대상 표의 통계와 인덱스
-- ==============================================================================================================
-- 확인 : 사내에 있는 인덱스가 클라우드에 있는지, LAST_ANALYZED 가 오래됐는지, NUM_ROWS 규모
-- ==============================================================================================================
SELECT T.OWNER
     , T.TABLE_NAME
     , T.NUM_ROWS
     , T.BLOCKS
     , TO_CHAR(T.LAST_ANALYZED, 'YYYY-MM-DD HH24:MI:SS') AS LAST_ANALYZED
     , T.PARTITIONED
     , T.DEGREE
  FROM ALL_TABLES T
 WHERE T.OWNER IN ('SCM_MGR', 'FP_MGR')
   AND (T.TABLE_NAME IN ('SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE', 'SSP_ANL_OWMS_STOCK_C2', 'SSP_DNM_GMES_STOCK_81_82', 'SCP_ANL_PRODUCTION_PLAN', 'SSP_ANL_SHIP_PLAN_ALL', 'DM_PLN_SHIPMENT_REQ', 'SCM_STOCK_H', 'SCM_ITEM_M', 'SCM_MST_SITE_ITEM') OR T.TABLE_NAME LIKE 'GT\_0060\_%' ESCAPE '\')
 ORDER BY T.TABLE_NAME;
SELECT I.TABLE_NAME
     , I.INDEX_NAME
     , I.STATUS
     , I.VISIBILITY
     , I.DISTINCT_KEYS
     , (SELECT LISTAGG(C.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) FROM ALL_IND_COLUMNS C WHERE C.INDEX_OWNER = I.OWNER AND C.INDEX_NAME = I.INDEX_NAME) AS COLS
  FROM ALL_INDEXES I
 WHERE I.TABLE_OWNER IN ('SCM_MGR', 'FP_MGR')
   AND I.TABLE_NAME IN ('SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE', 'SSP_ANL_OWMS_STOCK_C2', 'SSP_DNM_GMES_STOCK_81_82', 'SCP_ANL_PRODUCTION_PLAN', 'SSP_ANL_SHIP_PLAN_ALL', 'DM_PLN_SHIPMENT_REQ', 'SCM_STOCK_H', 'SCM_ITEM_M', 'SCM_MST_SITE_ITEM')
 ORDER BY I.TABLE_NAME
        , I.INDEX_NAME;
PROMPT
PROMPT ===== END [B0-2]

PROMPT
PROMPT ===== [B0-3] 실행계획 설정 값과 화면 접속의 다른 값
-- ==============================================================================================================
-- 확인 : 첫 조회 = DB 설정(사내 optimizer_dynamic_sampling = 2). 둘째 조회 = 화면 서버(JDBC) 접속에서 기본값과 다른 항목, 건수
-- ==============================================================================================================
SELECT P.NAME
     , SUBSTR(P.VALUE, 1, 60) AS VALUE
     , P.ISDEFAULT
  FROM V$PARAMETER P
 WHERE P.NAME IN ('optimizer_dynamic_sampling', 'optimizer_features_enable', 'optimizer_adaptive_plans', 'optimizer_adaptive_statistics', 'statistics_level', 'cursor_sharing', 'optimizer_mode')
 ORDER BY P.NAME;
SELECT E.NAME
     , E.VALUE
     , COUNT(*) AS SESS_CNT
  FROM V$SES_OPTIMIZER_ENV E
     , V$SESSION S
 WHERE S.SID = E.SID
   AND S.PROGRAM LIKE 'JDBC%'
   AND E.ISDEFAULT = 'NO'
 GROUP BY E.NAME
        , E.VALUE
 ORDER BY E.NAME
        , E.VALUE;
PROMPT
PROMPT ===== END [B0-3]

PROMPT
PROMPT ===== [B1] 최근 3일 SSP0060 호출(SCM_COM_SQL_LOG)
-- ==============================================================================================================
-- 확인 : 10초 걸린 호출이 어느 프로시저인지, 조건값, 시각. 저장, 권한, 화면 설정 호출도 나옴. 최근 로그 500000행 안에서 0.3초 이상만 봄
-- 같은 시각에 몰린 호출이 있으면 동시 실행 영향을 봄
-- ==============================================================================================================
WITH RNG AS (SELECT MAX(X.LOG_SEQ) - 500000 AS FROM_SEQ FROM SCM_COM_SQL_LOG X)
SELECT L.LOG_SEQ
     , L.EXECUTE_TIME
     , L.ELAPSED_MS
     , L.RESULT_COUNT
     , L.SQL_ID
     , DBMS_LOB.SUBSTR(L.SQL_TEXT, 500, 1) AS SQL_TEXT
     , DBMS_LOB.SUBSTR(L.EXCEPTION, 200, 1) AS EXCEPTION
  FROM SCM_COM_SQL_LOG L
     , RNG
 WHERE L.LOG_SEQ > RNG.FROM_SEQ
   AND L.EXECUTE_TIME >= SYSDATE - 3
   AND L.ELAPSED_MS >= 300
   AND DBMS_LOB.INSTR(L.SQL_TEXT, 'SSP0060') > 0
 ORDER BY L.LOG_SEQ DESC
 FETCH FIRST 200 ROWS ONLY;
PROMPT
PROMPT ===== END [B1]

PROMPT
PROMPT ===== [B2] 최근 3일 버튼별 처리 시간(SCM_COM_SYS_LOG)
-- ==============================================================================================================
-- 확인 : TOTAL_SEC 와 DB_SEC 차이. DB_SEC 가 1 ~ 2초인데 화면이 10초면 DB 밖(서버, 전송, 화면 그리기) 시간
-- TRNM_ST_DTM, TRNM_END_DTM = 서버가 요청을 받은 시각, 응답을 마친 시각
-- ==============================================================================================================
SELECT TO_CHAR(L.TRNM_ST_DTM, 'YYYY-MM-DD HH24:MI:SS.FF2') AS ST
     , TO_CHAR(L.TRNM_END_DTM, 'HH24:MI:SS.FF2') AS ED
     , L.SHT_NM
     , L.MNU_BTN_CD
     , ROUND(EXTRACT(MINUTE FROM (L.TRNM_END_DTM - L.TRNM_ST_DTM)) * 60 + EXTRACT(SECOND FROM (L.TRNM_END_DTM - L.TRNM_ST_DTM)), 2) AS TOTAL_SEC
     , ROUND(EXTRACT(MINUTE FROM (L.DB_TRNM_END_DTM - L.DB_TRNM_ST_DTM)) * 60 + EXTRACT(SECOND FROM (L.DB_TRNM_END_DTM - L.DB_TRNM_ST_DTM)), 2) AS DB_SEC
     , SUBSTR(TRIM(L.EXCT_MSG_CTN), 1, 200) AS ERR_MSG
  FROM SCM_COM_SYS_LOG L
 WHERE L.MNU_ID = 'SSP0060'
   AND L.CREATION_DATE >= SYSDATE - 3
   AND L.LOG_TP_CD IN ('BUTTON', 'EXCELUPLOAD')
 ORDER BY L.TRNM_ST_DTM DESC
 FETCH FIRST 100 ROWS ONLY;
PROMPT
PROMPT ===== END [B2]

PROMPT
PROMPT ===== [B3] 화면이 실행한 PKG 문장별 소요(V$SQL)
-- ==============================================================================================================
-- 확인 : SRC_LINE = 클라우드 본문 줄 번호. SEC_PER_EXEC 큰 문장. CPU_SEC 와 IO_WAIT_SEC 중 어느 쪽이 큰지. MODULE 이 JDBC 면 화면 실행분
-- 같은 SQL_ID 에 CHILD_NUMBER 가 여러 개면 실행마다 계획이 갈린 문장
-- ==============================================================================================================
WITH BASE AS (SELECT MAX(O.LAST_DDL_TIME) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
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
     , S.MODULE
     , S.FIRST_LOAD_TIME AS FIRST_LOAD
     , TO_CHAR(S.LAST_ACTIVE_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_ACT
     , SUBSTR(S.SQL_TEXT, 1, 100) AS SQL_TEXT
  FROM V$SQL S
     , BASE
 WHERE S.LAST_ACTIVE_TIME >= BASE.T0
   AND S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
 ORDER BY S.ELAPSED_TIME DESC
 FETCH FIRST 40 ROWS ONLY;
PROMPT
PROMPT ===== END [B3]

PROMPT
PROMPT ===== [B4] 화면 실행 중 대기 종류와 실행계획 단계(ASH, 1초 표본)
-- ==============================================================================================================
-- 확인 : SAMPLES = 초. EVENT = ON CPU 면 계산, db file / cell 로 시작하면 디스크 읽기. 둘째 조회 PLAN_LINE = 표본이 몰린 단계, OBJ_NAME = 읽은 대상
-- ==============================================================================================================
WITH BASE AS (SELECT CAST(MAX(O.LAST_DDL_TIME) AS TIMESTAMP) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
SELECT H.SQL_ID
     , NVL(H.EVENT, 'ON CPU') AS EVENT
     , COUNT(*) AS SAMPLES
     , TO_CHAR(MIN(H.SAMPLE_TIME), 'HH24:MI:SS') AS FROM_T
     , TO_CHAR(MAX(H.SAMPLE_TIME), 'HH24:MI:SS') AS TO_T
     , COUNT(DISTINCT H.SESSION_ID || ',' || H.SESSION_SERIAL#) AS SESS_CNT
  FROM V$ACTIVE_SESSION_HISTORY H
     , BASE
 WHERE H.SAMPLE_TIME >= BASE.T0
   AND H.PLSQL_ENTRY_OBJECT_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060')
 GROUP BY H.SQL_ID
        , NVL(H.EVENT, 'ON CPU')
 ORDER BY SAMPLES DESC
 FETCH FIRST 30 ROWS ONLY;
WITH BASE AS (SELECT CAST(MAX(O.LAST_DDL_TIME) AS TIMESTAMP) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
, H AS (
SELECT A.*
  FROM V$ACTIVE_SESSION_HISTORY A
     , BASE
 WHERE A.SAMPLE_TIME >= BASE.T0
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060')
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
PROMPT ===== END [B4]

PROMPT
PROMPT ===== [B5-0] 저장 프로시저 COMMIT 막기(재실행 전 필수)
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
ALTER SESSION DISABLE COMMIT IN PROCEDURE;
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== END [B5-0]

PROMPT
PROMPT ===== [B5-1] 가장 느린 메인, 상세 호출 다시 실행과 회차별 문장 소요
-- ==============================================================================================================
-- 확인 : [로그 호출] = 다시 실행하는 조건과 화면 기록 소요. [회차] = 조회 소요 초. [시간 구성] = 문장 해석, 디스크 읽기, CPU 초. [문장] = 0.2초 넘은 문장(줄 번호, 초, 읽기, 디스크)
-- 1회차만 느리고 physical reads 가 크면 디스크 읽기, parse time elapsed 가 크면 문장 해석, 2회차도 느리면 실행계획이 원인
-- ==============================================================================================================
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(40);
    TYPE T_TXT IS TABLE OF VARCHAR2(60) INDEX BY VARCHAR2(40);
    B_ELA T_NUM; B_GET T_NUM; B_DSK T_NUM;
    A_ELA T_NUM; A_GET T_NUM; A_DSK T_NUM; A_INF T_TXT;
    V_OK   BOOLEAN := TRUE;
    V_TXT  VARCHAR2(4000); V_MS NUMBER; V_AT VARCHAR2(30);
    TYPE T_ARG IS TABLE OF VARCHAR2(4000) INDEX BY PLS_INTEGER;
    M T_ARG; D T_ARG;
    RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR;
    V_CUR INTEGER; V_N NUMBER; V_T0 NUMBER; V_T1 NUMBER;
    PROCEDURE SNAP(P_ELA IN OUT T_NUM, P_GET IN OUT T_NUM, P_DSK IN OUT T_NUM, P_INF IN OUT T_TXT) IS
        RC SYS_REFCURSOR; K VARCHAR2(40); L NUMBER; E NUMBER; G NUMBER; D NUMBER; PH NUMBER;
    BEGIN
        P_ELA.DELETE; P_GET.DELETE; P_DSK.DELETE; P_INF.DELETE;
        IF NOT V_OK THEN RETURN; END IF;
        OPEN RC FOR 'SELECT S.SQL_ID || '':'' || S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.BUFFER_GETS, S.DISK_READS, S.PLAN_HASH_VALUE FROM V$SQL S'
                 || ' WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = ''SCM_MGR'' AND O.OBJECT_NAME = ''PKG_SSP0060'' AND O.OBJECT_TYPE = ''PACKAGE BODY'')';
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
            IF A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END >= 200000 THEN
                DBMS_OUTPUT.PUT_LINE('[문장] ' || P_TAG || ' ' || A_INF(K)
                    || ', ' || TO_CHAR((A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END) / 1000000, 'FM9999990.00') || '초'
                    || ', 읽기 ' || (A_GET(K) - CASE WHEN B_GET.EXISTS(K) THEN B_GET(K) ELSE 0 END)
                    || ', 디스크 ' || (A_DSK(K) - CASE WHEN B_DSK.EXISTS(K) THEN B_DSK(K) ELSE 0 END));
            END IF;
            K := A_ELA.NEXT(K);
        END LOOP;
    END;
    /* 세션 시간 구성 : 해석(파싱), 디스크 읽기, CPU */
    FUNCTION TM RETURN T_NUM IS
        R T_NUM; RC SYS_REFCURSOR; K VARCHAR2(40); V NUMBER;
    BEGIN
        OPEN RC FOR 'SELECT SUBSTR(N.NAME, 1, 40), S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE N.STATISTIC# = S.STATISTIC# AND N.NAME IN (''parse time elapsed'', ''parse count (hard)'', ''CPU used by this session'', ''user I/O wait time'', ''physical reads'', ''session logical reads'')';
        LOOP
            FETCH RC INTO K, V; EXIT WHEN RC%NOTFOUND; R(K) := V;
        END LOOP;
        CLOSE RC; RETURN R;
    EXCEPTION
        WHEN OTHERS THEN RETURN R;
    END;
    PROCEDURE TMDIFF(P_TAG VARCHAR2, X T_NUM, Y T_NUM) IS
        K VARCHAR2(40) := Y.FIRST; S VARCHAR2(2000);
    BEGIN
        WHILE K IS NOT NULL LOOP
            S := S || ', ' || K || ' ' || CASE WHEN K IN ('physical reads', 'session logical reads', 'parse count (hard)') THEN TO_CHAR(Y(K) - X(K)) ELSE TO_CHAR((Y(K) - X(K)) / 100, 'FM99990.00') || '초' END;
            K := Y.NEXT(K);
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('[시간 구성] ' || P_TAG || S);
    END;
    PROCEDURE PICK(P_NAME VARCHAR2, P_CNT NUMBER, A IN OUT T_ARG) IS
    BEGIN
        A.DELETE;
        SELECT DBMS_LOB.SUBSTR(X.SQL_TEXT, 3000, 1), X.ELAPSED_MS, TO_CHAR(X.EXECUTE_TIME, 'YYYY-MM-DD HH24:MI:SS') INTO V_TXT, V_MS, V_AT
          FROM (SELECT L.SQL_TEXT, L.ELAPSED_MS, L.EXECUTE_TIME
                  FROM SCM_COM_SQL_LOG L
                 WHERE L.LOG_SEQ > (SELECT MAX(Z.LOG_SEQ) - 500000 FROM SCM_COM_SQL_LOG Z)
                   AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                   AND L.EXECUTE_TIME >= SYSDATE - 3
                   AND DBMS_LOB.INSTR(L.SQL_TEXT, 'PKG_SSP0060.' || P_NAME || '(') > 0
                 ORDER BY L.ELAPSED_MS DESC) X
         WHERE ROWNUM = 1;
        IF REGEXP_COUNT(V_TXT, '''[^'']*''') = P_CNT THEN
            FOR I IN 1 .. P_CNT LOOP A(I) := REGEXP_SUBSTR(V_TXT, '''([^'']*)''', 1, I, NULL, 1); END LOOP;
        END IF;
        DBMS_OUTPUT.PUT_LINE('[로그 호출] ' || V_AT || ', ' || V_MS || 'ms, ' || SUBSTR(V_TXT, 1, 600));
    EXCEPTION
        WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('[로그 호출 없음] ' || P_NAME || ' 최근 3일 기록 없음. 기본 조건으로 실행');
    END;
    PROCEDURE CNT(P_RC IN OUT SYS_REFCURSOR) IS
    BEGIN
        V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(P_RC); V_N := 0;
        WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_N := V_N + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(V_CUR);
    END;
    PROCEDURE RUN(P_TAG VARCHAR2, P_KIND VARCHAR2) IS
        X T_NUM; Y T_NUM; V_TC NUMBER;
    BEGIN
        SNAP(B_ELA, B_GET, B_DSK, A_INF); X := TM;
        V_T0 := DBMS_UTILITY.GET_TIME;
        IF P_KIND = 'M' THEN
            PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN(M(1), M(2), M(3), M(4), M(5), M(6), M(7), M(8), M(9), M(10), M(11), M(12), RC1, RC2);
            V_TC := DBMS_UTILITY.GET_TIME; CNT(RC1); CNT(RC2);
        ELSE
            PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN_DETAIL(D(1), D(2), D(3), D(4), D(5), D(6), D(7), D(8), D(9), D(10), D(11), D(12), D(13), D(14), D(15), D(16), D(17), D(18), D(19), RC1);
            V_TC := DBMS_UTILITY.GET_TIME; CNT(RC1);
        END IF;
        V_T1 := DBMS_UTILITY.GET_TIME; Y := TM;
        DBMS_OUTPUT.PUT_LINE('[회차] ' || P_TAG || ' ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00') || '초(프로시저 ' || TO_CHAR((V_TC - V_T0) / 100, 'FM9999990.00') || ', 결과 읽기 ' || TO_CHAR((V_T1 - V_TC) / 100, 'FM9999990.00') || '), 마지막 커서 행 ' || V_N);
        TMDIFF(P_TAG, X, Y);
        SNAP(A_ELA, A_GET, A_DSK, A_INF); DIFF(P_TAG);
        ROLLBACK;
    EXCEPTION
        WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[B5] ' || P_TAG || ' 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE); ROLLBACK;
    END;
BEGIN
    PICK('P_SSP0060_GET_SHIPMENT_PLAN', 12, M);
    IF M.COUNT = 0 THEN
        M(1) := '81'; M(2) := 'WA00'; M(4) := TO_CHAR(SYSDATE, 'YYYYMMDD'); M(5) := M(4); M(6) := TO_CHAR(SYSDATE + 14, 'YYYYMMDD'); M(9) := 'perfchk'; M(10) := 'SSP0060'; M(11) := 'Shipment Plan'; M(12) := 'Y';
        M(3) := NULL; M(7) := NULL; M(8) := NULL;
    END IF;
    PICK('P_SSP0060_GET_SHIPMENT_PLAN_DETAIL', 19, D);
    IF D.COUNT = 0 THEN
        FOR I IN 1 .. 19 LOOP D(I) := NULL; END LOOP;
        D(1) := M(1); D(2) := M(2); D(11) := M(4); D(12) := M(5); D(13) := M(6); D(14) := 'N'; D(15) := 'Y'; D(16) := 'KO'; D(17) := 'SSP0060'; D(18) := 'Shipment Plan Detail'; D(19) := 'F';
    END IF;
    RUN('메인 1회차', 'M');
    RUN('메인 2회차', 'M');
    RUN('상세 1회차', 'D');
    RUN('상세 2회차', 'D');
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[B5] 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT
PROMPT ===== END [B5-1]

PROMPT
PROMPT ===== [B5-2] 단계별 실측을 켜고 1회 더 실행
-- ==============================================================================================================
-- 확인 : 오류 없이 끝남. 다음 [B5-3] 이 이 실행의 단계별 시간을 보여 줌. 실측을 켠 만큼 시간이 더 걸림
-- ==============================================================================================================
ALTER SESSION SET STATISTICS_LEVEL = ALL;
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(40);
    TYPE T_TXT IS TABLE OF VARCHAR2(60) INDEX BY VARCHAR2(40);
    B_ELA T_NUM; B_GET T_NUM; B_DSK T_NUM;
    A_ELA T_NUM; A_GET T_NUM; A_DSK T_NUM; A_INF T_TXT;
    V_OK   BOOLEAN := TRUE;
    V_TXT  VARCHAR2(4000); V_MS NUMBER; V_AT VARCHAR2(30);
    TYPE T_ARG IS TABLE OF VARCHAR2(4000) INDEX BY PLS_INTEGER;
    M T_ARG; D T_ARG;
    RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR;
    V_CUR INTEGER; V_N NUMBER; V_T0 NUMBER; V_T1 NUMBER;
    PROCEDURE SNAP(P_ELA IN OUT T_NUM, P_GET IN OUT T_NUM, P_DSK IN OUT T_NUM, P_INF IN OUT T_TXT) IS
        RC SYS_REFCURSOR; K VARCHAR2(40); L NUMBER; E NUMBER; G NUMBER; D NUMBER; PH NUMBER;
    BEGIN
        P_ELA.DELETE; P_GET.DELETE; P_DSK.DELETE; P_INF.DELETE;
        IF NOT V_OK THEN RETURN; END IF;
        OPEN RC FOR 'SELECT S.SQL_ID || '':'' || S.CHILD_NUMBER, S.PROGRAM_LINE#, S.ELAPSED_TIME, S.BUFFER_GETS, S.DISK_READS, S.PLAN_HASH_VALUE FROM V$SQL S'
                 || ' WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = ''SCM_MGR'' AND O.OBJECT_NAME = ''PKG_SSP0060'' AND O.OBJECT_TYPE = ''PACKAGE BODY'')';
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
            IF A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END >= 200000 THEN
                DBMS_OUTPUT.PUT_LINE('[문장] ' || P_TAG || ' ' || A_INF(K)
                    || ', ' || TO_CHAR((A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END) / 1000000, 'FM9999990.00') || '초'
                    || ', 읽기 ' || (A_GET(K) - CASE WHEN B_GET.EXISTS(K) THEN B_GET(K) ELSE 0 END)
                    || ', 디스크 ' || (A_DSK(K) - CASE WHEN B_DSK.EXISTS(K) THEN B_DSK(K) ELSE 0 END));
            END IF;
            K := A_ELA.NEXT(K);
        END LOOP;
    END;
    /* 세션 시간 구성 : 해석(파싱), 디스크 읽기, CPU */
    FUNCTION TM RETURN T_NUM IS
        R T_NUM; RC SYS_REFCURSOR; K VARCHAR2(40); V NUMBER;
    BEGIN
        OPEN RC FOR 'SELECT SUBSTR(N.NAME, 1, 40), S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE N.STATISTIC# = S.STATISTIC# AND N.NAME IN (''parse time elapsed'', ''parse count (hard)'', ''CPU used by this session'', ''user I/O wait time'', ''physical reads'', ''session logical reads'')';
        LOOP
            FETCH RC INTO K, V; EXIT WHEN RC%NOTFOUND; R(K) := V;
        END LOOP;
        CLOSE RC; RETURN R;
    EXCEPTION
        WHEN OTHERS THEN RETURN R;
    END;
    PROCEDURE TMDIFF(P_TAG VARCHAR2, X T_NUM, Y T_NUM) IS
        K VARCHAR2(40) := Y.FIRST; S VARCHAR2(2000);
    BEGIN
        WHILE K IS NOT NULL LOOP
            S := S || ', ' || K || ' ' || CASE WHEN K IN ('physical reads', 'session logical reads', 'parse count (hard)') THEN TO_CHAR(Y(K) - X(K)) ELSE TO_CHAR((Y(K) - X(K)) / 100, 'FM99990.00') || '초' END;
            K := Y.NEXT(K);
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('[시간 구성] ' || P_TAG || S);
    END;
    PROCEDURE PICK(P_NAME VARCHAR2, P_CNT NUMBER, A IN OUT T_ARG) IS
    BEGIN
        A.DELETE;
        SELECT DBMS_LOB.SUBSTR(X.SQL_TEXT, 3000, 1), X.ELAPSED_MS, TO_CHAR(X.EXECUTE_TIME, 'YYYY-MM-DD HH24:MI:SS') INTO V_TXT, V_MS, V_AT
          FROM (SELECT L.SQL_TEXT, L.ELAPSED_MS, L.EXECUTE_TIME
                  FROM SCM_COM_SQL_LOG L
                 WHERE L.LOG_SEQ > (SELECT MAX(Z.LOG_SEQ) - 500000 FROM SCM_COM_SQL_LOG Z)
                   AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                   AND L.EXECUTE_TIME >= SYSDATE - 3
                   AND DBMS_LOB.INSTR(L.SQL_TEXT, 'PKG_SSP0060.' || P_NAME || '(') > 0
                 ORDER BY L.ELAPSED_MS DESC) X
         WHERE ROWNUM = 1;
        IF REGEXP_COUNT(V_TXT, '''[^'']*''') = P_CNT THEN
            FOR I IN 1 .. P_CNT LOOP A(I) := REGEXP_SUBSTR(V_TXT, '''([^'']*)''', 1, I, NULL, 1); END LOOP;
        END IF;
        DBMS_OUTPUT.PUT_LINE('[로그 호출] ' || V_AT || ', ' || V_MS || 'ms, ' || SUBSTR(V_TXT, 1, 600));
    EXCEPTION
        WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('[로그 호출 없음] ' || P_NAME || ' 최근 3일 기록 없음. 기본 조건으로 실행');
    END;
    PROCEDURE CNT(P_RC IN OUT SYS_REFCURSOR) IS
    BEGIN
        V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(P_RC); V_N := 0;
        WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_N := V_N + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(V_CUR);
    END;
    PROCEDURE RUN(P_TAG VARCHAR2, P_KIND VARCHAR2) IS
        X T_NUM; Y T_NUM; V_TC NUMBER;
    BEGIN
        SNAP(B_ELA, B_GET, B_DSK, A_INF); X := TM;
        V_T0 := DBMS_UTILITY.GET_TIME;
        IF P_KIND = 'M' THEN
            PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN(M(1), M(2), M(3), M(4), M(5), M(6), M(7), M(8), M(9), M(10), M(11), M(12), RC1, RC2);
            V_TC := DBMS_UTILITY.GET_TIME; CNT(RC1); CNT(RC2);
        ELSE
            PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN_DETAIL(D(1), D(2), D(3), D(4), D(5), D(6), D(7), D(8), D(9), D(10), D(11), D(12), D(13), D(14), D(15), D(16), D(17), D(18), D(19), RC1);
            V_TC := DBMS_UTILITY.GET_TIME; CNT(RC1);
        END IF;
        V_T1 := DBMS_UTILITY.GET_TIME; Y := TM;
        DBMS_OUTPUT.PUT_LINE('[회차] ' || P_TAG || ' ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00') || '초(프로시저 ' || TO_CHAR((V_TC - V_T0) / 100, 'FM9999990.00') || ', 결과 읽기 ' || TO_CHAR((V_T1 - V_TC) / 100, 'FM9999990.00') || '), 마지막 커서 행 ' || V_N);
        TMDIFF(P_TAG, X, Y);
        SNAP(A_ELA, A_GET, A_DSK, A_INF); DIFF(P_TAG);
        ROLLBACK;
    EXCEPTION
        WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[B5] ' || P_TAG || ' 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE); ROLLBACK;
    END;
BEGIN
    PICK('P_SSP0060_GET_SHIPMENT_PLAN', 12, M);
    IF M.COUNT = 0 THEN
        M(1) := '81'; M(2) := 'WA00'; M(4) := TO_CHAR(SYSDATE, 'YYYYMMDD'); M(5) := M(4); M(6) := TO_CHAR(SYSDATE + 14, 'YYYYMMDD'); M(9) := 'perfchk'; M(10) := 'SSP0060'; M(11) := 'Shipment Plan'; M(12) := 'Y';
        M(3) := NULL; M(7) := NULL; M(8) := NULL;
    END IF;
    PICK('P_SSP0060_GET_SHIPMENT_PLAN_DETAIL', 19, D);
    IF D.COUNT = 0 THEN
        FOR I IN 1 .. 19 LOOP D(I) := NULL; END LOOP;
        D(1) := M(1); D(2) := M(2); D(11) := M(4); D(12) := M(5); D(13) := M(6); D(14) := 'N'; D(15) := 'Y'; D(16) := 'KO'; D(17) := 'SSP0060'; D(18) := 'Shipment Plan Detail'; D(19) := 'F';
    END IF;
    RUN('메인 실측', 'M');
    RUN('상세 실측', 'D');
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[B5] 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
PROMPT
PROMPT ===== END [B5-2]

PROMPT
PROMPT ===== [B5-3] 소요 상위 6문장 실행계획 단계별 실측
-- ==============================================================================================================
-- 확인 : A-Time 이 크게 늘어나는 단계, E-Rows 와 A-Rows 차이가 큰 단계, Reads 가 큰 단계, Starts 가 큰 단계
-- ==============================================================================================================
SELECT T.PLAN_TABLE_OUTPUT
  FROM (SELECT S.SQL_ID
             , S.CHILD_NUMBER
          FROM V$SQL S
         WHERE (S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
                OR S.SQL_ID IN (SELECT C.SQL_ID FROM V$OPEN_CURSOR C WHERE C.SID = SYS_CONTEXT('USERENV', 'SID')))
           AND S.LAST_ACTIVE_TIME >= SYSDATE - 10 / 1440
           AND EXISTS (SELECT 1 FROM V$SQL_PLAN_STATISTICS P WHERE P.SQL_ID = S.SQL_ID AND P.CHILD_NUMBER = S.CHILD_NUMBER AND P.LAST_STARTS > 0)
         ORDER BY S.ELAPSED_TIME / GREATEST(S.EXECUTIONS, 1) DESC
         FETCH FIRST 6 ROWS ONLY) X
     , TABLE(DBMS_XPLAN.DISPLAY_CURSOR(X.SQL_ID, X.CHILD_NUMBER, 'ALLSTATS LAST +PREDICATE +NOTE')) T;
PROMPT
PROMPT ===== END [B5-3]

PROMPT
PROMPT ===== [B6] 화면이 실행한 상위 5문장 실행계획
-- ==============================================================================================================
-- 확인 : [B5-3] 과 Plan hash value 가 다르면 화면 접속에서만 다른 계획으로 도는 문장
-- ==============================================================================================================
WITH BASE AS (SELECT MAX(O.LAST_DDL_TIME) AS T0 FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
SELECT T.PLAN_TABLE_OUTPUT
  FROM (SELECT S.SQL_ID
             , S.CHILD_NUMBER
          FROM V$SQL S
             , BASE
         WHERE S.LAST_ACTIVE_TIME >= BASE.T0
           AND S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
           AND S.MODULE LIKE 'JDBC%'
         ORDER BY S.ELAPSED_TIME / GREATEST(S.EXECUTIONS, 1) DESC
         FETCH FIRST 5 ROWS ONLY) X
     , TABLE(DBMS_XPLAN.DISPLAY_CURSOR(X.SQL_ID, X.CHILD_NUMBER, 'TYPICAL')) T;
PROMPT
PROMPT ===== END [B6]

PROMPT
PROMPT ===== [B9] 되돌림
ROLLBACK;
ALTER SESSION ENABLE COMMIT IN PROCEDURE;
PROMPT
PROMPT ===== END [B9]

SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
PROMPT
PROMPT ===== END UI_SSP0060_DETAIL_20261214_1600
SPOOL OFF
EXIT
