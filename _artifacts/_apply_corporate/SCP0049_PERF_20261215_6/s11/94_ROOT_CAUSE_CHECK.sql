-- UI_속도점검_SCP0049_20261215_1805_11차 (근본 원인 점검: 서버 CPU 경합, 화면 로그 CLOB 크기, 같은 조건 중복 호출)
-- ==============================================================================================================
-- 목적 : SCP0049 메인 조회가 PKG 문장 개선 뒤에도 화면 6~12초로 남는 원인 확인. 읽기 전용, DB 변경 없음
--   [R1] 서버 전체 CPU 사용 대 이 DB(2개 인스턴스) CPU 사용. 10초 간격 2번 읽어 차이 계산
--   [R2] 최근 60분 5분 묶음 이 DB(PDB) CPU 코어 수, 활성 세션 평균, 서버 CPU %(PDB 에서 보일 때만)
--   [R3] 최근 60분 DB 안에서 CPU 를 쓴 프로그램 상위 15
--   [R4] 최근 3시간 SCP0049 메인 조회 화면 로그: DB_MS, 로그 PARAMS 길이(조회 결과가 로그에 들어가는지)
--   [R5] 최근 3시간 화면 로그 전체(com.lgcns.nscm.callProc) PARAMS 길이 상위 10, 합계
--   [R6] 최근 3시간 SCP0049 메인 조회 같은 초 시작 중복 건수
-- 실행 : SQL Developer F5 또는 SQL*Plus @파일(SCM_MGR). 화면에서 사업부 81 조회 2~3번 한 직후 실행
-- 결과 : 실행 폴더의 UI_SCP0049_20261215_1805_RESULT.log 파일 1개를 회신
-- ==============================================================================================================

SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0049_20261215_1805_RESULT.log APPEND
PROMPT
PROMPT ===== START UI_SCP0049_20261215_1805
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

PROMPT
PROMPT ===== [R1] 서버 전체 CPU 사용 대 DB CPU 사용(10초 간격 2번 읽음)
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    O1 T_NUM; O2 T_NUM; D1 T_NUM; D2 T_NUM;
    K  VARCHAR2(80);
    PROCEDURE SNAP(O IN OUT T_NUM, D IN OUT T_NUM) IS
    BEGIN
        FOR R IN (SELECT INST_ID, STAT_NAME, VALUE FROM GV$OSSTAT
                   WHERE STAT_NAME IN ('NUM_CPUS', 'NUM_CPU_CORES', 'BUSY_TIME', 'IDLE_TIME', 'USER_TIME', 'SYS_TIME', 'IOWAIT_TIME', 'LOAD', 'OS_CPU_WAIT_TIME', 'RSRC_MGR_CPU_WAIT_TIME')) LOOP
            O(R.INST_ID || ':' || R.STAT_NAME) := R.VALUE;
        END LOOP;
        FOR R IN (SELECT INST_ID, STAT_NAME, VALUE FROM GV$SYS_TIME_MODEL WHERE STAT_NAME IN ('DB CPU', 'background cpu time')) LOOP
            D(R.INST_ID || ':' || R.STAT_NAME) := R.VALUE;
        END LOOP;
    END;
    FUNCTION G(O T_NUM, KK VARCHAR2) RETURN NUMBER IS BEGIN IF O.EXISTS(KK) THEN RETURN O(KK); END IF; RETURN 0; END;
