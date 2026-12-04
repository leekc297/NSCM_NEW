PROCEDURE PR_SSP_ANL_SHIP_PLAN_CUTOFF
(
      P_COMPANY_ID              IN  VARCHAR2
    , P_PLAN_START_YYYYMMDD     IN  VARCHAR2
    , R_ERROR_MSG               OUT VARCHAR2
)
/*
 * Program ID   : PR_SSP_ANL_SHIP_PLAN_CUTOFF
 * Description  : SHIP_PLAN cutoff정보 생성(법인별 당일재고 생성후 전일 PLAN정보  cutoff 생성)   
 * OutTable     :
 * Execute      : PR_SSP_PLN_SHIP_PLAN_CUTOFF 에서 호출 
 * AS-IS        : LGCE_SCMPROD.dbo.PR_SSP_ANL_SHIP_PLAN_CUTOFF  (원본 Job: JOB.PR_SSP_PLN_SHIP_PLAN_81_82 / Step 1 -> PR_SSP_PLN_SHIP_PLAN_CUTOFF 에서 호출)
 * Job          : Oracle Job 등록 없음 (RealTime 할당 2026-10-23 협의 : SP 변환만)
 * Parameters   : P_COMPANY_ID           IN   VARCHAR2  법인 (SSP_MST_SHIP_PLAN_SCHEDULE.COMPANY_ID)
 *                P_PLAN_START_YYYYMMDD  IN   VARCHAR2  기준일 YYYYMMDD (호출부는 계획시작일 - 1 = CUTOFF_DATE 전달)
 *                R_ERROR_MSG            OUT  VARCHAR2  오류 메시지 (정상 NULL / 오류 시 SQLERRM, 원본 RETURN -1 대응)
 * Source Tables: SCM_MST_DIVISION, DM_PLN_SHIPMENT_REQ, SCP_MST_BOD_N_V, SSP_ANL_SHIP_CONFIRM, SCM_ADM_LOOKUP_MASTER_DETAIL,
 *                SCM_DNM_CELL_INHOUSE_PLAN_SN, SCM_MST_SITE, SSP_DNM_FP_PLAN_FROZEN, SCP_ANL_PRODUCTION_PLAN, SCP_PLAN_VERSION_V,
 *                SCM_SYS_CALENDAR_M, SSP_DNM_GMES_STOCK_81_82, SSP_DNM_ESS_PACKER_STOCK_V, SSP_ANL_OWMS_STOCK_C2,
 *                SCP_MST_SHIPMENT_LOT_SIZE, SCP_MST_FINAL_ITEM, SSP_ANL_HOLD_STOCK
 * Target Tables: SSP_ANL_SHIP_PLAN_C (COMPANY_ID + PLAN_START_YYYYMMDD 단위 DELETE 후 INSERT)
 *                SSP_ANL_HOLD_STOCK  (법인 PLANT 사이트 + 기준일 SP/1 DELETE 후 기준일+1 로 INSERT, 40 사업부 제외)
 *                작업 GTT : GT_SSP_ANL_SHIP_PLAN_C (#tmp_SSP_ANL_SHIP_PLAN_C), GT_SSP_ANL_HOLD_STOCK (#tmp_SSP_ANL_HOLD_STOCK)
 * Logic        :
 *   1. 81·82 사업부 목록, 데이터 기간(기준일 ~ +56일) 산출
 *   2. MEASURE 생성 : SHIP_REQ(출하요청) -> SHIP_PLAN(확정 + 프로즌 이후 요청) -> INTN_MOVEMENT(법인간 이동)
 *      -> PROD_PLAN(FP 생산 + ESS Packer + A/S 입고) . FP 자동생성 대상(FP_AUTO_SHIP_FROM_TO)은 제외
 *   3. 없는 MEASURE·일자 0 채움, WH_STOCK(BOH + 누적 증감), BALANCE(재고 - 출하), CONTAINER(LOT 수)
 *   4. SSP_ANL_SHIP_PLAN_C 교체 적재, HOLD 재고를 다음 기준일로 이월
 *   5. 오류 시 R_ERROR_MSG 반환 (트랜잭션 제어는 호출부)
 * Conversion   : #tmp -> GTT(진입부 DELETE, TRUNCATE 미사용), WITH(CTE) -> 인라인 뷰, LEFT JOIN -> (+),
 *                DELETE..FROM JOIN -> WHERE EXISTS, TOP 1 -> FETCH FIRST + DESC NULLS LAST,
 *                DATE 컬럼 CONVERT(..,112) 비교 -> DATE 범위 조건, STUFF(FOR XML) -> LISTAGG(+SUBSTR 100),
 *                FN_LIST_LOOKUP_VALUE/UF_FX_STRING_SPLIT -> TABLE() 컬렉션, CATCH RETURN -1 -> R_ERROR_MSG
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.10.07   juhlee         Initial Release [PJ20189106} 전지.GSCM 고도화 이행 PROJECT
 *                             소형 출하PSI 화면용 DATA생성 
	<MEASURE>  
	[S]SHIP_REQ(Shipment Request)       : MKT 담당자가 출하요청한 수량 + 법인간 (SCP FN PLAN)        
	[S]SHIP_PLAN(Shipment Plan)         : 출하 확정 수량 + SHIP_REQ 
	[S]INTN_MOVEMENT(Internal movement) : 법인간 이동 	  
	[S]CONTAINER(Container Qty)         : SHIP_PLAN/LOT수량 (정수)   
	[P]PROD_PLAN(Production)            : FP 특성계획
	[I]WH_STOC(Warehouse Stock)         : 당일 WH_STOC = EPR재고수량 , 익일 WH_STOC = 전일 WH_STOC + 전일 PROD_PLAN - 전일SHIP_PLAN - 전일INTN_MOVEMENT     
	[I]BALANCE(Balance)                 : 당일 Balance :  당일Warehouse Stock - 당일 Shipment Plan 
 * 2019.10.17   juhlee         Pack 생산 창고 추가 CMA_BMA BOH수량에 추가  (requested by 김광희) 
 * 2019.10.28   juhlee         EPR재고수량에  MES Available 수량 더함 
                               (MES Available수량= Total 수량 - OQC NG수량-  MES/QMS Hold수량) 
 * 2019.10.29   juhlee         항차고려한 ETA 산춫 [PJ20189106] 전지.GSCM 고도화 이행 
 * 2019.11.05	juhlee		   Container Lot Size 로직 수정(CMI일경우 운송모드 TRUCK, 그외 SEA) 
 * 2020.01.21   juhlee         [C20200121-000352]  ESS Packer출하 적용 
                                - [C20200121-000352]-1 : ESS Packer 재고 적용(SSP_DNM_ESS_PACKER_STOCK_V) 
                                - [C20200121-000352]-3 : Production Plan Measure에 Paker생산계획 추가(SCP_ANL_PRODUCTION_PLAN 의 PROD_PLAN_AMEND measure) 
 * 2020.03.17   juhlee	       BOH 수량에 CMA_BMA 제외 (requested by 김광희)
 * 2020.09.21   KIM BOK KI     INCOTERMS COLUMN 변경(INCOTERMS -> SSP_INCOTERMS)
 * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
 * 2022.02.08   SSP Pjt.       SSP_DNM_MES_STOCK_81_82 -> SSP_DNM_GMES_STOCK_81_82
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2022.04.23   SSP Pjt.       C20220419-000607 / SSP~oWMS 사외창고 재고 I/F개선 요청
 * 2024.10.01   KHJ            NERP_SSP
 * 2026.03.05	강주용		   E20260305-001301 프로즌구간을 주차로 관리할때 계획구간 생성 오류 수정
 * 2026.07.13	강주용		   [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경
 * 2026.08.13	강주용		   [E20260811-000692] ESMI AZ 링크 2호기 생산계획 받아오지 못하는 현상 처리
 * 2026.10.26   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 2026.11.30   ZIONEX       BOD 가 없는 행이 있으면 오류 처리(BOD_ID 가 '/' 로 저장되지 않게 함)
 * 2026.12.03   ZIONEX       속도 개선 : WH_STOCK, BALANCE 스칼라 서브쿼리 -> 누계(분석함수), 사전 합계 외부조인
 */
