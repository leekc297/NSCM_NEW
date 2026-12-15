-- UI_적용후점검_SSP0060_20261214_1640_V1_일괄.sql V1
-- ==============================================================================================================
-- 목적 : 10_PATCH 적용 뒤 클라우드 SSP0060 조회 8초가 어느 문장, 어느 표에서 걸리는지 확인. 조회만 하고 끝에 ROLLBACK 함
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : C:\TRANFILE\RECEIVE\UI_SSP0060_AFTER_20261214_1640_V1_RESULT.log 1개를 회신
-- 블록 오류(ORA-, [C4] 오류)가 나도 다음 블록으로 진행함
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
SPOOL C:\TRANFILE\RECEIVE\UI_SSP0060_AFTER_20261214_1640_V1_RESULT.log
PROMPT
PROMPT ===== START UI_SSP0060_AFTER_20261214_1640_V1
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;

PROMPT
PROMPT ===== [C0] 현재 스키마 고정, 저장 프로시저 COMMIT 막기
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
ALTER SESSION DISABLE COMMIT IN PROCEDURE;
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== END [C0]

PROMPT
PROMPT ===== [C1] 적용 상태와 적용 뒤 SSP0060 호출
-- ==============================================================================================================
-- 확인 : MES_CNT, OPG_CNT 가 1 이상이면 10_PATCH 적용분. 둘째 조회 = 적용 뒤 호출마다 걸린 밀리초와 조건값
-- ==============================================================================================================
SELECT O.STATUS
     , TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261214-SSP0060MES]') > 0) AS MES_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '[E20261214-SSP0060OPG]') > 0) AS OPG_CNT
     , SYS_CONTEXT('USERENV', 'INSTANCE') AS MY_INST
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PKG_SSP0060'
   AND O.OBJECT_TYPE = 'PACKAGE BODY';
