CREATE OR REPLACE PROCEDURE PR_FX_IF (p_type IN VARCHAR2)
IS
    v_program_name VARCHAR2(100) := 'PR_FX_IF';
    v_x NUMBER := 0;
BEGIN
    PR_SCM_SYS_LOG_BATCH(v_program_name, 'START', 0, '1', NULL, SYSDATE);
    PR_FX_A(p_type);
    IF p_type IN ('FN', 'PR') THEN
        PR_FX_B(p_type);
        IF v_x > 0 THEN
            PR_FX_C;
        END IF;
    ELSIF p_type = 'MA' THEN
        PR_FX_D(p_type);
    ELSE
        PR_FX_E(p_type);
    END IF;
    CASE p_type
        WHEN 'SE' THEN PR_FX_F(p_type);
        ELSE NULL;
    END CASE;
    v_x := CASE WHEN p_type = 'X' THEN 1 ELSE 2 END;
    FOR r IN (SELECT 1 AS n FROM DUAL) LOOP
        PR_FX_G(r.n);
    END LOOP;
    PR_SCM_SYS_LOG_BATCH(v_program_name, 'TXN', 1, '2', NULL, SYSDATE);
    BEGIN
        PR_FX_H(p_type);
    EXCEPTION
        WHEN OTHERS THEN
            PR_FX_I(SQLERRM);
    END;
    PR_FX_J(p_type);
END PR_FX_IF;
/
