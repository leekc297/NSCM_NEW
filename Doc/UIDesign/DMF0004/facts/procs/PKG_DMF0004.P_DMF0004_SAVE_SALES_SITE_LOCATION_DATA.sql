PROCEDURE P_DMF0004_SAVE_SALES_SITE_LOCATION_DATA (
      P_DATA      IN  CLOB
    , P_USER_ID   IN  VARCHAR2
    , O_RESULT_CURSOR    OUT SYS_REFCURSOR
) IS
    EX_BIZ_EX       EXCEPTION;
    V_ERR_MSG       VARCHAR2(4000);
    V_ROW_CNT	      NUMBER := 0;
    V_SQL_CODE      VARCHAR2(100 CHAR);
    PROCEDURE RAISE_INVALID(P_MSG IN VARCHAR2) IS
    BEGIN
        V_ERR_MSG     := P_MSG;
        RAISE EX_BIZ_EX;
    END;
BEGIN
        FOR R IN (
                SELECT
                            TRIM(JT.CRUD_TYPE)               AS CRUD_TYPE
                        , JT.LOCATION_SEQ                  AS LOCATION_SEQ
                        , TRIM(JT.DIVISION_ID)             AS DIVISION_ID
                        , TRIM(JT.LOCATION_CODE)           AS LOCATION_CODE
                        , TRIM(JT.LOCATION_DESCRIPTION)    AS LOCATION_DESCRIPTION
                        , TRIM(JT.SCM_SITE_ID)             AS SCM_SITE_ID
                        , TRIM(JT.PLANT_ID)                AS PLANT_ID
                        , TRIM(JT.LOCATION_CODE)           AS STORAGE_ID
                        , NVL(TRIM(JT.VALID_YN), 'Y')      AS VALID_YN
                        , P_USER_ID                        AS CREATED_BY
                FROM JSON_TABLE(
                        P_DATA
                    , '$[*]'
                    COLUMNS(
                                CRUD_TYPE              VARCHAR2(10)   PATH '$."CRUD_TYPE"'
                            , LOCATION_SEQ           NUMBER         PATH '$."LOCATION_SEQ"'
                            , DIVISION_ID            VARCHAR2(50)   PATH '$."DIVISION_ID"'
                            , LOCATION_CODE          VARCHAR2(100)  PATH '$."LOCATION_CODE"'
                            , LOCATION_DESCRIPTION   VARCHAR2(400)  PATH '$."LOCATION_DESCRIPTION"'
                            , SCM_SITE_ID            VARCHAR2(100)  PATH '$."SCM_SITE_ID"'
                            , PLANT_ID               VARCHAR2(100)  PATH '$."PLANT_ID"'
                            , VALID_YN               VARCHAR2(1)    PATH '$."VALID_YN"'
                    )
                ) JT
        ) LOOP
        DECLARE
            V_LOCATION_SEQ   NUMBER;
            V_S_SITE_ID      VARCHAR2(100);
            V_CNT            NUMBER;
        BEGIN
                        /* 필수값 검증 */
            IF R.DIVISION_ID IS NULL THEN RAISE_INVALID('DIVISION_ID IS NULL'); END IF;
            IF R.LOCATION_CODE IS NULL THEN RAISE_INVALID('LOCATION_CODE IS NULL'); END IF;
            IF R.SCM_SITE_ID IS NULL THEN RAISE_INVALID('SCM_SITE_ID IS NULL'); END IF;
            IF R.PLANT_ID IS NULL THEN RAISE_INVALID('PLANT_ID IS NULL'); END IF;
            IF R.STORAGE_ID IS NULL THEN RAISE_INVALID('STORAGE_ID IS NULL'); END IF;
                        /* LOCATION_SEQ 채번 */
            V_LOCATION_SEQ := NVL(R.LOCATION_SEQ, SEQ1_SCM_MST_LOCATION.NEXTVAL);
                        /* [C20200224-000354] SLOC MASTER 유효성 확인 */
                        /* 변환 규칙: STORAGE_ID = LOCATION_CODE 사용 */
            SELECT COUNT(*)
                            INTO V_CNT
                            FROM SCM_MST_SLOC A
                         WHERE A.VALID_YN = 'Y'
                             AND A.DIVISION_ID = R.DIVISION_ID
                             AND A.PLANT_ID = R.PLANT_ID
                             AND A.STORAGE_ID = R.LOCATION_CODE;
            IF V_CNT = 0 THEN
                RAISE_INVALID('storage id : ' || R.LOCATION_CODE || ' 은(는) 존재하지 않는 Storage 입니다.');
            END IF;
                        /* 20181019 중복 VALIDATION */
            BEGIN
                SELECT A.SCM_SITE_ID
                  INTO V_S_SITE_ID
                  FROM SCM_MST_LOCATION A
                  JOIN SCM_MST_SITE B
                    ON B.DIVISION_ID = A.DIVISION_ID
                   AND B.SCM_SITE_ID = R.SCM_SITE_ID
                                     AND B.SITE_TYPE = 'SALES'
                                     AND A.VALID_YN = 'Y'
                 WHERE A.DIVISION_ID = R.DIVISION_ID
                                     AND A.PLANT_ID = R.PLANT_ID
                                     AND A.STORAGE_ID = R.STORAGE_ID
                   AND A.SCM_SITE_ID <> R.SCM_SITE_ID
                   AND ROWNUM = 1;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    V_S_SITE_ID := NULL;
            END;
            IF V_S_SITE_ID IS NOT NULL THEN
                RAISE_INVALID(
                    'storage id : ' || R.STORAGE_ID || ' 은(는) ' || V_S_SITE_ID || ' 에서 이미 사용중입니다.'
                );
            END IF;
                        -- [E20260928-D4HIST] AS-IS L222/L305 파리티 — SLOC 이력 (PKG 합류 멤버, 인자 AS-IS 1:1)
                        P_PR_DM_MST_SITE_SLOC_MAPPING_HIST(
                                    V_LOCATION_SEQ
                                , R.DIVISION_ID
                                , R.LOCATION_CODE
                                , R.LOCATION_DESCRIPTION
                                , R.SCM_SITE_ID
                                , R.PLANT_ID
                                , '***'
                                , '***'
                                , R.STORAGE_ID
                                , NULL
                                , R.VALID_YN
                                , R.CREATED_BY
                        );
                        /* UPSERT */
            UPDATE SCM_MST_LOCATION
               SET LOCATION_DESCRIPTION = R.LOCATION_DESCRIPTION
                 , SCM_SITE_ID = R.SCM_SITE_ID
                 , PLANT_ID = R.PLANT_ID
                 , FACTORY_ID = '***'
                 , OPERATION_ID = '***'
                 , STORAGE_ID = R.STORAGE_ID
                 , VALID_YN = R.VALID_YN
                 , LAST_UPDATED_BY = R.CREATED_BY
                 , LAST_UPDATE_DATE = SYSDATE
             WHERE LOCATION_SEQ = V_LOCATION_SEQ
               AND DIVISION_ID = R.DIVISION_ID
               AND LOCATION_CODE = R.LOCATION_CODE;
            IF SQL%ROWCOUNT = 0 THEN
                INSERT INTO SCM_MST_LOCATION (
                      LOCATION_SEQ
                    , DIVISION_ID
                    , LOCATION_CODE
                    , LOCATION_DESCRIPTION
                    , SCM_SITE_ID
                    , PLANT_ID
                    , FACTORY_ID
                    , OPERATION_ID
                    , STORAGE_ID
                    , VALID_YN
                    , CREATED_BY
                    , CREATION_DATE
                    , LAST_UPDATED_BY
                    , LAST_UPDATE_DATE
                )
                VALUES (
                      V_LOCATION_SEQ
                    , R.DIVISION_ID
                    , R.LOCATION_CODE
                    , R.LOCATION_DESCRIPTION
                    , R.SCM_SITE_ID
                    , R.PLANT_ID
                    , '***'
                    , '***'
                    , R.STORAGE_ID
                    , R.VALID_YN
                    , R.CREATED_BY
                    , SYSDATE
                    , R.CREATED_BY
                    , SYSDATE
                );
            END IF;
            V_ROW_CNT := V_ROW_CNT + 1;
        END;
    END LOOP;
    COMMIT;
    OPEN O_RESULT_CURSOR FOR
         SELECT
               '0' AS CODE
             , 'SUCCESS' AS MSG
             , TO_CHAR(V_ROW_CNT) AS EVENT
         FROM DUAL;
EXCEPTION
    WHEN EX_BIZ_EX THEN
        ROLLBACK;
        OPEN O_RESULT_CURSOR FOR
             SELECT
                   '-1' AS CODE
                 , V_ERR_MSG AS MSG
                 , TO_CHAR(0) AS EVENT
             FROM DUAL;
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_ERR_MSG    := SQLERRM;
        RAISE_APPLICATION_ERROR(-20001,
        '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
        ' / SQLERRM=' || V_ERR_MSG ||
        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
        ' / PARAMS=' || '-' );
END P_DMF0004_SAVE_SALES_SITE_LOCATION_DATA;