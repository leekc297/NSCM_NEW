PROCEDURE P_SYS0011_SAVE_MY_AUTH_DATA(
    P_DATA      IN    CLOB,
    P_USER_ID   IN    VARCHAR2,
    O_RESULT_CURSOR OUT   SYS_REFCURSOR
  ) IS
/*
 * Program ID   : P_SYS0011_SAVE_MY_AUTH_DATA
 * Description  : P_SYS0011_SAVE_MY_AUTH_DATA
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2026.04.16   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 */

    V_ROW_CNT NUMBER := 0;
    V_ERR_MSG   VARCHAR2(4000);
  BEGIN

    -- 2026-06-20 CRUD_TYPE 분기 추가 (AS-IS SCM0008 3 SP 통합):
    --   'I' = btnAdd_Click (UP_FX_RegistMyAuth)
    --   'D' = DelMyAuthList (UP_FX_DeleteReqAuthAddedMyList)
    --   'M' = btnRequest_Click (UP_FX_ReqAuthorityRequest) — APPROVAL_RESULT='REQUESTING'

    -- 1) DELETE 분기 (CRUD_TYPE='D')
    DELETE FROM SCM_MST_AUTH_REQUEST T
     WHERE (T.USER_ID, T.GROUP_ID, T.DIVISION_ID, T.PLANT_ID) IN (
       SELECT V_USER_ID, V_USER_GR_ID, NVL(V_DIVISION_ID,'-'), NVL(V_PLANT_ID,'-')
         FROM JSON_TABLE(P_DATA, '$[*]'
           COLUMNS (
             V_CRUD_TYPE   VARCHAR2(2)   PATH '$.CRUD_TYPE',
             V_USER_ID     VARCHAR2(200) PATH '$.USER_ID',
             V_USER_GR_ID  VARCHAR2(200) PATH '$.USER_GR_ID',
             V_DIVISION_ID VARCHAR2(200) PATH '$.DIVISION_ID' NULL ON EMPTY,
             V_PLANT_ID    VARCHAR2(200) PATH '$.PLANT_ID'    NULL ON EMPTY
           ))
        WHERE V_CRUD_TYPE = 'D'
     );
    V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;

    -- 2) INSERT 분기 (CRUD_TYPE='I') — MERGE WHEN NOT MATCHED
    MERGE INTO SCM_MST_AUTH_REQUEST T
        USING (
      SELECT
                V_USER_ID       AS USER_ID,
                V_USER_GR_ID    AS USER_GR_ID,
                NVL(V_DIVISION_ID,'-')   AS DIVISION_ID,
                NVL(V_PLANT_ID,'-')      AS PLANT_ID
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE     VARCHAR2(2)   PATH '$.CRUD_TYPE',
                    V_USER_ID       VARCHAR2(200) PATH '$.USER_ID',
                    V_USER_GR_ID    VARCHAR2(200) PATH '$.USER_GR_ID',
                    V_DIVISION_ID   VARCHAR2(200) PATH '$.DIVISION_ID' NULL ON EMPTY,
                    V_PLANT_ID      VARCHAR2(200) PATH '$.PLANT_ID'    NULL ON EMPTY
                ))
            WHERE V_CRUD_TYPE = 'I'
        ) M
        ON (T.USER_ID = M.USER_ID
        AND T.GROUP_ID = M.USER_GR_ID
        AND T.DIVISION_ID = M.DIVISION_ID
        AND T.PLANT_ID = M.PLANT_ID  )
        WHEN NOT MATCHED THEN
            INSERT (USER_ID
                , GROUP_ID
                , DIVISION_ID
                , PLANT_ID
                --, APPROVAL_RESULT
                --, APPROVAL_USER
                --, REJECT_REASON
                , CREATED_BY
                , CREATION_DATE )
            VALUES (M.USER_ID
                , M.USER_GR_ID
                , M.DIVISION_ID
                , M.PLANT_ID
                , P_USER_ID
                , SYSDATE)
      ;
    V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;

    -- 3) REQUEST 분기 (CRUD_TYPE='M') — APPROVAL_RESULT='REQUESTING'
    -- UPDATE SCM_MST_AUTH_REQUEST T
    --    SET T.APPROVAL_RESULT  = 'REQUESTING',
    --        T.REJECT_REASON = '', -- REQUEST 처리 시 이전 이력이 있을 수 있기 때문에 초기화함
    --        T.LAST_UPDATED_BY  = P_USER_ID,
    --        T.LAST_UPDATE_DATE = SYSDATE
    UPDATE SCM_MST_AUTH_REQUEST T
       SET T.APPROVAL_RESULT  = 'REQUESTING'
         , T.APPROVAL_USER    = NULL
         , T.REJECT_REASON    = NULL
         , T.LAST_UPDATED_BY  = NULL
         , T.LAST_UPDATE_DATE = NULL
         , T.CREATION_DATE    = SYSDATE
     WHERE (T.USER_ID, T.GROUP_ID, T.DIVISION_ID, T.PLANT_ID) IN (
       SELECT V_USER_ID, V_USER_GR_ID, NVL(V_DIVISION_ID,'-'), NVL(V_PLANT_ID,'-')
         FROM JSON_TABLE(P_DATA, '$[*]'
           COLUMNS (
             V_CRUD_TYPE   VARCHAR2(2)   PATH '$.CRUD_TYPE',
             V_USER_ID     VARCHAR2(200) PATH '$.USER_ID',
             V_USER_GR_ID  VARCHAR2(200) PATH '$.USER_GR_ID',
             V_DIVISION_ID VARCHAR2(200) PATH '$.DIVISION_ID' NULL ON EMPTY,
             V_PLANT_ID    VARCHAR2(200) PATH '$.PLANT_ID'    NULL ON EMPTY
           ))
        WHERE V_CRUD_TYPE = 'M'
     );
    V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;

    COMMIT;

      OPEN O_RESULT_CURSOR FOR
           SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT FROM DUAL;

	--[C20210310-000519] 권한요청 알림 메일 발송 
	SCM_AUTH_REQ_MAIL_SEND(P_USER_ID);
	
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

  END P_SYS0011_SAVE_MY_AUTH_DATA;