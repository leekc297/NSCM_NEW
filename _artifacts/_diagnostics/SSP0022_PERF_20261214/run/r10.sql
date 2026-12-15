-- SOURCE-FRESH: SCM_MGR.PKG_SSP0022 PACKAGE BODY LAST_DDL=2026-12-14 18:51:16 FETCHED=2026-12-14 18:53 DB=ZIOUI1
-- PKG_SSP0022 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 19곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- 출하 요청 PSI 조회 P_SSP0022_GET_SHIPMENT_PSI. 인덱스, 힌트 추가 없음
-- 사이트 품목 뷰 SSP_MST_SITE_ITEM_EE_V : 문장마다 3~4번 읽던 것을 1번만 읽음
-- 출하확정 SSP_ANL_SHIP_CONFIRM : 표 전체를 읽던 것을 인덱스 1번 읽기로 조회 품목의 행만 찾아 읽음
-- 재고 날짜 틀, 결과 적재 : 날짜, 측정값을 곱하기 전에 품목 중복을 먼저 없앰. 공장 사이트 표를 행마다 다시 읽지 않음
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 ZB_SSP0022_PERF_20261214 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0022_PERF_20261214';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0022_PERF_20261214 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0022' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0022 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'`, MODEL_ID, ITEM_ID, FROM_SITE, TO_SITE, BOD_ID, MEASURE, YYYYMMDD
             , QTY, QTY_TO_PCM, QTY_TO_CELL, LAST_UPDATED_BY, LAST_UPDATE_DATE )
        /* 출하 실적(OWMS) : 실적구간 */`', q'`, MODEL_ID, ITEM_ID, FROM_SITE, TO_SITE, BOD_ID, MEASURE, YYYYMMDD
             , QTY, QTY_TO_PCM, QTY_TO_CELL, LAST_UPDATED_BY, LAST_UPDATE_DATE )
        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022SITEM] 사이트 품목 뷰를 갈래마다 읽지 않고 문장에서 1번만 읽음 */
        WITH SITEM AS
             (SELECT XA.DIVISION_ID
                   , XA.COMPANY_ID
                   , XA.SCM_SITE_ID
                   , XA.ITEM_ID
                   , XA.ITEM_ID_NICK_NAME
                   , XA.MODEL_ID
                   , XA.MODEL_ID_NICK_NAME
                   , XA.ELECTRODE_TYPE
                   , XA.CELL_TYPE_GROUP_CODE
                   , XA.CELL_TYPE
                   , XA.CONVERT_TO_PCM
                   , XA.CONVERT_TO_CELL
                FROM SSP_MST_SITE_ITEM_EE_V XA
               WHERE XA.ITEM_ID IN (SELECT XB.ITEM_ID
                                      FROM GT_0022_PLAN_ITEM_CUTOFF XB))
        /* 출하 실적(OWMS) : 실적구간 */`');   /* ETD WITH */
  A(q'`FROM SSP_DNM_SHIP_RESULT_OWMS_V A
             , SCM_MST_SITE B
             , SCM_ADM_LOOKUP_MASTER_DETAIL C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , (SELECT XA.*
                   FROM SSP_MST_SITE_ITEM_EE_V XA
                  WHERE (XA.DIVISION_ID, XA.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                             , XB.ITEM_ID
                                                          FROM GT_0022_PLAN_ITEM_CUTOFF XB)) D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
           AND B.SCM_SITE_ID(+) = A.FROM_SITE
           AND C.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'`', q'`FROM SSP_DNM_SHIP_RESULT_OWMS_V A
             , SCM_MST_SITE B
             , SCM_ADM_LOOKUP_MASTER_DETAIL C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , SITEM D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
           AND B.SCM_SITE_ID(+) = A.FROM_SITE
           AND C.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'`');   /* ETD 뷰 */
  A(q'`FROM SSP_ANL_SHIP_CONFIRM A
             , SCM_MST_SITE B
             , SCM_ADM_LOOKUP_MASTER_DETAIL C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , (SELECT XA.*
                   FROM SSP_MST_SITE_ITEM_EE_V XA
                  WHERE (XA.DIVISION_ID, XA.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                             , XB.ITEM_ID
                                                          FROM GT_0022_PLAN_ITEM_CUTOFF XB)) D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
           AND B.SCM_SITE_ID(+) = A.FROM_SITE
           AND C.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'`', q'`FROM SSP_ANL_SHIP_CONFIRM A
             , SCM_MST_SITE B
             , SCM_ADM_LOOKUP_MASTER_DETAIL C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , SITEM D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
           AND B.SCM_SITE_ID(+) = A.FROM_SITE
           AND C.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'`');   /* ETD 뷰 */
  A(q'`, SCM_MST_SITE B
/*                   , SSP_MST_SITE_ITEM_EE_V D */
                     , (SELECT XA.*
                           FROM SSP_MST_SITE_ITEM_EE_V XA
                          WHERE (XA.DIVISION_ID, XA.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                                     , XB.ITEM_ID
                                                                  FROM GT_0022_PLAN_ITEM_CUTOFF XB)) D
                     , GT_0022_PLAN_ITEM_CUTOFF E
                 WHERE C.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'`', q'`, SCM_MST_SITE B
/*                   , SSP_MST_SITE_ITEM_EE_V D */
                     , SITEM D
                     , GT_0022_PLAN_ITEM_CUTOFF E
                 WHERE C.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'`');   /* ETD 뷰 */
  A(q'`, MODEL_ID, ITEM_ID, FROM_SITE, TO_SITE, BOD_ID, MEASURE, YYYYMMDD
             , QTY, QTY_TO_PCM, QTY_TO_CELL, LAST_UPDATED_BY, LAST_UPDATE_DATE )
        SELECT A.DIVISION_ID`', q'`, MODEL_ID, ITEM_ID, FROM_SITE, TO_SITE, BOD_ID, MEASURE, YYYYMMDD
             , QTY, QTY_TO_PCM, QTY_TO_CELL, LAST_UPDATED_BY, LAST_UPDATE_DATE )
        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022SITEM] 사이트 품목 뷰를 갈래마다 읽지 않고 문장에서 1번만 읽음 */
        WITH SITEM AS
             (SELECT XA.DIVISION_ID
                   , XA.COMPANY_ID
                   , XA.SCM_SITE_ID
                   , XA.ITEM_ID
                   , XA.ITEM_ID_NICK_NAME
                   , XA.MODEL_ID
                   , XA.MODEL_ID_NICK_NAME
                   , XA.ELECTRODE_TYPE
                   , XA.CELL_TYPE_GROUP_CODE
                   , XA.CELL_TYPE
                   , XA.CONVERT_TO_PCM
                   , XA.CONVERT_TO_CELL
                FROM SSP_MST_SITE_ITEM_EE_V XA
               WHERE XA.ITEM_ID IN (SELECT XB.ITEM_ID
                                      FROM GT_0022_PLAN_ITEM_CUTOFF XB))
        SELECT A.DIVISION_ID`');   /* ETA WITH */
  A(q'`, SCM_MST_SITE C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , (SELECT XA.*
                   FROM SSP_MST_SITE_ITEM_EE_V XA
                  WHERE (XA.DIVISION_ID, XA.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                             , XB.ITEM_ID
                                                          FROM GT_0022_PLAN_ITEM_CUTOFF XB)) D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE B.DIVISION_ID = A.DIVISION_ID`', q'`, SCM_MST_SITE C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , SITEM D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE B.DIVISION_ID = A.DIVISION_ID`');   /* ETA 뷰 */
  A(q'`, SCM_MST_SITE C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , (SELECT XA.*
                   FROM SSP_MST_SITE_ITEM_EE_V XA
                  WHERE (XA.DIVISION_ID, XA.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                             , XB.ITEM_ID
                                                          FROM GT_0022_PLAN_ITEM_CUTOFF XB)) D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE A.ORIGIN_FROM_DIVISION_ID = B.DIVISION_ID`', q'`, SCM_MST_SITE C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , SITEM D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE A.ORIGIN_FROM_DIVISION_ID = B.DIVISION_ID`');   /* ETA 뷰 */
  A(q'`AND E.DIVISION_ID = A.DIVISION_ID
           AND E.SCM_SITE_ID = A.TO_SITE
           AND E.ITEM_ID = A.ITEM_ID
           AND A.ORIGIN_TO_DIVISION_ID = P_DIVISION_ID
           AND A.TO_SITE_COMPANY_ID = P_COMPANY_ID`', q'`AND E.DIVISION_ID = A.DIVISION_ID
           AND E.SCM_SITE_ID = A.TO_SITE
           AND E.ITEM_ID = A.ITEM_ID
           AND A.ORIGIN_TO_DIVISION_ID = P_DIVISION_ID
           /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022CONFIRM] 출하확정 표 전체를 읽지 않고 인덱스에서 조회 품목의 행 위치를 먼저 구해 그 행만 읽음 */
           AND A.ROWID IN (SELECT XK.RID
                             FROM (SELECT XA.ROWID      AS RID
                                        , XA.DIVISION_ID
                                        , XA.TO_SITE
                                        , XA.ITEM_ID
                                     FROM SSP_ANL_SHIP_CONFIRM XA
                                    WHERE XA.DIVISION_ID IN (SELECT XB.DIVISION_ID
                                                               FROM GT_0022_PLAN_ITEM_CUTOFF XB)
                                      AND ROWNUM >= 1) XK
                            WHERE (XK.DIVISION_ID, XK.TO_SITE, XK.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                                                    , XB.SCM_SITE_ID
                                                                                    , XB.ITEM_ID
                                                                                 FROM GT_0022_PLAN_ITEM_CUTOFF XB))
           AND A.TO_SITE_COMPANY_ID = P_COMPANY_ID`');   /* 출하확정 ROWID */
  A(q'`, SCM_MST_SITE C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , (SELECT XA.*
                   FROM SSP_MST_SITE_ITEM_EE_V XA
                  WHERE XA.ITEM_ID IN (SELECT XB.ITEM_ID
                                         FROM GT_0022_PLAN_ITEM_CUTOFF XB)) D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE A.FROM_DIVISION_ID = B.DIVISION_ID`', q'`, SCM_MST_SITE C
