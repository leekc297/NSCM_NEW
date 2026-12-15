-- SOURCE-FRESH: SCM_MGR.PR_SSP_ANL_SHIP_REQ_FG PROCEDURE LAST_DDL=2026-11-17 19:30:54 FETCHED=2026-12-14 18:27 DB=ZIOUI1
-- PR_SSP_ANL_SHIP_REQ_FG 배치 멈춤 조치. PROCEDURE 1개, 바꿀 곳 4곳. 먼저 전부 찾고 나서 컴파일함
-- 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- 선적계획 적재(GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG, SQL_ID fcwu6xza8mtxu) : 뷰 SCP_OPT_SHIPMENT_PLAN_PEGGING_V, SCP_OPT_SHIPMENT_PLAN_V 대신 원장 SCP_EGN_OTPT_SIPM_M 을 바로 읽음
-- 힌트, 인덱스 추가 없음. 원문은 ZB_SHIPREQFG_PERF_20261214 에 보관. 되돌림은 99_ROLLBACK.sql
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SHIPREQFG_PERF_20261214';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SHIPREQFG_PERF_20261214 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = 'PR_SSP_ANL_SHIP_REQ_FG' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PR_SSP_ANL_SHIP_REQ_FG PROCEDURE 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'`* 2026.10.30   ZIONEX       [PJ202650304] 티라엔진 제거 - SCP_PLN_SHIPMENT_PLAN(+PEGGING) -> SCP_OPT_SHIPMENT_PLAN_V(+PEGGING_V) 교체`', q'`* 2026.10.30   ZIONEX       [PJ202650304] 티라엔진 제거 - SCP_PLN_SHIPMENT_PLAN(+PEGGING) -> SCP_OPT_SHIPMENT_PLAN_V(+PEGGING_V) 교체
 * 2026.12.14   ZIONEX       [E20261214-SSRFFG] 배치 멈춤 조치 - 선적계획 적재를 뷰 2개 대신 SCP_EGN_OTPT_SIPM_M 으로 바로 읽음`');
  A(q'`V_SCP_SEQ                   PLS_INTEGER;`', q'`V_SCP_SEQ                   PLS_INTEGER;
  V_SCP_PLAN_TAB              SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST();  /* [E20261214-SSRFFG] 확정 주간 계획의 원장 PLAN_ID */`');
  A(q'`/* AS-IS : A LEFT OUTER JOIN B 이나 WHERE B.DIVISION_ID IS NOT NULL 로 결과는 A·B 내부 조인과 같다. C 는 B 기준 외부 조인 유지 */`', q'`/* [E20261214-SSRFFG] 계획 유형, 차수는 원장 PLAN_ID 글자에서 잘라 쓰므로 대상 PLAN_ID 를 먼저 1번 구해 둠 */
      SELECT DISTINCT M.PLAN_ID
        BULK COLLECT INTO V_SCP_PLAN_TAB
        FROM SCP_EGN_OTPT_SIPM_M M
       WHERE M.DIVISION_ID         = V_DIVISION_ID
         AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
         AND REGEXP_SUBSTR(M.PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) = V_SCP_PLAN_TYPE
         AND CASE WHEN REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')
                  THEN TO_NUMBER(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'))
             END                   = V_SCP_SEQ;

      /* AS-IS : A LEFT OUTER JOIN B 이나 WHERE B.DIVISION_ID IS NOT NULL 로 결과는 A·B 내부 조인과 같다. C 는 B 기준 외부 조인 유지 */`');
  A(q'`FROM ( SELECT B.DIVISION_ID
                    , B.PLAN_START_YYYYMMDD                      /* plan주의 월요일  ,dbo.FN_GET_BUCKET_YYYYMMDD(0) */
                    , B.PLAN_TYPE
                    , B.SEQ
                    , B.OPERATION_GROUP
                    , A.PROJECT_CODE
                    , A.FCST_TYPE
                    , B.ITEM_ID
                    , B.TO_SITE
                    , NVL(C.SSP_INCOTERMS, B.INCOTERMS) AS INCOTERMS
                    , B.FROM_SITE
                    , B.BOD_ID
                    , B.TRANSPORT_MODE
                    , B.MEASURE
                    , B.YYYYMMDD
                    , A.ALLOCATION_QTY                  AS QTY
                 FROM SCP_OPT_SHIPMENT_PLAN_PEGGING_V A
                    , SCP_OPT_SHIPMENT_PLAN_V         B
                    /* 2020.09.18  KBK  법인간 거래 - 실제 매출 Incoterms 적용 */
                    , SCP_MST_BOD_N_V               C
                WHERE A.DIVISION_ID         = B.DIVISION_ID
                  AND A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD
                  AND A.PLAN_TYPE           = B.PLAN_TYPE
                  AND A.SEQ                 = B.SEQ
                  AND A.ORDER_ID            = B.ORDER_ID
                  AND B.DIVISION_ID         = C.DIVISION_ID(+)
                  AND B.BOD_ID              = C.BOD_ID(+)
                  AND B.MEASURE             = 'SHIP_PLAN'
                  AND B.SEMI_YN             = 'N'
                  AND B.OPERATION_GROUP     = ( CASE WHEN V_DIVISION_ID = '40' THEN 'A' ELSE B.OPERATION_GROUP END )
                  /* AND A.ENG_DEMAND_ID        <> 'UNPEGGING' */
                  AND B.DIVISION_ID         IS NOT NULL
                  /* AND A.ENG_DEMAND_ID        <> 'UNPEGGING' */
                  AND A.DIVISION_ID         = V_DIVISION_ID
                  AND A.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                  AND A.PLAN_TYPE           = V_SCP_PLAN_TYPE
                  AND A.SEQ                 = V_SCP_SEQ`', q'`FROM ( /* [E20261214-SSRFFG] 뷰 SCP_OPT_SHIPMENT_PLAN_PEGGING_V, SCP_OPT_SHIPMENT_PLAN_V 대신 원장을 바로 읽음. 집계 단위와 값 만드는 식은 뷰와 같음 */
               /* 페깅 뷰는 여기서 쓰지 않는 수요 우선순위, 내수수출 구분을 만들려고 엔진 수요 행마다 DM_PLN_NET_DEMAND 를 다시 집계함 */
               SELECT V_DIVISION_ID                     AS DIVISION_ID
                    , V_SCP_PLAN_START_YYYYMMDD         AS PLAN_START_YYYYMMDD
                    , V_SCP_PLAN_TYPE                   AS PLAN_TYPE
                    , V_SCP_SEQ                         AS SEQ
                    , B.OPERATION_GROUP
                    , A.PROJECT_CODE
                    , CAST(CASE WHEN A.DEMAND_ID = 'UNPEGGING' THEN '-'
                                ELSE NVL(A.FCST_TYPE, '-')
                           END AS VARCHAR2(20 CHAR))    AS FCST_TYPE
                    , CAST(B.ITEM_ID AS VARCHAR2(50 CHAR)) AS ITEM_ID
                    , NVL(B.TO_SITE_ID, '-')            AS TO_SITE
                    /* 2020.09.18  KBK  법인간 거래 - 실제 매출 Incoterms 적용 */
                    , NVL((SELECT C.SSP_INCOTERMS
                             FROM SCP_MST_BOD_N_V C
                            WHERE C.DIVISION_ID = V_DIVISION_ID
                              AND C.BOD_ID      = B.BOD_ID
                              AND ROWNUM        = 1)
                         , CAST(B.INCOTERMS AS VARCHAR2(10 CHAR))) AS INCOTERMS
                    , NVL(B.FROM_SITE_ID, '-')          AS FROM_SITE
                    , B.BOD_ID
                    , B.TRANSPORT_MODE
                    , 'SHIP_PLAN'                       AS MEASURE
                    , B.DEPARTURE_DATE                  AS YYYYMMDD
                    , CAST(NVL(A.QTY, 0) AS NUMBER(20,10)) AS QTY
                 FROM ( /* 오더 × 수요 단위 수량 */
                        SELECT M.ORDER_ID
                             , NVL(M.DEMAND_ID, 'UNPEGGING') AS DEMAND_ID
                             , MAX(M.PROJECT_CODE)      AS PROJECT_CODE
                             , MAX(M.FCST_TYPE)         AS FCST_TYPE
                             , SUM(M.QTY)               AS QTY
                          FROM SCP_EGN_OTPT_SIPM_M M
                         WHERE M.DIVISION_ID         = V_DIVISION_ID
                           AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                           AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                         GROUP BY M.PLAN_ID
                                , M.ORDER_ID
                                , NVL(M.DEMAND_ID, 'UNPEGGING')
                                , M.ITEM_ID
                      ) A
                    , ( /* 오더 단위 출하. SHIP_REQ 표시가 있는 오더는 제외 */
                        SELECT M.ORDER_ID
                             , M.FROM_SITE_ID
                             , M.TO_SITE_ID
                             , M.ITEM_ID
                             , M.INCOTERMS
                             , M.BOD_ID
                             , M.TRANSPORT_MODE
                             , CAST(NVL(M.OPERATION_GROUP, '-') AS VARCHAR2(10 CHAR)) AS OPERATION_GROUP
                             , M.DEPARTURE_DATE
                          FROM SCP_EGN_OTPT_SIPM_M M
                         WHERE M.DIVISION_ID         = V_DIVISION_ID
                           AND M.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                           AND M.PLAN_ID            IN (SELECT COLUMN_VALUE FROM TABLE(V_SCP_PLAN_TAB))
                           AND (V_DIVISION_ID <> '40' OR M.OPERATION_GROUP = 'A')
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
                    , ( /* 도착지가 PLANT 면 반제품이라 제외 */
                        SELECT S.SCM_SITE_ID
                             , MAX(S.SITE_TYPE)         AS SITE_TYPE
                          FROM SCM_MST_SITE S
                         GROUP BY S.SCM_SITE_ID
                      ) TS
                WHERE A.ORDER_ID              = B.ORDER_ID
                  AND B.TO_SITE_ID            = TS.SCM_SITE_ID(+)
                  AND NVL(TS.SITE_TYPE, '-') <> 'PLANT'`');

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PR_SSP_ANL_SHIP_REQ_FG 4곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SHIPREQFG_PERF_20261214 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PR_SSP_ANL_SHIP_REQ_FG', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = 'PR_SSP_ANL_SHIP_REQ_FG'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SHIPREQFG_PERF_20261214 B WHERE B.OBJ_NAME = 'PR_SSP_ANL_SHIP_REQ_FG');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PR_SSP_ANL_SHIP_REQ_FG PROCEDURE');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PR_SSP_ANL_SHIP_REQ_FG');
    END;
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PR_SSP_ANL_SHIP_REQ_FG';
  W('컴파일 오류 ' || E || '건');
END;
/
EXIT
