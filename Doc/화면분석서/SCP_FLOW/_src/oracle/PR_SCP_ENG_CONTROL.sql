-- ZIOUI1 SCM_MGR.PR_SCP_ENG_CONTROL LAST_DDL 2026-12-15 19:41:44 조회 2026-12-15
PROCEDURE         PR_SCP_ENG_CONTROL
    ( p_modeling_id1    IN VARCHAR2
    , p_plan_type1      IN VARCHAR2
)
/*
 * Program ID   : PR_SCP_ENG_CONTROL
 * Description  : Plan Control
 * OutTable     :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2017.12.01   KSG            Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 *.........................................................................................
 *.........................................................................................
 *.........................................................................................
 * 2026.10.01   JCH            Engine Change(Thi-ra to Opt)
 * 2026.11.29   JCH            최적화 Version(SCP_OPMZ_PLAN_M) 계획 종료일 Hard-coding(시작일+365) 제거 —
 *                             GSCM 엔진 구간 산식으로 산출 : 해당 계획(SCM_MST_PLAN)의 HORIZON_END_DATE
 *                             + ADD_PLAN_PERIOD 룩업(주)×7. 룩업 없으면 HORIZON_END_DATE 그대로,
 *                             구간 행 없으면 기존값(시작일+365). FRZ 종료일 3종도 동일 적용.
 *                             계획 조회에 사업부·주기 조건 보강(전 사업부 공용 PLAN_ID 다건 조회 방지)
 * 2026.12.01   AJS            PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED 호출 다음에
 *                             PR_SCP_ANL_RTF_SIMULATION_FIXED 호출 추가(RTF·MKT_FCST·Ship Req. 생성).
 *                             기준정보·생성 기간은 NULL 로 넘겨 내부 자동 결정. 결과 코드 로그 기록,
 *                             예외는 블록 안에서 가둬 계획 작업 중단 방지
 * 2026.12.15   AJS            E20261104-001011 82 사업부일 때 PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC 호출 추가
 */
