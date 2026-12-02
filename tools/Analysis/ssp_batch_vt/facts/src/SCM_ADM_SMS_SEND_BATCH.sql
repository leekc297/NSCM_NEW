PROCEDURE           "SCM_ADM_SMS_SEND_BATCH" 
(

	-- Add the parameters for the stored procedure here
	p_category_id				INTEGER,
	p_plan_type				VARCHAR2  DEFAULT ''
)
/*
 * Program ID   : SCM_ADM_SMS_SEND_BATCH
 * Description  : SMS 발송 BATCH
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018/05/14   hwyoon         Initial Release PJ20170278 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018/05/21   hwyoon         Plan Type 파라미터 추가(송신 메세지에 파라미터 내용 삽입)
 * 2018/09/28   ygkim          발신자 01099999999로 변경
 * 2019/06/19	hwyoon         문자발송 시 모듈 별 표시 추가
 * 2024/11/30	kimcd          PJ20249346 SCP 개선과제 이행 : 야간 주말에 speed call 대표 전화로 SMS 전송
  * 2026.03.24	김준규			[PJ20264226] NextSCM Pilot 설계 및 개발
 */
AS

    v_result VARCHAR2(4000 CHAR);
    v_message_content VARCHAR2(4000 CHAR);
    v_sms_phone VARCHAR2(50 CHAR);
    v_sms_send_phone VARCHAR2(50 CHAR);
    v_use_type_code VARCHAR2(10 CHAR);
    v_module_code VARCHAR2(30 CHAR);
    v_program_name VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
    v_log_type VARCHAR2(30 CHAR);
    n_log_count INTEGER := 0;
    v_log_message VARCHAR2(1000 CHAR);
    v_description VARCHAR2(500 CHAR);
    d_event_date DATE;
    V_WEEKDAY INTEGER := TO_NUMBER(TO_CHAR(SYSDATE, 'D'));
    V_LHOUR INTEGER := EXTRACT(HOUR FROM CAST(SYSDATE AS TIMESTAMP));
    v_error_message VARCHAR2(1000 CHAR);
    v_in_para_data   CLOB;
    v_step           VARCHAR2(4000 CHAR) := NULL;
    v_fetch_status INTEGER;
    CUR_SEND SYS_REFCURSOR;
    CUR_SPEED_CALL_SEND SYS_REFCURSOR;
    v_cnt_1  INTEGER := 0;
    v_cnt_2  INTEGER := 0;
BEGIN

    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        v_program_name := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;

    v_in_para_data := JSON_OBJECT(
        'p_category_id' VALUE p_category_id,
        'p_plan_type' VALUE p_plan_type
    );

	/********************************************************************************
	* 임시테이블만들기
	********************************************************************************/
--	EXECUTE IMMEDIATE 'TRUNCATE TABLE GT_SASS_TBLSMSSENDBATCH';  --  2026.11.26 AJS
	DELETE FROM GT_SASS_TBLSMSSENDBATCH;  --  2026.11.26 AJS

	v_result := NULL;
	v_result := v_result || '        SELECT b.message_content ' ||  CHR(10);
	v_result := v_result || '              ,c.sms_phone ' ||  CHR(10);
	v_result := v_result || '              ,a.use_type_code ' ||  CHR(10);
	v_result := v_result || '              ,a.module_code ' ||  CHR(10);
	v_result := v_result || '          FROM SCM_ADM_RECIPIENT_LIST a ' ||  CHR(10);
	v_result := v_result || '         INNER JOIN SCM_ADM_RECIPIENT_MESSAGE b ' ||  CHR(10);
	v_result := v_result || '            ON a.CATEGORY_ID = b.CATEGORY_ID  ' ||  CHR(10);
	v_result := v_result || '         INNER JOIN SCM_ADM_RECIPIENT_SMS_ASSIGN c   ' ||  CHR(10);
	v_result := v_result || '            ON a.CATEGORY_ID = c.CATEGORY_ID ' ||  CHR(10);
	v_result := v_result || '         WHERE a.CATEGORY_ID ='  || TO_CHAR(p_category_id) ||  CHR(10);
	v_result := v_result || '              AND a.VALID_YN = ''Y'' ' ||  CHR(10);

	EXECUTE IMMEDIATE 'INSERT /*+ NO_PARALLEL */ INTO GT_SASS_TBLSMSSENDBATCH ' || v_result;

	-- TODO: CURSOR-->BULK COLLECT 변환 필요
    -- CUR_SEND CURSOR FOR
	OPEN CUR_SEND FOR SELECT message_content, sms_phone, use_type_code, module_code FROM GT_SASS_TBLSMSSENDBATCH;

	-- BEGIN TRY (Oracle: EXCEPTION 블록으로 대체)
		-- 시작 LOG
		v_log_type := 'START';
		v_log_message := '########## Start of procedure ##########';
		v_description := NULL;
		d_event_date := SYSTIMESTAMP;
		PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

		FETCH CUR_SEND INTO v_message_content, v_sms_phone, v_use_type_code, v_module_code;
		v_fetch_status := CASE WHEN CUR_SEND%FOUND THEN 0 ELSE -1 END;

		WHILE v_fetch_status = 0 LOOP

				BEGIN
					IF p_plan_type IS NOT NULL THEN
						v_message_content := '['  || v_module_code ||  ']' || p_plan_type || ' ' || v_message_content;
				END IF;
				END;

				v_sms_send_phone := NULL;
				v_sms_send_phone := '01099999999';

				INSERT INTO XIF_IFS_SMS_DATA_SN
				(IF_TYPE, IF_ID, IF_INS_DATE, IF_FLAG, TR_SENDSTAT, TR_MSGTYPE, TR_PHONE, TR_CALLBACK, TR_MSG)
				VALUES
				('S', 'OFP0_OSMS_SMS', SYSDATE, 'N', '0', '0', v_sms_phone, v_sms_send_phone, v_message_content);

				--SMS 발송 LOG 저장
				SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG(v_use_type_code
								,p_category_id
								,v_sms_phone
								,v_message_content
								,NULL
								,NULL
								,NULL
								,NULL
								,NULL
								,NULL
								,NULL
								,NULL
								,NULL --p_send_pgm
								,v_sms_phone);

				FETCH CUR_SEND INTO v_message_content, v_sms_phone, v_use_type_code, v_module_code;

			v_fetch_status := CASE WHEN CUR_SEND%FOUND THEN 0 ELSE -1 END;
			END LOOP;

		CLOSE CUR_SEND;


