PROCEDURE P_DMF0020_SAVE_SCM_MST_FUTURE_PRICE_POPUP
(
	-- Add the parameters for the stored procedure here
    p_active_flag             IN  CLOB,
    p_DIVISION_ID             IN  CLOB,
    p_PROJECT_CODE            IN  CLOB,
    p_SCM_SITE_ID             IN  CLOB,
    p_PLANT_SITE_ID           IN  CLOB,
    p_ITEM_ID                 IN  CLOB,
    p_YYYYMMDD                IN  CLOB,
    p_CURRENCY                IN  CLOB,
    p_MEASURE                 IN  CLOB,
    p_DOM_EXP                 IN  CLOB,
    p_FCST_TYPE               IN  CLOB,
    p_INCOTERMS               IN  CLOB,
    p_PRICE                   IN  CLOB,
    p_CREATED_BY              IN  CLOB,
    p_CREATION_DATE           IN  CLOB,
    p_LAST_UPDATED_BY         IN  CLOB,
    p_result_cursor           OUT SYS_REFCURSOR
)
    IS

	-- 스플릿관련 변수

    v_active_flag        VARCHAR2(4000 CHAR);
    v_DIVISION_ID        VARCHAR2(4000 CHAR);
    v_PROJECT_CODE       VARCHAR2(4000 CHAR);
    v_SCM_SITE_ID        VARCHAR2(4000 CHAR);
    v_PLANT_SITE_ID      VARCHAR2(4000 CHAR);
    v_ITEM_ID            VARCHAR2(4000 CHAR);
    v_YYYYMMDD           VARCHAR2(4000 CHAR);
    v_CURRENCY           VARCHAR2(4000 CHAR);
    v_MEASURE            VARCHAR2(4000 CHAR);
    v_DOM_EXP            VARCHAR2(4000 CHAR);
    v_FCST_TYPE          VARCHAR2(4000 CHAR);
    v_INCOTERMS          VARCHAR2(4000 CHAR);
    v_PRICE              VARCHAR2(4000 CHAR);
    v_CREATED_BY         VARCHAR2(4000 CHAR);
    v_CREATION_DATE      VARCHAR2(4000 CHAR);
    v_LAST_UPDATED_BY    VARCHAR2(4000 CHAR);

    -- 입력 파라미터 복사본 (IN 파라미터를 직접 변경할 수 없으므로 로컬 변수에 복사)
    --[E20261021-DMF0020SAVECLOB] BEGIN-NEW P2 : '^' 페이로드 홀더 VARCHAR2(32767) 15종 → 선형 분할 토큰 컬렉션 (IN CLOB 수신 · 32,767B 한도 해제)
    TYPE t_tok IS TABLE OF VARCHAR2(4000);
    t_active_flag        t_tok;
    t_DIVISION_ID        t_tok;
    t_PROJECT_CODE       t_tok;
    t_SCM_SITE_ID        t_tok;
    t_PLANT_SITE_ID      t_tok;
    t_ITEM_ID            t_tok;
    t_YYYYMMDD           t_tok;
    t_CURRENCY           t_tok;
    t_MEASURE            t_tok;
    t_DOM_EXP            t_tok;
    t_FCST_TYPE          t_tok;
    t_INCOTERMS          t_tok;
    t_PRICE              t_tok;
    t_CREATED_BY         t_tok;
    t_LAST_UPDATED_BY    t_tok;
    v_row_cnt            PLS_INTEGER := 0;
    --[E20261021-DMF0020SAVECLOB] END-NEW P2
    /*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG P2
    l_active_flag        VARCHAR2(32767);
    l_DIVISION_ID        VARCHAR2(32767);
    l_PROJECT_CODE       VARCHAR2(32767);
    l_SCM_SITE_ID        VARCHAR2(32767);
    l_PLANT_SITE_ID      VARCHAR2(32767);
    l_ITEM_ID            VARCHAR2(32767);
    l_YYYYMMDD           VARCHAR2(32767);
    l_CURRENCY           VARCHAR2(32767);
    l_MEASURE            VARCHAR2(32767);
    l_DOM_EXP            VARCHAR2(32767);
    l_FCST_TYPE          VARCHAR2(32767);
    l_INCOTERMS          VARCHAR2(32767);
    l_PRICE              VARCHAR2(32767);
    l_CREATED_BY         VARCHAR2(32767);
    l_LAST_UPDATED_BY    VARCHAR2(32767);
    [E20261021-DMF0020SAVECLOB] END-ORIG P2 */

	v_delimiter VARCHAR2(1 CHAR);
	max_loop_cnt		PLS_INTEGER := 0;
	mst_loop_cnt		PLS_INTEGER := 0;

	-- LOG 용 변수 설정
    v_program_name VARCHAR2(150 CHAR) := 'DMF0020_SAVE_SCM_MST_FUTURE_PRICE_POPUP';
    v_log_type     VARCHAR2(30 CHAR); -- START/END/ERROR/...
    n_log_count    PLS_INTEGER := 0;
    v_log_message  VARCHAR2(1000 CHAR);
    v_description  VARCHAR2(500 CHAR);
    d_event_date   DATE;
    n_delete_count    PLS_INTEGER := 0;
    n_insert_count     PLS_INTEGER := 0;
    n_logo_count      PLS_INTEGER := 0;

    -- 결과 메시지 보관 (MSSQL SELECT '...' 대체)
    v_result_message  VARCHAR2(4000 CHAR);

    index_DIVISION_ID     PLS_INTEGER;
    index_active_flag     PLS_INTEGER;
    index_PROJECT_CODE    PLS_INTEGER;
    index_SCM_SITE_ID     PLS_INTEGER;
    index_PLANT_SITE_ID   PLS_INTEGER;
    index_ITEM_ID         PLS_INTEGER;
    index_YYYYMMDD        PLS_INTEGER;
    index_CURRENCY        PLS_INTEGER;
    index_MEASURE         PLS_INTEGER;
    index_DOM_EXP         PLS_INTEGER;
    index_FCST_TYPE       PLS_INTEGER;
    index_INCOTERMS       PLS_INTEGER;
    index_PRICE           PLS_INTEGER;
    index_CREATED_BY      PLS_INTEGER;
    --index_CREATION_DATE   PLS_INTEGER;
    index_LAST_UPDATED_BY PLS_INTEGER;

    -- 20180814 KHSONG Invalid Site Item validation 추가
    valid_item_id        VARCHAR2(32767);

    -- 사용자 정의 예외 (INVALID 상태 처리용)
    e_invalid_data EXCEPTION;
    --[E20261021-DMF0020SAVECLOB] BEGIN-NEW P2B : CLOB '^' 선형 분할 함수 (지역 서브프로그램은 선언부 끝)
    FUNCTION f_split_caret(P_SRC IN CLOB) RETURN t_tok IS
        --[E20261021-DMF0020SAVECLOB] CLOB '^' 선형 분할: 7,000자 조각(UTF-8 최대 28,000B)을 VARCHAR2 버퍼로 읽어 바이트 위치 이동(INSTRB/SUBSTRB)으로 토큰화.
        --  '^'(0x5E)는 UTF-8 다바이트 문자 안에 나타나지 않고 조각은 문자 단위로 잘라 분절이 없다. 토큰 수 = '^' 수 + 1 (빈값 보존), NULL → 1개(NULL).
        --  사내 실측 2026-10-21: 200,000 토큰(1.4MB) 0.1초 (문자 단위 INSTR 는 UTF-8 오프셋 재계산으로 24초).
        V_OUT   t_tok := t_tok();
        V_LEN   PLS_INTEGER := NVL(DBMS_LOB.GETLENGTH(P_SRC), 0);
        V_POS   PLS_INTEGER := 1;
        V_BUF   VARCHAR2(32767);
        V_P     PLS_INTEGER;
        V_I     PLS_INTEGER;
        V_CARRY VARCHAR2(32767);
        C_CHUNK CONSTANT PLS_INTEGER := 7000;
    BEGIN
        WHILE V_POS <= V_LEN LOOP
            V_BUF := V_CARRY || DBMS_LOB.SUBSTR(P_SRC, C_CHUNK, V_POS);
            V_POS := V_POS + C_CHUNK;
            V_P := 1;
            LOOP
                V_I := INSTRB(V_BUF, '^', V_P);
                EXIT WHEN V_I = 0;
                V_OUT.EXTEND;
                V_OUT(V_OUT.COUNT) := SUBSTRB(V_BUF, V_P, V_I - V_P);
                V_P := V_I + 1;
            END LOOP;
            V_CARRY := SUBSTRB(V_BUF, V_P);
        END LOOP;
        V_OUT.EXTEND;
        V_OUT(V_OUT.COUNT) := V_CARRY;
        RETURN V_OUT;
    END f_split_caret;
    PROCEDURE pad_tokens(P_T IN OUT NOCOPY t_tok, P_N IN PLS_INTEGER) IS
    BEGIN
        WHILE P_T.COUNT < P_N LOOP P_T.EXTEND; END LOOP;   --[E20261021-DMF0020SAVECLOB] 토큰이 모자란 컬럼은 NULL (원문: LEVEL 초과 = NULL / INSTR = 0 → NULL)
    END pad_tokens;
    --[E20261021-DMF0020SAVECLOB] END-NEW P2B

