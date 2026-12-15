-- SOURCE-FRESH: SCM_MGR.PKG_SSP0023 PACKAGE BODY LAST_DDL=2026-11-30 19:51:02 LINES=7201 FETCHED=2026-12-15 DB=클라우드(05_SOURCE_DUMP 회신 1~5000줄)
-- 12-14 판(SSP0023_PERF_CLOUD_20261214)을 대신함. 12-14 판은 모델 조건 10곳이 클라우드 원문 줄 끝 주석(/* 조회조건 ALL 은 조건 없음 */)과 달라 멈춤. 이 판은 10곳을 클라우드 원문 주석을 넣어 다시 만듦. 나머지 24곳은 같음
-- 적용 뒤 PACKAGE BODY 는 7307줄(7201 + 106)이 됨
-- PKG_SSP0023 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 34곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- 전극 출하계획 본 조회 P_SSP0023_GET_SHIPMENT_PLAN, 상세 P_SSP0023_GET_SHIPMENT_PLAN_DETAIL. 인덱스, 힌트 추가 없음
-- 모델 조건 : 품목마다 다시 부르던 FN_GET_ITEM_LIKE_CONDITION 을 조회 시작 때 1번만 실행
-- 사이트 품목 뷰 SSP_MST_SITE_ITEM_EE_V : 한 문장에서 9번 읽던 것을 1번만 읽음
-- 출하확정 SSP_ANL_SHIP_CONFIRM : 인덱스 1번 읽기로 조회 품목의 행만 찾아 읽음. 재고 날짜 틀, 결과 적재는 품목 중복을 먼저 없앰
-- 상세 : 출하계획 SSP_ANL_SHIP_PLAN_EE 를 요청 행마다 다시 읽지 않고 1번만 읽음. 변경요청 표는 조회 기간 확정 건만 읽음
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 ZB_SSP0023_PERF_20261214 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0023_PERF_20261214';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0023_PERF_20261214 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0023' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0023 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'`V_QRY_SUM               CLOB;
        V_EXEC                  CLOB;
    BEGIN

        V_FROM_YYYYMMDD := REPLACE(P_FROM_YYYYMMDD, '-', '');
        /* V_FROM_YYYYMMDD := P_FROM_YYYYMMDD; */`', q'`V_QRY_SUM               CLOB;
        V_EXEC                  CLOB;
        V_MODEL_ITEM            T_STR_TAB := T_STR_TAB();
    BEGIN

        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023MODEL] 모델 조건에 맞는 품목 목록은 품목마다 다시 구하지 않고 1번만 구함 */
        IF TRIM(P_MODEL_ID) IS NOT NULL AND UPPER(TRIM(P_MODEL_ID)) <> 'ALL' THEN
            SELECT COLUMN_VALUE
              BULK COLLECT INTO V_MODEL_ITEM
              FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''));
        END IF;

        V_FROM_YYYYMMDD := REPLACE(P_FROM_YYYYMMDD, '-', '');
        /* V_FROM_YYYYMMDD := P_FROM_YYYYMMDD; */`');   /* 모델 본 조회 선언, 모델 본 조회 목록 */
  A(q'`OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
		    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))));
            /*OR A.MODEL_ID IN (SELECT COLUMN_VALUE`', q'`OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
		    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)));
            /*OR A.MODEL_ID IN (SELECT COLUMN_VALUE`');   /* 모델 본 조회 조건 */
  A(q'`, LAST_UPDATE_DATE
            )
            SELECT XA.DIVISION_ID
                 , XA.PLANT_ID
                 , XA.COMPANY_ID
                 , XA.SCM_SITE_ID`', q'`, LAST_UPDATE_DATE
            )
            /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023SITEM] 사이트 품목 뷰를 갈래마다 읽지 않고 문장에서 1번만 읽음 */
            WITH SITEM AS
                 (SELECT SV.DIVISION_ID
                       , SV.COMPANY_ID
                       , SV.SCM_SITE_ID
                       , SV.ITEM_ID
                       , SV.ITEM_ID_NICK_NAME
                       , SV.ELECTRODE_TYPE
                       , SV.ELECTRODE_POST_OPER_LT
                       , SV.CONVERT_TO_PCM
                       , SV.CONVERT_TO_CELL
                    FROM SSP_MST_SITE_ITEM_EE_V SV
                   WHERE SV.DIVISION_ID = P_DIVISION_ID
                     AND SV.ITEM_ID IN (SELECT SP.ITEM_ID
                                          FROM GT_0023_PLAN_ITEM SP))
            SELECT XA.DIVISION_ID
                 , XA.PLANT_ID
                 , XA.COMPANY_ID
                 , XA.SCM_SITE_ID`');   /* 본 조회 WITH */
  A(q'`, B.LAST_UPDATE_DATE AS LAST_UPDATE_DATE
                      FROM GT_0023_PLAN_ITEM A
                         , SSP_ANL_SHIP_REQ_EE B
                         , SSP_MST_SITE_ITEM_EE_V C
                     WHERE B.FROM_DIVISION_ID = A.DIVISION_ID
                       AND B.FROM_SITE = A.SCM_SITE_ID
                       AND B.ITEM_ID = A.ITEM_ID`', q'`, B.LAST_UPDATE_DATE AS LAST_UPDATE_DATE
                      FROM GT_0023_PLAN_ITEM A
                         , SSP_ANL_SHIP_REQ_EE B
                         , SITEM C
                     WHERE B.FROM_DIVISION_ID = A.DIVISION_ID
                       AND B.FROM_SITE = A.SCM_SITE_ID
                       AND B.ITEM_ID = A.ITEM_ID`');   /* 본 조회 뷰 */
  A(q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                       AND (TRIM(P_ITEM_ID) IS NULL
                        OR  UPPER(P_ITEM_ID) = 'ALL'  /* 조회조건 ALL 은 조건 없음 */

                        OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                           FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                       AND (TRIM(P_MODEL_ID) IS NULL
					    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'     
					    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))     
                       /*AND (TRIM(P_MODEL_ID) IS NULL
                        OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                            FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                       AND (TRIM(P_NICK_NAME) IS NULL
                        OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                        OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                     FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                    UNION ALL
                    /* C_SCP_PROD_PLAN,P_SCP_SHIP_PLAN_ETD,P_SHIP_PLAN_SIMU_ETD',C_FP_NPC_ASSY_PLAN,C_FP_COATER_PLAN Measure 추가 */`', q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                       AND (TRIM(P_ITEM_ID) IS NULL
                        OR  UPPER(P_ITEM_ID) = 'ALL'  /* 조회조건 ALL 은 조건 없음 */
