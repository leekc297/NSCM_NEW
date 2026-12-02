PROCEDURE PR_SSP_ANL_INVENTORY_RAW
(
      P_DIVISION_ID  IN VARCHAR2
)
/*
 * Program ID   : PR_SSP_ANL_INVENTORY_RAW
 * Description  : Batch Job JOB.SCMPROD_PLAN_SUPPLY_40_Creation에서 호출함.(PR_SSP_ANL_SHIP_PLAN_40 완료 후 수행)
 * OutTable     :
 * Execute      : EXEC PR_SSP_ANL_SHIPMENT_PLAN @v_division_id = '81' ,@v_plan_start_yyyymmdd = '20180326',@v_plan_type='PR',@v_seq='1',@p_user_id='scp_batch'
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.04.09   juhlee         Initial Release [PJ20189106} 전지.GSCM 고도화 이행 PROJECT
 *                             소형 INVENTORY_RAW 화면용 DATA생성
 *                             AGING 재고: 현재일 기준 가장 최근 CUTOFF일자 EX) 한국은 전날CUTOFF, 남경: 전전날 CUTOFF
 *                             OWMS 재고 : 전날 CUTOFF재고 @p_plan_start_yyyymmdd - 1
 * 2026.08.02   ZIONEX         [PJ202650304] NextSCM Migration
 */
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER            VARCHAR2(150 CHAR) := 'ssp_batch';
    /* SET     @v_batch_user = @p_user_id */
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SSP_ANL_INVENTORY_RAW';
    V_LOG_TYPE              VARCHAR2(30 CHAR);    /* START/END/ERROR/... */
    N_LOG_COUNT             INTEGER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);   /* ▶ 상세설명 */
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'PR_SSP_ANL_INVENTORY_RAW'; /* ▶ 테이블 필수 */
    D_EVENT_DATE            DATE;


    /* 임시 실행시간 확인용 */
    V_START_TIME            DATE := SYSDATE;      /* 원본 DATETIME = SYSDATETIME() (CV-015/CV-055) */
    V_EXEC_TIME             VARCHAR2(10 CHAR) := ''; /* '[00:00]'; */

    V_PLAN_START_YYYYMMDD   VARCHAR2(8 CHAR) := '';

    V_DIVISION_ID           VARCHAR2(30 CHAR) := '';

    V_PLAN_TYPE             VARCHAR2(30 CHAR) := '';
    V_SEQ                   INTEGER := 1;
