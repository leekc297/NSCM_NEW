-- UI_속도점검_SCP0031_20261217_1815 v1 (클라우드 실행, 조회만 함, DB 에 쓰지 않음. 화면과 같이 임시 표만 채움)
-- 목적: SCP0031_PERF_CLOUD_20261217 반영 뒤 조회가 늦어진 구간 확인. 반영 상태, 반영 전후 화면 호출 시간, 문장별 실측, 결과 문장 자식 커서별 시간, 활동 표본, 같은 조건 재실행과 계획 줄별 실측
-- 실행: SCM_MGR 접속, SQL Developer F5 또는 SQL*Plus @파일. 화면에서 Global PSI 조회를 1번 한 직후에 실행하면 Q3, Q4, Q9 에 그 조회가 잡힘
-- 조회 조건: 화면 호출 기록의 가장 최근 값을 그대로 씀(Q5 첫 줄에 표시). 기록이 없으면 사내 화면 값(81, 20261116~20271114, FN, 차수 3)
-- 회신: Output 창 VQ 줄 전체 또는 UI_SCP0031_20261217_1815_RESULT.log
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0031_20261217_1815_RESULT.log
DECLARE
    V_OBJ NUMBER; N NUMBER; V_DDL DATE;
    R1 SYS_REFCURSOR; R2 SYS_REFCURSOR;
    TYPE T_ARG IS TABLE OF VARCHAR2(400) INDEX BY PLS_INTEGER;
    A T_ARG;
    V_TXT VARCHAR2(4000);
    T0 NUMBER; P NUMBER; S1 NUMBER; N1 NUMBER;
    V_SQL VARCHAR2(13); V_CH NUMBER;
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
    -- 행 수만 셈(DB 안 결과 받기 시간)
    FUNCTION F_CNT(P_RC IN OUT SYS_REFCURSOR, P_SEC OUT NUMBER) RETURN NUMBER IS
        C INTEGER; K NUMBER := 0; X NUMBER := DBMS_UTILITY.GET_TIME;
    BEGIN
        C := DBMS_SQL.TO_CURSOR_NUMBER(P_RC);
        WHILE DBMS_SQL.FETCH_ROWS(C) > 0 LOOP K := K + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(C);
        P_SEC := (DBMS_UTILITY.GET_TIME - X) / 100;
        RETURN K;
    END;
    PROCEDURE RUN1(P_TAG VARCHAR2) IS
    BEGIN
        T0 := DBMS_UTILITY.GET_TIME;
        SCM_MGR.PKG_SCP0031.P_SCP0031_GET_GLOBAL_PSI(A(1), A(2), A(3), A(4), A(5), A(6), A(7), A(8), A(9), A(10), A(11), A(12), A(13), A(14), A(15), A(16), R1, R2);
        P := (DBMS_UTILITY.GET_TIME - T0) / 100;
        CLOSE R2;
        N1 := F_CNT(R1, S1);
        W('VQ|Q5|' || P_TAG || '|프로시저 ' || TO_CHAR(P, 'FM9990.00') || '초|결과 받기 ' || TO_CHAR(S1, 'FM9990.00') || '초|' || N1 || '행|합계 ' || TO_CHAR(P + S1, 'FM9990.00') || '초');
    EXCEPTION WHEN OTHERS THEN W('VQ|Q5|' || P_TAG || '|오류|' || SQLERRM);
    END;
