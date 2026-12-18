-- SOURCE-FRESH: SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_SMALL PROCEDURE LAST_DDL=2026-12-08 18:16:55 FETCHED=2026-12-17 11:34 DB=ZIOUI1
-- SOURCE-FRESH: SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_SMALL_S PROCEDURE LAST_DDL=2026-12-05 16:12:38 FETCHED=2026-12-17 11:34 DB=ZIOUI1
-- SOURCE-FRESH: SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S PROCEDURE LAST_DDL=2026-12-15 11:18:43 FETCHED=2026-12-17 11:34 DB=ZIOUI1
-- SOURCE-FRESH: SCM_MGR.PR_SCP_ANL_TACT_TIME PROCEDURE LAST_DDL=2026-12-05 16:26:55 FETCHED=2026-12-17 12:52 DB=ZIOUI1
-- SOURCE-FRESH: NEW-OBJECT SCM_MGR.GT_ANL_TACT_TIME_NEW TABLE FETCHED=2026-12-17 13:05 DB=ZIOUI1
-- PR_SCP_ANL_CREATE_DATA 속도 개선 일괄. PROCEDURE 4개, 바꿀 곳 14곳, 새 임시 표 1개. 바꿀 곳을 먼저 전부 찾고 나서 컴파일함. 인덱스 추가 없음
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 프로시저를 하나도 바꾸지 않고 멈춤
-- [E20261217-LLHASH] SMALL, SMALL_S 의 GT_XPGS_LINELOAD 적재 SELECT 에 USE_HASH(M) (AS-IS LEFT HASH JOIN)
-- [E20261217-PKHASH] SMALL_PACK_S 의 CHILD_ITEM_ID MERGE 에 USE_HASH(IA) NO_PUSH_PRED(IA) (AS-IS HASH 추가 의도)
-- [E20261217-TACTDIF] PR_SCP_ANL_TACT_TIME 당월 이후 행을 지우고 다시 넣던 것을 GT_ANL_TACT_TIME_NEW 에 만든 뒤 바뀐 행만 반영
-- [E20261217-DS2] PR_SCP_ANL_TACT_TIME 본문 첫 줄 세션 동적 표본 2 (임시 표 행 수 추정)
-- 원문은 ZB_CRTDATA_PERF_20261217 에 보관. 되돌림은 99_ROLLBACK.sql
SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_CRTDATA_PERF_20261217';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_CRTDATA_PERF_20261217 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_ANL_TACT_TIME_NEW';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE GLOBAL TEMPORARY TABLE SCM_MGR.GT_ANL_TACT_TIME_NEW
      (
          DIVISION_ID       VARCHAR2(30 CHAR),
          SCM_SITE_ID       VARCHAR2(30 CHAR),
          OPERATION_ID      VARCHAR2(30 CHAR),
          LINE_ID           VARCHAR2(50 CHAR),
          ITEM_ID           VARCHAR2(50 CHAR),
          YYYYMMDD          VARCHAR2(8 CHAR),
          TACT_TIME         NUMBER(20,10),
          CREATED_BY        VARCHAR2(150 CHAR),
          CREATION_DATE     DATE,
          LAST_UPDATED_BY   VARCHAR2(150 CHAR),
          LAST_UPDATE_DATE  DATE,
          ATTRIBUTE1        VARCHAR2(150 CHAR),
          ATTRIBUTE2        VARCHAR2(150 CHAR),
          ATTRIBUTE3        VARCHAR2(150 CHAR),
          ATTRIBUTE4        VARCHAR2(150 CHAR),
          ATTRIBUTE5        VARCHAR2(150 CHAR),
          ATTRIBUTE6        VARCHAR2(150 CHAR),
          ATTRIBUTE7        VARCHAR2(150 CHAR),
          ATTRIBUTE8        VARCHAR2(150 CHAR),
          ATTRIBUTE9        VARCHAR2(150 CHAR),
          ATTRIBUTE10       VARCHAR2(150 CHAR),
          CONSTRAINT PK_GT_ANL_TACT_TIME_NEW PRIMARY KEY (DIVISION_ID, SCM_SITE_ID, OPERATION_ID, LINE_ID, ITEM_ID, YYYYMMDD)
      ) ON COMMIT DELETE ROWS';
    DBMS_OUTPUT.PUT_LINE('[생성] GT_ANL_TACT_TIME_NEW');
  ELSE
    DBMS_OUTPUT.PUT_LINE('[있음] GT_ANL_TACT_TIME_NEW');
  END IF;
