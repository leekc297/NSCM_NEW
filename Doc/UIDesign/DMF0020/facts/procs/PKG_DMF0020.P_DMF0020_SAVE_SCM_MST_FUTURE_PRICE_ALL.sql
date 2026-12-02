PROCEDURE P_DMF0020_SAVE_SCM_MST_FUTURE_PRICE_ALL
(
    P_ACTIVE_FLAG       IN  CLOB,
    P_DIVISION_ID       IN  CLOB,
    P_PROJECT_CODE      IN  CLOB,
    P_SCM_SITE_ID       IN  CLOB,
    P_PLANT_SITE_ID     IN  CLOB,
    P_ITEM_ID           IN  CLOB,
    P_YYYYMMDD          IN  CLOB,
    P_CURRENCY          IN  CLOB,
    P_MEASURE           IN  CLOB,
    P_DOM_EXP           IN  CLOB,
    P_FCST_TYPE         IN  CLOB,
    P_INCOTERMS         IN  CLOB,
    P_PRICE             IN  CLOB,
    P_CREATED_BY        IN  CLOB,
    P_CREATION_DATE     IN  CLOB,
    P_LAST_UPDATED_BY   IN  CLOB,
    P_ROWNUM            IN  CLOB,                 --[PJ20200138] RowNum 추가
    O_RC1               OUT SYS_REFCURSOR,        -- Range Rate 위반 결과셋
    O_RESULT_CURSOR     OUT SYS_REFCURSOR         -- 작업결과 (항상 마지막)
)
    IS
    -- 로깅 표준 변수
    V_PROGRAM_NAME    VARCHAR2(150 CHAR);
    V_LOG_TYPE        VARCHAR2(30  CHAR);
    N_LOG_COUNT       NUMBER(10) := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500  CHAR);
    D_EVENT_DATE      DATE;
    V_SQL_CODE        VARCHAR2(30  CHAR);
    V_SQL_ERRMSG      VARCHAR2(4000 CHAR);
    V_BACKTRACE       VARCHAR2(4000 CHAR);
    V_PROC_INPUT      CLOB;

    -- 카운터
    N_DELETE_COUNT    NUMBER(10) := 0;
    N_INSERT_COUNT    NUMBER(10) := 0;

    -- Validation 변수
    V_FIRST_DIVISION  VARCHAR2(30  CHAR);
    V_INVALID_CHK     NUMBER(10);
    V_VALID_ITEM_ID   VARCHAR2(50  CHAR);
    V_INVALID_SITE    VARCHAR2(200 CHAR);
    V_INVALID_DUP     VARCHAR2(200 CHAR);
    V_INVALID_DUP_DATA VARCHAR2(200 CHAR);
    N_DFLAG_CHK       NUMBER(10) := 0;
    --[E20261021-DMF0020SAVECLOB] BEGIN-NEW A2 : '^' 페이로드 선형 분할용 컬렉션·함수 (IN CLOB 수신 · 32,767B 한도 해제 · O(N^2) 분할 제거)
    TYPE T_TOK IS TABLE OF VARCHAR2(4000);
    T_ACTIVE_FLAG       T_TOK;
    T_DIVISION_ID       T_TOK;
    T_PROJECT_CODE      T_TOK;
    T_SCM_SITE_ID       T_TOK;
    T_PLANT_SITE_ID     T_TOK;
    T_ITEM_ID           T_TOK;
    T_YYYYMMDD          T_TOK;
    T_CURRENCY          T_TOK;
    T_MEASURE           T_TOK;
    T_DOM_EXP           T_TOK;
    T_FCST_TYPE         T_TOK;
    T_INCOTERMS         T_TOK;
    T_PRICE             T_TOK;
    T_CREATED_BY        T_TOK;
    T_LAST_UPDATED_BY   T_TOK;
    T_ROWNUM            T_TOK;
    V_ROW_CNT         PLS_INTEGER := 0;
    FUNCTION F_SPLIT_CARET(P_SRC IN CLOB) RETURN T_TOK IS
        --[E20261021-DMF0020SAVECLOB] CLOB '^' 선형 분할: 7,000자 조각(UTF-8 최대 28,000B)을 VARCHAR2 버퍼로 읽어 바이트 위치 이동(INSTRB/SUBSTRB)으로 토큰화.
        --  '^'(0x5E)는 UTF-8 다바이트 문자 안에 나타나지 않고 조각은 문자 단위로 잘라 분절이 없다. 토큰 수 = '^' 수 + 1 (빈값 보존), NULL → 1개(NULL).
        --  사내 실측 2026-10-21: 200,000 토큰(1.4MB) 0.1초 (문자 단위 INSTR 는 UTF-8 오프셋 재계산으로 24초).
        V_OUT   T_TOK := T_TOK();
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
    END F_SPLIT_CARET;
    PROCEDURE PAD_TOKENS(P_T IN OUT NOCOPY T_TOK, P_N IN PLS_INTEGER) IS
    BEGIN
        WHILE P_T.COUNT < P_N LOOP P_T.EXTEND; END LOOP;   --[E20261021-DMF0020SAVECLOB] 토큰이 모자란 컬럼은 NULL (원문: LEVEL 초과 = NULL / INSTR = 0 → NULL)
    END PAD_TOKENS;
    --[E20261021-DMF0020SAVECLOB] END-NEW A2