IS

    V_COMPANY_ID            VARCHAR2(30 CHAR);   /* 속도개선을 위해 별도 DECLARE , SET설정 */

    /* LOG 용 변수 설정 */
    V_BATCH_USER            VARCHAR2(150 CHAR) := 'scp_batch';

    V_APP_TYPE              VARCHAR2(8 CHAR)   := 'SSP';   /* E20260305-001301 프로즌구간을 주차로 관리할때 계획구간 생성 오류 수정 */

    V_PLAN_START_YYYYMMDD   VARCHAR2(8 CHAR);

    V_DIVISION_ID           VARCHAR2(100 CHAR);

    /* DATA 생성 FROM ~ TO */
    V_DATA_START_YYYYMMDD   VARCHAR2(8 CHAR);
    V_DATA_END_YYYYMMDD     VARCHAR2(8 CHAR);

    /* 원본 CONVERT(VARCHAR, DATEADD(D, -1, CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112) 등 반복식 선계산 */
    V_PREV_YYYYMMDD         VARCHAR2(8 CHAR);
    V_NEXT_YYYYMMDD         VARCHAR2(8 CHAR);
    D_DATA_START            DATE;
    D_DATA_END              DATE;
    D_PREV_DATE             DATE;

    V_X_MEASURE             VARCHAR2(100 CHAR);

