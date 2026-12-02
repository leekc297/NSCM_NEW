PROCEDURE P_DMF0014_SAVE_CUST_FCST_UPLOAD_DATA
    (
        P_ACTIVE_FLAG           VARCHAR2
       ,P_DIVISION_ID           VARCHAR2
       ,P_SCM_SITE_ID           VARCHAR2
       ,P_CUSTOMER_PROJECT_CODE VARCHAR2
       ,P_CUSTOMER_MODEL        VARCHAR2
       ,P_INCOTERMS             VARCHAR2
       ,P_FCST_TYPE             VARCHAR2
       ,P_DOM_EXP               VARCHAR2
       ,P_MEASURE_GROUP         VARCHAR2
       ,P_MEASURE               VARCHAR2
       ,P_PLANT_SITE_ID         VARCHAR2
       ,P_UPLOAD_UOM            VARCHAR2
       ,P_PROJECT_CODE          VARCHAR2
       ,P_ITEM_ID               VARCHAR2
       ,P_YYYYMMDD              VARCHAR2
       ,P_QTY                   VARCHAR2
       ,P_CREATED_BY            VARCHAR2
       ,O_RESULT_CURSOR         OUT SYS_REFCURSOR
    )
    /*
        * Program ID   : DMF0014_SAVE_CUST_FCST_UPLOAD_DATA
        * Description  : SAVE CUST FCST UPLOAD DATA
        * Program History
        *===================================================================================================
        *   Date       In Charge      Description
        *===================================================================================================
        * 2018. 03. 28    KHSONG     Initial Release PJ20170278 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
        * 2022. 10. 26      KDW2819      [C20221024-000507]CUST FCST Upload 오류 수정
        * 2026.03.24      김준규            [PJ20264226] NextSCM Pilot 설계 및 개발
        */
     AS

        V_IN_PARA_DATA                VARCHAR2(4000);
        V_RECV_ACTIVE_FLAG            CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_ACTIVE_FLAG                 VARCHAR2(4000 CHAR);
        V_DIVISION_ID                 VARCHAR2(4000 CHAR);
        V_SCM_SITE_ID                 VARCHAR2(4000 CHAR);
        V_CUSTOMER_PROJECT_CODE       VARCHAR2(4000 CHAR);
        V_CUSTOMER_MODEL              VARCHAR2(4000 CHAR);
        V_INCOTERMS                   VARCHAR2(4000 CHAR);
        V_FCST_TYPE                   VARCHAR2(4000 CHAR);
        V_DOM_EXP                     VARCHAR2(4000 CHAR);
        V_MEASURE_GROUP               VARCHAR2(4000 CHAR);
        V_MEASURE                     VARCHAR2(4000 CHAR);
        V_PLANT_SITE_ID               VARCHAR2(4000 CHAR);
        V_UPLOAD_UOM                  VARCHAR2(4000 CHAR);
        V_PROJECT_CODE                VARCHAR2(4000 CHAR);
        V_ITEM_ID                     VARCHAR2(4000 CHAR);
        V_YYYYMMDD                    VARCHAR2(4000 CHAR);
        V_QTY                         VARCHAR2(4000 CHAR);
        V_CREATED_BY                  VARCHAR2(4000 CHAR);
        V_DELIMITER                   VARCHAR2(1 CHAR);
        V_MAX_LOOP_CNT                INTEGER := 0;
        V_MST_LOOP_CNT                INTEGER := 0;
        V_PROGRAM_NAME                VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
        V_LOG_TYPE                    VARCHAR2(30 CHAR);
        N_LOG_COUNT                   INTEGER := 0;
        V_LOG_MESSAGE                 VARCHAR2(1000 CHAR);
        V_DESCRIPTION                 VARCHAR2(500 CHAR);
        D_EVENT_DATE                  DATE;
        V_INDEX_ACTIVE_FLAG           INTEGER;
        V_INDEX_DIVISION_ID           INTEGER;
        V_INDEX_SCM_SITE_ID           INTEGER;
        V_INDEX_CUSTOMER_PROJECT_CODE INTEGER;
        V_INDEX_CUSTOMER_MODEL        INTEGER;
        V_INDEX_INCOTERMS             INTEGER;
        V_INDEX_FCST_TYPE             INTEGER;
        V_INDEX_DOM_EXP               INTEGER;
        V_INDEX_MEASURE_GROUP         INTEGER;
        V_INDEX_MEASURE               INTEGER;
        V_INDEX_PLANT_SITE_ID         INTEGER;
        V_INDEX_UPLOAD_UOM            INTEGER;
        V_INDEX_PROJECT_CODE          INTEGER;
        V_INDEX_ITEM_ID               INTEGER;
        V_INDEX_YYYYMMDD              INTEGER;
        V_INDEX_QTY                   INTEGER;
        V_INDEX_CREATED_BY            INTEGER;
        V_P_ACTIVE_FLAG               CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_DIVISION_ID               CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_SCM_SITE_ID               CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_CUSTOMER_PROJECT_CODE     CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_CUSTOMER_MODEL            CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_INCOTERMS                 CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_FCST_TYPE                 CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_DOM_EXP                   CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_MEASURE_GROUP             CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_MEASURE                   CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_PLANT_SITE_ID             CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_UPLOAD_UOM                CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_PROJECT_CODE              CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_ITEM_ID                   CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_YYYYMMDD                  CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_QTY                       CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
        V_P_CREATED_BY                CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (SAVE 다건 ^페이로드 홀더)
    BEGIN

        NULL;

        V_RECV_ACTIVE_FLAG := NULL;
        V_RECV_ACTIVE_FLAG := P_ACTIVE_FLAG;

        -- 멀티처리 변수선언
        V_ACTIVE_FLAG           := NULL;
        V_DIVISION_ID           := NULL;
        V_SCM_SITE_ID           := NULL;
        V_CUSTOMER_PROJECT_CODE := NULL;
        V_CUSTOMER_MODEL        := NULL;
        V_INCOTERMS             := NULL;
        V_FCST_TYPE             := NULL;
        V_DOM_EXP               := NULL;
        V_MEASURE_GROUP         := NULL;
        V_MEASURE               := NULL;
        V_PLANT_SITE_ID         := NULL;
        V_UPLOAD_UOM            := NULL;
        V_PROJECT_CODE          := NULL;
        V_ITEM_ID               := NULL;
        V_YYYYMMDD              := NULL;
        V_QTY                   := NULL;
        V_CREATED_BY            := NULL;

        V_DELIMITER := '^';

        V_P_ACTIVE_FLAG           := RTRIM(P_ACTIVE_FLAG) || '^';
        V_P_DIVISION_ID           := RTRIM(P_DIVISION_ID) || '^';
        V_P_SCM_SITE_ID           := RTRIM(P_SCM_SITE_ID) || '^';
        V_P_CUSTOMER_PROJECT_CODE := RTRIM(P_CUSTOMER_PROJECT_CODE) || '^';
        V_P_CUSTOMER_MODEL        := RTRIM(P_CUSTOMER_MODEL) || '^';
        V_P_INCOTERMS             := RTRIM(P_INCOTERMS) || '^';
        V_P_FCST_TYPE             := RTRIM(P_FCST_TYPE) || '^';
        V_P_DOM_EXP               := RTRIM(P_DOM_EXP) || '^';
        V_P_MEASURE_GROUP         := RTRIM(P_MEASURE_GROUP) || '^';
        V_P_MEASURE               := RTRIM(P_MEASURE) || '^';
        V_P_PLANT_SITE_ID         := RTRIM(P_PLANT_SITE_ID) || '^';
        V_P_UPLOAD_UOM            := RTRIM(P_UPLOAD_UOM) || '^';
        V_P_PROJECT_CODE          := RTRIM(P_PROJECT_CODE) || '^';
        V_P_ITEM_ID               := RTRIM(P_ITEM_ID) || '^';
        V_P_YYYYMMDD              := RTRIM(P_YYYYMMDD) || '^';
        V_P_QTY                   := RTRIM(P_QTY) || '^';
        V_P_CREATED_BY            := RTRIM(P_CREATED_BY) || '^';

        -- GT_SCFU_RESULTS TEMP TABLE
        EXECUTE IMMEDIATE 'TRUNCATE TABLE GT_SCFU_RESULTS';

        -- 시작 LOG
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := NULL;
        D_EVENT_DATE  := SYSTIMESTAMP;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
        V_LOG_MESSAGE := NULL; /*-- <- 변수 재사용을 위하여 초기화해야함 --*/

        -- BEGIN TRY (Oracle: EXCEPTION 블록으로 대체)

        --===================================================================================== GT_SCFU_RESULTS 테이블에 split후 INSERT INTO start
        --###############################################  GT_SCFU_RESULTS 테이블에 split후 insert (START)
        WHILE LENGTH(V_P_DIVISION_ID) > 0 LOOP

            V_INDEX_ACTIVE_FLAG           := INSTR(V_P_ACTIVE_FLAG, '^');
            V_INDEX_DIVISION_ID           := INSTR(V_P_DIVISION_ID, '^');
            V_INDEX_SCM_SITE_ID           := INSTR(V_P_SCM_SITE_ID, '^');
            V_INDEX_CUSTOMER_PROJECT_CODE := INSTR(V_P_CUSTOMER_PROJECT_CODE, '^');
            V_INDEX_CUSTOMER_MODEL        := INSTR(V_P_CUSTOMER_MODEL, '^');
            V_INDEX_INCOTERMS             := INSTR(V_P_INCOTERMS, '^');
            V_INDEX_FCST_TYPE             := INSTR(V_P_FCST_TYPE, '^');
            V_INDEX_DOM_EXP               := INSTR(V_P_DOM_EXP, '^');
            V_INDEX_MEASURE_GROUP         := INSTR(V_P_MEASURE_GROUP, '^');
            V_INDEX_MEASURE               := INSTR(V_P_MEASURE, '^');
            V_INDEX_PLANT_SITE_ID         := INSTR(V_P_PLANT_SITE_ID, '^');
            V_INDEX_UPLOAD_UOM            := INSTR(V_P_UPLOAD_UOM, '^');
            V_INDEX_PROJECT_CODE          := INSTR(V_P_PROJECT_CODE, '^');
            V_INDEX_ITEM_ID               := INSTR(V_P_ITEM_ID, '^');
            V_INDEX_YYYYMMDD              := INSTR(V_P_YYYYMMDD, '^');
            V_INDEX_QTY                   := INSTR(V_P_QTY, '^');
            V_INDEX_CREATED_BY            := INSTR(V_P_CREATED_BY, '^');

            --확인  select v_index_DIVISION_ID as 'v_index_DIVISION_ID';
            IF V_INDEX_DIVISION_ID > 0 THEN
                V_ACTIVE_FLAG           := SUBSTR(V_P_ACTIVE_FLAG, 1, V_INDEX_ACTIVE_FLAG - 1);
                V_DIVISION_ID           := SUBSTR(V_P_DIVISION_ID, 1, V_INDEX_DIVISION_ID - 1);
                V_SCM_SITE_ID           := SUBSTR(V_P_SCM_SITE_ID, 1, V_INDEX_SCM_SITE_ID - 1);
                V_CUSTOMER_PROJECT_CODE := SUBSTR(V_P_CUSTOMER_PROJECT_CODE, 1, V_INDEX_CUSTOMER_PROJECT_CODE - 1);
                V_CUSTOMER_MODEL        := SUBSTR(V_P_CUSTOMER_MODEL, 1, V_INDEX_CUSTOMER_MODEL - 1);
                V_INCOTERMS             := SUBSTR(V_P_INCOTERMS, 1, V_INDEX_INCOTERMS - 1);
                V_FCST_TYPE             := SUBSTR(V_P_FCST_TYPE, 1, V_INDEX_FCST_TYPE - 1);
                V_DOM_EXP               := SUBSTR(V_P_DOM_EXP, 1, V_INDEX_DOM_EXP - 1);
                V_MEASURE_GROUP         := SUBSTR(V_P_MEASURE_GROUP, 1, V_INDEX_MEASURE_GROUP - 1);
                V_MEASURE               := SUBSTR(V_P_MEASURE, 1, V_INDEX_MEASURE - 1);
                V_PLANT_SITE_ID         := SUBSTR(V_P_PLANT_SITE_ID, 1, V_INDEX_PLANT_SITE_ID - 1);
                V_UPLOAD_UOM            := SUBSTR(V_P_UPLOAD_UOM, 1, V_INDEX_UPLOAD_UOM - 1);
                V_PROJECT_CODE          := SUBSTR(V_P_PROJECT_CODE, 1, V_INDEX_PROJECT_CODE - 1);
                V_ITEM_ID               := SUBSTR(V_P_ITEM_ID, 1, V_INDEX_ITEM_ID - 1);
                V_YYYYMMDD              := SUBSTR(V_P_YYYYMMDD, 1, V_INDEX_YYYYMMDD - 1);
                V_QTY                   := SUBSTR(V_P_QTY, 1, V_INDEX_QTY - 1);
                V_CREATED_BY            := SUBSTR(V_P_CREATED_BY, 1, V_INDEX_CREATED_BY - 1);

                V_P_ACTIVE_FLAG           := SUBSTR(V_P_ACTIVE_FLAG, V_INDEX_ACTIVE_FLAG + 1);
                V_P_DIVISION_ID           := SUBSTR(V_P_DIVISION_ID, V_INDEX_DIVISION_ID + 1);
                V_P_SCM_SITE_ID           := SUBSTR(V_P_SCM_SITE_ID, V_INDEX_SCM_SITE_ID + 1);
                V_P_CUSTOMER_PROJECT_CODE := SUBSTR(V_P_CUSTOMER_PROJECT_CODE, V_INDEX_CUSTOMER_PROJECT_CODE + 1);
                V_P_CUSTOMER_MODEL        := SUBSTR(V_P_CUSTOMER_MODEL, V_INDEX_CUSTOMER_MODEL + 1);
                V_P_INCOTERMS             := SUBSTR(V_P_INCOTERMS, V_INDEX_INCOTERMS + 1);
                V_P_FCST_TYPE             := SUBSTR(V_P_FCST_TYPE, V_INDEX_FCST_TYPE + 1);
                V_P_DOM_EXP               := SUBSTR(V_P_DOM_EXP, V_INDEX_DOM_EXP + 1);
                V_P_MEASURE_GROUP         := SUBSTR(V_P_MEASURE_GROUP, V_INDEX_MEASURE_GROUP + 1);
                V_P_MEASURE               := SUBSTR(V_P_MEASURE, V_INDEX_MEASURE + 1);
                V_P_PLANT_SITE_ID         := SUBSTR(V_P_PLANT_SITE_ID, V_INDEX_PLANT_SITE_ID + 1);
                V_P_UPLOAD_UOM            := SUBSTR(V_P_UPLOAD_UOM, V_INDEX_UPLOAD_UOM + 1);
                V_P_PROJECT_CODE          := SUBSTR(V_P_PROJECT_CODE, V_INDEX_PROJECT_CODE + 1);
                V_P_ITEM_ID               := SUBSTR(V_P_ITEM_ID, V_INDEX_ITEM_ID + 1);
                V_P_YYYYMMDD              := SUBSTR(V_P_YYYYMMDD, V_INDEX_YYYYMMDD + 1);
                V_P_QTY                   := SUBSTR(V_P_QTY, V_INDEX_QTY + 1);
                V_P_CREATED_BY            := SUBSTR(V_P_CREATED_BY, V_INDEX_CREATED_BY + 1);

                INSERT /*+ NO_PARALLEL */
                INTO GT_SCFU_RESULTS
                    (V_ACTIVE_FLAG
                    ,V_DIVISION_ID
                    ,V_SCM_SITE_ID
                    ,V_CUSTOMER_PROJECT_CODE
                    ,V_CUSTOMER_MODEL
                    ,V_INCOTERMS
                    ,V_FCST_TYPE
                    ,V_DOM_EXP
                    ,V_MEASURE_GROUP
                    ,V_MEASURE
                    ,V_PLANT_SITE_ID
                    ,V_UPLOAD_UOM
                    ,V_PROJECT_CODE
                    ,V_ITEM_ID
                    ,V_YYYYMMDD
                    ,V_QTY
                    ,V_CREATED_BY)
                VALUES
                    (V_ACTIVE_FLAG
                    ,V_DIVISION_ID
                    ,V_SCM_SITE_ID
                    ,V_CUSTOMER_PROJECT_CODE
                    ,V_CUSTOMER_MODEL
                    ,V_INCOTERMS
                    ,V_FCST_TYPE
                    ,V_DOM_EXP
                    ,V_MEASURE_GROUP
                    ,V_MEASURE
                    ,V_PLANT_SITE_ID
                    ,V_UPLOAD_UOM
                    ,V_PROJECT_CODE
                    ,V_ITEM_ID
                    ,V_YYYYMMDD
                    ,V_QTY
                    ,V_CREATED_BY);
            ELSE
                V_DIVISION_ID   := V_P_DIVISION_ID;
                V_P_DIVISION_ID := NULL;

                INSERT /*+ NO_PARALLEL */
                INTO GT_SCFU_RESULTS
                    (V_ACTIVE_FLAG
                    ,V_DIVISION_ID
                    ,V_SCM_SITE_ID
                    ,V_CUSTOMER_PROJECT_CODE
                    ,V_CUSTOMER_MODEL
                    ,V_INCOTERMS
                    ,V_FCST_TYPE
                    ,V_DOM_EXP
                    ,V_MEASURE_GROUP
                    ,V_MEASURE
                    ,V_PLANT_SITE_ID
                    ,V_UPLOAD_UOM
                    ,V_PROJECT_CODE
                    ,V_ITEM_ID
                    ,V_YYYYMMDD
                    ,V_QTY
                    ,V_CREATED_BY)
                VALUES
                    (V_ACTIVE_FLAG
                    ,V_DIVISION_ID
                    ,V_SCM_SITE_ID
                    ,V_CUSTOMER_PROJECT_CODE
                    ,V_CUSTOMER_MODEL
                    ,V_INCOTERMS
                    ,V_FCST_TYPE
                    ,V_DOM_EXP
                    ,V_MEASURE_GROUP
                    ,V_MEASURE
                    ,V_PLANT_SITE_ID
                    ,V_UPLOAD_UOM
                    ,V_PROJECT_CODE
                    ,V_ITEM_ID
                    ,V_YYYYMMDD
                    ,V_QTY
                    ,V_CREATED_BY);
            END IF;
            -- if end
        END LOOP;
        --###############################################   GT_SCFU_RESULTS 테이블에 split후 insert (END)
        -- Customer Project,Customer Model  잘못들어왔을때 강제 에러발생시킴 start -----------------------------------------------
        --IF (select count(1)  from GT_SCFU_RESULTS where ( select count(1) from DM_MST_CUSTOMER_MODEL
        --    where DIVISION_ID  = v_DIVISION_ID AND CUSTOMER_PROJECT_CODE = v_CUSTOMER_PROJECT_CODE AND SCM_SITE_ID = v_SCM_SITE_ID ) = 0 ) = 0
        -- AND
        -- (select count(1)  from GT_SCFU_RESULTS where ( select count(1) from SCM_MST_SITE_ITEM
        --    where DIVISION_ID  = v_DIVISION_ID AND PROJECT_CODE = v_PROJECT_CODE AND SCM_SITE_ID = v_SCM_SITE_ID ) = 0 ) > 0
        --begin
        -- v_log_type := 'INVALID';
        -- SELECT '['|| v_customer_project_code ||']'|| ' Invalid Customer Project !';
        -- goto err_rtn
        --end
        --IF (select count(1)  from GT_SCFU_RESULTS where ( select count(1) from DM_MST_CUSTOMER_MODEL
        --    where DIVISION_ID  = v_DIVISION_ID AND CUSTOMER_PROJECT_CODE = v_CUSTOMER_PROJECT_CODE AND CUSTOMER_MODEL = v_CUSTOMER_MODEL AND SCM_SITE_ID = v_SCM_SITE_ID ) = 0 ) = 0
        -- AND
        -- (select count(1)  from GT_SCFU_RESULTS where ( select count(1) from SCM_MST_SITE_ITEM
        --    where DIVISION_ID  = v_DIVISION_ID AND PROJECT_CODE = v_PROJECT_CODE AND ITEM_ID = v_CUSTOMER_MODEL AND SCM_SITE_ID = v_SCM_SITE_ID ) = 0 ) > 0
        --begin
        -- v_log_type := 'INVALID';
        -- SELECT '['|| v_customer_project_code ||']'|| ' Invalid Customer Model !';
        -- goto err_rtn
        --end
        -- Customer Project,Customer Model  잘못들어왔을때 강제 에러발생시킴 end  -----------------------------------------------
        --SELECT * FROM GT_SCFU_RESULTS
        --===================================================================================== INSERT INTO 전 DELETE FROM start
        BEGIN
            -- 확인  select * from GT_SCFU_RESULTS
            DELETE FROM DM_PLN_CUSTOMER_PSI
            WHERE  (SELECT COUNT(1)
                    FROM   GT_SCFU_RESULTS G
                    WHERE  1 = 1
                    /* [V20260708-4] 치명 결함 수정 — GT_SCFU_RESULTS 컬럼은 V_ prefix.
                       무prefix 는 GT에 없어 외부 DM_PLN_CUSTOMER_PSI 자기참조(항상 참)로 해석
                       → 저장 1건에도 테이블 전체 삭제되던 버그. G.V_* 로 정확 상관. */
                    AND    G.V_DIVISION_ID = DM_PLN_CUSTOMER_PSI.DIVISION_ID
                    AND    G.V_CUSTOMER_PROJECT_CODE = DM_PLN_CUSTOMER_PSI.CUSTOMER_PROJECT_CODE
                    AND    G.V_CUSTOMER_MODEL = DM_PLN_CUSTOMER_PSI.CUSTOMER_MODEL
                    AND    G.V_SCM_SITE_ID = DM_PLN_CUSTOMER_PSI.SCM_SITE_ID
                    AND    G.V_DOM_EXP = DM_PLN_CUSTOMER_PSI.DOM_EXP
                    AND    G.V_FCST_TYPE = DM_PLN_CUSTOMER_PSI.FCST_TYPE
                    AND    G.V_MEASURE_GROUP = DM_PLN_CUSTOMER_PSI.MEASURE_GROUP
                    AND    G.V_MEASURE = DM_PLN_CUSTOMER_PSI.MEASURE
                    AND    G.V_YYYYMMDD = DM_PLN_CUSTOMER_PSI.YYYYMMDD
                    AND    G.V_INCOTERMS = DM_PLN_CUSTOMER_PSI.INCOTERMS
                    AND    G.V_PLANT_SITE_ID = DM_PLN_CUSTOMER_PSI.PLANT_SITE_ID) > 0;
        END;

        --===================================================================================== INSERT INTO 전 DELETE FROM end
        --===================================================================================== INSERT INTO start
        BEGIN

            INSERT INTO DM_PLN_CUSTOMER_PSI
                SELECT V_DIVISION_ID
                      ,V_CUSTOMER_PROJECT_CODE
                      ,V_CUSTOMER_MODEL
                      ,V_SCM_SITE_ID
                      ,V_DOM_EXP
                      ,V_FCST_TYPE
                      ,V_MEASURE_GROUP
                      ,V_MEASURE
                      ,V_YYYYMMDD
                      ,V_INCOTERMS
                      ,V_PLANT_SITE_ID
                      ,V_PROJECT_CODE
                      ,V_ITEM_ID
                      ,V_QTY
                      ,V_UPLOAD_UOM
                      ,V_CREATED_BY
                      ,SYSDATE
                      ,V_CREATED_BY
                      ,SYSDATE
                      ,'UI' --BATCH_RESULT
                      ,NULL --MST_UPLOAD_UOM
                      ,NULL --MST_UPLOAD_BUCKET_TYPE
                      ,NULL --MST_SUMMARY_BUCKET_TYPE
                      ,NULL --MST_CONVERT_QTY
                      ,NULL --PLAN_WEEK
                      ,NULL --SPLIT_RESULT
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
                FROM   GT_SCFU_RESULTS;

        END;

        --===================================================================================== INSERT INTO end
        -- 시작과 종료일자 사이에 정보를 일괄 update 함. added by ytchoi 180314
        UPDATE DM_PLN_CUSTOMER_PSI
        SET    BATCH_RESULT = 'UI'
        WHERE  (SELECT COUNT(1)
                FROM   (SELECT DIVISION_ID
                              ,SCM_SITE_ID
                              ,CUSTOMER_PROJECT_CODE
                              ,CUSTOMER_MODEL
                              ,INCOTERMS
                              ,FCST_TYPE
                              ,DOM_EXP
                              ,MEASURE_GROUP
                              ,MEASURE
                              ,PLANT_SITE_ID
                              ,MIN(YYYYMMDD) MIN_YYYYMMDD
                              ,MAX(YYYYMMDD) MAX_YYYYMMDD
                        FROM   DM_PLN_CUSTOMER_PSI
                        WHERE  BATCH_RESULT = 'UI'
                        GROUP  BY DIVISION_ID
                                 ,SCM_SITE_ID
                                 ,CUSTOMER_PROJECT_CODE
                                 ,CUSTOMER_MODEL
                                 ,INCOTERMS
                                 ,FCST_TYPE
                                 ,DOM_EXP
                                 ,MEASURE_GROUP
                                 ,MEASURE
                                 ,PLANT_SITE_ID) A
                WHERE  A.DIVISION_ID = DM_PLN_CUSTOMER_PSI.DIVISION_ID
                AND    A.SCM_SITE_ID = DM_PLN_CUSTOMER_PSI.SCM_SITE_ID
                AND    A.CUSTOMER_PROJECT_CODE = DM_PLN_CUSTOMER_PSI.CUSTOMER_PROJECT_CODE
                AND    A.CUSTOMER_MODEL = DM_PLN_CUSTOMER_PSI.CUSTOMER_MODEL
                AND    A.INCOTERMS = DM_PLN_CUSTOMER_PSI.INCOTERMS
                AND    A.FCST_TYPE = DM_PLN_CUSTOMER_PSI.FCST_TYPE
                AND    A.DOM_EXP = DM_PLN_CUSTOMER_PSI.DOM_EXP
                AND    A.MEASURE_GROUP = DM_PLN_CUSTOMER_PSI.MEASURE_GROUP
                AND    A.MEASURE = DM_PLN_CUSTOMER_PSI.MEASURE
                AND    A.PLANT_SITE_ID = DM_PLN_CUSTOMER_PSI.PLANT_SITE_ID
                AND    DM_PLN_CUSTOMER_PSI.YYYYMMDD BETWEEN A.MIN_YYYYMMDD AND A.MAX_YYYYMMDD) > 0;

        --===================================================================================== HISTORY INSERT INTO start
        BEGIN

            INSERT INTO DM_PLN_CUSTOMER_PSI_H
                SELECT V_DIVISION_ID
                      ,SEQ1_DM_PLN_CUSTOMER_PSI_H.NEXTVAL
                      ,V_CUSTOMER_PROJECT_CODE
                      ,V_CUSTOMER_MODEL
                      ,V_SCM_SITE_ID
                      ,V_DOM_EXP
                      ,V_FCST_TYPE
                      ,V_MEASURE_GROUP
                      ,V_MEASURE
                      ,V_YYYYMMDD
                      ,V_INCOTERMS
                      ,V_PLANT_SITE_ID
                      ,V_PROJECT_CODE
                      ,V_ITEM_ID
                      ,TO_NUMBER(V_QTY)
                      ,V_UPLOAD_UOM
                      ,V_CREATED_BY
                      ,SYSDATE
                      ,V_CREATED_BY
                      ,SYSDATE
                      ,'UI'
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
                      ,NULL
                      ,NULL
                      ,NULL
                      ,NULL
                      ,NULL
                      ,NULL
                FROM   GT_SCFU_RESULTS;

        END;

        --===================================================================================== HISTORY INSERT INTO end
        BEGIN
            P_PR_DM_PLN_CUST_FCST_TO_MKT_FCST;
        END;

        COMMIT;

        -- END TRY

        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            -- ERROR LOG
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := 'ERROR_LINE : ' || TO_CHAR(NULL);
            D_EVENT_DATE  := SYSTIMESTAMP;
            NULL;

            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

            -- END CATCH

            -- 종료 LOG
            V_LOG_TYPE    := 'END';
            V_LOG_MESSAGE := '########## END of procedure ##########';
            V_DESCRIPTION := NULL;
            D_EVENT_DATE  := SYSTIMESTAMP;

            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

            RAISE_APPLICATION_ERROR(-20001
                                   ,'[' || V_PROGRAM_NAME || '] SQLCODE=' || SQLCODE || ' / SQLERRM=' || SQLERRM || ' / BACKTRACE=' ||
                                    DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || V_IN_PARA_DATA);
    END P_DMF0014_SAVE_CUST_FCST_UPLOAD_DATA;