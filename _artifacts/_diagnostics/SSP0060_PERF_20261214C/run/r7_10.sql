-- SOURCE-FRESH: SCM_MGR.PKG_SSP0060 PACKAGE BODY LAST_DDL=2026-12-14 16:08:25 FETCHED=2026-12-14 16:08 DB=ZIOUI1
-- PKG_SSP0060 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 10곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- MES 재고 SSP_DNM_GMES_STOCK_81_82 : 재고가 있는 출하 사이트를 먼저 정해 PK 를 일자까지 좁혀 읽음(메인 2곳, MES 재고 팝업 2개의 4곳)
-- ESS(82) 생산계획 SCP_ANL_PRODUCTION_PLAN : 버전 안의 공정 그룹을 먼저 정해 PK 를 사이트까지 좁혀 읽음(메인 1곳)
-- 앞 패키지 SSP0060_PERF_CLOUD_20261214 가 적용된 원문 기준. 인덱스 추가 없음, 힌트 없음
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 ZB_SSP0060_PERF_20261214_V2 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0060_PERF_20261214_V2';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0060_PERF_20261214_V2 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0060' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0060 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'^END FN_SSP0060_ITEM_TAB;^', q'^END FN_SSP0060_ITEM_TAB;

    FUNCTION FN_SSP0060_STOCK_SITE_TAB
    (
        P_DIVISION_ID           IN  VARCHAR2
       ,P_COMPANY_ID            IN  VARCHAR2
       ,P_FROM_SITE             IN  VARCHAR2
    )
    RETURN T_STR_TAB
    IS
/*
 * Program ID   : FN_SSP0060_STOCK_SITE_TAB
 * Description  : [E20261214-SSP0060MES] SSP_DNM_GMES_STOCK_81_82 에 있는 출하 사이트 목록. PK 에서 사이트마다 1번만 읽음
 *                목록을 조건에 넣으면 PK(사업부, 회사, 사이트, 일자)를 일자까지 좁혀 읽음
 */
        V_SITE_TAB              T_STR_TAB := T_STR_TAB();
        V_SITE                  VARCHAR2(4000);
        V_CNT                   NUMBER;
    BEGIN
        SELECT MIN(FROM_SITE)
          INTO V_SITE
          FROM SSP_DNM_GMES_STOCK_81_82
         WHERE DIVISION_ID = P_DIVISION_ID
           AND COMPANY_ID = P_COMPANY_ID;

        WHILE V_SITE IS NOT NULL LOOP
            V_CNT := 1;
            IF TRIM(P_FROM_SITE) IS NOT NULL THEN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))
                 WHERE COLUMN_VALUE = V_SITE;
            END IF;
            IF V_CNT > 0 THEN
                V_SITE_TAB.EXTEND;
                V_SITE_TAB(V_SITE_TAB.COUNT) := V_SITE;
            END IF;

            SELECT MIN(FROM_SITE)
              INTO V_SITE
              FROM SSP_DNM_GMES_STOCK_81_82
             WHERE DIVISION_ID = P_DIVISION_ID
               AND COMPANY_ID = P_COMPANY_ID
               AND FROM_SITE > V_SITE;
        END LOOP;

        RETURN V_SITE_TAB;

    END FN_SSP0060_STOCK_SITE_TAB;

    FUNCTION FN_SSP0060_ESS_OPGRP_TAB
    (
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2
       ,P_PLAN_TYPE             IN  VARCHAR2
       ,P_SEQ                   IN  NUMBER
    )
    RETURN T_STR_TAB
    IS
