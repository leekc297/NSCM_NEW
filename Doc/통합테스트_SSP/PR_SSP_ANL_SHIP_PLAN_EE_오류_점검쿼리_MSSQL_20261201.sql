-- PR_SSP_ANL_SHIP_PLAN_EE 오류 점검 (MSSQL, 조회 전용). [1] ~ [6] 을 하나씩 선택해 실행. SP 는 실행하지 않음
-- 시험일을 바꿀 때는 블록 첫 줄의 값만 수정

/* [1] 실행 로그. ERROR 행의 LOG_MESSAGE, DESCRIPTION(ERROR_LINE) 회신 */
DECLARE @P_FROM DATETIME = '20261201';   /* 조회 시작 일시 */
SELECT TOP 100
       L.EVENT_DATE
     , L.PROGRAM_NAME
     , L.LOG_TYPE
     , L.LOG_MESSAGE
     , L.DESCRIPTION
     , L.CREATED_BY
  FROM dbo.SCM_SYS_LOG_BATCH L WITH (NOLOCK)
 WHERE L.EVENT_DATE >= @P_FROM
   AND L.PROGRAM_NAME IN ('PR_SSP_ANL_SHIP_PLAN_EE', 'PR_SSP_ANL_SHIP_CONFIRM_ROUTE', 'PR_SCP_SYS_LOG_BATCH', 'SCM_ADM_SMS_SEND_BATCH')
 ORDER BY L.EVENT_DATE DESC;
GO

/* [2] 마지막 ERROR 의 ERROR_LINE 앞뒤 20줄. 하위 SP 에서 난 오류면 ERROR_LINE 은 하위 SP 의 줄 번호 */
DECLARE @P_FROM DATETIME = '20261201';   /* 조회 시작 일시 */
DECLARE @DESC NVARCHAR(1000), @LINE INT, @SRC NVARCHAR(MAX);
SELECT TOP 1 @DESC = L.DESCRIPTION
  FROM dbo.SCM_SYS_LOG_BATCH L WITH (NOLOCK)
 WHERE L.EVENT_DATE >= @P_FROM
   AND L.PROGRAM_NAME = 'PR_SSP_ANL_SHIP_PLAN_EE'
   AND L.LOG_TYPE = 'ERROR'
 ORDER BY L.EVENT_DATE DESC;
SET @LINE = TRY_CONVERT(INT, LTRIM(RTRIM(SUBSTRING(@DESC, NULLIF(CHARINDEX('ERROR_LINE : ', @DESC), 0) + 12, 30))));
SET @SRC = OBJECT_DEFINITION(OBJECT_ID('dbo.PR_SSP_ANL_SHIP_PLAN_EE')) + CHAR(10);
IF @LINE IS NULL
  SELECT N'조회 기간에 ERROR 로그 없음. [1] 결과와 실행 창 오류 문구 회신' AS MSG;
ELSE IF @SRC IS NULL
  SELECT N'SP 원문 조회 권한 없음(VIEW DEFINITION) 또는 SP 없음' AS MSG, @LINE AS ERROR_LINE;
ELSE
  WITH SRC AS (
      SELECT 1 AS LINE_NO
           , CONVERT(BIGINT, 1) AS ST
           , CHARINDEX(CHAR(10), @SRC, 1) AS EN
       UNION ALL
      SELECT LINE_NO + 1
           , EN + 1
           , CHARINDEX(CHAR(10), @SRC, EN + 1)
        FROM SRC
       WHERE EN > 0
         AND LINE_NO < @LINE + 20
  )
  SELECT LINE_NO
       , CASE WHEN LINE_NO = @LINE THEN '>>' ELSE '' END AS MARK
       , REPLACE(SUBSTRING(@SRC, ST, EN - ST), CHAR(13), '') AS SRC_TEXT
    FROM SRC
   WHERE EN > 0
     AND LINE_NO BETWEEN @LINE - 20 AND @LINE + 20
   ORDER BY LINE_NO
  OPTION (MAXRECURSION 0);
GO

/* [3] 산출 진입 조건(법인별). READY_YN = N 인 법인은 산출 대상에서 빠지며, 대상 법인이 0 이면 로그 없이 끝남 */
/* 앞 실행이 오류면 그 법인의 CURRENT_PLAN_DATE_YN 이 E 로 바뀌어 다시 실행해도 대상에서 빠짐 */
DECLARE @P_DATE NVARCHAR(8) = N'20261201';   /* 시험일 */
DECLARE @FPDB SYSNAME, @SQL NVARCHAR(MAX);
SELECT TOP 1 @FPDB = D.referenced_database_name
  FROM sys.sql_expression_dependencies D
 WHERE D.referencing_id = OBJECT_ID('dbo.PR_SSP_ANL_SHIP_PLAN_EE')
   AND D.referenced_entity_name = 'SCM_SYS_LOOKUP_VALUE'
   AND D.referenced_database_name IS NOT NULL;
