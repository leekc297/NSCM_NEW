/* =====================================================================================================
   SSP 재고 생성 MSSQL (Oracle CALL PR_SSP_STOCK_CREATE_FORCED(NULL) 대응, 2026-12-11 실행분, AS-IS)

   짝 파일 : BATCH_SSP_재고생성_계획수립_ORACLE_20261211.sql (Oracle 1단계)
             BATCH_SSP_계획수립_MSSQL_20261211.sql (MSSQL 2~6단계)
   작성    : 2026-12-10. 기준 DB LGCE_SCMDEV, FP DB LGCE_FPDEV_TR (AS-IS 개발 DB 에서 문법, 복사 동작 확인)
             다른 DB 에서 실행하면 'LGCE_FPDEV_TR' 를 그 환경의 FP DB 이름으로 바꿈.
   실행 시점: Oracle 1단계 재고 생성과 같은 시점. GO 사이 블록을 1-0 → 1-1 → 1-2 → 1-3 → 1-4 → 1-5 차례로 1개씩 실행. 1-2 는 여러 번 실행해도 같은 결과임(복사할 일자 행을 지우고 다시 만듦).
   1단계 재고 생성 (Oracle PR_SSP_STOCK_CREATE_FORCED(NULL) 대응)
     Oracle SP 원문은 사내 DB(ZIOUI1), 저장소에 없어 확인하지 못함. 아래 설명과 2단계 Valid 확인 조건을 기준으로 만듦.
       1) 법인(COMPANY) 기준. 법인별 최신 재고 일자(2026-09-01 이상, 복사할 일자 미만)의 행 전부를 복사할 일자로 복사
          사업부(DIVISION) 를 나누지 않음. 같은 법인의 여러 사업부는 법인의 최신 일자 하나로 복사됨
       2) 복사할 일자에 그 법인 재고가 이미 있으면 지우고 다시 만듦. 지우는 행은 백업 테이블(<테이블>_STK<복사일자>)에 남김
       3) 2026-09-01 이후 재고가 없는 법인은 지우지도 복사하지도 않음
     복사 대상 (테이블, 일자 칼럼, 법인 칼럼, 복사할 일자)
       SSP_DNM_GMES_STOCK_40          YYYYMMDD     COMPANY_ID    당일
       SSP_DNM_GMES_STOCK_81_82       YYYYMMDD     COMPANY_ID    당일
       SSP_DNM_OWMS_STOCK             CUTOFF_DATE  ATTRIBUTE5    전일 (법인 칼럼 = 2단계 Valid 확인과 같은 ATTRIBUTE5. OWMS 재고는 전일 기준)
       SSP_DNM_GMES_STOCK_EE          YYYYMMDD     COMPANY_ID    당일
       SSP_DNM_OWMS_STOCK_EE          YYYYMMDD     COMPANY_ID    당일
       SSP_DNM_IWMS_STOCK_EE          YYYYMMDD     COMPANY_ID    당일
       SCM_DNM_SCS_STOCK              CUTOFF_DATE  DIVISION_ID   당일 - 3 (법인 칼럼 없음. 2-6 Packer 재고 확인 기준)
       LGCE_FPDEV_TR SCM_STOCK_H      CUTOFF_DATE  COMPANY_ID    당일 (FP 테이블 DELETE, INSERT)
     룩업 갱신
       SCM_ADM_LOOKUP_MASTER_DETAIL IF_STOCK_CHECK (PLAN_40, PLAN_AUTO, PLAN_EE) SEGMENT5 = 당일
       LGCE_FPDEV_TR SCM_SYS_LOOKUP_VALUE AUTO_PLAN_CALL_FLAG ATTRIBUTE1 = 당일 (FP 테이블 UPDATE)
     복사한 행은 CREATED_BY, LAST_UPDATED_BY(FP 는 INSERT_ID, UPDATE_ID) = 'STOCK_FORCED' 로 넣음. 1-9 되돌리기가 이 값과 백업 테이블로 되돌림.
     SSP_ANL_OWMS_STOCK_C2 는 계획 SP 결과 테이블이라 복사하지 않음.
   ===================================================================================================== */


/* =====================================================================================================
   1. 재고 생성
   ===================================================================================================== */
