PROCEDURE P_DMF0004_SAVE_SALES_SITE_CUSTOMER_DATA (
    P_DATA      IN  CLOB,
    P_USER_ID   IN  VARCHAR2,
    O_RESULT_CURSOR    OUT SYS_REFCURSOR
) IS
    -- 2026.10.08 POJ 사이트·국가 코드를 대소문자 무시로 비교(AS-IS 와 같은 비교 규칙) — 같은 거래처가 철자만 다른 행으로 생기지 않도록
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
    V_DUP_SCM_SITE_ID VARCHAR2(200);
    PROCEDURE RAISE_INVALID(P_MSG IN VARCHAR2) IS
    BEGIN
        V_ERR_MSG     := P_MSG;
        RAISE EX_BIZ_EX;
    END;
BEGIN
    FOR R IN (
        SELECT
              TRIM(JT.CRUD_TYPE)         AS CRUD_TYPE
            , TRIM(JT.DIVISION_ID)         AS DIVISION_ID
            , TRIM(JT.SCM_SITE_ID)         AS SCM_SITE_ID
            , TRIM(JT.SOLDTO_CODE)         AS SOLDTO_CODE
            , TRIM(JT.SHIPTO_CODE)         AS SHIPTO_CODE
            , TRIM(JT.REP_YN)              AS REP_YN
            , NVL(TRIM(JT.VALID_YN), 'Y')  AS VALID_YN
            , P_USER_ID                    AS CREATED_BY
        FROM JSON_TABLE(
            P_DATA,
            '$[*]'
            COLUMNS (
                  CRUD_TYPE          VARCHAR2(20)   PATH '$."CRUD_TYPE"'
                , DIVISION_ID          VARCHAR2(50)   PATH '$."DIVISION_ID"'
                , SCM_SITE_ID          VARCHAR2(100)  PATH '$."SCM_SITE_ID"'
                , SOLDTO_CODE          VARCHAR2(100)  PATH '$."SOLDTO_CODE"'
                , SHIPTO_CODE          VARCHAR2(100)  PATH '$."SHIPTO_CODE"'
                , REP_YN               VARCHAR2(1)    PATH '$."REP_YN"'
                , VALID_YN             VARCHAR2(1)    PATH '$."VALID_YN"'
            )
        ) JT
    ) LOOP
        /* HISTORY INSERT (요청 기능 반영) */
        -- [E20260928-D4HIST] AS-IS L166/L457 파리티 — 공용 CUSTOMER_HIST 대상 수집 (호출은 COMMIT 후)
          V_CH.DIVISION_ID := R.DIVISION_ID; V_CH.SCM_SITE_ID := R.SCM_SITE_ID;
          V_CH.SOLDTO_CODE := R.SOLDTO_CODE; V_CH.SHIPTO_CODE := R.SHIPTO_CODE; V_CH.REP_YN := R.REP_YN;
          V_CH.CREATED_BY := R.CREATED_BY; V_CH.VALID_YN := R.VALID_YN;
          V_CUST_HIST.EXTEND; V_CUST_HIST(V_CUST_HIST.COUNT) := V_CH;
        /* 필수값 검증 */
        IF R.DIVISION_ID IS NULL OR R.SCM_SITE_ID IS NULL OR R.SOLDTO_CODE IS NULL
           OR R.SHIPTO_CODE IS NULL OR R.REP_YN IS NULL
           OR R.DIVISION_ID = '' OR R.SCM_SITE_ID = '' OR R.SOLDTO_CODE = ''
           OR R.SHIPTO_CODE = '' OR R.REP_YN = '' THEN
            RAISE_INVALID('입력값을 확인하세요.');
        END IF;
        /* SOLDTO/SHIPTO 유효성 검증 */
        DECLARE
            V_CNT NUMBER;
        BEGIN
            SELECT COUNT(*)
              INTO V_CNT
              FROM SCM_MST_CUSTOMER
             WHERE DIVISION_ID = R.DIVISION_ID
               AND SHIPTO_CODE = R.SHIPTO_CODE
               AND SOLDTO_CODE = R.SOLDTO_CODE;
            IF V_CNT = 0 THEN
                RAISE_INVALID('Invalid soldto - shipto mapping' || CHR(10) ||
                              'Ship-To Code: ' || TRIM(R.SHIPTO_CODE) || CHR(10) ||
                              'Sold-To Code: ' || TRIM(R.SOLDTO_CODE));
            END IF;
            SELECT COUNT(*)
              INTO V_CNT
              FROM SCM_MST_CUSTOMER
             WHERE DIVISION_ID = R.DIVISION_ID
               AND SHIPTO_CODE = R.SHIPTO_CODE
               AND SOLDTO_CODE = R.SOLDTO_CODE
               AND VALID_YN = 'N'
               AND R.VALID_YN = 'Y';
            IF V_CNT > 0 THEN
                RAISE_INVALID('MDM에서 사용 중지되었습니다.' || CHR(10) ||
                              'Ship-To Code: ' || TRIM(R.SHIPTO_CODE) || CHR(10) ||
                              'Sold-To Code: ' || TRIM(R.SOLDTO_CODE));
            END IF;
        END;
        /* REP_YN='Y' 인 경우 대표코드 사용 불가 여부 확인 (NERP_CONV_MASTER 체크) */
        IF R.REP_YN = 'Y' THEN
            DECLARE
                V_CNT NUMBER;
            BEGIN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM (
                        SELECT A.SHIPTO_CODE, A.SOLDTO_CODE
                          FROM SCM_MST_CUSTOMER A
                         WHERE A.DIVISION_ID = R.DIVISION_ID
                           AND A.SHIPTO_CODE = R.SHIPTO_CODE
                           AND A.SOLDTO_CODE = R.SOLDTO_CODE
                       ) A
                  JOIN (
                        SELECT OLD_VALUE1
                          FROM NERP_CONV_MASTER
                         WHERE CODETYPE = 'END_CUSTOMER_ID'
                       ) B
                    ON (A.SOLDTO_CODE = B.OLD_VALUE1 OR A.SHIPTO_CODE = B.OLD_VALUE1);
                IF V_CNT > 0 THEN
                    RAISE_INVALID('구버전 soldto_code를 대표코드로 선택할 수 없습니다.');
                END IF;
            END;
        END IF;
        /* 존재하면 UPDATE, 없으면 INSERT */
        DECLARE
            V_EXISTS NUMBER;
            V_CNT    NUMBER;
            V_NEW_SOLDTO VARCHAR2(100);
            V_NEW_SHIPTO VARCHAR2(100);
        BEGIN
            SELECT COUNT(*)
              INTO V_EXISTS
              FROM SCM_MST_SITE_CUSTOMER A
              JOIN SCM_MST_SITE C
                ON C.DIVISION_ID = A.DIVISION_ID
               --AND C.SCM_SITE_ID = A.SCM_SITE_ID
               AND UPPER(C.SCM_SITE_ID) = UPPER(A.SCM_SITE_ID)             -- 2026.10.08 POJ
             WHERE A.DIVISION_ID = R.DIVISION_ID
               --AND A.SCM_SITE_ID = R.SCM_SITE_ID
               AND UPPER(A.SCM_SITE_ID) = UPPER(R.SCM_SITE_ID)             -- 2026.10.08 POJ
               AND A.SOLDTO_CODE = R.SOLDTO_CODE
               AND A.SHIPTO_CODE = R.SHIPTO_CODE
               AND C.SITE_TYPE = 'SALES';
            --   차단 : 신규 행 등록, Active N → Y 변경
            --   허용 : Active Y 행 수정, Active Y → N 변경
            IF R.VALID_YN = 'Y' THEN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM SCM_MST_SITE_CUSTOMER A
                 WHERE A.DIVISION_ID = R.DIVISION_ID
                   --AND A.SCM_SITE_ID = R.SCM_SITE_ID
                   AND UPPER(A.SCM_SITE_ID) = UPPER(R.SCM_SITE_ID)             -- 2026.10.08 POJ
                   AND A.SOLDTO_CODE = R.SOLDTO_CODE
                   AND A.SHIPTO_CODE = R.SHIPTO_CODE
                   AND A.VALID_YN    = 'Y';
                IF V_CNT = 0 THEN
                    SELECT COUNT(*)
                         , NVL(MAX(CASE WHEN B.OLD_VALUE1 = R.SOLDTO_CODE THEN B.NEW_VALUE1 END), '/')
                         , NVL(MAX(CASE WHEN B.OLD_VALUE1 = R.SHIPTO_CODE THEN B.NEW_VALUE1 END), '/')
                      INTO V_CNT
                         , V_NEW_SOLDTO
                         , V_NEW_SHIPTO
                      FROM NERP_CONV_MASTER B
                     WHERE B.CODETYPE   = 'END_CUSTOMER_ID'
                       AND B.OLD_VALUE1 IN ( R.SOLDTO_CODE, R.SHIPTO_CODE );
                    IF V_CNT > 0 THEN
                        RAISE_INVALID('구코드 Sold-To / Ship-To 는 새로 등록할 수 없습니다. 신코드로 등록하세요.' || CHR(10) ||
                                      'Sold-To Code : ' || TRIM(R.SOLDTO_CODE) || ' (신코드 ' || V_NEW_SOLDTO || ')' || CHR(10) ||
                                      'Ship-To Code : ' || TRIM(R.SHIPTO_CODE) || ' (신코드 ' || V_NEW_SHIPTO || ')');
                    END IF;
                END IF;
            END IF;
            IF V_EXISTS > 0 THEN
                IF R.REP_YN = 'Y' THEN
                    UPDATE SCM_MST_SITE_CUSTOMER
                       SET REP_YN = 'N'
                     WHERE DIVISION_ID = R.DIVISION_ID
                       --AND SCM_SITE_ID = R.SCM_SITE_ID;
                       AND UPPER(SCM_SITE_ID) = UPPER(R.SCM_SITE_ID);              -- 2026.10.08 POJ
                END IF;
                UPDATE SCM_MST_SITE_CUSTOMER
                   SET REP_YN           = R.REP_YN
                     , VALID_YN         = R.VALID_YN
                     , LAST_UPDATED_BY  = R.CREATED_BY
                     , LAST_UPDATE_DATE = SYSDATE
                 WHERE DIVISION_ID = R.DIVISION_ID
                   --AND SCM_SITE_ID = R.SCM_SITE_ID
                   AND UPPER(SCM_SITE_ID) = UPPER(R.SCM_SITE_ID)               -- 2026.10.08 POJ
                   AND SOLDTO_CODE = R.SOLDTO_CODE
                   AND SHIPTO_CODE = R.SHIPTO_CODE;
                   V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
            ELSE
                /* 신규 INSERT 시 국가코드 검증 */
                IF LENGTH(R.SHIPTO_CODE) > 4 THEN
                    SELECT COUNT(*)
                      INTO V_CNT
                      FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                     WHERE LOOKUP_TYPE = 'SALES_SITE_ID_ADDTION'
                       --AND SEGMENT1 = R.SCM_SITE_ID
                       AND UPPER(SEGMENT1) = UPPER(R.SCM_SITE_ID)                  -- 2026.10.08 POJ
                       AND VALID_YN = 'Y';
                    IF V_CNT = 0 THEN
                        SELECT COUNT(*)
                          INTO V_CNT
                          FROM SCM_MST_SITE
                         WHERE DIVISION_ID = R.DIVISION_ID
                           --AND SCM_SITE_ID = R.SCM_SITE_ID
                           AND UPPER(SCM_SITE_ID) = UPPER(R.SCM_SITE_ID)               -- 2026.10.08 POJ
                           --AND COUNTRY = SUBSTR(R.SHIPTO_CODE, 1, 2)
                           AND UPPER(COUNTRY) = UPPER(SUBSTR(R.SHIPTO_CODE, 1, 2))     -- 2026.10.08 POJ
                           AND VALID_YN = 'Y';
                        IF V_CNT = 0 THEN
                            RAISE_INVALID('Sales Site의 국가와 등록하려는 Shipto Code의 국가 코드가 다릅니다.' || CHR(10) ||
                                          'Div : ' || TRIM(R.DIVISION_ID) || CHR(10) ||
                                          'Sales Site : ' || TRIM(R.SCM_SITE_ID) || CHR(10) ||
                                          'Shipto Code : ' || TRIM(R.SHIPTO_CODE));
                        END IF;
                    END IF;
                END IF;
                INSERT INTO SCM_MST_SITE_CUSTOMER (
                      DIVISION_ID, SCM_SITE_ID, SOLDTO_CODE, SHIPTO_CODE
                    , REP_YN, VALID_YN, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
                ) VALUES (
                      R.DIVISION_ID, R.SCM_SITE_ID, R.SOLDTO_CODE, R.SHIPTO_CODE
                    , R.REP_YN, R.VALID_YN, R.CREATED_BY, SYSDATE, R.CREATED_BY, SYSDATE
                );
                V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
            END IF;
        END;
        /* 중복 SHIPTO/SOLDTO(VALID_YN='Y') 검증 */
        IF R.VALID_YN = 'Y' THEN
            DECLARE
                V_CNT NUMBER;
            BEGIN
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM (
                        SELECT A.DIVISION_ID, A.SHIPTO_CODE, A.SOLDTO_CODE
                          FROM SCM_MST_SITE_CUSTOMER A
                          JOIN SCM_MST_SITE C
                            ON C.DIVISION_ID = A.DIVISION_ID
                           --AND C.SCM_SITE_ID = A.SCM_SITE_ID
                           AND UPPER(C.SCM_SITE_ID) = UPPER(A.SCM_SITE_ID)             -- 2026.10.08 POJ
                         WHERE A.DIVISION_ID = R.DIVISION_ID
                           AND A.SHIPTO_CODE = R.SHIPTO_CODE
                           AND A.SOLDTO_CODE = R.SOLDTO_CODE
                           AND A.VALID_YN = 'Y'
                           AND C.SITE_TYPE = 'SALES'
                         GROUP BY A.DIVISION_ID, A.SHIPTO_CODE, A.SOLDTO_CODE
                        HAVING COUNT(*) > 1
                  );
                IF V_CNT > 0 THEN
                    SELECT A.SCM_SITE_ID
                      INTO V_DUP_SCM_SITE_ID
                      FROM SCM_MST_SITE_CUSTOMER A
                      JOIN SCM_MST_SITE C
                        ON C.DIVISION_ID = A.DIVISION_ID
                       --AND C.SCM_SITE_ID = A.SCM_SITE_ID
                       AND UPPER(C.SCM_SITE_ID) = UPPER(A.SCM_SITE_ID)             -- 2026.10.08 POJ
                     WHERE A.DIVISION_ID = R.DIVISION_ID
                       AND A.SHIPTO_CODE = R.SHIPTO_CODE
                       AND A.SOLDTO_CODE = R.SOLDTO_CODE
                       --AND A.SCM_SITE_ID <> R.SCM_SITE_ID
                       AND UPPER(A.SCM_SITE_ID) <> UPPER(R.SCM_SITE_ID)            -- 2026.10.08 POJ
                       AND A.VALID_YN = 'Y'
                       AND C.SITE_TYPE = 'SALES'
                       AND ROWNUM = 1;
                    RAISE_INVALID(V_DUP_SCM_SITE_ID || ' Sales Site 에서 '
                                  || R.SHIPTO_CODE || 'Ship-To Code가 이미 사용중입니다.');
                END IF;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    NULL;
            END;
        END IF;
        /* REP_YN 중복 검증 */
        DECLARE
            V_CNT NUMBER;
        BEGIN
            SELECT COUNT(*)
              INTO V_CNT
              FROM (
                    --SELECT A.DIVISION_ID, A.SCM_SITE_ID
                    SELECT A.DIVISION_ID, UPPER(A.SCM_SITE_ID)                  -- 2026.10.08 POJ
                      FROM SCM_MST_SITE_CUSTOMER A
                      JOIN SCM_MST_SITE C
                        ON C.DIVISION_ID = A.DIVISION_ID
                       --AND C.SCM_SITE_ID = A.SCM_SITE_ID
                       AND UPPER(C.SCM_SITE_ID) = UPPER(A.SCM_SITE_ID)             -- 2026.10.08 POJ
                     WHERE A.DIVISION_ID = R.DIVISION_ID
                       --AND A.SCM_SITE_ID = R.SCM_SITE_ID
                       AND UPPER(A.SCM_SITE_ID) = UPPER(R.SCM_SITE_ID)             -- 2026.10.08 POJ
                       AND A.REP_YN = 'Y'
                       AND C.SITE_TYPE = 'SALES'
                     --GROUP BY A.DIVISION_ID, A.SCM_SITE_ID
                     GROUP BY A.DIVISION_ID, UPPER(A.SCM_SITE_ID)                -- 2026.10.08 POJ
                    HAVING COUNT(*) > 1
              );
            IF V_CNT > 0 THEN
                RAISE_INVALID(V_DUP_SCM_SITE_ID ||' Sales Site 에서 Rep값 설정이 중복되었습니다.');
            END IF;
        END;
        /* 일반 SALES SITE의 SOLD-TO 건수 제한 검증(예외 LOOKUP 제외, NERP 신규코드 제외) */
        DECLARE
            V_ALLOW_MULTI NUMBER;
            V_ROWNUM_MAX  NUMBER;
        BEGIN
            SELECT COUNT(*)
              INTO V_ALLOW_MULTI
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE LOOKUP_TYPE = 'SALES_SITE_ID_ADDTION'
               --AND SEGMENT1 = R.SCM_SITE_ID
               AND UPPER(SEGMENT1) = UPPER(R.SCM_SITE_ID)                  -- 2026.10.08 POJ
               AND VALID_YN = 'Y';
            IF V_ALLOW_MULTI = 0 THEN
                SELECT NVL(MAX(RN), 0)
                  INTO V_ROWNUM_MAX
                  FROM (
                        SELECT ROW_NUMBER() OVER (ORDER BY A.DIVISION_ID) RN
                                                    FROM SCM_MST_SITE_CUSTOMER A
                                                         , NERP_CONV_MASTER B
                         WHERE A.DIVISION_ID = R.DIVISION_ID
                           --AND A.SCM_SITE_ID = R.SCM_SITE_ID
                           AND UPPER(A.SCM_SITE_ID) = UPPER(R.SCM_SITE_ID)             -- 2026.10.08 POJ
                           AND A.VALID_YN = 'Y'
                                                     AND A.SOLDTO_CODE = B.OLD_VALUE1(+)
                                                     AND B.CODETYPE(+) = 'END_CUSTOMER_ID'
                         --GROUP BY A.DIVISION_ID, A.SCM_SITE_ID, NVL(B.NEW_VALUE1, A.SOLDTO_CODE)
                         GROUP BY A.DIVISION_ID, UPPER(A.SCM_SITE_ID), NVL(B.NEW_VALUE1, A.SOLDTO_CODE) -- 2026.10.08 POJ
                  );
                IF V_ROWNUM_MAX > 1 THEN
                    RAISE_INVALID('하나의 Sales Site에 2개 이상의 Sold-To는 등록할 수 없습니다. Sold-To Code: ' || TRIM(R.SOLDTO_CODE));
                END IF;
            END IF;
        END;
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
END P_DMF0004_SAVE_SALES_SITE_CUSTOMER_DATA;