--                        OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                        OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                           FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                       AND (TRIM(P_MODEL_ID) IS NULL
					    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'     
					    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                       /*AND (TRIM(P_MODEL_ID) IS NULL
                        OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                            FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                       AND (TRIM(P_NICK_NAME) IS NULL
                        OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                        OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                        OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                     FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                    UNION ALL
                    /* C_SCP_PROD_PLAN,P_SCP_SHIP_PLAN_ETD,P_SHIP_PLAN_SIMU_ETD',C_FP_NPC_ASSY_PLAN,C_FP_COATER_PLAN Measure 추가 */`');   /* 모델 본 조회 조건 */
  A(q'`END AS SEQ
                         , NVL(B.QTY, 0) AS QTY
                         , NVL(B.QTY_TO_PCM, 0) AS QTY_TO_PCM
                         , NVL(B.QTY_TO_CELL, 0) AS QTY_TO_CELL
                         , '-' AS LAST_UPDATED_BY
                         , B.LAST_UPDATE_DATE AS LAST_UPDATE_DATE
                      FROM GT_0023_PLAN_ITEM A
                         , SSP_ANL_SHIP_PLAN_EE B
                         , SSP_MST_SITE_ITEM_EE_V C
                     WHERE B.DIVISION_ID = A.DIVISION_ID
                       AND B.ITEM_ID = A.ITEM_ID
                       AND B.SCM_SITE_ID = A.SCM_SITE_ID
                       AND B.COMPANY_ID = A.COMPANY_ID
                       AND C.DIVISION_ID = B.DIVISION_ID
                       AND C.ITEM_ID = B.ITEM_ID
                       AND C.SCM_SITE_ID = B.SCM_SITE_ID
                       AND B.MEASURE_TYPE = 'P'`', q'`END AS SEQ
                         , NVL(B.QTY, 0) AS QTY
                         , NVL(B.QTY_TO_PCM, 0) AS QTY_TO_PCM
                         , NVL(B.QTY_TO_CELL, 0) AS QTY_TO_CELL
                         , '-' AS LAST_UPDATED_BY
                         , B.LAST_UPDATE_DATE AS LAST_UPDATE_DATE
                      FROM GT_0023_PLAN_ITEM A
                         , SSP_ANL_SHIP_PLAN_EE B
                         , SITEM C
                     WHERE B.DIVISION_ID = A.DIVISION_ID
                       AND B.ITEM_ID = A.ITEM_ID
                       AND B.SCM_SITE_ID = A.SCM_SITE_ID
                       AND B.COMPANY_ID = A.COMPANY_ID
                       AND C.DIVISION_ID = B.DIVISION_ID
                       AND C.ITEM_ID = B.ITEM_ID
                       AND C.SCM_SITE_ID = B.SCM_SITE_ID
                       AND B.MEASURE_TYPE = 'P'`');   /* 본 조회 뷰 */
  A(q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                       AND (TRIM(P_ITEM_ID) IS NULL
                        OR  UPPER(P_ITEM_ID) = 'ALL'  /* 조회조건 ALL 은 조건 없음 */

                        OR UPPER(B.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                           FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                       AND (TRIM(P_MODEL_ID) IS NULL
					    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'     
					    OR B.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR B.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR B.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))     
                       /*AND (TRIM(P_MODEL_ID) IS NULL
                        OR B.MODEL_ID IN (SELECT COLUMN_VALUE
                                            FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                       AND (TRIM(P_NICK_NAME) IS NULL
                        OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                        OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                     FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                    UNION ALL
                    /* C_FP_COATER_POST_PLAN Measure 추가 */`', q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                       AND (TRIM(P_ITEM_ID) IS NULL
                        OR  UPPER(P_ITEM_ID) = 'ALL'  /* 조회조건 ALL 은 조건 없음 */
--                        OR B.ITEM_ID IN (SELECT COLUMN_VALUE
                        OR UPPER(B.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                           FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                       AND (TRIM(P_MODEL_ID) IS NULL
					    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'     
					    OR B.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR B.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR B.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                       /*AND (TRIM(P_MODEL_ID) IS NULL
                        OR B.MODEL_ID IN (SELECT COLUMN_VALUE
                                            FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                       AND (TRIM(P_NICK_NAME) IS NULL
                        OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                        OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                        OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                     FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                    UNION ALL
                    /* C_FP_COATER_POST_PLAN Measure 추가 */`');   /* 모델 본 조회 조건 */
  A(q'`, 8 AS SEQ
                         , NVL(B.QTY, 0) AS QTY
                         , NVL(B.QTY_TO_PCM, 0) AS QTY_TO_PCM
                         , NVL(B.QTY_TO_CELL, 0) AS QTY_TO_CELL
                         , '-' AS LAST_UPDATED_BY
                         , B.LAST_UPDATE_DATE AS LAST_UPDATE_DATE
                      FROM GT_0023_PLAN_ITEM A
                         , SSP_ANL_SHIP_PLAN_EE B
                         , SSP_MST_SITE_ITEM_EE_V C
                     WHERE B.DIVISION_ID = A.DIVISION_ID
                       AND B.ITEM_ID = A.ITEM_ID
                       AND B.SCM_SITE_ID = A.SCM_SITE_ID
                       AND B.COMPANY_ID = A.COMPANY_ID
                       AND C.DIVISION_ID = B.DIVISION_ID
                       AND C.ITEM_ID = B.ITEM_ID
                       AND C.SCM_SITE_ID = B.SCM_SITE_ID
                       AND B.MEASURE_TYPE = 'P'`', q'`, 8 AS SEQ
                         , NVL(B.QTY, 0) AS QTY
                         , NVL(B.QTY_TO_PCM, 0) AS QTY_TO_PCM
                         , NVL(B.QTY_TO_CELL, 0) AS QTY_TO_CELL
                         , '-' AS LAST_UPDATED_BY
                         , B.LAST_UPDATE_DATE AS LAST_UPDATE_DATE
                      FROM GT_0023_PLAN_ITEM A
                         , SSP_ANL_SHIP_PLAN_EE B
                         , SITEM C
                     WHERE B.DIVISION_ID = A.DIVISION_ID
                       AND B.ITEM_ID = A.ITEM_ID
                       AND B.SCM_SITE_ID = A.SCM_SITE_ID
                       AND B.COMPANY_ID = A.COMPANY_ID
                       AND C.DIVISION_ID = B.DIVISION_ID
                       AND C.ITEM_ID = B.ITEM_ID
                       AND C.SCM_SITE_ID = B.SCM_SITE_ID
                       AND B.MEASURE_TYPE = 'P'`');   /* 본 조회 뷰 */
  A(q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                       AND (TRIM(P_ITEM_ID) IS NULL
                        OR  UPPER(P_ITEM_ID) = 'ALL'  /* 조회조건 ALL 은 조건 없음 */

                        OR UPPER(B.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                           FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                       AND (TRIM(P_MODEL_ID) IS NULL
					    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'     
					    OR B.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR B.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR B.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))     
                       /*AND (TRIM(P_MODEL_ID) IS NULL
                        OR B.MODEL_ID IN (SELECT COLUMN_VALUE
                                            FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                       AND (TRIM(P_NICK_NAME) IS NULL
                        OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                        OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                     FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                    UNION ALL
                    /* P_INTRANSIT_ETA Measure 추가 */`', q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                       AND (TRIM(P_ITEM_ID) IS NULL
                        OR  UPPER(P_ITEM_ID) = 'ALL'  /* 조회조건 ALL 은 조건 없음 */
--                        OR B.ITEM_ID IN (SELECT COLUMN_VALUE
                        OR UPPER(B.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                           FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                       AND (TRIM(P_MODEL_ID) IS NULL
					    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'     
					    OR B.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR B.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR B.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                       /*AND (TRIM(P_MODEL_ID) IS NULL
                        OR B.MODEL_ID IN (SELECT COLUMN_VALUE
                                            FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                       AND (TRIM(P_NICK_NAME) IS NULL
                        OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                        OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                        OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                     FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                    UNION ALL
                    /* P_INTRANSIT_ETA Measure 추가 */`');   /* 모델 본 조회 조건 */
  A(q'`AND SA.OPERATION_GROUP = 'E') B
                                 , SSP_MST_SITE_ITEM_EE_V C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`', q'`AND SA.OPERATION_GROUP = 'E') B
                                 , SITEM C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`');   /* 본 조회 뷰 */
  A(q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))       
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                            UNION ALL
                            /* 출하 확정( @v_cutoff_plan_start_yyyymmdd ~ 전체 ) */`', q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                            UNION ALL
                            /* 출하 확정( @v_cutoff_plan_start_yyyymmdd ~ 전체 ) */`');   /* 모델 본 조회 조건 */
  A(q'`AND XB.CHANGE_TYPE = 'C'
                                       AND XB.ETA_DATE >= P_PLAN_START_YYYYMMDD
                                       AND XB.ETA_DATE <= V_PLAN_END_YYYYMMDD) B
                                 , SSP_MST_SITE_ITEM_EE_V C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`', q'`AND XB.CHANGE_TYPE = 'C'
                                       AND XB.ETA_DATE >= P_PLAN_START_YYYYMMDD
                                       AND XB.ETA_DATE <= V_PLAN_END_YYYYMMDD
                                       /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023CONFIRM] 품목마다 인덱스를 다시 읽지 않고 1번 읽어 조회 품목의 행 위치를 먼저 구함 */
                                       AND XB.ROWID IN (SELECT SK.RID
                                                          FROM (SELECT SC.ROWID  AS RID
                                                                     , SC.TO_SITE
                                                                     , SC.ITEM_ID
                                                                  FROM SSP_ANL_SHIP_CONFIRM SC
                                                                 WHERE SC.DIVISION_ID IN (SELECT SD.SEGMENT1
                                                                                            FROM SCM_ADM_LOOKUP_MASTER_DETAIL SD
                                                                                           WHERE SD.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'
                                                                                             AND SD.SEGMENT3 = P_DIVISION_ID)
                                                                   AND ROWNUM >= 1) SK
                                                         WHERE SK.ITEM_ID IN (SELECT SP.ITEM_ID
                                                                                FROM GT_0023_PLAN_ITEM SP)
                                                           AND SK.TO_SITE IN (SELECT SD.ATTRIBUTE1
                                                                                FROM SCM_ADM_LOOKUP_MASTER_DETAIL SD
                                                                               WHERE SD.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'
                                                                                 AND SD.SEGMENT3 = P_DIVISION_ID))) B
                                 , SITEM C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`');   /* 출하확정 ROWID, 본 조회 뷰 */
  A(q'`AND A.COMPANY_ID = P_COMPANY_ID
                               AND (TRIM(P_FROM_SITE) IS NULL
                                OR  UPPER(P_FROM_SITE) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
                                OR A.SCM_SITE_ID IN (SELECT COLUMN_VALUE
                                                       FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))       
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                            UNION ALL
                            /* 출하요청 ( 확정구간 이후 ~ ) */
                            SELECT A.DIVISION_ID AS DIVISION_ID
                                 , A.PLANT_ID AS PLANT_ID
                                 , A.COMPANY_ID AS COMPANY_ID
                                 , A.SCM_SITE_ID AS SCM_SITE_ID`', q'`AND A.COMPANY_ID = P_COMPANY_ID
                               AND (TRIM(P_FROM_SITE) IS NULL
                                OR  UPPER(P_FROM_SITE) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
                                OR A.SCM_SITE_ID IN (SELECT COLUMN_VALUE
                                                       FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                            UNION ALL
                            /* 출하요청 ( 확정구간 이후 ~ ) */
                            SELECT A.DIVISION_ID AS DIVISION_ID
                                 , A.PLANT_ID AS PLANT_ID
                                 , A.COMPANY_ID AS COMPANY_ID
                                 , A.SCM_SITE_ID AS SCM_SITE_ID`');   /* 모델 본 조회 조건 */
  A(q'`AND XB.CONFIRM_FLAG <> 'Y') B
                                 , SSP_MST_SITE_ITEM_EE_V C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`', q'`AND XB.CONFIRM_FLAG <> 'Y') B
                                 , SITEM C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`');   /* 본 조회 뷰 */
  A(q'`OR A.SCM_SITE_ID IN (SELECT COLUMN_VALUE
                                                       FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))       
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))) IA
                     GROUP BY IA.COMPANY_ID
                            , IA.DIVISION_ID
                            , IA.PLANT_ID`', q'`OR A.SCM_SITE_ID IN (SELECT COLUMN_VALUE
                                                       FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))) IA
                     GROUP BY IA.COMPANY_ID
                            , IA.DIVISION_ID
                            , IA.PLANT_ID`');   /* 모델 본 조회 조건 */
  A(q'`, SSP_DNM_SHIP_RESULT_OWMS_V B
                                 , SSP_MST_SITE_ITEM_EE_V C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`', q'`, SSP_DNM_SHIP_RESULT_OWMS_V B
                                 , SITEM C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`');   /* 본 조회 뷰 */
  A(q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))       
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                            UNION ALL
                            /* 출하 확정( @v_plan_start_yyyymmdd ~ 전체 ) */`', q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                            UNION ALL
                            /* 출하 확정( @v_plan_start_yyyymmdd ~ 전체 ) */`');   /* 모델 본 조회 조건 */
  A(q'`, SSP_ANL_SHIP_CONFIRM B
                                 , SSP_MST_SITE_ITEM_EE_V C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`', q'`, SSP_ANL_SHIP_CONFIRM B
                                 , SITEM C
                             WHERE B.DIVISION_ID = A.DIVISION_ID`');   /* 본 조회 뷰 */
  A(q'`AND B.YYYYMMDD <= V_PLAN_END_YYYYMMDD
                               AND (TRIM(P_FROM_SITE) IS NULL
                                OR  UPPER(P_FROM_SITE) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
                                OR A.SCM_SITE_ID IN (SELECT COLUMN_VALUE
                                                       FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))       
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                            UNION ALL
                            /* 출하요청 ( 확정구간 이후 ~ ) */
                            SELECT A.DIVISION_ID AS DIVISION_ID
                                 , A.PLANT_ID AS PLANT_ID
                                 , A.COMPANY_ID AS COMPANY_ID
                                 , A.SCM_SITE_ID AS SCM_SITE_ID`', q'`AND B.YYYYMMDD <= V_PLAN_END_YYYYMMDD
                               AND (TRIM(P_FROM_SITE) IS NULL
                                OR  UPPER(P_FROM_SITE) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
                                OR A.SCM_SITE_ID IN (SELECT COLUMN_VALUE
                                                       FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))
                            UNION ALL
                            /* 출하요청 ( 확정구간 이후 ~ ) */
                            SELECT A.DIVISION_ID AS DIVISION_ID
                                 , A.PLANT_ID AS PLANT_ID
                                 , A.COMPANY_ID AS COMPANY_ID
                                 , A.SCM_SITE_ID AS SCM_SITE_ID`');   /* 모델 본 조회 조건 */
  A(q'`, B.ETA_DATE AS ETA_DATE
                              FROM GT_0023_PLAN_ITEM A
                                 , SSP_ANL_SHIP_REQ_EE B
                                 , SSP_MST_SITE_ITEM_EE_V C
                             WHERE B.FROM_DIVISION_ID = A.DIVISION_ID
                               AND B.FROM_SITE = A.SCM_SITE_ID
                               AND B.ITEM_ID = A.ITEM_ID`', q'`, B.ETA_DATE AS ETA_DATE
                              FROM GT_0023_PLAN_ITEM A
                                 , SSP_ANL_SHIP_REQ_EE B
                                 , SITEM C
                             WHERE B.FROM_DIVISION_ID = A.DIVISION_ID
                               AND B.FROM_SITE = A.SCM_SITE_ID
                               AND B.ITEM_ID = A.ITEM_ID`');   /* 본 조회 뷰 */
  A(q'`OR B.FROM_SITE IN (SELECT COLUMN_VALUE
                                                     FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))       
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))) IA
                     GROUP BY IA.COMPANY_ID
                            , IA.DIVISION_ID
                            , IA.PLANT_ID`', q'`OR B.FROM_SITE IN (SELECT COLUMN_VALUE
                                                     FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                               AND (TRIM(P_ITEM_ID) IS NULL
                                OR  UPPER(P_ITEM_ID) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                   FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                               AND (TRIM(P_MODEL_ID) IS NULL
							    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'       
							    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))       
							    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                               /*AND (TRIM(P_MODEL_ID) IS NULL
                                OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                                    FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                               AND (TRIM(P_NICK_NAME) IS NULL
                                OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                                OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                                OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                             FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))) IA
                     GROUP BY IA.COMPANY_ID
                            , IA.DIVISION_ID
                            , IA.PLANT_ID`');   /* 모델 본 조회 조건 */
  A(q'`, XA.PLANT_ID
                         , XA.SCM_SITE_ID
                         , XA.ELECTRODE_POST_OPER_LT
                         , XA.ELECTRODE_TYPE
                         , XA.MODEL_ID
                         , XA.ITEM_ID
                         , XB.YYYYMMDD
                      FROM GT_0023_ROWDATA XA
                         , (SELECT BASIS_YYYYMMDD AS YYYYMMDD
                              FROM SCM_SYS_CALENDAR_M
                             WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                               AND BASIS_YYYYMMDD <= REPLACE(P_TO_YYYYMMDD, '-', '')) XB
                               /* AND BASIS_YYYYMMDD <= P_TO_YYYYMMDD) XB */
                     WHERE XA.COMPANY_ID = P_COMPANY_ID
                       AND XB.YYYYMMDD >= P_PLAN_START_YYYYMMDD
                       AND XB.YYYYMMDD < REPLACE(P_TO_YYYYMMDD, '-', '')) A`', q'`, XA.PLANT_ID
                         , XA.SCM_SITE_ID
                         , XA.ELECTRODE_POST_OPER_LT
                         , XA.ELECTRODE_TYPE
                         , XA.MODEL_ID
                         , XA.ITEM_ID
                         , XB.YYYYMMDD
                      /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023INV] 날짜를 곱하기 전에 품목 키 중복을 먼저 없앰 */
                      FROM (SELECT DISTINCT SR.COMPANY_ID
                                 , SR.DIVISION_ID
                                 , SR.PLANT_ID
                                 , SR.SCM_SITE_ID
                                 , SR.ELECTRODE_POST_OPER_LT
                                 , SR.ELECTRODE_TYPE
                                 , SR.MODEL_ID
                                 , SR.ITEM_ID
                              FROM GT_0023_ROWDATA SR
                             WHERE SR.COMPANY_ID = P_COMPANY_ID
                               AND ROWNUM >= 1) XA
                         , (SELECT BASIS_YYYYMMDD AS YYYYMMDD
                              FROM SCM_SYS_CALENDAR_M
                             WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                               AND BASIS_YYYYMMDD <= REPLACE(P_TO_YYYYMMDD, '-', '')) XB
                               /* AND BASIS_YYYYMMDD <= P_TO_YYYYMMDD) XB */
                     WHERE XA.COMPANY_ID = P_COMPANY_ID
                       AND XB.YYYYMMDD >= P_PLAN_START_YYYYMMDD
                       AND XB.YYYYMMDD < REPLACE(P_TO_YYYYMMDD, '-', '')) A`');   /* 재고 날짜 틀 */
  A(q'`, XA.PLANT_ID
                         , XA.SCM_SITE_ID
                         , XA.ELECTRODE_POST_OPER_LT
                         , XA.ELECTRODE_TYPE
                         , XA.MODEL_ID
                         , XA.ITEM_ID
                         , XB.YYYYMMDD
                      FROM GT_0023_ROWDATA XA
                         , (SELECT BASIS_YYYYMMDD AS YYYYMMDD
                              FROM SCM_SYS_CALENDAR_M
                             WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                               AND BASIS_YYYYMMDD <= REPLACE(P_TO_YYYYMMDD, '-', '')) XB
                               /* AND BASIS_YYYYMMDD <= P_TO_YYYYMMDD) XB */
                     WHERE XA.COMPANY_ID = P_COMPANY_ID
                       AND XB.YYYYMMDD >= P_PLAN_START_YYYYMMDD
                       AND XB.YYYYMMDD <= REPLACE(P_TO_YYYYMMDD, '-', '')) A`', q'`, XA.PLANT_ID
                         , XA.SCM_SITE_ID
                         , XA.ELECTRODE_POST_OPER_LT
                         , XA.ELECTRODE_TYPE
                         , XA.MODEL_ID
                         , XA.ITEM_ID
                         , XB.YYYYMMDD
                      /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023INV] 날짜를 곱하기 전에 품목 키 중복을 먼저 없앰 */
                      FROM (SELECT DISTINCT SR.COMPANY_ID
                                 , SR.DIVISION_ID
                                 , SR.PLANT_ID
                                 , SR.SCM_SITE_ID
                                 , SR.ELECTRODE_POST_OPER_LT
                                 , SR.ELECTRODE_TYPE
                                 , SR.MODEL_ID
                                 , SR.ITEM_ID
                              FROM GT_0023_ROWDATA SR
                             WHERE SR.COMPANY_ID = P_COMPANY_ID
                               AND ROWNUM >= 1) XA
                         , (SELECT BASIS_YYYYMMDD AS YYYYMMDD
                              FROM SCM_SYS_CALENDAR_M
                             WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                               AND BASIS_YYYYMMDD <= REPLACE(P_TO_YYYYMMDD, '-', '')) XB
                               /* AND BASIS_YYYYMMDD <= P_TO_YYYYMMDD) XB */
                     WHERE XA.COMPANY_ID = P_COMPANY_ID
                       AND XB.YYYYMMDD >= P_PLAN_START_YYYYMMDD
                       AND XB.YYYYMMDD <= REPLACE(P_TO_YYYYMMDD, '-', '')) A`');   /* 재고 날짜 틀 */
  A(q'`OR  UPPER(P_ITEM_ID) = 'ALL'  /* 조회조건 ALL 은 조건 없음 */

                        OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                           FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                       AND (TRIM(P_MODEL_ID) IS NULL
					    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'     
					    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))     
                       /*AND (TRIM(P_MODEL_ID) IS NULL
                        OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                            FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                       AND (TRIM(P_NICK_NAME) IS NULL
                        OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */

                        OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                     FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))) XA`', q'`OR  UPPER(P_ITEM_ID) = 'ALL'  /* 조회조건 ALL 은 조건 없음 */