-- 1-0 FP DB 권한 확인 (모두 1 이어야 1-1, 1-2 실행 가능. 0 이 있으면 1-0-1 조치 뒤 다시 확인)
SELECT SUSER_SNAME()                                                                    AS LOGIN_NAME
     , HAS_DBACCESS(N'LGCE_FPDEV_TR')                                                   AS FP_DB_ACCESS
     , HAS_PERMS_BY_NAME(N'LGCE_FPDEV_TR.dbo.SCM_STOCK_H', N'OBJECT', N'SELECT')         AS STOCK_H_SELECT
     , HAS_PERMS_BY_NAME(N'LGCE_FPDEV_TR.dbo.SCM_STOCK_H', N'OBJECT', N'INSERT')         AS STOCK_H_INSERT
     , HAS_PERMS_BY_NAME(N'LGCE_FPDEV_TR.dbo.SCM_STOCK_H', N'OBJECT', N'DELETE')         AS STOCK_H_DELETE
     , HAS_PERMS_BY_NAME(N'LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE', N'OBJECT', N'SELECT') AS LOOKUP_SELECT
     , HAS_PERMS_BY_NAME(N'LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE', N'OBJECT', N'UPDATE') AS LOOKUP_UPDATE
     , HAS_PERMS_BY_NAME(DB_NAME(), N'DATABASE', N'CREATE TABLE')                       AS SCM_CREATE_TABLE_FOR_BACKUP
;
GO

/* 1-0-1 권한 조치 (1-0 결과에 0 이 있거나, 1-1, 1-2 실행 중 아래 오류가 나면 DBA 계정으로 실행)
     오류 916 : The server principal "..." is not able to access the database "LGCE_FPDEV_TR" under the current security context.
                → FP DB 에 실행 계정 사용자가 없음. 아래 CREATE USER 부터 실행
     오류 229 : The INSERT (UPDATE, SELECT, DELETE) permission was denied on the object 'SCM_STOCK_H' (또는 'SCM_SYS_LOOKUP_VALUE')
                → 아래 GRANT 실행
     오류 262 : CREATE TABLE permission denied in database 'LGCE_SCMDEV'
                → 1-1 백업 테이블 생성 권한 없음. 아래 GRANT CREATE TABLE 실행
     오류가 나면 1-2 는 블록 전체가 ROLLBACK 되어 재고, 룩업이 바뀌지 않음. 조치 뒤 1-0 부터 다시 실행.
     @LOGIN 은 1-0 의 LOGIN_NAME 값(배치 실행 계정)으로 바꿈. 아래 'SCP_MGR_DEV' 는 AS-IS 개발 DB 실행 계정임. */
/*
USE LGCE_FPDEV_TR;
DECLARE @LOGIN SYSNAME = N'SCP_MGR_DEV';
DECLARE @SQL   NVARCHAR(MAX);
IF USER_ID(@LOGIN) IS NULL
BEGIN
    SET @SQL = N'CREATE USER ' + QUOTENAME(@LOGIN) + N' FOR LOGIN ' + QUOTENAME(@LOGIN) + N';';
    EXEC (@SQL);
END;
SET @SQL = N'GRANT SELECT, INSERT, DELETE ON dbo.SCM_STOCK_H TO '          + QUOTENAME(@LOGIN) + N';'
         + N'GRANT SELECT, UPDATE         ON dbo.SCM_SYS_LOOKUP_VALUE TO ' + QUOTENAME(@LOGIN) + N';';
EXEC (@SQL);
USE LGCE_SCMDEV;
SET @SQL = N'GRANT CREATE TABLE TO ' + QUOTENAME(@LOGIN) + N';';
EXEC (@SQL);
*/
/* 1-0-2 작업 뒤 권한 회수 (Oracle 과 같이 권한을 남겨 둘 때는 실행하지 않음)
USE LGCE_FPDEV_TR;
REVOKE INSERT, DELETE ON dbo.SCM_STOCK_H FROM [SCP_MGR_DEV];
REVOKE UPDATE         ON dbo.SCM_SYS_LOOKUP_VALUE FROM [SCP_MGR_DEV];
USE LGCE_SCMDEV;
*/

-- 1-1 룩업 백업 (되돌리기용. 이미 있으면 건너뜀)
IF OBJECT_ID(N'dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_BAK1211', N'U') IS NULL
    SELECT * INTO dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_BAK1211
      FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL
     WHERE LOOKUP_TYPE = N'IF_STOCK_CHECK';
