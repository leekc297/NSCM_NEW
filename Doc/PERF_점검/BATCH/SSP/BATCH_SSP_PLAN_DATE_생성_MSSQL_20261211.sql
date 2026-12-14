/* =====================================================================================================
   SSP PLAN_DATE(일 계획 ID, SCM_MST_PLAN DAILY) 생성 목록 확인, 생성 MSSQL (2026-12-11)

   대상 DB : LGCE_SCMDEV (AS-IS 개발). 운영에서 실행하면 USE 줄의 DB 이름을 바꿈
   실행법  : [C1] ~ [C5] 조회 → [E1] 생성 → [E2], [E3] 확인. SSMS 에서 GO 단위로 실행
   생성 규칙 (dbo.PR_SCM_MST_PLAN 원문, LGCE_SCMDEV 2026-12-11 조회. Oracle 판과 같은 규칙)
     WEEKLY('월요일')       : 전주 월요일 WEEKLY 행 복사, PLAN_ID + 1, 일자 + 7
     DAILY(월요일 외)       : 전일 DAILY 행 복사, PLAN_ID + 1, 일자 + 1
     DAILY(이번 주 월요일)  : 전주 월요일 DAILY 행 복사, PLAN_ID = (전주 WEEKLY PLAN_ID + 1) + '01', 일자 + 7
     월요일 규칙은 실행일(GETDATE)이 속한 주의 월요일에만 적용됨. 지난 주 월요일을 프로시저로 만들면 전일 복사로 ID 가 이어짐.
     그래서 [E1] 은 지난 주 월요일만 프로시저의 월요일 INSERT 문을 그대로 실행하고, 나머지는 프로시저를 부름.
   요일 계산 : dbo.FN_NEXT_DAY 는 @@DATEFIRST = 7 기준. [C1] DATEFIRST 가 7 이 아니면 실행하지 않음
   프로시저는 BEGIN TRAN 없이 문장마다 반영되고 오류는 TRY/CATCH 로 로그만 남김. 그래서 [E1] 은 일자마다 행 수를 다시 세고 0 이면 멈춤
   ===================================================================================================== */
USE LGCE_SCMDEV;
GO


/* -----------------------------------------------------------------------------------------------------
   [C1] DB 일자, 요일, 이번 주 월요일, DATEFIRST(7 이어야 함), 프로그램 유무
   ----------------------------------------------------------------------------------------------------- */
SELECT CONVERT(CHAR(8), GETDATE(), 112) + ' ' + CONVERT(CHAR(8), GETDATE(), 108)          AS DB_NOW
     , DATENAME(WEEKDAY, GETDATE())                                                        AS TODAY_DAY
     , CONVERT(CHAR(8), DATEADD(DD, -7, dbo.FN_NEXT_DAY(GETDATE(), 'MON')), 112)           AS THIS_MONDAY
     , @@DATEFIRST                                                                         AS DATE_FIRST
     , (SELECT COUNT(*) FROM sys.objects WHERE name IN ('PR_SCM_MST_PLAN', 'FN_NEXT_DAY'))  AS PROGRAM_CNT_2
;
GO

/* -----------------------------------------------------------------------------------------------------
   [C2] 계획 주기별 마지막 일자, PLAN_ID
   ----------------------------------------------------------------------------------------------------- */
SELECT M.PLAN_CYCLE
     , MAX(M.PLAN_NAME)                                                                    AS LAST_PLAN_NAME
     , (SELECT MAX(X.PLAN_ID) FROM dbo.SCM_MST_PLAN X
         WHERE X.PLAN_CYCLE = M.PLAN_CYCLE AND X.PLAN_NAME = MAX(M.PLAN_NAME))             AS LAST_PLAN_ID
     , DATEDIFF(DD, CONVERT(DATE, MAX(M.PLAN_NAME)), CONVERT(DATE, GETDATE()))             AS GAP_DAYS
     , COUNT(DISTINCT M.DIVISION_ID)                                                       AS DIVISION_CNT
  FROM dbo.SCM_MST_PLAN M
 WHERE M.PLAN_CYCLE IN ('DAILY', 'WEEKLY')
 GROUP BY M.PLAN_CYCLE
 ORDER BY M.PLAN_CYCLE
