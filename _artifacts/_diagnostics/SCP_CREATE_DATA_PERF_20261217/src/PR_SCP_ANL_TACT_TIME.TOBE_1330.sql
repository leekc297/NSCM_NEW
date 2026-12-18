PROCEDURE PR_SCP_ANL_TACT_TIME
( P_PLAN_CYCLE            IN VARCHAR2
, P_PLAN_START_YYYYMMDD   IN VARCHAR2  /* plan_name */
, P_PLAN_ID               IN VARCHAR2
, P_MODELING_ID           IN VARCHAR2
, P_SEQ                   IN VARCHAR2
, P_PLAN_TYPE             IN VARCHAR2
, P_MASTER_ID             IN VARCHAR2
, P_DIVISION_ID           IN VARCHAR2
, P_ENGINE_PLAN_ID        IN VARCHAR2
, P_USER_ID               IN VARCHAR2 DEFAULT 'scp_batch'
/* ---- , @p_debug       INT OUTPUT */
, O_RETURN                OUT NUMBER  /* AS-IS RETURN 값 → OUT 인자(CNS 가이드) */
)
/*
 * Program ID   : PR_SCP_ANL_TACT_TIME
 * Description  : CREATE DAILY TACT TIME WITH FP INPUT ENGINE LOGIC
 * OutTable     :
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.04.27   YYDOK         Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018.05.27   YYDOK         OUTSOURCING TACT TIME은 1로 셋팅(생산계획 화면LOADING계산을 위함..ENGINE INPUT과는 다를수있음.)
 * 2018.05.28   YYDOK         SCP_MST_TACT_TIME_EXCEPT 반영
 * 2018.06.04   YYDOK         2개월 FP TT,3개월이후 SCP TT-> 전구간 SCP TT으로 적용(7주~2개월말사이의 TT적용규칙에 혼선으로 규칙재정의)
 * 2018.08.14   YYDOK         소형 PACKER SITE의 SCM_SITE_ID에 DIVISION이 들어가는데, 생산계획과 일치를 위해 PLANT ID로 OPERATION_ID 생성
 * 2018.08.17   YYDOK         사내 TACT TIME기준을 SCP TACT TIME -> FP TACT TIME(당차월),SCP TACT TIME(차차월 이후)
 * 2018.09.17   YYDOK         소형 원,각형전극에 대해서 TACT TIME에 UOM CONVERT VALUE를 반영.
 * 2018.09.21   YYDOK         TACT TIME INSERT속도때문에 대상을 나눠서 처리,WITH(TABLOCK)추가.
 * 2019.10.08   KTH           @v_exec_time 추가(속도 학인 용)
 * 2019.10.31   KTH           dbo.FN_GET_BUCKET_YYYYMMDD(0) 지역변수로 분리, CURSOR 제거, FN_GET_ITEM_OPERATION_GROUP 제거
                              ,입력 파라미턴 변경(진행시간 확인을 위해서)
 * 2020.02.05   KTH           ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정
 * 2020.09.24   KSG           생성 Bucket 조정
 * 2021.03.15   KSG           PJ20209642 Digital SCM Level.3 달성을 위한 개선 : FP Tact Time Table 변경
 * 2021.05.10   KSW           PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응
 * 2022.03.22   KSW           JV GM 반영
 * 2022.06.27   sclee.lee     PJ20216891 Digital SCM 3 Level 가속화를 위한 개선 - isuzu관련 조회구문 변경
 * 2023.03.29	hrkim		  PJ20230691R LGES SCM 역량 강화 위한 SCP 개선과제 이행 : HM JV 가상 사업부 추가 반영
 * 2024.01.25   vadabi3       NERP - 특정 Company 별도 처리 개선
 * 2024.11.03   vadabi3       NERP - 개발DB 적용
 * 2026.07.24   YMH           E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건
 * 2026.10.23   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 ---------------------------------------------------------------------------------------------------------

 EXEC NERP_PR_SCP_ANL_TACT_TIME
   @p_plan_cycle           = ''
 , @p_plan_start_yyyymmdd  = ''
 , @p_plan_id              = ''
 , @p_modeling_id          = ''
 , @p_seq                  = ''
 , @p_plan_type            = ''
 , @p_master_id            = ''
 , @p_division_id          = ''
 , @p_engine_plan_id       = ''
 , @p_user_id              = ''

  EXEC PR_SCP_ANL_TACT_TIME
   @p_plan_cycle           = ''
 , @p_plan_start_yyyymmdd  = ''
 , @p_plan_id              = ''
 , @p_modeling_id          = ''
 , @p_seq                  = ''
 , @p_plan_type            = ''
 , @p_master_id            = ''
 , @p_division_id          = ''
 , @p_engine_plan_id       = ''
 , @p_user_id              = ''
 */
AS
    /* AS-IS 인자 선언 길이 재현 : NVARCHAR(30) · NVARCHAR(150) */
    V_DIVISION_ID          VARCHAR2(30 CHAR)   := SUBSTR(P_DIVISION_ID, 1, 30);

    /* LOG 용 변수 설정 */
    V_BATCH_USER           VARCHAR2(150 CHAR)  := '';
    V_PROGRAM_NAME         VARCHAR2(150 CHAR)  := 'PR_SCP_ANL_TACT_TIME';
    V_LOG_TYPE             VARCHAR2(30 CHAR);  /* START/END/ERROR/... */
    N_LOG_COUNT            PLS_INTEGER := 0;
    V_LOG_MESSAGE          VARCHAR2(1000 CHAR);
    V_DESCRIPTION          VARCHAR2(500 CHAR);
    V_TABLE_ID             VARCHAR2(150 CHAR)  := 'SCP_ANL_TACT_TIME';
    D_EVENT_DATE           DATE;

    /* 임시 실행시간 확인용 */
    D_START_TIME           DATE;
    V_EXEC_TIME            VARCHAR2(10 CHAR)   := '';  /* --'[00:00]' */
    /* dbo.FN_GET_BUCKET_YYYYMMDD(0) */
    V_BUCKET_YYYYMMDD      VARCHAR2(8 CHAR);
    /* 20200924 생성 Bucket 조정용 변수 설정 */
    V_BUCKET_YYYYMM0       VARCHAR2(6 CHAR);  /* 당월 */
    V_BUCKET_YYYYMM1       VARCHAR2(6 CHAR);  /* 차월 */
    V_BUCKET_YYYYMM2       VARCHAR2(6 CHAR);  /* 차차월 */

    V_PET_DATE             VARCHAR2(12 CHAR)   := '';
    N_EXISTS               PLS_INTEGER;
    N_SEC                  PLS_INTEGER;
