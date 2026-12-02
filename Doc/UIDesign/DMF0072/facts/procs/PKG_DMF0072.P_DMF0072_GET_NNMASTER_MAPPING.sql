PROCEDURE P_DMF0072_GET_NNMASTER_MAPPING
(
      P_DATA_TYPE_CODE    IN VARCHAR2--(10 CHAR)
    , P_DIVISION_ID       IN VARCHAR2--(30 CHAR)
    , P_DEPT_ID           IN VARCHAR2--(4000 CHAR)   --Department
    , P_END_CUSTOMER      IN VARCHAR2--(4000 CHAR)   --Endcustomer
    , P_SCM_SITE_ID       IN VARCHAR2--(30 CHAR)
    , P_PROJECT_CODE      IN VARCHAR2--(50 CHAR)
    , P_ITEM_ID           IN VARCHAR2--(50 CHAR)
    , P_USER_ID           IN VARCHAR2
    , P_MENU_ID           IN VARCHAR2

    , O_RC1               OUT SYS_REFCURSOR
    , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
/*=====================================================================================================================================================
* Program ID  : [DMF0072_GET_NNMASTER_MAPPING]
* Description : Procedure 작성 가이드
* Usage       : Procedure 작성 시 참조하세요!
* Parameter   :
*=====================================================================================================================================================
*  Date     In Charge   Description
*=====================================================================================================================================================
* 2024.04.02  KJJ     Initial Release
* 2024.08.14  KJJ     [PJ2024-50461] Team Mapping
* 2024.12.10  dsiol   [PJ2024-50647]자동차사업부 고객 수요 분석 기능 개선
* 2025.01.21  dsiol   [PJ2024-50647]자동차사업부 고객 수요 분석 기능 개선 * 2차배포
* 2025.09.16  JSSBAE    [E20250910-000974]_NN Mapping Master 컬럼 추가 요청

-- EXEC DMF0072_GET_NNMASTER_MAPPING          @p_data_type_code='ALL', @p_division_id='81', @p_dept_id='ALL', @p_end_customer='ALL', @p_scm_site_id='ALL', @p_project_code='', @p_item_id=''
-- EXEC DMF0072_GET_NNMASTER_MAPPING_20241210 @p_division_id='81', @p_dept_id='ALL', @p_end_customer='ALL', @p_scm_site_id='ALL', @p_project_code='', @p_item_id=''
*===================================================================================================================================================*/
AS
    -- EXCEPTION 처리 변수
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    V_LOG_TYPE      VARCHAR2(100 CHAR);
    V_LOG_MESSAGE   VARCHAR2(4000 CHAR);
    V_DESCRIPTION   VARCHAR2(4000 CHAR);
    N_LOG_COUNT     PLS_INTEGER := 0;
    D_EVENT_DATE    DATE := SYSDATE;
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := $$PLSQL_UNIT;

BEGIN

    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;

    OPEN O_RC1 FOR
    SELECT DATA_TYPE_CODE, DIVISION_ID, COMPANY_ID, END_CUSTOMER, UNLOADING_POINT
         , CUSTOMER_PLANT, SOLDTO_CODE, SHIPTO_CODE, SCM_SITE_ID, PROJECT_CODE
         , FCST_TYPE, INCOTERMS, DOM_EXP, CUSTOMER_ITEM_ID, ITEM_ID
         , MAPPING_ITEM_ID, MAPPING_ITEM_ID AS MAPPING_ITEM_ID_ORIGINAL, VALID_START_DATE, VALID_END_DATE, ACTIVE_YN
         , LAST_UPDATE_DATE, LAST_UPDATED_BY
         , DC_LEVEL --[E20250910-000974]_DC_LEVEL 추가
         , EDIT_YN
    FROM (
        SELECT M.DATA_TYPE_CODE, M.DIVISION_ID, M.COMPANY_ID, M.END_CUSTOMER, M.UNLOADING_POINT
             , M.CUSTOMER_PLANT, M.SOLDTO_CODE, M.SHIPTO_CODE, M.SCM_SITE_ID, M.PROJECT_CODE
             , M.FCST_TYPE, M.INCOTERMS, M.DOM_EXP, M.CUSTOMER_ITEM_ID, M.ITEM_ID
             , M.MAPPING_ITEM_ID, M.VALID_START_DATE, M.VALID_END_DATE, M.ACTIVE_YN
             , M.LAST_UPDATE_DATE, M.LAST_UPDATED_BY
             , NVL(M.DC_LEVEL, '') AS DC_LEVEL --[E20250910-000974]_DC_LEVEL 추가
             , EDY.EDIT_YN
        FROM SCM_MGR.DM_CUST_MODEL_MAPPING_M M
             INNER JOIN SCM_MGR.SCM_ADM_USER_MNU_EDIT_AUTH_V EDY
                  ON EDY.USER_ID = P_USER_ID
                 AND EDY.MNU_ID  = P_MENU_ID
                 AND EDY.UNIT_ID = M.DIVISION_ID
             INNER JOIN (
                 SELECT DIVISION_ID, SCM_SITE_ID, SITE_TYPE
                 FROM   SCM_MGR.SCM_MST_SITE
                 WHERE  VALID_YN = 'Y'
             ) C
                 ON  M.DIVISION_ID = C.DIVISION_ID
                 AND M.SCM_SITE_ID = C.SCM_SITE_ID
                 AND C.SITE_TYPE   = 'SALES'
             LEFT OUTER JOIN SCM_MGR.SCM_MST_SITE_ITEM SITE_ITEM
                 ON  M.DIVISION_ID  = SITE_ITEM.DIVISION_ID
                 AND M.PROJECT_CODE = SITE_ITEM.PROJECT_CODE
                 AND M.SCM_SITE_ID  = SITE_ITEM.SCM_SITE_ID
                 AND M.ITEM_ID      = SITE_ITEM.ITEM_ID
--           LEFT JOIN (
--               SELECT B.USER_ID, B.USER_NAME, B.USER_NAME_EN, B.DEPT_ID, C.DEPT_NAME_KO, C.UPPER_DEPT_ID
--               FROM   SCM_MGR.SCM_MST_SSO_USER_INFO B
--               INNER JOIN SCM_MST_SSO_DEPT_INFO C
--                   ON B.DEPT_ID = C.DEPT_ID
--           ) TEAM
--               ON TEAM.USER_ID = (SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(SITE_ITEM.OWNER, ',')) WHERE ROWNUM = 1)
             /* 부서 원천을 아이템 원장(SITE_ITEM.DEPT_ID)으로 변경. 부서 마스터는 주는 값이 없어 조인 제거 */
        WHERE M.DIVISION_ID = P_DIVISION_ID
          -- ── DATA_TYPE_CODE 분기 (UNION ALL 대신 인라인 조건; 단일 스캔 유지)
          AND M.DATA_TYPE_CODE = CASE WHEN P_DATA_TYPE_CODE = 'ALL' THEN M.DATA_TYPE_CODE ELSE P_DATA_TYPE_CODE END
          -- ── DEPT_ID 분기
--        AND CASE WHEN P_DEPT_ID = 'ALL' THEN 'ALL' ELSE TEAM.DEPT_ID END
--             IN ( SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(P_DEPT_ID,',')) P
--                   WHERE ( CASE WHEN P_DEPT_ID = 'ALL' THEN 'ALL' ELSE TEAM.DEPT_ID END) = P.TOKEN )
          AND CASE WHEN P_DEPT_ID = 'ALL' THEN 'ALL' ELSE SITE_ITEM.DEPT_ID END
               IN ( SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(P_DEPT_ID,',')) P
                     WHERE ( CASE WHEN P_DEPT_ID = 'ALL' THEN 'ALL' ELSE SITE_ITEM.DEPT_ID END) = P.TOKEN )
          -- ── END_CUSTOMER 분기
          AND CASE WHEN P_END_CUSTOMER = 'ALL' THEN 'ALL' ELSE M.END_CUSTOMER END
               IN ( SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(P_END_CUSTOMER,',')) P
                     WHERE ( CASE WHEN P_END_CUSTOMER = 'ALL' THEN 'ALL' ELSE M.END_CUSTOMER END) = P.TOKEN )
          -- ── SCM_SITE_ID 분기
          AND CASE WHEN P_SCM_SITE_ID = 'ALL' THEN 'ALL' ELSE M.SCM_SITE_ID END
               IN ( SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(P_SCM_SITE_ID,',')) P
                     WHERE ( CASE WHEN P_SCM_SITE_ID = 'ALL' THEN 'ALL' ELSE M.SCM_SITE_ID END) = P.TOKEN )
          -- ── PROJECT_CODE 분기
          AND (P_PROJECT_CODE IS NULL
               OR
               P_PROJECT_CODE IS NOT NULL AND UPPER(M.PROJECT_CODE) IN ( SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_PROJECT_CODE),',')) P)
               OR
              (EXISTS (SELECT 1 FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_PROJECT_CODE),',')) P WHERE UPPER(M.PROJECT_CODE) LIKE '%' || UPPER(P.TOKEN) ||'%'))
              )--260820 조회조건 Upper 처리
          -- ── ITEM_ID 분기
          AND (P_ITEM_ID IS NULL
               OR
               P_ITEM_ID IS NOT NULL AND UPPER(M.ITEM_ID) IN ( SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_ITEM_ID),',')) P)
               OR
              (EXISTS (SELECT 1 FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(UPPER(P_ITEM_ID),',')) P WHERE UPPER(M.ITEM_ID) LIKE '%' || UPPER(P.TOKEN) ||'%'))
              )--260820 조회조건 Upper 처리
    ) A
    GROUP BY DIVISION_ID, COMPANY_ID, DATA_TYPE_CODE, END_CUSTOMER, UNLOADING_POINT
           , CUSTOMER_PLANT, SOLDTO_CODE, SHIPTO_CODE, PROJECT_CODE, SCM_SITE_ID
           , FCST_TYPE, INCOTERMS, DOM_EXP, CUSTOMER_ITEM_ID, ITEM_ID
           , MAPPING_ITEM_ID, ACTIVE_YN, VALID_START_DATE, VALID_END_DATE
           , LAST_UPDATE_DATE, LAST_UPDATED_BY, DC_LEVEL  --[E20250910-000974]_DC_LEVEL 추가
           , EDIT_YN
    -- 2026.10.20 POJ 조회 정렬 대소문자 무시(AS-IS MSSQL 정렬과 동일, 공통규칙 R10) (START)
