PROCEDURE           "PR_SSP_MST_WS_CALL_BATCH"
(
      P_TYPE               IN VARCHAR2,      -- IN: 대상생성, OUT : ERP전송 후 후처리
      P_BATCH_ID           IN VARCHAR2 DEFAULT ''  -- p_type = 'IN' --> '' . p_type = 'OUT' --> IN일때 생성된 batch_id
)
/*
 * Program ID   : PR_SSP_MST_WS_CALL_BATCH
 * Description  : 출하요청 draft 상태인 대상 삭제를 위함 (daily batch)
                  해당 대상은 ERP로 전송이 되어야 함
 * Execute      : EXEC PR_SSP_SHIP_CONFIRM_BATCH
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.07.02   LJH         [PJ20189106] 전지.GSCM 고도화 이행
 * 2024.10.01   KHJ         NERP_SSP

  삭제 대상
    CHANGE_REQ_STATUS = 'D' (Draft)
    CHANGE_TYPE  <> 'P'<== P는 DAILY PLAN 수행시 자동 삭제 처리됨 정리됨, 소형(DIv=40)은 P type이 없음 )
    LAST_UPDATE_DATE
  처리 순서
    1) PR_SSP_MST_WS_CALL_BATCH 수행(@p_type = 'IN') : 삭제대상에 대한 상태 변경 및 I/F대상 정보 생성
    2) UI Batch에서 WS호출(SAP PI)및 I/F 전송 및 후처리 호출
       - WS_CALL_FLAG= 'N' 대상 CHANGE_REQ_NO,IFSEQNO 별 ERP 전송
       - 전송처리결과 UPDATE (SSP_MST_WS_CALL)
         성공 : WS_CALL_FLAG = 'Y' ,WS_CALL_DATE= GETDATE()
         실패 : WS_CALL_FLAG = 'E' ,WS_CALL_DATE= GETDATE() , WS_ERROR_DESC = '에러내용'
       - PR_SSP_MST_WS_CALL_BATCH 호출(@p_type = 'OUT', @p_batch_id )
    3) PR_SSP_MST_WS_CALL_BATCH 실행
       - ERROR인 경우 상태 원
 * 2020.06.16   LJH         [PJ20199555] 공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선 , 전극 3자거래 구분을 위한 SALES_COMPANY_ID
 * 2025/08/18   chkim.68       [E20250821-001308] -- to_company_id를 from_site에 따라 to_company_id가 다르게 적용되는 예외를 적용 (scm_site_company_exception)
                            FN_GET_SSP_SITE_INFO -> [FN_GET_SSP_SITE_INFO_EXCEPTION]
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 *
 * [변환 메모]
 *  - MSSQL 세션설정(SET TRANSACTION ISOLATION LEVEL READ COMMITTED / NOCOUNT / XACT_ABORT / ANSI_WARNINGS)은
 *    Oracle 기본동작(READ COMMITTED)과 동일하거나 대응개념이 없어 미이관.
 *  - 임시테이블 #tmp_SSP_MST_WS_CALL -> GTT GT_SSP_MST_WS_CALL (ON COMMIT PRESERVE ROWS, 진입부 DELETE).
 *  - 결과셋(naked SELECT) 없음 -> OUT SYS_REFCURSOR 미추가(시그니처 불변). 외부 WS(SAP PI) 실호출은
 *    본 proc 밖(UI Batch)에서 수행되며 본 proc 내부에는 WS 호출이 없다.
 *  - 명시 트랜잭션(BEGIN TRAN TX_SH)은 Oracle COMMIT/ROLLBACK 으로 이관.
 *  - CATCH 는 오류를 흡수(RAISERROR/THROW 없음) → EXCEPTION WHEN OTHERS 에서 ROLLBACK+에러로그 후 RETURN(RAISE 없음).
 *  - ERROR_MESSAGE() -> SQLERRM(지역변수), ERROR_LINE() -> DBMS_UTILITY.FORMAT_ERROR_BACKTRACE.
 */
AS
    -- LOG 용 변수 설정
    V_BATCH_USER         VARCHAR2(150 CHAR) := 'ssp_batch';

    V_PROGRAM_NAME       VARCHAR2(150 CHAR) := 'PR_SSP_MST_WS_CALL_BATCH';
    V_LOG_TYPE           VARCHAR2(30 CHAR); -- START/END/ERROR/...
    N_LOG_COUNT          INTEGER := 0;
    V_LOG_MESSAGE        VARCHAR2(1000 CHAR);
    V_DESCRIPTION        VARCHAR2(500 CHAR);      -- ▶ 상세설명
    V_TABLE_ID           VARCHAR2(150 CHAR) := 'SSP_MST_WS_CALL'; -- ▶ 테이블 필수
    D_EVENT_DATE         DATE;

    -- 임시 실행시간 확인용
    V_START_TIME         DATE;
    V_EXEC_TIME          VARCHAR2(10 CHAR) := '';

    V_INFSEQNO           VARCHAR2(14 CHAR);
    V_SMS_DESC           VARCHAR2(4000 CHAR);   -- 死변수(SMS 전송 주석블록 전용) : 원본 보존
    V_BATCH_ID           VARCHAR2(12 CHAR);
    V_LAST_UPDATE_DATE   DATE;
    V_LAST_UPDATED_BY    VARCHAR2(30 CHAR) := 'ssp_batch';
    V_LAST_CONFIRM_DATE  VARCHAR2(8 CHAR);
    V_CHK                INTEGER;

    -- CUR_STATUS_UPDATE 용
    V_CHANGE_REQ_NO      VARCHAR2(30 CHAR);
    V_CHANGE_TYPE        VARCHAR2(30 CHAR);
    V_CONFIRM_ID         VARCHAR2(30 CHAR);
    V_IDX                INTEGER;
    -- CUR_IF_DATA 용
    V_CHANGE_REQ_NO2     VARCHAR2(30 CHAR);
    V_IDX2               INTEGER;
    -- CUR_BATCH 용
    V_CHANGE_REQ_NO3     VARCHAR2(30 CHAR);
    V_CONFIRM_ID3        VARCHAR2(30 CHAR);
    V_WS_CALL_FLAG       VARCHAR2(30 CHAR);
    V_IDX3               INTEGER;

    -- 예외 처리용(정적SQL 직접삽입 금지 → 지역변수 경유)
    V_ERR_MESSAGE        VARCHAR2(1000 CHAR);
    V_ERR_BACKTRACE      VARCHAR2(4000 CHAR);
    V_ELAPSED_SEC        NUMBER;

    CURSOR CUR_STATUS_UPDATE IS
    SELECT T.CHANGE_REQ_NO
    ,      T.CHANGE_TYPE
    ,      T.CONFIRM_ID
    FROM GT_SSP_MST_WS_CALL T
    ;

    CURSOR CUR_IF_DATA IS
    SELECT T.CHANGE_REQ_NO
    FROM  GT_SSP_MST_WS_CALL T
    WHERE T.CHANGE_TYPE = 'C'
    AND   T.ERP_STATUS <> 'C' -- DO생성건은 i/f 보내지 않음
    GROUP BY T.CHANGE_REQ_NO
    ;

    CURSOR CUR_BATCH IS
    SELECT R.CHANGE_REQ_NO
    ,      D.CONFIRM_ID
    ,      W.WS_CALL_FLAG
    FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ R
            JOIN SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE D
                ON D.CHANGE_REQ_NO = R.CHANGE_REQ_NO
            JOIN SSP_MST_WS_CALL W
                ON  W.BATCH_ID = P_BATCH_ID
                AND W.CHANGE_REQ_NO = R.CHANGE_REQ_NO
                AND W.BACK_PROCESS_FLAG = 'N'
                AND W.WS_CALL_FLAG     <> 'N'
    ;

