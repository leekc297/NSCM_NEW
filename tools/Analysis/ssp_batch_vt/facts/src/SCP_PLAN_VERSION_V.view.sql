WITH SUB AS
(
SELECT
/***************************************************************************************
  * PROJECT       : LG CHEM SCP PRJ.
  * VIEW NAME     : SCP_PLAN_VERSION_V
  * DESCRIPTION   : SCP 엔진수행 버전조회용 뷰
  *
  * PROGRAM HISTORY
  *--------------------------------------------------------------
  *  DATE      IN CHARGE           DESCRIPTION
  *--------------------------------------------------------------
  * 2018-02-09   YYDOK			INITIAL
  * 2018-04-03   YYDOK			CONFIRM_FLAG,UI_DISPLAN_YN ADD
  * 2018-04-03   YYDOK			PLAN_STATUS ADD (-2: STOP REQUEST)
  * 2018-10-30	 HWYOON			PLAN TYPE 정렬순서 수정(TE 추가)
  * 2021-04-07   khj79          [PJ20209642] LGES Digital SCM Level.3 달성을 위한 개선 - CAPA SIMULATION VERSION_ID 정보를 위한 ATTRIBUTE1 컬럼 추가
**************************************************************************************** */
 D.DIVISION_ID
     , P.PLAN_NAME||'-'||D.PLAN_TYPE||'-'||FN_ZERO_LPAD(TO_CHAR(D.PLAN_SEQ), 2) AS PLAN_VERSION_ID
     , P.PLAN_NAME
     , D.PLAN_SEQ
     , D.PLAN_TYPE
     , D.CONFIRM_FLAG
     , D.CONFIRM_USER
     , D.CONFIRM_DATE
     , P.PLAN_ID
     , M.MODELING_ID
     , M.PLAN_CYCLE
     , D.PLAN_ID||'::'||D.PLAN_TYPE||'::'||TO_CHAR(D.PLAN_SEQ) AS ENG_PLAN_ID
     , D.UI_DISPLAY_YN
     , D.ACTIVE_FLAG
     , D.PLAN_STATUS
     , D.ATTRIBUTE1 AS VERSION_ID    /* 2021-04-07 : CAPA SIMULATION VERSION_ID 정보를 위한 컬럼 추가 */
  FROM SCM_MST_PLAN_DETAIL D
     , SCM_MST_PLAN P
     , SCM_MST_MODELING M
 WHERE 1=1
   AND M.MODELING_ID = D.MODELING_ID
   AND M.PLAN_CYCLE = 'WEEKLY'
   AND M.DIVISION_ID = D.DIVISION_ID
   AND M.MODELING_ID = D.MODELING_ID
   AND P.DIVISION_ID = D.DIVISION_ID
   AND P.PLAN_CYCLE = M.PLAN_CYCLE
   AND P.PLAN_ID = D.PLAN_ID
   AND D.PLAN_STATUS IN ('0','1')
   AND D.UI_DISPLAY_YN = 'Y'
)
SELECT S.DIVISION_ID
     , S.PLAN_VERSION_ID AS PLAN_VERSION_ID
     , S.PLAN_NAME AS PLAN_START_YYYYMMDD
     , S.PLAN_TYPE
     , S.PLAN_SEQ
     , S.CONFIRM_FLAG
     , S.CONFIRM_USER
     , S.CONFIRM_DATE
     , S.PLAN_ID
     , S.MODELING_ID
     , S.PLAN_CYCLE
     , S.ENG_PLAN_ID
     , S.UI_DISPLAY_YN
     , S.ACTIVE_FLAG
     , S.PLAN_STATUS
     , S.VERSION_ID
     , CASE S.PLAN_TYPE
            WHEN 'PR' THEN 1
            WHEN 'MA' THEN 2
            WHEN 'SE' THEN 3
            WHEN 'FN' THEN 4
            ELSE 0
       END AS PLAN_TYPE_ORDER
  FROM SUB S
 WHERE 1=1
   AND S.PLAN_NAME >= FN_GET_BUCKET_YYYYMMDD(-24)    /* 24주전 : 20200619 허준성책임 요청으로 임시로 늘림 */