PROCEDURE         PR_SCP_XLS_CREATE_DATA
( P_MASTER_ID1            IN VARCHAR2                       /* NVARCHAR(4000) */
, P_ENGINE_PLAN_ID1       IN VARCHAR2                       /* NVARCHAR(4000) */
, P_USER_ID               IN VARCHAR2 DEFAULT 'xls_batch'   /* NVARCHAR(150) = 'xls_batch' */
  /* ---- , @p_debug      INT OUTPUT */
, O_RETURN                OUT NUMBER                        /* AS-IS RETURN 값 → OUT 인자(CNS 가이드) */
)
/*
 * Program ID   : PR_SCP_XLS_CREATE_DATA
 * Description  : EXCEL 데이터 반영 SP 호출
 * Execute      : EXEC PR_SCP_XLS_CREATE_DATA    @p_master_id1      = '81::WEEKLY'
                                                ,@p_engine_plan_id1 = '1061::PR::1'
                                                ,@p_user_id         = 'xls_batch'
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.01.14   KTH         Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2019.02.25   KTH         소형 PACK 시물레이션 SP 추가
 * 2019.03.13   KTH         소형 CELL 시물레이션 SP 추가
 * 2019.05.28   KTH         PLAN_TYPE이 'PR','MA','SE','FN'일 경우만 실행
 * 2019.06.27   KTH         [PJ20189106] 전지.GSCM 고도화 이행 ESS(82) 시물레이션 SP 추가
 * 2019.08.13   KTH         PR_SCP_XLS_BOH 전극('EE') 추가
 * 2019.09.23   KTH         전극(EE) 시뮬레이션 EXCEL DATA 생성 추가
 * 2020.01.15   KTH         PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM 추가
 * 2022.03.21   KSW			GM JV 반영
 * 2023.03.17   HRK			[PJ20230691R] LGES SCM 역량 강화 위한 SCP 개선과제 이행
 *							- PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM : PR plan시 생성된 데이터로 FN까지 반영 (PR만 수행)
 * 2023.05.08	KSK			[PJ20230691] SCM 역량 강화 위한 SCP 개선과제 이행 (ESHM JV 사업부 지원)
* 2025.02.21	KSK		   소형 (40) 출하 시뮬레이터 EXCEL DATA 생성 추가
* 2026.03.17   YMH        E20260310-000934 시뮬레이션 용 Plan Type(Test Version) 추가 요청
 * 2026.10.23   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환, PR_SCP_XLS_PSI_GLOBAL_SMALL_CELL 주석처리
 * 2026.11.10   ZIONEX       PR_SCP_XLS_BOH 호출을 원본 EXEC @ROWS = 처럼 O_RETURN => N_ROWS 로 받음(호출 뒤 N_ROWS := 1 로 두던 줄 삭제)
 */
