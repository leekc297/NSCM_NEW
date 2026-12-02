PROCEDURE         "PR_SSP_ANL_ESS_REQ" 
(
      P_DM_REQ_NO    IN  VARCHAR2
    , P_DIVISION_ID  IN  VARCHAR2
    , R_ERROR_MSG    OUT VARCHAR2
)
/* ==================================================================================================
 * Program ID   : PR_SSP_ANL_ESS_REQ
 * Description  : PLAN ALL
 * OutTable     :
 * Execute      : EXEC PR_SSP_ANL_ESS_REQ
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 *   20210317   SSP Pjt.       Create
 *   20241001   KHJ            NERP_SSP
 *   2026.07.06 ZIONEX         [PJ202650304] NextSCM Migration
 *   2026.11.02 ZIONEX         PLANT_SITE_ID 빈 값 판정에 약속값 '/' 추가(AS-IS '' -> Oracle '/')
 * ================================================================================================== */
AS
    /*     * 원본에서 라인주석으로 비활성화돼 있던 SET XACT_ABORT ON 도 동일(비활성 구문 보존). */

    /* LOG 용 변수 설정 */
    V_BATCH_USER        VARCHAR2(150 CHAR) := 'ssp_batch';

    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_ANL_ESS_REQ';
    V_LOG_TYPE          VARCHAR2(30 CHAR);
    N_LOG_COUNT         INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);                       /* ▶ 상세설명 */
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_ANL_ESS_REQ';  /* ▶ 테이블 필수 */
    D_EVENT_DATE        DATE;

    DM_REQ_CNT          INTEGER := 0;
    V_DIVISION_ID       VARCHAR2(10 CHAR);
    V_DM_REQ_NO         VARCHAR2(60 CHAR) := '';

    V_START_TIME        DATE := SYSDATE;
    V_EXEC_TIME         VARCHAR2(10 CHAR) := '';


    V_IN_PARA_DATA      VARCHAR2(2000 CHAR);


    INX                 INTEGER;
    MAX_NUM             INTEGER;
    L_DM_REQ_NO         VARCHAR2(60 CHAR);
    L_ITEM_ID           VARCHAR2(50 CHAR);
    L_DIVISION_ID       VARCHAR2(10 CHAR);
    L_PROJECT_CODE      VARCHAR2(50 CHAR);
    L_SCM_SITE_ID       VARCHAR2(50 CHAR);
    L_PLANT_SITE_ID     VARCHAR2(50 CHAR);
    L_DOM_EXP           VARCHAR2(6 CHAR);
    L_FCST_TYPE         VARCHAR2(50 CHAR);
    L_INCOTERMS         VARCHAR2(20 CHAR);
    L_YYYYMMDD          VARCHAR2(8 CHAR);
    L_PLAN_QTY          NUMBER(20, 10);
    L_DM_REQUEST_DATE   DATE;

    L_BEFORE_DM_REQ_NO  VARCHAR2(60 CHAR);
    L_BEFORE_ITEM_ID    VARCHAR2(50 CHAR);
    L_BEFORE_PLAN_QTY   NUMBER(20, 10);


    /* NERP 매핑코드 */
    V_KR012031          VARCHAR2(20 CHAR);

