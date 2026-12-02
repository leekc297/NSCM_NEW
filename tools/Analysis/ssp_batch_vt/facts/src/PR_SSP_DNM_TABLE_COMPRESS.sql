PROCEDURE PR_SSP_DNM_TABLE_COMPRESS
AS
/*
 * Program ID   : PR_SSP_DNM_TABLE_COMPRESS
 * Description  : Compressed Table에 백업 후 삭제
 * OutTable     :
 * Execute      : EXEC PR_SSP_DNM_TABLE_COMPRESS
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.11.01   SSP Pjt.       Create.
 * 2024.06.10   jilee          5번 추가 SSP_ANL_SHIP_PLAN_P -> SSP_ANL_SHIP_PLAN_P_COM
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 */

    /* LOG 용 변수 설정 */
    V_BATCH_USER            VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SSP_DNM_TABLE_COMPRESS';
    V_LOG_TYPE              VARCHAR2(30 CHAR);                             /* START/END/ERROR/... */
    N_LOG_COUNT             INTEGER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);                           /* ▶ 상세설명 */
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'SSP_TABLE_COMPRESS';   /* ▶ 테이블 필수 */
    D_EVENT_DATE            DATE;

    V_PLAN_START_YYYYMMDD   VARCHAR2(8 CHAR) := '';
    V_DATA_START_YYYYMMDD   VARCHAR2(8 CHAR) := '';
    V_DATA_END_YYYYMMDD     VARCHAR2(8 CHAR) := '';
    V_PLAN_CUTOFF_YYYYMMDD  VARCHAR2(8 CHAR) := '';

    V_INX                   INTEGER := 0;
    V_MAX_NUM               INTEGER := 0;

    /* 임시 실행시간 확인용 */
    V_START_TIME            DATE := SYSDATE;
    V_EXEC_TIME             VARCHAR2(10 CHAR) := '';
    V_SEC                   NUMBER;