AS
    /* SET TRANSACTION ISOLATION LEVEL READ COMMITTED; SET NOCOUNT ON; SET XACT_ABORT ON; SET ANSI_WARNINGS OFF; (Oracle 무대응) */

    /* [전환] CHARINDEX('::', x) → INSTR(x, '::') · SUBSTRING → SUBSTR · 선언 길이(NVARCHAR(30) 등)는 SUBSTR 로 재현 */
    V_MASTER_ID               VARCHAR2(4000 CHAR) := P_MASTER_ID1;
    V_ENGINE_PLAN_ID          VARCHAR2(4000 CHAR) := P_ENGINE_PLAN_ID1;
    V_DIVISION_ID             VARCHAR2(30 CHAR)   := SUBSTR(SUBSTR(V_MASTER_ID, 1, INSTR(V_MASTER_ID, '::') - 1), 1, 30);
    V_PLAN_CYCLE              VARCHAR2(150 CHAR)  := SUBSTR(SUBSTR(V_MASTER_ID, INSTR(V_MASTER_ID, '::') + 2, 100), 1, 150);
    V_PLAN_ID                 VARCHAR2(4000 CHAR) := SUBSTR(V_ENGINE_PLAN_ID, 1, INSTR(V_ENGINE_PLAN_ID, '::') - 1);
    V_PLAN_TYPE               VARCHAR2(4000 CHAR) := SUBSTR(V_ENGINE_PLAN_ID, INSTR(V_ENGINE_PLAN_ID, '::') + 2, 2);
    V_SEQ                     VARCHAR2(4000 CHAR) := SUBSTR(V_ENGINE_PLAN_ID, FN_CHARINDEX_REV(V_ENGINE_PLAN_ID, '::', 0) + 2, 100);
    V_MODELING_ID             VARCHAR2(4000 CHAR);

    V_PLAN_NAME               VARCHAR2(4000 CHAR);

    /* LOG 용 변수 설정 */
    V_BATCH_USER              VARCHAR2(150 CHAR) := 'scp_batch';
    V_PROGRAM_NAME            VARCHAR2(150 CHAR) := 'PR_SCP_XLS_CREATE_DATA';
    V_LOG_TYPE                VARCHAR2(30 CHAR);  /* START/END/ERROR/... */
    N_LOG_COUNT               PLS_INTEGER := 0;
    V_LOG_MESSAGE             VARCHAR2(1000 CHAR);
    V_DESCRIPTION             VARCHAR2(500 CHAR);
    V_TABLE_ID                VARCHAR2(150 CHAR) := 'SCP_XLS_ALL';
    D_EVENT_DATE              DATE;
    V_PLAN_START_YYYYMMDD     VARCHAR2(30 CHAR);

    D_PLAN_NAME               DATE;

    N_ROWS                    NUMBER;
    N_PLAN_STATUS             NUMBER;

    /* 임시 실행시간 확인용 */
    D_START_TIME              DATE;
    V_EXEC_TIME               VARCHAR2(10 CHAR) := '';  /* --'[00:00]'; */
    N_EXEC_SEC                NUMBER;

    E_RETURN_ERR_CODE         EXCEPTION;  /* AS-IS GOTO _RETURN_ERR_CODE */
