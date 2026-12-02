PROCEDURE P_SYS0010_SAVE_LOOKUP_MASTER_DETAIL (
        P_DATA           IN CLOB
      , P_USER_ID        IN VARCHAR2
      , O_RESULT_CURSOR  OUT SYS_REFCURSOR
  )
/*
 * Program ID   : P_SYS0010_SAVE_LOOKUP_MASTER_DETAIL
 * Description  : Lookup Values 등록,수정(AS-IS : SCM0003_SAVE_LOOKUP_MASTER_DETAIL)
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2017/12/14   byunghunjung   Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2019/01/29	hwyoon			[PS02199094B] GSCM(DM/SCP) SM운영/유지보수 LTRIM, RTRIM 적용
 * 2026.04.21   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 */

  IS
        V_CRUD_TYPE      VARCHAR2(1);
        V_LOOKUP_TYPE      VARCHAR2(200);
        V_DESCRIPTION      VARCHAR2(1000);
        V_DISPLAY_SEQ      NUMBER;
        V_VALID_YN         VARCHAR2(2);
        V_SEGMENT1         VARCHAR2(100);
        V_SEGMENT2         VARCHAR2(100);
        V_SEGMENT3         VARCHAR2(100);
        V_SEGMENT4         VARCHAR2(100);
        V_SEGMENT5         VARCHAR2(100);
        V_SEGMENT1_KEY     VARCHAR2(100);
        V_SEGMENT2_KEY     VARCHAR2(100);
        V_SEGMENT3_KEY     VARCHAR2(100);
        V_SEGMENT4_KEY     VARCHAR2(100);
        V_SEGMENT5_KEY     VARCHAR2(100);
--        V_ATTRIBUTE1       VARCHAR2(100);
        V_ATTRIBUTE1       VARCHAR2(150);
--        V_ATTRIBUTE2       VARCHAR2(100);
        V_ATTRIBUTE2       VARCHAR2(150);
--        V_ATTRIBUTE3       VARCHAR2(100);
        V_ATTRIBUTE3       VARCHAR2(150);
--        V_ATTRIBUTE4       VARCHAR2(100);
        V_ATTRIBUTE4       VARCHAR2(150);
--        V_ATTRIBUTE5       VARCHAR2(100);
        V_ATTRIBUTE5       VARCHAR2(150);
--        V_ATTRIBUTE6       VARCHAR2(100);
        V_ATTRIBUTE6       VARCHAR2(150);
--        V_ATTRIBUTE7       VARCHAR2(100);
        V_ATTRIBUTE7       VARCHAR2(150);
--        V_ATTRIBUTE8       VARCHAR2(100);
        V_ATTRIBUTE8       VARCHAR2(150);
--        V_ATTRIBUTE9       VARCHAR2(100);
        V_ATTRIBUTE9       VARCHAR2(150);
--        V_ATTRIBUTE10      VARCHAR2(100);
        V_ATTRIBUTE10      VARCHAR2(150);
--        V_ATTRIBUTE11      VARCHAR2(100);
        V_ATTRIBUTE11      VARCHAR2(150);
--        V_ATTRIBUTE12      VARCHAR2(100);
        V_ATTRIBUTE12      VARCHAR2(150);
--        V_ATTRIBUTE13      VARCHAR2(100);
        V_ATTRIBUTE13      VARCHAR2(150);
--        V_ATTRIBUTE14      VARCHAR2(100);
        V_ATTRIBUTE14      VARCHAR2(150);
