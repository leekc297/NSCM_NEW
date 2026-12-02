FUNCTION FN_GET_SSP_IF_GMES_STOCK_CHECK
(
      P_BIZ_GUBUN    IN VARCHAR2   /* 40:소형, 8X:자동차/ESS, EE:전극 */
    , P_COMPANY_ID   IN VARCHAR2
    , P_YYYYMMDD     IN VARCHAR2
)
RETURN VARCHAR2
/* ============================================================
 * Program ID   : FN_GET_SSP_IF_STOCK_CHECK_YN
 * Description  : 법인별 인터페이스 완료 여부
 * Program History
 *------------------------------------------------------------
 * Date          In Charge      Description
 *------------------------------------------------------------
 * 2021.10.19    SSP Pjt.       Create.
 * 2026-07-16    ZIONEX         [PJ202650304]  NextSCM Migration
 * ============================================================ */
AS
    V_IF_STOCK_CHECK      NUMBER           := 100;
    V_IF_STOCK_CHECK_YN   VARCHAR2(1 CHAR) := 'N';
BEGIN

    IF P_BIZ_GUBUN = '8X' THEN

        SELECT COUNT(CASE WHEN X.MES_SOURCE_GROUP IS NULL THEN NULL ELSE 1 END)  /* 미설정일 경우 제외 함 */
          INTO V_IF_STOCK_CHECK
          FROM (SELECT S.COLUMN_VALUE AS MES_SOURCE_GROUP
                  FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
                     , TABLE(STRING_SPLIT(A.ATTRIBUTE2, ',')) S
                 WHERE A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND A.SEGMENT1    = 'PLAN_AUTO'
                   AND A.SEGMENT2    = 'MES_W'
                   AND A.SEGMENT3    = '81_82'
                   AND A.SEGMENT4    = P_COMPANY_ID) X
             , (SELECT DISTINCT SUBSTR(IF_ID, 1, 4) AS MES_SOURCE_GROUP
                  FROM XIF_MES_WIP_LOT_R_SN
                 WHERE SUM_DATE = P_YYYYMMDD
                   AND SUBSTR(IF_ID, 1, 4) IN (SELECT S.COLUMN_VALUE
                                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
                                                    , TABLE(STRING_SPLIT(A.ATTRIBUTE2, ',')) S
                                                WHERE A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
                                                  AND A.SEGMENT1    = 'PLAN_AUTO'
                                                  AND A.SEGMENT2    = 'MES_W'
                                                  AND A.SEGMENT3    = '81_82'
                                                  AND A.SEGMENT4    = P_COMPANY_ID)) Y
         WHERE X.MES_SOURCE_GROUP = Y.MES_SOURCE_GROUP(+)
           AND Y.MES_SOURCE_GROUP IS NULL;

    ELSIF P_BIZ_GUBUN = '40' THEN

        V_IF_STOCK_CHECK := 100;

    ELSIF P_BIZ_GUBUN = 'EE' THEN

        SELECT COUNT(CASE WHEN X.MES_SOURCE_GROUP IS NULL THEN NULL ELSE 1 END)
          INTO V_IF_STOCK_CHECK
          FROM (SELECT S.COLUMN_VALUE AS MES_SOURCE_GROUP
                  FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
                     , TABLE(STRING_SPLIT(A.ATTRIBUTE2, ',')) S
                 WHERE A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND A.SEGMENT1    = 'PLAN_EE'
                   AND A.SEGMENT2    = 'MES'
                   AND A.SEGMENT3    = 'EE'
                   AND A.SEGMENT4    = P_COMPANY_ID) X
             , (SELECT DISTINCT SUBSTR(IF_ID, 1, 4) AS MES_SOURCE_GROUP
                  FROM XIF_MES_WIP_LOT_R_SN
                 WHERE SUM_DATE = P_YYYYMMDD
                   AND SUBSTR(IF_ID, 1, 4) IN (SELECT S.COLUMN_VALUE
                                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
                                                    , TABLE(STRING_SPLIT(A.ATTRIBUTE2, ',')) S
                                                WHERE A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
                                                  AND A.SEGMENT1    = 'PLAN_EE'
                                                  AND A.SEGMENT2    = 'MES'
                                                  AND A.SEGMENT3    = 'EE'
                                                  AND A.SEGMENT4    = P_COMPANY_ID)) Y
         WHERE X.MES_SOURCE_GROUP = Y.MES_SOURCE_GROUP(+)
           AND Y.MES_SOURCE_GROUP IS NULL;

    ELSE

        V_IF_STOCK_CHECK := 100;

    END IF;

    IF V_IF_STOCK_CHECK = 0 THEN
        V_IF_STOCK_CHECK_YN := 'Y';
    END IF;

    RETURN V_IF_STOCK_CHECK_YN;

END;