PROCEDURE         PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82
(
      P_COMPANY_ID   IN  VARCHAR2    /* NVARCHAR(50) */
    , P_IF_ID        IN  VARCHAR2    /* NVARCHAR(50)  : 원본 파라미터이나 본문에서 즉시 덮어써짐(dead input) - 시그니처 보존 */
    , O_ERRFLAG      OUT VARCHAR2    /* NVARCHAR(50)  OUTPUT */
    , O_ERRDESC      OUT VARCHAR2
)
/***************************************************************************************************
 * Program ID   : PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82
 * Description  : Packer Pack 출하계획 전송(매일)
 * OutTable     : XIF_SCS_PACK_SHIP_PLAN_S (I/F Table)
 * Execute      : EXEC PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2020.05.20   YJJ           Initial Release [외주Packer Visibility 프로젝트]
 * 2020.06.10   SCSIF         전체 수정
 * 2020.12.07   KIMBOKKI      XIF_SCS_PACK_SHIP_PLAN_S_SN.ATTR_02 : PROJECT_CODE ADD
 * 2021.01.12   KIM BOK KI    PACKER 조회 기준 SCM_MST_SITE 의 PACKER 로 변경 (HARD CODING 제거)
 * 2023.04.11   jilee         프로젝트 Name명 추가 전송
 * 2024.11.15   jilee         NERP_SSP Pack 출하계획 신규 프로시저
 * 2026.07.06   ZIONEX        [PJ202650304] NextSCM Migration
 * 2026.07.31   강주용        [E20260731-001736] SSP -> PSCM 출하계획 I/F 시 소수점 데이터 정수화 요청
 * 2026.10.29   ZIONEX        [PJ202650304] 최신 AS-IS(2026.07.31) 재변환: 수량 정수화 ROUND(P.QTY,0) 반영, ATTR_03(Model PIC) AS-IS '+' NULL 규칙 반영
 * 2026.10.30   ZIONEX        [PJ202650304] ATTR_03 빈 이름 판정에 빈값 센티넬 '/' 추가 (NULLIF '-' → CASE IN ('-','/'), 데이터팀 H-5)
 * 2026.11.12   ZIONEX        [PJ202650304] I/F ID 변경
****************************************************************************************************/
AS
    /* LOG 용 변수 설정 */
    V_BATCH_USER          VARCHAR2(150 CHAR) := 'SCS_BATCH';
    V_PROGRAM_NAME        VARCHAR2(150 CHAR) := 'PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82';
    V_LOG_TYPE            VARCHAR2(30 CHAR);                                   /* START/END/ERROR/... */
    N_LOG_COUNT           NUMBER := 0;
    V_LOG_MESSAGE         VARCHAR2(1000 CHAR);
    V_DESCRIPTION         VARCHAR2(500 CHAR);                                  /* 상세설명 */
    V_TABLE_ID            VARCHAR2(150 CHAR) := 'XIF_SCS_PACK_SHIP_PLAN_S';    /* 테이블 필수 */
    D_EVENT_DATE          DATE;
    V_INSERT_CNT          NUMBER := 0;
    V_INSERT_SUM          NUMBER := 0;

    V_IF_TYPE             VARCHAR2(1 CHAR)   := 'I';
    V_IF_INS_DATE         DATE               := SYSDATE;
    V_IF_FLAG             VARCHAR2(100 CHAR) := 'N';
    V_IF_GROUP_NO         VARCHAR2(50 CHAR)  := TO_CHAR(SYSTIMESTAMP, 'YYYYMMDDHH24MISS');

    V_PLAN_START_YYYYMMDD VARCHAR2(8 CHAR);
    V_DIVISION_ID         VARCHAR2(50 CHAR);
    V_PLAN_TYPE           VARCHAR2(40 CHAR)  := 'SP';
    V_IFSEQNO             NUMBER := 1;
    V_IF_ID               VARCHAR2(50 CHAR);
