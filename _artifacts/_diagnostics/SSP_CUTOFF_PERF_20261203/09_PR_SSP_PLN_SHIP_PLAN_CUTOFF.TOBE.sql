PROCEDURE PR_SSP_PLN_SHIP_PLAN_CUTOFF
/*
 * Program ID   : PR_SSP_PLN_SHIP_PLAN_CUTOFF
 * Description  : 법인별 출하계획 생성을 위한 재고 CUTOFF 및 과거이력 저장
 * OutTable     :
 * Execute      : batch job JOB.PR_SSP_PLN_SHIP_PLAN_CUTOFF 에서 호출 
 * AS-IS        : LGCE_SCMPROD.dbo.PR_SSP_PLN_SHIP_PLAN_CUTOFF  (원본 Job: JOB.PR_SSP_PLN_SHIP_PLAN_81_82 / Step 1)
 * Job          : Oracle Job 등록 없음 (RealTime 할당 2026-10-23 협의 : SP 변환만. 원본 주기 매일 05:07~23:59:59 10분마다)
 * Parameters   : 없음
 * Source Tables: SSP_MST_SHIP_PLAN_SCHEDULE, SCM_DNM_STOCK_V, SCM_ADM_LOOKUP_MASTER_DETAIL(IF_STOCK_CHECK, COMPANY_DESC),
 *                SSP_DNM_OWMS_STOCK, SCM_MST_SITE, SCM_CODE_LOOKUP_VALUE(FN_LIST_LOOKUP_VALUE)
 * Target Tables: SSP_MST_SHIP_PLAN_SCHEDULE (진행 플래그 UPDATE), SSP_ANL_OWMS_STOCK_C2 (법인·CUTOFF·계획시작일 없을 때만 DELETE 후 INSERT)
 *                + 하위 SP : PR_SSP_ANL_SHIP_PLAN_CUTOFF(_FP_AUTO), PR_SSP_ANL_SHIP_CONFIRM_BATCH_N(_FP_AUTO),
 *                  PR_SSP_MAIL_SEND_BATCH_N, PR_SSP_MAIL_SEND_SHIP_REQ_DELETE, PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82
 * Logic        :
 *   1. 오늘이 계획시작일이고 CURRENT_PLAN_DATE_YN = 'N' 인 법인마다 (CUTOFF_DATE = 계획시작일 - 1)
 *   2. ERP 재고(SCM_DNM_STOCK_V) 있고 I/F 재고 점검(IF_STOCK_CHECK) 전부 통과한 법인만 진행
 *   3. ERP 컷오프 플래그 -> OWMS 재고 CUTOFF(SSP_ANL_OWMS_STOCK_C2) -> 계획 CUTOFF 2종 -> 확정 2종 -> 메일 2종 -> 플래그 갱신 -> 82 Pack I/F
 *   4. 하위 SP 가 오류 메시지를 돌려주면 즉시 중단 : 전체 ROLLBACK, ERROR 로그, SMS(57)
 *   5. 정상이면 전체 COMMIT (법인 루프 전체 단일 트랜잭션) 후 TXN / END 로그
 * Conversion   : BEGIN TRAN/COMMIT TRAN -> 끝 COMMIT / 예외 ROLLBACK, 커서 OPEN/FETCH -> 커서 FOR,
 *                EXEC @ret = SP ...; IF @ret = -1 THROW -> OUT 메시지 IS NOT NULL 이면 RAISE_APPLICATION_ERROR(-20001),
 *                SELECT @v = col(0행 유지) -> FOR 루프 대입, DATE 컬럼 문자 비교 -> TO_DATE, CONVERT(..,121) -> TO_CHAR FF3,
 *                CATCH 끝 RETURN -1 -> RAISE_APPLICATION_ERROR (LG 관례, 04_BUILD노트 결정 대기)
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.08.29   juhlee         Initial Release [PJ20189106} 전지.GSCM 고도화 이행 PROJECT
 * 2020.05.06   juhlee	       OWMS Cutoff재고에 Warranty plant(A002) 적용 [PJ20199555]   공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선 
 * 2020.06.08   KIMYONGHO      [C20200601-000370] oWMS - SSP 재고 I/F 주기 수정 요청
 * 2020.06.08   KIMYONGHO      [C20200601-000370] oWMS - SSP 재고 I/F 주기 수정 요청 
 * 2020.07.13    juhlee        [PJ20199555]  공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
                               -법인간 거래 메일링 제외(신규 메일링으로 대체, 신규: PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO<--별도 호출됨)
 * 2020.10.05   KIM BOK KI     SSP 출하 계획 FP I/F 로직 변경에 따른 호출 구문 주석 처리
 * 2021.01.19   KIM BOK KI     MES & OWMS 재고 정보 체크로직 추가 (I/F 재고 정보미 존재 시 수행하지 않음)
 * 2024.10.01   KHJ            NERP_SSP
 * 2024.11.18   jilee          CutOff후 PSCM 전송 프로시저 실행
 * 2026.07.13	강주용		   [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경
 * 2026.10.26   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 2026.12.03   ZIONEX       속도 개선 : ERP 재고 확인(SCM_DNM_STOCK_V) ORG_CUTOFF_DATE 조건 + 1건 확인
 */
