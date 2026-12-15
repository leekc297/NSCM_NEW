# -*- coding: utf-8 -*-
import sys
T = r'''-- UI_속도점검_SCP0049_20261215_1705_TUNDO_{M} (임시 표 되돌림 정보 설정 {M} 세션에서 화면 흉내 3번 호출)
-- ==============================================================================================================
-- 목적 : 화면처럼 호출마다 COMMIT 하면 다음 호출 시작 때 앞 호출 임시 표 행을 지움(PKG 줄 1190~1192).
--        이 지우기 비용이 세션 설정 TEMP_UNDO_ENABLED = {M} 에서 얼마인지 잼
--   [T{M}0] 이 세션 설정 값
--   [T{M}1..3] 사업부 81 묶음 A 호출 1~3번째. 호출마다 프로시저 시간, 결과 읽기 시간, redo 양, 되돌림 정보 양,
--              앞 호출 행 지우기 문장 시간(0.005초 이상), 세션 대기(0.05초 이상)
-- 실행 : 접속을 새로 연 뒤(Disconnect, Connect) 이 파일만 F5. 같은 접속에서 다른 SQL 을 먼저 돌리면 설정이 안 먹음
-- 결과 : 실행 폴더의 UI_SCP0049_20261215_1705_RESULT.log 에 이어 씀
-- DB 변경 없음 : 이 세션 임시 표 행만 쓰고 지움(세션 안에서만 보임). 원본 표 변경 없음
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
SET EXITCOMMIT OFF
WHENEVER SQLERROR CONTINUE
ALTER SESSION SET TEMP_UNDO_ENABLED = {M};
SPOOL UI_SCP0049_20261215_1705_RESULT.log APPEND
PROMPT
PROMPT ===== START UI_SCP0049_20261215_1705_TUNDO_{M}
DECLARE
    TYPE T_VC IS TABLE OF VARCHAR2(200);
    TYPE T_NT IS TABLE OF NUMBER;
    TYPE T_MAP IS TABLE OF NUMBER INDEX BY VARCHAR2(200);
    V_24 SYS_REFCURSOR; V_25 SYS_REFCURSOR; V_26 SYS_REFCURSOR; V_27 SYS_REFCURSOR;
    V_CUR INTEGER; V_COLS INTEGER; V_DESC DBMS_SQL.DESC_TAB2; V_ROWS NUMBER;
    V_T0 NUMBER; V_T1 NUMBER; V_T2 NUMBER; V_P VARCHAR2(30);
    S_N1 T_VC; S_V1 T_NT; S_N2 T_VC; S_V2 T_NT;
    E_N1 T_VC; E_V1 T_NT; E_N2 T_VC; E_V2 T_NT;
    Q_N1 T_VC; Q_V1 T_NT; Q_N2 T_VC; Q_V2 T_NT;
    M_S T_MAP;
    C_STAT CONSTANT VARCHAR2(400) := 'SELECT N.NAME, S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC# = S.STATISTIC# WHERE N.NAME IN (''redo size'', ''undo change vector size'', ''db block changes'')';
    C_EVT  CONSTANT VARCHAR2(400) := 'SELECT EVENT, TIME_WAITED_MICRO FROM V$SESSION_EVENT WHERE SID = TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))';
    C_SQLD CONSTANT VARCHAR2(400) := 'SELECT SUBSTR(SQL_TEXT, 1, 40), SUM(ELAPSED_TIME) FROM V$SQL WHERE PARSING_SCHEMA_NAME = ''SCM_MGR'' AND SQL_TEXT LIKE ''DELETE FROM GT\_SCP0049%'' ESCAPE ''\'' GROUP BY SUBSTR(SQL_TEXT, 1, 40)';
    FUNCTION D(P_N T_VC, P_V T_NT, P_K VARCHAR2) RETURN NUMBER IS
    BEGIN
        IF P_N IS NULL THEN RETURN NULL; END IF;
        FOR I IN 1 .. P_N.COUNT LOOP IF P_N(I) = P_K THEN RETURN P_V(I); END IF; END LOOP;
        RETURN 0;
    END;
BEGIN
    BEGIN
        SELECT VALUE INTO V_P FROM V$PARAMETER WHERE NAME = 'temp_undo_enabled';
    EXCEPTION WHEN OTHERS THEN V_P := '조회 못함 ' || SQLCODE;
    END;
    DBMS_OUTPUT.PUT_LINE('[T{M}0] 세션 TEMP_UNDO_ENABLED = ' || V_P || ' , 인스턴스 ' || SYS_CONTEXT('USERENV', 'INSTANCE_NAME') || ' , SID ' || SYS_CONTEXT('USERENV', 'SID'));
    FOR K IN 1 .. 3 LOOP
        S_N1 := NULL; S_N2 := NULL; E_N1 := NULL; E_N2 := NULL; Q_N1 := NULL; Q_N2 := NULL;
        BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N1, S_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[T{M}' || K || '] 세션 통계 조회 못함 ' || SQLERRM); END;
        BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N1, E_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[T{M}' || K || '] 세션 대기 조회 못함 ' || SQLERRM); END;
        BEGIN EXECUTE IMMEDIATE C_SQLD BULK COLLECT INTO Q_N1, Q_V1; EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[T{M}' || K || '] 문장 시간 조회 못함 ' || SQLERRM); END;
        V_T0 := DBMS_UTILITY.GET_TIME;
        PKG_SCP0049.P_GET_CAPA(
            P_TODAY_YYYYMMDD => '20261213', P_FROM_YYYYMM => '202612', P_TO_YYYYMM => '202712'
          , P_DIVISION_ID => '81', P_GROUP => 'A', P_PLANT_ID => 'ALL', P_FACTORY_ID => 'ALL'
          , P_VERSION_ID => 'Current', P_LINE_ID => 'ALL', P_OPERATION_ID => 'ALL', P_MODEL_ID => 'ALL'
          , P_ITEM_ID => 'ALL', P_NICK_NAME => 'ALL', P_BUCKET => 'M', P_CHECK_LOSS => 'N', P_CHECK_LINE => 'Y'
          , P_CHECK_TACT => 'Y', P_CHECK_YIELD => 'Y', P_CHECK_EMPTY => 'N', P_USER_ID => NULL, P_USER_AUTH => 'ADMIN'
          , P_SEARCH_TYPE => 'CAPA', P_DEBUG_MODE => 'F'
          , O_RC => V_24, O_RC2 => V_25, O_RC3 => V_26, O_RESULT_CURSOR => V_27);
        V_T1 := DBMS_UTILITY.GET_TIME;
        V_ROWS := 0;
        V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(V_24);
        DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
        WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_ROWS := V_ROWS + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(V_CUR);
        V_T2 := DBMS_UTILITY.GET_TIME;
        BEGIN CLOSE V_25; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN CLOSE V_26; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN CLOSE V_27; EXCEPTION WHEN OTHERS THEN NULL; END;
        COMMIT; /* 화면과 같게 호출 뒤 COMMIT. 임시 표 행이 다음 호출까지 남음 */
        BEGIN EXECUTE IMMEDIATE C_STAT BULK COLLECT INTO S_N2, S_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN EXECUTE IMMEDIATE C_EVT BULK COLLECT INTO E_N2, E_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN EXECUTE IMMEDIATE C_SQLD BULK COLLECT INTO Q_N2, Q_V2; EXCEPTION WHEN OTHERS THEN NULL; END;
        DBMS_OUTPUT.PUT_LINE('[T{M}' || K || '] ROWS = ' || V_ROWS || ' , PROC_SEC = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9990.00')
                             || ' , FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9990.00'));
        IF S_N2 IS NOT NULL THEN
            FOR I IN 1 .. S_N2.COUNT LOOP
                DBMS_OUTPUT.PUT_LINE('[T{M}' || K || '] 세션통계 ' || RPAD(S_N2(I), 26) || CASE WHEN S_N2(I) = 'db block changes' THEN ' 건 = ' || (S_V2(I) - NVL(D(S_N1, S_V1, S_N2(I)), 0)) ELSE ' MB = ' || TO_CHAR((S_V2(I) - NVL(D(S_N1, S_V1, S_N2(I)), 0)) / 1048576, 'FM999990.0') END);
            END LOOP;
        END IF;
        IF Q_N2 IS NOT NULL THEN
            FOR I IN 1 .. Q_N2.COUNT LOOP
                IF Q_V2(I) - NVL(D(Q_N1, Q_V1, Q_N2(I)), 0) >= 5000 THEN
                    DBMS_OUTPUT.PUT_LINE('[T{M}' || K || '] 지우기 ' || RPAD(Q_N2(I), 40) || ' 초 = ' || TO_CHAR((Q_V2(I) - NVL(D(Q_N1, Q_V1, Q_N2(I)), 0)) / 1000000, 'FM9990.000'));
                END IF;
            END LOOP;
        END IF;
        IF E_N2 IS NOT NULL THEN
            FOR I IN 1 .. E_N2.COUNT LOOP
                IF E_V2(I) - NVL(D(E_N1, E_V1, E_N2(I)), 0) >= 50000 AND E_N2(I) NOT LIKE 'SQL*Net message from client%' THEN
                    DBMS_OUTPUT.PUT_LINE('[T{M}' || K || '] 세션대기 ' || RPAD(E_N2(I), 40) || ' 초 = ' || TO_CHAR((E_V2(I) - NVL(D(E_N1, E_V1, E_N2(I)), 0)) / 1000000, 'FM9990.00'));
                END IF;
            END LOOP;
        END IF;
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[T{M}E] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
PROMPT ===== END UI_SCP0049_20261215_1705_TUNDO_{M}
SPOOL OFF
'''
for m, f in (('FALSE', '91A_TEMP_UNDO_FALSE.sql'), ('TRUE', '91B_TEMP_UNDO_TRUE.sql')):
    open(f, 'w', encoding='utf-8', newline='\r\n').write(T.replace('{M}', m))
