PROCEDURE P_DMF0068_SAVE_ORDERLIST
(
    P_DMF0068         IN  T_DMF0068_TAB,
    P_USER_ID         IN  VARCHAR2,
    P_DIVISION_ID     IN  VARCHAR2,
    P_VERSION_NO      IN  VARCHAR2,

    O_RESULT_CURSOR   OUT SYS_REFCURSOR
)
/*
 * Program ID   : [DMF0068_SAVE_ORDERLIST]
 * Description  : 소형 수주관리 저장
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2023/010/03   KJJ			   PJ20230691R  LGES SCM 역량 강화 위한 개선과제 이행 - 소형 수주관리 수정
 */
IS
    -- LOG 용 변수 설정
    V_LOG_TYPE      VARCHAR2(30 CHAR);
    N_LOG_COUNT     PLS_INTEGER     := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);
    D_EVENT_DATE    DATE            := SYSDATE;
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := $$PLSQL_UNIT;

    -- 예외처리 변수
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);

    ROWCNT              PLS_INTEGER := 0;

    -- CURSOR 변수 (Validation / ATTRIBUTE2 처리)
    CUR_PROJECT_CODE    VARCHAR2(4000 CHAR);
    CUR_MEASURE         VARCHAR2(4000 CHAR);
    CUR_FROM            VARCHAR2(4000 CHAR);
    CUR_TO              VARCHAR2(4000 CHAR);
    CUR_ATTRIBUTE1      VARCHAR2(4000 CHAR);
    CUR_FROM2           VARCHAR2(4000 CHAR);
    CUR_TO2             VARCHAR2(4000 CHAR);
    CUR_ATTRIBUTE2      VARCHAR2(4000 CHAR);

    V_DUP               VARCHAR2(4000 CHAR) := '';
    V_EXISTS            PLS_INTEGER;
    V_ATTRIBUTE2_VAL    VARCHAR2(100 CHAR);

    -- CURSOR 선언
    CURSOR CUR IS
        SELECT PROJECT_CODE, MEASURE, YYYYMM_FROM, YYYYMM_TO, ATTRIBUTE1
        FROM TABLE(P_DMF0068);

    CURSOR CUR2 IS
        SELECT PROJECT_CODE, YYYYMM_FROM, YYYYMM_TO, ATTRIBUTE1
        FROM SCM_MGR.DM_PLN_ORDER_MGT
        WHERE NVL(ATTRIBUTE2, '@#@#@#') = '@#@#@#';

    CURSOR CUR3 IS
        SELECT YYYYMM_FROM, YYYYMM_TO, ATTRIBUTE1, ATTRIBUTE2
        FROM SCM_MGR.DM_PLN_ORDER_MGT
        WHERE ATTRIBUTE3 IS NOT NULL
          AND ATTRIBUTE4 IS NOT NULL
          AND (YYYYMM_FROM <> ATTRIBUTE3 OR YYYYMM_TO <> ATTRIBUTE4); --날짜가 변경됐는지 여부

