-- UI_속도점검_SCP0031_20261217_1935 v1 (클라우드 실행, 조회만 함. 시험 행은 임시 표에만 넣고 ROLLBACK 함)
-- 목적: 1915 회신에서 클라우드만 느린 DELETE GT_SCP0031_FNL(1행 7.6us, 사내 0.55us) 원인 확인
--   T1 임시 표 undo 시험: 이 세션에서 GT_SCP0031_FNL 에 10만 행 INSERT, DELETE 뒤 redo, undo, 영구 undo 블록, 임시 undo 사용량 비교
--   T2 임시 표 undo 가 듣지 않는 조건: 호환 버전, 보조 로그, 강제 로그, 임시 표 색인, 임시 표 통계 설정, 사용자 임시 영역
--   T3 화면 호출 다시 보기: SQL 로그 EXECUTE_TIME 은 호출이 끝난 시각이므로 [끝 - 실행 시간, 끝] 구간의 DB 활동 표본을 다시 셈
--   T4 결과 문장 공유 실패와 재파싱 원인
--   T5 화면 세션 재사용과 세션별 남은 임시 표 크기
-- 실행: SCM_MGR 로 새로 접속한 직후 SQL Developer F5 또는 SQL*Plus @파일. 다른 문장을 먼저 실행한 세션이면 T1 결과가 달라지므로 새 접속에서 실행
-- 회신: Output 창 VQ 줄 전체 또는 UI_SCP0031_20261217_1935_RESULT.log
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0031_20261217_1935_RESULT.log
DECLARE
    V_BODY NUMBER; V_SPEC NUMBER; N NUMBER; T0 NUMBER;
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    TYPE T_KEYS IS TABLE OF VARCHAR2(200);
    TYPE T_VALS IS TABLE OF NUMBER;
    M0 T_NUM; U0 NUMBER; B0 NUMBER;
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
    PROCEDURE QP(P_TAG VARCHAR2, P_SQL VARCHAR2) IS
        C SYS_REFCURSOR; V VARCHAR2(4000);
    BEGIN
        OPEN C FOR P_SQL;
        LOOP FETCH C INTO V; EXIT WHEN C%NOTFOUND; W('VQ|' || P_TAG || '|' || V); END LOOP;
        CLOSE C;
    EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|오류|' || SQLERRM);
    END;
    -- 이 세션 통계와 임시 undo 사용량(이 인스턴스) 보관
    PROCEDURE SNAP IS
        K T_KEYS; V1 T_VALS;
    BEGIN
        M0.DELETE;
        EXECUTE IMMEDIATE 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE S.STATISTIC# = N.STATISTIC# AND N.NAME IN (''redo size'', ''undo change vector size'', ''session logical reads'', ''db block changes'', ''CPU used by this session'')'
            BULK COLLECT INTO K, V1;
        FOR I IN 1 .. K.COUNT LOOP M0(K(I)) := V1(I); END LOOP;
        BEGIN
            EXECUTE IMMEDIATE 'SELECT NVL(SUM(TXNCOUNT), 0), NVL(SUM(UNDOBLKCNT), 0) FROM V$TEMPUNDOSTAT' INTO U0, B0;
        EXCEPTION WHEN OTHERS THEN U0 := NULL; B0 := NULL; W('VQ|T1|임시 undo 통계 오류|' || SQLERRM);
        END;
    EXCEPTION WHEN OTHERS THEN W('VQ|T1|세션 통계 오류|' || SQLERRM);
    END;
    PROCEDURE DIFF(P_TAG VARCHAR2, P_SEC NUMBER) IS
        K T_KEYS; V1 T_VALS; U1 NUMBER; B1 NUMBER; UB NUMBER; UR NUMBER;
    BEGIN
        W('VQ|' || P_TAG || '|시간|' || TO_CHAR(P_SEC, 'FM9990.00') || '초');
        EXECUTE IMMEDIATE 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S, V$STATNAME N WHERE S.STATISTIC# = N.STATISTIC# AND N.NAME IN (''redo size'', ''undo change vector size'', ''session logical reads'', ''db block changes'', ''CPU used by this session'') ORDER BY N.NAME'
            BULK COLLECT INTO K, V1;
        FOR I IN 1 .. K.COUNT LOOP
            W('VQ|' || P_TAG || '|' || K(I) || '|' || (V1(I) - CASE WHEN M0.EXISTS(K(I)) THEN M0(K(I)) ELSE 0 END));
        END LOOP;
        BEGIN
            EXECUTE IMMEDIATE 'SELECT NVL(SUM(TXNCOUNT), 0), NVL(SUM(UNDOBLKCNT), 0) FROM V$TEMPUNDOSTAT' INTO U1, B1;
            W('VQ|' || P_TAG || '|임시 undo 거래 수 증가|' || (U1 - U0) || '|임시 undo 블록 증가|' || (B1 - B0));
        EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|임시 undo 통계 오류|' || SQLERRM);
        END;
        BEGIN
            EXECUTE IMMEDIATE 'SELECT NVL(MAX(T.USED_UBLK), 0), NVL(MAX(T.USED_UREC), 0) FROM V$TRANSACTION T, V$SESSION S WHERE S.SID = SYS_CONTEXT(''USERENV'', ''SID'') AND T.ADDR = S.TADDR'
                INTO UB, UR;
            W('VQ|' || P_TAG || '|영구 undo 블록(이 거래)|' || UB || '|영구 undo 기록|' || UR);
        EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|거래 조회 오류|' || SQLERRM);
        END;
    END;
