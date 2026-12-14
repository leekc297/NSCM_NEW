-- SOURCE-FRESH: SCM_MGR.PKG_SSP0046 PACKAGE BODY LAST_DDL=2026-12-14 15:22:29 FETCHED=2026-12-14 15:29 DB=ZIOUI1
-- PKG_SSP0046 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 7곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- 12-09 변경 : GT_SSP0046_MKT 적재 때 DM_PLN_MKT_FCST 를 도착일 범위로 먼저 좁힘(전에는 전체 기간을 읽음)
-- 12-14 변경 : 작업 표 GT_SSP0046_PIVOT 의 BOD_ID, NICK_NAME 을 행마다 조회하던 UPDATE → MERGE 1번. 품목 마스터 SCM_MST_ITEM_SN 전체 DISTINCT 2곳 → EXISTS. 품목 별칭은 화면에 나올 품목만 집계
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 ZB_SSP0046_PERF_20261214 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0046_PERF_20261214';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0046_PERF_20261214 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0046' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0046 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'^V_CREATED_BY                VARCHAR2(50 CHAR)   := P_CREATED_BY;^', q'^V_CREATED_BY                VARCHAR2(50 CHAR)   := P_CREATED_BY;
    V_MKT_FROM_YYYYMMDD         VARCHAR2(8 CHAR);   /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT] : MKT_FCST 도착일 범위 */
    V_MKT_TO_YYYYMMDD           VARCHAR2(8 CHAR);^');   /* 12-09 MKT_FCST 기간 범위 */
  A(q'^AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))));

    /* AS 고객향 DM MKT_FCST 적용                                                            */^', q'^AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))));

    /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT]                                         */
    /*   출발일(FN_GET_SSP_ETD_DATE)은 도착일 - 리드타임(최대 6일 더 앞) 이므로                     */
    /*   리드타임 최소/최대로 도착일 범위를 먼저 좁혀 MKT_FCST 전체 기간 읽기를 없앤다.             */
    SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + LEAST(0, NVL(MIN(LEAST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)), 'YYYYMMDD')
         , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + GREATEST(0, NVL(MAX(GREATEST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)) + 6, 'YYYYMMDD')
      INTO V_MKT_FROM_YYYYMMDD
         , V_MKT_TO_YYYYMMDD
      FROM SCP_MST_BOD_N_V
     WHERE DIVISION_ID = V_DIVISION_ID;

    /* AS 고객향 DM MKT_FCST 적용                                                            */^');   /* 12-09 MKT_FCST 기간 범위 */
  A(q'^AND A.MEASURE           = 'MKT_FCST'
       AND NVL(C.ATTRIBUTE2, 'N') = 'Y'                                         /* 자동 생성 여부 */^', q'^AND A.MEASURE           = 'MKT_FCST'
       AND A.YYYYMMDD          >= V_MKT_FROM_YYYYMMDD                         /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT] */
       AND A.YYYYMMDD          <= V_MKT_TO_YYYYMMDD
       AND NVL(C.ATTRIBUTE2, 'N') = 'Y'                                         /* 자동 생성 여부 */^');   /* 12-09 MKT_FCST 기간 범위 */
  A(q'^, SCM_MST_SSO_DEPT_INFO C
         , (SELECT DISTINCT DIVISION_ID
                 , ITEM_ID
                 , SCP_OPERATION_GROUP
              FROM SCM_MST_ITEM_SN
             WHERE DIVISION_ID         = V_DIVISION_ID
               AND ACTIVE_FLAG         = 'Y'
               AND SCP_OPERATION_GROUP = V_BIZ_TYPE                             /* CELL/PACK 구분 */
           ) IA
     WHERE A.DIVISION_ID       = B.DIVISION_ID
       AND A.SCM_SITE_ID       = B.SCM_SITE_ID
       AND B.VALID_YN          = 'Y'
--       AND B.DEPT_ID           = C.DEPT_ID(+)
       AND A.DIVISION_ID       = IB.DIVISION_ID(+)
       AND A.SCM_SITE_ID       = IB.SCM_SITE_ID(+)
       AND A.ITEM_ID           = IB.ITEM_ID(+)
       AND IB.DEPT_ID          = C.DEPT_ID(+)
       AND A.DIVISION_ID       = IA.DIVISION_ID
       AND A.ITEM_ID           = IA.ITEM_ID^', q'^, SCM_MST_SSO_DEPT_INFO C
     WHERE A.DIVISION_ID       = B.DIVISION_ID
       AND A.SCM_SITE_ID       = B.SCM_SITE_ID
       AND B.VALID_YN          = 'Y'
--       AND B.DEPT_ID           = C.DEPT_ID(+)
       AND A.DIVISION_ID       = IB.DIVISION_ID(+)
       AND A.SCM_SITE_ID       = IB.SCM_SITE_ID(+)
       AND A.ITEM_ID           = IB.ITEM_ID(+)
       AND IB.DEPT_ID          = C.DEPT_ID(+)
       AND EXISTS (SELECT 1                                                     /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] CELL/PACK 구분, 품목 PK 로 확인 */
                     FROM SCM_MST_ITEM_SN IA
                    WHERE IA.ITEM_ID             = A.ITEM_ID
                      AND IA.DIVISION_ID         = A.DIVISION_ID
                      AND IA.ACTIVE_FLAG         = 'Y'
                      AND IA.SCP_OPERATION_GROUP = V_BIZ_TYPE)^');   /* SHIP_REQ 적재 품목 구분 */
  A(q'^, SCM_MST_SSO_DEPT_INFO D
         , (SELECT DISTINCT DIVISION_ID
                 , ITEM_ID
                 , SCP_OPERATION_GROUP
              FROM SCM_MST_ITEM_SN
             WHERE DIVISION_ID         = V_DIVISION_ID
               AND SCP_OPERATION_GROUP = V_BIZ_TYPE                             /* CELL/PACK 구분 */
               AND ACTIVE_FLAG         = 'Y'
           ) IA
     WHERE A.DIVISION_ID   = B.DIVISION_ID
       AND A.BOD_ID        = B.BOD_ID
       AND A.DIVISION_ID   = C.DIVISION_ID
       AND A.TO_SITE       = C.SCM_SITE_ID
       AND (C.SITE_TYPE = 'SALES' OR (C.SITE_TYPE = 'PLANT' AND C.OSP_YN = 'Y'))
       AND C.VALID_YN      = 'Y'
--       AND C.DEPT_ID       = D.DEPT_ID(+)
       AND A.DIVISION_ID   = IB.DIVISION_ID(+)
       AND A.TO_SITE       = IB.SCM_SITE_ID(+)
       AND A.ITEM_ID       = IB.ITEM_ID(+)
       AND IB.DEPT_ID      = D.DEPT_ID(+)
       AND A.DIVISION_ID   = IA.DIVISION_ID
       AND A.ITEM_ID       = IA.ITEM_ID^', q'^, SCM_MST_SSO_DEPT_INFO D
     WHERE A.DIVISION_ID   = B.DIVISION_ID
       AND A.BOD_ID        = B.BOD_ID
       AND A.DIVISION_ID   = C.DIVISION_ID
       AND A.TO_SITE       = C.SCM_SITE_ID
       AND (C.SITE_TYPE = 'SALES' OR (C.SITE_TYPE = 'PLANT' AND C.OSP_YN = 'Y'))
       AND C.VALID_YN      = 'Y'
--       AND C.DEPT_ID       = D.DEPT_ID(+)
       AND A.DIVISION_ID   = IB.DIVISION_ID(+)
       AND A.TO_SITE       = IB.SCM_SITE_ID(+)
       AND A.ITEM_ID       = IB.ITEM_ID(+)
       AND IB.DEPT_ID      = D.DEPT_ID(+)
       AND EXISTS (SELECT 1                                                     /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] CELL/PACK 구분, 품목 PK 로 확인 */
                     FROM SCM_MST_ITEM_SN IA
                    WHERE IA.ITEM_ID             = A.ITEM_ID
                      AND IA.DIVISION_ID         = A.DIVISION_ID
                      AND IA.ACTIVE_FLAG         = 'Y'
                      AND IA.SCP_OPERATION_GROUP = V_BIZ_TYPE)^');   /* SHIP_PLAN 적재 품목 구분 */
  A(q'^UPDATE GT_SSP0046_PIVOT A
       SET A.BOD_ID    = (SELECT BOD_ID
                            FROM (SELECT B.BOD_ID
                                    FROM SCP_MST_BOD_V B
                                   WHERE A.DIVISION_ID = B.DIVISION_ID
                                     AND A.FROM_SITE   = B.FROM_SITE
                                     AND A.TO_SITE     = B.TO_SITE
                                     AND A.INCOTERMS   = B.INCOTERMS
                                     AND A.TR_MODE     = B.TRANSPORT_MODE
                                   ORDER BY B.BOD_VALID_YN DESC                 /* 유효한 것 먼저 */
                                          , B.PRIORITY
                                          , B.BOD_ID
                                 )
                           WHERE ROWNUM = 1)
         , A.NICK_NAME = NVL((SELECT MAX(NVL(B.NICK_NAME, ''))
                                FROM SCM_MST_ITEM_SN B
                               WHERE B.NICK_NAME  IS NOT NULL
                                 AND B.DIVISION_ID = V_DIVISION_ID
                                 AND B.ACTIVE_FLAG = 'Y'
                                 AND A.ITEM_ID     = B.ITEM_ID
                                 AND A.DIVISION_ID = B.DIVISION_ID), '');^', q'^/* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046BOD] 행마다 BOD 뷰를 다시 찾던 UPDATE 를 1번 읽어 붙임 */
    /*   고르는 순서(BOD_VALID_YN DESC, PRIORITY, BOD_ID)와 못 찾은 행의 값(NULL)은 종전과 같음        */
    MERGE INTO GT_SSP0046_PIVOT T
    USING (SELECT A.ROWID                                                  AS RID
                , B.BOD_ID
                , C.NICK_NAME
             FROM GT_SSP0046_PIVOT A
                , (SELECT DIVISION_ID
                        , FROM_SITE
                        , TO_SITE
                        , INCOTERMS
                        , TRANSPORT_MODE
                        , MIN(BOD_ID) KEEP (DENSE_RANK FIRST ORDER BY BOD_VALID_YN DESC                 /* 유효한 것 먼저 */
                                                                    , PRIORITY
                                                                    , BOD_ID)      AS BOD_ID
                     FROM SCP_MST_BOD_V
                    WHERE DIVISION_ID = V_DIVISION_ID
                    GROUP BY DIVISION_ID
                           , FROM_SITE
                           , TO_SITE
                           , INCOTERMS
                           , TRANSPORT_MODE
                  ) B
                , (SELECT DIVISION_ID
                        , ITEM_ID
                        , MAX(NICK_NAME)                                   AS NICK_NAME
                     FROM SCM_MST_ITEM_SN
                    WHERE NICK_NAME  IS NOT NULL
                      AND DIVISION_ID = V_DIVISION_ID
                      AND ACTIVE_FLAG = 'Y'
                      AND ITEM_ID    IN (SELECT ITEM_ID FROM GT_SSP0046_PIVOT)
                    GROUP BY DIVISION_ID
                           , ITEM_ID
                  ) C
            WHERE A.DIVISION_ID = B.DIVISION_ID(+)
              AND A.FROM_SITE   = B.FROM_SITE(+)
              AND A.TO_SITE     = B.TO_SITE(+)
              AND A.INCOTERMS   = B.INCOTERMS(+)
              AND A.TR_MODE     = B.TRANSPORT_MODE(+)
              AND A.DIVISION_ID = C.DIVISION_ID(+)
              AND A.ITEM_ID     = C.ITEM_ID(+)
          ) S
       ON (T.ROWID = S.RID)
     WHEN MATCHED THEN
          UPDATE SET T.BOD_ID    = S.BOD_ID
                   , T.NICK_NAME = S.NICK_NAME;^');   /* PIVOT BOD_ID, NICK_NAME */
  A(q'^AND DIVISION_ID = V_DIVISION_ID
               AND ACTIVE_FLAG = 'Y'
             GROUP BY DIVISION_ID
                    , ITEM_ID
           ) XA
     WHERE IA.ITEM_ID     = XA.ITEM_ID(+)^', q'^AND DIVISION_ID = V_DIVISION_ID
               AND ACTIVE_FLAG = 'Y'
               AND ITEM_ID    IN (SELECT ITEM_ID FROM GT_SSP0046_PLAN           /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] 화면에 나올 품목만 */
                                   UNION
                                  SELECT ITEM_ID FROM GT_SSP0046_SHIP_REQ)
             GROUP BY DIVISION_ID
                    , ITEM_ID
           ) XA
     WHERE IA.ITEM_ID     = XA.ITEM_ID(+)^');   /* ROW DATA 품목 별칭 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PKG_SSP0046 7곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SSP0046_PERF_20261214 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0046', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0046'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0046_PERF_20261214 B WHERE B.OBJ_NAME = 'PKG_SSP0046');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0046 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0046');
    END;
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0046';
  W('컴파일 오류 ' || E || '건');
END;
/
EXIT