SELECT TO_CHAR(L.EXECUTE_TIME, 'YYYY-MM-DD HH24:MI:SS') AS EXEC_AT
     , L.ELAPSED_MS
     , DBMS_LOB.SUBSTR(L.SQL_TEXT, 300, 1) AS SQL_TEXT
  FROM SCM_COM_SQL_LOG L
 WHERE L.LOG_SEQ > (SELECT MAX(X.LOG_SEQ) - 50000 FROM SCM_COM_SQL_LOG X)
   AND L.EXECUTE_TIME >= (SELECT MAX(O.LAST_DDL_TIME) FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
   AND DBMS_LOB.INSTR(L.SQL_TEXT, 'PKG_SSP0060') > 0
 ORDER BY L.LOG_SEQ DESC
 FETCH FIRST 60 ROWS ONLY;
PROMPT
PROMPT ===== END [C1]

PROMPT
PROMPT ===== [C2] 적용 뒤 PKG 문장별 소요(GV$SQL)
-- ==============================================================================================================
-- 확인 : ELA_SEC = 적용 뒤 누적 초, EXECS = 실행 횟수. SRC_LINE 24 가 나오면 품목 조건으로 품목 마스터를 읽은 시간. IO_SEC 와 CPU_SEC 중 큰 쪽. DISK_READS 가 큰 문장이 첫 조회를 늦춘 문장
-- ==============================================================================================================
SELECT S.INST_ID
     , S.PROGRAM_LINE# AS SRC_LINE
     , S.SQL_ID
     , S.CHILD_NUMBER AS CHILD
     , S.PLAN_HASH_VALUE AS PLAN_HASH
     , S.EXECUTIONS AS EXECS
     , ROUND(S.ELAPSED_TIME / 1000000, 2) AS ELA_SEC
     , ROUND(S.CPU_TIME / 1000000, 2) AS CPU_SEC
     , ROUND(S.USER_IO_WAIT_TIME / 1000000, 2) AS IO_SEC
     , ROUND(S.CLUSTER_WAIT_TIME / 1000000, 2) AS CLUSTER_SEC
     , ROUND(S.CONCURRENCY_WAIT_TIME / 1000000, 2) AS CONC_SEC
     , S.BUFFER_GETS
     , S.DISK_READS
     , S.ROWS_PROCESSED AS ROWS_CNT
     , SUBSTR(S.MODULE, 1, 30) AS MODULE
     , TO_CHAR(S.LAST_ACTIVE_TIME, 'HH24:MI:SS') AS LAST_ACT
     , SUBSTR(S.SQL_TEXT, 1, 70) AS SQL_TEXT
  FROM GV$SQL S
 WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060')
   AND S.LAST_ACTIVE_TIME >= (SELECT MAX(O.LAST_DDL_TIME) FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
 ORDER BY S.ELAPSED_TIME DESC
 FETCH FIRST 25 ROWS ONLY;
PROMPT
PROMPT ===== END [C2]

PROMPT
PROMPT ===== [C3] 적용 뒤 화면 실행의 대기와 읽은 대상(ASH, 1초 표본)
-- ==============================================================================================================
-- 확인 : SAMPLES = 초. EVENT 가 ON CPU 면 계산, db file / cell 이면 디스크 읽기. OBJ_NAME = 읽은 표, 인덱스. SESS = 세션. FROM_T, TO_T 로 8초 조회를 찾음
-- ==============================================================================================================
SELECT H.INST_ID
     , H.SESSION_ID AS SESS
     , H.SQL_ID
     , H.SQL_PLAN_HASH_VALUE AS PLAN_HASH
     , H.SQL_PLAN_LINE_ID AS PLAN_LINE
     , H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS AS OPERATION
     , (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = H.CURRENT_OBJ#) AS OBJ_NAME
     , CASE WHEN H.SESSION_STATE = 'ON CPU' THEN 'ON CPU' ELSE H.EVENT END AS EVENT
     , H.IN_HARD_PARSE AS HARD_PARSE
     , COUNT(*) AS SAMPLES
     , TO_CHAR(MIN(H.SAMPLE_TIME), 'HH24:MI:SS') AS FROM_T
     , TO_CHAR(MAX(H.SAMPLE_TIME), 'HH24:MI:SS') AS TO_T
  FROM GV$ACTIVE_SESSION_HISTORY H
 WHERE H.SAMPLE_TIME >= (SELECT MAX(O.LAST_DDL_TIME) FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
   AND H.PLSQL_ENTRY_OBJECT_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060')
 GROUP BY H.INST_ID
        , H.SESSION_ID
        , H.SQL_ID
        , H.SQL_PLAN_HASH_VALUE
        , H.SQL_PLAN_LINE_ID
        , H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS
        , H.CURRENT_OBJ#
        , CASE WHEN H.SESSION_STATE = 'ON CPU' THEN 'ON CPU' ELSE H.EVENT END
        , H.IN_HARD_PARSE
 ORDER BY FROM_T
        , SAMPLES DESC
 FETCH FIRST 150 ROWS ONLY;
PROMPT
PROMPT ===== END [C3]

PROMPT
PROMPT ===== [C4] 같은 조건과 지난 일자 조건 다시 실행(단계별 디스크 읽기)
-- ==============================================================================================================
-- 확인 : [회차] = 초. [시간 구성] = 파싱, 디스크 대기, CPU. [문장] = 0.1초 넘은 문장. [단계] = 디스크를 100블록 넘게 읽은 표, 인덱스
-- 지난 일자(4일, 8일, 15일 앞)는 메모리에 없을 때의 첫 조회를 재기 위한 실행. 조회 뒤 ROLLBACK 함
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
    M T_ARG; D T_ARG; V_BASE DATE; V_LEN NUMBER;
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
            IF A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END >= 100000 THEN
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
                 WHERE L.LOG_SEQ > (SELECT MAX(Z.LOG_SEQ) - 50000 FROM SCM_COM_SQL_LOG Z)
                   AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                   AND L.EXECUTE_TIME >= (SELECT MAX(O.LAST_DDL_TIME) FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
                   AND DBMS_LOB.INSTR(L.SQL_TEXT, 'PKG_SSP0060.' || P_NAME || '(') > 0
                 ORDER BY L.ELAPSED_MS DESC) X
         WHERE ROWNUM = 1;
        IF REGEXP_COUNT(V_TXT, '''[^'']*''') = P_CNT THEN
            FOR I IN 1 .. P_CNT LOOP A(I) := REGEXP_SUBSTR(V_TXT, '''([^'']*)''', 1, I, NULL, 1); END LOOP;
        END IF;
        DBMS_OUTPUT.PUT_LINE('[로그 호출] ' || V_AT || ', ' || V_MS || 'ms, ' || SUBSTR(V_TXT, 1, 600));
    EXCEPTION
        WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('[로그 호출 없음] ' || P_NAME || ' 적용 뒤 기록 없음. 기본 조건으로 실행');
    END;
    PROCEDURE CNT(P_RC IN OUT SYS_REFCURSOR) IS
    BEGIN
        V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(P_RC); V_N := 0;
        WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_N := V_N + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(V_CUR);
    END;
    /* 방금 실행에서 디스크 100블록 또는 0.2초 넘게 쓴 단계 */
    PROCEDURE STEPS(P_TAG VARCHAR2) IS
        K VARCHAR2(40) := A_ELA.FIRST; RC SYS_REFCURSOR; I NUMBER; O VARCHAR2(100); N VARCHAR2(130); S NUMBER; R NUMBER; G NUMBER; D NUMBER; E NUMBER;
    BEGIN
        WHILE K IS NOT NULL LOOP
            IF A_ELA(K) - CASE WHEN B_ELA.EXISTS(K) THEN B_ELA(K) ELSE 0 END >= 100000 THEN
                OPEN RC FOR 'SELECT P.ID, P.OPERATION || '' '' || P.OPTIONS, P.OBJECT_NAME, P.LAST_STARTS, P.LAST_OUTPUT_ROWS, P.LAST_CR_BUFFER_GETS + P.LAST_CU_BUFFER_GETS, P.LAST_DISK_READS, P.LAST_ELAPSED_TIME / 1000000 FROM V$SQL_PLAN_STATISTICS_ALL P'
                         || ' WHERE P.SQL_ID = :1 AND P.CHILD_NUMBER = :2 AND P.OBJECT_NAME IS NOT NULL AND (P.LAST_DISK_READS >= 100 OR P.LAST_ELAPSED_TIME >= 200000) ORDER BY P.LAST_DISK_READS DESC, P.ID'
                    USING SUBSTR(K, 1, INSTR(K, ':') - 1), TO_NUMBER(SUBSTR(K, INSTR(K, ':') + 1));
                LOOP
                    FETCH RC INTO I, O, N, S, R, G, D, E; EXIT WHEN RC%NOTFOUND;
                    DBMS_OUTPUT.PUT_LINE('[단계] ' || P_TAG || ' ' || K || ' #' || I || ' ' || O || ' ' || N || ', 시작 ' || S || ', 행 ' || R || ', 읽기 ' || G || ', 디스크 ' || D || ', ' || TO_CHAR(E, 'FM99990.00') || '초');
                END LOOP;
                CLOSE RC;
            END IF;
            K := A_ELA.NEXT(K);
        END LOOP;
    EXCEPTION
        WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[단계 생략] ' || SQLERRM);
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
        SNAP(A_ELA, A_GET, A_DSK, A_INF); DIFF(P_TAG); STEPS(P_TAG);
        ROLLBACK;
    EXCEPTION
        WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[B5] ' || P_TAG || ' 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE); ROLLBACK;
    END;
BEGIN
    PICK('P_SSP0060_GET_SHIPMENT_PLAN', 12, M);
    IF M.COUNT = 0 THEN
        M(1) := '81'; M(2) := 'WA00'; M(3) := NULL; M(4) := TO_CHAR(SYSDATE, 'YYYYMMDD'); M(5) := M(4); M(6) := TO_CHAR(SYSDATE + 14, 'YYYYMMDD');
        M(7) := NULL; M(8) := NULL; M(9) := 'perfchk'; M(10) := 'SSP0060'; M(11) := 'Shipment Plan'; M(12) := 'Y';
    END IF;
    V_BASE := TO_DATE(M(4), 'YYYYMMDD'); V_LEN := TO_DATE(M(6), 'YYYYMMDD') - V_BASE;
    RUN('같은 조건', 'M');
    FOR R IN (SELECT 4 AS DD FROM DUAL UNION ALL SELECT 8 FROM DUAL UNION ALL SELECT 15 FROM DUAL) LOOP
        M(4) := TO_CHAR(V_BASE - R.DD, 'YYYYMMDD'); M(5) := M(4); M(6) := TO_CHAR(V_BASE - R.DD + V_LEN, 'YYYYMMDD');
        RUN(M(4), 'M');
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[C4] 오류 ' || SQLERRM || ' ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
PROMPT
PROMPT ===== END [C4]

PROMPT
PROMPT ===== [C5] 적용 뒤 상위 4문장 실행계획(GV$SQL_PLAN)
-- ==============================================================================================================
-- 확인 : 생산계획, MES 재고가 앞 칸부터 좁혀 읽는지(access 줄)
-- ==============================================================================================================
SELECT T.PLAN_TABLE_OUTPUT
  FROM (SELECT S.INST_ID
             , S.SQL_ID
             , S.CHILD_NUMBER
          FROM GV$SQL S
         WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060')
           AND S.LAST_ACTIVE_TIME >= (SELECT MAX(O.LAST_DDL_TIME) FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0060' AND O.OBJECT_TYPE = 'PACKAGE BODY')
         ORDER BY S.ELAPSED_TIME / GREATEST(S.EXECUTIONS, 1) DESC
         FETCH FIRST 4 ROWS ONLY) X
     , TABLE(DBMS_XPLAN.DISPLAY('GV$SQL_PLAN_STATISTICS_ALL', NULL, 'TYPICAL', 'INST_ID = ' || X.INST_ID || ' AND SQL_ID = ''' || X.SQL_ID || ''' AND CHILD_NUMBER = ' || X.CHILD_NUMBER)) T;
PROMPT
PROMPT ===== END [C5]

PROMPT
PROMPT ===== [C9] 되돌림
ROLLBACK;
ALTER SESSION ENABLE COMMIT IN PROCEDURE;
PROMPT
PROMPT ===== END [C9]

PROMPT
PROMPT ===== END UI_SSP0060_AFTER_20261214_1640_V1
SPOOL OFF
