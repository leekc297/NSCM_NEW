PROCEDURE P_DMF0005_01_SAVE_SALES_SITE_MODEL_PRODUCTION (
      P_DATA            IN CLOB
    , P_USER_ID         IN VARCHAR2
    , O_RESULT_CURSOR   OUT SYS_REFCURSOR
)
AS
-- 2026.10.08 POJ 81 EDI Leadtime 재배치 · 같은 모델 VMI LT 맞춤 · 대소문자 · 끝 공백 무시 비교 · 40 Report 4칸 저장(AS-IS 와 같은 처리)
-- 2026.10.09 POJ Partial Plan 보존 · 비운 칸 저장 · 40 행 추가 ATTRIBUTE8 제외 · 저장 오류 다국어 · 81 ERP 인터페이스 전송 · 신규 등록 칸 · 변경 이력(AS-IS 와 같은 처리)
    EX_BIZ_EX       EXCEPTION;
    V_ERR_MSG       VARCHAR2(4000);
    V_ROW_CNT       NUMBER := 0;
    V_CNT           NUMBER := 0;
    V_DUP_ITEM_ID   VARCHAR2(50);
    V_DEPT_ID       VARCHAR2(50);
    V_DEPT_ID_MAX   VARCHAR2(50);
    V_KEY_PROJECT   SCM_MST_SITE_ITEM.PROJECT_CODE%TYPE;            -- 2026.10.08 POJ 기존 행 철자(대소문자 · 끝 공백 무시로 찾은 4키)
    V_KEY_SITE      SCM_MST_SITE_ITEM.SCM_SITE_ID%TYPE;             -- 2026.10.08 POJ 기존 행 철자
    V_KEY_ITEM      SCM_MST_SITE_ITEM.ITEM_ID%TYPE;                 -- 2026.10.08 POJ 기존 행 철자
    V_W0_MONDAY     VARCHAR2(8);                                    -- 2026.10.08 POJ EDI 재배치 기준 당주 월요일
    V_EDI_LT        NUMBER;                                         -- 2026.10.08 POJ EDI 재배치 Leadtime
    V_IDX           PLS_INTEGER;                                    -- 2026.10.08 POJ EDI 재배치 대상 키 순번
    TYPE T_EDI_KEY_REC IS RECORD (                                  -- 2026.10.08 POJ EDI 재배치 대상 키
          DIVISION_ID   SCM_MST_SITE_ITEM.DIVISION_ID%TYPE
        , PROJECT_CODE  SCM_MST_SITE_ITEM.PROJECT_CODE%TYPE
        , SCM_SITE_ID   SCM_MST_SITE_ITEM.SCM_SITE_ID%TYPE
        , ITEM_ID       SCM_MST_SITE_ITEM.ITEM_ID%TYPE
        , EDI_LT        NUMBER );
    TYPE T_EDI_KEY_TAB IS TABLE OF T_EDI_KEY_REC INDEX BY PLS_INTEGER;          -- 2026.10.08 POJ
    -- 2026.11.04 POJ 원장 칸 추가에 깨지지 않게 적재하는 칸만 선언(%ROWTYPE 제거) (START)
    -- TYPE T_EDI_FCST_TAB IS TABLE OF DM_PLN_MKT_FCST%ROWTYPE INDEX BY PLS_INTEGER; -- 2026.10.08 POJ
    TYPE T_EDI_FCST_REC IS RECORD (
          DIVISION_ID        DM_PLN_MKT_FCST.DIVISION_ID%TYPE
        , PROJECT_CODE       DM_PLN_MKT_FCST.PROJECT_CODE%TYPE
        , SCM_SITE_ID        DM_PLN_MKT_FCST.SCM_SITE_ID%TYPE
        , ITEM_ID            DM_PLN_MKT_FCST.ITEM_ID%TYPE
        , DOM_EXP            DM_PLN_MKT_FCST.DOM_EXP%TYPE
        , FCST_TYPE          DM_PLN_MKT_FCST.FCST_TYPE%TYPE
        , INCOTERMS          DM_PLN_MKT_FCST.INCOTERMS%TYPE
        , MEASURE            DM_PLN_MKT_FCST.MEASURE%TYPE
        , PLANT_SITE_ID      DM_PLN_MKT_FCST.PLANT_SITE_ID%TYPE
        , YYYYMMDD           DM_PLN_MKT_FCST.YYYYMMDD%TYPE
        , QTY                DM_PLN_MKT_FCST.QTY%TYPE
        , CREATED_BY         DM_PLN_MKT_FCST.CREATED_BY%TYPE
        , CREATION_DATE      DM_PLN_MKT_FCST.CREATION_DATE%TYPE
        , LAST_UPDATED_BY    DM_PLN_MKT_FCST.LAST_UPDATED_BY%TYPE
        , LAST_UPDATE_DATE   DM_PLN_MKT_FCST.LAST_UPDATE_DATE%TYPE
        , ATTRIBUTE1         DM_PLN_MKT_FCST.ATTRIBUTE1%TYPE
        , ATTRIBUTE2         DM_PLN_MKT_FCST.ATTRIBUTE2%TYPE
        , ATTRIBUTE3         DM_PLN_MKT_FCST.ATTRIBUTE3%TYPE
        , ATTRIBUTE4         DM_PLN_MKT_FCST.ATTRIBUTE4%TYPE
        , ATTRIBUTE5         DM_PLN_MKT_FCST.ATTRIBUTE5%TYPE
        , ATTRIBUTE6         DM_PLN_MKT_FCST.ATTRIBUTE6%TYPE
        , ATTRIBUTE7         DM_PLN_MKT_FCST.ATTRIBUTE7%TYPE
        , ATTRIBUTE8         DM_PLN_MKT_FCST.ATTRIBUTE8%TYPE
        , ATTRIBUTE9         DM_PLN_MKT_FCST.ATTRIBUTE9%TYPE
        , ATTRIBUTE10        DM_PLN_MKT_FCST.ATTRIBUTE10%TYPE
        , ATTRIBUTE11        DM_PLN_MKT_FCST.ATTRIBUTE11%TYPE );
    TYPE T_EDI_FCST_TAB IS TABLE OF T_EDI_FCST_REC INDEX BY PLS_INTEGER;
    -- 2026.11.04 POJ 원장 칸 추가에 깨지지 않게 적재하는 칸만 선언(%ROWTYPE 제거) (END)
    V_EDI_KEY       T_EDI_KEY_TAB;                                  -- 2026.10.08 POJ
    V_EDI_ROW       T_EDI_FCST_TAB;                                 -- 2026.10.08 POJ 원래 행(이력용)
    V_EDI_GRP       T_EDI_FCST_TAB;                                 -- 2026.10.08 POJ 옮길 일자 기준 합산 행
    V_LANG_CD       SCM_ADM_USER_M.LANG_CD%TYPE;                    -- 2026.10.09 POJ 저장 오류 문구 언어
    V_XIF_CURSOR    SYS_REFCURSOR;                                  -- 2026.10.09 POJ ERP 인터페이스 호출 결과(사용 안 함)
    V_CURRENCY      SCM_MST_SITE_ITEM.CURRENCY%TYPE;                -- 2026.10.09 POJ 81 · 82 신규 Currency(프로젝트 통화)
    V_CHG_BEFORE    VARCHAR2(4000);                                 -- 2026.10.09 POJ 저장 전 Inventory Days 문자열(이력 변경 표시)
    PROCEDURE RAISE_INVALID(P_MSG IN VARCHAR2) IS
    BEGIN
        V_ERR_MSG := P_MSG;
        RAISE EX_BIZ_EX;
    END;