BEGIN
    SNAP(O1, D1);
    DBMS_SESSION.SLEEP(10);
    SNAP(O2, D2);
    FOR I IN (SELECT INST_ID, HOST_NAME, INSTANCE_NAME FROM GV$INSTANCE ORDER BY INST_ID) LOOP
        DECLARE
            P VARCHAR2(10) := I.INST_ID || ':';
            BUSY NUMBER := G(O2, P || 'BUSY_TIME') - G(O1, P || 'BUSY_TIME');
            IDLE NUMBER := G(O2, P || 'IDLE_TIME') - G(O1, P || 'IDLE_TIME');
            USR  NUMBER := G(O2, P || 'USER_TIME') - G(O1, P || 'USER_TIME');
            SYS_ NUMBER := G(O2, P || 'SYS_TIME') - G(O1, P || 'SYS_TIME');
            IOW  NUMBER := G(O2, P || 'IOWAIT_TIME') - G(O1, P || 'IOWAIT_TIME');
            DBC  NUMBER := (G(D2, P || 'DB CPU') - G(D1, P || 'DB CPU') + G(D2, P || 'background cpu time') - G(D1, P || 'background cpu time')) / 1000000;
        BEGIN
            DBMS_OUTPUT.PUT_LINE('[R1] INST ' || I.INST_ID || ' ' || I.INSTANCE_NAME || ' HOST ' || I.HOST_NAME
                || ' CPU수 ' || G(O2, P || 'NUM_CPUS') || ' 코어 ' || G(O2, P || 'NUM_CPU_CORES') || ' LOAD ' || ROUND(G(O2, P || 'LOAD'), 1));
            DBMS_OUTPUT.PUT_LINE('[R1] INST ' || I.INST_ID || ' 10초 동안 서버 CPU 사용 % = ' || ROUND(100 * BUSY / NULLIF(BUSY + IDLE, 0), 1)
                || ' (USER ' || ROUND(100 * USR / NULLIF(BUSY + IDLE, 0), 1) || ', SYS ' || ROUND(100 * SYS_ / NULLIF(BUSY + IDLE, 0), 1)
                || ', IOWAIT ' || ROUND(100 * IOW / NULLIF(BUSY + IDLE, 0), 1) || ')');
            DBMS_OUTPUT.PUT_LINE('[R1] INST ' || I.INST_ID || ' 10초 동안 서버 CPU 사용 초 = ' || ROUND(BUSY / 100, 1)
                || ' , 이 DB(PDB) CPU 사용 초 = ' || ROUND(DBC, 1)
                || ' , DB 밖 사용 초 = ' || ROUND(BUSY / 100 - DBC, 1)
                || ' , DB 몫 % = ' || ROUND(100 * DBC / NULLIF(BUSY / 100, 0), 1));
            DBMS_OUTPUT.PUT_LINE('[R1] INST ' || I.INST_ID || ' 누적 OS_CPU_WAIT_TIME = ' || G(O2, P || 'OS_CPU_WAIT_TIME')
                || ' , RSRC_MGR_CPU_WAIT_TIME = ' || G(O2, P || 'RSRC_MGR_CPU_WAIT_TIME'));
        END;
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[R1] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [R1]

PROMPT
PROMPT ===== [R2] 최근 60분 5분 묶음 이 DB(PDB) CPU 코어 수, 활성 세션 평균, 서버 CPU %(보이면)
DECLARE
    V_N NUMBER := 0;
BEGIN
    FOR R IN (SELECT INST_ID
                   , TO_CHAR(TRUNC(BEGIN_TIME, 'HH24') + FLOOR(TO_NUMBER(TO_CHAR(BEGIN_TIME, 'MI')) / 5) * 5 / 1440, 'MM-DD HH24:MI') AS T5
                   , ROUND(AVG(CASE WHEN METRIC_NAME = 'CPU Usage Per Sec' THEN VALUE END) / 100, 2) AS DB_CORES
                   , ROUND(MAX(CASE WHEN METRIC_NAME = 'CPU Usage Per Sec' THEN VALUE END) / 100, 2) AS DB_CORES_MAX
                   , ROUND(AVG(CASE WHEN METRIC_NAME = 'Average Active Sessions' THEN VALUE END), 2) AS AAS
                FROM GV$CON_SYSMETRIC_HISTORY
               WHERE METRIC_NAME IN ('CPU Usage Per Sec', 'Average Active Sessions')
               GROUP BY INST_ID, TRUNC(BEGIN_TIME, 'HH24') + FLOOR(TO_NUMBER(TO_CHAR(BEGIN_TIME, 'MI')) / 5) * 5 / 1440
               ORDER BY 2, 1) LOOP
        V_N := V_N + 1;
        DBMS_OUTPUT.PUT_LINE('[R2] ' || R.T5 || ' INST ' || R.INST_ID || ' 이 DB CPU 코어 평균 ' || R.DB_CORES || ' 최대 ' || R.DB_CORES_MAX || ' | 활성 세션 ' || R.AAS);
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[R2] 이 DB 행 수 = ' || V_N);
    V_N := 0;
    FOR R IN (SELECT INST_ID
                   , TO_CHAR(TRUNC(BEGIN_TIME, 'HH24') + FLOOR(TO_NUMBER(TO_CHAR(BEGIN_TIME, 'MI')) / 5) * 5 / 1440, 'MM-DD HH24:MI') AS T5
                   , ROUND(AVG(CASE WHEN METRIC_NAME = 'Host CPU Utilization (%)' THEN VALUE END), 1) AS HOST_PCT
                   , ROUND(MAX(CASE WHEN METRIC_NAME = 'Host CPU Utilization (%)' THEN VALUE END), 1) AS HOST_MAX
                   , ROUND(AVG(CASE WHEN METRIC_NAME = 'CPU Usage Per Sec' THEN VALUE END) / 100, 2) AS ALL_DB_CORES
                   , ROUND(AVG(CASE WHEN METRIC_NAME = 'Current OS Load' THEN VALUE END), 1) AS OSLOAD
                FROM GV$SYSMETRIC_HISTORY
               WHERE GROUP_ID = 2
                 AND METRIC_NAME IN ('Host CPU Utilization (%)', 'CPU Usage Per Sec', 'Current OS Load')
               GROUP BY INST_ID, TRUNC(BEGIN_TIME, 'HH24') + FLOOR(TO_NUMBER(TO_CHAR(BEGIN_TIME, 'MI')) / 5) * 5 / 1440
               ORDER BY 2, 1) LOOP
        V_N := V_N + 1;
        DBMS_OUTPUT.PUT_LINE('[R2] ' || R.T5 || ' INST ' || R.INST_ID || ' 서버 CPU % 평균 ' || R.HOST_PCT || ' 최대 ' || R.HOST_MAX
            || ' | 인스턴스 전체 DB CPU 코어 ' || R.ALL_DB_CORES || ' | OS LOAD ' || R.OSLOAD);
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[R2] 서버 행 수 = ' || V_N || ' (0 이면 PDB 에서 안 보임, [R1] 값으로 판단)');
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[R2] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [R2]

PROMPT
PROMPT ===== [R3] 최근 60분 DB 안 CPU 사용 프로그램 상위 15(ASH 1표본 = 1초)
BEGIN
    FOR R IN (SELECT INST_ID, NVL(MODULE, NVL(PROGRAM, '-')) AS M, COUNT(*) AS S
                FROM GV$ACTIVE_SESSION_HISTORY
               WHERE SAMPLE_TIME >= SYSTIMESTAMP - INTERVAL '60' MINUTE
                 AND SESSION_STATE = 'ON CPU'
               GROUP BY INST_ID, NVL(MODULE, NVL(PROGRAM, '-'))
               ORDER BY S DESC
               FETCH FIRST 15 ROWS ONLY) LOOP
        DBMS_OUTPUT.PUT_LINE('[R3] INST ' || R.INST_ID || ' CPU 초 ' || LPAD(R.S, 6) || ' ' || SUBSTR(R.M, 1, 80));
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[R3] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [R3]

PROMPT
PROMPT ===== [R4] 최근 3시간 SCP0049 메인 조회 화면 로그 DB_MS, PARAMS 길이
DECLARE
    V_MAX NUMBER;
    V_N   NUMBER := 0;
BEGIN
    SELECT MAX(LOG_SEQ) INTO V_MAX FROM SCM_COM_SQL_LOG;
    FOR R IN (SELECT L.LOG_SEQ, TO_CHAR(L.EXECUTE_TIME, 'MM-DD HH24:MI:SS') AS T, L.ELAPSED_MS, L.CREATED_BY
                   , DBMS_LOB.GETLENGTH(L.PARAMS) AS PLEN
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 4) AS P_DIV
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 400, 1), '''[^'']*''', 1, 5) AS P_GRP
                FROM SCM_COM_SQL_LOG L
               WHERE L.LOG_SEQ > V_MAX - 300000
                 AND L.SQL_ID = 'com.lgcns.nscm.callProc'
                 AND L.EXECUTE_TIME >= SYSTIMESTAMP - INTERVAL '3' HOUR
                 AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%PKG\_SCP0049.P\_GET\_CAPA%' ESCAPE '\'
               ORDER BY L.LOG_SEQ DESC
               FETCH FIRST 30 ROWS ONLY) LOOP
        V_N := V_N + 1;
        DBMS_OUTPUT.PUT_LINE('[R4] ' || R.LOG_SEQ || ' ' || R.T || ' DB_MS = ' || R.ELAPSED_MS || ' DIV = ' || R.P_DIV || ' GRP = ' || R.P_GRP
            || ' PARAMS 길이 = ' || R.PLEN || ' USER = ' || R.CREATED_BY);
    END LOOP;
    DBMS_OUTPUT.PUT_LINE('[R4] 건수 = ' || V_N);
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[R4] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [R4]

PROMPT
PROMPT ===== [R5] 최근 3시간 화면 서버 호출 로그 PARAMS 길이 상위 10, 합계
DECLARE
    V_MAX NUMBER;
BEGIN
    SELECT MAX(LOG_SEQ) INTO V_MAX FROM SCM_COM_SQL_LOG;
    FOR R IN (SELECT COUNT(*) AS CNT, ROUND(SUM(DBMS_LOB.GETLENGTH(PARAMS)) / 1048576, 1) AS MB
                   , SUM(CASE WHEN DBMS_LOB.GETLENGTH(PARAMS) > 1048576 THEN 1 ELSE 0 END) AS BIG
                FROM SCM_COM_SQL_LOG
               WHERE LOG_SEQ > V_MAX - 300000
                 AND EXECUTE_TIME >= SYSTIMESTAMP - INTERVAL '3' HOUR) LOOP
        DBMS_OUTPUT.PUT_LINE('[R5] 3시간 로그 ' || R.CNT || '건, PARAMS 합계 ' || R.MB || 'MB, 1MB 넘는 건 ' || R.BIG);
    END LOOP;
    FOR R IN (SELECT LOG_SEQ, TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') AS T, ELAPSED_MS, DBMS_LOB.GETLENGTH(PARAMS) AS PLEN
                   , REGEXP_SUBSTR(DBMS_LOB.SUBSTR(SQL_TEXT, 200, 1), '[A-Z0-9_]+\.[A-Z0-9_]+') AS PROC
                FROM SCM_COM_SQL_LOG
               WHERE LOG_SEQ > V_MAX - 300000
                 AND EXECUTE_TIME >= SYSTIMESTAMP - INTERVAL '3' HOUR
               ORDER BY DBMS_LOB.GETLENGTH(PARAMS) DESC NULLS LAST
               FETCH FIRST 10 ROWS ONLY) LOOP
        DBMS_OUTPUT.PUT_LINE('[R5] ' || R.LOG_SEQ || ' ' || R.T || ' ' || RPAD(NVL(R.PROC, '-'), 40) || ' DB_MS = ' || R.ELAPSED_MS || ' PARAMS 길이 = ' || R.PLEN);
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[R5] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [R5]

PROMPT
PROMPT ===== [R6] 최근 3시간 SCP0049 메인 조회 같은 사용자 2초 안 연속 시작(중복 호출) 건수
DECLARE
    V_MAX NUMBER;
BEGIN
    SELECT MAX(LOG_SEQ) INTO V_MAX FROM SCM_COM_SQL_LOG;
    FOR R IN (WITH L AS (
                  SELECT LOG_SEQ, CREATED_BY, ELAPSED_MS
                       , CAST(EXECUTE_TIME AS DATE) - ELAPSED_MS / 86400000 AS ST
                    FROM SCM_COM_SQL_LOG
                   WHERE LOG_SEQ > V_MAX - 300000
                     AND SQL_ID = 'com.lgcns.nscm.callProc'
                     AND EXECUTE_TIME >= SYSTIMESTAMP - INTERVAL '3' HOUR
                     AND DBMS_LOB.SUBSTR(SQL_TEXT, 200, 1) LIKE '%PKG\_SCP0049.P\_GET\_CAPA%' ESCAPE '\')
              SELECT COUNT(*) AS CALLS
                   , SUM(CASE WHEN EXISTS (SELECT 1 FROM L B WHERE B.CREATED_BY = A.CREATED_BY AND B.LOG_SEQ <> A.LOG_SEQ AND ABS(B.ST - A.ST) * 86400 <= 2) THEN 1 ELSE 0 END) AS DUP
                FROM L A) LOOP
        DBMS_OUTPUT.PUT_LINE('[R6] 메인 조회 ' || R.CALLS || '건 중 같은 사용자 2초 안 다른 호출과 겹쳐 시작한 건 ' || R.DUP);
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[R6] 오류 ' || SQLERRM);
END;
/
PROMPT ===== END [R6]
PROMPT
PROMPT ===== END UI_SCP0049_20261215_1805
SPOOL OFF