IS
    /* --SET TRANSACTION ISOLATION LEVEL READ COMMITTED; */

     /* 20180228 프로시저 속도 개선을 위해서 입력변수를 일반변수로 변경함 */
    p_modeling_id   VARCHAR2(4000 CHAR) := p_modeling_id1 ;
    p_plan_type     VARCHAR2(4000 CHAR) := p_plan_type1 ;

    v_stat_cd       VARCHAR2(50 CHAR); /* Engine Status Input 용 변수 */

    /* LOG 용 변수 설정 */
    v_program_name  VARCHAR2(150 CHAR) := 'PR_SCP_ENG_CONTROL';
    v_log_type      VARCHAR2(30 CHAR); /* START/END/ERROR/... */
    n_log_count     PLS_INTEGER := 0;
    v_log_message   VARCHAR2(1000 CHAR);
    v_description   VARCHAR2(500 CHAR);
    v_table_id      VARCHAR2(150 CHAR) := '';
    d_event_date    DATE;

    v_master_id         VARCHAR2(4000 CHAR);
    v_division_id       VARCHAR2(30 CHAR);
    v_plan_cycle        VARCHAR2(4000 CHAR);
    v_plan_name         VARCHAR2(30 CHAR);
    v_plan_id           VARCHAR2(4000 CHAR);
    v_engine_plan_id    VARCHAR2(4000 CHAR);
    n_plan_seq          PLS_INTEGER;
    v_outversion_id     VARCHAR2(4000 CHAR);

    n_pre_plan_id       PLS_INTEGER := 0;
    n_cur_plan_id       PLS_INTEGER := 0;
    n_pre_week_plan_id  PLS_INTEGER := 0;
    n_cur_week_plan_id  PLS_INTEGER := 0;
    v_cur_day           VARCHAR2(8 CHAR) := TO_CHAR(SYSDATE, 'YYYYMMDD'); /* 당일 YYYYMMDD */
    v_cur_monday        VARCHAR2(8 CHAR) := TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD'); /* 당주 월요일 YYYYMMDD */
    d_plan_name         DATE;
    v_eng_flag          VARCHAR2(10 CHAR);
    n_eng_time          PLS_INTEGER := 0;
    v_version_name      VARCHAR2(100 CHAR);

    /* 최적화 계획 종료일 (GSCM 구간 — PKG_SCP0123 동일 규칙) */
    v_opmz_add_plan_period    VARCHAR2(30 CHAR);
    v_opmz_weekday      PLS_INTEGER;
    v_opmz_monday       VARCHAR2(8 CHAR);
    v_opmz_sunday       VARCHAR2(8 CHAR);
    v_opmz_plan_end     VARCHAR2(8 CHAR);

    v_rows              PLS_INTEGER;
    v_plan_status       PLS_INTEGER := 0;
    v_sms_desc          VARCHAR2(4000 CHAR);
    v_plan_summary1     VARCHAR2(4000 CHAR);
    v_plan_summary2     VARCHAR2(4000 CHAR);

    x_db_name           VARCHAR2(100 CHAR);
    v_db_name           VARCHAR2(100 CHAR);

    v_division_group    VARCHAR2(30 CHAR);    /* (2022.04.01) 변수추가 */
    v_eng_nwdrive_cnt   PLS_INTEGER := 0;     /* 2022.06.15 변수추가 */

    v_rc                SYS_REFCURSOR;        /* 2026.10.13 JCH : PKG_SCP0049.P_SAVE_NEW_VERSION OUT 커서 수신용 */
    v_anl_plan_id       VARCHAR2(100 CHAR);
    O_RETURN            NUMBER;

    /* PR_SCP_ANL_RTF_SIMULATION_FIXED OUT 수신용 — 성패를 OUT 으로만 반환하는 구조라 별도 변수 필요 */
    v_rtf_result_code   VARCHAR2(10 CHAR);
    v_rtf_err_message   VARCHAR2(4000 CHAR);

    v_fn_pre_plan_type       VARCHAR2(4000 CHAR); /* Confirm Flag 값이'Y'인 직전 plan_type (plan_type는 PR->MA->SE->FN 순, ex) 현재 'FN' ->  이전은 'SE') */
    d_fn_pre_plan_seq        PLS_INTEGER;         /* Confirm Flag 값이'Y'인 직전 plan_type의 최종 seq */
    v_fn_pre_engine_plan_id  VARCHAR2(4000 CHAR); /* Confirm Flag 값이'Y'인 직전 engine_plan_id */

    v_version_id        VARCHAR2(30 CHAR);  /* 20210405  PJ20209642 Version ID */
    v_mc_setup_yn       VARCHAR2(1 CHAR);   /* 20220418  PJ20216891 M/C 적용 여부 추가 */
  BEGIN

  /* 시작 LOG */
    v_log_type := 'START';
    v_log_message := '########## Start of procedure ##########';
    v_description := p_modeling_id || ' / ' || p_plan_type ;
    d_event_date := SYSDATE;

    PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

    v_rows := 0;

    /* ----------------------------------------------------------
       실행용 변수 설정
       ---------------------------------------------------------- */
    /* 1. Master ID / Division ID / Plan Cycle / Planname */
    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '1', v_description, d_event_date);

    BEGIN
      SELECT /* PR_SCP_ENG_CONTROL */
             m.enterprise  /* v_master_id */
           , m.division_id /* v_division_id */
           , m.plan_cycle  /* v_plan_cycle */
           , CASE WHEN m.plan_cycle = 'WEEKLY'
                  THEN
                    TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD') /* weekly (당주 월요일) */
                  ELSE
                    TO_CHAR(SYSDATE - 1, 'YYYYMMDD') /* daily (전일자) */
             END
        INTO v_master_id
           , v_division_id
           , v_plan_cycle
           , v_plan_name
        FROM scm_mst_modeling m
       WHERE m.modeling_id = p_modeling_id1 ; /* '1'; -- v_master_id */
    EXCEPTION
      WHEN NO_DATA_FOUND THEN NULL; /* 2026.10.13 JCH : MSSQL 은 0건이면 변수 유지 — 동일 동작 */
    END;
    /* SELECT '1. ==>      ', @v_master_id as master_id, @v_division_id as division_id , @v_division_id as division_id , @v_plan_cycle as plan_cycle , @v_plan_name as plan_name; */

    /* 2. Plan ID */
    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '2', v_description, d_event_date);
    BEGIN
      SELECT /* PR_SCP_ENG_CONTROL */
             p.plan_id /* v_plan_id */
        INTO v_plan_id
        FROM scm_mst_plan p
       WHERE p.division_id = v_division_id
         AND p.plan_cycle  = v_plan_cycle
         AND p.plan_name   = v_plan_name;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN NULL; /* 2026.10.13 JCH : MSSQL 은 0건이면 변수 유지 — 동일 동작 */
    END;
    /* SELECT '2. ==>      ', @@v_plan_id as plan_id; */

    /* 3. Plan seq : 처음이면 1, 아니면 MAX(Seq) + 1 */
    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '3', v_description, d_event_date);
    SELECT /* PR_SCP_ENG_CONTROL */
           NVL(MAX(p.plan_seq), 0) + 1 /* n_plan_seq */
      INTO n_plan_seq
      FROM scm_mst_plan_detail p
     WHERE p.modeling_id = p_modeling_id
       AND p.division_id = v_division_id
       AND p.plan_id     = v_plan_id
       AND p.plan_type   = p_plan_type  /* 20180219 추가 (plan_type 별 seq 구하기 위해서 수정함) */
    ;

    /* IF (@n_plan_seq = null)  select @n_plan_seq = ISNULL(@n_plan_seq,1)
       2026.10.13 JCH : 원문의 위 분기는 항상 거짓(= null 비교)이라 수행되지 않는 문장 — 주석 보존 */
    /* SELECT '3. ==>      ', @n_plan_seq as plan_seq; */

    /* 4. Engine Plan ID */
    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '4', v_description, d_event_date);

    v_engine_plan_id := v_division_id || '-' || v_plan_name || '-' || p_plan_type || '-' || LPAD(TO_CHAR(n_plan_seq), 2, '0'); /* Opt 호출용 Engine ID */
    v_version_name   := v_division_id || '-' || v_plan_name || '-' || p_plan_type || '-' || LPAD(TO_CHAR(n_plan_seq), 2, '0');

    /* 5. DIVISION GROUP */
    /*------------------------------------------------------------------
     * Division Group 정의  (2022.04.04: Joint Venture 사업부 추가)
        - JV사업부 코드(81_UC, EE_UC)추가되면서 division_id만으로는 사업부별 로직분개시 구분값으로 활용 불가.
        - 40, 81, 82, EE 등 사업부별 로직전개에 사용할 기준값을 (attribute3)컬럼에 정의하고 변수 '@v_division_group'로 처리
        - 기존의 division_id 분개로직을 division_group 기준으로 대체하여 사용한다.
        - 예) division_group: 81 >> division_id: 81 , 81_UC
    ----------------------------------------------------------------------*/
    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '5', v_description, d_event_date);
    BEGIN
      SELECT di.attribute3
        INTO v_division_group
        FROM scm_mst_division di
       WHERE di.valid_yn    = 'Y'
         AND di.division_id = v_division_id ;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN NULL; /* 2026.10.13 JCH : MSSQL 은 0건이면 변수 유지 — 동일 동작 */
    END;


    /* ---------------------------------------------
       Plan Version 저장 작업 Call : 20190709
         오류 발생해도 Plan 작업은 정상 수행되어야 함
       --------------------------------------------- */
    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '6', v_description, d_event_date);
    BEGIN
        IF p_plan_type IN ('MA', 'SE', 'FN', 'TM', 'BF') THEN /* PR/TE는 FP Plan Cutoff 시 한 번 수행 */
          PR_SCM_MST_PLAN_FP_RELEASE_ID(v_plan_name, v_plan_id, p_modeling_id, TO_CHAR(n_plan_seq), p_plan_type, v_division_id);
        END IF;
    EXCEPTION
      WHEN OTHERS THEN
        v_log_type := 'TXN'; /* 오류 발생해도 Plan 작업은 정상 수행되어야 함 */
    END;

    /* ------------------------------------- */
    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '7', v_description, d_event_date);
    BEGIN
        /* 2026.10.13 JCH : MSSQL 단독 프로시저 SCP0049_SAVE_NEW_VERSION 은 Oracle 에서 PKG_SCP0049.P_SAVE_NEW_VERSION 으로 이관됨 — OUT 커서는 받고 바로 닫는다 */
        PKG_SCP0049.P_SAVE_NEW_VERSION( p_today_yyyymmdd   => v_cur_day
                                      , p_chk_bp           => 'N'
                                      , p_chk_rp           => 'N'
                                      , p_chk_scp          => 'Y'
                                      , p_version_division => v_division_id
                                      , p_version_name     => v_version_name
                                      , p_update_id        => 'scp_batch'
                                      , o_result_cursor    => v_rc );
        IF v_rc%ISOPEN THEN
          CLOSE v_rc;
        END IF;

        --임시 주석 처리 :: 속도 issue 해결
    EXCEPTION
      WHEN OTHERS THEN
        /* 오류 발생해도 SMS 전송 후 Plan 작업은 정상 수행되어야 함 */
        /* ----------------------------------------------------------
           SMS 전송 : Plan ERROR (20)
           ---------------------------------------------------------- */
        v_sms_desc := v_master_id || '::' || p_plan_type || ' : Capa Error' ;
        SCM_ADM_SMS_SEND_BATCH(20, v_sms_desc);
        /* ---------------------------------------------------------- */
    END;

    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '7.1', v_description, d_event_date);
    --PR_SCP_MST_WORKING_TIME_COPY_FROM_FP(v_division_id);

    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '7.2', v_description, d_event_date);
    --PR_SCP_MST_LOSS_TIME_COPY_FROM_FP(v_division_id);

    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '7.3', v_description, d_event_date);
    --PR_SCP_MST_TACT_TIME_EXCEPT_COPY_FROM_FP(v_division_id);

    --  2026.12.15 AJS (START)
    /* E20261104-001011 ESS DEMAND GROUP MASTER 데이터 NET DEMAND 정보로 생성. */
    IF v_division_id = '82' THEN
        PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC;
    END IF;
    --  2026.12.15 AJS (END)


    PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '8', v_description, d_event_date);
    BEGIN
        /* ----------------------------------------------------------
           Engine 실행 로직 Start
           ----------------------------------------------------------
           ----------------------------------------------------------
           1. Engine Input Create
           ---------------------------------------------------------- */
        v_log_type := 'TXN';
        n_log_count := NVL(SQL%ROWCOUNT, 0);
        v_log_message := 'Plan Input';
        v_description := 'Start Plan Input... ' || ' / ' || v_engine_plan_id ;
        d_event_date := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '9', v_description, d_event_date);
        /* 1) @v_fn_pre_plan_type */
        v_fn_pre_plan_type := (CASE WHEN p_plan_type = 'MA' THEN 'PR'
                                    WHEN p_plan_type = 'TM' THEN 'TE'
                                    WHEN p_plan_type = 'SE' THEN 'MA'
                                    /* 20240703 E20240702-000797 : 81, 81_HM, 81_ST FN Plan - MA Plan 사용 */
                                    WHEN p_plan_type = 'FN' THEN CASE  WHEN v_division_id = '82'     THEN 'SE' /* 82 SE 존재 */
                                                                       /* 2024.11.26 소형 추가  2025.07.30 소형 SE 제거 (CSR : E20250724-001388) */
                                                                       /* WHEN v_division_id = '40'     THEN 'SE' */
                                                                       WHEN v_division_id = '81_UC'  THEN 'PR' /* UC는 PR 만 존재 */
                                                                       WHEN v_division_id = '81_HD'  THEN 'PR' /* PR 만 존재 */
                                                                       ELSE 'MA'
                                                                 END
                                  /*  WHEN @p_plan_type = 'FN' THEN CASE  WHEN @v_division_id = '40'                THEN 'MA' --~2023.02.24:소형은 SEMI없음.
                                                                        WHEN @v_division_comp NOT IN ('LG', 'HM', 'ST') THEN 'PR' -- 2023.07.05: HM/ST 는 자동차(81)와 동일하게 설정, 2023.04.25: JV 설정, 2024.02.29 : ST
                                                                            ELSE 'SE'
                                                                                END */
                                    /* 20231018 PJ20230692 도전과제 계획 : BF 이전 Plan Type(BP) 설정 */
                                    WHEN p_plan_type = 'BF' THEN 'BP'
                                    END) /* 직전 plan_type */
        ;
        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '10', v_description, d_event_date);
        /* 2) @d_fn_pre_plan_seq */
        SELECT MAX(plan_seq)
          INTO d_fn_pre_plan_seq
          FROM scm_mst_plan_detail
         WHERE modeling_id  = p_modeling_id
           AND division_id  = v_division_id
           AND plan_id      = v_plan_id
           AND plan_type    = v_fn_pre_plan_type
           AND confirm_flag = 'Y';

        /* 20180534 Confirm된 이전 Plan Seq가 없는 경우 MAX(plan_aeq) 사용 및 자동 Confirm 처리 */
        IF d_fn_pre_plan_seq IS NULL
        THEN
            SELECT MAX(plan_seq)
              INTO d_fn_pre_plan_seq
              FROM scm_mst_plan_detail
             WHERE modeling_id  = p_modeling_id
               AND division_id  = v_division_id
               AND plan_id      = v_plan_id
               AND plan_type    = v_fn_pre_plan_type
               AND plan_status  = '1' ;

            /* 자동 Confirm 시 실행 */
            UPDATE scm_mst_plan_detail
               SET CONFIRM_FLAG = NULL /* 2026.11.09 JCH : 원문 '' — Oracle 은 ''=NULL, CONFIRM_DATE 는 DATE 타입이라 NULL 로 초기화 */
                 , CONFIRM_USER = NULL
                 , CONFIRM_DATE = NULL
                 , LAST_UPDATE_DATE = SYSDATE   /* 2026.12.09 ETL 증분 동기화용 LAST_UPDATE_DATE 갱신. KMW */
             WHERE modeling_id = p_modeling_id
               AND division_id = v_division_id
               AND plan_id     = v_plan_id
               AND plan_type   = v_fn_pre_plan_type ;

            UPDATE scm_mst_plan_detail
               SET CONFIRM_FLAG = 'Y'
                 , CONFIRM_USER = 'scp_batch'
                 , CONFIRM_DATE = SYSDATE
                 , LAST_UPDATE_DATE = SYSDATE   /* 2026.12.09 ETL 증분 동기화용 LAST_UPDATE_DATE 갱신. KMW */
             WHERE modeling_id = p_modeling_id
               AND division_id = v_division_id
               AND plan_id     = v_plan_id
               AND plan_type   = v_fn_pre_plan_type
               AND plan_seq    = d_fn_pre_plan_seq ;

            /* 엔진결과 외부시스템 인터페이스 처리 실행 */

        END IF; /* IF @d_fn_pre_plan_seq IS NULL */

        /* 3) @v_fn_pre_engine_plan_id */
        v_fn_pre_engine_plan_id :=v_division_id || '-' || v_plan_id || '-' || v_fn_pre_plan_type || '-' || LPAD(TO_CHAR(d_fn_pre_plan_seq), 2, '0') ;

        /* ----------------------------------------------------------
           5. Plan Detail / 엔진제어용 Flag 정보 생성
           ---------------------------------------------------------- */
        /* 20210405  PJ20209642 Version ID */
        SELECT MAX(version_id)
          INTO v_version_id
          FROM scm_master_version_info_h_sn
         WHERE division_id  = v_division_id
           AND scp_use_flag = 'Y'
        ;

        /*********************************************************************************
        --6. M/C Setup 여부 Check
        **********************************************************************************/
        /* 6.1 M/C Setup값 */
        BEGIN
          SELECT NVL(a.segment2, 'N')
            INTO v_mc_setup_yn
            FROM scm_adm_lookup_master_detail a
           WHERE a.lookup_type = 'MODEL_SETUP_YN'
             AND a.SEGMENT1    = v_division_id
          ;
        EXCEPTION
          WHEN NO_DATA_FOUND THEN NULL; /* 2026.11.09 JCH : MSSQL 은 0건이면 변수 유지 — 아래 Validation 에서 'N' 보정 */
        END;

        /* 6.2 M/C Setup Validation Check */
        IF v_mc_setup_yn IS NULL OR v_mc_setup_yn != 'Y'
        THEN
            v_mc_setup_yn := 'N';
        END IF;

        DELETE
          FROM /* PR_SCP_ENG_IN_FN_ALL */
               scm_mst_plan_detail
         WHERE modeling_id = p_modeling_id
           AND division_id = v_division_id
           AND plan_id     = v_plan_id
           AND plan_seq    = n_plan_seq
           AND plan_type   = p_plan_type
        ;

        /* SELECT '5.delete scm_mst_plan_detail==>  ', @@ROWCOUNT; */

        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '11', v_description, d_event_date);
        /* 5.2 Plan Detail Insert */
        INSERT INTO scm_mst_plan_detail
              ( modeling_id
              , division_id
              , plan_id
              , plan_seq
              , input_start_date
              , plan_status
              , run_type
              , plan_type
              , plan_type_description
              , base_seq
              , display_yn
              , attribute1 /* 20210405  PJ20209642 Version ID */
              , creation_date
              , created_by
              , last_update_date
              , last_updated_by
              )
        SELECT p_modeling_id
             , xsm.division_id
             , v_plan_id
             , n_plan_seq       AS seq
             , SYSDATE          AS input_start_date
             , '0'              AS status
             , xsm.engine_type  AS run_type
             , p_plan_type      AS plan_type
             ,(SELECT x.description
               FROM   scm_adm_lookup_master_detail x
               WHERE  1=1
               AND    x.lookup_type = 'PLAN_TYPE'
               AND    x.valid_yn    = 'Y'
               AND    x.segment1    = p_plan_type
              )                 AS plan_type_desc
             , n_plan_seq       AS base_seq
             , 'N'              AS display_yn
             , v_version_id /* 20210405  PJ20209642 Version ID */
             , SYSDATE          AS creation_date
             , 'scp_batch'      AS created_by
             , SYSDATE          AS last_update_date
             , 'scp_batch'      AS last_updated_by
        FROM   scm_mst_modeling xsm
        WHERE  xsm.modeling_id = p_modeling_id
        ;

        /*********************************************************************************
        --PROD % SHIPMENT ANL 생성(Engine 에러 발생해도 생성되어야함)
        **********************************************************************************/
        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, 'Generate PR_SCP_ANL_PRODUCTION_PLAN_FIXED', v_description, d_event_date);

        PR_SCP_ANL_PRODUCTION_PLAN_FIXED
                                    ( P_PLAN_CYCLE          => 'WEEKLY'
                                    , P_PLAN_START_YYYYMMDD => v_plan_name
                                    , P_PLAN_ID             => v_plan_id
                                    , P_MODELING_ID         => p_modeling_id
                                    , P_SEQ                 => n_plan_seq
                                    , P_PLAN_TYPE           => p_plan_type
                                    , P_MASTER_ID           => v_division_id || '::WEEKLY'
                                    , P_DIVISION_ID         => v_division_id
                                    , P_ENGINE_PLAN_ID      => v_engine_plan_id
                                    , P_USER_ID             => 'scp_batch'
                                    , O_RETURN              => O_RETURN
                                    );

        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, 'Generate PR_SCP_ANL_SHIPMENT_PLAN_FG_FIXED', v_description, d_event_date);

        PR_SCP_ANL_SHIPMENT_PLAN_FG_FIXED
                                    ( P_PLAN_CYCLE          => 'WEEKLY'
                                    , P_PLAN_START_YYYYMMDD => v_plan_name
                                    , P_PLAN_ID             => v_plan_id
                                    , P_MODELING_ID         => p_modeling_id
                                    , P_SEQ                 => n_plan_seq
                                    , P_PLAN_TYPE           => p_plan_type
                                    , P_MASTER_ID           => v_division_id || '::WEEKLY'
                                    , P_DIVISION_ID         => v_division_id
                                    , P_ENGINE_PLAN_ID      => v_engine_plan_id
                                    , P_USER_ID             => 'scp_batch'
                                    , O_RETURN              => O_RETURN
                                    );

        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, 'Generate PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED', v_description, d_event_date);

        PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED
                                    ( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                    , P_PLAN_START_YYYYMMDD => v_plan_name
                                    , P_PLAN_ID             => v_plan_id
                                    , P_MODELING_ID         => p_modeling_id
                                    , P_SEQ                 => n_plan_seq
                                    , P_PLAN_TYPE           => p_plan_type
                                    , P_MASTER_ID           => v_division_id || '::WEEKLY'
                                    , P_DIVISION_ID         => v_division_id
                                    , P_ENGINE_PLAN_ID      => v_engine_plan_id
                                    , P_USER_ID             => 'scp_batch'
                                    , O_RETURN              => O_RETURN
                                    );

        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, 'Generate PR_SCP_ANL_RTF_SIMULATION_FIXED', v_description, d_event_date);

        /* RTF 시뮬레이션(기준정보 기반) — 기준정보(수요 버전·재고 CUTOFF·운송중 일자)와 생성 기간은
           NULL 로 넘겨 프로시저 내부 자동 결정에 맡긴다. 생성 기간은 내부 산식이 이 프로시저의
           최적화 계획 종료일과 같은 GSCM 구간(주간 HORIZON_END_DATE + ADD_PLAN_PERIOD 룩업)이다.
           성패를 OUT 으로만 반환하고 내부에서 예외를 처리하는 구조이므로 결과를 로그로 남긴다.
           계획 작업 전체가 중단되지 않도록 예외는 이 블록에서 가둔다 */
        BEGIN
            PR_SCP_ANL_RTF_SIMULATION_FIXED
                                    ( P_DIVISION_ID         => v_division_id
                                    , P_PLAN_START_YYYYMMDD => v_plan_name
                                    , P_PLAN_TYPE           => p_plan_type
                                    , P_SEQ                 => n_plan_seq
                                    , P_DEMAND_VERSION_NO   => NULL
                                    , P_STOCK_CUTOFF        => NULL
                                    , P_INTRANSIT_DATE      => NULL
                                    , P_PROJECT_CODE        => NULL
                                    , P_HORIZON_DAYS        => NULL
                                    , P_GEN_MKT_FCST        => 'Y'
                                    , P_GEN_SHIP_REQ        => 'Y'
                                    , P_USER_ID             => 'scp_batch'
                                    , O_RESULT_CODE         => v_rtf_result_code
                                    , O_ERR_MESSAGE         => v_rtf_err_message
                                    );

            PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count
                               , 'Generate PR_SCP_ANL_RTF_SIMULATION_FIXED Result : ' || v_rtf_result_code
                                 || CASE WHEN v_rtf_result_code <> 'S' THEN ' / ' || SUBSTR(v_rtf_err_message, 1, 300) END
                               , v_description, d_event_date);
        EXCEPTION
          WHEN OTHERS THEN
            PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count
                               , 'Generate PR_SCP_ANL_RTF_SIMULATION_FIXED Error : ' || SUBSTR(SQLERRM, 1, 300)
                               , v_description, d_event_date);
        END;


        /* ----------------------------------------------------------
           PJ20216891 :  bod_n_v를 테이블로 저장
           ---------------------------------------------------------- */
        BEGIN
            PR_SCP_ANL_BOD_N_V_PLAN_H(v_division_id, v_plan_name, p_plan_type, n_plan_seq);
        EXCEPTION
          WHEN OTHERS THEN
            v_log_type := 'TXN'; /* 오류 발생해도 Plan 작업은 정상 수행되어야 함 */
        END;

           ---------------------------------------------------------- */
        /* ---------------------------------------------
           Plan Status Check : 사용자 중지 시 Plan Stop
           --------------------------------------------- */
--        v_plan_status := FN_GET_PLAN_STATUS(v_division_id, v_plan_name, p_plan_type, n_plan_seq);
--        IF v_plan_status < 0 THEN
--          v_rows := -1;
--          GOTO RETURN_ERR_CODE;
--        END IF;

        /* Plan Detail 정보 Update */
        UPDATE /* PR_SCP_ENG_IN_FN_ALL */
               scm_mst_plan_detail
           SET input_end_date   = SYSDATE
             , plan_start_date  = SYSDATE
             , last_update_date = SYSDATE
             , display_yn         = 'Y'
             , ui_display_yn      = 'Y'
         WHERE modeling_id = p_modeling_id
           AND division_id = v_division_id
           AND plan_id     = v_plan_id
           AND plan_seq    = n_plan_seq        /* TXN LOG */
           AND plan_type   = p_plan_type       /* 20180219 추가 (plan_type 별 seq 구하기 위해서 수정함) */
        ;
        /* SELECT 'update scm_mst_plan_detail==>  ', @@ROWCOUNT; */

        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '12 :  Insert '|| v_engine_plan_id, v_description, d_event_date);
        /* ----------------------------------------------------------
           최적화 계획 전용 Version Master 정보 생성
           ---------------------------------------------------------- */
        /* 계획 종료일 — GSCM 엔진 구간(AS-IS PR_SCP_ENG_IN_PRE_PROC_PLAN_INFO) 산식 :
           해당 계획(SCM_MST_PLAN)의 HORIZON_END_DATE + ADD_PLAN_PERIOD 룩업(주)×7.
           룩업이 없으면 HORIZON_END_DATE 그대로, 구간 행이 없으면 기존값(시작일 + 365) */
        BEGIN
            SELECT HORIZON_END_DATE
              INTO v_opmz_plan_end
              FROM SCM_MST_PLAN
             WHERE DIVISION_ID = v_division_id   /* PLAN_ID 는 전 사업부 공용 값 — 사업부·주기 없이 조회하면 다건(ORA-01422) */
               AND PLAN_CYCLE  = v_plan_cycle
               AND PLAN_ID     = v_plan_id
            ;
            SELECT SEGMENT2
              INTO v_opmz_add_plan_period
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE LOOKUP_TYPE = 'ADD_PLAN_PERIOD'
               AND VALID_YN    = 'Y'
               AND SEGMENT1    = UPPER(v_division_id)
               AND ROWNUM      = 1;

            v_opmz_plan_end := TO_CHAR(TO_DATE(v_opmz_plan_end, 'YYYYMMDD') + TO_NUMBER(TRIM(v_opmz_add_plan_period))*7, 'YYYYMMDD');
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                v_opmz_weekday := MOD(TO_DATE(v_plan_name, 'YYYYMMDD') - DATE '1900-01-01', 7) + 1;   /* 1900-01-01 = 월요일 */
                v_opmz_monday  := TO_CHAR(TO_DATE(v_plan_name, 'YYYYMMDD') + (1 - v_opmz_weekday), 'YYYYMMDD');
                v_opmz_sunday  := TO_CHAR(TO_DATE(v_plan_name, 'YYYYMMDD') + (7 - v_opmz_weekday), 'YYYYMMDD');

                SELECT MAX(HORIZON_END_DATE)
                  INTO v_opmz_plan_end
                  FROM SCM_MST_PLAN
                 WHERE PLAN_CYCLE  = 'WEEKLY'
                   AND DIVISION_ID = UPPER(v_division_id)
                   AND PLAN_ID     = v_plan_id
                ;
        END;
        v_opmz_plan_end := NVL(v_opmz_plan_end, TO_CHAR(TO_DATE(v_plan_name, 'YYYYMMDD') + 365, 'YYYYMMDD'));

        DELETE FROM SCP_OPMZ_PLAN_M WHERE OPMZ_PLAN_ID = v_engine_plan_id;
        INSERT INTO SCP_OPMZ_PLAN_M
        ( OPMZ_PLAN_ID
        , OPMZ_PLAN_GR_ID
        , OPMZ_PRS_CD
        , DIVISION_ID
        , PLAN_START_YYYYMMDD
        , PLAN_END_YYYYMMDD
        , DMD_VER_ID      --Demand input 로직에서 Update
        , OPMZ_PRAM_TP_CD
        , PROD_REF_SYS_DIVS_CD
        , PROD_REF_SYS_PLAN_ID
        , PMDU_PROD_FRZ_START_YYYYMMDD
        , PMDU_PROD_FRZ_END_YYYYMMDD
        , CELL_PROD_FRZ_START_YYYYMMDD
        , CELL_PROD_FRZ_END_YYYYMMDD
        , SHIP_REF_SYS_DIVS_CD
        , SHIP_REF_SYS_PLAN_ID
        , SHIP_FRZ_START_YYYYMMDD
        , SHIP_FRZ_END_YYYYMMDD
        , CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
        )
        SELECT v_engine_plan_id
             , v_division_id || '_' || p_plan_type
             , 'P001'
             , v_division_id
             , V.PLAN_START_YYYYMMDD
             , v_opmz_plan_end          AS PLAN_END_YYYYMMDD   /* GSCM 구간 — 룩업/주간 HORIZON_END (기존 시작일+365 상수 제거) */
             , 'TBD'                    AS DMD_VER_ID --OPT Input 시 Update
             , 'Nomarl'                 AS OPMZ_PRAM_TP_CD
             , 'SCP'                    AS PROD_REF_SYS_DIVS_CD
             , REF.PLAN_VERSION_ID
             , V.PLAN_START_YYYYMMDD
             , v_opmz_plan_end          AS PMDU_FRZ_END_YYYYMMDD   /* 계획 종료일과 동일 (기존 +365 상수 제거) */
             , V.PLAN_START_YYYYMMDD
             , v_opmz_plan_end          AS CELL_FRZ_END_YYYYMMDD   /* 계획 종료일과 동일 (기존 +365 상수 제거) */
             , 'SCP'                    AS SHIP_REF_SYS_DIVS_CD
             , REF.PLAN_VERSION_ID
             , V.PLAN_START_YYYYMMDD
             , v_opmz_plan_end          AS SHIP_FRZ_END_YYYYMMDD   /* 계획 종료일과 동일 (기존 +365 상수 제거) */
             , 'scp_batch', SYSDATE, 'scp_batch', SYSDATE
          FROM SCP_PLAN_VERSION_V  V
             , (
                SELECT PLAN_VERSION_ID
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , PLAN_SEQ
                  FROM (
                        SELECT PLAN_VERSION_ID
                             , DIVISION_ID
                             , PLAN_START_YYYYMMDD
                             , PLAN_TYPE
                             , PLAN_SEQ
                          FROM SCP_PLAN_VERSION_V
                         WHERE PLAN_TYPE IN ('FN', 'MA', 'PR')
                           AND DIVISION_ID = v_division_id
                           AND ( PLAN_START_YYYYMMDD < v_plan_name
                              OR ( PLAN_START_YYYYMMDD = v_plan_name
                               AND DECODE(PLAN_TYPE, 'PR', 1, 'MA', 2, 'FN', 3)
                                < DECODE(p_plan_type, 'PR', 1, 'MA', 2, 'FN', 3) ) )
                         ORDER BY PLAN_START_YYYYMMDD DESC
                             , DECODE(PLAN_TYPE, 'PR', 1, 'MA', 2, 'FN', 3) DESC
                             , PLAN_SEQ DESC
                       ) IA
                 WHERE ROWNUM = 1
               ) REF
         WHERE 1=1
           AND V.DIVISION_ID         = v_division_id
           AND V.PLAN_START_YYYYMMDD = v_plan_name
           AND V.PLAN_TYPE           = p_plan_type
           AND V.PLAN_SEQ            = n_plan_seq
        ;
        COMMIT;

        /* ----------------------------------------------------------
           SMS 전송 : Plan START (17)
           ---------------------------------------------------------- */
        v_sms_desc := v_master_id || '::' || p_plan_type;
        SCM_ADM_SMS_SEND_BATCH(17, v_sms_desc);
        /* ---------------------------------------------------------- */
        PR_SCM_SYS_LOG_BATCH('PR_SCP_ENG_CONTROL', v_log_type, n_log_count, '13', v_description, d_event_date);
        /* ---------------------------------------------------------- */
        IF v_division_group <> 'EE' THEN

                v_stat_cd := 'W';
                DELETE FROM SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M WHERE OPMZ_PLAN_ID = v_engine_plan_id;
                INSERT INTO SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M
                (
                      PLAN_START_YYYYMMDD
                    , OPMZ_PRS_CD
                    , OPMZ_PLAN_GR_ID
                    , OPMZ_ACTV_CD
                    , OPMZ_PLAN_ID
                    , OPMZ_ACTV_RUN_STAT_CD
                    , DIVISION_ID
                    , CREATED_BY
                    , CREATION_DATE
                    , LAST_UPDATED_BY
                    , LAST_UPDATE_DATE
                )
                VALUES
                (
                      v_plan_name                           /* 20260601 */
                    , 'P001'                                /* P001     고정 */
                    , v_division_id || '_' || p_plan_type   /* 81_FN */
                    , 'A003'                                /* A003 : Engine Run */
                    , v_engine_plan_id
                    , v_stat_cd
                    , v_division_id
                    , 'scp_batch'
                    , SYSDATE
                    , 'scp_batch'
                    , SYSDATE
                );

        ELSIF v_division_group = 'EE' THEN

            /* 전극 Engine 실행 로직 */
            /* SCP용 DEMAND 데이터 ( OUTPUT 파트에서 생성한 프로시저임) */
            /* 선행 프로시저 이관 후 주석 해제_JCH (2026.10.13 기준 ZIOUI1 미존재 : PR_SCP_PLN_ELEC_DEMAND_CELL_PLAN · PR_SCP_PLN_ASSEMBLY_YIELD_AVG · PR_SCP_PLN_ELEC_YIELD_AVG)
               원문은 EXEC @rows = 프로시저 반환값 수신 — Oracle 이관 시 반환값(OUT) 사양 협의 필요*/

            PR_SCP_PLN_ELEC_DEMAND_CELL_PLAN(v_division_id, v_plan_name, p_plan_type,O_RETURN);
            IF v_rows < 0 THEN GOTO RETURN_ERR_CODE; END IF;

            -- 20220323  PJ20216891 : Line 별 전극 수율 생성 Call : EE/PR 에서만 수행함
            IF p_plan_type IN ('PR') THEN
                PR_SCP_PLN_ASSEMBLY_YIELD_AVG(v_division_id, O_RETURN);
                IF v_rows < 0 THEN GOTO RETURN_ERR_CODE; END IF;
            END IF;

            PR_SCP_PLN_ELEC_YIELD_AVG(v_division_id, v_plan_name, p_plan_type, O_RETURN);
            IF v_rows < 0 THEN GOTO RETURN_ERR_CODE; END IF;


                v_stat_cd := 'W';
                DELETE FROM SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M WHERE OPMZ_PLAN_ID = v_engine_plan_id;
                INSERT INTO SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M
                (
                      PLAN_START_YYYYMMDD
                    , OPMZ_PRS_CD
                    , OPMZ_PLAN_GR_ID
                    , OPMZ_ACTV_CD
                    , OPMZ_PLAN_ID
                    , OPMZ_ACTV_RUN_STAT_CD
                    , DIVISION_ID
                    , CREATED_BY
                    , CREATION_DATE
                    , LAST_UPDATED_BY
                    , LAST_UPDATE_DATE
                )
                VALUES
                (                                           /* Example */
                      v_plan_name                           /* 20260601 */
                    , 'P001'                                /* P001     고정 */
                    , v_division_id || '_' || p_plan_type   /* 81_FN */
                    , 'A003'                                /* A003     : Engine Run(고정) */
                    , v_engine_plan_id
                    , v_stat_cd
                    , v_division_id
                    , 'scp_batch'
                    , SYSDATE
                    , 'scp_batch'
                    , SYSDATE
                );
        END IF;

        /* 최종실행한 Activity의 Plan id를 변경 */
        UPDATE SCP_OPMZ_PLAN_CTRL_ACTV_M
           SET LTST_RUN_OPMZ_PLAN_ID = v_engine_plan_id
             , LAST_UPDATE_DATE      = SYSDATE
         WHERE PLAN_START_YYYYMMDD   = v_plan_name
           AND OPMZ_PRS_CD           = 'P001'
           AND OPMZ_PLAN_GR_ID       = v_division_id || '_' || p_plan_type
           AND OPMZ_ACTV_CD          = 'A003'
        ;

        COMMIT;

        /* ---------------------------------------------
           Plan Status Check : 사용자 중지 시 Plan Stop
           --------------------------------------------- */