BEGIN

    /* [E20260824-SAVEGTTINIT] 스테이징 GTT 세션 초기화 (실측 결함 2026-08-24).
       증상: 한 세션에서 두 번째 저장부터 code=0 을 돌려주면서 원장이 전혀 안 바뀐다(허위 성공).
             단일 세션 반복 실측 — #1 0.34s 원장반영 OK / #2~#4 각 0.01s 미반영, GTT 행수 3 고정.
       원인: 이 SP 는 GT_DMF0020_RESULTS_MST 등 스테이징 GTT 를 초기화하지 않는다.
             GTT 는 ON COMMIT PRESERVE ROWS 라 직전 호출 행이 남고, 이후 호출이 조용히 건너뛴다.
       영향: BE 커넥션 풀(10) 때문에 화면에서는 '가끔 저장됨' 으로 보인다 — 재현이 어려운 형태.
       ⚠ TRUNCATE 대신 DELETE — TRUNCATE 는 GTT 에 DDL 배타락을 잡는다(ORA-14452 위험). */
    DELETE FROM SCM_MGR.GT_DMF0020_RESULTS_MST;
    DELETE FROM SCM_MGR.GT_DMF0020_RESULTS;
    DELETE FROM SCM_MGR.GT_DMF0020_EXCH;

    -- SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
    -- SET NOCOUNT ON;
    -- SET XACT_ABORT ON;

	v_delimiter := '^';  -- 데이터 구분자

	-- 마지막 데이터 처리를 위한 구분자 추가
	--[E20261021-DMF0020SAVECLOB] BEGIN-NEW P3 : 홀더 복사(RTRIM(p_X) || '^') → 선형 분할. 행 수 = p_DIVISION_ID 토큰 수('^' 수 + 1 · NULL 도 1행 — 원문 동일) · 짧은 컬럼 NULL 패딩(원문 INSTR = 0 → NULL 동일) · 공백은 아래 rtrim(ltrim()) 원문이 제거
	t_active_flag        := f_split_caret(p_active_flag);
	t_DIVISION_ID        := f_split_caret(p_DIVISION_ID);
	t_PROJECT_CODE       := f_split_caret(p_PROJECT_CODE);
	t_SCM_SITE_ID        := f_split_caret(p_SCM_SITE_ID);
	t_PLANT_SITE_ID      := f_split_caret(p_PLANT_SITE_ID);
	t_ITEM_ID            := f_split_caret(p_ITEM_ID);
	t_YYYYMMDD           := f_split_caret(p_YYYYMMDD);
	t_CURRENCY           := f_split_caret(p_CURRENCY);
	t_MEASURE            := f_split_caret(p_MEASURE);
	t_DOM_EXP            := f_split_caret(p_DOM_EXP);
	t_FCST_TYPE          := f_split_caret(p_FCST_TYPE);
	t_INCOTERMS          := f_split_caret(p_INCOTERMS);
	t_PRICE              := f_split_caret(p_PRICE);
	t_CREATED_BY         := f_split_caret(p_CREATED_BY);
	t_LAST_UPDATED_BY    := f_split_caret(p_LAST_UPDATED_BY);
	v_row_cnt := t_DIVISION_ID.COUNT;
	pad_tokens(t_active_flag, v_row_cnt);
	pad_tokens(t_PROJECT_CODE, v_row_cnt);
	pad_tokens(t_SCM_SITE_ID, v_row_cnt);
	pad_tokens(t_PLANT_SITE_ID, v_row_cnt);
	pad_tokens(t_ITEM_ID, v_row_cnt);
	pad_tokens(t_YYYYMMDD, v_row_cnt);
	pad_tokens(t_CURRENCY, v_row_cnt);
	pad_tokens(t_MEASURE, v_row_cnt);
	pad_tokens(t_DOM_EXP, v_row_cnt);
	pad_tokens(t_FCST_TYPE, v_row_cnt);
	pad_tokens(t_INCOTERMS, v_row_cnt);
	pad_tokens(t_PRICE, v_row_cnt);
	pad_tokens(t_CREATED_BY, v_row_cnt);
	pad_tokens(t_LAST_UPDATED_BY, v_row_cnt);
	--[E20261021-DMF0020SAVECLOB] END-NEW P3
	/*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG P3
	l_active_flag      := RTRIM(p_active_flag     ) || '^';
	l_DIVISION_ID      := RTRIM(p_DIVISION_ID     ) || '^';
	l_PROJECT_CODE     := RTRIM(p_PROJECT_CODE    ) || '^';
	l_SCM_SITE_ID      := RTRIM(p_SCM_SITE_ID     ) || '^';
	l_PLANT_SITE_ID    := RTRIM(p_PLANT_SITE_ID   ) || '^';
	l_ITEM_ID          := RTRIM(p_ITEM_ID         ) || '^';
	l_YYYYMMDD         := RTRIM(p_YYYYMMDD        ) || '^';
	l_CURRENCY         := RTRIM(p_CURRENCY        ) || '^';
	l_MEASURE          := RTRIM(p_MEASURE         ) || '^';
	l_DOM_EXP          := RTRIM(p_DOM_EXP         ) || '^';
	l_FCST_TYPE        := RTRIM(p_FCST_TYPE       ) || '^';
	l_INCOTERMS        := RTRIM(p_INCOTERMS       ) || '^';
	l_PRICE            := RTRIM(p_PRICE           ) || '^';
	l_CREATED_BY       := RTRIM(p_CREATED_BY      ) || '^';
	--l_CREATION_DATE    := RTRIM(p_CREATION_DATE   ) || '^';
	l_LAST_UPDATED_BY  := RTRIM(p_LAST_UPDATED_BY ) || '^';
	[E20261021-DMF0020SAVECLOB] END-ORIG P3 */