BEGIN
    O_RETURN     := 0;  /* 반환값 초기화 */
    V_BATCH_USER := SUBSTR(P_USER_ID, 1, 150);

    /* PLAN_TYPE이 'PR','MA','SE','FN'일 경우만 실행 */
    /* E20260310-000934 2026.03.17  시뮬레이션 용 Plan Type(Test Version) 추가 요청 'TE' 추가. */
    IF V_PLAN_TYPE NOT IN ('PR', 'MA', 'SE', 'FN', 'TE') THEN
        O_RETURN := -1;
        RETURN;  /* return -1 */
    END IF;

    /* --------------------------------------------------------- */
    /* 실행용 변수 설정 */
    /* --------------------------------------------------------- */
    /* [전환] SELECT @v = ... : 행이 없으면 값 유지, 여러 행이면 마지막 행 값 → 커서 루프 */
    /* 1. Modelin ID */
    FOR R IN (SELECT /* PR_SCP_XLS_CREATE_DATA */
                     MODELING_ID
                FROM SCM_MST_MODELING
               WHERE DIVISION_ID = V_DIVISION_ID
                 AND ENTERPRISE  = V_MASTER_ID
                 AND PLAN_CYCLE  = V_PLAN_CYCLE)
    LOOP
        V_MODELING_ID := R.MODELING_ID;
    END LOOP;

    /* 2. Plan Name */
    FOR R IN (SELECT /* PR_SCP_XLS_CREATE_DATA */
                     PLAN_NAME
                FROM SCM_MST_PLAN
               WHERE DIVISION_ID = V_DIVISION_ID
                 AND PLAN_ID     = V_PLAN_ID
                 AND PLAN_CYCLE  = V_PLAN_CYCLE)
    LOOP
        V_PLAN_NAME := R.PLAN_NAME;
    END LOOP;

    V_PLAN_START_YYYYMMDD := SUBSTR(V_PLAN_NAME, 1, 30);

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '#SCP_XLS_CREATE_DATA#### Start of procedure #';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || V_PLAN_START_YYYYMMDD;
    D_EVENT_DATE  := SYSDATE;  /* -- LOG 확인시 순차적으로 보기 위해서 */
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
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[START][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
        IF N_PLAN_STATUS = -2 THEN
            RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
        END IF;

        /* --IF @p_division_id <> 'EE' */
        /* --BEGIN */
        /* ----------------------------------------------------------------------------------------------------------------------- */
        /* PR_SCP_XLS_BOH(BOH) */
        /* ----------------------------------------------------------------------------------------------------------------------- */
        /* PR_SCP_XLS_BOH 반환값(오류 -1 / 정상 1)을 받아 음수면 멈춤 — 원본 EXEC @ROWS = */
        PR_SCP_XLS_BOH( P_PLAN_CYCLE          => V_PLAN_CYCLE
                      , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                      , P_PLAN_ID             => V_PLAN_ID
                      , P_MODELING_ID         => V_MODELING_ID
                      , P_SEQ                 => V_SEQ
                      , P_PLAN_TYPE           => V_PLAN_TYPE
                      , P_MASTER_ID           => V_MASTER_ID
                      , P_DIVISION_ID         => V_DIVISION_ID
                      , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                      , P_USER_ID             => V_BATCH_USER
                      , O_RETURN              => N_ROWS  /* 원본 EXEC @ROWS = */
                      );
        /* ----------------------------------------------------------------------------------------------------------------------- */
        N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
        DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_BOH][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
        /* --SELECT 'PR_SCP_XLS_BOH', @rows; */
        IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN
            RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
        END IF;
        /* --PRINT @rows */
        /* --END */

        IF FN_IS_DIVISION(V_DIVISION_ID, 'CREATE', '81') = 1 THEN  /* --  81_UC, 81_HM등의 JV 지원 */
            /* ----------------------------------------------------------------------------------------------------------------------- */
            /* 지동차 (81) 시뮬레이션 EXCEL DATA 생성 */
            /* ----------------------------------------------------------------------------------------------------------------------- */
            PR_SCP_XLS_PSI_GLOBAL( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                 , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                 , P_PLAN_ID             => V_PLAN_ID
                                 , P_MODELING_ID         => V_MODELING_ID
                                 , P_SEQ                 => V_SEQ
                                 , P_PLAN_TYPE           => V_PLAN_TYPE
                                 , P_MASTER_ID           => V_MASTER_ID
                                 , P_DIVISION_ID         => V_DIVISION_ID
                                 , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                 , P_USER_ID             => V_BATCH_USER
                                 , O_RETURN              => N_ROWS  /* AS-IS EXEC @ROWS = */
                                 );
            /* ----------------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_PSI_GLOBAL][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
            /* --SELECT 'PR_SCP_XLS_PSI_GLOBAL', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN
                RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
            END IF;
            /* --PRINT @rows */
        END IF;

        IF V_DIVISION_ID = '40' THEN
            /* ----------------------------------------------------------------------------------------------------------------------- */
            /* PR_SCP_XLS_BOH_SMALL_CELL(BOH) */
            /* ----------------------------------------------------------------------------------------------------------------------- */
            PR_SCP_XLS_BOH_SMALL_CELL( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                     , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                     , P_PLAN_ID             => V_PLAN_ID
                                     , P_MODELING_ID         => V_MODELING_ID
                                     , P_SEQ                 => V_SEQ
                                     , P_PLAN_TYPE           => V_PLAN_TYPE
                                     , P_MASTER_ID           => V_MASTER_ID
                                     , P_DIVISION_ID         => V_DIVISION_ID
                                     , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                     , P_USER_ID             => V_BATCH_USER
                                     , O_RETURN              => N_ROWS  /* AS-IS EXEC @ROWS = */
                                     );
            /* ----------------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_BOH_SMALL_CELL][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
            /* --SELECT 'PR_SCP_XLS_BOH_SMALL_CELL', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN
                RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
            END IF;
            /* --PRINT @rows */

            /* ----------------------------------------------------------------------------------------------------------------------- */
            /* 소형 (40) PACK 시뮬레이션 EXCEL DATA 생성 */
            /* ----------------------------------------------------------------------------------------------------------------------- */
            PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                            , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                            , P_PLAN_ID             => V_PLAN_ID
                                            , P_MODELING_ID         => V_MODELING_ID
                                            , P_SEQ                 => V_SEQ
                                            , P_PLAN_TYPE           => V_PLAN_TYPE
                                            , P_MASTER_ID           => V_MASTER_ID
                                            , P_DIVISION_ID         => V_DIVISION_ID
                                            , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                            , P_USER_ID             => V_BATCH_USER
                                            , O_RETURN              => N_ROWS  /* AS-IS EXEC @ROWS = */
                                            );
            /* ----------------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
            /* --SELECT 'PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK', @rows; */
            IF N_ROWS < 0 OR N_PLAN_STATUS = -2 THEN
                RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
            END IF;
            /* --PRINT @rows */

            /* ----------------------------------------------------------------------------------------------------------------------- */
            /* 소형 (40) CELL 시뮬레이션 EXCEL DATA 생성 */ -- 신재욱 PI 책임요청 소형 Cell 은 데이터 생성하지 않음, 따라서 Oracle 전환대상 제외, 20261028
            /* ----------------------------------------------------------------------------------------------------------------------- */
            /*PR_SCP_XLS_PSI_GLOBAL_SMALL_CELL( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                            , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                            , P_PLAN_ID             => V_PLAN_ID
                                            , P_MODELING_ID         => V_MODELING_ID
                                            , P_SEQ                 => V_SEQ
                                            , P_PLAN_TYPE           => V_PLAN_TYPE
                                            , P_MASTER_ID           => V_MASTER_ID
                                            , P_DIVISION_ID         => V_DIVISION_ID
                                            , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                            , P_USER_ID             => V_BATCH_USER
                                            , O_RETURN              => N_ROWS  /* AS-IS EXEC @ROWS = * /
                                            );*/
            /* ----------------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_PSI_GLOBAL_SMALL_CELL][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
            /* --SELECT 'PR_SCP_XLS_PSI_GLOBAL_SMALL_CELL', @rows; */
            IF N_ROWS < 0 OR N_PLAN_STATUS = -2 THEN
                RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
            END IF;
            /* --PRINT @rows */

            /* ----------------------------------------------------------------------------------------------------------------------- */
            /* 소형 (40) 출하 시뮬레이션 EXCEL DATA 생성 */
            /* ----------------------------------------------------------------------------------------------------------------------- */
            PR_SCP_XLS_PSI_GLOBAL_SMALL( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                       , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                       , P_PLAN_ID             => V_PLAN_ID
                                       , P_MODELING_ID         => V_MODELING_ID
                                       , P_SEQ                 => V_SEQ
                                       , P_PLAN_TYPE           => V_PLAN_TYPE
                                       , P_MASTER_ID           => V_MASTER_ID
                                       , P_DIVISION_ID         => V_DIVISION_ID
                                       , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                       , P_USER_ID             => V_BATCH_USER
                                       , P_IS_DEBUG            => 0  /* --RELEASE */
                                       , O_RETURN              => N_ROWS  /* AS-IS EXEC @ROWS = */
                                       );
            /* ----------------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_PSI_GLOBAL_SMALL][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
            IF N_ROWS < 0 OR N_PLAN_STATUS = -2 THEN
                RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
            END IF;
        END IF;

        IF V_DIVISION_ID = '82' THEN
            /* ----------------------------------------------------------------------------------------------------------------------- */
            /* ESS (82) 시뮬레이션 EXCEL DATA 생성 */
            /* ----------------------------------------------------------------------------------------------------------------------- */
            PR_SCP_XLS_PSI_GLOBAL_ESS( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                     , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                     , P_PLAN_ID             => V_PLAN_ID
                                     , P_MODELING_ID         => V_MODELING_ID
                                     , P_SEQ                 => V_SEQ
                                     , P_PLAN_TYPE           => V_PLAN_TYPE
                                     , P_MASTER_ID           => V_MASTER_ID
                                     , P_DIVISION_ID         => V_DIVISION_ID
                                     , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                     , P_USER_ID             => V_BATCH_USER
                                     , O_RETURN              => N_ROWS  /* AS-IS EXEC @ROWS = */
                                     );
            /* ----------------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_PSI_GLOBAL_ESS][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
            /* --SELECT 'PR_SCP_XLS_PSI_GLOBAL_ESS', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN
                RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
            END IF;
            /* --PRINT @rows */
        END IF;

        IF FN_IS_DIVISION(V_DIVISION_ID, 'CREATE', 'EE') = 1 THEN  /* --  EE_UC, EE_HM등의 JV 지원 */

            IF (V_PLAN_TYPE = 'PR') THEN  /* -- PR plan시 생성된 데이터로 FN까지 반영 */
                /* ----------------------------------------------------------------------------------------------------------------------- */
                /* 전극(EE) 시뮬레이션 BOM 추가 */
                /* ----------------------------------------------------------------------------------------------------------------------- */
                PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                                   , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                                   , P_PLAN_ID             => V_PLAN_ID
                                                   , P_MODELING_ID         => V_MODELING_ID
                                                   , P_SEQ                 => V_SEQ
                                                   , P_PLAN_TYPE           => V_PLAN_TYPE
                                                   , P_MASTER_ID           => V_MASTER_ID
                                                   , P_DIVISION_ID         => V_DIVISION_ID
                                                   , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                                   , P_USER_ID             => V_BATCH_USER
                                                   , O_RETURN              => N_ROWS  /* AS-IS EXEC @ROWS = */
                                                   );
                /* ----------------------------------------------------------------------------------------------------------------------- */
                N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
                DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
                /* --SELECT 'PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM', @rows; */
                IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN
                    RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
                END IF;
                /* --PRINT @rows */
            END IF;

            /* ----------------------------------------------------------------------------------------------------------------------- */
            /* 전극(EE) 시뮬레이션 EXCEL DATA 생성 */
            /* ----------------------------------------------------------------------------------------------------------------------- */
            PR_SCP_XLS_PSI_GLOBAL_ELECTRODE( P_PLAN_CYCLE          => V_PLAN_CYCLE
                                           , P_PLAN_START_YYYYMMDD => V_PLAN_START_YYYYMMDD
                                           , P_PLAN_ID             => V_PLAN_ID
                                           , P_MODELING_ID         => V_MODELING_ID
                                           , P_SEQ                 => V_SEQ
                                           , P_PLAN_TYPE           => V_PLAN_TYPE
                                           , P_MASTER_ID           => V_MASTER_ID
                                           , P_DIVISION_ID         => V_DIVISION_ID
                                           , P_ENGINE_PLAN_ID      => V_ENGINE_PLAN_ID
                                           , P_USER_ID             => V_BATCH_USER
                                           , O_RETURN              => N_ROWS  /* AS-IS EXEC @ROWS = */
                                           );
            /* ----------------------------------------------------------------------------------------------------------------------- */
            N_PLAN_STATUS := FN_GET_PLAN_STATUS(V_DIVISION_ID, V_PLAN_START_YYYYMMDD, V_PLAN_TYPE, TO_NUMBER(V_SEQ));
            DBMS_OUTPUT.PUT_LINE('@v_plan_status[PR_SCP_XLS_PSI_GLOBAL_ESS][' || TO_CHAR(N_PLAN_STATUS) || ']');  /* PRINT */
            /* --SELECT 'PR_SCP_XLS_PSI_GLOBAL_ESS', @rows; */
            IF (N_ROWS < 0 OR N_PLAN_STATUS = -2) THEN
                RAISE E_RETURN_ERR_CODE;  /* GOTO _RETURN_ERR_CODE */
            END IF;
            /* --PRINT @rows */
        END IF;

        /* ----------------------------------------------------------------------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* ----------------------------------------------------------------------------------------------------------------------- */
        /* --IF @@TRANCOUNT > 0 */
        /* --  BEGIN */
        /* --    COMMIT ; */
        /* --  END; */

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';
        N_LOG_COUNT   := 1;  /* AS-IS : 바로 앞 SET 문이 @@ROWCOUNT 를 1 로 바꾼 뒤 읽음 */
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

    EXCEPTION  /* BEGIN CATCH */
        WHEN E_RETURN_ERR_CODE THEN
            /* _RETURN_ERR_CODE: RETURN -1 (AS-IS : 로그 없이 반환) */
            O_RETURN := -1;
            RETURN;
        WHEN OTHERS THEN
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
            O_RETURN := -1;
            RETURN;  /* return -1 */
    END;  /* END CATCH; */

    /* -- 임시 운영반영시에 주석처리 할것. */
    N_EXEC_SEC  := ROUND((SYSDATE - D_START_TIME) * 86400);
    V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(N_EXEC_SEC / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(N_EXEC_SEC, 60)), 2, '0');

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || P_MASTER_ID1 || '][' || V_ENGINE_PLAN_ID || '][' || V_EXEC_TIME || ']';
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

    /* _RETURN_ERR_CODE: BEGIN RETURN -1 END; → 위 EXCEPTION WHEN E_RETURN_ERR_CODE */
END;