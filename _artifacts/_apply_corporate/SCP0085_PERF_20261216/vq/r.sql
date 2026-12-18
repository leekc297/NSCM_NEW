-- UI_속도점검_SCP0085_20261217_0920 v1 (클라우드 실행, 조회만 함, DB 에 쓰지 않음. 화면과 같이 임시 표만 채움)
-- 목적: 월마감 조회 약 24초를 구간별로 나눔. 화면 호출 기록(조회 로그 글 크기 포함), 문장별 실측, 활동 표본, DB 안 실행과 읽기, 결과 바이트, 결과 문장 계획 줄별 실측
-- 실행: SCM_MGR 접속, SQL Developer F5 또는 SQL*Plus @파일. 화면에서 월마감 조회를 1번 한 직후에 실행하면 Q3, Q4 에 그 조회가 잡힘
-- 회신: Output 창 VQ 줄 전체 또는 UI_SCP0085_20261217_0920_RESULT.log
-- 참고: SCM_COM_SQL_LOG.ELAPSED_MS 는 BE 가 프로시저를 부르고 결과 행을 다 받아 올 때까지 잰 값임. 조회 로그 글 만들기, 응답 만들기, 전송은 들어가지 않음
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0085_20261217_0920_RESULT.log
ALTER SESSION SET STATISTICS_LEVEL = ALL;
DECLARE
    V_OBJ NUMBER; N NUMBER; V_TXT VARCHAR2(4000);
    R1 SYS_REFCURSOR; R2 SYS_REFCURSOR;
    V_CODE VARCHAR2(4000); V_MSG VARCHAR2(4000);
    V_DIV CONSTANT VARCHAR2(200) := '81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG';
    V_YM  CONSTANT VARCHAR2(6) := '202610';
    T0 NUMBER; P NUMBER;
    V_SQL VARCHAR2(13); V_CH NUMBER;
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
    -- 행 수만 셈(DB 안 읽기 시간)
    FUNCTION F_CNT(P_RC IN OUT SYS_REFCURSOR, P_SEC OUT NUMBER) RETURN NUMBER IS
        C INTEGER; K NUMBER := 0; X NUMBER := DBMS_UTILITY.GET_TIME;
    BEGIN
        C := DBMS_SQL.TO_CURSOR_NUMBER(P_RC);
        WHILE DBMS_SQL.FETCH_ROWS(C) > 0 LOOP K := K + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(C);
        P_SEC := (DBMS_UTILITY.GET_TIME - X) / 100;
        RETURN K;
    END;
    -- 칸 값 바이트 합(BE 로 보내는 양)
    PROCEDURE P_BYTES(P_NM VARCHAR2, P_RC IN OUT SYS_REFCURSOR) IS
        C INTEGER; CNT INTEGER; D DBMS_SQL.DESC_TAB2; V VARCHAR2(4000); K NUMBER := 0; B NUMBER := 0; X NUMBER := DBMS_UTILITY.GET_TIME;
    BEGIN
        C := DBMS_SQL.TO_CURSOR_NUMBER(P_RC);
        DBMS_SQL.DESCRIBE_COLUMNS2(C, CNT, D);
        FOR I IN 1 .. CNT LOOP DBMS_SQL.DEFINE_COLUMN(C, I, V, 4000); END LOOP;
        WHILE DBMS_SQL.FETCH_ROWS(C) > 0 LOOP
            K := K + 1;
            FOR I IN 1 .. CNT LOOP DBMS_SQL.COLUMN_VALUE(C, I, V); B := B + NVL(LENGTHB(V), 0); END LOOP;
        END LOOP;
        DBMS_SQL.CLOSE_CURSOR(C);
        W('VQ|Q5|' || P_NM || '|칸 ' || CNT || '|행 ' || K || '|값 바이트 ' || B || '|행당 ' || ROUND(B / GREATEST(K, 1)) || '|' || TO_CHAR((DBMS_UTILITY.GET_TIME - X) / 100, 'FM9990.00') || '초');
    EXCEPTION WHEN OTHERS THEN W('VQ|Q5|' || P_NM || '|오류|' || SQLERRM);
    END;