-- 20180718  KHSONG  기존 @TEMP TABLE 에서 INDEX적용 테이블로 변경 (START)
	-- #results_MST TEMP TABLE
	-- GTT 변환: GT_DMF0020_RESULTS_MST (별도 DDL 파일 PKG_DMF0020_GTT_DDL.sql 참조)
	-- CLUSTERED INDEX IDX_RESULTS_N1 → GTT 에는 인덱스 별도 정의 (DDL 파일 참조)

	-- #results TEMP TABLE (PR_DM_ANL_SALES_PLAN_AMT_CREATE_LOCAL_KRW_SINGLE 로 전달할 대상)
	-- GTT 변환: GT_DMF0020_RESULTS (별도 DDL 파일 PKG_DMF0020_GTT_DDL.sql 참조)
	-- CLUSTERED INDEX IDX_RESULTS_N2 → GTT 에는 인덱스 별도 정의 (DDL 파일 참조)

	-- 환율 테이블
	-- GTT 변환: GT_DMF0020_EXCH (별도 DDL 파일 PKG_DMF0020_GTT_DDL.sql 참조)
-- 20180718  KHSONG  기존 @TEMP TABLE 에서 INDEX적용 테이블로 변경 (END)

		-- 시작 LOG  (START)
		v_log_type := 'START';
		v_log_message := '########## Start of procedure @@@##########';
		v_description := '';
		d_event_date := SYSDATE;
		PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);
		v_log_message := NULL;      /*-- <- 변수 재사용을 위하여 초기화해야함 --*/
		-- 시작 LOG  (END)

		-- 트랜잭션 (START)
		-- Oracle 은 명시적 SAVEPOINT 사용 (BEGIN TRANSACTION 대체)
		SAVEPOINT SCM_MST_FUTURE_PRICE_ALL;  -- sss

	--------------------------------------------------------------------------------------------
		BEGIN
	--------------------------------------------------------------------------------------------	 DECIMAL