BEGIN
    /* [E20261217-DS2] 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비 */
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';
    O_RETURN := 0;  /* 반환값 초기화 */

    /* SET TRANSACTION ISOLATION LEVEL READ COMMITTED; */
    /* SET NOCOUNT ON; SET XACT_ABORT ON; SET ANSI_WARNINGS OFF; */

    /* --SET     @v_batch_user = 'scp_batch' */
    V_BATCH_USER := SUBSTR(P_USER_ID, 1, 150);

    /* EE 기준정보는 EE로 관리되지 않아서 수행제외 */
    /* 2023.03.29 IF (@p_division_id = 'EE' OR @p_division_id = 'EE_UC')		-- 2022.03.22 KSW JV GM 반영 <-- @p_division_id = 'EE' */
    BEGIN
        SELECT 1
          INTO N_EXISTS
          FROM SCM_MST_DIVISION  /* 2023.03.29 HM JV 가상 사업부 추가 대응 */
         WHERE ATTRIBUTE3  = 'EE'
           AND VALID_YN    = 'Y'
           AND DIVISION_ID = V_DIVISION_ID
           AND ROWNUM      = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            N_EXISTS := 0;
    END;

    IF N_EXISTS = 1 THEN
        O_RETURN := 0;  /* AS-IS RETURN; (반환값 0) */
        RETURN;
    END IF;

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || V_DIVISION_ID || ' SCP_ANL_TACT_TIME INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER
                        );

    /* 임시 실행시간 확인용 */
    D_START_TIME      := SYSDATE;
    /* dbo.FN_GET_BUCKET_YYYYMMDD(0) */
    V_BUCKET_YYYYMMDD := FN_GET_BUCKET_YYYYMMDD(0);
    /* 20200924 생성 Bucket 조정용 변수 설정 */
    V_BUCKET_YYYYMM0  := TO_CHAR(ADD_MONTHS(TO_DATE(V_BUCKET_YYYYMMDD, 'YYYYMMDD'), 0), 'YYYYMM');  /* 당월 */
    V_BUCKET_YYYYMM1  := TO_CHAR(ADD_MONTHS(TO_DATE(V_BUCKET_YYYYMMDD, 'YYYYMMDD'), 1), 'YYYYMM');  /* 차월 */
    V_BUCKET_YYYYMM2  := TO_CHAR(ADD_MONTHS(TO_DATE(V_BUCKET_YYYYMMDD, 'YYYYMMDD'), 2), 'YYYYMM');  /* 차차월 */

    BEGIN  /* BEGIN TRY */

        /*  BEGIN TRANSACTION; */

        /* * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - start */

        /*  Plan End Date */
        /* AS-IS : 행이 없으면 '' 유지 → 19000207 이 되어 이하 INSERT 0행. Oracle 은 NULL → 이하 INSERT 0행(같은 결과) */
        SELECT MAX(P.HORIZON_END_DATE)
          INTO V_PET_DATE
          FROM SCM_MST_PLAN P
         WHERE P.DIVISION_ID = V_DIVISION_ID
           AND P.PLAN_ID     = P_PLAN_ID;

        V_PET_DATE := TO_CHAR(TO_DATE(V_PET_DATE, 'YYYYMMDD') + 37, 'YYYYMMDD');
        /* * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - end */


        /*---------------------------------------------------------*/
        /* 1. SCP_ANL_TACT_TIME 삭제 */
        /*---------------------------------------------------------*/
        /* [E20261217-TACTDIF] 당월 이후 행을 지우고 다시 넣던 것을 임시 표에 새로 만든 뒤 끝에서 바뀐 행만 반영함(삭제, 입력 370만 행의 색인 정리 시간 줄임) */
        /* 원문 : DELETE FROM SCP_ANL_TACT_TIME WHERE YYYYMMDD >= V_BUCKET_YYYYMM0 || '01' AND DIVISION_ID = V_DIVISION_ID */
        DELETE FROM GT_ANL_TACT_TIME_NEW;

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00100 ';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => 'TXN'
                            , P_LOG_COUNT    => 0
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );


        /*---------------------------------------------------------*/
        /* 2. SCP_ANL_TACT_TIME 입력 */
        /*---------------------------------------------------------*/
        /* 2.1 OUTSOURCING VENDOR */
        INSERT
          INTO GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMMDD
             , TACT_TIME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1  /* ITEM_UOM */
             )
        SELECT A.DIVISION_ID
             , A.PLANT_SITE_ID                    AS SCM_SITE_ID
             , (SELECT X.PLANT_ID
                  FROM SCM_MST_SITE X
                 WHERE X.DIVISION_ID = A.DIVISION_ID
                   AND X.SCM_SITE_ID = A.PLANT_SITE_ID
                   AND ROWNUM        = 1)         AS OPERATION_ID  /* TOP 1 */
             , '-'                                AS LINE_ID
             , A.ITEM_ID
             , B.YYYYMMDD
          /* --     , (1440 * 60) / A.DAILY_CAPA_QTY   AS TACT_TIME */
             , 60                                 AS TACT_TIME  /* --SECOND */
             , 'SCP_BATCH'                        AS CREATED_BY
             , SYSDATE                            AS CREATION_DATE
             , 'SCP_BATCH'                        AS LAST_UPDATED_BY
             , SYSDATE                            AS LAST_UPDATE_DATE
             , A.ITEM_UOM
          FROM (SELECT O.DIVISION_ID
                     , O.PLANT_SITE_ID
                     , O.ITEM_ID
                     , (SELECT U.ITEM_UOM
                          FROM SCM_MST_ITEM_SN U
                         WHERE U.DIVISION_ID = O.DIVISION_ID
                           AND U.ITEM_ID     = O.ITEM_ID
                           AND ROWNUM        = 1) AS ITEM_UOM  /* TOP 1 */
                  FROM SCP_MST_OUTSOURCING_CAPA O
                     , SCM_MST_SITE S  /* ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */
                 WHERE S.DIVISION_ID             = O.DIVISION_ID
                   AND S.SCM_SITE_ID             = O.PLANT_SITE_ID
                   AND S.OSP_YN                  = 'Y'
                   AND NVL(S.ATTRIBUTE1, 'N')    = 'N'  /* AS-IS IN ('N','') : Oracle 은 '' = NULL 이라 NVL 로 'N' 에 흡수 */
                   AND 1 = 1
                   AND O.ITEM_ID                <> '-'
                   AND O.VALID_YN                = 'Y'
                   AND O.DIVISION_ID             = V_DIVISION_ID
               ) A
             , (  /* 400 DAYS */
                SELECT C.BASIS_YYYYMMDD AS YYYYMMDD
                  FROM SCM_SYS_CALENDAR_M C
                 WHERE 1 = 1
                   AND C.BASIS_YYYYMMDD >= V_BUCKET_YYYYMM0 || '01'  /* --LEFT(CONVERT(VARCHAR,DATEADD(M,0,@v_bucket_yyyymmdd),112),6)+'01' */

                   /* * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - start */
                   /* --AND C.BASIS_YYYYMMDD <  CONVERT(VARCHAR,DATEADD(D,400,CONVERT(DATETIME,@v_bucket_yyyymmdd,112)),112) */
                   /* -- */
                   AND C.BASIS_YYYYMMDD <  V_PET_DATE
                   /* * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - end */
               ) B;  /* CROSS JOIN */

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00200 ';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => 'TXN'
                            , P_LOG_COUNT    => 0
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );

        /* 2.2 ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */
        INSERT
          INTO GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMMDD
             , TACT_TIME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1  /* ITEM_UOM */
             )
        SELECT A.DIVISION_ID
             , A.PLANT_SITE_ID                    AS SCM_SITE_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.ITEM_ID
             , B.YYYYMMDD
             , NVL(A.TACT_TIME, 0)                AS TACT_TIME
             , 'SCP_BATCH'                        AS CREATED_BY
             , SYSDATE                            AS CREATION_DATE
             , 'SCP_BATCH'                        AS LAST_UPDATED_BY
             , SYSDATE                            AS LAST_UPDATE_DATE
             , A.ITEM_UOM
          FROM (SELECT T.DIVISION_ID
                     , T.PLANT_SITE_ID
                     , T.OPERATION_ID
                     , T.LINE_ID
                     , T.ITEM_ID
                     /* --T.ITEM_UOM, */
                     , (SELECT U.ITEM_UOM
                          FROM SCM_MST_ITEM_SN U
                         WHERE U.DIVISION_ID = T.DIVISION_ID
                           AND U.ITEM_ID     = T.ITEM_ID
                           AND ROWNUM        = 1) AS ITEM_UOM  /* TOP 1 */
                     , T.TACT_TIME
                     /* -- T TABLE에는 ITEM_UOM이 있음. */
                  FROM SCP_MST_TACT_TIME_OSP T
                     , SCM_MST_SITE S
                 WHERE S.DIVISION_ID             = T.DIVISION_ID
                   AND S.SCM_SITE_ID             = T.PLANT_SITE_ID
                   AND S.OSP_YN                  = 'Y'
                   AND NVL(S.ATTRIBUTE1, 'N')    = 'Y'
                   AND 1 = 1
                   AND T.VALID_YN                = 'Y'
                   /* --AND S.OSP_YN     = 'Y' */
                   AND T.DIVISION_ID             = V_DIVISION_ID
               ) A
             , (  /* M+2 ~400 DAYS */
                SELECT C.BASIS_YYYYMMDD AS YYYYMMDD
                  FROM SCM_SYS_CALENDAR_M C
                 WHERE 1 = 1
                   AND C.BASIS_YYYYMMDD >= V_BUCKET_YYYYMM0 || '01'  /* --LEFT(CONVERT(VARCHAR,DATEADD(M,0,@v_bucket_yyyymmdd),112),6)+'01' */

                   /* * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - start */
                   /* --AND C.BASIS_YYYYMMDD <  CONVERT(VARCHAR,DATEADD(D,400,CONVERT(DATETIME,@v_bucket_yyyymmdd,112)),112) */
                   /* -- */
                   AND C.BASIS_YYYYMMDD <  V_PET_DATE
                   /* * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - end */
               ) B  /* CROSS JOIN */
         /*  WHERE 0 = 0 */
         WHERE A.PLANT_SITE_ID IS NOT NULL;  /* 개발서버 실행시 주석해제 KSW */

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00200 ';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => 'TXN'
                            , P_LOG_COUNT    => 0
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );


        /* 2.3 당차월 사내 TACT TIME */
        INSERT
          INTO GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMMDD
             , TACT_TIME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1  /* ITEM_UOM */
             )
        SELECT /*+ OPT_PARAM('_optimizer_use_feedback' 'false') LEADING(IA XA) USE_HASH(XA) */
               IA.DIVISION_ID
             , IA.SCM_SITE_ID
             , IA.OPERATION_ID
             , IA.LINE_ID
             , IA.ITEM_ID
             , IA.YYYYMMDD
             , CASE WHEN COUNT(XA.DIVISION_ID) > 0 THEN MAX(XA.TACT_TIME)
                    ELSE IA.TACT_TIME
               END                                AS TACT_TIME
             , IA.CREATED_BY
             , SYSDATE                            AS CREATION_DATE
             , CASE WHEN COUNT(XA.DIVISION_ID) > 0 THEN 'EXCEPT'
                    ELSE IA.LAST_UPDATED_BY
               END                                AS LAST_UPDATED_BY
             , SYSDATE                            AS LAST_UPDATE_DATE
             , IA.ITEM_UOM
          FROM (
        SELECT A.DIVISION_ID
             , A.PLANT_SITE_ID                    AS SCM_SITE_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.ITEM_ID
             , B.YYYYMMDD
             /*  ,ISNULL(A.TACT_TIME,0) AS TACT_TIME */
             , CASE SUBSTR(B.YYYYMMDD, 1, 6) WHEN V_BUCKET_YYYYMM0  /* SUBSTRING(CONVERT(VARCHAR,DATEADD(MM,0,GETDATE()),112),1,6) */
                                                  THEN NVL(A.TACT_TIME0, 0)
                                             WHEN V_BUCKET_YYYYMM1  /* SUBSTRING(CONVERT(VARCHAR,DATEADD(MM,1,GETDATE()),112),1,6) */
                                                  THEN NVL(A.TACT_TIME1, NVL(A.TACT_TIME0, 0))
                                          /* ELSE ISNULL(TACT_TIME2,ISNULL(TACT_TIME1,ISNULL(TACT_TIME0,0))) */
               END                                AS TACT_TIME
             , 'SCP_BATCH'                        AS CREATED_BY
             , SYSDATE                            AS CREATION_DATE
             , 'SCP_BATCH'                        AS LAST_UPDATED_BY
             , SYSDATE                            AS LAST_UPDATE_DATE
             , A.ITEM_UOM
          FROM ( /* Table A */
                SELECT X.DIVISION_ID
                     , X.PLANT_SITE_ID
                     , X.ITEM_ID
                     , X.OPERATION_ID
                     , X.LINE_ID
                     , X.TACT_TIME2
                     , X.TACT_TIME1
                     , X.TACT_TIME0
                     , X.VALID_YN
                     , X.CREATED_BY
                     , X.CREATION_DATE
                     , X.LAST_UPDATED_BY
                     , X.LAST_UPDATE_DATE
                     , (SELECT U.ITEM_UOM
                          FROM SCM_MST_ITEM_SN U
                         WHERE U.DIVISION_ID = X.DIVISION_ID
                           AND U.ITEM_ID     = X.ITEM_ID
                           AND ROWNUM        = 1) AS ITEM_UOM  /* TOP 1 */
                  FROM ( /* Table X */
                        SELECT SUB.DIVISION_ID
                             , SUB.PLANT_SITE_ID
                             , SUB.ITEM_ID
                             , SUB.OPERATION_ID
                             , SUB.LINE_ID

                             , MAX(CASE WHEN SUB.MONTH = V_BUCKET_YYYYMM2 THEN SUB.TACT_TIME ELSE NULL END) AS TACT_TIME2
                             , MAX(CASE WHEN SUB.MONTH = V_BUCKET_YYYYMM1 THEN SUB.TACT_TIME ELSE NULL END) AS TACT_TIME1
                             , MAX(CASE WHEN SUB.MONTH = V_BUCKET_YYYYMM0 THEN SUB.TACT_TIME ELSE NULL END) AS TACT_TIME0

                             , 'Y'                AS VALID_YN
                             , 'COPY'             AS CREATED_BY
                             , SYSDATE            AS CREATION_DATE
                             , 'COPY'             AS LAST_UPDATED_BY
                             , SYSDATE            AS LAST_UPDATE_DATE

                          FROM ( /* Table SUB */
                                SELECT T.DIVISION_ID
                                       /* AS-IS T.PLANT_ID+'-'+(SELECT TOP 1 ISNULL(I.SCP_OPERATION_GROUP,'') ...) */
                                       /* : 품목 행이 없으면 NULL(이후 PLANT_SITE_ID IS NOT NULL 로 제외), 있으면 PLANT_ID-그룹 → 그대로 재현 */
                                     , (SELECT T.PLANT_ID || '-' || I.SCP_OPERATION_GROUP
                                          FROM SCM_MST_ITEM_SN I
                                         WHERE 1 = 1
                                           AND I.DIVISION_ID = T.DIVISION_ID
                                           AND I.ITEM_ID     = T.ITEM_ID
                                           AND ROWNUM        = 1
                                       )                  AS PLANT_SITE_ID
                                     , T.ITEM_ID
                                     , T.OPERATION_ID
                                     , T.LINE_ID
                                     , T.MONTH
                                     , MAX(NVL(T.TACT_TIME, 0)) AS TACT_TIME
                                  /* -- PJ20209642
                                     , (CASE WHEN (SELECT TOP 1 ISNULL(I.SCP_OPERATION_GROUP,'')
                                                    FROM DBO.SCM_MST_ITEM_SN I WITH(NOLOCK)
                                                   WHERE 1=1
                                                     AND I.DIVISION_ID          = T.DIVISION_ID
                                                     AND I.ITEM_ID              = T.ITEM_ID
                                                   ) <> 'E'
                                               THEN IIF( SUM(ISNULL(t.daily_capa,0)) = 0 , 0, ROUND((60 * 60 * 24)/MAX(ISNULL(t.daily_capa,0)),3) ) -- 셀, 팩일때
                                             --전극일때
                                             WHEN MAX(ISNULL(l.lane_qty, 0)) = 0
                                               THEN MAX(ISNULL(t.tact_time, 0))
                                             ELSE MAX(ISNULL(t.tact_time, 0)) / MAX(ISNULL(l.lane_qty, 0))
                                        END )   AS TACT_TIME
                                  */

                                  FROM SCM_MST_TACT_TIME_VER_H_V T  /* PJ20209642 */
                                  /* --FROM SCM_MST_TACT_TIME_SN T WITH(NOLOCK) */
                                     , SCM_MST_ITEM_LANE_M_SN    L  /* LEFT OUTER JOIN */
                                  /* -- PJ20209642
                                       INNER JOIN SCM_MST_ITEM_LINE_ASSIGN_SN  A WITH(NOLOCK)
                                                             ON  T.DIVISION_ID    = A.DIVISION_ID
                                                             AND T.OPERATION_ID   = A.OPERATION_ID
                                                             AND T.ITEM_ID        = A.ITEM_ID
                                                             AND T.LINE_ID        = A.LINE_ID
                                                             AND T.MONTH          = A.MONTH
                                  */
                                 WHERE T.DIVISION_ID = L.DIVISION_ID(+)
                                   AND T.COMPANY_ID  = L.COMPANY_ID(+)
                                   AND T.SITE_ID     = L.SITE_ID(+)
                                   AND T.PLANT_ID    = L.PLANT_ID(+)
                                   AND T.FACTORY_ID  = L.FACTORY_ID(+)
                                   AND T.ITEM_ID     = L.ITEM_ID(+)
                                   AND 1 = 1
                                  /*
                                   AND T.OPERATION_ID   IN (
                                                             SELECT DISTINCT b.segment4
                                                               FROM scm_adm_lookup_master_detail b WITH(NOLOCK)
                                                              WHERE b.lookup_type = 'LOCATION_GROUP_ROUTE'
                                                                AND b.valid_yn    = 'Y'
                                                                AND b.segment3    = 'Y' -- Capa 세부 공정 여부
                                                            )
                                  */
                                   /* -- PJ20216891 */
                                   /* -- ISUZU item */
                                   AND (   T.OPERATION_ID IN (SELECT B.SEGMENT4
                                                                FROM SCM_ADM_LOOKUP_MASTER_DETAIL B
                                                               WHERE B.LOOKUP_TYPE = 'LOCATION_GROUP_ROUTE'
                                                                 AND B.VALID_YN    = 'Y'
                                                                 AND B.SEGMENT3    = 'Y'  /* Capa 세부 공정 여부 */
                                                             )
                                        OR (    T.OPERATION_ID = 'P5000'
                                            AND EXISTS (SELECT 1
                                                          FROM SCM_MST_FINAL_ITEM_V A
                                                             , SCP_MST_FINAL_ITEM_V B
                                                         WHERE A.ITEM_ID = B.ITEM_ID
                                                           AND A.ITEM_ID = T.ITEM_ID
                                                           AND A.IS_YN   = 'Y'
                                                       )
                                           )
                                       )
                                   AND T.MONTH IN ( V_BUCKET_YYYYMM1, V_BUCKET_YYYYMM0
                                                  /* --  select SUBSTRING(CONVERT(VARCHAR,DATEADD(MM,2,GETDATE()),112),1,6)  --1순위:차차월 */
                                                  /* --  union all */
                                                  /* --select SUBSTRING(CONVERT(VARCHAR,DATEADD(MM,1,GETDATE()),112),1,6)  --2순위:차월 */
                                                  /* --union all */
                                                  /* --select SUBSTRING(CONVERT(VARCHAR,DATEADD(MM,0,GETDATE()),112),1,6)  --3순위:당월 */
                                                  )
                                  /* -- PJ20209642
                                   AND A.ACTIVE_FLAG    ='Y'
                                   AND A.PRIORITY       NOT IN ( 0, 9 )
                                  */
                                   AND T.DIVISION_ID = V_DIVISION_ID
                                 GROUP BY T.DIVISION_ID
                                        , T.PLANT_ID
                                        , T.ITEM_ID
                                        , T.OPERATION_ID
                                        , T.LINE_ID
                                        , T.MONTH
                                HAVING MAX(NVL(T.TACT_TIME, 0)) > 0
                                  /* -- PJ20209642
                                HAVING (CASE WHEN (SELECT TOP 1 ISNULL(I.SCP_OPERATION_GROUP,'')
                                                     FROM DBO.SCM_MST_ITEM_SN I WITH(NOLOCK)
                                                   WHERE 1=1
                                                     AND I.DIVISION_ID          = T.DIVISION_ID
                                                     AND I.ITEM_ID              = T.ITEM_ID
                                                   ) <> 'E'
                                               THEN IIF( SUM(ISNULL(t.daily_capa,0)) = 0 , 0, ROUND((60 * 60 * 24)/MAX(ISNULL(t.daily_capa,0)),3) ) -- 셀, 팩일때
                                            --전극일때
                                             WHEN MAX(ISNULL(l.lane_qty, 0)) = 0
                                               THEN MAX(ISNULL(t.tact_time, 0))
                                             ELSE MAX(ISNULL(t.tact_time, 0)) / MAX(ISNULL(l.lane_qty, 0))
                                        END )   > 0
                                  */
                               ) SUB
                         WHERE 1 = 1
                         GROUP BY SUB.DIVISION_ID
                                , SUB.PLANT_SITE_ID
                                , SUB.ITEM_ID
                                , SUB.OPERATION_ID
                                , SUB.LINE_ID
                       ) X
               ) A
             , (  /* M0, M+1 DAYS */
                SELECT C.BASIS_YYYYMMDD AS YYYYMMDD
                  FROM SCM_SYS_CALENDAR_M C
                 WHERE 1 = 1
                   AND C.BASIS_YYYYMMDD >= V_BUCKET_YYYYMM0 || '01'  /* --LEFT(CONVERT(VARCHAR,DATEADD(M,0,@v_bucket_yyyymmdd),112),6)+'01' */
                   AND C.BASIS_YYYYMMDD <  V_BUCKET_YYYYMM2 || '01'  /* --LEFT(CONVERT(VARCHAR,DATEADD(M,2,@v_bucket_yyyymmdd),112),6)+'01' */
               ) B  /* CROSS JOIN */
         WHERE A.PLANT_SITE_ID IS NOT NULL  /* 개발서버 실행시 주석해제 KSW */
               ) IA
             , (SELECT DIVISION_ID
                     , PLANT_SITE_ID AS SCM_SITE_ID
                     , OPERATION_ID
                     , LINE_ID
                     , ITEM_ID
                     , TACT_TIME_START_DATE
                     , TACT_TIME_END_DATE
                     , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                  FROM SCP_MST_TACT_TIME_EXCEPT
                 WHERE DIVISION_ID         = V_DIVISION_ID
                   AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
                 UNION
                SELECT DIVISION_ID
                     , PLANT_SITE_ID AS SCM_SITE_ID
                     , OPERATION_ID
                     , LINE_ID
                     , ITEM_ID
                     , TACT_TIME_START_DATE
                     , TACT_TIME_END_DATE
                     , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                  FROM SCP_MST_TACT_TIME_EXCEPT_OSP
                 WHERE DIVISION_ID         = V_DIVISION_ID
                   AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
               ) XA
         WHERE IA.DIVISION_ID             = XA.DIVISION_ID(+)
           AND IA.SCM_SITE_ID             = XA.SCM_SITE_ID(+)
           AND IA.OPERATION_ID            = XA.OPERATION_ID(+)
           AND IA.LINE_ID                 = XA.LINE_ID(+)
           AND IA.ITEM_ID                 = XA.ITEM_ID(+)
           AND IA.YYYYMMDD               >= XA.TACT_TIME_START_DATE(+)
           AND IA.YYYYMMDD               <= XA.TACT_TIME_END_DATE(+)
         GROUP BY IA.DIVISION_ID
                , IA.SCM_SITE_ID
                , IA.OPERATION_ID
                , IA.LINE_ID
                , IA.ITEM_ID
                , IA.YYYYMMDD
                , IA.TACT_TIME
                , IA.CREATED_BY
                , IA.LAST_UPDATED_BY
                , IA.ITEM_UOM
         ORDER BY IA.DIVISION_ID
                , IA.YYYYMMDD
                , IA.SCM_SITE_ID
                , IA.OPERATION_ID
                , IA.LINE_ID
                , IA.ITEM_ID;

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00300 ';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => 'TXN'
                            , P_LOG_COUNT    => 0
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );

        /* 2.4 차차월이후  사내 TACT TIME = SCP TACT TIME */
        INSERT
          INTO GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMMDD
             , TACT_TIME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1  /* ITEM_UOM */
             )
        SELECT /*+ OPT_PARAM('_optimizer_use_feedback' 'false') LEADING(IA XA) USE_HASH(XA) */
               IA.DIVISION_ID
             , IA.SCM_SITE_ID
             , IA.OPERATION_ID
             , IA.LINE_ID
             , IA.ITEM_ID
             , IA.YYYYMMDD
             , CASE WHEN COUNT(XA.DIVISION_ID) > 0 THEN MAX(XA.TACT_TIME)
                    ELSE IA.TACT_TIME
               END                                AS TACT_TIME
             , IA.CREATED_BY
             , SYSDATE                            AS CREATION_DATE
             , CASE WHEN COUNT(XA.DIVISION_ID) > 0 THEN 'EXCEPT'
                    ELSE IA.LAST_UPDATED_BY
               END                                AS LAST_UPDATED_BY
             , SYSDATE                            AS LAST_UPDATE_DATE
             , IA.ITEM_UOM
          FROM (
        SELECT A.DIVISION_ID
             , A.PLANT_SITE_ID                    AS SCM_SITE_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.ITEM_ID
             , B.YYYYMMDD
             , NVL(A.TACT_TIME, 0)                AS TACT_TIME
             , 'SCP_BATCH'                        AS CREATED_BY
             , SYSDATE                            AS CREATION_DATE
             , 'SCP_BATCH'                        AS LAST_UPDATED_BY
             , SYSDATE                            AS LAST_UPDATE_DATE
             , A.ITEM_UOM
          FROM (SELECT T.DIVISION_ID
                     , T.PLANT_SITE_ID
                     , T.OPERATION_ID
                     , T.LINE_ID
                     , T.ITEM_ID
                     , T.ITEM_UOM
                     , T.TACT_TIME
                     /* -- T TABLE에는 ITEM_UOM이 있음. */
                  FROM SCP_MST_TACT_TIME T
                     , SCM_MST_SITE      S
                 WHERE T.DIVISION_ID   = S.DIVISION_ID
                   AND T.PLANT_SITE_ID = S.SCM_SITE_ID
                   AND 1 = 1
                   AND T.VALID_YN      = 'Y'
                   AND S.OSP_YN       <> 'Y'
                   AND T.DIVISION_ID   = V_DIVISION_ID
               ) A
             , (  /* M+2 ~400 DAYS */
                SELECT C.BASIS_YYYYMMDD AS YYYYMMDD
                  FROM SCM_SYS_CALENDAR_M C
                 WHERE 1 = 1
                   AND C.BASIS_YYYYMMDD >= V_BUCKET_YYYYMM2 || '01'  /* --LEFT(CONVERT(VARCHAR,DATEADD(M,2,@v_bucket_yyyymmdd),112),6)+'01' */

                   /* * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - start */
                   /* --AND C.BASIS_YYYYMMDD <  CONVERT(VARCHAR,DATEADD(D,400,CONVERT(DATETIME,@v_bucket_yyyymmdd,112)),112) */
                   /* -- */
                   AND C.BASIS_YYYYMMDD <  V_PET_DATE
                   /* * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - end */
               ) B  /* CROSS JOIN */
               ) IA
             , (SELECT DIVISION_ID
                     , PLANT_SITE_ID AS SCM_SITE_ID
                     , OPERATION_ID
                     , LINE_ID
                     , ITEM_ID
                     , TACT_TIME_START_DATE
                     , TACT_TIME_END_DATE
                     , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                  FROM SCP_MST_TACT_TIME_EXCEPT
                 WHERE DIVISION_ID         = V_DIVISION_ID
                   AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
                 UNION
                SELECT DIVISION_ID
                     , PLANT_SITE_ID AS SCM_SITE_ID
                     , OPERATION_ID
                     , LINE_ID
                     , ITEM_ID
                     , TACT_TIME_START_DATE
                     , TACT_TIME_END_DATE
                     , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                  FROM SCP_MST_TACT_TIME_EXCEPT_OSP
                 WHERE DIVISION_ID         = V_DIVISION_ID
                   AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
               ) XA
         WHERE IA.DIVISION_ID             = XA.DIVISION_ID(+)
           AND IA.SCM_SITE_ID             = XA.SCM_SITE_ID(+)
           AND IA.OPERATION_ID            = XA.OPERATION_ID(+)
           AND IA.LINE_ID                 = XA.LINE_ID(+)
           AND IA.ITEM_ID                 = XA.ITEM_ID(+)
           AND IA.YYYYMMDD               >= XA.TACT_TIME_START_DATE(+)
           AND IA.YYYYMMDD               <= XA.TACT_TIME_END_DATE(+)
         GROUP BY IA.DIVISION_ID
                , IA.SCM_SITE_ID
                , IA.OPERATION_ID
                , IA.LINE_ID
                , IA.ITEM_ID
                , IA.YYYYMMDD
                , IA.TACT_TIME
                , IA.CREATED_BY
                , IA.LAST_UPDATED_BY
                , IA.ITEM_UOM
         ORDER BY IA.DIVISION_ID
                , IA.YYYYMMDD
                , IA.SCM_SITE_ID
                , IA.OPERATION_ID
                , IA.LINE_ID
                , IA.ITEM_ID;

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00400 ';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => 'TXN'
                            , P_LOG_COUNT    => 0
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );

        /*---------------------------------------------------------*/
        /* 3. SCP_MST_TACT_TIME_EXCEPT 예외구간 반영 */
        /*---------------------------------------------------------*/
        /* AS-IS UPDATE X ... FROM ... INNER JOIN → MERGE(ROWID). 한 행에 예외 행이 여럿 걸리면 AS-IS 는 임의 1건, 여기서는 MAX */
        /* [E20261217-TACTDIF] 3-1. 이번 계산 행(당월 이후) : 원문과 같은 조건으로 임시 표에 반영 */
        MERGE INTO GT_ANL_TACT_TIME_NEW X
        USING (SELECT /*+ LEADING(Y A) USE_HASH(A) */
                      A.ROWID          AS RID
                    , MAX(Y.TACT_TIME) AS TACT_TIME
                 FROM GT_ANL_TACT_TIME_NEW A
                    , (SELECT DIVISION_ID
                            , PLANT_SITE_ID AS SCM_SITE_ID
                            , OPERATION_ID
                            , LINE_ID
                            , ITEM_ID
                            , TACT_TIME_START_DATE
                            , TACT_TIME_END_DATE
                            , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                         FROM SCP_MST_TACT_TIME_EXCEPT
                        WHERE DIVISION_ID         = V_DIVISION_ID
                          AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
                        UNION
                       /* -- ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */
                       SELECT DIVISION_ID
                            , PLANT_SITE_ID AS SCM_SITE_ID
                            , OPERATION_ID
                            , LINE_ID
                            , ITEM_ID
                            , TACT_TIME_START_DATE
                            , TACT_TIME_END_DATE
                            , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                         FROM SCP_MST_TACT_TIME_EXCEPT_OSP
                        WHERE DIVISION_ID         = V_DIVISION_ID
                          AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
                      ) Y
                WHERE 0 = 0
                  AND A.DIVISION_ID   = Y.DIVISION_ID
                  AND A.SCM_SITE_ID   = Y.SCM_SITE_ID
                  AND A.OPERATION_ID  = Y.OPERATION_ID
                  AND A.LINE_ID       = Y.LINE_ID
                  AND A.ITEM_ID       = Y.ITEM_ID
                  AND A.YYYYMMDD     >= Y.TACT_TIME_START_DATE
                  AND A.YYYYMMDD     <= Y.TACT_TIME_END_DATE
                  AND A.DIVISION_ID   = V_DIVISION_ID
                  AND (   A.YYYYMMDD        < V_BUCKET_YYYYMM0 || '01'
                       OR A.LAST_UPDATED_BY <> 'EXCEPT')
                GROUP BY A.ROWID
              ) S
           ON (X.ROWID = S.RID)
         WHEN MATCHED THEN
              UPDATE
                 SET X.TACT_TIME        = S.TACT_TIME
                   , X.LAST_UPDATED_BY  = 'EXCEPT'
                   , X.LAST_UPDATE_DATE = SYSDATE;

        /* [E20261217-TACTDIF] 3-2. 당월 이전 행 : SCP_ANL_TACT_TIME 에 반영 */
        MERGE INTO SCP_ANL_TACT_TIME X
        USING (SELECT /*+ LEADING(Y A) USE_HASH(A) */
                      A.ROWID          AS RID
                    , MAX(Y.TACT_TIME) AS TACT_TIME
                 FROM SCP_ANL_TACT_TIME A
                    , (SELECT DIVISION_ID
                            , PLANT_SITE_ID AS SCM_SITE_ID
                            , OPERATION_ID
                            , LINE_ID
                            , ITEM_ID
                            , TACT_TIME_START_DATE
                            , TACT_TIME_END_DATE
                            , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                         FROM SCP_MST_TACT_TIME_EXCEPT
                        WHERE DIVISION_ID         = V_DIVISION_ID
                          AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
                        UNION
                       /* -- ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */
                       SELECT DIVISION_ID
                            , PLANT_SITE_ID AS SCM_SITE_ID
                            , OPERATION_ID
                            , LINE_ID
                            , ITEM_ID
                            , TACT_TIME_START_DATE
                            , TACT_TIME_END_DATE
                            , (CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
                         FROM SCP_MST_TACT_TIME_EXCEPT_OSP
                        WHERE DIVISION_ID         = V_DIVISION_ID
                          AND TACT_TIME_END_DATE >= V_BUCKET_YYYYMMDD
                      ) Y
                WHERE 0 = 0
                  AND A.DIVISION_ID   = Y.DIVISION_ID
                  AND A.SCM_SITE_ID   = Y.SCM_SITE_ID
                  AND A.OPERATION_ID  = Y.OPERATION_ID
                  AND A.LINE_ID       = Y.LINE_ID
                  AND A.ITEM_ID       = Y.ITEM_ID
                  AND A.YYYYMMDD     >= Y.TACT_TIME_START_DATE
                  AND A.YYYYMMDD     <= Y.TACT_TIME_END_DATE
                  AND A.DIVISION_ID   = V_DIVISION_ID
                  AND A.YYYYMMDD      < V_BUCKET_YYYYMM0 || '01'  /* 당월 이후 행은 위 임시 표에서 반영함 */
                GROUP BY A.ROWID
              ) S
           ON (X.ROWID = S.RID)
         WHEN MATCHED THEN
              UPDATE
                 SET X.TACT_TIME        = S.TACT_TIME
                   , X.LAST_UPDATED_BY  = 'EXCEPT'
                   , X.LAST_UPDATE_DATE = SYSDATE
               WHERE DECODE(X.TACT_TIME, S.TACT_TIME, 0, 1) = 1  /* 값이 같은 행은 갱신하지 않음 */
                  OR X.LAST_UPDATED_BY <> 'EXCEPT';

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00500 ';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => 'TXN'
                            , P_LOG_COUNT    => 0
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );

        /*---------------------------------------------------------*/
        /* 4. 소형전지, 전극 UOM='EA'인 경우는 */
        /*    원각형 전극이며, TACT TIME은 UOM CONVERSION VALUE로 나눈다. */
        /*---------------------------------------------------------*/
        IF V_DIVISION_ID = '40' THEN

            /* AS-IS 숫자 → NVARCHAR 변환 재현 : 나눗셈 결과 NUMERIC(38,15) 소수 15자리 절사, 문자는 소수 15자리 고정 */
            /* AS-IS 인라인 뷰 안의 상관 조건(C.DIVISION_ID·C.ITEM_ID = 대상 행)은 Oracle 에서 인라인 뷰 안에 둘 수 없어 뷰 밖으로 옮김(C.ITEM_ID = I.ITEM_ID 이므로 같은 결과) */
            UPDATE GT_ANL_TACT_TIME_NEW T  /* [E20261217-TACTDIF] */
               SET T.ATTRIBUTE2 = (SELECT TO_CHAR(CASE SUB.UOM_CONVERT_VALUE WHEN 0.0 THEN 1.0
                                                                             ELSE SUB.UOM_CONVERT_VALUE
                                                  END, 'FM99999999999999999999990.000000000000000')
                                     FROM (SELECT I.ITEM_ID
                                                , I.ITEM_UOM
                                                , TRUNC(CASE WHEN NVL(MAX(L.LANE_QTY), 1) = 0 THEN NVL(MAX(C.VALUE), 1)
                                                             ELSE NVL(MAX(C.VALUE), 1) / NVL(MAX(L.LANE_QTY), 1)
                                                        END, 15) AS UOM_CONVERT_VALUE
                                             FROM SCM_MST_ITEM_CONV_CALC_SN C
                                                , SCM_MST_ITEM_LANE_M_SN    L  /* LEFT OUTER JOIN */
                                                , SCM_MST_ITEM_SN           I
                                            WHERE C.DIVISION_ID  = L.DIVISION_ID(+)
                                              AND C.COMPANY_ID   = L.COMPANY_ID(+)
                                              AND C.SITE_ID      = L.SITE_ID(+)
                                              AND C.PLANT_ID     = L.PLANT_ID(+)
                                              AND C.FACTORY_ID   = L.FACTORY_ID(+)
                                              AND C.ITEM_ID      = L.ITEM_ID(+)
                                              AND C.DIVISION_ID  = I.DIVISION_ID
                                              AND C.COMPANY_ID   = I.COMPANY_ID
                                              AND C.SITE_ID      = I.SITE_ID
                                              AND C.ITEM_ID      = I.ITEM_ID
                                              AND C.MAX_VER_FLAG = 'Y'
                                              AND C.CATEGORY     = 'Jumbo Roll (cell/m)'
                                              AND C.DIVISION_ID  = '40'
                                              AND I.ITEM_UOM     = 'EA'
                                            GROUP BY I.ITEM_ID
                                                   , I.ITEM_UOM
                                          ) SUB
                                    WHERE SUB.ITEM_ID = T.ITEM_ID   /* AS-IS C.ITEM_ID = SCP_ANL_TACT_TIME.ITEM_ID */
                                      AND '40'        = T.DIVISION_ID  /* AS-IS C.DIVISION_ID = SCP_ANL_TACT_TIME.DIVISION_ID */
                                      AND ROWNUM      = 1  /* TOP 1 */
                                  )
                 , T.ATTRIBUTE3 = TO_CHAR(T.TACT_TIME, 'FM9999999999990.0000000000')  /* AS-IS NUMERIC(20,10) → NVARCHAR */
             WHERE T.SCM_SITE_ID IN (SELECT SEGMENT2
                                       FROM SCM_CODE_LOOKUP_VALUE
                                      WHERE LOOKUP_TYPE_CODE = 'PR_SCP_ANL_TACT_TIME'
                                        AND SEGMENT1         = 'SCM_SITE_ID_IN'
                                    )  /* A011-E, G183-E */
               AND T.DIVISION_ID  = '40'
               AND T.OPERATION_ID = 'E2000'
               AND T.ATTRIBUTE1   = 'EA'
               AND T.YYYYMMDD    >= TO_CHAR(ADD_MONTHS(TO_DATE(V_BUCKET_YYYYMMDD, 'YYYYMMDD'), 0), 'YYYYMM') || '01';

            /* AS-IS CONVERT(NUMERIC(20,10), 문자) 반올림 · NUMERIC(20,10) 나눗셈 결과 NUMERIC(38,18) 절사 재현 */
            UPDATE GT_ANL_TACT_TIME_NEW  /* [E20261217-TACTDIF] */
               SET TACT_TIME = CASE WHEN ROUND(TO_NUMBER(ATTRIBUTE2), 10) = 0 THEN ROUND(TO_NUMBER(ATTRIBUTE3), 10)
                                    ELSE TRUNC(ROUND(TO_NUMBER(ATTRIBUTE3), 10) / ROUND(TO_NUMBER(ATTRIBUTE2), 10), 18)
                               END
             WHERE SCM_SITE_ID IN (SELECT SEGMENT2
                                     FROM SCM_CODE_LOOKUP_VALUE
                                    WHERE LOOKUP_TYPE_CODE = 'PR_SCP_ANL_TACT_TIME'
                                      AND SEGMENT1         = 'SCM_SITE_ID_IN'
                                  )  /* A011-E, G183-E */
               AND DIVISION_ID  = '40'
               AND OPERATION_ID = 'E2000'
               AND ATTRIBUTE1   = 'EA'
               AND ATTRIBUTE2  IS NOT NULL
               AND ATTRIBUTE3  IS NOT NULL
               AND YYYYMMDD    >= TO_CHAR(ADD_MONTHS(TO_DATE(V_BUCKET_YYYYMMDD, 'YYYYMMDD'), 0), 'YYYYMM') || '01';

        END IF;

        /* [E20261217-TACTDIF] 이번 계산 결과(GT_ANL_TACT_TIME_NEW)를 SCP_ANL_TACT_TIME 에 반영. 없어진 행 삭제, 값이 바뀐 행 갱신, 새 행 입력. 값이 같은 행은 손대지 않음 */
        DELETE
          FROM SCP_ANL_TACT_TIME A
         WHERE A.DIVISION_ID  = V_DIVISION_ID
           AND A.YYYYMMDD    >= V_BUCKET_YYYYMM0 || '01'
           AND NOT EXISTS (SELECT 1
                             FROM GT_ANL_TACT_TIME_NEW G
                            WHERE G.DIVISION_ID  = A.DIVISION_ID
                              AND G.SCM_SITE_ID  = A.SCM_SITE_ID
                              AND G.OPERATION_ID = A.OPERATION_ID
                              AND G.LINE_ID      = A.LINE_ID
                              AND G.ITEM_ID      = A.ITEM_ID
                              AND G.YYYYMMDD     = A.YYYYMMDD);

        MERGE INTO SCP_ANL_TACT_TIME X
        USING GT_ANL_TACT_TIME_NEW G
           ON (    X.DIVISION_ID = G.DIVISION_ID
               AND X.SCM_SITE_ID = G.SCM_SITE_ID
               AND X.OPERATION_ID = G.OPERATION_ID
               AND X.LINE_ID = G.LINE_ID
               AND X.ITEM_ID = G.ITEM_ID
               AND X.YYYYMMDD = G.YYYYMMDD)
         WHEN MATCHED THEN
              UPDATE
                 SET X.TACT_TIME = G.TACT_TIME
                   , X.CREATED_BY = G.CREATED_BY
                   , X.CREATION_DATE = G.CREATION_DATE
                   , X.LAST_UPDATED_BY = G.LAST_UPDATED_BY
                   , X.LAST_UPDATE_DATE = G.LAST_UPDATE_DATE
                   , X.ATTRIBUTE1 = G.ATTRIBUTE1
                   , X.ATTRIBUTE2 = G.ATTRIBUTE2
                   , X.ATTRIBUTE3 = G.ATTRIBUTE3
                   , X.ATTRIBUTE4 = G.ATTRIBUTE4
                   , X.ATTRIBUTE5 = G.ATTRIBUTE5
                   , X.ATTRIBUTE6 = G.ATTRIBUTE6
                   , X.ATTRIBUTE7 = G.ATTRIBUTE7
                   , X.ATTRIBUTE8 = G.ATTRIBUTE8
                   , X.ATTRIBUTE9 = G.ATTRIBUTE9
                   , X.ATTRIBUTE10 = G.ATTRIBUTE10
               WHERE DECODE(X.TACT_TIME, G.TACT_TIME, 0, 1)
                     + DECODE(X.CREATED_BY, G.CREATED_BY, 0, 1)
                     + DECODE(X.LAST_UPDATED_BY, G.LAST_UPDATED_BY, 0, 1)
                     + DECODE(X.ATTRIBUTE1, G.ATTRIBUTE1, 0, 1)
                     + DECODE(X.ATTRIBUTE2, G.ATTRIBUTE2, 0, 1)
                     + DECODE(X.ATTRIBUTE3, G.ATTRIBUTE3, 0, 1)
                     + DECODE(X.ATTRIBUTE4, G.ATTRIBUTE4, 0, 1)
                     + DECODE(X.ATTRIBUTE5, G.ATTRIBUTE5, 0, 1)
                     + DECODE(X.ATTRIBUTE6, G.ATTRIBUTE6, 0, 1)
                     + DECODE(X.ATTRIBUTE7, G.ATTRIBUTE7, 0, 1)
                     + DECODE(X.ATTRIBUTE8, G.ATTRIBUTE8, 0, 1)
                     + DECODE(X.ATTRIBUTE9, G.ATTRIBUTE9, 0, 1)
                     + DECODE(X.ATTRIBUTE10, G.ATTRIBUTE10, 0, 1) > 0
         WHEN NOT MATCHED THEN
              INSERT (DIVISION_ID, SCM_SITE_ID, OPERATION_ID, LINE_ID, ITEM_ID, YYYYMMDD, TACT_TIME, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10)
              VALUES (G.DIVISION_ID, G.SCM_SITE_ID, G.OPERATION_ID, G.LINE_ID, G.ITEM_ID, G.YYYYMMDD, G.TACT_TIME, G.CREATED_BY, G.CREATION_DATE, G.LAST_UPDATED_BY, G.LAST_UPDATE_DATE, G.ATTRIBUTE1, G.ATTRIBUTE2, G.ATTRIBUTE3, G.ATTRIBUTE4, G.ATTRIBUTE5, G.ATTRIBUTE6, G.ATTRIBUTE7, G.ATTRIBUTE8, G.ATTRIBUTE9, G.ATTRIBUTE10);

        /* E20260722-000892 20260720 주차 20260721 소형 fn 속도이슈건 */
        V_LOG_MESSAGE := '########## log step ##########';
        V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' 00600 ';
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => 'TXN'
                            , P_LOG_COUNT    => 0
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );

        DBMS_OUTPUT.PUT_LINE('프로시저 종료');

        /*---------------------------------------------------------*/
        /* 9. 종료 처리 */
        /*---------------------------------------------------------*/

        /* -- IF @@TRANCOUNT > 0 */
        /* --   BEGIN */
        /* --     COMMIT WORK; */
        /* --   END; */

        /*---------------------------------------------------------*/
        /* 실행 Logic END -- */
        /*---------------------------------------------------------*/

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';
        N_LOG_COUNT   := 1;  /* AS-IS @@ROWCOUNT : 바로 앞 SET 문 기준 1 */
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
        WHEN OTHERS THEN

            /* --IF @@TRANCOUNT > 0 */
            /* --  BEGIN */
            /* --    ROLLBACK; */
            /* --  END; */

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

            O_RETURN := -1;
            RETURN;  /* return -1 */
    END;  /* END CATCH; */

    /* AS-IS @v_exec_time : 경과 분:초 2자리 */
    N_SEC       := ROUND((SYSDATE - D_START_TIME) * 86400);
    V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(N_SEC / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(N_SEC, 60)), 2, '0');

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    /* --    SET @v_description = @v_program_name + ':' + @p_division_id + N' SCP_ANL_TACT_TIME INSERT LOGIC'; */
    /* --    SET @v_description = N'[' + @p_division_id + '][' + @v_exec_time + ']'; */
    V_DESCRIPTION := '[' || P_MASTER_ID || '][' || P_ENGINE_PLAN_ID || '][' || V_EXEC_TIME || ']';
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
END;