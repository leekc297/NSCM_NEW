-- SOURCE-FRESH: SCM_MGR.PR_SCP_ANL_PSI_GLOBAL_SMALL PROCEDURE LAST_DDL=2026-12-14 10:46:30 FETCHED=2026-12-17 15:25 DB=ZIOUI1
-- PR_SCP_ANL_PSI_GLOBAL_SMALL 속도 개선. PROCEDURE 1개, 바꿀 곳 9곳. 바꿀 곳을 먼저 전부 찾고 나서 컴파일함. 인덱스, 표 추가 없음
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- [E20261217-GSMALL] 1. Cell BOM 적재 : SCM_MODEL_COMP_TEMP 전체 읽기 대신 Parent 품목 색인(DIVISION_ID, PARENT_ITEM_ID) 경로
--                    2. 재고일수 : GT_APGS_TBL_DIO 부등호 자기 조인을 정렬 한 번으로 바꿈
--                    3. ATTRIBUTE9 MERGE, ATTRIBUTE10 UPDATE 3개를 GT_APGS_PSI_GLOBAL_SMALL2 입력 1번으로 합침
--                    4. TRANSPORT_MODE_LINE MERGE : 뷰 먼저 읽고 해시 조인(동적 표본 0 에서 GT 행마다 뷰 재실행 방지)
-- 원문은 ZB_GSMALL_PERF_20261217 에 보관. 되돌림은 99_ROLLBACK.sql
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_GSMALL_PERF_20261217';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_GSMALL_PERF_20261217 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  SRC   CLOB;
  ORG1 CLOB; SRC1 CLOB; CHG1 NUMBER;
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
  /* 1. PR_SCP_ANL_PSI_GLOBAL_SMALL : 9곳 */
  ORG1 := LOADSRC('PR_SCP_ANL_PSI_GLOBAL_SMALL');
  SRC := REPLACE(ORG1, CHR(13)); CHG := 0;
  A(q'^        SELECT A.COMPANY_ID
             , A.PLANT_ID
             , A.MODEL_ID
             , A.PARENT_ITEM_ID
             , A.CHILD_ITEM_ID^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : SCM_MODEL_COMP_TEMP 전체 읽기 대신 Parent 품목 기준 색인(DIVISION_ID, PARENT_ITEM_ID) 경로 */
        SELECT /*+ LEADING(C A B) USE_NL(A) INDEX(A (DIVISION_ID PARENT_ITEM_ID)) USE_HASH(B) */
               A.COMPANY_ID
             , A.PLANT_ID
             , A.MODEL_ID
             , A.PARENT_ITEM_ID
             , A.CHILD_ITEM_ID^');
  A(q'^        SELECT /*+ LEADING(A X) USE_HASH(X) */
               V_DIVISION_ID                AS DIVISION_ID
             , A.YYYYMMDD
             , A.FROM_SITE
             , A.ITEM_ID
             , A.CELL_ITEM_ID
             , A.FROM_BOH_QTY
             , A.TO_BOH_QTY
             , A.OUT_QTY
             , A.EOH_QTY
             , A.OUT_QTY_SUM
               /*
             , MIN(X.YYYYMMDD)              AS INV_YYYYMMDD
             , (CASE WHEN A.EOH_QTY = 0.0 AND A.FORMATION_QTY = 0.0 THEN 0.0
                     ELSE NVL((TO_DATE(MIN(X.YYYYMMDD), 'YYYYMMDD')
                               - TO_DATE(A.YYYYMMDD, 'YYYYMMDD')), 999)
                END)                        AS DD
          FROM GT_APGS_TBL_DIO A
             , GT_APGS_TBL_DIO X
         WHERE X.FROM_SITE(+)    = A.FROM_SITE
           AND X.ITEM_ID(+)      = A.ITEM_ID
           AND X.CELL_ITEM_ID(+) = A.CELL_ITEM_ID
           AND X.YYYYMMDD(+)     > A.YYYYMMDD
           AND (A.OUT_QTY_SUM + A.EOH_QTY + A.FORMATION_QTY) <= X.OUT_QTY_SUM(+)
         GROUP BY A.ROWID
                , A.YYYYMMDD
                , A.FROM_SITE
                , A.ITEM_ID
                , A.CELL_ITEM_ID
                , A.FROM_BOH_QTY
                , A.TO_BOH_QTY
                , A.OUT_QTY
                , A.FORMATION_QTY
                , A.EOH_QTY
                , A.OUT_QTY_SUM;^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : 부등호 자기 조인 → 정렬 한 번
           OUT_QTY_SUM = 0 미만을 0 으로 바꾼 OUT_QTY 누적합(9.2) → 같은 FROM_SITE, ITEM_ID, CELL_ITEM_ID 안에서 일자 순으로 줄지 않음
           FIRST_YYYYMMDD = OUT_QTY_SUM >= 기준값(A.OUT_QTY_SUM + A.EOH_QTY + A.FORMATION_QTY) 인 첫 일자
           답 = FIRST_YYYYMMDD 가 A 일자 뒤면 그 일자, 아니면 A 다음 일자(누적합이 줄지 않으므로 다음 일자도 조건 만족) */
        SELECT V_DIVISION_ID                AS DIVISION_ID
             , W.YYYYMMDD
             , W.FROM_SITE
             , W.ITEM_ID
             , W.CELL_ITEM_ID
             , W.FROM_BOH_QTY
             , W.TO_BOH_QTY
             , W.OUT_QTY
             , W.EOH_QTY
             , W.OUT_QTY_SUM
             , W.INV_YYYYMMDD
             , (CASE WHEN W.EOH_QTY = 0.0 AND W.FORMATION_QTY = 0.0 THEN 0.0
                     ELSE NVL((TO_DATE(W.INV_YYYYMMDD, 'YYYYMMDD')
                               - TO_DATE(W.YYYYMMDD, 'YYYYMMDD')), 999)
                END)                        AS DD
          FROM (
                SELECT V.YYYYMMDD
                     , V.FROM_SITE
                     , V.ITEM_ID
                     , V.CELL_ITEM_ID
                     , V.FROM_BOH_QTY
                     , V.TO_BOH_QTY
                     , V.OUT_QTY
                     , V.FORMATION_QTY
                     , V.EOH_QTY
                     , V.OUT_QTY_SUM
                     , (CASE WHEN V.FIRST_YYYYMMDD IS NULL
                               OR V.YYYYMMDD       IS NULL       THEN NULL
                             WHEN V.FIRST_YYYYMMDD > V.YYYYMMDD  THEN V.FIRST_YYYYMMDD
                             ELSE V.NEXT_YYYYMMDD
                        END)                AS INV_YYYYMMDD
                  FROM (
                        SELECT U.CMP_KIND
                             , U.YYYYMMDD
                             , U.FROM_SITE
                             , U.ITEM_ID
                             , U.CELL_ITEM_ID
                             , U.FROM_BOH_QTY
                             , U.TO_BOH_QTY
                             , U.OUT_QTY
                             , U.FORMATION_QTY
                             , U.EOH_QTY
                             , U.OUT_QTY_SUM
                             , U.NEXT_YYYYMMDD
                             , MIN(U.X_YYYYMMDD) OVER (PARTITION BY U.FROM_SITE, U.ITEM_ID, U.CELL_ITEM_ID
                                                           ORDER BY U.CMP_QTY DESC, U.CMP_KIND DESC, U.X_YYYYMMDD DESC
                                                           ROWS UNBOUNDED PRECEDING) AS FIRST_YYYYMMDD
                          FROM (
                                SELECT 0                        AS CMP_KIND
                                     , A.YYYYMMDD
                                     , A.FROM_SITE
                                     , A.ITEM_ID
                                     , A.CELL_ITEM_ID
                                     , A.FROM_BOH_QTY
                                     , A.TO_BOH_QTY
                                     , A.OUT_QTY
                                     , A.FORMATION_QTY
                                     , A.EOH_QTY
                                     , A.OUT_QTY_SUM
                                     , (A.OUT_QTY_SUM + A.EOH_QTY + A.FORMATION_QTY) AS CMP_QTY
                                     , CAST(NULL AS VARCHAR2(32)) AS X_YYYYMMDD
                                     , LEAD(A.YYYYMMDD) OVER (PARTITION BY A.FROM_SITE, A.ITEM_ID, A.CELL_ITEM_ID ORDER BY A.YYYYMMDD) AS NEXT_YYYYMMDD
                                  FROM GT_APGS_TBL_DIO A
                                UNION ALL
                                SELECT 1                        AS CMP_KIND
                                     , NULL
                                     , X.FROM_SITE
                                     , X.ITEM_ID
                                     , X.CELL_ITEM_ID
                                     , NULL
                                     , NULL
                                     , NULL
                                     , NULL
                                     , NULL
                                     , NULL
                                     , X.OUT_QTY_SUM           AS CMP_QTY
                                     , X.YYYYMMDD              AS X_YYYYMMDD
                                     , NULL
                                  FROM GT_APGS_TBL_DIO X
                                 WHERE X.OUT_QTY_SUM  IS NOT NULL
                                   AND X.FROM_SITE    IS NOT NULL
                                   AND X.ITEM_ID      IS NOT NULL
                                   AND X.CELL_ITEM_ID IS NOT NULL
                                   AND X.YYYYMMDD     IS NOT NULL
                               ) U
                       ) V
                 WHERE V.CMP_KIND = 0
               ) W;^');
  A(q'^        MERGE /*+ OPT_PARAM('_optimizer_use_feedback' 'false') USE_HASH(X) */
         INTO GT_APGS_PSI_GLOBAL_SMALL X
        USING (SELECT DM.DIVISION_ID
                    , Y.ITEM_ID
                    , MIN(SUBSTR(Y.FLOW_ID, 1, 5)) AS FLOW5
                 FROM SCM_MST_DIVISION   DM  /*
                    , SCP_MST_FINAL_ITEM Y
                WHERE Y.DIVISION_ID  = CASE WHEN DM.ATTRIBUTE3 = 'EE'  /*
                                            THEN Y.DIVISION_ID
                                            ELSE DM.DIVISION_ID
                                       END
                  AND DM.VALID_YN    = 'Y'
                GROUP BY DM.DIVISION_ID
                       , Y.ITEM_ID
              ) S
           ON (    X.DIVISION_ID = S.DIVISION_ID
               AND X.ITEM_ID     = S.ITEM_ID)
         WHEN MATCHED THEN
              UPDATE
                 SET X.ATTRIBUTE9 = S.FLOW5;^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : ATTRIBUTE9 = FLOW_ID 앞 5자리 MERGE 는 아래 GT_APGS_PSI_GLOBAL_SMALL2 입력에서 바깥 조인으로 계산 */^');
  A(q'^        /* PACK */
        UPDATE GT_APGS_PSI_GLOBAL_SMALL
           SET ATTRIBUTE10 = '1'
         WHERE OPERATION_GROUP = 'P';
        /* CELL */
        UPDATE GT_APGS_PSI_GLOBAL_SMALL
           SET ATTRIBUTE10 = '3'
         WHERE OPERATION_GROUP = 'A';^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : PACK '1', CELL '3', PACK SITE CELL 재고 '2' UPDATE 는 아래 GT_APGS_PSI_GLOBAL_SMALL2 입력 CASE 로 계산 */^');
  A(q'^        /* PACK SITE CELL 재고인 경우 일경우 */
        UPDATE GT_APGS_PSI_GLOBAL_SMALL
           SET ATTRIBUTE10 = '2'
         WHERE OPERATION_GROUP = 'A'
           AND ATTRIBUTE1      = 'CELL';^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : PACK SITE CELL 재고 ATTRIBUTE10 '2' UPDATE 도 아래 입력 CASE 로 계산 */^');
  A(q'^        SELECT DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , ITEM_ID
             , CELL_ITEM_ID
             , TO_SITE
             , TO_BOH_QTY
             , INCOTERMS
             , FROM_SITE
             , FROM_BOH_QTY
             , BOD_ID
             , TRANSPORT_MODE_LINE
             , MEASURE
             , YYYYMMDD
             , QTY
             , ATTRIBUTE1
             , ATTRIBUTE2
             , ATTRIBUTE3  /*
             , ATTRIBUTE4  /*
             , ATTRIBUTE9
             , (CASE WHEN OPERATION_GROUP = 'P'                            THEN '1'
                     WHEN OPERATION_GROUP = 'A' AND ATTRIBUTE1  = 'CELL'   THEN '2'
                     WHEN OPERATION_GROUP = 'A' AND ATTRIBUTE1 <> 'CELL'   THEN '3'
                     ELSE ATTRIBUTE10
                END)                        AS ATTRIBUTE10
          FROM GT_APGS_PSI_GLOBAL_SMALL;^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : ATTRIBUTE9, ATTRIBUTE10 을 UPDATE 없이 여기서 계산
           ATTRIBUTE9  = OSP 현장(SCM_MST_SITE.OSP_YN = 'Y') 행은 위 UPDATE 값, 그 밖은 FLOW_ID 앞 5자리(대응 품목 없으면 원래 값)
           ATTRIBUTE10 = P '1', A 이면서 ATTRIBUTE1 'CELL' '2', 그 밖의 A '3'(ATTRIBUTE1 NULL 포함), 나머지 원래 값 */
        SELECT /*+ LEADING(G) USE_HASH(S) USE_HASH(O) */
               G.DIVISION_ID
             , G.PLAN_START_YYYYMMDD
             , G.PLAN_TYPE
             , G.SEQ
             , G.OPERATION_GROUP
             , G.ITEM_ID
             , G.CELL_ITEM_ID
             , G.TO_SITE
             , G.TO_BOH_QTY
             , G.INCOTERMS
             , G.FROM_SITE
             , G.FROM_BOH_QTY
             , G.BOD_ID
             , G.TRANSPORT_MODE_LINE
             , G.MEASURE
             , G.YYYYMMDD
             , G.QTY
             , G.ATTRIBUTE1
             , G.ATTRIBUTE2
             , G.ATTRIBUTE3  /* -- 2023.07.28 활성화코드 분리 대응 */
             , G.ATTRIBUTE4  /* -- 2025.06.26 KIMCD PJ2024A332 독립적 Planning 체계 및 Master Validation UI 구축. cell item class name 추가 */
             , (CASE WHEN O.DIVISION_ID IS NOT NULL THEN G.ATTRIBUTE9
                     WHEN S.ITEM_ID     IS NOT NULL THEN S.FLOW5
                     ELSE G.ATTRIBUTE9
                END)                        AS ATTRIBUTE9
             , (CASE WHEN G.OPERATION_GROUP = 'P'                          THEN '1'
                     WHEN G.OPERATION_GROUP = 'A' AND G.ATTRIBUTE1 = 'CELL' THEN '2'
                     WHEN G.OPERATION_GROUP = 'A'                          THEN '3'
                     ELSE G.ATTRIBUTE10
                END)                        AS ATTRIBUTE10
          FROM GT_APGS_PSI_GLOBAL_SMALL G
          LEFT OUTER JOIN (SELECT DM.DIVISION_ID
                                , Y.ITEM_ID
                                , MIN(SUBSTR(Y.FLOW_ID, 1, 5)) AS FLOW5
                             FROM SCM_MST_DIVISION   DM  /* -- 2023.03.29 HM JV 가상 사업부 추가 대응 */
                                , SCP_MST_FINAL_ITEM Y
                            WHERE Y.DIVISION_ID  = CASE WHEN DM.ATTRIBUTE3 = 'EE'  /* -- 2023.03.29 HM JV 가상 사업부 추가 대응 */
                                                        THEN Y.DIVISION_ID
                                                        ELSE DM.DIVISION_ID
                                                   END
                              AND DM.VALID_YN    = 'Y'
                            GROUP BY DM.DIVISION_ID
                                   , Y.ITEM_ID
                          ) S
            ON S.DIVISION_ID = G.DIVISION_ID
           AND S.ITEM_ID     = G.ITEM_ID
          LEFT OUTER JOIN (SELECT DISTINCT
                                  Y2.DIVISION_ID
                                , Y2.SCM_SITE_ID
                             FROM SCM_MST_SITE Y2
                            WHERE Y2.OSP_YN = 'Y'
                          ) O
            ON O.DIVISION_ID = G.DIVISION_ID
           AND O.SCM_SITE_ID = G.FROM_SITE;^');
  A(q'^        MERGE /*+ OPT_PARAM('_optimizer_use_feedback' 'false') USE_HASH(X) */
         INTO GT_APGS_PSI_GLOBAL_SMALL X
        USING (SELECT DIVISION_ID
                    , BOD_ID
                    , FROM_SITE
                    , MIN(TRANSPORT_MODE) AS TRANSPORT_MODE^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : 동적 표본 0 환경에서 GT 행 수를 적게 잡아 SCP_MST_BOD_N_V 를 GT 행마다 다시 읽음 → 뷰 먼저 읽고 해시 조인 */
        MERGE /*+ OPT_PARAM('_optimizer_use_feedback' 'false') LEADING(Y X) USE_HASH(X) NO_PUSH_PRED(Y) */
         INTO GT_APGS_PSI_GLOBAL_SMALL X
        USING (SELECT DIVISION_ID
                    , BOD_ID
                    , FROM_SITE
                    , MIN(TRANSPORT_MODE) AS TRANSPORT_MODE^');
  A(q'^        UPDATE GT_APGS_PSI_GLOBAL_SMALL X
           SET X.FROM_BOH_QTY = NVL((SELECT BOH.PSI_BOH_QTY
                                       FROM GT_APGS_BOH BOH
                                      WHERE X.DIVISION_ID         = BOH.DIVISION_ID
                                        AND X.PLAN_START_YYYYMMDD = BOH.PLAN_START_YYYYMMDD
                                        AND X.PLAN_TYPE           = BOH.PLAN_TYPE
                                        AND X.SEQ                 = BOH.SEQ
                                        AND X.FROM_SITE           = BOH.SITE_ID
                                        AND X.ITEM_ID             = BOH.ITEM_ID
                                        AND ROWNUM                = 1), 0);^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : GT 행마다 GT_APGS_BOH 를 다시 읽던 UPDATE → 해시 조인 1번
           대응 없는 행 0, 대응 행이 여럿이면 원문 ROWNUM = 1 과 같이 먼저 입력된 행(ROWID 가 가장 작은 행) */
        MERGE /*+ OPT_PARAM('_optimizer_use_feedback' 'false') */
         INTO GT_APGS_PSI_GLOBAL_SMALL X
        USING (SELECT /*+ LEADING(G B) USE_HASH(B) */
                      G.ROWID                      AS RID
                    , NVL(B.PSI_BOH_QTY, 0)        AS FROM_BOH_QTY
                 FROM GT_APGS_PSI_GLOBAL_SMALL G
                 LEFT OUTER JOIN (SELECT BOH.DIVISION_ID
                                       , BOH.PLAN_START_YYYYMMDD
                                       , BOH.PLAN_TYPE
                                       , BOH.SEQ
                                       , BOH.SITE_ID
                                       , BOH.ITEM_ID
                                       , MIN(BOH.PSI_BOH_QTY) KEEP (DENSE_RANK FIRST ORDER BY BOH.ROWID) AS PSI_BOH_QTY
                                    FROM GT_APGS_BOH BOH
                                   GROUP BY BOH.DIVISION_ID
                                          , BOH.PLAN_START_YYYYMMDD
                                          , BOH.PLAN_TYPE
                                          , BOH.SEQ
                                          , BOH.SITE_ID
                                          , BOH.ITEM_ID
                                 ) B
                   ON B.DIVISION_ID         = G.DIVISION_ID
                  AND B.PLAN_START_YYYYMMDD = G.PLAN_START_YYYYMMDD
                  AND B.PLAN_TYPE           = G.PLAN_TYPE
                  AND B.SEQ                 = G.SEQ
                  AND B.SITE_ID             = G.FROM_SITE
                  AND B.ITEM_ID             = G.ITEM_ID
              ) S
           ON (X.ROWID = S.RID)
         WHEN MATCHED THEN
              UPDATE
                 SET X.FROM_BOH_QTY = S.FROM_BOH_QTY;^');
  A(q'^        SELECT A.DIVISION_ID
             , A.PLAN_START_YYYYMMDD
             , A.PLAN_TYPE
             , A.SEQ
             , A.OPERATION_GROUP
             , IA.CHILD_ITEM_ID             AS ITEM_ID^', q'^        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : 동적 표본 0 에서 IA 를 1행으로 잡아 IA 행마다 SCP_ANL_PSI_PRODUCTION 계획 범위를 다시 읽음 → PSI_PRODUCTION 먼저 읽고 IA 와 해시 조인 */
        SELECT /*+ LEADING(A FS IA) USE_NL(FS) NO_MERGE(IA) USE_HASH(IA) */
               A.DIVISION_ID
             , A.PLAN_START_YYYYMMDD
             , A.PLAN_TYPE
             , A.SEQ
             , A.OPERATION_GROUP
             , IA.CHILD_ITEM_ID             AS ITEM_ID^');
  SRC1 := SRC; CHG1 := CHG;

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  W('[바꿀 곳] ' || (CHG1) || '곳');

  IF CHG1 = 0 THEN
    W('[건너뜀] PR_SCP_ANL_PSI_GLOBAL_SMALL 이미 적용됨');
  ELSIF INUSE('PR_SCP_ANL_PSI_GLOBAL_SMALL') > 0 THEN
    U := U + 1;
    W('[사용 중] PR_SCP_ANL_PSI_GLOBAL_SMALL 을 실행 중인 세션이 있어 바꾸지 않음. 00_PRECHECK 4번으로 세션 확인, 배치가 끝난 뒤 10_PATCH 다시 실행');
  ELSE
    INSERT INTO SCM_MGR.ZB_GSMALL_PERF_20261217 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PR_SCP_ANL_PSI_GLOBAL_SMALL', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = 'PR_SCP_ANL_PSI_GLOBAL_SMALL'), SYSDATE, ORG1
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_GSMALL_PERF_20261217 B WHERE B.OBJ_NAME = 'PR_SCP_ANL_PSI_GLOBAL_SMALL');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC1;
      W('[적용] PR_SCP_ANL_PSI_GLOBAL_SMALL');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG1;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PR_SCP_ANL_PSI_GLOBAL_SMALL');
    END;
  END IF;

  IF U > 0 THEN
    RAISE_APPLICATION_ERROR(-20996, '실행 중이라 바꾸지 못한 프로시저 ' || U || '개. 위 [사용 중] 줄 확인 뒤 10_PATCH 다시 실행');
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME IN ('PR_SCP_ANL_PSI_GLOBAL_SMALL');
  W('컴파일 오류 ' || E || '건');
END;
/
