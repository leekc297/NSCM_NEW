-- ZIOUI1 SCM_MGR.PR_SCP_ANL_SHIPMENT_PLAN_FG_FIXED LAST_DDL 2026-12-11 11:51:37 조회 2026-12-15
PROCEDURE         PR_SCP_ANL_SHIPMENT_PLAN_FG_FIXED
    ( P_PLAN_CYCLE           IN VARCHAR2
    , P_PLAN_START_YYYYMMDD  IN VARCHAR2
    , P_PLAN_ID              IN VARCHAR2
    , P_MODELING_ID          IN VARCHAR2
    , P_SEQ                  IN VARCHAR2
    , P_PLAN_TYPE            IN VARCHAR2
    , P_MASTER_ID            IN VARCHAR2
    , P_DIVISION_ID          IN VARCHAR2
    , P_ENGINE_PLAN_ID       IN VARCHAR2
    , P_USER_ID              IN VARCHAR2 DEFAULT 'scp_batch'
    , O_RETURN OUT NUMBER  /* 오류 -1 / 정상 1 */
    )
/*
 * Program ID   : PR_SCP_ANL_SHIPMENT_PLAN_FG_FIXED
 * Description  : 최적화엔진 미수행시에도 직전 확정 Version 데이터를 현재 Version 으로 복제 적재
 *                PR -> 전주 FN 확정 Version / MA·SE·FN -> 동일 주차 직전 Type 확정 Version
 * OutTable     : SCP_ANL_SHIPMENT_PLAN_FG
 * Execute      : PR_SCP_ANL_SHIPMENT_PLAN_FG_FIXED('WEEKLY','20261109','1469','MODELING','1','PR','81::WEEKLY','81','1469::PR::1','scp_batch',:RTN)
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.11.17   ZIONEX      Initialize
 * 2026.12.04   ZIONEX      [PJ202650304] MEASURE 0 적재(5)항 추가 — AS-IS PR_SCP_ANL_SHIPMENT_PLAN_FG 7-1)·7-2)항 동형
 *                          (5-1 MKT_FCST·ALLOCATION 미존재 0 추가 / 5-2 MEASURE 별 BUCKET 일자별 0 채우기)
 *                          계획 구간 = [계획시작일, SCM_MST_PLAN.HORIZON_END_DATE] · 11-30 반영분 SHIP_PLAN_AMEND 0 채움 포함 대체
 */
AS
    V_BATCH_USER            VARCHAR2(150 CHAR);
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SCP_ANL_SHIPMENT_PLAN_FG_FIXED';
    V_LOG_TYPE              VARCHAR2(30 CHAR);
    N_LOG_COUNT             NUMBER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'SCP_ANL_SHIPMENT_PLAN_FG';
    D_EVENT_DATE            DATE;
    V_START_TIME            DATE;
    V_EXEC_TIME             VARCHAR2(10 CHAR);
    V_REF_START_YYYYMMDD    VARCHAR2(32 CHAR);   /* 참조(직전 확정) Version */
    V_REF_PLAN_TYPE         VARCHAR2(200 CHAR);
    N_REF_SEQ               NUMBER;
    V_DIVISION_GROUP        VARCHAR2(30 CHAR);   /* 사업부 그룹 = SCM_MST_DIVISION.ATTRIBUTE3 */
    N_SRC_SSP               NUMBER := 0;         /* SSP 뷰(CFM·REQ) 원천 존재 여부 */
    N_SRC_82                NUMBER := 0;         /* 82 ESS 동기화 원천 존재 여부 */
    V_DMD_VER               VARCHAR2(100 CHAR);  /* 프로젝트 페깅용 수요 버전 (RTF_FIXED 동형 자동 결정) */

    /* 계획 구간 종료일 + 1 (5항 MEASURE 0 적재 구간 상한) */
    V_PET_DATE              VARCHAR2(12 CHAR);
    V_HZN_WEEKDAY           NUMBER;
    V_HZN_MONDAY            VARCHAR2(8 CHAR);
    V_HZN_SUNDAY            VARCHAR2(8 CHAR);
