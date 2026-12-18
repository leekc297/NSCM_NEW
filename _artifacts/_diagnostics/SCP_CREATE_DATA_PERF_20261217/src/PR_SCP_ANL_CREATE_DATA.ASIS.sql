PROCEDURE         PR_SCP_ANL_CREATE_DATA
(
  P_MASTER_ID1       IN VARCHAR2  /* '81::WEEKELY' */
, P_ENGINE_PLAN_ID1  IN VARCHAR2  /* '1023::PR::1' */
/* --, @p_user_id         NVARCHAR(150)    = 'scp_batch' */
/* ---- , @p_debug      INT OUTPUT */
, O_RETURN           OUT NUMBER   /* AS-IS RETURN 값 → OUT 인자(CNS 가이드) */
)
/*
 * Program ID   : PR_SCP_ANL_CREATE_DATA
 * Description  : UI 데이터 반영 SP 호출
 * Execute      : EXEC PR_SCP_ANL_CREATE_DATA    @p_master_id1      = '81::WEEKLY'
                                                ,@p_engine_plan_id1 = '1023::FN::1'
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.02.06   KTH         Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018.05.17   YYDOK       PSI DIO 호출로직 제거
 * 2018.05.17   KTH         PR_SCP_ANL_PROBLEM_REPORT_PEGGING 파라미터 변경
 * 2018.07.02   KTH         PR_SCP_ANL_SHIPMENT_PLAN_FG 실행순서 변경
 * 2018.07.09   KTH         파라미터 변경 (PLN과 동일하게 변경)
 * 2018.07.16   LTW         PR_SCP_PLN_ELEC_CELL_RTF_PLAN 프로시져 추가(전극일경우만 호출)
 * 2018.08.30   KTH         PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE 프로시져 추가
 * 2018.09.04   KTH         PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE 'EE' 일 경우만 실행하도록 변경, PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE 파리미터 추가
 * 2018.09.10   KTH         PR_SCP_ANL_PSI_GLOBAL 프로시져 추가
 * 2018.10.05   KTH         PR_SCP_ANL_PSI_ELECTRODE( CELL 환산비율 표기) 프로시저 추가
 * 2018.11.28   KTH         SCP_ANL_PSI_GLOBAL_SMALL(소형) 프로시저 추가
 * 2019.01.30   yydok       전극 timeline이 셀계획수립과 일치하지 않아, PR_SCP_PLN_ELEC_CELL_RTF_PLAN 호출제외
 * 2019.02.14   KTH         SCP SIMULATOR 용 PR_SCP_XLS_CREATE_DATA 프로시저 추가
 * 2019.06.03   KTH         [CSR ID:4009384] GSCM - PSI 화면 개선 요청 - PR_SCP_ANL_PSI_PRODUCTION_AMEND 프로시저 추가
 * 2019.06.21   KTH         82 GLOBAL PSI 추가
 * 2019.07.01   KTH         [PJ20189106] 전지.GSCM 고도화 이행 PR_SCP_ANL_PSI_GLOBAL_ESS 추가
 * 2019.10.31   KTH         PR_SCP_ANL_TACT_TIME 파라미터 개수 변경
 * 2021.08.11   KSG         PJ20209643 Digital SCM Level.3 달성을 위한 개선(Phase2)
 * 2021.08.18   LHJ          PJ20209643 Digital SCM Level.3 달성을 위한 개선(Phase2) Capa Balance Report (소형, 자동차/ESS, 전극) 추가
 * 2021.09.06   LHJ          PJ20209643 Digital SCM Level.3 달성을 위한 개선(Phase2) 모델별 공급 PSI ESS 추가
 * 2022.03.23   KSW         GM JV 반영 :: 81_UC , EE_UC  추가
 * 2022.06.30   KSW         PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE 프로시저에 @p_division_id 추가
 * 2023.03.31   HRK         PJ20230691R LGES SCM 역량 강화 위한 SCP 개선과제 이행 : HM JV 가상 사업부 추가 대응
 * 2026.03.17   YMH        E20260310-000934 시뮬레이션 용 Plan Type(Test Version) 추가 요청 (소형,전극)
 * 2026-04-17   YMH         E20260406-000042 자동차 사업부 최적화 엔진 사용성 개선위한 TE엔진 버전 추가 요청건
 * 2026-06-10   YMH         E20260605-001440 81_HG DIVISION TE 엔진 추가요청건
 * 2026.10.23   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 2026.11.10   ZIONEX       하위 SP 15개 호출을 원본 EXEC @ROWS = 처럼 O_RETURN => N_ROWS 로 받음(반환 인자 없어 N_ROWS := 0 으로 두던 줄 삭제)
 */
