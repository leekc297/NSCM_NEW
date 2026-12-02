PROCEDURE P_DMF0082_SAVE_MAIN_DATA
(   p_active_flag         IN CLOB
  , p_division_id         IN CLOB
  , p_project_code        IN CLOB
  , p_end_customer        IN CLOB
  , p_scm_site_id         IN CLOB
  , p_item_id             IN CLOB
  , p_dom_exp             IN CLOB
  , p_fcst_type           IN CLOB
  , p_incoterms           IN CLOB
  , p_measure             IN CLOB
  , p_plant_site_id       IN CLOB
  , p_cell_prod_site_id   IN CLOB
  , p_yyyymmdd            IN CLOB
  , p_currency            IN CLOB
  , p_qty                 IN CLOB
  , p_created_by          IN CLOB
  , p_as_from_site        IN CLOB DEFAULT NULL  --[E20260929-DMF0082SAVETXN] IN 17종 CLOB (32,767B 한도 해제)  --[E20260805-AFS] AS FROM SITE(ATTRIBUTE10) — W/S AS 계열 저장 지원
  , O_RESULT_CURSOR       OUT SYS_REFCURSOR
)
/****** 개체: StoredProcedure [dbo].[DMF0082_SAVE_MAIN_DATA] 스크립트 날짜: 2026-04-22 오전 10:58:18 ******/

/*============================================================================================================================
 * Program ID  : [DMF0082_SAVE_MAIN_DATA]
 * Description : Procedure 작성 가이드
 * Usage       : Procedure 작성 시 참조하세요!
 * Parameter   :
 *=============================================================================================================================
 * Date        In Charge    Description
 *=============================================================================================================================
 * 2025.01.23	dsiol		Initial Release [PJ2025-50017]LGES SCM DM 소형사업부 매출계획 동기화 개선
 * 2025.04.15	dsiol		[PJ2025-50188]소형 매출계획 동기화 개선 고도화 : SCM_FCST - MEASURE 추가
 * 2025.04.26	dsiol		[PJ2025-50017]LGES SCM DM 소형사업부 매출계획 동기화 개선 : BIZ_TYPE 이 없어서 저장을 할 수 없습니다.
 * 2025.05.21	dsiol		[PJ2025-50188]LGES SCM DM 소형사업부 매출계획 동기화 개선 : ITEM_ID가 CELL인 경우 CELL_PROD_SITE_ID를 Common으로 등록 할 수 없습니다.
 * 2025.06.19	kjiyoon		[PJ2025-50188]소형 매출계획 동기화 개선 고도화 : CELL_PROD_SITE_ID 검증 로직 보완
 * 2025.06.19	kjiyoon		[PJ2025-50188]소형 매출계획 동기화 개선 고도화 : BIZ TYPE 검증 로직 보완
 * 2025.07.15	JSSBAE		[E20250522-001188]_Business Plan UI 데이터 저장 시 Trim 처리
 * 2025.07.18	JSSBAE		[E20250714-000331]_[공급생산 SCM PI팀] FCSTPrice MGMT화면 전극(AP) Item id 입력 시 Biz Type Validation 제외 요청
 * 2025.07.22	kjiyoon		[PJ2025-50188]소형 매출계획 동기화 개선 고도화 : 저장 속도 개선
 * 2025.08.26	JSSBAE		[E20250825-000297]_SCM_DM 매출계획 BPS 전송 로직 개선
 * 2025.09.12	JSSBAE		[E20250912-001720]_40사업부 MKT FCST 입력제한 기능 보완
 * 2025.09.15	JSSBAE		[E20250915-000105]_GSCM 시스템 DP 입력 오류
 * 2025.09.30	JSSBAE		[E20250919-001699]_Incoterms 데이터 처리 VALID 처리
 * 2025.10.27	JSSBAE		[E20251021-000634]_FCST&PRICE MGMT SALES PLAN 데이터 동기화 속도개선
 * 2025.12.09	JSSBAE		[E20251208-000309]_FCST&PRICE MGMT MKT FCST AMT 메저 로직 개선
 * 2025.12.10	JSSBAE		[E20251209-000712]_40사업부 RTF 간편조정 후 CUTOFF 데이터 미반영 현상 확인 요청
 * 2026.01.21	JSSBAE		[E20260107-001651]_BPS 전송 데이터 From_Site_ID 생성 로직 개선
 * 2026.03.10	JSSBAE		[E20260309-000271]_DMF0082 UI Sales Price 저장 로직 개선
 * 2026.07.14	admin		[DIV81] Division 81(LIKE '81%') 분기 — 81 테이블(DM_PLN_MKT_FCST/SCM_MST_FUTURE_PRICE) 직접 DML
 *                          + 81 전용 Validation(V81-00~11, 정본 DMF0003/DMF0020) + PR_DM_PLN_CFM_TO_MKT_FCST 게이트. 40 경로 원문 무수정.
 * 2026.09.30	admin		[E20260930-DMF0082-81SP] 81 저장 후속처리 보완 — RMA→RTF · BALANCE_CREATE(CALL) · Sales Plan 동기화 (40 경로 무수정)
 * 2026.08.05	admin		[E20260805-AFS] p_as_from_site 신설(DEFAULT NULL) — AS 계열(W/S) AS FROM SITE(ATTRIBUTE10) 실제 저장.
 *                          V81-11 신규 차단 가드 완화(AS FROM SITE 전달 시 허용) + 81 MERGE UPDATE 에 ATTRIBUTE10 조건부 갱신.
 * 2026.09.29	admin		[E20260929-DMF0082SAVETXN] IN 17종 CLOB(32,767B 한도 해제) + 영구 DML 이후 DBMS_STATS(암묵 COMMIT) 제거
 *                          + 40 전파 PR 호출 직전 명시 COMMIT(저장 본체 원자 확정).
 * 2026.09.29	admin		[E20260929-DMF0082SAVEPERF] '^' 파싱 루프 선형화(위치 이동 f_next_token) + 행별 A00E 로그 → 요약 1행
 *                          (32,240행 파싱 GTT 벤치 189s → 8s, 적재 결과 동일).
 * 2026.11.03	POJ		Biz Type 미입력 저장 차단 문구 변경 : 'MDM에서 Biz Type을 입력하시기 바랍니다.' 한 줄로
 * 2026.11.19	admin		[E20261119-DMF0082ROWGOAL] 대량 저장 검증 3문장(#5 Site/Item, #18 판가 삭제 40·81) FETCH FIRST 1 → MIN() 집계 (1행 목표 계획이 행마다 전체 조인 반복 → 운영 45,495행 827초+)
 *============================================================================================================================*/
IS
    --=================================================================================================================================
    -- LOG 용 변수 설정
    --=================================================================================================================================
    e_validation_error  EXCEPTION;
    V_LOG_TYPE          VARCHAR2(30 CHAR);
    N_LOG_COUNT         NUMBER          := 0;
    V_LOG_MESSAGE       VARCHAR2(4000 CHAR);
    V_DESCRIPTION       VARCHAR2(4000 CHAR);
    D_EVENT_DATE        DATE;
    V_SQL_CODE          VARCHAR2(20 CHAR);
    V_SQL_ERRMSG        VARCHAR2(4000 CHAR);
    V_BACKTRACE         VARCHAR2(4000 CHAR);
    V_PROC_INPUT        VARCHAR2(4000 CHAR);
    -----------------------------------------------------------------------------------------------------------------------------------
    -- [E20250915-000105]_변수 추가 (START)
    -----------------------------------------------------------------------------------------------------------------------------------
    v_created_by        VARCHAR2(500 CHAR);  --로그저장시 사용자ID
    n_update_cnt        NUMBER          := 0;  --변경이 발생하는 Row Count
    -----------------------------------------------------------------------------------------------------------------------------------
    -- [E20250915-000105]_변수 추가 (END)
    -----------------------------------------------------------------------------------------------------------------------------------
    --=================================================================================================================================
    -- 예외처리 변수 설정
    --=================================================================================================================================
    v_err_code          NUMBER;
    v_err_message       VARCHAR2(4000 CHAR) := '';

    V_DIVISION_ID       VARCHAR2(10 CHAR)   := '40';
    v_valid_item_id     VARCHAR2(4000 CHAR);
    v_plan_start_yyyymmdd VARCHAR2(8 CHAR);  -- 20180611 KHSONG ADDED
    v_valid_shipto      VARCHAR2(4000 CHAR);
    V_EDIT_CNT          NUMBER;

    --[DIV81] Division 81 분기 변수 (2026-07-14)
    v_is_81             VARCHAR2(1 CHAR) := 'N';
    v_div_cnt           NUMBER := 0;
    V_VALID_PROJECT_CODE VARCHAR2(200 CHAR);
    V_VALID_TYPE        VARCHAR2(100 CHAR);
    V_DESC_81           VARCHAR2(4000 CHAR);

    -- 파라미터 파싱용 로컬 변수
    v_p_active_flag     CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_division_id     CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_project_code    CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_end_customer    CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_scm_site_id     CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_item_id         CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_dom_exp         CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_fcst_type       CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_incoterms       CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_measure         CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_plant_site_id   CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_cell_prod_site_id CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_yyyymmdd        CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_currency        CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_qty             CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_created_by_raw  CLOB;  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    v_p_as_from_site_raw CLOB;  --[E20260805-AFS]  --[E20260901-SAVECLOB] hook #106 §2 패턴B: '^' 페이로드 홀더 → CLOB (다건 4000자 초과 ORA-06502 차단)
    --[E20260813-UPLOADSAVE] '^' 파싱부 skip 여부 (Excel Upload 적재 경로가 GT_PRDM1_T_MAIN 을 직접 적재)
    v_skip_parse        VARCHAR2(1 CHAR);

    -- 루프용 행별 변수
    v_active_flag       VARCHAR2(4000 CHAR);
    v_p_division_id_val VARCHAR2(4000 CHAR);
    v_project_code      VARCHAR2(4000 CHAR);
    v_end_customer      VARCHAR2(4000 CHAR);
    v_scm_site_id       VARCHAR2(4000 CHAR);
    v_item_id           VARCHAR2(4000 CHAR);
    v_dom_exp           VARCHAR2(4000 CHAR);
    v_fcst_type         VARCHAR2(4000 CHAR);
    v_incoterms         VARCHAR2(4000 CHAR);
    v_measure           VARCHAR2(4000 CHAR);
    v_plant_site_id     VARCHAR2(4000 CHAR);
    v_cell_prod_site_id VARCHAR2(4000 CHAR);
    v_yyyymmdd          VARCHAR2(4000 CHAR);
    v_currency          VARCHAR2(4000 CHAR);
    v_qty_str           VARCHAR2(4000 CHAR);
    v_p_created_by_val  VARCHAR2(4000 CHAR);
    v_as_from_site      VARCHAR2(4000 CHAR);  --[E20260805-AFS]

    -- 내부 프로시저 호출용 커서 변수
    v_inner_result_cursor   SYS_REFCURSOR;

    -- 인덱스 변수
    v_index_active_flag     NUMBER;
    v_index_division_id     NUMBER;
    v_index_project_code    NUMBER;
    v_index_end_customer    NUMBER;
    v_index_scm_site_id     NUMBER;
    v_index_item_id         NUMBER;
    v_index_dom_exp         NUMBER;
    v_index_fcst_type       NUMBER;
    v_index_incoterms       NUMBER;
    v_index_measure         NUMBER;
    v_index_plant_site_id   NUMBER;
    v_index_cell_prod_site_id NUMBER;
    v_index_yyyymmdd        NUMBER;
    v_index_currency        NUMBER;
    v_index_qty             NUMBER;
    v_index_created_by      NUMBER;
    v_index_as_from_site    NUMBER;  --[E20260805-AFS]

    i_count             NUMBER  := 0;
    v_idx               NUMBER  := 1;

    --==========================================================================================================================
    -- 각종 validation 변수
    --==========================================================================================================================
    V_TARGET_DATE       VARCHAR2(10 CHAR);
    V_MEASURE_VAR       VARCHAR2(100 CHAR);
    V_FROM_TIME         VARCHAR2(4 CHAR);
    V_TO_TIME           VARCHAR2(4 CHAR);
    V_MIN_DATE          CHAR(8 CHAR);
    V_MAX_DATE          CHAR(8 CHAR);
    V_FROM_DATE         CHAR(8 CHAR);
    V_TO_DATE           CHAR(8 CHAR);
    s_BLOCK_Model       VARCHAR2(4000 CHAR);
    v_BIZ_TYPE_CHECK    VARCHAR2(500 CHAR);
    V_ROWCNT            NUMBER;
    V_I                 NUMBER;
    V_CNT               NUMBER;
    V_EXCEPTION_DIVISION_ID VARCHAR2(8 CHAR);
    V_EXCEPTION_ITEM_ID     VARCHAR2(50 CHAR);
    V_EXCEPTION_ITEM_TYPE   VARCHAR2(8 CHAR);
    V_EXCEPTION_COUNT       NUMBER  := 0;
    v_CELL_TYPE_CHECK   VARCHAR2(500 CHAR);
    s_cell_prod_valid   VARCHAR2(1000 CHAR);
    s_unit_price_valid  VARCHAR2(4000 CHAR);
    v_valid_bom         VARCHAR2(4000 CHAR);
    v_invalid_Site      VARCHAR2(200 CHAR);
    n_Dflag_chk         NUMBER  := 0;
    n_EE_chk            NUMBER  := 0;
    V_GETDATE           DATE;

    -- validation용 카운트
    v_cnt_check         NUMBER;

    --[E20260929-DMF0082SAVEPERF] '^' 파싱 읽기 위치 (필드별). 잔여 문자열을 매 행 다시 잘라 쓰던 방식(O(n²))을 위치 이동으로 대체
    v_pos_active_flag         NUMBER := 1;
    v_pos_division_id         NUMBER := 1;
    v_pos_project_code        NUMBER := 1;
    v_pos_end_customer        NUMBER := 1;
    v_pos_scm_site_id         NUMBER := 1;
    v_pos_item_id             NUMBER := 1;
    v_pos_dom_exp             NUMBER := 1;
    v_pos_fcst_type           NUMBER := 1;
    v_pos_incoterms           NUMBER := 1;
    v_pos_measure             NUMBER := 1;
    v_pos_plant_site_id       NUMBER := 1;
    v_pos_cell_prod_site_id   NUMBER := 1;
    v_pos_yyyymmdd            NUMBER := 1;
    v_pos_currency            NUMBER := 1;
    v_pos_qty                 NUMBER := 1;
    v_pos_created_by          NUMBER := 1;
    v_pos_as_from_site        NUMBER := 1;

    --[E20260929-DMF0082SAVEPERF] p_pos 부터 다음 '^' 직전까지를 돌려주고 p_pos 를 '^' 다음으로 옮긴다.
    --  '^' 가 더 없으면(목록 소진) NULL 을 돌려주고 p_pos 는 그대로 — 종전(INSTR=0 → SUBSTR(...,1,-1)=NULL)과 동일.
    --  빈 토큰('^^')은 NULL — 종전과 동일. 종전과 다른 점: 끝 공백 토큰('AB ^')에서 종전은 RTRIM 길이로 잔여를
    --  잘라 다음 토큰이 밀렸으나 여기서는 정상 분리된다(실데이터 끝 공백 키 0건 확인 2026-09-29).
    FUNCTION f_next_token(p_src IN CLOB, p_pos IN OUT NUMBER) RETURN VARCHAR2 IS
        n_idx  NUMBER := DBMS_LOB.INSTR(p_src, '^', p_pos);
        v_tok  VARCHAR2(4000 CHAR);
    BEGIN
        IF n_idx > p_pos THEN
            v_tok := DBMS_LOB.SUBSTR(p_src, n_idx - p_pos, p_pos);
        END IF;
        IF n_idx > 0 THEN
            p_pos := n_idx + 1;
        END IF;
        RETURN v_tok;
    END f_next_token;

