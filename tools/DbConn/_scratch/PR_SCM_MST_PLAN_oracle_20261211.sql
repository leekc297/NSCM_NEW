PROCEDURE PR_SCM_MST_PLAN
(
    P_PLAN_CYCLE  VARCHAR2 DEFAULT 'WEEKLY'
  , P_PLAN_NAME   VARCHAR2 DEFAULT ''
)
/*
 * Program ID   : PR_SCM_MST_PLAN
 * Description  : PLAN ID Create
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2017.11.21   Kim SungGi     Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2020.10.15   KIM BOK KI     p_plan_cycle = 'DAILY' 의 실행 일자 처리 GETDATE() - 1 => GETDATE() 로 변경
 * 2023.03.22   KSG            PJ20230691  SCM 역량 강화 위한 SCP 개선과제 이행 : '사업계획 Plan End Date' 지정
 * 2026.07.31   ZIONEX         [PJ202650304] NextSCM Migration
 */
IS
    /* LOG 용 변수 설정 */
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SCM_MST_PLAN';
    V_LOG_TYPE          VARCHAR2(30 CHAR);              /* START/END/ERROR/... */
    N_LOG_COUNT         PLS_INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);
    D_EVENT_DATE        DATE;

    N_PRE_PLAN_ID       PLS_INTEGER := 0;
    N_CUR_PLAN_ID       PLS_INTEGER := 0;
    N_PRE_WEEK_PLAN_ID  PLS_INTEGER := 0;
    N_CUR_WEEK_PLAN_ID  PLS_INTEGER := 0;
    V_DIVISION_ID       VARCHAR2(30 CHAR);
    V_CUR_MONDAY        VARCHAR2(8 CHAR) := TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD'); /* 당주 월요일 YYYYMMDD */
    D_PLAN_NAME         DATE;


    N_ROWCOUNT          PLS_INTEGER := 0;
