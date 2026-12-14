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
, (3, DB_NAME(),        N'SSP_DNM_OWMS_STOCK',       N'CUTOFF_DATE', 0, N'ATTRIBUTE5',  N'CREATED_BY', @TODAY)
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
