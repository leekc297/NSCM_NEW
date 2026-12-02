PROCEDURE P_DMF0021_01_SAVE_DM_PLN_SALES_PLAN_ALL
(
    P_ACTIVE_FLAG         IN VARCHAR2,
    P_DIVISION_ID         IN VARCHAR2,
    P_PROJECT_CODE        IN VARCHAR2,
    P_SCM_SITE_ID         IN VARCHAR2,
    P_PLANT_SITE_ID       IN VARCHAR2,
    P_ITEM_ID             IN VARCHAR2,
    P_DOM_EXP             IN VARCHAR2,
    P_FCST_TYPE           IN VARCHAR2,
    P_INCOTERMS           IN VARCHAR2,
    P_MEASURE             IN VARCHAR2,
    P_YYYYMMDD            IN VARCHAR2,
    P_QTY                 IN VARCHAR2,
    P_CURRENCY            IN VARCHAR2,
    P_CREATED_BY          IN VARCHAR2,
    P_LAST_UPDATED_BY     IN VARCHAR2,
    P_TEXT                IN VARCHAR2,
    P_DEPT_ID             IN VARCHAR2,  --[PJ2024-50611] 부서ID추가
    P_CELL_PROD_SITE_ID   IN VARCHAR2,  --[PJ2025-50017] CELL_PROD_SITE_ID 추가
    O_RESULT_CURSOR       OUT SYS_REFCURSOR
)
/*========================================================================================================================
 * Program ID   : DMF0021_SAVE_DM_PLN_SALES_PLAN_ALL
 * Description  : SALES PLAN SAVE 버튼 클릭시 실행 프로시져 ('DM_PLN_SALES_PLAN' TABLE INSERT/UPDATE/DELETE)
 * Program History
 *========================================================================================================================
 *   Date       In Charge      Description
 *========================================================================================================================
 * 2018.03.12   KHSONG      Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018.06.14	KHSOMG		40 DIVISION 조건 추가
 * 2021.05.13	P.C.I		[PJ20209642R] DM_MST_EXCHANGE_RATE_C에 CURRENCY = 'KRW' 조건 추가
 * 2021.08.31	hwi1993		[C20210830-000508] [ESS영업관리팀] GSCM Sales Plan창 입력 가능 최대값 수정 요청의 건
 * 2021.11.03	ROSIA27		[PJ20209643] SALES PLAN속도 개선
 * 2021.11.03	ROSIA27		[PJ20209643] SALES PLAN속도 개선. 323라인 DELETE 구문 변경
 * 2021.12.22	rosia27		[C20211220-000276]Sales Plan, Sales Monitoring - 색상 수정 필요
 * 2024.04.04   KCW3408     Sales Plan 관련 자동사업부 기타 매출 추가(속도개선)
 * 2024.04.16   KCW3408     이동계획 기타매출 추가 요건(TEXT추가)
 * 2024.11.05	KJJ			[PJ2024-50611] 소형사업부 Sales Plan 기타매출 입력 추가
 * 2024.11.27	KJJ			[PJ2024-50611] 소형사업부 Sales Plan Catch Up 입력 추가
 * 2024.12.12	KJJ			[PJ2024-50611] 기타매출, Catch Up 테이블 분리
 * 2025.02.13	JSSBAE		[E20250211-000653]_[Sales Plan] ETC 매출 입력 에러 확인 요청
 * 2025.03.12   dsiol		[PJ2025-50017]LGES SCM DM 소형사업부 매출계획 동기화 개선 : CELL_PROD_SITE_ID 추가, 주요 테이블 변경
 * 2025.04.04   JSSBAE		[E20250401-000548] SMS 선감지 대상 정리
 * 2025.05.07   dsiol	    [PJ2025-50017] 프로젝트와 관련한 각종 주석 추가 작성 및 임시테이블 명칭 변경
 * 2025.05.20   JSSBAE	    [E20250520-000572]_Sales Plan 데이터 Validation 로직 변경
 * 2025.06.02   KANG.H.J	[PJ2025-50188] SALES_PLAN 추가 및 수정시 ATTRIBUTE2(FROM_SITE_ID) 데이터 생성
 * 2025.06.12   KANG.H.J	[PJ2025-50188] 임시테이블 FROM_SITE_ID 추가 관리
 * 2025.06.20   JSSBAE	    [E20250520-000605]_[영업.마케팅PI] Sales Plan - ETC Data 'Monthly' 입력 Bucket 기능 수정 요청
 * 2025.10.03	JSSBAE		[E20250919-001699]_N-ERP 3차 Roll-in 관련 DM Incoterms 전환 대응 건
 * 2025.11.17	JSSBAE		[E20251027-000091]_Sales Plan UI RTF 간편조정 시 RTF_SYS_RP, RTF_SCP 데이터 동기화
 * 2026.03.17   jcnam       [PJ20264226] NextSCM Pilot 설계 및 개발
 * 2026.04.02	JSSBAE		[E20260331-000648]_[자동차 SCM] 자동차사업부 '기준수요'기능 중 'RTF수정기능'만 우선 적용 요청 건
 * 2026.05.07	JSSBAE		[E20260507-000749]_자동차 RTF수정 오류 현상
 * 2026.05.12	JSSBAE		[E20260512-000502]_자동차 사업부 Cell Prod Site ID
 * 2026.07.08	JSSBAE		[E20260708-001170]_Sales Plan UI RTF 수정 로직 개선
 * 2026.10.12   POJ          원장 변경 뒤 통계 수집 삭제 · 전달값 빈 자리 유지 분해 14개 · N/A 변환을 From Site 채움 앞으로 이동 · 센티널(생산지 · Customs Handbook · Incoterms · Text · 키 비교 '/', Cell Prod Site AS-IS '-') · 센티널 원본 주석 정리
 * 2026.11.11   POJ          RTF 판가 확인(MSG00462)을 82 사업부만 수행 — 82 외 사업부는 판가 확인 안 함(PI요청)
 ========================================================================================================================*/
AS
    --=============================================================================================================
    -- 스플릿관련 변수
    --=============================================================================================================
    v_active_flag         VARCHAR2(4000 CHAR);
    v_division_id_val     VARCHAR2(4000 CHAR);
    v_project_code_val    VARCHAR2(4000 CHAR);
    v_scm_site_id_val     VARCHAR2(4000 CHAR);
    v_plant_site_id_val   VARCHAR2(4000 CHAR);
    v_item_id_val         VARCHAR2(4000 CHAR);
    v_dom_exp_val         VARCHAR2(4000 CHAR);
    v_fcst_type_val       VARCHAR2(4000 CHAR);
    v_incoterms_val       VARCHAR2(4000 CHAR);
    v_measure_val         VARCHAR2(4000 CHAR);
    v_wyyyymmdd           VARCHAR2(4000 CHAR);
    v_yyyymmdd_val        VARCHAR2(8 CHAR);
    v_currency_val        VARCHAR2(4000 CHAR);
    v_qty_val             NUMBER(30,10);
    v_created_by_val      VARCHAR2(4000 CHAR);
    v_last_updated_by_val VARCHAR2(4000 CHAR);
    v_text_val            VARCHAR2(4000 CHAR);
    v_dept_id_val         VARCHAR2(4000 CHAR);
    v_cell_prod_val       VARCHAR2(4000 CHAR);
    v_bucket_val          VARCHAR2(10 CHAR);
    v_weeknumber          VARCHAR2(2 CHAR);
    v_yyyy                VARCHAR2(4 CHAR);
    v_yyyymm              VARCHAR2(6 CHAR);
    v_max_cnt             PLS_INTEGER := 0;
    -- FCST_TYPE 룩업
    T_FCST_TYPE           T_STR_TAB := T_STR_TAB();
    --=============================================================================================================
    -- LOG 용 변수 설정
    --=============================================================================================================
    v_log_type            VARCHAR2(30 CHAR);
    n_log_count           PLS_INTEGER := 0;
    v_log_message         VARCHAR2(1000 CHAR);
    v_description         VARCHAR2(4000 CHAR);
    d_event_date          DATE;
    n_del_count           PLS_INTEGER := 0;
    n_insert_count        PLS_INTEGER := 0;
    n_event_count         PLS_INTEGER := 0;
    --=============================================================================================================
    -- VALIDATION 변수
    --=============================================================================================================
    V_S_VALIDATION        VARCHAR2(4000 CHAR) := NULL;
    V_S_CODE              VARCHAR2(50 CHAR)   := NULL;
    --=============================================================================================================
    -- VERSION 변수
    --=============================================================================================================
    v_max_mf_w_version    VARCHAR2(100 CHAR);
    v_max_mf_w_yyyymmdd   VARCHAR2(8 CHAR);
    v_max_sf_w_version    VARCHAR2(100 CHAR);
    v_max_sf_w_yyyymmdd   VARCHAR2(8 CHAR);
    v_cutoff_start        VARCHAR2(8 CHAR);
    v_cutoff_end          VARCHAR2(8 CHAR);
    --=============================================================================================================
    -- EXCEPTION 변수
    --=============================================================================================================
    V_PROC_INPUT          VARCHAR2(4000 CHAR);
    V_BACKTRACE           VARCHAR2(4000 CHAR);
    V_SQL_CODE            VARCHAR2(100 CHAR);
    V_SQL_ERRMSG          VARCHAR2(1000 CHAR);
    V_CNT                 NUMBER;
BEGIN
    --[E20260806-DS2] GT/GTT 사용 SP 표준 — 클라우드 optimizer_dynamic_sampling=0 방어 (2026-08-06 사용자 지시)
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';
    --=============================================================================================================
    -- GTT TRUNCATE
    --=============================================================================================================
    DELETE FROM SCM_MGR.GT_F021_SALES_PLAN;
    DELETE FROM SCM_MGR.GT_F021_SALES_PLAN_LOC;
    DELETE FROM SCM_MGR.GT_F021_SALES_PLAN_RTF;
    DELETE FROM SCM_MGR.GT_F021_DATA_DUP;
    DELETE FROM SCM_MGR.GT_F021_PRICE_RTF_SYS_RP;
    DELETE FROM SCM_MGR.GT_F021_SALES_PLAN_INSERT;
    -- 당주 월요일 관련 날짜 미리 계산
--    v_cutoff_start := TO_CHAR(TRUNC(SYSDATE, 'IW') - 7, 'YYYYMMDD');
--    v_cutoff_end   := TO_CHAR(TRUNC(SYSDATE, 'IW'), 'YYYYMMDD');
    v_cutoff_start := TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD');
    v_cutoff_end   := TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON'), 'YYYYMMDD');
    --=============================================================================================================
    -- 시작 LOG
    --=============================================================================================================
    v_log_type    := 'START';
    v_log_message := '########## Start of procedure ##########';
    v_description := '';
    d_event_date  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
    --=============================================================================================================
    -- '^' 구분자 파싱 → GT_F021_SALES_PLAN INSERT (PL/SQL FOR LOOP)
    -- MSSQL WHILE 루프 내부에 날짜변환(M_bucket→월말일/01일, W_bucket→IIF+CALENDAR조회) 로직이 있어
    -- 단순 REGEXP INSERT 불가 → 행별 루프 처리
    --=============================================================================================================
    v_max_cnt := REGEXP_COUNT(P_DIVISION_ID, '\^') + 1;
    FOR i IN 1..v_max_cnt LOOP
        -- 2026.10.12 POJ 전달값 분해식 14개를 빈 값 자리 유지 분해로 변경(AS-IS '^' 한 칸씩 자르기 · 여러 행 저장 시 칸 밀림 방지) (START)
        -- v_active_flag         := TRIM(REGEXP_SUBSTR(P_ACTIVE_FLAG,       '[^\^]+', 1, i));
        -- v_division_id_val     := TRIM(REGEXP_SUBSTR(P_DIVISION_ID,       '[^\^]+', 1, i));
        -- v_project_code_val    := TRIM(REGEXP_SUBSTR(P_PROJECT_CODE,      '[^\^]+', 1, i));
        -- v_scm_site_id_val     := TRIM(REGEXP_SUBSTR(P_SCM_SITE_ID,      '[^\^]+', 1, i));
        -- v_plant_site_id_val   := TRIM(REGEXP_SUBSTR(P_PLANT_SITE_ID,    '[^\^]+', 1, i));
        -- v_item_id_val         := TRIM(REGEXP_SUBSTR(P_ITEM_ID,          '[^\^]+', 1, i));
        -- v_fcst_type_val       := TRIM(REGEXP_SUBSTR(P_FCST_TYPE,        '[^\^]+', 1, i));
        -- v_measure_val         := TRIM(REGEXP_SUBSTR(P_MEASURE,          '[^\^]+', 1, i));
        -- v_wyyyymmdd           := TRIM(REGEXP_SUBSTR(P_YYYYMMDD,         '[^\^]+', 1, i));
        -- v_currency_val        := TRIM(REGEXP_SUBSTR(P_CURRENCY,         '[^\^]+', 1, i));
        -- v_qty_val             := TO_NUMBER(TRIM(REGEXP_SUBSTR(P_QTY,    '[^\^]+', 1, i)));
        -- v_created_by_val      := TRIM(REGEXP_SUBSTR(P_CREATED_BY,       '[^\^]+', 1, i));
        -- v_last_updated_by_val := TRIM(REGEXP_SUBSTR(P_LAST_UPDATED_BY,  '[^\^]+', 1, i));
        -- v_dept_id_val         := TRIM(REGEXP_SUBSTR(P_DEPT_ID,          '[^\^]+', 1, i));
        v_active_flag         := TRIM(REGEXP_SUBSTR(P_ACTIVE_FLAG || '^',       '(.*?)\^', 1, i, 'n', 1));
        v_division_id_val     := TRIM(REGEXP_SUBSTR(P_DIVISION_ID || '^',       '(.*?)\^', 1, i, 'n', 1));
        v_project_code_val    := TRIM(REGEXP_SUBSTR(P_PROJECT_CODE || '^',      '(.*?)\^', 1, i, 'n', 1));
        v_scm_site_id_val     := TRIM(REGEXP_SUBSTR(P_SCM_SITE_ID || '^',      '(.*?)\^', 1, i, 'n', 1));
        v_plant_site_id_val   := TRIM(REGEXP_SUBSTR(P_PLANT_SITE_ID || '^',    '(.*?)\^', 1, i, 'n', 1));
        IF v_plant_site_id_val IS NULL OR TRIM(REPLACE(v_plant_site_id_val, CHR(0), ' ')) IS NULL THEN   -- 2026.10.12 POJ 생산지 빈 값만 / 로 정규화('-'·'--' 변환 삭제 · AS-IS 대체 없음) · 원본 주석 정리
            v_plant_site_id_val := '/';   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경(AS-IS 대체 없음 · NOT NULL 칸)
        END IF;
        v_item_id_val         := TRIM(REGEXP_SUBSTR(P_ITEM_ID || '^',          '(.*?)\^', 1, i, 'n', 1));
        v_dom_exp_val         := NVL(TRIM(REGEXP_SUBSTR(P_DOM_EXP          || '^', '(.*?)\^', 1, i, 'n', 1)), '/');   -- 2026.10.12 POJ 빈 값 대체값 / 로 변경(AS-IS 빈 문자 · NOT NULL 칸) · 원본 주석 정리
        v_fcst_type_val       := TRIM(REGEXP_SUBSTR(P_FCST_TYPE || '^',        '(.*?)\^', 1, i, 'n', 1));
        v_incoterms_val       := NVL(TRIM(REGEXP_SUBSTR(P_INCOTERMS        || '^', '(.*?)\^', 1, i, 'n', 1)), '/');   -- 2026.10.12 POJ 빈 값 대체값 / 로 변경(AS-IS 빈 문자 · NOT NULL 칸) · 원본 주석 정리
        v_measure_val         := TRIM(REGEXP_SUBSTR(P_MEASURE || '^',          '(.*?)\^', 1, i, 'n', 1));
        v_wyyyymmdd           := TRIM(REGEXP_SUBSTR(P_YYYYMMDD || '^',         '(.*?)\^', 1, i, 'n', 1));
        v_currency_val        := TRIM(REGEXP_SUBSTR(P_CURRENCY || '^',         '(.*?)\^', 1, i, 'n', 1));
        v_qty_val             := TO_NUMBER(TRIM(REGEXP_SUBSTR(P_QTY || '^',    '(.*?)\^', 1, i, 'n', 1)));
        v_created_by_val      := TRIM(REGEXP_SUBSTR(P_CREATED_BY || '^',       '(.*?)\^', 1, i, 'n', 1));
        v_last_updated_by_val := TRIM(REGEXP_SUBSTR(P_LAST_UPDATED_BY || '^',  '(.*?)\^', 1, i, 'n', 1));
        v_text_val            := NVL(TRIM(REGEXP_SUBSTR(P_TEXT             || '^', '(.*?)\^', 1, i, 'n', 1)), '/');   -- 2026.10.12 POJ 빈 값 대체값 / 로 변경(AS-IS 빈 문자 · NOT NULL 칸) · 원본 주석 정리
        v_dept_id_val         := TRIM(REGEXP_SUBSTR(P_DEPT_ID || '^',          '(.*?)\^', 1, i, 'n', 1));
        -- 2026.10.12 POJ 전달값 분해식 14개를 빈 값 자리 유지 분해로 변경(AS-IS '^' 한 칸씩 자르기 · 여러 행 저장 시 칸 밀림 방지) (END)
