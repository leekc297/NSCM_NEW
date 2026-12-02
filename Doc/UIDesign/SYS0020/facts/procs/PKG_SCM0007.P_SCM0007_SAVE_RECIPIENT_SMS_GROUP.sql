PROCEDURE P_SCM0007_SAVE_RECIPIENT_SMS_GROUP(
                                                 -- Add the parameters for the stored procedure here
                                                 P_ACTIVE_FLAG     VARCHAR2
                                                ,P_SMS_GROUP_NAME  VARCHAR2
                                                ,P_SMS_PHONE       VARCHAR2
                                                ,P_CREATED_BY      VARCHAR2
                                                ,P_CREATION_DATE   VARCHAR2
                                                ,P_LAST_UPDATED_BY VARCHAR2
                                                ,P_USER_ID         VARCHAR2
                                                ,O_RESULT_CURSOR   OUT SYS_REFCURSOR)
    /*
        * Program ID   : SCM0007_SAVE_RECIPIENT_SMS_GROUP
        * Description  : SMS 수신자 리스트 저장
        * Program History
        *===================================================================================================
        *   Date       In Charge      Description
        *===================================================================================================
        * 2018/05/11   hwyoon   Initial Release PJ20170278 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
        *
         * 2026.03.24 김준규            [PJ20264226] NextSCM Pilot 설계 및 개발
        */
     AS

        V_RECV_ACTIVE_FLAG VARCHAR2(4000 CHAR);
        V_ACTIVE_FLAG      VARCHAR2(4000 CHAR);
        V_SMS_GROUP_NAME   VARCHAR2(4000 CHAR);
        V_SMS_PHONE        VARCHAR2(4000 CHAR);
        V_CREATED_BY       VARCHAR2(4000 CHAR);
        V_CREATION_DATE    VARCHAR2(4000 CHAR);
        V_LAST_UPDATED_BY  VARCHAR2(4000 CHAR);
        V_DELIMITER        VARCHAR2(1 CHAR);
        V_MAX_LOOP_CNT     INTEGER := 0;
        V_MST_LOOP_CNT     INTEGER := 0;
        V_PROGRAM_NAME     VARCHAR2(150 CHAR) := 'PKG_SCM0007.P_SCM0007_SAVE_RECIPIENT_SMS_GROUP';
        V_LOG_TYPE         VARCHAR2(30 CHAR);
        N_LOG_COUNT        INTEGER := 0;
        V_LOG_MESSAGE      VARCHAR2(1000 CHAR);
        V_DESCRIPTION      VARCHAR2(500 CHAR);
        D_EVENT_DATE       DATE;
--        V_IN_PARA_DATA     VARCHAR2(4000 CHAR);
        V_IN_PARA_DATA     CLOB;
    BEGIN

        V_IN_PARA_DATA := JSON_OBJECT('p_active_flag' VALUE P_ACTIVE_FLAG
                                     ,'p_sms_group_name' VALUE P_SMS_GROUP_NAME
                                     ,'p_sms_phone' VALUE P_SMS_PHONE
                                     ,'p_created_by' VALUE P_CREATED_BY
                                     ,'p_creation_date' VALUE P_CREATION_DATE
                                     ,'p_last_updated_by' VALUE P_LAST_UPDATED_BY
                                     ,'p_user_id' VALUE P_USER_ID);

        V_RECV_ACTIVE_FLAG := NULL;
        V_RECV_ACTIVE_FLAG := P_ACTIVE_FLAG;

        V_ACTIVE_FLAG     := NULL;
        V_SMS_GROUP_NAME  := NULL;
        V_SMS_PHONE       := NULL;
        V_CREATED_BY      := NULL;
        V_CREATION_DATE   := NULL;
        V_LAST_UPDATED_BY := NULL;

        V_DELIMITER := '^';


        -- 시작 LOG
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := NULL;
        D_EVENT_DATE  := SYSTIMESTAMP;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        -- 프로시저 LOOP 길이를 판단
        V_MAX_LOOP_CNT := SCM_ARR_SPL_CNT(P_ACTIVE_FLAG, V_DELIMITER);
--        WHILE LENGTH(V_RECV_ACTIVE_FLAG) > 0 AND V_MST_LOOP_CNT < V_MAX_LOOP_CNT LOOP
        WHILE LENGTH(RTRIM(V_RECV_ACTIVE_FLAG)) > 0 AND V_MST_LOOP_CNT < V_MAX_LOOP_CNT LOOP

            V_MST_LOOP_CNT := V_MST_LOOP_CNT + 1;

            -- 각 컬럼들에 대한 스플릿처리로직 스타트
            BEGIN

                V_ACTIVE_FLAG     := SCM_ARR_SPL_VAL(P_ACTIVE_FLAG, V_DELIMITER, V_MST_LOOP_CNT);
                V_SMS_GROUP_NAME  := SCM_ARR_SPL_VAL(P_SMS_GROUP_NAME, V_DELIMITER, V_MST_LOOP_CNT);
                V_SMS_PHONE       := SCM_ARR_SPL_VAL(P_SMS_PHONE, V_DELIMITER, V_MST_LOOP_CNT);
                V_CREATED_BY      := SCM_ARR_SPL_VAL(P_CREATED_BY, V_DELIMITER, V_MST_LOOP_CNT);
                V_CREATION_DATE   := SCM_ARR_SPL_VAL(P_CREATION_DATE, V_DELIMITER, V_MST_LOOP_CNT);
                V_LAST_UPDATED_BY := SCM_ARR_SPL_VAL(P_LAST_UPDATED_BY, V_DELIMITER, V_MST_LOOP_CNT);

            END;


            IF V_MST_LOOP_CNT > 0 THEN
