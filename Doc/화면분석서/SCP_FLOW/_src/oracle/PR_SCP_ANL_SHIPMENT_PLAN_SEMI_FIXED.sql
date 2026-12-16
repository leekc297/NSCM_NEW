-- ZIOUI1 SCM_MGR.PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED LAST_DDL 2026-12-11 11:51:37 조회 2026-12-15
PROCEDURE         PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED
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
 * Program ID   : PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED
 * Description  : 최적화엔진 미수행(오류·이슈) 시 직전 확정 Version 데이터를 현재 Version 으로 복제 적재
 *                PR -> 전주 FN 확정 Version / MA·SE·FN -> 동일 주차 직전 Type 확정 Version
 * OutTable     : SCP_ANL_SHIPMENT_PLAN_SEMI
 * Execute      : PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED('WEEKLY','20261109','1469','MODELING','1','PR','81::WEEKLY','81','1469::PR::1','scp_batch',:RTN)
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.11.17   ZIONEX      [PJ202650304] 신규 작성 - Initialize
 * 2026.12.04   ZIONEX      [PJ202650304] MEASURE 0 적재(5)항 추가 — AS-IS PR_SCP_ANL_SHIPMENT_PLAN_SEMI 「미존재 MEASURE 0 추가」·7)항 동형
 *                          (5-1 CHAR_COMPLETED_QTY·COMPLETED_QTY 미존재 0 추가 / 5-2 MEASURE 별 BUCKET 일자별 0 채우기)
 *                          계획 구간 = [계획시작일, SCM_MST_PLAN.HORIZON_END_DATE] · 11-30 반영분 SHIP_PLAN_AMEND 0 채움 포함 대체
 *
 */