/*           , SSP_MST_SITE_ITEM_EE_V D */
             , SITEM D
             , GT_0022_PLAN_ITEM_CUTOFF E
         WHERE A.FROM_DIVISION_ID = B.DIVISION_ID`');   /* ETA 뷰 */
  A(q'`, MODEL_ID, ITEM_ID, FROM_SITE, TO_SITE, BOD_ID, MEASURE, YYYYMMDD
             , QTY, QTY_TO_PCM, QTY_TO_CELL, LAST_UPDATED_BY, RN )
        SELECT IA.DIVISION_ID`', q'`, MODEL_ID, ITEM_ID, FROM_SITE, TO_SITE, BOD_ID, MEASURE, YYYYMMDD
             , QTY, QTY_TO_PCM, QTY_TO_CELL, LAST_UPDATED_BY, RN )
        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022SITEM] 사이트 품목 뷰를 갈래마다 읽지 않고 문장에서 1번만 읽음 */
        WITH SITEM AS
             (SELECT XA.DIVISION_ID
                   , XA.COMPANY_ID
                   , XA.SCM_SITE_ID
                   , XA.ITEM_ID
                   , XA.ITEM_ID_NICK_NAME
                   , XA.MODEL_ID
                   , XA.MODEL_ID_NICK_NAME
                   , XA.ELECTRODE_TYPE
                   , XA.CELL_TYPE_GROUP_CODE
                   , XA.CELL_TYPE
                   , XA.ELECTRODE_POST_OPER_LT
                FROM SSP_MST_SITE_ITEM_EE_V XA
               WHERE XA.ITEM_ID IN (SELECT XB.ITEM_ID
                                      FROM GT_0022_PLAN_ITEM_CUTOFF XB))
        SELECT IA.DIVISION_ID`');   /* 기본 행 WITH */
  A(q'`FROM SSP_ANL_SHIP_REQ_EE A