--        V_ATTRIBUTE15      VARCHAR2(100);
        V_ATTRIBUTE15      VARCHAR2(150);

        V_PROGRAM_NAME     VARCHAR2(150) := 'P_SYS0010_SAVE_LOOKUP_MASTER_DETAIL';
        V_LOG_TYPE         VARCHAR2(30);
        N_LOG_COUNT        NUMBER := 0;
        V_LOG_MESSAGE      VARCHAR2(1000);
        V_LOG_DESC         VARCHAR2(500);
        D_EVENT_DATE       DATE;

        V_HIST_CURSOR      SYS_REFCURSOR;
        V_CODE             VARCHAR2(10);
        V_MSG              VARCHAR2(4000);
        V_EVENT            VARCHAR2(100);
  BEGIN
      SAVEPOINT SP_SYS0010_SAVE_D;

      P_SYS0010_SAVE_LOOKUP_MASTER_DETAIL_HIST(
            P_DATA
          , P_USER_ID
          , V_HIST_CURSOR
      );

      FETCH V_HIST_CURSOR INTO V_CODE, V_MSG, V_EVENT;
      CLOSE V_HIST_CURSOR;

	 FOR JT IN ( 	
        SELECT
              JT.CRUD_TYPE AS V_CRUD_TYPE
            , JT.LOOKUP_TYPE AS V_LOOKUP_TYPE
            , JT.DESCRIPTION AS V_DESCRIPTION
            , JT.DISPLAY_SEQ AS V_DISPLAY_SEQ
            , JT.VALID_YN AS V_VALID_YN
            , NVL(TRIM(JT.SEGMENT1), '/') AS V_SEGMENT1
            , NVL(TRIM(JT.SEGMENT2), '/') AS V_SEGMENT2
            , NVL(TRIM(JT.SEGMENT3), '/') AS V_SEGMENT3
            , NVL(TRIM(JT.SEGMENT4), '/') AS V_SEGMENT4
            , NVL(TRIM(JT.SEGMENT5), '/') AS V_SEGMENT5
            , TRIM(JT.SEGMENT1_KEY) AS V_SEGMENT1_KEY
            , TRIM(JT.SEGMENT2_KEY) AS V_SEGMENT2_KEY
            , TRIM(JT.SEGMENT3_KEY) AS V_SEGMENT3_KEY
            , TRIM(JT.SEGMENT4_KEY) AS V_SEGMENT4_KEY
            , TRIM(JT.SEGMENT5_KEY) AS V_SEGMENT5_KEY
            , JT.ATTRIBUTE1 AS V_ATTRIBUTE1
            , JT.ATTRIBUTE2 AS V_ATTRIBUTE2
            , JT.ATTRIBUTE3 AS V_ATTRIBUTE3
            , JT.ATTRIBUTE4 AS V_ATTRIBUTE4
            , JT.ATTRIBUTE5 AS V_ATTRIBUTE5
            , JT.ATTRIBUTE6 AS V_ATTRIBUTE6
            , JT.ATTRIBUTE7 AS V_ATTRIBUTE7
            , JT.ATTRIBUTE8 AS V_ATTRIBUTE8
            , JT.ATTRIBUTE9 AS V_ATTRIBUTE9
            , JT.ATTRIBUTE10 AS V_ATTRIBUTE10
            , JT.ATTRIBUTE11 AS V_ATTRIBUTE11
            , JT.ATTRIBUTE12 AS V_ATTRIBUTE12
            , JT.ATTRIBUTE13 AS V_ATTRIBUTE13
            , JT.ATTRIBUTE14 AS V_ATTRIBUTE14
            , JT.ATTRIBUTE15 AS V_ATTRIBUTE15        
        FROM JSON_TABLE(
              P_DATA
            , '$[*]'
--              COLUMNS (
--                  CRUD_TYPE      VARCHAR2(1)    PATH '$.CRUD_TYPE'
--                , LOOKUP_TYPE    VARCHAR2(200)  PATH '$.LOOKUP_TYPE'
--                , DESCRIPTION    VARCHAR2(1000) PATH '$.DESCRIPTION' NULL ON EMPTY NULL ON ERROR
--                , DISPLAY_SEQ    NUMBER         PATH '$.DISPLAY_SEQ' NULL ON EMPTY NULL ON ERROR
--                , VALID_YN       VARCHAR2(2)    PATH '$.VALID_YN'
--                , SEGMENT1       VARCHAR2(100)  PATH '$.SEGMENT1' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT2       VARCHAR2(100)  PATH '$.SEGMENT2' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT3       VARCHAR2(100)  PATH '$.SEGMENT3' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT4       VARCHAR2(100)  PATH '$.SEGMENT4' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT5       VARCHAR2(100)  PATH '$.SEGMENT5' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT1_KEY   VARCHAR2(100)  PATH '$.SEGMENT1_KEY' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT2_KEY   VARCHAR2(100)  PATH '$.SEGMENT2_KEY' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT3_KEY   VARCHAR2(100)  PATH '$.SEGMENT3_KEY' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT4_KEY   VARCHAR2(100)  PATH '$.SEGMENT4_KEY' NULL ON EMPTY NULL ON ERROR
--                , SEGMENT5_KEY   VARCHAR2(100)  PATH '$.SEGMENT5_KEY' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE1     VARCHAR2(100)  PATH '$.ATTRIBUTE1' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE2     VARCHAR2(100)  PATH '$.ATTRIBUTE2' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE3     VARCHAR2(100)  PATH '$.ATTRIBUTE3' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE4     VARCHAR2(100)  PATH '$.ATTRIBUTE4' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE5     VARCHAR2(100)  PATH '$.ATTRIBUTE5' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE6     VARCHAR2(100)  PATH '$.ATTRIBUTE6' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE7     VARCHAR2(100)  PATH '$.ATTRIBUTE7' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE8     VARCHAR2(100)  PATH '$.ATTRIBUTE8' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE9     VARCHAR2(100)  PATH '$.ATTRIBUTE9' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE10    VARCHAR2(100)  PATH '$.ATTRIBUTE10' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE11    VARCHAR2(100)  PATH '$.ATTRIBUTE11' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE12    VARCHAR2(100)  PATH '$.ATTRIBUTE12' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE13    VARCHAR2(100)  PATH '$.ATTRIBUTE13' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE14    VARCHAR2(100)  PATH '$.ATTRIBUTE14' NULL ON EMPTY NULL ON ERROR
--                , ATTRIBUTE15    VARCHAR2(100)  PATH '$.ATTRIBUTE15' NULL ON EMPTY NULL ON ERROR
--              )
              COLUMNS (
                  CRUD_TYPE      VARCHAR2(1)    PATH '$.CRUD_TYPE'
                , LOOKUP_TYPE    VARCHAR2(200)  PATH '$.LOOKUP_TYPE'
                , DESCRIPTION    VARCHAR2(1000) PATH '$.DESCRIPTION' NULL ON EMPTY ERROR ON ERROR
                , DISPLAY_SEQ    NUMBER         PATH '$.DISPLAY_SEQ' NULL ON EMPTY ERROR ON ERROR
                , VALID_YN       VARCHAR2(2)    PATH '$.VALID_YN'
                , SEGMENT1       VARCHAR2(100)  PATH '$.SEGMENT1' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT2       VARCHAR2(100)  PATH '$.SEGMENT2' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT3       VARCHAR2(100)  PATH '$.SEGMENT3' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT4       VARCHAR2(100)  PATH '$.SEGMENT4' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT5       VARCHAR2(100)  PATH '$.SEGMENT5' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT1_KEY   VARCHAR2(100)  PATH '$.SEGMENT1_KEY' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT2_KEY   VARCHAR2(100)  PATH '$.SEGMENT2_KEY' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT3_KEY   VARCHAR2(100)  PATH '$.SEGMENT3_KEY' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT4_KEY   VARCHAR2(100)  PATH '$.SEGMENT4_KEY' NULL ON EMPTY ERROR ON ERROR
                , SEGMENT5_KEY   VARCHAR2(100)  PATH '$.SEGMENT5_KEY' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE1     VARCHAR2(150)  PATH '$.ATTRIBUTE1' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE2     VARCHAR2(150)  PATH '$.ATTRIBUTE2' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE3     VARCHAR2(150)  PATH '$.ATTRIBUTE3' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE4     VARCHAR2(150)  PATH '$.ATTRIBUTE4' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE5     VARCHAR2(150)  PATH '$.ATTRIBUTE5' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE6     VARCHAR2(150)  PATH '$.ATTRIBUTE6' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE7     VARCHAR2(150)  PATH '$.ATTRIBUTE7' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE8     VARCHAR2(150)  PATH '$.ATTRIBUTE8' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE9     VARCHAR2(150)  PATH '$.ATTRIBUTE9' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE10    VARCHAR2(150)  PATH '$.ATTRIBUTE10' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE11    VARCHAR2(150)  PATH '$.ATTRIBUTE11' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE12    VARCHAR2(150)  PATH '$.ATTRIBUTE12' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE13    VARCHAR2(150)  PATH '$.ATTRIBUTE13' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE14    VARCHAR2(150)  PATH '$.ATTRIBUTE14' NULL ON EMPTY ERROR ON ERROR
                , ATTRIBUTE15    VARCHAR2(150)  PATH '$.ATTRIBUTE15' NULL ON EMPTY ERROR ON ERROR
              )
        ) JT
      ) LOOP
		
		V_CRUD_TYPE := NVL(TRIM(JT.V_CRUD_TYPE), ''); 	
        V_LOOKUP_TYPE  := NVL(TRIM(JT.V_LOOKUP_TYPE), '');
		V_DESCRIPTION  := NVL(TRIM(JT.V_DESCRIPTION), '');
		V_DISPLAY_SEQ  := JT.V_DISPLAY_SEQ;
		V_VALID_YN	   := NVL(TRIM(JT.V_VALID_YN), '');	
        V_SEGMENT1     := NVL(TRIM(JT.V_SEGMENT1), '');
        V_SEGMENT2     := NVL(TRIM(JT.V_SEGMENT2), '');
        V_SEGMENT3     := NVL(TRIM(JT.V_SEGMENT3), '');
        V_SEGMENT4     := NVL(TRIM(JT.V_SEGMENT4), '');
        V_SEGMENT5     := NVL(TRIM(JT.V_SEGMENT5), '');
		V_ATTRIBUTE1   := NVL(TRIM(JT.V_ATTRIBUTE1), '');
		V_ATTRIBUTE2   := NVL(TRIM(JT.V_ATTRIBUTE2), '');
		V_ATTRIBUTE3   := NVL(TRIM(JT.V_ATTRIBUTE3), '');
		V_ATTRIBUTE4   := NVL(TRIM(JT.V_ATTRIBUTE4), '');
		V_ATTRIBUTE5   := NVL(TRIM(JT.V_ATTRIBUTE5), '');
		V_ATTRIBUTE6   := NVL(TRIM(JT.V_ATTRIBUTE6), '');
		V_ATTRIBUTE7   := NVL(TRIM(JT.V_ATTRIBUTE7), '');
		V_ATTRIBUTE8   := NVL(TRIM(JT.V_ATTRIBUTE8), '');
		V_ATTRIBUTE9   := NVL(TRIM(JT.V_ATTRIBUTE9), '');
		V_ATTRIBUTE10   := NVL(TRIM(JT.V_ATTRIBUTE10), '');
		V_ATTRIBUTE11   := NVL(TRIM(JT.V_ATTRIBUTE11), '');
		V_ATTRIBUTE12   := NVL(TRIM(JT.V_ATTRIBUTE12), '');
		V_ATTRIBUTE13   := NVL(TRIM(JT.V_ATTRIBUTE13), '');
		V_ATTRIBUTE14   := NVL(TRIM(JT.V_ATTRIBUTE14), '');
		V_ATTRIBUTE15   := NVL(TRIM(JT.V_ATTRIBUTE15), '');
		V_SEGMENT1_KEY := JT.V_SEGMENT1_KEY;
        V_SEGMENT2_KEY := JT.V_SEGMENT2_KEY;
        V_SEGMENT3_KEY := JT.V_SEGMENT3_KEY;
        V_SEGMENT4_KEY := JT.V_SEGMENT4_KEY;
        V_SEGMENT5_KEY := JT.V_SEGMENT5_KEY;

        /*V_SEGMENT1_KEY := NVL(TRIM(V_SEGMENT1_KEY), '');
        V_SEGMENT2_KEY := NVL(TRIM(V_SEGMENT2_KEY), '');
        V_SEGMENT3_KEY := NVL(TRIM(V_SEGMENT3_KEY), '');
        V_SEGMENT4_KEY := NVL(TRIM(V_SEGMENT4_KEY), '');
        V_SEGMENT5_KEY := NVL(TRIM(V_SEGMENT5_KEY), '');*/

        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_LOG_DESC    := '';
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH(
              V_PROGRAM_NAME
            , V_LOG_TYPE
            , N_LOG_COUNT
            , V_LOG_MESSAGE
            , V_LOG_DESC
            , D_EVENT_DATE
        );