AS
    V_BATCH_USER            VARCHAR2(150 CHAR);
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED';
    V_LOG_TYPE              VARCHAR2(30 CHAR);
    N_LOG_COUNT             NUMBER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'SCP_ANL_SHIPMENT_PLAN_SEMI';
    D_EVENT_DATE            DATE;
    V_START_TIME            DATE;
    V_EXEC_TIME             VARCHAR2(10 CHAR);
    V_REF_START_YYYYMMDD    VARCHAR2(32 CHAR);   /* 참조(직전 확정) Version */
    V_REF_PLAN_TYPE         VARCHAR2(200 CHAR);
    N_REF_SEQ               NUMBER;
    V_DIVISION_GROUP        VARCHAR2(30 CHAR);   /* 사업부 그룹 = SCM_MST_DIVISION.ATTRIBUTE3 */
    N_SRC_SSP               NUMBER := 0;         /* SSP 뷰(CFM·REQ) 원천 존재 여부 */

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
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SCP_ANL_SHIPMENT_PLAN_SEMI FIXED COPY LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    /* 임시 실행시간 확인용 */
    V_START_TIME := SYSDATE;

    /* 계획 구간 종료일 + 1 — AS-IS PR_SCP_ANL_SHIPMENT_PLAN_SEMI 동형(SCM_MST_PLAN.HORIZON_END_DATE + 1).
       PLAN_ID 로 찾지 못하면 해당 주차(월~일) 주간 계획의 종료일로 폴백.
       둘 다 없으면 NULL — 구간 상한을 모르므로 5)항 MEASURE 0 적재를 생략한다. */
    SELECT MAX(HORIZON_END_DATE)
      INTO V_PET_DATE
      FROM SCM_MST_PLAN
     WHERE DIVISION_ID = P_DIVISION_ID
       AND PLAN_ID     = P_PLAN_ID;

    IF V_PET_DATE IS NULL OR LENGTH(TRIM(V_PET_DATE)) <> 8 THEN
        V_HZN_WEEKDAY := MOD(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') - DATE '1900-01-01', 7) + 1;   /* 1900-01-01 = 월요일 */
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
                                      FROM SCP_ANL_SHIPMENT_PLAN_SEMI SA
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
          FROM SCP_ANL_SHIPMENT_PLAN_SEMI
         WHERE DIVISION_ID         = P_DIVISION_ID
           AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE           = P_PLAN_TYPE
           AND SEQ                 = TO_NUMBER(P_SEQ);

        /* 3. 참조 Version 전 MEASURE 복사 (현재 계획시작일 이전 날짜 행 제외) */
        INSERT
          INTO SCP_ANL_SHIPMENT_PLAN_SEMI
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , ITEM_ID
             , FROM_SITE
             , BOD_ID
             , MEASURE
             , YYYYMMDD
             , TO_SITE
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
             , OPERATION_GROUP
             , ITEM_ID
             , FROM_SITE
             , BOD_ID
             , MEASURE
             , YYYYMMDD
             , TO_SITE
             , QTY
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
          FROM SCP_ANL_SHIPMENT_PLAN_SEMI
         WHERE DIVISION_ID         = P_DIVISION_ID
           AND PLAN_START_YYYYMMDD = V_REF_START_YYYYMMDD
           AND PLAN_TYPE           = V_REF_PLAN_TYPE
           AND SEQ                 = N_REF_SEQ
           AND YYYYMMDD           >= P_PLAN_START_YYYYMMDD
           AND MEASURE            IN ('SHIP_PLAN', 'SHIP_PLAN_AMEND')
           AND QTY                 > 0
         ;

        /* TXN LOG */
        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_TYPE    := 'TXN';
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        /* 4. [PR 전용] 앞구간(SHIP_FROZEN 구간) 반제품 출하계획을 SSP 출하계획으로 대체
              참고 : PR_SCP_ENG_IN_PRE_PROC_FIXED_PLAN Frozen 기간 이내 로직(1-1 CFM·81 REQ)
              도착지(AS_SITE_PLANT 치환 후) 유형 MAX(SITE_TYPE)='PLANT' 행만 반제품(SEMI) —
              산출 뷰 SCP_OPT_SHIPMENT_PLAN_V 의 SEMI_YN 규칙 동형. 그 외 행은 FG_FIXED 가 적재.
              82 ESS 동기화는 도착지 SALES 한정(AS-IS)이라 SEMI 비대상.
              CFM 구간 = [계획시작일, +SHIP_FROZEN) / 81 REQ 구간 = [+SHIP_FROZEN, +ATTRIBUTE4)
              원천(SSP 뷰) 없으면 교체 생략(복사본 유지) */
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

            IF N_SRC_SSP > 0 THEN
                /* 4-1. 대상 사이트 앞구간 복사행 삭제 (SHIP_PLAN·SHIP_PLAN_AMEND 한정)
                        사이트별 상한 = GREATEST(SHIP_FROZEN, ATTRIBUTE4) */
                DELETE
                  FROM SCP_ANL_SHIPMENT_PLAN_SEMI A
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

                /* 4-2. SSP 확정(CFM) 반제품 출하계획 적재 : [계획시작일, +SHIP_FROZEN) — 전극(BIZ_TYPE 'E') 제외
                        AS-IS 1-1 동형 : AS_SITE_PLANT 도착지 치환 + 치환 시 BOD 재선정(DAP·PRIORITY 최소)
                        + 40 그룹 Packer 품목 치환. 도착지(치환 후) PLANT 행만 적재 */
                INSERT
                  INTO SCP_ANL_SHIPMENT_PLAN_SEMI
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , OPERATION_GROUP
                     , ITEM_ID
                     , FROM_SITE
                     , BOD_ID
                     , MEASURE
                     , YYYYMMDD
                     , TO_SITE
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
                     , NVL((SELECT MAX(SB.OPERATION_GROUP)
                              FROM SCP_MST_FINAL_ITEM_V SB
                             WHERE SB.ITEM_ID = IA.ITEM_ID)
                         , SUBSTR(IA.FROM_SITE, INSTR(IA.FROM_SITE, '-', -1) + 1))  /* 분석기 11항 : 품목 원장 우선, 폴백 = 출발지 접미사 */
                     , IA.ITEM_ID
                     , IA.FROM_SITE
                     , IA.BOD_ID
                     , MS.MEASURE
                     , IA.YYYYMMDD
                     , IA.TO_SITE
                     , IA.QTY
                     , (SELECT MAX(SC.DIVISION_ID)
                          FROM SCM_MST_SITE SC
                         WHERE SC.SCM_SITE_ID = IA.FROM_SITE
                           AND SC.VALID_YN    = 'Y')   /* 분석기 11항 ORIGIN 산식 */
                     , (SELECT MAX(SD.DIVISION_ID)
                          FROM SCM_MST_SITE SD
                         WHERE SD.SCM_SITE_ID = IA.TO_SITE
                           AND SD.VALID_YN    = 'Y')
                     , (SELECT MAX(SE.ELECTRODE_TYPE)
                          FROM SCP_MST_FINAL_ITEM_V SE
                         WHERE SE.ITEM_ID = IA.ITEM_ID)
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM ( SELECT XA.ITEM_ID
                              , XA.FROM_SITE
                              , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')              AS BOD_ID
                              , XA.YYYYMMDD
                              , XA.TO_SITE
                              , SUM(XA.QTY)                                          AS QTY
                           FROM ( SELECT A.FROM_SITE
                                       , NVL(MD.SEGMENT1, A.TO_SITE)                 AS TO_SITE   /* AS_SITE_PLANT 도착지 치환 */
                                       , CASE WHEN V_DIVISION_GROUP = '40'
                                              THEN NVL(FI.PACKER_PLAN_ITEM_ID, A.ITEM_ID)
                                              ELSE A.ITEM_ID
                                         END                                         AS ITEM_ID   /* 40 그룹 OSP Packer 품목 치환 */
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
                                         END                                         AS NEW_BOD_ID /* 치환 시 BOD 재선정(DAP·PRIORITY 최소) */
                                       , A.YYYYMMDD
                                       , A.QTY
                                       , NVL((SELECT MAX(SG.SITE_TYPE)
                                                FROM SCM_MST_SITE SG
                                               WHERE SG.SCM_SITE_ID = NVL(MD.SEGMENT1, A.TO_SITE)), '-') AS TO_SITE_TYPE  /* 산출 뷰 SEMI_YN 동형 */
                                    FROM SCM_DNM_SSP_PLAN_V           A
                                       , SCM_MST_SITE                 B
                                       , SCM_ADM_LOOKUP_MASTER_DETAIL MD
                                       , SCP_MST_FINAL_ITEM           FI
                                   WHERE B.DIVISION_ID     = A.DIVISION_ID
                                     AND B.SCM_SITE_ID     = A.FROM_SITE
                                     AND MD.SEGMENT3(+)    = A.DIVISION_ID
                                     AND MD.SEGMENT2(+)    = A.TO_SITE
                                     AND FI.DIVISION_ID(+) = A.DIVISION_ID
                                     AND FI.ITEM_ID(+)     = A.ITEM_ID
                                     AND MD.LOOKUP_TYPE(+) = 'AS_SITE_PLANT'
                                     AND MD.VALID_YN(+)    = 'Y'
                                     AND B.SITE_TYPE       = 'PLANT'
                                     AND B.VALID_YN        = 'Y'
                                     AND A.SSP_TYPE        = 'CFM'
                                     AND A.BIZ_TYPE       <> 'E'
                                     AND A.QTY             > 0
                                     AND A.DIVISION_ID     = P_DIVISION_ID
                                     AND A.YYYYMMDD       >= P_PLAN_START_YYYYMMDD
                                     AND A.YYYYMMDD       <  TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(B.SHIP_FROZEN, 0), 'YYYYMMDD')
                                ) XA
                          WHERE XA.TO_SITE_TYPE = 'PLANT'   /* 도착지 PLANT = 반제품(SEMI) 만 적재 */
                          GROUP BY XA.ITEM_ID
                                 , XA.FROM_SITE
                                 , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')
                                 , XA.YYYYMMDD
                                 , XA.TO_SITE ) IA
                     , ( SELECT 'SHIP_PLAN' AS MEASURE FROM DUAL
                         UNION ALL SELECT 'SHIP_PLAN_AMEND' FROM DUAL ) MS;

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR SSP CFM 반제품 적재';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

                /* 4-3. [81 그룹] SSP REQ 반제품 동기화 적재 : [+SHIP_FROZEN, +ATTRIBUTE4) — ATTRIBUTE4 > 0 사이트만
                        AS-IS 1-1 81 동형 : AS_SITE_PLANT 치환 + BOD 재선정. 도착지(치환 후) PLANT 행만 적재 */
                IF V_DIVISION_GROUP = '81' THEN
                    INSERT
                      INTO SCP_ANL_SHIPMENT_PLAN_SEMI
                         ( DIVISION_ID
                         , PLAN_START_YYYYMMDD
                         , PLAN_TYPE
                         , SEQ
                         , OPERATION_GROUP
                         , ITEM_ID
                         , FROM_SITE
                         , BOD_ID
                         , MEASURE
                         , YYYYMMDD
                         , TO_SITE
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
                         , NVL((SELECT MAX(SB.OPERATION_GROUP)
                                  FROM SCP_MST_FINAL_ITEM_V SB
                                 WHERE SB.ITEM_ID = IA.ITEM_ID)
                             , SUBSTR(IA.FROM_SITE, INSTR(IA.FROM_SITE, '-', -1) + 1))
                         , IA.ITEM_ID
                         , IA.FROM_SITE
                         , IA.BOD_ID
                         , MS.MEASURE
                         , IA.YYYYMMDD
                         , IA.TO_SITE
                         , IA.QTY
                         , (SELECT MAX(SC.DIVISION_ID)
                              FROM SCM_MST_SITE SC
                             WHERE SC.SCM_SITE_ID = IA.FROM_SITE
                               AND SC.VALID_YN    = 'Y')
                         , (SELECT MAX(SD.DIVISION_ID)
                              FROM SCM_MST_SITE SD
                             WHERE SD.SCM_SITE_ID = IA.TO_SITE
                               AND SD.VALID_YN    = 'Y')
                         , (SELECT MAX(SE.ELECTRODE_TYPE)
                              FROM SCP_MST_FINAL_ITEM_V SE
                             WHERE SE.ITEM_ID = IA.ITEM_ID)
                         , P_USER_ID
                         , SYSDATE
                         , P_USER_ID
                         , SYSDATE
                      FROM ( SELECT XA.ITEM_ID
                                  , XA.FROM_SITE
                                  , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')              AS BOD_ID
                                  , XA.YYYYMMDD
                                  , XA.TO_SITE
                                  , SUM(XA.QTY)                                          AS QTY
                               FROM ( SELECT A.FROM_SITE
                                           , NVL(MD.SEGMENT1, A.TO_SITE)                 AS TO_SITE
                                           , A.ITEM_ID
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
                                         AND NVL(TO_NUMBER(B.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 0) > 0
                                         AND A.SSP_TYPE        = 'REQ'
                                         AND A.BIZ_TYPE       <> 'E'
                                         AND A.QTY             > 0
                                         AND A.DIVISION_ID     = P_DIVISION_ID
                                         AND A.YYYYMMDD       >= TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(B.SHIP_FROZEN, 0), 'YYYYMMDD')
                                         AND A.YYYYMMDD       <  TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + TO_NUMBER(B.ATTRIBUTE4 DEFAULT NULL ON CONVERSION ERROR), 'YYYYMMDD')
                                    ) XA
                              WHERE XA.TO_SITE_TYPE = 'PLANT'   /* 도착지 PLANT = 반제품(SEMI) 만 적재 */
                              GROUP BY XA.ITEM_ID
                                     , XA.FROM_SITE
                                     , NVL(NVL(XA.NEW_BOD_ID, XA.BOD_ID), '-')
                                     , XA.YYYYMMDD
                                     , XA.TO_SITE ) IA
                         , ( SELECT 'SHIP_PLAN' AS MEASURE FROM DUAL
                             UNION ALL SELECT 'SHIP_PLAN_AMEND' FROM DUAL ) MS;

                    N_LOG_COUNT   := SQL%ROWCOUNT;
                    V_LOG_TYPE    := 'TXN';
                    V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR 81 SSP REQ 반제품 동기화 적재';
                    D_EVENT_DATE  := SYSDATE;
                    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
                END IF;
            ELSE
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'SSP 원천 없음 — 교체 생략 [' || P_PLAN_START_YYYYMMDD || ']';
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR SHIP_FROZEN 구간 교체 생략(복사본 유지)';
                D_EVENT_DATE  := SYSDATE;

                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, 0, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            END IF;
        END IF;

                -- ORIGIN_FR/TO_DIVISION_ID 채우기(EE제외)
                UPDATE SCP_ANL_SHIPMENT_PLAN_SEMI
                   SET ORIGIN_FROM_DIVISION_ID = P_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID   = P_DIVISION_ID
                 WHERE DIVISION_ID         = P_DIVISION_ID
                   AND DIVISION_ID         <> 'EE'
                   AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                   AND PLAN_TYPE           = P_PLAN_TYPE
                   AND SEQ                 = P_SEQ
                   AND (ORIGIN_FROM_DIVISION_ID IS NULL OR ORIGIN_TO_DIVISION_ID IS NULL)
                 ;


        /* 5. MEASURE 0 적재 — AS-IS PR_SCP_ANL_SHIPMENT_PLAN_SEMI 「미존재 MEASURE 0 추가」·7)항 동형
              계획 구간 = [계획시작일, 계획 종료일(HORIZON_END_DATE)] 전 일자
              5-1) CHAR_COMPLETED_QTY(셀 'A')·COMPLETED_QTY(전극 'E') 미존재 시 0 추가 (TO_SITE·BOD_ID '-')
              5-2) 존재하는 (조합 × MEASURE) 의 구간 내 빈 일자를 0 으로 채움
              구간 내 해당 일자 행이 없는 조합에만 생성(기존 행 무변경) — 11-30 반영분 SHIP_PLAN_AMEND 0 채움 포함 대체
              ※ 이 테이블은 PK 선두가 DIVISION_ID 라 인덱스 경로가 더 빠르다(14.6초 / FULL 적용 시 32.3초)
                — FG 와 달리 FULL·HASH_AJ 힌트를 쓰지 않는다 */
        IF V_PET_DATE IS NOT NULL THEN
            /* 5-1-(a) CHAR_COMPLETED_QTY — 축 = 현재 Version 셀('A') 조합 (ITEM_ID × FROM_SITE) */
            INSERT
              INTO SCP_ANL_SHIPMENT_PLAN_SEMI
                 ( DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , OPERATION_GROUP
                 , ITEM_ID
                 , FROM_SITE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , TO_SITE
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
                 , IA.OPERATION_GROUP
                 , IA.ITEM_ID
                 , IA.FROM_SITE
                 , '-'
                 , 'CHAR_COMPLETED_QTY'
                 , XA.YYYYMMDD
                 , '-'
                 , 0                             /* 계획 수량 0 */
                 , IA.ORIGIN_FROM_DIVISION_ID
                 , IA.ORIGIN_TO_DIVISION_ID
                 , IA.ELECTRODE_TYPE
                 , P_USER_ID
                 , SYSDATE
                 , P_USER_ID
                 , SYSDATE
              FROM ( SELECT OPERATION_GROUP
                          , ITEM_ID
                          , FROM_SITE
                          , MAX(ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                          , MAX(ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                          , MAX(ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                       FROM SCP_ANL_SHIPMENT_PLAN_SEMI
                      WHERE DIVISION_ID              = P_DIVISION_ID
                        AND PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                        AND PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                        AND PLAN_TYPE                = P_PLAN_TYPE
                        AND SEQ                      = TO_NUMBER(P_SEQ)
                        AND OPERATION_GROUP          = 'A'   /* AS-IS : CHAR_COMPLETED_QTY 는 셀('A') 축 한정 */
                      GROUP BY OPERATION_GROUP
                             , ITEM_ID
                             , FROM_SITE ) IA
                 , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                       FROM SCM_SYS_CALENDAR_M
                      WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                        AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
             WHERE NOT EXISTS (SELECT 1
                                 FROM SCP_ANL_SHIPMENT_PLAN_SEMI SA
                                WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                  AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                  AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                  AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                  AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                  AND SA.OPERATION_GROUP          = IA.OPERATION_GROUP
                                  AND SA.ITEM_ID                  = IA.ITEM_ID
                                  AND SA.FROM_SITE                = IA.FROM_SITE
                                  AND SA.MEASURE                  = 'CHAR_COMPLETED_QTY'
                                  AND SA.YYYYMMDD                 = XA.YYYYMMDD);

            N_LOG_COUNT   := SQL%ROWCOUNT;
            V_LOG_TYPE    := 'TXN';
            V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
            V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5-1 CHAR_COMPLETED_QTY 0 적재 [~' || V_PET_DATE || ']';
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

            /* 5-1-(b) COMPLETED_QTY — 축 = 현재 Version 전극('E') 조합 (ITEM_ID × FROM_SITE) */
            INSERT
              INTO SCP_ANL_SHIPMENT_PLAN_SEMI
                 ( DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , OPERATION_GROUP
                 , ITEM_ID
                 , FROM_SITE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , TO_SITE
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
                 , IA.OPERATION_GROUP
                 , IA.ITEM_ID
                 , IA.FROM_SITE
                 , '-'
                 , 'COMPLETED_QTY'
                 , XA.YYYYMMDD
                 , '-'
                 , 0                             /* 계획 수량 0 */
                 , IA.ORIGIN_FROM_DIVISION_ID
                 , IA.ORIGIN_TO_DIVISION_ID
                 , IA.ELECTRODE_TYPE
                 , P_USER_ID
                 , SYSDATE
                 , P_USER_ID
                 , SYSDATE
              FROM ( SELECT OPERATION_GROUP
                          , ITEM_ID
                          , FROM_SITE
                          , MAX(ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                          , MAX(ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                          , MAX(ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                       FROM SCP_ANL_SHIPMENT_PLAN_SEMI
                      WHERE DIVISION_ID              = P_DIVISION_ID
                        AND PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                        AND PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                        AND PLAN_TYPE                = P_PLAN_TYPE
                        AND SEQ                      = TO_NUMBER(P_SEQ)
                        AND OPERATION_GROUP          = 'E'   /* AS-IS : COMPLETED_QTY 는 전극('E') 축 한정 */
                      GROUP BY OPERATION_GROUP
                             , ITEM_ID
                             , FROM_SITE ) IA
                 , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                       FROM SCM_SYS_CALENDAR_M
                      WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                        AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
             WHERE NOT EXISTS (SELECT 1
                                 FROM SCP_ANL_SHIPMENT_PLAN_SEMI SA
                                WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                  AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                  AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                  AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                  AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                  AND SA.OPERATION_GROUP          = IA.OPERATION_GROUP
                                  AND SA.ITEM_ID                  = IA.ITEM_ID
                                  AND SA.FROM_SITE                = IA.FROM_SITE
                                  AND SA.MEASURE                  = 'COMPLETED_QTY'
                                  AND SA.YYYYMMDD                 = XA.YYYYMMDD);

            N_LOG_COUNT   := SQL%ROWCOUNT;
            V_LOG_TYPE    := 'TXN';
            V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
            V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 5-1 COMPLETED_QTY 0 적재 [~' || V_PET_DATE || ']';
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

            /* 5-1-(c) SHIP_PLAN_AMEND — 축 = SHIP_PLAN·SHIP_PLAN_AMEND 보유 조합(PK 축)
                  (11-30 반영분 복원 : SHIP_PLAN 만 있고 AMEND 가 전무한 조합에도 입력 자리를 만든다)
                  TO_SITE 는 PK 밖이라 조합 대표값 NVL(MAX, '-') 적용 */
            INSERT
              INTO SCP_ANL_SHIPMENT_PLAN_SEMI
                 ( DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , OPERATION_GROUP
                 , ITEM_ID
                 , FROM_SITE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , TO_SITE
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
                 , IA.OPERATION_GROUP
                 , IA.ITEM_ID
                 , IA.FROM_SITE
                 , IA.BOD_ID
                 , 'SHIP_PLAN_AMEND'
                 , XA.YYYYMMDD
                 , IA.TO_SITE
                 , 0                             /* 계획 수량 0 */
                 , IA.ORIGIN_FROM_DIVISION_ID
                 , IA.ORIGIN_TO_DIVISION_ID
                 , IA.ELECTRODE_TYPE
                 , P_USER_ID
                 , SYSDATE
                 , P_USER_ID
                 , SYSDATE
              FROM ( SELECT OPERATION_GROUP
                          , ITEM_ID
                          , FROM_SITE
                          , BOD_ID
                          , NVL(MAX(TO_SITE), '-')       AS TO_SITE
                          , MAX(ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                          , MAX(ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                          , MAX(ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                       FROM SCP_ANL_SHIPMENT_PLAN_SEMI
                      WHERE DIVISION_ID              = P_DIVISION_ID
                        AND PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                        AND PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                        AND PLAN_TYPE                = P_PLAN_TYPE
                        AND SEQ                      = TO_NUMBER(P_SEQ)
                        AND MEASURE IN ('SHIP_PLAN', 'SHIP_PLAN_AMEND')
                      GROUP BY OPERATION_GROUP
                             , ITEM_ID
                             , FROM_SITE
                             , BOD_ID ) IA
                 , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                       FROM SCM_SYS_CALENDAR_M
                      WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                        AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
             WHERE NOT EXISTS (SELECT 1
                                 FROM SCP_ANL_SHIPMENT_PLAN_SEMI SA
                                WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                  AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                  AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                  AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                  AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                  AND SA.OPERATION_GROUP          = IA.OPERATION_GROUP
                                  AND SA.ITEM_ID                  = IA.ITEM_ID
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

            /* 5-2. MEASURE 별 BUCKET 일자별 0 채우기 (AS-IS 7)항 동형
                  축 = 현재 Version 에 존재하는 (PK 조합 × MEASURE) 전체 — 구간 내 빈 일자만 0 생성
                  TO_SITE 는 PK 밖이라 조합 대표값 NVL(MAX, '-') 적용 */
            INSERT
              INTO SCP_ANL_SHIPMENT_PLAN_SEMI
                 ( DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , OPERATION_GROUP
                 , ITEM_ID
                 , FROM_SITE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , TO_SITE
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
                 , IA.OPERATION_GROUP
                 , IA.ITEM_ID
                 , IA.FROM_SITE
                 , IA.BOD_ID
                 , IA.MEASURE
                 , XA.YYYYMMDD
                 , IA.TO_SITE
                 , 0                             /* 계획 수량 0 */
                 , IA.ORIGIN_FROM_DIVISION_ID
                 , IA.ORIGIN_TO_DIVISION_ID
                 , IA.ELECTRODE_TYPE
                 , P_USER_ID
                 , SYSDATE
                 , P_USER_ID
                 , SYSDATE
              FROM ( SELECT OPERATION_GROUP
                          , ITEM_ID
                          , FROM_SITE
                          , BOD_ID
                          , MEASURE
                          , NVL(MAX(TO_SITE), '-')       AS TO_SITE
                          , MAX(ORIGIN_FROM_DIVISION_ID) AS ORIGIN_FROM_DIVISION_ID
                          , MAX(ORIGIN_TO_DIVISION_ID)   AS ORIGIN_TO_DIVISION_ID
                          , MAX(ELECTRODE_TYPE)          AS ELECTRODE_TYPE
                       FROM SCP_ANL_SHIPMENT_PLAN_SEMI
                      WHERE DIVISION_ID              = P_DIVISION_ID
                        AND PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                        AND PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
                        AND PLAN_TYPE                = P_PLAN_TYPE
                        AND SEQ                      = TO_NUMBER(P_SEQ)
                      GROUP BY OPERATION_GROUP
                             , ITEM_ID
                             , FROM_SITE
                             , BOD_ID
                             , MEASURE ) IA
                 , ( SELECT BASIS_YYYYMMDD AS YYYYMMDD
                       FROM SCM_SYS_CALENDAR_M
                      WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                        AND BASIS_YYYYMMDD <  V_PET_DATE ) XA
             WHERE NOT EXISTS (SELECT 1
                                 FROM SCP_ANL_SHIPMENT_PLAN_SEMI SA
                                WHERE SA.DIVISION_ID              = P_DIVISION_ID
                                  AND SA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                                  AND SA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                  AND SA.PLAN_TYPE                = P_PLAN_TYPE
                                  AND SA.SEQ                      = TO_NUMBER(P_SEQ)
                                  AND SA.OPERATION_GROUP          = IA.OPERATION_GROUP
                                  AND SA.ITEM_ID                  = IA.ITEM_ID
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