END;
/

DECLARE
  SRC   CLOB;
  ORG1 CLOB; SRC1 CLOB; CHG1 NUMBER;
  ORG2 CLOB; SRC2 CLOB; CHG2 NUMBER;
  ORG3 CLOB; SRC3 CLOB; CHG3 NUMBER;
  ORG4 CLOB; SRC4 CLOB; CHG4 NUMBER;
  BAD   NUMBER := 0;
  U     NUMBER := 0;
  N     NUMBER := 0;
  CHG   NUMBER := 0;
  E     NUMBER := 0;

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE A(P_OLD VARCHAR2, P_NEW VARCHAR2) IS
    /* 띄어쓰기, 줄바꿈, '--' 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음 */
    O   VARCHAR2(32767) := REPLACE(P_OLD, CHR(13));
    X   VARCHAR2(32767) := REPLACE(P_NEW, CHR(13));
    TYPE T_TOK IS TABLE OF VARCHAR2(4000) INDEX BY PLS_INTEGER;
    TK  T_TOK;
    NT  PLS_INTEGER := 0;
    LN  VARCHAR2(32767);
    WD  VARCHAR2(4000);
    P   PLS_INTEGER;
    Q   PLS_INTEGER;
    K   NUMBER := 0;
    I   NUMBER := 1;
    EP  NUMBER;
    Q0  NUMBER;
    FS  NUMBER;
    FE  NUMBER;
    LEN NUMBER;
    LNO NUMBER;
    C   VARCHAR2(4);
    OK  BOOLEAN;
  BEGIN
    IF DBMS_LOB.INSTR(SRC, X) > 0 THEN
      W('[건너뜀] 이미 바뀐 곳: ' || SUBSTR(REPLACE(X, CHR(10), ' '), 1, 120)); RETURN;
    END IF;
    P := 1;
    WHILE P <= LENGTH(O) LOOP
      Q := INSTR(O, CHR(10), P);
      IF Q = 0 THEN Q := LENGTH(O) + 1; END IF;
      LN := REPLACE(SUBSTR(O, P, Q - P), CHR(9), ' ');
      P := Q + 1;
      IF LTRIM(LN) LIKE '--%' THEN
        LN := NULL;
      END IF;
      LOOP
        LN := LTRIM(LN);
        EXIT WHEN LN IS NULL;
        Q := INSTR(LN, ' ');
        IF Q = 0 THEN WD := LN; LN := NULL; ELSE WD := SUBSTR(LN, 1, Q - 1); LN := SUBSTR(LN, Q); END IF;
        NT := NT + 1; TK(NT) := WD;
      END LOOP;
    END LOOP;
    LEN := DBMS_LOB.GETLENGTH(SRC);
    LOOP
      I := DBMS_LOB.INSTR(SRC, TK(1), I);
      EXIT WHEN NVL(I, 0) = 0;
      EP := I + LENGTH(TK(1));
      OK := TRUE;
      FOR J IN 2 .. NT LOOP
        Q0 := EP;
        WHILE EP <= LEN LOOP
          C := DBMS_LOB.SUBSTR(SRC, 1, EP);
          IF C IN (' ', CHR(9), CHR(10)) THEN
            EP := EP + 1;
          ELSIF DBMS_LOB.SUBSTR(SRC, 2, EP) = '--' THEN
            Q := DBMS_LOB.INSTR(SRC, CHR(10), EP);
            IF NVL(Q, 0) = 0 THEN EP := LEN + 1; ELSE EP := Q + 1; END IF;
          ELSE
            EXIT;
          END IF;
        END LOOP;
        IF EP = Q0 OR NVL(DBMS_LOB.SUBSTR(SRC, LENGTH(TK(J)), EP), CHR(0)) <> TK(J) THEN
          OK := FALSE; EXIT;
        END IF;
        EP := EP + LENGTH(TK(J));
      END LOOP;
      IF OK THEN K := K + 1; FS := I; FE := EP; END IF;
      I := I + 1;
    END LOOP;
    IF K <> 1 THEN
      BAD := BAD + 1; W('[중지] 바꿀 곳 ' || K || '건, 기대 1건: ' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 160));
    ELSE
      LNO := 1; Q := 1;
      LOOP
        Q := DBMS_LOB.INSTR(SRC, CHR(10), Q);
        EXIT WHEN NVL(Q, 0) = 0 OR Q >= FS;
        LNO := LNO + 1; Q := Q + 1;
      END LOOP;
      W('[일치] ' || LNO || '줄부터: ' || SUBSTR(REPLACE(X, CHR(10), ' '), 1, 100));
      SRC := SUBSTR(SRC, 1, FS - 1) || LTRIM(X, ' ' || CHR(9)) || SUBSTR(SRC, FE);
      CHG := CHG + 1;
    END IF;
  END;

  /* 다른 세션이 실행 중인 프로시저는 컴파일이 최대 15분 기다린 뒤 ORA-04021 로 끝나므로 먼저 확인함. 실행 중(ACTIVE) 세션만 셈. 쉬는(INACTIVE) 세션은 컴파일을 막지 않음(사내 재현 0.1초). V$ACCESS 권한이 없으면 -1(확인 못함, 그대로 컴파일) */
  FUNCTION INUSE(P_NAME VARCHAR2) RETURN NUMBER IS
    C NUMBER;
  BEGIN
    EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID WHERE A.OWNER = ''SCM_MGR'' AND A.OBJECT = :1 AND A.TYPE = ''PROCEDURE'' AND S.STATUS = ''ACTIVE'' AND A.SID <> TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))'
      INTO C USING P_NAME;
    RETURN C;
  EXCEPTION
    WHEN OTHERS THEN
      W('[확인 못함] V$ACCESS 조회 ' || SQLERRM);
      RETURN -1;
  END;

  FUNCTION LOADSRC(P_NAME VARCHAR2) RETURN CLOB IS
    T CLOB;
  BEGIN
    DBMS_LOB.CREATETEMPORARY(T, TRUE);
    FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = P_NAME ORDER BY LINE) LOOP
      DBMS_LOB.WRITEAPPEND(T, LENGTH(R.TEXT), R.TEXT);
    END LOOP;
    IF DBMS_LOB.GETLENGTH(T) = 0 THEN
      RAISE_APPLICATION_ERROR(-20997, P_NAME || ' PROCEDURE 원문 없음');
    END IF;
    RETURN T;
  END;
