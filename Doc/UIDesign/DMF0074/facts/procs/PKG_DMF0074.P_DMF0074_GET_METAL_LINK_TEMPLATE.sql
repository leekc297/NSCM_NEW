PROCEDURE P_DMF0074_GET_METAL_LINK_TEMPLATE
(
    P_DIVISION_ID   IN  VARCHAR2,
    P_USER_ID       IN  VARCHAR2,
    P_MENU_ID       IN  VARCHAR2,
    O_RC1           OUT SYS_REFCURSOR,
    O_RESULT_CURSOR OUT SYS_REFCURSOR
)
/*===================================================================================================
 * Program ID  : [DMF0074_GET_METAL_LINK_TEMPLATE]
 * Description  : 각 사업부 별 업로드에 맞는 템플릿 데이터 조회

 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 2024.07.17   KJJ     [PJ2024-50244]SCM DM 고객수요관리 고도화 및 개선 - 최초 작성
 2024.09.18   KJJ     [PJ2024-50461] Team Mapping 로직 변경 - Sales Site Project Model 의 Owner 팀 적용(40번 사업부와 동일. 81, 81_JV, 82 사업부 적용)
 2024.10.02   KJJ     [PJ2024-50461] 기능개선-  업로드 대상은 '제품(P)'만 해당
 2024.10.04   KJJ     [PJ2024-50461] 기능개선-  당주가 아니라 최신의 버전으로 처리함
 2024.10.15   KJJ     [PJ2024-50461] 기능개선-  업로드 대상 로직 수정
 2024.10.23   KJJ     [PJ2024-50611] 소형 이동계획 확산

--EXEC DMF0074_GET_METAL_LINK_TEMPLATE '82'
 ===================================================================================================*/
IS
    V_PROGRAM_NAME  VARCHAR2(200 CHAR);
    V_LOG_TYPE      VARCHAR2(30  CHAR);
    N_LOG_COUNT     NUMBER           := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500  CHAR);
    D_EVENT_DATE    DATE;
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(20   CHAR);
    V_SQL_ERRMSG    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
