PROCEDURE         PR_SCP_ANL_PSI_PRODUCTION
(
      P_PLAN_CYCLE           VARCHAR2
    , P_PLAN_START_YYYYMMDD  VARCHAR2
    , P_PLAN_ID              VARCHAR2
    , P_MODELING_ID          VARCHAR2
    , P_SEQ                  VARCHAR2
    , P_PLAN_TYPE            VARCHAR2
    , P_MASTER_ID            VARCHAR2
    , P_DIVISION_ID          VARCHAR2
    , P_ENGINE_PLAN_ID       VARCHAR2
    , P_USER_ID              VARCHAR2 DEFAULT 'scp_batch'
    , O_RETURN OUT NUMBER  /* 원본 RETURN 값(-1/1) → OUT 인자 */
)
AS
/*
 * Program ID   : PR_SCP_ANL_PSI_PRODUCTION
 * Description  : PR_SCP_ANL_CREATE_DATA 에서 호출함.
 * OutTable     :
 * Execute      : EXEC PR_SCP_ANL_PSI_PRODUCTION      @p_division_id         = '81'
 *                                                    ,@p_plan_start_yyyymmdd = '20180528'
 *                                                    ,@p_plan_type           = 'PR'
 *                                                    ,@p_seq                 = '2'
 *                                                    ,@p_engine_plan_id      = '1028::PR::2'
 *                                                    ,@p_master_id           = '81::WEEKLY'
 *                                                    ,@p_user_id             = 'kth'
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.03.05   KTH         Initial Release PJ20170278 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018.04.19   YYDOK       PLANT_ONHAND.STOCK_TYPE 변경사항 반영.
 * 2018.04.30   YYDOK       PLANT_ONHAND.STOCK_TYPE 변경사항 반영.(FOR_STOCKPLAN)
 * 2018.05.08   KTH         ACTIVATE_PROGRESS,MODEL_INVENTORY 변경사항 반영
 * 2018.05.16   KTH         DIO 추가
 * 2018.05.21   KTH         Weekly 구간의 Balance 로직 변경, 주의 마지막 일자로 이동 주석처리
 * 2018.05.23   KTH         전체 DIVISION_ID, FROM_SITE,ITEM_ID별 QTY가 0 인 데이터  삭제
 * 2018.06.01   YYDOK       PACKER 생산계획 미생성오류 보완(라인 '-'제외->코멘트처리(팩커라인은 '-'임) 활성화공정 F1000,F6000 제외
 * 2018.06.05   KTH         CHAR_AVAILABLE  (특성완료)= ('FORMED')   추가
 * 2018.06.21   KTH         52주 364일 제한 로직 추가 AND YYYYMMDD < CONVERT(VARCHAR,DATEADD(D,364,CONVERT(DATETIME,@p_plan_start_yyyymmdd,112)),112)
 * 2018.07.03   KTH         전극 SCP 반영(ORIGIN_FROM_DIVISION_ID,ORIGIN_TO_DIVISION_ID,ELECTRODE_TYPE) 추가
 * 2018.07.04   KTH         SCP_MST_FINAL_ITEM_V로 변경
 * 2018.07.09   KTH         파라미터 변경 (PLN과 동일하게 변경)
 * 2018.07.13   KTH         TO_SITE가 '-' 일 경우 ORIGIN_TO_DIVISION_ID 조회 로직 추가
 * 2018.07.16   KTH         DIO ORIGIN_TO_DIVISION 로직 변경
 * 2018.08.09   KTH         0 채움로직 변경
 * 2018.08.14   KTH         소형후공정 CELL Model inventory Balance  보정 로직반영( 전일 EOH - 출하sum + PSI_TYPE ='P' (OPERATION_GROUP ='A' AND SUBSTRING(ITEM_ID,1,2) IN ('MI','MD','MT') ))
 * 2018.08.27   KTH         소형후공정 CELL Model MODEL_INVENTORY 로직 수정(YY.DIVISION_ID = '40' AND SUBSTRING(YY.ITEM_ID,1,2) IN ('MI','MD','MT') )
 * 2018.08.30   KTH         전극,팩 EOH 재고 입력시 (A.OPERATION_GROUP       <> 'A' ) 조건 추가
 * 2018.09.11   KTH         소형사업부(40)에 대해서는 SHIPMENT를 출하지별로 여러라인으로 표현하지 않고 '-' 로 합계 표시 반영
 * 2018.11.09   KTH         소형사업부(40)에 대해서는 SHIPMENT를 출하지별로 '-' 해제
 * 2018.11.12   KTH         소형사업부(40)  사내 TCO 가상 출하 추가, TCO_CELL_YN 로직 반영
 * 2018.11.13   KTH         DIO로직변경(Formation Progress(ACTIVATE_PROGRESS)포함해서 계산)
 * 2018.11.19   KTH         Operation_ID(ATTRIBUTE9) 추가
 * 2018.11.26   KTH         UI SUBSUM 로직 반영
 * 2018.12.04   KTH         TCO 체크 로직 수정
 * 2018.12.05   KTH         ATTRIBUTE9 조건 변경
 * 2019.01.16   KTH         TEMPDB TABLE DROP 로직 추가
 * 2019.01.28   KTH         외주PACKER의 업체코드 조회 로직 수정
 * 2019.06.25   KSG         '3. 소형사업부(40)  사내 TCO 가상 출하' :  S로 P 생성 시 YYYYMMDD 기준을 END DATE 로 변경
 * 2020.11.04   KSW         PJ20202001 LG화학 전지. 공급 대응력 향상을 위한 SCM 관리 체계 개선 : RACK biz. 대응
 * 2020.11.13   KSW         생산계획이 누락되는 오류수정 (ex) QTY 값(flag) = 0 인 data를 삭제하는 로직에서 group by sum 할때 -값과 - 값이 아닌 결과갯수가 동일한 경우 삭제되는 오류
 * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응
 * 2021.10.12   KSW         PJ20214997 LGES SCP 신규 Biz, 공정 추가에 따른 모델링 개선 - 자동차 이면서 P5200 일 경우 ATTRIBUTE9에 OPERATION_ID 셋팅
 * 2021.11.11   sclee.lee   튜닝개선안에 따른 일부 쿼리 변경
 * 2021.12.03   KSW         일별 BOH 추가 (활성화 완료 수량이 포함된 수량으로 Model inventory 오류를 수정)
 * 2022.02.11   KSW         Model inventory AC_SUM 수량은 소형 사업부 일 경우만 일별 BOH 적용
 * 2022.03.22   KSW         JV GM 반영
 * 2022.06.27   sclee.lee   PJ20216891 Digital SCM 3 Level 가속화를 위한 개선 - isuzu관련 조회구문 변경
 * 2023.03.29   hrkim       PJ20230691R LGES SCM 역량 강화 위한 SCP 개선과제 이행 : HM JV 가상 사업부 추가 대응
 * 2023.07.25   hrkim       PJ20230691  LGES SCM 역량 강화 위한 SCP 개선과제 이행 : 활성화코드 분리 해외 오픈 대응
 * 2023.08.03   HRK         PJ20230692 SCM 역량 강화 위한 SCP 개선과제 이행 Phase2 : Model Inventory 보정 쿼리 셀모델 BOH 오류 수정
 *                            - P/S는 누적을 적용하는데, BOH는 전일 값을 적용하고 있음 (Y.BOH)
 *                            - plan_start_yyyymmdd의 BOH을 적용하도록 수정 (X.BOH)
 * 2026.07.06  ZIONEX  [PJ202650304]  NextSCM Migration
 * 2026.10.30   ZIONEX       [PJ202650304] 티라엔진 제거 - SCP_PLN_SHIPMENT_PLAN(+PEGGING) -> SCP_OPT_SHIPMENT_PLAN_V(+PEGGING_V) 교체
 * 2026.11.03   ZIONEX       [PJ202650304] 티라엔진 제거 - SCP_PLN_PRODUCTION_PLAN -> SCP_OPT_PRODUCTION_PLAN_V 교체 (2항 생산 PSI_TYPE='P' · 4.3항 ACTIVATE_COMPLETED)
 * 2026.11.10   ZIONEX       원본 RETURN 값(오류 -1 / 정상 1)을 O_RETURN OUT 인자로 복원 — 부르는 쪽이 원본 EXEC @ROWS = 처럼 받아 음수면 멈춤
 * 2026.11.12   ZIONEX       속도 개선(결과 동일 확인): 7.3 재고 소진일 계산을 임시 표를 한 번 조인해 가장 이른 날짜를 구하는 형태로 변경(바깥 행마다 임시 표를 두 번 다시 읽던 것을 없앰)
 * 2026.11.23   ZIONEX      [PJ202650304] 티라엔진 제거 : TH_ENG_BUCKET_INFO_SN(8곳) -> SCP_OPT_ENG_BUCKETS_SN 대체.
 *     P_ENGINE_PLAN_ID 는 OPT 엔진 PLAN_ID. P_MASTER_ID 주기부('81::WEEKLY' -> 'weekly') 버킷 목록이 계획에 없으면
 *     PHASE 기본 목록 'daily' 사용(현 SCP 계획 버킷은 daily 단일 적재). WEEK 전개는 daily 목록에서 자연 0건.
 */
    V_BATCH_USER    VARCHAR2(150 CHAR);
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := 'PR_SCP_ANL_PSI_PRODUCTION';
    V_LOG_TYPE      VARCHAR2(30 CHAR);
    N_LOG_COUNT     INTEGER := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);
    V_TABLE_ID      VARCHAR2(150 CHAR) := 'SCM_SYS_LOG_BATC';
    D_EVENT_DATE    DATE;
    V_START_TIME    DATE;
    V_EXEC_TIME     VARCHAR2(10 CHAR) := '';
    V_PET_DATE      VARCHAR2(12 CHAR) := '';