BEGIN

    V_COMPANY_ID          := P_COMPANY_ID;
    V_PLAN_START_YYYYMMDD := P_PLAN_START_YYYYMMDD;

    BEGIN

        /* --  SET     @v_division_id =  '81,82' ; -- 자동차(81),ESS(82) 만 사용
           원본 STUFF((SELECT ',' + DIVISION_ID ... FOR XML PATH ('')), 1, 1, '') -> LISTAGG
           원본 변수 NVARCHAR(100) 대입 시 초과분 잘림 -> SUBSTR(..., 1, 100) */
        SELECT SUBSTR(LISTAGG(DIVISION_ID, ',') WITHIN GROUP (ORDER BY DIVISION_ID), 1, 100)
          INTO V_DIVISION_ID
          FROM SCM_MST_DIVISION
         WHERE VALID_YN = 'Y'
           AND ATTRIBUTE3 IN ('81', '82');

        V_DATA_START_YYYYMMDD := V_PLAN_START_YYYYMMDD;
        V_DATA_END_YYYYMMDD   := TO_CHAR(TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD') + 56, 'YYYYMMDD');   /* 8주(56일) */
        V_PREV_YYYYMMDD       := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD');
        V_NEXT_YYYYMMDD       := TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 1, 'YYYYMMDD');
        D_DATA_START          := TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD');
        D_DATA_END            := TO_DATE(V_DATA_END_YYYYMMDD, 'YYYYMMDD');
        D_PREV_DATE           := TO_DATE(V_PREV_YYYYMMDD, 'YYYYMMDD');

        /* -------------------------------------------------------------------------------------------------------------
           2. MEASURE별 Data생성
           -------------------------------------------------------------------------------------------------------------
           temp 테이블 생성 : Measure까지 생성후 마지막에 한번에 입력하기 위해서
           (MSSQL #tmp_SSP_ANL_SHIP_PLAN_C -> Oracle GTT GT_SSP_ANL_SHIP_PLAN_C, 진입부 DELETE 로 초기화) */
        DELETE
          FROM GT_SSP_ANL_SHIP_PLAN_C;

        /* -------------------------------------------------------------------------------------------------------------
           2-1. [S]SHIP_REQ(Shipment Request)    : 출하요청 수량 (DM_PLN_SHIPMENT_REQ)
           ------------------------------------------------------------------------------------------------------------- */
        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , ROUTE_ID
             , INCOTERMS
             , TRANSPORT_MODE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CONFIRM_FLAG
             , CONFIRM_ID
             , REQUESTOR )
        SELECT R.DIVISION_ID
             , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, R.PLANT_SITE_ID, 'COMPANY_ID')  AS COMPANY_ID
             , V_PLAN_START_YYYYMMDD                                              AS PLAN_START_YYYYMMDD
             , R.ITEM_ID
             , R.PLANT_SITE_ID
             , R.SCM_SITE_ID
             , R.MEASURE
             , R.YYYYMMDD
             , B.BOD_ID
             , SUM(R.QTY)                                                         AS QTY
             , B.ROUTE_ID
             /* ,R.INCOTERMS
                2020.09.16  INCOTERMS-> SSP_INCOTERMS 로 COLUMN 변경 */
             , NVL(B.SSP_INCOTERMS, R.INCOTERMS)                                  AS INCOTERMS   /* R.INCOTERMS */
             , R.TRANSPORT_MODE
             , R.PROJECT_CODE
             , R.FCST_TYPE
             , R.YYYYMMDD                                                         AS FCST_ETD_DATE
             /* ,CONVERT(VARCHAR, DATEADD(D, MIN(B.LT_TOTAL), CONVERT(DATETIME, R.YYYYMMDD ,112)) ,112)   AS FCST_ETA_DATE */
             , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD)           AS FCST_ETA_DATE
             , R.YYYYMMDD                                                         AS ETD_DATE
             /* ,CONVERT(VARCHAR, DATEADD(D, MIN(B.LT_TOTAL), CONVERT(DATETIME, R.YYYYMMDD ,112)) ,112)   AS ETA_DATE */
             , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD)           AS ETA_DATE
             , NULL                                                               AS CONFIRM_FLAG
             , '-'                                                                AS CONFIRM_ID
             , MAX(R.LAST_UPDATED_BY)                                             AS REQUESTOR
          FROM DM_PLN_SHIPMENT_REQ R
             , SCP_MST_BOD_N_V B
         WHERE B.DIVISION_ID(+) = R.DIVISION_ID
           AND B.FROM_SITE(+)   = R.PLANT_SITE_ID
           /* AND B.TO_SITE      = R.SCM_SITE_ID */
           AND B.BOD_ID(+)      = R.BOD_ID
           /* AND B.INCOTERMS    = R.INCOTERMS
              AND B.TRANSPORT_MODE =R.TRANSPORT_MODE */
           AND R.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           /* START [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경
              FP PROD 자동생성 항목 제외 */
           AND NOT EXISTS (SELECT 1
                             FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
                            WHERE L.LOOKUP_TYPE = 'FP_AUTO_SHIP_FROM_TO'
                              AND L.VALID_YN    = 'Y'
                              AND L.SEGMENT1    = R.DIVISION_ID
                              AND L.SEGMENT2    = R.PLANT_SITE_ID
                              AND L.SEGMENT4    = R.ITEM_ID)
           /* END [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경 */
           AND R.MEASURE = 'SHIP_REQ'
           AND R.YYYYMMDD >= V_PLAN_START_YYYYMMDD
           AND R.YYYYMMDD <  V_DATA_END_YYYYMMDD
           AND FN_GET_SSP_SITE_INFO(R.DIVISION_ID, R.PLANT_SITE_ID, 'COMPANY_ID') = V_COMPANY_ID
         GROUP BY R.DIVISION_ID
                , R.ITEM_ID
                , R.PLANT_SITE_ID
                , R.SCM_SITE_ID
                , R.MEASURE
                , R.YYYYMMDD
                , B.BOD_ID
                , B.ROUTE_ID
                /* ,R.INCOTERMS */
                , NVL(B.SSP_INCOTERMS, R.INCOTERMS)
                , R.TRANSPORT_MODE
                , R.PROJECT_CODE
                , R.FCST_TYPE;

        /* -------------------------------------------------------------------------------------------------------------
           2-2. [S]SHIP_PLAN(Shipment Plan): 출하확정 + 출하요청 (확정구간 : SCM_MST_SITE.SHIP_FROZEN)
           -------------------------------------------------------------------------------------------------------------
                확정구간 : 출하확정(SSP_ANL_SHIP_CONFIRM)
                확정구간 이후 : 하확정(SSP_ANL_SHIP_CONFIRM) + 출하요청(DM_PLN_SHIPMENT_REQ)
           ------------------------------------------------------------------------------------------------------------- */
        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , ROUTE_ID
             , INCOTERMS
             , TRANSPORT_MODE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CONFIRM_FLAG
             , CONFIRM_ID
             , REQUESTOR )
        SELECT X.DIVISION_ID
             , V_COMPANY_ID              AS COMPANY_ID
             , V_PLAN_START_YYYYMMDD     AS PLAN_START_YYYYMMDD
             , X.ITEM_ID
             , X.FROM_SITE
             , X.TO_SITE
             , 'SHIP_PLAN'               AS MEASURE
             , X.YYYYMMDD
             , X.BOD_ID
             , SUM(X.QTY)                AS QTY
             , X.ROUTE_ID
             , X.INCOTERMS
             , X.TRANSPORT_MODE
             , X.PROJECT_CODE
             , X.FCST_TYPE
             , X.FCST_ETD_DATE
             , X.FCST_ETA_DATE
             , X.ETD_DATE
             , X.ETA_DATE
             , X.CONFIRM_FLAG
             , X.CONFIRM_ID
             , X.REQUESTOR
          FROM (SELECT C.DIVISION_ID
                     , C.ITEM_ID
                     , C.FROM_SITE
                     , C.TO_SITE
                     , C.YYYYMMDD
                     , C.BOD_ID
                     , C.QTY
                     , C.ROUTE_ID
                     /* ,C.INCOTERMS
                        2020.09.16  INCOTERMS-> SSP_INCOTERMS 로 COLUMN 변경 */
                     , NVL(B.SSP_INCOTERMS, C.INCOTERMS)  AS INCOTERMS   /* R.INCOTERMS */
                     , C.TRANSPORT_MODE
                     , C.PROJECT_CODE
                     , C.FCST_TYPE
                     , C.FCST_ETD_DATE
                     , C.FCST_ETA_DATE
                     , C.ETD_DATE
                     , C.ETA_DATE
                     , 'Y'                                AS CONFIRM_FLAG
                     , C.CONFIRM_ID
                     , C.REQUESTOR
                  FROM SSP_ANL_SHIP_CONFIRM C
                     , SCP_MST_BOD_N_V B
                 WHERE B.DIVISION_ID(+) = C.DIVISION_ID
                   AND B.BOD_ID(+)      = C.BOD_ID
                   AND C.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                   /* START [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경
                      FP PROD 자동생성 항목 제외 */
                   AND NOT EXISTS (SELECT 1
                                     FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
                                    WHERE L.LOOKUP_TYPE = 'FP_AUTO_SHIP_FROM_TO'
                                      AND L.VALID_YN    = 'Y'
                                      AND L.SEGMENT1    = C.DIVISION_ID
                                      AND L.SEGMENT2    = C.FROM_SITE
                                      AND L.SEGMENT4    = C.ITEM_ID)
                   /* END [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경 */
                   AND C.CHANGE_TYPE = 'C'   /* 확정 */
                   AND C.YYYYMMDD BETWEEN V_PLAN_START_YYYYMMDD AND V_DATA_END_YYYYMMDD
                   AND FN_GET_SSP_SITE_INFO(C.DIVISION_ID, C.FROM_SITE, 'COMPANY_ID') = V_COMPANY_ID
                 UNION ALL
                /* 확정기간 이후 출하요청 */
                SELECT R.DIVISION_ID
                     , R.ITEM_ID
                     , R.FROM_SITE
                     , R.TO_SITE
                     , R.YYYYMMDD
                     , R.BOD_ID
                     , R.QTY
                     , R.ROUTE_ID
                     , R.INCOTERMS
                     , R.TRANSPORT_MODE
                     , R.PROJECT_CODE
                     , R.FCST_TYPE
                     , R.FCST_ETD_DATE
                     , R.FCST_ETA_DATE
                     , R.ETD_DATE
                     , R.ETA_DATE
                     , 'N'                                AS CONFIRM_FLAG
                     , R.CONFIRM_ID
                     , R.REQUESTOR
                  FROM GT_SSP_ANL_SHIP_PLAN_C R
                 WHERE 1 = 1
                   AND R.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                   AND R.MEASURE = 'SHIP_REQ'
                   /* START E20260305-001301 프로즌구간을 주차로 관리할때 계획구간 생성 오류 수정
                      --AND   R.YYYYMMDD >= CASE WHEN [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.DIVISION_ID,R.FROM_SITE) <= 0 THEN @v_plan_start_yyyymmdd
                      --					ELSE  CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.DIVISION_ID,R.FROM_SITE) , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112)
                      --					END */
                   AND R.YYYYMMDD >= CASE WHEN FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD) <= 0 THEN V_PLAN_START_YYYYMMDD
                                          ELSE TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                                     END
                   /* END E20260305-001301 프로즌구간을 주차로 관리할때 계획구간 생성 오류 수정 */
                   AND R.YYYYMMDD < V_DATA_END_YYYYMMDD
                   AND R.COMPANY_ID = V_COMPANY_ID) X
         GROUP BY X.DIVISION_ID
                , X.ITEM_ID
                , X.FROM_SITE
                , X.TO_SITE
                , X.YYYYMMDD
                , X.BOD_ID
                , X.ROUTE_ID
                , X.INCOTERMS
                , X.TRANSPORT_MODE
                , X.PROJECT_CODE
                , X.FCST_TYPE
                , X.FCST_ETD_DATE
                , X.FCST_ETA_DATE
                , X.ETD_DATE
                , X.ETA_DATE
                , X.CONFIRM_FLAG
                , X.CONFIRM_ID
                , X.REQUESTOR;

        /* -------------------------------------------------------------------------------------------------------------
           2-3. [S]INTN_MOVEMENT(Internal movement) : 법인간 이동(SCM_DNM_CELL_INHOUSE_PLAN_SN) CATEGORY = 'MOVING'
           ------------------------------------------------------------------------------------------------------------- */
        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , ROUTE_ID
             , INCOTERMS
             , TRANSPORT_MODE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CONFIRM_FLAG
             , CONFIRM_ID
             , REQUESTOR )
        SELECT M.DIVISION_ID
             , M.COMPANY_ID
             , V_PLAN_START_YYYYMMDD                  AS PLAN_START_YYYYMMDD
             , M.ITEM_ID
             , FS.SCM_SITE_ID                         AS FROM_SITE
             , '-'                                    AS TO_SITE
             , 'INTN_MOVEMENT'                        AS MEASURE
             , TO_CHAR(M.PLAN_DATE, 'YYYYMMDD')       AS YYYYMMDD
             , '-'                                    AS BOD_ID
             , SUM(M.QTY)                             AS QTY
             , NULL                                   AS ROUTE_ID
             , '-'                                    AS INCOTERMS
             , '-'                                    AS TRANSPORT_MODE
             , '-'                                    AS PROJECT_CODE
             , '-'                                    AS FCST_TYPE
             , NULL                                   AS FCST_ETD_DATE
             , NULL                                   AS FCST_ETA_DATE
             , NULL                                   AS ETD_DATE
             , NULL                                   AS ETA_DATE
             , NULL                                   AS CONFIRM_FLAG
             , '-'                                    AS CONFIRM_ID
             , NULL                                   AS REQUESTOR
          FROM SCM_DNM_CELL_INHOUSE_PLAN_SN M
             , SCM_MST_SITE FS
         WHERE FS.DIVISION_ID = M.DIVISION_ID
           AND FS.PLANT_ID    = M.PLANT_ID
           AND M.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           AND EXISTS (SELECT 1
                         FROM GT_SSP_ANL_SHIP_PLAN_C T
                        WHERE T.DIVISION_ID         = M.DIVISION_ID
                          AND T.COMPANY_ID          = M.COMPANY_ID
                          AND T.FROM_SITE           = FS.SCM_SITE_ID
                          AND T.ITEM_ID             = M.ITEM_ID
                          AND T.MEASURE IN ('SHIP_REQ', 'SHIP_PLAN', 'PROD_PLAN')
                          AND T.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD)
           AND FS.SITE_TYPE   = 'PLANT'
           AND FS.OSP_YN      = 'N'
           AND M.CATEGORY     = 'MOVING'
           AND M.COMPANY_ID   = V_COMPANY_ID
           /* 원본 CONVERT(VARCHAR(8), M.PLAN_DATE, 112) >= / < 문자 비교 -> DATE 범위 조건(컬럼 함수 제거, 결과 동일) */
           AND M.PLAN_DATE   >= D_DATA_START
           AND M.PLAN_DATE   <  D_DATA_END
         GROUP BY M.DIVISION_ID
                , M.COMPANY_ID
                , M.ITEM_ID
                , FS.SCM_SITE_ID
                , TO_CHAR(M.PLAN_DATE, 'YYYYMMDD');

        /* -------------------------------------------------------------------------------------------------------------
           2-4. [P]PROD_PLAN(Production)         : SCM_DNM_PLAN_FROZEN_V
           -------------------------------------------------------------------------------------------------------------
           	Pack : P5500, P9500
            Cell : F5300, F5500, F5600, F6000
           - [C20200121-000352]-3 : Production Plan Measure에 Paker생산계획 추가(SCP_ANL_PRODUCTION_PLAN 의 PROD_PLAN_AMEND measure)
           ------------------------------------------------------------------------------------------------------------- */
        /* PROD_PLAN Data 생성 */
        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , ROUTE_ID
             , INCOTERMS
             , TRANSPORT_MODE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CONFIRM_FLAG
             , CONFIRM_ID
             , REQUESTOR )
        SELECT X.DIVISION_ID
             , X.COMPANY_ID
             , V_PLAN_START_YYYYMMDD   AS PLAN_START_YYYYMMDD
             , X.ITEM_ID               AS ITEM_ID
             , X.FROM_SITE             AS FROM_SITE
             , '-'                     AS TO_SITE
             , 'PROD_PLAN'             AS MEASURE
             , X.YYYYMMDD              AS YYYYMMDD
             , '-'                     AS BOD_ID
             , SUM(X.QTY)              AS QTY
             , NULL                    AS ROUTE_ID
             , '-'                     AS INCOTERMS
             , '-'                     AS TRANSPORT_MODE
             , '-'                     AS PROJECT_CODE
             , '-'                     AS FCST_TYPE
             , NULL                    AS FCST_ETD_DATE
             , NULL                    AS FCST_ETA_DATE
             , NULL                    AS ETD_DATE
             , NULL                    AS ETA_DATE
             , NULL                    AS CONFIRM_FLAG
             , '-'                     AS CONFIRM_ID
             , NULL                    AS REQUESTOR
          FROM (/* (원본 주석 처리 구간) SCM_DNM_PLAN_FROZEN_V 기준 PROD_PLAN -> SSP_DNM_FP_PLAN_FROZEN 으로 대체됨 */
                SELECT P.DIVISION_ID   AS DIVISION_ID
                     , P.COMPANY_ID    AS COMPANY_ID
                     , P.ITEM_ID       AS ITEM_ID
                     , P.SCM_SITE_ID   AS FROM_SITE
                     , P.PLAN_DATE     AS YYYYMMDD
                     , P.PLAN_QTY      AS QTY
                     , 'COMMON'        AS TYPE
                  FROM SSP_DNM_FP_PLAN_FROZEN P
                 WHERE P.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                   /* START [E20260811-000692] ESMI AZ 링크 2호기 생산계획 받아오지 못하는 현상 처리
                      원본 WHERE OPERATION_ID IN ('P5500', 'P9500', 'F5300', 'F5500', 'F5600', 'F6000') */
                   AND P.OPERATION_ID IN ('P5500', 'P9500', 'F5300', 'F5500', 'F5600', 'F6000', 'PL500')
                   /* END [E20260811-000692] ESMI AZ 링크 2호기 생산계획 받아오지 못하는 현상 처리 */
                   AND P.SCM_SITE_ID IS NOT NULL
                   AND P.PLAN_QTY > 0
                   AND P.PLAN_DATE >= V_DATA_START_YYYYMMDD
                   AND P.PLAN_DATE <  V_DATA_END_YYYYMMDD
                   AND P.COMPANY_ID = V_COMPANY_ID
                 UNION ALL
                /* [C20200121-000352]-3 : Production Plan Measure에 Paker생산계획 추가(SCP_ANL_PRODUCTION_PLAN 의 PROD_PLAN_AMEND measure) */
                SELECT P.DIVISION_ID   AS DIVISION_ID
                     , S.COMPANY_ID    AS COMPANY_ID
                     , P.ITEM_ID       AS ITEM_ID
                     , P.SCM_SITE_ID   AS FROM_SITE
                     , P.YYYYMMDD      AS YYYYMMDDD
                     , P.QTY           AS QTY
                     , 'ESS-PACKER'    AS TYPE
                  FROM SCP_ANL_PRODUCTION_PLAN P
                     , (SELECT IA.DIVISION_ID
                             , IA.PLAN_START_YYYYMMDD
                             , IA.PLAN_TYPE
                             , IA.PLAN_SEQ   AS SEQ
                          FROM SCP_PLAN_VERSION_V IA
                         WHERE IA.DIVISION_ID = '82'   /* ESS(82)만 적용 */
                           AND IA.PLAN_CYCLE  = 'WEEKLY'
                           AND IA.PLAN_TYPE NOT IN ('TE', 'TM')
                         /* 원본 SELECT TOP 1 ... ORDER BY ... DESC : MSSQL DESC 는 NULL 마지막 -> NULLS LAST 명시 */
                         ORDER BY IA.PLAN_START_YYYYMMDD DESC NULLS LAST
                                , IA.PLAN_TYPE_ORDER DESC NULLS LAST
                                , IA.PLAN_SEQ DESC NULLS LAST
                         FETCH FIRST 1 ROWS ONLY) V
                     , SCM_MST_SITE S
                 WHERE V.DIVISION_ID         = P.DIVISION_ID
                   AND V.PLAN_START_YYYYMMDD = P.PLAN_START_YYYYMMDD
                   AND V.PLAN_TYPE           = P.PLAN_TYPE
                   AND V.SEQ                 = P.SEQ
                   AND S.DIVISION_ID         = P.DIVISION_ID
                   AND S.SCM_SITE_ID         = P.SCM_SITE_ID
                   AND S.SITE_TYPE           = 'PLANT'
                   AND S.OSP_YN              = 'Y'
                   AND S.VALID_YN            = 'Y'   /* 원본 한정자 없는 VALID_YN (SCM_MST_SITE 컬럼) */
                   AND P.DIVISION_ID         = '82'  /* ESS(82)만 적용 */
                   AND P.MEASURE             = 'PROD_PLAN_AMEND'
                   AND P.QTY > 0
                   AND P.YYYYMMDD >= V_DATA_START_YYYYMMDD
                   AND P.YYYYMMDD <  V_DATA_END_YYYYMMDD
                   AND S.COMPANY_ID          = V_COMPANY_ID
                 UNION ALL
                /* A/S PLANT ETA 기준 */
                SELECT C.DIVISION_ID          AS DIVISION_ID
                     , C.TO_SITE_COMPANY_ID   AS COMPANY_ID
                     , C.ITEM_ID              AS ITEM_ID
                     , C.TO_SITE              AS FROM_SITE
                     , C.ETA_DATE             AS YYYYMMDD
                     , C.QTY                  AS QTY
                     , 'AS'                   AS TYPE
                  FROM SSP_ANL_SHIP_CONFIRM C
                     , SCM_MST_SITE TS
                 WHERE C.DIVISION_ID      = TS.DIVISION_ID
                   AND C.TO_SITE          = TS.SCM_SITE_ID
                   AND C.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                   AND TS.OPERATION_GROUP = 'W'
                   AND TS.SITE_TYPE       = 'PLANT'
                   AND TS.VALID_YN        = 'Y'
                   AND C.QTY > 0
                   AND C.TO_SITE_COMPANY_ID = V_COMPANY_ID
                   AND C.ETA_DATE >= V_DATA_START_YYYYMMDD
                   AND C.ETA_DATE <  V_DATA_END_YYYYMMDD) X
         /* START [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경
            FP PROD 자동생성 항목 제외 */
         WHERE NOT EXISTS (SELECT 1
                             FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
                            WHERE L.LOOKUP_TYPE = 'FP_AUTO_SHIP_FROM_TO'
                              AND L.VALID_YN    = 'Y'
                              AND L.SEGMENT1    = X.DIVISION_ID
                              AND L.SEGMENT2    = X.FROM_SITE
                              AND L.SEGMENT4    = X.ITEM_ID)
         /* END [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경 */
         GROUP BY X.DIVISION_ID
                , X.COMPANY_ID
                , X.ITEM_ID
                , X.FROM_SITE
                , X.YYYYMMDD;

        /* -------------------------------------------------------------------------------------------------------------
           2-5. 존재하지 않는 경우, 해당 MEASURE를 0으로 추가
           (원본 WHILE @X_INT < 5 -> FOR 1..4)
           ------------------------------------------------------------------------------------------------------------- */
        FOR V_X_INT IN 1 .. 4 LOOP

            V_X_MEASURE := CASE V_X_INT WHEN 1 THEN 'SHIP_REQ'
                                        WHEN 2 THEN 'SHIP_PLAN'
                                        WHEN 3 THEN 'PROD_PLAN'
                                        WHEN 4 THEN 'INTN_MOVEMENT'
                           END;

            INSERT
              INTO GT_SSP_ANL_SHIP_PLAN_C
                 ( DIVISION_ID
                 , COMPANY_ID
                 , PLAN_START_YYYYMMDD
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , MEASURE
                 , YYYYMMDD
                 , BOD_ID
                 , QTY
                 , INCOTERMS
                 , TRANSPORT_MODE
                 , PROJECT_CODE
                 , FCST_TYPE
                 , CONFIRM_ID )
            SELECT SUB.DIVISION_ID
                 , SUB.COMPANY_ID
                 , SUB.PLAN_START_YYYYMMDD
                 , SUB.ITEM_ID
                 , SUB.FROM_SITE
                 , SUB.TO_SITE
                 , SUB.MEASURE
                 , SUB.YYYYMMDD
                 , SUB.BOD_ID
                 , 0                  AS QTY
                 , SUB.INCOTERMS
                 , SUB.TRANSPORT_MODE
                 , SUB.PROJECT_CODE
                 , SUB.FCST_TYPE
                 , SUB.CONFIRM_ID     /* '-' AS CONFIRM_ID */
              FROM (SELECT B.DIVISION_ID
                         , B.COMPANY_ID
                         , B.PLAN_START_YYYYMMDD
                         , B.ITEM_ID
                         , B.FROM_SITE
                         , '-'           AS TO_SITE
                         , V_X_MEASURE   AS MEASURE
                         , A.YYYYMMDD
                         , '-'           AS BOD_ID
                         , '-'           AS INCOTERMS
                         , '-'           AS TRANSPORT_MODE
                         , '-'           AS PROJECT_CODE
                         , '-'           AS FCST_TYPE
                         , '-'           AS CONFIRM_ID
                      FROM (/* 56 DAYS (7*8) */
                            SELECT IA.BASIS_YYYYMMDD AS YYYYMMDD
                              FROM SCM_SYS_CALENDAR_M IA
                             WHERE 1 = 1
                               AND IA.BASIS_YYYYMMDD >= V_DATA_START_YYYYMMDD
                               AND IA.BASIS_YYYYMMDD <  V_DATA_END_YYYYMMDD) A
                         , (SELECT DISTINCT
                                   IB.DIVISION_ID
                                 , IB.COMPANY_ID
                                 , IB.PLAN_START_YYYYMMDD
                                 , IB.ITEM_ID
                                 , IB.FROM_SITE
                              FROM GT_SSP_ANL_SHIP_PLAN_C IB
                             WHERE 1 = 1) B) SUB
             WHERE 1 = 1
               AND NOT EXISTS (SELECT 'X'
                                 FROM GT_SSP_ANL_SHIP_PLAN_C Z
                                WHERE 1 = 1
                                  AND Z.DIVISION_ID         = SUB.DIVISION_ID
                                  AND Z.COMPANY_ID          = SUB.COMPANY_ID
                                  AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                                  AND Z.ITEM_ID             = SUB.ITEM_ID
                                  AND Z.FROM_SITE           = SUB.FROM_SITE
                                  AND Z.YYYYMMDD            = SUB.YYYYMMDD
                                  AND Z.MEASURE             = V_X_MEASURE);

        END LOOP;

        /* -------------------------------------------------------------------------------------------------------------
           2-6. MEASURE별 BUCKET일자별 0 채우기
           ------------------------------------------------------------------------------------------------------------- */
        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , INCOTERMS
             , TRANSPORT_MODE
             , PROJECT_CODE
             , FCST_TYPE
             , CONFIRM_ID )
        SELECT SUB.DIVISION_ID
             , SUB.COMPANY_ID
             , SUB.PLAN_START_YYYYMMDD
             , SUB.ITEM_ID
             , SUB.FROM_SITE
             , SUB.TO_SITE
             , SUB.MEASURE
             , SUB.YYYYMMDD
             , SUB.BOD_ID
             , 0               AS QTY
             , SUB.INCOTERMS
             , SUB.TRANSPORT_MODE
             , SUB.PROJECT_CODE
             , SUB.FCST_TYPE
             , '-'             AS CONFIRM_ID
          FROM (SELECT B.DIVISION_ID
                     , B.COMPANY_ID
                     , B.PLAN_START_YYYYMMDD
                     , B.ITEM_ID
                     , B.FROM_SITE
                     , B.TO_SITE
                     , B.MEASURE
                     , A.YYYYMMDD
                     , '-'     AS BOD_ID
                     , '-'     AS INCOTERMS
                     , '-'     AS TRANSPORT_MODE
                     , '-'     AS PROJECT_CODE
                     , '-'     AS FCST_TYPE
                  FROM (/* 56 DAYS (7*8) */
                        SELECT IA.BASIS_YYYYMMDD AS YYYYMMDD
                          FROM SCM_SYS_CALENDAR_M IA
                         WHERE 1 = 1
                           AND IA.BASIS_YYYYMMDD >= V_DATA_START_YYYYMMDD
                           AND IA.BASIS_YYYYMMDD <  V_DATA_END_YYYYMMDD) A
                     , (SELECT DISTINCT
                               IB.DIVISION_ID
                             , IB.COMPANY_ID
                             , IB.PLAN_START_YYYYMMDD
                             , IB.ITEM_ID
                             , IB.FROM_SITE
                             , IB.TO_SITE
                             , IB.MEASURE
                          FROM GT_SSP_ANL_SHIP_PLAN_C IB
                         WHERE 1 = 1) B) SUB
         WHERE 1 = 1
           AND NOT EXISTS (SELECT 'X'
                             FROM GT_SSP_ANL_SHIP_PLAN_C Z
                            WHERE 1 = 1
                              AND Z.DIVISION_ID         = SUB.DIVISION_ID
                              AND Z.COMPANY_ID          = SUB.COMPANY_ID
                              AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                              AND Z.ITEM_ID             = SUB.ITEM_ID
                              AND Z.FROM_SITE           = SUB.FROM_SITE
                              AND Z.TO_SITE             = SUB.TO_SITE
                              AND Z.MEASURE             = SUB.MEASURE
                              AND Z.YYYYMMDD            = SUB.YYYYMMDD);

        /* -------------------------------------------------------------------------------------------------------------
           2-7.일자별 WH_STOC 계산  : 당일 WH_STOC = EPR재고수량 + MES Available 수량(= Total 수량 - OQC NG수량-  MES/QMS Hold수량)
           , 익일 WH_STOC = 전일 WH_STOC + 전일 PROD_PLAN - 전일SHIP_PLAN - 전일INTN_MOVEMENT
           [C20200121-000352]-1 : ESS Packer 재고 적용(SSP_DNM_ESS_PACKER_STOCK_V)
           BOH : MES + OWMS (20210716, 요청자 김광희)
           (원본 WITH BOH AS (...), Z AS (...) INSERT -> 인라인 뷰 BOH / Z, LEFT OUTER JOIN -> (+))
           ------------------------------------------------------------------------------------------------------------- */
        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , INCOTERMS
             , TRANSPORT_MODE
             , PROJECT_CODE
             , FCST_TYPE
             , CONFIRM_ID )
        SELECT Z.DIVISION_ID
             , Z.COMPANY_ID
             , Z.PLAN_START_YYYYMMDD
             , Z.ITEM_ID
             , Z.FROM_SITE
             , '-'          AS TO_SITE
             , 'WH_STOCK'   AS MEASURE
             , Z.YYYYMMDD
             , '-'          AS BOD_ID
             /* 전일 PROD_PLAN , 전일 SHIP_PLAN (2026.12.03 속도 : 스칼라 서브쿼리 -> Z.PREV_QTY 누계) */
             , Z.PREV_QTY
               /* 당일  재고 */
               + NVL(BOH.QTY, 0)  AS QTY
             , '-'          AS INCOTERMS
             , '-'          AS TRANSPORT_MODE
             , '-'          AS PROJECT_CODE
             , '-'          AS FCST_TYPE
             , '-'          AS CONFIRM_ID
          FROM (SELECT IZ.DIVISION_ID
                     , IZ.COMPANY_ID
                     , IZ.PLAN_START_YYYYMMDD
                     , IZ.ITEM_ID
                     , IZ.FROM_SITE
                     , IZ.YYYYMMDD
                     /* 2026.12.03 속도 : 원본 스칼라 서브쿼리(같은 키, V_DATA_START_YYYYMMDD <= 일자 < 당일 합)
                        = 일자별 합의 앞 일자까지 누계. ITEM_ID, FROM_SITE 가 NULL 이면 원본 등호가 성립하지 않아 0 */
                     , CASE WHEN IZ.ITEM_ID IS NULL OR IZ.FROM_SITE IS NULL THEN 0
                            ELSE NVL(SUM(SUM(CASE IZ.MEASURE WHEN 'SHIP_PLAN'     THEN -1 * NVL(IZ.QTY, 0)
                                                             WHEN 'INTN_MOVEMENT' THEN -1 * NVL(IZ.QTY, 0)
                                                             WHEN 'PROD_PLAN'     THEN      NVL(IZ.QTY, 0)
                                                             ELSE 0.0
                                              END))
                                        OVER (PARTITION BY IZ.DIVISION_ID, IZ.COMPANY_ID, IZ.PLAN_START_YYYYMMDD, IZ.ITEM_ID, IZ.FROM_SITE
                                                  ORDER BY IZ.YYYYMMDD
                                                  ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0)
                       END  AS PREV_QTY
                  FROM GT_SSP_ANL_SHIP_PLAN_C IZ
                 WHERE 1 = 1
                   AND IZ.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                   AND IZ.MEASURE IN ('SHIP_PLAN', 'PROD_PLAN', 'INTN_MOVEMENT')
                   AND IZ.COMPANY_ID          = V_COMPANY_ID
                   AND IZ.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD   /* '20180429' */
                   AND IZ.YYYYMMDD           >= V_DATA_START_YYYYMMDD
                 GROUP BY IZ.DIVISION_ID
                        , IZ.COMPANY_ID
                        , IZ.PLAN_START_YYYYMMDD
                        , IZ.ITEM_ID
                        , IZ.FROM_SITE
                        , IZ.YYYYMMDD) Z
             , (SELECT X.DIVISION_ID           AS DIVISION_ID
                     , X.COMPANY_ID            AS COMPANY_ID
                     , V_PLAN_START_YYYYMMDD   AS PLAN_START_YYYYMMDD
                     , X.ITEM_ID               AS ITEM_ID
                     , X.FROM_SITE             AS FROM_SITE
                     , SUM(X.QTY)              AS QTY
                  FROM (/* (원본 주석 처리 구간) SCM_DNM_STOCK_V + SCM_MST_LOCATION(PACK_OWMS, CELL_OWMS) 기준 BOH 미사용 */
                        /* MES Available = Total 수량 - OQC NG수량-  MES/QMS Hold수량 */
                        SELECT M.DIVISION_ID   AS DIVISION_ID
                             , M.COMPANY_ID    AS COMPANY_ID
                             , M.ITEM_ID       AS ITEM_ID
                             , M.FROM_SITE     AS FROM_SITE
                             , NVL(M.LOT_QTY, 0)
                               - CASE WHEN M.AVAILABLE_YN = 'N' AND M.OQC_INSP_RESULT = 'N' THEN NVL(M.LOT_QTY, 0) ELSE 0 END
                               - CASE WHEN M.AVAILABLE_YN = 'N' AND (M.QMS_HOLD_YN = 'Y' OR M.MES_HOLD_YN = 'Y') THEN NVL(M.LOT_QTY, 0) ELSE 0 END  AS QTY
                          FROM SSP_DNM_GMES_STOCK_81_82 M
                         WHERE M.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                           AND M.COMPANY_ID = V_COMPANY_ID
                           AND M.YYYYMMDD   = V_PLAN_START_YYYYMMDD
                         UNION ALL
                        /* [C20200121-000352]-1 : ESS Packer 재고 적용(SSP_DNM_ESS_PACKER_STOCK_V) */
                        SELECT W.DIVISION_ID
                             , W.COMPANY_ID
                             , W.ITEM_ID
                             , W.SCM_SITE_ID   AS FROM_SITE
                             , W.SSP_QTY       AS QTY
                          FROM SSP_DNM_ESS_PACKER_STOCK_V W   /* SSP_DNM_ESS_PACKER_STOCK_V W WITH(NOLOCK) */
                         WHERE W.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                           AND W.COMPANY_ID   = V_COMPANY_ID
                           /* 원본 CONVERT(VARCHAR(8), W.CUTOFF_DATE, 112) = 전일 -> DATE 범위 조건(컬럼 함수 제거, 결과 동일) */
                           AND W.CUTOFF_DATE >= D_PREV_DATE
                           AND W.CUTOFF_DATE <  D_PREV_DATE + 1
                         UNION ALL
                        /* OWMS */
                        SELECT W.DIVISION_ID
                             , W.COMPANY_ID
                             , W.ITEM_ID
                             , W.FROM_SITE
                             , SUM(W.AVAILABLE_QTY)  AS QTY
                          FROM SSP_ANL_OWMS_STOCK_C2 W
                             , SCM_ADM_LOOKUP_MASTER_DETAIL L
                         WHERE L.SEGMENT1    = W.STOCK_STATUS
                           AND W.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                           AND L.LOOKUP_TYPE = 'OWMS_STOCK_STATUS'   /* C20220419-000607 */
                           AND L.VALID_YN    = 'Y'
                           AND L.ATTRIBUTE1  = 'Y'
                           AND W.COMPANY_ID  = P_COMPANY_ID
                           AND W.CUTOFF_DATE = V_PREV_YYYYMMDD
                         GROUP BY W.DIVISION_ID
                                , W.COMPANY_ID
                                , W.ITEM_ID
                                , W.FROM_SITE) X
                 GROUP BY X.DIVISION_ID
                        , X.COMPANY_ID
                        , X.ITEM_ID
                        , X.FROM_SITE) BOH
         WHERE BOH.DIVISION_ID(+)         = Z.DIVISION_ID
           AND BOH.COMPANY_ID(+)          = Z.COMPANY_ID
           AND BOH.PLAN_START_YYYYMMDD(+) = Z.PLAN_START_YYYYMMDD
           AND BOH.ITEM_ID(+)             = Z.ITEM_ID
           AND BOH.FROM_SITE(+)           = Z.FROM_SITE;

        /* -------------------------------------------------------------------------------------------------------------
           2-7. [I]BALANCE(Balance)              : 당일 Balance :  당일Warehouse Stock - 당일 Shipment Plan
           ------------------------------------------------------------------------------------------------------------- */
        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , INCOTERMS
             , TRANSPORT_MODE
             , PROJECT_CODE
             , FCST_TYPE
             , CONFIRM_ID )
        SELECT B.DIVISION_ID
             , B.COMPANY_ID
             , B.PLAN_START_YYYYMMDD
             , B.ITEM_ID
             , B.FROM_SITE
             , B.TO_SITE
             , 'BALANCE'   AS MEASURE
             , B.YYYYMMDD
             , B.BOD_ID
             /* 2026.12.03 속도 : 스칼라 서브쿼리 -> 같은 키, 일자 SHIP_PLAN 합(SC) 외부조인. SC 가 없으면 NULL (원본 서브쿼리 0행과 같음) */
             , B.QTY - SC.SHIP_QTY  AS QTY
             , B.INCOTERMS
             , B.TRANSPORT_MODE
             , B.PROJECT_CODE
             , B.FCST_TYPE
             , '-'         AS CONFIRM_ID
          FROM GT_SSP_ANL_SHIP_PLAN_C B
             , (SELECT S.DIVISION_ID
                     , S.COMPANY_ID
                     , S.PLAN_START_YYYYMMDD
                     , S.ITEM_ID
                     , S.FROM_SITE
                     , S.YYYYMMDD
                     , SUM(S.QTY)  AS SHIP_QTY
                  FROM GT_SSP_ANL_SHIP_PLAN_C S
                 WHERE 1 = 1
                   AND S.MEASURE             = 'SHIP_PLAN'
                   AND S.COMPANY_ID          = V_COMPANY_ID
                   AND S.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                 GROUP BY S.DIVISION_ID
                        , S.COMPANY_ID
                        , S.PLAN_START_YYYYMMDD
                        , S.ITEM_ID
                        , S.FROM_SITE
                        , S.YYYYMMDD) SC
         WHERE 1 = 1
           AND B.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           AND B.MEASURE             = 'WH_STOCK'
           AND B.COMPANY_ID          = V_COMPANY_ID
           AND B.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD    /* '20180429' */
           AND SC.DIVISION_ID(+)         = B.DIVISION_ID
           AND SC.COMPANY_ID(+)          = B.COMPANY_ID
           AND SC.PLAN_START_YYYYMMDD(+) = B.PLAN_START_YYYYMMDD
           AND SC.ITEM_ID(+)             = B.ITEM_ID
           AND SC.FROM_SITE(+)           = B.FROM_SITE
           AND SC.YYYYMMDD(+)            = B.YYYYMMDD;

        /* -------------------------------------------------------------------------------------------------------------
           2-8. [S]CONTAINER(Container Qty)     : SHIP_PLAN / LOT SIZE QTY ( TRANSMODE : SEA)
           ------------------------------------------------------------------------------------------------------------- */
        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , ROUTE_ID
             , INCOTERMS
             , TRANSPORT_MODE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CONFIRM_FLAG
             , CONFIRM_ID
             , REQUESTOR
             , ATTRIBUTE1 )   /* LOT_SIZE_YN */
        SELECT P.DIVISION_ID
             , P.COMPANY_ID
             , P.PLAN_START_YYYYMMDD   AS PLAN_START_YYYYMMDD
             , P.ITEM_ID
             , P.FROM_SITE             AS FROM_SITE
             , '-'                     AS TO_SITE
             , 'CONTAINER'             AS MEASURE
             , P.YYYYMMDD              AS YYYYMMDD
             , '-'                     AS BOD_ID
             , CASE WHEN NVL(MAX(L.LOT_SIZE), 0) = 0 THEN 0
                    ELSE CEIL(SUM(NVL(P.QTY, 0)) / NVL(MAX(L.LOT_SIZE), 0))
               END                     AS QTY
             , NULL                    AS ROUTE_ID
             , '-'                     AS INCOTERMS
             , '-'                     AS TRANSPORT_MODE
             , '-'                     AS PROJECT_CODE
             , '-'                     AS FCST_TYPE
             , NULL                    AS FCST_ETD_DATE
             , NULL                    AS FCST_ETA_DATE
             , NULL                    AS ETD_DATE
             , NULL                    AS ETA_DATE
             , NULL                    AS CONFIRM_FLAG
             , '-'                     AS CONFIRM_ID
             , NULL                    AS REQUESTOR
             , CASE WHEN MAX(L.LOT_SIZE) IS NULL THEN 'N' ELSE 'Y' END  AS LOT_SIZE_YN
          FROM GT_SSP_ANL_SHIP_PLAN_C P
             , (SELECT A.DIVISION_ID     AS DIVISION_ID
                     , A.FROM_SITE       AS FROM_SITE
                     , A.ITEM_ID         AS ITEM_ID
                     , MAX(A.LOT_SIZE)   AS LOT_SIZE
                  FROM SCP_MST_SHIPMENT_LOT_SIZE A
                 WHERE A.VALID_YN = 'Y'
                   /* CMI법인(G380)은 TRUCK 그외 SEA (2019.11.05)
                      AND A.TRANSPORT_MODE = CASE WHEN A.FROM_SITE IN ('G382-A','G382-P') THEN 'TRK' ELSE 'SEA' END */
                   AND A.TRANSPORT_MODE = CASE WHEN A.FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(FN_LIST_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_CUTOFF', 'G382_Transport'))) THEN 'TRK'
                                               ELSE 'SEA'
                                          END
                 GROUP BY A.DIVISION_ID
                        , A.FROM_SITE
                        , A.ITEM_ID) L
         WHERE L.DIVISION_ID(+) = P.DIVISION_ID
           AND L.ITEM_ID(+)     = P.ITEM_ID
           AND L.FROM_SITE(+)   = P.FROM_SITE
           AND P.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           AND P.MEASURE             = 'SHIP_PLAN'
           AND P.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
           AND P.COMPANY_ID          = V_COMPANY_ID
         GROUP BY P.DIVISION_ID
                , P.PLAN_START_YYYYMMDD
                , P.COMPANY_ID
                , P.ITEM_ID
                , P.FROM_SITE
                , P.YYYYMMDD;

        /* -------------------------------------------------------------------------------------------------------------
           3. 최종 SSP_ANL_SHIP_PLAN_C 생성
           ------------------------------------------------------------------------------------------------------------- */
        DELETE
          FROM SSP_ANL_SHIP_PLAN_C
         WHERE COMPANY_ID          = V_COMPANY_ID
           AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;

        /* 옛 시스템 BOD_ID NOT NULL 오류와 같게 함. 컬럼 DEFAULT ON NULL '/' 때문에 INSERT 는 오류가 나지 않음 */
        FOR CUR_NOBOD IN (
            SELECT MIN(T.DIVISION_ID || ' ' || T.FROM_SITE || ' ' || T.TO_SITE || ' ' || T.ITEM_ID || ' ' || T.MEASURE || ' ' || T.YYYYMMDD) AS KEY_TEXT
                 , COUNT(*) AS CNT
              FROM GT_SSP_ANL_SHIP_PLAN_C T
                 , SCP_MST_FINAL_ITEM V
             WHERE V.ITEM_ID     = T.ITEM_ID
               AND V.DIVISION_ID = T.DIVISION_ID
               AND T.BOD_ID IS NULL
               AND T.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
        ) LOOP
            IF CUR_NOBOD.CNT > 0 THEN
                RAISE_APPLICATION_ERROR(-20001, 'SSP_ANL_SHIP_PLAN_C.BOD_ID IS NULL. ' || CUR_NOBOD.CNT || ' ROWS, ' || CUR_NOBOD.KEY_TEXT);
            END IF;
        END LOOP;

        INSERT
          INTO SSP_ANL_SHIP_PLAN_C
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , QTY
             , ROUTE_ID
             , INCOTERMS
             , TRANSPORT_MODE
             , BIZ_TYPE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CONFIRM_FLAG
             , CONFIRM_ID
             , REQUESTOR
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1
             , ATTRIBUTE2
             , ATTRIBUTE3
             , ATTRIBUTE4
             , ATTRIBUTE5
             , ATTRIBUTE6
             , ATTRIBUTE7
             , ATTRIBUTE8
             , ATTRIBUTE9
             , ATTRIBUTE10
             , ELECTRODE_YN
             , ELECTRODE_TYPE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID )
        SELECT T.DIVISION_ID
             , T.COMPANY_ID
             , T.PLAN_START_YYYYMMDD
             , T.ITEM_ID
             , T.FROM_SITE
             , T.TO_SITE
             , T.MEASURE
             , T.YYYYMMDD
             , T.BOD_ID
             , T.QTY
             , T.ROUTE_ID
             , T.INCOTERMS
             , T.TRANSPORT_MODE
             , V.OPERATION_GROUP   AS BIZ_TYPE
             , T.PROJECT_CODE
             , T.FCST_TYPE
             , T.FCST_ETD_DATE
             , T.FCST_ETA_DATE
             , T.ETD_DATE
             , T.ETA_DATE
             , T.CONFIRM_FLAG
             , T.CONFIRM_ID
             , T.REQUESTOR
             , V_BATCH_USER        AS CREATED_BY
             , SYSDATE             AS CREATION_DATE
             , V_BATCH_USER        AS LAST_UPDATED_BY
             , SYSDATE             AS LAST_UPDATE_DATE
             , T.ATTRIBUTE1        AS ATTRIBUTE1   /* LOT_SIZE_YN */
             , NULL                AS ATTRIBUTE2
             , NULL                AS ATTRIBUTE3
             , NULL                AS ATTRIBUTE4
             , NULL                AS ATTRIBUTE5
             , NULL                AS ATTRIBUTE6
             , NULL                AS ATTRIBUTE7
             , NULL                AS ATTRIBUTE8
             , NULL                AS ATTRIBUTE9
             , NULL                AS ATTRIBUTE10
             , NULL                AS ELECTRODE_YN
             , NULL                AS ELECTRODE_TYPE
             , T.DIVISION_ID       AS ORIGIN_FROM_DIVISION_ID
             , T.DIVISION_ID       AS ORIGIN_TO_DIVISION_ID
          FROM GT_SSP_ANL_SHIP_PLAN_C T
             , SCP_MST_FINAL_ITEM V
         WHERE V.ITEM_ID     = T.ITEM_ID
           AND V.DIVISION_ID = T.DIVISION_ID
           AND T.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')));

        /* -------------------------------------------------------------------------------------------------------------
           4. Hold 재고 cutoff 생성( SSP_ANL_HOLD_STOCK )
           (MSSQL #tmp_SSP_ANL_HOLD_STOCK -> 기존 GTT GT_SSP_ANL_HOLD_STOCK(컬럼 16개 동일), 진입부 DELETE 로 초기화)
           ------------------------------------------------------------------------------------------------------------- */
        DELETE
          FROM GT_SSP_ANL_HOLD_STOCK;

        INSERT
          INTO GT_SSP_ANL_HOLD_STOCK
             ( HOLD_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , HOLD_YYYYMMDD
             , RELEASE_YYYYMMDD
             , HOLD_QTY
             , REMARKS
             , ORIGIN_FROM_DIVISION_ID
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT H.HOLD_ID
             , V_NEXT_YYYYMMDD   /* CONVERT(VARCHAR, DATEADD(D, 1, CONVERT(DATETIME, @p_plan_start_yyyymmdd ,112)) ,112) */
             , 'SP'              /* PLAN_TYPE */
             , 1                 /* SEQ */
             , H.DIVISION_ID
             , H.FROM_SITE
             , H.ITEM_ID
             , H.HOLD_YYYYMMDD
             , H.RELEASE_YYYYMMDD
             , H.HOLD_QTY
             , H.REMARKS
             , H.ORIGIN_FROM_DIVISION_ID
             , H.CREATED_BY
             , H.CREATION_DATE
             , H.LAST_UPDATED_BY
             , H.LAST_UPDATE_DATE
          FROM SSP_ANL_HOLD_STOCK H
             , SCM_MST_SITE FS
         WHERE FS.DIVISION_ID         = H.DIVISION_ID
           AND FS.SCM_SITE_ID         = H.FROM_SITE
           AND FS.SITE_TYPE           = 'PLANT'
           AND H.PLAN_TYPE            = 'SP'
           AND H.SEQ                  = 1
           AND H.DIVISION_ID         <> '40'   /* 소형 제외(소형 HOLD재고는 PR_SSP_ANL_SHIP_PLAN_40 에서 생성됨) */
           AND FS.COMPANY_ID          = V_COMPANY_ID
           AND H.PLAN_START_YYYYMMDD  = P_PLAN_START_YYYYMMDD;

        /* SSP_ANL_HOLD_STOCK 생성
           (원본 DELETE ... FROM SSP_ANL_HOLD_STOCK H JOIN SCM_MST_SITE FS -> WHERE EXISTS) */
        DELETE
          FROM SSP_ANL_HOLD_STOCK H
         WHERE EXISTS (SELECT 1
                         FROM SCM_MST_SITE FS
                        WHERE FS.DIVISION_ID = H.DIVISION_ID
                          AND FS.SCM_SITE_ID = H.FROM_SITE
                          AND FS.SITE_TYPE   = 'PLANT'
                          AND FS.COMPANY_ID  = V_COMPANY_ID)
           AND H.PLAN_TYPE           = 'SP'
           AND H.SEQ                 = 1
           AND H.DIVISION_ID        <> '40'   /* 소형 제외(소형 HOLD재고는 PR_SSP_ANL_SHIP_PLAN_40 에서 생성됨) */
           AND H.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD;

        INSERT
          INTO SSP_ANL_HOLD_STOCK
             ( HOLD_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , HOLD_YYYYMMDD
             , RELEASE_YYYYMMDD
             , HOLD_QTY
             , REMARKS
             , ORIGIN_FROM_DIVISION_ID
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT HOLD_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , HOLD_YYYYMMDD
             , RELEASE_YYYYMMDD
             , HOLD_QTY
             , REMARKS
             , ORIGIN_FROM_DIVISION_ID
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
          FROM GT_SSP_ANL_HOLD_STOCK;

        /* 원본 정상 종료 시 DROP TABLE #tmp_... -> GTT 비움 (ON COMMIT PRESERVE ROWS 세션 잔존 방지) */
        DELETE
          FROM GT_SSP_ANL_SHIP_PLAN_C;

        DELETE
          FROM GT_SSP_ANL_HOLD_STOCK;

    EXCEPTION
        WHEN OTHERS THEN
            /* 원본 CATCH : SET @r_error_msg = ERROR_MESSAGE(); RETURN -1
               -> 호출부(PR_SSP_PLN_SHIP_PLAN_CUTOFF)가 R_ERROR_MSG IS NOT NULL 로 실패 판정 후 RAISE (원본 THROW 60000) */
            R_ERROR_MSG := SUBSTR(SQLERRM || ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 1000);
            RETURN;
    END;

    RETURN;

END PR_SSP_ANL_SHIP_PLAN_CUTOFF;