WITH SUB AS
(
SELECT D.DIVISION_ID,
       P.PLAN_NAME || '-' || D.PLAN_TYPE || '-' || LPAD(TO_CHAR(D.PLAN_SEQ), 2, '0')  AS PLAN_VERSION_ID,
       P.PLAN_NAME,
       D.PLAN_SEQ,
       D.PLAN_TYPE,
       D.CONFIRM_FLAG,
       D.CONFIRM_USER,
       D.CONFIRM_DATE,
       P.PLAN_ID,
       M.MODELING_ID,
       M.PLAN_CYCLE,
       P.PLAN_ID || '::' || D.PLAN_TYPE || '::' || TO_CHAR(D.PLAN_SEQ) AS ENG_PLAN_ID,
       D.UI_DISPLAY_YN,
       D.ACTIVE_FLAG,
       D.PLAN_STATUS
  FROM SCM_MST_PLAN_DETAIL D,
       SCM_MST_PLAN        P,
       SCM_MST_MODELING    M
 WHERE 1=1
   AND M.MODELING_ID   = D.MODELING_ID
   AND M.PLAN_CYCLE    = 'DAILY'
   AND M.DIVISION_ID   = D.DIVISION_ID
   AND M.MODELING_ID   = D.MODELING_ID
   AND P.DIVISION_ID   = D.DIVISION_ID
   AND P.PLAN_CYCLE    = M.PLAN_CYCLE
   AND P.PLAN_ID       = D.PLAN_ID
   AND D.PLAN_STATUS   = '1'
   AND D.UI_DISPLAY_YN = 'Y'
   AND D.CONFIRM_FLAG  = 'Y'

   UNION ALL
SELECT M.DIVISION_ID                                                                              AS DIVISION_ID
,      A.PLAN_START_YYYYMMDD || '-SP-' || LPAD(TO_CHAR(1), 2, '0')                                AS PLAN_VERSION_ID
,      A.PLAN_START_YYYYMMDD                                                                      AS PLAN_NAME
,      1                                                                                          AS PLAN_SEQ
,      'SP'                                                                                       AS PLAN_TYPE
,      A.CONFIRM_CREATE_YN                                                                        AS CONFIRM_FLAG
,      A.CREATED_BY                                                                               AS CONFIRM_USER
,      A.CONFIRM_CREATE_DATE                                                                      AS CONFIRM_DATE
,      'XX'                                                                                       AS PLAN_ID
,      'XX'                                                                                       AS MODELING_ID
,      'DAILY'                                                                                    AS PLAN_CYCLE
,      'XX'                                                                                       AS ENG_PLAN_ID
,      'Y'                                                                                        AS UI_DISPLAY_YN
,      'Y'                                                                                        AS ACTIVE_FLAG
,      '1'                                                                                        AS PLAN_STATUS
  FROM SSP_MST_SHIP_PLAN_SCHEDULE A
       LEFT OUTER JOIN SCM_MST_DIVISION M
       ON M.DIVISION_ID <> '40'
 WHERE A.CONFIRM_CREATE_YN = 'Y'
   AND A.PLAN_START_YYYYMMDD = ( SELECT MAX(B.PLAN_START_YYYYMMDD)
                                   FROM SSP_MST_SHIP_PLAN_SCHEDULE B
                                  WHERE B.CONFIRM_CREATE_YN = 'Y'
                               )
--AND    A.COMPANY_ID  = 'C100'
   AND A.COMPANY_ID = FN_GET_LOOKUP_VALUE('SSP_PLAN_VERSION_V', 'ESOC')	--C100
)
SELECT DIVISION_ID,
       PLAN_VERSION_ID  AS PLAN_VERSION_ID,
       PLAN_NAME        AS PLAN_START_YYYYMMDD,
       PLAN_TYPE,
       PLAN_SEQ,
       CONFIRM_FLAG,
       CONFIRM_USER,
       CONFIRM_DATE,
       PLAN_ID,
       MODELING_ID,
       PLAN_CYCLE,
       ENG_PLAN_ID,
       UI_DISPLAY_YN,
       ACTIVE_FLAG,
       PLAN_STATUS
  FROM SUB
 WHERE 1=1
   --AND PLAN_NAME >= FN_GET_BUCKET_YYYYMMDD(-5) --2주전
   