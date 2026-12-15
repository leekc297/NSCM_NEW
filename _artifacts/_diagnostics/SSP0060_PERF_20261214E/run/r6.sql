-- SOURCE-FRESH: SCM_MGR.PKG_SSP0060 PACKAGE BODY LAST_DDL=2026-12-14 16:39:17 FETCHED=2026-12-14 16:40 DB=ZIOUI1
-- PKG_SSP0060 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 5곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- oWMS 재고 SSP_ANL_OWMS_STOCK_C2 : 상태값마다 같은 일자를 9번 읽던 것을 1번 읽고 상태값 목록과 맞춤(메인 2곳)
-- 품목 조건 : 품목 목록(SCM_ITEM_M 전체 읽기)을 조회 1회에 2번 만들던 것을 1번으로 줄임(메인, PSI Comment 3곳)
-- 앞 패키지 SSP0060_PERF_CLOUD_20261214_V2 의 10_PATCH 가 적용된 원문 기준. 인덱스 추가 없음, 힌트 없음
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 ZB_SSP0060_PERF_20261214_V3 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0060_PERF_20261214_V3';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0060_PERF_20261214_V3 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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

  A(q'^FROM SSP_ANL_OWMS_STOCK_C2 SA
                             , SCM_ADM_LOOKUP_MASTER_DETAIL SB
                         WHERE SB.LOOKUP_TYPE = 'OWMS_STOCK_STATUS'             /* C20220419-000607 */
                           AND SB.VALID_YN = 'Y'
                           AND SB.ATTRIBUTE1 = 'Y'
                           AND SB.SEGMENT1 = SA.STOCK_STATUS
                           AND SA.DIVISION_ID = P_DIVISION_ID
                           AND SA.COMPANY_ID = P_COMPANY_ID
                           AND SA.CUTOFF_DATE = V_BOH_YYYYMMDD
                           AND (TRIM(P_FROM_SITE) IS NULL
                            OR SA.FROM_SITE IN (SELECT COLUMN_VALUE
                                                  FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                           AND (TRIM(P_ITEM_ID) IS NULL
                            OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'
--                            OR SA.ITEM_ID IN (SELECT COLUMN_VALUE
--                                                FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                            /* OR SA.ITEM_ID MEMBER OF V_ITEM_TAB) */
                            OR SA.ITEM_ID IN (SELECT COLUMN_VALUE
                                              FROM TABLE(V_ITEM_TAB)))^', q'^FROM (/* [E20261214-SSP0060OWM] 재고를 1번만 읽어 상태값별로 더한 뒤 상태값 목록과 맞춤. ROWNUM 은 목록보다 먼저 읽게 함 */
                                SELECT SA.DIVISION_ID
                                     , SA.FROM_SITE
                                     , SA.ITEM_ID
                                     , SA.CUTOFF_DATE
                                     , SA.STOCK_STATUS
                                     , SUM(SA.AVAILABLE_QTY) AS AVAILABLE_QTY
                                  FROM SSP_ANL_OWMS_STOCK_C2 SA
                                 WHERE ROWNUM >= 1
                                   AND SA.DIVISION_ID = P_DIVISION_ID
                                   AND SA.COMPANY_ID = P_COMPANY_ID
                                   AND SA.CUTOFF_DATE = V_BOH_YYYYMMDD
                                   AND (TRIM(P_FROM_SITE) IS NULL
                                    OR SA.FROM_SITE IN (SELECT COLUMN_VALUE
                                                          FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                                   AND (TRIM(P_ITEM_ID) IS NULL
                                    OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'
--                                    OR SA.ITEM_ID IN (SELECT COLUMN_VALUE
--                                                        FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                                    /* OR SA.ITEM_ID MEMBER OF V_ITEM_TAB) */
                                    OR SA.ITEM_ID IN (SELECT COLUMN_VALUE
                                                      FROM TABLE(V_ITEM_TAB)))
                                 GROUP BY SA.DIVISION_ID, SA.FROM_SITE, SA.ITEM_ID, SA.CUTOFF_DATE, SA.STOCK_STATUS) SA
                             , SCM_ADM_LOOKUP_MASTER_DETAIL SB
                         WHERE SB.LOOKUP_TYPE = 'OWMS_STOCK_STATUS'     /* C20220419-000607 */
                           AND SB.VALID_YN = 'Y'
                           AND SB.ATTRIBUTE1 = 'Y'
                           AND SB.SEGMENT1 = SA.STOCK_STATUS^');   /* 메인 BOH oWMS 재고 */
  A(q'^FROM SSP_ANL_OWMS_STOCK_C2 XA
                     , SCM_ADM_LOOKUP_MASTER_DETAIL XB
                 WHERE XB.LOOKUP_TYPE = 'OWMS_STOCK_STATUS'                     /* C20220419-000607 */
                   AND XB.VALID_YN = 'Y'
                   AND XB.ATTRIBUTE1 = 'Y'
                   AND XB.SEGMENT1 = XA.STOCK_STATUS
                   AND XA.DIVISION_ID = P_DIVISION_ID
                   AND XA.COMPANY_ID = P_COMPANY_ID
                   AND XA.CUTOFF_DATE = V_BOH_YYYYMMDD
                   AND (TRIM(P_FROM_SITE) IS NULL
                    OR XA.FROM_SITE IN (SELECT COLUMN_VALUE
                                          FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                   AND (TRIM(P_ITEM_ID) IS NULL
                    OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'
--                    OR XA.ITEM_ID IN (SELECT COLUMN_VALUE
--                                        FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                    /* OR XA.ITEM_ID MEMBER OF V_ITEM_TAB) */
                    OR XA.ITEM_ID IN (SELECT COLUMN_VALUE
                                      FROM TABLE(V_ITEM_TAB)))^', q'^FROM (/* [E20261214-SSP0060OWM] 재고를 1번만 읽어 상태값별로 더한 뒤 상태값 목록과 맞춤. ROWNUM 은 목록보다 먼저 읽게 함 */
                        SELECT XA.DIVISION_ID
                             , XA.FROM_SITE
                             , XA.ITEM_ID
                             , XA.CUTOFF_DATE
                             , XA.STOCK_STATUS
                             , SUM(XA.AVAILABLE_QTY) AS AVAILABLE_QTY
                          FROM SSP_ANL_OWMS_STOCK_C2 XA
                         WHERE ROWNUM >= 1
                           AND XA.DIVISION_ID = P_DIVISION_ID
                           AND XA.COMPANY_ID = P_COMPANY_ID
                           AND XA.CUTOFF_DATE = V_BOH_YYYYMMDD
                           AND (TRIM(P_FROM_SITE) IS NULL
                            OR XA.FROM_SITE IN (SELECT COLUMN_VALUE
                                                  FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                           AND (TRIM(P_ITEM_ID) IS NULL
                            OR UPPER(TRIM(P_ITEM_ID)) = 'ALL'
--                            OR XA.ITEM_ID IN (SELECT COLUMN_VALUE
--                                                FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                            /* OR XA.ITEM_ID MEMBER OF V_ITEM_TAB) */
                            OR XA.ITEM_ID IN (SELECT COLUMN_VALUE
                                              FROM TABLE(V_ITEM_TAB)))
                         GROUP BY XA.DIVISION_ID, XA.FROM_SITE, XA.ITEM_ID, XA.CUTOFF_DATE, XA.STOCK_STATUS) XA
                     , SCM_ADM_LOOKUP_MASTER_DETAIL XB
                 WHERE XB.LOOKUP_TYPE = 'OWMS_STOCK_STATUS'     /* C20220419-000607 */
                   AND XB.VALID_YN = 'Y'
                   AND XB.ATTRIBUTE1 = 'Y'
                   AND XB.SEGMENT1 = XA.STOCK_STATUS^');   /* 메인 oWMS 재고 */
  A(q'^PROCEDURE P_SSP0060_GET_SHIPMENT_PSI_COMMENTS
    (
        P_DIVISION_ID           IN  VARCHAR2
       ,P_COMPANY_ID            IN  VARCHAR2
       ,P_PLAN_START_YYYYMMDD   IN  VARCHAR2
       ,P_FROM_SITE             IN  VARCHAR2
       ,P_ITEM_ID               IN  VARCHAR2
       ,P_FROM_YYYYMMDD         IN  VARCHAR2
       ,P_TO_YYYYMMDD           IN  VARCHAR2
       ,O_RC1                   OUT SYS_REFCURSOR
    )
    IS
/*
 * Program ID   : SSP0060_GET_SHIPMENT_PSI_COMMENTS
 * Description  : Shipment Plan Confrim COMMENTS LOAD
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2024/06/11   hsbang		   SSP 시스템 개선 요청건(Shipment Plan)
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);

        OPEN O_RC1 FOR^', q'^PROCEDURE P_SSP0060_PSI_COMMENTS_SUB
    (
        P_DIVISION_ID           IN  VARCHAR2
       ,P_COMPANY_ID            IN  VARCHAR2
       ,P_PLAN_START_YYYYMMDD   IN  VARCHAR2
       ,P_FROM_SITE             IN  VARCHAR2
       ,P_ITEM_ID               IN  VARCHAR2
       ,P_FROM_YYYYMMDD         IN  VARCHAR2
       ,P_TO_YYYYMMDD           IN  VARCHAR2
       ,V_ITEM_TAB              IN  T_STR_TAB
       ,O_RC1                   OUT SYS_REFCURSOR
    )
    IS
/*
 * Program ID   : P_SSP0060_PSI_COMMENTS_SUB
 * Description  : [E20261214-SSP0060ITM] Shipment Plan Confrim COMMENTS LOAD. 품목 목록을 받아 씀(목록을 다시 만들지 않음)
 */
    BEGIN
        OPEN O_RC1 FOR^');   /* PSI Comment 내부 프로시저 */
  A(q'^END P_SSP0060_GET_SHIPMENT_PSI_COMMENTS;^', q'^END P_SSP0060_PSI_COMMENTS_SUB;

    PROCEDURE P_SSP0060_GET_SHIPMENT_PSI_COMMENTS
    (
        P_DIVISION_ID           IN  VARCHAR2
       ,P_COMPANY_ID            IN  VARCHAR2
       ,P_PLAN_START_YYYYMMDD   IN  VARCHAR2
       ,P_FROM_SITE             IN  VARCHAR2
       ,P_ITEM_ID               IN  VARCHAR2
       ,P_FROM_YYYYMMDD         IN  VARCHAR2
       ,P_TO_YYYYMMDD           IN  VARCHAR2
       ,O_RC1                   OUT SYS_REFCURSOR
    )
    IS
/*
 * Program ID   : SSP0060_GET_SHIPMENT_PSI_COMMENTS
 * Description  : Shipment Plan Confrim COMMENTS LOAD
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2024/06/11   hsbang		   SSP 시스템 개선 요청건(Shipment Plan)
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);

        P_SSP0060_PSI_COMMENTS_SUB(P_DIVISION_ID, P_COMPANY_ID, P_PLAN_START_YYYYMMDD, P_FROM_SITE, P_ITEM_ID, P_FROM_YYYYMMDD, P_TO_YYYYMMDD, V_ITEM_TAB, O_RC1);

    END P_SSP0060_GET_SHIPMENT_PSI_COMMENTS;^');   /* PSI Comment 끝 */
  A(q'^P_SSP0060_GET_SHIPMENT_PSI_COMMENTS(P_DIVISION_ID, P_COMPANY_ID, P_PLAN_START_YYYYMMDD, P_FROM_SITE, P_ITEM_ID, P_FROM_YYYYMMDD, P_TO_YYYYMMDD, O_RC2);^', q'^P_SSP0060_PSI_COMMENTS_SUB(P_DIVISION_ID, P_COMPANY_ID, P_PLAN_START_YYYYMMDD, P_FROM_SITE, P_ITEM_ID, P_FROM_YYYYMMDD, P_TO_YYYYMMDD, V_ITEM_TAB, O_RC2);    /* [E20261214-SSP0060ITM] */^');   /* 메인 NOTE */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PKG_SSP0060 5곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SSP0060_PERF_20261214_V3 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0060', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0060'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0060_PERF_20261214_V3 B WHERE B.OBJ_NAME = 'PKG_SSP0060');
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