BEGIN
    W('VQ|HEAD|SCP0085|PERF_0920|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));

    -- Q1 패키지 상태, 옵티마이저 값, 조회 로그 표 크기
    BEGIN
        FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0085' ORDER BY 1) LOOP
            W('VQ|Q1|' || R.OBJECT_TYPE || '|' || R.STATUS || '|LAST_DDL ' || R.DDL || '|사내 BODY 2026-12-08 13:54:00');
        END LOOP;
        FOR R IN (SELECT NAME, VALUE FROM V$PARAMETER WHERE NAME IN ('optimizer_dynamic_sampling','statistics_level') ORDER BY 1) LOOP
            W('VQ|Q1|' || R.NAME || '|' || R.VALUE);
        END LOOP;
        FOR R IN (SELECT L.COLUMN_NAME, ROUND(SUM(S.BYTES) / 1048576) MB FROM USER_LOBS L, USER_SEGMENTS S WHERE L.TABLE_NAME = 'SCM_COM_SQL_LOG' AND S.SEGMENT_NAME = L.SEGMENT_NAME GROUP BY L.COLUMN_NAME ORDER BY 1) LOOP
            W('VQ|Q1|조회 로그 ' || R.COLUMN_NAME || ' 저장 크기|' || R.MB || 'MB');
        END LOOP;
        SELECT OBJECT_ID INTO V_OBJ FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0085' AND OBJECT_TYPE = 'PACKAGE BODY';
    EXCEPTION WHEN OTHERS THEN W('VQ|Q1|오류|' || SQLERRM);
    END;

    -- Q2 화면 호출 기록 최근 10건. 실행 = BE 가 프로시저 호출부터 결과 행을 다 받을 때까지, 로그 글 = PARAMS 글자 수, 로그 기록 지연 = 기록 시각 - 시작 시각
    BEGIN
        FOR R IN (SELECT TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS.FF3') ET, ELAPSED_MS, CREATED_BY, DBMS_LOB.GETLENGTH(PARAMS) PLEN,
                         ROUND((CAST(CREATE_DATE AS DATE) - CAST(EXECUTE_TIME AS DATE)) * 86400) LAG,
                         REGEXP_SUBSTR(DBMS_LOB.SUBSTR(SQL_TEXT, 400, 1), '\(.*', 1, 1) ARGS
                    FROM SCM_COM_SQL_LOG
                   WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG) - 300000
                     AND SQL_ID = 'com.lgcns.nscm.callProc'
                     AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0085_GET_ENDING_INVENTORY') > 0
                   ORDER BY LOG_SEQ DESC FETCH FIRST 10 ROWS ONLY) LOOP
            W('VQ|Q2|시작 ' || R.ET || '|실행 ' || R.ELAPSED_MS || 'ms|로그 글 ' || R.PLEN || '자|로그 기록 지연 ' || R.LAG || '초|' || R.CREATED_BY || '|' || SUBSTR(R.ARGS, 1, 200));
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q2|오류|' || SQLERRM);
    END;

    -- Q3 PKG_SCP0085 안 문장별 누적 실측(BE 세션 포함). 행/왕복 = BE 가 한 번에 받는 행 수
    BEGIN
        FOR R IN (SELECT Q.PROGRAM_LINE# LN, Q.SQL_ID, Q.CHILD_NUMBER CH, Q.PLAN_HASH_VALUE PHV, Q.EXECUTIONS EX, Q.FETCHES FE, Q.ROWS_PROCESSED RW,
                         ROUND(Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) ELA, ROUND(Q.CPU_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) CPU,
                         ROUND(Q.USER_IO_WAIT_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) IOW, ROUND(Q.CONCURRENCY_WAIT_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) CCW,
                         ROUND(Q.BUFFER_GETS / GREATEST(Q.EXECUTIONS, 1)) BUF, ROUND(Q.DISK_READS / GREATEST(Q.EXECUTIONS, 1)) DSK,
                         ROUND(Q.ROWS_PROCESSED / GREATEST(Q.FETCHES, 1), 1) RPF, NVL(Q.MODULE, '-') MODULE, Q.PARSING_SCHEMA_NAME PS,
                         TO_CHAR(Q.LAST_ACTIVE_TIME, 'MM-DD HH24:MI:SS') LA
                    FROM V$SQL Q WHERE Q.PROGRAM_ID = V_OBJ AND Q.EXECUTIONS > 0
                   ORDER BY Q.PROGRAM_LINE#, Q.LAST_ACTIVE_TIME DESC) LOOP
            W('VQ|Q3|줄 ' || R.LN || '|' || R.SQL_ID || ' #' || R.CH || '|PHV ' || R.PHV || '|' || R.MODULE || '|실행 ' || R.EX || '|1번 ' || R.ELA || '초|CPU ' || R.CPU
              || '|IO대기 ' || R.IOW || '|경합 ' || R.CCW || '|버퍼 ' || R.BUF || '|디스크 ' || R.DSK || '|왕복 ' || R.FE || '|행 ' || R.RW || '|행/왕복 ' || R.RPF || '|마지막 ' || R.LA);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q3|오류|' || SQLERRM);
    END;

    -- Q4 최근 3시간 화면 세션 활동 표본(1초 1표본). 문장, 계획 줄, 대기 종류별
    BEGIN
        FOR R IN (SELECT * FROM (
                    SELECT H.SQL_ID, NVL(TO_CHAR(H.SQL_PLAN_LINE_ID), '-') PL, NVL(H.EVENT, 'ON CPU') EV, NVL(H.MODULE, '-') MD, COUNT(*) CNT,
                           TO_CHAR(MIN(H.SAMPLE_TIME), 'MM-DD HH24:MI:SS') T1, TO_CHAR(MAX(H.SAMPLE_TIME), 'MM-DD HH24:MI:SS') T2
                      FROM V$ACTIVE_SESSION_HISTORY H
                     WHERE H.SAMPLE_TIME > SYSTIMESTAMP - INTERVAL '3' HOUR
                       AND H.SQL_ID IN (SELECT Q.SQL_ID FROM V$SQL Q WHERE Q.PROGRAM_ID = V_OBJ)
                     GROUP BY H.SQL_ID, H.SQL_PLAN_LINE_ID, H.EVENT, H.MODULE
                     ORDER BY COUNT(*) DESC) WHERE ROWNUM <= 20) LOOP
            W('VQ|Q4|' || R.SQL_ID || '|계획 줄 ' || R.PL || '|' || R.EV || '|' || R.MD || '|표본 ' || R.CNT || '|' || R.T1 || ' ~ ' || R.T2);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q4|오류|' || SQLERRM);
    END;

    -- Q5 이 세션에서 202610, 사업부 8개로 실행. 1회차 = DB 안 읽기 시간, 2회차 = 결과 칸 값 바이트
    BEGIN
        T0 := DBMS_UTILITY.GET_TIME;
        PKG_SCP0085.P_SCP0085_GET_ENDING_INVENTORY(V_YM, V_DIV, 'ALL', NULL, NULL, NULL, 'F', R1, R2);
        P := (DBMS_UTILITY.GET_TIME - T0) / 100;
        DECLARE S1 NUMBER; N1 NUMBER;
        BEGIN
            N1 := F_CNT(R1, S1);
            W('VQ|Q5|1회차 읽기|프로시저 ' || TO_CHAR(P, 'FM9990.00') || '초|RC1 ' || N1 || '행 ' || TO_CHAR(S1, 'FM9990.00') || '초|합계 ' || TO_CHAR(P + S1, 'FM9990.00') || '초');
        END;
        T0 := DBMS_UTILITY.GET_TIME;
        PKG_SCP0085.P_SCP0085_GET_ENDING_INVENTORY(V_YM, V_DIV, 'ALL', NULL, NULL, NULL, 'F', R1, R2);
        P := (DBMS_UTILITY.GET_TIME - T0) / 100;
        W('VQ|Q5|2회차 프로시저|' || TO_CHAR(P, 'FM9990.00') || '초');
        P_BYTES('RC1 결과', R1);
    EXCEPTION WHEN OTHERS THEN W('VQ|Q5|오류|' || SQLERRM);
    END;

    -- Q6 결과 1번 문장 계획 줄별 실측(이 세션 1회차). 시간, 버퍼 상위 15줄과 추정 행 차이
    BEGIN
        SELECT SQL_ID, CHILD_NUMBER INTO V_SQL, V_CH
          FROM (SELECT Q.SQL_ID, Q.CHILD_NUMBER FROM V$SQL Q
                 WHERE Q.SQL_TEXT LIKE 'SELECT SA.YYYYMM , SA.DIVISION_ID , SA.COMPANY_ID%'
                 ORDER BY Q.LAST_ACTIVE_TIME DESC)
         WHERE ROWNUM = 1;
        W('VQ|Q6|결과 문장|' || V_SQL || ' #' || V_CH);
        FOR R IN (SELECT * FROM (SELECT S.ID, S.PARENT_ID PID, S.OPERATION || ' ' || S.OPTIONS OP, NVL(S.OBJECT_NAME, '-') OBJ, S.LAST_STARTS ST, S.CARDINALITY ER,
                                        S.LAST_OUTPUT_ROWS RW, ROUND(S.LAST_ELAPSED_TIME / 1E6, 2) SEC, S.LAST_CR_BUFFER_GETS BUF, S.LAST_DISK_READS DSK
                                   FROM V$SQL_PLAN_STATISTICS_ALL S WHERE S.SQL_ID = V_SQL AND S.CHILD_NUMBER = V_CH
                                  ORDER BY S.LAST_ELAPSED_TIME DESC NULLS LAST, S.ID) WHERE ROWNUM <= 15) LOOP
            W('VQ|Q6|줄 ' || R.ID || '|위 ' || R.PID || '|' || R.OP || '|' || R.OBJ || '|시작 ' || R.ST || '|추정 ' || R.ER || '|실제 ' || R.RW || '|' || R.SEC || '초|버퍼 ' || R.BUF || '|디스크 ' || R.DSK);
        END LOOP;
        FOR R IN (SELECT S.ID, S.OPERATION || ' ' || S.OPTIONS OP, NVL(S.OBJECT_NAME, '-') OBJ, S.CARDINALITY ER, S.LAST_OUTPUT_ROWS RW, S.LAST_STARTS ST
                    FROM V$SQL_PLAN_STATISTICS_ALL S WHERE S.SQL_ID = V_SQL AND S.CHILD_NUMBER = V_CH
                     AND S.LAST_OUTPUT_ROWS > 100 AND S.LAST_OUTPUT_ROWS > 10 * NVL(S.CARDINALITY, 0) * GREATEST(S.LAST_STARTS, 1)
                   ORDER BY S.ID) LOOP
            W('VQ|Q7|추정 차이|줄 ' || R.ID || '|' || R.OP || '|' || R.OBJ || '|시작 ' || R.ST || '|추정 ' || R.ER || '|실제 ' || R.RW);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q6|오류|' || SQLERRM);
    END;

    -- Q8 기말재고 원장 202610 행 수와 통계
    BEGIN
        SELECT COUNT(*) INTO N FROM SCP_ANL_MONTH_END_STOCK_R WHERE YYYYMM = V_YM;
        W('VQ|Q8|SCP_ANL_MONTH_END_STOCK_R ' || V_YM || '|' || N || '행|사내 133302행');
        FOR R IN (SELECT TABLE_NAME, NUM_ROWS, BLOCKS, TO_CHAR(LAST_ANALYZED, 'YYYY-MM-DD') LA, STALE_STATS FROM ALL_TAB_STATISTICS
                   WHERE OWNER = 'SCM_MGR' AND TABLE_NAME IN ('SCP_ANL_MONTH_END_STOCK_R', 'SCP_MST_ITEM_CELL_CF', 'SCP_MST_FINAL_ITEM') AND PARTITION_NAME IS NULL ORDER BY 1) LOOP
            W('VQ|Q8|' || R.TABLE_NAME || ' 통계|행 ' || R.NUM_ROWS || '|블록 ' || R.BLOCKS || '|' || R.LA || '|오래됨 ' || R.STALE_STATS);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q8|오류|' || SQLERRM);
    END;

    ROLLBACK;
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
SPOOL OFF