IF OBJECT_ID(N'dbo.SCM_SYS_LOOKUP_VALUE_FP_BAK1211', N'U') IS NULL
    SELECT * INTO dbo.SCM_SYS_LOOKUP_VALUE_FP_BAK1211
      FROM LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE
     WHERE LOOKUP_TYPE_CODE = N'AUTO_PLAN_CALL_FLAG';
SELECT N'SCM_ADM_LOOKUP_MASTER_DETAIL_BAK1211' AS BAK_TABLE, COUNT(*) AS CNT FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_BAK1211
UNION ALL
SELECT N'SCM_SYS_LOOKUP_VALUE_FP_BAK1211', COUNT(*) FROM dbo.SCM_SYS_LOOKUP_VALUE_FP_BAK1211;
GO

-- 1-2 재고 지우고 복사, 룩업 갱신 (한 트랜잭션. 오류가 나면 지운 행, 복사한 행, 룩업 모두 ROLLBACK)
SET NOCOUNT ON;
SET XACT_ABORT ON;
DECLARE @TODAY     CHAR(8)       = CONVERT(CHAR(8), GETDATE(), 112);
DECLARE @FROM_DATE CHAR(8)       = '20260901';
DECLARE @PGM       NVARCHAR(150) = N'PR_SSP_STOCK_CREATE_FORCED';
DECLARE @NOW       DATETIME;
DECLARE @MSG       NVARCHAR(1000);
DECLARE @CNT       INT;
DECLARE @DEL       INT;
DECLARE @SEQ INT, @DB SYSNAME, @TBL SYSNAME, @DCOL SYSNAME, @IS_DATE BIT, @KCOL SYSNAME, @CBCOL SYSNAME, @TARGET CHAR(8);
DECLARE @FULL NVARCHAR(400), @TGT NVARCHAR(400), @BAKN NVARCHAR(400), @BAKO NVARCHAR(400), @KS NVARCHAR(400), @KX NVARCHAR(400);
DECLARE @COLS NVARCHAR(MAX), @SELS NVARCHAR(MAX), @DLIT NVARCHAR(100), @SQL NVARCHAR(MAX);

IF OBJECT_ID(N'tempdb..#STOCK_TARGET') IS NOT NULL DROP TABLE #STOCK_TARGET;
IF OBJECT_ID(N'tempdb..#STOCK_COPY_LOG') IS NOT NULL DROP TABLE #STOCK_COPY_LOG;
CREATE TABLE #STOCK_TARGET (SEQ INT, DB SYSNAME, TBL SYSNAME, DCOL SYSNAME, IS_DATE BIT, KCOL SYSNAME, CBCOL SYSNAME, TARGET CHAR(8));
CREATE TABLE #STOCK_COPY_LOG (TBL SYSNAME, COMPANY NVARCHAR(400), SRC_DATE NVARCHAR(8), TARGET_DATE CHAR(8), DEL_CNT INT, INS_CNT INT);

INSERT INTO #STOCK_TARGET VALUES
  (1, DB_NAME(),        N'SSP_DNM_GMES_STOCK_40',    N'YYYYMMDD',    0, N'COMPANY_ID',  N'CREATED_BY', @TODAY)
, (2, DB_NAME(),        N'SSP_DNM_GMES_STOCK_81_82', N'YYYYMMDD',    0, N'COMPANY_ID',  N'CREATED_BY', @TODAY)
, (3, DB_NAME(),        N'SSP_DNM_OWMS_STOCK',       N'CUTOFF_DATE', 0, N'ATTRIBUTE5',  N'CREATED_BY', CONVERT(CHAR(8), DATEADD(DAY, -1, GETDATE()), 112))
, (4, DB_NAME(),        N'SSP_DNM_GMES_STOCK_EE',    N'YYYYMMDD',    0, N'COMPANY_ID',  N'CREATED_BY', @TODAY)
, (5, DB_NAME(),        N'SSP_DNM_OWMS_STOCK_EE',    N'YYYYMMDD',    0, N'COMPANY_ID',  N'CREATED_BY', @TODAY)
, (6, DB_NAME(),        N'SSP_DNM_IWMS_STOCK_EE',    N'YYYYMMDD',    0, N'COMPANY_ID',  N'CREATED_BY', @TODAY)
, (7, DB_NAME(),        N'SCM_DNM_SCS_STOCK',        N'CUTOFF_DATE', 0, N'DIVISION_ID', N'CREATED_BY', CONVERT(CHAR(8), DATEADD(DAY, -3, GETDATE()), 112))
, (8, N'LGCE_FPDEV_TR', N'SCM_STOCK_H',              N'CUTOFF_DATE', 1, N'COMPANY_ID',  N'INSERT_ID',  @TODAY);

