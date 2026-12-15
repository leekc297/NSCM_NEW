-- SOURCE-FRESH: SCM_MGR.PKG_SSP0026 PACKAGE BODY LAST_DDL=2026-11-25 09:24:53 LINES=6389 FETCHED=2026-12-15 DB=클라우드(05_SOURCE_DUMP 회신 1~5000줄)
-- 12-14 판(SSP0026_PERF_CLOUD_20261214)을 대신함. 12-14 판은 1709줄 1곳이 클라우드 원문 1821줄 주석 줄과 달라 멈춤. 이 판은 그 곳을 주석 줄 앞에서 끝나게 줄임. 나머지 13곳은 같음
-- 적용 뒤 PACKAGE BODY 는 6550줄(6389 + 161)이 됨
-- PKG_SSP0026 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 14곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- Pack 출하 요청 조회 P_SSP0026_GET_SHIPMENT_REQUEST_PACK. 앞 패키지 SSP0026_PERF_CLOUD_20261209 적용 여부와 상관없이 이 파일 1개로 최신이 됨
-- 이번 변경에 새 힌트, 인덱스 없음. 12-09 변경의 NO_PUSH_PRED(IA) 1곳이 같이 들어 있음(이미 있으면 건너뜀)
-- 화면 열 때 조건이 빈 조회는 자료를 읽지 않음. 선적계획은 뷰 대신 원장 SCP_EGN_OTPT_SIPM_M 을 바로 읽음
-- 결과 조회는 품목, 사이트 중복을 먼저 없앤 뒤 이름을 붙임
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 ZB_SSP0026_PERF_20261214 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0026_PERF_20261214';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0026_PERF_20261214 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  SRC   CLOB;
  ORG   CLOB;
  BAD   NUMBER := 0;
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
BEGIN
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0026' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0026 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'`DBMS_LOB.CREATETEMPORARY(V_SQL, TRUE);
        DBMS_LOB.APPEND(V_SQL, 'SELECT DISTINCT TTT.* FROM (' || CHR(10)
          || '    SELECT T0.DIVISION_ID' || CHR(10)
          || '         , T0.ITEM_ID AS MODEL_ID' || CHR(10)
          || '         , NVL(IT.NICK_NAME, ''-'') AS NICK_NAME' || CHR(10)`', q'`DBMS_LOB.CREATETEMPORARY(V_SQL, TRUE);
        DBMS_LOB.APPEND(V_SQL, 'SELECT DISTINCT TTT.* FROM (' || CHR(10)
          || '    SELECT /*+ NO_PUSH_PRED(IA) */ T0.DIVISION_ID' || CHR(10)   /* [E20261209-SSP0026RUN] 2026.12.09 조회 속도 개선 : 출하 동결일 IA 에 조건을 밀어넣으면 작업 표 GT_0026_PIVOT 을 행마다 다시 읽음 */
          || '         , T0.ITEM_ID AS MODEL_ID' || CHR(10)
          || '         , NVL(IT.NICK_NAME, ''-'') AS NICK_NAME' || CHR(10)`');   /* 12-09 결과 조회 힌트 */
  A(q'`V_SCP_PLAN_TYPE             VARCHAR2(30 CHAR);
        V_SCP_SEQ                   NUMBER;
        V_PIVOT                     CLOB;`', q'`V_SCP_PLAN_TYPE             VARCHAR2(30 CHAR);
        V_SCP_SEQ                   NUMBER;
        V_SCP_PLAN_TAB              SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST();   /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026FG] 최신 주간 계획의 PLAN_ID */
        V_ONE_TAB                   SYS.ODCINUMBERLIST   := SYS.ODCINUMBERLIST(1);    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026RES] 값 1개 목록 */
        V_PIVOT                     CLOB;`');   /* 824줄 */
  A(q'`V_SCP_PLAN_TYPE           := NULL;
                V_SCP_SEQ                 := NULL;
        END;

        /*SCP_SHIP_PLAN Meausre 생성*/`', q'`V_SCP_PLAN_TYPE           := NULL;
                V_SCP_SEQ                 := NULL;
        END;

        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026FG] 계획 유형, 차수는 PLAN_ID 글자에서 잘라 쓰므로 PLAN_ID 를 먼저 1번 구해 둠 */
        IF V_DIVISION_ID IS NOT NULL AND V_SCP_PLAN_START_YYYYMMDD IS NOT NULL THEN
            SELECT DISTINCT M.PLAN_ID
              BULK COLLECT INTO V_SCP_PLAN_TAB
              FROM SCP_EGN_OTPT_SIPM_M M
             WHERE M.DIVISION_ID         = V_DIVISION_ID
               AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
               AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
               AND CASE WHEN REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')
                        THEN TO_NUMBER(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'))
                   END                   = V_SCP_SEQ;
        END IF;

        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026OPEN] 화면을 열 때 빈 조건으로 부르는 호출은 담을 행이 없어 적재를 건너뜀. 빈 값으로 만든 실행계획을 실제 조회가 다시 쓰는 것도 막음 */
        IF V_DIVISION_ID IS NOT NULL AND V_FROM_YYYYMMDD IS NOT NULL AND V_TO_YYYYMMDD IS NOT NULL THEN

        /*SCP_SHIP_PLAN Meausre 생성*/`');   /* 905줄 */
  A(q'`, A.LAST_UPDATE_DATE
                            FROM SCP_OPT_SHIPMENT_PLAN_V           A
                               , SCP_OPT_SHIPMENT_PLAN_PEGGING_V   D
                               , SCM_MST_SITE                    B`', q'`, A.LAST_UPDATE_DATE
                            FROM ( /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026FG] 출하 뷰 대신 원장을 바로 읽음. 집계 단위와 값 만드는 식은 뷰와 같음 */
                                   SELECT V_DIVISION_ID                              AS DIVISION_ID
                                        , V_SCP_PLAN_START_YYYYMMDD                  AS PLAN_START_YYYYMMDD
                                        , V_SCP_PLAN_TYPE                            AS PLAN_TYPE
                                        , V_SCP_SEQ                                  AS SEQ
                                        , S.SEQ_TXT
                                        , S.ORDER_ID
                                        , NVL(S.OPERATION_GROUP, '-')                AS OPERATION_GROUP
                                        , CAST(S.ITEM_ID AS VARCHAR2(50 CHAR))       AS ITEM_ID
                                        , NVL(S.TO_SITE_ID, '-')                     AS TO_SITE
                                        , NVL(S.FROM_SITE_ID, '-')                   AS FROM_SITE
                                        , S.BOD_ID
                                        , S.TRANSPORT_MODE
                                        , 'SHIP_PLAN'                                AS MEASURE
                                        , S.DEPARTURE_DATE                           AS YYYYMMDD
                                        , S.LAST_UPDATED_BY
                                        , S.LAST_UPDATE_DATE
                                     FROM ( SELECT REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$') AS SEQ_TXT
                                                 , M.ORDER_ID
                                                 , M.FROM_SITE_ID
                                                 , M.TO_SITE_ID
                                                 , M.ITEM_ID
                                                 , M.BOD_ID
                                                 , M.TRANSPORT_MODE
                                                 , M.OPERATION_GROUP
                                                 , M.DEPARTURE_DATE
                                                 , MAX(M.LAST_UPDATED_BY)            AS LAST_UPDATED_BY
                                                 , MAX(M.LAST_UPDATE_DATE)           AS LAST_UPDATE_DATE
                                              FROM SCP_EGN_OTPT_SIPM_M M
                                             WHERE M.DIVISION_ID         = V_DIVISION_ID
                                               AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                                               AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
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
                                          ) S
                                        , SCM_MST_PLAN P
                                    WHERE P.DIVISION_ID = V_DIVISION_ID
                                      AND P.PLAN_NAME   = V_SCP_PLAN_START_YYYYMMDD
                                      AND P.PLAN_CYCLE  = 'WEEKLY'
                                 )  A
                               , ( /* 오더 × 수요 단위 수량. 페깅 뷰가 함께 읽던 순소요 DM_PLN_NET_DEMAND 는 여기서 쓰지 않아 읽지 않음 */
                                   SELECT REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$') AS SEQ_TXT
                                        , M.ORDER_ID
                                        , CASE WHEN NVL(M.DEMAND_ID, 'UNPEGGING') = 'UNPEGGING' THEN '-' ELSE NVL(MAX(M.FCST_TYPE), '-') END AS FCST_TYPE
                                        , CAST(NVL(SUM(M.QTY), 0) AS NUMBER(20,10))  AS ALLOCATION_QTY
                                     FROM SCP_EGN_OTPT_SIPM_M M
                                    WHERE M.DIVISION_ID         = V_DIVISION_ID
                                      AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                                      AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                                    GROUP BY M.PLAN_ID
                                           , M.ORDER_ID
                                           , NVL(M.DEMAND_ID, 'UNPEGGING')
                                           , M.ITEM_ID
                                 )  D
                               , SCM_MST_SITE                    B`');   /* 963줄 */
  A(q'`, SCP_MST_BOD_N_V                 E
                           WHERE A.MASTER_ID             = D.MASTER_ID
                             AND A.PLAN_ID               = D.PLAN_ID
                             AND A.OUT_VERSION_ID        = D.OUT_VERSION_ID
                             AND A.DIVISION_ID           = D.DIVISION_ID
                             AND A.PLAN_START_YYYYMMDD   = D.PLAN_START_YYYYMMDD
                             AND A.PLAN_TYPE             = D.PLAN_TYPE
                             AND A.SEQ                   = D.SEQ
                             AND A.ORDER_ID              = D.ORDER_ID
                             AND A.DIVISION_ID           = B.DIVISION_ID`', q'`, SCP_MST_BOD_N_V                 E
                           WHERE A.SEQ_TXT               = D.SEQ_TXT
                             AND A.ORDER_ID              = D.ORDER_ID
                             AND A.DIVISION_ID           = B.DIVISION_ID`');   /* 968줄 */
  A(q'`, INCOTERMS, TRANSPORT_MODE, FCST_TYPE, SEQ, LAST_UPDATED_BY, LAST_UPDATE_DATE, REMARK )
        SELECT /*+ NO_MERGE(IA) NO_PUSH_PRED(IA) */
               A.DIVISION_ID
             , A.ITEM_ID
             , A.SCM_SITE_ID                    AS FROM_SITE
             , '-'                              AS TO_SITE
             , 'PACK_FP'                        AS MEASURE
             , A.PROD_DATE                      AS YYYYMMDD
             , '-'                              AS BOD_ID
             , SUM(NVL(A.PROD_QTY, 0))          AS QTY
             , '-'                              AS INCOTERMS
             , '-'                              AS TRANSPORT_MODE
             , '-'                              AS FCST_TYPE
             , 4                                AS SEQ
             , '-'                              AS LAST_UPDATED_BY
             , NULL                             AS LAST_UPDATE_DATE
             , '-'                              AS REMARK
          FROM SCM_DNM_SCS_PROD_PLAN  A
             , ( SELECT DIVISION_ID
                      , MAX(CUTOFF_DATE)        AS CUTOFF_DATE
                      , PACK_MODEL_CODE
                      , SCM_SITE_ID
                   FROM SCM_DNM_SCS_PROD_PLAN
                  GROUP BY DIVISION_ID
                         , PACK_MODEL_CODE
                         , SCM_SITE_ID
               )  IA
             , SCM_MST_SITE           C
         WHERE A.DIVISION_ID     = IA.DIVISION_ID
           AND A.CUTOFF_DATE     = IA.CUTOFF_DATE
           AND A.PACK_MODEL_CODE = IA.PACK_MODEL_CODE
           AND A.SCM_SITE_ID     = IA.SCM_SITE_ID
           AND C.DIVISION_ID     = A.DIVISION_ID
           AND C.SCM_SITE_ID     = A.SCM_SITE_ID
           AND C.SITE_TYPE       = 'PLANT'
           AND C.VALID_YN        = 'Y'
           AND C.OSP_YN          = 'Y'
           AND C.OPERATION_GROUP = 'P'
           AND A.DIVISION_ID     = V_DIVISION_ID
           /*AND  A.CUTOFF_DATE = CONVERT(CHAR(8), GETDATE(), 112)*/
           AND A.PROD_DATE      >= V_FROM_YYYYMMDD
           AND A.PROD_DATE      <= V_TO_YYYYMMDD
         GROUP BY A.DIVISION_ID
                , A.SCM_SITE_ID
                , A.ITEM_ID
                , A.PROD_DATE;

        /*TOTAL_PLAN Meausre 생성*/`', q'`, INCOTERMS, TRANSPORT_MODE, FCST_TYPE, SEQ, LAST_UPDATED_BY, LAST_UPDATE_DATE, REMARK )
        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026FP] 모델, 사이트별 최신 CUTOFF_DATE 를 구하려고 생산계획을 2번 읽던 것을 1번으로 줄임 */
        SELECT V_DIVISION_ID                    AS DIVISION_ID
             , A.ITEM_ID
             , A.SCM_SITE_ID                    AS FROM_SITE
             , '-'                              AS TO_SITE
             , 'PACK_FP'                        AS MEASURE
             , A.PROD_DATE                      AS YYYYMMDD
             , '-'                              AS BOD_ID
             , SUM(A.PROD_QTY)                  AS QTY
             , '-'                              AS INCOTERMS
             , '-'                              AS TRANSPORT_MODE
             , '-'                              AS FCST_TYPE
             , 4                                AS SEQ
             , '-'                              AS LAST_UPDATED_BY
             , NULL                             AS LAST_UPDATE_DATE
             , '-'                              AS REMARK
          FROM ( SELECT G.*
                      , MAX(G.CUTOFF_DATE) OVER (PARTITION BY G.SCM_SITE_ID, G.PACK_MODEL_CODE) AS MAX_CUTOFF_DATE
                   FROM ( SELECT T.SCM_SITE_ID
                               , T.PACK_MODEL_CODE
                               , T.CUTOFF_DATE
                               , CASE WHEN T.PROD_DATE BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD THEN T.PROD_DATE END AS PROD_DATE   /* 기간 밖은 최신 일자 계산에만 씀 */
                               , CASE WHEN T.PROD_DATE BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD THEN T.ITEM_ID   END AS ITEM_ID
                               , SUM(NVL(T.PROD_QTY, 0)) AS PROD_QTY
                            FROM SCM_DNM_SCS_PROD_PLAN  T
                           WHERE T.DIVISION_ID      = V_DIVISION_ID
                             AND T.PACK_MODEL_CODE IS NOT NULL
                             AND T.CUTOFF_DATE     IS NOT NULL
                             AND T.SCM_SITE_ID     IN ( SELECT C.SCM_SITE_ID
                                                          FROM SCM_MST_SITE  C
                                                         WHERE C.DIVISION_ID     = V_DIVISION_ID
                                                           AND C.SITE_TYPE       = 'PLANT'
                                                           AND C.VALID_YN        = 'Y'
                                                           AND C.OSP_YN          = 'Y'
                                                           AND C.OPERATION_GROUP = 'P' )
                           GROUP BY T.SCM_SITE_ID
                                  , T.PACK_MODEL_CODE
                                  , T.CUTOFF_DATE
                                  , CASE WHEN T.PROD_DATE BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD THEN T.PROD_DATE END
                                  , CASE WHEN T.PROD_DATE BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD THEN T.ITEM_ID   END
                        )  G
               )  A
         WHERE A.CUTOFF_DATE  = A.MAX_CUTOFF_DATE
           AND A.PROD_DATE   IS NOT NULL
         GROUP BY A.SCM_SITE_ID
                , A.ITEM_ID
                , A.PROD_DATE;

        /*TOTAL_PLAN Meausre 생성*/`');   /* 1135줄 */
  A(q'`, IA.SEQ
          FROM ( SELECT DISTINCT T.DIVISION_ID
                      , T.ITEM_ID                       AS ITEM_ID
                      , '-'                             AS FROM_SITE
                      , '-'                             AS TO_SITE
                      , T.BOD_ID
                      , T.QTY
                      , T.INCOTERMS
                      , T.TRANSPORT_MODE
                      , T.FCST_TYPE
                      , TT1.COLUMN_NAME                 AS MEASURE
                      , TT1.COLUMN_LABEL_NAME           AS MEASURE_NAME
                      , TT1.ATTRIBUTE3                  AS BACK_COLOR
                      , TT1.SORT_ORDER_NO               AS SEQ
                      , T.YYYYMMDD
                   FROM GT_0026_ROWDATA         T
                      , SCM_MST_SHEET_MEASURE   TT1
                  WHERE TT1.PROGRAM_ID = C_PROGRAM_ID

                    AND TT1.SHEET_NAME = V_SHEET_NAME
               )  IA`', q'`, IA.SEQ
          FROM ( SELECT DISTINCT T.DIVISION_ID
                      , T.ITEM_ID                       AS ITEM_ID
                      , '-'                             AS FROM_SITE
                      , '-'                             AS TO_SITE
                      , TT1.COLUMN_NAME                 AS MEASURE
                      , TT1.SORT_ORDER_NO               AS SEQ
                      , T.YYYYMMDD
                   FROM GT_0026_ROWDATA         T
                      , SCM_MST_SHEET_MEASURE   TT1
                      , TABLE(V_ONE_TAB)        T1    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026RES] 값 1개 목록. 작업 표를 1행으로 짐작해 행마다 다시 읽는 계획을 피함. 안 쓰는 칸은 빼서 중복 행을 줄임 */
                  WHERE TT1.PROGRAM_ID = C_PROGRAM_ID