BEGIN


    /* 현재일 기준 -1일 이 최신 */
    V_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE - 1, 'YYYYMMDD');

    /* ----------------------------------------------------------- */
    /* PREPROCESSING */
    /* ----------------------------------------------------------- */
    V_IF_ID   := 'GSCM_OSCS_SCS_PACK_SHIP_PLAN'; -- 26.11.12 MQ I/F ID 변경 OSCM_OSCS_SCS_PACK_SHIP_PLAN -> GSCM_OSCS_SCS_PACK_SHIP_PLAN
    O_ERRFLAG := '';
    O_ERRDESC := '';

    /* ----------------------------------------------------------- */
    /* START LOG */
    /* ----------------------------------------------------------- */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' XIF_SCS_PACK_SHIP_PLAN_S INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER );

    BEGIN

        /*****************************************************
         *   ESS (DIVISION 82)
         *****************************************************/
        V_DIVISION_ID := '82';

        INSERT
          INTO XIF_SCS_PACK_SHIP_PLAN_S_SN
             ( IF_SEQ
             , IF_TYPE
             , IF_ID
             , IF_INS_DATE
             , IF_FLAG
             , PACKER_CODE
             , DIVISION_ID
             , PLAN_VERSION
             , PACK_MODEL_CODE
             , NICK_NAME
             , TARGET_ORDER
             , SSP_CNFM
             , SALES_SITE
             , SHIP_TO
             , SHIP_TO_NAME
             , TRANSPORT_MODE
             , INCOTERMS
             , SHIP_PLAN_DATE
             , SHIP_PLAN_QTY
             , "COMMENT"
             , ATTR_01
             , ATTR_02
             , ATTR_03
             , ATTR_04
             , ATTR_05
             , ATTR_06
             , ATTR_07
             , ATTR_08
             , ATTR_09
             , ATTR_10
             , ORDER_TYPE_DETAIL )
        SELECT 'OSCM' || TO_CHAR(SYSDATE, 'YYMMDD') || FN_ZERO_LPAD(TO_CHAR(SEQ1_XIF_SCS.NEXTVAL), 10)   AS IF_SEQ
             , V_IF_TYPE                              AS IF_TYPE
             , V_IF_ID                                AS IF_ID
             , V_IF_INS_DATE                          AS IF_INS_DATE
             , V_IF_FLAG                              AS IF_FLAG
             , NVL(X1.NEW_VALUE1, A.PACKER_CODE)      AS PACKER_CODE
             , A.DIVISION_ID                                            /* DIVISION */
             , A.PLAN_VERSION                                           /* 원본테이블의 PLAN_START_YYYYMMDD날자를 VERSION(기준일)으로 갖고간다 */
             , A.PACK_MODEL_CODE                                        /* PACK ID */
             , A.NICK_NAME
             , 'O'                                    AS TARGET_ORDER
             , A.SSP_CNFM
             , A.SALES_SITE
             , A.SHIP_TO
             , A.SHIP_TO_NAME
             , A.TRANSPORT_MODE                                         /* 운송수단 */
             , A.INCOTERMS                                              /* 거래조건 */
             , A.SHIP_PLAN_DATE                                         /* 출하계획일 */
             , A.SHIP_PLAN_QTY                                          /* 출하계획수량 */
             , NULL                                   AS REMARKS
             , V_DIVISION_ID || '_' || V_PLAN_START_YYYYMMDD || '_' || V_IF_GROUP_NO   AS ATTR_01
             , A.ATTR_02
             , A.ATTR_03                                                /* Model PIC */
             , A.ATTR_04                                                /* MTK_OWNER */
             /* 230411 jilee 프로젝트 Name명 추가 */
             , A.ATTR05
             , NULL                                   AS ATTR06
             , NULL                                   AS ATTR07
             , NULL                                   AS ATTR08
             , NULL                                   AS ATTR09
             , NULL                                   AS ATTR10
             , A.FCST_TYPE                                              /* ORDER_TYPE_DETAIL */
          FROM (
                SELECT P.FROM_SITE                    AS PACKER_CODE
                     , P.DIVISION_ID                  AS DIVISION_ID       /* DIVISION */
                     , P.PLAN_START_YYYYMMDD          AS PLAN_VERSION      /* 원본테이블의 PLAN_START_YYYYMMDD날자를 VERSION(기준일)으로 갖고간다 */
                     , P.ITEM_ID                      AS PACK_MODEL_CODE   /* PACK ID */
                     , FN_GET_ITEM_NICKNAME(P.DIVISION_ID, P.ITEM_ID)                        AS NICK_NAME
                     , P.CONFIRM_ID                   AS SSP_CNFM
                     , P.TO_SITE                      AS SALES_SITE
                     , FN_GET_SITE_CUSTOMER_INFO(P.DIVISION_ID, P.TO_SITE, 'SHIPTO_CODE')        AS SHIP_TO
                     , FN_GET_SITE_CUSTOMER_INFO(P.DIVISION_ID, P.TO_SITE, 'SHIPTO_DESCRIPTION') AS SHIP_TO_NAME
                     , P.TRANSPORT_MODE               AS TRANSPORT_MODE    /* 운송수단 */
                     , P.INCOTERMS                    AS INCOTERMS         /* 거래조건 */
                     , P.YYYYMMDD                     AS SHIP_PLAN_DATE    /* 출하계획일 */
                     /* START [E20260731-001736] SSP -> PSCM 출하계획 I/F 시 소수점 데이터 정수화 요청 */
                     /* 원본, P.QTY                     AS SHIP_PLAN_QTY        -- 출하계획수량 */
                     , ROUND(P.QTY, 0)                AS SHIP_PLAN_QTY     /* 출하계획수량 */
                     /* END [E20260731-001736] SSP -> PSCM 출하계획 I/F 시 소수점 데이터 정수화 요청 */
                     , P.PROJECT_CODE                 AS ATTR_02
                     /* 2026.10.29 B10: AS-IS '+' 는 담당자·사용자 없으면 NULL, 이름 '' 면 '(ID)'. Oracle 의 '-' 는 AS-IS '' 의 이관 채움값(A01) */
                     , CASE WHEN U2.USER_NM IS NULL
                            THEN NULL
                            ELSE 
                                 CASE WHEN U2.USER_NM IN ('-', '/')
                                      THEN NULL
                                      ELSE U2.USER_NM
                                      END || '(' || MU.USER_ID || ')'
                             END    AS ATTR_03    /* Model PIC */
                     , FN_GET_SSP_MKT_OWNER_NAME(SI.OWNER, '', 'KO')                         AS ATTR_04    /* MTK_OWNER */
                     /* 230411 jilee 프로젝트 Name명 추가 */
                     , NVL((SELECT M.PROJECT_NAME
                              FROM SCM_MST_PROJECT M
                             WHERE M.DIVISION_ID  = P.DIVISION_ID
                               AND M.PROJECT_CODE = P.PROJECT_CODE
                               AND ROWNUM = 1), NULL)                                        AS ATTR05
                     , NVL(LK.SEGMENT2, P.FCST_TYPE)  AS FCST_TYPE         /* ORDER_TYPE_DETAIL */
                  FROM SSP_ANL_SHIP_PLAN_C P

                       INNER JOIN SCM_MST_SITE TAB
                          ON  TAB.DIVISION_ID     = P.DIVISION_ID
                          AND TAB.SCM_SITE_ID     = P.FROM_SITE
                          AND TAB.DIVISION_ID     = V_DIVISION_ID
                          AND TAB.SITE_TYPE       = 'PLANT'
                          AND TAB.VALID_YN        = 'Y'
                          AND TAB.OSP_YN          = 'Y'
                          AND TAB.OPERATION_GROUP = 'P'
                       LEFT OUTER JOIN SCM_MST_SITE_ITEM SI
                          ON  P.DIVISION_ID  = SI.DIVISION_ID
                          AND P.TO_SITE      = SI.SCM_SITE_ID
                          AND P.ITEM_ID      = SI.ITEM_ID
                          AND P.PROJECT_CODE = SI.PROJECT_CODE
                       LEFT OUTER JOIN SSP_MST_MODEL_USER MU
                          ON  P.DIVISION_ID = MU.DIVISION_ID
                          AND P.FROM_SITE   = MU.FROM_SITE
                          AND P.ITEM_ID     = MU.ITEM_ID
                          AND MU.VALID_YN   = 'Y'
                       LEFT OUTER JOIN SCM_ADM_USER_M U2
                          ON  UPPER(MU.USER_ID) = UPPER(U2.USER_ID)
                          AND U2.USE_YN   = 'Y'
                       LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL LK
                          ON  LK.LOOKUP_TYPE = 'SALES_TYPE_CODE'
                          AND LK.VALID_YN    = 'Y'
                          AND P.FCST_TYPE    = LK.SEGMENT1
                 WHERE P.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD   /* 현재일 기준 -1일 이 최신 '20200518' */
                   AND P.MEASURE             = 'SHIP_PLAN'
                   AND P.QTY                 > 0
                   AND P.COMPANY_ID          = P_COMPANY_ID
               ) A
             , NERP_CONV_MASTER X1
         WHERE X1.CODETYPE(+)   = 'SCP_SITE_ID'
           AND A.PACKER_CODE    = X1.OLD_VALUE1(+);

        V_INSERT_CNT := SQL%ROWCOUNT;
        V_INSERT_SUM := V_INSERT_SUM + V_INSERT_CNT;

        /* ----------------------------------------------------------- */
        /* 이력처리 */
        /* ----------------------------------------------------------- */
        SELECT CASE WHEN COUNT(1) = 0 THEN 1 ELSE COUNT(1) + 1 END
          INTO V_IFSEQNO
          FROM SCP_PLN_INTERFACE_SEND_H
         WHERE PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
           AND DIVISION_ID         = V_DIVISION_ID
           AND PLAN_TYPE           = V_PLAN_TYPE
           AND IF_ID               = V_IF_ID;

        INSERT
          INTO SCP_PLN_INTERFACE_SEND_H
             ( PLAN_START_YYYYMMDD
             , DIVISION_ID
             , PLAN_TYPE
             , IF_ID
             , IFSEQNO
             , CREATED_BY
             , CREATION_DATE )
        VALUES ( V_PLAN_START_YYYYMMDD
               , V_DIVISION_ID
               , V_PLAN_TYPE
               , V_IF_ID
               , V_IFSEQNO
               , V_BATCH_USER
               , SYSDATE );


        /*****************************************************
         *   소형 (DIVISION 40) : 화면 정장 시 바로 등록 처리 함
         *****************************************************/

        /* 엑셀 업로드 테이블 정의되면 여기에 추가 */

        /* ----------------------------------------------------------- */
        /* TXN LOG */
        /* ----------------------------------------------------------- */
        V_LOG_TYPE    := 'TXN';                                        /* 로그타입 */
        N_LOG_COUNT   := V_INSERT_CNT;                                 /* @@ROWCOUNT */
        V_LOG_MESSAGE := '[' || P_COMPANY_ID || '] ' || 'INSERT INTO ' || V_TABLE_ID;
        D_EVENT_DATE  := SYSDATE;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3') || ' [DIVISION]: ' || V_DIVISION_ID;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => V_LOG_TYPE
                            , P_LOG_COUNT    => N_LOG_COUNT
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER );

    EXCEPTION
        WHEN OTHERS THEN
            /* ----------------------------------------------------------- */
            /* ERROR LOG */
            /* ----------------------------------------------------------- */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                                , P_LOG_TYPE     => V_LOG_TYPE
                                , P_LOG_COUNT    => N_LOG_COUNT
                                , P_LOG_MESSAGE  => V_LOG_MESSAGE
                                , P_DESCRIPTION  => V_DESCRIPTION
                                , P_EVENT_DATE   => D_EVENT_DATE
                                , P_USER_ID      => V_BATCH_USER );
            RETURN;   /* 원본 return -1 : 이후 END LOG 스킵 */
    END;

    /* ----------------------------------------------------------- */
    /* END LOG */
    /* ----------------------------------------------------------- */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => V_INSERT_SUM
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER );

END;