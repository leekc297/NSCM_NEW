PROCEDURE SYS0003_SAVE_LEVEL_TWO_DATA(
		P_DATA			IN 		CLOB,
		P_USER_ID		IN 		VARCHAR2,
		O_RESULT_CURSOR	OUT		SYS_REFCURSOR
	) IS
	    EX_BIZ_EX       EXCEPTION;
		V_CHILD_CNT		NUMBER := 0;
		V_ERR_MSG 		VARCHAR2(4000);
		V_ROW_CNT 		NUMBER := 0;
	BEGIN
        
        SELECT	COUNT(*)
        INTO	V_CHILD_CNT
        FROM	JSON_TABLE(P_DATA, '$[*]'
            	COLUMNS (
                	V_CRUD_TYPE    		VARCHAR2(200) PATH '$.CRUD_TYPE',
                	V_MNU_ID    		VARCHAR2(200) PATH '$.MNU_ID'
            	)) A
	        INNER JOIN	SCM_ADM_MNU_M B
        		ON	TRIM(A.V_MNU_ID) = B.UPPR_MNU_ID -- park.choyi 2026.04.15 공백제거
		WHERE A.V_CRUD_TYPE = 'D'
		;
	
		IF (V_CHILD_CNT > 0) THEN
	        V_ERR_MSG     := '하위 메뉴가 존재하여 삭제가 불가합니다.';
	        RAISE EX_BIZ_EX;
	    END IF;
                  
		-- DELETE
		DELETE
		FROM	SCM_ADM_MNU_M
        WHERE	MNU_ID IN (
			SELECT TRIM(V_MNU_ID) -- park.choyi 2026.04.15 공백제거
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
	                V_CRUD_TYPE    		VARCHAR2(200) PATH '$.CRUD_TYPE',
                    V_MNU_ID    		VARCHAR2(200) PATH '$.MNU_ID'
                ))
			WHERE V_CRUD_TYPE = 'D'
        );
	   
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
	   
		-- MERGE
		MERGE INTO SCM_ADM_MNU_M T
        USING (
			SELECT -- park.choyi 2026.04.15 공백제거
                TRIM(V_CRUD_TYPE)    AS CRUD_TYPE,
                TRIM(V_LEVEL_ONE_MNU_ID) AS UPPR_MNU_ID,
                TRIM(V_MNU_ID)       AS MNU_ID,
                TRIM(V_MNU_MSG_ID)     AS MNU_MSG_ID,
                TRIM(V_MNU_DESC)       AS MNU_DESC,
                TRIM(V_MNU_URL)        AS MNU_URL,
                TRIM(V_SORT_ORD)       AS SORT_ORD,
                TRIM(V_USE_YN)       AS USE_YN
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE 		VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_LEVEL_ONE_MNU_ID  VARCHAR2(200) PATH '$.LEVEL_ONE_MNU_ID',
                    V_MNU_ID    		VARCHAR2(200) PATH '$.MNU_ID',
                    V_MNU_MSG_ID    	VARCHAR2(200) PATH '$.MNU_MSG_ID',
                    V_MNU_DESC    		VARCHAR2(200) PATH '$.MNU_DESC',
                    V_MNU_URL    		VARCHAR2(200) PATH '$.MNU_URL',
                    V_SORT_ORD    		VARCHAR2(200) PATH '$.SORT_ORD',
                    V_USE_YN    		VARCHAR2(1)   PATH '$.USE_YN'
                ))
			WHERE V_CRUD_TYPE IN ('I', 'M')
        ) M
        ON (T.MNU_ID = M.MNU_ID AND M.CRUD_TYPE = 'M')
        WHEN MATCHED THEN
            UPDATE SET	T.MNU_MSG_ID 		= M.MNU_MSG_ID
            		  , T.MNU_DESC			= M.MNU_DESC
            		  , T.MNU_URL			= M.MNU_URL
            		  , T.SORT_ORD			= M.SORT_ORD
            		  , T.USE_YN			= M.USE_YN
            		  , T.LAST_UPDATED_BY 	= P_USER_ID
            		  , T.LAST_UPDATE_DATE 	= SYSDATE
        WHEN NOT MATCHED THEN
            INSERT (MNU_ID
            	  , UPPR_MNU_ID
            	  , MNU_URL
            	  , MNU_MSG_ID
            	  , MNU_DESC
            	  , SORT_ORD
            	  , MNU_LV_NO
            	  , MNU_TP_CD
            	  , UNIT_TP_CD
            	  , USE_YN
            	  , CREATED_BY
            	  , CREATION_DATE
            	  , LAST_UPDATED_BY
            	  , LAST_UPDATE_DATE)
            VALUES (M.MNU_ID
            	  , M.UPPR_MNU_ID
           	 	  , M.MNU_URL
           	 	  , M.MNU_MSG_ID
           	 	  , M.MNU_DESC
           	 	  , M.SORT_ORD
           	 	  , 2
           	 	  , 'MENU'
           	 	  , '-'
           	 	  , M.USE_YN
           	 	  , P_USER_ID
           	 	  , SYSDATE
           	 	  , P_USER_ID
           	 	  , SYSDATE)
	    ;
	   
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
		
    
    --park.choyi 2026.04.21 ADMIN 권한 자동 부여 Start
    MERGE INTO SCM_ADM_USER_GR_MNU_MPG_M T
    USING (
        SELECT DISTINCT
               'ADMIN'      AS USER_GR_ID
             , J.V_MNU_ID   AS MNU_ID
        FROM JSON_TABLE(
                P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE   VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_MNU_ID      VARCHAR2(200) PATH '$.MNU_ID'
                )
             ) J
        WHERE TRIM(J.V_CRUD_TYPE) IN ('I', 'M')
          AND TRIM(J.V_MNU_ID) IS NOT NULL
    ) S
    ON (T.USER_GR_ID = S.USER_GR_ID AND T.MNU_ID = S.MNU_ID)
    WHEN MATCHED THEN
        UPDATE SET
              T.USE_YN           = 'Y'
            , T.LAST_UPDATED_BY  = P_USER_ID
            , T.LAST_UPDATE_DATE = SYSDATE
        WHERE NVL(T.USE_YN, 'N') <> 'Y'
    WHEN NOT MATCHED THEN
        INSERT (
              USER_GR_ID, MNU_ID, USE_YN
            , CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
        )
        VALUES (
              S.USER_GR_ID, S.MNU_ID, 'Y'
            , P_USER_ID, SYSDATE, P_USER_ID, SYSDATE
        );
        
        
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

	END SYS0003_SAVE_LEVEL_TWO_DATA;