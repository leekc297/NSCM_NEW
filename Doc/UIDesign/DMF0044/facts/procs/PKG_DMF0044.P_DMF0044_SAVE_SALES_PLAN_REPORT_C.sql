PROCEDURE P_DMF0044_SAVE_SALES_PLAN_REPORT_C
(
    P_ACTIVE_FLAG           IN  CLOB,
    P_DIVISION_ID           IN  CLOB,
    P_VERSION_NO            IN  CLOB,
    P_CUTOFF_TYPE           IN  CLOB,
    P_CUTOFF_YYYYMMDD       IN  CLOB,
    P_DEPARTMENT_ID         IN  CLOB,
    P_DEPARTMENT_NAME       IN  CLOB,
    P_DEPT_ID               IN  CLOB,
    P_DEPT_NAME             IN  CLOB,
    P_END_CUST_REPORT       IN  CLOB,
    P_CUST_REPORT           IN  CLOB,
    P_PRODUCT_GROUP         IN  CLOB,
    P_ITEM_ID               IN  CLOB,
    P_MEASURE               IN  CLOB,
    P_YYYYMMDD              IN  CLOB,
    P_CURRENCY              IN  CLOB,
    P_COMPANY_ID            IN  CLOB,
    P_QTY                   IN  CLOB,
    P_CREATED_BY            IN  CLOB,
    P_CELL_MODEL_INFO       IN  CLOB,   --[C20211112-000213]
    P_CELL_MODEL            IN  CLOB,   --[C20211112-000213]
    O_RESULT_CURSOR         OUT SYS_REFCURSOR
)
/*
 * Program ID   : DMF0044_SAVE_SALES_PLAN_REPORT_C
 * Description  : 'DM_PLN_SALES_PLAN_REPORT_C' TABLE INSERT/UPDATE/DELETE
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 20190529  KHSONG  Initial Release [PJ20189106] 전지.GSCM 고도화 이행, DM 시스템
 * 20190719  JSYOUN  사업계획리포트테이블 변경(DM_PLN_BP_FCST_C -> DM_PLN_BP_FCST_REPORT_C)
 * 20190822  JSYOUN  DM_PLN_SALES_PLAN_REPORT_C PK에서 DIVISION_ID 제외 CURRENCY 추가, DM_PLN_BP_FCST_REPORT_C PK에 CURRENCY 추가
 * 20191030  KYH	 Attribute1 에 ProductDetails 를 '기타'로 세팅
 * 20200123  hwi1993 company_id 추가
 * 20200206  hwi1993 cutoff_yyyymmdd 보완
 * 20200319  hwi1993 DeptName, DepartmentName 의 룩업화에 따라 JOIN 조건에서 사용하지 않도록 변경
 * 20200522 hwi1993	Save 이후에 Transfer 처리
 * 2020/09/09     P.C.I		[C20200909-000203] LOG 표준화 적용
 * 2022/01/24	rosia27		[C20211112-000213]GSCM의 Cell Model 컬럼 관련 요청의 건
 * 2023.09.07	jssbae		[E20230906-001160] GDW 송신용 데이터 Lookup 수정 특정 상품에 대한 BIZ_TYPE과 COUNT 정보를 변환하여 저장되도록 요청
 */
IS
    /*
    ''고정
    PROJECT_CODE
    SCM_SITE_ID
    DOM_EXP
    FCST_TYPE
    INCOTERMS
    PLANT_SITE_ID
    */

    -- 스플릿관련 변수
    v_cutoff_yyyymmdd       VARCHAR2(8 CHAR);
    v_version_no            VARCHAR2(100 CHAR);
    v_division_id           VARCHAR2(50 CHAR);
    v_yyyymmdd              VARCHAR2(8 CHAR);
    v_cutoff_type           VARCHAR2(100 CHAR);

    v_exists                PLS_INTEGER;

    -- LOG 용 변수 설정
    V_LOG_TYPE              VARCHAR2(100 CHAR);
    N_LOG_COUNT             PLS_INTEGER := 0;
    V_LOG_MESSAGE           VARCHAR2(4000 CHAR);
    V_DESCRIPTION           VARCHAR2(4000 CHAR);
    D_EVENT_DATE            DATE := SYSDATE;
    n_delete_count          PLS_INTEGER := 0;
    n_merge_count           PLS_INTEGER := 0;
    n_insert_count          PLS_INTEGER := 0;
    n_input_count           PLS_INTEGER := 0;
    n_logo_count            PLS_INTEGER := 0;
    -- [ETCWB 2026-08-11] ETC_REPORT_C 신규행 DATA_SEQ 채번 기준 (AS-IS @v_max_seq 파리티)
    n_etc_max_seq           NUMBER := 0;
    -- [ETCWB 2026-08-11] 감사 사용자 — '^' split 2번째 행부터 P_CREATED_BY 가 NULL 이라 필요
    v_etc_user              VARCHAR2(100 CHAR);

    -- EXCEPTION 블록 필수 변수
    V_PROC_INPUT            VARCHAR2(4000 CHAR);
    V_BACKTRACE             VARCHAR2(4000 CHAR);
    V_SQL_CODE              VARCHAR2(100 CHAR);
    V_SQL_ERRMSG            VARCHAR2(1000 CHAR);

BEGIN
    --[E20260812-DS2] GT/GTT 사용 SP 표준 — 클라우드 optimizer_dynamic_sampling=0 방어 (2026-08-06 표준, 2026-08-12 DMF0044/0049 일괄 적용)
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';

    -- GTT 초기화 (프로시저 시작 시, 이전에 일반 테이블 DML 없으므로 TRUNCATE 허용)
    DELETE FROM SCM_MGR.GT_0044_RESULTS_MST;

    -- 시작 LOG  (START)
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure @@@##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;
    V_LOG_MESSAGE := NULL;      /*-- <- 변수 재사용을 위하여 초기화해야함 --*/
    -- 시작 LOG  (END)

    -- 트랜잭션 (START)

    --===================================================================================== GT_0044_RESULTS_MST 테이블에 split후 insert start
    --###############################################  GT_0044_RESULTS_MST 테이블에 split후 insert (START)
    --[E20260903-DMF0044BULK] 단일 패스 분해 + FORALL (종전 CONNECT BY + REGEXP_SUBSTR x20 대체)
    SP_SPLIT_CARET(P_ACTIVE_FLAG, G_T_ACTIVE_FLAG);
    SP_SPLIT_CARET(P_DIVISION_ID, G_T_DIVISION_ID);
    SP_SPLIT_CARET(P_VERSION_NO, G_T_VERSION_NO);
    SP_SPLIT_CARET(P_CUTOFF_TYPE, G_T_CUTOFF_TYPE);
    SP_SPLIT_CARET(P_DEPARTMENT_ID, G_T_DEPARTMENT_ID);
    SP_SPLIT_CARET(P_DEPARTMENT_NAME, G_T_DEPARTMENT_NAME);
    SP_SPLIT_CARET(P_DEPT_ID, G_T_DEPT_ID);
    SP_SPLIT_CARET(P_DEPT_NAME, G_T_DEPT_NAME);
    SP_SPLIT_CARET(P_END_CUST_REPORT, G_T_END_CUST_REPORT);
    SP_SPLIT_CARET(P_CUST_REPORT, G_T_CUST_REPORT);
    SP_SPLIT_CARET(P_PRODUCT_GROUP, G_T_PRODUCT_GROUP);
    SP_SPLIT_CARET(P_ITEM_ID, G_T_ITEM_ID);
    SP_SPLIT_CARET(P_MEASURE, G_T_MEASURE);
    SP_SPLIT_CARET(P_YYYYMMDD, G_T_YYYYMMDD);
    SP_SPLIT_CARET(P_CURRENCY, G_T_CURRENCY);
    SP_SPLIT_CARET(P_COMPANY_ID, G_T_COMPANY_ID);
    SP_SPLIT_CARET(P_QTY, G_T_QTY);
    SP_SPLIT_CARET(P_CREATED_BY, G_T_CREATED_BY);
    SP_SPLIT_CARET(P_CELL_MODEL_INFO, G_T_CELL_MODEL_INFO);
    SP_SPLIT_CARET(P_CELL_MODEL, G_T_CELL_MODEL);

    --[E20260903-DMF0044NUM] 입력 상한 검증 — 정수부 20자리 이상은
    --  SQL ERROR 가 아니라 VALIDATION 항목으로 반환한다(사용자 요청 2026-09-03).
    --  반환 규약 = 사내 관례(CODE=-1 / MSG=ERR_RTN: - Validation Check / EVENT=상세).
    V_DESCRIPTION := FN_CHK_QTY_DIGITS(20);
    IF V_DESCRIPTION IS NOT NULL THEN
        ROLLBACK;
        V_LOG_TYPE    := 'INVALID';
        V_LOG_MESSAGE := '########## VALIDATION - QTY 자릿수 초과 ##########';
        D_EVENT_DATE  := SYSDATE;
        BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT,
            V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;
        --[E20260903-DMF0044MSG] FE 는 O_RESULT_CURSOR 의 **MSG 컬럼만** 표시한다.
        --  근거: foundation/src/apis/axios-interceptors.ts L29~30
        --        if (Number(...O_RESULT_CURSOR[0].CODE)) throw new Error(...[0].MSG)
        --  사내 관례는 MSG='ERR_RTN: - Validation Check' / EVENT=상세 였으나 그 형식이면
        --  화면에 관례 문자열만 뜨고 실제 사유가 보이지 않는다(2026-09-03 사용자 신고).
        --  -> MSG 에 실제 메시지를 싣고 EVENT 는 로그·기존 소비처 호환용으로 동일값 유지.
        OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, V_DESCRIPTION AS MSG,
               V_DESCRIPTION AS EVENT FROM DUAL;
        RETURN;
    END IF;

    SP_PAD_TOK(G_T_ACTIVE_FLAG, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_DIVISION_ID, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_VERSION_NO, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_CUTOFF_TYPE, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_DEPARTMENT_ID, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_DEPARTMENT_NAME, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_DEPT_ID, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_DEPT_NAME, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_END_CUST_REPORT, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_CUST_REPORT, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_PRODUCT_GROUP, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_ITEM_ID, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_MEASURE, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_YYYYMMDD, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_CURRENCY, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_COMPANY_ID, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_QTY, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_CREATED_BY, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_CELL_MODEL_INFO, G_T_DIVISION_ID.COUNT);
    SP_PAD_TOK(G_T_CELL_MODEL, G_T_DIVISION_ID.COUNT);

    FORALL I IN 1 .. G_T_DIVISION_ID.COUNT
    INSERT INTO SCM_MGR.GT_0044_RESULTS_MST
    ( ACTIVE_FLAG, DIVISION_ID, VERSION_NO, CUTOFF_TYPE, CUTOFF_YYYYMMDD,
      DEPARTMENT_ID, DEPARTMENT_NAME, DEPT_ID, DEPT_NAME, END_CUST_REPORT,
      CUST_REPORT, PRODUCT_GROUP, PROJECT_CODE, SCM_SITE_ID, DOM_EXP,
      FCST_TYPE, INCOTERMS, CELL_MODEL_INFO, CELL_MODEL, ITEM_ID,
      MEASURE, YYYYMMDD, CURRENCY, COMPANY_ID, QTY, CREATED_BY )
    VALUES
    ( TRIM(G_T_ACTIVE_FLAG(I)), TRIM(G_T_DIVISION_ID(I)), TRIM(G_T_VERSION_NO(I)),
      TRIM(G_T_CUTOFF_TYPE(I)),
      NULL,                                     -- CUTOFF_YYYYMMDD: 후속 UPDATE에서 설정
      TRIM(G_T_DEPARTMENT_ID(I)), TRIM(G_T_DEPARTMENT_NAME(I)),
      TRIM(G_T_DEPT_ID(I)), TRIM(G_T_DEPT_NAME(I)), TRIM(G_T_END_CUST_REPORT(I)),
      TRIM(G_T_CUST_REPORT(I)), TRIM(G_T_PRODUCT_GROUP(I)),
      '/',                                      -- project_code   (NOT NULL, PK)
      '/',                                      -- scm_site_id    (NOT NULL, PK)
      '/',                                      -- dom_exp
      '/',                                      -- fcst_type      (NOT NULL, PK)
      '/',                                      -- incoterms      (NOT NULL, PK)
      TRIM(G_T_CELL_MODEL_INFO(I)), TRIM(G_T_CELL_MODEL(I)), TRIM(G_T_ITEM_ID(I)),
      TRIM(G_T_MEASURE(I)),
      ( SELECT MIN(C.BASIS_START_DATE)          -- yyyymm -> 월별 첫 영업일
          FROM SCM_MGR.SCM_SYS_CALENDAR_M C
         WHERE SUBSTR(C.BASIS_YYYYMMDD, 1, 6) = SUBSTR(TRIM(G_T_YYYYMMDD(I)), 1, 6)
           AND C.DAYOFWEEK IN ('MON','TUE','WED','THU','FRI') ),
      TRIM(G_T_CURRENCY(I)), TRIM(G_T_COMPANY_ID(I)),
      NVL(NULLIF(TRIM(G_T_QTY(I)), ''), '0'),
      TRIM(G_T_CREATED_BY(I)) );

    --###############################################  GT_0044_RESULTS_MST 테이블에 split후 insert (END)

    -- CUTOFF_YYYYMMDD 설정: DM_MDF_VERSION → DM_MST_VERSION JOIN
    UPDATE SCM_MGR.GT_0044_RESULTS_MST R
    SET    R.CUTOFF_YYYYMMDD = (
        SELECT B.YYYYMMDD
        FROM   SCM_MGR.DM_MDF_VERSION A
        JOIN   SCM_MGR.DM_MST_VERSION B
            ON A.DIVISION_ID    = B.DIVISION_ID
            AND A.ORI_VERSION_NO = B.VERSION_NO
        WHERE  A.VERSION_NO  = R.VERSION_NO
        AND    A.DIVISION_ID = R.DIVISION_ID
        AND    ROWNUM = 1
    );

    -- GTT를 다른 테이블과 JOIN 하므로 통계 수집
    DBMS_STATS.SET_TABLE_PREFS('SCM_MGR', 'GT_0044_RESULTS_MST', 'GLOBAL_TEMP_TABLE_STATS', 'SESSION');
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => 'SCM_MGR',
        tabname          => 'GT_0044_RESULTS_MST',
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
        method_opt       => 'FOR ALL COLUMNS SIZE 1'
    );

    --===================================================================================== GT_0044_RESULTS_MST 테이블에 split후 insert end

    --
    -- INPUT COUNT 확인
    SELECT COUNT(ACTIVE_FLAG)
    INTO   n_input_count
    FROM   SCM_MGR.GT_0044_RESULTS_MST;

    -- 마지막 행의 v_version_no, v_division_id, v_yyyymmdd, v_cutoff_type 가져옴
    SELECT VERSION_NO, DIVISION_ID, YYYYMMDD, CUTOFF_TYPE
    INTO   v_version_no, v_division_id, v_yyyymmdd, v_cutoff_type
    FROM   (
        SELECT VERSION_NO, DIVISION_ID, YYYYMMDD, CUTOFF_TYPE
        FROM   SCM_MGR.GT_0044_RESULTS_MST
        ORDER BY ROWID DESC
    )
    WHERE  ROWNUM = 1;

    IF v_cutoff_type = 'REPORT_SP_W' THEN
        --------------------------------------------------------------------------------------------◇◇◇◇
        --                                                  DM_PLN_SALES_PLAN_REPORT_C 테이블 DELETE (START)
        --------------------------------------------------------------------------------------------◇◇◇◇

        --[E20260903-DELCOUNTDEAD] 사전 COUNT 제거 — 무상관 EXISTS 라 원장 전체 INDEX FFS.
        --  산출값 n_delete_count 는 아래 DELETE 직후 SQL%ROWCOUNT 로 즉시 덮어써져 사용되지 않는 죽은 계산이었다.
        --  동작 변화 0. 같은 패키지의 다른 8개 프로시저는 처음부터 SQL%ROWCOUNT 만 쓴다.

        --[E20260828-SARGSWEEP] 직접 술어 추가 — DATA_TYPE 만으로는 3.9M 원장 FULL SCAN (LOCDELSARG 동계열).
        --  GTT 는 단일 version/division 만 적재(대표값 v_* = GTT 산출)라 등가. PK 선두 (VERSION_NO,DIVISION_ID) RANGE SCAN 개방.
        DELETE FROM SCM_MGR.DM_PLN_SALES_PLAN_REPORT_C A
        WHERE  A.DATA_TYPE = '2'
        AND    A.DIVISION_ID = v_division_id AND A.VERSION_NO = v_version_no --[E20260828-SARGSWEEP]
        AND    EXISTS (
            SELECT 1
            FROM   SCM_MGR.GT_0044_RESULTS_MST B
            WHERE  B.ACTIVE_FLAG                = 'D'
            AND    A.VERSION_NO                 = B.VERSION_NO
            AND    A.DIVISION_ID                = B.DIVISION_ID
            AND    A.DEPARTMENT_ID              = B.DEPARTMENT_ID
            --AND A.DEPARTMENT_NAME			= B.DEPARTMENT_NAME
            AND    A.DEPT_ID                    = B.DEPT_ID
            --AND A.DEPT_NAME					= B.DEPT_NAME
            AND    A.END_CUST_REPORT            = B.END_CUST_REPORT
            AND    A.CUST_REPORT                = B.CUST_REPORT
            AND    A.PRODUCT_GROUP              = B.PRODUCT_GROUP
            AND    NVL(NULLIF(TRIM(A.PROJECT_CODE), ''), '/') = NVL(NULLIF(TRIM(B.PROJECT_CODE), ''), '/')
            AND    NVL(NULLIF(TRIM(A.SCM_SITE_ID), ''), '/')  = NVL(NULLIF(TRIM(B.SCM_SITE_ID), ''), '/')
            AND    A.ITEM_ID                    = B.ITEM_ID
            AND    A.MEASURE                    = B.MEASURE
            AND    A.YYYYMMDD                   = B.YYYYMMDD
            AND    A.CURRENCY                   = B.CURRENCY
            AND    A.COMPANY_ID                 = B.COMPANY_ID
--            AND    NVL(NULLIF(TRIM(A.FORECAST_INFO_CELL_MODEL), ''), '-') = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO), ''), '-')
            AND    NVL(NULLIF(TRIM(A.FORECAST_INFO_CELL_MODEL), ''), '/') = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO), ''), '/')
--          AND    NVL(NULLIF(TRIM(A.ATTRIBUTE3), ''), '/') = NVL(NULLIF(TRIM(B.CELL_MODEL), ''), '-')
            AND    NVL(NULLIF(TRIM(A.ATTRIBUTE3), ''), '/') = NVL(NULLIF(TRIM(B.CELL_MODEL), ''), '/')    -- 2026.10.21 POJ 빈 값 대체값 '/' 양변 일치 (AS-IS ISNULL(A.ATTRIBUTE3,'') = B.CELL_MODEL) 선삭제 조건
        );

        --select @@Rowcount
        n_delete_count := SQL%ROWCOUNT;

        --------------------------------------------------------------------------------------------◇◇◇◇
        --                          DM_PLN_SALES_PLAN_REPORT_C 테이블 DELETE (END)
        --------------------------------------------------------------------------------------------◇◇◇◇

        --------------------------------------------------------------------------------------------◇◇◇◇
        --                                          DM_PLN_SALES_PLAN_REPORT_C 테이블 UPDATE, INSERT (START)
        --------------------------------------------------------------------------------------------◇◇◇◇
        -- INSERT COUNT 확인
        SELECT COUNT(M.DIVISION_ID)
        INTO   n_insert_count
        FROM   SCM_MGR.GT_0044_RESULTS_MST M
        WHERE  M.ACTIVE_FLAG <> 'D';

        MERGE INTO SCM_MGR.DM_PLN_SALES_PLAN_REPORT_C A
        USING (
            SELECT *
            FROM   SCM_MGR.GT_0044_RESULTS_MST M
            WHERE  M.ACTIVE_FLAG <> 'D'
        ) B
        ON (
                A.DIVISION_ID                          = B.DIVISION_ID
            AND A.VERSION_NO                           = B.VERSION_NO
            AND A.DEPARTMENT_ID                        = B.DEPARTMENT_ID
            --AND	    A.DEPARTMENT_NAME	 = B.DEPARTMENT_NAME
            AND A.DEPT_ID                              = B.DEPT_ID
            --AND	    A.DEPT_NAME			 = B.DEPT_NAME
            AND A.END_CUST_REPORT                      = B.END_CUST_REPORT
            AND A.CUST_REPORT                          = B.CUST_REPORT
            AND A.PRODUCT_GROUP                        = B.PRODUCT_GROUP
            AND NVL(NULLIF(TRIM(A.PROJECT_CODE), ''), '/')   = NVL(NULLIF(TRIM(B.PROJECT_CODE), ''), '/')
            AND NVL(NULLIF(TRIM(A.SCM_SITE_ID), ''), '/')    = NVL(NULLIF(TRIM(B.SCM_SITE_ID), ''), '/')
            AND A.ITEM_ID                              = B.ITEM_ID
            AND NVL(NULLIF(TRIM(A.FCST_TYPE), ''), '/')      = NVL(NULLIF(TRIM(B.FCST_TYPE), ''), '/')
            AND NVL(NULLIF(TRIM(A.INCOTERMS), ''), '/')      = NVL(NULLIF(TRIM(B.INCOTERMS), ''), '/')
            AND A.MEASURE                              = B.MEASURE
            AND NVL(NULLIF(TRIM(A.PLANT_SITE_ID), ''), '/') = '/'
            AND A.YYYYMMDD                             = B.YYYYMMDD
            AND A.CURRENCY                             = B.CURRENCY       -- 20190822
            AND A.COMPANY_ID                           = B.COMPANY_ID     -- 20200123
            -- [20260805 MERGE-ON 파리티 복원] AS-IS ISNULL 7키 중 변환 시 누락된 3키 추가 (hook #119 센티널 규약).
            --   누락 시: DOM_EXP/CELL_MODEL 조합만 다른 기존 행에 MATCHED → QTY 오갱신 또는 ORA-30926.
            AND NVL(NULLIF(TRIM(A.DOM_EXP), ''), '/')                  = NVL(NULLIF(TRIM(B.DOM_EXP), ''), '/')
--            AND NVL(NULLIF(TRIM(A.FORECAST_INFO_CELL_MODEL), ''), '-') = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO), ''), '-')
            AND NVL(NULLIF(TRIM(A.FORECAST_INFO_CELL_MODEL), ''), '/') = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO), ''), '/')
--          AND NVL(NULLIF(TRIM(A.ATTRIBUTE3), ''), '/')               = NVL(NULLIF(TRIM(B.CELL_MODEL), ''), '-')
            AND NVL(NULLIF(TRIM(A.ATTRIBUTE3), ''), '/')               = NVL(NULLIF(TRIM(B.CELL_MODEL), ''), '/')    -- 2026.10.21 POJ 빈 값 대체값 '/' 양변 일치 (AS-IS ISNULL(A.ATTRIBUTE3,'') = B.CELL_MODEL) 병합 비교
            AND NVL(NULLIF(TRIM(A.CELL_PROD_SITE), ''), '/') = '/'
            AND A.DATA_TYPE                            = '2'
        )
        WHEN MATCHED THEN
            UPDATE SET
                A.QTY              = B.QTY,
                A.LAST_UPDATED_BY  = B.CREATED_BY,
                A.LAST_UPDATE_DATE = SYSDATE

        WHEN NOT MATCHED THEN
            INSERT (
                DATA_TYPE,
                DIVISION_ID,
                VERSION_NO,
                CUTOFF_TYPE,
                CUTOFF_YYYYMMDD,
                DEPARTMENT_ID,
                DEPARTMENT_NAME,
                DEPT_ID,
                DEPT_NAME,
                END_CUST_REPORT,
                CUST_REPORT,
                PRODUCT_GROUP,
                PROJECT_CODE,
                SCM_SITE_ID,
                DOM_EXP,
                FCST_TYPE,
                INCOTERMS,
                PLANT_SITE_ID,
                ITEM_ID,
                MEASURE,
                YYYYMMDD,
                CURRENCY,
                COMPANY_ID,
                QTY,
                CREATED_BY,
                CREATION_DATE,
                LAST_UPDATED_BY,
                LAST_UPDATE_DATE,
                ATTRIBUTE1,
                ATTRIBUTE2,
                ATTRIBUTE3,
                ATTRIBUTE4,
                ATTRIBUTE5,
                FORECAST_INFO_CELL_MODEL,
                CELL_PROD_SITE
            )
            VALUES (
                '2',
                NVL(NULLIF(RTRIM(B.DIVISION_ID),''), '/'),
                B.VERSION_NO,
                B.CUTOFF_TYPE,
                B.CUTOFF_YYYYMMDD,
                -- [PLANINS 2026-08-11] AS-IS 는 InsertRow 에서 이 이름 컬럼들을 잠그기만 하고 채우지 않아
                --   payload 가 빈 문자열로 온다. MSSQL 은 ''가 NOT NULL 통과 / Oracle 은 ''=NULL → ORA-01400.
                --   hook #119 센티널 규약으로 보정한다(AS-IS 의 '' 저장과 의미 등가).
                NVL(NULLIF(RTRIM(B.DEPARTMENT_ID),''), '/'),
                NVL(NULLIF(RTRIM(B.DEPARTMENT_NAME),''), '/'),
                NVL(NULLIF(RTRIM(B.DEPT_ID),''), '/'),
                NVL(NULLIF(RTRIM(B.DEPT_NAME),''), '/'),
                NVL(NULLIF(RTRIM(B.END_CUST_REPORT),''), '/'),
                NVL(NULLIF(RTRIM(B.CUST_REPORT),''), '/'),
                NVL(NULLIF(RTRIM(B.PRODUCT_GROUP),''), '/'),
                '/',   --project_code   (NOT NULL, PK)
                '/',   --scm_site_id    (NOT NULL, PK)
--              '-',   --dom_exp
                '/',   --dom_exp    -- 2026.10.21 POJ DOM_EXP 신규 행 적재값을 임시 테이블 적재 · 병합 비교와 같은 '/' 로 변경(AS-IS 빈 문자)
                '/',   --fcst_type      (NOT NULL, PK)
                '/',   --incoterms      (NOT NULL, PK)
                '/',   --plant_site_id  (NOT NULL, PK)
                NVL(NULLIF(RTRIM(B.ITEM_ID),''), '/'),
                NVL(NULLIF(RTRIM(B.MEASURE),''), '/'),
                NVL(NULLIF(RTRIM(B.YYYYMMDD),''), '/'),
                NVL(NULLIF(RTRIM(B.CURRENCY),''), '/'),
                NVL(NULLIF(RTRIM(B.COMPANY_ID),''), '/'),
                B.QTY,
                B.CREATED_BY,
                SYSDATE,
                B.CREATED_BY,
                SYSDATE,
                '기타',
                '-',
                B.CELL_MODEL,
                NULL,
                NULL,
                B.CELL_MODEL_INFO,
                '-'    --cell_prod_site (NOT NULL, PK)
            );

            n_merge_count := SQL%ROWCOUNT;
    END IF;
    --------------------------------------------------------------------------------------------◇◇◇◇
    --                                   DM_PLN_SALES_PLAN_REPORT_C 테이블 UPDATE, INSERT (END)
    --------------------------------------------------------------------------------------------◇◇◇◇

    --------------------------------------------------------------------------------------------◇◇◇◇
    -- [ETCWB 2026-08-11] DM_PLN_SALES_ETC_REPORT_C 반영 (ETC 화면 저장분이 재조회에 보이도록)
    --   배경 : ETC 는 조회 원천(ETC_REPORT_C) 과 저장 대상(PLAN_REPORT_C) 이 달라 저장분이 화면에
    --          영영 보이지 않았다. AS-IS DMF0044 도 ETC_REPORT_C 쓰기 0건(읽기 전용) — 신규 보완 사양.
    --   규약 : AS-IS DMF0049_SAVE(SP1 L168757~168832) "동일 년월/메저 행을 지우고 다시 INSERT" 그대로.
    --          배분(pro-rata) 없음.
    --   식별 : FE 15키 + 월. 사내 전수 실측(209,696행) — 이 키가 2개 이상 그리드 행에 걸치는 경우
    --          0건(과잉 삭제 불가). 중복 51건(0.024%)은 동일 일자·DATA_SEQ 만 상이 → 대표행에
    --          화면 합계를 남기고 잔여 제거(총액 불변).
    --   범위 : PLAN 저장(REPORT_SP_W 전용) IF 밖 — BP_M ETC 편집도 원장에 남는다.
    --------------------------------------------------------------------------------------------◇◇◇◇

    -- (ETCWB-1) 삭제 요청분('D') — 매칭 행 전량 제거
    DELETE FROM SCM_MGR.DM_PLN_SALES_ETC_REPORT_C A
    WHERE  A.DIVISION_ID = v_division_id AND A.VERSION_NO = v_version_no --[E20260828-SARGSWEEP] PK 선두 직접 술어 (GTT 단일 version/division 등가)
    AND    EXISTS (
               SELECT 1
               FROM   SCM_MGR.GT_0044_RESULTS_MST B
               WHERE  B.ACTIVE_FLAG = 'D'
               AND
                   A.VERSION_NO    = B.VERSION_NO
               AND A.DIVISION_ID   = B.DIVISION_ID
               AND A.CUTOFF_TYPE   = B.CUTOFF_TYPE
               AND A.ITEM_ID       = B.ITEM_ID
               AND A.MEASURE       = B.MEASURE
               AND A.CURRENCY      = B.CURRENCY
               AND SUBSTR(A.YYYYMMDD,1,6) = SUBSTR(B.YYYYMMDD,1,6)
               AND NVL(NULLIF(TRIM(A.DEPARTMENT_ID),''),'/')   = NVL(NULLIF(TRIM(B.DEPARTMENT_ID),''),'/')
               AND NVL(NULLIF(TRIM(A.DEPT_ID),''),'/')         = NVL(NULLIF(TRIM(B.DEPT_ID),''),'/')
               AND NVL(NULLIF(TRIM(A.END_CUST_REPORT),''),'/') = NVL(NULLIF(TRIM(B.END_CUST_REPORT),''),'/')
               AND NVL(NULLIF(TRIM(A.CUST_REPORT),''),'/')     = NVL(NULLIF(TRIM(B.CUST_REPORT),''),'/')
               AND NVL(NULLIF(TRIM(A.PRODUCT_GROUP),''),'/')   = NVL(NULLIF(TRIM(B.PRODUCT_GROUP),''),'/')
               AND NVL(NULLIF(TRIM(A.COMPANY_ID),''),'/')      = NVL(NULLIF(TRIM(B.COMPANY_ID),''),'/')
--               AND NVL(NULLIF(TRIM(A.CELL_MODEL_INFO),''),'-') = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO),''),'-')
               AND NVL(NULLIF(TRIM(A.CELL_MODEL_INFO),''),'/') = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO),''),'/')
--             AND NVL(NULLIF(TRIM(A.ATTRIBUTE3),''),'/')      = NVL(NULLIF(TRIM(B.CELL_MODEL),''),'-')
               AND NVL(NULLIF(TRIM(A.ATTRIBUTE3),''),'/')      = NVL(NULLIF(TRIM(B.CELL_MODEL),''),'/')    -- 2026.10.21 POJ 빈 값 대체값 '/' 양변 일치 (AS-IS ISNULL(A.ATTRIBUTE3,'') = B.CELL_MODEL) 대표행 결합
           );

    -- (ETCWB-2) 동일 그룹 중복행 제거 — 대표행(MIN DATA_SEQ, MIN YYYYMMDD) 1건만 남긴다
    DELETE FROM SCM_MGR.DM_PLN_SALES_ETC_REPORT_C
    WHERE  ROWID IN (
               SELECT RID
               FROM (
                   SELECT A2.ROWID AS RID
                        , ROW_NUMBER() OVER (
                            PARTITION BY
                          A2.VERSION_NO, A2.DIVISION_ID, A2.CUTOFF_TYPE, A2.ITEM_ID, A2.MEASURE
                        , A2.CURRENCY, SUBSTR(A2.YYYYMMDD,1,6)
                        , NVL(NULLIF(TRIM(A2.DEPARTMENT_ID),''),'/')
                        , NVL(NULLIF(TRIM(A2.DEPT_ID),''),'/')
--                        , NVL(NULLIF(TRIM(A2.END_CUST_REPORT),''),'-')
                        , NVL(NULLIF(TRIM(A2.END_CUST_REPORT),''),'/')
--                        , NVL(NULLIF(TRIM(A2.CUST_REPORT),''),'-')
                        , NVL(NULLIF(TRIM(A2.CUST_REPORT),''),'/')
--                        , NVL(NULLIF(TRIM(A2.PRODUCT_GROUP),''),'-')
                        , NVL(NULLIF(TRIM(A2.PRODUCT_GROUP),''),'/')
--                        , NVL(NULLIF(TRIM(A2.COMPANY_ID),''),'-')
                        , NVL(NULLIF(TRIM(A2.COMPANY_ID),''),'/')
--                        , NVL(NULLIF(TRIM(A2.CELL_MODEL_INFO),''),'-')
                        , NVL(NULLIF(TRIM(A2.CELL_MODEL_INFO),''),'/')
--                        , NVL(NULLIF(TRIM(A2.ATTRIBUTE3),''),'-')
                        , NVL(NULLIF(TRIM(A2.ATTRIBUTE3),''),'/')
                            ORDER BY A2.DATA_SEQ, A2.YYYYMMDD
                          ) AS RN
                   FROM   SCM_MGR.DM_PLN_SALES_ETC_REPORT_C A2
                   WHERE  A2.DIVISION_ID = v_division_id AND A2.VERSION_NO = v_version_no --[E20260828-SARGSWEEP]
                   AND    EXISTS (
                              SELECT 1
                              FROM   SCM_MGR.GT_0044_RESULTS_MST B
                              WHERE  B.ACTIVE_FLAG <> 'D'
                              AND
                   A2.VERSION_NO    = B.VERSION_NO
               AND A2.DIVISION_ID   = B.DIVISION_ID
               AND A2.CUTOFF_TYPE   = B.CUTOFF_TYPE
               AND A2.ITEM_ID       = B.ITEM_ID
               AND A2.MEASURE       = B.MEASURE
               AND A2.CURRENCY      = B.CURRENCY
               AND SUBSTR(A2.YYYYMMDD,1,6) = SUBSTR(B.YYYYMMDD,1,6)
               AND NVL(NULLIF(TRIM(A2.DEPARTMENT_ID),''),'/')   = NVL(NULLIF(TRIM(B.DEPARTMENT_ID),''),'/')
               AND NVL(NULLIF(TRIM(A2.DEPT_ID),''),'/')         = NVL(NULLIF(TRIM(B.DEPT_ID),''),'/')
               AND NVL(NULLIF(TRIM(A2.END_CUST_REPORT),''),'/') = NVL(NULLIF(TRIM(B.END_CUST_REPORT),''),'/')
               AND NVL(NULLIF(TRIM(A2.CUST_REPORT),''),'/')     = NVL(NULLIF(TRIM(B.CUST_REPORT),''),'/')
               AND NVL(NULLIF(TRIM(A2.PRODUCT_GROUP),''),'/')   = NVL(NULLIF(TRIM(B.PRODUCT_GROUP),''),'/')
               AND NVL(NULLIF(TRIM(A2.COMPANY_ID),''),'/')      = NVL(NULLIF(TRIM(B.COMPANY_ID),''),'/')
--               AND NVL(NULLIF(TRIM(A2.CELL_MODEL_INFO),''),'-') = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO),''),'-')
               AND NVL(NULLIF(TRIM(A2.CELL_MODEL_INFO),''),'/') = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO),''),'/')
--             AND NVL(NULLIF(TRIM(A2.ATTRIBUTE3),''),'/')      = NVL(NULLIF(TRIM(B.CELL_MODEL),''),'-')
               AND NVL(NULLIF(TRIM(A2.ATTRIBUTE3),''),'/')      = NVL(NULLIF(TRIM(B.CELL_MODEL),''),'/')    -- 2026.10.21 POJ 빈 값 대체값 '/' 양변 일치 (AS-IS ISNULL(A.ATTRIBUTE3,'') = B.CELL_MODEL) ETC 반영 비교
                          )
               )
               WHERE RN > 1
           );

    -- (ETCWB-3) 신규행 DATA_SEQ 채번 기준 (AS-IS L168802 `ISNULL(MAX(DATA_SEQ),1)` 파리티)
    SELECT NVL(MAX(DATA_SEQ), 1)
    INTO   n_etc_max_seq
    FROM   SCM_MGR.DM_PLN_SALES_ETC_REPORT_C
    WHERE  VERSION_NO  = v_version_no
    AND    DIVISION_ID = v_division_id;

    -- (ETCWB-3b) 감사 사용자 확보 — ⚠ P_CREATED_BY 는 BE 가 세션 사용자 **1개만** 주입한다.
    --   payload N행을 '^' 로 split 하면 2번째 행부터 REGEXP_SUBSTR 가 NULL 을 낸다.
    --   PLAN_REPORT_C 는 해당 컬럼이 nullable 이라 조용히 넘어갔지만 ETC_REPORT_C 는
    --   CREATED_BY / LAST_UPDATED_BY 가 NOT NULL → ORA-01407 (2026-08-11 실사고).
    SELECT MAX(CREATED_BY)
    INTO   v_etc_user
    FROM   SCM_MGR.GT_0044_RESULTS_MST
    WHERE  CREATED_BY IS NOT NULL;

    -- (ETCWB-4) 대표행 UPDATE / 미존재 시 INSERT — ON 은 정확히 PK 5키
    MERGE INTO SCM_MGR.DM_PLN_SALES_ETC_REPORT_C A
    USING (
        SELECT B.*
             , NVL(E.KEEP_SEQ,
                   n_etc_max_seq + DENSE_RANK() OVER (
                       ORDER BY NVL(NULLIF(TRIM(B.DEPARTMENT_ID),''),'/')
                              , NVL(NULLIF(TRIM(B.DEPT_ID),''),'/')
                              , NVL(NULLIF(TRIM(B.CUST_REPORT),''),'/')
                              , NVL(NULLIF(TRIM(B.END_CUST_REPORT),''),'/')
                              , NVL(NULLIF(TRIM(B.PRODUCT_GROUP),''),'/')
                              , B.ITEM_ID
                              , B.CURRENCY
                              , NVL(NULLIF(TRIM(B.COMPANY_ID),''),'/')
--                              , NVL(NULLIF(TRIM(B.CELL_MODEL_INFO),''),'-')
                              , NVL(NULLIF(TRIM(B.CELL_MODEL_INFO),''),'/')
--                            , NVL(NULLIF(TRIM(B.CELL_MODEL),''),'-')
                              , NVL(NULLIF(TRIM(B.CELL_MODEL),''),'/')    -- 2026.10.21 POJ 빈 값 대체값 '/' 양변 일치 (AS-IS ISNULL(A.ATTRIBUTE3,'') = B.CELL_MODEL) 결합 키 산출
                   )) AS TGT_SEQ
             , NVL(E.KEEP_YMD, B.YYYYMMDD) AS TGT_YMD
             -- [ETCNICK 2026-08-11] NICK_NAME = AS-IS DMF0049_SAVE L168717 규칙 이식
             --   `ISNULL(LK3.ATTRIBUTE1, C.NICK_NAME)`
             --     LK3 = LOOKUP 'DM_SR_ETC_MODEL' (SEGMENT1=division, SEGMENT2=item) → ATTRIBUTE1
             --     C   = 품목 마스터 NICK_NAME. SAVE 시점엔 GET 전용 GTT 가 비어 있어
             --           GET 적재 원천과 동일한 SCM_MST_ITEM_SN 을 (DIVISION_ID, ITEM_ID) 집계로 쓴다.
             --   구동 집합이 payload 행(수십)이라 스칼라 서브쿼리 비용은 무시 가능.
             , NVL( (SELECT MAX(LK.ATTRIBUTE1)
                     FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL LK
                     WHERE  LK.LOOKUP_TYPE = 'DM_SR_ETC_MODEL'
                     AND    LK.SEGMENT1    = B.DIVISION_ID
                     AND    LK.SEGMENT2    = B.ITEM_ID)
                  , (SELECT MAX(SN.NICK_NAME)
                     FROM   SCM_MGR.SCM_MST_ITEM_SN SN
                     WHERE  SN.DIVISION_ID = B.DIVISION_ID
                     AND    SN.ITEM_ID     = B.ITEM_ID) ) AS TGT_NICK
        FROM   SCM_MGR.GT_0044_RESULTS_MST B
        LEFT JOIN (
            SELECT VERSION_NO, DIVISION_ID, CUTOFF_TYPE, ITEM_ID, MEASURE, CURRENCY
                 , SUBSTR(YYYYMMDD,1,6)                          AS K_YM
                 , NVL(NULLIF(TRIM(DEPARTMENT_ID),''),'/')       AS K_DEPARTMENT
                 , NVL(NULLIF(TRIM(DEPT_ID),''),'/')             AS K_DEPT
--                 , NVL(NULLIF(TRIM(END_CUST_REPORT),''),'-')     AS K_ECR
                 , NVL(NULLIF(TRIM(END_CUST_REPORT),''),'/')     AS K_ECR
--                 , NVL(NULLIF(TRIM(CUST_REPORT),''),'-')         AS K_CR
                 , NVL(NULLIF(TRIM(CUST_REPORT),''),'/')         AS K_CR
--                 , NVL(NULLIF(TRIM(PRODUCT_GROUP),''),'-')       AS K_PG
                 , NVL(NULLIF(TRIM(PRODUCT_GROUP),''),'/')       AS K_PG
--                 , NVL(NULLIF(TRIM(COMPANY_ID),''),'-')          AS K_CO
                 , NVL(NULLIF(TRIM(COMPANY_ID),''),'/')          AS K_CO
--                 , NVL(NULLIF(TRIM(CELL_MODEL_INFO),''),'-')     AS K_CMI
                 , NVL(NULLIF(TRIM(CELL_MODEL_INFO),''),'/')     AS K_CMI
--                 , NVL(NULLIF(TRIM(ATTRIBUTE3),''),'-')          AS K_CM
                 , NVL(NULLIF(TRIM(ATTRIBUTE3),''),'/')          AS K_CM
                 , MIN(DATA_SEQ)                                 AS KEEP_SEQ
                 , MIN(YYYYMMDD)                                 AS KEEP_YMD
            FROM   SCM_MGR.DM_PLN_SALES_ETC_REPORT_C
            WHERE  (VERSION_NO, DIVISION_ID) IN (SELECT VERSION_NO, DIVISION_ID FROM SCM_MGR.GT_0044_RESULTS_MST)
            GROUP BY VERSION_NO, DIVISION_ID, CUTOFF_TYPE, ITEM_ID, MEASURE, CURRENCY
                 , SUBSTR(YYYYMMDD,1,6)
                 , NVL(NULLIF(TRIM(DEPARTMENT_ID),''),'/')
                 , NVL(NULLIF(TRIM(DEPT_ID),''),'/')
--                 , NVL(NULLIF(TRIM(END_CUST_REPORT),''),'-')
                 , NVL(NULLIF(TRIM(END_CUST_REPORT),''),'/')
--                 , NVL(NULLIF(TRIM(CUST_REPORT),''),'-')
                 , NVL(NULLIF(TRIM(CUST_REPORT),''),'/')
--                 , NVL(NULLIF(TRIM(PRODUCT_GROUP),''),'-')
                 , NVL(NULLIF(TRIM(PRODUCT_GROUP),''),'/')
--                 , NVL(NULLIF(TRIM(COMPANY_ID),''),'-')
                 , NVL(NULLIF(TRIM(COMPANY_ID),''),'/')
--                 , NVL(NULLIF(TRIM(CELL_MODEL_INFO),''),'-')
                 , NVL(NULLIF(TRIM(CELL_MODEL_INFO),''),'/')
--                 , NVL(NULLIF(TRIM(ATTRIBUTE3),''),'-')
                 , NVL(NULLIF(TRIM(ATTRIBUTE3),''),'/')
        ) E
            ON  E.VERSION_NO    = B.VERSION_NO
            AND E.DIVISION_ID   = B.DIVISION_ID
            AND E.CUTOFF_TYPE   = B.CUTOFF_TYPE
            AND E.ITEM_ID       = B.ITEM_ID
            AND E.MEASURE       = B.MEASURE
            AND E.CURRENCY      = B.CURRENCY
            AND E.K_YM          = SUBSTR(B.YYYYMMDD,1,6)
            AND E.K_DEPARTMENT  = NVL(NULLIF(TRIM(B.DEPARTMENT_ID),''),'/')
            AND E.K_DEPT        = NVL(NULLIF(TRIM(B.DEPT_ID),''),'/')
            AND E.K_ECR         = NVL(NULLIF(TRIM(B.END_CUST_REPORT),''),'/')
            AND E.K_CR          = NVL(NULLIF(TRIM(B.CUST_REPORT),''),'/')
            AND E.K_PG          = NVL(NULLIF(TRIM(B.PRODUCT_GROUP),''),'/')
            AND E.K_CO          = NVL(NULLIF(TRIM(B.COMPANY_ID),''),'/')
--            AND E.K_CMI         = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO),''),'-')
            AND E.K_CMI         = NVL(NULLIF(TRIM(B.CELL_MODEL_INFO),''),'/')
--          AND E.K_CM          = NVL(NULLIF(TRIM(B.CELL_MODEL),''),'-')
            AND E.K_CM          = NVL(NULLIF(TRIM(B.CELL_MODEL),''),'/')    -- 2026.10.21 POJ 빈 값 대체값 '/' 양변 일치 (AS-IS ISNULL(A.ATTRIBUTE3,'') = B.CELL_MODEL) 결합 조건
        WHERE  B.ACTIVE_FLAG <> 'D'
    ) B2
    ON (
            A.VERSION_NO  = B2.VERSION_NO
        AND A.DIVISION_ID = B2.DIVISION_ID
        AND A.DATA_SEQ    = B2.TGT_SEQ
        AND A.MEASURE     = B2.MEASURE
        AND A.YYYYMMDD    = B2.TGT_YMD
    )
    WHEN MATCHED THEN
        -- 생성정보(CREATED_BY/CREATION_DATE)는 보존한다 — AS-IS 는 재INSERT 라 덮어썼지만,
        -- 본 구현은 대표행 UPDATE 이므로 원 생성 이력을 지울 이유가 없다.
        UPDATE SET
            A.QTY              = TO_NUMBER(B2.QTY),
            A.LAST_UPDATED_BY  = NVL(NVL(B2.CREATED_BY, v_etc_user), A.LAST_UPDATED_BY),
            A.LAST_UPDATE_DATE = SYSDATE
    WHEN NOT MATCHED THEN
        INSERT (
            VERSION_NO, DIVISION_ID, DATA_SEQ, CUTOFF_TYPE, CUTOFF_YYYYMMDD,
            DEPARTMENT_ID, DEPARTMENT_NAME, DEPT_ID, DEPT_NAME,
            END_CUST_REPORT, CUST_REPORT, PRODUCT_GROUP,
            PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, PLANT_SITE_ID,
            MEASURE, YYYYMMDD, CURRENCY, COMPANY_ID,
            CELL_MODEL_INFO, ATTRIBUTE3, QTY,
            SOLDTO_CODE, NICK_NAME,
            CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
        )
        VALUES (
            B2.VERSION_NO, B2.DIVISION_ID, B2.TGT_SEQ, B2.CUTOFF_TYPE,
            NVL(NULLIF(RTRIM(B2.CUTOFF_YYYYMMDD),''), '/'),                 -- NOT NULL (hook #119 센티널)
            NVL(NULLIF(RTRIM(B2.DEPARTMENT_ID),''), '/'), B2.DEPARTMENT_NAME,
            NVL(NULLIF(RTRIM(B2.DEPT_ID),''), '/'), B2.DEPT_NAME,
            B2.END_CUST_REPORT, B2.CUST_REPORT, B2.PRODUCT_GROUP,
            '-', '-', NVL(NULLIF(RTRIM(B2.ITEM_ID),''), '/'), '-', '-', '-', '-',
            NVL(NULLIF(RTRIM(B2.MEASURE),''), '/'), NVL(NULLIF(RTRIM(B2.TGT_YMD),''), '/'), NVL(NULLIF(RTRIM(B2.CURRENCY),''), '/'), B2.COMPANY_ID,
            B2.CELL_MODEL_INFO, B2.CELL_MODEL, TO_NUMBER(B2.QTY),
            -- [ETCNICK 2026-08-11] SOLDTO_CODE 는 payload 에 없다. 이 원장의 확립된 규약은 '-'
            --   (사내 실측 209,696/209,702행이 '-'). hook #119 센티널 표준.
            '-', B2.TGT_NICK,
            NVL(NVL(B2.CREATED_BY, v_etc_user), 'admin'), SYSDATE,
            NVL(NVL(B2.CREATED_BY, v_etc_user), 'admin'), SYSDATE
        );

    --ELSE

    --[E20230906-001160] GDW 송신용 데이터 Lookup 수정 특정 상품에 대한 BIZ_TYPE과 COUNT 정보를 변환하여 저장되도록 요청 20230907
    MERGE INTO SCM_MGR.DM_PLN_SALES_PLAN_REPORT_C A
    USING (
        SELECT LOOKA.MODEL,
               LOOKA.BIZ_TYPE,
               LOOKA.CELL_PACK_COUNT,
               LOOKA.DIVISION_ID
        FROM (
            SELECT SEGMENT2  AS MODEL,
                   SEGMENT3  AS BIZ_TYPE,
                   SEGMENT4  AS CELL_PACK_COUNT,
                   SEGMENT1  AS DIVISION_ID,
                   RANK() OVER (
                       PARTITION BY SEGMENT2
                       ORDER BY DISPLAY_SEQ DESC
                   ) AS MODEL_RANK
            FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
            WHERE  LOOKUP_TYPE = 'DM_BIZ_TYPE_40'
        ) LOOKA
        WHERE  LOOKA.MODEL_RANK = 1
    ) LOOKA
    ON (
            LOOKA.MODEL        = A.ITEM_ID
        AND LOOKA.DIVISION_ID  = A.DIVISION_ID
        AND A.DIVISION_ID      = '40'
        AND A.VERSION_NO       = v_version_no
        AND A.YYYYMMDD         = v_yyyymmdd
    )
    WHEN MATCHED THEN
        UPDATE SET
            A.FORECAST_INFO_CELL_PACK_COUNT = LOOKA.CELL_PACK_COUNT,
            A.FORECAST_INFO_BIZ_TYPE        = LOOKA.BIZ_TYPE;

    -- n_merge_count := SQL%ROWCOUNT;

    --------------------------------------------------------------------------------------------◇◇◇◇
    --                                                  DM_PLN_BP_FCST_REPORT_C 테이블 DELETE (START)
    --------------------------------------------------------------------------------------------◇◇◇◇
    --BEGIN

        ---- DELETE COUNT 확인
        --SET @n_delete_count =  (SELECT COUNT(division_id)  FROM SCM_MGR.DM_PLN_BP_FCST_REPORT_C A
        --						WHERE (
        --								SELECT count(1)
        --									FROM GT_0044_RESULTS_MST M
        --									where M.active_flag		= 'D'
        --								) > 0)

        ----  select * from GT_0044_RESULTS_MST
        --DELETE
        --FROM SCM_MGR.DM_PLN_BP_FCST_REPORT_C
        --WHERE (
        --		SELECT count(1)
        --			FROM GT_0044_RESULTS_MST M
        --			where M.active_flag		= 'D'
        --				and DATA_TYPE = '2'
        --				and DM_PLN_BP_FCST_REPORT_C.division_id		= M.division_id
        --				and DM_PLN_BP_FCST_REPORT_C.version_no		= M.version_no
        --				and DM_PLN_BP_FCST_REPORT_C.department_id	= M.department_id
        --				--and DM_PLN_BP_FCST_REPORT_C.department_name	= M.department_name
        --				and DM_PLN_BP_FCST_REPORT_C.dept_id			= M.dept_id
        --				--and DM_PLN_BP_FCST_REPORT_C.dept_name		= M.dept_name
        --				and DM_PLN_BP_FCST_REPORT_C.end_cust_report	= M.end_cust_report
        --				and DM_PLN_BP_FCST_REPORT_C.cust_report		= M.cust_report
        --				and DM_PLN_BP_FCST_REPORT_C.product_group	= M.product_group

        --				and NVL(DM_PLN_BP_FCST_REPORT_C.project_code	,'')	= M.project_code
        --				and NVL(DM_PLN_BP_FCST_REPORT_C.scm_site_id	,'')	= M.scm_site_id
        --				and NVL(DM_PLN_BP_FCST_REPORT_C.dom_exp		,'')	= M.dom_exp
        --				and NVL(DM_PLN_BP_FCST_REPORT_C.fcst_type	,'')	= M.fcst_type
        --				and NVL(DM_PLN_BP_FCST_REPORT_C.incoterms	,'')	= M.incoterms
        --				and NVL(DM_PLN_BP_FCST_REPORT_C.

        --				and DM_PLN_BP_FCST_REPORT_C.item_id			= M.item_id
        --				and DM_PLN_BP_FCST_REPORT_C.currency	    = M.currency			-- 20190822
        --				and DM_PLN_BP_FCST_REPORT_C.company_id	    = M.company_id			-- 20200123
        --				and DM_PLN_BP_FCST_REPORT_C.measure			= M.measure
        --				and DM_PLN_BP_FCST_REPORT_C.yyyymm			= SUBSTR(M.yyyymmdd,1,6)
        --		) > 0;
    --------------------------------------------------------------------------------------------◇◇◇◇
    --                                                  DM_PLN_BP_FCST_C 테이블 DELETE (END)
    --------------------------------------------------------------------------------------------◇◇◇◇

    --------------------------------------------------------------------------------------------◇◇◇◇
    --                                          DM_PLN_BP_FCST_C 테이블 UPDATE, INSERT (START)
    --------------------------------------------------------------------------------------------◇◇◇◇
        -- INSERT COUNT 확인
        --SET n_insert_count = ( SELECT count(M.division_id)
        --							FROM GT_0044_RESULTS_MST M
        --								where M.active_flag      <> 'D' )

        --			MERGE INTO SCM_MGR.DM_PLN_BP_FCST_REPORT_C A
        --			USING (
        --					SELECT *
        --						FROM GT_0044_RESULTS_MST M
        --							where M.active_flag      <> 'D'
        --				  ) B
        --			ON(
        --						A.division_id		 = B.division_id
        --				AND	    A.version_no		 = B.version_no
        --				AND	    A.department_id		 = B.department_id
        --				--AND	    A.department_name	 = B.department_name
        --				AND	    A.dept_id			 = B.dept_id
        --				--AND	    A.dept_name			 = B.dept_name
        --				AND	    A.end_cust_report	 = B.end_cust_report
        --				AND	    A.cust_report		 = B.cust_report
        --				AND	    A.product_group		 = B.product_group

        --				AND	    NVL(A.project_code	,'')	 = B.project_code
        --				AND	    NVL(A.scm_site_id	,'')	 = B.scm_site_id
        --				AND	    NVL(A.dom_exp		,'')	 = B.dom_exp
        --				AND	    NVL(A.fcst_type		,'')	 = B.fcst_type
        --				AND	    NVL(A.incoterms		,'')	 = B.incoterms

        --				AND	    A.item_id			 = B.item_id
        --				AND	    A.currency			 = B.currency				-- 20190822
        --				AND	    A.company_id		 = B.company_id				-- 20200123
        --				AND	    A.measure			 = B.measure
        --				AND	    A.yyyymm			 = SUBSTR(B.yyyymmdd,1,6)
        --				AND		a.DATA_TYPE = '2'
        --			  )
        --			WHEN MATCHED THEN
        --				 UPDATE SET
        --							 A.QTY				= B.QTY
        --							,A.last_updated_by	= B.created_by
        --							,A.last_update_date	= SYSDATE
        --
        --			WHEN NOT MATCHED THEN

        --				 INSERT (
        --						   DATA_TYPE
        --						  ,division_id
        --						  ,version_no
        --						  ,cutoff_type
        --						  ,cutoff_yyyymmdd
        --						  ,department_id
        --						  ,department_name
        --						  ,dept_id
        --						  ,dept_name
        --						  ,end_cust_report
        --						  ,cust_report
        --						  ,product_group
        --						  ,project_code
        --						  ,scm_site_id
        --						  ,dom_exp
        --						  ,fcst_type
        --						  ,incoterms
        --						  ,plant_site_id

        --						  ,item_id
        --						  ,measure
        --						  ,yyyymm
        --						  ,currency
        --						  ,company_id
        --						  ,qty
        --						  ,created_by
        --						  ,CREATION_DATE
        --						  ,LAST_UPDATED_BY
        --						  ,LAST_UPDATE_DATE
        --						  ,ATTRIBUTE1
        --						  ,ATTRIBUTE2
        --						  ,ATTRIBUTE3
        --						  ,ATTRIBUTE4
        --						  ,ATTRIBUTE5
        --						)
        --				 VALUES (   '2'
        --						   ,B.division_id
        --						   ,B.version_no
        --						   ,B.cutoff_type
        --						   ,B.cutoff_yyyymmdd
        --						   ,B.department_id
        --						   ,B.department_name
        --						   ,B.dept_id
        --						   ,B.dept_name
        --						   ,B.end_cust_report
        --						   ,B.cust_report
        --						   ,B.product_group
        --							,''  --project_code
        --							,''	 --scm_site_id
        --							,''	 --dom_exp
        --							,''	 --fcst_type
        --							,''	 --incoterms
        --							,''	 --plant_site_id
        --						   ,B.item_id
        --						   ,B.measure
        --						   ,SUBSTR(B.yyyymmdd,1,6)
        --						   ,B.currency
        --						   ,B.company_id
        --						   ,B.qty
        --						   ,B.CREATED_BY
        --						   ,SYSDATE
        --						   ,B.CREATED_BY
        --						   ,SYSDATE
        --						   ,'기타','',NULL,NULL,NULL
        --						);

    --END
    --------------------------------------------------------------------------------------------◇◇◇◇
    --                                          DM_PLN_BP_FCST_REPORT_C 테이블 UPDATE, INSERT (END)
    --------------------------------------------------------------------------------------------◇◇◇◇


    -- UPDATE 후에 전송처리를 다시 한다.
    BEGIN
        SELECT 1
        INTO   v_exists
        FROM   DUAL
        WHERE  EXISTS (
            SELECT DIVISION_ID
            FROM   SCM_MGR.DM_MDF_VERSION
            WHERE  DIVISION_ID = v_division_id
            AND    VERSION_NO  = v_version_no
            AND    SEND_YN     = 'Y'
        );
        /* TODO 26.03.23
        EXECUTE IMMEDIATE
            'BEGIN SCM_MGR.DMF0044_MOBILE_REPORT_CREATE(:1, :2, :3, :4, :5); END;'
            USING v_division_id, v_version_no, v_cutoff_type, 'T', P_CREATED_BY;
        */

    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            NULL; -- SEND_YN = 'Y' 데이터 없으면 전송 처리 스킵
    END;

    -- 트랜잭션 (COMMIT) - 프로시저 종료 직전 1회
    COMMIT;

    -- 수행결과 성공여부 DISPLAY
    N_LOG_COUNT := n_merge_count;

    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;

    -- 종료 LOG
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure @@@##########';
    V_DESCRIPTION := 'input_count: ' || TO_CHAR(n_input_count);
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

EXCEPTION
    WHEN OTHERS THEN
        -- 1) 트랜잭션이 있으면 ROLLBACK
        ROLLBACK;

        -- 2) 에러 정보 캡처
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_ACTIVE_FLAG'     VALUE P_ACTIVE_FLAG,
            'P_DIVISION_ID'     VALUE P_DIVISION_ID,
            'P_VERSION_NO'      VALUE P_VERSION_NO,
            'P_CUTOFF_TYPE'     VALUE P_CUTOFF_TYPE,
            'P_CUTOFF_YYYYMMDD' VALUE P_CUTOFF_YYYYMMDD,
            'P_DEPARTMENT_ID'   VALUE P_DEPARTMENT_ID,
            'P_DEPARTMENT_NAME' VALUE P_DEPARTMENT_NAME,
            'P_DEPT_ID'         VALUE P_DEPT_ID,
            'P_DEPT_NAME'       VALUE P_DEPT_NAME,
            'P_END_CUST_REPORT' VALUE P_END_CUST_REPORT,
            'P_CUST_REPORT'     VALUE P_CUST_REPORT,
            'P_PRODUCT_GROUP'   VALUE P_PRODUCT_GROUP,
            'P_ITEM_ID'         VALUE P_ITEM_ID,
            'P_MEASURE'         VALUE P_MEASURE,
            'P_YYYYMMDD'        VALUE P_YYYYMMDD,
            'P_CURRENCY'        VALUE P_CURRENCY,
            'P_COMPANY_ID'      VALUE P_COMPANY_ID,
            'P_QTY'             VALUE P_QTY,
            'P_CREATED_BY'      VALUE P_CREATED_BY,
            'P_CELL_MODEL_INFO' VALUE P_CELL_MODEL_INFO,
            'P_CELL_MODEL'      VALUE P_CELL_MODEL
        );
        V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        -- 3) 에러 로그 기록
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                $$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE,
                V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        -- 4) 에러 전파 (O_RESULT_CURSOR 미오픈)
        RAISE_APPLICATION_ERROR(-20001,
            '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0044_SAVE_SALES_PLAN_REPORT_C;