BEGIN
    --  클라우드 세션 기본값 0 에서는 통계 없는 대상(JSON_TABLE · FN_SPLITSTRING)이
    --  파국계획을 타 저장이 분 단위로 늘어난다(사내 12초 대 클라우드 16분+ 실증).
    --  Oracle 기본값 2 복원. 암묵적 커밋이 없어 롤백에 영향 없다.
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';
    -- 2026.10.09 POJ 저장 오류 문구 언어 · 인터페이스 임시 테이블 준비 (START)
    SELECT NVL(MAX(LANG_CD), 'KO')
      INTO V_LANG_CD
      FROM SCM_ADM_USER_M
     WHERE UPPER(USER_ID) = UPPER(P_USER_ID);
    DELETE FROM GT_DXES_XIF_ERP_SITE_ITEM;    /* 세션 유지 임시 테이블 — 이전 저장 잔여 행 제거(DELETE : 확정 없음) */
    -- 2026.10.09 POJ 저장 오류 문구 언어 · 인터페이스 임시 테이블 준비 (END)
    FOR R IN (
        SELECT
              TRIM(J.CRUD_TYPE) AS CRUD_TYPE
            , TRIM(J.DIVISION_ID) AS DIVISION_ID
            , TRIM(J.PROJECT_CODE) AS PROJECT_CODE
            , TRIM(J.SCM_SITE_ID) AS SCM_SITE_ID
            , REGEXP_REPLACE(TRIM(J.ITEM_ID), '[[:space:]]+', '') AS ITEM_ID
            , NVL(TRIM(J.SALES_PLAN_ADJUST_YN), 'N') AS SALES_PLAN_ADJUST_YN
            , NVL(TRIM(J.BPMS_EXIST), 'N') AS BPMS_EXIST
            , NVL(TRIM(J.VALID_YN), 'Y') AS VALID_YN
            , TRIM(J.DEPT_ID) AS DEPT_ID
            , TRIM(J.TEAM_NAME) AS TEAM_NAME
            , TRIM(J.CUST_GROUP) AS CUST_GROUP
            , REGEXP_REPLACE(
                  REGEXP_REPLACE(NVL(TRIM(J.OWNER), ''), ',+', ','),
                  '(^,|,$)',
                  ''
              ) AS OWNER
            , P_USER_ID AS USER_ID
            , J.EDI_LT AS EDI_LT
            , CASE
                  WHEN REGEXP_LIKE(NVL(TRIM(J.VMI_LT), '0'), '^-?\d+(\.\d+)?$') THEN TO_NUMBER(TRIM(J.VMI_LT))
                  ELSE 0
              END AS VMI_LT_NUM
            , TRIM(J.SALES_COMPANY) AS SALES_COMPANY
            , TRIM(J.SALES_PLANT) AS SALES_PLANT
            -- , NVL(NULLIF(TRIM(J.PARTIAL_PLAN_YN), ''), 'N') AS PARTIAL_PLAN_YN    -- 2026.10.09 POJ 원본
            , TRIM(J.PARTIAL_PLAN_YN) AS PARTIAL_PLAN_YN    -- 2026.10.09 POJ Partial Plan 키가 없으면 빈 값 — 수정 때 기존 값 유지(AS-IS 와 같음)
            , TRIM(J.ENERGE_WH) AS ENERGE_WH
            --, TO_CHAR(TRIM(J.KWH), 'TM9', 'NLS_NUMERIC_CHARACTERS=.,') AS KWH -- number    -- 2026.10.27 POJ 원본
            , RTRIM(TO_CHAR(J.KWH, 'FM99999999990.999999999'), '.') AS KWH    -- 2026.10.27 POJ KWH 1 미만 값의 선행 0 보존(TM9 는 0.5 를 .5 로 만든다)
            , TRIM(J.ATTRIBUTE1) AS ATTRIBUTE1 --2026.9.17 Sold-To Cust.(Report) 추가
            , TRIM(J.ATTRIBUTE2) AS ATTRIBUTE2    -- 2026.10.08 POJ 40 End Cust.(Report) 추가
            , TRIM(J.CUST_GROUP_DTL) AS CUST_GROUP_DTL    -- 2026.10.08 POJ 40 Cust Group Detail 추가
            , TRIM(J.APPLICATION) AS APPLICATION    -- 2026.10.08 POJ 40 Application 추가
            , TRIM(J.ROUTE) AS ROUTE    -- 2026.10.08 POJ 40 Channel 추가
            , TRIM(J.ATTRIBUTE6) AS ATTRIBUTE6
            , TRIM(J.ATTRIBUTE9) AS ATTRIBUTE9
            , TRIM(J.REPORT_GROUP6) AS REPORT_GROUP6    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
            , TRIM(J.PROJECT_INFO) AS PROJECT_INFO
            , J.CELL_PER_CAR AS CELL_PER_CAR
            , J.CELL_PER_MODULE AS CELL_PER_MODULE
            , TRIM(J.PRJ_OWNR_ID) AS PRJ_OWNR_ID
            -- 2026.10.09 POJ 화면이 보낸 칸인지(키 존재) (START)
            , J.ATTRIBUTE1_EX
            , J.ATTRIBUTE2_EX
            , J.CUST_GROUP_DTL_EX
            , J.APPLICATION_EX
            , J.ROUTE_EX
            , J.PROJECT_INFO_EX
            , J.ATTRIBUTE6_EX
            , J.REPORT_GROUP6_EX    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
            , J.EDI_LT_EX
            , J.CELL_PER_CAR_EX
            , J.CELL_PER_MODULE_EX
            -- 2026.10.09 POJ 화면이 보낸 칸인지(키 존재) (END)
        FROM JSON_TABLE(
            P_DATA,
            '$[*]'
            COLUMNS (
                  CRUD_TYPE             VARCHAR2(1)    PATH '$.CRUD_TYPE'
                , DIVISION_ID           VARCHAR2(30)   PATH '$.DIVISION_ID'
                , PROJECT_CODE          VARCHAR2(50)   PATH '$.PROJECT_CODE'
                , SCM_SITE_ID           VARCHAR2(30)   PATH '$.SCM_SITE_ID'
                , ITEM_ID               VARCHAR2(50)   PATH '$.ITEM_ID'
                , SALES_PLAN_ADJUST_YN  VARCHAR2(1)    PATH '$.SALES_PLAN_ADJUST_YN'
                , BPMS_EXIST            VARCHAR2(1)    PATH '$.BPMS_EXIST'
                , VALID_YN              VARCHAR2(1)    PATH '$.VALID_YN'
                , DEPT_ID               VARCHAR2(100)  PATH '$.DEPT_ID'
                , TEAM_NAME             VARCHAR2(600)  PATH '$.TEAM_NAME'   NULL ON EMPTY
                , CUST_GROUP            VARCHAR2(100)  PATH '$.CUST_GROUP'
                , OWNER                 VARCHAR2(1000) PATH '$.OWNER'
                , EDI_LT                NUMBER         PATH '$.EDI_LT'
                , VMI_LT                VARCHAR2(300)  PATH '$.VMI_LT'
                , SALES_COMPANY         VARCHAR2(300)  PATH '$.SALES_COMPANY'
                , SALES_PLANT           VARCHAR2(300)  PATH '$.SALES_PLANT'
                , PARTIAL_PLAN_YN       VARCHAR2(1)    PATH '$.PARTIAL_PLAN_YN'
                , ENERGE_WH             VARCHAR2(300)  PATH '$.ENERGE_WH'   NULL ON EMPTY
                , KWH                   NUMBER         PATH '$.KWH'         NULL ON EMPTY
                , ATTRIBUTE1            VARCHAR2(300)  PATH '$.ATTRIBUTE1'  NULL ON EMPTY --2026.9.17 Sold-To Cust.(Report) 추가
                , ATTRIBUTE2            VARCHAR2(600)  PATH '$.ATTRIBUTE2'  NULL ON EMPTY    -- 2026.10.08 POJ 40 End Cust.(Report) 추가
                , CUST_GROUP_DTL        VARCHAR2(400)  PATH '$.CUST_GROUP_DTL'  NULL ON EMPTY    -- 2026.10.08 POJ 40 Cust Group Detail 추가
                , APPLICATION           VARCHAR2(400)  PATH '$.APPLICATION'  NULL ON EMPTY    -- 2026.10.08 POJ 40 Application 추가
                , ROUTE                 VARCHAR2(160)  PATH '$.ROUTE'  NULL ON EMPTY    -- 2026.10.08 POJ 40 Channel 추가
                , ATTRIBUTE6            VARCHAR2(300)  PATH '$.ATTRIBUTE6'  NULL ON EMPTY
                , ATTRIBUTE9            VARCHAR2(300)  PATH '$.ATTRIBUTE9'  NULL ON EMPTY
                , REPORT_GROUP6         VARCHAR2(300)  PATH '$.REPORT_GROUP6'  NULL ON EMPTY    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
                , PROJECT_INFO          VARCHAR2(300)  PATH '$.PROJECT_INFO' NULL ON EMPTY
                , CELL_PER_CAR          NUMBER         PATH '$.CELL_PER_CAR' NULL ON EMPTY
                , CELL_PER_MODULE       NUMBER         PATH '$.CELL_PER_MODULE' NULL ON EMPTY
                , PRJ_OWNR_ID           VARCHAR2(200)  PATH '$.PRJ_OWNR_ID' NULL ON EMPTY
                -- 2026.10.09 POJ 화면이 보낸 칸인지(키 존재) — 수정 저장에서 비운 칸 구분 (START)
                , ATTRIBUTE1_EX         VARCHAR2(5)    EXISTS PATH '$.ATTRIBUTE1'
                , ATTRIBUTE2_EX         VARCHAR2(5)    EXISTS PATH '$.ATTRIBUTE2'
                , CUST_GROUP_DTL_EX     VARCHAR2(5)    EXISTS PATH '$.CUST_GROUP_DTL'
                , APPLICATION_EX        VARCHAR2(5)    EXISTS PATH '$.APPLICATION'
                , ROUTE_EX              VARCHAR2(5)    EXISTS PATH '$.ROUTE'
                , PROJECT_INFO_EX       VARCHAR2(5)    EXISTS PATH '$.PROJECT_INFO'
                , ATTRIBUTE6_EX         VARCHAR2(5)    EXISTS PATH '$.ATTRIBUTE6'
                , REPORT_GROUP6_EX      VARCHAR2(5)    EXISTS PATH '$.REPORT_GROUP6'    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
                , EDI_LT_EX             VARCHAR2(5)    EXISTS PATH '$.EDI_LT'
                , CELL_PER_CAR_EX       VARCHAR2(5)    EXISTS PATH '$.CELL_PER_CAR'
                , CELL_PER_MODULE_EX    VARCHAR2(5)    EXISTS PATH '$.CELL_PER_MODULE'
                -- 2026.10.09 POJ 화면이 보낸 칸인지(키 존재) — 수정 저장에서 비운 칸 구분 (END)
            )
        ) J
    ) LOOP
            /* =========================
             필수값 검증 - 화면에서 처리
             ========================= */
             /*
          IF R.DIVISION_ID = '40' THEN
              IF TRIM(R.CUST_GROUP)   IS NULL THEN RAISE_INVALID('[40] CUST_GROUP is required.'); END IF;
              IF TRIM(R.PROJECT_CODE) IS NULL THEN RAISE_INVALID('[40] PROJECT_CODE is required.'); END IF;
              IF TRIM(R.OWNER)        IS NULL THEN RAISE_INVALID('[40] OWNER is required.'); END IF;
              IF TRIM(R.SCM_SITE_ID)  IS NULL THEN RAISE_INVALID('[40] SCM_SITE_ID is required.'); END IF;
              IF TRIM(R.SALES_COMPANY)IS NULL THEN RAISE_INVALID('[40] SALES_COMPANY is required.'); END IF;
              IF TRIM(R.SALES_PLANT)  IS NULL THEN RAISE_INVALID('[40] SALES_PLANT is required.'); END IF;
              IF TRIM(R.ITEM_ID)      IS NULL THEN RAISE_INVALID('[40] ITEM_ID is required.'); END IF;
              IF TRIM(R.ATTRIBUTE9)   IS NULL THEN RAISE_INVALID('[40] ATTRIBUTE9(Production Process) is required.'); END IF;
          ELSIF R.DIVISION_ID LIKE '81%' THEN
              IF TRIM(R.OWNER)        IS NULL THEN RAISE_INVALID('[81] OWNER is required.'); END IF;
              IF TRIM(R.SCM_SITE_ID)  IS NULL THEN RAISE_INVALID('[81] SCM_SITE_ID is required.'); END IF;
              IF TRIM(R.SALES_COMPANY)IS NULL THEN RAISE_INVALID('[81] SALES_COMPANY is required.'); END IF;
              IF TRIM(R.SALES_PLANT)  IS NULL THEN RAISE_INVALID('[81] SALES_PLANT is required.'); END IF;
              IF TRIM(R.PROJECT_CODE) IS NULL THEN RAISE_INVALID('[81] PROJECT_CODE is required.'); END IF;
              IF TRIM(R.KWH)          IS NULL THEN RAISE_INVALID('[81] KWH is required.'); END IF;
              IF TRIM(R.VALID_YN)     IS NULL THEN RAISE_INVALID('[81] VALID_YN is required.'); END IF;
          ELSIF R.DIVISION_ID = '82' THEN
              IF TRIM(R.OWNER)        IS NULL THEN RAISE_INVALID('[82] OWNER(Sales) is required.'); END IF;
              IF TRIM(R.PRJ_OWNR_ID)  IS NULL THEN RAISE_INVALID('[82] PRJ_OWNR_ID(Owner PM) is required.'); END IF;
              IF TRIM(R.SALES_COMPANY)IS NULL THEN RAISE_INVALID('[82] SALES_COMPANY is required.'); END IF;
              IF TRIM(R.SALES_PLANT)  IS NULL THEN RAISE_INVALID('[82] SALES_PLANT is required.'); END IF;
              IF TRIM(R.PROJECT_CODE) IS NULL THEN RAISE_INVALID('[82] PROJECT_CODE is required.'); END IF;
              IF TRIM(R.VALID_YN)     IS NULL THEN RAISE_INVALID('[82] VALID_YN is required.'); END IF;
          END IF;
          */
          V_DEPT_ID := R.DEPT_ID;
          IF R.TEAM_NAME IS NOT NULL THEN
              /* 넘어온 Team ID 와 Team 명이 짝이면 그대로 사용 */
              SELECT MAX(DEPT_ID)
                INTO V_DEPT_ID
                FROM SCM_MST_SSO_DEPT_INFO
               WHERE DEPT_ID = R.DEPT_ID
                 AND TRIM(DEPT_NAME_KO) = R.TEAM_NAME;
              /* 짝이 아니면 Team 명으로 Team ID 확인 */
              IF V_DEPT_ID IS NULL THEN
                  SELECT MIN(DEPT_ID)
                       , MAX(DEPT_ID)
                    INTO V_DEPT_ID
                       , V_DEPT_ID_MAX
                    FROM SCM_MST_SSO_DEPT_INFO
                   WHERE VALID_YN = 'Y'
                     AND TRIM(DEPT_NAME_KO) = R.TEAM_NAME;
                  IF V_DEPT_ID IS NULL THEN
                      RAISE_INVALID('Team 정보가 존재하지 않습니다. Team 팝업에서 선택해 주세요. Team=' || R.TEAM_NAME);
                  END IF;
                  /* 같은 Team 명이 여럿이면 이 사업부에서 쓰는 Team ID 로 확인 */
                  IF V_DEPT_ID <> V_DEPT_ID_MAX THEN
                      SELECT MIN(A.DEPT_ID)
                           , MAX(A.DEPT_ID)
                        INTO V_DEPT_ID
                           , V_DEPT_ID_MAX
                        FROM SCM_MST_SSO_DEPT_INFO A
                       WHERE EXISTS (SELECT 1
                                       FROM SCM_MST_SITE_ITEM B
                                      WHERE B.DIVISION_ID = R.DIVISION_ID
                                        AND B.DEPT_ID = A.DEPT_ID)
                         AND A.VALID_YN = 'Y'
                         AND TRIM(A.DEPT_NAME_KO) = R.TEAM_NAME;
                      IF V_DEPT_ID IS NULL OR V_DEPT_ID <> V_DEPT_ID_MAX THEN
                          RAISE_INVALID('같은 이름의 Team 이 여럿입니다. Team 팝업에서 선택해 주세요. Team=' || R.TEAM_NAME);
                      END IF;
                  END IF;
              END IF;
          END IF;
          /* =========================
             OWNER 검증
             ========================= */
          IF TRIM(R.OWNER) IS NOT NULL THEN
              SELECT COUNT(*)
                INTO V_CNT
                FROM (
                      -- SELECT UPPER(TRIM(S.VALUE)) AS TOKEN
                      SELECT TRIM(S.VALUE) AS TOKEN    -- 2026.11.27 ZIONEX Owner 는 대소문자 변환 없이 비교(입력값 그대로)
                      FROM TABLE(FN_SPLITSTRING(R.OWNER, ',')) S
                      WHERE TRIM(S.VALUE) IS NOT NULL
                ) O
               WHERE NOT EXISTS (
                      SELECT 1
                      FROM SCM_ADM_USER_M U
                      -- WHERE UPPER(U.USER_ID) = O.TOKEN
                      WHERE U.USER_ID = O.TOKEN    -- 2026.11.27 ZIONEX Owner 는 대소문자 변환 없이 비교(DB 값 그대로)
                        --AND U.USE_YN = 'Y'
               );
              IF V_CNT > 0 THEN
                  RAISE_INVALID('Owner정보가 존재하지 않습니다. Owner=' || R.OWNER);
              END IF;
          END IF;
          /* =========================
             OWNER(PM) 검증
             ========================= */
          IF R.DIVISION_ID = '82'
             AND TRIM(R.PRJ_OWNR_ID) IS NOT NULL
          THEN
              SELECT COUNT(*)
                INTO V_CNT
                FROM (
                      -- SELECT UPPER(TRIM(S.VALUE)) AS TOKEN
                      SELECT TRIM(S.VALUE) AS TOKEN    -- 2026.11.27 ZIONEX Owner 는 대소문자 변환 없이 비교(입력값 그대로)
                      FROM TABLE(FN_SPLITSTRING(R.PRJ_OWNR_ID, ',')) S
                      WHERE TRIM(S.VALUE) IS NOT NULL
                ) O
               WHERE NOT EXISTS (
                      SELECT 1
                      FROM SCM_ADM_USER_M U
                      -- WHERE UPPER(U.USER_ID) = O.TOKEN
                      WHERE U.USER_ID = O.TOKEN    -- 2026.11.27 ZIONEX Owner 는 대소문자 변환 없이 비교(DB 값 그대로)
                        --AND U.USE_YN = 'Y'
               );
              IF V_CNT > 0 THEN
                  RAISE_INVALID('Owner(PM)정보가 존재하지 않습니다. Owner(PM)=' || R.PRJ_OWNR_ID);
              END IF;
          END IF;
        /* 40 division: Active=N blocking validation */
        IF R.DIVISION_ID = '40' AND R.VALID_YN = 'N' THEN
            SELECT COUNT(*)
              INTO V_CNT
              FROM DM_PLN_MKT_FCST
             WHERE YYYYMMDD >= TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD')
               AND DIVISION_ID = R.DIVISION_ID
               AND PROJECT_CODE = R.PROJECT_CODE
               AND SCM_SITE_ID = R.SCM_SITE_ID
               AND ITEM_ID = R.ITEM_ID
               AND QTY <> 0
               AND MEASURE IN ('MKT_FCST', 'RTF_SCP', 'RTF', 'VMI_In_Req', 'VMI_In_Plan', 'AS_In_Req');
            IF V_CNT > 0 THEN
                RAISE_INVALID('당주 월요일 이후의 MKT FCST 정보가 존재하므로 Active=''N'' 처리가 불가합니다. Sales Site=' || R.SCM_SITE_ID || ', Model=' || R.ITEM_ID);
            END IF;
            SELECT COUNT(*)
              INTO V_CNT
              FROM DM_PLN_BP_FCST
             WHERE YYYYMM >= TO_CHAR(SYSDATE, 'YYYYMM')
               AND DIVISION_ID = R.DIVISION_ID
               AND PROJECT_CODE = R.PROJECT_CODE
               AND SCM_SITE_ID = R.SCM_SITE_ID
               AND ITEM_ID = R.ITEM_ID
               AND QTY <> 0;
            IF V_CNT > 0 THEN
                RAISE_INVALID('계획구간의 Business Plan 정보가 존재하므로 Active=''N'' 처리가 불가합니다. Sales Site=' || R.SCM_SITE_ID || ', Model=' || R.ITEM_ID);
            END IF;
        END IF;
        V_KEY_PROJECT := R.PROJECT_CODE;    -- 2026.10.08 POJ 기존 행 철자 기본값(화면 값)
        V_KEY_SITE    := R.SCM_SITE_ID;     -- 2026.10.08 POJ 기존 행 철자 기본값(화면 값)
        V_KEY_ITEM    := R.ITEM_ID;         -- 2026.10.08 POJ 기존 행 철자 기본값(화면 값)
        V_CHG_BEFORE  := NULL;               -- 2026.10.09 POJ 저장 전 Inventory Days 문자열(신규는 없음)
          /* ============================================================
            DML
            ============================================================ */
        IF R.CRUD_TYPE = 'I' THEN
            V_KEY_PROJECT := UPPER(R.PROJECT_CODE);    -- 2026.11.27 ZIONEX 신규 행은 프로젝트 코드를 대문자로 적재하므로 이력 · EDI 키도 같은 철자
            IF R.DIVISION_ID = '40' THEN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM DM_MST_ITEM_SINGLE_V
                 WHERE DIVISION_ID = R.DIVISION_ID
                   --AND ITEM_ID = R.ITEM_ID
                   AND UPPER(RTRIM(ITEM_ID, ' ' || UNISTR('\3000'))) = UPPER(RTRIM(R.ITEM_ID, ' ' || UNISTR('\3000')))    -- 2026.10.08 POJ 모델 대소문자 · 끝 공백 무시
                   AND ACTIVE_FLAG = 'Y';
                IF V_CNT = 0 THEN
                    RAISE_INVALID('[' || R.ITEM_ID || '] Invalid Item ID !');
                END IF;
                BEGIN
                    SELECT A.ITEM_ID
                      INTO V_DUP_ITEM_ID
                      FROM SCM_MST_SITE_ITEM A
                      JOIN SCM_MST_SITE B
                        ON A.DIVISION_ID = B.DIVISION_ID
                       AND A.SCM_SITE_ID = B.SCM_SITE_ID
                     WHERE A.DIVISION_ID = R.DIVISION_ID
                       AND SUBSTR(UPPER(R.ITEM_ID), 1, 2) = 'MP'
                       --AND SUBSTR(A.ITEM_ID, 1, 12) = SUBSTR(R.ITEM_ID, 1, 12)   /* E20260325-001071 : 11 자리 -> 12 자리 */
                       AND SUBSTR(UPPER(A.ITEM_ID), 1, 12) = SUBSTR(UPPER(R.ITEM_ID), 1, 12)   /* E20260325-001071 : 11 자리 -> 12 자리 */    -- 2026.10.08 POJ Pack Model 대소문자 무시
                       --AND A.ITEM_ID <> R.ITEM_ID
                       AND UPPER(RTRIM(A.ITEM_ID, ' ' || UNISTR('\3000'))) <> UPPER(RTRIM(R.ITEM_ID, ' ' || UNISTR('\3000')))    -- 2026.10.08 POJ 모델 대소문자 · 끝 공백 무시
                       AND A.VALID_YN = 'Y'
                       AND B.SITE_TYPE = 'SALES'
                       AND ROWNUM = 1;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN
                        V_DUP_ITEM_ID := NULL;
                END;
                IF V_DUP_ITEM_ID IS NOT NULL THEN
                    RAISE_INVALID('동일 Pack Model이 존재합니다. Model=' || V_DUP_ITEM_ID);
                END IF;
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM SCM_MST_SITE_ITEM
                 WHERE DIVISION_ID = R.DIVISION_ID
                   --AND PROJECT_CODE = R.PROJECT_CODE
                   AND UPPER(PROJECT_CODE) = UPPER(R.PROJECT_CODE)    -- 2026.10.08 POJ 프로젝트 코드 대소문자 무시(중복 검사)
                   --AND SCM_SITE_ID = R.SCM_SITE_ID
                   AND UPPER(SCM_SITE_ID) = UPPER(R.SCM_SITE_ID)    -- 2026.10.08 POJ 사이트 코드 대소문자 무시(중복 검사)
                   --AND ITEM_ID = R.ITEM_ID;
                   AND UPPER(RTRIM(ITEM_ID, ' ' || UNISTR('\3000'))) = UPPER(RTRIM(R.ITEM_ID, ' ' || UNISTR('\3000')));    -- 2026.10.08 POJ 모델 대소문자 · 끝 공백 무시(중복 검사)
                IF V_CNT > 0 THEN
                    -- RAISE_INVALID('동일한 EndCustomer, SalesSite, Model에 대하여 중복저장이 불가합니다.');    -- 2026.10.09 POJ 원본
                    RAISE_INVALID(NVL(FN_GET_MSG_LANG('MSG00210', V_LANG_CD), 'MSG00210'));    -- 2026.10.09 POJ AS-IS 와 같은 MSG00210 문구를 사용자 언어로
                END IF;
                INSERT INTO SCM_MST_SITE_ITEM (
                    DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID,
                    DEPT_ID,
                    SALES_PLAN_ADJUST_YN, VALID_YN, BPMS_EXIST, CUST_GROUP, OWNER,
                    CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE,
                    EDI_LT, SCP_VMI_LT, SALES_COMPANY, SALES_PLANT, PARTIAL_PLAN_YN,
                    --ATTRIBUTE8, ATTRIBUTE9, PROJECT_INFO, PRJ_OWNR_ID, ATTRIBUTE1 --2026.9.17 Sold-To Cust.(Report) 추가
                    ATTRIBUTE8, ATTRIBUTE9, PROJECT_INFO, PRJ_OWNR_ID, ATTRIBUTE1, ATTRIBUTE2, CUST_GROUP_DTL, APPLICATION, ROUTE    -- 2026.10.08 POJ 40 End Cust.(Report) · Cust Group Detail · Application · Channel 추가
                    , LIABILITY_PERIOD    -- 2026.10.09 POJ 신규 저장 Liability
                    , REPORT_GROUP6    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
                ) VALUES (
                    -- R.DIVISION_ID, R.PROJECT_CODE, R.SCM_SITE_ID, R.ITEM_ID,
                    R.DIVISION_ID, UPPER(R.PROJECT_CODE), R.SCM_SITE_ID, UPPER(R.ITEM_ID),    -- 2026.11.24 POJ 모델 코드를 대문자로 적재(소문자 입력 시 철자 어긋남 방지) · 2026.11.27 ZIONEX 프로젝트 코드도 대문자로 적재(ETL 대소문자 문제)
--                  R.DEPT_ID,
                    V_DEPT_ID,
                    R.SALES_PLAN_ADJUST_YN,
                    R.VALID_YN  --260828 : 'Y' Hard Coding 수정
                    , R.BPMS_EXIST, R.CUST_GROUP, R.OWNER,
                    R.USER_ID, SYSDATE, R.USER_ID, SYSDATE,
                    -- R.EDI_LT, R.VMI_LT_NUM, R.SALES_COMPANY, R.SALES_PLANT, R.PARTIAL_PLAN_YN,    -- 2026.10.09 POJ 원본
                    R.EDI_LT, R.VMI_LT_NUM, R.SALES_COMPANY, R.SALES_PLANT, NVL(R.PARTIAL_PLAN_YN, 'N'),    -- 2026.10.09 POJ Partial Plan 신규 기본값 N
                    --R.ENERGE_WH, R.ATTRIBUTE9, R.PROJECT_INFO, R.PRJ_OWNR_ID, R.ATTRIBUTE1 --2026.9.17 Sold-To Cust.(Report) 추가
                    -- R.ENERGE_WH, R.ATTRIBUTE9, R.PROJECT_INFO, R.PRJ_OWNR_ID, R.ATTRIBUTE1, R.ATTRIBUTE2, R.CUST_GROUP_DTL, R.APPLICATION, R.ROUTE    -- 2026.10.08 POJ 40 End Cust.(Report) · Cust Group Detail · Application · Channel 추가    -- 2026.10.09 POJ 원본
                    NULL, R.ATTRIBUTE9, R.PROJECT_INFO, R.PRJ_OWNR_ID, R.ATTRIBUTE1, R.ATTRIBUTE2, R.CUST_GROUP_DTL, R.APPLICATION, R.ROUTE    -- 2026.10.09 POJ 40 행 추가 시 ATTRIBUTE8(Energy) 기록 안 함(AS-IS 와 같음 · 2026.09.30 수정 저장과 같게)
                    , 0    -- 2026.10.09 POJ 신규 저장 Liability 0(AS-IS 빈 값 → 0)
                    , R.REPORT_GROUP6    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
                );
                V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
            ELSIF R.DIVISION_ID LIKE '81%' OR R.DIVISION_ID = '82' THEN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM SCM_MST_PROJECT_ITEM
                 WHERE DIVISION_ID = R.DIVISION_ID
                   --AND PROJECT_CODE = R.PROJECT_CODE
                   AND UPPER(PROJECT_CODE) = UPPER(R.PROJECT_CODE)    -- 2026.10.08 POJ 프로젝트 코드 대소문자 무시
                   AND VALID_YN = 'Y';
                IF V_CNT = 0 THEN
                    -- RAISE_INVALID('해당 프로젝트에 등록된 모델이 없습니다. 프로젝트 및 모델 정보를 확인해 주세요.');    -- 2026.10.09 POJ 원본
                    RAISE_INVALID(NVL(FN_GET_MSG_LANG('MSG00156', V_LANG_CD), 'MSG00156'));    -- 2026.10.09 POJ AS-IS 와 같은 MSG00156 문구를 사용자 언어로
                END IF;
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM SCM_MST_SITE_ITEM
                 WHERE DIVISION_ID = R.DIVISION_ID
                   --AND PROJECT_CODE = R.PROJECT_CODE
                   AND UPPER(PROJECT_CODE) = UPPER(R.PROJECT_CODE)    -- 2026.10.08 POJ 프로젝트 코드 대소문자 무시(중복 검사)
                   --AND SCM_SITE_ID = R.SCM_SITE_ID;
                   AND UPPER(SCM_SITE_ID) = UPPER(R.SCM_SITE_ID);    -- 2026.10.08 POJ 사이트 코드 대소문자 무시(중복 검사)
                IF V_CNT > 0 THEN
                    RAISE_INVALID('동일한 Sales Site, Project Code 가 이미 존재합니다.');
                END IF;
                -- 2026.10.09 POJ 81 · 82 신규 Currency = 프로젝트 통화(AS-IS 프로젝트 팝업 반환값) (START)
                SELECT MAX(CURRENCY)
                  INTO V_CURRENCY
                  FROM SCM_MST_PROJECT
                 WHERE DIVISION_ID = R.DIVISION_ID
                   AND UPPER(PROJECT_CODE) = UPPER(R.PROJECT_CODE)
                   AND DROP_YN = 'N';
                -- 2026.10.09 POJ 81 · 82 신규 Currency = 프로젝트 통화(AS-IS 프로젝트 팝업 반환값) (END)
                FOR PI IN (
                    SELECT DISTINCT ITEM_ID
                    FROM SCM_MST_PROJECT_ITEM
                    WHERE DIVISION_ID = R.DIVISION_ID
                      --AND PROJECT_CODE = R.PROJECT_CODE
                      AND UPPER(PROJECT_CODE) = UPPER(R.PROJECT_CODE)    -- 2026.10.08 POJ 프로젝트 코드 대소문자 무시
                      AND VALID_YN = 'Y'
                ) LOOP
                    INSERT INTO SCM_MST_SITE_ITEM (
                        DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID,
                        DEPT_ID,
                        SALES_PLAN_ADJUST_YN, VALID_YN, BPMS_EXIST, CUST_GROUP, OWNER,
                        CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE,
                        EDI_LT, SCP_VMI_LT, SALES_COMPANY, SALES_PLANT, PARTIAL_PLAN_YN,
                        ATTRIBUTE6, ATTRIBUTE8, CELL_PER_CAR, CELL_PER_MODULE, PRJ_OWNR_ID
                        -- 2026.10.09 POJ 신규 저장 칸 추가 (START)
                        , CURRENCY, ATTRIBUTE9, ATTRIBUTE10, LIABILITY_PERIOD
                        -- 2026.10.09 POJ 신규 저장 칸 추가 (END)
                        , MDL_GR    /* 2026.11.02 82 Model Group 추가 */
                    ) VALUES (
                        -- R.DIVISION_ID, R.PROJECT_CODE, R.SCM_SITE_ID, PI.ITEM_ID,
                        R.DIVISION_ID, UPPER(R.PROJECT_CODE), R.SCM_SITE_ID, PI.ITEM_ID,    -- 2026.11.27 ZIONEX 프로젝트 코드를 대문자로 적재(ETL 대소문자 문제)
--                      R.DEPT_ID,
                        V_DEPT_ID,
                        R.SALES_PLAN_ADJUST_YN, NVL(R.VALID_YN, 'Y'), R.BPMS_EXIST, R.CUST_GROUP, R.OWNER,
                        R.USER_ID, SYSDATE, R.USER_ID, SYSDATE,
                        -- R.EDI_LT, R.VMI_LT_NUM, R.SALES_COMPANY, R.SALES_PLANT, R.PARTIAL_PLAN_YN,    -- 2026.10.09 POJ 원본
                        R.EDI_LT, R.VMI_LT_NUM, R.SALES_COMPANY, R.SALES_PLANT, NVL(R.PARTIAL_PLAN_YN, 'N'),    -- 2026.10.09 POJ Partial Plan 신규 기본값 N
                        CASE WHEN R.DIVISION_ID LIKE '81%' THEN R.ATTRIBUTE6 ELSE NULL END,
                        CASE WHEN R.DIVISION_ID LIKE '81%' THEN R.KWH ELSE NULL END,
                        CASE WHEN R.DIVISION_ID LIKE '81%' THEN R.CELL_PER_CAR ELSE NULL END,
                        CASE WHEN R.DIVISION_ID LIKE '81%' THEN R.CELL_PER_MODULE ELSE NULL END,
                        CASE WHEN R.DIVISION_ID = '82' THEN R.PRJ_OWNR_ID ELSE NULL END
                        -- 2026.10.09 POJ 신규 저장 Currency · Cell Name · Cell Type · Liability(AS-IS 와 같음) (START)
                        , V_CURRENCY
                        , NVL((SELECT MAX(X.ATTRIBUTE9) FROM SCM_MST_SITE_ITEM X WHERE X.DIVISION_ID = R.DIVISION_ID AND X.ITEM_ID = PI.ITEM_ID), R.ATTRIBUTE9)
                        , 'CELL_TYPE_00'
                        , 0
                        -- 2026.10.09 POJ 신규 저장 Currency · Cell Name · Cell Type · Liability(AS-IS 와 같음) (END)
                        , CASE WHEN INSTR(PI.ITEM_ID, '-') > 0 THEN SUBSTR(PI.ITEM_ID, 1, INSTR(PI.ITEM_ID, '-') - 1) ELSE SUBSTR(PI.ITEM_ID, 1, 12) END    /* 2026.11.20 Model Group = Model 첫 '-' 앞까지, '-' 없으면 앞 12자리 · 전 사업부 */
                    );
                    V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
                END LOOP;
                -- 2026.10.09 POJ 81 신규 등록 모델 ERP 인터페이스 대상 적재(AS-IS 와 같음) (START)
                IF R.DIVISION_ID LIKE '81%' THEN
                    INSERT INTO GT_DXES_XIF_ERP_SITE_ITEM
                         ( DIVISION_ID
                         , SCM_SITE_ID
                         , PROJECT_CODE
                         , ITEM_ID
                         , CREATED_BY
                         , CREATION_DATE
                         , LAST_UPDATED_BY
                         , LAST_UPDATE_DATE )
                    SELECT DISTINCT
                           R.DIVISION_ID
                         , R.SCM_SITE_ID
                         , UPPER(R.PROJECT_CODE)    -- 2026.11.27 ZIONEX 프로젝트 코드를 대문자로 적재(본 테이블과 같게)
                         , ITEM_ID
                         , R.USER_ID
                         , SYSDATE
                         , R.USER_ID
                         , SYSDATE
                      FROM SCM_MST_PROJECT_ITEM
                     WHERE DIVISION_ID = R.DIVISION_ID
                       AND UPPER(PROJECT_CODE) = UPPER(R.PROJECT_CODE)
                       AND VALID_YN = 'Y';
                END IF;
                -- 2026.10.09 POJ 81 신규 등록 모델 ERP 인터페이스 대상 적재(AS-IS 와 같음) (END)
            END IF;
        ELSE
          -- 2026.10.08 POJ 기존 행을 대소문자 · 끝 공백 무시로 찾기(AS-IS 와 같은 비교 규칙 · 철자만 다른 새 행 방지) (START)
          SELECT COUNT(*)
            INTO V_CNT
            FROM SCM_MST_SITE_ITEM
           WHERE DIVISION_ID  = R.DIVISION_ID
             AND PROJECT_CODE = R.PROJECT_CODE
             AND SCM_SITE_ID  = R.SCM_SITE_ID
             AND ITEM_ID      = R.ITEM_ID;
          IF V_CNT = 0 THEN
              SELECT NVL(MAX(PROJECT_CODE), R.PROJECT_CODE)
                   , NVL(MAX(SCM_SITE_ID), R.SCM_SITE_ID)
                   , NVL(MAX(ITEM_ID), R.ITEM_ID)
                INTO V_KEY_PROJECT
                   , V_KEY_SITE
                   , V_KEY_ITEM
                FROM SCM_MST_SITE_ITEM
               WHERE DIVISION_ID = R.DIVISION_ID
                 AND UPPER(PROJECT_CODE) = UPPER(R.PROJECT_CODE)
                 AND UPPER(SCM_SITE_ID) = UPPER(R.SCM_SITE_ID)
                 AND UPPER(RTRIM(ITEM_ID, ' ' || UNISTR('\3000'))) = UPPER(RTRIM(R.ITEM_ID, ' ' || UNISTR('\3000')));
          END IF;
          -- 2026.10.08 POJ 기존 행을 대소문자 · 끝 공백 무시로 찾기(AS-IS 와 같은 비교 규칙 · 철자만 다른 새 행 방지) (END)
          -- 2026.10.09 POJ 저장 전 Inventory Days 문자열(이력 변경 표시용 · AS-IS Change_String) (START)
          SELECT MAX(CASE WHEN INVENTORY_DAY IS NOT NULL THEN CONSENSUS_MKT || CONSENSUS_ESS || CONSENSUS_SCM || INVENTORY_DAY || CHANGE_REASON END)
            INTO V_CHG_BEFORE
            FROM SCM_MST_SITE_ITEM
           WHERE DIVISION_ID  = R.DIVISION_ID
             AND PROJECT_CODE = V_KEY_PROJECT
             AND SCM_SITE_ID  = V_KEY_SITE
             AND ITEM_ID      = V_KEY_ITEM;
          -- 2026.10.09 POJ 저장 전 Inventory Days 문자열(이력 변경 표시용 · AS-IS Change_String) (END)
          UPDATE SCM_MST_SITE_ITEM A
             SET A.LAST_UPDATED_BY = R.USER_ID
             , A.LAST_UPDATE_DATE = SYSDATE
             , A.OWNER = NVL(R.OWNER, A.OWNER)