--                  AND TT1.SHEET_NAME = P_SHEET_NAME
                    AND TT1.SHEET_NAME = V_SHEET_NAME
               )  IA`');   /* 1542줄 */
  A(q'`, IB.SEQ
          FROM ( SELECT DISTINCT T.DIVISION_ID
                      , T.ITEM_ID
                      , NVL(T.FROM_SITE, '-')           AS FROM_SITE
                      , NVL(T.TO_SITE, '-')             AS TO_SITE
                      , T.BOD_ID
                      , T.QTY
                      , T.INCOTERMS
                      , T.TRANSPORT_MODE
                      , T.FCST_TYPE
                      , TT1.COLUMN_NAME                 AS MEASURE
                      , TT1.COLUMN_LABEL_NAME           AS MEASURE_NAME
                      , TT1.ATTRIBUTE3                  AS BACK_COLOR
                      , TT1.SORT_ORDER_NO               AS SEQ
                      , T.YYYYMMDD
                   FROM GT_0026_ROWDATA         T
                      , SCM_MST_SHEET_MEASURE   TT1
                  WHERE TT1.PROGRAM_ID = C_PROGRAM_ID

                    AND TT1.SHEET_NAME = V_SHEET_NAME
               )  IB`', q'`, IB.SEQ
          FROM ( SELECT DISTINCT T.DIVISION_ID
                      , T.ITEM_ID
                      , NVL(T.FROM_SITE, '-')           AS FROM_SITE
                      , NVL(T.TO_SITE, '-')             AS TO_SITE
                      , T.BOD_ID
                      , T.INCOTERMS
                      , T.TRANSPORT_MODE
                      , T.FCST_TYPE
                      , TT1.COLUMN_NAME                 AS MEASURE
                      , TT1.SORT_ORDER_NO               AS SEQ
                      , T.YYYYMMDD
                   FROM GT_0026_ROWDATA         T
                      , SCM_MST_SHEET_MEASURE   TT1
                      , TABLE(V_ONE_TAB)        T1    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026RES] 값 1개 목록. 작업 표를 1행으로 짐작해 행마다 다시 읽는 계획을 피함. 안 쓰는 칸은 빼서 중복 행을 줄임 */
                  WHERE TT1.PROGRAM_ID = C_PROGRAM_ID