--        v_plan_status := FN_GET_PLAN_STATUS(v_division_id, v_plan_name, p_plan_type, n_plan_seq);
--        IF v_plan_status < 0 THEN
--          v_rows := -1;
--          GOTO RETURN_ERR_CODE;
--        END IF;
--        /* --------------------------------------------- */

        /* -------------------------------------------------------------------------------------------------------------------
           2. 엔진 수행 여부 확인 후 Output 처리
              무한루프 돌면서 엔진 수행 완료여부 확인
           ------------------------------------------------------------------------------------------------------------------- */
        v_log_type := 'TXN';
        n_log_count := NVL(SQL%ROWCOUNT, 0);
        v_log_message := 'RUN Engine Check';
        v_description := 'Engine Start Check... ' || ' / ' || v_engine_plan_id ;
        d_event_date := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

        v_eng_flag := 'W';
        n_eng_time := 0;

        /* 엔진 수행 시작 확인 : 확인 후 시작지 않으면 Error 처리 */
        WHILE v_eng_flag = 'W' LOOP

          DBMS_SESSION.SLEEP(10); /* 10초 Delay */

          /* 엔진제어용 Flag 정보 확인 */
          BEGIN
            SELECT /* PR_SCP_ENG_CONTROL */
                   OPMZ_ACTV_RUN_STAT_CD  /* Engine 시작 시 R, 완료시 C 로 Update됨 */
              INTO v_eng_flag
              FROM SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M
             WHERE PLAN_START_YYYYMMDD = v_plan_name
               AND OPMZ_PLAN_ID        = v_engine_plan_id
            ;
          EXCEPTION
            WHEN NO_DATA_FOUND THEN NULL; /* 2026.10.13 JCH : MSSQL 은 0건이면 변수 유지 — 동일 동작 */
          END;

        /*
          OPMZ_ACTV_RUN_STAT_CD   W   Y   Waiting     1   Waiting
          OPMZ_ACTV_RUN_STAT_CD   R   Y   Running     2   Running
          OPMZ_ACTV_RUN_STAT_CD   C   Y   Completed   3   Completed
          OPMZ_ACTV_RUN_STAT_CD   E   Y   Error       9   Error
        */

          n_eng_time := n_eng_time + 10; /* 10초 Delay */

          IF n_eng_time = 1200 THEN /* 20분 */
            EXIT;
          END IF;
        END LOOP;

        /* Input 생성 후 Engine이 시작되지 않은 경우 */
        IF v_eng_flag IN ('W', 'E') THEN
          /* ERROR LOG */
          v_log_type := 'ERROR';
          v_log_message := SUBSTR(SQLERRM, 1, 1000);
          v_description := 'Engine Not Started... ' || ' / ' || v_engine_plan_id ;
          d_event_date := SYSDATE;
          PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

          v_rows := -1;
          GOTO RETURN_ERR_CODE;

          /* RETURN -1  : 원문의 도달 불가 문장 — 주석 보존 */
        END IF;

        /* ---------------------------------------------
           Plan Status Check : 사용자 중지 시 Plan Stop
           --------------------------------------------- */
