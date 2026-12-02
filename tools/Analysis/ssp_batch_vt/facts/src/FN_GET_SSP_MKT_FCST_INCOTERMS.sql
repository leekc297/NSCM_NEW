FUNCTION FN_GET_SSP_MKT_FCST_INCOTERMS
(
  P_DIVISION_ID     IN VARCHAR2
, P_FROM_SITE       IN VARCHAR2
, P_TO_SITE         IN VARCHAR2
, P_ITEM_ID         IN VARCHAR2
, P_PROJECT_CODE    IN VARCHAR2
, P_FCST_TYPE       IN VARCHAR2
, P_YYYYMMDD        IN VARCHAR2
)
RETURN VARCHAR2
IS
/*
 * Program ID   : [FN_GET_SSP_MKT_FCST_INCOTERMS]
 * Description  : Sales Site가 VMI인 경우 MKT FCST 에 입력된 INCOTERMS를 ERP에 I/F (SO Suggestion)
 *
 *
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.07.09   juhlee     Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트

 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
    V_INCOTERMS     VARCHAR2(100 CHAR);
BEGIN

    BEGIN
        SELECT INCOTERMS
          INTO V_INCOTERMS
          FROM (SELECT INCOTERMS
                  FROM DM_PLN_MKT_FCST
                 WHERE MEASURE = 'MKT_FCST'
                   AND DIVISION_ID = P_DIVISION_ID
                   AND PLANT_SITE_ID = P_FROM_SITE
                   AND SCM_SITE_ID = P_TO_SITE
                   AND ITEM_ID = P_ITEM_ID
                   AND PROJECT_CODE = P_PROJECT_CODE
                   AND FCST_TYPE = P_FCST_TYPE
                   AND YYYYMMDD >= P_YYYYMMDD
                 ORDER BY YYYYMMDD)
         WHERE ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_INCOTERMS := NULL;
    END;

    IF V_INCOTERMS IS NULL THEN
        BEGIN
            SELECT INCOTERMS
              INTO V_INCOTERMS
              FROM (SELECT INCOTERMS
                      FROM DM_PLN_MKT_FCST
                     WHERE MEASURE = 'MKT_FCST'
                       AND DIVISION_ID = P_DIVISION_ID
                       AND PLANT_SITE_ID = P_FROM_SITE
                       AND SCM_SITE_ID = P_TO_SITE
                     /*AND   ITEM_ID       = @p_item_id    */
                     /*AND   PROJECT_CODE  = @p_project_code */
                     /*AND   FCST_TYPE     = @p_fcst_type    */
                     /*AND   YYYYMMDD     >= @p_yyyymmdd    */
                     ORDER BY YYYYMMDD)
             WHERE ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_INCOTERMS := NULL;
        END;
    END IF;

    RETURN V_INCOTERMS;

END FN_GET_SSP_MKT_FCST_INCOTERMS;