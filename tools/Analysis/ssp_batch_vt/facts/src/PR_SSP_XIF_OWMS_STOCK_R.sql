PROCEDURE PR_SSP_XIF_OWMS_STOCK_R
/*
 * Program ID   : [PR_SSP_XIF_OWMS_STOCK_R]
 * Description  : OWMS 재고 정보 I/F 수신 반영(Every 5 Min)
 * OutTable     : XIF_OWMS_STOCK_R_SN --> SSP_DNM_OWMS_STOCK
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.12.05   LJH            Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트
 * 2019.04.08   LJH            [PJ20189106] 전지.GSCM 고도화 이행 AVAILABLE_QTY 로직 적용
 *                             AVAILABLE_QTY = STOCK_QTY - BLOCK_QTY - LONG_QTY , 단 BLOCK_QTY , LONG_QTY 둘다 있으면, 큰수를 적용
 * 2020.06.08   KIMYONGHO      [C20200601-000370] oWMS - SSP 재고 I/F 주기 수정 요청  (CUTTOFF_DATE 컬럼 추가)
 * 2020.07.29   KIMYONGHO      [C20200603-000259] [SCM PI] OWMS → SSP로 I/F 되는 OWMS 재고 정보에 OQC Reqno와 Volvo Accu 창고의 시험의뢰일 필드 추가 요청 건
 * 2021.02.04   KIMBK          COMPANY 별 재고 수신정보 체크 추가
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2024.02.16   SSP            ATTRIBUTE6 = '0'인건 PROC_FLAG 'Z' 업데이트(임시)
 * 2024.05.21   SSP            G820법인 입고 및 출고 동시 문제로 재고 0 인 상태, 인터페이스 임의 업데이트
 * 2024.06.12   SSP            SSP_ANL_OWMS_STOCK_C2 테이블 3달 이전 데이터 삭제
 * 2024.08.07   SSP            중복 컬럼 SUM 처리
 * 2025.06.28   SSP            G820 -> ST00 위한 하드코딩 처리
 * 2026.07.06   ZIONEX         [PJ202650304]  NextSCM Migration
 *                              SELECT/INSERT/UPDATE/DELETE 보유) 직접 수신 -> SSP_DNM_OWMS_STOCK 반영. 5분 주기 배치.
 * 2026.08.04   강주용         [E20260811-000711] JV법인 ESS 혼용 생산 시스템 개선 SSP 재고 적용
 * 2026.10.29   ZIONEX         [PJ202650304] AS-IS E20260811-000711 반영 — 가상 Plant PLANT_ID 치환·가상맵 조인·가상 Site 행 추가 (담당자 요청 10/29)
 */