BEGIN
    -- 프로그램명 자동 기록
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    ELSE
        V_PROGRAM_NAME := $$PLSQL_UNIT;
    END IF;

    -- 시작 LOG (START)
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure @@@##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN
        SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
    END;
    V_LOG_MESSAGE := NULL;  -- <- 변수 재사용을 위하여 초기화

    -- GTT 초기화 (시작 시점, 일반 테이블 DML 없음 → TRUNCATE 사용 가능)
    DELETE FROM SCM_MGR.GT_FCSV_RESULTS_MST;
    -- DELETE FROM SCM_MGR.GT_FCSV_RESULTS;
    DELETE FROM SCM_MGR.GT_DMF0020_RESULTS;

    --===================================================================================== GT_FCSV_RESULTS_MST 테이블에 split후 insert start
    -- '^' 구분자로 모든 입력 파라미터를 일괄 파싱하여 GTT에 적재
    -- (MSSQL의 WHILE LEN(@p_DIVISION_ID) > 0 PATINDEX 루프를 SET 단위로 변환)
    --*[2026-09-07] POJ 배열 길이가 달라도 값이 밀리지 않는다 — 빈 자리는 NULL 로 나오고
    --   수량·행번호는 아래 NVL(...,0), 문자 컬럼은 아래 SELECT 의 NVL(...,'/') 가 받는다(2026.10.13 POJ).

    --[E20261021-DMF0020SAVECLOB] BEGIN-NEW A3 : '^' 페이로드 선형 분할 + FORALL 적재 (원문 REGEXP_SUBSTR … CONNECT BY LEVEL 블록은 아래 ORIG 주석에 보존)
    --  사유: 원문은 LEVEL 마다 문자열 처음부터 재스캔(O(N^2)) + IN VARCHAR2 32,767B 한도 — 사내 실측 300행 13초 · 1,700행 10분 초과(PGA 폭주) · 3,000행 바인드 오류.
    --  동치: 토큰 수 = '^' 수 + 1(빈값 보존) · 각 토큰 TRIM · 짧은 컬럼 NULL 패딩(원문 LEVEL 초과 = NULL) · P_DIVISION_ID NULL = 0행(원문 REGEXP_COUNT(NULL) = NULL) · 식은 원문 SELECT 그대로.
    T_ACTIVE_FLAG       := F_SPLIT_CARET(P_ACTIVE_FLAG);
    T_DIVISION_ID       := F_SPLIT_CARET(P_DIVISION_ID);
    T_PROJECT_CODE      := F_SPLIT_CARET(P_PROJECT_CODE);
    T_SCM_SITE_ID       := F_SPLIT_CARET(P_SCM_SITE_ID);
    T_PLANT_SITE_ID     := F_SPLIT_CARET(P_PLANT_SITE_ID);
    T_ITEM_ID           := F_SPLIT_CARET(P_ITEM_ID);
    T_YYYYMMDD          := F_SPLIT_CARET(P_YYYYMMDD);
    T_CURRENCY          := F_SPLIT_CARET(P_CURRENCY);
    T_MEASURE           := F_SPLIT_CARET(P_MEASURE);
    T_DOM_EXP           := F_SPLIT_CARET(P_DOM_EXP);
    T_FCST_TYPE         := F_SPLIT_CARET(P_FCST_TYPE);
    T_INCOTERMS         := F_SPLIT_CARET(P_INCOTERMS);
    T_PRICE             := F_SPLIT_CARET(P_PRICE);
    T_CREATED_BY        := F_SPLIT_CARET(P_CREATED_BY);
    T_LAST_UPDATED_BY   := F_SPLIT_CARET(P_LAST_UPDATED_BY);
    T_ROWNUM            := F_SPLIT_CARET(P_ROWNUM);
    V_ROW_CNT := CASE WHEN P_DIVISION_ID IS NULL THEN 0 ELSE T_DIVISION_ID.COUNT END;
    PAD_TOKENS(T_ACTIVE_FLAG, V_ROW_CNT);
    PAD_TOKENS(T_PROJECT_CODE, V_ROW_CNT);
    PAD_TOKENS(T_SCM_SITE_ID, V_ROW_CNT);
    PAD_TOKENS(T_PLANT_SITE_ID, V_ROW_CNT);
    PAD_TOKENS(T_ITEM_ID, V_ROW_CNT);
    PAD_TOKENS(T_YYYYMMDD, V_ROW_CNT);
    PAD_TOKENS(T_CURRENCY, V_ROW_CNT);
    PAD_TOKENS(T_MEASURE, V_ROW_CNT);
    PAD_TOKENS(T_DOM_EXP, V_ROW_CNT);
    PAD_TOKENS(T_FCST_TYPE, V_ROW_CNT);
    PAD_TOKENS(T_INCOTERMS, V_ROW_CNT);
    PAD_TOKENS(T_PRICE, V_ROW_CNT);
    PAD_TOKENS(T_CREATED_BY, V_ROW_CNT);
    PAD_TOKENS(T_LAST_UPDATED_BY, V_ROW_CNT);
    PAD_TOKENS(T_ROWNUM, V_ROW_CNT);
    IF V_ROW_CNT > 0 THEN
        FORALL I IN 1 .. V_ROW_CNT
            INSERT INTO SCM_MGR.GT_FCSV_RESULTS_MST
            (
                 V_ACTIVE_FLAG
                ,V_DIVISION_ID
                ,V_PROJECT_CODE
                ,V_SCM_SITE_ID
                ,V_PLANT_SITE_ID
                ,V_ITEM_ID
                ,V_YYYYMMDD
                ,V_CURRENCY
                ,V_MEASURE
                ,V_DOM_EXP
                ,V_FCST_TYPE
                ,V_INCOTERMS
                ,V_PRICE
                ,V_CREATED_BY
                ,V_CREATION_DATE
                ,V_LAST_UPDATED_BY
                ,V_ROWNUM
            )
            VALUES
            (
                 TRIM(T_ACTIVE_FLAG(I))
                ,NVL(TRIM(T_DIVISION_ID(I)), '/')   -- 2026.10.13 POJ 빈값 대체값 '/' (원문 동일)
                ,NVL(TRIM(T_PROJECT_CODE(I)), '/')
                ,NVL(TRIM(T_SCM_SITE_ID(I)), '/')
                ,NVL(TRIM(T_PLANT_SITE_ID(I)), '/')
                -- [E20250522-001188] ITEM 제어문자(CR/LF/TAB/공백) 제거 (원문 동일)
                ,NVL(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(T_ITEM_ID(I)), CHR(13), ''), CHR(10), ''), CHR(9), ''), ' ', ''), '/')
                ,NVL(TRIM(T_YYYYMMDD(I)), '/')
                ,NVL(TRIM(T_CURRENCY(I)), '/')
                ,NVL(TRIM(T_MEASURE(I)), '/')
                ,NVL(TRIM(T_DOM_EXP(I)), '/')
                ,NVL(TRIM(T_FCST_TYPE(I)), '/')
                ,NVL(TRIM(T_INCOTERMS(I)), '/')
                ,NVL(TO_NUMBER(TRIM(T_PRICE(I)) DEFAULT 0 ON CONVERSION ERROR), 0)   --*[2026-09-07] POJ 빈 값은 0 (원문 동일)
                ,TRIM(T_CREATED_BY(I))
                ,SYSDATE                                                          -- @v_CREATION_DATE 대신 GETDATE() (원문 동일)
                ,TRIM(T_LAST_UPDATED_BY(I))
                ,NVL(TO_NUMBER(TRIM(T_ROWNUM(I)) DEFAULT 0 ON CONVERSION ERROR), 0)   --[PJ20200138] RowNum (원문 동일)
            );
    END IF;
    --[E20261021-DMF0020SAVECLOB] END-NEW A3
    /*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG A3
    INSERT INTO SCM_MGR.GT_FCSV_RESULTS_MST
    (
         V_ACTIVE_FLAG
        ,V_DIVISION_ID
        ,V_PROJECT_CODE
        ,V_SCM_SITE_ID
        ,V_PLANT_SITE_ID
        ,V_ITEM_ID
        ,V_YYYYMMDD
        ,V_CURRENCY
        ,V_MEASURE
        ,V_DOM_EXP
        ,V_FCST_TYPE
        ,V_INCOTERMS
        ,V_PRICE
        ,V_CREATED_BY
        ,V_CREATION_DATE
        ,V_LAST_UPDATED_BY
        ,V_ROWNUM
    )
    WITH SPLIT_DATA AS
    (
        SELECT  LEVEL AS LV
               -- ,TRIM(REGEXP_SUBSTR(P_ACTIVE_FLAG     , '[^\^]+', 1, LEVEL)) AS V_ACTIVE_FLAG   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_DIVISION_ID     , '[^\^]+', 1, LEVEL)) AS V_DIVISION_ID   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_PROJECT_CODE    , '[^\^]+', 1, LEVEL)) AS V_PROJECT_CODE   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_SCM_SITE_ID     , '[^\^]+', 1, LEVEL)) AS V_SCM_SITE_ID   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_PLANT_SITE_ID   , '[^\^]+', 1, LEVEL)) AS V_PLANT_SITE_ID   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_ITEM_ID         , '[^\^]+', 1, LEVEL)) AS V_ITEM_ID_RAW   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_YYYYMMDD        , '[^\^]+', 1, LEVEL)) AS V_YYYYMMDD   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_CURRENCY        , '[^\^]+', 1, LEVEL)) AS V_CURRENCY   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_MEASURE         , '[^\^]+', 1, LEVEL)) AS V_MEASURE   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_DOM_EXP         , '[^\^]+', 1, LEVEL)) AS V_DOM_EXP   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_FCST_TYPE       , '[^\^]+', 1, LEVEL)) AS V_FCST_TYPE   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_INCOTERMS       , '[^\^]+', 1, LEVEL)) AS V_INCOTERMS   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_PRICE           , '[^\^]+', 1, LEVEL)) AS V_PRICE   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_CREATED_BY      , '[^\^]+', 1, LEVEL)) AS V_CREATED_BY   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_LAST_UPDATED_BY , '[^\^]+', 1, LEVEL)) AS V_LAST_UPDATED_BY   --*[2026-09-07] POJ 원본
               -- ,TRIM(REGEXP_SUBSTR(P_ROWNUM          , '[^\^]+', 1, LEVEL)) AS V_ROWNUM   --*[2026-09-07] POJ 원본
               ,TRIM(REGEXP_SUBSTR(P_ACTIVE_FLAG, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_ACTIVE_FLAG   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_DIVISION_ID, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_DIVISION_ID   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_PROJECT_CODE, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_PROJECT_CODE   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_SCM_SITE_ID, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_SCM_SITE_ID   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_PLANT_SITE_ID, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_PLANT_SITE_ID   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_ITEM_ID, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_ITEM_ID_RAW   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_YYYYMMDD, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_YYYYMMDD   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_CURRENCY, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_CURRENCY   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_MEASURE, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_MEASURE   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_DOM_EXP, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_DOM_EXP   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_FCST_TYPE, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_FCST_TYPE   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_INCOTERMS, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_INCOTERMS   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_PRICE, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_PRICE   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_CREATED_BY, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_CREATED_BY   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_LAST_UPDATED_BY, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_LAST_UPDATED_BY   --*[2026-09-07] POJ 빈값 보존형 split 적용
               ,TRIM(REGEXP_SUBSTR(P_ROWNUM, '(.*?)(\^|$)', 1, LEVEL, NULL, 1)) AS V_ROWNUM   --*[2026-09-07] POJ 빈값 보존형 split 적용
        FROM   DUAL
        -- CONNECT BY REGEXP_SUBSTR(P_DIVISION_ID, '[^\^]+', 1, LEVEL) IS NOT NULL   --*[2026-09-07] POJ 원본
        CONNECT BY LEVEL <= REGEXP_COUNT(P_DIVISION_ID, '\^') + 1   --*[2026-09-07] POJ 빈값 보존형 split 적용
    )
    SELECT
         V_ACTIVE_FLAG
        ,NVL(V_DIVISION_ID, '/') AS V_DIVISION_ID   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_PROJECT_CODE, '/') AS V_PROJECT_CODE   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_SCM_SITE_ID, '/') AS V_SCM_SITE_ID   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_PLANT_SITE_ID, '/') AS V_PLANT_SITE_ID   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        -- [E20250522-001188]_TRIM 처리를 했음에도 지워지지 않는 데이터가 존재하는 것 확인하여 ITEM에 추가처리
        -- 1).RTRIM / 2).LTRIM / 3).CHR(13): Carriage return / 4).CHR(10): Line feed / 5).CHR(9): TAB / 6).' '공백을 ''
        ,NVL(REPLACE(REPLACE(REPLACE(REPLACE(TRIM(V_ITEM_ID_RAW), CHR(13), ''), CHR(10), ''), CHR(9), ''), ' ', ''), '/') AS V_ITEM_ID   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_YYYYMMDD, '/') AS V_YYYYMMDD   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_CURRENCY, '/') AS V_CURRENCY   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_MEASURE, '/') AS V_MEASURE   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_DOM_EXP, '/') AS V_DOM_EXP   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_FCST_TYPE, '/') AS V_FCST_TYPE   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        ,NVL(V_INCOTERMS, '/') AS V_INCOTERMS   -- 2026.10.13 POJ 빈값 대체값 '/'(AS-IS rtrim(ltrim()) 빈 문자 · NOT NULL 키)
        -- ,TO_NUMBER(V_PRICE DEFAULT 0 ON CONVERSION ERROR)   --*[2026-09-07] POJ 원본
        ,NVL(TO_NUMBER(V_PRICE DEFAULT 0 ON CONVERSION ERROR), 0)   --*[2026-09-07] POJ AS-IS 파리티 — 빈 값은 0 (MSSQL 은 NUMERIC NOT NULL 이라 '' → 0)
        ,V_CREATED_BY
        ,SYSDATE                                              -- @v_CREATION_DATE 대신 GETDATE()
        ,V_LAST_UPDATED_BY
        -- ,TO_NUMBER(V_ROWNUM DEFAULT 0 ON CONVERSION ERROR)    --[PJ20200138] RowNum 추가   --*[2026-09-07] POJ 원본
        ,NVL(TO_NUMBER(V_ROWNUM DEFAULT 0 ON CONVERSION ERROR), 0)    --[PJ20200138] RowNum 추가   --*[2026-09-07] POJ AS-IS 파리티 — 빈 값은 0 (MSSQL 은 NUMERIC NOT NULL 이라 '' → 0)
    FROM   SPLIT_DATA;
    [E20261021-DMF0020SAVECLOB] END-ORIG A3 */

    -- GTT 통계 수집 (1000건 이상 + JOIN/UPDATE 사용 → 조건 충족)
    DBMS_STATS.SET_TABLE_PREFS('SCM_MGR', 'GT_FCSV_RESULTS_MST', 'GLOBAL_TEMP_TABLE_STATS', 'SESSION');
    DBMS_STATS.GATHER_TABLE_STATS(
        OWNNAME          => 'SCM_MGR',
        TABNAME          => 'GT_FCSV_RESULTS_MST',
        ESTIMATE_PERCENT => DBMS_STATS.AUTO_SAMPLE_SIZE,
        METHOD_OPT       => 'FOR ALL COLUMNS SIZE 1'
    );

    --[PJ2025-50017] 소형사업부 편집 제외 Validation 추가
    BEGIN
        SELECT V_DIVISION_ID
        INTO   V_FIRST_DIVISION
        FROM   SCM_MGR.GT_FCSV_RESULTS_MST
        WHERE  ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_FIRST_DIVISION := NULL;
    END;

    IF V_FIRST_DIVISION = '40' THEN
        V_LOG_TYPE    := 'INVALID';
        V_LOG_MESSAGE := '########## END of procedure @@@##########';
        V_DESCRIPTION := '해당 사업부 편집은 Demand - Demand Plan - FcstPrice MGMT 에서 할 수 있습니다.';
        D_EVENT_DATE  := SYSDATE;
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
        END;

        OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
        OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
        RETURN;
    END IF;

    --[E20250113-000150]_[공급/생산 SCM PI팀] Sales Price화면 Edit시 Currency 수정기능 추가 START
    -- 원본 MSSQL의 UPDATE #results_MST FROM ... JOIN T 구문은 외부 alias A와 서브쿼리 T가
    -- 모두 LOC 행에 매칭되어 A.v_CURRENCY = T.v_CURRENCY 가 되므로
    -- WHERE A.v_CURRENCY <> T.v_CURRENCY 조건이 항상 False 가 되어 0건 갱신.
    -- 원본과 100% 동일 결과 유지를 위해 Oracle 변환에서도 No-op 처리.
    --[E20250113-000150]_[공급/생산 SCM PI팀] Sales Price화면 Edit시 Currency 수정기능 추가 END
    /* AS-IS 원문(저장 프로시저 458~526행)의 LOC 통화 맞추기를 복원한다.                      */
    /* 원문 바깥 갱신 대상에는 Measure 조건이 없어 LOC 이외 행이 LOC 통화로 바뀐다 —          */
    /* 변환 주석의 「항상 0건」 판단은 바깥 대상을 LOC 행으로 잘못 본 것이다.                 */
    --[E20261021-DMF0020SAVECLOB] BEGIN-NEW A5 : LOC 통화 맞추기(F-03) - 상관 UPDATE(행마다 GTT 전체 2회 스캔, 인덱스 없음 → O(N^2)) → LOC 기준 집계 1회 + MERGE.
    --  동치: 같은 키 LOC 행이 없거나 MAX 가 NULL/같으면 갱신 안 함(원문 NVL(MAX, 자기값) <> 자기값) · 키 비교 등호(NULL 불일치) 동일 · 사내 무작위 300/2,000/5,000행 상태 전수 일치.
    MERGE INTO SCM_MGR.GT_FCSV_RESULTS_MST A
    USING ( SELECT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, MAX(V_CURRENCY) AS MAX_VAL
              FROM SCM_MGR.GT_FCSV_RESULTS_MST
             WHERE V_MEASURE = 'LOC'
             GROUP BY V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS ) B
       ON ( B.V_DIVISION_ID = A.V_DIVISION_ID
          AND B.V_PROJECT_CODE = A.V_PROJECT_CODE
          AND B.V_SCM_SITE_ID = A.V_SCM_SITE_ID
          AND B.V_PLANT_SITE_ID = A.V_PLANT_SITE_ID
          AND B.V_ITEM_ID = A.V_ITEM_ID
          AND B.V_YYYYMMDD = A.V_YYYYMMDD
          AND B.V_DOM_EXP = A.V_DOM_EXP
          AND B.V_FCST_TYPE = A.V_FCST_TYPE
          AND B.V_INCOTERMS = A.V_INCOTERMS
          AND A.V_MEASURE <> 'LOC' )
     WHEN MATCHED THEN UPDATE SET A.V_CURRENCY = B.MAX_VAL
      WHERE B.MAX_VAL <> A.V_CURRENCY;
    --[E20261021-DMF0020SAVECLOB] END-NEW A5
    /*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG A5
    UPDATE SCM_MGR.GT_FCSV_RESULTS_MST A
       SET A.V_CURRENCY = ( SELECT MAX(B.V_CURRENCY)
                            FROM   SCM_MGR.GT_FCSV_RESULTS_MST B
                            WHERE  B.V_DIVISION_ID   = A.V_DIVISION_ID
                            AND    B.V_PROJECT_CODE  = A.V_PROJECT_CODE
                            AND    B.V_SCM_SITE_ID   = A.V_SCM_SITE_ID
                            AND    B.V_PLANT_SITE_ID = A.V_PLANT_SITE_ID
                            AND    B.V_ITEM_ID       = A.V_ITEM_ID
                            AND    B.V_YYYYMMDD      = A.V_YYYYMMDD
                            AND    B.V_DOM_EXP       = A.V_DOM_EXP
                            AND    B.V_FCST_TYPE     = A.V_FCST_TYPE
                            AND    B.V_INCOTERMS     = A.V_INCOTERMS
                            AND    B.V_MEASURE       = 'LOC' )
     WHERE A.V_MEASURE <> 'LOC'
     AND   NVL(( SELECT MAX(C.V_CURRENCY)
                 FROM   SCM_MGR.GT_FCSV_RESULTS_MST C
                 WHERE  C.V_DIVISION_ID   = A.V_DIVISION_ID
                 AND    C.V_PROJECT_CODE  = A.V_PROJECT_CODE
                 AND    C.V_SCM_SITE_ID   = A.V_SCM_SITE_ID
                 AND    C.V_PLANT_SITE_ID = A.V_PLANT_SITE_ID
                 AND    C.V_ITEM_ID       = A.V_ITEM_ID
                 AND    C.V_YYYYMMDD      = A.V_YYYYMMDD
                 AND    C.V_DOM_EXP       = A.V_DOM_EXP
                 AND    C.V_FCST_TYPE     = A.V_FCST_TYPE
                 AND    C.V_INCOTERMS     = A.V_INCOTERMS
                 AND    C.V_MEASURE       = 'LOC' ), A.V_CURRENCY) <> A.V_CURRENCY;
    [E20261021-DMF0020SAVECLOB] END-ORIG A5 */

    ---------------------------------[E20240206-000758]_[영업마케팅 PI팀] Sales Price 화면 로직 개선 START-----------------------------------
    -- LOC메져만 수정할 수 있는 시스템으로, KRW나 USD에 들어온 값과 관계없이 ACTIVE_FLAG를 LOC기준으로 변경작업 진행
    -- 발생한현상: 환율이 없는 경우 KRW나 USD가 0으로 들어오는데, ACTIVE_FLAG가 D로 변경되어 VALIDATION에 걸려 데이터 수정이 불가능함
    -- 원본 MSSQL의 UPDATE 구문은 위 Currency 동기화와 동일한 패턴 (외부 A = LOC, T 내부 A = LOC)으로
    -- WHERE A.v_ACTIVE_FLAG <> T.v_ACTIVE_FLAG 조건이 항상 False 가 되어 0건 갱신.
    -- 원본과 100% 동일 결과 유지를 위해 Oracle 변환에서도 No-op 처리.
    ----------------------------------[E20240206-000758]_[영업마케팅 PI팀] Sales Price 화면 로직 개선 END------------------------------------
    /* AS-IS 원문(저장 프로시저 534~604행)의 LOC 기준 ACTIVE_FLAG 맞추기를 복원한다.          */
    /* LOC 을 0 으로 저장(삭제)하면 KRW·USD 행도 같은 동작이 되어야 한다 —                    */
    /* 복원 전에는 LOC 만 삭제되고 KRW·USD 는 가격 0 행으로 남는다.                           */
    /* 조인 열쇠에 통화가 들어가므로 위 통화 맞추기 뒤에 실행한다(원문과 같은 차례).          */
    --[E20261021-DMF0020SAVECLOB] BEGIN-NEW A6 : LOC 기준 ACTIVE_FLAG 맞추기(F-02) - 상관 UPDATE(행마다 GTT 전체 2회 스캔, 인덱스 없음 → O(N^2)) → LOC 기준 집계 1회 + MERGE.
    --  동치: 같은 키 LOC 행이 없거나 MAX 가 NULL/같으면 갱신 안 함(원문 NVL(MAX, 자기값) <> 자기값) · 키 비교 등호(NULL 불일치) 동일 · 사내 무작위 300/2,000/5,000행 상태 전수 일치.
    MERGE INTO SCM_MGR.GT_FCSV_RESULTS_MST A
    USING ( SELECT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_CURRENCY, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, MAX(V_ACTIVE_FLAG) AS MAX_VAL
              FROM SCM_MGR.GT_FCSV_RESULTS_MST
             WHERE V_MEASURE = 'LOC'
             GROUP BY V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_CURRENCY, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS ) B
       ON ( B.V_DIVISION_ID = A.V_DIVISION_ID
          AND B.V_PROJECT_CODE = A.V_PROJECT_CODE
          AND B.V_SCM_SITE_ID = A.V_SCM_SITE_ID
          AND B.V_PLANT_SITE_ID = A.V_PLANT_SITE_ID
          AND B.V_ITEM_ID = A.V_ITEM_ID
          AND B.V_YYYYMMDD = A.V_YYYYMMDD
          AND B.V_CURRENCY = A.V_CURRENCY
          AND B.V_DOM_EXP = A.V_DOM_EXP
          AND B.V_FCST_TYPE = A.V_FCST_TYPE
          AND B.V_INCOTERMS = A.V_INCOTERMS
          AND A.V_MEASURE <> 'LOC' )
     WHEN MATCHED THEN UPDATE SET A.V_ACTIVE_FLAG = B.MAX_VAL
      WHERE B.MAX_VAL <> A.V_ACTIVE_FLAG;
    --[E20261021-DMF0020SAVECLOB] END-NEW A6
    /*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG A6
    UPDATE SCM_MGR.GT_FCSV_RESULTS_MST A
       SET A.V_ACTIVE_FLAG = ( SELECT MAX(B.V_ACTIVE_FLAG)
                               FROM   SCM_MGR.GT_FCSV_RESULTS_MST B
                               WHERE  B.V_DIVISION_ID   = A.V_DIVISION_ID
                               AND    B.V_PROJECT_CODE  = A.V_PROJECT_CODE
                               AND    B.V_SCM_SITE_ID   = A.V_SCM_SITE_ID
                               AND    B.V_PLANT_SITE_ID = A.V_PLANT_SITE_ID
                               AND    B.V_ITEM_ID       = A.V_ITEM_ID
                               AND    B.V_YYYYMMDD      = A.V_YYYYMMDD
                               AND    B.V_DOM_EXP       = A.V_DOM_EXP
                               AND    B.V_FCST_TYPE     = A.V_FCST_TYPE
                               AND    B.V_INCOTERMS     = A.V_INCOTERMS
                               AND    B.V_CURRENCY      = A.V_CURRENCY
                               AND    B.V_MEASURE       = 'LOC' )
     WHERE A.V_MEASURE <> 'LOC'
     AND   NVL(( SELECT MAX(C.V_ACTIVE_FLAG)
                 FROM   SCM_MGR.GT_FCSV_RESULTS_MST C
                 WHERE  C.V_DIVISION_ID   = A.V_DIVISION_ID
                 AND    C.V_PROJECT_CODE  = A.V_PROJECT_CODE
                 AND    C.V_SCM_SITE_ID   = A.V_SCM_SITE_ID
                 AND    C.V_PLANT_SITE_ID = A.V_PLANT_SITE_ID
                 AND    C.V_ITEM_ID       = A.V_ITEM_ID
                 AND    C.V_YYYYMMDD      = A.V_YYYYMMDD
                 AND    C.V_DOM_EXP       = A.V_DOM_EXP
                 AND    C.V_FCST_TYPE     = A.V_FCST_TYPE
                 AND    C.V_INCOTERMS     = A.V_INCOTERMS
                 AND    C.V_CURRENCY      = A.V_CURRENCY
                 AND    C.V_MEASURE       = 'LOC' ), A.V_ACTIVE_FLAG) <> A.V_ACTIVE_FLAG;
    [E20261021-DMF0020SAVECLOB] END-ORIG A6 */

    --###############################################   GT_FCSV_RESULTS_MST 테이블에 split후 insert (END)
    -- PROJECT_CODE 잘못들어왔을때 강제 에러발생시킴 start -----------------------------------------------
    BEGIN
        /*[E20260930-DMF0020FXZERO] 저장 경로 KRW 보충 — 사용자 지시 2026-09-30 "환율 없는 기간도 KRW·USD 를 0 으로 함께 생성" (저장·Excel·Batch 동일).
           FE 는 LOC/KRW/USD 3쌍을 보내는 것이 정상이고 이 보충은 KRW 행이 빠진 LOC 행에만 적용된다(10키 NULL-safe). 통화 KRW/USD 는 동일값 규칙 */
        INSERT INTO SCM_MGR.GT_FCSV_RESULTS_MST ( V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_CURRENCY, V_MEASURE, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_PRICE, V_CREATED_BY, V_CREATION_DATE, V_LAST_UPDATED_BY, V_ROWNUM )
        SELECT L.V_ACTIVE_FLAG, L.V_DIVISION_ID, L.V_PROJECT_CODE, L.V_SCM_SITE_ID, L.V_PLANT_SITE_ID, L.V_ITEM_ID, L.V_YYYYMMDD, L.V_CURRENCY, 'KRW', L.V_DOM_EXP, L.V_FCST_TYPE, L.V_INCOTERMS
             , CASE WHEN L.V_CURRENCY = 'KRW' THEN L.V_PRICE ELSE ROUND(L.V_PRICE * NVL(RK.EXCHANGE_PRICE, 0), 3) END
             , L.V_CREATED_BY, L.V_CREATION_DATE, L.V_LAST_UPDATED_BY, L.V_ROWNUM
          FROM SCM_MGR.GT_FCSV_RESULTS_MST L
          LEFT JOIN DM_MST_EXCHANGE_RATE RK ON RK.DIVISION_ID = L.V_DIVISION_ID AND RK.YYYYMMDD = SUBSTR(L.V_YYYYMMDD, 1, 6) || '01' AND RK.CURRENCY = 'KRW' AND RK.UNIT_CURRENCY = L.V_CURRENCY
          LEFT JOIN DM_MST_EXCHANGE_RATE RU ON RU.DIVISION_ID = L.V_DIVISION_ID AND RU.YYYYMMDD = SUBSTR(L.V_YYYYMMDD, 1, 6) || '01' AND RU.CURRENCY = 'KRW' AND RU.UNIT_CURRENCY = 'USD'
         WHERE L.V_MEASURE = 'LOC'
           --[E20261021-DMF0020SAVECLOB] BEGIN-NEW A7 : 보충 대상 판정 NOT EXISTS 의 키 비교 DECODE(x,y,1,0)=1(해시 불가 → O(N^2)) → NVL(x,CHR(0)) 등호(해시 안티조인).
           --  동치: 두 식 모두 NULL=NULL 을 같다고 본다 · 사내 무작위 300/2,000/5,000행 상태 전수 일치.
           AND NOT EXISTS ( SELECT 1 FROM SCM_MGR.GT_FCSV_RESULTS_MST K
                             WHERE K.V_MEASURE = 'KRW'
                                AND NVL(K.V_DIVISION_ID, CHR(0)) = NVL(L.V_DIVISION_ID, CHR(0))
                                AND NVL(K.V_PROJECT_CODE, CHR(0)) = NVL(L.V_PROJECT_CODE, CHR(0))
                                AND NVL(K.V_SCM_SITE_ID, CHR(0)) = NVL(L.V_SCM_SITE_ID, CHR(0))
                                AND NVL(K.V_PLANT_SITE_ID, CHR(0)) = NVL(L.V_PLANT_SITE_ID, CHR(0))
                                AND NVL(K.V_ITEM_ID, CHR(0)) = NVL(L.V_ITEM_ID, CHR(0))
                                AND NVL(K.V_YYYYMMDD, CHR(0)) = NVL(L.V_YYYYMMDD, CHR(0))
                                AND NVL(K.V_CURRENCY, CHR(0)) = NVL(L.V_CURRENCY, CHR(0))
                                AND NVL(K.V_DOM_EXP, CHR(0)) = NVL(L.V_DOM_EXP, CHR(0))
                                AND NVL(K.V_FCST_TYPE, CHR(0)) = NVL(L.V_FCST_TYPE, CHR(0))
                                AND NVL(K.V_INCOTERMS, CHR(0)) = NVL(L.V_INCOTERMS, CHR(0)) );
           --[E20261021-DMF0020SAVECLOB] END-NEW A7
           /*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG A7
           AND NOT EXISTS ( SELECT 1 FROM SCM_MGR.GT_FCSV_RESULTS_MST K
                             WHERE K.V_MEASURE = 'KRW'
                                AND DECODE(K.V_DIVISION_ID, L.V_DIVISION_ID, 1, 0) = 1
                                AND DECODE(K.V_PROJECT_CODE, L.V_PROJECT_CODE, 1, 0) = 1
                                AND DECODE(K.V_SCM_SITE_ID, L.V_SCM_SITE_ID, 1, 0) = 1
                                AND DECODE(K.V_PLANT_SITE_ID, L.V_PLANT_SITE_ID, 1, 0) = 1
                                AND DECODE(K.V_ITEM_ID, L.V_ITEM_ID, 1, 0) = 1
                                AND DECODE(K.V_YYYYMMDD, L.V_YYYYMMDD, 1, 0) = 1
                                AND DECODE(K.V_CURRENCY, L.V_CURRENCY, 1, 0) = 1
                                AND DECODE(K.V_DOM_EXP, L.V_DOM_EXP, 1, 0) = 1
                                AND DECODE(K.V_FCST_TYPE, L.V_FCST_TYPE, 1, 0) = 1
                                AND DECODE(K.V_INCOTERMS, L.V_INCOTERMS, 1, 0) = 1 );
           [E20261021-DMF0020SAVECLOB] END-ORIG A7 */

        /*[E20260930-DMF0020FXZERO] 저장 경로 USD 보충 — 사용자 지시 2026-09-30 "환율 없는 기간도 KRW·USD 를 0 으로 함께 생성" (저장·Excel·Batch 동일).
           FE 는 LOC/KRW/USD 3쌍을 보내는 것이 정상이고 이 보충은 USD 행이 빠진 LOC 행에만 적용된다(10키 NULL-safe). 통화 KRW/USD 는 동일값 규칙 */
        INSERT INTO SCM_MGR.GT_FCSV_RESULTS_MST ( V_ACTIVE_FLAG, V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_CURRENCY, V_MEASURE, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_PRICE, V_CREATED_BY, V_CREATION_DATE, V_LAST_UPDATED_BY, V_ROWNUM )
        SELECT L.V_ACTIVE_FLAG, L.V_DIVISION_ID, L.V_PROJECT_CODE, L.V_SCM_SITE_ID, L.V_PLANT_SITE_ID, L.V_ITEM_ID, L.V_YYYYMMDD, L.V_CURRENCY, 'USD', L.V_DOM_EXP, L.V_FCST_TYPE, L.V_INCOTERMS
             , CASE WHEN L.V_CURRENCY = 'USD' THEN L.V_PRICE WHEN NVL(RU.EXCHANGE_PRICE, 0) = 0 THEN 0 ELSE ROUND((CASE WHEN L.V_CURRENCY = 'KRW' THEN L.V_PRICE ELSE ROUND(L.V_PRICE * NVL(RK.EXCHANGE_PRICE, 0), 3) END) / RU.EXCHANGE_PRICE, 3) END
             , L.V_CREATED_BY, L.V_CREATION_DATE, L.V_LAST_UPDATED_BY, L.V_ROWNUM
          FROM SCM_MGR.GT_FCSV_RESULTS_MST L
          LEFT JOIN DM_MST_EXCHANGE_RATE RK ON RK.DIVISION_ID = L.V_DIVISION_ID AND RK.YYYYMMDD = SUBSTR(L.V_YYYYMMDD, 1, 6) || '01' AND RK.CURRENCY = 'KRW' AND RK.UNIT_CURRENCY = L.V_CURRENCY
          LEFT JOIN DM_MST_EXCHANGE_RATE RU ON RU.DIVISION_ID = L.V_DIVISION_ID AND RU.YYYYMMDD = SUBSTR(L.V_YYYYMMDD, 1, 6) || '01' AND RU.CURRENCY = 'KRW' AND RU.UNIT_CURRENCY = 'USD'
         WHERE L.V_MEASURE = 'LOC'
           --[E20261021-DMF0020SAVECLOB] BEGIN-NEW A8 : 보충 대상 판정 NOT EXISTS 의 키 비교 DECODE(x,y,1,0)=1(해시 불가 → O(N^2)) → NVL(x,CHR(0)) 등호(해시 안티조인).
           --  동치: 두 식 모두 NULL=NULL 을 같다고 본다 · 사내 무작위 300/2,000/5,000행 상태 전수 일치.
           AND NOT EXISTS ( SELECT 1 FROM SCM_MGR.GT_FCSV_RESULTS_MST K
                             WHERE K.V_MEASURE = 'USD'
                                AND NVL(K.V_DIVISION_ID, CHR(0)) = NVL(L.V_DIVISION_ID, CHR(0))
                                AND NVL(K.V_PROJECT_CODE, CHR(0)) = NVL(L.V_PROJECT_CODE, CHR(0))
                                AND NVL(K.V_SCM_SITE_ID, CHR(0)) = NVL(L.V_SCM_SITE_ID, CHR(0))
                                AND NVL(K.V_PLANT_SITE_ID, CHR(0)) = NVL(L.V_PLANT_SITE_ID, CHR(0))
                                AND NVL(K.V_ITEM_ID, CHR(0)) = NVL(L.V_ITEM_ID, CHR(0))
                                AND NVL(K.V_YYYYMMDD, CHR(0)) = NVL(L.V_YYYYMMDD, CHR(0))
                                AND NVL(K.V_CURRENCY, CHR(0)) = NVL(L.V_CURRENCY, CHR(0))
                                AND NVL(K.V_DOM_EXP, CHR(0)) = NVL(L.V_DOM_EXP, CHR(0))
                                AND NVL(K.V_FCST_TYPE, CHR(0)) = NVL(L.V_FCST_TYPE, CHR(0))
                                AND NVL(K.V_INCOTERMS, CHR(0)) = NVL(L.V_INCOTERMS, CHR(0)) );
           --[E20261021-DMF0020SAVECLOB] END-NEW A8
           /*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG A8
           AND NOT EXISTS ( SELECT 1 FROM SCM_MGR.GT_FCSV_RESULTS_MST K
                             WHERE K.V_MEASURE = 'USD'
                                AND DECODE(K.V_DIVISION_ID, L.V_DIVISION_ID, 1, 0) = 1
                                AND DECODE(K.V_PROJECT_CODE, L.V_PROJECT_CODE, 1, 0) = 1
                                AND DECODE(K.V_SCM_SITE_ID, L.V_SCM_SITE_ID, 1, 0) = 1
                                AND DECODE(K.V_PLANT_SITE_ID, L.V_PLANT_SITE_ID, 1, 0) = 1
                                AND DECODE(K.V_ITEM_ID, L.V_ITEM_ID, 1, 0) = 1
                                AND DECODE(K.V_YYYYMMDD, L.V_YYYYMMDD, 1, 0) = 1
                                AND DECODE(K.V_CURRENCY, L.V_CURRENCY, 1, 0) = 1
                                AND DECODE(K.V_DOM_EXP, L.V_DOM_EXP, 1, 0) = 1
                                AND DECODE(K.V_FCST_TYPE, L.V_FCST_TYPE, 1, 0) = 1
                                AND DECODE(K.V_INCOTERMS, L.V_INCOTERMS, 1, 0) = 1 );
           [E20261021-DMF0020SAVECLOB] END-ORIG A8 */

        --[E20250306-001052]_비정상적으로 3쌍이 아닌 메져가 들어오는 경우가 발생함(매번 발생하는 건이 아닌, 가끔 발생하는 부분임)
        --VALIDATION을 추가하여, 3쌍이 아닌 메져가 들어오는 경우 체크 START
        --데이터 중 메져가 LOC, KRW, USD 세쌍으로 이루어지지 않은 데이터를 추출한다.
        SELECT COUNT(1)
        INTO   V_INVALID_CHK
        FROM
        (
            SELECT V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_CURRENCY, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST
            GROUP BY V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_CURRENCY, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS
            HAVING COUNT(*) < 3
        );

        -- DBMS_OUTPUT.PUT_LINE('입력하신 데이터의 메져: LOC값을 확인 후 재저장 하시기 바랍니다.>V_INVALID_CHK:' || V_INVALID_CHK);

        IF V_INVALID_CHK > 0 THEN
            --MSG00452: 입력하신 데이터의 메져: LOC값을 확인 후 재저장 하시기 바랍니다.
            BEGIN
                SELECT MSG_NM -- KO
                INTO V_DESCRIPTION
                FROM   SCM_MGR.SCM_ADM_MSG_M -- SCM_MGR.TB_FX_MESSAGEINFO
                WHERE  MSG_ID = 'MSG00452' -- MESSAGEID = 'MSG00452'
                AND LANG_CD = 'KO'
                ;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    V_DESCRIPTION := '입력하신 데이터의 메져: LOC값을 확인 후 재저장 하시기 바랍니다.';
            END;

            V_LOG_TYPE    := 'INVALID';
            V_LOG_MESSAGE := '########## END of procedure @@@##########';
            D_EVENT_DATE  := SYSDATE;
            BEGIN
                SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
            END;

            OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
            OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
            RETURN;
        END IF;
        --VALIDATION을 추가하여, 3쌍이 아닌 메져가 들어오는 경우 체크 END

        IF V_FIRST_DIVISION <> '40' THEN
            -- Project Code 검증
            SELECT COUNT(1) INTO V_INVALID_CHK
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
            WHERE  NOT EXISTS (
                SELECT 1 FROM SCM_MGR.SCM_MST_PROJECT P
                WHERE  P.PROJECT_CODE = R.V_PROJECT_CODE
            );

            -- DBMS_OUTPUT.PUT_LINE('Project Code 검증>V_INVALID_CHK:' || V_INVALID_CHK);

            IF V_INVALID_CHK > 0 THEN
                BEGIN
                    SELECT '[' || X.PC || '] Invalid Project Code !'
                    INTO   V_DESCRIPTION
                    FROM
                    (
                        SELECT R.V_PROJECT_CODE AS PC
                        FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
                        WHERE  NOT EXISTS (
                            SELECT 1 FROM SCM_MGR.SCM_MST_PROJECT P
                            WHERE  P.PROJECT_CODE = R.V_PROJECT_CODE
                        )
                        AND ROWNUM = 1
                    ) X;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN
                        V_DESCRIPTION := 'Invalid Project Code !';
                END;

                V_LOG_TYPE    := 'INVALID';
                V_LOG_MESSAGE := '########## END of procedure @@@##########';
                D_EVENT_DATE  := SYSDATE;
                BEGIN
                    SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
                END;

                OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
                OPEN O_RESULT_CURSOR FOR
                SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
                RETURN;
            END IF;

            -- Item ID 검증
            SELECT COUNT(1) INTO V_INVALID_CHK
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
            WHERE  NOT EXISTS (
                SELECT 1 FROM SCM_MGR.SCM_MST_ITEM_SN I
                WHERE  I.ITEM_ID = R.V_ITEM_ID
            );

            -- DBMS_OUTPUT.PUT_LINE('Item ID 검증>V_INVALID_CHK:' || V_INVALID_CHK);

            IF V_INVALID_CHK > 0 THEN
                BEGIN
                    SELECT '[' || X.IID || '] Invalid Item ID !'
                    INTO   V_DESCRIPTION
                    FROM
                    (
                        SELECT R.V_ITEM_ID AS IID
                        FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
                        WHERE  NOT EXISTS (
                            SELECT 1 FROM SCM_MGR.SCM_MST_ITEM_SN I
                            WHERE  I.ITEM_ID = R.V_ITEM_ID
                        )
                        AND ROWNUM = 1
                    ) X;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN
                        V_DESCRIPTION := 'Invalid Item ID !';
                END;

                V_LOG_TYPE    := 'INVALID';
                V_LOG_MESSAGE := '########## END of procedure @@@##########';
                D_EVENT_DATE  := SYSDATE;
                BEGIN
                    SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
                END;

                OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
                OPEN O_RESULT_CURSOR FOR
                SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
                RETURN;
            END IF;

            --[V20260708-DMF0020] 신규/수정 행 마스터 정합 검증 START (조회 JOIN 미통과 = 저장 차단 + 사유 반환)
            -- 배경: 저장은 되지만 조회 SP(DMF0020_GET_SCM_MST_FUTURE_PRICE)의 하드 JOIN 을 통과하지 못해
            --       화면에서 보이지 않는 사고. 조회와 동일 기준으로 저장 전 검증한다.
            --   (a) SCM_MST_SITE  : DIVISION_ID + SCM_SITE_ID, SITE_TYPE='SALES', VALID_YN='Y' (조회 L301/L683 동일)
            --   (b) SCM_MST_ITEM_SN: DIVISION_ID + ITEM_ID (조회 TMPITEM L597~599 동일 — 기존 Item 검증은 사업부 무관이라 격차)
            --   삭제행(V_ACTIVE_FLAG='D')은 검증 제외 (무효 마스터의 기존 데이터 삭제 허용).
            -- (a) Sales Site 마스터 검증
            SELECT COUNT(1) INTO V_INVALID_CHK
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
            WHERE  R.V_ACTIVE_FLAG <> 'D'
            AND    NOT EXISTS (
                SELECT 1 FROM SCM_MGR.SCM_MST_SITE S
                WHERE  S.DIVISION_ID = R.V_DIVISION_ID
                AND    S.SCM_SITE_ID = R.V_SCM_SITE_ID
                AND    S.SITE_TYPE   = 'SALES'
                AND    S.VALID_YN    = 'Y'
            );

            IF V_INVALID_CHK > 0 THEN
                BEGIN
                    SELECT '[' || X.DIV || '/' || X.SITE || '] Invalid Sales Site !'
                           || ' (Sales Site 마스터 미등록/무효 - 저장해도 조회되지 않아 저장 차단)'
                           || CASE WHEN V_INVALID_CHK > 1 THEN ' 외 ' || (V_INVALID_CHK - 1) || '건' ELSE '' END
                    INTO   V_DESCRIPTION
                    FROM
                    (
                        SELECT R.V_DIVISION_ID AS DIV, R.V_SCM_SITE_ID AS SITE
                        FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
                        WHERE  R.V_ACTIVE_FLAG <> 'D'
                        AND    NOT EXISTS (
                            SELECT 1 FROM SCM_MGR.SCM_MST_SITE S
                            WHERE  S.DIVISION_ID = R.V_DIVISION_ID
                            AND    S.SCM_SITE_ID = R.V_SCM_SITE_ID
                            AND    S.SITE_TYPE   = 'SALES'
                            AND    S.VALID_YN    = 'Y'
                        )
                        AND ROWNUM = 1
                    ) X;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN
                        V_DESCRIPTION := 'Invalid Sales Site ! (Sales Site 마스터 미등록/무효 - 저장 차단)';
                END;

                V_LOG_TYPE    := 'INVALID';
                V_LOG_MESSAGE := '########## END of procedure @@@##########';
                D_EVENT_DATE  := SYSDATE;
                BEGIN
                    SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
                END;

                OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
                OPEN O_RESULT_CURSOR FOR
                SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
                RETURN;
            END IF;

            -- (b) 사업부 Item 마스터 검증 (기존 Item 검증은 사업부 무관 — 조회는 DIVISION 범위로 필터되므로 보강)
            SELECT COUNT(1) INTO V_INVALID_CHK
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
            WHERE  R.V_ACTIVE_FLAG <> 'D'
            AND    NOT EXISTS (
                SELECT 1 FROM SCM_MGR.SCM_MST_ITEM_SN I
                WHERE  I.DIVISION_ID = R.V_DIVISION_ID
                AND    I.ITEM_ID     = R.V_ITEM_ID
            );

            IF V_INVALID_CHK > 0 THEN
                BEGIN
                    SELECT '[' || X.DIV || '/' || X.IID || '] Invalid Item for Division !'
                           || ' (해당 사업부 Item 마스터 미등록 - 저장해도 조회되지 않아 저장 차단)'
                           || CASE WHEN V_INVALID_CHK > 1 THEN ' 외 ' || (V_INVALID_CHK - 1) || '건' ELSE '' END
                    INTO   V_DESCRIPTION
                    FROM
                    (
                        SELECT R.V_DIVISION_ID AS DIV, R.V_ITEM_ID AS IID
                        FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
                        WHERE  R.V_ACTIVE_FLAG <> 'D'
                        AND    NOT EXISTS (
                            SELECT 1 FROM SCM_MGR.SCM_MST_ITEM_SN I
                            WHERE  I.DIVISION_ID = R.V_DIVISION_ID
                            AND    I.ITEM_ID     = R.V_ITEM_ID
                        )
                        AND ROWNUM = 1
                    ) X;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN
                        V_DESCRIPTION := 'Invalid Item for Division ! (사업부 Item 마스터 미등록 - 저장 차단)';
                END;

                V_LOG_TYPE    := 'INVALID';
                V_LOG_MESSAGE := '########## END of procedure @@@##########';
                D_EVENT_DATE  := SYSDATE;
                BEGIN
                    SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
                END;

                OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
                OPEN O_RESULT_CURSOR FOR
                SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
                RETURN;
            END IF;
            --[V20260708-DMF0020] 마스터 정합 검증 END

            -- 20180814 KHSONG Invalid Site Item validation 추가
            V_VALID_ITEM_ID := NULL;

            -- 자동차, 소형인경우
            BEGIN
                SELECT 1 INTO V_INVALID_CHK FROM DUAL
                WHERE  EXISTS (
                    SELECT 1 FROM SCM_MGR.GT_FCSV_RESULTS_MST
                    WHERE  V_DIVISION_ID LIKE '81%' OR V_DIVISION_ID = '40'
                );
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    V_INVALID_CHK := 0;
            END;

            IF V_INVALID_CHK = 1 THEN
                BEGIN
                    SELECT X.IID INTO V_VALID_ITEM_ID
                    FROM
                    (
                        SELECT A.V_ITEM_ID AS IID
                        FROM   SCM_MGR.GT_FCSV_RESULTS_MST A
                        LEFT OUTER JOIN SCM_MGR.SCM_MST_SITE_ITEM ITEM
                            ON  ITEM.DIVISION_ID  = A.V_DIVISION_ID
                            AND ITEM.PROJECT_CODE = A.V_PROJECT_CODE
                            AND ITEM.SCM_SITE_ID  = A.V_SCM_SITE_ID
                            AND ITEM.ITEM_ID      = A.V_ITEM_ID
                            AND ITEM.VALID_YN     = 'Y'
                        LEFT OUTER JOIN SCM_MGR.DM_MST_ITEM_SINGLE_V SN
                            ON  ITEM.DIVISION_ID = SN.DIVISION_ID
                            AND ITEM.ITEM_ID     = SN.ITEM_ID
                            AND SN.ACTIVE_FLAG   = 'Y'
                        WHERE  A.V_PRICE <> 0
                        AND   (ITEM.ITEM_ID IS NULL OR SN.ITEM_ID IS NULL)
                    ) X
                    WHERE ROWNUM = 1;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN
                        V_VALID_ITEM_ID := NULL;
                END;

                IF V_VALID_ITEM_ID IS NOT NULL THEN
                    V_DESCRIPTION := '[' || V_VALID_ITEM_ID || '] Invalid Site Item ID !';
                    V_LOG_TYPE    := 'INVALID';
                    V_LOG_MESSAGE := '########## END of procedure @@@##########';
                    D_EVENT_DATE  := SYSDATE;
                    BEGIN
                        SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
                    END;

                    OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
                    OPEN O_RESULT_CURSOR FOR
                    SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
                    RETURN;
                END IF;
            END IF;
        END IF;
        -- PROJECT_CODE 잘못들어왔을때 강제 에러발생시킴 end -----------------------------------------------
    END;
    --===================================================================================== GT_FCSV_RESULTS_MST 테이블에 split후 insert end

    --------------------------------------------------------------------------------------------------------------------------------
    --                                                                 20200422 KHSONG C20200102-000131 Validation 로직 추가 (BEGIN)
    --------------------------------------------------------------------------------------------------------------------------------
    V_INVALID_SITE := NULL;

    -------------------------------------------------------------------------------------------------------------------------------------
    --[E20240206-000758]_[영업마케팅 PI팀] Sales Price 화면 로직 개선 START
    --ACTIVE_FLAG가 한건이라도 D인경우에만 처리한다.
    -------------------------------------------------------------------------------------------------------------------------------------
    SELECT COUNT(*)
    INTO   N_DFLAG_CHK
    FROM   SCM_MGR.GT_FCSV_RESULTS_MST
    WHERE  V_ACTIVE_FLAG = 'D';

    IF N_DFLAG_CHK > 0 THEN
        --52주 이후의 데이터의 FLAG를 0으로 변경하여 삭제하려고 하는 경우는 아래 로직으로 데이터를 확인한다.
        BEGIN
            SELECT '★ Sales Site : ' || SCM_SITE_ID || ' / ★ Model : ' || ITEM_ID
            INTO   V_INVALID_SITE
            FROM
            (
                SELECT F.SCM_SITE_ID, F.ITEM_ID
                FROM   SCM_MGR.DM_PLN_MKT_FCST F
                JOIN   SCM_MGR.SCM_SYS_CALENDAR_M B
                  ON   F.YYYYMMDD = B.BASIS_YYYYMMDD
                WHERE  EXISTS (
                    SELECT 1
                    FROM   SCM_MGR.GT_FCSV_RESULTS_MST A
                    JOIN   SCM_MGR.SCM_SYS_CALENDAR_M D
                      ON   A.V_YYYYMMDD = D.BASIS_YYYYMMDD
                    WHERE  A.V_ACTIVE_FLAG = 'D'
                    AND    F.DIVISION_ID   = A.V_DIVISION_ID
                    AND    F.PROJECT_CODE  = A.V_PROJECT_CODE
                    AND    F.SCM_SITE_ID   = A.V_SCM_SITE_ID
                    AND    F.PLANT_SITE_ID = A.V_PLANT_SITE_ID
                    AND    F.ITEM_ID       = A.V_ITEM_ID
                    AND    F.DOM_EXP       = A.V_DOM_EXP
                    AND    F.FCST_TYPE     = A.V_FCST_TYPE
                    AND    F.INCOTERMS     = A.V_INCOTERMS
                    AND    F.MEASURE      IN ('MKT_FCST','RTF_SCP','AS_In_Req')  -- 대상 MEASURE
                    -----------------------------------------------------------------------------------------------------------------------------------
                    -- [E20250825-000297]_52주구간은 당주월요일 기준으로 52주구간을 구한다 원소스 주석처리 (START)
                    --AND F.YYYYMMDD  >  CONVERT(CHAR(8), DATEADD(WW, 52, dbo.FN_NEXT_DAY(GETDATE(), 'MON')), 112)
                    -----------------------------------------------------------------------------------------------------------------------------------
--                    AND    F.YYYYMMDD >= TO_CHAR(TRUNC(SYSDATE, 'IW') - 7 + 7 * 52, 'YYYYMMDD')
                    AND    F.YYYYMMDD >= TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7 + 7 * 52, 'YYYYMMDD')
                    -- [E20250825-000297]_52주구간은 당주월요일 기준으로 52주구간을 구한다 원소스 주석처리 (END)
                    -----------------------------------------------------------------------------------------------------------------------------------
                    AND    B.ISO_YYYYWW = D.ISO_YYYYWW
                    AND    F.QTY <> 0  -- 제로값은 제외함
                    AND    F.FCST_TYPE NOT IN (
                        SELECT MST.SEGMENT1  -- FCST_TYPE
                        FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL MST
                        WHERE  MST.LOOKUP_TYPE = 'SALES_TYPE_CODE'
                        AND    MST.SEGMENT4    = 'FREE'  -- 무상 제공인경우
                        GROUP BY MST.SEGMENT1
                    )  -- 무상제공인경우는 Validation 에서 제외
                )
                AND ROWNUM = 1
            );
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_INVALID_SITE := NULL;
        END;

        IF V_INVALID_SITE IS NOT NULL THEN
            V_DESCRIPTION := 'MKT FCST or RTF or AS_In_Req 정보가 미래구간 52주이후 동일 주차에 존재하므로 Sales Price 삭제가 불가합니다.' || CHR(10) || V_INVALID_SITE;
            V_LOG_TYPE    := 'INVALID';
            V_LOG_MESSAGE := '########## END of procedure @@@##########';
            D_EVENT_DATE  := SYSDATE;
            BEGIN
                SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
            END;

            OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
            OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
            RETURN;
        END IF;

        V_INVALID_SITE := NULL;
        BEGIN
            SELECT '★ Sales Site : ' || SCM_SITE_ID || ' / ★ Model : ' || ITEM_ID
            INTO   V_INVALID_SITE
            FROM
            (
                SELECT F.SCM_SITE_ID, F.ITEM_ID
                FROM   SCM_MGR.DM_PLN_MKT_FCST F
                WHERE  EXISTS (
                    SELECT 1
                    FROM   SCM_MGR.GT_FCSV_RESULTS_MST
                    WHERE  V_ACTIVE_FLAG  = 'D'
                    AND    F.DIVISION_ID  = V_DIVISION_ID
                    AND    F.PROJECT_CODE = V_PROJECT_CODE
                    AND    F.SCM_SITE_ID  = V_SCM_SITE_ID
                    AND    F.PLANT_SITE_ID= V_PLANT_SITE_ID
                    AND    F.ITEM_ID      = V_ITEM_ID
                    AND    F.DOM_EXP      = V_DOM_EXP
                    AND    F.FCST_TYPE    = V_FCST_TYPE
                    AND    F.INCOTERMS    = V_INCOTERMS
                    -- [C20211126-000348] AS_In_Req 메저 추가
                    AND    F.MEASURE     IN ('MKT_FCST','RTF_SCP','AS_In_Req')  -- 대상 MEASURE
                    -----------------------------------------------------------------------------------------------------------------------------------
                    -- [E20250825-000297]_52주구간을 계산하면서, BETWEEN을 사용하게 되니, 52주후 월요일을 포함하게 되어 구문 수정 원소스 주석처리 (START)
                    /*
                    AND F.YYYYMMDD           BETWEEN  CONVERT(CHAR(8), DATEADD(DD, -7, dbo.FN_NEXT_DAY(GETDATE(), 'MON')), 112) -- 당주 월요일 이후건만 확인
                                             AND      CONVERT(CHAR(8), DATEADD(WW, 52, dbo.FN_NEXT_DAY(GETDATE(), 'MON')), 112) -- SCP PLANNING 구간이 52주 */
                    -----------------------------------------------------------------------------------------------------------------------------------
--                    AND    F.YYYYMMDD >= TO_CHAR(TRUNC(SYSDATE, 'IW') - 7, 'YYYYMMDD')               -- 당주 월요일부터
--                    AND    F.YYYYMMDD <  TO_CHAR(TRUNC(SYSDATE, 'IW') - 7 + 7 * 52, 'YYYYMMDD')      -- 52주후 월요일까지
                    AND    F.YYYYMMDD >= TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD')               -- 당주 월요일부터
                    AND    F.YYYYMMDD <  TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7 + 7 * 52, 'YYYYMMDD')      -- 52주후 월요일까지
                    -- [E20250825-000297]_52주구간을 계산하면서, BETWEEN을 사용하게 되니, 52주후 월요일을 포함하게 되어 구문 수정 원소스 주석처리 (END)
                    -----------------------------------------------------------------------------------------------------------------------------------
                    AND    F.QTY <> 0  -- 제로값은 제외함
                    AND    F.FCST_TYPE NOT IN (
                        SELECT MST.SEGMENT1  -- FCST_TYPE
                        FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL MST
                        WHERE  MST.LOOKUP_TYPE = 'SALES_TYPE_CODE'
                        AND    MST.SEGMENT4    = 'FREE'  -- 무상 제공인경우
                        GROUP BY MST.SEGMENT1
                    )  -- 무상제공인경우는 Validation 에서 제외
                )
                AND ROWNUM = 1
            );
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_INVALID_SITE := NULL;
        END;

        IF V_INVALID_SITE IS NOT NULL THEN
            V_DESCRIPTION := 'MKT FCST or RTF or AS_In_Req 정보가 미래구간 52주이내에 존재하므로 Sales Price 삭제가 불가합니다.' || CHR(10) || V_INVALID_SITE;
            V_LOG_TYPE    := 'INVALID';
            V_LOG_MESSAGE := '########## END of procedure @@@##########';
            D_EVENT_DATE  := SYSDATE;
            BEGIN
                SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
            END;

            OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
            OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
            RETURN;
        END IF;
    END IF;
    --------------------------------------------------------------------------------------------------------------------------------
    --                                                                   20200422 KHSONG C20200102-000131 Validation 로직 추가 (END)
    --------------------------------------------------------------------------------------------------------------------------------

    --Start [C20200814-000093] 동일 기간에 두 개 이상의 Currency가 중복으로 입력되는지 확인
    V_INVALID_DUP := NULL;
    BEGIN
        SELECT V_ITEM_ID
        INTO   V_INVALID_DUP
        FROM
        (
            SELECT V_ITEM_ID
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST
            WHERE  NVL(V_PRICE, 0) <> 0
            GROUP BY V_DIVISION_ID, V_PROJECT_CODE, V_SCM_SITE_ID, V_PLANT_SITE_ID, V_ITEM_ID, V_YYYYMMDD, V_DOM_EXP, V_FCST_TYPE, V_INCOTERMS, V_MEASURE
            HAVING COUNT(V_CURRENCY) > 1
        )
        WHERE ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_INVALID_DUP := NULL;
    END;

    IF V_INVALID_DUP IS NOT NULL THEN
        V_DESCRIPTION := '동일 기간에 두 개 이상의 Currency에 해당하는 Sales Price가 존재합니다.';
        V_LOG_TYPE    := 'INVALID';
        V_LOG_MESSAGE := '########## END of procedure @@@##########';
        D_EVENT_DATE  := SYSDATE;
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
        END;

        OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
        OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
        RETURN;
    END IF;
    --End [C20200814-000093] 동일 기간에 두 개 이상의 Currency가 중복으로 입력되는지 확인

    --[E20241125-000026]_Sales Price Validation 추가 START
    V_INVALID_DUP_DATA := NULL;
    BEGIN
        SELECT ITEM_ID
        INTO   V_INVALID_DUP_DATA
        FROM
        (
            SELECT S.ITEM_ID
            FROM   SCM_MGR.SCM_MST_FUTURE_PRICE S
            WHERE  EXISTS (
                SELECT 1
                FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
                WHERE  S.DIVISION_ID   = R.V_DIVISION_ID
                AND    S.PROJECT_CODE  = R.V_PROJECT_CODE
                AND    S.SCM_SITE_ID   = R.V_SCM_SITE_ID
                AND    S.PLANT_SITE_ID = R.V_PLANT_SITE_ID
                AND    S.ITEM_ID       = R.V_ITEM_ID
                AND    S.YYYYMMDD      = R.V_YYYYMMDD
                --AND    S.CURRENCY    = R.V_CURRENCY
                AND    S.MEASURE       = R.V_MEASURE
                AND    S.DOM_EXP       = R.V_DOM_EXP
                AND    S.FCST_TYPE     = R.V_FCST_TYPE
                AND    S.INCOTERMS     = R.V_INCOTERMS
                AND    R.V_ACTIVE_FLAG = 'I'
            )
        )
        WHERE ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_INVALID_DUP_DATA := NULL;
    END;

    IF V_INVALID_DUP_DATA IS NOT NULL THEN
        V_DESCRIPTION := '동일 기간에 두 개 이상의 Currency에 해당하는 Sales Price가 존재합니다.';
        V_LOG_TYPE    := 'INVALID';
        V_LOG_MESSAGE := '########## END of procedure @@@##########';
        D_EVENT_DATE  := SYSDATE;
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
        END;

        OPEN O_RC1 FOR SELECT NULL FROM DUAL WHERE 1 = 2;
        OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, V_DESCRIPTION AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
        RETURN;
    END IF;
    --[E20241125-000026]_Sales Price Validation 추가 END

    /*
    --START 20220826 - LOC를 제외한 MEASURE의 PRICE값이 0인 것 체크
    -- (원소스에서 주석처리되어 있어 그대로 유지)
    --END 20220826 - LOC를 제외한 MEASURE의 PRICE값이 0인 것 체크
    --===================================================================================== #results_MST delete start
    -- (원소스 주석블록 - 변환 생략)
    --===================================================================================== #results_MST delete end
    */

    --===================================================================================== delete start
    BEGIN
         -- DELETE COUNT 확인
        --       대상은 실제 스페이스 행이 존재하는 4개 컬럼만 (나머지는 '=' 유지 = 인덱스 보존).
        SELECT COUNT(DIVISION_ID)
        INTO   N_DELETE_COUNT
        FROM   SCM_MGR.SCM_MST_FUTURE_PRICE S
        WHERE  EXISTS (
            SELECT 1
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
            WHERE  R.V_ACTIVE_FLAG = 'D'
            AND    S.DIVISION_ID   = R.V_DIVISION_ID
            AND    S.PROJECT_CODE  = R.V_PROJECT_CODE
            AND    S.SCM_SITE_ID   = R.V_SCM_SITE_ID
            AND    S.ITEM_ID       = R.V_ITEM_ID
            AND    S.YYYYMMDD      = R.V_YYYYMMDD
            --AND    S.CURRENCY    = R.V_CURRENCY
            AND    S.MEASURE       = R.V_MEASURE
            AND    NVL(TRIM(S.PLANT_SITE_ID), '/') = NVL(R.V_PLANT_SITE_ID, '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.DOM_EXP)      , '/') = NVL(R.V_DOM_EXP      , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.FCST_TYPE)    , '/') = NVL(R.V_FCST_TYPE    , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.INCOTERMS)    , '/') = NVL(R.V_INCOTERMS    , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
        );

        DELETE FROM SCM_MGR.SCM_MST_FUTURE_PRICE S
        WHERE  EXISTS (
            SELECT 1
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
            WHERE  R.V_ACTIVE_FLAG = 'D'
            AND    S.DIVISION_ID   = R.V_DIVISION_ID
            AND    S.PROJECT_CODE  = R.V_PROJECT_CODE
            AND    S.SCM_SITE_ID   = R.V_SCM_SITE_ID
            AND    S.ITEM_ID       = R.V_ITEM_ID
            AND    S.YYYYMMDD      = R.V_YYYYMMDD
            --AND    S.CURRENCY    = R.V_CURRENCY
            AND    S.MEASURE       = R.V_MEASURE
            AND    NVL(TRIM(S.PLANT_SITE_ID), '/') = NVL(R.V_PLANT_SITE_ID, '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.DOM_EXP)      , '/') = NVL(R.V_DOM_EXP      , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.FCST_TYPE)    , '/') = NVL(R.V_FCST_TYPE    , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.INCOTERMS)    , '/') = NVL(R.V_INCOTERMS    , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
        );
    END;
    --===================================================================================== delete end


    --===================================================================================== update, insert start
    -- 20180718  KHSONG  기존 MERGE - INTO 구조에서 오류발견되어 DELETE - INSERT 구조로 변경함 (START)
    BEGIN
        -- INSERT COUNT 확인
        SELECT COUNT(V_DIVISION_ID)
        INTO   N_INSERT_COUNT
        FROM   SCM_MGR.GT_FCSV_RESULTS_MST
        WHERE  V_ACTIVE_FLAG <> 'D';

        -- INSERT전 동일대상 delete 수행
        DELETE FROM SCM_MGR.SCM_MST_FUTURE_PRICE S
        WHERE  EXISTS (
            SELECT 1
            FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
            WHERE  NVL(R.V_ACTIVE_FLAG, 'X') <> 'D'
            AND    S.DIVISION_ID   = R.V_DIVISION_ID
            AND    S.PROJECT_CODE  = R.V_PROJECT_CODE
            AND    S.SCM_SITE_ID   = R.V_SCM_SITE_ID
            AND    S.ITEM_ID       = R.V_ITEM_ID
            AND    S.YYYYMMDD      = R.V_YYYYMMDD
            --AND    S.CURRENCY    = R.V_CURRENCY
            AND    S.MEASURE       = R.V_MEASURE
            AND    NVL(TRIM(S.PLANT_SITE_ID), '/') = NVL(R.V_PLANT_SITE_ID, '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.DOM_EXP)      , '/') = NVL(R.V_DOM_EXP      , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.FCST_TYPE)    , '/') = NVL(R.V_FCST_TYPE    , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
            AND    NVL(TRIM(S.INCOTERMS)    , '/') = NVL(R.V_INCOTERMS    , '/')   -- 2026.10.13 POJ 빈값 대체값 '/' 양변(적재값과 같음)
        );

        -- INSERT 수행
        INSERT INTO SCM_MGR.SCM_MST_FUTURE_PRICE
        (
             DIVISION_ID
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
             NVL(V_DIVISION_ID, '/')   -- 2026.10.13 POJ 빈값 대체값 '/'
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
            ,CAST(V_PRICE AS NUMBER(20,10))
            ,V_CREATED_BY
            ,SYSDATE
            ,V_LAST_UPDATED_BY
            ,SYSDATE
        FROM   SCM_MGR.GT_FCSV_RESULTS_MST
        WHERE  V_ACTIVE_FLAG <> 'D';
        -- 20180718  KHSONG  기존 MERGE - INTO 구조에서 오류발견되어 DELETE - INSERT 구조로 변경함 (END)

        /*
                            --[2018-03-20][수정][기존소스]
                            -- HISTORY 생성
                               BEGIN
                                  EXEC [dbo].[PR_DM_ANL_SALES_PRICE_HIST]
                                                        ,@v_project_code
                                                        ,@v_scm_site_id
                                                        ,@v_plant_site_id
                                                        ,@v_item_id
                                                        ,@v_yyyymmdd
                                                        ,@v_currency
                                                        ,@v_measure
                                                        ,@v_dom_exp
                                                        ,@v_fcst_type
                                                        ,@v_incoterms
                                                        ,@v_price
                                                        ,@v_created_by
                                                        ,@v_last_updated_by
                               END
        */

        -- [2018-03-20][수정][수정소스]
        INSERT INTO SCM_MGR.SCM_MST_FUTURE_PRICE_H
        (
             DIVISION_ID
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
             V_DIVISION_ID
            ,SCM_MGR.SEQ1_SCM_MST_FUTURE_PRICE_H.NEXTVAL
            ,V_PROJECT_CODE
            ,V_SCM_SITE_ID
            ,V_PLANT_SITE_ID
            ,V_ITEM_ID
            ,V_YYYYMMDD
            ,V_CURRENCY
            ,V_MEASURE
            ,V_DOM_EXP
            ,V_FCST_TYPE
            ,V_INCOTERMS
            ,V_PRICE
            ,V_CREATED_BY
            ,SYSDATE
            ,V_LAST_UPDATED_BY
            ,SYSDATE
        FROM   SCM_MGR.GT_FCSV_RESULTS_MST
        WHERE  V_ACTIVE_FLAG <> 'D';   -- DELETE값이 아닌경우만

        --------------------------------------------------------------------------------------  20180510 SKH ADD START
        -- INSERT INTO SCM_MGR.GT_FCSV_RESULTS
        INSERT INTO SCM_MGR.GT_DMF0020_RESULTS
        (
             V_DIVISION_ID
            ,V_PROJECT_CODE
            ,V_SCM_SITE_ID
            ,V_ITEM_ID
            ,V_DOM_EXP
            ,V_FCST_TYPE
            ,V_INCOTERMS
            ,V_MEASURE
            ,V_PLANT_SITE_ID
            ,V_YYYYMMDD
            ,V_CURRENCY
            ,V_PRICE
            ,V_CREATED_BY
        )
        SELECT
             V_DIVISION_ID
            ,V_PROJECT_CODE
            ,V_SCM_SITE_ID
            ,V_ITEM_ID
            ,V_DOM_EXP
            ,V_FCST_TYPE
            ,V_INCOTERMS
            ,V_MEASURE
            ,V_PLANT_SITE_ID
            ,V_YYYYMMDD
            ,V_CURRENCY
            ,V_PRICE
            ,V_CREATED_BY
        FROM   SCM_MGR.GT_FCSV_RESULTS_MST
        WHERE  V_ACTIVE_FLAG <> 'D';   -- DELETE값이 아닌경우만

        -- Procedure 호출 #results 테이블의 데이터를 전달하여 처리함
        P_PR_DM_ANL_SALES_PLAN_AMT_CREATE_LOCAL_KRW_SINGLE;
        --------------------------------------------------------------------------------------  20180510 SKH ADD END
    END;
    --===================================================================================== update, insert end

    --[PJ20200138] 입력된 Price가 주변 주차와 Range Rate 가 초과되어 차이나는 데이터 Return
    OPEN O_RC1 FOR
    WITH W_MIN_MAX_DATE (ROWNUMVAL, YYYYMMDD, MIN_YYYYMMDD, MAX_YYYYMMDD) AS
    (
        SELECT
             R.V_ROWNUM AS ROWNUMVAL
            ,R.V_YYYYMMDD
            ,(SELECT NVL(MAX(S_MIN.YYYYMMDD), '')
              FROM   SCM_MGR.SCM_MST_FUTURE_PRICE S_MIN
              WHERE  S_MIN.DIVISION_ID  = R.V_DIVISION_ID
              AND    S_MIN.PROJECT_CODE = R.V_PROJECT_CODE
              AND    S_MIN.SCM_SITE_ID  = R.V_SCM_SITE_ID
              AND    S_MIN.PLANT_SITE_ID= R.V_PLANT_SITE_ID
              AND    S_MIN.ITEM_ID      = R.V_ITEM_ID
              AND    S_MIN.CURRENCY     = R.V_CURRENCY
              AND    S_MIN.MEASURE      = R.V_MEASURE
              AND    S_MIN.DOM_EXP      = R.V_DOM_EXP
              AND    S_MIN.FCST_TYPE    = R.V_FCST_TYPE
              AND    S_MIN.INCOTERMS    = R.V_INCOTERMS
              AND    S_MIN.MEASURE      = 'LOC'
              AND    S_MIN.YYYYMMDD     < R.V_YYYYMMDD) AS MIN_YYYYMMDD
            ,(SELECT NVL(MIN(S_MAX.YYYYMMDD), '')
              FROM   SCM_MGR.SCM_MST_FUTURE_PRICE S_MAX
              WHERE  S_MAX.DIVISION_ID  = R.V_DIVISION_ID
              AND    S_MAX.PROJECT_CODE = R.V_PROJECT_CODE
              AND    S_MAX.SCM_SITE_ID  = R.V_SCM_SITE_ID
              AND    S_MAX.PLANT_SITE_ID= R.V_PLANT_SITE_ID
              AND    S_MAX.ITEM_ID      = R.V_ITEM_ID
              AND    S_MAX.CURRENCY     = R.V_CURRENCY
              AND    S_MAX.MEASURE      = R.V_MEASURE
              AND    S_MAX.DOM_EXP      = R.V_DOM_EXP
              AND    S_MAX.FCST_TYPE    = R.V_FCST_TYPE
              AND    S_MAX.INCOTERMS    = R.V_INCOTERMS
              AND    S_MAX.MEASURE      = 'LOC'
              AND    S_MAX.YYYYMMDD     > R.V_YYYYMMDD) AS MAX_YYYYMMDD
        FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
        WHERE  1 = 1
        AND    R.V_MEASURE = 'LOC'
        AND    R.V_ACTIVE_FLAG <> 'D'   -- 2022.07.22
    )
    , W_RETURN AS
    (
        SELECT
             R.V_ROWNUM
            ,(CASE WHEN S.DIVISION_ID = '40' THEN S.PROJECT_CODE ELSE C.END_CUSTOMER END) AS END_CUSTOMER
            ,S.PROJECT_CODE, S.SCM_SITE_ID, S.ITEM_ID, S.INCOTERMS, S.FCST_TYPE, S.CURRENCY
            ,S.DIVISION_ID, S.PLANT_SITE_ID, S.MEASURE, S.DOM_EXP
            ,R.V_YYYYMMDD AS CH_YYYYMMDD, CAST(R.V_PRICE AS NUMBER(13,3)) AS CH_PRICE
            ,S.YYYYMMDD   AS ST_YYYYMMDD, CAST(S.PRICE   AS NUMBER(13,3)) AS ST_PRICE
            ,ROW_NUMBER() OVER (PARTITION BY R.V_ROWNUM, R.V_YYYYMMDD ORDER BY R.V_ROWNUM, R.V_YYYYMMDD) AS REP_ROWNUM
        FROM   SCM_MGR.GT_FCSV_RESULTS_MST R
        INNER JOIN SCM_MGR.SCM_MST_FUTURE_PRICE S
            ON  S.DIVISION_ID  = R.V_DIVISION_ID
            AND S.PROJECT_CODE = R.V_PROJECT_CODE
            AND S.SCM_SITE_ID  = R.V_SCM_SITE_ID
            AND S.PLANT_SITE_ID= R.V_PLANT_SITE_ID
            AND S.ITEM_ID      = R.V_ITEM_ID
            AND S.CURRENCY     = R.V_CURRENCY
            AND S.MEASURE      = R.V_MEASURE
            AND S.DOM_EXP      = R.V_DOM_EXP
            AND S.FCST_TYPE    = R.V_FCST_TYPE
            AND S.INCOTERMS    = R.V_INCOTERMS
        INNER JOIN W_MIN_MAX_DATE W
            ON  R.V_ROWNUM     = W.ROWNUMVAL
            AND R.V_YYYYMMDD   = W.YYYYMMDD
        LEFT JOIN SCM_MGR.SCM_MST_SITE C
            ON  S.DIVISION_ID = C.DIVISION_ID
            AND S.SCM_SITE_ID = C.SCM_SITE_ID
            AND C.SITE_TYPE   = 'SALES'
        JOIN
        (
            SELECT SEGMENT1 AS DIVISION_ID, SEGMENT2 AS RANGE_VAL
            FROM   SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
            WHERE  VALID_YN    = 'Y'
            AND    LOOKUP_TYPE = 'SALES_PRICE_RANGE_RATE'
        ) L
            ON  S.DIVISION_ID = L.DIVISION_ID
        WHERE  S.MEASURE  = 'LOC'
        AND    C.VALID_YN = 'Y'
        AND    (S.PRICE * L.RANGE_VAL) < ABS(S.PRICE - R.V_PRICE)
        AND    S.YYYYMMDD IN (W.MIN_YYYYMMDD, W.MAX_YYYYMMDD)
    )
    SELECT *
    FROM   W_RETURN
    WHERE  REP_ROWNUM = 1
    ORDER BY 1, 2, 3, 8, 9;

    -- 종료 LOG
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure @@@##########';
    V_DESCRIPTION := 'delete_count: ' || TO_CHAR(N_DELETE_COUNT) || ' / insert_count: ' || TO_CHAR(N_INSERT_COUNT);
    D_EVENT_DATE  := SYSDATE;
    BEGIN
        SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
    END;

    -- DML 결과 반환 커서 (DML 직후 SQL%ROWCOUNT는 마지막 INSERT 건수이므로 N_INSERT_COUNT 사용)
    N_LOG_COUNT := N_INSERT_COUNT;

    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;

    -- 트랜잭션 (COMMIT) - 프로시저 종료 직전 1회
    COMMIT;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        --[E20261021-DMF0020SAVECLOB] BEGIN-NEW A4 : IN CLOB 진단 JSON = SQL 컨텍스트 RETURNING CLOB (PL/SQL 대입 JSON_OBJECT 는 VARCHAR2(4000) 반환이라 대량 시 ORA-40478 로 원래 오류가 가려짐) + 로그 VARCHAR2 한도 4000 절단 (hook #106 §3)
        BEGIN
            SELECT JSON_OBJECT(
                'P_ACTIVE_FLAG'      VALUE P_ACTIVE_FLAG,
                'P_DIVISION_ID'      VALUE P_DIVISION_ID,
                'P_PROJECT_CODE'     VALUE P_PROJECT_CODE,
                'P_SCM_SITE_ID'      VALUE P_SCM_SITE_ID,
                'P_PLANT_SITE_ID'    VALUE P_PLANT_SITE_ID,
                'P_ITEM_ID'          VALUE P_ITEM_ID,
                'P_YYYYMMDD'         VALUE P_YYYYMMDD,
                'P_CURRENCY'         VALUE P_CURRENCY,
                'P_MEASURE'          VALUE P_MEASURE,
                'P_DOM_EXP'          VALUE P_DOM_EXP,
                'P_FCST_TYPE'        VALUE P_FCST_TYPE,
                'P_INCOTERMS'        VALUE P_INCOTERMS,
                'P_PRICE'            VALUE P_PRICE,
                'P_CREATED_BY'       VALUE P_CREATED_BY,
                'P_CREATION_DATE'    VALUE P_CREATION_DATE,
                'P_LAST_UPDATED_BY'  VALUE P_LAST_UPDATED_BY,
                'P_ROWNUM'           VALUE P_ROWNUM
                RETURNING CLOB)
              INTO V_PROC_INPUT
              FROM DUAL;
            V_PROC_INPUT := DBMS_LOB.SUBSTR(V_PROC_INPUT, 4000, 1);
        EXCEPTION
            WHEN OTHERS THEN
                V_PROC_INPUT := '{"PARAMS":"(unavailable) ' || REPLACE(SUBSTR(SQLERRM, 1, 200), '"', '''') || '"}';
        END;
        --[E20261021-DMF0020SAVECLOB] END-NEW A4
        /*[E20261021-DMF0020SAVECLOB] BEGIN-ORIG A4
        V_PROC_INPUT  := JSON_OBJECT(
            'P_ACTIVE_FLAG'     VALUE P_ACTIVE_FLAG,
            'P_DIVISION_ID'     VALUE P_DIVISION_ID,
            'P_PROJECT_CODE'    VALUE P_PROJECT_CODE,
            'P_SCM_SITE_ID'     VALUE P_SCM_SITE_ID,
            'P_PLANT_SITE_ID'   VALUE P_PLANT_SITE_ID,
            'P_ITEM_ID'         VALUE P_ITEM_ID,
            'P_YYYYMMDD'        VALUE P_YYYYMMDD,
            'P_CURRENCY'        VALUE P_CURRENCY,
            'P_MEASURE'         VALUE P_MEASURE,
            'P_DOM_EXP'         VALUE P_DOM_EXP,
            'P_FCST_TYPE'       VALUE P_FCST_TYPE,
            'P_INCOTERMS'       VALUE P_INCOTERMS,
            'P_PRICE'           VALUE P_PRICE,
            'P_CREATED_BY'      VALUE P_CREATED_BY,
            'P_CREATION_DATE'   VALUE P_CREATION_DATE,
            'P_LAST_UPDATED_BY' VALUE P_LAST_UPDATED_BY,
            'P_ROWNUM'          VALUE P_ROWNUM
        );
        [E20261021-DMF0020SAVECLOB] END-ORIG A4 */
        V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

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
          ' / BACKTRACE=' || V_BACKTRACE
        );
END P_DMF0020_SAVE_SCM_MST_FUTURE_PRICE_ALL;