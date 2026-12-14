/* =====================================================================================================
   SSP PLAN_DATE(일 계획 ID, SCM_MST_PLAN DAILY) 생성 목록 확인, 생성 Oracle (2026-12-11)

   실행법 : [C1] ~ [C5] 조회 → [E1] 생성 → [E2], [E3] 확인. DBeaver 에서 문장 하나씩 실행(Ctrl+Enter).
            [E1] 은 '/' 줄까지 선택해 실행. 일자는 SYSDATE 기준이며 마지막 DAILY 생성일 다음 날부터 당일까지 만듦.
   생성 규칙 (PR_SCM_MST_PLAN 원문, ZIOUI1 2026-12-11 10:10 조회, LAST_DDL 2026-11-17 17:17)
     WEEKLY('월요일')       : 전주 월요일 WEEKLY 행 복사, PLAN_ID + 1, 일자 + 7
     DAILY(월요일 외)       : 전일 DAILY 행 복사, PLAN_ID + 1, 일자 + 1
     DAILY(이번 주 월요일)  : 전주 월요일 DAILY 행 복사, PLAN_ID = (전주 WEEKLY PLAN_ID + 1) || '01', 일자 + 7
     월요일 규칙은 실행일(SYSDATE)이 속한 주의 월요일에만 적용됨. 지난 주 월요일을 프로시저로 만들면 전일 복사로 ID 가 이어짐.
     그래서 [E1] 은 지난 주 월요일만 프로시저의 월요일 INSERT 문을 그대로 실행하고, 나머지는 프로시저를 부름.
   사업부 : SCM_MST_DIVISION 전체. 복사할 전일(전주) 행이 없는 사업부는 만들어지지 않음([C3] 으로 확인)
   잡     : JOB_SCMPROD_PLAN_ID_DAILY_CREATION, JOB_SCMPROD_PLAN_ID_WEEKLY_CREATION (사내 ZIOUI1 DISABLED)
   ===================================================================================================== */


/* -----------------------------------------------------------------------------------------------------
   [C1] DB 일자, 요일, 이번 주 월요일, 프로그램 상태 (PR_SCM_MST_PLAN, FN_NEXT_DAY VALID 이어야 함)
   ----------------------------------------------------------------------------------------------------- */
SELECT TO_CHAR(SYSDATE, 'YYYYMMDD HH24:MI:SS')                             AS DB_NOW
     , TO_CHAR(SYSDATE, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN')                AS TODAY_DAY
     , TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD')                AS THIS_MONDAY
     , (SELECT LISTAGG(OBJECT_NAME || ':' || STATUS, ', ') WITHIN GROUP (ORDER BY OBJECT_NAME)
          FROM ALL_OBJECTS
         WHERE OWNER = SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA')
           AND OBJECT_NAME IN ('PR_SCM_MST_PLAN', 'FN_NEXT_DAY')
           AND OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION'))                   AS PROGRAM_STATUS
  FROM DUAL
;

/* -----------------------------------------------------------------------------------------------------
   [C2] 계획 주기별 마지막 일자, PLAN_ID
   ----------------------------------------------------------------------------------------------------- */
SELECT M.PLAN_CYCLE
     , MAX(M.PLAN_NAME)                                                     AS LAST_PLAN_NAME
     , MAX(M.PLAN_ID) KEEP (DENSE_RANK LAST ORDER BY M.PLAN_NAME)          AS LAST_PLAN_ID
     , TRUNC(SYSDATE) - TO_DATE(MAX(M.PLAN_NAME), 'YYYYMMDD')              AS GAP_DAYS
     , COUNT(DISTINCT M.DIVISION_ID)                                        AS DIVISION_CNT
  FROM SCM_MST_PLAN M
 WHERE M.PLAN_CYCLE IN ('DAILY', 'WEEKLY')
 GROUP BY M.PLAN_CYCLE
 ORDER BY M.PLAN_CYCLE
;

/* -----------------------------------------------------------------------------------------------------
   [C3] 사업부별 마지막 DAILY, WEEKLY (DAILY_LAST 가 다른 사업부보다 이전이면 그 사업부는 만들어지지 않음)
   ----------------------------------------------------------------------------------------------------- */
SELECT V.DIVISION_ID
     , (SELECT MAX(M.PLAN_NAME) FROM SCM_MST_PLAN M WHERE M.DIVISION_ID = V.DIVISION_ID AND M.PLAN_CYCLE = 'DAILY')  AS DAILY_LAST
     , (SELECT MAX(M.PLAN_NAME) FROM SCM_MST_PLAN M WHERE M.DIVISION_ID = V.DIVISION_ID AND M.PLAN_CYCLE = 'WEEKLY') AS WEEKLY_LAST
  FROM (SELECT DISTINCT DIVISION_ID FROM SCM_MST_DIVISION) V
 ORDER BY V.DIVISION_ID
;

/* -----------------------------------------------------------------------------------------------------
   [C4] 생성 목록 : 마지막 DAILY 다음 날 ~ 당일. 일자별 생성 방법, 예상 PLAN_ID
        WEEKLY_NEED = Y 인 월요일은 [E1] 이 WEEKLY 를 먼저 만듦
        EXPECT_DAILY_ID 는 마지막 DAILY ID 와 그 주 WEEKLY ID 에서 계산한 값
   ----------------------------------------------------------------------------------------------------- */
WITH BASE AS (
     SELECT L.LAST_D
          , (SELECT TO_NUMBER(MAX(P.PLAN_ID)) FROM SCM_MST_PLAN P WHERE P.PLAN_CYCLE = 'DAILY' AND P.PLAN_NAME = L.LAST_D) AS LAST_DAILY_ID
          , (SELECT TO_NUMBER(MIN(P.PLAN_ID)) FROM SCM_MST_PLAN P WHERE P.PLAN_CYCLE = 'WEEKLY'
                AND P.PLAN_NAME = TO_CHAR(FN_NEXT_DAY(TO_DATE(L.LAST_D, 'YYYYMMDD'), 'MON') - 7, 'YYYYMMDD'))            AS LAST_WEEK_ID
       FROM (SELECT MAX(PLAN_NAME) AS LAST_D FROM SCM_MST_PLAN WHERE PLAN_CYCLE = 'DAILY') L
)
, R (D, DAILY_ID, WEEK_ID) AS (
     SELECT TO_DATE(B.LAST_D, 'YYYYMMDD') + 1
          , CASE WHEN TO_CHAR(TO_DATE(B.LAST_D, 'YYYYMMDD') + 1, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') = 'MON'
                 THEN (B.LAST_WEEK_ID + 1) * 100 + 1 ELSE B.LAST_DAILY_ID + 1 END
          , CASE WHEN TO_CHAR(TO_DATE(B.LAST_D, 'YYYYMMDD') + 1, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') = 'MON'
                 THEN B.LAST_WEEK_ID + 1 ELSE B.LAST_WEEK_ID END
       FROM BASE B
      WHERE TO_DATE(B.LAST_D, 'YYYYMMDD') + 1 <= TRUNC(SYSDATE)
     UNION ALL
     SELECT R.D + 1
          , CASE WHEN TO_CHAR(R.D + 1, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') = 'MON' THEN (R.WEEK_ID + 1) * 100 + 1 ELSE R.DAILY_ID + 1 END
          , CASE WHEN TO_CHAR(R.D + 1, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') = 'MON' THEN R.WEEK_ID + 1 ELSE R.WEEK_ID END
       FROM R
      WHERE R.D + 1 <= TRUNC(SYSDATE)
)
SELECT TO_CHAR(R.D, 'YYYYMMDD')                                             AS PLAN_NAME
     , TO_CHAR(R.D, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN')                     AS DAY_NAME
     , CASE WHEN TO_CHAR(R.D, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') <> 'MON'                   THEN 'SP DAILY 전일 복사'
            WHEN TO_CHAR(R.D, 'YYYYMMDD') = TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD') THEN 'SP DAILY 월요일'
            ELSE '월요일 INSERT 직접(SP 월요일 문장과 같음)' END             AS METHOD
     , CASE WHEN TO_CHAR(R.D, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') = 'MON'
             AND NOT EXISTS (SELECT 1 FROM SCM_MST_PLAN W WHERE W.PLAN_CYCLE = 'WEEKLY' AND W.PLAN_NAME = TO_CHAR(R.D, 'YYYYMMDD'))
            THEN 'Y' ELSE 'N' END                                            AS WEEKLY_NEED
     , CASE WHEN TO_CHAR(R.D, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') = 'MON' THEN R.WEEK_ID END AS EXPECT_WEEKLY_ID
     , R.DAILY_ID                                                            AS EXPECT_DAILY_ID
  FROM R
 ORDER BY R.D
;

/* -----------------------------------------------------------------------------------------------------
   [C5] 같은 사업부, 같은 일자 중복 행 (0행이어야 [E1] 실행)
   ----------------------------------------------------------------------------------------------------- */
SELECT M.DIVISION_ID, M.PLAN_CYCLE, M.PLAN_NAME, COUNT(*) AS ROW_CNT
  FROM SCM_MST_PLAN M
 WHERE M.PLAN_NAME >= TO_CHAR(SYSDATE - 60, 'YYYYMMDD')
 GROUP BY M.DIVISION_ID, M.PLAN_CYCLE, M.PLAN_NAME
HAVING COUNT(*) > 1
 ORDER BY M.PLAN_NAME, M.DIVISION_ID
;


/* -----------------------------------------------------------------------------------------------------
   [E1] 생성 : 마지막 DAILY 다음 날부터 당일까지 하루씩
        월요일 : WEEKLY 가 없으면 PR_SCM_MST_PLAN('WEEKLY') 먼저 실행
                 이번 주 월요일 = PR_SCM_MST_PLAN('DAILY'), 지난 주 월요일 = 프로시저 월요일 INSERT 문 직접 실행
        그 외  : PR_SCM_MST_PLAN('DAILY')
        PR_SCM_MST_PLAN 은 안에서 COMMIT 하고 오류를 로그로만 남김. 그래서 일자마다 행 수를 다시 세고 0 이면 멈춤
        두 번 실행해도 이미 있는 일자는 다시 만들지 않음
   ----------------------------------------------------------------------------------------------------- */
DECLARE
    V_LAST      VARCHAR2(8);
    V_D         DATE;
    V_NAME      VARCHAR2(8);
    V_CUR_MON   VARCHAR2(8) := TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD');
    V_PRE_WEEK  NUMBER;
    V_PRE_DAILY VARCHAR2(30);
    V_CNT       NUMBER;
BEGIN
    SELECT MAX(PLAN_NAME) INTO V_LAST FROM SCM_MST_PLAN WHERE PLAN_CYCLE = 'DAILY';
    V_D := TO_DATE(V_LAST, 'YYYYMMDD') + 1;
    DBMS_OUTPUT.PUT_LINE('LAST DAILY ' || V_LAST || ', THIS MONDAY ' || V_CUR_MON);

    WHILE V_D <= TRUNC(SYSDATE) LOOP
        V_NAME := TO_CHAR(V_D, 'YYYYMMDD');

        IF TO_CHAR(V_D, 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') = 'MON' THEN
            SELECT COUNT(*) INTO V_CNT FROM SCM_MST_PLAN WHERE PLAN_CYCLE = 'WEEKLY' AND PLAN_NAME = V_NAME;
            IF V_CNT = 0 THEN
                PR_SCM_MST_PLAN('WEEKLY', V_NAME);
                SELECT COUNT(*) INTO V_CNT FROM SCM_MST_PLAN WHERE PLAN_CYCLE = 'WEEKLY' AND PLAN_NAME = V_NAME;
                IF V_CNT = 0 THEN
                    RAISE_APPLICATION_ERROR(-20001, 'STOP - WEEKLY ' || V_NAME || ' 0 rows. SCM_SYS_LOG_BATCH PR_SCM_MST_PLAN 확인');
                END IF;
                DBMS_OUTPUT.PUT_LINE(V_NAME || ' WEEKLY ' || V_CNT);
            END IF;

            IF V_NAME = V_CUR_MON THEN
                PR_SCM_MST_PLAN('DAILY', V_NAME);
            ELSE
                /* PR_SCM_MST_PLAN DAILY 월요일 분기와 같은 값 : 전주 WEEKLY ID + 1 || '01', 전주 월요일 DAILY 행 + 7일 */
                SELECT TO_NUMBER(MIN(PLAN_ID)) INTO V_PRE_WEEK
                  FROM SCM_MST_PLAN
                 WHERE PLAN_CYCLE = 'WEEKLY' AND PLAN_NAME = TO_CHAR(V_D - 7, 'YYYYMMDD');
                SELECT MIN(PLAN_ID) INTO V_PRE_DAILY
                  FROM SCM_MST_PLAN
                 WHERE PLAN_CYCLE = 'DAILY' AND PLAN_NAME = TO_CHAR(V_D - 7, 'YYYYMMDD');
                IF V_PRE_WEEK IS NULL OR V_PRE_DAILY IS NULL THEN
                    RAISE_APPLICATION_ERROR(-20002, 'STOP - ' || V_NAME || ' 전주 월요일 WEEKLY 또는 DAILY 없음');
                END IF;
                INSERT INTO SCM_MST_PLAN
                     ( DIVISION_ID, PLAN_CYCLE, PLAN_ID, PLAN_NAME, HORIZON_START_DATE, HORIZON_END_DATE
                     , CREATION_DATE, CREATED_BY, LAST_UPDATE_DATE, LAST_UPDATED_BY )
                SELECT T.DIVISION_ID
                     , 'DAILY'
                     , TRIM(TO_CHAR(V_PRE_WEEK + 1)) || '01'
                     , TO_CHAR(TO_DATE(T.PLAN_NAME, 'YYYYMMDD') + 7, 'YYYYMMDD')
                     , TO_CHAR(TO_DATE(T.HORIZON_START_DATE, 'YYYYMMDD') + 7, 'YYYYMMDD')
                     , TO_CHAR(TO_DATE(T.HORIZON_END_DATE, 'YYYYMMDD') + 7, 'YYYYMMDD')
                     , SYSDATE, 'scm_batch', SYSDATE, 'scm_batch'
                  FROM SCM_MST_PLAN T
                 WHERE T.PLAN_CYCLE = 'DAILY'
                   AND T.PLAN_ID    = V_PRE_DAILY
                   AND T.DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION)
                   AND NOT EXISTS (SELECT 1 FROM SCM_MST_PLAN X
                                    WHERE X.DIVISION_ID = T.DIVISION_ID
                                      AND X.PLAN_CYCLE  = 'DAILY'
                                      AND X.PLAN_ID     = TRIM(TO_CHAR(V_PRE_WEEK + 1)) || '01');
                COMMIT;
            END IF;
        ELSE
            PR_SCM_MST_PLAN('DAILY', V_NAME);
        END IF;

        SELECT COUNT(*) INTO V_CNT FROM SCM_MST_PLAN WHERE PLAN_CYCLE = 'DAILY' AND PLAN_NAME = V_NAME;
        IF V_CNT = 0 THEN
            RAISE_APPLICATION_ERROR(-20003, 'STOP - DAILY ' || V_NAME || ' 0 rows. SCM_SYS_LOG_BATCH PR_SCM_MST_PLAN 확인');
        END IF;
        DBMS_OUTPUT.PUT_LINE(V_NAME || ' DAILY ' || V_CNT);
        V_D := V_D + 1;
    END LOOP;
END;
/

/* -----------------------------------------------------------------------------------------------------
   [E2] 생성 결과 : 일자별 사업부 수, PLAN_ID (MIN_PLAN_ID = MAX_PLAN_ID, [C4] 예상 값과 같아야 함)
   ----------------------------------------------------------------------------------------------------- */
SELECT M.PLAN_CYCLE
     , M.PLAN_NAME
     , TO_CHAR(TO_DATE(M.PLAN_NAME, 'YYYYMMDD'), 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') AS DAY_NAME
     , COUNT(*)                                                             AS DIVISION_CNT
     , MIN(M.PLAN_ID)                                                       AS MIN_PLAN_ID
     , MAX(M.PLAN_ID)                                                       AS MAX_PLAN_ID
     , MIN(M.HORIZON_START_DATE)                                            AS HORIZON_START
     , MAX(M.HORIZON_END_DATE)                                              AS HORIZON_END
     , MAX(M.CREATION_DATE)                                                 AS CREATION_DATE
  FROM SCM_MST_PLAN M
 WHERE M.PLAN_CYCLE IN ('DAILY', 'WEEKLY')
   AND M.PLAN_NAME >= TO_CHAR(SYSDATE - 35, 'YYYYMMDD')
 GROUP BY M.PLAN_CYCLE, M.PLAN_NAME
 ORDER BY M.PLAN_CYCLE, M.PLAN_NAME
;

/* -----------------------------------------------------------------------------------------------------
   [E3] 실행 로그 (ERROR 행이 없어야 함)
   ----------------------------------------------------------------------------------------------------- */
SELECT L.EVENT_DATE, L.LOG_TYPE, SUBSTR(L.LOG_MESSAGE, 1, 200) AS LOG_MESSAGE, SUBSTR(L.DESCRIPTION, 1, 200) AS DESCRIPTION
  FROM SCM_SYS_LOG_BATCH L
 WHERE L.PROGRAM_NAME = 'PR_SCM_MST_PLAN'
   AND L.EVENT_DATE  >= TRUNC(SYSDATE)
 ORDER BY L.EVENT_DATE DESC
;