;
GO

/* -----------------------------------------------------------------------------------------------------
   [C3] 사업부별 마지막 DAILY, WEEKLY (DAILY_LAST 가 다른 사업부보다 이전이면 그 사업부는 만들어지지 않음)
   ----------------------------------------------------------------------------------------------------- */
SELECT V.DIVISION_ID
     , (SELECT MAX(M.PLAN_NAME) FROM dbo.SCM_MST_PLAN M WHERE M.DIVISION_ID = V.DIVISION_ID AND M.PLAN_CYCLE = 'DAILY')  AS DAILY_LAST
     , (SELECT MAX(M.PLAN_NAME) FROM dbo.SCM_MST_PLAN M WHERE M.DIVISION_ID = V.DIVISION_ID AND M.PLAN_CYCLE = 'WEEKLY') AS WEEKLY_LAST
  FROM (SELECT DISTINCT DIVISION_ID FROM dbo.SCM_MST_DIVISION) V
 ORDER BY V.DIVISION_ID
;
GO

/* -----------------------------------------------------------------------------------------------------
   [C4] 생성 목록 : 마지막 DAILY 다음 날 ~ 당일. 일자별 생성 방법, 예상 PLAN_ID
        WEEKLY_NEED = Y 인 월요일은 [E1] 이 WEEKLY 를 먼저 만듦
   ----------------------------------------------------------------------------------------------------- */
WITH BASE AS (
     SELECT L.LAST_D
          , (SELECT MAX(CONVERT(INT, P.PLAN_ID)) FROM dbo.SCM_MST_PLAN P WHERE P.PLAN_CYCLE = 'DAILY' AND P.PLAN_NAME = L.LAST_D) AS LAST_DAILY_ID
          , (SELECT MIN(CONVERT(INT, P.PLAN_ID)) FROM dbo.SCM_MST_PLAN P WHERE P.PLAN_CYCLE = 'WEEKLY'
                AND P.PLAN_NAME = CONVERT(CHAR(8), DATEADD(DD, -7, dbo.FN_NEXT_DAY(CONVERT(DATETIME, L.LAST_D), 'MON')), 112)) AS LAST_WEEK_ID
       FROM (SELECT MAX(PLAN_NAME) AS LAST_D FROM dbo.SCM_MST_PLAN WHERE PLAN_CYCLE = 'DAILY') L
)
, R (D, DAILY_ID, WEEK_ID) AS (
     SELECT DATEADD(DD, 1, CONVERT(DATE, B.LAST_D))
          , CASE WHEN DATEPART(DW, DATEADD(DD, 1, CONVERT(DATE, B.LAST_D))) = 2 THEN (B.LAST_WEEK_ID + 1) * 100 + 1 ELSE B.LAST_DAILY_ID + 1 END
          , CASE WHEN DATEPART(DW, DATEADD(DD, 1, CONVERT(DATE, B.LAST_D))) = 2 THEN B.LAST_WEEK_ID + 1 ELSE B.LAST_WEEK_ID END
       FROM BASE B
      WHERE DATEADD(DD, 1, CONVERT(DATE, B.LAST_D)) <= CONVERT(DATE, GETDATE())
     UNION ALL
     SELECT DATEADD(DD, 1, R.D)
          , CASE WHEN DATEPART(DW, DATEADD(DD, 1, R.D)) = 2 THEN (R.WEEK_ID + 1) * 100 + 1 ELSE R.DAILY_ID + 1 END
          , CASE WHEN DATEPART(DW, DATEADD(DD, 1, R.D)) = 2 THEN R.WEEK_ID + 1 ELSE R.WEEK_ID END
       FROM R
      WHERE DATEADD(DD, 1, R.D) <= CONVERT(DATE, GETDATE())
)
SELECT CONVERT(CHAR(8), R.D, 112)                                                          AS PLAN_NAME
     , LEFT(DATENAME(WEEKDAY, R.D), 3)                                                     AS DAY_NAME
     , CASE WHEN DATEPART(DW, R.D) <> 2 THEN N'SP DAILY 전일 복사'
            WHEN CONVERT(CHAR(8), R.D, 112) = CONVERT(CHAR(8), DATEADD(DD, -7, dbo.FN_NEXT_DAY(GETDATE(), 'MON')), 112) THEN N'SP DAILY 월요일'
            ELSE N'월요일 INSERT 직접(SP 월요일 문장과 같음)' END                            AS METHOD
     , CASE WHEN DATEPART(DW, R.D) = 2
             AND NOT EXISTS (SELECT 1 FROM dbo.SCM_MST_PLAN W WHERE W.PLAN_CYCLE = 'WEEKLY' AND W.PLAN_NAME = CONVERT(CHAR(8), R.D, 112))
            THEN 'Y' ELSE 'N' END                                                          AS WEEKLY_NEED
     , CASE WHEN DATEPART(DW, R.D) = 2 THEN R.WEEK_ID END                                  AS EXPECT_WEEKLY_ID
     , R.DAILY_ID                                                                          AS EXPECT_DAILY_ID
  FROM R
 ORDER BY R.D
