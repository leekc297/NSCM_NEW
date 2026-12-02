PROCEDURE P_POP_TOKEN
        (
            P_SRC   IN     CLOB
          , P_POS   IN OUT PLS_INTEGER
          , P_REST  IN OUT VARCHAR2
          , P_WORD  OUT    VARCHAR2
        )
        IS
        BEGIN
            IF NVL(LENGTH(P_REST), 0) < 4000 AND P_POS <= NVL(DBMS_LOB.GETLENGTH(P_SRC), 0) THEN
                P_REST := P_REST || DBMS_LOB.SUBSTR(P_SRC, 6000, P_POS);
                P_POS  := P_POS + 6000;
            END IF;

            IF INSTR(P_REST, V_DELIMITER) > 0 THEN
                P_WORD := TRIM(SUBSTR(P_REST, 1, INSTR(P_REST, V_DELIMITER) - 1));
                -- P_REST := TRIM(SUBSTR(P_REST, NVL(LENGTH(P_WORD), 0) + 2));
                P_REST := LTRIM(SUBSTR(P_REST, NVL(LENGTH(P_WORD), 0) + 2));
            ELSE
                P_WORD := NULL;
            END IF;
        END P_POP_TOKEN;