PROCEDURE PR_SSP_IF_CHECK_SMS_SEND
/*
 * Program ID   : PR_SSP_IF_CHECK_SMS_SEND
 * Description  : I/F DATA Check
 * OutTable     :
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2020.03.11   KIMYONGHO		Initial Release [] 전지GSCM(SSP) SM 운영
 * 2024.10.01   KHJ             NERP_SSP
 * 2026.08.03   ZIONEX          [PJ202650304]  NextSCM Migration
 */
 AS
    /* LOG 용 변수 설정 */
    V_PROGRAM_NAME VARCHAR2(150 CHAR) := 'PR_SSP_IF_CHECK_SMS_SEND';
    V_LOG_TYPE     VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT    INTEGER := 0;
    V_LOG_MESSAGE  VARCHAR2(1000 CHAR);
    V_DESCRIPTION  VARCHAR2(500 CHAR);
    D_EVENT_DATE   DATE;
    V_TEXT         VARCHAR2(200 CHAR);
    V_CODE         VARCHAR2(10 CHAR);

    /* NERP 매핑코드 */
    V_C100         VARCHAR2(10 CHAR);
    V_G180         VARCHAR2(10 CHAR);
    V_G380         VARCHAR2(10 CHAR);
    V_G450         VARCHAR2(10 CHAR);
    V_G480         VARCHAR2(10 CHAR);
    V_G630         VARCHAR2(10 CHAR);


    V_RS           VARCHAR2(10 CHAR);
    V_MESSAGE      VARCHAR2(100 CHAR);

    /* Oracle 필수 추가: MSSQL 은 IF ( SELECT COUNT(*) ... ) < 1 처럼 IF 조건에 SELECT 를 직접 쓸 수 있으나
       PL/SQL 은 불가(PLS-00103) → SELECT COUNT(*) INTO N_CNT 후 IF N_CNT < 1 로 분해. 로직 동일. */
    N_CNT          INTEGER;
  BEGIN


    V_C100 := FN_GET_LOOKUP_VALUE('PR_SSP_IF_CHECK_SMS_SEND', 'ESOC');   /* C100 */
    V_G180 := FN_GET_LOOKUP_VALUE('PR_SSP_IF_CHECK_SMS_SEND', 'ESNJ');   /* G180 */
    V_G380 := FN_GET_LOOKUP_VALUE('PR_SSP_IF_CHECK_SMS_SEND', 'ESMI');   /* G380 */
    V_G450 := FN_GET_LOOKUP_VALUE('PR_SSP_IF_CHECK_SMS_SEND', 'ESNA');   /* G450 */
    V_G480 := FN_GET_LOOKUP_VALUE('PR_SSP_IF_CHECK_SMS_SEND', 'ESWA');   /* G480 */
    V_G630 := FN_GET_LOOKUP_VALUE('PR_SSP_IF_CHECK_SMS_SEND', 'ESNB');   /* G630 */


    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);


    BEGIN
      BEGIN

        V_RS      := NULL;
        V_MESSAGE := NULL;

        /* XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN
         A010 : 06, 14
         G182 : 09
        */

        /*               DROP TABLE #TEMP_XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN
           CREATE TABLE #TEMP_XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN (
               IF_RCV_DATE          datetime,
               PLANT_ID             nvarchar(30)    NULL
           ); */
        DELETE
          FROM GT_SSPSMS_MES_FORMATION_LOT;

        /* XIF_MES_ISS_WAIT_PALLET_R_SN
         A040 : 06
         A050 : 06
         G382 : 20, 21
         G451 : 09
         G481 : 15
         G631 : 09
         G634 : 09
        */

        /*               DROP TABLE #TEMP_XIF_MES_ISS_WAIT_PALLET_R_SN
           CREATE TABLE #TEMP_XIF_MES_ISS_WAIT_PALLET_R_SN (
               IF_RCV_DATE          datetime,
               PLANT_ID             nvarchar(30)    NULL
           ); */
        DELETE
          FROM GT_SSPSMS_MES_ISS_WAIT_PALLET;

        /* XIF_OWMS_SHIP_RESULT_R_SN
           XIF_OWMS_SHIP_RETURN_R_SN

         A002 : 06
         A010 : 06
         A040 : 06
         A050 : 06
         G182 : 09
         G184 : 09
         G382 : 21
         G451 : 09
         G481 : 15
        */

        /*               DROP TABLE #TEMP_XIF_OWMS_SHIP_RESULT_R_SN
           CREATE TABLE #TEMP_XIF_OWMS_SHIP_RESULT_R_SN (
               IF_RCV_DATE          datetime,
               PLANT_ID             nvarchar(30)    NULL
           ); */
        DELETE
          FROM GT_SSPSMS_OWMS_SHIP_RESULT;

        /*               DROP TABLE #TEMP_XIF_OWMS_SHIP_RETURN_R_SN
           CREATE TABLE #TEMP_XIF_OWMS_SHIP_RETURN_R_SN (
               IF_RCV_DATE          datetime,
               PLANT_ID             nvarchar(30)    NULL
           ); */
        DELETE
          FROM GT_SSPSMS_OWMS_SHIP_RETURN;

        /* XIF_OWMS_STOCK_R_SN
        A002
        A010
        A040
        A050
        G182
        G184
        G382
        G451
        G481
        G631
        G634

        */

        /*               DROP TABLE #TEMP_XIF_OWMS_STOCK_R_SN
           CREATE TABLE #TEMP_XIF_OWMS_STOCK_R_SN (
               IF_RCV_DATE          datetime,
               PLANT_ID             nvarchar(30)    NULL
           ); */
        DELETE
          FROM GT_SSPSMS_OWMS_STOCK;

