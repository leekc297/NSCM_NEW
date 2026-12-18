-- 22_RERUN_CREATE_DATA.sql (2026-12-17 16:40)
-- PR_SCP_ANL_CREATE_DATA 를 12-16 20:20 회차와 같은 인자로 다시 실행하고 걸린 시간을 출력함
--   인자 : P_MASTER_ID1 = '40::WEEKLY', P_ENGINE_PLAN_ID1 = '1474::FN::1' (12-16 END 로그 [40::WEEKLY][1474::FN::1][61:00])
--   하위 프로시저마다 같은 계획 범위를 지운 뒤 다시 쓰고 COMMIT 함. 결과 표의 1474 계획 값이 지금 기준 정보로 다시 계산됨
-- 실행 전 21_RERUN_PRECHECK.sql 1번 0행 확인. 12-16 기준 3,660초 걸린 작업이라 도구의 실행 시간 제한을 끄고 실행
-- 시작할 때 실행 중(ACTIVE)인 CREATE_DATA 계열 세션이 있으면 실행하지 않고 ORA-20995 로 끝남
-- 끝나면 BATCH_속도비교_PR_SCP_ANL_CREATE_DATA_20261217_1640.sql 의 [V1] [V2] [V3] 실행해 회신(12-16 20:20:15 회차와 하위 프로시저별 비교)
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET TIMING ON
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

DECLARE
  N   NUMBER := 0;
  O   NUMBER;
  T0  TIMESTAMP := SYSTIMESTAMP;
  D   INTERVAL DAY(2) TO SECOND(0);
BEGIN
  BEGIN
    EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID'
                   || ' WHERE A.OWNER = ''SCM_MGR'' AND A.TYPE = ''PROCEDURE'' AND S.STATUS = ''ACTIVE'''
                   || ' AND A.SID <> TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))'
                   || ' AND A.OBJECT IN (''PR_SCP_ANL_CREATE_DATA'', ''PR_SCP_XLS_CREATE_DATA'', ''PR_SCP_ANL_TACT_TIME'')'
      INTO N;
  EXCEPTION
    WHEN OTHERS THEN
      DBMS_OUTPUT.PUT_LINE('[확인 못함] V$ACCESS 조회 ' || SQLERRM);
      N := 0;
  END;
  IF N > 0 THEN
    RAISE_APPLICATION_ERROR(-20995, 'CREATE_DATA 계열을 실행 중인 세션 ' || N || '개. 21_RERUN_PRECHECK 1번 확인 뒤 다시 실행');
  END IF;

  DBMS_OUTPUT.PUT_LINE('[시작] ' || TO_CHAR(T0, 'YYYY-MM-DD HH24:MI:SS'));
  PR_SCP_ANL_CREATE_DATA( P_MASTER_ID1      => '40::WEEKLY'
                        , P_ENGINE_PLAN_ID1 => '1474::FN::1'
                        , O_RETURN          => O
                        );
  COMMIT;
  D := SYSTIMESTAMP - T0;
  DBMS_OUTPUT.PUT_LINE('[끝] ' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
                       || ' O_RETURN ' || O
                       || ' 걸린 시간 ' || (EXTRACT(DAY FROM D) * 86400 + EXTRACT(HOUR FROM D) * 3600
                                          + EXTRACT(MINUTE FROM D) * 60 + EXTRACT(SECOND FROM D)) || '초');
END;
/
