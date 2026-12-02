PROCEDURE SYS0001_SAVE_MAIN_DATA(
		P_DATA			IN 		CLOB,
		P_USER_ID		IN 		VARCHAR2,
        O_RESULT_CURSOR    OUT SYS_REFCURSOR
	) IS
		V_ROW_CNT	NUMBER := 0;
		V_ERR_MSG 	VARCHAR2(4000);
	BEGIN
		
		SELECT COUNT(*)
        INTO   V_ROW_CNT
        FROM   JSON_TABLE(P_DATA, '$[*]'
                   COLUMNS (
                       V_EXISTS NUMBER PATH '$'
                   ));
		
		DELETE FROM SCM_ADM_MSG_M
--		WHERE (MSG_ID, LANG_CD) IN (  --  2026.11.26 AJS
		WHERE MSG_ID IN (  --  2026.11.26 AJS
--		    SELECT MSG_ID, LANG_CD  --  2026.11.26 AJS
		    SELECT MSG_ID  --  2026.11.26 AJS
		    FROM (
		        SELECT 
		            V_MSG_ID AS MSG_ID,
		            V_MSG_NM_KO AS KO,
		            V_MSG_NM_EN AS EN,
		            V_MSG_NM_CN AS CN
		        FROM JSON_TABLE(P_DATA, '$[*]'
		            COLUMNS (
		                V_CRUD_TYPE VARCHAR2(20)  PATH '$.CRUD_TYPE',
		                V_MSG_ID    VARCHAR2(200) PATH '$.MSG_ID',
		                V_MSG_NM_KO VARCHAR2(200) PATH '$.MSG_NM_KO',
		                V_MSG_NM_EN VARCHAR2(200) PATH '$.MSG_NM_EN',
		                V_MSG_NM_CN VARCHAR2(200) PATH '$.MSG_NM_CN'
		            ))
		        WHERE V_CRUD_TYPE = 'D'
		    )
--		    UNPIVOT (  --  2026.11.26 AJS
		    UNPIVOT INCLUDE NULLS (  --  2026.11.26 AJS
		        MSG_NM FOR LANG_CD IN (KO AS 'KO', EN AS 'EN', CN AS 'CN')
		    )
		);
        
		MERGE INTO SCM_ADM_MSG_M T
		USING (
			WITH BASE AS (
--	            SELECT   --  2026.11.26 AJS
	            SELECT /*+ MATERIALIZE */   --  2026.11.26 AJS
	                V_CRUD_TYPE AS CRUD_TYPE,
					CASE 
	                    WHEN V_CRUD_TYPE = 'I' AND V_MSG_ID IS NULL THEN SCM_MGR.PKG_NSCM_UI_COMM.FN_GET_TEMP_MSG_SEQ
	                    ELSE V_MSG_ID 
	                END AS MSG_ID,
	                V_MSG_NM_KO AS MSG_NM_KO,
	                V_MSG_NM_EN AS MSG_NM_EN,
	                V_MSG_NM_CN AS MSG_NM_CN,
	                V_MSG_TP_CD AS MSG_TP_CD,
	                V_USE_YN    AS USE_YN
	            FROM JSON_TABLE(P_DATA, '$[*]'
	                COLUMNS (
	                    V_CRUD_TYPE VARCHAR2(20)  PATH '$.CRUD_TYPE',
	                    V_MSG_ID    VARCHAR2(200) PATH '$.MSG_ID',
	                    V_MSG_NM_KO VARCHAR2(200) PATH '$.MSG_NM_KO',
	                    V_MSG_NM_EN VARCHAR2(200) PATH '$.MSG_NM_EN',
	                    V_MSG_NM_CN VARCHAR2(200) PATH '$.MSG_NM_CN',
	                    V_MSG_TP_CD VARCHAR2(20)  PATH '$.MSG_TP_CD',
	                    V_USE_YN    VARCHAR2(1)   PATH '$.USE_YN'
	                ))
				WHERE V_CRUD_TYPE IN ('I', 'M')
	        )
	        SELECT 
	            CRUD_TYPE,
	            MSG_ID,
	            LANG_CD,
	            MSG_NM,
	            MSG_TP_CD,
	            USE_YN
	        FROM BASE
	        UNPIVOT INCLUDE NULLS (
	            MSG_NM FOR LANG_CD IN (
	                MSG_NM_KO AS 'KO', 
	                MSG_NM_EN AS 'EN', 
	                MSG_NM_CN AS 'CN'
	            )
	        )
		) S
		ON (T.MSG_ID = S.MSG_ID AND T.LANG_CD = S.LANG_CD AND S.CRUD_TYPE = 'M')
		WHEN MATCHED THEN
		    UPDATE SET 
		        T.MSG_NM           = S.MSG_NM,
		        T.MSG_TP_CD        = S.MSG_TP_CD,
		        T.USE_YN           = S.USE_YN,
		        T.LAST_UPDATED_BY  = P_USER_ID,
		        T.LAST_UPDATE_DATE = SYSDATE
		WHEN NOT MATCHED THEN
		    INSERT (
		        MSG_ID, LANG_CD, MSG_NM, MSG_TP_CD, USE_YN,
		        CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
		    )
		    VALUES (
		        S.MSG_ID, S.LANG_CD, S.MSG_NM, S.MSG_TP_CD, S.USE_YN,
		        P_USER_ID, SYSDATE, P_USER_ID, SYSDATE
		    );
	   	
		FOR U IN (
			SELECT MSG_ID, MSG_TP_CD, SCM_MGR.PKG_NSCM_UI_COMM.FN_GET_MSG_SEQ(MSG_TP_CD) AS NEW_ID
		 	FROM SCM_ADM_MSG_M
			WHERE MSG_ID LIKE 'MSG_TEMP_SEQ%'
			GROUP BY MSG_ID, MSG_TP_CD
		) LOOP 
		   	UPDATE SCM_ADM_MSG_M M
		   	SET M.MSG_ID = U.NEW_ID
		   	WHERE M.MSG_ID = U.MSG_ID
		   	;
		END LOOP
		;  

		COMMIT;	
	
	    OPEN O_RESULT_CURSOR FOR
	         SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT FROM DUAL;
	
		EXCEPTION
		    WHEN OTHERS THEN
		        ROLLBACK;

				IF SQLCODE = -1 THEN
		            V_ERR_MSG := 'Duplicate key error.';         
	           	    OPEN O_RESULT_CURSOR FOR
			            SELECT '-1' AS CODE, V_ERR_MSG AS MSG, TO_CHAR(0) AS EVENT FROM DUAL;
        		ELSIF SQLCODE = -1400 THEN
   		            V_ERR_MSG := 'Required value is missing.';
	           	    OPEN O_RESULT_CURSOR FOR
			            SELECT '-1' AS CODE, V_ERR_MSG AS MSG, TO_CHAR(0) AS EVENT FROM DUAL;
        		ELSIF SQLCODE = -12899 THEN
		            V_ERR_MSG := 'Maximum data size exceeded.';
	           	    OPEN O_RESULT_CURSOR FOR
			            SELECT '-1' AS CODE, V_ERR_MSG AS MSG, TO_CHAR(0) AS EVENT FROM DUAL;
        		ELSE
			        RAISE_APPLICATION_ERROR(-20001,
			        '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
			        ' / SQLERRM=' || SQLERRM ||
			        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
			        ' / PARAMS=' || '-' );
        		END IF;

	END SYS0001_SAVE_MAIN_DATA;