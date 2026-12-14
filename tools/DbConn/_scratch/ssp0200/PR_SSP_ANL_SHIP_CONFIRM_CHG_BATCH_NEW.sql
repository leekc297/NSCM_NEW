PROCEDURE PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW
(
    P_CHANGE_TYPE       IN  VARCHAR2                                            -- B: 변경확정,C: 변경요청, D: 변경 Reject
   ,P_CHANGE_REQ_NO     IN  VARCHAR2
   ,P_CONFIRM_ID        IN  VARCHAR2
)
IS
/*
 * Program ID   : [PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW]
 * Description  : 출하확정변경시 ERP 전송 이터 테이블 저장
 * OutTable     :
 * Execute      : EXEC PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW @p_change_type @p_change_req_no @P_confirm_id
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.06.09   KIMYONGHO      신규추가
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2024.10.01   KHJ            NERP_SSP
 * 2025/08/18   chkim.68       [E20250821-001308] -- to_company_id를 from_site에 따라 to_company_id가 다르게 적용되는 예외를 적용 (scm_site_company_exception)
							FN_GET_SSP_SITE_INFO -> [FN_GET_SSP_SITE_INFO_EXCEPTION]
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
    -- LOG 용 변수 설정
    V_BATCH_USER            VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW';
    V_LOG_TYPE              VARCHAR2(30 CHAR);                                  -- START/END/ERROR/...
    N_LOG_COUNT             NUMBER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);                                 -- ▶ 상세설명
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW';   -- ▶ 테이블 필수
    D_EVENT_DATE            DATE;
    V_INFSEQNO              VARCHAR2(14 CHAR);
    V_LAST_CONFIRM_DATE     VARCHAR2(8 CHAR);
BEGIN

  -- 시작 LOG
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_CONFIRM INSERT LOGIC';
    D_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    -------------------------------------------------------------------------------------------------------------
    -- 3. ERP 전송을 위한 I/F 데이터 생성 XIF_ERP_SHIP_PLAN_CONFIRM_S_SN
      -- A: 신규확정    : SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE.VALID_YN = 'Y' 인것만 전송
      -- B: 변경확정    : SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE.VALID_YN = 'Y' 인것만 전송
      -- C: 변경요청    : SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE.VALID_YN = 'Y' 인것만 전송
      -- D: 변경 Reject : SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE.ATTRIBUTE1 'Y' 인것만 전송
      --                  D인경우는 전송 후 ATTRIBUTE1 을 N으로 UPDATE 수행
    -------------------------------------------------------------------------------------------------------------

    SELECT TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000000' || TO_CHAR(SEQ1_XIF_ERP_IFSEQNO.NEXTVAL), -6)
      INTO V_INFSEQNO
      FROM DUAL;

    -- 확정구간 마지막 일자( 현재일 기준 + 9 = PLANS_START_YYYYMMDD + 10)
    V_LAST_CONFIRM_DATE := TO_CHAR(SYSDATE + 9, 'YYYYMMDD');

    SAVEPOINT TX_SH;

		-- A: 신규확정
		IF P_CHANGE_TYPE = 'A' THEN   --  VALID_YN = 'Y'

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
				-- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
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
				,ATTRIBUTE1 -- CHANGE_REQ_NO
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
			SELECT V_INFSEQNO                                      AS IFSEQNO
				 , IA.CONFIRM_ID
				 , P_CHANGE_TYPE                                 AS SHIPMENT_STATUS
				 , IA.LAST_CONFIRM_DATE                        AS LAST_CONFIRM_DATE
				 , IA.VERSION_TYPE
				 , NVL(I.NEW_VALUE1, IA.SALES_COMPANY_ID)              AS SALES_COMPANY_ID
				 , IA.DIVISION_ID
				 , IA.ITEM_ID
				 , NVL(J.NEW_VALUE1, IA.FROM_SITE)                     AS FROM_SITE
				 , NVL(K.NEW_VALUE1, IA.TO_SITE)                       AS TO_SITE
				 , IA.YYYYMMDD
				 , IA.QTY
				 , IA.BOD_ID
				 , IA.ROUTE_ID
				 , IA.BIZ_TYPE                             AS OPERATION_GROUP
				 , IA.BIZ_TYPE
				 , IA.PROJECT_CODE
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
				 , IA.FROM_SITE_TYPE
				 , NVL(L.NEW_VALUE1, IA.FROM_SITE_PLANT_ID)            AS FROM_SITE_PLANT_ID
				 , NVL(M.NEW_VALUE1, IA.FROM_SITE_VENDOR_ID)           AS FROM_SITE_VENDOR_ID
				 , NVL(N.NEW_VALUE1, IA.FROM_SITE_SOLDTO_CODE)         AS FROM_SITE_SOLDTO_CODE
				 , NVL(O.NEW_VALUE1, IA.FROM_SITE_SHIPTO_CODE)         AS FROM_SITE_SHIPTO_CODE
				 , NVL(P.NEW_VALUE1, IA.FROM_SITE_COMPANY_ID)          AS FROM_SITE_COMPANY_ID
				 , IA.TO_SITE_TYPE
				 , NVL(Q.NEW_VALUE1, IA.TO_SITE_PLANT_ID)              AS TO_SITE_PLANT_ID
				 , NVL(R.NEW_VALUE1, IA.TO_SITE_VENDOR_ID)             AS TO_SITE_VENDOR_ID
				 , NVL(S.NEW_VALUE1, IA.TO_SITE_SOLDTO_CODE)           AS TO_SITE_SOLDTO_CODE
				 , NVL(T.NEW_VALUE1, IA.TO_SITE_SHIPTO_CODE)           AS TO_SITE_SHIPTO_CODE
				 , NVL(U.NEW_VALUE1, IA.TO_SITE_COMPANY_ID)            AS TO_SITE_COMPANY_ID
				 , IA.BUILDING
				 , IA.REMARK
				 , IA.CUSTOMER_REQ
				 , IA.CHANGE_CODE
				 , IA.CHANGE_CODE_NAME                     AS CHANGE_CODE_NAME
				 , IA.REQUESTOR
				 , 'P'                                                 AS TRANSFER_FLAG
				 --, GETDATE()          AS TRANSFER_DATE
				 , NULL                                                AS TRANSFER_DATE
				 , IA.CREATED_BY                                       AS CREATED_BY
				 --,X.CREATION_DATE      AS CREATION_DATE
				 , SYSDATE                                             AS CREATION_DATE
				 , IA.LAST_UPDATED_BY                                  AS LAST_UPDATED_BY
				 --,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
				 , SYSDATE                                             AS LAST_UPDATE_DATE
				 , P_CHANGE_REQ_NO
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
				 , IA.TO_SITE_PLANT_ID                                 AS ERP_ATTR4 -- ERP_ATTR4-- NERP에서 원본 정보 참고용 (2025-04-23)
				 , IA.ERP_ATTR5
			  FROM (
				SELECT SA.CONFIRM_ID
				 , CASE WHEN SA.YYYYMMDD_LAST > V_LAST_CONFIRM_DATE THEN SA.YYYYMMDD_LAST ELSE V_LAST_CONFIRM_DATE END   AS LAST_CONFIRM_DATE
				 , SA.VERSION_TYPE
				 , SA.SALES_COMPANY_ID
				 --,X.DIVISION_ID
				 , F.ATTRIBUTE3                                        AS DIVISION_ID
				 , SA.ITEM_ID
				 , SA.FROM_SITE
				 , SA.TO_SITE
				 , SA.YYYYMMDD
				 , SA.QTY
				 , SA.BOD_ID
				 , SA.ROUTE_ID
				 , SA.BIZ_TYPE                                         AS OPERATION_GROUP
				 , SA.BIZ_TYPE
				 , CASE WHEN TRIM(SA.PROJECT_CODE) IS NULL OR TRIM(SA.PROJECT_CODE) = '-' THEN 'TBD' ELSE SA.PROJECT_CODE END   AS PROJECT_CODE
				 , SA.FCST_TYPE
				 , SA.FCST_ETD_DATE
				 , SA.FCST_ETA_DATE
				 , SA.ETD_DATE
				 , SA.ETA_DATE
				 , SA.INCOTERMS
				 , SA.INCOTERMS2
				 , SA.TRANSPORT_MODE
				 , SA.D_COUNTRY
				 , SA.D_PORT_CODE
				 , SA.A_COUNTRY
				 , SA.A_PORT_CODE
				 , SA.CUSTOMER_LT
				 , SA.TO_COUNTRY
				 , SA.TO_CITY
				 -- 현재 시점의 FROM/TO SITE 정보 전송(2018.11.26)
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SITE_TYPE')              AS FROM_SITE_TYPE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'PLANT_ID')               AS FROM_SITE_PLANT_ID
				 -- 2020-08-24 11:19:51
				 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
				 -- 2020-08-24  kimbl1
				 , CASE WHEN TRIM(G.HQ_VENDOR_CODE) IS NOT NULL THEN G.HQ_VENDOR_CODE
						ELSE FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'VENDOR_ID')
				   END                                                                         AS FROM_SITE_VENDOR_ID
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SOLDTO_CODE')            AS FROM_SITE_SOLDTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SHIPTO_CODE')            AS FROM_SITE_SHIPTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'COMPANY_ID')             AS FROM_SITE_COMPANY_ID
				 , FN_GET_SSP_SITE_INFO_EXCEPTION(SA.ORIGIN_TO_DIVISION_ID, SA.FROM_SITE, SA.TO_SITE, 'SITE_TYPE')    AS TO_SITE_TYPE   -- [E20250821-001308] -- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'PLANT_ID')       AS TO_SITE_PLANT_ID
				 -- 2020-08-24 11:19:51
				 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
				 -- 2020-08-24  kimbl1
				 , CASE WHEN TRIM(H.HQ_VENDOR_CODE) IS NOT NULL THEN H.HQ_VENDOR_CODE
						ELSE FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'VENDOR_ID')
				   END                                                                         AS TO_SITE_VENDOR_ID
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'SOLDTO_CODE')    AS TO_SITE_SOLDTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'SHIPTO_CODE')    AS TO_SITE_SHIPTO_CODE
				 , FN_GET_SSP_SITE_INFO_EXCEPTION(SA.ORIGIN_TO_DIVISION_ID, SA.FROM_SITE, SA.TO_SITE, 'COMPANY_ID')   AS TO_SITE_COMPANY_ID   -- [E20250821-001308] -- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
				 -- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
				 , SA.BUILDING
				 , SA.REMARK
				 , SA.CUSTOMER_REQ
				 , SA.CHANGE_CODE
				 , CASE WHEN SA.CHANGE_CODE = 'C00' THEN 'Shipment Plan Adjustment' ELSE SA.CHANGE_CODE_NAME END   AS CHANGE_CODE_NAME
				 , SA.REQUESTOR
				 --, GETDATE()          AS TRANSFER_DATE
				 , SA.CREATED_BY                                       AS CREATED_BY
				 --,X.CREATION_DATE      AS CREATION_DATE
				 , SA.LAST_UPDATED_BY                                  AS LAST_UPDATED_BY
				 --,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
				/*----------------------------------------------------------------------------------------
					2020.06.30 : KBK
					I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
				------------------------------------------------------------------------------------------*/
				 , SA.PACKAGE_TYPE
				 , SA.FACTORY_ID
				 , SA.PACKAGE_QTY
				 , SA.DOM_EXP
				 , SA.ERP_ATTR1
				 , SA.ERP_ATTR2
				 , SA.ERP_ATTR3
				 , SA.ERP_ATTR4
				 , SA.ERP_ATTR5
				  FROM (
					SELECT   -- NEW
					   C.CONFIRM_ID
					 , 'B'                                                 AS VERSION_TYPE   -- B:NEW/A:OLD
					 , NVL(D.ATTRIBUTE2, E.ATTRIBUTE2)                    AS SALES_COMPANY_ID
					 --,D.DIVISION_ID
					 , CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END   AS DIVISION_ID
					 , C.ITEM_ID
	/*                              -- 대표모델로 사용하기로 하여 임시 주석처리 이후 협의사항에 따라 변경 가능 -- 2018.10.18
									-- 40(소형) FROM_SITE가 PACKER인 경우 PACKER에 해당하는 모델로 변환
									,[dbo].[FN_GET_SSP_PACKER_MODEL]( CASE WHEN D.DIVISION_ID = 'EE' THEN D.ORIGIN_FROM_DIVISION_ID ELSE D.DIVISION_ID END,
																	  D.FROM_SITE,
																	  D.ITEM_ID     )  AS  ITEM_ID
	*/
					 , C.FROM_SITE
					 , C.TO_SITE
					 , C.NEW_YYYYMMDD                                        AS YYYYMMDD
					 , (SELECT MAX(XA.NEW_YYYYMMDD)
						  FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE XA
						 WHERE XA.CHANGE_REQ_NO = P_CHANGE_REQ_NO
						   AND NVL(XA.VALID_YN, 'N') = 'Y')                  AS YYYYMMDD_LAST
					 , NVL(C.NEW_QTY,0)                                      AS QTY
					 , C.NEW_BOD_ID                                          AS BOD_ID
					 , C.NEW_ROUTE_ID                                        AS ROUTE_ID
					 , NULL                                               AS OPERATION_GROUP
					 , C.BIZ_TYPE
					 , C.PROJECT_CODE
					 , C.FCST_TYPE
					 , C.NEW_ETD_DATE                                        AS FCST_ETD_DATE
					 , C.NEW_ETA_DATE                                        AS FCST_ETA_DATE
					 , C.NEW_ETD_DATE                                        AS ETD_DATE
					 , C.NEW_ETA_DATE                                        AS ETA_DATE
					 --,CASE WHEN  [dbo].[FN_GET_SSP_VMI_YN] (D.DIVISION_ID ,D.TO_SITE) = 'Y' THEN
					 --          ISNULL([dbo].[FN_GET_SSP_MKT_FCST_INCOTERMS](D.DIVISION_ID, D.FROM_SITE, D.TO_SITE, D.ITEM_ID, D.PROJECT_CODE, D.FCST_TYPE, D.NEW_YYYYMMDD), D.NEW_INCOTERMS )
					 -- ELSE D.NEW_INCOTERMS
					 -- END						  AS INCOTERMS
					 , CASE WHEN FN_GET_SSP_VMI_YN(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END, C.TO_SITE) = 'Y'
							THEN NVL(FN_GET_SSP_MKT_FCST_INCOTERMS(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END, C.FROM_SITE, C.TO_SITE, C.ITEM_ID, C.PROJECT_CODE, C.FCST_TYPE, C.NEW_YYYYMMDD), C.NEW_INCOTERMS)
							ELSE C.NEW_INCOTERMS
					   END                                                AS INCOTERMS
					 , NULL                                               AS INCOTERMS2
					 , C.NEW_TRANSPORT_MODE                                  AS TRANSPORT_MODE
					 , C.NEW_D_COUNTRY                                       AS D_COUNTRY
					 , C.NEW_D_PORT_CODE                                     AS D_PORT_CODE
					 , C.NEW_A_COUNTRY                                       AS A_COUNTRY
					 , C.NEW_A_PORT_CODE                                     AS A_PORT_CODE
					 , C.NEW_CUSTOMER_LT                                     AS CUSTOMER_LT
					 , C.NEW_TO_COUNTRY                                      AS TO_COUNTRY
					 , C.NEW_TO_CITY                                         AS TO_CITY
					 , C.FROM_SITE_TYPE
					 , C.FROM_SITE_PLANT_ID
					 , C.FROM_SITE_VENDOR_ID
					 , C.FROM_SITE_SOLDTO_CODE
					 , C.FROM_SITE_SHIPTO_CODE
					 , C.FROM_SITE_COMPANY_ID
					 , C.TO_SITE_TYPE
					 , C.TO_SITE_PLANT_ID
					 , C.TO_SITE_VENDOR_ID
					 , C.TO_SITE_SOLDTO_CODE
					 , C.TO_SITE_SHIPTO_CODE
					 , C.TO_SITE_COMPANY_ID
					 -- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
					 , C.REMARKS2                                         AS BUILDING
					 , C.REMARKS                                          AS REMARK
					 , C.REMARKS3                                         AS CUSTOMER_REQ
					 , CASE WHEN A.CHANGE_REASON_CODE = 'Select' THEN NULL ELSE A.CHANGE_REASON_CODE END   AS CHANGE_CODE
					 , B.SEGMENT3                                         AS CHANGE_CODE_NAME
					 , NVL(C.REQUESTOR, A.REQUEST_USER)                   AS REQUESTOR
					 , C.CREATED_BY
					 , C.CREATION_DATE
					 , C.LAST_UPDATED_BY
					 , C.LAST_UPDATE_DATE
					 , C.ORIGIN_TO_DIVISION_ID
					/*----------------------------------------------------------------------------------------
						2020.06.30 : KBK
						I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
					------------------------------------------------------------------------------------------*/
					 , C.PACKAGE_TYPE
					 , C.FACTORY_ID
					 , C.PACKAGE_QTY
					 , C.DOM_EXP
					 , C.ERP_ATTR1
					 , C.ERP_ATTR2
					 , C.ERP_ATTR3
					 , C.ERP_ATTR4
					 , C.ERP_ATTR5
					  FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ A
						 , SCM_ADM_LOOKUP_MASTER_DETAIL B
						 , SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE C
						 , SCM_ADM_LOOKUP_MASTER_DETAIL D   -- SALES_COMPANY_ID 추출용
						 , SCM_ADM_LOOKUP_MASTER_DETAIL E
					 WHERE A.CHANGE_REQ_NO = C.CHANGE_REQ_NO
					   AND B.LOOKUP_TYPE(+) = 'CHANGE_REASON_CODE'
					   AND B.SEGMENT1(+) = A.CHANGE_REASON_CODE
					   AND D.LOOKUP_TYPE(+) = 'ELECTRODE_SHIP_FROM_TO'
					   AND D.VALID_YN(+) = 'Y'
					   AND D.SEGMENT2(+) = C.ORIGIN_FROM_DIVISION_ID
					   AND D.SEGMENT3(+) = C.FROM_SITE
					   AND D.SEGMENT5(+) = C.ORIGIN_TO_DIVISION_ID
					   AND D.ATTRIBUTE1(+) = C.TO_SITE
					   AND E.LOOKUP_TYPE(+) = 'CELL_SHIP_FROM_TO'
					   AND E.VALID_YN(+) = 'Y'
					   AND E.SEGMENT1(+) = C.FROM_SITE_COMPANY_ID
					   AND E.SEGMENT3(+) = C.FROM_SITE
					   AND E.SEGMENT4(+) = C.TO_SITE_COMPANY_ID
					   AND E.SEGMENT5(+) = C.TO_SITE
					   AND A.CHANGE_REQ_NO = P_CHANGE_REQ_NO
				   AND NVL(C.VALID_YN , 'N')= 'Y'
				   AND NVL(C.NEW_QTY,0) <> 0  -- 신규생성경우 0은 제외
					   ) SA
					 , SCM_MST_DIVISION F
					 -- 2020-08-24 11:19:51
					 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
					 -- 2020-08-24  kimbl1
					 , SCM_MST_SITE G
					 , SCM_MST_SITE H
				 WHERE SA.DIVISION_ID = F.DIVISION_ID
				   AND SA.DIVISION_ID = G.DIVISION_ID(+)
				   AND SA.FROM_SITE = G.SCM_SITE_ID(+)
				   AND G.VALID_YN(+) = 'Y'
				   AND SA.DIVISION_ID = H.DIVISION_ID(+)
				   AND SA.TO_SITE = H.SCM_SITE_ID(+)
				   AND H.VALID_YN(+) = 'Y'
				   ) IA
				 , NERP_CONV_MASTER I
				 , NERP_CONV_MASTER J
				 , NERP_CONV_MASTER K
				 , NERP_CONV_MASTER L
				 , NERP_CONV_MASTER M
				 , NERP_CONV_MASTER N
				 , NERP_CONV_MASTER O
				 , NERP_CONV_MASTER P
				 , NERP_CONV_MASTER Q
				 , NERP_CONV_MASTER R
				 , NERP_CONV_MASTER S
				 , NERP_CONV_MASTER T
				 , NERP_CONV_MASTER U
			 WHERE IA.SALES_COMPANY_ID = I.OLD_VALUE1(+)
			   AND I.CODETYPE(+) = 'COMPANY_ID'
			   AND IA.FROM_SITE = J.OLD_VALUE1(+)
			   AND J.CODETYPE(+) = 'SCP_SITE_ID'
			   AND IA.TO_SITE = K.OLD_VALUE1(+)
			   AND K.CODETYPE(+) = 'SCP_SITE_ID'
			   AND IA.FROM_SITE_PLANT_ID = L.OLD_VALUE1(+)
			   AND L.CODETYPE(+) = 'PLANT_ID'
			   AND IA.FROM_SITE_VENDOR_ID = M.OLD_VALUE1(+)
			   AND M.CODETYPE(+) = 'VENDOR_ID'
			   AND IA.FROM_SITE_SOLDTO_CODE = N.OLD_VALUE1(+)
			   AND N.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.FROM_SITE_SHIPTO_CODE = O.OLD_VALUE1(+)
			   AND O.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.FROM_SITE_COMPANY_ID = P.OLD_VALUE1(+)
			   AND P.CODETYPE(+) = 'COMPANY_ID'
			   AND IA.TO_SITE_PLANT_ID = Q.OLD_VALUE1(+)
			   AND Q.CODETYPE(+) = 'PLANT_ID'
			   AND IA.TO_SITE_VENDOR_ID = R.OLD_VALUE1(+)
			   AND R.CODETYPE(+) = 'VENDOR_ID'
			   AND IA.TO_SITE_SOLDTO_CODE = S.OLD_VALUE1(+)
			   AND S.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.TO_SITE_SHIPTO_CODE = T.OLD_VALUE1(+)
			   AND T.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.TO_SITE_COMPANY_ID = U.OLD_VALUE1(+)
			   AND U.CODETYPE(+) = 'COMPANY_ID';

		-- B: 변경확정  ->  A로 변경
		ELSIF P_CHANGE_TYPE IN ('B') THEN   --  VALID_YN = 'Y'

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
				-- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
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
				,ATTRIBUTE1 -- CHANGE_REQ_NO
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
			SELECT V_INFSEQNO                                      AS IFSEQNO
				 , IA.CONFIRM_ID
				 , 'A'                                 AS SHIPMENT_STATUS
					 , IA.LAST_CONFIRM_DATE                        AS LAST_CONFIRM_DATE
				 , IA.VERSION_TYPE
				 , NVL(I.NEW_VALUE1, IA.SALES_COMPANY_ID)              AS SALES_COMPANY_ID
				 , IA.DIVISION_ID
				 , IA.ITEM_ID
				 , NVL(J.NEW_VALUE1, IA.FROM_SITE)                     AS FROM_SITE
				 , NVL(K.NEW_VALUE1, IA.TO_SITE)                       AS TO_SITE
				 , IA.YYYYMMDD
				 , IA.QTY
				 , IA.BOD_ID
				 , IA.ROUTE_ID
				 , IA.OPERATION_GROUP                             AS OPERATION_GROUP
				 , IA.BIZ_TYPE
				 , IA.PROJECT_CODE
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
				 , IA.FROM_SITE_TYPE
				 , NVL(L.NEW_VALUE1, IA.FROM_SITE_PLANT_ID)            AS FROM_SITE_PLANT_ID
				 , NVL(M.NEW_VALUE1, IA.FROM_SITE_VENDOR_ID)           AS FROM_SITE_VENDOR_ID
				 , NVL(N.NEW_VALUE1, IA.FROM_SITE_SOLDTO_CODE)         AS FROM_SITE_SOLDTO_CODE
				 , NVL(O.NEW_VALUE1, IA.FROM_SITE_SHIPTO_CODE)         AS FROM_SITE_SHIPTO_CODE
				 , NVL(P.NEW_VALUE1, IA.FROM_SITE_COMPANY_ID)          AS FROM_SITE_COMPANY_ID
				 , IA.TO_SITE_TYPE
				 , NVL(Q.NEW_VALUE1, IA.TO_SITE_PLANT_ID)              AS TO_SITE_PLANT_ID
				 , NVL(R.NEW_VALUE1, IA.TO_SITE_VENDOR_ID)             AS TO_SITE_VENDOR_ID
				 , NVL(S.NEW_VALUE1, IA.TO_SITE_SOLDTO_CODE)           AS TO_SITE_SOLDTO_CODE
				 , NVL(T.NEW_VALUE1, IA.TO_SITE_SHIPTO_CODE)           AS TO_SITE_SHIPTO_CODE
				 , NVL(U.NEW_VALUE1, IA.TO_SITE_COMPANY_ID)            AS TO_SITE_COMPANY_ID
				 , IA.BUILDING
				 , IA.REMARK
				 , IA.CUSTOMER_REQ
				 , IA.CHANGE_CODE
				 , IA.CHANGE_CODE_NAME                     AS CHANGE_CODE_NAME
				 , IA.REQUESTOR
				 , 'P'                                                 AS TRANSFER_FLAG
				 --, GETDATE()          AS TRANSFER_DATE
				 , NULL                                                AS TRANSFER_DATE
				 , IA.CREATED_BY                                       AS CREATED_BY
				 --,X.CREATION_DATE      AS CREATION_DATE
				 , SYSDATE                                             AS CREATION_DATE
				 , IA.LAST_UPDATED_BY                                  AS LAST_UPDATED_BY
				 --,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
				 , SYSDATE                                             AS LAST_UPDATE_DATE
				 , P_CHANGE_REQ_NO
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
				 , IA.TO_SITE_PLANT_ID                                 AS ERP_ATTR4 -- ERP_ATTR4-- NERP에서 원본 정보 참고용 (2025-04-23)
				 , IA.ERP_ATTR5
			  FROM (
				SELECT SA.CONFIRM_ID
				 , CASE WHEN P_CHANGE_TYPE = 'B'
				        THEN CASE WHEN SA.NEW_YN = 'Y'
				                  THEN CASE WHEN SA.YYYYMMDD_LAST > V_LAST_CONFIRM_DATE THEN SA.YYYYMMDD_LAST ELSE V_LAST_CONFIRM_DATE END
				                  ELSE V_LAST_CONFIRM_DATE
				             END
				        ELSE V_LAST_CONFIRM_DATE
				   END                                                  AS LAST_CONFIRM_DATE
				 , SA.VERSION_TYPE
				 , SA.SALES_COMPANY_ID
				 --,X.DIVISION_ID
				 , F.ATTRIBUTE3                                        AS DIVISION_ID
				 , SA.ITEM_ID
				 , SA.FROM_SITE
				 , SA.TO_SITE
				 , SA.YYYYMMDD
				 , SA.QTY
				 , SA.BOD_ID
				 , SA.ROUTE_ID
				 , SA.BIZ_TYPE                                         AS OPERATION_GROUP
				 , SA.BIZ_TYPE
				 , CASE WHEN TRIM(SA.PROJECT_CODE) IS NULL OR TRIM(SA.PROJECT_CODE) = '-' THEN 'TBD' ELSE SA.PROJECT_CODE END   AS PROJECT_CODE
				 , SA.FCST_TYPE
				 , SA.FCST_ETD_DATE
				 , SA.FCST_ETA_DATE
				 , SA.ETD_DATE
				 , SA.ETA_DATE
				 , SA.INCOTERMS
				 , SA.INCOTERMS2
				 , SA.TRANSPORT_MODE
				 , SA.D_COUNTRY
				 , SA.D_PORT_CODE
				 , SA.A_COUNTRY
				 , SA.A_PORT_CODE
				 , SA.CUSTOMER_LT
				 , SA.TO_COUNTRY
				 , SA.TO_CITY
				 -- 현재 시점의 FROM/TO SITE 정보 전송(2018.11.26)
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SITE_TYPE')              AS FROM_SITE_TYPE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'PLANT_ID')               AS FROM_SITE_PLANT_ID
				 -- 2020-08-24 11:19:51
				 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
				 -- 2020-08-24  kimbl1
				 , CASE WHEN TRIM(G.HQ_VENDOR_CODE) IS NOT NULL THEN G.HQ_VENDOR_CODE
						ELSE FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'VENDOR_ID')
				   END                                                                         AS FROM_SITE_VENDOR_ID
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SOLDTO_CODE')            AS FROM_SITE_SOLDTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SHIPTO_CODE')            AS FROM_SITE_SHIPTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'COMPANY_ID')             AS FROM_SITE_COMPANY_ID
				 , FN_GET_SSP_SITE_INFO_EXCEPTION(SA.ORIGIN_TO_DIVISION_ID, SA.FROM_SITE, SA.TO_SITE, 'SITE_TYPE')    AS TO_SITE_TYPE   -- [E20250821-001308] -- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'PLANT_ID')       AS TO_SITE_PLANT_ID
				 -- 2020-08-24 11:19:51
				 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
				 -- 2020-08-24  kimbl1
				 , CASE WHEN TRIM(H.HQ_VENDOR_CODE) IS NOT NULL THEN H.HQ_VENDOR_CODE
						ELSE FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'VENDOR_ID')
				   END                                                                         AS TO_SITE_VENDOR_ID
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'SOLDTO_CODE')    AS TO_SITE_SOLDTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'SHIPTO_CODE')    AS TO_SITE_SHIPTO_CODE
				 , FN_GET_SSP_SITE_INFO_EXCEPTION(SA.ORIGIN_TO_DIVISION_ID, SA.FROM_SITE, SA.TO_SITE, 'COMPANY_ID')   AS TO_SITE_COMPANY_ID   -- [E20250821-001308] -- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
				 -- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
				 , SA.BUILDING
				 , SA.REMARK
				 , SA.CUSTOMER_REQ
				 , SA.CHANGE_CODE
				 , CASE WHEN SA.CHANGE_CODE = 'C00' THEN 'Shipment Plan Adjustment' ELSE SA.CHANGE_CODE_NAME END   AS CHANGE_CODE_NAME
				 , SA.REQUESTOR
				 --, GETDATE()          AS TRANSFER_DATE
				 , SA.CREATED_BY                                       AS CREATED_BY
				 --,X.CREATION_DATE      AS CREATION_DATE
				 , SA.LAST_UPDATED_BY                                  AS LAST_UPDATED_BY
				 --,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
				/*----------------------------------------------------------------------------------------
					2020.06.30 : KBK
					I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
				------------------------------------------------------------------------------------------*/
				 , SA.PACKAGE_TYPE
				 , SA.FACTORY_ID
				 , SA.PACKAGE_QTY
				 , SA.DOM_EXP
				 , SA.ERP_ATTR1
				 , SA.ERP_ATTR2
				 , SA.ERP_ATTR3
				 , SA.ERP_ATTR4
				 , SA.ERP_ATTR5
				  FROM (
					SELECT   -- NEW
					   C.CONFIRM_ID
					 , 'B'                                                 AS VERSION_TYPE
					 , NVL(D.ATTRIBUTE2, E.ATTRIBUTE2)                    AS SALES_COMPANY_ID
					 --,D.DIVISION_ID
					 , CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END   AS DIVISION_ID
					 , C.ITEM_ID
					 , C.FROM_SITE
					 , C.TO_SITE
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.YYYYMMDD ELSE C.NEW_YYYYMMDD END   AS YYYYMMDD
					 , (SELECT MAX(XA.NEW_YYYYMMDD)
					      FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE XA
					     WHERE XA.CHANGE_REQ_NO = P_CHANGE_REQ_NO
					       AND NVL(XA.VALID_YN , 'N') = 'Y'
					   )                                                  AS YYYYMMDD_LAST
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN NVL(C.QTY,0) ELSE NVL(C.NEW_QTY,0) END   AS QTY
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.BOD_ID ELSE C.NEW_BOD_ID END   AS BOD_ID
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.ROUTE_ID ELSE C.NEW_ROUTE_ID END   AS ROUTE_ID
					 , NULL                                               AS OPERATION_GROUP
					 , C.BIZ_TYPE
					 , C.PROJECT_CODE
					 , C.FCST_TYPE
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.FCST_ETD_DATE ELSE C.NEW_ETD_DATE END   AS FCST_ETD_DATE
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.FCST_ETA_DATE ELSE C.NEW_ETA_DATE END   AS FCST_ETA_DATE
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.ETD_DATE ELSE C.NEW_ETD_DATE END   AS ETD_DATE
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.ETA_DATE ELSE C.NEW_ETA_DATE END   AS ETA_DATE
					 --,CASE WHEN  [dbo].[FN_GET_SSP_VMI_YN] (D.DIVISION_ID ,D.TO_SITE) = 'Y' THEN
					 --          ISNULL([dbo].[FN_GET_SSP_MKT_FCST_INCOTERMS](D.DIVISION_ID, D.FROM_SITE, D.TO_SITE, D.ITEM_ID, D.PROJECT_CODE, D.FCST_TYPE, D.NEW_YYYYMMDD), D.NEW_INCOTERMS )
					 -- ELSE D.NEW_INCOTERMS
					 -- END						  AS INCOTERMS
					 , CASE WHEN FN_GET_SSP_VMI_YN(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END, C.TO_SITE) = 'Y'
							THEN NVL(FN_GET_SSP_MKT_FCST_INCOTERMS(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END, C.FROM_SITE, C.TO_SITE, C.ITEM_ID, C.PROJECT_CODE, C.FCST_TYPE, C.NEW_YYYYMMDD), C.NEW_INCOTERMS)
							ELSE C.NEW_INCOTERMS
					   END                                                AS INCOTERMS
					 , NULL                                               AS INCOTERMS2
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.TRANSPORT_MODE ELSE C.NEW_TRANSPORT_MODE END   AS TRANSPORT_MODE
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.D_COUNTRY ELSE C.NEW_D_COUNTRY END   AS D_COUNTRY
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.D_PORT_CODE ELSE C.NEW_D_PORT_CODE END   AS D_PORT_CODE
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.A_COUNTRY ELSE C.NEW_A_COUNTRY END   AS A_COUNTRY
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.A_PORT_CODE ELSE C.NEW_A_PORT_CODE END   AS A_PORT_CODE
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.CUSTOMER_LT ELSE C.NEW_CUSTOMER_LT END   AS CUSTOMER_LT
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.TO_COUNTRY ELSE C.NEW_TO_COUNTRY END   AS TO_COUNTRY
					 , CASE WHEN P_CHANGE_TYPE = 'C' THEN C.TO_CITY ELSE C.NEW_TO_CITY END   AS TO_CITY
					 , C.FROM_SITE_TYPE
					 , C.FROM_SITE_PLANT_ID
					 , C.FROM_SITE_VENDOR_ID
					 , C.FROM_SITE_SOLDTO_CODE
					 , C.FROM_SITE_SHIPTO_CODE
					 , C.FROM_SITE_COMPANY_ID
					 , C.TO_SITE_TYPE
					 , C.TO_SITE_PLANT_ID
					 , C.TO_SITE_VENDOR_ID
					 , C.TO_SITE_SOLDTO_CODE
					 , C.TO_SITE_SHIPTO_CODE
					 , C.TO_SITE_COMPANY_ID
					 -- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
					 , C.REMARKS2                                         AS BUILDING
					 , C.REMARKS                                          AS REMARK
					 , C.REMARKS3                                         AS CUSTOMER_REQ
					 , CASE WHEN A.CHANGE_REASON_CODE = 'Select' THEN NULL ELSE A.CHANGE_REASON_CODE END   AS CHANGE_CODE
					 , B.SEGMENT3                                         AS CHANGE_CODE_NAME
					 , NVL(C.REQUESTOR, A.REQUEST_USER)                   AS REQUESTOR
					 , C.CREATED_BY
					 , C.CREATION_DATE
					 , C.LAST_UPDATED_BY
					 , C.LAST_UPDATE_DATE
					 , C.ORIGIN_TO_DIVISION_ID
					 , C.NEW_YN
					/*----------------------------------------------------------------------------------------
						2020.06.30 : KBK
						I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
					------------------------------------------------------------------------------------------*/
					 , C.PACKAGE_TYPE
					 , C.FACTORY_ID
					 , C.PACKAGE_QTY
					 , C.DOM_EXP
					 , C.ERP_ATTR1
					 , C.ERP_ATTR2
					 , C.ERP_ATTR3
					 , C.ERP_ATTR4
					 , C.ERP_ATTR5
					  FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ A
						 , SCM_ADM_LOOKUP_MASTER_DETAIL B
						 , SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE C
						 , SCM_ADM_LOOKUP_MASTER_DETAIL D   -- SALES_COMPANY_ID 추출용
						 , SCM_ADM_LOOKUP_MASTER_DETAIL E
					 WHERE A.CHANGE_REQ_NO = C.CHANGE_REQ_NO
					   AND B.LOOKUP_TYPE(+) = 'CHANGE_REASON_CODE'
					   AND B.SEGMENT1(+) = A.CHANGE_REASON_CODE
					   AND D.LOOKUP_TYPE(+) = 'ELECTRODE_SHIP_FROM_TO'
					   AND D.VALID_YN(+) = 'Y'
					   AND D.SEGMENT2(+) = C.ORIGIN_FROM_DIVISION_ID
					   AND D.SEGMENT3(+) = C.FROM_SITE
					   AND D.SEGMENT5(+) = C.ORIGIN_TO_DIVISION_ID
					   AND D.ATTRIBUTE1(+) = C.TO_SITE
					   AND E.LOOKUP_TYPE(+) = 'CELL_SHIP_FROM_TO'
					   AND E.VALID_YN(+) = 'Y'
					   AND E.SEGMENT1(+) = C.FROM_SITE_COMPANY_ID
					   AND E.SEGMENT3(+) = C.FROM_SITE
					   AND E.SEGMENT4(+) = C.TO_SITE_COMPANY_ID
					   AND E.SEGMENT5(+) = C.TO_SITE
					   AND A.CHANGE_REQ_NO = P_CHANGE_REQ_NO
					   AND C.CONFIRM_ID = P_CONFIRM_ID
				   --AND   D.CONFIRM_ID    = @P_confirm_id
				   AND NVL(C.VALID_YN , 'N')= 'Y'
					   ) SA
					 , SCM_MST_DIVISION F
					 -- 2020-08-24 11:19:51
					 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
					 -- 2020-08-24  kimbl1
					 , SCM_MST_SITE G
					 , SCM_MST_SITE H
				 WHERE SA.DIVISION_ID = F.DIVISION_ID
				   AND SA.DIVISION_ID = G.DIVISION_ID(+)
				   AND SA.FROM_SITE = G.SCM_SITE_ID(+)
				   AND G.VALID_YN(+) = 'Y'
				   AND SA.DIVISION_ID = H.DIVISION_ID(+)
				   AND SA.TO_SITE = H.SCM_SITE_ID(+)
				   AND H.VALID_YN(+) = 'Y'
				   ) IA
				 , NERP_CONV_MASTER I
				 , NERP_CONV_MASTER J
				 , NERP_CONV_MASTER K
				 , NERP_CONV_MASTER L
				 , NERP_CONV_MASTER M
				 , NERP_CONV_MASTER N
				 , NERP_CONV_MASTER O
				 , NERP_CONV_MASTER P
				 , NERP_CONV_MASTER Q
				 , NERP_CONV_MASTER R
				 , NERP_CONV_MASTER S
				 , NERP_CONV_MASTER T
				 , NERP_CONV_MASTER U
			 WHERE IA.SALES_COMPANY_ID = I.OLD_VALUE1(+)
			   AND I.CODETYPE(+) = 'COMPANY_ID'
			   AND IA.FROM_SITE = J.OLD_VALUE1(+)
			   AND J.CODETYPE(+) = 'SCP_SITE_ID'
			   AND IA.TO_SITE = K.OLD_VALUE1(+)
			   AND K.CODETYPE(+) = 'SCP_SITE_ID'
			   AND IA.FROM_SITE_PLANT_ID = L.OLD_VALUE1(+)
			   AND L.CODETYPE(+) = 'PLANT_ID'
			   AND IA.FROM_SITE_VENDOR_ID = M.OLD_VALUE1(+)
			   AND M.CODETYPE(+) = 'VENDOR_ID'
			   AND IA.FROM_SITE_SOLDTO_CODE = N.OLD_VALUE1(+)
			   AND N.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.FROM_SITE_SHIPTO_CODE = O.OLD_VALUE1(+)
			   AND O.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.FROM_SITE_COMPANY_ID = P.OLD_VALUE1(+)
			   AND P.CODETYPE(+) = 'COMPANY_ID'
			   AND IA.TO_SITE_PLANT_ID = Q.OLD_VALUE1(+)
			   AND Q.CODETYPE(+) = 'PLANT_ID'
			   AND IA.TO_SITE_VENDOR_ID = R.OLD_VALUE1(+)
			   AND R.CODETYPE(+) = 'VENDOR_ID'
			   AND IA.TO_SITE_SOLDTO_CODE = S.OLD_VALUE1(+)
			   AND S.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.TO_SITE_SHIPTO_CODE = T.OLD_VALUE1(+)
			   AND T.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.TO_SITE_COMPANY_ID = U.OLD_VALUE1(+)
			   AND U.CODETYPE(+) = 'COMPANY_ID';

		-- C: 변경요청
		ELSIF P_CHANGE_TYPE IN ('C') THEN   --  VALID_YN = 'Y'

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
				-- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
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
				,ATTRIBUTE1 -- CHANGE_REQ_NO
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
			SELECT V_INFSEQNO                                      AS IFSEQNO
				 , IA.CONFIRM_ID
					 , 'C'                                 AS SHIPMENT_STATUS
					 , IA.LAST_CONFIRM_DATE                        AS LAST_CONFIRM_DATE
				 , IA.VERSION_TYPE
				 , NVL(I.NEW_VALUE1, IA.SALES_COMPANY_ID)              AS SALES_COMPANY_ID
				 , IA.DIVISION_ID
				 , IA.ITEM_ID
				 , NVL(J.NEW_VALUE1, IA.FROM_SITE)                     AS FROM_SITE
				 , NVL(K.NEW_VALUE1, IA.TO_SITE)                       AS TO_SITE
				 , IA.YYYYMMDD
				 , IA.QTY
				 , IA.BOD_ID
				 , IA.ROUTE_ID
					 , IA.OPERATION_GROUP                             AS OPERATION_GROUP
				 , IA.BIZ_TYPE
				 , IA.PROJECT_CODE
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
				 , IA.FROM_SITE_TYPE
				 , NVL(L.NEW_VALUE1, IA.FROM_SITE_PLANT_ID)            AS FROM_SITE_PLANT_ID
				 , NVL(M.NEW_VALUE1, IA.FROM_SITE_VENDOR_ID)           AS FROM_SITE_VENDOR_ID
				 , NVL(N.NEW_VALUE1, IA.FROM_SITE_SOLDTO_CODE)         AS FROM_SITE_SOLDTO_CODE
				 , NVL(O.NEW_VALUE1, IA.FROM_SITE_SHIPTO_CODE)         AS FROM_SITE_SHIPTO_CODE
				 , NVL(P.NEW_VALUE1, IA.FROM_SITE_COMPANY_ID)          AS FROM_SITE_COMPANY_ID
				 , IA.TO_SITE_TYPE
				 , NVL(Q.NEW_VALUE1, IA.TO_SITE_PLANT_ID)              AS TO_SITE_PLANT_ID
				 , NVL(R.NEW_VALUE1, IA.TO_SITE_VENDOR_ID)             AS TO_SITE_VENDOR_ID
				 , NVL(S.NEW_VALUE1, IA.TO_SITE_SOLDTO_CODE)           AS TO_SITE_SOLDTO_CODE
				 , NVL(T.NEW_VALUE1, IA.TO_SITE_SHIPTO_CODE)           AS TO_SITE_SHIPTO_CODE
				 , NVL(U.NEW_VALUE1, IA.TO_SITE_COMPANY_ID)            AS TO_SITE_COMPANY_ID
				 , IA.BUILDING
				 , IA.REMARK
				 , IA.CUSTOMER_REQ
				 , IA.CHANGE_CODE
				 , IA.CHANGE_CODE_NAME                     AS CHANGE_CODE_NAME
				 , IA.REQUESTOR
				 , 'P'                                                 AS TRANSFER_FLAG
				 --, GETDATE()          AS TRANSFER_DATE
				 , NULL                                                AS TRANSFER_DATE
				 , IA.CREATED_BY                                       AS CREATED_BY
				 --,X.CREATION_DATE      AS CREATION_DATE
				 , SYSDATE                                             AS CREATION_DATE
				 , IA.LAST_UPDATED_BY                                  AS LAST_UPDATED_BY
				 --,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
				 , SYSDATE                                             AS LAST_UPDATE_DATE
				 , P_CHANGE_REQ_NO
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
				 , IA.TO_SITE_PLANT_ID                                 AS ERP_ATTR4 -- ERP_ATTR4-- NERP에서 원본 정보 참고용 (2025-04-23)
				 , IA.ERP_ATTR5
			  FROM (
				SELECT SA.CONFIRM_ID
				 , CASE WHEN P_CHANGE_TYPE = 'B'
				        THEN CASE WHEN SA.NEW_YN = 'Y'
				                  THEN CASE WHEN SA.YYYYMMDD_LAST > V_LAST_CONFIRM_DATE THEN SA.YYYYMMDD_LAST ELSE V_LAST_CONFIRM_DATE END
				                  ELSE V_LAST_CONFIRM_DATE
				             END
				        ELSE V_LAST_CONFIRM_DATE
				   END                                                  AS LAST_CONFIRM_DATE
				 , SA.VERSION_TYPE
				 , SA.SALES_COMPANY_ID
				 --,X.DIVISION_ID
				 , F.ATTRIBUTE3                                        AS DIVISION_ID
				 , SA.ITEM_ID
				 , SA.FROM_SITE
				 , SA.TO_SITE
				 , SA.YYYYMMDD
				 , SA.QTY
				 , SA.BOD_ID
				 , SA.ROUTE_ID
				 , SA.BIZ_TYPE                                         AS OPERATION_GROUP
				 , SA.BIZ_TYPE
				 , CASE WHEN TRIM(SA.PROJECT_CODE) IS NULL OR TRIM(SA.PROJECT_CODE) = '-' THEN 'TBD' ELSE SA.PROJECT_CODE END   AS PROJECT_CODE
				 , SA.FCST_TYPE
				 , SA.FCST_ETD_DATE
				 , SA.FCST_ETA_DATE
				 , SA.ETD_DATE
				 , SA.ETA_DATE
				 , SA.INCOTERMS
				 , SA.INCOTERMS2
				 , SA.TRANSPORT_MODE
				 , SA.D_COUNTRY
				 , SA.D_PORT_CODE
				 , SA.A_COUNTRY
				 , SA.A_PORT_CODE
				 , SA.CUSTOMER_LT
				 , SA.TO_COUNTRY
				 , SA.TO_CITY
				 -- 현재 시점의 FROM/TO SITE 정보 전송(2018.11.26)
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SITE_TYPE')              AS FROM_SITE_TYPE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'PLANT_ID')               AS FROM_SITE_PLANT_ID
				 -- 2020-08-24 11:19:51
				 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
				 -- 2020-08-24  kimbl1
				 , CASE WHEN TRIM(G.HQ_VENDOR_CODE) IS NOT NULL THEN G.HQ_VENDOR_CODE
						ELSE FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'VENDOR_ID')
				   END                                                                         AS FROM_SITE_VENDOR_ID
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SOLDTO_CODE')            AS FROM_SITE_SOLDTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SHIPTO_CODE')            AS FROM_SITE_SHIPTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'COMPANY_ID')             AS FROM_SITE_COMPANY_ID
				 , FN_GET_SSP_SITE_INFO_EXCEPTION(SA.ORIGIN_TO_DIVISION_ID, SA.FROM_SITE, SA.TO_SITE, 'SITE_TYPE')    AS TO_SITE_TYPE   -- [E20250821-001308] -- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'PLANT_ID')       AS TO_SITE_PLANT_ID
				 -- 2020-08-24 11:19:51
				 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
				 -- 2020-08-24  kimbl1
				 , CASE WHEN TRIM(H.HQ_VENDOR_CODE) IS NOT NULL THEN H.HQ_VENDOR_CODE
						ELSE FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'VENDOR_ID')
				   END                                                                         AS TO_SITE_VENDOR_ID
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'SOLDTO_CODE')    AS TO_SITE_SOLDTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'SHIPTO_CODE')    AS TO_SITE_SHIPTO_CODE
				 , FN_GET_SSP_SITE_INFO_EXCEPTION(SA.ORIGIN_TO_DIVISION_ID, SA.FROM_SITE, SA.TO_SITE, 'COMPANY_ID')   AS TO_SITE_COMPANY_ID   -- [E20250821-001308] -- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
				 -- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
				 , SA.BUILDING
				 , SA.REMARK
				 , SA.CUSTOMER_REQ
				 , SA.CHANGE_CODE
				 , CASE WHEN SA.CHANGE_CODE = 'C00' THEN 'Shipment Plan Adjustment' ELSE SA.CHANGE_CODE_NAME END   AS CHANGE_CODE_NAME
				 , SA.REQUESTOR
				 --, GETDATE()          AS TRANSFER_DATE
				 , SA.CREATED_BY                                       AS CREATED_BY
				 --,X.CREATION_DATE      AS CREATION_DATE
				 , SA.LAST_UPDATED_BY                                  AS LAST_UPDATED_BY
				 --,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
				/*----------------------------------------------------------------------------------------
					2020.06.30 : KBK
					I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
				------------------------------------------------------------------------------------------*/
				 , SA.PACKAGE_TYPE
				 , SA.FACTORY_ID
				 , SA.PACKAGE_QTY
				 , SA.DOM_EXP
				 , SA.ERP_ATTR1
				 , SA.ERP_ATTR2
				 , SA.ERP_ATTR3
				 , SA.ERP_ATTR4
				 , SA.ERP_ATTR5
				  FROM (
					SELECT   -- OLD
					   C.CONFIRM_ID
					 , 'B'                                                 AS VERSION_TYPE
					 , NVL(D.ATTRIBUTE2, E.ATTRIBUTE2)                    AS SALES_COMPANY_ID
					 --,D.DIVISION_ID
					 , C.DIVISION_ID   AS DIVISION_ID
					 , C.ITEM_ID
					 , C.FROM_SITE
					 , C.TO_SITE
					 , C.YYYYMMDD                                        AS YYYYMMDD
					 --,(SELECT MAX(X.NEW_YYYYMMDD) FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE X WHERE X.CHANGE_REQ_NO = @p_change_req_no AND ISNULL(X.VALID_YN , 'N')= 'Y' ) AS YYYYMMDD_LAST
					 , CAST(NULL AS VARCHAR2(8 CHAR))                      AS YYYYMMDD_LAST
					 , NVL(C.QTY,0)                                      AS QTY
					 , C.BOD_ID                                          AS BOD_ID
					 , C.ROUTE_ID                                        AS ROUTE_ID
					 , NULL                                               AS OPERATION_GROUP
					 , C.BIZ_TYPE
					 , C.PROJECT_CODE
					 , C.FCST_TYPE
					 , C.ETD_DATE                                        AS FCST_ETD_DATE
					 , C.ETA_DATE                                        AS FCST_ETA_DATE
					 , C.ETD_DATE                                        AS ETD_DATE
					 , C.ETA_DATE                                        AS ETA_DATE
					 --,CASE WHEN  [dbo].[FN_GET_SSP_VMI_YN] (D.DIVISION_ID ,D.TO_SITE) = 'Y' THEN
					 --          ISNULL([dbo].[FN_GET_SSP_MKT_FCST_INCOTERMS](D.DIVISION_ID, D.FROM_SITE, D.TO_SITE, D.ITEM_ID, D.PROJECT_CODE, D.FCST_TYPE, D.NEW_YYYYMMDD), D.NEW_INCOTERMS )
					 -- ELSE D.NEW_INCOTERMS
					 -- END						  AS INCOTERMS
					 , CASE WHEN FN_GET_SSP_VMI_YN(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END, C.TO_SITE) = 'Y'
							THEN NVL(FN_GET_SSP_MKT_FCST_INCOTERMS(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END, C.FROM_SITE, C.TO_SITE, C.ITEM_ID, C.PROJECT_CODE, C.FCST_TYPE, C.YYYYMMDD), C.INCOTERMS)
							ELSE C.INCOTERMS
					   END                                                AS INCOTERMS
					 , NULL                                               AS INCOTERMS2
					 , C.TRANSPORT_MODE                                  AS TRANSPORT_MODE
					 , C.D_COUNTRY                                       AS D_COUNTRY
					 , C.D_PORT_CODE                                     AS D_PORT_CODE
					 , C.A_COUNTRY                                       AS A_COUNTRY
					 , C.A_PORT_CODE                                     AS A_PORT_CODE
					 , C.CUSTOMER_LT                                     AS CUSTOMER_LT
					 , C.TO_COUNTRY                                      AS TO_COUNTRY
					 , C.TO_CITY                                         AS TO_CITY
					 , C.FROM_SITE_TYPE
					 , C.FROM_SITE_PLANT_ID
					 , C.FROM_SITE_VENDOR_ID
					 , C.FROM_SITE_SOLDTO_CODE
					 , C.FROM_SITE_SHIPTO_CODE
					 , C.FROM_SITE_COMPANY_ID
					 , C.TO_SITE_TYPE
					 , C.TO_SITE_PLANT_ID
					 , C.TO_SITE_VENDOR_ID
					 , C.TO_SITE_SOLDTO_CODE
					 , C.TO_SITE_SHIPTO_CODE
					 , C.TO_SITE_COMPANY_ID
					 -- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
					 , C.REMARKS2                                         AS BUILDING
					 , C.REMARKS                                          AS REMARK
					 , C.REMARKS3                                         AS CUSTOMER_REQ
					 , CASE WHEN A.CHANGE_REASON_CODE = 'Select' THEN NULL ELSE A.CHANGE_REASON_CODE END   AS CHANGE_CODE
					 , B.SEGMENT3                                         AS CHANGE_CODE_NAME
					 , NVL(C.REQUESTOR, A.REQUEST_USER)                   AS REQUESTOR
					 , C.CREATED_BY
					 , C.CREATION_DATE
					 , C.LAST_UPDATED_BY
					 , C.LAST_UPDATE_DATE
					 , C.ORIGIN_TO_DIVISION_ID
					 , C.NEW_YN
					/*----------------------------------------------------------------------------------------
						2020.06.30 : KBK
						I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
					------------------------------------------------------------------------------------------*/
					 , C.PACKAGE_TYPE
					 , C.FACTORY_ID
					 , C.PACKAGE_QTY
					 , C.DOM_EXP
					 , C.ERP_ATTR1
					 , C.ERP_ATTR2
					 , C.ERP_ATTR3
					 , C.ERP_ATTR4
					 , C.ERP_ATTR5
					  FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ A
						 , SCM_ADM_LOOKUP_MASTER_DETAIL B
						 , SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE C
						 , SCM_ADM_LOOKUP_MASTER_DETAIL D   -- SALES_COMPANY_ID 추출용
						 , SCM_ADM_LOOKUP_MASTER_DETAIL E
					 WHERE A.CHANGE_REQ_NO = C.CHANGE_REQ_NO
					   AND B.LOOKUP_TYPE(+) = 'CHANGE_REASON_CODE'
					   AND B.SEGMENT1(+) = A.CHANGE_REASON_CODE
					   AND D.LOOKUP_TYPE(+) = 'ELECTRODE_SHIP_FROM_TO'
					   AND D.VALID_YN(+) = 'Y'
					   AND D.SEGMENT2(+) = C.ORIGIN_FROM_DIVISION_ID
					   AND D.SEGMENT3(+) = C.FROM_SITE
					   AND D.SEGMENT5(+) = C.ORIGIN_TO_DIVISION_ID
					   AND D.ATTRIBUTE1(+) = C.TO_SITE
					   AND E.LOOKUP_TYPE(+) = 'CELL_SHIP_FROM_TO'
					   AND E.VALID_YN(+) = 'Y'
					   AND E.SEGMENT1(+) = C.FROM_SITE_COMPANY_ID
					   AND E.SEGMENT3(+) = C.FROM_SITE
					   AND E.SEGMENT4(+) = C.TO_SITE_COMPANY_ID
					   AND E.SEGMENT5(+) = C.TO_SITE
					   AND A.CHANGE_REQ_NO = P_CHANGE_REQ_NO
					   AND C.CONFIRM_ID = P_CONFIRM_ID
				   --AND   D.CONFIRM_ID    = @P_confirm_id
				   AND C.NEW_YN = 'N'
				   AND NVL(C.VALID_YN , 'N')= 'Y'
					   ) SA
					 , SCM_MST_DIVISION F
					 -- 2020-08-24 11:19:51
					 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
					 -- 2020-08-24  kimbl1
					 , SCM_MST_SITE G
					 , SCM_MST_SITE H
				 WHERE SA.DIVISION_ID = F.DIVISION_ID
				   AND SA.DIVISION_ID = G.DIVISION_ID(+)
				   AND SA.FROM_SITE = G.SCM_SITE_ID(+)
				   AND G.VALID_YN(+) = 'Y'
				   AND SA.DIVISION_ID = H.DIVISION_ID(+)
				   AND SA.TO_SITE = H.SCM_SITE_ID(+)
				   AND H.VALID_YN(+) = 'Y'
				   ) IA
				 , NERP_CONV_MASTER I
				 , NERP_CONV_MASTER J
				 , NERP_CONV_MASTER K
				 , NERP_CONV_MASTER L
				 , NERP_CONV_MASTER M
				 , NERP_CONV_MASTER N
				 , NERP_CONV_MASTER O
				 , NERP_CONV_MASTER P
				 , NERP_CONV_MASTER Q
				 , NERP_CONV_MASTER R
				 , NERP_CONV_MASTER S
				 , NERP_CONV_MASTER T
				 , NERP_CONV_MASTER U
			 WHERE IA.SALES_COMPANY_ID = I.OLD_VALUE1(+)
			   AND I.CODETYPE(+) = 'COMPANY_ID'
			   AND IA.FROM_SITE = J.OLD_VALUE1(+)
			   AND J.CODETYPE(+) = 'SCP_SITE_ID'
			   AND IA.TO_SITE = K.OLD_VALUE1(+)
			   AND K.CODETYPE(+) = 'SCP_SITE_ID'
			   AND IA.FROM_SITE_PLANT_ID = L.OLD_VALUE1(+)
			   AND L.CODETYPE(+) = 'PLANT_ID'
			   AND IA.FROM_SITE_VENDOR_ID = M.OLD_VALUE1(+)
			   AND M.CODETYPE(+) = 'VENDOR_ID'
			   AND IA.FROM_SITE_SOLDTO_CODE = N.OLD_VALUE1(+)
			   AND N.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.FROM_SITE_SHIPTO_CODE = O.OLD_VALUE1(+)
			   AND O.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.FROM_SITE_COMPANY_ID = P.OLD_VALUE1(+)
			   AND P.CODETYPE(+) = 'COMPANY_ID'
			   AND IA.TO_SITE_PLANT_ID = Q.OLD_VALUE1(+)
			   AND Q.CODETYPE(+) = 'PLANT_ID'
			   AND IA.TO_SITE_VENDOR_ID = R.OLD_VALUE1(+)
			   AND R.CODETYPE(+) = 'VENDOR_ID'
			   AND IA.TO_SITE_SOLDTO_CODE = S.OLD_VALUE1(+)
			   AND S.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.TO_SITE_SHIPTO_CODE = T.OLD_VALUE1(+)
			   AND T.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.TO_SITE_COMPANY_ID = U.OLD_VALUE1(+)
			   AND U.CODETYPE(+) = 'COMPANY_ID';

		-- D: 변경 Reject
		ELSIF P_CHANGE_TYPE = 'D' THEN   -- ATTRIBUTE1 = 'Y'인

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
				-- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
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
				,ATTRIBUTE1 -- CHANGE_REQ_NO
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
			SELECT V_INFSEQNO                                      AS IFSEQNO
				 , IA.CONFIRM_ID
				 , P_CHANGE_TYPE                                 AS SHIPMENT_STATUS
				 , V_LAST_CONFIRM_DATE                        AS LAST_CONFIRM_DATE
				 , IA.VERSION_TYPE
				 , NVL(I.NEW_VALUE1, IA.SALES_COMPANY_ID)              AS SALES_COMPANY_ID
				 , IA.DIVISION_ID
				 , IA.ITEM_ID
				 , NVL(J.NEW_VALUE1, IA.FROM_SITE)                     AS FROM_SITE
				 , NVL(K.NEW_VALUE1, IA.TO_SITE)                       AS TO_SITE
				 , IA.YYYYMMDD
				 , IA.QTY
				 , IA.BOD_ID
				 , IA.ROUTE_ID
				 , IA.OPERATION_GROUP                             AS OPERATION_GROUP
				 , IA.BIZ_TYPE
				 , IA.PROJECT_CODE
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
				 , IA.FROM_SITE_TYPE
				 , NVL(L.NEW_VALUE1, IA.FROM_SITE_PLANT_ID)            AS FROM_SITE_PLANT_ID
				 , NVL(M.NEW_VALUE1, IA.FROM_SITE_VENDOR_ID)           AS FROM_SITE_VENDOR_ID
				 , NVL(N.NEW_VALUE1, IA.FROM_SITE_SOLDTO_CODE)         AS FROM_SITE_SOLDTO_CODE
				 , NVL(O.NEW_VALUE1, IA.FROM_SITE_SHIPTO_CODE)         AS FROM_SITE_SHIPTO_CODE
				 , NVL(P.NEW_VALUE1, IA.FROM_SITE_COMPANY_ID)          AS FROM_SITE_COMPANY_ID
				 , IA.TO_SITE_TYPE
				 , NVL(Q.NEW_VALUE1, IA.TO_SITE_PLANT_ID)              AS TO_SITE_PLANT_ID
				 , NVL(R.NEW_VALUE1, IA.TO_SITE_VENDOR_ID)             AS TO_SITE_VENDOR_ID
				 , NVL(S.NEW_VALUE1, IA.TO_SITE_SOLDTO_CODE)           AS TO_SITE_SOLDTO_CODE
				 , NVL(T.NEW_VALUE1, IA.TO_SITE_SHIPTO_CODE)           AS TO_SITE_SHIPTO_CODE
				 , NVL(U.NEW_VALUE1, IA.TO_SITE_COMPANY_ID)            AS TO_SITE_COMPANY_ID
				 , IA.BUILDING
				 , IA.REMARK
				 , IA.CUSTOMER_REQ
				 , IA.CHANGE_CODE
				 , CASE WHEN IA.CHANGE_CODE = 'C00' THEN 'Shipment Plan Adjustment' ELSE IA.CHANGE_CODE_NAME END                     AS CHANGE_CODE_NAME
				 , IA.REQUESTOR
				 , 'P'                                                 AS TRANSFER_FLAG
				 --, GETDATE()          AS TRANSFER_DATE
				 , NULL                                                AS TRANSFER_DATE
				 , IA.CREATED_BY                                       AS CREATED_BY
				 --,X.CREATION_DATE      AS CREATION_DATE
				 , SYSDATE                                             AS CREATION_DATE
				 , IA.LAST_UPDATED_BY                                  AS LAST_UPDATED_BY
				 --,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
				 , SYSDATE                                             AS LAST_UPDATE_DATE
				 , P_CHANGE_REQ_NO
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
				 , IA.TO_SITE_PLANT_ID                                 AS ERP_ATTR4 -- ERP_ATTR4-- NERP에서 원본 정보 참고용 (2025-04-23)
				 , IA.ERP_ATTR5
			  FROM (
				SELECT SA.CONFIRM_ID
				 , SA.VERSION_TYPE
				 , SA.SALES_COMPANY_ID
				 --,X.DIVISION_ID
				 , F.ATTRIBUTE3                                        AS DIVISION_ID
				 , SA.ITEM_ID
				 , SA.FROM_SITE
				 , SA.TO_SITE
				 , SA.YYYYMMDD
				 , SA.QTY
				 , SA.BOD_ID
				 , SA.ROUTE_ID
				 , SA.BIZ_TYPE                                         AS OPERATION_GROUP
				 , SA.BIZ_TYPE
				 , CASE WHEN TRIM(SA.PROJECT_CODE) IS NULL OR TRIM(SA.PROJECT_CODE) = '-' THEN 'TBD' ELSE SA.PROJECT_CODE END   AS PROJECT_CODE
				 , SA.FCST_TYPE
				 , SA.FCST_ETD_DATE
				 , SA.FCST_ETA_DATE
				 , SA.ETD_DATE
				 , SA.ETA_DATE
				 , SA.INCOTERMS
				 , SA.INCOTERMS2
				 , SA.TRANSPORT_MODE
				 , SA.D_COUNTRY
				 , SA.D_PORT_CODE
				 , SA.A_COUNTRY
				 , SA.A_PORT_CODE
				 , SA.CUSTOMER_LT
				 , SA.TO_COUNTRY
				 , SA.TO_CITY
				 -- 현재 시점의 FROM/TO SITE 정보 전송(2018.11.26)
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SITE_TYPE')              AS FROM_SITE_TYPE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'PLANT_ID')               AS FROM_SITE_PLANT_ID
				 -- 2020-08-24 11:19:51
				 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
				 -- 2020-08-24  kimbl1
				 , CASE WHEN TRIM(G.HQ_VENDOR_CODE) IS NOT NULL THEN G.HQ_VENDOR_CODE
						ELSE FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'VENDOR_ID')
				   END                                                                         AS FROM_SITE_VENDOR_ID
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SOLDTO_CODE')            AS FROM_SITE_SOLDTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'SHIPTO_CODE')            AS FROM_SITE_SHIPTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.DIVISION_ID, SA.FROM_SITE, 'COMPANY_ID')             AS FROM_SITE_COMPANY_ID
				 , FN_GET_SSP_SITE_INFO_EXCEPTION(SA.ORIGIN_TO_DIVISION_ID, SA.FROM_SITE, SA.TO_SITE, 'SITE_TYPE')    AS TO_SITE_TYPE   -- [E20250821-001308] -- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'PLANT_ID')       AS TO_SITE_PLANT_ID
				 -- 2020-08-24 11:19:51
				 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
				 -- 2020-08-24  kimbl1
				 , CASE WHEN TRIM(H.HQ_VENDOR_CODE) IS NOT NULL THEN H.HQ_VENDOR_CODE
						ELSE FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'VENDOR_ID')
				   END                                                                         AS TO_SITE_VENDOR_ID
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'SOLDTO_CODE')    AS TO_SITE_SOLDTO_CODE
				 , FN_GET_SSP_SITE_INFO(SA.ORIGIN_TO_DIVISION_ID, SA.TO_SITE, 'SHIPTO_CODE')    AS TO_SITE_SHIPTO_CODE
				 , FN_GET_SSP_SITE_INFO_EXCEPTION(SA.ORIGIN_TO_DIVISION_ID, SA.FROM_SITE, SA.TO_SITE, 'COMPANY_ID')   AS TO_SITE_COMPANY_ID   -- [E20250821-001308] -- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용
				 -- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
				 , SA.BUILDING
				 , SA.REMARK
				 , SA.CUSTOMER_REQ
				 , SA.CHANGE_CODE
				 , CASE WHEN SA.CHANGE_CODE = 'C00' THEN 'Shipment Plan Adjustment' ELSE SA.CHANGE_CODE_NAME END   AS CHANGE_CODE_NAME
				 , SA.REQUESTOR
				 --, GETDATE()          AS TRANSFER_DATE
				 , SA.CREATED_BY                                       AS CREATED_BY
				 --,X.CREATION_DATE      AS CREATION_DATE
				 , SA.LAST_UPDATED_BY                                  AS LAST_UPDATED_BY
				 --,X.LAST_UPDATE_DATE   AS LAST_UPDATE_DATE
				/*----------------------------------------------------------------------------------------
					2020.06.30 : KBK
					I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
				------------------------------------------------------------------------------------------*/
				 , SA.PACKAGE_TYPE
				 , SA.FACTORY_ID
				 , SA.PACKAGE_QTY
				 , SA.DOM_EXP
				 , SA.ERP_ATTR1
				 , SA.ERP_ATTR2
				 , SA.ERP_ATTR3
				 , SA.ERP_ATTR4
				 , SA.ERP_ATTR5
				  FROM (
					SELECT   -- OLD
					   C.CONFIRM_ID
					 , 'B'                                                 AS VERSION_TYPE
					 , NVL(D.ATTRIBUTE2, E.ATTRIBUTE2)                    AS SALES_COMPANY_ID
					 --,D.DIVISION_ID
					 , CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END   AS DIVISION_ID
					 , C.ITEM_ID
					 , C.FROM_SITE
					 , C.TO_SITE
					 , C.YYYYMMDD                                        AS YYYYMMDD
					 , NVL(C.QTY,0)                                      AS QTY
					 , C.BOD_ID                                          AS BOD_ID
					 , C.ROUTE_ID                                        AS ROUTE_ID
					 , NULL                                               AS OPERATION_GROUP
					 , C.BIZ_TYPE
					 , C.PROJECT_CODE
					 , C.FCST_TYPE
					 , C.ETD_DATE                                        AS FCST_ETD_DATE
					 , C.ETA_DATE                                        AS FCST_ETA_DATE
					 , C.ETD_DATE                                        AS ETD_DATE
					 , C.ETA_DATE                                        AS ETA_DATE
					 --,CASE WHEN  [dbo].[FN_GET_SSP_VMI_YN] (D.DIVISION_ID ,D.TO_SITE) = 'Y' THEN
					 --          ISNULL([dbo].[FN_GET_SSP_MKT_FCST_INCOTERMS](D.DIVISION_ID, D.FROM_SITE, D.TO_SITE, D.ITEM_ID, D.PROJECT_CODE, D.FCST_TYPE, D.NEW_YYYYMMDD), D.NEW_INCOTERMS )
					 -- ELSE D.NEW_INCOTERMS
					 -- END						  AS INCOTERMS
					 , CASE WHEN FN_GET_SSP_VMI_YN(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END, C.TO_SITE) = 'Y'
							THEN NVL(FN_GET_SSP_MKT_FCST_INCOTERMS(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END, C.FROM_SITE, C.TO_SITE, C.ITEM_ID, C.PROJECT_CODE, C.FCST_TYPE, C.YYYYMMDD), C.INCOTERMS)
							ELSE C.INCOTERMS
					   END                                                AS INCOTERMS
					 , NULL                                               AS INCOTERMS2
					 , C.TRANSPORT_MODE                                  AS TRANSPORT_MODE
					 , C.D_COUNTRY                                       AS D_COUNTRY
					 , C.D_PORT_CODE                                     AS D_PORT_CODE
					 , C.A_COUNTRY                                       AS A_COUNTRY
					 , C.A_PORT_CODE                                     AS A_PORT_CODE
					 , C.CUSTOMER_LT                                     AS CUSTOMER_LT
					 , C.TO_COUNTRY                                      AS TO_COUNTRY
					 , C.TO_CITY                                         AS TO_CITY
					 , C.FROM_SITE_TYPE
					 , C.FROM_SITE_PLANT_ID
					 , C.FROM_SITE_VENDOR_ID
					 , C.FROM_SITE_SOLDTO_CODE
					 , C.FROM_SITE_SHIPTO_CODE
					 , C.FROM_SITE_COMPANY_ID
					 , C.TO_SITE_TYPE
					 , C.TO_SITE_PLANT_ID
					 , C.TO_SITE_VENDOR_ID
					 , C.TO_SITE_SOLDTO_CODE
					 , C.TO_SITE_SHIPTO_CODE
					 , C.TO_SITE_COMPANY_ID
					 -- ERP I/F 추가(BUILDING, REMARK, CUSTOMER_REQ, CHANGE_CODE, CHANGE_CODE_NAME, REQUESTOR )
					 , C.REMARKS2                                         AS BUILDING
					 , C.REMARKS                                          AS REMARK
					 , C.REMARKS3                                         AS CUSTOMER_REQ
					 , CASE WHEN A.CHANGE_REASON_CODE = 'Select' THEN NULL ELSE A.CHANGE_REASON_CODE END   AS CHANGE_CODE
					 , B.SEGMENT3                                         AS CHANGE_CODE_NAME
					 , NVL(C.REQUESTOR, A.REQUEST_USER)                   AS REQUESTOR
					 , C.CREATED_BY
					 , C.CREATION_DATE
					 , C.LAST_UPDATED_BY
					 , C.LAST_UPDATE_DATE
					 , C.ORIGIN_TO_DIVISION_ID
					/*----------------------------------------------------------------------------------------
						2020.06.30 : KBK
						I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
					------------------------------------------------------------------------------------------*/
					 , C.PACKAGE_TYPE
					 , C.FACTORY_ID
					 , C.PACKAGE_QTY
					 , C.DOM_EXP
					 , C.ERP_ATTR1
					 , C.ERP_ATTR2
					 , C.ERP_ATTR3
					 , C.ERP_ATTR4
					 , C.ERP_ATTR5
					  FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ A
						 , SCM_ADM_LOOKUP_MASTER_DETAIL B
						 , SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE C
						 , SCM_ADM_LOOKUP_MASTER_DETAIL D   -- SALES_COMPANY_ID 추출용
						 , SCM_ADM_LOOKUP_MASTER_DETAIL E
					 WHERE A.CHANGE_REQ_NO = C.CHANGE_REQ_NO
					   AND B.LOOKUP_TYPE(+) = 'CHANGE_REASON_CODE'
					   AND B.SEGMENT1(+) = A.CHANGE_REASON_CODE
					   AND D.LOOKUP_TYPE(+) = 'ELECTRODE_SHIP_FROM_TO'
					   AND D.VALID_YN(+) = 'Y'
					   AND D.SEGMENT2(+) = C.ORIGIN_FROM_DIVISION_ID
					   AND D.SEGMENT3(+) = C.FROM_SITE
					   AND D.SEGMENT5(+) = C.ORIGIN_TO_DIVISION_ID
					   AND D.ATTRIBUTE1(+) = C.TO_SITE
					   AND E.LOOKUP_TYPE(+) = 'CELL_SHIP_FROM_TO'
					   AND E.VALID_YN(+) = 'Y'
					   AND E.SEGMENT1(+) = C.FROM_SITE_COMPANY_ID
					   AND E.SEGMENT3(+) = C.FROM_SITE
					   AND E.SEGMENT4(+) = C.TO_SITE_COMPANY_ID
					   AND E.SEGMENT5(+) = C.TO_SITE
					   AND A.CHANGE_REQ_NO = P_CHANGE_REQ_NO
				   AND C.NEW_YN = 'N'
				   AND NVL(C.ATTRIBUTE1,'N') = 'Y'
					   ) SA
					 , SCM_MST_DIVISION F
					 -- 2020-08-24 11:19:51
					 -- [요청] 사급 Cell 출하 관련 Packer Master 생성 및 ERP Data 수정 요청
					 -- 2020-08-24  kimbl1
					 , SCM_MST_SITE G
					 , SCM_MST_SITE H
				 WHERE SA.DIVISION_ID = F.DIVISION_ID
				   AND SA.DIVISION_ID = G.DIVISION_ID(+)
				   AND SA.FROM_SITE = G.SCM_SITE_ID(+)
				   AND G.VALID_YN(+) = 'Y'
				   AND SA.DIVISION_ID = H.DIVISION_ID(+)
				   AND SA.TO_SITE = H.SCM_SITE_ID(+)
				   AND H.VALID_YN(+) = 'Y'
				   ) IA
				 , NERP_CONV_MASTER I
				 , NERP_CONV_MASTER J
				 , NERP_CONV_MASTER K
				 , NERP_CONV_MASTER L
				 , NERP_CONV_MASTER M
				 , NERP_CONV_MASTER N
				 , NERP_CONV_MASTER O
				 , NERP_CONV_MASTER P
				 , NERP_CONV_MASTER Q
				 , NERP_CONV_MASTER R
				 , NERP_CONV_MASTER S
				 , NERP_CONV_MASTER T
				 , NERP_CONV_MASTER U
			 WHERE IA.SALES_COMPANY_ID = I.OLD_VALUE1(+)
			   AND I.CODETYPE(+) = 'COMPANY_ID'
			   AND IA.FROM_SITE = J.OLD_VALUE1(+)
			   AND J.CODETYPE(+) = 'SCP_SITE_ID'
			   AND IA.TO_SITE = K.OLD_VALUE1(+)
			   AND K.CODETYPE(+) = 'SCP_SITE_ID'
			   AND IA.FROM_SITE_PLANT_ID = L.OLD_VALUE1(+)
			   AND L.CODETYPE(+) = 'PLANT_ID'
			   AND IA.FROM_SITE_VENDOR_ID = M.OLD_VALUE1(+)
			   AND M.CODETYPE(+) = 'VENDOR_ID'
			   AND IA.FROM_SITE_SOLDTO_CODE = N.OLD_VALUE1(+)
			   AND N.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.FROM_SITE_SHIPTO_CODE = O.OLD_VALUE1(+)
			   AND O.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.FROM_SITE_COMPANY_ID = P.OLD_VALUE1(+)
			   AND P.CODETYPE(+) = 'COMPANY_ID'
			   AND IA.TO_SITE_PLANT_ID = Q.OLD_VALUE1(+)
			   AND Q.CODETYPE(+) = 'PLANT_ID'
			   AND IA.TO_SITE_VENDOR_ID = R.OLD_VALUE1(+)
			   AND R.CODETYPE(+) = 'VENDOR_ID'
			   AND IA.TO_SITE_SOLDTO_CODE = S.OLD_VALUE1(+)
			   AND S.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.TO_SITE_SHIPTO_CODE = T.OLD_VALUE1(+)
			   AND T.CODETYPE(+) = 'END_CUSTOMER_ID'
			   AND IA.TO_SITE_COMPANY_ID = U.OLD_VALUE1(+)
			   AND U.CODETYPE(+) = 'COMPANY_ID';

			   UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
				  SET ATTRIBUTE1 = 'N'
					, LAST_UPDATED_BY = V_BATCH_USER
					, LAST_UPDATE_DATE = SYSDATE
				WHERE CHANGE_REQ_NO = P_CHANGE_REQ_NO
				  AND NVL(ATTRIBUTE1,'N') = 'Y';

		END IF;

        -- 실행 Logic END --

        -- 종료 LOG
        V_LOG_TYPE := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_CONFIRM INSERT LOGIC';
        D_EVENT_DATE := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        COMMIT;

EXCEPTION
    WHEN OTHERS THEN

        ROLLBACK TO TX_SH;

        -- ERROR LOG
        V_LOG_TYPE := 'ERROR';
        V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
        V_DESCRIPTION := 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);
        D_EVENT_DATE := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

END PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW;