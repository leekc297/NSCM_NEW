CREATE OR REPLACE PACKAGE BODY PKG_SSP0046_PT
AS
/****************************************************************************************************/
/* Program ID  : PKG_SSP0046_PT                                                                        */
/* Description : Shipment Request                                                                   */
/* Program History                                                                                  */
/*--------------------------------------------------------------------------------------------------*/
/* Date        In Charge    Description                                                             */
/*--------------------------------------------------------------------------------------------------*/
/* 2026.09.24  ZIONEX       [PJ202650304] MSSQL -> Oracle 전환                                      */
/* 2026.11.26  ZIONEX       [SSP0046] PKG_DMF0045 기준 신규 + AS-IS SSP0046 차이 반영               */
/* 2026.11.26  ZIONEX       [SSP0046] AS-IS 팝업·콤보 SP 9종 추가 (BOD·품목·프로젝트·머리글 등)     */
/* 2026.11.26  ZIONEX       [SSP0046] 사이트 대표 부서 산출 = 스칼라 서브쿼리 (카테시안 계획 제거)   */
/* 2026.12.04  ZIONEX       [SSP0046] Model/Nickname 검색 : 대소문자 무시 · 쉼표 복수 · 부분일치 · Nickname */
/****************************************************************************************************/

/****************************************************************************************************/
/* Program ID  : FN_SSP0046_ITEM_TAB                                                                  */
/* Description : 조회조건 Model/Nickname 대상 품목 목록 (2026.12.04 ZIONEX Model/Nickname 검색)                       */
/*               입력값(쉼표 구분, 빈 값 제외) 중 하나라도 Model 또는 Nickname 에 포함되면 대상    */
/*               대소문자 무시 · 품목 마스터에 없는 입력값은 원문 · 대문자 그대로 비교              */
/*               (PKG_SSP0060.FN_SSP0060_ITEM_TAB 과 같은 형식)                                   */
/****************************************************************************************************/
FUNCTION FN_SSP0046_ITEM_TAB
(
    P_DIVISION_ID       IN  VARCHAR2
  , P_ITEM_ID           IN  VARCHAR2
)
RETURN T_STR_TAB
IS
    V_ITEM_TAB                  T_STR_TAB := T_STR_TAB();
BEGIN

    IF TRIM(P_ITEM_ID) IS NOT NULL AND UPPER(TRIM(P_ITEM_ID)) <> 'ALL' THEN
        SELECT DISTINCT IA.ITEM_ID
          BULK COLLECT INTO V_ITEM_TAB
          FROM (SELECT A.ITEM_ID
                  FROM SCM_MST_ITEM_SN                     A
                     , TABLE(STRING_SPLIT(P_ITEM_ID, ',')) B
                 WHERE A.DIVISION_ID = P_DIVISION_ID
                   AND TRIM(B.COLUMN_VALUE) IS NOT NULL
                   AND (   UPPER(A.ITEM_ID)   LIKE '%' || UPPER(TRIM(B.COLUMN_VALUE)) || '%'
                        OR UPPER(A.NICK_NAME) LIKE '%' || UPPER(TRIM(B.COLUMN_VALUE)) || '%')
                UNION
                SELECT TRIM(SA.COLUMN_VALUE)
                  FROM TABLE(STRING_SPLIT(P_ITEM_ID, ',')) SA
                 WHERE TRIM(SA.COLUMN_VALUE) IS NOT NULL
                UNION
                SELECT UPPER(TRIM(SB.COLUMN_VALUE))
                  FROM TABLE(STRING_SPLIT(P_ITEM_ID, ',')) SB
                 WHERE TRIM(SB.COLUMN_VALUE) IS NOT NULL) IA;
    END IF;

    RETURN V_ITEM_TAB;

END FN_SSP0046_ITEM_TAB;


/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_SHIPMENT_REQUEST                                                     */
/* Description : 출하요청 조회                                                                      */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_SHIPMENT_REQUEST
(
    P_SHEET_NAME        IN  VARCHAR2
  , P_DIVISION_ID       IN  VARCHAR2
  , P_TEAM_ID           IN  VARCHAR2
  , P_CUSTOMER          IN  VARCHAR2
  , P_SCM_SITE_ID       IN  VARCHAR2
  , P_PLANT_SITE_ID     IN  VARCHAR2
  , P_PROJECT_CODE      IN  VARCHAR2
  , P_ITEM_ID           IN  VARCHAR2
  , P_FROM_YYYYMMDD     IN  VARCHAR2
  , P_TO_YYYYMMDD       IN  VARCHAR2
  , P_CREATED_BY        IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
    V_PROGRAM_ID                VARCHAR2(8 CHAR)    := 'SSP0046';
    V_STOCK_YYYYMMDD            VARCHAR2(8 CHAR);
    V_CUTOFF_DATE               VARCHAR2(8 CHAR);
    V_USER_MEA_CNT              NUMBER              := 0;
    V_BIZ_TYPE                  VARCHAR2(8 CHAR);
    V_LANG                      VARCHAR2(200 CHAR);

    V_SHEET_NAME                VARCHAR2(10 CHAR)   := P_SHEET_NAME;
    V_DIVISION_ID               VARCHAR2(30 CHAR)   := P_DIVISION_ID;
    V_TEAM_ID                   VARCHAR2(4000 CHAR) := P_TEAM_ID;
    V_CUSTOMER                  VARCHAR2(4000 CHAR) := P_CUSTOMER;
    V_SCM_SITE_ID               VARCHAR2(4000 CHAR) := P_SCM_SITE_ID;
    V_PLANT_SITE_ID             VARCHAR2(4000 CHAR) := P_PLANT_SITE_ID;
    V_PROJECT_CODE              VARCHAR2(4000 CHAR) := P_PROJECT_CODE;
    V_ITEM_ID                   VARCHAR2(4000 CHAR) := P_ITEM_ID;
    V_ITEM_TAB                  T_STR_TAB           := T_STR_TAB();   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 대상 품목 목록 */
    V_FROM_YYYYMMDD             VARCHAR2(8 CHAR)    := P_FROM_YYYYMMDD;
    V_TO_YYYYMMDD               VARCHAR2(8 CHAR)    := P_TO_YYYYMMDD;
    V_CREATED_BY                VARCHAR2(50 CHAR)   := P_CREATED_BY;
    V_MKT_FROM_YYYYMMDD         VARCHAR2(8 CHAR);   /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT] : MKT_FCST 도착일 범위 */
    V_MKT_TO_YYYYMMDD           VARCHAR2(8 CHAR);
    V_MKT_CNT                   NUMBER              := 0;   /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046GATE] : MKT_FCST 대상 있음 여부 */

    /* [SSP0046] 출하 확정구간 = FN_GET_ANL_SHIP_FROZEN_DAY_CNT('SSP') (AS-IS @v_app_type)       */
    V_APP_TYPE                  VARCHAR2(8 CHAR)    := 'SSP';
    V_CUTOFF_NEXT_DATE          VARCHAR2(8 CHAR)    := TO_CHAR(SYSDATE, 'YYYYMMDD');       /* 오늘 */
    V_CUTOFF_DATE_PREV          VARCHAR2(8 CHAR)    := TO_CHAR(SYSDATE - 1, 'YYYYMMDD');   /* 어제 */

    V_SCP_PLAN_START_YYYYMMDD   VARCHAR2(8 CHAR);
    V_SCP_PLAN_TYPE             VARCHAR2(10 CHAR);
    V_SCP_SEQ                   NUMBER;
    V_SCP_PLAN_TAB              SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST();   /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046FG] 최신 주간 계획의 PLAN_ID */

    V_QRY_SUM                   CLOB;
    V_EXEC                      CLOB;

BEGIN

    /* 조회조건 ALL 은 조건 없음으로 다룬다 */
    IF UPPER(TRIM(V_TEAM_ID))       = 'ALL' THEN V_TEAM_ID       := NULL; END IF;
    IF UPPER(TRIM(V_CUSTOMER))      = 'ALL' THEN V_CUSTOMER      := NULL; END IF;
    IF UPPER(TRIM(V_SCM_SITE_ID))   = 'ALL' THEN V_SCM_SITE_ID   := NULL; END IF;
    IF UPPER(TRIM(V_PLANT_SITE_ID)) = 'ALL' THEN V_PLANT_SITE_ID := NULL; END IF;
    IF UPPER(TRIM(V_PROJECT_CODE))  = 'ALL' THEN V_PROJECT_CODE  := NULL; END IF;
    IF UPPER(TRIM(V_ITEM_ID))       = 'ALL' THEN V_ITEM_ID       := NULL; END IF;

    V_ITEM_TAB := FN_SSP0046_ITEM_TAB(V_DIVISION_ID, V_ITEM_ID);   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 1 회 계산 */

    V_STOCK_YYYYMMDD := TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') - 3, 'YYYYMMDD');   /* FROM -3일 */

--    BEGIN
--        SELECT LANGUAGE
--          INTO V_LANG
--          FROM TB_FX_USER
--         WHERE USERID = V_CREATED_BY;
--    EXCEPTION
--        WHEN NO_DATA_FOUND THEN V_LANG := NULL;
--        WHEN TOO_MANY_ROWS THEN V_LANG := NULL;
--    END;
    BEGIN
        SELECT LANG_CD
          INTO V_LANG
          FROM SCM_ADM_USER_M
         WHERE USER_ID = V_CREATED_BY;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN V_LANG := NULL;
        WHEN TOO_MANY_ROWS THEN V_LANG := NULL;
    END;

    /********************************************************************************
    * 임시테이블 초기화
    ********************************************************************************/
    DELETE FROM GT_SSP0046_LOC;
    DELETE FROM GT_SSP0046_MEASURE;
    DELETE FROM GT_SSP0046_SHIP_REQ;
    DELETE FROM GT_SSP0046_PLAN;
    DELETE FROM GT_SSP0046_SHIP_ROW;
    DELETE FROM GT_SSP0046_PIVOT;
    DELETE FROM GT_SSP0046_REQUESTOR;
    DELETE FROM GT_SSP0046_STOCK;
    DELETE FROM GT_SSP0046_PLAN_FG;
    DELETE FROM GT_SSP0046_MKT;
    DELETE FROM GT_SSP0046_ETD;
    DELETE FROM GT_SSP0046_BOH;

    IF V_SHEET_NAME = 'Pack Biz'
    THEN
        V_BIZ_TYPE := 'P';
        INSERT INTO GT_SSP0046_LOC (SHT_NAME, DIVISION_ID, LOC_CODE) VALUES (V_SHEET_NAME, V_DIVISION_ID, 'PACK_OWMS');
        INSERT INTO GT_SSP0046_LOC (SHT_NAME, DIVISION_ID, LOC_CODE) VALUES (V_SHEET_NAME, V_DIVISION_ID, 'CMA_BMA');
    ELSE
        V_BIZ_TYPE := 'A';
        INSERT INTO GT_SSP0046_LOC (SHT_NAME, DIVISION_ID, LOC_CODE) VALUES (V_SHEET_NAME, V_DIVISION_ID, 'CELL_OWMS');
        INSERT INTO GT_SSP0046_LOC (SHT_NAME, DIVISION_ID, LOC_CODE) VALUES (V_SHEET_NAME, V_DIVISION_ID, 'FORMATION_CHECK_PACKAGING');
    END IF;

    /* 측정값 설정 */
    IF V_BIZ_TYPE = 'P'
    THEN
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('RTF_SCP', 'RTF_System[R+P]', 'P', 'N', '219,229,241', 'Y', 1);
        /* [CSR 요청번호:C20200121-000352][c20200403-000258] */
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('SCP_SHIP_PLAN', 'SCP Ship Plan', 'P', 'A', '252,213,180', 'Y', 2);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('SHIP_REQ', 'Ship Req', 'P', 'N', '215,227,188', 'Y', 3);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('SHIP_PLAN', 'Ship Plan', 'P', 'N', '255,255,255', 'Y', 4);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('PACK_FP', 'Pack FP', 'P', 'Y', '219,229,241', 'Y', 5);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('TOTAL_PLAN', 'Total(Plan)', 'P', 'Y', '219,229,241', 'Y', 6);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('TOTAL_REQ', 'Total(Req)', 'P', 'Y', '219,229,241', 'Y', 7);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('WH_BOH_PLAN', 'W/H BOH(Plan)', 'P', 'Y', '219,229,241', 'Y', 8);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('WH_BOH_REQ', 'W/H BOH(Req)', 'P', 'Y', '219,229,241', 'Y', 9);
    ELSE
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('RTF_SCP', 'RTF_System[R+P]', 'A', 'N', '219,229,241', 'Y', 1);
        /* [CSR 요청번호:C20200121-000352][c20200403-000258] */
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('SCP_SHIP_PLAN', 'SCP Ship Plan', 'A', 'A', '252,213,180', 'Y', 2);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('SHIP_REQ', 'Ship Req', 'A', 'N', '215,227,188', 'Y', 3);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('SHIP_PLAN', 'Ship Plan', 'A', 'N', '255,255,255', 'Y', 4);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('SITE_MOVE', 'Site-Move Plan', 'A', 'Y', '219,229,241', 'Y', 5);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('INTN_MOVEMENT', 'Internal movement', 'A', 'Y', '219,229,241', 'Y', 6);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('INSP_PLAN', 'Inspection plan', 'A', 'Y', '219,229,241', 'Y', 7);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('TOTAL_PLAN', 'Total(Plan)', 'A', 'Y', '219,229,241', 'Y', 8);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('TOTAL_REQ', 'Total(Req)', 'A', 'Y', '219,229,241', 'Y', 9);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('WH_BOH_PLAN', 'W/H BOH(Plan)', 'A', 'Y', '219,229,241', 'Y', 10);
        INSERT INTO GT_SSP0046_MEASURE (MEASURE, MEASURE_LABEL, BIZ_TYPE, SUM_CHECK, MEASURE_COLOR, DEL_FLAG, SEQ) VALUES ('WH_BOH_REQ', 'W/H BOH(Req)', 'A', 'Y', '219,229,241', 'Y', 11);
    END IF;

    /* 사용자 측정값 처리 */
    SELECT COUNT(*)
      INTO V_USER_MEA_CNT
      FROM SCM_MST_TITLESET_USER
     WHERE PROGRAM_ID                      = V_PROGRAM_ID
       AND SHEET_NAME                      = V_SHEET_NAME
       AND USER_INQUIRY_COLUMN_TYPE_CODE   = 'M'
       AND USER_ID                         = V_CREATED_BY;

    IF V_USER_MEA_CNT = 0
    THEN
        INSERT INTO SCM_MST_TITLESET_USER
                    (
                      USER_ID
                    , PROGRAM_ID
                    , SHEET_NAME
                    , USER_INQUIRY_COLUMN_TYPE_CODE
                    , COLUMN_NAME
                    , SORT_ORDER_NO
                    , SUB_TOTAL_FLAG
                    , DATA_SORT_METHOD_CODE
                    , CREATED_BY
                    , CREATION_DATE
                    , LAST_UPDATED_BY
                    , LAST_UPDATE_DATE
                    )
        SELECT V_CREATED_BY
             , PROGRAM_ID
             , SHEET_NAME
             , 'M'
             , COLUMN_NAME
             , SORT_ORDER_NO
             , 'N'
             , '-'
             , V_CREATED_BY
             , SYSDATE
             , V_CREATED_BY
             , SYSDATE
          FROM SCM_MST_SHEET_MEASURE
         WHERE PROGRAM_ID   = V_PROGRAM_ID
           AND SHEET_NAME   = V_SHEET_NAME
           AND DEFAULT_FLAG = 'Y'
           AND VALID_YN     = 'Y';
    END IF;

    UPDATE GT_SSP0046_MEASURE A
       SET A.DEL_FLAG = 'N'
     WHERE EXISTS (SELECT 1
                     FROM SCM_MST_TITLESET_USER B
                    WHERE B.COLUMN_NAME                     = A.MEASURE
                      AND B.PROGRAM_ID                      = V_PROGRAM_ID
                      AND B.SHEET_NAME                      = V_SHEET_NAME
                      AND B.USER_ID                         = V_CREATED_BY
                      AND B.USER_INQUIRY_COLUMN_TYPE_CODE   = 'M');

    -----------------------------------------------
    -- 3. Ship Req : 출하 요청(Sales향 Ship Req)
    --               DM_PLN_SHIPMENT_REQ / MEASURE = 'SHIP_REQ'
    -----------------------------------------------
    INSERT INTO GT_SSP0046_SHIP_REQ
                (
                  DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, CREATED_BY, QTY, SEQ, RN
                )
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.PLANT_SITE_ID                                                  AS FROM_SITE
         , A.SCM_SITE_ID                                                    AS TO_SITE
         , CASE V_LANG WHEN 'EN' THEN C.DEPT_NAME_EN
                       WHEN 'CN' THEN C.DEPT_NAME_CN
                       ELSE C.DEPT_NAME_KO
           END                                                              AS DEPT
         , B.END_CUSTOMER
         , A.PROJECT_CODE
         , A.INCOTERMS
         , A.FCST_TYPE                                                      AS FCST_TYPE
         , A.TRANSPORT_MODE                                                 AS TR_MODE
         , A.BOD_ID
         , 'SHIP_REQ'                                                       AS MEASURE
         , A.YYYYMMDD
         , A.LAST_UPDATED_BY                                                AS CREATED_BY
         , A.QTY
         , 3                                                                AS SEQ
         , RANK() OVER (PARTITION BY A.DIVISION_ID, A.ITEM_ID, A.PLANT_SITE_ID, A.SCM_SITE_ID, A.PROJECT_CODE, A.FCST_TYPE
                                   , A.INCOTERMS, A.TRANSPORT_MODE
                            ORDER BY A.LAST_UPDATE_DATE DESC)               AS RN
      FROM DM_PLN_SHIPMENT_REQ A
         , SCM_MST_SITE B
         , SCM_MST_SITE_ITEM_DEPT_V IB
         , SCM_MST_SSO_DEPT_INFO C
     WHERE A.DIVISION_ID       = B.DIVISION_ID
       AND A.SCM_SITE_ID       = B.SCM_SITE_ID
       AND B.VALID_YN          = 'Y'
--       AND B.DEPT_ID           = C.DEPT_ID(+)
       AND A.DIVISION_ID       = IB.DIVISION_ID(+)
       AND A.SCM_SITE_ID       = IB.SCM_SITE_ID(+)
       AND A.ITEM_ID           = IB.ITEM_ID(+)
       AND IB.DEPT_ID          = C.DEPT_ID(+)
       AND EXISTS (SELECT 1                                                     /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] CELL/PACK 구분, 품목 PK 로 확인 */
                     FROM SCM_MST_ITEM_SN IA
                    WHERE IA.ITEM_ID             = A.ITEM_ID
                      AND IA.DIVISION_ID         = A.DIVISION_ID
                      AND IA.ACTIVE_FLAG         = 'Y'
                      AND IA.SCP_OPERATION_GROUP = V_BIZ_TYPE)
       AND A.SCM_SITE_ID NOT IN (SELECT SEGMENT1
                                   FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                  WHERE LOOKUP_TYPE = 'AS_SITE_PLANT'
                                    AND VALID_YN    = 'Y'
                                    AND SEGMENT3    = V_DIVISION_ID)
       AND A.MEASURE           = 'SHIP_REQ'
       AND A.SITE_TYPE         = 'SALES'
       AND A.QTY               > 0
       AND A.DIVISION_ID       = V_DIVISION_ID
       AND A.YYYYMMDD          >= V_FROM_YYYYMMDD
       AND A.YYYYMMDD          <= V_TO_YYYYMMDD
--       AND (TRIM(V_TEAM_ID) IS NULL OR B.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
       AND (TRIM(V_TEAM_ID) IS NULL OR IB.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
       AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.PLANT_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))))
       AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)));   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */

    -----------------------------------------------
    -- 1. RTF
    -- FromSite 를 Global PSI 에서 Div, Item_Id, To_Site, Incoterms 기준으로 찾아와서 사용한다.
    -----------------------------------------------
    BEGIN
        SELECT PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , PLAN_SEQ
          INTO V_SCP_PLAN_START_YYYYMMDD
             , V_SCP_PLAN_TYPE
             , V_SCP_SEQ
          FROM (SELECT A.PLAN_START_YYYYMMDD
                     , A.PLAN_TYPE
                     , A.PLAN_SEQ
                  FROM SCP_PLAN_VERSION_V A
                 WHERE A.DIVISION_ID = V_DIVISION_ID
                   AND A.PLAN_CYCLE  = 'WEEKLY'
                   AND A.PLAN_TYPE   = 'FN'
                 ORDER BY A.PLAN_START_YYYYMMDD DESC
                        , A.PLAN_TYPE_ORDER DESC
                        , A.PLAN_SEQ DESC
               )
         WHERE ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_SCP_PLAN_START_YYYYMMDD := NULL;
            V_SCP_PLAN_TYPE           := NULL;
            V_SCP_SEQ                 := NULL;
    END;

    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046FG] 계획 유형, 차수는 PLAN_ID 글자에서 잘라 쓰므로 PLAN_ID 를 먼저 1번 구해 둠 */
    SELECT DISTINCT M.PLAN_ID
      BULK COLLECT INTO V_SCP_PLAN_TAB
      FROM SCP_EGN_OTPT_SIPM_M M
     WHERE M.DIVISION_ID         = V_DIVISION_ID
       AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
       AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
       AND CASE WHEN REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')
                THEN TO_NUMBER(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'))
           END                   = V_SCP_SEQ;

    /* [C20200701-000388]                                                                       */
    /* SCP_ANL_SHIPMENT_PLAN_FG에는 없는 FCST_TYPE 추출을 위해                                  */
    /* SCP_ANL_SHIPMENT_PLAN_FG의 원천인 SCP_PLN_SHIPMENT_PLAN_PEGGING + SCP_PLN_SHIPMENT_PLAN   */
    INSERT INTO GT_SSP0046_PLAN_FG
                (
                  DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, BIZ_TYPE, PROJECT_CODE, FCST_TYPE
                , ITEM_ID, TO_SITE, INCOTERMS, FROM_SITE, BOD_ID, TRANSPORT_MODE, MEASURE, YYYYMMDD, QTY
                )
    SELECT DIVISION_ID
         , PLAN_START_YYYYMMDD
         , PLAN_TYPE
         , SEQ
         , MAX(OPERATION_GROUP)                                             AS BIZ_TYPE
         , NVL(NULLIF(RTRIM(PROJECT_CODE),''), '/')                                           AS PROJECT_CODE
         , FCST_TYPE
         , ITEM_ID
         , TO_SITE
         , INCOTERMS
         , FROM_SITE
         , BOD_ID
         , TRANSPORT_MODE
         , MEASURE
         , YYYYMMDD
         , SUM(QTY)                                                         AS QTY
      FROM (/* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046FG] 뷰 2개(SCP_OPT_SHIPMENT_PLAN_PEGGING_V, SCP_OPT_SHIPMENT_PLAN_V) 대신 원장을 사업부, 계획 시작일로 바로 읽음 */
            /*   뷰는 여기서 쓰지 않는 수요 우선순위, 내수수출 구분을 만들려고 순소요 DM_PLN_NET_DEMAND 를 함께 읽음. 집계 단위와 값 만드는 식은 뷰와 같음                          */
            SELECT V_DIVISION_ID                                            AS DIVISION_ID
                 , V_SCP_PLAN_START_YYYYMMDD                                AS PLAN_START_YYYYMMDD
                 , V_SCP_PLAN_TYPE                                          AS PLAN_TYPE
                 , V_SCP_SEQ                                                AS SEQ
                 , B.OPERATION_GROUP
                 , A.PROJECT_CODE
                 , CASE WHEN A.DEMAND_ID = 'UNPEGGING' THEN '-' ELSE NVL(A.FCST_TYPE, '-') END AS FCST_TYPE
                 , CAST(B.ITEM_ID AS VARCHAR2(50 CHAR))                     AS ITEM_ID
                 , NVL(B.TO_SITE_ID, '-')                                   AS TO_SITE
                 , (SELECT X.SSP_INCOTERMS
                      FROM SCP_MST_BOD_N_V X
                     WHERE X.DIVISION_ID = V_DIVISION_ID
                       AND X.BOD_ID      = B.BOD_ID
                       AND ROWNUM        = 1)                               AS INCOTERMS
                 , NVL(B.FROM_SITE_ID, '-')                                 AS FROM_SITE
                 , B.BOD_ID
                 , B.TRANSPORT_MODE
                 , 'SHIP_PLAN'                                              AS MEASURE
                 , B.DEPARTURE_DATE                                         AS YYYYMMDD
                 , CAST(NVL(A.QTY, 0) AS NUMBER(20,10))                     AS QTY
              FROM (/* 오더 × 수요 단위 수량 */
                    SELECT REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$')               AS SEQ_TXT
                         , M.ORDER_ID
                         , NVL(M.DEMAND_ID, 'UNPEGGING')                    AS DEMAND_ID
                         , MAX(M.PROJECT_CODE)                              AS PROJECT_CODE
                         , MAX(M.FCST_TYPE)                                 AS FCST_TYPE
                         , SUM(M.QTY)                                       AS QTY
                      FROM SCP_EGN_OTPT_SIPM_M M
                     WHERE M.DIVISION_ID         = V_DIVISION_ID
                       AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                       AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                     GROUP BY M.PLAN_ID
                            , M.ORDER_ID
                            , NVL(M.DEMAND_ID, 'UNPEGGING')
                            , M.ITEM_ID
                   ) A
                 , (/* 오더 단위 출하 */
                    SELECT REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$')               AS SEQ_TXT
                         , M.ORDER_ID
                         , M.FROM_SITE_ID
                         , M.TO_SITE_ID
                         , M.ITEM_ID
                         , M.BOD_ID
                         , M.TRANSPORT_MODE
                         , M.OPERATION_GROUP
                         , M.DEPARTURE_DATE
                      FROM SCP_EGN_OTPT_SIPM_M M
                     WHERE M.DIVISION_ID         = V_DIVISION_ID
                       AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                       AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                       AND M.OPERATION_GROUP     = V_BIZ_TYPE
                       AND M.DEPARTURE_DATE     >= V_FROM_YYYYMMDD
                       AND M.DEPARTURE_DATE     <= V_TO_YYYYMMDD
                     GROUP BY M.PLAN_ID
                            , M.ORDER_ID
                            , M.FROM_SITE_ID
                            , M.TO_SITE_ID
                            , M.ITEM_ID
                            , M.INCOTERMS
                            , M.BOD_ID
                            , M.TRANSPORT_MODE
                            , M.OPERATION_GROUP
                            , M.DEPARTURE_DATE
                            , M.ARRIVAL_DATE
                    HAVING UPPER(NVL(MAX(M.ATTRIBUTE1), '-')) NOT LIKE '%SHIP_REQ%'
                   ) B
                 , SCM_MST_PLAN P
                 , (SELECT SCM_SITE_ID
                         , MAX(SITE_TYPE)                                   AS SITE_TYPE
                      FROM SCM_MST_SITE
                     GROUP BY SCM_SITE_ID
                   ) TS
             WHERE A.ORDER_ID                = B.ORDER_ID
               AND A.SEQ_TXT                 = B.SEQ_TXT
               AND P.DIVISION_ID             = V_DIVISION_ID
               AND P.PLAN_NAME               = V_SCP_PLAN_START_YYYYMMDD
               AND P.PLAN_CYCLE              = 'WEEKLY'
               AND B.TO_SITE_ID              = TS.SCM_SITE_ID(+)
               AND NVL(TS.SITE_TYPE, '-')   <> 'PLANT'
               AND NVL(B.TO_SITE_ID, '-') NOT IN (SELECT SEGMENT1
                                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                                   WHERE LOOKUP_TYPE = 'AS_SITE_PLANT'
                                                     AND VALID_YN    = 'Y'
                                                     AND SEGMENT3    = V_DIVISION_ID)
           ) XA
     GROUP BY DIVISION_ID
            , PLAN_START_YYYYMMDD
            , PLAN_TYPE
            , SEQ
            , NVL(NULLIF(RTRIM(PROJECT_CODE),''), '/') /* [E20261009-GRPBYFIX] GROUP BY 식 = SELECT 식 */
            , FCST_TYPE
            , ITEM_ID
            , TO_SITE
            , INCOTERMS
            , FROM_SITE
            , TRANSPORT_MODE
            , BOD_ID
            , MEASURE
            , YYYYMMDD;

    /* 82 일 경우 RTF 대신 SCP_Ship_plan 추가 [CSR 요청번호:C20200121-000352][c20200403-000258] */
    INSERT INTO GT_SSP0046_PLAN
                (
                  DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                )
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.FROM_SITE
         , A.TO_SITE
         , CASE V_LANG WHEN 'EN' THEN D.DEPT_NAME_EN
                       WHEN 'CN' THEN D.DEPT_NAME_CN
                       ELSE D.DEPT_NAME_KO
           END                                                              AS DEPT
         , C.END_CUSTOMER                                                   AS END_CUSTOMER
         , A.PROJECT_CODE
         , A.INCOTERMS
         , NVL(A.FCST_TYPE, '')                                             AS FCST_TYPE
         , A.TRANSPORT_MODE                                                 AS TR_MODE
         , A.BOD_ID
         , 'SCP_SHIP_PLAN'                                                  AS MEASURE
         , A.YYYYMMDD
         , A.QTY
         , 2                                                                AS SEQ
      FROM GT_SSP0046_PLAN_FG A
         , SCM_SYS_CALENDAR_M B
         , SCM_MST_SITE C
         , SCM_MST_SITE_ITEM_DEPT_V IB
         , SCM_MST_SSO_DEPT_INFO D
     WHERE A.YYYYMMDD          = B.BASIS_YYYYMMDD
       AND A.TO_SITE           = C.SCM_SITE_ID
       AND A.DIVISION_ID       = C.DIVISION_ID
--       AND C.DEPT_ID           = D.DEPT_ID(+)
       AND A.DIVISION_ID       = IB.DIVISION_ID(+)
       AND A.TO_SITE           = IB.SCM_SITE_ID(+)
       AND A.ITEM_ID           = IB.ITEM_ID(+)
       AND IB.DEPT_ID          = D.DEPT_ID(+)
       AND A.MEASURE           = 'SHIP_PLAN'
       AND A.BIZ_TYPE          = V_BIZ_TYPE
       AND A.DIVISION_ID       = V_DIVISION_ID
       AND A.YYYYMMDD          >= V_FROM_YYYYMMDD
       AND A.YYYYMMDD          <= V_TO_YYYYMMDD
--       AND (TRIM(V_TEAM_ID) IS NULL OR C.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
       AND (TRIM(V_TEAM_ID) IS NULL OR IB.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
       AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */
       AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))));

    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046GATE]                                        */
    /*   MKT_FCST 대상이 없으면 BOD 뷰를 쓰는 아래 4문장을 실행하지 않는다(대상 0건이면 결과도 0건). */
    /*   1) 사업부에 대상 PLANT 가 있는지  2) 그 PLANT 로 지정된 MKT_FCST 가 있는지 확인           */
    /*   일자 범위는 뷰의 LT_TOTAL 구성 항목을 더한 값으로 잡아 아래 범위보다 좁지 않다.            */
    SELECT COUNT(*)
      INTO V_MKT_CNT
      FROM SCM_MST_SITE
     WHERE DIVISION_ID     = V_DIVISION_ID
       AND SITE_TYPE       = 'PLANT'
       AND OPERATION_GROUP = CASE WHEN V_BIZ_TYPE = 'P' THEN 'W' ELSE 'Z' END
       AND VALID_YN        = 'Y';

    IF V_MKT_CNT > 0
    THEN
        SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + GREATEST(-36500, NVL(MIN(LEAST(NVL(R.LT_DEPARTURE_INLAND, 0), 0) + LEAST(NVL(R.LT_WAIT_SHIPPING, 0), 0) + LEAST(NVL(R.LT_VOYAGE, 0), 0) + LEAST(NVL(R.LT_LAY_OFF_CLEARANCE, 0), 0) + LEAST(NVL(R.LT_ARRIVAL_INLAND, 0), 0)), 0)), 'YYYYMMDD')
             , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + LEAST(36500, NVL(MAX(GREATEST(NVL(R.LT_DEPARTURE_INLAND, 0), 0) + GREATEST(NVL(R.LT_WAIT_SHIPPING, 0), 0) + GREATEST(NVL(R.LT_VOYAGE, 0), 0) + GREATEST(NVL(R.LT_LAY_OFF_CLEARANCE, 0), 0) + GREATEST(NVL(R.LT_ARRIVAL_INLAND, 0), 0)
                                                                               + CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE4, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.ATTRIBUTE4, '0')) ELSE 0 END
                                                                               + CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE5, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.ATTRIBUTE5, '0')) ELSE 0 END), 0)) + 6, 'YYYYMMDD')
          INTO V_MKT_FROM_YYYYMMDD
             , V_MKT_TO_YYYYMMDD
          FROM SCP_MST_BOD B
             , SCP_MST_DISTRIBUTION_ROUTE R
         WHERE B.ROUTE_ID    = R.ROUTE_ID
           AND B.DIVISION_ID = V_DIVISION_ID;

        SELECT COUNT(*)
          INTO V_MKT_CNT
          FROM DM_PLN_MKT_FCST A
             , SCM_MST_SITE B
             , SCM_MST_SITE C
         WHERE A.DIVISION_ID       = B.DIVISION_ID
           AND A.ATTRIBUTE10       = B.SCM_SITE_ID
           AND B.SITE_TYPE         = 'PLANT'
           AND B.OPERATION_GROUP   = CASE WHEN V_BIZ_TYPE = 'P' THEN 'W' ELSE 'Z' END
           AND B.VALID_YN          = 'Y'
           AND A.DIVISION_ID       = C.DIVISION_ID
           AND A.SCM_SITE_ID       = C.SCM_SITE_ID
           AND C.SITE_TYPE         = 'SALES'
           AND C.VALID_YN          = 'Y'
           AND NVL(C.ATTRIBUTE2, 'N') = 'Y'
           AND A.MEASURE           = 'MKT_FCST'
           AND A.YYYYMMDD         >= V_MKT_FROM_YYYYMMDD
           AND A.YYYYMMDD         <= V_MKT_TO_YYYYMMDD
           AND A.QTY               > 0
           AND A.DIVISION_ID       = V_DIVISION_ID
           AND ROWNUM              = 1;
    END IF;

    IF V_MKT_CNT > 0
    THEN
    /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT]                                         */
    /*   출발일(FN_GET_SSP_ETD_DATE)은 도착일 - 리드타임(최대 6일 더 앞) 이므로                     */
    /*   리드타임 최소/최대로 도착일 범위를 먼저 좁혀 MKT_FCST 전체 기간 읽기를 없앤다.             */
    SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + LEAST(0, NVL(MIN(LEAST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)), 'YYYYMMDD')
         , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + GREATEST(0, NVL(MAX(GREATEST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)) + 6, 'YYYYMMDD')
      INTO V_MKT_FROM_YYYYMMDD
         , V_MKT_TO_YYYYMMDD
      FROM SCP_MST_BOD_N_V
     WHERE DIVISION_ID = V_DIVISION_ID;

    /* AS 고객향 DM MKT_FCST 적용                                                            */
    /* ★ 출발일 계산 함수(FN_GET_SSP_ETD_DATE)가 한 번에 0.3초 걸리므로                      */
    /*   대상을 먼저 담고, 같은 (사업부 · BOD · 도착일) 은 한 번만 계산해 붙인다.            */
    INSERT INTO GT_SSP0046_MKT
                (
                  DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, FCST_TYPE, INCOTERMS
                , BOD_ID, PLANT_SITE_ID, DM_YYYYMMDD, QTY, END_CUSTOMER, DEPT
                )
    SELECT A.DIVISION_ID
         , A.PROJECT_CODE
         , A.SCM_SITE_ID
         , A.ITEM_ID
         , A.FCST_TYPE
         , A.INCOTERMS
         , (SELECT BOD_ID
              FROM (SELECT BOD_ID
                      FROM SCP_MST_BOD_V                                        /* 현재일 기준으로 */
                     WHERE DIVISION_ID   = A.DIVISION_ID
                       AND FROM_SITE     = A.ATTRIBUTE10
                       AND TO_SITE       = A.SCM_SITE_ID
                       AND INCOTERMS     = A.INCOTERMS
                       AND BOD_VALID_YN  = 'Y'
                     ORDER BY PRIORITY
                   )
             WHERE ROWNUM = 1)                                                  AS BOD_ID
         , A.ATTRIBUTE10                                                        AS PLANT_SITE_ID
         , A.YYYYMMDD                                                           AS DM_YYYYMMDD
         , A.QTY
         , C.END_CUSTOMER
         , CASE V_LANG WHEN 'EN' THEN D.DEPT_NAME_EN
                       WHEN 'CN' THEN D.DEPT_NAME_CN
                       ELSE D.DEPT_NAME_KO
           END                                                                  AS DEPT
      FROM DM_PLN_MKT_FCST A
         , SCM_MST_SITE B
         , SCM_MST_SITE C
         , SCM_MST_SITE_ITEM_DEPT_V IB
         , SCM_MST_SSO_DEPT_INFO D
     WHERE A.DIVISION_ID       = B.DIVISION_ID
       AND A.ATTRIBUTE10       = B.SCM_SITE_ID
       AND B.SITE_TYPE         = 'PLANT'
       AND B.OPERATION_GROUP   = CASE WHEN V_BIZ_TYPE = 'P' THEN 'W' ELSE 'Z' END
       AND B.VALID_YN          = 'Y'
       AND A.DIVISION_ID       = C.DIVISION_ID
       AND A.SCM_SITE_ID       = C.SCM_SITE_ID
       AND C.SITE_TYPE         = 'SALES'
       AND C.VALID_YN          = 'Y'
--       AND C.DEPT_ID           = D.DEPT_ID(+)
       AND A.DIVISION_ID       = IB.DIVISION_ID(+)
       AND A.SCM_SITE_ID       = IB.SCM_SITE_ID(+)
       AND A.ITEM_ID           = IB.ITEM_ID(+)
       AND IB.DEPT_ID          = D.DEPT_ID(+)
       AND A.MEASURE           = 'MKT_FCST'
       AND A.YYYYMMDD          >= V_MKT_FROM_YYYYMMDD                         /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT] */
       AND A.YYYYMMDD          <= V_MKT_TO_YYYYMMDD
       AND NVL(C.ATTRIBUTE2, 'N') = 'Y'                                         /* 자동 생성 여부 */
       AND A.QTY               > 0
       AND A.DIVISION_ID       = V_DIVISION_ID
--       AND (TRIM(V_TEAM_ID) IS NULL OR C.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
       AND (TRIM(V_TEAM_ID) IS NULL OR IB.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
       AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */
       AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.ATTRIBUTE10 IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))));

    INSERT INTO GT_SSP0046_ETD
                (
                  DIVISION_ID, BOD_ID, DM_YYYYMMDD, ETD_YYYYMMDD
                )
    SELECT DIVISION_ID
         , BOD_ID
         , DM_YYYYMMDD
         , FN_GET_SSP_ETD_DATE(DIVISION_ID, BOD_ID, DM_YYYYMMDD)                AS ETD_YYYYMMDD
      FROM (SELECT DISTINCT A.DIVISION_ID
                 , A.BOD_ID
                 , A.DM_YYYYMMDD
              FROM GT_SSP0046_MKT A
                 , SCP_MST_BOD_N_V B
             WHERE A.BOD_ID = B.BOD_ID
           );

    INSERT INTO GT_SSP0046_PLAN
                (
                  DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                )
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.PLANT_SITE_ID                                                      AS FROM_SITE
         , A.SCM_SITE_ID                                                        AS TO_SITE
         , A.DEPT
         , A.END_CUSTOMER
         , A.PROJECT_CODE
         , NVL(B.SSP_INCOTERMS, B.INCOTERMS)                                    AS INCOTERMS
         , A.FCST_TYPE
         , B.TRANSPORT_MODE                                                     AS TR_MODE
         , B.BOD_ID
         , 'SCP_SHIP_PLAN'                                                      AS MEASURE
         , C.ETD_YYYYMMDD                                                       AS YYYYMMDD
         , A.QTY
         , 2                                                                    AS SEQ
      FROM GT_SSP0046_MKT A
         , SCP_MST_BOD_N_V B
         , GT_SSP0046_ETD C
     WHERE A.BOD_ID          = B.BOD_ID
       AND A.DIVISION_ID     = C.DIVISION_ID
       AND A.BOD_ID          = C.BOD_ID
       AND A.DM_YYYYMMDD     = C.DM_YYYYMMDD
       AND C.ETD_YYYYMMDD   >= V_FROM_YYYYMMDD
       AND C.ETD_YYYYMMDD   <= V_TO_YYYYMMDD;
    END IF;   /* [E20261214-SSP0046GATE] */

    IF V_BIZ_TYPE = 'A'
    THEN
        -----------------------------------------------
        -- 2019.12.23 정리
        -- 확정구간 내에서는 Ship Plan 만 가져온다.
        -- 확정구간 밖에서는 Ship Plan + Ship Req 를 가져온다.
        -- SCP Plan 을 가져오던 것을 Ship Plan 을 가져오도록 변경함 ( 2019.10.07 )
        -----------------------------------------------
        INSERT INTO GT_SSP0046_PLAN
                    (
                      DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                    , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                    )
        SELECT A.DIVISION_ID
             , A.ITEM_ID
             , A.FROM_SITE                                                  AS FROM_SITE
--             , '-'                                                           AS TO_SITE
             , '/'                                                           AS TO_SITE
--             , '-'                                                           AS DEPT
             , '/'                                                           AS DEPT
             , '/'                                                           AS END_CUSTOMER
             , '/'                                                           AS PROJECT_CODE
             , '/'                                                           AS INCOTERMS
             , '/'                                                           AS FCST_TYPE
--             , '-'                                                           AS TR_MODE
             , '/'                                                           AS TR_MODE
