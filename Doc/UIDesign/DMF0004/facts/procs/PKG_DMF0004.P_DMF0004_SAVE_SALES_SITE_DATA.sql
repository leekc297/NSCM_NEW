PROCEDURE P_DMF0004_SAVE_SALES_SITE_DATA (
    P_DATA      IN  CLOB,
    P_USER_ID   IN  VARCHAR2,
    O_RESULT_CURSOR    OUT SYS_REFCURSOR
) IS
-- 2026.10.08 POJ Active N 연쇄 · 사이트 중복 검사 — 사이트 코드를 대소문자 무시로 비교(AS-IS 와 같은 비교 규칙)
    EX_BIZ_EX       EXCEPTION;
    V_ERR_MSG       VARCHAR2(4000);
    V_ROW_CNT	      NUMBER := 0;
    V_SQL_CODE      VARCHAR2(100 CHAR);
      -- [E20260928-D4HIST] 공용 standalone PR_DM_MST_SITE_CUSTOMER_HIST(내부 COMMIT 보유 · DMF0008/SCP0001 공용 — 본문 무수정)
      --   는 저장 루프 안에서 부르면 중간 커밋이 생긴다 → 대상만 수집해 저장 COMMIT 후 호출 (사용자 결정 2026-09-28)
      TYPE T_CUST_HIST_REC IS RECORD (
            DIVISION_ID  VARCHAR2(50)
          , SCM_SITE_ID  VARCHAR2(100)
          , SOLDTO_CODE  VARCHAR2(100)
          , SHIPTO_CODE  VARCHAR2(100)
          , REP_YN       VARCHAR2(10)
          , CREATED_BY   VARCHAR2(150)
          , VALID_YN     VARCHAR2(10) );
      TYPE T_CUST_HIST_TAB IS TABLE OF T_CUST_HIST_REC;
      V_CUST_HIST  T_CUST_HIST_TAB := T_CUST_HIST_TAB();
      V_CH         T_CUST_HIST_REC;
      V_CUST_SITE_ID VARCHAR2(100);   -- 2026.10.08 POJ 거래처 테이블에 저장된 사이트 코드 철자(이력 전달용)
    PROCEDURE RAISE_INVALID(P_MSG IN VARCHAR2) IS
    BEGIN
        V_ERR_MSG     := P_MSG;
        RAISE EX_BIZ_EX;
    END;