--        v_plan_status := FN_GET_PLAN_STATUS(v_division_id, v_plan_name, p_plan_type, n_plan_seq);
--        IF v_plan_status < 0 THEN
--          v_rows := -1;
--          GOTO RETURN_ERR_CODE;
--        END IF;
        /* --------------------------------------------- */

        /* -------------------------------------------------------------------------------------------------------------------
           3. 엔진 수행 종료 확인 : 확인 후 종료되지 않으면 Error 처리
           ------------------------------------------------------------------------------------------------------------------- */
        /* Engine이 정상 시작되면 Engine 종료 대기 */
        v_log_type := 'TXN';
        n_log_count := NVL(SQL%ROWCOUNT, 0);
        v_log_message := 'RUN Engine';
        v_description := 'Start Engine... ' || ' / ' || v_engine_plan_id ;
        d_event_date := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

        WHILE v_eng_flag = 'R' LOOP

          DBMS_SESSION.SLEEP(10); /* 10초 Delay */

          /* 엔진제어용 Flag 정보 확인 */
          BEGIN
            SELECT /* PR_SCP_ENG_CONTROL */
                   OPMZ_ACTV_RUN_STAT_CD  /* Engine 시작 시 R, 완료시 C 로 Update됨 */
              INTO v_eng_flag
              FROM SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M
             WHERE PLAN_START_YYYYMMDD = v_plan_name
               AND OPMZ_PLAN_ID        = v_engine_plan_id
            ;
          EXCEPTION
            WHEN NO_DATA_FOUND THEN NULL; /* 2026.10.13 JCH : MSSQL 은 0건이면 변수 유지 — 동일 동작 */
          END;

          n_eng_time := n_eng_time + 10; /* 10초 Delay */

          IF n_eng_time = 10800 THEN /* 180분 */
            EXIT;
          END IF;
        END LOOP;

        /* Engine 시작 후 정해진 시간 내에 종료되지 않은 경우 */
        IF v_eng_flag IN ('R', 'E') THEN /* 2026.10.13 JCH : 엔진이 Error(E) 로 끝난 경우도 오류 처리 (기존엔 타임아웃 R 만 판정) */
          /* ERROR LOG */
          v_log_type := 'ERROR';
          v_log_message := SUBSTR(SQLERRM, 1, 1000);
          v_description := 'Engine Not Completed... ' || ' / ' || v_engine_plan_id ;
          d_event_date := SYSDATE;
          PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

          v_rows := -1;
          GOTO RETURN_ERR_CODE;

          /* RETURN -1  : 원문의 도달 불가 문장 — 주석 보존 */
        END IF;

        /* --------------------------------------------- */

        /* -------------------------------------------------------------------------------------------------------------------
           4. Engine Output Transfer
           ------------------------------------------------------------------------------------------------------------------- */
        /* Engine이 정상 종료된 경우 */
        v_log_type := 'TXN';
        n_log_count := NVL(SQL%ROWCOUNT, 0);
        v_log_message := 'Plan Output';
        v_description := 'Start Plan Output Transfer... ' || ' / ' || v_engine_plan_id ;
        d_event_date := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

