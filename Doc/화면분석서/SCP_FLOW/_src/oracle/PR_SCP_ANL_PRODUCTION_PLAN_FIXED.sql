-- ZIOUI1 SCM_MGR.PR_SCP_ANL_PRODUCTION_PLAN_FIXED LAST_DDL 2026-12-15 14:24:31 조회 2026-12-15
PROCEDURE         PR_SCP_ANL_PRODUCTION_PLAN_FIXED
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
 * Program ID   : PR_SCP_ANL_PRODUCTION_PLAN_FIXED
 * Description  : 최적화엔진 미수행(오류·이슈) 시 직전 확정 Version 데이터를 현재 Version 으로 복제 적재
 * OutTable     : SCP_ANL_PRODUCTION_PLAN
 * Execute      : PR_SCP_ANL_PRODUCTION_PLAN_FIXED('WEEKLY','20261109','1469','MODELING','1','PR','81::WEEKLY','81','1469::PR::1','scp_batch',:RTN)
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.11.17   ZIONEX      Initialize
 * 2026.11.25   ZIONEX      [PJ202650304] FP 생산계획(비외주) 적재(4-2)에 「ESS 가상 라인 연계 실라인 제외」 추가
 *                          - 참고 : PR_SCP_ENG_IN_PRE_PROC_FIXED_PLAN_PROD 5)항(2025.12.05 [PJ2025F254]
 *                            JV법인 ESS 혼용 생산 — 가상 라인에 연계된 라인의 FIX 계획 삭제, 계획은 ESS 가상 라인에서만 유지)
 *                          - 가상 라인(SCM_MST_LINE_SN VIRTUAL_LINE_YN='Y')의 LINK_LINE_ID 로 연계된 실라인
 *                            (공정·전극타입 동일, Capa+Line 모델링 대상 공정 룩업 한정)의 FP 행은 적재 제외
 */
AS
    V_BATCH_USER            VARCHAR2(150 CHAR);
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SCP_ANL_PRODUCTION_PLAN_FIXED';
    V_LOG_TYPE              VARCHAR2(30 CHAR);
    N_LOG_COUNT             NUMBER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'SCP_ANL_PRODUCTION_PLAN';
    D_EVENT_DATE            DATE;
    V_START_TIME            DATE;
    V_EXEC_TIME             VARCHAR2(10 CHAR);
    V_REF_START_YYYYMMDD    VARCHAR2(32 CHAR);   /* 참조(직전 확정) Version */
    V_REF_PLAN_TYPE         VARCHAR2(200 CHAR);
    N_REF_SEQ               NUMBER;
    N_SRC_FP                NUMBER := 0;         /* FP 컷오프 스냅샷(해당 주차) 존재 여부 */
    N_SRC_SCS               NUMBER := 0;         /* SCS 외주 생산계획 스냅샷(해당 주차) 존재 여부 */
   
    V_DIVISION_GROUP        VARCHAR2(30 CHAR);
    V_PLAN_END_YYYYMMDD     VARCHAR2(30 CHAR);
    V_SCP_END_DATE          DATE;
    V_PREV_BASIS_START      VARCHAR2(50 CHAR);
    V_PREV_4W_BASIS_START   VARCHAR2(50 CHAR);
    V_TO_DIVISION_ID        VARCHAR2(30 CHAR);
    V_FROM_DIVISION_ID      VARCHAR2(30 CHAR);
    V_CELL_CHK              NUMBER := 0;
    
    V_REF_PLAN_END_YYYYMMDD     VARCHAR2(30 CHAR);
