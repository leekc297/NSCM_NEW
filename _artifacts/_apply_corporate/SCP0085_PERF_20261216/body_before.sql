PACKAGE BODY PKG_SCP0085
IS
    /*
     * Program ID   : PKG_SCP0085
     * Description  : SCP0085 Ending Inventory 화면 - 기말재고 월별 / 일별 조회
     * Program History
     *===================================================================================================
     *   Date       In Charge      Description
     *===================================================================================================
     * 2026.09.25   ZIONEX         [PJ202650304] MSSQL -> Oracle 전환
     *
     */

    C_PROGRAM_NAME      CONSTANT VARCHAR2(150 CHAR) := 'SCP0085_GET_ENDING_INVENTORY';

    PROCEDURE P_OPEN_SUCCESS
    (
        O_RESULT_CURSOR     OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE
                 , 'SUCCESS' AS MSG
              FROM DUAL;
    END P_OPEN_SUCCESS;

    PROCEDURE P_OPEN_ERROR
    (
        P_MESSAGE           IN  VARCHAR2,
        O_RESULT_CURSOR     OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE
                 , P_MESSAGE AS MSG
              FROM DUAL;
    END P_OPEN_ERROR;

    PROCEDURE P_WRITE_ERROR_LOG
    (
        P_PROGRAM_NAME      IN  VARCHAR2,
        P_MESSAGE           IN  VARCHAR2
    )
    IS
        PRAGMA AUTONOMOUS_TRANSACTION;
    BEGIN
        INSERT
          INTO SCM_SYS_LOG_BATCH
             ( PROGRAM_NAME
             , LOG_TYPE
             , LOG_COUNT
             , LOG_MESSAGE
             , DESCRIPTION
             , EVENT_DATE
             , CREATION_DATE
             , CREATED_BY
             , LAST_UPDATE_DATE
             , LAST_UPDATED_BY)
        VALUES
             ( P_PROGRAM_NAME
             , 'ERROR'
             , NULL
             , SUBSTR(P_MESSAGE, 1, 1000)
             , NULL
             , SYSDATE
             , SYSDATE
             , P_PROGRAM_NAME
             , SYSDATE
             , P_PROGRAM_NAME);

        COMMIT;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
    END P_WRITE_ERROR_LOG;

    PROCEDURE P_LOAD_COMMON
    (
        P_SITE_VALID_YN     IN  VARCHAR2
      , P_YYYYMM            IN  VARCHAR2 DEFAULT NULL
      , P_YYYYMMDD          IN  VARCHAR2 DEFAULT NULL
    )
    IS
    BEGIN
        DELETE
          FROM GT_SCP0085_CELL_CF;
        DELETE
          FROM GT_SCP0085_CF_BOM;
        DELETE
          FROM GT_SCP0085_SI;
        DELETE
          FROM GT_SCP0085_SITE;

        /* 셀 환산계수 — 품목 하나에 한 줄 (20220428 GPLM IF 환산계수) */
        --DECLARE @p_yyyymm				NVARCHAR(6)		= N'202311';
        --DECLARE @p_division_id			NVARCHAR(100)	= N'';
        --DECLARE @p_plant_id				NVARCHAR(500)	= N'';
        --DECLARE @p_item_type			NVARCHAR(500)	= N'';
        --DECLARE @p_item_id				NVARCHAR(MAX)	= N'';
        --DECLARE @debug_mode				NVARCHAR(1)		= N'F';
        INSERT
          INTO GT_SCP0085_CELL_CF
             ( TARGET_CELL
             , ITEM_ID
             , CELL_CF
             , RANK_NO)
        SELECT IA.TARGET_CELL
             , IA.ITEM_ID
             , IA.CELL_CF
             , IA.RANK_NO
          FROM (SELECT TARGET_CELL
                     , ITEM_ID
                     , CELL_CF /* 20221208 Null 사용 */
                       --, ISNULL(CELL_CF, '1.000000') AS CELL_CF -- 20221028 Default 값은 1 
                     , ROW_NUMBER() OVER (PARTITION BY ITEM_ID ORDER BY BOM_MODIFY_DATE DESC, ATTRIBUTE5 DESC) AS RANK_NO
                  FROM SCP_MST_ITEM_CELL_CF
                 WHERE ITEM_ID IN (SELECT CASE XB.SEQ_NO
                                               WHEN 1 THEN XA.ITEM_ID
                                               WHEN 2 THEN SUBSTR(XA.ITEM_ID, 1, LENGTH(XA.ITEM_ID) - 2)
                                               ELSE SUBSTR(XA.ITEM_ID, 1, LENGTH(XA.ITEM_ID) - 3)
                                           END
                                     FROM SCP_ANL_MONTH_END_STOCK_R XA
                                        , (SELECT 1 AS SEQ_NO
                                             FROM DUAL
                                            UNION ALL
                                           SELECT 2
                                             FROM DUAL
                                            UNION ALL
                                           SELECT 3
                                             FROM DUAL) XB
                                    WHERE XA.YYYYMM = P_YYYYMM
                                    UNION ALL
                                   SELECT XC.ITEM_ID
                                     FROM SCP_ANL_MONTH_END_STOCK_R_D XC
                                    WHERE XC.CUTOFF_DATE = P_YYYYMMDD)) IA
         WHERE IA.RANK_NO = 1;

        --CREATE INDEX IDX_W_CELL_CF1 ON #W_CELL_CF (CELL_CF,ITEM_ID,TARGET_CELL);
        --#####################################################################################
        -- W_CELL_CF_BOM
        --#####################################################################################	
        --CREATE INDEX IDX_W_CELL_CF2 ON #W_CELL_CF (ITEM_ID);
        INSERT
          INTO GT_SCP0085_CF_BOM
             ( COMPANY_ID
             , DIVISION_ID
             , SITE_ID
             , MODEL_ID
             , PLANT_ID
             , CHILD_ITEM_ID
             , ITEM_TYPE
             , ACCUMULATED_CHILD_QTY
             , CHILD_QTY
             , CELL_CF_BOM)
        SELECT IA.COMPANY_ID
             , MAX(IA.DIVISION_ID) AS DIVISION_ID
             , IA.SITE_ID
             , IA.MODEL_ID
             , IA.PLANT_ID
             , IA.CHILD_ITEM_ID
             , MAX(IA.ITEM_TYPE) AS ITEM_TYPE
             , SUM(IA.ACCUMULATED_CHILD_QTY) AS ACCUMULATED_CHILD_QTY
             , MAX(IA.CHILD_QTY) AS CHILD_QTY
             , ROUND(CAST(1 AS BINARY_DOUBLE) / CAST(SUM(IA.ACCUMULATED_CHILD_QTY) AS BINARY_DOUBLE), 6) AS CELL_CF_BOM
          FROM (SELECT A.COMPANY_ID
                     , A.DIVISION_ID
                     , A.SITE_ID
                     , A.MODEL_ID
                     , A.PLANT_ID
                     , A.CHILD_ITEM_ID
                     , B.ITEM_TYPE
                     , A.ACCUMULATED_CHILD_QTY
                     , A.CHILD_QTY
                  FROM SCM_MODEL_COMP_TEMP_SN A
                     , SCM_ITEM_M_SN B
                     , SCM_MST_ITEM_CLASS_SN C
                     , (SELECT /*+ NO_MERGE */
                               SA.ITEM_ID
                             , SA.TARGET_CELL
                          FROM SCP_MST_ITEM_CELL_CF SA
                         WHERE SA.ITEM_ID IN (SELECT XA.ITEM_ID
                                                FROM SCP_ANL_MONTH_END_STOCK_R XA
                                               WHERE XA.YYYYMM = P_YYYYMM
                                               UNION ALL
                                              SELECT XB.ITEM_ID
                                                FROM SCP_ANL_MONTH_END_STOCK_R_D XB
                                               WHERE XB.CUTOFF_DATE = P_YYYYMMDD)
                           AND SA.CELL_CF IS NULL) IB
                 WHERE A.CHILD_COMPANY_ID  = B.COMPANY_ID
                   AND A.CHILD_DIVISION_ID = B.DIVISION_ID
                   AND A.CHILD_SITE_ID     = B.SITE_ID
                   AND A.CHILD_ITEM_ID     = B.ITEM_ID
                   AND B.ITEM_CLASS        = C.CLASS_ID
                   AND IB.ITEM_ID          = A.CHILD_ITEM_ID
                   AND IB.TARGET_CELL      = A.MODEL_ID
                   AND C.USE_FLAG          = 'Y'
                   AND NVL(B.ITEM_TYPE, 'H') IN ('P', 'Q', 'H')
                   AND A.ALT_PRIORITY = 'Y'
                       --AND    CT.child_ITEM_ID = 'ANPCA1747B'
                       --and    CT.model_id = 'ACEN4065I-A1R001'
                       --and    CT.plant_id = 'G451'
                   ) IA
         GROUP BY IA.COMPANY_ID
                , IA.SITE_ID
                , IA.MODEL_ID
                , IA.PLANT_ID
                , IA.CHILD_ITEM_ID;

        --CREATE INDEX IDX_W_CELL_CF_BOM ON #W_CELL_CF_BOM (CHILD_ITEM_ID  ,plant_id, MODEL_ID);
        --#####################################################################################
        --#####################################################################################	
        INSERT
          INTO GT_SCP0085_SI
             ( ITEM_ID
             , ITEM_TYPE
             , PROCESS_GROUP
             , PROCESS_DETAIL
             , LEVEL_1_NAME
             , LEVEL_2_NAME
             , LEVEL_3_NAME
             , LEVEL_4_NAME)
        SELECT IA.ITEM_ID
             , IA.ITEM_TYPE
             , IA.PROCESS_GROUP
             , IA.PROCESS_DETAIL
             , IA.LEVEL_1_NAME
             , IA.LEVEL_2_NAME
             , IA.LEVEL_3_NAME
             , IA.LEVEL_4_NAME
          FROM (SELECT DISTINCT IB.ITEM_ID
                     , B.ITEM_TYPE
                     , B.PROCESS_GROUP
                     , B.PROCESS_DETAIL
                     , B.LEVEL_1_NAME
                     , B.LEVEL_2_NAME
                     , B.LEVEL_3_NAME
                     , B.LEVEL_4_NAME
                     , ROW_NUMBER() OVER (PARTITION BY IB.ITEM_ID ORDER BY IB.ITEM_CLASS DESC) AS RANK_NO
                  FROM (SELECT DISTINCT ITEM_ID
                             , ITEM_CLASS
                             , ROW_NUMBER() OVER (PARTITION BY ITEM_ID ORDER BY ITEM_CLASS DESC) AS RANK_NO
                          FROM SCM_MST_ITEM_SN
                         WHERE ITEM_ID IN (SELECT XA.ITEM_ID
                                             FROM SCP_ANL_MONTH_END_STOCK_R XA
                                            WHERE XA.YYYYMM = P_YYYYMM
                                            UNION ALL
                                           SELECT XB.ITEM_ID
                                             FROM SCP_ANL_MONTH_END_STOCK_R_D XB
                                            WHERE XB.CUTOFF_DATE = P_YYYYMMDD
                                            UNION ALL
                                           SELECT XC.ITEM_ID_PROD
                                             FROM SCP_MST_CELL_PROD_ASSY_MAP XC
                                            WHERE XC.DIVISION_ID IN ('40', '82'))) IB
                     , SCM_MST_ITEM_CLASS_M B
                 WHERE B.CLASS_ID = IB.ITEM_CLASS) IA
         WHERE IA.RANK_NO = 1;

        --#####################################################################################
        -- #TMP_LAST
        --#####################################################################################	
        -----------------------------------------------------------------------------------------------------
        -- DAILY] 당월 일별 데이터 조회 
        -----------------------------------------------------------------------------------------------------
        -- 20220428 GPLM IF 환산계수
        --AND VALID_YN = 'Y'
        INSERT
          INTO GT_SCP0085_SITE
             ( PLANT_ID
             , PLANT_NAME)
        SELECT DISTINCT PLANT_ID
             , PLANT_NAME
          FROM SCM_PLANT_M_SN
         UNION
        SELECT SEGMENT1 AS PLANT_ID
             , SEGMENT2 AS PLANT_NAME
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL
         WHERE LOOKUP_TYPE = 'INVENTORY_SITE'
           AND (P_SITE_VALID_YN IS NULL OR VALID_YN = P_SITE_VALID_YN);
    END P_LOAD_COMMON;

    PROCEDURE P_SCP0085_GET_ENDING_INVENTORY
    (
        --CREATE PROCEDURE [dbo].[SCP0085_GET_ENDING_INVENTORY]
        P_YYYYMM            IN  VARCHAR2
      , P_DIVISION_ID       IN  CLOB
      , P_PLANT_ID          IN  CLOB
      , P_ITEM_TYPE         IN  CLOB
      , P_ITEM_ID           IN  CLOB
      , P_PROFIT_CENTER     IN  CLOB
      , P_DEBUG_MODE        IN  VARCHAR2
      , O_RC1               OUT SYS_REFCURSOR
      , O_RESULT_CURSOR     OUT SYS_REFCURSOR
    )
    IS
        /*
 * Program ID   : SCP0085_GET_ENDING_INVENTORY
 * Description  : 기말재고 REPORT
 * Program History
 *===================================================================================================
 * Date         In Charge		Description
 *===================================================================================================
 * 2022/03/07   khj79			          Initial Release - Digital SCM 3 Level 가속화를 위한 개선
 * 2022/03/29   khj79			          Valuation class가 3020, 3030, 3040 인 경우 Item Type, Process Group, Material Group 컬럼을 일괄로 "저장품" 으로 표시
 * 2022/08/17   vadabi3			          항목추가 (=가용재고, 보류재고, In-Transit)
 * 2022/09/14   vadabi3			          당월 매일 재고 조회 기능 요청 => Monthly / Daily 구분 처리 필요 
                                          별도 SP 생성 시 추후 관리 불편, 하나로 통합 사용
 * 2022/09/16   vadabi3			          SCP0085_GET_ENDING_INVENTORY_DAILY : DQ 별도 생성, 수정 시 같이 관리 필요
 * 2022/10/04   vadabi3			          CELL_TYPE_GR 추가
 * 2022/10/04   vadabi3			          GPLM Cell Conversion Factor 적용 개선 (-K, -A)
 * 2022/10/12   vadabi3			          CELL_CONVER_QUANTITY 적용 개선 (-K, -A)
 * 2022/10/21   vadabi3			          INVENTORY_SITE 적용
 * 2022/10/24   vadabi3                   [Cell Convert Factor / Cell Convert Quantity] UI = 소수점 2자리, Excel = 소수점 전채 표시
 * 2022/10/28   vadabi3                   CELL_CONVER_FACTOR Default 값 = 1
 * 2022/12/08   vadabi3                   CELL_CF 정책 변경 (BOM > CELL_CF 적용)
                                          (BOM = LGCE_FP_TR.dbo.          SCM_MODEL_COMP_TEMP 참조)
 * 2022/12/15   vadabi3                   CELL_CONVER_FACTOR Default 값 = 1 => Null 인 경우 Null 표시
 * 2023/02/01   vadabi3                   재고월령별 추가 작업 (1-13 Month)
 * 2023/03/30   vadabi3                   CELL GROUP / PACK GROUP 매칭 개선
 * 2023/04/26   vadabi3                   [Long Term Stock] 단위 동기화
 * 2023/04/26   vadabi3                   전극 반제품) CELL GROUP / PACK GROUP 매칭 개선
 * 2023/05/09   vadabi3                   현지화 표시
 * 2023/06/09   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - FP Table -> SN 으로 변경
 * 2023/07/03   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 활성화 코드) CA 모델은 CP 모델의 Process Detail 적용
 * 2023/07/12   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 속도 개선
 * 2023/07/13   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - Model - 멀티 조히 적용
 * 2023/07/27   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 활성화 코드) SCP_MST_CELL_PROD_ASSY_MAP Valid YN 개선
 * 2023/08/07   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 활성화 코드) SCP_MST_CELL_PROD_ASSY_MAP 매핑 개선
 * 2023/11/08   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - ITEM_TYPE_CODE
 * 2023/11/23   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - GPLM CELL MODEL Match 개선
 * 2023/12/05   vadabi3			          PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 속도 개선
 * 2024-01-08   chaan                     PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - UI성능개선 - 조회조건 속도 개선
 * 2025-03-04   mrchois                   PJ20249548R  LGES SCP역량 강화를 위한 기준정보PSI엔진 기능개선 - ATTRIBUTE6정보(VALUATION TYPE) UI 내 표기 (E20250214-001628)
 * 2025-10-14	YMH						  [CSR:E20251014-000599] 0.000099 -> 9.9E-05 로 표시되어 발생한 컨버팅 오류 수정.
 * 2025-12-17	YMH						  [CSR:E20251114-001566] ENDING INVENTORY UI 내 ERP DIV 추가 요청건
 * 2026-02-02	YMH						  [CSR:E20260112-000418] ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
 -----------------------------------------------------------------------------------------------------
 *  컬럼 정보 로직 변경 시 아래는 동일하게 처리 필요함
 * SCP_ANL_ENDING_INVENTORY_V / SCP_ANL_ENDING_INVENTORY_D_V / SCP0085_GET_ENDING_INVENTORY_DAILY / SCP0085_GET_ENDING_INVENTORY
 -----------------------------------------------------------------------------------------------------
 EXEC SCP0085_GET_ENDING_INVENTORY
   @p_yyyymm='202311'
 , @p_division_id=''
 , @p_plant_id=''
 , @p_item_type=''
 , @p_item_id=''
 , @debug_mode='F'

--SELECT * FROM SCP_ANL_MONTH_END_STOCK_R WHERE YYYYMM = '202310' and division_id = '40' and plant_id = 'A010' 
 */
        -- [SCP0085_GET_ENDING_INVENTORY] '202509','82','','','','t'
        V_YYYYMM            VARCHAR2(6 CHAR)     := SUBSTR(TRIM(P_YYYYMM), 1, 6);
        V_DIVISION_ID       VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_DIVISION_ID, 1, 32767));
        V_PLANT_ID          VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_PLANT_ID, 1, 32767));
        V_ITEM_TYPE         VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_ITEM_TYPE, 1, 32767));
        V_ITEM_ID           VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_ITEM_ID, 1, 32767));
        V_PROFIT_CENTER     VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_PROFIT_CENTER, 1, 32767));
        V_YYYYMM_DISP       VARCHAR2(24 CHAR);
    BEGIN
        IF V_DIVISION_ID IN ('81,40,82,81_GM', '81,40,82') THEN
            V_DIVISION_ID := NULL;
        END IF;

        V_YYYYMM_DISP := '‘' || SUBSTR(V_YYYYMM, 3, 2) || '.' || SUBSTR(V_YYYYMM, -2);

        P_LOAD_COMMON('Y', V_YYYYMM, NULL);

        DELETE
          FROM GT_SCP0085_ASSY_MAP;

        --DROP INDEX IDX_W_CELL_CF_BOM ON #W_CELL_CF_BOM;
        --#####################################################################################
        -- #TMP_ITEM_CLASS
        --#####################################################################################
        --select DISTINCT 
        --	   ITEM_ID
        --	 , ITEM_CLASS 
        --	 , ROW_NUMBER() OVER (PARTITION BY A.ITEM_ID ORDER BY A.ITEM_CLASS DESC) AS RankNo
        -- INTO #TMP_ITEM_CLASS
        -- from SCM_MST_ITEM_SN A
        --#####################################################################################
        -- W_CELL_CF 20220428 GPLM IF 환산계수
        --#####################################################################################
        INSERT
          INTO GT_SCP0085_ASSY_MAP
             ( DIVISION_ID
             , PLANT_ID
             , ITEM_ID_PROD
             , ITEM_ID_ASSY
             , CELL_TYPE
             , PROCESS_GROUP
             , PROCESS_DETAIL
             , RANK_NO)
        SELECT A.DIVISION_ID
             , A.PLANT_ID
             , A.ITEM_ID_PROD
             , A.ITEM_ID_ASSY
             , A.CELL_TYPE
             , B.PROCESS_GROUP
             , B.PROCESS_DETAIL
             , RANK() OVER (PARTITION BY A.DIVISION_ID, A.PLANT_ID, A.ITEM_ID_ASSY ORDER BY A.ITEM_ID_PROD DESC) AS RANK_NO
          FROM SCP_MST_CELL_PROD_ASSY_MAP A
             , GT_SCP0085_SI B
         WHERE B.ITEM_ID(+) = A.ITEM_ID_PROD
           AND A.DIVISION_ID IN ('40', '82');

        OPEN O_RC1 FOR
            --and VALID_YN = 'Y'
            SELECT SA.YYYYMM
                 , SA.DIVISION_ID
                 , SA.COMPANY_ID
                 , SA.PLANT_ID
                 , SA.PLANT_NAME
                 , SA.ITEM_ID
                 , SA.ITEM_DESCRIPTION
                 , SA.ITEM_UOM
                 , SA.STORAGE_LOCATION
                 , SA.STORAGE_DESC
                 , SA.UNRESTRICTED_QTY
                 , SA.BLOCKED_STOCK
                 , SA.IN_TRANSIT
                 , SA.QUANTITY
                 , SA.AMOUNT
                 , SA.CURRENCY
                 , SA.AMOUNT_KRW
                 , SA.UNIT_PRICE
                 , SA.UNIT_PRICE_KRW
                 , SA.QUANTITY_XLS
                 , SA.AMOUNT_XLS
                 , SA.CURRENCY_XLS
                 , SA.AMOUNT_KRW_XLS
                 , SA.UNIT_PRICE_XLS
                 , SA.UNIT_PRICE_KRW_XLS
                 , SA.VALUATION_CLASS
                 , SA.PURCHASE_PO
                 , SA.SUPPLIER_CODE
                 , SA.SUPPLIER_NAME
                 , SA.ITEM_TYPE
                 , SA.ITEM_TYPE_CODE
                 , SA.PROCESS_GROUP
                 , SA.MATERIAL_GROUP
                 , SA.VALUATION_TYPE
                 , SA.PROCESS_GROUP_ORG
                 , SA.MATERIAL_GROUP_ORG
                 , SA.CELL_TYPE
                 , SA.CP_MODEL
                 , SA.CP_PROCESS_GROUP
                 , SA.CP_MATERIAL_GROUP
                 , SA.FORECAST_INFO_CELL_MODEL
                 , SA.ITEM_ID_BASE
                 , SA.ITEM_ID_EX
                 , SA.MDM_PROJECT_NICK_NAME
                 , SA.EXTRA_SPEC
                 , SA.ITEM_TYPE_DETAIL
                 , SA.ITEM_TYPE_GR
                 , SA.LEVEL_1_NAME
                 , SA.LEVEL_2_NAME
                 , SA.LEVEL_3_NAME
                 , SA.LEVEL_4_NAME
                 , SA.CELL_GROUP_ASIS
                 , SA.PACK_GROUP_ASIS
                 , SA.FLOW_ID
                 , SA.CELL_GROUP
                 , SA.PACK_GROUP
                 , SA.CELL_CONVER_FACTOR
                 , SA.CELL_CONVER_FACTOR_XLS
                 , SA.CELL_CONVER_QUANTITY
                 , SA.CELL_CONVER_QUANTITY_XLS
                 , SA.CELL_TYPE_GR
                 , SA.USE_CELL_CF_BOM
                 , SA.CELL_CF
                 , SA.CELL_CF_BOM
                 , SA.T1
                 , SA.T2
                 , SA.T3
                 , SA.T4
                 , SA.M1_QUANTITY
                 , SA.M1_AMOUNT
                 , SA.M1_AMOUNT_KRW
                 , SA.M2_QUANTITY
                 , SA.M3_QUANTITY
                 , SA.M4_QUANTITY
                 , SA.M5_QUANTITY
                 , SA.M6_QUANTITY
                 , SA.M7_QUANTITY
                 , SA.M8_QUANTITY
                 , SA.M9_QUANTITY
                 , SA.M10_QUANTITY
                 , SA.M11_QUANTITY
                 , SA.M12_QUANTITY
                 , SA.M13_QUANTITY
                 , SA.M2_AMOUNT
                 , SA.M3_AMOUNT
                 , SA.M4_AMOUNT
                 , SA.M5_AMOUNT
                 , SA.M6_AMOUNT
                 , SA.M7_AMOUNT
                 , SA.M8_AMOUNT
                 , SA.M9_AMOUNT
                 , SA.M10_AMOUNT
                 , SA.M11_AMOUNT
                 , SA.M12_AMOUNT
                 , SA.M13_AMOUNT
                 , SA.M2_AMOUNT_KRW
                 , SA.M3_AMOUNT_KRW
                 , SA.M4_AMOUNT_KRW
                 , SA.M5_AMOUNT_KRW
                 , SA.M6_AMOUNT_KRW
                 , SA.M7_AMOUNT_KRW
                 , SA.M8_AMOUNT_KRW
                 , SA.M9_AMOUNT_KRW
                 , SA.M10_AMOUNT_KRW
                 , SA.M11_AMOUNT_KRW
                 , SA.M12_AMOUNT_KRW
                 , SA.M13_AMOUNT_KRW
                 , SA.CURRENCY_KRW
                 , SA.TARGET_CELL
                 , SA.EX_TO_BAMT
                 , SA.ERP_DIV
                 , SA.PROFIT_CENTER_CODE
                 , SA.PROFIT_CENTER
                   /* 20231123 요청사항 */
                 , CASE WHEN UPPER(SA.PROCESS_GROUP) = 'CELL' AND SA.ITEM_TYPE = '제품' THEN SA.ITEM_ID
                        WHEN UPPER(SA.PROCESS_GROUP) = 'CELL' AND SA.ITEM_TYPE <> '제품' AND (SA.ITEM_TYPE_DETAIL = 'TYPE_A' OR SA.ITEM_TYPE_DETAIL = 'TYPE_G') THEN (SELECT NVL(MAX(XA.ITEM_ID_PROD)||SA.ITEM_ID_EX, SUBSTR(SA.ITEM_DESCRIPTION, 1, INSTR(SA.ITEM_DESCRIPTION, ' ') - 1)) FROM GT_SCP0085_ASSY_MAP XA WHERE XA.ITEM_ID_ASSY = SA.ITEM_ID_BASE AND XA.PLANT_ID = SA.PLANT_ID AND XA.DIVISION_ID = SA.DIVISION_ID)
                        WHEN UPPER(SA.PROCESS_GROUP) = 'CELL' AND SA.ITEM_TYPE <> '제품' THEN (SELECT NVL(MAX(XA.ITEM_ID_PROD), SUBSTR(SA.ITEM_DESCRIPTION, 1, INSTR(SA.ITEM_DESCRIPTION, ' ') - 1)) FROM GT_SCP0085_ASSY_MAP XA WHERE XA.ITEM_ID_ASSY = SA.ITEM_ID AND XA.PLANT_ID = SA.PLANT_ID AND XA.DIVISION_ID = SA.DIVISION_ID)
                        WHEN SA.ITEM_TYPE = '반제품' AND SA.FORECAST_INFO_CELL_MODEL IS NULL THEN (SELECT XB.APPLIED_MODEL FROM (SELECT XC.APPLIED_MODEL FROM SCM_MST_ITEM_SN XC WHERE XC.ITEM_ID = SA.ITEM_ID AND XC.APPLIED_MODEL > ' ') XB WHERE ROWNUM = 1)
                        ELSE SA.FORECAST_INFO_CELL_MODEL
                    END AS GPLM_CELL_MODEL
              FROM (SELECT IA.YYYYMM
                         , IA.DIVISION_ID
                         , IA.COMPANY_ID
                         , IA.PLANT_ID
                         , IA.PLANT_NAME
                         , IA.ITEM_ID
                         , IA.ITEM_DESCRIPTION
                         , IA.ITEM_UOM
                         , IA.STORAGE_LOCATION
                         , IA.STORAGE_DESC
                         , IA.UNRESTRICTED_QTY
                         , IA.BLOCKED_STOCK
                         , IA.IN_TRANSIT
                         , IA.QUANTITY
                         , IA.AMOUNT
                         , IA.CURRENCY
                         , IA.AMOUNT_KRW
                         , IA.UNIT_PRICE
                         , IA.UNIT_PRICE_KRW
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , IA.QUANTITY AS QUANTITY_XLS
                         , IA.AMOUNT AS AMOUNT_XLS
                         , IA.CURRENCY AS CURRENCY_XLS
                         , IA.AMOUNT_KRW AS AMOUNT_KRW_XLS
                         , IA.UNIT_PRICE AS UNIT_PRICE_XLS
                         , IA.UNIT_PRICE_KRW AS UNIT_PRICE_KRW_XLS
                         , IA.VALUATION_CLASS
                         , IA.PURCHASE_PO
                         , IA.SUPPLIER_CODE
                         , IA.SUPPLIER_NAME
                         , IA.ITEM_TYPE
                         , CASE WHEN IA.ITEM_TYPE = '기타' THEN 'E'
                                WHEN IA.ITEM_TYPE = '반제품' THEN 'H'
                                WHEN IA.ITEM_TYPE = '상품' THEN 'P'
                                WHEN IA.ITEM_TYPE = '원부자재' THEN 'Q'
                                WHEN IA.ITEM_TYPE = '저장품' THEN 'A'
                                WHEN IA.ITEM_TYPE = '제품' THEN 'R'
                                ELSE '-'
                            END AS ITEM_TYPE_CODE /* 원반제구분 */
                           ------------------------------------------------------------------------------------------------------------------------------------------------
                         , CASE WHEN IA.CA_CELL_TYPE LIKE 'CA%' THEN CASE WHEN IA.CA_ITEM_ID_PROD IS NOT NULL AND IA.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품' ELSE IA.CA_PROCESS_GROUP END ELSE IA.PROCESS_GROUP END AS PROCESS_GROUP
                         , CASE WHEN IA.CA_CELL_TYPE LIKE 'CA%' THEN CASE WHEN IA.CA_ITEM_ID_PROD IS NOT NULL AND IA.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품'
                           ------------------------------------------------------------------------------------------------------------------------------------------------
                               ELSE IA.CA_PROCESS_DETAIL END ELSE IA.MATERIAL_GROUP END AS MATERIAL_GROUP
                         , IA.VALUATION_TYPE /* ATTRIBUTE6정보(VALUATION TYPE) UI 내 표기 2025-03-04 (E20250214-001628) */
                           -- ATTRIBUTE6정보(VALUATION TYPE) UI 내 표기 2025-03-04 mrchois (E20250214-001628)
                         , IA.PROCESS_GROUP AS PROCESS_GROUP_ORG /* 자재구분 */
                         , IA.MATERIAL_GROUP AS MATERIAL_GROUP_ORG /* 자재구분상세 */
                         , IA.CA_CELL_TYPE AS CELL_TYPE
                         , IA.CA_ITEM_ID_PROD AS CP_MODEL
                         , CASE WHEN IA.CA_ITEM_ID_PROD IS NOT NULL AND IA.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품' ELSE IA.CA_PROCESS_GROUP END AS CP_PROCESS_GROUP /* 자재구분 */
                         , CASE WHEN IA.CA_ITEM_ID_PROD IS NOT NULL AND IA.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품' ELSE IA.CA_PROCESS_DETAIL END AS CP_MATERIAL_GROUP /* 자재구분상세 */
                           ------------------------------------------------------------------------------------------------------------------------------------------------
                           --, GPLM_CELL_MODEL	
                         , IA.FORECAST_INFO_CELL_MODEL
                         , IA.ITEM_ID_BASE
                         , IA.ITEM_ID_EX
                         , IA.MDM_PROJECT_NICK_NAME
                         , IA.EXTRA_SPEC
                         , IA.ITEM_TYPE_DETAIL
                         , IA.ITEM_TYPE_GR
                         , IA.LEVEL_1_NAME
                         , IA.LEVEL_2_NAME
                         , IA.LEVEL_3_NAME
                         , IA.LEVEL_4_NAME
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , IA.CELL_GROUP AS CELL_GROUP_ASIS
                         , IA.PACK_GROUP AS PACK_GROUP_ASIS
                         , IA.EE_FLOW_ID AS FLOW_ID
                         , CASE WHEN IA.ITEM_TYPE = '제품' AND IA.PROCESS_GROUP = '모듈/팩' AND IA.MATERIAL_GROUP = 'Module Assembly' THEN IA.FIT_GROUP_CODE1
                                WHEN IA.CELL_GROUP IS NULL AND IA.ITEM_TYPE = '반제품' AND IA.EE_FLOW_ID IS NOT NULL THEN IA.FIT_GROUP_CODE1
                                ELSE IA.CELL_GROUP
                            END AS CELL_GROUP
                         , CASE WHEN IA.ITEM_TYPE = '제품' AND IA.PROCESS_GROUP = '모듈/팩' AND IA.MATERIAL_GROUP = 'Module Assembly' THEN IA.FIT_GROUP_CODE2
                                WHEN IA.CELL_GROUP IS NULL AND IA.ITEM_TYPE = '반제품' AND IA.EE_FLOW_ID IS NOT NULL THEN IA.FIT_GROUP_CODE2
                                ELSE IA.PACK_GROUP
                            END AS PACK_GROUP
                         , CASE WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_CELL' THEN '1.000000' /* 20220503 CELL 인 경우 환산계수 = 1 */
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_A' THEN NVL((SELECT MAX(XA.CELL_CF) FROM GT_SCP0085_CELL_CF XA WHERE XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 2)), '1.000000')
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_G' THEN NVL((SELECT MAX(XA.CELL_CF) FROM GT_SCP0085_CELL_CF XA WHERE XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 3)), '1.000000')
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_PRODUCT' THEN NVL(IA.CELL_CF, RTRIM(RTRIM(TO_CHAR(ROUND(CAST(IA.CELL_CF_BOM AS NUMBER), 5 - FLOOR(LOG(10, ABS(CAST(IA.CELL_CF_BOM AS NUMBER))))), 'FM99999999999990.999999999999'), '0'), '.')) /* 20221208 환산계수 BOM */
                                ELSE IA.CELL_CF /* 20221208 Default 1 -> CELL_CF (null 이면 그대로 표시) */
                            END AS CELL_CONVER_FACTOR
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , CASE WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_CELL' THEN '1.000000' -- 20220503 CELL 인 경우 환산계수 = 1 
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_A' THEN NVL((SELECT MAX(XA.CELL_CF) FROM GT_SCP0085_CELL_CF XA WHERE XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 2)), '1.000000')
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_G' THEN NVL((SELECT MAX(XA.CELL_CF) FROM GT_SCP0085_CELL_CF XA WHERE XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 3)), '1.000000')
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_PRODUCT' THEN NVL(IA.CELL_CF, RTRIM(RTRIM(TO_CHAR(ROUND(CAST(IA.CELL_CF_BOM AS NUMBER) -- 20221208 환산계수 BOM
, 5 - FLOOR(LOG(10, ABS(CAST(IA.CELL_CF_BOM AS NUMBER))))), 'FM99999999999990.999999999999'), '0'), '.'))
                                ELSE IA.CELL_CF -- 20221208 Default 1 -> CELL_CF (null 이면 그대로 표시)
                            END AS CELL_CONVER_FACTOR_XLS
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , CASE WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_CELL' THEN CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20220503 CELL 인 경우 환산계수 = 1 
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_A' THEN (SELECT CAST(NVL(MAX(TO_NUMBER(XA.CELL_CF DEFAULT NULL ON CONVERSION ERROR)), 1) AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) FROM GT_SCP0085_CELL_CF XA WHERE XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 2)) --20221012
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_G' THEN (SELECT CAST(NVL(MAX(TO_NUMBER(XA.CELL_CF DEFAULT NULL ON CONVERSION ERROR)), 1) AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) FROM GT_SCP0085_CELL_CF XA WHERE XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 3)) --20221012
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_PRODUCT' AND IA.CELL_CF IS NOT NULL THEN CAST(TO_NUMBER(IA.CELL_CF DEFAULT NULL ON CONVERSION ERROR) AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수 (CELL_CF 자동으로 반올림해서 계산하고 있어 변환)
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_PRODUCT' AND IA.CELL_CF_BOM IS NOT NULL THEN CAST(IA.CELL_CF_BOM AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_PRODUCT' THEN CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수
                                ELSE CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE)
                            END AS CELL_CONVER_QUANTITY /* 셀 환산수량(GPLM 셀 환산계수 * 재고수량) */
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , CASE WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_CELL' THEN CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20220503 CELL 인 경우 환산계수 = 1 
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_A' THEN (SELECT CAST(NVL(MAX(TO_NUMBER(XA.CELL_CF DEFAULT NULL ON CONVERSION ERROR)), 1) AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) FROM GT_SCP0085_CELL_CF XA WHERE XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 2)) --20221012
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_G' THEN (SELECT CAST(NVL(MAX(TO_NUMBER(XA.CELL_CF DEFAULT NULL ON CONVERSION ERROR)), 1) AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) FROM GT_SCP0085_CELL_CF XA WHERE XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 3)) --20221012
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_PRODUCT' AND IA.CELL_CF IS NOT NULL THEN CAST(TO_NUMBER(IA.CELL_CF DEFAULT NULL ON CONVERSION ERROR) AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수 (CELL_CF 자동으로 반올림해서 계산하고 있어 변환)
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_PRODUCT' AND IA.CELL_CF_BOM IS NOT NULL THEN CAST(IA.CELL_CF_BOM AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수
                                WHEN IA.ITEM_TYPE_DETAIL = 'TYPE_PRODUCT' THEN CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수
                                ELSE CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE)
                            END AS CELL_CONVER_QUANTITY_XLS -- 셀 환산수량(GPLM 셀 환산계수 * 재고수량)					   
                           ------------------------------------------------------------------------------------------------------------------------------------------------
                         , CASE WHEN IA.ITEM_TYPE_GR = 'TYPE_GR_A' THEN (SELECT MAX(XA.GROUP_CODE3) FROM SCP_MST_FINAL_ITEM XA WHERE XA.OPERATION_GROUP IN ('A', 'P') AND XA.DIVISION_ID = '40' AND XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 2))
                                WHEN IA.ITEM_TYPE_GR = 'TYPE_GR_G' THEN (SELECT MAX(XA.GROUP_CODE3) FROM SCP_MST_FINAL_ITEM XA WHERE XA.OPERATION_GROUP IN ('A', 'P') AND XA.DIVISION_ID = '40' AND XA.ITEM_ID = SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 3))
                                WHEN IA.ITEM_TYPE_GR = 'TYPE_GR_PRODUCT' THEN (SELECT MAX(XA.GROUP_CODE3) FROM SCP_MST_FINAL_ITEM XA WHERE XA.OPERATION_GROUP IN ('A', 'P') AND XA.DIVISION_ID = '40' AND XA.ITEM_ID = IA.ITEM_ID) -- 20220428 Gro
                                ELSE NULL
                            END AS CELL_TYPE_GR /* 20221004 추가 */
                           ------------------------------------------------------------------------------------------------------------------------------------------------
                         , CASE WHEN IA.CELL_CF IS NULL AND IA.CELL_CF_BOM > 0 THEN 'Y' ELSE NULL END AS USE_CELL_CF_BOM
                         , IA.CELL_CF
                         , IA.CELL_CF_BOM
                           /* 20251014 [CSR:E20251014-000599] 9.9E-05 컨버팅 오류 수정 */
                         , NVL(IA.CELL_CF, TO_CHAR(NVL(CAST(IA.CELL_CF_BOM AS NUMBER(20, 7)), 1), 'FM99999999999990.0000000')) AS T1 -- 20251014 ymh [CSR:E20251014-000599] 9.9E-05 컨버팅 오류 수정
                         , NVL(IA.QUANTITY, 0) AS T2
                         , ROUND(CAST(TO_NUMBER(NVL(IA.CELL_CF, TO_CHAR(NVL(CAST(IA.CELL_CF_BOM AS NUMBER(20, 7)), 1), 'FM99999999999990.0000000')) DEFAULT NULL ON CONVERSION ERROR) AS NUMBER(20, 5)) * NVL(IA.QUANTITY, 0), 7) AS T3 -- 20251014 ymh [CSR:E20251014-000599] 9.9E-05 컨버팅 오류 수정
                         , NVL(CAST(IA.CELL_CF_BOM AS NUMBER(20, 7)), 1) * NVL(IA.QUANTITY, 0) AS T4 -- 20251014 ymh [CSR:E20251014-000599] 9.9E-05 컨버팅 오류 수정
                           --------------------------------------------------------		
                         , IA.M1_QUANTITY
                         , IA.M1_AMOUNT
                         , IA.M1_AMOUNT_KRW
                         , IA.M2_QUANTITY
                         , IA.M3_QUANTITY
                         , IA.M4_QUANTITY
                         , IA.M5_QUANTITY
                         , IA.M6_QUANTITY
                         , IA.M7_QUANTITY
                         , IA.M8_QUANTITY
                         , IA.M9_QUANTITY
                         , IA.M10_QUANTITY
                         , IA.M11_QUANTITY
                         , IA.M12_QUANTITY
                         , IA.M13_QUANTITY
                         , IA.M2_AMOUNT
                         , IA.M3_AMOUNT
                         , IA.M4_AMOUNT
                         , IA.M5_AMOUNT
                         , IA.M6_AMOUNT
                         , IA.M7_AMOUNT
                         , IA.M8_AMOUNT
                         , IA.M9_AMOUNT
                         , IA.M10_AMOUNT
                         , IA.M11_AMOUNT
                         , IA.M12_AMOUNT
                         , IA.M13_AMOUNT
                         , IA.M2_AMOUNT_KRW
                         , IA.M3_AMOUNT_KRW
                         , IA.M4_AMOUNT_KRW
                         , IA.M5_AMOUNT_KRW
                         , IA.M6_AMOUNT_KRW
                         , IA.M7_AMOUNT_KRW
                         , IA.M8_AMOUNT_KRW
                         , IA.M9_AMOUNT_KRW
                         , IA.M10_AMOUNT_KRW
                         , IA.M11_AMOUNT_KRW
                         , IA.M12_AMOUNT_KRW
                         , IA.M13_AMOUNT_KRW
                         , IA.CURRENCY_KRW
                         , IA.TARGET_CELL
                         , IA.EX_TO_BAMT
                         , IA.ERP_DIV /* ATTRIBUTE10정보 [CSR:E20251114-001566] */
                           -- ATTRIBUTE10정보 [CSR:E20251114-001566] ENDING INVENTORY UI 내 ERP DIV 추가 요청건
                         , IA.PROFIT_CENTER_CODE /* ATTRIBUTE3정보 E20260112-000418 */
                           -- ATTRIBUTE3정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                         , IA.PROFIT_CENTER /* ATTRIBUTE4정보 E20260112-000418 */
                           -- ATTRIBUTE4정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                      FROM (SELECT /*+ USE_HASH(E) USE_HASH(F) USE_HASH(G) */ IB.YYYYMM
                                   /* 보고시점 */
                                 , IB.DIVISION_ID
                                 , IB.COMPANY_ID
                                 , IB.PLANT_ID
                                 , IB.PLANT_NAME
                                 , IB.ITEM_ID
                                 , IB.ITEM_DESCRIPTION
                                 , IB.ITEM_UOM
                                 , IB.STORAGE_LOCATION
                                 , IB.STORAGE_DESC
                                 , IB.UNRESTRICTED_QTY
                                 , IB.BLOCKED_STOCK
                                 , IB.IN_TRANSIT -- 20220811 추가 : iN-tRANSIT
                                 , IB.QUANTITY
                                 , IB.AMOUNT
                                 , IB.CURRENCY
                                 , IB.AMOUNT_KRW
                                 , IB.UNIT_PRICE
                                 , IB.UNIT_PRICE_KRW
                                 , IB.VALUATION_CLASS
                                 , IB.PURCHASE_PO
                                 , IB.SUPPLIER_CODE
                                 , IB.SUPPLIER_NAME
                                 , IB.ITEM_TYPE
                                 , IB.PROCESS_GROUP
                                 , IB.MATERIAL_GROUP
                                 , IB.VALUATION_TYPE -- ATTRIBUTE6정보(VALUATION TYPE) UI 내 표기 2025-03-04 mrchois (E20250214-001628)
                                 , IB.FORECAST_INFO_CELL_MODEL
                                   --WHEN PROCESS_GROUP = 'CELL' THEN DATA.ITEM_ID
                                   --ELSE GPLM_CELL_MODEL
                                   --  ) AS GPLM_CELL_MODEL	-- 20220613 요청사항
                                 , IB.MDM_PROJECT_NICK_NAME
                                 , IB.EXTRA_SPEC
                                 , CASE WHEN UPPER(IB.PROCESS_GROUP) = 'CELL' THEN 'TYPE_CELL'
                                        WHEN IB.ITEM_TYPE IN ('반제품', '제품') AND SUBSTR(IB.ITEM_ID, -2) IN ('-A', '-B', '-C', '-D', '-E', '-F', '-G', '-H', '-I', '-J', '-K', '-R') AND IB.CELL_CF IS NULL THEN 'TYPE_A'
                                        WHEN IB.ITEM_TYPE IN ('반제품', '제품') AND SUBSTR(IB.ITEM_ID, -3) IN ('-GG', '-GK') AND IB.CELL_CF IS NULL THEN 'TYPE_G'
                                        WHEN IB.ITEM_TYPE IN ('반제품', '제품') THEN 'TYPE_PRODUCT'
                                        ELSE 'TYPE'
                                    END AS ITEM_TYPE_DETAIL
                                 , CASE WHEN IB.DIVISION_ID = '40' AND IB.ITEM_TYPE IN ('제품') AND SUBSTR(IB.ITEM_ID, -2) IN ('-A', '-B', '-C', '-D', '-E', '-F', '-G', '-H', '-I', '-J', '-K', '-R') AND IB.CELL_CF IS NULL THEN 'TYPE_GR_A'
                                        WHEN IB.DIVISION_ID = '40' AND IB.ITEM_TYPE IN ('제품') AND SUBSTR(IB.ITEM_ID, -3) IN ('-GG', '-GK') AND IB.CELL_CF IS NULL THEN 'TYPE_GR_G'
                                        WHEN IB.DIVISION_ID = '40' AND IB.ITEM_TYPE IN ('제품') THEN 'TYPE_GR_PRODUCT'
                                        ELSE 'TYPE_GR'
                                    END AS ITEM_TYPE_GR
                                 , CASE WHEN SUBSTR(IB.ITEM_ID, -2) IN ('-A', '-B', '-C', '-D', '-E', '-F', '-G', '-H', '-I', '-J', '-K', '-R') THEN SUBSTR(IB.ITEM_ID, 1, LENGTH(IB.ITEM_ID) - 3)
                                        WHEN SUBSTR(IB.ITEM_ID, -3) IN ('-GG', '-GK') THEN SUBSTR(IB.ITEM_ID, 1, LENGTH(IB.ITEM_ID) - 4)
                                    END AS ITEM_ID_BASE
                                 , CASE WHEN SUBSTR(IB.ITEM_ID, -2) IN ('-A', '-B', '-C', '-D', '-E', '-F', '-G', '-H', '-I', '-J', '-K', '-R') THEN SUBSTR(IB.ITEM_ID, -2)
                                        WHEN SUBSTR(IB.ITEM_ID, -3) IN ('-GG', '-GK') THEN SUBSTR(IB.ITEM_ID, -3)
                                    END AS ITEM_ID_EX
                                 , IB.LEVEL_1_NAME
                                 , IB.LEVEL_2_NAME
                                 , IB.LEVEL_3_NAME
                                 , IB.LEVEL_4_NAME
                                 , IB.CELL_GROUP
                                 , IB.PACK_GROUP
                                 , IB.TARGET_CELL
                                 , IB.CELL_CF
                                 , (SELECT XB.CELL_CF_BOM
                                      FROM GT_SCP0085_CF_BOM XB
                                     WHERE XB.CHILD_ITEM_ID = IB.ITEM_ID
                                       AND XB.PLANT_ID      = IB.PLANT_ID
                                       AND XB.MODEL_ID      = IB.TARGET_CELL) AS CELL_CF_BOM
                                   --------------------------------------------------------		
                                 , IB.M1_QUANTITY
                                 , IB.M1_AMOUNT
                                 , IB.M1_AMOUNT_KRW
                                 , IB.M2_QUANTITY
                                 , IB.M3_QUANTITY
                                 , IB.M4_QUANTITY
                                 , IB.M5_QUANTITY
                                 , IB.M6_QUANTITY
                                 , IB.M7_QUANTITY
                                 , IB.M8_QUANTITY
                                 , IB.M9_QUANTITY
                                 , IB.M10_QUANTITY
                                 , IB.M11_QUANTITY
                                 , IB.M12_QUANTITY
                                 , IB.M13_QUANTITY
                                 , IB.M2_AMOUNT
                                 , IB.M3_AMOUNT
                                 , IB.M4_AMOUNT
                                 , IB.M5_AMOUNT
                                 , IB.M6_AMOUNT
                                 , IB.M7_AMOUNT
                                 , IB.M8_AMOUNT
                                 , IB.M9_AMOUNT
                                 , IB.M10_AMOUNT
                                 , IB.M11_AMOUNT
                                 , IB.M12_AMOUNT
                                 , IB.M13_AMOUNT
                                 , IB.M2_AMOUNT_KRW
                                 , IB.M3_AMOUNT_KRW
                                 , IB.M4_AMOUNT_KRW
                                 , IB.M5_AMOUNT_KRW
                                 , IB.M6_AMOUNT_KRW
                                 , IB.M7_AMOUNT_KRW
                                 , IB.M8_AMOUNT_KRW
                                 , IB.M9_AMOUNT_KRW
                                 , IB.M10_AMOUNT_KRW
                                 , IB.M11_AMOUNT_KRW
                                 , IB.M12_AMOUNT_KRW
                                 , IB.M13_AMOUNT_KRW
                                 , IB.CURRENCY_KRW
                                 , IB.EX_TO_BAMT
                                 , IB.ERP_DIV -- ATTRIBUTE10정보 [CSR:E20251114-001566] ENDING INVENTORY UI 내 ERP DIV 추가 요청건
                                 , IB.PROFIT_CENTER_CODE -- ATTRIBUTE3정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                                 , IB.PROFIT_CENTER -- ATTRIBUTE4정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                                 , E.GROUP_CODE1 AS FIT_GROUP_CODE1
                                 , E.GROUP_CODE2 AS FIT_GROUP_CODE2
                                 , F.FLOW_ID AS EE_FLOW_ID
                                 , G.CELL_TYPE AS CA_CELL_TYPE
                                 , G.ITEM_ID_PROD AS CA_ITEM_ID_PROD
                                 , G.PROCESS_GROUP AS CA_PROCESS_GROUP
                                 , G.PROCESS_DETAIL AS CA_PROCESS_DETAIL
