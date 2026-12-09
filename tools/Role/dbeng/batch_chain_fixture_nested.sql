CREATE OR REPLACE PROCEDURE PR_FX_TOP (p_div IN VARCHAR2)
IS
    v_program_name VARCHAR2(100) := 'PR_FX_TOP';
    v_log_message  VARCHAR2(100);
BEGIN
    v_log_message := 'Start';
    PR_SCM_SYS_LOG_BATCH(v_program_name, 'START', 0, v_log_message, NULL, SYSDATE);
    PR_FX_MID(p_div);
    /* PR_FX_GHOST(p_div); */
    -- PR_FX_GHOST2(p_div);
    v_log_message := 'PR_FX_MID(''x''); in string';
    PR_SCM_SYS_LOG_BATCH('PR_FX_TOP', 'TXN', 1, 'Step 2', NULL, SYSDATE);
    PKG_FX.P_LEAF
        ( p_a => p_div
        , p_b => q'[PR_FX_Q(1);]' );
    DBMS_OUTPUT.PUT_LINE('x');
    PR_FX_TOP2;
END PR_FX_TOP;
/
CREATE OR REPLACE PROCEDURE PR_FX_MID (p_div IN VARCHAR2)
IS
BEGIN
    PKG_FX.P_LEAF(p_div, 'N');
    PR_FX_TOP(p_div);
END;
/
CREATE OR REPLACE PACKAGE BODY PKG_FX IS
  PROCEDURE P_HELPER IS
  BEGIN
    NULL;
  END P_HELPER;
  PROCEDURE P_LEAF (p_a IN VARCHAR2, p_b IN VARCHAR2) IS
  BEGIN
    P_HELPER;
    PR_FX_NOWHERE(p_a);
  END P_LEAF;
END PKG_FX;
/