--                  AND TT1.SHEET_NAME = P_SHEET_NAME
                    AND TT1.SHEET_NAME = V_SHEET_NAME
               )  IB`');   /* 1583줄 */
  A(q'`, CASE WHEN A.YYYYMMDD IS NULL THEN 'N' ELSE 'Y' END DESC) AS ROW_NUM
          FROM GT_0026_RESULT      A
             , SCM_SYS_CALENDAR_M  B
             , ( SELECT MAX(PROJECT_CODE)   AS PROJECT_CODE`', q'`, CASE WHEN A.YYYYMMDD IS NULL THEN 'N' ELSE 'Y' END DESC) AS ROW_NUM
          FROM ( SELECT R.DIVISION_ID
                      , R.ITEM_ID
                      , R.FROM_SITE
                      , R.TO_SITE
                      , R.MEASURE
                      , R.YYYYMMDD
                      , R.BOD_ID
                      , R.QTY
                      , R.INCOTERMS
                      , R.TRANSPORT_MODE
                      , R.SEQ
                   FROM GT_0026_RESULT     R
                      , TABLE(V_ONE_TAB)   T1    /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026RES] 값 1개 목록. 작업 표를 1행으로 짐작해 사이트 마스터를 행마다 다시 읽는 계획을 피함 */
                  WHERE ROWNUM >= 1
               )  A
             , SCM_SYS_CALENDAR_M  B
             , ( SELECT MAX(PROJECT_CODE)   AS PROJECT_CODE`');   /* 1642줄 */
  A(q'`OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'

                                     OR ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)) )
                          );`', q'`OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'
