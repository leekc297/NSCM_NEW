PROCEDURE SYS0008_SAVE_MNU_AUTH_DATA(
		P_DATA			IN 		CLOB,
		P_USER_ID		IN 		VARCHAR2,
		O_RESULT_CURSOR	OUT		SYS_REFCURSOR
	) IS
	    EX_BIZ_EX       EXCEPTION;
		V_BTN_AUTH_CNT	NUMBER := 0;
		V_ERR_MSG 		VARCHAR2(4000);
		V_ROW_CNT		NUMBER := 0;
	BEGIN
		
        SELECT	COUNT(*)
        INTO	V_BTN_AUTH_CNT
        FROM	JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE 	VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_USER_GR_ID    VARCHAR2(200) PATH '$.USER_GR_ID',
                    V_MNU_ID    	VARCHAR2(200) PATH '$.MNU_ID',
                    V_MNU_AUTH_YN   VARCHAR2(1)   PATH '$.MNU_AUTH_YN'
                )) A
	        INNER JOIN	SCM_ADM_USER_GR_MNU_BTN_MPG_M B
        		ON	A.V_USER_GR_ID = B.USER_GR_ID
        		AND A.V_MNU_ID = B.MNU_ID
            AND B.USE_YN = 'Y' --park.choyi 2026.04.15 USE_YN이 'Y'인 대상만 권한 확인
		WHERE A.V_CRUD_TYPE = 'M'
		AND	  A.V_MNU_AUTH_YN = 'N'
		;
	
		IF (V_BTN_AUTH_CNT > 0) THEN
		    V_ERR_MSG := '버튼 권한을 먼저 회수하고 상위 메뉴 권한을 회수하세요.';
	        RAISE EX_BIZ_EX;
	    END IF;
		
    --park.choyi 2026.04.13 권한 DELETE 대신 USE_YN으로 관리
    /*
		DELETE
		FROM	SCM_ADM_USER_GR_MNU_MPG_M
        WHERE	(USER_GR_ID, MNU_ID) IN (
			SELECT V_USER_GR_ID, V_MNU_ID
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE 	VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_USER_GR_ID    VARCHAR2(200) PATH '$.USER_GR_ID',
                    V_MNU_ID    	VARCHAR2(200) PATH '$.MNU_ID',
                    V_MNU_AUTH_YN   VARCHAR2(1)   PATH '$.MNU_AUTH_YN'
                ))
			WHERE V_CRUD_TYPE = 'M'
        );
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
		*/

		MERGE INTO SCM_ADM_USER_GR_MNU_MPG_M T
        USING (
			SELECT V_USER_GR_ID	AS USER_GR_ID
				 , V_MNU_ID		AS MNU_ID
         , V_MNU_AUTH_YN	AS MNU_AUTH_YN --park.choyi 2026.04.13 권한 DELETE 대신 USE_YN으로 관리
            FROM JSON_TABLE(P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE 	VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_USER_GR_ID    VARCHAR2(200) PATH '$.USER_GR_ID',
                    V_MNU_ID    	VARCHAR2(200) PATH '$.MNU_ID',
                    V_MNU_AUTH_YN   VARCHAR2(1)   PATH '$.MNU_AUTH_YN'
                ))
			WHERE V_CRUD_TYPE = 'M'
			--AND	  V_MNU_AUTH_YN = 'Y' -- 권한 추가 --park.choyi 2026.04.13 권한 DELETE 대신 USE_YN으로 관리
        ) M
        ON (T.USER_GR_ID = M.USER_GR_ID AND T.MNU_ID = M.MNU_ID)
        WHEN MATCHED THEN --park.choyi 2026.04.13 권한 DELETE 대신 USE_YN으로 관리
            UPDATE
               SET T.USE_YN           = M.MNU_AUTH_YN
                 , T.LAST_UPDATED_BY  = P_USER_ID
                 , T.LAST_UPDATE_DATE = SYSDATE
        WHEN NOT MATCHED THEN
            INSERT (USER_GR_ID
            	  , MNU_ID
            	  , USE_YN
            	  , CREATED_BY
            	  , CREATION_DATE
            	  , LAST_UPDATED_BY
            	  , LAST_UPDATE_DATE)
            VALUES (M.USER_GR_ID
           	 	  , M.MNU_ID
--         	 	  , 'Y'  --  2026.11.26 AJS
           	 	  , NVL(M.MNU_AUTH_YN, 'Y')  --  2026.11.26 AJS
           	 	  , P_USER_ID
           	 	  , SYSDATE
           	 	  , P_USER_ID
           	 	  , SYSDATE)
	    ;
	   
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;

    --park.choyi 2026.04.15 상위(1/2레벨) 권한 관리 Start
    MERGE INTO SCM_ADM_USER_GR_MNU_MPG_M T
    USING (
        SELECT DISTINCT V_USER_GR_ID AS USER_GR_ID
             , LEVEL_ONE_MNU_ID      AS MNU_ID
        FROM JSON_TABLE(
            P_DATA, '$[*]'
            COLUMNS (
                V_CRUD_TYPE           VARCHAR2(20)  PATH '$.CRUD_TYPE',
                V_USER_GR_ID          VARCHAR2(200) PATH '$.USER_GR_ID',
                V_MNU_AUTH_YN         VARCHAR2(1)   PATH '$.MNU_AUTH_YN',
                LEVEL_ONE_MNU_ID      VARCHAR2(200) PATH '$.LEVEL_ONE_MNU_ID'
            )
        )
        WHERE V_CRUD_TYPE = 'M'
          AND V_MNU_AUTH_YN = 'Y'
          AND TRIM(LEVEL_ONE_MNU_ID) IS NOT NULL

        UNION

        SELECT DISTINCT V_USER_GR_ID AS USER_GR_ID
             , LEVEL_TWO_MNU_ID      AS MNU_ID
        FROM JSON_TABLE(
            P_DATA, '$[*]'
            COLUMNS (
                V_CRUD_TYPE           VARCHAR2(20)  PATH '$.CRUD_TYPE',
                V_USER_GR_ID          VARCHAR2(200) PATH '$.USER_GR_ID',
                V_MNU_AUTH_YN         VARCHAR2(1)   PATH '$.MNU_AUTH_YN',
                LEVEL_TWO_MNU_ID      VARCHAR2(200) PATH '$.LEVEL_TWO_MNU_ID'
            )
        )
        WHERE V_CRUD_TYPE = 'M'
          AND V_MNU_AUTH_YN = 'Y'
          AND TRIM(LEVEL_TWO_MNU_ID) IS NOT NULL
    ) P
    ON (T.USER_GR_ID = P.USER_GR_ID AND T.MNU_ID = P.MNU_ID)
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
              P.USER_GR_ID, P.MNU_ID, 'Y'
            , P_USER_ID, SYSDATE, P_USER_ID, SYSDATE
        );


		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
    
    UPDATE SCM_ADM_USER_GR_MNU_MPG_M P2
       SET P2.USE_YN           = 'N'
         , P2.LAST_UPDATED_BY  = P_USER_ID
         , P2.LAST_UPDATE_DATE = SYSDATE
     WHERE EXISTS (
            SELECT 1
            FROM JSON_TABLE(
                P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE         VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_USER_GR_ID        VARCHAR2(200) PATH '$.USER_GR_ID',
                    V_MNU_AUTH_YN       VARCHAR2(1)   PATH '$.MNU_AUTH_YN',
                    LEVEL_TWO_MNU_ID    VARCHAR2(200) PATH '$.LEVEL_TWO_MNU_ID'
                )
            ) J
            WHERE J.V_CRUD_TYPE = 'M'
              AND J.V_MNU_AUTH_YN = 'N'
              AND J.V_USER_GR_ID = P2.USER_GR_ID
              AND J.LEVEL_TWO_MNU_ID = P2.MNU_ID
        )
       AND NOT EXISTS (
            SELECT 1
            FROM SCM_ADM_MNU_M C3
            JOIN SCM_ADM_USER_GR_MNU_MPG_M M3
              ON M3.MNU_ID = C3.MNU_ID
             AND M3.USER_GR_ID = P2.USER_GR_ID
             AND M3.USE_YN = 'Y'
            WHERE C3.UPPR_MNU_ID = P2.MNU_ID
        );
        
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;

    UPDATE SCM_ADM_USER_GR_MNU_MPG_M P1
       SET P1.USE_YN           = 'N'
         , P1.LAST_UPDATED_BY  = P_USER_ID
         , P1.LAST_UPDATE_DATE = SYSDATE
     WHERE EXISTS (
            SELECT 1
            FROM JSON_TABLE(
                P_DATA, '$[*]'
                COLUMNS (
                    V_CRUD_TYPE         VARCHAR2(20)  PATH '$.CRUD_TYPE',
                    V_USER_GR_ID        VARCHAR2(200) PATH '$.USER_GR_ID',
                    V_MNU_AUTH_YN       VARCHAR2(1)   PATH '$.MNU_AUTH_YN',
                    LEVEL_ONE_MNU_ID    VARCHAR2(200) PATH '$.LEVEL_ONE_MNU_ID'
                )
            ) J
            WHERE J.V_CRUD_TYPE = 'M'
              AND J.V_MNU_AUTH_YN = 'N'
              AND J.V_USER_GR_ID = P1.USER_GR_ID
              AND J.LEVEL_ONE_MNU_ID = P1.MNU_ID
        )
       AND NOT EXISTS (
            SELECT 1
            FROM SCM_ADM_MNU_M C2
            JOIN SCM_ADM_USER_GR_MNU_MPG_M M2
              ON M2.MNU_ID = C2.MNU_ID
             AND M2.USER_GR_ID = P1.USER_GR_ID
             AND M2.USE_YN = 'Y'
            WHERE C2.UPPR_MNU_ID = P1.MNU_ID
        );
        
		V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
    
    --park.choyi 2026.04.15 상위(1/2레벨) 권한 관리 End
    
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
		
	END SYS0008_SAVE_MNU_AUTH_DATA;