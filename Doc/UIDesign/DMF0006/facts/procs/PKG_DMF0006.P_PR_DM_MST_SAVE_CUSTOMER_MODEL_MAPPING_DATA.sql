PROCEDURE P_PR_DM_MST_SAVE_CUSTOMER_MODEL_MAPPING_DATA
(
    -- Add the parameters for the stored procedure here
    P_ACTIVE_FLAG           IN VARCHAR2,
    P_DIVISION_ID           IN VARCHAR2,
    P_CUSTOMER_PROJECT_CODE IN VARCHAR2,
    P_CUSTOMER_MODEL        IN VARCHAR2,
    P_SCM_SITE_ID           IN VARCHAR2,
    P_PROJECT_CODE          IN VARCHAR2,
    P_ITEM_ID               IN VARCHAR2,
    P_VALID_YN              IN VARCHAR2,
    P_CUSTOMER_MODEL_TYPE   IN VARCHAR2,
    P_CONVERT_QTY_PACK      IN VARCHAR2,
    P_CONVERT_QTY_MODULE    IN VARCHAR2,
    P_CONVERT_QTY_CELL      IN VARCHAR2,
    P_CREATED_BY            IN VARCHAR2,
    /*P_CREATION_DATE         IN VARCHAR2,
    P_LAST_UPDATED_BY       IN VARCHAR2,
    P_LAST_UPDATE_DATE      IN VARCHAR2,*/
    /*
    P_ATTRIBUTE1            IN VARCHAR2,
    P_ATTRIBUTE2            IN VARCHAR2,
    P_ATTRIBUTE3            IN VARCHAR2,
    P_ATTRIBUTE4            IN VARCHAR2,
    P_ATTRIBUTE5            IN VARCHAR2,
    P_ATTRIBUTE6            IN VARCHAR2,
    P_ATTRIBUTE7            IN VARCHAR2,
    P_ATTRIBUTE8            IN VARCHAR2,
    P_ATTRIBUTE9            IN VARCHAR2,
    P_ATTRIBUTE10           IN VARCHAR2
    */
    --P_SUCCESS_YN          OUT VARCHAR2,
    O_RESULT_CURSOR         OUT SYS_REFCURSOR
)
/*===================================================================================================
 * Program ID   : PR_DM_MST_SAVE_CUSTOMER_MODEL_MAPPING_DATA
 * Description  : CUSTOMER MODEL MAPPING DATA INSERT/UPDATE/DELETE
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2017. 12. 15    DWOK/KHSONG      Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2026.11.22	ZIONEX		[PJ202650304] 정상 종료 END 로그 추가 (장기수행 감시 오탐 방지)
 *
 *===================================================================================================*/
AS
    recv_active_flag        VARCHAR2(4000 CHAR);
    -- recv init
    v_active_flag           VARCHAR2(4000 CHAR);
    V_DIVISION_ID           VARCHAR2(4000 CHAR);
    V_CUSTOMER_PROJECT_CODE VARCHAR2(4000 CHAR);
    V_CUSTOMER_MODEL        VARCHAR2(4000 CHAR);
    V_SCM_SITE_ID           VARCHAR2(4000 CHAR);
    V_PROJECT_CODE          VARCHAR2(4000 CHAR);
    V_ITEM_ID               VARCHAR2(4000 CHAR);
    V_VALID_YN              VARCHAR2(4000 CHAR);
    V_CUSTOMER_MODEL_TYPE   VARCHAR2(4000 CHAR);
    V_CONVERT_QTY_PACK      VARCHAR2(4000 CHAR);
    V_CONVERT_QTY_MODULE    VARCHAR2(4000 CHAR);
    V_CONVERT_QTY_CELL      VARCHAR2(4000 CHAR);
    V_CREATED_BY            VARCHAR2(4000 CHAR);
    V_CREATION_DATE         VARCHAR2(4000 CHAR);
    V_LAST_UPDATED_BY       VARCHAR2(4000 CHAR);
    V_LAST_UPDATE_DATE      VARCHAR2(4000 CHAR);
    V_ATTRIBUTE1            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE2            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE3            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE4            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE5            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE6            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE7            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE8            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE9            VARCHAR2(4000 CHAR);
    V_ATTRIBUTE10           VARCHAR2(4000 CHAR);
    v_delimiter             VARCHAR2(1 CHAR);
    max_loop_cnt            PLS_INTEGER := 0;
    mst_loop_cnt            PLS_INTEGER := 0;
    -- LOG 용 변수 설정
    v_log_type              VARCHAR2(30 CHAR);  -- START/END/ERROR/...
    n_log_count             PLS_INTEGER := 0;
    v_log_message           VARCHAR2(1000 CHAR);
    v_description           VARCHAR2(500 CHAR);
    d_event_date            DATE;
    -- EXCEPTION 처리용 변수
    V_PROC_INPUT            VARCHAR2(4000 CHAR);
    V_BACKTRACE             VARCHAR2(4000 CHAR);
    V_SQL_CODE              VARCHAR2(100 CHAR);
    V_SQL_ERRMSG            VARCHAR2(1000 CHAR);
