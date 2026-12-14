-- SOURCE-FRESH: SCM_MGR.PKG_SSP0060 PACKAGE BODY LAST_DDL=2026-12-14 15:22:31 FETCHED=2026-12-14 15:29 DB=ZIOUI1
-- PKG_SSP0060 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 6곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- 메인 조회 P_SSP0060_GET_SHIPMENT_PLAN : ESS(82) 생산계획 최신 버전 1개를 먼저 정하고 그 버전만 읽음
-- 상세 조회 P_SSP0060_GET_SHIPMENT_PLAN_DETAIL : 변경요청 표 순번을 조회 대상 출하확정 번호만 매김. 이름 조회 함수 7개는 같은 값이면 1번만 부름
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 ZB_SSP0060_PERF_20261214 에 보관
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0060_PERF_20261214';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0060_PERF_20261214 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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

  A(q'^, (SELECT SA.DIVISION_ID
                                 , SA.PLAN_START_YYYYMMDD
                                 , SA.PLAN_TYPE
                                 , SA.SEQ
                              FROM (SELECT SB.DIVISION_ID
                                         , SB.PLAN_START_YYYYMMDD
                                         , SB.PLAN_TYPE
                                         , SB.PLAN_SEQ AS SEQ
                                      FROM SCP_PLAN_VERSION_V SB
                                     WHERE SB.DIVISION_ID = '82'                /* ESS(82)만 적용 */
                                       AND SB.PLAN_CYCLE = 'WEEKLY'
                                       AND SB.PLAN_TYPE NOT IN ('TE', 'TM')
                                     ORDER BY SB.PLAN_START_YYYYMMDD DESC, SB.PLAN_TYPE_ORDER DESC, SB.PLAN_SEQ DESC) SA
                             WHERE ROWNUM = 1) XB
                         , SCM_MST_SITE XC
                     WHERE XB.DIVISION_ID = XA.DIVISION_ID
                       AND XB.PLAN_START_YYYYMMDD = XA.PLAN_START_YYYYMMDD
                       AND XB.PLAN_TYPE = XA.PLAN_TYPE
                       AND XB.SEQ = XA.SEQ^', q'^, SCM_MST_SITE XC
                     WHERE XA.PLAN_START_YYYYMMDD = V_ESS_PLAN_START            /* [E20261214-SSP0060VER] 미리 정한 버전 1개만 읽음 */
                       AND XA.PLAN_TYPE = V_ESS_PLAN_TYPE
                       AND XA.SEQ = V_ESS_PLAN_SEQ^');   /* ESS 생산계획 버전 1개로 읽기 */
  A(q'^, A.ETD_DATE
                    , A.TO_SCM_SITE_ID;

            INSERT INTO GT_0060_ROWDATA
            (
                DIVISION_ID
              , ITEM_ID
              , FROM_SITE
              , PRODUCT_LEVEL1
              , MEASURE
              , TO_SITE
              , TRANSPORT_MODE
              , INCOTERMS
              , FCST_TYPE
              , SEQ
              , YYYYMMDD
              , QTY
              , CONFIRM_DAY
            )
            SELECT IA.DIVISION_ID^', q'^, A.ETD_DATE
                    , A.TO_SCM_SITE_ID;

            /* [E20261214-SSP0060VER] ESS(82) 최신 버전 1개를 먼저 정함. 본 문장에서 SCP_ANL_PRODUCTION_PLAN 전체 파티션을 훑지 않게 함 */
            BEGIN
                SELECT SA.PLAN_START_YYYYMMDD
                     , SA.PLAN_TYPE
                     , SA.SEQ
                  INTO V_ESS_PLAN_START
                     , V_ESS_PLAN_TYPE
                     , V_ESS_PLAN_SEQ
                  FROM (SELECT SB.PLAN_START_YYYYMMDD
                             , SB.PLAN_TYPE
                             , SB.PLAN_SEQ AS SEQ
                          FROM SCP_PLAN_VERSION_V SB
                         WHERE SB.DIVISION_ID = '82'                            /* ESS(82)만 적용 */
                           AND SB.PLAN_CYCLE = 'WEEKLY'
                           AND SB.PLAN_TYPE NOT IN ('TE', 'TM')
                         ORDER BY SB.PLAN_START_YYYYMMDD DESC, SB.PLAN_TYPE_ORDER DESC, SB.PLAN_SEQ DESC) SA
                 WHERE ROWNUM = 1;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    V_ESS_PLAN_START := NULL;
                    V_ESS_PLAN_TYPE := NULL;
                    V_ESS_PLAN_SEQ := NULL;
            END;

            INSERT INTO GT_0060_ROWDATA
            (
                DIVISION_ID
              , ITEM_ID
              , FROM_SITE
              , PRODUCT_LEVEL1
              , MEASURE
              , TO_SITE
              , TRANSPORT_MODE
              , INCOTERMS
              , FCST_TYPE
              , SEQ
              , YYYYMMDD
              , QTY
              , CONFIRM_DAY
            )
            SELECT IA.DIVISION_ID^');   /* ESS 생산계획 버전 먼저 정함 */
  A(q'^V_QRY_SUM               CLOB;
        V_EXEC                  CLOB;
        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);

        V_FROM_YYYYMMDD := TO_CHAR(TO_DATE(SUBSTR(REPLACE(P_FROM_YYYYMMDD, '-', ''), 1, 8), 'YYYYMMDD'), 'YYYYMMDD');^', q'^V_QRY_SUM               CLOB;
        V_EXEC                  CLOB;
        V_ESS_PLAN_START        VARCHAR2(8);                                    /* [E20261214-SSP0060VER] */
        V_ESS_PLAN_TYPE         VARCHAR2(30);
        V_ESS_PLAN_SEQ          NUMBER;
        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
    BEGIN
        V_ITEM_TAB := FN_SSP0060_ITEM_TAB(P_DIVISION_ID, P_ITEM_ID);

        V_FROM_YYYYMMDD := TO_CHAR(TO_DATE(SUBSTR(REPLACE(P_FROM_YYYYMMDD, '-', ''), 1, 8), 'YYYYMMDD'), 'YYYYMMDD');^');   /* 선언 */
  A(q'^FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE XA
                                 WHERE XA.VALID_YN = 'Y') SA
                         WHERE SA.NUM = 1) F^', q'^FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE XA
                                 WHERE XA.VALID_YN = 'Y'
                                   AND XA.CONFIRM_ID || '' IN (SELECT ZA.CONFIRM_ID /* 2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0060DTL] 조회 대상 출하확정 번호만 순번 매김. || '' 는 PK 건너뛰기 읽기를 막음(CONFIRM_ID 가 둘째 칸) */
                                                           FROM SSP_ANL_SHIP_CONFIRM ZA
                                                          WHERE ZA.CHANGE_TYPE = 'C'
                                                            AND ZA.DIVISION_ID = P_DIVISION_ID
                                                            AND ZA.FROM_SITE_COMPANY_ID = P_COMPANY_ID
                                                            AND ZA.YYYYMMDD >= V_DBL_FROM
                                                            AND ZA.YYYYMMDD <= V_DBL_TO
                                                          UNION ALL
                                                         SELECT '-' FROM DUAL)) SA
                         WHERE SA.NUM = 1) F^');   /* 상세 변경요청 순번 대상 축소 */
  A(q'^WHERE XA.DEPT_ID = XC.DEPT_ID(+)) SA
                         WHERE SA.NUM = 1) E^', q'^WHERE XA.DEPT_ID = XC.DEPT_ID(+)
                                   AND (P_DIVISION_ID = 'EE' OR XA.DIVISION_ID = P_DIVISION_ID)    /* [E20261214-SSP0060DTL] 조회 사업부만 */) SA
                         WHERE SA.NUM = 1) E^');   /* 상세 사이트 품목 순번 대상 축소 */
  A(q'^OPEN O_RC1 FOR
                SELECT A.DIVISION_ID
                     , A.ERP_SO_NO
                     , A.ERP_DO_NO
                     , A.SHIPMENT_STATUS
                     , N.GROUP_CODE1 AS PRODUCT_LEVEL1
                     , A.ITEM_ID
                     , FN_GET_ITEM_NICKNAME((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.ITEM_ID) AS NICK_NAME
                     , A.FROM_SITE
                     , A.TO_SITE
                     , NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.FROM_SITE), '-') AS FROM_SITE_DESCRIPTION
                     , NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.TO_SITE), '-') AS TO_SITE_DESCRIPTION
