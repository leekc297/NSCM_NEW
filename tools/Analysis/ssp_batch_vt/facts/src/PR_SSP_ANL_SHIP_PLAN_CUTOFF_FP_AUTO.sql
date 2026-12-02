PROCEDURE PR_SSP_ANL_SHIP_PLAN_CUTOFF_FP_AUTO
(
      P_COMPANY_ID              IN  VARCHAR2
    , P_PLAN_START_YYYYMMDD     IN  VARCHAR2
    , R_ERROR_MSG               OUT VARCHAR2
)
/*
 * Program ID   : PR_SSP_ANL_SHIP_PLAN_CUTOFF_FP_AUTO
 * Description  : SHIP_PLAN cutoff정보 생성(법인별 당일재고 생성후 전일 PLAN정보  cutoff 생성)   
 *					PR_SSP_ANL_SHIP_PLAN_CUTOFF 복사하여 생성
 * OutTable     :
 * Execute      : PR_SSP_PLN_SHIP_PLAN_CUTOFF 에서 호출 
 * AS-IS        : LGCE_SCMPROD.dbo.PR_SSP_ANL_SHIP_PLAN_CUTOFF_FP_AUTO  (원본 Job: JOB.PR_SSP_PLN_SHIP_PLAN_81_82 / Step 1 -> PR_SSP_PLN_SHIP_PLAN_CUTOFF 에서 호출)
 * Job          : Oracle Job 등록 없음 (RealTime 할당 2026-10-23 협의 : SP 변환만)
 * Parameters   : P_COMPANY_ID           IN   VARCHAR2  법인
 *                P_PLAN_START_YYYYMMDD  IN   VARCHAR2  기준일 YYYYMMDD (호출부는 CUTOFF_DATE 전달)
 *                R_ERROR_MSG            OUT  VARCHAR2  오류 메시지 (정상 NULL / 오류 시 SQLERRM, 원본 RETURN -1 대응)
 * Source Tables: SCM_MST_DIVISION, SSP_DNM_GMES_STOCK_81_82, SSP_DNM_ESS_PACKER_STOCK_V, SSP_ANL_OWMS_STOCK_C2,
 *                SCM_ADM_LOOKUP_MASTER_DETAIL(FP_AUTO_SHIP_FROM_TO, OWMS_STOCK_STATUS), SCM_DNM_CELL_INHOUSE_PLAN_SN, SCM_MST_SITE,
 *                SSP_DNM_FP_PLAN_FROZEN, SCP_ANL_PRODUCTION_PLAN, SCP_PLAN_VERSION_V, SSP_ANL_SHIP_CONFIRM, SCM_MST_ITEM_SN,
 *                SCP_MST_BOD_N_V, SCP_MST_SHIPMENT_LOT_SIZE, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM
 * Target Tables: SSP_ANL_SHIP_PLAN_C (INSERT 만. 같은 법인·기준일 DELETE 는 PR_SSP_ANL_SHIP_PLAN_CUTOFF 가 먼저 수행)
 *                작업 GTT : GT_SSP_ANL_SHIP_PLAN_C (#tmp_SSP_ANL_SHIP_PLAN_C), GT_SSP_ANL_SHIP_PLAN_C_BOH (#tmp_BOH)
 * Logic        :
 *   1. BOH(MES + ESS Packer + OWMS 전일 재고) 적재
 *   2. FP 자동생성 대상(FP_AUTO_SHIP_FROM_TO)·PACK 품목만 INTN_MOVEMENT, PROD_PLAN, SHIP_PLAN(확정 + 프로즌 이후 생산계획) 생성
 *   3. SHIP_PLAN 0 채움 후 TO_SITE·LOT_SIZE·RATE 보정
 *   4. SHIP_PLAN 행 순서대로 : 전일 재고 + 생산 * (100 - RATE)% 를 LOT 단위로 SHIP_PLAN 산정, WH_STOCK 갱신(MERGE)
 *   5. SHIP_PLAN BOD·ETD·ETA·INCOTERMS 보정, MEASURE·일자 0 채움, CONTAINER 산정 후 SSP_ANL_SHIP_PLAN_C 추가 적재
 *   6. 오류 시 R_ERROR_MSG 반환 (트랜잭션 제어는 호출부)
 * Conversion   : #tmp -> GTT(진입부 DELETE), 커서 FETCH/WHILE -> 커서 FOR(ORDER BY + NULLS FIRST),
 *                SELECT @var = (복수행 마지막/0행 유지) -> FOR 루프 대입, INT 변수 -> NUMBER + TRUNC(MSSQL 버림 동일),
 *                UPDATE..FROM JOIN -> MERGE(ROWID, ROW_NUMBER 1건 고정), ISNULL(a,'')=ISNULL(b,'') -> NVL(a,' ')=NVL(b,' '),
 *                IIF(ISNUMERIC()) -> REGEXP_LIKE 정수 판정, PP/MV 자기조인은 원본 조건 보존 위해 ANSI LEFT JOIN 유지
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.06.09	강주용			[E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경 
 * 2026.08.13	강주용			[E20260811-000692] ESMI AZ 링크 2호기 생산계획 받아오지 못하는 현상 처리
 * 2026.10.26   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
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

    V_CUTOFF_NEXT_DATE      VARCHAR2(8 CHAR);   /* 원본 선언만 있고 미사용 */

    /* 원본 CONVERT(VARCHAR, DATEADD(D, -1, CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112) 등 반복식 선계산 */
    V_PREV_YYYYMMDD         VARCHAR2(8 CHAR);
    D_DATA_START            DATE;
    D_DATA_END              DATE;
    D_PREV_DATE             DATE;

    V_X_MEASURE             VARCHAR2(100 CHAR);

    /* 2-5 커서 루프 작업 변수 (원본 INT 선언 -> NUMBER + 대입 시 TRUNC : MSSQL numeric->int 변환은 버림, Oracle 정수형 대입은 반올림) */
    N_TMP_MOVE_QTY          NUMBER;
    N_TMP_BALANCE           NUMBER;   /* 원본 선언·초기화만, 계산부는 주석 처리됨 */
    N_TMP_WH_STOCK          NUMBER;
    N_TMP_CFM_QTY           NUMBER;
    N_TMP_SP_QTY            NUMBER;
    N_TMP_FP_QTY            NUMBER;
    N_IDX                   NUMBER := 0;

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
        V_CUTOFF_NEXT_DATE    := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 1, 'YYYYMMDD');
        V_PREV_YYYYMMDD       := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD');
        D_DATA_START          := TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD');
        D_DATA_END            := TO_DATE(V_DATA_END_YYYYMMDD, 'YYYYMMDD');
        D_PREV_DATE           := TO_DATE(V_PREV_YYYYMMDD, 'YYYYMMDD');

        /* -------------------------------------------------------------------------------------------------------------
           2. MEASURE별 Data생성
           -------------------------------------------------------------------------------------------------------------
           temp 테이블 생성 : Measure까지 생성후 마지막에 한번에 입력하기 위해서
           (MSSQL #tmp_SSP_ANL_SHIP_PLAN_C -> Oracle GTT GT_SSP_ANL_SHIP_PLAN_C(LOT_SIZE, RATE 포함), 진입부 DELETE 로 초기화) */
        DELETE
          FROM GT_SSP_ANL_SHIP_PLAN_C;

        /* -------------------------------------------------------------------------------------------------------------
           2-1.일자별 WH_STOC 계산  : 당일 WH_STOC = EPR재고수량 + MES Available 수량(= Total 수량 - OQC NG수량-  MES/QMS Hold수량)
           , 익일 WH_STOC = 전일 WH_STOC + 전일 PROD_PLAN - 전일SHIP_PLAN - 전일INTN_MOVEMENT
           [C20200121-000352]-1 : ESS Packer 재고 적용(SSP_DNM_ESS_PACKER_STOCK_V)
           BOH : MES + OWMS (20210716, 요청자 김광희)
           (MSSQL #tmp_BOH -> Oracle GTT GT_SSP_ANL_SHIP_PLAN_C_BOH, 진입부 DELETE 로 초기화)
           ------------------------------------------------------------------------------------------------------------- */
        DELETE
          FROM GT_SSP_ANL_SHIP_PLAN_C_BOH;

        INSERT
          INTO GT_SSP_ANL_SHIP_PLAN_C_BOH
             ( DIVISION_ID
             , COMPANY_ID
             , PLAN_START_YYYYMMDD
             , ITEM_ID
             , FROM_SITE
             , QTY )
        SELECT X.DIVISION_ID           AS DIVISION_ID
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
                , X.FROM_SITE;

        /* -------------------------------------------------------------------------------------------------------------
           2-2. [S]INTN_MOVEMENT(Internal movement) : 법인간 이동(SCM_DNM_CELL_INHOUSE_PLAN_SN) CATEGORY = 'MOVING'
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
             , SCM_ADM_LOOKUP_MASTER_DETAIL T
         WHERE FS.DIVISION_ID = M.DIVISION_ID
           AND FS.PLANT_ID    = M.PLANT_ID
           AND T.SEGMENT1     = FS.DIVISION_ID
           AND T.SEGMENT2     = FS.SCM_SITE_ID
           AND T.SEGMENT4     = M.ITEM_ID
           AND M.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
           AND EXISTS (SELECT 1
                         FROM GT_SSP_ANL_SHIP_PLAN_C IT
                        WHERE IT.DIVISION_ID         = M.DIVISION_ID
                          AND IT.COMPANY_ID          = M.COMPANY_ID
                          AND IT.FROM_SITE           = FS.SCM_SITE_ID
                          AND IT.ITEM_ID             = M.ITEM_ID
                          AND IT.MEASURE IN (/*'SHIP_REQ',*/ 'SHIP_PLAN', 'PROD_PLAN')
                          AND IT.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD)
           AND FS.SITE_TYPE   = 'PLANT'
           AND FS.OSP_YN      = 'N'
           AND T.LOOKUP_TYPE  = 'FP_AUTO_SHIP_FROM_TO'
           AND T.VALID_YN     = 'Y'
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
           2-3. [P]PROD_PLAN(Production)         : SCM_DNM_PLAN_FROZEN_V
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
             , SCM_ADM_LOOKUP_MASTER_DETAIL T
             , SCM_MST_ITEM_SN I   /* PACK 인것만 */
         WHERE T.SEGMENT1            = X.DIVISION_ID
           AND T.SEGMENT2            = X.FROM_SITE
           AND T.SEGMENT4            = X.ITEM_ID
           AND X.DIVISION_ID         = I.DIVISION_ID
           AND X.COMPANY_ID          = I.COMPANY_ID
           AND X.ITEM_ID             = I.ITEM_ID
           AND T.LOOKUP_TYPE         = 'FP_AUTO_SHIP_FROM_TO'
           AND T.VALID_YN            = 'Y'
           AND I.SCP_OPERATION_GROUP = 'P'
         GROUP BY X.DIVISION_ID
                , X.COMPANY_ID
                , X.ITEM_ID
                , X.FROM_SITE
                , X.YYYYMMDD;

        /* -------------------------------------------------------------------------------------------------------------
           2-4. [S]SHIP_PLAN(Shipment Plan): 출하확정 + 출하요청 (확정구간 : SCM_MST_SITE.SHIP_FROZEN)
           -------------------------------------------------------------------------------------------------------------
                확정구간 : 출하확정(SSP_ANL_SHIP_CONFIRM)
                확정구간 이후 : 출하확정(SSP_ANL_SHIP_CONFIRM) + 생산계획(PROD_PLAN)
           (RATE : 원본 IIF(ISNUMERIC(T.ATTRIBUTE1) = 0, NULL, T.ATTRIBUTE1) -> INT 컬럼 적재.
                   정수 문자열만 숫자로, 그 외 NULL. 원본에서 '50.5' 같은 소수 문자열은 INT 변환 오류 -> 여기서는 NULL)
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
             , LOT_SIZE
             , RATE )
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
             , TRUNC(L.LOT_SIZE)         AS LOT_SIZE   /* INT 컬럼 적재(버림) */
             , X.RATE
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
                     , CASE WHEN REGEXP_LIKE(T.ATTRIBUTE1, '^\s*[+-]?[0-9]+\s*$') THEN TO_NUMBER(TRIM(T.ATTRIBUTE1)) END  AS RATE
                  FROM SSP_ANL_SHIP_CONFIRM C
                     , SCP_MST_BOD_N_V B
                     , SCM_ADM_LOOKUP_MASTER_DETAIL T
                     , SCP_MST_SHIPMENT_LOT_SIZE L
                 WHERE B.DIVISION_ID(+)    = C.DIVISION_ID
                   AND B.BOD_ID(+)         = C.BOD_ID
                   AND T.SEGMENT1          = C.DIVISION_ID
                   AND T.SEGMENT2          = C.FROM_SITE
                   AND T.SEGMENT3          = C.TO_SITE
                   AND T.SEGMENT4          = C.ITEM_ID
                   AND L.DIVISION_ID(+)    = C.DIVISION_ID
                   AND L.FROM_SITE(+)      = C.FROM_SITE
                   AND L.TO_SITE(+)        = C.TO_SITE
                   AND L.ITEM_ID(+)        = C.ITEM_ID
                   AND L.TRANSPORT_MODE(+) = C.TRANSPORT_MODE
                   AND L.VALID_YN(+)       = 'Y'
                   /* AND L.SPLIT_YN       = 'Y' -- 분할대상인것만 분할(2018.12.18) */
                   AND C.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                   AND T.LOOKUP_TYPE       = 'FP_AUTO_SHIP_FROM_TO'
                   AND T.VALID_YN          = 'Y'
                   AND C.CHANGE_TYPE       = 'C'   /* 확정 */
                   AND C.YYYYMMDD BETWEEN V_PLAN_START_YYYYMMDD AND V_DATA_END_YYYYMMDD
                   AND FN_GET_SSP_SITE_INFO(C.DIVISION_ID, C.FROM_SITE, 'COMPANY_ID') = V_COMPANY_ID
                 UNION ALL
                /* 확정기간 이후 출하요청 */
                SELECT R.DIVISION_ID
                     , R.ITEM_ID
                     , R.FROM_SITE
                     , T.SEGMENT3                         AS TO_SITE
                     , R.YYYYMMDD
                     , B.BOD_ID
                     , R.QTY
                     , B.ROUTE_ID
                     , B.SSP_INCOTERMS                    AS INCOTERMS
                     , B.TRANSPORT_MODE
                     , R.PROJECT_CODE
                     , R.FCST_TYPE
                     /* ,R.FCST_ETD_DATE
                        ,R.FCST_ETA_DATE
                        ,R.ETD_DATE
                        ,R.ETA_DATE */
                     , R.YYYYMMDD                         AS FCST_ETD_DATE
                     , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD)  AS FCST_ETA_DATE
                     , R.YYYYMMDD                         AS ETD_DATE
                     , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD)  AS ETA_DATE
                     , 'N'                                AS CONFIRM_FLAG
                     , R.CONFIRM_ID
                     , R.REQUESTOR
                     , CASE WHEN REGEXP_LIKE(T.ATTRIBUTE1, '^\s*[+-]?[0-9]+\s*$') THEN TO_NUMBER(TRIM(T.ATTRIBUTE1)) END  AS RATE
                  FROM GT_SSP_ANL_SHIP_PLAN_C R
                     , SCM_ADM_LOOKUP_MASTER_DETAIL T
                     , SCP_MST_BOD_N_V B
                 WHERE T.SEGMENT1    = R.DIVISION_ID
                   AND T.SEGMENT2    = R.FROM_SITE
                   AND T.SEGMENT4    = R.ITEM_ID
                   AND B.DIVISION_ID = T.SEGMENT1
                   AND B.BOD_ID      = T.SEGMENT5
                   AND R.DIVISION_ID IN (SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_DIVISION_ID, ',')))
                   AND EXISTS (SELECT 1   /* 컴펌 수량이 있는 건은 제외 (원본 주석 그대로, 실제 조건은 EXISTS) */
                                 FROM SSP_ANL_SHIP_CONFIRM XC
                                WHERE XC.DIVISION_ID          = R.DIVISION_ID
                                  AND XC.FROM_SITE_COMPANY_ID = R.COMPANY_ID
                                  AND XC.ITEM_ID              = R.ITEM_ID
                                  AND XC.FROM_SITE            = R.FROM_SITE
                                  AND XC.TO_SITE              = R.TO_SITE
                                  AND XC.YYYYMMDD             = R.YYYYMMDD)
                   AND T.LOOKUP_TYPE = 'FP_AUTO_SHIP_FROM_TO'
                   AND T.VALID_YN    = 'Y'
                   AND R.MEASURE     = 'PROD_PLAN'
                   AND R.YYYYMMDD >= CASE WHEN FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD) <= 0 THEN V_PLAN_START_YYYYMMDD
                                          ELSE TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                                     END
                   AND R.YYYYMMDD < V_DATA_END_YYYYMMDD
                   AND R.COMPANY_ID = V_COMPANY_ID) X
             , SCP_MST_SHIPMENT_LOT_SIZE L
             , SCM_MST_ITEM_SN I   /* PACK 인것만 */
         WHERE L.DIVISION_ID(+)    = X.DIVISION_ID
           AND L.FROM_SITE(+)      = X.FROM_SITE
           AND L.TO_SITE(+)        = X.TO_SITE
           AND L.ITEM_ID(+)        = X.ITEM_ID
           AND L.TRANSPORT_MODE(+) = X.TRANSPORT_MODE
           AND L.VALID_YN(+)       = 'Y'
           /* AND L.SPLIT_YN       = 'Y' -- 분할대상인것만 분할(2018.12.18) */
           AND X.DIVISION_ID       = I.DIVISION_ID
           AND X.ITEM_ID           = I.ITEM_ID
           AND I.SCP_OPERATION_GROUP = 'P'
           AND I.COMPANY_ID        = V_COMPANY_ID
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
                , X.REQUESTOR
                , L.LOT_SIZE
                , X.RATE;

        /* -------------------------------------------------------------------------------------------------------------
           2-5. 존재하지 않는 경우, 해당 SHIP_PLAN MEASURE를 0으로 추가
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
             , CONFIRM_ID
             , LOT_SIZE
             , RATE )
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
             , SUB.LOT_SIZE
             , SUB.RATE
          FROM (SELECT B.DIVISION_ID
                     , B.COMPANY_ID
                     , B.PLAN_START_YYYYMMDD
                     , B.ITEM_ID
                     , B.FROM_SITE
                     , B.TO_SITE
                     , B.MEASURE
                     , A.YYYYMMDD
                     , B.BOD_ID
                     , B.INCOTERMS
                     , B.TRANSPORT_MODE
                     , B.PROJECT_CODE
                     , B.FCST_TYPE
                     , B.LOT_SIZE
                     , B.RATE
                  FROM (/* 56 DAYS (7*8) */
                        SELECT IA.BASIS_YYYYMMDD AS YYYYMMDD
                          FROM SCM_SYS_CALENDAR_M IA
                         WHERE 1 = 1
                           AND IA.BASIS_YYYYMMDD >= V_DATA_START_YYYYMMDD
                           AND IA.BASIS_YYYYMMDD <  V_DATA_END_YYYYMMDD) A
                     , (SELECT /* --DISTINCT */
                               IB.DIVISION_ID
                             , IB.COMPANY_ID
                             , IB.PLAN_START_YYYYMMDD
                             , IB.ITEM_ID
                             , IB.FROM_SITE
                             , MAX(IB.TO_SITE)  AS TO_SITE
                             , 'SHIP_PLAN'      AS MEASURE
                             , '-'              AS BOD_ID
                             , '-'              AS INCOTERMS
                             , '-'              AS TRANSPORT_MODE
                             , '-'              AS PROJECT_CODE
                             , '-'              AS FCST_TYPE
                             , MAX(IB.LOT_SIZE) AS LOT_SIZE
                             , MAX(IB.RATE)     AS RATE
                          FROM GT_SSP_ANL_SHIP_PLAN_C IB
                         WHERE 1 = 1
                           AND IB.MEASURE IN ('SHIP_PLAN', 'PROD_PLAN')
                         GROUP BY IB.DIVISION_ID
                                , IB.COMPANY_ID
                                , IB.PLAN_START_YYYYMMDD
                                , IB.ITEM_ID
                                , IB.FROM_SITE
                                /* , LOT_SIZE */) B) SUB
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
                              AND Z.YYYYMMDD            = SUB.YYYYMMDD
                              AND Z.MEASURE             = 'SHIP_PLAN');

        /* TO_SITE / LOT_SIZE 갱신
           (원본 UPDATE C ... FROM #tmp C JOIN T JOIN B LEFT JOIN L -> MERGE(ROWID).
            조인 결과가 한 행에 여러 건이면 MSSQL 은 임의 1건 -> ROW_NUMBER 로 1건 고정(정렬 기준 명시, 비결정 제거)) */
        MERGE INTO GT_SSP_ANL_SHIP_PLAN_C C
        USING (SELECT IX.RID
                    , IX.TO_SITE
                    , IX.LOT_SIZE
                    , IX.RATE
                 FROM (SELECT C2.ROWID                                         AS RID
                            , T.SEGMENT3                                       AS TO_SITE
                            , TRUNC(L.LOT_SIZE)                                AS LOT_SIZE
                            , CASE WHEN REGEXP_LIKE(T.ATTRIBUTE1, '^\s*[+-]?[0-9]+\s*$') THEN TO_NUMBER(TRIM(T.ATTRIBUTE1)) END  AS RATE
                            , ROW_NUMBER() OVER (PARTITION BY C2.ROWID
                                                     ORDER BY T.SEGMENT3 NULLS FIRST
                                                            , T.SEGMENT5 NULLS FIRST
                                                            , L.LOT_SIZE NULLS FIRST)  AS RN
                         FROM GT_SSP_ANL_SHIP_PLAN_C C2
                            , SCM_ADM_LOOKUP_MASTER_DETAIL T
                            , SCP_MST_BOD_N_V B
                            , SCP_MST_SHIPMENT_LOT_SIZE L
                        WHERE T.SEGMENT1          = C2.DIVISION_ID
                          AND T.SEGMENT2          = C2.FROM_SITE
                          AND T.SEGMENT4          = C2.ITEM_ID
                          AND B.DIVISION_ID       = T.SEGMENT1
                          AND B.BOD_ID            = T.SEGMENT5
                          AND L.DIVISION_ID(+)    = C2.DIVISION_ID
                          AND L.FROM_SITE(+)      = C2.FROM_SITE
                          AND L.TO_SITE(+)        = T.SEGMENT3
                          AND L.ITEM_ID(+)        = C2.ITEM_ID
                          AND L.TRANSPORT_MODE(+) = B.TRANSPORT_MODE
                          AND L.VALID_YN(+)       = 'Y'
                          /* AND L.SPLIT_YN       = 'Y' -- 분할대상인것만 분할(2018.12.18) */
                          AND T.LOOKUP_TYPE       = 'FP_AUTO_SHIP_FROM_TO'
                          AND T.VALID_YN          = 'Y'
                          AND C2.MEASURE          = 'SHIP_PLAN'
                          AND (NVL(C2.TO_SITE, '-') = '-' OR C2.LOT_SIZE IS NULL)) IX
                WHERE IX.RN = 1) N
           ON (C.ROWID = N.RID)
         WHEN MATCHED THEN
              UPDATE
                 SET C.TO_SITE  = N.TO_SITE
                   , C.LOT_SIZE = N.LOT_SIZE
                   , C.RATE     = N.RATE;

        /* -------------------------------------------------------------------------------------------------------------
           2-5. SHIP_PLAN, BALANCE, WH_STOCK 일자별 생성
           -------------------------------------------------------------------------------------------------------------
           SHIP_PLAN : WH_STOCK(전일자) + BALANCE(전일자) / LOT SIZE 정수형 값
           BALANCE   : WH_STOCK(전일자) + BALANCE(전일자) / LOT SIZE 나머지 값
           WH_STOCK  : PROD_PLAN + BALANCE
           (원본 CURSOR CUR_PLAN_P FETCH/WHILE -> 커서 FOR 루프. 행 처리 순서가 결과에 영향(전일 WH_STOCK 참조) ->
            ORDER BY 원본 그대로 + NULLS FIRST(MSSQL ASC NULL 우선))
           ------------------------------------------------------------------------------------------------------------- */
        FOR CUR_PLAN_P IN (
            SELECT DIVISION_ID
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
                 , ATTRIBUTE1
                 , LOT_SIZE
                 , RATE
              FROM GT_SSP_ANL_SHIP_PLAN_C
             WHERE MEASURE = 'SHIP_PLAN'
             ORDER BY DIVISION_ID NULLS FIRST
                    , COMPANY_ID NULLS FIRST
                    , PLAN_START_YYYYMMDD NULLS FIRST
                    , ITEM_ID NULLS FIRST
                    , FROM_SITE NULLS FIRST
                    , TO_SITE NULLS FIRST
                    , MEASURE NULLS FIRST
                    , YYYYMMDD NULLS FIRST
        ) LOOP

            /* Idx 1씩 증가 */
            N_IDX          := N_IDX + 1;
            N_TMP_MOVE_QTY := 0;
            N_TMP_CFM_QTY  := 0;
            N_TMP_BALANCE  := 0;
            N_TMP_WH_STOCK := 0;
            N_TMP_SP_QTY   := 0;
            N_TMP_FP_QTY   := 0;

            /* 전일자 재고 조회 */
            IF CUR_PLAN_P.PLAN_START_YYYYMMDD = CUR_PLAN_P.YYYYMMDD THEN

                /* 원본 SELECT TOP 1 @tmpWH_STOCK = ISNULL(B.QTY, 0) : 0행이면 변수 유지(0) */
                FOR R IN (SELECT NVL(B.QTY, 0)  AS QTY
                            FROM GT_SSP_ANL_SHIP_PLAN_C_BOH B
                           WHERE B.DIVISION_ID         = CUR_PLAN_P.DIVISION_ID
                             AND B.COMPANY_ID          = CUR_PLAN_P.COMPANY_ID
                             AND B.PLAN_START_YYYYMMDD = CUR_PLAN_P.YYYYMMDD
                             AND B.ITEM_ID             = CUR_PLAN_P.ITEM_ID
                             AND B.FROM_SITE           = CUR_PLAN_P.FROM_SITE
                             AND ROWNUM = 1) LOOP
                    N_TMP_WH_STOCK := TRUNC(R.QTY);
                END LOOP;

            ELSE

                SELECT TRUNC(NVL(SUM(C.QTY), 0))
                  INTO N_TMP_WH_STOCK
                  FROM GT_SSP_ANL_SHIP_PLAN_C C
                 WHERE C.DIVISION_ID = CUR_PLAN_P.DIVISION_ID
                   AND C.COMPANY_ID  = CUR_PLAN_P.COMPANY_ID
                   AND C.YYYYMMDD    = TO_CHAR(TO_DATE(CUR_PLAN_P.YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD')
                   AND C.ITEM_ID     = CUR_PLAN_P.ITEM_ID
                   AND C.FROM_SITE   = CUR_PLAN_P.FROM_SITE
                   AND C.MEASURE     = 'WH_STOCK';
                   /* AND C.MEASURE				IN ('PROD_PLAN','BALANCE')
                      GROUP BY DIVISION_ID, COMPANY_ID, YYYYMMDD, ITEM_ID, FROM_SITE */

            END IF;

            /* SHIP_PLAN 수량 갱신 (전일자재고수량 + 당일생산출하가능수량) / LOT SIZE 정수형)
               원본 SELECT @var = ... FROM (복수행이면 마지막 행 값, 0행이면 변수 유지) -> FOR 루프에서 행마다 대입
               원본 MV 조인 조건이 PP.MEASURE = 'INTN_MOVEMENT' (MV 아님) -> 항상 불일치, MOVE_QTY 0. 원본 동작 그대로 유지
               ((+) 로 표현 불가한 조건이라 이 문장만 ANSI LEFT OUTER JOIN 사용)
               LOT_SIZE NULL/0 이고 프로즌 구간 밖이면 두번째 WHEN 에서 0 나눗셈 오류 -> 원본과 동일하게 오류 발생 */
            FOR R IN (SELECT CASE WHEN TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                               + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, CUR_PLAN_P.DIVISION_ID, CUR_PLAN_P.FROM_SITE, V_PLAN_START_YYYYMMDD) /*-@tmpFrozenCnt*/
                                             , 'YYYYMMDD') > CUR_PLAN_P.YYYYMMDD
                                       THEN CASE WHEN NVL(C.CONFIRM_ID, '-') <> '-' THEN NVL(C.QTY, 0) ELSE 0 END   /* 컴펌:프로즌기간에는 컴펌수량만 */
                                  /* 전일자재고 + (FP생산수량 * 재고비율) / LOT SIZE */
                                  WHEN TRUNC((N_TMP_WH_STOCK + (NVL(PP.QTY, 0) * ((100 - NVL(C.RATE, 0)) / 100))) / NVL(CUR_PLAN_P.LOT_SIZE, 0)) * NVL(CUR_PLAN_P.LOT_SIZE, 0) < NVL(CUR_PLAN_P.LOT_SIZE, 0)
                                       THEN 0   /* LOT SIZE보다 작은경우 */
                                  WHEN NVL(CUR_PLAN_P.LOT_SIZE, 0) = 0
                                       THEN TRUNC(N_TMP_WH_STOCK + (NVL(PP.QTY, 0) * ((100 - NVL(C.RATE, 0)) / 100)))   /* LOT SIZE가 없는경우 전부 계획으로 잡는다. */
                                  ELSE TRUNC((N_TMP_WH_STOCK + (NVL(PP.QTY, 0) * ((100 - NVL(C.RATE, 0)) / 100))) / NVL(CUR_PLAN_P.LOT_SIZE, 0)) * NVL(CUR_PLAN_P.LOT_SIZE, 0)
                             END                                                                   AS SP_QTY
                           , NVL(PP.QTY, 0)                                                        AS FP_QTY
                           /* , @tmpBALANCE = CASE WHEN ISNULL(C.CONFIRM_ID, '-') != '-' THEN ISNULL(PP.QTY, 0) - ISNULL(C.QTY, 0)
                                  WHEN ISNULL(PP.QTY, 0) < ISNULL(@LOT_SIZE, 0) THEN ISNULL(PP.QTY, 0)
                                  ELSE ISNULL(PP.QTY, 0) % ISNULL(@LOT_SIZE, 1)
                             END */
                           , CASE WHEN NVL(C.CONFIRM_ID, '-') <> '-' THEN C.QTY ELSE 0 END       AS CFM_QTY    /* 컴펌 수량 */
                           , NVL(MV.QTY, 0)                                                        AS MOVE_QTY   /* 이동계획 */
                        FROM GT_SSP_ANL_SHIP_PLAN_C C
                             LEFT OUTER JOIN GT_SSP_ANL_SHIP_PLAN_C PP
                               ON C.DIVISION_ID = PP.DIVISION_ID
                              AND C.COMPANY_ID  = PP.COMPANY_ID
                              AND C.ITEM_ID     = PP.ITEM_ID
                              AND C.FROM_SITE   = PP.FROM_SITE
                              AND C.YYYYMMDD    = PP.YYYYMMDD
                              AND PP.MEASURE    = 'PROD_PLAN'
                             LEFT OUTER JOIN GT_SSP_ANL_SHIP_PLAN_C MV
                               ON C.DIVISION_ID = MV.DIVISION_ID
                              AND C.COMPANY_ID  = MV.COMPANY_ID
                              AND C.ITEM_ID     = MV.ITEM_ID
                              AND C.FROM_SITE   = MV.FROM_SITE
                              AND C.YYYYMMDD    = MV.YYYYMMDD
                              AND PP.MEASURE    = 'INTN_MOVEMENT'
                       WHERE C.DIVISION_ID         = CUR_PLAN_P.DIVISION_ID
                         AND C.COMPANY_ID          = CUR_PLAN_P.COMPANY_ID
                         AND C.PLAN_START_YYYYMMDD = CUR_PLAN_P.PLAN_START_YYYYMMDD
                         AND C.ITEM_ID             = CUR_PLAN_P.ITEM_ID
                         AND C.FROM_SITE           = CUR_PLAN_P.FROM_SITE
                         AND C.TO_SITE             = CUR_PLAN_P.TO_SITE
                         AND C.YYYYMMDD            = CUR_PLAN_P.YYYYMMDD
                         AND C.BOD_ID              = CUR_PLAN_P.BOD_ID
                         AND C.INCOTERMS           = CUR_PLAN_P.INCOTERMS
                         AND C.TRANSPORT_MODE      = CUR_PLAN_P.TRANSPORT_MODE
                         AND C.PROJECT_CODE        = CUR_PLAN_P.PROJECT_CODE
                         AND C.FCST_TYPE           = CUR_PLAN_P.FCST_TYPE
                         AND C.MEASURE             = 'SHIP_PLAN'
                         /* 원본 ISNULL(x, 0/'') = ISNULL(@x, 0/'') : NULL 끼리 같음 -> NVL(숫자 0 / 문자 ' ') */
                         AND NVL(C.LOT_SIZE, 0)      = NVL(CUR_PLAN_P.LOT_SIZE, 0)
                         AND NVL(C.ROUTE_ID, 0)      = NVL(CUR_PLAN_P.ROUTE_ID, 0)
                         AND NVL(C.CONFIRM_FLAG, ' ') = NVL(CUR_PLAN_P.CONFIRM_FLAG, ' ')
                         AND NVL(C.CONFIRM_ID, ' ')   = NVL(CUR_PLAN_P.CONFIRM_ID, ' ')
                         AND NVL(C.REQUESTOR, ' ')    = NVL(CUR_PLAN_P.REQUESTOR, ' ')
                         AND NVL(C.ATTRIBUTE1, ' ')   = NVL(CUR_PLAN_P.ATTRIBUTE1, ' ')) LOOP

                N_TMP_SP_QTY   := TRUNC(R.SP_QTY);
                N_TMP_FP_QTY   := TRUNC(R.FP_QTY);
                N_TMP_CFM_QTY  := TRUNC(R.CFM_QTY);
                N_TMP_MOVE_QTY := TRUNC(R.MOVE_QTY);

            END LOOP;

            UPDATE GT_SSP_ANL_SHIP_PLAN_C C
               SET C.QTY = N_TMP_SP_QTY
             WHERE C.DIVISION_ID         = CUR_PLAN_P.DIVISION_ID
               AND C.COMPANY_ID          = CUR_PLAN_P.COMPANY_ID
               AND C.PLAN_START_YYYYMMDD = CUR_PLAN_P.PLAN_START_YYYYMMDD
               AND C.ITEM_ID             = CUR_PLAN_P.ITEM_ID
               AND C.FROM_SITE           = CUR_PLAN_P.FROM_SITE
               AND C.TO_SITE             = CUR_PLAN_P.TO_SITE
               AND C.YYYYMMDD            = CUR_PLAN_P.YYYYMMDD
               AND C.BOD_ID              = CUR_PLAN_P.BOD_ID
               AND C.INCOTERMS           = CUR_PLAN_P.INCOTERMS
               AND C.TRANSPORT_MODE      = CUR_PLAN_P.TRANSPORT_MODE
               AND C.PROJECT_CODE        = CUR_PLAN_P.PROJECT_CODE
               AND C.FCST_TYPE           = CUR_PLAN_P.FCST_TYPE
               AND C.MEASURE             = 'SHIP_PLAN'
               AND NVL(C.LOT_SIZE, 0)       = NVL(CUR_PLAN_P.LOT_SIZE, 0)
               AND NVL(C.ROUTE_ID, 0)       = NVL(CUR_PLAN_P.ROUTE_ID, 0)
               AND NVL(C.CONFIRM_FLAG, ' ') = NVL(CUR_PLAN_P.CONFIRM_FLAG, ' ')
               AND NVL(C.CONFIRM_ID, ' ')   = NVL(CUR_PLAN_P.CONFIRM_ID, ' ')
               AND NVL(C.REQUESTOR, ' ')    = NVL(CUR_PLAN_P.REQUESTOR, ' ')
               AND NVL(C.ATTRIBUTE1, ' ')   = NVL(CUR_PLAN_P.ATTRIBUTE1, ' ');

            /* -------------------------------------------------------------------------------------------------------------
               2-7.일자별 WH_STOC 계산  : 당일 WH_STOC = EPR재고수량 + MES Available 수량(= Total 수량 - OQC NG수량-  MES/QMS Hold수량)
               , 익일 WH_STOC = 전일 WH_STOC + 전일 PROD_PLAN - 전일SHIP_PLAN - 전일INTN_MOVEMENT
               [C20200121-000352]-1 : ESS Packer 재고 적용(SSP_DNM_ESS_PACKER_STOCK_V)
               BOH : MES + OWMS (20210716, 요청자 김광희)
               ------------------------------------------------------------------------------------------------------------- */
            /* WH_STOCK 등록 */
            MERGE INTO GT_SSP_ANL_SHIP_PLAN_C C
            USING (SELECT CUR_PLAN_P.DIVISION_ID          AS DIVISION_ID
                        , CUR_PLAN_P.COMPANY_ID           AS COMPANY_ID
                        , CUR_PLAN_P.PLAN_START_YYYYMMDD  AS PLAN_START_YYYYMMDD
                        , CUR_PLAN_P.ITEM_ID              AS ITEM_ID
                        , CUR_PLAN_P.FROM_SITE            AS FROM_SITE
                        , '-'                             AS TO_SITE
                        , 'WH_STOCK'                      AS MEASURE
                        , CUR_PLAN_P.YYYYMMDD             AS YYYYMMDD
                        , '-'                             AS BOD_ID
                        , N_TMP_WH_STOCK + N_TMP_FP_QTY - CASE WHEN N_TMP_CFM_QTY <> 0 THEN N_TMP_CFM_QTY ELSE N_TMP_SP_QTY END
                                                          AS QTY
                        , '-'                             AS INCOTERMS
                        , '-'                             AS TRANSPORT_MODE
                        , '-'                             AS PROJECT_CODE
                        , '-'                             AS FCST_TYPE
                        , '-'                             AS CONFIRM_ID
                     FROM DUAL) N
               ON (    C.DIVISION_ID         = N.DIVISION_ID
                   AND C.COMPANY_ID          = N.COMPANY_ID
                   AND C.ITEM_ID             = N.ITEM_ID
                   AND C.FROM_SITE           = N.FROM_SITE
                   AND C.MEASURE             = N.MEASURE
                   AND C.YYYYMMDD            = N.YYYYMMDD
                   AND C.PLAN_START_YYYYMMDD = N.PLAN_START_YYYYMMDD)
             WHEN MATCHED THEN
                  UPDATE
                     SET C.QTY = C.QTY - N_TMP_CFM_QTY
             WHEN NOT MATCHED THEN
                  INSERT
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
                  VALUES
                       ( N.DIVISION_ID
                       , N.COMPANY_ID
                       , N.PLAN_START_YYYYMMDD
                       , N.ITEM_ID
                       , N.FROM_SITE
                       , '-'                       /* TO_SITE */
                       , 'WH_STOCK'                /* MEASURE */
                       , N.YYYYMMDD
                       , '-'                       /* BOD_ID */
                       , N.QTY - N_TMP_MOVE_QTY    /* QTY */
                       , '-'                       /* INCOTERMS */
                       , '-'                       /* TRANSPORT_MODE */
                       , '-'                       /* PROJECT_CODE */
                       , '-'                       /* FCST_TYPE */
                       , '-' );                    /* CONFIRM_ID */

            /* BALANCE 당일 등록 : 원본에서 MERGE 전체 주석 처리됨 (미이관) */

        END LOOP;

        /* SHIP_PLAN : BOD_ID / ETD / ETA / INCOTERMS / TRANS MODE 갱신
           (원본 UPDATE C ... FROM #tmp C LEFT JOIN #tmp WST JOIN T JOIN B -> MERGE(ROWID).
            WST 는 갱신 값에 쓰이지 않는 LEFT 조인이라 대상 행 집합에 영향 없음 -> 생략.
            조인 결과가 한 행에 여러 건이면 MSSQL 은 임의 1건 -> ROW_NUMBER 로 1건 고정(정렬 기준 명시)) */
        MERGE INTO GT_SSP_ANL_SHIP_PLAN_C C
        USING (SELECT IX.RID
                    , IX.BOD_ID
                    , IX.ROUTE_ID
                    , IX.SSP_INCOTERMS
                    , IX.TRANSPORT_MODE
                    , IX.ETD_DATE
                    , IX.ETA_DATE
                 FROM (SELECT C2.ROWID                                               AS RID
                            , B.BOD_ID
                            , B.ROUTE_ID
                            , B.SSP_INCOTERMS
                            , B.TRANSPORT_MODE
                            , C2.YYYYMMDD                                            AS ETD_DATE
                            , FN_GET_SSP_ETA_DATE(C2.DIVISION_ID, B.BOD_ID, C2.YYYYMMDD)  AS ETA_DATE
                            , ROW_NUMBER() OVER (PARTITION BY C2.ROWID
                                                     ORDER BY B.BOD_ID NULLS FIRST
                                                            , B.ROUTE_ID NULLS FIRST)  AS RN
                         FROM GT_SSP_ANL_SHIP_PLAN_C C2
                            , SCM_ADM_LOOKUP_MASTER_DETAIL T
                            , SCP_MST_BOD_N_V B
                        WHERE T.SEGMENT1      = C2.DIVISION_ID
                          AND T.SEGMENT2      = C2.FROM_SITE
                          AND T.SEGMENT3      = C2.TO_SITE
                          AND T.SEGMENT4      = C2.ITEM_ID
                          AND B.DIVISION_ID   = T.SEGMENT1
                          AND B.BOD_ID        = T.SEGMENT5
                          AND T.LOOKUP_TYPE   = 'FP_AUTO_SHIP_FROM_TO'
                          AND T.VALID_YN      = 'Y'
                          AND C2.MEASURE      = 'SHIP_PLAN'
                          AND NVL(C2.BOD_ID, '-') = '-'
                          AND C2.QTY          > 0) IX
                WHERE IX.RN = 1) N
           ON (C.ROWID = N.RID)
         WHEN MATCHED THEN
              UPDATE
                 SET C.BOD_ID         = N.BOD_ID
                   , C.ROUTE_ID       = N.ROUTE_ID
                   , C.INCOTERMS      = N.SSP_INCOTERMS
                   , C.TRANSPORT_MODE = N.TRANSPORT_MODE
                   , C.FCST_ETD_DATE  = N.ETD_DATE
                   , C.FCST_ETA_DATE  = N.ETA_DATE
                   , C.ETD_DATE       = N.ETD_DATE
                   , C.ETA_DATE       = N.ETA_DATE
                   , C.CONFIRM_FLAG   = 'N';

        /* -------------------------------------------------------------------------------------------------------------
           2-7. 존재하지 않는 경우, 해당 MEASURE를 0으로 추가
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
           2-8. MEASURE별 BUCKET일자별 0 채우기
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
           -------------------------------------------------------------------------------------------------------------
           PR_SSP_ANL_SHIP_PLAN_CUTOFF 에서 삭제 처리하고 있음. (원본 DELETE 주석 처리 그대로) */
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
           /* AND   T.MEASURE NOT IN (  'WH_STOCK', 'SHIP_REQ', 'INTN_MOVEMENT','CONTAINER')--'PROD_PLAN' */

        /* 원본 정상 종료 시 DROP TABLE #tmp_SSP_ANL_SHIP_PLAN_C -> GTT 비움 (ON COMMIT PRESERVE ROWS 세션 잔존 방지)
           #tmp_BOH 는 원본에서 DROP 하지 않음(세션 종료 시 소멸) -> 다음 호출 진입부 DELETE 로 초기화 */
        DELETE
          FROM GT_SSP_ANL_SHIP_PLAN_C;

    EXCEPTION
        WHEN OTHERS THEN
            /* 원본 CATCH : CLOSE/DEALLOCATE CUR_PLAN_P, SET @r_error_msg = ERROR_MESSAGE(), PRINT, RETURN -1
               -> 커서 FOR 루프는 예외 시 자동 CLOSE. 호출부가 R_ERROR_MSG IS NOT NULL 로 실패 판정 후 RAISE (원본 THROW 60000) */
            R_ERROR_MSG := SUBSTR(SQLERRM || ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 1000);
            RETURN;
    END;

    RETURN;

END PR_SSP_ANL_SHIP_PLAN_CUTOFF_FP_AUTO;