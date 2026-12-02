PROCEDURE PR_SSP_XIF_OWMS_STOCK_REST_R
/*
 * Program ID   : [PR_SSP_XIF_OWMS_STOCK_REST_R]
 * Description  : OWMS 재고 정보 I/F 수신 반영(Every 5 Min) 한개의 그룹 전송 처리후 나머지 그룹 처리 안되는 문제 해결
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
 * 2024.01.01   SSP Pjt.       같은 법인(ex:GM1,GM2)이어도 공장마다 인터페이스 수신 주기 달라서 별도 처리
 * 2026.07.16   강주용         [E20260716-001394] ESUC 법인 출하계획 간헐적 CUTOFF 미생성 개선
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 * 2026.10.29   ZIONEX         [PJ202650304] AS-IS E20260730-001507 반영 — 가상 Plant PLANT_ID 치환·가상맵 조인·가상 Site 행 추가 (담당자 요청 10/29)
 *===================================================================================================
 *  - DECLARE CURSOR / FETCH / WHILE @@FETCH_STATUS -> 커서 FOR 루프(종료·해제 자동)
 *  - UPDATE ... FROM JOIN  -> 상관 UPDATE + EXISTS (ORA-38104 회피)
 */
AS

    /* LOG 용 변수 설정 */
    V_BATCH_USER            VARCHAR2(150 CHAR)  := 'ssp_batch';
    V_PROGRAM_NAME          VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_OWMS_STOCK_REST_R';
    V_LOG_TYPE              VARCHAR2(30 CHAR);                                   /* START/END/ERROR/... */
    N_LOG_COUNT             NUMBER              := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);                                  /* ▶ 상세설명 */
    V_TABLE_ID              VARCHAR2(150 CHAR)  := 'SSP_DNM_OWMS_STOCK';         /* ▶ 테이블 필수 */
    D_EVENT_DATE            DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME            DATE                := SYSDATE;
    V_EXEC_TIME             VARCHAR2(10 CHAR)   := '';                           /* '[00:00]'; */

    /* V_MASTER_IF_SEQ  VARCHAR2(4000 CHAR) := '';   -- 원본 주석 DECLARE 보존(@v_master_if_seq) */
    V_COUNT                 NUMBER              := 0;
    V_CNT                   NUMBER              := 0;
    V_COMPANY_ID            VARCHAR2(30 CHAR)   := '';

    V_PLAN_START_YYYYMMDD   VARCHAR2(30 CHAR)   := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_CUTOFF_DATE           VARCHAR2(30 CHAR)   := TO_CHAR(SYSDATE - 1, 'YYYYMMDD');
    V_G670                  VARCHAR2(20 CHAR);
    V_G673                  VARCHAR2(20 CHAR);
    V_S_CNT                 NUMBER              := 0;
    V_TMP_CUTOFF_DATE       VARCHAR2(30 CHAR);


    V_STOCK_CNT             NUMBER;
    V_CUR_COMPANY_ID        VARCHAR2(30 CHAR);
    V_GROUP_SEQ             VARCHAR2(30 CHAR);
    V_IDX                   NUMBER;
    V_MASTER_IF_SEQ         VARCHAR2(4000 CHAR);                                 /* 원본 @master_if_seq VARCHAR(MAX) */

    V_SEG4                  VARCHAR2(30 CHAR);
    V_ERR_MSG               VARCHAR2(1000 CHAR);

    /* COMPANY 별 I/F 건수와 전송 대상 건수 체크 : 2021.02,04 */
    CURSOR CUR_OWMS_STOCK IS
    SELECT SUM(A.CHECK_CNT) AS STOCK_CNT
         , A.COMPANY_ID
         , A.GROUP_SEQ
      FROM (SELECT CASE WHEN B.IF_CNT = 0 THEN 0
                        WHEN B.IF_CNT IS NULL THEN 1
                        ELSE CASE WHEN A.IF_CNT <> B.IF_CNT THEN 1
                                  ELSE 0
                             END
                   END AS CHECK_CNT
                 , A.COMPANY_ID

                 , CASE WHEN A.COMPANY_ID IS NULL THEN NULL
                        ELSE A.COMPANY_ID || SUBSTR(A.GROUP_SEQ, 5, 6)
                   END AS GROUP_SEQ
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
                      FROM (SELECT A.ATTRIBUTE5            AS COMPANY_ID
                                 , A.MASTER_IF_SEQ         AS GROUP_SEQ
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
       AND A.COMPANY_ID = V_G670
     GROUP BY A.COMPANY_ID
            , A.GROUP_SEQ;

    /* CURSOR 선언 */
    CURSOR CUR_OWMS_R (P_COMPANY_ID IN VARCHAR2) IS
    SELECT MASTER_IF_SEQ
      FROM XIF_OWMS_STOCK_R_SN
     WHERE NVL(PROC_FLAG, 'N') = 'N'
       AND ATTRIBUTE5          = P_COMPANY_ID
     GROUP BY MASTER_IF_SEQ;

BEGIN

    V_G670 := FN_GET_LOOKUP_VALUE('PR_SSP_XIF_OWMS_STOCK_REST_R', 'G670');
    V_G673 := FN_GET_LOOKUP_VALUE('PR_SSP_XIF_OWMS_STOCK_REST_R', 'G673');

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_OWMS_STOCK INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);


    DELETE
      FROM GT_TMP_XIF_OWMS_STOCK_REST_R;

    BEGIN

        V_IDX := 0;   /* 死변수(원본 DECLARE @idx INT SET @idx = 0) */

        FOR R_STOCK IN CUR_OWMS_STOCK LOOP

            V_STOCK_CNT      := R_STOCK.STOCK_CNT;
            V_CUR_COMPANY_ID := R_STOCK.COMPANY_ID;
            V_GROUP_SEQ      := R_STOCK.GROUP_SEQ;


            SELECT MAX(A.SEGMENT4)
              INTO V_SEG4
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
             WHERE 1 = 1
               AND A.LOOKUP_TYPE    = 'IF_STOCK_CHECK'
               AND A.SEGMENT1       = 'PLAN_AUTO'
               AND A.SEGMENT2       = 'OWMS'
               AND A.SEGMENT3       = '81_82'
               AND A.SEGMENT4       = V_CUR_COMPANY_ID
               AND A.SEGMENT5       = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND A.ATTRIBUTE1     = 'Y';

            IF V_SEG4 IS NOT NULL THEN
                V_COMPANY_ID := V_SEG4;
            END IF;


                FOR R_OWMS IN CUR_OWMS_R(V_CUR_COMPANY_ID) LOOP

                    /* START [E20260716-001394] ESUC 법인 출하계획 간헐적 CUTOFF 미생성 개선 */
                    V_TMP_CUTOFF_DATE := '';

                    SELECT MAX(A.ATTRIBUTE8)
                      INTO V_TMP_CUTOFF_DATE
                      FROM XIF_OWMS_STOCK_R_SN A
                     WHERE A.MASTER_IF_SEQ = R_OWMS.MASTER_IF_SEQ
                       AND A.ATTRIBUTE5    = V_CUR_COMPANY_ID;

                    /* 과거건 OR 당일건은 PR_SSP_XIF_OWMS_STOCK_R 에서 먼저 처리하고 추가 데이터만 처리 */
                    IF V_STOCK_CNT = 0 AND ( V_COMPANY_ID = V_G670 OR V_CUTOFF_DATE != V_TMP_CUTOFF_DATE ) THEN


                    V_MASTER_IF_SEQ := R_OWMS.MASTER_IF_SEQ;

                    DELETE
                      FROM GT_TMP_XIF_OWMS_STOCK_REST_R;

                    INSERT
                      INTO GT_TMP_XIF_OWMS_STOCK_REST_R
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
                    SELECT IF_SEQ
                         , MASTER_IF_SEQ
                         , IF_TYPE
                         , IF_ID
                         , IF_RCV_DATE
                         , PROC_FLAG
                         , PROC_DATE
                         , PROC_MSG
                         , TRIM(ITEM_ID) AS ITEM_ID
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
                         , ATTRIBUTE10
                      FROM XIF_OWMS_STOCK_R_SN
                     WHERE 1 = 1
                       AND NVL(PROC_FLAG, 'N') = 'N'
                       AND MASTER_IF_SEQ       = V_MASTER_IF_SEQ
                       AND ATTRIBUTE5          = V_CUR_COMPANY_ID
                       /* and STOCK_qty  > 0 -- 오류처리 임시 (20240724) */
                       ;

                    /* 법인 별 일 1회만 전송하기로했으나 이전과같이 여러번 올 경우 가정하고 */
                    /* master_if_seq 만 변경되고 동일한 데이터 들어올 경우 */
                    /* 수량,  master_if_seq  UPDATE 처리 */
                    MERGE INTO SSP_DNM_OWMS_STOCK A
                    USING (SELECT ATTRIBUTE8                AS CUTOFF_DATE                /* [C20200601-000370] 컬럼추가 */
                                , CASE WHEN FN_GET_ITEM_OPERATION_GROUP(PROD_GROUP, ITEM_ID) = 'E' THEN 'EE'
                                       ELSE PROD_GROUP
                                  END                       AS DIVISION_ID                /* EE는 사용되지 않음 */
                                , ITEM_ID                   AS ITEM_ID
                                , NVL(PALLET_ID, '-')       AS PALLET_ID
                                , STOCK_QTY                 AS STOCK_QTY
                                  /* STOCK_QTY - BLOCK_QTY - LONG_QTY , 단 BLOCK_QTY , LONG_QTY 둘다 있으면, 큰수를 적용, 남경의 경우 BLOCK_QTY만 제외 */
                                  /* G182의 경우는 STOCK_QTY - BLOCK_QTY 적용 (20190520 Requested by 지준혁) */
                                , STOCK_QTY - CASE WHEN PLANT_ID = 'G182' THEN BLOCK_QTY
                                                   ELSE CASE WHEN BLOCK_QTY > LONG_QTY THEN BLOCK_QTY
                                                             WHEN BLOCK_QTY < LONG_QTY THEN LONG_QTY
                                                             WHEN BLOCK_QTY = LONG_QTY THEN BLOCK_QTY
                                                        END
                                              END           AS AVAILABLE_QTY              /* STOCK_QTY - BLOCK_QTY - LONG_QTY , 단 BLOCK_QTY , LONG_QTY 둘다 있으면, 큰수를 적용 */
                                , AVAILABLE_QTY             AS AVAILABLE_QTY_ORIGIN
                                , NON_QC_QTY                AS NON_QC_QTY
                                , ALLOCATION_QTY            AS ALLOCATION_QTY
                                , BLOCK_QTY                 AS BLOCK_QTY
                                , PACKING_QTY               AS PACKING_QTY
                                , MOVING_QTY                AS MOVING_QTY
                                , RCVLOC_QTY                AS RCVLOC_QTY
                                , EXPIRATION_QTY            AS EXPIRATION_QTY
                                , LONG_QTY                  AS LONG_QTY
                                , PROD_GROUP                AS PROD_GROUP
                                , NVL(LOT_ID, '-')          AS LOT_ID
                                /* START [E20260730-001507] 원본, PLANT_ID AS PLANT_ID */
                                , NVL(V.VP_PLANT_ID, X.PLANT_ID) AS PLANT_ID
                                /* END [E20260730-001507] */
                                , NVL(GRADE, '-')           AS GRADE
                                , NVL(PACKING_STATUS, '-')  AS PACKING_STATUS
                                , NVL(STOCK_STATUS, '-')    AS STOCK_STATUS
                                , NVL(STORAGE_ID, '-')      AS STORAGE_ID
                                , NVL(CUSTOMER_CODE, '-')   AS CUSTOMER_CODE
                                , CUSTOMER_NAME             AS CUSTOMER_NAME
                                , NVL(LOT_DATE, '-')        AS LOT_DATE
                                , NVL(SOC, '-')             AS SOC
                                , NVL(CAPACITY_GRADE, '-')  AS CAPACITY_GRADE
                                , PROD_GROUP                AS ORIGIN_FROM_DIVISION_ID
                                , 'OWMS I/F'                AS CREATED_BY
                                , CREATION_DATE             AS CREATION_DATE
                                , 'OWMS I/F'                AS LAST_UPDATED_BY
                                , IF_RCV_DATE               AS LAST_UPDATE_DATE
                                  /* [C20200603-000259] 과거 MASTER_IF_SEQ 와 신규 MASTER_IF_SEQ 다르면 삭제 하는 로직이 있었으나 필요없음으로 제외 처리 하고
                                       OQC Reqno (ATTRIBUTE1)와 Volvo Accu (ATTRIBUTE2) 로 대체

                                  */
                                , ATTRIBUTE1                AS ATTRIBUTE1
                                , ATTRIBUTE2                AS ATTRIBUTE2
                                , ATTRIBUTE3                AS ATTRIBUTE3
                                , ATTRIBUTE4                AS ATTRIBUTE4
                                , ATTRIBUTE5                AS ATTRIBUTE5
                                , ATTRIBUTE6                AS ATTRIBUTE6
                                , ATTRIBUTE7                AS ATTRIBUTE7
                                , ATTRIBUTE8                AS ATTRIBUTE8
                                , ATTRIBUTE9                AS ATTRIBUTE9
                                , ATTRIBUTE10               AS ATTRIBUTE10
                             /* START [E20260730-001507] - 82 DIVISION 에 가상플랜트 대상 처리용 */
                             FROM GT_TMP_XIF_OWMS_STOCK_REST_R X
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
                              AND V.VP_COMPANY_ID   = V_CUR_COMPANY_ID
                              AND V.OPERATION_GROUP = CASE WHEN LK.AS_STORAGE_ID IS NOT NULL THEN 'W'
                                                          ELSE FN_GET_ITEM_OPERATION_GROUP(X.PROD_GROUP, X.ITEM_ID)
                                                     END
                             /* END [E20260730-001507] */
                            WHERE 1 = 1
                              AND MASTER_IF_SEQ = V_MASTER_IF_SEQ
                              AND ATTRIBUTE5    = V_CUR_COMPANY_ID
                              AND ATTRIBUTE6   <> '0'
                              /* START [E20260730-001507] 실 Plant 재고를 연결된 가상 Site(SCM_MST_SITE.ATTRIBUTE9)로 한 줄 더 */
                              UNION ALL
                              SELECT X.ATTRIBUTE8 AS CUTOFF_DATE  /* [C20200601-000370] 컬럼추가 */
                                   , CASE WHEN FN_GET_ITEM_OPERATION_GROUP(X.PROD_GROUP, X.ITEM_ID) = 'E' THEN 'EE' ELSE X.PROD_GROUP END AS DIVISION_ID  /* EE는 사용되지 않음 */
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
                                   , NVL(V.PLANT_ID, X.PLANT_ID) AS PLANT_ID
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
                                FROM GT_TMP_XIF_OWMS_STOCK_REST_R X
                                JOIN SCM_MST_SITE C
                                  ON X.PLANT_ID        = C.PLANT_ID
                                 AND X.PROD_GROUP      = C.DIVISION_ID
                                 AND C.COMPANY_ID      = V_CUR_COMPANY_ID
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
                                 AND X.MASTER_IF_SEQ = V_MASTER_IF_SEQ
                                 AND X.ATTRIBUTE5    = V_CUR_COMPANY_ID
                                 AND X.ATTRIBUTE6   <> '0'
                              /* END [E20260730-001507] */
                          ) B
                       ON (A.CUTOFF_DATE      = B.CUTOFF_DATE
                       AND A.DIVISION_ID      = B.DIVISION_ID
                       AND A.ITEM_ID          = B.ITEM_ID
                       AND A.PLANT_ID         = B.PLANT_ID
                       AND A.PALLET_ID        = B.PALLET_ID
                       AND A.PROD_GROUP       = B.PROD_GROUP
                       AND A.LOT_ID           = B.LOT_ID
                       AND A.PLANT_ID         = B.PLANT_ID
                       AND A.GRADE            = B.GRADE
                       AND A.PACKING_STATUS   = B.PACKING_STATUS
                       AND A.STOCK_STATUS     = B.STOCK_STATUS
                       AND A.STORAGE_ID       = B.STORAGE_ID
                       AND A.CUSTOMER_CODE    = B.CUSTOMER_CODE
                       AND A.LOT_DATE         = B.LOT_DATE
                       AND A.SOC              = B.SOC
                       AND A.CAPACITY_GRADE   = B.CAPACITY_GRADE)
                    WHEN MATCHED THEN
                    UPDATE
                       SET STOCK_QTY            = B.STOCK_QTY
                         , AVAILABLE_QTY        = B.AVAILABLE_QTY
                         , AVAILABLE_QTY_ORIGIN = B.AVAILABLE_QTY_ORIGIN
                         , NON_QC_QTY           = B.NON_QC_QTY
                         , ALLOCATION_QTY       = B.ALLOCATION_QTY
                         , BLOCK_QTY            = B.BLOCK_QTY
                         , PACKING_QTY          = B.PACKING_QTY
                         , MOVING_QTY           = B.MOVING_QTY
                         , RCVLOC_QTY           = B.RCVLOC_QTY
                         , EXPIRATION_QTY       = B.EXPIRATION_QTY
                         , LONG_QTY             = B.LONG_QTY
                         , LAST_UPDATE_DATE     = SYSDATE
                         , ATTRIBUTE1           = B.ATTRIBUTE1
                         , ATTRIBUTE2           = B.ATTRIBUTE2
                         , ATTRIBUTE3           = B.ATTRIBUTE3
                         , ATTRIBUTE4           = B.ATTRIBUTE4
                         , ATTRIBUTE5           = B.ATTRIBUTE5
                         , ATTRIBUTE6           = B.ATTRIBUTE6
                         , ATTRIBUTE7           = B.ATTRIBUTE7
                         , ATTRIBUTE8           = B.ATTRIBUTE8
                         , ATTRIBUTE9           = B.ATTRIBUTE9
                         , ATTRIBUTE10          = B.ATTRIBUTE10
                    WHEN NOT MATCHED THEN
                    INSERT
                         ( CUTOFF_DATE                                           /* [C20200601-000370] 컬럼추가 */
                         , DIVISION_ID
                         , ITEM_ID
                         , PALLET_ID
                         , STOCK_QTY
                         , AVAILABLE_QTY                                         /* STOCK_QTY */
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
                    /* 원본 UPDATE S ... FROM XIF_OWMS_STOCK_R_SN S JOIN #tmp T ON S.IF_SEQ = T.IF_SEQ → 상관 EXISTS */
                    UPDATE XIF_OWMS_STOCK_R_SN S
                       SET S.PROC_FLAG = 'Y'
                         , S.PROC_DATE = SYSDATE
                         , S.PROC_MSG  = 'S'
                     WHERE EXISTS (SELECT 1
                                     FROM GT_TMP_XIF_OWMS_STOCK_REST_R T
                                    WHERE T.IF_SEQ = S.IF_SEQ);

                    /* GM2 사이트의 경우, G670법인과의 인터페이스 주기가 달라서 cutoff시 별도 작업 */
                    SELECT COUNT(*)
                      INTO V_S_CNT
                      FROM SSP_ANL_OWMS_STOCK_C2 C
                         , SCM_MST_SITE          S
                     WHERE S.DIVISION_ID          = C.DIVISION_ID
                       AND S.PLANT_ID             = C.PLANT_ID
                       AND S.SITE_TYPE            = 'PLANT'
                       AND S.COMPANY_ID           = V_COMPANY_ID
                       AND C.PLAN_START_YYYYMMDD  = V_PLAN_START_YYYYMMDD
                       AND C.CUTOFF_DATE          = V_CUTOFF_DATE
                       /* AND C.ITEM_ID = 'ACEN4101I-A1-210' */
                       AND C.PLANT_ID             = V_G673;

                    IF V_S_CNT = 0 THEN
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
                        SELECT V_CUTOFF_DATE AS CUTOFF_DATE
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
                             , 'ssp_batch'                                       /* O.LAST_UPDATED_BY */
                             , SYSDATE                                           /* O.LAST_UPDATE_DATE */
                          FROM SSP_DNM_OWMS_STOCK O
                             , SCM_MST_SITE       S
                         WHERE S.DIVISION_ID      = O.DIVISION_ID
                           AND S.PLANT_ID         = O.PLANT_ID
                           AND S.OPERATION_GROUP  = CASE WHEN O.STORAGE_ID IN (SELECT COLUMN_VALUE
                                                                                 FROM TABLE(FN_LIST_LOOKUP_VALUE('PR_SSP_PLN_SHIP_PLAN_CUTOFF', 'AS_STORAGE'))) THEN 'W'
                                                         ELSE FN_GET_ITEM_OPERATION_GROUP(O.DIVISION_ID, O.ITEM_ID)
                                                    END
                           AND S.SITE_TYPE        = 'PLANT'
                           AND S.COMPANY_ID       = V_COMPANY_ID
                           AND O.CUTOFF_DATE      = V_CUTOFF_DATE
                           /* AND O.ITEM_ID = 'ACEN4101I-A1-210' */
                           AND O.PLANT_ID         = V_G673;
                    END IF;

                    END IF;
                END LOOP;


        END LOOP;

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

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                           , P_LOG_TYPE     => V_LOG_TYPE
                           , P_LOG_COUNT    => N_LOG_COUNT
                           , P_LOG_MESSAGE  => V_LOG_MESSAGE
                           , P_DESCRIPTION  => V_DESCRIPTION
                           , P_EVENT_DATE   => D_EVENT_DATE
                           , P_USER_ID      => V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;


            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_ERR_MSG     := SUBSTR(SQLERRM, 1, 1000);
            V_LOG_MESSAGE := V_ERR_MSG;

            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || LPAD(NVL(REGEXP_SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 'line ([0-9]+)', 1, 1, NULL, 1), '0'), 10);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                               , P_LOG_TYPE     => V_LOG_TYPE
                               , P_LOG_COUNT    => N_LOG_COUNT
                               , P_LOG_MESSAGE  => V_LOG_MESSAGE
                               , P_DESCRIPTION  => V_DESCRIPTION
                               , P_EVENT_DATE   => D_EVENT_DATE
                               , P_USER_ID      => V_BATCH_USER);
/*          PRINT @@ERROR */

            DELETE
              FROM GT_TMP_XIF_OWMS_STOCK_REST_R;

            RETURN;

    END;

     /* 임시 운영반영시에 주석처리 할것. */

     V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60))) > 2 THEN NULL
                         ELSE LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0') || ':' ||
                              LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0')
                    END;


    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);


    DELETE
      FROM GT_TMP_XIF_OWMS_STOCK_REST_R;

    RETURN;

END;