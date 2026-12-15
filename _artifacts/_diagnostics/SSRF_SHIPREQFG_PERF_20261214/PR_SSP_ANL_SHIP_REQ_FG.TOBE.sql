PROCEDURE PR_SSP_ANL_SHIP_REQ_FG
( P_DIVISION_ID  IN VARCHAR2   /* 82번일 경우에만 동작한다. */
, P_PLAN_ID      IN VARCHAR2   /* PLAN_ID - 숫자로 된 PLAN_ID 를 넘겨준다. ( 내용은 뭐가 들어와도 됨 ) */
, O_RETURN     OUT NUMBER  /* AS-IS RETURN 값 → OUT 인자(CNS 가이드) */
)
/*
 * PROGRAM ID   : PR_SSP_ANL_SHIP_REQ_FG
 * DESCRIPTION  : SCP_SHIP_PLAN 생성시 DM_PLN_SHIPMENT_REQ 에 데이터를 복사해주는 기능
 * OUTTABLE     :
 * EXECUTE      : EXEC PR_SSP_ANL_SHIP_REQ_FG '82', '1234'
 * PROGRAM HISTORY
 *===================================================================================================
 *   DATE       IN CHARGE      DESCRIPTION
 *===================================================================================================
 * 2020.03.02   HWI1993        INITIAL RELEASE CSR[C20200302-000164] 전지 ESS 외주 PACKER 출하 SSP 도입관련 SHIPMENT REQUEST 화면 개선
 * 2020.03.04   HWI1993        CSR[C20200303-000235] 사용자가 입력/변경한 데이터 보존, 보존구간은 룩업, 확정구간 반영
 * 2020.03.20   HWI1993        LOOKUP 에 완료처리를 DIV 별로 구분, 로그 보완
 * 2020.03.27   HWI1993        PROJECT_OWNER 를 System 로 변경
 * 2020.03.30   HWI1993        삭제대상에 SCM_MST_SITE.ATTRIBUTE2 = 'Y' 조건 추가
 * 2020.04.07   HWI1993        [C20200407-000313] SCP SHIP PLAN 생성시 REQ생성시 Data 2배로 생성.
 * 2020.07.14   KIMYONGHO      [C20200701-000388] [자동차/ESS] Shipment Request 화면의 FCST type 생성 Logic 변경 요청
 * 2020.07.15   KIMYONGHO      [C20200723-000010] I/F Blocking 관련 (SSP - SCP Final Plan 동기화)
 * 2020.08.11   hwi1993        운영 장애발생으로 DM 호출 테스트를 위해 리턴값 추가 - 테스트중
 * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
 * 2021.10.01   SSP Pjt.       AS(Warranty) REQ 반영
 *                             1) PLANT to PLANT (LOOKUP:AS_SITE_PLANT에서 매핑하여 FG -> SEMI 생성)
 *                             2) PLANT to SALES (DM MKT_FCST(수요)에서 ETD적용하여 FG 생성)
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2024.11.01   FP Pjt.        UC 제외
 * 2026.10.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 2026.10.23   ZIONEX       [PJ202650304] 하위 반환값 OUT 파라미터 통일(CNS 가이드 RETURN→OUT)
 * 2026.10.30   ZIONEX       [PJ202650304] 티라엔진 제거 - SCP_PLN_SHIPMENT_PLAN(+PEGGING) -> SCP_OPT_SHIPMENT_PLAN_V(+PEGGING_V) 교체
 * 2026.12.14   ZIONEX       [E20261214-SSRFFG] 배치 멈춤 조치 - 선적계획 적재를 뷰 2개 대신 SCP_EGN_OTPT_SIPM_M 으로 바로 읽음
 */
AS
  /* LOG 용 변수 설정 */
  V_PROGRAM_NAME              VARCHAR2(150 CHAR)  := 'PR_SSP_ANL_SHIP_REQ_FG';
  V_LOG_TYPE                  VARCHAR2(30 CHAR);
  N_LOG_COUNT                 PLS_INTEGER         := 0;
  V_LOG_MESSAGE               VARCHAR2(1000 CHAR);
  V_DESCRIPTION               VARCHAR2(500 CHAR);
  V_TABLE_ID                  VARCHAR2(150 CHAR)  := 'DM_PLN_SHIPMENT_REQ'; /* 테이블 필수 */
  D_EVENT_DATE                DATE;
  V_DEL_CNT                   VARCHAR2(10 CHAR);

  /* 예외처리 변수 설정 */
  V_ERR_CODE                  PLS_INTEGER;
  V_ERR_MESSAGE               VARCHAR2(4000 CHAR) := '';

  V_CUTOFF_NEXT_DATE          VARCHAR2(8 CHAR)    := TO_CHAR(SYSDATE, 'YYYYMMDD');
  V_CUTOFF_DATE               VARCHAR2(8 CHAR)    := TO_CHAR(TO_DATE(TO_CHAR(SYSDATE, 'YYYYMMDD'), 'YYYYMMDD') - 1, 'YYYYMMDD');

  /* DECLARE @N_DELETE_WEEK  INTEGER = 4;  -- Shipment Req 정보 삭제 기준 */

  /* AS-IS 인자 선언 길이(NVARCHAR(30)) 재현 */
  V_DIVISION_ID               VARCHAR2(30 CHAR)   := SUBSTR(P_DIVISION_ID, 1, 30);
  V_PLAN_ID                   VARCHAR2(30 CHAR)   := SUBSTR(P_PLAN_ID, 1, 30);

  /* SCP FINAL PLAN INFO */
  V_SCP_PLAN_START_YYYYMMDD   VARCHAR2(8 CHAR);
  V_SCP_PLAN_TYPE             VARCHAR2(10 CHAR);
  V_SCP_SEQ                   PLS_INTEGER;
  V_SCP_PLAN_TAB              SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST();  /* [E20261214-SSRFFG] 확정 주간 계획의 원장 PLAN_ID */

  V_SCP_BLOCK_COUNT           PLS_INTEGER         := 0;
  V_OW_DAY_CNT                PLS_INTEGER;         /* 사업부별로 확정구간 이후 구간에 대해서 사용자가 입력/변경한 데이터를 며칠까지 보존할 것인지의 일수 */
  V_ETC_SETTING_SEG1          VARCHAR2(30 CHAR);
  N_EXISTS                    PLS_INTEGER         := 0;
  N_DIV_CNT                   PLS_INTEGER         := 0;
  N_ROW_COUNT                 PLS_INTEGER         := 0;

  V_IN_PARA_DATA              VARCHAR2(4000 CHAR);
  V_SQL_ERR_CODE              VARCHAR2(100 CHAR);
  V_SQL_ERR_MSG               VARCHAR2(2000 CHAR);
  V_SQL_BACKTRACE             VARCHAR2(4000 CHAR);