--                     , NVL(A.PROJECT_CODE, '/') AS PROJECT_CODE
                     , NVL(A.PROJECT_CODE, '-') AS PROJECT_CODE
                     , NVL(FN_GET_PROJECT_NAME(A.DIVISION_ID, A.PROJECT_CODE), '-') AS PROJECT_NAME
                     , NVL(CASE WHEN A.DIVISION_ID = '40' THEN CASE WHEN A.PROJECT_CODE IS NOT NULL AND A.PROJECT_CODE <> '-' THEN A.PROJECT_CODE ELSE E.PROJECT_CODE END
                                WHEN A.DIVISION_ID = 'EE' AND A.ORIGIN_TO_DIVISION_ID = '40' THEN E.PROJECT_CODE
                                ELSE D.END_CUSTOMER
                           END, NVL(L.END_CUSTOMER, '-')) AS END_CUSTOMER
--                     , CASE WHEN K.OWNER IS NOT NULL THEN TO_CHAR(FN_GET_SSP_MKT_OWNER_NAME(K.OWNER, ',', P_LANGUAGE))
                     , CASE WHEN K.OWNER IS NOT NULL THEN TO_CHAR((SELECT FN_GET_SSP_MKT_OWNER_NAME(K.OWNER, ',', P_LANGUAGE) FROM DUAL))
