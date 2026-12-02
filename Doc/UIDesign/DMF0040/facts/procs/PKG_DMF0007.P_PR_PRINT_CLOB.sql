PROCEDURE P_PR_PRINT_CLOB(
    P_TITLE IN VARCHAR2,
    P_TEXT  IN CLOB
)
/****************************************************************************************************/
/* PROGRAM ID  : P_PR_PRINT_CLOB                                                                    */
/* DESCRIPTION : P_PR_PRINT_CLOB                                                                    */
/* USAGE       :                                                                                    */
/* PARAMETER   :                                                                                    */
/*                                                                                                  */
/*--------------------------------------------------------------------------------------------------*/
/* DATE        IN CHARGE    DESCRIPTION                                                             */
/*--------------------------------------------------------------------------------------------------*/
/* 2026.03.27  SSLEE        [PJ20264226] NEXTSCM PILOT 설계 및 개발                                   */
/*                          CLOB SQL 확인용                                                          */
/****************************************************************************************************/
IS
    V_POS    PLS_INTEGER := 1;
    V_LEN    PLS_INTEGER := NVL(DBMS_LOB.GETLENGTH(P_TEXT), 0);
    V_CHUNK  VARCHAR2(8000 CHAR);
BEGIN
    DBMS_OUTPUT.PUT_LINE('[' || P_TITLE || '] LENGTH=' || V_LEN);
    WHILE V_POS <= V_LEN LOOP
        V_CHUNK := DBMS_LOB.SUBSTR(P_TEXT, 8000, V_POS);
        DBMS_OUTPUT.PUT_LINE(V_CHUNK);
        V_POS := V_POS + LENGTH(V_CHUNK);
    END LOOP;
END P_PR_PRINT_CLOB;