--                        OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                        OR UPPER(A.ITEM_ID) IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                           FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                       AND (TRIM(P_MODEL_ID) IS NULL
					    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'     
					    OR A.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR A.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))     
					    OR A.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                       /*AND (TRIM(P_MODEL_ID) IS NULL
                        OR A.MODEL_ID IN (SELECT COLUMN_VALUE
                                            FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                       AND (TRIM(P_NICK_NAME) IS NULL
                        OR  UPPER(P_NICK_NAME) = 'ALL' /* 조회조건 ALL 은 조건 없음 */
--                        OR C.ITEM_ID_NICK_NAME IN (SELECT COLUMN_VALUE
                        OR C.ITEM_ID_NICK_NAME IN (SELECT UPPER(TRIM(COLUMN_VALUE))
                                                     FROM TABLE(STRING_SPLIT(P_NICK_NAME, ','))))) XA`');   /* 모델 본 조회 조건 */
  A(q'`FROM (SELECT DISTINCT A.DIVISION_ID
                             , A.PLANT_ID
                             , A.SCM_SITE_ID
                             , A.ELECTRODE_POST_OPER_LT
                             , A.ELECTRODE_TYPE
                             , A.MODEL_ID
                             , A.ITEM_ID
                             , SA.COLUMN_NAME AS MEASURE
                             , SA.SORT_ORDER_NO AS SEQ
                             , A.YYYYMMDD
                          FROM GT_0023_ROWDATA A
                             , SCM_MST_SHEET_MEASURE SA
                         WHERE SA.PROGRAM_ID(+) = P_PROGRAM_ID
                           AND SA.SHEET_NAME(+) = P_SHEET_NAME) IA
                     , GT_0023_ROWDATA B
                     , GT_0023_BOH_CUTOFF C
                 WHERE B.DIVISION_ID(+) = IA.DIVISION_ID
                   AND B.PLANT_ID(+) = IA.PLANT_ID
                   AND B.SCM_SITE_ID(+) = IA.SCM_SITE_ID
                   AND B.ELECTRODE_TYPE(+) = IA.ELECTRODE_TYPE
                   AND B.MODEL_ID(+) = IA.MODEL_ID`', q'`FROM (SELECT DISTINCT A.DIVISION_ID
                             , A.PLANT_ID
                             , A.SCM_SITE_ID
                             , A.ELECTRODE_POST_OPER_LT
                             , A.ELECTRODE_TYPE
                             , A.MODEL_ID
                             , A.ITEM_ID
                             , SA.COLUMN_NAME AS MEASURE
                             , SA.SORT_ORDER_NO AS SEQ
                             , A.YYYYMMDD
                          /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023RES] 측정값을 곱하기 전에 품목, 날짜 중복을 먼저 없앰 */
                          FROM (SELECT DISTINCT SR.DIVISION_ID
                                     , SR.PLANT_ID
                                     , SR.SCM_SITE_ID
                                     , SR.ELECTRODE_POST_OPER_LT
                                     , SR.ELECTRODE_TYPE
                                     , SR.MODEL_ID
                                     , SR.ITEM_ID
                                     , SR.YYYYMMDD
                                  FROM GT_0023_ROWDATA SR
                                 WHERE ROWNUM >= 1) A
                             , SCM_MST_SHEET_MEASURE SA
                         WHERE SA.PROGRAM_ID(+) = P_PROGRAM_ID
                           AND SA.SHEET_NAME(+) = P_SHEET_NAME) IA
                     , GT_0023_ROWDATA B
                     , GT_0023_BOH_CUTOFF C
                 WHERE B.DIVISION_ID(+) = IA.DIVISION_ID
                   AND B.PLANT_ID(+) = IA.PLANT_ID
                   AND B.SCM_SITE_ID(+) = IA.SCM_SITE_ID
                   AND B.ELECTRODE_TYPE(+) = IA.ELECTRODE_TYPE
                   AND B.MODEL_ID(+) = IA.MODEL_ID`');   /* 결과 품목 틀 */
  A(q'`*/
        V_APP_TYPE              VARCHAR2(8) := 'SSP';
    BEGIN

        IF P_REAL_FLAG = 'Y' THEN

            OPEN O_RC1 FOR
                SELECT A.DIVISION_ID
                     , A.ERP_SO_NO`', q'`*/
        V_APP_TYPE              VARCHAR2(8) := 'SSP';
        V_MODEL_ITEM            T_STR_TAB := T_STR_TAB();
    BEGIN

        /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023MODEL] 모델 조건에 맞는 품목 목록은 품목마다 다시 구하지 않고 1번만 구함 */
        IF TRIM(P_MODEL_ID) IS NOT NULL AND UPPER(TRIM(P_MODEL_ID)) <> 'ALL' THEN
            SELECT COLUMN_VALUE
              BULK COLLECT INTO V_MODEL_ITEM
              FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''));
        END IF;

        IF P_REAL_FLAG = 'Y' THEN

            OPEN O_RC1 FOR
                /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023DTL] 출하계획 표를 요청 행마다 다시 읽지 않고 1번만 읽음. 사이트 품목 뷰도 1번만 읽음 */
                WITH SPLAN AS
                     (SELECT SA.DIVISION_ID
                           , SA.SCM_SITE_ID
                           , SA.ITEM_ID
                           , SA.YYYYMMDD
                           , SA.QTY
                        FROM SSP_ANL_SHIP_PLAN_EE SA
                       WHERE SA.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                         AND SA.DIVISION_ID = P_DIVISION_ID
                         AND SA.MEASURE = 'P_SHIP_PLAN_SIMU_ETD')
                   , SITEM AS
                     (SELECT SV.*
                        FROM SSP_MST_SITE_ITEM_EE_V SV
                       WHERE SV.DIVISION_ID = P_DIVISION_ID)
                SELECT A.DIVISION_ID
                     , A.ERP_SO_NO`');   /* 모델 상세 선언, 모델 상세 목록, 상세 WITH */
  A(q'`FROM SSP_ANL_SHIP_CONFIRM XA
                             , SSP_MST_SITE_ITEM_EE_V XB
                             , SSP_ANL_SHIP_PLAN_EE XC
                         WHERE XB.DIVISION_ID = XA.DIVISION_ID`', q'`FROM SSP_ANL_SHIP_CONFIRM XA
                             , SITEM XB
                             , SPLAN XC
                         WHERE XB.DIVISION_ID = XA.DIVISION_ID`');   /* 상세 뷰, 상세 계획 */
  A(q'`AND XB.ITEM_ID = XA.ITEM_ID
                           AND XC.MEASURE(+) = 'P_SHIP_PLAN_SIMU_ETD'
                           AND XC.PLAN_START_YYYYMMDD(+) = P_PLAN_START_YYYYMMDD
                           AND XC.DIVISION_ID(+) = XB.DIVISION_ID`', q'`AND XB.ITEM_ID = XA.ITEM_ID
                           AND XC.DIVISION_ID(+) = XB.DIVISION_ID`');   /* 상세 계획 */
  A(q'`OR XB.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
						    OR XB.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))
                           /*AND (TRIM(P_MODEL_ID) IS NULL`', q'`OR XB.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
						    OR XB.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                           /*AND (TRIM(P_MODEL_ID) IS NULL`');   /* 모델 상세 조건 */
  A(q'`, SCP_MST_BOD_N_V XB
                                     , SSP_MST_SITE_ITEM_EE_V XC
                                     , SSP_ANL_SHIP_PLAN_EE XD
                                 WHERE XA.FROM_DIVISION_ID = XB.DIVISION_ID`', q'`, SCP_MST_BOD_N_V XB
                                     , SITEM XC
                                     , SPLAN XD
                                 WHERE XA.FROM_DIVISION_ID = XB.DIVISION_ID`');   /* 상세 뷰, 상세 계획 */
  A(q'`AND XC.ITEM_ID = XA.ITEM_ID
                                   AND XD.MEASURE(+) = 'P_SHIP_PLAN_SIMU_ETD'
                                   AND XD.PLAN_START_YYYYMMDD(+) = P_PLAN_START_YYYYMMDD
                                   AND XD.DIVISION_ID(+) = XC.DIVISION_ID`', q'`AND XC.ITEM_ID = XA.ITEM_ID
                                   AND XD.DIVISION_ID(+) = XC.DIVISION_ID`');   /* 상세 계획 */
  A(q'`FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                                   AND (TRIM(P_MODEL_ID) IS NULL
								    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'
								    OR XA.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
								    OR XA.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
								    OR XA.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))
                                   /*AND (TRIM(P_MODEL_ID) IS NULL
                                    OR XA.MODEL_ID IN (SELECT COLUMN_VALUE
                                                         FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                                   AND (TRIM(P_NICK_NAME) IS NULL
                                    OR  UPPER(P_NICK_NAME) = 'ALL'`', q'`FROM TABLE(STRING_SPLIT(P_ITEM_ID, ','))))
                                   AND (TRIM(P_MODEL_ID) IS NULL
								    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'
								    OR XA.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
								    OR XA.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
								    OR XA.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                                   /*AND (TRIM(P_MODEL_ID) IS NULL
                                    OR XA.MODEL_ID IN (SELECT COLUMN_VALUE
                                                         FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                                   AND (TRIM(P_NICK_NAME) IS NULL
                                    OR  UPPER(P_NICK_NAME) = 'ALL'`');   /* 모델 상세 조건 */
  A(q'`FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE SA
                                 WHERE SA.VALID_YN = 'Y') IA
                         WHERE IA.NUM = 1) D`', q'`FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE SA
                                 WHERE SA.VALID_YN = 'Y'
                                   /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023DTL] 변경요청 표 전체를 읽지 않고 인덱스에서 조회 기간 확정 건의 행 위치를 먼저 구함 */
                                   AND SA.ROWID IN (SELECT SK.RID
                                                      FROM (SELECT SB.ROWID  AS RID
                                                                 , SB.CONFIRM_ID
                                                              FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE SB
                                                             WHERE ROWNUM >= 1) SK
                                                     WHERE SK.CONFIRM_ID IN (SELECT SC.CONFIRM_ID
                                                                               FROM SSP_ANL_SHIP_CONFIRM SC
                                                                              WHERE SC.DIVISION_ID = P_DIVISION_ID
                                                                                AND SC.YYYYMMDD >= REPLACE(P_FROM_YYYYMMDD, '-', '')
                                                                                AND SC.YYYYMMDD <= CASE WHEN P_DBL_FLAG = 'Y' THEN REPLACE(P_FROM_YYYYMMDD, '-', '')
                                                                                                        ELSE REPLACE(P_TO_YYYYMMDD, '-', '') END
                                                                             UNION ALL
                                                                             SELECT '-'
                                                                               FROM DUAL))) IA
                         WHERE IA.NUM = 1) D`');   /* 변경요청 */
  A(q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                           AND (TRIM(P_MODEL_ID) IS NULL
						    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'
						    OR XA.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
						    OR XA.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
						    OR XA.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))))
                           /*AND (TRIM(P_MODEL_ID) IS NULL
                            OR XA.MODEL_ID IN (SELECT COLUMN_VALUE
                                                 FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                           AND (TRIM(P_NICK_NAME) IS NULL
                            OR  UPPER(P_NICK_NAME) = 'ALL'`', q'`FROM TABLE(STRING_SPLIT(P_FROM_SITE, ','))))
                           AND (TRIM(P_MODEL_ID) IS NULL
						    OR UPPER(TRIM(P_MODEL_ID)) = 'ALL'
						    OR XA.MODEL_ID IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
						    OR XA.ITEM_ID  IN (SELECT UPPER(TRIM(COLUMN_VALUE)) FROM TABLE(STRING_SPLIT(P_MODEL_ID, ',')))
						    OR XA.ITEM_ID  IN (SELECT COLUMN_VALUE FROM TABLE(V_MODEL_ITEM)))
                           /*AND (TRIM(P_MODEL_ID) IS NULL
                            OR XA.MODEL_ID IN (SELECT COLUMN_VALUE
                                                 FROM TABLE(STRING_SPLIT(P_MODEL_ID, ','))))*/-- model/nickname 검색 오류 개선 26.10.23 ssh
                           AND (TRIM(P_NICK_NAME) IS NULL
                            OR  UPPER(P_NICK_NAME) = 'ALL'`');   /* 모델 상세 조건 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PKG_SSP0023 34곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SSP0023_PERF_20261214 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0023', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0023'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0023_PERF_20261214 B WHERE B.OBJ_NAME = 'PKG_SSP0023');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0023 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0023');
    END;
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0023';
  W('컴파일 오류 ' || E || '건');
END;
/
EXIT