/* INF-R 적용 이전
			INSERT INTO #TEMP_XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN
			SELECT IF_SEQ, IF_ID, IF_RCV_DATE, PLANT_ID
			FROM XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN WITH(NOLOCK)
			WHERE CONVERT(CHAR(10), IF_RCV_DATE, 23) = CONVERT(CHAR(10), GETDATE(), 23)

			INSERT INTO #TEMP_XIF_MES_ISS_WAIT_PALLET_R_SN
			SELECT IF_SEQ, IF_ID, IF_RCV_DATE, PLANT_ID
			FROM XIF_MES_ISS_WAIT_PALLET_R_SN WITH(NOLOCK)
			WHERE CONVERT(CHAR(10), IF_RCV_DATE, 23) = CONVERT(CHAR(10), GETDATE(), 23)

			INSERT INTO #TEMP_XIF_OWMS_SHIP_RESULT_R_SN
			SELECT IF_SEQ, IF_ID, IF_RCV_DATE, PLANT_ID
			FROM XIF_OWMS_SHIP_RESULT_R_SN WITH(NOLOCK)
			WHERE CONVERT(CHAR(10), IF_RCV_DATE, 23) = CONVERT(CHAR(10), GETDATE(), 23)

			INSERT INTO #TEMP_XIF_OWMS_SHIP_RETURN_R_SN
			SELECT IF_SEQ, IF_ID, IF_RCV_DATE, PLANT_ID
			FROM XIF_OWMS_SHIP_RETURN_R_SN WITH(NOLOCK)
			WHERE CONVERT(CHAR(10), IF_RCV_DATE, 23) = CONVERT(CHAR(10), GETDATE(), 23)

			INSERT INTO #TEMP_XIF_OWMS_STOCK_R_SN
			SELECT IF_SEQ, IF_ID, IF_RCV_DATE, PLANT_ID
			FROM XIF_OWMS_STOCK_R_SN WITH(NOLOCK)
			WHERE CONVERT(CHAR(10), IF_RCV_DATE, 23) = CONVERT(CHAR(10), GETDATE(), 23)
*/
/* INF-R 적용 후 */


        INSERT
          INTO GT_SSPSMS_MES_FORMATION_LOT
        SELECT IF_SEQ
             , IF_ID
             , IF_RCV_DATE
             , NVL(B.NEW_VALUE1, A.PLANT_ID) AS PLANT_ID
          FROM XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN A   /* 원본 WITH(NOLOCK): Oracle 은 읽기일관성이라 대응 힌트 없음 */
             , NERP_CONV_MASTER                            B   /* 원본 WITH(NOLOCK) */
         WHERE A.PLANT_ID = B.OLD_VALUE1(+)
           AND B.CODETYPE(+) = 'PLANT_ID'
           AND B.ATTRIBUTE5(+) IN ('1ST', '2ND')
           AND TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD') = TO_CHAR(SYSDATE, 'YYYY-MM-DD');

        INSERT
          INTO GT_SSPSMS_MES_ISS_WAIT_PALLET
        SELECT IF_SEQ
             , IF_ID
             , IF_RCV_DATE
             , NVL(B.NEW_VALUE1, A.PLANT_ID) AS PLANT_ID
          FROM XIF_MES_ISS_WAIT_PALLET_R_SN A   /* 원본 WITH(NOLOCK) */
             , NERP_CONV_MASTER              B   /* 원본 WITH(NOLOCK) */
         WHERE A.PLANT_ID = B.OLD_VALUE1(+)
           AND B.CODETYPE(+) = 'PLANT_ID'
           AND B.ATTRIBUTE5(+) IN ('1ST', '2ND')
           AND TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD') = TO_CHAR(SYSDATE, 'YYYY-MM-DD');

        INSERT
          INTO GT_SSPSMS_OWMS_SHIP_RESULT
        SELECT IF_SEQ
             , IF_ID
             , IF_RCV_DATE
             , NVL(B.NEW_VALUE1, A.PLANT_ID) AS PLANT_ID
          FROM XIF_OWMS_SHIP_RESULT_R_SN A   /* 원본 WITH(NOLOCK) */
             , NERP_CONV_MASTER           B   /* 원본 WITH(NOLOCK) */
         WHERE A.PLANT_ID = B.OLD_VALUE1(+)
           AND B.CODETYPE(+) = 'PLANT_ID'
           AND B.ATTRIBUTE5(+) IN ('1ST', '2ND')
           AND TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD') = TO_CHAR(SYSDATE, 'YYYY-MM-DD');

        INSERT
          INTO GT_SSPSMS_OWMS_SHIP_RETURN
        SELECT IF_SEQ
             , IF_ID
             , IF_RCV_DATE
             , NVL(B.NEW_VALUE1, A.PLANT_ID) AS PLANT_ID
          FROM XIF_OWMS_SHIP_RETURN_R_SN A   /* 원본 WITH(NOLOCK) */
             , NERP_CONV_MASTER           B   /* 원본 WITH(NOLOCK) */
         WHERE A.PLANT_ID = B.OLD_VALUE1(+)
           AND B.CODETYPE(+) = 'PLANT_ID'
           AND B.ATTRIBUTE5(+) IN ('1ST', '2ND')
           AND TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD') = TO_CHAR(SYSDATE, 'YYYY-MM-DD');

        INSERT
          INTO GT_SSPSMS_OWMS_STOCK
        SELECT IF_SEQ
             , IF_ID
             , IF_RCV_DATE
             , NVL(B.NEW_VALUE1, A.PLANT_ID) AS PLANT_ID
          FROM XIF_OWMS_STOCK_R_SN A   /* 원본 WITH(NOLOCK) */
             , NERP_CONV_MASTER     B   /* 원본 WITH(NOLOCK) */
         WHERE A.PLANT_ID = B.OLD_VALUE1(+)
           AND B.CODETYPE(+) = 'PLANT_ID'
           AND B.ATTRIBUTE5(+) IN ('1ST', '2ND')
           AND TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD') = TO_CHAR(SYSDATE, 'YYYY-MM-DD');


        IF (TO_CHAR(SYSDATE, 'HH24') = '09') THEN   /* 하루 1회 09시에만 수행함. */
        BEGIN
            /* ---------------------------------------------------------------------------------------------------------------- */
            /* MSSQL SUBSTRING(CONVERT(CHAR(23), IF_RCV_DATE, 21),12,5) : style 21 = 'yyyy-mm-dd hh:mi:ss.mmm' 의 12~16번째 = 'hh:mi'
               Oracle GTT IF_RCV_DATE 는 DATE(밀리초 없음)이라 'YYYY-MM-DD HH24:MI:SS' 로 포맷해도 12~16번째 문자는 동일 */
            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_MES_FORMATION_LOT
             /* WHERE PLANT_ID IN ('A010','G182') */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '06:00' AND '10:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN' || ']';
                    V_CODE := '67';

                    /* PRINT '===============================================';			*/
                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */

            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_MES_ISS_WAIT_PALLET
             /* WHERE PLANT_ID IN ('A040', 'A050', 'G451', 'G631', 'G634') */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '06:00' AND '10:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_MES_ISS_WAIT_PALLET_R_SN' || ']';
                    V_CODE := '67';

                    /* --EXEC SCM_ADM_SMS_SEND_BATCH @v_code, @v_text */

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */
            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_OWMS_SHIP_RESULT
             /* WHERE PLANT_ID IN ('A002', 'A010', 'A040', 'A050', 'G182', 'G182','G184','G451') */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '06:00' AND '10:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_OWMS_SHIP_RESULT_R_SN' || ']';
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */
            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_OWMS_SHIP_RETURN
             /* WHERE PLANT_ID IN ('A002', 'A010', 'A040', 'A050', 'G182', 'G182','G184','G451')
                  --AND SUBSTRING(CONVERT(CHAR(23), IF_RCV_DATE, 21),12,5)  LIKE '06:%' */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '06:00' AND '10:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_OWMS_SHIP_RETURN_R_SN' || ']';
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */
            /*			--IF (
			--	SELECT COUNT(*)
			--	FROM #TEMP_XIF_OWMS_STOCK_R_SN
			--	 --WHERE PLANT_ID IN ('A002', 'A010', 'A040', 'A050', 'G182', 'G182','G184','G451')
			--	WHERE SUBSTRING(CONVERT(CHAR(23), IF_RCV_DATE, 21),12,5)  BETWEEN '06:00' AND '10:00'
			--	) < 1  -- 데이터가 존재하지 않는경우
			--		BEGIN
			--			SET @v_text = ''
			--			SET @v_code = ''
			--			SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN' + N']'
			--			SET @v_code = '67'

			--			EXEC SCM_ADM_SMS_SEND_BATCH @v_code, @v_text

			--		END
            */

            SELECT COUNT(*)
              INTO N_CNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE 1 = 1
               AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND SEGMENT2 = 'OWMS'
               AND SEGMENT4 = V_C100   /* 'C100' */
               AND SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND DESCRIPTION = 'OWMS STOCK';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    /* 							SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN - C100' + N']' */

                    V_TEXT := CASE WHEN V_C100 IS NULL THEN NULL
                                   ELSE '[' || 'XIF_OWMS_STOCK_R_SN - ' || V_C100 || ']'
                              END;
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;

        END;
        END IF;

        IF (TO_CHAR(SYSDATE, 'HH24') = '11') THEN   /* 하루 1회 11시에만 수행함. */
        BEGIN
            SELECT COUNT(*)
              INTO N_CNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE 1 = 1
               AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND SEGMENT2 = 'OWMS'
               AND SEGMENT4 = V_G180   /* 'G180' */
               AND SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND DESCRIPTION = 'OWMS STOCK';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    /* 							SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN - G180' + N']' */
                    V_TEXT := CASE WHEN V_G180 IS NULL THEN NULL
                                   ELSE '[' || 'XIF_OWMS_STOCK_R_SN - ' || V_G180 || ']'
                              END;
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;

            SELECT COUNT(*)
              INTO N_CNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE 1 = 1
               AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND SEGMENT2 = 'OWMS'
               AND SEGMENT4 = V_G450   /* 'G450' */
               AND SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND DESCRIPTION = 'OWMS STOCK';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    /* 							SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN - G450' + N']' */
                    V_TEXT := CASE WHEN V_G450 IS NULL THEN NULL
                                   ELSE '[' || 'XIF_OWMS_STOCK_R_SN - ' || V_G450 || ']'
                              END;
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;

            SELECT COUNT(*)
              INTO N_CNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE 1 = 1
               AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND SEGMENT2 = 'OWMS'
               AND SEGMENT4 = V_G630   /* 'G630' */
               AND SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND DESCRIPTION = 'OWMS STOCK';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    /* 							SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN - G630' + N']' */
                    V_TEXT := CASE WHEN V_G630 IS NULL THEN NULL
                                   ELSE '[' || 'XIF_OWMS_STOCK_R_SN - ' || V_G630 || ']'
                              END;
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;

        END;
        END IF;

        IF (TO_CHAR(SYSDATE, 'HH24') = '16') THEN   /* 하루 1회 16시에만 수행함. */
        BEGIN
            /* ---------------------------------------------------------------------------------------------------------------- */
            /*			--IF (
			--	SELECT COUNT(*)
			--	FROM #TEMP_XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN
			--	--WHERE PLANT_ID IN ('A010')
			--	  --AND SUBSTRING(CONVERT(CHAR(23), IF_RCV_DATE, 21),12,5)  LIKE '14:%'
			--	WHERE SUBSTRING(CONVERT(CHAR(23), IF_RCV_DATE, 21),12,5)  BETWEEN '14:00' AND '16:00'
			--	) < 1  -- 데이터가 존재하지 않는경우
			--		BEGIN
			--			SET @v_text = ''
			--			SET @v_code = ''
			--			SET @v_text = N'[' + 'XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN' + N']'
			--			SET @v_code = '67'

			--			EXEC SCM_ADM_SMS_SEND_BATCH @v_code, @v_text

			--		END
            */
            /* ---------------------------------------------------------------------------------------------------------------- */
            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_MES_ISS_WAIT_PALLET
             /* WHERE PLANT_ID IN ('G481')
                AND SUBSTRING(CONVERT(CHAR(23), IF_RCV_DATE, 21),12,5)  LIKE '06:%' */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '14:00' AND '16:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_MES_ISS_WAIT_PALLET_R_SN' || ']';
                    V_CODE := '67';

                    /* --EXEC SCM_ADM_SMS_SEND_BATCH @v_code, @v_text */

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */
            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_OWMS_SHIP_RESULT
             /* WHERE PLANT_ID IN ('G481') */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '14:00' AND '16:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_OWMS_SHIP_RESULT_R_SN' || ']';
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */
            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_OWMS_SHIP_RETURN
             /* WHERE PLANT_ID IN ('G481') */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '14:00' AND '16:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_OWMS_SHIP_RETURN_R_SN' || ']';
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */
            /*			--IF (
			--	SELECT COUNT(*)
			--	FROM #TEMP_XIF_OWMS_STOCK_R_SN
			--	--WHERE PLANT_ID IN ('A002', 'A010', 'A040', 'A050', 'G182', 'G182','G184','G451')
			--	WHERE SUBSTRING(CONVERT(CHAR(23), IF_RCV_DATE, 21),12,5)  BETWEEN '14:00' AND '16:00'
			--	) < 1  -- 데이터가 존재하지 않는경우
			--		BEGIN
			--			SET @v_text = ''
			--			SET @v_code = ''
			--			SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN' + N']'
			--			SET @v_code = '67'

			--			EXEC SCM_ADM_SMS_SEND_BATCH @v_code, @v_text

			--		END
            */

            SELECT COUNT(*)
              INTO N_CNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE 1 = 1
               AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND SEGMENT2 = 'OWMS'
               AND SEGMENT4 = V_G480   /* 'G480' */
               AND SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND DESCRIPTION = 'OWMS STOCK';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    /* 							SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN - G480' + N']' */
                    V_TEXT := CASE WHEN V_G480 IS NULL THEN NULL
                                   ELSE '[' || 'XIF_OWMS_STOCK_R_SN - ' || V_G480 || ']'
                              END;
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;

        END;
        END IF;

        IF (TO_CHAR(SYSDATE, 'HH24') = '22') THEN   /* 하루 1회 22시에만 수행함. */
        BEGIN
            /* ---------------------------------------------------------------------------------------------------------------- */
            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_MES_ISS_WAIT_PALLET
             /* WHERE PLANT_ID IN ('G382') */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '20:00' AND '22:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_MES_ISS_WAIT_PALLET_R_SN' || ']';
                    V_CODE := '67';

                    /* --EXEC SCM_ADM_SMS_SEND_BATCH @v_code, @v_text */

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */
            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_OWMS_SHIP_RESULT
             /* WHERE PLANT_ID IN ('G382') */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '20:00' AND '22:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_OWMS_SHIP_RESULT_R_SN' || ']';
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */

            SELECT COUNT(*)
              INTO N_CNT
              FROM GT_SSPSMS_OWMS_SHIP_RETURN
             /* WHERE PLANT_ID IN ('G481') */
             WHERE SUBSTR(TO_CHAR(IF_RCV_DATE, 'YYYY-MM-DD HH24:MI:SS'), 12, 5) BETWEEN '20:00' AND '22:00';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    V_TEXT := '[' || 'XIF_OWMS_SHIP_RETURN_R_SN' || ']';
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;
            /* ---------------------------------------------------------------------------------------------------------------- */

            /*			--IF (
			--	SELECT COUNT(*)
			--	FROM #TEMP_XIF_OWMS_STOCK_R_SN
			--	 --WHERE PLANT_ID IN ('A002', 'A010', 'A040', 'A050', 'G182', 'G182','G184','G451')
			--	WHERE SUBSTRING(CONVERT(CHAR(23), IF_RCV_DATE, 21),12,5)  BETWEEN '20:00' AND '22:00'
			--	) < 1  -- 데이터가 존재하지 않는경우
			--		BEGIN
			--			SET @v_text = ''
			--			SET @v_code = ''
			--			SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN' + N']'
			--			SET @v_code = '67'

			--			EXEC SCM_ADM_SMS_SEND_BATCH @v_code, @v_text

			--		END
            */

            SELECT COUNT(*)
              INTO N_CNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE 1 = 1
               AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND SEGMENT2 = 'OWMS'
               AND SEGMENT4 = V_G380   /* 'G380' */
               AND SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND DESCRIPTION = 'OWMS STOCK';

            IF N_CNT < 1 THEN   /* 데이터가 존재하지 않는경우 */
                BEGIN
                    V_TEXT := NULL;
                    V_CODE := NULL;
                    /* 							SET @v_text = N'[' + 'XIF_OWMS_STOCK_R_SN - G380' + N']' */
                    V_TEXT := CASE WHEN V_G380 IS NULL THEN NULL
                                   ELSE '[' || 'XIF_OWMS_STOCK_R_SN - ' || V_G380 || ']'
                              END;
                    V_CODE := '67';

                    SCM_ADM_SMS_SEND_BATCH(V_CODE, V_TEXT);

                END;
            END IF;

        END;
        END IF;

      END;


    EXCEPTION

      WHEN OTHERS THEN

        /* ERROR LOG */
        V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);

        INSERT
          INTO SCM_SYS_LOG_BATCH
             ( PROGRAM_NAME
             , LOG_TYPE
             , LOG_COUNT
             , LOG_MESSAGE
             , DESCRIPTION
             , EVENT_DATE
             , CREATION_DATE
             , CREATED_BY
             , LAST_UPDATE_DATE
             , LAST_UPDATED_BY )
        VALUES ( V_PROGRAM_NAME
               , 'ERROR'
               , NULL
               , V_LOG_MESSAGE
               , NULL
               , SYSDATE
               , SYSDATE
               , V_PROGRAM_NAME
               , SYSDATE
               , V_PROGRAM_NAME );


        COMMIT;

        /* 원본 CATCH 는 RAISERROR/THROW 없이 return -1 로 종료(예외 삼킴·호출자 전파 없음·종료LOG 생략)
           → Oracle 도 RAISE 없이 RETURN 으로 동일 재현(호출자 0건 = SQL Agent 잡이 반환코드를 받지 않음) */
        RETURN;

    END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);


    COMMIT;

    /* return 1 (MSSQL 반환코드 — Oracle 프로시저는 반환값 없음) */

  END PR_SSP_IF_CHECK_SMS_SEND;