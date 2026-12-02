-- PR_SSP_PLN_SHIP_PLAN_CUTOFF 오류 조치 : Invalid object name 'LGCE_SCMPROD.dbo.XIF_FP_SEND_SEQ' (MSSQL)
-- STEP-1 ~ 3 은 조회, STEP-4 는 SP 변경. STEP-4 는 STEP-1 ~ 2 결과 확인 후 실행

-- [STEP-1] CUTOFF 호출 SP 중 LGCE_SCMPROD 를 쓰는 SP. PR_SSP_PLN_FP_SHIP_TARGET_WA 1행이 예상 결과
SELECT O.name AS PROC_NAME
     , (LEN(S.definition) - LEN(REPLACE(S.definition, 'LGCE_SCMPROD', ''))) / LEN('LGCE_SCMPROD') AS PROD_CNT
     , SUBSTRING(S.definition, CHARINDEX('LGCE_SCMPROD', S.definition) - 40, 120) AS FIRST_TEXT
     , CONVERT(VARCHAR(19), O.modify_date, 120) AS MODIFY_DATE
  FROM sys.sql_modules S
 INNER JOIN sys.objects O
    ON O.object_id = S.object_id
 WHERE O.name IN ( 'PR_SSP_PLN_SHIP_PLAN_CUTOFF', 'PR_SSP_ANL_SHIP_PLAN_CUTOFF', 'PR_SSP_ANL_SHIP_PLAN_CUTOFF_FP_AUTO'
                 , 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_N', 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_N_FP_AUTO', 'PR_SSP_ANL_SHIP_CONFIRM_ROUTE'
                 , 'PR_SSP_PLN_FP_SHIP_TARGET_WA', 'PR_SSP_MAIL_SEND_BATCH_N', 'PR_SSP_MAIL_SEND_SHIP_REQ_DELETE'
                 , 'PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82', 'SCM_ADM_MAIL_SEND', 'SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG'
                 , 'SCM_ADM_SMS_SEND_BATCH', 'PR_SCM_SYS_LOG_BATCH', 'PR_SCP_SYS_LOG_BATCH' )
   AND CHARINDEX('LGCE_SCMPROD', S.definition) > 0
 ORDER BY O.name;

-- [STEP-2] 시퀀스 존재 확인 : SEQ_EXISTS = Y, PROD_DB_EXISTS = N 이 예상 결과
SELECT DB_NAME() AS DB_NAME
     , CASE WHEN OBJECT_ID('dbo.XIF_FP_SEND_SEQ', 'SO') IS NULL THEN 'N' ELSE 'Y' END AS SEQ_EXISTS
     , (SELECT CONVERT(VARCHAR(30), Q.current_value) FROM sys.sequences Q WHERE Q.object_id = OBJECT_ID('dbo.XIF_FP_SEND_SEQ', 'SO')) AS SEQ_CURRENT_VALUE
     , CASE WHEN DB_ID('LGCE_SCMPROD') IS NULL THEN 'N' ELSE 'Y' END AS PROD_DB_EXISTS
     , (SELECT MAX(L.SEGMENT1) FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL L WITH (NOLOCK)
         WHERE L.LOOKUP_TYPE = 'SSP_PLN_FP_SHIP_TARGET_WA' AND L.VALID_YN = 'Y') AS WA_TARGET_COMPANY;

-- [STEP-3] WA FP 전송 SP 가 쓰는 객체 중 찾을 수 없는 것. 0행이 정상
SELECT D.referenced_server_name
     , D.referenced_database_name
     , D.referenced_schema_name
     , D.referenced_entity_name
     , N.base_object_name
  FROM sys.sql_expression_dependencies D
  LEFT OUTER JOIN sys.synonyms N
    ON N.name = D.referenced_entity_name
   AND D.referenced_database_name IS NULL
 WHERE D.referencing_id = OBJECT_ID('dbo.PR_SSP_PLN_FP_SHIP_TARGET_WA')
   AND D.referenced_class = 1
   AND D.referenced_entity_name NOT LIKE '#%'
   AND OBJECT_ID(COALESCE(N.base_object_name
                        , ISNULL(QUOTENAME(D.referenced_database_name) + '.', '') + QUOTENAME(ISNULL(NULLIF(D.referenced_schema_name, ''), 'dbo')) + '.' + QUOTENAME(D.referenced_entity_name))) IS NULL;

