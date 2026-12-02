WITH MAIL_RECEIVER AS
(
    SELECT X.DIVISION_ID
         , X.COMPANY_ID
         , X.PLAN_START_YYYYMMDD
         , X.MAIL_RECEIVER
         , X.FROM_SITE
         , X.ITEM_ID
         , X.TO_SITE
      FROM ( /* LOOKUP등록자 */
             SELECT A.DIVISION_ID
                  , A.COMPANY_ID
                  , A.PLAN_START_YYYYMMDD
                  , M.SEGMENT2 AS MAIL_RECEIVER
                  , A.FROM_SITE
                  , A.ITEM_ID
                  , A.TO_SITE
               FROM SSP_ANL_SHIP_PLAN_C          A
                  , SCM_ADM_LOOKUP_MASTER_DETAIL M
              WHERE M.LOOKUP_TYPE = 'SHIP_REQ_DEL_MAIL_SEND'
                AND M.VALID_YN    = 'Y'
                AND M.SEGMENT3    = CASE WHEN M.SEGMENT3 = 'ALL' THEN 'ALL' ELSE A.FROM_SITE END
                AND A.PLAN_START_YYYYMMDD = (SELECT MAX(PLAN_START_YYYYMMDD)
                                               FROM SSP_ANL_SHIP_PLAN_C
                                              WHERE COMPANY_ID = A.COMPANY_ID
                                                AND DIVISION_ID IN (SELECT DIVISION_ID
                                                                      FROM SCM_MST_DIVISION
                                                                     WHERE VALID_YN = 'Y'
                                                                       AND ATTRIBUTE3 IN ('81', '82')))
                AND A.MEASURE      = 'SHIP_REQ'
                AND A.CONFIRM_FLAG = 'D'
                AND A.DIVISION_ID IN (SELECT DIVISION_ID
                                        FROM SCM_MST_DIVISION
                                       WHERE VALID_YN = 'Y'
                                         AND ATTRIBUTE3 IN ('81', '82'))
             UNION ALL
             /* LOOKUP등록자 (TYPE : SCP 대상 : 법인간 거래 ) */
             SELECT A.DIVISION_ID
                  , A.COMPANY_ID
                  , A.PLAN_START_YYYYMMDD
                  , M.SEGMENT2 AS MAIL_RECEIVER
                  , A.FROM_SITE
                  , A.ITEM_ID
                  , A.TO_SITE
               FROM SSP_ANL_SHIP_PLAN_C          A
                  , SCM_MST_SITE                 S
                  , SCM_ADM_LOOKUP_MASTER_DETAIL M
              WHERE S.DIVISION_ID = A.DIVISION_ID
                AND S.SCM_SITE_ID = A.TO_SITE
                AND S.SITE_TYPE   = 'PLANT'
                AND S.OSP_YN      = 'N'
                AND M.LOOKUP_TYPE = 'SHIP_REQ_DEL_MAIL_SEND'
                AND M.SEGMENT1    = 'SCP'
                AND M.SEGMENT3    = CASE WHEN M.SEGMENT3 = 'ALL' THEN 'ALL' ELSE A.FROM_SITE END
                AND A.PLAN_START_YYYYMMDD = (SELECT MAX(PLAN_START_YYYYMMDD)
                                               FROM SSP_ANL_SHIP_PLAN_C
                                              WHERE COMPANY_ID = A.COMPANY_ID
                                                AND DIVISION_ID IN (SELECT DIVISION_ID
                                                                      FROM SCM_MST_DIVISION
                                                                     WHERE VALID_YN = 'Y'
                                                                       AND ATTRIBUTE3 IN ('81', '82')))
                AND A.MEASURE      = 'SHIP_REQ'
                AND A.CONFIRM_FLAG = 'D'
                AND A.DIVISION_ID IN (SELECT DIVISION_ID
                                        FROM SCM_MST_DIVISION
                                       WHERE VALID_YN = 'Y'
                                         AND ATTRIBUTE3 IN ('81', '82'))
             UNION ALL
             /* 출하요청자 REQUESTOR */
             SELECT A.DIVISION_ID
                  , A.COMPANY_ID
                  , A.PLAN_START_YYYYMMDD
                  , A.REQUESTOR AS MAIL_RECEIVER
                  , A.FROM_SITE
                  , A.ITEM_ID
                  , A.TO_SITE
               FROM SSP_ANL_SHIP_PLAN_C A
              WHERE A.PLAN_START_YYYYMMDD = (SELECT MAX(PLAN_START_YYYYMMDD)
                                               FROM SSP_ANL_SHIP_PLAN_C
                                              WHERE COMPANY_ID = A.COMPANY_ID
                                                AND DIVISION_ID IN (SELECT DIVISION_ID
                                                                      FROM SCM_MST_DIVISION
                                                                     WHERE VALID_YN = 'Y'
                                                                       AND ATTRIBUTE3 IN ('81', '82')))
                AND A.MEASURE      = 'SHIP_REQ'
                AND A.CONFIRM_FLAG = 'D'
                AND A.DIVISION_ID IN (SELECT DIVISION_ID
                                        FROM SCM_MST_DIVISION
                                       WHERE VALID_YN = 'Y'
                                         AND ATTRIBUTE3 IN ('81', '82'))
             UNION ALL
             /* MKT_OWNER */
             SELECT A.DIVISION_ID
                  , A.COMPANY_ID
                  , A.PLAN_START_YYYYMMDD
                  , U.MKT_USER AS MAIL_RECEIVER
                  , A.FROM_SITE
                  , A.ITEM_ID
                  , A.TO_SITE
               FROM SSP_ANL_SHIP_PLAN_C A
                  , SSP_MKT_USER_V      U
              WHERE U.DIVISION_ID  = A.DIVISION_ID
                AND U.TO_SITE      = A.TO_SITE
                AND U.ITEM_ID      = A.ITEM_ID
                AND U.PROJECT_CODE = A.PROJECT_CODE
                AND A.PLAN_START_YYYYMMDD = (SELECT MAX(PLAN_START_YYYYMMDD)
                                               FROM SSP_ANL_SHIP_PLAN_C
                                              WHERE COMPANY_ID = A.COMPANY_ID
                                                AND DIVISION_ID IN (SELECT DIVISION_ID
                                                                      FROM SCM_MST_DIVISION
                                                                     WHERE VALID_YN = 'Y'
                                                                       AND ATTRIBUTE3 IN ('81', '82')))
                AND A.MEASURE      = 'SHIP_REQ'
                AND A.CONFIRM_FLAG = 'D'
                AND A.DIVISION_ID IN (SELECT DIVISION_ID
                                        FROM SCM_MST_DIVISION
                                       WHERE VALID_YN = 'Y'
                                         AND ATTRIBUTE3 IN ('81', '82'))
           ) X
     GROUP BY X.DIVISION_ID
            , X.COMPANY_ID
            , X.PLAN_START_YYYYMMDD
            , X.MAIL_RECEIVER
            , X.FROM_SITE
            , X.ITEM_ID
            , X.TO_SITE
)
SELECT V.MAIL_RECEIVER
     , R.COMPANY_ID
     , R.DIVISION_ID
     , R.FROM_SITE
     , FN_GET_SCM_SITE_DESCRIPTION(R.DIVISION_ID, R.FROM_SITE) AS FROM_SITE_DESCRIPTION
     , R.ITEM_ID
     , FN_GET_ITEM_NICKNAME(R.DIVISION_ID, R.ITEM_ID) AS NICK_NAME
     /* [2026-10-07] NULL 전파를 원본과 맞춘다 (사용자 결정 「가」).
      * 원본 MSSQL : U.USERNAME + '('+R.REQUESTOR +')'  — 보호가 없어 **NULL 을 전파**한다
      *              (운영 추출본 prod_20261006 의 뷰 정의로 확인).
      * 변환본은 `||` 라 NULL 이 빈값이 되어 이름 없이 '(ID)' 만 남았다 —
      * 사용자표에 없는 요청자(퇴사·삭제 계정)에서 갈린다. 2026-10-07 교차수행이 실측으로 잡았다
      *   MSSQL NULL  ↔  Oracle '(zzx16nouser)'
      * 행 12 PR_SCM_ADM_DEPT_CHANGED_MAIL 의 APPROVAL_NAME 과 **같은 결함 유형**이고
      * 그쪽과 같은 형태(CASE WHEN … IS NULL THEN NULL)로 맞춘다.
      * ★이 뷰의 소비자는 PR_SSP_MAIL_SEND_SHIP_REQ_DELETE 하나뿐이다(산출물 전수 grep).
      * ★같은 패턴이 SSP_MAIL_SHIP_REQ_MINUS_BALANCE_V 등 22곳에 더 있다 — 소급 범위는 별도 결정. */
     , CASE
           WHEN U.USERNAME  IS NULL
             OR R.REQUESTOR IS NULL
           THEN NULL
           ELSE U.USERNAME || '(' || R.REQUESTOR || ')'
       END AS REQUESTOR
     , R.TO_SITE
     , FN_GET_SCM_SITE_DESCRIPTION(R.DIVISION_ID, R.TO_SITE) AS TO_SITE_DESCRIPTION
     , TS.END_CUSTOMER AS END_CUSTOMER
     , R.FCST_TYPE
     , R.INCOTERMS
     , R.TRANSPORT_MODE
     , R.YYYYMMDD
     , R.QTY
  FROM SSP_ANL_SHIP_PLAN_C R
     , MAIL_RECEIVER        V
     , SCM_MST_SITE         TS
     , TB_FX_USER           U
 WHERE V.DIVISION_ID         = R.DIVISION_ID
   AND V.PLAN_START_YYYYMMDD = R.PLAN_START_YYYYMMDD
   AND V.COMPANY_ID          = R.COMPANY_ID
   AND V.FROM_SITE           = R.FROM_SITE
   AND V.ITEM_ID             = R.ITEM_ID
   AND R.MEASURE             = 'SHIP_REQ'
   AND R.CONFIRM_FLAG        = 'D'
   AND TS.DIVISION_ID        = R.DIVISION_ID
   AND TS.SCM_SITE_ID        = R.TO_SITE
   AND U.USERID(+)           = R.REQUESTOR
   AND R.MEASURE             = 'SHIP_REQ'
   AND R.CONFIRM_FLAG        = 'D'
   AND R.DIVISION_ID IN (SELECT DIVISION_ID
                           FROM SCM_MST_DIVISION
                          WHERE VALID_YN = 'Y'
                            AND ATTRIBUTE3 IN ('81', '82'))