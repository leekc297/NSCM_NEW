PROCEDURE SYS0002_SAVE_MAIN_DATA(
		P_DATA			IN 		CLOB,
		P_USER_ID		IN 		VARCHAR2,
		O_RESULT_CURSOR	OUT		SYS_REFCURSOR
	) IS
		V_ROW_CNT	NUMBER := 0;
		V_ERR_MSG 	VARCHAR2(4000);
	BEGIN
		
		--  2026.11.26 AJS (START)
		DELETE
		  FROM SCM_ADM_USER_GR_UNIT_AUTH_MPG_M
		 WHERE USER_ID IN (
		        SELECT V_USER_ID
		          FROM JSON_TABLE(P_DATA, '$[*]'
		               COLUMNS (
		                   V_CRUD_TYPE VARCHAR2(20)  PATH '$.CRUD_TYPE',
		                   V_USER_ID    VARCHAR2(200) PATH '$.USER_ID'
		               ))
		         WHERE V_CRUD_TYPE = 'D'
		       );
		DELETE
		  FROM SCM_ADM_USER_GR_MPG_M
		 WHERE USER_ID IN (
		        SELECT V_USER_ID
		          FROM JSON_TABLE(P_DATA, '$[*]'
		               COLUMNS (
		                   V_CRUD_TYPE VARCHAR2(20)  PATH '$.CRUD_TYPE',
		                   V_USER_ID    VARCHAR2(200) PATH '$.USER_ID'
		               ))
		         WHERE V_CRUD_TYPE = 'D'
		       );
		--  2026.11.26 AJS (END)
		DELETE FROM SCM_ADM_USER_M
		WHERE USER_ID IN (
		    SELECT V_USER_ID
		    FROM JSON_TABLE(P_DATA, '$[*]'
		        COLUMNS (
		            V_CRUD_TYPE VARCHAR2(20)  PATH '$.CRUD_TYPE',
		            V_USER_ID    VARCHAR2(200) PATH '$.USER_ID'
		        ))
		    WHERE V_CRUD_TYPE = 'D'
		);
		
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
	   
		-- MERGE
		MERGE INTO SCM_ADM_USER_M T
        USING (
			SELECT 
                V_CRUD_TYPE 		AS CRUD_TYPE,
                V_USER_ID    		AS USER_ID,
                V_USER_NM    		AS USER_NM,
                V_USER_ENG_NM    	AS USER_ENG_NM,
                --V_USER_EML    		AS USER_EML,
                -- V_DEPT_ID    		AS DEPT_ID,
                CASE WHEN V_CRUD_TYPE = 'I'
                     THEN NVL((SELECT MAX(SA.DEPT_ID)
                                 FROM SCM_MST_SSO_USER_INFO SA
                                WHERE SA.USER_ID = V_USER_ID), V_DEPT_ID)
                     ELSE V_DEPT_ID
                END AS DEPT_ID,
                --V_USER_HPHN    		AS USER_HPHN,
                V_LANG_CD    		AS LANG_CD,
                V_TMZ_CD    		AS TMZ_CD,
                V_PERM_KEP_CNC_YN   AS PERM_KEP_CNC_YN,
                V_USE_YN    		AS USE_YN
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE 		VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_USER_ID    		VARCHAR2(200) PATH '$.USER_ID',
                    V_USER_NM    		VARCHAR2(200) PATH '$.USER_NM',
                    V_USER_ENG_NM 		VARCHAR2(200) PATH '$.USER_ENG_NM',
                    --V_USER_EML    		VARCHAR2(200) PATH '$.USER_EML',
                    V_DEPT_ID    		VARCHAR2(200) PATH '$.DEPT_ID',
                    --V_USER_HPHN   		VARCHAR2(200) PATH '$.USER_HPHN',
                    V_LANG_CD    		VARCHAR2(200) PATH '$.LANG_CD',
                    V_TMZ_CD    		VARCHAR2(200) PATH '$.TMZ_CD',
                    V_PERM_KEP_CNC_YN   VARCHAR2(1)   PATH '$.PERM_KEP_CNC_YN',
                    V_USE_YN    		VARCHAR2(1)   PATH '$.USE_YN'
                ))
			WHERE V_CRUD_TYPE IN ('I', 'M')
        ) M
--      ON (T.USER_ID = M.USER_ID AND M.CRUD_TYPE = 'M')  --  2026.11.26 AJS
        ON (T.USER_ID = M.USER_ID)  --  2026.11.26 AJS
        WHEN MATCHED THEN
            UPDATE SET	T.USER_NM 			= M.USER_NM
            		  , T.USER_ENG_NM		= M.USER_ENG_NM
            		  --, T.USER_EML			= M.USER_EML
            		  , T.DEPT_ID			= M.DEPT_ID
            		  --, T.USER_HPHN			= M.USER_HPHN
            		  , T.LANG_CD 			= LANG_CD
            		  , T.TMZ_CD 			= TMZ_CD
            		  , T.PERM_KEP_CNC_YN 	= PERM_KEP_CNC_YN
            		  , T.USE_YN 			= USE_YN
            		  , T.LAST_UPDATED_BY 	= P_USER_ID
            		  , T.LAST_UPDATE_DATE 	= SYSDATE
        WHEN NOT MATCHED THEN
            INSERT (USER_ID
            	  , USER_NM
            	  , USER_ENG_NM
            	  --, USER_EML
            	  , DEPT_ID
            	  --, USER_HPHN
            	  , LANG_CD
            	  , TMZ_CD
            	  , PERM_KEP_CNC_YN
            	  , USE_YN
            	  , CREATED_BY
            	  , CREATION_DATE
            	  , LAST_UPDATED_BY
            	  , LAST_UPDATE_DATE)
            VALUES (M.USER_ID
            	  , M.USER_NM
            	  , M.USER_ENG_NM
            	  --, M.USER_EML
            	  , M.DEPT_ID
            	  --, M.USER_HPHN
            	  , M.LANG_CD
            	  , M.TMZ_CD
            	  , M.PERM_KEP_CNC_YN
           	 	  , M.USE_YN
           	 	  , P_USER_ID
           	 	  , SYSDATE
           	 	  , P_USER_ID
           	 	  , SYSDATE)
	    ;
	   
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
		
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
		
	END SYS0002_SAVE_MAIN_DATA;