OPTION (MAXRECURSION 400)
;
GO

/* -----------------------------------------------------------------------------------------------------
   [C5] 같은 사업부, 같은 일자 중복 행 (0행이어야 [E1] 실행)
   ----------------------------------------------------------------------------------------------------- */
SELECT M.DIVISION_ID, M.PLAN_CYCLE, M.PLAN_NAME, COUNT(*) AS ROW_CNT
  FROM dbo.SCM_MST_PLAN M
 WHERE M.PLAN_NAME >= CONVERT(CHAR(8), DATEADD(DD, -60, GETDATE()), 112)
 GROUP BY M.DIVISION_ID, M.PLAN_CYCLE, M.PLAN_NAME
HAVING COUNT(*) > 1
 ORDER BY M.PLAN_NAME, M.DIVISION_ID
;
GO


/* -----------------------------------------------------------------------------------------------------
   [E1] 생성 : 마지막 DAILY 다음 날부터 당일까지 하루씩
        월요일 : WEEKLY 가 없으면 PR_SCM_MST_PLAN 'WEEKLY' 먼저 실행
                 이번 주 월요일 = PR_SCM_MST_PLAN 'DAILY', 지난 주 월요일 = 프로시저 월요일 INSERT 문 직접 실행
        그 외  : PR_SCM_MST_PLAN 'DAILY'
        두 번 실행해도 이미 있는 일자는 다시 만들지 않음
   ----------------------------------------------------------------------------------------------------- */
SET NOCOUNT ON;
DECLARE @V_LAST      NVARCHAR(8);
DECLARE @V_D         DATE;
DECLARE @V_TODAY     DATE        = CONVERT(DATE, GETDATE());
DECLARE @V_NAME      NVARCHAR(8);
DECLARE @V_CUR_MON   NVARCHAR(8) = CONVERT(CHAR(8), DATEADD(DD, -7, dbo.FN_NEXT_DAY(GETDATE(), 'MON')), 112);
DECLARE @V_PRE_WEEK  INT;
DECLARE @V_PRE_DAILY NVARCHAR(30);
DECLARE @V_NEW_ID    NVARCHAR(30);
DECLARE @V_CNT       INT;
DECLARE @V_MSG       NVARCHAR(400);

IF @@DATEFIRST <> 7
BEGIN
    RAISERROR(N'STOP - @@DATEFIRST 7 아님. SET DATEFIRST 7 뒤 다시 실행', 16, 1);
    RETURN;
