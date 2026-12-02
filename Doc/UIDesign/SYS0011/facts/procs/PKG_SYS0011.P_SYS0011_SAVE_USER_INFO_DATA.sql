PROCEDURE P_SYS0011_SAVE_USER_INFO_DATA(
    P_DATA      IN    CLOB,
    P_USER_ID   IN    VARCHAR2,
    O_RESULT_CURSOR OUT   SYS_REFCURSOR
  ) IS
/*
 * Program ID   : P_SYS0011_SAVE_USER_INFO_DATA
 * Description  : P_SYS0011_SAVE_USER_INFO_DATA
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2026.04.16   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 */

    V_ROW_CNT NUMBER := 0;
    V_ERR_MSG   VARCHAR2(4000);
  BEGIN

    -- MERGE
    MERGE INTO SCM_ADM_USER_M T
        USING (
      SELECT
                V_USER_ID       AS USER_ID,
                V_USER_NM       AS USER_NM,
                V_USER_ENG_NM   AS USER_ENG_NM,
                V_DEPT_ID       AS DEPT_ID,
                V_LANG_CD       AS LANG_CD,
                V_TMZ_CD        AS TMZ_CD
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_USER_ID       VARCHAR2(200) PATH '$.USER_ID',
                    V_USER_NM       VARCHAR2(200) PATH '$.USER_NM',
                    V_USER_ENG_NM   VARCHAR2(200) PATH '$.USER_ENG_NM',
                    V_DEPT_ID       VARCHAR2(200) PATH '$.DEPT_ID',
                    V_LANG_CD       VARCHAR2(200) PATH '$.LANG_CD',
                    V_TMZ_CD        VARCHAR2(200) PATH '$.TMZ_CD'
                ))
        ) M
        ON (T.USER_ID = M.USER_ID)
        WHEN MATCHED THEN
            UPDATE SET T.LANG_CD        = LANG_CD
                  , T.TMZ_CD            = TMZ_CD
                  , T.LAST_UPDATED_BY   = P_USER_ID
                  , T.LAST_UPDATE_DATE  = SYSDATE
        WHEN NOT MATCHED THEN
            INSERT (USER_ID
                , USER_NM
                , USER_ENG_NM
                , DEPT_ID
                , LANG_CD
                , TMZ_CD
                , PERM_KEP_CNC_YN
                , USE_YN
                , CREATED_BY
                , CREATION_DATE
                , LAST_UPDATED_BY
                , LAST_UPDATE_DATE)
            VALUES (M.USER_ID
                , M.USER_NM
                , M.USER_ENG_NM
                , M.DEPT_ID
                , M.LANG_CD
                , M.TMZ_CD
                , 'N'
                , 'Y'
                , P_USER_ID
                , SYSDATE
                , P_USER_ID
                , SYSDATE)
      ;

    -- 생성, 수정 건수 확인
    V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;

    COMMIT;

      OPEN O_RESULT_CURSOR FOR
           SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;

        IF SQLCODE = -1 THEN
                V_ERR_MSG := 'Duplicate key error.';
                  OPEN O_RESULT_CURSOR FOR
                  SELECT '-1' AS CODE, V_ERR_MSG AS MSG, TO_CHAR(0) AS EVENT FROM DUAL;
            ELSIF SQLCODE = -1400 THEN
                  V_ERR_MSG := 'Required value is missing.';
                  OPEN O_RESULT_CURSOR FOR
                  SELECT '-1' AS CODE, V_ERR_MSG AS MSG, TO_CHAR(0) AS EVENT FROM DUAL;
            ELSIF SQLCODE = -12899 THEN
                V_ERR_MSG := 'Maximum data size exceeded.';
                  OPEN O_RESULT_CURSOR FOR
                  SELECT '-1' AS CODE, V_ERR_MSG AS MSG, TO_CHAR(0) AS EVENT FROM DUAL;
            ELSE
              RAISE_APPLICATION_ERROR(-20001,
              '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
              ' / SQLERRM=' || SQLERRM ||
              ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
              ' / PARAMS=' || '-' );
            END IF;

  END P_SYS0011_SAVE_USER_INFO_DATA;