--             , '-'                                                           AS BOD_ID
             , '/'                                                           AS BOD_ID
             , 'SITE_MOVE'                                                  AS MEASURE
             , A.YYYYMMDD
             , A.QTY
             , 2                                                            AS SEQ
          FROM SSP_ANL_SHIP_CONFIRM A
             , SCP_MST_BOD_N_V B
             , SCM_MST_SITE C
             , SCM_MST_SITE D
         WHERE A.DIVISION_ID   = B.DIVISION_ID
           AND A.BOD_ID        = B.BOD_ID
           AND A.DIVISION_ID   = C.DIVISION_ID
           AND A.TO_SITE       = C.SCM_SITE_ID
           AND C.SITE_TYPE     = 'PLANT'
           AND C.VALID_YN      = 'Y'
           AND A.DIVISION_ID   = D.DIVISION_ID
           AND A.FROM_SITE     = D.SCM_SITE_ID
           AND D.VALID_YN      = 'Y'
           AND C.PLANT_ID     <> D.PLANT_ID
           AND A.CHANGE_TYPE   = 'C'
           AND A.BIZ_TYPE      = V_BIZ_TYPE
           AND A.QTY           > 0
           AND A.DIVISION_ID   = V_DIVISION_ID
           AND A.YYYYMMDD     >= V_FROM_YYYYMMDD
           AND A.YYYYMMDD     <= V_TO_YYYYMMDD
           AND (TRIM(V_SCM_SITE_ID) IS NULL OR A.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_SCM_SITE_ID, ','))))
           AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)));   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */

        /* 2019.10.7 scp에서 ship_plan 이 컨펌된 수량 + Req 수량이라 req도 추가함 */
        INSERT INTO GT_SSP0046_PLAN
                    (
                      DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                    , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                    )
        SELECT A.DIVISION_ID
             , A.ITEM_ID
             , A.PLANT_SITE_ID                                              AS FROM_SITE
--             , '-'                                                           AS TO_SITE
             , '/'                                                           AS TO_SITE
--             , '-'                                                           AS DEPT
             , '/'                                                           AS DEPT
             , '/'                                                           AS END_CUSTOMER
             , '/'                                                           AS PROJECT_CODE
             , '/'                                                           AS INCOTERMS
             , '/'                                                           AS FCST_TYPE
--             , '-'                                                           AS TR_MODE
             , '/'                                                           AS TR_MODE
--             , '-'                                                           AS BOD_ID
             , '/'                                                           AS BOD_ID
             , 'SITE_MOVE'                                                  AS MEASURE
             , A.YYYYMMDD
             , A.QTY
             , 2                                                            AS SEQ
          FROM DM_PLN_SHIPMENT_REQ A
             , SCM_MST_SITE B
             , SCM_MST_SITE C
         WHERE A.DIVISION_ID      = B.DIVISION_ID
           AND A.PLANT_SITE_ID    = B.SCM_SITE_ID
           AND B.SITE_TYPE        = 'PLANT'
           AND B.OPERATION_GROUP  = V_BIZ_TYPE
           AND B.OSP_YN           = 'N'
           AND B.VALID_YN         = 'Y'
           AND A.DIVISION_ID      = C.DIVISION_ID
           AND A.SCM_SITE_ID      = C.SCM_SITE_ID
           AND C.SITE_TYPE        = 'PLANT'
           AND C.VALID_YN         = 'Y'
           AND A.MEASURE          = 'SHIP_REQ'                                  /* 확정 후 수정할 것 */
           AND A.QTY              > 0
           AND A.DIVISION_ID      = V_DIVISION_ID
           AND A.YYYYMMDD        >= V_FROM_YYYYMMDD
           AND A.YYYYMMDD        <= V_TO_YYYYMMDD
           AND A.YYYYMMDD        >= TO_CHAR(SYSDATE + NVL(B.SHIP_FROZEN, 0), 'YYYYMMDD')     /* 2019.12.23 */
           AND (TRIM(V_SCM_SITE_ID) IS NULL OR A.PLANT_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_SCM_SITE_ID, ','))))
           AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)));   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */

        -----------------------------------------------
        -- 5. Internal movement
        -----------------------------------------------
        INSERT INTO GT_SSP0046_PLAN
                    (
                      DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                    , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                    )
        SELECT A.DIVISION_ID
             , A.ITEM_ID
             , B.SCM_SITE_ID                                                AS FROM_SITE
--             , '-'                                                           AS TO_SITE
             , '/'                                                           AS TO_SITE
--             , '-'                                                           AS DEPT
             , '/'                                                           AS DEPT
             , '/'                                                           AS END_CUSTOMER
             , '/'                                                           AS PROJECT_CODE
             , '/'                                                           AS INCOTERMS
             , '/'                                                           AS FCST_TYPE
--             , '-'                                                           AS TR_MODE
             , '/'                                                           AS TR_MODE
--             , '-'                                                           AS BOD_ID
             , '/'                                                           AS BOD_ID
             , 'INTN_MOVEMENT'                                              AS MEASURE
             , TO_CHAR(A.PLAN_DATE, 'YYYYMMDD')                             AS YYYYMMDD
             , A.QTY
             , 5                                                            AS SEQ
          FROM SCM_DNM_CELL_INHOUSE_PLAN_SN A
             , SCM_MST_SITE B
         WHERE A.DIVISION_ID      = B.DIVISION_ID
           AND A.PLANT_ID         = B.PLANT_ID
           AND B.SITE_TYPE        = 'PLANT'
           AND B.OSP_YN           = 'N'
           AND B.VALID_YN         = 'Y'
           AND B.OPERATION_GROUP  = V_BIZ_TYPE
           AND A.CATEGORY         = 'MOVING'
           AND A.QTY              > 0
           AND A.DIVISION_ID      = V_DIVISION_ID
           AND A.PLAN_DATE       >= TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD')
           AND A.PLAN_DATE       <= TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD')
           AND (TRIM(V_PLANT_SITE_ID) IS NULL OR B.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))))
           AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)));   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */

    END IF;
    --------------------------------- CELL Biz 끝 -------------------------------------------------------------

    -----------------------------------------------
    -- 2. Ship Plan : SSP(Daily) Sales향 Shipment Plan
    -----------------------------------------------
    INSERT INTO GT_SSP0046_PLAN
                (
                  DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                )
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.FROM_SITE
         , A.TO_SITE
         , CASE V_LANG WHEN 'EN' THEN D.DEPT_NAME_EN
                       WHEN 'CN' THEN D.DEPT_NAME_CN
                       ELSE D.DEPT_NAME_KO
           END                                                              AS DEPT
         , C.END_CUSTOMER
         , A.PROJECT_CODE
         , B.SSP_INCOTERMS                                                  AS INCOTERMS
         , A.FCST_TYPE
         , B.TRANSPORT_MODE                                                 AS TR_MODE
         , B.BOD_ID
         , 'SHIP_PLAN'                                                      AS MEASURE
         , A.YYYYMMDD
         , A.QTY
         , 2                                                                AS SEQ
      FROM SSP_ANL_SHIP_CONFIRM A
         , SCP_MST_BOD_N_V B
         , SCM_MST_SITE C
         , SCM_MST_SITE_ITEM_DEPT_V IB
         , SCM_MST_SSO_DEPT_INFO D
     WHERE A.DIVISION_ID   = B.DIVISION_ID
       AND A.BOD_ID        = B.BOD_ID
       AND A.DIVISION_ID   = C.DIVISION_ID
       AND A.TO_SITE       = C.SCM_SITE_ID
       AND (C.SITE_TYPE = 'SALES' OR (C.SITE_TYPE = 'PLANT' AND C.OSP_YN = 'Y'))
       AND C.VALID_YN      = 'Y'
--       AND C.DEPT_ID       = D.DEPT_ID(+)
       AND A.DIVISION_ID   = IB.DIVISION_ID(+)
       AND A.TO_SITE       = IB.SCM_SITE_ID(+)
       AND A.ITEM_ID       = IB.ITEM_ID(+)
       AND IB.DEPT_ID      = D.DEPT_ID(+)
       AND EXISTS (SELECT 1                                                     /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] CELL/PACK 구분, 품목 PK 로 확인 */
                     FROM SCM_MST_ITEM_SN IA
                    WHERE IA.ITEM_ID             = A.ITEM_ID
                      AND IA.DIVISION_ID         = A.DIVISION_ID
                      AND IA.ACTIVE_FLAG         = 'Y'
                      AND IA.SCP_OPERATION_GROUP = V_BIZ_TYPE)
       AND A.TO_SITE NOT IN (SELECT SEGMENT1
                               FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                              WHERE LOOKUP_TYPE = 'AS_SITE_PLANT'
                                AND VALID_YN    = 'Y'
                                AND SEGMENT3    = V_DIVISION_ID)
       AND A.CHANGE_TYPE   = 'C'
       AND A.QTY           > 0
       AND A.DIVISION_ID   = V_DIVISION_ID
       AND A.YYYYMMDD     >= V_FROM_YYYYMMDD
       AND A.YYYYMMDD     <= V_TO_YYYYMMDD
       AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))))
       AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */
     UNION ALL
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.FROM_SITE
         , A.TO_SITE
         , A.DEPT
         , A.END_CUSTOMER
         , A.PROJECT_CODE
         , A.INCOTERMS
         , A.FCST_TYPE
         , A.TR_MODE
         , A.BOD_ID
         , 'SHIP_PLAN'                                                      AS MEASURE
         , A.YYYYMMDD
         , A.QTY
         , 2                                                                AS SEQ
      FROM GT_SSP0046_SHIP_REQ A
         , SCM_MST_SITE B
     WHERE A.DIVISION_ID   = B.DIVISION_ID(+)
       AND A.FROM_SITE     = B.SCM_SITE_ID(+)
       AND B.VALID_YN(+)   = 'Y'
       /* 확정구간의 다음날짜가 나오므로 >= 로 처리함                                                 */
       /* [SSP0046] 기준 = 어제 + FN_GET_ANL_SHIP_FROZEN_DAY_CNT('SSP', 사업부, FROM_SITE, 오늘)      */
       AND A.YYYYMMDD     >= TO_CHAR(TO_DATE(V_CUTOFF_DATE_PREV, 'YYYYMMDD')
                                     + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, V_DIVISION_ID, A.FROM_SITE, V_CUTOFF_NEXT_DATE), 'YYYYMMDD');

    -----------------------------------------------
    -- 6. TOTOAL(PLAN)
    -----------------------------------------------
    INSERT INTO GT_SSP0046_PLAN
                (
                  DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                )
    SELECT DIVISION_ID
         , ITEM_ID
         , FROM_SITE                                                        AS FROM_SITE
--         , '-'                                                               AS TO_SITE
         , '/'                                                               AS TO_SITE
--         , '-'                                                               AS DEPT
         , '/'                                                               AS DEPT
         , '/'                                                               AS END_CUSTOMER
         , '/'                                                               AS PROJECT_CODE
         , '/'                                                               AS INCOTERMS
         , '/'                                                               AS FCST_TYPE
--         , '-'                                                               AS TR_MODE
         , '/'                                                               AS TR_MODE
--         , '-'                                                               AS BOD_ID
         , '/'                                                               AS BOD_ID
         , 'TOTAL_PLAN'                                                     AS MEASURE
         , YYYYMMDD
         , SUM(QTY)                                                         AS QTY
         , 6                                                                AS SEQ
      FROM (SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.FROM_SITE                                              AS FROM_SITE
                 , A.YYYYMMDD
                 , SUM(CASE WHEN A.MEASURE IN ('SHIP_PLAN', 'SITE_MOVE', 'INTN_MOVEMENT') THEN A.QTY ELSE 0 END) AS QTY
              FROM GT_SSP0046_PLAN A
             GROUP BY A.DIVISION_ID
                    , A.ITEM_ID
                    , A.YYYYMMDD
                    , A.FROM_SITE
           ) XA
     GROUP BY DIVISION_ID
            , ITEM_ID
            , YYYYMMDD
            , FROM_SITE;

    -----------------------------------------------
    -- 7. TOTOAL(REQ)
    -----------------------------------------------
    INSERT INTO GT_SSP0046_PLAN
                (
                  DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                )
    SELECT IA.DIVISION_ID
         , IA.ITEM_ID
         , IA.FROM_SITE                                                     AS FROM_SITE
--         , '-'                                                               AS TO_SITE
         , '/'                                                               AS TO_SITE
--         , '-'                                                               AS DEPT
         , '/'                                                               AS DEPT
         , '/'                                                               AS END_CUSTOMER
         , '/'                                                               AS PROJECT_CODE
         , '/'                                                               AS INCOTERMS
         , '/'                                                               AS FCST_TYPE
--         , '-'                                                               AS TR_MODE
         , '/'                                                               AS TR_MODE
--         , '-'                                                               AS BOD_ID
         , '/'                                                               AS BOD_ID
         , 'TOTAL_REQ'                                                      AS MEASURE
         , IA.YYYYMMDD
         , SUM(IA.QTY)                                                      AS QTY
         , 7                                                                AS SEQ
      FROM (SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.FROM_SITE                                              AS FROM_SITE
                 , A.MEASURE
                 , A.YYYYMMDD
                 , SUM(CASE WHEN A.MEASURE IN ('SHIP_REQ', 'SITE_MOVE', 'INTN_MOVEMENT') THEN A.QTY ELSE 0 END) AS QTY
              FROM GT_SSP0046_SHIP_REQ A
             GROUP BY A.DIVISION_ID
                    , A.ITEM_ID
                    , A.YYYYMMDD
                    , A.MEASURE
                    , A.FROM_SITE
             UNION ALL
            SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.FROM_SITE                                              AS FROM_SITE
                 , A.MEASURE
                 , A.YYYYMMDD
                 , SUM(CASE WHEN A.MEASURE IN ('SHIP_REQ', 'SITE_MOVE', 'INTN_MOVEMENT') THEN A.QTY ELSE 0 END) AS QTY
              FROM GT_SSP0046_PLAN A
             GROUP BY A.DIVISION_ID
                    , A.ITEM_ID
                    , A.YYYYMMDD
                    , A.MEASURE
                    , A.FROM_SITE
           ) IA
     GROUP BY IA.DIVISION_ID
            , IA.ITEM_ID
            , IA.YYYYMMDD
            , IA.FROM_SITE;

    IF V_BIZ_TYPE = 'P'
    THEN
        IF V_DIVISION_ID = '81'
        THEN
            -----------------------------------------------
            -- 6. PACK_FP
            -----------------------------------------------
            INSERT INTO GT_SSP0046_PLAN
                        (
                          DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                        , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                        )
            SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.SCM_SITE_ID                                            AS FROM_SITE
--                 , '-'                                                       AS TO_SITE
                 , '/'                                                       AS TO_SITE
--                 , '-'                                                       AS DEPT
                 , '/'                                                       AS DEPT
                 , '/'                                                       AS END_CUSTOMER
                 , '/'                                                       AS PROJECT_CODE
                 , '/'                                                       AS INCOTERMS
                 , '/'                                                       AS FCST_TYPE
--                 , '-'                                                       AS TR_MODE
                 , '/'                                                       AS TR_MODE
--                 , '-'                                                       AS BOD_ID
                 , '/'                                                       AS BOD_ID
                 , 'PACK_FP'                                                AS MEASURE
                 , A.PLAN_DATE                                              AS YYYYMMDD
                 , A.PLAN_QTY                                               AS QTY
                 , 8                                                        AS SEQ
              FROM SSP_DNM_FP_PLAN_FROZEN A
                 , SCM_MST_SITE B
             WHERE A.DIVISION_ID      = B.DIVISION_ID
               AND A.SCM_SITE_ID      = B.SCM_SITE_ID
               AND B.SITE_TYPE        = 'PLANT'
               AND B.OSP_YN           = 'N'
               AND B.VALID_YN         = 'Y'
               AND A.OPERATION_ID    IN (SELECT B.SEGMENT4
                                           FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
                                              , SCM_ADM_LOOKUP_MASTER_DETAIL B
                                          WHERE A.SEGMENT1    = B.SEGMENT1
                                            AND A.LOOKUP_TYPE = 'LOCATION_GROUP'
                                            AND A.SEGMENT3    = 'P'                 /* PACK 공정 */
                                            AND A.SEGMENT4    = 'Y'                 /* CAPA 공정 여부 */
                                            AND A.SEGMENT5    = 'Y'                 /* LINE 별 CAPA 적용 공정 */
                                            AND A.VALID_YN    = 'Y'
                                            AND B.LOOKUP_TYPE = 'LOCATION_GROUP_ROUTE'
                                            AND B.VALID_YN    = 'Y'
                                            AND B.SEGMENT3    = 'Y')                /* CAPA 세부 공정 여부 */
               AND A.DIVISION_ID      = V_DIVISION_ID
               AND A.PLAN_DATE       >= V_FROM_YYYYMMDD
               AND A.PLAN_DATE       <= V_TO_YYYYMMDD
               AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))))
               AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */
             UNION ALL
            /* A/S PLANT ETA 기준 */
            SELECT A.DIVISION_ID                                            AS DIVISION_ID
                 , A.ITEM_ID                                                AS ITEM_ID
                 , A.TO_SITE                                                AS FROM_SITE
--                 , '-'                                                       AS TO_SITE
                 , '/'                                                       AS TO_SITE
--                 , '-'                                                       AS DEPT
                 , '/'                                                       AS DEPT
                 , '/'                                                       AS END_CUSTOMER
                 , '/'                                                       AS PROJECT_CODE
                 , '/'                                                       AS INCOTERMS
                 , '/'                                                       AS FCST_TYPE
--                 , '-'                                                       AS TR_MODE
                 , '/'                                                       AS TR_MODE
--                 , '-'                                                       AS BOD_ID
                 , '/'                                                       AS BOD_ID
                 , 'PACK_FP'                                                AS MEASURE
                 , A.ETA_DATE                                               AS YYYYMMDD
                 , A.QTY                                                    AS QTY
                 , 8                                                        AS SEQ
              FROM SSP_ANL_SHIP_CONFIRM A
                 , SCM_MST_SITE B
             WHERE A.DIVISION_ID      = B.DIVISION_ID
               AND A.TO_SITE          = B.SCM_SITE_ID
               AND B.OPERATION_GROUP  = 'W'
               AND B.SITE_TYPE        = 'PLANT'
               AND B.VALID_YN         = 'Y'
               AND A.QTY              > 0
               AND A.DIVISION_ID      = V_DIVISION_ID
               AND A.ETA_DATE        >= V_FROM_YYYYMMDD
               AND A.ETA_DATE        <= V_TO_YYYYMMDD
               AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.TO_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))))
               AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)));   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */

        ELSIF V_DIVISION_ID = '82'
        THEN
            /* 해당 쿼리는 최근 2주간 실행된 SCP Plan중 가장 최신의 Plan 수량을 가져오는 쿼리로 보입니다. (Pack 대상) */
            INSERT INTO GT_SSP0046_PLAN
                        (
                          DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                        , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                        )
            SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.SCM_SITE_ID                                            AS FROM_SITE
--                 , '-'                                                       AS TO_SITE
                 , '/'                                                       AS TO_SITE
--                 , '-'                                                       AS DEPT
                 , '/'                                                       AS DEPT
                 , '/'                                                       AS END_CUSTOMER
                 , '/'                                                       AS PROJECT_CODE
                 , '/'                                                       AS INCOTERMS
                 , '/'                                                       AS FCST_TYPE
--                 , '-'                                                       AS TR_MODE
                 , '/'                                                       AS TR_MODE
--                 , '-'                                                       AS BOD_ID
                 , '/'                                                       AS BOD_ID
                 , 'PACK_FP'                                                AS MEASURE      /* SCP PROD Plan */
                 , A.YYYYMMDD
                 , A.QTY
                 , 8                                                        AS SEQ
              FROM SCP_ANL_PRODUCTION_PLAN A
                 , SCM_MST_SITE B
                 , (SELECT DIVISION_ID
                         , PLAN_START_YYYYMMDD
                         , PLAN_TYPE
                         , PLAN_SEQ
                         , PLAN_ID
                         , MODELING_ID
                         , ROW_NUMBER() OVER (ORDER BY PLAN_START_YYYYMMDD DESC, PLAN_SEQ DESC) AS ROW_NUM
                      FROM (SELECT DIVISION_ID
                                 , PLAN_START_YYYYMMDD
                                 , PLAN_TYPE
                                 , PLAN_SEQ
                                 , PLAN_ID
                                 , MODELING_ID
                              FROM SCP_PLAN_VERSION_V
                             WHERE DIVISION_ID          = V_DIVISION_ID
                               AND PLAN_CYCLE           = 'WEEKLY'
                               AND PLAN_TYPE            = 'FN'
                               AND PLAN_START_YYYYMMDD >= TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 14, 'YYYYMMDD')
                           ) IA
                   ) SA
             WHERE A.DIVISION_ID         = SA.DIVISION_ID
               AND A.PLAN_START_YYYYMMDD = SA.PLAN_START_YYYYMMDD
               AND A.PLAN_TYPE           = SA.PLAN_TYPE
               AND A.SEQ                 = SA.PLAN_SEQ
               AND SA.ROW_NUM            = 1
               AND A.DIVISION_ID         = B.DIVISION_ID
               AND A.SCM_SITE_ID         = B.SCM_SITE_ID
               AND B.SITE_TYPE           = 'PLANT'
               AND B.OPERATION_GROUP     = 'P'
               AND B.VALID_YN            = 'Y'
               AND A.MEASURE             = 'PROD_PLAN_AMEND'
               AND A.QTY                 > 0
               AND A.DIVISION_ID         = V_DIVISION_ID
               AND A.YYYYMMDD           >= V_FROM_YYYYMMDD
               AND A.YYYYMMDD           <= V_TO_YYYYMMDD
               AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))))
               AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */
             UNION ALL
            /* A/S PLANT ETA 기준 */
            SELECT A.DIVISION_ID                                            AS DIVISION_ID
                 , A.ITEM_ID                                                AS ITEM_ID
                 , A.TO_SITE                                                AS FROM_SITE