BEGIN


    DELETE
      FROM GT_PRSSP_ANL_ESS_REQ;

    V_IN_PARA_DATA := JSON_OBJECT('p_dm_req_no' VALUE P_DM_REQ_NO, 'p_division_id' VALUE P_DIVISION_ID);

    V_KR012031 := FN_GET_LOOKUP_VALUE('PR_SSP_ANL_ESS_REQ', 'KR012031P');

    IF P_DIVISION_ID IS NULL THEN
        V_DIVISION_ID := '82';
    ELSE
        V_DIVISION_ID := P_DIVISION_ID;
    END IF;

    IF P_DM_REQ_NO IS NULL THEN
        RETURN;
    ELSE
        V_DM_REQ_NO := P_DM_REQ_NO;

        SELECT COUNT(*)
          INTO DM_REQ_CNT
          FROM (SELECT REQUEST_NO
                     , ITEM_ID
                  FROM DM_PLN_PR_DETAIL
                 WHERE 1 = 1
                   AND REQUEST_NO = V_DM_REQ_NO
                 GROUP BY REQUEST_NO
                        , ITEM_ID
                HAVING COUNT(*) > 1
               ) C;

        IF DM_REQ_CNT > 0 THEN
            R_ERROR_MSG := 'Duplicated ITEM. REQUEST NO : '||V_DM_REQ_NO;
            RETURN;
        END IF;

        SELECT COUNT(ITEM_ID)
          INTO DM_REQ_CNT
          FROM SSP_ANL_ESS_REQ
         WHERE DM_REQ_NO = V_DM_REQ_NO;

        IF DM_REQ_CNT > 0 THEN
            R_ERROR_MSG := 'Already requested. REQUEST NO : '||V_DM_REQ_NO;
            RETURN;
        END IF;

        /* 원본 주석: AND B.FROM_SITE = CASE WHEN A.PLANT_SITE_ID IS NULL OR A.PLANT_SITE_ID = '' THEN 'KR012031-P' ELSE  A.PLANT_SITE_ID END */
        /* 원본 A.PLANT_SITE_ID IS NULL OR A.PLANT_SITE_ID = '' 는 Oracle 에서 ''=NULL 이라 뒤 조건이 사문화된다. */
        /* MSSQL 의 빈문자/후행공백 매칭을 재현하기 위해 RTRIM(A.PLANT_SITE_ID) IS NULL 로 변환한다. */
        /* 테이블 Default 로 Oracle 빈 값 약속값 '/' 로만 존재 */  --  2026.11.02 ZIONEX
        SELECT COUNT(*)
          INTO DM_REQ_CNT
          FROM DM_PLN_PR_DETAIL A
             , SCP_MST_BOD_V    B
         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
           AND B.FROM_SITE(+) = CASE
                                     WHEN A.PLANT_SITE_ID = '/' THEN V_KR012031  --  2026.11.02 ZIONEX
                                     ELSE A.PLANT_SITE_ID
                                END
           AND B.TO_SITE(+) = A.SCM_SITE_ID
           AND B.INCOTERMS(+) = A.INCOTERMS
           AND B.BOD_VALID_YN(+) = 'Y'
           AND B.BOD_ID IS NULL
           AND A.REQUEST_NO = V_DM_REQ_NO;

        IF DM_REQ_CNT > 0 THEN
            R_ERROR_MSG := 'No BOD referenced in SSP. REQUEST NO : '||V_DM_REQ_NO;
            RETURN;
        END IF;
    END IF;

    INX := 0;
    MAX_NUM := 0;

    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME||': '||V_TABLE_ID||' INSERT LOGIC';
    D_EVENT_DATE := SYSDATE;

    PR_DM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN


        INSERT
          INTO GT_PRSSP_ANL_ESS_REQ
             ( TID
             , DM_REQ_NO
             , ITEM_SEQ
             , ITEM_ID
             , DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , PLANT_SITE_ID
             , DOM_EXP
             , FCST_TYPE
             , INCOTERMS
             , YYYYMMDD
             , PLAN_QTY
             , UOM
             , INV_ALLO_QTY
             , SLOC_ID
             , SLOC_PLANT_ID
             , PUCH_MGR
             , PUCH_GROUP
             , PR_HEADER
             , PR_ITEM_DETAIL
             , DM_REQUESTED_BY
             , DM_REQUEST_DATE
             , BOD_ID
             , HOLD_FLAG
             , CONFIRM_ID
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT ROW_NUMBER() OVER (ORDER BY A.ITEM_SEQ
                                         , A.DIVISION_ID
                                         , A.PROJECT_CODE
                                         , A.SCM_SITE_ID
                                         , A.ITEM_ID
                                         , A.DOM_EXP
                                         , A.FCST_TYPE
                                         , A.INCOTERMS
                                         , A.PLANT_SITE_ID
                                         , A.YYYYMMDD) AS TID
             , A.REQUEST_NO AS DM_REQ_NO
             , A.ITEM_SEQ
             , A.ITEM_ID
             , A.DIVISION_ID
             , A.PROJECT_CODE
             , A.SCM_SITE_ID
             /* 원본 주석: ,CASE WHEN A.PLANT_SITE_ID IS NULL OR A.PLANT_SITE_ID = '' THEN 'KR012031-P' ELSE  A.PLANT_SITE_ID END */
             , CASE
                    WHEN A.PLANT_SITE_ID = '/' THEN V_KR012031  --  2026.11.02 ZIONEX
                    ELSE A.PLANT_SITE_ID
               END
             , A.DOM_EXP
             , A.FCST_TYPE
             , A.INCOTERMS
             , A.YYYYMMDD
             , A.PLAN_QTY
             , A.UOM
             , 0 AS INV_ALLO_QTY
             , A.STORAGE_ID AS SLOC_ID
             , A.STORAGE_PLANT_ID AS SLOC_PLANT_ID
             , A.PUCH_MGR
             , A.PUCH_GROUP
             , A.PR_HEADER
             , A.PR_ITEM_DETAIL
             /* 원본 주석: ,A.LAST_UPDATED_BY   AS DM_REQUESTED_BY */
             , A.ATTRIBUTE1 AS DM_REQUESTED_BY              /* 요청자 한글 이름 */
             , A.LAST_UPDATE_DATE AS DM_REQUEST_DATE
             /* 원본 주석: AND FROM_SITE    = CASE WHEN A.PLANT_SITE_ID IS NULL OR A.PLANT_SITE_ID = '' THEN 'KR012031-P' ELSE  A.PLANT_SITE_ID END */
             , (SELECT BOD_ID
                  FROM (SELECT BOD_ID
                          FROM SCP_MST_BOD_V
                         WHERE DIVISION_ID = A.DIVISION_ID
                           AND FROM_SITE = CASE
                                                WHEN A.PLANT_SITE_ID = '/' THEN V_KR012031  --  2026.11.02 ZIONEX
                                                ELSE A.PLANT_SITE_ID
                                           END
                           AND TO_SITE = A.SCM_SITE_ID
                           AND INCOTERMS = A.INCOTERMS
                           AND BOD_VALID_YN = 'Y'
                         ORDER BY PRIORITY ASC)
                 WHERE ROWNUM = 1) AS BOD_ID
             , 'N'
             , NULL
             , V_BATCH_USER AS CREATED_BY
             , SYSDATE AS CREATION_DATE
             /* 원본 주석: ,@v_batch_user      AS LAST_UPDATED_BY */
             , A.LAST_UPDATED_BY AS LAST_UPDATED_BY         /* 요청자 GPORTAL ID */
             , SYSDATE AS LAST_UPDATE_DATE
          FROM DM_PLN_PR_DETAIL A
         WHERE 1 = 1
           AND A.REQUEST_NO = V_DM_REQ_NO;

        /* --------------------------------------------------------------- */
        /* 음수수량 요청시 이전 요청 확인하여 블로킹 */
        SELECT 1
             , COUNT(*)
          INTO INX
             , MAX_NUM
          FROM GT_PRSSP_ANL_ESS_REQ;

        WHILE INX <= MAX_NUM
        LOOP

            SELECT DM_REQ_NO
                 , ITEM_ID
                 , DIVISION_ID
                 , PROJECT_CODE
                 , SCM_SITE_ID
                 , PLANT_SITE_ID
                 , DOM_EXP
                 , FCST_TYPE
                 , INCOTERMS
                 , YYYYMMDD
                 , PLAN_QTY
                 , DM_REQUEST_DATE
              INTO L_DM_REQ_NO
                 , L_ITEM_ID
                 , L_DIVISION_ID
                 , L_PROJECT_CODE
                 , L_SCM_SITE_ID
                 , L_PLANT_SITE_ID
                 , L_DOM_EXP
                 , L_FCST_TYPE
                 , L_INCOTERMS
                 , L_YYYYMMDD
                 , L_PLAN_QTY
                 , L_DM_REQUEST_DATE
              FROM GT_PRSSP_ANL_ESS_REQ
             WHERE TID = INX;

            IF L_PLAN_QTY < 0 THEN

                L_BEFORE_DM_REQ_NO := NULL;
                L_BEFORE_ITEM_ID := NULL;
                L_BEFORE_PLAN_QTY := NULL;


                BEGIN
                    SELECT BEFORE_DM_REQ_NO
                         , BEFORE_ITEM_ID
                         , BEFORE_PLAN_QTY
                      INTO L_BEFORE_DM_REQ_NO
                         , L_BEFORE_ITEM_ID
                         , L_BEFORE_PLAN_QTY
                      FROM (SELECT R.DM_REQ_NO AS BEFORE_DM_REQ_NO
                                 , R.ITEM_ID   AS BEFORE_ITEM_ID
                                 , R.PLAN_QTY  AS BEFORE_PLAN_QTY
                              FROM SSP_ANL_ESS_REQ R
                                 , SSP_ANL_ESS_PR  P
                             WHERE P.DM_REQ_NO(+) = R.DM_REQ_NO
                               AND P.PR_ITEM_ID(+) = R.ITEM_ID
                               AND P.PR_NO IS NULL
                               AND P.ATTRIBUTE1 IS NULL
                               AND R.ITEM_ID = L_ITEM_ID
                               AND R.DIVISION_ID = L_DIVISION_ID
                               AND R.PROJECT_CODE = L_PROJECT_CODE
                               AND R.SCM_SITE_ID = L_SCM_SITE_ID
                               AND R.PLANT_SITE_ID = L_PLANT_SITE_ID
                               AND R.DOM_EXP = L_DOM_EXP
                               AND R.FCST_TYPE = L_FCST_TYPE
                               AND R.INCOTERMS = L_INCOTERMS
                               AND R.YYYYMMDD = L_YYYYMMDD
                               AND R.DM_REQUEST_DATE < L_DM_REQUEST_DATE
                             ORDER BY R.DM_REQUEST_DATE DESC
                           )
                     WHERE ROWNUM = 1;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN
                        NULL;
                END;

                IF (L_PLAN_QTY * -1) = L_BEFORE_PLAN_QTY THEN

                    UPDATE SSP_ANL_ESS_REQ
                       SET HOLD_FLAG = 'Y'
                     WHERE DM_REQ_NO = L_BEFORE_DM_REQ_NO
                       AND ITEM_ID = L_BEFORE_ITEM_ID;

                    UPDATE GT_PRSSP_ANL_ESS_REQ
                       SET HOLD_FLAG = 'Y'
                     WHERE DM_REQ_NO = L_DM_REQ_NO
                       AND ITEM_ID = L_ITEM_ID;

                END IF;

            END IF;

            INX := INX + 1;

        END LOOP;
        /* --------------------------------------------------------------- */

        /* DM 정보 기준 SSP_ANL_ESS_REQ 정보 생성 */
        INSERT
          INTO SSP_ANL_ESS_REQ
             ( DM_REQ_NO
             , ITEM_SEQ
             , ITEM_ID
             , DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , PLANT_SITE_ID
             , DOM_EXP
             , FCST_TYPE
             , INCOTERMS
             , YYYYMMDD
             , PLAN_QTY
             , UOM
             , INV_ALLO_QTY
             , SLOC_ID
             , SLOC_PLANT_ID
             , PUCH_MGR
             , PUCH_GROUP
             , PR_HEADER
             , PR_ITEM_DETAIL
             , DM_REQUESTED_BY
             , DM_REQUEST_DATE
             , BOD_ID
             , HOLD_FLAG
             , CONFIRM_ID
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1 )                                 /* 최초 DM_REQUESTOR */
        SELECT DM_REQ_NO
             , ITEM_SEQ
             , ITEM_ID
             , DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , PLANT_SITE_ID
             , DOM_EXP
             , FCST_TYPE
             , INCOTERMS
             , YYYYMMDD
             , PLAN_QTY
             , UOM
             , INV_ALLO_QTY
             , SLOC_ID
             , SLOC_PLANT_ID
             , PUCH_MGR
             , PUCH_GROUP
             , PR_HEADER
             , PR_ITEM_DETAIL
             , DM_REQUESTED_BY
             , DM_REQUEST_DATE
             , BOD_ID
             , HOLD_FLAG
             , CONFIRM_ID
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , LAST_UPDATED_BY                              /* 최초 DM_REQUESTOR */
          FROM GT_PRSSP_ANL_ESS_REQ;

        /* DM 정보 기준 SSP_ANL_ESS_REQ_H 정보 생성 */
        INSERT
          INTO SSP_ANL_ESS_REQ_H
             ( HISTORY_SEQ
             , DM_REQ_NO
             , ITEM_SEQ
             , ITEM_ID
             , DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , PLANT_SITE_ID
             , DOM_EXP
             , FCST_TYPE
             , INCOTERMS
             , YYYYMMDD
             , PLAN_QTY
             , UOM
             , INV_ALLO_QTY
             , SLOC_ID
             , SLOC_PLANT_ID
             , PUCH_MGR
             , PUCH_GROUP
             , PR_HEADER
             , PR_ITEM_DETAIL
             , DM_REQUESTED_BY
             , DM_REQUEST_DATE
             , BOD_ID
             /* ,CONFIRM_FLAG */
             /* ,CONFIRM_ID */
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT TO_CHAR(SYSDATE, 'YYYYMMDD')||FN_ZERO_LPAD(TO_CHAR(SEQ1_SSP_ANL_ESS.NEXTVAL), 6) AS HISTORY_SEQ
             , DM_REQ_NO
             , ITEM_SEQ
             , ITEM_ID
             , DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , PLANT_SITE_ID
             , DOM_EXP
             , FCST_TYPE
             , INCOTERMS
             , YYYYMMDD
             , PLAN_QTY
             , UOM
             , INV_ALLO_QTY
             , SLOC_ID
             , SLOC_PLANT_ID
             , PUCH_MGR
             , PUCH_GROUP
             , PR_HEADER
             , PR_ITEM_DETAIL
             , DM_REQUESTED_BY
             , DM_REQUEST_DATE
             , BOD_ID
             /* ,CONFIRM_FLAG */
             /* ,CONFIRM_ID */
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
          FROM GT_PRSSP_ANL_ESS_REQ;

        /* DM 정보 기준 SSP REQ 정보 생성 후 DM 테이블 SSP_TRANSFER_FLAG 및 LAST_UPDATE_DATE 변경 */
        UPDATE DM_PLN_PR_DETAIL
           SET SSP_TRANSFER_FLAG = 'Y'
             , LAST_UPDATED_BY   = V_BATCH_USER
             , LAST_UPDATE_DATE  = SYSDATE
         WHERE 1 = 1
           AND REQUEST_NO = V_DM_REQ_NO;

        /* ------------------------------------------------------------------------------------------------- */
        /* ERP 재고 NETTING PROGRAM CALL */
        /* ------------------------------------------------------------------------------------------------- */
        PR_SSP_ANL_ESS_REQ_NET(V_DM_REQ_NO, V_DIVISION_ID, V_LOG_MESSAGE);


        IF V_LOG_MESSAGE != 'OK' THEN
            V_LOG_MESSAGE := 'PR_SSP_ANL_ESS_REQ_NET : '||V_LOG_MESSAGE;
            RAISE_APPLICATION_ERROR(-20001, V_LOG_MESSAGE);
        END IF;

        /* --------------------------------------------------------- */
        /* 실행 Logic END */
        /* --------------------------------------------------------- */

        /* TXN LOG */
        V_LOG_TYPE := 'TXN';                                /* ▶ 로그타입 */
        N_LOG_COUNT := SQL%ROWCOUNT;
        V_LOG_MESSAGE := 'EXECUTE '||V_PROGRAM_NAME;
        V_DESCRIPTION := 'Process Complete...'||':'||TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE := SYSDATE;

        PR_DM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        EXCEPTION WHEN OTHERS THEN
            /* ERROR LOG */


            V_LOG_TYPE := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME||'ERROR_LINE : '||LPAD(REGEXP_SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, '"[^"]*",[^0-9]*([0-9]+)', 1, 1, NULL, 1), 10);
            D_EVENT_DATE := SYSDATE;

            PR_DM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER
                              , V_IN_PARA_DATA, TO_CHAR(SQLCODE), SQLERRM, DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);

            R_ERROR_MSG := SUBSTR(SQLERRM, 1, 1000);
            RETURN;

    END;

    /* 임시 운영반영시에 주석처리 할것. */

    V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0')||':'||
                   LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0');

    /* 종료 LOG */
    V_LOG_TYPE := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '['||']['||V_EXEC_TIME||']';
    D_EVENT_DATE := SYSDATE;

    PR_DM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    R_ERROR_MSG := 'OK';

    RETURN;
END;