BEGIN
    FOR R IN (
        SELECT
              TRIM(JT.CRUD_TYPE)                       AS CRUD_TYPE
            , TRIM(JT.DIVISION_ID)                     AS DIVISION_ID
            , TRIM(JT.SCM_SITE_ID)                     AS SCM_SITE_ID
            , (CASE WHEN TRIM(JT.DIVISION_ID) = '40' THEN '-' ELSE TRIM(JT.END_CUSTOMER) END) AS END_CUSTOMER
            , TRIM(JT.SOLDTO_CUSTOMER)                   AS SOLDTO_CUSTOMER
            , TRIM(JT.CITY)                            AS CITY
            , TRIM(JT.COUNTRY)                         AS COUNTRY
            , NVL(TRIM(JT.VMI_YN), 'N')                AS VMI_YN
            , NVL(TRIM(JT.VALID_YN), 'Y')              AS VALID_YN
            /* If sesUserId is null, fallback to LAST_UPDATED_BY from JSON payload. */
            , P_USER_ID                                AS USER_ID
            , TRIM(JT.COMPANY_ID)                      AS COMPANY_ID
            , TRIM(JT.SHIP_PLAN_AUTO)                  AS SHIP_PLAN_AUTO
            -- [E20261006-ASISDELTA] AS-IS L229-230·L242 — Distribution Channel(ATTRIBUTE3)·Inventory days(ATTRIBUTE5) TRIM 후 저장
            , TRIM(JT.DISTRIBUTION_CHANNEL)            AS DISTRIBUTION_CHANNEL
            , TRIM(JT.ATTRIBUTE5)                      AS ATTRIBUTE5
            , JT.HAS_DISTRIBUTION_CHANNEL              AS HAS_DISTRIBUTION_CHANNEL
            , JT.HAS_ATTRIBUTE5                        AS HAS_ATTRIBUTE5
        FROM JSON_TABLE(
            P_DATA,
            '$[*]'
            COLUMNS (
                  CRUD_TYPE           VARCHAR2(10)     PATH '$."CRUD_TYPE"' NULL ON EMPTY NULL ON ERROR
                , DIVISION_ID           VARCHAR2(50)   PATH '$."DIVISION_ID"' NULL ON EMPTY NULL ON ERROR
                , SCM_SITE_ID           VARCHAR2(100)  PATH '$."SCM_SITE_ID"' NULL ON EMPTY NULL ON ERROR
                , END_CUSTOMER          VARCHAR2(200)  PATH '$."END_CUSTOMER"' NULL ON EMPTY NULL ON ERROR
                , SOLDTO_CUSTOMER         VARCHAR2(200)  PATH '$."SOLDTO_CUSTOMER"' NULL ON EMPTY NULL ON ERROR
                , CITY                  VARCHAR2(200)  PATH '$."CITY"' NULL ON EMPTY NULL ON ERROR
                , COUNTRY               VARCHAR2(200)  PATH '$."COUNTRY"' NULL ON EMPTY NULL ON ERROR
                , VMI_YN                VARCHAR2(1)    PATH '$."VMI_YN"' NULL ON EMPTY NULL ON ERROR
                , VALID_YN              VARCHAR2(1)    PATH '$."VALID_YN"' NULL ON EMPTY NULL ON ERROR
                , COMPANY_ID            VARCHAR2(100)  PATH '$."COMPANY_ID"' NULL ON EMPTY NULL ON ERROR
                , SHIP_PLAN_AUTO        VARCHAR2(10)   PATH '$."SHIP_PLAN_AUTO"' NULL ON EMPTY NULL ON ERROR
                -- [E20261006-ASISDELTA] HAS_* = 페이로드에 키가 있는지 (없으면 기존 값 유지 — 아래 UPDATE)
                , DISTRIBUTION_CHANNEL  VARCHAR2(600)  PATH '$."DISTRIBUTION_CHANNEL"' NULL ON EMPTY NULL ON ERROR
                , ATTRIBUTE5            VARCHAR2(600)  PATH '$."ATTRIBUTE5"' NULL ON EMPTY NULL ON ERROR
                , HAS_DISTRIBUTION_CHANNEL NUMBER(1)   EXISTS PATH '$."DISTRIBUTION_CHANNEL"'
                , HAS_ATTRIBUTE5        NUMBER(1)      EXISTS PATH '$."ATTRIBUTE5"'
            )
        ) JT
    ) LOOP
    /*
        IF R.DIVISION_ID IS NULL
           OR R.SCM_SITE_ID IS NULL
           OR R.END_CUSTOMER IS NULL
           OR R.SOLDTO_CUSTOMER IS NULL
           OR R.CITY IS NULL
           OR R.COUNTRY IS NULL
           OR R.SHIP_PLAN_AUTO IS NULL THEN
            RAISE_INVALID('Please check required input values.');
        END IF;
*/
        IF R.DIVISION_ID IS NULL THEN
            RAISE_INVALID('DIVISION_ID IS NULL');
        END IF;
        IF R.SCM_SITE_ID IS NULL THEN
            RAISE_INVALID('SCM_SITE_ID IS NULL');
        END IF;
        IF R.END_CUSTOMER IS NULL THEN
            RAISE_INVALID('END_CUSTOMER IS NULL');
        END IF;
        IF R.SOLDTO_CUSTOMER IS NULL THEN
            RAISE_INVALID('SOLDTO_CUSTOMER IS NULL');
        END IF;
        IF R.CITY IS NULL THEN
            RAISE_INVALID('CITY IS NULL');
        END IF;
        IF R.COUNTRY IS NULL THEN
            RAISE_INVALID('COUNTRY IS NULL');
        END IF;
        IF R.SHIP_PLAN_AUTO IS NULL THEN
            RAISE_INVALID('SHIP_PLAN_AUTO IS NULL');
        END IF;
        IF R.USER_ID IS NULL THEN
            RAISE_INVALID('사용자 ID는 필수입니다.');
        END IF;
        IF R.COMPANY_ID IS NULL THEN
            RAISE_INVALID('COMPANY_ID는 필수입니다.');
        END IF;
        IF R.VALID_YN = 'N' AND R.DIVISION_ID = '40' THEN
            DECLARE
                V_CNT NUMBER;
            BEGIN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM (
                        SELECT 1
                          FROM DM_PLN_SALES_PLAN
                         WHERE DIVISION_ID = R.DIVISION_ID
                           AND SCM_SITE_ID = R.SCM_SITE_ID
                           AND QTY <> 0
                           AND ROWNUM = 1
                        UNION ALL
                        SELECT 1
                          FROM DM_PLN_SALES_PLAN_RESULT
                         WHERE DIVISION_ID = R.DIVISION_ID
                           AND SCM_SITE_ID = R.SCM_SITE_ID
                           AND QTY <> 0
                           AND ROWNUM = 1
                  );
                IF V_CNT > 0 THEN
                    RAISE_INVALID('Sales Plan 데이터가 있어 Active=''N''으로 변경할 수 없습니다. Sales Site: ' || R.SCM_SITE_ID);
                END IF;
            END;
        END IF;