--                 , '-'                                                       AS TO_SITE
                 , '/'                                                       AS TO_SITE
--                 , '-'                                                       AS DEPT
                 , '/'                                                       AS DEPT
                 , '/'                                                       AS END_CUSTOMER
                 , '/'                                                       AS PROJECT_CODE
                 , '/'                                                       AS INCOTERMS
                 , '/'                                                       AS FCST_TYPE
--                 , '-'                                                       AS TR_MODE
                 , '/'                                                       AS TR_MODE
--                 , '-'                                                       AS BOD_ID
                 , '/'                                                       AS BOD_ID
                 , 'PACK_FP'                                                AS MEASURE
                 , A.ETA_DATE                                               AS YYYYMMDD
                 , A.QTY                                                    AS QTY
                 , 8                                                        AS SEQ
              FROM SSP_ANL_SHIP_CONFIRM A
                 , SCM_MST_SITE B
             WHERE A.DIVISION_ID      = B.DIVISION_ID
               AND A.TO_SITE          = B.SCM_SITE_ID
               AND B.OPERATION_GROUP  = 'W'
               AND B.SITE_TYPE        = 'PLANT'
               AND B.VALID_YN         = 'Y'
               AND A.QTY              > 0
               AND A.DIVISION_ID      = V_DIVISION_ID
               AND A.ETA_DATE        >= V_FROM_YYYYMMDD
               AND A.ETA_DATE        <= V_TO_YYYYMMDD
               AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.TO_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))))
               AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)));   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */

        END IF;
    END IF;

    IF V_BIZ_TYPE = 'A'
    THEN
        -----------------------------------------------
        -- 7. Inspection plan : FP 특성계획
        -----------------------------------------------
        INSERT INTO GT_SSP0046_PLAN
                    (
                      DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                    , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                    )
        SELECT A.DIVISION_ID
             , A.ITEM_ID
             , A.SCM_SITE_ID                                                AS FROM_SITE
--             , '-'                                                           AS TO_SITE
             , '/'                                                           AS TO_SITE
--             , '-'                                                           AS DEPT
             , '/'                                                           AS DEPT
             , '/'                                                           AS END_CUSTOMER
             , '/'                                                           AS PROJECT_CODE
             , '/'                                                           AS INCOTERMS
             , '/'                                                           AS FCST_TYPE
--             , '-'                                                           AS TR_MODE
             , '/'                                                           AS TR_MODE
--             , '-'                                                           AS BOD_ID
             , '/'                                                           AS BOD_ID
             , 'INSP_PLAN'                                                  AS MEASURE
             , A.PLAN_DATE                                                  AS YYYYMMDD
             , A.PLAN_QTY                                                   AS QTY
             , 8                                                            AS SEQ
          FROM SSP_DNM_FP_PLAN_FROZEN A
             , SCM_MST_SITE B
         WHERE A.DIVISION_ID      = B.DIVISION_ID
           AND A.SCM_SITE_ID      = B.SCM_SITE_ID
           AND B.SITE_TYPE        = 'PLANT'
           AND B.OSP_YN           = 'N'
           AND B.VALID_YN         = 'Y'
           /* (참고) division_id <> '40' 일때는 'F6000' 데이터만 존재 */
           AND A.OPERATION_ID    IN (SELECT SEGMENT1
                                       FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                      WHERE LOOKUP_TYPE = 'OPERATION_CHAR'
                                        AND VALID_YN    = 'Y')
           AND (EXISTS (SELECT 1
                          FROM GT_SSP0046_SHIP_REQ SA
                         WHERE SA.DIVISION_ID = A.DIVISION_ID
                           AND SA.ITEM_ID     = A.ITEM_ID)
             OR EXISTS (SELECT 1
                          FROM GT_SSP0046_PLAN SA
                         WHERE SA.DIVISION_ID = A.DIVISION_ID
                           AND SA.ITEM_ID     = A.ITEM_ID))
           AND A.DIVISION_ID      = V_DIVISION_ID
           AND A.PLAN_DATE       >= V_FROM_YYYYMMDD
           AND A.PLAN_DATE       <= V_TO_YYYYMMDD
           AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))));

    END IF;

    /* ROW DATA 생성 */
    INSERT INTO GT_SSP0046_SHIP_ROW
                (
                  DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                )
    SELECT IA.DIVISION_ID
         , IA.ITEM_ID
         , MAX(NVL(XA.NICK_NAME, ''))                                       AS NICK_NAME
         , IA.FROM_SITE
         , IA.TO_SITE
         , IA.DEPT
         , IA.END_CUSTOMER
         , IA.PROJECT_CODE
         , IA.INCOTERMS
         , IA.FCST_TYPE
         , IA.TR_MODE
         , NULL                                                             AS BOD_ID
         , IA.MEASURE
         , IA.YYYYMMDD
         , SUM(IA.QTY)                                                      AS QTY
         , IA.SEQ
      FROM (/* 1.RTF, 2.SHIP_PLAN, 4.TOTOAL(PLAN), 5.TOTOAL(REQ), 6.PACK FP */
            SELECT DIVISION_ID
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , DEPT
                 , END_CUSTOMER
                 , PROJECT_CODE
                 , INCOTERMS
                 , FCST_TYPE
                 , TR_MODE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , SEQ
              FROM GT_SSP0046_PLAN
             UNION ALL
            /* 3.SHIP REQ 추가 */
            SELECT DIVISION_ID
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , DEPT
                 , END_CUSTOMER
                 , PROJECT_CODE
                 , INCOTERMS
                 , FCST_TYPE
                 , TR_MODE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , 3                                                        AS SEQ
              FROM GT_SSP0046_SHIP_REQ
           ) IA
         , (SELECT X.DIVISION_ID                                                /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046NICK] 품목마다 기본키로 읽음 */
                 , X.ITEM_ID
                 , (SELECT MAX(M.NICK_NAME)
                      FROM SCM_MST_ITEM_SN M
                     WHERE M.ITEM_ID     = X.ITEM_ID
                       AND M.DIVISION_ID = X.DIVISION_ID
                       AND M.ACTIVE_FLAG = 'Y'
                       AND ROWNUM       >= 1)                               AS NICK_NAME
              FROM (SELECT DIVISION_ID, ITEM_ID FROM GT_SSP0046_PLAN
                     UNION
                    SELECT DIVISION_ID, ITEM_ID FROM GT_SSP0046_SHIP_REQ) X
             WHERE X.DIVISION_ID = V_DIVISION_ID
           ) XA
     WHERE IA.ITEM_ID     = XA.ITEM_ID(+)
       AND IA.DIVISION_ID = XA.DIVISION_ID(+)
     GROUP BY IA.DIVISION_ID
            , IA.ITEM_ID
            , IA.FROM_SITE
            , IA.TO_SITE
            , IA.DEPT
            , IA.END_CUSTOMER
            , IA.PROJECT_CODE
            , IA.INCOTERMS
            , IA.FCST_TYPE
            , IA.TR_MODE
            , IA.MEASURE
            , IA.YYYYMMDD
            , IA.SEQ;

    -----------------------------------------------
    -- 8. W/H BOH(Plan) : Cell Plant의 Cell 재고
    --                    일자별 BOH 계산  : BOH(D+1) = BOH(D) - Ship Req(D) - Customer Req(D) - Internal movement(D) + Inspection Plan(D)
    -----------------------------------------------
    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046STK] 최근 일자부터 읽어 첫 1행에서 멈춤. 재고 임시 표는 81 재고 계산에만 쓰므로 81 만 담음 */
    IF V_DIVISION_ID = '81'
    THEN
    SELECT TO_CHAR(MAX(CUTOFF_DATE), 'YYYYMMDD')
      INTO V_CUTOFF_DATE
      FROM (SELECT CUTOFF_DATE
              FROM (SELECT CUTOFF_DATE
                      FROM SSP_DNM_STOCK_C
                     WHERE DIVISION_ID  = V_DIVISION_ID
                       AND STOCK_TYPE  IN ('INVENTORY', 'WIP')
                       AND CUTOFF_DATE  > TO_DATE(V_STOCK_YYYYMMDD, 'YYYYMMDD')         /* 현재일 - 3 */
                       AND CUTOFF_DATE <= TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD')          /* 변수 : 현재일 */
                     ORDER BY CUTOFF_DATE DESC)
             WHERE ROWNUM = 1);

    INSERT INTO GT_SSP0046_STOCK
                (
                  DIVISION_ID, SCM_SITE_ID, STORAGE_ID, ITEM_ID, SSP_QTY, YYYYMMDD
                )
    SELECT DIVISION_ID
         , SCM_SITE_ID
         , STORAGE_ID
         , ITEM_ID
         , SSP_QTY
         , TO_CHAR(CUTOFF_DATE, 'YYYYMMDD')                                 AS YYYYMMDD
      FROM SSP_DNM_STOCK_C
     WHERE DIVISION_ID  = V_DIVISION_ID
       /* [SSP0046] STOCK_TYPE 조건 없음 (AS-IS SSP0046) */
       AND CUTOFF_DATE  = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD');
    END IF;   /* [E20261214-SSP0046STK] */

    /* 사업부별 기초재고 */
    INSERT INTO GT_SSP0046_BOH
                (
                  DIVISION_ID, ITEM_ID, FROM_SITE, YYYYMMDD, QTY
                )
    SELECT IA.DIVISION_ID
         , IA.ITEM_ID
         , IA.FROM_SITE
         , IA.YYYYMMDD
         , SUM(IA.QTY)                                                      AS QTY
      FROM (SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.SCM_SITE_ID                                            AS FROM_SITE
                 , V_FROM_YYYYMMDD                                          AS YYYYMMDD
                 , A.SSP_QTY                                                AS QTY      /* SSP용 */
              FROM GT_SSP0046_STOCK A
                 , SCM_MST_SITE B
                 , SCP_MST_FINAL_ITEM C
                 , (SELECT DISTINCT A.STORAGE_ID
                         , A.LOCATION_CODE
                         , A.SCM_SITE_ID
                         , A.DIVISION_ID
                      FROM SCM_MST_LOCATION A
                         , SCM_MST_SITE B
                         , GT_SSP0046_LOC C
                     WHERE A.SCM_SITE_ID     = B.SCM_SITE_ID
                       AND B.DIVISION_ID     = V_DIVISION_ID
                       AND B.VALID_YN        = 'Y'
                       AND B.OPERATION_GROUP = V_BIZ_TYPE                       /* Cell Plant Site */
                       AND A.DIVISION_ID     = C.DIVISION_ID
                       AND A.LOCATION_CODE   = C.LOC_CODE
                       AND C.SHT_NAME        = V_SHEET_NAME
                       AND A.DIVISION_ID     = V_DIVISION_ID
                       AND A.VALID_YN        = 'Y'
                       AND A.STORAGE_ID     IS NOT NULL
                       -- AND A.STORAGE_ID     <> ''   -- [E20261113-EMPTYCMP] 빈 문자열 비교 보완(Oracle 은 '' 가 NULL)
                    /* [SSP0046] SSP_AS_DIV_SLOC(AS 창고) UNION 없음 (AS-IS SSP0046) */
                   ) XA                                                         /* 셀 storage_id 별 사용대상 조회 */
             WHERE A.DIVISION_ID      = B.DIVISION_ID
               AND A.SCM_SITE_ID      = B.SCM_SITE_ID
               AND B.DIVISION_ID      = V_DIVISION_ID
               AND B.SITE_TYPE        = 'PLANT'
               AND B.OPERATION_GROUP  = V_BIZ_TYPE                /* [SSP0046] W 제외 */
               AND B.VALID_YN         = 'Y'
               AND A.DIVISION_ID      = XA.DIVISION_ID
               AND A.SCM_SITE_ID      = XA.SCM_SITE_ID
               AND A.STORAGE_ID       = XA.STORAGE_ID
               AND A.DIVISION_ID      = C.DIVISION_ID
               AND A.ITEM_ID          = C.ITEM_ID
               AND C.OPERATION_GROUP  = V_BIZ_TYPE                /* [SSP0046] W 제외 */
               AND V_DIVISION_ID      = '81'
               AND (TRIM(V_SCM_SITE_ID) IS NULL OR A.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_SCM_SITE_ID, ','))))
               AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */
           ) IA
     WHERE V_DIVISION_ID = '81'
     GROUP BY IA.DIVISION_ID
            , IA.ITEM_ID
            , IA.FROM_SITE
            , IA.YYYYMMDD
     /* [CSR 요청번호:C20200121-000352] */
     UNION ALL
    SELECT IA.DIVISION_ID
         , IA.ITEM_ID
         , IA.FROM_SITE
         , IA.YYYYMMDD
         , SUM(IA.QTY)                                                      AS QTY
      FROM (SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.SCM_SITE_ID                                            AS FROM_SITE
                 , V_FROM_YYYYMMDD                                          AS YYYYMMDD
                 , A.SSP_QTY                                                AS QTY      /* SSP용 */
              /* [E20261125-BOHONCE] 재고 뷰를 1번만 읽고 사이트별 최근 재고 일자는 같은 읽기에서 구함 */
              /* (종전 : 같은 뷰를 2번 읽어 클라우드 1회 960초)                                         */
              FROM (SELECT V.DIVISION_ID
                         , V.SITE_ID
                         , V.SCM_SITE_ID
                         , V.ITEM_ID
                         , V.SSP_QTY
                         , V.CUTOFF_DATE
                         , MAX(V.CUTOFF_DATE) OVER (PARTITION BY V.DIVISION_ID, V.SITE_ID) AS MAX_CUTOFF_DATE
                      FROM SSP_DNM_ESS_PACKER_STOCK_V V
                     WHERE V.DIVISION_ID  = V_DIVISION_ID
                       AND V.CUTOFF_DATE  > TO_DATE(V_STOCK_YYYYMMDD, 'YYYYMMDD')     /* 현재일 - 3 */
                       AND V.CUTOFF_DATE <= TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD')      /* 변수 : 현재일 */
                       AND V_DIVISION_ID  = '82'
                   ) A
                 , SCM_MST_SITE B
                 , SCP_MST_FINAL_ITEM C
             WHERE A.CUTOFF_DATE      = A.MAX_CUTOFF_DATE
               AND A.DIVISION_ID      = B.DIVISION_ID
               AND A.SCM_SITE_ID      = B.SCM_SITE_ID
               AND B.DIVISION_ID      = V_DIVISION_ID
               AND B.SITE_TYPE        = 'PLANT'
               AND B.OPERATION_GROUP  = V_BIZ_TYPE                /* [SSP0046] W 제외 */
               AND B.VALID_YN         = 'Y'
               AND A.DIVISION_ID      = C.DIVISION_ID
               AND A.ITEM_ID          = C.ITEM_ID
               AND C.OPERATION_GROUP  = V_BIZ_TYPE                /* [SSP0046] W 제외 */
               AND V_DIVISION_ID      = '82'
               AND (TRIM(V_SCM_SITE_ID) IS NULL OR A.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_SCM_SITE_ID, ','))))
               AND (TRIM(V_ITEM_ID) IS NULL OR A.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */
           ) IA
     WHERE V_DIVISION_ID = '82'
     GROUP BY IA.DIVISION_ID
            , IA.ITEM_ID
            , IA.FROM_SITE
            , IA.YYYYMMDD;

    INSERT INTO GT_SSP0046_SHIP_ROW
                (
                  DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY, SEQ
                )
    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046BOH] 달력 × 계획 부등호 조인 2번을 일자별 누적 합계로 바꿈                */
    /*   PLAN_EV, REQ_EV = 그 날 더하고 뺄 양, IN_QTY = 다음 날부터 더하는 양(PACK_FP, INSP_PLAN). 시작일 전 입고는 첫날에 더함 */
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.NICK_NAME
         , A.FROM_SITE                                                      AS FROM_SITE
--         , '-'                                                               AS TO_SITE
         , '/'                                                               AS TO_SITE
--         , '-'                                                               AS DEPT
         , '/'                                                               AS DEPT
         , '/'                                                               AS END_CUSTOMER
         , '/'                                                               AS PROJECT_CODE
         , '/'                                                               AS INCOTERMS
         , '/'                                                               AS FCST_TYPE
--         , '-'                                                               AS TR_MODE
         , '/'                                                               AS TR_MODE