--                            ELSE TO_CHAR(FN_GET_SSP_MKT_OWNER_NAME(L.OWNER, ',', P_LANGUAGE))
                            ELSE TO_CHAR((SELECT FN_GET_SSP_MKT_OWNER_NAME(L.OWNER, ',', P_LANGUAGE) FROM DUAL))
                       END AS MTK_OWNER
                   --, CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN I.USERNAME ELSE I.USERNAME_E END) IS NULL THEN NULL
                          --ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN I.USERNAME ELSE I.USERNAME_E END) || '(' || A.REQUESTOR || ')'
                     , CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN I.USER_NM ELSE I.USER_ENG_NM END) IS NULL THEN NULL
                            ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN I.USER_NM ELSE I.USER_ENG_NM END) || '(' || A.REQUESTOR || ')'
                       END AS REQUESTOR
                     , CAST(A.QTY AS NUMBER(10)) AS SHIPMENT_CONFIRM_QTY
                     , TO_CHAR(TO_DATE(A.YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') AS SHIPMENT_DATE
                     , B.TRANSPORT_MODE
                     , A.REMARKS2
                     , A.REMARKS
                     , '-' AS CHANGE_REASON_CODE
                     , NULL AS CHANGE_REASON_DETAIL
                     , A.REMARKS3
                     , FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SOLDTO_DESCRIPTION') AS SOLDTO_DESCRIPTION
                     , FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SHIPTO_DESCRIPTION') AS SHIPTO_DESCRIPTION
                     /* 20201223 incoterms 변경 작업 modify KIMYONGHO */
                     , B.SSP_INCOTERMS AS INCOTERMS
                     , B.LT_TOTAL AS LT_DAY
                     , TO_CHAR(TO_DATE(A.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS ETD
                     , TO_CHAR(TO_DATE(A.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS ETA
--                     , CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '-'
--                     , CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '/'
                     , CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '-'
                            ELSE TO_CHAR(TO_DATE(FN_GET_SSP_EXPECTED_SHIP_DATE(A.DIVISION_ID, A.BOD_ID, A.YYYYMMDD), 'YYYYMMDD'), 'YYYY-MM-DD')
--                       END AS "Expected_Shipping_Date"
                       END AS "EXPECTED_SHIPPING_DATE"
                    /* END AS EXPECTED_SHIPPING_DATE */
                     , A.FCST_TYPE
                   --, CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN C.USERNAME ELSE C.USERNAME_E END) IS NULL THEN NULL
                          --ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN C.USERNAME ELSE C.USERNAME_E END) || '(' || A.LAST_UPDATED_BY || ')'
                     , CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN C.USER_NM ELSE C.USER_ENG_NM END) IS NULL THEN NULL
                            ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN C.USER_NM ELSE C.USER_ENG_NM END) || '(' || A.LAST_UPDATED_BY || ')'
                       END AS UPDATED_BY
                   --, CASE WHEN C.USERNAME IS NOT NULL THEN A.LAST_UPDATE_DATE ELSE NULL END AS UPDATED_DATE
                     , CASE WHEN C.USER_NM IS NOT NULL THEN A.LAST_UPDATE_DATE ELSE NULL END AS UPDATED_DATE
                     , F.CHANGE_REQ_NO
                   --, CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN H.USERNAME ELSE H.USERNAME_E END) IS NULL THEN NULL
                          --ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN H.USERNAME ELSE H.USERNAME_E END) || '(' || G.USER_ID || ')'
                     , CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN H.USER_NM ELSE H.USER_ENG_NM END) IS NULL THEN NULL
                            ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN H.USER_NM ELSE H.USER_ENG_NM END) || '(' || G.USER_ID || ')'
                       END AS MODEL_USER
                     , A.CONFIRM_ID
                     , B.LT_TOTAL AS NEW_LT_DAY
                     , B.TRANSPORT_MODE AS NEW_TRANSPORT_MODE
                     , A.ERP_STATUS
                     , A.CHANGE_TYPE
                     , A.NEW_ROUTE_ID
                     , A.NEW_BOD_ID
                     , A.NEW_INCOTERMS
                     , A.NEW_D_COUNTRY
                     , A.NEW_D_PORT_CODE
                     , A.NEW_A_COUNTRY
                     , A.NEW_A_PORT_CODE
                     , A.NEW_CUSTOMER_LT
                     , A.NEW_TO_COUNTRY
                     , A.NEW_TO_CITY
                     , A.NEW_ETA
                     , A.NEW_ETD
                     , A.NEW_SHIPMENT_DATE
                     , A.EDIT_REMARKS
                     , A.EDIT_MAIN
                     , A.CHECK_NEED_YN
                     , A.ELECTRODE_YN
                     , A.ELECTRODE_TYPE
                     /* 20211117	SMS	수정 */
                     , NVL(E.DEPT_NAME_KO, NVL(L.DEPT_NAME_KO, '-')) AS TEAM
                     , A.ATTRIBUTE10
                     /* 221219 jilee 오창 출하 물류 R&R 관련 F.Destination 정보 활용 방안 (요청자:임화영) */
                     , B.A_COUNTRY
                     , B.A_PORT_CODE
                     , J.A_PORT_NAME
                     , P.COUNTRY_NAME
                     , Q.CITY_NAME
                     , O.SHIPTO_REGION_NAME
                     , O.SHIPTO_CITY_NAME^', q'^OPEN O_RC1 FOR
                SELECT A.DIVISION_ID                                            /* [E20261214-SSP0060DTL] 이름 조회 함수는 같은 값이면 1번만 부르게 DUAL 로 감쌈 */
                     , A.ERP_SO_NO
                     , A.ERP_DO_NO
                     , A.SHIPMENT_STATUS
                     , N.GROUP_CODE1 AS PRODUCT_LEVEL1
                     , A.ITEM_ID
                     , (SELECT FN_GET_ITEM_NICKNAME((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.ITEM_ID) FROM DUAL) AS NICK_NAME
                     , A.FROM_SITE
                     , A.TO_SITE
                     , NVL((SELECT FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.FROM_SITE) FROM DUAL), '-') AS FROM_SITE_DESCRIPTION
                     , NVL((SELECT FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.TO_SITE) FROM DUAL), '-') AS TO_SITE_DESCRIPTION
