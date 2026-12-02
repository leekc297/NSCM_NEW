PROCEDURE SYS0008_SAVE_BTN_AUTH_DATA(
		P_DATA			IN 		CLOB,
		P_USER_ID		IN 		VARCHAR2,
		O_RESULT_CURSOR	OUT		SYS_REFCURSOR
	) IS
	    EX_BIZ_EX       	EXCEPTION;
		V_MNU_AUTH_NULL_CNT	NUMBER := 0;
		V_ERR_MSG 			VARCHAR2(4000);
		V_ROW_CNT			NUMBER := 0;
	BEGIN
		
		SELECT  COUNT(*)
		INTO    V_MNU_AUTH_NULL_CNT
		FROM    JSON_TABLE(P_DATA, '$[*]'
		            COLUMNS (
		                V_CRUD_TYPE     VARCHAR2(20)  PATH '$.CRUD_TYPE',
		                V_USER_GR_ID    VARCHAR2(200) PATH '$.USER_GR_ID',
		                V_MNU_ID        VARCHAR2(200) PATH '$.MNU_ID',
		                V_BTN_AUTH_YN   VARCHAR2(1)   PATH '$.BTN_AUTH_YN'
		            )) A
		LEFT OUTER JOIN SCM_ADM_USER_GR_MNU_MPG_M B
		    ON  A.V_USER_GR_ID = B.USER_GR_ID
		    AND A.V_MNU_ID = B.MNU_ID
		    AND B.USE_YN = 'Y'  --  2026.11.26 AJS
		WHERE A.V_CRUD_TYPE = 'M'
		AND   A.V_BTN_AUTH_YN = 'Y'
		AND   B.USER_GR_ID IS NULL
		;
		
		IF (V_MNU_AUTH_NULL_CNT > 0) THEN
		    V_ERR_MSG := '메뉴 권한을 먼저 부여하고 하위 버튼 권한을 부여하세요.';
		    RAISE EX_BIZ_EX;
		END IF;
		
    --park.choyi 2026.04.13 권한 DELETE 대신 USE_YN으로 관리
    /*
		DELETE
		FROM	SCM_ADM_USER_GR_MNU_BTN_MPG_M
        WHERE	(USER_GR_ID, MNU_ID, SHT_NM, MNU_BTN_CD) IN (
			SELECT V_USER_GR_ID, V_MNU_ID, V_SHT_NM, V_MNU_BTN_CD
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE 	VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_USER_GR_ID    VARCHAR2(200) PATH '$.USER_GR_ID',
                    V_MNU_ID    	VARCHAR2(200) PATH '$.MNU_ID',
                    V_SHT_NM    	VARCHAR2(200) PATH '$.SHT_NM',
                    V_MNU_BTN_CD    VARCHAR2(200) PATH '$.MNU_BTN_CD',
                    V_BTN_AUTH_YN   VARCHAR2(1)   PATH '$.BTN_AUTH_YN'
                ))
			WHERE V_CRUD_TYPE = 'M'
        );
			    
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
    */
		MERGE INTO SCM_ADM_USER_GR_MNU_BTN_MPG_M T
        USING (
			SELECT V_USER_GR_ID	AS USER_GR_ID
				 , V_MNU_ID		AS MNU_ID
				 , V_SHT_NM		AS SHT_NM
				 , V_MNU_BTN_CD	AS MNU_BTN_CD
				 , V_BTN_AUTH_YN	AS BTN_AUTH_YN --park.choyi 2026.04.13 권한 DELETE 대신 USE_YN으로 관리
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE 	VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_USER_GR_ID    VARCHAR2(200) PATH '$.USER_GR_ID',
                    V_MNU_ID    	VARCHAR2(200) PATH '$.MNU_ID',
                    V_SHT_NM    	VARCHAR2(200) PATH '$.SHT_NM',
                    V_MNU_BTN_CD    VARCHAR2(200) PATH '$.MNU_BTN_CD',
                    V_BTN_AUTH_YN   VARCHAR2(1)   PATH '$.BTN_AUTH_YN'
                ))
			WHERE V_CRUD_TYPE = 'M'
			--AND	  V_BTN_AUTH_YN = 'Y' -- 권한 추가 --park.choyi 2026.04.13 권한 DELETE 대신 USE_YN으로 관리
        ) M
        ON (T.USER_GR_ID = M.USER_GR_ID AND T.MNU_ID = M.MNU_ID AND T.SHT_NM = M.SHT_NM AND T.MNU_BTN_CD = M.MNU_BTN_CD)
        WHEN MATCHED THEN --park.choyi 2026.04.13 권한 DELETE 대신 USE_YN으로 관리
            UPDATE
               SET T.USE_YN           = M.BTN_AUTH_YN
                 , T.LAST_UPDATED_BY  = P_USER_ID
                 , T.LAST_UPDATE_DATE = SYSDATE
        WHEN NOT MATCHED THEN
            INSERT (USER_GR_ID
            	  , MNU_ID
            	  , SHT_NM
            	  , MNU_BTN_CD
            	  , USE_YN
            	  , CREATED_BY
            	  , CREATION_DATE
            	  , LAST_UPDATED_BY
            	  , LAST_UPDATE_DATE)
            VALUES (M.USER_GR_ID
           	 	  , M.MNU_ID
           	 	  , M.SHT_NM
           	 	  , M.MNU_BTN_CD
--         	 	  , 'Y'  --  2026.11.26 AJS
           	 	  , NVL(M.BTN_AUTH_YN, 'Y')  --  2026.11.26 AJS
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
			WHEN EX_BIZ_EX THEN
				ROLLBACK;
			
		        OPEN O_RESULT_CURSOR FOR
		            SELECT '-1' AS CODE, V_ERR_MSG AS MSG, TO_CHAR(0) AS EVENT FROM DUAL;
		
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
		
	END SYS0008_SAVE_BTN_AUTH_DATA;