BEGIN

    -- 시작 LOG
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_MST_WS_CALL INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME  => V_PROGRAM_NAME
                        ,P_LOG_TYPE      => V_LOG_TYPE
                        ,P_LOG_COUNT     => N_LOG_COUNT
                        ,P_LOG_MESSAGE   => V_LOG_MESSAGE
                        ,P_DESCRIPTION   => V_DESCRIPTION
                        ,P_EVENT_DATE    => D_EVENT_DATE
                        ,P_USER_ID       => V_BATCH_USER
                        );

    -- 임시 실행시간 확인용
    V_START_TIME := SYSDATE;

    V_BATCH_ID          := P_BATCH_ID ;
    V_LAST_UPDATE_DATE  := SYSDATE;

    BEGIN
        -- BEGIN TRAN TX_SH (Oracle : 암시적 트랜잭션 시작)

        -----------------------------------------------------------
        -- SMS 전송 : Daily Confirm  START (44)
        -----------------------------------------------------------
        -- 수행시간이 짧아 시작 문자는 제외
        --SET @v_sms_desc = @p_division_id + '::SSP';
        --EXEC SCM_ADM_SMS_SEND_BATCH 44, @v_sms_desc;


        -----------------------------------------------------------------------------------------
        --[1] DRAFT 대상 전 처리 (  @p_type = 'IN' )
        -- SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_CHG_REQ, SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE 상태UPDATE
        -- ERP 전송 I/F데이터생성(XIF_ERP_SHIP_PLAN_CONFIRM_S)
        -----------------------------------------------------------------------------------------
        IF P_TYPE = 'IN' THEN

            -------------------------------------------------------------------------------------------------------------
            -- 0. temp 테이블 생성 :
            --    원본 : IF OBJECT_ID('tempdb..#tmp_SSP_MST_WS_CALL') IS NOT NULL DROP TABLE / CREATE TABLE
            --    Oracle : GTT GT_SSP_MST_WS_CALL 사전생성 → 진입부 DELETE 로 초기화
            -------------------------------------------------------------------------------------------------------------
            DELETE FROM GT_SSP_MST_WS_CALL;

            -- batch_id 채번
            V_BATCH_ID := 'B' || TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000' || TO_CHAR(SEQ1_SSP_WS_CALL_BATCH_ID.NEXTVAL), -3) ;

            -- 대상 추출 및 TEMP_INSERT
            INSERT INTO GT_SSP_MST_WS_CALL(
                     BATCH_ID
                    ,CHANGE_REQ_NO
                    ,CHANGE_TYPE
                    ,CONFIRM_ID
                    ,ERP_STATUS
            )
            SELECT  V_BATCH_ID
            ,       R.CHANGE_REQ_NO
            ,       R.CHANGE_TYPE
            ,       C.CONFIRM_ID
            ,       NVL(C.ERP_STATUS,'X')
            FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ R
                    JOIN SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE D
                    ON D.CHANGE_REQ_NO = R.CHANGE_REQ_NO
                    JOIN SSP_ANL_SHIP_CONFIRM C
                    ON  D.CONFIRM_ID = C.CONFIRM_ID
            WHERE R.CHANGE_REQ_STATUS  = 'D' -- Draft 상태
            AND   R.VALID_YN = 'Y'     -- 유효한 요청서(기 삭제된 요청서 제외)
            AND   R.CHANGE_TYPE <> 'P' -- CHANGE_TYPE : P는 DAILY PLAN 수행시 자동 삭제 처리됨 정리됨
            AND   TO_CHAR(R.CREATION_DATE, 'YYYYMMDD') <= TO_CHAR(SYSDATE - 2, 'YYYYMMDD') -- 삭제 대상 기간
            GROUP BY R.CHANGE_REQ_NO, R.CHANGE_TYPE, C.CONFIRM_ID ,C.ERP_STATUS
            ORDER BY R.CHANGE_REQ_NO
            ;

            -----------------------------------------------------------------------------------------
            -- CUR_STATUS_UPDATE  처리를 위한 CURSOR 생성 및 처리
            -- CONFIRM_ID 단위 처리
            -----------------------------------------------------------------------------------------
            V_IDX := 0 ;

            OPEN CUR_STATUS_UPDATE;
            LOOP
                FETCH CUR_STATUS_UPDATE INTO V_CHANGE_REQ_NO, V_CHANGE_TYPE, V_CONFIRM_ID;
                EXIT WHEN CUR_STATUS_UPDATE%NOTFOUND;

                --Idx 1씩 증가
                V_IDX := V_IDX + 1 ;
                --------------------------------------------
                -- SSP_ANL_SHIP_CONFIRM  UPDATE OR DELETE
                --------------------------------------------
                IF V_CHANGE_TYPE = 'C' THEN
                        UPDATE SSP_ANL_SHIP_CONFIRM
                        SET SHIPMENT_STATUS  = 'C'
                        ,   CHANGE_REQ_NO    = NULL
                        ,   ATTRIBUTE1       = NULL
                        ,   LAST_UPDATED_BY  = V_LAST_UPDATED_BY
                        ,   LAST_UPDATE_DATE = V_LAST_UPDATE_DATE
                        WHERE CONFIRM_ID = V_CONFIRM_ID;
                ELSIF V_CHANGE_TYPE = 'N' THEN
                        DELETE FROM SSP_ANL_SHIP_CONFIRM
                        WHERE CONFIRM_ID = V_CONFIRM_ID;
                END IF;

                --------------------------------------------
                -- SSP_ANL_SHIP_CONFIRM_CHG_REQ    UPDATE
                -- SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE UPDATE
                --------------------------------------------
                UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
                SET VALID_YN         = 'N'
                ,   ATTRIBUTE1       = 'Y'   -- 삭제대상 표시
                ,   LAST_UPDATED_BY  = V_LAST_UPDATED_BY
                ,   LAST_UPDATE_DATE = V_LAST_UPDATE_DATE
                WHERE CONFIRM_ID = V_CONFIRM_ID
                AND   CHANGE_REQ_NO = V_CHANGE_REQ_NO
                ;

                SELECT COUNT(*)
                INTO   V_CHK
                FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
                WHERE CHANGE_REQ_NO = V_CHANGE_REQ_NO
                AND VALID_YN = 'Y'
                ;

                --IF @v_chk = 0
                --	BEGIN
                        UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ
                        SET VALID_YN      = 'N'
                        ,LAST_UPDATED_BY  = V_LAST_UPDATED_BY
                        ,LAST_UPDATE_DATE = V_LAST_UPDATE_DATE
                        ,ATTRIBUTE1       = 'Batch_Deleted'
                        WHERE CHANGE_REQ_NO = V_CHANGE_REQ_NO;
                    --END

            END LOOP;

            CLOSE CUR_STATUS_UPDATE;
            -- CUR_STATUS_UPDATE 처리 END



            -----------------------------------------------------------------------------------------
            -- IF_DATA 처리를 위한 CURSOR 생성 및 처리
            -- CHANGE_REQ 단위 처리 CHANGE_TYPE = 'C'인경우만 생성
            -- DO생성건은 I/F 보내지 않음(ERP_STATUS ='C')
            -- N(NEW)인경우 기존에 ERP에 보낸정보가 없기때문에 생성필요 없음
            -----------------------------------------------------------------------------------------
            V_IDX2 := 0 ;

            OPEN CUR_IF_DATA;
            LOOP
                FETCH CUR_IF_DATA INTO V_CHANGE_REQ_NO2 ;
                EXIT WHEN CUR_IF_DATA%NOTFOUND;

                --Idx 1씩 증가
                V_IDX2 := V_IDX2 + 1 ;

                --------------------------------------------
                -- XIF_ERP_SHIP_PLAN_CONFIRM_S_SN INSERT
                --------------------------------------------

                --SELECT @v_infseqno = CONVERT(CHAR(8),GETDATE(),112) + RIGHT( '00000'+ CONVERT(VARCHAR,ISNULL(MAX(RIGHT(IFSEQNO,6)),0)+1 ) ,6)
                --FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN WITH(NOLOCK)
                --WHERE IFSEQNO LIKE CONVERT(CHAR(8),GETDATE(),112) +'%' ;

                V_INFSEQNO := TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000000' || TO_CHAR(SEQ1_XIF_ERP_IFSEQNO.NEXTVAL), -6);

                -- 확정구간 마지막 일자( 현재일 기준 + 9 = PLANS_START_YYYYMMDD + 10)
                V_LAST_CONFIRM_DATE := TO_CHAR(SYSDATE + 9, 'YYYYMMDD') ;

                INSERT INTO XIF_ERP_SHIP_PLAN_CONFIRM_S_SN
                (
                         IFSEQNO
                        ,CONFIRM_ID
                        ,SHIPMENT_STATUS
                        ,LAST_CONFIRM_DATE
                        ,VERSION_TYPE
                        ,SALES_COMPANY_ID
                        ,DIVISION_ID
                        ,ITEM_ID
                        ,FROM_SITE
                        ,TO_SITE
                        ,YYYYMMDD
                        ,QTY
                        ,BOD_ID
                        ,ROUTE_ID
                        ,OPERATION_GROUP
                        ,BIZ_TYPE
                        ,PROJECT_CODE
                        ,FCST_TYPE
                        ,FCST_ETD_DATE
                        ,FCST_ETA_DATE
                        ,ETD_DATE
                        ,ETA_DATE
                        ,INCOTERMS
                        ,INCOTERMS2
                        ,TRANSPORT_MODE
                        ,D_COUNTRY
                        ,D_PORT_CODE
                        ,A_COUNTRY
                        ,A_PORT_CODE
                        ,CUSTOMER_LT
                        ,TO_COUNTRY
                        ,TO_CITY
                        ,FROM_SITE_TYPE
                        ,FROM_SITE_PLANT_ID
                        ,FROM_SITE_VENDOR_ID
                        ,FROM_SITE_SOLDTO_CODE
                        ,FROM_SITE_SHIPTO_CODE
                        ,FROM_SITE_COMPANY_ID
                        ,TO_SITE_TYPE
                        ,TO_SITE_PLANT_ID
                        ,TO_SITE_VENDOR_ID
                        ,TO_SITE_SOLDTO_CODE
                        ,TO_SITE_SHIPTO_CODE
                        ,TO_SITE_COMPANY_ID
                        ,BUILDING
                        ,REMARK
                        ,CUSTOMER_REQ
                        ,CHANGE_CODE
                        ,CHANGE_CODE_NAME
                        ,REQUESTOR
                        ,TRANSFER_FLAG
                        ,TRANSFER_DATE
                        ,CREATED_BY
                        ,CREATION_DATE
                        ,LAST_UPDATED_BY
                        ,LAST_UPDATE_DATE
                        ,ATTRIBUTE1
                        /*----------------------------------------------------------------------------------------
                          2020.06.30 : KBK
                          I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                        ------------------------------------------------------------------------------------------*/
                        ,PACKAGE_TYPE
                        ,FACTORY_ID
                        ,PACKAGE_QTY
                        ,DOM_EXP
                        ,ERP_ATTR1
                        ,ERP_ATTR2
                        ,ERP_ATTR3
                        ,ERP_ATTR4
                        ,ERP_ATTR5
                )
            SELECT
                 V_INFSEQNO     AS IFSEQNO
                ,CONFIRM_ID
                ,'D'             AS SHIPMENT_STATUS
                ,V_LAST_CONFIRM_DATE AS LAST_CONFIRM_DATE
                ,VERSION_TYPE
                ,NVL(X1.NEW_VALUE1, A.SALES_COMPANY_ID) AS SALES_COMPANY_ID
                --,X.DIVISION_ID
                ,A.DIVISION_ID
                ,ITEM_ID
                ,NVL(X2.NEW_VALUE1, A.FROM_SITE)		AS FROM_SITE
                ,NVL(X3.NEW_VALUE1, A.TO_SITE)		AS TO_SITE
                ,YYYYMMDD
                ,QTY
                ,BOD_ID
                ,ROUTE_ID
                ,A.OPERATION_GROUP
                ,BIZ_TYPE
                ,A.PROJECT_CODE
                ,FCST_TYPE
                ,FCST_ETD_DATE
                ,FCST_ETA_DATE
                ,ETD_DATE
                ,ETA_DATE
                ,INCOTERMS
                ,INCOTERMS2
                ,TRANSPORT_MODE
                ,D_COUNTRY
                ,D_PORT_CODE
                ,A_COUNTRY
                ,A_PORT_CODE
                ,CUSTOMER_LT
                ,TO_COUNTRY
                ,TO_CITY
                ,A.FROM_SITE_TYPE
                ,NVL(X4.NEW_VALUE1, A.FROM_SITE_PLANT_ID)		AS FROM_SITE_PLANT_ID
                ,NVL(X5.NEW_VALUE1, A.FROM_SITE_VENDOR_ID)		AS FROM_SITE_VENDOR_ID
                ,NVL(X6.NEW_VALUE1, A.FROM_SITE_SOLDTO_CODE)		AS FROM_SITE_SOLDTO_CODE
                ,NVL(X7.NEW_VALUE1, A.FROM_SITE_SHIPTO_CODE)		AS FROM_SITE_SHIPTO_CODE
                ,NVL(X8.NEW_VALUE1, A.FROM_SITE_COMPANY_ID)		AS FROM_SITE_COMPANY_ID
                ,TO_SITE_TYPE
                ,NVL(X9.NEW_VALUE1, A.TO_SITE_PLANT_ID)			AS TO_SITE_PLANT_ID
                ,NVL(X10.NEW_VALUE1, A.TO_SITE_VENDOR_ID)		AS TO_SITE_VENDOR_ID
                ,NVL(X11.NEW_VALUE1, A.TO_SITE_SOLDTO_CODE)		AS TO_SITE_SOLDTO_CODE
                ,NVL(X12.NEW_VALUE1, A.TO_SITE_SHIPTO_CODE)		AS TO_SITE_SHIPTO_CODE
                ,NVL(X13.NEW_VALUE1, A.TO_SITE_COMPANY_ID)		AS TO_SITE_COMPANY_ID

                ,BUILDING
                ,REMARK
                ,CUSTOMER_REQ
                ,CHANGE_CODE
                ,A.CHANGE_CODE_NAME
                ,REQUESTOR
                ,'N'                    AS TRANSFER_FLAG
                ,V_LAST_UPDATE_DATE     AS TRANSFER_DATE
                ,V_BATCH_USER        --CREATED_BY
                ,V_LAST_UPDATE_DATE  --CREATION_DATE
                ,V_BATCH_USER		 --LAST_UPDATED_BY
                ,V_LAST_UPDATE_DATE  --LAST_UPDATE_DATE
                ,V_CHANGE_REQ_NO2
                /*----------------------------------------------------------------------------------------
                    2020.06.30 : KBK
                    I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                ----------------------------------------------------------------------------------------*/
                ,PACKAGE_TYPE
                ,FACTORY_ID
                ,PACKAGE_QTY
                ,DOM_EXP
                ,ERP_ATTR1
                ,ERP_ATTR2
                ,ERP_ATTR3
                ,A.TO_SITE_PLANT_ID AS ERP_ATTR4-- ERP_ATTR4-- NERP에서 원본 정보 참고용 (2025-04-23)
                ,ERP_ATTR5
            FROM
            (
                    SELECT
                             CONFIRM_ID
                            ,VERSION_TYPE
                            ,SALES_COMPANY_ID
                            ,D.ATTRIBUTE3 AS DIVISION_ID
                            ,ITEM_ID
                            ,FROM_SITE
                            ,TO_SITE
                            ,YYYYMMDD
                            ,QTY
                            ,BOD_ID
                            ,ROUTE_ID
                            ,BIZ_TYPE  AS OPERATION_GROUP
                            ,BIZ_TYPE
                            ,CASE WHEN PROJECT_CODE IS NULL OR PROJECT_CODE ='' OR PROJECT_CODE ='-' THEN 'TBD' ELSE PROJECT_CODE END   AS PROJECT_CODE
                            ,FCST_TYPE
                            ,FCST_ETD_DATE
                            ,FCST_ETA_DATE
                            ,ETD_DATE
                            ,ETA_DATE
                            ,INCOTERMS
                            ,INCOTERMS2
                            ,TRANSPORT_MODE
                            ,D_COUNTRY
                            ,D_PORT_CODE
                            ,A_COUNTRY
                            ,A_PORT_CODE
                            ,CUSTOMER_LT
                            ,TO_COUNTRY
                            ,TO_CITY
                            ,FN_GET_SSP_SITE_INFO(X.DIVISION_ID, FROM_SITE, 'SITE_TYPE')   AS FROM_SITE_TYPE
                            ,FN_GET_SSP_SITE_INFO(X.DIVISION_ID, FROM_SITE, 'PLANT_ID')    AS FROM_SITE_PLANT_ID
                            -- 2020-08-24 11:19:51
                            -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
                            -- 2020-08-24  kimbl1
                            ,CASE WHEN FS.HQ_VENDOR_CODE IS NOT NULL THEN FS.HQ_VENDOR_CODE
                             ELSE FN_GET_SSP_SITE_INFO(X.DIVISION_ID, FROM_SITE, 'VENDOR_ID') END  AS FROM_SITE_VENDOR_ID
                            ,FN_GET_SSP_SITE_INFO(X.DIVISION_ID, FROM_SITE, 'SOLDTO_CODE') AS FROM_SITE_SOLDTO_CODE
                            ,FN_GET_SSP_SITE_INFO(X.DIVISION_ID, FROM_SITE, 'SHIPTO_CODE') AS FROM_SITE_SHIPTO_CODE
                            ,FN_GET_SSP_SITE_INFO(X.DIVISION_ID, FROM_SITE, 'COMPANY_ID')  AS FROM_SITE_COMPANY_ID
                            ,FN_GET_SSP_SITE_INFO_EXCEPTION(ORIGIN_TO_DIVISION_ID,FROM_SITE, TO_SITE, 'SITE_TYPE')     AS TO_SITE_TYPE  -- [E20250821-001308]-- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
                            ,FN_GET_SSP_SITE_INFO(ORIGIN_TO_DIVISION_ID, TO_SITE, 'PLANT_ID')      AS TO_SITE_PLANT_ID
                            -- 2020-08-24 11:19:51
                            -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
                            -- 2020-08-24  kimbl1
                            ,CASE WHEN TS.HQ_VENDOR_CODE IS NOT NULL THEN TS.HQ_VENDOR_CODE
                             ELSE FN_GET_SSP_SITE_INFO(ORIGIN_TO_DIVISION_ID, TO_SITE, 'VENDOR_ID') END    AS TO_SITE_VENDOR_ID
                            ,FN_GET_SSP_SITE_INFO(ORIGIN_TO_DIVISION_ID, TO_SITE, 'SOLDTO_CODE')   AS TO_SITE_SOLDTO_CODE
                            ,FN_GET_SSP_SITE_INFO(ORIGIN_TO_DIVISION_ID, TO_SITE, 'SHIPTO_CODE')   AS TO_SITE_SHIPTO_CODE
                            ,FN_GET_SSP_SITE_INFO_EXCEPTION(ORIGIN_TO_DIVISION_ID,FROM_SITE, TO_SITE, 'COMPANY_ID')    AS TO_SITE_COMPANY_ID -- [E20250821-001308]-- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
                            ,BUILDING
                            ,REMARK
                            ,CUSTOMER_REQ
                            ,CHANGE_CODE
                            ,CASE WHEN CHANGE_CODE = 'C00' THEN 'Shipment Plan Adjustment' ELSE   CHANGE_CODE_NAME END  AS CHANGE_CODE_NAME
                            ,REQUESTOR
                            /*----------------------------------------------------------------------------------------
                              2020.06.30 : KBK
                              I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                            ----------------------------------------------------------------------------------------*/
                            ,PACKAGE_TYPE
                            ,FACTORY_ID
                            ,PACKAGE_QTY
                            ,DOM_EXP
                            ,ERP_ATTR1
                            ,ERP_ATTR2
                            ,ERP_ATTR3
                            ,ERP_ATTR4
                            ,ERP_ATTR5
                    FROM (
                            SELECT  -- OLD
                                     D.CONFIRM_ID
                                    ,'B'     AS VERSION_TYPE   -- B:NEW/A:OLD
                                    ,NVL(L.ATTRIBUTE2, B.ATTRIBUTE2)    AS SALES_COMPANY_ID
                                    ,CASE WHEN D.DIVISION_ID = 'EE' THEN D.ORIGIN_FROM_DIVISION_ID ELSE D.DIVISION_ID END  AS DIVISION_ID
                                    ,D.ITEM_ID
                                    ,D.FROM_SITE
                                    ,D.TO_SITE
                                    ,D.YYYYMMDD
                                    ,NVL(D.QTY,0) AS QTY
                                    ,D.BOD_ID
                                    ,D.ROUTE_ID
                                    ,NULL     AS OPERATION_GROUP
                                    ,D.BIZ_TYPE
                                    ,D.PROJECT_CODE
                                    ,D.FCST_TYPE
                                    ,D.FCST_ETD_DATE
                                    ,D.FCST_ETA_DATE
                                    ,D.ETD_DATE
                                    ,D.ETA_DATE
                                    ,CASE WHEN  FN_GET_SSP_VMI_YN (CASE WHEN D.DIVISION_ID = 'EE' THEN D.ORIGIN_FROM_DIVISION_ID ELSE D.DIVISION_ID END ,D.TO_SITE) = 'Y' THEN
                                              NVL(FN_GET_SSP_MKT_FCST_INCOTERMS(CASE WHEN D.DIVISION_ID = 'EE' THEN D.ORIGIN_FROM_DIVISION_ID ELSE D.DIVISION_ID END, D.FROM_SITE, D.TO_SITE, D.ITEM_ID, D.PROJECT_CODE, D.FCST_TYPE, D.YYYYMMDD), D.INCOTERMS )
                                     ELSE D.INCOTERMS
                                     END           AS INCOTERMS
                                    ,NULL          AS INCOTERMS2
                                    ,D.TRANSPORT_MODE
                                    ,D.D_COUNTRY
                                    ,D.D_PORT_CODE
                                    ,D.A_COUNTRY
                                    ,D.A_PORT_CODE
                                    ,D.CUSTOMER_LT
                                    ,D.TO_COUNTRY
                                    ,D.TO_CITY
                                    ,D.FROM_SITE_TYPE
                                    ,D.FROM_SITE_PLANT_ID
                                    ,D.FROM_SITE_VENDOR_ID
                                    ,D.FROM_SITE_SOLDTO_CODE
                                    ,D.FROM_SITE_SHIPTO_CODE
                                    ,D.FROM_SITE_COMPANY_ID
                                    ,D.TO_SITE_TYPE
                                    ,D.TO_SITE_PLANT_ID
                                    ,D.TO_SITE_VENDOR_ID
                                    ,D.TO_SITE_SOLDTO_CODE
                                    ,D.TO_SITE_SHIPTO_CODE
                                    ,D.TO_SITE_COMPANY_ID
                                    ,D.REMARKS2  AS BUILDING
                                    ,D.REMARKS   AS REMARK
                                    ,D.REMARKS3  AS CUSTOMER_REQ
                                    ,CASE WHEN R.CHANGE_REASON_CODE = 'Select' THEN NULL ELSE R.CHANGE_REASON_CODE END AS  CHANGE_CODE
                                    ,C.SEGMENT3  AS CHANGE_CODE_NAME
                                    ,NVL(D.REQUESTOR,R.REQUEST_USER ) AS REQUESTOR
                                    ,D.CREATED_BY
                                    ,D.CREATION_DATE
                                    ,D.LAST_UPDATED_BY
                                    ,D.LAST_UPDATE_DATE
                                    ,D.ORIGIN_TO_DIVISION_ID
                                    /*----------------------------------------------------------------------------------------
                                      2020.06.30 : KBK
                                      I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                                    ------------------------------------------------------------------------------------------*/
                                    ,D.PACKAGE_TYPE
                                    ,D.FACTORY_ID
                                    ,D.PACKAGE_QTY
                                    ,D.DOM_EXP
                                    ,D.ERP_ATTR1
                                    ,D.ERP_ATTR2
                                    ,D.ERP_ATTR3
                                    ,D.ERP_ATTR4
                                    ,D.ERP_ATTR5
                            FROM  SSP_ANL_SHIP_CONFIRM_CHG_REQ R
                                  LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL C
                                               ON C.LOOKUP_TYPE = 'CHANGE_REASON_CODE'
                                              AND C.SEGMENT1 = R.CHANGE_REASON_CODE
                            ,     SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE D
                                 LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L -- SALES_COMPANY_ID 추출용
                                        ON L.LOOKUP_TYPE = 'ELECTRODE_SHIP_FROM_TO'
                                        AND L.VALID_YN   = 'Y'
                                        AND L.SEGMENT2   = D.ORIGIN_FROM_DIVISION_ID
                                        AND L.SEGMENT3   = D.FROM_SITE
                                        AND L.SEGMENT5   = D.ORIGIN_TO_DIVISION_ID
                                        AND L.ATTRIBUTE1 = D.TO_SITE

                                 LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL  B
                                 ON   B.LOOKUP_TYPE = 'CELL_SHIP_FROM_TO'
                                 AND  B.VALID_YN   = 'Y'
                                 AND  B.SEGMENT1 = D.FROM_SITE_COMPANY_ID
                                 AND  B.SEGMENT3 = D.FROM_SITE
                                 AND  B.SEGMENT4 = D.TO_SITE_COMPANY_ID
                                 AND  B.SEGMENT5 = D.TO_SITE
                            WHERE R.CHANGE_REQ_NO = D.CHANGE_REQ_NO
                            AND   R.CHANGE_REQ_NO = V_CHANGE_REQ_NO2
                            AND   D.NEW_YN  = 'N'
                            AND   NVL(D.ATTRIBUTE1,'N') = 'Y'

                    ) X
                            JOIN SCM_MST_DIVISION D
                         ON X.DIVISION_ID   = D.DIVISION_ID

                    -- 2020-08-24 11:19:51
                    -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
                    -- 2020-08-24  kimbl1
                    LEFT OUTER JOIN SCM_MST_SITE FS
                                ON  FS.DIVISION_ID = X.DIVISION_ID
                                AND FS.SCM_SITE_ID = X.FROM_SITE
                                AND FS.VALID_YN    = 'Y'
                    LEFT OUTER JOIN SCM_MST_SITE TS
                                ON  TS.DIVISION_ID = X.DIVISION_ID
                                AND TS.SCM_SITE_ID = X.TO_SITE
                                AND TS.VALID_YN    = 'Y'
                    WHERE 1 = 1
            ) A
            LEFT OUTER JOIN NERP_CONV_MASTER X1 ON X1.CODETYPE = 'COMPANY_ID'	AND A.SALES_COMPANY_ID = X1.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X2 ON X2.CODETYPE = 'SCP_SITE_ID' AND A.FROM_SITE = X2.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X3 ON X3.CODETYPE = 'SCP_SITE_ID' AND A.TO_SITE = X3.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X4 ON X4.CODETYPE = 'PLANT_ID'	AND A.FROM_SITE_PLANT_ID = X4.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X5 ON X5.CODETYPE = 'VENDOR_ID'	AND A.FROM_SITE_VENDOR_ID = X5.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X6 ON X6.CODETYPE = 'END_CUSTOMER_ID' AND A.FROM_SITE_SOLDTO_CODE = X6.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X7 ON X7.CODETYPE = 'END_CUSTOMER_ID' AND A.FROM_SITE_SHIPTO_CODE = X7.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X8 ON X8.CODETYPE = 'COMPANY_ID' AND A.FROM_SITE_COMPANY_ID = X8.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X9 ON X9.CODETYPE = 'PLANT_ID'	AND A.TO_SITE_PLANT_ID = X9.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X10 ON X10.CODETYPE = 'VENDOR_ID'	AND A.TO_SITE_VENDOR_ID = X10.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X11 ON X11.CODETYPE = 'END_CUSTOMER_ID' AND A.TO_SITE_SOLDTO_CODE = X11.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X12 ON X12.CODETYPE = 'END_CUSTOMER_ID' AND A.TO_SITE_SHIPTO_CODE = X12.OLD_VALUE1
            LEFT OUTER JOIN NERP_CONV_MASTER X13 ON X13.CODETYPE = 'COMPANY_ID' AND  A.TO_SITE_COMPANY_ID = X13.OLD_VALUE1

            ;

               -- D일경우 ATTRIBUTE1 N으로 원복 해줌( 삭제대상 )
               UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
               SET    ATTRIBUTE1 = 'N'
               WHERE  CHANGE_REQ_NO = V_CHANGE_REQ_NO2
               AND    NVL(ATTRIBUTE1,'N') = 'Y'
               ;

                --------------------------------------------
                -- WS호출을 대상 생성 SSP_MST_WS_CALL INSERT
                --------------------------------------------
                INSERT INTO SSP_MST_WS_CALL(
                         BATCH_ID
                        ,IFSEQNO
                        ,ERP_IF_TYPE
                        ,CHANGE_REQ_NO
                        ,WS_CALL_FLAG
                        ,WS_CALL_DATE
                        ,WS_ERROR_DESC
                        ,BACK_PROCESS_FLAG
                        ,BACK_PROCESS_DATE
                        ,CREATED_BY
                        ,CREATION_DATE
                        ,LAST_UPDATED_BY
                        ,LAST_UPDATE_DATE
                        )
                VALUES(  V_BATCH_ID          --BATCH_ID
                        ,V_INFSEQNO          --IFSEQNO
                        ,'D'                 --ERP_IF_TYPE (Cancel)
                        ,V_CHANGE_REQ_NO2     --CHANGE_REQ_NO
                        ,'N'                 --WS_CALL_FLAG
                        ,NULL                --WS_CALL_DATE
                        ,NULL                --WS_ERROR_DESC
                        ,'N'                 --BACK_PROCESS_FLAG
                        ,NULL                --BACK_PROCESS_DATE
                        ,V_BATCH_USER        --CREATED_BY
                        ,V_LAST_UPDATE_DATE  --CREATION_DATE
                        ,V_BATCH_USER		 --LAST_UPDATED_BY
                        ,V_LAST_UPDATE_DATE  --LAST_UPDATE_DATE
                        )
                ;

            END LOOP;

            CLOSE CUR_IF_DATA;
            -- CUR_IF_DATA 처리 END



        -- IF @p_type ='IN' BEGIN의 END

        -----------------------------------------------------------------------------------------
        --[2] WS호출 이후 결과 처리 (에러일 경우 상태 원복)   (  @p_type = 'OUT' )
        -- SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_CHG_REQ, SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE 상태UPDATE
        -----------------------------------------------------------------------------------------
        ELSE -- IF @p_type ='OUT'

            -----------------------------------------------------------------------------------------
            -- BATCH 단위 처리를 위한 CURSOR 생성 및 처리
            -----------------------------------------------------------------------------------------
            V_IDX3 := 0 ;

            -- CONFIRM_ID단위 처리 시작
            OPEN CUR_BATCH;
            LOOP
                FETCH CUR_BATCH INTO V_CHANGE_REQ_NO3, V_CONFIRM_ID3, V_WS_CALL_FLAG;
                EXIT WHEN CUR_BATCH%NOTFOUND;

                --Idx3 1씩 증가
                V_IDX3 := V_IDX3 + 1 ;



                -----------------------------------------------------------------------------------------
                -- WS호출후 SAP PI ERROR 발생 시 상태 원복
                -----------------------------------------------------------------------------------------
                IF V_WS_CALL_FLAG = 'E' THEN
                        UPDATE SSP_ANL_SHIP_CONFIRM
                        SET SHIPMENT_STATUS  = 'D'
                        ,   CHANGE_REQ_NO    = V_CHANGE_REQ_NO3
                        ,   LAST_UPDATED_BY  = V_LAST_UPDATED_BY
                        ,   LAST_UPDATE_DATE = V_LAST_UPDATE_DATE
                        WHERE CONFIRM_ID = V_CONFIRM_ID3;

                        UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
                        SET VALID_YN         = 'Y'
                        ,   LAST_UPDATED_BY  = V_LAST_UPDATED_BY
                        ,   LAST_UPDATE_DATE = V_LAST_UPDATE_DATE
                        WHERE CONFIRM_ID  = V_CONFIRM_ID3
                        AND CHANGE_REQ_NO = V_CHANGE_REQ_NO3;

                        SELECT COUNT(*)
                        INTO   V_CHK
                        FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
                        WHERE CHANGE_REQ_NO = V_CHANGE_REQ_NO3
                        AND VALID_YN = 'N';

                        --IF @v_chk = 0
                        --	BEGIN
                                UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ
                                SET VALID_YN         = 'Y'
                                ,   LAST_UPDATED_BY  = V_LAST_UPDATED_BY
                                ,   LAST_UPDATE_DATE = V_LAST_UPDATE_DATE
                                ,   ATTRIBUTE1       = 'Batch_Deleted-ERROR'
                                WHERE CHANGE_REQ_NO  = V_CHANGE_REQ_NO3;
                            --END


                        UPDATE SSP_MST_WS_CALL
                        SET    BACK_PROCESS_FLAG = 'N'
                        WHERE  BATCH_ID = P_BATCH_ID
                        AND    CHANGE_REQ_NO = V_CHANGE_REQ_NO3
                        ;
                END IF;

            END LOOP;

            CLOSE CUR_BATCH;
            -- BATCH_ID단위 처리 END


            -- SSP_MST_WS_CALL 처리 후 상태 UPDATE
            UPDATE SSP_MST_WS_CALL
            SET    BACK_PROCESS_FLAG = 'Y'
            ,      BACK_PROCESS_DATE = V_LAST_UPDATE_DATE
            ,      LAST_UPDATED_BY   = V_LAST_UPDATED_BY
            ,      LAST_UPDATE_DATE  = V_LAST_UPDATE_DATE
            WHERE BATCH_ID = P_BATCH_ID
            ;

            -- IF Table 상태 UPDATE
            -- 원본 UPDATE ... FROM A JOIN B → 상관 UPDATE + EXISTS
            UPDATE XIF_ERP_SHIP_PLAN_CONFIRM_S_SN A
            SET A.TRANSFER_FLAG = 'Y'
            WHERE EXISTS ( SELECT 1
                           FROM SSP_MST_WS_CALL B
                           WHERE A.IFSEQNO = B.IFSEQNO
                           AND   B.BATCH_ID  = P_BATCH_ID )
            ;



        END IF;

        -- 끝


        -----------------------------------------------------------
        -- SMS 전송 : Daily Confirm END (46)
        -----------------------------------------------------------
        --SET @v_sms_desc = @p_division_id + '::SSP';
        --EXEC SCM_ADM_SMS_SEND_BATCH 46, @v_sms_desc;
        -----------------------------------------------------------

        -----------------------------------------------------------
        -- 실행 Logic END --
        -----------------------------------------------------------
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;


        -- TXN LOG
        V_LOG_TYPE   := 'TXN';    -- ▶ 로그타입
        -- 원본 SET @n_log_count = @@ROWCOUNT : 직전이 스칼라 SET 이라 @@ROWCOUNT 는 항상 1 → 상수 1 재현
        N_LOG_COUNT  := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...batch_id:' || V_BATCH_ID || '-' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME  => V_PROGRAM_NAME
                            ,P_LOG_TYPE      => V_LOG_TYPE
                            ,P_LOG_COUNT     => N_LOG_COUNT
                            ,P_LOG_MESSAGE   => V_LOG_MESSAGE
                            ,P_DESCRIPTION   => V_DESCRIPTION
                            ,P_EVENT_DATE    => D_EVENT_DATE
                            ,P_USER_ID       => V_BATCH_USER
                            );

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_MESSAGE   := SQLERRM;
            V_ERR_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;

                -- 원본 : SYS.SYSCURSORS 조회로 열린 커서 CLOSE/DEALLOCATE → %ISOPEN 판정으로 대체
                IF CUR_STATUS_UPDATE%ISOPEN THEN
                    CLOSE CUR_STATUS_UPDATE ;
                END IF;

                IF CUR_IF_DATA%ISOPEN THEN
                    CLOSE CUR_IF_DATA ;
                END IF;

            END IF;

            -- ERROR LOG
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(V_ERR_MESSAGE, 1, 1000);
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || '- batch_id :' || V_BATCH_ID || '-' || 'ERROR_LINE : ' || V_ERR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME  => V_PROGRAM_NAME
                                ,P_LOG_TYPE      => V_LOG_TYPE
                                ,P_LOG_COUNT     => N_LOG_COUNT
                                ,P_LOG_MESSAGE   => V_LOG_MESSAGE
                                ,P_DESCRIPTION   => V_DESCRIPTION
                                ,P_EVENT_DATE    => D_EVENT_DATE
                                ,P_USER_ID       => V_BATCH_USER
                                );
            -----------------------------------------------------------
            -- SMS 전송 : Daily Confirm ERROR (45)
            -----------------------------------------------------------
        --	SET @v_sms_desc = @p_division_id + '::SSP';
        --	EXEC SCM_ADM_SMS_SEND_BATCH 45, @v_sms_desc;
            -----------------------------------------------------------

            -- 원본 return -1 : 오류 흡수(RAISE 없음) 후 프로시저 종료
            RETURN;

    END;

     --임시 운영반영시에 주석처리 할것.
     -- 원본 REPLICATE('0', 2 - LEN(x)) + x → LPAD(x, 2, '0'), DATEDIFF(SECOND,...) → 경과 초
     V_ELAPSED_SEC := ROUND((SYSDATE - V_START_TIME) * 86400);
     -- 원본 REPLICATE('0', 2 - LEN(x)) + x : 분(分)이 3자리면 REPLICATE 가 NULL(2026-07-23 MSSQL 실측) → '+' 전파로 전체 NULL. LPAD 는 반대로 절단하므로 결합식 전체를 CASE 로 감싸 NULL 재현.
     V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(V_ELAPSED_SEC / 60))) > 2 THEN NULL
                         ELSE LPAD(TO_CHAR(TRUNC(V_ELAPSED_SEC / 60)), 2, '0') || ':' ||
                             LPAD(TO_CHAR(MOD(V_ELAPSED_SEC, 60)), 2, '0')
                    END;


    -- 종료 LOG
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    -- 원본 : N'['++'][batch_id :' + ... (연산자 '++' 오타 그대로 = 단순 문자열 결합)
    V_DESCRIPTION := '[' || '][batch_id :' || V_BATCH_ID || '][' || V_EXEC_TIME || ']'   ;
    D_EVENT_DATE  := SYSDATE  ;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME  => V_PROGRAM_NAME
                        ,P_LOG_TYPE      => V_LOG_TYPE
                        ,P_LOG_COUNT     => N_LOG_COUNT
                        ,P_LOG_MESSAGE   => V_LOG_MESSAGE
                        ,P_DESCRIPTION   => V_DESCRIPTION
                        ,P_EVENT_DATE    => D_EVENT_DATE
                        ,P_USER_ID       => V_BATCH_USER
                        );

    -- 원본 return 1 : 정상 종료

END;