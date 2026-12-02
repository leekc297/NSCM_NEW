FUNCTION           "STRING_SPLIT"
(
    P_STR    IN VARCHAR2
  , P_DELIM  IN VARCHAR2
)
RETURN T_STR_TAB PIPELINED
/*
 * FUNCTION NAME : STRING_SPLIT
 * DESCRIPTION   : 구분자로 문자열 분리(토큰 목록 반환)
 * PROGRAM HISTORY
 *--------------------------------------------------------------
 * 2026.07.06   ZIONEX  [PJ202650304]  NextSCM Migration
 */
AS

    V_IDX        PLS_INTEGER;
    V_FOUND_IDX  PLS_INTEGER;
    V_STR        VARCHAR2(32767 CHAR) := P_STR;

BEGIN

    V_IDX       := 1;
    V_FOUND_IDX := INSTR(V_STR, P_DELIM);

    WHILE (V_FOUND_IDX > 0) LOOP
        PIPE ROW (TRIM(SUBSTR(V_STR, 1, V_FOUND_IDX - 1)));
        V_STR       := SUBSTR(V_STR, V_FOUND_IDX + 1);
        V_IDX       := V_IDX + 1;
        V_FOUND_IDX := INSTR(V_STR, P_DELIM);
    END LOOP;

    PIPE ROW (TRIM(V_STR));

    RETURN;

END;