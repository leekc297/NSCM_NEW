PROCEDURE PR_SSP_KPI_ASR_AUTO_SO_RATE
/*
 * Program ID   : PR_SSP_KPI_ASR_AUTO_SO_RATE
 * Description  : KPI AUTO SO 생성률 ASA (AUTO_SO_APPLY )
 *                출하 실적 중 SSP System을 통해서 SO Suggestion 된 SO를 적용 하여 출하가 발생한 비율
 *                매주 월요일 07:00 수행( BATCH JOB : JOB.PR_SSP_KPI_ASR_AUTO_SO_RATE )
 * Execute      : EXEC PR_SSP_KPI_ASA_AUTO_SO_APPLY
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.05.09   AYJ            Initial Release [CSR ID:3969613] [지표정의] GSCM Portal 관련 HI 지표 산출
 * 2019.10.07   LJH            KPI AUTO SO 생성률 집계 변경[PJ20189106] 전지.GSCM 고도화 이행
 *                             - ORDER TYPE  대상 적용(LOOKUP등록)
 *                             - FROM_SITE가 PACKER인 경우 제외
 *                             - '6000' ,'799A' 창고 제외
 *                             - ORDER_NO , ORDER_CREATION_DATE 기준
 *                             - 분모에 SSP_TYPE 대상 아닌것 제외 (LOOKUP등록)
 *                             - SCP에서 정의된 계획 대상 아닌 ITEM 제외
 * 2020.05.08   LJH            [C20200507-000095]Auto SO 적용율에 SO 기반 출하미 대상(외주 임가공출고) 모수 제외
 *                             - 81,40 사업부 : FROM_SITE, TO_SITE가 PACKER인것 제외
 *                             - 82    사업부 : TO_SITE가 PACKER인것 제외
 * 2020.05.06   KIMYONGHO      [C20200403-000062] [GSCM PI] SSP 출하 실적 집계 중 사외 창고 제외 로직 추가 건
 * 2020.09.18   kim bok ki     lookup_type = 'ERP_ORDER_TYPE' 제거
 * 2021.04.15   SSP Pjt.       lookup_type = 'ERP_ORDER_TYPE' 재적용
 * 2021.04.30   SSP Pjt.       SSP_KPI_ASR_AUTO_SO_RATE_DW.attribute1에 ISOYYYYWW 값 적용
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 */
/*--(
--  --  @p_division_id        NVARCHAR(30)
--)
*/
AS
    /* LOG 용 변수 설정 */
    V_BATCH_USER      VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME    VARCHAR2(150 CHAR) := 'PR_SSP_KPI_ASR_AUTO_SO_RATE';
    V_LOG_TYPE        VARCHAR2(30 CHAR);                             /* START/END/ERROR/... */
    N_LOG_COUNT       NUMBER := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500 CHAR);                            /* ▶ 상세설명 */
    V_TABLE_ID        VARCHAR2(150 CHAR) := 'SSP_KPI_ASR_AUTO_SO_RATE';   /* ▶ 테이블 필수 */
    D_EVENT_DATE      DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME      DATE := SYSDATE;
    V_EXEC_TIME       VARCHAR2(10 CHAR) := '';                       /* '[00:00]' */

    V_START_YYYYMMDD  VARCHAR2(8 CHAR) := '';
    V_END_YYYYMMDD    VARCHAR2(8 CHAR) := '';