IS

    /* LOG 용 변수 설정 */
    V_BATCH_USER            VARCHAR2(150 CHAR)  := 'ssp_batch';

    V_PROGRAM_NAME          VARCHAR2(150 CHAR)  := 'PR_SSP_PLN_SHIP_PLAN_CUTOFF';
    V_LOG_TYPE              VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT             NUMBER              := 0;
    V_LOG_MESSAGE           VARCHAR2(4000 CHAR);   /* 원본 NVARCHAR(1000). 하위 SP OUT 메시지 수신용으로 여유 확보, 대입 시 SUBSTR 1000 */
    V_DESCRIPTION           VARCHAR2(500 CHAR);    /* ▶ 상세설명 */
    V_TABLE_ID              VARCHAR2(150 CHAR)  := 'PR_SSP_PLN_SHIP_PLAN_CUTOFF';   /* ▶ 테이블 필수 */
    D_EVENT_DATE            DATE;

    /* 임시 실행시간 확인용 */
    D_START_TIME            DATE;
    V_EXEC_TIME             VARCHAR2(10 CHAR)   := '';   /* '[00:00]' */
    N_EXEC_SEC              NUMBER;
    V_EXEC_MM               VARCHAR2(40 CHAR);
    V_EXEC_SS               VARCHAR2(40 CHAR);
    V_SMS_DESC              VARCHAR2(4000 CHAR);

    V_DIVISION_ID           VARCHAR2(30 CHAR)   := '';
    N_ERP_STOCK_CNT         NUMBER              := 0;
    N_OWMS_STOCK_CNT        NUMBER              := 0;
    N_OWMS_ORG_STOCK_CNT    NUMBER              := 0;
    N_STOCK_CNT             NUMBER              := 0;

    V_COMPANY_DESC          VARCHAR2(50 CHAR)   := '';
    V_T_COMPANY_ID          VARCHAR2(50 CHAR)   := '';

    /* CURSOR 변수 (원본 @company_id 등 : CATCH 의 SMS 문구에서 마지막 FETCH 값 사용) */
    V_COMPANY_ID            VARCHAR2(30 CHAR);
    V_PLAN_START_YYYYMMDD   VARCHAR2(30 CHAR);
    V_CUTOFF_DATE           VARCHAR2(30 CHAR);

    N_IDX                   NUMBER              := 0;

    /* PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82 OUT 인자 수신용 (원본은 '' 리터럴 전달, 결과 미사용) */
    V_XIF_ERRFLAG           VARCHAR2(4000 CHAR);
    V_XIF_ERRDESC           VARCHAR2(4000 CHAR);