BEGIN
    /*       --    SET ANSI_WARNINGS OFF;                      원본에서도 주석 처리된 줄(원문 그대로 보존) */

    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';

    V_DESCRIPTION := V_PROGRAM_NAME||':'||' SSP_ANL_INVENTORY_RAW INSERT LOGIC';
    D_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );

    V_DIVISION_ID := P_DIVISION_ID;


    BEGIN
        SAVEPOINT TX_SH;
        /* ---------------------------------------------------------------------------------------------------------------
           0. temp 테이블 생성 : Measure까지 생성후 마지막에 한번에 입력하기 위해서
           ---------------------------------------------------------------------------------------------------------------
                 DROP TABLE #tmp_SSP_ANL_INVENTORY_RAW
               CREATE TABLE #tmp_SSP_ANL_INVENTORY_RAW( ... 32개 컬럼 ... ); */
        DELETE
          FROM GT_SSPINVR_ANL_INVENTORY_RAW;

        /* 현재 VESION PLAN 정보 */
        SELECT MAX(PLAN_START_YYYYMMDD)
             , MAX(PLAN_SEQ)
             , MAX(PLAN_TYPE)
          INTO V_PLAN_START_YYYYMMDD
             , V_SEQ
             , V_PLAN_TYPE
          FROM SSP_PLAN_VERSION_V
         WHERE PLAN_TYPE    = 'SP'
           AND DIVISION_ID  = V_DIVISION_ID
           AND CONFIRM_FLAG = 'Y'
           AND PLAN_START_YYYYMMDD = (SELECT MAX(PLAN_START_YYYYMMDD)
                                        FROM SSP_PLAN_VERSION_V T
                                       WHERE T.DIVISION_ID  = V_DIVISION_ID
                                         AND T.PLAN_TYPE    = 'SP'
                                         AND T.CONFIRM_FLAG = 'Y');

        /* ---------------------------------------------------------------------------------------------------------------
           1. #tmp_SSP_ANL_INVENTORY_RAW 생성
              AGING재고 + OWMS재고 (생성시점 최신 정보)
           --------------------------------------------------------------------------------------------------------------- */
        INSERT
          INTO GT_SSPINVR_ANL_INVENTORY_RAW
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , PLANT_ID
             , SCM_SITE_ID
             , INV_TYPE
             , ITEM_ID
             , FACTORY_ID
             , STORAGE_ID
             , LOT_ID
             , PROD_DATE
             , PALLET_ID
             , SOC
             , CAPACITY_GRADE
             , GRADE
             , STOCK_STATUS
             , ROUTE_ID
             , OPERATION_ID
             , LINE_ID
             , OP_START_TIME
             , REMAIN_LEAD_TIME
             , EXP_FORMATION_END_DATE
             , HOLD_YN
             , SPECIAL_YN
             , STOCK_QTY
             , HOLD_QTY
             , AVAILABLE_QTY
             , LONG_QTY
             , EXPIRATION_QTY
             , CUSTOMER_CODE
             , CUSTOMER_NAME )
        SELECT X.DIVISION_ID
             , V_PLAN_START_YYYYMMDD PLAN_START_YYYYMMDD
             , V_PLAN_TYPE PLAN_TYPE
             , V_SEQ SEQ
             , X.PLANT_ID
             , X.SCM_SITE_ID
             , X.INV_TYPE
             , X.ITEM_ID
             , X.FACTORY_ID
             , X.STORAGE_ID
             , X.LOT_ID
               /* 원본 LY.SEGMENT2+LM.SEGMENT2 + SUBSTRING(X.LOT_ID,6,2)
                  MSSQL SUBSTRING 은 입력이 NULL 일 때만 NULL(짧은 문자열이면 빈문자열)이라
                  판정원인은 LY.SEGMENT2 / LM.SEGMENT2 / X.LOT_ID 세 컬럼뿐이다. */
             , CASE WHEN LY.SEGMENT2 IS NULL OR LM.SEGMENT2 IS NULL OR X.LOT_ID IS NULL THEN NULL
                    ELSE LY.SEGMENT2||LM.SEGMENT2||SUBSTR(X.LOT_ID, 6, 2)
               END                                     /* PROD_DATE */
             , X.PALLET_ID
             , X.SOC
             , X.CAPACITY_GRADE
             , X.GRADE
             , X.STOCK_STATUS
             , X.ROUTE_ID
             , X.OPERATION_ID
             , X.LINE_ID
             , X.OP_START_TIME
             , X.REMAIN_LEAD_TIME
             , X.EXP_FORMATION_END_DATE
             , X.HOLD_YN
             , X.SPECIAL_YN
             , X.STOCK_QTY
             , X.HOLD_QTY
               /* AVAILABLE_QTY :  F(Formation) : STOCK_QTY - HOLD_QTY , O(Outbound W/M) : AVAILABLE_QTY = STOCK_QTY - BLOCK_QTY - LONG_QTY , 단 BLOCK_QTY , LONG_QTY 둘다 있으면, 큰수를 적용 */
             , CASE WHEN X.INV_TYPE = 'F' THEN X.STOCK_QTY - X.HOLD_QTY
                    ELSE X.AVAILABLE_QTY
               END AVAILABLE_QTY
             , X.LONG_QTY
             , X.EXPIRATION_QTY
             , X.CUSTOMER_CODE
             , X.CUSTOMER_NAME
          FROM ( /* Formation */
                SELECT A.DIVISION_ID AS DIVISION_ID
                     , A.PLANT_ID AS PLANT_ID
                     , A.SCM_SITE_ID AS SCM_SITE_ID
                     , 'F' AS INV_TYPE                 /* Formation */
                     , A.ITEM_ID AS ITEM_ID
                     , A.FACTORY_ID AS FACTORY_ID
                     , NULL AS STORAGE_ID
                     , A.LOT_ID AS LOT_ID
                     , NULL AS PALLET_ID
                     , NULL AS SOC
                     , NULL AS CAPACITY_GRADE
                     , NULL AS GRADE
                     , NULL AS STOCK_STATUS
                     , A.ROUTE_ID AS ROUTE_ID
                     , A.OPERATION_ID AS OPERATION_ID
                     , A.LINE_ID AS LINE_ID
                     , TO_CHAR(A.OP_START_TIME, 'YYYYMMDD') AS OP_START_TIME
                     , A.REMAIN_LEAD_TIME AS REMAIN_LEAD_TIME
                     , TO_CHAR(A.AVAILABLE_DATE, 'YYYYMMDD') AS EXP_FORMATION_END_DATE
                     , A.WIPHOLD_YN AS HOLD_YN
                     , A.SPECIAL_YN AS SPECIAL_YN
                     , SUM(A.QTY) AS STOCK_QTY
                     , SUM(CASE WHEN (A.WIPHOLD_YN = 'Y' OR A.SPECIAL_YN = 'Y') THEN A.QTY
                                ELSE 0
                           END) AS HOLD_QTY
                     , NULL AS AVAILABLE_QTY
                     , NULL AS LONG_QTY
                     , NULL AS EXPIRATION_QTY
                     , NULL AS CUSTOMER_CODE
                     , NULL AS CUSTOMER_NAME
                  FROM SCM_DNM_STOCK_AGING_V A
                     , ( /* 가장최근 CUTOFF 기준 */
                        SELECT C.DIVISION_ID
                             , C.SITE_ID
                             , MAX(C.CUTOFF_DATE) AS CUTOFF_DATE
                          FROM SCM_DNM_STOCK_AGING_V C
                               /* WHERE  C.CUTOFF_DATE >  CONVERT(DATETIME, CONVERT(NVARCHAR, GETDATE()-1, 112)) -- GETDATE() - 5 */
                         WHERE C.CUTOFF_DATE > SYSDATE - 5
                           AND C.DIVISION_ID  = V_DIVISION_ID
                         GROUP BY C.DIVISION_ID
                             , C.SITE_ID
                       ) B
                 WHERE 1 = 1
                   AND A.DIVISION_ID = B.DIVISION_ID
                   AND A.SITE_ID     = B.SITE_ID
                   AND A.CUTOFF_DATE = B.CUTOFF_DATE
                   AND A.DIVISION_ID = V_DIVISION_ID
                   AND A.SCM_SITE_ID IS NOT NULL
                       /* AND    A.CUTOFF_DATE >  CONVERT(DATETIME, CONVERT(NVARCHAR, GETDATE()-1, 112)) -- GETDATE() - 5 */
                   AND A.CUTOFF_DATE > SYSDATE - 5
                 GROUP BY A.DIVISION_ID
                     , A.PLANT_ID
                     , A.SCM_SITE_ID
                     , A.ITEM_ID
                     , A.FACTORY_ID
                     , A.LOT_ID
                     , A.ROUTE_ID
                     , A.OPERATION_ID
                     , A.LINE_ID
                     , TO_CHAR(A.OP_START_TIME, 'YYYYMMDD')
                     , A.REMAIN_LEAD_TIME
                     , TO_CHAR(A.AVAILABLE_DATE, 'YYYYMMDD')
                     , A.WIPHOLD_YN
                     , A.SPECIAL_YN
                UNION ALL
                /* Outbound W/H */
                SELECT W.DIVISION_ID AS DIVISION_ID
                     , SUBSTR(W.FROM_SITE, 1, 4) AS PLANT_ID
                     , W.FROM_SITE AS SCM_SITE_ID
                     , 'O' AS INV_TYPE                 /* Outbound W/H' */
                     , W.ITEM_ID AS ITEM_ID
                     , NULL AS FACTORY_ID
                     , W.STORAGE_ID AS STORAGE_ID
                     , W.LOT_ID AS LOT_ID
                       /* ,LY.SEGMENT2+LM.SEGMENT2 + SUBSTRING(W.LOT_ID,6,2)  AS PROD_DATE */
                     , W.PALLET_ID AS PALLET_ID
                     , W.SOC AS SOC
                     , W.CAPACITY_GRADE AS CAPACITY_GRADE
                     , W.GRADE AS GRADE
                     , W.STOCK_STATUS AS STOCK_STATUS
                     , NULL AS ROUTE_ID
                     , NULL AS OPERATION_ID
                     , NULL AS LINE_ID
                     , NULL AS OP_START_TIME
                     , NULL AS REMAIN_LEAD_TIME
                     , NULL AS EXP_FORMATION_END_DATE
                     , NULL AS HOLD_YN
                     , NULL AS SPECIAL_YN
                     , SUM(W.STOCK_QTY) AS STOCK_QTY
                     , SUM(W.BLOCK_QTY) AS HOLD_QTY
                     , SUM(W.AVAILABLE_QTY) AS AVAILABLE_QTY  /* STOCK_QTY - BLOCK_QTY - LONG_QTY , 단 BLOCK_QTY , LONG_QTY 둘다 있으면, 큰수를 적용 */
                     , SUM(W.LONG_QTY) AS LONG_QTY
                     , SUM(W.EXPIRATION_QTY) AS EXPIRATION_QTY
                     , CASE WHEN W.CUSTOMER_CODE = '-' THEN NULL
                            ELSE W.CUSTOMER_CODE
                       END AS CUSTOMER_CODE
                     , W.CUSTOMER_NAME AS CUSTOMER_NAME
                  FROM SSP_ANL_OWMS_STOCK_C W
                 WHERE 1 = 1
                   AND W.DIVISION_ID         = V_DIVISION_ID
                   AND W.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                   AND W.PLAN_TYPE           = V_PLAN_TYPE
                   AND W.SEQ                 = V_SEQ
                 GROUP BY W.DIVISION_ID
                     , SUBSTR(W.FROM_SITE, 1, 4)
                     , W.FROM_SITE
                     , W.ITEM_ID
                     , W.STORAGE_ID
                     , W.LOT_ID
                     , W.PALLET_ID
                     , W.SOC
                     , W.CAPACITY_GRADE
                     , W.GRADE
                     , W.STOCK_STATUS
                     , W.CUSTOMER_CODE
                     , W.CUSTOMER_NAME
               ) X
             , SCM_ADM_LOOKUP_MASTER_DETAIL LY
             , SCM_ADM_LOOKUP_MASTER_DETAIL LM

         WHERE LY.LOOKUP_TYPE(+) = 'LOT_ID_YEAR'
           AND LY.VALID_YN(+)    = 'Y'
           AND LY.SEGMENT1(+)    = SUBSTR(X.LOT_ID, 4, 1)
               /* 원본 CONVERT(VARCHAR(4), DATEADD(YY,-11,GETDATE()), 112) : style 112 = YYYYMMDD 를
                  VARCHAR(4) 로 잘라 연도 4자리만 남긴다(LOT_ID_YEAR 의 SEGMENT2 가 '2011'~'2050' 4자리). */
           AND LY.SEGMENT2(+) BETWEEN TO_CHAR(ADD_MONTHS(SYSDATE, -132), 'YYYY') AND TO_CHAR(ADD_MONTHS(SYSDATE, 96), 'YYYY')
           AND LM.LOOKUP_TYPE(+) = 'LOT_ID_MONTH'
           AND LM.VALID_YN(+)    = 'Y'
           AND LM.SEGMENT1(+)    = SUBSTR(X.LOT_ID, 5, 1)
               /* 원본 WHERE LY.SEGMENT2+LM.SEGMENT2 + SUBSTRING(X.LOT_ID,6,2) IS NOT NULL */
           AND CASE WHEN LY.SEGMENT2 IS NULL OR LM.SEGMENT2 IS NULL OR X.LOT_ID IS NULL THEN NULL
                    ELSE LY.SEGMENT2||LM.SEGMENT2||SUBSTR(X.LOT_ID, 6, 2)
               END IS NOT NULL;

        /* ---------------------------------------------------------------------------------------------------------------
           2. SSP_ANL_INVENTORY_RAW 생성
           --------------------------------------------------------------------------------------------------------------- */
        DELETE
          FROM SSP_ANL_INVENTORY_RAW
         WHERE DIVISION_ID         = V_DIVISION_ID
           AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
           AND PLAN_TYPE           = V_PLAN_TYPE;

        INSERT /* PR_SSP_ANL_INVENTORY_RAW */
          INTO SSP_ANL_INVENTORY_RAW
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , PLANT_ID
             , SCM_SITE_ID
             , INV_TYPE
             , ITEM_ID
             , FACTORY_ID
             , STORAGE_ID
             , LOT_ID
             , PROD_DATE
             , PALLET_ID
             , SOC
             , CAPACITY_GRADE
             , GRADE
             , STOCK_STATUS
             , ROUTE_ID
             , OPERATION_ID
             , LINE_ID
             , OP_START_TIME
             , REMAIN_LEAD_TIME
             , EXP_FORMATION_END_DATE
             , HOLD_YN
             , SPECIAL_YN
             , STOCK_QTY
             , HOLD_QTY
             , AVAILABLE_QTY
             , LONG_QTY
             , EXPIRATION_QTY
             , CUSTOMER_CODE
             , CUSTOMER_NAME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT R.DIVISION_ID
             , R.PLAN_START_YYYYMMDD
             , R.PLAN_TYPE
             , R.SEQ
             , R.PLANT_ID
             , R.SCM_SITE_ID
             , R.INV_TYPE
             , R.ITEM_ID
             , R.FACTORY_ID
             , R.STORAGE_ID
             , R.LOT_ID
             , C.BASIS_YYYYMMDD                       /* PROD_DATE */
             , R.PALLET_ID
             , R.SOC
             , R.CAPACITY_GRADE
             , R.GRADE
             , R.STOCK_STATUS
             , R.ROUTE_ID
             , R.OPERATION_ID
             , R.LINE_ID
             , R.OP_START_TIME
             , R.REMAIN_LEAD_TIME
             , R.EXP_FORMATION_END_DATE
             , R.HOLD_YN
             , R.SPECIAL_YN
             , R.STOCK_QTY
             , R.HOLD_QTY
             , R.AVAILABLE_QTY
             , R.LONG_QTY
             , R.EXPIRATION_QTY
             , R.CUSTOMER_CODE
             , R.CUSTOMER_NAME
             , V_BATCH_USER AS CREATED_BY
             , SYSDATE AS CREATION_DATE
             , V_BATCH_USER AS LAST_UPDATED_BY
             , SYSDATE AS LAST_UPDATED_BY
          FROM GT_SSPINVR_ANL_INVENTORY_RAW R
             , SCM_SYS_CALENDAR_M C
               /*                  LOT_ID 규칙에 안맞으면 비정상적인 날짜이므로 비정상적날짜는 제외. */
         WHERE R.PROD_DATE = C.BASIS_YYYYMMDD;

        /* 과거 데이터 삭제 로직 */
        DELETE
          FROM SSP_ANL_INVENTORY_RAW
         WHERE DIVISION_ID         = V_DIVISION_ID
           AND PLAN_START_YYYYMMDD < TO_CHAR(SYSDATE - 30, 'YYYYMMDD')   /* 30일 이전 데이터 삭제 */
           AND PLAN_TYPE           = V_PLAN_TYPE
           AND SEQ                 = 1;

        /* -----------------------------------------------------------
           실행 Logic END --
           ----------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT WORK;
        END IF;

        /* TXN LOG */
        V_LOG_TYPE := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT := SQL%ROWCOUNT;
        V_LOG_MESSAGE := 'INSERT INTO '||V_TABLE_ID;
        /* 원본 CONVERT(CHAR(8), @d_event_date, 112) = YYYYMMDD. D_EVENT_DATE 는 직전에 대입되어 NULL 불가. */
        V_DESCRIPTION := 'Process Complete...'||':'||TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                            ,P_LOG_TYPE     => V_LOG_TYPE
                            ,P_LOG_COUNT    => N_LOG_COUNT
                            ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                            ,P_DESCRIPTION  => V_DESCRIPTION
                            ,P_EVENT_DATE   => D_EVENT_DATE
                            ,P_USER_ID      => V_BATCH_USER
                            );


    EXCEPTION

      WHEN OTHERS THEN

        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            ROLLBACK;
        END IF;

        /* ERROR LOG */
        V_LOG_TYPE := 'ERROR';

        V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);

        V_DESCRIPTION := V_PROGRAM_NAME||'ERROR_LINE : '||SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 300);
        D_EVENT_DATE := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                            ,P_LOG_TYPE     => V_LOG_TYPE
                            ,P_LOG_COUNT    => N_LOG_COUNT
                            ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                            ,P_DESCRIPTION  => V_DESCRIPTION
                            ,P_EVENT_DATE   => D_EVENT_DATE
                            ,P_USER_ID      => V_BATCH_USER
                            );
        /* PRINT @@ERROR */

        RETURN;

    END;

    /* 임시 운영반영시에 주석처리 할것. */
    V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0')||':'||
                   LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0');

    /* 종료 LOG */
    V_LOG_TYPE := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';

    V_DESCRIPTION := '['||']['||V_EXEC_TIME||']';
    D_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );


    RETURN;

END;