BEGIN
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    ELSE
        V_PROGRAM_NAME := $$PLSQL_UNIT;
    END IF;

    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

    -- #TEMP_VERSION_NO, #rtntmp → CTE(WITH절) 로 변환 (일회성 소규모 임시테이블)
    OPEN O_RC1 FOR
    WITH TEMP_VERSION_NO AS (
        --[PJ2024-50461]DIV별 최신 버전
        SELECT
            --[PJ2024-50461]조회시 * 가져오지 말고 구체적 필드 표시START
            A.DIVISION_ID
          , A.VERSION_NO
          , A.YYYYMMDD
            --[PJ2024-50461]조회시 * 가져오지 말고 구체적 필드 표시END
          , B.BASIS_YYYYMM AS YYYYMM
            --[PJ2024-50461]날짜조작 데이터 변수로 처리 START
            --[E20260825-DATECONV] FN_NEXT_DAY 파라미터는 DATE — VARCHAR2 암묵 변환은 세션 NLS_DATE_FORMAT 의존
            --  (클라우드 BE 'DD-MON-RR' 세션에서 ORA-01861 — 명시 TO_DATE 선행. 동일 PKG L1022~1026 기적용 패턴)
          , CASE WHEN B.BASIS_YYYYMM > TO_CHAR(SCM_MGR.FN_NEXT_DAY(TO_DATE(A.YYYYMMDD, 'YYYYMMDD'), 'MON') - 7, 'YYYYMM')
                 THEN TO_CHAR(ADD_MONTHS(TO_DATE(B.BASIS_YYYYMM || '01', 'YYYYMMDD'), -1), 'YYYYMMDD')
                 ELSE B.BASIS_YYYYMM || '01'
            END AS RESULT_FROM
          , TO_CHAR(SCM_MGR.FN_NEXT_DAY(TO_DATE(A.YYYYMMDD, 'YYYYMMDD'), 'MON') - 7, 'YYYYMMDD')       AS RESULT_TO  --[E20260825-DATECONV]
          , TO_CHAR(SCM_MGR.FN_NEXT_DAY(TO_DATE(A.YYYYMMDD, 'YYYYMMDD'), 'MON') - 7 + (52 * 7) - 1, 'YYYYMMDD') AS PLAN_TO  --[E20260825-DATECONV]
            --[PJ2024-50611]날짜조작 데이터 변수로 처리 END
        FROM (
            SELECT DIVISION_ID, MAX(VERSION_NO) AS VERSION_NO, MAX(YYYYMMDD) AS YYYYMMDD
            FROM   SCM_MGR.DM_MST_VERSION
            WHERE  DIVISION_ID  = P_DIVISION_ID
            AND    VERSION_TYPE = 'SP_W'
            --[MRFPARITY 2026-08-18] AS-IS 파리티 복원 — 변환 원본에서 이 줄은 **주석**이다
            --  (To-be_v2_converted/06_Packages/04_Package_PKG_DMF0074.sql:688 `--AND NVL(ATTRIBUTE7,'') = 'Y'`).
            --  활성화하면 금주 SP_W 는 전 division ATTRIBUTE7=NULL 이라 과거 MRF='Y' 버전으로 밀리고,
            --  81/82 는 그 버전의 원장이 0행이라 템플릿 0건 → MSG00656 안내가 뜬다(사용자 신고).
            --  형제 화면 PKG_DMF0020 L2697 도 동일하게 주석 유지. UPLOAD 쪽 적재 조건은 원본대로 활성 유지.
            --[2026-10-12] KBJ AS-IS 운영 원문(2026-09-17 추출, `AND ISNULL(ATTRIBUTE7,'N') = 'Y'`)과 같은 패키지의 업로드 검증
            --  (P_DMF0074_EXCEL_UPLOAD, NVL(ATTRIBUTE7,'N')='Y')에 맞춰 조건을 복원한다. 양식과 업로드가 같은 버전을 본다.
            AND    NVL(ATTRIBUTE7, 'N') = 'Y'
            GROUP BY DIVISION_ID
        ) A
        INNER JOIN SCM_MGR.SCM_SYS_CALENDAR_M B
               ON B.BASIS_YYYYMMDD = A.YYYYMMDD
    ),
    BASE_DATA AS (
        SELECT
            SP.DIVISION_ID
            --[PJ2024-50461] Sales Site Project Model 의 Owner 팀 적용
            --,MS.DEPT_ID
            --, DI.DEPT_NAME_KO
          , TEAM.DEPT_ID
          , TEAM.DEPT_NAME_KO
            --[PJ2024-50461] Sales Site Project Model 의 Owner 팀 적용
          , CASE WHEN SP.DIVISION_ID = '40' THEN SP.PROJECT_CODE ELSE MS.END_CUSTOMER END AS END_CUSTOMER --[PJ2024-50611]소형일 경우 PROJECT_CODE로 비교. 나머지는 END_CUSTOMER로 비교
          , MP.PROJECT_CODE
          , MP.PROJECT_NAME
          , SP.ITEM_ID
          , SP.SCM_SITE_ID
          , CASE WHEN NVL(SP.CURRENCY, '@#@#@#') = '@#@#@#' THEN SI.CURRENCY ELSE SP.CURRENCY END AS CURRENCY --CURRENCY가 없을 경우 SSPM의 값을 가져옴
          , LUP.SEGMENT2 AS FCST_TYPE
        FROM SCM_MGR.DM_PLN_SALES_PLAN_C SP
        INNER JOIN SCM_MGR.SCM_MST_SITE MS
               ON MS.DIVISION_ID = SP.DIVISION_ID
              AND MS.SCM_SITE_ID = SP.SCM_SITE_ID
              AND MS.VALID_YN    = 'Y'
        INNER JOIN SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL LUP
               ON LUP.LOOKUP_TYPE = 'SALES_TYPE_CODE'
              AND LUP.VALID_YN    = 'Y'
              AND LUP.SEGMENT4   <> 'FREE' ----FCST_TYPE_NOT_FREE
              AND LUP.SEGMENT1    = SP.FCST_TYPE
        INNER JOIN SCM_MGR.SCM_MST_SITE_ITEM SI
               ON SI.DIVISION_ID  = SP.DIVISION_ID
              AND SI.PROJECT_CODE = SP.PROJECT_CODE
              AND SI.SCM_SITE_ID  = SP.SCM_SITE_ID
              AND SI.ITEM_ID      = SP.ITEM_ID
              AND SI.VALID_YN     = 'Y'
        --[PJ2024-50461]업로드 대상은 '제품(P)'만 해당START
        INNER JOIN SCM_MGR.DM_MST_ITEM_SINGLE_V SV
               ON SV.DIVISION_ID = SI.DIVISION_ID
              AND SV.ITEM_ID     = SI.ITEM_ID
              AND SV.ITEM_TYPE   = 'P' --'제품(P)'만 해당
        --[PJ2024-50461]업로드 대상은 '제품(P)'만 해당END
        --[PJ2024-50461]DIV별 최신버전 START
        INNER JOIN TEMP_VERSION_NO T_VER
               ON SP.DIVISION_ID = T_VER.DIVISION_ID
              AND SP.VERSION_NO  = T_VER.VERSION_NO
        --[PJ2024-50461]DIV별 최신버전 END
        --[PJ2024-50461] Sales Site Project Model 의 Owner 정보 조인 START
        -- AS-IS: LEFT JOIN (
            -- AS-IS: SELECT B.USER_ID, B.USER_NAME, B.USER_NAME_EN, B.DEPT_ID, C.DEPT_NAME_KO, C.UPPER_DEPT_ID
            -- AS-IS: FROM   SCM_MGR.SCM_MST_SSO_USER_INFO  B
            -- AS-IS: INNER JOIN SCM_MGR.SCM_MST_SSO_DEPT_INFO C ON B.DEPT_ID = C.DEPT_ID
        -- AS-IS: ) TEAM
               -- AS-IS: ON TEAM.USER_ID = TRIM(CASE WHEN INSTR(SI.OWNER, ',') > 0
                                           -- AS-IS: THEN SUBSTR(SI.OWNER, 1, INSTR(SI.OWNER, ',') - 1)
                                           -- AS-IS: ELSE SI.OWNER END)
        LEFT JOIN SCM_MGR.SCM_MST_SSO_DEPT_INFO TEAM
               ON TEAM.DEPT_ID = SI.DEPT_ID
        --[PJ2024-50461] Sales Site Project Model 의 Owner 정보 조인 END
        LEFT JOIN SCM_MGR.SCM_MST_PROJECT MP
               ON SP.DIVISION_ID = MP.DIVISION_ID
              AND CASE WHEN SP.DIVISION_ID = '40' THEN '' ELSE SP.PROJECT_CODE END = MP.PROJECT_CODE --[PJ2024-50611] 소형사업부는 PROJECT_CODE가 없으므로 빈값으로 조인
        INNER JOIN SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL LUP2 ----등록된 END CUSTOMER만 처리
               ON SP.DIVISION_ID  = LUP2.SEGMENT1
              AND LUP2.LOOKUP_TYPE = 'END_CUSTOMER'
              AND CASE WHEN SP.DIVISION_ID = '40' THEN SP.PROJECT_CODE ELSE MS.END_CUSTOMER END = LUP2.SEGMENT2 --[PJ2024-50611]소형일 경우 PROJECT_CODE로 비교. 나머지는 END_CUSTOMER로 비교
        WHERE SP.DIVISION_ID = P_DIVISION_ID
          AND SP.QTY        <> 0
          AND SP.MEASURE     = 'RTF_SYS_RP'
          --[PJ2024-50461]버전의 날짜로 처리 START
          AND SP.YYYYMMDD   >= T_VER.RESULT_TO
          AND SP.YYYYMMDD   <= T_VER.PLAN_TO
          --[PJ2024-50461]버전의 날짜로 처리 END
          --[PJ2024-50461]82번 사업부는 에너지 있는 모델만 추출 START
          AND (
                  (P_DIVISION_ID = '82' AND EXISTS (
                      SELECT 1 FROM SCM_MGR.SCM_MST_ITEM_SN MIS
                      WHERE  MIS.DIVISION_ID = '82'
                      AND    MIS.ITEM_ID     = SP.ITEM_ID
                      AND    NVL(MIS.ENERGE, '@#@#@#') <> '@#@#@#' --Energy가 있는 모델만
                      AND    MIS.ACTIVE_FLAG  = 'Y'
                  ))
              OR (P_DIVISION_ID <> '82')
              )
          --[PJ2024-50461]82번 사업부는 에너지 있는 모델만 추출 END
        UNION ALL
        SELECT
            SP.DIVISION_ID
            --[PJ2024-50461] Sales Site Project Model 의 Owner 팀 적용
            --,MS.DEPT_ID
            --, DI.DEPT_NAME_KO
          , TEAM.DEPT_ID
          , TEAM.DEPT_NAME_KO
            --[PJ2024-50461] Sales Site Project Model 의 Owner 팀 적용
          , CASE WHEN SP.DIVISION_ID = '40' THEN SP.PROJECT_CODE ELSE MS.END_CUSTOMER END AS END_CUSTOMER --[PJ2024-50611]소형일 경우 PROJECT_CODE로 비교. 나머지는 END_CUSTOMER로 비교
          , MP.PROJECT_CODE
          , MP.PROJECT_NAME
          , SP.ITEM_ID
          , SP.SCM_SITE_ID
          , CASE WHEN NVL(SP.CURRENCY, '@#@#@#') = '@#@#@#' THEN SI.CURRENCY ELSE SP.CURRENCY END AS CURRENCY --CURRENCY가 없을 경우 SSPM의 값을 가져옴
          , LUP.SEGMENT2 AS FCST_TYPE
        FROM SCM_MGR.DM_PLN_SALES_PLAN_RESULT_C SP
        INNER JOIN SCM_MGR.SCM_MST_SITE MS
               ON MS.DIVISION_ID = SP.DIVISION_ID
              AND MS.SCM_SITE_ID = SP.SCM_SITE_ID
              AND MS.VALID_YN    = 'Y'
        INNER JOIN SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL LUP
               ON LUP.LOOKUP_TYPE = 'SALES_TYPE_CODE'
              AND LUP.VALID_YN    = 'Y'
              AND LUP.SEGMENT4   <> 'FREE' ----FCST_TYPE_NOT_FREE
              AND LUP.SEGMENT1    = SP.FCST_TYPE
        INNER JOIN SCM_MGR.SCM_MST_SITE_ITEM SI
               ON SI.DIVISION_ID  = SP.DIVISION_ID
              AND SI.PROJECT_CODE = SP.PROJECT_CODE
              AND SI.SCM_SITE_ID  = SP.SCM_SITE_ID
              AND SI.ITEM_ID      = SP.ITEM_ID
              AND SI.VALID_YN     = 'Y'
        --[PJ2024-50461]업로드 대상은 '제품(P)'만 해당START
        INNER JOIN SCM_MGR.DM_MST_ITEM_SINGLE_V SV
               ON SV.DIVISION_ID = SI.DIVISION_ID
              AND SV.ITEM_ID     = SI.ITEM_ID
              AND SV.ITEM_TYPE   = 'P' --'제품(P)'만 해당
        --[PJ2024-50461]업로드 대상은 '제품(P)'만 해당END
        --[PJ2024-50461]DIV별 최신버전 START
        INNER JOIN TEMP_VERSION_NO T_VER
               ON SP.DIVISION_ID = T_VER.DIVISION_ID
              AND SP.VERSION_NO  = T_VER.VERSION_NO
        --[PJ2024-50461]DIV별 최신버전 END
        --[PJ2024-50461] Sales Site Project Model 의 Owner 정보 조인 START
        -- AS-IS: LEFT JOIN (
            -- AS-IS: SELECT B.USER_ID, B.USER_NAME, B.USER_NAME_EN, B.DEPT_ID, C.DEPT_NAME_KO, C.UPPER_DEPT_ID
            -- AS-IS: FROM   SCM_MGR.SCM_MST_SSO_USER_INFO  B
            -- AS-IS: INNER JOIN SCM_MGR.SCM_MST_SSO_DEPT_INFO C ON B.DEPT_ID = C.DEPT_ID
        -- AS-IS: ) TEAM
               -- AS-IS: ON TEAM.USER_ID = TRIM(CASE WHEN INSTR(SI.OWNER, ',') > 0
                                           -- AS-IS: THEN SUBSTR(SI.OWNER, 1, INSTR(SI.OWNER, ',') - 1)
                                           -- AS-IS: ELSE SI.OWNER END)
        LEFT JOIN SCM_MGR.SCM_MST_SSO_DEPT_INFO TEAM
               ON TEAM.DEPT_ID = SI.DEPT_ID
        --[PJ2024-50461] Sales Site Project Model 의 Owner 정보 조인 END
        LEFT JOIN SCM_MGR.SCM_MST_PROJECT MP
               ON SP.DIVISION_ID = MP.DIVISION_ID
              AND CASE WHEN SP.DIVISION_ID = '40' THEN '' ELSE SP.PROJECT_CODE END = MP.PROJECT_CODE --[PJ2024-50611] 소형사업부는 PROJECT_CODE가 없으므로 빈값으로 조인
        INNER JOIN SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL LUP2 ----등록된 END CUSTOMER만 처리
               ON SP.DIVISION_ID  = LUP2.SEGMENT1
              AND LUP2.LOOKUP_TYPE = 'END_CUSTOMER'
              AND CASE WHEN SP.DIVISION_ID = '40' THEN SP.PROJECT_CODE ELSE MS.END_CUSTOMER END = LUP2.SEGMENT2 --[PJ2024-50611]소형일 경우 PROJECT_CODE로 비교. 나머지는 END_CUSTOMER로 비교
        WHERE SP.DIVISION_ID = P_DIVISION_ID
          AND SP.QTY        <> 0
          AND SP.MEASURE     = 'RTF_SYS_RP'
          --[PJ2024-50461]버전의 날짜로 처리 START
          AND SP.YYYYMMDD   >= T_VER.RESULT_FROM
          AND SP.YYYYMMDD    < T_VER.RESULT_TO
          --[PJ2024-50461]버전의 날짜로 처리 END
          --[PJ2024-50461]82번 사업부는 에너지 있는 모델만 추출 START
          AND (
                  (P_DIVISION_ID = '82' AND EXISTS (
                      SELECT 1 FROM SCM_MGR.SCM_MST_ITEM_SN MIS
                      WHERE  MIS.DIVISION_ID = '82'
                      AND    MIS.ITEM_ID     = SP.ITEM_ID
                      AND    NVL(MIS.ENERGE, '@#@#@#') <> '@#@#@#' --Energy가 있는 모델만
                      AND    MIS.ACTIVE_FLAG  = 'Y'
                  ))
              OR (P_DIVISION_ID <> '82')
              )
          --[PJ2024-50461]82번 사업부는 에너지 있는 모델만 추출 END
    )
    SELECT
        A.DIVISION_ID
        --[E20260825-DASHRM] 데이터 영역 '-' placeholder 44곳 제거 → 빈값 (사용자 지시 2026-08-25).
        --  FE 다운로드의 '-'→빈칸 치환은 no-op 로 무해. 그리드 표시도 빈칸.
      , ''    AS PLAN_YYYYMM --날짜는 빈칸으로 내려받게
      , A.DEPT_ID
      , A.DEPT_NAME_KO AS DEPT_NAME
      , A.END_CUSTOMER
      , A.PROJECT_CODE
      , A.PROJECT_NAME
      , A.ITEM_ID
      , 'Y'   AS METAL_LINK_YN
      , A.SCM_SITE_ID
      , A.CURRENCY
      , A.FCST_TYPE
      , 'N'   AS METAL_EXCEPTION_YN
      , ''    AS ENERGY
      , ''    AS APPLY_PRICE_TYPE_CODE1
      , ''    AS APPLY_PRICE_TYPE_CODE2
      , ''    AS APPLY_PRICE_TYPE_CODE3
      , ''    AS APPLY_PRICE_TYPE_CODE4
      , ''    AS APPLY_PRICE_TYPE_CODE5
      , ''    AS APPLY_PRICE_TYPE_CODE6
      , ''    AS APPLY_PRICE_TYPE_CODE7
      , ''    AS FROM_PERIOD1
      , ''    AS FROM_PERIOD2
      , ''    AS FROM_PERIOD3
      , ''    AS FROM_PERIOD4
      , ''    AS FROM_PERIOD5
      , ''    AS FROM_PERIOD6
      , ''    AS FROM_PERIOD7
      , ''    AS TO_PERIOD1
      , ''    AS TO_PERIOD2
      , ''    AS TO_PERIOD3
      , ''    AS TO_PERIOD4
      , ''    AS TO_PERIOD5
      , ''    AS TO_PERIOD6
      , ''    AS TO_PERIOD7
      , ''    AS CONTRACT_UNIT1
      , ''    AS CONTRACT_UNIT2
      , ''    AS CONTRACT_UNIT3
      , ''    AS CONTRACT_UNIT4
      , ''    AS CONTRACT_UNIT5
      , ''    AS CONTRACT_UNIT6
      , ''    AS CONTRACT_UNIT7
      , ''    AS METAL_APPLY1
      , ''    AS METAL_APPLY2
      , ''    AS METAL_APPLY3
      , ''    AS METAL_APPLY4
      , ''    AS METAL_APPLY5
      , ''    AS METAL_APPLY6
      , ''    AS METAL_APPLY7
      , ''    AS METAL_REQR1
      , ''    AS METAL_REQR2
      , ''    AS METAL_REQR3
      , ''    AS METAL_REQR4
      , ''    AS METAL_REQR5
      , ''    AS METAL_REQR6
      , ''    AS METAL_REQR7
      , EDY.EDIT_YN
    FROM BASE_DATA A
    INNER JOIN SCM_MGR.SCM_ADM_USER_MNU_EDIT_AUTH_V EDY
         ON EDY.USER_ID = P_USER_ID
        AND EDY.MNU_ID  = P_MENU_ID
        AND EDY.UNIT_ID = A.DIVISION_ID
    GROUP BY
        A.DIVISION_ID
      , A.DEPT_ID
      , A.DEPT_NAME_KO
      , A.END_CUSTOMER
      , A.PROJECT_CODE
      , A.PROJECT_NAME
      , A.ITEM_ID
      , A.SCM_SITE_ID
      , A.CURRENCY
      , A.FCST_TYPE
      , EDY.EDIT_YN;

    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, NULL AS EVENT FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_DIVISION_ID' VALUE P_DIVISION_ID
        );
        V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE,
                V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;
        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM='    || V_SQL_ERRMSG  ||
            ' / BACKTRACE='  || V_BACKTRACE   ||
            ' / PARAMS='     || V_PROC_INPUT
        );
END P_DMF0074_GET_METAL_LINK_TEMPLATE;