/*
        IF R.DIVISION_ID NOT IN ('40', '42', '44') THEN
            DECLARE
                V_CNT NUMBER;
            BEGIN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM SCM_MST_SSO_DEPT_INFO
                 WHERE VALID_YN = 'Y'
                   AND DEPT_ID = R.DEPT_ID;
                IF V_CNT = 0 THEN
                    RAISE_INVALID('Input value: [' || R.DEPT_ID || '] Please select Team ID from the popup.');
                END IF;
            END;
        END IF;
*/
        IF R.CRUD_TYPE = 'I' THEN
            DECLARE
                V_CNT NUMBER;
            BEGIN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM SCM_MST_SITE
                 WHERE DIVISION_ID = R.DIVISION_ID
                   --AND SCM_SITE_ID = R.SCM_SITE_ID;
                   AND UPPER(SCM_SITE_ID) = UPPER(R.SCM_SITE_ID);              -- 2026.10.08 POJ
                IF V_CNT > 0 THEN
                    RAISE_INVALID('이미 존재하는 Site입니다. [' || R.SCM_SITE_ID || ']');
                END IF;
            END;
        END IF;
        IF R.CRUD_TYPE = 'M' AND R.VALID_YN = 'N' THEN
            UPDATE SCM_MST_SITE_CUSTOMER
               SET VALID_YN         = 'N'
                 , REP_YN           = 'N'
                 , LAST_UPDATED_BY  = R.USER_ID
                 , LAST_UPDATE_DATE = SYSDATE
             WHERE DIVISION_ID = R.DIVISION_ID
               --AND SCM_SITE_ID = R.SCM_SITE_ID;
               AND UPPER(SCM_SITE_ID) = UPPER(R.SCM_SITE_ID);              -- 2026.10.08 POJ
-- [E20260928-D4HIST] AS-IS L349 파리티 — 공용 CUSTOMER_HIST 대상 수집 (호출은 COMMIT 후)
                -- 2026.10.08 POJ 거래처 이력 대상 — 거래처 테이블에 저장된 철자로 넘김(공용 이력 프로시저는 철자 그대로 비교) (START)
                --V_CH.DIVISION_ID := R.DIVISION_ID; V_CH.SCM_SITE_ID := R.SCM_SITE_ID;
                SELECT NVL(MAX(XA.SCM_SITE_ID), R.SCM_SITE_ID)
                  INTO V_CUST_SITE_ID
                  FROM SCM_MST_SITE_CUSTOMER XA
                 WHERE XA.DIVISION_ID        = R.DIVISION_ID
                   AND UPPER(XA.SCM_SITE_ID) = UPPER(R.SCM_SITE_ID);
                V_CH.DIVISION_ID := R.DIVISION_ID; V_CH.SCM_SITE_ID := V_CUST_SITE_ID;
                -- 2026.10.08 POJ 거래처 이력 대상 — 거래처 테이블에 저장된 철자로 넘김(공용 이력 프로시저는 철자 그대로 비교) (END)
                V_CH.SOLDTO_CODE := 'ALL'; V_CH.SHIPTO_CODE := 'ALL'; V_CH.REP_YN := 'N';
                V_CH.CREATED_BY := R.USER_ID; V_CH.VALID_YN := R.VALID_YN;
                V_CUST_HIST.EXTEND; V_CUST_HIST(V_CUST_HIST.COUNT) := V_CH;
        END IF;
