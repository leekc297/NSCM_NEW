PROCEDURE P_DMF0042_SAVE_DM_PLN_BP_FCST_PRICE_CONV_CORE
  (

      -- Add the parameters for the stored procedure here
      s_flag                   VARCHAR2
    , s_division_id            VARCHAR2

    , O_RC1  OUT  SYS_REFCURSOR
    , O_RC2  OUT  SYS_REFCURSOR
  )
/*
 * Program ID   : DMF0042_SAVE_DM_PLN_BP_FCST_PRICE_CONV
 * Description  : Business Plan PRICE 계산 Procedure
 *                1. Procedure에서 저장시 : s_flag = 'CALL'
           (1) DMF0042_SAVE_DM_PLN_BP_FCST 프로시져에서 호출시 TEMP TABLE로 대상을 전달받음
                     (2) DM_PLN_BP_FCST 테이블에 생성할 FUTURE PRICE 금액을 생성하여 TEMP TABLE로 RETURN해줌
                  2. ui에서 Set Price 버튼을 클릭하여 전체 재계산 요청시 : s_flag <> 'CALL'
           (1) Division만 전달받아 전체 Item에 대하여 재계산수행함
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 20190429 KHSONG Initial Release PJ20189106 전지본부 GSCM(DM) 고도화 프로젝트
 * 20190830 JSYOUN 81, 82 사업부에 따른 변경
 * 2020/04/09 P.C.I    PJ20200138 전지 공급 대응력 향상을 위한 RTF 적확도 개선 - Incoterms 삭제, item_use, unit_energy 추가
 * 2020/06/12 hwi1993  temp3 에 넣을 때 Price <> 0 조건 제거 ( 오류내역 : Loc 를 0으로 변경시, USD, KRW Price 가 변경안됨 )
 * 2020/08/25 hwi1993 [C20200820-000170] Business Plan. Set Price 버튼 클릭시 Amnt 메저들 업데이트( 현재는 Price 메저만 업데이트함 )
 * 2020/08/27 hwi1993 [C20200820-000170] Business Plan. 운영에서 실행시간이 너무 오래 걸려서 속도개선함.
 2020/09/09     P.C.I   [C20200909-000203] LOG 표준화 적용
 * 2021/07/23 hwi1993 incoterms 추가 등 ( 중장기계획 과제 관련 )
 * 2021/08/06 hwi1993 MKT FCST 메저 추가
 * 2022/06/21 rosia27 [C20220609-000168]GSCM Business Plan 신규 키컬럼 추가 및 체크박스 옵션 추가 요청의 건
 * 2026/03/15   김준규 [PJ20264226] NextSCM Pilot 설계 및 개발
 */
AS

/*
 * ========================================
 * [변환검증] 2026-03-13 18:40:46
 * 파일: DMF0042_SAVE_DM_PLN_BP_FCST_PRICE_CONV.sql
 * ----------------------------------------
 * ⚠ BEGIN: BEGIN:4  END:5  차이:-1
 * ----------------------------------------
 * IF 위치:     L106, L167, L230, L325, L336, L347, L360, L379, L402, L421, L560
 * END IF 위치: L233, L334, L345, L355, L398, L400, L439, L440, L526, L564, L576
 * BEGIN 위치:  L76, L93, L128, L188
 * END;  위치:  L141, L205, L504, L524, L578
 * 힌트: END가 1개 더 많음 → 고아 END; 확인 필요
 * LOOP 위치:     L312
 * END LOOP 위치: L468
 * ----------------------------------------
 * 수정 완료 후 이 주석 블록을 삭제하세요.
 * ========================================
 */


    v_max_loop_cnt INTEGER := 0;
    v_mst_loop_cnt INTEGER := 0;
    v_DIVISION_ID VARCHAR2(4000 CHAR);
    v_PROJECT_CODE VARCHAR2(4000 CHAR);
    v_PROJECT_NAME VARCHAR2(4000 CHAR);
    v_SCM_SITE_ID VARCHAR2(4000 CHAR);
    v_PLANT_SITE_ID VARCHAR2(4000 CHAR);
    v_ITEM_ID VARCHAR2(4000 CHAR);
    v_YYYYMM VARCHAR2(4000 CHAR);
    v_CURRENCY VARCHAR2(4000 CHAR);
    v_MEASURE VARCHAR2(4000 CHAR);
    v_DOM_EXP VARCHAR2(4000 CHAR);
    v_FCST_TYPE VARCHAR2(4000 CHAR);
    v_INCOTERMS VARCHAR2(4000 CHAR);
    v_ITEM_USE VARCHAR2(4000 CHAR);
    v_UNIT_ENERGY NUMBER(30,10);
    v_CELL_PROD_SITE VARCHAR2(4000 CHAR);
    v_PRICE NUMBER(30,10);
    v_CREATED_BY VARCHAR2(4000 CHAR);
    v_CREATION_DATE DATE;
    v_LAST_UPDATED_BY VARCHAR2(4000 CHAR);
    v_LAST_UPDATE_DATE DATE;
    v_ROW_COUNT VARCHAR2(4000 CHAR);
    v_DEPT_ID VARCHAR2(4000 CHAR);
    v_END_CUSTOMER VARCHAR2(4000 CHAR);
    v_BIZ_TYPE VARCHAR2(4000 CHAR);
    n1_MEASURE VARCHAR2(4000 CHAR);
    n2_MEASURE VARCHAR2(4000 CHAR);
    n1_PRICE NUMBER(30,10);
    n2_PRICE NUMBER(30,10);
    v_program_name VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
    v_log_type VARCHAR2(30 CHAR);
    n_log_count INTEGER := 0;
    v_log_message VARCHAR2(1000 CHAR);
    v_description VARCHAR2(500 CHAR);
    d_event_date DATE;
    v_cnt_1  INTEGER := 0;
    v_in_para_data VARCHAR2(4000);
    V_BP_QTY NUMBER(30,10);
    v_exchange_price NUMBER(30,10);
    V_SQL_CODE    VARCHAR2(100) := NULL;
    V_SQL_ERRMSG  VARCHAR2(4000 CHAR) := NULL;

        /* 원본 : CURSOR FUTURE_PRICE_CUR IS SELECT ... FROM TEMP2_4 WHERE MEASURE='LOC' ORDER BY ROW_COUNT */
        /* 행마다 수량 조회 + 환율 조회 + 최대 4건 INSERT 를 반복했다(40 은 단가가 165,697 행) */
