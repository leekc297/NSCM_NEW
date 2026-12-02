PROCEDURE P_DMF0004_SAVE_SALES_SITE_BUCKET_DATA (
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
              CRUD_TYPE
            , DIVISION_ID
            , SCM_SITE_ID
            , INCOTERMS
            , DAY_CODE AS YYYYMMDD
            , CASE
                  WHEN UPPER(BUCKET_PER) = 'Y' THEN 'Y'
                  ELSE 'N'
              END AS BUCKET_PER
            , CONVERSION_TYPE
            , CREATED_BY
                FROM (
                        SELECT
                                    TRIM(JT.CRUD_TYPE)          AS CRUD_TYPE
                                , TRIM(JT.DIVISION_ID)        AS DIVISION_ID
                                , TRIM(JT.SCM_SITE_ID)        AS SCM_SITE_ID
                                , TRIM(JT.INCOTERMS)          AS INCOTERMS
                                , NVL(TRIM(JT.D_MON), 'N')    AS D_MON
                                , NVL(TRIM(JT.D_TUE), 'N')    AS D_TUE
                                , NVL(TRIM(JT.D_WED), 'N')    AS D_WED
                                , NVL(TRIM(JT.D_THU), 'N')    AS D_THU
                                , NVL(TRIM(JT.D_FRI), 'N')    AS D_FRI
                                , NVL(TRIM(JT.D_SAT), 'N')    AS D_SAT
                                , NVL(TRIM(JT.D_SUN), 'N')    AS D_SUN
                                , 'WTOD'                      AS CONVERSION_TYPE
                                , P_USER_ID                   AS CREATED_BY
                        FROM JSON_TABLE(
                                P_DATA
                            , '$[*]'
                            COLUMNS(
                                        CRUD_TYPE   VARCHAR2(10)   PATH '$."CRUD_TYPE"'
                                    , DIVISION_ID VARCHAR2(50)   PATH '$."DIVISION_ID"'
                                    , SCM_SITE_ID VARCHAR2(100)  PATH '$."SCM_SITE_ID"'
                                    , INCOTERMS   VARCHAR2(50)   PATH '$."INCOTERMS"'
                                    , D_MON       VARCHAR2(2)    PATH '$."D_MON"' NULL ON ERROR
                                    , D_TUE       VARCHAR2(2)    PATH '$."D_TUE"' NULL ON ERROR
                                    , D_WED       VARCHAR2(2)    PATH '$."D_WED"' NULL ON ERROR
                                    , D_THU       VARCHAR2(2)    PATH '$."D_THU"' NULL ON ERROR
                                    , D_FRI       VARCHAR2(2)    PATH '$."D_FRI"' NULL ON ERROR
                                    , D_SAT       VARCHAR2(2)    PATH '$."D_SAT"' NULL ON ERROR
                                    , D_SUN       VARCHAR2(2)    PATH '$."D_SUN"' NULL ON ERROR
                            )
                        ) JT
                ) J
        UNPIVOT(
            BUCKET_PER FOR DAY_CODE IN (
                  D_MON AS 'MON'
                , D_TUE AS 'TUE'
                , D_WED AS 'WED'
                , D_THU AS 'THU'
                , D_FRI AS 'FRI'
                , D_SAT AS 'SAT'
                , D_SUN AS 'SUN'
            )
        )
    ) LOOP
        IF R.DIVISION_ID IS NULL THEN RAISE_INVALID('DIVISION_ID IS NULL'); END IF;
        IF R.SCM_SITE_ID IS NULL THEN RAISE_INVALID('SCM_SITE_ID IS NULL'); END IF;
        IF R.INCOTERMS IS NULL THEN RAISE_INVALID('INCOTERMS IS NULL'); END IF;
        IF R.YYYYMMDD IS NULL THEN RAISE_INVALID('YYYYMMDD IS NULL'); END IF;
        IF R.BUCKET_PER IS NULL THEN RAISE_INVALID('BUCKET_PER IS NULL'); END IF;
                -- [E20260928-D4HIST] AS-IS L179/L288 파리티 — Bucket 이력 (MERGE 직전, PKG 합류 멤버)
                P_PR_DM_MST_BUCKET_CONVERSION_HIST(R.DIVISION_ID, R.SCM_SITE_ID, R.INCOTERMS, R.YYYYMMDD,
                                                   R.BUCKET_PER, R.CONVERSION_TYPE, R.CREATED_BY);
                UPDATE DM_MST_BUCKET_CONVERSION
                     SET BUCKET_PER = R.BUCKET_PER
                         , LAST_UPDATED_BY = R.CREATED_BY
                         , LAST_UPDATE_DATE = SYSDATE
                 WHERE DIVISION_ID = R.DIVISION_ID
                     AND SCM_SITE_ID = R.SCM_SITE_ID
                     AND INCOTERMS = R.INCOTERMS
                     AND YYYYMMDD = R.YYYYMMDD;
                IF SQL%ROWCOUNT = 0 THEN
                        INSERT INTO DM_MST_BUCKET_CONVERSION(
                                    DIVISION_ID
                                , PROJECT_CODE
                                , SCM_SITE_ID
                                , INCOTERMS
                                , ITEM_ID
                                , YYYYMMDD
                                , BUCKET_PER
                                , CONVERSION_TYPE
                                , VALID_YN
                                , CREATED_BY
                                , CREATION_DATE
                                , LAST_UPDATED_BY
                                , LAST_UPDATE_DATE
                        )
                        VALUES(
                                    R.DIVISION_ID
                                , '***'
                                , R.SCM_SITE_ID
                                , R.INCOTERMS
                                , '***'
                                , R.YYYYMMDD
                                , R.BUCKET_PER
                                , R.CONVERSION_TYPE
                                , 'Y'
                                , R.CREATED_BY
                                , SYSDATE
                                , R.CREATED_BY
                                , SYSDATE
                        );
                END IF;
        V_ROW_CNT := V_ROW_CNT + 1;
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
END P_DMF0004_SAVE_SALES_SITE_BUCKET_DATA;