--         , '-'                                                               AS BOD_ID
         , '/'                                                               AS BOD_ID
         , M.MEASURE                                                        AS MEASURE
         , A.YYYYMMDD
         , CASE WHEN M.MEASURE = 'WH_BOH_PLAN' THEN A.PLAN_QTY ELSE A.REQ_QTY END + NVL(B.QTY, 0) AS QTY
         , 9                                                                AS SEQ
      FROM (SELECT D.DIVISION_ID
                 , D.ITEM_ID
                 , D.NICK_NAME
                 , D.FROM_SITE
                 , D.YYYYMMDD
                 , SUM(NVL(C.PLAN_EV, 0)) OVER (PARTITION BY D.DIVISION_ID, D.ITEM_ID, D.NICK_NAME, D.FROM_SITE ORDER BY D.YYYYMMDD)
                 - NVL(C.IN_QTY, 0)                                         AS PLAN_QTY
                 , SUM(NVL(C.REQ_EV, 0))  OVER (PARTITION BY D.DIVISION_ID, D.ITEM_ID, D.NICK_NAME, D.FROM_SITE ORDER BY D.YYYYMMDD)
                 - NVL(C.IN_QTY, 0)                                         AS REQ_QTY
              FROM (SELECT DISTINCT XA.DIVISION_ID
                         , XA.ITEM_ID
                         , XA.NICK_NAME
                         , XA.FROM_SITE
                         , A.BASIS_YYYYMMDD                                 AS YYYYMMDD
                      FROM SCM_SYS_CALENDAR_M A
                         , (SELECT DISTINCT DIVISION_ID
                                 , ITEM_ID
                                 , NICK_NAME
                                 , FROM_SITE
                              FROM GT_SSP0046_SHIP_ROW
                           ) XA
                     WHERE A.BASIS_YYYYMMDD >= V_FROM_YYYYMMDD
                       AND A.BASIS_YYYYMMDD <= V_TO_YYYYMMDD
                   ) D
                 , (SELECT X.DIVISION_ID
                         , X.FROM_SITE
                         , X.ITEM_ID
                         , X.EFF_YYYYMMDD
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN')           THEN X.QTY
                                    WHEN X.MEASURE = 'TOTAL_PLAN' AND X.AFTER_YN = 'Y' THEN -1 * X.QTY
                                    ELSE 0
                               END)                                         AS PLAN_EV
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN')           THEN X.QTY
                                    WHEN X.MEASURE = 'TOTAL_REQ'  AND X.AFTER_YN = 'Y' THEN -1 * X.QTY
                                    ELSE 0
                               END)                                         AS REQ_EV
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN') AND X.BEFORE_YN = 'N' THEN X.QTY
                                    ELSE 0
                               END)                                         AS IN_QTY
                      FROM (SELECT P.DIVISION_ID
                                 , P.FROM_SITE
                                 , P.ITEM_ID
                                 , P.MEASURE
                                 , GREATEST(P.YYYYMMDD, V_FROM_YYYYMMDD)                        AS EFF_YYYYMMDD
                                 , CASE WHEN P.YYYYMMDD > V_FROM_YYYYMMDD THEN 'Y' ELSE 'N' END AS AFTER_YN
                                 , CASE WHEN P.YYYYMMDD < V_FROM_YYYYMMDD THEN 'Y' ELSE 'N' END AS BEFORE_YN
                                 , NVL(P.QTY, 0)                                                AS QTY
                              FROM GT_SSP0046_PLAN P
                             WHERE P.MEASURE IN ('TOTAL_PLAN', 'TOTAL_REQ', 'PACK_FP', 'INSP_PLAN')
                           ) X
                     GROUP BY X.DIVISION_ID
                            , X.FROM_SITE
                            , X.ITEM_ID
                            , X.EFF_YYYYMMDD
                   ) C
             WHERE D.DIVISION_ID = C.DIVISION_ID(+)
               AND D.FROM_SITE   = C.FROM_SITE(+)
               AND D.ITEM_ID     = C.ITEM_ID(+)
               AND D.YYYYMMDD    = C.EFF_YYYYMMDD(+)
           ) A
         , GT_SSP0046_BOH B
         , (SELECT 'WH_BOH_PLAN' AS MEASURE FROM DUAL
             UNION ALL
            SELECT 'WH_BOH_REQ'  AS MEASURE FROM DUAL
           ) M
     WHERE A.DIVISION_ID = B.DIVISION_ID(+)
       AND A.ITEM_ID     = B.ITEM_ID(+)
       AND A.FROM_SITE   = B.FROM_SITE(+);

    /* 'SCP_SHIP_PLAN', 'SHIP_REQ', 'SHIP_PLAN' 메저 없는것 제거 */
    DELETE FROM GT_SSP0046_SHIP_ROW A
     WHERE NOT EXISTS (SELECT 1
                         FROM GT_SSP0046_SHIP_ROW XA
                        WHERE XA.MEASURE IN ('SCP_SHIP_PLAN', 'SHIP_REQ', 'SHIP_PLAN')
                          AND A.DIVISION_ID = XA.DIVISION_ID
                          AND A.FROM_SITE   = XA.FROM_SITE
                          AND A.ITEM_ID     = XA.ITEM_ID);

    -----------------------------------------------
    -- 10. Requestor
    -----------------------------------------------
    INSERT INTO GT_SSP0046_REQUESTOR
                (
                  DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, TR_MODE, INCOTERMS, FCST_TYPE, MEASURE, CREATED_BY
                )
    SELECT DIVISION_ID
         , ITEM_ID
         , FROM_SITE
         , TO_SITE
         , TR_MODE
         , INCOTERMS
         , FCST_TYPE
         , MEASURE
         , CREATED_BY
      FROM (SELECT DIVISION_ID
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , TR_MODE
                 , INCOTERMS
                 , FCST_TYPE
                 , MEASURE
                 , CREATED_BY
                 , ROW_NUMBER() OVER (PARTITION BY DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, TR_MODE, INCOTERMS, FCST_TYPE, MEASURE
                                          ORDER BY RN)                      AS RN2
              FROM GT_SSP0046_SHIP_REQ
           ) XA
     WHERE XA.RN2 = 1;

    /* PIVOT용 Data정리 */
    INSERT INTO GT_SSP0046_PIVOT
                (
                  DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, YYYYMM, ISO_WEEK, QTY, SEQ
                )
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.NICK_NAME
         , A.FROM_SITE
         , A.TO_SITE
         , A.DEPT
         , A.END_CUSTOMER
         , A.PROJECT_CODE
         , A.INCOTERMS
         , A.FCST_TYPE
         , A.TR_MODE
         , A.BOD_ID
         , A.MEASURE
         , 'D_' || A.YYYYMMDD                                               AS YYYYMMDD
         , B.BASIS_YYYYMM                                                   AS YYYYMM
         , SUBSTR(B.BASIS_YYYYMM, -4) || B.ISO_WEEK                         AS ISO_WEEK
         , A.QTY
         , A.SEQ
      FROM GT_SSP0046_SHIP_ROW A
         , SCM_SYS_CALENDAR_M B
     WHERE A.YYYYMMDD = B.BASIS_YYYYMMDD
    /* 20210304 KIMYONGHO 임시조치 */
    /* 조회 FILTER 조건 부정확으로 PIVOT 직전 FILTER 다시 설정 */
       AND A.ITEM_ID IN (SELECT DISTINCT XA.ITEM_ID
                           FROM GT_SSP0046_SHIP_ROW XA
                              , SCM_MST_SITE SA
                          WHERE XA.TO_SITE     = SA.SCM_SITE_ID
                            AND XA.DIVISION_ID = SA.DIVISION_ID
                            AND XA.MEASURE    IN ('SCP_SHIP_PLAN', 'SHIP_PLAN', 'SHIP_REQ')
--                            AND (TRIM(V_TEAM_ID) IS NULL OR SA.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
                            /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046DEPT] 팀 조건이 있을 때만 부서 뷰를 읽음 */
                            AND (TRIM(V_TEAM_ID) IS NULL OR EXISTS (SELECT 1
                                                                      FROM SCM_MST_SITE_ITEM_DEPT_V XB
                                                                     WHERE XB.DIVISION_ID = XA.DIVISION_ID
                                                                       AND XB.SCM_SITE_ID = XA.TO_SITE
                                                                       AND XB.ITEM_ID     = XA.ITEM_ID
                                                                       AND XB.DEPT_ID    IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ',')))))
                            AND (TRIM(V_CUSTOMER) IS NULL OR XA.END_CUSTOMER IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_CUSTOMER, ','))))
                            AND (TRIM(V_ITEM_ID) IS NULL OR XA.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))   /* 2026.12.04 ZIONEX Model/Nickname 검색 : 원본 FN_STRING_SPLIT(V_ITEM_ID) 일치 */
                            AND (TRIM(V_SCM_SITE_ID) IS NULL OR XA.TO_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_SCM_SITE_ID, ','))))
                            AND (TRIM(V_PLANT_SITE_ID) IS NULL OR XA.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))))
                            AND (TRIM(V_PROJECT_CODE) IS NULL OR XA.PROJECT_CODE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PROJECT_CODE, ','))))
                            AND XA.DIVISION_ID = V_DIVISION_ID);

    ------ 빠져있는 메저 추가 ------
    /* SHIP_REQ, RTF, RTF_SCP 중 하나의 MEASURE 라도 있으면 아래와 같이 모든 메저를 채워준다.  */
    /* 개별은 TO_SITE 까지를 개별로 보고, 공통은 FROM_SITE 까지를 공통으로 본다.               */
    /* 공통/개별 : SHIP_REQ, RTF, RTF_SCP, SHIP_PLAN                                            */
    /* PACK/합계 : PACK_FP                                                                      */
    /* CELL/합계 : SITE_MOVE, INTN_MOVEMENT, INSP_PLAN                                          */
    /* 공통/합계 : TOTAL_PLAN, TOTAL_REQ, WH_BOH_PLAN, WH_BOH_REQ                               */

    /* 개별 처리 -- 개별로 들어가야 할 MEASURE 중에 없는 것이 있으면 추가한다. */
    INSERT INTO GT_SSP0046_PIVOT
                (
                  DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, MEASURE, YYYYMMDD, YYYYMM, ISO_WEEK, QTY, SEQ
                )
    SELECT IA.DIVISION_ID
         , IA.ITEM_ID
         , '/'
         , IA.FROM_SITE
         , IA.TO_SITE
         , IA.DEPT
         , IA.END_CUSTOMER
         , IA.PROJECT_CODE
         , IA.INCOTERMS
         , IA.FCST_TYPE
         , IA.TR_MODE
         , B.MEASURE
         , IA.YYYYMMDD
         , IA.YYYYMM
         , IA.ISO_WEEK
         , 0
         , 0
      FROM (SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.FROM_SITE
                 , A.TO_SITE
                 , A.DEPT
                 , A.END_CUSTOMER
                 , A.PROJECT_CODE
                 , A.INCOTERMS
                 , A.FCST_TYPE
                 , A.TR_MODE
                 , A.YYYYMMDD
                 , A.YYYYMM
                 , A.ISO_WEEK
              FROM GT_SSP0046_PIVOT A
             WHERE NVL(A.FROM_SITE, '/') <> '/'
             GROUP BY A.DIVISION_ID
                    , A.ITEM_ID
                    , A.FROM_SITE
                    , A.TO_SITE
                    , A.DEPT
                    , A.END_CUSTOMER
                    , A.PROJECT_CODE
                    , A.INCOTERMS
                    , A.FCST_TYPE
                    , A.TR_MODE
                    , A.YYYYMMDD
                    , A.YYYYMM
                    , A.ISO_WEEK
           ) IA
         , GT_SSP0046_MEASURE B
     WHERE B.BIZ_TYPE      = V_BIZ_TYPE
       AND B.SUM_CHECK     = 'N'
       AND NVL(IA.TO_SITE, '/') <> '/'
       AND NOT EXISTS (SELECT 1
                         FROM GT_SSP0046_PIVOT SA
                        WHERE IA.DIVISION_ID          = SA.DIVISION_ID
                          AND IA.ITEM_ID              = SA.ITEM_ID
                          AND IA.FROM_SITE            = SA.FROM_SITE
                          AND IA.TO_SITE              = SA.TO_SITE
                          AND B.MEASURE               = SA.MEASURE
                          AND IA.YYYYMMDD             = SA.YYYYMMDD
                          AND IA.YYYYMM               = SA.YYYYMM
                          AND IA.ISO_WEEK             = SA.ISO_WEEK
--                          AND NVL(IA.DEPT, '-')          = NVL(SA.DEPT, '-')
                          AND NVL(IA.DEPT, '/')          = NVL(SA.DEPT, '/')
                          AND NVL(IA.END_CUSTOMER, '/')  = NVL(SA.END_CUSTOMER, '/')
                          AND NVL(IA.PROJECT_CODE, '/')  = NVL(SA.PROJECT_CODE, '/')
                          AND NVL(IA.INCOTERMS, '/')     = NVL(SA.INCOTERMS, '/')
                          AND NVL(IA.FCST_TYPE, '/')     = NVL(SA.FCST_TYPE, '/')
--                          AND NVL(IA.TR_MODE, '-')       = NVL(SA.TR_MODE, '-'));
                          AND NVL(IA.TR_MODE, '/')       = NVL(SA.TR_MODE, '/'));

    /* [CSR 요청번호:C20200121-000352]                                       */
    /* 20200618  수정 KIMYONGHO                                              */
    /* 81 사업부 조회 시 SCP SHIP PLAN Measure 미표시 문제로 변경 (82 조건 제외) */

    /* FROM Site 가 없는 건들은 지운다. */
    DELETE FROM GT_SSP0046_PIVOT
     WHERE NVL(FROM_SITE, '/') = '/';

    INSERT INTO GT_SSP0046_PIVOT
                (
                  DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, MEASURE, YYYYMMDD, YYYYMM, ISO_WEEK, QTY, SEQ
                )
    SELECT IA.DIVISION_ID
         , IA.ITEM_ID
         , '/'
         , IA.FROM_SITE
         , IA.TO_SITE
         , IA.DEPT
         , IA.END_CUSTOMER
         , IA.PROJECT_CODE
         , IA.INCOTERMS
         , IA.FCST_TYPE
         , IA.TR_MODE
         , B.MEASURE
         , IA.YYYYMMDD
         , IA.YYYYMM
         , IA.ISO_WEEK
         , 0
         , 0
      FROM (SELECT A.DIVISION_ID
                 , A.ITEM_ID
                 , A.FROM_SITE
                 , A.TO_SITE
                 , A.DEPT
                 , A.END_CUSTOMER
                 , A.PROJECT_CODE
                 , A.INCOTERMS
                 , A.FCST_TYPE
                 , A.TR_MODE
                 , A.YYYYMMDD
                 , A.YYYYMM
                 , A.ISO_WEEK
              FROM GT_SSP0046_PIVOT A
             WHERE NVL(A.FROM_SITE, '/') <> '/'
             GROUP BY A.DIVISION_ID
                    , A.ITEM_ID
                    , A.FROM_SITE
                    , A.TO_SITE
                    , A.DEPT
                    , A.END_CUSTOMER
                    , A.PROJECT_CODE
                    , A.INCOTERMS
                    , A.FCST_TYPE
                    , A.TR_MODE
                    , A.YYYYMMDD
                    , A.YYYYMM
                    , A.ISO_WEEK
           ) IA
         , GT_SSP0046_MEASURE B
     WHERE B.BIZ_TYPE      = V_BIZ_TYPE
       AND B.SUM_CHECK     = 'A'
       AND NVL(IA.TO_SITE, '/') <> '/'
       AND NOT EXISTS (SELECT 1
                         FROM GT_SSP0046_PIVOT SA
                        WHERE IA.DIVISION_ID          = SA.DIVISION_ID
                          AND IA.ITEM_ID              = SA.ITEM_ID
                          AND IA.FROM_SITE            = SA.FROM_SITE
                          AND IA.TO_SITE              = SA.TO_SITE
                          AND B.MEASURE               = SA.MEASURE
                          AND IA.YYYYMMDD             = SA.YYYYMMDD
                          AND IA.YYYYMM               = SA.YYYYMM
                          AND IA.ISO_WEEK             = SA.ISO_WEEK
--                          AND NVL(IA.DEPT, '-')          = NVL(SA.DEPT, '-')
                          AND NVL(IA.DEPT, '/')          = NVL(SA.DEPT, '/')
                          AND NVL(IA.END_CUSTOMER, '/')  = NVL(SA.END_CUSTOMER, '/')
                          AND NVL(IA.INCOTERMS, '/')     = NVL(SA.INCOTERMS, '/')
--                          AND NVL(IA.TR_MODE, '-')       = NVL(SA.TR_MODE, '-'));
                          AND NVL(IA.TR_MODE, '/')       = NVL(SA.TR_MODE, '/'));

    /* 공통 처리 -- 공통으로 들어가야 할 MEASURE 중에 없는 것이 있으면 추가한다. */
    INSERT INTO GT_SSP0046_PIVOT
                (
                  DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE
                , INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, MEASURE, YYYYMMDD, YYYYMM, ISO_WEEK, QTY, SEQ
                )
    SELECT IA.DIVISION_ID
         , IA.ITEM_ID
         , '/'
         , IA.FROM_SITE
--         , '-'
         , '/'
--         , '-'
         , '/'
         , '/'
         , '/'
         , '/'
         , '/'
--         , '-'
         , '/'
--         , '-'
         , '/'
         , A.MEASURE
         , IA.YYYYMMDD
         , IA.YYYYMM
         , IA.ISO_WEEK
         , 0
         , 0
      FROM GT_SSP0046_MEASURE A
         , (SELECT XA.DIVISION_ID
                 , XA.ITEM_ID
                 , XA.FROM_SITE
                 , XA.YYYYMMDD
                 , XA.YYYYMM
                 , XA.ISO_WEEK
              FROM GT_SSP0046_PIVOT XA
             GROUP BY XA.DIVISION_ID
                    , XA.ITEM_ID
                    , XA.FROM_SITE
                    , XA.YYYYMMDD
                    , XA.YYYYMM
                    , XA.ISO_WEEK
           ) IA
     WHERE A.BIZ_TYPE  = V_BIZ_TYPE
       AND A.SUM_CHECK = 'Y'
       AND NOT EXISTS (SELECT 1
                         FROM GT_SSP0046_PIVOT SA
                        WHERE IA.DIVISION_ID = SA.DIVISION_ID
                          AND IA.ITEM_ID     = SA.ITEM_ID
                          AND IA.YYYYMMDD    = SA.YYYYMMDD
                          AND IA.YYYYMM      = SA.YYYYMM
                          AND IA.ISO_WEEK    = SA.ISO_WEEK
                          AND A.MEASURE      = SA.MEASURE
                          AND IA.FROM_SITE   = SA.FROM_SITE);

    /* [CSR 요청번호:C20200121-000352] 82번일 경우 RTF 관련 메저 삭제 */
    /* [c20200403-000258] 81 번도 삭제                                */
    DELETE FROM GT_SSP0046_PIVOT A
     WHERE A.MEASURE LIKE '%RTF%'
       AND EXISTS (SELECT 1
                     FROM GT_SSP0046_MEASURE B
                    WHERE A.MEASURE = B.MEASURE);

    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046BOD] 행마다 BOD 뷰를 다시 찾던 UPDATE 를 1번 읽어 붙임 */
    /*   고르는 순서(BOD_VALID_YN DESC, PRIORITY, BOD_ID)와 못 찾은 행의 값(NULL)은 종전과 같음        */
    MERGE INTO GT_SSP0046_PIVOT T
    USING (SELECT A.ROWID                                                  AS RID
                , B.BOD_ID
                , C.NICK_NAME
             FROM GT_SSP0046_PIVOT A
                , (SELECT DIVISION_ID
                        , FROM_SITE
                        , TO_SITE
                        , INCOTERMS
                        , TRANSPORT_MODE
                        , MIN(BOD_ID) KEEP (DENSE_RANK FIRST ORDER BY BOD_VALID_YN DESC                 /* 유효한 것 먼저 */
                                                                    , PRIORITY
                                                                    , BOD_ID)      AS BOD_ID
                     FROM SCP_MST_BOD_V
                    WHERE DIVISION_ID = V_DIVISION_ID
                    GROUP BY DIVISION_ID
                           , FROM_SITE
                           , TO_SITE
                           , INCOTERMS
                           , TRANSPORT_MODE
                  ) B
                , (SELECT X.DIVISION_ID                                         /* [E20261214-SSP0046NICK] */
                        , X.ITEM_ID
                        , (SELECT MAX(M.NICK_NAME)
                             FROM SCM_MST_ITEM_SN M
                            WHERE M.ITEM_ID     = X.ITEM_ID
                              AND M.DIVISION_ID = X.DIVISION_ID
                              AND M.ACTIVE_FLAG = 'Y'
                              AND ROWNUM       >= 1)                        AS NICK_NAME
                     FROM (SELECT DISTINCT DIVISION_ID, ITEM_ID FROM GT_SSP0046_PIVOT) X
                    WHERE X.DIVISION_ID = V_DIVISION_ID
                  ) C
            WHERE A.DIVISION_ID = B.DIVISION_ID(+)
              AND A.FROM_SITE   = B.FROM_SITE(+)
              AND A.TO_SITE     = B.TO_SITE(+)
              AND A.INCOTERMS   = B.INCOTERMS(+)
              AND A.TR_MODE     = B.TRANSPORT_MODE(+)
              AND A.DIVISION_ID = C.DIVISION_ID(+)
              AND A.ITEM_ID     = C.ITEM_ID(+)
          ) S
       ON (T.ROWID = S.RID)
     WHEN MATCHED THEN
          UPDATE SET T.BOD_ID    = S.BOD_ID
                   , T.NICK_NAME = S.NICK_NAME;

    /********************************************************************************
    * PIVOT 처리
    * 화면 칸이 조회 기간에 따라 달라지므로 이 구간만 동적 SQL 을 쓴다
    ********************************************************************************/
    V_QRY_SUM := '';

    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046PVT] 주 단위로 먼저 더한 뒤 화면 칸으로 펼침                 */
    /*   QTY_0 ~ QTY_6 = 일(DD)을 7로 나눈 나머지별 수량. 같은 월, 같은 주 안에서 나머지가 겹치는 날은 없음     */
    /*   SCM_MST_SITE 조인은 뺌 : 기본키(DIVISION_ID, SCM_SITE_ID) 1행 외부 조인이고 SHIP_FROZEN 은 묶음 칸에만 씀 */
    FOR C1 IN (SELECT YYYYMMDD
                    , WEEK_KEY
                 FROM (SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK                      AS YYYYMMDD
                            , NULL                                                      AS WEEK_KEY
                            , A.BASIS_START_DATE || '21'                                AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM
                               , A.ISO_WEEK
                               , A.BASIS_START_DATE
                        UNION ALL
                       SELECT 'M_' || A.BASIS_YYYYMM                                    AS YYYYMMDD
                            , NULL                                                      AS WEEK_KEY
                            , MIN(A.BASIS_START_DATE) || '01'                           AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM
                               , A.MONTH_NAME
                        UNION ALL
                       SELECT 'D_' || A.BASIS_YYYYMMDD                                  AS YYYYMMDD
                            , MIN(SUBSTR(A.BASIS_YYYYMM, -4) || A.ISO_WEEK)             AS WEEK_KEY
                            , A.BASIS_YYYYMMDD || '31'                                  AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMMDD
                      )
                ORDER BY SORT_ORDER_NO)
    LOOP
        IF SUBSTR(C1.YYYYMMDD, 1, 2) = 'M_'
        THEN
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.YYYYMM = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.YYYYMM = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        ELSIF SUBSTR(C1.YYYYMMDD, 1, 2) = 'W_'
        THEN
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.ISO_WEEK = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.ISO_WEEK = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        ELSE
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.ISO_WEEK = ''' || C1.WEEK_KEY || ''' THEN A.QTY_' || TO_CHAR(MOD(TO_NUMBER(SUBSTR(C1.YYYYMMDD, -2)), 7)) || ' ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.ISO_WEEK = ''' || C1.WEEK_KEY || ''' THEN A.QTY_' || TO_CHAR(MOD(TO_NUMBER(SUBSTR(C1.YYYYMMDD, -2)), 7)) || ' ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        END IF;
    END LOOP;

    V_EXEC := 'SELECT A.DIVISION_ID' || CHR(10)
           || '     , A.ITEM_ID' || CHR(10)
--           || '     , CASE WHEN NVL(MAX(A.NICK_NAME), ''-'') = ''-'' THEN ''-'' ELSE MAX(A.NICK_NAME) END AS NICK_NAME' || CHR(10)
           || '     , CASE WHEN NVL(MAX(A.NICK_NAME), ''/'') = ''/'' THEN ''/'' ELSE MAX(A.NICK_NAME) END AS NICK_NAME' || CHR(10)
           || '     , A.FROM_SITE AS FROM_SITE' || CHR(10)
           || '     , A.TO_SITE AS TO_SITE' || CHR(10)
           || '     , A.DEPT AS TEAM_NAME_KO' || CHR(10)
           || '     , A.END_CUSTOMER AS END_CUSTOMER' || CHR(10)
           || '     , A.PROJECT_CODE AS PROJECT_CODE' || CHR(10)
           || '     , A.INCOTERMS AS INCOTERMS' || CHR(10)
           || '     , A.FCST_TYPE AS FCST_TYPE' || CHR(10)
           || '     , A.TR_MODE AS TR_MODE' || CHR(10)
           || '     , MAX(A.BOD_ID) AS BOD_ID' || CHR(10)