--                                   OR ITEM_ID IN (SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))) )
                                     OR ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)) )
                          );

        END IF;   /* [E20261214-SSP0026OPEN] */`');   /* 1707줄 */
  A(q'`V_SCP_PLAN_TYPE             VARCHAR2(30 CHAR);
        V_SCP_SEQ                   NUMBER;
        V_LAST_PLAN_START_YYYYMMDD  VARCHAR2(32 CHAR)  := '';`', q'`V_SCP_PLAN_TYPE             VARCHAR2(30 CHAR);
        V_SCP_SEQ                   NUMBER;
        V_SCP_PLAN_TAB              SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST();   /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026FG] 최신 주간 계획의 PLAN_ID */
        V_LAST_PLAN_START_YYYYMMDD  VARCHAR2(32 CHAR)  := '';`');   /* 1899줄 */
  A(q'`V_SCP_PLAN_TYPE           := NULL;
                V_SCP_SEQ                 := NULL;
        END;

        /*가장 최근 출하계획 버전 확인*/`', q'`V_SCP_PLAN_TYPE           := NULL;
                V_SCP_SEQ                 := NULL;
        END;

        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026FG] 계획 유형, 차수는 PLAN_ID 글자에서 잘라 쓰므로 PLAN_ID 를 먼저 1번 구해 둠 */
        IF V_DIVISION_ID IS NOT NULL AND V_SCP_PLAN_START_YYYYMMDD IS NOT NULL THEN
            SELECT DISTINCT M.PLAN_ID
              BULK COLLECT INTO V_SCP_PLAN_TAB
              FROM SCP_EGN_OTPT_SIPM_M M
             WHERE M.DIVISION_ID         = V_DIVISION_ID
               AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
               AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
               AND CASE WHEN REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')
                        THEN TO_NUMBER(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'))
                   END                   = V_SCP_SEQ;
        END IF;

        /*가장 최근 출하계획 버전 확인*/`');   /* 1976줄 */
  A(q'`, B.LAST_UPDATE_DATE
                            FROM SCP_OPT_SHIPMENT_PLAN_V           B
                               , SCP_OPT_SHIPMENT_PLAN_PEGGING_V   A
                               , SCM_MST_SITE                    C
                           WHERE A.MASTER_ID             = B.MASTER_ID
                             AND A.PLAN_ID               = B.PLAN_ID
                             AND A.OUT_VERSION_ID        = B.OUT_VERSION_ID
                             AND A.DIVISION_ID           = B.DIVISION_ID
                             AND A.PLAN_START_YYYYMMDD   = B.PLAN_START_YYYYMMDD
                             AND A.PLAN_TYPE             = B.PLAN_TYPE
                             AND A.SEQ                   = B.SEQ
                             AND A.ORDER_ID              = B.ORDER_ID
                             AND B.DIVISION_ID           = C.DIVISION_ID`', q'`, B.LAST_UPDATE_DATE
                            FROM ( /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0026FG] 출하 뷰 대신 원장을 바로 읽음. 집계 단위와 값 만드는 식은 뷰와 같음 */
                                   SELECT V_DIVISION_ID                              AS DIVISION_ID
                                        , V_SCP_PLAN_START_YYYYMMDD                  AS PLAN_START_YYYYMMDD
                                        , V_SCP_PLAN_TYPE                            AS PLAN_TYPE
                                        , V_SCP_SEQ                                  AS SEQ
                                        , S.SEQ_TXT
                                        , S.ORDER_ID
                                        , NVL(S.OPERATION_GROUP, '-')                AS OPERATION_GROUP
                                        , CAST(S.ITEM_ID AS VARCHAR2(50 CHAR))       AS ITEM_ID
                                        , NVL(S.TO_SITE_ID, '-')                     AS TO_SITE
                                        , NVL(S.FROM_SITE_ID, '-')                   AS FROM_SITE
                                        , S.BOD_ID
                                        , S.TRANSPORT_MODE
                                        , 'SHIP_PLAN'                                AS MEASURE
                                        , S.DEPARTURE_DATE                           AS YYYYMMDD
                                        , S.LAST_UPDATED_BY
                                        , S.LAST_UPDATE_DATE
                                     FROM ( SELECT REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$') AS SEQ_TXT
                                                 , M.ORDER_ID
                                                 , M.FROM_SITE_ID
                                                 , M.TO_SITE_ID
                                                 , M.ITEM_ID
                                                 , M.BOD_ID
                                                 , M.TRANSPORT_MODE
                                                 , M.OPERATION_GROUP
                                                 , M.DEPARTURE_DATE
                                                 , MAX(M.LAST_UPDATED_BY)            AS LAST_UPDATED_BY
                                                 , MAX(M.LAST_UPDATE_DATE)           AS LAST_UPDATE_DATE
                                              FROM SCP_EGN_OTPT_SIPM_M M
                                             WHERE M.DIVISION_ID         = V_DIVISION_ID
                                               AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                                               AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                                               AND M.OPERATION_GROUP     = 'A'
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
                                          ) S
                                        , SCM_MST_PLAN P
                                        , ( SELECT SCM_SITE_ID, MAX(SITE_TYPE) AS SITE_TYPE FROM SCM_MST_SITE GROUP BY SCM_SITE_ID ) TS
                                    WHERE P.DIVISION_ID = V_DIVISION_ID
                                      AND P.PLAN_NAME   = V_SCP_PLAN_START_YYYYMMDD
                                      AND P.PLAN_CYCLE  = 'WEEKLY'
                                      AND S.TO_SITE_ID  = TS.SCM_SITE_ID(+)
                                      AND NVL(TS.SITE_TYPE, '-') <> 'PLANT'
                                 )  B
                               , ( /* 오더 × 수요 단위 수량. 페깅 뷰가 함께 읽던 순소요 DM_PLN_NET_DEMAND 는 여기서 쓰지 않아 읽지 않음 */
                                   SELECT REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$') AS SEQ_TXT
                                        , M.ORDER_ID
                                        , CASE WHEN NVL(M.DEMAND_ID, 'UNPEGGING') = 'UNPEGGING' THEN '-' ELSE NVL(MAX(M.FCST_TYPE), '-') END AS FCST_TYPE
                                        , CAST(NVL(SUM(M.QTY), 0) AS NUMBER(20,10))  AS ALLOCATION_QTY
                                     FROM SCP_EGN_OTPT_SIPM_M M
                                    WHERE M.DIVISION_ID         = V_DIVISION_ID
                                      AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                                      AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                                    GROUP BY M.PLAN_ID
                                           , M.ORDER_ID
                                           , NVL(M.DEMAND_ID, 'UNPEGGING')
                                           , M.ITEM_ID
                                 )  A
                               , SCM_MST_SITE                    C
                           WHERE A.SEQ_TXT               = B.SEQ_TXT
                             AND A.ORDER_ID              = B.ORDER_ID
                             AND B.DIVISION_ID           = C.DIVISION_ID`');   /* 2065줄 */
  A(q'`AND B.MEASURE               = 'SHIP_PLAN'
                             AND B.SEMI_YN               = 'N'
                             AND B.OPERATION_GROUP       = 'A'`', q'`AND B.MEASURE               = 'SHIP_PLAN'
                             AND B.OPERATION_GROUP       = 'A'`');   /* 2082줄 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PKG_SSP0026 14곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SSP0026_PERF_20261214 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0026', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0026'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0026_PERF_20261214 B WHERE B.OBJ_NAME = 'PKG_SSP0026');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0026 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0026');
    END;
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0026';
  W('컴파일 오류 ' || E || '건');
END;
/
EXIT