--        P_SYS0010_SAVE_LOOKUP_MASTER_DETAIL_HIST(
--              P_DATA
--            , P_USER_ID
--            , V_HIST_CURSOR
--        );
--
--        FETCH V_HIST_CURSOR INTO V_CODE, V_MSG, V_EVENT;
--        CLOSE V_HIST_CURSOR;

        IF V_CRUD_TYPE = 'I' THEN
            INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (
                  LOOKUP_TYPE
                , DESCRIPTION
                , DISPLAY_SEQ
                , VALID_YN
                , SEGMENT1
                , SEGMENT2
                , SEGMENT3
                , SEGMENT4
                , SEGMENT5
                , CREATED_BY
                , CREATION_DATE
                , LAST_UPDATED_BY
                , LAST_UPDATE_DATE
                , ATTRIBUTE1
                , ATTRIBUTE2
                , ATTRIBUTE3
                , ATTRIBUTE4
                , ATTRIBUTE5
                , ATTRIBUTE6
                , ATTRIBUTE7
                , ATTRIBUTE8
                , ATTRIBUTE9
                , ATTRIBUTE10
                , ATTRIBUTE11
                , ATTRIBUTE12
                , ATTRIBUTE13
                , ATTRIBUTE14
                , ATTRIBUTE15
            ) VALUES (
                  V_LOOKUP_TYPE
                , V_DESCRIPTION
                , V_DISPLAY_SEQ
                , V_VALID_YN
                , V_SEGMENT1
                , V_SEGMENT2
                , V_SEGMENT3
                , V_SEGMENT4
                , V_SEGMENT5
                , P_USER_ID
                , SYSDATE
                , P_USER_ID
                , SYSDATE
                , V_ATTRIBUTE1
                , V_ATTRIBUTE2
                , V_ATTRIBUTE3
                , V_ATTRIBUTE4
                , V_ATTRIBUTE5
                , V_ATTRIBUTE6
                , V_ATTRIBUTE7
                , V_ATTRIBUTE8
                , V_ATTRIBUTE9
                , V_ATTRIBUTE10
                , V_ATTRIBUTE11
                , V_ATTRIBUTE12
                , V_ATTRIBUTE13
                , V_ATTRIBUTE14
                , V_ATTRIBUTE15
            );

            N_LOG_COUNT := N_LOG_COUNT + SQL%ROWCOUNT;
        ELSIF V_CRUD_TYPE = 'D' THEN
            DELETE FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE LOOKUP_TYPE = V_LOOKUP_TYPE
               AND SEGMENT1    = NVL(V_SEGMENT1_KEY, V_SEGMENT1)
               AND SEGMENT2    = NVL(V_SEGMENT2_KEY, V_SEGMENT2)
               AND SEGMENT3    = NVL(V_SEGMENT3_KEY, V_SEGMENT3)
               AND SEGMENT4    = NVL(V_SEGMENT4_KEY, V_SEGMENT4)
               AND SEGMENT5    = NVL(V_SEGMENT5_KEY, V_SEGMENT5)
               ;

            N_LOG_COUNT := N_LOG_COUNT + SQL%ROWCOUNT;
        ELSE
            UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
               SET DESCRIPTION      = V_DESCRIPTION
                 , DISPLAY_SEQ      = V_DISPLAY_SEQ
                 , VALID_YN         = V_VALID_YN
                 , SEGMENT1         = V_SEGMENT1
                 , SEGMENT2         = V_SEGMENT2
                 , SEGMENT3         = V_SEGMENT3
                 , SEGMENT4         = V_SEGMENT4
                 , SEGMENT5         = V_SEGMENT5
                 , LAST_UPDATED_BY  = P_USER_ID
                 , LAST_UPDATE_DATE = SYSDATE
                 , ATTRIBUTE1       = V_ATTRIBUTE1
                 , ATTRIBUTE2       = V_ATTRIBUTE2
                 , ATTRIBUTE3       = V_ATTRIBUTE3
                 , ATTRIBUTE4       = V_ATTRIBUTE4
                 , ATTRIBUTE5       = V_ATTRIBUTE5
                 , ATTRIBUTE6       = V_ATTRIBUTE6
                 , ATTRIBUTE7       = V_ATTRIBUTE7
                 , ATTRIBUTE8       = V_ATTRIBUTE8
                 , ATTRIBUTE9       = V_ATTRIBUTE9
                 , ATTRIBUTE10      = V_ATTRIBUTE10
                 , ATTRIBUTE11      = V_ATTRIBUTE11
                 , ATTRIBUTE12      = V_ATTRIBUTE12
                 , ATTRIBUTE13      = V_ATTRIBUTE13
                 , ATTRIBUTE14      = V_ATTRIBUTE14
                 , ATTRIBUTE15      = V_ATTRIBUTE15
             WHERE LOOKUP_TYPE = V_LOOKUP_TYPE
               AND SEGMENT1    = NVL(V_SEGMENT1_KEY, V_SEGMENT1)
               AND SEGMENT2    = NVL(V_SEGMENT2_KEY, V_SEGMENT2)
               AND SEGMENT3    = NVL(V_SEGMENT3_KEY, V_SEGMENT3)
               AND SEGMENT4    = NVL(V_SEGMENT4_KEY, V_SEGMENT4)
               AND SEGMENT5    = NVL(V_SEGMENT5_KEY, V_SEGMENT5)
               ;

            N_LOG_COUNT := N_LOG_COUNT + SQL%ROWCOUNT;
        END IF;
	  END LOOP;	
    COMMIT;

    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_LOG_DESC    := '';
    D_EVENT_DATE  := SYSDATE;

    PR_SCM_SYS_LOG_BATCH(
          V_PROGRAM_NAME
        , V_LOG_TYPE
        , N_LOG_COUNT
        , V_LOG_MESSAGE
        , V_LOG_DESC
        , D_EVENT_DATE
    );

    OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT
          FROM DUAL;

  EXCEPTION
      WHEN OTHERS THEN
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := SQLERRM;
        V_LOG_DESC    := TO_CHAR(SQLCODE);
        D_EVENT_DATE  := SYSDATE;

        BEGIN
            ROLLBACK TO SAVEPOINT SP_SYS0010_SAVE_D;
        EXCEPTION
            WHEN OTHERS THEN
                NULL;
        END;

        PR_SCM_SYS_LOG_BATCH(
              V_PROGRAM_NAME
            , V_LOG_TYPE
            , N_LOG_COUNT
            , V_LOG_MESSAGE
            , V_LOG_DESC
            , D_EVENT_DATE
        );

        RAISE_APPLICATION_ERROR(
            -20001
          , '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_LOG_DESC
            || ' / SQLERRM=' || V_LOG_MESSAGE
            || ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE
            || ' / PARAMS=' || '-'
        );
  END P_SYS0010_SAVE_LOOKUP_MASTER_DETAIL;