BEGIN
  O_RETURN := 0;  /* 반환값 초기화 */
  /* SET NOCOUNT ON */

  IF V_DIVISION_ID = '81_UC' THEN
    O_RETURN := 0;
    RETURN;  /* return 0 */
  END IF;

  /* 트랜잭션 (START) */
  /* BEGIN TRANSACTION; */
  BEGIN

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## START OF PROCEDURE ##########';
    V_DESCRIPTION := V_PLAN_ID;
    D_EVENT_DATE  := SYSDATE;

    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    /* SCP FINAL PLAN INFO */
    BEGIN
      SELECT IA.PLAN_START_YYYYMMDD
           , IA.PLAN_TYPE
           , IA.PLAN_SEQ
        INTO V_SCP_PLAN_START_YYYYMMDD
           , V_SCP_PLAN_TYPE
           , V_SCP_SEQ
        FROM ( SELECT A.PLAN_START_YYYYMMDD
                    , SUBSTR(A.PLAN_TYPE, 1, 10) AS PLAN_TYPE
                    , A.PLAN_SEQ
                 FROM SCP_PLAN_VERSION_V A
                WHERE A.PLAN_CYCLE  = 'WEEKLY'
                  AND A.PLAN_TYPE   = 'FN'
                  AND A.DIVISION_ID = V_DIVISION_ID
                  AND A.PLAN_ID     = V_PLAN_ID
                ORDER BY A.PLAN_START_YYYYMMDD DESC
                       , A.PLAN_TYPE_ORDER     DESC
                       , A.PLAN_SEQ            DESC
             ) IA
       WHERE ROWNUM = 1;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN
        V_SCP_PLAN_START_YYYYMMDD := NULL;
        V_SCP_PLAN_TYPE           := NULL;
        V_SCP_SEQ                 := NULL;
    END;

    /* [C20200723-000010]----------------------------------------------------------------------------------------------- */
    /* SCP계획사용안할 경우는 자동 생성 제외(Admin > System > SCP I/F Blocking 의 FP Target YN = 'N'일 경우) */
    /* 휴가기간, 연말(Season Holiday)등의 경DN 등록됨 */

    SELECT COUNT(*)
      INTO V_SCP_BLOCK_COUNT
      FROM SCP_PLN_INTERFACE_YN
     WHERE DIVISION_ID         = V_DIVISION_ID
       AND PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
       AND FP_TARGET_YN        = 'N';

    IF V_SCP_BLOCK_COUNT <= 0 THEN

      /* [C20200701-000388] */
      /* SCP_ANL_SHIPMENT_PLAN_FG에는 없는 FCST_TYPE 추출을 위해 */
      /* SCP_ANL_SHIPMENT_PLAN_FG의 원천인SCP_PLN_SHIPMENT_PLAN_PEGGING + SCP_PLN_SHIPMENT_PLAN 으로 생성 */
      /* UNPEGGING 된건 FCST_TYPE 이 없음 */
      /* IF OBJECT_ID('tempdb..#TMP_SCP_ANL_SHIPMENT_PLAN_FG') IS NOT NULL DROP TABLE #TMP_SCP_ANL_SHIPMENT_PLAN_FG */
      DELETE FROM GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG;

      /* [E20261214-SSRFFG] 계획 유형, 차수는 원장 PLAN_ID 글자에서 잘라 쓰므로 대상 PLAN_ID 를 먼저 1번 구해 둠 */
      SELECT DISTINCT M.PLAN_ID
        BULK COLLECT INTO V_SCP_PLAN_TAB
        FROM SCP_EGN_OTPT_SIPM_M M
       WHERE M.DIVISION_ID         = V_DIVISION_ID
         AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
         AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
         AND CASE WHEN REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')
                  THEN TO_NUMBER(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'))
             END                   = V_SCP_SEQ;

      /* AS-IS : A LEFT OUTER JOIN B 이나 WHERE B.DIVISION_ID IS NOT NULL 로 결과는 A·B 내부 조인과 같다. C 는 B 기준 외부 조인 유지 */
      INSERT
        INTO GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG
           ( DIVISION_ID
           , PLAN_START_YYYYMMDD
           , PLAN_TYPE
           , SEQ
           , BIZ_TYPE
           , PROJECT_CODE
           , FCST_TYPE
           , ITEM_ID
           , TO_SITE
           , INCOTERMS
           , FROM_SITE
           , BOD_ID
           , TRANSPORT_MODE
           , MEASURE
           , YYYYMMDD
           , QTY )
      SELECT X.DIVISION_ID
           , X.PLAN_START_YYYYMMDD
           , X.PLAN_TYPE
           , X.SEQ
           , MAX(X.OPERATION_GROUP)    AS BIZ_TYPE
           , NVL(X.PROJECT_CODE, '-')  AS PROJECT_CODE
           , X.FCST_TYPE
           , X.ITEM_ID
           , X.TO_SITE
           , X.INCOTERMS
           , X.FROM_SITE
           , X.BOD_ID
           , X.TRANSPORT_MODE
           , X.MEASURE
           , X.YYYYMMDD
           , SUM(X.QTY)                AS QTY
        FROM ( /* [E20261214-SSRFFG] 뷰 SCP_OPT_SHIPMENT_PLAN_PEGGING_V, SCP_OPT_SHIPMENT_PLAN_V 대신 원장을 바로 읽음. 집계 단위와 값 만드는 식은 뷰와 같음 */
               /* 페깅 뷰는 여기서 쓰지 않는 수요 우선순위, 내수수출 구분을 만들려고 엔진 수요 행마다 DM_PLN_NET_DEMAND 를 다시 집계함 */
               SELECT V_DIVISION_ID                     AS DIVISION_ID
                    , V_SCP_PLAN_START_YYYYMMDD         AS PLAN_START_YYYYMMDD
                    , V_SCP_PLAN_TYPE                   AS PLAN_TYPE
                    , V_SCP_SEQ                         AS SEQ
                    , B.OPERATION_GROUP
                    , A.PROJECT_CODE
                    , CAST(CASE WHEN A.DEMAND_ID = 'UNPEGGING' THEN '-'
                                ELSE NVL(A.FCST_TYPE, '-')
                           END AS VARCHAR2(20 CHAR))    AS FCST_TYPE
                    , CAST(B.ITEM_ID AS VARCHAR2(50 CHAR)) AS ITEM_ID
                    , NVL(B.TO_SITE_ID, '-')            AS TO_SITE
                    /* 2020.09.18  KBK  법인간 거래 - 실제 매출 Incoterms 적용 */
                    , NVL((SELECT C.SSP_INCOTERMS
                             FROM SCP_MST_BOD_N_V C
                            WHERE C.DIVISION_ID = V_DIVISION_ID
                              AND C.BOD_ID      = B.BOD_ID
                              AND ROWNUM        = 1)
                         , CAST(B.INCOTERMS AS VARCHAR2(10 CHAR))) AS INCOTERMS
                    , NVL(B.FROM_SITE_ID, '-')          AS FROM_SITE
                    , B.BOD_ID
                    , B.TRANSPORT_MODE
                    , 'SHIP_PLAN'                       AS MEASURE
                    , B.DEPARTURE_DATE                  AS YYYYMMDD
                    , CAST(NVL(A.QTY, 0) AS NUMBER(20,10)) AS QTY
                 FROM ( /* 오더 × 수요 단위 수량 */
                        SELECT M.ORDER_ID
                             , NVL(M.DEMAND_ID, 'UNPEGGING') AS DEMAND_ID
                             , MAX(M.PROJECT_CODE)      AS PROJECT_CODE
                             , MAX(M.FCST_TYPE)         AS FCST_TYPE
                             , SUM(M.QTY)               AS QTY
                          FROM SCP_EGN_OTPT_SIPM_M M
                         WHERE M.DIVISION_ID         = V_DIVISION_ID
                           AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                           AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                         GROUP BY M.PLAN_ID
                                , M.ORDER_ID
                                , NVL(M.DEMAND_ID, 'UNPEGGING')
                                , M.ITEM_ID
                      ) A
                    , ( /* 오더 단위 출하. SHIP_REQ 표시가 있는 오더는 제외 */
                        SELECT M.ORDER_ID
                             , M.FROM_SITE_ID
                             , M.TO_SITE_ID
                             , M.ITEM_ID
                             , M.INCOTERMS
                             , M.BOD_ID
                             , M.TRANSPORT_MODE
                             , CAST(NVL(M.OPERATION_GROUP, '-') AS VARCHAR2(10 CHAR)) AS OPERATION_GROUP
                             , M.DEPARTURE_DATE
                          FROM SCP_EGN_OTPT_SIPM_M M
                         WHERE M.DIVISION_ID         = V_DIVISION_ID
                           AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                           AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                           AND (V_DIVISION_ID <> '40' OR M.OPERATION_GROUP = 'A')
                         GROUP BY M.PLAN_ID
                                , M.ORDER_ID
                                , M.FROM_SITE_ID
                                , M.TO_SITE_ID
                                , M.ITEM_ID
                                , M.INCOTERMS
                                , M.BOD_ID
                                , M.TRANSPORT_MODE
                                , M.OPERATION_GROUP
                                , M.DEPARTURE_DATE
                                , M.ARRIVAL_DATE
                        HAVING UPPER(NVL(MAX(M.ATTRIBUTE1), '-')) NOT LIKE '%SHIP_REQ%'
                      ) B
                    , ( /* 도착지가 PLANT 면 반제품이라 제외 */
                        SELECT S.SCM_SITE_ID
                             , MAX(S.SITE_TYPE)         AS SITE_TYPE
                          FROM SCM_MST_SITE S
                         GROUP BY S.SCM_SITE_ID
                      ) TS
                WHERE A.ORDER_ID              = B.ORDER_ID
                  AND B.TO_SITE_ID            = TS.SCM_SITE_ID(+)
                  AND NVL(TS.SITE_TYPE, '-') <> 'PLANT'
             ) X
       GROUP BY X.DIVISION_ID
              , X.PLAN_START_YYYYMMDD
              , X.PLAN_TYPE
              , X.SEQ
              , NVL(X.PROJECT_CODE, '-')
              , X.FCST_TYPE
              , X.ITEM_ID
              , X.TO_SITE
              , X.INCOTERMS
              , X.FROM_SITE
              , X.TRANSPORT_MODE
              , X.BOD_ID
              , X.MEASURE
              , X.YYYYMMDD;

      SELECT MAX(TRUNC(TO_NUMBER(SEGMENT2)))
        INTO V_OW_DAY_CNT
        FROM SCM_ADM_LOOKUP_MASTER_DETAIL
       WHERE LOOKUP_TYPE = 'DM_SHIP_OW_FROZEN'
         AND SEGMENT1    = V_DIVISION_ID;

      V_ETC_SETTING_SEG1 := SUBSTR('PLAN_START_YYYYMMDD_' || RTRIM(V_DIVISION_ID), 1, 30);

      /* 실행이력을 확인한다. ( 이 프로시저를 호출하는 프로시저가 하루에 한 번 이상 호출되면서 이 프로시저도 여러번 호출 되기 때문에 실행완료여부를 확인 ) */
      BEGIN
        SELECT 1
          INTO N_EXISTS
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL
         WHERE LOOKUP_TYPE = 'DM_ETC_SETTING'
           AND SEGMENT1    = V_ETC_SETTING_SEG1
           AND SEGMENT2    = V_SCP_PLAN_START_YYYYMMDD  /* @v_plan_start_date */
           AND ROWNUM      = 1;
      EXCEPTION
        WHEN NO_DATA_FOUND THEN
          N_EXISTS := 0;
      END;

      SELECT COUNT(*)
        INTO N_DIV_CNT
        FROM SCM_MST_DIVISION
       WHERE VALID_YN    = 'Y'
         AND ATTRIBUTE3 IN ('40', '81', '82')
         AND DIVISION_ID = V_DIVISION_ID
         AND ROWNUM      = 1;

      IF N_EXISTS = 0
         AND V_SCP_PLAN_START_YYYYMMDD IS NOT NULL
         AND N_DIV_CNT > 0
      THEN

        DELETE
          FROM DM_PLN_SHIPMENT_REQ A
         WHERE EXISTS (SELECT 1
                         FROM SCM_MST_SITE FS
                            , SCM_MST_SITE TS
                        WHERE A.DIVISION_ID   = FS.DIVISION_ID
                          AND A.PLANT_SITE_ID = FS.SCM_SITE_ID
                          AND A.DIVISION_ID   = TS.DIVISION_ID
                          AND A.SCM_SITE_ID   = TS.SCM_SITE_ID
                          AND TS.ATTRIBUTE2   = 'Y'  /* 해당 사이트가 자동생성 사이트일 경우 */
                          AND A.YYYYMMDD     >= TO_CHAR(SYSDATE + NVL(FS.SHIP_FROZEN, 10), 'YYYYMMDD')  /* 확정구간 보존 */
                          /* 확정구간 이후 사업부별 보존구간 적용 */
                          AND ( (    A.YYYYMMDD >= TO_CHAR(SYSDATE + NVL(FS.SHIP_FROZEN, 10), 'YYYYMMDD')
                                 AND A.YYYYMMDD <  TO_CHAR(SYSDATE + NVL(FS.SHIP_FROZEN, 10) + NVL(V_OW_DAY_CNT, 0), 'YYYYMMDD')
                                 AND A.ATTRIBUTE1 = 'N'  /* 사용자가 수정한 데이터가 아니고 */
                                )
                                OR  /* 그 이후 구간은 그냥 삭제 */
                                ( A.YYYYMMDD >= TO_CHAR(SYSDATE + NVL(FS.SHIP_FROZEN, 10) + NVL(V_OW_DAY_CNT, 0), 'YYYYMMDD')
                                )
                                OR  A.QTY = 0
                              ))
           AND A.SITE_TYPE   = 'SALES'
           AND A.DIVISION_ID = V_DIVISION_ID;

        V_DEL_CNT := SUBSTR(TO_CHAR(SQL%ROWCOUNT), 1, 10);

        /* W+* 주간 설정 삭제 로직 추가 */
        DELETE
          FROM DM_PLN_SHIPMENT_REQ A
         WHERE EXISTS (SELECT 1
                         FROM SCM_MST_SITE FS
                            , SCM_MST_SITE TS
                        WHERE A.DIVISION_ID   = FS.DIVISION_ID
                          AND A.PLANT_SITE_ID = FS.SCM_SITE_ID
                          AND A.DIVISION_ID   = TS.DIVISION_ID
                          AND A.SCM_SITE_ID   = TS.SCM_SITE_ID
                          AND TS.ATTRIBUTE2   = 'Y'  /* 해당 사이트가 자동생성 사이트일 경우 */
                          /* AND A.YYYYMMDD     >= CONVERT(CHAR(8), DATEADD(DAY, ISNULL(FS.SHIP_FROZEN, 10) , getdate()), 112) -- 확정구간 보존 */
                          AND A.YYYYMMDD     >= TO_CHAR(TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD') + FN_GET_ANL_SHIP_FROZEN_DAY_CNT('SSP', V_DIVISION_ID, FS.SCM_SITE_ID, V_CUTOFF_NEXT_DATE), 'YYYYMMDD')
                          AND SUBSTR(FS.ATTRIBUTE6, 1, 1) = 'W'  /* Ship Frozen 주간 단위 설정인 경우 */
                      )
           AND A.SITE_TYPE   = 'SALES'
           AND A.ATTRIBUTE1  = 'N'  /* 사용자가 수정한 데이터가 아니고 */
           AND A.DIVISION_ID IN ('82', '81')
           AND A.DIVISION_ID = V_DIVISION_ID;

        /* REQ 에 데이터를 생성하는데, 위에서 보존할 데이터를 제외하고는 모두 삭제했으므로, 확정구간 이후 구간에 대해 Insert 를 하되 아래의 경우만 제외한다. */
        /* 1. REQ 와 키가 겹치는 경우, 2.Sales Site 기준으로 자동생성 사이트가 아닌 경우 */
        INSERT
          INTO DM_PLN_SHIPMENT_REQ
             ( DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , ITEM_ID
             , FCST_TYPE
             , INCOTERMS
             , TRANSPORT_MODE
             , BOD_ID
             , MEASURE
             , PLANT_SITE_ID
             , SITE_TYPE
             , YYYYMMDD
             , QTY
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1 )
        SELECT A.DIVISION_ID
             , A.PROJECT_CODE
             , A.TO_SITE
             , A.ITEM_ID
             , NVL(A.FCST_TYPE, '-')  /* ISNULL(A.FCST_TYPE,'') : NOT NULL 칸 채움값 '-' */
             , A.INCOTERMS
             , B.TRANSPORT_MODE       AS TR_MODE
             , A.BOD_ID
             , 'SHIP_REQ'             AS MEASURE
             , A.FROM_SITE
             , 'SALES'                AS SITE_TYPE
             , A.YYYYMMDD
             , SUM(A.QTY)
             , 'System'
             , SYSDATE
             , 'System'
             , SYSDATE
             , 'N'                    AS ATTRIBUTE1
          FROM GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG A  /* [C20200701-000388] [자동차/ESS] Shipment Request 화면의 FCST type 생성 Logic 변경 요청 */
             , SCM_SYS_CALENDAR_M               O
             , SCP_MST_BOD_N_V                  B
             , SCM_MST_SITE                     TS
             , SCM_MST_SITE                     FS
             , DM_PLN_SHIPMENT_REQ              E
         WHERE A.YYYYMMDD       = O.BASIS_YYYYMMDD
           AND A.DIVISION_ID    = B.DIVISION_ID
           AND A.BOD_ID         = B.BOD_ID
           AND A.TO_SITE        = TS.SCM_SITE_ID
           AND A.DIVISION_ID    = TS.DIVISION_ID
           AND A.DIVISION_ID    = FS.DIVISION_ID(+)
           AND A.FROM_SITE      = FS.SCM_SITE_ID(+)
           AND A.DIVISION_ID    = E.DIVISION_ID(+)
           AND A.PROJECT_CODE   = E.PROJECT_CODE(+)
           AND A.TO_SITE        = E.SCM_SITE_ID(+)
           AND A.ITEM_ID        = E.ITEM_ID(+)
           AND A.FCST_TYPE      = E.FCST_TYPE(+)
           AND A.INCOTERMS      = E.INCOTERMS(+)
           AND B.TRANSPORT_MODE = E.TRANSPORT_MODE(+)
           AND A.FROM_SITE      = E.PLANT_SITE_ID(+)
           AND A.YYYYMMDD       = E.YYYYMMDD(+)
           AND E.QTY(+)        <> 0
           AND E.MEASURE(+)     = 'SHIP_REQ'
           AND E.SITE_TYPE(+)   = 'SALES'
           AND NOT EXISTS (SELECT 1
                             FROM SCM_MST_SITE SA
                            WHERE SA.SCM_SITE_ID     = A.TO_SITE
                              AND SA.OPERATION_GROUP = 'W'
                              AND SA.SITE_TYPE       = 'SALES'
                              AND SA.VALID_YN        = 'Y'
                              AND SA.DIVISION_ID     = V_DIVISION_ID)
           AND A.MEASURE        = 'SHIP_PLAN'
           /* AND A.YYYYMMDD        >= CONVERT(CHAR(8), DATEADD(DAY, ISNULL(FS.SHIP_FROZEN, 10) , getdate()), 112) -- 확정구간 보존 */
           AND A.YYYYMMDD      >= CASE WHEN V_DIVISION_ID IN ('82', '81')
                                       THEN TO_CHAR(TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD') + FN_GET_ANL_SHIP_FROZEN_DAY_CNT('SSP', V_DIVISION_ID, FS.SCM_SITE_ID, V_CUTOFF_NEXT_DATE), 'YYYYMMDD')
                                       ELSE TO_CHAR(SYSDATE + NVL(FS.SHIP_FROZEN, 10), 'YYYYMMDD')
                                  END
           AND A.YYYYMMDD      <  TO_CHAR(SYSDATE + 56 + 7, 'YYYYMMDD')  /* 8주 + 7일 */
           AND E.DIVISION_ID   IS NULL                                   /* 키가 겹치는 경우 제외 */
           AND TS.ATTRIBUTE2    = 'Y'                                    /* 자동 생성여부를 SITE 별로 적용 */
           AND A.QTY           <> 0
           AND A.DIVISION_ID    = V_DIVISION_ID
         GROUP BY A.DIVISION_ID
                , A.PROJECT_CODE
                , A.TO_SITE
                , A.ITEM_ID
                , NVL(A.FCST_TYPE, '-')
                , A.INCOTERMS
                , B.TRANSPORT_MODE
                , A.BOD_ID
                , A.FROM_SITE
                , A.YYYYMMDD;

        N_ROW_COUNT   := SQL%ROWCOUNT;
        V_DESCRIPTION := SUBSTR('DIV : ' || V_DIVISION_ID || '/ PLAN_ID : ' || V_DESCRIPTION || '/ ROW_COUNT : ' || TO_CHAR(N_ROW_COUNT) || '/ DEL_COUNT : ' || NVL(V_DEL_CNT, '0'), 1, 500);

        /*===================================================================================================
        -- AS(Warranty) REQ 반영
        -----------------------------------------------------------------------------------------------------
        --   1) PLANT to PLANT (LOOKUP:AS_SITE_PLANT에서 매핑하여 FG -> SEMI 생성)
        --      FG의 AS to_site(Sales)의 경우 Shipment Request FG 생성 제외하고
        --      to_site를 SALES type에서 PLANT type으로 변환하여 Shipment Request SEMI 추가
        ===================================================================================================*/

        /* 1. Ship Frozen 이후 구간 Semi Ship Req 삭제 */

        DELETE
          FROM DM_PLN_SHIPMENT_REQ R
         WHERE EXISTS (SELECT 1
                         FROM SCM_MST_SITE FS
                            , SCM_MST_SITE TS
                        WHERE R.DIVISION_ID      = FS.DIVISION_ID
                          AND R.PLANT_SITE_ID    = FS.SCM_SITE_ID
                          AND R.DIVISION_ID      = TS.DIVISION_ID
                          AND R.SCM_SITE_ID      = TS.SCM_SITE_ID
                          AND FS.SITE_TYPE       = 'PLANT'
                          AND FS.VALID_YN        = 'Y'
                          AND TS.SITE_TYPE       = 'PLANT'
                          AND TS.VALID_YN        = 'Y'
                          AND TS.OPERATION_GROUP = 'W'
                          AND R.YYYYMMDD        >= TO_CHAR(TO_DATE(V_SCP_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(FS.SHIP_FROZEN, 10), 'YYYYMMDD')  /* 확정구간 이후 */
                          AND ( (    R.YYYYMMDD >= TO_CHAR(TO_DATE(V_SCP_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(FS.SHIP_FROZEN, 10), 'YYYYMMDD')
                                 AND R.YYYYMMDD <  TO_CHAR(TO_DATE(V_SCP_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(FS.SHIP_FROZEN, 10) + NVL(V_OW_DAY_CNT, 0), 'YYYYMMDD')
                                 /* MSSQL 대소문자 무시 비교 재현(원장에 'SYSTEM' 250행 있음) */
                                 AND UPPER(NVL(R.LAST_UPDATED_BY, 'Y')) IN ('SCM_BATCH', 'SCP_BATCH', 'SYSTEM')  /* 사용자가 수정지 않은 데이터 */
                                )
                                OR  /* 보존구간 이후는 전부 삭제 */
                                ( R.YYYYMMDD >= TO_CHAR(TO_DATE(V_SCP_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(FS.SHIP_FROZEN, 10) + NVL(V_OW_DAY_CNT, 0), 'YYYYMMDD')
                                )
                                OR  R.QTY = 0
                              ))
           AND R.MEASURE     = 'SHIP_REQ'
           AND R.DIVISION_ID = V_DIVISION_ID;

        /* 2. Ship Frozen 이후 구간 SHIP REQ SEMI Insert */
        INSERT
          INTO DM_PLN_SHIPMENT_REQ
             ( DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , ITEM_ID
             , FCST_TYPE
             , INCOTERMS
             , TRANSPORT_MODE
             , BOD_ID
             , MEASURE
             , PLANT_SITE_ID
             , SITE_TYPE
             , YYYYMMDD
             , QTY
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT R.DIVISION_ID
             , R.PROJECT_CODE
             , R.SCM_SITE_ID
             , R.ITEM_ID
             , R.FCST_TYPE
             , R.INCOTERMS
             , R.TRANSPORT_MODE
             , R.BOD_ID
             , R.MEASURE
             , R.PLANT_SITE_ID
             , R.SITE_TYPE
             , R.YYYYMMDD
             , R.QTY
             , 'System'
             , SYSDATE
             , 'System'
             , SYSDATE
          /* 성능 : SCP_MST_BOD_N_V(Z) 가 행마다 재계산되는 중첩 루프를 막기 위해 해시 조인 지정(힌트 없이는 82 기준 4분 초과, 지정 시 1초) */
          FROM ( SELECT /*+ NO_MERGE(Y) USE_HASH(Z) */
                        Y.DIVISION_ID
                      , Y.PROJECT_CODE
                      , Z.TO_SITE       AS SCM_SITE_ID
                      , Y.ITEM_ID
                      , Y.FCST_TYPE
                      , Z.INCOTERMS
                      , Z.TRANSPORT_MODE
                      , Y.BOD_ID
                      , 'SHIP_REQ'      AS MEASURE
                      , Z.FROM_SITE     AS PLANT_SITE_ID
                      , 'PLANT'         AS SITE_TYPE
                      , Y.YYYYMMDD
                      , Y.QTY
                   FROM ( SELECT X.DIVISION_ID
                               , X.PROJECT_CODE
                               , X.ITEM_ID
                               , X.FCST_TYPE
                               , (SELECT SA.BOD_ID
                                    FROM SCP_MST_BOD_N_V SA
                                   WHERE SA.DIVISION_ID    = X.DIVISION_ID
                                     AND SA.FROM_SITE      = X.FROM_SITE
                                     AND SA.TO_SITE        = X.TO_SITE
                                     AND SA.INCOTERMS      = X.INCOTERMS
                                     AND SA.TRANSPORT_MODE = X.TRANSPORT_MODE
                                     AND X.YYYYMMDD        BETWEEN SA.FROM_YYYYMMDD AND SA.TO_YYYYMMDD
                                     AND SA.BOD_VALID_YN   = 'Y'
                                   ORDER BY SA.PRIORITY
                                   FETCH FIRST 1 ROWS ONLY
                                 ) AS BOD_ID  /* new bod for plant type */
                               , X.YYYYMMDD
                               , X.QTY
                            FROM ( SELECT SP.DIVISION_ID
                                        , SP.PROJECT_CODE
                                        , L.SEGMENT2        AS TO_SITE
                                        , SP.ITEM_ID
                                        , SP.FCST_TYPE
                                        , BOD.INCOTERMS     /* FG의 ssp_incoterms가 아닌 bod의 incoterms */
                                        , BOD.TRANSPORT_MODE
                                        , SP.FROM_SITE      AS FROM_SITE
                                        /* AS-IS 는 문자 YYYYMMDD + 숫자 BEFORE_LT 의 숫자 덧셈(날짜 덧셈 아님) */
                                        , CASE WHEN BOD.SEGMENT3 = 'A' THEN SP.YYYYMMDD
                                               ELSE TO_CHAR(TO_NUMBER(SP.YYYYMMDD) + BOD.BEFORE_LT)
                                          END               AS YYYYMMDD
                                        , SP.QTY
                                     FROM GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG SP
                                        , SCP_MST_BOD_N_V                  BOD  /* Searching for division_id, from_site, incoterms, trans_mode */
                                        , SCM_MST_SITE                     FS
                                        , SCM_ADM_LOOKUP_MASTER_DETAIL     L
                                        , SCM_MST_SITE                     TS
                                    WHERE SP.DIVISION_ID     = BOD.DIVISION_ID
                                      AND SP.BOD_ID          = BOD.BOD_ID
                                      AND SP.DIVISION_ID     = FS.DIVISION_ID
                                      AND SP.FROM_SITE       = FS.SCM_SITE_ID
                                      AND L.SEGMENT1         = SP.TO_SITE
                                      AND L.SEGMENT3         = SP.DIVISION_ID
                                      AND SP.DIVISION_ID     = TS.DIVISION_ID
                                      AND L.SEGMENT2         = TS.SCM_SITE_ID
                                      AND TS.PLANT_ID       <> FS.PLANT_ID
                                      AND SP.TO_SITE IN (SELECT SB.SCM_SITE_ID
                                                           FROM SCM_MST_SITE SB
                                                          WHERE SB.SITE_TYPE       = 'SALES'
                                                            AND SB.OPERATION_GROUP = 'W'
                                                            AND SB.VALID_YN        = 'Y'
                                                            AND SB.DIVISION_ID     = V_DIVISION_ID)
                                      AND FS.SITE_TYPE       = 'PLANT'
                                      AND FS.VALID_YN        = 'Y'
                                      AND L.LOOKUP_TYPE      = 'AS_SITE_PLANT'
                                      AND L.VALID_YN         = 'Y'
                                      AND TS.SITE_TYPE       = 'PLANT'
                                      AND TS.OPERATION_GROUP = 'W'
                                      AND TS.VALID_YN        = 'Y'
                                      AND SP.YYYYMMDD       >= TO_CHAR(TO_DATE(V_SCP_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(FS.SHIP_FROZEN, 10), 'YYYYMMDD')  /* 월요일 + 주 이후 */
                                      AND SP.YYYYMMDD       <  TO_CHAR(SYSDATE + 7 * 10, 'YYYYMMDD')  /* 10주 이내 */
                                      AND SP.QTY             > 0
                                      AND SP.DIVISION_ID     = V_DIVISION_ID
                                 ) X
                        ) Y
                      , SCP_MST_BOD_N_V Z
                  WHERE Y.BOD_ID = Z.BOD_ID
               ) R
             , DM_PLN_SHIPMENT_REQ E
         WHERE R.DIVISION_ID    = E.DIVISION_ID(+)
           AND R.PROJECT_CODE   = E.PROJECT_CODE(+)
           AND R.SCM_SITE_ID    = E.SCM_SITE_ID(+)
           AND R.ITEM_ID        = E.ITEM_ID(+)
           AND R.FCST_TYPE      = E.FCST_TYPE(+)
           AND R.INCOTERMS      = E.INCOTERMS(+)
           AND R.TRANSPORT_MODE = E.TRANSPORT_MODE(+)
           AND R.MEASURE        = E.MEASURE(+)
           AND R.PLANT_SITE_ID  = E.PLANT_SITE_ID(+)
           AND R.YYYYMMDD       = E.YYYYMMDD(+)
           AND E.DIVISION_ID   IS NULL;  /* 중복 방지 */

        /*===================================================================================================
        -- AS(Warranty) REQ 반영
        -----------------------------------------------------------------------------------------------------
        --   2) PLANT to SALES (DM MKT_FCST(수요)에서 ETD적용하여 FG 생성)
        ===================================================================================================*/

        INSERT
          INTO DM_PLN_SHIPMENT_REQ
             ( DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , ITEM_ID
             , FCST_TYPE
             , INCOTERMS
             , TRANSPORT_MODE
             , BOD_ID
             , MEASURE
             , PLANT_SITE_ID
             , SITE_TYPE
             , YYYYMMDD
             , QTY
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1 )
        SELECT R.DIVISION_ID
             , R.PROJECT_CODE
             , R.SCM_SITE_ID
             , R.ITEM_ID
             , R.FCST_TYPE
             , R.INCOTERMS
             , R.TRANSPORT_MODE
             , MAX(R.BOD_ID)
             , R.MEASURE
             , R.PLANT_SITE_ID
             , MAX(R.SITE_TYPE)
             , R.YYYYMMDD
             , SUM(R.QTY)
             , 'System'
             , SYSDATE
             , 'System'
             , SYSDATE
             , 'N'  /* ATTRIBUTE1 */
          /* 성능 : SCP_MST_BOD_N_V(Z) 가 행마다 재계산되는 중첩 루프를 막기 위해 해시 조인 지정(힌트 없이는 82 기준 4분 초과, 지정 시 1초) */
          FROM ( SELECT /*+ NO_MERGE(Y) USE_HASH(Z) */
                        Y.DIVISION_ID
                      , Y.PROJECT_CODE
                      , Y.SCM_SITE_ID
                      , Y.ITEM_ID
                      , Y.FCST_TYPE
                      , NVL(Z.SSP_INCOTERMS, Z.INCOTERMS)                              AS INCOTERMS
                      , Z.TRANSPORT_MODE
                      , Z.BOD_ID
                      , 'SHIP_REQ'                                                     AS MEASURE
                      , Y.PLANT_SITE_ID
                      , 'SALES'                                                        AS SITE_TYPE
                      , FN_GET_SSP_ETD_DATE(Y.DIVISION_ID, Z.BOD_ID, Y.DM_YYYYMMDD)    AS YYYYMMDD
                      , Y.QTY
                      , Y.SHIP_FROZEN
                   FROM ( SELECT DM.DIVISION_ID
                               , DM.PROJECT_CODE
                               , DM.SCM_SITE_ID
                               , DM.ITEM_ID
                               , DM.FCST_TYPE
                               , DM.INCOTERMS
                               , (SELECT SA.BOD_ID
                                    FROM SCP_MST_BOD_V SA  /* 현재일 기준으로 */
                                   WHERE SA.DIVISION_ID  = DM.DIVISION_ID
                                     AND SA.FROM_SITE    = DM.ATTRIBUTE10
                                     AND SA.TO_SITE      = DM.SCM_SITE_ID
                                     AND SA.INCOTERMS    = DM.INCOTERMS
                                     AND SA.BOD_VALID_YN = 'Y'
                                   ORDER BY SA.PRIORITY
                                   FETCH FIRST 1 ROWS ONLY
                                 )                   AS BOD_ID
                               , DM.ATTRIBUTE10      AS PLANT_SITE_ID
                               , DM.YYYYMMDD         AS DM_YYYYMMDD
                               , DM.QTY
                               , FS.SHIP_FROZEN
                            FROM DM_PLN_MKT_FCST DM
                               , SCM_MST_SITE    FS
                               , SCM_MST_SITE    TS
                           WHERE DM.DIVISION_ID     = FS.DIVISION_ID
                             AND DM.ATTRIBUTE10     = FS.SCM_SITE_ID
                             AND DM.DIVISION_ID     = TS.DIVISION_ID
                             AND DM.SCM_SITE_ID     = TS.SCM_SITE_ID
                             AND FS.SITE_TYPE       = 'PLANT'
                             AND FS.OPERATION_GROUP = 'W'
                             AND FS.VALID_YN        = 'Y'
                             AND TS.SITE_TYPE       = 'SALES'
                             AND TS.VALID_YN        = 'Y'
                             AND DM.MEASURE         = 'MKT_FCST'
                             AND TS.ATTRIBUTE2      = 'Y'  /* 자동 생성 여부 */
                             AND DM.QTY             > 0
                             AND DM.DIVISION_ID     = V_DIVISION_ID
                        ) Y
                      , SCP_MST_BOD_N_V Z
                  WHERE Y.BOD_ID = Z.BOD_ID
               ) R
             , DM_PLN_SHIPMENT_REQ E
         WHERE R.DIVISION_ID    = E.DIVISION_ID(+)
           AND R.PROJECT_CODE   = E.PROJECT_CODE(+)
           AND R.SCM_SITE_ID    = E.SCM_SITE_ID(+)
           AND R.ITEM_ID        = E.ITEM_ID(+)
           AND R.FCST_TYPE      = E.FCST_TYPE(+)
           AND R.INCOTERMS      = E.INCOTERMS(+)
           AND R.TRANSPORT_MODE = E.TRANSPORT_MODE(+)
           AND R.MEASURE        = E.MEASURE(+)
           AND R.PLANT_SITE_ID  = E.PLANT_SITE_ID(+)
           AND R.YYYYMMDD       = E.YYYYMMDD(+)
           AND R.YYYYMMDD      >= TO_CHAR(SYSDATE + NVL(R.SHIP_FROZEN, 10), 'YYYYMMDD')  /* 확정구간 보존 */
           AND R.YYYYMMDD      <  TO_CHAR(SYSDATE + 56 + 7, 'YYYYMMDD')                  /* 8주 + 7일 */
           AND E.DIVISION_ID   IS NULL                                                   /* 중복 방지 */
         GROUP BY R.DIVISION_ID
                , R.PROJECT_CODE
                , R.SCM_SITE_ID
                , R.ITEM_ID
                , R.FCST_TYPE
                , R.INCOTERMS
                , R.TRANSPORT_MODE
                /* , R.BOD_ID */
                , R.MEASURE
                , R.PLANT_SITE_ID
                /* , R.SITE_TYPE */
                , R.YYYYMMDD;
        /* =================================================================================================== */

        UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
           SET SEGMENT2         = NVL(V_SCP_PLAN_START_YYYYMMDD, '-')
             , SEGMENT3         = RPAD(TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'), 30)  /* CONVERT(CHAR(30), getdate(), 121) */
             , LAST_UPDATED_BY  = 'System'
             , LAST_UPDATE_DATE = SYSDATE
         WHERE LOOKUP_TYPE = 'DM_ETC_SETTING'
           AND SEGMENT1    = V_ETC_SETTING_SEG1;

      END IF;
    END IF;

    /* ----------------------------------------------------------- */
    /* TXN LOG */
    /* ----------------------------------------------------------- */
    V_LOG_TYPE    := 'TXN';
    V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
    /* SET @v_description = @p_plan_id; */
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    /* 트랜잭션 (COMMIT) */
    COMMIT;

  EXCEPTION
    WHEN OTHERS THEN
      ROLLBACK;

      /* ----------------------------------------------------------- */
      /* ERROR LOG */
      /* ----------------------------------------------------------- */
      V_SQL_ERR_CODE  := TO_CHAR(SQLCODE);
      V_SQL_ERR_MSG   := SUBSTR(SQLERRM, 1, 2000);
      V_SQL_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
      V_IN_PARA_DATA  := JSON_OBJECT( 'p_division_id' VALUE P_DIVISION_ID
                                    , 'p_plan_id'     VALUE P_PLAN_ID
                                      RETURNING VARCHAR2(2000 CHAR));
      BEGIN
        INSERT
          INTO SCM_SYS_LOG_BATCH
             ( PROGRAM_NAME
             , LOG_TYPE
             , LOG_COUNT
             , LOG_MESSAGE
             , DESCRIPTION
             , IN_PARA_DATA
             , SQL_ERR_CODE
             , SQL_ERR_MSG
             , SQL_BACKTRACE
             , EVENT_DATE
             , CREATION_DATE
             , CREATED_BY
             , LAST_UPDATE_DATE
             , LAST_UPDATED_BY )
        VALUES
             ( V_PROGRAM_NAME     /* ERROR_PROCEDURE() */
             , 'ERROR'
             , NULL
             , SUBSTR(V_SQL_ERR_MSG, 1, 1000)  /* ERROR_MESSAGE() */
             , NULL
             , V_IN_PARA_DATA
             , V_SQL_ERR_CODE
             , V_SQL_ERR_MSG
             , V_SQL_BACKTRACE
             , SYSDATE
             , SYSDATE
             , V_PROGRAM_NAME
             , SYSDATE
             , V_PROGRAM_NAME );
        COMMIT;
      END;

      /* AS-IS 결과셋 SELECT 'F' AS RESULT_CODE, ERR_MESSAGE 는 호출부가 쓰지 않아 반환 생략(인자 목록 AS-IS 유지) */
      /* IF( @v_err_message IS NULL OR @v_err_message ='') */
      /*   SELECT 'F' AS RESULT_CODE, '[' + CONVERT(NVARCHAR(10), ERROR_NUMBER()) + ']' + ERROR_MESSAGE() AS ERR_MESSAGE ; */
      /* ELSE */
      /*   SELECT 'N' AS RESULT_CODE, @v_err_message AS ERR_MESSAGE ; */

      /* IF OBJECT_ID('tempdb..#TMP_SCP_ANL_SHIPMENT_PLAN_FG') IS NOT NULL DROP TABLE #TMP_SCP_ANL_SHIPMENT_PLAN_FG */
      O_RETURN := 0;  /* AS-IS CATCH 에 RETURN 없음 → END LOG 까지 진행 후 MSSQL 기본값 0 */
  END;

  /* ----------------------------------------------------------- */
  /* END LOG */
  /* ----------------------------------------------------------- */
  V_LOG_TYPE    := 'END';
  V_LOG_MESSAGE := '########## END OF PROCEDURE ##########';
  /* SET @v_description = @p_plan_id; */
  D_EVENT_DATE  := SYSDATE;
  PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

  /* IF OBJECT_ID('tempdb..#TMP_SCP_ANL_SHIPMENT_PLAN_FG') IS NOT NULL DROP TABLE #TMP_SCP_ANL_SHIPMENT_PLAN_FG */
  DELETE FROM GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG;
  COMMIT;

  O_RETURN := 0;  /* AS-IS 명시 RETURN 없음 → MSSQL 기본값 0 */
END;