-- [STEP-4] 수정 : PR_SSP_PLN_FP_SHIP_TARGET_WA 의 시퀀스 이름에서 LGCE_SCMPROD 를 현재 DB 로 변경
-- 시퀀스가 없거나, 다른 LGCE_SCMPROD 참조가 남거나, CREATE 위치를 못 찾으면 변경하지 않고 메시지만 출력
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
DECLARE @SRC NVARCHAR(MAX) = OBJECT_DEFINITION(OBJECT_ID('dbo.PR_SSP_PLN_FP_SHIP_TARGET_WA'));
DECLARE @POS INT;
DECLARE @NEW NVARCHAR(MAX) = REPLACE(REPLACE(@SRC, N'[LGCE_SCMPROD].[dbo].[XIF_FP_SEND_SEQ]', N'[dbo].[XIF_FP_SEND_SEQ]'), N'LGCE_SCMPROD.dbo.XIF_FP_SEND_SEQ', N'dbo.XIF_FP_SEND_SEQ');
SET @POS = PATINDEX(N'%CREATE[ ' + NCHAR(9) + N']%PROCEDURE%PR_SSP_PLN_FP_SHIP_TARGET_WA]%AS%', @NEW);
IF OBJECT_ID('dbo.XIF_FP_SEND_SEQ', 'SO') IS NULL
    PRINT N'중단 : dbo.XIF_FP_SEND_SEQ 시퀀스 없음';
ELSE IF @SRC IS NULL OR @NEW = @SRC
    PRINT N'중단 : 바꿀 문자열 없음. STEP-1 결과 확인';
ELSE IF CHARINDEX(N'LGCE_SCMPROD', @NEW) > 0
    PRINT N'중단 : 다른 LGCE_SCMPROD 참조가 남음. STEP-1 결과 확인';
ELSE IF @POS = 0
    PRINT N'중단 : CREATE PROCEDURE 위치를 찾지 못함';
ELSE
BEGIN
    SET @NEW = STUFF(@NEW, @POS, 6, N'ALTER');
    EXEC sys.sp_executesql @NEW;
    PRINT N'변경 완료';
END;

-- [STEP-5] 12-01 14:55:42 NB00 확정 6건의 출처 확인
SELECT C.CONFIRM_ID
     , C.PLAN_START_YYYYMMDD
     , C.ELECTRODE_YN
     , C.ELECTRODE_TYPE
     , C.FROM_SITE
     , C.TO_SITE
     , C.ITEM_ID
     , C.YYYYMMDD
     , C.QTY
     , CONVERT(VARCHAR(23), C.CREATION_DATE, 121) AS CREATION_DATE
  FROM dbo.SSP_ANL_SHIP_CONFIRM C WITH (NOLOCK)
 WHERE C.CREATION_DATE >= '2026-12-01'
   AND C.CREATION_DATE <  '2026-12-02'
   AND C.FROM_SITE_COMPANY_ID = 'NB00'
   AND C.CREATED_BY = 'ssp_batch';

SELECT PROGRAM_NAME
     , LOG_TYPE
     , LOG_MESSAGE
     , CONVERT(VARCHAR(23), EVENT_DATE, 121) AS EVENT_DATE
  FROM dbo.SCM_SYS_LOG_BATCH WITH (NOLOCK)
 WHERE EVENT_DATE >= '2026-12-01 14:30:00'
   AND EVENT_DATE <  '2026-12-01 15:20:00'
   AND PROGRAM_NAME LIKE 'PR[_]SSP%'
 ORDER BY EVENT_DATE;