/*                   , SSP_MST_SITE_ITEM_EE_V B */
                     , (SELECT XA.*
                           FROM SSP_MST_SITE_ITEM_EE_V XA
                          WHERE XA.ITEM_ID IN (SELECT XB.ITEM_ID
                                                 FROM GT_0022_PLAN_ITEM_CUTOFF XB)) B
                     , GT_0022_PLAN_ITEM_CUTOFF C
                 WHERE A.FROM_DIVISION_ID = B.DIVISION_ID(+)`', q'`FROM SSP_ANL_SHIP_REQ_EE A
/*                   , SSP_MST_SITE_ITEM_EE_V B */
                     , SITEM B
                     , GT_0022_PLAN_ITEM_CUTOFF C
                 WHERE A.FROM_DIVISION_ID = B.DIVISION_ID(+)`');   /* 기본 행 뷰 */
  A(q'`, A.YYYYMMDD                        AS YYYYMMDD
                     , CAST(A.QTY AS NUMBER(30, 3))      AS QTY
                     , A.QTY_TO_PCM                      AS QTY_TO_PCM
                     , A.QTY_TO_CELL                     AS QTY_TO_CELL
                     , '-'                               AS LAST_UPDATED_BY
                     , A.LAST_UPDATE_DATE
                  FROM SSP_ANL_SHIP_PLAN_EE A
                     , SCM_ADM_LOOKUP_MASTER_DETAIL B