--                IF V_ACTIVE_FLAG != 'D' THEN
--                    MERGE INTO SCM_ADM_RECIPIENT_SMS_GROUP A
--                    USING (SELECT V_SMS_GROUP_NAME SMS_GROUP_NAME, V_SMS_PHONE SMS_PHONE FROM DUAL) B
--                    ON (A.SMS_GROUP_NAME = B.SMS_GROUP_NAME AND A.SMS_PHONE = B.SMS_PHONE)
--                    WHEN MATCHED THEN
--                        UPDATE SET LAST_UPDATED_BY = V_LAST_UPDATED_BY, LAST_UPDATE_DATE = SYSTIMESTAMP
--
--
--                    WHEN NOT MATCHED THEN
--
--                        INSERT
--                            (SMS_GROUP_NAME, SMS_PHONE, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE)
--                        VALUES
--                            (V_SMS_GROUP_NAME, V_SMS_PHONE, V_CREATED_BY, SYSTIMESTAMP, V_LAST_UPDATED_BY, SYSTIMESTAMP);
--
--                ELSIF V_ACTIVE_FLAG = 'D' THEN
--                    DELETE FROM SCM_ADM_RECIPIENT_SMS_GROUP
--                    WHERE  SMS_GROUP_NAME = V_SMS_GROUP_NAME
--                    AND    SMS_PHONE = V_SMS_PHONE;
--                END IF;
                IF NVL(V_ACTIVE_FLAG, ' ') <> 'D' THEN
                    IF V_SMS_GROUP_NAME IS NULL OR V_SMS_PHONE IS NULL THEN
                        RAISE_APPLICATION_ERROR(-20002
                                               ,'Required key is empty (row ' || V_MST_LOOP_CNT || ')');
                    END IF;
                    UPDATE SCM_ADM_RECIPIENT_SMS_GROUP
                       SET LAST_UPDATED_BY  = NVL(V_LAST_UPDATED_BY, P_USER_ID)
                         , LAST_UPDATE_DATE = SYSDATE
                     WHERE UPPER(SMS_GROUP_NAME) = UPPER(V_SMS_GROUP_NAME)
                       AND UPPER(SMS_PHONE) = UPPER(V_SMS_PHONE);

                    IF SQL%ROWCOUNT = 0 THEN
                        INSERT INTO SCM_ADM_RECIPIENT_SMS_GROUP
                             ( SMS_GROUP_NAME
                             , SMS_PHONE
                             , CREATED_BY
                             , CREATION_DATE
                             , LAST_UPDATED_BY
                             , LAST_UPDATE_DATE
                             )
                        VALUES ( V_SMS_GROUP_NAME
                             , V_SMS_PHONE
                             , NVL(V_CREATED_BY, P_USER_ID)
                             , SYSDATE
                             , NVL(V_LAST_UPDATED_BY, P_USER_ID)
                             , SYSDATE
                             );
                    END IF;

                ELSE
                    DELETE FROM SCM_ADM_RECIPIENT_SMS_GROUP
                     WHERE UPPER(SMS_GROUP_NAME) = UPPER(V_SMS_GROUP_NAME)
                       AND UPPER(SMS_PHONE) = UPPER(V_SMS_PHONE);
                END IF;
            END IF;
        END LOOP;

        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := NULL;
        D_EVENT_DATE  := SYSTIMESTAMP;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        COMMIT;
        -- 결과코드, 결과 카운트 반환
        -- END TRY

        OPEN O_RESULT_CURSOR FOR
--            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_MAX_LOOP_CNT) AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;

--            INSERT INTO SCM_SYS_LOG_BATCH
--                (PROGRAM_NAME, LOG_TYPE, LOG_COUNT, LOG_MESSAGE, DESCRIPTION, EVENT_DATE, CREATION_DATE, CREATED_BY, LAST_UPDATE_DATE, LAST_UPDATED_BY)
--            VALUES
--                (V_PROGRAM_NAME
--                ,'ERROR'
--                ,NULL
--                ,NULL --[[SQLERRM]]
--                ,NULL
--                ,SYSTIMESTAMP
--                ,SYSTIMESTAMP
--                ,V_PROGRAM_NAME
--                ,SYSTIMESTAMP
--                ,V_PROGRAM_NAME);
--
--            COMMIT;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                                ,'ERROR'
                                ,0
                                ,SQLERRM
                                ,NULL
                                ,SYSDATE
                                ,P_IN_PARA_DATA  => DBMS_LOB.SUBSTR(V_IN_PARA_DATA, 4000, 1)
                                ,P_SQL_ERR_CODE  => SQLCODE
                                ,P_SQL_ERR_MSG   => SQLERRM
                                ,P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);

            -- error코드, errror 메시지 반환
            -- END CATCH
            RAISE_APPLICATION_ERROR(-20001
                                   ,'[' || V_PROGRAM_NAME || '] SQLCODE=' || SQLCODE || ' / SQLERRM=' || SQLERRM || ' / BACKTRACE=' ||
--                                    DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || V_IN_PARA_DATA);
                                    DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || DBMS_LOB.SUBSTR(V_IN_PARA_DATA, 1000, 1));
    END P_SCM0007_SAVE_RECIPIENT_SMS_GROUP;