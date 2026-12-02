PROCEDURE PR_SSP_INT_SYSTEMEXEC_RUNJOB
(
    P_JOBID    IN VARCHAR2 DEFAULT ''
)
AS
/***************************************************************************************************
 * Program ID   : PR_SSP_INT_SYSTEMEXEC_RUNJOB
 * Description  :
 * OutTable     :
 * Execute      : EXEC PR_SSP_INT_SYSTEMEXEC_RUNJOB
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.10.01   SSP Pjt.       Create.
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 ***************************************************************************************************/

    /* 선언 */
    V_EXECRSLTCODE     VARCHAR2(50 CHAR);
    V_EXECDTTM         DATE;
    V_EXECDTTM2        DATE;
    V_NEXTEXECDTTM     DATE;
    V_INQUIRYSTARTDTTM DATE;
    V_INQUIRYENDDTTM   DATE;
    V_ERRMSG           VARCHAR2(3000 CHAR);

    C_JOBID            VARCHAR2(50 CHAR);
    C_SPNAME           VARCHAR2(50 CHAR);
    C_EXECCLCVAL       VARCHAR2(50 CHAR);
    C_EXECCLCTYPE      VARCHAR2(50 CHAR);
    C_EXECSTAT         VARCHAR2(50 CHAR);
    C_FIRSTEXECDTTM    DATE;
    C_LTSEXECDTTM      DATE;
    C_NEXTEXECDTTM     DATE;
    C_INQUIRYSTARTDTTM DATE;
    C_INQUIRYENDDTTM   DATE;

    O_ERRFLAG          VARCHAR2(50 CHAR);
    O_ERRDESC          VARCHAR2(3000 CHAR);

    /*****************************************************************************************************************
    *-- 배치 조회
    *--    시스템 예약 실행 테이블에서 실행 중에 있지 않고 다음 실행 일시가 현재 시각보다 이전인 목록을 조회
    *--    SSP_INT_SYSTEMEXE.EXECSTAT의 값이 'Y'이면 실행 중, 'N'이면 대기 중임.
    *--    실행 중(EXECSTAT = 'Y')이어도 NEXTEXECDTTM(다음 실행 일시)의 값이 현 시점을 30분 초과하였으면
    *--    비정상 종료(실행 중일 때 윈도우 서비스 중단, 타임 아웃 등)되었던 것으로 판단하여 실행 대상에 포함함.
    *--    정상 실행 중인 경우라면 BizActor의 Timeout 설정, DB의 Timeout 설정 등에 의해
    *--    다음 실행 일시를 30분 초과하여 실행 중일 수 없다고 전제함 (Timeout 시간은 설정에 따라 다를 수 있음).
    ******************************************************************************************************************/
    CURSOR CUR_SYSTEMEXEC_RUN IS
    SELECT JOBID
         , SPNAME
         , EXECCLCVAL
         , EXECCLCTYPE
         , EXECSTAT
         , FIRSTEXECDTTM
         , LTSEXECDTTM
         , NVL(NEXTEXECDTTM, SYSDATE) AS NEXTEXECDTTM
         , INQUIRYSTARTDTTM
         , INQUIRYENDDTTM
      FROM SSP_INT_SYSTEMEXE
     WHERE USEYN = 'Y'
       AND CASE WHEN EXECSTAT = 'N' THEN 'Y'
                WHEN EXECSTAT = 'Y' AND (TRUNC(SYSDATE, 'MI') - TRUNC(NEXTEXECDTTM, 'MI')) * 1440 > 30 THEN 'Y'
                END = 'Y'
       AND CASE WHEN NEXTEXECDTTM <= SYSDATE THEN 'Y'
                WHEN NEXTEXECDTTM IS NULL THEN 'Y'
                END = 'Y'
       AND JOBID LIKE P_JOBID || '%'
       AND SP_GROUP = 'SSP'
     ORDER BY ORDER_NUM;

