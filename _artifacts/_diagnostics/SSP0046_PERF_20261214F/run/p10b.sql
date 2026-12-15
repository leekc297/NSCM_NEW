-- SOURCE-FRESH: SCM_MGR.PKG_SSP0046 PACKAGE BODY LAST_DDL=2026-12-14 17:15:25 FETCHED=2026-12-14 17:17 DB=ZIOUI1
-- PKG_SSP0046 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 20곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- 앞 패키지 SSP0046_PERF_CLOUD_20261214 적용 여부와 상관없이 이 파일 1개로 최신이 됨(앞 변경 중 이미 들어 있는 곳은 건너뜀)
-- 재고 기준일 : SSP_DNM_STOCK_C 3일치를 모두 읽던 것을 최근 일자부터 1행에서 멈춤. 재고 임시 표는 81 만 담음
-- 닉네임 : 품목 마스터 SCM_ITEM_M 전체 읽기 2번 → 화면에 나올 품목만 기본키로 읽음
-- MKT_FCST : 대상이 없으면 BOD 뷰를 쓰는 4문장을 실행하지 않음
-- WH_BOH_PLAN, WH_BOH_REQ : 달력 × 계획 부등호 조인 2번 → 일자별 누적 합계 1번
-- 화면 칸 펼치기 : 행마다 SCM_MST_SITE 조회를 빼고, 주 단위로 먼저 더한 뒤 펼침
-- 부서 뷰 SCM_MST_SITE_ITEM_DEPT_V 1곳은 팀 조건이 있을 때만 읽음. 힌트 없음
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 ZB_SSP0046_PERF_20261214_V2 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0046_PERF_20261214_V2';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0046_PERF_20261214_V2 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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

  IF DBMS_LOB.INSTR(SRC, '[E20261214-SSP0046GATE]') > 0 AND DBMS_LOB.INSTR(SRC, '[E20261214-SSP0046BOH]') > 0 AND DBMS_LOB.INSTR(SRC, '[E20261214-SSP0046DEPT]') > 0 AND DBMS_LOB.INSTR(SRC, '[E20261214-SSP0046PVT]') > 0 AND DBMS_LOB.INSTR(SRC, '[E20261214-SSP0046NICK]') > 0 AND DBMS_LOB.INSTR(SRC, '[E20261214-SSP0046STK]') > 0 THEN
    W('[건너뜀] 이번 변경이 모두 들어 있음');
  ELSE
  A(q'`V_CREATED_BY                VARCHAR2(50 CHAR)   := P_CREATED_BY;`', q'`V_CREATED_BY                VARCHAR2(50 CHAR)   := P_CREATED_BY;
    V_MKT_FROM_YYYYMMDD         VARCHAR2(8 CHAR);   /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT] : MKT_FCST 도착일 범위 */
    V_MKT_TO_YYYYMMDD           VARCHAR2(8 CHAR);`');   /* 12-09 MKT_FCST 기간 범위 */
  A(q'`AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))));

    /* AS 고객향 DM MKT_FCST 적용                                                            */`', q'`AND (TRIM(V_PLANT_SITE_ID) IS NULL OR A.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_PLANT_SITE_ID, ','))));

    /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT]                                         */
    /*   출발일(FN_GET_SSP_ETD_DATE)은 도착일 - 리드타임(최대 6일 더 앞) 이므로                     */
    /*   리드타임 최소/최대로 도착일 범위를 먼저 좁혀 MKT_FCST 전체 기간 읽기를 없앤다.             */
    SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + LEAST(0, NVL(MIN(LEAST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)), 'YYYYMMDD')
         , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + GREATEST(0, NVL(MAX(GREATEST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)) + 6, 'YYYYMMDD')
      INTO V_MKT_FROM_YYYYMMDD
         , V_MKT_TO_YYYYMMDD
      FROM SCP_MST_BOD_N_V
     WHERE DIVISION_ID = V_DIVISION_ID;

    /* AS 고객향 DM MKT_FCST 적용                                                            */`');   /* 12-09 MKT_FCST 기간 범위 */
  A(q'`AND A.MEASURE           = 'MKT_FCST'
       AND NVL(C.ATTRIBUTE2, 'N') = 'Y'                                         /* 자동 생성 여부 */`', q'`AND A.MEASURE           = 'MKT_FCST'
       AND A.YYYYMMDD          >= V_MKT_FROM_YYYYMMDD                         /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT] */
       AND A.YYYYMMDD          <= V_MKT_TO_YYYYMMDD
       AND NVL(C.ATTRIBUTE2, 'N') = 'Y'                                         /* 자동 생성 여부 */`');   /* 12-09 MKT_FCST 기간 범위 */
  A(q'`, SCM_MST_SSO_DEPT_INFO C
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
       AND A.ITEM_ID           = IA.ITEM_ID`', q'`, SCM_MST_SSO_DEPT_INFO C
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
                      AND IA.SCP_OPERATION_GROUP = V_BIZ_TYPE)`');   /* SHIP_REQ 적재 품목 구분 */
  A(q'`, SCM_MST_SSO_DEPT_INFO D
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
       AND A.ITEM_ID       = IA.ITEM_ID`', q'`, SCM_MST_SSO_DEPT_INFO D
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
                      AND IA.SCP_OPERATION_GROUP = V_BIZ_TYPE)`');   /* SHIP_PLAN 적재 품목 구분 */
  A(q'`UPDATE GT_SSP0046_PIVOT A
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
                                 AND A.DIVISION_ID = B.DIVISION_ID), '');`', q'`/* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046BOD] 행마다 BOD 뷰를 다시 찾던 UPDATE 를 1번 읽어 붙임 */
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
                   , T.NICK_NAME = S.NICK_NAME;`');   /* PIVOT BOD_ID, NICK_NAME */
  A(q'`AND DIVISION_ID = V_DIVISION_ID
               AND ACTIVE_FLAG = 'Y'
             GROUP BY DIVISION_ID
                    , ITEM_ID
           ) XA
     WHERE IA.ITEM_ID     = XA.ITEM_ID(+)`', q'`AND DIVISION_ID = V_DIVISION_ID
               AND ACTIVE_FLAG = 'Y'
               AND ITEM_ID    IN (SELECT ITEM_ID FROM GT_SSP0046_PLAN           /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] 화면에 나올 품목만 */
                                   UNION
                                  SELECT ITEM_ID FROM GT_SSP0046_SHIP_REQ)
             GROUP BY DIVISION_ID
                    , ITEM_ID
           ) XA
     WHERE IA.ITEM_ID     = XA.ITEM_ID(+)`');   /* ROW DATA 품목 별칭 */
  A(q'`V_MKT_TO_YYYYMMDD           VARCHAR2(8 CHAR);`', q'`V_MKT_TO_YYYYMMDD           VARCHAR2(8 CHAR);
    V_MKT_CNT                   NUMBER              := 0;   /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046GATE] : MKT_FCST 대상 있음 여부 */`');   /* 변수 */
  A(q'`/* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT]                                         */
    /*   출발일(FN_GET_SSP_ETD_DATE)은 도착일 - 리드타임(최대 6일 더 앞) 이므로                     */
    /*   리드타임 최소/최대로 도착일 범위를 먼저 좁혀 MKT_FCST 전체 기간 읽기를 없앤다.             */
    SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + LEAST(0, NVL(MIN(LEAST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)), 'YYYYMMDD')
         , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + GREATEST(0, NVL(MAX(GREATEST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)) + 6, 'YYYYMMDD')
      INTO V_MKT_FROM_YYYYMMDD`', q'`/* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046GATE]                                        */
    /*   MKT_FCST 대상이 없으면 BOD 뷰를 쓰는 아래 4문장을 실행하지 않는다(대상 0건이면 결과도 0건). */
    /*   1) 사업부에 대상 PLANT 가 있는지  2) 그 PLANT 로 지정된 MKT_FCST 가 있는지 확인           */
    /*   일자 범위는 뷰의 LT_TOTAL 구성 항목을 더한 값으로 잡아 아래 범위보다 좁지 않다.            */
    SELECT COUNT(*)
      INTO V_MKT_CNT
      FROM SCM_MST_SITE
     WHERE DIVISION_ID     = V_DIVISION_ID
       AND SITE_TYPE       = 'PLANT'
       AND OPERATION_GROUP = CASE WHEN V_BIZ_TYPE = 'P' THEN 'W' ELSE 'Z' END
       AND VALID_YN        = 'Y';

    IF V_MKT_CNT > 0
    THEN
        SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + GREATEST(-36500, NVL(MIN(LEAST(NVL(R.LT_DEPARTURE_INLAND, 0), 0) + LEAST(NVL(R.LT_WAIT_SHIPPING, 0), 0) + LEAST(NVL(R.LT_VOYAGE, 0), 0) + LEAST(NVL(R.LT_LAY_OFF_CLEARANCE, 0), 0) + LEAST(NVL(R.LT_ARRIVAL_INLAND, 0), 0)), 0)), 'YYYYMMDD')
             , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + LEAST(36500, NVL(MAX(GREATEST(NVL(R.LT_DEPARTURE_INLAND, 0), 0) + GREATEST(NVL(R.LT_WAIT_SHIPPING, 0), 0) + GREATEST(NVL(R.LT_VOYAGE, 0), 0) + GREATEST(NVL(R.LT_LAY_OFF_CLEARANCE, 0), 0) + GREATEST(NVL(R.LT_ARRIVAL_INLAND, 0), 0)
                                                                               + CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE4, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.ATTRIBUTE4, '0')) ELSE 0 END
                                                                               + CASE WHEN REGEXP_LIKE(NVL(B.ATTRIBUTE5, '0'), '^[0-9]+$') THEN TO_NUMBER(NVL(B.ATTRIBUTE5, '0')) ELSE 0 END), 0)) + 6, 'YYYYMMDD')
          INTO V_MKT_FROM_YYYYMMDD
             , V_MKT_TO_YYYYMMDD
          FROM SCP_MST_BOD B
             , SCP_MST_DISTRIBUTION_ROUTE R
         WHERE B.ROUTE_ID    = R.ROUTE_ID
           AND B.DIVISION_ID = V_DIVISION_ID;

        SELECT COUNT(*)
          INTO V_MKT_CNT
          FROM DM_PLN_MKT_FCST A
             , SCM_MST_SITE B
             , SCM_MST_SITE C
         WHERE A.DIVISION_ID       = B.DIVISION_ID
           AND A.ATTRIBUTE10       = B.SCM_SITE_ID
           AND B.SITE_TYPE         = 'PLANT'
           AND B.OPERATION_GROUP   = CASE WHEN V_BIZ_TYPE = 'P' THEN 'W' ELSE 'Z' END
           AND B.VALID_YN          = 'Y'
           AND A.DIVISION_ID       = C.DIVISION_ID
           AND A.SCM_SITE_ID       = C.SCM_SITE_ID
           AND C.SITE_TYPE         = 'SALES'
           AND C.VALID_YN          = 'Y'
           AND NVL(C.ATTRIBUTE2, 'N') = 'Y'
           AND A.MEASURE           = 'MKT_FCST'
           AND A.YYYYMMDD         >= V_MKT_FROM_YYYYMMDD
           AND A.YYYYMMDD         <= V_MKT_TO_YYYYMMDD
           AND A.QTY               > 0
           AND A.DIVISION_ID       = V_DIVISION_ID
           AND ROWNUM              = 1;
    END IF;

    IF V_MKT_CNT > 0
    THEN
    /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT]                                         */
    /*   출발일(FN_GET_SSP_ETD_DATE)은 도착일 - 리드타임(최대 6일 더 앞) 이므로                     */
    /*   리드타임 최소/최대로 도착일 범위를 먼저 좁혀 MKT_FCST 전체 기간 읽기를 없앤다.             */
    SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + LEAST(0, NVL(MIN(LEAST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)), 'YYYYMMDD')
         , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + GREATEST(0, NVL(MAX(GREATEST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)) + 6, 'YYYYMMDD')
      INTO V_MKT_FROM_YYYYMMDD`');   /* MKT 존재 확인 시작 */
  A(q'`AND C.ETD_YYYYMMDD   >= V_FROM_YYYYMMDD
       AND C.ETD_YYYYMMDD   <= V_TO_YYYYMMDD;`', q'`AND C.ETD_YYYYMMDD   >= V_FROM_YYYYMMDD
       AND C.ETD_YYYYMMDD   <= V_TO_YYYYMMDD;
    END IF;   /* [E20261214-SSP0046GATE] */`');   /* MKT 존재 확인 끝 */
  A(q'`SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.NICK_NAME
         , A.FROM_SITE                                                      AS FROM_SITE
--         , '-'                                                               AS TO_SITE
         , '/'                                                               AS TO_SITE
--         , '-'                                                               AS DEPT
         , '/'                                                               AS DEPT
         , '/'                                                               AS END_CUSTOMER
         , '/'                                                               AS PROJECT_CODE
         , '/'                                                               AS INCOTERMS
         , '/'                                                               AS FCST_TYPE
--         , '-'                                                               AS TR_MODE
         , '/'                                                               AS TR_MODE
--         , '-'                                                               AS BOD_ID
         , '/'                                                               AS BOD_ID
         , 'WH_BOH_PLAN'                                                    AS MEASURE
         , A.YYYYMMDD
         , SUM(CASE WHEN C.MEASURE  = 'TOTAL_PLAN' AND C.YYYYMMDD > V_FROM_YYYYMMDD THEN -1 * NVL(C.QTY, 0)
                    WHEN C.MEASURE <> 'TOTAL_PLAN' AND C.YYYYMMDD < A.YYYYMMDD      THEN NVL(C.QTY, 0)
                    ELSE 0
               END) + NVL(B.QTY, 0)                                         AS QTY
         , 9                                                                AS SEQ
      FROM (SELECT DISTINCT XA.DIVISION_ID
                 , XA.ITEM_ID
                 , XA.NICK_NAME
                 , XA.FROM_SITE
                 , A.BASIS_YYYYMMDD                                         AS YYYYMMDD
              FROM SCM_SYS_CALENDAR_M A
                 , (SELECT DISTINCT DIVISION_ID
                         , ITEM_ID
                         , NICK_NAME
                         , FROM_SITE
                      FROM GT_SSP0046_SHIP_ROW
                   ) XA
             WHERE A.BASIS_YYYYMMDD >= V_FROM_YYYYMMDD
               AND A.BASIS_YYYYMMDD <= V_TO_YYYYMMDD
           ) A
         , GT_SSP0046_BOH B
         , GT_SSP0046_PLAN C
     WHERE A.DIVISION_ID   = B.DIVISION_ID(+)
       AND A.ITEM_ID       = B.ITEM_ID(+)
       AND A.FROM_SITE     = B.FROM_SITE(+)
       AND A.DIVISION_ID   = C.DIVISION_ID(+)
       AND A.FROM_SITE     = C.FROM_SITE(+)
       AND A.ITEM_ID       = C.ITEM_ID(+)
       AND A.YYYYMMDD     >= C.YYYYMMDD(+)
       AND C.MEASURE(+)   IN ('TOTAL_PLAN', 'PACK_FP', 'INSP_PLAN')
     GROUP BY A.DIVISION_ID
            , A.ITEM_ID
            , A.NICK_NAME
            , A.YYYYMMDD
            , B.QTY
            , A.FROM_SITE
     UNION ALL
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.NICK_NAME
         , A.FROM_SITE                                                      AS FROM_SITE