SET @NOW = SYSDATETIME();
EXEC dbo.PR_SCM_SYS_LOG_BATCH @PGM, N'START', 0, N'########## Start of procedure ##########', N'[PR_SSP_STOCK_CREATE_FORCED] MSSQL script', @NOW;

BEGIN TRY
    BEGIN TRAN;

    DECLARE CUR_T CURSOR LOCAL FAST_FORWARD FOR
        SELECT SEQ, DB, TBL, DCOL, IS_DATE, KCOL, CBCOL, TARGET FROM #STOCK_TARGET ORDER BY SEQ;
    OPEN CUR_T;
    FETCH NEXT FROM CUR_T INTO @SEQ, @DB, @TBL, @DCOL, @IS_DATE, @KCOL, @CBCOL, @TARGET;
    WHILE @@FETCH_STATUS = 0
    BEGIN
        SET @DLIT = CASE WHEN @IS_DATE = 1 THEN N'CONVERT(DATE, ''' + @TARGET + N''', 112)' ELSE N'N''' + @TARGET + N'''' END;
        SET @FULL = QUOTENAME(@DB) + N'.dbo.' + QUOTENAME(@TBL);
        SET @TGT  = @FULL;
        /* 백업 테이블 : 실행 DB 에 <테이블>_STK<복사일자> (FP 테이블은 <테이블>_FP_STK<복사일자>) */
        SET @BAKO = QUOTENAME(DB_NAME()) + N'.dbo.' + QUOTENAME(@TBL + CASE WHEN @DB = DB_NAME() THEN N'' ELSE N'_FP' END + N'_STK' + @TARGET);
        SET @BAKN = N'OBJECT_ID(N''' + @BAKO + N''', N''U'')';
        SET @KS   = N'ISNULL(S.' + QUOTENAME(@KCOL) + N', N'''')';
        SET @KX   = N'ISNULL(X.' + QUOTENAME(@KCOL) + N', N'''')';

        /* 칼럼 목록, SELECT 목록 (일자 칼럼 = 복사할 일자, 등록자, 수정자 = STOCK_FORCED, 등록일, 수정일 = GETDATE()) */
        SET @SQL = N'SELECT @C = STUFF((SELECT N'','' + QUOTENAME(c.name)
                                          FROM ' + QUOTENAME(@DB) + N'.sys.columns c
                                         WHERE c.object_id = OBJECT_ID(N''' + @FULL + N''')
                                           AND c.is_computed = 0 AND c.is_identity = 0
                                         ORDER BY c.column_id FOR XML PATH(''''), TYPE).value(''.'', ''NVARCHAR(MAX)''), 1, 1, N'''')
                         , @S = STUFF((SELECT N'','' + CASE WHEN c.name = @D THEN @L
                                                            WHEN c.name IN (N''CREATED_BY'', N''LAST_UPDATED_BY'', N''INSERT_ID'', N''UPDATE_ID'') THEN N''N''''STOCK_FORCED''''''
                                                            WHEN c.name IN (N''CREATION_DATE'', N''LAST_UPDATE_DATE'', N''INSERT_TIME'', N''UPDATE_TIME'') THEN N''GETDATE()''
                                                            ELSE N''S.'' + QUOTENAME(c.name) END
                                          FROM ' + QUOTENAME(@DB) + N'.sys.columns c
                                         WHERE c.object_id = OBJECT_ID(N''' + @FULL + N''')
                                           AND c.is_computed = 0 AND c.is_identity = 0
                                         ORDER BY c.column_id FOR XML PATH(''''), TYPE).value(''.'', ''NVARCHAR(MAX)''), 1, 1, N'''')';
        EXEC sp_executesql @SQL, N'@D SYSNAME, @L NVARCHAR(100), @C NVARCHAR(MAX) OUTPUT, @S NVARCHAR(MAX) OUTPUT', @DCOL, @DLIT, @COLS OUTPUT, @SELS OUTPUT;
        IF @COLS IS NULL
            THROW 60001, N'복사 대상 테이블 칼럼을 읽지 못함 (테이블 없음 또는 권한 없음)', 1;

        /* 법인별 최신 일자 → 복사할 일자의 그 법인 행 백업, 삭제 → 최신 일자 행 복사 */
        SET @SQL = N'
            IF OBJECT_ID(N''tempdb..#L'') IS NOT NULL DROP TABLE #L;
            SELECT ISNULL(' + QUOTENAME(@KCOL) + N', N'''') AS K, MAX(' + QUOTENAME(@DCOL) + N') AS SRC_DATE, 0 AS DEL_CNT, 0 AS INS_CNT
              INTO #L
              FROM ' + @FULL + N'
             WHERE ' + QUOTENAME(@DCOL) + N' >= ''' + @FROM_DATE + N''' AND ' + QUOTENAME(@DCOL) + N' < ' + @DLIT + N'
             GROUP BY ISNULL(' + QUOTENAME(@KCOL) + N', N'''');
            UPDATE L SET DEL_CNT = (SELECT COUNT(*) FROM ' + @TGT + N' X WHERE ' + @KX + N' = L.K AND X.' + QUOTENAME(@DCOL) + N' = ' + @DLIT + N') FROM #L L;
            IF ' + @BAKN + N' IS NULL
                SELECT X.* INTO ' + @BAKO + N' FROM ' + @TGT + N' X WHERE 1 = 0;
            INSERT INTO ' + @BAKO + N'
            SELECT X.* FROM ' + @TGT + N' X JOIN #L L ON ' + @KX + N' = L.K
             WHERE X.' + QUOTENAME(@DCOL) + N' = ' + @DLIT + N' AND ISNULL(X.' + QUOTENAME(@CBCOL) + N', N'''') <> N''STOCK_FORCED'';
            DELETE X FROM ' + @TGT + N' X JOIN #L L ON ' + @KX + N' = L.K
             WHERE X.' + QUOTENAME(@DCOL) + N' = ' + @DLIT + N';
            INSERT INTO ' + @TGT + N' (' + @COLS + N')
            SELECT ' + @SELS + N'
              FROM ' + @FULL + N' S
              JOIN #L L ON ' + @KS + N' = L.K AND S.' + QUOTENAME(@DCOL) + N' = L.SRC_DATE;
            UPDATE L SET INS_CNT = (SELECT COUNT(*) FROM ' + @TGT + N' X WHERE ' + @KX + N' = L.K AND X.' + QUOTENAME(@DCOL) + N' = ' + @DLIT + N') FROM #L L;
            INSERT INTO #STOCK_COPY_LOG (TBL, COMPANY, SRC_DATE, TARGET_DATE, DEL_CNT, INS_CNT)
            SELECT N''' + @TBL + N''', L.K, CONVERT(NVARCHAR(8), L.SRC_DATE, 112), ''' + @TARGET + N''', L.DEL_CNT, L.INS_CNT
              FROM #L L;';
        EXEC sp_executesql @SQL;

        SELECT @DEL = ISNULL(SUM(DEL_CNT), 0), @CNT = ISNULL(SUM(INS_CNT), 0) FROM #STOCK_COPY_LOG WHERE TBL = @TBL;
        SET @MSG = @TBL + N' -> ' + @TARGET + N' : delete ' + CONVERT(NVARCHAR(20), @DEL) + N', insert ' + CONVERT(NVARCHAR(20), @CNT) + N' rows';
        SET @NOW = SYSDATETIME();
        EXEC dbo.PR_SCM_SYS_LOG_BATCH @PGM, N'APPEND', @CNT, @MSG, N'STOCK COPY', @NOW;

        FETCH NEXT FROM CUR_T INTO @SEQ, @DB, @TBL, @DCOL, @IS_DATE, @KCOL, @CBCOL, @TARGET;
    END;
    CLOSE CUR_T;
    DEALLOCATE CUR_T;

    /* 룩업 IF_STOCK_CHECK SEGMENT5 = 당일 (SEGMENT5 는 키 칼럼. 같은 키에 당일 행이 이미 있으면 건너뜀) */
    UPDATE D
       SET SEGMENT5         = @TODAY
         , LAST_UPDATED_BY  = N'STOCK_FORCED'
         , LAST_UPDATE_DATE = GETDATE()
      FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL D
     WHERE D.LOOKUP_TYPE = N'IF_STOCK_CHECK'
       AND D.SEGMENT1 IN (N'PLAN_40', N'PLAN_AUTO', N'PLAN_EE')
       AND D.SEGMENT5 <> @TODAY
       AND NOT EXISTS (SELECT 1 FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL X
                        WHERE X.LOOKUP_TYPE = D.LOOKUP_TYPE AND X.SEGMENT1 = D.SEGMENT1 AND X.SEGMENT2 = D.SEGMENT2
                          AND X.SEGMENT3 = D.SEGMENT3 AND X.SEGMENT4 = D.SEGMENT4 AND X.SEGMENT5 = @TODAY);
    SET @CNT = @@ROWCOUNT;
    SET @NOW = SYSDATETIME();
    SET @MSG = N'IF_STOCK_CHECK SEGMENT5 -> ' + @TODAY + N' : ' + CONVERT(NVARCHAR(20), @CNT) + N' rows';
    EXEC dbo.PR_SCM_SYS_LOG_BATCH @PGM, N'APPEND', @CNT, @MSG, N'LOOKUP UPDATE', @NOW;

    /* FP 룩업 AUTO_PLAN_CALL_FLAG ATTRIBUTE1 = 당일 (EE 계획 대상 법인) */
    UPDATE V
       SET ATTRIBUTE1     = @TODAY
         , MODIFY_USER_ID = N'STOCK_FORCED'
         , MODIFY_DATE    = GETDATE()
      FROM LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE V
     WHERE V.LOOKUP_TYPE_CODE = N'AUTO_PLAN_CALL_FLAG'
       AND V.ACTIVE_FLAG      = N'Y'
       AND ISNULL(V.ATTRIBUTE1, N'') <> @TODAY;
    SET @CNT = @@ROWCOUNT;
    SET @NOW = SYSDATETIME();
    SET @MSG = N'FP AUTO_PLAN_CALL_FLAG ATTRIBUTE1 -> ' + @TODAY + N' : ' + CONVERT(NVARCHAR(20), @CNT) + N' rows';
    EXEC dbo.PR_SCM_SYS_LOG_BATCH @PGM, N'APPEND', @CNT, @MSG, N'FP LOOKUP UPDATE', @NOW;

    COMMIT TRAN;

    SET @NOW = SYSDATETIME();
    EXEC dbo.PR_SCM_SYS_LOG_BATCH @PGM, N'END', 0, N'########## End of procedure ##########', N'[PR_SSP_STOCK_CREATE_FORCED] MSSQL script', @NOW;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRAN;
    IF CURSOR_STATUS('local', 'CUR_T') >= -1
    BEGIN
        IF CURSOR_STATUS('local', 'CUR_T') >= 0 CLOSE CUR_T;
        DEALLOCATE CUR_T;
    END;
    SET @MSG = CONCAT(N'ERROR ', ERROR_NUMBER(), N' : ', ERROR_MESSAGE());
    SET @NOW = SYSDATETIME();
    EXEC dbo.PR_SCM_SYS_LOG_BATCH @PGM, N'ERROR', 0, @MSG, N'[PR_SSP_STOCK_CREATE_FORCED] MSSQL script', @NOW;
    IF ERROR_NUMBER() IN (229, 230, 262, 916)
        PRINT N'권한 오류. 1-0 확인 뒤 1-0-1 권한 조치를 DBA 계정으로 실행하고 1-2 를 다시 실행';
    THROW;
END CATCH;

-- 복사 결과 (법인별 원본 일자, 복사 일자, 지운 건수, 복사 건수)
SELECT TBL, COMPANY, SRC_DATE, TARGET_DATE, DEL_CNT, INS_CNT
  FROM #STOCK_COPY_LOG
 ORDER BY TBL, COMPANY;
GO

-- 1-3 Plan Master DAILY 생성
--     BATCH_SSP_PLAN_DATE_생성_MSSQL_20261211.sql 의 [C4] 생성 목록 확인 → [E1] 생성 → [E2] 결과 확인 순서로 실행
--     (PR_SCM_MST_PLAN 만 하루씩 부르면 지난 주 월요일 PLAN_ID 가 전일 + 1 로 만들어져 [E1] 로 바꿈)

-- 1-4 생성 로그 확인
SELECT *
  FROM dbo.SCM_SYS_LOG_BATCH WITH (NOLOCK)
 WHERE PROGRAM_NAME IN (N'PR_SSP_STOCK_CREATE_FORCED', N'PR_SCM_MST_PLAN')
   AND EVENT_DATE  >= CAST(GETDATE() AS DATE)
 ORDER BY EVENT_DATE DESC;
GO

-- 1-5 재고 생성 결과 법인별 건수 (Oracle 파일 1단계 '재고 생성 결과 법인별 건수' 와 같은 칼럼. 두 결과를 테이블, 법인 단위로 대조)
SELECT N'SSP_DNM_GMES_STOCK_40' AS TBL, COMPANY_ID AS COMPANY, COUNT(DISTINCT DIVISION_ID) AS DIVISION_CNT, COUNT(*) AS ROW_CNT
  FROM dbo.SSP_DNM_GMES_STOCK_40    WHERE YYYYMMDD    = CONVERT(CHAR(8), GETDATE(), 112) GROUP BY COMPANY_ID
UNION ALL
SELECT N'SSP_DNM_GMES_STOCK_81_82', COMPANY_ID, COUNT(DISTINCT DIVISION_ID), COUNT(*)
  FROM dbo.SSP_DNM_GMES_STOCK_81_82 WHERE YYYYMMDD    = CONVERT(CHAR(8), GETDATE(), 112) GROUP BY COMPANY_ID
UNION ALL
SELECT N'SSP_DNM_OWMS_STOCK(D-1)', ATTRIBUTE5, COUNT(DISTINCT DIVISION_ID), COUNT(*)
  FROM dbo.SSP_DNM_OWMS_STOCK       WHERE CUTOFF_DATE = CONVERT(CHAR(8), DATEADD(DAY, -1, GETDATE()), 112) GROUP BY ATTRIBUTE5
UNION ALL
SELECT N'SSP_DNM_GMES_STOCK_EE', COMPANY_ID, COUNT(DISTINCT DIVISION_ID), COUNT(*)
  FROM dbo.SSP_DNM_GMES_STOCK_EE    WHERE YYYYMMDD    = CONVERT(CHAR(8), GETDATE(), 112) GROUP BY COMPANY_ID
UNION ALL
SELECT N'SSP_DNM_OWMS_STOCK_EE', COMPANY_ID, COUNT(DISTINCT DIVISION_ID), COUNT(*)
  FROM dbo.SSP_DNM_OWMS_STOCK_EE    WHERE YYYYMMDD    = CONVERT(CHAR(8), GETDATE(), 112) GROUP BY COMPANY_ID
UNION ALL
SELECT N'SSP_DNM_IWMS_STOCK_EE', COMPANY_ID, COUNT(DISTINCT DIVISION_ID), COUNT(*)
  FROM dbo.SSP_DNM_IWMS_STOCK_EE    WHERE YYYYMMDD    = CONVERT(CHAR(8), GETDATE(), 112) GROUP BY COMPANY_ID
UNION ALL
SELECT N'SCM_DNM_SCS_STOCK(D-3)', DIVISION_ID, COUNT(DISTINCT DIVISION_ID), COUNT(*)
  FROM dbo.SCM_DNM_SCS_STOCK        WHERE CUTOFF_DATE = CONVERT(CHAR(8), DATEADD(DAY, -3, GETDATE()), 112) GROUP BY DIVISION_ID
UNION ALL
SELECT N'FP SCM_STOCK_H', COMPANY_ID, 0, COUNT(*)
  FROM LGCE_FPDEV_TR.dbo.SCM_STOCK_H WHERE CUTOFF_DATE = CONVERT(DATE, GETDATE()) GROUP BY COMPANY_ID
 ORDER BY 1, 2;
GO

/* 1-9 되돌리기 (재고 생성 전 상태로 돌릴 때만 주석을 풀고 실행. @TODAY 는 1-2 를 실행한 날로 맞춤)
SET XACT_ABORT ON;
BEGIN TRAN;
DECLARE @TODAY CHAR(8) = CONVERT(CHAR(8), GETDATE(), 112);
DECLARE @D1    CHAR(8) = CONVERT(CHAR(8), DATEADD(DAY, -1, CONVERT(DATE, @TODAY, 112)), 112);
DECLARE @D3    CHAR(8) = CONVERT(CHAR(8), DATEADD(DAY, -3, CONVERT(DATE, @TODAY, 112)), 112);
DECLARE @SQL   NVARCHAR(MAX) = N'';
-- 복사한 행 삭제
DELETE FROM dbo.SSP_DNM_GMES_STOCK_40    WHERE YYYYMMDD    = @TODAY AND CREATED_BY = N'STOCK_FORCED';
DELETE FROM dbo.SSP_DNM_GMES_STOCK_81_82 WHERE YYYYMMDD    = @TODAY AND CREATED_BY = N'STOCK_FORCED';
DELETE FROM dbo.SSP_DNM_OWMS_STOCK       WHERE CUTOFF_DATE = @D1    AND CREATED_BY = N'STOCK_FORCED';
DELETE FROM dbo.SSP_DNM_GMES_STOCK_EE    WHERE YYYYMMDD    = @TODAY AND CREATED_BY = N'STOCK_FORCED';
DELETE FROM dbo.SSP_DNM_OWMS_STOCK_EE    WHERE YYYYMMDD    = @TODAY AND CREATED_BY = N'STOCK_FORCED';
DELETE FROM dbo.SSP_DNM_IWMS_STOCK_EE    WHERE YYYYMMDD    = @TODAY AND CREATED_BY = N'STOCK_FORCED';
DELETE FROM dbo.SCM_DNM_SCS_STOCK        WHERE CUTOFF_DATE = @D3    AND CREATED_BY = N'STOCK_FORCED';
DELETE FROM LGCE_FPDEV_TR.dbo.SCM_STOCK_H WHERE CUTOFF_DATE = CONVERT(DATE, @TODAY, 112) AND INSERT_ID = N'STOCK_FORCED';
-- 1-2 가 지운 원래 행 복구 (백업 테이블이 있는 것만)
SELECT @SQL = @SQL + N'INSERT INTO ' + T.DST + N' SELECT * FROM dbo.' + QUOTENAME(T.BAK) + N';'
  FROM (VALUES (N'dbo.SSP_DNM_GMES_STOCK_40',         N'SSP_DNM_GMES_STOCK_40_STK'    + @TODAY)
             , (N'dbo.SSP_DNM_GMES_STOCK_81_82',      N'SSP_DNM_GMES_STOCK_81_82_STK' + @TODAY)
             , (N'dbo.SSP_DNM_OWMS_STOCK',            N'SSP_DNM_OWMS_STOCK_STK'       + @D1)
             , (N'dbo.SSP_DNM_GMES_STOCK_EE',         N'SSP_DNM_GMES_STOCK_EE_STK'    + @TODAY)
             , (N'dbo.SSP_DNM_OWMS_STOCK_EE',         N'SSP_DNM_OWMS_STOCK_EE_STK'    + @TODAY)
             , (N'dbo.SSP_DNM_IWMS_STOCK_EE',         N'SSP_DNM_IWMS_STOCK_EE_STK'    + @TODAY)
             , (N'dbo.SCM_DNM_SCS_STOCK',             N'SCM_DNM_SCS_STOCK_STK'        + @D3)
             , (N'LGCE_FPDEV_TR.dbo.SCM_STOCK_H',     N'SCM_STOCK_H_FP_STK'           + @TODAY)) T (DST, BAK)
 WHERE OBJECT_ID(N'dbo.' + QUOTENAME(T.BAK), N'U') IS NOT NULL;
EXEC sp_executesql @SQL;
-- 룩업 복구
DELETE D FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL D WHERE D.LOOKUP_TYPE = N'IF_STOCK_CHECK';
INSERT INTO dbo.SCM_ADM_LOOKUP_MASTER_DETAIL SELECT * FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_BAK1211;
UPDATE V
   SET V.ATTRIBUTE1 = B.ATTRIBUTE1, V.MODIFY_USER_ID = B.MODIFY_USER_ID, V.MODIFY_DATE = B.MODIFY_DATE
  FROM LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE V
  JOIN dbo.SCM_SYS_LOOKUP_VALUE_FP_BAK1211 B
    ON B.LOOKUP_TYPE_CODE = V.LOOKUP_TYPE_CODE AND B.SEGMENT1 = V.SEGMENT1 AND B.SEGMENT2 = V.SEGMENT2
   AND B.SEGMENT3 = V.SEGMENT3 AND B.SEGMENT4 = V.SEGMENT4 AND B.SEGMENT5 = V.SEGMENT5;
COMMIT TRAN;
-- 확인 뒤 백업 테이블 삭제 (룩업 백업 2개, 재고 백업 <테이블>_STK<복사일자> 8개)
-- DROP TABLE dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_BAK1211;
-- DROP TABLE dbo.SCM_SYS_LOOKUP_VALUE_FP_BAK1211;
*/