--           || '     , CASE WHEN D.USERNAME IS NOT NULL THEN D.USERNAME || ''('' || B.CREATED_BY || '')'' ELSE B.CREATED_BY END AS LAST_UPDATED_BY' || CHR(10)
           || '     , CASE WHEN D.USER_NM IS NOT NULL THEN D.USER_NM || ''('' || B.CREATED_BY || '')'' ELSE B.CREATED_BY END AS LAST_UPDATED_BY' || CHR(10)
           || '     , C.MEASURE_COLOR AS MEASURE_COLOR' || CHR(10)
           || '     , C.MEASURE_LABEL AS MEASURE_LABEL' || CHR(10)
           || '     , A.MEASURE' || CHR(10)
           /* [SSP0046] SHIP_FROZEN = FN_GET_ANL_SHIP_FROZEN_DAY_CNT('SSP', 사업부, FROM_SITE, 조회 시작일) */
           || '     , FN_GET_ANL_SHIP_FROZEN_DAY_CNT(''' || V_APP_TYPE || ''', A.DIVISION_ID, A.FROM_SITE, ''' || V_FROM_YYYYMMDD || ''') AS SHIP_FROZEN' || CHR(10)
           || V_QRY_SUM
           || '  FROM (SELECT DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE, INCOTERMS, FCST_TYPE, TR_MODE, MEASURE, YYYYMM, ISO_WEEK' || CHR(10)
           || '             , MAX(NICK_NAME) AS NICK_NAME, MAX(BOD_ID) AS BOD_ID, SUM(QTY) AS QTY' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 0 THEN QTY ELSE 0 END) AS QTY_0' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 1 THEN QTY ELSE 0 END) AS QTY_1' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 2 THEN QTY ELSE 0 END) AS QTY_2' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 3 THEN QTY ELSE 0 END) AS QTY_3' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 4 THEN QTY ELSE 0 END) AS QTY_4' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 5 THEN QTY ELSE 0 END) AS QTY_5' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 6 THEN QTY ELSE 0 END) AS QTY_6' || CHR(10)
           || '          FROM GT_SSP0046_PIVOT' || CHR(10)
           || '         GROUP BY DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE, INCOTERMS, FCST_TYPE, TR_MODE, MEASURE, YYYYMM, ISO_WEEK) A' || CHR(10)
           || '     , GT_SSP0046_REQUESTOR B' || CHR(10)
           || '     , GT_SSP0046_MEASURE C' || CHR(10)
--           || '     , TB_FX_USER D' || CHR(10)
           || '     , SCM_ADM_USER_M D' || CHR(10)
           || ' WHERE A.DIVISION_ID   = B.DIVISION_ID(+)' || CHR(10)
           || '   AND A.ITEM_ID       = B.ITEM_ID(+)' || CHR(10)
           || '   AND A.FROM_SITE     = B.FROM_SITE(+)' || CHR(10)
           || '   AND A.TO_SITE       = B.TO_SITE(+)' || CHR(10)
           || '   AND A.TR_MODE       = B.TR_MODE(+)' || CHR(10)
           || '   AND A.INCOTERMS     = B.INCOTERMS(+)' || CHR(10)
           || '   AND A.FCST_TYPE     = B.FCST_TYPE(+)' || CHR(10)
           || '   AND A.MEASURE       = B.MEASURE(+)' || CHR(10)
--           || '   AND B.CREATED_BY    = D.USERID(+)' || CHR(10)
           || '   AND B.CREATED_BY    = D.USER_ID(+)' || CHR(10)
           || '   AND A.MEASURE       = C.MEASURE' || CHR(10)
           || '   AND C.BIZ_TYPE      = ''' || V_BIZ_TYPE || '''' || CHR(10)
           || '   AND EXISTS (SELECT 1' || CHR(10)
           || '                 FROM (SELECT DIVISION_ID, ITEM_ID FROM GT_SSP0046_SHIP_REQ' || CHR(10)
           || '                        UNION' || CHR(10)
           || '                       SELECT DIVISION_ID, ITEM_ID FROM GT_SSP0046_PLAN) SA' || CHR(10)
           || '                WHERE A.DIVISION_ID = SA.DIVISION_ID' || CHR(10)
           || '                  AND A.ITEM_ID     = SA.ITEM_ID)' || CHR(10)
           || ' GROUP BY A.DIVISION_ID' || CHR(10)
           || '        , A.ITEM_ID' || CHR(10)
           || '        , A.FROM_SITE' || CHR(10)
           || '        , A.TO_SITE' || CHR(10)
           || '        , A.DEPT' || CHR(10)
           || '        , A.END_CUSTOMER' || CHR(10)
           || '        , A.PROJECT_CODE' || CHR(10)
           || '        , A.INCOTERMS' || CHR(10)
           || '        , A.FCST_TYPE' || CHR(10)
           || '        , A.TR_MODE' || CHR(10)
           || '        , A.MEASURE' || CHR(10)
           || '        , B.CREATED_BY' || CHR(10)
--           || '        , D.USERNAME' || CHR(10)
           || '        , D.USER_NM' || CHR(10)
           || '        , C.MEASURE_COLOR' || CHR(10)
           || '        , C.MEASURE_LABEL' || CHR(10)
           || '        , C.SEQ' || CHR(10)
           /* MSSQL 정렬 규칙에 맞춘다                                          */
           /*  - 빈 값 : 오름차순은 앞, 내림차순은 뒤                            */
           /*  - 대문자 · 소문자를 가리지 않는다                                 */
           /*  - 하이픈 · 밑줄 같은 기호는 빼고 견준다                           */
           || ' ORDER BY A.DIVISION_ID NULLS FIRST' || CHR(10)
           || '        , NLSSORT(REGEXP_REPLACE(A.ITEM_ID, ''[^[:alnum:] ]'', ''''), ''NLS_SORT=BINARY_CI'') NULLS FIRST' || CHR(10)
           || '        , NLSSORT(A.ITEM_ID, ''NLS_SORT=BINARY_CI'') NULLS FIRST' || CHR(10)
           || '        , NLSSORT(REGEXP_REPLACE(A.FROM_SITE, ''[^[:alnum:] ]'', ''''), ''NLS_SORT=BINARY_CI'') DESC NULLS LAST' || CHR(10)
           || '        , NLSSORT(A.FROM_SITE, ''NLS_SORT=BINARY_CI'') DESC NULLS LAST' || CHR(10)
           || '        , NLSSORT(REGEXP_REPLACE(A.TO_SITE, ''[^[:alnum:] ]'', ''''), ''NLS_SORT=BINARY_CI'') DESC NULLS LAST' || CHR(10)
           || '        , NLSSORT(A.TO_SITE, ''NLS_SORT=BINARY_CI'') DESC NULLS LAST' || CHR(10)
           || '        , NLSSORT(A.PROJECT_CODE, ''NLS_SORT=BINARY_CI'') DESC NULLS LAST' || CHR(10)
           || '        , NLSSORT(A.FCST_TYPE, ''NLS_SORT=BINARY_CI'') DESC NULLS LAST' || CHR(10)
           || '        , NLSSORT(A.TR_MODE, ''NLS_SORT=BINARY_CI'') DESC NULLS LAST' || CHR(10)
           || '        , NLSSORT(A.INCOTERMS, ''NLS_SORT=BINARY_CI'') DESC NULLS LAST' || CHR(10)
           || '        , C.SEQ';

    OPEN O_RC1 FOR V_EXEC;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_SHIPMENT_REQUEST;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_SPREAD_TITLE                                                         */
/* Description : Shipment Reqeust 칼럼 해더 데이터                                                  */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_SPREAD_TITLE
(
    P_START_DT          IN  VARCHAR2
  , P_END_DT            IN  VARCHAR2
  , P_CREATED_BY        IN  VARCHAR2
  , P_SHEET_NAME        IN  VARCHAR2
  , P_DIVISION_ID       IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
    V_PROGRAM_ID    VARCHAR2(50 CHAR) := 'SSP0046';
    V_START_DT      VARCHAR2(8 CHAR)  := TO_CHAR(SYSDATE, 'YYYYMMDD');    /* [SSP0046] 시작일 = 오늘 (AS-IS) */

BEGIN

    OPEN O_RC1 FOR
        SELECT PROGRAM_ID
             , SHEET_NAME
             , COLUMN_NAME
             , COLUMN_LABEL_NAME
             , SORT_ORDER_NO
             , DATA_SORT_METHOD_CODE
             , SMALL_CLASS_LABEL_NAME
             , LARGE_CLASS_LABEL_NAME
             , ''                                                           AS DAY_CODE
             , FIXED_FLAG
             , COLUMN_WIDTH
             , CELL_CONTROL_OBJECT_TYPE_CODE
             , CELL_COMBO_DATA_TYPE
             , DATA_SCALE_NUMBER
             , DATA_MAX_LENGTH
             , HORIZONTAL_ALIGN_CODE
             , UPPERCASE_APPLY_FLAG
             , VISIBLE_FLAG
             , DEFAULT_FLAG
             , USER_SELECTABLE_FLAG
             , VALID_YN
             , DIVISION_ID
          FROM SCM_MST_SHEET_COLUMNS
         WHERE PROGRAM_ID     = V_PROGRAM_ID
           AND SHEET_NAME     = P_SHEET_NAME
           AND VALID_YN       = 'Y'
           AND P_DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(DIVISION_ID, ',')))
         UNION ALL
        SELECT V_PROGRAM_ID                                                 AS PROGRAM_ID
             , P_SHEET_NAME                                                 AS SHEET_NAME
             , IA.COLUMN_NAME
             , IA.COLUMN_LABEL_NAME
             , IA.SORT_ORDER_NO
             , ''                                                           AS DATA_SORT_METHOD_CODE
             , IA.SMALL_CLASS_LABEL_NAME
             , IA.LARGE_CLASS_LABEL_NAME
             , IA.DAY_CODE
             , ''                                                           AS FIXED_FLAG
             , 70                                                           AS COLUMN_WIDTH
             , 'FPNumber'                                                   AS CELL_CONTROL_OBJECT_TYPE_CODE
             , ''                                                           AS CELL_COMBO_DATA_TYPE
             , 0                                                            AS DATA_SCALE_NUMBER
             , 10                                                           AS DATA_MAX_LENGTH
             , 'R'                                                          AS HORIZONTAL_ALIGN_CODE
             , ''                                                           AS UPPERCASE_APPLY_FLAG
             , 'Y'                                                          AS VISIBLE_FLAG
             , ''                                                           AS DEFAULT_FLAG
             , ''                                                           AS USER_SELECTABLE_FLAG
             , ''                                                           AS VALID_YN
             , ''                                                           AS DIVISION_ID
          FROM (SELECT 'D_' || A.BASIS_YYYYMMDD                             AS COLUMN_NAME
                     , A.CALENDAR_DAY                                       AS COLUMN_LABEL_NAME
                     , A.WEEK_NAME                                          AS SMALL_CLASS_LABEL_NAME
                     , A.MONTH_NAME                                         AS LARGE_CLASS_LABEL_NAME
                     , A.DAYOFWEEK                                          AS DAY_CODE
                     , TO_NUMBER(A.BASIS_YYYYMMDD || '31')                  AS SORT_ORDER_NO
                  FROM SCM_SYS_CALENDAR_M A
                 WHERE A.BASIS_YYYYMMDD >= V_START_DT
                   AND A.BASIS_YYYYMMDD <= P_END_DT
                 UNION ALL
                SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK                 AS COLUMN_NAME
                     , A.WEEK_NAME                                          AS COLUMN_LABEL_NAME
                     , A.WEEK_NAME                                          AS SMALL_CLASS_LABEL_NAME
                     , A.MONTH_NAME                                         AS LARGE_CLASS_LABEL_NAME
                     , ''                                                   AS DAY_CODE
                     , TO_NUMBER(A.BASIS_START_DATE || '21')                AS SORT_ORDER_NO
                  FROM SCM_SYS_CALENDAR_M A
                 WHERE A.BASIS_YYYYMMDD >= V_START_DT
                   AND A.BASIS_YYYYMMDD <= P_END_DT
                 GROUP BY A.BASIS_YYYYMM
                        , A.ISO_WEEK
                        , A.WEEK_NAME
                        , A.MONTH_NAME
                        , A.BASIS_START_DATE
                 UNION ALL
                SELECT 'M_' || A.BASIS_YYYYMM                               AS COLUMN_NAME
                     , A.MONTH_NAME                                         AS COLUMN_LABEL_NAME
                     , A.MONTH_NAME                                         AS SMALL_CLASS_LABEL_NAME
                     , A.MONTH_NAME                                         AS LARGE_CLASS_LABEL_NAME
                     , ''                                                   AS DAY_CODE
                     , TO_NUMBER(MIN(A.BASIS_START_DATE) || '01')           AS SORT_ORDER_NO
                  FROM SCM_SYS_CALENDAR_M A
                 WHERE A.BASIS_YYYYMMDD >= V_START_DT
                   AND A.BASIS_YYYYMMDD <= P_END_DT
                 GROUP BY A.BASIS_YYYYMM
                        , A.MONTH_NAME
               ) IA
         ORDER BY SORT_ORDER_NO;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_SPREAD_TITLE;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_SAVE_SHIPMENT_REQUEST                                                    */
/* Description : Shipment Request 입력                                                              */
/****************************************************************************************************/
PROCEDURE P_SSP0046_SAVE_SHIPMENT_REQUEST
(
    P_ACTIVE_FLAG       IN  CLOB
  , P_DIVISION_ID       IN  CLOB
  , P_ITEM_ID           IN  CLOB
  , P_FROM_SITE         IN  CLOB
  , P_TO_SITE           IN  CLOB
  , P_PROJECT_CODE      IN  CLOB
  , P_INCOTERMS         IN  CLOB
  , P_FCST_TYPE         IN  CLOB
  , P_TRANSPORT_MODE    IN  CLOB
  , P_BOD_ID            IN  CLOB
  , P_MEASURE           IN  CLOB
  , P_YYYYMMDD          IN  CLOB
  , P_QTY               IN  CLOB
  , P_CREATED_BY        IN  VARCHAR2
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
    V_DELIMITER         VARCHAR2(1 CHAR)    := '^';
    V_MAX_LOOP_CNT      NUMBER              := 0;
    V_MST_LOOP_CNT      NUMBER              := 0;

    V_PROGRAM_NAME      VARCHAR2(150 CHAR)  := 'PKG_SSP0046_PT.P_SSP0046_SAVE_SHIPMENT_REQUEST';
    V_LOG_TYPE          VARCHAR2(30 CHAR);
    V_LOG_COUNT         NUMBER              := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);
    V_EVENT_DATE        DATE;

    V_CNT_NO_BOD        NUMBER              := 0;
    V_STR_NO_BOD        VARCHAR2(150 CHAR)  := '';
    V_ERR_MESSAGE       VARCHAR2(4000 CHAR) := '';
    V_ERR_CODE          NUMBER;
    V_SQLERRM           VARCHAR2(4000 CHAR);
    V_SQLCODE           NUMBER;

BEGIN

    /* 임시테이블 초기화 */
    DELETE FROM GT_SSP0046_SAVE;

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := '';
    V_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

    /* 프로시저 LOOP 길이를 판단 */
    V_MAX_LOOP_CNT := SCM_ARR_SPL_CNT(P_ITEM_ID, V_DELIMITER);

    /*** 1. 신규건 MEASURE별 입력데이터 정리 *****/
    WHILE V_MST_LOOP_CNT < V_MAX_LOOP_CNT
    LOOP
        V_MST_LOOP_CNT := V_MST_LOOP_CNT + 1;

        INSERT INTO GT_SSP0046_SAVE
                    (
                      ACTIVE_FLAG, DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, PROJECT_CODE
                    , INCOTERMS, FCST_TYPE, TRANSPORT_MODE, BOD_ID, MEASURE, YYYYMMDD, QTY
                    )
        SELECT SCM_ARR_SPL_VAL(P_ACTIVE_FLAG,     V_DELIMITER, V_MST_LOOP_CNT)     AS ACTIVE_FLAG
             , SCM_ARR_SPL_VAL(P_DIVISION_ID,     V_DELIMITER, V_MST_LOOP_CNT)     AS DIVISION_ID
             , SCM_ARR_SPL_VAL(P_ITEM_ID,         V_DELIMITER, V_MST_LOOP_CNT)     AS ITEM_ID
             , SCM_ARR_SPL_VAL(P_FROM_SITE,       V_DELIMITER, V_MST_LOOP_CNT)     AS FROM_SITE
             , SCM_ARR_SPL_VAL(P_TO_SITE,         V_DELIMITER, V_MST_LOOP_CNT)     AS TO_SITE
             , SCM_ARR_SPL_VAL(P_PROJECT_CODE,    V_DELIMITER, V_MST_LOOP_CNT)     AS PROJECT_CODE
             , SCM_ARR_SPL_VAL(P_INCOTERMS,       V_DELIMITER, V_MST_LOOP_CNT)     AS INCOTERMS
             , SCM_ARR_SPL_VAL(P_FCST_TYPE,       V_DELIMITER, V_MST_LOOP_CNT)     AS FCST_TYPE
             , SCM_ARR_SPL_VAL(P_TRANSPORT_MODE,  V_DELIMITER, V_MST_LOOP_CNT)     AS TRANSPORT_MODE
             , SCM_ARR_SPL_VAL(P_BOD_ID,          V_DELIMITER, V_MST_LOOP_CNT)     AS BOD_ID
             , SCM_ARR_SPL_VAL(P_MEASURE,         V_DELIMITER, V_MST_LOOP_CNT)     AS MEASURE
             , SCM_ARR_SPL_VAL(P_YYYYMMDD,        V_DELIMITER, V_MST_LOOP_CNT)     AS YYYYMMDD
             , SCM_ARR_SPL_VAL(P_QTY,             V_DELIMITER, V_MST_LOOP_CNT)     AS QTY
          FROM DUAL;
    END LOOP;

    /* BOD ID Update                                                                    */
    /* Active Flag가 M이여도 로직 상 Insert 대상인 건들이 있음                           */
    /* [SSP0046] 220810 jilee 우선순위가 높은 BOD 업데이트 : SCP_MST_BOD_N_V PRIORITY 1순위 */
    /*           전 행 대상, 못 찾으면 기존 BOD_ID 유지 (AS-IS ISNULL(TOP 1 ..., BOD_ID))  */
    UPDATE GT_SSP0046_SAVE A
       SET A.BOD_ID = NVL((SELECT MIN(B.BOD_ID) KEEP (DENSE_RANK FIRST ORDER BY B.PRIORITY NULLS FIRST)
                             FROM SCP_MST_BOD_N_V B
                            WHERE A.DIVISION_ID    = B.DIVISION_ID
                              AND A.FROM_SITE      = B.FROM_SITE
                              AND A.TO_SITE        = B.TO_SITE
                              AND A.INCOTERMS      = B.SSP_INCOTERMS
                              AND A.TRANSPORT_MODE = B.TRANSPORT_MODE
                              AND B.FROM_YYYYMMDD <= A.YYYYMMDD
                              AND B.TO_YYYYMMDD   >= A.YYYYMMDD
                              AND B.BOD_VALID_YN   = 'Y'), A.BOD_ID);

    /* BOD CHECK */
    SELECT COUNT(*)
      INTO V_CNT_NO_BOD
      FROM GT_SSP0046_SAVE
     WHERE ACTIVE_FLAG = 'M'
       AND NVL(BOD_ID, '/') IN ('-', '/');                                     /* AS-IS isnull(BOD_ID,'') = '' */

    IF V_CNT_NO_BOD > 0
    THEN
        SELECT NO_BOD
          INTO V_STR_NO_BOD
          FROM (SELECT DIVISION_ID || '/' || FROM_SITE || '/' || TO_SITE || '/' || INCOTERMS || '/' || TRANSPORT_MODE AS NO_BOD
                  FROM GT_SSP0046_SAVE
                 WHERE ACTIVE_FLAG = 'M'
                   AND NVL(BOD_ID, '/') IN ('-', '/')
               )
         WHERE ROWNUM = 1;

        V_ERR_MESSAGE := 'Div, From Site, To Site 에 해당되는 BOD(Trans mode, Incoterms) 정보가 유효하지 않습니다. ' || V_STR_NO_BOD;
        RAISE_APPLICATION_ERROR(-20111, V_ERR_MESSAGE);                     /* 예외발생 */
    END IF;

    V_EVENT_DATE := SYSDATE;

    /* 수정                                                                             */
    /* 삭제기능은 없으므로 Active Flag는 'I' 또는 'M'으로 가정하고 입력/수정만 진행      */
    UPDATE DM_PLN_SHIPMENT_REQ A
       SET (A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, A.ATTRIBUTE1)
             = (SELECT TO_NUMBER(B.QTY)
                     , P_CREATED_BY
                     , V_EVENT_DATE
                     , 'Y'
                  FROM GT_SSP0046_SAVE B
                 WHERE A.DIVISION_ID    = B.DIVISION_ID
                   AND A.SCM_SITE_ID    = B.TO_SITE
                   AND A.PROJECT_CODE   = B.PROJECT_CODE
                   AND A.ITEM_ID        = B.ITEM_ID
                   AND A.INCOTERMS      = B.INCOTERMS
                   /* AND A.BOD_ID      = B.BOD_ID  [SSP0046] 키 제외 (AS-IS Park Tae Hak 20220801 저장 문제로 주석처리) */
                   AND A.FCST_TYPE      = B.FCST_TYPE                           /* 20200624 KIMYONGHO 저장 문제로 해당 조건 추가 */
                   AND A.TRANSPORT_MODE = B.TRANSPORT_MODE
                   AND A.MEASURE        = B.MEASURE
                   AND A.PLANT_SITE_ID  = B.FROM_SITE
                   AND A.YYYYMMDD       = B.YYYYMMDD
                   AND ROWNUM           = 1)
     WHERE EXISTS (SELECT 1
                     FROM GT_SSP0046_SAVE B
                    WHERE A.DIVISION_ID    = B.DIVISION_ID
                      AND A.SCM_SITE_ID    = B.TO_SITE
                      AND A.PROJECT_CODE   = B.PROJECT_CODE
                      AND A.ITEM_ID        = B.ITEM_ID
                      AND A.INCOTERMS      = B.INCOTERMS
                      /* AND A.BOD_ID      = B.BOD_ID  [SSP0046] 키 제외 */
                      AND A.FCST_TYPE      = B.FCST_TYPE
                      AND A.TRANSPORT_MODE = B.TRANSPORT_MODE
                      AND A.MEASURE        = B.MEASURE
                      AND A.PLANT_SITE_ID  = B.FROM_SITE
                      AND A.YYYYMMDD       = B.YYYYMMDD);

    /* 입력 */
    INSERT INTO DM_PLN_SHIPMENT_REQ
                (
                  DIVISION_ID,   PROJECT_CODE,   SCM_SITE_ID,     ITEM_ID,          FCST_TYPE
                , INCOTERMS,     TRANSPORT_MODE, MEASURE,         PLANT_SITE_ID,    YYYYMMDD,         QTY
                , BOD_ID,        SITE_TYPE,      CREATED_BY,      CREATION_DATE,    LAST_UPDATED_BY,  LAST_UPDATE_DATE
                , ATTRIBUTE1
                )
    SELECT B.DIVISION_ID
         , B.PROJECT_CODE
         , B.TO_SITE
         , B.ITEM_ID
         , B.FCST_TYPE
         , B.INCOTERMS
         , B.TRANSPORT_MODE
         , B.MEASURE
         , B.FROM_SITE
         , B.YYYYMMDD
         , TO_NUMBER(B.QTY)
         , B.BOD_ID
         , 'SALES'
         , P_CREATED_BY
         , V_EVENT_DATE
         , P_CREATED_BY
         , V_EVENT_DATE
         , 'Y'
      FROM GT_SSP0046_SAVE B
     WHERE NOT EXISTS (SELECT 1
                         FROM DM_PLN_SHIPMENT_REQ A
                        WHERE A.DIVISION_ID    = B.DIVISION_ID
                          AND A.PROJECT_CODE   = B.PROJECT_CODE
                          AND A.SCM_SITE_ID    = B.TO_SITE
                          AND A.ITEM_ID        = B.ITEM_ID
                          AND A.INCOTERMS      = B.INCOTERMS
                          /* AND A.BOD_ID      = B.BOD_ID  [SSP0046] 키 제외 (AS-IS Park Tae Hak 20220801 저장 문제로 주석처리) */
                          AND A.FCST_TYPE      = B.FCST_TYPE                    /* 20200624 KIMYONGHO 저장 문제로 해당 조건 추가 */
                          AND A.TRANSPORT_MODE = B.TRANSPORT_MODE
                          AND A.MEASURE        = B.MEASURE
                          AND A.PLANT_SITE_ID  = B.FROM_SITE
                          AND A.YYYYMMDD       = B.YYYYMMDD);

    /* History */
    INSERT INTO DM_PLN_SHIPMENT_REQ_H
                (
                  DIVISION_ID,   PROJECT_CODE,   SCM_SITE_ID,     ITEM_ID,          FCST_TYPE
                , INCOTERMS,     TRANSPORT_MODE, MEASURE,         PLANT_SITE_ID,    YYYYMMDD,         QTY
                , BOD_ID,        SITE_TYPE,      CREATED_BY,      CREATION_DATE,    LAST_UPDATED_BY,  LAST_UPDATE_DATE
                , ATTRIBUTE1
                )
    SELECT B.DIVISION_ID
         , B.PROJECT_CODE
         , B.TO_SITE
         , B.ITEM_ID
         , B.FCST_TYPE
         , B.INCOTERMS
         , B.TRANSPORT_MODE
         , B.MEASURE
         , B.FROM_SITE
         , B.YYYYMMDD
         , TO_NUMBER(B.QTY)
         , B.BOD_ID
         , 'SALES'
         , P_CREATED_BY
         , V_EVENT_DATE
         , P_CREATED_BY
         , V_EVENT_DATE
         , 'Y'
      FROM GT_SSP0046_SAVE B;

    OPEN O_RESULT_CURSOR FOR
        SELECT 'S'  AS RESULT_CODE
             , ''   AS MSG
          FROM DUAL;

    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    V_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