--        PR_SCP_ENG_OUT_ALL(v_master_id, v_engine_plan_id);
        IF v_rows < 0 THEN GOTO RETURN_ERR_CODE; END IF;


        /* ---------------------------------------------
           Plan Status Check : 사용자 중지 시 Plan Stop
           --------------------------------------------- */
        v_plan_status := FN_GET_PLAN_STATUS(v_division_id, v_plan_name, p_plan_type, n_plan_seq);
        IF v_plan_status < 0 THEN
          v_rows := -1;
          GOTO RETURN_ERR_CODE;
        END IF;
        /* --------------------------------------------- */

        /* -------------------------------------------------------------------------------------------------------------------
           5. UI용 Output 처리(Next SCM : 통합데이터셋 생성)
           ------------------------------------------------------------------------------------------------------------------- */

        /* -------------------------------------------------------------------------------------------------------------------
           5.1 UI용 Output 처리 : 통합데이터셋
           ------------------------------------------------------------------------------------------------------------------- */
        /* Engine이 정상 종료된 경우 */
        v_log_type := 'TXN';
        n_log_count := NVL(SQL%ROWCOUNT, 0);
        v_log_message := 'Opt. Integration Dataset Output';
        d_event_date := SYSDATE;

        /* WEEKLY */
        IF v_plan_cycle = 'WEEKLY' THEN
          v_description := 'Start Plan SCP Opt Integration Dataset Create... ' || ' / ' || v_engine_plan_id ;
          PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

          --통합데이터셋(1차 결과 가공 테이블)
          PR_SCP_EGN_OTPT_PROC_RUN_MAIN(v_engine_plan_id);
          IF v_rows < 0 THEN GOTO RETURN_ERR_CODE; END IF;


        END IF; /* IF @v_plan_cycle = 'WEEKLY' */

        /* Plan Detail 정보 Update */
        UPDATE /* PR_SCP_ENG_CONTROL */
               scm_mst_plan_detail
           SET output_end_date  = SYSDATE
             , anl_start_date   = SYSDATE
             , last_update_date = SYSDATE
         WHERE modeling_id = p_modeling_id
           AND division_id = v_division_id
           AND plan_id     = v_plan_id
           AND plan_type   = p_plan_type
           AND plan_seq    = n_plan_seq  /* 2026.10.13 JCH : PLAN_SEQ 는 Oracle 에서 NUMBER — 문자 변환 비교 제거 */
        ;

        /* ---------------------------------------------
           Plan Status Check : 사용자 중지 시 Plan Stop
           --------------------------------------------- */
        v_plan_status := FN_GET_PLAN_STATUS(v_division_id, v_plan_name, p_plan_type, n_plan_seq);
        IF v_plan_status < 0 THEN
          v_rows := -1;
          GOTO RETURN_ERR_CODE;
        END IF;
        /* --------------------------------------------- */

        /* -------------------------------------------------------------------------------------------------------------------
           5.2 UI용 Output 처리 : ANL
           ------------------------------------------------------------------------------------------------------------------- */
        v_log_type := 'TXN';
        n_log_count := NVL(SQL%ROWCOUNT, 0);
        v_log_message := 'Plan ANL Output';
        d_event_date := SYSDATE;

        /* -----------------------------------------
           WEEKLY
           ----------------------------------------- */
        IF v_plan_cycle = 'WEEKLY' THEN
          v_description := 'Start Plan SCP ANL Create... ' || ' / ' || v_engine_plan_id ;
          PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

          v_anl_plan_id := v_plan_id || '::' || p_plan_type || '::' || TO_CHAR(n_plan_seq);
          /* WEEKLY 수행용 PR Call */
          PR_SCP_ANL_CREATE_DATA(v_master_id, v_anl_plan_id, O_RETURN);
          IF v_rows < 0 THEN GOTO RETURN_ERR_CODE; END IF;


        END IF; /* IF @v_plan_cycle = 'WEEKLY' */

        /* -----------------------------------------
           Plan Detail 정보 Update
           ----------------------------------------- */
        /* WEEKLY 이면서 PR/SE 인 경우 : Confirm 없음 */
