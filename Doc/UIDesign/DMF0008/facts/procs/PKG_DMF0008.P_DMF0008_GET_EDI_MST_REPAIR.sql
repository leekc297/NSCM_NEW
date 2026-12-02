PROCEDURE P_DMF0008_GET_EDI_MST_REPAIR 
(
	  p_DIVISION_ID        VARCHAR2
	, p_FROM_YYYYMMDD	    VARCHAR2
	, p_TO_YYYYMMDD		VARCHAR2
	, p_Sender_Name		VARCHAR2
	, p_Flag				VARCHAR2
    , p_user_id VARCHAR2
    , p_menu_id VARCHAR2
    , O_RC1  OUT  SYS_REFCURSOR
    , O_RESULT_CURSOR OUT SYS_REFCURSOR
)
/*
 * Program ID   : DMF0008_GET_EDI_MST_REPAIR
 * Description  :
 * Program History
 *===================================================================================================
 *   Date    In Charge      Description
 *===================================================================================================
* 2023.04.05 kdmcc14		[]  ERP, EDI MASTER DATA 정비 SUMMARY
* 2023.09.20 chutoc730		[]  제외 ITEM_ID 적용(DM_DNM_EDI_CALLOFF_ITEM_EXCLUDE)
* 2023.11.30 KJJ			[]  제외 필드 추가 : EXCEPTION_FLAG, EXCEPTION_DATE
* 2024.04.18 HMIN		    [E20240405-001867]_[공급 SCM PI팀] ERP EDI Master화면 '예외 처리' 칼럼 추가 및 조회 로직 개선
* 2024.07.03 JSSBAE			[E20240701-000472]_[공급 SCM PI팀] ERP EDI Master화면 업데이트 범위 개선
* 2024-12-31 dsiol          [PJ2024-50647]자동차사업부 고객 수요 분석 기능 개선 *	
* 2025-01-21 dsiol          [PJ2024-50647]자동차사업부 고객 수요 분석 기능 개선 * 2차배포
 EXEC DMF0008_GET_EDI_MST_REPAIR '81', '20230401', '20230931', 'BMW', '5'
 EXEC DMF0008_GET_EDI_MST_REPAIR '81', '20230401', '20230931', 'AUDI/VW'
 EXEC DMF0008_GET_EDI_MST_REPAIR '81', '20230401', '20230931', 'VOLVO'
 */
/*
 * Program ID   : DMF0008_GET_EDI_MST_REPAIR
 * Description  :
 * Program History
 *===================================================================================================
 *   Date    In Charge      Description
 *===================================================================================================
* 2023.04.05 kdmcc14		[]  ERP, EDI MASTER DATA 정비 SUMMARY
* 2023.09.20 chutoc730		[]  제외 ITEM_ID 적용(DM_DNM_EDI_CALLOFF_ITEM_EXCLUDE)
* 2023.11.30 KJJ			[]  제외 필드 추가 : EXCEPTION_FLAG, EXCEPTION_DATE
* 2024.04.18 HMIN		    [E20240405-001867]_[공급 SCM PI팀] ERP EDI Master화면 '예외 처리' 칼럼 추가 및 조회 로직 개선
* 2024.07.03 JSSBAE			[E20240701-000472]_[공급 SCM PI팀] ERP EDI Master화면 업데이트 범위 개선
* 2024-12-31 dsiol          [PJ2024-50647]자동차사업부 고객 수요 분석 기능 개선 *
* 2025-01-21 dsiol          [PJ2024-50647]자동차사업부 고객 수요 분석 기능 개선 * 2차배포
* 2026-03-15 김준규          [PJ20264226] NextSCM Pilot 설계 및 개발
 DMF0008_GET_EDI_MST_REPAIR('81', '20230401', '20230931', 'BMW', '5');
 DMF0008_GET_EDI_MST_REPAIR('81', '20230401', '20230931', 'AUDI/VW');
 DMF0008_GET_EDI_MST_REPAIR('81', '20230401', '20230931', 'VOLVO');
 */