EXCEPTION
    WHEN OTHERS THEN
        V_SQLCODE := SQLCODE;
        V_SQLERRM := SQLERRM;

        ROLLBACK;

        INSERT INTO SCM_SYS_LOG_BATCH
                    (
                      PROGRAM_NAME
                    , LOG_TYPE
                    , LOG_COUNT
                    , LOG_MESSAGE
                    , DESCRIPTION
                    , EVENT_DATE
                    , CREATION_DATE
                    , CREATED_BY
                    , LAST_UPDATE_DATE
                    , LAST_UPDATED_BY
                    )
        VALUES      (
                      V_PROGRAM_NAME
                    , 'ERROR'
                    , NULL
                    , V_SQLERRM
                    , NULL
                    , SYSDATE
                    , SYSDATE
                    , V_PROGRAM_NAME
                    , SYSDATE
                    , V_PROGRAM_NAME
                    );
        COMMIT;

        /* error코드, errror 메시지 반환 */
        IF V_SQLCODE = -20111
        THEN
            OPEN O_RESULT_CURSOR FOR
                SELECT 'N'              AS RESULT_CODE
                     , V_ERR_MESSAGE    AS ERR_MESSAGE
                  FROM DUAL;
        ELSE
            OPEN O_RESULT_CURSOR FOR
                SELECT 'F'                                      AS RESULT_CODE
                     , '[' || V_SQLCODE || ']' || V_SQLERRM     AS ERR_MESSAGE
                  FROM DUAL;
        END IF;

END P_SSP0046_SAVE_SHIPMENT_REQUEST;


/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_BUCKET_TYPE_CODE                                                     */
/* Description : Bucket Type 코드 (AS-IS SSP0046_GET_BUCKET_TYPE_CODE)                              */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_BUCKET_TYPE_CODE
(
    O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
BEGIN

    OPEN O_RC1 FOR
        SELECT L.SEGMENT1                                                   AS CODE
             , L.SEGMENT2                                                   AS NAME
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
         WHERE L.LOOKUP_TYPE = 'BUCKET_TYPE_CODE'
           AND L.VALID_YN    = 'Y'
         ORDER BY L.DISPLAY_SEQ;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_BUCKET_TYPE_CODE;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP                                           */
/* Description : BOD 팝업 - 품목별 BOD, 경로 (AS-IS SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP)         */
/*               부서 = To Site 대표 부서 SCM_MST_SITE_ITEM (DIVISION_ID, SCM_SITE_ID) MAX (#150)   */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP
(
    P_DIVISION_ID       IN  VARCHAR2
  , P_ITEM_ID           IN  VARCHAR2
  , P_FROM_SITE         IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
BEGIN

    OPEN O_RC1 FOR
        SELECT DISTINCT
               A.DIVISION_ID
             , B.FROM_SITE
             , SF.DIVISION_ID                                               AS FROM_DIVISION_ID
             , SF.SITE_TYPE                                                 AS FROM_SITE_TYPE
             , SF.SITE_DESCRIPTION                                          AS FROM_SITE_NAME
             , B.TO_SITE
             , ST.DIVISION_ID                                               AS TO_DIVISION_ID
             , ST.SITE_TYPE                                                 AS TO_SITE_TYPE
             , ST.SITE_DESCRIPTION                                          AS TO_SITE_NAME
             , A.ITEM_ID
             , A.PRIORITY
             , A.BOD_ID
             , B.INCOTERMS
             , C.TRANSPORT_MODE
             , (SELECT V.LT_TOTAL
                  FROM SCP_MST_BOD_V V
                 WHERE V.DIVISION_ID = B.DIVISION_ID
                   AND V.BOD_ID      = B.BOD_ID)                            AS LEAD_TIME
             , A.VALID_YN                                                   AS BOD_ITEM_VALID
             , C.ROUTE_ID
             , C.DAYS_MON
             , C.DAYS_TUE
             , C.DAYS_WED
             , C.DAYS_THU
             , C.DAYS_FRI
             , C.DAYS_SAT
             , C.DAYS_SUN
             , TO_CHAR(SYSDATE + NVL(FS.SHIP_FROZEN, 0) - 1, 'YYYYMMDD')    AS FROZEN_YYYYMMDD     /* Ship Frozen구간 다음일자 */
             , ST.END_CUSTOMER
             , (SELECT DP.DEPT_NAME_KO
                  FROM SCM_MST_SSO_DEPT_INFO DP
                 WHERE DP.DEPT_ID = (SELECT MAX(SA.DEPT_ID)                 /* To Site 대표 부서 (#150) */
                                       FROM SCM_MST_SITE_ITEM SA
                                      WHERE SA.DIVISION_ID = ST.DIVISION_ID
                                        AND SA.SCM_SITE_ID = ST.SCM_SITE_ID
                                        AND SA.DEPT_ID IS NOT NULL))        AS DEPT_NAME_KO
          FROM SCP_MST_BOD_ITEM A
         INNER JOIN SCP_MST_BOD B
            ON A.BOD_ID          = B.BOD_ID
         INNER JOIN SCM_MST_SITE SF
            ON SF.SCM_SITE_ID    = B.FROM_SITE
           AND SF.SITE_TYPE      = 'PLANT'
         INNER JOIN SCM_MST_SITE ST
            ON ST.SCM_SITE_ID    = B.TO_SITE
         INNER JOIN SCP_MST_DISTRIBUTION_ROUTE C
            ON B.ROUTE_ID        = C.ROUTE_ID
         INNER JOIN SCM_MST_SITE FS
            ON A.DIVISION_ID     = FS.DIVISION_ID
           AND B.TO_SITE         = FS.SCM_SITE_ID
           AND FS.VALID_YN       = 'Y'
         WHERE A.DIVISION_ID     = P_DIVISION_ID
           AND UPPER(A.ITEM_ID)  = UPPER(P_ITEM_ID)
           AND (TRIM(P_FROM_SITE) IS NULL OR B.FROM_SITE = P_FROM_SITE)
         ORDER BY BOD_ITEM_VALID DESC
                , FN_ASIS_SORT_KEY(DIVISION_ID) NULLS FIRST
                , FN_ASIS_SORT_KEY(FROM_SITE) NULLS FIRST
                , FN_ASIS_SORT_KEY(TO_SITE) NULLS FIRST
                , PRIORITY
                , FN_ASIS_SORT_KEY(TRANSPORT_MODE) NULLS FIRST;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_ITEM_BY_DIVISION_POPUPEX                                             */
/* Description : 품목 팝업 (AS-IS SSP0046_GET_ITEM_BY_DIVISION_POPUPEx)                             */
/*               81 계열 = SITE_ITEM 기준 / 82 = 사업부 전 품목(E%, H·R 제외)                       */
/*               부서 : 81 계열 = SITE_ITEM 행 DEPT_ID(PK 4키) / 82 = 사이트 대표 부서 MAX (#150)   */
/*               조건 '' 은 Oracle NULL 이므로 NULL 토큰 1건으로 다룬다 (AS-IS 분리 함수 = 빈 토큰 1건) */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_ITEM_BY_DIVISION_POPUPEX
(
    P_DIVISION_ID       IN  VARCHAR2
  , P_DEPT_ID           IN  VARCHAR2
  , P_END_CUSTOMER      IN  VARCHAR2
  , P_PROJECT_CODE      IN  VARCHAR2
  , P_SCM_SITE_ID       IN  VARCHAR2
  , P_ITEM_ID           IN  VARCHAR2
  , P_BIZ_TYPE          IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
BEGIN

    OPEN O_RC1 FOR
        SELECT DIVISION_ID, DIVISION_NAME, PROJECT_CODE, PROJECT_NAME, SCM_SITE_ID, SITE_DESCRIPTION
             , ITEM_ID, ITEM_NAME, ITEM_TYPE, ITEM_TYPE_NAME, NICK_NAME, ITEM_CLASS_NAME
             , DEPT_ID, DEPT_NAME_KO, END_CUSTOMER, CURRENCY, END_CUSTOMER40
          FROM (
                /* 81 계열 : SITE_ITEM 에 연결된 품목 */
                SELECT DISTINCT
                       I.DIVISION_ID
                     , I.DIVISION_ID                                        AS DIVISION_NAME
                     , D.PROJECT_CODE
                     , A.PROJECT_NAME
                     , S.SCM_SITE_ID
                     , S.SITE_DESCRIPTION
                     , D.ITEM_ID
                     , T.ITEM_NAME
                     , T.ITEM_TYPE
                     , ITC.NAME                                             AS ITEM_TYPE_NAME
                     , T.NICK_NAME
                     , T.ITEM_CLASS_NAME
                     , TEAM.DEPT_ID
                     , TEAM.DEPT_NAME_KO
                     , C.END_CUSTOMER
                     , D.CURRENCY
                     , D.PROJECT_CODE                                       AS END_CUSTOMER40
                  FROM SCM_MST_DIVISION I
                  LEFT OUTER JOIN SCM_MST_SITE_ITEM D
                    ON I.DIVISION_ID   = D.DIVISION_ID
                   AND D.VALID_YN      = 'Y'
                  LEFT OUTER JOIN SCM_MST_PROJECT A
                    ON D.PROJECT_CODE  = A.PROJECT_CODE
                  LEFT OUTER JOIN SCM_MST_SITE S
                    ON D.SCM_SITE_ID   = S.SCM_SITE_ID
                   AND S.VALID_YN      = 'Y'
                  LEFT OUTER JOIN DM_MST_ITEM_SINGLE_V T
                    ON I.DIVISION_ID   = T.DIVISION_ID
                   AND D.ITEM_ID       = T.ITEM_ID
                  LEFT OUTER JOIN (SELECT DISTINCT DIVISION_ID, SCM_SITE_ID, END_CUSTOMER
                                     FROM SCM_MST_SITE
                                    WHERE VALID_YN = 'Y') C
                    ON I.DIVISION_ID   = C.DIVISION_ID
                   AND D.SCM_SITE_ID   = C.SCM_SITE_ID
                  LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO TEAM                /* SITE_ITEM 행 부서 (#150 §3-3), 유효 사이트일 때만 (AS-IS C 경유) */
                    ON TEAM.DEPT_ID    = D.DEPT_ID
                   AND TEAM.VALID_YN   = 'Y'
                   AND C.SCM_SITE_ID  IS NOT NULL
                  LEFT OUTER JOIN (SELECT SEGMENT1 AS CODE, SEGMENT2 AS NAME
                                     FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                    WHERE VALID_YN    = 'Y'
                                      AND LOOKUP_TYPE = 'ITEM_TYPE_CODE') ITC
                    ON T.ITEM_TYPE     = ITC.CODE
                 INNER JOIN SCM_MST_ITEM_SN U
                    ON I.DIVISION_ID   = U.DIVISION_ID
                   AND D.ITEM_ID       = U.ITEM_ID
                   AND U.SCP_OPERATION_GROUP = P_BIZ_TYPE
                 WHERE I.VALID_YN      = 'Y'
                   AND I.DIVISION_ID LIKE '81%'                             /* DIVISION 이 자동차인 경우에는 SITE-ITEM에 연결된것 만 조회 */
                   AND S.SITE_TYPE     = 'SALES'
                   AND (P_DIVISION_ID = 'ALL' OR I.DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DIVISION_ID, ','))))
                   AND (P_DEPT_ID = 'ALL' OR TEAM.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DEPT_ID, ','))))
                   AND (P_END_CUSTOMER = 'ALL'
                        OR NVL(C.END_CUSTOMER, '/') IN (SELECT NVL(TOKEN, '/') FROM TABLE(FN_STRING_SPLIT(P_END_CUSTOMER, ','))
                                                        UNION ALL SELECT '/' FROM DUAL WHERE P_END_CUSTOMER IS NULL))
                   AND (P_SCM_SITE_ID = 'ALL' OR S.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_SCM_SITE_ID, ','))))
                   AND EXISTS (SELECT 1
                                 FROM (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_PROJECT_CODE, ','))
                                        UNION ALL SELECT NULL FROM DUAL WHERE P_PROJECT_CODE IS NULL) P
                                WHERE UPPER(D.PROJECT_CODE) LIKE UPPER(P.TOKEN) || '%'
                                   OR UPPER(A.PROJECT_NAME) LIKE UPPER(P.TOKEN) || '%')
                   AND EXISTS (SELECT 1
                                 FROM (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_ITEM_ID, ','))
                                        UNION ALL SELECT NULL FROM DUAL WHERE P_ITEM_ID IS NULL) P
                                WHERE UPPER(D.ITEM_ID)   LIKE UPPER(P.TOKEN) || '%'
                                   OR UPPER(T.NICK_NAME) LIKE UPPER(P.TOKEN) || '%')     /* 20181205 nick name 조회요청 */
                 UNION
                /* 82 : 사업부 전 품목 (자재·반제품 제외) */
                SELECT DISTINCT
                       I.DIVISION_ID
                     , I.DIVISION_ID                                        AS DIVISION_NAME
                     , D.PROJECT_CODE
                     , A.PROJECT_NAME
                     , S.SCM_SITE_ID
                     , S.SITE_DESCRIPTION
                     , T.ITEM_ID
                     , T.ITEM_NAME
                     , T.ITEM_TYPE
                     , ITC.NAME                                             AS ITEM_TYPE_NAME
                     , T.NICK_NAME
                     , T.ITEM_CLASS_NAME
                     , TEAM.DEPT_ID
                     , TEAM.DEPT_NAME_KO
                     , C.END_CUSTOMER
                     , D.CURRENCY
                     , D.PROJECT_CODE                                       AS END_CUSTOMER40
                  FROM SCM_MST_DIVISION I
                  LEFT OUTER JOIN (SELECT DISTINCT DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, CURRENCY
                                     FROM SCM_MST_SITE_ITEM
                                    WHERE VALID_YN = 'Y') D
                    ON I.DIVISION_ID   = D.DIVISION_ID
                  LEFT OUTER JOIN SCM_MST_PROJECT A
                    ON D.PROJECT_CODE  = A.PROJECT_CODE
                  LEFT OUTER JOIN SCM_MST_SITE S
                    ON D.SCM_SITE_ID   = S.SCM_SITE_ID
                   AND S.VALID_YN      = 'Y'
                  LEFT OUTER JOIN DM_MST_ITEM_SINGLE_V T
                    ON I.DIVISION_ID   = T.DIVISION_ID
                   AND T.ITEM_TYPE NOT IN ('H', 'R')                        /* 자재 반재품 는 제외 */
                   AND T.ITEM_ID   LIKE 'E%'
                  LEFT OUTER JOIN (SELECT S2.DIVISION_ID
                                        , S2.SCM_SITE_ID
                                        , S2.END_CUSTOMER
                                        , (SELECT MAX(SA.DEPT_ID)
                                             FROM SCM_MST_SITE_ITEM SA
                                                , SCM_MST_SSO_DEPT_INFO SD
                                            WHERE SA.DIVISION_ID = S2.DIVISION_ID
                                              AND SA.SCM_SITE_ID = S2.SCM_SITE_ID
                                              AND SA.DEPT_ID     = SD.DEPT_ID
                                              AND SD.VALID_YN    = 'Y') AS DEPT_ID   /* 사이트 대표 부서, 유효부서 술어는 MAX 안쪽 (#150) */
                                     FROM SCM_MST_SITE S2
                                    WHERE S2.VALID_YN = 'Y') C
                    ON I.DIVISION_ID   = C.DIVISION_ID
                   AND D.SCM_SITE_ID   = C.SCM_SITE_ID
                  LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO TEAM
                    ON TEAM.DEPT_ID    = C.DEPT_ID
                  LEFT OUTER JOIN (SELECT SEGMENT1 AS CODE, SEGMENT2 AS NAME
                                     FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                    WHERE VALID_YN    = 'Y'
                                      AND LOOKUP_TYPE = 'ITEM_TYPE_CODE') ITC
                    ON T.ITEM_TYPE     = ITC.CODE
                 INNER JOIN SCM_MST_ITEM_SN U
                    ON I.DIVISION_ID   = U.DIVISION_ID
                   AND T.ITEM_ID       = U.ITEM_ID
                   AND U.SCP_OPERATION_GROUP = P_BIZ_TYPE
                 WHERE I.VALID_YN      = 'Y'
                   AND I.DIVISION_ID   = '82'
                   AND S.SITE_TYPE     = 'SALES'
                   AND (P_DIVISION_ID = 'ALL' OR I.DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DIVISION_ID, ','))))
                   AND (P_DEPT_ID = 'ALL' OR TEAM.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DEPT_ID, ','))))
                   AND (P_END_CUSTOMER = 'ALL'
                        OR NVL(C.END_CUSTOMER, '/') IN (SELECT NVL(TOKEN, '/') FROM TABLE(FN_STRING_SPLIT(P_END_CUSTOMER, ','))
                                                        UNION ALL SELECT '/' FROM DUAL WHERE P_END_CUSTOMER IS NULL))
                   AND (P_SCM_SITE_ID = 'ALL' OR S.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_SCM_SITE_ID, ','))))
                   AND EXISTS (SELECT 1
                                 FROM (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_PROJECT_CODE, ','))
                                        UNION ALL SELECT NULL FROM DUAL WHERE P_PROJECT_CODE IS NULL) P
                                WHERE UPPER(D.PROJECT_CODE) LIKE UPPER(P.TOKEN) || '%'
                                   OR UPPER(A.PROJECT_NAME) LIKE UPPER(P.TOKEN) || '%')
                   AND EXISTS (SELECT 1
                                 FROM (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_ITEM_ID, ','))
                                        UNION ALL SELECT NULL FROM DUAL WHERE P_ITEM_ID IS NULL) P
                                WHERE UPPER(T.ITEM_ID)   LIKE UPPER(P.TOKEN) || '%'
                                   OR UPPER(T.NICK_NAME) LIKE UPPER(P.TOKEN) || '%')
               )
         ORDER BY FN_ASIS_SORT_KEY(DIVISION_ID) NULLS FIRST
                , FN_ASIS_SORT_KEY(PROJECT_CODE) NULLS FIRST
                , FN_ASIS_SORT_KEY(SCM_SITE_ID) NULLS FIRST
                , FN_ASIS_SORT_KEY(SITE_DESCRIPTION) NULLS FIRST
                , FN_ASIS_SORT_KEY(ITEM_ID) NULLS FIRST
                , FN_ASIS_SORT_KEY(ITEM_NAME) NULLS FIRST;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_ITEM_BY_DIVISION_POPUPEX;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX                                          */