--        IF p_plan_type NOT IN ('MA', 'SE', 'FN') THEN /* 'TE', 'TM', 'BF') */
--
--            UPDATE /* PR_SCP_ENG_OUT_ALL */
--                   scm_mst_plan_detail
--               SET plan_status        = '1' /* 정상 종료 */
--                 , display_yn         = 'Y'
--                 , ui_display_yn      = 'Y'
--                 , normal_complete_yn = 'Y'
--                 , confirm_flag       = 'Y'
--                 , anl_end_date       = SYSDATE
--                 , last_update_date   = SYSDATE
--             WHERE modeling_id = p_modeling_id
--               AND division_id = v_division_id
--               AND plan_id     = v_plan_id
--               AND plan_type   = p_plan_type
--               AND plan_seq    = n_plan_seq
--            ;
--
--        END IF;

        /* WEEKLY이면서 MA/FN인 경우 : 자동 Confirm -- 2018.06.19  MA Plan 정상 종료 시 자동 Confirm 처리 */
        IF p_plan_type IN ('PR','MA', 'SE', 'FN') THEN /* 'TE', 'TM', 'BF') */

            /* 자동 Confirm 실행 */
            UPDATE /* PR_SCP_ENG_CONTROL */
                   scm_mst_plan_detail
               SET CONFIRM_FLAG = NULL /* 2026.10.13 JCH : 원문은 '' — ... 그대로 */
                 , CONFIRM_USER = NULL
                 , CONFIRM_DATE = NULL
                 , LAST_UPDATE_DATE = SYSDATE   /* 2026.12.09 ETL 증분 동기화용 LAST_UPDATE_DATE 갱신. KMW */
             WHERE modeling_id = p_modeling_id
               AND division_id = v_division_id
               AND plan_id     = v_plan_id
               AND plan_type   = p_plan_type ;

            UPDATE /* PR_SCP_ENG_CONTROL */
                   scm_mst_plan_detail
               SET plan_status        = '1' /* 정상 종료 */
                 , display_yn         = 'Y'
                 , ui_display_yn      = 'Y'
                 , normal_complete_yn = 'Y'
                 , anl_end_date       = SYSDATE
                 , last_update_date   = SYSDATE
                 --
                 , CONFIRM_FLAG       = 'Y'
                 , CONFIRM_USER       = 'scp_batch'
                 , CONFIRM_DATE       = SYSDATE
             WHERE modeling_id = p_modeling_id
               AND division_id = v_division_id
               AND plan_id     = v_plan_id
               AND plan_type   = p_plan_type
               AND plan_seq    = n_plan_seq
            ;

        END IF; /* IF @p_plan_type IN ('MA', 'FN', 'TE', 'TM', 'BF') */

        /* ----------------------------------------------------------
           SMS 전송 : Plan END (18)
           ---------------------------------------------------------- */
        /* 2026.10.13 JCH : 엔진 점검용 BUF 블록 삭제로 요약 변수가 NULL 이 되어 SMS 내용 전체가 NULL 로 발송되는 문제 방지 */
        v_plan_summary1 := ';' ;
        v_plan_summary2 := ';' ;
        v_sms_desc := v_master_id || '::' || p_plan_type || ' / ' || v_plan_summary1 || ' / ' || v_plan_summary2;
        SCM_ADM_SMS_SEND_BATCH(18, v_sms_desc);
        /* ---------------------------------------------------------- */

        /* ----------------------------------------------------------
           엔진결과 외부시스템 인터페이스 처리 실행
           ----------------------------------------------------------
           20230228 PJ20230691R 소형 Pre FP 전송 추가를 위하여 PR에서도 Call함 : PR_SCP_PLN_INTERFACE_PLAN 내부에서 분기 처리
           20241203 PJ20249346 : Semi 도 PR_SCP_PLN_INTERFACE_PLAN 호출 */
        IF p_plan_type IN ('PR', 'MA', 'SE', 'FN') THEN

            PR_SCP_PLN_INTERFACE_PLAN(v_division_id, v_plan_name, p_plan_type, n_plan_seq, 'scp_batch');

        END IF; -- IF @p_plan_type IN ('PR', 'MA', 'SE', 'FN')


        /* ----------------------------------------------------------
           재고 DIO Trend 정보 생성 : 20230228 PJ20230691R FN - 81/81_UC
           ---------------------------------------------------------- */
        IF p_plan_type IN ('FN') AND v_division_group IN ('81') THEN
            BEGIN
                PR_SCP_RPT_DIO_TREND_MM(v_division_id, v_plan_name, 'scp_batch');
            EXCEPTION
              WHEN OTHERS THEN
                v_log_type := 'TXN'; /* 오류 발생해도 Plan 작업은 정상 수행되어야 함 */
            END;
        END IF;

        /* ----------------------------------------------------------
           2024.01.29 자동차 Global PSI New 데이터 생성 추가
           20241018  E20241016-000757 81 JV Division 확장 개발건
           2024.11.19 E20241114-000976
            WA 도입셀 정보 반영을 위하여 81_ST Global PSI New 생성 시점 변경
             - 81_ST Final 후 : Global PSI New 정보 생성 중지
             - 81 Final 후 : 81 Global PSI New 정보 생성 이후 81_ST 정보도 같이 생성
           ---------------------------------------------------------- */
        IF p_plan_type IN ('PR','MA','FN') AND v_division_group IN ('81')  -- JV 포함
           AND v_division_id NOT IN ('81_ST') THEN -- 81_ST 는 81 Finlal 이후 수행
            BEGIN
                PR_SCP_RPT_GLOBAL_PSI_MD_MM(v_division_id, v_plan_name, p_plan_type);    -- 월별
                PR_SCP_RPT_GLOBAL_PSI_MD_WW(v_division_id, v_plan_name, p_plan_type);    -- 주별
                PR_SCP_RPT_GLOBAL_PSI_STD_DIO(P_DIVISION_ID => v_division_id, P_PLAN_START_YYYYMMDD => v_plan_name, P_PLAN_TYPE => p_plan_type);
                -- E20260708-000926 Global PSI New 수행 Plan type 추가 요청의 건 기존 로직 신규로직 끝

                -- 81_ST 는 81 Finlal 이후 수행
                IF v_division_id IN ('81') THEN
                    -- E20260708-000926 Global PSI New 수행 Plan type 추가 요청의 건 기존 로직 주석처리 끝
                    -- E20260708-000926 Global PSI New 수행 Plan type 추가 요청의 건 기존 로직 신규로직 시작
                    PR_SCP_RPT_GLOBAL_PSI_MD_MM('81_ST', v_plan_name, p_plan_type);   -- 월별
                    PR_SCP_RPT_GLOBAL_PSI_MD_WW('81_ST', v_plan_name, p_plan_type);   -- 주별
                    PR_SCP_RPT_GLOBAL_PSI_STD_DIO(P_DIVISION_ID => '81_ST', P_PLAN_START_YYYYMMDD => v_plan_name, P_PLAN_TYPE => p_plan_type);
                    -- E20260708-000926 Global PSI New 수행 Plan type 추가 요청의 건 기존 로직 신규로직 끝
                END IF;
            EXCEPTION
              WHEN OTHERS THEN
                v_log_type := 'TXN'; -- 오류 발생해도 Plan 작업은 정상 수행되어야 함
            END;
        END IF;


        /* ----------------------------------------------------------
           Capa Report 용 Prod Plan 정보 생성 : 20240701 PJ20239015 LGES Capa. 관리 시스템 구축
           Capa Proc 내에서 월 마지막 목요일이 속한 주차만 수행됨
           20240820 : Capa 사업 계획 처리로 임시로 막음
           20250106 : CPS_BATCH_PROC_RUN lookup 참조하여 생산계획 반영 프로시저 수행
           ---------------------------------------------------------- */
        DECLARE
          v_exists PLS_INTEGER := 0;
        BEGIN
          BEGIN
            SELECT 1
              INTO v_exists
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL LK
             WHERE LK.LOOKUP_TYPE = 'CPS_BATCH_PROC_RUN'
               AND LK.SEGMENT1    = 'PR_SCP_ENG_CONTROL'                 -- 상위 프로시저 : SCP 엔진 Control
               AND LK.SEGMENT2    = 'PR_SCP_MST_CAPA_PROD_PLAN_APPLY'    -- 하위 프로시저 : 조립팩 SCP 생산계획 반영
               AND LK.VALID_YN    = 'Y'
               AND LK.ATTRIBUTE1  = 'Y'                                  -- 수행여부
               AND ROWNUM         = 1;
          EXCEPTION
            WHEN NO_DATA_FOUND THEN v_exists := 0;
          END;

          IF p_plan_type IN ('FN') AND v_division_group NOT IN ('EE') AND v_exists = 1 THEN -- 전극 외
            BEGIN
                PR_SCP_MST_CAPA_PROD_PLAN_APPLY(P_IS_MANUAL => 'N', P_DIVISION_ID => v_division_id);
            EXCEPTION
              WHEN OTHERS THEN
                v_log_type := 'TXN'; -- 오류 발생해도 Plan 작업은 정상 수행되어야 함
            END;
          END IF;
        END;


        DECLARE
          v_exists PLS_INTEGER := 0;
        BEGIN
          BEGIN
            SELECT 1
              INTO v_exists
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL LK
             WHERE LK.LOOKUP_TYPE = 'CPS_BATCH_PROC_RUN'
               AND LK.SEGMENT1    = 'PR_SCP_ENG_CONTROL'                      -- 상위 프로시저 : SCP 엔진 Control
               AND LK.SEGMENT2    = 'PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR'    -- 하위 프로시저 : 조립팩 SCP 생산계획 반영
               AND LK.VALID_YN    = 'Y'
               AND LK.ATTRIBUTE1  = 'Y'                                       -- 수행여부
               AND ROWNUM         = 1;
          EXCEPTION
            WHEN NO_DATA_FOUND THEN v_exists := 0;
          END;

          IF p_plan_type IN ('FN') AND v_division_group IN ('EE') AND v_exists = 1 THEN -- 전극
            BEGIN
                PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR(P_IS_MANUAL => 'N', P_EE_DIVISION_ID => v_division_id);
            EXCEPTION
              WHEN OTHERS THEN
                v_log_type := 'TXN'; -- 오류 발생해도 Plan 작업은 정상 수행되어야 함
            END;
          END IF;
        END;


        /* ----------------------------------------------------------
           20241107  PJ20249346 ESS 회수포장재 Simulator 정보 생성
             오류 발생해도 Plan 작업은 정상 수행되어야 함
           ---------------------------------------------------------- */
        IF v_division_id IN ('82') THEN
            BEGIN
                PR_SCP_ANL_CELL_TRAY_SIMULATION(v_division_id, v_plan_name, p_plan_type);
            EXCEPTION
              WHEN OTHERS THEN
                v_log_type := 'TXN'; -- 오류 발생해도 Plan 작업은 정상 수행되어야 함
            END;
        END IF;


        /* ----------------------------------------------------------
           20220208  PJ20216891  Waterfall 생성 사업부별 수행
             오류 발생해도 Plan 작업은 정상 수행되어야 함
           ---------------------------------------------------------- */

        -- PRODUCTION_PLAN Waterfall
        BEGIN
            IF p_plan_type IN ('FN') THEN
              PR_SCP_ANL_PRODUCTION_PLAN_CUTOFF(v_division_id);
            END IF; -- IF @p_plan_type IN ('FN')
        EXCEPTION
          WHEN OTHERS THEN
            v_log_type := 'TXN'; -- 오류 발생해도 Plan 작업은 정상 수행되어야 함
        END;

        -- SHIPMENT_PLAN_FG Waterfall
        BEGIN
            IF p_plan_type IN ('FN') THEN
              PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF(v_division_id);
            END IF; -- IF @p_plan_type IN ('FN')
        EXCEPTION
          WHEN OTHERS THEN
            v_log_type := 'TXN'; -- 오류 발생해도 Plan 작업은 정상 수행되어야 함
        END;

        -- SHIPMENT_PLAN_SEMI Waterfall
        BEGIN
            IF p_plan_type IN ('FN') THEN
              PR_SCP_ANL_SHIPMENT_PLAN_SEMI_CUTOFF(v_division_id);
            END IF; -- IF @p_plan_type IN ('FN')
        EXCEPTION
          WHEN OTHERS THEN
            v_log_type := 'TXN'; -- 오류 발생해도 Plan 작업은 정상 수행되어야 함
        END;


        /* ----------------------------------------------------------
           실행 Logic END --
           ---------------------------------------------------------- */

        v_log_type := 'TXN';
        n_log_count := NVL(SQL%ROWCOUNT, 0);
        v_log_message := 'RUN ' || v_table_id;
        v_description := 'Process Complete... ' || ' / ' || v_engine_plan_id ;
        d_event_date := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
          COMMIT;
        END IF;

        <<RETURN_ERR_CODE>>
        BEGIN
          IF v_rows < 0 THEN
              /* ROLLBACK */
              /* ERROR LOG */
              v_log_type := 'ERROR';
              v_log_message := SUBSTR(SQLERRM, 1, 1000);
              v_description := SUBSTR('ERROR_LINE : ' || ' / ' || v_engine_plan_id, 1, 500);
              d_event_date := SYSDATE;
              PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

              /* Plan Detail 정보 Update */
              UPDATE /* PR_SCP_ENG_OUT_ALL */
                     scm_mst_plan_detail
                 SET plan_status        = '1' /* Ship & Prod Display를 위해 Status 는 1 처리 */
                   , normal_complete_yn = 'N'
                   , abnormal_reason    = 'Engine Error'
                   , last_update_date   = SYSDATE
                   --, CONFIRM_FLAG       = 'Y'
               WHERE modeling_id = p_modeling_id
                 AND division_id = v_division_id
                 AND plan_id     = v_plan_id
                 AND plan_seq    = n_plan_seq
                 AND plan_type   = p_plan_type
              ;

              /* ----------------------------------------------------------
                 SMS 전송 : Plan ERROR (20)
                 ---------------------------------------------------------- */
              v_sms_desc := v_master_id || '::' || p_plan_type;
              SCM_ADM_SMS_SEND_BATCH(20, v_sms_desc);
              /* ---------------------------------------------------------- */

              COMMIT; /* 2026.10.13 JCH : MSSQL 자동커밋 대응 — 오류 상태 기록을 확정 */

              RETURN;
          END IF; /* IF @rows < 0 */

        END; /* _RETURN_ERR_CODE: */

    EXCEPTION
      WHEN OTHERS THEN
        /* ROLLBACK */
        /* ERROR LOG */
        v_log_type := 'ERROR';
        v_log_message := SUBSTR(SQLERRM, 1, 1000);
        v_description := SUBSTR('ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / ' || v_engine_plan_id, 1, 500);
        d_event_date := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

        /* Plan Detail 정보 Update */
        UPDATE /* PR_SCP_ENG_OUT_ALL */
               scm_mst_plan_detail
           SET plan_status        = '1' /* Error 종료 */
             , normal_complete_yn = 'N'
             , abnormal_reason    = 'Engine Error'
             , last_update_date   = SYSDATE
             , CONFIRM_FLAG       = 'Y'
             , CONFIRM_USER       = 'scp_batch'
             , CONFIRM_DATE       = SYSDATE
         WHERE modeling_id = p_modeling_id
           AND division_id = v_division_id
           AND plan_id     = v_plan_id
           AND plan_seq    = n_plan_seq
           AND plan_type   = p_plan_type
        ;

        /* ----------------------------------------------------------
           SMS 전송 : Plan ERROR (20)
           ---------------------------------------------------------- */
        v_sms_desc := v_master_id || '::' || p_plan_type;
        SCM_ADM_SMS_SEND_BATCH(20, v_sms_desc);
        /* ---------------------------------------------------------- */

        COMMIT; /* 2026.10.13 JCH : MSSQL 자동커밋 대응 — 오류 상태 기록을 확정 */

        RETURN;
    END;

    /* 종료 LOG */
    v_log_type := 'END';
    v_log_message := '########## END of procedure ##########';
    v_description := v_engine_plan_id ;
    d_event_date := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

  END;