/*                   , SSP_MST_SITE_ITEM_EE_V C */
                     , (SELECT XA.*
                           FROM SSP_MST_SITE_ITEM_EE_V XA
                          WHERE (XA.DIVISION_ID, XA.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                                     , XB.ITEM_ID
                                                                  FROM GT_0022_PLAN_ITEM_CUTOFF XB)) C
                     , GT_0022_PLAN_ITEM_CUTOFF D
                 WHERE B.LOOKUP_TYPE = 'ELECTRODE_SHIP_FROM_TO'
                   AND B.SEGMENT5 = A.DIVISION_ID
                   AND B.ATTRIBUTE1 = A.SCM_SITE_ID
                   AND A.DIVISION_ID = C.DIVISION_ID(+)
                   AND A.ITEM_ID = C.ITEM_ID(+)
                   AND B.SEGMENT3 = C.SCM_SITE_ID(+)
                   AND A.DIVISION_ID = D.DIVISION_ID
                   AND A.SCM_SITE_ID = D.SCM_SITE_ID`', q'`, A.YYYYMMDD                        AS YYYYMMDD
                     , CAST(A.QTY AS NUMBER(30, 3))      AS QTY
                     , A.QTY_TO_PCM                      AS QTY_TO_PCM
                     , A.QTY_TO_CELL                     AS QTY_TO_CELL
                     , '-'                               AS LAST_UPDATED_BY
                     , A.LAST_UPDATE_DATE
                  FROM SSP_ANL_SHIP_PLAN_EE A
                     , SCM_ADM_LOOKUP_MASTER_DETAIL B
/*                   , SSP_MST_SITE_ITEM_EE_V C */
                     , SITEM C
                     , GT_0022_PLAN_ITEM_CUTOFF D
                 WHERE B.LOOKUP_TYPE = 'ELECTRODE_SHIP_FROM_TO'
                   AND B.SEGMENT5 = A.DIVISION_ID
                   AND B.ATTRIBUTE1 = A.SCM_SITE_ID
                   AND A.DIVISION_ID = C.DIVISION_ID(+)
                   AND A.ITEM_ID = C.ITEM_ID(+)
                   AND B.SEGMENT3 = C.SCM_SITE_ID(+)
                   AND A.DIVISION_ID = D.DIVISION_ID
                   AND A.SCM_SITE_ID = D.SCM_SITE_ID`');   /* 기본 행 뷰 */
  A(q'`FROM SSP_ANL_SHIP_PLAN_EE A
/*                   , SSP_MST_SITE_ITEM_EE_V B */
                     , (SELECT XA.*
                           FROM SSP_MST_SITE_ITEM_EE_V XA
                          WHERE XA.ITEM_ID IN (SELECT XB.ITEM_ID
                                                 FROM GT_0022_PLAN_ITEM_CUTOFF XB)) B
                     , GT_0022_PLAN_ITEM_CUTOFF C
                 WHERE A.FROM_DIVISION_ID = B.DIVISION_ID(+)`', q'`FROM SSP_ANL_SHIP_PLAN_EE A
/*                   , SSP_MST_SITE_ITEM_EE_V B */
                     , SITEM B
                     , GT_0022_PLAN_ITEM_CUTOFF C
                 WHERE A.FROM_DIVISION_ID = B.DIVISION_ID(+)`');   /* 기본 행 뷰 */
  A(q'`+ NVL(TO_NUMBER(C.ELECTRODE_POST_OPER_LT), 0), 'YYYYMMDD') AS YYYYMMDD
                     , CAST(A.QTY AS NUMBER(30, 3))      AS QTY
                     , A.QTY_TO_PCM                      AS QTY_TO_PCM
                     , A.QTY_TO_CELL                     AS QTY_TO_CELL
                     , '-'                               AS LAST_UPDATED_BY
                     , A.LAST_UPDATE_DATE
                  FROM SSP_ANL_SHIP_PLAN_EE A
                     , SCM_ADM_LOOKUP_MASTER_DETAIL B