BEGIN
    O_RETURN := 0;  /* 반환값 초기화 */
    V_BATCH_USER := P_USER_ID;

     SELECT  MAX(ATTRIBUTE3)
      INTO  V_DIVISION_GROUP
      FROM  SCM_MST_DIVISION
     WHERE  DIVISION_ID = P_DIVISION_ID
       AND  VALID_YN    = 'Y';
    
     SELECT HORIZON_END_DATE
       INTO V_PLAN_END_YYYYMMDD
       FROM SCM_MST_PLAN
      WHERE PLAN_ID     = P_PLAN_ID
        AND PLAN_CYCLE  = 'WEEKLY'
        AND DIVISION_ID = P_DIVISION_ID
     ;
     
    
     
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SCP_ANL_PRODUCTION_PLAN FIXED COPY LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    /* 임시 실행시간 확인용 */
    V_START_TIME := SYSDATE;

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
        /* 1. 참조(직전 확정) Version 결정
              동일 주차 : 직전 Type(PR<MA<SE<FN 순서상 앞) 중 가장 가까운 Version
              이전 주차(최대 4주) : FN Version (주차 공백은 존재 주차로 소급)
              차수 선정 : 확정(CONFIRM_FLAG 'Y') 중 MAX SEQ, 확정 부재 시 정상종료(PLAN_STATUS '1') 중 MAX SEQ
              대상 테이블에 데이터가 실재하는 Version 만 참조 */
        BEGIN
            SELECT PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , PLAN_SEQ
                 , HORIZON_END_DATE
              INTO V_REF_START_YYYYMMDD
                 , V_REF_PLAN_TYPE
                 , N_REF_SEQ
                 , V_REF_PLAN_END_YYYYMMDD
              FROM ( SELECT A.PLAN_NAME AS PLAN_START_YYYYMMDD
                          , B.PLAN_TYPE
                          , B.PLAN_SEQ
                          , A.HORIZON_END_DATE
                       FROM SCM_MST_PLAN        A
                          , SCM_MST_PLAN_DETAIL B
                      WHERE B.DIVISION_ID  = A.DIVISION_ID
                        AND B.PLAN_ID      = A.PLAN_ID
                        AND EXISTS (SELECT 1
                                      FROM SCP_ANL_PRODUCTION_PLAN SA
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
                        AND B.PLAN_TYPE   <> 'TE'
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
            V_LOG_MESSAGE := '직전 확정 Version 없음 (4주 이내) [' || P_DIVISION_ID || '][' || P_PLAN_START_YYYYMMDD || '][' || P_PLAN_TYPE || ']';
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
          FROM SCP_ANL_PRODUCTION_PLAN
         WHERE DIVISION_ID         = P_DIVISION_ID
           AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE           = P_PLAN_TYPE
           AND SEQ                 = TO_NUMBER(P_SEQ);

        /* 3. 참조 Version 전 MEASURE 복사 (현재 계획시작일 이전 날짜 행 제외) */
        INSERT
          INTO SCP_ANL_PRODUCTION_PLAN
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , SCM_SITE_ID
             , ITEM_ID
             , LINE_ID
             , OPERATION_ID
             , MEASURE
             , YYYYMMDD
             , QTY
             , ORIGIN_DIVISION_ID
             , ELECTRODE_TYPE
             , CELL_QTY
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
        SELECT A.DIVISION_ID
             , P_PLAN_START_YYYYMMDD
             , P_PLAN_TYPE
             , TO_NUMBER(P_SEQ)
             , A.OPERATION_GROUP
             , A.SCM_SITE_ID
             , A.ITEM_ID
             , A.LINE_ID
             , A.OPERATION_ID
             , A.MEASURE
             , A.YYYYMMDD
             , A.QTY
             , A.ORIGIN_DIVISION_ID
             , A.ELECTRODE_TYPE
             , A.CELL_QTY
             , A.ATTRIBUTE1
             , A.ATTRIBUTE2
             , A.ATTRIBUTE3
             , A.ATTRIBUTE4
             , A.ATTRIBUTE5
             , A.ATTRIBUTE6
             , A.ATTRIBUTE7
             , A.ATTRIBUTE8
             , A.ATTRIBUTE9
             , A.ATTRIBUTE10
             , P_USER_ID
             , SYSDATE
             , P_USER_ID
             , SYSDATE
          FROM SCP_ANL_PRODUCTION_PLAN A
             , (
                SELECT DISTINCT
                        ILA.DIVISION_ID
                      , ILA.PLANT_ID
                      , ILA.ITEM_ID
                      , ILA.LINE_ID         AS LINE_ID
                      , ILA.OPERATION_ID    
                      , 'Y'                 AS LA_FLAG
                   FROM SCM_MST_ITEM_LINE_ASSIGN_SN ILA
                      , SCM_MST_LINE_SN LM
                  WHERE ILA.DIVISION_ID  = LM.DIVISION_ID
                    AND ILA.COMPANY_ID   = LM.COMPANY_ID
                    AND ILA.SITE_ID      = LM.SITE_ID
                    AND ILA.PLANT_ID     = LM.PLANT_ID
                    AND ILA.LINE_ID      = LM.LINE_ID
                    AND ILA.OPERATION_ID = LM.OPERATION_ID
                    AND LM.ACTIVE_FLAG   = 'Y'
                    AND ILA.DIVISION_ID  = P_DIVISION_ID
                    AND ILA.MONTH BETWEEN SUBSTR(P_PLAN_START_YYYYMMDD,1,6) AND SUBSTR(V_PLAN_END_YYYYMMDD,1,6)
                    AND ( (V_DIVISION_GROUP <>'EE' AND ILA.OPERATION_ID IN ('A3000', 'A8210', 'A9000', 'P5500', 'P9500','PL500', CASE WHEN P_DIVISION_ID = '40' THEN 'P5000' ELSE '' END)) OR
                           V_DIVISION_GROUP = 'EE' 
                        )
                    AND ILA.ACTIVE_FLAG = 'Y'
                ) LA
         WHERE A.DIVISION_ID         = P_DIVISION_ID
           AND A.PLAN_START_YYYYMMDD = V_REF_START_YYYYMMDD
           AND A.PLAN_TYPE           = V_REF_PLAN_TYPE
           AND A.SEQ                 = N_REF_SEQ
           AND A.YYYYMMDD           >= P_PLAN_START_YYYYMMDD
           AND DECODE(V_DIVISION_GROUP, 'EE', A.ORIGIN_DIVISION_ID, A.DIVISION_ID)
                                     = LA.DIVISION_ID(+)
           --AND A.SCM_SITE_ID         = LA.PLANT_ID (+)
           AND A.ITEM_ID             = LA.ITEM_ID (+)
           AND A.LINE_ID             = LA.LINE_ID (+)
           AND A.OPERATION_ID        = LA.OPERATION_ID (+)
           AND (( V_DIVISION_GROUP <>'EE' AND (A.OPERATION_GROUP = 'P'  OR (A.OPERATION_GROUP = 'A' AND LA.LA_FLAG = 'Y'))) OR
                ( V_DIVISION_GROUP = 'EE' AND  A.OPERATION_ID = 'E2000' )
               )
           AND A.YYYYMMDD           <= TO_CHAR((TO_DATE(V_REF_PLAN_END_YYYYMMDD, 'YYYYMMDD') ), 'YYYYMMDD')
         ;
           
--           AND OPERATION_ID IN (
--                                SELECT DISTINCT b.segment4
--                                FROM   scm_adm_lookup_master_detail a
--                                INNER JOIN scm_adm_lookup_master_detail b
--                                ON  a.segment1    = b.segment1
--                                AND a.lookup_type = 'LOCATION_GROUP'
--                                AND a.segment4    = 'Y' /* Capa 공정 여부 */
--                                AND a.segment5    = 'Y' /* Line 별 Capa 적용 공정( Capa공정여부가 'N'이면  Line 별 Capa 적용 공정이 'Y'가 될수없음) */
--                                AND a.valid_yn    = 'Y'
--                                AND b.lookup_type = 'LOCATION_GROUP_ROUTE'
--                                AND b.valid_yn    = 'Y'
--                                AND b.segment3    = 'Y' /* Capa 세부 공정 여부 */
--                          )
--        ;

        /* TXN LOG */
        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_TYPE    := 'TXN';
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        /* 4. [PR 전용] 앞구간(FP 구간) 을 FP 생산계획으로 대체
              참고 : PR_SCP_ENG_IN_PRE_PROC_FIXED_PLAN_PROD Frozen 기간 이내 로직(신책임님 참고 문서 1-1/2-1/4-1-2)
       */
        IF P_PLAN_TYPE = 'PR' THEN --AND P_DIVISION_ID <> 'EE' THEN
            SELECT COUNT(*)
              INTO N_SRC_FP
              FROM SCM_DNM_FP_RELEASE_PROD_PLAN_C
             WHERE DIVISION_ID = P_DIVISION_ID
               AND YYYYMMDD    = P_PLAN_START_YYYYMMDD
               AND ROWNUM      = 1;

            SELECT COUNT(*)
              INTO N_SRC_SCS
              FROM SCM_DNM_SCS_PROD_PLAN
             WHERE DIVISION_ID = P_DIVISION_ID
               AND CUTOFF_DATE = P_PLAN_START_YYYYMMDD
               AND ROWNUM      = 1;

            IF N_SRC_FP > 0 THEN
                /* 4-1. 비외주(FP 대상) 사이트 앞구간 복사 Data 삭제 (ENGINE,AMEND Measure 대상) */
                DELETE
                  FROM SCP_ANL_PRODUCTION_PLAN A
                 WHERE A.DIVISION_ID         = P_DIVISION_ID
                   AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                   AND A.PLAN_TYPE           = P_PLAN_TYPE
                   AND A.SEQ                 = TO_NUMBER(P_SEQ)
                   AND A.MEASURE IN ('PROD_PLAN_ENGINE', 'PROD_PLAN_AMEND')
                   AND EXISTS (SELECT 1
                                 FROM SCM_MST_SITE SA
                                WHERE SA.DIVISION_ID = A.DIVISION_ID
                                  AND SA.SCM_SITE_ID = A.SCM_SITE_ID
                                  AND SA.SITE_TYPE   = 'PLANT'
                                  AND SA.VALID_YN    = 'Y'
                                  AND NVL(SA.OSP_YN, 'N') = 'N'
                                  AND NVL(SA.FP_PLAN_PERIOD, 0) > 0
                                  AND A.YYYYMMDD < TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + SA.FP_PLAN_PERIOD -7, 'YYYYMMDD'));

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'DELETE ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR FP 구간 비외주 복사행 삭제';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

                /* 4-2. FP 생산계획(비외주) 적재 : 스냅샷 = 계획시작일(월요일) 기준
                        CAPA,LINE_CAPA — 통합 적재 */
                INSERT
                  INTO SCP_ANL_PRODUCTION_PLAN
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , OPERATION_GROUP
                     , SCM_SITE_ID
                     , ITEM_ID
                     , LINE_ID
                     , OPERATION_ID
                     , MEASURE
                     , YYYYMMDD
                     , QTY
                     , ORIGIN_DIVISION_ID
                     , ELECTRODE_TYPE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT P_DIVISION_ID
                     , P_PLAN_START_YYYYMMDD
                     , P_PLAN_TYPE
                     , TO_NUMBER(P_SEQ)
                     , SUBSTR(A.SCM_SITE_ID, INSTR(A.SCM_SITE_ID, '-', -1) + 1)  
                     , A.SCM_SITE_ID
                     , A.ITEM_ID
                     , NVL(A.LINE_ID, '-')
                     , NVL(A.OPERATION_ID, '-')
                     , MS.MEASURE
                     , TO_CHAR(A.PLAN_DATE, 'YYYYMMDD')
                     , SUM(A.PLAN_QTY)
                     , A.DIVISION_ID
                     , MAX(A.ELECTRODE_TYPE)
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM SCM_DNM_FP_RELEASE_PROD_PLAN_C A
                     , SCM_MST_SITE                   B 
                     , ( SELECT 'PROD_PLAN_ENGINE' AS MEASURE FROM DUAL UNION ALL
                         SELECT 'PROD_PLAN_AMEND' FROM DUAL 
                       ) MS
                     , (
                        SELECT DISTINCT
                                ILA.DIVISION_ID
                              , ILA.PLANT_ID
                              , ILA.ITEM_ID
                              , ILA.LINE_ID AS LINE_ID
                              , ILA.OPERATION_ID
                           FROM SCM_MST_ITEM_LINE_ASSIGN_SN ILA
                                INNER JOIN SCM_MST_LINE_SN LM
                                    ON  ILA.DIVISION_ID  = LM.DIVISION_ID
                                    AND ILA.COMPANY_ID   = LM.COMPANY_ID
                                    AND ILA.SITE_ID      = LM.SITE_ID
                                    AND ILA.PLANT_ID     = LM.PLANT_ID
                                    AND ILA.LINE_ID      = LM.LINE_ID
                                    AND ILA.OPERATION_ID = LM.OPERATION_ID
                                    AND LM.ACTIVE_FLAG   = 'Y'
                          WHERE 1 = 1
                            AND ILA.DIVISION_ID = P_DIVISION_ID
                            AND ILA.MONTH BETWEEN SUBSTR(P_PLAN_START_YYYYMMDD,1,6) AND SUBSTR(V_PLAN_END_YYYYMMDD,1,6)
                             AND ( (V_DIVISION_GROUP <>'EE' AND ILA.OPERATION_ID IN ('A3000', 'A8210', 'A9000', 'P5500', 'P9500','PL500', CASE WHEN P_DIVISION_ID = '40' THEN 'P5000' ELSE '' END)) OR
                                   (V_DIVISION_GROUP = 'EE' AND ILA.OPERATION_ID = 'E2000'  )
                                 )
                            AND ILA.ACTIVE_FLAG = 'Y'
                       ) LA
                 WHERE B.DIVISION_ID  = A.DIVISION_ID
                   AND B.SCM_SITE_ID  = A.SCM_SITE_ID
                   AND A.DIVISION_ID  = LA.DIVISION_ID
                   AND A.PLANT_ID     = LA.PLANT_ID 
                   AND A.ITEM_ID      = LA.ITEM_ID 
                   AND A.LINE_ID      = LA.LINE_ID 
                   AND A.OPERATION_ID = LA.OPERATION_ID 
                   AND B.SITE_TYPE   = 'PLANT'
                   AND B.VALID_YN    = 'Y'
                   AND NVL(B.OSP_YN, 'N') = 'N'
                   AND A.PLAN_QTY    > 0
                   AND A.PLAN_IN_QTY > 0
                   AND A.DIVISION_ID = P_DIVISION_ID
                   AND A.YYYYMMDD    = P_PLAN_START_YYYYMMDD
                   AND A.PLAN_DATE  >= TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                   AND A.PLAN_DATE  <  TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(B.FP_PLAN_PERIOD, 0) -7
                   /* ESS 가상 라인 연계 실라인 제외 — 참고 _PROD 5)항 : 계획은 ESS 가상 라인(타 사업부)에서만 유지 */
                   AND NOT EXISTS (SELECT 1
                                     FROM SCM_MST_LINE_SN               SA
                                        , SCM_MST_LINE_SN               SB
                                        , ( SELECT DISTINCT XB.SEGMENT4 AS OPERATION_ID
                                              FROM SCM_ADM_LOOKUP_MASTER_DETAIL XA
                                                 , SCM_ADM_LOOKUP_MASTER_DETAIL XB
                                             WHERE XB.SEGMENT1    = XA.SEGMENT1
                                               AND XA.LOOKUP_TYPE = 'LOCATION_GROUP'
                                               AND XA.SEGMENT4    = 'Y'   /* Capa 공정 여부 */
                                               AND XA.SEGMENT5    = 'Y'   /* Line 별 Capa 적용 공정 */
                                               AND XA.VALID_YN    = 'Y'
                                               AND XB.LOOKUP_TYPE = 'LOCATION_GROUP_ROUTE'
                                               AND XB.SEGMENT3    = 'Y'   /* Capa 세부 공정 여부 */
                                               AND XB.VALID_YN    = 'Y' ) SC
                                    WHERE SB.OPERATION_ID    = SA.OPERATION_ID
                                      AND SB.LINK_LINE_ID    = SA.LINE_ID
                                      AND SB.ELECTRODE_TYPE  = SA.ELECTRODE_TYPE
                                      AND SB.VIRTUAL_LINE_YN = 'Y'
                                      AND SB.ACTIVE_FLAG     = 'Y'
                                      AND SC.OPERATION_ID    = SA.OPERATION_ID
                                      AND SA.DIVISION_ID     = A.DIVISION_ID
                                      AND SA.OPERATION_ID    = A.OPERATION_ID
                                      AND SA.LINE_ID         = A.LINE_ID
                                      AND SA.ACTIVE_FLAG     = 'Y'
                                      AND SUBSTR(SA.OPERATION_ID, 1, 1) IN ('A', 'P')
                                      AND A.SCM_SITE_ID      = SA.PLANT_ID || '-' || SUBSTR(SA.OPERATION_ID, 1, 1))
                                      AND A.OPERATION_ID IN (
                                        SELECT DISTINCT b.segment4
                                        FROM   scm_adm_lookup_master_detail a
                                        INNER JOIN scm_adm_lookup_master_detail b
                                        ON  a.segment1    = b.segment1
                                        AND a.lookup_type = 'LOCATION_GROUP'
                                        AND a.segment4    = 'Y' /* Capa 공정 여부 */
                                        AND a.segment5    = 'Y' /* Line 별 Capa 적용 공정( Capa공정여부가 'N'이면  Line 별 Capa 적용 공정이 'Y'가 될수없음) */
                                        AND a.valid_yn    = 'Y'
                                        AND b.lookup_type = 'LOCATION_GROUP_ROUTE'
                                        AND b.valid_yn    = 'Y'
                                        AND b.segment3    = 'Y' /* Capa 세부 공정 여부 */
                                        AND ((V_DIVISION_GROUP = 'EE' AND b.segment4 = 'E2000') OR
                                              V_DIVISION_GROUP <> 'EE'
                                            ) --
                                       )
                 GROUP BY A.SCM_SITE_ID
                        , A.ITEM_ID
                        , NVL(A.LINE_ID, '-')
                        , NVL(A.OPERATION_ID, '-')
                        , MS.MEASURE
                        , A.DIVISION_ID
                        , TO_CHAR(A.PLAN_DATE, 'YYYYMMDD');

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR FP 구간 FP 생산계획 적재(비외주)';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            ELSE
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'FP 스냅샷 없음 — 비외주 교체 생략 [' || P_PLAN_START_YYYYMMDD || ']';
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR FP 구간 교체 생략(복사본 유지)';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, 0, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            END IF;

            IF N_SRC_SCS > 0 THEN
                /* 4-3. SCS 외주(PACKER_SCS 룩업 'Y') 사이트 앞구간 복사행 삭제 후 SCS 생산계획 적재 */
                DELETE
                  FROM SCP_ANL_PRODUCTION_PLAN A
                 WHERE A.DIVISION_ID         = P_DIVISION_ID
                   AND A.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                   AND A.PLAN_TYPE           = P_PLAN_TYPE
                   AND A.SEQ                 = TO_NUMBER(P_SEQ)
                   AND A.MEASURE IN ('PROD_PLAN_ENGINE', 'PROD_PLAN_AMEND')
                   AND EXISTS (SELECT 1
                                 FROM SCM_MST_SITE                 SA
                                    , SCM_ADM_LOOKUP_MASTER_DETAIL SB
                                WHERE SA.DIVISION_ID = A.DIVISION_ID
                                  AND SA.SCM_SITE_ID = A.SCM_SITE_ID
                                  AND SB.SEGMENT1    = SA.DIVISION_ID
                                  AND SB.SEGMENT2    = SA.SCM_SITE_ID
                                  AND SB.LOOKUP_TYPE = 'PACKER_SCS'
                                  AND SB.VALID_YN    = 'Y'
                                  AND SA.SITE_TYPE   = 'PLANT'
                                  AND SA.VALID_YN    = 'Y'
                                  AND NVL(SA.OSP_YN, 'N') = 'Y'
                                  AND NVL(SA.FP_PLAN_PERIOD, 0) > 0
                                  AND A.YYYYMMDD < TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + SA.FP_PLAN_PERIOD -7, 'YYYYMMDD'));

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'DELETE ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR FP 구간 SCS 외주 복사행 삭제';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

                INSERT
                  INTO SCP_ANL_PRODUCTION_PLAN
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , OPERATION_GROUP
                     , SCM_SITE_ID
                     , ITEM_ID
                     , LINE_ID
                     , OPERATION_ID
                     , MEASURE
                     , YYYYMMDD
                     , QTY
                     , ORIGIN_DIVISION_ID
                     , ELECTRODE_TYPE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT P_DIVISION_ID
                     , P_PLAN_START_YYYYMMDD
                     , P_PLAN_TYPE
                     , TO_NUMBER(P_SEQ)
                     , SUBSTR(A.SCM_SITE_ID, INSTR(A.SCM_SITE_ID, '-', -1) + 1)
                     , A.SCM_SITE_ID
                     , A.ITEM_ID
                     , NVL(A.LINE_ID, '-')
                     , SUBSTR(A.SCM_SITE_ID, 1, 8)  /* 4-1-2 의 OPERATION_ID Rule */
                     , MS.MEASURE
                     , A.PROD_DATE
                     , SUM(A.PROD_QTY)
                     , P_DIVISION_ID
                     , NULL
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM SCM_DNM_SCS_PROD_PLAN           A
                     , SCM_MST_SITE                    B
                     , SCM_ADM_LOOKUP_MASTER_DETAIL    C
                     , ( SELECT 'PROD_PLAN_ENGINE' AS MEASURE FROM DUAL
                         UNION ALL SELECT 'PROD_PLAN_AMEND' FROM DUAL ) MS
                 WHERE B.DIVISION_ID = A.DIVISION_ID
                   AND B.SCM_SITE_ID = A.SCM_SITE_ID
                   AND C.SEGMENT1    = B.DIVISION_ID
                   AND C.SEGMENT2    = B.SCM_SITE_ID
                   AND C.LOOKUP_TYPE = 'PACKER_SCS'
                   AND C.VALID_YN    = 'Y'
                   AND B.SITE_TYPE   = 'PLANT'
                   AND B.VALID_YN    = 'Y'
                   AND NVL(B.OSP_YN, 'N') = 'Y'
                   AND A.PROD_QTY    > 0
                   AND A.DIVISION_ID = P_DIVISION_ID
                   AND A.CUTOFF_DATE = P_PLAN_START_YYYYMMDD
                   AND A.PROD_DATE  >= P_PLAN_START_YYYYMMDD
                   AND A.PROD_DATE  <  TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(B.FP_PLAN_PERIOD, 0) - 7, 'YYYYMMDD')
                 GROUP BY A.SCM_SITE_ID
                        , A.ITEM_ID
                        , NVL(A.LINE_ID, '-')
                        , MS.MEASURE
                        , A.PROD_DATE;

                N_LOG_COUNT   := SQL%ROWCOUNT;
                V_LOG_TYPE    := 'TXN';
                V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR FP 구간 SCS 외주 생산계획 적재';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            END IF;
        END IF;

        /* 2025.11.14  kimcd  [PJ2025F254]  JV법인 ESS 혼용 생산 시스템 개선
           JV ESS 생산에 따른 가상 Plant 계획 정보 복사 */
        V_LOG_MESSAGE := '########## Copy from Virtual Plant ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' Check Plan Copy Division';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        BEGIN
            SELECT DIVISION_ID
              INTO V_TO_DIVISION_ID
              FROM ( SELECT MS2.DIVISION_ID
                       FROM SCM_MST_SITE MS
                          , SCM_MST_SITE MS2
                      WHERE MS.ATTRIBUTE9  = MS2.SCM_SITE_ID
                        AND MS.DIVISION_ID = P_DIVISION_ID
                        AND MS.SITE_TYPE   = 'PLANT'
                        AND MS.VALID_YN    = 'Y' )
             WHERE ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN V_TO_DIVISION_ID := NULL;
        END;

        IF V_TO_DIVISION_ID IS NOT NULL THEN
            /* (A) 현재가 가상 Plant : 실제 생산 Division 계획을 현재로 복사 */
            V_LOG_MESSAGE := '########## copy from Virtual Plant ##########';
            V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' copy from current Division';
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

            DELETE FROM GT_PP_PLANSEQ;
            DELETE FROM GT_PP_LINESITE;

            INSERT
              INTO GT_PP_PLANSEQ
                 ( MODELING_ID
                 , PLAN_SEQ
                 , PLAN_TYPE
                 , MASTER_ID
                 , ENGINE_PLAN_ID
                 , DIVISION_ID )
            SELECT MODELING_ID
                 , PLAN_SEQ
                 , PLAN_TYPE
                 , MASTER_ID
                 , ENGINE_PLAN_ID
                 , DIVISION_ID
              FROM ( SELECT PD.MODELING_ID
                          , PD.PLAN_SEQ
                          , PD.PLAN_TYPE
                          , PM.DIVISION_ID || '::' || PM.PLAN_CYCLE AS MASTER_ID
                          , PM.PLAN_ID || '::' || PD.PLAN_TYPE || '::' || TO_CHAR(PD.PLAN_SEQ) AS ENGINE_PLAN_ID
                          , PM.DIVISION_ID
                          , ROW_NUMBER() OVER ( PARTITION BY PM.DIVISION_ID
                                                ORDER BY CASE PD.PLAN_TYPE WHEN 'FN' THEN 1 WHEN 'SE' THEN 2 WHEN 'MA' THEN 3 WHEN 'PR' THEN 4 ELSE 5 END
                                                       , CASE WHEN PD.CONFIRM_FLAG = 'Y' THEN 1 ELSE 2 END
                                                       , PD.PLAN_SEQ DESC ) AS NUM
                       FROM SCM_MST_PLAN        PM
                          , SCM_MST_PLAN_DETAIL PD
                      WHERE PM.PLAN_ID     = PD.PLAN_ID
                        AND PM.DIVISION_ID = PD.DIVISION_ID
                        AND PM.DIVISION_ID IN (SELECT DISTINCT MS2.DIVISION_ID
                                                 FROM SCM_MST_SITE MS
                                                    , SCM_MST_SITE MS2
                                                WHERE MS.ATTRIBUTE9  = MS2.SCM_SITE_ID
                                                  AND MS.DIVISION_ID = P_DIVISION_ID
                                                  AND MS.SITE_TYPE   = 'PLANT'
                                                  AND MS.VALID_YN    = 'Y')
                        AND PM.PLAN_ID            = P_PLAN_ID
                        AND PM.PLAN_CYCLE         = P_PLAN_CYCLE
                        AND PD.PLAN_STATUS        = '1'
                        AND PD.DISPLAY_YN         = 'Y'
                        AND PD.UI_DISPLAY_YN      = 'Y'
                        AND PD.NORMAL_COMPLETE_YN = 'Y'
                        AND PD.ACTIVE_FLAG        = 'Y' ) TP
             WHERE NUM = 1;

            INSERT
              INTO GT_PP_LINESITE
                 ( OPERATION_ID
                 , ELECTRODE_TYPE
                 , LINE_ID
                 , DIVISION_ID
                 , SCM_SITE_ID )
            SELECT LM.OPERATION_ID
                 , LM.ELECTRODE_TYPE
                 , LM.LINK_LINE_ID
                 , MS2.DIVISION_ID
                 , MS2.SCM_SITE_ID
              FROM SCM_MST_SITE    MS
                 , SCM_MST_SITE    MS2
                 , SCM_MST_LINE_SN LM
             WHERE MS.ATTRIBUTE9   = MS2.SCM_SITE_ID
               AND LM.PLANT_ID     = MS.PLANT_ID
               AND LM.LINK_LINE_ID IS NOT NULL
               AND MS.DIVISION_ID  = P_DIVISION_ID
               AND MS.SITE_TYPE    = 'PLANT'
               AND MS.VALID_YN     = 'Y';

            /* 기존 복사대상 삭제 (E20260331-000738 속도지연 개선 : GTT 조인) */
            DELETE
              FROM SCP_ANL_PRODUCTION_PLAN
             WHERE ROWID IN (SELECT SAP.ROWID
                               FROM SCP_ANL_PRODUCTION_PLAN SAP
                                  , GT_PP_PLANSEQ           PS
                                  , GT_PP_LINESITE          LS
                              WHERE SAP.PLAN_TYPE   = PS.PLAN_TYPE
                                AND SAP.SEQ         = PS.PLAN_SEQ
                                AND SAP.DIVISION_ID = PS.DIVISION_ID
                                AND SAP.DIVISION_ID  = LS.DIVISION_ID
                                AND SAP.SCM_SITE_ID  = LS.SCM_SITE_ID
                                AND SAP.OPERATION_ID = LS.OPERATION_ID
                                AND SAP.LINE_ID      = LS.LINE_ID
                                AND SAP.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                                AND SAP.MEASURE IN ('PROD_PLAN_AMEND', 'PROD_PLAN_ENGINE'));

            /* 실제 생산 Division 계획 -> 현재(가상)로 복사 */
            INSERT
              INTO SCP_ANL_PRODUCTION_PLAN
                 ( DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , OPERATION_GROUP
                 , SCM_SITE_ID
                 , ITEM_ID
                 , LINE_ID
                 , OPERATION_ID
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , ORIGIN_DIVISION_ID
                 , ELECTRODE_TYPE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            WITH PLAN_SEQ AS
            (
                SELECT MODELING_ID
                     , PLAN_SEQ
                     , PLAN_TYPE
                     , MASTER_ID
                     , ENGINE_PLAN_ID
                     , DIVISION_ID
                  FROM ( SELECT PD.MODELING_ID
                              , PD.PLAN_SEQ
                              , PD.PLAN_TYPE
                              , PM.DIVISION_ID || '::' || PM.PLAN_CYCLE AS MASTER_ID
                              , PM.PLAN_ID || '::' || PD.PLAN_TYPE || '::' || TO_CHAR(PD.PLAN_SEQ) AS ENGINE_PLAN_ID
                              , PM.DIVISION_ID
                              , ROW_NUMBER() OVER ( PARTITION BY PM.DIVISION_ID
                                                    ORDER BY CASE PD.PLAN_TYPE WHEN 'FN' THEN 1 WHEN 'SE' THEN 2 WHEN 'MA' THEN 3 WHEN 'PR' THEN 4 ELSE 5 END
                                                           , CASE WHEN PD.CONFIRM_FLAG = 'Y' THEN 1 ELSE 2 END
                                                           , PD.PLAN_SEQ DESC ) AS NUM
                           FROM SCM_MST_PLAN        PM
                              , SCM_MST_PLAN_DETAIL PD
                          WHERE PM.PLAN_ID     = PD.PLAN_ID
                            AND PM.DIVISION_ID = PD.DIVISION_ID
                            AND PM.DIVISION_ID IN (SELECT DISTINCT MS2.DIVISION_ID
                                                     FROM SCM_MST_SITE MS
                                                        , SCM_MST_SITE MS2
                                                    WHERE MS.ATTRIBUTE9  = MS2.SCM_SITE_ID
                                                      AND MS.DIVISION_ID = P_DIVISION_ID
                                                      AND MS.SITE_TYPE   = 'PLANT'
                                                      AND MS.VALID_YN    = 'Y')
                            AND PM.PLAN_ID            = P_PLAN_ID
                            AND PM.PLAN_CYCLE         = P_PLAN_CYCLE
                            AND PD.PLAN_STATUS        = '1'
                            AND PD.DISPLAY_YN         = 'Y'
                            AND PD.UI_DISPLAY_YN      = 'Y'
                            AND PD.NORMAL_COMPLETE_YN = 'Y'
                            AND PD.ACTIVE_FLAG        = 'Y' ) TP
                 WHERE NUM = 1
            )
            SELECT PS.DIVISION_ID
                 , SUB.PLAN_START_YYYYMMDD
                 , PS.PLAN_TYPE
                 , PS.PLAN_SEQ
                 , SUB.OPERATION_GROUP
                 , MS2.LINK_SCM_SITE_ID AS SCM_SITE_ID
                 , SUB.ITEM_ID
                 , MS2.LINK_LINE_ID     AS LINE_ID
                 , SUB.OPERATION_ID
                 , SUB.MEASURE
                 , SUB.YYYYMMDD
                 , SUB.QTY
                 , PS.DIVISION_ID       AS ORIGIN_DIVISION_ID
                 , SUB.ELECTRODE_TYPE
                 , P_USER_ID
                 , SYSDATE
                 , P_USER_ID
                 , SYSDATE
              FROM ( SELECT X.DIVISION_ID
                          , X.PLAN_START_YYYYMMDD
                          , X.PLAN_TYPE
                          , X.SEQ
                          , X.OPERATION_GROUP
                          , X.SCM_SITE_ID
                          , X.ITEM_ID
                          , X.LINE_ID
                          , X.OPERATION_ID
                          , X.MEASURE
                          , X.YYYYMMDD
                          , X.QTY
                          , X.ORIGIN_DIVISION_ID
                          , X.ELECTRODE_TYPE
                       FROM SCP_ANL_PRODUCTION_PLAN X
                      WHERE X.DIVISION_ID         = P_DIVISION_ID
                        AND X.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                        AND X.PLAN_TYPE           = P_PLAN_TYPE
                        AND X.SEQ                 = P_SEQ
                        AND X.MEASURE IN ('PROD_PLAN_AMEND', 'PROD_PLAN_ENGINE') ) SUB
                 , ( SELECT LM.OPERATION_ID
                          , LM.ELECTRODE_TYPE
                          , MS.DIVISION_ID
                          , MS.SCM_SITE_ID
                          , LM.LINE_ID
                          , MS2.DIVISION_ID AS LINK_DIVISION_ID
                          , MS2.SCM_SITE_ID AS LINK_SCM_SITE_ID
                          , LM.LINK_LINE_ID
                       FROM SCM_MST_SITE    MS
                          , SCM_MST_SITE    MS2
                          , SCM_MST_LINE_SN LM
                      WHERE MS.ATTRIBUTE9   = MS2.SCM_SITE_ID
                        AND LM.PLANT_ID     = MS.PLANT_ID
                        AND LM.LINK_LINE_ID IS NOT NULL
                        AND MS.DIVISION_ID  = P_DIVISION_ID
                        AND MS.SITE_TYPE    = 'PLANT'
                        AND MS.VALID_YN     = 'Y' ) MS2
             , PLAN_SEQ PS
             WHERE SUB.DIVISION_ID  = MS2.DIVISION_ID
               AND SUB.SCM_SITE_ID  = MS2.SCM_SITE_ID
               AND SUB.OPERATION_ID = MS2.OPERATION_ID
               AND SUB.LINE_ID      = MS2.LINE_ID
               AND PS.DIVISION_ID   = MS2.LINK_DIVISION_ID;

        ELSE
            BEGIN
                SELECT DIVISION_ID
                  INTO V_FROM_DIVISION_ID
                  FROM ( SELECT MS2.DIVISION_ID
                           FROM SCM_MST_SITE MS
                              , SCM_MST_SITE MS2
                          WHERE MS.SCM_SITE_ID = MS2.ATTRIBUTE9
                            AND MS.DIVISION_ID = P_DIVISION_ID
                            AND MS.SITE_TYPE   = 'PLANT'
                            AND MS.VALID_YN    = 'Y' )
                 WHERE ROWNUM = 1;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN V_FROM_DIVISION_ID := NULL;
            END;

            IF V_FROM_DIVISION_ID IS NOT NULL THEN
                /* (B) 현재가 실제 생산 : 현재 계획을 가상 Plant Division 으로 복사 */
                V_LOG_MESSAGE := '########## copy to Current Division ##########';
                V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' copy to current Division';
                D_EVENT_DATE  := SYSDATE;
                PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);


                DELETE
                  FROM SCP_ANL_PRODUCTION_PLAN
                 WHERE ROWID IN (
                         WITH PLAN_SEQ AS
                         (
                             SELECT MODELING_ID
                                  , PLAN_SEQ
                                  , PLAN_TYPE
                                  , MASTER_ID
                                  , ENGINE_PLAN_ID
                                  , DIVISION_ID
                               FROM ( SELECT PD.MODELING_ID
                                           , PD.PLAN_SEQ
                                           , PD.PLAN_TYPE
                                           , PM.DIVISION_ID || '::' || PM.PLAN_CYCLE AS MASTER_ID
                                           , PM.PLAN_ID || '::' || PD.PLAN_TYPE || '::' || TO_CHAR(PD.PLAN_SEQ) AS ENGINE_PLAN_ID
                                           , PM.DIVISION_ID
                                           , ROW_NUMBER() OVER ( PARTITION BY PM.DIVISION_ID
                                                                 ORDER BY CASE PD.PLAN_TYPE WHEN 'FN' THEN 1 WHEN 'SE' THEN 2 WHEN 'MA' THEN 3 WHEN 'PR' THEN 4 ELSE 5 END
                                                                        , CASE WHEN PD.CONFIRM_FLAG = 'Y' THEN 1 ELSE 2 END
                                                                        , PD.PLAN_SEQ DESC ) AS NUM
                                        FROM SCM_MST_PLAN        PM
                                           , SCM_MST_PLAN_DETAIL PD
                                       WHERE PM.PLAN_ID     = PD.PLAN_ID
                                         AND PM.DIVISION_ID = PD.DIVISION_ID
                                         AND PM.DIVISION_ID IN (SELECT MS2.DIVISION_ID
                                                                  FROM SCM_MST_SITE MS
                                                                     , SCM_MST_SITE MS2
                                                                 WHERE MS.SCM_SITE_ID = MS2.ATTRIBUTE9
                                                                   AND MS.DIVISION_ID = P_DIVISION_ID
                                                                   AND MS.SITE_TYPE   = 'PLANT'
                                                                   AND MS.VALID_YN    = 'Y')
                                         AND PM.PLAN_ID            = P_PLAN_ID
                                         AND PM.PLAN_CYCLE         = P_PLAN_CYCLE
                                         AND PD.PLAN_STATUS        = '1'
                                         AND PD.DISPLAY_YN         = 'Y'
                                         AND PD.UI_DISPLAY_YN      = 'Y'
                                         AND PD.NORMAL_COMPLETE_YN = 'Y'
                                         AND PD.ACTIVE_FLAG        = 'Y' ) TP
                              WHERE NUM = 1
                         )
                         SELECT SAP.ROWID
                           FROM SCP_ANL_PRODUCTION_PLAN SAP
                              , ( SELECT MS2.DIVISION_ID
                                       , MS2.SCM_SITE_ID
                                       , LM.LINK_LINE_ID
                                    FROM SCP_ANL_PRODUCTION_PLAN WO
                                       , PLAN_SEQ                PS
                                       , SCM_MST_SITE            MS
                                       , SCM_MST_SITE            MS2
                                       , SCM_MST_LINE_SN         LM
                                   WHERE WO.PLAN_TYPE           = PS.PLAN_TYPE
                                     AND WO.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                                     AND WO.SEQ                 = PS.PLAN_SEQ
                                     AND WO.DIVISION_ID         = PS.DIVISION_ID
                                     AND MS.DIVISION_ID         = WO.DIVISION_ID
                                     AND MS.SCM_SITE_ID         = WO.SCM_SITE_ID
                                     AND MS.ATTRIBUTE9          = MS2.SCM_SITE_ID
                                     AND LM.PLANT_ID            = MS.PLANT_ID
                                     AND LM.LINK_LINE_ID IS NOT NULL
                                     AND WO.DIVISION_ID         = LM.DIVISION_ID
                                     AND WO.OPERATION_ID        = LM.OPERATION_ID
                                     AND WO.LINE_ID             = LM.LINE_ID
                                     AND MS2.DIVISION_ID        = P_DIVISION_ID
                                     AND MS.SITE_TYPE           = 'PLANT'
                                     AND MS.VALID_YN            = 'Y'
                                     AND MS2.SITE_TYPE          = 'PLANT'
                                     AND MS2.VALID_YN           = 'Y'
                                     AND WO.MEASURE IN ('PROD_PLAN_AMEND', 'PROD_PLAN_ENGINE')
                                   GROUP BY MS2.DIVISION_ID, MS2.SCM_SITE_ID, LM.LINK_LINE_ID ) MS
                          WHERE SAP.DIVISION_ID = MS.DIVISION_ID
                            AND SAP.SCM_SITE_ID = MS.SCM_SITE_ID
                            AND SAP.LINE_ID     = MS.LINK_LINE_ID
                            AND SAP.PLAN_TYPE           = P_PLAN_TYPE
                            AND SAP.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                            AND SAP.SEQ                 = P_SEQ
                            AND SAP.DIVISION_ID         = P_DIVISION_ID
                            AND SAP.MEASURE IN ('PROD_PLAN_AMEND', 'PROD_PLAN_ENGINE'));

                INSERT
                  INTO SCP_ANL_PRODUCTION_PLAN
                     ( DIVISION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , OPERATION_GROUP
                     , SCM_SITE_ID
                     , ITEM_ID
                     , LINE_ID
                     , OPERATION_ID
                     , MEASURE
                     , YYYYMMDD
                     , QTY
                     , ORIGIN_DIVISION_ID
                     , ELECTRODE_TYPE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                WITH PLAN_SEQ AS
                (
                    SELECT MODELING_ID
                         , PLAN_SEQ
                         , PLAN_TYPE
                         , MASTER_ID
                         , ENGINE_PLAN_ID
                         , DIVISION_ID
                      FROM ( SELECT PD.MODELING_ID
                                  , PD.PLAN_SEQ
                                  , PD.PLAN_TYPE
                                  , PM.DIVISION_ID || '::' || PM.PLAN_CYCLE AS MASTER_ID
                                  , PM.PLAN_ID || '::' || PD.PLAN_TYPE || '::' || TO_CHAR(PD.PLAN_SEQ) AS ENGINE_PLAN_ID
                                  , PM.DIVISION_ID
                                  , ROW_NUMBER() OVER ( PARTITION BY PM.DIVISION_ID
                                                        ORDER BY CASE PD.PLAN_TYPE WHEN 'FN' THEN 1 WHEN 'SE' THEN 2 WHEN 'MA' THEN 3 WHEN 'PR' THEN 4 ELSE 5 END
                                                               , CASE WHEN PD.CONFIRM_FLAG = 'Y' THEN 1 ELSE 2 END
                                                               , PD.PLAN_SEQ DESC ) AS NUM
                               FROM SCM_MST_PLAN        PM
                                  , SCM_MST_PLAN_DETAIL PD
                              WHERE PM.PLAN_ID     = PD.PLAN_ID
                                AND PM.DIVISION_ID = PD.DIVISION_ID
                                AND PM.DIVISION_ID IN (SELECT MS2.DIVISION_ID
                                                         FROM SCM_MST_SITE MS
                                                            , SCM_MST_SITE MS2
                                                        WHERE MS.SCM_SITE_ID = MS2.ATTRIBUTE9
                                                          AND MS.DIVISION_ID = P_DIVISION_ID
                                                          AND MS.SITE_TYPE   = 'PLANT'
                                                          AND MS.VALID_YN    = 'Y')
                                AND PM.PLAN_ID            = P_PLAN_ID
                                AND PM.PLAN_CYCLE         = P_PLAN_CYCLE
                                AND PD.PLAN_STATUS        = '1'
                                AND PD.DISPLAY_YN         = 'Y'
                                AND PD.UI_DISPLAY_YN      = 'Y'
                                AND PD.NORMAL_COMPLETE_YN = 'Y'
                                AND PD.ACTIVE_FLAG        = 'Y' ) TP
                     WHERE NUM = 1
                )
                SELECT MS2.DIVISION_ID
                     , SUB.PLAN_START_YYYYMMDD
                     , P_PLAN_TYPE
                     , P_SEQ
                     , SUB.OPERATION_GROUP
                     , MS2.SCM_SITE_ID AS SCM_SITE_ID
                     , SUB.ITEM_ID
                     , MS2.LINE_ID     AS LINE_ID
                     , SUB.OPERATION_ID
                     , SUB.MEASURE
                     , SUB.YYYYMMDD
                     , SUB.QTY
                     , MS2.DIVISION_ID AS ORIGIN_DIVISION_ID
                     , SUB.ELECTRODE_TYPE
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                  FROM ( SELECT X.DIVISION_ID
                              , X.PLAN_START_YYYYMMDD
                              , X.PLAN_TYPE
                              , X.SEQ
                              , X.OPERATION_GROUP
                              , X.SCM_SITE_ID
                              , X.ITEM_ID
                              , X.LINE_ID
                              , X.OPERATION_ID
                              , X.MEASURE
                              , X.YYYYMMDD
                              , X.QTY
                              , X.ORIGIN_DIVISION_ID
                              , X.ELECTRODE_TYPE
                           FROM SCP_ANL_PRODUCTION_PLAN X
                              , PLAN_SEQ                PS
                          WHERE X.DIVISION_ID         = PS.DIVISION_ID
                            AND X.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                            AND X.PLAN_TYPE           = PS.PLAN_TYPE
                            AND X.SEQ                 = PS.PLAN_SEQ
                            AND X.MEASURE IN ('PROD_PLAN_AMEND', 'PROD_PLAN_ENGINE') ) SUB
                     , ( SELECT LM.OPERATION_ID
                              , LM.ELECTRODE_TYPE
                              , MS.DIVISION_ID
                              , MS.SCM_SITE_ID
                              , LM.LINE_ID
                              , MS2.DIVISION_ID AS LINK_DIVISION_ID
                              , MS2.SCM_SITE_ID AS LINK_SCM_SITE_ID
                              , LM.LINK_LINE_ID
                           FROM SCM_MST_SITE    MS
                              , SCM_MST_SITE    MS2
                              , SCM_MST_LINE_SN LM
                          WHERE MS.SCM_SITE_ID  = MS2.ATTRIBUTE9
                            AND LM.PLANT_ID     = MS.PLANT_ID
                            AND LM.LINK_LINE_ID IS NOT NULL
                            AND MS.DIVISION_ID  = P_DIVISION_ID
                            AND MS.SITE_TYPE    = 'PLANT'
                            AND MS.VALID_YN     = 'Y' ) MS2
                 WHERE SUB.DIVISION_ID  = MS2.LINK_DIVISION_ID
                   AND SUB.SCM_SITE_ID  = MS2.LINK_SCM_SITE_ID
                   AND SUB.OPERATION_ID = MS2.OPERATION_ID
                   AND SUB.LINE_ID      = MS2.LINK_LINE_ID;
            END IF;
        END IF;

        /* 7. 'PLAN_PROD_AMEND' MEASURE 빈날짜 채우기 */
        INSERT
          INTO SCP_ANL_PRODUCTION_PLAN
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , SCM_SITE_ID
             , ITEM_ID
             , LINE_ID
             , OPERATION_ID
             , MEASURE
             , YYYYMMDD
             , QTY
             , ORIGIN_DIVISION_ID
             , ELECTRODE_TYPE
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT SUB.DIVISION_ID
             , SUB.PLAN_START_YYYYMMDD
             , SUB.PLAN_TYPE
             , SUB.SEQ
             , SUB.OPERATION_GROUP
             , SUB.SCM_SITE_ID
             , SUB.ITEM_ID
             , SUB.LINE_ID
             , SUB.OPERATION_ID
             , MS.MEASURE
             , SUB.YYYYMMDD
             , 0 AS QTY
             , SUB.ORIGIN_DIVISION_ID
             , SUB.ELECTRODE_TYPE
             , P_USER_ID
             , SYSDATE
             , P_USER_ID
             , SYSDATE
          FROM ( SELECT DIVISION_ID
                      , PLAN_START_YYYYMMDD
                      , PLAN_TYPE
                      , SEQ
                      , OPERATION_GROUP
                      , SCM_SITE_ID
                      , ITEM_ID
                      , LINE_ID
                      , OPERATION_ID
                      , BASIS_YYYYMMDD AS YYYYMMDD
                      , ORIGIN_DIVISION_ID
                      , ELECTRODE_TYPE
                   FROM ( SELECT BASIS_YYYYMMDD
                            FROM SCM_SYS_CALENDAR_M
                           WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                             AND TO_DATE(BASIS_YYYYMMDD, 'YYYYMMDD') <= V_PLAN_END_YYYYMMDD ) A
                      , ( SELECT DIVISION_ID
                               , PLAN_START_YYYYMMDD
                               , PLAN_TYPE
                               , SEQ
                               , OPERATION_GROUP
                               , SCM_SITE_ID
                               , ITEM_ID
                               , LINE_ID AS LINE_ID
                               , OPERATION_ID
                               , MAX(ORIGIN_DIVISION_ID) AS ORIGIN_DIVISION_ID
                               , MAX(ELECTRODE_TYPE)     AS ELECTRODE_TYPE
                            FROM SCP_ANL_PRODUCTION_PLAN X
                           WHERE X.DIVISION_ID         = P_DIVISION_ID
                             AND X.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                             AND X.PLAN_TYPE           = P_PLAN_TYPE
                             AND X.SEQ                 = P_SEQ
                             AND X.MEASURE IN ('PROD_PLAN_AMEND') --, 'PROD_PLAN_ENGINE')
                           GROUP BY DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP
                                  , SCM_SITE_ID, ITEM_ID, LINE_ID, OPERATION_ID ) B ) SUB
             , ( SELECT 'PROD_PLAN_AMEND' AS MEASURE FROM DUAL ) MS
         WHERE NOT EXISTS (SELECT 1 
                             FROM SCP_ANL_PRODUCTION_PLAN Z
                            WHERE Z.DIVISION_ID         = SUB.DIVISION_ID
                              AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                              AND Z.PLAN_TYPE           = SUB.PLAN_TYPE
                              AND Z.SEQ                 = SUB.SEQ
                              AND Z.OPERATION_GROUP     = SUB.OPERATION_GROUP
                              AND Z.SCM_SITE_ID         = SUB.SCM_SITE_ID
                              AND Z.ITEM_ID             = SUB.ITEM_ID
                              AND Z.LINE_ID             = SUB.LINE_ID
                              AND Z.MEASURE             = MS.MEASURE
                              AND Z.YYYYMMDD            = SUB.YYYYMMDD);

        /* 2028.07.03 7/8월 활성화코드 분리 대응 임시
           Production Plan CP 생산계획 삭제 (생산계획은 CA 기준 생성). 전구간 0인 데이터만 삭제 */
        DELETE
          FROM SCP_ANL_PRODUCTION_PLAN
         WHERE ROWID IN (
                 WITH TARGET_TO_DELETE AS
                 (
                     SELECT SUM(PP.QTY)                    AS TOTAL_QTY
                          , COUNT(DISTINCT NVL(PP.QTY, 0)) AS QTY_CNT
                          , PP.DIVISION_ID
                          , PP.PLAN_START_YYYYMMDD
                          , PP.PLAN_TYPE
                          , PP.SEQ
                          , PP.OPERATION_GROUP
                          , PP.SCM_SITE_ID
                          , PP.ITEM_ID
                          , PP.LINE_ID
                          , PP.OPERATION_ID
                          , PP.MEASURE
                       FROM SCP_ANL_PRODUCTION_PLAN PP
                          , SCM_MST_DIVISION        MD
                          , SCM_MST_SITE            MS
                          , SCP_MST_FINAL_ITEM_V    FI
                      WHERE MD.DIVISION_ID = PP.DIVISION_ID
                        AND MS.DIVISION_ID = CASE WHEN MD.ATTRIBUTE3 = 'EE' THEN MS.DIVISION_ID ELSE PP.DIVISION_ID END
                        AND MS.SCM_SITE_ID = PP.SCM_SITE_ID
                        AND MS.SITE_TYPE   = 'PLANT'
                        AND MS.OSP_YN      = 'N'
                        AND FI.ITEM_ID     = PP.ITEM_ID
                        AND FI.CELL_TYPE   = 'CP'
                        AND PP.DIVISION_ID         = P_DIVISION_ID
                        AND PP.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                        AND PP.PLAN_TYPE           = P_PLAN_TYPE
                        AND PP.SEQ                 = P_SEQ
                        AND PP.OPERATION_GROUP     = 'A'
                        AND PP.MEASURE LIKE 'PROD_PLAN%'
                      GROUP BY PP.DIVISION_ID, PP.PLAN_START_YYYYMMDD, PP.PLAN_TYPE, PP.SEQ, PP.OPERATION_GROUP
                             , PP.SCM_SITE_ID, PP.ITEM_ID, PP.LINE_ID, PP.OPERATION_ID, PP.MEASURE
                 )
                 SELECT PP.ROWID
                   FROM SCP_ANL_PRODUCTION_PLAN PP
                      , TARGET_TO_DELETE        TGT
                  WHERE TGT.DIVISION_ID         = PP.DIVISION_ID
                    AND TGT.PLAN_START_YYYYMMDD = PP.PLAN_START_YYYYMMDD
                    AND TGT.PLAN_TYPE           = PP.PLAN_TYPE
                    AND TGT.SEQ                 = PP.SEQ
                    AND TGT.OPERATION_GROUP     = PP.OPERATION_GROUP
                    AND TGT.SCM_SITE_ID         = PP.SCM_SITE_ID
                    AND TGT.ITEM_ID             = PP.ITEM_ID
                    AND TGT.LINE_ID             = PP.LINE_ID
                    AND TGT.OPERATION_ID        = PP.OPERATION_ID
                    AND TGT.MEASURE             = PP.MEASURE
                    AND TGT.TOTAL_QTY = 0
                    AND TGT.QTY_CNT   = 1 );

        /* 8. PROD_PLAN_ENGINE_CELL_QTY 추가 (전극,셀)
           82사업부의 전극을 81 OR 40사업부라인에서 생산하는 경우때문에
           X.ORIGIN_DIVISION_ID = Y.DIVISION_ID 조인조건 제거후 MIN값 사용. 2019.02.19 YYDOK */
        SELECT COUNT(*)
          INTO V_CELL_CHK
          FROM SCM_MST_DIVISION DM
         WHERE DM.DIVISION_ID = P_DIVISION_ID
           AND DM.ATTRIBUTE3  = 'EE'
           AND DM.VALID_YN    = 'Y';

        IF V_CELL_CHK > 0 THEN
            UPDATE SCP_ANL_PRODUCTION_PLAN X
               SET X.CELL_QTY = NVL(X.QTY, 0.00)
                              * (SELECT NVL(MIN(Y.CONVERT_QTY_CELL), 1)
                                   FROM SCP_MST_FINAL_ITEM Y
                                  WHERE Y.ITEM_ID = X.ITEM_ID
                                    AND Y.CONVERT_QTY_CELL IS NOT NULL)
             WHERE X.DIVISION_ID         = P_DIVISION_ID
               AND X.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
               AND X.PLAN_TYPE           = P_PLAN_TYPE
               AND X.SEQ                 = P_SEQ
               AND X.MEASURE             = 'PROD_PLAN_ENGINE';
        END IF;


        DELETE FROM GT_PP_PREV;
        DELETE FROM GT_PP_WORK;
        DELETE FROM GT_PP_PLANSEQ;
        DELETE FROM GT_PP_LINESITE;

        /* TXN LOG */
        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_TYPE    := 'TXN';
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

                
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

    /* Test 용, 운영반영시에 주석처리 */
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