BEGIN
    recv_active_flag := NULL;
    recv_active_flag := P_ACTIVE_FLAG;
    -- recv init
    v_active_flag           := NULL;
    V_DIVISION_ID           := NULL;
    V_CUSTOMER_PROJECT_CODE := NULL;
    V_CUSTOMER_MODEL        := NULL;
    V_SCM_SITE_ID           := NULL;
    V_PROJECT_CODE          := NULL;
    V_ITEM_ID               := NULL;
    V_VALID_YN              := NULL;
    V_CUSTOMER_MODEL_TYPE   := NULL;
    V_CONVERT_QTY_PACK      := NULL;
    V_CONVERT_QTY_MODULE    := NULL;
    V_CONVERT_QTY_CELL      := NULL;
    V_CREATED_BY            := NULL;
    V_CREATION_DATE         := NULL;
    V_LAST_UPDATED_BY       := NULL;
    V_LAST_UPDATE_DATE      := NULL;
    V_ATTRIBUTE1            := NULL;
    V_ATTRIBUTE2            := NULL;
    V_ATTRIBUTE3            := NULL;
    V_ATTRIBUTE4            := NULL;
    V_ATTRIBUTE5            := NULL;
    V_ATTRIBUTE6            := NULL;
    V_ATTRIBUTE7            := NULL;
    V_ATTRIBUTE8            := NULL;
    V_ATTRIBUTE9            := NULL;
    V_ATTRIBUTE10           := NULL;
    v_delimiter := '^';  -- 데이터 구분자
    -- 시작 LOG  (START)
    v_log_type    := 'START';
    v_log_message := '########## Start of procedure ##########';
    v_description := '';
    d_event_date  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
    v_log_message := NULL;      /*-- <- 변수 재사용을 위하여 초기화해야함 --*/
    -- 시작 LOG  (END)
    --------------------------------------------------------------------------------------------
    -- 프로시저 LOOP 길이를 판단
    max_loop_cnt := SCM_ARR_SPL_CNT(P_ACTIVE_FLAG, v_delimiter);
    --	WHILE LEN(@p_active_flag) > 0
    WHILE LENGTH(recv_active_flag) > 0 AND mst_loop_cnt < max_loop_cnt
    -- (0)
    LOOP
        -- mst_loop_cnt 1증가
        mst_loop_cnt := mst_loop_cnt + 1;
        -- DISPLAY
        --DBMS_OUTPUT.PUT_LINE(mst_loop_cnt || ' mst_loop_cnt');
        -- 각 컬럼들에 대한 스플릿처리로직 스타트
        BEGIN
            v_active_flag           := SCM_ARR_SPL_VAL(P_ACTIVE_FLAG,           v_delimiter, mst_loop_cnt);
            V_DIVISION_ID           := SCM_ARR_SPL_VAL(P_DIVISION_ID,           v_delimiter, mst_loop_cnt);
            V_CUSTOMER_PROJECT_CODE := SCM_ARR_SPL_VAL(P_CUSTOMER_PROJECT_CODE, v_delimiter, mst_loop_cnt);
            V_CUSTOMER_MODEL        := SCM_ARR_SPL_VAL(P_CUSTOMER_MODEL,        v_delimiter, mst_loop_cnt);
            V_SCM_SITE_ID           := SCM_ARR_SPL_VAL(P_SCM_SITE_ID,           v_delimiter, mst_loop_cnt);
            V_PROJECT_CODE          := SCM_ARR_SPL_VAL(P_PROJECT_CODE,          v_delimiter, mst_loop_cnt);
            V_ITEM_ID               := SCM_ARR_SPL_VAL(P_ITEM_ID,               v_delimiter, mst_loop_cnt);
            V_VALID_YN              := SCM_ARR_SPL_VAL(P_VALID_YN,              v_delimiter, mst_loop_cnt);
            V_CUSTOMER_MODEL_TYPE   := SCM_ARR_SPL_VAL(P_CUSTOMER_MODEL_TYPE,   v_delimiter, mst_loop_cnt);
            V_CONVERT_QTY_PACK      := SCM_ARR_SPL_VAL(P_CONVERT_QTY_PACK,      v_delimiter, mst_loop_cnt);
            V_CONVERT_QTY_MODULE    := SCM_ARR_SPL_VAL(P_CONVERT_QTY_MODULE,    v_delimiter, mst_loop_cnt);
            V_CONVERT_QTY_CELL      := SCM_ARR_SPL_VAL(P_CONVERT_QTY_CELL,      v_delimiter, mst_loop_cnt);
            V_CREATED_BY            := SCM_ARR_SPL_VAL(P_CREATED_BY,            v_delimiter, mst_loop_cnt);
            --V_LAST_UPDATED_BY       := SCM_ARR_SPL_VAL(P_LAST_UPDATED_BY,       v_delimiter, mst_loop_cnt);
            /*-- 확인용 변수값 DISPLAY
            DBMS_OUTPUT.PUT_LINE('v_active_flag='           || v_active_flag);
            DBMS_OUTPUT.PUT_LINE('V_DIVISION_ID='           || V_DIVISION_ID);
            DBMS_OUTPUT.PUT_LINE('V_CUSTOMER_PROJECT_CODE=' || V_CUSTOMER_PROJECT_CODE);
            DBMS_OUTPUT.PUT_LINE('V_CUSTOMER_MODEL='        || V_CUSTOMER_MODEL);
            DBMS_OUTPUT.PUT_LINE('V_SCM_SITE_ID='           || V_SCM_SITE_ID);
            DBMS_OUTPUT.PUT_LINE('V_PROJECT_CODE='          || V_PROJECT_CODE);
            DBMS_OUTPUT.PUT_LINE('V_ITEM_ID='               || V_ITEM_ID);
            DBMS_OUTPUT.PUT_LINE('V_VALID_YN='              || V_VALID_YN);
            DBMS_OUTPUT.PUT_LINE('V_CUSTOMER_MODEL_TYPE='   || V_CUSTOMER_MODEL_TYPE);
            DBMS_OUTPUT.PUT_LINE('V_CONVERT_QTY_PACK='      || V_CONVERT_QTY_PACK);
            DBMS_OUTPUT.PUT_LINE('V_CONVERT_QTY_MODULE='    || V_CONVERT_QTY_MODULE);
            DBMS_OUTPUT.PUT_LINE('V_CONVERT_QTY_CELL='      || V_CONVERT_QTY_CELL);
            DBMS_OUTPUT.PUT_LINE('V_CREATED_BY='            || V_CREATED_BY);
            DBMS_OUTPUT.PUT_LINE('V_LAST_UPDATED_BY='       || V_LAST_UPDATED_BY);
            */
        END;
        /*--------- MULTI & SINGLE ROW START --------*/
        -- (1)
        /*-- max_loop_cnt:전체 Row수 , mst_loop_cnt:1씩 증가시켜서 전체 Row수 까지만 로직을 수행하도록함 --*/
        IF mst_loop_cnt <= max_loop_cnt THEN
            -- (2)
            /* INSERT */
            IF v_active_flag = 'I' THEN
                -- INSERT 전 PK값 DELETE
                DELETE
                FROM SCM_MGR.DM_MST_CUSTOMER_MODEL
                WHERE
                      DIVISION_ID           = V_DIVISION_ID
                  AND CUSTOMER_PROJECT_CODE = V_CUSTOMER_PROJECT_CODE
                  AND CUSTOMER_MODEL        = V_CUSTOMER_MODEL
                  AND SCM_SITE_ID           = V_SCM_SITE_ID;
                -- INSERT 수행
                INSERT INTO SCM_MGR.DM_MST_CUSTOMER_MODEL
                   (
                     DIVISION_ID
                    ,CUSTOMER_PROJECT_CODE
                    ,CUSTOMER_MODEL
                    ,SCM_SITE_ID
                    ,PROJECT_CODE
                    ,ITEM_ID
                    ,VALID_YN
                    ,CUSTOMER_MODEL_TYPE
                    ,CONVERT_QTY_PACK
                    ,CONVERT_QTY_MODULE
                    ,CONVERT_QTY_CELL
                    ,CREATED_BY
                    ,CREATION_DATE
                    ,LAST_UPDATED_BY
                    ,LAST_UPDATE_DATE
                    ,ATTRIBUTE1
                    ,ATTRIBUTE2
                    ,ATTRIBUTE3
                    ,ATTRIBUTE4
                    ,ATTRIBUTE5
                    ,ATTRIBUTE6
                    ,ATTRIBUTE7
                    ,ATTRIBUTE8
                    ,ATTRIBUTE9
                    ,ATTRIBUTE10
                   )
                VALUES
                   (
                     V_DIVISION_ID
                    ,V_CUSTOMER_PROJECT_CODE
                    ,V_CUSTOMER_MODEL
                    ,V_SCM_SITE_ID
                    ,V_PROJECT_CODE
                    ,V_ITEM_ID
                    ,V_VALID_YN
                    ,V_CUSTOMER_MODEL_TYPE
                    ,V_CONVERT_QTY_PACK
                    ,V_CONVERT_QTY_MODULE
                    ,V_CONVERT_QTY_CELL
                    ,V_CREATED_BY
                    ,SYSDATE
                    ,V_CREATED_BY     -- V_LAST_UPDATED_BY
                    ,SYSDATE
                    ,NULL
                    ,NULL
                    ,NULL
                    ,NULL
                    ,NULL
                    ,NULL
                    ,NULL
                    ,NULL
                    ,NULL
                    ,NULL
                   );
            END IF;
            -- (2)
            -- (3)
            /* UPDATE */
            IF v_active_flag = 'M' THEN
                UPDATE SCM_MGR.DM_MST_CUSTOMER_MODEL
                SET
                     PROJECT_CODE          = V_PROJECT_CODE
                    ,ITEM_ID               = V_ITEM_ID
                    ,VALID_YN              = V_VALID_YN
                    ,CUSTOMER_MODEL_TYPE   = V_CUSTOMER_MODEL_TYPE
                    ,CONVERT_QTY_PACK      = V_CONVERT_QTY_PACK
                    ,CONVERT_QTY_MODULE    = V_CONVERT_QTY_MODULE
                    ,CONVERT_QTY_CELL      = V_CONVERT_QTY_CELL
                    ,LAST_UPDATED_BY       = V_CREATED_BY
                    ,LAST_UPDATE_DATE      = SYSDATE
                    ,ATTRIBUTE1            = NULL
                    ,ATTRIBUTE2            = NULL
                    ,ATTRIBUTE3            = NULL
                    ,ATTRIBUTE4            = NULL
                    ,ATTRIBUTE5            = NULL
                    ,ATTRIBUTE6            = NULL
                    ,ATTRIBUTE7            = NULL
                    ,ATTRIBUTE8            = NULL
                    ,ATTRIBUTE9            = NULL
                    ,ATTRIBUTE10           = NULL
                WHERE
                      DIVISION_ID           = V_DIVISION_ID
                  AND CUSTOMER_PROJECT_CODE = V_CUSTOMER_PROJECT_CODE
                  AND CUSTOMER_MODEL        = V_CUSTOMER_MODEL
                  AND SCM_SITE_ID           = V_SCM_SITE_ID;
            END IF;
            -- (3)
            -- (4)
            /* DELETE */
            IF v_active_flag = 'D' THEN
                DELETE
                FROM SCM_MGR.DM_MST_CUSTOMER_MODEL
                WHERE
                      DIVISION_ID           = V_DIVISION_ID
                  AND CUSTOMER_PROJECT_CODE = V_CUSTOMER_PROJECT_CODE
                  AND CUSTOMER_MODEL        = V_CUSTOMER_MODEL
                  AND SCM_SITE_ID           = V_SCM_SITE_ID;
            END IF;
            -- (4)
            -- HISTORY INSERT
            BEGIN
                P_PR_DM_MST_CUSTOMER_MODEL_MAPPING_HIST(
                     V_DIVISION_ID
                    ,V_CUSTOMER_PROJECT_CODE
                    ,V_CUSTOMER_MODEL
                    ,V_SCM_SITE_ID
                    ,V_PROJECT_CODE
                    ,V_ITEM_ID
                    ,V_VALID_YN
                    ,V_CUSTOMER_MODEL_TYPE
                    ,V_CONVERT_QTY_PACK
                    ,V_CONVERT_QTY_MODULE
                    ,V_CONVERT_QTY_CELL
                    ,V_CREATED_BY
                );
            END;
        END IF;
        -- (1)
    END LOOP;
    -- (0)
    -- IF @@TRANCOUNT > 0
    -- 트랜잭션 (COMMIT)
    COMMIT;
    --------------------------------------------------------------------------------------------
    -- 수행결과 성공여부 DISPLAY
    IF v_log_message IS NULL THEN
        n_log_count := SQL%ROWCOUNT;
        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(n_log_count) AS EVENT FROM DUAL;
    END IF;
    -- 종료 LOG
    v_log_type    := 'END';
    v_log_message := '########## END of procedure ##########';
    v_description := '';
    d_event_date  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