-- [E20260928-D4HIST] 구 주석 PR_DM_MST_SITE_HIST(입력값 인자·미존재 필드 참조) 제거 → 저장 DML 직후 P_PR_DM_MST_SITE_HIST 로 행 복사
                UPDATE SCM_MST_SITE
                     SET VMI_YN = R.VMI_YN
                         , VALID_YN = R.VALID_YN
                         , COMPANY_ID = R.COMPANY_ID
                         , LAST_UPDATED_BY = R.USER_ID
                         , LAST_UPDATE_DATE = SYSDATE
                         , ATTRIBUTE2 = R.SHIP_PLAN_AUTO
                         -- [E20261006-ASISDELTA] AS-IS L433-434 — attribute3/attribute5 저장 (키 없는 페이로드는 기존 값 유지)
                         , ATTRIBUTE3 = CASE WHEN R.HAS_DISTRIBUTION_CHANNEL = 1 THEN R.DISTRIBUTION_CHANNEL ELSE ATTRIBUTE3 END
                         , ATTRIBUTE5 = CASE WHEN R.HAS_ATTRIBUTE5 = 1 THEN R.ATTRIBUTE5 ELSE ATTRIBUTE5 END
                 WHERE DIVISION_ID = R.DIVISION_ID
                     AND SCM_SITE_ID = R.SCM_SITE_ID;
                IF SQL%ROWCOUNT = 0 THEN
                        INSERT INTO SCM_MST_SITE (
                                    DIVISION_ID
                                , SCM_SITE_ID
                                , SITE_DESCRIPTION
                                , SITE_TYPE
                                , END_CUSTOMER
                                , SOLDTO_CUSTOMER
                                , CITY
                                , COUNTRY
                                , VMI_YN
                                , VALID_YN
                                , NEW_YN
                                , COMPANY_ID
                                , CREATED_BY
                                , CREATION_DATE
                                , LAST_UPDATED_BY
                                , LAST_UPDATE_DATE
                                , ATTRIBUTE2
                                -- [E20261006-ASISDELTA] AS-IS L457-458
                                , ATTRIBUTE3
                                , ATTRIBUTE5
                        )
                        VALUES (
                                    R.DIVISION_ID
                                , R.SCM_SITE_ID
                                , R.SCM_SITE_ID
                                , 'SALES'
                                , R.END_CUSTOMER
                                , R.SOLDTO_CUSTOMER
                                , R.CITY
                                , R.COUNTRY
                                , R.VMI_YN
                                , R.VALID_YN
                                , 'Y'
                                , R.COMPANY_ID
                                , R.USER_ID
                                , SYSDATE
                                , R.USER_ID
                                , SYSDATE
                                , R.SHIP_PLAN_AUTO
                                -- [E20261006-ASISDELTA] AS-IS L479-480
                                , R.DISTRIBUTION_CHANNEL
                                , R.ATTRIBUTE5
                        );
                END IF;
                V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
            -- [E20260928-D4HIST] AS-IS L367/L546 파리티 — Site 이력 (저장 후 행 복사)
            P_PR_DM_MST_SITE_HIST(R.DIVISION_ID, R.SCM_SITE_ID);
    END LOOP;
    COMMIT;
      -- [E20260928-D4HIST] 공용 CUSTOMER_HIST — 저장 COMMIT 이후 호출 (AS-IS 이력 파리티)
      FOR I IN 1 .. V_CUST_HIST.COUNT LOOP
          PR_DM_MST_SITE_CUSTOMER_HIST(
                V_CUST_HIST(I).DIVISION_ID
              , V_CUST_HIST(I).SCM_SITE_ID
              , V_CUST_HIST(I).SOLDTO_CODE
              , V_CUST_HIST(I).SHIPTO_CODE
              , V_CUST_HIST(I).REP_YN
              , V_CUST_HIST(I).CREATED_BY
              , V_CUST_HIST(I).VALID_YN
          );
      END LOOP;
    OPEN O_RESULT_CURSOR FOR
         SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT FROM DUAL;
EXCEPTION
    WHEN EX_BIZ_EX THEN
        ROLLBACK;
        OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE, V_ERR_MSG AS MSG, TO_CHAR(0) AS EVENT FROM DUAL;
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_ERR_MSG    := SQLERRM;
        RAISE_APPLICATION_ERROR(-20001,
        '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
        ' / SQLERRM=' || V_ERR_MSG ||
        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
        ' / PARAMS=' || '-' );
END P_DMF0004_SAVE_SALES_SITE_DATA;