BEGIN
    /* 원본 세션설정(Oracle 무대응): SET TRANSACTION ISOLATION LEVEL READ COMMITTED; SET NOCOUNT ON; SET XACT_ABORT ON; -- SET ANSI_WARNINGS OFF; */

    V_BATCH_USER := 'ssp_batch';                                     /* @p_user_id */

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_KPI_ASR_AUTO_SO_RATE INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
      , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
      , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    BEGIN


        /*-------------------------------------------------------------------------------------------------------------
         * 0. temp 테이블 생성 : 생성후 마지막에 한번에 입력하기 위해서
         *    원본 #tmp_SSP_KPI_ASR_AUTO_SO_RATE → GTT GT_SSP_KPI_ASR_AUTO_SO_RATE
         *    (DROP/CREATE → ON COMMIT PRESERVE ROWS GTT의 진입부 DELETE 초기화)
         *-----------------------------------------------------------------------------------------------------------*/
        DELETE
          FROM GT_SSP_KPI_ASR_AUTO_SO_RATE;

        /*-------------------------------------------------------------------------------------------------------------
         * 0. 전주 대상 조회 ( 월요일 ~ 일요일)
         *-----------------------------------------------------------------------------------------------------------*/

        /* CONVERT(VARCHAR(8), date, 112) = 'YYYYMMDD' → TO_CHAR(date, 'YYYYMMDD') */
        V_START_YYYYMMDD := TO_CHAR(TRUNC(SYSDATE, 'IW') - 7, 'YYYYMMDD');   /* 전주월요일(현재일기준) */
        V_END_YYYYMMDD   := TO_CHAR(TRUNC(SYSDATE, 'IW') - 1, 'YYYYMMDD');   /* 전주일요일(현재일기준) */

        /*-------------------------------------------------------------------------------------------------------------
         * 1. SSP_KPI_ASR_AUTO_SO_RATE :  GT_SSP_KPI_ASR_AUTO_SO_RATE
         *-----------------------------------------------------------------------------------------------------------*/
        INSERT
          INTO GT_SSP_KPI_ASR_AUTO_SO_RATE
             ( YYYYMMDD
             , DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , TO_SITE
             , CONFIRM_ID
             , SSP_SO_NO
             , TOT_SO_NO )
        SELECT R.ORDER_CREATE_DATE                                                                   AS YYYYMMDD
             , R.DIVISION_ID                                                                         AS DIVISION_ID
             , R.FROM_SCM_SITE_ID                                                                    AS FROM_SITE
             , R.ITEM_ID                                                                             AS ITEM_ID
               /* ERP실적에SSP 유효한 CONFIRM_ID가 있는 경우는 SSP의 TO_SITE 아니면 SOLDTO,SHIPTO,TO_SITE MAPPING LOOKUP 사용 */
             , CASE WHEN C.CONFIRM_ID <> '-' THEN C.TO_SITE ELSE NVL(L3.SEGMENT4, R.TO_SCM_SITE_ID) END AS TO_SITE
             , C.CONFIRM_ID                                                                          AS CONFIRM_ID
             , CASE WHEN C.CONFIRM_ID <> '-' THEN R.ORDER_NO ELSE NULL END                              SSP_SO_NO
             , R.ORDER_NO                                                                            AS TOT_SO_NO
          FROM SCM_DNM_EXFACTORY_RESULT R
               /* 2020.09.18 김광희 책임 요청으로 주석처리 / 2021.04.15 김광희 책임 요청으로 주석해제 */
               JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L
                 ON L.LOOKUP_TYPE = 'ERP_ORDER_TYPE'                 /* LOOKUP에 등록된 ORDER_TYPE */
                AND L.VALID_YN    = 'Y'
                AND L.SEGMENT1    = R.ORDER_TYPE_CODE
               JOIN SCM_MST_SITE FS
                 ON FS.DIVISION_ID = R.DIVISION_ID
                AND FS.SCM_SITE_ID = R.FROM_SCM_SITE_ID
                    /* AND NVL(FS.OSP_YN,'N') <> 'Y'   FROM_SITE가 Packer인 경우 대상 제외 */
               JOIN SCP_MST_FINAL_ITEM F
                 ON F.ITEM_ID     = R.ITEM_ID
                AND F.DIVISION_ID = R.DIVISION_ID
               LEFT OUTER JOIN SSP_ANL_SHIP_CONFIRM C
                 ON C.CONFIRM_ID = R.CONFIRM_ID
               LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L2
                 ON L2.LOOKUP_TYPE = 'ERP_SSP_TYPE'
                AND L2.SEGMENT1    = R.SSP_TYPE
               LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L3
                 ON L3.LOOKUP_TYPE = 'SHIP_RESULT_TO_SITE_MAPPING'   /* SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE */
                AND L3.SEGMENT1    = R.DIVISION_ID
                AND L3.SEGMENT2    = R.SOLDTO_CODE
                AND L3.SEGMENT3    = R.SHIPTO_CODE
         WHERE 1 = 1
           AND NVL(R.EXFACTORY_STATUS, 'D90') <> 'D90'               /* D90: DO삭제 */
           AND R.FROM_SCM_SITE_ID IS NOT NULL
           AND R.TO_SCM_SITE_ID IS NOT NULL
           AND R.STORAGE_ID NOT IN ('6000', '799A')                  /* 상품창고제외 */
               /* [C20200403-000062] 사외 창고 제외 LOOKUP 관리 */
           AND R.STORAGE_ID NOT IN ( SELECT SEGMENT1
                                       FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                      WHERE LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                                        AND VALID_YN = 'Y' )
           AND R.ORDER_CREATE_DATE BETWEEN V_START_YYYYMMDD AND V_END_YYYYMMDD
           AND NVL(L2.VALID_YN, 'Y') = 'Y'                           /* SSP_TYPE VALID_YN 이 Y인것만 (SSP_TYPE이 없는것은 포함) */
         GROUP BY R.ORDER_CREATE_DATE
             , R.DIVISION_ID
             , R.FROM_SCM_SITE_ID
             , CASE WHEN C.CONFIRM_ID <> '-' THEN C.TO_SITE ELSE NVL(L3.SEGMENT4, R.TO_SCM_SITE_ID) END
             , R.ITEM_ID
             , C.CONFIRM_ID
             , R.ORDER_NO;

        /* [C20200507-000095]Auto SO 적용율에 SO 기반 출하미 대상(외주 임가공출고) 모수 제외
         * 81,40 사업부 : FROM_SITE, TO_SITE가 PACKER인것 제외
         * 82    사업부 : TO_SITE가 PACKER인것 제외
         */
        /* 81,40 FROM_SITE PACKER 제외 (원본 DELETE ... FROM ... JOIN → Oracle 상관 서브쿼리 EXISTS) */
        DELETE
          FROM GT_SSP_KPI_ASR_AUTO_SO_RATE T
         WHERE EXISTS ( SELECT 1
                          FROM SCM_MST_SITE FS
                         WHERE FS.DIVISION_ID = T.DIVISION_ID
                           AND FS.SCM_SITE_ID = T.FROM_SITE
                           AND FS.OSP_YN = 'Y'
                           AND FS.DIVISION_ID <> '82' );

        /*        ---- 81,82,40  TO_SITE PACKER 제외
        --DELETE FROM #tmp_SSP_KPI_ASR_AUTO_SO_RATE
        --FROM #tmp_SSP_KPI_ASR_AUTO_SO_RATE T WITH(NOLOCK)
        --  JOIN SCM_MST_SITE TS WITH(NOLOCK)
        --    ON TS.DIVISION_ID = T.DIVISION_ID
        --   AND TS.SCM_SITE_ID = T.TO_SITE
        --   AND TS.OSP_YN = 'Y'
        --      ;
        */

        /*-------------------------------------------------------------------------------------------------------------
         * 2. SSP_KPI_ASR_AUTO_SO_RATE (GSCM_PORTAL)
         *-----------------------------------------------------------------------------------------------------------*/
        DELETE
          FROM SSP_KPI_ASR_AUTO_SO_RATE
         WHERE YYYYMMDD BETWEEN V_START_YYYYMMDD AND V_END_YYYYMMDD;

        INSERT
          INTO SSP_KPI_ASR_AUTO_SO_RATE
             ( DIVISION_ID
             , FROM_SITE
             , YYYYMMDD
             , YYYYMM
             , WEEK_NAME
             , SSP_SO
             , TOT_SO
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1
             , ATTRIBUTE2
             , ATTRIBUTE3
             , ATTRIBUTE4
             , ATTRIBUTE5
             , ATTRIBUTE6
             , ATTRIBUTE7
             , ATTRIBUTE8
             , ATTRIBUTE9
             , ATTRIBUTE10 )
        SELECT D.ATTRIBUTE3                  AS DIVISION_ID          /* 원본 --A.DIVISION_ID */
             , A.FROM_SITE
             , A.YYYYMMDD
             , C.BASIS_YYYYMM                                        /* YYYYMM */
             , C.WEEK_NAME
             , COUNT(DISTINCT A.SSP_SO_NO)
             , COUNT(DISTINCT A.TOT_SO_NO)
             , V_BATCH_USER                                          /* CREATED_BY */
             , SYSDATE                                               /* CREATION_DATE */
             , V_BATCH_USER                                          /* LAST_UPDATED_BY */
             , SYSDATE                                               /* LAST_UPDATE_DATE */
             , C.ISO_YYYYWW                                          /* ATTRIBUTE1 */
             , NULL                                                  /* ATTRIBUTE2 */
             , NULL                                                  /* ATTRIBUTE3 */
             , NULL                                                  /* ATTRIBUTE4 */
             , NULL                                                  /* ATTRIBUTE5 */
             , NULL                                                  /* ATTRIBUTE6 */
             , NULL                                                  /* ATTRIBUTE7 */
             , NULL                                                  /* ATTRIBUTE8 */
             , NULL                                                  /* ATTRIBUTE9 */
             , NULL                                                  /* ATTRIBUTE10 */
          FROM GT_SSP_KPI_ASR_AUTO_SO_RATE A
               JOIN SCM_MST_DIVISION D
                 ON A.DIVISION_ID = D.DIVISION_ID
               JOIN SCM_SYS_CALENDAR_M C
                 ON C.BASIS_YYYYMMDD = A.YYYYMMDD
               JOIN SCM_MST_SITE FS
                 ON FS.DIVISION_ID = A.DIVISION_ID
                AND FS.SCM_SITE_ID = A.FROM_SITE
         GROUP BY D.ATTRIBUTE3                                       /* 원본 --A.DIVISION_ID */
             , A.FROM_SITE
             , A.YYYYMMDD
             , C.BASIS_YYYYMM                                        /* YYYYMM */
             , C.WEEK_NAME
             , C.ISO_YYYYWW;

        /*-------------------------------------------------------------------------------------------------------------
         * 3. SSP_KPI_ASR_AUTO_SO_RATE_DW (DW)
         *-----------------------------------------------------------------------------------------------------------*/
        DELETE
          FROM SSP_KPI_ASR_AUTO_SO_RATE_DW
         WHERE YYYYMMDD BETWEEN V_START_YYYYMMDD AND V_END_YYYYMMDD;

        INSERT
          INTO SSP_KPI_ASR_AUTO_SO_RATE_DW
             ( YYYYMMDD
             , YYYYMM
             , WEEK_NAME
             , DIVISION_ID
             , PLANT_ID
             , OPERATION_GROUP
             , FROM_SITE
             , ITEM_ID
             , TO_SITE
             , CONFIRM_ID
             , SSP_SO_NO
             , TOT_SO_NO
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1
             , ATTRIBUTE2
             , ATTRIBUTE3
             , ATTRIBUTE4
             , ATTRIBUTE5
             , ATTRIBUTE6
             , ATTRIBUTE7
             , ATTRIBUTE8
             , ATTRIBUTE9
             , ATTRIBUTE10 )
        SELECT A.YYYYMMDD
             , C.BASIS_YYYYMM                                        /* YYYYMM */
             , C.WEEK_NAME
             , D.ATTRIBUTE3                  AS DIVISION_ID          /* 원본 --A.DIVISION_ID */
             , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID ELSE FS.LOGISTIC_PLANT_ID END AS PLANT_ID
             , FS.OPERATION_GROUP
             , A.FROM_SITE
             , A.ITEM_ID
             , A.TO_SITE
             , MAX(A.CONFIRM_ID)             AS CONFIRM_ID
             , MAX(A.SSP_SO_NO)              AS SSP_SO_NO
             , A.TOT_SO_NO
             , V_BATCH_USER                                          /* CREATED_BY */
             , SYSDATE                                               /* CREATION_DATE */
             , V_BATCH_USER                                          /* LAST_UPDATED_BY */
             , SYSDATE                                               /* LAST_UPDATE_DATE */
             , MAX(C.ISO_YYYYWW)             AS ISO_YYYYWW           /* ATTRIBUTE1 */
             , NULL                                                  /* ATTRIBUTE2 */
             , NULL                                                  /* ATTRIBUTE3 */
             , NULL                                                  /* ATTRIBUTE4 */
             , NULL                                                  /* ATTRIBUTE5 */
             , NULL                                                  /* ATTRIBUTE6 */
             , NULL                                                  /* ATTRIBUTE7 */
             , NULL                                                  /* ATTRIBUTE8 */
             , NULL                                                  /* ATTRIBUTE9 */
             , NULL                                                  /* ATTRIBUTE10 */
          FROM GT_SSP_KPI_ASR_AUTO_SO_RATE A
               JOIN SCM_MST_DIVISION D
                 ON A.DIVISION_ID = D.DIVISION_ID
               JOIN SCM_SYS_CALENDAR_M C
                 ON C.BASIS_YYYYMMDD = A.YYYYMMDD
               JOIN SCM_MST_SITE FS
                 ON FS.DIVISION_ID = A.DIVISION_ID
                AND FS.SCM_SITE_ID = A.FROM_SITE
         GROUP BY A.YYYYMMDD
             , C.BASIS_YYYYMM
             , C.WEEK_NAME                                           /* 원본 --A.DIVISION_ID */
             , D.ATTRIBUTE3
             , FS.PLANT_ID
             , FS.OSP_YN
             , FS.LOGISTIC_PLANT_ID
             , FS.OPERATION_GROUP
             , A.FROM_SITE
             , A.ITEM_ID
             , A.TO_SITE                                             /* 원본 --A.SSP_SO_NO */
             , A.TOT_SO_NO;                                          /* 원본 --C.ISO_YYYYWW */

        /* 전극제외 (2019.10.08) Requested by 지준혁 */
        /*                -- 전극포함 (2020.06.17) Requested by 김광희
                DELETE
                FROM SSP_KPI_ASR_AUTO_SO_RATE_DW
                WHERE YYYYMMDD BETWEEN @v_start_yyyymmdd  AND  @v_end_yyyymmdd
                AND   OPERATION_GROUP = 'E' ;
        */

        /*-----------------------------------------------------------
         * 실행 Logic END
         *-----------------------------------------------------------*/

        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';                                      /* ▶ 로그타입 */

        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
          , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
          , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN

            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG (원본 CATCH: RAISERROR/THROW 없이 흡수 후 return -1 → Oracle도 흡수·RAISE 없음) */

            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
              , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
              , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

            /* 원본 -- PRINT @@ERROR / return -1 (에러 흡수 종료). 이후 종료LOG 미실행 흐름 유지 위해 RETURN. */
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 24 * 60 * 60) / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 24 * 60 * 60) / 60)), 2, '0') || ':' ||
                             LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 24 * 60 * 60), 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';

    V_DESCRIPTION := CASE WHEN V_EXEC_TIME IS NULL THEN NULL
                          ELSE '[' || '][' || V_EXEC_TIME || ']'
                     END;
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
      , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
      , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);


    RETURN;
END PR_SSP_KPI_ASR_AUTO_SO_RATE;