-- 2026-05-15 전병주 컴파일 오류 수정
----------------------------------------------------------------------------------------------------------------------------------
AS

    v_FROM_YYYYMMDD VARCHAR2(4000 CHAR);
    v_TO_YYYYMMDD VARCHAR2(4000 CHAR);
    v_in_para_data VARCHAR2(4000);
    V_LOG_TYPE    VARCHAR2(20) := NULL;
    N_LOG_COUNT   NUMBER := 0;
    V_LOG_MESSAGE VARCHAR2(4000 CHAR) := NULL;
    V_DESCRIPTION VARCHAR2(4000 CHAR) := NULL;
    D_EVENT_DATE  DATE := SYSDATE;
    V_PROC_INPUT  CLOB := NULL;
    V_SQL_CODE    VARCHAR2(100) := NULL;
    V_SQL_ERRMSG  VARCHAR2(4000 CHAR) := NULL;
    V_BACKTRACE   VARCHAR2(4000 CHAR) := NULL;
    v_program_name VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
BEGIN

    v_in_para_data := JSON_OBJECT(
            'p_DIVISION_ID' VALUE p_DIVISION_ID,
            'p_FROM_YYYYMMDD' VALUE p_FROM_YYYYMMDD,
            'p_TO_YYYYMMDD' VALUE p_TO_YYYYMMDD,
            'p_Sender_Name' VALUE p_Sender_Name,
            'p_Flag' VALUE p_Flag
          );

	/* --2024-12-31 변경
	DECLARE @v_FROM_YYYYMMDD    NVARCHAR(MAX);
	--[E20240701-000472]_[공급 SCM PI팀] ERP EDI Master화면 업데이트 범위 개선
	--오늘 기준 전전월(M-2 월의 1일)부터 현재까지 데이터 조회
	--SET @v_FROM_YYYYMMDD		=	'20230101'
	SET @v_FROM_YYYYMMDD = CONVERT(CHAR(6), DATEADD(MM,-2, GETDATE()), 112) + '01';  
	*/
	--[PJ2024-50647]자동차사업부 고객 수요 분석 기능 개선
	--현재시점으로 과거 52주 구간의 가장 최신인 EDI 데이터를 가져 온다.
	--SET @v_FROM_YYYYMMDD = CONVERT(CHAR(8), DATEADD(WEEK,-52, GETDATE()), 112); -- 현재 요일 기준 52주 구하기
