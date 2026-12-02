PROCEDURE P_DMF0068_GET_ORDERLIST
(
    P_DIVISION_ID       IN  VARCHAR2,
    P_VERSION_NO        IN  VARCHAR2,
    P_FROMDT            IN  VARCHAR2,
    P_TODT              IN  VARCHAR2,
    P_USER_ID           IN VARCHAR2,
    P_MENU_ID           IN VARCHAR2,

    O_RC1               OUT SYS_REFCURSOR,
    O_RC2               OUT SYS_REFCURSOR,
    O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
/*
 * Program ID   : [DMF0068_DemandManager40]
 * Description  : 소형 수주관리 조회
 * Program History
 *===================================================================================================
 *   Date       In Charge   Description
 *===================================================================================================
 * 2023-09-26   KJJ       PJ20230691R  LGES SCM 역량 강화 위한 개선과제 이행 - 소형 수주관리 조회
 * 2024-04-17 JSSBAE      소형수주 로직 전체수정 요청으로 로직 전체수정진행
 * 2026-10-09   ZIONEX      [E20261009-VERNODATA] 버전 미존재 시 ORA-01403 → NULL (AS-IS SELECT TOP 1 동일, 클라우드 SQL ERROR 보완)
 *

/*
 -- 중요 로직 --
 1. 신규, 수정, 삭제는 2개의 쌍으로 이루어져야한다.
 2. 버전번호와 상관없이 등록, 수정, 조회 가능해야한다.
 3. 프로젝트 코드가 아닌 SSPM에 등록한 PROJECT_INFO 단위로 데이터가 표시 되어야한다.
 4. R_S 로 시작하면 SALES PLAN
    실적: DM_PLN_SALES_PLAN_RESULT
  계획: DM_PLN_SALES_PLAN_C
 5. R_B로 시작하면 BIZ PLAN
  실적: DM_PLN_SALES_PLAN_RESULT
  계획: DM_PLN_BP_FCST_C

 ex)
 --R_B_20230824_V001  BP_M_20230818_V001
 --R_S_20230911_V003  SP_W_20230831_V001

    EXEC DMF0068_GET_ORDERLIST @p_division_id='40',@P_VERSION_NO='R_B_20230824_V001', @P_FROMDT = '202201', @P_TODT = '202412'
 */
IS
    V_SQL_TEXT          VARCHAR2(32000 CHAR);
    V_ORI_VERSION_NO    VARCHAR2(100   CHAR);
    V_PV_LIST           VARCHAR2(8000  CHAR);
    V_PV_COL_LIST       VARCHAR2(8000  CHAR);
    V_PV_IN_LIST        VARCHAR2(8000  CHAR);   -- PIVOT IN 절(값 AS "별칭") — 2026-07-29 정정
    V_SORT_ORDER_NO     VARCHAR2(50    CHAR);
    V_PV_COLUMN_NAME    VARCHAR2(100   CHAR);
    V_PV_NAME           VARCHAR2(50    CHAR);
    V_NOW_YYYYMM        VARCHAR2(6     CHAR);   --당월에 대한 데이터를 구하기 위함
    V_LAST_YYYYMM       VARCHAR2(6     CHAR);   --전월에 대한 데이터를 구하기 위함

    -- CURSOR 변수 (월별 PIVOT 컬럼 생성용)
    CURSOR C_BUCKET IS
        SELECT 'NVL("' || A.BASIS_YYYYMM || '", 0) AS M' || TO_CHAR(ROW_NUMBER() OVER(ORDER BY A.BASIS_YYYYMM)) AS COLUMN_NAME
             , '"' || A.BASIS_YYYYMM || '"' AS PV_NAME
             , '''' || A.BASIS_YYYYMM || ''' AS "' || A.BASIS_YYYYMM || '"' AS PV_IN_NAME
             , MIN(A.BASIS_START_DATE) || '_1' AS SORT_ORDER_NO
        FROM SCM_SYS_CALENDAR_M A
        WHERE A.BASIS_YYYYMM >= P_FROMDT
          AND A.BASIS_YYYYMM <= P_TODT
        GROUP BY A.BASIS_YYYYMM
        ORDER BY MIN(A.BASIS_START_DATE) || '_1';

    -- 예외처리 변수
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    V_LOG_TYPE      VARCHAR2(100 CHAR);
    V_LOG_MESSAGE   VARCHAR2(4000 CHAR);
    V_DESCRIPTION   VARCHAR2(4000 CHAR);
    N_LOG_COUNT     PLS_INTEGER := 0;
    D_EVENT_DATE    DATE        := SYSDATE;
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := $$PLSQL_UNIT;

BEGIN

    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;

    /* [E20261009-VERNODATA] AS-IS `SET @V_ORI_VERSION_NO = (SELECT TOP 1 ...)` 는 버전이 없으면 NULL 로 넘어갔으나 Oracle SELECT INTO 는 ORA-01403 → 화면 SQL ERROR.
       F6 저장조건 복원 등으로 DM_MDF_VERSION 에 없는 버전이 오면 NULL 로 두어 계획(PLAN) 구간만 0건 (AS-IS 동일 결과) */
    BEGIN
    SELECT ORI_CUTOFF_VERSION_NO
    INTO V_ORI_VERSION_NO
    FROM (
        SELECT ORI_CUTOFF_VERSION_NO
        FROM SCM_MGR.DM_MDF_VERSION
        WHERE DIVISION_ID = P_DIVISION_ID
          AND VERSION_NO  = P_VERSION_NO
        FETCH FIRST 1 ROWS ONLY
    );
    EXCEPTION
        WHEN NO_DATA_FOUND THEN V_ORI_VERSION_NO := NULL;   /* [E20261009-VERNODATA] */
    END;

    DBMS_OUTPUT.PUT_LINE(V_ORI_VERSION_NO);

    --전월까지는 실적, 당월부터는 계획으로 잡는다
    --당월을 구한다.
    V_NOW_YYYYMM  := TO_CHAR(SYSDATE, 'YYYYMM');
    --전월을 구한다.
    V_LAST_YYYYMM := TO_CHAR(ADD_MONTHS(SYSDATE, -1), 'YYYYMM');

    DBMS_OUTPUT.PUT_LINE('A--' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

    --월데이터별로 데이터를 만들기 위해서 해당 작업을 진행한다.
    V_PV_LIST     := '';
    V_PV_COL_LIST := '';
    V_PV_IN_LIST  := '';

    FOR R IN C_BUCKET LOOP
        IF V_PV_COL_LIST IS NOT NULL AND LENGTH(V_PV_COL_LIST) > 0 THEN
            V_PV_COL_LIST := V_PV_COL_LIST || ',' || R.COLUMN_NAME;
            V_PV_LIST     := V_PV_LIST     || ',' || R.PV_NAME;
            V_PV_IN_LIST  := V_PV_IN_LIST  || ',' || R.PV_IN_NAME;
        ELSE
            V_PV_COL_LIST := R.COLUMN_NAME;
            V_PV_LIST     := R.PV_NAME;
            V_PV_IN_LIST  := R.PV_IN_NAME;
        END IF;
    END LOOP;

    DBMS_OUTPUT.PUT_LINE('B--' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

    -- GTT 초기화 (이전에 일반 테이블 DML 없음 → TRUNCATE 허용)
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_DM68_ORD_ITEM_SINGLE_V';
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_DM68_ORD_CELL_PACK_COUNT';
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_DM68_ORD_PJTIFO';
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_DM68_ORD_SRESULT_SPLAN';
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_DM68_ORD_BRESULT_BPLAN';

    --MASTER성 데이터이므로 SALES PLAN이나 BIZ PLAN 여부와 관계없이 무조건 필요한 데이터
    ---------------------------------------------------------------------------------------------------------------------------------
    --[E20240208-001446]_[영업마케팅 PI팀] 소형 수주관리레포트(Demand Manager)화면 수량정보 수정
    --'RTF(R+P)', 'Business Plan' 메저값에 Business Plan 화면의 'Cell/Pack Count' 수량에 곱한 값을 표출 (셀Biz, 팩 Biz, 정상입력된 모듈 Biz)
    --Business Plan화면의 Cell Pack Count값 = DM_MST_ITEM_SINGLE_V.FORECAST_INFO_CELL_PACK_COUNT
    --ITEM_TYPE = SEMI-PRODUCT -> ITEM_TYPE: H
    ---------------------------------------------------------------------------------------------------------------------------------
    --1.Business Plan화면 Cell Pack Count값 추출을 위해 해당 부분 임시 테이블에 데이터 보관
    INSERT INTO SCM_MGR.GT_DM68_ORD_ITEM_SINGLE_V
    (
        DIVISION_ID, ITEM_ID, ITEM_NAME, ITEM_CLASS, ITEM_CLASS_NAME, NICK_NAME, ITEM_TYPE,
        MDM_PROJECT_NAME, MIN_CAPACITY, FORECAST_INFO_BIZ_TYPE, FORECAST_INFO_PRODUCT_GROUP,
        FORECAST_INFO_CELL_MODEL, FORECAST_INFO_CELL_PACK_COUNT, FORECAST_INFO_SPEC,
        FORECAST_INFOR_VERSION, CELL_TYPE, ENERGE, CELL_QUANTITY
    )
    SELECT DIVISION_ID, ITEM_ID, ITEM_NAME, ITEM_CLASS, ITEM_CLASS_NAME, NICK_NAME, ITEM_TYPE,
           MDM_PROJECT_NAME, MIN_CAPACITY, FORECAST_INFO_BIZ_TYPE, FORECAST_INFO_PRODUCT_GROUP,
           FORECAST_INFO_CELL_MODEL, FORECAST_INFO_CELL_PACK_COUNT, FORECAST_INFO_SPEC,
           FORECAST_INFOR_VERSION, CELL_TYPE, ENERGE, CELL_QUANTITY
    FROM
    (
        SELECT T1.DIVISION_ID,
               T1.ITEM_ID,
               MAX(T1.ITEM_NAME)                        AS ITEM_NAME,              --해당 컬럼이 NULL인 경우가 잇으므로 하나로 통일
               MAX(T1.ITEM_CLASS)                       AS ITEM_CLASS,             --해당 컬럼이 NULL인 경우가 잇으므로 하나로 통일
               MAX(T1.ITEM_CLASS_NAME)                  AS ITEM_CLASS_NAME,        --해당 컬럼이 NULL인 경우가 잇으므로 하나로 통일
               MAX(T1.NICK_NAME)                        AS NICK_NAME,              --닉네임이 NULL인 경우가 있으므로 하나로 통일
               CASE MIN(CASE WHEN T1.ITEM_TYPE = 'P' THEN 1   --타입이 사이트와 사업부, 법인에 따라 다양하게 존재 하므로 하나로 통일
                             WHEN T1.ITEM_TYPE = 'H' THEN 2   --또한 가장 완성된 상태의 자재 타입을 판매한다고 가정, 해당 자재타입을 사용함
                             WHEN T1.ITEM_TYPE = 'Q' THEN 3
                             ELSE 4 END)
                   WHEN 1 THEN 'P'
                   WHEN 2 THEN 'H'
                   WHEN 3 THEN 'Q'
                   ELSE 'R' END                         AS ITEM_TYPE,
               MAX(T1.MATERIAL_CLASS_NAME)              AS MATERIAL_CLASS_NAME,
               MAX(T1.ITEM_UOM)                         AS ITEM_UOM,
               MAX(T1.SPEC)                             AS SPEC,
               MAX(T1.MDM_PROJECT_NAME)                 AS MDM_PROJECT_NAME,
               MAX(T1.MIN_CAPACITY)                     AS MIN_CAPACITY,
               MAX(T2.FORECAST_INFO_BIZ_TYPE)           AS FORECAST_INFO_BIZ_TYPE,
               MAX(T2.FORECAST_INFO_PRODUCT_GROUP)      AS FORECAST_INFO_PRODUCT_GROUP,
               MAX(T2.FORECAST_INFO_CELL_MODEL)         AS FORECAST_INFO_CELL_MODEL,
               MAX(T2.FORECAST_INFO_CELL_PACK_COUNT)    AS FORECAST_INFO_CELL_PACK_COUNT,
               MAX(T2.FORECAST_INFO_SPEC)               AS FORECAST_INFO_SPEC,
               MAX(T2.FORECAST_INFOR_VERSION)           AS FORECAST_INFOR_VERSION,
               MAX(T1.ACTIVE_FLAG)                      AS ACTIVE_FLAG,     -- 20180720 ADD 'Y'대상중 1건 추출
               MAX(T2.CELL_TYPE)                        AS CELL_TYPE,       -- 20180911 ADD cell_type
               MAX(T1.ENERGE)                           AS ENERGE,          -- 20200116 khsong ADD ENERGE
               MAX(T1.CELL_QUANTITY)                    AS CELL_QUANTITY,   -- 20200116 khsong ADD CELL_QUANTITY
               MAX(T1.SCP_EXTRA_SPEC)                   AS SCP_EXTRA_SPEC   -- [20210428 SJHAN / CSR ID:C20210323-000420]
        FROM SCM_MGR.SCM_MST_ITEM_SN T1
        INNER JOIN (
                       SELECT DIVISION_ID
                            , SUBSTR(ITEM_ID, 1, 12)                    AS ITEM_ID
                            , MAX(FORECAST_INFO_BIZ_TYPE)               AS FORECAST_INFO_BIZ_TYPE
                            , MAX(FORECAST_INFO_PRODUCT_GROUP)          AS FORECAST_INFO_PRODUCT_GROUP
                            , MAX(FORECAST_INFO_CELL_MODEL)             AS FORECAST_INFO_CELL_MODEL
                            , MAX(FORECAST_INFO_CELL_PACK_COUNT)        AS FORECAST_INFO_CELL_PACK_COUNT
                            , MAX(FORECAST_INFO_SPEC)                   AS FORECAST_INFO_SPEC
                            , MAX(FORECAST_INFOR_VERSION)               AS FORECAST_INFOR_VERSION
                            , MAX(CELL_TYPE)                            AS CELL_TYPE
                       FROM SCM_MGR.SCM_MST_ITEM_SN T2
                       GROUP BY DIVISION_ID, SUBSTR(ITEM_ID, 1, 12)
                   ) T2
               ON T1.DIVISION_ID = T2.DIVISION_ID
              AND SUBSTR(T1.ITEM_ID, 1, 12) = T2.ITEM_ID
        WHERE T1.DIVISION_ID = P_DIVISION_ID
          AND T1.ACTIVE_FLAG = 'Y'
        GROUP BY T1.DIVISION_ID, T1.ITEM_ID
    ) T2
    WHERE DIVISION_ID = P_DIVISION_ID
    GROUP BY DIVISION_ID, ITEM_ID, ITEM_NAME, ITEM_CLASS, ITEM_CLASS_NAME, NICK_NAME, ITEM_TYPE,
             MDM_PROJECT_NAME, MIN_CAPACITY, FORECAST_INFO_BIZ_TYPE, FORECAST_INFO_PRODUCT_GROUP,
             FORECAST_INFO_CELL_MODEL, FORECAST_INFO_CELL_PACK_COUNT, FORECAST_INFO_SPEC,
             FORECAST_INFOR_VERSION, CELL_TYPE, ENERGE, CELL_QUANTITY;

    DBMS_OUTPUT.PUT_LINE('C--' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

    -- GTT JOIN에 사용되므로 통계수집
    DBMS_STATS.SET_TABLE_PREFS('SCM_MGR', 'GT_DM68_ORD_ITEM_SINGLE_V', 'GLOBAL_TEMP_TABLE_STATS', 'SESSION');
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => 'SCM_MGR',
        tabname          => 'GT_DM68_ORD_ITEM_SINGLE_V',
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
        method_opt       => 'FOR ALL COLUMNS SIZE 1'
    );

    --2.'Cell/Pack Count' 수량 없을 시 DM_BIZ_TYPE_40 룩업에서 동일한 모델코드의 'CELL_PACK_COUNT'의 수량 곱한 값을 표출(모듈 Biz 中 별도 룩업관리 건)
    INSERT INTO SCM_MGR.GT_DM68_ORD_CELL_PACK_COUNT
    (
        DIVISION_ID, ITEM_ID, ITEM_NAME, ITEM_CLASS, ITEM_CLASS_NAME, NICK_NAME, ITEM_TYPE,
        MDM_PROJECT_NAME, MIN_CAPACITY, FORECAST_INFO_BIZ_TYPE, FORECAST_INFO_PRODUCT_GROUP,
        FORECAST_INFO_CELL_MODEL, FORECAST_INFO_CELL_PACK_COUNT, FORECAST_INFO_SPEC,
        FORECAST_INFOR_VERSION, CELL_TYPE
    )
    SELECT F.DIVISION_ID, F.ITEM_ID, F.ITEM_NAME, F.ITEM_CLASS, F.ITEM_CLASS_NAME, F.NICK_NAME, F.ITEM_TYPE,
           F.MDM_PROJECT_NAME, F.MIN_CAPACITY, F.FORECAST_INFO_BIZ_TYPE, F.FORECAST_INFO_PRODUCT_GROUP,
           F.FORECAST_INFO_CELL_MODEL,
           CASE WHEN F.ITEM_ID = LOOKA.MODEL AND F.FORECAST_INFO_CELL_PACK_COUNT = 0
                THEN LOOKA.CELL_PACK_COUNT
                ELSE F.FORECAST_INFO_CELL_PACK_COUNT
           END AS FORECAST_INFO_CELL_PACK_COUNT,
           F.FORECAST_INFO_SPEC, F.FORECAST_INFOR_VERSION, F.CELL_TYPE
    FROM SCM_MGR.GT_DM68_ORD_ITEM_SINGLE_V F
    LEFT JOIN (
                  SELECT A.MODEL, A.BIZ_TYPE, A.CELL_PACK_COUNT, A.MODEL_RANK
                  FROM (
                           SELECT SEGMENT2 AS MODEL
                                , SEGMENT3 AS BIZ_TYPE
                                , TO_NUMBER(SEGMENT4) AS CELL_PACK_COUNT
                                , RANK() OVER (PARTITION BY SEGMENT2 ORDER BY DISPLAY_SEQ DESC) AS MODEL_RANK
                           FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
                           WHERE LOOKUP_TYPE = 'DM_BIZ_TYPE_40'
                             AND SEGMENT1 = '40'
                       ) A
                  WHERE MODEL_RANK = 1
              ) LOOKA
           ON LOOKA.MODEL = F.ITEM_ID;

    DBMS_OUTPUT.PUT_LINE('D--' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

    -- GTT JOIN에 사용되므로 통계수집
    DBMS_STATS.SET_TABLE_PREFS('SCM_MGR', 'GT_DM68_ORD_CELL_PACK_COUNT', 'GLOBAL_TEMP_TABLE_STATS', 'SESSION');
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => 'SCM_MGR',
        tabname          => 'GT_DM68_ORD_CELL_PACK_COUNT',
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
        method_opt       => 'FOR ALL COLUMNS SIZE 1'
    );

    --3. Business Plan 화면의 'Cell/Pack Count' 수량이 0 이면 'RTF(R+P)', 'Business Plan' 값을 0으로 표출 (상품 매출)
    --4. 3번의 'Cell/Pack Count'수량이 0이이지만 Item Type= Semi-Product라면, 'RTF(R+P)','Business Plan'값을 그대로 표출 (전극 Biz)
    INSERT INTO SCM_MGR.GT_DM68_ORD_PJTIFO
    (
        DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, PROJECT_INFO, ITEM_TYPE, CELL_QTY
    )
    SELECT A.DIVISION_ID, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.PROJECT_INFO, B.ITEM_TYPE
         , CASE WHEN B.ITEM_TYPE = 'H' AND B.FORECAST_INFO_CELL_PACK_COUNT = 0 THEN 1
                ELSE B.FORECAST_INFO_CELL_PACK_COUNT
           END AS CELL_QTY
    FROM SCM_MGR.SCM_MST_SITE_ITEM A
    LEFT OUTER JOIN SCM_MGR.GT_DM68_ORD_CELL_PACK_COUNT B
                 ON A.DIVISION_ID = B.DIVISION_ID
                AND A.ITEM_ID     = B.ITEM_ID
    WHERE A.PROJECT_INFO IS NOT NULL   -- 2026-07-29 정정: Oracle 은 '' = NULL 이라 원식은 항상 FALSE
    GROUP BY A.DIVISION_ID, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.PROJECT_INFO,
             B.ITEM_TYPE, B.FORECAST_INFO_CELL_PACK_COUNT;
    ---------------------------------------------------------------------------------------------------------------------------------

    -- GTT JOIN에 사용되므로 통계수집
    DBMS_STATS.SET_TABLE_PREFS('SCM_MGR', 'GT_DM68_ORD_PJTIFO', 'GLOBAL_TEMP_TABLE_STATS', 'SESSION');
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => 'SCM_MGR',
        tabname          => 'GT_DM68_ORD_PJTIFO',
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
        method_opt       => 'FOR ALL COLUMNS SIZE 1'
    );

    --REPORT TYPE: R_S
    IF SUBSTR(P_VERSION_NO, 1, 3) = 'R_S' THEN

        DBMS_OUTPUT.PUT_LINE('E--' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

        --구분: SALES_PLAN
        --해당조건으로 데이터를 구하는 이유는, 소형수주 수주기간외의 데이터는 표출하지 않기때문에, 해당 조건으로 데이터를 표출한다.
        --SRESULT: 소형수주 수주기간내 전체 SUM / SPLAN: 소형수주 수주기간내 전체 PLAN
        --계획구간: DM_PLN_SALES_PLAN_C / 실적구간: DM_PLN_SALES_PLAN_RESULT
        INSERT INTO SCM_MGR.GT_DM68_ORD_SRESULT_SPLAN
        (
            DIVISION_ID, PROJECT_CODE, YYYYMM_FROM, YYYYMM_TO, MEASURE, YYYYMM, GUBUN, SRESULT, SPLAN, QTY
        )
        SELECT A.DIVISION_ID, A.PROJECT_CODE, A.YYYYMM_FROM, A.YYYYMM_TO, A.MEASURE, T.YYYYMM
             , T.GUBUN, SUM(T.SRESULT) AS SRESULT, SUM(T.SPLAN) AS SPLAN, SUM(T.QTY) AS QTY
        FROM
        (
            SELECT B.DIVISION_ID, B.PROJECT_CODE, B.YYYYMM_FROM, B.YYYYMM_TO
                 , CASE WHEN B.MEASURE = 'MEA_1' THEN 'RTF_SYS_RP' ELSE B.MEASURE END AS MEASURE
            FROM SCM_MGR.DM_PLN_ORDER_MGT B
        ) A
        LEFT OUTER JOIN (
                            --수주기간별 데이터 추출 목적
                            SELECT 'PLAN' AS GUBUN, B.DIVISION_ID, B.PROJECT_CODE, PJT_IFO.PROJECT_INFO, B.SCM_SITE_ID, B.ITEM_ID, B.MEASURE, SUBSTR(B.YYYYMMDD, 1, 6) AS YYYYMM
                                 , 0 AS SRESULT
                                 , CASE WHEN B.MEASURE = 'RTF_SYS_RP' THEN B.QTY * PJT_IFO.CELL_QTY ELSE B.QTY END AS SPLAN
                                 , 0 AS QTY
                            FROM SCM_MGR.DM_PLN_SALES_PLAN_C B
                            INNER JOIN SCM_MGR.GT_DM68_ORD_PJTIFO PJT_IFO
                                    ON B.PROJECT_CODE = PJT_IFO.PROJECT_CODE
                                   AND B.ITEM_ID      = PJT_IFO.ITEM_ID
                                   AND B.SCM_SITE_ID  = PJT_IFO.SCM_SITE_ID
                            WHERE B.DIVISION_ID = P_DIVISION_ID
                              AND B.MEASURE IN ('RTF_SYS_RP', 'SalesAmt_KRW')
                              AND B.VERSION_NO = V_ORI_VERSION_NO
                            UNION ALL
                            --월별 데이터 추출 목적
                            SELECT 'PLAN' AS GUBUN, B.DIVISION_ID, B.PROJECT_CODE, PJT_IFO.PROJECT_INFO, B.SCM_SITE_ID, B.ITEM_ID, B.MEASURE, SUBSTR(B.YYYYMMDD, 1, 6) AS YYYYMM
                                 , 0 AS SRESULT
                                 , 0 AS SPLAN
                                 , CASE WHEN B.MEASURE = 'RTF_SYS_RP' THEN B.QTY * PJT_IFO.CELL_QTY ELSE B.QTY END AS QTY
                            FROM SCM_MGR.DM_PLN_SALES_PLAN_C B
                            INNER JOIN SCM_MGR.GT_DM68_ORD_PJTIFO PJT_IFO
                                    ON B.PROJECT_CODE = PJT_IFO.PROJECT_CODE
                                   AND B.ITEM_ID      = PJT_IFO.ITEM_ID
                                   AND B.SCM_SITE_ID  = PJT_IFO.SCM_SITE_ID
                            WHERE B.DIVISION_ID = P_DIVISION_ID
                              AND B.MEASURE IN ('RTF_SYS_RP', 'SalesAmt_KRW')
                              AND B.VERSION_NO = V_ORI_VERSION_NO
                              AND SUBSTR(B.YYYYMMDD, 1, 6) BETWEEN V_NOW_YYYYMM AND P_TODT
                            UNION ALL
                            --수주기간별 데이터 추출 목적
                            SELECT 'RESULT' AS GUBUN, B.DIVISION_ID, B.PROJECT_CODE, PJT_IFO.PROJECT_INFO, B.SCM_SITE_ID, B.ITEM_ID, B.MEASURE, SUBSTR(B.YYYYMMDD, 1, 6) AS YYYYMM
                                 , CASE WHEN B.MEASURE = 'RTF_SYS_RP' THEN B.QTY * PJT_IFO.CELL_QTY ELSE B.QTY END AS SRESULT
                                 , 0 AS SPLAN
                                 , 0 AS QTY
                            FROM SCM_MGR.DM_PLN_SALES_PLAN_RESULT B
                            INNER JOIN SCM_MGR.GT_DM68_ORD_PJTIFO PJT_IFO
                                    ON B.PROJECT_CODE = PJT_IFO.PROJECT_CODE
                                   AND B.ITEM_ID      = PJT_IFO.ITEM_ID
                                   AND B.SCM_SITE_ID  = PJT_IFO.SCM_SITE_ID
                            WHERE B.DIVISION_ID = P_DIVISION_ID
                              AND B.MEASURE IN ('RTF_SYS_RP', 'SalesAmt_KRW')
                            UNION ALL
                            --월별 데이터 추출 목적
                            SELECT 'RESULT' AS GUBUN, B.DIVISION_ID, B.PROJECT_CODE, PJT_IFO.PROJECT_INFO, B.SCM_SITE_ID, B.ITEM_ID, B.MEASURE, SUBSTR(B.YYYYMMDD, 1, 6) AS YYYYMM
                                 , 0 AS SRESULT
                                 , 0 AS SPLAN
                                 , CASE WHEN B.MEASURE = 'RTF_SYS_RP' THEN B.QTY * PJT_IFO.CELL_QTY ELSE B.QTY END AS QTY
                            FROM SCM_MGR.DM_PLN_SALES_PLAN_RESULT B
                            INNER JOIN SCM_MGR.GT_DM68_ORD_PJTIFO PJT_IFO
                                    ON B.PROJECT_CODE = PJT_IFO.PROJECT_CODE
                                   AND B.ITEM_ID      = PJT_IFO.ITEM_ID
                                   AND B.SCM_SITE_ID  = PJT_IFO.SCM_SITE_ID
                            WHERE B.DIVISION_ID = P_DIVISION_ID
                              AND B.MEASURE IN ('RTF_SYS_RP', 'SalesAmt_KRW')
                              AND SUBSTR(B.YYYYMMDD, 1, 6) BETWEEN P_FROMDT AND V_LAST_YYYYMM
                        ) T
                     ON A.DIVISION_ID   = T.DIVISION_ID
                    AND A.MEASURE       = T.MEASURE
                    AND A.PROJECT_CODE  = T.PROJECT_INFO
                    AND T.YYYYMM       >= A.YYYYMM_FROM
                    AND T.YYYYMM       <= A.YYYYMM_TO
        GROUP BY A.DIVISION_ID, A.PROJECT_CODE, A.YYYYMM_FROM, A.YYYYMM_TO, A.MEASURE, T.YYYYMM, T.GUBUN
        ORDER BY A.DIVISION_ID, A.PROJECT_CODE, A.YYYYMM_FROM, A.YYYYMM_TO, A.MEASURE, T.YYYYMM;

        DBMS_OUTPUT.PUT_LINE('F--' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

        -- GTT PIVOT 소스로 사용되므로 통계수집
        DBMS_STATS.SET_TABLE_PREFS('SCM_MGR', 'GT_DM68_ORD_SRESULT_SPLAN', 'GLOBAL_TEMP_TABLE_STATS', 'SESSION');
        DBMS_STATS.GATHER_TABLE_STATS(
            ownname          => 'SCM_MGR',
            tabname          => 'GT_DM68_ORD_SRESULT_SPLAN',
            estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
            method_opt       => 'FOR ALL COLUMNS SIZE 1'
        );

        -- Oracle PIVOT은 정적 컬럼만 지원하므로 Dynamic SQL로 처리
        -- MSSQL PIVOT([V_PV_LIST]) → Oracle XML PIVOT 또는 Dynamic SQL 동일 방식 적용
        V_SQL_TEXT :=
            'SELECT B.PROJECT_NAME                  --Project' || CHR(10) ||
            '     , CASE WHEN B.MEASURE = ''RTF_SYS_RP'' THEN ''QTY(Cell)'' ELSE ''Sales Amt.(KRW)'' END AS MEASURE  --MEASURE' || CHR(10) ||
            '     , B.ORDERSTART                    --수주기간(시작)' || CHR(10) ||
            '     , B.ORDEREND                      --수주기간(종료)' || CHR(10) ||
            '     , B.ORDERAPPROVAL                 --수주(품의)' || CHR(10) ||
            '     , B.ORDERNOW                      --수주(현재)' || CHR(10) ||
            '     , B.SRESULT                       --실적' || CHR(10) ||
            '     , B.SPLAN                         --계획' || CHR(10) ||
            '     , B.ORDERNOW - B.SRESULT AS STOCK          --잔고(실적기준)' || CHR(10) ||
            '     , B.ORDERNOW - B.SRESULT - B.SPLAN AS STOCK2  --잔고(실적+계획 기준)' || CHR(10) ||
            '     , B.ATTRIBUTE1  AS KEYVALUE' || CHR(10) ||
            '     , B.ATTRIBUTE2  AS KEYVALUE2' || CHR(10) ||
            '     , B.MEASURE2' || CHR(10) ||
            '     , B.EDIT_YN' || CHR(10) ||
            '     , ' || V_PV_COL_LIST || CHR(10) ||
            'FROM' || CHR(10) ||
            '(' || CHR(10) ||
            '    SELECT A.PROJECT_CODE, A.PROJECT_CODE AS PROJECT_NAME, A.YYYYMM_FROM AS ORDERSTART, A.YYYYMM_TO AS ORDEREND' || CHR(10) ||
            '         , NVL(A.ORDER_APPROVAL, 0) AS ORDERAPPROVAL, NVL(A.ORDER_NOW, 0) AS ORDERNOW' || CHR(10) ||
            '         , A.MEASURE, A.MEASURE2, NVL(T.SRESULT, 0) AS SRESULT, NVL(T.SPLAN, 0) AS SPLAN' || CHR(10) ||
            '         , A.ATTRIBUTE1' || CHR(10) ||
            '         , A.ATTRIBUTE2' || CHR(10) ||
            '         , A.EDIT_YN' || CHR(10) ||
            '         , ' || V_PV_LIST || CHR(10) ||
            '    FROM' || CHR(10) ||
            '    (' || CHR(10) ||
            '        SELECT A.PROJECT_CODE, A.PROJECT_CODE AS PROJECT_NAME, A.YYYYMM_FROM, A.YYYYMM_TO, A.ORDER_APPROVAL, A.ORDER_NOW' || CHR(10) ||
            '             , CASE WHEN A.MEASURE = ''MEA_1'' THEN ''RTF_SYS_RP'' ELSE A.MEASURE END AS MEASURE' || CHR(10) ||
            '             , CASE WHEN A.MEASURE = ''MEA_1'' THEN ''RTF_SYS_RP'' ELSE A.MEASURE END AS MEASURE2' || CHR(10) ||
            '             , A.ATTRIBUTE1' || CHR(10) ||
            '             , A.ATTRIBUTE2' || CHR(10) ||
            '             , NVL(EDY.EDIT_YN, ''N'') AS EDIT_YN' || CHR(10) ||
            '        FROM SCM_MGR.DM_PLN_ORDER_MGT A' || CHR(10) ||
            '             LEFT OUTER JOIN SCM_MGR.SCM_ADM_USER_MNU_EDIT_AUTH_V EDY' || CHR(10) ||
            '                  ON EDY.USER_ID = ''' || P_USER_ID || '''' || CHR(10) ||
            '                 AND EDY.MNU_ID  = ''' ||P_MENU_ID || '''' || CHR(10) ||
            '                 AND EDY.UNIT_ID = A.DIVISION_ID ' || CHR(10) ||
            '    ) A' || CHR(10) ||
            '    LEFT OUTER JOIN (' || CHR(10) ||
            '        SELECT PROJECT_CODE, MEASURE, ' || V_PV_LIST || CHR(10) ||
            '        FROM (' || CHR(10) ||
            '            SELECT PROJECT_CODE, MEASURE, YYYYMM, SUM(NVL(QTY, 0)) AS QTY' || CHR(10) ||
            '            FROM SCM_MGR.GT_DM68_ORD_SRESULT_SPLAN' || CHR(10) ||
            '            GROUP BY PROJECT_CODE, MEASURE, YYYYMM' || CHR(10) ||
            '        ) A' || CHR(10) ||
            '        PIVOT (SUM(QTY) FOR YYYYMM IN (' || V_PV_IN_LIST || '))' || CHR(10) ||
            '    ) RESULT ON A.MEASURE = RESULT.MEASURE AND A.PROJECT_CODE = RESULT.PROJECT_CODE' || CHR(10) ||
            '    LEFT OUTER JOIN (' || CHR(10) ||
            '        SELECT PROJECT_CODE, MEASURE, SUM(SRESULT) AS SRESULT, SUM(SPLAN) AS SPLAN' || CHR(10) ||
            '        FROM SCM_MGR.GT_DM68_ORD_SRESULT_SPLAN' || CHR(10) ||
            '        GROUP BY PROJECT_CODE, MEASURE' || CHR(10) ||
            '    ) T ON A.MEASURE = T.MEASURE AND A.PROJECT_CODE = T.PROJECT_CODE' || CHR(10) ||
            ') B' || CHR(10) ||
            'ORDER BY UPPER(B.PROJECT_NAME), B.PROJECT_NAME, NVL(ORDERSTART, ''999999''), B.MEASURE';  --[GAP392 2026-10-15] AS-IS CI collation order

    ELSE

        DBMS_OUTPUT.PUT_LINE('G--' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

        --구분: BIZ_PLAN
        --해당조건으로 데이터를 구하는 이유는, 소형수주 수주기간외의 데이터는 표출하지 않기때문에, 해당 조건으로 데이터를 표출한다.
        --SRESULT: 소형수주 수주기간내 전체 SUM / SPLAN: 소형수주 수주기간내 전체 PLAN
        --계획구간: DM_PLN_BP_FCST_C / 실적구간: DM_PLN_SALES_PLAN_RESULT
        INSERT INTO SCM_MGR.GT_DM68_ORD_BRESULT_BPLAN
        (
            DIVISION_ID, PROJECT_CODE, YYYYMM_FROM, YYYYMM_TO, MEASURE, YYYYMM, GUBUN, SRESULT, SPLAN, QTY
        )
        SELECT A.DIVISION_ID, A.PROJECT_CODE, A.YYYYMM_FROM, A.YYYYMM_TO, A.MEASURE, T.YYYYMM
             , T.GUBUN, SUM(T.SRESULT) AS SRESULT, SUM(T.SPLAN) AS SPLAN, SUM(T.QTY) AS QTY
        FROM
        (
            SELECT B.DIVISION_ID, B.PROJECT_CODE, B.YYYYMM_FROM, B.YYYYMM_TO
                 , CASE WHEN B.MEASURE = 'MEA_1' THEN 'Business_Plan' ELSE B.MEASURE END AS MEASURE
            FROM SCM_MGR.DM_PLN_ORDER_MGT B
        ) A
        LEFT OUTER JOIN (
                            --수주기간별 데이터 추출 목적
                            SELECT 'PLAN' AS GUBUN, B.DIVISION_ID, B.PROJECT_CODE, PJT_IFO.PROJECT_INFO, B.SCM_SITE_ID, B.ITEM_ID, '' AS ORG_MEASURE, B.YYYYMM
                                 , 0 AS SRESULT
                                 , CASE WHEN B.MEASURE = 'Business_Plan' THEN B.QTY * PJT_IFO.CELL_QTY ELSE B.QTY END AS SPLAN
                                 , 0 AS QTY
                                 , B.MEASURE
                            FROM SCM_MGR.DM_PLN_BP_FCST_C B
                            INNER JOIN SCM_MGR.GT_DM68_ORD_PJTIFO PJT_IFO
                                    ON B.PROJECT_CODE = PJT_IFO.PROJECT_CODE
                                   AND B.ITEM_ID      = PJT_IFO.ITEM_ID
                                   AND B.SCM_SITE_ID  = PJT_IFO.SCM_SITE_ID
                            WHERE B.DIVISION_ID = P_DIVISION_ID
                              AND B.MEASURE IN ('Business_Plan', 'SalesAmt_KRW')
                              AND B.VERSION_NO = V_ORI_VERSION_NO
                            UNION ALL
                            --월별 데이터 추출 목적
                            SELECT 'PLAN' AS GUBUN, B.DIVISION_ID, B.PROJECT_CODE, PJT_IFO.PROJECT_INFO, B.SCM_SITE_ID, B.ITEM_ID, '' AS ORG_MEASURE, B.YYYYMM
                                 , 0 AS SRESULT
                                 , 0 AS SPLAN
                                 , CASE WHEN B.MEASURE = 'Business_Plan' THEN B.QTY * PJT_IFO.CELL_QTY ELSE B.QTY END AS QTY
                                 , B.MEASURE
                            FROM SCM_MGR.DM_PLN_BP_FCST_C B
                            INNER JOIN SCM_MGR.GT_DM68_ORD_PJTIFO PJT_IFO
                                    ON B.PROJECT_CODE = PJT_IFO.PROJECT_CODE
                                   AND B.ITEM_ID      = PJT_IFO.ITEM_ID
                                   AND B.SCM_SITE_ID  = PJT_IFO.SCM_SITE_ID
                            WHERE B.DIVISION_ID = P_DIVISION_ID
                              AND B.MEASURE IN ('Business_Plan', 'SalesAmt_KRW')
                              AND B.VERSION_NO = V_ORI_VERSION_NO
                              AND B.YYYYMM BETWEEN V_NOW_YYYYMM AND P_TODT
                            UNION ALL
                            --수주기간별 데이터 추출 목적
                            SELECT 'RESULT' AS GUBUN, B.DIVISION_ID, B.PROJECT_CODE, PJT_IFO.PROJECT_INFO, B.SCM_SITE_ID, B.ITEM_ID, B.MEASURE AS ORG_MEASURE, SUBSTR(B.YYYYMMDD, 1, 6) AS YYYYMM
                                 , CASE WHEN B.MEASURE = 'RTF_SYS_RP' THEN B.QTY * PJT_IFO.CELL_QTY ELSE B.QTY END AS SRESULT
                                 , 0 AS SPLAN
                                 , 0 AS QTY
                                 , CASE WHEN B.MEASURE = 'RTF_SYS_RP' THEN 'Business_Plan' ELSE 'SalesAmt_KRW' END AS MEASURE
                            FROM SCM_MGR.DM_PLN_SALES_PLAN_RESULT B
                            INNER JOIN SCM_MGR.GT_DM68_ORD_PJTIFO PJT_IFO
                                    ON B.PROJECT_CODE = PJT_IFO.PROJECT_CODE
                                   AND B.ITEM_ID      = PJT_IFO.ITEM_ID
                                   AND B.SCM_SITE_ID  = PJT_IFO.SCM_SITE_ID
                            WHERE B.DIVISION_ID = P_DIVISION_ID
                              AND B.MEASURE IN ('RTF_SYS_RP', 'SalesAmt_KRW')
                            UNION ALL
                            --월별 데이터 추출 목적
                            SELECT 'RESULT' AS GUBUN, B.DIVISION_ID, B.PROJECT_CODE, PJT_IFO.PROJECT_INFO, B.SCM_SITE_ID, B.ITEM_ID, B.MEASURE AS ORG_MEASURE, SUBSTR(B.YYYYMMDD, 1, 6) AS YYYYMM
                                 , 0 AS SRESULT
                                 , 0 AS SPLAN
                                 , CASE WHEN B.MEASURE = 'RTF_SYS_RP' THEN B.QTY * PJT_IFO.CELL_QTY ELSE B.QTY END AS QTY
                                 , CASE WHEN B.MEASURE = 'RTF_SYS_RP' THEN 'Business_Plan' ELSE 'SalesAmt_KRW' END AS MEASURE
                            FROM SCM_MGR.DM_PLN_SALES_PLAN_RESULT B
                            INNER JOIN SCM_MGR.GT_DM68_ORD_PJTIFO PJT_IFO
                                    ON B.PROJECT_CODE = PJT_IFO.PROJECT_CODE
                                   AND B.ITEM_ID      = PJT_IFO.ITEM_ID
                                   AND B.SCM_SITE_ID  = PJT_IFO.SCM_SITE_ID
                            WHERE B.DIVISION_ID = P_DIVISION_ID
                              AND B.MEASURE IN ('RTF_SYS_RP', 'SalesAmt_KRW')
                              AND SUBSTR(B.YYYYMMDD, 1, 6) BETWEEN P_FROMDT AND V_LAST_YYYYMM
                        ) T
                     ON A.DIVISION_ID   = T.DIVISION_ID
                    AND A.MEASURE       = T.MEASURE
                    AND A.PROJECT_CODE  = T.PROJECT_INFO
                    AND T.YYYYMM       >= A.YYYYMM_FROM
                    AND T.YYYYMM       <= A.YYYYMM_TO
        GROUP BY A.DIVISION_ID, A.PROJECT_CODE, A.YYYYMM_FROM, A.YYYYMM_TO, A.MEASURE, T.YYYYMM, T.GUBUN
        ORDER BY A.DIVISION_ID, A.PROJECT_CODE, A.YYYYMM_FROM, A.YYYYMM_TO, A.MEASURE, T.YYYYMM;

        DBMS_OUTPUT.PUT_LINE('F--' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

        -- GTT PIVOT 소스로 사용되므로 통계수집
        DBMS_STATS.SET_TABLE_PREFS('SCM_MGR', 'GT_DM68_ORD_BRESULT_BPLAN', 'GLOBAL_TEMP_TABLE_STATS', 'SESSION');
        DBMS_STATS.GATHER_TABLE_STATS(
            ownname          => 'SCM_MGR',
            tabname          => 'GT_DM68_ORD_BRESULT_BPLAN',
            estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
            method_opt       => 'FOR ALL COLUMNS SIZE 1'
        );

        V_SQL_TEXT :=
            'SELECT B.PROJECT_NAME                  --Project' || CHR(10) ||
            '     , CASE WHEN B.MEASURE = ''Business_Plan'' THEN ''QTY(Cell)'' ELSE ''Sales Amt.(KRW)'' END AS MEASURE' || CHR(10) ||
            '     , B.ORDERSTART                    --수주기간(시작)' || CHR(10) ||
            '     , B.ORDEREND                      --수주기간(종료)' || CHR(10) ||
            '     , B.ORDERAPPROVAL                 --수주(품의)' || CHR(10) ||
            '     , B.ORDERNOW                      --수주(현재)' || CHR(10) ||
            '     , B.SRESULT                       --실적' || CHR(10) ||
            '     , B.SPLAN                         --계획' || CHR(10) ||
            '     , B.ORDERNOW - B.SRESULT AS STOCK          --잔고(실적기준)' || CHR(10) ||
            '     , B.ORDERNOW - B.SRESULT - B.SPLAN AS STOCK2  --잔고(실적+계획 기준)' || CHR(10) ||
            '     , B.ATTRIBUTE1 AS KEYVALUE' || CHR(10) ||
            '     , B.ATTRIBUTE2 AS KEYVALUE2' || CHR(10) ||
            '     , B.MEASURE2' || CHR(10) ||
            '     , B.EDIT_YN' || CHR(10) ||
            '     , ' || V_PV_COL_LIST || CHR(10) ||
            'FROM' || CHR(10) ||
            '(' || CHR(10) ||
            '    SELECT A.PROJECT_CODE, A.PROJECT_CODE AS PROJECT_NAME, A.YYYYMM_FROM AS ORDERSTART, A.YYYYMM_TO AS ORDEREND' || CHR(10) ||
            '         , A.ORDER_APPROVAL AS ORDERAPPROVAL, A.ORDER_NOW AS ORDERNOW' || CHR(10) ||
            '         , A.MEASURE, A.MEASURE2, NVL(T.SRESULT, 0) AS SRESULT, NVL(T.SPLAN, 0) AS SPLAN' || CHR(10) ||
            '         , A.ATTRIBUTE1' || CHR(10) ||
            '         , A.ATTRIBUTE2' || CHR(10) ||
            '         , A.EDIT_YN' || CHR(10) ||
            '         , ' || V_PV_LIST || CHR(10) ||
            '    FROM' || CHR(10) ||
            '    (' || CHR(10) ||
            '        SELECT A.PROJECT_CODE, A.PROJECT_CODE AS PROJECT_NAME, A.YYYYMM_FROM, A.YYYYMM_TO, A.ORDER_APPROVAL, A.ORDER_NOW' || CHR(10) ||
            '             , CASE WHEN A.MEASURE = ''MEA_1'' THEN ''Business_Plan'' ELSE A.MEASURE END AS MEASURE' || CHR(10) ||
            '             , CASE WHEN A.MEASURE = ''MEA_1'' THEN ''RTF_SYS_RP'' ELSE A.MEASURE END AS MEASURE2' || CHR(10) ||
            '             , A.ATTRIBUTE1' || CHR(10) ||
            '             , A.ATTRIBUTE2' || CHR(10) ||
            '             , NVL(EDY.EDIT_YN, ''N'') AS EDIT_YN' || CHR(10) ||
            '        FROM SCM_MGR.DM_PLN_ORDER_MGT A' || CHR(10) ||
            '             LEFT OUTER JOIN SCM_MGR.SCM_ADM_USER_MNU_EDIT_AUTH_V EDY ' || CHR(10) ||
            '                  ON EDY.USER_ID = ''' || P_USER_ID || '''' || CHR(10) ||
            '                 AND EDY.MNU_ID  = ''' ||P_MENU_ID || '''' || CHR(10) ||
            '                 AND EDY.UNIT_ID = A.DIVISION_ID ' || CHR(10) ||
            '    ) A' || CHR(10) ||
            '    LEFT OUTER JOIN (' || CHR(10) ||
            '        SELECT PROJECT_CODE, MEASURE, ' || V_PV_LIST || CHR(10) ||
            '        FROM (' || CHR(10) ||
            '            SELECT PROJECT_CODE, MEASURE, YYYYMM, SUM(QTY) AS QTY' || CHR(10) ||
            '            FROM SCM_MGR.GT_DM68_ORD_BRESULT_BPLAN' || CHR(10) ||
            '            GROUP BY PROJECT_CODE, MEASURE, YYYYMM' || CHR(10) ||
            '        ) A' || CHR(10) ||
            '        PIVOT (SUM(QTY) FOR YYYYMM IN (' || V_PV_IN_LIST || '))' || CHR(10) ||
            '    ) RESULT ON A.MEASURE = RESULT.MEASURE AND A.PROJECT_CODE = RESULT.PROJECT_CODE' || CHR(10) ||
            '    LEFT OUTER JOIN (' || CHR(10) ||
            '        SELECT PROJECT_CODE, MEASURE, SUM(SRESULT) AS SRESULT, SUM(SPLAN) AS SPLAN' || CHR(10) ||
            '        FROM SCM_MGR.GT_DM68_ORD_BRESULT_BPLAN' || CHR(10) ||
            '        GROUP BY PROJECT_CODE, MEASURE' || CHR(10) ||
            '    ) T ON A.MEASURE = T.MEASURE AND A.PROJECT_CODE = T.PROJECT_CODE' || CHR(10) ||
            ') B' || CHR(10) ||
            'ORDER BY UPPER(B.PROJECT_NAME), B.PROJECT_NAME, NVL(ORDERSTART, ''999999''), B.MEASURE';  --[GAP392 2026-10-15] AS-IS CI collation order

    END IF;

    DBMS_OUTPUT.ENABLE(1000000);
    DBMS_OUTPUT.PUT_LINE('======================================');
    DBMS_OUTPUT.PUT_LINE(V_SQL_TEXT);

    -- Dynamic SQL 결과를 O_RC1으로 반환
    OPEN O_RC1 FOR V_SQL_TEXT;

    -- Dynamic SQL 텍스트를 O_RC2로 반환 (MSSQL의 SELECT CONVERT(TEXT,...) FOR XML PATH 대체)
    OPEN O_RC2 FOR
        SELECT V_SQL_TEXT AS SQL_TEXT FROM DUAL;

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
            'P_DIVISION_ID' VALUE P_DIVISION_ID,
            'P_VERSION_NO'  VALUE P_VERSION_NO,
            'P_FROMDT'      VALUE P_FROMDT,
            'P_TODT'        VALUE P_TODT,
            'P_USER_ID'     VALUE P_USER_ID,
            'P_MENU_ID'     VALUE P_MENU_ID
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
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0068_GET_ORDERLIST;