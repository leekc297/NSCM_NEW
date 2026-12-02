PROCEDURE P_SEND_MAIL (
        p_to_mail        IN VARCHAR2,
        p_subject        IN VARCHAR2,
        p_body_contents  IN VARCHAR2,
        p_html_yn        IN VARCHAR2 DEFAULT 'N',
        p_sender         IN VARCHAR2 DEFAULT 'scmpi@lgensol.com',
        p_cc_mail        IN VARCHAR2 DEFAULT NULL,
        p_bcc_mail       IN VARCHAR2 DEFAULT NULL
    )
    IS
        v_mime_type VARCHAR2(100);
        v_to_mail   VARCHAR2(4000);
        v_cc_mail   VARCHAR2(4000);
        v_bcc_mail  VARCHAR2(4000);
        v_subject   VARCHAR2(4000) := F_TEST_SUBJECT(p_subject);

    BEGIN
        -- 구분자 통일 (세미콜론 -> 콤마)
        v_to_mail  := F_NORMALIZE_DELIM(p_to_mail);
        v_cc_mail  := F_NORMALIZE_DELIM(p_cc_mail);
        v_bcc_mail := F_NORMALIZE_DELIM(p_bcc_mail);

        -- 수신자 유효성 체크
        IF v_to_mail IS NULL THEN
            P_LOG_MAIL(v_to_mail, v_subject, 'FAIL', '수신자 없음', 'BASIC', p_sender);
            RETURN;
        END IF;

        IF (p_html_yn = 'Y') THEN
            v_mime_type := 'text/html; charset=UTF-8';
        ELSE
            v_mime_type := 'text/plain; charset=UTF-8';
        END IF;

        /* 2026.11.11 HSD 개발 서버에서는 메일 발송하지 않음 */
        IF SYS_CONTEXT('USERENV', 'DB_NAME') LIKE 'OCGSCMD%' THEN
            NULL;
        ELSE
            NULL;
        /*
        UTL_MAIL.SEND(
            sender     => p_sender,
            recipients => v_to_mail,
            cc         => v_cc_mail,
            bcc        => v_bcc_mail,
            subject    => v_subject,
            message    => p_body_contents,
            mime_type  => v_mime_type
        );
        */
        END IF;

        P_LOG_MAIL(v_to_mail, v_subject, 'SUCCESS', NULL, 'BASIC', p_sender, v_cc_mail, v_bcc_mail);

    EXCEPTION
        WHEN OTHERS THEN
            P_LOG_MAIL(v_to_mail, v_subject, 'FAIL', SQLERRM, 'BASIC', p_sender, v_cc_mail, v_bcc_mail);
            RAISE;
    END P_SEND_MAIL;