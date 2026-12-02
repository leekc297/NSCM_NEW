PROCEDURE PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY
/*
(
    --  P_DIVISION_ID        VARCHAR2(30 CHAR)
)
*/
AS
/*
 * Program ID   : PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY
 * Description  : KPI 출하지시 준수율 DIA (DELIVERY_INSTRUCTION_ACCURACY )DW 전송(08시)
 *                매주 월요일 11:00 수행( BATCH JOB : JOB.PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY )
 * Execute      : EXEC PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.09.27   LJH            Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트
 * 2019.01.09   LJH            상품창고 출하제외 (Requested by 지준혁, 2019.01.09) , 20181022 ~ 20190106 데이터 재 생성함
 * 2019.01.10   LJH            FROM_SITE, TO_SITE가 Packer인 경우 대상 제외(reqeusted by 지준혁-20190110)
 * 2019.04.05   LJH            기준일자를 DELIVERY_POSTING_DATE --> ETD_DATE로 변경 (reqeusted by 지준혁-20190405)
 * 2019.04.17   LJH            기준일자를 ETD_DATE --> DELIVERY_POSTING_DATE로 원복 (reqeusted by 지준혁-20190417)
 * 2019.10.07   LJH            출하실적 집계 변경[PJ20189106] 전지.GSCM 고도화 이행
                                - 날짜 EXFACTORY_DATE로변경
                                - order type 추가(ZFDC, ZKM)
                                - 제외창고 추가 799A
 * 2020.05.06   KIMYONGHO      [C20200403-000062] [GSCM PI] SSP 출하 실적 집계 중 사외 창고 제외 로직 추가 건
 * 2020.09.18   kim bok ki     lookup_type = 'ERP_ORDER_TYPE' 제거
 * 2021.04.15   SSP Pjt.       lookup_type = 'ERP_ORDER_TYPE' 재적용
 * 2021.04.30   SSP Pjt.       SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY.attribute1에 ISOYYYYWW 값 적용
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.07.06   ZIONEX         [PJ202650304]  NextSCM Migration
*/

    /* LOG 용 변수 설정 */
    V_BATCH_USER        VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY';
    V_LOG_TYPE          VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT         INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);   /* ▶ 상세설명 */
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY';   /* ▶ 테이블 필수 */
    D_EVENT_DATE        DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME        DATE := SYSDATE;
    V_EXEC_TIME         VARCHAR2(10 CHAR) := '';   /* '[00:00]'; */

    V_START_YYYYMMDD    VARCHAR2(8 CHAR) := '';
    V_END_YYYYMMDD      VARCHAR2(8 CHAR) := '';