BEGIN
    --[E20260806-DS2] GT/GTT 사용 SP 표준 — 클라우드 optimizer_dynamic_sampling=0 방어 (2026-08-06 사용자 지시)
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';

DBMS_OUTPUT.PUT_LINE('EXEC_001                                       =>  '  ||  TO_CHAR(SYSDATE));

  -- PJ20200138 item_use, unit_energy 추가
    /* 원본 : 5인자 본문에만 있던 문장이라, 4인자를 정본으로 삼으면서 함께 빠졌다 */
    v_in_para_data := JSON_OBJECT('s_flag' VALUE NVL(s_flag, '(빈값)')
                                 ,'s_division_id' VALUE NVL(s_division_id, '(빈값)'));
    v_log_type := 'START';
    v_log_message := '########## Start of procedure ##########';
    --v_description := 'DIVISION_ID : ' || p_division_id;
    d_event_date := SYSTIMESTAMP;
    PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date,
        p_in_para_data => v_in_para_data
      );
    v_log_message := NULL;  /*-- <- 변수 재사용을 위하여 초기화해야함 --*/
    -- 시작 LOG  (END)
    -- 트랜잭션 (START)
    --
  -- -----------------------------------------------------------------------------------------
    -- BEGIN TRY (Oracle: EXCEPTION 블록으로 대체)
  -- -----------------------------------------------------------------------------------------
    BEGIN

      -- Temp Table0 존재여부 확인하여 삭제
      DELETE FROM GT_SDPBP_FUTURE_PRICE_TEMP0_4;

      -- Temp Table2 존재여부 확인하여 삭제
      DELETE FROM GT_SDPBP_FUTURE_PRICE_TEMP2_4;

        DELETE FROM GT_SDPB_FUTURE_PRICE_TEMP_QTY;

        /* 원본 : 이 DELETE 문이 없었다(TEMP0_4 와 TEMP2_4, TEMP_QTY, TEMP3_2 만 비웠다) */
        DELETE FROM GT_SDPBP_FUTURE_PRICE_TEMP1_2;


      -- -------------------------------------------------------------------------------------------------------------------------------------------------------
      -- PROCEDURE 에서 GT_SDPB_BP_FCST 테이블로 CALL받은경우
      -- -------------------------------------------------------------------------------------------------------------------------------------------------------
      IF s_flag = 'CALL' THEN
          --임시확인
          --SELECT 'GT_SDPB_BP_FCST'
          --SELECT * FROM GT_SDPB_BP_FCST
          insert into GT_SDPBP_FUTURE_PRICE_TEMP0_4
          SELECT DIVISION_ID,PROJECT_CODE,PROJECT_NAME,SCM_SITE_ID,ITEM_ID,'' AS DOM_EXP,FCST_TYPE,INCOTERMS-- PJ20200138 Incoterms 삭제
              ,ITEM_USE, UNIT_ENERGY -- PJ20200138 item_use, unit_energy 추가
              , CELL_PROD_SITE
                ,MEASURE,PLANT_SITE_ID,YYYYMM,CURRENCY,MAX(QTY) QTY
                          ,DEPT_ID,END_CUSTOMER,BIZ_TYPE-- 20190830 추가
                          ,COUNT(*) G_COUNT
        /* 원본 : FROM GT_SDPB_BP_FCST WHERE 1=1 (채우는 곳이 없는 빈 테이블이었다) */
           FROM GT_SDPB2_BP_FCST_4  WHERE 1=1
              --AND DIVISION_ID = p_division_id
              --AND YYYYMM >= TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') + (-7), 'YYYYMMDD') -- 당주 월요일이후 데이터만 대상으로함
              AND MEASURE NOT IN ('Business_Plan', 'MKT_FCST')
              /* 원본 : ORDER BY DIVISION_ID,PROJECT_CODE,PROJECT_NAME,SCM_SITE_ID,ITEM_ID,FCST_TYPE,INCOTERMS, */
              /* ITEM_USE, UNIT_ENERGY, CELL_PROD_SITE, MEASURE,PLANT_SITE_ID,YYYYMM,CURRENCY, */
              /* DEPT_ID,END_CUSTOMER,BIZ_TYPE */
              GROUP BY DIVISION_ID,PROJECT_CODE,PROJECT_NAME,SCM_SITE_ID,ITEM_ID,FCST_TYPE,INCOTERMS,ITEM_USE, UNIT_ENERGY, CELL_PROD_SITE, MEASURE,PLANT_SITE_ID,YYYYMM,CURRENCY,DEPT_ID,END_CUSTOMER,BIZ_TYPE;

      END IF;

      IF NVL(s_flag, 'X') <> 'CALL' THEN
      /* 원본 : IF s_flag <> 'CALL' THEN */
      -- -------------------------------------------------------------------------------------------------------------------------------------------------------
      -- 전체대상인경우
      -- -------------------------------------------------------------------------------------------------------------------------------------------------------
        insert into GT_SDPBP_FUTURE_PRICE_TEMP0_4
        SELECT DIVISION_ID,PROJECT_CODE,PROJECT_NAME,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE,INCOTERMS-- PJ20200138 Incoterms 삭제
            ,ITEM_USE, UNIT_ENERGY -- PJ20200138 item_use, unit_energy 추가
            , CELL_PROD_SITE
              ,MEASURE,PLANT_SITE_ID,YYYYMM,CURRENCY,MAX(QTY) QTY
                      ,DEPT_ID,END_CUSTOMER,BIZ_TYPE-- 20190830 추가
                      ,COUNT(*) G_COUNT
         FROM DM_PLN_BP_FCST  WHERE 1=1
            AND DIVISION_ID = s_division_id
            /* 원본 : measure 조건이 없어 사업부의 모든 행을 담았다 */
            /* 읽는 곳이 위 셋뿐이라 나머지는 담기기만 하고 쓰이지 않는다(사업부 무관) */
            /* 담는 행 / 제외되는 행 40 : 331,394 / 828,485 */
            /* 81 : 5,751 / 9,998 (CAR_QTY 1,134 포함) */
            /* 82 : 0 / 368 (SalesAmt_KRW 뿐이라 대상이 없다) */
            /* 81 의 CAR_QTY 는 저장 프로시저가 만드는 값이라 여기서 손대지 않는다 */
            AND MEASURE IN ('LOC', 'Business_Plan', 'MKT_FCST')
            --AND YYYYMM >= TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') + (-7), 'YYYYMMDD') -- 당주 월요일이후 데이터만 대상으로함
          GROUP BY DIVISION_ID,PROJECT_CODE,PROJECT_NAME,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE,INCOTERMS,ITEM_USE, UNIT_ENERGY,CELL_PROD_SITE,MEASURE,PLANT_SITE_ID,YYYYMM,CURRENCY,DEPT_ID,END_CUSTOMER,BIZ_TYPE;
      END IF;

      -- Temp Table1 존재여부 확인하여 삭제
      -- 임시확인
      --SELECT 'GT_SDPBP_FUTURE_PRICE_TEMP0_4'
      --SELECT * FROM GT_SDPBP_FUTURE_PRICE_TEMP0_4
      -- Temp Table1 에 작업대상을 저장
      /* TODO:GTT:GT_SDPBP_FUTURE_PRICE_TEMP1_2- 에서 GT_SDPBP_FUTURE_PRICE_TEMP1_2 */
      INSERT INTO GT_SDPBP_FUTURE_PRICE_TEMP1_2
      SELECT DIVISION_ID,PROJECT_CODE,PROJECT_NAME,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE,INCOTERMS-- PJ20200138 Incoterms 삭제
          ,ITEM_USE, UNIT_ENERGY -- PJ20200138 item_use, unit_energy 추가
          , CELL_PROD_SITE
            ,MEASURE,PLANT_SITE_ID,YYYYMM,CURRENCY,MAX(QTY) QTY
                  ,DEPT_ID,END_CUSTOMER,BIZ_TYPE-- 20190830 추가
                  , G_COUNT
       FROM GT_SDPBP_FUTURE_PRICE_TEMP0_4  WHERE 1=1
            --AND G_COUNT < 3     -- 3개 정상 셋트가 아닌경우만 대상으로함 -> 20180720 KHSONG 주석처리 전체를 다시 계산함
            /* 원본 : ORDER BY DIVISION_ID,PROJECT_CODE,PROJECT_NAME,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE, */
            /* INCOTERMS,ITEM_USE, UNIT_ENERGY,CELL_PROD_SITE,MEASURE,PLANT_SITE_ID,YYYYMM, */
            /* CURRENCY,G_COUNT,DEPT_ID,END_CUSTOMER,BIZ_TYPE */
            GROUP BY DIVISION_ID,PROJECT_CODE,PROJECT_NAME,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE,INCOTERMS,ITEM_USE, UNIT_ENERGY,CELL_PROD_SITE,MEASURE,PLANT_SITE_ID,YYYYMM,CURRENCY,G_COUNT,DEPT_ID,END_CUSTOMER,BIZ_TYPE;

      -- 임시확인
      --SELECT 'GT_SDPBP_FUTURE_PRICE_TEMP1_2'
      --SELECT * FROM GT_SDPBP_FUTURE_PRICE_TEMP1_2
      -- -------------------------------------------------------------------------------------------------------------------------------------------------------
      -- PROCEDURE 에서 GT_SDPB_BP_FCST 테이블로 CALL받은경우
      -- -------------------------------------------------------------------------------------------------------------------------------------------------------
      -- 대상데이터 INSERT INTO insert into GT_SDPBP_FUTURE_PRICE_TEMP2_4
      /* 원본 : ,G_COUNT,row_number() OVER (ORDER BY B.DIVISION_ID) ROW_COUNT */
      /* FROM GT_SDPBP_FUTURE_PRICE_TEMP1_2 B */
      /* ORDER BY G_COUNT */
      /* ROW_COUNT 는 커서 시절 값이라 지금은 읽는 곳이 없다 */
      INSERT INTO GT_SDPBP_FUTURE_PRICE_TEMP2_4
      SELECT B.DIVISION_ID,B.PROJECT_CODE,B.PROJECT_NAME,B.SCM_SITE_ID,B.ITEM_ID,B.DOM_EXP,B.FCST_TYPE,B.INCOTERMS-- PJ20200138 Incoterms 삭제
            ,B.ITEM_USE, B.UNIT_ENERGY -- PJ20200138 item_use, unit_energy 추가
          , B.CELL_PROD_SITE
            ,B.MEASURE,B.PLANT_SITE_ID,B.YYYYMM,B.CURRENCY,B.QTY
                  ,B.DEPT_ID,B.END_CUSTOMER,B.BIZ_TYPE-- 20190830 추가
                  ,G_COUNT,row_number() OVER (ORDER BY NULL) ROW_COUNT
       FROM GT_SDPBP_FUTURE_PRICE_TEMP1_2 B;

      -- Business Plan 메저만 별도 저장
      insert into GT_SDPB_FUTURE_PRICE_TEMP_QTY
      SELECT *
      FROM GT_SDPBP_FUTURE_PRICE_TEMP2_4
      WHERE MEASURE IN ( 'Business_Plan', 'MKT_FCST');

      -- 임시확인
      --SELECT 'GT_SDPBP_FUTURE_PRICE_TEMP2_4'
      --SELECT * FROM GT_SDPBP_FUTURE_PRICE_TEMP2_4
      -- Temp Table3 존재여부 확인하여 삭제
     /* SELECT * INTO GT_SDPBP_FUTURE_PRICE_TEMP3_2
        FROM DM_PLN_BP_FCST  ; -- TEMP 테이블 컬럼생성*/

      DELETE FROM GT_SDPBP_FUTURE_PRICE_TEMP3_2;

      -- 임시확인
      --SELECT 'GT_SDPBP_FUTURE_PRICE_TEMP2_4'
      --DROP TABLE TEMP_SKH_0605_FUTURE_PRICE_TEMP2
      --SELECT * INTO TEMP_SKH_0605_FUTURE_PRICE_TEMP2
      --FROM GT_SDPBP_FUTURE_PRICE_TEMP2_4
--SELECT * FROM GT_SDPBP_FUTURE_PRICE_TEMP2_4
--SELECT * FROM GT_SDPB_FUTURE_PRICE_TEMP_QTY
      -- 변수선언
      --    V_ROW_COUNT VARCHAR2(2 CHAR);
    -- V_BP_QTY NUMBER(30,10) -- [C20200820-000170]

      -- 데이터 확인하여 INSERT
        -- 커서 확인후 초기화
      --SELECT COUNT(1)
      --INTO v_cnt_1
      --FROM SYS.SYSCURSORS WHERE CURSOR_NAME = 'future_price_cur';
      --IF v_cnt_1 > 0 THEN
      --  close future_price_cur
      --  deallocate future_price_cur
      --END IF;

      -- TODO: CURSOR-->BULK COLLECT 변환 필요
    -- future_price_cur CURSOR fast_forward for
      --OPEN O_RC1 FOR

            /* 원본 : 커서로 LOC 행을 하나씩 읽어 행마다 수량과 환율을 조회하고 최대 4건씩 INSERT 했다 */
            INSERT /*+ NO_PARALLEL */
            INTO GT_SDPBP_FUTURE_PRICE_TEMP3_2
                (DIVISION_ID
                , PROJECT_CODE
                , PROJECT_NAME
                , SCM_SITE_ID
                , PLANT_SITE_ID
                , ITEM_ID
                , YYYYMM
                , CURRENCY
                , MEASURE
                , DOM_EXP
                , FCST_TYPE
                , INCOTERMS
                , ITEM_USE
                , UNIT_ENERGY
                , CELL_PROD_SITE
                , QTY
                , CREATED_BY
                , CREATION_DATE
                , LAST_UPDATED_BY
                , LAST_UPDATE_DATE
                , ATTRIBUTE1
                , ATTRIBUTE2
                , ATTRIBUTE3
                , ATTRIBUTE4
                , ATTRIBUTE5
                , ATTRIBUTE6
                , ATTRIBUTE7
                , ATTRIBUTE8
                , ATTRIBUTE9
                , ATTRIBUTE10
                , DEPT_ID
                , END_CUSTOMER
                , BIZ_TYPE)
            /* 원본 자동변환본 : NVL((SELECT C.QTY FROM TEMP_QTY C WHERE 열쇠 열여섯 칸 AND C.MEASURE='Business_Plan' */
            /* AND ROWNUM=1), 0) 짝이 없어도 0 으로 살아남았다 */
            /* AS-IS 원본 : #FUTURE_PRICE_TEMP2 A JOIN #FUTURE_PRICE_TEMP_QTY B ON 열쇠 열다섯 칸 (내부 조인) */
            /* 측정 : 81 단가 3,364 행 중 1,346 행이 수량 짝 없음 그래서 없던 행 5,362 건이 생겼다 */
            SELECT IA.DIVISION_ID
                 , IA.PROJECT_CODE
                 , IA.PROJECT_NAME
                 , IA.SCM_SITE_ID
                 , IA.PLANT_SITE_ID
                 , IA.ITEM_ID
                 , IA.YYYYMM
                 , IA.CURRENCY
                 , CASE XA.N WHEN 1 THEN IA.N1_MEASURE
                             WHEN 2 THEN 'SalesAmt_' || IA.N1_MEASURE
                             WHEN 3 THEN IA.N2_MEASURE
                             ELSE        'SalesAmt_' || IA.N2_MEASURE
                   END AS MEASURE
                 , IA.DOM_EXP
                 , IA.FCST_TYPE
                 , IA.INCOTERMS
                 , IA.ITEM_USE
                 , IA.UNIT_ENERGY_N
                 , IA.CELL_PROD_SITE
                 , CASE XA.N WHEN 1 THEN ROUND(IA.N1_PRICE, 3)
                             WHEN 2 THEN ROUND(IA.N1_PRICE * IA.BP_QTY, 3)
                             WHEN 3 THEN ROUND(IA.N2_PRICE, 3)
                             ELSE        ROUND(IA.N2_PRICE * IA.BP_QTY, 3)
                   END AS QTY                          /* 소수점 3자리 반올림 */
                 , 'SYSTEM'
                 , SYSTIMESTAMP
                 , 'SYSTEM'
                 , SYSTIMESTAMP
                 , NULL
                 , NULL
                 , NULL
                 , NULL
                 , NULL
                 , NULL
                 , NULL
                 , NULL
                 , NULL
                 , NULL
                 , IA.DEPT_ID
                 , IA.END_CUSTOMER
                 , IA.BIZ_TYPE
              FROM (SELECT SA.DIVISION_ID
                         , SA.PROJECT_CODE
                         , SA.PROJECT_NAME
                         , SA.SCM_SITE_ID
                         , SA.PLANT_SITE_ID
                         , SA.ITEM_ID
                         , SA.YYYYMM
                         , SA.CURRENCY
                         , SA.DOM_EXP
                         , SA.FCST_TYPE
                         , SA.INCOTERMS
                         , SA.ITEM_USE
                         , SA.UNIT_ENERGY
                         , SA.CELL_PROD_SITE
                         , SA.DEPT_ID
                         , SA.END_CUSTOMER
                         , SA.BIZ_TYPE
                         , SA.PRICE
                         , SA.BP_QTY
                         , SA.UNIT_ENERGY_N
                         , CASE WHEN SA.CURRENCY = 'USD' THEN 'USD'
                                ELSE 'KRW'
                           END AS N1_MEASURE
                         , CASE WHEN SA.CURRENCY IN ('KRW', 'USD') THEN SA.PRICE
                                ELSE SA.PRICE * SA.RATE_LOC
                           END AS N1_PRICE
                         , CASE WHEN SA.CURRENCY = 'USD' THEN 'KRW'
                                ELSE 'USD'
                           END AS N2_MEASURE
                         , CASE WHEN SA.CURRENCY = 'KRW' THEN NVL(SA.PRICE / SA.RATE_USD, 0)
                                WHEN SA.CURRENCY = 'USD' THEN NVL(SA.PRICE * SA.RATE_USD, 0)
                                ELSE NVL((SA.PRICE * SA.RATE_LOC) / SA.RATE_USD, 0)
                           END AS N2_PRICE
                      FROM (SELECT A.DIVISION_ID
                                 , A.PROJECT_CODE
                                 , A.PROJECT_NAME
                                 , A.SCM_SITE_ID
                                 , A.PLANT_SITE_ID
                                 , A.ITEM_ID
                                 , A.YYYYMM
                                 , A.CURRENCY
                                 , A.DOM_EXP
                                 , A.FCST_TYPE
                                 , A.INCOTERMS
                                 , A.ITEM_USE
                                 , A.UNIT_ENERGY
                                 , A.CELL_PROD_SITE
                                 , A.DEPT_ID
                                 , A.END_CUSTOMER
                                 , A.BIZ_TYPE
                                 , TO_NUMBER(A.QTY) AS PRICE          /* 담는 곳이 NUMBER 라 명시 변환 */
                                 , NVL(TO_NUMBER(B.QTY), 0) AS BP_QTY
                                 , TO_NUMBER(A.UNIT_ENERGY) AS UNIT_ENERGY_N
                                 , NVL(C.EXCHANGE_PRICE, 1) AS RATE_USD
                                 , NVL(D.EXCHANGE_PRICE, 1) AS RATE_LOC
                              FROM GT_SDPBP_FUTURE_PRICE_TEMP2_4 A
                                 , GT_SDPB_FUTURE_PRICE_TEMP_QTY B
                                 , DM_BP_EXCHANGE_RATE C
                                 , DM_BP_EXCHANGE_RATE D
                             WHERE B.DIVISION_ID = A.DIVISION_ID
                               AND B.PROJECT_CODE = A.PROJECT_CODE
                               AND B.SCM_SITE_ID = A.SCM_SITE_ID
                               AND B.PLANT_SITE_ID = A.PLANT_SITE_ID
                               AND B.ITEM_ID = A.ITEM_ID
                               AND B.YYYYMM = A.YYYYMM
                               AND B.CURRENCY = A.CURRENCY
                               AND B.FCST_TYPE = A.FCST_TYPE
                               AND B.INCOTERMS = A.INCOTERMS
                               AND B.ITEM_USE = A.ITEM_USE
                               AND B.UNIT_ENERGY = A.UNIT_ENERGY
                               AND B.CELL_PROD_SITE = A.CELL_PROD_SITE
                               AND B.DEPT_ID = A.DEPT_ID
                               AND B.END_CUSTOMER = A.END_CUSTOMER
                               AND B.BIZ_TYPE = A.BIZ_TYPE
                               AND C.DIVISION_ID(+) = A.DIVISION_ID
                               AND C.YYYYMMDD(+) = SUBSTR(A.YYYYMM, 1, 6) || '01'
                               AND C.UNIT_CURRENCY(+) = 'USD'
                               AND D.DIVISION_ID(+) = A.DIVISION_ID
                               AND D.YYYYMMDD(+) = SUBSTR(A.YYYYMM, 1, 6) || '01'
                               AND D.UNIT_CURRENCY(+) = A.CURRENCY
                               AND A.MEASURE = 'LOC'
                               AND A.CURRENCY IS NOT NULL) SA) IA
                 , (SELECT 1 AS N FROM DUAL
                    UNION ALL
                    SELECT 2 AS N FROM DUAL
                    UNION ALL
                    SELECT 3 AS N FROM DUAL
                    UNION ALL
                    SELECT 4 AS N FROM DUAL) XA
             WHERE XA.N IN (1, 3)                      /* 단가 행은 항상 만든다 */
                OR NVL(S_FLAG, 'X') <> 'CALL';         /* 금액 행은 Set Price 일 때만 */
      -- deallocate  future_price_cur
--select 'GT_SDPBP_FUTURE_PRICE_TEMP3_2', * from GT_SDPBP_FUTURE_PRICE_TEMP3_2
      --임시확인
      --SELECT 'GT_SDPBP_FUTURE_PRICE_TEMP3_2'
      --SELECT * FROM GT_SDPBP_FUTURE_PRICE_TEMP3_2

      /* 원본 : DELETE FROM DM_PLN_BP_FCST WHERE EXISTS (SELECT 1 FROM TEMP3_2 B WHERE 열쇠 열여섯 칸 AND DOM_EXP 비교) */
      /* INSERT INTO DM_PLN_BP_FCST (...) SELECT ... FROM TEMP3_2 */
      /* DOM_EXP 는 열쇠가 아닌데 지울 조건에 있어 못 지운 행과 새로 넣는 행이 부딪혔다 */
      /* 2026-08-27 : 그렇게 40 사업부 662,788 행이 사라졌다 */
      MERGE INTO DM_PLN_BP_FCST A
      USING GT_SDPBP_FUTURE_PRICE_TEMP3_2 B
         ON (    A.DIVISION_ID    = B.DIVISION_ID
             AND A.PROJECT_CODE   = B.PROJECT_CODE
             AND A.SCM_SITE_ID    = B.SCM_SITE_ID
             AND A.ITEM_ID        = B.ITEM_ID
             AND A.FCST_TYPE      = B.FCST_TYPE
             AND A.MEASURE        = B.MEASURE
             AND A.PLANT_SITE_ID  = B.PLANT_SITE_ID
             AND A.DEPT_ID        = B.DEPT_ID
             AND A.END_CUSTOMER   = B.END_CUSTOMER
             AND A.BIZ_TYPE       = B.BIZ_TYPE
             AND A.YYYYMM         = B.YYYYMM
             AND A.CURRENCY       = B.CURRENCY
             AND A.ITEM_USE       = B.ITEM_USE
             AND A.UNIT_ENERGY    = B.UNIT_ENERGY
             AND A.INCOTERMS      = B.INCOTERMS
             AND A.CELL_PROD_SITE = B.CELL_PROD_SITE)
      WHEN MATCHED THEN
          UPDATE
             SET A.PROJECT_NAME = B.PROJECT_NAME
               , A.DOM_EXP = B.DOM_EXP
               , A.QTY = B.QTY
               , A.CREATED_BY = B.CREATED_BY
               , A.CREATION_DATE = B.CREATION_DATE
               , A.LAST_UPDATED_BY = B.LAST_UPDATED_BY
               , A.LAST_UPDATE_DATE = B.LAST_UPDATE_DATE
               , A.ATTRIBUTE1 = B.ATTRIBUTE1
               , A.ATTRIBUTE2 = B.ATTRIBUTE2
               , A.ATTRIBUTE3 = B.ATTRIBUTE3
               , A.ATTRIBUTE4 = B.ATTRIBUTE4
               , A.ATTRIBUTE5 = B.ATTRIBUTE5
               , A.ATTRIBUTE6 = B.ATTRIBUTE6
               , A.ATTRIBUTE7 = B.ATTRIBUTE7
               , A.ATTRIBUTE8 = B.ATTRIBUTE8
               , A.ATTRIBUTE9 = B.ATTRIBUTE9
               , A.ATTRIBUTE10 = B.ATTRIBUTE10
           WHERE NVL(A.QTY, -99999999999) <> NVL(B.QTY, -99999999999)  /* 값이 달라진 행만 */
      WHEN NOT MATCHED THEN
          INSERT
             ( A.DIVISION_ID
             , A.PROJECT_CODE
             , A.PROJECT_NAME
             , A.SCM_SITE_ID
             , A.PLANT_SITE_ID
             , A.ITEM_ID
             , A.YYYYMM
             , A.CURRENCY
             , A.MEASURE
             , A.DOM_EXP
             , A.FCST_TYPE
             , A.INCOTERMS
             , A.ITEM_USE
             , A.UNIT_ENERGY
             , A.CELL_PROD_SITE
             , A.QTY
             , A.CREATED_BY
             , A.CREATION_DATE
             , A.LAST_UPDATED_BY
             , A.LAST_UPDATE_DATE
             , A.ATTRIBUTE1
             , A.ATTRIBUTE2
             , A.ATTRIBUTE3
             , A.ATTRIBUTE4
             , A.ATTRIBUTE5
             , A.ATTRIBUTE6
             , A.ATTRIBUTE7
             , A.ATTRIBUTE8
             , A.ATTRIBUTE9
             , A.ATTRIBUTE10
             , A.DEPT_ID
             , A.END_CUSTOMER
             , A.BIZ_TYPE )
          VALUES
             ( B.DIVISION_ID
             , B.PROJECT_CODE
             , B.PROJECT_NAME
             , B.SCM_SITE_ID
             , B.PLANT_SITE_ID
             , B.ITEM_ID
             , B.YYYYMM
             , B.CURRENCY
             , B.MEASURE
             , B.DOM_EXP
             , B.FCST_TYPE
             , B.INCOTERMS
             , B.ITEM_USE
             , B.UNIT_ENERGY
             , B.CELL_PROD_SITE
             , B.QTY
             , B.CREATED_BY
             , B.CREATION_DATE
             , B.LAST_UPDATED_BY
             , B.LAST_UPDATE_DATE
             , B.ATTRIBUTE1
             , B.ATTRIBUTE2
             , B.ATTRIBUTE3
             , B.ATTRIBUTE4
             , B.ATTRIBUTE5
             , B.ATTRIBUTE6
             , B.ATTRIBUTE7
             , B.ATTRIBUTE8
             , B.ATTRIBUTE9
             , B.ATTRIBUTE10
             , B.DEPT_ID
             , B.END_CUSTOMER
             , B.BIZ_TYPE );

        /*---------------------------------------------------------------*/
     -- IF 0 > 0
    -- 트랜잭션 (COMMIT)
        --COMMIT;
  -- -----------------------------------------------------------------------------------------
    -- END TRY
  -- -----------------------------------------------------------------------------------------
  -- -----------------------------------------------------------
    EXCEPTION
        WHEN OTHERS THEN
  -- -----------------------------------------------------------
    --[C20200909-000203] LOG 표준화 적용
    -- 트랜잭션 (END)
    --    SELECT 'ERROR';
      -- ERROR LOG VALUE SAVE
      v_log_type := 'ERROR';
      v_log_message := SUBSTR(SQLERRM, 1, 1000);
      v_description := 'ERROR_LINE : '  ||  TO_CHAR(NULL);
      d_event_date := SYSTIMESTAMP;
    --[C20200909-000203] LOG 표준화 적용
    PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date,
        p_in_para_data  => v_in_para_data,
        p_sql_err_code  => SQLCODE,
        p_sql_err_msg   => SQLERRM,
        p_sql_backtrace => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE
      );

    V_SQL_CODE    := SQLCODE;
    V_SQL_ERRMSG  := SQLERRM;

    OPEN O_RC2 FOR
    SELECT '['  ||  TO_CHAR(V_SQL_CODE)  ||  ']'  ||  v_log_message FROM DUAL;  /*-- 에러메시지 DISPLAY --*/

  END;
  -- -----------------------------------------------------------
    -- END CATCH
  -- -----------------------------------------------------------
  -- 수행결과 성공여부 DISPLAY
    IF NVL(s_flag, 'X') <> 'CALL' AND v_log_message IS NULL THEN
    /* 원본 : IF s_flag <> 'CALL' AND v_log_message IS NULL THEN */
        --SELECT 'success'
        OPEN O_RC1 FOR
        SELECT 'SUCCESS' AS CODE, 'Sales Price Recalculation is Complete' AS MSG FROM DUAL;
      END IF;

      -- Temp Table0 존재여부 확인하여 삭제
      -- 종료 LOG
    v_log_type := 'END';
    v_log_message := '########## END of procedure ##########';
    BEGIN
        SELECT COUNT(*)
        INTO   v_cnt_1
        FROM   GT_SDPBP_FUTURE_PRICE_TEMP3_2;
    EXCEPTION
        WHEN OTHERS THEN
            v_cnt_1 := 0;
    END;
    v_description := 'target_count= ' || TO_CHAR(v_cnt_1);
    n_log_count   := v_cnt_1;
    d_event_date  := SYSTIMESTAMP;
    PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date,
        p_in_para_data => v_in_para_data
      );


END P_DMF0042_SAVE_DM_PLN_BP_FCST_PRICE_CONV_CORE;