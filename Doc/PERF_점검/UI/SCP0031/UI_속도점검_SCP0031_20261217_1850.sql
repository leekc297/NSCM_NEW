-- UI_속도점검_SCP0031_20261217_1850 v1 (클라우드 실행, 조회만 함, DB 에 쓰지 않음. 화면과 같이 임시 표만 채움)
-- 목적: 클라우드 조회 30초 이상 구간 확인. 반영 상태, 이번 실행 2번의 문장별 증가분(시간, IO 대기, 디스크 블록), 세션 대기,
--       버퍼 캐시 크기와 원천 표 적재 블록, 같은 시간대 다른 세션 읽기 부하
-- 실행: SCM_MGR 접속, SQL Developer F5 또는 SQL*Plus @파일. 메인 조회를 화면 최근 조건으로 2번 연속 실행함(2번째 = 블록이 캐시에 남는지 확인)
-- 회신: Output 창 VQ 줄 전체 또는 UI_SCP0031_20261217_1850_RESULT.log
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0031_20261217_1850_RESULT.log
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
            EXECUTE IMMEDIATE 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE S.STATISTIC# = N.STATISTIC# AND N.NAME IN (''session logical reads'', ''physical reads'', ''physical reads cache'', ''physical reads direct'', ''physical read total IO requests'', ''physical read total multi block requests'', ''cell flash cache read hits'', ''physical reads direct temporary tablespace'', ''cell physical IO bytes saved by storage index'', ''cell physical IO interconnect bytes returned by smart scan'')'
                BULK COLLECT INTO K, V1;
            FOR I IN 1 .. K.COUNT LOOP M_VAL(K(I)) := V1(I); END LOOP;
            EXECUTE IMMEDIATE 'SELECT EVENT, TIME_WAITED_MICRO, TOTAL_WAITS FROM V$SESSION_EVENT WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'') AND WAIT_CLASS <> ''Idle'''
                BULK COLLECT INTO K, V1, V2;
            FOR I IN 1 .. K.COUNT LOOP E_TIM(K(I)) := V1(I); E_CNT(K(I)) := V2(I); END LOOP;
        EXCEPTION WHEN OTHERS THEN W('VQ|S0|세션 통계 오류|' || SQLERRM);
        END;
    END;
    -- 실행 뒤 증가분. 0.3초 넘는 문장만
    PROCEDURE DIFF(P_TAG VARCHAR2) IS
        K T_KEYS; V1 T_VALS; V2 T_VALS; B NUMBER; C NUMBER;
        FUNCTION G(T T_NUM, KY VARCHAR2) RETURN NUMBER IS BEGIN IF T.EXISTS(KY) THEN RETURN T(KY); END IF; RETURN 0; END;
    BEGIN
        FOR R IN (SELECT Q.PROGRAM_LINE# LN, Q.PROGRAM_LINE# || '|' || Q.SQL_ID || ' #' || Q.CHILD_NUMBER KY, Q.SQL_ID, Q.CHILD_NUMBER CH, Q.PLAN_HASH_VALUE PHV,
                         Q.ELAPSED_TIME, Q.CPU_TIME, Q.USER_IO_WAIT_TIME, Q.BUFFER_GETS, Q.DISK_READS, Q.EXECUTIONS, Q.ROWS_PROCESSED, SUBSTR(Q.SQL_TEXT, 1, 40) TX
                    FROM V$SQL Q WHERE Q.PROGRAM_ID = V_OBJ ORDER BY Q.PROGRAM_LINE#) LOOP
            IF R.ELAPSED_TIME - G(S_ELA, R.KY) > 300000 THEN
                W('VQ|' || P_TAG || '|줄 ' || R.LN || '|' || R.SQL_ID || ' #' || R.CH || '|PHV ' || R.PHV
                  || '|실행 ' || (R.EXECUTIONS - G(S_EXE, R.KY))
                  || '|시간 ' || TO_CHAR((R.ELAPSED_TIME - G(S_ELA, R.KY)) / 1E6, 'FM99990.00')
                  || '초|CPU ' || TO_CHAR((R.CPU_TIME - G(S_CPU, R.KY)) / 1E6, 'FM99990.00')
                  || '|IO대기 ' || TO_CHAR((R.USER_IO_WAIT_TIME - G(S_IOW, R.KY)) / 1E6, 'FM99990.00')
                  || '|버퍼 ' || (R.BUFFER_GETS - G(S_BUF, R.KY)) || '|디스크 ' || (R.DISK_READS - G(S_DSK, R.KY))
                  || '|행 ' || (R.ROWS_PROCESSED - G(S_ROW, R.KY)) || '|' || R.TX);
            END IF;
        END LOOP;
        BEGIN
            EXECUTE IMMEDIATE 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE S.STATISTIC# = N.STATISTIC# AND N.NAME IN (''session logical reads'', ''physical reads'', ''physical reads cache'', ''physical reads direct'', ''physical read total IO requests'', ''physical read total multi block requests'', ''cell flash cache read hits'', ''physical reads direct temporary tablespace'', ''cell physical IO bytes saved by storage index'', ''cell physical IO interconnect bytes returned by smart scan'') ORDER BY N.NAME'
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
        CLOSE R2;
        N1 := F_CNT(R1, S1);
        W('VQ|' || P_TAG || '|합계|프로시저 ' || TO_CHAR(P, 'FM9990.00') || '초|결과 받기 ' || TO_CHAR(S1, 'FM9990.00') || '초|' || N1 || '행|합계 ' || TO_CHAR(P + S1, 'FM9990.00') || '초|'
          || TO_CHAR(SYSDATE, 'HH24:MI:SS'));
        DIFF(P_TAG);
    EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|오류|' || SQLERRM);
    END;
BEGIN
    W('VQ|HEAD|SCP0031|PERF_1850|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|인스턴스 ' || SYS_CONTEXT('USERENV','INSTANCE') || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));

    -- Q1 패키지 상태, 반영 표시(v1, v2 같은 표시), 보관 표
    BEGIN
        FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' ORDER BY 1) LOOP
            W('VQ|Q1|' || R.OBJECT_TYPE || '|' || R.STATUS || '|LAST_DDL ' || R.DDL);
        END LOOP;
        SELECT OBJECT_ID, LAST_DDL_TIME INTO V_OBJ, V_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' AND OBJECT_TYPE = 'PACKAGE BODY';
        SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261217-SCP0031PIVOT]') > 0;
        W('VQ|Q1|이번 변경 표시 줄|' || N || '줄|4줄 = 반영됨');
        SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY';
        W('VQ|Q1|BODY 줄|' || N || '줄|반영 전 1822줄, 반영 뒤 1826줄');
        SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SCP0031_PERF_20261217';
        IF N = 0 THEN W('VQ|Q1|보관 표|없음|v1, v2 10_PATCH 가 바꾸기 전 단계에서 멈췄거나 실행 안 됨'); END IF;
        IF N > 0 THEN QP('Q1', 'SELECT ''보관 표|'' || TO_CHAR(SAVED_AT, ''YYYY-MM-DD HH24:MI:SS'') || ''|원문 LAST_DDL '' || TO_CHAR(LAST_DDL, ''YYYY-MM-DD HH24:MI:SS'') FROM SCM_MGR.ZB_SCP0031_PERF_20261217'); END IF;
    EXCEPTION WHEN OTHERS THEN W('VQ|Q1|오류|' || SQLERRM);
    END;

    -- Q2 화면 호출 기록 최근 10건. 가장 최근 호출 조건을 Q5 실행에 씀
    BEGIN
        A.DELETE;
        FOR R IN (SELECT TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') ET, CAST(EXECUTE_TIME AS DATE) ETD, ELAPSED_MS, CREATED_BY,
                         DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1) TXT
                    FROM SCM_COM_SQL_LOG
                   WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG) - 300000
                     AND SQL_ID = 'com.lgcns.nscm.callProc'
                     AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0031_GET_GLOBAL_PSI') > 0
                   ORDER BY LOG_SEQ DESC FETCH FIRST 10 ROWS ONLY) LOOP
            W('VQ|Q2|시작 ' || R.ET || '|' || CASE WHEN R.ETD > V_DDL THEN 'BODY 컴파일 뒤' ELSE 'BODY 컴파일 전' END || '|실행 ' || R.ELAPSED_MS || 'ms|' || R.CREATED_BY || '|'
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
    A(13) := 'VQ_CHECK';

    -- R1 버퍼 캐시 크기(인스턴스별), 블록 크기, 메모리 설정
    QP('R1', 'SELECT ''인스턴스 '' || INST_ID || ''|'' || COMPONENT || ''|현재 '' || ROUND(CURRENT_SIZE / 1073741824, 2) || ''GB|최소 '' || ROUND(MIN_SIZE / 1073741824, 2) || ''GB'' FROM GV$SGA_DYNAMIC_COMPONENTS WHERE COMPONENT IN (''DEFAULT buffer cache'', ''KEEP buffer cache'', ''RECYCLE buffer cache'', ''shared pool'') ORDER BY INST_ID, COMPONENT');
    QP('R1', 'SELECT NAME || ''|'' || VALUE FROM V$PARAMETER WHERE NAME IN (''db_cache_size'', ''sga_target'', ''sga_max_size'', ''memory_target'', ''db_block_size'', ''db_keep_cache_size'', ''cpu_count'', ''parallel_degree_policy'', ''_serial_direct_read'', ''db_file_multiblock_read_count'') ORDER BY NAME');
    QP('R1', 'SELECT ''인스턴스 수|'' || COUNT(*) || ''|'' || LISTAGG(INSTANCE_NUMBER || '':'' || HOST_NAME || '':'' || STATUS, '', '') WITHIN GROUP (ORDER BY INSTANCE_NUMBER) FROM GV$INSTANCE');

    -- R2 원천 표와 색인 크기, 현재 인스턴스 버퍼에 올라 있는 블록 수
    QP('R2', 'SELECT SEGMENT_NAME || ''|'' || SEGMENT_TYPE || ''|'' || ROUND(BYTES / 1073741824, 2) || ''GB|블록 '' || BLOCKS FROM DBA_SEGMENTS WHERE OWNER = ''SCM_MGR'' AND SEGMENT_NAME IN (''SCP_ANL_PSI_GLOBAL'', ''PK_SCP_ANL_PSI_GLOBAL'') ORDER BY 1');
    IF G_ERR THEN
        QP('R2', 'SELECT SEGMENT_NAME || ''|'' || SEGMENT_TYPE || ''|'' || ROUND(BYTES / 1073741824, 2) || ''GB|블록 '' || BLOCKS FROM USER_SEGMENTS WHERE SEGMENT_NAME IN (''SCP_ANL_PSI_GLOBAL'', ''PK_SCP_ANL_PSI_GLOBAL'') ORDER BY 1');
    END IF;
    QP('R2', 'SELECT INDEX_NAME || ''|높이 '' || BLEVEL || ''|잎 블록 '' || LEAF_BLOCKS || ''|군집도 '' || CLUSTERING_FACTOR || ''|행 '' || NUM_ROWS || ''|'' || TO_CHAR(LAST_ANALYZED, ''YYYY-MM-DD'') FROM ALL_INDEXES WHERE OWNER = ''SCM_MGR'' AND TABLE_NAME = ''SCP_ANL_PSI_GLOBAL''');
    T0 := DBMS_UTILITY.GET_TIME;
    QP('R2', 'SELECT ''버퍼 적재|'' || O.OBJECT_NAME || ''|'' || COUNT(*) || ''블록|'' || ROUND(COUNT(*) * 8 / 1048576, 2) || ''GB(8K 기준)'' FROM V$BH B, ALL_OBJECTS O WHERE O.OWNER = ''SCM_MGR'' AND O.OBJECT_NAME IN (''SCP_ANL_PSI_GLOBAL'', ''PK_SCP_ANL_PSI_GLOBAL'') AND B.OBJD = O.DATA_OBJECT_ID AND B.STATUS <> ''free'' GROUP BY O.OBJECT_NAME');
    W('VQ|R2|버퍼 적재 조회 시간|' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9990.00') || '초');

    -- R3 같은 시간대 다른 세션 읽기 부하. 최근 1시간 전 인스턴스 활동 표본(1초 1표본)
    QP('R3', 'SELECT ''대기 종류|'' || NVL(EVENT, ''ON CPU'') || ''|표본 '' || COUNT(*) FROM GV$ACTIVE_SESSION_HISTORY WHERE SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''1'' HOUR AND (WAIT_CLASS = ''User I/O'' OR SESSION_STATE = ''ON CPU'') GROUP BY NVL(EVENT, ''ON CPU'') ORDER BY COUNT(*) DESC FETCH FIRST 8 ROWS ONLY');
    QP('R3', 'SELECT ''IO 상위 문장|'' || H.SQL_ID || ''|'' || NVL(H.MODULE, ''-'') || ''|'' || NVL(U.USERNAME, H.USER_ID) || ''|IO 표본 '' || COUNT(*) || ''|세션 '' || COUNT(DISTINCT H.INST_ID || '','' || H.SESSION_ID) || ''|'' || TO_CHAR(MIN(H.SAMPLE_TIME), ''HH24:MI'') || ''~'' || TO_CHAR(MAX(H.SAMPLE_TIME), ''HH24:MI'') FROM GV$ACTIVE_SESSION_HISTORY H, ALL_USERS U WHERE H.SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''1'' HOUR AND H.WAIT_CLASS = ''User I/O'' AND U.USER_ID(+) = H.USER_ID GROUP BY H.SQL_ID, NVL(H.MODULE, ''-''), NVL(U.USERNAME, H.USER_ID) ORDER BY COUNT(*) DESC FETCH FIRST 12 ROWS ONLY');
    QP('R3', 'SELECT ''IO 상위 객체|'' || NVL(O.OWNER || ''.'' || O.OBJECT_NAME, TO_CHAR(H.CURRENT_OBJ#)) || ''|IO 표본 '' || COUNT(*) FROM GV$ACTIVE_SESSION_HISTORY H, ALL_OBJECTS O WHERE H.SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''1'' HOUR AND H.WAIT_CLASS = ''User I/O'' AND O.OBJECT_ID(+) = H.CURRENT_OBJ# GROUP BY NVL(O.OWNER || ''.'' || O.OBJECT_NAME, TO_CHAR(H.CURRENT_OBJ#)) ORDER BY COUNT(*) DESC FETCH FIRST 10 ROWS ONLY');
    QP('R3', 'SELECT ''10분 단위|'' || TO_CHAR(TRUNC(CAST(SAMPLE_TIME AS DATE), ''HH24'') + FLOOR(TO_NUMBER(TO_CHAR(SAMPLE_TIME, ''MI'')) / 10) * 10 / 1440, ''HH24:MI'') || ''|IO 표본 '' || SUM(CASE WHEN WAIT_CLASS = ''User I/O'' THEN 1 ELSE 0 END) || ''|CPU 표본 '' || SUM(CASE WHEN SESSION_STATE = ''ON CPU'' THEN 1 ELSE 0 END) || ''|활동 세션 평균 '' || ROUND(COUNT(*) / 600, 1) FROM GV$ACTIVE_SESSION_HISTORY WHERE SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''1'' HOUR GROUP BY TRUNC(CAST(SAMPLE_TIME AS DATE), ''HH24'') + FLOOR(TO_NUMBER(TO_CHAR(SAMPLE_TIME, ''MI'')) / 10) * 10 / 1440 ORDER BY 1');
    QP('R3', 'SELECT ''지금 활동 세션|인스턴스 '' || INST_ID || ''|'' || COUNT(*) || ''개|IO 대기 '' || SUM(CASE WHEN WAIT_CLASS = ''User I/O'' THEN 1 ELSE 0 END) || ''개'' FROM GV$SESSION WHERE STATUS = ''ACTIVE'' AND TYPE = ''USER'' AND WAIT_CLASS <> ''Idle'' GROUP BY INST_ID ORDER BY INST_ID');
    QP('R3', 'SELECT ''초당 지표|인스턴스 '' || INST_ID || ''|'' || METRIC_NAME || ''|'' || ROUND(VALUE, 1) FROM GV$SYSMETRIC WHERE GROUP_ID = 2 AND METRIC_NAME IN (''Physical Reads Per Sec'', ''Logical Reads Per Sec'', ''Buffer Cache Hit Ratio'', ''Average Active Sessions'', ''Host CPU Utilization (%)'') ORDER BY INST_ID, METRIC_NAME');
    -- R4 버퍼 캐시 크기를 바꿨을 때 예상 읽기(현재 인스턴스). 크기 배율 0.5~2
    QP('R4', 'SELECT ''캐시 '' || SIZE_FOR_ESTIMATE || ''MB|배율 '' || SIZE_FACTOR || ''|예상 디스크 읽기 배율 '' || ESTD_PHYSICAL_READ_FACTOR || ''|예상 읽기 시간 '' || ESTD_PHYSICAL_READ_TIME FROM V$DB_CACHE_ADVICE WHERE NAME = ''DEFAULT'' AND ADVICE_STATUS = ''ON'' AND SIZE_FACTOR IN (0.5, 0.75, 1, 1.25, 1.5, 2) AND BLOCK_SIZE = (SELECT VALUE FROM V$PARAMETER WHERE NAME = ''db_block_size'') ORDER BY SIZE_FACTOR');

    -- Q5 화면 최근 조건으로 2번 연속 실행. 문장별 증가분(0.3초 넘는 문장), 세션 통계, 세션 대기
    W('VQ|Q5|조건|' || A(1) || '~' || A(2) || '|사업부 ' || A(3) || '|품목 ' || A(4) || '|별칭 ' || A(5) || '|From ' || A(6) || '|To ' || A(7)
      || '|계획 ' || A(8) || ' ' || A(9) || ' 차수 ' || A(10) || '|' || A(14) || '|' || A(15));
    RUN1('Q5A');
    RUN1('Q5B');

    -- Q8 이 세션 임시 표 행 수
    QP('Q8', 'SELECT ''GT_SCP0031_FNL|'' || COUNT(*) || ''행'' FROM SCM_MGR.GT_SCP0031_FNL');
    QP('Q8', 'SELECT ''GT_SCP0031_RANK|'' || COUNT(*) || ''행'' FROM SCM_MGR.GT_SCP0031_RANK');

    ROLLBACK;
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
