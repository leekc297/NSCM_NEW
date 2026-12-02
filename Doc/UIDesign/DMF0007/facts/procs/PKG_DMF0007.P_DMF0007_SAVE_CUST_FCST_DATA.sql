PROCEDURE P_DMF0007_SAVE_CUST_FCST_DATA
(
    P_ACTIVE_FLAG           IN VARCHAR2,
    P_DIVISION_ID           IN VARCHAR2,
    P_PLAN_WEEK             IN VARCHAR2,
    P_CUSTOMER_CODE         IN VARCHAR2,
    P_SCM_SITE_ID           IN VARCHAR2,
    P_MEASURE_GROUP         IN VARCHAR2,
    P_MEASURE               IN VARCHAR2,
    P_VALID_YN              IN VARCHAR2,
    P_CUSTOMER_PSI          IN VARCHAR2,
    P_UPLOAD_UOM            IN VARCHAR2,
    P_UPLOAD_BUCKET_TYPE    IN VARCHAR2,
    P_SUMMARY_BUCKET_TYPE   IN VARCHAR2,
    P_SUMMARY_BUCKET_VALUE  IN VARCHAR2,
    P_SUMMARY_BUCKET_YN     IN VARCHAR2,     -- Y: valid_yn값
    P_EDI_FCST_YN           IN VARCHAR2,
    P_CREATED_BY            IN VARCHAR2,
    O_RESULT_CURSOR         OUT SYS_REFCURSOR
)
/*===================================================================================================
 * Program ID   : DMF0007_SAVE_CUST_FCST_DATA
 * Description  : DM_MST_CUSTOMER_FCST DATA SAVE
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2017. 12. 20    DWOK     Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018. 03. 22    SONGKH Modify
 * 20180806 KHSONG INVALID LOG 생성로직 추가
 * 20191210 KHSONG EDI예약어 MEASURE 등록시 '*' 추가
 * 20221026 KDW2819	[C20221024-000507]CUST FCST Upload 오류 수정
 * 2026.10.08 POJ  MSG00166 문구 반환(Summary Bucket 중복)
 *=================================================================================================*/
