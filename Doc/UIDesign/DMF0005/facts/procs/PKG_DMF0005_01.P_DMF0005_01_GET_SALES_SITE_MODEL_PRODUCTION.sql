PROCEDURE P_DMF0005_01_GET_SALES_SITE_MODEL_PRODUCTION (
      P_DIVISION_ID         IN VARCHAR2
    , P_DEPT_ID             IN VARCHAR2
    , P_END_CUSTOMER        IN VARCHAR2
    , P_SCM_SITE_ID         IN VARCHAR2
    , P_PROJECT_CODE        IN VARCHAR2
    , P_ITEM_ID             IN VARCHAR2
    , P_VALID_YN            IN VARCHAR2
    , P_OWNER               IN VARCHAR2
    , P_USER_ID          IN VARCHAR2
    , O_RC1              OUT SYS_REFCURSOR
    , O_RESULT_CURSOR    OUT SYS_REFCURSOR
    , P_END_CUST_REPORT_YN  IN VARCHAR2 DEFAULT 'N'    -- 2026.11.12 POJ 40 조회조건 End Customer(Report) Null 복원(AS-IS 와 같음) · 기본값으로 기존 호출 유지
    , P_PROJECT_INFO_YN     IN VARCHAR2 DEFAULT 'N'    -- 2026.11.12 POJ 40 조회조건 Project Null 복원(AS-IS 와 같음) · 기본값으로 기존 호출 유지
)
/*
 * Program ID   : P_DMF0005_01_GET_SALES_SITE_MODEL_PRODUCTION
 * Description  : P_DMF0005_01_GET_SALES_SITE_MODEL_PRODUCTION
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2026.03.16   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 * 2026.10.08   POJ            모델 · 프로젝트 · 사이트 코드 대소문자 · 끝 공백 무시 연결(AS-IS 와 같은 비교 규칙) · 40 Report 4칸 추가
 * 2026.10.09   POJ            Owner 한글 이름 조회 · 40 Destination 사이트 국가명 · VMI LT 빈 값 0 · 빈 팀 ID H · P 연결(AS-IS 와 같음)
 * 2026.11.12   POJ            40 조회조건 End Customer(Report) Null · Project Null 복원(AS-IS 와 같음)
 * 2026.11.26   POJ            40 Cell Model Info(REPORT_GROUP6) 조회 추가(AS-IS 와 같음)
 * 2026.11.26   POJ            40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음)
 */
IS
    V_GROUP_ID VARCHAR2(50) := '';
    V_ROW_CNT  NUMBER := 0;
	V_DM_PLANNER_LOCK VARCHAR2(1) := 'N';    -- 2026.10.16 KBJ F-26 40 DM Planner 칸 잠금 대상 사용자 여부