BEGIN
        --[E20260812-DS2] GTT 무통계 클라우드 10배 지연 방어 표준
        EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';

    --=================================================================================================================================
    -- PROC_INPUT 설정
    --=================================================================================================================================
    V_PROC_INPUT := JSON_OBJECT('rows' VALUE REGEXP_COUNT(p_active_flag, '\^') + 1,
        'p_active_flag'       VALUE DBMS_LOB.SUBSTR(p_active_flag, 50, 1),
        'p_division_id'       VALUE DBMS_LOB.SUBSTR(p_division_id, 50, 1),
        'p_project_code'      VALUE DBMS_LOB.SUBSTR(p_project_code, 50, 1),
        'p_end_customer'      VALUE DBMS_LOB.SUBSTR(p_end_customer, 50, 1),
        'p_scm_site_id'       VALUE DBMS_LOB.SUBSTR(p_scm_site_id, 50, 1),
        'p_item_id'           VALUE DBMS_LOB.SUBSTR(p_item_id, 50, 1),
        'p_dom_exp'           VALUE DBMS_LOB.SUBSTR(p_dom_exp, 50, 1),
        'p_fcst_type'         VALUE DBMS_LOB.SUBSTR(p_fcst_type, 50, 1),
        'p_incoterms'         VALUE DBMS_LOB.SUBSTR(p_incoterms, 50, 1),
        'p_measure'           VALUE DBMS_LOB.SUBSTR(p_measure, 50, 1),
        'p_plant_site_id'     VALUE DBMS_LOB.SUBSTR(p_plant_site_id, 50, 1),
        'p_cell_prod_site_id' VALUE DBMS_LOB.SUBSTR(p_cell_prod_site_id, 50, 1),
        'p_yyyymmdd'          VALUE DBMS_LOB.SUBSTR(p_yyyymmdd, 50, 1),
        'p_currency'          VALUE DBMS_LOB.SUBSTR(p_currency, 50, 1),
        'p_qty'               VALUE DBMS_LOB.SUBSTR(p_qty, 50, 1),
        'p_created_by'        VALUE DBMS_LOB.SUBSTR(p_created_by, 50, 1));

    --=================================================================================================================================
    -- LOG 용 변수 설정
    --=================================================================================================================================
    -- [E20250915-000105]_변수 추가 (START)
    v_created_by := SUBSTR(p_created_by, 1,
                        CASE WHEN INSTR(p_created_by, '^') > 1
                             THEN INSTR(p_created_by, '^') - 1
                             ELSE 100 END);
    -- [E20250915-000105]_변수 추가 (END)

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'START', N_LOG_COUNT,
        '########## Start of procedure ##########', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A001--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --=============================================================================================================================
    -- [E20251021-000634]_TEMP TABLE DROP -> CREATE (START) 가장 상단에서 진행하도록 수정 (START)
    --=============================================================================================================================
    -- GTT 초기화 (TRUNCATE로 기존 데이터 제거)
    --[E20260813-UPLOADSAVE] 패키지 전역 플래그를 **1회용으로 소비**한다 (세션 누수 방지).
    --   화면 저장 경로는 g_skip_parse 를 세팅하지 않으므로 항상 'N' = 종전과 완전히 동일하게 동작.
    SELECT NVL(MAX(SKIP_PARSE), 'N') INTO v_skip_parse FROM SCM_MGR.GT_DMF0082_SAVE_FLAG; --[E20260901-STATELESS]
    DELETE FROM SCM_MGR.GT_DMF0082_SAVE_FLAG; --[E20260901-STATELESS] 1회용 소비(리셋)

    IF v_skip_parse = 'N' THEN
        DELETE FROM SCM_MGR.GT_PRDM1_T_MAIN;
    END IF;
    DELETE FROM SCM_MGR.GT_PRDM1_T_PRICE;
    DELETE FROM SCM_MGR.GT_PRDM1_T_FCST;
    DELETE FROM SCM_MGR.GT_PRDM1_TEMP_EXCEPTION_BIZ_TYPE;
    DELETE FROM SCM_MGR.GT_PRDM1_TEMP_EXCEPTION_ITEM_LIST;
    DELETE FROM SCM_MGR.GT_PRDM1_TEMP_DAYINFO;
    DELETE FROM SCM_MGR.GT_PRDM1_TEMP_EXCH;
    DELETE FROM SCM_MGR.GT_PRDM1_MSHYCHU1;
    DELETE FROM SCM_MGR.GT_PRDM1_MSHYCHU2;
    --[E20260929-DMF0082SAVETXN] 아래(첫 영구 DML 이후) GT_PRDM1_TEMP_EXCH 통계수집을 제거했으므로 이전 호출의 세션 통계가 남지 않게
    --  여기서 지운다 → optimizer_dynamic_sampling=2 가 실표본으로 추정. DBMS_STATS 는 암묵 COMMIT 이지만
    --  이 지점은 영구 테이블 DML 이전이라 무해하다.
    DBMS_STATS.DELETE_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_TEMP_EXCH');
    --=============================================================================================================================
    -- [E20251021-000634]_TEMP TABLE DROP -> CREATE (START) 가장 사단에서 진행하도록 수정 (END)
    --=============================================================================================================================

    --■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
    --1. 화면에서 전달받은 데이터 -> temp 테이블로 insert
    --■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A00B--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    IF v_skip_parse = 'N' THEN   --[E20260813-UPLOADSAVE] 파싱부 시작
    -- 마지막 데이터 처리를 위한 구분자 추가
    v_p_active_flag       := RTRIM(p_active_flag)       || '^';
    v_p_division_id       := RTRIM(p_division_id)       || '^';
    v_p_project_code      := RTRIM(p_project_code)      || '^';
    v_p_end_customer      := RTRIM(p_end_customer)      || '^';
    v_p_scm_site_id       := RTRIM(p_scm_site_id)       || '^';
    v_p_item_id           := RTRIM(p_item_id)           || '^';
    v_p_dom_exp           := RTRIM(p_dom_exp)           || '^';
    v_p_fcst_type         := RTRIM(p_fcst_type)         || '^';
    v_p_incoterms         := RTRIM(p_incoterms)         || '^';
    v_p_measure           := RTRIM(p_measure)           || '^';
    v_p_plant_site_id     := RTRIM(p_plant_site_id)     || '^';
    v_p_cell_prod_site_id := RTRIM(p_cell_prod_site_id) || '^';
    v_p_yyyymmdd          := RTRIM(p_yyyymmdd)          || '^';
    v_p_currency          := RTRIM(p_currency)          || '^';
    v_p_qty               := RTRIM(p_qty)               || '^';
    v_p_created_by_raw    := RTRIM(p_created_by)        || '^';
    v_p_as_from_site_raw  := RTRIM(NVL(p_as_from_site, '')) || '^';  --[E20260805-AFS] 미전달(NULL)=전 행 공백 토큰

    -- COUNT를 구한다. 하나라도 들어오면 수치가 1이 된다.
    i_count := LENGTH(RTRIM(v_p_division_id)) - LENGTH(REPLACE(RTRIM(v_p_division_id), '^', ''));

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A00C--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') || ' / ' || TO_CHAR(i_count), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    IF i_count > 0 THEN

        BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
            '■ : A00D--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') || ' / ' || TO_CHAR(i_count), '', SYSDATE,
            v_created_by,
            V_PROC_INPUT, NULL, NULL, NULL); END;

        WHILE v_idx <= i_count LOOP
            v_idx := v_idx + 1;

            --[E20260929-DMF0082SAVEPERF] 토큰 추출 = 위치 이동 (종전 INSTR/SUBSTR 17행 + 잔여 재할당 17행 대체)
            v_active_flag       := f_next_token(v_p_active_flag, v_pos_active_flag);
            v_p_division_id_val := f_next_token(v_p_division_id, v_pos_division_id);
            v_project_code      := f_next_token(v_p_project_code, v_pos_project_code);
            v_end_customer      := f_next_token(v_p_end_customer, v_pos_end_customer);
            v_scm_site_id       := f_next_token(v_p_scm_site_id, v_pos_scm_site_id);
            v_item_id           := f_next_token(v_p_item_id, v_pos_item_id);
            v_dom_exp           := f_next_token(v_p_dom_exp, v_pos_dom_exp);
            v_fcst_type         := f_next_token(v_p_fcst_type, v_pos_fcst_type);
            v_incoterms         := f_next_token(v_p_incoterms, v_pos_incoterms);
            v_measure           := f_next_token(v_p_measure, v_pos_measure);
            v_plant_site_id     := f_next_token(v_p_plant_site_id, v_pos_plant_site_id);
            v_cell_prod_site_id := f_next_token(v_p_cell_prod_site_id, v_pos_cell_prod_site_id);
            v_yyyymmdd          := f_next_token(v_p_yyyymmdd, v_pos_yyyymmdd);
            v_currency          := f_next_token(v_p_currency, v_pos_currency);
            v_qty_str           := f_next_token(v_p_qty, v_pos_qty);
            v_p_created_by_val  := f_next_token(v_p_created_by_raw, v_pos_created_by);
            v_as_from_site      := f_next_token(v_p_as_from_site_raw, v_pos_as_from_site);

            -- [E20250522-001188]_해당 화면에서도 TRIM처리가 전혀 안되어 있어서 TRIM 처리 (START)
            v_active_flag       := TRIM(v_active_flag);
            v_p_division_id_val := TRIM(v_p_division_id_val);
            v_project_code      := TRIM(v_project_code);
            v_end_customer      := TRIM(v_end_customer);
            v_scm_site_id       := TRIM(v_scm_site_id);
            --1).CHAR(13): Carriage return / 2).CHAR(10): Line feed / 3).CHAR(9): TAB / 4).' ' 공백 '' 처리
            v_item_id           := REPLACE(REPLACE(REPLACE(REPLACE(TRIM(v_item_id), CHR(13), ''), CHR(10), ''), CHR(9), ''), ' ', '');
            v_dom_exp           := TRIM(v_dom_exp);
            v_fcst_type         := TRIM(v_fcst_type);
            v_incoterms         := TRIM(v_incoterms);
            v_measure           := TRIM(v_measure);
            v_plant_site_id     := TRIM(v_plant_site_id);
            v_cell_prod_site_id := TRIM(v_cell_prod_site_id);
            v_yyyymmdd          := TRIM(v_yyyymmdd);
            v_qty_str           := TRIM(v_qty_str);
            v_currency          := TRIM(v_currency);
            v_p_created_by_val  := TRIM(v_p_created_by_val);
            v_as_from_site      := TRIM(v_as_from_site);  --[E20260805-AFS]
            -- [E20250522-001188]_TRIM 처리 (END)

            --[E20260929-DMF0082SAVEPERF] 행별 A00E 로그 제거(행마다 자율 트랜잭션 1회) → 루프 종료 후 요약 1행

            INSERT INTO SCM_MGR.GT_PRDM1_T_MAIN
            ( ACTION, DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE
            , PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, CURRENCY, QTY_PRICE, CREATED_BY
            , V_ATTRIBUTE1, V_ATTRIBUTE2, V_ATTRIBUTE3, V_ATTRIBUTE4
            , V_ATTRIBUTE5, V_ATTRIBUTE6, V_ATTRIBUTE7, V_ATTRIBUTE8, V_ATTRIBUTE9, V_ATTRIBUTE10, V_BOM_YN, V_VMI_YN )
            VALUES
            ( v_active_flag, v_p_division_id_val, v_project_code, v_end_customer, v_scm_site_id, v_item_id
            , v_dom_exp, v_fcst_type, v_incoterms, v_measure
            , v_plant_site_id, v_cell_prod_site_id, v_yyyymmdd, v_currency
            , TO_NUMBER(NVL(v_qty_str, '0') DEFAULT 0 ON CONVERSION ERROR)
            , v_p_created_by_val
            --[E20260805-AFS] V_ATTRIBUTE10(10번째) = AS FROM SITE
            , '', '', '', '', '', '', '', '', '', v_as_from_site, '', '' );

        END LOOP;

        --[E20260929-DMF0082SAVEPERF] 파싱 요약 로그 (종전 행별 A00E 대체)
        BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
            '■ : A00E--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') || ' / ' || TO_CHAR(v_idx - 1), '', SYSDATE,
            v_created_by,
            V_PROC_INPUT, NULL, NULL, NULL); END;

    END IF;
    END IF;   --[E20260813-UPLOADSAVE] 파싱부 끝

    /* [GAP443 2026-10-15] 화면·팝업 저장의 LOC 판가 = 이번 주 월요일 이후 일자만 반영 (AS-IS DMF0082_FcstNPrice_Mgmt.cs L7183~7199
       월 칸 LOC 분배가 이번 주 월요일 이전 일자를 건너뜀 → 같은 규칙을 저장 SP 에 둔다, FE 무변경).
       구: 월 칸 LOC 수정 시 당월 지난 주 일자(1일·지난 주 대표일)까지 저장 → 지난 주 판가·KRW·USD 환산이 바뀜.
       KRW/USD·MKT_AMT 는 아래에서 LOC 로부터 확장되므로 LOC 만 빼면 함께 빠진다. 행 삭제(ACTION='D')·Excel Upload 경로는 종전 그대로. */
    IF v_skip_parse = 'N' THEN
        DELETE FROM SCM_MGR.GT_PRDM1_T_MAIN
         WHERE MEASURE  = 'LOC'
           AND ACTION  <> 'D'
           AND YYYYMMDD < TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD');   -- 이번 주 월요일 (아래 v_plan_start_yyyymmdd 와 같은 식)
    END IF;

    BEGIN
        SELECT COUNT(1) INTO V_EDIT_CNT FROM SCM_MGR.GT_PRDM1_T_MAIN;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_EDIT_CNT := 0;
    END;

    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_T_MAIN');

    --==========================================================================================================================
    --[DIV81] 0. Division 판정 + 혼합 유입 차단(V81-00) + 81 placeholder 정규화 (START)
    --  단일 Division 전제(사용자 확정 2026-07-14). LIKE '81%' = 81 계열(81/81_HD/81_HG/81_HM/81_ST/81_UC 실측).
    --  40 흐름은 V_DIVISION_ID 재할당 결과가 '40' 이므로 기존 동작 불변.
    --==========================================================================================================================
    SELECT COUNT(DISTINCT DIVISION_ID) INTO v_div_cnt FROM SCM_MGR.GT_PRDM1_T_MAIN;

    IF v_div_cnt > 1 THEN
        V_LOG_TYPE    := 'INVALID';
        V_DESCRIPTION := '복수 Division 데이터는 동시에 저장할 수 없습니다. 단일 Division 으로 저장하세요.';
        RAISE e_validation_error;
    END IF;

    IF v_div_cnt = 1 THEN
        SELECT MIN(DIVISION_ID) INTO V_DIVISION_ID FROM SCM_MGR.GT_PRDM1_T_MAIN;
    END IF;

    --==========================================================================================================================
    -- [UICATEGORY 2026-08-07 V82-00] Division 82 = 조회 전용 (사용자 확정 2026-08-07) — 저장 전면 차단
    --   (2026-07-30 "82=81 동일 경로" 저장 구현을 본 게이트가 상위에서 차단 — 하류 로직 무수정 보존)
    --==========================================================================================================================
    IF V_DIVISION_ID = '82' THEN
        V_LOG_TYPE    := 'INVALID';
        V_DESCRIPTION := '82 사업부는 조회 전용입니다. 저장할 수 없습니다.';
        RAISE e_validation_error;
    END IF;

    IF (V_DIVISION_ID LIKE '81%' OR V_DIVISION_ID = '82') THEN
        v_is_81 := 'Y';
        -- 81 테이블에는 END_CUSTOMER / CELL_PROD_SITE_ID 컬럼이 없다 (ALL_TAB_COLUMNS 실측 2026-07-14).
        -- GET 커서의 '-' 리터럴과 동일하게 T_MAIN 도 '-' 로 정규화하여 하류 join 키를 일관시킨다.
        UPDATE SCM_MGR.GT_PRDM1_T_MAIN
        SET END_CUSTOMER = '/', CELL_PROD_SITE_ID = '-';    -- MS 원본이 '-'
    END IF;
    --==========================================================================================================================
    --[DIV81] 0. Division 판정 (END)
    --==========================================================================================================================

    --=============================================================================================================================
    -- PARAMETER => TABLE 적재 LOG (START)
    --=============================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 1. PARAMETER TO #T_MAIN IMPORT';
    N_LOG_COUNT   := i_count;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --=============================================================================================================================
    -- PARAMETER => TABLE 적재 LOG (END)
    --=============================================================================================================================

    n_update_cnt := 0; -- [E20250915-000105]_ROW_COUNT 확인
    --==========================================================================================================================
    -- VALIDATION 시작 (START)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 2. VALIDATION CHECK START';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- VALIDATION 시작 (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- Validaion Check (START)
    --==========================================================================================================================
    --==========================================================================================================================
    -- 1. 40 Validation 필요 대상 : Sales Price 해당 주차 확인 (START)   --[E20260916-PRICEWEEK]
    --==========================================================================================================================
    ----------------------------------------------------------------------------------------------------------------------------
    -- [E20250912-001720]_수정 저장 VALIDATION 추가 (START)
    ----------------------------------------------------------------------------------------------------------------------------
    INSERT INTO SCM_MGR.GT_PRDM1_TEMP_DAYINFO (DAYOFWEEKS)
    SELECT DAYOFWEEK
    FROM SCM_MGR.SCM_SYS_CALENDAR_M
    WHERE BASIS_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD');

    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_TEMP_DAYINFO');

    BEGIN
        SELECT A.ATTRIBUTE1, A.ATTRIBUTE2, A.ATTRIBUTE3, A.ATTRIBUTE4
        INTO   V_TARGET_DATE, V_FROM_TIME, V_TO_TIME, V_MEASURE_VAR
        FROM (
            SELECT B.SEGMENT3, B.ATTRIBUTE1, B.ATTRIBUTE2, B.ATTRIBUTE3, ATTRIBUTE4
            FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL B
            WHERE B.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
            AND B.VALID_YN = 'Y'
            AND B.SEGMENT2 = 'DMF0082'
            AND B.ATTRIBUTE4 IS NOT NULL
            AND (B.ATTRIBUTE1 = 'ALL' OR B.ATTRIBUTE1 IN (SELECT DAYOFWEEKS FROM SCM_MGR.GT_PRDM1_TEMP_DAYINFO))
            AND TRUNC(TO_NUMBER(REPLACE(SUBSTR(TO_CHAR(SYSDATE, 'HH24:MI:SS'), 1, 5), ':', '')))
                BETWEEN TRUNC(TO_NUMBER(B.ATTRIBUTE2 DEFAULT NULL ON CONVERSION ERROR))
                    AND TRUNC(TO_NUMBER(B.ATTRIBUTE3 DEFAULT NULL ON CONVERSION ERROR))
            AND B.SEGMENT3 = V_DIVISION_ID
        ) A
        GROUP BY A.ATTRIBUTE1, A.ATTRIBUTE2, A.ATTRIBUTE3, ATTRIBUTE4;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_TARGET_DATE := NULL; V_FROM_TIME := NULL; V_TO_TIME := NULL; V_MEASURE_VAR := NULL;
        WHEN TOO_MANY_ROWS THEN
            V_TARGET_DATE := NULL; V_FROM_TIME := NULL; V_TO_TIME := NULL; V_MEASURE_VAR := NULL;
    END;

    SELECT COUNT(*) INTO v_cnt_check
    FROM SCM_MGR.GT_PRDM1_T_MAIN A
    INNER JOIN (
        SELECT A.SEGMENT3 AS DIVISION_ID, A.ATTRIBUTE1 AS TARGET_DATE, A.ATTRIBUTE2 AS FROM_TIME, A.ATTRIBUTE3 AS TO_TIME
             , REGEXP_SUBSTR(A.ATTRIBUTE4, '[^,]+', 1, LEVEL) AS MEASURE
        FROM (
            SELECT B.SEGMENT3, B.ATTRIBUTE1, B.ATTRIBUTE2, B.ATTRIBUTE3, B.ATTRIBUTE4
            FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL B
            WHERE B.LOOKUP_TYPE = 'GET_ADMIN_GROUP_MEASURE'
            AND B.VALID_YN = 'Y'
            AND B.SEGMENT2 = 'DMF0082'
            AND B.ATTRIBUTE4 IS NOT NULL
        ) A
        CONNECT BY LEVEL <= REGEXP_COUNT(A.ATTRIBUTE4, ',') + 1
             AND PRIOR A.SEGMENT3 = A.SEGMENT3 AND PRIOR A.ATTRIBUTE1 = A.ATTRIBUTE1
             AND PRIOR SYS_GUID() IS NOT NULL
    ) C ON A.DIVISION_ID = C.DIVISION_ID
          AND A.MEASURE  = C.MEASURE
    WHERE A.QTY_PRICE <> 0
    AND (C.TARGET_DATE = 'ALL' OR C.TARGET_DATE IN (SELECT DAYOFWEEKS FROM SCM_MGR.GT_PRDM1_TEMP_DAYINFO))
    AND TRUNC(TO_NUMBER(REPLACE(SUBSTR(TO_CHAR(SYSDATE, 'HH24:MI:SS'), 1, 5), ':', '')))
        BETWEEN TRUNC(TO_NUMBER(C.FROM_TIME DEFAULT NULL ON CONVERSION ERROR))
            AND TRUNC(TO_NUMBER(C.TO_TIME   DEFAULT NULL ON CONVERSION ERROR));

    IF v_cnt_check > 1 THEN
        V_LOG_TYPE    := 'INVALID';
        V_DESCRIPTION := V_MEASURE_VAR || ' 메져는 "' || V_TARGET_DATE || '" 요일의 '
                      || SUBSTR(V_FROM_TIME, 1, 2) || ':' || SUBSTR(V_FROM_TIME, 3, 2)
                      || ' ~ ' || SUBSTR(V_TO_TIME, 1, 2) || ':' || SUBSTR(V_TO_TIME, 3, 2)
                      || ' 시간에는 수정 불가능합니다.';
        RAISE e_validation_error;
    END IF;
    ----------------------------------------------------------------------------------------------------------------------------
    -- [E20250912-001720]_수정 저장 VALIDATION 추가 (END)
    ----------------------------------------------------------------------------------------------------------------------------
    ----------------------------------------------------------------------------------------------------------------------------
    -- 1.1). SALES PRICE 미리 수집
    ----------------------------------------------------------------------------------------------------------------------------
    BEGIN
        --[E20260916-PRICEWEEK] 판가 수집 구간 = **52주 고정 → 입력행이 속한 주차 범위** (사용자 확정 2026-09-16).
        --  TO-BE RULE: "단가 입력 메저 값 입력 시 **해당 주차**의 Unit Price 가 없으면 오류".
        --  판정이 행별 주차로 바뀌므로 수집도 52주 윈도우가 아니라 입력이 닿는 주차만 있으면 된다.
        --  (구 [E20250825-000297] 52주 구간 산식 폐지 — 52주 단가 RULE 전면 삭제 지시)
        --  범위(BETWEEN)로 잡는 이유: 40/81 두 수집 경로가 V_MIN_DATE/V_MAX_DATE 를 그대로 쓰기 때문.
        --  실제 판정은 아래 검증 10 이 **주차 정확 일치**로 하므로 범위가 연속 구간이어도 결과 불변.
        SELECT MIN(C.BASIS_START_DATE), MAX(C.BASIS_END_DATE)
        INTO   V_MIN_DATE, V_MAX_DATE
        FROM   SCM_MGR.GT_PRDM1_T_MAIN A
        JOIN   SCM_MGR.SCM_SYS_CALENDAR_M C ON C.BASIS_YYYYMMDD = A.YYYYMMDD;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_MIN_DATE := NULL; V_MAX_DATE := NULL;
    END;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A003--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    ----------------------------------------------------------------------------------------------------------------------------
    -- 1.2). Sales Price **해당 주차** 데이터 TEMP 테이블 INSERT (START)   --[E20260916-PRICEWEEK] 구 '52주 구간'
    -- 판가 확인은 UI에서 입력한 값이든, 이미 DB에 있던 값이든 상관없이 그 주차에 데이터가 있으면 통과한다.
    ----------------------------------------------------------------------------------------------------------------------------
    IF v_is_81 = 'N' THEN  --[DIV81] 판가 수집 분기  --[E20260916-PRICEWEEK] 구 '52주'
    INSERT INTO SCM_MGR.GT_PRDM1_T_PRICE
    ( DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, PLANT_SITE_ID, CELL_PROD_SITE_ID, ITEM_ID
    , YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, PRICE )
    SELECT DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, PLANT_SITE_ID, CELL_PROD_SITE_ID, ITEM_ID
         , YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, PRICE
    FROM (
        SELECT DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, PLANT_SITE_ID, CELL_PROD_SITE_ID, ITEM_ID
             , YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, SUM(PRICE) AS PRICE
        FROM (
            -- DB에 있는 원래 데이터
            SELECT DISTINCT B.DIVISION_ID, B.PROJECT_CODE, B.END_CUSTOMER, B.SCM_SITE_ID, B.PLANT_SITE_ID, B.CELL_PROD_SITE_ID, B.ITEM_ID
                          , B.YYYYMMDD, B.CURRENCY, B.MEASURE, B.DOM_EXP, B.FCST_TYPE, B.INCOTERMS, B.PRICE AS PRICE
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            JOIN SCM_MGR.DM_PLN_CFM_SELLING_PRICE B
              ON A.DIVISION_ID       = B.DIVISION_ID
             AND A.PROJECT_CODE      = B.PROJECT_CODE
             AND A.END_CUSTOMER      = B.END_CUSTOMER
             AND A.SCM_SITE_ID       = B.SCM_SITE_ID
             --[E20260820-SENTINELDDL] 구 SENTINEL3 변형 동일 처리 삭제 — 원장 정규화·DDL·배치 정정 완료로 단순 등호
             AND A.PLANT_SITE_ID     = B.PLANT_SITE_ID
             AND A.CELL_PROD_SITE_ID = B.CELL_PROD_SITE_ID
             AND A.ITEM_ID           = B.ITEM_ID
             AND A.DOM_EXP           = B.DOM_EXP
             AND A.FCST_TYPE         = B.FCST_TYPE
             AND A.INCOTERMS         = B.INCOTERMS
            WHERE B.DIVISION_ID  = A.DIVISION_ID
              AND B.YYYYMMDD BETWEEN V_MIN_DATE AND V_MAX_DATE
              AND B.PRICE <> 0
              AND B.MEASURE = 'LOC'
            UNION
            ----------------------------------------------------------------------------------------------------------------------------
            -- UI에서 입력한 신규 데이터 혹은 기존 DB 값을 UI에서 수정한 데이터
            -- MKT Fcst 와 같이 입력되는 Price의 경우 Validation에 포함 (UI에서 MKT_FCST MEASURE랑 LOC MEASURE를 동시에 입력하는 경우를 말함)
            ----------------------------------------------------------------------------------------------------------------------------
            SELECT DISTINCT A.DIVISION_ID, A.PROJECT_CODE, A.END_CUSTOMER, A.SCM_SITE_ID, A.PLANT_SITE_ID, A.CELL_PROD_SITE_ID, A.ITEM_ID
                          , A.YYYYMMDD, A.CURRENCY, A.MEASURE, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.QTY_PRICE AS PRICE
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            WHERE A.YYYYMMDD BETWEEN V_MIN_DATE AND V_MAX_DATE
              AND A.QTY_PRICE <> 0
              AND A.MEASURE = 'LOC'
        ) A
        GROUP BY DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, PLANT_SITE_ID, CELL_PROD_SITE_ID, ITEM_ID
               , YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS
    ) AA;
    ELSE
        --[DIV81] 1.2-81). Sales Price 52주 구간 수집 — SCM_MST_FUTURE_PRICE (정본 DMF0003 L619 이식)
        --  81 조인키 8종 (END_CUSTOMER/CELL_PROD_SITE_ID 제외, PLANT_SITE_ID 조인 포함 — 81 정본 규약)
        INSERT INTO SCM_MGR.GT_PRDM1_T_PRICE
        ( DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, PLANT_SITE_ID, CELL_PROD_SITE_ID, ITEM_ID
        , YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, PRICE )
        SELECT DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, PLANT_SITE_ID, CELL_PROD_SITE_ID, ITEM_ID
             , YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, SUM(PRICE) AS PRICE
        FROM (
            -- DB에 있는 원래 데이터 (81: SCM_MST_FUTURE_PRICE, placeholder '-' 부여)
--            SELECT DISTINCT B.DIVISION_ID, B.PROJECT_CODE, '-' AS END_CUSTOMER, B.SCM_SITE_ID, B.PLANT_SITE_ID
            SELECT DISTINCT B.DIVISION_ID, B.PROJECT_CODE, '/' AS END_CUSTOMER, B.SCM_SITE_ID, B.PLANT_SITE_ID
                          , '-' AS CELL_PROD_SITE_ID, B.ITEM_ID    -- MS 원본이 '-'
                          , B.YYYYMMDD, B.CURRENCY, B.MEASURE, B.DOM_EXP, B.FCST_TYPE, B.INCOTERMS, B.PRICE AS PRICE
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            JOIN SCM_MGR.SCM_MST_FUTURE_PRICE B
              ON A.DIVISION_ID   = B.DIVISION_ID
             AND A.PROJECT_CODE  = B.PROJECT_CODE
             AND A.SCM_SITE_ID   = B.SCM_SITE_ID
             AND A.PLANT_SITE_ID = B.PLANT_SITE_ID
             AND A.ITEM_ID       = B.ITEM_ID
             AND A.DOM_EXP       = B.DOM_EXP
             AND A.FCST_TYPE     = B.FCST_TYPE
             AND A.INCOTERMS     = B.INCOTERMS
            WHERE B.YYYYMMDD BETWEEN V_MIN_DATE AND V_MAX_DATE
              AND B.PRICE <> 0
              AND B.MEASURE = 'LOC'
            UNION
            -- UI에서 입력한 신규/수정 데이터 ('-' 정규화 값 그대로)
            SELECT DISTINCT A.DIVISION_ID, A.PROJECT_CODE, A.END_CUSTOMER, A.SCM_SITE_ID, A.PLANT_SITE_ID
                          , A.CELL_PROD_SITE_ID, A.ITEM_ID
                          , A.YYYYMMDD, A.CURRENCY, A.MEASURE, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS, A.QTY_PRICE AS PRICE
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            WHERE A.YYYYMMDD BETWEEN V_MIN_DATE AND V_MAX_DATE
              AND A.QTY_PRICE <> 0
              AND A.MEASURE = 'LOC'
        ) AA81
        GROUP BY DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, PLANT_SITE_ID, CELL_PROD_SITE_ID, ITEM_ID
               , YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS;
    END IF;  --[DIV81] 판가 수집 분기

    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_T_PRICE');
    ----------------------------------------------------------------------------------------------------------------------------
    -- 1.2). Sales Price 해당 주차 데이터 TEMP 테이블 INSERT (END)
    ----------------------------------------------------------------------------------------------------------------------------

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A004--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    ----------------------------------------------------------------------------------------------------------------------------
    -- 1.3). 입력된 데이터의 기존 셀 생산지 데이터 수집 (START)
    -- 셀 생산지가 Common인 경우에 다른 생산지는 입력 불가하도록 Validation 추가
    ----------------------------------------------------------------------------------------------------------------------------
    IF v_is_81 = 'N' THEN  --[DIV81] 1.3 은 CELL_PROD 검증(#8) 전용 — 81 제외
    INSERT INTO SCM_MGR.GT_PRDM1_T_FCST
    ( DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, PLANT_SITE_ID, CELL_PROD_SITE_ID
    , ITEM_ID, YYYYMMDD, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS )
    SELECT DISTINCT B.DIVISION_ID, B.PROJECT_CODE, B.END_CUSTOMER, B.SCM_SITE_ID, B.PLANT_SITE_ID, B.CELL_PROD_SITE_ID
                  , B.ITEM_ID, B.YYYYMMDD, B.MEASURE, B.DOM_EXP, B.FCST_TYPE, B.INCOTERMS
    FROM SCM_MGR.GT_PRDM1_T_MAIN A
    JOIN SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN B
      ON A.DIVISION_ID  = B.DIVISION_ID
     AND A.PROJECT_CODE = B.PROJECT_CODE
     AND A.END_CUSTOMER = B.END_CUSTOMER
     AND A.SCM_SITE_ID  = B.SCM_SITE_ID
     AND A.PLANT_SITE_ID= B.PLANT_SITE_ID
     --AND A.CELL_PROD_SITE_ID = B.CELL_PROD_SITE_ID
     AND A.ITEM_ID      = B.ITEM_ID
     AND A.DOM_EXP      = B.DOM_EXP
     AND A.FCST_TYPE    = B.FCST_TYPE
     AND A.INCOTERMS    = B.INCOTERMS
     AND A.YYYYMMDD     = B.YYYYMMDD
     AND A.MEASURE      = B.MEASURE
    WHERE B.DIVISION_ID = A.DIVISION_ID
      AND B.QTY <> 0
      --AND B.CELL_PROD_SITE_ID = '-'
      AND A.MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'SCM_FCST'); --[PJ2025-50188] SCM_FCST - MEASURE 추가

    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_T_FCST');
    END IF;  --[DIV81] 1.3 게이트
    ----------------------------------------------------------------------------------------------------------------------------
    -- 1.3). 입력된 데이터의 기존 셀 생산지 데이터 수집 (END)
    --==========================================================================================================================
    -- 1. 40 Validation 필요 대상 : Sales Price 해당 주차 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A005--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 2. 40 Validation 필요 대상 : VMI Site 여부 확인 (START)
    --==========================================================================================================================
    ----------------------------------------------------------------------------------------------------------------------------
    -- 2.1). #T_MAIN 테이블의 VMI_YN UPDATE
    ----------------------------------------------------------------------------------------------------------------------------
    UPDATE SCM_MGR.GT_PRDM1_T_MAIN A
    SET A.V_VMI_YN = (SELECT CASE WHEN B.VMI_YN = 'Y' THEN 'Y' ELSE 'N' END
                      FROM SCM_MGR.SCM_MST_SITE B
                      WHERE B.DIVISION_ID = A.DIVISION_ID AND B.SCM_SITE_ID = A.SCM_SITE_ID
                      FETCH FIRST 1 ROWS ONLY)
    WHERE EXISTS (SELECT 1 FROM SCM_MGR.SCM_MST_SITE B
                  WHERE B.DIVISION_ID = A.DIVISION_ID AND B.SCM_SITE_ID = A.SCM_SITE_ID);

    ----------------------------------------------------------------------------------------------------------------------------
    -- 2.2).AS 이더라도 AS Plant 에는 Attribute10 을 지워준다.
    ----------------------------------------------------------------------------------------------------------------------------
    UPDATE SCM_MGR.GT_PRDM1_T_MAIN A
    SET V_ATTRIBUTE10 = NULL
    WHERE SCM_SITE_ID = V_ATTRIBUTE10;

    --==========================================================================================================================
    -- 2. 40 Validation 필요 대상 : VMI Site 여부 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A006--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 3. 40 Validation 필요 대상 : 중장기 구간 확인 (START)
    --==========================================================================================================================
    BEGIN
        SELECT MIN(C.BASIS_YYYYMMDD), MAX(C.BASIS_YYYYMMDD)
        INTO   V_FROM_DATE, V_TO_DATE
        FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL L
        JOIN SCM_MGR.SCM_SYS_CALENDAR_M C
          ON C.BASIS_YYYYMM = L.ATTRIBUTE1 OR C.BASIS_YYYYMM = L.ATTRIBUTE2
        WHERE L.LOOKUP_TYPE = 'DM_LONG_PLAN' AND L.SEGMENT1 = '40' AND L.SEGMENT2 = 'MKT FCST' AND L.VALID_YN = 'Y';
    EXCEPTION WHEN NO_DATA_FOUND THEN V_FROM_DATE := NULL; V_TO_DATE := NULL;
    END;

    ---------------------------------------------------------------------------------------------------------------------------
    -- 소형일 경우 중장기계획 관련 2022년 입력 마감여부 확인
    -- 소형이고 2022년이 마감되어있는데, 2022년 데이터가 들어있으면 에러처리
    ---------------------------------------------------------------------------------------------------------------------------
    IF V_DIVISION_ID = '40' THEN
        SELECT COUNT(*) INTO v_cnt_check
        FROM SCM_MGR.GT_PRDM1_T_MAIN R
        WHERE R.YYYYMMDD < V_FROM_DATE OR R.YYYYMMDD > V_TO_DATE;

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := V_FROM_DATE || ' ~ ' || V_TO_DATE || ' 구간 내의 데이터만 수정할 수 있습니다.';
            RAISE e_validation_error;
        END IF;
    END IF;
    --==========================================================================================================================
    -- 3. 40 Validation 필요 대상 : 중장기 구간 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A007--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 3-1. [E20250919-001699]_Incoterms 데이터 처리 VALID 처리 (START)
    --==========================================================================================================================
    IF V_DIVISION_ID = '40' OR v_is_81 = 'Y' THEN  --[DIV81] 구코드 INCOTERMS 검증 81 확장 (DMF0003 L758 동일)
        SELECT COUNT(*) INTO v_cnt_check
        FROM SCM_MGR.GT_PRDM1_T_MAIN R
        WHERE R.INCOTERMS IN (
            SELECT OLD_VALUE1 FROM SCM_MGR.NERP_CONV_MASTER
            WHERE CODETYPE = 'INCOTERMS_ID'
            GROUP BY OLD_VALUE1
        );

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '구코드 INCOTERMS는 저장할 수 없습니다.';
            RAISE e_validation_error;
        END IF;
    END IF;
    --==========================================================================================================================
    -- 3-1. [E20250919-001699]_Incoterms 데이터 처리 VALID 처리 (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- 4. 40 Validation 필요 대상 : MKT Fcst Exception Model 대상 확인 (START)
    --==========================================================================================================================
    s_BLOCK_Model := '';
    BEGIN
        SELECT ITEM_ID INTO s_BLOCK_Model
        FROM (
            SELECT A.ITEM_ID
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            WHERE (
                SELECT COUNT(1) FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
                WHERE LOOKUP_TYPE = 'FCST_EXCEPT_MODEL' AND SEGMENT1 = '40' AND VALID_YN = 'Y' AND SEGMENT2 = A.ITEM_ID
            ) > 0
            AND A.QTY_PRICE <> 0
            FETCH FIRST 1 ROWS ONLY
        );
    EXCEPTION WHEN NO_DATA_FOUND THEN s_BLOCK_Model := '';
    END;

    IF s_BLOCK_Model IS NOT NULL THEN
        V_LOG_TYPE    := 'INVALID';
        V_DESCRIPTION := 'Model : ' || s_BLOCK_Model || CHR(10) || 'FCST INPUT BLOCK Model. contact 영업관리팀';
        RAISE e_validation_error;
    END IF;
    --==========================================================================================================================
    -- 4. 40 Validation 필요 대상 : MKT Fcst Exception Model 대상 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A008--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 5. 40 Validation 필요 대상 :  Site/Item Master Valid 여부 확인 (START)
    --==========================================================================================================================
    BEGIN
        v_valid_item_id := NULL;
        BEGIN
            SELECT MIN(A.ITEM_ID) INTO v_valid_item_id  --[E20261119-DMF0082ROWGOAL] 종전 SELECT A.ITEM_ID ... FETCH FIRST 1 ROWS ONLY
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            WHERE NOT EXISTS (
                SELECT ITEM.DIVISION_ID
                FROM SCM_MGR.SCM_MST_SITE_ITEM ITEM
                   , SCM_MGR.SCM_MST_ITEM_SN SN
                WHERE ITEM.DIVISION_ID = A.DIVISION_ID
                  AND ITEM.SCM_SITE_ID = A.SCM_SITE_ID
                  AND ITEM.ITEM_ID     = A.ITEM_ID
                  AND ITEM.DIVISION_ID = SN.DIVISION_ID
                  AND ITEM.ITEM_ID     = SN.ITEM_ID
                  AND SN.ACTIVE_FLAG   = 'Y'
                  AND ITEM.VALID_YN    = 'Y'
            )
            ;  --[E20261119-DMF0082ROWGOAL] FETCH FIRST 1 ROWS ONLY 제거 (위반 0건이면 MIN = NULL = 종전 NO_DATA_FOUND 와 같은 결과)
        EXCEPTION WHEN NO_DATA_FOUND THEN v_valid_item_id := NULL;
        END;

        IF v_valid_item_id IS NOT NULL THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '[' || v_valid_item_id || '] Invalid Site Item ID !';
            RAISE e_validation_error;
        END IF;
    END;
    --==========================================================================================================================
    -- 5. 40 Validation 필요 대상 :  Site/Item Master Valid 여부 확인 (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- 5-1. 신규 행(ACTION='I') : Sales Site Project Model(SSPM) 4키 등록 여부 확인 (START)   --[E20261013-DMF0082SSPMNEW]
    --   사용자 요청(2026-10-13): 신규 ROW 추가·저장 시 SSPM 기준으로 검증. 대상 = 신규 행만(사용자 확정).
    --   위 #5 는 AS-IS 와 같이 Division+Sales Site+Model 3키만 본다(Project 미검사) — 그래서 다른 Project 로만
    --   등록된 Sales Site-Model 조합도 신규 입력됐다. 신규 행은 마스터(SCM_MST_SITE_ITEM) PK 4키
    --   (Division·Project·Sales Site·Model)가 유효(VALID_YN='Y')하게 등록돼 있어야 한다.
    --   기존 행 수정('M')·삭제('D')는 종전대로 #5 만 적용 — AS-IS 대비 신규 행 한정 의도적 강화.
    --==========================================================================================================================
    DECLARE
        v_sspm_new VARCHAR2(1000 CHAR);
    BEGIN
        BEGIN
            SELECT 'Project : '               || A.PROJECT_CODE
                || CHR(10) || 'Sales Site : ' || A.SCM_SITE_ID
                || CHR(10) || 'Model : '      || A.ITEM_ID
            INTO   v_sspm_new
            FROM   SCM_MGR.GT_PRDM1_T_MAIN A
            WHERE  A.ACTION = 'I'
              AND  NOT EXISTS (SELECT 1
                               FROM   SCM_MGR.SCM_MST_SITE_ITEM Z
                               WHERE  Z.DIVISION_ID  = A.DIVISION_ID
                                 AND  Z.SCM_SITE_ID  = A.SCM_SITE_ID
                                 AND  Z.ITEM_ID      = A.ITEM_ID
                                 AND  Z.VALID_YN     = 'Y'
                                 -- Project 빈값 표기는 같은 값으로 본다: 마스터는 '-'(기존)·'/'(신규 기본값), 스테이징 기본값은 '-'.
                                 --   표기만 다른 것을 미등록으로 막지 않기 위함 (실값끼리는 등호 그대로).
                                 AND  (   Z.PROJECT_CODE = A.PROJECT_CODE
                                       OR (    NVL(TRIM(Z.PROJECT_CODE), '/') IN ('-', '/')
                                           AND NVL(TRIM(A.PROJECT_CODE), '/') IN ('-', '/'))))
            ORDER  BY A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID
            FETCH  FIRST 1 ROWS ONLY;
        EXCEPTION WHEN NO_DATA_FOUND THEN v_sspm_new := NULL;
        END;

        IF v_sspm_new IS NOT NULL THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := v_sspm_new || CHR(10) || CHR(10)
                          || 'Sales Site Project Model 에 등록되지 않은 조합입니다.' || CHR(10)
                          || 'Sales Site Project Model 에 등록 후 입력하시기 바랍니다.';
            RAISE e_validation_error;
        END IF;
    END;
    --==========================================================================================================================
    -- 5-1. 신규 행(ACTION='I') : Sales Site Project Model(SSPM) 4키 등록 여부 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A009--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 6. 40 Validation 필요 대상 : BIZ_TYPE 존재여부 확인 (START)
    --==========================================================================================================================
    v_BIZ_TYPE_CHECK := NULL;
    --[E20250714-000331]_[공급생산 SCM PI팀] FCSTPrice MGMT화면 전극(AP) Item id 입력 시 Biz Type Validation 제외 요청 (STRAT)

    IF v_is_81 = 'N' THEN  --[DIV81] BIZ_TYPE 검증(#6)은 40 전용 (81 정본 DMF0003 에 없음)
    ----------------------------------------------------------------------------------------------------------------------------
    -- 6.1). 룩업: EXCEPTION_BIZ_TYPE 데이터를 #TEMP_EXCEPTION_BIZ_TYPE에 담는다.
    ----------------------------------------------------------------------------------------------------------------------------
    INSERT INTO SCM_MGR.GT_PRDM1_TEMP_EXCEPTION_BIZ_TYPE
    ( DIVISION_ID, ITEM_ID, ITEM_TYPE, SEQ )
    SELECT SEGMENT1 AS DIVISION_ID, SEGMENT2 AS ITEM_ID, SEGMENT3 AS ITEM_TYPE
         , ROW_NUMBER() OVER (ORDER BY ROWNUM) AS SEQ
    FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
    WHERE LOOKUP_TYPE = 'EXCEPTION_BIZ_TYPE'
    AND VALID_YN = 'Y'
    AND SEGMENT1 = V_DIVISION_ID;

    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_TEMP_EXCEPTION_BIZ_TYPE');

    ----------------------------------------------------------------------------------------------------------------------------
    -- 6.2). 룩업에 저장된 데이터가 1건 이상인 경우가 존재할 수 있으므로, LOOP 실행하여,
    --       한건씩 매핑된 데이터로 #TEMP_EXCEPTION_ITEM_LIST에 데이터 적재
    --       ITEM_ID 일부로 시작하는 것으로 요청했으므로 뒷쪽만 LIKE 처리하여 데이터 처리
    ----------------------------------------------------------------------------------------------------------------------------
    V_ROWCNT := SQL%ROWCOUNT;

    BEGIN
        SELECT 1, COUNT(*) INTO V_I, V_CNT
        FROM SCM_MGR.GT_PRDM1_TEMP_EXCEPTION_BIZ_TYPE;
    EXCEPTION WHEN NO_DATA_FOUND THEN V_I := 1; V_CNT := 0;
    END;

    V_EXCEPTION_COUNT := 0;

    WHILE V_I <= V_CNT LOOP
        BEGIN
            SELECT A.DIVISION_ID, A.ITEM_ID, A.ITEM_TYPE
            INTO V_EXCEPTION_DIVISION_ID, V_EXCEPTION_ITEM_ID, V_EXCEPTION_ITEM_TYPE
            FROM SCM_MGR.GT_PRDM1_TEMP_EXCEPTION_BIZ_TYPE A
            WHERE SEQ = V_I;
        EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
        END;

        INSERT INTO SCM_MGR.GT_PRDM1_TEMP_EXCEPTION_ITEM_LIST
        ( DIVISION_ID, ITEM_ID, ITEM_TYPE )
        SELECT DISTINCT A.DIVISION_ID, A.ITEM_ID, V_EXCEPTION_ITEM_TYPE AS ITEM_TYPE
        FROM SCM_MGR.GT_PRDM1_T_MAIN A
        WHERE A.DIVISION_ID = V_EXCEPTION_DIVISION_ID
        AND   A.ITEM_ID LIKE '' || V_EXCEPTION_ITEM_ID || '%';

        V_I := V_I + 1;
    END LOOP;

    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_TEMP_EXCEPTION_ITEM_LIST');

    ----------------------------------------------------------------------------------------------------------------------------
    -- 6.3).  #TEMP_EXCEPTION_ITEM_LIST에 존재하는 데이터는 NOT EXISTS 체크하여 VALIDATION 체크한다.
    ----------------------------------------------------------------------------------------------------------------------------
    BEGIN
        v_BIZ_TYPE_CHECK := NULL;
        BEGIN
            SELECT A.ITEM_ID INTO v_BIZ_TYPE_CHECK
            FROM (
                SELECT T1.DIVISION_ID, T1.ITEM_ID, T2.ITEM_TYPE, T2.FORECAST_INFO_BIZ_TYPE
                FROM SCM_MGR.GT_PRDM1_T_MAIN T1
                LEFT JOIN LATERAL (
                    SELECT T2.ITEM_ID, T2.ITEM_TYPE, T2.FORECAST_INFO_BIZ_TYPE
                    FROM SCM_MGR.SCM_ITEM_M_SN T2
                    WHERE T1.DIVISION_ID = T2.DIVISION_ID
                      AND T1.ITEM_ID     = T2.ITEM_ID
                      AND T2.ACTIVE_FLAG = 'Y'
                ) T2 ON 1=1
                WHERE T1.ACTION = 'I'
                AND T2.FORECAST_INFO_BIZ_TYPE IS NULL
                GROUP BY T1.DIVISION_ID, T1.ITEM_ID, T2.ITEM_TYPE, T2.FORECAST_INFO_BIZ_TYPE
            ) A
            WHERE NOT EXISTS (
                SELECT B.ITEM_ID
                FROM SCM_MGR.GT_PRDM1_TEMP_EXCEPTION_ITEM_LIST B
                WHERE A.DIVISION_ID = B.DIVISION_ID
                  AND A.ITEM_ID     = B.ITEM_ID
                  AND A.ITEM_TYPE   = B.ITEM_TYPE
            )
            GROUP BY A.ITEM_ID
            FETCH FIRST 1 ROWS ONLY;
        EXCEPTION WHEN NO_DATA_FOUND THEN v_BIZ_TYPE_CHECK := NULL;
        END;

        --[E20250714-000331]_[공급생산 SCM PI팀] FCSTPrice MGMT화면 전극(AP) Item id 입력 시 Biz Type Validation 제외 요청 (END)
        IF v_BIZ_TYPE_CHECK IS NOT NULL THEN
            --BIZ_TYPE 이 없어서 저장을 할 수 없습니다.
            --[E20260608-000294]_문구변경 요청으로 인하여 문구 변경 진행 (START)
            --V_DESCRIPTION := 'Model*: ' || v_BIZ_TYPE_CHECK || '는 BIZ_TYPE 이 없어서 저장을 할 수 없습니다.'; --[E20260608-000294]_원소스 주석
            /* 2026.11.03 POJ Biz Type 미입력 저장 차단 문구 변경 — 종전 문구
            V_DESCRIPTION := '1. MDM에서 Biz Type을 입력하시기 바랍니다.' || CHR(10)
                          || '2. MDM에 Biz Type이 입력된 상태면 SCM_FP에 CSR 요청하시기 바랍니다.';
            */
            V_DESCRIPTION := 'MDM에서 Biz Type을 입력하시기 바랍니다.';  /* 2026.11.03 POJ */
            --[E20260608-000294]_문구변경 요청으로 인하여 문구 변경 진행 (END)
            V_LOG_TYPE    := 'INVALID';
            RAISE e_validation_error;
        END IF;
    END;
    END IF;  --[DIV81] #6 게이트
    --==========================================================================================================================
    -- 6. 40 Validation 필요 대상 : BIZ_TYPE 존재여부 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A010--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 7. 40 Validation 필요 대상 : ITEM_ID가 CELL인 경우 CELL_PROD_SITE_ID를 Common으로 등록 할 수 없습니다 (START)
    --==========================================================================================================================
    v_CELL_TYPE_CHECK := NULL;

    IF v_is_81 = 'N' THEN  --[DIV81] CELL_PROD_SITE_ID 검증(#7)은 40 전용 (81 은 컬럼 부재 — '-' 정규화)
    BEGIN
        v_CELL_TYPE_CHECK := NULL;
        BEGIN
            SELECT LISTAGG(A.ITEM_ID, ',') WITHIN GROUP (ORDER BY A.ITEM_ID)
            INTO v_CELL_TYPE_CHECK
            FROM (
                SELECT T1.ITEM_ID
                FROM SCM_MGR.GT_PRDM1_T_MAIN T1
                LEFT JOIN SCM_MGR.SCM_ITEM_M_SN T2
                  ON T1.DIVISION_ID = T2.DIVISION_ID AND T1.ITEM_ID = T2.ITEM_ID
                WHERE (T2.FORECAST_INFO_BIZ_TYPE = 'CELL' OR T1.ITEM_ID LIKE 'MC%')
                  AND T1.CELL_PROD_SITE_ID = '-'    -- MS 원본이 '-'
                  AND T2.ACTIVE_FLAG = 'Y'
                  AND NVL(T1.QTY_PRICE, 0) <> 0
                  AND (T1.ACTION = 'I'
                    OR NOT EXISTS (
                        SELECT 1 FROM SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN X
                        WHERE T1.DIVISION_ID       = X.DIVISION_ID
                          AND T1.PROJECT_CODE      = X.PROJECT_CODE
                          AND T1.END_CUSTOMER      = X.END_CUSTOMER
                          AND T1.SCM_SITE_ID       = X.SCM_SITE_ID
                          AND T1.PLANT_SITE_ID     = X.PLANT_SITE_ID
                          AND T1.CELL_PROD_SITE_ID = X.CELL_PROD_SITE_ID
                          AND T1.ITEM_ID           = X.ITEM_ID
                          AND T1.DOM_EXP           = X.DOM_EXP
                          AND T1.FCST_TYPE         = X.FCST_TYPE
                          AND T1.INCOTERMS         = X.INCOTERMS
                          AND X.MEASURE            = 'MKT_FCST'
                          AND X.YYYYMMDD           >= v_plan_start_yyyymmdd
                          AND X.QTY                <> 0
                    ))
                GROUP BY T1.ITEM_ID
                FETCH FIRST 10 ROWS ONLY
            ) A;
        EXCEPTION WHEN NO_DATA_FOUND THEN v_CELL_TYPE_CHECK := NULL;
        END;

        IF v_CELL_TYPE_CHECK IS NOT NULL THEN
            V_DESCRIPTION := 'Model*: ' || v_CELL_TYPE_CHECK || '는 Cell Prod Site* 를 Common으로 등록 할 수 없습니다.';
            V_LOG_TYPE    := 'INVALID';
            RAISE e_validation_error;
        END IF;
    END;
    END IF;  --[DIV81] #7 게이트
    --==========================================================================================================================
    -- 7. 40 Validation 필요 대상 : ITEM_ID가 CELL인 경우 CELL_PROD_SITE_ID를 Common으로 등록 할 수 없습니다 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A011--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 8. 40 Validation 필요 대상 : 셀 생산지가 Common인 경우에 다른 생산지는 입력 불가하도록 Validation 추가 (START)
    --==========================================================================================================================
    s_cell_prod_valid := NULL;

    IF v_is_81 = 'N' THEN  --[DIV81] CELL_PROD 검증(#8)은 40 전용
    BEGIN
        BEGIN
            SELECT A.ITEM_ID INTO s_cell_prod_valid
            FROM (
                SELECT P.DIVISION_ID, P.PROJECT_CODE, P.END_CUSTOMER, P.SCM_SITE_ID, P.PLANT_SITE_ID, P.ITEM_ID, P.YYYYMMDD
                     , P.MEASURE, P.DOM_EXP, P.FCST_TYPE, P.INCOTERMS, P.CELL_PROD_SITE_ID AS CELL_PROD_SITE_FCST, T.CELL_PROD_SITE_ID AS CELL_PROD_SITE_MAIN
                FROM SCM_MGR.GT_PRDM1_T_FCST P
                INNER JOIN SCM_MGR.GT_PRDM1_T_MAIN T
                  ON T.DIVISION_ID      = P.DIVISION_ID
                 AND T.PROJECT_CODE     = P.PROJECT_CODE
                 AND T.END_CUSTOMER     = P.END_CUSTOMER
                 AND T.SCM_SITE_ID      = P.SCM_SITE_ID
                 AND T.PLANT_SITE_ID    = P.PLANT_SITE_ID
                 AND T.ITEM_ID          = P.ITEM_ID
                 AND T.YYYYMMDD         = P.YYYYMMDD
                 AND T.MEASURE          = P.MEASURE
                 AND T.DOM_EXP          = P.DOM_EXP
                 AND T.FCST_TYPE        = P.FCST_TYPE
                 AND T.INCOTERMS        = P.INCOTERMS
                 AND T.CELL_PROD_SITE_ID <> P.CELL_PROD_SITE_ID
                WHERE T.ACTION = 'I'
                GROUP BY P.DIVISION_ID, P.PROJECT_CODE, P.END_CUSTOMER, P.SCM_SITE_ID, P.PLANT_SITE_ID
                       , P.ITEM_ID, P.YYYYMMDD, P.MEASURE, P.DOM_EXP, P.FCST_TYPE, P.INCOTERMS, P.CELL_PROD_SITE_ID, T.CELL_PROD_SITE_ID
                HAVING P.CELL_PROD_SITE_ID = '-' OR T.CELL_PROD_SITE_ID = '-'    -- MS 원본이 '-'
            ) A
            FETCH FIRST 1 ROWS ONLY;
        EXCEPTION WHEN NO_DATA_FOUND THEN s_cell_prod_valid := NULL;
        END;

        IF s_cell_prod_valid IS NOT NULL THEN
            V_DESCRIPTION := 'Common과 다른 Cell Prod SIte를 중복으로 입력할 수 없습니다.';
            V_LOG_TYPE    := 'INVALID';
            RAISE e_validation_error;
        END IF;
    END;
    END IF;  --[DIV81] #8 게이트
    --==========================================================================================================================
    -- 8. 40 Validation 필요 대상 : 셀 생산지가 Common인 경우에 다른 생산지는 입력 불가하도록 Validation 추가 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A012--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 9. 40 Validation 필요 대상 : #T_MAIN 에 들어온 Site가 Common을 포함 두 건 이상인 경우 Invalid 처리 (START)
    -- Common 식별을 위해 Common의 Dash 값은 XX로 치환하고 XX 를 포함 두개 이상의 Cell Prod Site가 입력되었는지를 확인.
    --==========================================================================================================================
    s_cell_prod_valid := NULL;

    IF v_is_81 = 'N' THEN  --[DIV81] CELL_PROD 검증(#9)은 40 전용
    BEGIN
        BEGIN
            SELECT 'N' INTO s_cell_prod_valid
            FROM (
                SELECT T.DIVISION_ID, T.PROJECT_CODE, T.END_CUSTOMER, T.SCM_SITE_ID, T.PLANT_SITE_ID
                     , T.ITEM_ID, T.YYYYMMDD, T.MEASURE, T.DOM_EXP, T.FCST_TYPE, T.INCOTERMS
                     , LISTAGG(CASE WHEN T.CELL_PROD_SITE_ID = '-' THEN 'XX' ELSE T.CELL_PROD_SITE_ID END, ', ')    -- MS 원본이 '-'
                        WITHIN GROUP (ORDER BY T.CELL_PROD_SITE_ID) AS CELL_PROD_ALL
                FROM SCM_MGR.GT_PRDM1_T_MAIN T
                WHERE T.ACTION = 'I'
                GROUP BY T.DIVISION_ID, T.PROJECT_CODE, T.END_CUSTOMER, T.SCM_SITE_ID, T.PLANT_SITE_ID
                       , T.ITEM_ID, T.YYYYMMDD, T.MEASURE, T.DOM_EXP, T.FCST_TYPE, T.INCOTERMS
                HAVING COUNT(*) > 1
            ) A
            WHERE INSTR(A.CELL_PROD_ALL, 'XX') > 0
            FETCH FIRST 1 ROWS ONLY;
        EXCEPTION WHEN NO_DATA_FOUND THEN s_cell_prod_valid := NULL;
        END;

        IF s_cell_prod_valid IS NOT NULL THEN
            V_DESCRIPTION := 'Common과 다른 Cell Prod SIte를 중복으로 입력할 수 없습니다.';
            V_LOG_TYPE    := 'INVALID';
            RAISE e_validation_error;
        END IF;
    END;
    END IF;  --[DIV81] #9 게이트

    --==========================================================================================================================
    -- 9. 40 Validation 필요 대상 : #T_MAIN 에 들어온 Site가 Common을 포함 두 건 이상인 경우 Invalid 처리 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A013--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 10. 40 Validation 필요 대상 : Sales Price 해당 주차 확인 (START)   --[E20260916-PRICEWEEK]
    --==========================================================================================================================
    /* @s_unit_price_valid 변수내에는 Null이 발생하는 컬럼값이 존재하면 안됨 (변수전체가 Null로 저장됨)  */
    INSERT INTO SCM_MGR.GT_PRDM1_MSHYCHU1 (SEGMENT2)
    SELECT MST.SEGMENT2
    FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL MST  -- SCM_FCST - MEASURE 추가, 아래의 룩업에 SCM_FCST 정보를 추가했습니다.
    WHERE MST.LOOKUP_TYPE = 'MKT_FCST_VALIDATION_PRICE'
    AND MST.SEGMENT1      = 'MEASURE'
    AND MST.VALID_YN      = 'Y';

    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_MSHYCHU1');

    INSERT INTO SCM_MGR.GT_PRDM1_MSHYCHU2 (SEGMENT2)
    SELECT MST.SEGMENT2
    FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL MST
    WHERE MST.LOOKUP_TYPE = 'MKT_FCST_VALIDATION_PRICE'
    AND MST.SEGMENT1      = 'FCST_TYPE'
    AND MST.VALID_YN      = 'Y';

    DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_MSHYCHU2');

    s_unit_price_valid := NULL;
    BEGIN
        --[E20260922-MSGUNDERSCORE] 라벨 뒤 '_' 길이맞춤 제거 (사용자 요청 2026-09-22) — 라벨 9개(End Customer ~ YYYYMMDD) 를 '라벨 : 값' 형태로
        SELECT 'End Customer : '   || NVL(A.END_CUSTOMER,  '')
            || CHR(10) || 'Sales site : ' || NVL(A.SCM_SITE_ID,   '')
            || CHR(10) || 'Model : '   || NVL(A.ITEM_ID,       '')
            || CHR(10) || 'Customs Handbook : '      || NVL(A.DOM_EXP,       '')
            || CHR(10) || 'Fcst Type : '  || NVL((
                SELECT SEGMENT2 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL MST
                WHERE MST.LOOKUP_TYPE = 'SALES_TYPE_CODE' AND MST.SEGMENT1 = A.FCST_TYPE
                FETCH FIRST 1 ROWS ONLY), '')
            || CHR(10) || 'Incoterms : '   || NVL(A.INCOTERMS,     '')
            || CHR(10) || 'Plant Site : '   || NVL(A.PLANT_SITE_ID, '')
            || CHR(10) || 'Cell Prod Site : '|| NVL(A.CELL_PROD_SITE_ID, '')
            || CHR(10) || 'YYYYMMDD : '       || NVL(MIN(M.BASIS_START_DATE), '') || ' ~ ' || NVL(MAX(M.BASIS_START_DATE), '')
            || CHR(10) || CHR(10)
        INTO s_unit_price_valid
        FROM SCM_MGR.GT_PRDM1_T_MAIN A
        --[E20260915-PRICEPJTGAP] INNER JOIN SCM_MST_SITE_ITEM(Project Code 일치 행만 검사) 제거 → 아래 WHERE NOT EXISTS 로 전환.
        --  종전(=AS-IS DMF0082_SAVE_MAIN_DATA L1185-1191 동일)에는 #5 Site/Item 검증이 Site+Model 로만 통과시키고
        --  여기서는 Project 까지 맞는 마스터 행이 있어야 검사해, 다른 Project 로만 등록된 품목이 Unit Price 없이 저장됐다.
        --  사용자 지시(2026-09-15): 이 경우도 누락되지 않도록 — AS-IS 대비 의도적 강화.
        --[E20260916-PRICEWEEK] 52주 전체 주차와의 CROSS JOIN(M ON 1=1) 폐지 → **그 행이 속한 주차** 1건과만 대조.
        --  AS-IS: 입력행 × 52주 전부 → 52주 중 한 주라도 판가가 없으면 저장 차단(전 구간 완비 요구).
        --  TO-BE: 값을 입력하는 그 주차에 판가가 있으면 통과 (사용자 확정 2026-09-16).
        --  ⚠ 날짜 동등비교가 아니라 **캘린더 주차 매핑**이다 — 입력행(T_MAIN)은 일 단위 행이 실재하고
        --    (FE 가 주 단가를 월=값·화~일=0 으로 전송), 판가 원장은 주 시작일로 적재되기 때문이다.
        JOIN SCM_MGR.SCM_SYS_CALENDAR_M M
          ON M.BASIS_YYYYMMDD = A.YYYYMMDD
        LEFT JOIN SCM_MGR.GT_PRDM1_T_PRICE P
               ON A.DIVISION_ID       = P.DIVISION_ID
              AND A.PROJECT_CODE      = P.PROJECT_CODE
              AND A.END_CUSTOMER      = P.END_CUSTOMER
              AND A.SCM_SITE_ID       = P.SCM_SITE_ID
              --[E20260820-SENTINELDDL] 구 SENTINEL3 변형 동일 처리 삭제 — 단순 등호
              AND A.PLANT_SITE_ID     = P.PLANT_SITE_ID
              AND A.CELL_PROD_SITE_ID = P.CELL_PROD_SITE_ID
              AND A.ITEM_ID           = P.ITEM_ID
              AND A.DOM_EXP           = P.DOM_EXP
              AND A.FCST_TYPE         = P.FCST_TYPE
              AND A.INCOTERMS         = P.INCOTERMS
              AND P.YYYYMMDD          = M.BASIS_START_DATE
              AND P.PRICE             > 0
        WHERE P.YYYYMMDD IS NULL  -- PRICE값이 없는경우
          AND A.MEASURE IN (SELECT SEGMENT2 FROM SCM_MGR.GT_PRDM1_MSHYCHU1)
          AND A.QTY_PRICE <> 0
          --[E20260915-PRICEPJTGAP] 전 행 검사 기본 — 마스터(Division+Project+Site+Model)에서
          --  판매계획 조정 제외(SALES_PLAN_ADJUST_YN='N')로 명시된 경우만 제외(종전 제외 규칙 보존).
          --[E20261013-DMF0082ADJYNALL] 사용자 요청(2026-10-13): 판매계획 조정 제외(SALES_PLAN_ADJUST_YN='N') 품목도 단가 검증 대상.
          --  아래 제외조건 8줄 주석 처리 — 종전에는 이 품목이 판가 없이 수량 저장됐다(AS-IS 동일 예외 → 의도적 강화).
--          AND NOT EXISTS (SELECT 1
--                            FROM SCM_MGR.SCM_MST_SITE_ITEM Z
--                           WHERE Z.DIVISION_ID  = A.DIVISION_ID
--                             AND Z.PROJECT_CODE = A.PROJECT_CODE
--                             AND Z.SCM_SITE_ID  = A.SCM_SITE_ID
--                             AND Z.ITEM_ID      = A.ITEM_ID
--                             AND Z.VALID_YN     = 'Y'
--                             AND Z.SALES_PLAN_ADJUST_YN = 'N')
          --[E20260814-FCSTNAME] 통합테스트 No.49 — "수량·판가를 입력했는데 판가 미입력 팝업" 오탐 정정.
          --   제외 목록(MKT_FCST_VALIDATION_PRICE / SEGMENT1='FCST_TYPE')은 **코드**(ASF·SDF·SMF·SPF·
          --   TST·WSF)로만 적재되는데, FCST_TYPE 이 **명칭**('Spare Parts(FREE)' 등)으로 들어온 행은
          --   NOT IN 을 그대로 통과해 52주 판가 게이트에 걸렸다.
          --   실측(2026-08-14 게이트 시뮬): 같은 데이터셋이 'SPF' → 위반 0건(정상 제외) /
          --                                'Spare Parts(FREE)' → 위반 62주(오탐 차단).
          --   명칭 유입은 가정이 아니라 원장 실재다 — DM_PLN_CFM_SELLING_PRICE(div 40)에
          --   FCST_TYPE='Mass' 585행(AS-IS 원장에도 105행) 존재. 즉 AS-IS 부터의 혼재이므로
          --   입력측 교정만으로는 기존 행을 구제하지 못한다 ⇒ 판정측에서 코드·명칭 양쪽을 제외한다.
          AND A.FCST_TYPE NOT IN (
                  SELECT X.SEGMENT2 FROM SCM_MGR.GT_PRDM1_MSHYCHU2 X          /* 코드 (원 조건) */
                  UNION ALL
                  SELECT L.SEGMENT2                                            /* 그 코드의 명칭 */
                  FROM   SCM_MGR.GT_PRDM1_MSHYCHU2 X
                  JOIN   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL L
                         ON L.LOOKUP_TYPE = 'SALES_TYPE_CODE'
                        AND L.VALID_YN    = 'Y'
                        AND L.SEGMENT1    = X.SEGMENT2 )
        GROUP BY A.DIVISION_ID, A.PROJECT_CODE, A.END_CUSTOMER, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE
               , A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.CELL_PROD_SITE_ID, P.YYYYMMDD
        ORDER BY A.DIVISION_ID, A.PROJECT_CODE, A.END_CUSTOMER, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE
               , A.INCOTERMS, A.MEASURE, A.PLANT_SITE_ID, A.CELL_PROD_SITE_ID, P.YYYYMMDD
        FETCH FIRST 1 ROWS ONLY;
    EXCEPTION WHEN NO_DATA_FOUND THEN s_unit_price_valid := NULL;
    END;

    IF s_unit_price_valid IS NOT NULL THEN
        V_LOG_TYPE    := 'INVALID';
        --[E20260916-PRICEWEEK] 52주 문구 삭제 — 판정이 '해당 주차' 단위로 바뀌었다.
        V_DESCRIPTION := s_unit_price_valid || 'Unit Price Not Found !' || CHR(10)
                      || '해당주차의 Sales Price 값을 입력하시기 바랍니다.';
        RAISE e_validation_error;
    END IF;

    --==========================================================================================================================
    -- 10. 40 Validation 필요 대상 : Sales Price 해당 주차 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A014--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 11. 40 Validation 필요 대상 : RMA 음수 Validation은 MKT_FCST, SCM_FCST Measure에 한정 필요 (START)
    --==========================================================================================================================
    SELECT COUNT(*) INTO v_cnt_check
    FROM SCM_MGR.GT_PRDM1_T_MAIN
    WHERE FCST_TYPE = 'RMA'
      AND MEASURE IN ('MKT_FCST', 'SCM_FCST')
      AND NVL(CAST(QTY_PRICE AS NUMBER(30,10)), 0) > 0;

    IF v_cnt_check > 0 THEN
        V_LOG_TYPE    := 'INVALID';
        V_DESCRIPTION := '반품수량(RMA)은 음수값만 입력가능합니다 !';
        RAISE e_validation_error;
    END IF;
    --==========================================================================================================================
    -- 11. 40 Validation 필요 대상 : RMA 음수 Validation은 MKT_FCST, SCM_FCST Measure에 한정 필요 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A015--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 12. 40 Validation 필요 대상 : RMA 이외 정수값 확인 (START)
    --==========================================================================================================================
    SELECT COUNT(*) INTO v_cnt_check
    FROM SCM_MGR.GT_PRDM1_T_MAIN
    WHERE FCST_TYPE <> 'RMA'
      AND NVL(CAST(QTY_PRICE AS NUMBER(30,10)), 0) < 0;

    IF v_cnt_check > 0 THEN
        V_LOG_TYPE    := 'INVALID';
        V_DESCRIPTION := '정수값만 입력가능합니다 !';
        RAISE e_validation_error;
    END IF;
    --==========================================================================================================================
    -- 12. 40 Validation 필요 대상 : RMA 이외 정수값 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A016--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 13. 40 Validation 필요 대상 :  BOM Valid 여부 확인 (START)
    -- 저장하려는 ITEM의 11주 구간에 BOM이 없으면 값을 저장하지 못하도록 함
    --==========================================================================================================================
    UPDATE SCM_MGR.GT_PRDM1_T_MAIN A
    SET V_BOM_YN = 'N'
    WHERE EXISTS (
        SELECT 1
        FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL B
        JOIN SCM_MGR.SCM_MST_ITEM_SN C ON A.DIVISION_ID = C.DIVISION_ID AND A.ITEM_ID = C.ITEM_ID
        JOIN SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL D ON D.LOOKUP_TYPE = 'DM_BOM_EXCEPT_CLASS' AND D.VALID_YN = 'Y' AND C.EVAL_CLASS = D.SEGMENT1
        WHERE B.LOOKUP_TYPE = 'AS_SITE_PLANT'
          AND B.SEGMENT3    = V_DIVISION_ID
          AND B.VALID_YN    = 'Y'
          AND A.V_ATTRIBUTE10 = B.SEGMENT2
    )
    AND A.DIVISION_ID = V_DIVISION_ID
    AND A.MEASURE IN ('MKT_FCST', 'SCM_FCST'); --SCM_FCST - MEASURE 추가

    SELECT COUNT(*) INTO v_cnt_check FROM SCM_MGR.GT_PRDM1_T_MAIN WHERE V_BOM_YN IS NULL;

    IF v_cnt_check > 0 THEN
        -- 저장전 변수 초기화
        v_valid_bom  := NULL;
        v_valid_shipto := NULL;

        BEGIN
            SELECT A.ITEM_ID INTO v_valid_bom
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            INNER JOIN SCM_MGR.DM_MST_ITEM_SINGLE_V C
                    ON A.ITEM_ID       = C.ITEM_ID
                   AND A.DIVISION_ID   = C.DIVISION_ID
                   AND C.ITEM_TYPE IN ('P', 'H')
                   AND C.ACTIVE_FLAG   = 'Y'
            LEFT JOIN SCM_MGR.SCM_MST_BOM_ENG_SN X
                   ON A.DIVISION_ID = X.DIVISION_ID AND A.ITEM_ID = X.PARENT_ITEM_ID
            LEFT JOIN (
                SELECT DIVISION_ID
                     , CASE WHEN DIVISION_ID IN ('82','40') THEN '-' ELSE FROM_SITE END FROM_SITE
                     , TO_SITE, INCOTERMS, MIN(LT_TOTAL) AS LT_TOTAL
                FROM SCM_MGR.SCP_MST_BOD_V
                WHERE PRIORITY = 1
                GROUP BY DIVISION_ID
                       , CASE WHEN DIVISION_ID IN ('82','40') THEN '-' ELSE FROM_SITE END
                       , TO_SITE, INCOTERMS
            ) BOD ON A.DIVISION_ID  = BOD.DIVISION_ID
                 AND A.PLANT_SITE_ID = BOD.FROM_SITE
                 AND A.SCM_SITE_ID   = BOD.TO_SITE
                 AND A.INCOTERMS     = BOD.INCOTERMS
--          WHERE A.MEASURE IN ('MKT_FCST', 'Vmi_In_Req', 'SCM_FCST') --SCM_FCST - MEASURE 추가
            WHERE A.MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'SCM_FCST') --SCM_FCST - MEASURE 추가
              AND A.YYYYMMDD >= TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD')   -- 당주 월요일부터
              AND A.YYYYMMDD  < TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') + NVL(BOD.LT_TOTAL, 0) + 7 * 10, 'YYYYMMDD')   -- 당주 월요일 + 11주 까지
              AND A.QTY_PRICE > 0
              AND X.PARENT_ITEM_ID IS NULL  -- 존재하지 않는대상
              AND A.ITEM_ID NOT IN ('ECE0074N5-01')
              AND A.ITEM_ID NOT IN ('MCCH120022B2-K', 'MCCH120022B2-GD')
              AND A.V_BOM_YN IS NULL
            FETCH FIRST 1 ROWS ONLY;
        EXCEPTION WHEN NO_DATA_FOUND THEN v_valid_bom := NULL;
        END;

        IF v_valid_bom IS NOT NULL THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '[' || v_valid_bom || '] BOM does not exist !';
            RAISE e_validation_error;
        END IF;
    END IF;

    --==========================================================================================================================
    -- 14. 40 Validation 필요 대상 :  BOM Valid 여부 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A017--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 15. 40 Validation 필요 대상 :  ShipTo Valid 여부 확인 (START)
    -- 저장하려는 SITE의 11주 구간에 SHIPTO 연결 없으면 값을 저장하지 못하도록 함
    --==========================================================================================================================
    BEGIN
        v_valid_shipto := NULL;
        BEGIN
            SELECT A.SCM_SITE_ID INTO v_valid_shipto
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            LEFT JOIN SCM_MGR.SCM_MST_SITE_CUSTOMER X
                   ON A.DIVISION_ID = X.DIVISION_ID
                  AND A.SCM_SITE_ID = X.SCM_SITE_ID
                  AND X.VALID_YN    = 'Y'
                  AND X.REP_YN      = 'Y'
            LEFT JOIN (
                SELECT DIVISION_ID
                     , CASE WHEN DIVISION_ID IN ('82','40') THEN '-' ELSE FROM_SITE END FROM_SITE
                     , TO_SITE, INCOTERMS, MIN(LT_TOTAL) AS LT_TOTAL
                FROM SCM_MGR.SCP_MST_BOD_V
                WHERE PRIORITY = 1
                GROUP BY DIVISION_ID
                       , CASE WHEN DIVISION_ID IN ('82','40') THEN '-' ELSE FROM_SITE END
                       , TO_SITE, INCOTERMS
            ) BOD ON A.DIVISION_ID  = BOD.DIVISION_ID
                 AND A.PLANT_SITE_ID = BOD.FROM_SITE
                 AND A.SCM_SITE_ID   = BOD.TO_SITE
                 AND A.INCOTERMS     = BOD.INCOTERMS
--          WHERE A.MEASURE IN ('MKT_FCST', 'Vmi_In_Req', 'SCM_FCST') --[PJ2025-50188] SCM_FCST - MEASURE 추가
            WHERE A.MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'SCM_FCST') --[PJ2025-50188] SCM_FCST - MEASURE 추가
              AND A.YYYYMMDD >= TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD')   -- 당주 월요일부터
              AND A.YYYYMMDD  < TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') + NVL(BOD.LT_TOTAL, 0) + 7 * 3, 'YYYYMMDD')   -- BOD LT + 4W
              AND A.QTY_PRICE > 0
              AND X.SHIPTO_CODE IS NULL
            FETCH FIRST 1 ROWS ONLY;
        EXCEPTION WHEN NO_DATA_FOUND THEN v_valid_shipto := NULL;
        END;

        IF v_valid_shipto IS NOT NULL THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '[' || v_valid_shipto || '] SITE SHIP-TO does not exist !';
            RAISE e_validation_error;
        END IF;
    END;
    --==========================================================================================================================
    -- 15. 40 Validation 필요 대상 :  ShipTo Valid 여부 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A018--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 16. 40 Validation 필요 대상 :  RMA 인 경우에 RTF를 MKT_FCST와 동일하게 생성 (START)
    --==========================================================================================================================
    v_plan_start_yyyymmdd := TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD');  -- 월요일 변수설정

    IF v_is_81 = 'N' THEN  --[DIV81] RMA→RTF 생성(#16)은 40 전용 (40 테이블 DML)
    --[E20260820-SENTINELDDL] 구 [PK-NN] N1 정규화 UPDATE 삭제 — GT_PRDM1_T_MAIN 키 13컬럼이
    --  DEFAULT ON NULL '-' NOT NULL 로 승격되어(2026-08-20 DDL) NULL 이 스키마에서 원천 차단됨.
    DELETE FROM SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN A
    WHERE A.MEASURE = 'RTF_SYS_RP'
      AND A.YYYYMMDD >= v_plan_start_yyyymmdd -- 당주 월요일이후
      AND EXISTS (
            SELECT RSLT.DIVISION_ID
            FROM SCM_MGR.GT_PRDM1_T_MAIN RSLT
               , SCM_MGR.DM_MST_ITEM_SINGLE_V ITEM
            WHERE RSLT.DIVISION_ID         = ITEM.DIVISION_ID
              AND RSLT.ITEM_ID             = ITEM.ITEM_ID
              AND A.DIVISION_ID            = RSLT.DIVISION_ID
              AND A.PROJECT_CODE           = RSLT.PROJECT_CODE
              AND A.END_CUSTOMER           = RSLT.END_CUSTOMER
              AND A.SCM_SITE_ID            = RSLT.SCM_SITE_ID
              AND A.ITEM_ID                = RSLT.ITEM_ID
              AND A.DOM_EXP                = RSLT.DOM_EXP
              AND A.FCST_TYPE              = RSLT.FCST_TYPE
              AND A.INCOTERMS              = RSLT.INCOTERMS
              AND A.PLANT_SITE_ID          = RSLT.PLANT_SITE_ID
              AND A.CELL_PROD_SITE_ID      = RSLT.CELL_PROD_SITE_ID
              AND ITEM.ACTIVE_FLAG         = 'Y'
              AND RSLT.FCST_TYPE           = 'RMA'
      );

    INSERT INTO SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN
    ( DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE
    , PLANT_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
    , ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6
    , ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10, CELL_PROD_SITE_ID )
    SELECT RSLT.DIVISION_ID, RSLT.PROJECT_CODE, RSLT.END_CUSTOMER, RSLT.SCM_SITE_ID, RSLT.ITEM_ID
         , RSLT.DOM_EXP, RSLT.FCST_TYPE, RSLT.INCOTERMS, 'RTF_SYS_RP' AS MEASURE
         , RSLT.PLANT_SITE_ID, RSLT.YYYYMMDD
         --[E20260309-000271]_ISNULL처리 추가 (START)
         , NVL(RSLT.QTY_PRICE, 0) AS QTY_PRICE --[E20260309-000271]_ISNULL처리 추가
         --[E20260309-000271]_ISNULL처리 추가 (END)
         , 'SYSTEM' AS CREATED_BY, SYSDATE AS CREATION_DATE, 'SYSTEM' AS LAST_UPDATED_BY, SYSDATE AS LAST_UPDATE_DATE
         , RSLT.V_ATTRIBUTE1, RSLT.V_ATTRIBUTE2, RSLT.V_ATTRIBUTE3, RSLT.V_ATTRIBUTE4, RSLT.V_ATTRIBUTE5
         , RSLT.V_ATTRIBUTE6, RSLT.V_ATTRIBUTE7, RSLT.V_ATTRIBUTE8, RSLT.V_ATTRIBUTE9, RSLT.V_ATTRIBUTE10
         , RSLT.CELL_PROD_SITE_ID
    FROM SCM_MGR.GT_PRDM1_T_MAIN RSLT
    INNER JOIN SCM_MGR.DM_MST_ITEM_SINGLE_V ITEM
            ON RSLT.DIVISION_ID  = ITEM.DIVISION_ID
           AND RSLT.ITEM_ID      = ITEM.ITEM_ID
           AND ITEM.ACTIVE_FLAG  = 'Y'
           AND RSLT.FCST_TYPE    = 'RMA'
    WHERE RSLT.MEASURE IN ('MKT_FCST', 'SCM_FCST') -- SCM_FCST - MEASURE 추가
      AND RSLT.YYYYMMDD >= v_plan_start_yyyymmdd; -- 당주 월요일이후
    END IF;  --[DIV81] #16 게이트

    --==========================================================================================================================
    -- 16. 40 Validation 필요 대상 :  RMA 인 경우에 RTF를 MKT_FCST와 동일하게 생성 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A018_cont--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 17. 40 Validation 필요 대상 :  Site/Item Master Valid 여부 확인 (START)
    -- DM_PLN_CFM_SELLING_PRICE Validation Check
    --==========================================================================================================================
    SELECT COUNT(*) INTO v_cnt_check
    FROM SCM_MGR.GT_PRDM1_T_MAIN
    WHERE (DIVISION_ID LIKE '81%' OR DIVISION_ID = '82' OR DIVISION_ID = '40');

    IF v_cnt_check > 0 THEN
        v_valid_item_id := NULL;
        BEGIN
            SELECT A.ITEM_ID INTO v_valid_item_id
            FROM SCM_MGR.GT_PRDM1_T_MAIN A
            LEFT OUTER JOIN SCM_MGR.SCM_MST_SITE_ITEM ITEM
                         ON ITEM.DIVISION_ID = A.DIVISION_ID
                        AND ITEM.SCM_SITE_ID = A.SCM_SITE_ID
                        AND ITEM.ITEM_ID     = A.ITEM_ID
                        AND ITEM.VALID_YN    = 'Y'
            LEFT OUTER JOIN SCM_MGR.DM_MST_ITEM_SINGLE_V SN
                         ON ITEM.DIVISION_ID = SN.DIVISION_ID
                        AND ITEM.ITEM_ID     = SN.ITEM_ID
                        AND SN.ACTIVE_FLAG   = 'Y'
            WHERE A.QTY_PRICE <> 0
              AND (ITEM.ITEM_ID IS NULL OR SN.ITEM_ID IS NULL)
            FETCH FIRST 1 ROWS ONLY;
        EXCEPTION WHEN NO_DATA_FOUND THEN v_valid_item_id := NULL;
        END;

        IF v_valid_item_id IS NOT NULL THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '[' || v_valid_item_id || '] Invalid Site Item ID !';
            RAISE e_validation_error;
        END IF;
    END IF;

    --==========================================================================================================================
    -- 17. 40 Validation 필요 대상 :  Site/Item Master Valid 여부 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A019--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- Measure가 LOC이면서 , 같은 월의 같은 주차의 합이 0이라면 D로 업데이트 한다. 그 외는 M으로 업데이트 한다. (START)
    --==========================================================================================================================
    --[E20260822-LOCWEEKSUM] 주차 합계가 '일 합계' 로 축소된 변환 결함 정정 (2026-08-22).
    --   구 구현은 바깥 행 날짜에 맞추는 상관 조건을 **서브쿼리 안**에 두어, 윈도우 함수가 돌기 전에
    --   행이 그 날짜 1건으로 좁혀졌다 → PARTITION BY 주차가 무의미해지고 **하루치 합계**로 판정됐다.
    --   실사고: FE 가 주 단가를 (월=5301, 화~일=0) 로 보내면 0 인 6일이 각각 ACTION='D' 가 되어
    --   검증 #18(SALES PRICE 삭제 시 52주 FCST 확인)이 **수정인데** 발동, 저장이 막혔다.
    --   AS-IS(MSSQL)는 파생테이블에서 전체 LOC 행에 파티션 합계를 먼저 구하고 **바깥에서** 날짜로 조인한다:
    --       UPDATE #T_MAIN SET [ACTION] = DD.[ACTION]
    --       FROM ( SELECT CASE WHEN SUM(A.QTY_PRICE) OVER (PARTITION BY D.ISO_YYYYWW + D.PARTIAL_WEEK_NAME) = 0
    --                          THEN 'D' ELSE 'M' END AS [ACTION], D.BASIS_YYYYMMDD
    --              FROM #T_MAIN A JOIN SCM_SYS_CALENDAR_M D ON A.YYYYMMDD = D.BASIS_YYYYMMDD
    --              WHERE A.MEASURE='LOC' AND A.[ACTION] <> 'I' ) DD
    --       WHERE YYYYMMDD = DD.BASIS_YYYYMMDD AND MEASURE='LOC'
    --   그 구조를 그대로 살린다. MAX(ACT) 는 중복 제거용 — 같은 날짜는 같은 주차라 ACT 가 행마다 동일하다.
    --   `A.ACTION <> 'I'` 는 ON 이 아니라 UPDATE 의 WHERE 에 둔다(Oracle 은 ON 절 컬럼을 갱신 못 함).
    MERGE INTO SCM_MGR.GT_PRDM1_T_MAIN A
    USING (
        SELECT BASIS_YYYYMMDD, MAX(ACT) AS ACT
        FROM (
            SELECT D.BASIS_YYYYMMDD
                 , CASE WHEN SUM(B.QTY_PRICE) OVER (PARTITION BY D.ISO_YYYYWW || D.PARTIAL_WEEK_NAME) = 0
                        THEN 'D' ELSE 'M' END AS ACT
            FROM SCM_MGR.GT_PRDM1_T_MAIN B
            JOIN SCM_MGR.SCM_SYS_CALENDAR_M D ON B.YYYYMMDD = D.BASIS_YYYYMMDD
            WHERE B.MEASURE = 'LOC' AND B.ACTION <> 'I'
        )
        GROUP BY BASIS_YYYYMMDD
    ) S
    ON (A.YYYYMMDD = S.BASIS_YYYYMMDD AND A.MEASURE = 'LOC')
    WHEN MATCHED THEN UPDATE SET A.ACTION = S.ACT WHERE A.ACTION <> 'I';
    --==========================================================================================================================
    -- Measure가 LOC이면서 , 같은 월의 같은 주차의 합이 0이라면 D로 업데이트 한다. 그 외는 M으로 업데이트 한다.(END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A020--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 18. 40 Validation 필요 대상 : SALES PRICE 삭제 시 **해당 주차** MKT FCST or RTF 데이터 확인 (START)   --[E20260916-PRICEWEEK]
    --==========================================================================================================================
    v_invalid_Site := NULL;
    n_Dflag_chk    := 0;

    -----------------------------------------------------------------------------------------------------------------------------------
    -- ACTIVE_FLAG가 한건이라도 D인경우에만 처리한다.
    -----------------------------------------------------------------------------------------------------------------------------------
    SELECT COUNT(*) INTO n_Dflag_chk
    FROM SCM_MGR.GT_PRDM1_T_MAIN
    WHERE MEASURE = 'LOC' AND ACTION = 'D';  -- Delete 가능 - UI에서 MKT_FCST를 D로 보내는 경우가 있어서 작성함.

    IF n_Dflag_chk > 0 THEN
      IF v_is_81 = 'N' THEN  --[DIV81] #18 분기: 40=DM_PLN_CFM_MKT_DEMAND_PLAN / 81=DM_PLN_MKT_FCST(하단 ELSE)
        -----------------------------------------------------------------------------------------------------------------------------------
        -- 52주 이후의 데이터의 FLAG를 0으로 변경하여 삭제하려고 하는 경우는 아래 로직으로 데이터를 확인한다.
        -----------------------------------------------------------------------------------------------------------------------------------
        BEGIN
            v_invalid_Site := NULL;
            BEGIN
                SELECT MIN('● Sales Site : ' || F.SCM_SITE_ID || ' / ● Model : ' || F.ITEM_ID)  --[E20261119-DMF0082ROWGOAL]
                INTO v_invalid_Site
                FROM SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN F
                JOIN SCM_MGR.SCM_SYS_CALENDAR_M B ON F.YYYYMMDD = B.BASIS_YYYYMMDD
                WHERE EXISTS (
                    SELECT A.DIVISION_ID
                    FROM SCM_MGR.GT_PRDM1_T_MAIN A
                    JOIN SCM_MGR.SCM_SYS_CALENDAR_M D ON A.YYYYMMDD = D.BASIS_YYYYMMDD
                    WHERE A.ACTION         = 'D'
                      AND F.DIVISION_ID    = A.DIVISION_ID
                      AND F.PROJECT_CODE   = A.PROJECT_CODE
                      AND F.SCM_SITE_ID    = A.SCM_SITE_ID
                      AND F.PLANT_SITE_ID  = A.PLANT_SITE_ID
                      AND F.ITEM_ID        = A.ITEM_ID
                      AND F.DOM_EXP        = A.DOM_EXP
                      AND F.FCST_TYPE      = A.FCST_TYPE
                      AND F.INCOTERMS      = A.INCOTERMS
                      AND A.MEASURE        = 'LOC'
                      AND F.MEASURE IN ('MKT_FCST', 'RTF_SCP', 'AS_In_Req', 'SCM_FCST') -- SCM_FCST - MEASURE 추가
                      AND F.CELL_PROD_SITE_ID = A.CELL_PROD_SITE_ID
                      --[E20260916-PRICEWEEK] '52주 이후' 윈도우 폐지 (사용자 확정 2026-09-16 — 52주 단가 RULE 전면 삭제).
                      --  남은 상관조건(B.ISO_YYYYWW = D.ISO_YYYYWW)이 곧 TO-BE 룰이다:
                      --  "단가 입력 메저 값이 존재하는 **그 주차**의 Unit Price 는 삭제 불가".
                      --  구 (b) '52주 이내(주차 무관)' 블록은 이 규칙에 흡수되어 제거했다.
                      AND B.BASIS_START_DATE = D.BASIS_START_DATE
                      AND F.QTY <> 0  -- 제로값은 제외함
                      AND F.FCST_TYPE NOT IN (
                            SELECT SEGMENT1 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL MST
                            WHERE MST.LOOKUP_TYPE = 'SALES_TYPE_CODE' AND MST.SEGMENT4 = 'FREE'
                            GROUP BY SEGMENT1
                      )  -- 무상제공인경우는 Validation 에서 제외
                )
                  --[E20260917-SAMESAVEDEL] 같은 저장에서 그 FCST 도 0 으로 지워지는 중이면 '존재'로 보지 않는다.
                  --  사용자 확인 2026-09-17: 2단계(메저 삭제·저장 → 단가 삭제)는 되고 1회 저장만 막혔다.
                  --  원장은 검증 시점에 아직 옛 값이라, 이번 저장분(GT_PRDM1_T_MAIN)의 0 행을 차감한다.
                  --  등록 가드 #10 이 '입력값 + DB값' 합집합을 보는 것과 축을 맞춘 것이다.
                  AND NOT EXISTS (
                        SELECT 1
                          FROM SCM_MGR.GT_PRDM1_T_MAIN Z
                         WHERE Z.DIVISION_ID       = F.DIVISION_ID
                           AND Z.PROJECT_CODE      = F.PROJECT_CODE
                           AND Z.SCM_SITE_ID       = F.SCM_SITE_ID
                           AND Z.PLANT_SITE_ID     = F.PLANT_SITE_ID
                           AND Z.ITEM_ID           = F.ITEM_ID
                           AND Z.DOM_EXP           = F.DOM_EXP
                           AND Z.FCST_TYPE         = F.FCST_TYPE
                           AND Z.INCOTERMS         = F.INCOTERMS
                           AND Z.MEASURE           = F.MEASURE
                           AND Z.YYYYMMDD          = F.YYYYMMDD
                           AND Z.CELL_PROD_SITE_ID = F.CELL_PROD_SITE_ID
                           AND NVL(Z.QTY_PRICE, 0) = 0)
                ;  --[E20261119-DMF0082ROWGOAL] FETCH FIRST 1 ROWS ONLY 제거
            EXCEPTION WHEN NO_DATA_FOUND THEN v_invalid_Site := NULL;
            END;

            IF v_invalid_Site IS NOT NULL THEN
                V_DESCRIPTION := 'MKT FCST or RTF or AS_In_Req or SCM_FCST 정보가 해당 주차에 존재하므로 Sales Price 삭제가 불가합니다.' || CHR(10) || v_invalid_Site;
                V_LOG_TYPE    := 'INVALID';
                RAISE e_validation_error;
            END IF;
        END;

        --[E20260916-PRICEWEEK] 구 '52주 이내' 블록 삭제 (사용자 확정 2026-09-16).
        --  그 블록은 키만 맞으면 **주차 상관없이** 52주 윈도우 안의 FCST 존재만으로 삭제를 막았다.
        --  TO-BE 는 '값이 존재하는 그 주차' 기준이므로 위 (a) 블록(동일 ISO 주차)이 유일한 판정이다.
      ELSE
        --[DIV81] 18-81). Price 삭제 시 52주 FCST 확인 — DM_PLN_MKT_FCST 기준 (정본 DMF0020 L545~670 이식)
        --  키 8종 (END_CUSTOMER/CELL_PROD 제외), 대상 MEASURE = MKT_FCST/RTF_SCP/AS_In_Req (81 정본 — SCM_FCST 없음)
        -- (a) 52주 이후 동일 주차 존재 확인
        BEGIN
            v_invalid_Site := NULL;
            BEGIN
                SELECT MIN('● Sales Site : ' || F.SCM_SITE_ID || ' / ● Model : ' || F.ITEM_ID)  --[E20261119-DMF0082ROWGOAL]
                INTO v_invalid_Site
                FROM SCM_MGR.DM_PLN_MKT_FCST F
                JOIN SCM_MGR.SCM_SYS_CALENDAR_M B ON F.YYYYMMDD = B.BASIS_YYYYMMDD
                WHERE EXISTS (
                    SELECT A.DIVISION_ID
                    FROM SCM_MGR.GT_PRDM1_T_MAIN A
                    JOIN SCM_MGR.SCM_SYS_CALENDAR_M D ON A.YYYYMMDD = D.BASIS_YYYYMMDD
                    WHERE A.ACTION         = 'D'
                      AND F.DIVISION_ID    = A.DIVISION_ID
                      AND F.PROJECT_CODE   = A.PROJECT_CODE
                      AND F.SCM_SITE_ID    = A.SCM_SITE_ID
                      AND F.PLANT_SITE_ID  = A.PLANT_SITE_ID
                      AND F.ITEM_ID        = A.ITEM_ID
                      AND F.DOM_EXP        = A.DOM_EXP
                      AND F.FCST_TYPE      = A.FCST_TYPE
                      AND F.INCOTERMS      = A.INCOTERMS
                      AND A.MEASURE        = 'LOC'
                      AND F.MEASURE IN ('MKT_FCST', 'RTF_SCP', 'AS_In_Req')
                      --[E20260916-PRICEWEEK] '52주 이후' 윈도우 폐지 — 40 경로와 동일 (동일 ISO 주차 상관조건만 유지)
                      AND B.BASIS_START_DATE = D.BASIS_START_DATE
                      AND F.QTY <> 0
                      AND F.FCST_TYPE NOT IN (
                            SELECT SEGMENT1 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL MST
                            WHERE MST.LOOKUP_TYPE = 'SALES_TYPE_CODE' AND MST.SEGMENT4 = 'FREE'
                            GROUP BY SEGMENT1
                      )
                )
                  --[E20260917-SAMESAVEDEL] 같은 저장에서 그 FCST 도 0 으로 지워지는 중이면 '존재'로 보지 않는다.
                  --  사용자 확인 2026-09-17: 2단계(메저 삭제·저장 → 단가 삭제)는 되고 1회 저장만 막혔다.
                  --  원장은 검증 시점에 아직 옛 값이라, 이번 저장분(GT_PRDM1_T_MAIN)의 0 행을 차감한다.
                  --  등록 가드 #10 이 '입력값 + DB값' 합집합을 보는 것과 축을 맞춘 것이다.
                  AND NOT EXISTS (
                        SELECT 1
                          FROM SCM_MGR.GT_PRDM1_T_MAIN Z
                         WHERE Z.DIVISION_ID       = F.DIVISION_ID
                           AND Z.PROJECT_CODE      = F.PROJECT_CODE
                           AND Z.SCM_SITE_ID       = F.SCM_SITE_ID
                           AND Z.PLANT_SITE_ID     = F.PLANT_SITE_ID
                           AND Z.ITEM_ID           = F.ITEM_ID
                           AND Z.DOM_EXP           = F.DOM_EXP
                           AND Z.FCST_TYPE         = F.FCST_TYPE
                           AND Z.INCOTERMS         = F.INCOTERMS
                           AND Z.MEASURE           = F.MEASURE
                           AND Z.YYYYMMDD          = F.YYYYMMDD
                           AND NVL(Z.QTY_PRICE, 0) = 0)
                ;  --[E20261119-DMF0082ROWGOAL] FETCH FIRST 1 ROWS ONLY 제거
            EXCEPTION WHEN NO_DATA_FOUND THEN v_invalid_Site := NULL;
            END;

            IF v_invalid_Site IS NOT NULL THEN
                V_DESCRIPTION := 'MKT FCST or RTF or AS_In_Req 정보가 해당 주차에 존재하므로 Sales Price 삭제가 불가합니다.' || CHR(10) || v_invalid_Site;
                V_LOG_TYPE    := 'INVALID';
                RAISE e_validation_error;
            END IF;
        END;

        --[E20260916-PRICEWEEK] 구 (b) '52주 이내' 블록 삭제 — 40 경로와 동일 사유 (주차 무관 판정 폐지)
      END IF;  --[DIV81] #18 분기
    END IF;

    --==========================================================================================================================
    -- 18. 40 Validation 필요 대상 : SALES PRICE 삭제 시 해당 주차 MKT FCST or RTF 데이터 확인 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A021--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    --[DIV81] 19. 81 전용 Validation (V81-01 ~ V81-11) — 정본: DMF0003_SAVE_MKT_FCST / DMF0020_SAVE_SCM_MST_FUTURE_PRICE_ALL (START)
    --==========================================================================================================================
    IF v_is_81 = 'Y' THEN

        -- V81-01. 필수 컬럼 + PLANT_SITE_ID 필수 (DMF0003 L566 이식 + plant site 요구사항 2026-07-14)
        SELECT COUNT(*) INTO v_cnt_check
        FROM SCM_MGR.GT_PRDM1_T_MAIN A
        --[E20260820-SENTINELDDL] NVL 언랩 — GTT 키 컬럼 DEFAULT ON NULL '-' NOT NULL 승격으로 NULL 불가
        WHERE A.DIVISION_ID   = '/'
           OR A.PROJECT_CODE  = '/'
           OR A.SCM_SITE_ID   = '/'
           OR A.ITEM_ID       = '/'
           OR A.DOM_EXP       = '/'
           OR A.FCST_TYPE     = '/'
           OR A.INCOTERMS     = '/'
           OR A.MEASURE       = '/'
           OR A.PLANT_SITE_ID = '/';

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := ' Check Mandatory Columns ( Fcst type or Incoterms or Customs Handbook or Plant Site ) !';
            RAISE e_validation_error;
        END IF;

        -- V81-02. AS PLANT 로 가는 DP 의 INCOTERMS 제한 (DMF0003 L731 이식 — C 조인 무필터 포함 정본 그대로)
        SELECT COUNT(1) INTO v_cnt_check
        FROM   SCM_MGR.GT_PRDM1_T_MAIN A
        JOIN   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL B
          ON   A.DIVISION_ID  = B.SEGMENT3
         AND   A.SCM_SITE_ID  = B.SEGMENT1
         AND   B.LOOKUP_TYPE  = 'AS_SITE_PLANT'
         AND   B.VALID_YN     = 'Y'
        LEFT   JOIN SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL C
          ON   A.DIVISION_ID  = C.SEGMENT1
         AND   A.INCOTERMS    = C.SEGMENT2
         AND   C.VALID_YN     = 'Y'
        WHERE  C.SEGMENT1 IS NULL;

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := 'AS In Request 메저는 지정된 Incoterms 만 사용가능합니다.';
            RAISE e_validation_error;
        END IF;

        -- V81-03. Invalid Project Code (DMF0003 L847 ≡ DMF0020 L280 이식)
        V_VALID_PROJECT_CODE := NULL;
        BEGIN
            SELECT A.PROJECT_CODE INTO V_VALID_PROJECT_CODE
            FROM   SCM_MGR.GT_PRDM1_T_MAIN A
            WHERE  NOT EXISTS (
                       SELECT C.DIVISION_ID
                       FROM   SCM_MGR.SCM_MST_PROJECT C
                       WHERE  A.DIVISION_ID  = C.DIVISION_ID
                         AND  A.PROJECT_CODE = C.PROJECT_CODE
                         AND  C.DIVISION_ID <> '40'
                   )
              AND  ROWNUM = 1;
        EXCEPTION WHEN NO_DATA_FOUND THEN V_VALID_PROJECT_CODE := NULL;
        END;

        IF V_VALID_PROJECT_CODE IS NOT NULL THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '[' || V_VALID_PROJECT_CODE || '] Invalid Project Code !';
            RAISE e_validation_error;
        END IF;

        -- V81-04. Cell/Module/Pack 인데 CELL_PER_CAR 미등록 (DMF0003 L1123 이식 — 스테이징 GTT 대신 뷰 직조인)
        --   [E20260820-XLSSAVEPERF] DM_MST_ITEM_SINGLE_V 직조인 폐지 — 소비 컬럼(ITEM_CLASS_NAME)은
        --   뷰의 T1 축(SCM_MST_ITEM_SN GROUP BY DIVISION_ID, ITEM_ID 의 MAX)에서만 오므로 뷰 내부
        --   T2(SUBSTR 셀프조인)가 불필요. 뷰 직조인은 JPPD 시 키별 PK SKIP SCAN(15키 407s),
        --   NO_MERGE 힌트 시 뷰 전체 실체화(30.6s) — 둘 다 병목 (ASH 실측 2026-08-20).
        --   행 존재성 동치 근거: 뷰의 T2 는 동일 테이블 셀프집계 INNER JOIN 이라 T1 행이 있으면 항상 매칭.
        v_valid_item_id := NULL;
        BEGIN
            SELECT A.ITEM_ID INTO v_valid_item_id
            FROM   SCM_MGR.GT_PRDM1_T_MAIN A
            LEFT   JOIN SCM_MGR.SCM_MST_SITE_ITEM F
              ON   A.DIVISION_ID  = F.DIVISION_ID
             AND   A.ITEM_ID      = F.ITEM_ID
             AND   A.PROJECT_CODE = F.PROJECT_CODE
             AND   A.SCM_SITE_ID  = F.SCM_SITE_ID
            JOIN   (SELECT SN.DIVISION_ID, SN.ITEM_ID, MAX(SN.ITEM_CLASS_NAME) AS ITEM_CLASS_NAME
                    FROM   SCM_MGR.SCM_MST_ITEM_SN SN
                    GROUP  BY SN.DIVISION_ID, SN.ITEM_ID) X
              ON   A.DIVISION_ID = X.DIVISION_ID
             AND   A.ITEM_ID     = X.ITEM_ID
            WHERE  CASE WHEN INSTR(X.ITEM_CLASS_NAME,'Cell')   > 0 AND NVL(F.CELL_PER_CAR,0) = 0 THEN 1
                        WHEN INSTR(X.ITEM_CLASS_NAME,'Module') > 0 AND NVL(F.CELL_PER_CAR,0) = 0 THEN 1
                        WHEN INSTR(X.ITEM_CLASS_NAME,'Pack')   > 0 AND NVL(F.CELL_PER_CAR,0) = 0 THEN 1
                        ELSE 0
                   END = 1
              AND  ROWNUM = 1;
        EXCEPTION WHEN NO_DATA_FOUND THEN v_valid_item_id := NULL;
        END;

        IF v_valid_item_id IS NOT NULL THEN
            BEGIN
                SELECT CASE WHEN INSTR(X.ITEM_CLASS_NAME,'Module') > 0 THEN 'Cell/Car or Cell/Module'
                            ELSE 'Cell/Car' END
                INTO   V_VALID_TYPE
                FROM   (SELECT MAX(SN.ITEM_CLASS_NAME) AS ITEM_CLASS_NAME  --[E20260820-XLSSAVEPERF] 뷰 대체(T1 축 동치)
                        FROM   SCM_MGR.SCM_MST_ITEM_SN SN
                        WHERE  SN.ITEM_ID = v_valid_item_id
                        GROUP  BY SN.DIVISION_ID) X
                WHERE  ROWNUM = 1;
            EXCEPTION WHEN NO_DATA_FOUND THEN V_VALID_TYPE := '-';
            END;
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '[' || v_valid_item_id || '] ' || V_VALID_TYPE || ' does not exist !';
            RAISE e_validation_error;
        END IF;

        -- V81-05. Kwh/Cell(ATTRIBUTE8) / CELL_TYPE(ATTRIBUTE10) / CELL_PER_CAR 필수 (DMF0003 L1170 이식)
        V_DESC_81 := NULL;
        BEGIN
            SELECT V_DESCRIPTION_81 INTO V_DESC_81
            FROM (
                SELECT '[' || RTRIM(A.ITEM_ID) || '] '
                    || CASE WHEN (NOT REGEXP_LIKE(NVL(B.ATTRIBUTE8,'-'), '^[0-9.]+$')
                                  OR TO_NUMBER(CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE8,'0'), '^[0-9.]+$') THEN B.ATTRIBUTE8 ELSE '0' END) <= 0)
                            THEN 'Kwh/Cell does not exist !'
                            WHEN B.ATTRIBUTE10 NOT IN (
                                     SELECT SEGMENT2 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
                                     WHERE LOOKUP_TYPE = 'CELL_TYPE_INFO' AND (SEGMENT1 LIKE '81%' OR SEGMENT1 = '82') AND VALID_YN = 'Y'
                                 )
                            THEN 'CELL_TYPE does not exist !'
                            WHEN NVL(B.CELL_PER_CAR,0) <= 0
                            THEN 'Cell/Car does not exist !'
                       END
                    || CHR(10) || 'Sales Site Project Model 에서 해당 항목을 채워주세요.' AS V_DESCRIPTION_81
                FROM SCM_MGR.GT_PRDM1_T_MAIN A
                JOIN SCM_MGR.SCM_MST_SITE_ITEM B
                  ON A.DIVISION_ID  = B.DIVISION_ID
                 AND A.PROJECT_CODE = B.PROJECT_CODE
                 AND A.SCM_SITE_ID  = B.SCM_SITE_ID
                 AND A.ITEM_ID      = B.ITEM_ID
                JOIN SCM_MGR.DM_MST_ITEM_SINGLE_V C
                  ON A.DIVISION_ID  = C.DIVISION_ID
                 AND A.ITEM_ID      = C.ITEM_ID
                 AND C.ITEM_TYPE    = 'P'
                WHERE (
                        ( NOT REGEXP_LIKE(NVL(B.ATTRIBUTE8,'-'), '^[0-9.]+$')
                          OR TO_NUMBER(CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE8,'0'), '^[0-9.]+$') THEN B.ATTRIBUTE8 ELSE '0' END) <= 0 )
                        OR B.ATTRIBUTE10 NOT IN (
                               SELECT SEGMENT2 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
                               WHERE LOOKUP_TYPE = 'CELL_TYPE_INFO' AND (SEGMENT1 LIKE '81%' OR SEGMENT1 = '82') AND VALID_YN = 'Y'
                           )
                        OR NVL(B.CELL_PER_CAR,0) <= 0
                      )
                ORDER BY A.ITEM_ID
                FETCH FIRST 1 ROW ONLY
            );
        EXCEPTION WHEN NO_DATA_FOUND THEN V_DESC_81 := NULL;
        END;

        IF V_DESC_81 IS NOT NULL THEN
            V_DESCRIPTION := V_DESC_81;
            V_LOG_TYPE    := 'INVALID';
            RAISE e_validation_error;
        END IF;

        -- V81-06. Invalid Item ID (DMF0020 L324 이식 — ITEM_SN 존재)
        v_valid_item_id := NULL;
        BEGIN
            SELECT A.ITEM_ID INTO v_valid_item_id
            FROM   SCM_MGR.GT_PRDM1_T_MAIN A
            WHERE  NOT EXISTS (SELECT 1 FROM SCM_MGR.SCM_MST_ITEM_SN I WHERE I.ITEM_ID = A.ITEM_ID)
              AND  ROWNUM = 1;
        EXCEPTION WHEN NO_DATA_FOUND THEN v_valid_item_id := NULL;
        END;

        IF v_valid_item_id IS NOT NULL THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '[' || v_valid_item_id || '] Invalid Item ID !';
            RAISE e_validation_error;
        END IF;

        -- V81-07. Invalid Sales Site (DMF0020 L365 [V20260708] 이식 — 조회 JOIN 정합. price 행 한정 + 삭제행 제외)
        SELECT COUNT(1) INTO v_cnt_check
        FROM   SCM_MGR.GT_PRDM1_T_MAIN R
        WHERE  R.ACTION <> 'D'
          AND  R.MEASURE = 'LOC'
          AND  NOT EXISTS (
                   SELECT 1 FROM SCM_MGR.SCM_MST_SITE S
                   WHERE  S.DIVISION_ID = R.DIVISION_ID
                     AND  S.SCM_SITE_ID = R.SCM_SITE_ID
                     AND  S.SITE_TYPE   = 'SALES'
                     AND  S.VALID_YN    = 'Y'
               );

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := 'Invalid Sales Site ! (Sales Site 마스터 미등록/무효 - Sales Price 는 저장해도 조회되지 않아 저장 차단)';
            RAISE e_validation_error;
        END IF;

        -- V81-08. Invalid Item for Division (DMF0020 L421 이식 — 사업부 Item 마스터. 삭제행 제외)
        SELECT COUNT(1) INTO v_cnt_check
        FROM   SCM_MGR.GT_PRDM1_T_MAIN R
        WHERE  R.ACTION <> 'D'
          AND  NOT EXISTS (
                   SELECT 1 FROM SCM_MGR.SCM_MST_ITEM_SN I
                   WHERE  I.DIVISION_ID = R.DIVISION_ID
                     AND  I.ITEM_ID     = R.ITEM_ID
               );

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := 'Invalid Item for Division ! (해당 사업부 Item 마스터 미등록 - 저장 차단)';
            RAISE e_validation_error;
        END IF;

        -- V81-09. 동일 기간 Currency 중복 (DMF0020 L675 이식 — KRW/USD 파생 전이므로 LOC 기준)
        SELECT COUNT(1) INTO v_cnt_check
        FROM (
            SELECT 1 AS DUP
            FROM SCM_MGR.GT_PRDM1_T_MAIN
            WHERE MEASURE = 'LOC' AND NVL(QTY_PRICE, 0) <> 0
            GROUP BY DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, YYYYMMDD, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE
            HAVING COUNT(CURRENCY) > 1
        );

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '동일 기간에 두 개 이상의 Currency에 해당하는 Sales Price가 존재합니다.';
            RAISE e_validation_error;
        END IF;

        -- V81-10. 신규(I) Price 행이 SCM_MST_FUTURE_PRICE 에 기존재 (DMF0020 L710 이식)
        SELECT COUNT(1) INTO v_cnt_check
        FROM   SCM_MGR.SCM_MST_FUTURE_PRICE S
        WHERE  EXISTS (
                   SELECT 1 FROM SCM_MGR.GT_PRDM1_T_MAIN R
                   WHERE  S.DIVISION_ID   = R.DIVISION_ID
                     AND  S.PROJECT_CODE  = R.PROJECT_CODE
                     AND  S.SCM_SITE_ID   = R.SCM_SITE_ID
                     AND  S.PLANT_SITE_ID = R.PLANT_SITE_ID
                     AND  S.ITEM_ID       = R.ITEM_ID
                     AND  S.YYYYMMDD      = R.YYYYMMDD
                     AND  S.MEASURE       = R.MEASURE
                     AND  S.DOM_EXP       = R.DOM_EXP
                     AND  S.FCST_TYPE     = R.FCST_TYPE
                     AND  S.INCOTERMS     = R.INCOTERMS
                     AND  R.ACTION        = 'I'
                     AND  R.MEASURE       = 'LOC'
               )
          AND  ROWNUM = 1;

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := '동일 기간에 두 개 이상의 Currency에 해당하는 Sales Price가 존재합니다.';
            RAISE e_validation_error;
        END IF;

        -- V81-11. AS 계열 FCST TYPE 신규(I) — AS FROM SITE 미전달 행만 차단([E20260805-AFS] p_as_from_site 신설로 완화).
        --  고객향 사이트(AS_SITE_PLANT 미등재) + AS 계열 + V_ATTRIBUTE10 공백 = 불완전 저장 차단 (DMF0003 MSG00476 계보).
        SELECT COUNT(1) INTO v_cnt_check
        FROM   SCM_MGR.GT_PRDM1_T_MAIN A
        JOIN   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL C
          ON   A.FCST_TYPE   = C.SEGMENT1
         AND   C.LOOKUP_TYPE = 'SALES_TYPE_CODE'
         AND   C.ATTRIBUTE2  = 'Y'
        WHERE  A.ACTION = 'I'
          AND  (A.V_ATTRIBUTE10 IS NULL OR TRIM(A.V_ATTRIBUTE10) = '')  --[E20260805-AFS] AS FROM SITE 전달 시 신규 허용
          AND  NOT EXISTS (
                   SELECT 1 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL B
                   WHERE  A.SCM_SITE_ID = B.SEGMENT1
                     AND  B.LOOKUP_TYPE = 'AS_SITE_PLANT'
                     AND  B.SEGMENT3    = A.DIVISION_ID
                     AND  B.VALID_YN    = 'Y'
               );

        IF v_cnt_check > 0 THEN
            V_LOG_TYPE    := 'INVALID';
            V_DESCRIPTION := 'AS 관련 FCST TYPE 의 신규 입력은 AS FROM SITE 지정이 필요합니다.';  --[E20260805-AFS]
            RAISE e_validation_error;
        END IF;

    END IF;
    --==========================================================================================================================
    --[DIV81] 19. 81 전용 Validation (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- Validaion Check (END)
    --==========================================================================================================================
    --==========================================================================================================================
    -- VALIDATION 종료 (START)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 3. VALIDATION CHECK END';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- VALIDATION 종료 (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- #T_MAIN 테이블에 메져를 추가한다. (START)
    -- DM_PLN_CFM_SELLING_PRICE 테이블 기준 MEASURE
    -- 'KRW','USD','LOC'
    --  KRW , USD 2개를 만드는 로직 추가해야함
    --==========================================================================================================================
    ----------------------------------------------------------------------------------------------------------------------------
    -- 1. 환율정보 가져옴.
    ----------------------------------------------------------------------------------------------------------------------------
    INSERT INTO SCM_MGR.GT_PRDM1_TEMP_EXCH
    ( DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY, EXCHANGE_PRICE )
    SELECT DISTINCT A.DIVISION_ID, A.YYYYMMDD, A.CURRENCY, A.UNIT_CURRENCY, A.EXCHANGE_PRICE
    FROM SCM_MGR.DM_MST_EXCHANGE_RATE A
    JOIN SCM_MGR.GT_PRDM1_T_MAIN B
      ON A.DIVISION_ID = B.DIVISION_ID
     AND A.YYYYMMDD   = SUBSTR(B.YYYYMMDD, 1, 6) || '01'
     AND A.CURRENCY   = 'KRW'
    WHERE B.MEASURE = 'LOC';

    NULL;  --[E20260929-DMF0082SAVETXN] 암묵 COMMIT 차단(영구 DML 이후): DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_TEMP_EXCH');

    ----------------------------------------------------------------------------------------------------------------------------
    -- 2. KRW, USD 메져 환율정보로 계산하여 추가
    ----------------------------------------------------------------------------------------------------------------------------
    INSERT INTO SCM_MGR.GT_PRDM1_T_MAIN
    ( ACTION, DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS
    , MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, CURRENCY
    , QTY_PRICE, CREATED_BY
    , V_ATTRIBUTE1, V_ATTRIBUTE2, V_ATTRIBUTE3, V_ATTRIBUTE4, V_ATTRIBUTE5, V_ATTRIBUTE6
    , V_ATTRIBUTE7, V_ATTRIBUTE8, V_ATTRIBUTE9, V_ATTRIBUTE10, V_BOM_YN, V_VMI_YN )
    SELECT T.ACTION, T.DIVISION_ID, T.PROJECT_CODE, T.END_CUSTOMER, T.SCM_SITE_ID, T.ITEM_ID, T.DOM_EXP, T.FCST_TYPE, T.INCOTERMS
         , 'KRW' AS MEASURE, T.PLANT_SITE_ID, T.CELL_PROD_SITE_ID, T.YYYYMMDD, T.CURRENCY
         --[E20260309-000271]_ISNULL처리 추가 (START)
         --[E20260930-DMF0082FXZERO] 원문: , ROUND(NVL(T.QTY_PRICE, 0) * CASE WHEN T.CURRENCY = 'KRW' THEN 1 ELSE EX.EXCHANGE_PRICE END, 3) AS QTY_PRICE --[E20260309-000271]_ISNULL처리 추가
         , ROUND(NVL(T.QTY_PRICE, 0) * CASE WHEN T.CURRENCY = 'KRW' THEN 1 ELSE NVL(EX.EXCHANGE_PRICE, 0) END, 3) AS QTY_PRICE   -- 환율 없으면 KRW 0
         --[E20260309-000271]_ISNULL처리 추가 (END)
         , T.CREATED_BY, '', '', '', '', '', '', '', '', '', '', '', ''
    FROM SCM_MGR.GT_PRDM1_T_MAIN T
    LEFT OUTER JOIN SCM_MGR.GT_PRDM1_TEMP_EXCH EX
                 ON EX.DIVISION_ID   = T.DIVISION_ID
                AND EX.UNIT_CURRENCY = T.CURRENCY
                AND EX.YYYYMMDD     LIKE SUBSTR(T.YYYYMMDD, 1, 6) || '%'
                AND EX.CURRENCY      = 'KRW'
    WHERE T.MEASURE = 'LOC'
    UNION ALL
    SELECT T.ACTION, T.DIVISION_ID, T.PROJECT_CODE, T.END_CUSTOMER, T.SCM_SITE_ID, T.ITEM_ID, T.DOM_EXP, T.FCST_TYPE, T.INCOTERMS
         , 'USD' AS MEASURE, T.PLANT_SITE_ID, T.CELL_PROD_SITE_ID, T.YYYYMMDD, T.CURRENCY
         --[E20260309-000271]_ISNULL처리 추가 (START)
         --[E20260930-DMF0082FXZERO] 원문: , ROUND(ROUND((NVL(T.QTY_PRICE, 0) * CASE WHEN T.CURRENCY = 'KRW' THEN 1 ELSE EX.EXCHANGE_PRICE END), 3) / USD.EXCHANGE_PRICE, 3) AS QTY_PRICE --[E20260309-000271]_ISNULL처리 추가
         , CASE WHEN NVL(USD.EXCHANGE_PRICE, 0) = 0 THEN CASE WHEN T.CURRENCY = 'USD' THEN NVL(T.QTY_PRICE, 0) ELSE 0 END   -- USD 환율 없으면 0 (통화 USD 면 LOC 그대로)
                ELSE ROUND(ROUND((NVL(T.QTY_PRICE, 0) * CASE WHEN T.CURRENCY = 'KRW' THEN 1 ELSE NVL(EX.EXCHANGE_PRICE, 0) END), 3) / USD.EXCHANGE_PRICE, 3) END AS QTY_PRICE
         --[E20260309-000271]_ISNULL처리 추가 (END)
         , T.CREATED_BY, '', '', '', '', '', '', '', '', '', '', '', ''
    FROM SCM_MGR.GT_PRDM1_T_MAIN T
    LEFT OUTER JOIN SCM_MGR.GT_PRDM1_TEMP_EXCH EX
                 ON EX.DIVISION_ID   = T.DIVISION_ID
                AND EX.UNIT_CURRENCY = T.CURRENCY
                AND EX.YYYYMMDD     LIKE SUBSTR(T.YYYYMMDD, 1, 6) || '%'
    LEFT OUTER JOIN SCM_MGR.GT_PRDM1_TEMP_EXCH USD
                 ON USD.DIVISION_ID   = T.DIVISION_ID
                AND USD.YYYYMMDD     LIKE SUBSTR(T.YYYYMMDD, 1, 6) || '%'
                AND USD.CURRENCY      = 'KRW'
                AND USD.UNIT_CURRENCY = 'USD'
    WHERE T.MEASURE = 'LOC';

    NULL;  --[E20260929-DMF0082SAVETXN] 암묵 COMMIT 차단(영구 DML 이후): DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_T_MAIN');

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A022--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    ----------------------------------------------------------------------------------------------------------------------------
    -- 3. MKT_AMT_KRW, MKT_AMT_LOC 메져 환율정보로 계산하여 추가
    ----------------------------------------------------------------------------------------------------------------------------
    IF v_is_81 = 'N' THEN  --[DIV81] 81 은 MKT_AMT 메져 미사용 (2026-07-14 실측: 81 measure 인벤토리 부재)
    INSERT INTO SCM_MGR.GT_PRDM1_T_MAIN
    ( ACTION, DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS
    , MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, CURRENCY
    , QTY_PRICE, CREATED_BY
    , V_ATTRIBUTE1, V_ATTRIBUTE2, V_ATTRIBUTE3, V_ATTRIBUTE4, V_ATTRIBUTE5, V_ATTRIBUTE6
    , V_ATTRIBUTE7, V_ATTRIBUTE8, V_ATTRIBUTE9, V_ATTRIBUTE10, V_BOM_YN, V_VMI_YN )
    SELECT AMT.ACT, AMT.DIVISION_ID, AMT.PROJECT_CODE, AMT.END_CUSTOMER, AMT.SCM_SITE_ID, AMT.ITEM_ID, AMT.DOM_EXP, AMT.FCST_TYPE
         , AMT.INCOTERMS, AMT.MEASURE, AMT.PLANT_SITE_ID, AMT.CELL_PROD_SITE_ID, AMT.YYYYMMDD, MAX(AMT.CURRENCY) AS CURRENCY
         , SUM(AMT.QTY) AS QTY
         , MAX(AMT.CREATED_BY) AS CREATED_BY, MAX(AMT.V_ATTRIBUTE1) AS V_ATTRIBUTE1, MAX(AMT.V_ATTRIBUTE2) AS V_ATTRIBUTE2
         , MAX(AMT.V_ATTRIBUTE3) AS V_ATTRIBUTE3, MAX(AMT.V_ATTRIBUTE4) AS V_ATTRIBUTE4, MAX(AMT.V_ATTRIBUTE5) AS V_ATTRIBUTE5
         , MAX(AMT.V_ATTRIBUTE6) AS V_ATTRIBUTE6, MAX(AMT.V_ATTRIBUTE7) AS V_ATTRIBUTE7, MAX(AMT.V_ATTRIBUTE8) AS V_ATTRIBUTE8
         , MAX(AMT.V_ATTRIBUTE9) AS V_ATTRIBUTE9, MAX(AMT.V_ATTRIBUTE10) AS V_ATTRIBUTE10
         , MAX(AMT.V_BOM_YN) AS V_BOM_YN, MAX(AMT.V_VMI_YN) AS V_VMI_YN
    FROM (
        SELECT W.ACTION AS ACT, W.DIVISION_ID, W.PROJECT_CODE, W.END_CUSTOMER, W.SCM_SITE_ID, W.ITEM_ID
             , W.DOM_EXP, W.FCST_TYPE, W.INCOTERMS
             , CASE WHEN SP.MEASURE = 'KRW' THEN 'MKT_AMT_KRW'
                    WHEN SP.MEASURE = 'LOC' THEN 'MKT_AMT_LOC'
               END AS MEASURE
             , W.PLANT_SITE_ID, W.CELL_PROD_SITE_ID, W.YYYYMMDD, '' AS CURRENCY
             --[E20260309-000271]_ISNULL처리 추가 (START)
             , CASE WHEN SP.MEASURE = 'KRW' THEN CAST(TO_CHAR(NVL(W.QTY_PRICE, 0) * NVL(SP.QTY_PRICE, 0), 'FM99999999999999999990.99999') AS NUMBER(30, 10))
                    WHEN SP.MEASURE = 'LOC' THEN CAST(TO_CHAR(NVL(W.QTY_PRICE, 0) * NVL(SP.QTY_PRICE, 0), 'FM99999999999999999990.99999') AS NUMBER(30, 10))
               END AS QTY
             --[E20260309-000271]_ISNULL처리 추가 (END)
             , W.CREATED_BY, '' AS V_ATTRIBUTE1, '' AS V_ATTRIBUTE2, '' AS V_ATTRIBUTE3, '' AS V_ATTRIBUTE4
             , '' AS V_ATTRIBUTE5, '' AS V_ATTRIBUTE6, '' AS V_ATTRIBUTE7, '' AS V_ATTRIBUTE8
             , '' AS V_ATTRIBUTE9, '' AS V_ATTRIBUTE10, '' AS V_BOM_YN, '' AS V_VMI_YN
        FROM SCM_MGR.GT_PRDM1_T_MAIN W
        INNER JOIN SCM_MGR.GT_PRDM1_T_MAIN SP
                ON SP.DIVISION_ID       = W.DIVISION_ID
               AND SP.PROJECT_CODE      = W.PROJECT_CODE
               AND SP.END_CUSTOMER      = W.END_CUSTOMER
               AND SP.SCM_SITE_ID       = W.SCM_SITE_ID
               AND SP.ITEM_ID           = W.ITEM_ID
               AND SP.DOM_EXP           = W.DOM_EXP
               AND SP.FCST_TYPE         = W.FCST_TYPE
               AND SP.INCOTERMS         = W.INCOTERMS
               AND SP.PLANT_SITE_ID     = W.PLANT_SITE_ID
               AND SP.CELL_PROD_SITE_ID = W.CELL_PROD_SITE_ID
               AND SP.YYYYMMDD = (SELECT BASIS_START_DATE FROM SCM_MGR.SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD = W.YYYYMMDD)
               AND SP.MEASURE IN ('LOC', 'KRW')
        WHERE W.MEASURE = 'MKT_FCST'
        UNION ALL
        SELECT W.ACTION AS ACT, W.DIVISION_ID, W.PROJECT_CODE, W.END_CUSTOMER, W.SCM_SITE_ID, W.ITEM_ID
             , W.DOM_EXP, W.FCST_TYPE, W.INCOTERMS
             , CASE WHEN SP.MEASURE = 'KRW' THEN 'MKT_AMT_KRW'
                    WHEN SP.MEASURE = 'LOC' THEN 'MKT_AMT_LOC'
               END AS MEASURE
             , W.PLANT_SITE_ID, W.CELL_PROD_SITE_ID, W.YYYYMMDD, '' AS CURRENCY
             --[E20260309-000271]_ISNULL처리 추가 (START)
             , CASE WHEN SP.MEASURE = 'KRW' THEN CAST(TO_CHAR(NVL(W.QTY_PRICE, 0) * NVL(SP.PRICE, 0), 'FM99999999999999999990.99999') AS NUMBER(30, 10))
                    WHEN SP.MEASURE = 'LOC' THEN CAST(TO_CHAR(NVL(W.QTY_PRICE, 0) * NVL(SP.PRICE, 0), 'FM99999999999999999990.99999') AS NUMBER(30, 10))
               END AS QTY
             --[E20260309-000271]_ISNULL처리 추가 (END)
             , W.CREATED_BY, '' AS V_ATTRIBUTE1, '' AS V_ATTRIBUTE2, '' AS V_ATTRIBUTE3, '' AS V_ATTRIBUTE4
             , '' AS V_ATTRIBUTE5, '' AS V_ATTRIBUTE6, '' AS V_ATTRIBUTE7, '' AS V_ATTRIBUTE8
             , '' AS V_ATTRIBUTE9, '' AS V_ATTRIBUTE10, '' AS V_BOM_YN, '' AS V_VMI_YN
        FROM SCM_MGR.GT_PRDM1_T_MAIN W
        INNER JOIN SCM_MGR.DM_PLN_CFM_SELLING_PRICE SP
                ON SP.DIVISION_ID       = W.DIVISION_ID
               AND SP.PROJECT_CODE      = W.PROJECT_CODE
               AND SP.END_CUSTOMER      = W.END_CUSTOMER
               AND SP.SCM_SITE_ID       = W.SCM_SITE_ID
               AND SP.ITEM_ID           = W.ITEM_ID
               AND SP.DOM_EXP           = W.DOM_EXP
               AND SP.FCST_TYPE         = W.FCST_TYPE
               AND SP.INCOTERMS         = W.INCOTERMS
               AND SP.PLANT_SITE_ID     = W.PLANT_SITE_ID
               AND SP.CELL_PROD_SITE_ID = W.CELL_PROD_SITE_ID
               AND SP.YYYYMMDD = (SELECT BASIS_START_DATE FROM SCM_MGR.SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD = W.YYYYMMDD)
               AND SP.MEASURE IN ('LOC', 'KRW')
        WHERE W.MEASURE = 'MKT_FCST'
          AND NOT EXISTS (SELECT 1 FROM SCM_MGR.GT_PRDM1_T_MAIN W2
                          WHERE W2.DIVISION_ID       = W.DIVISION_ID
                            AND W2.PROJECT_CODE      = W.PROJECT_CODE
                            AND W2.END_CUSTOMER      = W.END_CUSTOMER
                            AND W2.SCM_SITE_ID       = W.SCM_SITE_ID
                            AND W2.ITEM_ID           = W.ITEM_ID
                            AND W2.DOM_EXP           = W.DOM_EXP
                            AND W2.FCST_TYPE         = W.FCST_TYPE
                            AND W2.INCOTERMS         = W.INCOTERMS
                            AND W2.PLANT_SITE_ID     = W.PLANT_SITE_ID
                            AND W2.CELL_PROD_SITE_ID = W.CELL_PROD_SITE_ID
                            AND W2.YYYYMMDD = (SELECT BASIS_START_DATE FROM SCM_MGR.SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD = W.YYYYMMDD)
                            AND W2.MEASURE IN ('LOC', 'KRW'))
        UNION ALL
        SELECT SP.ACTION AS ACT, W.DIVISION_ID, W.PROJECT_CODE, W.END_CUSTOMER, W.SCM_SITE_ID, W.ITEM_ID
             , W.DOM_EXP, W.FCST_TYPE, W.INCOTERMS
             , CASE WHEN SP.MEASURE = 'KRW' THEN 'MKT_AMT_KRW'
                    WHEN SP.MEASURE = 'LOC' THEN 'MKT_AMT_LOC'
               END AS MEASURE
             , W.PLANT_SITE_ID, W.CELL_PROD_SITE_ID, W.YYYYMMDD, '' AS CURRENCY
             --[E20260309-000271]_ISNULL처리 추가 (START)
             , CASE WHEN SP.MEASURE = 'KRW' THEN CAST(TO_CHAR(NVL(W.QTY, 0) * NVL(SP.QTY_PRICE, 0), 'FM99999999999999999990.99999') AS NUMBER(30, 10))
                    WHEN SP.MEASURE = 'LOC' THEN CAST(TO_CHAR(NVL(W.QTY, 0) * NVL(SP.QTY_PRICE, 0), 'FM99999999999999999990.99999') AS NUMBER(30, 10))
               END AS QTY
             --[E20260309-000271]_ISNULL처리 추가 (END)
             , SP.CREATED_BY, '' AS V_ATTRIBUTE1, '' AS V_ATTRIBUTE2, '' AS V_ATTRIBUTE3, '' AS V_ATTRIBUTE4
             , '' AS V_ATTRIBUTE5, '' AS V_ATTRIBUTE6, '' AS V_ATTRIBUTE7, '' AS V_ATTRIBUTE8
             , '' AS V_ATTRIBUTE9, '' AS V_ATTRIBUTE10, '' AS V_BOM_YN, '' AS V_VMI_YN
        FROM SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN W
        INNER JOIN SCM_MGR.GT_PRDM1_T_MAIN SP
                ON SP.DIVISION_ID       = W.DIVISION_ID
               AND SP.PROJECT_CODE      = W.PROJECT_CODE
               AND SP.END_CUSTOMER      = W.END_CUSTOMER
               AND SP.SCM_SITE_ID       = W.SCM_SITE_ID
               AND SP.ITEM_ID           = W.ITEM_ID
               AND SP.DOM_EXP           = W.DOM_EXP
               AND SP.FCST_TYPE         = W.FCST_TYPE
               AND SP.INCOTERMS         = W.INCOTERMS
               AND SP.PLANT_SITE_ID     = W.PLANT_SITE_ID
               AND SP.CELL_PROD_SITE_ID = W.CELL_PROD_SITE_ID
               AND SP.YYYYMMDD = (SELECT BASIS_START_DATE FROM SCM_MGR.SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD = W.YYYYMMDD)
               AND SP.MEASURE IN ('LOC', 'KRW')
        WHERE W.MEASURE = 'MKT_FCST'
          AND NOT EXISTS (SELECT 1 FROM SCM_MGR.GT_PRDM1_T_MAIN W2
                          WHERE W2.DIVISION_ID       = W.DIVISION_ID
                            AND W2.PROJECT_CODE      = W.PROJECT_CODE
                            AND W2.END_CUSTOMER      = W.END_CUSTOMER
                            AND W2.SCM_SITE_ID       = W.SCM_SITE_ID
                            AND W2.ITEM_ID           = W.ITEM_ID
                            AND W2.DOM_EXP           = W.DOM_EXP
                            AND W2.FCST_TYPE         = W.FCST_TYPE
                            AND W2.INCOTERMS         = W.INCOTERMS
                            AND W2.PLANT_SITE_ID     = W.PLANT_SITE_ID
                            AND W2.CELL_PROD_SITE_ID = W.CELL_PROD_SITE_ID
                            AND W2.YYYYMMDD          = W.YYYYMMDD
                            AND W2.MEASURE           = W.MEASURE)
        --[E20251208-000309]_0인 경우를 처리하는 로직이 존재하지 않아서, 0인 경우에 MKT FCST AMT 생성하도록 추가 (START)
        UNION ALL
        SELECT T.ACTION AS ACT, T.DIVISION_ID, T.PROJECT_CODE, T.END_CUSTOMER, T.SCM_SITE_ID, T.ITEM_ID
             , T.DOM_EXP, T.FCST_TYPE, T.INCOTERMS, B.MEASURE, T.PLANT_SITE_ID, T.CELL_PROD_SITE_ID, T.YYYYMMDD, T.CURRENCY
             --[E20260309-000271]_ISNULL처리 추가 (START)
             , NVL(T.QTY_PRICE, 0) AS QTY_PRICE --[E20260309-000271]_ISNULL처리 추가
             --[E20260309-000271]_ISNULL처리 추가 (END)
             , T.CREATED_BY, '' AS V_ATTRIBUTE1, '' AS V_ATTRIBUTE2, '' AS V_ATTRIBUTE3, '' AS V_ATTRIBUTE4
             , '' AS V_ATTRIBUTE5, '' AS V_ATTRIBUTE6, '' AS V_ATTRIBUTE7, '' AS V_ATTRIBUTE8
             , '' AS V_ATTRIBUTE9, '' AS V_ATTRIBUTE10, '' AS V_BOM_YN, '' AS V_VMI_YN
        FROM (SELECT * FROM SCM_MGR.GT_PRDM1_T_MAIN WHERE QTY_PRICE = 0 AND MEASURE = 'MKT_FCST') T,
        (SELECT 'MKT_AMT_KRW' MEASURE FROM DUAL
         UNION
         SELECT 'MKT_AMT_LOC' MEASURE FROM DUAL
        ) B
        --[E20251208-000309]_0인 경우를 처리하는 로직이 존재하지 않아서, 0인 경우에 MKT FCST AMT 생성하도록 추가 (END)
    ) AMT
    GROUP BY AMT.ACT, AMT.DIVISION_ID, AMT.PROJECT_CODE, AMT.END_CUSTOMER, AMT.SCM_SITE_ID, AMT.ITEM_ID
           , AMT.DOM_EXP, AMT.FCST_TYPE, AMT.INCOTERMS, AMT.MEASURE, AMT.PLANT_SITE_ID, AMT.CELL_PROD_SITE_ID, AMT.YYYYMMDD;

    n_update_cnt := SQL%ROWCOUNT; -- [E20250915-000105]_ROW_COUNT 확인
    ELSE
        n_update_cnt := 0;
    END IF;  --[DIV81] MKT_AMT 파생 게이트

    NULL;  --[E20260929-DMF0082SAVETXN] 암묵 COMMIT 차단(영구 DML 이후): DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_PRDM1_T_MAIN');

    --==========================================================================================================================
    -- #T_MAIN 테이블에 메져를 추가한다. (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A023--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- 환율정보로 계산 (START)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 4. MKT_AMT_KRW, MKT_AMT_LOC, LOC, KRW #T_MAIN IMPORT';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- 환율정보로 계산 (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- DM_PLN_CFM_SELLING_PRICE 데이터 작업 시작 (START)
    --==========================================================================================================================
    --[E20260820-SENTINELDDL] 구 [PK-NN] N2 정규화 UPDATE 삭제 — GT_PRDM1_T_MAIN 키 13컬럼이
    --  DEFAULT ON NULL '-' NOT NULL 로 승격되어(2026-08-20 DDL) NULL 이 스키마에서 원천 차단됨.
    V_GETDATE := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        'MERGE INTO DM_PLN_CFM_SELLING_PRICE START', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    IF v_is_81 = 'N' THEN  --[DIV81] 판가 DML 분기: 40=DM_PLN_CFM_SELLING_PRICE / 81=SCM_MST_FUTURE_PRICE(하단 ELSE)
    -- Phase 1: DELETE existing rows where new QTY_PRICE = 0
    DELETE FROM SCM_MGR.DM_PLN_CFM_SELLING_PRICE A
    WHERE EXISTS (
        SELECT 1 FROM (
            SELECT M.DIVISION_ID, M.PROJECT_CODE, M.END_CUSTOMER, M.SCM_SITE_ID, M.PLANT_SITE_ID
                 , M.CELL_PROD_SITE_ID, M.ITEM_ID, M.YYYYMMDD, M.MEASURE, M.DOM_EXP, M.FCST_TYPE, M.INCOTERMS, M.QTY_PRICE
                 , ROW_NUMBER() OVER (PARTITION BY M.DIVISION_ID, M.PROJECT_CODE, M.END_CUSTOMER
                                                  , M.SCM_SITE_ID, M.PLANT_SITE_ID, M.CELL_PROD_SITE_ID
                                                  , M.ITEM_ID, M.YYYYMMDD, M.MEASURE, M.DOM_EXP
                                                  , M.FCST_TYPE, M.INCOTERMS ORDER BY ROWNUM) AS RN
            FROM SCM_MGR.GT_PRDM1_T_MAIN M WHERE M.MEASURE IN ('KRW', 'USD', 'LOC')
        ) B
        WHERE RN = 1
          --[E20260930-DMF0082FXZERO] 원문: AND B.QTY_PRICE = 0
          AND B.QTY_PRICE = 0
            AND NOT ( B.MEASURE IN ('KRW', 'USD') AND EXISTS ( SELECT 1 FROM SCM_MGR.GT_PRDM1_T_MAIN L WHERE L.MEASURE = 'LOC' AND NVL(L.QTY_PRICE, 0) <> 0 AND L.DIVISION_ID = B.DIVISION_ID AND L.PROJECT_CODE = B.PROJECT_CODE AND L.END_CUSTOMER = B.END_CUSTOMER AND L.SCM_SITE_ID = B.SCM_SITE_ID AND L.PLANT_SITE_ID = B.PLANT_SITE_ID AND L.CELL_PROD_SITE_ID = B.CELL_PROD_SITE_ID AND L.ITEM_ID = B.ITEM_ID AND L.YYYYMMDD = B.YYYYMMDD AND L.DOM_EXP = B.DOM_EXP AND L.FCST_TYPE = B.FCST_TYPE AND L.INCOTERMS = B.INCOTERMS ) )   -- LOC 가 살아있는 세트의 KRW/USD 0(환율 없음) 은 삭제 아님
          AND B.DIVISION_ID = A.DIVISION_ID AND B.PROJECT_CODE = A.PROJECT_CODE AND B.END_CUSTOMER = A.END_CUSTOMER
          AND B.SCM_SITE_ID = A.SCM_SITE_ID AND B.PLANT_SITE_ID = A.PLANT_SITE_ID AND B.CELL_PROD_SITE_ID = A.CELL_PROD_SITE_ID
          AND B.ITEM_ID = A.ITEM_ID AND B.YYYYMMDD = A.YYYYMMDD AND B.MEASURE = A.MEASURE
          AND B.DOM_EXP = A.DOM_EXP AND B.FCST_TYPE = A.FCST_TYPE AND B.INCOTERMS = A.INCOTERMS
    );

    -- Phase 2: MERGE non-zero rows (UPDATE matched / INSERT unmatched)
    MERGE INTO SCM_MGR.DM_PLN_CFM_SELLING_PRICE A
    USING (SELECT * FROM (
               SELECT M.*
                    , ROW_NUMBER() OVER (PARTITION BY M.DIVISION_ID, M.PROJECT_CODE, M.END_CUSTOMER
                                                     , M.SCM_SITE_ID, M.PLANT_SITE_ID, M.CELL_PROD_SITE_ID
                                                     , M.ITEM_ID, M.YYYYMMDD, M.MEASURE, M.DOM_EXP
                                                     , M.FCST_TYPE, M.INCOTERMS ORDER BY ROWNUM) AS RN
               FROM SCM_MGR.GT_PRDM1_T_MAIN M
               --[E20260930-DMF0082FXZERO] 원문: WHERE M.MEASURE IN ('KRW', 'USD', 'LOC') AND M.QTY_PRICE <> 0)
               WHERE M.MEASURE IN ('KRW', 'USD', 'LOC')
                 AND ( M.QTY_PRICE <> 0 OR ( M.MEASURE IN ('KRW', 'USD') AND EXISTS ( SELECT 1 FROM SCM_MGR.GT_PRDM1_T_MAIN L WHERE L.MEASURE = 'LOC' AND NVL(L.QTY_PRICE, 0) <> 0 AND L.DIVISION_ID = M.DIVISION_ID AND L.PROJECT_CODE = M.PROJECT_CODE AND L.END_CUSTOMER = M.END_CUSTOMER AND L.SCM_SITE_ID = M.SCM_SITE_ID AND L.PLANT_SITE_ID = M.PLANT_SITE_ID AND L.CELL_PROD_SITE_ID = M.CELL_PROD_SITE_ID AND L.ITEM_ID = M.ITEM_ID AND L.YYYYMMDD = M.YYYYMMDD AND L.DOM_EXP = M.DOM_EXP AND L.FCST_TYPE = M.FCST_TYPE AND L.INCOTERMS = M.INCOTERMS ) ) ))   -- 환율 없는 KRW/USD 는 0 으로 저장
           WHERE RN = 1) B
    ON (A.DIVISION_ID       = B.DIVISION_ID
    AND A.PROJECT_CODE      = B.PROJECT_CODE
    AND A.END_CUSTOMER      = B.END_CUSTOMER
    AND A.SCM_SITE_ID       = B.SCM_SITE_ID
    AND A.PLANT_SITE_ID     = B.PLANT_SITE_ID
    AND A.CELL_PROD_SITE_ID = B.CELL_PROD_SITE_ID
    AND A.ITEM_ID           = B.ITEM_ID
    AND A.YYYYMMDD          = B.YYYYMMDD
    AND A.MEASURE           = B.MEASURE
    AND A.DOM_EXP           = B.DOM_EXP
    AND A.FCST_TYPE         = B.FCST_TYPE
    AND A.INCOTERMS         = B.INCOTERMS)
    WHEN MATCHED THEN
    UPDATE
    SET A.CURRENCY         = B.CURRENCY
      , A.PRICE            = B.QTY_PRICE
      , A.LAST_UPDATED_BY  = B.CREATED_BY
      , A.LAST_UPDATE_DATE = V_GETDATE
    WHEN NOT MATCHED THEN
    INSERT
    ( DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID
    , CELL_PROD_SITE_ID, YYYYMMDD, CURRENCY, PRICE, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE )
    VALUES
    ( B.DIVISION_ID, B.PROJECT_CODE, B.END_CUSTOMER, B.SCM_SITE_ID, B.ITEM_ID, B.DOM_EXP, B.FCST_TYPE, B.INCOTERMS, B.MEASURE, B.PLANT_SITE_ID
    , B.CELL_PROD_SITE_ID, B.YYYYMMDD, B.CURRENCY, B.QTY_PRICE, B.CREATED_BY, V_GETDATE, B.CREATED_BY, V_GETDATE);
    ELSE
        --[DIV81] Phase 1-81: DELETE SCM_MST_FUTURE_PRICE (QTY_PRICE=0) — 키 10종 (END_CUSTOMER/CELL_PROD 제외)
        DELETE FROM SCM_MGR.SCM_MST_FUTURE_PRICE A
        WHERE EXISTS (
            SELECT 1 FROM (
                SELECT M.DIVISION_ID, M.PROJECT_CODE, M.SCM_SITE_ID, M.PLANT_SITE_ID
                     , M.ITEM_ID, M.YYYYMMDD, M.MEASURE, M.DOM_EXP, M.FCST_TYPE, M.INCOTERMS, M.QTY_PRICE
                     , ROW_NUMBER() OVER (PARTITION BY M.DIVISION_ID, M.PROJECT_CODE
                                                      , M.SCM_SITE_ID, M.PLANT_SITE_ID
                                                      , M.ITEM_ID, M.YYYYMMDD, M.MEASURE, M.DOM_EXP
                                                      , M.FCST_TYPE, M.INCOTERMS ORDER BY ROWNUM) AS RN
                FROM SCM_MGR.GT_PRDM1_T_MAIN M WHERE M.MEASURE IN ('KRW', 'USD', 'LOC')
            ) B
            WHERE RN = 1
              --[E20260930-DMF0082FXZERO] 원문: AND B.QTY_PRICE = 0
              AND B.QTY_PRICE = 0
                AND NOT ( B.MEASURE IN ('KRW', 'USD') AND EXISTS ( SELECT 1 FROM SCM_MGR.GT_PRDM1_T_MAIN L WHERE L.MEASURE = 'LOC' AND NVL(L.QTY_PRICE, 0) <> 0 AND L.DIVISION_ID = B.DIVISION_ID AND L.PROJECT_CODE = B.PROJECT_CODE AND L.SCM_SITE_ID = B.SCM_SITE_ID AND L.PLANT_SITE_ID = B.PLANT_SITE_ID AND L.ITEM_ID = B.ITEM_ID AND L.YYYYMMDD = B.YYYYMMDD AND L.DOM_EXP = B.DOM_EXP AND L.FCST_TYPE = B.FCST_TYPE AND L.INCOTERMS = B.INCOTERMS ) )   -- LOC 가 살아있는 세트의 KRW/USD 0(환율 없음) 은 삭제 아님
              AND B.DIVISION_ID = A.DIVISION_ID AND B.PROJECT_CODE = A.PROJECT_CODE
              AND B.SCM_SITE_ID = A.SCM_SITE_ID AND B.PLANT_SITE_ID = A.PLANT_SITE_ID
              AND B.ITEM_ID = A.ITEM_ID AND B.YYYYMMDD = A.YYYYMMDD AND B.MEASURE = A.MEASURE
              AND B.DOM_EXP = A.DOM_EXP AND B.FCST_TYPE = A.FCST_TYPE AND B.INCOTERMS = A.INCOTERMS
        );

        --[DIV81] Phase 2-81: MERGE SCM_MST_FUTURE_PRICE — INSERT 명시 16컬럼 (정본 DMF0020 L840), PRICE=CAST NUMBER(20,10)
        MERGE INTO SCM_MGR.SCM_MST_FUTURE_PRICE A
        USING (SELECT * FROM (
                   SELECT M.*
                        , ROW_NUMBER() OVER (PARTITION BY M.DIVISION_ID, M.PROJECT_CODE
                                                         , M.SCM_SITE_ID, M.PLANT_SITE_ID
                                                         , M.ITEM_ID, M.YYYYMMDD, M.MEASURE, M.DOM_EXP
                                                         , M.FCST_TYPE, M.INCOTERMS ORDER BY ROWNUM) AS RN
                   FROM SCM_MGR.GT_PRDM1_T_MAIN M
                   --[E20260930-DMF0082FXZERO] 원문: WHERE M.MEASURE IN ('KRW', 'USD', 'LOC') AND M.QTY_PRICE <> 0)
                   WHERE M.MEASURE IN ('KRW', 'USD', 'LOC')
                     AND ( M.QTY_PRICE <> 0 OR ( M.MEASURE IN ('KRW', 'USD') AND EXISTS ( SELECT 1 FROM SCM_MGR.GT_PRDM1_T_MAIN L WHERE L.MEASURE = 'LOC' AND NVL(L.QTY_PRICE, 0) <> 0 AND L.DIVISION_ID = M.DIVISION_ID AND L.PROJECT_CODE = M.PROJECT_CODE AND L.SCM_SITE_ID = M.SCM_SITE_ID AND L.PLANT_SITE_ID = M.PLANT_SITE_ID AND L.ITEM_ID = M.ITEM_ID AND L.YYYYMMDD = M.YYYYMMDD AND L.DOM_EXP = M.DOM_EXP AND L.FCST_TYPE = M.FCST_TYPE AND L.INCOTERMS = M.INCOTERMS ) ) ))   -- 환율 없는 KRW/USD 는 0 으로 저장
               WHERE RN = 1) B
        ON (A.DIVISION_ID       = B.DIVISION_ID
        AND A.PROJECT_CODE      = B.PROJECT_CODE
        AND A.SCM_SITE_ID       = B.SCM_SITE_ID
        AND A.PLANT_SITE_ID     = B.PLANT_SITE_ID
        AND A.ITEM_ID           = B.ITEM_ID
        AND A.YYYYMMDD          = B.YYYYMMDD
        AND A.MEASURE           = B.MEASURE
        AND A.DOM_EXP           = B.DOM_EXP
        AND A.FCST_TYPE         = B.FCST_TYPE
        AND A.INCOTERMS         = B.INCOTERMS)
        WHEN MATCHED THEN
        UPDATE
        SET A.CURRENCY         = B.CURRENCY
          , A.PRICE            = CAST(B.QTY_PRICE AS NUMBER(20,10))
          , A.LAST_UPDATED_BY  = B.CREATED_BY
          , A.LAST_UPDATE_DATE = V_GETDATE
        WHEN NOT MATCHED THEN
        INSERT
        ( DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, YYYYMMDD, CURRENCY, MEASURE
        , DOM_EXP, FCST_TYPE, INCOTERMS, PRICE, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE )
        VALUES
        ( B.DIVISION_ID, B.PROJECT_CODE, B.SCM_SITE_ID, B.PLANT_SITE_ID, B.ITEM_ID, B.YYYYMMDD, B.CURRENCY, B.MEASURE
        , B.DOM_EXP, B.FCST_TYPE, B.INCOTERMS, CAST(B.QTY_PRICE AS NUMBER(20,10)), B.CREATED_BY, V_GETDATE, B.CREATED_BY, V_GETDATE);
    END IF;  --[DIV81] 판가 DML 분기

    n_update_cnt := SQL%ROWCOUNT; -- [E20250915-000105]_ROW_COUNT 확인

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        'MERGE INTO DM_PLN_CFM_SELLING_PRICE END', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- DM_PLN_CFM_SELLING_PRICE 데이터 작업 시작 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A024--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- DM_PLN_CFM_SELLING_PRICE 테이블 IMPORT (START)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 5. DM_PLN_CFM_SELLING_PRICE IMPORT';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- DM_PLN_CFM_SELLING_PRICE 테이블 IMPORT (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN 데이터 작업 시작 (START)
    /* DM_PLN_CFM_MKT_DEMAND_PLAN 테이블 기준 MEASURE */
    -- 수정 및 INSERT가 가능한 'MKT_FCST','VMI_In_Req'만 해당 된다.
    -- SCM_FCST 는 수정만 된다. ( INSERT 불가능 , UI에서 막음. )
    --==========================================================================================================================
    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        'MERGE INTO DM_PLN_CFM_MKT_DEMAND_PLAN START', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    -- 행 Delete 가능 - 편집 가능, 삭제 불가 행의 경우 값 일괄 업데이트 - D로 들어올 경우도 존재 한다.
    -- Phase 1: DELETE rows where new QTY = 0 (MKT_AMT + 수요 3종 = MERGE 소스와 동일 집합)
    IF v_is_81 = 'N' THEN  --[DIV81] MKT_AMT DELETE 는 40 전용
    DELETE FROM SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN A
    /* [GAP442 2026-10-15] 0 저장 시 원장 삭제 = 금액 2종(MKT_AMT_KRW/LOC)만 (AS-IS MERGE WHEN MATCHED AND QTY_PRICE=0 AND MEASURE IN(MKT_AMT_*) DELETE).
       구: 수요 3종(MKT_FCST/VMI_In_Req/SCM_FCST)까지 삭제 → 누가 언제 0 으로 바꿨는지 남지 않음. 수요 3종의 0 은 아래 MERGE 가 QTY 0 으로 수정. */
    WHERE A.MEASURE IN ('MKT_AMT_KRW', 'MKT_AMT_LOC')
      AND EXISTS (
        SELECT 1 FROM (
            SELECT M.DIVISION_ID, M.PROJECT_CODE, M.END_CUSTOMER, M.SCM_SITE_ID
                 , M.ITEM_ID, M.DOM_EXP, M.FCST_TYPE, M.INCOTERMS, M.MEASURE
                 , M.PLANT_SITE_ID, M.CELL_PROD_SITE_ID, M.YYYYMMDD, M.QTY_PRICE
                 , ROW_NUMBER() OVER (PARTITION BY M.DIVISION_ID, M.PROJECT_CODE, M.END_CUSTOMER
                                                  , M.SCM_SITE_ID, M.ITEM_ID, M.DOM_EXP
                                                  , M.FCST_TYPE, M.INCOTERMS, M.MEASURE
                                                  , M.PLANT_SITE_ID, M.CELL_PROD_SITE_ID, M.YYYYMMDD ORDER BY ROWNUM) AS RN
            FROM SCM_MGR.GT_PRDM1_T_MAIN M WHERE M.MEASURE IN ('MKT_AMT_KRW', 'MKT_AMT_LOC')  --[GAP442 2026-10-15]
        ) B
        WHERE RN = 1
          AND B.QTY_PRICE = 0
          AND B.DIVISION_ID = A.DIVISION_ID AND B.PROJECT_CODE = A.PROJECT_CODE AND B.END_CUSTOMER = A.END_CUSTOMER
          AND B.SCM_SITE_ID = A.SCM_SITE_ID AND B.ITEM_ID = A.ITEM_ID AND B.DOM_EXP = A.DOM_EXP
          AND B.FCST_TYPE = A.FCST_TYPE AND B.INCOTERMS = A.INCOTERMS AND B.MEASURE = A.MEASURE
          AND B.PLANT_SITE_ID = A.PLANT_SITE_ID AND B.CELL_PROD_SITE_ID = A.CELL_PROD_SITE_ID AND B.YYYYMMDD = A.YYYYMMDD
    );
    END IF;  --[DIV81] MKT_AMT DELETE 게이트

    --[DIV81] 81-VMI 자동복제 — VMI_YN='Y' 사이트의 MKT_FCST 를 VMI_In_Req 로 동반 저장 (정본 DMF0003 L1588~1614 이식)
    IF v_is_81 = 'Y' THEN
        INSERT INTO SCM_MGR.GT_PRDM1_T_MAIN
        ( ACTION, DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE
        , PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, CURRENCY, QTY_PRICE, CREATED_BY
        , V_ATTRIBUTE1, V_ATTRIBUTE2, V_ATTRIBUTE3, V_ATTRIBUTE4
        , V_ATTRIBUTE5, V_ATTRIBUTE6, V_ATTRIBUTE7, V_ATTRIBUTE8, V_ATTRIBUTE9, V_ATTRIBUTE10, V_BOM_YN, V_VMI_YN )
        SELECT A.ACTION, A.DIVISION_ID, A.PROJECT_CODE, A.END_CUSTOMER, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS
             , 'VMI_In_Req' AS MEASURE
             , A.PLANT_SITE_ID, A.CELL_PROD_SITE_ID, A.YYYYMMDD, A.CURRENCY, A.QTY_PRICE, A.CREATED_BY
             , A.V_ATTRIBUTE1, A.V_ATTRIBUTE2, A.V_ATTRIBUTE3, A.V_ATTRIBUTE4
             , A.V_ATTRIBUTE5, A.V_ATTRIBUTE6, A.V_ATTRIBUTE7, A.V_ATTRIBUTE8, A.V_ATTRIBUTE9, A.V_ATTRIBUTE10, A.V_BOM_YN, A.V_VMI_YN
        FROM SCM_MGR.GT_PRDM1_T_MAIN A
        JOIN SCM_MGR.SCM_MST_SITE B
          ON A.SCM_SITE_ID = B.SCM_SITE_ID
         AND A.DIVISION_ID = B.DIVISION_ID
         AND B.VMI_YN      = 'Y'
        WHERE A.MEASURE = 'MKT_FCST'
          AND NOT EXISTS (
                SELECT 1 FROM SCM_MGR.GT_PRDM1_T_MAIN W
                WHERE W.DIVISION_ID   = A.DIVISION_ID
                  AND W.PROJECT_CODE  = A.PROJECT_CODE
                  AND W.SCM_SITE_ID   = A.SCM_SITE_ID
                  AND W.ITEM_ID       = A.ITEM_ID
                  AND W.DOM_EXP       = A.DOM_EXP
                  AND W.FCST_TYPE     = A.FCST_TYPE
                  AND W.INCOTERMS     = A.INCOTERMS
                  AND W.PLANT_SITE_ID = A.PLANT_SITE_ID
                  AND W.YYYYMMDD      = A.YYYYMMDD
                  AND W.MEASURE       = 'VMI_In_Req'
          );
    END IF;

    -- Phase 2: MERGE non-zero rows (UPDATE matched / INSERT unmatched for MKT_FCST,VMI_In_Req only)
    -- SCM_FCST 는 수정만 된다. ( INSERT 불가능 )
    IF v_is_81 = 'N' THEN  --[DIV81] 수요 DML 분기: 40=DM_PLN_CFM_MKT_DEMAND_PLAN / 81=DM_PLN_MKT_FCST(하단 ELSE)
    MERGE INTO SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN A
    USING (SELECT * FROM (
               SELECT M.*
                    , ROW_NUMBER() OVER (PARTITION BY M.DIVISION_ID, M.PROJECT_CODE, M.END_CUSTOMER
                                                     , M.SCM_SITE_ID, M.ITEM_ID, M.DOM_EXP
                                                     , M.FCST_TYPE, M.INCOTERMS, M.MEASURE
                                                     , M.PLANT_SITE_ID, M.CELL_PROD_SITE_ID, M.YYYYMMDD ORDER BY ROWNUM) AS RN
               FROM SCM_MGR.GT_PRDM1_T_MAIN M
               WHERE M.MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'MKT_AMT_KRW', 'MKT_AMT_LOC', 'SCM_FCST') -- SCM_FCST - MEASURE 추가
                 AND (M.QTY_PRICE <> 0 OR M.MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'SCM_FCST')))  --[GAP442 2026-10-15] AS-IS: 수요 3종 0 = 기존 행 QTY 0 수정
           WHERE RN = 1) B
    ON (A.DIVISION_ID       = B.DIVISION_ID
    AND A.PROJECT_CODE      = B.PROJECT_CODE
    AND A.END_CUSTOMER      = B.END_CUSTOMER
    AND A.SCM_SITE_ID       = B.SCM_SITE_ID
    AND A.ITEM_ID           = B.ITEM_ID
    AND A.DOM_EXP           = B.DOM_EXP
    AND A.FCST_TYPE         = B.FCST_TYPE
    AND A.INCOTERMS         = B.INCOTERMS
    AND A.MEASURE           = B.MEASURE
    AND A.PLANT_SITE_ID     = B.PLANT_SITE_ID
    AND A.CELL_PROD_SITE_ID = B.CELL_PROD_SITE_ID
    AND A.YYYYMMDD          = B.YYYYMMDD)
    WHEN MATCHED THEN
    UPDATE
    SET A.QTY              = B.QTY_PRICE
      , A.LAST_UPDATED_BY  = B.CREATED_BY
      , A.LAST_UPDATE_DATE = V_GETDATE
    WHEN NOT MATCHED THEN
    INSERT
    ( DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID
    , CELL_PROD_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE )
    VALUES
    ( B.DIVISION_ID, B.PROJECT_CODE, B.END_CUSTOMER, B.SCM_SITE_ID, B.ITEM_ID, B.DOM_EXP, B.FCST_TYPE, B.INCOTERMS, B.MEASURE, B.PLANT_SITE_ID
    , B.CELL_PROD_SITE_ID, B.YYYYMMDD, B.QTY_PRICE, B.CREATED_BY, V_GETDATE, B.CREATED_BY, V_GETDATE)
    WHERE B.QTY_PRICE <> 0;  --[GAP442 2026-10-15] AS-IS: WHEN NOT MATCHED AND QTY_PRICE <> 0 (0 은 신규 행 만들지 않음)
    ELSE
        --[DIV81] 수요 DML 81: MERGE DM_PLN_MKT_FCST — ON 키 10종. MERGE 채택 사유: DMF0003 정본은 DELETE+INSERT 이나
        --  기존 ATTRIBUTE(CONFIRM 계열) 보존을 위해 UPDATE 는 QTY/감사컬럼만 갱신. DMF0003 과 동일하게 QTY=0 행도 물리 저장.
        --[E20260822-DIV81DEL] 81 수요 행 삭제 — TO-BE 는 81 편집 권한이 있어 실삭제가 필요하다(사용자 지시 2026-08-22).
        --  40 처럼 'QTY=0 → 삭제' 를 쓸 수 없다: 81 은 QTY=0 행을 물리 저장하는 설계(바로 위 주석)라
        --  값을 0 으로 고친 것까지 지워져 DMF0003 정본과 어긋난다.
        --  그래서 FE 행 삭제 플래그를 기준으로 한다 — GT_PRDM1_T_MAIN.ACTION = p_active_flag (L11592).
        --  키 10종 = 아래 MERGE ON 절과 동일 (DM_PLN_MKT_FCST 에는 END_CUSTOMER·CELL_PROD_SITE_ID 없음).
        DELETE FROM SCM_MGR.DM_PLN_MKT_FCST A
        WHERE A.MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'AS_In_Req', 'SCM_FCST')   --[E20260826-ASINSREQ] W/S AS_In_Req 입력 개방 (AS-IS 저장은 메저 무필터 — 파리티)  --[E20260902-81SCMFCST]
          AND EXISTS (
              SELECT 1
              FROM SCM_MGR.GT_PRDM1_T_MAIN B
              WHERE B.ACTION = 'D'
                AND B.MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'AS_In_Req', 'SCM_FCST')   --[E20260826-ASINSREQ]  --[E20260902-81SCMFCST]
                AND B.DIVISION_ID   = A.DIVISION_ID
                AND B.PROJECT_CODE  = A.PROJECT_CODE
                AND B.SCM_SITE_ID   = A.SCM_SITE_ID
                AND B.ITEM_ID       = A.ITEM_ID
                AND B.DOM_EXP       = A.DOM_EXP
                AND B.FCST_TYPE     = A.FCST_TYPE
                AND B.INCOTERMS     = A.INCOTERMS
                AND B.MEASURE       = A.MEASURE
                AND B.PLANT_SITE_ID = A.PLANT_SITE_ID
                AND B.YYYYMMDD      = A.YYYYMMDD
          );

        MERGE INTO SCM_MGR.DM_PLN_MKT_FCST A
        USING (SELECT * FROM (
                   SELECT M.*
                        , ROW_NUMBER() OVER (PARTITION BY M.DIVISION_ID, M.PROJECT_CODE
                                                         , M.SCM_SITE_ID, M.ITEM_ID, M.DOM_EXP
                                                         , M.FCST_TYPE, M.INCOTERMS, M.MEASURE
                                                         , M.PLANT_SITE_ID, M.YYYYMMDD ORDER BY ROWNUM) AS RN
                   FROM SCM_MGR.GT_PRDM1_T_MAIN M
                   WHERE M.MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'AS_In_Req', 'SCM_FCST')   --[E20260826-ASINSREQ]  --[E20260902-81SCMFCST]
                     AND NVL(M.ACTION, 'X') <> 'D')   --[E20260822-DIV81DEL] 삭제행은 MERGE 대상에서 제외 (안 하면 지운 행이 QTY=0 으로 되살아난다)
               WHERE RN = 1) B
        ON (A.DIVISION_ID       = B.DIVISION_ID
        AND A.PROJECT_CODE      = B.PROJECT_CODE
        AND A.SCM_SITE_ID       = B.SCM_SITE_ID
        AND A.ITEM_ID           = B.ITEM_ID
        AND A.DOM_EXP           = B.DOM_EXP
        AND A.FCST_TYPE         = B.FCST_TYPE
        AND A.INCOTERMS         = B.INCOTERMS
        AND A.MEASURE           = B.MEASURE
        AND A.PLANT_SITE_ID     = B.PLANT_SITE_ID
        AND A.YYYYMMDD          = B.YYYYMMDD)
        WHEN MATCHED THEN
        UPDATE
        SET A.QTY              = NVL(B.QTY_PRICE, 0)
          , A.LAST_UPDATED_BY  = B.CREATED_BY
          , A.LAST_UPDATE_DATE = V_GETDATE
          , A.ATTRIBUTE10      = B.V_ATTRIBUTE10  --[E20260820-AFSNULL] NVL 보존 처리 폐지 — 전달값 그대로(빈값=NULL, 사용자 지시)
        WHEN NOT MATCHED THEN
        INSERT
        ( DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD
        , QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
        , ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5
        , ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10 )
        VALUES
        ( B.DIVISION_ID, B.PROJECT_CODE, B.SCM_SITE_ID, B.ITEM_ID, B.DOM_EXP, B.FCST_TYPE, B.INCOTERMS, B.MEASURE, B.PLANT_SITE_ID, B.YYYYMMDD
        , NVL(B.QTY_PRICE, 0), B.CREATED_BY, V_GETDATE, B.CREATED_BY, V_GETDATE
        , NULL, NULL, NULL, NULL, NULL
        , NULL, NULL, NULL, NULL, B.V_ATTRIBUTE10 );  --[E20260820-AFSNULL] 빈값=NULL 그대로
    END IF;  --[DIV81] 수요 DML 분기

    n_update_cnt := SQL%ROWCOUNT; -- [E20250915-000105]_ROW_COUNT 확인

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        'MERGE INTO DM_PLN_CFM_MKT_DEMAND_PLAN END', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN 데이터 작업 시작 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A025--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN 테이블 IMPORT (START)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 6. DM_PLN_CFM_MKT_DEMAND_PLAN IMPORT';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN 테이블 IMPORT (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A025_EE--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    --[E20251209-000712]_전극의 경우 SCP RTF를 받아오지 않도록 처리했기때문에, MKT FCST 수정시 -> MKT FCST 메져로 RTF 생성 / SCM FCST 수정시 -> SCM FCST 메져로 RTF 생성하도록 수정 (START)
    --==========================================================================================================================
    -- 전극인 경우에는 RTF를 생성해준다 (SCP RTF를 반영하지 않기때문에) (START)
    --==========================================================================================================================
    n_EE_chk := 0;
    IF v_is_81 = 'N' THEN  --[DIV81] 전극 RTF 생성은 40 전용 (40 테이블 DML)
    SELECT COUNT(*) INTO n_EE_chk
    FROM SCM_MGR.GT_PRDM1_T_MAIN RSLT
       , SCM_MGR.DM_MST_ITEM_SINGLE_V ITEM
    WHERE RSLT.DIVISION_ID = ITEM.DIVISION_ID
      AND RSLT.ITEM_ID     = ITEM.ITEM_ID
      AND ITEM.ACTIVE_FLAG = 'Y'
      --↓전극인 경우에 RTF를 MKT_FCST와 동일하게 생성
      AND RSLT.ITEM_ID IN (
            SELECT K.ITEM_ID FROM SCM_MGR.SCM_MST_ITEM_SN K
            WHERE K.DIVISION_ID = RSLT.DIVISION_ID AND K.SCP_OPERATION_GROUP = 'E' AND K.ACTIVE_FLAG = 'Y'
      );

    IF n_EE_chk > 0 THEN
        DELETE FROM SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN A
        WHERE A.MEASURE  = 'RTF_SYS_RP'
          AND A.YYYYMMDD >= v_plan_start_yyyymmdd -- 당주 월요일이후
          AND EXISTS (
                SELECT RSLT.DIVISION_ID
                FROM SCM_MGR.GT_PRDM1_T_MAIN RSLT
                   , SCM_MGR.DM_MST_ITEM_SINGLE_V ITEM
                WHERE RSLT.DIVISION_ID         = ITEM.DIVISION_ID
                  AND RSLT.ITEM_ID             = ITEM.ITEM_ID
                  AND A.DIVISION_ID            = RSLT.DIVISION_ID
                  AND A.PROJECT_CODE           = RSLT.PROJECT_CODE
                  AND A.END_CUSTOMER           = RSLT.END_CUSTOMER
                  AND A.SCM_SITE_ID            = RSLT.SCM_SITE_ID
                  AND A.ITEM_ID                = RSLT.ITEM_ID
                  AND A.DOM_EXP                = RSLT.DOM_EXP
                  AND A.FCST_TYPE              = RSLT.FCST_TYPE
                  AND A.INCOTERMS              = RSLT.INCOTERMS
                  AND A.PLANT_SITE_ID          = RSLT.PLANT_SITE_ID
                  AND A.CELL_PROD_SITE_ID      = RSLT.CELL_PROD_SITE_ID
                  AND ITEM.ACTIVE_FLAG         = 'Y'
                  --↓전극인 경우에 RTF를 MKT_FCST와 동일하게 생성
                  AND RSLT.ITEM_ID IN (
                        SELECT K.ITEM_ID FROM SCM_MGR.SCM_MST_ITEM_SN K
                        WHERE K.DIVISION_ID = RSLT.DIVISION_ID AND K.SCP_OPERATION_GROUP = 'E' AND K.ACTIVE_FLAG = 'Y'
                  )  --20180720 ACTIVE_FLAG 조건추가
          );

        INSERT INTO SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN
        ( DIVISION_ID, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE
        , PLANT_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
        , ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6
        , ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10, CELL_PROD_SITE_ID )
        SELECT A.DIVISION_ID, A.PROJECT_CODE, A.END_CUSTOMER, A.SCM_SITE_ID, A.ITEM_ID, A.DOM_EXP, A.FCST_TYPE, A.INCOTERMS
             , 'RTF_SYS_RP' AS MEASURE
             , A.PLANT_SITE_ID, A.YYYYMMDD, A.QTY, 'DMF0082_SYSTEM' AS CREATED_BY, SYSDATE AS CREATION_DATE
             , 'DMF0082_SYSTEM' AS LAST_UPDATED_BY, SYSDATE AS LAST_UPDATE_DATE
             , A.ATTRIBUTE1, A.ATTRIBUTE2, A.ATTRIBUTE3, A.ATTRIBUTE4, A.ATTRIBUTE5, A.ATTRIBUTE6
             , A.ATTRIBUTE7, A.ATTRIBUTE8, A.ATTRIBUTE9, A.ATTRIBUTE10, A.CELL_PROD_SITE_ID
        FROM SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN A
        WHERE A.MEASURE = (SELECT MEASURE FROM SCM_MGR.GT_PRDM1_T_MAIN WHERE MEASURE IN ('SCM_FCST', 'MKT_FCST') GROUP BY MEASURE FETCH FIRST 1 ROWS ONLY)
          AND A.YYYYMMDD >= v_plan_start_yyyymmdd -- 당주 월요일이후
          AND EXISTS (
                SELECT RSLT.DIVISION_ID
                FROM SCM_MGR.GT_PRDM1_T_MAIN RSLT
                   , SCM_MGR.DM_MST_ITEM_SINGLE_V ITEM
                WHERE RSLT.DIVISION_ID    = ITEM.DIVISION_ID
                  AND RSLT.ITEM_ID        = ITEM.ITEM_ID
                  AND A.DIVISION_ID       = RSLT.DIVISION_ID
                  AND A.PROJECT_CODE      = RSLT.PROJECT_CODE
                  AND A.END_CUSTOMER      = RSLT.END_CUSTOMER
                  AND A.SCM_SITE_ID       = RSLT.SCM_SITE_ID
                  AND A.ITEM_ID           = RSLT.ITEM_ID
                  AND A.DOM_EXP           = RSLT.DOM_EXP
                  AND A.FCST_TYPE         = RSLT.FCST_TYPE
                  AND A.INCOTERMS         = RSLT.INCOTERMS
                  AND A.PLANT_SITE_ID     = RSLT.PLANT_SITE_ID
                  AND A.CELL_PROD_SITE_ID = RSLT.CELL_PROD_SITE_ID
                  AND ITEM.ACTIVE_FLAG    = 'Y'
                  --↓전극인 경우에 RTF를 MKT_FCST와 동일하게 생성
                  AND RSLT.ITEM_ID IN (
                        SELECT K.ITEM_ID FROM SCM_MGR.SCM_MST_ITEM_SN K
                        WHERE K.DIVISION_ID = RSLT.DIVISION_ID AND K.SCP_OPERATION_GROUP = 'E' AND K.ACTIVE_FLAG = 'Y'
                  )  --20180720 ACTIVE_FLAG 조건추가
          );

        --[E20260107-001651]_룩업에 설정된 값으로 ATTRIBUTE2 UPDATE (BPS I/F시 FROM_SITE_ID 전송하기 위함) START
        UPDATE SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN A
        SET A.ATTRIBUTE2 = (SELECT LOOK.SEGMENT3 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL LOOK
                             WHERE LOOK.LOOKUP_TYPE = 'DM_ELECTROD_FROM_SITE_ID' AND LOOK.VALID_YN = 'Y'
                               AND A.DIVISION_ID = LOOK.SEGMENT1 AND ROWNUM = 1)
        WHERE A.MEASURE  = 'RTF_SYS_RP'
          AND A.YYYYMMDD >= v_plan_start_yyyymmdd
          AND EXISTS (
                SELECT 1 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL LOOK
                WHERE LOOK.LOOKUP_TYPE = 'DM_ELECTROD_FROM_SITE_ID' AND LOOK.VALID_YN = 'Y'
                  AND A.DIVISION_ID = LOOK.SEGMENT1
                  AND A.ITEM_ID LIKE '' || NVL(LOOK.ATTRIBUTE1, A.ITEM_ID) || '%'
                  AND A.ITEM_ID IN (
                        SELECT K.ITEM_ID FROM SCM_MGR.SCM_MST_ITEM_SN K
                        WHERE K.DIVISION_ID = A.DIVISION_ID AND K.SCP_OPERATION_GROUP = LOOK.SEGMENT2 AND K.ACTIVE_FLAG = 'Y'
                  )
          );
        --[E20260107-001651]_룩업에 설정된 값으로 ATTRIBUTE2 UPDATE (BPS I/F시 FROM_SITE_ID 전송하기 위함) END

        n_update_cnt := SQL%ROWCOUNT; -- [E20250915-000105]_ROW_COUNT 확인

        --==========================================================================================================================
        -- DM_PLN_CFM_MKT_DEMAND_PLAN_EE 테이블 IMPORT (START)
        --==========================================================================================================================
        V_LOG_TYPE    := 'ING';
        V_LOG_MESSAGE := '■ 6_EE. DM_PLN_CFM_MKT_DEMAND_PLAN_EE IMPORT';
        N_LOG_COUNT   := n_update_cnt;
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;

        BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
            D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
        --==========================================================================================================================
        -- DM_PLN_CFM_MKT_DEMAND_PLAN_EE 테이블 IMPORT (END)
        --==========================================================================================================================
    END IF;
    END IF;  --[DIV81] EE 게이트
    --==========================================================================================================================
    -- 전극인 경우에는 RTF를 생성해준다 (SCP RTF를 반영하지 않기때문에) (END)
    --==========================================================================================================================
    --[E20251209-000712]_전극의 경우 SCP RTF를 받아오지 않도록 처리했기때문에, MKT FCST 수정시 -> MKT FCST 메져로 RTF 생성 / SCM FCST 수정시 -> SCM FCST 메져로 RTF 생성하도록 수정 (END)
    ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

    --==========================================================================================================================
    -- DM_PLN_CFM_SELLING_PRICE_H 데이터 작업 시작 (START)
    --==========================================================================================================================
    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        'INSERT INTO DM_PLN_CFM_SELLING_PRICE_H START', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    IF v_is_81 = 'N' THEN  --[DIV81] 판가 이력 분기
    INSERT INTO SCM_MGR.DM_PLN_CFM_SELLING_PRICE_H
    ( DIVISION_ID, HISTORY_SEQ, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP
    , FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, CURRENCY, PRICE, CREATED_BY, CREATION_DATE
    , LAST_UPDATED_BY, LAST_UPDATE_DATE, HISTORY_CREATION_DATE )
    SELECT DIVISION_ID, SCM_MGR.SEQ1_DM_PLN_CFM_SELLING_PRICE_H.NEXTVAL, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP
         , FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, CURRENCY, NVL(QTY_PRICE, 0), CREATED_BY, V_GETDATE
         , CREATED_BY, V_GETDATE, SYSDATE
    FROM SCM_MGR.GT_PRDM1_T_MAIN
    WHERE MEASURE IN ('KRW', 'USD', 'LOC');
    --AND QTY_PRICE <> 0 --[E20251208-000309]_0으로 저장하는 경우에도 이력이 남도록 수정
    ELSE
        --[DIV81] SCM_MST_FUTURE_PRICE_H — 명시 17컬럼 (정본 DMF0020 L902)
        INSERT INTO SCM_MGR.SCM_MST_FUTURE_PRICE_H
        ( DIVISION_ID, HISTORY_SEQ, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, YYYYMMDD
        , CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, PRICE, CREATED_BY, CREATION_DATE
        , LAST_UPDATED_BY, LAST_UPDATE_DATE )
        SELECT DIVISION_ID, SCM_MGR.SEQ1_SCM_MST_FUTURE_PRICE_H.NEXTVAL, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, YYYYMMDD
             , CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, NVL(QTY_PRICE, 0), CREATED_BY, V_GETDATE
             , CREATED_BY, V_GETDATE
        FROM SCM_MGR.GT_PRDM1_T_MAIN
        WHERE MEASURE IN ('KRW', 'USD', 'LOC');
    END IF;  --[DIV81] 판가 이력 분기

    n_update_cnt := SQL%ROWCOUNT; -- [E20250915-000105]_ROW_COUNT 확인

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        'INSERT INTO DM_PLN_CFM_SELLING_PRICE_H END', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- DM_PLN_CFM_SELLING_PRICE_H 데이터 작업 시작 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A026--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- DM_PLN_CFM_SELLING_PRICE_H 테이블 IMPORT (START)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 7. DM_PLN_CFM_SELLING_PRICE_H IMPORT';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN 테이블 IMPORT (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN_H 데이터 작업 시작 (START)
    --==========================================================================================================================
    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        'INSERT INTO DM_PLN_CFM_MKT_DEMAND_PLAN_H START', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    IF v_is_81 = 'N' THEN  --[DIV81] 수요 이력 분기
    INSERT INTO SCM_MGR.DM_PLN_CFM_MKT_DEMAND_PLAN_H
    ( DIVISION_ID, HISTORY_SEQ, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP
    , FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE
    , LAST_UPDATED_BY, LAST_UPDATE_DATE )
    SELECT DIVISION_ID, SCM_MGR.SEQ1_DM_PLN_CFM_MKT_DEMAND_PLAN_H.NEXTVAL, PROJECT_CODE, END_CUSTOMER, SCM_SITE_ID, ITEM_ID, DOM_EXP
         , FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, CELL_PROD_SITE_ID, YYYYMMDD, QTY_PRICE, CREATED_BY, V_GETDATE
         , CREATED_BY, V_GETDATE
    FROM SCM_MGR.GT_PRDM1_T_MAIN
    WHERE MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'MKT_AMT_KRW', 'MKT_AMT_LOC', 'SCM_FCST');
    --AND QTY_PRICE <> 0 --[E20251208-000309]_0으로 저장하는 경우에도 이력이 남도록 수정
    ELSE
        --[DIV81] DM_PLN_MKT_FCST_H — 명시 26컬럼 의무 (CTAS 사고 쓰레기 컬럼 20여개 실측 — 컬럼 생략/SELECT * 절대 금지), 정본 DMF0003 L1758
        INSERT INTO SCM_MGR.DM_PLN_MKT_FCST_H
        ( DIVISION_ID, HISTORY_SEQ, PROJECT_CODE, SCM_SITE_ID, ITEM_ID
        , DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID
        , YYYYMMDD, QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY
        , LAST_UPDATE_DATE, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5
        , ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10 )
        SELECT DIVISION_ID, SCM_MGR.SEQ1_DM_PLN_MKT_FCST_H.NEXTVAL, PROJECT_CODE, SCM_SITE_ID, ITEM_ID
             , DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID
             , YYYYMMDD, NVL(QTY_PRICE, 0), CREATED_BY, V_GETDATE, CREATED_BY
             , V_GETDATE, NULL, NULL, NULL, NULL, NULL
             , NULL, NULL, NULL, NULL, V_ATTRIBUTE10  --[E20260820-AFSNULL] 빈값=NULL 그대로
        FROM SCM_MGR.GT_PRDM1_T_MAIN
        WHERE MEASURE IN ('MKT_FCST', 'VMI_In_Req', 'AS_In_Req', 'SCM_FCST');   --[E20260826-ASINSREQ] 이력 동반 (AS-IS 무필터 파리티)  --[E20260902-81SCMFCST]
    END IF;  --[DIV81] 수요 이력 분기

    n_update_cnt := SQL%ROWCOUNT; -- [E20250915-000105]_ROW_COUNT 확인

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        'INSERT INTO DM_PLN_CFM_MKT_DEMAND_PLAN_H END', '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN_H 데이터 작업 시작 (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A027--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN_H 테이블 IMPORT (START)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 8. DM_PLN_CFM_MKT_DEMAND_PLAN_H IMPORT';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- DM_PLN_CFM_MKT_DEMAND_PLAN_H 테이블 IMPORT (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- PR_DM_PLN_CFM_TO_MKT_FCST 프로시져 실행 START (START)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 9. PR_DM_PLN_CFM_TO_MKT_FCST START';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- PR_DM_PLN_CFM_TO_MKT_FCST 프로시져 실행 START (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- MKT FCST 데이터 생성 프로시저 호출 시작 (START)
    --==========================================================================================================================
    --[DIV81] 81 은 DM_PLN_MKT_FCST 에 직접 기록하므로 CFM→MKT_FCST 전파 프로시저 skip (게이트 — 2026-07-14 소스 실측 근거)
    --  1) PR 내부 V_DIVISION_ID='40' 하드코딩 — 동기화 자체는 40 한정.
    --  2) 단, GT_PRDM_SEND_TARGET_DATA 적재에 division 필터가 없어 81 행 유입 시 40 BALANCE 재생성이 불필요 실행됨.
    --  3) [E20260922-TMAINFIX] 해소: PR 이 GT_PRDM_T_MAIN(무 '1', 적재자 0건)을 읽어 40 전파가 no-op 이던 결함 정정 —
    --     PR 을 본 SP 적재 GTT(GT_PRDM1_T_MAIN)로 전환 + VMI 메저 표기 'VMI_In_Req' 정정. 상세: work_report 2026-09-22.
    IF v_is_81 = 'N' THEN
        --[E20260929-DMF0082SAVETXN] 1단계(저장 본체: RTF_SYS_RP·판가·수요·_H) 원자 확정. 아래 전파 PR 과 그 안의 공용
        --  PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE(배치 JOB 공유, DBMS_STATS 다수)가 내부에서 커밋하므로 원래도
        --  여기서 확정되고 있었다(전파 PR 첫 TRUNCATE). 경계를 명시해 본체가 쪼개져 확정되지 않게 한다.
        NULL;  --[GAP452 2026-10-15] commit removed: propagation error rolls back the whole save (single COMMIT at SP end)
        P_PR_DM_PLN_CFM_TO_MKT_FCST(v_created_by, v_inner_result_cursor);
    ELSE
        --[E20260930-DMF0082-81SP] 81 저장 후속처리 — 구 게이트는 81 을 통째로 skip 해 아래 3종이 누락돼 있었다(사용자 확인 2026-09-30).
        --  기준: AS-IS DMF0003_SAVE_MKT_FCST(81 정본) 저장 후속 + TO-BE 가 81 에 연 SCM_FCST 는 AS-IS 40 의 Sales Plan 동기화.
        --  40 전파 PR(P_PR_DM_PLN_CFM_TO_MKT_FCST)은 내부 division '40' 고정이라 재사용 불가 → 81 전용 순서로 직접 호출.
        --  1단계(저장 본체) 원자 확정 경계 = 40 과 동일 (BALANCE_CREATE 가 내부 커밋).
        COMMIT;
        DECLARE
            v_81_bal_rc     SYS_REFCURSOR;
            v_81_start      VARCHAR2(8 CHAR) := TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD');  -- 당주 월요일
            n_81_cnt        NUMBER;
        BEGIN
            -- ① RMA → RTF_SYS_RP = MKT_FCST (AS-IS DMF0003 L2499~2591 / TO-BE PKG_DMF0003 L12055~12114 1:1 — 결과표 = GT_PRDM1_T_MAIN)
            DELETE FROM SCM_MGR.DM_PLN_MKT_FCST
            WHERE  MEASURE  = 'RTF_SYS_RP'
              AND  YYYYMMDD >= v_81_start
              AND  EXISTS (
                       SELECT 1
                       FROM   SCM_MGR.GT_PRDM1_T_MAIN RSLT
                       JOIN   SCM_MGR.DM_MST_ITEM_SINGLE_V ITEM
                         ON   RSLT.DIVISION_ID = ITEM.DIVISION_ID
                        AND   RSLT.ITEM_ID     = ITEM.ITEM_ID
                       WHERE  DM_PLN_MKT_FCST.DIVISION_ID   = RSLT.DIVISION_ID
                         AND  DM_PLN_MKT_FCST.PROJECT_CODE  = RSLT.PROJECT_CODE
                         AND  DM_PLN_MKT_FCST.SCM_SITE_ID   = RSLT.SCM_SITE_ID
                         AND  DM_PLN_MKT_FCST.ITEM_ID       = RSLT.ITEM_ID
                         AND  DM_PLN_MKT_FCST.DOM_EXP       = RSLT.DOM_EXP
                         AND  DM_PLN_MKT_FCST.FCST_TYPE     = RSLT.FCST_TYPE
                         AND  DM_PLN_MKT_FCST.INCOTERMS     = RSLT.INCOTERMS
                         AND  DM_PLN_MKT_FCST.PLANT_SITE_ID = RSLT.PLANT_SITE_ID
                         AND  DM_PLN_MKT_FCST.YYYYMMDD     >= v_81_start
                         AND  ITEM.ACTIVE_FLAG  = 'Y'
                         AND  RSLT.FCST_TYPE    = 'RMA'
                   );

            INSERT INTO SCM_MGR.DM_PLN_MKT_FCST
            ( DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE
            , INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD, QTY, CREATED_BY, CREATION_DATE
            , LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4
            , ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10 )
            SELECT NVL(NULLIF(RTRIM(A.DIVISION_ID),''), '/'), NVL(NULLIF(RTRIM(A.PROJECT_CODE),''), '/'), NVL(NULLIF(RTRIM(A.SCM_SITE_ID),''), '/'), NVL(NULLIF(RTRIM(A.ITEM_ID),''), '/'), NVL(NULLIF(RTRIM(A.DOM_EXP),''), '/'), NVL(NULLIF(RTRIM(A.FCST_TYPE),''), '/')
                 , NVL(NULLIF(RTRIM(A.INCOTERMS),''), '/')
                 , 'RTF_SYS_RP'
                 , NVL(NULLIF(RTRIM(A.PLANT_SITE_ID),''), '/'), NVL(NULLIF(RTRIM(A.YYYYMMDD),''), '/'), A.QTY
                 , 'SYSTEM', SYSDATE, 'SYSTEM', SYSDATE
                 , A.ATTRIBUTE1, A.ATTRIBUTE2, A.ATTRIBUTE3, A.ATTRIBUTE4
                 , A.ATTRIBUTE5, A.ATTRIBUTE6, A.ATTRIBUTE7, A.ATTRIBUTE8, A.ATTRIBUTE9, A.ATTRIBUTE10
            FROM   SCM_MGR.DM_PLN_MKT_FCST A
            WHERE  A.MEASURE   = 'MKT_FCST'
              AND  A.YYYYMMDD >= v_81_start
              AND  EXISTS (
                       SELECT 1
                       FROM   SCM_MGR.GT_PRDM1_T_MAIN RSLT
                       JOIN   SCM_MGR.DM_MST_ITEM_SINGLE_V ITEM
                         ON   RSLT.DIVISION_ID = ITEM.DIVISION_ID
                        AND   RSLT.ITEM_ID     = ITEM.ITEM_ID
                       WHERE  A.DIVISION_ID   = RSLT.DIVISION_ID
                         AND  A.PROJECT_CODE  = RSLT.PROJECT_CODE
                         AND  A.SCM_SITE_ID   = RSLT.SCM_SITE_ID
                         AND  A.ITEM_ID       = RSLT.ITEM_ID
                         AND  A.DOM_EXP       = RSLT.DOM_EXP
                         AND  A.FCST_TYPE     = RSLT.FCST_TYPE
                         AND  A.INCOTERMS     = RSLT.INCOTERMS
                         AND  A.PLANT_SITE_ID = RSLT.PLANT_SITE_ID
                         AND  ITEM.ACTIVE_FLAG = 'Y'
                         AND  RSLT.FCST_TYPE   = 'RMA'
                   );
            COMMIT;

            -- ② BALANCE_CREATE 'CALL' (AS-IS DMF0003 L2595~2634: 저장 키 전부 · CELL_PROD '-' · VMI_YN 'N' 초기값)
            --    피호출측 CALL 모드는 GT_PRDM_SEND_TARGET_DATA 를 읽는다 (PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE L1375~1380).
            DELETE FROM SCM_MGR.GT_PRDM_SEND_TARGET_DATA;
            INSERT INTO SCM_MGR.GT_PRDM_SEND_TARGET_DATA
            ( DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, PLANT_SITE_ID, CELL_PROD_SITE_ID, VMI_YN )
            SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, PLANT_SITE_ID, '-', 'N'
            FROM   SCM_MGR.GT_PRDM1_T_MAIN
            GROUP  BY DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, PLANT_SITE_ID;
            n_81_cnt := SQL%ROWCOUNT;
            IF n_81_cnt > 0 THEN
                SCM_MGR.PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE(p_division_id => V_DIVISION_ID, p_plan_id => 'CALL', o_result_cursor => v_81_bal_rc);
                IF v_81_bal_rc%ISOPEN THEN CLOSE v_81_bal_rc; END IF;
            END IF;

            -- ③ Sales Plan 동기화 — 40 전파 PR L15721~15771 동형 (81 키 = PROJECT_CODE, 81 은 END_CUSTOMER '-')
            DELETE FROM SCM_MGR.GT_PRDM_RESULTS;
            INSERT INTO SCM_MGR.GT_PRDM_RESULTS
            ( V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_ITEM_ID, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE, V_PLANT_SITE_ID, V_YYYYMMDD, V_CREATED_BY )
            SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD, v_created_by
            FROM   SCM_MGR.GT_PRDM1_T_MAIN
            WHERE  MEASURE IN ('MKT_FCST', 'SCM_FCST', 'VMI_In_Req', 'LOC', 'KRW', 'USD')
              AND  YYYYMMDD >= v_81_start
            GROUP  BY DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD;
            n_81_cnt := SQL%ROWCOUNT;
            IF n_81_cnt > 0 THEN
                SCM_MGR.PR_DM_ANL_SALES_PLAN_AMT_CREATE_LOCAL_KRW_MKT_FCST_SAVE;
            END IF;
            DELETE FROM SCM_MGR.GT_PRDM_RESULTS;
            DELETE FROM SCM_MGR.GT_PRDM_SEND_TARGET_DATA;
        END;
    END IF;
    --==========================================================================================================================
    -- MKT FCST 데이터 생성 프로시저 호출 시작 (END)
    --==========================================================================================================================

    --==========================================================================================================================
    -- PR_DM_PLN_CFM_TO_MKT_FCST 프로시져 실행 END (END)
    --==========================================================================================================================
    V_LOG_TYPE    := 'ING';
    V_LOG_MESSAGE := '■ 10. PR_DM_PLN_CFM_TO_MKT_FCST END';
    N_LOG_COUNT   := n_update_cnt;
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    --==========================================================================================================================
    -- PR_DM_PLN_CFM_TO_MKT_FCST 프로시져 실행 END (END)
    --==========================================================================================================================

    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'ING', N_LOG_COUNT,
        '■ : A028--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), '', SYSDATE,
        v_created_by,
        V_PROC_INPUT, NULL, NULL, NULL); END;

    --=============================================================================================================================
    -- 종료 LOG (START)
    --=============================================================================================================================
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## SUCCESS END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    -- [E20250915-000105]_로그저장시 사용자ID로 저장되도록 변수 추가 및 원소스 로그처리 주석 후 작성 (START)
    --EXEC PR_SCM_SYS_LOG_BATCH $$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE;
    BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
        D_EVENT_DATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;
    -- [E20250915-000105]_로그저장시 사용자ID로 저장되도록 변수 추가 및 원소스 로그처리 주석 후 작성 (END)
    --=============================================================================================================================
    -- 종료 LOG (END)
    --=============================================================================================================================

    --=============================================================================================================================
    -- 결과코드, 결과 카운트 반환
    --=============================================================================================================================
    COMMIT;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS RESULT_CODE, 'SUCCESS' AS RESULT_MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;

EXCEPTION
    WHEN e_validation_error THEN
        ROLLBACK;
        BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH($$PLSQL_UNIT, 'END', N_LOG_COUNT,
            '########## FAIL-2 END of procedure ##########', V_DESCRIPTION,
            SYSDATE, v_created_by, V_PROC_INPUT, NULL, NULL, NULL); END;

        -- 결과코드, 결과 카운트 반환
        OPEN O_RESULT_CURSOR FOR
            SELECT 'F' AS RESULT_CODE, V_DESCRIPTION AS RESULT_MSG, 'Validation Check' AS ERR_EVENT FROM DUAL;

    WHEN OTHERS THEN
        ROLLBACK;
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := '########## FAIL-1 END of procedure ##########';
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SUBSTR(SQLERRM, 1, 4000);
        V_BACKTRACE   := SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 4000);
        D_EVENT_DATE  := SYSDATE;
        BEGIN SCM_MGR.PR_DM_SYS_LOG_BATCH(
            $$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION,
            D_EVENT_DATE, v_created_by, V_PROC_INPUT, V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
        ); END;
        RAISE_APPLICATION_ERROR(-20001, V_SQL_ERRMSG || ' ' || V_BACKTRACE);

END P_DMF0082_SAVE_MAIN_DATA;