/* Description : 프로젝트 팝업 (AS-IS SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX)                      */
/*               P_ETC = 'N' : 프로젝트 마스터 / 그 외 : LOOKUP DM_ETC_PROJECT ([PJ20200138])       */
/*               부서 = SITE_ITEM 행 DEPT_ID (#150 §3-3), 유효 사이트일 때만 (AS-IS C 경유)         */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX
(
    P_DIVISION_ID       IN  VARCHAR2
  , P_DEPT_ID           IN  VARCHAR2
  , P_END_CUSTOMER      IN  VARCHAR2
  , P_SCM_SITE_ID       IN  VARCHAR2
  , P_PROJECT_CODE      IN  VARCHAR2
  , P_ETC               IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
BEGIN

    IF P_ETC = 'N'
    THEN
        OPEN O_RC1 FOR
            SELECT A.DIVISION_ID
                 , A.DIVISION_ID                                            AS DIVISION_NAME
                 , A.PROJECT_CODE
                 , A.PROJECT_NAME
                 , A.PROJECT_STATUS
                 , BIZ.CODE                                                 AS BIZ_TYPE
                 , BIZ.NAME                                                 AS BIZ_TYPE_NAME
                 , A.CURRENCY
                 , MAX(A.PROJECT_VER_SEQ)                                   AS PROJECT_VER_SEQ
                 , A.PROJECT_OWNER
                 , TEAM.DEPT_ID
                 , TEAM.DEPT_NAME_KO
                 , C.END_CUSTOMER
              FROM SCM_MST_PROJECT A
              LEFT OUTER JOIN SCM_MST_DIVISION D
                ON A.DROP_YN       = 'N'
               AND A.DIVISION_ID   = D.DIVISION_ID
               AND D.VALID_YN      = 'Y'
              LEFT OUTER JOIN SCM_MST_SITE_ITEM B
                ON A.DIVISION_ID   = B.DIVISION_ID
               AND A.PROJECT_CODE  = B.PROJECT_CODE
               AND B.VALID_YN      = 'Y'
              LEFT OUTER JOIN (SELECT DISTINCT DIVISION_ID, SCM_SITE_ID, END_CUSTOMER
                                 FROM SCM_MST_SITE
                                WHERE VALID_YN = 'Y') C
                ON B.DIVISION_ID   = C.DIVISION_ID
               AND B.SCM_SITE_ID   = C.SCM_SITE_ID
              LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO TEAM
                ON TEAM.DEPT_ID    = B.DEPT_ID
               AND TEAM.VALID_YN   = 'Y'
               AND C.SCM_SITE_ID  IS NOT NULL
              LEFT OUTER JOIN (SELECT SEGMENT1 AS CODE, SEGMENT2 AS NAME
                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                WHERE LOOKUP_TYPE = 'BIZ_TYPE_BPMS') BIZ
                ON BIZ.CODE        = A.BIZ_TYPE
             WHERE TEAM.DEPT_ID IS NOT NULL
               AND (P_DIVISION_ID = 'ALL' OR A.DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DIVISION_ID, ','))))
               AND (P_DEPT_ID = 'ALL' OR TEAM.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DEPT_ID, ','))))
               AND (P_END_CUSTOMER = 'ALL'
                    OR NVL(C.END_CUSTOMER, '/') IN (SELECT NVL(TOKEN, '/') FROM TABLE(FN_STRING_SPLIT(P_END_CUSTOMER, ','))
                                                    UNION ALL SELECT '/' FROM DUAL WHERE P_END_CUSTOMER IS NULL))
               AND (P_SCM_SITE_ID = 'ALL' OR C.SCM_SITE_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_SCM_SITE_ID, ','))))
               AND EXISTS (SELECT 1
                             FROM (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_PROJECT_CODE, ','))
                                    UNION ALL SELECT NULL FROM DUAL WHERE P_PROJECT_CODE IS NULL) P
                            WHERE UPPER(A.PROJECT_CODE) LIKE UPPER(P.TOKEN) || '%'
                               OR UPPER(A.PROJECT_NAME) LIKE UPPER(P.TOKEN) || '%')
             GROUP BY A.DIVISION_ID
                    , D.DIVISION_NAME
                    , A.PROJECT_CODE
                    , A.PROJECT_NAME
                    , A.PROJECT_STATUS
                    , A.BIZ_TYPE
                    , A.BIZ_TYPE_NAME
                    , BIZ.CODE
                    , BIZ.NAME
                    , A.CURRENCY
                    , A.PROJECT_OWNER
                    , TEAM.DEPT_ID
                    , TEAM.DEPT_NAME_KO
                    , C.END_CUSTOMER
             ORDER BY FN_ASIS_SORT_KEY(A.PROJECT_NAME) NULLS FIRST
                    , FN_ASIS_SORT_KEY(A.PROJECT_CODE) NULLS FIRST;
    ELSE
        /* [PJ20200138] ETC Only인 경우에 Lookup 에서 Project List 조회 */
        OPEN O_RC1 FOR
            SELECT A.SEGMENT1                                               AS DIVISION_ID
                 , A.SEGMENT1                                               AS DIVISION_NAME
                 , A.SEGMENT2                                               AS PROJECT_CODE
                 , A.SEGMENT3                                               AS PROJECT_NAME
                 , CAST(NULL AS VARCHAR2(50))                               AS PROJECT_STATUS
                 , CAST(NULL AS VARCHAR2(50))                               AS BIZ_TYPE
                 , CAST(NULL AS VARCHAR2(200))                              AS BIZ_TYPE_NAME
                 , CAST(NULL AS VARCHAR2(10))                               AS CURRENCY
                 , CAST(NULL AS VARCHAR2(10))                               AS PROJECT_VER_SEQ
                 , CAST(NULL AS VARCHAR2(200))                              AS PROJECT_OWNER
                 , CAST(NULL AS VARCHAR2(50))                               AS DEPT_ID
                 , CAST(NULL AS VARCHAR2(200))                              AS DEPT_NAME_KO
                 , CAST(NULL AS VARCHAR2(50))                               AS END_CUSTOMER
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
             WHERE A.LOOKUP_TYPE = 'DM_ETC_PROJECT'
               AND A.VALID_YN    = 'Y'
               AND A.SEGMENT1    = P_DIVISION_ID
               AND EXISTS (SELECT 1
                             FROM (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_PROJECT_CODE, ','))
                                    UNION ALL SELECT NULL FROM DUAL WHERE P_PROJECT_CODE IS NULL) P
                            WHERE UPPER(A.SEGMENT2) LIKE UPPER(P.TOKEN) || '%');
    END IF;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_CUSTOMER_BY_DIVISION                                                 */
/* Description : 팝업 조회조건 End Customer (AS-IS SSP0046_GET_CUSTOMER_BY_DIVISION)                */
/*               부서 = 사이트 대표 부서 SCM_MST_SITE_ITEM MAX (#150)                               */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_CUSTOMER_BY_DIVISION
(
    P_DIVISION_ID       IN  VARCHAR2
  , P_DEPT_ID           IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
BEGIN

    OPEN O_RC1 FOR
        SELECT DISTINCT
               IA.END_CUSTOMER                                              AS CODE
             , IA.END_CUSTOMER                                              AS NAME
          FROM (SELECT A.END_CUSTOMER
                     , (SELECT MAX(SA.DEPT_ID)
                          FROM SCM_MST_SITE_ITEM SA
                             , SCM_MST_SSO_DEPT_INFO SD
                         WHERE SA.DIVISION_ID = A.DIVISION_ID
                           AND SA.SCM_SITE_ID = A.SCM_SITE_ID
                           AND SA.DEPT_ID     = SD.DEPT_ID)                 AS DEPT_ID   /* 사이트 대표 부서, AS-IS 부서 INNER 조건은 MAX 안쪽 (#150) */
                  FROM SCM_MST_SITE A
                 WHERE A.VALID_YN = 'Y'
                   AND NVL(A.END_CUSTOMER, '/') NOT IN ('-', '/')           /* AS-IS END_CUSTOMER <> '' */
                   AND (P_DIVISION_ID = 'ALL' OR A.DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DIVISION_ID, ','))))
               ) IA
         WHERE IA.DEPT_ID IS NOT NULL
           AND (P_DEPT_ID = 'ALL' OR IA.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DEPT_ID, ','))));

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_CUSTOMER_BY_DIVISION;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_SITE_BY_DIVISION                                                     */
/* Description : 팝업 조회조건 Sales Site (AS-IS SSP0046_GET_SITE_BY_DIVISION)                      */
/*               부서 = 사이트 대표 부서 SCM_MST_SITE_ITEM MAX (#150)                               */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_SITE_BY_DIVISION
(
    P_DIVISION_ID       IN  VARCHAR2
  , P_DEPT_ID           IN  VARCHAR2
  , P_END_CUSTOMER      IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
BEGIN

    OPEN O_RC1 FOR
        SELECT IA.SCM_SITE_ID                                               AS CODE
             , IA.SITE_DESCRIPTION                                          AS NAME
          FROM (SELECT A.SCM_SITE_ID
                     , A.SITE_DESCRIPTION
                     , A.END_CUSTOMER
                     , (SELECT MAX(SA.DEPT_ID)
                          FROM SCM_MST_SITE_ITEM SA
                         WHERE SA.DIVISION_ID = A.DIVISION_ID
                           AND SA.SCM_SITE_ID = A.SCM_SITE_ID
                           AND SA.DEPT_ID IS NOT NULL)                      AS DEPT_ID   /* 사이트 대표 부서 (#150) */
                  FROM SCM_MST_SITE A
                 WHERE A.SITE_TYPE = 'SALES'
                   AND A.VALID_YN  = 'Y'
                   AND (P_DIVISION_ID = 'ALL' OR A.DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DIVISION_ID, ','))))
               ) IA
         WHERE (P_DEPT_ID = 'ALL' OR IA.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DEPT_ID, ','))))
           AND (P_END_CUSTOMER = 'ALL'
                OR NVL(IA.END_CUSTOMER, '/') IN (SELECT NVL(TOKEN, '/') FROM TABLE(FN_STRING_SPLIT(P_END_CUSTOMER, ','))
                                                 UNION ALL SELECT '/' FROM DUAL WHERE P_END_CUSTOMER IS NULL))
         ORDER BY FN_ASIS_SORT_KEY(IA.SITE_DESCRIPTION) NULLS FIRST;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_SITE_BY_DIVISION;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_TEAM_BY_DIVISION                                                     */
/* Description : 팝업 조회조건 Team (AS-IS SSP0046_GET_TEAM_BY_DIVISION)                            */
/*               부서 = Sales 사이트 대표 부서 SCM_MST_SITE_ITEM MAX (#150)                         */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_TEAM_BY_DIVISION
(
    P_DIVISION_ID       IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
BEGIN

    OPEN O_RC1 FOR
        SELECT DISTINCT
               B.DEPT_ID                                                    AS CODE
             , B.DEPT_NAME_KO                                               AS NAME
          FROM (SELECT (SELECT MAX(SA.DEPT_ID)
                          FROM SCM_MST_SITE_ITEM SA
                             , SCM_MST_SSO_DEPT_INFO SD
                         WHERE SA.DIVISION_ID = A.DIVISION_ID
                           AND SA.SCM_SITE_ID = A.SCM_SITE_ID
                           AND SA.DEPT_ID     = SD.DEPT_ID)                 AS DEPT_ID   /* 사이트 대표 부서, AS-IS 부서 INNER 조건은 MAX 안쪽 (#150) */
                  FROM SCM_MST_SITE A
                 WHERE A.SITE_TYPE = 'SALES'
                   AND (P_DIVISION_ID = 'ALL' OR A.DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_DIVISION_ID, ','))))
               ) IA
             , SCM_MST_SSO_DEPT_INFO B
         WHERE IA.DEPT_ID = B.DEPT_ID;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_TEAM_BY_DIVISION;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_COMMON_SPREAD_TITLE                                                  */
/* Description : 품목 팝업 칸 머리글 (AS-IS SSP0046_GET_COMMON_SPREAD_TITLE)                        */
/*               사용자 컬럼 설정(SCM_MST_TITLESET_USER 'C')이 없으면 기본 메타, 있으면 사용자 순서 */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_COMMON_SPREAD_TITLE
(
    P_START_YYYYMMDD    IN  VARCHAR2
  , P_END_YYYYMMDD      IN  VARCHAR2
  , P_CREATED_BY        IN  VARCHAR2
  , P_PROGRAM_ID        IN  VARCHAR2
  , P_SHEET_NAME        IN  VARCHAR2
  , P_DIVISION_ID       IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
    V_CNT       NUMBER := 0;
BEGIN

    SELECT COUNT(*)
      INTO V_CNT
      FROM SCM_MST_TITLESET_USER U
     WHERE U.PROGRAM_ID                    = P_PROGRAM_ID
       AND U.SHEET_NAME                    = P_SHEET_NAME
       AND U.USER_ID                       = P_CREATED_BY
       AND U.USER_INQUIRY_COLUMN_TYPE_CODE = 'C';

    IF V_CNT = 0
    THEN
        OPEN O_RC1 FOR
            SELECT C.PROGRAM_ID
                 , C.SHEET_NAME
                 , C.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , C.SORT_ORDER_NO
                 , C.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , CAST(NULL AS VARCHAR2(10))                               AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , CASE C.VALID_YN
                        WHEN 'Y' THEN CASE FN_GET_DIVISION_YN(C.DIVISION_ID, P_DIVISION_ID) WHEN 'Y' THEN C.VISIBLE_FLAG ELSE 'N' END
                        ELSE C.VALID_YN
                   END                                                      AS VALID_YN
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , 0                                                        AS SEQ
              FROM SCM_MST_SHEET_COLUMNS C
             WHERE C.PROGRAM_ID   = P_PROGRAM_ID
               AND C.SHEET_NAME   = P_SHEET_NAME
               AND P_DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(C.DIVISION_ID, ',')))
             ORDER BY SEQ
                    , SORT_ORDER_NO;
    ELSE
        OPEN O_RC1 FOR
            SELECT U.PROGRAM_ID
                 , U.SHEET_NAME
                 , U.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , U.SORT_ORDER_NO
                 , U.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , CAST(NULL AS VARCHAR2(10))                               AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , CASE C.VALID_YN
                        WHEN 'Y' THEN CASE FN_GET_DIVISION_YN(C.DIVISION_ID, P_DIVISION_ID) WHEN 'Y' THEN C.VISIBLE_FLAG ELSE 'N' END
                        ELSE C.VALID_YN
                   END                                                      AS VALID_YN
                 , 1                                                        AS SEQ
              FROM SCM_MST_TITLESET_USER U
                 , SCM_MST_SHEET_COLUMNS C
             WHERE U.PROGRAM_ID                    = C.PROGRAM_ID
               AND U.SHEET_NAME                    = C.SHEET_NAME
               AND U.COLUMN_NAME                   = C.COLUMN_NAME
               AND U.PROGRAM_ID                    = P_PROGRAM_ID
               AND U.SHEET_NAME                    = P_SHEET_NAME
               AND U.USER_ID                       = P_CREATED_BY
               AND U.USER_INQUIRY_COLUMN_TYPE_CODE = 'C'
               AND P_DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(C.DIVISION_ID, ',')))
             UNION ALL
            SELECT C.PROGRAM_ID
                 , C.SHEET_NAME
                 , C.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , C.SORT_ORDER_NO
                 , C.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , CAST(NULL AS VARCHAR2(10))                               AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , CASE C.VALID_YN
                        WHEN 'Y' THEN CASE FN_GET_DIVISION_YN(C.DIVISION_ID, P_DIVISION_ID) WHEN 'Y' THEN C.VISIBLE_FLAG ELSE 'N' END
                        ELSE C.VALID_YN
                   END                                                      AS VALID_YN
                 , 2                                                        AS SEQ
              FROM SCM_MST_SHEET_COLUMNS C
             WHERE C.PROGRAM_ID   = P_PROGRAM_ID
               AND C.SHEET_NAME   = P_SHEET_NAME
               AND C.VISIBLE_FLAG = 'N'
               AND NVL(C.DEFAULT_FLAG, '/') IN ('-', '/')                   /* AS-IS DEFAULT_FLAG = '' */
               AND C.VALID_YN     = 'Y'
               AND P_DIVISION_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(C.DIVISION_ID, ',')))
             ORDER BY SEQ
                    , SORT_ORDER_NO;
    END IF;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_COMMON_SPREAD_TITLE;

/****************************************************************************************************/
/* Program ID  : P_SSP0046_GET_COMMON_SPREAD_TITLE_EX                                               */
/* Description : 프로젝트 팝업 칸 머리글 (AS-IS SSP0046_GET_COMMON_SPREAD_TITLE_EX, 사업부 조건 없음) */
/****************************************************************************************************/
PROCEDURE P_SSP0046_GET_COMMON_SPREAD_TITLE_EX
(
    P_START_YYYYMMDD    IN  VARCHAR2
  , P_END_YYYYMMDD      IN  VARCHAR2
  , P_CREATED_BY        IN  VARCHAR2
  , P_PROGRAM_ID        IN  VARCHAR2
  , P_SHEET_NAME        IN  VARCHAR2
  , O_RC1               OUT SYS_REFCURSOR
  , O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
IS
    V_CNT       NUMBER := 0;
BEGIN

    SELECT COUNT(*)
      INTO V_CNT
      FROM SCM_MST_TITLESET_USER U
         , SCM_MST_SHEET_COLUMNS C
     WHERE U.PROGRAM_ID                    = C.PROGRAM_ID
       AND U.SHEET_NAME                    = C.SHEET_NAME
       AND U.COLUMN_NAME                   = C.COLUMN_NAME
       AND U.PROGRAM_ID                    = P_PROGRAM_ID
       AND U.SHEET_NAME                    = P_SHEET_NAME
       AND U.USER_ID                       = P_CREATED_BY
       AND U.USER_INQUIRY_COLUMN_TYPE_CODE = 'C';

    IF V_CNT = 0
    THEN
        OPEN O_RC1 FOR
            SELECT C.PROGRAM_ID
                 , C.SHEET_NAME
                 , C.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , C.SORT_ORDER_NO
                 , C.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , CAST(NULL AS VARCHAR2(10))                               AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , C.VALID_YN
                 , 0                                                        AS SEQ
              FROM SCM_MST_SHEET_COLUMNS C
             WHERE C.PROGRAM_ID   = P_PROGRAM_ID
               AND C.SHEET_NAME   = P_SHEET_NAME
             ORDER BY SEQ
                    , SORT_ORDER_NO;
    ELSE
        OPEN O_RC1 FOR
            SELECT U.PROGRAM_ID
                 , U.SHEET_NAME
                 , U.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , U.SORT_ORDER_NO
                 , U.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , CAST(NULL AS VARCHAR2(10))                               AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , C.VALID_YN
                 , 1                                                        AS SEQ
              FROM SCM_MST_TITLESET_USER U
                 , SCM_MST_SHEET_COLUMNS C
             WHERE U.PROGRAM_ID                    = C.PROGRAM_ID
               AND U.SHEET_NAME                    = C.SHEET_NAME
               AND U.COLUMN_NAME                   = C.COLUMN_NAME
               AND U.PROGRAM_ID                    = P_PROGRAM_ID
               AND U.SHEET_NAME                    = P_SHEET_NAME
               AND U.USER_ID                       = P_CREATED_BY
               AND U.USER_INQUIRY_COLUMN_TYPE_CODE = 'C'
             UNION ALL
            SELECT C.PROGRAM_ID
                 , C.SHEET_NAME
                 , C.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , C.SORT_ORDER_NO
                 , C.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , CAST(NULL AS VARCHAR2(10))                               AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , C.VALID_YN
                 , 2                                                        AS SEQ
              FROM SCM_MST_SHEET_COLUMNS C
             WHERE C.PROGRAM_ID   = P_PROGRAM_ID
               AND C.SHEET_NAME   = P_SHEET_NAME
               AND C.VISIBLE_FLAG = 'N'
               AND NVL(C.DEFAULT_FLAG, '/') IN ('-', '/')                   /* AS-IS DEFAULT_FLAG = '' */
               AND C.VALID_YN     = 'Y'
             ORDER BY SEQ
                    , SORT_ORDER_NO;
    END IF;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0'          AS RESULT_CODE
             , 'SUCCESS'    AS RESULT_MESSAGE
          FROM DUAL;

END P_SSP0046_GET_COMMON_SPREAD_TITLE_EX;

END PKG_SSP0046_PT;