--		EXECUTE IMMEDIATE 'TRUNCATE TABLE GT_SASS_TBLSMSSENDBATCH';  --  2026.11.26 AJS
		DELETE FROM GT_SASS_TBLSMSSENDBATCH;  --  2026.11.26 AJS



		--DROP TABLE GT_SASS_TBLSMSSENDBATCH
-- -----------------------------------------------------------------------------------------
-- 2024-11-30	kimcd PJ20249346 SCP 개선과제 이행 : 야간 주말에 speed call 대표 전화로 SMS 전송 시작

        IF  V_WEEKDAY IN  (1,7)  OR V_LHOUR < 9 OR V_LHOUR > 18 THEN
	            -- TODO: CURSOR-->BULK COLLECT 변환 필요
    -- CUR_SPEED_CALL_SEND CURSOR FOR
                    OPEN CUR_SPEED_CALL_SEND FOR SELECT ATTRIBUTE1    MESSAGE_CONTENT
	                      ,ATTRIBUTE2 SMS_PHONE
				          ,ATTRIBUTE3 USE_TYPE_CODE
					      ,ATTRIBUTE4 MODULE_CODE
	                FROM   SCM_ADM_LOOKUP_MASTER_DETAIL AMD
	                WHERE  AMD.LOOKUP_TYPE = 'SPEED_CALL_CATEGORY_ID'
				    AND    AMD.VALID_YN      = 'Y'
				    AND    AMD.SEGMENT1      = TO_CHAR(p_category_id);

		        FETCH CUR_SPEED_CALL_SEND INTO v_message_content, v_sms_phone, v_use_type_code, v_module_code;
		        v_fetch_status := CASE WHEN CUR_SPEED_CALL_SEND%FOUND THEN 0 ELSE -1 END;

		        WHILE v_fetch_status = 0 LOOP
				    BEGIN
					    IF p_plan_type IS NOT NULL THEN
						    v_message_content := '['  || v_module_code ||  ']' || p_plan_type || ' ' || v_message_content;
				    END IF;
				    END;

				    v_sms_send_phone := NULL;
				    v_sms_send_phone := '01099999999';

				    INSERT INTO XIF_IFS_SMS_DATA_SN
				    (IF_TYPE, IF_ID, IF_INS_DATE, IF_FLAG, TR_SENDSTAT, TR_MSGTYPE, TR_PHONE, TR_CALLBACK, TR_MSG)
				    VALUES
				    ('S', 'OFP0_OSMS_SMS', SYSDATE, 'N', '0', '0', v_sms_phone, v_sms_send_phone, v_message_content);

				    --SMS 발송 LOG 저장
				    SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG(v_use_type_code
				    				,p_category_id
				    				,v_sms_phone
				    				,v_message_content
				    				,NULL
				    				,NULL
				    				,NULL
				    				,NULL
				    				,NULL
				    				,NULL
				    				,NULL
				    				,NULL
				    				,NULL --p_send_pgm
				    				,v_sms_phone);

				    FETCH CUR_SPEED_CALL_SEND INTO v_message_content, v_sms_phone, v_use_type_code, v_module_code;

			    v_fetch_status := CASE WHEN CUR_SPEED_CALL_SEND%FOUND THEN 0 ELSE -1 END;
			    END LOOP;

		        CLOSE CUR_SPEED_CALL_SEND;
		    END IF;
-- 2024-11-30	kimcd PJ20249346 SCP 개선과제 이행 : 야간 주말에 speed call 대표 전화로 SMS 전송 종료
-- -----------------------------------------------------------------------------------------
		v_log_type := 'END';
		v_log_message := '########## END of procedure ##########';
		v_description := NULL;
		d_event_date := SYSTIMESTAMP;
		PR_SCM_SYS_LOG_BATCH(v_program_name, v_log_type, n_log_count, v_log_message, v_description, d_event_date);

		COMMIT;

	EXCEPTION
	    WHEN OTHERS THEN
	        v_error_message := SUBSTR(SQLERRM, 1, 1000);
	        PR_SCM_SYS_LOG_BATCH(
	            v_program_name, 'ERROR', 0, SQLERRM, NULL, SYSDATE,
            p_in_para_data => v_in_para_data,
            p_sql_err_code => SQLCODE,
            p_sql_err_msg  => SQLERRM,
            p_sql_backtrace => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE
	        );
	        SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('ERROR', p_category_id, 'MAIN ERROR', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, v_error_message, NULL);
	        COMMIT;
END;