--        v_cell_prod_val       := TRIM(REGEXP_SUBSTR(P_CELL_PROD_SITE_ID,'[^\^]+', 1, i));
        v_cell_prod_val := NVL(TRIM(REGEXP_SUBSTR(P_CELL_PROD_SITE_ID || '^', '(.*?)\^', 1, i, 'n', 1)), '-');
        -- Bucket 구분: 첫글자
        v_bucket_val := SUBSTR(v_wyyyymmdd, 1, 1);
        v_weeknumber := SUBSTR(v_wyyyymmdd, -2);
        v_yyyy       := SUBSTR(v_wyyyymmdd, 3, 4);
        v_yyyymm     := SUBSTR(v_wyyyymmdd, 3, 6);
        -- 날짜 변환 로직
        IF v_bucket_val = 'M' THEN
            --[E20250520-000605]_40사업부 + ETC → 달의 마지막 날
            IF v_division_id_val = '40' AND v_fcst_type_val = 'ETC' THEN
                SELECT v_yyyymm || MAX(CALENDAR_DAY)
                INTO   v_yyyymmdd_val
                FROM   SCM_SYS_CALENDAR_M
                WHERE  BASIS_YYYYMM = v_yyyymm;
            ELSE
                v_yyyymmdd_val := v_yyyymm || '01';
            END IF;
        ELSE
            IF SUBSTR(v_yyyymm, 5, 2) <> '12' THEN
                SELECT CASE WHEN MIN(A.BASIS_YYYYMM) = MAX(A.BASIS_YYYYMM) THEN MIN(A.BASIS_YYYYMMDD)
                            WHEN v_yyyymm = MIN(A.BASIS_YYYYMM) THEN MIN(A.BASIS_YYYYMMDD)
                            ELSE MAX(A.BASIS_YYYYMM) || '01'
                       END
                INTO   v_yyyymmdd_val
                FROM   SCM_SYS_CALENDAR_M A
                WHERE  A.CALENDAR_YYYY = v_yyyy
                AND    A.ISO_WEEK      = v_weeknumber;
            ELSE
                SELECT CASE WHEN MIN(A.BASIS_YYYYMM) = MAX(A.BASIS_YYYYMM) THEN MIN(A.BASIS_YYYYMMDD)
                            WHEN v_yyyymm = MIN(A.BASIS_YYYYMM) THEN MIN(A.BASIS_YYYYMMDD)
                            ELSE MAX(A.BASIS_YYYYMM) || '01'
                       END
                INTO   v_yyyymmdd_val
                FROM   SCM_SYS_CALENDAR_M A
                WHERE  A.CALENDAR_YYYY = v_yyyy
                AND    A.ISO_WEEK      = v_weeknumber
                AND    A.BASIS_YYYYMM  = v_yyyymm;
            END IF;
        END IF;
        INSERT INTO GT_F021_SALES_PLAN
        (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
         V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE,
         V_YYYYMMDD, V_CURRENCY, V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY,
         V_TEXT, V_DEPT_ID, V_BUCKET, V_CELL_PROD_SITE_ID)
        VALUES
        (v_active_flag, v_division_id_val, v_project_code_val, v_scm_site_id_val, v_plant_site_id_val,
         v_item_id_val, v_dom_exp_val, v_fcst_type_val, v_incoterms_val, v_measure_val,
         v_yyyymmdd_val, v_currency_val, v_qty_val, v_created_by_val, v_last_updated_by_val,
         v_text_val, v_dept_id_val, v_bucket_val, v_cell_prod_val);
    END LOOP;
    --COMMIT;
    -- 2026.10.12 POJ Cell Prod Site N/A → '-' 변환을 From Site 채움 앞으로 이동(AS-IS 행마다 변환 뒤 다음 채움에 반영) (START)
    --[E20260512-000502]_CELL_PROD_SITE_ID가 N/A인 건은 '-'에 대한 값이므로 UPDATE 쳐준다
    UPDATE GT_F021_SALES_PLAN
       SET V_CELL_PROD_SITE_ID = '-'
     WHERE V_CELL_PROD_SITE_ID = 'N/A';
    -- 2026.10.12 POJ Cell Prod Site N/A → '-' 변환 이동 (END)
   --=============================================================================================================
    -- [PJ2025-50188] FROM_SITE_ID 업데이트
    --=============================================================================================================
    MERGE INTO GT_F021_SALES_PLAN A
    USING (
        SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP
             , FCST_TYPE, INCOTERMS, MEASURE
             , CASE WHEN PLANT_SITE_ID IS NULL OR TRIM(REPLACE(PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE PLANT_SITE_ID END AS PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
             , CELL_PROD_SITE_ID
             , MAX(ATTRIBUTE2) AS FROM_SITE_ID
        FROM   DM_PLN_SALES_PLAN
        WHERE  DIVISION_ID = v_division_id_val
        AND    MEASURE     = 'RTF_SYS_RP'
        AND    YYYYMMDD   >= v_cutoff_start
        AND    ATTRIBUTE2 IS NOT NULL
        GROUP BY DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP
               , FCST_TYPE, INCOTERMS, MEASURE
               , CASE WHEN PLANT_SITE_ID IS NULL OR TRIM(REPLACE(PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE PLANT_SITE_ID END   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
               , CELL_PROD_SITE_ID
    ) B
    ON (    A.V_DIVISION_ID      = B.DIVISION_ID
        AND A.V_PROJECT_CODE     = B.PROJECT_CODE
        AND A.V_SCM_SITE_ID      = B.SCM_SITE_ID
        AND A.V_PLANT_SITE_ID 	 = B.PLANT_SITE_ID
        AND A.V_ITEM_ID          = B.ITEM_ID
        AND A.V_DOM_EXP          = B.DOM_EXP
        AND A.V_FCST_TYPE        = B.FCST_TYPE
        AND A.V_INCOTERMS        = B.INCOTERMS
        AND A.V_MEASURE          = B.MEASURE
        AND A.V_CELL_PROD_SITE_ID = B.CELL_PROD_SITE_ID
    )
    WHEN MATCHED THEN UPDATE SET A.V_FROM_SITE_ID = B.FROM_SITE_ID;
    -- 2026.10.12 POJ From Site 채움 앞으로 옮긴 원래 자리 (START)
    ----[E20260512-000502]_CELL_PROD_SITE_ID가 N/A인 건은 '-'에 대한 값이므로 UPDATE 쳐준다 (START)
    ---- [2026-09-22 / POJ] AS-IS 585~588줄 — TO-BE 에 이 단계가 없어 새로 넣는다
    --UPDATE SCM_MGR.GT_F021_SALES_PLAN
       --SET V_CELL_PROD_SITE_ID = '-'
     --WHERE V_CELL_PROD_SITE_ID = 'N/A';
    ----[E20260512-000502]_CELL_PROD_SITE_ID가 N/A인 건은 '-'에 대한 값이므로 UPDATE 쳐준다 (END)
    -- 2026.10.12 POJ From Site 채움 앞으로 옮긴 원래 자리 (END)
    --COMMIT;
    --=============================================================================================================
    -- GTT 통계 수집
    --=============================================================================================================
    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_F021_SALES_PLAN',
        ESTIMATE_PERCENT => DBMS_STATS.AUTO_SAMPLE_SIZE, METHOD_OPT => 'FOR ALL COLUMNS SIZE 1', NO_INVALIDATE => FALSE);
    --=============================================================================================================
    -- 저장 데이터 유형 별로 GTT 분리
    --=============================================================================================================
    INSERT INTO GT_F021_SALES_PLAN_LOC SELECT * FROM GT_F021_SALES_PLAN WHERE V_MEASURE = 'SalesAmt_LOC';
    INSERT INTO GT_F021_SALES_PLAN_RTF SELECT * FROM GT_F021_SALES_PLAN WHERE V_MEASURE = 'RTF_SYS_RP';
    --[E20251027-000091]_RTF_SYS_RP 메져로 RTF_SCP, RTF 생성
    INSERT INTO GT_F021_SALES_PLAN_RTF
    SELECT A.V_ACTIVE_FLAG, A.V_DIVISION_ID, A.V_PROJECT_CODE, A.V_SCM_SITE_ID, A.V_PLANT_SITE_ID
         , A.V_ITEM_ID, A.V_DOM_EXP, A.V_FCST_TYPE, A.V_INCOTERMS, B.MEASURE
         , A.V_YYYYMMDD, A.V_CURRENCY, A.V_QTY, A.V_CREATED_BY, A.V_LAST_UPDATED_BY
         , A.V_TEXT, A.V_DEPT_ID, A.V_BUCKET, A.V_CELL_PROD_SITE_ID, A.V_FROM_SITE_ID
    FROM GT_F021_SALES_PLAN_RTF A
    CROSS JOIN (SELECT 'RTF' AS MEASURE FROM DUAL UNION ALL SELECT 'RTF_SCP' FROM DUAL) B
    WHERE A.V_MEASURE = 'RTF_SYS_RP';
    --COMMIT;
    --=============================================================================================================
    -- VALIDATION (START)
    --=============================================================================================================
    -- [E20250919-001699]_Incoterms 데이터 처리 VALID 처리
    BEGIN
        SELECT 1 INTO v_max_cnt FROM DUAL
        WHERE EXISTS (
            SELECT 1 FROM GT_F021_SALES_PLAN R
            WHERE R.V_INCOTERMS IN (
                SELECT OLD_VALUE1 FROM NERP_CONV_MASTER WHERE CODETYPE = 'INCOTERMS_ID' GROUP BY OLD_VALUE1
            )
        );
        v_log_type    := 'INVALID';
        V_S_CODE      := 'MSG00467';
        V_S_VALIDATION := ' ';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
    END;
    -- PROJECT_CODE 유효성 (40사업부 제외)
    BEGIN
        SELECT V_PROJECT_CODE INTO V_S_VALIDATION
        FROM (
            SELECT A.V_PROJECT_CODE
            FROM   GT_F021_SALES_PLAN A
            LEFT OUTER JOIN SCM_MST_PROJECT B
                ON A.V_DIVISION_ID  = B.DIVISION_ID
                AND A.V_PROJECT_CODE = B.PROJECT_CODE
            WHERE A.V_PROJECT_CODE <> 'N'
            AND   A.V_DIVISION_ID  <> '40'
            AND   B.PROJECT_CODE IS NULL
        )
        WHERE ROWNUM = 1;
        v_log_type := 'INVALID';
        V_S_CODE   := 'MSG00457';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_S_VALIDATION := NULL;
    END;
    --[E20250520-000572]_INVALID2, INVALID4 VALIDATION 통합
    INSERT INTO GT_F021_DATA_DUP
    (V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_DOM_EXP,
     V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_PLANT_SITE_ID, V_YYYYMMDD, V_CELL_PROD_SITE_ID)
    SELECT LOC.V_DIVISION_ID, LOC.V_PROJECT_CODE, LOC.V_SCM_SITE_ID, LOC.V_ITEM_ID, LOC.V_DOM_EXP
         , LOC.V_FCST_TYPE, LOC.V_INCOTERMS, LOC.V_MEASURE, LOC.V_PLANT_SITE_ID, LOC.V_YYYYMMDD
         , LOC.V_CELL_PROD_SITE_ID
    FROM   GT_F021_SALES_PLAN_LOC LOC
    INNER JOIN DM_PLN_SALES_ETC_PLAN P
        ON  LOC.V_DIVISION_ID   = P.DIVISION_ID
        AND LOC.V_PROJECT_CODE  = P.PROJECT_CODE
        AND LOC.V_SCM_SITE_ID   = P.SCM_SITE_ID
        AND LOC.V_ITEM_ID       = P.ITEM_ID
        AND LOC.V_DOM_EXP       = P.DOM_EXP
        AND LOC.V_FCST_TYPE     = P.FCST_TYPE
        AND LOC.V_INCOTERMS     = P.INCOTERMS
        AND LOC.V_MEASURE       = P.MEASURE
        AND LOC.V_PLANT_SITE_ID = CASE WHEN P.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(P.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE P.PLANT_SITE_ID END   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
        AND LOC.V_YYYYMMDD      = P.YYYYMMDD
        AND LOC.V_TEXT           = P.REMARK_TEXT
    WHERE LOC.V_ACTIVE_FLAG = 'I'
    UNION ALL
    SELECT RTF.V_DIVISION_ID, RTF.V_PROJECT_CODE, RTF.V_SCM_SITE_ID, RTF.V_ITEM_ID, RTF.V_DOM_EXP
         , RTF.V_FCST_TYPE, RTF.V_INCOTERMS, RTF.V_MEASURE, RTF.V_PLANT_SITE_ID, RTF.V_YYYYMMDD
         , RTF.V_CELL_PROD_SITE_ID
    FROM   GT_F021_SALES_PLAN_RTF RTF
    INNER JOIN DM_PLN_SALES_PLAN P
        ON  RTF.V_DIVISION_ID       = P.DIVISION_ID
        AND RTF.V_PROJECT_CODE      = P.PROJECT_CODE
        AND RTF.V_SCM_SITE_ID       = P.SCM_SITE_ID
        AND RTF.V_ITEM_ID           = P.ITEM_ID
        AND RTF.V_DOM_EXP           = P.DOM_EXP
        AND RTF.V_FCST_TYPE         = P.FCST_TYPE
        AND RTF.V_INCOTERMS         = P.INCOTERMS
        AND RTF.V_MEASURE           = P.MEASURE
        AND RTF.V_PLANT_SITE_ID = CASE WHEN P.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(P.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE P.PLANT_SITE_ID END   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
        AND RTF.V_YYYYMMDD          = P.YYYYMMDD
        AND RTF.V_CELL_PROD_SITE_ID = P.CELL_PROD_SITE_ID
    WHERE RTF.V_ACTIVE_FLAG = 'I';
    BEGIN
        SELECT CHR(10) || '*Div : ' || NVL(V_DIVISION_ID,'')
             || CHR(10) || CASE WHEN V_DIVISION_ID = '40' THEN '*End Customer : ' ELSE '*Project Code : ' END || NVL(V_PROJECT_CODE,'')
             || CHR(10) || '*Sales Site : '          || NVL(V_SCM_SITE_ID,'')
             || CHR(10) || '*Model : '               || NVL(V_ITEM_ID,'')
             || CHR(10) || '*Customer Handbook : '   || NVL(V_DOM_EXP,'')
             || CHR(10) || '*FCST Type : '           || NVL(V_FCST_TYPE,'')
             || CHR(10) || '*INCOTERMS : '           || NVL(V_INCOTERMS,'')
             || CHR(10) || '*Measure : '             || NVL(V_MEASURE,'')
             || CHR(10) || '*Plant Site : '          || NVL(V_PLANT_SITE_ID,'')
             || CHR(10) || '*YYYYMMDD : '            || NVL(V_YYYYMMDD,'')
             || CHR(10) || '*Cell Prod Site ID : '   || NVL(V_CELL_PROD_SITE_ID,'')
        INTO V_S_VALIDATION
        FROM (SELECT * FROM GT_F021_DATA_DUP ORDER BY V_YYYYMMDD)
        WHERE ROWNUM = 1;
        v_log_type := 'INVALID';
        V_S_CODE   := 'MSG00428';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_S_VALIDATION := NULL;
    END;
    -- Catch_Up 모델 유효성
    BEGIN
        SELECT A.V_ITEM_ID INTO V_S_VALIDATION
        FROM (
            SELECT A.V_ITEM_ID
            FROM   GT_F021_SALES_PLAN A
            LEFT OUTER JOIN SCM_MST_SITE_ITEM B
                ON  A.V_DIVISION_ID  = B.DIVISION_ID
                AND A.V_PROJECT_CODE = B.PROJECT_CODE
                AND A.V_SCM_SITE_ID  = B.SCM_SITE_ID
                AND A.V_ITEM_ID      = B.ITEM_ID
            WHERE A.V_DIVISION_ID = '40'
            AND   A.V_MEASURE     = 'Catch_Up'
            AND   B.ITEM_ID IS NULL
        ) A
        WHERE ROWNUM = 1;
        v_log_type := 'INVALID';
        V_S_CODE   := 'MSG00458';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_S_VALIDATION := NULL;
    END;
    -- Catch_Up 판가 유효성 체크
    SELECT SEGMENT2
    BULK COLLECT INTO T_FCST_TYPE
    FROM   SCM_ADM_LOOKUP_MASTER_DETAIL MST
    WHERE  MST.LOOKUP_TYPE = 'MKT_FCST_VALIDATION_PRICE'
    AND    MST.SEGMENT1    = 'FCST_TYPE'
    AND    VALID_YN        = 'Y';
    BEGIN
        SELECT 1 INTO v_max_cnt FROM DUAL
        WHERE EXISTS (
            SELECT 1 FROM GT_F021_SALES_PLAN TMP
            WHERE TMP.V_DIVISION_ID = '40'
            AND   TMP.V_MEASURE     = 'Catch_Up'
            AND   TMP.V_FCST_TYPE NOT IN (SELECT COLUMN_VALUE FROM TABLE(T_FCST_TYPE))
            AND   NOT EXISTS (
                SELECT 1 FROM DM_PLN_CFM_SELLING_PRICE FP
                WHERE FP.DIVISION_ID               = TMP.V_DIVISION_ID
                AND   FP.PROJECT_CODE              = TMP.V_PROJECT_CODE
                AND   FP.SCM_SITE_ID               = TMP.V_SCM_SITE_ID
                AND   CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = TMP.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                AND   FP.ITEM_ID                   = TMP.V_ITEM_ID
                AND   SUBSTR(FP.YYYYMMDD,1,6)      = SUBSTR(TMP.V_YYYYMMDD,1,6)
                AND   FP.MEASURE                   = 'LOC'
                AND   FP.DOM_EXP                   = TMP.V_DOM_EXP
                AND   FP.FCST_TYPE                 = TMP.V_FCST_TYPE
                AND   FP.INCOTERMS                 = TMP.V_INCOTERMS
                AND   FP.CELL_PROD_SITE_ID         = TMP.V_CELL_PROD_SITE_ID
            )
        );
        v_log_type     := 'INVALID';
        V_S_CODE       := 'MSG00328';
        V_S_VALIDATION := ' ';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
    END;
	---------------------------------------------------------------------------------------------------------------
	--AS-IS [E20260331-000648]_SALES PLAN CUTOFF가 한번도 진행되지 않은 경우에는 RTF를 수정하지 못하게한다. (START)
    --버전 정보가 한건이라도 있는 경우 최종 결과 값은 NO DATA이어야 하고 데이터가 한건도 없는 경우에 1을 RETURN(오)
    --NO DATA인 경우 EXCEPTION문으로 들어가고 다음줄을 실행, 최종 결과 1건이상이면 VALIDATION_FAIL로 이동하여 메시지 리턴
	---------------------------------------------------------------------------------------------------------------
    BEGIN
        SELECT 1 INTO v_max_cnt FROM DUAL
        WHERE EXISTS (
            SELECT 1 FROM GT_F021_SALES_PLAN TMP
            WHERE TMP.V_MEASURE = 'RTF_SYS_RP'
            AND NOT EXISTS (
                SELECT 1 FROM DM_MST_VERSION
				WHERE DIVISION_ID = TMP.V_DIVISION_ID
				AND VERSION_TYPE = 'SP_W'
--				AND YYYYMMDD >= TO_CHAR(TRUNC(SYSDATE, 'IW'),'YYYYMMDD')	--당주 기준으로 월요일에 해당하는 일자
				AND YYYYMMDD >= TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD')	--당주 기준으로 월요일에 해당하는 일자
            )
        );
        v_log_type := 'INVALID'; V_S_CODE := 'MSG00473'; V_S_VALIDATION := ' ';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
    END;
	---------------------------------------------------------------------------------------------------------------
	--AS-IS [E20260331-000648]_SALES PLAN CUTOFF가 한번도 진행되지 않은 경우에는 RTF를 수정하지 못하게한다. (END)
	---------------------------------------------------------------------------------------------------------------
	---------------------------------------------------------------------------------------------------------------
	--AS-IS [E20260331-000648]_룩업에 지정된 시간이 지나면 저장을 하지 못하도록 한다.(START)
	---------------------------------------------------------------------------------------------------------------
    --[RTFGATE 2026-08-12] RTF[R+P] Sales Plan Cutoff 게이트 (통합테스트 1st No.58 ①②)
    --  RTF_SYS_RP 저장 행이 있는데, 그 행 division 에 대해 사용자 보유그룹(AUTHUNION) 매칭 +
    --  시간창 통과 lookup 행이 하나도 없으면 저장 전체 차단 (MSG00704).
    BEGIN
        SELECT 1 INTO v_max_cnt FROM DUAL
        WHERE EXISTS (
            SELECT 1 FROM GT_F021_SALES_PLAN TMP
            WHERE TMP.V_MEASURE = 'RTF_SYS_RP'
            AND EXISTS (
                SELECT 1
                FROM   SCM_ADM_LOOKUP_MASTER_DETAIL B
                WHERE  B.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
                AND    B.VALID_YN    = 'Y'
                AND    B.SEGMENT2    = 'DMF0021'
                AND    B.SEGMENT3    = TMP.V_DIVISION_ID
                AND    B.SEGMENT4    = 'RTF_SYS_RP'
                AND    (B.SEGMENT1 = TMP.V_CREATED_BY
                        OR B.SEGMENT1 IN (SELECT G.USER_GR_ID FROM SCM_MGR.SCM_ADM_USER_GR_MPG_M G
                                          WHERE G.USER_ID = TMP.V_CREATED_BY AND G.USE_YN = 'Y'))
--                AND    (B.ATTRIBUTE1 IS NULL
--                        OR SYSDATE >= TRUNC(SYSDATE, 'IW')
--                           + DECODE(B.ATTRIBUTE1, 'MON', 0, 'TUE', 1, 'WED', 2, 'THU', 3, 'FRI', 4, 'SAT', 5, 'SUN', 6)
--                           + NVL(TO_NUMBER(SUBSTR(B.ATTRIBUTE2, 1, 2)), 0) / 24
--                           + NVL(TO_NUMBER(SUBSTR(B.ATTRIBUTE2, 3, 2)), 0) / 1440)
               --*[2026.08.18] ASIS 비교 로직 적용
               AND NVL(TRIM(B.ATTRIBUTE1),'/') <> '/'   -- 2026.10.12 POJ 룩업 마감 요일 빈 값 판정 / 로 변경(AS-IS ISNULL(A.ATTRIBUTE1,'') != '')
               -- 1. 현재 요일 > ATTRIBUTE1 이거나,
               AND ((MOD(TRUNC(SYSDATE) - TRUNC(SYSDATE, 'IW') + 1, 7) + 1 ) > DECODE(B.ATTRIBUTE1, 'SUN', 1, 'MON', 2, 'TUE', 3, 'WED', 4, 'THU', 5, 'FRI', 6, 'SAT', 7)
               -- 2. 현재 요일 = ATTRIBUTE1 이고 현재 시간 > ATTRIBUTE2 인 경우
  				 OR ((MOD(TRUNC(SYSDATE) - TRUNC(SYSDATE, 'IW') + 1, 7) + 1 ) = DECODE(B.ATTRIBUTE1, 'SUN', 1, 'MON', 2, 'TUE', 3, 'WED', 4, 'THU', 5, 'FRI', 6, 'SAT', 7)
  				 AND TO_NUMBER(TO_CHAR(SYSDATE, 'HH24MI')) > TO_NUMBER(TRIM(B.ATTRIBUTE2))
  				    )	--시분
  				   )
            )
        );
        v_log_type := 'INVALID'; V_S_CODE := 'MSG00474'; V_S_VALIDATION := ' ';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
    END;
	---------------------------------------------------------------------------------------------------------------
	--AS-IS [E20260331-000648]_SALES PLAN CUTOFF가 3번인 경우, SALES PLAN 수정을 못하게한다. 81, 81_JV(END)
	---------------------------------------------------------------------------------------------------------------
    -- RMA 음수값 확인
    BEGIN
        SELECT 1 INTO v_max_cnt FROM DUAL
        WHERE EXISTS (
            SELECT 1 FROM GT_F021_SALES_PLAN
            WHERE V_FCST_TYPE = 'RMA' AND V_MEASURE = 'RTF_SYS_RP' AND NVL(V_QTY, 0) > 0
        );
        v_log_type := 'INVALID'; V_S_CODE := 'MSG00459'; V_S_VALIDATION := ' ';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
    END;
    -- RMA 이외 정수값 확인
    BEGIN
        SELECT 1 INTO v_max_cnt FROM DUAL
        WHERE EXISTS (
            SELECT 1 FROM GT_F021_SALES_PLAN
            WHERE V_FCST_TYPE <> 'RMA' AND V_MEASURE = 'RTF_SYS_RP' AND NVL(V_QTY, 0) < 0
        );
        v_log_type := 'INVALID'; V_S_CODE := 'MSG00460'; V_S_VALIDATION := ' ';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
    END;
    -- RTF Price 존재 체크
    --*[2026-09-07] POJ [E20260331-000648] 사업부 분기 복원 — AS-IS 는 40 과 40 외가 바라보는 판가 테이블이 다르다.
    --   40    : DM_PLN_CFM_SELLING_PRICE (END_CUSTOMER · CELL_PROD_SITE_ID 조인 포함)
    --   40 외 : SCM_MST_FUTURE_PRICE      (두 컬럼이 없어 조인 대상이 아니다)
    --   분기가 없으면 81·81_JV 는 판가가 있어도 못 찾아 MSG00462 가 잘못 뜬다.
    --*[2026-09-07] POJ 분기 판정은 AS-IS 와 같게 계획 데이터의 사업부로 한다 (AS-IS: #TEMP_SALES_PLAN)
    -- 2026.11.11 POJ RTF 판가 확인은 82 사업부만 수행(82 외 사업부는 판가 확인 안 함) (START)
    SELECT COUNT(1) INTO V_CNT FROM GT_F021_SALES_PLAN WHERE V_DIVISION_ID = '82';
    IF V_CNT > 0 THEN
    -- 2026.11.11 POJ RTF 판가 확인은 82 사업부만 수행(82 외 사업부는 판가 확인 안 함) (END)
        SELECT COUNT(1) INTO v_max_cnt FROM GT_F021_SALES_PLAN WHERE V_DIVISION_ID = '40';
        IF v_max_cnt > 0 THEN
		    INSERT INTO GT_F021_PRICE_RTF_SYS_RP
		    (V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_PLANT_SITE_ID, V_CELL_PROD_SITE_ID, WEEK_NAME)
		    SELECT A.V_PROJECT_CODE, A.V_SCM_SITE_ID, A.V_ITEM_ID, A.V_DOM_EXP, A.V_FCST_TYPE
		         , A.V_INCOTERMS, A.V_PLANT_SITE_ID, A.V_CELL_PROD_SITE_ID, A.WEEK_NAME
		    FROM (
		        SELECT AA.V_YYYYMMDD, AA.V_DIVISION_ID, AA.V_PROJECT_CODE, AA.V_SCM_SITE_ID, AA.V_PLANT_SITE_ID
		             , AA.V_CELL_PROD_SITE_ID, AA.V_ITEM_ID, AA.V_DOM_EXP, AA.V_FCST_TYPE, AA.V_INCOTERMS
		             , AA.V_MEASURE, M.BASIS_START_DATE, AA.V_QTY, M.WEEK_NAME
		        FROM   GT_F021_SALES_PLAN_RTF AA
		        JOIN   SCM_SYS_CALENDAR_M M ON AA.V_YYYYMMDD = M.BASIS_YYYYMMDD
		        WHERE  AA.V_MEASURE = 'RTF_SYS_RP'
		    ) A
		    LEFT JOIN (
		        SELECT BB.YYYYMMDD, BB.DIVISION_ID, BB.PROJECT_CODE, BB.SCM_SITE_ID, BB.PLANT_SITE_ID
		             , BB.CELL_PROD_SITE_ID, BB.ITEM_ID, BB.DOM_EXP, BB.FCST_TYPE, BB.INCOTERMS
		             , BB.MEASURE, M.BASIS_START_DATE, BB.END_CUSTOMER
		        FROM   DM_PLN_CFM_SELLING_PRICE BB
		        JOIN   SCM_SYS_CALENDAR_M M ON BB.YYYYMMDD = M.BASIS_YYYYMMDD
		        WHERE  BB.MEASURE = 'LOC'
		    ) B
		        ON  A.V_DIVISION_ID      = B.DIVISION_ID
		        AND A.V_PROJECT_CODE     = B.PROJECT_CODE
		        AND A.V_PROJECT_CODE     = B.END_CUSTOMER
		        AND A.V_SCM_SITE_ID      = B.SCM_SITE_ID
		        AND A.V_PLANT_SITE_ID = CASE WHEN B.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(B.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE B.PLANT_SITE_ID END   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
		        AND A.V_CELL_PROD_SITE_ID = B.CELL_PROD_SITE_ID
		        AND A.V_ITEM_ID          = B.ITEM_ID
		        AND A.V_DOM_EXP          = B.DOM_EXP
		        AND A.V_FCST_TYPE        = B.FCST_TYPE
		        AND A.V_INCOTERMS        = B.INCOTERMS
		        AND A.BASIS_START_DATE   = B.BASIS_START_DATE
		    WHERE B.BASIS_START_DATE IS NULL
		    AND   A.V_FCST_TYPE <> 'ETC'
		    AND   NVL(A.V_QTY, 0) <> 0
        	--*[2026-09-07] POJ [E20260708-001170] 룩업에 등록된 FCST_TYPE 은 검증에서 뺀다 (AS-IS #TMP_FCST_TYPE)
            AND   A.V_FCST_TYPE NOT IN (SELECT COLUMN_VALUE FROM TABLE(T_FCST_TYPE));
        ELSE
            --*[2026-09-07] POJ 40 외(81 · 81_JV) — 선물가 마스터를 본다. AS-IS L1184~1222 와 같은 조인이다.
		    INSERT INTO GT_F021_PRICE_RTF_SYS_RP
		    (V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_PLANT_SITE_ID, V_CELL_PROD_SITE_ID, WEEK_NAME)
		    SELECT A.V_PROJECT_CODE, A.V_SCM_SITE_ID, A.V_ITEM_ID, A.V_DOM_EXP, A.V_FCST_TYPE
		         , A.V_INCOTERMS, A.V_PLANT_SITE_ID, A.V_CELL_PROD_SITE_ID, A.WEEK_NAME
		        FROM (
		            SELECT AA.V_YYYYMMDD, AA.V_DIVISION_ID, AA.V_PROJECT_CODE, AA.V_SCM_SITE_ID, AA.V_PLANT_SITE_ID
		                 , AA.V_CELL_PROD_SITE_ID, AA.V_ITEM_ID, AA.V_DOM_EXP, AA.V_FCST_TYPE, AA.V_INCOTERMS
		                 , AA.V_MEASURE, M.BASIS_START_DATE, AA.V_QTY, M.WEEK_NAME
		            FROM   GT_F021_SALES_PLAN_RTF AA
		            JOIN   SCM_SYS_CALENDAR_M M ON AA.V_YYYYMMDD = M.BASIS_YYYYMMDD
		            WHERE  AA.V_MEASURE = 'RTF_SYS_RP'
		        ) A
		        LEFT JOIN (
		            SELECT BB.YYYYMMDD, BB.DIVISION_ID, BB.PROJECT_CODE, BB.SCM_SITE_ID, BB.PLANT_SITE_ID
		                 , BB.ITEM_ID, BB.DOM_EXP, BB.FCST_TYPE, BB.INCOTERMS
		                 , BB.MEASURE, M.BASIS_START_DATE
		            FROM   SCM_MST_FUTURE_PRICE BB
		            JOIN   SCM_SYS_CALENDAR_M M ON BB.YYYYMMDD = M.BASIS_YYYYMMDD
		            WHERE  BB.MEASURE = 'LOC'
		        ) B
		            ON  A.V_DIVISION_ID      = B.DIVISION_ID
		            AND A.V_PROJECT_CODE     = B.PROJECT_CODE
		            AND A.V_SCM_SITE_ID      = B.SCM_SITE_ID
		            AND A.V_PLANT_SITE_ID    = B.PLANT_SITE_ID
		            AND A.V_ITEM_ID          = B.ITEM_ID
		            AND A.V_DOM_EXP          = B.DOM_EXP
		            AND A.V_FCST_TYPE        = B.FCST_TYPE
		            AND A.V_INCOTERMS        = B.INCOTERMS
		            AND A.BASIS_START_DATE   = B.BASIS_START_DATE
		        WHERE B.BASIS_START_DATE IS NULL
		        AND   A.V_FCST_TYPE <> 'ETC'
		        AND   NVL(A.V_QTY, 0) <> 0
		        --*[2026-09-07] POJ [E20260708-001170] 룩업에 등록된 FCST_TYPE 은 검증에서 뺀다 (AS-IS #TMP_FCST_TYPE)
		        AND   A.V_FCST_TYPE NOT IN (SELECT COLUMN_VALUE FROM TABLE(T_FCST_TYPE));
        END IF;
    END IF;   -- 2026.11.11 POJ RTF 판가 확인은 82 사업부만 수행(82 외 사업부는 판가 확인 안 함) — 82 외 사업부는 판가 확인 임시 테이블이 비어 MSG00462 가 나오지 않음
    BEGIN
        --[E20260922-MSGUNDERSCORE] 라벨 뒤 '_' 길이맞춤 제거 (사용자 요청 2026-09-22, DMF0082 동일) — '라벨 : 값' 형태로
        SELECT CHR(10) || 'Project Code : '      || NVL(V_PROJECT_CODE,'')
             || CHR(10) || 'Sales site : '  || NVL(V_SCM_SITE_ID,'')
             || CHR(10) || 'Model : '    || NVL(V_ITEM_ID,'')
             || CHR(10) || 'Customs Handbook : '       || NVL(V_DOM_EXP,'')
             || CHR(10) || 'Fcst Type : '   || NVL((SELECT SEGMENT2 FROM SCM_ADM_LOOKUP_MASTER_DETAIL MST WHERE MST.LOOKUP_TYPE = 'SALES_TYPE_CODE' AND MST.SEGMENT1 = V_FCST_TYPE AND ROWNUM = 1), '')
             || CHR(10) || 'Incoterms : '    || NVL(V_INCOTERMS,'')
             || CHR(10) || 'Plant Site : '    || NVL(V_PLANT_SITE_ID,'')
             || CHR(10) || 'Cell Prod Site : ' || NVL(V_CELL_PROD_SITE_ID,'')
             || CHR(10) || 'Week : '            || NVL(WEEK_NAME,'')
        INTO V_S_VALIDATION
        FROM GT_F021_PRICE_RTF_SYS_RP WHERE ROWNUM = 1;
        v_log_type := 'INVALID';
        V_S_CODE   := 'MSG00462';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_S_VALIDATION := NULL;
    END;
    -- [E20250401-000548] 동일일자 CURRENCY 중복 체크
    BEGIN
        SELECT CHR(10) || 'Div: '            || NVL(V_DIVISION_ID,'')
             || CHR(10) || 'Project Code: '  || NVL(V_PROJECT_CODE,'')
             || CHR(10) || 'Scm Site Id: '   || NVL(V_SCM_SITE_ID,'')
             || CHR(10) || 'Model: '         || NVL(V_ITEM_ID,'')
             || CHR(10) || 'Currency : '     || NVL(V_CURRENCY,'')
        INTO V_S_VALIDATION
        FROM (
            SELECT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_TEXT, V_YYYYMMDD
                 , V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_CURRENCY, V_PLANT_SITE_ID
            FROM   GT_F021_SALES_PLAN_LOC
            GROUP BY V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_TEXT, V_YYYYMMDD
                   , V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_CURRENCY, V_PLANT_SITE_ID
            HAVING COUNT(*) > 1
        )
        WHERE ROWNUM = 1;
        v_log_type := 'INVALID';
        V_S_CODE   := 'MSG00461';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_S_VALIDATION := NULL;
    END;
    -- 2026.10.14 KBJ [DMF0021 ETC PK 중복] 같은 키에 통화만 다른 행 차단 (AS-IS 파리티)
    --   기타매출 원장 PK 는 11키이고 CURRENCY 는 키가 아니다. AS-IS 는 이런 입력이 PK 오류로 전체 취소됐는데,
    --   아래 INSERT 의 [E20260819-NVLSAVE2] 중복 제거(ROW_NUMBER ... ORDER BY NULL)가 임의의 한 행만 남겨
    --   저장이 성공으로 끝나고 나머지 통화 행이 사라졌다. 바로 위 검사는 CURRENCY 까지 묶어 같은 통화 중복만
    --   잡으므로, 여기서 CURRENCY 를 빼고 묶어 통화가 둘 이상인 경우를 MSG00461 로 막는다.
    --   묶음 키와 빈 값 '/' 대체는 아래 중복 제거 PARTITION BY 와 같게 맞춘다.
    BEGIN
        SELECT CHR(10) || 'Div: '            || MAX(V_DIVISION_ID)
             || CHR(10) || 'Project Code: '  || MAX(V_PROJECT_CODE)
             || CHR(10) || 'Scm Site Id: '   || MAX(V_SCM_SITE_ID)
             || CHR(10) || 'Model: '         || MAX(V_ITEM_ID)
             || CHR(10) || 'Currency : '     || LISTAGG(DISTINCT V_CURRENCY, ', ') WITHIN GROUP (ORDER BY V_CURRENCY)
        INTO V_S_VALIDATION
        FROM   GT_F021_SALES_PLAN_LOC
        WHERE  V_ACTIVE_FLAG <> 'D'
        GROUP BY NVL(V_DIVISION_ID,'/'), NVL(V_PROJECT_CODE,'/'), NVL(V_SCM_SITE_ID,'/'),
                 NVL(V_PLANT_SITE_ID,'/'), NVL(V_ITEM_ID,'/'), NVL(V_TEXT,'/'),
                 NVL(V_DOM_EXP,'/'), NVL(V_FCST_TYPE,'/'), NVL(V_INCOTERMS,'/'),
                 NVL(V_MEASURE,'/'), NVL(V_YYYYMMDD,'/')
        HAVING COUNT(DISTINCT NVL(V_CURRENCY,'/')) > 1
        FETCH FIRST 1 ROWS ONLY;
        v_log_type := 'INVALID';
        V_S_CODE   := 'MSG00461';
        GOTO VALIDATION_FAIL;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_S_VALIDATION := NULL;
    END;
    --=============================================================================================================
    -- VALIDATION (END)
    --=============================================================================================================
    --=============================================================================================================
    -- DELETE SECTION
    --=============================================================================================================
    -- [E20250211-000653] Monthly / Weekly 분기
    SELECT COUNT(1) INTO V_CNT FROM GT_F021_SALES_PLAN WHERE V_BUCKET = 'M';
    IF V_CNT > 0 THEN
        -- Monthly: DM_PLN_SALES_ETC_PLAN (SalesAmt_LOC)
    DELETE FROM DM_PLN_SALES_ETC_PLAN A
        WHERE EXISTS (
            SELECT 1
            FROM   GT_F021_SALES_PLAN TMP
            JOIN   SCM_SYS_CALENDAR_M C1 ON TMP.V_YYYYMMDD = C1.BASIS_YYYYMMDD
            JOIN   SCM_SYS_CALENDAR_M C2 ON A.YYYYMMDD     = C2.BASIS_YYYYMMDD
            WHERE  TMP.V_MEASURE       = 'SalesAmt_LOC'
            AND    NVL(A.DIVISION_ID,'/')       = NVL(TMP.V_DIVISION_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.PROJECT_CODE,'/')      = NVL(TMP.V_PROJECT_CODE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.SCM_SITE_ID,'/')       = NVL(TMP.V_SCM_SITE_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            AND    CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = TMP.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
            AND    NVL(A.ITEM_ID,'/')           = NVL(TMP.V_ITEM_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.DOM_EXP,'/')           = NVL(TMP.V_DOM_EXP,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            AND    NVL(A.FCST_TYPE,'/')         = NVL(TMP.V_FCST_TYPE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            AND    NVL(A.INCOTERMS,'/')         = NVL(TMP.V_INCOTERMS,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            -- AND    NVL(A.REMARK_TEXT,'-')       = NVL(TMP.V_TEXT,'-')   --*[2026-09-16] POJ 원본
            -- [2026-09-16 / POJ] 기타매출 원장 Text 비교에 TRIM 적용. FE 가 보내는 값은 trim 된 상태인데 저장된 REMARK_TEXT 에 끝 공백이 있는 행이 있어(81 12건 · 81_UC 5건 · 82 1건) 선삭제가 빗나가 새 행이 생겼다. REMARK_TEXT 는 PK 구성 컬럼이다
            AND    NVL(TRIM(A.REMARK_TEXT),'/')       = NVL(TRIM(TMP.V_TEXT),'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            AND    C2.BASIS_YYYYMM     = C1.BASIS_YYYYMM
        )
--      AND A.MEASURE NOT IN ('MKT_FCST','RTF','CATCH_UP','LOC_Catch_Up','SalesAmt_KRW_Catch_Up','SalesAmt_LOC_Catch_Up','SalesAmt_USD_Catch_Up','RTF_SYS_RP');
        AND A.MEASURE NOT IN ('MKT_FCST','RTF','Catch_Up','LOC_Catch_Up','SalesAmt_KRW_Catch_Up','SalesAmt_LOC_Catch_Up','SalesAmt_USD_Catch_Up','RTF_SYS_RP');
        n_del_count := n_del_count + SQL%ROWCOUNT;
        -- Monthly: DM_PLN_SALES_PLAN (RTF_SYS_RP)
        DELETE FROM DM_PLN_SALES_PLAN A
        WHERE EXISTS (
            SELECT 1
            FROM   GT_F021_SALES_PLAN TMP
            JOIN   SCM_SYS_CALENDAR_M C1 ON TMP.V_YYYYMMDD = C1.BASIS_YYYYMMDD
            JOIN   SCM_SYS_CALENDAR_M C2 ON A.YYYYMMDD     = C2.BASIS_YYYYMMDD
            WHERE  TMP.V_MEASURE           = 'RTF_SYS_RP'
            AND    NVL(A.DIVISION_ID,'/') = NVL(TMP.V_DIVISION_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
            AND    NVL(A.PROJECT_CODE,'/') = NVL(TMP.V_PROJECT_CODE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
            AND    NVL(A.SCM_SITE_ID,'/') = NVL(TMP.V_SCM_SITE_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = TMP.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸) · 원본 주석 정리
            AND    NVL(A.ITEM_ID,'/') = NVL(TMP.V_ITEM_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
            AND    NVL(A.DOM_EXP,'/') = NVL(TMP.V_DOM_EXP,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.FCST_TYPE,'/') = NVL(TMP.V_FCST_TYPE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.INCOTERMS,'/') = NVL(TMP.V_INCOTERMS,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    C2.BASIS_YYYYMM         = C1.BASIS_YYYYMM
            -- AND    NVL(A.CELL_PROD_SITE_ID,'-') = NVL(TMP.V_CELL_PROD_SITE_ID,'-')   --*[2026-09-22] POJ 원본
            -- [2026-09-22 / POJ] AS-IS 1403줄 — DM_PLN_SALES_PLAN 선삭제(Monthly) 키비교
            --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
            AND    CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = NVL(TMP.V_CELL_PROD_SITE_ID,'-') --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.    -- MS 원본이 '-'
        )
        -- AND A.DIVISION_ID = '40'   --*[2026-09-22] POJ 원본
        -- [2026-09-22 / POJ] AS-IS 1407줄 — 선삭제 대상 사업부(Monthly)
        --[E20260331-000648]_81, 81_JV 사업부도 추가
        AND ( A.DIVISION_ID = '40' OR A.DIVISION_ID LIKE '81%' )
        AND A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_KRW','SalesAmt_LOC','SalesAmt_USD');
        n_del_count := n_del_count + SQL%ROWCOUNT;
    ELSE
        -- Weekly: DM_PLN_SALES_ETC_PLAN (SalesAmt_LOC)
    DELETE FROM DM_PLN_SALES_ETC_PLAN A
        WHERE EXISTS (
            SELECT 1
            FROM   GT_F021_SALES_PLAN TMP
            JOIN   SCM_SYS_CALENDAR_M C1 ON TMP.V_YYYYMMDD = C1.BASIS_YYYYMMDD
            JOIN   SCM_SYS_CALENDAR_M C2 ON A.YYYYMMDD     = C2.BASIS_YYYYMMDD
            WHERE  TMP.V_MEASURE       = 'SalesAmt_LOC'
            AND    NVL(A.DIVISION_ID,'/')       = NVL(TMP.V_DIVISION_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.PROJECT_CODE,'/')      = NVL(TMP.V_PROJECT_CODE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.SCM_SITE_ID,'/')       = NVL(TMP.V_SCM_SITE_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            AND    CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = TMP.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
            AND    NVL(A.ITEM_ID,'/')           = NVL(TMP.V_ITEM_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.DOM_EXP,'/')           = NVL(TMP.V_DOM_EXP,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            AND    NVL(A.FCST_TYPE,'/')         = NVL(TMP.V_FCST_TYPE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            AND    NVL(A.INCOTERMS,'/')         = NVL(TMP.V_INCOTERMS,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            -- AND    NVL(A.REMARK_TEXT,'-')       = NVL(TMP.V_TEXT,'-')   --*[2026-09-16] POJ 원본
            -- [2026-09-16 / POJ] 기타매출 원장 Text 비교에 TRIM 적용. FE 가 보내는 값은 trim 된 상태인데 저장된 REMARK_TEXT 에 끝 공백이 있는 행이 있어(81 12건 · 81_UC 5건 · 82 1건) 선삭제가 빗나가 새 행이 생겼다. REMARK_TEXT 는 PK 구성 컬럼이다
            AND    NVL(TRIM(A.REMARK_TEXT),'/')       = NVL(TRIM(TMP.V_TEXT),'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
            AND    C2.BASIS_YYYYMM     = C1.BASIS_YYYYMM
            AND    C2.ISO_YYYYWW       = C1.ISO_YYYYWW
        )
--      AND A.MEASURE NOT IN ('MKT_FCST','RTF','CATCH_UP','LOC_Catch_Up','SalesAmt_KRW_Catch_Up','SalesAmt_LOC_Catch_Up','SalesAmt_USD_Catch_Up','RTF_SYS_RP');
        AND A.MEASURE NOT IN ('MKT_FCST','RTF','Catch_Up','LOC_Catch_Up','SalesAmt_KRW_Catch_Up','SalesAmt_LOC_Catch_Up','SalesAmt_USD_Catch_Up','RTF_SYS_RP');
        n_del_count := n_del_count + SQL%ROWCOUNT;
        -- Weekly: DM_PLN_SALES_PLAN (RTF_SYS_RP)
        DELETE FROM DM_PLN_SALES_PLAN A
        WHERE EXISTS (
            SELECT 1
            FROM   GT_F021_SALES_PLAN TMP
            JOIN   SCM_SYS_CALENDAR_M C1 ON TMP.V_YYYYMMDD = C1.BASIS_YYYYMMDD
            JOIN   SCM_SYS_CALENDAR_M C2 ON A.YYYYMMDD     = C2.BASIS_YYYYMMDD
            WHERE  TMP.V_MEASURE           = 'RTF_SYS_RP'
            AND    NVL(A.DIVISION_ID,'/') = NVL(TMP.V_DIVISION_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
            AND    NVL(A.PROJECT_CODE,'/') = NVL(TMP.V_PROJECT_CODE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
            AND    NVL(A.SCM_SITE_ID,'/') = NVL(TMP.V_SCM_SITE_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = TMP.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸) · 원본 주석 정리
            AND    NVL(A.ITEM_ID,'/') = NVL(TMP.V_ITEM_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
            AND    NVL(A.DOM_EXP,'/') = NVL(TMP.V_DOM_EXP,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.FCST_TYPE,'/') = NVL(TMP.V_FCST_TYPE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    NVL(A.INCOTERMS,'/') = NVL(TMP.V_INCOTERMS,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
            AND    C2.BASIS_YYYYMM         = C1.BASIS_YYYYMM
            AND    C2.ISO_YYYYWW           = C1.ISO_YYYYWW
            -- AND    NVL(A.CELL_PROD_SITE_ID,'-') = NVL(TMP.V_CELL_PROD_SITE_ID,'-')   --*[2026-09-22] POJ 원본
            -- [2026-09-22 / POJ] AS-IS 1460줄 — DM_PLN_SALES_PLAN 선삭제(Weekly) 키비교
            --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
            AND    CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = NVL(TMP.V_CELL_PROD_SITE_ID,'-') --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.    -- MS 원본이 '-'
        )
        -- AND A.DIVISION_ID = '40'   --*[2026-09-22] POJ 원본
        -- [2026-09-22 / POJ] AS-IS 1464줄 — 선삭제 대상 사업부(Weekly)
        --[E20260331-000648]_81, 81_JV 사업부도 추가
        AND ( A.DIVISION_ID = '40' OR A.DIVISION_ID LIKE '81%' )
        AND A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_KRW','SalesAmt_LOC','SalesAmt_USD');
        n_del_count := n_del_count + SQL%ROWCOUNT;
    END IF;
    -- SalesAmt_LOC/CATCH_UP/RTF_SYS_RP delete
    DELETE FROM DM_PLN_SALES_ETC_PLAN A
    WHERE EXISTS (
        SELECT 1 FROM GT_F021_SALES_PLAN TMP
        JOIN SCM_SYS_CALENDAR_M C1 ON TMP.V_YYYYMMDD = C1.BASIS_YYYYMMDD
        JOIN SCM_SYS_CALENDAR_M C2 ON A.YYYYMMDD     = C2.BASIS_YYYYMMDD
        WHERE TMP.V_MEASURE    = 'SalesAmt_LOC'
        AND   NVL(A.DIVISION_ID,'/')   = NVL(TMP.V_DIVISION_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND   NVL(A.PROJECT_CODE,'/')  = NVL(TMP.V_PROJECT_CODE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND   NVL(A.SCM_SITE_ID,'/')   = NVL(TMP.V_SCM_SITE_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        AND   CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = TMP.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
        AND   NVL(A.ITEM_ID,'/')       = NVL(TMP.V_ITEM_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND   NVL(A.DOM_EXP,'/')       = NVL(TMP.V_DOM_EXP,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        AND   NVL(A.FCST_TYPE,'/')     = NVL(TMP.V_FCST_TYPE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        AND   NVL(A.INCOTERMS,'/')     = NVL(TMP.V_INCOTERMS,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        -- AND   NVL(A.REMARK_TEXT,'-')   = NVL(TMP.V_TEXT,'-')   --*[2026-09-16] POJ 원본
        -- [2026-09-16 / POJ] 기타매출 원장 Text 비교에 TRIM 적용. FE 가 보내는 값은 trim 된 상태인데 저장된 REMARK_TEXT 에 끝 공백이 있는 행이 있어(81 12건 · 81_UC 5건 · 82 1건) 선삭제가 빗나가 새 행이 생겼다. REMARK_TEXT 는 PK 구성 컬럼이다
        AND   NVL(TRIM(A.REMARK_TEXT),'/')   = NVL(TRIM(TMP.V_TEXT),'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        AND   C2.BASIS_YYYYMM = C1.BASIS_YYYYMM
        AND   C2.ISO_YYYYWW   = C1.ISO_YYYYWW
    )
--  AND A.MEASURE NOT IN ('MKT_FCST','RTF','CATCH_UP','LOC_Catch_Up','SalesAmt_KRW_Catch_Up','SalesAmt_LOC_Catch_Up','SalesAmt_USD_Catch_Up','RTF_SYS_RP');
    AND A.MEASURE NOT IN ('MKT_FCST','RTF','Catch_Up','LOC_Catch_Up','SalesAmt_KRW_Catch_Up','SalesAmt_LOC_Catch_Up','SalesAmt_USD_Catch_Up','RTF_SYS_RP');
    n_del_count := n_del_count + SQL%ROWCOUNT;
    -- CATCH_UP delete
    DELETE FROM DM_PLN_SALES_ETC_PLAN A
    WHERE EXISTS (
        SELECT 1 FROM GT_F021_SALES_PLAN TMP
        JOIN SCM_SYS_CALENDAR_M C1 ON TMP.V_YYYYMMDD = C1.BASIS_YYYYMMDD
        JOIN SCM_SYS_CALENDAR_M C2 ON A.YYYYMMDD     = C2.BASIS_YYYYMMDD
--      WHERE TMP.V_MEASURE    = 'CATCH_UP'
        WHERE UPPER(TMP.V_MEASURE) = 'CATCH_UP'
        AND   NVL(A.DIVISION_ID,'/')   = NVL(TMP.V_DIVISION_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND   NVL(A.PROJECT_CODE,'/')  = NVL(TMP.V_PROJECT_CODE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND   NVL(A.SCM_SITE_ID,'/')   = NVL(TMP.V_SCM_SITE_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        AND   CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = TMP.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
        AND   NVL(A.ITEM_ID,'/')       = NVL(TMP.V_ITEM_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND   NVL(A.DOM_EXP,'/')       = NVL(TMP.V_DOM_EXP,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        AND   NVL(A.FCST_TYPE,'/')     = NVL(TMP.V_FCST_TYPE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        AND   NVL(A.INCOTERMS,'/')     = NVL(TMP.V_INCOTERMS,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        -- AND   NVL(A.REMARK_TEXT,'-')   = NVL(TMP.V_TEXT,'-')   --*[2026-09-16] POJ 원본
        -- [2026-09-16 / POJ] 기타매출 원장 Text 비교에 TRIM 적용. FE 가 보내는 값은 trim 된 상태인데 저장된 REMARK_TEXT 에 끝 공백이 있는 행이 있어(81 12건 · 81_UC 5건 · 82 1건) 선삭제가 빗나가 새 행이 생겼다. REMARK_TEXT 는 PK 구성 컬럼이다
        AND   NVL(TRIM(A.REMARK_TEXT),'/')   = NVL(TRIM(TMP.V_TEXT),'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교)
        AND   C2.BASIS_YYYYMM = C1.BASIS_YYYYMM
        AND   C2.ISO_YYYYWW   = C1.ISO_YYYYWW
    )
--  AND A.MEASURE IN ('CATCH_UP','LOC_Catch_Up','SalesAmt_KRW_Catch_Up','SalesAmt_LOC_Catch_Up','SalesAmt_USD_Catch_Up','RTF_SYS_RP');
    AND A.MEASURE IN ('Catch_Up','LOC_Catch_Up','SalesAmt_KRW_Catch_Up','SalesAmt_LOC_Catch_Up','SalesAmt_USD_Catch_Up','RTF_SYS_RP');
    n_del_count := n_del_count + SQL%ROWCOUNT;
    -- RTF_SYS_RP delete from DM_PLN_SALES_PLAN
    DELETE FROM DM_PLN_SALES_PLAN A
    WHERE EXISTS (
        SELECT 1 FROM GT_F021_SALES_PLAN TMP
        JOIN SCM_SYS_CALENDAR_M C1 ON TMP.V_YYYYMMDD = C1.BASIS_YYYYMMDD
        JOIN SCM_SYS_CALENDAR_M C2 ON A.YYYYMMDD     = C2.BASIS_YYYYMMDD
        WHERE TMP.V_MEASURE           = 'RTF_SYS_RP'
        AND    NVL(A.DIVISION_ID,'/') = NVL(TMP.V_DIVISION_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
        AND    NVL(A.PROJECT_CODE,'/') = NVL(TMP.V_PROJECT_CODE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
        AND    NVL(A.SCM_SITE_ID,'/') = NVL(TMP.V_SCM_SITE_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND   CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = TMP.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸) · 원본 주석 정리
        AND    NVL(A.ITEM_ID,'/') = NVL(TMP.V_ITEM_ID,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리 · 원본 주석 정리
        AND    NVL(A.DOM_EXP,'/') = NVL(TMP.V_DOM_EXP,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND    NVL(A.FCST_TYPE,'/') = NVL(TMP.V_FCST_TYPE,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND    NVL(A.INCOTERMS,'/') = NVL(TMP.V_INCOTERMS,'/')   -- 2026.10.12 POJ 키 비교 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤 · AS-IS 원시 비교) · 원본 주석 정리
        AND   C2.BASIS_YYYYMM        = C1.BASIS_YYYYMM
        AND   C2.ISO_YYYYWW          = C1.ISO_YYYYWW
        -- AND    NVL(A.CELL_PROD_SITE_ID,'-') = NVL(TMP.V_CELL_PROD_SITE_ID,'-')   --*[2026-09-22] POJ 원본
        -- [2026-09-22 / POJ] AS-IS 1564줄 — DM_PLN_SALES_PLAN 선삭제(Daily) 키비교
        --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
        AND    CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = NVL(TMP.V_CELL_PROD_SITE_ID,'-') --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.    -- MS 원본이 '-'
    )
    -- AND A.DIVISION_ID = '40'   --*[2026-09-22] POJ 원본
    -- [2026-09-22 / POJ] AS-IS 1568줄 — 선삭제 대상 사업부(Daily)
    --[E20260331-000648]_81, 81_JV 사업부도 추가
    AND ( A.DIVISION_ID = '40' OR A.DIVISION_ID LIKE '81%' )
    AND A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_KRW','SalesAmt_LOC','SalesAmt_USD');
    n_del_count := n_del_count + SQL%ROWCOUNT;
    --=============================================================================================================
    -- KRW INSERT (SalesAmt_LOC → SalesAmt_KRW 파생)
    --=============================================================================================================
    INSERT INTO GT_F021_SALES_PLAN_LOC
    (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
     V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE,
     V_YYYYMMDD, V_CURRENCY, V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID,
     V_CELL_PROD_SITE_ID, V_FROM_SITE_ID)
    SELECT V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID
         , V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, 'SalesAmt_KRW'
         , V_YYYYMMDD, V_CURRENCY
         , CASE WHEN tmp.V_CURRENCY = 'KRW' THEN tmp.V_QTY
                WHEN tmp.V_CURRENCY = 'USD' THEN NVL(tmp.V_QTY * (
                    SELECT EXCHANGE_PRICE FROM DM_MST_EXCHANGE_RATE
                    WHERE DIVISION_ID = tmp.V_DIVISION_ID AND YYYYMMDD = SUBSTR(tmp.V_YYYYMMDD,1,6) || '01'
                    AND UNIT_CURRENCY = 'USD' AND CURRENCY = 'KRW' GROUP BY EXCHANGE_PRICE), 0)
                ELSE NVL(tmp.V_QTY * (
                    SELECT EXCHANGE_PRICE FROM DM_MST_EXCHANGE_RATE
                    WHERE DIVISION_ID = tmp.V_DIVISION_ID AND YYYYMMDD = SUBSTR(tmp.V_YYYYMMDD,1,6) || '01'
                    AND UNIT_CURRENCY = tmp.V_CURRENCY AND CURRENCY = 'KRW' GROUP BY EXCHANGE_PRICE), 0)
           END
         , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID, V_FROM_SITE_ID
    FROM   GT_F021_SALES_PLAN_LOC tmp
    WHERE  tmp.V_MEASURE     = 'SalesAmt_LOC'
    AND    V_ACTIVE_FLAG    <> 'D';
    --=============================================================================================================
    -- USD INSERT (SalesAmt_LOC → SalesAmt_USD 파생)
    --=============================================================================================================
    INSERT INTO GT_F021_SALES_PLAN_LOC
    (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
     V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE,
     V_YYYYMMDD, V_CURRENCY, V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID,
     V_CELL_PROD_SITE_ID, V_FROM_SITE_ID)
    SELECT V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID
         , V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, 'SalesAmt_USD'
         , V_YYYYMMDD, V_CURRENCY
         , CASE WHEN tmp.V_CURRENCY = 'KRW' THEN NVL(tmp.V_QTY / (
                    SELECT EXCHANGE_PRICE FROM DM_MST_EXCHANGE_RATE
                    WHERE DIVISION_ID = tmp.V_DIVISION_ID AND YYYYMMDD = SUBSTR(tmp.V_YYYYMMDD,1,6) || '01'
                    AND UNIT_CURRENCY = 'USD' AND CURRENCY = 'KRW' GROUP BY EXCHANGE_PRICE), 0)
                WHEN tmp.V_CURRENCY = 'USD' THEN tmp.V_QTY
                ELSE NVL(tmp.V_QTY * (
                    SELECT EXCHANGE_PRICE FROM DM_MST_EXCHANGE_RATE
                    WHERE DIVISION_ID = tmp.V_DIVISION_ID AND YYYYMMDD = SUBSTR(tmp.V_YYYYMMDD,1,6) || '01'
                    AND UNIT_CURRENCY = tmp.V_CURRENCY AND CURRENCY = 'KRW' GROUP BY EXCHANGE_PRICE)
                    / (SELECT EXCHANGE_PRICE FROM DM_MST_EXCHANGE_RATE
                       WHERE DIVISION_ID = tmp.V_DIVISION_ID AND YYYYMMDD = SUBSTR(tmp.V_YYYYMMDD,1,6) || '01'
                       AND UNIT_CURRENCY = 'USD' AND CURRENCY = 'KRW' GROUP BY EXCHANGE_PRICE), 0)
           END
         , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID, V_FROM_SITE_ID
    FROM   GT_F021_SALES_PLAN_LOC tmp
    WHERE  tmp.V_MEASURE     = 'SalesAmt_LOC'
    AND    V_ACTIVE_FLAG    <> 'D';
    --=============================================================================================================
    -- Catch_Up 관련 메저 추가 (SalesAmt_KRW_Catch_Up, SalesAmt_LOC_Catch_Up, SalesAmt_USD_Catch_Up)
    --=============================================================================================================
    -- 1) SalesAmt_KRW_Catch_Up
    INSERT INTO GT_F021_SALES_PLAN
    (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
     V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_YYYYMMDD, V_CURRENCY,
     V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID)
    SELECT V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID
         , V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, 'SalesAmt_KRW_Catch_Up', V_YYYYMMDD, V_CURRENCY
         , NVL(tmp.V_QTY * (SELECT FP.PRICE FROM DM_PLN_CFM_SELLING_PRICE FP
                             JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                             WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                             AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                             AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                             AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                             AND FP.MEASURE = 'KRW' AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD
                             AND FP.CELL_PROD_SITE_ID = tmp.V_CELL_PROD_SITE_ID AND ROWNUM = 1), 0)
         , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID
    FROM   GT_F021_SALES_PLAN tmp
    WHERE  tmp.V_MEASURE = 'Catch_Up' AND V_ACTIVE_FLAG <> 'D';
    -- 2) SalesAmt_LOC_Catch_Up
    INSERT INTO GT_F021_SALES_PLAN
    (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
     V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_YYYYMMDD, V_CURRENCY,
     V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID)
    SELECT V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID
         , V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, 'SalesAmt_LOC_Catch_Up', V_YYYYMMDD, V_CURRENCY
         , NVL(tmp.V_QTY * (SELECT FP.PRICE FROM DM_PLN_CFM_SELLING_PRICE FP
                             JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                             WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                             AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                             AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                             AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                             AND FP.MEASURE = 'LOC' AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD
                             AND FP.CELL_PROD_SITE_ID = tmp.V_CELL_PROD_SITE_ID AND ROWNUM = 1), 0)
         , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID
    FROM   GT_F021_SALES_PLAN tmp
    WHERE  tmp.V_MEASURE = 'Catch_Up' AND V_ACTIVE_FLAG <> 'D';
    -- 3) SalesAmt_USD_Catch_Up
    INSERT INTO GT_F021_SALES_PLAN
    (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
     V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_YYYYMMDD, V_CURRENCY,
     V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID)
    SELECT V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID
         , V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, 'SalesAmt_USD_Catch_Up', V_YYYYMMDD, V_CURRENCY
         , NVL(tmp.V_QTY * (SELECT FP.PRICE FROM DM_PLN_CFM_SELLING_PRICE FP
                             JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                             WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                             AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                             AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                             AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                             AND FP.MEASURE = 'USD' AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD
                             AND FP.CELL_PROD_SITE_ID = tmp.V_CELL_PROD_SITE_ID AND ROWNUM = 1), 0)
         , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID
    FROM   GT_F021_SALES_PLAN tmp
    WHERE  tmp.V_MEASURE = 'Catch_Up' AND V_ACTIVE_FLAG <> 'D';
    --=============================================================================================================
    -- DM_PLN_SALES_ETC_PLAN INSERT
    --=============================================================================================================
    -- SELECT COUNT(1) INTO n_insert_count FROM GT_F021_SALES_PLAN WHERE V_MEASURE IN ('SalesAmt_LOC','Catch_Up');
    INSERT INTO DM_PLN_SALES_ETC_PLAN
    (DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, REMARK_TEXT,
     DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, YYYYMMDD, CURRENCY, QTY,
     CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE1,
     ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10)
    -- [E20260819-NVLSAVE2] 정규화 후 동일 PK collapse 대비 ROW_NUMBER dedup 안전망 (DMF0049 PKGUARD 계보)
    SELECT S_DIVISION_ID, S_PROJECT_CODE, S_SCM_SITE_ID, S_PLANT_SITE_ID, S_ITEM_ID, S_TEXT,
           S_DOM_EXP, S_FCST_TYPE, S_INCOTERMS, S_MEASURE, S_YYYYMMDD, V_CURRENCY, V_QTY,
           V_CREATED_BY, SYSDATE, V_LAST_UPDATED_BY, SYSDATE, V_DEPT_ID,
           NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
    FROM (
        SELECT V_DIVISION_ID AS S_DIVISION_ID, V_PROJECT_CODE AS S_PROJECT_CODE, V_SCM_SITE_ID AS S_SCM_SITE_ID,
               V_PLANT_SITE_ID AS S_PLANT_SITE_ID, V_ITEM_ID AS S_ITEM_ID, V_TEXT AS S_TEXT,
               V_DOM_EXP AS S_DOM_EXP, V_FCST_TYPE AS S_FCST_TYPE, V_INCOTERMS AS S_INCOTERMS,
               V_MEASURE AS S_MEASURE, V_YYYYMMDD AS S_YYYYMMDD,
               V_CURRENCY, V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_DEPT_ID,
               ROW_NUMBER() OVER (PARTITION BY NVL(V_DIVISION_ID,'/'), NVL(V_PROJECT_CODE,'/'), NVL(V_SCM_SITE_ID,'/'),   -- 2026.10.12 POJ 중복 제거 묶음 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤) · 원본 주석 정리
                                               NVL(V_PLANT_SITE_ID,'/'), NVL(V_ITEM_ID,'/'), NVL(V_TEXT,'/'),   -- 2026.10.12 POJ 중복 제거 묶음 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤) · 원본 주석 정리
                                               NVL(V_DOM_EXP,'/'), NVL(V_FCST_TYPE,'/'), NVL(V_INCOTERMS,'/'),   -- 2026.10.12 POJ 중복 제거 묶음 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤) · 원본 주석 정리
                                               NVL(V_MEASURE,'/'), NVL(V_YYYYMMDD,'/')   -- 2026.10.12 POJ 중복 제거 묶음 빈 값 대체 / 로 변경(저장 적재 빈 값 '/' 와 맞춤) · 원본 주석 정리
                                  ORDER BY NULL) RN
        FROM   GT_F021_SALES_PLAN_LOC
        WHERE  V_ACTIVE_FLAG <> 'D'
    )
    WHERE  RN = 1;
    n_insert_count := n_insert_count + SQL%ROWCOUNT;
    -- HISTORY INSERT
    INSERT INTO DM_PLN_SALES_ETC_PLAN_H
    (DIVISION_ID, HISTORY_SEQ, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, REMARK_TEXT,
     DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, YYYYMMDD, CURRENCY, QTY,
     CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE1,
     ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10)
    SELECT V_DIVISION_ID,   -- 2026.10.12 POJ 빈 값 처리 원본 주석 정리(로직 변경 없음)
    	   SEQ1_DM_PLN_SALES_PLAN_H.NEXTVAL,
    	   V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_TEXT,
           V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_YYYYMMDD, V_CURRENCY, V_QTY,
           V_CREATED_BY, SYSDATE, V_LAST_UPDATED_BY, SYSDATE, V_DEPT_ID,
           NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, V_ACTIVE_FLAG
    FROM   GT_F021_SALES_PLAN_LOC;
    n_insert_count := n_insert_count + SQL%ROWCOUNT;
    --DBMS_OUTPUT.PUT_LINE('DM_PLN_SALES_ETC_PLAN_H: '||n_insert_count);
    --=============================================================================================================
    -- RTF_SYS_RP 기반 SalesAmt_KRW/LOC/USD 파생 INSERT into GT_F021_SALES_PLAN_RTF
    -- (판가 조회: SCM_MST_FUTURE_PRICE 또는 DM_PLN_CFM_SELLING_PRICE - 사업부별 분기)
    --=============================================================================================================
    -- 1) RTF_SYS_RP → SalesAmt_KRW
    INSERT INTO GT_F021_SALES_PLAN_RTF
    (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
     V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_YYYYMMDD, V_CURRENCY,
     V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID, V_FROM_SITE_ID)
    SELECT V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID
         , V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, 'SalesAmt_KRW', V_YYYYMMDD, V_CURRENCY
         , NVL(tmp.V_QTY * (
              SELECT PRICE FROM (
                  SELECT 'SCM_MST_FUTURE_PRICE' AS TBL, FP.PRICE, FP.DIVISION_ID
                  FROM SCM_MST_FUTURE_PRICE FP JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                  WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                  AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                  AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                  AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                  AND FP.MEASURE = 'KRW' AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD AND ROWNUM = 1
                  UNION ALL
                  SELECT 'DM_PLN_CFM_SELLING_PRICE' AS TBL, FP.PRICE, FP.DIVISION_ID
                  FROM DM_PLN_CFM_SELLING_PRICE FP JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                  WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                  AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                  AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                  AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                  AND FP.MEASURE = 'KRW' AND FP.CELL_PROD_SITE_ID = tmp.V_CELL_PROD_SITE_ID
                  AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD AND ROWNUM = 1
              ) AA WHERE AA.TBL = CASE WHEN AA.DIVISION_ID = '40' THEN 'DM_PLN_CFM_SELLING_PRICE' ELSE 'SCM_MST_FUTURE_PRICE' END
           ), 0)
         -- , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID, V_FROM_SITE_ID   --*[2026-09-22] POJ 원본
         -- [2026-09-22 / POJ] AS-IS 2019줄 — RTF_SYS_RP → SalesAmt_KRW 적재값
         --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
         , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, CASE WHEN (tmp.V_DIVISION_ID = '40' OR SUBSTR(tmp.V_DIVISION_ID, 1, 2) = '81') THEN NVL(tmp.V_CELL_PROD_SITE_ID, '-') ELSE '-' END, V_FROM_SITE_ID --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.
    FROM   GT_F021_SALES_PLAN_RTF tmp
    WHERE  tmp.V_MEASURE = 'RTF_SYS_RP' AND V_ACTIVE_FLAG <> 'D';
    -- 2) RTF_SYS_RP → SalesAmt_LOC (동일 패턴, MEASURE='LOC')
    INSERT INTO GT_F021_SALES_PLAN_RTF
    (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
     V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_YYYYMMDD, V_CURRENCY,
     V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID, V_FROM_SITE_ID)
    SELECT V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID
         , V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, 'SalesAmt_LOC', V_YYYYMMDD, V_CURRENCY
         , NVL(tmp.V_QTY * (
              SELECT PRICE FROM (
                  SELECT 'SCM_MST_FUTURE_PRICE' AS TBL, FP.PRICE, FP.DIVISION_ID
                  FROM SCM_MST_FUTURE_PRICE FP JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                  WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                  AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                  AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                  AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                  AND FP.MEASURE = 'LOC' AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD AND ROWNUM = 1
                  UNION ALL
                  SELECT 'DM_PLN_CFM_SELLING_PRICE' AS TBL, FP.PRICE, FP.DIVISION_ID
                  FROM DM_PLN_CFM_SELLING_PRICE FP JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                  WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                  AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                  AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                  AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                  AND FP.MEASURE = 'LOC' AND FP.CELL_PROD_SITE_ID = tmp.V_CELL_PROD_SITE_ID
                  AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD AND ROWNUM = 1
              ) AA WHERE AA.TBL = CASE WHEN AA.DIVISION_ID = '40' THEN 'DM_PLN_CFM_SELLING_PRICE' ELSE 'SCM_MST_FUTURE_PRICE' END
           ), 0)
         -- , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID, V_FROM_SITE_ID   --*[2026-09-22] POJ 원본
         -- [2026-09-22 / POJ] AS-IS 2081줄 — RTF_SYS_RP → SalesAmt_LOC 적재값
         --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
         , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, CASE WHEN (tmp.V_DIVISION_ID = '40' OR SUBSTR(tmp.V_DIVISION_ID, 1, 2) = '81') THEN NVL(tmp.V_CELL_PROD_SITE_ID, '-') ELSE '-' END, V_FROM_SITE_ID --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.
    FROM   GT_F021_SALES_PLAN_RTF tmp
    WHERE  tmp.V_MEASURE = 'RTF_SYS_RP' AND V_ACTIVE_FLAG <> 'D';
    -- 3) RTF_SYS_RP → SalesAmt_USD (동일 패턴, MEASURE='USD')
    INSERT INTO GT_F021_SALES_PLAN_RTF
    (V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID,
     V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_YYYYMMDD, V_CURRENCY,
     V_QTY, V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID, V_FROM_SITE_ID)
    SELECT V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID
         , V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, 'SalesAmt_USD', V_YYYYMMDD, V_CURRENCY
         , NVL(tmp.V_QTY * (
              SELECT PRICE FROM (
                  SELECT 'SCM_MST_FUTURE_PRICE' AS TBL, FP.PRICE, FP.DIVISION_ID
                  FROM SCM_MST_FUTURE_PRICE FP JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                  WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                  AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                  AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                  AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                  AND FP.MEASURE = 'USD' AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD AND ROWNUM = 1
                  UNION ALL
                  SELECT 'DM_PLN_CFM_SELLING_PRICE' AS TBL, FP.PRICE, FP.DIVISION_ID
                  FROM DM_PLN_CFM_SELLING_PRICE FP JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                  WHERE FP.DIVISION_ID = tmp.V_DIVISION_ID AND FP.PROJECT_CODE = tmp.V_PROJECT_CODE
                  AND FP.SCM_SITE_ID = tmp.V_SCM_SITE_ID AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = tmp.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
                  AND FP.ITEM_ID = tmp.V_ITEM_ID AND FP.DOM_EXP = tmp.V_DOM_EXP
                  AND FP.FCST_TYPE = tmp.V_FCST_TYPE AND FP.INCOTERMS = tmp.V_INCOTERMS
                  AND FP.MEASURE = 'USD' AND FP.CELL_PROD_SITE_ID = tmp.V_CELL_PROD_SITE_ID
                  AND CAL.BASIS_START_DATE = tmp.V_YYYYMMDD AND ROWNUM = 1
              ) AA WHERE AA.TBL = CASE WHEN AA.DIVISION_ID = '40' THEN 'DM_PLN_CFM_SELLING_PRICE' ELSE 'SCM_MST_FUTURE_PRICE' END
           ), 0)
         -- , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, V_CELL_PROD_SITE_ID, V_FROM_SITE_ID   --*[2026-09-22] POJ 원본
         -- [2026-09-22 / POJ] AS-IS 2144줄 — RTF_SYS_RP → SalesAmt_USD 적재값
         --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
         , V_CREATED_BY, V_LAST_UPDATED_BY, V_TEXT, V_DEPT_ID, CASE WHEN (tmp.V_DIVISION_ID = '40' OR SUBSTR(tmp.V_DIVISION_ID, 1, 2) = '81') THEN NVL(tmp.V_CELL_PROD_SITE_ID, '-') ELSE '-' END, V_FROM_SITE_ID --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.
    FROM   GT_F021_SALES_PLAN tmp
    WHERE  tmp.V_MEASURE = 'RTF_SYS_RP' AND V_ACTIVE_FLAG <> 'D';
    --[E20261112-RECENTPRICE] 2026-11-12 단가 없는 구간의 RTF 저장 — 최근 단가로 Sales Amt 계산 (TO-BE 추가 로직 · AS-IS 에는 없음)
    --  2026-11-11 부터 82 외 사업부는 RTF 판가 확인(MSG00462)을 하지 않는다. 그 구간에 판가가 없으면 위 파생 INSERT 3개가 금액 0 을 넣는다.
    --  → 저장 일자 구간(BASIS_START_DATE = V_YYYYMMDD)의 판가가 없는 RTF_SYS_RP 행은, 같은 키의 그 일자 이전 가장 최근 판가로
    --    SalesAmt_KRW · SalesAmt_LOC · SalesAmt_USD 를 다시 계산한다(RTF 수량 × 최근 판가).
    --  · 판가가 있는 구간은 건드리지 않는다 · 이전 판가도 없으면 0 그대로 · 82 는 판가 확인을 통과한 행만 오므로 대상 아님
    --  · 판가 원장과 조인 키는 위 파생 INSERT 와 같다 — 40 : DM_PLN_CFM_SELLING_PRICE(CELL_PROD_SITE_ID 포함) / 40 외 : SCM_MST_FUTURE_PRICE
    --  · 판가 원장에는 쓰지 않는다(금액만 계산)
    FOR r IN ( SELECT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS
                    , V_YYYYMMDD, V_QTY, V_CELL_PROD_SITE_ID
                 FROM GT_F021_SALES_PLAN_RTF
                WHERE V_MEASURE = 'RTF_SYS_RP' AND V_ACTIVE_FLAG <> 'D' AND V_DIVISION_ID <> '82' )
    LOOP
        FOR m IN ( SELECT 'KRW' AS PM FROM DUAL UNION ALL SELECT 'LOC' FROM DUAL UNION ALL SELECT 'USD' FROM DUAL )
        LOOP
            DECLARE
                v_rp_cnt   PLS_INTEGER := 0;
                v_rp_price NUMBER      := NULL;
            BEGIN
                IF r.V_DIVISION_ID = '40' THEN
                    SELECT COUNT(*) INTO v_rp_cnt
                      FROM DM_PLN_CFM_SELLING_PRICE FP JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                     WHERE FP.DIVISION_ID = r.V_DIVISION_ID AND FP.PROJECT_CODE = r.V_PROJECT_CODE
                       AND FP.SCM_SITE_ID = r.V_SCM_SITE_ID
                       AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = r.V_PLANT_SITE_ID
                       AND FP.ITEM_ID = r.V_ITEM_ID AND FP.DOM_EXP = r.V_DOM_EXP
                       AND FP.FCST_TYPE = r.V_FCST_TYPE AND FP.INCOTERMS = r.V_INCOTERMS
                       AND FP.MEASURE = m.PM
                       AND FP.CELL_PROD_SITE_ID = r.V_CELL_PROD_SITE_ID
                       AND CAL.BASIS_START_DATE = r.V_YYYYMMDD;
                    IF v_rp_cnt = 0 THEN
                        SELECT MAX(FP.PRICE) KEEP (DENSE_RANK LAST ORDER BY FP.YYYYMMDD) INTO v_rp_price
                          FROM DM_PLN_CFM_SELLING_PRICE FP
                         WHERE FP.DIVISION_ID = r.V_DIVISION_ID AND FP.PROJECT_CODE = r.V_PROJECT_CODE
                       AND FP.SCM_SITE_ID = r.V_SCM_SITE_ID
                       AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = r.V_PLANT_SITE_ID
                       AND FP.ITEM_ID = r.V_ITEM_ID AND FP.DOM_EXP = r.V_DOM_EXP
                       AND FP.FCST_TYPE = r.V_FCST_TYPE AND FP.INCOTERMS = r.V_INCOTERMS
                       AND FP.MEASURE = m.PM
                           AND FP.CELL_PROD_SITE_ID = r.V_CELL_PROD_SITE_ID
                           AND FP.YYYYMMDD < r.V_YYYYMMDD;
                    END IF;
                ELSE
                    SELECT COUNT(*) INTO v_rp_cnt
                      FROM SCM_MST_FUTURE_PRICE FP JOIN SCM_SYS_CALENDAR_M CAL ON CAL.BASIS_YYYYMMDD = FP.YYYYMMDD
                     WHERE FP.DIVISION_ID = r.V_DIVISION_ID AND FP.PROJECT_CODE = r.V_PROJECT_CODE
                       AND FP.SCM_SITE_ID = r.V_SCM_SITE_ID
                       AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = r.V_PLANT_SITE_ID
                       AND FP.ITEM_ID = r.V_ITEM_ID AND FP.DOM_EXP = r.V_DOM_EXP
                       AND FP.FCST_TYPE = r.V_FCST_TYPE AND FP.INCOTERMS = r.V_INCOTERMS
                       AND FP.MEASURE = m.PM
                       AND CAL.BASIS_START_DATE = r.V_YYYYMMDD;
                    IF v_rp_cnt = 0 THEN
                        SELECT MAX(FP.PRICE) KEEP (DENSE_RANK LAST ORDER BY FP.YYYYMMDD) INTO v_rp_price
                          FROM SCM_MST_FUTURE_PRICE FP
                         WHERE FP.DIVISION_ID = r.V_DIVISION_ID AND FP.PROJECT_CODE = r.V_PROJECT_CODE
                       AND FP.SCM_SITE_ID = r.V_SCM_SITE_ID
                       AND CASE WHEN FP.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(FP.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE FP.PLANT_SITE_ID END = r.V_PLANT_SITE_ID
                       AND FP.ITEM_ID = r.V_ITEM_ID AND FP.DOM_EXP = r.V_DOM_EXP
                       AND FP.FCST_TYPE = r.V_FCST_TYPE AND FP.INCOTERMS = r.V_INCOTERMS
                       AND FP.MEASURE = m.PM
                           AND FP.YYYYMMDD < r.V_YYYYMMDD;
                    END IF;
                END IF;
                IF v_rp_cnt = 0 AND v_rp_price IS NOT NULL THEN
                    UPDATE GT_F021_SALES_PLAN_RTF T
                       SET T.V_QTY = r.V_QTY * v_rp_price
                     WHERE T.V_MEASURE = 'SalesAmt_' || m.PM
                       AND T.V_ACTIVE_FLAG <> 'D'
                       AND T.V_DIVISION_ID = r.V_DIVISION_ID
                       AND NVL(T.V_PROJECT_CODE, '/')  = NVL(r.V_PROJECT_CODE, '/')
                       AND NVL(T.V_SCM_SITE_ID, '/')   = NVL(r.V_SCM_SITE_ID, '/')
                       AND NVL(T.V_PLANT_SITE_ID, '/') = NVL(r.V_PLANT_SITE_ID, '/')
                       AND NVL(T.V_ITEM_ID, '/')       = NVL(r.V_ITEM_ID, '/')
                       AND NVL(T.V_DOM_EXP, '/')       = NVL(r.V_DOM_EXP, '/')
                       AND NVL(T.V_FCST_TYPE, '/')     = NVL(r.V_FCST_TYPE, '/')
                       AND NVL(T.V_INCOTERMS, '/')     = NVL(r.V_INCOTERMS, '/')
                       AND T.V_YYYYMMDD = r.V_YYYYMMDD
                       AND T.V_CELL_PROD_SITE_ID = CASE WHEN (r.V_DIVISION_ID = '40' OR SUBSTR(r.V_DIVISION_ID, 1, 2) = '81') THEN NVL(r.V_CELL_PROD_SITE_ID, '-') ELSE '-' END;
                END IF;
            END;
        END LOOP;
    END LOOP;
    --=============================================================================================================
    -- DM_PLN_SALES_PLAN INSERT (RTF_SYS_RP 계열)
    --=============================================================================================================
    INSERT INTO DM_PLN_SALES_PLAN
    (DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID,
     DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, YYYYMMDD, CURRENCY, QTY,
     CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE,
     ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10,
     CELL_PROD_SITE_ID, PRDN_CTRY, PRDN_CTRY_OPT, MDL_GR, GR_ID)   /* [82] 2026-11-27 ZIONEX 원장 값 이어 담기 */
    SELECT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID
         , V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_YYYYMMDD, V_CURRENCY, V_QTY
         , V_CREATED_BY, SYSDATE, V_LAST_UPDATED_BY, SYSDATE
         , V_DEPT_ID, V_FROM_SITE_ID, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
         -- , V_CELL_PROD_SITE_ID   --*[2026-09-22] POJ 원본
         -- [2026-09-22 / POJ] AS-IS 2170줄 — DM_PLN_SALES_PLAN 적재값
         --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
         , CASE WHEN (V_DIVISION_ID = '40' OR SUBSTR(V_DIVISION_ID, 1, 2) = '81') THEN NVL(V_CELL_PROD_SITE_ID, '-') ELSE '-' END --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.
         , CASE WHEN V_DIVISION_ID = '82' THEN NVL((SELECT MAX(SA1.PRDN_CTRY) FROM DM_PLN_MKT_FCST SA1 WHERE SA1.DIVISION_ID = V_DIVISION_ID AND SA1.PROJECT_CODE = V_PROJECT_CODE AND SA1.SCM_SITE_ID = V_SCM_SITE_ID AND SA1.ITEM_ID = V_ITEM_ID AND SA1.DOM_EXP = V_DOM_EXP AND SA1.FCST_TYPE = V_FCST_TYPE AND SA1.INCOTERMS = V_INCOTERMS AND SA1.MEASURE = 'MKT_FCST' /* [2026-11-29 PC MKT_FCST] */), '99') END AS PRDN_CTRY   /* [82] 2026-11-27 ZIONEX 원장 값 이어 담기 */
         , CASE WHEN V_DIVISION_ID = '82' THEN (SELECT CASE WHEN MAX(SA2.PRDN_CTRY) IS NULL THEN 'N/A' ELSE MAX(SA2.PRDN_CTRY_OPT) END FROM DM_PLN_MKT_FCST SA2 WHERE SA2.DIVISION_ID = V_DIVISION_ID AND SA2.PROJECT_CODE = V_PROJECT_CODE AND SA2.SCM_SITE_ID = V_SCM_SITE_ID AND SA2.ITEM_ID = V_ITEM_ID AND SA2.DOM_EXP = V_DOM_EXP AND SA2.FCST_TYPE = V_FCST_TYPE AND SA2.INCOTERMS = V_INCOTERMS AND SA2.MEASURE = 'MKT_FCST' /* [2026-11-29 PC MKT_FCST] */) END AS PRDN_CTRY_OPT
         , CASE WHEN V_DIVISION_ID = '82' THEN CASE WHEN INSTR(V_ITEM_ID, '-') > 0 THEN SUBSTR(V_ITEM_ID, 1, INSTR(V_ITEM_ID, '-') - 1) ELSE SUBSTR(V_ITEM_ID, 1, 12) END END AS MDL_GR
         , CASE WHEN V_DIVISION_ID = '82' THEN (SELECT MAX(SA3.GR_ID) FROM DM_PLN_MKT_FCST SA3 WHERE SA3.DIVISION_ID = V_DIVISION_ID AND SA3.PROJECT_CODE = V_PROJECT_CODE AND SA3.SCM_SITE_ID = V_SCM_SITE_ID AND SA3.ITEM_ID = V_ITEM_ID) END AS GR_ID
    FROM   GT_F021_SALES_PLAN_RTF
    WHERE  V_MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_KRW','SalesAmt_LOC','SalesAmt_USD')
    AND    V_ACTIVE_FLAG <> 'D';
    n_insert_count := n_insert_count + SQL%ROWCOUNT;
    -- HISTORY INSERT
    INSERT INTO DM_PLN_SALES_PLAN_H
    (DIVISION_ID, HISTORY_SEQ, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID,
     DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, YYYYMMDD, CURRENCY, QTY,
     CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE,
     ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10,
     CELL_PROD_SITE_ID,
     PRDN_CTRY, PRDN_CTRY_OPT, MDL_GR, GR_ID, PRC_RPSN)   /* [DMF0021_01] 2026-11-13 이력에 생산국가 · 모델그룹 · 그룹ID · 판가대표 기록 */
    SELECT A.V_DIVISION_ID, SEQ1_DM_PLN_SALES_PLAN_H.NEXTVAL, A.V_PROJECT_CODE, A.V_SCM_SITE_ID, A.V_PLANT_SITE_ID, A.V_ITEM_ID   -- 2026.10.12 POJ 빈 값 처리 원본 주석 정리(로직 변경 없음)
         , A.V_DOM_EXP, A.V_FCST_TYPE, A.V_INCOTERMS, A.V_MEASURE, A.V_YYYYMMDD, A.V_CURRENCY, A.V_QTY
         , A.V_CREATED_BY, SYSDATE, A.V_LAST_UPDATED_BY, SYSDATE
         , A.V_DEPT_ID, A.V_FROM_SITE_ID, NULL, NULL, NULL, NULL, NULL, NULL, NULL, A.V_ACTIVE_FLAG
         -- , V_CELL_PROD_SITE_ID   --*[2026-09-22] POJ 원본
         -- [2026-09-22 / POJ] AS-IS 2206줄 — DM_PLN_SALES_PLAN_H 적재값
         --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
         , CASE WHEN (A.V_DIVISION_ID = '40' OR SUBSTR(A.V_DIVISION_ID, 1, 2) = '81') THEN NVL(A.V_CELL_PROD_SITE_ID, '-') ELSE '-' END --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.
         , IB.PRDN_CTRY, IB.PRDN_CTRY_OPT, CASE WHEN INSTR(A.V_ITEM_ID, '-') > 0 THEN SUBSTR(A.V_ITEM_ID, 1, INSTR(A.V_ITEM_ID, '-') - 1) ELSE SUBSTR(A.V_ITEM_ID, 1, 12) END, NVL(BG.GROUP_ID, B.GROUP_ID), IA.PRC_RPSN
      FROM GT_F021_SALES_PLAN_RTF A
         , SCP_MST_ITEM_GROUP_DETAIL B   /* 그룹ID (82 외) */
         , (SELECT DIVISION_ID
                 , PROJECT_CODE
                 , SCM_SITE_ID
                 , ITEM_ID
                 , MAX(GR_ID) AS GROUP_ID
              FROM DM_PLN_SALES_PLAN
             WHERE GR_ID IS NOT NULL
               AND DIVISION_ID = '82'
               AND DIVISION_ID IN (SELECT V_DIVISION_ID
                                     FROM GT_F021_SALES_PLAN_RTF)
             GROUP BY DIVISION_ID
                    , PROJECT_CODE
                    , SCM_SITE_ID
                    , ITEM_ID) BG   /* [82] 2026-11-26 GR_ID 원장 유지 : 그룹ID = 원장 같은 키 값 */
         , (SELECT DIVISION_ID
                 , PROJECT_CODE
                 , SCM_SITE_ID
                 , MDL_GR
                 , INCOTERMS
                 , FCST_TYPE
                 , MAX(PRC_RPSN) AS PRC_RPSN
              FROM SCM_MST_FUTURE_PRICE_MDL_GR
             WHERE DIVISION_ID IN (SELECT V_DIVISION_ID
                                     FROM GT_F021_SALES_PLAN_RTF)
             GROUP BY DIVISION_ID
                    , PROJECT_CODE
                    , SCM_SITE_ID
                    , MDL_GR
                    , INCOTERMS
                    , FCST_TYPE) IA   /* 판가대표 */
         , (SELECT DIVISION_ID
                 , PROJECT_CODE
                 , SCM_SITE_ID
                 , ITEM_ID
                 , DOM_EXP
                 , FCST_TYPE
                 , INCOTERMS
                 , PLANT_SITE_ID
                 , MAX(PRDN_CTRY) AS PRDN_CTRY
                 , MAX(PRDN_CTRY_OPT) AS PRDN_CTRY_OPT
              FROM DM_PLN_MKT_FCST
             WHERE DIVISION_ID IN (SELECT V_DIVISION_ID
                                     FROM GT_F021_SALES_PLAN_RTF)
               AND PRDN_CTRY IS NOT NULL
               AND MEASURE   = 'MKT_FCST'
               AND YYYYMMDD >= TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD')
             GROUP BY DIVISION_ID
                    , PROJECT_CODE
                    , SCM_SITE_ID
                    , ITEM_ID
                    , DOM_EXP
                    , FCST_TYPE
                    , INCOTERMS
                    , PLANT_SITE_ID) IB   /* 생산국가 : 같은 키 MKT FCST(당주 이후) 값 */
     WHERE B.DIVISION_ID(+)    = A.V_DIVISION_ID
       AND B.PROJECT_CODE(+)   = A.V_PROJECT_CODE
       AND B.ITEM_ID(+)        = A.V_ITEM_ID
       AND B.DIVISION_ID(+)   <> '82'
       AND BG.DIVISION_ID(+)   = A.V_DIVISION_ID
       AND BG.PROJECT_CODE(+)  = A.V_PROJECT_CODE
       AND BG.SCM_SITE_ID(+)   = A.V_SCM_SITE_ID
       AND BG.ITEM_ID(+)       = A.V_ITEM_ID
       AND IA.DIVISION_ID(+)   = A.V_DIVISION_ID
       AND IA.PROJECT_CODE(+)  = A.V_PROJECT_CODE
       AND IA.SCM_SITE_ID(+)   = A.V_SCM_SITE_ID
       AND IA.MDL_GR(+)        = CASE WHEN INSTR(A.V_ITEM_ID, '-') > 0 THEN SUBSTR(A.V_ITEM_ID, 1, INSTR(A.V_ITEM_ID, '-') - 1) ELSE SUBSTR(A.V_ITEM_ID, 1, 12) END
       AND IA.INCOTERMS(+)     = A.V_INCOTERMS
       AND IA.FCST_TYPE(+)     = A.V_FCST_TYPE
       AND IB.DIVISION_ID(+)   = A.V_DIVISION_ID
       AND IB.PROJECT_CODE(+)  = A.V_PROJECT_CODE
       AND IB.SCM_SITE_ID(+)   = A.V_SCM_SITE_ID
       AND IB.ITEM_ID(+)       = A.V_ITEM_ID
       AND IB.DOM_EXP(+)       = A.V_DOM_EXP
       AND IB.FCST_TYPE(+)     = A.V_FCST_TYPE
       AND IB.INCOTERMS(+)     = A.V_INCOTERMS
       AND IB.PLANT_SITE_ID(+) = A.V_PLANT_SITE_ID
       AND A.V_MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_KRW','SalesAmt_LOC','SalesAmt_USD');
    n_insert_count := n_insert_count + SQL%ROWCOUNT;
    --=============================================================================================================
    -- [PJ2025-50017] CFM_MKT_DEMAND_PLAN / MKT_FCST 동기화
    --=============================================================================================================
    INSERT INTO GT_F021_SALES_PLAN_INSERT
    (V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID,
     V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_LAST_UPDATED_BY,
     V_CELL_PROD_SITE_ID, V_YYYYMM, V_FROM_SITE_ID)
    SELECT DISTINCT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID
         , V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_LAST_UPDATED_BY
         -- , V_CELL_PROD_SITE_ID, SUBSTR(V_YYYYMMDD,1,6), V_FROM_SITE_ID   --*[2026-09-22] POJ 원본
         -- [2026-09-22 / POJ] AS-IS 2226줄 — 확정계획 동기화 키(#TEMP_SALES_PLAN_INSERT 짝)
         --[E20260512-000502]_자동차 사업부 FROM SITE ID 추가하였으므로 81도 추가
         , CASE WHEN (V_DIVISION_ID = '40' OR SUBSTR(V_DIVISION_ID, 1, 2) = '81') THEN NVL(V_CELL_PROD_SITE_ID, '-') ELSE '-' END, SUBSTR(V_YYYYMMDD,1,6), V_FROM_SITE_ID --[E20260507-000749]_40 사업부 외에는 의미없는 값으로 CASE문으로 변경한다.
    FROM   GT_F021_SALES_PLAN_RTF;
    --COMMIT;
    -- 2026.10.12 POJ 원장 변경 뒤 통계 수집 삭제(실행 때 확정되어 뒤 단계 오류 시 되돌림 불가 · AS-IS 한 트랜잭션) (START)
    --DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_F021_SALES_PLAN_INSERT',
        --ESTIMATE_PERCENT => DBMS_STATS.AUTO_SAMPLE_SIZE, METHOD_OPT => 'FOR ALL COLUMNS SIZE 1', NO_INVALIDATE => FALSE);
    -- 2026.10.12 POJ 원장 변경 뒤 통계 수집 삭제 (END)
    -- DELETE CFM_MKT_DEMAND_PLAN
    DELETE FROM DM_PLN_CFM_MKT_DEMAND_PLAN
    WHERE DIVISION_ID = v_division_id_val
    AND   MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_LOC','SalesAmt_USD','SalesAmt_KRW')
    AND   EXISTS (
        SELECT 1 FROM GT_F021_SALES_PLAN_INSERT Z
        WHERE Z.V_DIVISION_ID      = DM_PLN_CFM_MKT_DEMAND_PLAN.DIVISION_ID
        AND   Z.V_PROJECT_CODE     = DM_PLN_CFM_MKT_DEMAND_PLAN.PROJECT_CODE
        AND   Z.V_SCM_SITE_ID      = DM_PLN_CFM_MKT_DEMAND_PLAN.SCM_SITE_ID
        AND   Z.V_ITEM_ID          = DM_PLN_CFM_MKT_DEMAND_PLAN.ITEM_ID
        AND   Z.V_DOM_EXP          = DM_PLN_CFM_MKT_DEMAND_PLAN.DOM_EXP
        AND   Z.V_FCST_TYPE        = DM_PLN_CFM_MKT_DEMAND_PLAN.FCST_TYPE
        AND   Z.V_INCOTERMS        = DM_PLN_CFM_MKT_DEMAND_PLAN.INCOTERMS
        AND   Z.V_MEASURE          = DM_PLN_CFM_MKT_DEMAND_PLAN.MEASURE
        AND   Z.V_PLANT_SITE_ID = CASE WHEN DM_PLN_CFM_MKT_DEMAND_PLAN.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(DM_PLN_CFM_MKT_DEMAND_PLAN.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE DM_PLN_CFM_MKT_DEMAND_PLAN.PLANT_SITE_ID END   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
--        AND   Z.V_CELL_PROD_SITE_ID = DM_PLN_CFM_MKT_DEMAND_PLAN.CELL_PROD_SITE_ID
        AND   CASE WHEN (DM_PLN_CFM_MKT_DEMAND_PLAN.DIVISION_ID = '40' OR SUBSTR(DM_PLN_CFM_MKT_DEMAND_PLAN.DIVISION_ID, 1, 2) = '81') THEN NVL(DM_PLN_CFM_MKT_DEMAND_PLAN.CELL_PROD_SITE_ID, '-') ELSE '-' END = Z.V_CELL_PROD_SITE_ID
        AND   Z.V_YYYYMM           = SUBSTR(DM_PLN_CFM_MKT_DEMAND_PLAN.YYYYMMDD, 1, 6)
    );
    n_del_count := n_del_count + SQL%ROWCOUNT;
    -- INSERT CFM_MKT_DEMAND_PLAN
    INSERT INTO DM_PLN_CFM_MKT_DEMAND_PLAN
    (DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS,
     MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE,
     LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5,
     ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10)
    SELECT A.DIVISION_ID, A.PROJECT_CODE, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS
         , A.MEASURE, A.PLANT_SITE_ID, A.CELL_PROD_SITE_ID, A.YYYYMMDD, A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE
         , A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, NULL, Z.V_FROM_SITE_ID, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
    FROM   DM_PLN_SALES_PLAN A
    JOIN   GT_F021_SALES_PLAN_INSERT Z
        ON  A.DIVISION_ID          = Z.V_DIVISION_ID
        AND A.PROJECT_CODE         = Z.V_PROJECT_CODE
        AND A.SCM_SITE_ID          = Z.V_SCM_SITE_ID
        AND A.ITEM_ID              = Z.V_ITEM_ID
        AND A.DOM_EXP              = Z.V_DOM_EXP
        AND A.FCST_TYPE            = Z.V_FCST_TYPE
        AND A.INCOTERMS            = Z.V_INCOTERMS
        AND A.MEASURE              = Z.V_MEASURE
        AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
--        AND A.CELL_PROD_SITE_ID    = Z.V_CELL_PROD_SITE_ID
        AND CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = Z.V_CELL_PROD_SITE_ID
        AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
    WHERE  A.DIVISION_ID = v_division_id_val
    AND    A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_LOC','SalesAmt_USD','SalesAmt_KRW');
    n_insert_count := n_insert_count + SQL%ROWCOUNT;
    -- DELETE/INSERT DM_PLN_MKT_FCST
    DELETE FROM DM_PLN_MKT_FCST
    WHERE DIVISION_ID = v_division_id_val
    AND   MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP')
    AND   EXISTS (
        SELECT 1 FROM GT_F021_SALES_PLAN_INSERT Z
        WHERE Z.V_DIVISION_ID   = DM_PLN_MKT_FCST.DIVISION_ID
        AND   Z.V_PROJECT_CODE  = DM_PLN_MKT_FCST.PROJECT_CODE
        AND   Z.V_SCM_SITE_ID   = DM_PLN_MKT_FCST.SCM_SITE_ID
        AND   Z.V_ITEM_ID       = DM_PLN_MKT_FCST.ITEM_ID
        AND   Z.V_DOM_EXP       = DM_PLN_MKT_FCST.DOM_EXP
        AND   Z.V_FCST_TYPE     = DM_PLN_MKT_FCST.FCST_TYPE
        AND   Z.V_INCOTERMS     = DM_PLN_MKT_FCST.INCOTERMS
        AND   Z.V_MEASURE       = DM_PLN_MKT_FCST.MEASURE
        AND   Z.V_PLANT_SITE_ID = CASE WHEN DM_PLN_MKT_FCST.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(DM_PLN_MKT_FCST.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE DM_PLN_MKT_FCST.PLANT_SITE_ID END   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
        AND   Z.V_YYYYMM        = SUBSTR(DM_PLN_MKT_FCST.YYYYMMDD, 1, 6)
    );
    n_del_count := n_del_count + SQL%ROWCOUNT;
    INSERT INTO DM_PLN_MKT_FCST
    (DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS,
     MEASURE, PLANT_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE)
    SELECT A.DIVISION_ID, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS
         , A.MEASURE, A.PLANT_SITE_ID, A.YYYYMMDD, SUM(A.QTY), MAX(A.LAST_UPDATED_BY), MAX(A.LAST_UPDATE_DATE)
         , MAX(A.LAST_UPDATED_BY), MAX(A.LAST_UPDATE_DATE)
    FROM   DM_PLN_SALES_PLAN A
--    JOIN   GT_F021_SALES_PLAN_INSERT Z
    JOIN   (SELECT DISTINCT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_PLANT_SITE_ID, V_YYYYMM FROM GT_F021_SALES_PLAN_INSERT) Z   --  2026.11.25 AJS
        ON  A.DIVISION_ID          = Z.V_DIVISION_ID
        AND A.PROJECT_CODE         = Z.V_PROJECT_CODE
        AND A.SCM_SITE_ID          = Z.V_SCM_SITE_ID
        AND A.ITEM_ID              = Z.V_ITEM_ID
        AND A.DOM_EXP              = Z.V_DOM_EXP
        AND A.FCST_TYPE            = Z.V_FCST_TYPE
        AND A.INCOTERMS            = Z.V_INCOTERMS
        AND A.MEASURE              = Z.V_MEASURE
        AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
--        AND A.CELL_PROD_SITE_ID    = Z.V_CELL_PROD_SITE_ID
--        AND CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = Z.V_CELL_PROD_SITE_ID   --  2026.11.25 AJS
        AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
    WHERE  A.DIVISION_ID = v_division_id_val
    AND    A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP')
    GROUP BY A.DIVISION_ID, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP
           , A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.YYYYMMDD;
    n_insert_count := n_insert_count + SQL%ROWCOUNT;
    --=============================================================================================================
    -- VERSION 기반 _C 테이블 동기화 (MF_W, SF_W)
    --=============================================================================================================
    -- MF_W VERSION
    SELECT MAX(VERSION_NO) INTO v_max_mf_w_version
    FROM   DM_MST_VERSION
    WHERE  DIVISION_ID  = v_division_id_val
    AND    VERSION_TYPE = 'MF_W'
    AND    YYYYMMDD    >= v_cutoff_start
    AND    YYYYMMDD     < v_cutoff_end;
    IF v_max_mf_w_version IS NOT NULL THEN
        SELECT YYYYMMDD INTO v_max_mf_w_yyyymmdd
        FROM   DM_MST_VERSION
        WHERE  DIVISION_ID  = v_division_id_val
        AND    VERSION_NO   = v_max_mf_w_version
        AND    VERSION_TYPE = 'MF_W';
        -- DELETE/INSERT DM_PLN_CFM_MKT_DEMAND_PLAN_C (MF_W)
        DELETE FROM DM_PLN_CFM_MKT_DEMAND_PLAN_C
        WHERE DIVISION_ID = v_division_id_val AND VERSION_NO = v_max_mf_w_version AND CUTOFF_TYPE = 'MF_W'
        AND MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_LOC','SalesAmt_USD','SalesAmt_KRW')
--        AND EXISTS (SELECT 1 FROM GT_F021_SALES_PLAN_INSERT Z WHERE Z.V_DIVISION_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.DIVISION_ID AND Z.V_PROJECT_CODE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.PROJECT_CODE AND Z.V_SCM_SITE_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.SCM_SITE_ID AND Z.V_ITEM_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.ITEM_ID AND Z.V_DOM_EXP = DM_PLN_CFM_MKT_DEMAND_PLAN_C.DOM_EXP AND Z.V_FCST_TYPE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.FCST_TYPE AND Z.V_INCOTERMS = DM_PLN_CFM_MKT_DEMAND_PLAN_C.INCOTERMS AND Z.V_MEASURE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.MEASURE AND Z.V_PLANT_SITE_ID = CASE WHEN DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID,CHR(0),' ')) IS NULL OR TRIM(DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID) IN ('-','--') THEN '-' ELSE DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID END AND Z.V_CELL_PROD_SITE_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.CELL_PROD_SITE_ID AND Z.V_YYYYMM = SUBSTR(DM_PLN_CFM_MKT_DEMAND_PLAN_C.YYYYMMDD,1,6));
        AND EXISTS (SELECT 1 FROM GT_F021_SALES_PLAN_INSERT Z WHERE Z.V_DIVISION_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.DIVISION_ID AND Z.V_PROJECT_CODE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.PROJECT_CODE AND Z.V_SCM_SITE_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.SCM_SITE_ID AND Z.V_ITEM_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.ITEM_ID AND Z.V_DOM_EXP = DM_PLN_CFM_MKT_DEMAND_PLAN_C.DOM_EXP AND Z.V_FCST_TYPE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.FCST_TYPE AND Z.V_INCOTERMS = DM_PLN_CFM_MKT_DEMAND_PLAN_C.INCOTERMS AND Z.V_MEASURE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.MEASURE AND Z.V_PLANT_SITE_ID = CASE WHEN DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID END AND CASE WHEN (Z.V_DIVISION_ID = '40' OR SUBSTR(Z.V_DIVISION_ID, 1, 2) = '81') THEN NVL(Z.V_CELL_PROD_SITE_ID, '-') ELSE '-' END = DM_PLN_CFM_MKT_DEMAND_PLAN_C.CELL_PROD_SITE_ID AND Z.V_YYYYMM = SUBSTR(DM_PLN_CFM_MKT_DEMAND_PLAN_C.YYYYMMDD,1,6));
        n_del_count := n_del_count + SQL%ROWCOUNT;
        INSERT INTO DM_PLN_CFM_MKT_DEMAND_PLAN_C
        (DIVISION_ID, VERSION_NO, CUTOFF_TYPE, CUTOFF_YYYYMMDD, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10)
--        SELECT A.DIVISION_ID, v_max_mf_w_version, 'MF_W', v_max_mf_w_yyyymmdd, A.PROJECT_CODE, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.CELL_PROD_SITE_ID, A.YYYYMMDD, A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, NULL, Z.V_FROM_SITE_ID, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
        -- SELECT A.DIVISION_ID, v_max_mf_w_version, 'MF_W', v_max_mf_w_yyyymmdd, A.PROJECT_CODE, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END, A.YYYYMMDD, A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, NULL, Z.V_FROM_SITE_ID, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
        -- [2026-09-22 / POJ] AS-IS 2411~2442줄 — 접혀서 같아진 키를 합쳐 넣도록 A.QTY 를 SUM 으로 바꾼다
        SELECT A.DIVISION_ID, v_max_mf_w_version, 'MF_W', v_max_mf_w_yyyymmdd, A.PROJECT_CODE, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END, A.YYYYMMDD, SUM(A.QTY), A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, NULL, Z.V_FROM_SITE_ID, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
--        FROM DM_PLN_SALES_PLAN A JOIN GT_F021_SALES_PLAN_INSERT Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL OR TRIM(A.PLANT_SITE_ID) IN ('-','--') THEN '-' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND A.CELL_PROD_SITE_ID = Z.V_CELL_PROD_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
        FROM DM_PLN_SALES_PLAN A JOIN GT_F021_SALES_PLAN_INSERT Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = Z.V_CELL_PROD_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
        WHERE A.DIVISION_ID = v_division_id_val AND A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_LOC','SalesAmt_USD','SalesAmt_KRW')
        --[E20260507-000749]_40 사업부 외에는 Cell Prod Site가 명확히 있지 않으므로, 뺀값을 SUM한 후에 INSERT 한다
        GROUP BY A.DIVISION_ID, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END /* [E20261009-GRPBYFIX] GROUP BY 식 = SELECT 식 */, A.YYYYMMDD, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, Z.V_FROM_SITE_ID;   -- 2026.10.12 POJ AS-IS 로직 그대로 '-' 사용(ISNULL(CELL_PROD_SITE_ID,'-'), 생산지 미지정 값)
        n_insert_count := n_insert_count + SQL%ROWCOUNT;
        -- DELETE/INSERT DM_PLN_MKT_FCST_C (MF_W)
        DELETE FROM DM_PLN_MKT_FCST_C WHERE DIVISION_ID = v_division_id_val AND VERSION_NO = v_max_mf_w_version AND CUTOFF_TYPE = 'MF_W' AND MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP') AND EXISTS (SELECT 1 FROM GT_F021_SALES_PLAN_INSERT Z WHERE Z.V_DIVISION_ID = DM_PLN_MKT_FCST_C.DIVISION_ID AND Z.V_PROJECT_CODE = DM_PLN_MKT_FCST_C.PROJECT_CODE AND Z.V_SCM_SITE_ID = DM_PLN_MKT_FCST_C.SCM_SITE_ID AND Z.V_ITEM_ID = DM_PLN_MKT_FCST_C.ITEM_ID AND Z.V_DOM_EXP = DM_PLN_MKT_FCST_C.DOM_EXP AND Z.V_FCST_TYPE = DM_PLN_MKT_FCST_C.FCST_TYPE AND Z.V_INCOTERMS = DM_PLN_MKT_FCST_C.INCOTERMS AND Z.V_MEASURE = DM_PLN_MKT_FCST_C.MEASURE AND Z.V_PLANT_SITE_ID = CASE WHEN DM_PLN_MKT_FCST_C.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(DM_PLN_MKT_FCST_C.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE DM_PLN_MKT_FCST_C.PLANT_SITE_ID END AND Z.V_YYYYMM = SUBSTR(DM_PLN_MKT_FCST_C.YYYYMMDD,1,6));   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
        n_del_count := n_del_count + SQL%ROWCOUNT;
        INSERT INTO DM_PLN_MKT_FCST_C
        (DIVISION_ID, VERSION_NO, CUTOFF_TYPE, CUTOFF_YYYYMMDD, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE)
        SELECT A.DIVISION_ID, v_max_mf_w_version, 'MF_W', v_max_mf_w_yyyymmdd, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.YYYYMMDD, SUM(A.QTY), MAX(A.LAST_UPDATED_BY), MAX(A.LAST_UPDATE_DATE), MAX(A.LAST_UPDATED_BY), MAX(A.LAST_UPDATE_DATE)
--        FROM DM_PLN_SALES_PLAN A JOIN GT_F021_SALES_PLAN_INSERT Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL OR TRIM(A.PLANT_SITE_ID) IN ('-','--') THEN '-' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND A.CELL_PROD_SITE_ID = Z.V_CELL_PROD_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
--        FROM DM_PLN_SALES_PLAN A JOIN GT_F021_SALES_PLAN_INSERT Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = Z.V_CELL_PROD_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
        FROM DM_PLN_SALES_PLAN A JOIN (SELECT DISTINCT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_PLANT_SITE_ID, V_YYYYMM FROM GT_F021_SALES_PLAN_INSERT) Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM   --  2026.11.25 AJS
        WHERE A.DIVISION_ID = v_division_id_val AND A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP')
        GROUP BY A.DIVISION_ID, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.YYYYMMDD;
        n_insert_count := n_insert_count + SQL%ROWCOUNT;
        /* [2026-11-18] 다시 넣은 RTF 행 : 같은 버전 · 같은 키 행의 생산국가 · 생산국가옵션 · 모델그룹 · 그룹ID */
        UPDATE DM_PLN_MKT_FCST_C A
           SET ( A.PRDN_CTRY
               , A.PRDN_CTRY_OPT
               , A.MDL_GR
               , A.GR_ID )
             = ( SELECT MAX(B.PRDN_CTRY)
                      , MAX(B.PRDN_CTRY_OPT)
                      , NVL(MAX(B.MDL_GR), CASE WHEN INSTR(A.ITEM_ID, '-') > 0 THEN SUBSTR(A.ITEM_ID, 1, INSTR(A.ITEM_ID, '-') - 1) ELSE SUBSTR(A.ITEM_ID, 1, 12) END)
                      , MAX(B.GR_ID)
                   FROM DM_PLN_MKT_FCST_C B
                  WHERE B.DIVISION_ID          = A.DIVISION_ID
                    AND B.VERSION_NO           = A.VERSION_NO
                    AND B.CUTOFF_TYPE          = A.CUTOFF_TYPE
                    AND B.CUTOFF_YYYYMMDD      = A.CUTOFF_YYYYMMDD
                    AND B.CUTOFF_YYYYMMDD_DATE = A.CUTOFF_YYYYMMDD_DATE
                    AND B.PROJECT_CODE         = A.PROJECT_CODE
                    AND B.SCM_SITE_ID          = A.SCM_SITE_ID
                    AND B.ITEM_ID              = A.ITEM_ID
                    AND B.DOM_EXP              = A.DOM_EXP
                    AND B.FCST_TYPE            = A.FCST_TYPE
                    AND B.INCOTERMS            = A.INCOTERMS
                    AND B.MDL_GR               IS NOT NULL )
         WHERE A.MDL_GR               IS NULL
           AND A.CUTOFF_TYPE          = 'MF_W'
           AND A.DIVISION_ID          = v_division_id_val
           AND A.VERSION_NO           = v_max_mf_w_version
           AND A.CUTOFF_YYYYMMDD_DATE = TO_DATE(v_max_mf_w_yyyymmdd, 'YYYYMMDD');
    END IF;
    -- SF_W VERSION (동일 패턴)
    SELECT MAX(VERSION_NO) INTO v_max_sf_w_version
    FROM   DM_MST_VERSION
    WHERE  DIVISION_ID  = v_division_id_val
    AND    VERSION_TYPE = 'SF_W'
    AND    YYYYMMDD    >= v_cutoff_start
    AND    YYYYMMDD     < v_cutoff_end;
    IF v_max_sf_w_version IS NOT NULL THEN
        SELECT YYYYMMDD INTO v_max_sf_w_yyyymmdd
        FROM   DM_MST_VERSION
        WHERE  DIVISION_ID  = v_division_id_val AND VERSION_NO = v_max_sf_w_version AND VERSION_TYPE = 'SF_W';
--        DELETE FROM DM_PLN_CFM_MKT_DEMAND_PLAN_C WHERE DIVISION_ID = v_division_id_val AND VERSION_NO = v_max_sf_w_version AND CUTOFF_TYPE = 'SF_W' AND MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_LOC','SalesAmt_USD','SalesAmt_KRW') AND EXISTS (SELECT 1 FROM GT_F021_SALES_PLAN_INSERT Z WHERE Z.V_DIVISION_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.DIVISION_ID AND Z.V_PROJECT_CODE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.PROJECT_CODE AND Z.V_SCM_SITE_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.SCM_SITE_ID AND Z.V_ITEM_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.ITEM_ID AND Z.V_DOM_EXP = DM_PLN_CFM_MKT_DEMAND_PLAN_C.DOM_EXP AND Z.V_FCST_TYPE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.FCST_TYPE AND Z.V_INCOTERMS = DM_PLN_CFM_MKT_DEMAND_PLAN_C.INCOTERMS AND Z.V_MEASURE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.MEASURE AND Z.V_PLANT_SITE_ID = CASE WHEN DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID,CHR(0),' ')) IS NULL OR TRIM(DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID) IN ('-','--') THEN '-' ELSE DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID END AND Z.V_CELL_PROD_SITE_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.CELL_PROD_SITE_ID AND Z.V_YYYYMM = SUBSTR(DM_PLN_CFM_MKT_DEMAND_PLAN_C.YYYYMMDD,1,6));
        DELETE FROM DM_PLN_CFM_MKT_DEMAND_PLAN_C WHERE DIVISION_ID = v_division_id_val AND VERSION_NO = v_max_sf_w_version AND CUTOFF_TYPE = 'SF_W' AND MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_LOC','SalesAmt_USD','SalesAmt_KRW') AND EXISTS (SELECT 1 FROM GT_F021_SALES_PLAN_INSERT Z WHERE Z.V_DIVISION_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.DIVISION_ID AND Z.V_PROJECT_CODE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.PROJECT_CODE AND Z.V_SCM_SITE_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.SCM_SITE_ID AND Z.V_ITEM_ID = DM_PLN_CFM_MKT_DEMAND_PLAN_C.ITEM_ID AND Z.V_DOM_EXP = DM_PLN_CFM_MKT_DEMAND_PLAN_C.DOM_EXP AND Z.V_FCST_TYPE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.FCST_TYPE AND Z.V_INCOTERMS = DM_PLN_CFM_MKT_DEMAND_PLAN_C.INCOTERMS AND Z.V_MEASURE = DM_PLN_CFM_MKT_DEMAND_PLAN_C.MEASURE AND Z.V_PLANT_SITE_ID = CASE WHEN DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE DM_PLN_CFM_MKT_DEMAND_PLAN_C.PLANT_SITE_ID END AND CASE WHEN (DM_PLN_CFM_MKT_DEMAND_PLAN_C.DIVISION_ID = '40' OR SUBSTR(DM_PLN_CFM_MKT_DEMAND_PLAN_C.DIVISION_ID, 1, 2) = '81') THEN NVL(DM_PLN_CFM_MKT_DEMAND_PLAN_C.CELL_PROD_SITE_ID, '-') ELSE '-' END = Z.V_CELL_PROD_SITE_ID AND Z.V_YYYYMM = SUBSTR(DM_PLN_CFM_MKT_DEMAND_PLAN_C.YYYYMMDD,1,6));
        INSERT INTO DM_PLN_CFM_MKT_DEMAND_PLAN_C
        (DIVISION_ID, VERSION_NO, CUTOFF_TYPE, CUTOFF_YYYYMMDD, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10)
        SELECT A.DIVISION_ID, v_max_sf_w_version, 'SF_W', v_max_sf_w_yyyymmdd, A.PROJECT_CODE, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.CELL_PROD_SITE_ID, A.YYYYMMDD, A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE, NULL, Z.V_FROM_SITE_ID, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
--        FROM DM_PLN_SALES_PLAN A JOIN GT_F021_SALES_PLAN_INSERT Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL OR TRIM(A.PLANT_SITE_ID) IN ('-','--') THEN '-' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND A.CELL_PROD_SITE_ID = Z.V_CELL_PROD_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
        FROM DM_PLN_SALES_PLAN A JOIN GT_F021_SALES_PLAN_INSERT Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = Z.V_CELL_PROD_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
        WHERE A.DIVISION_ID = v_division_id_val AND A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP','SalesAmt_LOC','SalesAmt_USD','SalesAmt_KRW');
        n_insert_count := n_insert_count + SQL%ROWCOUNT;
        DELETE FROM DM_PLN_MKT_FCST_C WHERE DIVISION_ID = v_division_id_val AND VERSION_NO = v_max_sf_w_version AND CUTOFF_TYPE = 'SF_W' AND MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP') AND EXISTS (SELECT 1 FROM GT_F021_SALES_PLAN_INSERT Z WHERE Z.V_DIVISION_ID = DM_PLN_MKT_FCST_C.DIVISION_ID AND Z.V_PROJECT_CODE = DM_PLN_MKT_FCST_C.PROJECT_CODE AND Z.V_SCM_SITE_ID = DM_PLN_MKT_FCST_C.SCM_SITE_ID AND Z.V_ITEM_ID = DM_PLN_MKT_FCST_C.ITEM_ID AND Z.V_DOM_EXP = DM_PLN_MKT_FCST_C.DOM_EXP AND Z.V_FCST_TYPE = DM_PLN_MKT_FCST_C.FCST_TYPE AND Z.V_INCOTERMS = DM_PLN_MKT_FCST_C.INCOTERMS AND Z.V_MEASURE = DM_PLN_MKT_FCST_C.MEASURE AND Z.V_PLANT_SITE_ID = CASE WHEN DM_PLN_MKT_FCST_C.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(DM_PLN_MKT_FCST_C.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE DM_PLN_MKT_FCST_C.PLANT_SITE_ID END AND Z.V_YYYYMM = SUBSTR(DM_PLN_MKT_FCST_C.YYYYMMDD,1,6));   -- 2026.10.12 POJ 생산지 빈 값 대체값 / 로 변경('-'·'--' 변환 삭제 · AS-IS 대체 없음 · NOT NULL 칸)
        n_del_count := n_del_count + SQL%ROWCOUNT;
        INSERT INTO DM_PLN_MKT_FCST_C
        (DIVISION_ID, VERSION_NO, CUTOFF_TYPE, CUTOFF_YYYYMMDD, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE)
        SELECT A.DIVISION_ID, v_max_sf_w_version, 'SF_W', v_max_sf_w_yyyymmdd, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.YYYYMMDD, SUM(A.QTY), MAX(A.LAST_UPDATED_BY), MAX(A.LAST_UPDATE_DATE), MAX(A.LAST_UPDATED_BY), MAX(A.LAST_UPDATE_DATE)
--        FROM DM_PLN_SALES_PLAN A JOIN GT_F021_SALES_PLAN_INSERT Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL OR TRIM(A.PLANT_SITE_ID) IN ('-','--') THEN '-' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND A.CELL_PROD_SITE_ID = Z.V_CELL_PROD_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
--        FROM DM_PLN_SALES_PLAN A JOIN GT_F021_SALES_PLAN_INSERT Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND CASE WHEN (A.DIVISION_ID = '40' OR SUBSTR(A.DIVISION_ID, 1, 2) = '81') THEN NVL(A.CELL_PROD_SITE_ID, '-') ELSE '-' END = Z.V_CELL_PROD_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM
        FROM DM_PLN_SALES_PLAN A JOIN (SELECT DISTINCT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_PLANT_SITE_ID, V_YYYYMM FROM GT_F021_SALES_PLAN_INSERT) Z ON A.DIVISION_ID = Z.V_DIVISION_ID AND A.PROJECT_CODE = Z.V_PROJECT_CODE AND A.SCM_SITE_ID = Z.V_SCM_SITE_ID AND A.ITEM_ID = Z.V_ITEM_ID AND A.DOM_EXP = Z.V_DOM_EXP AND A.FCST_TYPE = Z.V_FCST_TYPE AND A.INCOTERMS = Z.V_INCOTERMS AND A.MEASURE = Z.V_MEASURE AND CASE WHEN A.PLANT_SITE_ID IS NULL OR TRIM(REPLACE(A.PLANT_SITE_ID,CHR(0),' ')) IS NULL THEN '/' ELSE A.PLANT_SITE_ID END = Z.V_PLANT_SITE_ID AND SUBSTR(A.YYYYMMDD,1,6) = Z.V_YYYYMM   --  2026.11.25 AJS
        WHERE A.DIVISION_ID = v_division_id_val AND A.MEASURE IN ('RTF_SYS_RP','RTF','RTF_SCP')
        GROUP BY A.DIVISION_ID, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP,
        A.FCST_TYPE, A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.YYYYMMDD,
        v_max_sf_w_version, 'SF_W', v_max_sf_w_yyyymmdd;
        n_insert_count := n_insert_count + SQL%ROWCOUNT;
        /* [2026-11-18] 다시 넣은 RTF 행 : 같은 버전 · 같은 키 행의 생산국가 · 생산국가옵션 · 모델그룹 · 그룹ID */
        UPDATE DM_PLN_MKT_FCST_C A
           SET ( A.PRDN_CTRY
               , A.PRDN_CTRY_OPT
               , A.MDL_GR
               , A.GR_ID )
             = ( SELECT MAX(B.PRDN_CTRY)
                      , MAX(B.PRDN_CTRY_OPT)
                      , NVL(MAX(B.MDL_GR), CASE WHEN INSTR(A.ITEM_ID, '-') > 0 THEN SUBSTR(A.ITEM_ID, 1, INSTR(A.ITEM_ID, '-') - 1) ELSE SUBSTR(A.ITEM_ID, 1, 12) END)
                      , MAX(B.GR_ID)
                   FROM DM_PLN_MKT_FCST_C B
                  WHERE B.DIVISION_ID          = A.DIVISION_ID
                    AND B.VERSION_NO           = A.VERSION_NO
                    AND B.CUTOFF_TYPE          = A.CUTOFF_TYPE
                    AND B.CUTOFF_YYYYMMDD      = A.CUTOFF_YYYYMMDD
                    AND B.CUTOFF_YYYYMMDD_DATE = A.CUTOFF_YYYYMMDD_DATE
                    AND B.PROJECT_CODE         = A.PROJECT_CODE
                    AND B.SCM_SITE_ID          = A.SCM_SITE_ID
                    AND B.ITEM_ID              = A.ITEM_ID
                    AND B.DOM_EXP              = A.DOM_EXP
                    AND B.FCST_TYPE            = A.FCST_TYPE
                    AND B.INCOTERMS            = A.INCOTERMS
                    AND B.MDL_GR               IS NOT NULL )
         WHERE A.MDL_GR               IS NULL
           AND A.CUTOFF_TYPE          = 'SF_W'
           AND A.DIVISION_ID          = v_division_id_val
           AND A.VERSION_NO           = v_max_sf_w_version
           AND A.CUTOFF_YYYYMMDD_DATE = TO_DATE(v_max_sf_w_yyyymmdd, 'YYYYMMDD');
    END IF;
    COMMIT;
    -- 종료 LOG
    v_log_type    := 'END';
    v_log_message := '########## END of procedure ##########';
    v_description := 'delete_count= ' || TO_CHAR(n_del_count) || ' / insert_count= ' || TO_CHAR(n_insert_count);
    d_event_date  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
    IF P_ACTIVE_FLAG = 'I' THEN
        n_event_count := n_insert_count;
    ELSIF P_ACTIVE_FLAG = 'D' THEN
        n_event_count := n_del_count;
    END IF;
    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(n_event_count) AS EVENT FROM DUAL;
    RETURN;
    --=============================================================================================================
    -- VALIDATION FAIL 처리
    --=============================================================================================================
    <<VALIDATION_FAIL>>
    ROLLBACK;
    v_log_message := V_S_CODE;
    v_description := V_S_CODE || '^' || V_S_VALIDATION;
    d_event_date  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
    v_log_type    := 'END';
    v_log_message := '########## END of procedure ##########';
    d_event_date  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
    OPEN O_RESULT_CURSOR FOR
    SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_S_CODE || '^' || V_S_VALIDATION AS EVENT FROM DUAL;
    RETURN;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_PROC_INPUT := JSON_OBJECT(
            'P_DIVISION_ID' VALUE SUBSTR(P_DIVISION_ID,1,500),
            'P_CREATED_BY'  VALUE P_CREATED_BY
        );
        V_BACKTRACE  := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                $$PLSQL_UNIT, 'ERROR', n_log_count, 'EXCEPTION',
                '', SYSDATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;
        RAISE_APPLICATION_ERROR(-20001,
          '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
          ' / SQLERRM=' || V_SQL_ERRMSG ||
          ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
          ' / PARAMS=' || V_PROC_INPUT
        );
        RAISE;
END P_DMF0021_01_SAVE_DM_PLN_SALES_PLAN_ALL;