PROCEDURE P_DMF0004_GET_SALES_SITE_DATA(
        P_DIVISION_ID        IN VARCHAR2,
        P_END_CUSTOMER       IN VARCHAR2,
        P_SCM_SITE_ID        IN VARCHAR2,
        P_ACTIVE_FLAG        IN VARCHAR2,
        P_SOLDTO_CUSTOMER    IN VARCHAR2,
        P_USER_ID            IN VARCHAR2,
        P_MENU_ID            IN VARCHAR2,
        o_rc1                OUT SYS_REFCURSOR,
        O_RESULT_CURSOR    OUT SYS_REFCURSOR
)
/*
 * Program ID   : P_DMF0004_GET_SALES_SITE_DATA
 * Description  : P_DMF0004_GET_SALES_SITE_DATA
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2026.03.09   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 * 2026.10.08   POJ            사이트·국가·도시 코드를 대소문자 무시로 연결(AS-IS 와 같은 비교 규칙)
 * 2026.11.22	ZIONEX		[PJ202650304] 정상 종료 END 로그 추가 (장기수행 감시 오탐 방지)
 */
IS
    V_GROUP_ID VARCHAR2(50) := '';
    V_ERR_MSG       VARCHAR2(4000);
    V_ROW_CNT	      NUMBER := 0;
    V_SQL_CODE      VARCHAR2(100 CHAR);
BEGIN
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
    OPEN o_rc1 FOR
    SELECT S.DIVISION_ID,
           CASE WHEN S.DIVISION_ID = '40' THEN 'acer' ELSE S.END_CUSTOMER END AS END_CUSTOMER,
           S.SOLDTO_CUSTOMER,
           C.SOLDTO_CODE AS REP_SOLDTO_CODE,
           C.SHIPTO_CODE AS REP_SHIPTO_CODE,
           S.COUNTRY,
           CO.COUNTRY_NAME,
           S.CITY,
           CT.CITY_NAME,
           S.SCM_SITE_ID,
           S.COMPANY_ID,
           S.SITE_DESCRIPTION,
           S.ATTRIBUTE3 AS DISTRIBUTION_CHANNEL,
           S.VMI_YN,
           S.VALID_YN,
           S.LAST_UPDATED_BY,
           S.LAST_UPDATE_DATE,
           S.ATTRIBUTE2 AS SHIP_PLAN_AUTO,
           S.ATTRIBUTE5
         , CASE WHEN V_GROUP_ID = 'ADMIN'
                THEN 'Y' ELSE 'N' END AS EDIT_FLAG
          FROM SCM_MST_SITE S
          , SCM_MST_SITE_CUSTOMER C
          , SCM_MST_COUNTRY CO
          , SCM_MST_CITY CT
         WHERE S.SITE_TYPE = 'SALES'
         AND S.DIVISION_ID = P_DIVISION_ID
         AND S.DIVISION_ID = C.DIVISION_ID(+)
         --AND S.SCM_SITE_ID = C.SCM_SITE_ID(+)
         AND UPPER(S.SCM_SITE_ID) = UPPER(C.SCM_SITE_ID(+))          -- 2026.10.08 POJ
         AND C.REP_YN(+) = 'Y'
         AND C.VALID_YN(+) = 'Y'
         --AND S.COUNTRY = CO.COUNTRY(+)
         AND UPPER(S.COUNTRY) = UPPER(CO.COUNTRY(+))                 -- 2026.10.08 POJ
         --AND S.COUNTRY = CT.COUNTRY(+)
         AND UPPER(S.COUNTRY) = UPPER(CT.COUNTRY(+))                 -- 2026.10.08 POJ
         --AND S.CITY = CT.CITY(+)
         AND UPPER(S.CITY) = UPPER(CT.CITY(+))                       -- 2026.10.08 POJ
         AND (P_END_CUSTOMER = 'ALL' OR S.END_CUSTOMER IN (SELECT VALUE FROM TABLE(SCM_MGR.FN_SPLITSTRING(P_END_CUSTOMER, ','))))
         AND (P_SCM_SITE_ID = 'ALL' OR S.SCM_SITE_ID IN (SELECT VALUE FROM TABLE(SCM_MGR.FN_SPLITSTRING(P_SCM_SITE_ID, ','))))
         AND (P_ACTIVE_FLAG = 'ALL' OR S.VALID_YN IN (SELECT VALUE FROM TABLE(SCM_MGR.FN_SPLITSTRING(P_ACTIVE_FLAG, ','))))
         AND (P_SOLDTO_CUSTOMER = 'ALL' OR S.SOLDTO_CUSTOMER IN (SELECT VALUE FROM TABLE(SCM_MGR.FN_SPLITSTRING(P_SOLDTO_CUSTOMER, ','))))
     -- ORDER BY S.DIVISION_ID, S.SCM_SITE_ID
     ORDER BY S.DIVISION_ID
            , CASE WHEN S.DIVISION_ID = '40' THEN NULL
                   ELSE UPPER(TRANSLATE(S.END_CUSTOMER, '_-', '/'))
               END NULLS FIRST
            , CASE WHEN S.DIVISION_ID = '40' THEN NULL
                   ELSE S.END_CUSTOMER
               END NULLS FIRST
            , UPPER(TRANSLATE(S.SITE_DESCRIPTION, '_-', '/')) NULLS FIRST
            , S.SITE_DESCRIPTION NULLS FIRST
            , UPPER(TRANSLATE(S.SCM_SITE_ID, '_-', '/'))
            , S.SCM_SITE_ID
     ;
     V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
     OPEN O_RESULT_CURSOR FOR
          SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_ERR_MSG    := SQLERRM;
        RAISE_APPLICATION_ERROR(-20001,
        '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
        ' / SQLERRM=' || V_ERR_MSG ||
        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
        ' / PARAMS=' || '-' );
END P_DMF0004_GET_SALES_SITE_DATA;