AS
    /* SET TRANSACTION ISOLATION LEVEL READ COMMITTED; */
    /* SET NOCOUNT ON; */
    /* SET XACT_ABORT ON; */
    /* SET ANSI_WARNINGS OFF; */

    V_MASTER_ID              VARCHAR2(4000 CHAR) := P_MASTER_ID1;        /* 82::WEEKLY */
    V_ENGINE_PLAN_ID         VARCHAR2(4000 CHAR) := P_ENGINE_PLAN_ID1;   /* 1018::PR::9 */
    V_DIVISION_ID            VARCHAR2(30 CHAR);
    V_PLAN_CYCLE             VARCHAR2(150 CHAR);
    V_PLAN_ID                VARCHAR2(4000 CHAR);
    V_PLAN_TYPE              VARCHAR2(4000 CHAR);
    V_SEQ                    VARCHAR2(4000 CHAR);
    V_MODELING_ID            VARCHAR2(4000 CHAR);

    V_PLAN_NAME              VARCHAR2(4000 CHAR);

    /* LOG 용 변수 설정 */
    V_BATCH_USER             VARCHAR2(150 CHAR)  := 'scp_batch';
    /* SET @v_batch_user = @p_user_id */
    V_PROGRAM_NAME           VARCHAR2(150 CHAR)  := 'PR_SCP_ANL_CREATE_DATA';
    V_LOG_TYPE               VARCHAR2(30 CHAR);  /* START/END/ERROR/... */
    N_LOG_COUNT              PLS_INTEGER := 0;
    V_LOG_MESSAGE            VARCHAR2(1000 CHAR);
    V_DESCRIPTION            VARCHAR2(500 CHAR);
    V_TABLE_ID               VARCHAR2(150 CHAR)  := 'SCP_ANL_ALL';
    D_EVENT_DATE             DATE;
    V_PLAN_START_YYYYMMDD    VARCHAR2(30 CHAR);

    D_PLAN_NAME              DATE;

    N_ROWS                   NUMBER;
    N_PLAN_STATUS            NUMBER;

    N_EXISTS                 PLS_INTEGER;

    /* 임시 실행시간 확인용 */
    D_START_TIME             DATE;
    V_EXEC_TIME              VARCHAR2(10 CHAR)   := '';  /* --'[00:00]' */
    N_EXEC_SEC               NUMBER;
    V_EXEC_MM                VARCHAR2(30 CHAR);
    V_EXEC_SS                VARCHAR2(30 CHAR);