--    ORDER BY DIVISION_ID, DATA_TYPE_CODE, COMPANY_ID, END_CUSTOMER, UNLOADING_POINT
--           , CUSTOMER_PLANT, SOLDTO_CODE, SHIPTO_CODE, SCM_SITE_ID, PROJECT_CODE
--           , FCST_TYPE, INCOTERMS, DOM_EXP, CUSTOMER_ITEM_ID, ITEM_ID;
    ORDER BY UPPER(DIVISION_ID), UPPER(DATA_TYPE_CODE), UPPER(COMPANY_ID), UPPER(END_CUSTOMER), UPPER(UNLOADING_POINT)
           , UPPER(CUSTOMER_PLANT), UPPER(SOLDTO_CODE), UPPER(SHIPTO_CODE), UPPER(SCM_SITE_ID), UPPER(PROJECT_CODE)
           , UPPER(FCST_TYPE), UPPER(INCOTERMS), UPPER(DOM_EXP), UPPER(CUSTOMER_ITEM_ID), UPPER(ITEM_ID);
    -- 2026.10.20 POJ 조회 정렬 대소문자 무시 (END)

    -- 결과코드 반환
    OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;

        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_DATA_TYPE_CODE' VALUE P_DATA_TYPE_CODE,
            'P_DIVISION_ID'    VALUE P_DIVISION_ID,
            'P_DEPT_ID'        VALUE P_DEPT_ID,
            'P_END_CUSTOMER'   VALUE P_END_CUSTOMER,
            'P_SCM_SITE_ID'    VALUE P_SCM_SITE_ID,
            'P_PROJECT_CODE'   VALUE P_PROJECT_CODE,
            'P_ITEM_ID'        VALUE P_ITEM_ID,
            'P_USER_ID'        VALUE P_USER_ID,
            'P_MENU_ID'        VALUE P_MENU_ID
        );
        V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE,
                V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );

END P_DMF0072_GET_NNMASTER_MAPPING;