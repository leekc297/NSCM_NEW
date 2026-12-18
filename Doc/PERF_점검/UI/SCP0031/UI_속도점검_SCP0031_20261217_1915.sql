-- UI_속도점검_SCP0031_20261217_1915 v1 (클라우드 실행, 조회만 함, DB 에 쓰지 않음. 화면과 같이 임시 표만 채움)
-- 목적: SCP0031 조회 전체 구간 점검
--   A 반영 상태(패키지, 임시 표 undo 설정, 화면 세션 접속 시각), 화면 호출별 화면 실행 시간 대 DB 활동 시간, 화면 세션 문장별 활동 표본, 다른 작업 부하
--   B 같은 조건 2번 실행. 프로시저 단계(P)와 결과 받기 단계(F)마다 0.05초 넘는 문장 전부, 시간 구성(DB CPU, 파싱, PL/SQL), 세션 통계, 대기
--   C 결과 문장 계획 줄별 실측(3번째 실행, 실행 통계 수집이라 시간이 늘어남)
-- 실행: SCM_MGR 접속, SQL Developer F5 또는 SQL*Plus @파일. 화면에서 Global PSI 조회를 2~3번 한 직후 실행
-- 회신: Output 창 VQ 줄 전체 또는 UI_SCP0031_20261217_1915_RESULT.log
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0031_20261217_1915_RESULT.log
DECLARE
    V_OBJ NUMBER; N NUMBER; V_DDL DATE;
    R1 SYS_REFCURSOR; R2 SYS_REFCURSOR;
    TYPE T_ARG IS TABLE OF VARCHAR2(400) INDEX BY PLS_INTEGER;
    A T_ARG;
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    TYPE T_KEYS IS TABLE OF VARCHAR2(200);
    TYPE T_VALS IS TABLE OF NUMBER;
    -- 문장별 누적값 보관(실행 전), 세션 통계와 대기 보관(실행 전)
    S_ELA T_NUM; S_CPU T_NUM; S_IOW T_NUM; S_BUF T_NUM; S_DSK T_NUM; S_EXE T_NUM; S_ROW T_NUM;
    M_VAL T_NUM; E_TIM T_NUM; E_CNT T_NUM;
    T0 NUMBER; P NUMBER; S1 NUMBER; N1 NUMBER;
    G_ERR BOOLEAN := FALSE;
    V_SUM NUMBER := 0;
    TM_K T_NUM;
    V_TXT VARCHAR2(4000); V_SQL VARCHAR2(13); V_CH NUMBER;
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
    -- 한 열 결과를 VQ 줄로 출력. 권한이 없거나 오류면 그 항목만 오류 줄
    PROCEDURE QP(P_TAG VARCHAR2, P_SQL VARCHAR2) IS
        C SYS_REFCURSOR; V VARCHAR2(4000);
    BEGIN
        G_ERR := FALSE;
        OPEN C FOR P_SQL;
        LOOP FETCH C INTO V; EXIT WHEN C%NOTFOUND; W('VQ|' || P_TAG || '|' || V); END LOOP;
        CLOSE C;
    EXCEPTION WHEN OTHERS THEN G_ERR := TRUE; W('VQ|' || P_TAG || '|오류|' || SQLERRM);
    END;
    FUNCTION F_CNT(P_RC IN OUT SYS_REFCURSOR, P_SEC OUT NUMBER) RETURN NUMBER IS
        C INTEGER; K NUMBER := 0; X NUMBER := DBMS_UTILITY.GET_TIME;
    BEGIN
        C := DBMS_SQL.TO_CURSOR_NUMBER(P_RC);
        WHILE DBMS_SQL.FETCH_ROWS(C) > 0 LOOP K := K + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(C);
        P_SEC := (DBMS_UTILITY.GET_TIME - X) / 100;
        RETURN K;
    END;
    PROCEDURE SNAP IS
        K T_KEYS; V1 T_VALS; V2 T_VALS;
    BEGIN
        S_ELA.DELETE; S_CPU.DELETE; S_IOW.DELETE; S_BUF.DELETE; S_DSK.DELETE; S_EXE.DELETE; S_ROW.DELETE;
        FOR R IN (SELECT Q.PROGRAM_LINE# || '|' || Q.SQL_ID || ' #' || Q.CHILD_NUMBER KY, Q.ELAPSED_TIME, Q.CPU_TIME, Q.USER_IO_WAIT_TIME,
                         Q.BUFFER_GETS, Q.DISK_READS, Q.EXECUTIONS, Q.ROWS_PROCESSED
                    FROM V$SQL Q WHERE Q.PROGRAM_ID = V_OBJ) LOOP
            S_ELA(R.KY) := R.ELAPSED_TIME; S_CPU(R.KY) := R.CPU_TIME; S_IOW(R.KY) := R.USER_IO_WAIT_TIME;
            S_BUF(R.KY) := R.BUFFER_GETS; S_DSK(R.KY) := R.DISK_READS; S_EXE(R.KY) := R.EXECUTIONS; S_ROW(R.KY) := R.ROWS_PROCESSED;
        END LOOP;
        M_VAL.DELETE; E_TIM.DELETE; E_CNT.DELETE;
        BEGIN
            EXECUTE IMMEDIATE 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE S.STATISTIC# = N.STATISTIC# AND N.NAME IN (''session logical reads'', ''physical reads'', ''physical reads cache'', ''physical reads direct'', ''physical read total IO requests'', ''cell flash cache read hits'', ''physical reads direct temporary tablespace'', ''redo size'', ''undo change vector size'', ''parse count (hard)'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'')'
                BULK COLLECT INTO K, V1;
            FOR I IN 1 .. K.COUNT LOOP M_VAL(K(I)) := V1(I); END LOOP;
            EXECUTE IMMEDIATE 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'') AND WAIT_CLASS <> ''Idle'''
                BULK COLLECT INTO K, V1, V2;
            FOR I IN 1 .. K.COUNT LOOP E_TIM(K(I)) := V1(I); E_CNT(K(I)) := V2(I); END LOOP;
            TM_K.DELETE;
            EXECUTE IMMEDIATE 'SELECT STAT_NAME, VALUE FROM V$SESS_TIME_MODEL WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'')'
                BULK COLLECT INTO K, V1;
            FOR I IN 1 .. K.COUNT LOOP TM_K(K(I)) := V1(I); END LOOP;
        EXCEPTION WHEN OTHERS THEN W('VQ|S0|세션 통계 오류|' || SQLERRM);
        END;
    END;
    -- 실행 뒤 증가분. 0.3초 넘는 문장만
    PROCEDURE DIFF(P_TAG VARCHAR2) IS
        K T_KEYS; V1 T_VALS; V2 T_VALS; B NUMBER; C NUMBER;
        FUNCTION G(T T_NUM, KY VARCHAR2) RETURN NUMBER IS BEGIN IF T.EXISTS(KY) THEN RETURN T(KY); END IF; RETURN 0; END;
    BEGIN
        V_SUM := 0;
        FOR R IN (SELECT Q.PROGRAM_LINE# LN, Q.PROGRAM_LINE# || '|' || Q.SQL_ID || ' #' || Q.CHILD_NUMBER KY, Q.SQL_ID, Q.CHILD_NUMBER CH, Q.PLAN_HASH_VALUE PHV,
                         Q.ELAPSED_TIME, Q.CPU_TIME, Q.USER_IO_WAIT_TIME, Q.BUFFER_GETS, Q.DISK_READS, Q.EXECUTIONS, Q.ROWS_PROCESSED, SUBSTR(Q.SQL_TEXT, 1, 40) TX
                    FROM V$SQL Q WHERE Q.PROGRAM_ID = V_OBJ ORDER BY Q.PROGRAM_LINE#) LOOP
            IF R.ELAPSED_TIME - G(S_ELA, R.KY) > 50000 THEN
                V_SUM := V_SUM + (R.ELAPSED_TIME - G(S_ELA, R.KY));
                W('VQ|' || P_TAG || '|줄 ' || R.LN || '|' || R.SQL_ID || ' #' || R.CH || '|PHV ' || R.PHV
                  || '|실행 ' || (R.EXECUTIONS - G(S_EXE, R.KY))
                  || '|시간 ' || TO_CHAR((R.ELAPSED_TIME - G(S_ELA, R.KY)) / 1E6, 'FM99990.00')
                  || '초|CPU ' || TO_CHAR((R.CPU_TIME - G(S_CPU, R.KY)) / 1E6, 'FM99990.00')
                  || '|IO대기 ' || TO_CHAR((R.USER_IO_WAIT_TIME - G(S_IOW, R.KY)) / 1E6, 'FM99990.00')
                  || '|버퍼 ' || (R.BUFFER_GETS - G(S_BUF, R.KY)) || '|디스크 ' || (R.DISK_READS - G(S_DSK, R.KY))
                  || '|행 ' || (R.ROWS_PROCESSED - G(S_ROW, R.KY)) || '|' || R.TX);
            END IF;
        END LOOP;
        W('VQ|' || P_TAG || '|0.05초 넘는 문장 합계|' || TO_CHAR(V_SUM / 1E6, 'FM99990.00') || '초');
        BEGIN
            EXECUTE IMMEDIATE 'SELECT STAT_NAME, VALUE FROM V$SESS_TIME_MODEL WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'') AND STAT_NAME IN (''DB time'', ''DB CPU'', ''sql execute elapsed time'', ''parse time elapsed'', ''hard parse elapsed time'', ''PL/SQL execution elapsed time'') ORDER BY STAT_NAME'
                BULK COLLECT INTO K, V1;
            FOR I IN 1 .. K.COUNT LOOP
                W('VQ|' || P_TAG || '|시간 구성|' || K(I) || '|' || TO_CHAR((V1(I) - G(TM_K, K(I))) / 1E6, 'FM99990.00') || '초');
            END LOOP;
        EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|시간 구성 오류|' || SQLERRM);
        END;
        BEGIN
            EXECUTE IMMEDIATE 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE S.STATISTIC# = N.STATISTIC# AND N.NAME IN (''session logical reads'', ''physical reads'', ''physical reads cache'', ''physical reads direct'', ''physical read total IO requests'', ''cell flash cache read hits'', ''physical reads direct temporary tablespace'', ''redo size'', ''undo change vector size'', ''parse count (hard)'', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'') ORDER BY N.NAME'
                BULK COLLECT INTO K, V1;
            FOR I IN 1 .. K.COUNT LOOP
                W('VQ|' || P_TAG || '|세션 통계|' || K(I) || '|' || (V1(I) - G(M_VAL, K(I))));
            END LOOP;
            EXECUTE IMMEDIATE 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'') AND WAIT_CLASS <> ''Idle'' ORDER BY TIME_WAITED_MICRO DESC'
                BULK COLLECT INTO K, V1, V2;
            FOR I IN 1 .. K.COUNT LOOP
                B := (V1(I) - G(E_TIM, K(I))) / 1E6; C := V2(I) - G(E_CNT, K(I));
                IF B >= 0.1 THEN
                    W('VQ|' || P_TAG || '|세션 대기|' || K(I) || '|' || TO_CHAR(B, 'FM99990.00') || '초|' || C || '번|1번 ' || TO_CHAR(B * 1000 / GREATEST(C, 1), 'FM9990.000') || 'ms');
                END IF;
            END LOOP;
        EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|세션 통계 오류|' || SQLERRM);
        END;
    END;
    PROCEDURE RUN1(P_TAG VARCHAR2) IS
    BEGIN
        SNAP;
        T0 := DBMS_UTILITY.GET_TIME;
        SCM_MGR.PKG_SCP0031.P_SCP0031_GET_GLOBAL_PSI(A(1), A(2), A(3), A(4), A(5), A(6), A(7), A(8), A(9), A(10), A(11), A(12), A(13), A(14), A(15), A(16), R1, R2);
        P := (DBMS_UTILITY.GET_TIME - T0) / 100;
        W('VQ|' || P_TAG || 'P|프로시저 단계|' || TO_CHAR(P, 'FM9990.00') || '초|' || TO_CHAR(SYSDATE, 'HH24:MI:SS'));
        DIFF(P_TAG || 'P');
        CLOSE R2;
        SNAP;
        N1 := F_CNT(R1, S1);
        W('VQ|' || P_TAG || 'F|결과 받기 단계|' || TO_CHAR(S1, 'FM9990.00') || '초|' || N1 || '행|합계 ' || TO_CHAR(P + S1, 'FM9990.00') || '초|' || TO_CHAR(SYSDATE, 'HH24:MI:SS'));
        DIFF(P_TAG || 'F');
    EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|오류|' || SQLERRM);
    END;
BEGIN
    W('VQ|HEAD|SCP0031|PERF_1915|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|인스턴스 ' || SYS_CONTEXT('USERENV','INSTANCE') || '|SID ' || SYS_CONTEXT('USERENV','SID') || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));

    -- A1 반영 상태: 패키지, 변경 표시, 임시 표 undo 설정(인스턴스별, 이 세션), 화면 세션 접속 시각
    BEGIN
        FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' ORDER BY 1) LOOP
            W('VQ|A1|' || R.OBJECT_TYPE || '|' || R.STATUS || '|LAST_DDL ' || R.DDL);
        END LOOP;
        SELECT OBJECT_ID, LAST_DDL_TIME INTO V_OBJ, V_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' AND OBJECT_TYPE = 'PACKAGE BODY';
        SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261217-SCP0031PIVOT]') > 0;
        W('VQ|A1|이번 변경 표시 줄|' || N || '줄|4줄 = 반영됨');
    EXCEPTION WHEN OTHERS THEN W('VQ|A1|오류|' || SQLERRM);
    END;
    QP('A1', 'SELECT ''인스턴스 '' || INST_ID || ''|temp_undo_enabled|'' || VALUE || ''|바뀜 '' || ISMODIFIED FROM GV$PARAMETER WHERE NAME = ''temp_undo_enabled'' ORDER BY INST_ID');
    QP('A1', 'SELECT ''이 세션|temp_undo_enabled|'' || VALUE FROM V$PARAMETER WHERE NAME = ''temp_undo_enabled''');
    QP('A1', 'SELECT ''화면 세션|인스턴스 '' || INST_ID || ''|SID '' || SID || ''|로그온 '' || TO_CHAR(LOGON_TIME, ''MM-DD HH24:MI:SS'') || ''|'' || STATUS || ''|'' || NVL(MODULE, ''-'') FROM GV$SESSION WHERE USERNAME = ''SCMP_APP'' ORDER BY LOGON_TIME DESC FETCH FIRST 15 ROWS ONLY');

    -- A2 화면 호출 최근 12건. 호출 시간 안에 화면 세션이 SCP0031 문장으로 DB 에서 일한 표본 수(1초 1개, 두 인스턴스)
    --    화면 실행 - DB 활동 = 화면 서버 처리, 전송 시간
    BEGIN
        A.DELETE;
        FOR R IN (SELECT TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') ET, CAST(EXECUTE_TIME AS TIMESTAMP) ETS, ELAPSED_MS, CREATED_BY,
                         DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1) TXT
                    FROM SCM_COM_SQL_LOG
                   WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG) - 300000
                     AND SQL_ID = 'com.lgcns.nscm.callProc'
                     AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0031_GET_GLOBAL_PSI') > 0
                   ORDER BY LOG_SEQ DESC FETCH FIRST 12 ROWS ONLY) LOOP
            IF A.COUNT = 0 THEN
                FOR I IN 1 .. 16 LOOP A(I) := REGEXP_SUBSTR(R.TXT, '''([^'']*)''', 1, I, NULL, 1); END LOOP;
            END IF;
            BEGIN
                EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM GV$ACTIVE_SESSION_HISTORY H, ALL_USERS U '
                    || 'WHERE U.USERNAME = ''SCMP_APP'' AND H.USER_ID = U.USER_ID '
                    || 'AND H.SAMPLE_TIME BETWEEN :1 AND :2 + NUMTODSINTERVAL(:3 / 1000 + 1, ''SECOND'') '
                    || 'AND (H.PLSQL_ENTRY_OBJECT_ID = :4 OR H.SQL_ID IN (SELECT Q.SQL_ID FROM V$SQL Q WHERE Q.PROGRAM_ID = :5))'
                    INTO N USING R.ETS, R.ETS, R.ELAPSED_MS, V_OBJ, V_OBJ;
            EXCEPTION WHEN OTHERS THEN N := -1;
            END;
            W('VQ|A2|시작 ' || R.ET || '|화면 실행 ' || TO_CHAR(R.ELAPSED_MS / 1000, 'FM9990.0') || '초|DB 활동 표본 ' || N || '개|' || R.CREATED_BY || '|'
              || SUBSTR(REGEXP_SUBSTR(R.TXT, '\(.*'), 1, 120));
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|A2|오류|' || SQLERRM);
    END;
    IF A.COUNT = 0 OR A(1) IS NULL THEN
        A(1) := '20261116'; A(2) := '20271114'; A(3) := '81'; A(4) := NULL; A(5) := NULL; A(6) := NULL; A(7) := NULL; A(8) := '20261116';
        A(9) := 'FN'; A(10) := '3'; A(11) := 'SCP0031'; A(12) := 'Global PSI'; A(13) := 'VQ_CHECK'; A(14) := 'DAILY'; A(15) := 'Y'; A(16) := 'F';
    END IF;
    A(13) := 'VQ_CHECK';

    -- A3 최근 30분 화면 세션(SCMP_APP)의 SCP0031 문장 활동 표본. 본문 줄, 계획 단계, 대기별
    QP('A3', 'SELECT * FROM (SELECT ''본문 줄 '' || NVL(TO_CHAR(Q.LN), ''-'') || ''|'' || NVL(H.SQL_ID, ''-'') || ''|'' || NVL(H.SQL_PLAN_OPERATION || '' '' || H.SQL_PLAN_OPTIONS, ''-'') || ''|'' || NVL(H.EVENT, ''ON CPU'') || ''|표본 '' || COUNT(*) '
        || 'FROM GV$ACTIVE_SESSION_HISTORY H, ALL_USERS U, (SELECT SQL_ID, MIN(PROGRAM_LINE#) LN FROM V$SQL WHERE PROGRAM_ID = ' || V_OBJ || ' GROUP BY SQL_ID) Q '
        || 'WHERE U.USERNAME = ''SCMP_APP'' AND H.USER_ID = U.USER_ID AND H.SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''30'' MINUTE AND Q.SQL_ID(+) = H.SQL_ID '
        || 'AND (H.PLSQL_ENTRY_OBJECT_ID = ' || V_OBJ || ' OR Q.SQL_ID IS NOT NULL) '
        || 'GROUP BY Q.LN, H.SQL_ID, H.SQL_PLAN_OPERATION, H.SQL_PLAN_OPTIONS, NVL(H.EVENT, ''ON CPU'') ORDER BY COUNT(*) DESC) WHERE ROWNUM <= 25');

    -- A4 같은 시간대 다른 작업 부하. 최근 30분 10분 단위, IO 상위 문장
    QP('A4', 'SELECT ''10분 단위|'' || TO_CHAR(TRUNC(CAST(SAMPLE_TIME AS DATE), ''HH24'') + FLOOR(TO_NUMBER(TO_CHAR(SAMPLE_TIME, ''MI'')) / 10) * 10 / 1440, ''HH24:MI'') || ''|IO 표본 '' || SUM(CASE WHEN WAIT_CLASS = ''User I/O'' THEN 1 ELSE 0 END) || ''|CPU 표본 '' || SUM(CASE WHEN SESSION_STATE = ''ON CPU'' THEN 1 ELSE 0 END) || ''|활동 세션 평균 '' || ROUND(COUNT(*) / 600, 1) FROM GV$ACTIVE_SESSION_HISTORY WHERE SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''30'' MINUTE GROUP BY TRUNC(CAST(SAMPLE_TIME AS DATE), ''HH24'') + FLOOR(TO_NUMBER(TO_CHAR(SAMPLE_TIME, ''MI'')) / 10) * 10 / 1440 ORDER BY 1');
    QP('A4', 'SELECT ''IO 상위 문장|'' || H.SQL_ID || ''|'' || NVL(H.MODULE, ''-'') || ''|'' || NVL(U.USERNAME, TO_CHAR(H.USER_ID)) || ''|표본 '' || COUNT(*) FROM GV$ACTIVE_SESSION_HISTORY H, ALL_USERS U WHERE H.SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''30'' MINUTE AND H.WAIT_CLASS = ''User I/O'' AND U.USER_ID(+) = H.USER_ID GROUP BY H.SQL_ID, NVL(H.MODULE, ''-''), NVL(U.USERNAME, TO_CHAR(H.USER_ID)) ORDER BY COUNT(*) DESC FETCH FIRST 8 ROWS ONLY');

    -- B 화면 최근 조건으로 2번 연속 실행. 단계(P 프로시저, F 결과 받기)마다 0.05초 넘는 문장 전부, 시간 구성, 세션 통계, 대기
    W('VQ|B0|조건|' || A(1) || '~' || A(2) || '|사업부 ' || A(3) || '|계획 ' || A(8) || ' ' || A(9) || ' 차수 ' || A(10) || '|' || A(14) || '|' || A(15));
    RUN1('B1');
    RUN1('B2');

    -- C 결과 문장 계획 줄별 실측. 3번째 실행은 실행 통계 수집이라 시간이 늘어남. 줄 사이 비율로 봄. 누적 = 그 줄 아래 단계 포함
    BEGIN
        EXECUTE IMMEDIATE 'ALTER SESSION SET STATISTICS_LEVEL = ALL';
        RUN1('C0');
        EXECUTE IMMEDIATE 'ALTER SESSION SET STATISTICS_LEVEL = TYPICAL';
        SELECT SQL_ID, CHILD_NUMBER INTO V_SQL, V_CH
          FROM (SELECT Q.SQL_ID, Q.CHILD_NUMBER FROM V$SQL Q WHERE Q.PROGRAM_ID = V_OBJ AND Q.SQL_TEXT LIKE 'WITH XGID%' ORDER BY Q.LAST_ACTIVE_TIME DESC)
         WHERE ROWNUM = 1;
        W('VQ|C1|결과 문장|' || V_SQL || ' #' || V_CH);
        QP('C1', 'SELECT * FROM (SELECT ''줄 '' || S.ID || ''|위 '' || S.PARENT_ID || ''|'' || S.OPERATION || '' '' || S.OPTIONS || ''|'' || NVL(S.OBJECT_NAME, ''-'') || ''|시작 '' || S.LAST_STARTS || ''|추정 '' || S.CARDINALITY || ''|실제 '' || S.LAST_OUTPUT_ROWS || ''|누적 '' || ROUND(S.LAST_ELAPSED_TIME / 1E6, 2) || ''초|버퍼 '' || S.LAST_CR_BUFFER_GETS || ''|디스크 '' || S.LAST_DISK_READS || ''|임시 '' || ROUND(NVL(S.LAST_TEMPSEG_SIZE, 0) / 1048576) || ''MB'' '
            || 'FROM V$SQL_PLAN_STATISTICS_ALL S WHERE S.SQL_ID = ''' || V_SQL || ''' AND S.CHILD_NUMBER = ' || V_CH || ' ORDER BY S.LAST_ELAPSED_TIME DESC NULLS LAST, S.ID) WHERE ROWNUM <= 30');
    EXCEPTION WHEN OTHERS THEN
        W('VQ|C1|오류|' || SQLERRM);
        EXECUTE IMMEDIATE 'ALTER SESSION SET STATISTICS_LEVEL = TYPICAL';
    END;

    -- D 임시 표 행 수
    QP('D1', 'SELECT ''GT_SCP0031_FNL|'' || COUNT(*) || ''행'' FROM SCM_MGR.GT_SCP0031_FNL');
    ROLLBACK;
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