--         , '-'                                                               AS TO_SITE
         , '/'                                                               AS TO_SITE
--         , '-'                                                               AS DEPT
         , '/'                                                               AS DEPT
         , '/'                                                               AS END_CUSTOMER
         , '/'                                                               AS PROJECT_CODE
         , '/'                                                               AS INCOTERMS
         , '/'                                                               AS FCST_TYPE
--         , '-'                                                               AS TR_MODE
         , '/'                                                               AS TR_MODE
--         , '-'                                                               AS BOD_ID
         , '/'                                                               AS BOD_ID
         , 'WH_BOH_REQ'                                                     AS MEASURE
         , A.YYYYMMDD
         , SUM(CASE WHEN C.MEASURE  = 'TOTAL_REQ' AND C.YYYYMMDD > V_FROM_YYYYMMDD THEN -1 * NVL(C.QTY, 0)
                    WHEN C.MEASURE <> 'TOTAL_REQ' AND C.YYYYMMDD < A.YYYYMMDD      THEN NVL(C.QTY, 0)
                    ELSE 0
               END) + NVL(B.QTY, 0)                                         AS QTY
         , 9                                                                AS SEQ
      FROM (SELECT DISTINCT XA.DIVISION_ID
                 , XA.ITEM_ID
                 , XA.NICK_NAME
                 , XA.FROM_SITE
                 , A.BASIS_YYYYMMDD                                         AS YYYYMMDD
              FROM SCM_SYS_CALENDAR_M A
                 , (SELECT DISTINCT DIVISION_ID
                         , ITEM_ID
                         , NICK_NAME
                         , FROM_SITE
                      FROM GT_SSP0046_SHIP_ROW
                   ) XA
             WHERE A.BASIS_YYYYMMDD >= V_FROM_YYYYMMDD
               AND A.BASIS_YYYYMMDD <= V_TO_YYYYMMDD
           ) A
         , GT_SSP0046_BOH B
         , GT_SSP0046_PLAN C
     WHERE A.DIVISION_ID   = B.DIVISION_ID(+)
       AND A.ITEM_ID       = B.ITEM_ID(+)
       AND A.FROM_SITE     = B.FROM_SITE(+)
       AND A.DIVISION_ID   = C.DIVISION_ID(+)
       AND A.FROM_SITE     = C.FROM_SITE(+)
       AND A.ITEM_ID       = C.ITEM_ID(+)
       AND A.YYYYMMDD     >= C.YYYYMMDD(+)
       AND C.MEASURE(+)   IN ('TOTAL_REQ', 'PACK_FP', 'INSP_PLAN')
     GROUP BY A.DIVISION_ID
            , A.ITEM_ID
            , A.NICK_NAME
            , A.YYYYMMDD
            , B.QTY
            , A.FROM_SITE;`', q'`/* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046BOH] 달력 × 계획 부등호 조인 2번을 일자별 누적 합계로 바꿈                */
    /*   PLAN_EV, REQ_EV = 그 날 더하고 뺄 양, IN_QTY = 다음 날부터 더하는 양(PACK_FP, INSP_PLAN). 시작일 전 입고는 첫날에 더함 */
    SELECT A.DIVISION_ID
         , A.ITEM_ID
         , A.NICK_NAME
         , A.FROM_SITE                                                      AS FROM_SITE
--         , '-'                                                               AS TO_SITE
         , '/'                                                               AS TO_SITE
--         , '-'                                                               AS DEPT
         , '/'                                                               AS DEPT
         , '/'                                                               AS END_CUSTOMER
         , '/'                                                               AS PROJECT_CODE
         , '/'                                                               AS INCOTERMS
         , '/'                                                               AS FCST_TYPE
--         , '-'                                                               AS TR_MODE
         , '/'                                                               AS TR_MODE
--         , '-'                                                               AS BOD_ID
         , '/'                                                               AS BOD_ID
         , M.MEASURE                                                        AS MEASURE
         , A.YYYYMMDD
         , CASE WHEN M.MEASURE = 'WH_BOH_PLAN' THEN A.PLAN_QTY ELSE A.REQ_QTY END + NVL(B.QTY, 0) AS QTY
         , 9                                                                AS SEQ
      FROM (SELECT D.DIVISION_ID
                 , D.ITEM_ID
                 , D.NICK_NAME
                 , D.FROM_SITE
                 , D.YYYYMMDD
                 , SUM(NVL(C.PLAN_EV, 0)) OVER (PARTITION BY D.DIVISION_ID, D.ITEM_ID, D.NICK_NAME, D.FROM_SITE ORDER BY D.YYYYMMDD)
                 - NVL(C.IN_QTY, 0)                                         AS PLAN_QTY
                 , SUM(NVL(C.REQ_EV, 0))  OVER (PARTITION BY D.DIVISION_ID, D.ITEM_ID, D.NICK_NAME, D.FROM_SITE ORDER BY D.YYYYMMDD)
                 - NVL(C.IN_QTY, 0)                                         AS REQ_QTY
              FROM (SELECT DISTINCT XA.DIVISION_ID
                         , XA.ITEM_ID
                         , XA.NICK_NAME
                         , XA.FROM_SITE
                         , A.BASIS_YYYYMMDD                                 AS YYYYMMDD
                      FROM SCM_SYS_CALENDAR_M A
                         , (SELECT DISTINCT DIVISION_ID
                                 , ITEM_ID
                                 , NICK_NAME
                                 , FROM_SITE
                              FROM GT_SSP0046_SHIP_ROW
                           ) XA
                     WHERE A.BASIS_YYYYMMDD >= V_FROM_YYYYMMDD
                       AND A.BASIS_YYYYMMDD <= V_TO_YYYYMMDD
                   ) D
                 , (SELECT X.DIVISION_ID
                         , X.FROM_SITE
                         , X.ITEM_ID
                         , X.EFF_YYYYMMDD
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN')           THEN X.QTY
                                    WHEN X.MEASURE = 'TOTAL_PLAN' AND X.AFTER_YN = 'Y' THEN -1 * X.QTY
                                    ELSE 0
                               END)                                         AS PLAN_EV
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN')           THEN X.QTY
                                    WHEN X.MEASURE = 'TOTAL_REQ'  AND X.AFTER_YN = 'Y' THEN -1 * X.QTY
                                    ELSE 0
                               END)                                         AS REQ_EV
                         , SUM(CASE WHEN X.MEASURE IN ('PACK_FP', 'INSP_PLAN') AND X.BEFORE_YN = 'N' THEN X.QTY
                                    ELSE 0
                               END)                                         AS IN_QTY
                      FROM (SELECT P.DIVISION_ID
                                 , P.FROM_SITE
                                 , P.ITEM_ID
                                 , P.MEASURE
                                 , GREATEST(P.YYYYMMDD, V_FROM_YYYYMMDD)                        AS EFF_YYYYMMDD
                                 , CASE WHEN P.YYYYMMDD > V_FROM_YYYYMMDD THEN 'Y' ELSE 'N' END AS AFTER_YN
                                 , CASE WHEN P.YYYYMMDD < V_FROM_YYYYMMDD THEN 'Y' ELSE 'N' END AS BEFORE_YN
                                 , NVL(P.QTY, 0)                                                AS QTY
                              FROM GT_SSP0046_PLAN P
                             WHERE P.MEASURE IN ('TOTAL_PLAN', 'TOTAL_REQ', 'PACK_FP', 'INSP_PLAN')
                           ) X
                     GROUP BY X.DIVISION_ID
                            , X.FROM_SITE
                            , X.ITEM_ID
                            , X.EFF_YYYYMMDD
                   ) C
             WHERE D.DIVISION_ID = C.DIVISION_ID(+)
               AND D.FROM_SITE   = C.FROM_SITE(+)
               AND D.ITEM_ID     = C.ITEM_ID(+)
               AND D.YYYYMMDD    = C.EFF_YYYYMMDD(+)
           ) A
         , GT_SSP0046_BOH B
         , (SELECT 'WH_BOH_PLAN' AS MEASURE FROM DUAL
             UNION ALL
            SELECT 'WH_BOH_REQ'  AS MEASURE FROM DUAL
           ) M
     WHERE A.DIVISION_ID = B.DIVISION_ID(+)
       AND A.ITEM_ID     = B.ITEM_ID(+)
       AND A.FROM_SITE   = B.FROM_SITE(+);`');   /* BOH 누적 1번 */
  A(q'`, SCM_MST_SITE SA
                              , SCM_MST_SITE_ITEM_DEPT_V XB
                          WHERE XA.TO_SITE     = SA.SCM_SITE_ID
                            AND XA.DIVISION_ID = SA.DIVISION_ID
                            AND XA.DIVISION_ID = XB.DIVISION_ID(+)
                            AND XA.TO_SITE     = XB.SCM_SITE_ID(+)
                            AND XA.ITEM_ID     = XB.ITEM_ID(+)
                            AND XA.MEASURE    IN ('SCP_SHIP_PLAN', 'SHIP_PLAN', 'SHIP_REQ')