--	v_FROM_YYYYMMDD := TO_CHAR(TRUNC(SYSDATE, 'IW') - 52*7, 'YYYYMMDD'); -- 52주전의 월요일 구하기
	v_FROM_YYYYMMDD := TO_CHAR(TRUNC(SYSDATE + 1, 'IW') - 52*7, 'YYYYMMDD'); -- 52주전의 월요일 구하기 /* 일요일은 다음 날 월요일 기준 = AS-IS DATEDIFF(WEEK) 주 경계 */

	OPEN O_RC1 FOR
    SELECT TF.DIVISION_ID
         , TF.EDI_SENDER_CODE
         , TF.EDI_SENDER_NAME
         , TF.CUST_UNLOADING_POINT
         , TF.CUST_PLANT
         , TF.CUST_ITEM_ID
         , TF.ERP_SHIPTO
         , TF.ERP_SOLDTO
         , TF.ERP_ITEM_ID
         , TF.SCM_SITE_ID
         , TF.STATUS_CODE
         , TF.SSPM_STATUS
         , TF.EDI_INCOTERMS
         , TF.PROJECT_CODE
         , TF.END_CUSTOMER
         , TF.GSCM_SALES_SITE_ID
         , TF.ACTIVE_SS
         , TF.GSCM_SSPM
         , TF.GSCM_SSPM_INCOTERMS
         , TF.ACTIVE_SSPM
         , TF.PROJECT_STATUS
         , TF.PLANT_SITE_STATUS
         , TF."EXCEPTION"
         , TF.EXCEPTION_DATE
         , TF.EXCEPTION_FLAG
         , TF.CNT
         , TF.SALES_PLANT_SITE_STATUS
         , TF.ERP_STATUS
         , TF.INPUT_DATE
         , TF.LAST_UPDATE_DATE
           /* SUMMARY 확인용 */
           -- , TF.ERP_MASTER_DATA
         , TF.GSCM_MASTER_DATA
         , TF.SUCCESS
         , TF.TTT
         , TF.STATUS_CODE_
         , tei.EDIT_YN
      FROM (SELECT A.DIVISION_ID
                 , A.SENDER_CODE EDI_SENDER_CODE
                 , A.SENDER_NAME EDI_SENDER_NAME
                 , A.UNLOADING_POINT CUST_UNLOADING_POINT
                 , A.CUSTOMER_PLANT CUST_PLANT
                 , A.CUST_MATERIAL_CODE CUST_ITEM_ID
                 , A.SHIPTO_CODE ERP_SHIPTO
                 , A.SOLDTO_CODE ERP_SOLDTO
                 , A.ITEM_ID ERP_ITEM_ID
                 , A.SCM_SITE_ID
                 , A.STATUS_CODE
                 , A.SSPM_STATUS
                 , A.EDI_INCOTERMS --, CREATE_DATE
                 , A.PROJECT_CODE
                 , B.END_CUSTOMER
                 , A.SALES_PLANT_SITE_STATUS
                 , A.ERP_STATUS
                 , CASE WHEN A.STATUS_CODE IN ('U', 'E') AND NVL(A.EXCEPTION_FLAG, 'N') != 'Y' THEN 1 ELSE 0 END AS GSCM_MASTER_DATA
                 , CASE WHEN A.STATUS_CODE = 'S' AND NVL(A.EXCEPTION_FLAG, 'N') != 'Y' THEN 1 ELSE 0 END AS SUCCESS
                   -- FROM DUAL;
                   /* SUMMARY 비교용 */
                   --, CASE WHEN A.STATUS_CODE IN ('U', 'E') AND A.ERP_STATUS = 'ING_ERP'  AND ISNULL(A.EXCEPTION_FLAG,'') != 'Y' THEN 1 ELSE 0 END AS ERP_MASTER_DATA
                   -- , CASE WHEN A.STATUS_CODE IN ('U', 'E') AND A.ERP_STATUS = 'ING_GSCM' AND ISNULL(A.EXCEPTION_FLAG,'') != 'Y' THEN 1 ELSE 0 END AS GSCM_MASTER_DATA
                   -- , CASE WHEN A.STATUS_CODE = 'S'			AND A.ERP_STATUS = ''		  AND ISNULL(A.EXCEPTION_fLAG,'') != 'Y' THEN 1 ELSE 0 END AS SUCCESS
                 , CASE WHEN A.STATUS_CODE IN ('U', 'E') AND A.ERP_STATUS = 'E' AND NVL(A.EXCEPTION_FLAG, 'N') != 'Y' THEN 1 ELSE 0 END AS TTT
                   /* -------------*/
                 , CASE WHEN LENGTH(TRIM(A.SCM_SITE_ID)) > 0 THEN A.SCM_SITE_ID ELSE '확인필요' END AS GSCM_SALES_SITE_ID
                 , CASE WHEN A.SALES_SITE_STATUS = 'S' THEN 'Y' ELSE '확인필요' END AS ACTIVE_SS
                 , CASE WHEN A.SSPM_STATUS = 'S' THEN 'Y' ELSE '확인필요' END AS GSCM_SSPM
                 , CASE WHEN A.INCOTERMS_STATUS = 'S' THEN A.EDI_INCOTERMS ELSE '확인필요' END AS GSCM_SSPM_INCOTERMS
                 , CASE WHEN A.SSPM_STATUS = 'S' THEN 'Y' ELSE '확인필요' END AS ACTIVE_SSPM
                   /* , CASE WHEN ISNULL((SELECT VALID_YN FROM SCM_MST_PROJECT_ITEM WITH(NOLOCK) 
								WHERE DIVISION_ID = @p_DIVISION_ID 
								AND PROJECT_CODE  = A.PROJECT_CODE 
								AND ITEM_ID = A.ITEM_ID), 'N') = 'Y' THEN '' ELSE N'확인필요' END AS ACTIVE_SSPM */
                   --, CASE WHEN A.PROJECT_STATUS  = 'S'			 THEN N'' ELSE N'확인필요' END AS PROJECT_STATUS
                   --, CASE WHEN A.SALES_PLANT_SITE_STATUS  = 'S' THEN N'' ELSE N'확인필요' END AS PLANT_SITE_STATUS
                 , CASE WHEN A.PROJECT_STATUS = 'S' THEN A.PROJECT_CODE ELSE '확인필요' END AS PROJECT_STATUS
                 , CASE WHEN A.SALES_PLANT_SITE_STATUS = 'S' THEN A.SALES_PLANT_SITE_ID ELSE '확인필요' END AS PLANT_SITE_STATUS
                 , CASE WHEN A.EXCEPTION_FLAG = 'Y' THEN 1 ELSE 0 END AS "EXCEPTION"
                 , NVL(TO_CHAR(MAX(A.EXCEPTION_DATE), 'YYYYMMDD'), '') EXCEPTION_DATE
                 , A.EXCEPTION_FLAG EXCEPTION_FLAG
                 , COUNT(1) CNT
                 , MAX(CREATE_DATE) INPUT_DATE
                 , TO_CHAR(MAX(A.LAST_UPDATE_DATE), 'YYYYMMDD') LAST_UPDATE_DATE
                 , SUM(CASE WHEN STATUS_CODE IN ('U', 'E') AND NVL(A.EXCEPTION_FLAG, 'N') != 'Y' THEN 1 ELSE 0 END) STATUS_CODE_
                 , SUM(CASE WHEN A.EXCEPTION_FLAG = 'Y' THEN 1 ELSE 0 END) STATUS_CODE_EXCEP
              FROM DM_DNM_EDI_CALLOFF_ITEM A
              LEFT OUTER JOIN SCM_MST_SITE B
                ON A.DIVISION_ID = B.DIVISION_ID
               AND A.SCM_SITE_ID = B.SCM_SITE_ID
               AND B.SITE_TYPE   = 'SALES'
               AND B.VALID_YN    = 'Y'
             WHERE A.CREATE_DATE >= v_FROM_YYYYMMDD
               AND A.DIVISION_ID = p_DIVISION_ID
               AND A.SENDER_NAME = p_Sender_Name
               AND A.ERP_STATUS  = 'S' -- RDD가 이상하게 들어오면 버림
               AND LTRIM(RTRIM(A.YYYYMMDD)) NOT IN ('444444') /* 20240422 추가 YYYYMMDD = '444444' 인 데이터가 들어오고있는데...이 데이터는 날짜형태가 부적합 하기 때문에 사용이 불가 
															따라서 정비 필요 모수에서 제외하는게 적절해 보인다로 내부의견을 전달 드립니다. */
                   /* ----------------------------------------------------------------------------------------------------- */
                   --AND A.SENDER_NAME   <> 'LUCID'
                   --AND A.ERP_STATUS    <> 'E' -- RDD가 이상하게 들어오면 버림
                   --AND A.STATUS_CODE   <> 'X' -- 어디서 업뎃했는지 모르겠는데, 지금 사용불가
                   /* ----------------------------------------------------------------------------------------------------- */
             GROUP BY A.DIVISION_ID
                    , A.SENDER_CODE
                    , A.SENDER_NAME
                    , A.UNLOADING_POINT
                    , A.CUSTOMER_PLANT
                    , A.CUST_MATERIAL_CODE
                    , A.SHIPTO_CODE
                    , A.SOLDTO_CODE
                    , A.ITEM_ID
                    , A.SCM_SITE_ID
                    , A.STATUS_CODE
                    , A.SSPM_STATUS
                    , A.EDI_INCOTERMS
                    , A.PROJECT_CODE
                    , B.END_CUSTOMER
                    , A.SALES_PLANT_SITE_STATUS
                    , A.ERP_STATUS
                    , A.EXCEPTION_FLAG
                    , A.SALES_SITE_STATUS
                    , A.INCOTERMS_STATUS
                    , A.PROJECT_STATUS
                    , A.SALES_PLANT_SITE_ID) TF
     INNER JOIN TABLE(PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(p_user_id, p_menu_id)) tei
        ON tei.UNIT_ID = TF.DIVISION_ID
     WHERE 1 = 1
           /* Flag별 조회조건
		=======================================================
		sFlag(sFlag)  설명                          columnindex
		=======================================================
	    ING_ERP       ERP Master Data  정비필요          		<-- 사용안함 현재는 Column Index 가 3이면 EDI Sender Name 컬럼. (2면 Div)
		ING_GSCM      GSCM Master Data 정비필요         4
		S             정상                              5
		EXCEPTION     예외처리                          6
		=======================================================	*/
       AND CASE WHEN NVL(p_Flag, '0') > '0' THEN (CASE WHEN NVL(p_Flag, '0') = '6' THEN TF.EXCEPTION_FLAG ELSE CASE WHEN TF.STATUS_CODE = 'S' THEN 'S' ELSE 'U' END END) ELSE 'ZZ' END = CASE WHEN p_Flag = '4' THEN 'U'
                                                                                                                                                                                              WHEN p_Flag = '5' THEN 'S'
                                                                                                                                                                                              WHEN p_Flag = '6' THEN 'Y'
                                                                                                                                                                                              ELSE 'ZZ'
                                                                                                                                                                                          END
       AND CASE WHEN p_Flag = '5' /*정상*/ THEN --9999
               (CASE WHEN NVL(TF.STATUS_CODE_EXCEP, 0) > 0 THEN 0 ELSE 1 END) ELSE CASE WHEN p_Flag = '6' THEN TF.STATUS_CODE_EXCEP ELSE TF.STATUS_CODE_ END END > 0
     ORDER BY TF.EDI_SENDER_CODE
            , TF.LAST_UPDATE_DATE;

	/* --2024-12-31 변경
	SELECT TF.DIVISION_ID
	     , TF.EDI_SENDER_CODE
		 , TF.EDI_SENDER_NAME
		 , TF.CUST_UNLOADING_POINT
		 , TF.CUST_PLANT
		 , TF.CUST_ITEM_ID
		 , TF.ERP_SHIPTO
		 , TF.ERP_SOLDTO
		 , TF.ERP_ITEM_ID
		 , TF.SCM_SITE_ID
		 , TF.STATUS_CODE
		 , TF.SSPM_STATUS
		 , TF.EDI_INCOTERMS
		 , TF.PROJECT_CODE
		 , TF.END_CUSTOMER
		 , TF.GSCM_SALES_SITE_ID
		 , TF.ACTIVE_SS
		 , TF.GSCM_SSPM
		 , TF.GSCM_SSPM_INCOTERMS
		 , TF.ACTIVE_SSPM
		 , TF.PROJECT_STATUS
		 , TF.PLANT_SITE_STATUS
		 , TF.EXCEPTION
		 , TF.EXCEPTION_DATE
		 , TF.EXCEPTION_FLAG
		 , TF.CNT
		 , TF.SALES_PLANT_SITE_STATUS		 
		 , TF.ERP_STATUS
		 , TF.INPUT_DATE
		 , TF.LAST_UPDATE_DATE
		  SUMMARY 확인용 
		 , TF.ERP_MASTER_DATA
		 , TF.GSCM_MASTER_DATA
		 , TF.SUCCESS
		 , TF.TTT
		 , TF.STATUS_CODE_
	FROM (
		SELECT A.DIVISION_ID
			, A.SENDER_CODE			AS EDI_SENDER_CODE
			, A.SENDER_NAME			AS EDI_SENDER_NAME
			, A.UNLOADING_POINT     AS CUST_UNLOADING_POINT
			, A.CUSTOMER_PLANT		AS CUST_PLANT
			, A.CUST_MATERIAL_CODE  AS CUST_ITEM_ID
			, A.SHIPTO_CODE			AS ERP_SHIPTO
			, A.SOLDTO_CODE			AS ERP_SOLDTO
			, A.ITEM_ID				AS ERP_ITEM_ID
			, A.SCM_SITE_ID
			, A.STATUS_CODE
			, A.SSPM_STATUS
			, A.EDI_INCOTERMS--, CREATE_DATE
			, A.PROJECT_CODE
			, B.END_CUSTOMER
			, A.SALES_PLANT_SITE_STATUS
			, A.ERP_STATUS	
			 SUMMARY 비교용 
			, CASE WHEN A.STATUS_CODE IN ('U', 'E') AND A.ERP_STATUS = 'ING_ERP'  AND ISNULL(A.EXCEPTION_FLAG,'') != 'Y' THEN 1 ELSE 0 END AS ERP_MASTER_DATA
			, CASE WHEN A.STATUS_CODE IN ('U', 'E') AND A.ERP_STATUS = 'ING_GSCM' AND ISNULL(A.EXCEPTION_FLAG,'') != 'Y' THEN 1 ELSE 0 END AS GSCM_MASTER_DATA
			, CASE WHEN A.STATUS_CODE = 'S'			AND A.ERP_STATUS = ''		  AND ISNULL(A.EXCEPTION_fLAG,'') != 'Y' THEN 1 ELSE 0 END AS SUCCESS
			, CASE WHEN A.STATUS_CODE IN ('U', 'E') AND A.ERP_STATUS = 'E'		  AND ISNULL(A.EXCEPTION_FLAG,'') != 'Y' THEN 1 ELSE 0 END AS TTT
			 -------------
			, CASE WHEN A.SCM_SITE_ID <> ''			THEN A.SCM_SITE_ID		ELSE N'확인필요' END AS GSCM_SALES_SITE_ID
			, CASE WHEN A.SALES_SITE_STATUS = 'S'	THEN N''				ELSE N'확인필요' END AS ACTIVE_SS
			, CASE WHEN A.SSPM_STATUS = 'S'			THEN N''				ELSE N'확인필요' END AS GSCM_SSPM
			, CASE WHEN A.EDI_INCOTERMS <> ''		THEN A.EDI_INCOTERMS	ELSE N'확인필요' END AS GSCM_SSPM_INCOTERMS
		
			, CASE WHEN ISNULL((SELECT VALID_YN FROM SCM_MST_PROJECT_ITEM WITH(NOLOCK) 
								WHERE DIVISION_ID = @p_DIVISION_ID 
								AND PROJECT_CODE  = A.PROJECT_CODE 
								AND ITEM_ID = A.ITEM_ID), 'N') = 'Y' THEN '' ELSE N'확인필요' END AS ACTIVE_SSPM

			, CASE WHEN A.PROJECT_STATUS  = 'S'			 THEN N'' ELSE N'확인필요' END AS PROJECT_STATUS
			, CASE WHEN A.SALES_PLANT_SITE_STATUS  = 'S' THEN N'' ELSE N'확인필요' END AS PLANT_SITE_STATUS

			, CASE WHEN A.EXCEPTION_FLAG = 'Y'  THEN 1 ELSE 0 END		AS EXCEPTION
			, ISNULL(CONVERT(VARCHAR, MAX(A.EXCEPTION_DATE), 112), '')  AS EXCEPTION_DATE
			, ISNULL(EXCEPTION_FLAG,'')	AS EXCEPTION_FLAG
			, COUNT(1) AS CNT			
			, MAX(CREATE_DATE) AS INPUT_DATE
			, CONVERT(VARCHAR(8), MAX(A.LAST_UPDATE_DATE), 112) AS LAST_UPDATE_DATE	
			, SUM(CASE WHEN STATUS_CODE IN ('U','E') AND ISNULL(A.EXCEPTION_FLAG,'') != 'Y'  THEN 1 ELSE 0 END) AS STATUS_CODE_
			, SUM(CASE WHEN ISNULL(A.EXCEPTION_FLAG,'') = 'Y'  THEN 1 ELSE 0 END) AS STATUS_CODE_EXCEP
		FROM DM_DNM_EDI_CALLOFF_ITEM A WITH(NOLOCK) 
		LEFT OUTER JOIN SCM_MST_SITE B WITH(NOLOCK)
					ON A.DIVISION_ID      = B.DIVISION_ID
						AND A.SCM_SITE_ID = B.SCM_SITE_ID
						AND B.SITE_TYPE	 = 'SALES'
						AND B.VALID_YN   = 'Y'					
		WHERE A.CREATE_DATE >= @v_FROM_YYYYMMDD
		AND A.DIVISION_ID    = @p_DIVISION_ID
		AND A.SENDER_NAME    = @p_Sender_Name	
		AND A.SENDER_NAME   <> 'LUCID'		
		 ----------------------------------------------------------------------------------------------------- 
		AND A.ERP_STATUS    <> 'E' -- RDD가 이상하게 들어오면 버림
		AND A.STATUS_CODE   <> 'X' -- 어디서 업뎃했는지 모르겠는데, 지금 사용불가
		AND LTRIM(RTRIM(A.YYYYMMDD)) NOT IN ('444444')    20240422 추가 YYYYMMDD = '444444' 인 데이터가 들어오고있는데...이 데이터는 날짜형태가 부적합 하기 때문에 사용이 불가 
															따라서 정비 필요 모수에서 제외하는게 적절해 보인다로 내부의견을 전달 드립니다. 
	     ----------------------------------------------------------------------------------------------------- 
		GROUP BY A.DIVISION_ID, A.SENDER_CODE, A.SENDER_NAME, A.UNLOADING_POINT, A.CUSTOMER_PLANT, A.CUST_MATERIAL_CODE
				, A.SHIPTO_CODE, A.SOLDTO_CODE, A.ITEM_ID, A.SCM_SITE_ID, A.STATUS_CODE, A.SSPM_STATUS, A.EDI_INCOTERMS
				, A.PROJECT_CODE, B.END_CUSTOMER, A.SALES_PLANT_SITE_STATUS, A.ERP_STATUS , EXCEPTION_FLAG
				, A.SALES_SITE_STATUS
				, A.PROJECT_STATUS
		
	) TF
	WHERE 1=1
	 Flag별 조회조건 
		=======================================================
		sFlag(sFlag)  설명                          columnindex
		=======================================================
		ING_ERP       ERP Master Data  정비필요         4
		ING_GSCM      GSCM Master Data 정비필요         5
		EXCEPTION     예외처리                          7
		S             정상                              6
		=======================================================	
	AND CASE WHEN ISNULL(@p_Flag, 0) > 0 THEN (CASE WHEN ISNULL(@p_Flag, 0) = '7' THEN TF.EXCEPTION_FLAG ELSE TF.ERP_STATUS END) ELSE 'ZZ' END
	  = CASE WHEN @p_Flag = '4' THEN 'ING_ERP'
			 WHEN @p_Flag = '5' THEN 'ING_GSCM'
			 WHEN @p_Flag = '6' THEN ''
			 WHEN @p_Flag = '7' THEN 'Y'
		ELSE 'ZZ' END	
	AND CASE WHEN @p_Flag    = '6' 정상	         
			 THEN  --9999
				  (CASE WHEN ISNULL(TF.STATUS_CODE_EXCEP , 0) > 0 THEN 0 ELSE 1 END)
	         ELSE CASE WHEN @p_Flag = '7' 
			           THEN TF. STATUS_CODE_EXCEP 
			      ELSE TF.STATUS_CODE_ END 
		END > 0	
	ORDER BY TF.EDI_SENDER_CODE , TF.LAST_UPDATE_DATE
	*/

	/* 기존
		SELECT	A.DIVISION_ID
		         , A.SENDER_CODE AS EDI_SENDER_CODE
				 , A.SENDER_NAME AS EDI_SENDER_NAME
				 , A.UNLOADING_POINT AS CUST_UNLOADING_POINT
				 , A.CUSTOMER_PLANT AS CUST_PLANT
				 , A.CUST_MATERIAL_CODE AS CUST_ITEM_ID
				 , A.SOLDTO_CODE AS ERP_SOLDTO
				 , A.SHIPTO_CODE AS ERP_SHIPTO
				 , A.ITEM_ID AS ERP_ITEM_ID
				 , CASE WHEN A.SCM_SITE_ID <> '' THEN A.SCM_SITE_ID ELSE N'확인필요' END AS GSCM_SALES_SITE_ID
				 , CASE WHEN A.SALES_SITE_STATUS = 'S' THEN N'' ELSE N'확인필요' END AS ACTIVE_SS				 
				 , CASE WHEN A.SSPM_STATUS = 'S' THEN N'' ELSE N'확인필요' END AS GSCM_SSPM
				 , CASE WHEN A.EDI_INCOTERMS <> '' THEN A.EDI_INCOTERMS ELSE N'확인필요' END AS GSCM_SSPM_INCOTERMS
				 , CASE WHEN ISNULL((SELECT VALID_YN FROM SCM_MST_PROJECT_ITEM WITH(NOLOCK) 
									 WHERE DIVISION_ID = @p_DIVISION_ID AND PROJECT_CODE = A.PROJECT_CODE AND ITEM_ID = A.ITEM_ID), 'N') = 'Y' THEN '' ELSE N'확인필요' END AS ACTIVE_SSPM
				 , CASE WHEN A.PROJECT_STATUS  = 'S' THEN N'' ELSE N'확인필요' END AS PROJECT_STATUS
				 , CASE WHEN A.SALES_PLANT_SITE_STATUS  = 'S' THEN N'' ELSE N'확인필요' END AS PLANT_SITE_STATUS
				 , A.SALES_PLANT_SITE_STATUS
				 , MAX(A.CREATE_DATE) AS INPUT_DATE
				 , A.PROJECT_CODE
				 , B.END_CUSTOMER
				 , A.ERP_STATUS
				 , COUNT(*) CNT
				 , ( 
						SELECT TOP 1 EXCEPTION_FLAG FROM DM_DNM_EDI_CALLOFF_ITEM WITH(NOLOCK)
						WHERE DIVISION_ID = A.DIVISION_ID
						AND SENDER_CODE = A.SENDER_CODE
						AND UNLOADING_POINT = A.UNLOADING_POINT
						AND CUST_MATERIAL_CODE = A.CUST_MATERIAL_CODE
					) EXCEPTION_FLAG
				 , ( 
						SELECT TOP 1 ISNULL(CONVERT(VARCHAR, A.EXCEPTION_DATE, 112), '') FROM DM_DNM_EDI_CALLOFF_ITEM WITH(NOLOCK)
						WHERE DIVISION_ID = A.DIVISION_ID
						AND SENDER_CODE = A.SENDER_CODE
						AND UNLOADING_POINT = A.UNLOADING_POINT
						AND CUST_MATERIAL_CODE = A.CUST_MATERIAL_CODE
					) EXCEPTION_DATE
									 

				 , ISNULL(MAX(A.EXCEPTION_FLAG), '') EXCEPTION_FLAG
				 , ISNULL(CONVERT(VARCHAR, MAX(A.EXCEPTION_DATE), 112), '') EXCEPTION_DATE				 
				 , CONVERT(VARCHAR(8), MAX(A.LAST_UPDATE_DATE), 112) AS LAST_UPDATE_DATE

		FROM DM_DNM_EDI_CALLOFF_ITEM A WITH(NOLOCK)
		LEFT OUTER JOIN SCM_MST_SITE B WITH(NOLOCK)
		ON A.DIVISION_ID = B.DIVISION_ID
		AND A.SCM_SITE_ID = B.SCM_SITE_ID
		AND B.SITE_TYPE	 = 'SALES'		
		WHERE A.DIVISION_ID = @p_DIVISION_ID		
		AND A.CREATE_DATE >= @v_FROM_YYYYMMDD
		AND A.STATUS_CODE IN ('U', 'E')
		AND A.SENDER_NAME = @p_Sender_Name
		************ 2023.09.20	   chutoc730
		2023.09.20	   chutoc730 ****************
		AND RTRIM(LTRIM(A.ITEM_ID)) NOT IN (
			SELECT RTRIM(LTRIM(SEGMENT2)) AS ITEM_ID 
			FROM SCM_ADM_LOOKUP_MASTER_DETAIL WITH(NOLOCK)
			WHERE VALID_YN		= 'Y'
			AND LOOKUP_TYPE = 'DM_DNM_EDI_CALLOFF_ITEM_EXCLUDE'
			AND SEGMENT1 = @p_DIVISION_ID
		)
		AND RTRIM(LTRIM(A.CUST_MATERIAL_CODE)) NOT IN (
			SELECT RTRIM(LTRIM(SEGMENT2)) AS ITEM_ID 
			FROM SCM_ADM_LOOKUP_MASTER_DETAIL WITH(NOLOCK)
			WHERE VALID_YN		= 'Y'
			AND LOOKUP_TYPE = 'DM_DNM_EDI_CALLOFF_ITEM_EXCLUDE'
			AND SEGMENT1 = @p_DIVISION_ID
		)
		GROUP BY A.DIVISION_ID, A.SENDER_CODE, A.SENDER_NAME, A.UNLOADING_POINT, A.CUSTOMER_PLANT, A.CUST_MATERIAL_CODE
					  , A.SHIPTO_CODE, A.SOLDTO_CODE, A.ITEM_ID, A.SCM_SITE_ID, A.SSPM_STATUS, A.EDI_INCOTERMS, A.PROJECT_CODE
					  , B.END_CUSTOMER, A.SALES_SITE_STATUS, A.PROJECT_STATUS, A.SALES_PLANT_SITE_STATUS, A.ERP_STATUS
		ORDER BY SENDER_CODE, LAST_UPDATE_DATE
	*/

    OPEN O_RESULT_CURSOR FOR
    SELECT '1' AS RESULT_CODE
         , CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS RESULT_MSG
         , 'SUCCESS' AS ERR_EVENT
      FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        V_LOG_TYPE   := 'ERROR';
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_BACKTRACE  := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT,
                            V_LOG_TYPE,
                            N_LOG_COUNT,
                            V_LOG_MESSAGE,
                            V_DESCRIPTION,
                            D_EVENT_DATE,
                            V_PROC_INPUT,
                            V_SQL_CODE,
                            V_SQL_ERRMSG,
                            V_BACKTRACE
                            );
    RAISE_APPLICATION_ERROR(-20001,
        '[' || $$PLSQL_UNIT || '] SQLCODE=' || SQLCODE ||
        ' / SQLERRM=' || SQLERRM ||
        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
        ' / PARAMS=' || v_in_para_data
    );
END P_DMF0008_GET_EDI_MST_REPAIR;