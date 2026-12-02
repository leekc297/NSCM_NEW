PROCEDURE PR_DM_TO_XIF_DM_SSPM_CELL_CAR_S
/*
 * Program ID   : PR_DM_TO_XIF_DM_SSPM_CELL_CAR_S
 * Description  : SCM_MST_SITE_ITEM -> XIF_DM_SSPM_CELL_CAR_S I/F (EnSemble 신규 IF, [C20221121-000527])
 * 변환(MSSQL->Oracle) 2026-06-26 : #15 A-grant 트랙
 *   - 타겟 = SCM_MGR 시노님 XIF_DM_SSPM_CELL_CAR_S_SN -> INF_MGR (직접 grant SELECT/INSERT)
 *   - SEQ1_XIF_DM_SSPM_CELL_CAR_S : NEXT VALUE FOR(1회 채번) -> V_IF_SEQ := SEQ.NEXTVAL (전행 동일값=원본동일)
 *   - ISNUMERIC(ATTRIBUTE8)>0 -> REGEXP_LIKE(TRIM,'^[+-]?[0-9]+(\.[0-9]+)?$') + TO_NUMBER(TRIM(..))
 *   - 나눗셈 CELL_PER_CAR/CELL_PER_MODULE : 양측 NUMBER(20,10) 소수 = 의미동일(FLOOR 불필요)
 *   - ''->SRC_SYS_CD(NOT NULL): Oracle ''=NULL 위반 -> ' '(공백) [lesson_empty_string_notnull]
 *   - ''->ETL_LOAD_DATEETL(DATE): MSSQL 빈문자->datetime=1900-01-01 충실재현(GCS_TRANSF_DATE는 명시 NULL과 구분)
 *   - GETDATE->SYSDATE, TRY/CATCH->EXCEPTION WHEN OTHERS(ROLLBACK+로그 비재발생)
 * 2022.12.06	rosia27			[C20221121-000527] EnSemble 신규 IF 요청건
 * 2026.07.06	ZIONEX		[PJ202650304] NextSCM Migration
 */
AS
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := 'PR_DM_TO_XIF_DM_SSPM_CELL_CAR_S';
    V_LOG_TYPE      VARCHAR2(30 CHAR);
    N_LOG_COUNT     INTEGER := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);
    D_EVENT_DATE    DATE;
    V_IF_SEQ        NUMBER;
BEGIN
    /* 시작 LOG (START) */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
    V_LOG_MESSAGE := NULL;

    BEGIN
        V_IF_SEQ := SEQ1_XIF_DM_SSPM_CELL_CAR_S.NEXTVAL;


        INSERT
          INTO XIF_DM_SSPM_CELL_CAR_S_SN
             ( IF_SEQ
             , DIVISION_CD
             , PROJECT_CODE
             , SCM_SITE_ID
             , ITEM_ID
             , CELL_CAR
             , CELL_MODULE
             , MODULE_CAR
             , KWH_CELL
             , KWH_MODULE
             , KWH_PACK
             , SRC_SYS_CD
             , GCS_TRANSF_FLAG
             , GCS_TRANSF_DATE
             , ATTRIBUTE1_VALUE
             , ATTRIBUTE2_VALUE
             , ATTRIBUTE3_VALUE
             , ATTRIBUTE4_VALUE
             , ATTRIBUTE5_VALUE
             , ATTRIBUTE6_VALUE
             , ATTRIBUTE7_VALUE
             , ATTRIBUTE8_VALUE
             , ATTRIBUTE9_VALUE
             , ATTRIBUTE10_VALU
             , CREATION_DATE
             , LAST_UPD_DATE
             , ETL_LOAD_DATEETL )
        SELECT V_IF_SEQ
             , DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID
             , ITEM_ID
             , CELL_PER_CAR
             , CELL_PER_MODULE
             , CASE WHEN CELL_PER_MODULE <> 0 THEN CELL_PER_CAR / CELL_PER_MODULE ELSE 0 END                                                    AS MODULE_PER_CAR
             , CASE WHEN REGEXP_LIKE(TRIM(ATTRIBUTE8), '^[+-]?[0-9]+(\.[0-9]+)?$') THEN TO_NUMBER(TRIM(ATTRIBUTE8))                    ELSE NULL END AS KWH_CELL
             , CASE WHEN REGEXP_LIKE(TRIM(ATTRIBUTE8), '^[+-]?[0-9]+(\.[0-9]+)?$') THEN TO_NUMBER(TRIM(ATTRIBUTE8)) * CELL_PER_MODULE ELSE NULL END AS KWH_MODULE
             , CASE WHEN REGEXP_LIKE(TRIM(ATTRIBUTE8), '^[+-]?[0-9]+(\.[0-9]+)?$') THEN TO_NUMBER(TRIM(ATTRIBUTE8)) * CELL_PER_CAR    ELSE NULL END AS KWH_PACK
             , '/' AS SRC_SYS_CD
             , NULL AS GCS_TRANSF_FLAG
             , NULL AS GCS_TRANSF_DATE
             , NULL
             , NULL
             , NULL
             , NULL
             , NULL
             , NULL
             , NULL
             , NULL
             , NULL
             , NULL
             , SYSDATE
             , SYSDATE
             , TO_DATE('1900-01-01', 'YYYY-MM-DD') AS ETL_LOAD_DATEETL
          FROM SCM_MST_SITE_ITEM;

        COMMIT;

    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := 'ERROR_CODE : ' || TO_CHAR(SQLCODE);
            D_EVENT_DATE  := SYSDATE;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
    END;

    /* 종료 LOG (END) */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
END;