IF @FPDB IS NULL OR DB_ID(@FPDB) IS NULL OR ISNULL(HAS_DBACCESS(@FPDB), 0) = 0
  SELECT N'SP 가 참조하는 FP DB 없음 또는 접근 권한 없음' AS MSG, @FPDB AS FP_DB;
ELSE
BEGIN
  SET @SQL = N'
SELECT E.COMPANY_ID
     , E.PLAN_START_YYYYMMDD
     , E.CURRENT_PLAN_DATE_YN
     , E.ATTRIBUTE1 AS SCHEDULE_ATTR1
     , E.LAST_UPDATE_DATE
     , (SELECT COUNT(*)
          FROM ' + QUOTENAME(@FPDB) + N'.dbo.SCM_SYS_LOOKUP_VALUE L WITH (NOLOCK)
          JOIN dbo.SCM_MST_SITE S WITH (NOLOCK)
            ON S.SITE_ID = L.SEGMENT1
          JOIN dbo.SCM_ADM_LOOKUP_MASTER_DETAIL L2 WITH (NOLOCK)
            ON L2.SEGMENT1 = S.PLANT_ID
           AND L2.SEGMENT4 = S.COMPANY_ID
           AND REPLACE(L2.SEGMENT2, '':'', '''') = L.SEGMENT2
           AND L2.LOOKUP_TYPE = ''BASIS_START_TIME_PLANT''
         WHERE L.LOOKUP_TYPE_CODE = ''AUTO_PLAN_CALL_FLAG''
           AND L.ACTIVE_FLAG = ''Y''
           AND L.ATTRIBUTE1 = @D
           AND S.COMPANY_ID = E.COMPANY_ID) AS FP_FLAG_CNT
     , K.STOCK_TOT_CNT
     , K.STOCK_TODAY_CNT
     , K.STOCK_LAST_DATE
  INTO #C
  FROM dbo.SSP_MST_SHIP_PLAN_SCHEDULE_EE E WITH (NOLOCK)
  LEFT OUTER JOIN
       (SELECT SEGMENT4 AS COMPANY_ID
             , COUNT(*) AS STOCK_TOT_CNT
             , SUM(CASE WHEN SEGMENT5 = @D THEN 1 ELSE 0 END) AS STOCK_TODAY_CNT
             , MAX(SEGMENT5) AS STOCK_LAST_DATE
          FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL WITH (NOLOCK)
         WHERE LOOKUP_TYPE = ''IF_STOCK_CHECK''
           AND VALID_YN = ''Y''
           AND SEGMENT1 = ''PLAN_EE''
           AND SEGMENT3 = ''EE''
         GROUP BY SEGMENT4) K
    ON K.COMPANY_ID = E.COMPANY_ID
 WHERE E.PLAN_START_YYYYMMDD = @D;
SELECT C.*
     , CASE WHEN C.CURRENT_PLAN_DATE_YN = ''N'' AND C.FP_FLAG_CNT > 0
             AND C.STOCK_TOT_CNT = C.STOCK_TODAY_CNT THEN ''Y'' ELSE ''N'' END AS READY_YN
  FROM #C C
 ORDER BY C.COMPANY_ID;';
  EXEC sys.sp_executesql @SQL, N'@D NVARCHAR(8)', @D = @P_DATE;
END;
GO

/* [4] SP 가 참조하는 객체. CHECK_RESULT 가 OK 아닌 행 회신 */
SELECT X.REF_DB
     , X.REF_NAME
     , X.OBJ_TYPE
     , X.SYNONYM_TARGET
     , CASE WHEN X.REF_DB IS NOT NULL AND DB_ID(X.REF_DB) IS NULL THEN N'DB 없음'
            WHEN X.REF_DB IS NOT NULL AND ISNULL(HAS_DBACCESS(X.REF_DB), 0) = 0 THEN N'DB 접근 권한 없음'
            WHEN X.OBJ_ID IS NULL THEN N'객체 없음'
            WHEN X.SYNONYM_TARGET IS NOT NULL AND PARSENAME(X.SYNONYM_TARGET, 4) IS NOT NULL THEN N'연결 서버 대상(별도 확인)'
            WHEN X.SYNONYM_TARGET IS NOT NULL AND OBJECT_ID(X.SYNONYM_TARGET) IS NULL THEN N'시노님 대상 없음 또는 권한 없음'
            ELSE N'OK' END AS CHECK_RESULT
  FROM (SELECT DISTINCT
               D.referenced_database_name AS REF_DB
             , D.referenced_entity_name AS REF_NAME
             , O.type_desc AS OBJ_TYPE
             , S.base_object_name AS SYNONYM_TARGET
             , COALESCE(D.referenced_id,
                        OBJECT_ID(ISNULL(QUOTENAME(D.referenced_database_name) + N'.', N'')
                                  + QUOTENAME(ISNULL(NULLIF(D.referenced_schema_name, N''), N'dbo')) + N'.'
                                  + QUOTENAME(D.referenced_entity_name))) AS OBJ_ID
          FROM sys.sql_expression_dependencies D
          LEFT OUTER JOIN sys.objects O
            ON O.object_id = OBJECT_ID(ISNULL(QUOTENAME(D.referenced_database_name) + N'.', N'')
                                       + QUOTENAME(ISNULL(NULLIF(D.referenced_schema_name, N''), N'dbo')) + N'.'
                                       + QUOTENAME(D.referenced_entity_name))
           AND D.referenced_database_name IS NULL
          LEFT OUTER JOIN sys.synonyms S
            ON S.object_id = O.object_id
         WHERE D.referencing_id = OBJECT_ID('dbo.PR_SSP_ANL_SHIP_PLAN_EE')) X
 ORDER BY CASE WHEN X.OBJ_ID IS NULL THEN 0 ELSE 1 END
        , X.REF_NAME;
GO

/* [5] 기준 값. LOOKUP 값이 NULL 인 행과 전주 월요일(MON_CNT = 0) 여부 */
DECLARE @P_DATE NVARCHAR(8) = N'20261201';   /* 시험일 */
SELECT 'LOOKUP' AS GUBUN
     , K.CODE
     , CONVERT(NVARCHAR(200), dbo.FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', K.CODE)) AS VAL
  FROM (VALUES ('ESOC'), ('ESNJ'), ('ESWA'), ('ESUC'), ('ESHM'), ('ESST'), ('ESHD'), ('ESHG')
             , ('G481A'), ('A011E'), ('A041E'), ('G182A'), ('G481A_100X'), ('A011E_310H')
             , ('A011E_320W'), ('A011E_312W'), ('A041E_310N'), ('A041E_320N')) K (CODE)
 UNION ALL
SELECT 'CALENDAR'
     , 'MON_CNT'
     , CONVERT(NVARCHAR(200), COUNT(*))
  FROM dbo.SCM_SYS_CALENDAR_M C WITH (NOLOCK)
 WHERE C.ISO_YYYYWW = (SELECT MIN(M.ISO_YYYYWW)
                         FROM dbo.SCM_SYS_CALENDAR_M M WITH (NOLOCK)
                        WHERE M.BASIS_YYYYMMDD >= CONVERT(CHAR(8), DATEADD(DAY, -7, CONVERT(DATETIME, @P_DATE, 112)), 112)
                          AND M.BASIS_YYYYMMDD <= @P_DATE)
   AND C.DAYOFWEEK = 'MON';
GO

/* [6] 이력 테이블 시퀀스와 HISTORY_SEQ 최댓값. SEQ_VALUE 가 MAX_VALUE 보다 작으면 PK 중복 오류 대상 */
SELECT 'SEQ1_SSP_ANL_SHIP_REQ_EE_H' AS SEQ_NAME
     , (SELECT CONVERT(BIGINT, current_value) FROM sys.sequences WHERE name = 'SEQ1_SSP_ANL_SHIP_REQ_EE_H') AS SEQ_VALUE
     , (SELECT MAX(HISTORY_SEQ) FROM dbo.SSP_ANL_SHIP_REQ_EE_H WITH (NOLOCK)) AS MAX_VALUE
 UNION ALL
SELECT 'SEQ1_SSP_ANL_SHIP_CONFIRM_H'
     , (SELECT CONVERT(BIGINT, current_value) FROM sys.sequences WHERE name = 'SEQ1_SSP_ANL_SHIP_CONFIRM_H')
     , (SELECT MAX(HISTORY_SEQ) FROM dbo.SSP_ANL_SHIP_CONFIRM_H WITH (NOLOCK));
GO
