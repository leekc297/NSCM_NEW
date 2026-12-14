-- SOURCE-FRESH: SCM_MGR.PKG_SSP0026 PACKAGE BODY LAST_DDL=2026-11-24 13:56:18 FETCHED=2026-12-09 18:28 DB=ZIOUI1
-- PKG_SSP0026 Pack 메인 조회(P_SSP0026_GET_SHIPMENT_REQUEST_PACK) 속도 개선. PACKAGE BODY 1개, 바꿀 곳 1곳
-- 마지막 결과 조회 SELECT 에 NO_PUSH_PRED(IA) 힌트 1개 추가. 결과 행, 순서 같음
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 1곳으로 정해지지 않으면 아무것도 바꾸지 않고 멈춤
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0026_PERF_20261209';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0026_PERF_20261209 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  SRC   CLOB;
  ORG   CLOB;
  STATE VARCHAR2(10) := 'NEW';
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

  A(q'^|| '    SELECT T0.DIVISION_ID' || CHR(10)
          || '         , T0.ITEM_ID AS MODEL_ID' || CHR(10)
          || '         , NVL(IT.NICK_NAME, ''-'') AS NICK_NAME' || CHR(10)^',
    q'^|| '    SELECT /*+ NO_PUSH_PRED(IA) */ T0.DIVISION_ID' || CHR(10)   /* [E20261209-SSP0026RUN] 2026.12.09 조회 속도 개선 : 출하 동결일 IA 에 조건을 밀어넣으면 작업 표 GT_0026_PIVOT 을 행마다 다시 읽음 */
          || '         , T0.ITEM_ID AS MODEL_ID' || CHR(10)
          || '         , NVL(IT.NICK_NAME, ''-'') AS NICK_NAME' || CHR(10)^');   /* P_SSP0026_GET_SHIPMENT_REQUEST_PACK 결과 조회 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    STATE := 'DONE'; W('[건너뜀] PKG_SSP0026 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
  END IF;

  IF STATE = 'NEW' THEN
    INSERT INTO SCM_MGR.ZB_SSP0026_PERF_20261209 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0026', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0026'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0026_PERF_20261209 B WHERE B.OBJ_NAME = 'PKG_SSP0026');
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