BEGIN
    /* [E20261210-DS2] 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비(2026-08-06 상시 지시) */
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';
    O_RETURN := 0;  /* 반환값 초기화 */
    V_BATCH_USER := P_USER_ID;

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SCP_ANL_PSI_PRODUCTION INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    /* 임시 실행시간 확인용 */
    V_START_TIME := SYSDATE;

    /* Plan End Date (+1) */
    BEGIN
        SELECT P.HORIZON_END_DATE
          INTO V_PET_DATE
          FROM SCM_MST_PLAN P
         WHERE P.DIVISION_ID = P_DIVISION_ID
           AND P.PLAN_ID     = P_PLAN_ID;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN V_PET_DATE := NULL;
    END;
    IF V_PET_DATE IS NOT NULL AND LENGTH(TRIM(V_PET_DATE)) = 8 THEN
        V_PET_DATE := TO_CHAR(TO_DATE(V_PET_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD');
    END IF;

    BEGIN

        DELETE FROM GT_PSIP_TMP;
        DELETE FROM GT_PSIP_TCO;
        DELETE FROM GT_PSIP_BOH;
        DELETE FROM GT_PSIP_BOHDAYS;
        DELETE FROM GT_PSIP_DIO1;
        DELETE FROM GT_PSIP_DIO2;
        DELETE FROM GT_PSIP_DIO3;  DELETE FROM GT_PSIP_ONHAND;  /* [E20261210-ONHANDGT] */

        /* ------------------------------------------------------------------------------- */
        /* 1. SHIPMENT 입력 - PSI_TYPE = 'S' */
        /* ------------------------------------------------------------------------------- */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
            , PSI_TYPE, PSI_VALUE, TO_SITE, PROD_LINE, YYYYMMDD, QTY, INVENTORY_TYPE
            , ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, TO_SITE_ORG )
        SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.FROM_SITE, A.ITEM_ID
             , 'S', A.TO_SITE, A.TO_SITE, '', A.YYYYMMDD, SUM(NVL(A.COMPLETE_QTY, 0)), ''
             , A.ORIGIN_FROM_DIVISION_ID, A.ORIGIN_TO_DIVISION_ID, A.ELECTRODE_TYPE, A.TO_SITE
          FROM SCP_OPT_SHIPMENT_PLAN_V A
         WHERE A.DIVISION_ID         = P_DIVISION_ID
           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND A.PLAN_TYPE           = P_PLAN_TYPE
           AND A.SEQ                 = P_SEQ
         GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.FROM_SITE, A.ITEM_ID
                , A.TO_SITE, A.YYYYMMDD, A.ORIGIN_FROM_DIVISION_ID, A.ORIGIN_TO_DIVISION_ID, A.ELECTRODE_TYPE;

        /* ------------------------------------------------------------------------------- */
        /* 2. PRODUCTION 입력 - PSI_TYPE = 'P' */
        /* SCP_PLAN_OPERATION 공정 + 외주PACKER 업체코드(FN_CHARINDEX_REV) + ISUZU(P5000) */
        /* ------------------------------------------------------------------------------- */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
            , PSI_TYPE, PSI_VALUE, TO_SITE, PROD_LINE, YYYYMMDD, QTY, INVENTORY_TYPE
            , ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, ATTRIBUTE7 )
        SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID
             , 'P', A.RESOURCE_ID, '', A.RESOURCE_ID, TO_CHAR(A.END_TIME, 'YYYYMMDD'), SUM(NVL(A.COMPLETE_QTY, 0)), ''
             , A.ORIGIN_DIVISION_ID, '', A.ELECTRODE_TYPE, A.ATTRIBUTE7
          FROM SCP_OPT_PRODUCTION_PLAN_V A
         WHERE A.DIVISION_ID         = P_DIVISION_ID
           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND A.PLAN_TYPE           = P_PLAN_TYPE
           AND A.SEQ                 = P_SEQ
           AND ( SUBSTR(A.OPERATION_ID, 1, 5) IN ( SELECT SEGMENT1
                                                     FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                                    WHERE LOOKUP_TYPE = 'SCP_PLAN_OPERATION'
                                                      AND VALID_YN    = 'Y' )
                 OR ( CASE WHEN INSTR(A.OPERATION_ID, '_') > 0
                           THEN SUBSTR(A.OPERATION_ID, 1, FN_CHARINDEX_REV(A.OPERATION_ID, '_', 0) - 1)
                           ELSE A.OPERATION_ID END )
                      IN ( SELECT PLANT_ID
                             FROM SCM_MST_SITE
                            WHERE SITE_TYPE = 'PLANT'
                              AND OSP_YN    = 'Y'
                              AND VALID_YN  = 'Y' )
                 OR ( SUBSTR(A.OPERATION_ID, 1, 5) = 'P5000'
                      AND EXISTS ( SELECT 1
                                     FROM SCM_MST_FINAL_ITEM_V A1
                                    INNER JOIN SCP_MST_FINAL_ITEM_V B1 ON A1.ITEM_ID = B1.ITEM_ID
                                    WHERE A1.ITEM_ID = A.ITEM_ID
                                      AND A1.IS_YN   = 'Y' ) ) )
           AND A.OPERATION_ID NOT IN ('F1000', 'F6000')
         GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID
                , A.RESOURCE_ID, TO_CHAR(A.END_TIME, 'YYYYMMDD'), A.ORIGIN_DIVISION_ID, A.ELECTRODE_TYPE, A.ATTRIBUTE7;

        /* ------------------------------------------------------------------------------- */
        /* 3. 소형사업부(40) 사내 TCO 가상 출하  (IF P_DIVISION_ID = '40') */
        /* ------------------------------------------------------------------------------- */
        IF P_DIVISION_ID = '40' THEN
            INSERT INTO GT_PSIP_TCO
                ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                , PSI_TYPE, PSI_VALUE, TO_SITE, PROD_LINE, YYYYMMDD, QTY, INVENTORY_TYPE
                , ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE )
            /* 3.1 사내 TCO 생산 => 동일 CELL SITE 소비(S). BOM CELL_ITEM_ID (D-TOP1: ORDER BY CHILD_ITEM_ID) */
            SELECT P.DIVISION_ID, P.PLAN_START_YYYYMMDD, P.PLAN_TYPE, P.SEQ, P.OPERATION_GROUP, P.FROM_SITE
                 , NVL( ( SELECT CHILD_ITEM_ID
                            FROM SCM_MST_MODEL_FINAL_ITEM_BOM_V
                           WHERE DIVISION_ID        = P.DIVISION_ID
                             AND MODEL_ID           = P.ITEM_ID
                             AND OPERATION_GROUP_ID = 'A'
                             AND CELL_TYPE          = CASE WHEN S.OSP_YN = 'Y' THEN 'CP' ELSE 'CA2' END
                           ORDER BY CHILD_ITEM_ID
                           FETCH FIRST 1 ROW ONLY ), '-' )
                 , 'S', P.FROM_SITE, P.TO_SITE, P.FROM_SITE, P.YYYYMMDD, P.QTY, '', '40', '40', P.ELECTRODE_TYPE
              FROM GT_PSIP_TMP P
             INNER JOIN SCP_MST_FINAL_ITEM F ON P.DIVISION_ID = F.DIVISION_ID AND P.ITEM_ID = F.ITEM_ID
                                            AND F.TCO_CELL_YN = 'Y' AND F.ATTRIBUTE8 = 'CP'
             INNER JOIN SCM_MST_SITE S ON P.DIVISION_ID = S.DIVISION_ID AND P.FROM_SITE = S.SCM_SITE_ID
                                     AND S.SCM_SITE_ID LIKE '%-A' AND S.SITE_TYPE = 'PLANT'
             WHERE P.PSI_TYPE = 'P'
            UNION ALL
            /* 3.2 외주OSP CELL SITE에서 사내로 출하 => 사내 CELL SITE 도착(P), 도착일자 기준 */
            SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.TO_SITE, A.ITEM_ID
                 , 'P', A.FROM_SITE, A.TO_SITE, A.TO_SITE, TO_CHAR(A.END_TIME, 'YYYYMMDD'), SUM(NVL(A.COMPLETE_QTY, 0))
                 , '', '40', '40', A.ELECTRODE_TYPE
              FROM SCP_OPT_SHIPMENT_PLAN_V A
             INNER JOIN SCP_MST_FINAL_ITEM F ON A.DIVISION_ID = F.DIVISION_ID AND A.ITEM_ID = F.ITEM_ID
                                            AND F.OPERATION_GROUP = 'A' AND F.TCO_CELL_YN = 'Y'
             INNER JOIN SCM_MST_SITE S ON A.DIVISION_ID = S.DIVISION_ID AND A.FROM_SITE = S.SCM_SITE_ID
                                     AND S.OSP_YN = 'Y' AND S.SCM_SITE_ID LIKE '%-A' AND S.SITE_TYPE = 'PLANT'
             INNER JOIN SCM_MST_SITE S1 ON A.DIVISION_ID = S1.DIVISION_ID AND A.TO_SITE = S1.SCM_SITE_ID
                                      AND S1.OSP_YN = 'N' AND S1.SCM_SITE_ID LIKE '%-A' AND S1.SITE_TYPE = 'PLANT'
             WHERE A.DIVISION_ID         = P_DIVISION_ID
               AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
               AND A.PLAN_TYPE           = P_PLAN_TYPE
               AND A.SEQ                 = P_SEQ
               AND A.TO_SITE             IS NOT NULL
             GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.FROM_SITE, A.ITEM_ID
                    , A.TO_SITE, TO_CHAR(A.END_TIME, 'YYYYMMDD'), A.ORIGIN_FROM_DIVISION_ID, A.ORIGIN_TO_DIVISION_ID, A.ELECTRODE_TYPE
            UNION ALL
            /* 3.3 사내에서 외주OSP CELL SITE로 출하 => 외주OSP CELL SITE 도착(P), 도착일자 기준 */
            SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.TO_SITE, A.ITEM_ID
                 , 'P', A.FROM_SITE, A.TO_SITE, A.TO_SITE, TO_CHAR(A.END_TIME, 'YYYYMMDD'), SUM(NVL(A.COMPLETE_QTY, 0))
                 , '', '40', '40', A.ELECTRODE_TYPE
              FROM SCP_OPT_SHIPMENT_PLAN_V A
             INNER JOIN SCP_MST_FINAL_ITEM F ON A.DIVISION_ID = F.DIVISION_ID AND A.ITEM_ID = F.ITEM_ID
                                            AND F.OPERATION_GROUP = 'A' AND F.TCO_CELL_YN = 'N'
             INNER JOIN SCM_MST_SITE S ON A.DIVISION_ID = S.DIVISION_ID AND A.FROM_SITE = S.SCM_SITE_ID
                                     AND S.OSP_YN = 'N' AND S.SCM_SITE_ID LIKE '%-A' AND S.SITE_TYPE = 'PLANT'
             INNER JOIN SCM_MST_SITE S1 ON A.DIVISION_ID = S1.DIVISION_ID AND A.TO_SITE = S1.SCM_SITE_ID
                                      AND S1.OSP_YN = 'Y' AND S1.SCM_SITE_ID LIKE '%-A' AND S1.SITE_TYPE = 'PLANT'
             WHERE A.DIVISION_ID         = P_DIVISION_ID
               AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
               AND A.PLAN_TYPE           = P_PLAN_TYPE
               AND A.SEQ                 = P_SEQ
               AND A.TO_SITE             IS NOT NULL
             GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.FROM_SITE, A.ITEM_ID
                    , A.TO_SITE, TO_CHAR(A.END_TIME, 'YYYYMMDD'), A.ORIGIN_FROM_DIVISION_ID, A.ORIGIN_TO_DIVISION_ID, A.ELECTRODE_TYPE;

            /* 외주/사내 TCO 생산 => 동일사이트 CELL 소비분을 본 테이블로 이관 */
            INSERT INTO GT_PSIP_TMP
                ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                , PSI_TYPE, PSI_VALUE, TO_SITE, PROD_LINE, YYYYMMDD, QTY, INVENTORY_TYPE
                , ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE )
            SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                 , PSI_TYPE, PSI_VALUE, TO_SITE, PROD_LINE, YYYYMMDD, QTY, INVENTORY_TYPE
                 , ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE
              FROM GT_PSIP_TCO;
        END IF;

        /* ------------------------------------------------------------------------------- */
        /* [E20261210-ONHANDGT] 재고 뷰 SCP_OPT_PLANT_ONHAND_V 를 4.1, 4.2, 4.4, 4.5, 6.1, 6.4 에서 같은 조건으로 6번 읽던 것을 GT_PSIP_ONHAND 에 한 번 담음. 뒤 문장의 조건, 집계는 원문 그대로 이 표에 적용함 */
        INSERT INTO GT_PSIP_ONHAND
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, SITE_ID, ITEM_ID, YYYYMMDD
            , STOCK_TYPE, PSI_BOH_QTY, PSI_EOH_QTY, ORIGIN_DIVISION_ID, ELECTRODE_TYPE )
        SELECT V.DIVISION_ID, V.PLAN_START_YYYYMMDD, V.PLAN_TYPE, V.SEQ, V.OPERATION_GROUP, V.SITE_ID, V.ITEM_ID, V.YYYYMMDD
             , V.STOCK_TYPE, V.PSI_BOH_QTY, V.PSI_EOH_QTY, V.ORIGIN_DIVISION_ID, V.ELECTRODE_TYPE
          FROM SCP_OPT_PLANT_ONHAND_V V
         WHERE V.DIVISION_ID         = P_DIVISION_ID
           AND V.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND V.PLAN_TYPE           = P_PLAN_TYPE
           AND V.SEQ                 = P_SEQ;

        /* 4. STOCK 입력 - PSI_TYPE = 'I'  (5종 UNION ALL) */
        /* I ACTIVATE_COMPLETED / I ACTIVATE_PROGRESS / I MODEL_INVENTORY / CHAR_AVAILABLE */
        /* ------------------------------------------------------------------------------- */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
            , PSI_TYPE, PSI_VALUE, TO_SITE, PROD_LINE, YYYYMMDD, QTY, INVENTORY_TYPE
            , ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE )
        /* 4.1 전극,팩 EOH 재고 */
        SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID
             , 'I', 'MODEL_INVENTORY', '', '', A.YYYYMMDD, SUM(NVL(A.PSI_EOH_QTY, 0)), 'I', A.ORIGIN_DIVISION_ID, '', A.ELECTRODE_TYPE
          FROM GT_PSIP_ONHAND A  /* [E20261210-ONHANDGT] 원문 SCP_OPT_PLANT_ONHAND_V */
         WHERE A.DIVISION_ID         = P_DIVISION_ID
           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND A.PLAN_TYPE           = P_PLAN_TYPE
           AND A.SEQ                 = P_SEQ
           AND A.SITE_ID             NOT LIKE '%-A'
           AND A.OPERATION_GROUP     <> 'A'
         GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID, A.YYYYMMDD, A.ORIGIN_DIVISION_ID, A.ELECTRODE_TYPE
        UNION ALL
        /* 4.2 셀 EOH 특성완료재고 (MODEL INVENTORY) = CHAR / A_MOVE_WH / A_OUT_WH */
        SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID
             , 'I', 'MODEL_INVENTORY', '', '', A.YYYYMMDD, SUM(NVL(A.PSI_EOH_QTY, 0)), 'I', A.ORIGIN_DIVISION_ID, '', A.ELECTRODE_TYPE
          FROM GT_PSIP_ONHAND A  /* [E20261210-ONHANDGT] 원문 SCP_OPT_PLANT_ONHAND_V */
         WHERE A.DIVISION_ID         = P_DIVISION_ID
           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND A.PLAN_TYPE           = P_PLAN_TYPE
           AND A.SEQ                 = P_SEQ
           AND A.STOCK_TYPE          IN ('CHAR', 'A_MOVE_WH', 'A_OUT_WH')
         GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID, A.YYYYMMDD, A.ORIGIN_DIVISION_ID, A.ELECTRODE_TYPE
        UNION ALL
        /* 4.3 셀 특성완료 생산계획 = F6000 생산계획 (ACTIVATE_COMPLETED) */
        SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID
             , 'I', 'ACTIVATE_COMPLETED', '', '', TO_CHAR(A.END_TIME, 'YYYYMMDD'), SUM(NVL(A.COMPLETE_QTY, 0)), 'C', A.ORIGIN_DIVISION_ID, '', A.ELECTRODE_TYPE
          FROM SCP_OPT_PRODUCTION_PLAN_V A
         WHERE A.DIVISION_ID         = P_DIVISION_ID
           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND A.PLAN_TYPE           = P_PLAN_TYPE
           AND A.SEQ                 = P_SEQ
           AND A.OPERATION_ID        = 'F6000'
         GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID, TO_CHAR(A.END_TIME, 'YYYYMMDD'), A.ORIGIN_DIVISION_ID, A.ELECTRODE_TYPE
        UNION ALL
        /* 4.4 셀 해당일자의 CHAR_AVAILABLE (특성완료) = ('FORMED') */
        SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID
             , 'I', 'CHAR_AVAILABLE', '', '', A.YYYYMMDD, SUM(NVL(A.PSI_EOH_QTY, 0)), 'P', A.ORIGIN_DIVISION_ID, '', A.ELECTRODE_TYPE
          FROM GT_PSIP_ONHAND A  /* [E20261210-ONHANDGT] 원문 SCP_OPT_PLANT_ONHAND_V */
         WHERE A.DIVISION_ID         = P_DIVISION_ID
           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND A.PLAN_TYPE           = P_PLAN_TYPE
           AND A.SEQ                 = P_SEQ
           AND A.STOCK_TYPE          = 'FORMED'
         GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID, A.YYYYMMDD, A.ORIGIN_DIVISION_ID, A.ELECTRODE_TYPE
        UNION ALL
        /* 4.5 셀 해당일자의 활성화진행중 (ASSM/FORMING/FORMED/CHARING/FOR_STOCKPLAN) */
        SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID
             , 'I', 'ACTIVATE_PROGRESS', '', '', A.YYYYMMDD, SUM(NVL(A.PSI_EOH_QTY, 0)), 'P', A.ORIGIN_DIVISION_ID, '', A.ELECTRODE_TYPE
          FROM GT_PSIP_ONHAND A  /* [E20261210-ONHANDGT] 원문 SCP_OPT_PLANT_ONHAND_V */
         WHERE A.DIVISION_ID         = P_DIVISION_ID
           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND A.PLAN_TYPE           = P_PLAN_TYPE
           AND A.SEQ                 = P_SEQ
           AND A.STOCK_TYPE          IN ('ASSM', 'FORMING', 'FORMED', 'CHARING', 'FOR_STOCKPLAN')
         GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.SITE_ID, A.ITEM_ID, A.YYYYMMDD, A.ORIGIN_DIVISION_ID, A.ELECTRODE_TYPE;

        /* ------------------------------------------------------------------------------- */
        /* 4.6 MEASURE별 짝 맞추기(zero-fill) : 버킷 일자(SCP_OPT_ENG_BUCKETS_SN) 기준 */
        /* ------------------------------------------------------------------------------- */
        /* 4.6.1 재고/생산 존재하나 출하 없는 경우 0으로 SHIPMENT 생성 */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'S', '', YYYYMMDD, 0.0, '', '', ''
          FROM ( /* [전환 2026-11-23] 티라엔진 제거 : 계획 버킷 목록을 OPT 엔진 입력에서 취득 (P_ENGINE_PLAN_ID = OPT PLAN_ID).
                    P_MASTER_ID 주기부('81::WEEKLY' -> 'weekly') 목록이 계획에 없으면 PHASE 기본 목록 'daily' 사용 */
                 SELECT START_DATE AS YYYYMMDD  /* 적재값이 YYYYMMDD 문자 */
                   FROM SCP_OPT_ENG_BUCKETS_SN
                  WHERE PLAN_ID     = P_ENGINE_PLAN_ID
                    AND BUCKET_NAME = NVL( ( SELECT MAX(IA.BUCKET_NAME)
                                                         FROM SCP_OPT_ENG_BUCKETS_SN IA
                                                        WHERE IA.PLAN_ID     = P_ENGINE_PLAN_ID
                                                          AND IA.BUCKET_NAME = LOWER(SUBSTR(P_MASTER_ID, INSTR(P_MASTER_ID, '::') + 2)) )
                                                   , 'daily' ) ) A
             , ( SELECT DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                   FROM GT_PSIP_TMP X
                  WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ
                    AND PSI_TYPE IN ('I', 'P')
                    AND NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                                      WHERE Z.DIVISION_ID = X.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = X.PLAN_START_YYYYMMDD
                                        AND Z.PLAN_TYPE = X.PLAN_TYPE AND Z.SEQ = X.SEQ AND Z.PSI_TYPE = 'S'
                                        AND Z.ITEM_ID = X.ITEM_ID AND Z.FROM_SITE = X.FROM_SITE ) ) B;

        /* 4.6.2 재고/출하 존재하나 생산 없는 경우 0으로 PRODUCTION 생성 */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'P', '', YYYYMMDD, 0.0, '', '', ''
          FROM ( /* [전환 2026-11-23] 티라엔진 제거 : 계획 버킷 목록을 OPT 엔진 입력에서 취득 (P_ENGINE_PLAN_ID = OPT PLAN_ID).
                    P_MASTER_ID 주기부('81::WEEKLY' -> 'weekly') 목록이 계획에 없으면 PHASE 기본 목록 'daily' 사용 */
                 SELECT START_DATE AS YYYYMMDD  /* 적재값이 YYYYMMDD 문자 */
                   FROM SCP_OPT_ENG_BUCKETS_SN
                  WHERE PLAN_ID     = P_ENGINE_PLAN_ID
                    AND BUCKET_NAME = NVL( ( SELECT MAX(IA.BUCKET_NAME)
                                                         FROM SCP_OPT_ENG_BUCKETS_SN IA
                                                        WHERE IA.PLAN_ID     = P_ENGINE_PLAN_ID
                                                          AND IA.BUCKET_NAME = LOWER(SUBSTR(P_MASTER_ID, INSTR(P_MASTER_ID, '::') + 2)) )
                                                   , 'daily' ) ) A
             , ( SELECT DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                   FROM GT_PSIP_TMP X
                  WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ
                    AND PSI_TYPE IN ('I', 'S')
                    AND NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                                      WHERE Z.DIVISION_ID = X.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = X.PLAN_START_YYYYMMDD
                                        AND Z.PLAN_TYPE = X.PLAN_TYPE AND Z.SEQ = X.SEQ AND Z.PSI_TYPE = 'P'
                                        AND Z.ITEM_ID = X.ITEM_ID AND Z.FROM_SITE = X.FROM_SITE ) ) B;

        /* 4.6.3 출하 존재하나 특정일자구간 출하 없는 경우 0으로 출하 생성 (TO_SITE 보존) */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE, TO_SITE_ORG )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, 0.0, '', '', '', TO_SITE
          FROM ( SELECT B.PSI_VALUE, B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, B.PSI_TYPE, A.YYYYMMDD, B.TO_SITE
                   FROM ( /* [전환 2026-11-23] 티라엔진 제거 : 계획 버킷 목록을 OPT 엔진 입력에서 취득 (P_ENGINE_PLAN_ID = OPT PLAN_ID).
                    P_MASTER_ID 주기부('81::WEEKLY' -> 'weekly') 목록이 계획에 없으면 PHASE 기본 목록 'daily' 사용 */
                 SELECT START_DATE AS YYYYMMDD  /* 적재값이 YYYYMMDD 문자 */
                   FROM SCP_OPT_ENG_BUCKETS_SN
                  WHERE PLAN_ID     = P_ENGINE_PLAN_ID
                    AND BUCKET_NAME = NVL( ( SELECT MAX(IA.BUCKET_NAME)
                                                         FROM SCP_OPT_ENG_BUCKETS_SN IA
                                                        WHERE IA.PLAN_ID     = P_ENGINE_PLAN_ID
                                                          AND IA.BUCKET_NAME = LOWER(SUBSTR(P_MASTER_ID, INSTR(P_MASTER_ID, '::') + 2)) )
                                                   , 'daily' ) ) A
                      , ( SELECT DISTINCT PSI_VALUE, DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, TO_SITE
                            FROM GT_PSIP_TMP X
                           WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ
                             AND PSI_TYPE = 'S' AND PSI_VALUE IS NOT NULL ) B ) SUB
         WHERE NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                             WHERE Z.DIVISION_ID = SUB.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                               AND Z.PLAN_TYPE = SUB.PLAN_TYPE AND Z.SEQ = SUB.SEQ AND Z.PSI_TYPE = SUB.PSI_TYPE
                               AND Z.ITEM_ID = SUB.ITEM_ID AND Z.FROM_SITE = SUB.FROM_SITE AND Z.PSI_VALUE = SUB.PSI_VALUE
                               AND Z.YYYYMMDD = SUB.YYYYMMDD AND Z.TO_SITE = SUB.TO_SITE );

        /* 4.6.4 생산 존재하나 특정일자구간 생산 없는 경우 0으로 생산 생성 */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, 0.0, '', '', ''
          FROM ( SELECT B.PSI_VALUE, B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, B.PSI_TYPE, A.YYYYMMDD
                   FROM ( /* [전환 2026-11-23] 티라엔진 제거 : 계획 버킷 목록을 OPT 엔진 입력에서 취득 (P_ENGINE_PLAN_ID = OPT PLAN_ID).
                    P_MASTER_ID 주기부('81::WEEKLY' -> 'weekly') 목록이 계획에 없으면 PHASE 기본 목록 'daily' 사용 */
                 SELECT START_DATE AS YYYYMMDD  /* 적재값이 YYYYMMDD 문자 */
                   FROM SCP_OPT_ENG_BUCKETS_SN
                  WHERE PLAN_ID     = P_ENGINE_PLAN_ID
                    AND BUCKET_NAME = NVL( ( SELECT MAX(IA.BUCKET_NAME)
                                                         FROM SCP_OPT_ENG_BUCKETS_SN IA
                                                        WHERE IA.PLAN_ID     = P_ENGINE_PLAN_ID
                                                          AND IA.BUCKET_NAME = LOWER(SUBSTR(P_MASTER_ID, INSTR(P_MASTER_ID, '::') + 2)) )
                                                   , 'daily' ) ) A
                      , ( SELECT DISTINCT PSI_VALUE, DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE
                            FROM GT_PSIP_TMP X
                           WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ
                             AND PSI_TYPE = 'P' AND PSI_VALUE IS NOT NULL ) B ) SUB
         WHERE NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                             WHERE Z.DIVISION_ID = SUB.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                               AND Z.PLAN_TYPE = SUB.PLAN_TYPE AND Z.SEQ = SUB.SEQ AND Z.PSI_TYPE = SUB.PSI_TYPE
                               AND Z.ITEM_ID = SUB.ITEM_ID AND Z.FROM_SITE = SUB.FROM_SITE AND Z.PSI_VALUE = SUB.PSI_VALUE AND Z.YYYYMMDD = SUB.YYYYMMDD );

        /* 4.6.5 셀(OP=A) 활성화완료계획 없으면 0으로 ACTIVATE_COMPLETED 생성 */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'I', 'ACTIVATE_COMPLETED', YYYYMMDD, 0.0, '', '', 'C'
          FROM ( SELECT B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, A.YYYYMMDD
                   FROM ( /* [전환 2026-11-23] 티라엔진 제거 : 계획 버킷 목록을 OPT 엔진 입력에서 취득 (P_ENGINE_PLAN_ID = OPT PLAN_ID).
                    P_MASTER_ID 주기부('81::WEEKLY' -> 'weekly') 목록이 계획에 없으면 PHASE 기본 목록 'daily' 사용 */
                 SELECT START_DATE AS YYYYMMDD  /* 적재값이 YYYYMMDD 문자 */
                   FROM SCP_OPT_ENG_BUCKETS_SN
                  WHERE PLAN_ID     = P_ENGINE_PLAN_ID
                    AND BUCKET_NAME = NVL( ( SELECT MAX(IA.BUCKET_NAME)
                                                         FROM SCP_OPT_ENG_BUCKETS_SN IA
                                                        WHERE IA.PLAN_ID     = P_ENGINE_PLAN_ID
                                                          AND IA.BUCKET_NAME = LOWER(SUBSTR(P_MASTER_ID, INSTR(P_MASTER_ID, '::') + 2)) )
                                                   , 'daily' ) ) A
                      , ( SELECT DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                            FROM GT_PSIP_TMP X
                           WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ
                             AND OPERATION_GROUP = 'A' ) B ) SUB
         WHERE NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                             WHERE Z.DIVISION_ID = SUB.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                               AND Z.PLAN_TYPE = SUB.PLAN_TYPE AND Z.SEQ = SUB.SEQ AND Z.PSI_TYPE = 'I'
                               AND Z.ITEM_ID = SUB.ITEM_ID AND Z.FROM_SITE = SUB.FROM_SITE AND Z.PSI_VALUE = 'ACTIVATE_COMPLETED' AND Z.YYYYMMDD = SUB.YYYYMMDD );

        /* 4.6.6 셀(OP=A) 활성화진행중 없으면 0으로 ACTIVATE_PROGRESS 생성 */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'I', 'ACTIVATE_PROGRESS', YYYYMMDD, 0.0, '', '', 'P'
          FROM ( SELECT B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, A.YYYYMMDD
                   FROM ( /* [전환 2026-11-23] 티라엔진 제거 : 계획 버킷 목록을 OPT 엔진 입력에서 취득 (P_ENGINE_PLAN_ID = OPT PLAN_ID).
                    P_MASTER_ID 주기부('81::WEEKLY' -> 'weekly') 목록이 계획에 없으면 PHASE 기본 목록 'daily' 사용 */
                 SELECT START_DATE AS YYYYMMDD  /* 적재값이 YYYYMMDD 문자 */
                   FROM SCP_OPT_ENG_BUCKETS_SN
                  WHERE PLAN_ID     = P_ENGINE_PLAN_ID
                    AND BUCKET_NAME = NVL( ( SELECT MAX(IA.BUCKET_NAME)
                                                         FROM SCP_OPT_ENG_BUCKETS_SN IA
                                                        WHERE IA.PLAN_ID     = P_ENGINE_PLAN_ID
                                                          AND IA.BUCKET_NAME = LOWER(SUBSTR(P_MASTER_ID, INSTR(P_MASTER_ID, '::') + 2)) )
                                                   , 'daily' ) ) A
                      , ( SELECT DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                            FROM GT_PSIP_TMP X
                           WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ
                             AND OPERATION_GROUP = 'A' ) B ) SUB
         WHERE NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                             WHERE Z.DIVISION_ID = SUB.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                               AND Z.PLAN_TYPE = SUB.PLAN_TYPE AND Z.SEQ = SUB.SEQ AND Z.PSI_TYPE = 'I'
                               AND Z.ITEM_ID = SUB.ITEM_ID AND Z.FROM_SITE = SUB.FROM_SITE AND Z.PSI_VALUE = 'ACTIVATE_PROGRESS' AND Z.YYYYMMDD = SUB.YYYYMMDD );

        /* 4.6.7 WEEKLY 구간 EOH(MODEL_INVENTORY,I) 엔진 미출력 날짜로 펼침 */
        /* [CHG-015] 원본 X.DIVISION_ID = @p_master_id(항상거짓) -> P_DIVISION_ID 교정(사용자 승인, 기능변경) */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.OPERATION_GROUP, A.FROM_SITE, A.ITEM_ID, A.PSI_TYPE, A.PSI_VALUE, B.BASIS_YYYYMMDD, A.QTY, '', '', 'I'
          FROM ( SELECT X.* FROM GT_PSIP_TMP X
                  WHERE X.DIVISION_ID = P_DIVISION_ID  /* [CHG-015] 원본 P_MASTER_ID */
                    AND X.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND X.PLAN_TYPE = P_PLAN_TYPE AND X.SEQ = P_SEQ
                    AND X.PSI_TYPE = 'I' AND X.INVENTORY_TYPE = 'I'
                    AND X.YYYYMMDD IN ( /* [전환 2026-11-23] 티라엔진 제거 : WEEK 버킷 = 복수 일자 구간 버킷(다음 버킷 시작일과 1일 초과 간격).
                                        종료일 = 다음 버킷 시작일, 마지막 버킷은 계획종료일+1(PLAN_MASTER 미등재 시 시작일+1) 보정.
                                        daily 단일 목록이면 결과 0건 = 일 단위 산출에는 주간 전개 불필요(기능 동치) */
                                     SELECT FW.YYYYMMDD
                                       FROM ( SELECT SW.START_DATE AS YYYYMMDD
                                                   , NVL( TO_DATE(LEAD(SW.START_DATE) OVER (ORDER BY SW.START_DATE), 'YYYYMMDD')
                                                        , NVL( ( SELECT TO_DATE(MW.PLAN_END_DATE, 'YYYYMMDD') + 1
                                                                   FROM SCP_OPT_ENG_PLAN_MASTER_SN MW
                                                                  WHERE MW.PLAN_ID = SW.PLAN_ID )
                                                             , TO_DATE(SW.START_DATE, 'YYYYMMDD') + 1 ) )
                                                     - TO_DATE(SW.START_DATE, 'YYYYMMDD') AS BUCKET_DAYS
                                                FROM SCP_OPT_ENG_BUCKETS_SN SW
                                               WHERE SW.PLAN_ID     = P_ENGINE_PLAN_ID
                                                 AND SW.BUCKET_NAME = NVL( ( SELECT MAX(FA.BUCKET_NAME)
                                                                               FROM SCP_OPT_ENG_BUCKETS_SN FA
                                                                              WHERE FA.PLAN_ID     = P_ENGINE_PLAN_ID
                                                                                AND FA.BUCKET_NAME = LOWER(SUBSTR(P_MASTER_ID, INSTR(P_MASTER_ID, '::') + 2)) )
                                                                          , 'daily' ) ) FW
                                      WHERE FW.BUCKET_DAYS > 1 ) ) A
             , ( /* [전환 2026-11-23] 티라엔진 제거 : WEEK 버킷 시작~종료(배타) 사이 일자 전개.
                    종료일 = 다음 버킷 시작일(마지막 버킷은 계획종료일+1, PLAN_MASTER 미등재 시 시작일+1).
                    길이 1일 버킷은 >·< 조건으로 자연 배제되어 원본 BUCKET_TYPE = 'WEEK' 필터와 결과 동일 */
                 SELECT IB.YYYYMMDD, C.BASIS_YYYYMMDD
                   FROM ( SELECT SB.START_DATE AS YYYYMMDD
                               , NVL( LEAD(SB.START_DATE) OVER (ORDER BY SB.START_DATE)
                                    , NVL( ( SELECT TO_CHAR(TO_DATE(SM.PLAN_END_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD')
                                               FROM SCP_OPT_ENG_PLAN_MASTER_SN SM
                                              WHERE SM.PLAN_ID = SB.PLAN_ID )
                                         , TO_CHAR(TO_DATE(SB.START_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD') ) ) AS END_YYYYMMDD
                            FROM SCP_OPT_ENG_BUCKETS_SN SB
                           WHERE SB.PLAN_ID     = P_ENGINE_PLAN_ID
                             AND SB.BUCKET_NAME = NVL( ( SELECT MAX(IA.BUCKET_NAME)
                                                         FROM SCP_OPT_ENG_BUCKETS_SN IA
                                                        WHERE IA.PLAN_ID     = P_ENGINE_PLAN_ID
                                                          AND IA.BUCKET_NAME = LOWER(SUBSTR(P_MASTER_ID, INSTR(P_MASTER_ID, '::') + 2)) )
                                                   , 'daily' ) ) IB
                      , SCM_SYS_CALENDAR_M C
                  WHERE C.BASIS_YYYYMMDD > IB.YYYYMMDD
                    AND C.BASIS_YYYYMMDD < IB.END_YYYYMMDD ) B
         WHERE A.YYYYMMDD = B.YYYYMMDD;

        /* ------------------------------------------------------------------------------- */
        /* 5. 보정 : ACTIVATE_PROGRESS/MODEL_INVENTORY WEEK 값 없으면 일별 0 추가 (calendar) */
        /* ------------------------------------------------------------------------------- */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'I', 'ACTIVATE_PROGRESS', YYYYMMDD, 0.0, '', '', 'P'
          FROM ( SELECT B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, A.YYYYMMDD
                   FROM ( SELECT C.BASIS_YYYYMMDD AS YYYYMMDD FROM SCM_SYS_CALENDAR_M C
                           WHERE C.BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD AND C.BASIS_YYYYMMDD < V_PET_DATE ) A
                      , ( SELECT /*+ NO_MERGE */ DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                            FROM GT_PSIP_TMP X
                           WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ
                             AND OPERATION_GROUP = 'A' ) B ) SUB
         WHERE NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                             WHERE Z.DIVISION_ID = SUB.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                               AND Z.PLAN_TYPE = SUB.PLAN_TYPE AND Z.SEQ = SUB.SEQ AND Z.PSI_TYPE = 'I'
                               AND Z.ITEM_ID = SUB.ITEM_ID AND Z.FROM_SITE = SUB.FROM_SITE AND Z.PSI_VALUE = 'ACTIVATE_PROGRESS' AND Z.YYYYMMDD = SUB.YYYYMMDD );

        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'I', 'MODEL_INVENTORY', YYYYMMDD, 0.0, '', '', 'I'
          FROM ( SELECT B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, A.YYYYMMDD
                   FROM ( SELECT C.BASIS_YYYYMMDD AS YYYYMMDD FROM SCM_SYS_CALENDAR_M C
                           WHERE C.BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD AND C.BASIS_YYYYMMDD < V_PET_DATE ) A
                      , ( SELECT /*+ NO_MERGE */ DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID
                            FROM GT_PSIP_TMP X
                           WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ ) B ) SUB
         WHERE NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                             WHERE Z.DIVISION_ID = SUB.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                               AND Z.PLAN_TYPE = SUB.PLAN_TYPE AND Z.SEQ = SUB.SEQ AND Z.PSI_TYPE = 'I'
                               AND Z.ITEM_ID = SUB.ITEM_ID AND Z.FROM_SITE = SUB.FROM_SITE AND Z.PSI_VALUE = 'MODEL_INVENTORY' AND Z.YYYYMMDD = SUB.YYYYMMDD );

        /* 전체 measure 일별 bucket NULL을 0으로 채우기 (DISTINCT) */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE )
        SELECT DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, 0.0, NULL, NULL, NULL
          FROM ( SELECT B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, A.YYYYMMDD, B.PSI_TYPE, B.PSI_VALUE
                   FROM ( SELECT C.BASIS_YYYYMMDD AS YYYYMMDD FROM SCM_SYS_CALENDAR_M C
                           WHERE C.BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD AND C.BASIS_YYYYMMDD < V_PET_DATE ) A
                      , ( SELECT /*+ NO_MERGE */ DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE
                            FROM GT_PSIP_TMP X
                           WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ ) B ) SUB
         WHERE NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                             WHERE Z.DIVISION_ID = SUB.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                               AND Z.PLAN_TYPE = SUB.PLAN_TYPE AND Z.SEQ = SUB.SEQ AND Z.PSI_TYPE = SUB.PSI_TYPE
                               AND Z.ITEM_ID = SUB.ITEM_ID AND Z.FROM_SITE = SUB.FROM_SITE AND Z.PSI_VALUE = SUB.PSI_VALUE AND Z.YYYYMMDD = SUB.YYYYMMDD );

        /* ------------------------------------------------------------------------------- */
        /* 6. Model Inventory Balance 보정 : BOH + 일별 BOH(#BOH_DAYS) + 윈도우 누적 */
        /* ------------------------------------------------------------------------------- */
        /* 6.1 BOH (plan_start 단일) */
        INSERT INTO GT_PSIP_BOH ( SITE_ID, ITEM_ID, BOH )
        SELECT SITE_ID, ITEM_ID, SUM(NVL(PSI_BOH_QTY, 0))
          FROM GT_PSIP_ONHAND  /* [E20261210-ONHANDGT] 원문 SCP_OPT_PLANT_ONHAND_V */
         WHERE DIVISION_ID = P_DIVISION_ID
           AND STOCK_TYPE NOT IN ('ASSM', 'FOR_STOCKPLAN', 'FORMING', 'FORMED', 'CHARING', 'A_MOVE_WH')
           AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE           = P_PLAN_TYPE
           AND SEQ                 = P_SEQ
           AND YYYYMMDD            = P_PLAN_START_YYYYMMDD
         GROUP BY SITE_ID, ITEM_ID;

        /* 6.2 BOH 반영 (상관 UPDATE) */
        UPDATE GT_PSIP_TMP X
           SET X.BOH = ( SELECT Y.BOH FROM GT_PSIP_BOH Y WHERE Y.SITE_ID = X.FROM_SITE AND Y.ITEM_ID = X.ITEM_ID AND ROWNUM = 1 )
         WHERE EXISTS ( SELECT 1 FROM GT_PSIP_BOH Y WHERE Y.SITE_ID = X.FROM_SITE AND Y.ITEM_ID = X.ITEM_ID );

        /* 6.3 TCO_CELL_YN(ATTRIBUTE7) 반영 (IF P_DIVISION_ID = '40') */
        IF P_DIVISION_ID = '40' THEN
            UPDATE GT_PSIP_TMP X
               SET X.ATTRIBUTE7 = ( SELECT MAX(Y.TCO_CELL_YN) FROM SCP_MST_FINAL_ITEM Y WHERE Y.DIVISION_ID = '40' AND Y.ITEM_ID = X.ITEM_ID )
             WHERE EXISTS ( SELECT 1 FROM SCP_MST_FINAL_ITEM Y WHERE Y.DIVISION_ID = '40' AND Y.ITEM_ID = X.ITEM_ID );
        END IF;

        /* 6.4 일별 BOH (#BOH_DAYS, 2021.12.03 KSW) */
        INSERT INTO GT_PSIP_BOHDAYS ( SITE_ID, ITEM_ID, BOH, YYYYMMDD )
        SELECT SITE_ID, ITEM_ID, SUM(NVL(PSI_BOH_QTY, 0)), YYYYMMDD
          FROM GT_PSIP_ONHAND  /* [E20261210-ONHANDGT] 원문 SCP_OPT_PLANT_ONHAND_V */
         WHERE DIVISION_ID = P_DIVISION_ID
           AND STOCK_TYPE NOT IN ('ASSM', 'FOR_STOCKPLAN', 'FORMING', 'FORMED', 'CHARING', 'A_MOVE_WH')
           AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE           = P_PLAN_TYPE
           AND SEQ                 = P_SEQ
         GROUP BY SITE_ID, ITEM_ID, YYYYMMDD;

        /* 6.5 MODEL_INVENTORY 잔고 (윈도우 -> MERGE). 활성 산식은 X.BOH(plan-date) 사용(2023.08.03 보정). */
        MERGE INTO GT_PSIP_TMP XX
        USING ( SELECT DISTINCT X.DIVISION_ID, X.PLAN_START_YYYYMMDD, X.PLAN_TYPE, X.SEQ, X.OPERATION_GROUP, X.FROM_SITE, X.ITEM_ID, 'MODEL_INVENTORY' AS PSI_VALUE, X.YYYYMMDD
                     , NVL(X.ATTRIBUTE7, 'N') AS ATTRIBUTE7
                     , SUM( CASE WHEN X.PSI_TYPE = 'S' THEN NVL(X.QTY, 0) ELSE 0 END ) OVER ( PARTITION BY X.FROM_SITE, X.ITEM_ID ORDER BY X.FROM_SITE, X.ITEM_ID, X.YYYYMMDD ) AS S_SUM
                     , SUM( CASE WHEN X.PSI_TYPE = 'P' AND X.OPERATION_GROUP <> 'A' THEN NVL(X.QTY, 0) ELSE 0 END ) OVER ( PARTITION BY X.FROM_SITE, X.ITEM_ID ORDER BY X.FROM_SITE, X.ITEM_ID, X.YYYYMMDD ) + NVL(X.BOH, 0) AS P_SUM
                     , SUM( CASE WHEN X.PSI_TYPE = 'I' AND X.OPERATION_GROUP = 'A' AND X.PSI_VALUE = 'ACTIVATE_COMPLETED' THEN NVL(X.QTY, 0) ELSE 0 END ) OVER ( PARTITION BY X.FROM_SITE, X.ITEM_ID ORDER BY X.FROM_SITE, X.ITEM_ID, X.YYYYMMDD ) + NVL(X.BOH, 0) AS AC_SUM
                     , SUM( CASE WHEN X.PSI_TYPE = 'P' AND X.OPERATION_GROUP = 'A' AND X.ATTRIBUTE7 = 'Y' THEN NVL(X.QTY, 0) ELSE 0 END ) OVER ( PARTITION BY X.FROM_SITE, X.ITEM_ID ORDER BY X.FROM_SITE, X.ITEM_ID, X.YYYYMMDD ) + NVL(X.BOH, 0) AS AC_SUM_TCOCELL
                  FROM GT_PSIP_TMP X
                 INNER JOIN SCM_MST_DIVISION DM ON DM.DIVISION_ID = X.DIVISION_ID AND DM.VALID_YN = 'Y'
                 INNER JOIN GT_PSIP_BOHDAYS Y ON Y.SITE_ID = X.FROM_SITE AND Y.ITEM_ID = X.ITEM_ID AND Y.YYYYMMDD = X.YYYYMMDD ) YY
        ON ( XX.DIVISION_ID = YY.DIVISION_ID AND XX.PLAN_START_YYYYMMDD = YY.PLAN_START_YYYYMMDD AND XX.PLAN_TYPE = YY.PLAN_TYPE
             AND XX.SEQ = YY.SEQ AND XX.OPERATION_GROUP = YY.OPERATION_GROUP AND XX.FROM_SITE = YY.FROM_SITE
             AND XX.ITEM_ID = YY.ITEM_ID AND XX.YYYYMMDD = YY.YYYYMMDD AND XX.PSI_VALUE = YY.PSI_VALUE )
        WHEN MATCHED THEN UPDATE SET
            XX.QTY = ( CASE WHEN YY.OPERATION_GROUP = 'A' THEN ( CASE WHEN YY.DIVISION_ID = '40' AND YY.ATTRIBUTE7 = 'Y' THEN YY.AC_SUM_TCOCELL ELSE YY.AC_SUM END ) - YY.S_SUM
                            WHEN YY.OPERATION_GROUP <> 'A' THEN ( YY.P_SUM - YY.S_SUM )
                            ELSE 0 END );

        /* ------------------------------------------------------------------------------- */
        /* 7. DIO 생성 */
        /* ------------------------------------------------------------------------------- */
        /* 7.1 DIO 원천 (FORMATION_QTY = ACTIVATE_PROGRESS) */
        INSERT INTO GT_PSIP_DIO1 ( DIVISION_ID, FROM_SITE, ITEM_ID, YYYYMMDD, OUT_QTY, FORMATION_QTY, EOH_QTY, INV_DAY )
        SELECT DIVISION_ID, FROM_SITE, ITEM_ID, YYYYMMDD
             , SUM( CASE PSI_TYPE WHEN 'S' THEN ROUND(P.QTY, 1) ELSE 0 END )
             , SUM( CASE PSI_VALUE WHEN 'ACTIVATE_PROGRESS' THEN ROUND(P.QTY, 1) ELSE 0 END )
             , SUM( CASE PSI_VALUE WHEN 'MODEL_INVENTORY' THEN ROUND(P.QTY, 1) ELSE 0 END ), 0
          FROM GT_PSIP_TMP P
         GROUP BY DIVISION_ID, FROM_SITE, ITEM_ID, YYYYMMDD;


        INSERT INTO GT_PSIP_DIO2 ( YYYYMMDD, FROM_SITE, ITEM_ID, OUT_QTY, FORMATION_QTY, EOH_QTY, OUT_QTY_SUM, LAG_OUT_QTY_SUM )
        SELECT YYYYMMDD, FROM_SITE, ITEM_ID, OUT_QTY, FORMATION_QTY, EOH_QTY, OUT_QTY_SUM
             , LAG( CASE WHEN OUT_QTY_SUM < 0 THEN 0 ELSE OUT_QTY_SUM END, 1, 0 ) OVER ( PARTITION BY FROM_SITE, ITEM_ID ORDER BY YYYYMMDD )
          FROM ( SELECT FROM_SITE, ITEM_ID, YYYYMMDD
                      , SUM( CASE WHEN OUT_QTY < 0 THEN 0 ELSE OUT_QTY END ) AS OUT_QTY
                      , SUM( CASE WHEN FORMATION_QTY < 0 THEN 0 ELSE FORMATION_QTY END ) AS FORMATION_QTY
                      , SUM( CASE WHEN EOH_QTY < 0 THEN 0 ELSE EOH_QTY END ) AS EOH_QTY
                      , ROUND( SUM( SUM( CASE WHEN OUT_QTY < 0 THEN 0 ELSE OUT_QTY END ) ) OVER ( PARTITION BY FROM_SITE, ITEM_ID ORDER BY FROM_SITE, ITEM_ID, YYYYMMDD ), 2 ) AS OUT_QTY_SUM
                   FROM ( SELECT FROM_SITE, ITEM_ID, YYYYMMDD, SUM(OUT_QTY) AS OUT_QTY, SUM(FORMATION_QTY) AS FORMATION_QTY, SUM(EOH_QTY) AS EOH_QTY
                            FROM GT_PSIP_DIO1 P GROUP BY FROM_SITE, ITEM_ID, YYYYMMDD ) SUB
                  GROUP BY FROM_SITE, ITEM_ID, YYYYMMDD ) AA;

        /* 7.3 재고소진일/재고일수(DD)  (D1: ORDER BY YYYYMMDD ASC FETCH FIRST 1, 소진조건에 FORMATION_QTY 포함) */
        INSERT INTO GT_PSIP_DIO3 ( DIVISION_ID, YYYYMMDD, FROM_SITE, ITEM_ID, OUT_QTY, EOH_QTY, OUT_QTY_SUM, INV_YYYYMMDD, DD )
        SELECT P_DIVISION_ID, A.YYYYMMDD, A.FROM_SITE, A.ITEM_ID, A.OUT_QTY, A.EOH_QTY, A.OUT_QTY_SUM
             , M.INV_YYYYMMDD
             , ( CASE WHEN A.EOH_QTY = 0.0 AND A.FORMATION_QTY = 0.0 THEN 0.0
                      ELSE NVL( ( TO_DATE(M.INV_YYYYMMDD, 'YYYYMMDD') - TO_DATE(A.YYYYMMDD, 'YYYYMMDD') ), 999 )
                 END ) AS DD
          FROM GT_PSIP_DIO2 A
               LEFT OUTER JOIN ( SELECT B.ROWID AS RID, MIN(X.YYYYMMDD) AS INV_YYYYMMDD
                                   FROM GT_PSIP_DIO2 B
                                        INNER JOIN GT_PSIP_DIO2 X
                                                ON X.FROM_SITE = B.FROM_SITE AND X.ITEM_ID = B.ITEM_ID AND X.YYYYMMDD > B.YYYYMMDD
                                               AND ( B.OUT_QTY_SUM + B.EOH_QTY + B.FORMATION_QTY ) <= X.OUT_QTY_SUM
                                  GROUP BY B.ROWID ) M
                            ON M.RID = A.ROWID;


        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY, TO_SITE, PROD_LINE, INVENTORY_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE )
        SELECT P_DIVISION_ID, P_PLAN_START_YYYYMMDD, P_PLAN_TYPE, P_SEQ, Y.OPERATION_GROUP, X.FROM_SITE, X.ITEM_ID, 'I', 'DIO', X.YYYYMMDD
             , ( CASE WHEN X.DD = 0 THEN 0 ELSE X.DD END ), '', '', '', '', '', Y.ELECTRODE_TYPE
          FROM GT_PSIP_DIO3 X
         INNER JOIN SCP_MST_FINAL_ITEM_V Y ON X.ITEM_ID = Y.ITEM_ID;

        /* ------------------------------------------------------------------------------- */
        /* 8. DIVISION/FROM_SITE/ITEM 별 QTY 합 0 인 데이터 삭제 (ROWID). 2020.11.13 GROUP BY QTY 제거판. */
        /* ------------------------------------------------------------------------------- */
        DELETE FROM GT_PSIP_TMP
         WHERE ROWID IN (
            SELECT X.ROWID FROM GT_PSIP_TMP X
             JOIN ( SELECT DISTINCT DIVISION_ID, FROM_SITE, ITEM_ID
                         , SUM(NVL(QTY, 0)) OVER ( PARTITION BY DIVISION_ID, FROM_SITE, ITEM_ID ) AS FLAG
                      FROM GT_PSIP_TMP ) Y
               ON X.DIVISION_ID = Y.DIVISION_ID AND X.ITEM_ID = Y.ITEM_ID AND X.FROM_SITE = Y.FROM_SITE AND Y.FLAG = 0 );

        /* ------------------------------------------------------------------------------- */
        /* 9. ORIGIN_FROM/TO_DIVISION_ID 반영 (UPDATE..FROM JOIN -> 상관 UPDATE) */
        /* ------------------------------------------------------------------------------- */
        UPDATE GT_PSIP_TMP X
           SET X.ORIGIN_FROM_DIVISION_ID = (
               SELECT MIN(Y.DIVISION_ID) FROM SCM_MST_SITE Y
                WHERE Y.SCM_SITE_ID = REPLACE(X.FROM_SITE, '-S') AND Y.VALID_YN = 'Y'
                  AND ( ( SELECT DM.ATTRIBUTE3 FROM SCM_MST_DIVISION DM WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.VALID_YN = 'Y' ) = 'EE'
                        OR Y.DIVISION_ID = X.DIVISION_ID ) )
         WHERE EXISTS ( SELECT 1 FROM SCM_MST_DIVISION DM WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.VALID_YN = 'Y' );

        UPDATE GT_PSIP_TMP X
           SET X.ORIGIN_TO_DIVISION_ID = (
               SELECT G.DIVISION_ID FROM ( SELECT MIN(DIVISION_ID) AS DIVISION_ID, SCM_SITE_ID FROM SCM_MST_SITE WHERE VALID_YN = 'Y' GROUP BY SCM_SITE_ID ) G
                WHERE G.SCM_SITE_ID = REPLACE(X.TO_SITE_ORG, '-S')
                  AND ( ( SELECT DM.ATTRIBUTE3 FROM SCM_MST_DIVISION DM WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.VALID_YN = 'Y' ) = 'EE'
                        OR G.DIVISION_ID = X.DIVISION_ID ) )
         WHERE EXISTS ( SELECT 1 FROM SCM_MST_DIVISION DM WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.VALID_YN = 'Y' );

        UPDATE GT_PSIP_TMP X
           SET X.ORIGIN_TO_DIVISION_ID = X.DIVISION_ID
         WHERE X.PSI_TYPE = 'S'
           AND EXISTS ( SELECT 1 FROM SCM_MST_DIVISION DM WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.ATTRIBUTE3 != 'EE' AND DM.VALID_YN = 'Y' );

        /* ------------------------------------------------------------------------------- */
        /* 10. ATTRIBUTE9 (operation_id / Line Total Load) 4단계 */
        /* ------------------------------------------------------------------------------- */

        UPDATE GT_PSIP_TMP X
           SET X.ATTRIBUTE9 = ( SELECT SUBSTR(Y.FLOW_ID, 1, 5) FROM SCP_MST_FINAL_ITEM Y, SCM_MST_DIVISION DM
                                 WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.VALID_YN = 'Y' AND Y.ITEM_ID = X.ITEM_ID
                                   AND Y.DIVISION_ID = CASE WHEN DM.ATTRIBUTE3 = 'EE' THEN Y.DIVISION_ID ELSE X.DIVISION_ID END
                                   AND ROWNUM = 1 )
         WHERE EXISTS ( SELECT 1 FROM SCP_MST_FINAL_ITEM Y, SCM_MST_DIVISION DM
                         WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.VALID_YN = 'Y' AND Y.ITEM_ID = X.ITEM_ID
                           AND Y.DIVISION_ID = CASE WHEN DM.ATTRIBUTE3 = 'EE' THEN Y.DIVISION_ID ELSE X.DIVISION_ID END );

        /* 10.2 Rack 인것만 : PLANT_ID || '_R1'  (D-TOP1: ORDER BY PLANT_ID) */
        UPDATE GT_PSIP_TMP X
           SET X.ATTRIBUTE9 = ( SELECT A.PLANT_ID || '_R1' FROM SCM_MST_SITE A, SCM_MST_DIVISION DM
                                 WHERE DM.DIVISION_ID = A.DIVISION_ID AND DM.VALID_YN = 'Y'
                                   AND A.DIVISION_ID = CASE WHEN DM.ATTRIBUTE3 = 'EE' THEN A.DIVISION_ID ELSE X.DIVISION_ID END
                                   AND A.SCM_SITE_ID = X.FROM_SITE AND A.OSP_YN = 'Y'
                                 ORDER BY A.PLANT_ID FETCH FIRST 1 ROW ONLY )
         WHERE EXISTS ( SELECT 1 FROM SCP_MST_FINAL_ITEM F WHERE F.DIVISION_ID = X.DIVISION_ID AND F.ITEM_ID = X.ITEM_ID AND F.ATTRIBUTE3 = 'Y' );

        /* 10.3 Rack 아닌것만 : PLANT_ID  (D-TOP1: ORDER BY PLANT_ID) */
        UPDATE GT_PSIP_TMP X
           SET X.ATTRIBUTE9 = ( SELECT A.PLANT_ID FROM SCM_MST_SITE A, SCM_MST_DIVISION DM
                                 WHERE DM.DIVISION_ID = A.DIVISION_ID AND DM.VALID_YN = 'Y'
                                   AND A.DIVISION_ID = CASE WHEN DM.ATTRIBUTE3 = 'EE' THEN A.DIVISION_ID ELSE X.DIVISION_ID END
                                   AND A.SCM_SITE_ID = X.FROM_SITE AND A.OSP_YN = 'Y'
                                 ORDER BY A.PLANT_ID FETCH FIRST 1 ROW ONLY )
         WHERE EXISTS ( SELECT 1 FROM SCP_MST_FINAL_ITEM F WHERE F.DIVISION_ID = X.DIVISION_ID AND F.ITEM_ID = X.ITEM_ID AND F.ATTRIBUTE3 <> 'Y' );

        /* 10.4 자동차(ATTRIBUTE3='81') 이면서 FLOW_ID='P5200' => ATTRIBUTE9 = FLOW_ID 앞5자리 */
        UPDATE GT_PSIP_TMP X
           SET X.ATTRIBUTE9 = ( SELECT SUBSTR(Y.FLOW_ID, 1, 5) FROM SCP_MST_FINAL_ITEM Y, SCM_MST_DIVISION DM
                                 WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.ATTRIBUTE3 = '81' AND DM.VALID_YN = 'Y'
                                   AND Y.ITEM_ID = X.ITEM_ID AND Y.DIVISION_ID = X.DIVISION_ID AND Y.FLOW_ID = 'P5200' AND ROWNUM = 1 )
         WHERE EXISTS ( SELECT 1 FROM SCP_MST_FINAL_ITEM Y, SCM_MST_DIVISION DM
                         WHERE DM.DIVISION_ID = X.DIVISION_ID AND DM.ATTRIBUTE3 = '81' AND DM.VALID_YN = 'Y'
                           AND Y.ITEM_ID = X.ITEM_ID AND Y.DIVISION_ID = X.DIVISION_ID AND Y.FLOW_ID = 'P5200' );

        /* ------------------------------------------------------------------------------- */
        /* 11. P.S.I 소계(ISSUM) 반영 (UNPIVOT -> UNION ALL) */
        /* ------------------------------------------------------------------------------- */
        INSERT INTO GT_PSIP_TMP
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD, QTY )
        WITH AGG AS (
            SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, YYYYMMDD
                 , SUM( CASE WHEN PSI_TYPE = 'S' THEN NVL(QTY, 0) ELSE 0 END ) AS S
                 , SUM( CASE WHEN PSI_TYPE = 'P' THEN NVL(QTY, 0) ELSE 0 END ) AS P
                 , SUM( CASE WHEN PSI_TYPE = 'I' AND PSI_VALUE IN ('ACTIVATE_PROGRESS', 'MODEL_INVENTORY') THEN NVL(QTY, 0) ELSE 0 END ) AS I
              FROM GT_PSIP_TMP
             GROUP BY DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, YYYYMMDD )
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'S', 'ISSUM', YYYYMMDD, S FROM AGG
        UNION ALL
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'P', 'ISSUM', YYYYMMDD, P FROM AGG
        UNION ALL
        SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, 'I', 'ISSUM', YYYYMMDD, I FROM AGG;

        /* ------------------------------------------------------------------------------- */
        /* 11b. SCP_ANL_PSI_PRODUCTION 삭제 (원본 DELETE TOP(10000) 배치 -> 단일 DELETE) */
        /* ------------------------------------------------------------------------------- */
        DELETE FROM SCP_ANL_PSI_PRODUCTION
         WHERE DIVISION_ID = P_DIVISION_ID AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE AND SEQ = P_SEQ;

        /* ------------------------------------------------------------------------------- */
        /* 12. SCP_ANL_PSI_PRODUCTION 입력 (PSI_VALUE NOT NULL -> NVL(,' '), 가상컬럼 제외) */
        /* ------------------------------------------------------------------------------- */
        INSERT INTO /* PR_SCP_ANL_PSI_PRODUCTION */ SCP_ANL_PSI_PRODUCTION
            ( DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE
            , TO_SITE, PROD_LINE, YYYYMMDD, QTY, INVENTORY_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE
            , CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE7, ATTRIBUTE9, ATTRIBUTE10 )
        SELECT X.DIVISION_ID, X.PLAN_START_YYYYMMDD, X.PLAN_TYPE, X.SEQ, X.OPERATION_GROUP, X.FROM_SITE, X.ITEM_ID, X.PSI_TYPE, NVL(X.PSI_VALUE, '-'),
               X.TO_SITE, X.PROD_LINE, X.YYYYMMDD, SUM(X.QTY), X.INVENTORY_TYPE, X.ORIGIN_FROM_DIVISION_ID, X.ORIGIN_TO_DIVISION_ID, Y.ELECTRODE_TYPE
             , V_BATCH_USER, SYSDATE, V_BATCH_USER, SYSDATE, X.ATTRIBUTE7, X.ATTRIBUTE9, X.ATTRIBUTE10
          FROM GT_PSIP_TMP X
         INNER JOIN SCP_MST_FINAL_ITEM_V Y ON X.ITEM_ID = Y.ITEM_ID
         WHERE X.YYYYMMDD < V_PET_DATE
         GROUP BY X.DIVISION_ID, X.PLAN_START_YYYYMMDD, X.PLAN_TYPE, X.SEQ, X.OPERATION_GROUP, X.FROM_SITE, X.ITEM_ID, X.PSI_TYPE, NVL(X.PSI_VALUE, '-'),  /* [NVL센티넬소급 2026-08-12] PSI_VALUE(적재식 GROUP BY 동반) : DBA_TAB_COLUMNS.NULLABLE='N' 문자컬럼 -> NVL(x,'-') */
                  X.TO_SITE, X.PROD_LINE, X.YYYYMMDD, X.INVENTORY_TYPE, X.ORIGIN_FROM_DIVISION_ID, X.ORIGIN_TO_DIVISION_ID, Y.ELECTRODE_TYPE, X.ATTRIBUTE7, X.ATTRIBUTE9, X.ATTRIBUTE10;

        N_LOG_COUNT := SQL%ROWCOUNT;

        /* TEMPDB TABLE DROP 대응(GTT 비우기) */
        DELETE FROM GT_PSIP_TMP;
        DELETE FROM GT_PSIP_TCO;
        DELETE FROM GT_PSIP_BOH;
        DELETE FROM GT_PSIP_BOHDAYS;
        DELETE FROM GT_PSIP_DIO1;
        DELETE FROM GT_PSIP_DIO2;
        DELETE FROM GT_PSIP_DIO3;  DELETE FROM GT_PSIP_ONHAND;  /* [E20261210-ONHANDGT] */

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        COMMIT;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            /* ERROR LOG (원본 BEGIN CATCH: 로그 후 return -1 = swallow) */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 200);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            O_RETURN := -1;  /* 원본 return -1 */
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    V_EXEC_TIME := LPAD(TO_CHAR(TRUNC((SYSDATE - V_START_TIME) * 86400 / 60)), 2, '0') || ':' ||
                   LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0');

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || P_MASTER_ID || '][' || P_ENGINE_PLAN_ID || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
    O_RETURN := 1;  /* 원본 return 1 (정상 끝) */
END;