AS
    V_MSG                   VARCHAR2(4000 CHAR);    -- 2026.10.08 POJ 저장 검사 오류 문구
    -- 멀티처리 변수선언
    v_active_flag           VARCHAR2(4000 CHAR);
    v_division_id           VARCHAR2(4000 CHAR);
    v_plan_week             VARCHAR2(4000 CHAR);
    v_customer_code         VARCHAR2(4000 CHAR);
    v_scm_site_id           VARCHAR2(4000 CHAR);
    v_measure_group         VARCHAR2(4000 CHAR);
    v_measure               VARCHAR2(4000 CHAR);
    v_valid_yn              VARCHAR2(4000 CHAR);
    v_customer_psi          VARCHAR2(4000 CHAR);
    v_upload_uom            VARCHAR2(4000 CHAR);
    v_upload_bucket_type    VARCHAR2(4000 CHAR);
    v_summary_bucket_type   VARCHAR2(4000 CHAR);
    v_summary_bucket_value  VARCHAR2(4000 CHAR);
    v_summary_bucket_yn     VARCHAR2(4000 CHAR);
    v_edi_fcst_yn           VARCHAR2(4000 CHAR);
    v_created_by            VARCHAR2(4000 CHAR);
    v_dup_flag              PLS_INTEGER := 0;
    n_existence_flag        PLS_INTEGER := 0;
    n_existence_value       VARCHAR2(4000 CHAR);
    n_site_chk              PLS_INTEGER := 0;
    v_site_err_msg          VARCHAR2(1000 CHAR);
    v_delimiter             VARCHAR2(1 CHAR) := '^';
    max_loop_cnt            PLS_INTEGER := 0;
    mst_loop_cnt            PLS_INTEGER := 0;
    V_DUP_CNT               PLS_INTEGER := 0;
    -- LOG 용 변수 설정
    v_log_type              VARCHAR2(100  CHAR);   -- START/END/ERROR/...
    n_log_count             PLS_INTEGER := 0;
    v_log_message           VARCHAR2(4000 CHAR);
    v_description           VARCHAR2(4000 CHAR);
    d_event_date            DATE;
    --VALIDATION용 변수 설정
    SUMMARY_FLAG            PLS_INTEGER := 0;
    -- EXCEPTION 처리용
    V_PROC_INPUT            VARCHAR2(4000 CHAR);
    V_BACKTRACE             VARCHAR2(4000 CHAR);
    V_SQL_CODE              VARCHAR2(100  CHAR);
    V_SQL_ERRMSG            VARCHAR2(1000 CHAR);
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
BEGIN
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;
    -- GTT 세션 통계 설정
    DBMS_STATS.SET_TABLE_PREFS('SCM_MGR','GT_DMF7_RESULTS',     'GLOBAL_TEMP_TABLE_STATS','SESSION');
    DBMS_STATS.SET_TABLE_PREFS('SCM_MGR','GT_DMF7_SITE_CUST_MAP','GLOBAL_TEMP_TABLE_STATS','SESSION');
    DBMS_STATS.SET_TABLE_PREFS('SCM_MGR','GT_DMF7_DELETE_TARGET','GLOBAL_TEMP_TABLE_STATS','SESSION');
    -- GTT TRUNCATE (ON COMMIT PRESERVE ROWS GTT는 시작 시 명시적 TRUNCATE 필수)
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_DMF7_RESULTS';
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_DMF7_SITE_CUST_MAP';
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_DMF7_DELETE_TARGET';
    -- 초기화
    v_active_flag           := NULL;
    v_division_id           := NULL;
    v_plan_week             := NULL;
    v_customer_code         := NULL;
    v_scm_site_id           := NULL;
    v_measure_group         := NULL;
    v_measure               := NULL;
    v_valid_yn              := NULL;
    v_customer_psi          := NULL;
    v_upload_uom            := NULL;
    v_upload_bucket_type    := NULL;
    v_summary_bucket_type   := NULL;
    v_summary_bucket_value  := NULL;
    v_summary_bucket_yn     := NULL;
    v_edi_fcst_yn           := NULL;
    v_created_by            := NULL;
    v_dup_flag              := 0;
    -- 시작 LOG
    v_log_type    := 'START';
    v_log_message := '########## Start of procedure ##########';
    v_description := '';
    d_event_date  := SYSDATE;
    BEGIN PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
    --------------------------------------------------------------------- 프로시저 LOOP 길이를 판단
    max_loop_cnt := SCM_MGR.SCM_ARR_SPL_CNT(P_ACTIVE_FLAG, v_delimiter);
    --------------------------------------------------------------------- WHILE loop START
    WHILE LENGTH(P_ACTIVE_FLAG) > 0 AND mst_loop_cnt < max_loop_cnt
    LOOP
    --------------------------------------------------------------------- mst_loop_cnt 1증가
        mst_loop_cnt := mst_loop_cnt + 1;
    --------------------------------------------------------------------- 각 컬럼들에 대한 split (start)
        v_active_flag          := SCM_MGR.SCM_ARR_SPL_VAL(P_ACTIVE_FLAG,         v_delimiter, mst_loop_cnt);
        v_division_id          := SCM_MGR.SCM_ARR_SPL_VAL(P_DIVISION_ID,         v_delimiter, mst_loop_cnt);
        v_plan_week            := SCM_MGR.SCM_ARR_SPL_VAL(P_PLAN_WEEK,           v_delimiter, mst_loop_cnt);
        IF v_active_flag = 'I' THEN
            SELECT a.ISO_YYYYWW
              INTO v_plan_week
              FROM SCM_MGR.SCM_SYS_CALENDAR_M a
             WHERE a.BASIS_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD');
        END IF;
        v_customer_code        := SCM_MGR.SCM_ARR_SPL_VAL(P_CUSTOMER_CODE,       v_delimiter, mst_loop_cnt);
        v_scm_site_id          := SCM_MGR.SCM_ARR_SPL_VAL(P_SCM_SITE_ID,         v_delimiter, mst_loop_cnt);
        v_measure_group        := SCM_MGR.SCM_ARR_SPL_VAL(P_MEASURE_GROUP,       v_delimiter, mst_loop_cnt);
        v_measure              := SCM_MGR.SCM_ARR_SPL_VAL(P_MEASURE,             v_delimiter, mst_loop_cnt);
        -- 20191210 KHSONG EDI예약어 MEASURE 등록시 '*' 추가
        v_measure := CASE
                         WHEN v_measure = 'Immidiate'             THEN 'Immidiate*'
                         WHEN v_measure = 'Planning_Forecast'     THEN 'Planning_Forecast*'
                         WHEN v_measure = 'Commercial_Agreement'  THEN 'Commercial_Agreement*'
                         ELSE v_measure
                     END;
        v_valid_yn             := SCM_MGR.SCM_ARR_SPL_VAL(P_VALID_YN,            v_delimiter, mst_loop_cnt);
        v_customer_psi         := NVL(SCM_MGR.SCM_ARR_SPL_VAL(P_CUSTOMER_PSI,    v_delimiter, mst_loop_cnt),'/');   -- 2026.10.12 POJ Customer PSI 빈 값 대체값 / 로 변경(AS-IS 대체 없음 · NOT NULL 칸)
        v_upload_uom           := SCM_MGR.SCM_ARR_SPL_VAL(P_UPLOAD_UOM,          v_delimiter, mst_loop_cnt);
        v_upload_bucket_type   := SCM_MGR.SCM_ARR_SPL_VAL(P_UPLOAD_BUCKET_TYPE,  v_delimiter, mst_loop_cnt);
        v_summary_bucket_type  := SCM_MGR.SCM_ARR_SPL_VAL(P_SUMMARY_BUCKET_TYPE, v_delimiter, mst_loop_cnt);
        v_summary_bucket_value := SCM_MGR.SCM_ARR_SPL_VAL(P_SUMMARY_BUCKET_VALUE,v_delimiter, mst_loop_cnt);
        v_edi_fcst_yn          := SCM_MGR.SCM_ARR_SPL_VAL(P_EDI_FCST_YN,         v_delimiter, mst_loop_cnt);
        v_summary_bucket_yn    := SCM_MGR.SCM_ARR_SPL_VAL(P_SUMMARY_BUCKET_YN,   v_delimiter, mst_loop_cnt);
        v_created_by           := SCM_MGR.SCM_ARR_SPL_VAL(P_CREATED_BY,          v_delimiter, mst_loop_cnt);
    --------------------------------------------------------------------- 각 컬럼들에 대한 split (end)
    --------------------------------------------------------------------- 사이트 마스터 정합 검사
    --   화면 그리드의 Sales Site 칸이 사업부로 걸러지지 않아 다른 사업부 사이트까지 고를 수 있다.
    --   그렇게 저장한 행은 조회 프로시저가 사이트 마스터와 맞춰보는 자리에서 빠지므로
    --   저장은 성공했다고 나오는데 조회하면 안 보이는 상태가 된다.
    --   맞춰보는 기준은 조회 프로시저와 똑같이 둔다 —
    --     40         : 사업부 + 사이트   (조회 쪽도 고객 조건이 주석 처리되어 있다)
    --     그 밖의 사업부 : 사업부 + 고객 + 사이트
    --   VALID_YN 은 보지 않는다. 사이트가 나중에 폐기되어도 이미 저장한 행은 남아야 한다.
    SELECT COUNT(*)
      INTO n_site_chk
      FROM SCM_MGR.SCM_MST_SITE S
     WHERE S.DIVISION_ID = v_division_id
       AND S.SCM_SITE_ID = v_scm_site_id
       AND (v_division_id = '40' OR S.END_CUSTOMER = v_customer_code);
    IF n_site_chk = 0 THEN
        ROLLBACK;
        v_site_err_msg := 'Sales Site 가 사이트 마스터에 없습니다. '
                       || 'Div : '           || v_division_id
                       || ' / End Customer : ' || v_customer_code
                       || ' / Sales Site : '   || v_scm_site_id;
        v_log_type    := 'ERROR';
        v_log_message := 'SITE MASTER MISMATCH';
        v_description := v_site_err_msg;
        d_event_date  := SYSDATE;
        BEGIN
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, v_log_type, n_log_count,
                                 v_log_message, v_description, d_event_date);
        END;
        OPEN O_RESULT_CURSOR FOR
        SELECT '1' AS CODE, v_site_err_msg AS MSG, '0' AS EVENT FROM DUAL;
        RETURN;
    END IF;
    v_log_type    := 'ING';
    v_log_message := '';
    v_description := 'v_division_id : ' || v_division_id ||', v_plan_week : ' || v_plan_week ||', v_customer_code :  ' || v_customer_code ||', v_scm_site_id : ' || v_scm_site_id
                 ||',v_summary_bucket_value : ' || v_summary_bucket_value  ||', v_measure_group : ' || v_measure_group ||', v_customer_psi : ' || v_customer_psi  ||', v_measure : ' || v_measure ;
    d_event_date  := SYSDATE;
    BEGIN PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
    ---------------------------------------------------------------------- input data를 temp table 에 저장하여 비교값으로 사용  songkh modify (start)
        INSERT INTO SCM_MGR.GT_DMF7_RESULTS
            ( N_DIVISION_ID, N_PLAN_WEEK, N_CUSTOMER_CODE, N_SCM_SITE_ID, N_SUMMARY_BUCKET_VALUE
            , N_MEASURE_GROUP, N_MEASURE, N_CUSTOMER_PSI, N_VALID_YN )
        VALUES
            ( v_division_id, v_plan_week, v_customer_code, v_scm_site_id, v_summary_bucket_value
            , v_measure_group, v_measure, v_customer_psi, v_summary_bucket_yn );
        -- ON COMMIT PRESERVE ROWS GTT DML 후 COMMIT
        --COMMIT;
        v_dup_flag := 0;
        IF v_summary_bucket_yn = 'N' --v_valid_yn = 'N' / v_summary_bucket_yn
        THEN
            SELECT COUNT(*)
              INTO v_dup_flag
              FROM SCM_MGR.DM_MST_CUSTOMER_FCST
             WHERE DIVISION_ID         = v_division_id
               AND PLAN_WEEK           = v_plan_week
               AND SCM_SITE_ID         = v_scm_site_id
               AND SUMMARY_BUCKET_VALUE = v_summary_bucket_value
               AND MEASURE_GROUP       = v_measure_group
               AND VALID_YN            = 'Y'
               AND CUSTOMER_PSI        = v_customer_psi
               AND MEASURE             <> v_measure
            ;
            SELECT COUNT(1)
              INTO V_DUP_CNT
              FROM SCM_MGR.GT_DMF7_RESULTS
             WHERE N_DIVISION_ID         = v_division_id
               AND N_PLAN_WEEK           = v_plan_week
               AND N_SCM_SITE_ID         = v_scm_site_id
               AND N_SUMMARY_BUCKET_VALUE = v_summary_bucket_value
               AND N_VALID_YN            = 'Y'
               AND N_MEASURE_GROUP       = v_measure_group
               AND N_CUSTOMER_PSI        = v_customer_psi
               AND N_MEASURE             <> v_measure
            ;
            v_dup_flag := v_dup_flag + V_DUP_CNT;
        END IF;
        --------------------------------------------------------------하나의 SCM_SITE_ID 당 하나의 SUMMARY BUCKET TYPE 존재 여부 체크
        SUMMARY_FLAG := 0;
        SELECT COUNT(*)
          INTO SUMMARY_FLAG
          FROM (
                  SELECT DIVISION_ID, SCM_SITE_ID, COUNT(SUMMARY_BUCKET_TYPE) AS COUNT_BUCKET
                    FROM (
                            SELECT DIVISION_ID, SCM_SITE_ID, SUMMARY_BUCKET_TYPE
                              FROM (
                                      SELECT
                                              DIVISION_ID,
                                              PLAN_WEEK,
                                              CUSTOMER_CODE,
                                              SCM_SITE_ID,
                                              MEASURE_GROUP,
                                              MEASURE,
                                              VALID_YN,
                                              CUSTOMER_PSI,
                                              UPLOAD_UOM,
                                              UPLOAD_BUCKET_TYPE,
                                              SUMMARY_BUCKET_TYPE,
                                              SUMMARY_BUCKET_VALUE,
                                              EDI_FCST_YN,
                                              UPLOAD_USER_ID,
                                              CREATED_BY,
                                              CREATION_DATE,
                                              LAST_UPDATED_BY,
                                              LAST_UPDATE_DATE
                                        FROM SCM_MGR.DM_MST_CUSTOMER_FCST
                                       UNION ALL
                                      SELECT
                                              v_division_id,
                                              v_plan_week,
                                              v_customer_code,
                                              v_scm_site_id,
                                              v_measure_group,
                                              v_measure,
                                              v_summary_bucket_yn,
                                              v_customer_psi,
                                              v_upload_uom,
                                              v_upload_bucket_type,
                                              v_summary_bucket_type,
                                              v_summary_bucket_value,
                                              v_edi_fcst_yn,
                                              v_created_by,
                                              v_created_by,
                                              SYSDATE,
                                              v_created_by,
                                              SYSDATE
                                        FROM DUAL
                                   ) T1
                             WHERE VALID_YN     = 'Y'
                               AND SCM_SITE_ID  = v_scm_site_id
                               AND DIVISION_ID  = v_division_id
                               AND MEASURE_GROUP = v_measure_group
                             GROUP BY DIVISION_ID, SCM_SITE_ID, SUMMARY_BUCKET_TYPE
                         ) T1
                   GROUP BY DIVISION_ID, SCM_SITE_ID
                  HAVING COUNT(SUMMARY_BUCKET_TYPE) > 1
               ) T1;
        --SELECT SUMMARY_FLAG AS 'SUMMARY_FLAG'
        IF SUMMARY_FLAG > 0 THEN
            -- 'MSG00166'
            --하나의 SITE에는 두가지 이상의 SUMMARY BUCKET TYPE(DAILY, WEEKLY, MONTHLY)이 설정 될 수 없습니다.
            --기존에 입력된 SUMMARY BUCKET TYPE에 대해 각 날짜별 N으로 저장하여 주십시오.
            ROLLBACK;
            v_log_type    := 'INVALID';
            v_log_message := '########## END of procedure ##########';
            v_description := 'ERR_RTN: INVALID - MSG00166';
            d_event_date  := SYSDATE;
            BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
            BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'END'     , n_log_count, v_log_message, v_description, d_event_date); END;
            EXECUTE IMMEDIATE 'ALTER SESSION DISABLE PARALLEL DML';
            -- 2026.10.08 POJ MSG00166 문구 반환 (START)
            SELECT NVL(MAX(REGEXP_REPLACE(MSG_NM, '[\] ?n[\]r|[\]r[\]n|[\]n|[\]r', CHR(10))), 'MSG00166')
              INTO V_MSG
              FROM SCM_ADM_MSG_M
             WHERE MSG_ID = 'MSG00166'
               AND LANG_CD = (SELECT NVL(MAX(LANG_CD), 'KO')
                                FROM SCM_ADM_USER_M
                               WHERE UPPER(USER_ID) = UPPER(v_created_by));
            OPEN O_RESULT_CURSOR FOR
            -- SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, v_description AS EVENT FROM DUAL;    -- 2026.10.08 POJ 원본
            SELECT '-1' AS CODE, V_MSG AS MSG, v_description AS EVENT FROM DUAL;
            -- 2026.10.08 POJ MSG00166 문구 반환 (END)
            RETURN;
        END IF;
    --------------------------------------------------------------------- input data를 temp table 에 저장하여 비교값으로 사용 songkh modify (end)
    --------------------------------------------------------------------- 데이터 기준값 DAY:20000101 , WEEK : 20000102, MONTH: 20000103 설정하여 MASTER 값으로 사용함
        n_existence_flag := 0;
        n_existence_value := '';
        n_existence_value :=
            CASE
                WHEN v_summary_bucket_type = 'DAILY'   THEN '20000101'
                WHEN v_summary_bucket_type = 'WEEKLY'  THEN '20000102'
                WHEN v_summary_bucket_type = 'MONTHLY' THEN '20000103'
            END;
        ---------------------------------------------------- summary_bucket_type 기준으로 이미 존재하는 데이터를 확인함
        SELECT NVL(COUNT(1), 0)
          INTO n_existence_flag
          FROM SCM_MGR.DM_MST_CUSTOMER_FCST
         WHERE division_id           = v_division_id
           AND plan_week             = v_plan_week
           AND customer_code         = v_customer_code
           AND scm_site_id           = v_scm_site_id
           AND summary_bucket_value  = n_existence_value
           AND measure_group         = v_measure_group
           AND customer_psi          = v_customer_psi
           --AND summary_bucket_value  = v_summary_bucket_value
           AND summary_bucket_type   = v_summary_bucket_type
           AND MEASURE               = v_measure;
        --select n_existence_flag as 'n_existence_flag2'
        --select n_existence_value as 'n_existence_value2'
        ---------------------------------------------------- MASTER 값 INSERT
        IF n_existence_flag = 0 THEN
            --INSERT /*+ APPEND PARALLEL(4) */ INTO DM_MST_CUSTOMER_FCST
            INSERT INTO SCM_MGR.DM_MST_CUSTOMER_FCST
            (  division_id, plan_week, customer_code, scm_site_id, measure_group, measure
            , valid_yn, customer_psi, upload_uom, upload_bucket_type, summary_bucket_type
            , summary_bucket_value, edi_fcst_yn, upload_user_id, created_by, creation_date, last_updated_by, last_update_date )
            VALUES
            (   v_division_id, v_plan_week, v_customer_code, v_scm_site_id, v_measure_group, v_measure
            , 'N', v_customer_psi, v_upload_uom, v_upload_bucket_type, v_summary_bucket_type, n_existence_value
            , v_edi_fcst_yn, v_created_by, v_created_by, SYSDATE, v_created_by, SYSDATE );
        END IF;
        --select * from DM_MST_CUSTOMER_FCST where PLAN_WEEK = '201814' and scm_site_id = 'Ford_US_RDF' order by LAST_UPDATE_DATE
        IF v_dup_flag = 0 THEN
            -- INPUT 데이터 INSERT전 DELETE처리
            DELETE FROM SCM_MGR.DM_MST_CUSTOMER_FCST
             WHERE division_id           = v_division_id
               AND plan_week             = v_plan_week
               AND customer_code         = v_customer_code
               AND scm_site_id           = v_scm_site_id
               AND summary_bucket_value  = v_summary_bucket_value
               AND measure_group         = v_measure_group
               AND customer_psi          = v_customer_psi;
    --------------------------------------------------------------------- INPUT 데이터 INSERT
            --INSERT /*+ APPEND PARALLEL(4) */ INTO DM_MST_CUSTOMER_FCST
            INSERT INTO SCM_MGR.DM_MST_CUSTOMER_FCST
            (  division_id, plan_week, customer_code, scm_site_id, measure_group, measure
            , valid_yn, customer_psi, upload_uom, upload_bucket_type, summary_bucket_type
            , summary_bucket_value, edi_fcst_yn, upload_user_id, created_by, creation_date, last_updated_by, last_update_date )
            VALUES
            (   v_division_id, v_plan_week, v_customer_code, v_scm_site_id, v_measure_group, v_measure
            , v_summary_bucket_yn, v_customer_psi, v_upload_uom, v_upload_bucket_type, v_summary_bucket_type, v_summary_bucket_value
            , v_edi_fcst_yn, v_created_by, v_created_by, SYSDATE, v_created_by, SYSDATE );
    --------------------------------------------------------------------- history insert
            P_PR_DM_MST_CUSTOMER_FCST_HIST(
                v_division_id,
                v_plan_week,
                v_customer_code,
                v_scm_site_id,
                v_summary_bucket_value,
                v_measure_group,
                v_measure,
                v_summary_bucket_yn,    -- valid_yn
                v_customer_psi,
                v_upload_uom,
                v_upload_bucket_type,
                v_summary_bucket_type,
                v_edi_fcst_yn,
                v_created_by,
                v_created_by,
                v_created_by
            );
        END IF;
    END LOOP;
    --------------------------------------------------------------------- WHILE loop END
    --GT_DMF7_RESULTS 통계 수집 (루프 후 JOIN에서 사용하므로 수집 필요)
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => 'SCM_MGR',
        tabname          => 'GT_DMF7_RESULTS',
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
        method_opt       => 'FOR ALL COLUMNS SIZE 1',
        no_invalidate    => FALSE
    );
    -- GT_DMF7_RESULTS
    --INSERT /*+ APPEND PARALLEL(4) */ INTO GT_DMF7_SITE_CUST_MAP
    INSERT /*+ NO_PARALLEL */ INTO GT_DMF7_SITE_CUST_MAP
        (DIVISION_ID, SCM_SITE_ID, MEASURE, START_DAY, END_DAY)
    SELECT DIVISION_ID, SCM_SITE_ID, MEASURE, START_DAY, END_DAY
      FROM (
                SELECT a.DIVISION_ID, a.SCM_SITE_ID, a.MEASURE,
                       a.SUMMARY_BUCKET_VALUE AS START_DAY,
                       CASE WHEN SUMMARY_BUCKET_TYPE = 'WEEKLY'
                            THEN TO_CHAR(FN_NEXT_DAY(TO_DATE(SUMMARY_BUCKET_VALUE, 'YYYYMMDD'), 'SUN'), 'YYYYMMDD')
                            ELSE a.SUMMARY_BUCKET_VALUE
                       END AS END_DAY
                  FROM SCM_MGR.DM_MST_CUSTOMER_FCST a
                 INNER JOIN (SELECT DISTINCT N_DIVISION_ID, N_SCM_SITE_ID FROM SCM_MGR.GT_DMF7_RESULTS) rslt
                         ON a.DIVISION_ID = rslt.N_DIVISION_ID
                        AND a.SCM_SITE_ID  = rslt.N_SCM_SITE_ID
                 WHERE VALID_YN           = 'Y'
                   AND a.MEASURE_GROUP    = 'CUST_FCST'
                   AND a.PLAN_WEEK        = (SELECT MAX(PLAN_WEEK) FROM DM_MST_CUSTOMER_FCST)
                   -- 당주 월요일 이후데이터만
                   AND a.SUMMARY_BUCKET_VALUE >= TO_CHAR(FN_NEXT_DAY(SYSDATE - 7, 'MON'), 'YYYYMMDD')
                   AND SUMMARY_BUCKET_TYPE IN ('DAILY', 'WEEKLY')
               UNION
               SELECT a.DIVISION_ID, a.SCM_SITE_ID, a.MEASURE,
                      CASE WHEN SUMMARY_BUCKET_VALUE =
                                    TO_CHAR(TRUNC(SYSDATE, 'MM') + 1 - 1, 'YYYYMMDD')
                                -- 해당월 1일 (DATEADD(DAY,1,DATEADD(DAY,-DATEPART(DD,getdate()),getdate())) 상당)
                                -- Oracle: TRUNC(SYSDATE,'MM') = 월의 첫날
                           THEN TO_CHAR(FN_NEXT_DAY(SYSDATE - 7, 'MON'), 'YYYYMMDD')
                           ELSE SUMMARY_BUCKET_VALUE
                      END AS START_DAY,
                      -- 해당월 말일: DATEADD(day,-DATEPART(DD,dateadd(month,1,value)),dateadd(month,1,value))
                      TO_CHAR(LAST_DAY(TO_DATE(SUMMARY_BUCKET_VALUE, 'YYYYMMDD')), 'YYYYMMDD') AS END_DAY
                 FROM SCM_MGR.DM_MST_CUSTOMER_FCST a
                INNER JOIN (SELECT DISTINCT N_DIVISION_ID, N_SCM_SITE_ID FROM SCM_MGR.GT_DMF7_RESULTS) rslt
                        ON a.DIVISION_ID = rslt.N_DIVISION_ID
                       AND a.SCM_SITE_ID  = rslt.N_SCM_SITE_ID
                WHERE VALID_YN           = 'Y'
                  AND a.MEASURE_GROUP    = 'CUST_FCST'
                  AND a.PLAN_WEEK        = (SELECT MAX(PLAN_WEEK) FROM DM_MST_CUSTOMER_FCST)
                  AND a.SUMMARY_BUCKET_VALUE >= TO_CHAR(TRUNC(SYSDATE, 'MM'), 'YYYYMMDD')
                  AND SUMMARY_BUCKET_TYPE IN ('MONTHLY')
           ) z;
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => 'SCM_MGR',
        tabname          => 'GT_DMF7_SITE_CUST_MAP',
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
        method_opt       => 'FOR ALL COLUMNS SIZE 1',
        no_invalidate    => FALSE
    );
    /*현재 고치는 CUSTOMER FCST MASTER의 MEASURE로 입력 MARKETING FCST 값이 있는지 VALIDATION */
    --INSERT /*+ APPEND PARALLEL(4) */ INTO GT_DMF7_DELETE_TARGET
    INSERT /*+ NO_PARALLEL */ INTO GT_DMF7_DELETE_TARGET
        (DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, PLANT_SITE_ID)
    SELECT T1.DIVISION_ID,
           T1.SCM_SITE_ID,
           T1.PROJECT_CODE,
           T1.ITEM_ID,
           T1.DOM_EXP,
           T1.FCST_TYPE,
           T1.INCOTERMS,
           T1.PLANT_SITE_ID
      FROM (
                SELECT T1.DIVISION_ID,
                       T1.SCM_SITE_ID,
                       T1.PROJECT_CODE,
                       T1.ITEM_ID,
                       T1.DOM_EXP,
                       T1.FCST_TYPE,
                       T1.INCOTERMS,
                       T1.MEASURE,
                       T1.PLANT_SITE_ID
                  FROM SCM_MGR.DM_PLN_MKT_FCST T1
                 INNER JOIN SCM_MGR.DM_MST_CUSTOMER_FCST T2
                         ON T1.DIVISION_ID = T2.DIVISION_ID
                        AND T1.SCM_SITE_ID  = T2.SCM_SITE_ID
                        AND (T1.MEASURE = T2.MEASURE OR T1.MEASURE = 'CUST_FCST')
                 GROUP BY
                       T1.DIVISION_ID,
                       T1.SCM_SITE_ID,
                       T1.PROJECT_CODE,
                       T1.ITEM_ID,
                       T1.DOM_EXP,
                       T1.FCST_TYPE,
                       T1.INCOTERMS,
                       T1.MEASURE,
                       T1.PLANT_SITE_ID
           ) T1
     INNER JOIN (SELECT DISTINCT N_DIVISION_ID, N_SCM_SITE_ID FROM GT_DMF7_RESULTS) T2
             ON T1.DIVISION_ID = T2.N_DIVISION_ID
            AND T1.SCM_SITE_ID  = T2.N_SCM_SITE_ID
     GROUP BY T1.DIVISION_ID,
              T1.SCM_SITE_ID,
              T1.PROJECT_CODE,
              T1.ITEM_ID,
              T1.DOM_EXP,
              T1.FCST_TYPE,
              T1.INCOTERMS,
              T1.PLANT_SITE_ID
    HAVING COUNT(MEASURE) > 1;
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => 'SCM_MGR',
        tabname          => 'GT_DMF7_DELETE_TARGET',
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
        method_opt       => 'FOR ALL COLUMNS SIZE 1',
        no_invalidate    => FALSE
    );
    DELETE FROM SCM_MGR.DM_PLN_MKT_FCST T1
     WHERE T1.MEASURE = 'CUST_FCST'
       AND EXISTS (
               SELECT 1
                 FROM SCM_MGR.GT_DMF7_DELETE_TARGET T2
                WHERE T1.DIVISION_ID   = T2.DIVISION_ID
                  AND T1.SCM_SITE_ID   = T2.SCM_SITE_ID
                  AND T1.PROJECT_CODE  = T2.PROJECT_CODE
                  AND T1.ITEM_ID       = T2.ITEM_ID
                  AND T1.DOM_EXP       = T2.DOM_EXP
                  AND T1.FCST_TYPE     = T2.FCST_TYPE
                  AND T1.INCOTERMS     = T2.INCOTERMS
                  AND T1.PLANT_SITE_ID = T2.PLANT_SITE_ID
           );
    --INSERT /*+ APPEND PARALLEL(4) */ INTO DM_PLN_MKT_FCST
    INSERT INTO SCM_MGR.DM_PLN_MKT_FCST
         ( DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD
         , QTY, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
         , ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10 ) --2026.11.03 KMW ATTRIBUTE11열 추가로 열 구체적 명시
    SELECT  a.DIVISION_ID, 
            a.PROJECT_CODE,
            a.SCM_SITE_ID,
            a.ITEM_ID,
            a.DOM_EXP,
            a.FCST_TYPE,
            a.INCOTERMS,
            'CUST_FCST',
            a.PLANT_SITE_ID,
            a.YYYYMMDD,
            a.QTY,
            a.CREATED_BY,
            a.CREATION_DATE,
            a.LAST_UPDATED_BY,
            a.LAST_UPDATE_DATE,
            a.ATTRIBUTE1,
            a.ATTRIBUTE2,
            a.ATTRIBUTE3,
            a.ATTRIBUTE4,
            a.ATTRIBUTE5,
            a.ATTRIBUTE6,
            a.ATTRIBUTE7,
            a.ATTRIBUTE8,
            a.ATTRIBUTE9,
            a.ATTRIBUTE10
      FROM DM_PLN_MKT_FCST a
     INNER JOIN (SELECT DISTINCT N_DIVISION_ID, N_SCM_SITE_ID FROM SCM_MGR.GT_DMF7_RESULTS) rslt
             ON a.DIVISION_ID = rslt.N_DIVISION_ID
            AND a.SCM_SITE_ID  = rslt.N_SCM_SITE_ID
     INNER JOIN (SELECT DIVISION_ID, SCM_SITE_ID, MEASURE, START_DAY, END_DAY
                   FROM SCM_MGR.GT_DMF7_SITE_CUST_MAP
                  GROUP BY DIVISION_ID, SCM_SITE_ID, MEASURE, START_DAY, END_DAY) map
             ON a.DIVISION_ID  = map.DIVISION_ID
            AND a.SCM_SITE_ID  = map.SCM_SITE_ID
            AND a.MEASURE      = map.MEASURE
     WHERE a.YYYYMMDD BETWEEN map.START_DAY AND map.END_DAY
       AND a.YYYYMMDD >= TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE - 7, 'MON'), 'YYYYMMDD');
    n_log_count := SQL%ROWCOUNT;
    COMMIT;
    -- 종료 LOG
    v_log_type    := 'END';
    v_log_message := '########## END of procedure ##########';
    v_description := '';
    d_event_date  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, v_log_type, n_log_count, v_log_message, v_description, d_event_date); END;
    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(n_log_count) AS EVENT FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        -- 1) ROLLBACK
        ROLLBACK;
        -- 2) 에러 정보 캡처
        v_log_type    := 'ERROR';
        v_log_message := 'EXCEPTION';
        v_description := '';
        d_event_date  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_ACTIVE_FLAG'          VALUE P_ACTIVE_FLAG,
            'P_DIVISION_ID'          VALUE P_DIVISION_ID,
            'P_PLAN_WEEK'            VALUE P_PLAN_WEEK,
            'P_CUSTOMER_CODE'        VALUE P_CUSTOMER_CODE,
            'P_SCM_SITE_ID'          VALUE P_SCM_SITE_ID,
            'P_MEASURE_GROUP'        VALUE P_MEASURE_GROUP,
            'P_MEASURE'              VALUE P_MEASURE,
            'P_VALID_YN'             VALUE P_VALID_YN,
            'P_CUSTOMER_PSI'         VALUE P_CUSTOMER_PSI,
            'P_UPLOAD_UOM'           VALUE P_UPLOAD_UOM,
            'P_UPLOAD_BUCKET_TYPE'   VALUE P_UPLOAD_BUCKET_TYPE,
            'P_SUMMARY_BUCKET_TYPE'  VALUE P_SUMMARY_BUCKET_TYPE,
            'P_SUMMARY_BUCKET_VALUE' VALUE P_SUMMARY_BUCKET_VALUE,
            'P_SUMMARY_BUCKET_YN'    VALUE P_SUMMARY_BUCKET_YN,
            'P_EDI_FCST_YN'          VALUE P_EDI_FCST_YN,
            'P_CREATED_BY'           VALUE P_CREATED_BY
        );
        V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        -- 3) 에러 로그 기록
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                V_PROGRAM_NAME, v_log_type, n_log_count, v_log_message,
                v_description, d_event_date, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;
        -- 4) 에러 전파 (O_RESULT_CURSOR 미오픈)
        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0007_SAVE_CUST_FCST_DATA;