BEGIN

    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;

    ------------------------------------------------------------------------------------------------------------------
    /*
    입력 기간 validation 체크
    -날짜가 겹치면 안됨
    1.수주종료일이 시작일 보다 같거나 크면 리턴
    2.수주시작일이 종료일보다 같거나 작으면 리턴
    */
    ------------------------------------------------------------------------------------------------------------------

    V_DUP := '';

    OPEN CUR;
    LOOP
        FETCH CUR INTO CUR_PROJECT_CODE, CUR_MEASURE, CUR_FROM, CUR_TO, CUR_ATTRIBUTE1;
        EXIT WHEN CUR%NOTFOUND;

        -- DB 기존 데이터와 기간 중복 여부 확인
        BEGIN
            SELECT 1
            INTO   V_EXISTS
            FROM   DUAL
            WHERE  EXISTS (
                       SELECT 1
                       FROM   SCM_MGR.DM_PLN_ORDER_MGT
                       WHERE  DIVISION_ID    = P_DIVISION_ID
                              --AND VERSION_NO = P_VERSION_NO : --필수값에서 제거..필드 삭제할까?
                          AND PROJECT_CODE   = CUR_PROJECT_CODE
                          AND MEASURE        = CUR_MEASURE
                          AND ATTRIBUTE1     <> CUR_ATTRIBUTE1  -- 자기자신의 날짜는 제외
                          AND CUR_TO        >= YYYYMM_FROM
                          AND CUR_FROM      <= YYYYMM_TO
                   );
            V_DUP := 'DUPLICATE';
        EXCEPTION
            WHEN NO_DATA_FOUND THEN NULL;
        END;

        -- @DMF0068 자체에서도 중복 잇나 확인
        -- 로직 검증 필요
        BEGIN
            SELECT 1
            INTO   V_EXISTS
            FROM   DUAL
            WHERE  EXISTS (
                       SELECT 1
                       FROM   TABLE(P_DMF0068)
                       WHERE  PROJECT_CODE = CUR_PROJECT_CODE
                          AND MEASURE      = CUR_MEASURE
                          AND ATTRIBUTE1  <> CUR_ATTRIBUTE1  -- 자기자신의 날짜는 제외
                          AND CUR_TO      >= YYYYMM_FROM
                          AND CUR_FROM    <= YYYYMM_TO
                   );
            V_DUP := 'DUPLICATE';
        EXCEPTION
            WHEN NO_DATA_FOUND THEN NULL;
        END;

    END LOOP;
    CLOSE CUR;

    IF V_DUP = 'DUPLICATE' THEN

        --SET @v_log_type = 'END';
        --SET @v_log_message = '########## END of procedure ##########';
        --SET @v_description = '';
        --SET @d_event_date = SYSDATETIME();
        --EXEC PR_SCM_SYS_LOG_BATCH @v_program_name, @v_log_type, @n_log_count, @v_log_message, @v_description, @d_event_date;

        OPEN O_RESULT_CURSOR FOR
            SELECT 'DUPLICATE' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, 'DATE DUPLICATE' AS EVENT FROM DUAL;
        RETURN;

    END IF;

    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

    -------------------------------------------------

    MERGE INTO SCM_MGR.DM_PLN_ORDER_MGT A
    USING (SELECT * FROM TABLE(P_DMF0068)) B
       ON (A.ATTRIBUTE1 = B.ATTRIBUTE1)
     WHEN MATCHED THEN
         UPDATE SET
             A.ATTRIBUTE3        = A.YYYYMM_FROM  --날짜 변경했나 여부 확인 위해 변경전 날짜 저장
           , A.ATTRIBUTE4        = A.YYYYMM_TO
           , A.YYYYMM_FROM       = B.YYYYMM_FROM
           , A.YYYYMM_TO         = B.YYYYMM_TO
           , A.ORDER_APPROVAL    = B.ORDER_APPROVAL
           , A.ORDER_NOW         = B.ORDER_NOW
           , A.LAST_UPDATED_BY   = P_USER_ID
           , A.LAST_UPDATE_DATE  = SYSDATE
     WHEN NOT MATCHED THEN
         INSERT (
             DIVISION_ID
           --,VERSION_NO
           , PROJECT_CODE
           , YYYYMM_FROM
           , YYYYMM_TO
           , MEASURE
           , ORDER_APPROVAL
           , ORDER_NOW
           , CREATED_BY
           , CREATION_DATE
           , LAST_UPDATED_BY
           , LAST_UPDATE_DATE
           , ATTRIBUTE1
           , ATTRIBUTE2
         )
         VALUES (
             P_DIVISION_ID
           --,P_VERSION_NO
           , B.PROJECT_CODE
           , B.YYYYMM_FROM
           , B.YYYYMM_TO
           , B.MEASURE
           , B.ORDER_APPROVAL
           , B.ORDER_NOW
           , P_USER_ID
           , SYSDATE
           , P_USER_ID
           , SYSDATE
           , SYS_GUID()                    --자기자신 고유값
           , B.ATTRIBUTE2                  --소속된 메저그룹 고유값
           /* ,CASE WHEN NVL(B.ATTRIBUTE2, '') <> '' THEN B.ATTRIBUTE2
               ELSE
                   CASE WHEN (SELECT COUNT(*) FROM DM_PLN_ORDER_MGT
                           WHERE DIVISION_ID = P_DIVISION_ID
                           AND VERSION_NO = P_VERSION_NO
                           AND PROJECT_CODE = B.PROJECT_CODE
                           AND YYYYMM_FROM = B.YYYYMM_FROM
                           AND YYYYMM_TO = B.YYYYMM_TO) > 0
                       THEN
                           (
                               SELECT CASE WHEN NVL(ATTRIBUTE2, '') = '' THEN RAWTOHEX(SYS_GUID()) ELSE ATTRIBUTE2 END
                               FROM   (
                                          SELECT ATTRIBUTE2, ROWNUM AS RN
                                          FROM DM_PLN_ORDER_MGT
                                          WHERE DIVISION_ID = P_DIVISION_ID
                                          AND VERSION_NO = P_VERSION_NO
                                          AND PROJECT_CODE = B.PROJECT_CODE
                                          AND YYYYMM_FROM = B.YYYYMM_FROM
                                          AND YYYYMM_TO = B.YYYYMM_TO
                                          AND ROWNUM = 1
                                      )
                           )
                       ELSE RAWTOHEX(SYS_GUID())
                   END
               END
           */
         );

    ROWCNT := SQL%ROWCOUNT;

    --------------------------------------------------------------------------------------------------------------------------------------------
    /*
    수정모드(M)이나 실제로는 신규일 경우 ATTRIBUTE2(2쌍의 메저별 고유 값) 이 없음
    따라서 ATTRIBUTE2 값이 없는 데이터 조회하여
        DIVISION_ID . VERSION_NO, PROJECT_CODE, YYYYMM_FROM, YYYYMM_TO
    가 같은 게 있으면 그 데이터의 ATTRIBUTE2로 저장
    없으면 newid 생성
    =>단일 쿼리로 안되어 커서로 처리
    */
    --------------------------------------------------------------------------------------------------------------------------------------------

    OPEN CUR2;
    LOOP
        FETCH CUR2 INTO CUR_PROJECT_CODE, CUR_FROM, CUR_TO, CUR_ATTRIBUTE1;
        EXIT WHEN CUR2%NOTFOUND;

        BEGIN
            SELECT 1
            INTO   V_EXISTS
            FROM   DUAL
            WHERE  EXISTS (
                       SELECT 1
                       FROM   SCM_MGR.DM_PLN_ORDER_MGT
                       WHERE  DIVISION_ID    = P_DIVISION_ID
                              --AND VERSION_NO = P_VERSION_NO
                          AND PROJECT_CODE   = CUR_PROJECT_CODE
                          AND YYYYMM_FROM    = CUR_FROM
                          AND YYYYMM_TO      = CUR_TO
                   );

            -- 동일 프로젝트/기간 데이터가 존재하면 해당 ATTRIBUTE2 공유
            SELECT CASE WHEN NVL(ATTRIBUTE2, '@#@#@#') = '@#@#@#' THEN RAWTOHEX(SYS_GUID()) ELSE ATTRIBUTE2 END
            INTO   V_ATTRIBUTE2_VAL
            FROM   (
                       SELECT ATTRIBUTE2, ROWNUM AS RN
                       FROM   SCM_MGR.DM_PLN_ORDER_MGT
                       WHERE  DIVISION_ID    = P_DIVISION_ID
                              --AND VERSION_NO = P_VERSION_NO
                          AND PROJECT_CODE   = CUR_PROJECT_CODE
                          AND YYYYMM_FROM    = CUR_FROM
                          AND YYYYMM_TO      = CUR_TO
                          AND ROWNUM         = 1
                   );

            UPDATE SCM_MGR.DM_PLN_ORDER_MGT
            SET    ATTRIBUTE2 = V_ATTRIBUTE2_VAL
            WHERE  ATTRIBUTE1 = CUR_ATTRIBUTE1;

        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                -- 없으면 새 GUID 생성
                UPDATE DM_PLN_ORDER_MGT
                SET    ATTRIBUTE2 = RAWTOHEX(SYS_GUID())
                WHERE  ATTRIBUTE1 = CUR_ATTRIBUTE1;
        END;

    END LOOP;
    CLOSE CUR2;

    -----------------------------------------------------------------------------------

    --------------------------------------------------------------------------
    --수주기간 변경된 것들 있으면 쌍이되는 메저의 수주기간도 같이 변경한다
    --------------------------------------------------------------------------
    OPEN CUR3;
    LOOP
        FETCH CUR3 INTO CUR_FROM2, CUR_TO2, CUR_ATTRIBUTE1, CUR_ATTRIBUTE2;
        EXIT WHEN CUR3%NOTFOUND;

        UPDATE SCM_MGR.DM_PLN_ORDER_MGT
        SET    YYYYMM_FROM = CUR_FROM2
             , YYYYMM_TO   = CUR_TO2
        WHERE  ATTRIBUTE2  = CUR_ATTRIBUTE2   -- 같은 그룹
          AND  ATTRIBUTE1 <> CUR_ATTRIBUTE1;  --자기자신은 제외

    END LOOP;
    CLOSE CUR3;

    --중복처리 방지 위해 null 처리
    UPDATE DM_PLN_ORDER_MGT
    SET    ATTRIBUTE3 = NULL
         , ATTRIBUTE4 = NULL
    WHERE  ATTRIBUTE3 IS NOT NULL
      AND  ATTRIBUTE4 IS NOT NULL;

    -----------------------------------------------------------------------

    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

    COMMIT;

    -- 결과코드, 결과 카운트 반환
    OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(ROWCNT) AS EVENT FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;

        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_DMF0068'      VALUE F_COLLECTION_TO_JSON(P_DMF0068),
            'P_USER_ID'      VALUE P_USER_ID,
            'P_DIVISION_ID'  VALUE P_DIVISION_ID,
            'P_VERSION_NO'   VALUE P_VERSION_NO
        );
        V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE,
                V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0068_SAVE_ORDERLIST;