--                            FROM (SELECT /*+ USE_HASH(B) USE_HASH(C) USE_HASH(D) USE_HASH(E) */ V_YYYYMM_DISP AS YYYYMM /* 보고시점 */
                              FROM (SELECT /*+ USE_HASH(B) USE_HASH(C) USE_HASH(D) USE_HASH(E) CARDINALITY(A 100000) NO_SWAP_JOIN_INPUTS(D) */ V_YYYYMM_DISP AS YYYYMM /* 보고시점 */  --  2026.12.08 AJS
                                         , A.YYYYMM AS YYYYMM_DATA
                                         , A.DIVISION_ID
                                         , A.COMPANY_ID
                                         , A.PLANT_ID
                                           --, P.PLANT_NAME-- 
                                         , (SELECT MAX(XA.PLANT_NAME)
                                              FROM GT_SCP0085_SITE XA
                                             WHERE XA.PLANT_ID = A.PLANT_ID) AS PLANT_NAME
                                         , A.ITEM_ID
                                         , A.ITEM_DESCRIPTION
                                         , A.ITEM_UOM
                                         , A.STORAGE_LOCATION
                                         , A.STORAGE_DESC
                                         , A.QUANTITY
                                         , A.AMOUNT
                                         , A.CURRENCY
                                         , A.AMOUNT_KRW
                                         , A.UNIT_PRICE
                                         , A.UNIT_PRICE_KRW
                                         , A.VALUATION_CLASS
                                         , A.PURCHASE_PO
                                         , A.SUPPLIER_CODE
                                         , A.SUPPLIER_NAME
                                         , CASE WHEN A.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품'
                                                WHEN A.VALUATION_CLASS IN ('3100', '3109') AND B.ITEM_TYPE = '원부자재' THEN '상품'
                                                ELSE B.ITEM_TYPE
                                            END AS ITEM_TYPE /* 원반제구분 */
                                           /* 원반제구분 */
                                         , CASE WHEN A.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품' ELSE B.PROCESS_GROUP END AS PROCESS_GROUP /* 자재구분 */
                                           /* 자재구분 */
                                         , CASE WHEN A.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품'
                                           --, (CASE WHEN S1.ITEM_TYPE = N'반제품' AND MI.FORECAST_INFO_CELL_MODEL IS NULL THEN 
                                           --																				(SELECT TOP 1 X2.APPLIED_MODEL
                                           --																				   FROM SCM_MST_ITEM_SN X2 WITH(NOLOCK) 
                                           --																				  WHERE X2.ITEM_ID = A.ITEM_ID
                                           --																					AND X2.APPLIED_MODEL IS NOT NULL
                                           --	 ELSE MI.FORECAST_INFO_CELL_MODEL
                                           --END)							AS GPLM_CELL_MODEL
                                           --, MI.FORECAST_INFO_CELL_PACK_COUNT	AS CELL_CONVER_FACTOR	--GPLM셀환산계수
                                           --, (ISNULL(MI.FORECAST_INFO_CELL_PACK_COUNT,0) * ISNULL(A.QUANTITY,0) )		AS CELL_CONVER_QUANTITY	-- 셀 환산수량(GPLM 셀 환산계수 * 재고수량)	
                                               ELSE B.PROCESS_DETAIL END AS MATERIAL_GROUP /* 자재구분상세 */
                                           -- 자재구분상세
                                         , D.FORECAST_INFO_CELL_MODEL
                                         , D.NICK_NAME AS MDM_PROJECT_NICK_NAME
                                         , D.SCP_EXTRA_SPEC AS EXTRA_SPEC
                                         , B.LEVEL_1_NAME
                                         , B.LEVEL_2_NAME
                                         , B.LEVEL_3_NAME
                                         , B.LEVEL_4_NAME
                                         , C.GROUP_CODE1 AS CELL_GROUP
                                         , C.GROUP_CODE2 AS PACK_GROUP
                                         , A.UNRESTRICTED_QTY /* 20220811 추가 : 가용재고 */
                                           -- 20220811 추가 : 가용재고
                                         , A.BLOCKED_STOCK /* 20220811 추가 : 보류재고 */
                                           -- 20220811 추가 : 보류재고
                                         , A.IN_TRANSIT /* 20220811 추가 : In-Transit */
                                           -- 20220811 추가 : iN-tRANSIT
                                           --------------------------------------------------------
                                         , A.M1_QUANTITY
                                         , A.M1_AMOUNT
                                         , A.M1_AMOUNT_KRW
                                         , A.M2_QUANTITY
                                         , A.M3_QUANTITY
                                         , A.M4_QUANTITY
                                         , A.M5_QUANTITY
                                         , A.M6_QUANTITY
                                         , A.M7_QUANTITY
                                         , A.M8_QUANTITY
                                         , A.M9_QUANTITY
                                         , A.M10_QUANTITY
                                         , A.M11_QUANTITY
                                         , A.M12_QUANTITY
                                         , A.M13_QUANTITY
                                         , A.M2_AMOUNT
                                         , A.M3_AMOUNT
                                         , A.M4_AMOUNT
                                         , A.M5_AMOUNT
                                         , A.M6_AMOUNT
                                         , A.M7_AMOUNT
                                         , A.M8_AMOUNT
                                         , A.M9_AMOUNT
                                         , A.M10_AMOUNT
                                         , A.M11_AMOUNT
                                         , A.M12_AMOUNT
                                         , A.M13_AMOUNT
                                         , A.M2_AMOUNT_KRW
                                         , A.M3_AMOUNT_KRW
                                         , A.M4_AMOUNT_KRW
                                         , A.M5_AMOUNT_KRW
                                         , A.M6_AMOUNT_KRW
                                         , A.M7_AMOUNT_KRW
                                         , A.M8_AMOUNT_KRW
                                         , A.M9_AMOUNT_KRW
                                         , A.M10_AMOUNT_KRW
                                         , A.M11_AMOUNT_KRW
                                         , A.M12_AMOUNT_KRW
                                         , A.M13_AMOUNT_KRW
                                         , A.CURRENCY_KRW
                                         , CASE WHEN A.CURRENCY = 'KRW' THEN '1'
                                           ----------------------------------------------------------
                                           ----------------------------------------------------------
                                           -----------------------------------------------------------------
                                           -- LEFT JOIN SCM_PLANT_M_SN P WITH(NOLOCK)
                                           --ON A.DIVISION_ID	= P.DIVISION_ID
                                           --  AND A.PLANT_ID		= P.PLANT_ID
                                           -----------------------------------------------------------------
                                           --AND P.SITE_ID		= MI.SITE_ID
                                           -----------------------------------------------------------------
                                           -- LEFT JOIN SCM_MST_ITEM_CLASS_M IC WITH(NOLOCK)
                                           --ON MI.ITEM_CLASS = IC.CLASS_ID
                                           ----------------------------------------------------------
                                               ELSE A.ATTRIBUTE9 END AS EX_TO_BAMT
                                         , A.ATTRIBUTE6 AS VALUATION_TYPE -- ATTRIBUTE6정보(VALUATION TYPE) UI 내 표기 2025-03-04 mrchois (E20250214-001628)
                                         , A.ATTRIBUTE10 AS ERP_DIV -- ATTRIBUTE10정보 [CSR:E20251114-001566] ENDING INVENTORY UI 내 ERP DIV 추가 요청건
                                         , A.ATTRIBUTE3 AS PROFIT_CENTER_CODE -- ATTRIBUTE3정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                                         , A.ATTRIBUTE4 AS PROFIT_CENTER -- ATTRIBUTE4정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                                         , E.TARGET_CELL
                                         , E.CELL_CF
                                      FROM SCP_ANL_MONTH_END_STOCK_R A
                                         , GT_SCP0085_SI B
                                         , SCP_MST_FINAL_ITEM C
                                         , SCM_MST_ITEM_SN D
                                         , GT_SCP0085_CELL_CF E
                                     WHERE B.ITEM_ID(+) = A.ITEM_ID
                                       AND C.DIVISION_ID(+) = A.DIVISION_ID
                                       AND C.ITEM_ID(+) = A.ITEM_ID
                                       AND D.COMPANY_ID(+) = A.COMPANY_ID
                                       AND D.DIVISION_ID(+) = A.DIVISION_ID
                                       AND D.ITEM_ID(+) = A.ITEM_ID
                                       AND E.ITEM_ID(+) = A.ITEM_ID
                                       AND E.RANK_NO(+) = 1
                                       AND A.YYYYMM = V_YYYYMM
                                           /* /* E20260112-000418 PROFIT CENTER DIV 추가 요청건 * / */
                                       AND (TRIM(V_DIVISION_ID) IS NULL OR UPPER(V_DIVISION_ID) = 'ALL'   OR (A.DIVISION_ID IS NOT NULL AND INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_DIVISION_ID)), ' *, *', ',')||',', ','||A.DIVISION_ID||',') > 0))
                                       AND (TRIM(V_PLANT_ID) IS NULL OR UPPER(V_PLANT_ID) = 'ALL'   OR (A.PLANT_ID IS NOT NULL AND INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_PLANT_ID)), ' *, *', ',')||',', ','||A.PLANT_ID||',') > 0))
                                       AND (TRIM(V_ITEM_ID) IS NULL OR UPPER(V_ITEM_ID) = 'ALL'
                                               OR EXISTS (SELECT 1
                                                            FROM TABLE(STRING_SPLIT(V_ITEM_ID, ',')) XS
                                                           WHERE TRIM(XS.COLUMN_VALUE) IS NOT NULL
                                                             AND (UPPER(A.ITEM_ID) LIKE '%'||UPPER(TRIM(XS.COLUMN_VALUE))||'%' OR UPPER(NVL(D.NICK_NAME, C.NICK_NAME)) LIKE '%'||UPPER(TRIM(XS.COLUMN_VALUE))||'%')))
                                           /* E20260112-000418 PROFIT CENTER DIV 추가 요청건 */
                                           -- E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                                       AND (TRIM(V_PROFIT_CENTER) IS NULL OR UPPER(TRIM(V_PROFIT_CENTER)) = 'ALL'
                                               OR (A.ATTRIBUTE3 IS NOT NULL AND INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_PROFIT_CENTER)), ' *, *', ',')||',', ','||A.ATTRIBUTE3||',') > 0))) IB
                                 , (SELECT DIVISION_ID
                                         , ITEM_ID
                                         , GROUP_CODE1
                                         , GROUP_CODE2
                                      FROM SCP_MST_FINAL_ITEM
                                     WHERE GROUP_CODE1 IS NOT NULL) E
                                 , (SELECT FLOW_ID
                                         , ITEM_ID
                                         , COMPANY_ID
                                         , DIVISION_ID
                                      FROM SCM_MST_ITEM_SN
                                           --                                     WHERE DIVISION_ID = '81'
                                     WHERE DIVISION_ID = '81'
                                       AND (FLOW_ID LIKE '%A7000%' OR FLOW_ID LIKE '%A8000%' OR FLOW_ID LIKE '%A5000%' OR FLOW_ID LIKE '%E2000%')
                                       AND (TRIM(V_DIVISION_ID) IS NULL OR UPPER(V_DIVISION_ID) = 'ALL' OR INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_DIVISION_ID)), ' *, *', ',')||',', ',81,') > 0)) F
                                 , GT_SCP0085_ASSY_MAP G
                             WHERE E.DIVISION_ID(+) = IB.DIVISION_ID
                               AND E.ITEM_ID(+) = IB.TARGET_CELL
                               AND F.DIVISION_ID(+) = IB.DIVISION_ID
                               AND F.COMPANY_ID(+) = IB.COMPANY_ID
                               AND F.ITEM_ID(+) = IB.ITEM_ID
                               AND G.DIVISION_ID(+) = IB.DIVISION_ID
                               AND G.PLANT_ID(+) = IB.PLANT_ID
                               AND G.ITEM_ID_ASSY(+) = IB.ITEM_ID
                               AND G.RANK_NO(+) = 1) IA
                     WHERE (TRIM(V_ITEM_TYPE) IS NULL OR UPPER(TRIM(V_ITEM_TYPE)) = 'ALL'
                               OR INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_ITEM_TYPE)), ' *, *', ',')||',', ','|| CASE WHEN IA.ITEM_TYPE = '기타' THEN 'E'
                                                                                                                     WHEN IA.ITEM_TYPE = '반제품' THEN 'H'
                                                                                                                     WHEN IA.ITEM_TYPE = '상품' THEN 'P'
                                                                                                                     WHEN IA.ITEM_TYPE = '원부자재' THEN 'Q'
                                                                                                                     WHEN IA.ITEM_TYPE = '저장품' THEN 'A'
                                                                                                                     WHEN IA.ITEM_TYPE = '제품' THEN 'R' --                                              ELSE '-'
                                                                                                                     ELSE 'BLANKS'