BEGIN
  /* 1. PR_SCP_XLS_PSI_GLOBAL_SMALL : 1곳 */
  ORG1 := LOADSRC('PR_SCP_XLS_PSI_GLOBAL_SMALL');
  SRC := REPLACE(ORG1, CHR(13)); CHG := 0;
  A(q'^WEEK_COLUMN
             )
        SELECT A.DIVISION_ID
             , A.SCM_SITE_ID
             , A.OPERATION_GROUP^', q'^WEEK_COLUMN
             )
        /* [E20261217-LLHASH] M(형교환 근무 달력) 해시 조인 지정. AS-IS 는 LEFT HASH JOIN. 계획 행 수를 낮게 추정하면 행마다 IDX01_SCM_WORK_CALENDAR_M 을 읽음(클라우드 2026-12-16 회차 568초, 사내 재현 357초 → 1.7초) */
        SELECT /*+ USE_HASH(M) */ A.DIVISION_ID
             , A.SCM_SITE_ID
             , A.OPERATION_GROUP^');
  SRC1 := SRC; CHG1 := CHG;

  /* 2. PR_SCP_XLS_PSI_GLOBAL_SMALL_S : 1곳 */
  ORG2 := LOADSRC('PR_SCP_XLS_PSI_GLOBAL_SMALL_S');
  SRC := REPLACE(ORG2, CHR(13)); CHG := 0;
  A(q'^WEEK_COLUMN
                 )
            SELECT /* DISTINCT */
                   A.DIVISION_ID^', q'^WEEK_COLUMN
                 )
            /* [E20261217-LLHASH] M(형교환 근무 달력) 해시 조인 지정. AS-IS 는 LEFT HASH JOIN. 계획 행 수를 낮게 추정하면 행마다 IDX01_SCM_WORK_CALENDAR_M 을 읽음(클라우드 2026-12-16 회차 568초, 사내 재현 357초 → 1.7초) */
            SELECT /*+ USE_HASH(M) */ /* DISTINCT */
                   A.DIVISION_ID^');
  SRC2 := SRC; CHG2 := CHG;

  /* 3. PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S : 1곳 */
  ORG3 := LOADSRC('PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S');
  SRC := REPLACE(ORG3, CHR(13)); CHG := 0;
  A(q'^MERGE INTO SCP_XLS_PSI_GLOBAL_SMALL_PACK A
        USING ( SELECT SA.MODEL_ID
                     , MAX(SA.CHILD_ITEM_ID) AS CHILD_ITEM_ID^', q'^/* [E20261217-PKHASH] IA 해시 조인 지정, 조건 밀어넣기 막음(2025.09.02 HASH 추가 의도). 대상 행 수를 낮게 추정하면 행마다 BOM 뷰 전체를 다시 계산함(클라우드 2026-12-16 회차 461초, 사내 재현 210초 → 2.5초) */
        MERGE /*+ USE_HASH(IA) NO_PUSH_PRED(IA) */ INTO SCP_XLS_PSI_GLOBAL_SMALL_PACK A
        USING ( SELECT SA.MODEL_ID
                     , MAX(SA.CHILD_ITEM_ID) AS CHILD_ITEM_ID^');
  SRC3 := SRC; CHG3 := CHG;

  /* 4. PR_SCP_ANL_TACT_TIME : 11곳 */
  ORG4 := LOADSRC('PR_SCP_ANL_TACT_TIME');
  SRC := REPLACE(ORG4, CHR(13)); CHG := 0;
  A(q'^BEGIN
    O_RETURN := 0;  /* 반환값 초기화 */^', q'^BEGIN
    /* [E20261217-DS2] 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비 */
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';
    O_RETURN := 0;  /* 반환값 초기화 */^');
  A(q'^        DELETE
          FROM SCP_ANL_TACT_TIME
         WHERE 1 = 1
           AND YYYYMMDD    >= V_BUCKET_YYYYMM0 || '01'  /*
           AND DIVISION_ID  = V_DIVISION_ID;^', q'^        /* [E20261217-TACTDIF] 당월 이후 행을 지우고 다시 넣던 것을 임시 표에 새로 만든 뒤 끝에서 바뀐 행만 반영함(삭제, 입력 370만 행의 색인 정리 시간 줄임) */
        /* 원문 : DELETE FROM SCP_ANL_TACT_TIME WHERE YYYYMMDD >= V_BUCKET_YYYYMM0 || '01' AND DIVISION_ID = V_DIVISION_ID */
        DELETE FROM GT_ANL_TACT_TIME_NEW;^');
  A(q'^        /* 2.1 OUTSOURCING VENDOR */
        INSERT
          INTO SCP_ANL_TACT_TIME^', q'^        /* 2.1 OUTSOURCING VENDOR */
        INSERT
          INTO GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */^');
  A(q'^        /* 2.2 ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */
        INSERT
          INTO SCP_ANL_TACT_TIME^', q'^        /* 2.2 ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */
        INSERT
          INTO GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */^');
  A(q'^        /* 2.3 당차월 사내 TACT TIME */
        INSERT
          INTO SCP_ANL_TACT_TIME^', q'^        /* 2.3 당차월 사내 TACT TIME */
        INSERT
          INTO GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */^');
  A(q'^        /* 2.4 차차월이후  사내 TACT TIME = SCP TACT TIME */
        INSERT
          INTO SCP_ANL_TACT_TIME^', q'^        /* 2.4 차차월이후  사내 TACT TIME = SCP TACT TIME */
        INSERT
          INTO GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */^');
  A(q'^        MERGE INTO SCP_ANL_TACT_TIME X
        USING (SELECT /*+ LEADING(Y A) USE_HASH(A) */
                      A.ROWID          AS RID
                    , MAX(Y.TACT_TIME) AS TACT_TIME
                 FROM SCP_ANL_TACT_TIME A^', q'^        /* [E20261217-TACTDIF] 3-1. 이번 계산 행(당월 이후) : 원문 문장 그대로 임시 표에 반영 */
        MERGE INTO GT_ANL_TACT_TIME_NEW X
        USING (SELECT /*+ LEADING(Y A) USE_HASH(A) */
                      A.ROWID          AS RID
                    , MAX(Y.TACT_TIME) AS TACT_TIME
                 FROM GT_ANL_TACT_TIME_NEW A^');
  A(q'^                   , X.LAST_UPDATED_BY  = 'EXCEPT'
                   , X.LAST_UPDATE_DATE = SYSDATE;^', q'^                   , X.LAST_UPDATED_BY  = 'EXCEPT'
                   , X.LAST_UPDATE_DATE = SYSDATE;

        /* [E20261217-TACTDIF] 3-2. 당월 이전 행 : SCP_ANL_TACT_TIME 에 반영 */
        MERGE INTO SCP_ANL_TACT_TIME X
        USING (SELECT /*+ LEADING(Y A) USE_HASH(A) */
                      A.ROWID          AS RID
                    , MAX(Y.TACT_TIME) AS TACT_TIME
                 FROM SCP_ANL_TACT_TIME A
                    , (SELECT DIVISION_ID
                            , PLANT_SITE_ID AS SCM_SITE_ID
                            , OPERATION_ID
                            , LINE_ID
                            , ITEM_ID
                            , TACT_TIME_START_DATE
                            , TACT_TIME_END_DATE
                            , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                         FROM SCP_MST_TACT_TIME_EXCEPT
                        WHERE DIVISION_ID         = V_DIVISION_ID
                          AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
                        UNION
                       /* -- ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */
                       SELECT DIVISION_ID
                            , PLANT_SITE_ID AS SCM_SITE_ID
                            , OPERATION_ID
                            , LINE_ID
                            , ITEM_ID
                            , TACT_TIME_START_DATE
                            , TACT_TIME_END_DATE
                            , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                         FROM SCP_MST_TACT_TIME_EXCEPT_OSP
                        WHERE DIVISION_ID         = V_DIVISION_ID
                          AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
                      ) Y
                WHERE 0 = 0
                  AND A.DIVISION_ID   = Y.DIVISION_ID
                  AND A.SCM_SITE_ID   = Y.SCM_SITE_ID
                  AND A.OPERATION_ID  = Y.OPERATION_ID
                  AND A.LINE_ID       = Y.LINE_ID
                  AND A.ITEM_ID       = Y.ITEM_ID
                  AND A.YYYYMMDD     >= Y.TACT_TIME_START_DATE
                  AND A.YYYYMMDD     <= Y.TACT_TIME_END_DATE
                  AND A.DIVISION_ID   = V_DIVISION_ID
                  AND A.YYYYMMDD      < V_BUCKET_YYYYMM0 || '01'  /* 당월 이후 행은 위 임시 표에서 반영함 */
                GROUP BY A.ROWID
              ) S
           ON (X.ROWID = S.RID)
         WHEN MATCHED THEN
              UPDATE
                 SET X.TACT_TIME        = S.TACT_TIME
                   , X.LAST_UPDATED_BY  = 'EXCEPT'
                   , X.LAST_UPDATE_DATE = SYSDATE
               WHERE DECODE(X.TACT_TIME, S.TACT_TIME, 0, 1) = 1  /* 값이 같은 행은 갱신하지 않음 */
                  OR X.LAST_UPDATED_BY <> 'EXCEPT';^');
  A(q'^            UPDATE SCP_ANL_TACT_TIME T
               SET T.ATTRIBUTE2 =^', q'^            UPDATE GT_ANL_TACT_TIME_NEW T  /* [E20261217-TACTDIF] */
               SET T.ATTRIBUTE2 =^');
  A(q'^            UPDATE SCP_ANL_TACT_TIME
               SET TACT_TIME = CASE WHEN ROUND(TO_NUMBER(ATTRIBUTE2), 10) = 0^', q'^            UPDATE GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */
               SET TACT_TIME = CASE WHEN ROUND(TO_NUMBER(ATTRIBUTE2), 10) = 0^');
  A(q'^        END IF;

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00600 ';^', q'^        END IF;

        /* [E20261217-TACTDIF] 이번 계산 결과(GT_ANL_TACT_TIME_NEW)를 SCP_ANL_TACT_TIME 에 반영. 없어진 행 삭제, 값이 바뀐 행 갱신, 새 행 입력. 값이 같은 행은 손대지 않음 */
        DELETE
          FROM SCP_ANL_TACT_TIME A
         WHERE A.DIVISION_ID  = V_DIVISION_ID
           AND A.YYYYMMDD    >= V_BUCKET_YYYYMM0 || '01'
           AND NOT EXISTS (SELECT 1
                             FROM GT_ANL_TACT_TIME_NEW G
                            WHERE G.DIVISION_ID  = A.DIVISION_ID
                              AND G.SCM_SITE_ID  = A.SCM_SITE_ID
                              AND G.OPERATION_ID = A.OPERATION_ID
                              AND G.LINE_ID      = A.LINE_ID
                              AND G.ITEM_ID      = A.ITEM_ID
                              AND G.YYYYMMDD     = A.YYYYMMDD);

        MERGE INTO SCP_ANL_TACT_TIME X
        USING GT_ANL_TACT_TIME_NEW G
           ON (    X.DIVISION_ID = G.DIVISION_ID
               AND X.SCM_SITE_ID = G.SCM_SITE_ID
               AND X.OPERATION_ID = G.OPERATION_ID
               AND X.LINE_ID = G.LINE_ID
               AND X.ITEM_ID = G.ITEM_ID
               AND X.YYYYMMDD = G.YYYYMMDD)
         WHEN MATCHED THEN
              UPDATE
                 SET X.TACT_TIME = G.TACT_TIME
                   , X.CREATED_BY = G.CREATED_BY
                   , X.CREATION_DATE = G.CREATION_DATE
                   , X.LAST_UPDATED_BY = G.LAST_UPDATED_BY
                   , X.LAST_UPDATE_DATE = G.LAST_UPDATE_DATE
                   , X.ATTRIBUTE1 = G.ATTRIBUTE1
                   , X.ATTRIBUTE2 = G.ATTRIBUTE2
                   , X.ATTRIBUTE3 = G.ATTRIBUTE3
                   , X.ATTRIBUTE4 = G.ATTRIBUTE4
                   , X.ATTRIBUTE5 = G.ATTRIBUTE5
                   , X.ATTRIBUTE6 = G.ATTRIBUTE6
                   , X.ATTRIBUTE7 = G.ATTRIBUTE7
                   , X.ATTRIBUTE8 = G.ATTRIBUTE8
                   , X.ATTRIBUTE9 = G.ATTRIBUTE9
                   , X.ATTRIBUTE10 = G.ATTRIBUTE10
               WHERE DECODE(X.TACT_TIME, G.TACT_TIME, 0, 1)
                     + DECODE(X.CREATED_BY, G.CREATED_BY, 0, 1)
                     + DECODE(X.LAST_UPDATED_BY, G.LAST_UPDATED_BY, 0, 1)
                     + DECODE(X.ATTRIBUTE1, G.ATTRIBUTE1, 0, 1)
                     + DECODE(X.ATTRIBUTE2, G.ATTRIBUTE2, 0, 1)
                     + DECODE(X.ATTRIBUTE3, G.ATTRIBUTE3, 0, 1)
                     + DECODE(X.ATTRIBUTE4, G.ATTRIBUTE4, 0, 1)
                     + DECODE(X.ATTRIBUTE5, G.ATTRIBUTE5, 0, 1)
                     + DECODE(X.ATTRIBUTE6, G.ATTRIBUTE6, 0, 1)
                     + DECODE(X.ATTRIBUTE7, G.ATTRIBUTE7, 0, 1)
                     + DECODE(X.ATTRIBUTE8, G.ATTRIBUTE8, 0, 1)
                     + DECODE(X.ATTRIBUTE9, G.ATTRIBUTE9, 0, 1)
                     + DECODE(X.ATTRIBUTE10, G.ATTRIBUTE10, 0, 1) > 0
         WHEN NOT MATCHED THEN
              INSERT (DIVISION_ID, SCM_SITE_ID, OPERATION_ID, LINE_ID, ITEM_ID, YYYYMMDD, TACT_TIME, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10)
              VALUES (G.DIVISION_ID, G.SCM_SITE_ID, G.OPERATION_ID, G.LINE_ID, G.ITEM_ID, G.YYYYMMDD, G.TACT_TIME, G.CREATED_BY, G.CREATION_DATE, G.LAST_UPDATED_BY, G.LAST_UPDATE_DATE, G.ATTRIBUTE1, G.ATTRIBUTE2, G.ATTRIBUTE3, G.ATTRIBUTE4, G.ATTRIBUTE5, G.ATTRIBUTE6, G.ATTRIBUTE7, G.ATTRIBUTE8, G.ATTRIBUTE9, G.ATTRIBUTE10);

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00600 ';^');
  /* 실제 표 SCP_ANL_TACT_TIME 을 쓰는 문장이 사내 적용본과 같은 5곳인지 확인(다른 문장이 더 있으면 임시 표로 못 옮긴 것이라 멈춤) */
  N := REGEXP_COUNT(SRC, '(INTO|UPDATE|FROM|JOIN|,)[[:space:]]*SCP_ANL_TACT_TIME([^_A-Za-z0-9$#.]|$)', 1, 'i');
  IF N = 5 THEN
    W('[일치] 실제 표 쓰는 문장 ' || N || '곳');
  ELSE
    W('[중지] 실제 표 쓰는 문장 ' || N || '곳, 기대 5곳');
    BAD := BAD + 1;
  END IF;
  SRC4 := SRC; CHG4 := CHG;

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  W('[바꿀 곳] ' || (CHG1 + CHG2 + CHG3 + CHG4) || '곳');

  IF CHG1 = 0 THEN
    W('[건너뜀] PR_SCP_XLS_PSI_GLOBAL_SMALL 이미 적용됨');
  ELSIF INUSE('PR_SCP_XLS_PSI_GLOBAL_SMALL') > 0 THEN
    U := U + 1;
    W('[사용 중] PR_SCP_XLS_PSI_GLOBAL_SMALL 을 실행 중인 세션이 있어 바꾸지 않음. 06_WAIT_CHECK 3번으로 세션 확인, 배치가 끝난 뒤 10_PATCH 다시 실행');
  ELSE
    INSERT INTO SCM_MGR.ZB_CRTDATA_PERF_20261217 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PR_SCP_XLS_PSI_GLOBAL_SMALL', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL'), SYSDATE, ORG1
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_CRTDATA_PERF_20261217 B WHERE B.OBJ_NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC1;
      W('[적용] PR_SCP_XLS_PSI_GLOBAL_SMALL');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG1;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PR_SCP_XLS_PSI_GLOBAL_SMALL');
    END;
  END IF;

  IF CHG2 = 0 THEN
    W('[건너뜀] PR_SCP_XLS_PSI_GLOBAL_SMALL_S 이미 적용됨');
  ELSIF INUSE('PR_SCP_XLS_PSI_GLOBAL_SMALL_S') > 0 THEN
    U := U + 1;
    W('[사용 중] PR_SCP_XLS_PSI_GLOBAL_SMALL_S 을 실행 중인 세션이 있어 바꾸지 않음. 06_WAIT_CHECK 3번으로 세션 확인, 배치가 끝난 뒤 10_PATCH 다시 실행');
  ELSE
    INSERT INTO SCM_MGR.ZB_CRTDATA_PERF_20261217 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S'), SYSDATE, ORG2
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_CRTDATA_PERF_20261217 B WHERE B.OBJ_NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC2;
      W('[적용] PR_SCP_XLS_PSI_GLOBAL_SMALL_S');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG2;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PR_SCP_XLS_PSI_GLOBAL_SMALL_S');
    END;
  END IF;

  IF CHG3 = 0 THEN
    W('[건너뜀] PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S 이미 적용됨');
  ELSIF INUSE('PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S') > 0 THEN
    U := U + 1;
    W('[사용 중] PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S 을 실행 중인 세션이 있어 바꾸지 않음. 06_WAIT_CHECK 3번으로 세션 확인, 배치가 끝난 뒤 10_PATCH 다시 실행');
  ELSE
    INSERT INTO SCM_MGR.ZB_CRTDATA_PERF_20261217 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S'), SYSDATE, ORG3
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_CRTDATA_PERF_20261217 B WHERE B.OBJ_NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC3;
      W('[적용] PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG3;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S');
    END;
  END IF;

  IF CHG4 = 0 THEN
    W('[건너뜀] PR_SCP_ANL_TACT_TIME 이미 적용됨');
  ELSIF INUSE('PR_SCP_ANL_TACT_TIME') > 0 THEN
    U := U + 1;
    W('[사용 중] PR_SCP_ANL_TACT_TIME 을 실행 중인 세션이 있어 바꾸지 않음. 06_WAIT_CHECK 3번으로 세션 확인, 배치가 끝난 뒤 10_PATCH 다시 실행');
  ELSE
    INSERT INTO SCM_MGR.ZB_CRTDATA_PERF_20261217 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PR_SCP_ANL_TACT_TIME', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = 'PR_SCP_ANL_TACT_TIME'), SYSDATE, ORG4
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_CRTDATA_PERF_20261217 B WHERE B.OBJ_NAME = 'PR_SCP_ANL_TACT_TIME');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC4;
      W('[적용] PR_SCP_ANL_TACT_TIME');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG4;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PR_SCP_ANL_TACT_TIME');
    END;
  END IF;

  IF U > 0 THEN
    RAISE_APPLICATION_ERROR(-20996, '실행 중이라 바꾸지 못한 프로시저 ' || U || '개. 위 [사용 중] 줄 확인 뒤 10_PATCH 다시 실행');
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME IN ('PR_SCP_XLS_PSI_GLOBAL_SMALL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S', 'PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S', 'PR_SCP_ANL_TACT_TIME');
  W('컴파일 오류 ' || E || '건');
END;
/
