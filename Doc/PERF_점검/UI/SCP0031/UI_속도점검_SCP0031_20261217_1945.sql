-- UI_속도점검_SCP0031_20261217_1945 v1 (클라우드 실행, 조회만 함, DB 에 쓰지 않음)
-- 목적: 1935 회신 뒤 남은 미확인 2건 확인
--   U1 화면 호출마다 본문 줄별 CPU, 읽기 대기, 하드 파싱 표본과 그 호출을 처리한 세션(접속 시각, 임시 undo 사용 여부)
--   U2 화면 세션 가운데 임시 undo 설정(18:58) 전에 접속해 영구 undo 를 쓰는 세션 수
-- 실행: SCM_MGR 접속, SQL Developer F5 또는 SQL*Plus @파일. 화면에서 Global PSI 조회를 2~3번 한 직후 실행
-- 회신: Output 창 VQ 줄 전체 또는 UI_SCP0031_20261217_1945_RESULT.log
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0031_20261217_1945_RESULT.log
DECLARE
    V_BODY NUMBER; V_SPEC NUMBER; V_LOG VARCHAR2(40); V_TU VARCHAR2(80);
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
    PROCEDURE QP(P_TAG VARCHAR2, P_SQL VARCHAR2) IS
        C SYS_REFCURSOR; V VARCHAR2(4000);
    BEGIN
        OPEN C FOR P_SQL;
        LOOP FETCH C INTO V; EXIT WHEN C%NOTFOUND; W('VQ|' || P_TAG || '|' || V); END LOOP;
        CLOSE C;
    EXCEPTION WHEN OTHERS THEN W('VQ|' || P_TAG || '|오류|' || SQLERRM);
    END;