AS
    /* LOG 용 변수 설정 */
    V_BATCH_USER      VARCHAR2(150 CHAR)  := 'scp_batch';
    V_PROGRAM_NAME    VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_OWMS_STOCK_R';
    V_LOG_TYPE        VARCHAR2(30 CHAR);                                    /* START/END/ERROR/... */
    N_LOG_COUNT       NUMBER := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500 CHAR);                                   /* ▶ 상세설명 */
    V_TABLE_ID        VARCHAR2(150 CHAR)  := 'SSP_DNM_OWMS_STOCK';          /* ▶ 테이블 필수 */
    D_EVENT_DATE      DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME      DATE                := SYSDATE;
    V_EXEC_TIME       VARCHAR2(10 CHAR)   := '';                            /* '[00:00]' */
    V_SEC             NUMBER;

    /* DECLARE @v_master_if_seq  NVARCHAR(MAX) = ''; */
    V_COUNT           NUMBER := 0;
    V_CNT             NUMBER := 0;
    V_SPECIFY_CNT     NUMBER := 0;

    /* G820 하드코딩 전환 */
    V_ST00            VARCHAR2(100 CHAR)  := FN_GET_LOOKUP_VALUE('PR_SSP_XIF_OWMS_STOCK_R', 'ST_COMPANY');
    V_ST01            VARCHAR2(100 CHAR)  := FN_GET_LOOKUP_VALUE('PR_SSP_XIF_OWMS_STOCK_R', 'ST_PLANT_ST01');

    /* As-Is DECLARE @idx INT = 0 (미사용 死변수 보존) */
    V_IDX             NUMBER := 0;
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_OWMS_STOCK INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN


        /* *   Custom Code */
        /* *=================================================================================================== */

        V_SPECIFY_CNT := 0;

        SELECT COUNT(*)
          INTO V_SPECIFY_CNT
          FROM XIF_OWMS_STOCK_R_SN
         WHERE 1 = 1
           AND ITEM_ID    IS NULL
           AND ATTRIBUTE5 = V_ST00;

        IF V_SPECIFY_CNT > 0 THEN
            /* 240521 G820법인 입고 및 출고 동시 문제로 재고 0 인 상태, 인터페이스 임의 업데이트 */
            UPDATE XIF_OWMS_STOCK_R_SN
               SET ITEM_ID        = 'AMSTLV590-B1'
                 , PALLET_ID      = 'R9WMS240206002'
                 , STOCK_QTY      = 0
                 , AVAILABLE_QTY  = 0
                 , NON_QC_QTY     = 0
                 , ALLOCATION_QTY = 0
                 , BLOCK_QTY      = 0
                 , PACKING_QTY    = 0
                 , MOVING_QTY     = 0
                 , RCVLOC_QTY     = 0
                 , EXPIRATION_QTY = 0
                 , LONG_QTY       = 0
                 , PROD_GROUP     = '81'
                 , LOT_ID         = ''
                 , PLANT_ID       = V_ST01
                 , GRADE          = ''
                 , PACKING_STATUS = 'PA'
                 , STOCK_STATUS   = '10'
                 , STORAGE_ID     = '500R'
                 , LOT_DATE       = TO_CHAR(SYSDATE + 1, 'YYYYMMDD')
                 , SOC            = ''
                 , CAPACITY_GRADE = ''
                 , CREATION_DATE  = SYSDATE
             WHERE 1 = 1
               AND ITEM_ID    IS NULL
               AND ATTRIBUTE5 = V_ST00;
        END IF;

        V_SPECIFY_CNT := 0;

        SELECT COUNT(*)
          INTO V_SPECIFY_CNT
          FROM XIF_OWMS_STOCK_R_SN
         WHERE 1 = 1
           AND ITEM_ID    IS NULL
           AND ATTRIBUTE5 = 'G870';

        IF V_SPECIFY_CNT > 0 THEN
            /* 240521 G820법인 입고 및 출고 동시 문제로 재고 0 인 상태, 인터페이스 임의 업데이트 */
            UPDATE XIF_OWMS_STOCK_R_SN
               SET ITEM_ID        = 'AMHODNBEV-A1-040'
                 , PALLET_ID      = 'PPHQ01YB19MD001'
                 , STOCK_QTY      = 0
                 , AVAILABLE_QTY  = 0
                 , NON_QC_QTY     = 0
                 , ALLOCATION_QTY = 0
                 , BLOCK_QTY      = 0
                 , PACKING_QTY    = 0
                 , MOVING_QTY     = 0
                 , RCVLOC_QTY     = 0
                 , EXPIRATION_QTY = 0
                 , LONG_QTY       = 0
                 , PROD_GROUP     = '81'
                 , LOT_ID         = ''
                 , PLANT_ID       = 'G871'
                 , GRADE          = ''
                 , PACKING_STATUS = 'PA'
                 , STOCK_STATUS   = '00'
                 , STORAGE_ID     = '5000'
                 , LOT_DATE       = TO_CHAR(SYSDATE + 1, 'YYYYMMDD')
                 , SOC            = ''
                 , CAPACITY_GRADE = ''
                 , CREATION_DATE  = SYSDATE
             WHERE 1 = 1
               AND ITEM_ID    IS NULL
               AND ATTRIBUTE5 = 'G870';
        END IF;

        /* 240525 OWMS측 ITEM_ID 없는 불필요 값 삭제 */
        /* DELETE FROM XIF_OWMS_STOCK_R_SN WHERE 1=1 */
        /* AND ITEM_ID IS NULL */

        /* *=================================================================================================== */

        /* As-Is DECLARE @idx INT = 0 (死변수, 선언부 이관 완료) */

        /* COMPANY 별 I/F 건수와 전송 대상 건수 체크 : 2021.02,04 */
        FOR C1 IN (
            SELECT SUM(A.CHECK_CNT) AS STOCK_CNT
                 , A.COMPANY_ID
                 , A.GROUP_SEQ
              FROM (SELECT CASE WHEN B.IF_CNT = 0    THEN 0
                                WHEN B.IF_CNT IS NULL THEN 1
                                ELSE CASE WHEN A.IF_CNT <> B.IF_CNT THEN 1
                                          ELSE 0
                                     END
                           END AS CHECK_CNT
                         , A.COMPANY_ID
                         , A.COMPANY_ID || SUBSTR(A.GROUP_SEQ, 5, 6) AS GROUP_SEQ
                      FROM (SELECT A.ATTRIBUTE5    AS COMPANY_ID
                                 , A.MASTER_IF_SEQ AS GROUP_SEQ
                                 , COUNT(*)        AS IF_CNT
                              FROM XIF_OWMS_STOCK_R_SN A
                             WHERE 1 = 1
                               AND NVL(A.PROC_FLAG, 'N') = 'N'
                               AND A.MASTER_IF_SEQ LIKE '%' || TO_CHAR(SYSDATE, 'YYMMDD') || '%'
                               AND TO_CHAR(A.IF_RCV_DATE, 'YYYYMMDD') = TO_CHAR(SYSDATE, 'YYYYMMDD')
                             GROUP BY A.ATTRIBUTE5
                                    , A.MASTER_IF_SEQ
                           ) A
                         , (SELECT A.COMPANY_ID
                                 , A.GROUP_SEQ
                                 , SUM(IF_CNT) AS IF_CNT
                              FROM (SELECT A.ATTRIBUTE5           AS COMPANY_ID
                                         , A.MASTER_IF_SEQ        AS GROUP_SEQ
                                         , TO_NUMBER(A.ATTRIBUTE6) AS IF_CNT
                                      FROM XIF_OWMS_STOCK_R_SN A
                                     WHERE 1 = 1
                                       AND NVL(A.PROC_FLAG, 'N') = 'N'
                                       AND A.MASTER_IF_SEQ LIKE '%' || TO_CHAR(SYSDATE, 'YYMMDD') || '%'
                                       AND TO_CHAR(A.IF_RCV_DATE, 'YYYYMMDD') = TO_CHAR(SYSDATE, 'YYYYMMDD')
                                     GROUP BY A.ATTRIBUTE5
                                            , A.ATTRIBUTE6
                                            , A.MASTER_IF_SEQ
                                   ) A
                             WHERE 1 = 1
                             GROUP BY A.COMPANY_ID
                                    , A.GROUP_SEQ
                           ) B
                     WHERE A.COMPANY_ID = B.COMPANY_ID(+)
                       AND A.GROUP_SEQ  = B.GROUP_SEQ(+)
                       AND 1 = 1
                   ) A
             WHERE 1 = 1
             GROUP BY A.COMPANY_ID
                    , A.GROUP_SEQ
        ) LOOP

            /* COMPANY별 수행여부 체크 */
            SELECT COUNT(*)
              INTO V_COUNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
             WHERE 1 = 1
               AND A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND A.SEGMENT1    = 'PLAN_AUTO'
               AND A.SEGMENT2    = 'OWMS'
               AND A.SEGMENT3    = '81_82'
               AND A.SEGMENT4    = C1.COMPANY_ID
               AND A.SEGMENT5    = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND A.ATTRIBUTE1  = 'Y';

            IF C1.STOCK_CNT = 0 AND V_COUNT = 0 THEN

                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5   = TO_CHAR(SYSDATE, 'YYYYMMDD')
                     , ATTRIBUTE1 = 'N'
                 WHERE 1 = 1
                   AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND SEGMENT1    = 'PLAN_AUTO'
                   AND SEGMENT2    = 'OWMS'
                   AND SEGMENT3    = '81_82'
                   AND SEGMENT4    = C1.COMPANY_ID;

                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5   = TO_CHAR(SYSDATE, 'YYYYMMDD')
                     , ATTRIBUTE1 = 'N'
                 WHERE 1 = 1
                   AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND SEGMENT1    = 'PLAN_40'
                   AND SEGMENT2    = 'OWMS'
                   AND SEGMENT3    = '40'
                   AND SEGMENT4    = C1.COMPANY_ID;

                /* CURSOR 선언 (As-Is DECLARE @master_if_seq VARCHAR(MAX) -> 커서 FOR 루프 레코드 C2.MASTER_IF_SEQ) */

                FOR C2 IN (
                    SELECT MASTER_IF_SEQ
                      FROM XIF_OWMS_STOCK_R_SN
                     WHERE NVL(PROC_FLAG, 'N') = 'N'
                       AND ATTRIBUTE5          = C1.COMPANY_ID
                     GROUP BY MASTER_IF_SEQ
                ) LOOP

                    DELETE FROM GT_TMP_XIF_OWMS_STOCK_R;

                    INSERT
                      INTO GT_TMP_XIF_OWMS_STOCK_R
                         ( IF_SEQ
                         , MASTER_IF_SEQ
                         , IF_TYPE
                         , IF_ID
                         , IF_RCV_DATE
                         , PROC_FLAG
                         , PROC_DATE
                         , PROC_MSG
                         , ITEM_ID
                         , PALLET_ID
                         , STOCK_QTY
                         , AVAILABLE_QTY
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
                         , CREATION_DATE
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
                    SELECT MAX(IF_SEQ)         AS IF_SEQ
                         , MASTER_IF_SEQ
                         , IF_TYPE
                         , IF_ID
                         , MAX(IF_RCV_DATE)    AS IF_RCV_DATE
                         , PROC_FLAG
                         , PROC_DATE
                         , PROC_MSG
                         , TRIM(ITEM_ID)       AS ITEM_ID
                         , PALLET_ID
                         , SUM(STOCK_QTY)      AS STOCK_QTY
                         , SUM(AVAILABLE_QTY)  AS AVAILABLE_QTY
                         , SUM(NON_QC_QTY)     AS NON_QC_QTY
                         , SUM(ALLOCATION_QTY) AS ALLOCATION_QTY
                         , SUM(BLOCK_QTY)      AS BLOCK_QTY
                         , SUM(PACKING_QTY)    AS PACKING_QTY
                         , SUM(MOVING_QTY)     AS MOVING_QTY
                         , SUM(RCVLOC_QTY)     AS RCVLOC_QTY
                         , SUM(EXPIRATION_QTY) AS EXPIRATION_QTY
                         , SUM(LONG_QTY)       AS LONG_QTY
                         , FN_GET_SSP_JV_DIVISION_ID(PROD_GROUP, PLANT_ID) AS PROD_GROUP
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
                         , MAX(CREATION_DATE)  AS CREATION_DATE
                         , ATTRIBUTE1
                         , ATTRIBUTE2
                         , ATTRIBUTE3
                         , ATTRIBUTE4
                         , ATTRIBUTE5
                         , ATTRIBUTE6
                         , ATTRIBUTE7
                         , ATTRIBUTE8
                         , MAX(ATTRIBUTE9)     AS ATTRIBUTE9  /* 2025 / 09/24 */
                         , ATTRIBUTE10
                      FROM XIF_OWMS_STOCK_R_SN
                     WHERE 1 = 1
                       AND NVL(PROC_FLAG, 'N') = 'N'
                       AND MASTER_IF_SEQ       = C2.MASTER_IF_SEQ
                       AND ATTRIBUTE5          = C1.COMPANY_ID
                       /* AND STOCK_QTY > 0 */
                     GROUP BY
                           /* IF_SEQ */
                           MASTER_IF_SEQ
                         , IF_TYPE
                         , IF_ID
                           /* ,IF_RCV_DATE */
                         , PROC_FLAG
                         , PROC_DATE
                         , PROC_MSG
                         , ITEM_ID
                         , PALLET_ID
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
                           /* ,CREATION_DATE */
                         , ATTRIBUTE1
                         , ATTRIBUTE2
                         , ATTRIBUTE3
                         , ATTRIBUTE4
                         , ATTRIBUTE5
                         , ATTRIBUTE6
                         , ATTRIBUTE7
                         , ATTRIBUTE8
                           /* ,ATTRIBUTE9 -- 2025/09/24 */
                         , ATTRIBUTE10;

                    /* 법인 별 일 1회만 전송하기로했으나 이전과같이 여러번 올 경우 가정하고 */
                    /* master_if_seq 만 변경되고 동일한 데이터 들어올 경우 */
                    /* 수량,  master_if_seq  UPDATE 처리 */
                    MERGE INTO SSP_DNM_OWMS_STOCK A
                    USING (SELECT ATTRIBUTE8 AS CUTOFF_DATE  /* [C20200601-000370] 컬럼추가 */
                                , CASE WHEN FN_GET_ITEM_OPERATION_GROUP(PROD_GROUP, ITEM_ID) = 'E' THEN 'EE'
                                       ELSE PROD_GROUP
                                  END AS DIVISION_ID  /* EE는 사용되지 않음 */
                                , ITEM_ID AS ITEM_ID
                                , NVL(PALLET_ID, '-') AS PALLET_ID
                                , STOCK_QTY AS STOCK_QTY
                                  /* STOCK_QTY - BLOCK_QTY - LONG_QTY , 단 BLOCK_QTY , LONG_QTY 둘다 있으면, 큰수를 적용, 남경의 경우 BLOCK_QTY만 제외 */
                                  /* G182의 경우는 STOCK_QTY - BLOCK_QTY 적용 (20190520 Requested by 지준혁) */
                                , STOCK_QTY - CASE WHEN PLANT_ID = 'G182' THEN BLOCK_QTY
                                                   ELSE CASE WHEN BLOCK_QTY > LONG_QTY THEN BLOCK_QTY
                                                             WHEN BLOCK_QTY < LONG_QTY THEN LONG_QTY
                                                             WHEN BLOCK_QTY = LONG_QTY THEN BLOCK_QTY
                                                        END
                                              END AS AVAILABLE_QTY  /* STOCK_QTY - BLOCK_QTY - LONG_QTY , 단 BLOCK_QTY , LONG_QTY 둘다 있으면, 큰수를 적용 */
                                , AVAILABLE_QTY AS AVAILABLE_QTY_ORIGIN
                                , NON_QC_QTY AS NON_QC_QTY
                                , ALLOCATION_QTY AS ALLOCATION_QTY
                                , BLOCK_QTY AS BLOCK_QTY
                                , PACKING_QTY AS PACKING_QTY
                                , MOVING_QTY AS MOVING_QTY
                                , RCVLOC_QTY AS RCVLOC_QTY
                                , EXPIRATION_QTY AS EXPIRATION_QTY
                                , LONG_QTY AS LONG_QTY
                                , PROD_GROUP AS PROD_GROUP
                                , NVL(LOT_ID, '-') AS LOT_ID
                                /* START [E20260811-000711] 원본, PLANT_ID AS PLANT_ID */
                                , NVL(V.VP_PLANT_ID, X.PLANT_ID) AS PLANT_ID
                                /* END [E20260811-000711] */
                                , NVL(GRADE, '-') AS GRADE
                                , NVL(PACKING_STATUS, '-') AS PACKING_STATUS
                                , NVL(STOCK_STATUS, '-') AS STOCK_STATUS
                                , NVL(STORAGE_ID, '-') AS STORAGE_ID
                                , NVL(CUSTOMER_CODE, '-') AS CUSTOMER_CODE
                                , CUSTOMER_NAME AS CUSTOMER_NAME
                                , NVL(LOT_DATE, '-') AS LOT_DATE
                                , NVL(SOC, '-') AS SOC
                                , NVL(CAPACITY_GRADE, '-') AS CAPACITY_GRADE
                                , PROD_GROUP AS ORIGIN_FROM_DIVISION_ID
                                , 'OWMS I/F' AS CREATED_BY
                                , CREATION_DATE AS CREATION_DATE
                                , 'OWMS I/F' AS LAST_UPDATED_BY
                                , IF_RCV_DATE AS LAST_UPDATE_DATE
                                  /* [C20200603-000259] 과거 MASTER_IF_SEQ 와 신규 MASTER_IF_SEQ 다르면 삭제 하는 로직이 있었으나 필요없음으로 제외 처리 하고
                                     OQC Reqno (ATTRIBUTE1)와 Volvo Accu (ATTRIBUTE2) 로 대체 */
                                , ATTRIBUTE1 AS ATTRIBUTE1
                                , ATTRIBUTE2 AS ATTRIBUTE2
                                , ATTRIBUTE3 AS ATTRIBUTE3
                                , ATTRIBUTE4 AS ATTRIBUTE4
                                , ATTRIBUTE5 AS ATTRIBUTE5
                                , ATTRIBUTE6 AS ATTRIBUTE6
                                , ATTRIBUTE7 AS ATTRIBUTE7
                                , ATTRIBUTE8 AS ATTRIBUTE8
                                , ATTRIBUTE9 AS ATTRIBUTE9
                                , ATTRIBUTE10 AS ATTRIBUTE10
                             /* START [E20260811-000711] - 82 DIVISION 에 가상플랜트 대상 처리용 */
                             FROM GT_TMP_XIF_OWMS_STOCK_R X
                             /* AS_STORAGE 룩업: 외부 조인 ON 안 서브쿼리는 PL/SQL 에서 ORA-01799 → 목록을 먼저 조인 (IN 과 같은 뜻, DISTINCT 로 행 불어남 없음) */
                             LEFT OUTER JOIN (SELECT DISTINCT COLUMN_VALUE AS AS_STORAGE_ID
                                                FROM TABLE(FN_LIST_LOOKUP_VALUE('PR_SSP_PLN_SHIP_PLAN_CUTOFF', 'AS_STORAGE'))) LK
                               ON LK.AS_STORAGE_ID = X.STORAGE_ID
                             LEFT OUTER JOIN (SELECT V.VP_COMPANY_ID, V.VP_DIVISION_ID, V.VP_SITE_ID, V.VP_PLANT_ID, V.VP_SCM_SITE_ID
                                                   , V.RP_COMPANY_ID, V.RP_DIVISION_ID, V.RP_SITE_ID, V.RP_PLANT_ID, V.RP_SCM_SITE_ID
                                                   , C.OPERATION_GROUP
                                                FROM TABLE(FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP()) V
                                                JOIN SCM_MST_SITE C
                                                  ON C.DIVISION_ID = V.VP_DIVISION_ID
                                                 AND C.SCM_SITE_ID = V.VP_SCM_SITE_ID
                                                 AND C.SITE_TYPE   = 'PLANT'
                                                 AND C.VALID_YN    = 'Y'
                                                 AND C.COMPANY_ID  = V.VP_COMPANY_ID
                                             ) V
                               ON V.RP_PLANT_ID     = X.PLANT_ID
                              AND V.VP_DIVISION_ID  = CASE WHEN FN_GET_ITEM_OPERATION_GROUP(X.PROD_GROUP, X.ITEM_ID) = 'E' THEN 'EE'
                                                          ELSE X.PROD_GROUP
                                                     END
                              AND V.VP_COMPANY_ID   = C1.COMPANY_ID
                              AND V.OPERATION_GROUP = CASE WHEN LK.AS_STORAGE_ID IS NOT NULL THEN 'W'
                                                          ELSE FN_GET_ITEM_OPERATION_GROUP(X.PROD_GROUP, X.ITEM_ID)
                                                     END
                             /* END [E20260811-000711] */
                            WHERE 1 = 1
                              AND MASTER_IF_SEQ = C2.MASTER_IF_SEQ
                              AND ATTRIBUTE5    = C1.COMPANY_ID
                              AND ATTRIBUTE6    <> '0'
                              /* START [E20260811-000711] 실 Plant 재고를 연결된 가상 Site(SCM_MST_SITE.ATTRIBUTE9)로 한 줄 더 */
                              UNION ALL
                              SELECT X.ATTRIBUTE8 AS CUTOFF_DATE  /* [C20200601-000370] 컬럼추가 */
                                   , V.DIVISION_ID AS DIVISION_ID  /* EE는 사용되지 않음 */
                                   , X.ITEM_ID AS ITEM_ID
                                   , NVL(X.PALLET_ID, '-') AS PALLET_ID
                                   , X.STOCK_QTY AS STOCK_QTY
                                   , X.STOCK_QTY - CASE WHEN X.PLANT_ID = 'G182' THEN X.BLOCK_QTY
                                                        ELSE CASE WHEN X.BLOCK_QTY > X.LONG_QTY THEN X.BLOCK_QTY
                                                                  WHEN X.BLOCK_QTY < X.LONG_QTY THEN X.LONG_QTY
                                                                  WHEN X.BLOCK_QTY = X.LONG_QTY THEN X.BLOCK_QTY
                                                             END
                                                   END AS AVAILABLE_QTY  /* STOCK_QTY - BLOCK_QTY - LONG_QTY , 단 BLOCK_QTY , LONG_QTY 둘다 있으면, 큰수를 적용 */
                                   , X.AVAILABLE_QTY AS AVAILABLE_QTY_ORIGIN
                                   , X.NON_QC_QTY AS NON_QC_QTY
                                   , X.ALLOCATION_QTY AS ALLOCATION_QTY
                                   , X.BLOCK_QTY AS BLOCK_QTY
                                   , X.PACKING_QTY AS PACKING_QTY
                                   , X.MOVING_QTY AS MOVING_QTY
                                   , X.RCVLOC_QTY AS RCVLOC_QTY
                                   , X.EXPIRATION_QTY AS EXPIRATION_QTY
                                   , X.LONG_QTY AS LONG_QTY
                                   , X.PROD_GROUP AS PROD_GROUP
                                   , NVL(X.LOT_ID, '-') AS LOT_ID
                                   , V.PLANT_ID AS PLANT_ID
                                   , NVL(X.GRADE, '-') AS GRADE
                                   , NVL(X.PACKING_STATUS, '-') AS PACKING_STATUS
                                   , NVL(X.STOCK_STATUS, '-') AS STOCK_STATUS
                                   , NVL(X.STORAGE_ID, '-') AS STORAGE_ID
                                   , NVL(X.CUSTOMER_CODE, '-') AS CUSTOMER_CODE
                                   , X.CUSTOMER_NAME AS CUSTOMER_NAME
                                   , NVL(X.LOT_DATE, '-') AS LOT_DATE
                                   , NVL(X.SOC, '-') AS SOC
                                   , NVL(X.CAPACITY_GRADE, '-') AS CAPACITY_GRADE
                                   , X.PROD_GROUP AS ORIGIN_FROM_DIVISION_ID
                                   , 'OWMS I/F' AS CREATED_BY
                                   , X.CREATION_DATE AS CREATION_DATE
                                   , 'OWMS I/F' AS LAST_UPDATED_BY
                                   , X.IF_RCV_DATE AS LAST_UPDATE_DATE
                                   , X.ATTRIBUTE1 AS ATTRIBUTE1
                                   , X.ATTRIBUTE2 AS ATTRIBUTE2
                                   , X.ATTRIBUTE3 AS ATTRIBUTE3
                                   , X.ATTRIBUTE4 AS ATTRIBUTE4
                                   , X.ATTRIBUTE5 AS ATTRIBUTE5
                                   , X.ATTRIBUTE6 AS ATTRIBUTE6
                                   , X.ATTRIBUTE7 AS ATTRIBUTE7
                                   , X.ATTRIBUTE8 AS ATTRIBUTE8
                                   , X.ATTRIBUTE9 AS ATTRIBUTE9
                                   , X.ATTRIBUTE10 AS ATTRIBUTE10
                                FROM GT_TMP_XIF_OWMS_STOCK_R X
                                JOIN SCM_MST_SITE C
                                  ON X.PLANT_ID        = C.PLANT_ID
                                 AND X.PROD_GROUP      = C.DIVISION_ID
                                 AND C.COMPANY_ID      = C1.COMPANY_ID
                                 AND C.SITE_TYPE       = 'PLANT'
                                 AND C.OPERATION_GROUP = CASE WHEN X.STORAGE_ID IN (SELECT COLUMN_VALUE
                                                                                     FROM TABLE(FN_LIST_LOOKUP_VALUE('PR_SSP_PLN_SHIP_PLAN_CUTOFF', 'AS_STORAGE'))) THEN 'W'
                                                             ELSE FN_GET_ITEM_OPERATION_GROUP(X.PROD_GROUP, X.ITEM_ID)
                                                        END
                               INNER JOIN SCM_MST_SITE V
                                  ON C.SCM_SITE_ID = V.ATTRIBUTE9
                                 AND V.SITE_TYPE   = 'PLANT'
                                 AND V.VALID_YN    = 'Y'
                               WHERE 1 = 1
                                 AND X.MASTER_IF_SEQ = C2.MASTER_IF_SEQ
                                 AND X.ATTRIBUTE5    = C1.COMPANY_ID
                                 AND X.ATTRIBUTE6   <> '0'
                              /* END [E20260811-000711] */
                          ) B
                    ON ( A.CUTOFF_DATE     = B.CUTOFF_DATE
                     AND A.DIVISION_ID     = B.DIVISION_ID
                     AND A.ITEM_ID         = B.ITEM_ID
                     AND A.PLANT_ID        = B.PLANT_ID
                     AND A.PALLET_ID       = B.PALLET_ID
                     AND A.PROD_GROUP      = B.PROD_GROUP
                     AND A.LOT_ID          = B.LOT_ID
                     AND A.PLANT_ID        = B.PLANT_ID
                     AND A.GRADE           = B.GRADE
                     AND A.PACKING_STATUS  = B.PACKING_STATUS
                     AND A.STOCK_STATUS    = B.STOCK_STATUS
                     AND A.STORAGE_ID      = B.STORAGE_ID
                     AND A.CUSTOMER_CODE   = B.CUSTOMER_CODE
                     AND A.LOT_DATE        = B.LOT_DATE
                     AND A.SOC             = B.SOC
                     AND A.CAPACITY_GRADE  = B.CAPACITY_GRADE )
                    WHEN MATCHED THEN
                    UPDATE
                       SET STOCK_QTY             = B.STOCK_QTY
                         , AVAILABLE_QTY         = B.AVAILABLE_QTY
                         , AVAILABLE_QTY_ORIGIN  = B.AVAILABLE_QTY_ORIGIN
                         , NON_QC_QTY            = B.NON_QC_QTY
                         , ALLOCATION_QTY        = B.ALLOCATION_QTY
                         , BLOCK_QTY             = B.BLOCK_QTY
                         , PACKING_QTY           = B.PACKING_QTY
                         , MOVING_QTY            = B.MOVING_QTY
                         , RCVLOC_QTY            = B.RCVLOC_QTY
                         , EXPIRATION_QTY        = B.EXPIRATION_QTY
                         , LONG_QTY              = B.LONG_QTY
                         , LAST_UPDATE_DATE      = SYSDATE
                         , ATTRIBUTE1            = B.ATTRIBUTE1
                         , ATTRIBUTE2            = B.ATTRIBUTE2
                         , ATTRIBUTE3            = B.ATTRIBUTE3
                         , ATTRIBUTE4            = B.ATTRIBUTE4
                         , ATTRIBUTE5            = B.ATTRIBUTE5
                         , ATTRIBUTE6            = B.ATTRIBUTE6
                         , ATTRIBUTE7            = B.ATTRIBUTE7
                         , ATTRIBUTE8            = B.ATTRIBUTE8
                         , ATTRIBUTE9            = B.ATTRIBUTE9
                         , ATTRIBUTE10           = B.ATTRIBUTE10
                    WHEN NOT MATCHED THEN
                    INSERT
                         ( CUTOFF_DATE  /* [C20200601-000370] 컬럼추가 */
                         , DIVISION_ID
                         , ITEM_ID
                         , PALLET_ID
                         , STOCK_QTY
                         , AVAILABLE_QTY  /* STOCK_QTY */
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
                    VALUES ( B.CUTOFF_DATE
                         , B.DIVISION_ID
                         , B.ITEM_ID
                         , B.PALLET_ID
                         , B.STOCK_QTY
                         , B.AVAILABLE_QTY
                         , B.AVAILABLE_QTY_ORIGIN
                         , B.NON_QC_QTY
                         , B.ALLOCATION_QTY
                         , B.BLOCK_QTY
                         , B.PACKING_QTY
                         , B.MOVING_QTY
                         , B.RCVLOC_QTY
                         , B.EXPIRATION_QTY
                         , B.LONG_QTY
                         , B.PROD_GROUP
                         , B.LOT_ID
                         , B.PLANT_ID
                         , B.GRADE
                         , B.PACKING_STATUS
                         , B.STOCK_STATUS
                         , B.STORAGE_ID
                         , B.CUSTOMER_CODE
                         , B.CUSTOMER_NAME
                         , B.LOT_DATE
                         , B.SOC
                         , B.CAPACITY_GRADE
                         , B.ORIGIN_FROM_DIVISION_ID
                         , B.CREATED_BY
                         , B.CREATION_DATE
                         , B.LAST_UPDATED_BY
                         , B.LAST_UPDATE_DATE
                         , B.ATTRIBUTE1
                         , B.ATTRIBUTE2
                         , B.ATTRIBUTE3
                         , B.ATTRIBUTE4
                         , B.ATTRIBUTE5
                         , B.ATTRIBUTE6
                         , B.ATTRIBUTE7
                         , B.ATTRIBUTE8
                         , B.ATTRIBUTE9
                         , B.ATTRIBUTE10 );

                    /* 인터페이스 테이블 처리 완료 UPDATE */
                    UPDATE XIF_OWMS_STOCK_R_SN S
                       SET S.PROC_FLAG = 'Y'
                         , S.PROC_DATE = SYSDATE
                         , S.PROC_MSG  = 'S'
                     WHERE EXISTS (SELECT 1
                                     FROM GT_TMP_XIF_OWMS_STOCK_R T
                                    WHERE T.IF_SEQ = S.IF_SEQ);

                END LOOP;

                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5         = TO_CHAR(SYSDATE, 'YYYYMMDD')
                     , ATTRIBUTE1       = 'Y'
                     , LAST_UPDATED_BY  = V_BATCH_USER
                     , LAST_UPDATE_DATE = SYSDATE
                 WHERE 1 = 1
                   AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND SEGMENT1    = 'PLAN_AUTO'
                   AND SEGMENT2    = 'OWMS'
                   AND SEGMENT3    = '81_82'
                   AND SEGMENT4    = C1.COMPANY_ID
                   AND ATTRIBUTE1  = 'N';

                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5         = TO_CHAR(SYSDATE, 'YYYYMMDD')
                     , ATTRIBUTE1       = 'Y'
                     , LAST_UPDATED_BY  = V_BATCH_USER
                     , LAST_UPDATE_DATE = SYSDATE
                 WHERE 1 = 1
                   AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND SEGMENT1    = 'PLAN_40'
                   AND SEGMENT2    = 'OWMS'
                   AND SEGMENT3    = '40'
                   AND SEGMENT4    = C1.COMPANY_ID
                   AND ATTRIBUTE1  = 'N';

            END IF;

        END LOOP;

        /* IF data  삭제 (3일 이전 데이터 삭제) */
        DELETE
          FROM XIF_OWMS_STOCK_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 2;


        /* -[C20200601-000370] : SSP_DNM_OWMS_STOCK 테이블 30일 이전 데이터 삭제 */
        DELETE
          FROM SSP_DNM_OWMS_STOCK
         WHERE TO_CHAR(CREATION_DATE, 'YYYYMMDD') < TO_CHAR(SYSDATE - 30, 'YYYYMMDD');  /* 30일 이전 데이터 삭제 */

        /* - SSP_ANL_OWMS_STOCK_C2 테이블 3달 이전 데이터 삭제 */
        /* DELETE */
        /*   FROM SSP_ANL_OWMS_STOCK_C2 */
        /*  WHERE CONVERT(char(8), CREATION_DATE, 112) < CONVERT(VARCHAR, DATEADD(M, -3, GETDATE()) ,112) -- 3달 이전 데이터 삭제 */

        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */


        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG (As-Is CATCH 흡수: RAISERROR/THROW 없음, return -1 -> RAISE 없이 RETURN으로 END 로그 미도달) */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    V_SEC       := ROUND((SYSDATE - V_START_TIME) * 86400);

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(V_SEC / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(V_SEC / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(V_SEC, 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

END;