--===================================================================================== #results_MST 테이블에 split후 insert start
--###############################################  #results_MST 테이블에 split후 insert (START)
--[E20261021-DMF0020SAVECLOB] BEGIN-NEW P4 : WHILE/INSTR/SUBSTR 토큰 소비 루프(홀더 재할당 O(N^2)) → 컬렉션 인덱스 루프. 추출 뒤 공백제거·INSERT 는 원문 그대로.
--  원문 ELSE 분기(마지막 토큰 전용)는 도달 불가(홀더 끝에 '^' 를 붙여 루프 안에서 INSTR 가 항상 > 0)라 제거 — 아래 ORIG 주석에 보존.
FOR v_i IN 1 .. v_row_cnt LOOP
			v_active_flag      := t_active_flag(v_i);
			v_DIVISION_ID      := t_DIVISION_ID(v_i);
			v_PROJECT_CODE     := t_PROJECT_CODE(v_i);
			v_SCM_SITE_ID      := t_SCM_SITE_ID(v_i);
			v_PLANT_SITE_ID    := t_PLANT_SITE_ID(v_i);
			v_ITEM_ID          := t_ITEM_ID(v_i);
			v_YYYYMMDD         := t_YYYYMMDD(v_i);
			v_CURRENCY         := t_CURRENCY(v_i);
			v_MEASURE          := t_MEASURE(v_i);
			v_DOM_EXP          := t_DOM_EXP(v_i);
			v_FCST_TYPE        := t_FCST_TYPE(v_i);
			v_INCOTERMS        := t_INCOTERMS(v_i);
			v_PRICE            := t_PRICE(v_i);
			v_CREATED_BY       := t_CREATED_BY(v_i);
			v_LAST_UPDATED_BY  := t_LAST_UPDATED_BY(v_i);

			--20181005 khsong 공백제거로직추가 (START)
			v_active_flag    	:= rtrim(ltrim(v_active_flag));
			v_DIVISION_ID    	:= NVL(rtrim(ltrim(v_DIVISION_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PROJECT_CODE   	:= NVL(rtrim(ltrim(v_PROJECT_CODE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_SCM_SITE_ID    	:= NVL(rtrim(ltrim(v_SCM_SITE_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PLANT_SITE_ID  	:= NVL(rtrim(ltrim(v_PLANT_SITE_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_ITEM_ID        	:= NVL(rtrim(ltrim(v_ITEM_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_YYYYMMDD       	:= NVL(rtrim(ltrim(v_YYYYMMDD)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_CURRENCY       	:= NVL(rtrim(ltrim(v_CURRENCY)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_MEASURE        	:= NVL(rtrim(ltrim(v_MEASURE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_DOM_EXP        	:= NVL(rtrim(ltrim(v_DOM_EXP)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_FCST_TYPE      	:= NVL(rtrim(ltrim(v_FCST_TYPE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_INCOTERMS      	:= NVL(rtrim(ltrim(v_INCOTERMS)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PRICE          	:= rtrim(ltrim(v_PRICE));
			v_CREATED_BY     	:= rtrim(ltrim(v_CREATED_BY));
			v_LAST_UPDATED_BY	:= rtrim(ltrim(v_LAST_UPDATED_BY));
			--20181005 khsong 공백제거로직추가 (END)

			INSERT INTO GT_DMF0020_RESULTS_MST (
			                         v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,v_PRICE
									,v_CREATED_BY
									,v_CREATION_DATE
									,v_LAST_UPDATED_BY
			) VALUES (
			                         v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,TO_NUMBER(v_PRICE)
									,v_CREATED_BY
									,SYSDATE -- @v_CREATION_DATE
									,v_LAST_UPDATED_BY
			);

END LOOP;
--[E20261021-DMF0020SAVECLOB] END-NEW P4
/*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG P4
WHILE LENGTH(l_DIVISION_ID) > 0
LOOP

    index_DIVISION_ID      := INSTR(l_DIVISION_ID,      '^');
	index_active_flag      := INSTR(l_active_flag,      '^');
	index_PROJECT_CODE     := INSTR(l_PROJECT_CODE,     '^');
	index_SCM_SITE_ID      := INSTR(l_SCM_SITE_ID,      '^');
	index_PLANT_SITE_ID    := INSTR(l_PLANT_SITE_ID,    '^');
	index_ITEM_ID          := INSTR(l_ITEM_ID,          '^');
	index_YYYYMMDD         := INSTR(l_YYYYMMDD,         '^');
	index_CURRENCY         := INSTR(l_CURRENCY,         '^');
	index_MEASURE          := INSTR(l_MEASURE,          '^');
	index_DOM_EXP          := INSTR(l_DOM_EXP,          '^');
	index_FCST_TYPE        := INSTR(l_FCST_TYPE,        '^');
	index_INCOTERMS        := INSTR(l_INCOTERMS,        '^');
	index_PRICE            := INSTR(l_PRICE,            '^');
	index_CREATED_BY       := INSTR(l_CREATED_BY,       '^');
	--index_CREATION_DATE    := INSTR(l_CREATION_DATE,    '^');
	index_LAST_UPDATED_BY  := INSTR(l_LAST_UPDATED_BY,  '^');


	--확인  select @index_DIVISION_ID as '@index_DIVISION_ID';
    IF index_DIVISION_ID > 0 THEN

			-- MSSQL SUBSTRING(s, 0, n) 은 1번째부터 (n-1)글자 반환과 동일 → Oracle SUBSTR(s, 1, n-1)
			v_active_flag := SUBSTR(l_active_flag, 1, index_active_flag - 1);
			l_active_flag := SUBSTR(l_active_flag, LENGTH(v_active_flag || '^') + 1, LENGTH(l_active_flag));

			v_DIVISION_ID := SUBSTR(l_DIVISION_ID, 1, index_DIVISION_ID - 1);
			l_DIVISION_ID := SUBSTR(l_DIVISION_ID, LENGTH(v_DIVISION_ID || '^') + 1, LENGTH(l_DIVISION_ID));

			v_PROJECT_CODE := SUBSTR(l_PROJECT_CODE , 1, index_PROJECT_CODE - 1);
			l_PROJECT_CODE := SUBSTR(l_PROJECT_CODE , LENGTH(v_PROJECT_CODE || '^') + 1, LENGTH(l_PROJECT_CODE ));

			v_SCM_SITE_ID := SUBSTR(l_SCM_SITE_ID, 1, index_SCM_SITE_ID - 1);
			l_SCM_SITE_ID := SUBSTR(l_SCM_SITE_ID, LENGTH(v_SCM_SITE_ID || '^') + 1, LENGTH(l_SCM_SITE_ID));

			v_PLANT_SITE_ID := SUBSTR(l_PLANT_SITE_ID, 1, index_PLANT_SITE_ID - 1);
			l_PLANT_SITE_ID := SUBSTR(l_PLANT_SITE_ID, LENGTH(v_PLANT_SITE_ID || '^') + 1, LENGTH(l_PLANT_SITE_ID));

			v_ITEM_ID := SUBSTR(l_ITEM_ID, 1, index_ITEM_ID - 1);
			l_ITEM_ID := SUBSTR(l_ITEM_ID, LENGTH(v_ITEM_ID || '^') + 1, LENGTH(l_ITEM_ID));

			v_YYYYMMDD := SUBSTR(l_YYYYMMDD, 1, index_YYYYMMDD - 1);
			l_YYYYMMDD := SUBSTR(l_YYYYMMDD, LENGTH(v_YYYYMMDD || '^') + 1, LENGTH(l_YYYYMMDD));

			v_CURRENCY := SUBSTR(l_CURRENCY, 1, index_CURRENCY - 1);
			l_CURRENCY := SUBSTR(l_CURRENCY, LENGTH(v_CURRENCY || '^') + 1, LENGTH(l_CURRENCY));

			v_MEASURE := SUBSTR(l_MEASURE, 1, index_MEASURE - 1);
			l_MEASURE := SUBSTR(l_MEASURE, LENGTH(v_MEASURE || '^') + 1, LENGTH(l_MEASURE));

			v_DOM_EXP := SUBSTR(l_DOM_EXP, 1, index_DOM_EXP - 1);
			l_DOM_EXP := SUBSTR(l_DOM_EXP, LENGTH(v_DOM_EXP || '^') + 1, LENGTH(l_DOM_EXP));

			v_FCST_TYPE := SUBSTR(l_FCST_TYPE, 1, index_FCST_TYPE - 1);
			l_FCST_TYPE := SUBSTR(l_FCST_TYPE, LENGTH(v_FCST_TYPE || '^') + 1, LENGTH(l_FCST_TYPE));

			v_INCOTERMS := SUBSTR(l_INCOTERMS, 1, index_INCOTERMS - 1);
			l_INCOTERMS := SUBSTR(l_INCOTERMS, LENGTH(v_INCOTERMS || '^') + 1, LENGTH(l_INCOTERMS));

			v_PRICE := SUBSTR(l_PRICE, 1, index_PRICE - 1);
			l_PRICE := SUBSTR(l_PRICE, LENGTH(v_PRICE || '^') + 1, LENGTH(l_PRICE));

			v_CREATED_BY := SUBSTR(l_CREATED_BY, 1, index_CREATED_BY - 1);
			l_CREATED_BY := SUBSTR(l_CREATED_BY, LENGTH(v_CREATED_BY || '^') + 1, LENGTH(l_CREATED_BY));

			v_LAST_UPDATED_BY := SUBSTR(l_LAST_UPDATED_BY, 1, index_LAST_UPDATED_BY - 1);
			l_LAST_UPDATED_BY := SUBSTR(l_LAST_UPDATED_BY, LENGTH(v_LAST_UPDATED_BY || '^') + 1, LENGTH(l_LAST_UPDATED_BY));

			--20181005 khsong 공백제거로직추가 (START)
			v_active_flag    	:= rtrim(ltrim(v_active_flag));
			v_DIVISION_ID    	:= NVL(rtrim(ltrim(v_DIVISION_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PROJECT_CODE   	:= NVL(rtrim(ltrim(v_PROJECT_CODE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_SCM_SITE_ID    	:= NVL(rtrim(ltrim(v_SCM_SITE_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PLANT_SITE_ID  	:= NVL(rtrim(ltrim(v_PLANT_SITE_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_ITEM_ID        	:= NVL(rtrim(ltrim(v_ITEM_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_YYYYMMDD       	:= NVL(rtrim(ltrim(v_YYYYMMDD)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_CURRENCY       	:= NVL(rtrim(ltrim(v_CURRENCY)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_MEASURE        	:= NVL(rtrim(ltrim(v_MEASURE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_DOM_EXP        	:= NVL(rtrim(ltrim(v_DOM_EXP)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_FCST_TYPE      	:= NVL(rtrim(ltrim(v_FCST_TYPE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_INCOTERMS      	:= NVL(rtrim(ltrim(v_INCOTERMS)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PRICE          	:= rtrim(ltrim(v_PRICE));
			v_CREATED_BY     	:= rtrim(ltrim(v_CREATED_BY));
			v_LAST_UPDATED_BY	:= rtrim(ltrim(v_LAST_UPDATED_BY));
			--20181005 khsong 공백제거로직추가 (END)

			INSERT INTO GT_DMF0020_RESULTS_MST (
			                         v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,v_PRICE
									,v_CREATED_BY
									,v_CREATION_DATE
									,v_LAST_UPDATED_BY
			) VALUES (
			                         v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,TO_NUMBER(v_PRICE)
									,v_CREATED_BY
									,SYSDATE -- @v_CREATION_DATE
									,v_LAST_UPDATED_BY
			);

    ELSE

			v_DIVISION_ID := l_DIVISION_ID;
			l_DIVISION_ID := NULL;

			--20181005 khsong 공백제거로직추가 (START)
			v_active_flag    	:= rtrim(ltrim(v_active_flag));
			v_DIVISION_ID    	:= NVL(rtrim(ltrim(v_DIVISION_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PROJECT_CODE   	:= NVL(rtrim(ltrim(v_PROJECT_CODE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_SCM_SITE_ID    	:= NVL(rtrim(ltrim(v_SCM_SITE_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PLANT_SITE_ID  	:= NVL(rtrim(ltrim(v_PLANT_SITE_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_ITEM_ID        	:= NVL(rtrim(ltrim(v_ITEM_ID)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_YYYYMMDD       	:= NVL(rtrim(ltrim(v_YYYYMMDD)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_CURRENCY       	:= NVL(rtrim(ltrim(v_CURRENCY)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_MEASURE        	:= NVL(rtrim(ltrim(v_MEASURE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_DOM_EXP        	:= NVL(rtrim(ltrim(v_DOM_EXP)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_FCST_TYPE      	:= NVL(rtrim(ltrim(v_FCST_TYPE)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_INCOTERMS      	:= NVL(rtrim(ltrim(v_INCOTERMS)), '/');   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
			v_PRICE          	:= rtrim(ltrim(v_PRICE));
			v_CREATED_BY     	:= rtrim(ltrim(v_CREATED_BY));
			v_LAST_UPDATED_BY	:= rtrim(ltrim(v_LAST_UPDATED_BY));

			--20181005 khsong 공백제거로직추가 (END)

			INSERT INTO GT_DMF0020_RESULTS_MST (
			                         v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,v_PRICE
									,v_CREATED_BY
									,v_CREATION_DATE
									,v_LAST_UPDATED_BY
			) VALUES (
			                         v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,TO_NUMBER(v_PRICE)
									,v_CREATED_BY
									,SYSDATE --@v_CREATION_DATE
									,v_LAST_UPDATED_BY
			);
    END IF;
END LOOP;
[E20261021-DMF0020SAVECLOB] END-ORIG P4 */

BEGIN

	INSERT INTO GT_DMF0020_EXCH (DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY, EXCHANGE_PRICE)
	SELECT DISTINCT A.DIVISION_ID, A.YYYYMMDD, A.CURRENCY, A.UNIT_CURRENCY, A.EXCHANGE_PRICE
	FROM DM_MST_EXCHANGE_RATE A
	JOIN GT_DMF0020_RESULTS_MST B
		ON A.DIVISION_ID	= B.v_DIVISION_ID
		AND A.YYYYMMDD		= SUBSTR(B.v_YYYYMMDD, 1, 6) || '01'
		AND A.CURRENCY		= 'KRW';

	-- LOC 동일값
		INSERT INTO GT_DMF0020_RESULTS_MST ( v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,v_PRICE
									,v_CREATED_BY
									,v_CREATION_DATE
									,v_LAST_UPDATED_BY)
		SELECT v_active_flag
				,v_DIVISION_ID
				,v_PROJECT_CODE
				,v_SCM_SITE_ID
				,v_PLANT_SITE_ID
				,v_ITEM_ID
				,v_YYYYMMDD
				,v_CURRENCY
				,v_CURRENCY AS v_MEASURE
				,v_DOM_EXP
				,v_FCST_TYPE
				,v_INCOTERMS
				,v_PRICE
				,v_CREATED_BY
				,v_CREATION_DATE
				,v_LAST_UPDATED_BY
		FROM GT_DMF0020_RESULTS_MST A
		WHERE A.v_MEASURE = 'LOC'
		AND A.v_CURRENCY IN('KRW', 'USD');

		-- KRW값 구하기
		INSERT INTO GT_DMF0020_RESULTS_MST ( v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,v_PRICE
									,v_CREATED_BY
									,v_CREATION_DATE
									,v_LAST_UPDATED_BY)
		SELECT v_active_flag
				,v_DIVISION_ID
				,v_PROJECT_CODE
				,v_SCM_SITE_ID
				,v_PLANT_SITE_ID
				,v_ITEM_ID
				,v_YYYYMMDD
				,v_CURRENCY
				,'KRW' AS v_MEASURE
				,v_DOM_EXP
				,v_FCST_TYPE
				,v_INCOTERMS
				--[E20260930-DMF0020FXZERO] 원문: ,ROUND(A.v_PRICE * B.EXCHANGE_PRICE, 3)
				,ROUND(A.v_PRICE * NVL(B.EXCHANGE_PRICE, 0), 3)   -- 환율 없으면 KRW 0
				,v_CREATED_BY
				,v_CREATION_DATE
				,v_LAST_UPDATED_BY
		FROM GT_DMF0020_RESULTS_MST A
		--[E20260930-DMF0020FXZERO] 원문: JOIN GT_DMF0020_EXCH B
		LEFT JOIN GT_DMF0020_EXCH B   -- 환율 없는 달도 KRW 행 생성
		ON B.UNIT_CURRENCY = A.v_CURRENCY
		AND B.YYYYMMDD = SUBSTR(A.v_YYYYMMDD, 1, 6) || '01'
		WHERE A.v_MEASURE = 'LOC'
		AND A.v_CURRENCY <> 'KRW';

		-- USD값 구하기
		INSERT INTO GT_DMF0020_RESULTS_MST ( v_active_flag
									,v_DIVISION_ID
									,v_PROJECT_CODE
									,v_SCM_SITE_ID
									,v_PLANT_SITE_ID
									,v_ITEM_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_MEASURE
									,v_DOM_EXP
									,v_FCST_TYPE
									,v_INCOTERMS
									,v_PRICE
									,v_CREATED_BY
									,v_CREATION_DATE
									,v_LAST_UPDATED_BY)
		SELECT  v_active_flag
				,v_DIVISION_ID
				,v_PROJECT_CODE
				,v_SCM_SITE_ID
				,v_PLANT_SITE_ID
				,v_ITEM_ID
				,v_YYYYMMDD
				,v_CURRENCY
				,'USD' AS v_MEASURE
				,v_DOM_EXP
				,v_FCST_TYPE
				,v_INCOTERMS
				--[E20260930-DMF0020FXZERO] 원문: ,ROUND(A.v_PRICE / B.EXCHANGE_PRICE, 3)
				,CASE WHEN NVL(B.EXCHANGE_PRICE, 0) = 0 THEN 0 ELSE ROUND(A.v_PRICE / B.EXCHANGE_PRICE, 3) END   -- USD 환율 없으면 0
				,v_CREATED_BY
				,v_CREATION_DATE
				,v_LAST_UPDATED_BY
		FROM GT_DMF0020_RESULTS_MST A
		--[E20260930-DMF0020FXZERO] 원문: JOIN GT_DMF0020_EXCH B
		LEFT JOIN GT_DMF0020_EXCH B   -- 환율 없는 달도 USD 행 생성
		ON B.UNIT_CURRENCY = 'USD'
		AND B.YYYYMMDD = SUBSTR(A.v_YYYYMMDD, 1, 6) || '01'
		WHERE A.v_MEASURE = 'KRW'
		AND A.v_CURRENCY <> 'USD';
END;

	--###############################################   #results_MST 테이블에 split후 insert (END)
	       -- PROJECT_CODE 잘못들어왔을때 강제 에러발생시킴 start -----------------------------------------------
		   DECLARE
		       v_chk_cnt PLS_INTEGER;
		   BEGIN
		   IF v_DIVISION_ID <> '40' THEN

			   SELECT count(1) INTO v_chk_cnt
			     FROM GT_DMF0020_RESULTS_MST R
			    WHERE ( SELECT count(1) FROM scm_mst_project WHERE project_code = R.v_PROJECT_CODE ) = 0;

			   IF v_chk_cnt > 0 THEN
				   v_log_type := 'INVALID';
				   v_result_message := '['|| v_PROJECT_CODE ||']'|| ' Invalid Project Code !';
				   RAISE e_invalid_data;
			   END IF;


			   SELECT count(1) INTO v_chk_cnt
			     FROM GT_DMF0020_RESULTS_MST R
			    WHERE ( SELECT count(1) FROM SCM_MST_ITEM_SN WHERE ITEM_ID = R.v_ITEM_ID ) = 0;

			   IF v_chk_cnt > 0 THEN
				   v_log_type := 'INVALID';
				   v_result_message := '['|| v_ITEM_ID ||']'|| ' Invalid Item ID !';
				   RAISE e_invalid_data;
			   END IF;

				-- 20180814 KHSONG Invalid Site Item validation 추가
				valid_item_id := NULL;

		----------------------------------------------------------------------------------------------------------◎◎◎◎
			SELECT count(1) INTO v_chk_cnt
			  FROM GT_DMF0020_RESULTS_MST
			 WHERE v_division_id IN ('81','40');  -- 자동차,소형인경우

			IF v_chk_cnt > 0 THEN

					BEGIN
						SELECT A.v_item_id INTO valid_item_id
							FROM GT_DMF0020_RESULTS_MST A
							WHERE 1=1
							AND NOT EXISTS (SELECT  ITEM.division_id
												FROM scm_mst_site_item ITEM
													,DM_MST_ITEM_SINGLE_V SN
												where 1=1
 													and ITEM.division_id   = A.v_division_id
													and ITEM.PROJECT_CODE  = A.v_project_code
													and ITEM.scm_site_id   = A.v_scm_site_id
													and ITEM.ITEM_ID       = A.v_ITEM_ID
													and ITEM.division_id   = SN.division_id
													and ITEM.ITEM_ID       = SN.ITEM_ID
													and SN.ACTIVE_FLAG	   = 'Y'
													and ITEM.VALID_YN	   = 'Y'
													and ITEM.division_id IN ('81','40')
											  )
								AND A.v_division_id IN ('81','40')
								AND ROWNUM = 1;
					EXCEPTION
						WHEN NO_DATA_FOUND THEN
							valid_item_id := NULL;
					END;
						-------------------------------------------------------------------◎◎◎◎
						IF valid_item_id IS NOT NULL THEN
								v_log_type := 'INVALID';
								v_result_message := '['|| valid_item_id ||']'|| ' Invalid Site Item ID !';
								v_description := '['|| valid_item_id ||']'|| ' Invalid Site Item ID !';
								RAISE e_invalid_data;
						END IF;
						-------------------------------------------------------------------◎◎◎◎
			END IF;
				----------------------------------------------------------------------------------◎◎◎◎


		   END IF;
		   END;
	       -- PROJECT_CODE 잘못들어왔을때 강제 에러발생시킴 end  -----------------------------------------------


--===================================================================================== #results_MST 테이블에 split후 insert end

--  SELECT * FROM #results_MST;  -- 확인용
--===================================================================================== delete start
BEGIN
		   -- DELETE COUNT 확인
		   SELECT COUNT(DIVISION_ID) INTO n_delete_count
		     FROM SCM_MST_FUTURE_PRICE TGT
		    WHERE (
							SELECT count(1)
							  FROM GT_DMF0020_RESULTS_MST
							 where v_active_flag      = 'D'
							   and TGT.DIVISION_ID    =   v_DIVISION_ID
							   AND TGT.PROJECT_CODE   =   v_PROJECT_CODE
							   AND TGT.SCM_SITE_ID    =   v_SCM_SITE_ID
							   AND TGT.PLANT_SITE_ID  =   v_PLANT_SITE_ID
							   AND TGT.ITEM_ID        =   v_ITEM_ID
							   AND TGT.YYYYMMDD       =   v_YYYYMMDD
							   --AND TGT.CURRENCY       =   v_CURRENCY
							   AND TGT.MEASURE        =   v_MEASURE
							   AND TGT.DOM_EXP        =   v_DOM_EXP
							   AND TGT.FCST_TYPE      =   v_FCST_TYPE
							   AND TGT.INCOTERMS      =   v_INCOTERMS
						  ) > 0;

		   --  select * from #results_MST
		   DELETE
           FROM SCM_MST_FUTURE_PRICE TGT
           WHERE (
                    SELECT count(1)
					  FROM GT_DMF0020_RESULTS_MST
					 where v_active_flag      = 'D'
                       and TGT.DIVISION_ID    =   v_DIVISION_ID
                       AND TGT.PROJECT_CODE   =   v_PROJECT_CODE
                       AND TGT.SCM_SITE_ID    =   v_SCM_SITE_ID
                       AND TGT.PLANT_SITE_ID  =   v_PLANT_SITE_ID
                       AND TGT.ITEM_ID        =   v_ITEM_ID
                       AND TGT.YYYYMMDD       =   v_YYYYMMDD
                       --AND TGT.CURRENCY       =   v_CURRENCY
                       AND TGT.MEASURE        =   v_MEASURE
                       AND TGT.DOM_EXP        =   v_DOM_EXP
                       AND TGT.FCST_TYPE      =   v_FCST_TYPE
                       AND TGT.INCOTERMS      =   v_INCOTERMS
				  ) > 0;
END;
--===================================================================================== delete end


--===================================================================================== update, insert start
-- 20180718  KHSONG  기존 MERGE - INTO 구조에서 오류발견되어 DELETE - INSERT 구조로 변경함 (START)
BEGIN
		   -- INSERT COUNT 확인
		   SELECT count(v_DIVISION_ID) INTO n_insert_count
		    		FROM GT_DMF0020_RESULTS_MST
						where v_active_flag      <> 'D';

		   -- INSERT전 동일대상 delete 수행
		   DELETE
           FROM SCM_MST_FUTURE_PRICE TGT
           WHERE (
                    SELECT count(1)
					  FROM GT_DMF0020_RESULTS_MST
					 where v_active_flag      <> 'D'
                       and TGT.DIVISION_ID    =   v_DIVISION_ID
                       AND TGT.PROJECT_CODE   =   v_PROJECT_CODE
                       AND TGT.SCM_SITE_ID    =   v_SCM_SITE_ID
                       AND TGT.PLANT_SITE_ID  =   v_PLANT_SITE_ID
                       AND TGT.ITEM_ID        =   v_ITEM_ID
                       AND TGT.YYYYMMDD       =   v_YYYYMMDD
                       --AND TGT.CURRENCY       =   v_CURRENCY
                       AND TGT.MEASURE        =   v_MEASURE
                       AND TGT.DOM_EXP        =   v_DOM_EXP
                       AND TGT.FCST_TYPE      =   v_FCST_TYPE
                       AND TGT.INCOTERMS      =   v_INCOTERMS
				  ) > 0;

		   -- INSERT 수행
			INSERT INTO SCM_MST_FUTURE_PRICE
					( DIVISION_ID
					,PROJECT_CODE
					,SCM_SITE_ID
					,PLANT_SITE_ID
					,ITEM_ID
					,YYYYMMDD
					,CURRENCY
					,MEASURE
					,DOM_EXP
					,FCST_TYPE
					,INCOTERMS
					,PRICE
					,CREATED_BY
					,CREATION_DATE
					,LAST_UPDATED_BY
					,LAST_UPDATE_DATE
				    )
			SELECT   NVL(V_DIVISION_ID, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_PROJECT_CODE, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_SCM_SITE_ID, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_PLANT_SITE_ID, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_ITEM_ID, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_YYYYMMDD, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_CURRENCY, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_MEASURE, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_DOM_EXP, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_FCST_TYPE, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,NVL(V_INCOTERMS, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
					,cast(V_PRICE as NUMBER(20,10))
					,V_CREATED_BY
					,SYSDATE
					,V_LAST_UPDATED_BY
					,SYSDATE
				FROM GT_DMF0020_RESULTS_MST
					where v_active_flag    <> 'D';

							INSERT INTO  SCM_MST_FUTURE_PRICE_H
									   ( DIVISION_ID
										,HISTORY_SEQ
										,PROJECT_CODE
										,SCM_SITE_ID
										,PLANT_SITE_ID
										,ITEM_ID
										,YYYYMMDD
										,CURRENCY
										,MEASURE
										,DOM_EXP
										,FCST_TYPE
										,INCOTERMS
										,PRICE
										,CREATED_BY
										,CREATION_DATE
										,LAST_UPDATED_BY
										,LAST_UPDATE_DATE
									  )
								SELECT
										 v_DIVISION_ID
										,SEQ1_SCM_MST_FUTURE_PRICE_H.NEXTVAL
										,v_PROJECT_CODE
										,v_SCM_SITE_ID
										,v_PLANT_SITE_ID
										,v_ITEM_ID
										,v_YYYYMMDD
										,v_CURRENCY
										,v_MEASURE
										,v_DOM_EXP
										,v_FCST_TYPE
										,v_INCOTERMS
										,v_PRICE
										,v_CREATED_BY
										,SYSDATE
										,v_LAST_UPDATED_BY
										,SYSDATE
								 FROM  GT_DMF0020_RESULTS_MST  WHERE v_active_flag <> 'D';   -- DELETE값이 아닌경우만

						--------------------------------------------------------------------------------------  20180510 SKH ADD START
                        INSERT INTO GT_DMF0020_RESULTS
									(v_DIVISION_ID
								    ,v_PROJECT_CODE
								    ,v_SCM_SITE_ID
								    ,v_ITEM_ID
								    ,v_DOM_EXP
								    ,v_FCST_TYPE
								    ,v_INCOTERMS
								    ,v_MEASURE
								    ,v_PLANT_SITE_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_PRICE
									,v_CREATED_BY
									)

						SELECT       v_DIVISION_ID
								    ,v_PROJECT_CODE
								    ,v_SCM_SITE_ID
								    ,v_ITEM_ID
								    ,v_DOM_EXP
								    ,v_FCST_TYPE
								    ,v_INCOTERMS
								    ,v_MEASURE
								    ,v_PLANT_SITE_ID
									,v_YYYYMMDD
									,v_CURRENCY
									,v_PRICE
									,v_CREATED_BY
						  FROM  GT_DMF0020_RESULTS_MST  WHERE v_active_flag <> 'D';   -- DELETE값이 아닌경우만

						-- Procedure 호출 #results 테이블의 데이터를 전달하여 처리함
						P_PR_DM_ANL_SALES_PLAN_AMT_CREATE_LOCAL_KRW_SINGLE;
						--------------------------------------------------------------------------------------  20180510 SKH ADD END

END;
--===================================================================================== update, insert end

  	-- 트랜잭션 (COMMIT)
        COMMIT;  -- sss
	--------------------------------------------------------------------------------------------
		EXCEPTION
			WHEN e_invalid_data THEN
				--------------------------------------------------------------
				--  	err_rtn:
				IF v_log_type = 'INVALID' THEN
						ROLLBACK TO SAVEPOINT SCM_MST_FUTURE_PRICE_ALL;
						v_log_message := '########## END of procedure @@@##########';
						v_description := 'delete_count: '|| TO_CHAR(n_delete_count) || ' / insert_count: ' || TO_CHAR(n_insert_count);
						d_event_date := SYSDATE;
						PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);
				END IF;
				--------------------------------------------------------------
			WHEN OTHERS THEN
				--------------------------------------------------------------
				--[C20200909-000203] LOG 표준화 적용
				-- 트랜잭션 (END)
				ROLLBACK TO SAVEPOINT SCM_MST_FUTURE_PRICE_ALL;  -- sss

				v_log_type := 'ERROR';
				v_log_message := SUBSTR(SQLERRM, 1, 1000);
				v_description := 'ERROR_LINE : ' || TO_CHAR($$PLSQL_LINE);
				d_event_date := SYSDATE;

				v_result_message := '[' || TO_CHAR(SQLCODE) || ']' || SQLERRM;  /*-- 에러메시지 DISPLAY --*/

				PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);
				--------------------------------------------------------------
	--------------------------------------------------------------------------------------------
		END;
	--------------------------------------------------------------------------------------------

	-- 수행결과 성공여부 DISPLAY
    IF v_log_message IS NULL THEN
		v_result_message := 'success';

	END IF;

    -- 종료 LOG
    v_log_type := 'END';
    v_log_message := '########## END of procedure @@@##########';
    v_description := 'delete_count: '|| TO_CHAR(n_delete_count) || ' / insert_count: ' || TO_CHAR(n_insert_count);
    d_event_date := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

	-- 결과셋 반환 (MSSQL SELECT 결과셋 → SYS_REFCURSOR OUT)
	OPEN p_result_cursor FOR
		SELECT v_result_message AS RESULT_MSG FROM DUAL;

END P_DMF0020_SAVE_SCM_MST_FUTURE_PRICE_POPUP;