BEGIN

    V_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE - 91, 'YYYYMMDD');

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' DATA MIGRATION LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN

        /*----------------------------------------------------------------------------------------------------------- */
        /* 1. SSP_ANL_SHIP_PLAN_40 -> SSP_ANL_SHIP_PLAN_40_COM */
        /*----------------------------------------------------------------------------------------------------------- */
        V_DATA_START_YYYYMMDD  := '';
        V_DATA_END_YYYYMMDD    := '';
        V_PLAN_CUTOFF_YYYYMMDD := '';

        DELETE FROM GT_SDTC;

        SELECT MIN(PLAN_START_YYYYMMDD)
          INTO V_DATA_START_YYYYMMDD
          FROM SSP_ANL_SHIP_PLAN_40;

        V_DATA_END_YYYYMMDD := TO_CHAR(TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD') + 9, 'YYYYMMDD');

        IF V_DATA_START_YYYYMMDD <= V_PLAN_START_YYYYMMDD THEN
            IF V_DATA_END_YYYYMMDD >= V_PLAN_START_YYYYMMDD THEN
                V_DATA_END_YYYYMMDD := V_PLAN_START_YYYYMMDD;
            END IF;

            /* */
            INSERT INTO GT_SDTC (PLAN_START_YYYYMMDD, ROW_NUM)
            SELECT BASIS_YYYYMMDD
                 , ROW_NUMBER() OVER (ORDER BY BASIS_YYYYMMDD) AS ROW_NUM
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD BETWEEN V_DATA_START_YYYYMMDD AND V_DATA_END_YYYYMMDD
             ORDER BY BASIS_YYYYMMDD;

            SELECT 1
                 , COUNT(*)
              INTO V_INX
                 , V_MAX_NUM
              FROM GT_SDTC;

            WHILE V_INX <= V_MAX_NUM
            LOOP

                SELECT PLAN_START_YYYYMMDD
                  INTO V_PLAN_CUTOFF_YYYYMMDD
                  FROM GT_SDTC
                 WHERE ROW_NUM = V_INX;

                /* BEGIN TRAN TX_SH */

                INSERT INTO SSP_ANL_SHIP_PLAN_40_COM
                SELECT *
                  FROM SSP_ANL_SHIP_PLAN_40
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD
                   AND DIVISION_ID = '40';

                DELETE FROM SSP_ANL_SHIP_PLAN_40
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD
                   AND DIVISION_ID = '40';

                COMMIT;   /* COMMIT TRAN TX_SH */

                V_INX := V_INX + 1;
            END LOOP;
        END IF;

        /*----------------------------------------------------------------------------------------------------------- */
        /* 2. SSP_ANL_SHIP_PLAN_EE -> SSP_ANL_SHIP_PLAN_EE_COM */
        /*----------------------------------------------------------------------------------------------------------- */
        V_DATA_START_YYYYMMDD  := '';
        V_DATA_END_YYYYMMDD    := '';
        V_PLAN_CUTOFF_YYYYMMDD := '';

        DELETE FROM GT_SDTC;

        SELECT MIN(PLAN_START_YYYYMMDD)
          INTO V_DATA_START_YYYYMMDD
          FROM SSP_ANL_SHIP_PLAN_EE;

        V_DATA_END_YYYYMMDD := TO_CHAR(TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD') + 9, 'YYYYMMDD');

        IF V_DATA_START_YYYYMMDD <= V_PLAN_START_YYYYMMDD THEN

            IF V_DATA_END_YYYYMMDD >= V_PLAN_START_YYYYMMDD THEN
                V_DATA_END_YYYYMMDD := V_PLAN_START_YYYYMMDD;
            END IF;

            /* */
            INSERT INTO GT_SDTC (PLAN_START_YYYYMMDD, ROW_NUM)
            SELECT BASIS_YYYYMMDD
                 , ROW_NUMBER() OVER (ORDER BY BASIS_YYYYMMDD) AS ROW_NUM
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD BETWEEN V_DATA_START_YYYYMMDD AND V_DATA_END_YYYYMMDD
             ORDER BY BASIS_YYYYMMDD;

            SELECT 1
                 , COUNT(*)
              INTO V_INX
                 , V_MAX_NUM
              FROM GT_SDTC;

            WHILE V_INX <= V_MAX_NUM
            LOOP

                SELECT PLAN_START_YYYYMMDD
                  INTO V_PLAN_CUTOFF_YYYYMMDD
                  FROM GT_SDTC
                 WHERE ROW_NUM = V_INX;

                /* BEGIN TRAN TX_SH */

                INSERT INTO SSP_ANL_SHIP_PLAN_EE_COM
                SELECT *
                  FROM SSP_ANL_SHIP_PLAN_EE
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD
                   AND DIVISION_ID IN ('81', '82', '40','81_UC','81_HM','81_ST','81_HD','81_HG');/* 25.07.22 Adding '81_HG' */

                DELETE FROM SSP_ANL_SHIP_PLAN_EE
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD
                   AND DIVISION_ID IN ('81', '82', '40','81_UC','81_HM','81_ST','81_HD','81_HG');/* 25.07.22 Adding '81_HG' */

                COMMIT;   /* COMMIT TRAN TX_SH */

                V_INX := V_INX + 1;
            END LOOP;
        END IF;

        /*----------------------------------------------------------------------------------------------------------- */
        /* 3. SSP_ANL_SHIP_PLAN_C -> SSP_ANL_SHIP_PLAN_C_COM */
        /*----------------------------------------------------------------------------------------------------------- */
        V_DATA_START_YYYYMMDD  := '';
        V_DATA_END_YYYYMMDD    := '';
        V_PLAN_CUTOFF_YYYYMMDD := '';

        DELETE FROM GT_SDTC;

        SELECT MIN(PLAN_START_YYYYMMDD)
          INTO V_DATA_START_YYYYMMDD
          FROM SSP_ANL_SHIP_PLAN_C;

        V_DATA_END_YYYYMMDD := TO_CHAR(TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD') + 9, 'YYYYMMDD');

        IF V_DATA_START_YYYYMMDD <= V_PLAN_START_YYYYMMDD THEN

            IF V_DATA_END_YYYYMMDD >= V_PLAN_START_YYYYMMDD THEN
                V_DATA_END_YYYYMMDD := V_PLAN_START_YYYYMMDD;
            END IF;

            /* */
            INSERT INTO GT_SDTC (PLAN_START_YYYYMMDD, ROW_NUM)
            SELECT BASIS_YYYYMMDD
                 , ROW_NUMBER() OVER (ORDER BY BASIS_YYYYMMDD) AS ROW_NUM
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD BETWEEN V_DATA_START_YYYYMMDD AND V_DATA_END_YYYYMMDD
             ORDER BY BASIS_YYYYMMDD;

            SELECT 1
                 , COUNT(*)
              INTO V_INX
                 , V_MAX_NUM
              FROM GT_SDTC;

            WHILE V_INX <= V_MAX_NUM
            LOOP

                SELECT PLAN_START_YYYYMMDD
                  INTO V_PLAN_CUTOFF_YYYYMMDD
                  FROM GT_SDTC
                 WHERE ROW_NUM = V_INX;

                /* BEGIN TRAN TX_SH */

                INSERT INTO SSP_ANL_SHIP_PLAN_C_COM
                SELECT *
                  FROM SSP_ANL_SHIP_PLAN_C
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD
                   AND DIVISION_ID IN ('81', '82','81_UC','81_HM','81_ST','81_HD','81_HG');/* 25.07.22 Adding '81_HG' */

                DELETE FROM SSP_ANL_SHIP_PLAN_C
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD
                   AND DIVISION_ID IN ('81', '82','81_UC','81_HM','81_ST','81_HD','81_HG');/* 25.07.22 Adding '81_HG' */

                COMMIT;   /* COMMIT TRAN TX_SH */

                V_INX := V_INX + 1;
            END LOOP;
        END IF;

        /*----------------------------------------------------------------------------------------------------------- */
        /* 4. SSP_ANL_STOCK_EE_C -> SSP_ANL_STOCK_EE_C_COM */
        /*----------------------------------------------------------------------------------------------------------- */
        V_DATA_START_YYYYMMDD  := '';
        V_DATA_END_YYYYMMDD    := '';
        V_PLAN_CUTOFF_YYYYMMDD := '';

        DELETE FROM GT_SDTC;

        SELECT MIN(PLAN_START_YYYYMMDD)
          INTO V_DATA_START_YYYYMMDD
          FROM SSP_ANL_STOCK_EE_C;

        V_DATA_END_YYYYMMDD := TO_CHAR(TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD') + 9, 'YYYYMMDD');

        IF V_DATA_START_YYYYMMDD <= V_PLAN_START_YYYYMMDD THEN

            IF V_DATA_END_YYYYMMDD >= V_PLAN_START_YYYYMMDD THEN
                V_DATA_END_YYYYMMDD := V_PLAN_START_YYYYMMDD;
            END IF;

            /* */
            INSERT INTO GT_SDTC (PLAN_START_YYYYMMDD, ROW_NUM)
            SELECT BASIS_YYYYMMDD
                 , ROW_NUMBER() OVER (ORDER BY BASIS_YYYYMMDD) AS ROW_NUM
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD BETWEEN V_DATA_START_YYYYMMDD AND V_DATA_END_YYYYMMDD
             ORDER BY BASIS_YYYYMMDD;

            SELECT 1
                 , COUNT(*)
              INTO V_INX
                 , V_MAX_NUM
              FROM GT_SDTC;

            WHILE V_INX <= V_MAX_NUM
            LOOP

                SELECT PLAN_START_YYYYMMDD
                  INTO V_PLAN_CUTOFF_YYYYMMDD
                  FROM GT_SDTC
                 WHERE ROW_NUM = V_INX;

                /* BEGIN TRAN TX_SH */

                INSERT INTO SSP_ANL_STOCK_EE_C_COM
                SELECT *
                  FROM SSP_ANL_STOCK_EE_C
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD
                   AND DIVISION_ID IN ('81', '82', '40','81_UC','81_HM','81_ST','81_HD','81_HG');/* 25.07.22 Adding '81_HG' */

                DELETE FROM SSP_ANL_STOCK_EE_C
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD
                   AND DIVISION_ID IN ('81', '82', '40','81_UC','81_HM','81_ST','81_HD','81_HG');/* 25.07.22 Adding '81_HG' */

                COMMIT;   /* COMMIT TRAN TX_SH */

                V_INX := V_INX + 1;
            END LOOP;
        END IF;

        /*----------------------------------------------------------------------------------------------------------- */
        /* 5. SSP_ANL_SHIP_PLAN_P -> SSP_ANL_SHIP_PLAN_P_COM */
        /*----------------------------------------------------------------------------------------------------------- */
        V_DATA_START_YYYYMMDD  := '';
        V_DATA_END_YYYYMMDD    := '';
        V_PLAN_CUTOFF_YYYYMMDD := '';

        DELETE FROM GT_SDTC;

        SELECT MIN(PLAN_START_YYYYMMDD)
          INTO V_DATA_START_YYYYMMDD
          FROM SSP_ANL_SHIP_PLAN_P;

        V_DATA_END_YYYYMMDD := TO_CHAR(TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD') + 9, 'YYYYMMDD');

        IF V_DATA_START_YYYYMMDD <= V_PLAN_START_YYYYMMDD THEN

            IF V_DATA_END_YYYYMMDD >= V_PLAN_START_YYYYMMDD THEN
                V_DATA_END_YYYYMMDD := V_PLAN_START_YYYYMMDD;
            END IF;

            /* */
            INSERT INTO GT_SDTC (PLAN_START_YYYYMMDD, ROW_NUM)
            SELECT BASIS_YYYYMMDD
                 , ROW_NUMBER() OVER (ORDER BY BASIS_YYYYMMDD) AS ROW_NUM
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD BETWEEN V_DATA_START_YYYYMMDD AND V_DATA_END_YYYYMMDD
             ORDER BY BASIS_YYYYMMDD;

            SELECT 1
                 , COUNT(*)
              INTO V_INX
                 , V_MAX_NUM
              FROM GT_SDTC;

            WHILE V_INX <= V_MAX_NUM
            LOOP

                SELECT PLAN_START_YYYYMMDD
                  INTO V_PLAN_CUTOFF_YYYYMMDD
                  FROM GT_SDTC
                 WHERE ROW_NUM = V_INX;

                /* BEGIN TRAN TX_SH */

                INSERT INTO SSP_ANL_SHIP_PLAN_P_COM
                SELECT *
                  FROM SSP_ANL_SHIP_PLAN_P
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD;
                  /*AND DIVISION_ID IN ('81', '82','81_UC','81_HM','81_ST','81_HD') */

                DELETE FROM SSP_ANL_SHIP_PLAN_P
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_CUTOFF_YYYYMMDD;
                   /*AND DIVISION_ID IN ('81', '82','81_UC','81_HM','81_ST','81_HD') */

                COMMIT;   /* COMMIT TRAN TX_SH */

                V_INX := V_INX + 1;
            END LOOP;
        END IF;

        DELETE
          FROM SSP_ANL_OWMS_STOCK_C2
         WHERE TO_CHAR(CREATION_DATE, 'YYYYMMDD') < TO_CHAR(ADD_MONTHS(SYSDATE, -3), 'YYYYMMDD');   /* 3달 이전 데이터 삭제 */

        COMMIT;

        /*--------------------------------------------------------- */
        /* 실행 Logic END -- */
        /*--------------------------------------------------------- */
        /*IF @@TRANCOUNT > 0 */
        /*BEGIN */
        /*    COMMIT TRAN TX_SH; */
        /*END; */

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN
            /* 원본 CATCH: if @@TRANCOUNT > 0 ROLLBACK TRAN TX_SH */
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 480);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH( V_PROGRAM_NAME
                                 ,V_LOG_TYPE
                                 ,N_LOG_COUNT
                                 ,V_LOG_MESSAGE
                                 ,V_DESCRIPTION
                                 ,D_EVENT_DATE
                                 ,V_BATCH_USER
                                 ,P_SQL_ERR_CODE  => TO_CHAR(SQLCODE)
                                 ,P_SQL_ERR_MSG   => SQLERRM
                                 ,P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE
                                 );

            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    V_SEC := ROUND((SYSDATE - V_START_TIME) * 86400);

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(V_SEC / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(V_SEC / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(V_SEC, 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);


END;