/*                   , SSP_MST_SITE_ITEM_EE_V C */
                     , (SELECT XA.*
                           FROM SSP_MST_SITE_ITEM_EE_V XA
                          WHERE (XA.DIVISION_ID, XA.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                                     , XB.ITEM_ID
                                                                  FROM GT_0022_PLAN_ITEM_CUTOFF XB)) C
                     , GT_0022_PLAN_ITEM_CUTOFF D
                 WHERE B.LOOKUP_TYPE = 'ELECTRODE_SHIP_FROM_TO'
                   AND B.SEGMENT5 = A.DIVISION_ID
                   AND B.ATTRIBUTE1 = A.SCM_SITE_ID
                   AND A.DIVISION_ID = C.DIVISION_ID(+)
                   AND A.ITEM_ID = C.ITEM_ID(+)
                   AND B.SEGMENT3 = C.SCM_SITE_ID(+)
                   AND A.DIVISION_ID = D.DIVISION_ID
                   AND A.SCM_SITE_ID = D.SCM_SITE_ID`', q'`+ NVL(TO_NUMBER(C.ELECTRODE_POST_OPER_LT), 0), 'YYYYMMDD') AS YYYYMMDD
                     , CAST(A.QTY AS NUMBER(30, 3))      AS QTY
                     , A.QTY_TO_PCM                      AS QTY_TO_PCM
                     , A.QTY_TO_CELL                     AS QTY_TO_CELL
                     , '-'                               AS LAST_UPDATED_BY
                     , A.LAST_UPDATE_DATE
                  FROM SSP_ANL_SHIP_PLAN_EE A
                     , SCM_ADM_LOOKUP_MASTER_DETAIL B