--           , A.DEPT_ID = NVL(R.DEPT_ID, A.DEPT_ID)
             , A.DEPT_ID = NVL(V_DEPT_ID, A.DEPT_ID)
             , A.SALES_COMPANY = NVL(R.SALES_COMPANY, A.SALES_COMPANY)
             , A.SALES_PLANT = NVL(R.SALES_PLANT, A.SALES_PLANT)
             , A.PARTIAL_PLAN_YN = NVL(R.PARTIAL_PLAN_YN, A.PARTIAL_PLAN_YN)
             , A.CUST_GROUP = NVL(R.CUST_GROUP, A.CUST_GROUP)
             , A.SALES_PLAN_ADJUST_YN = NVL(R.SALES_PLAN_ADJUST_YN, A.SALES_PLAN_ADJUST_YN)
             -- , A.ATTRIBUTE8 = CASE
             --            WHEN R.DIVISION_ID = '40' THEN NVL(R.ENERGE_WH, A.ATTRIBUTE8)
             --            WHEN R.DIVISION_ID LIKE '81%' THEN NVL(R.KWH, A.ATTRIBUTE8)
             --            ELSE A.ATTRIBUTE8
             --          END
             , A.ATTRIBUTE8 = CASE
                        WHEN R.DIVISION_ID LIKE '81%' THEN NVL(R.KWH, A.ATTRIBUTE8)
                        ELSE A.ATTRIBUTE8
                      END
             , A.ATTRIBUTE9 = CASE WHEN R.DIVISION_ID = '40' THEN NVL(R.ATTRIBUTE9, A.ATTRIBUTE9) ELSE A.ATTRIBUTE9 END
             -- 2026.10.09 POJ 화면이 보낸 칸이면 비운 값도 그대로 저장(AS-IS 와 같음) (START)
             -- , A.ATTRIBUTE1 = CASE WHEN R.DIVISION_ID = '40' THEN NVL(R.ATTRIBUTE1, A.ATTRIBUTE1) ELSE A.ATTRIBUTE1 END  --2026.9.17 Sold-To Cust.(Report) 추가
             -- , A.ATTRIBUTE2 = CASE WHEN R.DIVISION_ID = '40' THEN NVL(R.ATTRIBUTE2, A.ATTRIBUTE2) ELSE A.ATTRIBUTE2 END    -- 2026.10.08 POJ 40 End Cust.(Report) 추가
             -- , A.CUST_GROUP_DTL = CASE WHEN R.DIVISION_ID = '40' THEN NVL(R.CUST_GROUP_DTL, A.CUST_GROUP_DTL) ELSE A.CUST_GROUP_DTL END    -- 2026.10.08 POJ 40 Cust Group Detail 추가
             -- , A.APPLICATION = CASE WHEN R.DIVISION_ID = '40' THEN NVL(R.APPLICATION, A.APPLICATION) ELSE A.APPLICATION END    -- 2026.10.08 POJ 40 Application 추가
             -- , A.ROUTE = CASE WHEN R.DIVISION_ID = '40' THEN NVL(R.ROUTE, A.ROUTE) ELSE A.ROUTE END    -- 2026.10.08 POJ 40 Channel 추가
             -- , A.PROJECT_INFO = CASE WHEN R.DIVISION_ID = '40' THEN NVL(R.PROJECT_INFO, A.PROJECT_INFO) ELSE A.PROJECT_INFO END
             -- , A.ATTRIBUTE6 = CASE WHEN R.DIVISION_ID LIKE '81%' THEN NVL(R.ATTRIBUTE6, A.ATTRIBUTE6) ELSE A.ATTRIBUTE6 END
             -- , A.EDI_LT = NVL(R.EDI_LT, A.EDI_LT)
             , A.ATTRIBUTE1 = CASE WHEN R.DIVISION_ID = '40' THEN CASE WHEN R.ATTRIBUTE1_EX = 'true' THEN R.ATTRIBUTE1 ELSE A.ATTRIBUTE1 END ELSE A.ATTRIBUTE1 END
             , A.ATTRIBUTE2 = CASE WHEN R.DIVISION_ID = '40' THEN CASE WHEN R.ATTRIBUTE2_EX = 'true' THEN R.ATTRIBUTE2 ELSE A.ATTRIBUTE2 END ELSE A.ATTRIBUTE2 END
             , A.CUST_GROUP_DTL = CASE WHEN R.DIVISION_ID = '40' THEN CASE WHEN R.CUST_GROUP_DTL_EX = 'true' THEN R.CUST_GROUP_DTL ELSE A.CUST_GROUP_DTL END ELSE A.CUST_GROUP_DTL END
             , A.APPLICATION = CASE WHEN R.DIVISION_ID = '40' THEN CASE WHEN R.APPLICATION_EX = 'true' THEN R.APPLICATION ELSE A.APPLICATION END ELSE A.APPLICATION END
             , A.ROUTE = CASE WHEN R.DIVISION_ID = '40' THEN CASE WHEN R.ROUTE_EX = 'true' THEN R.ROUTE ELSE A.ROUTE END ELSE A.ROUTE END
             , A.REPORT_GROUP6 = CASE WHEN R.DIVISION_ID = '40' THEN CASE WHEN R.REPORT_GROUP6_EX = 'true' THEN R.REPORT_GROUP6 ELSE A.REPORT_GROUP6 END ELSE A.REPORT_GROUP6 END    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
             , A.PROJECT_INFO = CASE WHEN R.DIVISION_ID = '40' THEN CASE WHEN R.PROJECT_INFO_EX = 'true' THEN R.PROJECT_INFO ELSE A.PROJECT_INFO END ELSE A.PROJECT_INFO END
             , A.ATTRIBUTE6 = CASE WHEN R.DIVISION_ID LIKE '81%' THEN CASE WHEN R.ATTRIBUTE6_EX = 'true' THEN R.ATTRIBUTE6 ELSE A.ATTRIBUTE6 END ELSE A.ATTRIBUTE6 END
             , A.EDI_LT = CASE WHEN R.EDI_LT_EX = 'true' THEN R.EDI_LT ELSE A.EDI_LT END
             -- 2026.10.09 POJ 화면이 보낸 칸이면 비운 값도 그대로 저장(AS-IS 와 같음) (END)
             , A.SCP_VMI_LT = NVL(R.VMI_LT_NUM, A.SCP_VMI_LT)
             -- 2026.10.09 POJ 화면이 보낸 칸이면 비운 값도 그대로 저장(AS-IS 와 같음) (START)
             -- , A.CELL_PER_CAR = CASE WHEN R.DIVISION_ID LIKE '81%' THEN NVL(R.CELL_PER_CAR, A.CELL_PER_CAR) ELSE A.CELL_PER_CAR END
             -- , A.CELL_PER_MODULE = CASE WHEN R.DIVISION_ID LIKE '81%' THEN NVL(R.CELL_PER_MODULE, A.CELL_PER_MODULE) ELSE A.CELL_PER_MODULE END
             , A.CELL_PER_CAR = CASE WHEN R.DIVISION_ID LIKE '81%' THEN CASE WHEN R.CELL_PER_CAR_EX = 'true' THEN R.CELL_PER_CAR ELSE A.CELL_PER_CAR END ELSE A.CELL_PER_CAR END
             , A.CELL_PER_MODULE = CASE WHEN R.DIVISION_ID LIKE '81%' THEN CASE WHEN R.CELL_PER_MODULE_EX = 'true' THEN R.CELL_PER_MODULE ELSE A.CELL_PER_MODULE END ELSE A.CELL_PER_MODULE END
             -- 2026.10.09 POJ 화면이 보낸 칸이면 비운 값도 그대로 저장(AS-IS 와 같음) (END)
             , A.PRJ_OWNR_ID = CASE WHEN R.DIVISION_ID = '82' THEN NVL(R.PRJ_OWNR_ID, A.PRJ_OWNR_ID) ELSE A.PRJ_OWNR_ID END
             , A.VALID_YN = NVL(R.VALID_YN, A.VALID_YN)
             , A.BPMS_EXIST = NVL(R.BPMS_EXIST, A.BPMS_EXIST)
           WHERE A.DIVISION_ID = R.DIVISION_ID
             --AND A.PROJECT_CODE = R.PROJECT_CODE
             AND A.PROJECT_CODE = V_KEY_PROJECT    -- 2026.10.08 POJ 대소문자 · 끝 공백 무시로 찾은 기존 행 철자
             --AND A.SCM_SITE_ID = R.SCM_SITE_ID
             AND A.SCM_SITE_ID = V_KEY_SITE    -- 2026.10.08 POJ 대소문자 · 끝 공백 무시로 찾은 기존 행 철자
             --AND A.ITEM_ID = R.ITEM_ID;
             AND A.ITEM_ID = V_KEY_ITEM;    -- 2026.10.08 POJ 대소문자 · 끝 공백 무시로 찾은 기존 행 철자
          IF SQL%ROWCOUNT = 0 THEN
            V_KEY_PROJECT := UPPER(R.PROJECT_CODE);    -- 2026.11.27 ZIONEX 신규 적재는 프로젝트 코드를 대문자로 넣으므로 이력 · EDI 키도 같은 철자
            INSERT INTO SCM_MST_SITE_ITEM (
              DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID,
              DEPT_ID,
              SALES_PLAN_ADJUST_YN, VALID_YN, BPMS_EXIST, CUST_GROUP, OWNER,
              CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE,
              EDI_LT, SCP_VMI_LT, SALES_COMPANY, SALES_PLANT, PARTIAL_PLAN_YN,
              --ATTRIBUTE6, ATTRIBUTE8, ATTRIBUTE9, PROJECT_INFO, ATTRIBUTE1, --2026.9.17 Sold-To Cust.(Report) 추가
              ATTRIBUTE6, ATTRIBUTE8, ATTRIBUTE9, PROJECT_INFO, ATTRIBUTE1, ATTRIBUTE2, CUST_GROUP_DTL, APPLICATION, ROUTE,    -- 2026.10.08 POJ 40 End Cust.(Report) · Cust Group Detail · Application · Channel 추가
              REPORT_GROUP6,    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
              CELL_PER_CAR, CELL_PER_MODULE, PRJ_OWNR_ID
              -- 2026.10.09 POJ 신규 저장 Currency · Liability (START)
              , CURRENCY, LIABILITY_PERIOD
              -- 2026.10.09 POJ 신규 저장 Currency · Liability (END)
              , MDL_GR    /* 2026.11.02 82 Model Group 추가 */
            ) VALUES (
              -- R.DIVISION_ID, R.PROJECT_CODE, R.SCM_SITE_ID, R.ITEM_ID,
              R.DIVISION_ID, UPPER(R.PROJECT_CODE), R.SCM_SITE_ID, UPPER(R.ITEM_ID),    -- 2026.11.24 POJ 모델 코드를 대문자로 적재(소문자 입력 시 철자 어긋남 방지) · 2026.11.27 ZIONEX 프로젝트 코드도 대문자로 적재(ETL 대소문자 문제)
--            R.DEPT_ID,
              V_DEPT_ID,
              NVL(R.SALES_PLAN_ADJUST_YN, 'N'),
              NVL(R.VALID_YN, 'Y'),
              NVL(R.BPMS_EXIST, 'N'),
              R.CUST_GROUP,
              R.OWNER,
              R.USER_ID, SYSDATE, R.USER_ID, SYSDATE,
              -- R.EDI_LT, R.VMI_LT_NUM, R.SALES_COMPANY, R.SALES_PLANT, R.PARTIAL_PLAN_YN,    -- 2026.10.09 POJ 원본
              R.EDI_LT, R.VMI_LT_NUM, R.SALES_COMPANY, R.SALES_PLANT, NVL(R.PARTIAL_PLAN_YN, 'N'),    -- 2026.10.09 POJ Partial Plan 신규 기본값 N
              CASE WHEN R.DIVISION_ID LIKE '81%' THEN R.ATTRIBUTE6 ELSE NULL END,
              -- CASE
              --   WHEN R.DIVISION_ID = '40' THEN R.ENERGE_WH
              --   WHEN R.DIVISION_ID LIKE '81%' THEN R.KWH
              --   ELSE NULL
              -- END,
              CASE
                WHEN R.DIVISION_ID LIKE '81%' THEN R.KWH
                ELSE NULL
              END,
              CASE WHEN R.DIVISION_ID = '40' THEN R.ATTRIBUTE9 ELSE NULL END,
              CASE WHEN R.DIVISION_ID = '40' THEN R.PROJECT_INFO ELSE NULL END,
              --CASE WHEN R.DIVISION_ID = '40' THEN R.ATTRIBUTE1 ELSE NULL END, --2026.9.17 Sold-To Cust.(Report) 추가
              CASE WHEN R.DIVISION_ID = '40' THEN R.ATTRIBUTE1 ELSE NULL END, CASE WHEN R.DIVISION_ID = '40' THEN R.ATTRIBUTE2 ELSE NULL END, CASE WHEN R.DIVISION_ID = '40' THEN R.CUST_GROUP_DTL ELSE NULL END, CASE WHEN R.DIVISION_ID = '40' THEN R.APPLICATION ELSE NULL END, CASE WHEN R.DIVISION_ID = '40' THEN R.ROUTE ELSE NULL END,    -- 2026.10.08 POJ 40 End Cust.(Report) · Cust Group Detail · Application · Channel 추가
              CASE WHEN R.DIVISION_ID = '40' THEN R.REPORT_GROUP6 ELSE NULL END,    /* 2026.11.26 POJ 40 Cell Model Info(REPORT_GROUP6) 저장 추가(AS-IS 와 같음) */
              CASE WHEN R.DIVISION_ID LIKE '81%' THEN R.CELL_PER_CAR ELSE NULL END,
              CASE WHEN R.DIVISION_ID LIKE '81%' THEN R.CELL_PER_MODULE ELSE NULL END,
              CASE WHEN R.DIVISION_ID = '82' THEN R.PRJ_OWNR_ID ELSE NULL END
              -- 2026.10.09 POJ 신규 저장 Currency(81 · 82 프로젝트 통화) · Liability(0) (START)
              , CASE WHEN R.DIVISION_ID = '40' THEN NULL ELSE (SELECT MAX(B.CURRENCY) FROM SCM_MST_PROJECT B WHERE B.DIVISION_ID = R.DIVISION_ID AND UPPER(B.PROJECT_CODE) = UPPER(R.PROJECT_CODE) AND B.DROP_YN = 'N') END
              , 0
              -- 2026.10.09 POJ 신규 저장 Currency(81 · 82 프로젝트 통화) · Liability(0) (END)
              , CASE WHEN INSTR(R.ITEM_ID, '-') > 0 THEN SUBSTR(R.ITEM_ID, 1, INSTR(R.ITEM_ID, '-') - 1) ELSE SUBSTR(R.ITEM_ID, 1, 12) END    /* 2026.11.20 Model Group = Model 첫 '-' 앞까지, '-' 없으면 앞 12자리 · 전 사업부 */
            );
          END IF;
            V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
        END IF;
        -- 2026.10.08 POJ 같은 사업부 · 사이트 · 모델 VMI LT 맞춤(프로젝트 무관 · AS-IS 와 같은 처리) (START)
        /* AS-IS 와 같이 VMI LT 값만 맞춤(최종 변경자 · 일시는 그 행 저장 때만 기록) */
        UPDATE SCM_MST_SITE_ITEM
           SET SCP_VMI_LT = NVL(R.VMI_LT_NUM, 0)
         WHERE DIVISION_ID = R.DIVISION_ID
           AND UPPER(SCM_SITE_ID) = UPPER(V_KEY_SITE)
           AND UPPER(RTRIM(ITEM_ID, ' ' || UNISTR('\3000'))) = UPPER(RTRIM(V_KEY_ITEM, ' ' || UNISTR('\3000')))
           AND (SCP_VMI_LT IS NULL OR SCP_VMI_LT <> NVL(R.VMI_LT_NUM, 0));
        -- 2026.10.08 POJ 같은 사업부 · 사이트 · 모델 VMI LT 맞춤(프로젝트 무관 · AS-IS 와 같은 처리) (END)
        -- 2026.10.09 POJ 변경 이력 기록(AS-IS 와 같이 화면 1행당 1행) (START)
        INSERT INTO SCM_MST_SITE_ITEM_H
             ( HISTORY_SEQ
             , DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , ITEM_ID
             , CURRENCY
             , CELL_PER_CAR
             , CELL_PER_MODULE
             , LIABILITY_PERIOD
             , SALES_PLAN_ADJUST_YN
             , ITEM_HRCY_ID
             , VALID_YN
             , BPMS_EXIST
             , CUST_GROUP
             , CUST_GROUP_DTL
             , DEPT_ID
             , OWNER
             , APPLICATION
             , ROUTE
             , EDI_LT
             , SCP_VMI_LT
             , SALES_COMPANY
             , SALES_PLANT
             , PARTIAL_PLAN_YN
             , PROJECT_INFO
             , PRJ_OWNR_ID
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1
             , ATTRIBUTE2
             , ATTRIBUTE3
             , ATTRIBUTE4
             , ATTRIBUTE6
             , ATTRIBUTE8
             , ATTRIBUTE9
             , ATTRIBUTE10
             , REPORT_GROUP1
             , REPORT_GROUP2
             , REPORT_GROUP3
             , REPORT_GROUP4
             , REPORT_GROUP6
             , REPORT_GROUP7
             , REPORT_GROUP8
             , CONSENSUS_MKT
             , CONSENSUS_ESS
             , CONSENSUS_SCM
             , INVENTORY_DAY
             , CHANGE_REASON
             , ALT_SIM_YN
             , DESCRIPTION
             , PROJECT_S_OP_REPORT
             , CELL_S_OP_REPORT
             , CRGE_ORG_NM
             , CUST_ENG_NM
             , MDL_GR )    /* 2026.11.02 82 Model Group 이력 추가 */
        SELECT SEQ1_SCM_MST_SITE_ITEM_H.NEXTVAL
             , DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , CASE WHEN R.CRUD_TYPE = 'I' AND (R.DIVISION_ID LIKE '81%' OR R.DIVISION_ID = '82') THEN NULL ELSE ITEM_ID END    /* 81 · 82 신규는 프로젝트 단위 1행 */
             , CURRENCY
             , CELL_PER_CAR
             , CELL_PER_MODULE
             , LIABILITY_PERIOD
             , SALES_PLAN_ADJUST_YN
             , ITEM_HRCY_ID
             , VALID_YN
             , BPMS_EXIST
             , CUST_GROUP
             , CUST_GROUP_DTL
             , DEPT_ID
             , OWNER
             , APPLICATION
             , ROUTE
             , EDI_LT
             , SCP_VMI_LT
             , SALES_COMPANY
             , SALES_PLANT
             , PARTIAL_PLAN_YN
             , PROJECT_INFO
             , PRJ_OWNR_ID
             , P_USER_ID
             , SYSDATE
             , P_USER_ID
             , SYSDATE
             , ATTRIBUTE1
             , ATTRIBUTE2
             , CASE WHEN NVL(V_CHG_BEFORE, '~') <> NVL(CONSENSUS_MKT || CONSENSUS_ESS || CONSENSUS_SCM || INVENTORY_DAY || CHANGE_REASON, '~') THEN 'Y' END    /* Inventory Days 변경 표시 */
             , ATTRIBUTE4
             , ATTRIBUTE6
             , ATTRIBUTE8
             , CASE WHEN R.CRUD_TYPE = 'I' AND (R.DIVISION_ID LIKE '81%' OR R.DIVISION_ID = '82') THEN R.ATTRIBUTE9 ELSE ATTRIBUTE9 END    /* 81 · 82 신규는 입력 Cell Name */
             , ATTRIBUTE10
             , REPORT_GROUP1
             , REPORT_GROUP2
             , REPORT_GROUP3
             , REPORT_GROUP4
             , REPORT_GROUP6
             , REPORT_GROUP7
             , REPORT_GROUP8
             , CONSENSUS_MKT
             , CONSENSUS_ESS
             , CONSENSUS_SCM
             , INVENTORY_DAY
             , CHANGE_REASON
             , ALT_SIM_YN
             , DESCRIPTION
             , PROJECT_S_OP_REPORT
             , CELL_S_OP_REPORT
             , CRGE_ORG_NM
             , CUST_ENG_NM
             , MDL_GR    /* 2026.11.02 82 Model Group 이력 추가 */
          FROM SCM_MST_SITE_ITEM
         WHERE DIVISION_ID  = R.DIVISION_ID
           AND PROJECT_CODE = V_KEY_PROJECT
           AND SCM_SITE_ID  = V_KEY_SITE
           AND (   ITEM_ID = V_KEY_ITEM
                OR (R.CRUD_TYPE = 'I' AND (R.DIVISION_ID LIKE '81%' OR R.DIVISION_ID = '82')) )
           AND ROWNUM = 1;
        -- 2026.10.09 POJ 변경 이력 기록(AS-IS 와 같이 화면 1행당 1행) (END)
        -- 2026.10.08 POJ 81 EDI Leadtime 재배치 대상 키 수집 (START)
        IF R.DIVISION_ID LIKE '81%' THEN
            V_IDX := V_EDI_KEY.COUNT + 1;
            V_EDI_KEY(V_IDX).DIVISION_ID  := R.DIVISION_ID;
            V_EDI_KEY(V_IDX).PROJECT_CODE := V_KEY_PROJECT;
            V_EDI_KEY(V_IDX).SCM_SITE_ID  := V_KEY_SITE;
            V_EDI_KEY(V_IDX).ITEM_ID      := V_KEY_ITEM;
            V_EDI_KEY(V_IDX).EDI_LT       := R.EDI_LT;
        END IF;
        -- 2026.10.08 POJ 81 EDI Leadtime 재배치 대상 키 수집 (END)
    END LOOP;
    -- 2026.10.08 POJ 81 EDI Leadtime 변경 시 MKT FCST EDI 측정 일자 재배치(AS-IS 와 같은 처리) (START)
    /* 저장한 81 행의 4키 중 당주 월요일 이후 EDI 측정의 기록 Leadtime(ATTRIBUTE8)이 새 Leadtime 과 다른 키만 대상
       대상 키는 EDI 측정 전체를 원래 일자(ATTRIBUTE7)에서 Leadtime 만큼 앞당긴 영업일로 옮기고, 같은 일자는 합산, 이력 기록 */
    V_W0_MONDAY := TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD');
    FOR K IN 1 .. V_EDI_KEY.COUNT LOOP
        SELECT NVL(V_EDI_KEY(K).EDI_LT, NVL(MAX(EDI_LT), 0))
          INTO V_EDI_LT
          FROM SCM_MST_SITE_ITEM
         WHERE DIVISION_ID  = V_EDI_KEY(K).DIVISION_ID
           AND PROJECT_CODE = V_EDI_KEY(K).PROJECT_CODE
           AND SCM_SITE_ID  = V_EDI_KEY(K).SCM_SITE_ID
           AND ITEM_ID      = V_EDI_KEY(K).ITEM_ID;
        SELECT COUNT(*)
          INTO V_CNT
          FROM DM_PLN_MKT_FCST
         WHERE MEASURE IN ('CUST_FCST_EDI', 'Immidiate', 'Planning_Forecast', 'Commercial_Agreement', 'Firm_Temp', 'Manumacturing_Material_Temp', 'Material_Temp', 'Backorder')
           AND DIVISION_ID       = V_EDI_KEY(K).DIVISION_ID
           AND PROJECT_CODE      = V_EDI_KEY(K).PROJECT_CODE
           AND SCM_SITE_ID       = V_EDI_KEY(K).SCM_SITE_ID
           AND ITEM_ID           = V_EDI_KEY(K).ITEM_ID
           AND YYYYMMDD         >= V_W0_MONDAY
           AND TO_NUMBER(ATTRIBUTE8) <> V_EDI_LT;
        IF V_CNT > 0 THEN
            /* 원래 행(이력용) — 일자는 옮길 일자 */
            SELECT DIVISION_ID
                 , PROJECT_CODE
                 , SCM_SITE_ID
                 , ITEM_ID
                 , DOM_EXP
                 , FCST_TYPE
                 , INCOTERMS
                 , MEASURE
                 , PLANT_SITE_ID
                 , TO_CHAR(FN_NEXT_WORK_DAY(TO_DATE(NVL(ATTRIBUTE7, YYYYMMDD), 'YYYYMMDD'), V_EDI_LT * -1), 'YYYYMMDD')
                 , QTY
                 , CREATED_BY
                 , CREATION_DATE
                 , P_USER_ID
                 , SYSDATE
                 , ATTRIBUTE1
                 , ATTRIBUTE2
                 , ATTRIBUTE3
                 , ATTRIBUTE4
                 , ATTRIBUTE5
                 , ATTRIBUTE6
                 , ATTRIBUTE7
                 , TO_CHAR(V_EDI_LT)
                 , ATTRIBUTE9
                 , ATTRIBUTE10
                 , ATTRIBUTE11
              BULK COLLECT INTO V_EDI_ROW
              FROM DM_PLN_MKT_FCST
             WHERE MEASURE IN ('CUST_FCST_EDI', 'Immidiate', 'Planning_Forecast', 'Commercial_Agreement', 'Firm_Temp', 'Manumacturing_Material_Temp', 'Material_Temp', 'Backorder')
               AND DIVISION_ID   = V_EDI_KEY(K).DIVISION_ID
               AND PROJECT_CODE  = V_EDI_KEY(K).PROJECT_CODE
               AND SCM_SITE_ID   = V_EDI_KEY(K).SCM_SITE_ID
               AND ITEM_ID       = V_EDI_KEY(K).ITEM_ID
               AND YYYYMMDD     >= V_W0_MONDAY;
            /* 옮길 일자 기준 합산 행(토 · 일 수요가 같은 평일로 모이면 합산) */
            SELECT DIVISION_ID
                 , PROJECT_CODE
                 , SCM_SITE_ID
                 , ITEM_ID
                 , DOM_EXP
                 , FCST_TYPE
                 , INCOTERMS
                 , MEASURE
                 , PLANT_SITE_ID
                 , TO_CHAR(FN_NEXT_WORK_DAY(TO_DATE(NVL(ATTRIBUTE7, YYYYMMDD), 'YYYYMMDD'), V_EDI_LT * -1), 'YYYYMMDD')
                 , SUM(QTY)
                 , MAX(CREATED_BY)
                 , MAX(CREATION_DATE)
                 , P_USER_ID
                 , SYSDATE
                 , MAX(ATTRIBUTE1)
                 , MAX(ATTRIBUTE2)
                 , MAX(ATTRIBUTE3)
                 , MAX(ATTRIBUTE4)
                 , MAX(ATTRIBUTE5)
                 , MAX(ATTRIBUTE6)
                 , MAX(ATTRIBUTE7)
                 , TO_CHAR(V_EDI_LT)
                 , MAX(ATTRIBUTE9)
                 , MAX(ATTRIBUTE10)
                 , MAX(ATTRIBUTE11)
              BULK COLLECT INTO V_EDI_GRP
              FROM DM_PLN_MKT_FCST
             WHERE MEASURE IN ('CUST_FCST_EDI', 'Immidiate', 'Planning_Forecast', 'Commercial_Agreement', 'Firm_Temp', 'Manumacturing_Material_Temp', 'Material_Temp', 'Backorder')
               AND DIVISION_ID   = V_EDI_KEY(K).DIVISION_ID
               AND PROJECT_CODE  = V_EDI_KEY(K).PROJECT_CODE
               AND SCM_SITE_ID   = V_EDI_KEY(K).SCM_SITE_ID
               AND ITEM_ID       = V_EDI_KEY(K).ITEM_ID
               AND YYYYMMDD     >= V_W0_MONDAY
             GROUP BY DIVISION_ID
                    , PROJECT_CODE
                    , SCM_SITE_ID
                    , ITEM_ID
                    , DOM_EXP
                    , FCST_TYPE
                    , INCOTERMS
                    , MEASURE
                    , PLANT_SITE_ID
                    , TO_CHAR(FN_NEXT_WORK_DAY(TO_DATE(NVL(ATTRIBUTE7, YYYYMMDD), 'YYYYMMDD'), V_EDI_LT * -1), 'YYYYMMDD');
            /* 원래 일자 삭제 */
            DELETE
              FROM DM_PLN_MKT_FCST
             WHERE MEASURE IN ('CUST_FCST_EDI', 'Immidiate', 'Planning_Forecast', 'Commercial_Agreement', 'Firm_Temp', 'Manumacturing_Material_Temp', 'Material_Temp', 'Backorder')
               AND DIVISION_ID   = V_EDI_KEY(K).DIVISION_ID
               AND PROJECT_CODE  = V_EDI_KEY(K).PROJECT_CODE
               AND SCM_SITE_ID   = V_EDI_KEY(K).SCM_SITE_ID
               AND ITEM_ID       = V_EDI_KEY(K).ITEM_ID
               AND YYYYMMDD     >= V_W0_MONDAY;
            /* 옮길 일자에 이미 있는 EDI 측정 삭제(기본키 충돌 방지) */
            FORALL I IN 1 .. V_EDI_GRP.COUNT
                DELETE
                  FROM DM_PLN_MKT_FCST
                 WHERE MEASURE IN ('CUST_FCST_EDI', 'Immidiate', 'Planning_Forecast', 'Commercial_Agreement', 'Firm_Temp', 'Manumacturing_Material_Temp', 'Material_Temp', 'Backorder')
                   AND DIVISION_ID   = V_EDI_GRP(I).DIVISION_ID
                   AND PROJECT_CODE  = V_EDI_GRP(I).PROJECT_CODE
                   AND SCM_SITE_ID   = V_EDI_GRP(I).SCM_SITE_ID
                   AND ITEM_ID       = V_EDI_GRP(I).ITEM_ID
                   AND DOM_EXP       = V_EDI_GRP(I).DOM_EXP
                   AND FCST_TYPE     = V_EDI_GRP(I).FCST_TYPE
                   AND INCOTERMS     = V_EDI_GRP(I).INCOTERMS
                   AND PLANT_SITE_ID = V_EDI_GRP(I).PLANT_SITE_ID
                   AND YYYYMMDD      = V_EDI_GRP(I).YYYYMMDD;
            FORALL I IN 1 .. V_EDI_GRP.COUNT
                INSERT INTO DM_PLN_MKT_FCST
                     ( DIVISION_ID
                     , PROJECT_CODE
                     , SCM_SITE_ID
                     , ITEM_ID
                     , DOM_EXP
                     , FCST_TYPE
                     , INCOTERMS
                     , MEASURE
                     , PLANT_SITE_ID
                     , YYYYMMDD
                     , QTY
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
                VALUES
                     ( V_EDI_GRP(I).DIVISION_ID
                     , V_EDI_GRP(I).PROJECT_CODE
                     , V_EDI_GRP(I).SCM_SITE_ID
                     , V_EDI_GRP(I).ITEM_ID
                     , V_EDI_GRP(I).DOM_EXP
                     , V_EDI_GRP(I).FCST_TYPE
                     , V_EDI_GRP(I).INCOTERMS
                     , V_EDI_GRP(I).MEASURE
                     , V_EDI_GRP(I).PLANT_SITE_ID
                     , V_EDI_GRP(I).YYYYMMDD
                     , V_EDI_GRP(I).QTY
                     , V_EDI_GRP(I).CREATED_BY
                     , V_EDI_GRP(I).CREATION_DATE
                     , V_EDI_GRP(I).LAST_UPDATED_BY
                     , V_EDI_GRP(I).LAST_UPDATE_DATE
                     , V_EDI_GRP(I).ATTRIBUTE1
                     , V_EDI_GRP(I).ATTRIBUTE2
                     , V_EDI_GRP(I).ATTRIBUTE3
                     , V_EDI_GRP(I).ATTRIBUTE4
                     , V_EDI_GRP(I).ATTRIBUTE5
                     , V_EDI_GRP(I).ATTRIBUTE6
                     , V_EDI_GRP(I).ATTRIBUTE7
                     , V_EDI_GRP(I).ATTRIBUTE8
                     , V_EDI_GRP(I).ATTRIBUTE9
                     , V_EDI_GRP(I).ATTRIBUTE10 );
            /* MKT FCST 이력 — 원래 행마다 1행 */
            FORALL I IN 1 .. V_EDI_ROW.COUNT
                INSERT INTO DM_PLN_MKT_FCST_H
                     ( DIVISION_ID
                     , HISTORY_SEQ
                     , PROJECT_CODE
                     , SCM_SITE_ID
                     , ITEM_ID
                     , DOM_EXP
                     , FCST_TYPE
                     , INCOTERMS
                     , MEASURE
                     , PLANT_SITE_ID
                     , YYYYMMDD
                     , QTY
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
                VALUES
                     ( V_EDI_ROW(I).DIVISION_ID
                     , SEQ1_DM_PLN_MKT_FCST_H.NEXTVAL
                     , V_EDI_ROW(I).PROJECT_CODE
                     , V_EDI_ROW(I).SCM_SITE_ID
                     , V_EDI_ROW(I).ITEM_ID
                     , V_EDI_ROW(I).DOM_EXP
                     , V_EDI_ROW(I).FCST_TYPE
                     , V_EDI_ROW(I).INCOTERMS
                     , V_EDI_ROW(I).MEASURE
                     , V_EDI_ROW(I).PLANT_SITE_ID
                     , V_EDI_ROW(I).YYYYMMDD
                     , V_EDI_ROW(I).QTY
                     , V_EDI_ROW(I).CREATED_BY
                     , V_EDI_ROW(I).CREATION_DATE
                     , V_EDI_ROW(I).LAST_UPDATED_BY
                     , V_EDI_ROW(I).LAST_UPDATE_DATE
                     , V_EDI_ROW(I).ATTRIBUTE1
                     , V_EDI_ROW(I).ATTRIBUTE2
                     , V_EDI_ROW(I).ATTRIBUTE3
                     , V_EDI_ROW(I).ATTRIBUTE4
                     , V_EDI_ROW(I).ATTRIBUTE5
                     , V_EDI_ROW(I).ATTRIBUTE6
                     , V_EDI_ROW(I).ATTRIBUTE7
                     , V_EDI_ROW(I).ATTRIBUTE8
                     , V_EDI_ROW(I).ATTRIBUTE9
                     , V_EDI_ROW(I).ATTRIBUTE10 );
        END IF;
    END LOOP;
    -- 2026.10.08 POJ 81 EDI Leadtime 변경 시 MKT FCST EDI 측정 일자 재배치(AS-IS 와 같은 처리) (END)
    -- [2026-09-30 / POJ] 최종 부서를 SCM_MST_SITE.ETL_DEPT_ID 에 반영 — 이번 저장이 다룬 사이트만
    UPDATE SCM_MST_SITE A
       SET A.ETL_DEPT_ID      = ( SELECT MAX(B.DEPT_ID)
                                    FROM SCM_MST_SITE_ITEM B
                                   WHERE B.DIVISION_ID = A.DIVISION_ID
                                     AND B.SCM_SITE_ID = A.SCM_SITE_ID
                                     AND B.VALID_YN    = 'Y'
                                     AND B.DEPT_ID IS NOT NULL )
         , A.LAST_UPDATED_BY  = P_USER_ID
         , A.LAST_UPDATE_DATE = SYSDATE
     WHERE EXISTS ( SELECT 1
                      FROM SCM_MST_SITE_ITEM B
                     WHERE B.DIVISION_ID = A.DIVISION_ID
                       AND B.SCM_SITE_ID = A.SCM_SITE_ID
                       AND B.VALID_YN    = 'Y'
                       AND B.DEPT_ID IS NOT NULL )
       -- 2026.10.16 KBJ 부서가 실제로 바뀌는 사이트만 갱신한다 — 같은 값이면 최종 변경자 · 일시를 덮지 않는다(AS-IS 는 사이트 원장을 갱신하지 않음)
       AND NVL(A.ETL_DEPT_ID, '/') <> NVL(( SELECT MAX(B.DEPT_ID)
                                              FROM SCM_MST_SITE_ITEM B
                                             WHERE B.DIVISION_ID = A.DIVISION_ID
                                               AND B.SCM_SITE_ID = A.SCM_SITE_ID
                                               AND B.VALID_YN    = 'Y'
                                               AND B.DEPT_ID IS NOT NULL ), '/')
       AND ( A.DIVISION_ID, A.SCM_SITE_ID ) IN
           ( SELECT TRIM(C.DIVISION_ID), TRIM(C.SCM_SITE_ID)
               FROM JSON_TABLE( P_DATA, '$[*]'
                      COLUMNS ( DIVISION_ID VARCHAR2(30) PATH '$.DIVISION_ID'
                              , SCM_SITE_ID VARCHAR2(30) PATH '$.SCM_SITE_ID' ) ) C );
    -- 2026.10.09 POJ 81 저장분 ERP 사이트 · 모델 인터페이스 전송(AS-IS 와 같음) (START)
    /* AS-IS : 저장한 행에 81 이 있으면 저장 트랜잭션 안에서 전송 프로시저 호출 — 전송 프로시저가 확정까지 하므로 마지막 확정 바로 앞 */
    IF V_EDI_KEY.COUNT > 0 THEN
--      PR_DM_XIF_ERP_SITE_ITEM_S(V_XIF_CURSOR);    -- 2026.11.04 POJ ERP 사이트 · 모델 인터페이스 전송 호출 막음
        DELETE FROM GT_DXES_XIF_ERP_SITE_ITEM;
    END IF;
    -- 2026.10.09 POJ 81 저장분 ERP 사이트 · 모델 인터페이스 전송(AS-IS 와 같음) (END)
    COMMIT;
    OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT
        FROM DUAL;
EXCEPTION
    WHEN EX_BIZ_EX THEN
        ROLLBACK;
        OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE, V_ERR_MSG AS MSG, '0' AS EVENT
            FROM DUAL;
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE_APPLICATION_ERROR(
            -20001,
            '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
            ' / SQLERRM=' || SQLERRM ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || '-'
        );
END P_DMF0005_01_SAVE_SALES_SITE_MODEL_PRODUCTION;