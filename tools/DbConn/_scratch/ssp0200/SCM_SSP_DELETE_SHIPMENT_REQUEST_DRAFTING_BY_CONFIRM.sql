PROCEDURE SCM_SSP_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM
(
    P_CONFIRM_ID            IN  VARCHAR2,
    P_CHANGE_REQUEST_NO     IN  VARCHAR2,
    P_DEL_FLAG              IN  VARCHAR2 DEFAULT 'D',
    P_LAST_UPDATED_BY       IN  VARCHAR2,
    P_TIME_ZONE             IN  VARCHAR2,
    P_IF_SEND_FLAG          IN  VARCHAR2 DEFAULT 'Y',
    P_CHANGE_TYPE           IN  VARCHAR2 DEFAULT 'C',
    O_RC1                   OUT SYS_REFCURSOR,
    O_RC2                   OUT SYS_REFCURSOR
)
IS
/*
 * Program ID   : SCM_SSP_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM
 * Description  : Shipment Plan Change 작성중 Confirm별로 삭제(일괄 삭제 -> 개별 Confirm)
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2024/04/05   jilee      최초작성
 * 2025/08/18   chkim.68       [E20250821-001308] -- to_company_id를 from_site에 따라 to_company_id가 다르게 적용되는 예외를 적용 (scm_site_company_exception)
							FN_GET_SSP_SITE_INFO -> [FN_GET_SSP_SITE_INFO_EXCEPTION]
 * 2026.10.21   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
    V_LAST_UPDATE_DATE      DATE := SYSDATE;

	-- LOG 용 변수 설정
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'SCM_SSP_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM';
    V_LOG_TYPE              VARCHAR2(30 CHAR); -- START/END/ERROR/...
    N_LOG_COUNT             NUMBER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);
    D_EVENT_DATE            DATE;

    V_CHANGE_REQUEST_NO     VARCHAR2(4000 CHAR);
    V_CONFIRM_ID            VARCHAR2(4000 CHAR);
    V_ERROR_FLAG            VARCHAR2(4000 CHAR);

    V_DELIMITER             VARCHAR2(1 CHAR) := '^';
    V_MAX_LOOP_CNT          PLS_INTEGER := 0;
    V_MST_LOOP_CNT          PLS_INTEGER := 0;
    V_INFSEQNO              VARCHAR2(14 CHAR);
    V_LAST_CONFIRM_DATE     VARCHAR2(8 CHAR);
    V_EXIST_CNT             PLS_INTEGER := 0;

    V_ERR_CODE              NUMBER;
    V_ERR_MESSAGE           VARCHAR2(4000 CHAR);
BEGIN
    /* AS-IS SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED — Oracle 에는 대응 없음(읽기 일관성 기본) */

    /* AS-IS #tmp_XIF_ERP_SHIP_PLAN_CONFIRM_S_1106 에 모았다가 끝에 송신 테이블로 한 번에 넣는다.
       오류 시 전체를 되돌리므로 같은 자리에서 송신 테이블에 바로 넣는다(결과 동일). */

	-- 트렌젝션 시작
    SAVEPOINT SP_SCM_SSP_DEL_DRAFT_BY_CONFIRM;

			-- 시작 LOG
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := V_LAST_UPDATE_DATE;--[dbo].[FN_MULTY_TIME](@p_time_zone);
    PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    V_INFSEQNO := TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000000' || TO_CHAR(SEQ1_XIF_ERP_IFSEQNO.NEXTVAL), -6);

		-- 확정구간 마지막 일자( 현재일 기준 + 9 = PLANS_START_YYYYMMDD + 10)
    V_LAST_CONFIRM_DATE := TO_CHAR(SYSDATE + 9, 'YYYYMMDD');

    V_MAX_LOOP_CNT := TO_NUMBER(SCM_ARR_SPL_CNT(P_CONFIRM_ID, V_DELIMITER));

    /* AS-IS WHILE LEN(@p_confirm_id) > 0 AND @mst_loop_cnt < @max_loop_cnt */
    WHILE LENGTH(RTRIM(P_CONFIRM_ID)) > 0 AND V_MST_LOOP_CNT < NVL(V_MAX_LOOP_CNT, 0) LOOP
        V_MST_LOOP_CNT := V_MST_LOOP_CNT + 1;

			-- 각 컬럼들에 대한 스플릿처리로직 스타트
        V_CONFIRM_ID := SCM_ARR_SPL_VAL(P_CONFIRM_ID, V_DELIMITER, V_MST_LOOP_CNT);

			--update SSP_ANL_SHIP_CONFIRM_CHG_REQ
			--   set VALID_YN = 'N'
			--	  ,LAST_UPDATED_BY = @p_last_updated_by
			--	  ,LAST_UPDATE_DATE = @v_last_update_date
			--WHERE CHANGE_REQ_NO = @v_change_request_no;

        UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
           SET VALID_YN         = 'N'
             , ATTRIBUTE1       = 'Y'
             , LAST_UPDATED_BY  = P_LAST_UPDATED_BY
             , LAST_UPDATE_DATE = V_LAST_UPDATE_DATE
         WHERE CHANGE_REQ_NO = P_CHANGE_REQUEST_NO
           AND CONFIRM_ID = V_CONFIRM_ID;

        UPDATE SSP_ANL_SHIP_CONFIRM
           SET SHIPMENT_STATUS  = 'C'
             , CHANGE_REQ_NO    = NULL
             , ATTRIBUTE1       = NULL
             , LAST_UPDATED_BY  = P_LAST_UPDATED_BY
             , LAST_UPDATE_DATE = V_LAST_UPDATE_DATE--[dbo].[FN_MULTY_TIME](@p_time_zone)
         WHERE CONFIRM_ID IN (SELECT SA.CONFIRM_ID
                                FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE SA
                               WHERE SA.CHANGE_REQ_NO = P_CHANGE_REQUEST_NO
                                 AND SA.CONFIRM_ID = V_CONFIRM_ID);

        DELETE
          FROM SSP_ANL_SHIP_CONFIRM
         WHERE CONFIRM_ID  = V_CONFIRM_ID
			--IN (
			--	SELECT CONFIRM_ID
			--	FROM  SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE with(nolock)
			--	WHERE CHANGE_REQ_NO = @v_change_request_no
			--)
           AND CHANGE_TYPE = 'N';

			-- 삭제 처리
        IF P_DEL_FLAG = 'D' AND P_IF_SEND_FLAG = 'Y' THEN
            INSERT INTO XIF_ERP_SHIP_PLAN_CONFIRM_S_SN
                 ( IFSEQNO
                 , CONFIRM_ID
                 , SHIPMENT_STATUS
                 , LAST_CONFIRM_DATE
                 , VERSION_TYPE
                 , SALES_COMPANY_ID
                 , DIVISION_ID
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , YYYYMMDD
                 , QTY
                 , BOD_ID
                 , ROUTE_ID
                 , OPERATION_GROUP
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , FCST_TYPE
                 , FCST_ETD_DATE
                 , FCST_ETA_DATE
                 , ETD_DATE
                 , ETA_DATE
                 , INCOTERMS
                 , INCOTERMS2
                 , TRANSPORT_MODE
                 , D_COUNTRY
                 , D_PORT_CODE
                 , A_COUNTRY
                 , A_PORT_CODE
                 , CUSTOMER_LT
                 , TO_COUNTRY
                 , TO_CITY
                 , FROM_SITE_TYPE
                 , FROM_SITE_PLANT_ID
                 , FROM_SITE_VENDOR_ID
                 , FROM_SITE_SOLDTO_CODE
                 , FROM_SITE_SHIPTO_CODE
                 , FROM_SITE_COMPANY_ID
                 , TO_SITE_TYPE
                 , TO_SITE_PLANT_ID
                 , TO_SITE_VENDOR_ID
                 , TO_SITE_SOLDTO_CODE
                 , TO_SITE_SHIPTO_CODE
                 , TO_SITE_COMPANY_ID
                 , BUILDING
                 , REMARK
                 , CUSTOMER_REQ
                 , CHANGE_CODE
                 , CHANGE_CODE_NAME
                 , REQUESTOR
                 , TRANSFER_FLAG
                 , TRANSFER_DATE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ATTRIBUTE1
                 , PACKAGE_TYPE
                 , FACTORY_ID
                 , PACKAGE_QTY
                 , DOM_EXP
                 , ERP_ATTR1
                 , ERP_ATTR2
                 , ERP_ATTR3
                 , ERP_ATTR4
                 , ERP_ATTR5
                 )
            SELECT V_INFSEQNO                     AS IFSEQNO
                 , IA.CONFIRM_ID
                 , 'E'                            AS SHIPMENT_STATUS
                 , V_LAST_CONFIRM_DATE            AS LAST_CONFIRM_DATE
                 , IA.VERSION_TYPE
                 , IA.SALES_COMPANY_ID
						--,X.DIVISION_ID
                 , A.ATTRIBUTE3                   AS DIVISION_ID
                 , IA.ITEM_ID
                 , IA.FROM_SITE
                 , IA.TO_SITE
                 , IA.YYYYMMDD
                 , IA.QTY
                 , IA.BOD_ID
                 , IA.ROUTE_ID
                 , IA.BIZ_TYPE                    AS OPERATION_GROUP
                 , IA.BIZ_TYPE
                 , CASE WHEN IA.PROJECT_CODE IS NULL OR IA.PROJECT_CODE = '-' THEN 'TBD' ELSE IA.PROJECT_CODE END AS PROJECT_CODE
                 , IA.FCST_TYPE
                 , IA.FCST_ETD_DATE
                 , IA.FCST_ETA_DATE
                 , IA.ETD_DATE
                 , IA.ETA_DATE
                 , IA.INCOTERMS
                 , IA.INCOTERMS2
                 , IA.TRANSPORT_MODE
                 , IA.D_COUNTRY
                 , IA.D_PORT_CODE
                 , IA.A_COUNTRY
                 , IA.A_PORT_CODE
                 , IA.CUSTOMER_LT
                 , IA.TO_COUNTRY
                 , IA.TO_CITY
						-- 현재 시점의 FROM/TO SITE 정보 전송(2018.11.26)
                 , FN_GET_SSP_SITE_INFO(IA.DIVISION_ID, IA.FROM_SITE, 'SITE_TYPE')   AS FROM_SITE_TYPE
                 , FN_GET_SSP_SITE_INFO(IA.DIVISION_ID, IA.FROM_SITE, 'PLANT_ID')    AS FROM_SITE_PLANT_ID
						-- 2020-08-24 11:19:51
						-- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
						-- 2020-08-24  kimbl1
                 , CASE WHEN B.HQ_VENDOR_CODE IS NOT NULL THEN B.HQ_VENDOR_CODE
                        ELSE FN_GET_SSP_SITE_INFO(IA.DIVISION_ID, IA.FROM_SITE, 'VENDOR_ID') END AS FROM_SITE_VENDOR_ID
                 , FN_GET_SSP_SITE_INFO(IA.DIVISION_ID, IA.FROM_SITE, 'SOLDTO_CODE') AS FROM_SITE_SOLDTO_CODE
                 , FN_GET_SSP_SITE_INFO(IA.DIVISION_ID, IA.FROM_SITE, 'SHIPTO_CODE') AS FROM_SITE_SHIPTO_CODE
                 , FN_GET_SSP_SITE_INFO(IA.DIVISION_ID, IA.FROM_SITE, 'COMPANY_ID')  AS FROM_SITE_COMPANY_ID
                 , FN_GET_SSP_SITE_INFO_EXCEPTION(IA.ORIGIN_TO_DIVISION_ID, IA.FROM_SITE, IA.TO_SITE, 'SITE_TYPE') AS TO_SITE_TYPE  -- [E20250821-001308]-- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
                 , FN_GET_SSP_SITE_INFO(IA.ORIGIN_TO_DIVISION_ID, IA.TO_SITE, 'PLANT_ID') AS TO_SITE_PLANT_ID
						-- 2020-08-24 11:19:51
						-- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
						-- 2020-08-24  kimbl1
                 , CASE WHEN C.HQ_VENDOR_CODE IS NOT NULL THEN C.HQ_VENDOR_CODE
                        ELSE FN_GET_SSP_SITE_INFO(IA.ORIGIN_TO_DIVISION_ID, IA.TO_SITE, 'VENDOR_ID') END AS TO_SITE_VENDOR_ID
                 , FN_GET_SSP_SITE_INFO(IA.ORIGIN_TO_DIVISION_ID, IA.TO_SITE, 'SOLDTO_CODE') AS TO_SITE_SOLDTO_CODE
                 , FN_GET_SSP_SITE_INFO(IA.ORIGIN_TO_DIVISION_ID, IA.TO_SITE, 'SHIPTO_CODE') AS TO_SITE_SHIPTO_CODE
                 , FN_GET_SSP_SITE_INFO_EXCEPTION(IA.ORIGIN_TO_DIVISION_ID, IA.FROM_SITE, IA.TO_SITE, 'COMPANY_ID') AS TO_SITE_COMPANY_ID -- [E20250821-001308]-- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
						-- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
                 , IA.BUILDING
                 , IA.REMARK
                 , IA.CUSTOMER_REQ
                 , IA.CHANGE_CODE
                 , CASE WHEN IA.CHANGE_CODE = 'C00' THEN 'Shipment Plan Adjustment' ELSE IA.CHANGE_CODE_NAME END AS CHANGE_CODE_NAME
                 , IA.REQUESTOR
                 , 'X'                            AS TRANSFER_FLAG
						--,GETDATE()          AS TRANSFER_DATE
                 , NULL                           AS TRANSFER_DATE
                 , IA.CREATED_BY                  AS CREATED_BY
						--,X.CREATION_DATE      AS CREATION_DATE
                 , SYSDATE                        AS CREATION_DATE
                 , IA.LAST_UPDATED_BY             AS LAST_UPDATED_BY
						--,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
                 , SYSDATE                        AS LAST_UPDATE_DATE
                 , P_CHANGE_REQUEST_NO            AS ATTRIBUTE1
						/*----------------------------------------------------------------------------------------
							2020.06.30 : KBK
							I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
						------------------------------------------------------------------------------------------*/
                 , IA.PACKAGE_TYPE
                 , IA.FACTORY_ID
                 , IA.PACKAGE_QTY
                 , IA.DOM_EXP
                 , IA.ERP_ATTR1
                 , IA.ERP_ATTR2
                 , IA.ERP_ATTR3
                 , IA.ERP_ATTR4
                 , IA.ERP_ATTR5
              FROM (SELECT XC.CONFIRM_ID
                         , 'B'                                  AS VERSION_TYPE
                         , NVL(XD.ATTRIBUTE2, XE.ATTRIBUTE2)    AS SALES_COMPANY_ID
									--,D.DIVISION_ID
                         , CASE WHEN XC.DIVISION_ID = 'EE' THEN XC.ORIGIN_FROM_DIVISION_ID ELSE XC.DIVISION_ID END AS DIVISION_ID
                         , XC.ITEM_ID
                         , XC.FROM_SITE
                         , XC.TO_SITE
                         , XC.YYYYMMDD
									--,(SELECT MAX(X.NEW_YYYYMMDD)
									--  FROM  SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE X WITH(NOLOCK)
									--  WHERE X.CHANGE_REQ_NO = @p_change_req_no
									--  AND   ISNULL(X.VALID_YN , 'N')= 'Y'
									--    )                AS YYYYMMDD_LAST
                         , NVL(XC.QTY, 0)                       AS QTY
                         , XC.BOD_ID
                         , XC.ROUTE_ID
                         , NULL                                 AS OPERATION_GROUP
                         , XC.BIZ_TYPE
                         , XC.PROJECT_CODE
                         , XC.FCST_TYPE
                         , XC.FCST_ETD_DATE
                         , XC.FCST_ETA_DATE
                         , XC.ETD_DATE
                         , XC.ETA_DATE
									--,CASE WHEN  [dbo].[FN_GET_SSP_VMI_YN] (D.DIVISION_ID ,D.TO_SITE) = 'Y' THEN
									--          ISNULL([dbo].[FN_GET_SSP_MKT_FCST_INCOTERMS](D.DIVISION_ID, D.FROM_SITE, D.TO_SITE, D.ITEM_ID, D.PROJECT_CODE, D.FCST_TYPE, D.YYYYMMDD), D.INCOTERMS )
									-- ELSE D.INCOTERMS
									-- END           AS INCOTERMS
                         , CASE WHEN FN_GET_SSP_VMI_YN(CASE WHEN XC.DIVISION_ID = 'EE' THEN XC.ORIGIN_FROM_DIVISION_ID ELSE XC.DIVISION_ID END, XC.TO_SITE) = 'Y'
                                THEN NVL(FN_GET_SSP_MKT_FCST_INCOTERMS(CASE WHEN XC.DIVISION_ID = 'EE' THEN XC.ORIGIN_FROM_DIVISION_ID ELSE XC.DIVISION_ID END
                                                                     , XC.FROM_SITE, XC.TO_SITE, XC.ITEM_ID, XC.PROJECT_CODE, XC.FCST_TYPE, XC.YYYYMMDD), XC.INCOTERMS)
                                ELSE XC.INCOTERMS
                           END                                  AS INCOTERMS
                         , NULL                                 AS INCOTERMS2
                         , XC.TRANSPORT_MODE
                         , XC.D_COUNTRY
                         , XC.D_PORT_CODE
                         , XC.A_COUNTRY
                         , XC.A_PORT_CODE
                         , XC.CUSTOMER_LT
                         , XC.TO_COUNTRY
                         , XC.TO_CITY
                         , XC.FROM_SITE_TYPE
                         , XC.FROM_SITE_PLANT_ID
                         , XC.FROM_SITE_VENDOR_ID
                         , XC.FROM_SITE_SOLDTO_CODE
                         , XC.FROM_SITE_SHIPTO_CODE
                         , XC.FROM_SITE_COMPANY_ID
                         , XC.TO_SITE_TYPE
                         , XC.TO_SITE_PLANT_ID
                         , XC.TO_SITE_VENDOR_ID
                         , XC.TO_SITE_SOLDTO_CODE
                         , XC.TO_SITE_SHIPTO_CODE
                         , XC.TO_SITE_COMPANY_ID
									-- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
                         , XC.REMARKS2                          AS BUILDING
                         , XC.REMARKS                           AS REMARK
                         , XC.REMARKS3                          AS CUSTOMER_REQ
                         , CASE WHEN XA.CHANGE_REASON_CODE = 'Select' THEN NULL ELSE XA.CHANGE_REASON_CODE END AS CHANGE_CODE
                         , XB.SEGMENT3                          AS CHANGE_CODE_NAME
                         , NVL(XC.REQUESTOR, XA.REQUEST_USER)   AS REQUESTOR
                         , XC.CREATED_BY
                         , XC.CREATION_DATE
                         , XC.LAST_UPDATED_BY
                         , XC.LAST_UPDATE_DATE
                         , XC.ORIGIN_TO_DIVISION_ID
									/*----------------------------------------------------------------------------------------
										2020.06.30 : KBK
										I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
									------------------------------------------------------------------------------------------*/
                         , XC.PACKAGE_TYPE
                         , XC.FACTORY_ID
                         , XC.PACKAGE_QTY
                         , XC.DOM_EXP
                         , XC.ERP_ATTR1
                         , XC.ERP_ATTR2
                         , XC.ERP_ATTR3
                         , XC.ERP_ATTR4
                         , XC.ERP_ATTR5
                      FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ XA
                         , SCM_ADM_LOOKUP_MASTER_DETAIL XB
                         , SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE XC
                         , SCM_ADM_LOOKUP_MASTER_DETAIL XD   -- SALES_COMPANY_ID 추출용
                         , SCM_ADM_LOOKUP_MASTER_DETAIL XE
                     WHERE XB.SEGMENT1(+) = XA.CHANGE_REASON_CODE
                       AND XC.CHANGE_REQ_NO = XA.CHANGE_REQ_NO
                       AND XD.SEGMENT2(+) = XC.ORIGIN_FROM_DIVISION_ID
                       AND XD.SEGMENT3(+) = XC.FROM_SITE
                       AND XD.SEGMENT5(+) = XC.ORIGIN_TO_DIVISION_ID
                       AND XD.ATTRIBUTE1(+) = XC.TO_SITE
                       AND XE.SEGMENT1(+) = XC.FROM_SITE_COMPANY_ID
                       AND XE.SEGMENT3(+) = XC.FROM_SITE
                       AND XE.SEGMENT4(+) = XC.TO_SITE_COMPANY_ID
                       AND XE.SEGMENT5(+) = XC.TO_SITE
                       AND XB.LOOKUP_TYPE(+) = 'CHANGE_REASON_CODE'
                       AND XD.LOOKUP_TYPE(+) = 'ELECTRODE_SHIP_FROM_TO'
                       AND XD.VALID_YN(+) = 'Y'
                       AND XE.LOOKUP_TYPE(+) = 'CELL_SHIP_FROM_TO'
                       AND XE.VALID_YN(+) = 'Y'
							-- jilee 신규건 일시 배제
							--AND   D.NEW_YN  = 'N'
                       AND NVL(XC.ATTRIBUTE1, 'N') = 'Y'
                       AND XA.CHANGE_REQ_NO = P_CHANGE_REQUEST_NO
                       AND XC.CONFIRM_ID = V_CONFIRM_ID) IA
                 , SCM_MST_DIVISION A
                 , SCM_MST_SITE B
                 , SCM_MST_SITE C
             WHERE A.DIVISION_ID = IA.DIVISION_ID
               AND B.DIVISION_ID(+) = IA.DIVISION_ID
               AND B.SCM_SITE_ID(+) = IA.FROM_SITE
               AND C.DIVISION_ID(+) = IA.DIVISION_ID
               AND C.SCM_SITE_ID(+) = IA.TO_SITE
               AND B.VALID_YN(+) = 'Y'
               AND C.VALID_YN(+) = 'Y'
               AND IA.CONFIRM_ID = V_CONFIRM_ID;

				-- D일경우 ATTRIBUTE1DMF N으로 원복 해줌( 삭제대상 )
            UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
               SET ATTRIBUTE1 = 'N'
             WHERE CHANGE_REQ_NO = P_CHANGE_REQUEST_NO
               AND NVL(ATTRIBUTE1, 'N') = 'Y'
               AND CONFIRM_ID = V_CONFIRM_ID;
        END IF;
    END LOOP;

    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    COMMIT;

    SELECT COUNT(*)
      INTO V_EXIST_CNT
      FROM SSP_ANL_SHIP_CONFIRM A
     WHERE A.CONFIRM_ID IN (SELECT SA.CONFIRM_ID
                              FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE SA
                             WHERE SA.CHANGE_REQ_NO = P_CHANGE_REQUEST_NO);

    OPEN O_RC2 FOR
        SELECT NULL AS ERR_MESSAGE
          FROM DUAL
         WHERE 1 = 0;

    IF V_EXIST_CNT < 1 THEN  -- 데이터가 존재하지 않는경우
        OPEN O_RC1 FOR
            SELECT 'X' AS RESULT_CODE
              FROM DUAL;
        RETURN;
    END IF;

		-- 결과코드, 결과 카운트 반환
    OPEN O_RC1 FOR
        SELECT 'S' AS RESULT_CODE
          FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        V_ERR_CODE    := SQLCODE;
        V_ERR_MESSAGE := SQLERRM;

        ROLLBACK TO SP_SCM_SSP_DEL_DRAFT_BY_CONFIRM;

        INSERT INTO SCM_SYS_LOG_BATCH
             ( PROGRAM_NAME
             , LOG_TYPE
             , LOG_COUNT
             , LOG_MESSAGE
             , DESCRIPTION
             , EVENT_DATE
             , CREATION_DATE
             , CREATED_BY
             , LAST_UPDATE_DATE
             , LAST_UPDATED_BY
             )
        VALUES
             ( V_PROGRAM_NAME
             , 'ERROR'
             , NULL
             , SUBSTR(V_ERR_MESSAGE, 1, 1000)
             , NULL
             , SYSDATE
             , SYSDATE
             , V_PROGRAM_NAME
             , SYSDATE
             , V_PROGRAM_NAME
             );
        COMMIT;

		  -- error코드, errror 메시지 반환
        OPEN O_RC1 FOR
            SELECT 'F' AS RESULT_CODE
              FROM DUAL;
        OPEN O_RC2 FOR
            SELECT '[' || TO_CHAR(V_ERR_CODE) || ']' || V_ERR_MESSAGE AS ERR_MESSAGE
              FROM DUAL;
END SCM_SSP_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM;