-- UI_속도점검_SCP0031_20261217_1910 v1 (클라우드 실행, 조회만 함, DB 에 쓰지 않음. 화면 조회는 다시 실행하지 않음)
-- 목적: 1850 회신에서 남은 2구간 확인
--   1) 결과 문장(WITH XGID 로 시작) 클라우드 계획 PHV 256688754 가 1번 실행에 직접 읽기 약 25만 블록. 어느 계획 줄, 어느 표인지
--   2) 임시 표 GT_SCP0031_FNL 이전 조회분 1,262,162행 DELETE 11.77초(사내 617,708행 0.35초). 임시 표 undo, redo 설정
-- 실행: SCM_MGR 접속, SQL Developer F5 또는 SQL*Plus @파일. 1850 실행 뒤 공유 풀에 남은 문장을 읽음. 화면에서 Global PSI 조회를 1번 한 직후에 실행하면 더 정확함
-- 회신: Output 창 VQ 줄 전체 또는 UI_SCP0031_20261217_1910_RESULT.log
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0031_20261217_1910_RESULT.log
DECLARE
    V_OBJ NUMBER; V_SQL VARCHAR2(13); V_CH NUMBER; V_PHV NUMBER; V_DEL VARCHAR2(13);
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
    W('VQ|HEAD|SCP0031|PERF_1910|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|인스턴스 ' || SYS_CONTEXT('USERENV','INSTANCE') || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    SELECT OBJECT_ID INTO V_OBJ FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' AND OBJECT_TYPE = 'PACKAGE BODY';

    -- K1 설정: 임시 표 undo, 직접 읽기, 스토리지 오프로드
    QP('K1', 'SELECT NAME || ''|'' || VALUE || ''|사내 '' || CASE NAME WHEN ''temp_undo_enabled'' THEN ''TRUE'' WHEN ''cell_offload_processing'' THEN ''TRUE'' WHEN ''optimizer_mode'' THEN ''ALL_ROWS'' WHEN ''optimizer_index_cost_adj'' THEN ''100'' ELSE ''-'' END FROM V$PARAMETER WHERE NAME IN (''temp_undo_enabled'', ''cell_offload_processing'', ''optimizer_mode'', ''optimizer_index_cost_adj'', ''undo_tablespace'', ''log_buffer'', ''optimizer_dynamic_sampling'', ''optimizer_features_enable'') ORDER BY NAME');
    QP('K1', 'SELECT ''임시 표|'' || TABLE_NAME || ''|'' || DURATION || ''|임시 표 영역 '' || NVL(TABLESPACE_NAME, ''-'') || ''|LOGGING '' || LOGGING FROM ALL_TABLES WHERE OWNER = ''SCM_MGR'' AND TABLE_NAME IN (''GT_SCP0031_FNL'', ''GT_SCP0031_LOAD'', ''GT_SCP0031_RANK'') ORDER BY 1');

    -- K2 결과 문장 가장 최근 자식 커서
    BEGIN
        SELECT SQL_ID, CHILD_NUMBER, PLAN_HASH_VALUE INTO V_SQL, V_CH, V_PHV
          FROM (SELECT Q.SQL_ID, Q.CHILD_NUMBER, Q.PLAN_HASH_VALUE FROM V$SQL Q
                 WHERE Q.PROGRAM_ID = V_OBJ AND Q.SQL_TEXT LIKE 'WITH XGID%' AND Q.EXECUTIONS > 0
                 ORDER BY Q.LAST_ACTIVE_TIME DESC)
         WHERE ROWNUM = 1;
        W('VQ|K2|결과 문장|' || V_SQL || ' #' || V_CH || '|PHV ' || V_PHV || '|사내 PHV 1456606088');
    EXCEPTION WHEN NO_DATA_FOUND THEN W('VQ|K2|결과 문장|공유 풀에 없음. 화면 조회 1번 뒤 다시 실행');
    END;

    IF V_SQL IS NOT NULL THEN
        -- K3 전체 읽기 계획 줄(표 전체, 색인 전체, 스토리지 읽기)과 그 표 블록 수
        QP('K3', 'SELECT ''줄 '' || P.ID || ''|'' || P.OPERATION || '' '' || P.OPTIONS || ''|'' || P.OBJECT_OWNER || ''.'' || P.OBJECT_NAME || ''|추정 행 '' || P.CARDINALITY || ''|표 블록 '' || NVL(TO_CHAR(T.BLOCKS), ''-'') || ''|색인 잎 '' || NVL(TO_CHAR(I.LEAF_BLOCKS), ''-'')'
            || ' FROM V$SQL_PLAN P, ALL_TABLES T, ALL_INDEXES I WHERE P.SQL_ID = ''' || V_SQL || ''' AND P.CHILD_NUMBER = ' || V_CH
            || ' AND (P.OPTIONS LIKE ''%FULL%'' OR P.OPTIONS LIKE ''%STORAGE%'' OR P.OPTIONS LIKE ''%FAST%'')'
            || ' AND T.OWNER(+) = P.OBJECT_OWNER AND T.TABLE_NAME(+) = P.OBJECT_NAME AND I.OWNER(+) = P.OBJECT_OWNER AND I.INDEX_NAME(+) = P.OBJECT_NAME ORDER BY P.ID');
        -- K4 최근 1시간 결과 문장 활동 표본. 계획 줄, 객체, 대기별
        QP('K4', 'SELECT * FROM (SELECT ''계획 줄 '' || NVL(TO_CHAR(H.SQL_PLAN_LINE_ID), ''-'') || ''|'' || H.SQL_PLAN_OPERATION || '' '' || H.SQL_PLAN_OPTIONS || ''|'' || NVL(O.OBJECT_NAME, ''-'') || ''|'' || NVL(H.EVENT, ''ON CPU'') || ''|표본 '' || COUNT(*)'
            || ' FROM GV$ACTIVE_SESSION_HISTORY H, ALL_OBJECTS O WHERE H.SQL_ID = ''' || V_SQL || ''' AND H.SAMPLE_TIME > SYSTIMESTAMP - INTERVAL ''1'' HOUR AND O.OBJECT_ID(+) = H.CURRENT_OBJ#'
            || ' GROUP BY H.SQL_PLAN_LINE_ID, H.SQL_PLAN_OPERATION, H.SQL_PLAN_OPTIONS, O.OBJECT_NAME, NVL(H.EVENT, ''ON CPU'') ORDER BY COUNT(*) DESC) WHERE ROWNUM <= 25');
    END IF;

    -- K6 임시 표 DELETE 문장 누적 실측(이전 조회분 지우기)
    QP('K6', 'SELECT ''줄 '' || PROGRAM_LINE# || ''|'' || SQL_ID || '' #'' || CHILD_NUMBER || ''|실행 '' || EXECUTIONS || ''|1번 '' || ROUND(ELAPSED_TIME / GREATEST(EXECUTIONS, 1) / 1E6, 2) || ''초|CPU '' || ROUND(CPU_TIME / GREATEST(EXECUTIONS, 1) / 1E6, 2) || ''|행 '' || ROUND(ROWS_PROCESSED / GREATEST(EXECUTIONS, 1)) || ''|'' || SUBSTR(SQL_TEXT, 1, 30)'
        || ' FROM V$SQL WHERE PROGRAM_ID = ' || V_OBJ || ' AND COMMAND_TYPE = 7 AND EXECUTIONS > 0 ORDER BY ELAPSED_TIME DESC FETCH FIRST 8 ROWS ONLY');
    -- K7 화면 세션(SCMP_APP)의 임시 표 사용량. 접속을 계속 쓰는 세션이면 이전 조회 행이 남아 있음
    QP('K7', 'SELECT ''인스턴스 '' || S.INST_ID || ''|SID '' || S.SID || ''|'' || S.USERNAME || ''|'' || NVL(S.MODULE, ''-'') || ''|로그온 '' || TO_CHAR(S.LOGON_TIME, ''MM-DD HH24:MI'') || ''|임시 '' || ROUND(SUM(U.BLOCKS) * 8 / 1024) || ''MB|'' || LISTAGG(U.SEGTYPE, '','') WITHIN GROUP (ORDER BY U.SEGTYPE)'
        || ' FROM GV$SESSION S, GV$TEMPSEG_USAGE U WHERE U.INST_ID = S.INST_ID AND U.SESSION_ADDR = S.SADDR AND S.USERNAME = ''SCMP_APP'''
        || ' GROUP BY S.INST_ID, S.SID, S.USERNAME, NVL(S.MODULE, ''-''), S.LOGON_TIME ORDER BY SUM(U.BLOCKS) DESC FETCH FIRST 10 ROWS ONLY');
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
