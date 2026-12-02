PROCEDURE           "PR_DM_MST_EXCHANGE_RATE_CUTOFF" 
(
      P_DIVISION_ID             IN  VARCHAR2   /* division_id 전달받음 */
    , P_VER_TYPE                IN  VARCHAR2   /* Sales Plan Weekly Cutoff Version Type */
    , P_CREATED_BY              IN  VARCHAR2
    , SALES_PLAN_VER_RETURN_NO  IN  VARCHAR2   /* Sales Plan Weekly Cutoff Version No */
)
/*
 * Program ID   : PR_DM_MST_EXCHANGE_RATE_CUTOFF
 * Description  :
 * Program History
 *===================================================================================================
 *   Date          In Charge          Description
 *===================================================================================================
 * 20180806 KHSONG Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2021.06.04		HWI1993		[PJ20209642R][C20210528-000439] Sales Price>Exchange Rate 관련의 건
 * 2022.04.05   hwi1993     GM JV 작업
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 */
IS
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_DM_MST_EXCHANGE_RATE_CUTOFF';
    V_LOG_TYPE          VARCHAR2(30 CHAR);      /* START/END/ERROR/... */
    N_LOG_COUNT         INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);
    D_EVENT_DATE        DATE;
    V_VER_RETURN_NO     VARCHAR2(100 CHAR);     /* cut off Generated Number */
    V_OK_DESCRIPTION    VARCHAR2(1200 CHAR);    /* cut off Generated Number */
BEGIN
    /* 시작 LOG (START) */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
    V_LOG_MESSAGE := NULL;   /* 변수 재사용을 위하여 초기화해야함 */
    /* 시작 LOG (END) */

    /* 트랜잭션 (START) : MSSQL BEGIN TRANSACTION PR_DM_MST_EXCHANGE_RATE_CUTOFF → Oracle 평면 트랜잭션 */
    BEGIN

        /* CUTOFF DATA INSERT */

        /* 20180726 version 추출 필요없음 주석처리
           version no 추출
           EXEC [dbo].[PR_DM_PLN_VERSION_CREATE] @p_division_id
                ,@p_version_description
                ,@p_ver_type
                ,@p_created_by
                ,@v_ver_return_no  OUTPUT
                ,@v_OK_description OUTPUT
        */

        /* insert전 중복체크후 삭제 */
        DELETE
          FROM DM_MST_EXCHANGE_RATE_C
         WHERE DIVISION_ID = P_DIVISION_ID
           AND VERSION_NO  = SALES_PLAN_VER_RETURN_NO
           AND CUTOFF_TYPE = P_VER_TYPE;

        /* insert 작업 */
        INSERT
          INTO DM_MST_EXCHANGE_RATE_C
             ( DIVISION_ID
             , VERSION_NO
             , CUTOFF_TYPE
             , CUTOFF_YYYYMMDD
             , YYYYMMDD
             , CURRENCY
             , UNIT_CURRENCY
             , EXCHANGE_PRICE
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
        SELECT P_DIVISION_ID
             , SALES_PLAN_VER_RETURN_NO           /* VERSION_NO : sales plan Weekly Cutoff version no  20180726 */
             , P_VER_TYPE
             , TO_CHAR(SYSDATE, 'YYYYMMDD')
             , YYYYMMDD
             , CURRENCY
             , UNIT_CURRENCY
             , EXCHANGE_PRICE
             , CREATED_BY
             , CREATION_DATE
             , P_CREATED_BY
             , SYSDATE
             , ATTRIBUTE1
             , ATTRIBUTE2
             , ATTRIBUTE3
             , ATTRIBUTE4
             , ATTRIBUTE5
             , ATTRIBUTE6
             , ATTRIBUTE7
             , ATTRIBUTE8
             , ATTRIBUTE9
             , ATTRIBUTE10
          FROM DM_MST_EXCHANGE_RATE
         WHERE DIVISION_ID = P_DIVISION_ID
           AND CURRENCY = 'KRW'                    /* [PJ20209642R] GSCM 관리 환율만 : KRW 기준 */
           AND UNIT_CURRENCY IN (SELECT SEGMENT1
                                   FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                  WHERE LOOKUP_TYPE = 'DMF0020_CURRENCY'
                                    AND VALID_YN = 'Y');

        /* 트랜잭션 (COMMIT) */
        /* [원자성] MSSQL 원본의 COMMIT 은 상위 BEGIN TRAN 내부 실행이라 @@TRANCOUNT 감소일 뿐 실커밋이 아니었다.
           Oracle COMMIT 은 즉시 실커밋이라 상위(PR_DM_PLN_SALES_PLAN_CUTOFF)의 ROLLBACK 을 무력화한다 -> 제거. 커밋은 호출자 책임. */

    EXCEPTION
        WHEN OTHERS THEN
            /* ROLLBACK / 트랜잭션 (END) */
            ROLLBACK;
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            D_EVENT_DATE  := SYSDATE;
            /* 에러메시지 DISPLAY : MSSQL SELECT 결과셋 → 배치패턴상 DBMS_OUTPUT (호출부 미소비) */
            DBMS_OUTPUT.PUT_LINE('[' || TO_CHAR(SQLCODE) || ']' || SQLERRM);
    END;

    /* 수행결과 성공여부 DISPLAY : MSSQL IF @v_log_message IS NULL SELECT 'success' → DBMS_OUTPUT */
    IF V_LOG_MESSAGE IS NULL THEN
        DBMS_OUTPUT.PUT_LINE('success');
    END IF;

    /* END LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

END;