--                     , NVL(A.PROJECT_CODE, '/') AS PROJECT_CODE
                     , NVL(A.PROJECT_CODE, '-') AS PROJECT_CODE
                     , NVL((SELECT FN_GET_PROJECT_NAME(A.DIVISION_ID, A.PROJECT_CODE) FROM DUAL), '-') AS PROJECT_NAME
                     , NVL(CASE WHEN A.DIVISION_ID = '40' THEN CASE WHEN A.PROJECT_CODE IS NOT NULL AND A.PROJECT_CODE <> '-' THEN A.PROJECT_CODE ELSE E.PROJECT_CODE END
                                WHEN A.DIVISION_ID = 'EE' AND A.ORIGIN_TO_DIVISION_ID = '40' THEN E.PROJECT_CODE
                                ELSE D.END_CUSTOMER
                           END, NVL(L.END_CUSTOMER, '-')) AS END_CUSTOMER
--                     , CASE WHEN K.OWNER IS NOT NULL THEN TO_CHAR(FN_GET_SSP_MKT_OWNER_NAME(K.OWNER, ',', P_LANGUAGE))
                     , CASE WHEN K.OWNER IS NOT NULL THEN TO_CHAR((SELECT FN_GET_SSP_MKT_OWNER_NAME(K.OWNER, ',', P_LANGUAGE) FROM DUAL))
