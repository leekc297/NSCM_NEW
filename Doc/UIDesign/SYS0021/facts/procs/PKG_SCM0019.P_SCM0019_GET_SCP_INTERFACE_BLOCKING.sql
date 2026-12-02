PROCEDURE P_SCM0019_GET_SCP_INTERFACE_BLOCKING
    (
        P_DIVISION_ID     IN  VARCHAR2
      , P_FROM_YYYYMMDD   IN  VARCHAR2
      , P_TO_YYYYMMDD     IN  VARCHAR2
      , P_USER_ID         IN  VARCHAR2
      , P_MENU_ID         IN  VARCHAR2
      , O_RC1             OUT SYS_REFCURSOR
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    )
    IS
    /*
     * Program ID   : SCM0019_GET_SCP_INTERFACE_BLOCKING
     * Description  : Plan 타겟 설정 조회
     * Program History
     *===================================================================================================
     *   Date       In Charge		Description
     *===================================================================================================
     * 2019/01/25	hwyoon			Initial Release [PS02199094B] GSCM(DM/SCP) SM운영/유지보수
     * 2026.10.15   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
     */
        V_BUCKET_YYYYMMDD  VARCHAR2(8 CHAR);
        V_FROM_YYYYMMDD    VARCHAR2(8 CHAR);
        V_TO_YYYYMMDD      VARCHAR2(8 CHAR);
        V_DIV_ALL          VARCHAR2(1 CHAR);
    BEGIN
        V_FROM_YYYYMMDD   := REPLACE(SUBSTR(P_FROM_YYYYMMDD, 1, 8), '-');
        V_TO_YYYYMMDD     := REPLACE(SUBSTR(P_TO_YYYYMMDD, 1, 8), '-');
        V_BUCKET_YYYYMMDD := FN_GET_BUCKET_YYYYMMDD(0);

        SELECT DECODE(COUNT(1), 0, 'N', 'Y')
          INTO V_DIV_ALL
          FROM TABLE(FN_SPLITSTRING(P_DIVISION_ID, ','))
         WHERE UPPER(VALUE) = 'ALL'
           AND ROWNUM = 1;

        OPEN O_RC1 FOR
        SELECT DIVISION_ID
             , PLAN_START_YYYYMMDD
             , FP_TARGET_YN
             , MRP_TARGET_YN
             , DM_RTF_YN
          FROM SCP_PLN_INTERFACE_YN
         WHERE (V_DIV_ALL = 'Y' OR DIVISION_ID IN (SELECT UPPER(SA.VALUE)
                                                     FROM TABLE(FN_SPLITSTRING(P_DIVISION_ID, ',')) SA))
           AND PLAN_START_YYYYMMDD >= V_BUCKET_YYYYMMDD
           AND PLAN_START_YYYYMMDD >= V_FROM_YYYYMMDD
           AND PLAN_START_YYYYMMDD <= V_TO_YYYYMMDD
         ORDER BY DIVISION_ID
                , PLAN_START_YYYYMMDD;

        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE
             , 'SUCCESS' AS MSG
             , '0' AS EVENT
          FROM DUAL;
    END P_SCM0019_GET_SCP_INTERFACE_BLOCKING;