BEGIN
    W('VQ|HEAD|SCP0031|PERF_1935|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|인스턴스 ' || SYS_CONTEXT('USERENV','INSTANCE') || '|SID ' || SYS_CONTEXT('USERENV','SID') || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));

    -- T1 임시 표 undo 시험. 이 세션이 임시 표를 이미 썼는지 먼저 출력
    QP('T1', 'SELECT ''시험 전 이 세션 임시 영역|'' || COUNT(*) || ''개|'' || NVL(SUM(BLOCKS), 0) || ''블록|0개여야 새 접속'' FROM V$TEMPSEG_USAGE WHERE SESSION_ADDR = (SELECT SADDR FROM V$SESSION WHERE SID = SYS_CONTEXT(''USERENV'', ''SID''))');
    QP('T1', 'SELECT ''이 세션|temp_undo_enabled|'' || VALUE FROM V$PARAMETER WHERE NAME = ''temp_undo_enabled''');
    BEGIN
        SAVEPOINT SP_T1;
        SNAP;
        T0 := DBMS_UTILITY.GET_TIME;
        EXECUTE IMMEDIATE 'INSERT INTO GT_SCP0031_FNL (DIVISION_ID, OPERATION_GROUP, CELL_ITEM_ID, ITEM_ID, MEASURE, B_YYYYMMDD, YYYYMMDD, YYYYMM, QTY, COLUMN_LABEL_NAME, ATTRIBUTE3) '
            || 'SELECT ''ZZ'', ''A'', ''VQTEST_CELL_'' || MOD(LEVEL, 400), ''VQTEST_ITEM_'' || MOD(LEVEL, 400), ''VQTEST'', ''20261217'', ''D_20261217'', ''202612'', LEVEL, ''VQTEST LABEL'', ''#FFFFFF'' FROM DUAL CONNECT BY LEVEL <= 100000';
        DIFF('T1I', (DBMS_UTILITY.GET_TIME - T0) / 100);
        SNAP;
        T0 := DBMS_UTILITY.GET_TIME;
        EXECUTE IMMEDIATE 'DELETE GT_SCP0031_FNL WHERE DIVISION_ID = ''ZZ'' AND MEASURE = ''VQTEST''';
        N := SQL%ROWCOUNT;
        DIFF('T1D', (DBMS_UTILITY.GET_TIME - T0) / 100);
        W('VQ|T1D|삭제 행|' || N);
        ROLLBACK TO SP_T1;
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM GT_SCP0031_FNL WHERE MEASURE = ''VQTEST''' INTO N;
        W('VQ|T1|되돌린 뒤 시험 행|' || N);
    EXCEPTION WHEN OTHERS THEN W('VQ|T1|오류|' || SQLERRM); ROLLBACK TO SP_T1;
    END;

    -- T2 임시 표 undo 가 듣지 않는 조건
    QP('T2', 'SELECT ''인스턴스 '' || INST_ID || ''|'' || NAME || ''|'' || VALUE || ''|바뀜 '' || ISMODIFIED FROM GV$PARAMETER WHERE NAME IN (''compatible'', ''temp_undo_enabled'', ''undo_tablespace'', ''cluster_database'', ''optimizer_features_enable'') ORDER BY NAME, INST_ID');
    QP('T2', 'SELECT ''DB|역할 '' || DATABASE_ROLE || ''|보조 로그 '' || SUPPLEMENTAL_LOG_DATA_MIN || ''|강제 로그 '' || FORCE_LOGGING || ''|'' || LOG_MODE FROM V$DATABASE');
    QP('T2', 'SELECT ''버전|'' || BANNER_FULL FROM V$VERSION WHERE ROWNUM = 1');
    QP('T2', 'SELECT ''임시 undo 10분 통계|인스턴스 '' || INST_ID || ''|'' || TO_CHAR(BEGIN_TIME, ''HH24:MI'') || ''~'' || TO_CHAR(END_TIME, ''HH24:MI'') || ''|거래 '' || TXNCOUNT || ''|블록 '' || UNDOBLKCNT FROM GV$TEMPUNDOSTAT WHERE END_TIME > SYSDATE - 1 / 24 ORDER BY INST_ID, BEGIN_TIME');
    QP('T2', 'SELECT ''임시 표|'' || T.TABLE_NAME || ''|'' || T.DURATION || ''|색인 '' || (SELECT COUNT(*) FROM ALL_INDEXES I WHERE I.TABLE_OWNER = T.OWNER AND I.TABLE_NAME = T.TABLE_NAME) || ''|LOB '' || (SELECT COUNT(*) FROM ALL_LOBS L WHERE L.OWNER = T.OWNER AND L.TABLE_NAME = T.TABLE_NAME) || ''|열 '' || (SELECT COUNT(*) FROM ALL_TAB_COLUMNS C WHERE C.OWNER = T.OWNER AND C.TABLE_NAME = T.TABLE_NAME) FROM ALL_TABLES T WHERE T.OWNER = ''SCM_MGR'' AND T.TABLE_NAME LIKE ''GT\_SCP0031%'' ESCAPE ''\'' ORDER BY 1');
    QP('T2', 'SELECT ''임시 표 통계 설정|GLOBAL_TEMP_TABLE_STATS|'' || DBMS_STATS.GET_PREFS(''GLOBAL_TEMP_TABLE_STATS'') FROM DUAL');
    QP('T2', 'SELECT ''사용자 임시 영역|'' || USERNAME || ''|'' || TEMPORARY_TABLESPACE || ''|'' || LOCAL_TEMP_TABLESPACE FROM DBA_USERS WHERE USERNAME IN (''SCM_MGR'', ''SCMP_APP'') ORDER BY 1');

    -- T3 화면 호출 다시 보기. EXECUTE_TIME = 화면 서버가 호출을 끝낸 시각, CREATE_DATE = DB 에 기록한 시각
    BEGIN
        SELECT MAX(DECODE(OBJECT_TYPE, 'PACKAGE BODY', OBJECT_ID)), MAX(DECODE(OBJECT_TYPE, 'PACKAGE', OBJECT_ID)) INTO V_BODY, V_SPEC
          FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031';
        FOR R IN (SELECT TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') ET, CAST(EXECUTE_TIME AS TIMESTAMP) ETS, ELAPSED_MS,
                         ROUND((CREATE_DATE - CAST(EXECUTE_TIME AS DATE)) * 86400) GAP, RESULT_COUNT,
                         REGEXP_SUBSTR(DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1), '''([^'']*)''', 1, 3, NULL, 1) DIV,
                         REGEXP_SUBSTR(DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1), '''([^'']*)''', 1, 9, NULL, 1) PT
                    FROM SCM_COM_SQL_LOG
                   WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG) - 300000
                     AND SQL_ID = 'com.lgcns.nscm.callProc'
                     AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0031_GET_GLOBAL_PSI') > 0
                   ORDER BY LOG_SEQ DESC FETCH FIRST 12 ROWS ONLY) LOOP
            W('VQ|T3|끝 ' || R.ET || '|사업부 ' || R.DIV || ' ' || R.PT || '|화면 실행 ' || TO_CHAR(R.ELAPSED_MS / 1000, 'FM9990.0') || '초|결과 ' || NVL(TO_CHAR(R.RESULT_COUNT), '-') || '|DB 기록까지 ' || R.GAP || '초');
            FOR H IN (SELECT H.INST_ID, H.SESSION_ID, COUNT(*) CNT, SUM(CASE WHEN H.SESSION_STATE = 'ON CPU' THEN 1 ELSE 0 END) CPU,
                             TO_CHAR(MIN(H.SAMPLE_TIME), 'HH24:MI:SS') T1, TO_CHAR(MAX(H.SAMPLE_TIME), 'HH24:MI:SS') T2
                        FROM GV$ACTIVE_SESSION_HISTORY H, ALL_USERS U
                       WHERE U.USERNAME = 'SCMP_APP' AND H.USER_ID = U.USER_ID
                         AND H.SAMPLE_TIME BETWEEN R.ETS - NUMTODSINTERVAL(R.ELAPSED_MS / 1000 + 2, 'SECOND') AND R.ETS + NUMTODSINTERVAL(2, 'SECOND')
                         AND (H.PLSQL_ENTRY_OBJECT_ID IN (V_BODY, V_SPEC)
                              OR H.SQL_ID IN (SELECT Q.SQL_ID FROM GV$SQL Q WHERE Q.PROGRAM_ID IN (V_BODY, V_SPEC)))
                       GROUP BY H.INST_ID, H.SESSION_ID ORDER BY CNT DESC) LOOP
                W('VQ|T3|  DB 표본|인스턴스 ' || H.INST_ID || '|SID ' || H.SESSION_ID || '|표본 ' || H.CNT || '|CPU ' || H.CPU || '|' || H.T1 || '~' || H.T2);
            END LOOP;
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|T3|오류|' || SQLERRM);
    END;
    -- 화면 세션 문장별 표본(최근 40분, 본문 줄 단위)
    QP('T3', 'SELECT ''문장별 표본|줄 '' || NVL(TO_CHAR(Q.LN), ''-'') || ''|'' || H.SQL_ID || ''|'' || NVL(H.EVENT, ''ON CPU'') || ''|표본 '' || COUNT(*) FROM GV$ACTIVE_SESSION_HISTORY H, ALL_USERS U, (SELECT SQL_ID, MIN(PROGRAM_LINE#) LN FROM GV$SQL WHERE PROGRAM_ID IN (' || NVL(V_BODY, 0) || ', ' || NVL(V_SPEC, 0) || ') GROUP BY SQL_ID) Q WHERE U.USERNAME = ''SCMP_APP'' AND H.USER_ID = U.USER_ID AND H.SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''40'' MINUTE AND Q.SQL_ID = H.SQL_ID GROUP BY Q.LN, H.SQL_ID, NVL(H.EVENT, ''ON CPU'') ORDER BY COUNT(*) DESC FETCH FIRST 15 ROWS ONLY');

    -- T4 결과 문장과 큰 문장의 커서 공유. 자식 수가 늘면 화면 세션마다 다시 파싱함
    QP('T4', 'SELECT ''커서|인스턴스 '' || INST_ID || ''|줄 '' || PROGRAM_LINE# || ''|'' || SQL_ID || ''|자식 수 '' || COUNT(*) || ''|적재 '' || SUM(LOADS) || ''|무효화 '' || SUM(INVALIDATIONS) || ''|실행 '' || SUM(EXECUTIONS) || ''|파싱 '' || SUM(PARSE_CALLS) FROM GV$SQL WHERE PROGRAM_ID IN (' || NVL(V_BODY, 0) || ', ' || NVL(V_SPEC, 0) || ') GROUP BY INST_ID, PROGRAM_LINE#, SQL_ID HAVING SUM(EXECUTIONS) > 0 AND (COUNT(*) > 1 OR PROGRAM_LINE# IN (144, 229, 394, 486, 1805)) ORDER BY INST_ID, PROGRAM_LINE#');
    QP('T4', 'SELECT ''공유 실패 사유|인스턴스 '' || C.INST_ID || ''|'' || C.SQL_ID || '' #'' || C.CHILD_NUMBER || ''|'' || NVL(REGEXP_SUBSTR(DBMS_LOB.SUBSTR(C.REASON, 2000, 1), ''<reason>([^<]*)'', 1, 1, NULL, 1), ''-'') FROM GV$SQL_SHARED_CURSOR C WHERE C.SQL_ID IN (SELECT SQL_ID FROM GV$SQL WHERE PROGRAM_ID IN (' || NVL(V_BODY, 0) || ', ' || NVL(V_SPEC, 0) || ') AND PROGRAM_LINE# IN (229, 394, 486, 1805)) ORDER BY C.INST_ID, C.SQL_ID, C.CHILD_NUMBER DESC FETCH FIRST 30 ROWS ONLY');

    -- T5 화면 세션 재사용과 세션마다 남은 임시 표 크기(다음 호출 첫 DELETE 가 지울 양)
    QP('T5', 'SELECT ''화면 세션|인스턴스 '' || INST_ID || ''|'' || COUNT(*) || ''개|첫 로그온 '' || TO_CHAR(MIN(LOGON_TIME), ''MM-DD HH24:MI'') || ''|마지막 로그온 '' || TO_CHAR(MAX(LOGON_TIME), ''MM-DD HH24:MI'') FROM GV$SESSION WHERE USERNAME = ''SCMP_APP'' GROUP BY INST_ID ORDER BY INST_ID');
    QP('T5', 'SELECT ''남은 임시 표|인스턴스 '' || U.INST_ID || ''|SID '' || S.SID || ''|로그온 '' || TO_CHAR(S.LOGON_TIME, ''MM-DD HH24:MI'') || ''|'' || U.SEGTYPE || ''|'' || SUM(U.BLOCKS) || ''블록'' FROM GV$TEMPSEG_USAGE U, GV$SESSION S WHERE S.INST_ID = U.INST_ID AND S.SADDR = U.SESSION_ADDR AND S.USERNAME = ''SCMP_APP'' GROUP BY U.INST_ID, S.SID, S.LOGON_TIME, U.SEGTYPE HAVING SUM(U.BLOCKS) >= 1000 ORDER BY SUM(U.BLOCKS) DESC FETCH FIRST 15 ROWS ONLY');

    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