BEGIN

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_REQ INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER );

    /* 임시 실행시간 확인용 */
    D_START_TIME := SYSDATE;

    BEGIN

        /* 원본 BEGIN TRAN TX_SH : Oracle 은 첫 DML 에서 트랜잭션 시작, 끝에서 COMMIT / 예외 시 ROLLBACK */

        /* CURSOR 선언 (원본 CUR_PLAN_S OPEN/FETCH/WHILE -> 커서 FOR 루프) */
        FOR CUR_PLAN_S IN (
            SELECT COMPANY_ID
                 , PLAN_START_YYYYMMDD                                                             AS PLAN_START_YYYYMMDD
                 , TO_CHAR(TO_DATE(PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD')               AS CUTOFF_DATE
                 , ERP_STOCK_CUTOFF_YN
                 , OWMS_STOCK_CUTOFF_YN
                 , CURRENT_PLAN_DATE_YN
                 , PLAN_CUTOFF_CREATE_YN
              FROM SSP_MST_SHIP_PLAN_SCHEDULE
             WHERE 1 = 1
               AND PLAN_START_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD')
               /* AND PLAN_START_YYYYMMDD = ( SELECT MIN(PLAN_START_YYYYMMDD)
               				   FROM  SSP_MST_SHIP_PLAN_SCHEDULE  WITH(NOLOCK)
               				   WHERE CURRENT_PLAN_DATE_YN = 'N'
               				  ) */
               AND CURRENT_PLAN_DATE_YN = 'N'
        ) LOOP

            V_COMPANY_ID          := CUR_PLAN_S.COMPANY_ID;
            V_PLAN_START_YYYYMMDD := CUR_PLAN_S.PLAN_START_YYYYMMDD;
            V_CUTOFF_DATE         := CUR_PLAN_S.CUTOFF_DATE;

            /* Idx 1씩 증가 */
            N_IDX := N_IDX + 1;

            /* 법인별 ERP 재고 생성 여부 확인
               (SCM_DNM_STOCK_V.CUTOFF_DATE 는 DATE : 원본 문자 '20190825' 암시 변환 비교 -> TO_DATE 명시) */
            /* 2026.12.03 속도 : N_ERP_STOCK_CNT 는 166행 > 0 판정에만 쓰므로 1건 확인(ROWNUM = 1)에서 멈춤.
               ORG_CUTOFF_DATE(원장 마감일 = CUTOFF_DATE + 1) 조건으로 원장 마감일 인덱스를 탐. 대상 행은 CUTOFF_DATE 조건과 같음 */
            SELECT COUNT(*)
              INTO N_ERP_STOCK_CNT
              FROM SCM_DNM_STOCK_V
             WHERE CUTOFF_DATE     = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD')       /* '20190825' */
               AND ORG_CUTOFF_DATE = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD') + 1
               AND COMPANY_ID      = V_COMPANY_ID                             /* 'G480' */
               AND STOCK_TYPE      = 'INVENTORY'
               AND ROWNUM          = 1;

            /* ---- 2020.12.17 : ERP I/F 와 OWMS I/F 시간 불일치로 인한 긴급적용
               (원본 주석 처리 구간 : SSP_DNM_OWMS_STOCK + SCM_MST_SITE 건수(@owms_org_stock_cnt) 확인 - 미사용) */

            SELECT CASE WHEN A.TOT_CNT <> B.PASS_CNT THEN 1 ELSE 0 END
              INTO N_STOCK_CNT
              FROM (SELECT COUNT(*)  AS TOT_CNT
                      FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                     WHERE 1 = 1
                       AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                       AND VALID_YN    = 'Y'
                       AND SEGMENT1    = 'PLAN_AUTO'
                       AND SEGMENT3    = '81_82'
                       AND SEGMENT4    = V_COMPANY_ID) A
                 , (SELECT COUNT(*)  AS PASS_CNT
                      FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                     WHERE 1 = 1
                       AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                       AND VALID_YN    = 'Y'
                       AND SEGMENT1    = 'PLAN_AUTO'
                       AND SEGMENT3    = '81_82'
                       AND SEGMENT5    = TO_CHAR(SYSDATE, 'YYYYMMDD')
                       AND ATTRIBUTE1  = 'Y'
                       AND SEGMENT4    = V_COMPANY_ID) B   /* 원본 LEFT OUTER JOIN ... ON 1 = 1 : 양쪽 모두 1행 집계라 결과 동일 */
             WHERE 1 = 1;

            /* IF @erp_stock_cnt > 0 AND @owms_org_stock_cnt > 0  -- ERP 재고 있을 경우 oWMS 재고 CUTOFF생성 START */
            IF N_ERP_STOCK_CNT > 0 AND N_STOCK_CNT = 0 THEN   /* ERP 재고 있을 경우 oWMS 재고 CUTOFF생성 START */

                /* 원본 SELECT @v_company_desc = SEGMENT2 (단일행 대입) : 0행이면 직전 값 유지, 복수행이면 마지막 행
                   -> FOR 루프 대입 (SELECT INTO 의 NO_DATA_FOUND/TOO_MANY_ROWS 로 배치 중단되는 것 방지) */
                FOR R IN (SELECT L.SEGMENT2
                            FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
                           WHERE L.LOOKUP_TYPE = 'COMPANY_DESC'   /* LOOKUP에 등록된 SSP TYPE */
                             AND L.VALID_YN    = 'Y'
                             AND L.SEGMENT1    = V_COMPANY_ID) LOOP
                    V_COMPANY_DESC := SUBSTR(R.SEGMENT2, 1, 50);
                END LOOP;

                V_T_COMPANY_ID := V_COMPANY_ID;   /* error SMS 발송용 */
                /* -----------------------------------------------------------
                   SMS 전송 : Daily Plan Cutoff End Message Start (56)
                   56 Daily Plan Cutoff Start
                   57 Daily Plan Cutoff Error
                   58 Daily Plan Cutoff End
                   -----------------------------------------------------------
                   SET @v_sms_desc = @company_id +':'+@v_company_desc +':';
                   EXEC SCM_ADM_SMS_SEND_BATCH 56, @v_sms_desc; (원본 주석 처리) */

                /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE(ERP_STOCK_CUTOFF_YN) */
                UPDATE SSP_MST_SHIP_PLAN_SCHEDULE
                   SET ERP_STOCK_CUTOFF_YN = 'Y'
                     , CREATION_DATE       = SYSDATE
                     , CREATED_BY          = V_BATCH_USER
                 WHERE COMPANY_ID          = V_COMPANY_ID
                   AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;

                /* ---------------------------------------------------------------------------
                   법인별 OWMS 재고CUFOFF DATA 생성 (SSP_ANL_OWMS_STOCK_C2)
                   ERP 재고는 CUTOFF DATA 생성 불필요(SCM_DNM_STOCK_V 사용)
                   --------------------------------------------------------------------------- */
                SELECT COUNT(*)
                  INTO N_OWMS_STOCK_CNT
                  FROM SSP_ANL_OWMS_STOCK_C2
                 WHERE CUTOFF_DATE         = V_CUTOFF_DATE
                   AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                   AND COMPANY_ID          = V_COMPANY_ID;

                IF N_OWMS_STOCK_CNT < 1 THEN   /* 기존 생성된 정보가 없으면 */

                    DELETE
                      FROM SSP_ANL_OWMS_STOCK_C2
                     WHERE CUTOFF_DATE         = V_CUTOFF_DATE
                       AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                       AND COMPANY_ID          = V_COMPANY_ID;

                    INSERT
                      INTO SSP_ANL_OWMS_STOCK_C2
                         ( CUTOFF_DATE
                         , DIVISION_ID
                         , COMPANY_ID
                         , PLAN_START_YYYYMMDD
                         , FROM_SITE
                         , ITEM_ID
                         , PALLET_ID
                         , STOCK_QTY
                         , AVAILABLE_QTY
                         , AVAILABLE_QTY_ORIGIN
                         , NON_QC_QTY
                         , ALLOCATION_QTY
                         , BLOCK_QTY
                         , PACKING_QTY
                         , MOVING_QTY
                         , RCVLOC_QTY
                         , EXPIRATION_QTY
                         , LONG_QTY
                         , PROD_GROUP
                         , LOT_ID
                         , PLANT_ID
                         , GRADE
                         , PACKING_STATUS
                         , STOCK_STATUS
                         , STORAGE_ID
                         , CUSTOMER_CODE
                         , CUSTOMER_NAME
                         , LOT_DATE
                         , SOC
                         , CAPACITY_GRADE
                         , ORIGIN_FROM_DIVISION_ID
                         , CREATED_BY
                         , CREATION_DATE
                         , LAST_UPDATED_BY
                         , LAST_UPDATE_DATE )
                    SELECT V_CUTOFF_DATE           AS CUTOFF_DATE
                         , O.DIVISION_ID
                         , S.COMPANY_ID
                         , V_PLAN_START_YYYYMMDD
                         /* OWMS Cutoff재고에 Warranty plant(A002) 적용 */
                         , CASE WHEN S.OPERATION_GROUP = 'W' THEN S.SCM_SITE_ID
                                ELSE FN_GET_SCM_SITE_ID_PLANT(O.PLANT_ID, FN_GET_ITEM_OPERATION_GROUP(O.DIVISION_ID, O.ITEM_ID))
                           END
                         , O.ITEM_ID
                         , O.PALLET_ID
                         , O.STOCK_QTY
                         , O.AVAILABLE_QTY
                         , O.AVAILABLE_QTY_ORIGIN
                         , O.NON_QC_QTY
                         , O.ALLOCATION_QTY
                         , O.BLOCK_QTY
                         , O.PACKING_QTY
                         , O.MOVING_QTY
                         , O.RCVLOC_QTY
                         , O.EXPIRATION_QTY
                         , O.LONG_QTY
                         , O.PROD_GROUP
                         , O.LOT_ID
                         , O.PLANT_ID
                         , O.GRADE
                         , O.PACKING_STATUS
                         , O.STOCK_STATUS
                         , O.STORAGE_ID
                         , O.CUSTOMER_CODE
                         , O.CUSTOMER_NAME
                         , O.LOT_DATE
                         , O.SOC
                         , O.CAPACITY_GRADE
                         , O.ORIGIN_FROM_DIVISION_ID
                         , O.CREATED_BY
                         , O.CREATION_DATE
                         , 'ssp_batch'   /* O.LAST_UPDATED_BY */
                         , SYSDATE       /* O.LAST_UPDATE_DATE */
                      FROM SSP_DNM_OWMS_STOCK O
                         , SCM_MST_SITE S
                     WHERE S.DIVISION_ID     = O.DIVISION_ID
                       AND S.PLANT_ID        = O.PLANT_ID
                       /* --AND S.OPERATION_GROUP = CASE WHEN  S.OPERATION_GROUP = 'W' THEN 'W'
                          (원본 주석) AND S.OPERATION_GROUP = CASE WHEN  O.STORAGE_ID LIKE 'AS%' THEN 'W'
                                                                  ELSE  DBO.FN_GET_ITEM_OPERATION_GROUP(O.DIVISION_ID,O.ITEM_ID) END */
                       AND S.OPERATION_GROUP = CASE WHEN O.STORAGE_ID IN (SELECT COLUMN_VALUE FROM TABLE(FN_LIST_LOOKUP_VALUE('PR_SSP_PLN_SHIP_PLAN_CUTOFF', 'AS_STORAGE'))) THEN 'W'
                                                    ELSE FN_GET_ITEM_OPERATION_GROUP(O.DIVISION_ID, O.ITEM_ID)
                                               END
                       /* --AND S.OPERATION_GROUP = DBO.FN_GET_ITEM_OPERATION_GROUP(O.DIVISION_ID,O.ITEM_ID) */
                       AND S.SITE_TYPE       = 'PLANT'
                       AND S.COMPANY_ID      = V_COMPANY_ID
                       AND O.CUTOFF_DATE     = V_CUTOFF_DATE;   /* [C20200601-000370] CUTOFF DATE 조건 추가 */

                    /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE(OWMS_STOCK_CUTOFF_YN) */
                    UPDATE SSP_MST_SHIP_PLAN_SCHEDULE
                       SET OWMS_STOCK_CUTOFF_YN = 'Y'
                         , LAST_UPDATE_DATE     = SYSDATE
                         , LAST_UPDATED_BY      = V_BATCH_USER
                     WHERE COMPANY_ID          = V_COMPANY_ID
                       AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;

                END IF;

                /* ---------------------------------------------------------------------------------------------------
                   1.법인별 PLAN CUFOFF DATA 생성 (PR_SSP_ANL_SHIP_PLAN_CUTOFF 실행) <- @company_id, @cutoff_date
                   ---------------------------------------------------------------------------------------------------
                   SSP_ANL_SHIP_PLAN_C 생성 (전일자 생성)
                   (원본 EXEC @v_return1 = ... ; IF @v_return1 = -1 THROW 60000
                    -> 하위 SP 는 예외를 R_ERROR_MSG(OUT) 로 돌려줌 : NULL 아니면 실패로 보고 RAISE) */
                V_LOG_MESSAGE := NULL;
                PR_SSP_ANL_SHIP_PLAN_CUTOFF(V_COMPANY_ID, V_CUTOFF_DATE, V_LOG_MESSAGE);

                IF V_LOG_MESSAGE IS NOT NULL THEN
                    V_LOG_MESSAGE := SUBSTR(V_COMPANY_ID || 'PR_SSP_ANL_SHIP_PLAN_CUTOFF;' || V_LOG_MESSAGE, 1, 1000);
                    RAISE_APPLICATION_ERROR(-20001, V_LOG_MESSAGE);   /* THROW 60000 */
                END IF;

                /* START [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경 */
                V_LOG_MESSAGE := NULL;
                PR_SSP_ANL_SHIP_PLAN_CUTOFF_FP_AUTO(V_COMPANY_ID, V_CUTOFF_DATE, V_LOG_MESSAGE);

                IF V_LOG_MESSAGE IS NOT NULL THEN
                    V_LOG_MESSAGE := SUBSTR(V_COMPANY_ID || 'PR_SSP_ANL_SHIP_PLAN_CUTOFF_FP_AUTO;' || V_LOG_MESSAGE, 1, 1000);
                    RAISE_APPLICATION_ERROR(-20001, V_LOG_MESSAGE);   /* THROW 60000 */
                END IF;
                /* END [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경 */

                /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE(PLAN_CUTOFF_CREATE_YN) */
                UPDATE SSP_MST_SHIP_PLAN_SCHEDULE
                   SET PLAN_CUTOFF_CREATE_YN   = 'Y'
                     , PLAN_CUTOFF_CREATE_DATE = SYSDATE
                 WHERE COMPANY_ID          = V_COMPANY_ID
                   AND PLAN_START_YYYYMMDD = V_CUTOFF_DATE;

                /* ---------------------------------------------------------------------------------------------------
                   2.법인별 CONFIRM DATA 생성 (PR_SSP_ANL_SHIP_CONFIRM_BATCH_N) <- @company_id, @cutoff_date
                   --------------------------------------------------------------------------------------------------- */
                V_LOG_MESSAGE := NULL;
                PR_SSP_ANL_SHIP_CONFIRM_BATCH_N(V_COMPANY_ID, V_CUTOFF_DATE, V_LOG_MESSAGE);

                IF V_LOG_MESSAGE IS NOT NULL THEN
                    V_LOG_MESSAGE := SUBSTR(V_COMPANY_ID || 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_N;' || V_LOG_MESSAGE, 1, 1000);
                    RAISE_APPLICATION_ERROR(-20001, V_LOG_MESSAGE);   /* THROW 60000 */
                END IF;

                /* START [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경 */
                V_LOG_MESSAGE := NULL;
                PR_SSP_ANL_SHIP_CONFIRM_BATCH_N_FP_AUTO(V_COMPANY_ID, V_CUTOFF_DATE, V_LOG_MESSAGE);

                IF V_LOG_MESSAGE IS NOT NULL THEN
                    V_LOG_MESSAGE := SUBSTR(V_COMPANY_ID || 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_N_FP_AUTO;' || V_LOG_MESSAGE, 1, 1000);
                    RAISE_APPLICATION_ERROR(-20001, V_LOG_MESSAGE);   /* THROW 60000 */
                END IF;
                /* END [E20260629-000018] SSP 출하 계획 변경 FP 생산기반 CUTOFF 수행 기능 변경 */

                /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE(CONFIRM_CREATE_YN) */
                UPDATE SSP_MST_SHIP_PLAN_SCHEDULE
                   SET CONFIRM_CREATE_YN   = 'Y'
                     , CONFIRM_CREATE_DATE = SYSDATE
                 WHERE COMPANY_ID          = V_COMPANY_ID
                   AND PLAN_START_YYYYMMDD = V_CUTOFF_DATE;

                /* --* 2020.10.05   KIM BOK KI     SSP 출하 계획 FP I/F 로직 변경에 따른 호출 구문 주석 처리
                   ---------------------------------------------------------------------------------------------------
                   3.FP출하타겟 전송 (PR_SSP_PLN_FP_SHIP_TARGET_N) <- @company_id, @cutoff_date
                   ---------------------------------------------------------------------------------------------------
                   (원본 주석 처리 : EXEC @v_return3= PR_SSP_PLN_FP_SHIP_TARGET_N ... THROW) */

                /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE(FP_TARGET_SEND_YN) */
                UPDATE SSP_MST_SHIP_PLAN_SCHEDULE
                   SET FP_TARGET_SEND_YN   = 'Y'
                     , FP_TARGET_SEND_DATE = SYSDATE
                 WHERE COMPANY_ID          = V_COMPANY_ID
                   AND PLAN_START_YYYYMMDD = V_CUTOFF_DATE;

                /* ---------------------------------------------------------------------------------------------------
                   4.음수재고 Warning Mailing (PR_SSP_MAIL_SEND_BATCH_N) <- @company_id, @cutoff_date
                   --------------------------------------------------------------------------------------------------- */
                V_LOG_MESSAGE := NULL;
                PR_SSP_MAIL_SEND_BATCH_N(V_COMPANY_ID, V_LOG_MESSAGE);

                IF V_LOG_MESSAGE IS NOT NULL THEN
                    V_LOG_MESSAGE := SUBSTR(V_COMPANY_ID || 'PR_SSP_MAIL_SEND_BATCH_N;' || V_LOG_MESSAGE, 1, 1000);
                    RAISE_APPLICATION_ERROR(-20001, V_LOG_MESSAGE);   /* THROW 60000 */
                END IF;

                /* UPDATE PR_SSP_MAIL_SEND_BATCH_N(완료)
                   (CONVERT(VARCHAR, GETDATE(), 121) = 'yyyy-mm-dd hh:mi:ss.mmm') */
                UPDATE SSP_MST_SHIP_PLAN_SCHEDULE
                   SET ATTRIBUTE1 = 'MAIL_1(MINUS_WARNING): ' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3')
                 WHERE COMPANY_ID          = V_COMPANY_ID
                   AND PLAN_START_YYYYMMDD = V_CUTOFF_DATE;

                /* ---------------------------------------------------------------------------------------------------
                   5.확정구간 진입시 음수 재고 대상에 대한 삭제 Mailing (PR_SSP_MAIL_SEND_SHIP_REQ_DELETE) <- @company_id, @cutoff_date
                   --------------------------------------------------------------------------------------------------- */
                V_LOG_MESSAGE := NULL;
                PR_SSP_MAIL_SEND_SHIP_REQ_DELETE(V_COMPANY_ID, V_LOG_MESSAGE);

                IF V_LOG_MESSAGE IS NOT NULL THEN
                    V_LOG_MESSAGE := SUBSTR(V_COMPANY_ID || 'PR_SSP_MAIL_SEND_SHIP_REQ_DELETE;' || V_LOG_MESSAGE, 1, 1000);
                    RAISE_APPLICATION_ERROR(-20001, V_LOG_MESSAGE);   /* THROW 60000 */
                END IF;

                /* UPDATE PR_SSP_MAIL_SEND_SHIP_REQ_DELETE(완료) */
                UPDATE SSP_MST_SHIP_PLAN_SCHEDULE
                   SET ATTRIBUTE2 = 'MAIL_2(REQ_DEL): ' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3')
                 WHERE COMPANY_ID          = V_COMPANY_ID
                   AND PLAN_START_YYYYMMDD = V_CUTOFF_DATE;

                /* ---------------------------------------------------------------------------------------------------
                   6.법인간 거래 대상에 대하서 구매담당자에게 Mailing (PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM) <- @company_id, @cutoff_date
                   2020.07.13 법인간 거래 메일링 제외(신규 메일링으로 대체, 신규: PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO<--별도 호출됨)
                   ---------------------------------------------------------------------------------------------------
                   (원본 블록 주석 '제외(2020.07.13)' : EXEC PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM / ATTRIBUTE3 갱신 - 미이관) */

                /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE(CURRENT_PLAN_DATE_YN) */
                UPDATE SSP_MST_SHIP_PLAN_SCHEDULE
                   SET CURRENT_PLAN_DATE_YN = 'Y'
                     , LAST_UPDATE_DATE     = SYSDATE
                     , LAST_UPDATED_BY      = V_BATCH_USER
                 WHERE COMPANY_ID          = V_COMPANY_ID
                   AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;

                /* -----------------------------------------------------------
                   SMS 전송 : Daily Plan Cutoff End Message End (58)
                   56 Daily Plan Cutoff Start
                   57 Daily Plan Cutoff Error
                   58 Daily Plan Cutoff End
                   ----------------------------------------------------------- */
                V_SMS_DESC := V_COMPANY_ID || ':' || V_COMPANY_DESC || ':';
                /* CUTOFF END MSG DEPRECATED 2025-04-07
                   EXEC SCM_ADM_SMS_SEND_BATCH 58, @v_sms_desc; */

                /* exec PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82 @company_id,'','',''
                   (Oracle 시그니처 : P_COMPANY_ID, P_IF_ID, O_ERRFLAG OUT, O_ERRDESC OUT. '' = NULL, OUT 은 변수로 수신, 결과 미사용(원본 동일)) */
                PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82(V_COMPANY_ID, NULL, V_XIF_ERRFLAG, V_XIF_ERRDESC);

            END IF;   /* ERP 재고 있을 경우 oWMS 재고 CUTOFF생성 END */

        END LOOP;

        /* -----------------------------------------------------------
           실행 Logic END --
           -----------------------------------------------------------
           --IF @@TRANCOUNT > 0 ... COMMIT TRAN TX_SH; */
        COMMIT;

        /* TXN LOG
           (원본 SET @n_log_count = @@ROWCOUNT 은 COMMIT TRAN 직후라 항상 0) */
        V_LOG_TYPE    := 'TXN';   /* ▶ 로그타입 */
        N_LOG_COUNT   := 0;
        V_LOG_MESSAGE := 'EXECUTE ' || V_PROGRAM_NAME;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => V_LOG_TYPE
                            , P_LOG_COUNT    => N_LOG_COUNT
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER );

    EXCEPTION
        WHEN OTHERS THEN

            /* IF @@TRANCOUNT > 0 ROLLBACK TRAN TX_SH
               (커서 FOR 루프는 예외 시 자동 CLOSE : 원본 SYS.SYSCURSORS 확인·DEALLOCATE 불필요) */
            ROLLBACK;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                                , P_LOG_TYPE     => V_LOG_TYPE
                                , P_LOG_COUNT    => N_LOG_COUNT
                                , P_LOG_MESSAGE  => V_LOG_MESSAGE
                                , P_DESCRIPTION  => V_DESCRIPTION
                                , P_EVENT_DATE   => D_EVENT_DATE
                                , P_USER_ID      => V_BATCH_USER );
            /* -----------------------------------------------------------
               SMS 전송 : Daily Plan Cutoff End Message Error (57)
               56 Daily Plan Cutoff Start
               57 Daily Plan Cutoff Error
               58 Daily Plan Cutoff End
               -----------------------------------------------------------
               (원본 @company_id + ':' + ... : 커서 FETCH 전이면 @company_id NULL -> 문자열 전체 NULL. Oracle || 는 NULL 무시 -> CASE 로 동일화) */
            V_SMS_DESC := CASE WHEN V_COMPANY_ID IS NULL THEN NULL
                               ELSE V_COMPANY_ID || ':' || V_COMPANY_DESC || ':'
                          END;
            SCM_ADM_SMS_SEND_BATCH(57, V_SMS_DESC);

            /* 원본 return -1 (Job step 은 성공 처리). LG 예외 관례(DB_배치_LG.md 5절)에 따라 RAISE 로 스케줄러 실패 기록
               - 결정 대기 항목 : 04_BUILD노트 4절 */
            RAISE_APPLICATION_ERROR(-20001, '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE)
                                         || ' / SQLERRM=' || SQLERRM
                                         || ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE
                                         || ' / PARAMS=' || V_COMPANY_ID || ',' || V_CUTOFF_DATE);
    END;

    /* 임시 운영반영시에 주석처리 할것.
       원본 REPLICATE('0', 2 - LEN(x)) + x : 2자리 미만 0 채움, 3자리 이상이면 REPLICATE 음수 -> NULL */
    N_EXEC_SEC := ROUND((SYSDATE - D_START_TIME) * 86400);
    V_EXEC_MM  := TO_CHAR(TRUNC(N_EXEC_SEC / 60));
    V_EXEC_SS  := TO_CHAR(MOD(N_EXEC_SEC, 60));
    V_EXEC_TIME := SUBSTR(CASE WHEN LENGTH(V_EXEC_MM) > 2 OR LENGTH(V_EXEC_SS) > 2 THEN NULL
                               ELSE LPAD(V_EXEC_MM, 2, '0') || ':' || LPAD(V_EXEC_SS, 2, '0')
                          END, 1, 10);

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']' || '[' || V_COMPANY_DESC || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER );

END PR_SSP_PLN_SHIP_PLAN_CUTOFF;