END;

SELECT @V_LAST = MAX(PLAN_NAME) FROM dbo.SCM_MST_PLAN WHERE PLAN_CYCLE = 'DAILY';
SET @V_D = DATEADD(DD, 1, CONVERT(DATE, @V_LAST));
PRINT 'LAST DAILY ' + @V_LAST + ', THIS MONDAY ' + @V_CUR_MON;

WHILE @V_D <= @V_TODAY
BEGIN
    SET @V_NAME = CONVERT(CHAR(8), @V_D, 112);

    IF DATEPART(DW, @V_D) = 2
    BEGIN
        SELECT @V_CNT = COUNT(*) FROM dbo.SCM_MST_PLAN WHERE PLAN_CYCLE = 'WEEKLY' AND PLAN_NAME = @V_NAME;
        IF @V_CNT = 0
        BEGIN
            EXEC dbo.PR_SCM_MST_PLAN @p_plan_cycle = 'WEEKLY', @p_plan_name = @V_NAME;
            SELECT @V_CNT = COUNT(*) FROM dbo.SCM_MST_PLAN WHERE PLAN_CYCLE = 'WEEKLY' AND PLAN_NAME = @V_NAME;
            IF @V_CNT = 0
            BEGIN
                SET @V_MSG = 'STOP - WEEKLY ' + @V_NAME + N' 0 rows. SCM_SYS_LOG_BATCH PR_SCM_MST_PLAN 확인';
                RAISERROR(@V_MSG, 16, 1);
                RETURN;
            END;
            PRINT @V_NAME + ' WEEKLY ' + CONVERT(VARCHAR(10), @V_CNT);
        END;

        IF @V_NAME = @V_CUR_MON
            EXEC dbo.PR_SCM_MST_PLAN @p_plan_cycle = 'DAILY', @p_plan_name = @V_NAME;
        ELSE
        BEGIN
            /* PR_SCM_MST_PLAN DAILY 월요일 분기와 같은 값 : 전주 WEEKLY ID + 1 + '01', 전주 월요일 DAILY 행 + 7일 */
            SELECT @V_PRE_WEEK = MIN(CONVERT(INT, PLAN_ID))
              FROM dbo.SCM_MST_PLAN
             WHERE PLAN_CYCLE = 'WEEKLY' AND PLAN_NAME = CONVERT(CHAR(8), DATEADD(DD, -7, @V_D), 112);
            SELECT @V_PRE_DAILY = MIN(PLAN_ID)
              FROM dbo.SCM_MST_PLAN
             WHERE PLAN_CYCLE = 'DAILY' AND PLAN_NAME = CONVERT(CHAR(8), DATEADD(DD, -7, @V_D), 112);
            IF @V_PRE_WEEK IS NULL OR @V_PRE_DAILY IS NULL
            BEGIN
                SET @V_MSG = 'STOP - ' + @V_NAME + N' 전주 월요일 WEEKLY 또는 DAILY 없음';
                RAISERROR(@V_MSG, 16, 1);
                RETURN;
            END;
            SET @V_NEW_ID = RTRIM(LTRIM(STR(@V_PRE_WEEK + 1))) + '01';

            INSERT INTO dbo.SCM_MST_PLAN
                 ( DIVISION_ID, PLAN_CYCLE, PLAN_ID, PLAN_NAME, HORIZON_START_DATE, HORIZON_END_DATE
                 , CREATION_DATE, CREATED_BY, LAST_UPDATE_DATE, LAST_UPDATED_BY )
            SELECT T.DIVISION_ID
                 , 'DAILY'
                 , @V_NEW_ID
                 , CONVERT(CHAR(8), DATEADD(DD, 7, CONVERT(DATE, T.PLAN_NAME)), 112)
                 , CONVERT(CHAR(8), DATEADD(DD, 7, CONVERT(DATE, T.HORIZON_START_DATE)), 112)
                 , CONVERT(CHAR(8), DATEADD(DD, 7, CONVERT(DATE, T.HORIZON_END_DATE)), 112)
                 , SYSDATETIME(), 'scm_batch', SYSDATETIME(), 'scm_batch'
              FROM dbo.SCM_MST_PLAN T
             WHERE T.PLAN_CYCLE = 'DAILY'
               AND T.PLAN_ID    = @V_PRE_DAILY
               AND T.DIVISION_ID IN (SELECT DIVISION_ID FROM dbo.SCM_MST_DIVISION)
               AND NOT EXISTS (SELECT 1 FROM dbo.SCM_MST_PLAN X
                                WHERE X.DIVISION_ID = T.DIVISION_ID
                                  AND X.PLAN_CYCLE  = 'DAILY'
                                  AND X.PLAN_ID     = @V_NEW_ID);
        END;
    END
    ELSE
        EXEC dbo.PR_SCM_MST_PLAN @p_plan_cycle = 'DAILY', @p_plan_name = @V_NAME;

    SELECT @V_CNT = COUNT(*) FROM dbo.SCM_MST_PLAN WHERE PLAN_CYCLE = 'DAILY' AND PLAN_NAME = @V_NAME;
    IF @V_CNT = 0
    BEGIN
        SET @V_MSG = 'STOP - DAILY ' + @V_NAME + N' 0 rows. SCM_SYS_LOG_BATCH PR_SCM_MST_PLAN 확인';
        RAISERROR(@V_MSG, 16, 1);
        RETURN;
    END;
    PRINT @V_NAME + ' DAILY ' + CONVERT(VARCHAR(10), @V_CNT);
    SET @V_D = DATEADD(DD, 1, @V_D);
END;
GO

/* -----------------------------------------------------------------------------------------------------
   [E2] 생성 결과 : 일자별 사업부 수, PLAN_ID (MIN_PLAN_ID = MAX_PLAN_ID, [C4] 예상 값과 같아야 함)
   ----------------------------------------------------------------------------------------------------- */
SELECT M.PLAN_CYCLE
     , M.PLAN_NAME
     , LEFT(DATENAME(WEEKDAY, CONVERT(DATE, M.PLAN_NAME)), 3)                              AS DAY_NAME
     , COUNT(*)                                                                            AS DIVISION_CNT
     , MIN(M.PLAN_ID)                                                                      AS MIN_PLAN_ID
     , MAX(M.PLAN_ID)                                                                      AS MAX_PLAN_ID
     , MIN(M.HORIZON_START_DATE)                                                           AS HORIZON_START
     , MAX(M.HORIZON_END_DATE)                                                             AS HORIZON_END
     , MAX(M.CREATION_DATE)                                                                AS CREATION_DATE
  FROM dbo.SCM_MST_PLAN M
 WHERE M.PLAN_CYCLE IN ('DAILY', 'WEEKLY')
   AND M.PLAN_NAME >= CONVERT(CHAR(8), DATEADD(DD, -35, GETDATE()), 112)
 GROUP BY M.PLAN_CYCLE, M.PLAN_NAME
 ORDER BY M.PLAN_CYCLE, M.PLAN_NAME
;
GO

/* -----------------------------------------------------------------------------------------------------
   [E3] 실행 로그 (ERROR 행이 없어야 함)
   ----------------------------------------------------------------------------------------------------- */
SELECT L.EVENT_DATE, L.LOG_TYPE, LEFT(L.LOG_MESSAGE, 200) AS LOG_MESSAGE, LEFT(L.DESCRIPTION, 200) AS DESCRIPTION
  FROM dbo.SCM_SYS_LOG_BATCH L
 WHERE L.PROGRAM_NAME = 'PR_SCM_MST_PLAN'
   AND L.EVENT_DATE  >= CONVERT(DATE, GETDATE())
 ORDER BY L.EVENT_DATE DESC
;
GO