BEGIN
    O_RETURN := 0;  /* 반환값 초기화 */
    V_BATCH_USER := P_USER_ID;

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SCP_ANL_SHIPMENT_PLAN_FG FIXED COPY LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    /* 임시 실행시간 확인용 */
    V_START_TIME := SYSDATE;

    /* 계획 구간 종료일 + 1 — AS-IS PR_SCP_ANL_SHIPMENT_PLAN_FG 동형(SCM_MST_PLAN.HORIZON_END_DATE + 1).
       PLAN_ID 로 찾지 못하면 해당 주차(월~일) 주간 계획의 종료일로 폴백.
       둘 다 없으면 NULL — 구간 상한을 모르므로 5)항 MEASURE 0 적재를 생략한다. */
    SELECT MAX(HORIZON_END_DATE)
      INTO V_PET_DATE
      FROM SCM_MST_PLAN
     WHERE DIVISION_ID = P_DIVISION_ID
       AND PLAN_ID     = P_PLAN_ID;

    IF V_PET_DATE IS NULL OR LENGTH(TRIM(V_PET_DATE)) <> 8 THEN
        V_HZN_WEEKDAY := MOD(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') - DATE '1900-01-01', 7) + 1;   
        V_HZN_MONDAY  := TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + (1 - V_HZN_WEEKDAY), 'YYYYMMDD');
        V_HZN_SUNDAY  := TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + (7 - V_HZN_WEEKDAY), 'YYYYMMDD');

        SELECT MAX(HORIZON_END_DATE)
          INTO V_PET_DATE
          FROM SCM_MST_PLAN
         WHERE PLAN_CYCLE  = P_PLAN_CYCLE
           AND DIVISION_ID = P_DIVISION_ID
           AND PLAN_NAME  >= V_HZN_MONDAY
           AND PLAN_NAME  <= V_HZN_SUNDAY;
    END IF;

    IF V_PET_DATE IS NOT NULL AND LENGTH(TRIM(V_PET_DATE)) = 8 THEN
        V_PET_DATE := TO_CHAR(TO_DATE(V_PET_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD');
    ELSE
        V_PET_DATE := NULL;
    END IF;

    /* 대상 Plan Type 검증 (PR/MA/SE/FN 전용) */
    IF P_PLAN_TYPE NOT IN ('PR', 'MA', 'SE', 'FN') THEN
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'INVALID PLAN_TYPE [' || P_PLAN_TYPE || '] : PR/MA/SE/FN 만 지원';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PLAN_TYPE CHECK';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
        O_RETURN := -1;
        RETURN;
    END IF;

    BEGIN
        /* 1. 참조 Version Setting */
        BEGIN
            SELECT PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , PLAN_SEQ
              INTO V_REF_START_YYYYMMDD
                 , V_REF_PLAN_TYPE
                 , N_REF_SEQ
              FROM ( SELECT A.PLAN_NAME AS PLAN_START_YYYYMMDD
                          , B.PLAN_TYPE
                          , B.PLAN_SEQ
                       FROM SCM_MST_PLAN        A
                          , SCM_MST_PLAN_DETAIL B
                      WHERE B.DIVISION_ID  = A.DIVISION_ID
                        AND B.PLAN_ID      = A.PLAN_ID
                        AND EXISTS (SELECT 1
                                      FROM SCP_ANL_SHIPMENT_PLAN_FG SA
                                     WHERE SA.DIVISION_ID         = A.DIVISION_ID
                                       AND SA.PLAN_START_YYYYMMDD = A.PLAN_NAME
                                       AND SA.PLAN_TYPE           = B.PLAN_TYPE
                                       AND SA.SEQ                 = B.PLAN_SEQ)
                        AND B.PLAN_STATUS  = '1'
                        AND B.ACTIVE_FLAG  = 'Y'
                        AND A.DIVISION_ID  = P_DIVISION_ID
                        AND A.PLAN_CYCLE   = P_PLAN_CYCLE
                        AND A.PLAN_NAME   >= TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 28, 'YYYYMMDD')
                        AND A.PLAN_NAME   <= P_PLAN_START_YYYYMMDD
                        AND (    (    A.PLAN_NAME = P_PLAN_START_YYYYMMDD
                                  AND CASE B.PLAN_TYPE WHEN 'PR' THEN 1 WHEN 'MA' THEN 2 WHEN 'SE' THEN 3 WHEN 'FN' THEN 4 END
                                    < CASE P_PLAN_TYPE WHEN 'PR' THEN 1 WHEN 'MA' THEN 2 WHEN 'SE' THEN 3 WHEN 'FN' THEN 4 END )
                              OR (    A.PLAN_NAME < P_PLAN_START_YYYYMMDD
                                  AND B.PLAN_TYPE = 'FN' ) )
                      ORDER BY A.PLAN_NAME DESC
                             , CASE B.PLAN_TYPE WHEN 'PR' THEN 1 WHEN 'MA' THEN 2 WHEN 'SE' THEN 3 WHEN 'FN' THEN 4 END DESC
                             , CASE WHEN B.CONFIRM_FLAG = 'Y' THEN 1 ELSE 2 END
                             , B.PLAN_SEQ DESC ) IA
             WHERE ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN V_REF_START_YYYYMMDD := NULL;
        END;

        IF V_REF_START_YYYYMMDD IS NULL THEN
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := '직전 확정 Version 없음 [' || P_DIVISION_ID || '][' || P_PLAN_START_YYYYMMDD || '][' || P_PLAN_TYPE || ']';
            V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' REFERENCE VERSION NOT FOUND';
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            O_RETURN := -1;
            RETURN;
        END IF;

        /* 참조 Version LOG */
        V_LOG_TYPE    := 'TXN';
        V_LOG_MESSAGE := 'FIXED COPY FROM [' || V_REF_START_YYYYMMDD || '][' || V_REF_PLAN_TYPE || '][' || TO_CHAR(N_REF_SEQ) || ']';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' TO [' || P_PLAN_START_YYYYMMDD || '][' || P_PLAN_TYPE || '][' || P_SEQ || ']';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        /* 2. 현재 Version 전 MEASURE 삭제 */
        DELETE
          FROM SCP_ANL_SHIPMENT_PLAN_FG
         WHERE DIVISION_ID         = P_DIVISION_ID
           AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE           = P_PLAN_TYPE
           AND SEQ                 = TO_NUMBER(P_SEQ);

        /* 3. 참조 Version 전 MEASURE 복사 (현재 계획시작일 이전 날짜 행 제외) */
        INSERT
          INTO SCP_ANL_SHIPMENT_PLAN_FG
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , TO_SITE
             , INCOTERMS
             , FROM_SITE
             , BOD_ID
             , MEASURE
             , YYYYMMDD
             , QTY
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
               /* PLAN_START_YYYYMMDD_DATE 는 가상 컬럼(파티션 키, 자동 계산)이라 INSERT 제외 */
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
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT DIVISION_ID
             , P_PLAN_START_YYYYMMDD
             , P_PLAN_TYPE
             , TO_NUMBER(P_SEQ)
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , TO_SITE
             , INCOTERMS
             , FROM_SITE
             , BOD_ID
             , MEASURE
             , YYYYMMDD
             , ROUND(QTY)   AS QTY 
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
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
             , P_USER_ID
             , SYSDATE
             , P_USER_ID
             , SYSDATE
          FROM SCP_ANL_SHIPMENT_PLAN_FG
         WHERE DIVISION_ID         = P_DIVISION_ID
           AND PLAN_START_YYYYMMDD = V_REF_START_YYYYMMDD
           AND PLAN_TYPE           = V_REF_PLAN_TYPE
           AND SEQ                 = N_REF_SEQ
           AND YYYYMMDD           >= P_PLAN_START_YYYYMMDD
           AND MEASURE            IN ('SHIP_PLAN','SHIP_PLAN_AMEND')
           AND QTY                 > 0
           ;

        /* TXN LOG */
        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_TYPE    := 'TXN';
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        /* 4. [PR 전용] 앞구간(SHIP_FROZEN 구간) 을 SSP 출하계획으로 대체
              참고 : PR_SCP_ENG_IN_PRE_PROC_FIXED_PLAN Frozen 기간 이내 로직(1-1 CFM·81 REQ·82 ESS)
              도착지(AS_SITE_PLANT 치환 후) 유형 MAX(SITE_TYPE)='PLANT' 행은 반제품 — SEMI_FIXED 가 적재하므로 FG 제외 */
        IF P_PLAN_TYPE = 'PR' THEN
            SELECT MAX(ATTRIBUTE3)
              INTO V_DIVISION_GROUP
              FROM SCM_MST_DIVISION
             WHERE DIVISION_ID = P_DIVISION_ID
               AND VALID_YN    = 'Y';

            SELECT COUNT(*)
              INTO N_SRC_SSP
              FROM SCM_DNM_SSP_PLAN_V
             WHERE DIVISION_ID = P_DIVISION_ID
               AND BIZ_TYPE   <> 'E'
               AND QTY         > 0
               AND ROWNUM      = 1;

            IF V_DIVISION_GROUP = '82' THEN
                SELECT COUNT(*)
                  INTO N_SRC_82
                  FROM SSP_ANL_SHIP_PLAN_ALL
                 WHERE DIVISION_ID          = P_DIVISION_ID
                   AND SHIPMENT_CONFIRM_QTY > 0
                   AND ROWNUM               = 1;
            END IF;

            IF N_SRC_SSP > 0 OR N_SRC_82 > 0 THEN
                /* 4-1. 대상 사이트 앞구간 복사행 삭제 (SHIP_PLAN·SHIP_PLAN_AMEND 한정)
                        사이트별 상한 = GREATEST(SHIP_FROZEN, ATTRIBUTE4) */
                DELETE
                  FROM SCP_ANL_SHIPMENT_PLAN_FG A
                 WHERE A.DIVISION_ID         = P_DIVISION_ID
                   AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                   AND A.PLAN_TYPE           = P_PLAN_TYPE
                   AND A.SEQ                 = TO_NUMBER(P_SEQ)
                   AND A.MEASURE IN ('SHIP_PLAN', 'SHIP_PLAN_AMEND')
                   AND EXISTS (SELECT 1
                                 FROM SCM_MST_SITE SA
                                WHERE SA.DIVISION_ID = A.DIVISION_ID
                                  AND SA.SCM_SITE_ID = A.FROM_SITE
                                  AND SA.SITE_TYPE   = 'PLANT'
                                  AND SA.VALID_YN    = 'Y'
                                  AND GREATEST(NVL(SA.SHIP_FROZEN, 0)
                                             , NVL(TO_NUMBER(SA.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 0)) > 0
                                  AND A.YYYYMMDD < TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                 + GREATEST(NVL(SA.SHIP_FROZEN, 0)
                                                          , NVL(TO_NUMBER(SA.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 0)), 'YYYYMMDD'));

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'DELETE ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR SHIP_FROZEN 구간 복사행 삭제';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

                /* 4-2. SSP 확정(CFM) 출하계획 적재 : [계획시작일, +SHIP_FROZEN) — 전극(BIZ_TYPE 'E') 제외
                        AS-IS 1-1 동형 : AS_SITE_PLANT 도착지 치환 + 치환 시 BOD 재선정(DAP·PRIORITY 최소)
                        + 40 그룹 Packer 품목 치환. 도착지(치환 후) PLANT 행은 반제품(SEMI) 제외 */
                INSERT
                  INTO SCP_ANL_SHIPMENT_PLAN_FG
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , TO_SITE
                     , INCOTERMS
                     , FROM_SITE
                     , BOD_ID
                     , MEASURE
                     , YYYYMMDD
                     , QTY
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT P_DIVISION_ID
                     , P_PLAN_START_YYYYMMDD
                     , P_PLAN_TYPE
                     , TO_NUMBER(P_SEQ)
                     , NVL((SELECT MIN(SB.OPERATION_GROUP)
                              FROM SCP_MST_FINAL_ITEM_V SB
                             WHERE SB.ITEM_ID = IA.ITEM_ID)
                         , SUBSTR(IA.FROM_SITE, INSTR(IA.FROM_SITE, '-', -1) + 1))  /* 분석기 10항 : 품목 원장 우선, 폴백 = 출발지 접미사 */
                     , IA.PROJECT_CODE
                     , IA.ITEM_ID
                     , IA.TO_SITE
                     , IA.INCOTERMS
                     , IA.FROM_SITE
                     , IA.BOD_ID
                     , MS.MEASURE
                     , IA.YYYYMMDD
                     , ROUND(QTY)   AS QTY 
                     , (SELECT MIN(SC.DIVISION_ID)
                          FROM SCM_MST_SITE SC
                         WHERE SC.SCM_SITE_ID = IA.FROM_SITE
                           AND SC.VALID_YN    = 'Y'
                           AND (V_DIVISION_GROUP = 'EE' OR SC.DIVISION_ID = P_DIVISION_ID))  /* 분석기 10항 ORIGIN 산식 */
                     , (SELECT MIN(SD.DIVISION_ID)
                          FROM SCM_MST_SITE SD
                         WHERE SD.SCM_SITE_ID = IA.TO_SITE
                           AND SD.VALID_YN    = 'Y'
                           AND (V_DIVISION_GROUP = 'EE' OR SD.DIVISION_ID = P_DIVISION_ID))
                     , (SELECT MIN(SE.ELECTRODE_TYPE)
                          FROM SCP_MST_FINAL_ITEM_V SE
                         WHERE SE.ITEM_ID = IA.ITEM_ID)
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM ( SELECT NVL(XA.PROJECT_CODE, '-')                            AS PROJECT_CODE
                              , XA.ITEM_ID
                              , XA.TO_SITE
--                              , CASE WHEN XA.NEW_BOD_ID IS NOT NULL
--                                     THEN 'DAP'
--                                     ELSE NVL(XA.INCOTERMS, '-')
--                                END                                                  AS INCOTERMS
                              , NVL(XA.INCOTERMS, '-')                               AS INCOTERMS
                              , XA.FROM_SITE
--                              , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')              AS BOD_ID
                              , NVL(XA.BOD_ID, '-')                                  AS BOD_ID
                              , XA.YYYYMMDD
                              , SUM(XA.QTY)                                          AS QTY
                           FROM ( SELECT A.FROM_SITE
                                       , NVL(MD.SEGMENT1, A.TO_SITE)                 AS TO_SITE   /* AS_SITE_PLANT 도착지 치환 */
                                       , CASE WHEN V_DIVISION_GROUP = '40'
                                              THEN NVL(FI.PACKER_PLAN_ITEM_ID, A.ITEM_ID)
                                              ELSE A.ITEM_ID
                                         END                                         AS ITEM_ID   /* 40 그룹 OSP Packer 품목 치환 */
                                       , A.PROJECT_CODE
                                       , NVL(I.INCOTERMS, A.INCOTERMS)               AS INCOTERMS
                                       , A.BOD_ID
--                                       , CASE WHEN MD.SEGMENT1 IS NULL THEN NULL
--                                              ELSE (SELECT MIN(SF.BOD_ID) KEEP (DENSE_RANK FIRST ORDER BY SF.PRIORITY)
--                                                      FROM SCP_MST_BOD_N_V SF
--                                                     WHERE SF.DIVISION_ID    = A.DIVISION_ID
--                                                       AND SF.FROM_SITE      = A.FROM_SITE
--                                                       AND SF.TO_SITE        = MD.SEGMENT1
--                                                       AND SF.INCOTERMS      = 'DAP'
--                                                       AND SF.TRANSPORT_MODE = A.TRANSPORT_MODE
--                                                       AND A.YYYYMMDD BETWEEN SF.FROM_YYYYMMDD AND SF.TO_YYYYMMDD
--                                                       AND SF.BOD_VALID_YN   = 'Y')
--                                         END                                         AS NEW_BOD_I /* 치환 시 BOD 재선정(DAP·PRIORITY 최소) */
                                       , A.YYYYMMDD
                                       , A.QTY
                                       , NVL((SELECT MAX(SG.SITE_TYPE)
                                                FROM SCM_MST_SITE SG
                                               WHERE SG.SCM_SITE_ID = NVL(MD.SEGMENT1, A.TO_SITE)), '-') AS TO_SITE_TYPE  /* 산출 뷰 SEMI_YN 동형 */
                                    FROM SCM_DNM_SSP_PLAN_V           A
                                       , SCM_MST_SITE                 B
                                       , SCM_ADM_LOOKUP_MASTER_DETAIL MD
                                       , SCP_MST_FINAL_ITEM           FI
                                       , SCP_MST_BOD_N_V              I            
                                   WHERE B.DIVISION_ID     = A.DIVISION_ID
                                     AND B.SCM_SITE_ID     = A.FROM_SITE
                                     AND MD.SEGMENT3(+)    = A.DIVISION_ID
                                     AND MD.SEGMENT2(+)    = A.TO_SITE
                                     AND FI.DIVISION_ID(+) = A.DIVISION_ID
                                     AND FI.ITEM_ID(+)     = A.ITEM_ID
                                     AND A.BOD_ID          = I.BOD_ID(+)
                                     AND MD.LOOKUP_TYPE(+) = 'AS_SITE_PLANT'
                                     AND MD.VALID_YN(+)    = 'Y'
                                     AND B.SITE_TYPE       = 'PLANT'
                                     AND B.VALID_YN        = 'Y'
                                     AND B.OPERATION_GROUP  <> 'W'
                                     AND A.SSP_TYPE        = 'CFM'
                                     AND A.BIZ_TYPE       <> 'E'
                                     AND A.QTY             > 0
                                     AND A.DIVISION_ID     = P_DIVISION_ID
                                     AND A.YYYYMMDD       >= P_PLAN_START_YYYYMMDD
                                     AND A.YYYYMMDD       <  TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(B.SHIP_FROZEN, 0), 'YYYYMMDD')
                                ) XA
                          WHERE XA.TO_SITE_TYPE <> 'PLANT'   /* 도착지 PLANT = 반제품(SEMI) — SEMI_FIXED 적재 */
                          GROUP BY NVL(XA.PROJECT_CODE, '-')
                                 , XA.ITEM_ID
                                 , XA.TO_SITE
                                 , NVL(XA.INCOTERMS, '-')
--                                 , CASE WHEN XA.NEW_BOD_ID IS NOT NULL THEN 'DAP' ELSE NVL(XA.INCOTERMS, '-') END
                                 , XA.FROM_SITE
                                 , NVL(XA.BOD_ID, '-')
                                 , XA.YYYYMMDD ) IA
                     , ( SELECT 'SHIP_PLAN' AS MEASURE FROM DUAL
                         UNION ALL SELECT 'SHIP_PLAN_AMEND' FROM DUAL ) MS;

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR SSP CFM 적재';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

                /* 4-3. [81 그룹] SSP REQ 동기화 적재 : [+SHIP_FROZEN, +ATTRIBUTE4) — ATTRIBUTE4 > 0 사이트만
                        AS-IS 1-1 81 동형 : AS_SITE_PLANT 치환 + BOD 재선정. 도착지(치환 후) PLANT 행 제외 */
                IF V_DIVISION_GROUP = '81' THEN
                    INSERT
                      INTO SCP_ANL_SHIPMENT_PLAN_FG
                         ( DIVISION_ID
                         , PLAN_START_YYYYMMDD
                         , PLAN_TYPE
                         , SEQ
                         , BIZ_TYPE
                         , PROJECT_CODE
                         , ITEM_ID
                         , TO_SITE
                         , INCOTERMS
                         , FROM_SITE
                         , BOD_ID
                         , MEASURE
                         , YYYYMMDD
                         , QTY
                         , ORIGIN_FROM_DIVISION_ID
                         , ORIGIN_TO_DIVISION_ID
                         , ELECTRODE_TYPE
                         , CREATED_BY
                         , CREATION_DATE
                         , LAST_UPDATED_BY
                         , LAST_UPDATE_DATE )
                    SELECT P_DIVISION_ID
                         , P_PLAN_START_YYYYMMDD
                         , P_PLAN_TYPE
                         , TO_NUMBER(P_SEQ)
                         , NVL((SELECT MIN(SB.OPERATION_GROUP)
                                  FROM SCP_MST_FINAL_ITEM_V SB
                                 WHERE SB.ITEM_ID = IA.ITEM_ID)
                             , SUBSTR(IA.FROM_SITE, INSTR(IA.FROM_SITE, '-', -1) + 1))
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.TO_SITE
                         , IA.INCOTERMS
                         , IA.FROM_SITE
                         , IA.BOD_ID
                         , MS.MEASURE
                         , IA.YYYYMMDD
                         , ROUND(QTY)   AS QTY 
                         , (SELECT MIN(SC.DIVISION_ID)
                              FROM SCM_MST_SITE SC
                             WHERE SC.SCM_SITE_ID = IA.FROM_SITE
                               AND SC.VALID_YN    = 'Y'
                               AND (V_DIVISION_GROUP = 'EE' OR SC.DIVISION_ID = P_DIVISION_ID))
                         , (SELECT MIN(SD.DIVISION_ID)
                              FROM SCM_MST_SITE SD
                             WHERE SD.SCM_SITE_ID = IA.TO_SITE
                               AND SD.VALID_YN    = 'Y'
                               AND (V_DIVISION_GROUP = 'EE' OR SD.DIVISION_ID = P_DIVISION_ID))
                         , (SELECT MIN(SE.ELECTRODE_TYPE)
                              FROM SCP_MST_FINAL_ITEM_V SE
                             WHERE SE.ITEM_ID = IA.ITEM_ID)
                         , P_USER_ID
                         , SYSDATE
                         , P_USER_ID
                         , SYSDATE
                      FROM ( SELECT NVL(XA.PROJECT_CODE, '-')                            AS PROJECT_CODE
                                  , XA.ITEM_ID
                                  , XA.TO_SITE
                                  , CASE WHEN XA.NEW_BOD_ID IS NOT NULL
                                         THEN 'DAP'
                                         ELSE NVL(XA.INCOTERMS, '-')
                                    END                                                  AS INCOTERMS
                                  , XA.FROM_SITE
                                  , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')              AS BOD_ID
                                  , XA.YYYYMMDD
                                  , SUM(XA.QTY)                                          AS QTY
                               FROM ( SELECT A.FROM_SITE
                                           , NVL(MD.SEGMENT1, A.TO_SITE)                 AS TO_SITE
                                           , A.ITEM_ID
                                           , A.PROJECT_CODE
                                           , A.INCOTERMS
                                           , A.BOD_ID
                                           , CASE WHEN MD.SEGMENT1 IS NULL THEN NULL
                                                  ELSE (SELECT MIN(SF.BOD_ID) KEEP (DENSE_RANK FIRST ORDER BY SF.PRIORITY)
                                                          FROM SCP_MST_BOD_N_V SF
                                                         WHERE SF.DIVISION_ID    = A.DIVISION_ID
                                                           AND SF.FROM_SITE      = A.FROM_SITE
                                                           AND SF.TO_SITE        = MD.SEGMENT1
                                                           AND SF.INCOTERMS      = 'DAP'
                                                           AND SF.TRANSPORT_MODE = A.TRANSPORT_MODE
                                                           AND A.YYYYMMDD BETWEEN SF.FROM_YYYYMMDD AND SF.TO_YYYYMMDD
                                                           AND SF.BOD_VALID_YN   = 'Y')
                                             END                                         AS NEW_BOD_ID
                                           , A.YYYYMMDD
                                           , A.QTY
                                           , NVL((SELECT MAX(SG.SITE_TYPE)
                                                    FROM SCM_MST_SITE SG
                                                   WHERE SG.SCM_SITE_ID = NVL(MD.SEGMENT1, A.TO_SITE)), '-') AS TO_SITE_TYPE
                                        FROM SCM_DNM_SSP_PLAN_V           A
                                           , SCM_MST_SITE                 B
                                           , SCM_ADM_LOOKUP_MASTER_DETAIL MD
                                       WHERE B.DIVISION_ID     = A.DIVISION_ID
                                         AND B.SCM_SITE_ID     = A.FROM_SITE
                                         AND MD.SEGMENT3(+)    = A.DIVISION_ID
                                         AND MD.SEGMENT2(+)    = A.TO_SITE
                                         AND MD.LOOKUP_TYPE(+) = 'AS_SITE_PLANT'
                                         AND MD.VALID_YN(+)    = 'Y'
                                         AND B.SITE_TYPE       = 'PLANT'
                                         AND B.VALID_YN        = 'Y'
                                         AND B.OPERATION_GROUP <> 'W'
                                         AND NVL(TO_NUMBER(B.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 0) > 0
                                         AND A.SSP_TYPE        = 'REQ'
                                         AND A.BIZ_TYPE       <> 'E'
                                         AND A.QTY             > 0
                                         AND A.DIVISION_ID     = P_DIVISION_ID
                                         AND A.YYYYMMDD       >= TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(B.SHIP_FROZEN, 0), 'YYYYMMDD')
                                         AND A.YYYYMMDD       <  TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + TO_NUMBER(B.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 'YYYYMMDD')
                                    ) XA
                              WHERE XA.TO_SITE_TYPE <> 'PLANT'   /* 도착지 PLANT = 반제품(SEMI) — SEMI_FIXED 적재 */
                              GROUP BY NVL(XA.PROJECT_CODE, '-')
                                     , XA.ITEM_ID
                                     , XA.TO_SITE
                                     , CASE WHEN XA.NEW_BOD_ID IS NOT NULL THEN 'DAP' ELSE NVL(XA.INCOTERMS, '-') END
                                     , XA.FROM_SITE
                                     , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')
                                     , XA.YYYYMMDD ) IA
                         , ( SELECT 'SHIP_PLAN' AS MEASURE FROM DUAL
                             UNION ALL SELECT 'SHIP_PLAN_AMEND' FROM DUAL ) MS;

                    N_LOG_COUNT   := SQL%ROWCOUNT;
                    V_LOG_TYPE    := 'TXN';
                    V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR 81 SSP REQ 동기화 적재';
                    D_EVENT_DATE  := SYSDATE;
                    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
                END IF;

                /* 4-4. [82 그룹] ESS 동기화 적재 : 최신 작성본(SSP_ANL_SHIP_PLAN_ALL) — [+SHIP_FROZEN, +ATTRIBUTE4)
                        AS-IS 1-1 82 동형 : AS_SITE_PLANT 치환 + BOD 재선정 + 도착지(치환 후) SALES 사이트 한정 */
                IF V_DIVISION_GROUP = '82' AND N_SRC_82 > 0 THEN
                    INSERT
                      INTO SCP_ANL_SHIPMENT_PLAN_FG
                         ( DIVISION_ID
                         , PLAN_START_YYYYMMDD
                         , PLAN_TYPE
                         , SEQ
                         , BIZ_TYPE
                         , PROJECT_CODE
                         , ITEM_ID
                         , TO_SITE
                         , INCOTERMS
                         , FROM_SITE
                         , BOD_ID
                         , MEASURE
                         , YYYYMMDD
                         , QTY
                         , ORIGIN_FROM_DIVISION_ID
                         , ORIGIN_TO_DIVISION_ID
                         , ELECTRODE_TYPE
                         , CREATED_BY
                         , CREATION_DATE
                         , LAST_UPDATED_BY
                         , LAST_UPDATE_DATE )
                    SELECT P_DIVISION_ID
                         , P_PLAN_START_YYYYMMDD
                         , P_PLAN_TYPE
                         , TO_NUMBER(P_SEQ)
                         , NVL((SELECT MIN(SB.OPERATION_GROUP)
                                  FROM SCP_MST_FINAL_ITEM_V SB
                                 WHERE SB.ITEM_ID = IA.ITEM_ID)
                             , SUBSTR(IA.FROM_SITE, INSTR(IA.FROM_SITE, '-', -1) + 1))
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.TO_SITE
                         , IA.INCOTERMS
                         , IA.FROM_SITE
                         , IA.BOD_ID
                         , MS.MEASURE
                         , IA.YYYYMMDD
                         , ROUND(QTY)   AS QTY 
                         , IA.ORIGIN_FROM_DIVISION_ID   /* 11-25 추가분 유지 — GROUP BY 누락(ORA-00979) 은 MAX 집계로 보정 */
                         , IA.ORIGIN_TO_DIVISION_ID
                         , (SELECT MIN(SE.ELECTRODE_TYPE)
                              FROM SCP_MST_FINAL_ITEM_V SE
                             WHERE SE.ITEM_ID = IA.ITEM_ID)
                         , P_USER_ID
                         , SYSDATE
                         , P_USER_ID
                         , SYSDATE
                      FROM ( SELECT NVL(XA.PROJECT_CODE, '-')                            AS PROJECT_CODE
                                  , XA.ITEM_ID
                                  , XA.TO_SITE
                                  , CASE WHEN XA.NEW_BOD_ID IS NOT NULL
                                         THEN 'DAP'
                                         ELSE NVL(XA.INCOTERMS, '-')
                                    END                                                  AS INCOTERMS
                                  , XA.FROM_SITE
                                  , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')              AS BOD_ID
                                  , XA.YYYYMMDD
                                  , SUM(XA.QTY)                                          AS QTY
                                  , MAX(XA.ORIGIN_FROM_DIVISION_ID)                      AS ORIGIN_FROM_DIVISION_ID
                                  , MAX(XA.ORIGIN_TO_DIVISION_ID)                        AS ORIGIN_TO_DIVISION_ID
                               FROM ( SELECT A.FROM_SITE
                                           , NVL(MD.SEGMENT1, A.TO_SITE)                 AS TO_SITE
                                           , A.ITEM_ID
                                           , A.PROJECT_CODE
                                           , A.INCOTERMS
                                           , A.BOD_ID
                                           , CASE WHEN MD.SEGMENT1 IS NULL THEN NULL
                                                  ELSE (SELECT MIN(SF.BOD_ID) KEEP (DENSE_RANK FIRST ORDER BY SF.PRIORITY)
                                                          FROM SCP_MST_BOD_N_V SF
                                                         WHERE SF.DIVISION_ID    = A.DIVISION_ID
                                                           AND SF.FROM_SITE      = A.FROM_SITE
                                                           AND SF.TO_SITE        = MD.SEGMENT1
                                                           AND SF.INCOTERMS      = 'DAP'
                                                           AND SF.TRANSPORT_MODE = A.TRANSPORT_MODE
                                                           AND A.YYYYMMDD BETWEEN SF.FROM_YYYYMMDD AND SF.TO_YYYYMMDD
                                                           AND SF.BOD_VALID_YN   = 'Y')
                                             END                                         AS NEW_BOD_ID
                                           , A.YYYYMMDD
                                           , A.SHIPMENT_CONFIRM_QTY                      AS QTY
                                           , A.ORIGIN_FROM_DIVISION_ID
                                           , A.ORIGIN_TO_DIVISION_ID
                                        FROM SSP_ANL_SHIP_PLAN_ALL          A
                                           , ( SELECT DIVISION_ID
                                                    , COMPANY_ID
                                                    , MAX(PLAN_START_YYYYMMDD) AS PLAN_START_YYYYMMDD
                                                 FROM SSP_ANL_SHIP_PLAN_ALL
                                                WHERE DIVISION_ID = P_DIVISION_ID
                                                GROUP BY DIVISION_ID, COMPANY_ID ) IB
                                           , SCM_MST_SITE                   B
                                           , SCM_MST_SITE                   C
                                           , SCM_ADM_LOOKUP_MASTER_DETAIL   MD
                                       WHERE A.DIVISION_ID         = IB.DIVISION_ID
                                         AND A.COMPANY_ID          = IB.COMPANY_ID
                                         AND A.PLAN_START_YYYYMMDD = IB.PLAN_START_YYYYMMDD
                                         AND B.DIVISION_ID         = A.DIVISION_ID
                                         AND B.SCM_SITE_ID         = A.FROM_SITE
                                         AND MD.SEGMENT3(+)        = A.DIVISION_ID
                                         AND MD.SEGMENT2(+)        = A.TO_SITE
                                         AND C.DIVISION_ID         = A.DIVISION_ID
                                         AND C.SCM_SITE_ID         = NVL(MD.SEGMENT1, A.TO_SITE)   /* 도착지(치환 후) SALES 한정 (AS-IS 동형) */
                                         AND MD.LOOKUP_TYPE(+)     = 'AS_SITE_PLANT'
                                         AND MD.VALID_YN(+)        = 'Y'
                                         AND B.SITE_TYPE           = 'PLANT'
                                         AND B.VALID_YN            = 'Y'
                                         AND B.OPERATION_GROUP <> 'W'
                                         AND C.SITE_TYPE           = 'SALES'
                                         AND C.VALID_YN            = 'Y'
                                         AND NVL(TO_NUMBER(B.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 0) > 0
                                         AND A.SHIPMENT_CONFIRM_QTY > 0
                                         AND A.DIVISION_ID         = P_DIVISION_ID
                                         AND A.YYYYMMDD           >= TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(B.SHIP_FROZEN, 0), 'YYYYMMDD')
                                         AND A.YYYYMMDD           <  TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + TO_NUMBER(B.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 'YYYYMMDD')
                                    ) XA
                              GROUP BY NVL(XA.PROJECT_CODE, '-')
                                     , XA.ITEM_ID
                                     , XA.TO_SITE
                                     , CASE WHEN XA.NEW_BOD_ID IS NOT NULL THEN 'DAP' ELSE NVL(XA.INCOTERMS, '-') END
                                     , XA.FROM_SITE
                                     , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')
                                     , XA.YYYYMMDD ) IA
                         , ( SELECT 'SHIP_PLAN' AS MEASURE FROM DUAL
                             UNION ALL SELECT 'SHIP_PLAN_AMEND' FROM DUAL ) MS;

                    N_LOG_COUNT   := SQL%ROWCOUNT;
                    V_LOG_TYPE    := 'TXN';
                    V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR 82 ESS 동기화 적재';
                    D_EVENT_DATE  := SYSDATE;
                    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
                END IF;

                /* 4-5. 프로젝트 페깅 에뮬레이션 — AS-IS 는 엔진이 확정 출하를 프로젝트별 수요에 페깅해 산출을 분할
                       (SSP 원천은 프로젝트 없음 — 분할이 없으면 RTF 재계산에서 프로젝트 수요가 공급을 받지 못함).
                       수요 축 = PR_SCP_ANL_RTF_SIMULATION_FIXED 동형
                       (DM_PLN_NET_DEMAND 최신 CUTOFF 버전 · 납기 NVL(ATTRIBUTE1, YYYYMMDD) · [계획시작일, +365]).
                       분할 규칙 = (ITEM×TO_SITE) 공급 날짜 오름차순 × 수요 납기 오름차순 FIFO, 잔여는 '-' */
                BEGIN
                    SELECT VERSION_NO
                      INTO V_DMD_VER
                      FROM ( SELECT VERSION_NO
                               FROM DM_PLN_NET_DEMAND
                              WHERE DIVISION_ID = P_DIVISION_ID
                              GROUP BY VERSION_NO
                              ORDER BY MAX(CUTOFF_YYYYMMDD) DESC
                                     , MAX(CREATION_DATE) DESC
                                     , VERSION_NO DESC ) IA
                     WHERE ROWNUM = 1;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN V_DMD_VER := NULL;
                END;

                IF V_DMD_VER IS NOT NULL THEN
                    DELETE
                      FROM GT_SPFG_PJT_SPLIT;

                    /* 4-5-1. 분할 계산 — 공급('-' 프로젝트 SHIP_PLAN) 누적구간 × 수요 프로젝트 누적구간 교집합 + 잔여 */
                    INSERT
                      INTO GT_SPFG_PJT_SPLIT
                         ( BIZ_TYPE
                         , PROJECT_CODE
                         , ITEM_ID
                         , TO_SITE
                         , INCOTERMS
                         , FROM_SITE
                         , BOD_ID
                         , YYYYMMDD
                         , QTY
                         , ORIGIN_FROM_DIVISION_ID
                         , ORIGIN_TO_DIVISION_ID
                         , ELECTRODE_TYPE )
                    SELECT IA.BIZ_TYPE
                         , XA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.TO_SITE
                         , IA.INCOTERMS
                         , IA.FROM_SITE
                         , IA.BOD_ID
                         , IA.YYYYMMDD
                         , LEAST(IA.S_END, XA.D_END) - GREATEST(IA.S_END - IA.QTY, XA.D_END - XA.QTY)
                         , IA.ORIGIN_FROM_DIVISION_ID
                         , IA.ORIGIN_TO_DIVISION_ID
                         , IA.ELECTRODE_TYPE
                      FROM ( SELECT A.BIZ_TYPE
                                  , A.ITEM_ID
                                  , A.TO_SITE
                                  , A.INCOTERMS
                                  , A.FROM_SITE
                                  , A.BOD_ID
                                  , A.YYYYMMDD
                                  , A.QTY
                                  , A.ORIGIN_FROM_DIVISION_ID
                                  , A.ORIGIN_TO_DIVISION_ID
                                  , A.ELECTRODE_TYPE
                                  , SUM(A.QTY) OVER (PARTITION BY A.ITEM_ID, A.TO_SITE
                                                     ORDER BY A.YYYYMMDD, A.FROM_SITE, A.INCOTERMS, A.BOD_ID
                                                     ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS S_END
                               FROM SCP_ANL_SHIPMENT_PLAN_FG A
                              WHERE A.DIVISION_ID         = P_DIVISION_ID
                                AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                                AND A.PLAN_TYPE           = P_PLAN_TYPE
                                AND A.SEQ                 = TO_NUMBER(P_SEQ)
                                AND A.MEASURE             = 'SHIP_PLAN'
                                AND A.PROJECT_CODE        = '-'
                                AND A.QTY                 > 0
                                AND EXISTS (SELECT 1
                                              FROM SCM_MST_SITE SC
                                             WHERE SC.DIVISION_ID = A.DIVISION_ID
                                               AND SC.SCM_SITE_ID = A.FROM_SITE
                                               AND SC.SITE_TYPE   = 'PLANT'
                                               AND SC.VALID_YN    = 'Y'
                                               AND A.YYYYMMDD < TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                              + GREATEST(NVL(SC.SHIP_FROZEN, 0)
                                                                       , NVL(TO_NUMBER(SC.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 0)), 'YYYYMMDD')) ) IA
                         , ( SELECT SB.ITEM_ID
                                  , SB.TO_SITE
                                  , SB.PROJECT_CODE
                                  , SB.QTY
                                  , SUM(SB.QTY) OVER (PARTITION BY SB.ITEM_ID, SB.TO_SITE
                                                      ORDER BY SB.MIN_DUE, SB.PROJECT_CODE
                                                      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS D_END
                               FROM ( SELECT D.ITEM_ID
                                           , D.SCM_SITE_ID                        AS TO_SITE
                                           , NVL(D.PROJECT_CODE, '-')             AS PROJECT_CODE
                                           , SUM(D.QTY)                           AS QTY
                                           , MIN(NVL(D.ATTRIBUTE1, D.YYYYMMDD))   AS MIN_DUE
                                        FROM DM_PLN_NET_DEMAND D
                                       WHERE D.VERSION_NO  = V_DMD_VER
                                         AND D.DIVISION_ID = P_DIVISION_ID
                                         AND D.QTY         > 0
                                         AND NVL(D.ATTRIBUTE1, D.YYYYMMDD) >= P_PLAN_START_YYYYMMDD
                                         AND NVL(D.ATTRIBUTE1, D.YYYYMMDD) <= TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 365, 'YYYYMMDD')
                                       GROUP BY D.ITEM_ID
                                              , D.SCM_SITE_ID
                                              , NVL(D.PROJECT_CODE, '-') ) SB ) XA
                     WHERE XA.ITEM_ID        = IA.ITEM_ID
                       AND XA.TO_SITE        = IA.TO_SITE
                       AND XA.D_END - XA.QTY < IA.S_END
                       AND IA.S_END - IA.QTY < XA.D_END
                    UNION ALL
                    SELECT IB.BIZ_TYPE
                         , '-'
                         , IB.ITEM_ID
                         , IB.TO_SITE
                         , IB.INCOTERMS
                         , IB.FROM_SITE
                         , IB.BOD_ID
                         , IB.YYYYMMDD
                         , IB.S_END - GREATEST(IB.S_END - IB.QTY, NVL(SD.D_TOT, 0))
                         , IB.ORIGIN_FROM_DIVISION_ID
                         , IB.ORIGIN_TO_DIVISION_ID
                         , IB.ELECTRODE_TYPE
                      FROM ( SELECT A.BIZ_TYPE
                                  , A.ITEM_ID
                                  , A.TO_SITE
                                  , A.INCOTERMS
                                  , A.FROM_SITE
                                  , A.BOD_ID
                                  , A.YYYYMMDD
                                  , A.QTY
                                  , A.ORIGIN_FROM_DIVISION_ID
                                  , A.ORIGIN_TO_DIVISION_ID
                                  , A.ELECTRODE_TYPE
                                  , SUM(A.QTY) OVER (PARTITION BY A.ITEM_ID, A.TO_SITE
                                                     ORDER BY A.YYYYMMDD, A.FROM_SITE, A.INCOTERMS, A.BOD_ID
                                                     ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS S_END
                               FROM SCP_ANL_SHIPMENT_PLAN_FG A
                              WHERE A.DIVISION_ID         = P_DIVISION_ID
                                AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                                AND A.PLAN_TYPE           = P_PLAN_TYPE
                                AND A.SEQ                 = TO_NUMBER(P_SEQ)
                                AND A.MEASURE             = 'SHIP_PLAN'
                                AND A.PROJECT_CODE        = '-'
                                AND A.QTY                 > 0
                                AND EXISTS (SELECT 1
                                              FROM SCM_MST_SITE SC
                                             WHERE SC.DIVISION_ID = A.DIVISION_ID
                                               AND SC.SCM_SITE_ID = A.FROM_SITE
                                               AND SC.SITE_TYPE   = 'PLANT'
                                               AND SC.VALID_YN    = 'Y'
                                               AND A.YYYYMMDD < TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                              + GREATEST(NVL(SC.SHIP_FROZEN, 0)
                                                                       , NVL(TO_NUMBER(SC.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 0)), 'YYYYMMDD')) ) IB
                         , ( SELECT D.ITEM_ID
                                  , D.SCM_SITE_ID AS TO_SITE
                                  , SUM(D.QTY)    AS D_TOT
                               FROM DM_PLN_NET_DEMAND D
                              WHERE D.VERSION_NO  = V_DMD_VER
                                AND D.DIVISION_ID = P_DIVISION_ID
                                AND D.QTY         > 0
                                AND NVL(D.ATTRIBUTE1, D.YYYYMMDD) >= P_PLAN_START_YYYYMMDD
                                AND NVL(D.ATTRIBUTE1, D.YYYYMMDD) <= TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 365, 'YYYYMMDD')
                              GROUP BY D.ITEM_ID
                                     , D.SCM_SITE_ID ) SD
                     WHERE SD.ITEM_ID(+) = IB.ITEM_ID
                       AND SD.TO_SITE(+) = IB.TO_SITE
                       AND IB.S_END - GREATEST(IB.S_END - IB.QTY, NVL(SD.D_TOT, 0)) > 0;

                    N_LOG_COUNT := SQL%ROWCOUNT;

                    IF N_LOG_COUNT > 0 THEN
                        /* 4-5-2. 분할 원본('-' 프로젝트) 삭제 */
                        DELETE
                          FROM SCP_ANL_SHIPMENT_PLAN_FG A
                         WHERE A.DIVISION_ID         = P_DIVISION_ID
                           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                           AND A.PLAN_TYPE           = P_PLAN_TYPE
                           AND A.SEQ                 = TO_NUMBER(P_SEQ)
                           AND A.MEASURE IN ('SHIP_PLAN', 'SHIP_PLAN_AMEND')
                           AND A.PROJECT_CODE        = '-'
                           AND A.QTY                 > 0
                           AND EXISTS (SELECT 1
                                         FROM SCM_MST_SITE SC
                                        WHERE SC.DIVISION_ID = A.DIVISION_ID
                                          AND SC.SCM_SITE_ID = A.FROM_SITE
                                          AND SC.SITE_TYPE   = 'PLANT'
                                          AND SC.VALID_YN    = 'Y'
                                          AND A.YYYYMMDD < TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                         + GREATEST(NVL(SC.SHIP_FROZEN, 0)
                                                                  , NVL(TO_NUMBER(SC.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 0)), 'YYYYMMDD'));

                        /* 4-5-3. 동일 키 기존 행(원천 프로젝트 보유 행)에는 합산 */
                        UPDATE SCP_ANL_SHIPMENT_PLAN_FG A
                           SET A.QTY = A.QTY + ( SELECT SUM(IA.QTY)
                                                   FROM GT_SPFG_PJT_SPLIT IA
                                                  WHERE IA.BIZ_TYPE     = A.BIZ_TYPE
                                                    AND IA.PROJECT_CODE = A.PROJECT_CODE
                                                    AND IA.ITEM_ID      = A.ITEM_ID
                                                    AND IA.TO_SITE      = A.TO_SITE
                                                    AND IA.INCOTERMS    = A.INCOTERMS
                                                    AND IA.FROM_SITE    = A.FROM_SITE
                                                    AND IA.BOD_ID       = A.BOD_ID
                                                    AND IA.YYYYMMDD     = A.YYYYMMDD )
                         WHERE A.DIVISION_ID         = P_DIVISION_ID
                           AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                           AND A.PLAN_TYPE           = P_PLAN_TYPE
                           AND A.SEQ                 = TO_NUMBER(P_SEQ)
                           AND A.MEASURE IN ('SHIP_PLAN', 'SHIP_PLAN_AMEND')
                           AND EXISTS ( SELECT 1
                                          FROM GT_SPFG_PJT_SPLIT IB
                                         WHERE IB.BIZ_TYPE     = A.BIZ_TYPE
                                           AND IB.PROJECT_CODE = A.PROJECT_CODE
                                           AND IB.ITEM_ID      = A.ITEM_ID
                                           AND IB.TO_SITE      = A.TO_SITE
                                           AND IB.INCOTERMS    = A.INCOTERMS
                                           AND IB.FROM_SITE    = A.FROM_SITE
                                           AND IB.BOD_ID       = A.BOD_ID
                                           AND IB.YYYYMMDD     = A.YYYYMMDD );

                        /* 4-5-4. 분할 결과 적재 (기존 키 외) */
                        INSERT
                          INTO SCP_ANL_SHIPMENT_PLAN_FG
                             ( DIVISION_ID
                             , PLAN_START_YYYYMMDD
                             , PLAN_TYPE
                             , SEQ
                             , BIZ_TYPE
                             , PROJECT_CODE
                             , ITEM_ID
                             , TO_SITE
                             , INCOTERMS
                             , FROM_SITE
                             , BOD_ID
                             , MEASURE
                             , YYYYMMDD
                             , QTY
                             , ORIGIN_FROM_DIVISION_ID
                             , ORIGIN_TO_DIVISION_ID
                             , ELECTRODE_TYPE
                             , CREATED_BY
                             , CREATION_DATE
                             , LAST_UPDATED_BY
                             , LAST_UPDATE_DATE )
                        SELECT P_DIVISION_ID
                             , P_PLAN_START_YYYYMMDD
                             , P_PLAN_TYPE
                             , TO_NUMBER(P_SEQ)
                             , IA.BIZ_TYPE
                             , IA.PROJECT_CODE
                             , IA.ITEM_ID
                             , IA.TO_SITE
                             , IA.INCOTERMS
                             , IA.FROM_SITE
                             , IA.BOD_ID
                             , MS.MEASURE
                             , IA.YYYYMMDD
                             , ROUND(IA.QTY)   AS QTY 
                             , IA.ORIGIN_FROM_DIVISION_ID
                             , IA.ORIGIN_TO_DIVISION_ID
                             , IA.ELECTRODE_TYPE
                             , P_USER_ID
                             , SYSDATE
                             , P_USER_ID
                             , SYSDATE
                          FROM ( SELECT BIZ_TYPE
                                      , PROJECT_CODE
                                      , ITEM_ID
                                      , TO_SITE
                                      , INCOTERMS
                                      , FROM_SITE
                                      , BOD_ID
                                      , YYYYMMDD
                                      , SUM(QTY)                       AS QTY
                                      , MAX(ORIGIN_FROM_DIVISION_ID)   AS ORIGIN_FROM_DIVISION_ID
                                      , MAX(ORIGIN_TO_DIVISION_ID)     AS ORIGIN_TO_DIVISION_ID
                                      , MAX(ELECTRODE_TYPE)            AS ELECTRODE_TYPE
                                   FROM GT_SPFG_PJT_SPLIT
                                  GROUP BY BIZ_TYPE
                                         , PROJECT_CODE
                                         , ITEM_ID
                                         , TO_SITE
                                         , INCOTERMS
                                         , FROM_SITE
                                         , BOD_ID
                                         , YYYYMMDD ) IA
                             , ( SELECT 'SHIP_PLAN' AS MEASURE FROM DUAL
                                 UNION ALL SELECT 'SHIP_PLAN_AMEND' FROM DUAL ) MS
                         WHERE NOT EXISTS ( SELECT 1
                                              FROM SCP_ANL_SHIPMENT_PLAN_FG SB
                                             WHERE SB.DIVISION_ID         = P_DIVISION_ID
                                               AND SB.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                                               AND SB.PLAN_TYPE           = P_PLAN_TYPE
                                               AND SB.SEQ                 = TO_NUMBER(P_SEQ)
                                               AND SB.MEASURE             = MS.MEASURE
                                               AND SB.BIZ_TYPE            = IA.BIZ_TYPE
                                               AND SB.PROJECT_CODE        = IA.PROJECT_CODE
                                               AND SB.ITEM_ID             = IA.ITEM_ID
                                               AND SB.TO_SITE             = IA.TO_SITE
                                               AND SB.INCOTERMS           = IA.INCOTERMS
                                               AND SB.FROM_SITE           = IA.FROM_SITE
                                               AND SB.BOD_ID              = IA.BOD_ID
                                               AND SB.YYYYMMDD            = IA.YYYYMMDD );

                        N_LOG_COUNT   := SQL%ROWCOUNT;
                        V_LOG_TYPE    := 'TXN';
                        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR 프로젝트 페깅 분할 적재 [dmd=' || V_DMD_VER || ']';
                        D_EVENT_DATE  := SYSDATE;
                        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
                    END IF;
                END IF;
            ELSE
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'SSP 원천 없음 — 교체 생략 [' || P_PLAN_START_YYYYMMDD || ']';
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR SHIP_FROZEN 구간 교체 생략(복사본 유지)';
                D_EVENT_DATE  := SYSDATE;

                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, 0, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            END IF;
        END IF;

        /* 5. MEASURE 0 적재 — AS-IS PR_SCP_ANL_SHIPMENT_PLAN_FG 7-1)·7-2)항 동형
              계획 구간 = [계획시작일, 계획 종료일(HORIZON_END_DATE)] 전 일자
              5-1) 조합 축에 MKT_FCST·ALLOCATION 미존재 시 0 추가
                   (비40 : FROM_SITE·BOD_ID '-' 고정 / 40 : 셀생산지 FROM_SITE 유지·BOD_ID '-')
              5-2) 존재하는 (조합 × MEASURE) 의 구간 내 빈 일자를 0 으로 채움
              구간 내 해당 일자 행이 없는 조합에만 생성(기존 행 무변경) — 11-30 반영분 SHIP_PLAN_AMEND 0 채움 포함 대체
              ★FULL + HASH_AJ 힌트 : 이 테이블은 PK 가 13 칼럼 비파티션(Global) 인덱스라
                인덱스 경로를 타면 파티션 프루닝 이득이 없어 임의 읽기가 폭증한다(실측 304.7초).
                주차 파티션 FULL + HASH ANTI JOIN 으로 고정해 7.4초. 힌트 제거 금지.
                PRODUCTION_PLAN·SHIPMENT_PLAN_SEMI 는 PK 선두가 DIVISION_ID 라 인덱스 경로가
                더 빨라(0.7초·14.6초 / FULL 적용 시 30초·32초) 같은 힌트를 쓰지 않는다 */
        IF V_PET_DATE IS NOT NULL THEN
            /* 5-1. MKT_FCST·ALLOCATION 미존재 MEASURE 0 추가 (AS-IS 7-1 동형 — WHILE 1..2 를 정적 2회 INSERT 로 언롤) */
            IF P_DIVISION_ID <> '40' THEN
                /* 5-1-(a) MKT_FCST — 축 = 현재 Version 전 MEASURE 조합(FROM_SITE·BOD_ID 제외) */
                INSERT
                  INTO SCP_ANL_SHIPMENT_PLAN_FG
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , TO_SITE
                     , INCOTERMS
                     , FROM_SITE
                     , BOD_ID
                     , MEASURE
                     , YYYYMMDD
                     , QTY
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                       /* PLAN_START_YYYYMMDD_DATE 는 가상 컬럼(파티션 키, 자동 계산)이라 INSERT 제외 */
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT P_DIVISION_ID
                     , P_PLAN_START_YYYYMMDD
                     , P_PLAN_TYPE
                     , TO_NUMBER(P_SEQ)
                     , IA.BIZ_TYPE
                     , IA.PROJECT_CODE
                     , IA.ITEM_ID
                     , IA.TO_SITE
                     , IA.INCOTERMS
                     , '-'
                     , '-'
                     , 'MKT_FCST'
                     , XA.YYYYMMDD
                     , 0                             /* 계획 수량 0 */
                     , IA.ORIGIN_FROM_DIVISION_ID
                     , IA.ORIGIN_TO_DIVISION_ID
                     , IA.ELECTRODE_TYPE
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM ( SELECT /*+ FULL(A) */
                                A.BIZ_TYPE
                              , A.PROJECT_CODE
                              , A.ITEM_ID
                              , A.TO_SITE
                              , A.INCOTERMS
                              , MAX(A.ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                              , MAX(A.ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                              , MAX(A.ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                           FROM SCP_ANL_SHIPMENT_PLAN_FG A
                          WHERE A.DIVISION_ID              = P_DIVISION_ID
                            AND A.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                            AND A.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                            AND A.PLAN_TYPE                = P_PLAN_TYPE
                            AND A.SEQ                      = TO_NUMBER(P_SEQ)
                          GROUP BY A.BIZ_TYPE
                                 , A.PROJECT_CODE
                                 , A.ITEM_ID
                                 , A.TO_SITE
                                 , A.INCOTERMS ) IA
                     , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                           FROM SCM_SYS_CALENDAR_M
                          WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                            AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
                 WHERE NOT EXISTS (SELECT /*+ FULL(SA) HASH_AJ */ 1
                                     FROM SCP_ANL_SHIPMENT_PLAN_FG SA
                                    WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                      AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                      AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                      AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                      AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                      AND SA.BIZ_TYPE                 = IA.BIZ_TYPE
                                      AND SA.PROJECT_CODE             = IA.PROJECT_CODE
                                      AND SA.ITEM_ID                  = IA.ITEM_ID
                                      AND SA.TO_SITE                  = IA.TO_SITE
                                      AND SA.INCOTERMS                = IA.INCOTERMS
                                      AND SA.MEASURE                  = 'MKT_FCST'
                                      AND SA.YYYYMMDD                 = XA.YYYYMMDD);

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5-1 MKT_FCST 0 적재 [~' || V_PET_DATE || ']';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

                /* 5-1-(b) ALLOCATION — 축 동일 */
                INSERT
                  INTO SCP_ANL_SHIPMENT_PLAN_FG
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , TO_SITE
                     , INCOTERMS
                     , FROM_SITE
                     , BOD_ID
                     , MEASURE
                     , YYYYMMDD
                     , QTY
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT P_DIVISION_ID
                     , P_PLAN_START_YYYYMMDD
                     , P_PLAN_TYPE
                     , TO_NUMBER(P_SEQ)
                     , IA.BIZ_TYPE
                     , IA.PROJECT_CODE
                     , IA.ITEM_ID
                     , IA.TO_SITE
                     , IA.INCOTERMS
                     , '-'
                     , '-'
                     , 'ALLOCATION'
                     , XA.YYYYMMDD
                     , 0                             /* 계획 수량 0 */
                     , IA.ORIGIN_FROM_DIVISION_ID
                     , IA.ORIGIN_TO_DIVISION_ID
                     , IA.ELECTRODE_TYPE
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM ( SELECT /*+ FULL(A) */
                                A.BIZ_TYPE
                              , A.PROJECT_CODE
                              , A.ITEM_ID
                              , A.TO_SITE
                              , A.INCOTERMS
                              , MAX(A.ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                              , MAX(A.ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                              , MAX(A.ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                           FROM SCP_ANL_SHIPMENT_PLAN_FG A
                          WHERE A.DIVISION_ID              = P_DIVISION_ID
                            AND A.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                            AND A.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                            AND A.PLAN_TYPE                = P_PLAN_TYPE
                            AND A.SEQ                      = TO_NUMBER(P_SEQ)
                          GROUP BY A.BIZ_TYPE
                                 , A.PROJECT_CODE
                                 , A.ITEM_ID
                                 , A.TO_SITE
                                 , A.INCOTERMS ) IA
                     , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                           FROM SCM_SYS_CALENDAR_M
                          WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                            AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
                 WHERE NOT EXISTS (SELECT /*+ FULL(SA) HASH_AJ */ 1
                                     FROM SCP_ANL_SHIPMENT_PLAN_FG SA
                                    WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                      AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                      AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                      AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                      AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                      AND SA.BIZ_TYPE                 = IA.BIZ_TYPE
                                      AND SA.PROJECT_CODE             = IA.PROJECT_CODE
                                      AND SA.ITEM_ID                  = IA.ITEM_ID
                                      AND SA.TO_SITE                  = IA.TO_SITE
                                      AND SA.INCOTERMS                = IA.INCOTERMS
                                      AND SA.MEASURE                  = 'ALLOCATION'
                                      AND SA.YYYYMMDD                 = XA.YYYYMMDD);

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5-1 ALLOCATION 0 적재 [~' || V_PET_DATE || ']';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            ELSE
                /* 40 사업부 : 셀생산지 FROM_SITE 유지 — 축 = MKT_FCST↔ALLOCATION 상대 MEASURE 보유 조합(AS-IS 7-1 ELSE 동형) */
                /* 5-1-(a) MKT_FCST — 축 원천 = ALLOCATION (AS-IS : MEASURE IN ('ALLOCATION','MKT_FCST') AND != 'MKT_FCST') */
                INSERT
                  INTO SCP_ANL_SHIPMENT_PLAN_FG
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , TO_SITE
                     , INCOTERMS
                     , FROM_SITE
                     , BOD_ID
                     , MEASURE
                     , YYYYMMDD
                     , QTY
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT P_DIVISION_ID
                     , P_PLAN_START_YYYYMMDD
                     , P_PLAN_TYPE
                     , TO_NUMBER(P_SEQ)
                     , IA.BIZ_TYPE
                     , IA.PROJECT_CODE
                     , IA.ITEM_ID
                     , IA.TO_SITE
                     , IA.INCOTERMS
                     , IA.FROM_SITE
                     , '-'
                     , 'MKT_FCST'
                     , XA.YYYYMMDD
                     , 0                             /* 계획 수량 0 */
                     , IA.ORIGIN_FROM_DIVISION_ID
                     , IA.ORIGIN_TO_DIVISION_ID
                     , IA.ELECTRODE_TYPE
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM ( SELECT /*+ FULL(A) */
                                A.BIZ_TYPE
                              , A.PROJECT_CODE
                              , A.ITEM_ID
                              , A.TO_SITE
                              , A.INCOTERMS
                              , A.FROM_SITE
                              , MAX(A.ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                              , MAX(A.ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                              , MAX(A.ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                           FROM SCP_ANL_SHIPMENT_PLAN_FG A
                          WHERE A.DIVISION_ID              = P_DIVISION_ID
                            AND A.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                            AND A.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                            AND A.PLAN_TYPE                = P_PLAN_TYPE
                            AND A.SEQ                      = TO_NUMBER(P_SEQ)
                            AND A.MEASURE                  = 'ALLOCATION'
                          GROUP BY A.BIZ_TYPE
                                 , A.PROJECT_CODE
                                 , A.ITEM_ID
                                 , A.TO_SITE
                                 , A.INCOTERMS
                                 , A.FROM_SITE ) IA
                     , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                           FROM SCM_SYS_CALENDAR_M
                          WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                            AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
                 WHERE NOT EXISTS (SELECT /*+ FULL(SA) HASH_AJ */ 1
                                     FROM SCP_ANL_SHIPMENT_PLAN_FG SA
                                    WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                      AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                      AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                      AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                      AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                      AND SA.BIZ_TYPE                 = IA.BIZ_TYPE
                                      AND SA.PROJECT_CODE             = IA.PROJECT_CODE
                                      AND SA.ITEM_ID                  = IA.ITEM_ID
                                      AND SA.TO_SITE                  = IA.TO_SITE
                                      AND SA.FROM_SITE                = IA.FROM_SITE
                                      AND SA.INCOTERMS                = IA.INCOTERMS
                                      AND SA.MEASURE                  = 'MKT_FCST'
                                      AND SA.YYYYMMDD                 = XA.YYYYMMDD);

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5-1 MKT_FCST 0 적재(40) [~' || V_PET_DATE || ']';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

                /* 5-1-(b) ALLOCATION — 축 원천 = MKT_FCST */
                INSERT
                  INTO SCP_ANL_SHIPMENT_PLAN_FG
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , TO_SITE
                     , INCOTERMS
                     , FROM_SITE
                     , BOD_ID
                     , MEASURE
                     , YYYYMMDD
                     , QTY
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT P_DIVISION_ID
                     , P_PLAN_START_YYYYMMDD
                     , P_PLAN_TYPE
                     , TO_NUMBER(P_SEQ)
                     , IA.BIZ_TYPE
                     , IA.PROJECT_CODE
                     , IA.ITEM_ID
                     , IA.TO_SITE
                     , IA.INCOTERMS
                     , IA.FROM_SITE
                     , '-'
                     , 'ALLOCATION'
                     , XA.YYYYMMDD
                     , 0                             /* 계획 수량 0 */
                     , IA.ORIGIN_FROM_DIVISION_ID
                     , IA.ORIGIN_TO_DIVISION_ID
                     , IA.ELECTRODE_TYPE
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM ( SELECT /*+ FULL(A) */
                                A.BIZ_TYPE
                              , A.PROJECT_CODE
                              , A.ITEM_ID
                              , A.TO_SITE
                              , A.INCOTERMS
                              , A.FROM_SITE
                              , MAX(A.ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                              , MAX(A.ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                              , MAX(A.ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                           FROM SCP_ANL_SHIPMENT_PLAN_FG A
                          WHERE A.DIVISION_ID              = P_DIVISION_ID
                            AND A.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                            AND A.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                            AND A.PLAN_TYPE                = P_PLAN_TYPE
                            AND A.SEQ                      = TO_NUMBER(P_SEQ)
                            AND A.MEASURE                  = 'MKT_FCST'
                          GROUP BY A.BIZ_TYPE
                                 , A.PROJECT_CODE
                                 , A.ITEM_ID
                                 , A.TO_SITE
                                 , A.INCOTERMS
                                 , A.FROM_SITE ) IA
                     , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                           FROM SCM_SYS_CALENDAR_M
                          WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                            AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
                 WHERE NOT EXISTS (SELECT /*+ FULL(SA) HASH_AJ */ 1
                                     FROM SCP_ANL_SHIPMENT_PLAN_FG SA
                                    WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                      AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                      AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                      AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                      AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                      AND SA.BIZ_TYPE                 = IA.BIZ_TYPE
                                      AND SA.PROJECT_CODE             = IA.PROJECT_CODE
                                      AND SA.ITEM_ID                  = IA.ITEM_ID
                                      AND SA.TO_SITE                  = IA.TO_SITE
                                      AND SA.FROM_SITE                = IA.FROM_SITE
                                      AND SA.INCOTERMS                = IA.INCOTERMS
                                      AND SA.MEASURE                  = 'ALLOCATION'
                                      AND SA.YYYYMMDD                 = XA.YYYYMMDD);

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5-1 ALLOCATION 0 적재(40) [~' || V_PET_DATE || ']';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            END IF;

            /* 5-1-(c) SHIP_PLAN_AMEND — 축 = SHIP_PLAN·SHIP_PLAN_AMEND 보유 조합(PK 축)
                  (11-30 반영분 복원 : SHIP_PLAN 만 있고 AMEND 가 전무한 조합에도 입력 자리를 만든다) */
            INSERT
              INTO SCP_ANL_SHIPMENT_PLAN_FG
                 ( DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , INCOTERMS
                 , FROM_SITE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            SELECT P_DIVISION_ID
                 , P_PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE
                 , TO_NUMBER(P_SEQ)
                 , IA.BIZ_TYPE
                 , IA.PROJECT_CODE
                 , IA.ITEM_ID
                 , IA.TO_SITE
                 , IA.INCOTERMS
                 , IA.FROM_SITE
                 , IA.BOD_ID
                 , 'SHIP_PLAN_AMEND'
                 , XA.YYYYMMDD
                 , 0                             /* 계획 수량 0 */
                 , IA.ORIGIN_FROM_DIVISION_ID
                 , IA.ORIGIN_TO_DIVISION_ID
                 , IA.ELECTRODE_TYPE
                 , P_USER_ID
                 , SYSDATE
                 , P_USER_ID
                 , SYSDATE
              FROM ( SELECT /*+ FULL(A) */
                            A.BIZ_TYPE
                          , A.PROJECT_CODE
                          , A.ITEM_ID
                          , A.TO_SITE
                          , A.INCOTERMS
                          , A.FROM_SITE
                          , A.BOD_ID
                          , MAX(A.ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                          , MAX(A.ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                          , MAX(A.ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                       FROM SCP_ANL_SHIPMENT_PLAN_FG A
                      WHERE A.DIVISION_ID              = P_DIVISION_ID
                        AND A.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                        AND A.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                        AND A.PLAN_TYPE                = P_PLAN_TYPE
                        AND A.SEQ                      = TO_NUMBER(P_SEQ)
                        AND A.MEASURE IN ('SHIP_PLAN', 'SHIP_PLAN_AMEND')
                      GROUP BY A.BIZ_TYPE
                             , A.PROJECT_CODE
                             , A.ITEM_ID
                             , A.TO_SITE
                             , A.INCOTERMS
                             , A.FROM_SITE
                             , A.BOD_ID ) IA
                 , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                       FROM SCM_SYS_CALENDAR_M
                      WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                        AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
             WHERE NOT EXISTS (SELECT /*+ FULL(SA) HASH_AJ */ 1
                                 FROM SCP_ANL_SHIPMENT_PLAN_FG SA
                                WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                  AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                  AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                  AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                  AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                  AND SA.BIZ_TYPE                 = IA.BIZ_TYPE
                                  AND SA.PROJECT_CODE             = IA.PROJECT_CODE
                                  AND SA.ITEM_ID                  = IA.ITEM_ID
                                  AND SA.TO_SITE                  = IA.TO_SITE
                                  AND SA.INCOTERMS                = IA.INCOTERMS
                                  AND SA.FROM_SITE                = IA.FROM_SITE
                                  AND SA.BOD_ID                   = IA.BOD_ID
                                  AND SA.MEASURE                  = 'SHIP_PLAN_AMEND'
                                  AND SA.YYYYMMDD                 = XA.YYYYMMDD);

            N_LOG_COUNT   := SQL%ROWCOUNT;
            V_LOG_TYPE    := 'TXN';
            V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
            V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5-1 SHIP_PLAN_AMEND 0 적재 [~' || V_PET_DATE || ']';
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

            /* 5-2. MEASURE 별 BUCKET 일자별 0 채우기 (AS-IS 7-2 동형)
                  축 = 현재 Version 에 존재하는 (PK 조합 × MEASURE) 전체 — 구간 내 빈 일자만 0 생성 */
            INSERT
              INTO SCP_ANL_SHIPMENT_PLAN_FG
                 ( DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , INCOTERMS
                 , FROM_SITE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            SELECT P_DIVISION_ID
                 , P_PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE
                 , TO_NUMBER(P_SEQ)
                 , IA.BIZ_TYPE
                 , IA.PROJECT_CODE
                 , IA.ITEM_ID
                 , IA.TO_SITE
                 , IA.INCOTERMS
                 , IA.FROM_SITE
                 , IA.BOD_ID
                 , IA.MEASURE
                 , XA.YYYYMMDD
                 , 0                             /* 계획 수량 0 */
                 , IA.ORIGIN_FROM_DIVISION_ID
                 , IA.ORIGIN_TO_DIVISION_ID
                 , IA.ELECTRODE_TYPE
                 , P_USER_ID
                 , SYSDATE
                 , P_USER_ID
                 , SYSDATE
              FROM ( SELECT /*+ FULL(A) */
                            A.BIZ_TYPE
                          , A.PROJECT_CODE
                          , A.ITEM_ID
                          , A.TO_SITE
                          , A.INCOTERMS
                          , A.FROM_SITE
                          , A.BOD_ID
                          , A.MEASURE
                          , MAX(A.ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                          , MAX(A.ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                          , MAX(A.ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                       FROM SCP_ANL_SHIPMENT_PLAN_FG A
                      WHERE A.DIVISION_ID              = P_DIVISION_ID
                        AND A.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                        AND A.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                        AND A.PLAN_TYPE                = P_PLAN_TYPE
                        AND A.SEQ                      = TO_NUMBER(P_SEQ)
                      GROUP BY A.BIZ_TYPE
                             , A.PROJECT_CODE
                             , A.ITEM_ID
                             , A.TO_SITE
                             , A.INCOTERMS
                             , A.FROM_SITE
                             , A.BOD_ID
                             , A.MEASURE ) IA
                 , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                       FROM SCM_SYS_CALENDAR_M
                      WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                        AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
             WHERE NOT EXISTS (SELECT /*+ FULL(SA) HASH_AJ */ 1
                                 FROM SCP_ANL_SHIPMENT_PLAN_FG SA
                                WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                  AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                  AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                  AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                  AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                  AND SA.BIZ_TYPE                 = IA.BIZ_TYPE
                                  AND SA.PROJECT_CODE             = IA.PROJECT_CODE
                                  AND SA.ITEM_ID                  = IA.ITEM_ID
                                  AND SA.TO_SITE                  = IA.TO_SITE
                                  AND SA.INCOTERMS                = IA.INCOTERMS
                                  AND SA.FROM_SITE                = IA.FROM_SITE
                                  AND SA.BOD_ID                   = IA.BOD_ID
                                  AND SA.MEASURE                  = IA.MEASURE
                                  AND SA.YYYYMMDD                 = XA.YYYYMMDD);

            N_LOG_COUNT   := SQL%ROWCOUNT;
            V_LOG_TYPE    := 'TXN';
            V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
            V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5-2 MEASURE 별 BUCKET 일자별 0 채움 [~' || V_PET_DATE || ']';
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
        ELSE
            V_LOG_TYPE    := 'TXN';
            V_LOG_MESSAGE := '계획 구간(HORIZON_END_DATE) 미확인 — MEASURE 0 적재 생략 [' || P_PLAN_ID || ']';
            V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5항 MEASURE 0 적재 생략';
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, 0, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
        END IF;
            
                -- ORIGIN_FR/TO_DIVISION_ID 채우기(EE제외)
        UPDATE SCP_ANL_SHIPMENT_PLAN_FG
           SET ORIGIN_FROM_DIVISION_ID = P_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID   = P_DIVISION_ID
         WHERE DIVISION_ID         = P_DIVISION_ID
           AND DIVISION_ID         <> 'EE'
           AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE           = P_PLAN_TYPE
           AND SEQ                 = P_SEQ
           AND (ORIGIN_FROM_DIVISION_ID IS NULL OR ORIGIN_TO_DIVISION_ID IS NULL)
         ;
            
        COMMIT;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            /* ERROR LOG (ERROR LOG 후 -1 반환 = END LOG 미수행) */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 480);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            O_RETURN := -1;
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
    O_RETURN := 1;  /* 정상 끝 */
END;