-------------------------------------------------------------------------------------------
-- DROP #TMP
-------------------------------------------------------------------------------------------
-------------------------------------------------------------------------------------------
-- Last Result
-------------------------------------------------------------------------------------------
                                                                                                                 END||',') > 0)) SA
             --  2026.11.27 AJS (START)
             ORDER BY NLSSORT(TRANSLATE(SA.DIVISION_ID, ' !"#$%&()*,./:;?@[\]^_`{|}~+<=>''-', CHR(1)||CHR(2)||CHR(3)||CHR(4)||CHR(5)||CHR(6)||CHR(7)||CHR(8)||CHR(9)||CHR(10)||CHR(11)||CHR(12)||CHR(13)||CHR(14)||CHR(15)||CHR(16)||CHR(17)||CHR(18)||CHR(19)||CHR(20)||CHR(21)||CHR(22)||CHR(23)||CHR(24)||CHR(25)||CHR(26)||CHR(27)||CHR(28)||CHR(29)||CHR(30)||CHR(31)), 'NLS_SORT=BINARY_CI')
                    , NLSSORT(TRANSLATE(SA.PLANT_ID, ' !"#$%&()*,./:;?@[\]^_`{|}~+<=>''-', CHR(1)||CHR(2)||CHR(3)||CHR(4)||CHR(5)||CHR(6)||CHR(7)||CHR(8)||CHR(9)||CHR(10)||CHR(11)||CHR(12)||CHR(13)||CHR(14)||CHR(15)||CHR(16)||CHR(17)||CHR(18)||CHR(19)||CHR(20)||CHR(21)||CHR(22)||CHR(23)||CHR(24)||CHR(25)||CHR(26)||CHR(27)||CHR(28)||CHR(29)||CHR(30)||CHR(31)), 'NLS_SORT=BINARY_CI')
                    , NLSSORT(TRANSLATE(SA.ITEM_ID, ' !"#$%&()*,./:;?@[\]^_`{|}~+<=>''-', CHR(1)||CHR(2)||CHR(3)||CHR(4)||CHR(5)||CHR(6)||CHR(7)||CHR(8)||CHR(9)||CHR(10)||CHR(11)||CHR(12)||CHR(13)||CHR(14)||CHR(15)||CHR(16)||CHR(17)||CHR(18)||CHR(19)||CHR(20)||CHR(21)||CHR(22)||CHR(23)||CHR(24)||CHR(25)||CHR(26)||CHR(27)||CHR(28)||CHR(29)||CHR(30)||CHR(31)), 'NLS_SORT=BINARY_CI');
             --  2026.11.27 AJS (END)

        P_OPEN_SUCCESS(O_RESULT_CURSOR);
    --and VALID_YN = 'Y'
    EXCEPTION
        WHEN OTHERS THEN
            P_WRITE_ERROR_LOG('SCP0085_GET_ENDING_INVENTORY', SQLERRM);
            P_OPEN_ERROR(SUBSTR(SQLERRM, 1, 4000), O_RESULT_CURSOR);
    END P_SCP0085_GET_ENDING_INVENTORY;

    PROCEDURE P_SCP0085_GET_ENDING_INVENTORY_DAILY
    (
        P_YYYYMMDD          IN  VARCHAR2
      , P_DIVISION_ID       IN  CLOB
      , P_PLANT_ID          IN  CLOB
      , P_ITEM_TYPE         IN  CLOB
      , P_ITEM_ID           IN  CLOB
      , P_PROFIT_CENTER     IN  CLOB
      , P_DEBUG_MODE        IN  VARCHAR2
      , O_RC1               OUT SYS_REFCURSOR
      , O_RESULT_CURSOR     OUT SYS_REFCURSOR
    )
    IS
        /*
 * Program ID   : SCP0085_GET_ENDING_INVENTORY_DAILY
 * Description  : 기말재고 REPORT
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2022/09/16   vadabi3			최초 생성 (DQ 요청)
                                SCP0085_GET_ENDING_INVENTORY 참조 해 개발 , 수정 시 같이 관리 필요
 * 2022/10/21   vadabi3			INVENTORY_SITE 적용
 * 2022/10/24   vadabi3         [Cell Convert Factor / Cell Convert Quantity] UI = 소수점 2자리, Excel = 소수점 전채 표시
 * 2022/10/28   vadabi3         CELL_CONVER_FACTOR Default 값 = 1
 * 2022/12/08   vadabi3         CELL_CF 정책 변경 (BOM > CELL_CF 적용)
                                (BOM = LGCE_FPDEV_TR.dbo.SCM_MODEL_COMP_TEMP 참조)
 * 2022/12/15   vadabi3         CELL_CONVER_FACTOR Default 값 = 1 => Null 인 경우 Null 표시
 * 2023/04/10   vadabi3         CELL GROUP / PACK GROUP 매칭 개선
 * 2023/04/26   vadabi3         전극 반제품) CELL GROUP / PACK GROUP 매칭 개선
 * 2023/05/09   vadabi3         현지화 표시
 * 2023/06/09   vadabi3			PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - FP Table -> SN 으로 변경
 * 2023/07/03   vadabi3			PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 활성화 코드) CA 모델은 CP 모델의 Process Detail 적용
 * 2023/07/13   vadabi3			PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - Model - 멀티 조히 적용
 * 2023/07/27   vadabi3			PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 활성화 코드) SCP_MST_CELL_PROD_ASSY_MAP Valid YN 개선
 * 2023/08/07   vadabi3			PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 활성화 코드) SCP_MST_CELL_PROD_ASSY_MAP 매핑 개선
 * 2023/11/08   vadabi3			PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - ITEM_TYPE_CODE
 * 2023/11/23   vadabi3			PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - GPLM CELL MODEL
 * 2023/12/05   vadabi3			PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 - 속도개선
 * 2025-12-17	YMH				[CSR:E20251114-001566] ENDING INVENTORY UI 내 ERP DIV 추가 요청건
 * 2026-02-02	YMH				[CSR:E20260112-000418] ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
 -----------------------------------------------------------------------------------------------------
 *  컬럼 정보 로직 변경 시 아래는 동일하게 처리 필요함
 * SCP_ANL_ENDING_INVENTORY_V / SCP_ANL_ENDING_INVENTORY_D_V / SCP0085_GET_ENDING_INVENTORY_DAILY / SCP0085_GET_ENDING_INVENTORY
 -----------------------------------------------------------------------------------------------------
 EXEC SCP0085_GET_ENDING_INVENTORY_DAILY 
   @p_yyyymmdd='20231106'
 , @p_division_id=''
 , @p_plant_id=''
 , @p_item_type = ''
 , @p_item_id=''
 , @debug_mode='F'
 */
        V_YYYYMMDD          VARCHAR2(8 CHAR)     := SUBSTR(TRIM(P_YYYYMMDD), 1, 8);
        V_DIVISION_ID       VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_DIVISION_ID, 1, 32767));
        V_PLANT_ID          VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_PLANT_ID, 1, 32767));
        V_ITEM_TYPE         VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_ITEM_TYPE, 1, 32767));
        V_ITEM_ID           VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_ITEM_ID, 1, 32767));
        V_PROFIT_CENTER     VARCHAR2(32767 CHAR) := TO_CHAR(SUBSTR(P_PROFIT_CENTER, 1, 32767));
    BEGIN
        IF V_DIVISION_ID IN ('81,40,82,81_GM', '81,40,82') THEN
            V_DIVISION_ID := NULL;
        --###################################################
        -- #TMP_SCP_MST_CELL_PROD_ASSY_MAP
        --###################################################
        END IF;

        P_LOAD_COMMON(NULL, NULL, V_YYYYMMDD);

        DELETE
          FROM GT_SCP0085_ASSY_MAP;
        DELETE
          FROM GT_SCP0085_ASSY_MAP_D;

        INSERT
          INTO GT_SCP0085_ASSY_MAP
             ( DIVISION_ID
             , PLANT_ID
             , ITEM_ID_PROD
             , ITEM_ID_ASSY
             , CELL_TYPE
             , PROCESS_GROUP
             , PROCESS_DETAIL
             , RANK_NO)
        SELECT A.DIVISION_ID
             , A.PLANT_ID
             , A.ITEM_ID_PROD
             , A.ITEM_ID_ASSY
             , A.CELL_TYPE
             , B.PROCESS_GROUP
             , B.PROCESS_DETAIL
             , RANK() OVER (PARTITION BY A.DIVISION_ID, A.PLANT_ID, A.ITEM_ID_ASSY ORDER BY A.ITEM_ID_PROD DESC) AS RANK_NO
          FROM SCP_MST_CELL_PROD_ASSY_MAP A
             , GT_SCP0085_SI B
         WHERE B.ITEM_ID(+) = A.ITEM_ID_PROD
           AND A.DIVISION_ID IN ('40', '82');

        INSERT
          INTO GT_SCP0085_ASSY_MAP_D
             ( DIVISION_ID
             , PLANT_ID
             , ITEM_ID_ASSY
             , ITEM_ID_PROD
             , CELL_TYPE)
        SELECT DIVISION_ID
             , PLANT_ID
             , ITEM_ID_ASSY
             , ITEM_ID_PROD
             , MAX(CELL_TYPE) AS CELL_TYPE
          FROM SCP_MST_CELL_PROD_ASSY_MAP
         WHERE VALID_YN = 'Y'
         GROUP BY DIVISION_ID
                , PLANT_ID
                , ITEM_ID_ASSY
                , ITEM_ID_PROD;

        -- W_CELL_CF 20220428 GPLM IF 환산계수
        -- and VALID_YN = 'Y'
        OPEN O_RC1 FOR
            SELECT SA.YYYYMM
                 , SA.YYYYMMDD
                 , SA.DIVISION_ID
                 , SA.COMPANY_ID
                 , SA.PLANT_ID
                 , SA.PLANT_NAME
                 , SA.ITEM_ID
                 , SA.ITEM_DESCRIPTION
                 , SA.ITEM_UOM
                 , SA.STORAGE_LOCATION
                 , SA.STORAGE_DESC
                 , SA.UNRESTRICTED_QTY
                 , SA.BLOCKED_STOCK
                 , SA.IN_TRANSIT
                 , SA.QUANTITY
                 , SA.AMOUNT
                 , SA.CURRENCY
                 , SA.AMOUNT_KRW
                 , SA.UNIT_PRICE
                 , SA.UNIT_PRICE_KRW
                 , SA.QUANTITY_XLS
                 , SA.AMOUNT_XLS
                 , SA.CURRENCY_XLS
                 , SA.AMOUNT_KRW_XLS
                 , SA.UNIT_PRICE_XLS
                 , SA.UNIT_PRICE_KRW_XLS
                 , SA.VALUATION_CLASS
                 , SA.PURCHASE_PO
                 , SA.SUPPLIER_CODE
                 , SA.SUPPLIER_NAME
                 , SA.ITEM_TYPE
                 , SA.ITEM_TYPE_CODE
                 , SA.PROCESS_GROUP
                 , SA.MATERIAL_GROUP
                 , SA.PROCESS_GROUP_ORG
                 , SA.MATERIAL_GROUP_ORG
                 , SA.CELL_TYPE
                 , SA.CP_MODEL
                 , SA.CP_PROCESS_GROUP
                 , SA.CP_MATERIAL_GROUP
                 , SA.FORECAST_INFO_CELL_MODEL
                 , SA.MDM_PROJECT_NICK_NAME
                 , SA.EXTRA_SPEC
                 , SA.ITEM_TYPE_DETAIL
                 , SA.ITEM_ID_BASE
                 , SA.ITEM_ID_EX
                 , SA.CELL_CONVER_FACTOR
                 , SA.CELL_CONVER_FACTOR_XLS
                 , SA.CELL_CONVER_QUANTITY
                 , SA.CELL_CONVER_QUANTITY_XLS
                 , SA.LEVEL_1_NAME
                 , SA.LEVEL_2_NAME
                 , SA.LEVEL_3_NAME
                 , SA.LEVEL_4_NAME
                 , SA.FLOW_ID
                 , SA.CELL_GROUP
                 , SA.PACK_GROUP
                 , SA.CELL_CF
                 , SA.CELL_CF_BOM
                 , SA.TARGET_CELL
                 , SA.USE_CELL_CF_BOM
                 , SA.EX_TO_BAMT
                 , SA.ERP_DIV
                 , SA.PROFIT_CENTER_CODE
                 , SA.PROFIT_CENTER
                   /* 20231123 요청사항 — ★일별은 사용 중인 활성화 코드만 본다 */
                   -- 20231123 요청사항
                 , CASE WHEN UPPER(SA.PROCESS_GROUP_ORG) = 'CELL' AND SA.ITEM_TYPE = '제품' THEN SA.ITEM_ID
                        WHEN UPPER(SA.PROCESS_GROUP_ORG) = 'CELL' AND SA.ITEM_TYPE <> '제품' AND (SA.ITEM_TYPE_DETAIL = 'TYPE_A' OR SA.ITEM_TYPE_DETAIL = 'TYPE_G') THEN (SELECT NVL(MAX(XA.ITEM_ID_PROD)||SA.ITEM_ID_EX, SUBSTR(SA.ITEM_DESCRIPTION, 1, INSTR(SA.ITEM_DESCRIPTION, ' ') - 1)) FROM GT_SCP0085_ASSY_MAP_D XA WHERE XA.ITEM_ID_ASSY = SA.ITEM_ID_BASE AND XA.PLANT_ID = SA.PLANT_ID AND XA.DIVISION_ID = SA.DIVISION_ID)
                        WHEN UPPER(SA.PROCESS_GROUP_ORG) = 'CELL' AND SA.ITEM_TYPE <> '제품' THEN (SELECT NVL(MAX(XA.ITEM_ID_PROD), SUBSTR(SA.ITEM_DESCRIPTION, 1, INSTR(SA.ITEM_DESCRIPTION, ' ') - 1)) FROM GT_SCP0085_ASSY_MAP_D XA WHERE XA.ITEM_ID_ASSY = SA.ITEM_ID AND XA.PLANT_ID = SA.PLANT_ID AND XA.DIVISION_ID = SA.DIVISION_ID)
                        WHEN SA.ITEM_TYPE = '반제품' AND SA.FORECAST_INFO_CELL_MODEL IS NULL THEN (SELECT XB.APPLIED_MODEL FROM (SELECT XC.APPLIED_MODEL FROM SCM_MST_ITEM_SN XC WHERE XC.ITEM_ID = SA.ITEM_ID AND XC.APPLIED_MODEL > ' ') XB WHERE ROWNUM = 1)
                        ELSE SA.FORECAST_INFO_CELL_MODEL
                    END AS GPLM_CELL_MODEL
              FROM (SELECT IA.YYYYMM
                         , IA.CUTOFF_DATE AS YYYYMMDD -- TRANSFER_DATE
                         , IA.DIVISION_ID
                         , IA.COMPANY_ID
                         , IA.PLANT_ID
                         , IA.PLANT_NAME
                         , IA.ITEM_ID
                         , IA.ITEM_DESCRIPTION
                         , IA.ITEM_UOM
                         , IA.STORAGE_LOCATION
                         , IA.STORAGE_DESC
                         , IA.UNRESTRICTED_QTY
                         , IA.BLOCKED_STOCK
                         , IA.IN_TRANSIT -- 20220811 추가 : iN-tRANSIT
                         , IA.QUANTITY
                         , IA.AMOUNT
                         , IA.CURRENCY
                         , IA.AMOUNT_KRW
                         , IA.UNIT_PRICE
                         , IA.UNIT_PRICE_KRW
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , IA.QUANTITY AS QUANTITY_XLS
                         , IA.AMOUNT AS AMOUNT_XLS
                         , IA.CURRENCY AS CURRENCY_XLS
                         , IA.AMOUNT_KRW AS AMOUNT_KRW_XLS
                         , IA.UNIT_PRICE AS UNIT_PRICE_XLS
                         , IA.UNIT_PRICE_KRW AS UNIT_PRICE_KRW_XLS
                         , IA.VALUATION_CLASS
                         , IA.PURCHASE_PO
                         , IA.SUPPLIER_CODE
                         , IA.SUPPLIER_NAME
                         , IA.ITEM_TYPE
                         , CASE WHEN IA.ITEM_TYPE = '기타' THEN 'E'
                                WHEN IA.ITEM_TYPE = '반제품' THEN 'H'
                                WHEN IA.ITEM_TYPE = '상품' THEN 'P'
                                WHEN IA.ITEM_TYPE = '원부자재' THEN 'Q'
                                WHEN IA.ITEM_TYPE = '저장품' THEN 'A'
                                WHEN IA.ITEM_TYPE = '제품' THEN 'R'
                                ELSE '-'
                            END AS ITEM_TYPE_CODE /* 원반제구분 */
                           ------------------------------------------------------------------------------------------------------------------------------------------------
                         , CASE WHEN IA.CA_CELL_TYPE LIKE 'CA%' THEN CASE WHEN IA.CA_ITEM_ID_PROD IS NOT NULL AND IA.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품' ELSE IA.CA_PROCESS_GROUP END ELSE IA.PROCESS_GROUP END AS PROCESS_GROUP
                         , CASE WHEN IA.CA_CELL_TYPE LIKE 'CA%' THEN CASE WHEN IA.CA_ITEM_ID_PROD IS NOT NULL AND IA.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품'
                           ------------------------------------------------------------------------------------------------------------------------------------------------
                               ELSE IA.CA_PROCESS_DETAIL END ELSE IA.MATERIAL_GROUP END AS MATERIAL_GROUP
                         , IA.PROCESS_GROUP AS PROCESS_GROUP_ORG /* 자재구분 */
                         , IA.MATERIAL_GROUP AS MATERIAL_GROUP_ORG /* 자재구분상세 */
                         , IA.CA_CELL_TYPE AS CELL_TYPE
                         , IA.CA_ITEM_ID_PROD AS CP_MODEL
                         , CASE WHEN IA.CA_ITEM_ID_PROD IS NOT NULL AND IA.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품' ELSE IA.CA_PROCESS_GROUP END AS CP_PROCESS_GROUP /* 자재구분 */
                         , CASE WHEN IA.CA_ITEM_ID_PROD IS NOT NULL AND IA.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품' ELSE IA.CA_PROCESS_DETAIL END AS CP_MATERIAL_GROUP /* 자재구분상세 */
                           --WHEN DATA.PROCESS_GROUP = 'CELL' THEN DATA.ITEM_ID
                           --ELSE GPLM_CELL_MODEL
                           --  ) AS GPLM_CELL_MODEL	-- 20220613 요청사항
                         , IA.FORECAST_INFO_CELL_MODEL
                         , IA.MDM_PROJECT_NICK_NAME
                         , IA.EXTRA_SPEC
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , CASE WHEN UPPER(IA.PROCESS_GROUP) = 'CELL' THEN 'TYPE_CELL'
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND SUBSTR(IA.ITEM_ID, -2) IN ('-A', '-B', '-C', '-D', '-E', '-F', '-G', '-H', '-I', '-J', '-K', '-R') AND IA.CELL_CF IS NULL THEN 'TYPE_A'
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND SUBSTR(IA.ITEM_ID, -3) IN ('-GG', '-GK') AND IA.CELL_CF IS NULL THEN 'TYPE_G'
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') THEN 'TYPE_PRODUCT'
                                ELSE 'TYPE'
                            END AS ITEM_TYPE_DETAIL
                         , CASE WHEN SUBSTR(IA.ITEM_ID, -2) IN ('-A', '-B', '-C', '-D', '-E', '-F', '-G', '-H', '-I', '-J', '-K', '-R') THEN SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 3)
                                WHEN SUBSTR(IA.ITEM_ID, -3) IN ('-GG', '-GK') THEN SUBSTR(IA.ITEM_ID, 1, LENGTH(IA.ITEM_ID) - 4)
                            END AS ITEM_ID_BASE
                         , CASE WHEN SUBSTR(IA.ITEM_ID, -2) IN ('-A', '-B', '-C', '-D', '-E', '-F', '-G', '-H', '-I', '-J', '-K', '-R') THEN SUBSTR(IA.ITEM_ID, -2)
                                WHEN SUBSTR(IA.ITEM_ID, -3) IN ('-GG', '-GK') THEN SUBSTR(IA.ITEM_ID, -3)
                            END AS ITEM_ID_EX
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , CASE WHEN UPPER(IA.PROCESS_GROUP) = 'CELL' THEN CAST(1 AS BINARY_DOUBLE) /* 20220503 CELL 인 경우 환산계수 = 1 */
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND IA.CELL_CF IS NOT NULL THEN CAST(TO_NUMBER(IA.CELL_CF DEFAULT NULL ON CONVERSION ERROR) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND IA.CELL_CF_BOM IS NOT NULL THEN CAST(IA.CELL_CF_BOM AS BINARY_DOUBLE) -- 20221212 추가 
                                ELSE NULL /* 20221212 Null 로 변경 */ -- 20221028 Default 값은 1   -> 20221212 NUll 로 변경
                            END AS CELL_CONVER_FACTOR
                         , CASE WHEN UPPER(IA.PROCESS_GROUP) = 'CELL' THEN CAST(1 AS BINARY_DOUBLE)
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND IA.CELL_CF IS NOT NULL THEN CAST(TO_NUMBER(IA.CELL_CF DEFAULT NULL ON CONVERSION ERROR) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND IA.CELL_CF_BOM IS NOT NULL THEN CAST(IA.CELL_CF_BOM AS BINARY_DOUBLE) -- 20221212 추가 
                                ELSE NULL -- 20221028 Default 값은 1   -> 20221212 NUll 로 변경
                            END AS CELL_CONVER_FACTOR_XLS
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , CASE WHEN UPPER(IA.PROCESS_GROUP) = 'CELL' THEN CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE)
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND IA.CELL_CF IS NOT NULL THEN CAST(ROUND(CAST(TO_NUMBER(IA.CELL_CF DEFAULT NULL ON CONVERSION ERROR) AS NUMBER(20, 5)) * NVL(IA.QUANTITY, 0), 7) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND IA.CELL_CF_BOM IS NOT NULL THEN CAST(IA.CELL_CF_BOM AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20221212 추가 
                                ELSE CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE)
                            END AS CELL_CONVER_QUANTITY
                         , CASE WHEN UPPER(IA.PROCESS_GROUP) = 'CELL' THEN CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE)
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND IA.CELL_CF IS NOT NULL THEN CAST(ROUND(CAST(TO_NUMBER(IA.CELL_CF DEFAULT NULL ON CONVERSION ERROR) AS NUMBER(20, 5)) * NVL(IA.QUANTITY, 0), 7) AS BINARY_DOUBLE) -- 20220428 GPLM IF 환산계수
                                WHEN IA.ITEM_TYPE IN ('반제품', '제품') AND IA.CELL_CF_BOM IS NOT NULL THEN CAST(IA.CELL_CF_BOM AS BINARY_DOUBLE) * CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE) -- 20221212 추가 
                                ELSE CAST(NVL(IA.QUANTITY, 0) AS BINARY_DOUBLE)
                            END AS CELL_CONVER_QUANTITY_XLS
                           ------------------------------------------------------------------------------------------------------------------------------------------------ 
                         , IA.LEVEL_1_NAME
                         , IA.LEVEL_2_NAME
                         , IA.LEVEL_3_NAME
                         , IA.LEVEL_4_NAME
                         , IA.EE_FLOW_ID AS FLOW_ID
                         , CASE WHEN IA.ITEM_TYPE = '제품' AND IA.PROCESS_GROUP = '모듈/팩' AND IA.MATERIAL_GROUP = 'Module Assembly' THEN IA.FIT_GROUP_CODE1
                                WHEN IA.CELL_GROUP IS NULL AND IA.ITEM_TYPE = '반제품' AND IA.EE_FLOW_ID IS NOT NULL THEN IA.FIT_GROUP_CODE1
                                ELSE IA.CELL_GROUP
                            END AS CELL_GROUP
                         , CASE WHEN IA.ITEM_TYPE = '제품' AND IA.PROCESS_GROUP = '모듈/팩' AND IA.MATERIAL_GROUP = 'Module Assembly' THEN IA.FIT_GROUP_CODE2
                                WHEN IA.CELL_GROUP IS NULL AND IA.ITEM_TYPE = '반제품' AND IA.EE_FLOW_ID IS NOT NULL THEN IA.FIT_GROUP_CODE2
                                ELSE IA.PACK_GROUP
                            END AS PACK_GROUP
                         , IA.CELL_CF
                         , IA.CELL_CF_BOM
                         , IA.TARGET_CELL
                         , CASE WHEN IA.CELL_CF IS NULL AND IA.CELL_CF_BOM > 0 THEN 'Y' ELSE NULL END AS USE_CELL_CF_BOM
                         , IA.EX_TO_BAMT
                         , IA.ERP_DIV
                           -- [CSR:E20251114-001566] ENDING INVENTORY UI 내 ERP DIV 추가 요청건
                         , IA.PROFIT_CENTER_CODE -- ATTRIBUTE3정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                         , IA.PROFIT_CENTER -- ATTRIBUTE4정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건				
                      FROM (SELECT /*+ USE_HASH(E) USE_HASH(F) USE_HASH(G) */ IB.YYYYMM
                                 , IB.CUTOFF_DATE
                                 , IB.DIVISION_ID
                                 , IB.COMPANY_ID
                                 , IB.PLANT_ID
                                 , IB.PLANT_NAME
                                 , IB.ITEM_ID
                                 , IB.ITEM_DESCRIPTION
                                 , IB.ITEM_UOM
                                 , IB.STORAGE_LOCATION
                                 , IB.STORAGE_DESC
                                 , IB.QUANTITY
                                 , IB.AMOUNT
                                 , IB.CURRENCY
                                 , IB.AMOUNT_KRW
                                 , IB.UNIT_PRICE
                                 , IB.UNIT_PRICE_KRW
                                 , IB.VALUATION_CLASS
                                 , IB.PURCHASE_PO
                                 , IB.SUPPLIER_CODE
                                 , IB.SUPPLIER_NAME
                                 , IB.ITEM_TYPE
                                 , IB.PROCESS_GROUP
                                 , IB.MATERIAL_GROUP
                                 , IB.FORECAST_INFO_CELL_MODEL
                                 , IB.MDM_PROJECT_NICK_NAME
                                 , IB.EXTRA_SPEC
                                 , IB.LEVEL_1_NAME
                                 , IB.LEVEL_2_NAME
                                 , IB.LEVEL_3_NAME
                                 , IB.LEVEL_4_NAME
                                 , IB.CELL_GROUP
                                 , IB.PACK_GROUP
                                 , IB.UNRESTRICTED_QTY
                                 , IB.BLOCKED_STOCK
                                 , IB.IN_TRANSIT
                                 , IB.CELL_CF
                                 , IB.TARGET_CELL
                                 , IB.CELL_CF_BOM
                                 , IB.EX_TO_BAMT
                                 , IB.ERP_DIV
                                 , IB.PROFIT_CENTER_CODE
                                 , IB.PROFIT_CENTER
                                 , E.GROUP_CODE1 AS FIT_GROUP_CODE1
                                 , E.GROUP_CODE2 AS FIT_GROUP_CODE2
                                 , F.FLOW_ID AS EE_FLOW_ID
                                 , G.CELL_TYPE AS CA_CELL_TYPE
                                 , G.ITEM_ID_PROD AS CA_ITEM_ID_PROD
                                 , G.PROCESS_GROUP AS CA_PROCESS_GROUP
                                 , G.PROCESS_DETAIL AS CA_PROCESS_DETAIL
                              FROM (SELECT /*+ USE_HASH(B) USE_HASH(C) USE_HASH(D) USE_HASH(E) */ '‘'||SUBSTR(A.YYYYMM, 3, 2)||'.'||SUBSTR(A.YYYYMM, -2) AS YYYYMM /* 보고시점 */
                                           /* 보고시점 */
                                         , A.YYYYMM AS YYYYMM_DATA
                                         , SUBSTR(A.CUTOFF_DATE, 3, 2)||'.'||SUBSTR(A.CUTOFF_DATE, 5, 2)||'.'||SUBSTR(A.CUTOFF_DATE, -2) AS CUTOFF_DATE
                                         , A.DIVISION_ID
                                         , A.COMPANY_ID
                                         , A.PLANT_ID
                                           --, P.PLANT_NAME-- 
                                         , (SELECT MAX(XA.PLANT_NAME)
                                              FROM GT_SCP0085_SITE XA
                                             WHERE XA.PLANT_ID = A.PLANT_ID) AS PLANT_NAME
                                         , A.ITEM_ID
                                         , A.ITEM_DESCRIPTION
                                         , A.ITEM_UOM
                                         , A.STORAGE_LOCATION
                                         , A.STORAGE_DESC
                                         , A.QUANTITY
                                         , A.AMOUNT
                                         , A.CURRENCY
                                         , A.AMOUNT_KRW
                                         , A.UNIT_PRICE
                                         , A.UNIT_PRICE_KRW
                                         , A.VALUATION_CLASS
                                         , A.PURCHASE_PO
                                         , A.SUPPLIER_CODE
                                         , A.SUPPLIER_NAME
                                         , CASE WHEN A.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품'
                                                WHEN A.VALUATION_CLASS IN ('3100', '3109') AND B.ITEM_TYPE = '원부자재' THEN '상품'
                                                ELSE B.ITEM_TYPE
                                            END AS ITEM_TYPE /* 원반제구분 */
                                           /* 원반제구분 */
                                         , CASE WHEN A.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품' ELSE B.PROCESS_GROUP END AS PROCESS_GROUP /* 자재구분 */
                                         , CASE WHEN A.VALUATION_CLASS IN ('3020', '3030', '3040') THEN '저장품'
                                           --, (CASE WHEN S1.ITEM_TYPE = N'반제품' AND MI.FORECAST_INFO_CELL_MODEL IS NULL THEN 
                                           --																				(SELECT TOP 1 X2.APPLIED_MODEL
                                           --																				   FROM SCM_MST_ITEM_SN X2 WITH(NOLOCK) 
                                           --																				  WHERE X2.ITEM_ID = A.ITEM_ID
                                           --																					AND X2.APPLIED_MODEL IS NOT NULL
                                           --	 ELSE MI.FORECAST_INFO_CELL_MODEL
                                           --END)							AS GPLM_CELL_MODEL
                                           --, MI.FORECAST_INFO_CELL_PACK_COUNT	AS CELL_CONVER_FACTOR	--GPLM셀환산계수
                                           --, (ISNULL(MI.FORECAST_INFO_CELL_PACK_COUNT,0) * ISNULL(A.QUANTITY,0) )		AS CELL_CONVER_QUANTITY	-- 셀 환산수량(GPLM 셀 환산계수 * 재고수량)	
                                               ELSE B.PROCESS_DETAIL END AS MATERIAL_GROUP /* 자재구분상세 */
                                         , D.FORECAST_INFO_CELL_MODEL
                                         , D.NICK_NAME AS MDM_PROJECT_NICK_NAME
                                         , D.SCP_EXTRA_SPEC AS EXTRA_SPEC
                                         , B.LEVEL_1_NAME
                                         , B.LEVEL_2_NAME
                                         , B.LEVEL_3_NAME
                                         , B.LEVEL_4_NAME
                                         , C.GROUP_CODE1 AS CELL_GROUP
                                         , C.GROUP_CODE2 AS PACK_GROUP
                                         , A.UNRESTRICTED_QTY /* 20220811 추가 : 가용재고 */
                                           -- 20220811 추가 : 가용재고
                                         , A.BLOCKED_STOCK /* 20220811 추가 : 보류재고 */
                                           -- 20220811 추가 : 보류재고
                                         , A.IN_TRANSIT /* 20220811 추가 : In-Transit */
                                           -- 20220811 추가 : iN-tRANSIT
                                         , E.CELL_CF
                                         , E.TARGET_CELL
                                         , (SELECT XB.CELL_CF_BOM
                                              FROM GT_SCP0085_CF_BOM XB
                                             WHERE XB.CHILD_ITEM_ID = A.ITEM_ID
                                               AND XB.PLANT_ID      = A.PLANT_ID
                                               AND XB.MODEL_ID      = E.TARGET_CELL) AS CELL_CF_BOM
                                         , CASE WHEN A.CURRENCY = 'KRW' THEN '1'
                                           -----------------------------------------------------------------
                                           -- LEFT JOIN SCM_PLANT_M_SN P WITH(NOLOCK)
                                           --ON A.DIVISION_ID	= P.DIVISION_ID
                                           --  AND A.PLANT_ID		= P.PLANT_ID
                                           -----------------------------------------------------------------
                                           -----------------------------------------------------------------
                                           -- LEFT JOIN SCM_MST_ITEM_CLASS_M IC WITH(NOLOCK)
                                           --ON MI.ITEM_CLASS = IC.CLASS_ID
                                           -----------------------------------------------------------------
                                           ----------------------------------------------------------
                                           ----------------------------------------------------------
                                               ELSE A.ATTRIBUTE9 END AS EX_TO_BAMT
                                         , A.ATTRIBUTE11 AS ERP_DIV
                                           -- ATTRIBUTE11정보 [CSR:E20251114-001566] ENDING INVENTORY UI 내 ERP DIV 추가 요청건
                                         , A.ATTRIBUTE3 AS PROFIT_CENTER_CODE -- ATTRIBUTE3정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                                         , A.ATTRIBUTE4 AS PROFIT_CENTER -- ATTRIBUTE4정보 E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                                      FROM SCP_ANL_MONTH_END_STOCK_R_D A
                                         , GT_SCP0085_SI B
                                         , SCP_MST_FINAL_ITEM C
                                         , SCM_MST_ITEM_SN D
                                         , GT_SCP0085_CELL_CF E
                                     WHERE B.ITEM_ID(+) = A.ITEM_ID
                                       AND C.DIVISION_ID(+) = A.DIVISION_ID
                                       AND C.ITEM_ID(+) = A.ITEM_ID
                                       AND D.COMPANY_ID(+) = A.COMPANY_ID
                                       AND D.DIVISION_ID(+) = A.DIVISION_ID
                                           --AND P.SITE_ID		= MI.SITE_ID
                                       AND D.ITEM_ID(+) = A.ITEM_ID
                                       AND E.ITEM_ID(+) = A.ITEM_ID
                                       AND A.CUTOFF_DATE = V_YYYYMMDD
                                           /* /* E20260112-000418 PROFIT CENTER DIV 추가 요청건 * / */
                                       AND (TRIM(V_DIVISION_ID) IS NULL OR UPPER(V_DIVISION_ID) = 'ALL'   OR (A.DIVISION_ID IS NOT NULL AND INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_DIVISION_ID)), ' *, *', ',')||',', ','||A.DIVISION_ID||',') > 0))
                                       AND (TRIM(V_PLANT_ID) IS NULL OR UPPER(V_PLANT_ID) = 'ALL'   OR (A.PLANT_ID IS NOT NULL AND INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_PLANT_ID)), ' *, *', ',')||',', ','||A.PLANT_ID||',') > 0))
                                       AND (TRIM(V_ITEM_ID) IS NULL OR UPPER(V_ITEM_ID) = 'ALL'
                                               OR EXISTS (SELECT 1
                                                            FROM TABLE(STRING_SPLIT(V_ITEM_ID, ',')) XS
                                                           WHERE TRIM(XS.COLUMN_VALUE) IS NOT NULL
                                                             AND (UPPER(A.ITEM_ID) LIKE '%'||UPPER(TRIM(XS.COLUMN_VALUE))||'%' OR UPPER(NVL(D.NICK_NAME, C.NICK_NAME)) LIKE '%'||UPPER(TRIM(XS.COLUMN_VALUE))||'%')))
                                           /* E20260112-000418 PROFIT CENTER DIV 추가 요청건 */
                                           -- E20260112-000418 ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
                                       AND (TRIM(V_PROFIT_CENTER) IS NULL OR UPPER(TRIM(V_PROFIT_CENTER)) = 'ALL'
                                               OR (A.ATTRIBUTE3 IS NOT NULL AND INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_PROFIT_CENTER)), ' *, *', ',')||',', ','||A.ATTRIBUTE3||',') > 0))) IB
                                 , (SELECT DIVISION_ID
                                         , ITEM_ID
                                         , GROUP_CODE1
                                         , GROUP_CODE2
                                      FROM SCP_MST_FINAL_ITEM) E
                                 , (SELECT FLOW_ID
                                         , ITEM_ID
                                         , COMPANY_ID
                                         , DIVISION_ID
                                      FROM SCM_MST_ITEM_SN
                                           --                                     WHERE DIVISION_ID = '81'
                                     WHERE DIVISION_ID = '81'
                                       AND (FLOW_ID LIKE '%A7000%' OR FLOW_ID LIKE '%A8000%' OR FLOW_ID LIKE '%A5000%' OR FLOW_ID LIKE '%E2000%')
                                       AND (TRIM(V_DIVISION_ID) IS NULL OR UPPER(V_DIVISION_ID) = 'ALL' OR INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_DIVISION_ID)), ' *, *', ',')||',', ',81,') > 0)) F
                                 , GT_SCP0085_ASSY_MAP G
                             WHERE E.DIVISION_ID(+) = IB.DIVISION_ID
                               AND E.ITEM_ID(+) = IB.TARGET_CELL
                               AND F.DIVISION_ID(+) = IB.DIVISION_ID
                               AND F.COMPANY_ID(+) = IB.COMPANY_ID
                               AND F.ITEM_ID(+) = IB.ITEM_ID
                               AND G.DIVISION_ID(+) = IB.DIVISION_ID
                               AND G.PLANT_ID(+) = IB.PLANT_ID
                               AND G.ITEM_ID_ASSY(+) = IB.ITEM_ID
                               AND G.RANK_NO(+) = 1) IA
                     WHERE (TRIM(V_ITEM_TYPE) IS NULL OR UPPER(TRIM(V_ITEM_TYPE)) = 'ALL'
                               OR INSTR(','||REGEXP_REPLACE(TRIM(UPPER(V_ITEM_TYPE)), ' *, *', ',')||',', ','|| CASE WHEN IA.ITEM_TYPE = '기타' THEN 'E'
                                                                                                                     WHEN IA.ITEM_TYPE = '반제품' THEN 'H'
                                                                                                                     WHEN IA.ITEM_TYPE = '상품' THEN 'P'
                                                                                                                     WHEN IA.ITEM_TYPE = '원부자재' THEN 'Q'
                                                                                                                     WHEN IA.ITEM_TYPE = '저장품' THEN 'A'
                                                                                                                     WHEN IA.ITEM_TYPE = '제품' THEN 'R' --                                              ELSE '-'
                                                                                                                     ELSE 'BLANKS'
                                                                                                                 END||',') > 0)) SA
             --  2026.11.27 AJS (START)
             ORDER BY NLSSORT(TRANSLATE(SA.DIVISION_ID, ' !"#$%&()*,./:;?@[\]^_`{|}~+<=>''-', CHR(1)||CHR(2)||CHR(3)||CHR(4)||CHR(5)||CHR(6)||CHR(7)||CHR(8)||CHR(9)||CHR(10)||CHR(11)||CHR(12)||CHR(13)||CHR(14)||CHR(15)||CHR(16)||CHR(17)||CHR(18)||CHR(19)||CHR(20)||CHR(21)||CHR(22)||CHR(23)||CHR(24)||CHR(25)||CHR(26)||CHR(27)||CHR(28)||CHR(29)||CHR(30)||CHR(31)), 'NLS_SORT=BINARY_CI')
                    , NLSSORT(TRANSLATE(SA.PLANT_ID, ' !"#$%&()*,./:;?@[\]^_`{|}~+<=>''-', CHR(1)||CHR(2)||CHR(3)||CHR(4)||CHR(5)||CHR(6)||CHR(7)||CHR(8)||CHR(9)||CHR(10)||CHR(11)||CHR(12)||CHR(13)||CHR(14)||CHR(15)||CHR(16)||CHR(17)||CHR(18)||CHR(19)||CHR(20)||CHR(21)||CHR(22)||CHR(23)||CHR(24)||CHR(25)||CHR(26)||CHR(27)||CHR(28)||CHR(29)||CHR(30)||CHR(31)), 'NLS_SORT=BINARY_CI')
                    , NLSSORT(TRANSLATE(SA.ITEM_ID, ' !"#$%&()*,./:;?@[\]^_`{|}~+<=>''-', CHR(1)||CHR(2)||CHR(3)||CHR(4)||CHR(5)||CHR(6)||CHR(7)||CHR(8)||CHR(9)||CHR(10)||CHR(11)||CHR(12)||CHR(13)||CHR(14)||CHR(15)||CHR(16)||CHR(17)||CHR(18)||CHR(19)||CHR(20)||CHR(21)||CHR(22)||CHR(23)||CHR(24)||CHR(25)||CHR(26)||CHR(27)||CHR(28)||CHR(29)||CHR(30)||CHR(31)), 'NLS_SORT=BINARY_CI');
             --  2026.11.27 AJS (END)

        P_OPEN_SUCCESS(O_RESULT_CURSOR);
    EXCEPTION
        WHEN OTHERS THEN
            P_WRITE_ERROR_LOG('SCP0085_GET_ENDING_INVENTORY_DAILY', SQLERRM);
            P_OPEN_ERROR(SUBSTR(SQLERRM, 1, 4000), O_RESULT_CURSOR);
    -------------------------------------------------------------------------------------------
    -- DROP #TMP
    -------------------------------------------------------------------------------------------
    END P_SCP0085_GET_ENDING_INVENTORY_DAILY;

    PROCEDURE P_SCP0085_GET_SEARCH_INFO
    (
        P_YYYYMMDD          IN  VARCHAR2
      , O_RC1               OUT SYS_REFCURSOR
      , O_RESULT_CURSOR     OUT SYS_REFCURSOR
    )
    IS
        /*
 * Program ID   : SCP0085_GET_SEARCH_INFO
 * Description  : ENDING INVENTORY UI 조회조건 추가.
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2025/07/25   YMH    			E20260112-000418     ENDING INVENTORY UI 내 PROFIT CENTER DIV 추가 요청건
 *
 *
 *
 *
 * [SCP0085_GET_SEARCH_INFO] '20251202'
 */
        V_YYYYMMDD          VARCHAR2(32 CHAR) := TRIM(P_YYYYMMDD);
    BEGIN
        IF LENGTH(V_YYYYMMDD) = 6 THEN
            OPEN O_RC1 FOR
                SELECT DIVISION_ID
                     , PLANT_ID
                     , ATTRIBUTE3 AS CODE
                     , ATTRIBUTE3||' '||ATTRIBUTE4 AS NAME
                  FROM SCP_ANL_MONTH_END_STOCK_R
                 WHERE YYYYMM = V_YYYYMMDD
                   AND DIVISION_ID IS NOT NULL
                 GROUP BY DIVISION_ID
                        , PLANT_ID
                        , ATTRIBUTE3
                        , ATTRIBUTE4;
        ELSE
            OPEN O_RC1 FOR
                SELECT DIVISION_ID
                     , PLANT_ID
                     , ATTRIBUTE3 AS CODE
                     , ATTRIBUTE3||' '||ATTRIBUTE4 AS NAME
                  FROM SCP_ANL_MONTH_END_STOCK_R_D
                 WHERE CUTOFF_DATE = V_YYYYMMDD
                   AND DIVISION_ID IS NOT NULL
                 GROUP BY DIVISION_ID
                        , PLANT_ID
                        , ATTRIBUTE3
                        , ATTRIBUTE4;
        END IF;

        P_OPEN_SUCCESS(O_RESULT_CURSOR);
    EXCEPTION
        WHEN OTHERS THEN
            P_WRITE_ERROR_LOG('SCP0085_GET_SEARCH_INFO', SQLERRM);
            P_OPEN_ERROR(SUBSTR(SQLERRM, 1, 4000), O_RESULT_CURSOR);
    END P_SCP0085_GET_SEARCH_INFO;

END PKG_SCP0085;