BEGIN
    V_BATCH_USER := 'ssp_batch';   /* P_USER_ID */

    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_CONFIRM INSERT LOGIC';
    D_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );


    BEGIN

        /*-----------------------------------------------------------------------------------------------------------*/
        /* 0. temp 테이블 생성 : 생성후 마지막에 한번에 입력하기 위해서 */
        /*    As-Is #tmp_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY -> GTT GT_SKDIA_DELIVERY_INST_ACC (진입부 DELETE) */
        /*-----------------------------------------------------------------------------------------------------------*/
        DELETE FROM GT_SKDIA_DELIVERY_INST_ACC;

        /*-----------------------------------------------------------------------------------------------------------*/
        /* 0. 전주 대상 조회 ( 월요일 ~ 일요일) */
        /*-----------------------------------------------------------------------------------------------------------*/

        V_START_YYYYMMDD := TO_CHAR(TO_DATE('19000101','YYYYMMDD') + TRUNC((TRUNC(SYSDATE) - TO_DATE('19000101','YYYYMMDD')) / 7) * 7 - 7, 'YYYYMMDD');   /* 전주월요일(현재일기준) */
        V_END_YYYYMMDD   := TO_CHAR(TO_DATE('19000101','YYYYMMDD') + TRUNC((TRUNC(SYSDATE) - TO_DATE('19000101','YYYYMMDD')) / 7) * 7 - 1, 'YYYYMMDD');   /* 전주일요일(현재일기준) */

        /*-----------------------------------------------------------------------------------------------------------*/
        /* 1. KPI_SPA_SHIPPING_PLAN_ACCURACY :  #tmp_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY */
        /*-----------------------------------------------------------------------------------------------------------*/
        /* 대상 ORDER_TYPE : LOOKUP_TYPE = 'ERP_ORDER_TYPE' 등록
            ZEF  :수출 무상-Shipment용
            ZEFC :수출 무상-Claim용
            ZEML :수출 무상사급 주문
            ZEMM :수출 유상사급 주문
            ZEX  :Export Order(수출주문)
            ZFD  :Deliv.Free of Charge(무상 주문-견본)
            ZFR  :수출 무상주문
            ZKB  :위탁품보충
            ZMM  :내수유상사급
            ZOR  :Standard Order(내수오더)
            ZFDC :Free of Charge
            ZKM  :Consign Fill-up(POD)
        */

        INSERT
          INTO GT_SKDIA_DELIVERY_INST_ACC
             ( DIVISION_ID
             , PLANT_ID
             , OPERATION_GROUP
             , FROM_SITE
             , TO_SITE
             , ITEM_ID
             , YYYYMMDD
             , YYYYMM
             , WEEK_NAME
             , DO_QTY
             , EXFACTORY_QTY )
        SELECT /* X.DIVISION_ID */
               D.ATTRIBUTE3
             , X.PLANT_ID
             , F.OPERATION_GROUP
             , X.FROM_SITE
             /* ERP실적에SSP 유효한 CONFIRM_ID가 있는 경우는 SSP의 TO_SITE 아니면 SOLDTO,SHIPTO,TO_SITE MAPPING LOOKUP 사용 */
             , CASE WHEN C.CONFIRM_ID <> '-' THEN C.TO_SITE ELSE NVL(L3.SEGMENT4, X.TO_SITE) END   AS TO_SITE
             , X.ITEM_ID
             , X.YYYYMMDD
             , SUBSTR(X.YYYYMMDD, 1, 6)   AS YYYYMM
             , A.WEEK_NAME
             , SUM(X.DO_QTY)   AS DO_QTY
             , SUM(X.EXFACTORY_QTY)   AS EXFACTORY_QTY
             /* SELECT X.* , C.CONFIRM_ID , C.TO_SITE  , L3.SEGMENT4 */
             /* ,   CASE WHEN C.CONFIRM_ID <> '-' THEN C.TO_SITE ELSE ISNULL(L3.SEGMENT4,X.TO_SITE) END  AS TO_SITE */
          FROM ( /* DO 수량  기준일자 : DELIVERY_POSTING_DATE(납품요청일ETD) , EXFACTORY_STATUS <> D90 */
                 /* EXFACTORY_STATUS : D10(DO생성), D20(PLANT ISSUE), D30(INTRANSIT), D40(매출처리), D90(DO삭제) */
                 SELECT R.DIVISION_ID                            AS DIVISION_ID
                      , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID
                             ELSE FS.LOGISTIC_PLANT_ID END        AS PLANT_ID
                      , R.FROM_SCM_SITE_ID                       AS FROM_SITE
                      , R.TO_SCM_SITE_ID                         AS TO_SITE
                      , R.ITEM_ID                                AS ITEM_ID
                      , R.EXFACTORY_DATE                         AS YYYYMMDD
                      /* , R.ETD_DATE                                  AS YYYYMMDD */
                      , R.EXFACTORY_QTY                          AS DO_QTY
                      , 0                                        AS EXFACTORY_QTY
                      , R.ORDER_TYPE_CODE                        AS ORDER_TYPE_CODE
                      , R.CONFIRM_ID                             AS CONFIRM_ID
                      , R.SHIPTO_CODE                            AS SHIPTO_CODE
                      , R.SOLDTO_CODE                            AS SOLDTO_CODE
                   FROM SCM_DNM_EXFACTORY_RESULT R
                   JOIN SCM_MST_SITE FS
                     ON FS.DIVISION_ID = R.DIVISION_ID
                    AND FS.SCM_SITE_ID = R.FROM_SCM_SITE_ID
                  WHERE 1 = 1
                    AND NVL(R.EXFACTORY_STATUS,'D90') <> 'D90'   /* D90: DO삭제 */
                    AND R.STORAGE_ID NOT IN ('6000','799A')   /* 상품창고 출하제외 (Requested by 지준혁, 2019.01.09) */
                    /* [C20200403-000062] */
                    AND R.STORAGE_ID NOT IN (SELECT SEGMENT1
                                               FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                              WHERE LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                                                AND VALID_YN = 'Y'
                                            )   /* 사외 창고 제외 LOOKUP 관리 */
                    AND R.FROM_SCM_SITE_ID IS NOT NULL
                    AND R.TO_SCM_SITE_ID   IS NOT NULL

                  UNION ALL

                 /* 출하 수량  기준일자 :  DELIVERY_POSTING_DATE(납품요청일ETD) , EXFACTORY_STATUS NOT IN ('D90','D10') */
                 SELECT R.DIVISION_ID                            AS DIVISION_ID
                      , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID
                             ELSE FS.LOGISTIC_PLANT_ID END        AS PLANT_ID
                      , R.FROM_SCM_SITE_ID                       AS FROM_SITE
                      , R.TO_SCM_SITE_ID                         AS TO_SITE
                      , R.ITEM_ID                                AS ITEM_ID
                      , R.EXFACTORY_DATE                         AS YYYYMMDD
                      /* , R.ETD_DATE                                  AS YYYYMMDD */
                      , 0                                        AS DO_QTY
                      , R.EXFACTORY_QTY                          AS EXFACTORY_QTY
                      , R.ORDER_TYPE_CODE                        AS ORDER_TYPE_CODE
                      , R.CONFIRM_ID                             AS CONFIRM_ID
                      , R.SHIPTO_CODE                            AS SHIPTO_CODE
                      , R.SOLDTO_CODE                            AS SOLDTO_CODE
                   FROM SCM_DNM_EXFACTORY_RESULT R
                   JOIN SCM_MST_SITE FS
                     ON FS.DIVISION_ID = R.DIVISION_ID
                    AND FS.SCM_SITE_ID = R.FROM_SCM_SITE_ID
                  WHERE 1 = 1
                    AND NVL(R.EXFACTORY_STATUS,'D90') NOT IN ('D90','D10')   /* D90: DO삭제 , D10:DO생성 */
                    AND R.STORAGE_ID NOT IN ('6000','799A')   /* 상품창고 출하제외 (Requested by 지준혁, 2019.01.09) */
                    /* [C20200403-000062] */
                    AND R.STORAGE_ID NOT IN (SELECT SEGMENT1
                                               FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                              WHERE LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                                                AND VALID_YN = 'Y'
                                            )   /* 사외 창고 제외 LOOKUP 관리 */
                    AND R.FROM_SCM_SITE_ID IS NOT NULL
                    AND R.TO_SCM_SITE_ID   IS NOT NULL
               ) X
          JOIN SCM_MST_DIVISION D
            ON X.DIVISION_ID = D.DIVISION_ID
          JOIN SCM_SYS_CALENDAR_M A
            ON A.BASIS_YYYYMMDD = X.YYYYMMDD
          JOIN SCP_MST_FINAL_ITEM F
            ON F.DIVISION_ID = X.DIVISION_ID
           AND F.ITEM_ID     = X.ITEM_ID
          /* 2020.09.18 김광희 책임 요청으로 주석처리 */
          /* 2021.04.15 김광희 책임 요청으로 주석해제 */
          JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L
            ON L.LOOKUP_TYPE = 'ERP_ORDER_TYPE'   /* LOOKUP에 등록된 ORDER_TYPE */
           AND L.VALID_YN    = 'Y'
           AND L.SEGMENT1    = X.ORDER_TYPE_CODE
          LEFT OUTER JOIN SSP_ANL_SHIP_CONFIRM C
            ON C.CONFIRM_ID = X.CONFIRM_ID
          LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L3
            ON L3.LOOKUP_TYPE = 'SHIP_RESULT_TO_SITE_MAPPING'   /* SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE */
           AND L3.SEGMENT1    = X.DIVISION_ID
           AND L3.SEGMENT2    = X.SOLDTO_CODE
           AND L3.SEGMENT3    = X.SHIPTO_CODE
         WHERE 1 = 1
           AND X.YYYYMMDD BETWEEN V_START_YYYYMMDD AND V_END_YYYYMMDD
         GROUP BY /* X.DIVISION_ID */
                  D.ATTRIBUTE3
                , X.PLANT_ID
                , F.OPERATION_GROUP
                , X.FROM_SITE
                , CASE WHEN C.CONFIRM_ID <> '-' THEN C.TO_SITE ELSE NVL(L3.SEGMENT4, X.TO_SITE) END
                , X.ITEM_ID
                , X.YYYYMMDD
                , A.WEEK_NAME
        ;

        /*-----------------------------------------------------------------------------------------------------------*/
        /* 2. KPI_SPA_SHIPPING_PLAN_ACCURACY */
        /*-----------------------------------------------------------------------------------------------------------*/
        DELETE
          FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY
         WHERE YYYYMMDD BETWEEN V_START_YYYYMMDD AND V_END_YYYYMMDD;

        INSERT
          INTO SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY
             ( DIVISION_ID
             , PLANT_ID
             , OPERATION_GROUP
             , FROM_SITE
             , TO_SITE
             , ITEM_ID
             , YYYYMMDD
             , YYYYMM
             , WEEK_NAME
             , DO_QTY
             , EXFACTORY_QTY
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
             , ATTRIBUTE10 )
        SELECT KPI.DIVISION_ID
             , KPI.PLANT_ID
             , KPI.OPERATION_GROUP
             , KPI.FROM_SITE
             , KPI.TO_SITE
             , KPI.ITEM_ID
             , KPI.YYYYMMDD
             , KPI.YYYYMM
             , KPI.WEEK_NAME
             , KPI.DO_QTY
             , KPI.EXFACTORY_QTY
             , V_BATCH_USER   /* CREATED_BY */
             , SYSDATE        /* CREATION_DATE */
             , V_BATCH_USER   /* LAST_UPDATED_BY */
             , SYSDATE        /* LAST_UPDATE_DATE */
             , C.ISO_YYYYWW   /* ATTRIBUTE1 */
             , NULL           /* ATTRIBUTE2 */
             , NULL           /* ATTRIBUTE3 */
             , NULL           /* ATTRIBUTE4 */
             , NULL           /* ATTRIBUTE5 */
             , NULL           /* ATTRIBUTE6 */
             , NULL           /* ATTRIBUTE7 */
             , NULL           /* ATTRIBUTE8 */
             , NULL           /* ATTRIBUTE9 */
             , NULL           /* ATTRIBUTE10 */
          FROM GT_SKDIA_DELIVERY_INST_ACC KPI
          JOIN SCM_SYS_CALENDAR_M C
            ON C.BASIS_YYYYMMDD = KPI.YYYYMMDD
        ;
/*
        -- FROM_SITE, TO_SITE가 Packer인 경우 대상 제외(reqeusted by 지준혁-20190110)
        -- TO_SITE가 Packer인 경우 대상 포함 (reqeusted by 지준혁-20190920)
        DELETE FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY
        FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY  DIA
        JOIN SCM_MST_SITE FS
            ON FS.SCM_SITE_ID = DIA.FROM_SITE
           AND FS.DIVISION_ID = DIA.DIVISION_ID
        WHERE  FS.OSP_YN = 'Y'
        AND    DIA.YYYYMMDD BETWEEN @v_start_yyyymmdd   AND  @v_end_yyyymmdd
        ;
*/
        /*-----------------------------------------------------------*/
        /* 실행 Logic END -- */
        /*-----------------------------------------------------------*/
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;

        /* TXN LOG */
        V_LOG_TYPE := 'TXN';   /* ▶ 로그타입 */
        N_LOG_COUNT := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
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
            V_DESCRIPTION := V_PROGRAM_NAME || ' ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);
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


    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0') || ':' ||
                            LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']';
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