/*                   , SSP_MST_SITE_ITEM_EE_V C */
                     , SITEM C
                     , GT_0022_PLAN_ITEM_CUTOFF D
                 WHERE B.LOOKUP_TYPE = 'ELECTRODE_SHIP_FROM_TO'
                   AND B.SEGMENT5 = A.DIVISION_ID
                   AND B.ATTRIBUTE1 = A.SCM_SITE_ID
                   AND A.DIVISION_ID = C.DIVISION_ID(+)
                   AND A.ITEM_ID = C.ITEM_ID(+)
                   AND B.SEGMENT3 = C.SCM_SITE_ID(+)
                   AND A.DIVISION_ID = D.DIVISION_ID
                   AND A.SCM_SITE_ID = D.SCM_SITE_ID`');   /* 기본 행 뷰 */
  A(q'`, IB.YYYYMMDD
                  FROM GT_0022_ROWDATA IA
                     , (SELECT SB.BASIS_YYYYMMDD AS YYYYMMDD
                          FROM SCM_SYS_CALENDAR_M SB
                         WHERE SB.BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                           AND SB.BASIS_YYYYMMDD < P_PLAN_END_YYYYMMDD) IB
                 WHERE IB.YYYYMMDD(+) >= P_PLAN_START_YYYYMMDD
                   AND IB.YYYYMMDD(+) < P_PLAN_END_YYYYMMDD
                   AND IA.COMPANY_ID = P_COMPANY_ID
                   AND IA.YYYYMMDD >= P_PLAN_START_YYYYMMDD) A
             , (SELECT IC.COMPANY_ID`', q'`, IB.YYYYMMDD
                  /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022INV] 날짜를 곱하기 전에 품목 키 중복을 먼저 없앰 */
                  FROM (SELECT DISTINCT SA.COMPANY_ID
                             , SA.DIVISION_ID
                             , SA.PLANT_ID
                             , SA.SCM_SITE_ID
                             , SA.ELECTRODE_TYPE
                             , SA.CELL_TYPE
                             , SA.MODEL_ID
                             , SA.ITEM_ID
                          FROM GT_0022_ROWDATA SA
                         WHERE SA.COMPANY_ID = P_COMPANY_ID
                           AND SA.YYYYMMDD >= P_PLAN_START_YYYYMMDD
                           AND ROWNUM >= 1) IA
                     , (SELECT SB.BASIS_YYYYMMDD AS YYYYMMDD
                          FROM SCM_SYS_CALENDAR_M SB
                         WHERE SB.BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                           AND SB.BASIS_YYYYMMDD < P_PLAN_END_YYYYMMDD) IB
                 WHERE IB.YYYYMMDD(+) >= P_PLAN_START_YYYYMMDD
                   AND IB.YYYYMMDD(+) < P_PLAN_END_YYYYMMDD) A
             , (SELECT IC.COMPANY_ID`');   /* 재고 요청 날짜 틀 */
  A(q'`, IA.YYYYMMDD
                  FROM GT_0022_ROWDATA IA
                     , (SELECT SB.BASIS_YYYYMMDD AS YYYYMMDD
                          FROM SCM_SYS_CALENDAR_M SB
                         WHERE SB.BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                           AND SB.BASIS_YYYYMMDD < P_PLAN_END_YYYYMMDD) IB
                 WHERE IB.YYYYMMDD(+) >= P_PLAN_START_YYYYMMDD
                   AND IB.YYYYMMDD(+) < P_PLAN_END_YYYYMMDD
                   AND IA.COMPANY_ID = P_COMPANY_ID
                   AND IA.YYYYMMDD >= P_PLAN_START_YYYYMMDD) A
             , (SELECT IC.COMPANY_ID`', q'`, IA.YYYYMMDD
                  /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022INV] 달력 조인은 행 수만 늘리고 DISTINCT 로 없어져 뺌 */
                  FROM GT_0022_ROWDATA IA
                 WHERE IA.COMPANY_ID = P_COMPANY_ID
                   AND IA.YYYYMMDD >= P_PLAN_START_YYYYMMDD) A
             , (SELECT IC.COMPANY_ID`');   /* 재고 계획 날짜 틀 */
  A(q'`FROM (SELECT /*+ NO_PUSH_PRED(IG) USE_HASH(IG) */ DISTINCT IA.DIVISION_ID
                     , IG.DIVISION_ID                   AS ORIGIN_DIVISION_ID
                     , IA.PLANT_ID
                     , IA.SCM_SITE_ID
                     , IA.ELECTRODE_TYPE
                     , IA.CELL_TYPE
                     , IA.MODEL_ID
                     , IA.ITEM_ID
                     , IB.FROM_SITE
                     , IB.TO_SITE
                     , IB.BOD_ID
                     , IA.MEASURE
                     , IA.SEQ
                     , IB.YYYYMMDD
                     , IB.QTY
                     , IB.QTY_TO_PCM
                     , IB.QTY_TO_CELL
                     , IH.TOT_BOH_QTY
                     , IH.JR_BOH_QTY
                     , IH.PC_BOH_QTY
                     , IH.TOT_BOH_QTY_PCM
                     , IH.JR_BOH_QTY_PCM
                     , IH.PC_BOH_QTY_PCM
                     , IH.TOT_BOH_QTY_CELL
                     , IH.JR_BOH_QTY_CELL`', q'`FROM (SELECT /*+ NO_PUSH_PRED(IG) USE_HASH(IG) */ DISTINCT IA.DIVISION_ID
                     , IG.DIVISION_ID                   AS ORIGIN_DIVISION_ID
                     , IA.PLANT_ID
                     , IA.SCM_SITE_ID
                     , IA.ELECTRODE_TYPE
                     , IA.CELL_TYPE
                     , IA.MODEL_ID
                     , IA.ITEM_ID
                     , IA.FROM_SITE
                     , IA.TO_SITE
                     , IA.BOD_ID
                     , IA.MEASURE
                     , IA.SEQ
                     , IA.YYYYMMDD
                     , IA.QTY
                     , IA.QTY_TO_PCM
                     , IA.QTY_TO_CELL
                     , IH.TOT_BOH_QTY
                     , IH.JR_BOH_QTY
                     , IH.PC_BOH_QTY
                     , IH.TOT_BOH_QTY_PCM
                     , IH.JR_BOH_QTY_PCM
                     , IH.PC_BOH_QTY_PCM
                     , IH.TOT_BOH_QTY_CELL
                     , IH.JR_BOH_QTY_CELL`');   /* 결과 열 */
  A(q'`, IC.SHIP_FROZEN
                  FROM (SELECT DISTINCT XA.DIVISION_ID
                             , XA.PLANT_ID
                             , XA.SCM_SITE_ID
                             , XA.ELECTRODE_TYPE
                             , XA.CELL_TYPE
                             , XA.MODEL_ID
                             , XA.ITEM_ID
                             , XB.COLUMN_NAME           AS MEASURE
                             , XB.COLUMN_LABEL_NAME     AS MEASURE_NAME
                             , XB.ATTRIBUTE3            AS BACK_COLOR
                             , XB.SORT_ORDER_NO         AS SEQ
                             , XA.YYYYMMDD
                          FROM GT_0022_ROWDATA XA
                             , SCM_MST_SHEET_MEASURE XB
                             , SCM_MST_TITLESET_USER XC
                         WHERE XB.PROGRAM_ID = P_PROGRAM_ID
                           AND XB.SHEET_NAME = P_SHEET_NAME
                           AND XC.PROGRAM_ID(+) = XB.PROGRAM_ID
                           AND XC.SHEET_NAME(+) = XB.SHEET_NAME
                           AND XC.COLUMN_NAME(+) = XB.COLUMN_NAME
                           AND XC.USER_ID(+) = P_USER_ID) IA
                     , GT_0022_ROWDATA IB
                     , SCM_MST_SITE IC
                     , SCM_ADM_LOOKUP_MASTER_DETAIL ID
                     , SSP_MST_SHIP_MASTER_EE IE
                     , SCM_ADM_LOOKUP_MASTER_DETAIL IJ
                     , SCP_MST_BOD_N_V IG
                     , GT_0022_BOH_CUTOFF IH
                 WHERE IB.DIVISION_ID(+) = IA.DIVISION_ID
                   AND IB.PLANT_ID(+) = IA.PLANT_ID
                   AND IB.SCM_SITE_ID(+) = IA.SCM_SITE_ID
                   AND IB.MODEL_ID(+) = IA.MODEL_ID
                   AND IB.ITEM_ID(+) = IA.ITEM_ID
                   AND IB.MEASURE(+) = IA.MEASURE
                   AND IB.YYYYMMDD(+) = IA.YYYYMMDD
                   AND IB.FROM_SITE = IC.SCM_SITE_ID(+)
                   AND IC.SITE_TYPE(+) = 'PLANT'
                   AND IC.OPERATION_GROUP(+) = 'E'
                   AND ID.LOOKUP_TYPE(+) = 'ELECTRODE_ASSY_PLANT_MAPPING'
                   AND ID.SEGMENT1(+) = IA.DIVISION_ID
                   AND ID.SEGMENT2(+) = IA.PLANT_ID
                   AND ID.SEGMENT3 = IE.DIVISION_ID(+)`', q'`, IC.SHIP_FROZEN
                  /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022RES] 값이 없는 측정값은 날짜마다 같은 행이라 마스터 조인 전에 중복을 없앰 */
                  FROM (SELECT DISTINCT ZA.DIVISION_ID
                             , ZA.PLANT_ID
                             , ZA.SCM_SITE_ID
                             , ZA.ELECTRODE_TYPE
                             , ZA.CELL_TYPE
                             , ZA.MODEL_ID
                             , ZA.ITEM_ID
                             , ZA.MEASURE
                             , ZA.SEQ
                             , ZB.FROM_SITE
                             , ZB.TO_SITE
                             , ZB.BOD_ID
                             , ZB.YYYYMMDD
                             , ZB.QTY
                             , ZB.QTY_TO_PCM
                             , ZB.QTY_TO_CELL
                          FROM (SELECT DISTINCT XA.DIVISION_ID
                                     , XA.PLANT_ID
                                     , XA.SCM_SITE_ID
                                     , XA.ELECTRODE_TYPE
                                     , XA.CELL_TYPE
                                     , XA.MODEL_ID
                                     , XA.ITEM_ID
                                     , XB.COLUMN_NAME           AS MEASURE
                                     , XB.COLUMN_LABEL_NAME     AS MEASURE_NAME
                                     , XB.ATTRIBUTE3            AS BACK_COLOR
                                     , XB.SORT_ORDER_NO         AS SEQ
                                     , XA.YYYYMMDD
                                  FROM GT_0022_ROWDATA XA
                                     , SCM_MST_SHEET_MEASURE XB
                                     , SCM_MST_TITLESET_USER XC
                                 WHERE XB.PROGRAM_ID = P_PROGRAM_ID
                                   AND XB.SHEET_NAME = P_SHEET_NAME
                                   AND XC.PROGRAM_ID(+) = XB.PROGRAM_ID
                                   AND XC.SHEET_NAME(+) = XB.SHEET_NAME
                                   AND XC.COLUMN_NAME(+) = XB.COLUMN_NAME
                                   AND XC.USER_ID(+) = P_USER_ID) ZA
                             , GT_0022_ROWDATA ZB
                         WHERE ZB.DIVISION_ID(+) = ZA.DIVISION_ID
                           AND ZB.PLANT_ID(+) = ZA.PLANT_ID
                           AND ZB.SCM_SITE_ID(+) = ZA.SCM_SITE_ID
                           AND ZB.MODEL_ID(+) = ZA.MODEL_ID
                           AND ZB.ITEM_ID(+) = ZA.ITEM_ID
                           AND ZB.MEASURE(+) = ZA.MEASURE
                           AND ZB.YYYYMMDD(+) = ZA.YYYYMMDD
                           AND ROWNUM >= 1) IA
                     /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022RES] 행마다 사이트 마스터를 다시 읽지 않게 공장 사이트만 먼저 추림 */
                     , (SELECT DISTINCT ZS.SCM_SITE_ID
                             , ZS.SHIP_FROZEN
                          FROM SCM_MST_SITE ZS
                         WHERE ZS.SITE_TYPE = 'PLANT'
                           AND ZS.OPERATION_GROUP = 'E'
                           AND ROWNUM >= 1) IC
                     , SCM_ADM_LOOKUP_MASTER_DETAIL ID
                     , SSP_MST_SHIP_MASTER_EE IE
                     , SCM_ADM_LOOKUP_MASTER_DETAIL IJ
                     , SCP_MST_BOD_N_V IG
                     , GT_0022_BOH_CUTOFF IH
                 WHERE IA.FROM_SITE = IC.SCM_SITE_ID(+)
                   AND ID.LOOKUP_TYPE(+) = 'ELECTRODE_ASSY_PLANT_MAPPING'
                   AND ID.SEGMENT1(+) = IA.DIVISION_ID
                   AND ID.SEGMENT2(+) = IA.PLANT_ID
                   AND ID.SEGMENT3 = IE.DIVISION_ID(+)`');   /* 결과 중복 제거, 결과 사이트, 결과 조인 */
  A(q'`AND ID.SEGMENT3 = IJ.SEGMENT1(+)
                   AND IE.ELECTRODE_POST_OPER_CODE = IJ.SEGMENT2(+)
                   AND IJ.VALID_YN(+) = 'Y'
                   AND ID.SEGMENT3 = IG.DIVISION_ID(+)
                   AND IB.BOD_ID = IG.BOD_ID(+)
                   AND IA.DIVISION_ID = IH.DIVISION_ID(+)
                   AND IA.ITEM_ID = IH.ITEM_ID(+)
                   AND IH.MEASURE_TYPE(+) = 'R') A;

        /* 10. Requestor */`', q'`AND ID.SEGMENT3 = IJ.SEGMENT1(+)
                   AND IE.ELECTRODE_POST_OPER_CODE = IJ.SEGMENT2(+)
                   AND IJ.VALID_YN(+) = 'Y'
                   AND ID.SEGMENT3 = IG.DIVISION_ID(+)
                   AND IA.BOD_ID = IG.BOD_ID(+)
                   AND IA.DIVISION_ID = IH.DIVISION_ID(+)
                   AND IA.ITEM_ID = IH.ITEM_ID(+)
                   AND IH.MEASURE_TYPE(+) = 'R') A;

        /* 10. Requestor */`');   /* 결과 조인 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PKG_SSP0022 19곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SSP0022_PERF_20261214 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0022', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0022'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0022_PERF_20261214 B WHERE B.OBJ_NAME = 'PKG_SSP0022');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0022 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0022');
    END;
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0022';
  W('컴파일 오류 ' || E || '건');
END;
/
EXIT