EXCEPTION
    WHEN OTHERS THEN
        -- 1) 트랜잭션이 있으면 ROLLBACK
        ROLLBACK;
        -- 2) 에러 정보 캡처
        V_LOG_TYPE    := 'ERROR';
        v_log_message := 'EXCEPTION';
        v_description := '';
        d_event_date  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_ACTIVE_FLAG'           VALUE P_ACTIVE_FLAG,
            'P_DIVISION_ID'           VALUE P_DIVISION_ID,
            'P_CUSTOMER_PROJECT_CODE' VALUE P_CUSTOMER_PROJECT_CODE,
            'P_CUSTOMER_MODEL'        VALUE P_CUSTOMER_MODEL,
            'P_SCM_SITE_ID'           VALUE P_SCM_SITE_ID,
            'P_PROJECT_CODE'          VALUE P_PROJECT_CODE,
            'P_ITEM_ID'               VALUE P_ITEM_ID,
            'P_VALID_YN'              VALUE P_VALID_YN,
            'P_CUSTOMER_MODEL_TYPE'   VALUE P_CUSTOMER_MODEL_TYPE,
            'P_CONVERT_QTY_PACK'      VALUE P_CONVERT_QTY_PACK,
            'P_CONVERT_QTY_MODULE'    VALUE P_CONVERT_QTY_MODULE,
            'P_CONVERT_QTY_CELL'      VALUE P_CONVERT_QTY_CELL,
            'P_CREATED_BY'            VALUE P_CREATED_BY/*,
            'P_CREATION_DATE'         VALUE P_CREATION_DATE,
            'P_LAST_UPDATED_BY'       VALUE P_LAST_UPDATED_BY,
            'P_LAST_UPDATE_DATE'      VALUE P_LAST_UPDATE_DATE*/
        );
        V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        -- 3) 에러 로그 기록
        -- ERROR LOG
        -- SELECT '[' + Convert(NVARCHAR(10), ERROR_NUMBER()) + ']' + ERROR_MESSAGE();  /*-- 에러메시지 DISPLAY --*/
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                $$PLSQL_UNIT, V_LOG_TYPE, n_log_count, v_log_message,
                v_description, d_event_date, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;
        -- 4) 에러 전파 (O_RESULT_CURSOR 미오픈)
        RAISE_APPLICATION_ERROR(-20001,
            '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
END P_PR_DM_MST_SAVE_CUSTOMER_MODEL_MAPPING_DATA;