BEGIN
    W('VQ|HEAD|SCP0031|PERF_1815|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));

    -- Q1 패키지 상태, 반영 표시, 보관 표, 옵티마이저와 작업 메모리 설정
    BEGIN
        FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' ORDER BY 1) LOOP
            W('VQ|Q1|' || R.OBJECT_TYPE || '|' || R.STATUS || '|LAST_DDL ' || R.DDL);
        END LOOP;
        SELECT OBJECT_ID, LAST_DDL_TIME INTO V_OBJ, V_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' AND OBJECT_TYPE = 'PACKAGE BODY';
        SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261217-SCP0031PIVOT]') > 0;
        W('VQ|Q1|이번 변경 표시 줄|' || N || '줄|4줄 = 반영됨');
        SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SCP0031_PERF_20261217';
        IF N > 0 THEN
            EXECUTE IMMEDIATE 'SELECT TO_CHAR(MAX(SAVED_AT), ''YYYY-MM-DD HH24:MI:SS'') || '' 원문 LAST_DDL '' || TO_CHAR(MAX(LAST_DDL), ''YYYY-MM-DD HH24:MI:SS'') FROM SCM_MGR.ZB_SCP0031_PERF_20261217' INTO V_TXT;
            W('VQ|Q1|보관 표|보관 ' || V_TXT);
        ELSE
            W('VQ|Q1|보관 표|없음');
        END IF;
        FOR R IN (SELECT NAME, VALUE FROM V$PARAMETER
                   WHERE NAME IN ('optimizer_dynamic_sampling', 'statistics_level', 'optimizer_adaptive_plans', 'optimizer_adaptive_statistics',
                                  'optimizer_features_enable', 'pga_aggregate_target', 'pga_aggregate_limit', 'workarea_size_policy', 'cursor_sharing')
                   ORDER BY 1) LOOP
            W('VQ|Q1|' || R.NAME || '|' || R.VALUE);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q1|오류|' || SQLERRM);
    END;

    -- Q2 화면 호출 기록 최근 15건. 실행 = BE 가 프로시저 호출부터 결과 행을 다 받을 때까지. 반영 = 패키지 BODY LAST_DDL 뒤 호출
    BEGIN
        A.DELETE;
        FOR R IN (SELECT LOG_SEQ, TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') ET, CAST(EXECUTE_TIME AS DATE) ETD, ELAPSED_MS, CREATED_BY,
                         DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1) TXT
                    FROM SCM_COM_SQL_LOG
                   WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG) - 300000
                     AND SQL_ID = 'com.lgcns.nscm.callProc'
                     AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0031_GET_GLOBAL_PSI') > 0
                   ORDER BY LOG_SEQ DESC FETCH FIRST 15 ROWS ONLY) LOOP
            W('VQ|Q2|시작 ' || R.ET || '|' || CASE WHEN R.ETD > V_DDL THEN '반영 뒤' ELSE '반영 전' END || '|실행 ' || R.ELAPSED_MS || 'ms|' || R.CREATED_BY || '|'
              || SUBSTR(REGEXP_SUBSTR(R.TXT, '\(.*'), 1, 200));
            IF A.COUNT = 0 THEN
                FOR I IN 1 .. 16 LOOP A(I) := REGEXP_SUBSTR(R.TXT, '''([^'']*)''', 1, I, NULL, 1); END LOOP;
            END IF;
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q2|오류|' || SQLERRM);
    END;
    IF A.COUNT = 0 OR A(1) IS NULL THEN
        A(1) := '20261116'; A(2) := '20271114'; A(3) := '81'; A(4) := NULL; A(5) := NULL; A(6) := NULL; A(7) := NULL; A(8) := '20261116';
        A(9) := 'FN'; A(10) := '3'; A(11) := 'SCP0031'; A(12) := 'Global PSI'; A(13) := 'VQ_CHECK'; A(14) := 'DAILY'; A(15) := 'Y'; A(16) := 'F';
    END IF;

    -- Q3 PKG_SCP0031 안 문장별 누적 실측(화면 세션 포함). 줄 = 본문 줄 번호
    BEGIN
        FOR R IN (SELECT Q.PROGRAM_LINE# LN, Q.SQL_ID, Q.CHILD_NUMBER CH, Q.PLAN_HASH_VALUE PHV, Q.EXECUTIONS EX, Q.ROWS_PROCESSED RW,
                         ROUND(Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) ELA, ROUND(Q.CPU_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) CPU,
                         ROUND(Q.USER_IO_WAIT_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) IOW, ROUND(Q.CONCURRENCY_WAIT_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) CCW,
                         ROUND(Q.BUFFER_GETS / GREATEST(Q.EXECUTIONS, 1)) BUF, ROUND(Q.DISK_READS / GREATEST(Q.EXECUTIONS, 1)) DSK,
                         ROUND(Q.DIRECT_WRITES / GREATEST(Q.EXECUTIONS, 1)) DW, NVL(Q.MODULE, '-') MODULE,
                         TO_CHAR(Q.LAST_ACTIVE_TIME, 'MM-DD HH24:MI:SS') LA, SUBSTR(Q.SQL_TEXT, 1, 40) TX
                    FROM V$SQL Q WHERE Q.PROGRAM_ID = V_OBJ AND Q.EXECUTIONS > 0 AND Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) > 100000
                   ORDER BY Q.PROGRAM_LINE#, Q.LAST_ACTIVE_TIME DESC) LOOP
            W('VQ|Q3|줄 ' || R.LN || '|' || R.SQL_ID || ' #' || R.CH || '|PHV ' || R.PHV || '|' || R.MODULE || '|실행 ' || R.EX || '|1번 ' || R.ELA || '초|CPU ' || R.CPU
              || '|IO대기 ' || R.IOW || '|경합 ' || R.CCW || '|버퍼 ' || R.BUF || '|디스크 ' || R.DSK || '|임시 쓰기 ' || R.DW || '|행 ' || R.RW || '|마지막 ' || R.LA || '|' || R.TX);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q3|오류|' || SQLERRM);
    END;

    -- Q9 결과 문장 자식 커서별 시간. 변경 전 = SELECT CASE 로 시작, 변경 후 = WITH XGID 로 시작. 새로 만든 사유
    BEGIN
        FOR R IN (SELECT * FROM (
                    SELECT Q.SQL_ID, Q.CHILD_NUMBER CH, Q.PLAN_HASH_VALUE PHV, Q.EXECUTIONS EX,
                           ROUND(Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) ELA, ROUND(Q.USER_IO_WAIT_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) IOW,
                           ROUND(Q.DIRECT_WRITES / GREATEST(Q.EXECUTIONS, 1)) DW, ROUND(Q.BUFFER_GETS / GREATEST(Q.EXECUTIONS, 1)) BUF,
                           NVL(Q.IS_REOPTIMIZABLE, '-') RE, NVL(Q.IS_RESOLVED_ADAPTIVE_PLAN, '-') AP, TO_CHAR(Q.LAST_LOAD_TIME) LL,
                           CASE WHEN Q.SQL_TEXT LIKE 'WITH XGID%' THEN '변경 후' ELSE '변경 전' END KND
                      FROM V$SQL Q
                     WHERE Q.PROGRAM_ID = V_OBJ AND Q.EXECUTIONS > 0
                       AND (Q.SQL_TEXT LIKE 'WITH XGID%' OR Q.SQL_TEXT LIKE 'SELECT CASE WHEN A.BOD_ID%')
                     ORDER BY Q.LAST_ACTIVE_TIME DESC) WHERE ROWNUM <= 12) LOOP
            W('VQ|Q9|' || R.KND || '|' || R.SQL_ID || ' #' || R.CH || '|PHV ' || R.PHV || '|실행 ' || R.EX || '|1번 ' || R.ELA || '초|IO대기 ' || R.IOW
              || '|임시 쓰기 ' || R.DW || '|버퍼 ' || R.BUF || '|재최적화 ' || R.RE || '|적응 계획 ' || R.AP || '|생성 ' || R.LL);
            FOR S IN (SELECT SUBSTR(REGEXP_SUBSTR(DBMS_LOB.SUBSTR(C.REASON, 2000, 1), '<reason>[^<]*'), 9) RSN FROM V$SQL_SHARED_CURSOR C
                       WHERE C.SQL_ID = R.SQL_ID AND C.CHILD_NUMBER = R.CH AND DBMS_LOB.INSTR(C.REASON, '<reason>') > 0) LOOP
                W('VQ|Q9|' || R.SQL_ID || ' #' || R.CH || '|새로 만든 사유|' || S.RSN);
            END LOOP;
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q9|오류|' || SQLERRM);
    END;

    -- Q4 최근 3시간 PKG_SCP0031 문장 활동 표본(1초 1표본). 문장, 계획 줄, 대기 종류별
    BEGIN
        FOR R IN (SELECT * FROM (
                    SELECT H.SQL_ID, NVL(TO_CHAR(H.SQL_PLAN_LINE_ID), '-') PL, NVL(H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS, '-') OP,
                           NVL(H.EVENT, 'ON CPU') EV, COUNT(*) CNT,
                           TO_CHAR(MIN(H.SAMPLE_TIME), 'MM-DD HH24:MI:SS') T1, TO_CHAR(MAX(H.SAMPLE_TIME), 'MM-DD HH24:MI:SS') T2
                      FROM V$ACTIVE_SESSION_HISTORY H
                     WHERE H.SAMPLE_TIME > SYSTIMESTAMP - INTERVAL '3' HOUR
                       AND H.SQL_ID IN (SELECT Q.SQL_ID FROM V$SQL Q WHERE Q.PROGRAM_ID = V_OBJ)
                     GROUP BY H.SQL_ID, H.SQL_PLAN_LINE_ID, H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS, H.EVENT
                     ORDER BY COUNT(*) DESC) WHERE ROWNUM <= 25) LOOP
            W('VQ|Q4|' || R.SQL_ID || '|계획 줄 ' || R.PL || '|' || R.OP || '|' || R.EV || '|표본 ' || R.CNT || '|' || R.T1 || ' ~ ' || R.T2);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q4|오류|' || SQLERRM);
    END;

    -- Q5 이 세션에서 최근 화면 조건으로 실행. 1회차 = 실행 통계 없이 시간, 2회차 = 실행 통계 수집(Q6 용, 시간이 늘어남)
    W('VQ|Q5|조건|' || A(1) || '~' || A(2) || '|사업부 ' || A(3) || '|품목 ' || A(4) || '|별칭 ' || A(5) || '|From ' || A(6) || '|To ' || A(7)
      || '|계획 ' || A(8) || ' ' || A(9) || ' 차수 ' || A(10) || '|' || A(14) || '|' || A(15));
    RUN1('1회차');
    BEGIN
        EXECUTE IMMEDIATE 'ALTER SESSION SET STATISTICS_LEVEL = ALL';
        RUN1('2회차 실행 통계 수집');
        EXECUTE IMMEDIATE 'ALTER SESSION SET STATISTICS_LEVEL = TYPICAL';
    EXCEPTION WHEN OTHERS THEN W('VQ|Q5|실행 통계 설정 오류|' || SQLERRM);
    END;

    -- Q6 결과 문장 계획 줄별 실측(2회차). 시간 상위 25줄, 임시 공간, 작업 메모리 처리 방식
    BEGIN
        SELECT SQL_ID, CHILD_NUMBER INTO V_SQL, V_CH
          FROM (SELECT Q.SQL_ID, Q.CHILD_NUMBER FROM V$SQL Q
                 WHERE Q.PROGRAM_ID = V_OBJ AND (Q.SQL_TEXT LIKE 'WITH XGID%' OR Q.SQL_TEXT LIKE 'SELECT CASE WHEN A.BOD_ID%')
                 ORDER BY Q.LAST_ACTIVE_TIME DESC)
         WHERE ROWNUM = 1;
        W('VQ|Q6|결과 문장|' || V_SQL || ' #' || V_CH);
        FOR R IN (SELECT * FROM (SELECT S.ID, S.PARENT_ID PID, S.OPERATION || ' ' || S.OPTIONS OP, NVL(S.OBJECT_NAME, '-') OBJ, S.LAST_STARTS ST, S.CARDINALITY ER,
                                        S.LAST_OUTPUT_ROWS RW, ROUND(S.LAST_ELAPSED_TIME / 1E6, 2) SEC, S.LAST_CR_BUFFER_GETS BUF, S.LAST_DISK_READS DSK,
                                        ROUND(NVL(S.LAST_TEMPSEG_SIZE, 0) / 1048576) TMB, NVL(S.LAST_EXECUTION, '-') LE, ROUND(NVL(S.LAST_MEMORY_USED, 0) / 1048576, 1) MMB
                                   FROM V$SQL_PLAN_STATISTICS_ALL S WHERE S.SQL_ID = V_SQL AND S.CHILD_NUMBER = V_CH
                                  ORDER BY S.LAST_ELAPSED_TIME DESC NULLS LAST, S.ID) WHERE ROWNUM <= 25) LOOP
            W('VQ|Q6|줄 ' || R.ID || '|위 ' || R.PID || '|' || R.OP || '|' || R.OBJ || '|시작 ' || R.ST || '|추정 ' || R.ER || '|실제 ' || R.RW || '|' || R.SEC
              || '초|버퍼 ' || R.BUF || '|디스크 ' || R.DSK || '|메모리 ' || R.MMB || 'MB|임시 ' || R.TMB || 'MB|' || R.LE);
        END LOOP;
        FOR R IN (SELECT S.ID, S.OPERATION || ' ' || S.OPTIONS OP, NVL(S.OBJECT_NAME, '-') OBJ, S.CARDINALITY ER, S.LAST_OUTPUT_ROWS RW, S.LAST_STARTS ST
                    FROM V$SQL_PLAN_STATISTICS_ALL S WHERE S.SQL_ID = V_SQL AND S.CHILD_NUMBER = V_CH
                     AND S.LAST_OUTPUT_ROWS > 1000 AND S.LAST_OUTPUT_ROWS > 10 * NVL(S.CARDINALITY, 0) * GREATEST(S.LAST_STARTS, 1)
                   ORDER BY S.ID) LOOP
            W('VQ|Q7|추정 차이|줄 ' || R.ID || '|' || R.OP || '|' || R.OBJ || '|시작 ' || R.ST || '|추정 ' || R.ER || '|실제 ' || R.RW);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q6|오류|' || SQLERRM);
    END;

    -- Q8 이 세션 임시 표 행 수, 관련 표 통계
    BEGIN
        SELECT COUNT(*) INTO N FROM SCM_MGR.GT_SCP0031_FNL;
        W('VQ|Q8|GT_SCP0031_FNL|' || N || '행|사내 81 617708행, 82 1694124행');
        FOR R IN (SELECT TABLE_NAME, NUM_ROWS, BLOCKS, TO_CHAR(LAST_ANALYZED, 'YYYY-MM-DD') LA, STALE_STATS FROM ALL_TAB_STATISTICS
                   WHERE OWNER = 'SCM_MGR' AND TABLE_NAME IN ('GT_SCP0031_FNL', 'SCP_ANL_PSI_GLOBAL', 'SCM_SYS_CALENDAR_M', 'SCM_MST_SITE_ITEM') AND PARTITION_NAME IS NULL ORDER BY 1) LOOP
            W('VQ|Q8|' || R.TABLE_NAME || ' 통계|행 ' || R.NUM_ROWS || '|블록 ' || R.BLOCKS || '|' || R.LA || '|오래됨 ' || R.STALE_STATS);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q8|오류|' || SQLERRM);
    END;

    ROLLBACK;
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