BEGIN


    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    /* MSSQL 문자열 + 는 피연산자가 NULL 이면 전체가 NULL 이다. P_PLAN_CYCLE 은 호출부가 NULL 을 */
    V_DESCRIPTION := CASE
                          WHEN P_PLAN_CYCLE IS NULL THEN NULL
                          ELSE '[PR_SCM_MST_PLAN]' || ':' || P_PLAN_CYCLE
                     END;
    D_EVENT_DATE := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);


    BEGIN

        /* --------------------------------------------------------- */
        /* 실행 Logic START -- */
        /* --------------------------------------------------------- */

        /* --------------------------------------------------------- */
        /* WEEKLY Plan ID 생성 */
        /* --------------------------------------------------------- */
        IF P_PLAN_CYCLE = 'WEEKLY' THEN
            /* 실행 일자 처리 */
            /* WEEKLY : NULL 이거나 미래 일자이면 오늘 일자로 처리 */
            IF P_PLAN_NAME IS NULL THEN
                D_PLAN_NAME := SYSDATE;
            ELSIF P_PLAN_NAME > TO_CHAR(SYSDATE, 'YYYYMMDD') THEN
                D_PLAN_NAME := SYSDATE;
            ELSE
                D_PLAN_NAME := TO_DATE(P_PLAN_NAME, 'YYYYMMDD');
            END IF;

            /* 전주 Plan ID 찾기 */
            N_PRE_PLAN_ID := 0;


            FOR R_PRE IN (
                SELECT /* PR_SCM_MST_PLAN */
                       TO_NUMBER(A.PLAN_ID) AS PLAN_ID
                  FROM ( SELECT P.PLAN_ID
                              , ROW_NUMBER() OVER (ORDER BY P.PLAN_ID DESC) AS "ROWNUM"
                           FROM SCM_MST_PLAN P
                          WHERE P.PLAN_NAME  = TO_CHAR(FN_NEXT_DAY(D_PLAN_NAME, 'MON') - 7 * 2, 'YYYYMMDD') /* 지난 주 월요일 'YYYYMMDD' */
                            AND P.PLAN_CYCLE = P_PLAN_CYCLE ) A
                 WHERE A."ROWNUM" = 1 ) LOOP
                N_PRE_PLAN_ID := R_PRE.PLAN_ID;
            END LOOP;

            /* --------------------------------------------------------- */
            /* Division별 Weekly Plan ID 생성 */
            /* --------------------------------------------------------- */
            V_DIVISION_ID := '0';

            /*               FETCH NEXT FROM div_w_cur INTO @v_division_id; -- 첫 열 Fetch
               WHILE @@FETCH_STATUS = 0 -- 정상 Fetch인 경우
               FETCH NEXT FROM div_w_cur INTO @v_division_id; -- 다음 열 Fetch */
            FOR R_DIV IN (
                SELECT DISTINCT DIVISION_ID
                  FROM SCM_MST_DIVISION
                 ORDER BY DIVISION_ID ) LOOP
                V_DIVISION_ID := R_DIV.DIVISION_ID;

                /* 당주 Plan ID 찾기 */
                N_CUR_PLAN_ID := 0;
                N_ROWCOUNT := 0;

                FOR R_CUR IN (
                    SELECT /* PR_SCM_MST_PLAN */
                           TO_NUMBER(P.PLAN_ID) AS PLAN_ID
                      FROM SCM_MST_PLAN P
                     WHERE P.DIVISION_ID = V_DIVISION_ID
                       AND P.PLAN_CYCLE  = P_PLAN_CYCLE
                       AND P.PLAN_ID     = TRIM(TO_CHAR(N_PRE_PLAN_ID + 1)) ) LOOP
                    N_CUR_PLAN_ID := R_CUR.PLAN_ID;
                    N_ROWCOUNT := N_ROWCOUNT + 1;
                END LOOP;

                IF N_ROWCOUNT = 0 THEN
                    N_CUR_PLAN_ID := 0;
                END IF;

                /* --------------------------------------------------------- */
                /* 당주 Plan ID가 없는 경우만 생성 */
                /* 신규 Division 추가 시 전주 Plan ID 미리 생성 할 것 */
                /* --------------------------------------------------------- */
                IF N_CUR_PLAN_ID = 0 THEN
                    INSERT
                      INTO SCM_MST_PLAN
                         ( DIVISION_ID
                         , PLAN_CYCLE
                         , PLAN_ID
                         , PLAN_NAME
                         , HORIZON_START_DATE
                         , HORIZON_END_DATE
                           /* 20230322 PJ20230691 '사업계획 Plan End Date' 지정 */
                         , ATTRIBUTE1
                         , CREATION_DATE
                         , CREATED_BY
                         , LAST_UPDATE_DATE
                         , LAST_UPDATED_BY )
                    SELECT /* PR_SCM_MST_PLAN */
                           DIVISION_ID
                         , P_PLAN_CYCLE
                         , TRIM(TO_CHAR(TO_NUMBER(PLAN_ID) + 1))
                         , TO_CHAR(TO_DATE(PLAN_NAME, 'YYYYMMDD') + 7, 'YYYYMMDD')
                         , TO_CHAR(TO_DATE(HORIZON_START_DATE, 'YYYYMMDD') + 7, 'YYYYMMDD')
                         , TO_CHAR(TO_DATE(HORIZON_END_DATE, 'YYYYMMDD') + 7, 'YYYYMMDD')
                           /* 20230322 PJ20230691 '사업계획 Plan End Date' 지정 */
                         , TO_CHAR(TO_DATE(ATTRIBUTE1, 'YYYYMMDD') + 7, 'YYYYMMDD')
                         , SYSDATE CREATION_DATE, 'scm_batch' CREATED_BY
                         , SYSDATE LAST_UPDATE_DATE, 'scm_batch' LAST_UPDATED_BY
                      FROM SCM_MST_PLAN T
                     WHERE T.DIVISION_ID = V_DIVISION_ID
                       AND T.PLAN_CYCLE  = P_PLAN_CYCLE
                       AND T.PLAN_ID     = TRIM(TO_CHAR(N_PRE_PLAN_ID));
                   /* COMMIT WORK; */

                    /* --------------------------------------------------------- */
                    /* Insert LOG */
                    /* --------------------------------------------------------- */
                    V_LOG_TYPE := 'APPEND';
                    V_LOG_MESSAGE := 'INSERT INTO scm_mst_plan';
                    /*                       P_PLAN_CYCLE='WEEKLY' 분기 안이고, V_DIVISION_ID 는 NOT NULL 컬럼에서 오며,
                       D_PLAN_NAME 은 위 IF/ELSIF/ELSE 세 갈래에서 모두 대입된다. */
                    V_DESCRIPTION := P_PLAN_CYCLE || ':' || V_DIVISION_ID || ':' || TO_CHAR(D_PLAN_NAME, 'YYYYMMDD');
                    D_EVENT_DATE := SYSDATE;
                    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
                    /* --------------------------------------------------------- */

                END IF; /* IF n_cur_plan_id = 0 THEN */

            END LOOP; /* CURSOR FETCH */

        /* --------------------------------------------------------- */
        /* DAILY Plan ID 생성 */
        /* --------------------------------------------------------- */
        ELSIF P_PLAN_CYCLE = 'DAILY' THEN

            /* 실행 일자 처리 */
            /* DAILY : NULL 이거나 오늘 이후 일자이면 어제 일자로 처리 */
            /*IF (ISNULL(@p_plan_name, '') = '') */
            /*  SET @d_plan_name = DATEADD(DD, -1, GETDATE()) */
            /*ELSE IF @p_plan_name >= CONVERT(CHAR(8), GETDATE(), 112) */
            /*  SET @d_plan_name = DATEADD(DD, -1, GETDATE()) */
            /*ELSE */
            /*  SET @d_plan_name = DATEADD(DD, -1, CONVERT(DATETIME, @p_plan_name)) */

            /* DAILY : NULL 이거나 오늘 이후 일자이면 오늘 일자로 처리 */
            /*                ,CONVERT(CHAR(8), DATEADD(DD, 7, CONVERT (DATE, horizon_end_date)), 112) */
            IF P_PLAN_NAME IS NULL THEN
                D_PLAN_NAME := SYSDATE;
            ELSIF P_PLAN_NAME > TO_CHAR(SYSDATE, 'YYYYMMDD') THEN
                D_PLAN_NAME := SYSDATE;
            ELSE
                D_PLAN_NAME := TO_DATE(P_PLAN_NAME, 'YYYYMMDD');
            END IF;

            /* 전주 WEEKLY Plan ID 찾기 */
            N_PRE_WEEK_PLAN_ID := 0;

            FOR R_PREW IN (
                SELECT /* PR_SCM_MST_PLAN */
                       TO_NUMBER(A.PLAN_ID) AS PLAN_ID
                  FROM ( SELECT P.PLAN_ID
                              , ROW_NUMBER() OVER (ORDER BY P.PLAN_ID) AS "ROWNUM"
                           FROM SCM_MST_PLAN P
                          WHERE P.PLAN_NAME  = TO_CHAR(FN_NEXT_DAY(D_PLAN_NAME, 'MON') - 7 * 2, 'YYYYMMDD') /* 지난 주 월요일 'YYYYMMDD' */
                            AND P.PLAN_CYCLE = 'WEEKLY' ) A
                 WHERE A."ROWNUM" = 1 ) LOOP
                N_PRE_WEEK_PLAN_ID := R_PREW.PLAN_ID;
            END LOOP;

            /* 당주 WEEKLY Plan ID 찾기 */
            N_CUR_WEEK_PLAN_ID := N_PRE_WEEK_PLAN_ID + 1;

            /* --------------------------------------------------------- */
            /* Division별 Daily Plan ID 생성 */
            /* --------------------------------------------------------- */
            V_DIVISION_ID := '0';

            /*               FETCH NEXT FROM div_d_cur INTO @v_division_id; -- 첫 열 Fetch
               WHILE @@FETCH_STATUS = 0 -- 정상 Fetch인 경우
               FETCH NEXT FROM div_d_cur INTO @v_division_id; -- 다음 열 Fetch */
            FOR R_DIV IN (
                SELECT DISTINCT DIVISION_ID
                  FROM SCM_MST_DIVISION
                 ORDER BY DIVISION_ID ) LOOP
                V_DIVISION_ID := R_DIV.DIVISION_ID;

                /* --------------------------------------------------------- */
                /* 신규 Division 추가 시 전주 Plan ID 미리 생성 할 것 */
                /* 1. 월요일 : 전주 월요일 정보 사용하여 생성 */
                /* --------------------------------------------------------- */
                IF V_CUR_MONDAY = TO_CHAR(D_PLAN_NAME, 'YYYYMMDD') THEN

                    /* 전주 DAILY 월요일 Plan ID 찾기 */
                    N_PRE_PLAN_ID := 0;

                    FOR R_PRE IN (
                        SELECT /* PR_SCM_MST_PLAN */
                               TO_NUMBER(A.PLAN_ID) AS PLAN_ID
                          FROM ( SELECT P.PLAN_ID
                                      , ROW_NUMBER() OVER (ORDER BY P.PLAN_ID) AS "ROWNUM"
                                   FROM SCM_MST_PLAN P
                                  WHERE P.PLAN_NAME  = TO_CHAR(FN_NEXT_DAY(D_PLAN_NAME, 'MON') - 7 * 2, 'YYYYMMDD') /* 지난 주 월요일 'YYYYMMDD' */
                                    AND P.PLAN_CYCLE = P_PLAN_CYCLE ) A
                         WHERE A."ROWNUM" = 1 ) LOOP
                        N_PRE_PLAN_ID := R_PRE.PLAN_ID;
                    END LOOP;

                    /* 당일 Plan ID 찾기 */
                    N_CUR_PLAN_ID := 0;
                    N_ROWCOUNT := 0;

                    FOR R_CUR IN (
                        SELECT /* PR_SCM_MST_PLAN */
                               TO_NUMBER(P.PLAN_ID) AS PLAN_ID
                          FROM SCM_MST_PLAN P
                         WHERE P.DIVISION_ID = V_DIVISION_ID
                           AND P.PLAN_CYCLE  = P_PLAN_CYCLE
                           AND P.PLAN_ID     = TRIM(TO_CHAR(N_CUR_WEEK_PLAN_ID)) || '01' ) LOOP /* 당주 월요일 Plan ID */
                        N_CUR_PLAN_ID := R_CUR.PLAN_ID;
                        N_ROWCOUNT := N_ROWCOUNT + 1;
                    END LOOP;

                    IF N_ROWCOUNT = 0 THEN
                        N_CUR_PLAN_ID := 0;
                    END IF;

                    /* --------------------------------------------------------- */
                    /* 당일Plan ID가 없는 경우만 생성 */
                    /* 전주 월요일 정보 사용하여 생성 */
                    /* --------------------------------------------------------- */
                    IF N_CUR_PLAN_ID = 0 THEN
                        INSERT
                          INTO SCM_MST_PLAN
                             ( DIVISION_ID
                             , PLAN_CYCLE
                             , PLAN_ID
                             , PLAN_NAME
                             , HORIZON_START_DATE
                             , HORIZON_END_DATE
                             , CREATION_DATE
                             , CREATED_BY
                             , LAST_UPDATE_DATE
                             , LAST_UPDATED_BY )
                        SELECT /* PR_SCM_MST_PLAN */
                               DIVISION_ID
                             , P_PLAN_CYCLE
                             , TRIM(TO_CHAR(N_CUR_WEEK_PLAN_ID)) || '01'
                             , TO_CHAR(TO_DATE(PLAN_NAME, 'YYYYMMDD') + 7, 'YYYYMMDD')
                             , TO_CHAR(TO_DATE(HORIZON_START_DATE, 'YYYYMMDD') + 7, 'YYYYMMDD')
                             , TO_CHAR(TO_DATE(HORIZON_END_DATE, 'YYYYMMDD') + 7, 'YYYYMMDD')
                             , SYSDATE CREATION_DATE, 'scm_batch' CREATED_BY
                             , SYSDATE LAST_UPDATE_DATE, 'scm_batch' LAST_UPDATED_BY
                          FROM SCM_MST_PLAN T
                         WHERE T.DIVISION_ID = V_DIVISION_ID
                           AND T.PLAN_CYCLE  = P_PLAN_CYCLE
                           AND T.PLAN_ID     = TRIM(TO_CHAR(N_PRE_PLAN_ID));
                      /*  COMMIT WORK; */

                        /* --------------------------------------------------------- */
                        /* Insert LOG */
                        /* --------------------------------------------------------- */
                        V_LOG_TYPE := 'APPEND';
                        V_LOG_MESSAGE := 'INSERT INTO SCM_MST_PLAN : MON';
                        V_DESCRIPTION := P_PLAN_CYCLE || ':' || V_DIVISION_ID || ':' || TO_CHAR(D_PLAN_NAME, 'YYYYMMDD');
                        D_EVENT_DATE := SYSDATE;
                        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
                        /* --------------------------------------------------------- */

                    END IF; /* IF n_cur_plan_id = 0 */

                /* --------------------------------------------------------- */
                /* 2. 월요일 외: 전일 정보 사용하여 생성 */
                /* --------------------------------------------------------- */
                ELSE

                    /* 전일 Plan ID 찾기 */
                    N_PRE_PLAN_ID := 0;

                    FOR R_PRE IN (
                        SELECT /* PR_SCM_MST_PLAN */
                               TO_NUMBER(A.PLAN_ID) AS PLAN_ID
                          FROM ( SELECT P.PLAN_ID
                                      , ROW_NUMBER() OVER (ORDER BY P.PLAN_ID DESC) AS "ROWNUM"
                                   FROM SCM_MST_PLAN P
                                  WHERE P.PLAN_NAME  = TO_CHAR(D_PLAN_NAME - 1, 'YYYYMMDD') /* 어제일자 'YYYYMMDD' */
                                    AND P.PLAN_CYCLE = P_PLAN_CYCLE ) A
                         WHERE A."ROWNUM" = 1 ) LOOP
                        N_PRE_PLAN_ID := R_PRE.PLAN_ID;
                    END LOOP;

                    /* 당일 Plan ID 찾기 */
                    N_CUR_PLAN_ID := 0;
                    N_ROWCOUNT := 0;

                    FOR R_CUR IN (
                        SELECT /* PR_SCM_MST_PLAN */
                               TO_NUMBER(P.PLAN_ID) AS PLAN_ID
                          FROM SCM_MST_PLAN P
                         WHERE P.DIVISION_ID = V_DIVISION_ID
                           AND P.PLAN_CYCLE  = P_PLAN_CYCLE
                           AND P.PLAN_ID     = TRIM(TO_CHAR(N_PRE_PLAN_ID + 1)) ) LOOP
                        N_CUR_PLAN_ID := R_CUR.PLAN_ID;
                        N_ROWCOUNT := N_ROWCOUNT + 1;
                    END LOOP;

                    IF N_ROWCOUNT = 0 THEN
                        N_CUR_PLAN_ID := 0;
                    END IF;

                    /* --------------------------------------------------------- */
                    /* 당일Plan ID가 없는 경우만 생성 */
                    /* 전일 정보 사용하여 생성 */
                    /* --------------------------------------------------------- */
                    IF N_CUR_PLAN_ID = 0 THEN
                        INSERT
                          INTO SCM_MST_PLAN
                             ( DIVISION_ID
                             , PLAN_CYCLE
                             , PLAN_ID
                             , PLAN_NAME
                             , HORIZON_START_DATE
                             , HORIZON_END_DATE
                             , CREATION_DATE
                             , CREATED_BY
                             , LAST_UPDATE_DATE
                             , LAST_UPDATED_BY )
                        SELECT /* PR_SCM_MST_PLAN */
                               DIVISION_ID
                             , P_PLAN_CYCLE
                             , TRIM(TO_CHAR(TO_NUMBER(T.PLAN_ID) + 1))
                             , TO_CHAR(TO_DATE(PLAN_NAME, 'YYYYMMDD') + 1, 'YYYYMMDD')
                             , TO_CHAR(TO_DATE(HORIZON_START_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD')
                             , TO_CHAR(TO_DATE(HORIZON_END_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD') /* END Date도 하루씩 증가 */
                               /*  ,CONVERT(CHAR(8), DATEADD(DD, 0, CONVERT (DATE, horizon_end_date)), 112) -- END Date는 동일 주차일 경우 그대로 유지 */
                             , SYSDATE CREATION_DATE, 'scm_batch' CREATED_BY
                             , SYSDATE LAST_UPDATE_DATE, 'scm_batch' LAST_UPDATED_BY
                          FROM SCM_MST_PLAN T
                         WHERE T.DIVISION_ID = V_DIVISION_ID
                           AND T.PLAN_CYCLE  = P_PLAN_CYCLE
                           AND T.PLAN_ID     = TRIM(TO_CHAR(N_PRE_PLAN_ID));
                     /*   COMMIT WORK; */

                        /* --------------------------------------------------------- */
                        /* Insert LOG */
                        /* --------------------------------------------------------- */
                        V_LOG_TYPE := 'APPEND';
                        V_LOG_MESSAGE := 'INSERT INTO SCM_MST_PLAN : NON MON';
                        V_DESCRIPTION := P_PLAN_CYCLE || ':' || V_DIVISION_ID || ':' || TO_CHAR(D_PLAN_NAME, 'YYYYMMDD');
                        D_EVENT_DATE := SYSDATE;
                        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
                        /* --------------------------------------------------------- */

                    END IF; /* IF n_cur_plan_id = 0 */

                END IF; /* ELSE : MONDAY */

            END LOOP; /* CURSOR FETCH */

        END IF; /* ELSIF p_plan_cycle = 'DAILY' */

        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */

        /* TXN LOG */
        V_LOG_TYPE := 'TXN';

        N_LOG_COUNT := 1;
        V_LOG_MESSAGE := 'SCM_MST_PLAN';
        /* D_PLAN_NAME 은 p_plan_cycle 이 WEEKLY/DAILY 어느 쪽도 아니면 미대입(NULL)이라 */
        V_DESCRIPTION := CASE
                              WHEN P_PLAN_CYCLE IS NULL OR D_PLAN_NAME IS NULL THEN NULL
                              ELSE 'Process Complete.' || ':' || P_PLAN_CYCLE || ':' || TO_CHAR(D_PLAN_NAME, 'YYYYMMDD')
                         END;
        D_EVENT_DATE := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT WORK;
        END IF;


    EXCEPTION
        WHEN OTHERS THEN
            /* ROLLBACK */
            /* ERROR LOG */

            V_LOG_TYPE := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR('ERROR LINE ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE := SYSDATE;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    END;

    /* 종료 LOG */
    V_LOG_TYPE := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := CASE
                          WHEN P_PLAN_CYCLE IS NULL THEN NULL
                          ELSE '[PR_SCM_MST_PLAN]' || ':' || P_PLAN_CYCLE
                     END;
    D_EVENT_DATE := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

END PR_SCM_MST_PLAN;