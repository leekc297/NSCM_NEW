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