BEGIN
    --[2026-07-31 클라우드 대응] GTT 동적샘플링 강제 — 클라우드 세션 기본값 0(GTT 무통계 파국계획, 사내 12초/클라우드 16분+ 실증) 방지.
    --  Oracle 기본값 2 복원. 트랜잭션 무관 세션 파라미터(ENABLE PARALLEL DML 계열 아님 — ORA-12841 리스크 없음).
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';
    SELECT CASE WHEN COUNT(*) > 0 THEN 'ADMIN' ELSE '' END
      INTO V_GROUP_ID
      FROM SCM_ADM_LOOKUP_MASTER_DETAIL
     WHERE LOOKUP_TYPE = 'GET_ADMIN_GROUP'
       AND VALID_YN = 'Y'
       AND SEGMENT2 = 'ALL'
       AND SEGMENT1 IN ( SELECT DISTINCT USER_GR_ID
                         FROM   SCM_ADM_USER_GR_UNIT_AUTH_MPG_M A
                         WHERE  USER_ID = P_USER_ID
                         AND    UNIT_TP_CD = 'D'
                         AND    EDIT_YN = 'Y'
                         AND    USE_YN = 'Y'
                         AND    UNIT_ID = P_DIVISION_ID )
     ;
    -- 2026.10.16 KBJ F-26 40 DM Planner 칸 잠금 (START)
    --   AS-IS DMF0005_GET_SALES_SITE_MODEL_PRODUCTION 622행: EDIT_FLAG3 = FN_GET_DEPT_LIST(사용자, 행 팀) = 'Y' AND 로그인 그룹 = 'DM Planner'.
    --   TO-BE 는 로그인 그룹 선택이 없어 그룹 합집합으로 판정한다: 이 사업부 편집 권한에 DM Planner 가 있고
    --   관리자 그룹(ADMIN · DM ADMIN · SCM PI Admin)이 없으면 잠금 대상. 겸직자 처리는 DM 업무 담당 확인 대상(README).
    SELECT CASE WHEN SUM(CASE WHEN USER_GR_ID = 'DM Planner' THEN 1 ELSE 0 END) > 0
                 AND SUM(CASE WHEN USER_GR_ID IN ('ADMIN', 'DM ADMIN', 'SCM PI Admin') THEN 1 ELSE 0 END) = 0
                THEN 'Y' ELSE 'N' END
      INTO V_DM_PLANNER_LOCK
      FROM SCM_ADM_USER_GR_UNIT_AUTH_MPG_M
     WHERE USER_ID = P_USER_ID
       AND UNIT_TP_CD = 'D'
       AND EDIT_YN = 'Y'
       AND USE_YN = 'Y'
       AND UNIT_ID = P_DIVISION_ID;
    -- 2026.10.16 KBJ F-26 40 DM Planner 칸 잠금 (END)
    -- [PERF-DMF0005 20260722] P1: 멀티선택 필터 GTT 사전적재 (FN_SPLITSTRING 인라인 제거)
    --  값이 있을 때만 적재. 없음/'ALL' 이면 미적재 -> 쿼리 FILTER 가 GTT 접근 자체를 생략(runtime skip)
    DELETE FROM SCM_MGR.GT_GGET_SPLIT_TEAM_ID;
    DELETE FROM SCM_MGR.GT_GGET_SPLIT_CUSTOMER;
    DELETE FROM SCM_MGR.GT_GGET_SPLIT_SCM_SITE_ID;
    DELETE FROM SCM_MGR.GT_GGET_SPLIT_VALID_YN;
    DELETE FROM SCM_MGR.GT_GGET_SPLIT_ITEM_ID;
    DELETE FROM SCM_MGR.GT_GGET_SPLIT_PROJECT_CODE;
    DELETE FROM SCM_MGR.GT_GGET_SPLIT_OWNER;
    IF P_DEPT_ID IS NOT NULL AND P_DEPT_ID <> 'ALL' THEN
        INSERT INTO SCM_MGR.GT_GGET_SPLIT_TEAM_ID (TOK)
        SELECT VALUE FROM TABLE(FN_SPLITSTRING(P_DEPT_ID, ',')) WHERE VALUE IS NOT NULL;
    END IF;
    IF P_END_CUSTOMER IS NOT NULL AND P_END_CUSTOMER <> 'ALL' THEN
        INSERT INTO SCM_MGR.GT_GGET_SPLIT_CUSTOMER (TOK)
        SELECT VALUE FROM TABLE(FN_SPLITSTRING(P_END_CUSTOMER, ',')) WHERE VALUE IS NOT NULL;
    END IF;
    IF P_SCM_SITE_ID IS NOT NULL AND P_SCM_SITE_ID <> 'ALL' THEN
        INSERT INTO SCM_MGR.GT_GGET_SPLIT_SCM_SITE_ID (TOK)
        SELECT VALUE FROM TABLE(FN_SPLITSTRING(P_SCM_SITE_ID, ',')) WHERE VALUE IS NOT NULL;
    END IF;
    IF P_VALID_YN IS NOT NULL AND P_VALID_YN <> 'ALL' THEN
        INSERT INTO SCM_MGR.GT_GGET_SPLIT_VALID_YN (TOK)
        SELECT VALUE FROM TABLE(FN_SPLITSTRING(P_VALID_YN, ',')) WHERE VALUE IS NOT NULL;
    END IF;
    IF NVL(NULLIF(TRIM(P_ITEM_ID), ''), 'ALL') <> 'ALL' THEN
        INSERT INTO SCM_MGR.GT_GGET_SPLIT_ITEM_ID (TOK)
        SELECT TRIM(VALUE) FROM TABLE(FN_SPLITSTRING(P_ITEM_ID, ',')) WHERE TRIM(VALUE) IS NOT NULL;
    END IF;
    IF NVL(NULLIF(TRIM(P_PROJECT_CODE), ''), 'ALL') <> 'ALL' THEN
        INSERT INTO SCM_MGR.GT_GGET_SPLIT_PROJECT_CODE (TOK)
        SELECT TRIM(VALUE) FROM TABLE(FN_SPLITSTRING(P_PROJECT_CODE, ',')) WHERE TRIM(VALUE) IS NOT NULL;
    END IF;
    IF NVL(NULLIF(TRIM(P_OWNER), ''), 'ALL') <> 'ALL' THEN
        INSERT INTO SCM_MGR.GT_GGET_SPLIT_OWNER (TOK)
        SELECT TRIM(VALUE) FROM TABLE(FN_SPLITSTRING(P_OWNER, ',')) WHERE TRIM(VALUE) IS NOT NULL;
    END IF;
    OPEN O_RC1 FOR
    WITH
      ITEM_AGG AS (
          SELECT
                T.DIVISION_ID
              , T.ITEM_ID
              , MAX(T.ITEM_NAME) AS ITEM_NAME
              , MAX(T.ITEM_CLASS_NAME) AS ITEM_CLASS_NAME
              , MAX(T.NICK_NAME) AS NICK_NAME
              , CASE MIN(CASE WHEN T.ITEM_TYPE = 'P' THEN 1
                              WHEN T.ITEM_TYPE = 'H' THEN 2
                              WHEN T.ITEM_TYPE = 'Q' THEN 3
                              ELSE 4 END)
                    WHEN 1 THEN 'P'
                    WHEN 2 THEN 'H'
                    WHEN 3 THEN 'Q'
                    ELSE 'R'
                END AS ITEM_TYPE
              , MAX(T.ENERGE) AS ENERGE_WH
              , MAX(T.CELL_TYPE) AS CELL_TYPE_CD
              , MAX(T.ACTIVE_FLAG) AS MDM_ACTIVE_FLAG -- [PERF-DMF0005 20260722] P6a: ISV.ACTIVE_FLAG 등가
          FROM SCM_MST_ITEM_SN T
          WHERE T.DIVISION_ID = P_DIVISION_ID
          GROUP BY T.DIVISION_ID, T.ITEM_ID
      ),
      CELL_TYPE_LKP AS (
          SELECT SEGMENT1 AS CELL_TYPE_CD
               , SEGMENT2 AS CELL_TYPE_NM
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL
          WHERE LOOKUP_TYPE = 'CELL_TYPE'
            AND VALID_YN = 'Y'
      ),
      CUST_MODEL AS (
          SELECT
                DIVISION_ID
              , SCM_SITE_ID
              , PROJECT_CODE
              , ITEM_ID
              , MAX(CUSTOMER_MODEL) AS CUSTOMER_MODEL
          FROM DM_MST_CUSTOMER_MODEL
          WHERE VALID_YN = 'Y'
          GROUP BY DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, ITEM_ID
      ),
      /* [PERF-DMF0005 20260722] P2: F_ITEM/F_PROJECT/F_OWNER CTE 제거 (GT_GGET_SPLIT_* 사전적재로 대체)
         + OWNER_NAME 은 행별(52,526회) 함수 호출 대신 DISTINCT OWNER(수백건)만 1회씩 호출 */
      OWNER_NM AS (
          SELECT O.OWNER
               , FN_GET_MULTI_OWNER_NAME(O.OWNER, ',', '1') AS OWNER_NAME
               , FN_GET_MULTI_OWNER_NAME(O.OWNER, ',', '2') AS OWNER_NAME_KO    -- 2026.10.09 POJ Owner 한글 이름(AS-IS 조회조건 비교 대상)
          FROM ( SELECT DISTINCT SI0.OWNER
                 FROM SCM_MST_SITE_ITEM SI0
                 WHERE SI0.DIVISION_ID = P_DIVISION_ID
                   AND SI0.OWNER IS NOT NULL ) O
      ),
    /* 2) BASE */
    BASE AS (
        SELECT /*+ NO_PUSH_PRED(ONM) */    -- 2026.10.14 [E20261014-DMF0005SCONM] Owner 이름(OWNER_NM)을 행마다 다시 구하지 않고 Owner 종류마다 한 번(07-22 설계) — 클라우드 QA 행별 반복 대응 · 힌트 사용자 승인
              SI.DIVISION_ID
            , SI.SCM_SITE_ID
            , SI.PROJECT_CODE
            , SI.DEPT_ID AS DEPT_ID
            , DI.DEPT_NAME_KO AS TEAM_NAME
            , CASE WHEN SI.DIVISION_ID = '82' THEN SI.MDL_GR END AS MDL_GR    /* 2026.11.03 82 Model Group 조회 추가(그 외 사업부는 빈 값) */
            , SI.ITEM_ID
            , SI.CUST_GROUP
            , CASE WHEN SI.DIVISION_ID = '40' THEN SI.PROJECT_CODE ELSE ST.END_CUSTOMER END AS END_CUSTOMER
            , SC.SOLDTO_CODE
            , CU.SOLDTO_DESCRIPTION
            , SC.SHIPTO_CODE
            , CU.SHIPTO_DESCRIPTION
            , ST.SOLDTO_CUSTOMER
            , SI.OWNER
            , ONM.OWNER_NAME AS OWNER_NAME -- [PERF-DMF0005 20260722] P3: 행별 함수 -> OWNER_NM 조인
            , ONM.OWNER_NAME_KO    -- 2026.10.09 POJ Owner 한글 이름(조회조건 비교용)
            , SI.SALES_PLAN_ADJUST_YN
            , IA.ITEM_TYPE -- [PERF-DMF0005 20260722] P6b
            , IA.ITEM_CLASS_NAME -- [PERF-DMF0005 20260722] P6b
            , IA.ITEM_NAME -- [PERF-DMF0005 20260722] P6b
            , IA.NICK_NAME -- [PERF-DMF0005 20260722] P6b
            , SI.SALES_COMPANY
            , SI.SALES_PLANT
            , SI.BPMS_EXIST
            , SI.CELL_PER_CAR
            , SI.CELL_PER_MODULE
            , CASE
                  WHEN NVL(SI.CELL_PER_MODULE, 0) = 0 THEN NULL
                  ELSE SI.CELL_PER_CAR / SI.CELL_PER_MODULE
              END AS MODULE_PER_CAR
            , SI.ATTRIBUTE6
            , SI.EDI_LT
            -- , SI.SCP_VMI_LT AS VMI_LT    -- 2026.10.09 POJ 원본
            , NVL(SI.SCP_VMI_LT, 0) AS VMI_LT    -- 2026.10.09 POJ VMI LT 빈 값은 0 으로 표시(AS-IS 와 같음)
            , CASE WHEN SI.DIVISION_ID LIKE '81%' THEN TO_NUMBER(SI.ATTRIBUTE8) ELSE 0 END AS KWH
            --, TO_NUMBER(SI.ATTRIBUTE8) AS KWH
            , SI.PROJECT_INFO
            , PRJ.PROJECT_NAME
            , PRJ.PROJECT_STATUS
            , PRJ.PROJECT_OWNER
            , SI.PRJ_OWNR_ID
            , SI.ATTRIBUTE5
            , NVL(SI.VALID_YN, 'Y') AS VALID_YN
            , SI.LAST_UPDATE_DATE
            , SI.LAST_UPDATED_BY
            , IA.MDM_ACTIVE_FLAG AS MDM_ACTIVE -- [PERF-DMF0005 20260722] P6b
            , IA.ENERGE_WH
            , NVL(IA.CELL_TYPE_CD, SI.ATTRIBUTE10) AS CELL_TYPE_CD
            , CT.CELL_TYPE_NM AS CELL_TYPE
            , SI.ATTRIBUTE1 -- 2026.9.17 Sold-To Cust.(Report) 추가
            , SI.ATTRIBUTE2        -- 2026.10.08 POJ 40 End Cust.(Report) 추가
            , SI.CUST_GROUP_DTL    -- 2026.10.08 POJ 40 Cust Group Detail 추가
            , SI.APPLICATION       -- 2026.10.08 POJ 40 Application 추가
            , SI.ROUTE             -- 2026.10.08 POJ 40 Channel 추가
            , SI.ATTRIBUTE9
            , SI.REPORT_GROUP6    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 조회 추가(AS-IS 와 같음) */
            -- , SI.ATTRIBUTE4    -- 2026.10.09 POJ 원본
            , CASE WHEN SI.DIVISION_ID = '40' THEN (SELECT CO.COUNTRY_NAME FROM SCM_MST_COUNTRY CO WHERE CO.COUNTRY = ST.COUNTRY) ELSE SI.ATTRIBUTE4 END AS ATTRIBUTE4    -- 2026.10.09 POJ 40 Destination 은 사이트 국가명(AS-IS 와 같음)
            , SI.CELL_S_OP_REPORT
            , CM.CUSTOMER_MODEL
            , SI.PARTIAL_PLAN_YN    -- 2026.10.14 [E20261014-DMF0005PARTIALGET] Partial Plan YN 조회 추가(AS-IS 와 같이 원장 값 그대로)
        FROM SCM_MST_SITE_ITEM SI
        JOIN SCM_MST_SITE ST
          ON ST.DIVISION_ID = SI.DIVISION_ID
         AND ST.SCM_SITE_ID = SI.SCM_SITE_ID
         AND ST.SITE_TYPE = 'SALES'
        LEFT JOIN SCM_MST_SITE_CUSTOMER SC
          ON SC.DIVISION_ID = SI.DIVISION_ID
         --AND SC.SCM_SITE_ID = SI.SCM_SITE_ID
         AND UPPER(SC.SCM_SITE_ID) = UPPER(SI.SCM_SITE_ID)    -- 2026.10.08 POJ 사이트 코드 대소문자 무시 연결
         AND SC.REP_YN = 'Y'
--       AND SC.VALID_YN = 'Y'    --[GAP078 2026-10-16] AS-IS: representative Sold-To/Ship-To regardless of VALID_YN (40/81/82 same)
--       AND (P_DIVISION_ID = '82' OR NVL(SC.VALID_YN, 'Y') = 'Y')    -- 2026.10.14 [E20261014-DMF0005SCONM] 원본 — 바로 위 SC.VALID_YN = 'Y' 로 항상 참. 바인드가 섞인 이 조건이 조인을 행별 실행(VW_DCL)으로 바꿔 제거(결과 동일)
        /* [PERF-DMF0005 20260722] P6c: DM_MST_ITEM_SINGLE_V 조인 제거 — ITEM_AGG(IA) 등가 대체 */
        LEFT JOIN SCM_MST_CUSTOMER CU
          ON CU.DIVISION_ID = SC.DIVISION_ID
         AND CU.SOLDTO_CODE = SC.SOLDTO_CODE
         AND CU.SHIPTO_CODE = SC.SHIPTO_CODE
        LEFT JOIN SCM_MST_PROJECT PRJ
          ON PRJ.DIVISION_ID = SI.DIVISION_ID
         --AND PRJ.PROJECT_CODE = SI.PROJECT_CODE
         AND UPPER(PRJ.PROJECT_CODE) = UPPER(SI.PROJECT_CODE)    -- 2026.10.08 POJ 프로젝트 코드 대소문자 무시 연결
        LEFT JOIN SCM_MST_SSO_DEPT_INFO DI
          ON DI.DEPT_ID = SI.DEPT_ID
        LEFT JOIN ITEM_AGG IA
               ON IA.DIVISION_ID = SI.DIVISION_ID
              --AND IA.ITEM_ID = SI.ITEM_ID
              AND UPPER(RTRIM(IA.ITEM_ID, ' ' || UNISTR('\3000'))) = UPPER(RTRIM(SI.ITEM_ID, ' ' || UNISTR('\3000')))    -- 2026.10.08 POJ 모델 대소문자 · 끝 공백 무시 연결
        LEFT JOIN CELL_TYPE_LKP CT                                      -- 추가
               ON CT.CELL_TYPE_CD = NVL(IA.CELL_TYPE_CD, SI.ATTRIBUTE10)
        LEFT JOIN CUST_MODEL CM
          ON CM.DIVISION_ID = SI.DIVISION_ID
         AND CM.SCM_SITE_ID = SI.SCM_SITE_ID
         AND CM.PROJECT_CODE = SI.PROJECT_CODE
         AND CM.ITEM_ID = SI.ITEM_ID
        LEFT JOIN OWNER_NM ONM -- [PERF-DMF0005 20260722] P4
          ON ONM.OWNER = SI.OWNER
        WHERE SI.DIVISION_ID = P_DIVISION_ID
        /*
           , SCM_MST_SITE ST
           , SCM_MST_SITE_CUSTOMER SC
           , DM_MST_ITEM_SINGLE_V ISV
           , SCM_MST_PROJECT PRJ
           , SCM_MST_SSO_DEPT_INFO DI
           , ITEM_AGG IA
           , CELL_TYPE_LKP CT
           , CUST_MODEL CM
        WHERE SI.DIVISION_ID = P_DIVISION_ID
          AND ST.DIVISION_ID = SI.DIVISION_ID
          AND ST.SCM_SITE_ID = SI.SCM_SITE_ID
          AND ST.SITE_TYPE = 'SALES'
          AND SC.DIVISION_ID(+) = SI.DIVISION_ID
          AND SC.SCM_SITE_ID(+) = SI.SCM_SITE_ID
          AND SC.REP_YN(+) = 'Y'
          AND SC.VALID_YN(+) = 'Y'
          AND ISV.DIVISION_ID(+) = SI.DIVISION_ID
          AND ISV.ITEM_ID(+) = SI.ITEM_ID
          AND PRJ.DIVISION_ID(+) = SI.DIVISION_ID
          AND PRJ.PROJECT_CODE(+) = SI.PROJECT_CODE
          AND DI.DEPT_ID(+) = SI.DEPT_ID
          AND IA.DIVISION_ID(+) = SI.DIVISION_ID
          AND IA.ITEM_ID(+) = SI.ITEM_ID
          AND CT.CELL_TYPE_CD(+) = NVL(IA.CELL_TYPE_CD, SI.ATTRIBUTE10)
          AND CM.DIVISION_ID(+) = SI.DIVISION_ID
          AND CM.SCM_SITE_ID(+) = SI.SCM_SITE_ID
          AND CM.PROJECT_CODE(+) = SI.PROJECT_CODE
          AND CM.ITEM_ID(+) = SI.ITEM_ID*/
    ),
    /* 3) COMMON FILTERED */
    BF AS (
        SELECT B.*
             , CASE WHEN (NVL(D.DEPT_FLAG, 'N') = 'Y' OR V_GROUP_ID = 'ADMIN')
                    THEN 'Y' ELSE 'N' END AS EDIT_FLAG
             -- 2026.10.16 KBJ F-26 둘째 편집 표시: 40 · 행 팀이 사용자 부서(PM_TEAM_MAPPING 포함)와 맞고 DM Planner 잠금 대상이면 'Y'
             , CASE WHEN P_DIVISION_ID = '40' AND NVL(D.DEPT_FLAG, 'N') = 'Y' AND V_DM_PLANNER_LOCK = 'Y'
                    THEN 'Y' ELSE 'N' END AS EDIT_FLAG3
        FROM BASE B         LEFT OUTER JOIN
             (
                SELECT MA.DEPT_ID, CASE WHEN COUNT(*) = 0 THEN 'N' ELSE 'Y' END DEPT_FLAG
                  FROM (
                        /* 매핑 데이터가 있는 경우 */
                        SELECT LOOK.SEGMENT3 DEPT_ID
                          FROM SCM_ADM_USER_M                USR
                             , SCM_ADM_LOOKUP_MASTER_DETAIL  LOOK
                         WHERE USR.DEPT_ID = LOOK.SEGMENT1
                           AND LOOK.LOOKUP_TYPE = 'PM_TEAM_MAPPING'
                           AND LOOK.VALID_YN = 'Y'
                           AND UPPER(USR.USER_ID) = UPPER(P_USER_ID)
                        UNION ALL
                        /* 매핑이 없는 경우 자기 부서 */
                        SELECT DEPT_ID
                          FROM SCM_ADM_USER_M
                         WHERE UPPER(USER_ID) = UPPER(P_USER_ID)
                       ) MA
                 GROUP BY MA.DEPT_ID
             ) D          ON B.DEPT_ID = D.DEPT_ID
        /* [PERF-DMF0005 20260722] P5: 인라인 FN_SPLITSTRING -> GT_GGET_SPLIT_* 사전적재 EXISTS.
           없음(NULL)/'ALL' 이면 OR 단락으로 GTT 미접근 (PKG_DMF0003 선례 동일 패턴) */
        WHERE (P_DEPT_ID IS NULL OR P_DEPT_ID = 'ALL'
               OR EXISTS (SELECT 1 FROM SCM_MGR.GT_GGET_SPLIT_TEAM_ID X WHERE B.DEPT_ID = X.TOK))
          AND (P_END_CUSTOMER IS NULL OR P_END_CUSTOMER = 'ALL'
               OR EXISTS (SELECT 1 FROM SCM_MGR.GT_GGET_SPLIT_CUSTOMER X WHERE B.END_CUSTOMER = X.TOK))
          AND (P_SCM_SITE_ID IS NULL OR P_SCM_SITE_ID = 'ALL'
               OR EXISTS (SELECT 1 FROM SCM_MGR.GT_GGET_SPLIT_SCM_SITE_ID X WHERE B.SCM_SITE_ID = X.TOK))
          AND (P_VALID_YN IS NULL OR P_VALID_YN = 'ALL'
               OR EXISTS (SELECT 1 FROM SCM_MGR.GT_GGET_SPLIT_VALID_YN X WHERE B.VALID_YN = X.TOK))
          AND (
                NVL(NULLIF(TRIM(P_ITEM_ID), ''), 'ALL') = 'ALL'
                OR EXISTS (
                      SELECT 1
                      FROM SCM_MGR.GT_GGET_SPLIT_ITEM_ID X
                      WHERE NVL(UPPER(B.ITEM_ID), '')   LIKE '%' || UPPER(X.TOK) || '%'
                         OR NVL(UPPER(B.NICK_NAME), '') LIKE '%' || UPPER(X.TOK) || '%'
                ) --260820 조회조건 Upper 처리
          )
          AND (
                NVL(NULLIF(TRIM(P_PROJECT_CODE), ''), 'ALL') = 'ALL'
                OR EXISTS (
                      SELECT 1
                      FROM SCM_MGR.GT_GGET_SPLIT_PROJECT_CODE X
                      WHERE NVL(UPPER(B.PROJECT_CODE), '') LIKE '%' || UPPER(X.TOK) || '%'
                         OR NVL(UPPER(B.PROJECT_NAME), '') LIKE '%' || UPPER(X.TOK) || '%'
                ) --260820 조회조건 Upper 처리
          )
          AND (
                NVL(NULLIF(TRIM(P_OWNER), ''), 'ALL') = 'ALL'
                OR EXISTS (
                      SELECT 1
                      FROM SCM_MGR.GT_GGET_SPLIT_OWNER X
                      WHERE NVL(UPPER(B.OWNER), '')      LIKE '%' || UPPER(X.TOK) || '%'
                         OR NVL(UPPER(B.OWNER_NAME), '') LIKE '%' || UPPER(X.TOK) || '%'
                         OR NVL(UPPER(B.OWNER_NAME_KO), '') LIKE '%' || UPPER(X.TOK) || '%'    -- 2026.10.09 POJ Owner 한글 이름 비교(AS-IS 와 같음)
                ) --260820 조회조건 Upper 처리
          )
    ),
    /* 4) 81% 분기: ITEM_TYPE IN ('H','P') OR CNT=0 데이터만 결과 리스트에 포함 */
    SITE_CNT AS (
--        SELECT DIVISION_ID
--             , SCM_SITE_ID
--             , PROJECT_CODE
--             , SUM(CASE WHEN ITEM_TYPE IN ('H', 'P') THEN 1 ELSE 0 END) AS CNT
--        FROM BF
--        GROUP BY DIVISION_ID, SCM_SITE_ID, PROJECT_CODE
        SELECT   SI9.DIVISION_ID
               , SI9.SCM_SITE_ID
               , SI9.PROJECT_CODE
               , NVL(SI9.DEPT_ID, '/') AS DEPT_ID    -- 2026.10.09 POJ 빈 팀 ID 행 묶음(결과 연결 키와 같게)
               , SUM(CASE WHEN IA9.ITEM_TYPE IN ('H', 'P') THEN 1 ELSE 0 END) AS CNT
          FROM   SCM_MST_SITE_ITEM SI9
               , ITEM_AGG          IA9
         WHERE   SI9.DIVISION_ID = P_DIVISION_ID
           AND   IA9.DIVISION_ID (+) = SI9.DIVISION_ID
           --AND   IA9.ITEM_ID (+) = SI9.ITEM_ID
           AND   UPPER(RTRIM(IA9.ITEM_ID (+), ' ' || UNISTR('\3000'))) = UPPER(RTRIM(SI9.ITEM_ID, ' ' || UNISTR('\3000')))    -- 2026.10.08 POJ 모델 대소문자 · 끝 공백 무시 연결
         GROUP BY SI9.DIVISION_ID , SI9.SCM_SITE_ID , SI9.PROJECT_CODE , NVL(SI9.DEPT_ID, '/')    -- 2026.10.09 POJ 빈 팀 ID 행 묶음
    )
    /* 5) BRANCH PROJECTION */
   SELECT
          BF.DIVISION_ID
        , BF.SCM_SITE_ID
        , BF.PROJECT_CODE
        , BF.DEPT_ID
        , BF.TEAM_NAME
        , BF.MDL_GR    /* 2026.11.03 82 Model Group(Model 왼쪽) */
        , BF.ITEM_ID
        , BF.CUST_GROUP
        , BF.END_CUSTOMER
        , BF.SOLDTO_CODE
        , BF.SOLDTO_DESCRIPTION
        , BF.SHIPTO_CODE
        , BF.SHIPTO_DESCRIPTION
        , BF.SOLDTO_CUSTOMER
        , BF.OWNER
        , BF.OWNER_NAME
        , BF.SALES_PLAN_ADJUST_YN
        , BF.ITEM_TYPE
        , BF.ITEM_CLASS_NAME
        , BF.ITEM_NAME
        , BF.NICK_NAME
        , BF.SALES_COMPANY
        , BF.SALES_PLANT
        , BF.BPMS_EXIST
        , BF.CELL_PER_CAR
        , BF.CELL_PER_MODULE
        , BF.EDI_LT
        , BF.VMI_LT
        , BF.PROJECT_INFO
        , BF.PROJECT_NAME
        , BF.PROJECT_STATUS
        , BF.PROJECT_OWNER
        , BF.PRJ_OWNR_ID
        , BF.VALID_YN
        , BF.LAST_UPDATE_DATE
        , BF.LAST_UPDATED_BY
        , BF.MDM_ACTIVE
        , BF.ATTRIBUTE5
        , BF.ENERGE_WH
        , BF.CELL_TYPE
        , BF.ATTRIBUTE1 --2026.9.17 Sold-To Cust.(Report) 추가
        , BF.ATTRIBUTE2        -- 2026.10.08 POJ 40 End Cust.(Report) 추가
        , BF.CUST_GROUP_DTL    -- 2026.10.08 POJ 40 Cust Group Detail 추가
        , BF.APPLICATION       -- 2026.10.08 POJ 40 Application 추가
        , BF.ROUTE             -- 2026.10.08 POJ 40 Channel 추가
        , BF.ATTRIBUTE9
        , BF.REPORT_GROUP6    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 조회 추가(AS-IS 와 같음) */
        , BF.ATTRIBUTE4
        , BF.MODULE_PER_CAR
        , BF.ATTRIBUTE6
        , BF.KWH
        , BF.CUSTOMER_MODEL
        , BF.CELL_S_OP_REPORT
        , BF.EDIT_FLAG
        , BF.EDIT_FLAG3    -- 2026.10.16 KBJ F-26 40 DM Planner 칸 잠금 표시(화면이 9칸 편집 차단)
        , BF.PARTIAL_PLAN_YN    -- 2026.10.14 [E20261014-DMF0005PARTIALGET] Partial Plan YN 조회 추가
    FROM (
        SELECT /*+ NO_PUSH_PRED(SC) */    -- 2026.10.14 [E20261014-DMF0005NOPUSH] SITE_CNT 를 행마다 다시 실행하지 않고 한 번 계산해 붙인다(클라우드 QA 조회 미종료 대응 · 힌트 사용자 승인)
              B.*
            , NVL(SC.CNT, 0) AS SC_CNT
        FROM BF B
           , SITE_CNT SC
        WHERE SC.DIVISION_ID(+) = B.DIVISION_ID
          AND SC.SCM_SITE_ID(+) = B.SCM_SITE_ID
          AND SC.PROJECT_CODE(+) = B.PROJECT_CODE
          AND SC.DEPT_ID(+) = NVL(B.DEPT_ID, '/')    -- 2026.10.09 POJ 빈 팀 ID 행도 H · P 건수와 연결
    ) BF
    WHERE (
              P_DIVISION_ID IN ('40', '82')
           OR (
                  P_DIVISION_ID LIKE '81%'
              AND (BF.ITEM_TYPE IN ('H', 'P') OR BF.SC_CNT = 0)
              )
          )
      -- 2026.11.12 POJ 40 조회조건 End Customer(Report) Null 복원 — 체크 시 End Cust.(Report) 사용 중 목록에 없는 행만(AS-IS 와 같음) (START)
      AND (
              NVL(P_DIVISION_ID, '/') <> '40'
           OR NVL(P_END_CUST_REPORT_YN, 'N') <> 'Y'
           OR NOT EXISTS ( SELECT 1
                             FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                            WHERE SEGMENT1 = BF.ATTRIBUTE2
                              AND LOOKUP_TYPE = 'END_CUST_REPORT'
                              AND VALID_YN = 'Y' )
          )
      -- 2026.11.12 POJ 40 조회조건 End Customer(Report) Null 복원 (END)
			--[E20240826-000165]_SSPM 체크박스 추가 검토 요청의 건 START
      -- 2026.11.12 POJ 40 조회조건 Project Null 복원 — 체크 시 Project Info 가 빈 행만(AS-IS 와 같음) (START)
      AND (
              NVL(P_DIVISION_ID, '/') <> '40'
           OR NVL(P_PROJECT_INFO_YN, 'N') <> 'Y'
           OR BF.PROJECT_INFO IS NULL
          )
      -- 2026.11.12 POJ 40 조회조건 Project Null 복원 (END)
			--[E20240826-000165]_SSPM 체크박스 추가 검토 요청의 건 END
    ORDER BY
          BF.DIVISION_ID
        , BF.TEAM_NAME
        , BF.END_CUSTOMER
        , BF.SOLDTO_CODE
        , BF.SHIPTO_CODE
        , BF.SOLDTO_CUSTOMER
        , BF.SCM_SITE_ID
        , BF.PROJECT_CODE
        , BF.ITEM_ID
    ;
    V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
    OPEN O_RESULT_CURSOR FOR
         SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        RAISE_APPLICATION_ERROR(-20001,
        '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
        ' / SQLERRM=' || SQLERRM ||
        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
        ' / PARAMS=' || '-' );
END P_DMF0005_01_GET_SALES_SITE_MODEL_PRODUCTION;