BEGIN
    O_RETURN := 0;  /* 반환값 초기화 */

    /* AS-IS : SUBSTRING(@p_master_id, 1, CHARINDEX('::', @p_master_id)-1) 등 — 선언 길이(NVARCHAR(30)·(150)) 재현 */
    V_DIVISION_ID := SUBSTR(SUBSTR(V_MASTER_ID, 1, INSTR(V_MASTER_ID, '::') - 1), 1, 30);
    V_PLAN_CYCLE  := SUBSTR(SUBSTR(V_MASTER_ID, INSTR(V_MASTER_ID, '::') + 2, 100), 1, 150);
    V_PLAN_ID     := SUBSTR(V_ENGINE_PLAN_ID, 1, INSTR(V_ENGINE_PLAN_ID, '::') - 1);
    V_PLAN_TYPE   := SUBSTR(V_ENGINE_PLAN_ID, INSTR(V_ENGINE_PLAN_ID, '::') + 2, 2);  /* Plan Type이 두 자리이기 때문에 마지막 인수가 2임 */
    V_SEQ         := SUBSTR(V_ENGINE_PLAN_ID, FN_CHARINDEX_REV(V_ENGINE_PLAN_ID, '::', 0) + 2, 100);

    /* PLAN_TYPE이 SP일경우 */
    IF V_PLAN_TYPE = 'SP' THEN
        O_RETURN := -1;
        RETURN;  /* return -1 */
    END IF;

    /*-------------------------------------------------------*/
    /* 실행용 변수 설정 */
    /*---------------------------------------------------------*/
    /* 1. Modelin ID */
    /* AS-IS SELECT @변수 = 칸 : 행이 없으면 NULL 유지 → MAX 로 재현 */
    SELECT /* PR_SCP_ANL_CREATE_DATA */
           MAX(MODELING_ID)
      INTO V_MODELING_ID
      FROM SCM_MST_MODELING
     WHERE DIVISION_ID = V_DIVISION_ID
       AND ENTERPRISE  = V_MASTER_ID
       AND PLAN_CYCLE  = V_PLAN_CYCLE;

    /* 2. Plan Name */
    SELECT /* PR_SCP_ANL_CREATE_DATA */
           MAX(PLAN_NAME)
      INTO V_PLAN_NAME
      FROM SCM_MST_PLAN
     WHERE DIVISION_ID = V_DIVISION_ID
       AND PLAN_ID     = V_PLAN_ID
       AND PLAN_CYCLE  = V_PLAN_CYCLE;

    V_PLAN_START_YYYYMMDD := SUBSTR(V_PLAN_NAME, 1, 30);

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '#SCP_ANL_CREATE_DATA#### Start of procedure #';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || V_PLAN_START_YYYYMMDD;
    D_EVENT_DATE  := SYSDATE;  /* LOG 확인시 순차적으로 보기 위해서 */

    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER
                        );

    N_ROWS := 0;

    /* 임시 실행시간 확인용 */
    D_START_TIME := SYSDATE;

    BEGIN  /* BEGIN TRY */
        /* -- BEGIN TRAN T1 */

        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[START][' || TO_CHAR(N_PLAN_STATUS) || ']');
        IF N_PLAN_STATUS = -2 THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;


        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 출하계획/요청 (SEMI) */
        /* ----------------------------------------------------------------------------------------------------------------- */
       /* PR_SCP_ANL_SHIPMENT_PLAN_SEMI( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                     , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                     , P_PLAN_ID             => V_PLAN_ID
                                     , P_MODELING_ID         => V_MODELING_ID
                                     , P_SEQ                 => V_SEQ
                                     , P_PLAN_TYPE           => V_PLAN_TYPE
                                     , P_MASTER_ID           => V_MASTER_ID
                                     , P_DIVISION_ID         => V_DIVISION_ID
                                     , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                     , P_USER_ID             => V_BATCH_USER
                                     , O_RETURN              => N_ROWS  
                                     );*/
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_SHIPMENT_PLAN_SEMI][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_SHIPMENT_PLAN_SEMI', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* -- 생산계획 Requirment */
        /* ----------------------------------------------------------------------------------------------------------------- */
      /*  PR_SCP_ANL_PRODUCTION_PLAN_S( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                    , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                    , P_PLAN_ID             => V_PLAN_ID
                                    , P_MODELING_ID         => V_MODELING_ID
                                    , P_SEQ                 => V_SEQ
                                    , P_PLAN_TYPE           => V_PLAN_TYPE
                                    , P_MASTER_ID           => V_MASTER_ID
                                    , P_DIVISION_ID         => V_DIVISION_ID
                                    , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                    , P_USER_ID             => V_BATCH_USER
                                    , O_RETURN              => N_ROWS  
                                    );*/
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PRODUCTION_PLAN_S][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_PRODUCTION_PLAN_S', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* -- 생산계획 */
        /* ----------------------------------------------------------------------------------------------------------------- */
       /* PR_SCP_ANL_PRODUCTION_PLAN( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                  , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                  , P_PLAN_ID             => V_PLAN_ID
                                  , P_MODELING_ID         => V_MODELING_ID
                                  , P_SEQ                 => V_SEQ
                                  , P_PLAN_TYPE           => V_PLAN_TYPE
                                  , P_MASTER_ID           => V_MASTER_ID
                                  , P_DIVISION_ID         => V_DIVISION_ID
                                  , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                  , P_USER_ID             => V_BATCH_USER
                                  , O_RETURN              => N_ROWS  
                                  );*/
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PRODUCTION_PLAN][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_PRODUCTION_PLAN', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* -- 생산계획 수율 */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /*PR_SCP_ANL_PRODUCTION_PLAN_I( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                    , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                    , P_PLAN_ID             => V_PLAN_ID
                                    , P_MODELING_ID         => V_MODELING_ID
                                    , P_SEQ                 => V_SEQ
                                    , P_PLAN_TYPE           => V_PLAN_TYPE
                                    , P_MASTER_ID           => V_MASTER_ID
                                    , P_DIVISION_ID         => V_DIVISION_ID
                                    , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                    , P_USER_ID             => V_BATCH_USER
                                    , O_RETURN              => N_ROWS  
                                    );*/
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PRODUCTION_PLAN_I][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_PRODUCTION_PLAN_I', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* PSI */
        /* ----------------------------------------------------------------------------------------------------------------- */
        PR_SCP_ANL_PSI_PRODUCTION( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                 , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                 , P_PLAN_ID             => V_PLAN_ID
                                 , P_MODELING_ID         => V_MODELING_ID
                                 , P_SEQ                 => V_SEQ
                                 , P_PLAN_TYPE           => V_PLAN_TYPE
                                 , P_MASTER_ID           => V_MASTER_ID
                                 , P_DIVISION_ID         => V_DIVISION_ID
                                 , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                 , P_USER_ID             => V_BATCH_USER
                                 , O_RETURN              => N_ROWS  
                                 );
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PSI_PRODUCTION][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_PSI_PRODUCTION', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* PRODUCTION AMEND 실행 : 소형 / PR Plan만 수행 */
        /* ----------------------------------------------------------------------------------------------------------------- */
        IF V_DIVISION_ID = '40' AND V_PLAN_TYPE IN ('PR') THEN
            PR_SCP_ANL_PSI_PRODUCTION_AMEND( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                           , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                           , P_PLAN_ID             => V_PLAN_ID
                                           , P_MODELING_ID         => V_MODELING_ID
                                           , P_SEQ                 => V_SEQ
                                           , P_PLAN_TYPE           => V_PLAN_TYPE
                                           , P_MASTER_ID           => V_MASTER_ID
                                           , P_DIVISION_ID         => V_DIVISION_ID
                                           , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                           , P_USER_ID             => V_BATCH_USER
                                           , O_RETURN              => N_ROWS  
                                           );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PSI_PRODUCTION_AMEND][' || TO_CHAR(N_PLAN_STATUS) || ']');
            /* --SELECT 'PR_SCP_ANL_PSI_PRODUCTION_AMEND', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
                O_RETURN := -1;
                RETURN;
            END IF;
            /* --PRINT @rows */
        END IF;

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* PROBLEM REPORT DEMAND */
        /* ----------------------------------------------------------------------------------------------------------------- */
        PR_SCP_ANL_PROBLEM_REPORT_DEMAND( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                        , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                        , P_PLAN_ID             => V_PLAN_ID
                                        , P_MODELING_ID         => V_MODELING_ID
                                        , P_SEQ                 => V_SEQ
                                        , P_PLAN_TYPE           => V_PLAN_TYPE
                                        , P_MASTER_ID           => V_MASTER_ID
                                        , P_DIVISION_ID         => V_DIVISION_ID
                                        , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                        , P_USER_ID             => V_BATCH_USER
                                        , O_RETURN              => N_ROWS  
                                        );
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PROBLEM_REPORT_DEMAND][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_PROBLEM_REPORT_DEMAND', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* PROBLEM REPORT PEGGING */
        /* ----------------------------------------------------------------------------------------------------------------- */
        PR_SCP_ANL_PROBLEM_REPORT_PEGGING( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                         , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                         , P_PLAN_ID             => V_PLAN_ID
                                         , P_MODELING_ID         => V_MODELING_ID
                                         , P_SEQ                 => V_SEQ
                                         , P_PLAN_TYPE           => V_PLAN_TYPE
                                         , P_MASTER_ID           => V_MASTER_ID
                                         , P_DIVISION_ID         => V_DIVISION_ID
                                         , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                         , P_USER_ID             => V_BATCH_USER
                                         , O_RETURN              => N_ROWS
                                         );
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PROBLEM_REPORT_PEGGING][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_PROBLEM_REPORT_PEGGING', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 출하계획/요청 (FG) */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /*PR_SCP_ANL_SHIPMENT_PLAN_FG( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                   , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                   , P_PLAN_ID             => V_PLAN_ID
                                   , P_MODELING_ID         => V_MODELING_ID
                                   , P_SEQ                 => V_SEQ
                                   , P_PLAN_TYPE           => V_PLAN_TYPE
                                   , P_MASTER_ID           => V_MASTER_ID
                                   , P_DIVISION_ID         => V_DIVISION_ID
                                   , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                   , P_USER_ID             => V_BATCH_USER
                                   , O_RETURN              => N_ROWS  
                                   );*/
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_SHIPMENT_PLAN_FG][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_SHIPMENT_PLAN_FG', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */


        /* -- 2023.03.31 HM JV IF @p_division_id IN ( '81','82', '81_UC')    -- 2022.03.23	KSW	GM JV 반영 :: 81_UC  추가 */
        /* -- 2023.03.30 HM JV 가상 사업부 추가 대응 */
        N_EXISTS := 0;
        BEGIN
            SELECT 1
              INTO N_EXISTS
              FROM SCM_MST_DIVISION DM
             WHERE DM.ATTRIBUTE3 IN ('81', '82')  /* 자동차/ESS */
               AND DM.VALID_YN    = 'Y'
               AND DM.DIVISION_ID = V_DIVISION_ID
               AND ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                N_EXISTS := 0;
        END;
        IF N_EXISTS = 1 THEN
            /* ----------------------------------------------------------------------------------------------------------------- */
            /* GLOBAL PSI */
            /* ----------------------------------------------------------------------------------------------------------------- */
            DBMS_SESSION.SLEEP(3);  /* WAITFOR DELAY '0:0:3' -- 선행 Transaction 종료 대기. kimcd 선행 정보 미반영 현상 발생하여 wait 추가 */
            PR_SCP_ANL_PSI_GLOBAL( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                 , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                 , P_PLAN_ID             => V_PLAN_ID
                                 , P_MODELING_ID         => V_MODELING_ID
                                 , P_SEQ                 => V_SEQ
                                 , P_PLAN_TYPE           => V_PLAN_TYPE
                                 , P_MASTER_ID           => V_MASTER_ID
                                 , P_DIVISION_ID         => V_DIVISION_ID
                                 , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                 , P_USER_ID             => V_BATCH_USER
                                 , O_RETURN              => N_ROWS  
                                 );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PSI_GLOBAL][' || TO_CHAR(N_PLAN_STATUS) || ']');
            /* --SELECT 'PR_SCP_ANL_PSI_GLOBAL', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
                O_RETURN := -1;
                RETURN;
            END IF;
            /* --PRINT @rows */
        END IF;

        IF V_DIVISION_ID = '40' THEN
            /* ----------------------------------------------------------------------------------------------------------------- */
            /* GLOBAL PSI SMALL 소형 */
            /* ----------------------------------------------------------------------------------------------------------------- */
            PR_SCP_ANL_PSI_GLOBAL_SMALL( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                       , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                       , P_PLAN_ID             => V_PLAN_ID
                                       , P_MODELING_ID         => V_MODELING_ID
                                       , P_SEQ                 => V_SEQ
                                       , P_PLAN_TYPE           => V_PLAN_TYPE
                                       , P_MASTER_ID           => V_MASTER_ID
                                       , P_DIVISION_ID         => V_DIVISION_ID
                                       , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                       , P_USER_ID             => V_BATCH_USER
                                       , O_RETURN              => N_ROWS
                                       );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PSI_GLOBAL_SMALL][' || TO_CHAR(N_PLAN_STATUS) || ']');
            /* --SELECT 'PR_SCP_ANL_PSI_GLOBAL_SMALL', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
                O_RETURN := -1;
                RETURN;
            END IF;
            /* --PRINT @rows */
        END IF;

        IF V_DIVISION_ID = '82' THEN
            /* ----------------------------------------------------------------------------------------------------------------- */
            /* GLOBAL PSI ESS */
            /* ----------------------------------------------------------------------------------------------------------------- */
            PR_SCP_ANL_PSI_GLOBAL_ESS( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                     , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                     , P_PLAN_ID             => V_PLAN_ID
                                     , P_MODELING_ID         => V_MODELING_ID
                                     , P_SEQ                 => V_SEQ
                                     , P_PLAN_TYPE           => V_PLAN_TYPE
                                     , P_MASTER_ID           => V_MASTER_ID
                                     , P_DIVISION_ID         => V_DIVISION_ID
                                     , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                     , P_USER_ID             => V_BATCH_USER
                                     , O_RETURN              => N_ROWS  
                                     );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PSI_GLOBAL_ESS][' || TO_CHAR(N_PLAN_STATUS) || ']');
            /* --SELECT 'PR_SCP_ANL_PSI_GLOBAL_ESS', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
                O_RETURN := -1;
                RETURN;
            END IF;
            /* --PRINT @rows */
        END IF;


        /* ----------------------------------------------------------------------------------------------------------------- */
        /* PROBLEM REPORT DESC */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /*PR_SCP_ANL_PROBLEM_REPORT_DESC( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                      , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                      , P_PLAN_ID             => V_PLAN_ID
                                      , P_MODELING_ID         => V_MODELING_ID
                                      , P_SEQ                 => V_SEQ
                                      , P_PLAN_TYPE           => V_PLAN_TYPE
                                      , P_MASTER_ID           => V_MASTER_ID
                                      , P_DIVISION_ID         => V_DIVISION_ID
                                      , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                      , P_USER_ID             => V_BATCH_USER
                                      , O_RETURN              => N_ROWS
                                      );*/
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PROBLEM_REPORT_DESC][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_PROBLEM_REPORT_DESC', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* TACT TIME FOR LINE LOADING CALC */
        /* ----------------------------------------------------------------------------------------------------------------- */
        PR_SCP_ANL_TACT_TIME( P_PLAN_CYCLE          => V_PLAN_CYCLE
                            , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                            , P_PLAN_ID             => V_PLAN_ID
                            , P_MODELING_ID         => V_MODELING_ID
                            , P_SEQ                 => V_SEQ
                            , P_PLAN_TYPE           => V_PLAN_TYPE
                            , P_MASTER_ID           => V_MASTER_ID  /* 속도체크용 */
                            , P_DIVISION_ID         => V_DIVISION_ID  /* 실제사용 */
                            , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID  /* 속도체크용 */
                            , P_USER_ID             => V_BATCH_USER  /* 실제사용 */
                            , O_RETURN              => N_ROWS
                            );
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_TACT_TIME][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_TACT_TIME', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* WORKING TIME FOR LINE LOADING CALC */
        /* ----------------------------------------------------------------------------------------------------------------- */
        PR_SCP_ANL_WORKING_TIME( P_DIVISION_ID => V_DIVISION_ID
                               , O_RETURN      => N_ROWS
                               );
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
            COMMIT;
        END IF;
        /* ----------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_WORKING_TIME][' || TO_CHAR(N_PLAN_STATUS) || ']');
        /* --SELECT 'PR_SCP_ANL_PROBLEM_REPORT_DESC', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
            O_RETURN := -1;
            RETURN;
        END IF;
        /* --PRINT @rows */


        /* -- 2023.03.31 HM JV IF @p_division_id IN ('EE', 'EE_UC')    -- 2022.03.23	KSW	GM JV 반영 :: EE_UC  추가 */
        /* -- 2023.03.31 HM JV 가상 사업부 추가 대응 */
        N_EXISTS := 0;
        BEGIN
            SELECT 1
              INTO N_EXISTS
              FROM SCM_MST_DIVISION DM
             WHERE DM.ATTRIBUTE3  = 'EE'  /* 전극 */
               AND DM.VALID_YN    = 'Y'
               AND DM.DIVISION_ID = V_DIVISION_ID
               AND ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                N_EXISTS := 0;
        END;
        IF N_EXISTS = 1 THEN

            /* ----------------------------------------------------------------------------------------------------------------- */
            /* PR_SCP_ANL_PSI_ELECTRODE */
            /* ----------------------------------------------------------------------------------------------------------------- */
            PR_SCP_ANL_PSI_ELECTRODE( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                    , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                    , P_PLAN_ID             => V_PLAN_ID
                                    , P_MODELING_ID         => V_MODELING_ID
                                    , P_SEQ                 => V_SEQ
                                    , P_PLAN_TYPE           => V_PLAN_TYPE
                                    , P_MASTER_ID           => V_MASTER_ID
                                    , P_DIVISION_ID         => V_DIVISION_ID
                                    , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                    , P_USER_ID             => V_BATCH_USER
                                    , O_RETURN              => N_ROWS  
                                    );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_PSI_ELECTRODE][' || TO_CHAR(N_PLAN_STATUS) || ']');
            /* --SELECT 'PR_SCP_ANL_PSI_ELECTRODE', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
                O_RETURN := -1;
                RETURN;
            END IF;
            /* --PRINT @rows */


            /* ----------------------------------------------------------------------------------------------------------------- */
            /* PR_SCP_PLN_ELEC_CELL_RTF_PLAN */
            /* ----------------------------------------------------------------------------------------------------------------- */
            /*
            EXEC @ROWS = PR_SCP_PLN_ELEC_CELL_RTF_PLAN              @p_plan_start_yyyymmdd    = @p_plan_start_yyyymmdd
                                                                  , @p_seq                    = @p_seq
                                                                  , @p_plan_type              = @p_plan_type
                                                                  , @p_division_id            = @p_division_id
                                                                  , @p_engine_plan_id         = @p_engine_plan_id
            */
            /* ----------------------------------------------------------------------------------------------------------------- */
            /*
            SELECT  @v_plan_status = dbo.FN_GET_PLAN_STATUS(@p_division_id,@p_plan_start_yyyymmdd,@p_plan_type,@p_seq)
            PRINT '@v_plan_status[PR_SCP_PLN_ELEC_CELL_RTF_PLAN][' +  convert(nvarchar, @v_plan_status)  +']'
            --SELECT 'PR_SCP_PLN_ELEC_CELL_RTF_PLAN', @rows;
            IF (@rows < 0 OR @v_plan_status = -2)  GOTO _RETURN_ERR_CODE
            --PRINT @rows
            */
            /* ----------------------------------------------------------------------------------------------------------------- */
            /* PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE */
            /* ----------------------------------------------------------------------------------------------------------------- */
            PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE( P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                               , P_SEQ                 => V_SEQ
                                               , P_PLAN_TYPE           => V_PLAN_TYPE
                                               , P_DIVISION_ID         => V_DIVISION_ID
                                               , O_RETURN              => N_ROWS  
                                               );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE][' || TO_CHAR(N_PLAN_STATUS) || ']');
            /* --SELECT 'PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
                O_RETURN := -1;
                RETURN;
            END IF;
            /* --PRINT @rows */

        END IF;

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* SCP SIMULATOR PR_SCP_XLS_CREATE_DATA 실행 */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /* -- E20260310-000934 시뮬레이션 용 Plan Type(Test Version) 추가 요청 */
        IF V_PLAN_TYPE IN ('PR', 'MA', 'SE', 'FN')  /* 정상 Plan만 수행 */
           OR (V_PLAN_TYPE = 'TE' AND V_DIVISION_ID = '40')
           OR (V_PLAN_TYPE = 'TE' AND V_DIVISION_ID = 'EE')
           OR (V_PLAN_TYPE = 'TE' AND V_DIVISION_ID = '81')     /* E20260406-000042 자동차 사업부 최적화 엔진 사용성 개선위한 TE엔진 버전 추가 요청건 */
           OR (V_PLAN_TYPE = 'TE' AND V_DIVISION_ID = '81_HG')  /* E20260605-001440 81_HG DIVISION TE 엔진 추가요청건 */
        THEN
            PR_SCP_XLS_CREATE_DATA( P_MASTER_ID1      => V_MASTER_ID
                                  , P_ENGINE_PLAN_ID1 => V_ENGINE_PLAN_ID
                                  , P_USER_ID         => V_BATCH_USER
                                  , O_RETURN          => N_ROWS
                                  );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_CREATE_DATA][' || TO_CHAR(N_PLAN_STATUS) || ']');
            /* --SELECT 'PR_SCP_XLS_CREATE_DATA', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN  /* GOTO _RETURN_ERR_CODE */
                O_RETURN := -1;
                RETURN;
            END IF;
            /* --PRINT @rows */
        END IF;

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 20210811 PJ20209643 Digital SCM Level.3 달성을 위한 개선(Phase2) */
        /* YYYYMMDD 기준 최신계획 정보 실행 : 자체가 Error 처리되더라도 Plan은 계속 수행 */
        /* ----------------------------------------------------------------------------------------------------------------- */
        IF V_PLAN_TYPE = 'FN' THEN  /* Final Plan만 수행 */
            PR_SCP_ANL_PLAN_N( P_DIVISION_ID         => V_DIVISION_ID
                             , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                             , P_SEQ                 => V_SEQ
                             , O_RETURN              => N_ROWS
                             );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            /* --IF (@rows < 0 OR @v_plan_status = -2)  GOTO _RETURN_ERR_CODE -- 자체가 Error 처리되더라도 Plan은 계속 수행 */
        END IF;

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 20210811 PJ20209643 Digital SCM Level.3 달성을 위한 개선(Phase2) */
        /* Capa Balance Report 용 정보 생성  : 자체가 Error 처리되더라도 Plan은 계속 수행 */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 소형 */
        /* ----------------------------------------------------------------------------------------------------------------- */
        IF V_DIVISION_ID = '40' THEN
            PR_SCP_ANL_CAPA_BALANCE_40( P_DIVISION_ID         => V_DIVISION_ID
                                      , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                      , P_PLAN_TYPE           => V_PLAN_TYPE
                                      , P_SEQ                 => V_SEQ
                                      , P_DEBUG_MODE          => 'F'
                                      , O_RETURN              => N_ROWS
                                      );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            /* --IF (@rows < 0 OR @v_plan_status = -2)  GOTO _RETURN_ERR_CODE -- 자체가 Error 처리되더라도 Plan은 계속 수행 */
        END IF;

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 자동차/ESS */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /* -- 2023.03.31 HM JV IF @p_division_id IN ('81', '82', '81_UC')		-- 2022.03.23	KSW	GM JV 반영 :: 81_UC  추가 */
        /* -- 2023.03.31 HM JV 가상 사업부 추가 대응 */
        N_EXISTS := 0;
        BEGIN
            SELECT 1
              INTO N_EXISTS
              FROM SCM_MST_DIVISION DM
             WHERE DM.ATTRIBUTE3 IN ('81', '82')  /* 자동차/ESS */
               AND DM.VALID_YN    = 'Y'
               AND DM.DIVISION_ID = V_DIVISION_ID
               AND ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                N_EXISTS := 0;
        END;
        IF N_EXISTS = 1 THEN
            PR_SCP_ANL_CAPA_BALANCE_8182( P_DIVISION_ID         => V_DIVISION_ID
                                        , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                        , P_PLAN_TYPE           => V_PLAN_TYPE
                                        , P_SEQ                 => V_SEQ
                                        , P_DEBUG_MODE          => 'F'
                                        , O_RETURN              => N_ROWS  
                                        );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            /* --IF (@rows < 0 OR @v_plan_status = -2)  GOTO _RETURN_ERR_CODE -- 자체가 Error 처리되더라도 Plan은 계속 수행 */
        END IF;

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 전극 */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /* -- 2023.03.31 HM JV IF @p_division_id IN ('EE', 'EE_UC')   -- 2022.03.23	KSW	GM JV 반영 :: EE_UC  추가 */
        /* -- 2023.03.31 HM JV 가상 사업부 추가 대응 */
        N_EXISTS := 0;
        BEGIN
            SELECT 1
              INTO N_EXISTS
              FROM SCM_MST_DIVISION DM
             WHERE DM.ATTRIBUTE3  = 'EE'  /* 전극 */
               AND DM.VALID_YN    = 'Y'
               AND DM.DIVISION_ID = V_DIVISION_ID
               AND ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                N_EXISTS := 0;
        END;
        IF N_EXISTS = 1 THEN
            PR_SCP_ANL_CAPA_BALANCE_EE( P_DIVISION_ID         => V_DIVISION_ID
                                      , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                      , P_PLAN_TYPE           => V_PLAN_TYPE
                                      , P_SEQ                 => V_SEQ
                                      , P_DEBUG_MODE          => 'F'
                                      , O_RETURN              => N_ROWS  
                                      );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            /* --IF (@rows < 0 OR @v_plan_status = -2)  GOTO _RETURN_ERR_CODE -- 자체가 Error 처리되더라도 Plan은 계속 수행 */
        END IF;


        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 20210906 PJ20209643 Digital SCM Level.3 달성을 위한 개선(Phase2) */
        /* 모델별 공급 PSI ESS 용 정보 생성  : 자체가 Error 처리되더라도 Plan은 계속 수행 */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /* ESS */
        /* ----------------------------------------------------------------------------------------------------------------- */
        IF V_DIVISION_ID = '82' THEN
            PR_SCP_ANL_SUPPLY_PSI_BY_MODEL_82( P_DIVISION_ID         => V_DIVISION_ID
                                             , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                             , P_PLAN_TYPE           => V_PLAN_TYPE
                                             , P_SEQ                 => V_SEQ
                                             , P_DEBUG_MODE          => 'F'
                                             , O_RETURN              => N_ROWS  
                                             );
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            /* ----------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            /* --IF (@rows < 0 OR @v_plan_status = -2)  GOTO _RETURN_ERR_CODE -- 자체가 Error 처리되더라도 Plan은 계속 수행 */
        END IF;

        /* ----------------------------------------------------------------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* ----------------------------------------------------------------------------------------------------------------- */
        /* --IF @@TRANCOUNT > 0 */
        /* --  BEGIN */
        /* --    COMMIT ; */
        /* --  END; */


        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';
        N_LOG_COUNT   := 1;  /* AS-IS @@ROWCOUNT : 직전 SET 대입문 기준이라 항상 1 */
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => V_LOG_TYPE
                            , P_LOG_COUNT    => N_LOG_COUNT
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );

    EXCEPTION  /* END TRY */
        WHEN OTHERS THEN  /* BEGIN CATCH */
            /* --  IF @@TRANCOUNT > 0 */
            /* --    BEGIN */
            /* --      ROLLBACK */
            /* --END; */

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR('ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                                , P_LOG_TYPE     => V_LOG_TYPE
                                , P_LOG_COUNT    => N_LOG_COUNT
                                , P_LOG_MESSAGE  => V_LOG_MESSAGE
                                , P_DESCRIPTION  => V_DESCRIPTION
                                , P_EVENT_DATE   => D_EVENT_DATE
                                , P_USER_ID      => V_BATCH_USER
                                );
            /* --      PRINT @@ERROR */
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN  /* AS-IS 자동 커밋(명시 트랜잭션 없음) 재현 */
                COMMIT;
            END IF;
            O_RETURN := -1;
            RETURN;  /* return -1 */
    END;  /* END CATCH; */

    /* 임시 운영반영시에 주석처리 할것. */
    /* AS-IS REPLICATE('0', 2 - LEN(분)) : 분이 세 자리 이상이면 NULL → 전체 NULL 재현 */
    N_EXEC_SEC := ROUND((SYSDATE - D_START_TIME) * 86400);
    V_EXEC_MM  := TO_CHAR(TRUNC(N_EXEC_SEC / 60));
    V_EXEC_SS  := TO_CHAR(MOD(N_EXEC_SEC, 60));
    IF LENGTH(V_EXEC_MM) > 2 OR LENGTH(V_EXEC_SS) > 2 THEN
        V_EXEC_TIME := NULL;
    ELSE
        V_EXEC_TIME := LPAD(V_EXEC_MM, 2, '0') || ':' || LPAD(V_EXEC_SS, 2, '0');
    END IF;


    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := CASE WHEN V_EXEC_TIME IS NOT NULL
                          THEN '[' || P_MASTER_ID1 || '][' || V_ENGINE_PLAN_ID || '][' || V_EXEC_TIME || ']'
                     END;  /* AS-IS : NULL 결합 시 전체 NULL */
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER
                        );
    O_RETURN := 1;
    RETURN;  /* return 1 */

    /* _RETURN_ERR_CODE: */
    /*     BEGIN */
    /*          RETURN -1 */
    /*     END; */
    /* → 각 GOTO 자리에서 O_RETURN := -1; RETURN; 으로 대체 */
END;