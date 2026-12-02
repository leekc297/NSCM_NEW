PROCEDURE P_LOG_MAIL (
        p_to_mail    IN VARCHAR2,
        p_subject    IN VARCHAR2,
        p_status     IN VARCHAR2,
        p_error_msg  IN VARCHAR2 DEFAULT NULL,
        p_mail_type  IN VARCHAR2 DEFAULT 'BASIC',
        p_sender     IN VARCHAR2 DEFAULT NULL,
        p_cc_mail    IN VARCHAR2 DEFAULT NULL,
        p_bcc_mail   IN VARCHAR2 DEFAULT NULL
    )
    IS
        PRAGMA AUTONOMOUS_TRANSACTION;
    BEGIN
        INSERT INTO TB_MAIL_LOG (
            LOG_SEQ, TO_MAIL, CC_MAIL, BCC_MAIL,
            SUBJECT, STATUS, ERROR_MSG, MAIL_TYPE,
            SENDER, SEND_DATE, REG_ID, REG_DATE
        ) VALUES (
            SEQ1_MAIL_LOG.NEXTVAL, p_to_mail, p_cc_mail, p_bcc_mail,
            p_subject, p_status, p_error_msg, p_mail_type,
            p_sender, SYSDATE, USER, SYSDATE
        );
        COMMIT;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
    END P_LOG_MAIL;