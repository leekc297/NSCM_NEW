PROCEDURE P_DMF0042_SAVE_DM_PLN_BP_FCST_PRICE_CONV
    (
        S_FLAG          VARCHAR2
      , S_DIVISION_ID   VARCHAR2
      , O_RC1           OUT SYS_REFCURSOR
      , O_RC2           OUT SYS_REFCURSOR
      , O_RESULT_CURSOR OUT SYS_REFCURSOR
    )
    AS
    BEGIN
        -- 인자 4개로 부르면 4인자 오버로드(정본)가 선택된다.
        P_DMF0042_SAVE_DM_PLN_BP_FCST_PRICE_CONV_CORE(S_FLAG, S_DIVISION_ID, O_RC1, O_RC2);

        -- 표준 결과 커서 — 저장 프로시저의 정상 종료 형식과 같다(CODE / MSG / EVENT).
        --   4인자 본문은 오류를 밖으로 던지지 않고 O_RC2 에 담아 정상 반환하므로 성공 형식만 연다.
        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(NULL) AS EVENT FROM DUAL;
    END P_DMF0042_SAVE_DM_PLN_BP_FCST_PRICE_CONV;