/*
 * Program ID   : FN_SSP0060_ESS_OPGRP_TAB
 * Description  : [E20261214-SSP0060OPG] ESS(82) 생산계획 버전 1개에 있는 공정 그룹 목록. PK 에서 그룹마다 1번만 읽음
 *                목록을 조건에 넣으면 PK(사업부, 버전, 공정 그룹, 사이트)를 사이트까지 좁혀 읽음
 */
        V_OPGRP_TAB             T_STR_TAB := T_STR_TAB();
        V_OPGRP                 VARCHAR2(4000);
    BEGIN
        SELECT MIN(OPERATION_GROUP)
          INTO V_OPGRP
          FROM SCP_ANL_PRODUCTION_PLAN
         WHERE DIVISION_ID = '82'
           AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE = P_PLAN_TYPE
           AND SEQ = P_SEQ;

        WHILE V_OPGRP IS NOT NULL LOOP
            V_OPGRP_TAB.EXTEND;
            V_OPGRP_TAB(V_OPGRP_TAB.COUNT) := V_OPGRP;

            SELECT MIN(OPERATION_GROUP)
              INTO V_OPGRP
              FROM SCP_ANL_PRODUCTION_PLAN
             WHERE DIVISION_ID = '82'
               AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
               AND PLAN_TYPE = P_PLAN_TYPE
               AND SEQ = P_SEQ
               AND OPERATION_GROUP > V_OPGRP;
        END LOOP;

        RETURN V_OPGRP_TAB;

    END FN_SSP0060_ESS_OPGRP_TAB;^');   /* 목록 함수 2개 추가 */
  A(q'^V_ESS_PLAN_SEQ          NUMBER;
        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);^', q'^V_ESS_PLAN_SEQ          NUMBER;
        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
        V_STOCK_SITE_TAB        T_STR_TAB := T_STR_TAB();                       /* [E20261214-SSP0060MES] 재고가 있는 출하 사이트 */
        V_ESS_OPGRP_TAB         T_STR_TAB := T_STR_TAB();                       /* [E20261214-SSP0060OPG] ESS(82) 생산계획 공정 그룹 */
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);
        V_STOCK_SITE_TAB := FN_SSP0060_STOCK_SITE_TAB(P_DIVISION_ID, P_COMPANY_ID, P_FROM_SITE);^');   /* 메인 선언부 */
  A(q'^, 11 AS SEQ
                          FROM (SELECT DIVISION_ID
                                     , FROM_SITE
                                     , ITEM_ID
                                     , V_BOH_YYYYMMDD AS YYYYMMDD
                                     , CASE WHEN AVAILABLE_YN = 'N' AND OQC_INSP_RESULT = 'N' THEN SUM(NVL(LOT_QTY, 0)) ELSE 0 END AS OQC_NG
                                     , CASE WHEN AVAILABLE_YN = 'N' AND (QMS_HOLD_YN = 'Y' OR MES_HOLD_YN = 'Y') THEN SUM(NVL(LOT_QTY, 0)) ELSE 0 END AS QMS_MES_HOLD
                                     , SUM(NVL(LOT_QTY, 0)) AS TOTAL
                                  FROM SSP_DNM_GMES_STOCK_81_82
                                 WHERE DIVISION_ID = P_DIVISION_ID
                                   AND COMPANY_ID = P_COMPANY_ID
                                   AND YYYYMMDD = P_PLAN_START_YYYYMMDD^', q'^, 11 AS SEQ
                          FROM (SELECT DIVISION_ID
                                     , FROM_SITE
                                     , ITEM_ID
                                     , V_BOH_YYYYMMDD AS YYYYMMDD
                                     , CASE WHEN AVAILABLE_YN = 'N' AND OQC_INSP_RESULT = 'N' THEN SUM(NVL(LOT_QTY, 0)) ELSE 0 END AS OQC_NG
                                     , CASE WHEN AVAILABLE_YN = 'N' AND (QMS_HOLD_YN = 'Y' OR MES_HOLD_YN = 'Y') THEN SUM(NVL(LOT_QTY, 0)) ELSE 0 END AS QMS_MES_HOLD
                                     , SUM(NVL(LOT_QTY, 0)) AS TOTAL
                                  FROM SSP_DNM_GMES_STOCK_81_82
                                 WHERE DIVISION_ID = P_DIVISION_ID
                                   AND COMPANY_ID = P_COMPANY_ID
                                   AND YYYYMMDD = P_PLAN_START_YYYYMMDD
                                   AND FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(V_STOCK_SITE_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060MES] */^');   /* 메인 BOH MES 재고 */
  A(q'^, 8 AS SEQ
                  FROM (SELECT DIVISION_ID
                             , FROM_SITE
                             , ITEM_ID
                             , V_BOH_YYYYMMDD AS YYYYMMDD
                             , CASE WHEN AVAILABLE_YN = 'N' AND OQC_INSP_RESULT = 'N' THEN SUM(NVL(LOT_QTY, 0)) ELSE 0 END AS OQC_NG
                             , CASE WHEN AVAILABLE_YN = 'N' AND (QMS_HOLD_YN = 'Y' OR MES_HOLD_YN = 'Y') THEN SUM(NVL(LOT_QTY, 0)) ELSE 0 END AS QMS_MES_HOLD
                             , SUM(NVL(LOT_QTY, 0)) AS TOTAL
                          FROM SSP_DNM_GMES_STOCK_81_82
                         WHERE DIVISION_ID = P_DIVISION_ID
                           AND COMPANY_ID = P_COMPANY_ID
                           AND YYYYMMDD = P_PLAN_START_YYYYMMDD^', q'^, 8 AS SEQ
                  FROM (SELECT DIVISION_ID
                             , FROM_SITE
                             , ITEM_ID
                             , V_BOH_YYYYMMDD AS YYYYMMDD
                             , CASE WHEN AVAILABLE_YN = 'N' AND OQC_INSP_RESULT = 'N' THEN SUM(NVL(LOT_QTY, 0)) ELSE 0 END AS OQC_NG
                             , CASE WHEN AVAILABLE_YN = 'N' AND (QMS_HOLD_YN = 'Y' OR MES_HOLD_YN = 'Y') THEN SUM(NVL(LOT_QTY, 0)) ELSE 0 END AS QMS_MES_HOLD
                             , SUM(NVL(LOT_QTY, 0)) AS TOTAL
                          FROM SSP_DNM_GMES_STOCK_81_82
                         WHERE DIVISION_ID = P_DIVISION_ID
                           AND COMPANY_ID = P_COMPANY_ID
                           AND YYYYMMDD = P_PLAN_START_YYYYMMDD
                           AND FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(V_STOCK_SITE_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060MES] */^');   /* 메인 MES 재고 */
  A(q'^V_ESS_PLAN_SEQ := NULL;
            END;^', q'^V_ESS_PLAN_SEQ := NULL;
            END;
            V_ESS_OPGRP_TAB := FN_SSP0060_ESS_OPGRP_TAB(V_ESS_PLAN_START, V_ESS_PLAN_TYPE, V_ESS_PLAN_SEQ);^');   /* 메인 공정 그룹 목록 */
  A(q'^AND XA.SEQ = V_ESS_PLAN_SEQ^', q'^AND XA.SEQ = V_ESS_PLAN_SEQ
                       AND XA.OPERATION_GROUP IN (SELECT COLUMN_VALUE FROM TABLE(V_ESS_OPGRP_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060OPG] */^');   /* 메인 생산계획 */
  A(q'^V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);

        /* 더블클릭 - W/H Stock Detail */
        IF P_DBL_FLAG = 'Y' THEN

            OPEN O_RC1 FOR
                SELECT IA.ITEM_ID
                     , IA.NICK_NAME
                     , SUM(IA.OQC_INSP_REQUEST) AS OQC_INSP_REQUEST
                     , SUM(IA.BEFORE_OQC) AS BEFORE_OQC
                     , SUM(IA.OQC_NG) AS OQC_NG
                     , SUM(IA.QMS_MES_HOLD) AS QMS_MES_HOLD
                     , SUM(IA.OQC_COMPLETE) AS OQC_COMPLETE
                     /* (SUM(OQC_Insp_Request) + SUM(Before_OQC) + SUM(OQC_NG) + SUM(QMS_MES_Hold) + SUM(Available_Stock)) AS TOTAL */
                     , SUM(NVL(IA.TOTAL, 0)) AS TOTAL
                     , (SUM(NVL(IA.TOTAL, 0)) - SUM(IA.OQC_NG) - SUM(IA.QMS_MES_HOLD)) AS AVAILABLE_STOCK
                  FROM (SELECT A.ATTRIBUTE5 AS ITEM_ID                          /* jilee 230901 */
                             , A.PRJT_NAME AS NICK_NAME
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT = 'Inspection Request' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_INSP_REQUEST
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT IS NULL THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS BEFORE_OQC
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT = 'N' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_NG
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND (A.QMS_HOLD_YN = 'Y' OR A.MES_HOLD_YN = 'Y') THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS QMS_MES_HOLD
                             , CASE WHEN A.AVAILABLE_YN = 'Y' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_COMPLETE
                             , SUM(NVL(A.LOT_QTY, 0)) AS TOTAL
                          FROM SSP_DNM_GMES_STOCK_81_82 A
                             , SCP_MST_FINAL_ITEM B
                         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                           AND B.ITEM_ID(+) = A.ITEM_ID
                           AND A.DIVISION_ID = P_DIVISION_ID
                           AND A.COMPANY_ID = P_COMPANY_ID
                           AND A.YYYYMMDD = P_PLAN_START_YYYYMMDD^', q'^V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
        V_STOCK_SITE_TAB        T_STR_TAB := T_STR_TAB();                       /* [E20261214-SSP0060MES] 재고가 있는 출하 사이트 */
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);
        V_STOCK_SITE_TAB := FN_SSP0060_STOCK_SITE_TAB(P_DIVISION_ID, P_COMPANY_ID, P_FROM_SITE);

        /* 더블클릭 - W/H Stock Detail */
        IF P_DBL_FLAG = 'Y' THEN

            OPEN O_RC1 FOR
                SELECT IA.ITEM_ID
                     , IA.NICK_NAME
                     , SUM(IA.OQC_INSP_REQUEST) AS OQC_INSP_REQUEST
                     , SUM(IA.BEFORE_OQC) AS BEFORE_OQC
                     , SUM(IA.OQC_NG) AS OQC_NG
                     , SUM(IA.QMS_MES_HOLD) AS QMS_MES_HOLD
                     , SUM(IA.OQC_COMPLETE) AS OQC_COMPLETE
                     /* (SUM(OQC_Insp_Request) + SUM(Before_OQC) + SUM(OQC_NG) + SUM(QMS_MES_Hold) + SUM(Available_Stock)) AS TOTAL */
                     , SUM(NVL(IA.TOTAL, 0)) AS TOTAL
                     , (SUM(NVL(IA.TOTAL, 0)) - SUM(IA.OQC_NG) - SUM(IA.QMS_MES_HOLD)) AS AVAILABLE_STOCK
                  FROM (SELECT A.ATTRIBUTE5 AS ITEM_ID                          /* jilee 230901 */
                             , A.PRJT_NAME AS NICK_NAME
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT = 'Inspection Request' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_INSP_REQUEST
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT IS NULL THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS BEFORE_OQC
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT = 'N' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_NG
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND (A.QMS_HOLD_YN = 'Y' OR A.MES_HOLD_YN = 'Y') THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS QMS_MES_HOLD
                             , CASE WHEN A.AVAILABLE_YN = 'Y' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_COMPLETE
                             , SUM(NVL(A.LOT_QTY, 0)) AS TOTAL
                          FROM SSP_DNM_GMES_STOCK_81_82 A
                             , SCP_MST_FINAL_ITEM B
                         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                           AND B.ITEM_ID(+) = A.ITEM_ID
                           AND A.DIVISION_ID = P_DIVISION_ID
                           AND A.COMPANY_ID = P_COMPANY_ID
                           AND A.YYYYMMDD = P_PLAN_START_YYYYMMDD
                           AND A.FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(V_STOCK_SITE_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060MES] */^');   /* 재고 팝업 더블클릭 */
  A(q'^/* 2. btnSearch */
        ELSE

            OPEN O_RC1 FOR
                SELECT IA.ITEM_ID
                     , IA.NICK_NAME
                     , SUM(IA.OQC_INSP_REQUEST) AS OQC_INSP_REQUEST
                     , SUM(IA.BEFORE_OQC) AS BEFORE_OQC
                     , SUM(IA.OQC_NG) AS OQC_NG
                     , SUM(IA.QMS_MES_HOLD) AS QMS_MES_HOLD
                     , SUM(IA.OQC_COMPLETE) AS OQC_COMPLETE
                     , SUM(NVL(IA.TOTAL, 0)) AS TOTAL
                     , (SUM(NVL(IA.TOTAL, 0)) - SUM(IA.OQC_NG) - SUM(IA.QMS_MES_HOLD)) AS AVAILABLE_STOCK
                  FROM (SELECT A.ATTRIBUTE5 AS ITEM_ID                          /* jilee 230901 */
                             , A.PRJT_NAME AS NICK_NAME
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT = 'Inspection Request' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_INSP_REQUEST
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT IS NULL THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS BEFORE_OQC
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT = 'N' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_NG
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND (A.QMS_HOLD_YN = 'Y' OR A.MES_HOLD_YN = 'Y') THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS QMS_MES_HOLD
                             , CASE WHEN A.AVAILABLE_YN = 'Y' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_COMPLETE
                             , SUM(NVL(A.LOT_QTY, 0)) AS TOTAL
                          FROM SSP_DNM_GMES_STOCK_81_82 A
                             , SCP_MST_FINAL_ITEM B
                         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                           AND B.ITEM_ID(+) = A.ITEM_ID
                           AND A.DIVISION_ID = P_DIVISION_ID
                           AND A.COMPANY_ID = P_COMPANY_ID
                           AND A.YYYYMMDD = P_PLAN_START_YYYYMMDD^', q'^/* 2. btnSearch */
        ELSE

            OPEN O_RC1 FOR
                SELECT IA.ITEM_ID
                     , IA.NICK_NAME
                     , SUM(IA.OQC_INSP_REQUEST) AS OQC_INSP_REQUEST
                     , SUM(IA.BEFORE_OQC) AS BEFORE_OQC
                     , SUM(IA.OQC_NG) AS OQC_NG
                     , SUM(IA.QMS_MES_HOLD) AS QMS_MES_HOLD
                     , SUM(IA.OQC_COMPLETE) AS OQC_COMPLETE
                     , SUM(NVL(IA.TOTAL, 0)) AS TOTAL
                     , (SUM(NVL(IA.TOTAL, 0)) - SUM(IA.OQC_NG) - SUM(IA.QMS_MES_HOLD)) AS AVAILABLE_STOCK
                  FROM (SELECT A.ATTRIBUTE5 AS ITEM_ID                          /* jilee 230901 */
                             , A.PRJT_NAME AS NICK_NAME
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT = 'Inspection Request' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_INSP_REQUEST
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT IS NULL THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS BEFORE_OQC
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND A.OQC_INSP_RESULT = 'N' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_NG
                             , CASE WHEN A.AVAILABLE_YN = 'N' AND (A.QMS_HOLD_YN = 'Y' OR A.MES_HOLD_YN = 'Y') THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS QMS_MES_HOLD
                             , CASE WHEN A.AVAILABLE_YN = 'Y' THEN SUM(NVL(A.LOT_QTY, 0)) ELSE 0 END AS OQC_COMPLETE
                             , SUM(NVL(A.LOT_QTY, 0)) AS TOTAL
                          FROM SSP_DNM_GMES_STOCK_81_82 A
                             , SCP_MST_FINAL_ITEM B
                         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                           AND B.ITEM_ID(+) = A.ITEM_ID
                           AND A.DIVISION_ID = P_DIVISION_ID
                           AND A.COMPANY_ID = P_COMPANY_ID
                           AND A.YYYYMMDD = P_PLAN_START_YYYYMMDD
                           AND A.FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(V_STOCK_SITE_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060MES] */^');   /* 재고 팝업 조회 버튼 */
  A(q'^V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);

        /* 더블클릭 - W/H Stock Detail */
        IF P_DBL_FLAG = 'Y' THEN

            OPEN O_RC1 FOR
                SELECT A.BOXID
                     , A.ATTRIBUTE5 AS PRODID                                   /* jilee 0901 */
                     , A.PRJT_NAME
                     , A.AVAILABLE_YN
                     , A.OQC_INSP_RESULT
                     , A.LOTID
                     , NVL(A.LOT_QTY, 0) AS LOT_QTY
                     , CASE WHEN A.PROD_VALID_DATE = '-' OR A.PROD_VALID_DATE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.PROD_VALID_DATE), 'YYYY-MM-DD') END AS PROD_VALID_DATE
                     , CASE WHEN A.EXP_INSP_VALID_DATE = '-' OR A.EXP_INSP_VALID_DATE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.EXP_INSP_VALID_DATE), 'YYYY-MM-DD') END AS EXP_INSP_VALID_DATE
                     , A.MES_HOLD_YN
                     , A.QMS_HOLD_YN
                     , CASE WHEN A.MES_HOLD_RELEASE = '-' OR A.MES_HOLD_RELEASE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.MES_HOLD_RELEASE), 'YYYY-MM-DD') END AS MES_UNHOLD_SCHD_DATE
                     , CASE WHEN A.QMS_HOLD_RELEASE = '-' OR A.QMS_HOLD_RELEASE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.QMS_HOLD_RELEASE), 'YYYY-MM-DD') END AS QMS_UNHOLD_SCHD_DATE
                  FROM SSP_DNM_GMES_STOCK_81_82 A
                     , SCP_MST_FINAL_ITEM B
                 WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                   AND B.ITEM_ID(+) = A.ITEM_ID
                   AND A.DIVISION_ID = P_DIVISION_ID
                   AND A.COMPANY_ID = P_COMPANY_ID
                   AND A.YYYYMMDD = P_PLAN_START_YYYYMMDD^', q'^V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
        V_STOCK_SITE_TAB        T_STR_TAB := T_STR_TAB();                       /* [E20261214-SSP0060MES] 재고가 있는 출하 사이트 */
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);
        V_STOCK_SITE_TAB := FN_SSP0060_STOCK_SITE_TAB(P_DIVISION_ID, P_COMPANY_ID, P_FROM_SITE);

        /* 더블클릭 - W/H Stock Detail */
        IF P_DBL_FLAG = 'Y' THEN

            OPEN O_RC1 FOR
                SELECT A.BOXID
                     , A.ATTRIBUTE5 AS PRODID                                   /* jilee 0901 */
                     , A.PRJT_NAME
                     , A.AVAILABLE_YN
                     , A.OQC_INSP_RESULT
                     , A.LOTID
                     , NVL(A.LOT_QTY, 0) AS LOT_QTY
                     , CASE WHEN A.PROD_VALID_DATE = '-' OR A.PROD_VALID_DATE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.PROD_VALID_DATE), 'YYYY-MM-DD') END AS PROD_VALID_DATE
                     , CASE WHEN A.EXP_INSP_VALID_DATE = '-' OR A.EXP_INSP_VALID_DATE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.EXP_INSP_VALID_DATE), 'YYYY-MM-DD') END AS EXP_INSP_VALID_DATE
                     , A.MES_HOLD_YN
                     , A.QMS_HOLD_YN
                     , CASE WHEN A.MES_HOLD_RELEASE = '-' OR A.MES_HOLD_RELEASE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.MES_HOLD_RELEASE), 'YYYY-MM-DD') END AS MES_UNHOLD_SCHD_DATE
                     , CASE WHEN A.QMS_HOLD_RELEASE = '-' OR A.QMS_HOLD_RELEASE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.QMS_HOLD_RELEASE), 'YYYY-MM-DD') END AS QMS_UNHOLD_SCHD_DATE
                  FROM SSP_DNM_GMES_STOCK_81_82 A
                     , SCP_MST_FINAL_ITEM B
                 WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                   AND B.ITEM_ID(+) = A.ITEM_ID
                   AND A.DIVISION_ID = P_DIVISION_ID
                   AND A.COMPANY_ID = P_COMPANY_ID
                   AND A.YYYYMMDD = P_PLAN_START_YYYYMMDD
                   AND A.FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(V_STOCK_SITE_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060MES] */^');   /* 재고 상세 팝업 더블클릭 */
  A(q'^/* 2. btnSearch */
        ELSE

            OPEN O_RC1 FOR
                SELECT A.BOXID
                     , A.ATTRIBUTE5 AS PRODID                                   /* jilee 0901 */
                     , A.PRJT_NAME
                     , A.AVAILABLE_YN
                     , A.OQC_INSP_RESULT
                     , A.LOTID
                     , NVL(A.LOT_QTY, 0) AS LOT_QTY
                     , CASE WHEN A.PROD_VALID_DATE = '-' OR A.PROD_VALID_DATE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.PROD_VALID_DATE), 'YYYY-MM-DD') END AS PROD_VALID_DATE
                     , CASE WHEN A.EXP_INSP_VALID_DATE = '-' OR A.EXP_INSP_VALID_DATE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.EXP_INSP_VALID_DATE), 'YYYY-MM-DD') END AS EXP_INSP_VALID_DATE
                     , A.MES_HOLD_YN
                     , A.QMS_HOLD_YN
                     , CASE WHEN A.MES_HOLD_RELEASE = '-' OR A.MES_HOLD_RELEASE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.MES_HOLD_RELEASE), 'YYYY-MM-DD') END AS MES_UNHOLD_SCHD_DATE
                     , CASE WHEN A.QMS_HOLD_RELEASE = '-' OR A.QMS_HOLD_RELEASE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.QMS_HOLD_RELEASE), 'YYYY-MM-DD') END AS QMS_UNHOLD_SCHD_DATE
                  FROM SSP_DNM_GMES_STOCK_81_82 A
                     , SCP_MST_FINAL_ITEM B
                 WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                   AND B.ITEM_ID(+) = A.ITEM_ID
                   AND A.DIVISION_ID = P_DIVISION_ID
                   AND A.COMPANY_ID = P_COMPANY_ID
                   AND A.YYYYMMDD = P_PLAN_START_YYYYMMDD^', q'^/* 2. btnSearch */
        ELSE

            OPEN O_RC1 FOR
                SELECT A.BOXID
                     , A.ATTRIBUTE5 AS PRODID                                   /* jilee 0901 */
                     , A.PRJT_NAME
                     , A.AVAILABLE_YN
                     , A.OQC_INSP_RESULT
                     , A.LOTID
                     , NVL(A.LOT_QTY, 0) AS LOT_QTY
                     , CASE WHEN A.PROD_VALID_DATE = '-' OR A.PROD_VALID_DATE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.PROD_VALID_DATE), 'YYYY-MM-DD') END AS PROD_VALID_DATE
                     , CASE WHEN A.EXP_INSP_VALID_DATE = '-' OR A.EXP_INSP_VALID_DATE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.EXP_INSP_VALID_DATE), 'YYYY-MM-DD') END AS EXP_INSP_VALID_DATE
                     , A.MES_HOLD_YN
                     , A.QMS_HOLD_YN
                     , CASE WHEN A.MES_HOLD_RELEASE = '-' OR A.MES_HOLD_RELEASE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.MES_HOLD_RELEASE), 'YYYY-MM-DD') END AS MES_UNHOLD_SCHD_DATE
                     , CASE WHEN A.QMS_HOLD_RELEASE = '-' OR A.QMS_HOLD_RELEASE IS NULL THEN NULL ELSE TO_CHAR(FN_CHAR_TO_DATE(A.QMS_HOLD_RELEASE), 'YYYY-MM-DD') END AS QMS_UNHOLD_SCHD_DATE
                  FROM SSP_DNM_GMES_STOCK_81_82 A
                     , SCP_MST_FINAL_ITEM B
                 WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                   AND B.ITEM_ID(+) = A.ITEM_ID
                   AND A.DIVISION_ID = P_DIVISION_ID
                   AND A.COMPANY_ID = P_COMPANY_ID
                   AND A.YYYYMMDD = P_PLAN_START_YYYYMMDD
                   AND A.FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(V_STOCK_SITE_TAB) WHERE ROWNUM <= 100)    /* [E20261214-SSP0060MES] */^');   /* 재고 상세 팝업 조회 버튼 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PKG_SSP0060 10곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SSP0060_PERF_20261214_V2 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0060', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0060'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0060_PERF_20261214_V2 B WHERE B.OBJ_NAME = 'PKG_SSP0060');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0060 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0060');
    END;
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0060';
  W('컴파일 오류 ' || E || '건');
END;
/
EXIT
