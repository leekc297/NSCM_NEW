PROCEDURE P_SCM0019_SAVE_SCP_INTERFACE_BLOCKING
    (
        P_ACTIVE_FLAG          IN  CLOB
      , P_DIVISION_ID          IN  CLOB
      , P_PLAN_START_YYYYMMDD  IN  CLOB
      , P_FP_TARGET_YN         IN  CLOB
      , P_MRP_TARGET_YN        IN  CLOB
      , P_DM_RTF_YN            IN  CLOB
      , P_USER_ID              IN  VARCHAR2
      , O_RESULT_CURSOR        OUT SYS_REFCURSOR
    )
    IS
    /*
     * Program ID   : SCM0019_SAVE_SCP_INTERFACE_BLOCKING
     * Description  : Plan 타겟 설정 수정
     * Program History
     *===================================================================================================
     *   Date       In Charge      Description
     *===================================================================================================
     * 2019/01/25	hwyoon			Initial Release [PS02199094B] GSCM(DM/SCP) SM운영/유지보수
     * 2026.10.15   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
     */
        -- V_RECV_ACTIVE_FLAG      VARCHAR2(32767);
        V_RECV_ACTIVE_LEN       PLS_INTEGER;
        V_SRC_ACTIVE_FLAG       CLOB;
        V_SRC_DIVISION_ID       CLOB;
        V_SRC_PLAN_START        CLOB;
        V_SRC_FP_TARGET_YN      CLOB;
        V_SRC_MRP_TARGET_YN     CLOB;
        V_SRC_DM_RTF_YN         CLOB;
        V_POS_ACTIVE_FLAG       PLS_INTEGER := 1;
        V_POS_DIVISION_ID       PLS_INTEGER := 1;
        V_POS_PLAN_START        PLS_INTEGER := 1;
        V_POS_FP_TARGET_YN      PLS_INTEGER := 1;
        V_POS_MRP_TARGET_YN     PLS_INTEGER := 1;
        V_POS_DM_RTF_YN         PLS_INTEGER := 1;
        V_ACTIVE_FLAG           VARCHAR2(4000 CHAR);
        V_DIVISION_ID           VARCHAR2(4000 CHAR);
        V_PLAN_START_YYYYMMDD   VARCHAR2(4000 CHAR);
        V_FP_TARGET_YN          VARCHAR2(4000 CHAR);
        V_MRP_TARGET_YN         VARCHAR2(4000 CHAR);
        V_DM_RTF_YN             VARCHAR2(4000 CHAR);
        V_FP_CNT                PLS_INTEGER;
        V_MRP_CNT               PLS_INTEGER;
        V_DELIMITER             VARCHAR2(1 CHAR)   := '^';
        V_MAX_LOOP_CNT          PLS_INTEGER        := 0;
        V_MST_LOOP_CNT          PLS_INTEGER        := 0;

        -- LOG 용 변수 설정
        V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PKG_SCM0019.P_SCM0019_SAVE_SCP_INTERFACE_BLOCKING';
        V_LOG_TYPE              VARCHAR2(30 CHAR); -- START/END/ERROR/...
        N_LOG_COUNT             PLS_INTEGER        := 0;
        V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
        V_DESCRIPTION           VARCHAR2(500 CHAR);
        D_EVENT_DATE            DATE;
        V_IN_PARA_DATA          VARCHAR2(4000);
        V_ERR_CODE              VARCHAR2(100);
        V_ERR_MSG               VARCHAR2(4000);
        V_ERR_BACKTRACE         VARCHAR2(4000);
        V_REST_ACTIVE_FLAG      VARCHAR2(32767);
        V_REST_DIVISION_ID      VARCHAR2(32767);
        V_REST_PLAN_START       VARCHAR2(32767);
        V_REST_FP_TARGET_YN     VARCHAR2(32767);
        V_REST_MRP_TARGET_YN    VARCHAR2(32767);
        V_REST_DM_RTF_YN        VARCHAR2(32767);

        PROCEDURE P_POP_TOKEN
        (
            P_SRC   IN     CLOB
          , P_POS   IN OUT PLS_INTEGER
          , P_REST  IN OUT VARCHAR2
          , P_WORD  OUT    VARCHAR2
        )
        IS
        BEGIN
            IF NVL(LENGTH(P_REST), 0) < 4000 AND P_POS <= NVL(DBMS_LOB.GETLENGTH(P_SRC), 0) THEN
                P_REST := P_REST || DBMS_LOB.SUBSTR(P_SRC, 6000, P_POS);
                P_POS  := P_POS + 6000;
            END IF;

            IF INSTR(P_REST, V_DELIMITER) > 0 THEN
                P_WORD := TRIM(SUBSTR(P_REST, 1, INSTR(P_REST, V_DELIMITER) - 1));
                -- P_REST := TRIM(SUBSTR(P_REST, NVL(LENGTH(P_WORD), 0) + 2));
                P_REST := LTRIM(SUBSTR(P_REST, NVL(LENGTH(P_WORD), 0) + 2));
            ELSE
                P_WORD := NULL;
            END IF;
        END P_POP_TOKEN;

        FUNCTION F_TOKEN_CNT
        (
            P_STRING IN CLOB
        )
        RETURN PLS_INTEGER
        IS
        BEGIN
            IF NVL(LENGTH(P_STRING), 0) = 0 THEN
                RETURN 0;
            END IF;
            RETURN LENGTH(P_STRING) - NVL(LENGTH(REPLACE(P_STRING, V_DELIMITER)), 0) + 1;
        END F_TOKEN_CNT;
    BEGIN
        SAVEPOINT SP_SCM0019_SAVE;

        V_IN_PARA_DATA := SUBSTR('{"p_active_flag":"' || DBMS_LOB.SUBSTR(P_ACTIVE_FLAG, 300, 1)
                              || '","p_division_id":"' || DBMS_LOB.SUBSTR(P_DIVISION_ID, 300, 1)
                              || '","p_plan_start_yyyymmdd":"' || DBMS_LOB.SUBSTR(P_PLAN_START_YYYYMMDD, 300, 1)
                              || '","p_fp_target_yn":"' || DBMS_LOB.SUBSTR(P_FP_TARGET_YN, 300, 1)
                              || '","p_mrp_target_yn":"' || DBMS_LOB.SUBSTR(P_MRP_TARGET_YN, 300, 1)
                              || '","p_dm_rtf_yn":"' || DBMS_LOB.SUBSTR(P_DM_RTF_YN, 300, 1)
                              || '","p_user_id":"' || P_USER_ID || '"}', 1, 4000);

        -- V_RECV_ACTIVE_FLAG := P_ACTIVE_FLAG;
        V_RECV_ACTIVE_LEN := LENGTH(RTRIM(P_ACTIVE_FLAG));

        V_SRC_ACTIVE_FLAG   := TRIM(P_ACTIVE_FLAG) || V_DELIMITER;
        V_SRC_DIVISION_ID   := TRIM(P_DIVISION_ID) || V_DELIMITER;
        V_SRC_PLAN_START    := TRIM(P_PLAN_START_YYYYMMDD) || V_DELIMITER;
        V_SRC_FP_TARGET_YN  := TRIM(P_FP_TARGET_YN) || V_DELIMITER;
        V_SRC_MRP_TARGET_YN := TRIM(P_MRP_TARGET_YN) || V_DELIMITER;
        V_SRC_DM_RTF_YN     := TRIM(P_DM_RTF_YN) || V_DELIMITER;

        -- 시작 LOG
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        -- 프로시저 LOOP 길이를 판단
        V_MAX_LOOP_CNT := F_TOKEN_CNT(P_ACTIVE_FLAG);

        -- V_FP_CNT  := F_TOKEN_CNT(P_FP_TARGET_YN);
        -- V_MRP_CNT := F_TOKEN_CNT(P_MRP_TARGET_YN);
        V_FP_CNT  := CASE WHEN V_MAX_LOOP_CNT = 1 THEN 1 ELSE F_TOKEN_CNT(P_FP_TARGET_YN) END;
        V_MRP_CNT := CASE WHEN V_MAX_LOOP_CNT = 1 THEN 1 ELSE F_TOKEN_CNT(P_MRP_TARGET_YN) END;

        WHILE V_RECV_ACTIVE_LEN > 0 AND V_MST_LOOP_CNT < V_MAX_LOOP_CNT LOOP

            V_MST_LOOP_CNT := V_MST_LOOP_CNT + 1;

            -- 각 컬럼들에 대한 스플릿처리로직 스타트
            P_POP_TOKEN(V_SRC_ACTIVE_FLAG, V_POS_ACTIVE_FLAG, V_REST_ACTIVE_FLAG, V_ACTIVE_FLAG);
            P_POP_TOKEN(V_SRC_DIVISION_ID, V_POS_DIVISION_ID, V_REST_DIVISION_ID, V_DIVISION_ID);
            P_POP_TOKEN(V_SRC_PLAN_START, V_POS_PLAN_START, V_REST_PLAN_START, V_PLAN_START_YYYYMMDD);
            P_POP_TOKEN(V_SRC_FP_TARGET_YN, V_POS_FP_TARGET_YN, V_REST_FP_TARGET_YN, V_FP_TARGET_YN);
            P_POP_TOKEN(V_SRC_MRP_TARGET_YN, V_POS_MRP_TARGET_YN, V_REST_MRP_TARGET_YN, V_MRP_TARGET_YN);
            P_POP_TOKEN(V_SRC_DM_RTF_YN, V_POS_DM_RTF_YN, V_REST_DM_RTF_YN, V_DM_RTF_YN);

            IF V_FP_TARGET_YN IS NULL AND V_FP_CNT >= V_MST_LOOP_CNT THEN
                V_FP_TARGET_YN := '-';
            END IF;
            IF V_MRP_TARGET_YN IS NULL AND V_MRP_CNT >= V_MST_LOOP_CNT THEN
                V_MRP_TARGET_YN := '-';
            END IF;

            --데이터 저장
            IF V_MST_LOOP_CNT > 0 THEN

                IF UPPER(V_ACTIVE_FLAG) = 'M' THEN
                    UPDATE SCP_PLN_INTERFACE_YN
                       SET FP_TARGET_YN = V_FP_TARGET_YN
                         , MRP_TARGET_YN = V_MRP_TARGET_YN
                         , DM_RTF_YN = V_DM_RTF_YN
                     WHERE DIVISION_ID         = UPPER(V_DIVISION_ID)
                       AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;
                END IF;

            END IF; -- END OF STMT. IF( @mst_loop_cnt > 0 )

        END LOOP; -- END OF STMT. WHILE LEN(@recv_active_flag) > 0 AND @mst_loop_cnt < @max_loop_cnt

        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        COMMIT;

        -- 결과코드, 결과 카운트 반환
        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE
             , 'SUCCESS' AS MSG
             , TO_CHAR(V_MAX_LOOP_CNT) AS EVENT
             , 'S' AS RESULT_CODE
             , V_MAX_LOOP_CNT AS RESULT_CNT
          FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_CODE      := TO_CHAR(SQLCODE);
            V_ERR_MSG       := SUBSTR(SQLERRM, 1, 4000);
            V_ERR_BACKTRACE := SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 4000);

            ROLLBACK TO SAVEPOINT SP_SCM0019_SAVE; --입력 데이타 롤백 처리

            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                                , 'ERROR'
                                , NULL
                                , V_ERR_MSG
                                , NULL
                                , SYSDATE
                                , P_IN_PARA_DATA  => V_IN_PARA_DATA
                                , P_SQL_ERR_CODE  => V_ERR_CODE
                                , P_SQL_ERR_MSG   => V_ERR_MSG
                                , P_SQL_BACKTRACE => V_ERR_BACKTRACE);

            -- error코드, errror 메시지 반환
            OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE
                 , V_ERR_MSG AS MSG
                 , '0' AS EVENT
                 , 'F' AS RESULT_CODE
                 , 0 AS RESULT_CNT
              FROM DUAL;
    END P_SCM0019_SAVE_SCP_INTERFACE_BLOCKING;