BEGIN

    /* 선처리 */


    /* 본처리 */
    OPEN CUR_SYSTEMEXEC_RUN;

    C_JOBID            := NULL;
    C_SPNAME           := NULL;
    C_EXECCLCVAL       := NULL;
    C_EXECCLCTYPE      := NULL;
    C_EXECSTAT         := NULL;
    C_INQUIRYSTARTDTTM := NULL;
    C_INQUIRYENDDTTM   := NULL;
    O_ERRFLAG          := NULL;
    O_ERRDESC          := NULL;

    FETCH CUR_SYSTEMEXEC_RUN
     INTO C_JOBID
         , C_SPNAME
         , C_EXECCLCVAL
         , C_EXECCLCTYPE
         , C_EXECSTAT
         , C_FIRSTEXECDTTM
         , C_LTSEXECDTTM
         , C_NEXTEXECDTTM
         , C_INQUIRYSTARTDTTM
         , C_INQUIRYENDDTTM;

    WHILE (CUR_SYSTEMEXEC_RUN%FOUND)
    LOOP
        V_EXECRSLTCODE     := 'F';
        V_EXECDTTM         := SYSDATE;
        V_NEXTEXECDTTM     := NULL;
        V_INQUIRYSTARTDTTM := NULL;
        V_INQUIRYENDDTTM   := NULL;
        V_ERRMSG           := '';

        /* 1) 다음 실행 일시 */
        V_NEXTEXECDTTM := FN_GET_SSP_INT_JOBNEXTTIME(C_EXECCLCVAL, C_EXECCLCTYPE, V_EXECDTTM, C_FIRSTEXECDTTM);

        /* 2) 현재 실행 일시 변경 */
        UPDATE SSP_INT_SYSTEMEXE
           SET EXECSTAT    = 'Y'
             , CUREXECDTTM = V_EXECDTTM
         WHERE JOBID = C_JOBID;

        /* 3) 프로시저 실행 */
        EXECUTE IMMEDIATE 'BEGIN ' || C_SPNAME || '(:1, :2, :3); END;'
                    USING IN C_JOBID, OUT O_ERRFLAG, OUT O_ERRDESC;

        V_EXECRSLTCODE := CASE WHEN O_ERRFLAG = 'N'   THEN 'S'
                               WHEN O_ERRFLAG IS NULL THEN 'S'
                               ELSE 'F'
                          END;
        V_ERRMSG    := O_ERRDESC;
        V_EXECDTTM2 := SYSDATE;

        /* 4) 실행결과 변경 */
        IF V_EXECRSLTCODE = 'S'
        THEN
            SELECT INQUIRYSTARTDTTM
                 , INQUIRYENDDTTM
              INTO V_INQUIRYSTARTDTTM
                 , V_INQUIRYENDDTTM
              FROM SSP_INT_SYSTEMEXE
             WHERE JOBID = C_JOBID;

            UPDATE SSP_INT_SYSTEMEXE
               SET EXECSTAT      = 'N'
                 , FIRSTEXECDTTM = NVL(FIRSTEXECDTTM, V_EXECDTTM2)
                 , LTSEXECDTTM   = V_EXECDTTM
                 , CUREXECDTTM   = NULL
                 , NEXTEXECDTTM  = V_NEXTEXECDTTM
                 , UPDUSERID     = 'ssp_batch'
                 , UPDDTTM       = V_EXECDTTM2
             WHERE JOBID = C_JOBID;

        ELSE
            V_INQUIRYSTARTDTTM := C_INQUIRYENDDTTM;
            V_INQUIRYENDDTTM   := NULL;
        END IF;

        /* 5) 실행로그 기록 */
        PR_SSP_INT_SYSTEMEXECLOG(C_JOBID
                                , V_EXECDTTM
                                , V_EXECDTTM2
                                , V_EXECRSLTCODE
                                , V_ERRMSG
                                , V_INQUIRYSTARTDTTM
                                , V_INQUIRYENDDTTM);

        FETCH CUR_SYSTEMEXEC_RUN
         INTO C_JOBID
             , C_SPNAME
             , C_EXECCLCVAL
             , C_EXECCLCTYPE
             , C_EXECSTAT
             , C_FIRSTEXECDTTM
             , C_LTSEXECDTTM
             , C_NEXTEXECDTTM
             , C_INQUIRYSTARTDTTM
             , C_INQUIRYENDDTTM;
    END LOOP;

    CLOSE CUR_SYSTEMEXEC_RUN;


    /* 후처리 */


    COMMIT;

    RETURN;
END;