BEGIN
    W('VQ|HEAD|SCP0031|PERF_1945|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|인스턴스 ' || SYS_CONTEXT('USERENV','INSTANCE') || '|SID ' || SYS_CONTEXT('USERENV','SID') || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    SELECT MAX(DECODE(OBJECT_TYPE, 'PACKAGE BODY', OBJECT_ID)), MAX(DECODE(OBJECT_TYPE, 'PACKAGE', OBJECT_ID)) INTO V_BODY, V_SPEC
      FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031';

    -- U1 화면 호출별 구간. EXECUTE_TIME = 호출 끝 시각, 구간 = [끝 - 실행 시간 - 2초, 끝 + 2초]
    BEGIN
        FOR R IN (SELECT TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') ET, CAST(EXECUTE_TIME AS TIMESTAMP) ETS, ELAPSED_MS,
                         REGEXP_SUBSTR(DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1), '''([^'']*)''', 1, 3, NULL, 1) DIV,
                         REGEXP_SUBSTR(DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1), '''([^'']*)''', 1, 9, NULL, 1) PT
                    FROM SCM_COM_SQL_LOG
                   WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG) - 300000
                     AND SQL_ID = 'com.lgcns.nscm.callProc'
                     AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0031_GET_GLOBAL_PSI') > 0
                   ORDER BY LOG_SEQ DESC FETCH FIRST 12 ROWS ONLY) LOOP
            W('VQ|U1|끝 ' || R.ET || '|사업부 ' || R.DIV || ' ' || R.PT || '|화면 실행 ' || TO_CHAR(R.ELAPSED_MS / 1000, 'FM9990.0') || '초');
            -- 처리 세션과 그 세션의 접속 시각, 임시 undo 영역
            FOR S IN (SELECT H.INST_ID, H.SESSION_ID, H.SESSION_SERIAL#, COUNT(*) CNT,
                             SUM(CASE WHEN H.SESSION_STATE = 'ON CPU' THEN 1 ELSE 0 END) CPU,
                             SUM(CASE WHEN H.WAIT_CLASS IN ('User I/O', 'System I/O') THEN 1 ELSE 0 END) IO,
                             SUM(CASE WHEN H.WAIT_CLASS = 'Cluster' THEN 1 ELSE 0 END) CL,
                             SUM(CASE WHEN H.IN_HARD_PARSE = 'Y' THEN 1 ELSE 0 END) HP
                        FROM GV$ACTIVE_SESSION_HISTORY H, ALL_USERS U
                       WHERE U.USERNAME = 'SCMP_APP' AND H.USER_ID = U.USER_ID
                         AND H.SAMPLE_TIME BETWEEN R.ETS - NUMTODSINTERVAL(R.ELAPSED_MS / 1000 + 2, 'SECOND') AND R.ETS + NUMTODSINTERVAL(2, 'SECOND')
                         AND (H.PLSQL_ENTRY_OBJECT_ID IN (V_BODY, V_SPEC)
                              OR H.SQL_ID IN (SELECT Q.SQL_ID FROM GV$SQL Q WHERE Q.PROGRAM_ID IN (V_BODY, V_SPEC)))
                       GROUP BY H.INST_ID, H.SESSION_ID, H.SESSION_SERIAL# ORDER BY CNT DESC) LOOP
                BEGIN
                    SELECT TO_CHAR(LOGON_TIME, 'MM-DD HH24:MI:SS') INTO V_LOG FROM GV$SESSION
                     WHERE INST_ID = S.INST_ID AND SID = S.SESSION_ID AND SERIAL# = S.SESSION_SERIAL#;
                EXCEPTION WHEN NO_DATA_FOUND THEN V_LOG := '세션 종료됨';
                END;
                SELECT NVL(MAX(CASE WHEN U.SEGTYPE = 'TEMP_UNDO' THEN '임시 undo 영역 있음' END), '임시 undo 영역 없음')
                  INTO V_TU
                  FROM GV$TEMPSEG_USAGE U, GV$SESSION X
                 WHERE X.INST_ID = S.INST_ID AND X.SID = S.SESSION_ID AND X.SERIAL# = S.SESSION_SERIAL#
                   AND U.INST_ID = X.INST_ID AND U.SESSION_ADDR = X.SADDR;
                W('VQ|U1|  세션|인스턴스 ' || S.INST_ID || '|SID ' || S.SESSION_ID || ',' || S.SESSION_SERIAL# || '|로그온 ' || V_LOG || '|' || V_TU
                  || '|표본 ' || S.CNT || '|CPU ' || S.CPU || '|읽기 ' || S.IO || '|클러스터 ' || S.CL || '|하드 파싱 ' || S.HP);
            END LOOP;
            -- 본문 줄별
            FOR L IN (SELECT NVL(TO_CHAR(Q.LN), '-') LN, COUNT(*) CNT,
                             SUM(CASE WHEN H.SESSION_STATE = 'ON CPU' THEN 1 ELSE 0 END) CPU,
                             SUM(CASE WHEN H.WAIT_CLASS IN ('User I/O', 'System I/O') THEN 1 ELSE 0 END) IO,
                             SUM(CASE WHEN H.IN_HARD_PARSE = 'Y' THEN 1 ELSE 0 END) HP,
                             MAX(H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS) KEEP (DENSE_RANK LAST ORDER BY H.SAMPLE_TIME) OP
                        FROM GV$ACTIVE_SESSION_HISTORY H, ALL_USERS U,
                             (SELECT SQL_ID, MIN(PROGRAM_LINE#) LN FROM GV$SQL WHERE PROGRAM_ID IN (V_BODY, V_SPEC) GROUP BY SQL_ID) Q
                       WHERE U.USERNAME = 'SCMP_APP' AND H.USER_ID = U.USER_ID
                         AND H.SAMPLE_TIME BETWEEN R.ETS - NUMTODSINTERVAL(R.ELAPSED_MS / 1000 + 2, 'SECOND') AND R.ETS + NUMTODSINTERVAL(2, 'SECOND')
                         AND Q.SQL_ID(+) = H.SQL_ID
                         AND (H.PLSQL_ENTRY_OBJECT_ID IN (V_BODY, V_SPEC) OR Q.SQL_ID IS NOT NULL)
                       GROUP BY NVL(TO_CHAR(Q.LN), '-') ORDER BY COUNT(*) DESC) LOOP
                W('VQ|U1|  줄 ' || L.LN || '|표본 ' || L.CNT || '|CPU ' || L.CPU || '|읽기 ' || L.IO || '|하드 파싱 ' || L.HP || '|' || L.OP);
            END LOOP;
        END LOOP;
    EXCEPTION WHEN OTHERS THEN W('VQ|U1|오류|' || SQLERRM);
    END;

    -- U2 화면 세션을 접속 시각(임시 undo 설정 18:58 전후)과 임시 영역 종류로 나눔
    QP('U2', 'SELECT ''화면 세션|'' || CASE WHEN S.LOGON_TIME < TO_DATE(''2026-12-17 18:58'', ''YYYY-MM-DD HH24:MI'') THEN ''18:58 전 접속'' ELSE ''18:58 뒤 접속'' END '
          || '|| ''|인스턴스 '' || S.INST_ID || ''|'' || COUNT(*) || ''개|임시 표 쓰는 세션 '' || COUNT(D.SADDR) || ''|그 가운데 임시 undo 영역 없는 세션 '' || SUM(CASE WHEN D.SADDR IS NOT NULL AND T.SADDR IS NULL THEN 1 ELSE 0 END) '
          || 'FROM GV$SESSION S, '
          || '(SELECT DISTINCT INST_ID, SESSION_ADDR SADDR FROM GV$TEMPSEG_USAGE WHERE SEGTYPE = ''DATA'') D, '
          || '(SELECT DISTINCT INST_ID, SESSION_ADDR SADDR FROM GV$TEMPSEG_USAGE WHERE SEGTYPE = ''TEMP_UNDO'') T '
          || 'WHERE S.USERNAME = ''SCMP_APP'' AND D.INST_ID(+) = S.INST_ID AND D.SADDR(+) = S.SADDR AND T.INST_ID(+) = S.INST_ID AND T.SADDR(+) = S.SADDR '
          || 'GROUP BY CASE WHEN S.LOGON_TIME < TO_DATE(''2026-12-17 18:58'', ''YYYY-MM-DD HH24:MI'') THEN ''18:58 전 접속'' ELSE ''18:58 뒤 접속'' END, S.INST_ID ORDER BY 1, S.INST_ID');
    QP('U2', 'SELECT ''임시 undo 영역 없이 임시 표 쓰는 세션|인스턴스 '' || S.INST_ID || ''|SID '' || S.SID || ''|로그온 '' || TO_CHAR(S.LOGON_TIME, ''MM-DD HH24:MI'') || ''|임시 표 '' || SUM(U.BLOCKS) || ''블록'' '
          || 'FROM GV$SESSION S, GV$TEMPSEG_USAGE U WHERE S.USERNAME = ''SCMP_APP'' AND U.INST_ID = S.INST_ID AND U.SESSION_ADDR = S.SADDR AND U.SEGTYPE = ''DATA'' '
          || 'AND NOT EXISTS (SELECT 1 FROM GV$TEMPSEG_USAGE X WHERE X.INST_ID = S.INST_ID AND X.SESSION_ADDR = S.SADDR AND X.SEGTYPE = ''TEMP_UNDO'') '
          || 'GROUP BY S.INST_ID, S.SID, S.LOGON_TIME ORDER BY SUM(U.BLOCKS) DESC FETCH FIRST 15 ROWS ONLY');

    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