--                            AND (TRIM(V_TEAM_ID) IS NULL OR SA.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
                            AND (TRIM(V_TEAM_ID) IS NULL OR XB.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))`', q'`, SCM_MST_SITE SA
                          WHERE XA.TO_SITE     = SA.SCM_SITE_ID
                            AND XA.DIVISION_ID = SA.DIVISION_ID
                            AND XA.MEASURE    IN ('SCP_SHIP_PLAN', 'SHIP_PLAN', 'SHIP_REQ')
--                            AND (TRIM(V_TEAM_ID) IS NULL OR SA.DEPT_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ','))))
                            /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046DEPT] 팀 조건이 있을 때만 부서 뷰를 읽음 */
                            AND (TRIM(V_TEAM_ID) IS NULL OR EXISTS (SELECT 1
                                                                      FROM SCM_MST_SITE_ITEM_DEPT_V XB
                                                                     WHERE XB.DIVISION_ID = XA.DIVISION_ID
                                                                       AND XB.SCM_SITE_ID = XA.TO_SITE
                                                                       AND XB.ITEM_ID     = XA.ITEM_ID
                                                                       AND XB.DEPT_ID    IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(V_TEAM_ID, ',')))))`');   /* 부서 뷰 팀 조건 */
  A(q'`FOR C1 IN (SELECT YYYYMMDD
                 FROM (SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK                      AS YYYYMMDD
                            , A.BASIS_START_DATE || '21'                                AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM
                               , A.ISO_WEEK
                               , A.BASIS_START_DATE
                        UNION ALL
                       SELECT 'M_' || A.BASIS_YYYYMM                                    AS YYYYMMDD
                            , MIN(A.BASIS_START_DATE) || '01'                           AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM
                               , A.MONTH_NAME
                        UNION ALL
                       SELECT 'D_' || A.BASIS_YYYYMMDD                                  AS YYYYMMDD
                            , A.BASIS_YYYYMMDD || '31'                                  AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMMDD
                      )
                ORDER BY SORT_ORDER_NO)
    LOOP
        IF SUBSTR(C1.YYYYMMDD, 1, 2) = 'M_'
        THEN
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.YYYYMM = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.YYYYMM = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        ELSIF SUBSTR(C1.YYYYMMDD, 1, 2) = 'W_'
        THEN
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.ISO_WEEK = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.ISO_WEEK = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        ELSE
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.YYYYMMDD = ''' || C1.YYYYMMDD || ''' THEN A.QTY ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.YYYYMMDD = ''' || C1.YYYYMMDD || ''' THEN A.QTY ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        END IF;
    END LOOP;`', q'`/* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046PVT] 주 단위로 먼저 더한 뒤 화면 칸으로 펼침                 */
    /*   QTY_0 ~ QTY_6 = 일(DD)을 7로 나눈 나머지별 수량. 같은 월, 같은 주 안에서 나머지가 겹치는 날은 없음     */
    /*   SCM_MST_SITE 조인은 뺌 : 기본키(DIVISION_ID, SCM_SITE_ID) 1행 외부 조인이고 SHIP_FROZEN 은 묶음 칸에만 씀 */
    FOR C1 IN (SELECT YYYYMMDD
                    , WEEK_KEY
                 FROM (SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK                      AS YYYYMMDD
                            , NULL                                                      AS WEEK_KEY
                            , A.BASIS_START_DATE || '21'                                AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM
                               , A.ISO_WEEK
                               , A.BASIS_START_DATE
                        UNION ALL
                       SELECT 'M_' || A.BASIS_YYYYMM                                    AS YYYYMMDD
                            , NULL                                                      AS WEEK_KEY
                            , MIN(A.BASIS_START_DATE) || '01'                           AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM
                               , A.MONTH_NAME
                        UNION ALL
                       SELECT 'D_' || A.BASIS_YYYYMMDD                                  AS YYYYMMDD
                            , MIN(SUBSTR(A.BASIS_YYYYMM, -4) || A.ISO_WEEK)             AS WEEK_KEY
                            , A.BASIS_YYYYMMDD || '31'                                  AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD BETWEEN V_FROM_YYYYMMDD AND V_TO_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMMDD
                      )
                ORDER BY SORT_ORDER_NO)
    LOOP
        IF SUBSTR(C1.YYYYMMDD, 1, 2) = 'M_'
        THEN
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.YYYYMM = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.YYYYMM = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        ELSIF SUBSTR(C1.YYYYMMDD, 1, 2) = 'W_'
        THEN
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.ISO_WEEK = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.ISO_WEEK = SUBSTR(''' || C1.YYYYMMDD || ''', -6) THEN A.QTY ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        ELSE
            V_QRY_SUM := V_QRY_SUM || ', CASE WHEN SUM(CASE WHEN A.ISO_WEEK = ''' || C1.WEEK_KEY || ''' THEN A.QTY_' || TO_CHAR(MOD(TO_NUMBER(SUBSTR(C1.YYYYMMDD, -2)), 7)) || ' ELSE 0 END) = 0 AND A.MEASURE NOT LIKE ''WH%'' THEN NULL ELSE SUM(CASE WHEN A.ISO_WEEK = ''' || C1.WEEK_KEY || ''' THEN A.QTY_' || TO_CHAR(MOD(TO_NUMBER(SUBSTR(C1.YYYYMMDD, -2)), 7)) || ' ELSE 0 END) END AS ' || C1.YYYYMMDD || CHR(10);
        END IF;
    END LOOP;`');   /* 피벗 칸 */
  A(q'`|| '  FROM GT_SSP0046_PIVOT A' || CHR(10)`', q'`|| '  FROM (SELECT DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE, INCOTERMS, FCST_TYPE, TR_MODE, MEASURE, YYYYMM, ISO_WEEK' || CHR(10)
           || '             , MAX(NICK_NAME) AS NICK_NAME, MAX(BOD_ID) AS BOD_ID, SUM(QTY) AS QTY' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 0 THEN QTY ELSE 0 END) AS QTY_0' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 1 THEN QTY ELSE 0 END) AS QTY_1' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 2 THEN QTY ELSE 0 END) AS QTY_2' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 3 THEN QTY ELSE 0 END) AS QTY_3' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 4 THEN QTY ELSE 0 END) AS QTY_4' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 5 THEN QTY ELSE 0 END) AS QTY_5' || CHR(10)
           || '             , SUM(CASE WHEN MOD(TO_NUMBER(SUBSTR(YYYYMMDD, -2)), 7) = 6 THEN QTY ELSE 0 END) AS QTY_6' || CHR(10)
           || '          FROM GT_SSP0046_PIVOT' || CHR(10)
           || '         GROUP BY DIVISION_ID, ITEM_ID, FROM_SITE, TO_SITE, DEPT, END_CUSTOMER, PROJECT_CODE, INCOTERMS, FCST_TYPE, TR_MODE, MEASURE, YYYYMM, ISO_WEEK) A' || CHR(10)`');   /* 피벗 안쪽 집계 */
  A(q'`|| '     , GT_SSP0046_MEASURE C' || CHR(10)
--           || '     , TB_FX_USER D' || CHR(10)
           || '     , SCM_ADM_USER_M D' || CHR(10)
           || '     , SCM_MST_SITE E' || CHR(10)
           || ' WHERE A.DIVISION_ID   = B.DIVISION_ID(+)' || CHR(10)
           || '   AND A.ITEM_ID       = B.ITEM_ID(+)' || CHR(10)`', q'`|| '     , GT_SSP0046_MEASURE C' || CHR(10)
--           || '     , TB_FX_USER D' || CHR(10)
           || '     , SCM_ADM_USER_M D' || CHR(10)
           || ' WHERE A.DIVISION_ID   = B.DIVISION_ID(+)' || CHR(10)
           || '   AND A.ITEM_ID       = B.ITEM_ID(+)' || CHR(10)`');   /* 피벗 SITE 표 */
  A(q'`|| '   AND A.MEASURE       = C.MEASURE' || CHR(10)
           || '   AND C.BIZ_TYPE      = ''' || V_BIZ_TYPE || '''' || CHR(10)
           || '   AND A.DIVISION_ID   = E.DIVISION_ID(+)' || CHR(10)
           || '   AND A.FROM_SITE     = E.SCM_SITE_ID(+)' || CHR(10)
           || '   AND E.VALID_YN(+)   = ''Y''' || CHR(10)
           || '   AND EXISTS (SELECT 1' || CHR(10)`', q'`|| '   AND A.MEASURE       = C.MEASURE' || CHR(10)
           || '   AND C.BIZ_TYPE      = ''' || V_BIZ_TYPE || '''' || CHR(10)
           || '   AND EXISTS (SELECT 1' || CHR(10)`');   /* 피벗 SITE 조인 */
  A(q'`|| '        , A.TR_MODE' || CHR(10)
           || '        , NVL(E.SHIP_FROZEN, 0)' || CHR(10)
           || '        , A.MEASURE' || CHR(10)
           || '        , B.CREATED_BY' || CHR(10)`', q'`|| '        , A.TR_MODE' || CHR(10)
           || '        , A.MEASURE' || CHR(10)
           || '        , B.CREATED_BY' || CHR(10)`');   /* 피벗 SITE 묶음 */
  A(q'`, (SELECT DIVISION_ID
                 , ITEM_ID
                 , MAX(NVL(NICK_NAME, ''))                                  AS NICK_NAME
              FROM SCM_MST_ITEM_SN
             WHERE NICK_NAME  IS NOT NULL
               AND DIVISION_ID = V_DIVISION_ID
               AND ACTIVE_FLAG = 'Y'
               AND ITEM_ID    IN (SELECT ITEM_ID FROM GT_SSP0046_PLAN           /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046ITEM] 화면에 나올 품목만 */
                                   UNION
                                  SELECT ITEM_ID FROM GT_SSP0046_SHIP_REQ)
             GROUP BY DIVISION_ID
                    , ITEM_ID
           ) XA`', q'`, (SELECT X.DIVISION_ID                                                /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046NICK] 품목마다 기본키로 읽음 */
                 , X.ITEM_ID
                 , (SELECT MAX(M.NICK_NAME)
                      FROM SCM_MST_ITEM_SN M
                     WHERE M.ITEM_ID     = X.ITEM_ID
                       AND M.DIVISION_ID = X.DIVISION_ID
                       AND M.ACTIVE_FLAG = 'Y'
                       AND ROWNUM       >= 1)                               AS NICK_NAME
              FROM (SELECT DIVISION_ID, ITEM_ID FROM GT_SSP0046_PLAN
                     UNION
                    SELECT DIVISION_ID, ITEM_ID FROM GT_SSP0046_SHIP_REQ) X
             WHERE X.DIVISION_ID = V_DIVISION_ID
           ) XA`');   /* ROW DATA 닉네임 */
  A(q'`, (SELECT DIVISION_ID
                        , ITEM_ID
                        , MAX(NICK_NAME)                                   AS NICK_NAME
                     FROM SCM_MST_ITEM_SN
                    WHERE NICK_NAME  IS NOT NULL
                      AND DIVISION_ID = V_DIVISION_ID
                      AND ACTIVE_FLAG = 'Y'
                      AND ITEM_ID    IN (SELECT ITEM_ID FROM GT_SSP0046_PIVOT)
                    GROUP BY DIVISION_ID
                           , ITEM_ID
                  ) C`', q'`, (SELECT X.DIVISION_ID                                         /* [E20261214-SSP0046NICK] */
                        , X.ITEM_ID
                        , (SELECT MAX(M.NICK_NAME)
                             FROM SCM_MST_ITEM_SN M
                            WHERE M.ITEM_ID     = X.ITEM_ID
                              AND M.DIVISION_ID = X.DIVISION_ID
                              AND M.ACTIVE_FLAG = 'Y'
                              AND ROWNUM       >= 1)                        AS NICK_NAME
                     FROM (SELECT DISTINCT DIVISION_ID, ITEM_ID FROM GT_SSP0046_PIVOT) X
                    WHERE X.DIVISION_ID = V_DIVISION_ID
                  ) C`');   /* 병합 닉네임 */
  A(q'`SELECT TO_CHAR(MAX(CUTOFF_DATE), 'YYYYMMDD')
      INTO V_CUTOFF_DATE
      FROM SSP_DNM_STOCK_C
     WHERE DIVISION_ID  = V_DIVISION_ID
       AND STOCK_TYPE  IN ('INVENTORY', 'WIP')
       AND CUTOFF_DATE  > TO_DATE(V_STOCK_YYYYMMDD, 'YYYYMMDD')                 /* 현재일 - 3 */
       AND CUTOFF_DATE <= TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD');                 /* 변수 : 현재일 */

    INSERT INTO GT_SSP0046_STOCK
                (
                  DIVISION_ID, SCM_SITE_ID, STORAGE_ID, ITEM_ID, SSP_QTY, YYYYMMDD
                )
    SELECT DIVISION_ID
         , SCM_SITE_ID
         , STORAGE_ID
         , ITEM_ID
         , SSP_QTY
         , TO_CHAR(CUTOFF_DATE, 'YYYYMMDD')                                 AS YYYYMMDD
      FROM SSP_DNM_STOCK_C
     WHERE DIVISION_ID  = V_DIVISION_ID
       /* [SSP0046] STOCK_TYPE 조건 없음 (AS-IS SSP0046) */
       AND CUTOFF_DATE  = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD');`', q'`/* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0046STK] 최근 일자부터 읽어 첫 1행에서 멈춤. 재고 임시 표는 81 재고 계산에만 쓰므로 81 만 담음 */
    IF V_DIVISION_ID = '81'
    THEN
    SELECT TO_CHAR(MAX(CUTOFF_DATE), 'YYYYMMDD')
      INTO V_CUTOFF_DATE
      FROM (SELECT CUTOFF_DATE
              FROM (SELECT CUTOFF_DATE
                      FROM SSP_DNM_STOCK_C
                     WHERE DIVISION_ID  = V_DIVISION_ID
                       AND STOCK_TYPE  IN ('INVENTORY', 'WIP')
                       AND CUTOFF_DATE  > TO_DATE(V_STOCK_YYYYMMDD, 'YYYYMMDD')         /* 현재일 - 3 */
                       AND CUTOFF_DATE <= TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD')          /* 변수 : 현재일 */
                     ORDER BY CUTOFF_DATE DESC)
             WHERE ROWNUM = 1);

    INSERT INTO GT_SSP0046_STOCK
                (
                  DIVISION_ID, SCM_SITE_ID, STORAGE_ID, ITEM_ID, SSP_QTY, YYYYMMDD
                )
    SELECT DIVISION_ID
         , SCM_SITE_ID
         , STORAGE_ID
         , ITEM_ID
         , SSP_QTY
         , TO_CHAR(CUTOFF_DATE, 'YYYYMMDD')                                 AS YYYYMMDD
      FROM SSP_DNM_STOCK_C
     WHERE DIVISION_ID  = V_DIVISION_ID
       /* [SSP0046] STOCK_TYPE 조건 없음 (AS-IS SSP0046) */
       AND CUTOFF_DATE  = TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD');
    END IF;   /* [E20261214-SSP0046STK] */`');   /* 재고 기준일 */
  END IF;

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PKG_SSP0046 20곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SSP0046_PERF_20261214_V2 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0046', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0046'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0046_PERF_20261214_V2 B WHERE B.OBJ_NAME = 'PKG_SSP0046');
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
