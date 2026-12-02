PROCEDURE P_DMF0004_GET_SALES_SITE_DETAIL_DATA (
    P_DIVISION_ID   IN VARCHAR2,
    P_SCM_SITE_ID   IN VARCHAR2,
    P_ACTIVE_FLAG   IN VARCHAR2,
    P_USER_ID    IN VARCHAR2,
    o_rc1           OUT SYS_REFCURSOR,
    o_rc2           OUT SYS_REFCURSOR,
    o_rc3           OUT SYS_REFCURSOR,
    O_RESULT_CURSOR    OUT SYS_REFCURSOR
)
-- 2026.10.08 POJ 거래처 탭 — 사이트 코드를 대소문자 무시로 연결(AS-IS 와 같은 비교 규칙)
IS
    V_GROUP_ID VARCHAR2(50) := '';
    V_ERR_MSG       VARCHAR2(4000);
    V_ROW_CNT	      NUMBER := 0;
    V_SQL_CODE      VARCHAR2(100 CHAR);
BEGIN
    SELECT CASE WHEN COUNT(*) > 0 THEN 'ADMIN' ELSE '' END
      INTO V_GROUP_ID
      FROM SCM_ADM_LOOKUP_MASTER_DETAIL
     WHERE LOOKUP_TYPE = 'GET_ADMIN_GROUP'
       AND VALID_YN = 'Y'
       AND SEGMENT2 = 'ALL'
       AND SEGMENT1 IN ( SELECT DISTINCT USER_GR_ID
                         FROM   SCM_ADM_USER_GR_UNIT_AUTH_MPG_M A
                         WHERE  USER_ID = P_USER_ID
                         AND    UNIT_TP_CD = 'D'
                         AND    EDIT_YN = 'Y'
                         AND    USE_YN = 'Y'
                         AND    UNIT_ID = P_DIVISION_ID )
     ;
    /* 1) CUSTOMER */
    OPEN o_rc1 FOR
        SELECT
            S.DIVISION_ID,
            S.SCM_SITE_ID,
            S.SOLDTO_CODE,
            C.SOLDTO_DESCRIPTION,
            S.SHIPTO_CODE,
            C.SHIPTO_DESCRIPTION,
            C.SHIPTO_REGION_NAME,
            C.SHIPTO_CITY_NAME,
            S.REP_YN,
            S.VALID_YN,
            S.LAST_UPDATE_DATE,
            S.LAST_UPDATED_BY
         , CASE WHEN V_GROUP_ID = 'ADMIN' THEN 'Y' ELSE 'N' END AS EDIT_FLAG
                FROM SCM_MST_SITE_CUSTOMER S
                     , SCM_MST_CUSTOMER C
                     , SCM_MST_SITE ST
        WHERE S.DIVISION_ID = P_DIVISION_ID
                    AND C.DIVISION_ID(+) = S.DIVISION_ID
                    AND C.SOLDTO_CODE(+) = S.SOLDTO_CODE
                    AND C.SHIPTO_CODE(+) = S.SHIPTO_CODE
                    AND ST.DIVISION_ID = S.DIVISION_ID
                    --AND ST.SCM_SITE_ID = S.SCM_SITE_ID
                    AND UPPER(ST.SCM_SITE_ID) = UPPER(S.SCM_SITE_ID)            -- 2026.10.08 POJ
          --AND S.SCM_SITE_ID = P_SCM_SITE_ID
          AND UPPER(S.SCM_SITE_ID) = UPPER(P_SCM_SITE_ID)             -- 2026.10.08 POJ
          -- 2026-10-06 KBJ active yn 값에 따른 필터링을 위해 기존주석해제
          AND (
                P_ACTIVE_FLAG IS NULL
                OR P_ACTIVE_FLAG = 'ALL'
                OR TRIM(P_ACTIVE_FLAG) = ''
                OR S.VALID_YN = P_ACTIVE_FLAG
              );
     V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
    /* 2) LOCATION */
    OPEN o_rc2 FOR
        SELECT
            L.LOCATION_SEQ,
            L.DIVISION_ID,
            D.DIVISION_NAME,
            L.SCM_SITE_ID,
            L.LOCATION_CODE,
            (
                SELECT MAX(SLOC.STORAGE_DESCRIPTION)
                FROM SCM_MST_SLOC SLOC
                WHERE SLOC.DIVISION_ID = L.DIVISION_ID
                  AND SLOC.STORAGE_ID = L.STORAGE_ID
                  AND SLOC.PLANT_ID = L.PLANT_ID
            ) AS LOCATION_DESCRIPTION,
            L.STORAGE_ID,
            L.PLANT_ID,
            L.VALID_YN,
            L.LAST_UPDATED_BY,
            L.LAST_UPDATE_DATE
            , CASE WHEN V_GROUP_ID = 'ADMIN' THEN 'Y' ELSE 'N' END AS EDIT_FLAG
        FROM SCM_MST_LOCATION L
        INNER JOIN SCM_MST_DIVISION D
                ON D.DIVISION_ID = L.DIVISION_ID
        INNER JOIN SCM_MST_SITE ST
                ON ST.DIVISION_ID = L.DIVISION_ID
               AND ST.SCM_SITE_ID = L.SCM_SITE_ID
        WHERE L.DIVISION_ID = P_DIVISION_ID
          AND UPPER(L.SCM_SITE_ID) = UPPER(P_SCM_SITE_ID)
          -- 2026-10-06 KBJ active yn 값에 따른 필터링을 위해 기존주석해제
          AND (
                P_ACTIVE_FLAG IS NULL
                OR P_ACTIVE_FLAG = 'ALL'
                OR TRIM(P_ACTIVE_FLAG) = ''
                OR L.VALID_YN = P_ACTIVE_FLAG
              );
     V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
    /* 3) BUCKET */
    OPEN o_rc3 FOR
        SELECT
            MA.DIVISION_ID,
            MA.SCM_SITE_ID,
            MA.INCOTERMS,
            MA.D_MON,
            MA.D_TUE,
            MA.D_WED,
            MA.D_THU,
            MA.D_FRI,
            MA.D_SAT,
            MA.D_SUN,
            MA.LAST_UPDATE_DATE,
            MA.LAST_UPDATED_BY
            , CASE WHEN V_GROUP_ID = 'ADMIN' THEN 'Y' ELSE 'N' END AS EDIT_FLAG
        FROM (
            SELECT
                B.DIVISION_ID,
                B.SCM_SITE_ID,
                B.INCOTERMS,
                MAX(CASE WHEN B.YYYYMMDD = 'MON' THEN B.BUCKET_PER END) AS D_MON,
                MAX(CASE WHEN B.YYYYMMDD = 'TUE' THEN B.BUCKET_PER END) AS D_TUE,
                MAX(CASE WHEN B.YYYYMMDD = 'WED' THEN B.BUCKET_PER END) AS D_WED,
                MAX(CASE WHEN B.YYYYMMDD = 'THU' THEN B.BUCKET_PER END) AS D_THU,
                MAX(CASE WHEN B.YYYYMMDD = 'FRI' THEN B.BUCKET_PER END) AS D_FRI,
                MAX(CASE WHEN B.YYYYMMDD = 'SAT' THEN B.BUCKET_PER END) AS D_SAT,
                MAX(CASE WHEN B.YYYYMMDD = 'SUN' THEN B.BUCKET_PER END) AS D_SUN,
                MAX(B.LAST_UPDATE_DATE) AS LAST_UPDATE_DATE,
                MAX(B.LAST_UPDATED_BY)  AS LAST_UPDATED_BY
            FROM DM_MST_BUCKET_CONVERSION B
            WHERE B.CONVERSION_TYPE = 'WTOD'
              AND B.DIVISION_ID = P_DIVISION_ID
              AND B.SCM_SITE_ID = P_SCM_SITE_ID
            GROUP BY
                B.DIVISION_ID,
                B.SCM_SITE_ID,
                B.INCOTERMS
        ) MA
        INNER JOIN SCM_MST_SITE ST
                ON ST.DIVISION_ID = MA.DIVISION_ID
               AND ST.SCM_SITE_ID = MA.SCM_SITE_ID;
     V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
     OPEN O_RESULT_CURSOR FOR
          SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_ERR_MSG    := SQLERRM;
        RAISE_APPLICATION_ERROR(-20001,
        '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
        ' / SQLERRM=' || V_ERR_MSG ||
        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
        ' / PARAMS=' || '-' );
END P_DMF0004_GET_SALES_SITE_DETAIL_DATA;