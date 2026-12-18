-- SCP0031_PERF_CLOUD_20261217_V3 90_VERIFY v3 (조회만 함, DB 에 쓰지 않음. 화면과 같이 임시 표만 채움)
-- 10_PATCH 전에 1번, 뒤에 1번 실행. 사업부 81, 82 별 화면 최근 호출 조건으로 메인 조회를 1번씩 실행해 시간, 행 수, 결과 해시를 보임
-- 조회 조건 = 화면 호출 기록(SCM_COM_SQL_LOG)의 사업부별 가장 최근 값. 기록이 없는 사업부는 건너뜀
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL T_SCP0031_PERF_90_VERIFY_20261217_V3.log APPEND
DECLARE
    N NUMBER; T0 NUMBER; P NUMBER;
    R1 SYS_REFCURSOR; R2 SYS_REFCURSOR;
    TYPE T_ARG IS TABLE OF VARCHAR2(400) INDEX BY PLS_INTEGER;
    A T_ARG;
    TYPE T_DIV IS TABLE OF VARCHAR2(20);
    V_DIV T_DIV := T_DIV('81', '82');
    V_TXT VARCHAR2(4000); V_ET VARCHAR2(20);
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
    PROCEDURE F(P_RC IN OUT SYS_REFCURSOR, P_ROWS OUT NUMBER, P_HASH OUT NUMBER, P_SEC OUT NUMBER) IS
        C INTEGER; CNT INTEGER; D DBMS_SQL.DESC_TAB; V VARCHAR2(4000); S VARCHAR2(32767); X NUMBER := DBMS_UTILITY.GET_TIME;
    BEGIN
        C := DBMS_SQL.TO_CURSOR_NUMBER(P_RC);
        DBMS_SQL.DESCRIBE_COLUMNS(C, CNT, D);
        FOR I IN 1 .. CNT LOOP DBMS_SQL.DEFINE_COLUMN(C, I, V, 4000); END LOOP;
        P_ROWS := 0; P_HASH := 0;
        WHILE DBMS_SQL.FETCH_ROWS(C) > 0 LOOP
            S := NULL;
            FOR I IN 1 .. CNT LOOP DBMS_SQL.COLUMN_VALUE(C, I, V); S := SUBSTR(S || '|' || V, 1, 32000); END LOOP;
            P_ROWS := P_ROWS + 1;
            P_HASH := MOD(P_HASH + P_ROWS * DBMS_UTILITY.GET_HASH_VALUE(S, 0, 1073741824), 1000000000000);
        END LOOP;
        DBMS_SQL.CLOSE_CURSOR(C);
        P_SEC := (DBMS_UTILITY.GET_TIME - X) / 100;
    END;
BEGIN
    W('VQ|HEAD|SCP0031|PERF_V3_90|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|스키마 ' || SYS_CONTEXT('USERENV','CURRENT_SCHEMA') || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031_T' ORDER BY 1) LOOP
        W('VQ|V1|' || R.OBJECT_TYPE || '|' || R.STATUS || '|LAST_DDL ' || R.DDL);
    END LOOP;
    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031_T' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261217-SCP0031RANK]') > 0;
    W('VQ|V1|이번 변경 표시 줄|' || N || '줄|0줄 = v3 적용 전 측정, 2줄 = v3 적용 뒤 측정');
    FOR I IN 1 .. V_DIV.COUNT LOOP
        V_TXT := NULL;
        BEGIN
            SELECT TXT, ET INTO V_TXT, V_ET FROM (
                SELECT DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1) TXT, TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') ET
                  FROM SCM_MGR.SCM_COM_SQL_LOG
                 WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) FROM SCM_MGR.SCM_COM_SQL_LOG) - 300000
                   AND SQL_ID = 'com.lgcns.nscm.callProc'
                   AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0031_GET_GLOBAL_PSI') > 0
                   AND REGEXP_SUBSTR(DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1), '''([^'']*)''', 1, 3, NULL, 1) = V_DIV(I)
                 ORDER BY LOG_SEQ DESC) WHERE ROWNUM = 1;
        EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
        END;
        IF V_TXT IS NULL THEN
            W('VQ|V2|사업부 ' || V_DIV(I) || '|화면 호출 기록 없음|건너뜀');
        ELSE
            A.DELETE;
            FOR J IN 1 .. 16 LOOP A(J) := REGEXP_SUBSTR(V_TXT, '''([^'']*)''', 1, J, NULL, 1); END LOOP;
            W('VQ|V2|사업부 ' || V_DIV(I) || '|조건|화면 호출 ' || V_ET || '|기간 ' || A(1) || '~' || A(2) || '|계획 ' || A(8) || ' ' || A(9) || ' 차수 ' || A(10) || '|' || A(14));
            BEGIN
                T0 := DBMS_UTILITY.GET_TIME;
                SCM_MGR.PKG_SCP0031_T.P_SCP0031_GET_GLOBAL_PSI(A(1), A(2), A(3), A(4), A(5), A(6), A(7), A(8), A(9), A(10), A(11), A(12), 'VQ_CHECK', A(14), A(15), A(16), R1, R2);
                P := (DBMS_UTILITY.GET_TIME - T0) / 100;
                CLOSE R2;
                DECLARE NR NUMBER; HS NUMBER; FS NUMBER;
                BEGIN
                    F(R1, NR, HS, FS);
                    W('VQ|V2|사업부 ' || V_DIV(I) || '|프로시저 ' || TO_CHAR(P, 'FM9990.00') || '초|결과 받기 ' || TO_CHAR(FS, 'FM9990.00') || '초|' || NR || '행|해시 ' || HS);
                END;
            EXCEPTION WHEN OTHERS THEN W('VQ|V2|사업부 ' || V_DIV(I) || '|오류|' || SQLERRM);
            END;
        END IF;
    END LOOP;
    FOR R IN (SELECT * FROM (SELECT Q.PROGRAM_LINE# LN, Q.SQL_ID, Q.CHILD_NUMBER CH, Q.EXECUTIONS EX,
                                    ROUND(Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) SEC, ROUND(Q.USER_IO_WAIT_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) IO,
                                    ROUND(Q.DISK_READS / GREATEST(Q.EXECUTIONS, 1)) RD, ROUND(Q.BUFFER_GETS / GREATEST(Q.EXECUTIONS, 1)) BUF,
                                    CASE WHEN Q.SQL_TEXT LIKE 'WITH XGID%' THEN '변경 후 결과 문장' WHEN Q.SQL_TEXT LIKE 'SELECT CASE WHEN A.BOD_ID%' THEN '변경 전 결과 문장' ELSE '-' END KND
                               FROM V$SQL Q, ALL_OBJECTS O
                              WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SCP0031_T' AND O.OBJECT_TYPE = 'PACKAGE BODY'
                                AND Q.PROGRAM_ID = O.OBJECT_ID AND Q.EXECUTIONS > 0 AND Q.LAST_ACTIVE_TIME > SYSDATE - 1 / 48
                              ORDER BY Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) DESC) WHERE ROWNUM <= 8) LOOP
        W('VQ|V3|' || R.LN || '줄|' || R.KND || '|' || R.SQL_ID || ' #' || R.CH || '|실행 ' || R.EX || '|1번 ' || R.SEC || '초|디스크 대기 ' || R.IO || '초|디스크 블록 ' || R.RD || '|버퍼 ' || R.BUF);
    END LOOP;
    ROLLBACK;
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