--                            ELSE TO_CHAR(FN_GET_SSP_MKT_OWNER_NAME(L.OWNER, ',', P_LANGUAGE))
                            ELSE TO_CHAR((SELECT FN_GET_SSP_MKT_OWNER_NAME(L.OWNER, ',', P_LANGUAGE) FROM DUAL))
                       END AS MTK_OWNER
                   --, CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN I.USERNAME ELSE I.USERNAME_E END) IS NULL THEN NULL
                          --ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN I.USERNAME ELSE I.USERNAME_E END) || '(' || A.REQUESTOR || ')'
                     , CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN I.USER_NM ELSE I.USER_ENG_NM END) IS NULL THEN NULL
                            ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN I.USER_NM ELSE I.USER_ENG_NM END) || '(' || A.REQUESTOR || ')'
                       END AS REQUESTOR
                     , CAST(A.QTY AS NUMBER(10)) AS SHIPMENT_CONFIRM_QTY
                     , TO_CHAR(TO_DATE(A.YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') AS SHIPMENT_DATE
                     , B.TRANSPORT_MODE
                     , A.REMARKS2
                     , A.REMARKS
                     , '-' AS CHANGE_REASON_CODE
                     , NULL AS CHANGE_REASON_DETAIL
                     , A.REMARKS3
                     , (SELECT FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SOLDTO_DESCRIPTION') FROM DUAL) AS SOLDTO_DESCRIPTION
                     , (SELECT FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SHIPTO_DESCRIPTION') FROM DUAL) AS SHIPTO_DESCRIPTION
                     /* 20201223 incoterms 변경 작업 modify KIMYONGHO */
                     , B.SSP_INCOTERMS AS INCOTERMS
                     , B.LT_TOTAL AS LT_DAY
                     , TO_CHAR(TO_DATE(A.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS ETD
                     , TO_CHAR(TO_DATE(A.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS ETA
--                     , CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '-'
--                     , CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '/'
                     , CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '-'
                            ELSE TO_CHAR(TO_DATE((SELECT FN_GET_SSP_EXPECTED_SHIP_DATE(A.DIVISION_ID, A.BOD_ID, A.YYYYMMDD) FROM DUAL), 'YYYYMMDD'), 'YYYY-MM-DD')
--                       END AS "Expected_Shipping_Date"
                       END AS "EXPECTED_SHIPPING_DATE"
                    /* END AS EXPECTED_SHIPPING_DATE */
                     , A.FCST_TYPE
                   --, CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN C.USERNAME ELSE C.USERNAME_E END) IS NULL THEN NULL
                          --ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN C.USERNAME ELSE C.USERNAME_E END) || '(' || A.LAST_UPDATED_BY || ')'
                     , CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN C.USER_NM ELSE C.USER_ENG_NM END) IS NULL THEN NULL
                            ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN C.USER_NM ELSE C.USER_ENG_NM END) || '(' || A.LAST_UPDATED_BY || ')'
                       END AS UPDATED_BY
                   --, CASE WHEN C.USERNAME IS NOT NULL THEN A.LAST_UPDATE_DATE ELSE NULL END AS UPDATED_DATE
                     , CASE WHEN C.USER_NM IS NOT NULL THEN A.LAST_UPDATE_DATE ELSE NULL END AS UPDATED_DATE
                     , F.CHANGE_REQ_NO
                   --, CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN H.USERNAME ELSE H.USERNAME_E END) IS NULL THEN NULL
                          --ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN H.USERNAME ELSE H.USERNAME_E END) || '(' || G.USER_ID || ')'
                     , CASE WHEN (CASE WHEN P_LANGUAGE = 'KO' THEN H.USER_NM ELSE H.USER_ENG_NM END) IS NULL THEN NULL
                            ELSE (CASE WHEN P_LANGUAGE = 'KO' THEN H.USER_NM ELSE H.USER_ENG_NM END) || '(' || G.USER_ID || ')'
                       END AS MODEL_USER
                     , A.CONFIRM_ID
                     , B.LT_TOTAL AS NEW_LT_DAY
                     , B.TRANSPORT_MODE AS NEW_TRANSPORT_MODE
                     , A.ERP_STATUS
                     , A.CHANGE_TYPE
                     , A.NEW_ROUTE_ID
                     , A.NEW_BOD_ID
                     , A.NEW_INCOTERMS
                     , A.NEW_D_COUNTRY
                     , A.NEW_D_PORT_CODE
                     , A.NEW_A_COUNTRY
                     , A.NEW_A_PORT_CODE
                     , A.NEW_CUSTOMER_LT
                     , A.NEW_TO_COUNTRY
                     , A.NEW_TO_CITY
                     , A.NEW_ETA
                     , A.NEW_ETD
                     , A.NEW_SHIPMENT_DATE
                     , A.EDIT_REMARKS
                     , A.EDIT_MAIN
                     , A.CHECK_NEED_YN
                     , A.ELECTRODE_YN
                     , A.ELECTRODE_TYPE
                     /* 20211117	SMS	수정 */
                     , NVL(E.DEPT_NAME_KO, NVL(L.DEPT_NAME_KO, '-')) AS TEAM
                     , A.ATTRIBUTE10
                     /* 221219 jilee 오창 출하 물류 R&R 관련 F.Destination 정보 활용 방안 (요청자:임화영) */
                     , B.A_COUNTRY
                     , B.A_PORT_CODE
                     , J.A_PORT_NAME
                     , P.COUNTRY_NAME
                     , Q.CITY_NAME
                     , O.SHIPTO_REGION_NAME
                     , O.SHIPTO_CITY_NAME^');   /* 상세 이름 조회 함수 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] PKG_SSP0060 6곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.ZB_SSP0060_PERF_20261214 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0060', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0060'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0060_PERF_20261214 B WHERE B.OBJ_NAME = 'PKG_SSP0060');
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
