PACKAGE BODY PKG_SCP0098 IS

/*==================================================================================================
 * Program ID   : [SCP0098_COPY_MONTH_WEEK]
 * Description  : 전 주차 & 전 월 카테고리 정보 복사
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2024/04/01   LJS			    init
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *==================================================================================================*/
    PROCEDURE P_COPY_MONTH_WEEK (
        P_USER_ID       IN  VARCHAR2 DEFAULT '-'
      , P_DAY_TYPE      IN  VARCHAR2 DEFAULT '-'
      , P_DEBUG_MODE    IN  VARCHAR2 DEFAULT '-'
      , O_RC            OUT SYS_REFCURSOR
      , O_RESULT_CURSOR OUT SYS_REFCURSOR
    )
    IS
        /* LOG 용 변수 설정 */
        V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'SCP0098_COPY_MONTH_WEEK';
        V_LOG_TYPE          VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
        N_LOG_COUNT         NUMBER(10) := 0;
        V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
        V_DESCRIPTION       VARCHAR2(500 CHAR);
        D_EVENT_DATE        DATE;

        /* 예외처리 변수 설정 */
        V_ERR_CODE          NUMBER(10);
        V_ERR_MESSAGE       VARCHAR2(4000 CHAR);

        /* 실행시간 확인용 */
        V_START_TIME        DATE := SYSDATE;
        V_EXEC_TIME         VARCHAR2(10 CHAR) := '';
        V_EXEC_SEC          NUMBER(10) := 0;

        V_USERID            VARCHAR2(4000 CHAR);
        V_TYPE              VARCHAR2(4000 CHAR);
        V_DEBUG             VARCHAR2(4000 CHAR);

        V_CURWEEK           VARCHAR2(24 CHAR);  /* 금주 */
        V_BEFWEEK           VARCHAR2(24 CHAR);  /* 전주 */
        V_CURMONTH          VARCHAR2(24 CHAR);  /* 금월 */
        V_BEFMONTH          VARCHAR2(24 CHAR);  /* 전월 */
    BEGIN

        /* 시작 LOG */
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        V_USERID := P_USER_ID;
        V_TYPE   := P_DAY_TYPE;
        V_DEBUG  := P_DEBUG_MODE;

        BEGIN
            SELECT ISO_YYYYWW
              INTO V_CURWEEK
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND ROWNUM = 1
            ;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_CURWEEK := NULL;
        END;

        BEGIN
            SELECT ISO_YYYYWW
              INTO V_BEFWEEK
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD = TO_CHAR(SYSDATE - 7, 'YYYYMMDD')
               AND ROWNUM = 1
            ;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_BEFWEEK := NULL;
        END;

        BEGIN
            SELECT BASIS_YYYYMM
              INTO V_CURMONTH
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND ROWNUM = 1
            ;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_CURMONTH := NULL;
        END;

        BEGIN
            SELECT BASIS_YYYYMM
              INTO V_BEFMONTH
              FROM SCM_SYS_CALENDAR_M
             WHERE BASIS_YYYYMMDD = TO_CHAR(ADD_MONTHS(SYSDATE, -1), 'YYYYMMDD')
               AND ROWNUM = 1
            ;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_BEFMONTH := NULL;
        END;

        IF V_TYPE = 'WEEK' THEN

            /* 주 복사(실제는 일단위) : 전주 -> 당주 */
            UPDATE SCP_MST_CAPA_WORK A
               SET ( A.VALUE
                   , A.LAST_UPDATED_BY
                   , A.LAST_UPDATE_DATE )
                   = ( SELECT SA.VALUE
                            , 'COPY_WEEK_' || V_USERID
                            , SYSDATE
                         FROM SCP_MST_CAPA_WORK SA
                            , SCM_SYS_CALENDAR_M SB
                        WHERE SA.YYYYMMDD     = SB.BASIS_YYYYMMDD
                          AND SA.DIVISION_ID  = A.DIVISION_ID
                          AND SA.PLANT_ID     = A.PLANT_ID
                          AND SA.FACTORY_ID   = A.FACTORY_ID
                          AND SA.OPERATION_ID = A.OPERATION_ID
                          AND SA.LINE_ID      = A.LINE_ID
                          AND SA.MEASURE      = A.MEASURE
                          AND TO_CHAR(SB.BASIS_DATE + 7, 'YYYYMMDD') = A.YYYYMMDD
                          AND SB.ISO_YYYYWW   = V_BEFWEEK
                          AND SA.MEASURE      IN ( 'DAILY_CAPA', 'LOAD_RATE', 'NO_WORK', 'RAMP_UP' ) )
             WHERE EXISTS ( SELECT 1
                              FROM SCP_MST_CAPA_WORK SA
                                 , SCM_SYS_CALENDAR_M SB
                             WHERE SA.YYYYMMDD     = SB.BASIS_YYYYMMDD
                               AND SA.DIVISION_ID  = A.DIVISION_ID
                               AND SA.PLANT_ID     = A.PLANT_ID
                               AND SA.FACTORY_ID   = A.FACTORY_ID
                               AND SA.OPERATION_ID = A.OPERATION_ID
                               AND SA.LINE_ID      = A.LINE_ID
                               AND SA.MEASURE      = A.MEASURE
                               AND TO_CHAR(SB.BASIS_DATE + 7, 'YYYYMMDD') = A.YYYYMMDD
                               AND SB.ISO_YYYYWW   = V_BEFWEEK
                               AND SA.MEASURE      IN ( 'DAILY_CAPA', 'LOAD_RATE', 'NO_WORK', 'RAMP_UP' ) )
            ;

            INSERT INTO SCP_MST_CAPA_WORK
                 ( DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID
                 , MEASURE, YYYYMMDD, VALUE
                 , CREATED_BY, CREATION_DATE
                 , LAST_UPDATED_BY, LAST_UPDATE_DATE
                 , ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5
                 , ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10
                 , PROD_READY_RATE
                 )
            SELECT A.DIVISION_ID
                 , A.PLANT_ID
                 , A.FACTORY_ID
                 , A.OPERATION_ID
                 , A.LINE_ID
                 , A.MEASURE
                 , TO_CHAR(B.BASIS_DATE + 7, 'YYYYMMDD') AS YYYYMMDD
                 , A.VALUE
                 , 'COPY_WEEK_' || V_USERID              AS CREATED_BY
                 , SYSDATE                               AS CREATION_DATE
                 , 'COPY_WEEK_' || V_USERID              AS LAST_UPDATED_BY
                 , SYSDATE                               AS LAST_UPDATE_DATE
                 , A.ATTRIBUTE1, A.ATTRIBUTE2, A.ATTRIBUTE3, A.ATTRIBUTE4, A.ATTRIBUTE5
                 , A.ATTRIBUTE6, A.ATTRIBUTE7, A.ATTRIBUTE8, A.ATTRIBUTE9, A.ATTRIBUTE10
                 , A.PROD_READY_RATE
              FROM SCP_MST_CAPA_WORK A
                 , SCM_SYS_CALENDAR_M B
             WHERE A.YYYYMMDD   = B.BASIS_YYYYMMDD
               AND NOT EXISTS ( SELECT 1
                                  FROM SCP_MST_CAPA_WORK SA
                                 WHERE SA.DIVISION_ID  = A.DIVISION_ID
                                   AND SA.PLANT_ID     = A.PLANT_ID
                                   AND SA.FACTORY_ID   = A.FACTORY_ID
                                   AND SA.OPERATION_ID = A.OPERATION_ID
                                   AND SA.LINE_ID      = A.LINE_ID
                                   AND SA.MEASURE      = A.MEASURE
                                   AND SA.YYYYMMDD     = TO_CHAR(B.BASIS_DATE + 7, 'YYYYMMDD') )
               AND B.ISO_YYYYWW = V_BEFWEEK
               AND A.MEASURE    IN ( 'DAILY_CAPA', 'LOAD_RATE', 'NO_WORK', 'RAMP_UP' )
            ;

        ELSE /* @v_type = 'MONTH' */

            /* 월복사 : 전월->당월 */
            UPDATE SCP_MST_CAPA A
               SET ( A.VALUE
                   , A.LAST_UPDATED_BY
                   , A.LAST_UPDATE_DATE )
                   = ( SELECT SA.VALUE
                            , 'COPY_MONTH_' || V_USERID
                            , SYSDATE
                         FROM SCP_MST_CAPA SA
                        WHERE SA.DIVISION_ID  = A.DIVISION_ID
                          AND SA.PLANT_ID     = A.PLANT_ID
                          AND SA.FACTORY_ID   = A.FACTORY_ID
                          AND SA.OPERATION_ID = A.OPERATION_ID
                          AND SA.LINE_ID      = A.LINE_ID
                          AND SA.ITEM_ID      = A.ITEM_ID
                          AND SA.YYYYMM       = V_BEFMONTH
                          AND A.YYYYMM        = V_CURMONTH )
             WHERE EXISTS ( SELECT 1
                              FROM SCP_MST_CAPA SA
                             WHERE SA.DIVISION_ID  = A.DIVISION_ID
                               AND SA.PLANT_ID     = A.PLANT_ID
                               AND SA.FACTORY_ID   = A.FACTORY_ID
                               AND SA.OPERATION_ID = A.OPERATION_ID
                               AND SA.LINE_ID      = A.LINE_ID
                               AND SA.ITEM_ID      = A.ITEM_ID
                               AND SA.YYYYMM       = V_BEFMONTH
                               AND A.YYYYMM        = V_CURMONTH )
            ;

            INSERT INTO SCP_MST_CAPA
                 ( DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID
                 , LINE_ID, ITEM_ID
                 , YYYYMM, VALUE
                 , CREATED_BY, CREATION_DATE
                 , LAST_UPDATED_BY, LAST_UPDATE_DATE
                 , ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5
                 , ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10
                 )
            SELECT A.DIVISION_ID
                 , A.PLANT_ID
                 , A.FACTORY_ID
                 , A.OPERATION_ID
                 , A.LINE_ID
                 , A.ITEM_ID
                 , V_CURMONTH                             AS YYYYMM
                 , A.VALUE
                 , 'COPY_MONTH_' || V_USERID              AS CREATED_BY     /* user_id */
                 , SYSDATE                                AS CREATION_DATE
                 , 'COPY_MONTH_' || V_USERID              AS LAST_UPDATED_BY /* user_id */
                 , SYSDATE                                AS LAST_UPDATE_DATE
                 , A.ATTRIBUTE1, A.ATTRIBUTE2, A.ATTRIBUTE3, A.ATTRIBUTE4, A.ATTRIBUTE5
                 , A.ATTRIBUTE6, A.ATTRIBUTE7, A.ATTRIBUTE8, A.ATTRIBUTE9, A.ATTRIBUTE10
              FROM SCP_MST_CAPA A
             WHERE NOT EXISTS ( SELECT 1
                                  FROM SCP_MST_CAPA SA
                                 WHERE SA.DIVISION_ID  = A.DIVISION_ID
                                   AND SA.PLANT_ID     = A.PLANT_ID
                                   AND SA.FACTORY_ID   = A.FACTORY_ID
                                   AND SA.OPERATION_ID = A.OPERATION_ID
                                   AND SA.LINE_ID      = A.LINE_ID
                                   AND SA.ITEM_ID      = A.ITEM_ID
                                   AND SA.YYYYMM       = V_CURMONTH )
               AND A.YYYYMM = V_BEFMONTH
            ;

        END IF;

        /* 임시 운영반영시에 주석처리 할것. */
        V_EXEC_SEC  := ROUND((SYSDATE - V_START_TIME) * 86400);
        V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(V_EXEC_SEC / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(V_EXEC_SEC, 60)), 2, '0');

        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '[' || V_EXEC_TIME || ']';
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        COMMIT;

        /* 결과코드, 결과 카운트 반환 */
        OPEN O_RC FOR
            SELECT 'S' AS RESULT_CODE
                 , 1   AS RESULT_CNT
              FROM DUAL
        ;

        OPEN O_RESULT_CURSOR FOR
            SELECT NULL AS ERR_CODE
                 , NULL AS ERR_MESSAGE
              FROM DUAL
             WHERE 1 = 0
        ;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_CODE    := SQLCODE;
            V_ERR_MESSAGE := SQLERRM;

            INSERT INTO SCM_SYS_LOG_BATCH ( PROGRAM_NAME, LOG_TYPE, LOG_COUNT, LOG_MESSAGE, DESCRIPTION, EVENT_DATE, CREATION_DATE, CREATED_BY, LAST_UPDATE_DATE, LAST_UPDATED_BY )
            VALUES ( V_PROGRAM_NAME, 'ERROR', NULL, V_ERR_MESSAGE, NULL, SYSDATE, SYSDATE, V_PROGRAM_NAME, SYSDATE, V_PROGRAM_NAME )
            ;

            OPEN O_RC FOR
                SELECT 'S' AS RESULT_CODE
                     , 1   AS RESULT_CNT
                  FROM DUAL
                 WHERE 1 = 0
            ;

            /* 에러 메시지, 에러 데이터  반환 */
            OPEN O_RESULT_CURSOR FOR
                SELECT V_ERR_CODE    AS ERR_CODE
                     , V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL
            ;
    END P_COPY_MONTH_WEEK;

/*==================================================================================================
 * Program ID   : SCP0098_GET_CAPA_MobilityIT
 * Description  :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2020/07/19   khj79          최초작성 - SCP0049_GET_CAPA 참조 => SCP0013 ,Production Plan Line 참조
 * 2020/08/21   khj79          최초작성 - SCP0049_GET_CAPA 참조 => Line Assign / Operation / LOCATION_GROUP_ROUTE
 * 2023/08/23   vadabi3        PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 PIVOT
 * 2023/09/06   vadabi3        PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 Version 2 - 조회 대상 개선
 * 2023/12/07   vadabi3        PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 속도개선
 * 2023/02/06   vadabi3        E20240207-001060 소형 CAPA 엑셀 다운로드 및 Plant 검색조건 수정 - plant site 조건 검색 미적용 수정
 * 2024/04/01   leejsthira2    오창, 월요일 조건으로 무조건 생산준비율 반영
 * 2025/08/01   hrkim		   PJ20257329 최적화 Planning Input Constraint UI 개발 및 Master Validation 확산 : Cell 완성 공정 하드코딩 변경
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *==================================================================================================*/
    PROCEDURE P_GET_CAPA_MOBILITYIT (
        P_TODAY_YYYYMMDD    IN  VARCHAR2
      , P_FROM_YYYYMMDD     IN  VARCHAR2
      , P_TO_YYYYMMDD       IN  VARCHAR2
      , P_DIVISION_ID       IN  VARCHAR2
      , P_PLANT_ID          IN  VARCHAR2
      , P_LINE_ID           IN  VARCHAR2
      , P_OPERATION_ID      IN  VARCHAR2
      , P_MODEL_ID          IN  VARCHAR2
      , P_ITEM_ID           IN  VARCHAR2
      , P_NICK_NAME         IN  VARCHAR2
      , P_BUCKET            IN  VARCHAR2
      , P_USER_ID           IN  VARCHAR2
      , P_DEBUG_MODE        IN  VARCHAR2
      , O_RC                OUT SYS_REFCURSOR
      , O_RESULT_CURSOR     OUT SYS_REFCURSOR
    )
    IS
        /* Declare */
        V_PROGRAM_ID            VARCHAR2(400 CHAR) := 'SCP0098';
        V_SHEET_NAME            VARCHAR2(600 CHAR) := 'CAPA_SMALL';
        V_TODAY_YYYYMM          VARCHAR2(6 CHAR);
        V_PLANT_ID              VARCHAR2(4000 CHAR);

        /* 날짜 조건용 변수 설정 */
        V_START_MONTH           VARCHAR2(6 CHAR);   /* 시작 월(현재월 +1 년) */
        V_END_MONTH             VARCHAR2(6 CHAR);   /* 마지막 월 */

        V_TODAY_YYYYMM_FIRSTDAY VARCHAR2(8 CHAR);

        /* 쿼리 실행용 변수 */
        V_MEXEC                 CLOB;
        V_MQRY_FIELD            CLOB;
        V_MQRY_FIELD_LAST       CLOB;
        V_MQRY_FIELD_PRODREADY  CLOB;
        V_PIVOT_IN              CLOB;
        V_OEE_PIVOT             CLOB;
        V_CALC_SQL              CLOB;   /* [E20261215-SCP0098NOCALC] */
        V_CALC_D                CLOB;   /* [E20261215-SCP0098KMLD] 라인 x 일 곱할 값 기준 표 D */
        V_KM_IN                 CLOB;   /* [E20261215-SCP0098KMLD] 월 피벗 목록 */
        V_PV_FIELD              CLOB;   /* [E20261215-SCP0098KMLD] 일 칸 = 월 값 x 일 곱할 값 */
        V_PV_MONTH              VARCHAR2(6 CHAR);

        V_ERR_MESSAGE           VARCHAR2(4000 CHAR);
    BEGIN

        DELETE FROM GT_SCP0098_ITEM_LIST;
        DELETE FROM GT_SCP0098_ITEM_LIST_YYYYMM;
        DELETE FROM GT_SCP0098_STD_LINE_DATA;
        DELETE FROM GT_SCP0098_STD_ITEM_DATA;
        DELETE FROM GT_SCP0098_TARGET_MEASURE;
        DELETE FROM GT_SCP0098_LINE_MEASURE;
        DELETE FROM GT_SCP0098_LINE_MEAS_DIST;
        DELETE FROM GT_SCP0098_ITEM_MEASURE;
        DELETE FROM GT_SCP0098_PROD_READY_RATE;
        DELETE FROM GT_SCP0098_MEAS_WORK;
        DELETE FROM GT_SCP0098_DAILYCAPA_DAY;
        DELETE FROM GT_SCP0098_ITEM_LIST_TERM;
        DELETE FROM GT_SCP0098_MEAS_CAPA;
        DELETE FROM GT_SCP0098_MEAS_CAPA_NOWORK;
        DELETE FROM GT_SCP0098_OEE_TERM;
        DELETE FROM GT_SCP0098_CAPA_YMD;
        DELETE FROM GT_SCP0098_CAPA_YMD_CALC;

        V_TODAY_YYYYMM := SUBSTR(P_TODAY_YYYYMMDD, 1, 6);

        /* IF @p_plant_id = 'ALL' SET @p_plant_id = null; */
        IF P_PLANT_ID = 'ALL' THEN
            V_PLANT_ID := NULL;
        ELSE
            V_PLANT_ID := P_PLANT_ID;
        END IF;

        /* 조회 날짜 설정 */
        V_START_MONTH := SUBSTR(P_FROM_YYYYMMDD, 1, 6); /* 현재일 */
        V_END_MONTH   := SUBSTR(P_TO_YYYYMMDD  , 1, 6); /* 조회일자가 기준을 넘을 경우 Y+1 으로 조회 */

        V_TODAY_YYYYMM_FIRSTDAY := V_TODAY_YYYYMM || '01';

        /* #TMP_SCP0098_ITEM_LIST_ALL) LOCATION_GROUP_ROUTE */
        /* [PJ20257329] 2025.08.01 Cell 완성 공정 하드코딩 변경 — 테이블 변수 대신 IN 서브쿼리로 옮겼다 */
        INSERT INTO GT_SCP0098_ITEM_LIST
             ( DIVISION_ID
             , COMPANY_ID
             , SITE_ID
             , PLANT_ID
             , OPERATION_GROUP_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , ITEM_CLASS
             )
        --  2026.11.27 AJS (START)
--      SELECT DISTINCT
        SELECT /*+ NO_MERGE(XB) */ DISTINCT
               XB.DIVISION_ID
             , XB.COMPANY_ID
             , XB.SITE_ID
             , XB.PLANT_ID
             , XB.OPERATION_GROUP_ID
             , XB.FACTORY_ID
             , XB.OPERATION_ID
             , XB.LINE_ID
             , XB.ITEM_ID
        --  2026.11.27 AJS (END)
             , ( SELECT MAX(SA.ITEM_CLASS)
                   FROM SCM_ITEM_M_SN SA
                  --  2026.11.27 AJS (START)
                  WHERE SA.COMPANY_ID  = XB.ITEM_COMPANY_ID
                    AND SA.DIVISION_ID = XB.ITEM_DIVISION_ID
                    AND SA.SITE_ID     = XB.ITEM_SITE_ID
                    AND SA.ITEM_ID     = XB.ITEM_ID
                  --  2026.11.27 AJS (END)
                    AND SA.ITEM_CLASS  = 'ES1901'
                    AND SA.ACTIVE_FLAG = 'Y'
--                  AND XA.PRIORITY    NOT IN ('0', '9') ) AS ITEM_CLASS  --  2026.11.27 AJS
                    AND XB.PRIORITY_YN = 'Y' ) AS ITEM_CLASS  --  2026.11.27 AJS
          FROM ( SELECT DISTINCT
                        --  2026.11.27 AJS (START)
                        IA.DIVISION_ID
                      , IA.COMPANY_ID
                      , IA.SITE_ID
                      , IA.PLANT_ID
                      , IA.OPERATION_GROUP_ID
                      , IA.FACTORY_ID
                      , IA.OPERATION_ID
                      , IA.LINE_ID
                      , XA.ITEM_ID
                      , XA.COMPANY_ID  AS ITEM_COMPANY_ID
                      , XA.DIVISION_ID AS ITEM_DIVISION_ID
                      , XA.SITE_ID     AS ITEM_SITE_ID
                      , CASE WHEN XA.PRIORITY NOT IN ('0', '9') THEN 'Y' END AS PRIORITY_YN
                   FROM ( SELECT DISTINCT
                                 DIVISION_ID
                               , COMPANY_ID
                               , SITE_ID
                               , PLANT_ID
                               , OPERATION_GROUP_ID
                               , FACTORY_ID
                               , OPERATION_ID
                               , LINE_ID
                                FROM ( SELECT /*+ NO_MERGE(HG) USE_HASH(HA HB HH HI HC HD HE HF HG) */
                                              HA.COMPANY_ID
                                            , HA.DIVISION_ID
                                            , HA.SITE_ID
                                            , HA.PLANT_ID
                                            , CASE WHEN HA.OPERATION_ID LIKE 'P%' THEN 'P' ELSE HE.OPERATION_GROUP_ID END AS OPERATION_GROUP_ID
                                            , HA.FACTORY_ID
                                            , HA.OPERATION_ID
                                            , HA.LINE_ID
                                         FROM SCM_LINE_M_SN           HA
                                            , SCM_SYS_LOOKUP_VALUE_SN HB
                                            , SCM_MST_COMPANY_SN      HH
                                            , SCM_SITE_M_SN           HI
                                            , SCM_PLANT_M_SN          HC
                                            , SCM_FACTORY_M_SN        HD
                                            , SCM_OPERATION_M_SN      HE
                                            , SCM_SYS_LOOKUP_VALUE_SN HF
                                            , ( SELECT VA.COMPANY_ID
                                                     , VA.DIVISION_ID
                                                     , VA.SITE_ID
                                                     , VA.OPERATION_ID
                                                  FROM ( SELECT RA.COMPANY_ID
                                                              , RA.DIVISION_ID
                                                              , RA.SITE_ID
                                                              , RC.OPERATION_ID
                                                              , RC.INSTANCE_TYPE
                                                              , RC.INSTANCE_TYPE AS ORG_INSTANCE_TYPE
                                                           FROM FP_INSTANCE_FACTORY_M_SN RB
                                                              , SCM_FACTORY_M_SN         RA
                                                              , SCM_OPERATION_M_SN       RC
                                                          WHERE RB.FACTORY_ID    = RA.FACTORY_ID
                                                            AND RA.COMPANY_ID    = RC.COMPANY_ID
                                                            AND RA.DIVISION_ID   = RC.DIVISION_ID
                                                            AND RA.SITE_ID       = RC.SITE_ID
                                                            AND RB.INSTANCE_TYPE = RC.INSTANCE_TYPE
                                                            AND RB.ACTIVE_FLAG   = 'Y'
                                                            AND RA.ACTIVE_FLAG   = 'Y'
                                                            AND RC.ACTIVE_FLAG   = 'Y'
                                                            AND RC.OPERATION_ID <> 'F4500'
                                                         UNION ALL
                                                         SELECT QI.SEGMENT2   AS COMPANY_ID
                                                              , QI.SEGMENT3   AS DIVISION_ID
                                                              , QI.SEGMENT4   AS SITE_ID
                                                              , QA.SEGMENT4   AS OPERATION_ID
                                                              , QA.SEGMENT2   AS INSTANCE_TYPE
                                                              , QA.ATTRIBUTE3 AS ORG_INSTANCE_TYPE
                                                           FROM SCM_SYS_LOOKUP_VALUE_SN QA
                                                              , SCM_SYS_LOOKUP_VALUE_SN QI
                                                          WHERE QA.SEGMENT1         = QI.SEGMENT1
                                                            AND EXISTS ( SELECT 1
                                                                           FROM SCM_SYS_LOOKUP_VALUE_SN QJ
                                                                          WHERE QJ.SEGMENT1         = QI.SEGMENT1
                                                                            AND QJ.LOOKUP_TYPE_CODE = 'INSTANCE_ID'
                                                                            AND QJ.ACTIVE_FLAG      = 'Y' )
                                                            AND EXISTS ( SELECT 1
                                                                           FROM FP_INSTANCE_FACTORY_M_SN QF
                                                                              , SCM_FACTORY_M_SN         QG
                                                                          WHERE QF.FACTORY_ID  = QG.FACTORY_ID
                                                                            AND QF.INSTANCE_ID = QI.SEGMENT1
                                                                            AND QG.PLANT_ID    = QI.SEGMENT5
                                                                            AND QF.ACTIVE_FLAG = 'Y'
                                                                            AND QG.ACTIVE_FLAG = 'Y' )
                                                            AND NOT EXISTS ( SELECT 1
                                                                               FROM FP_INSTANCE_FACTORY_M_SN PB
                                                                                  , SCM_FACTORY_M_SN         PA
                                                                                  , SCM_OPERATION_M_SN       PC
                                                                              WHERE PB.FACTORY_ID    = PA.FACTORY_ID
                                                                                AND PA.COMPANY_ID    = PC.COMPANY_ID
                                                                                AND PA.DIVISION_ID   = PC.DIVISION_ID
                                                                                AND PA.SITE_ID       = PC.SITE_ID
                                                                                AND PB.INSTANCE_TYPE = PC.INSTANCE_TYPE
                                                                                AND PB.ACTIVE_FLAG   = 'Y'
                                                                                AND PA.ACTIVE_FLAG   = 'Y'
                                                                                AND PC.ACTIVE_FLAG   = 'Y'
                                                                                AND PC.OPERATION_ID <> 'F4500'
                                                                                AND PB.INSTANCE_ID   = QA.SEGMENT1
                                                                                AND PC.OPERATION_ID  = QA.SEGMENT3
                                                                                AND PC.INSTANCE_TYPE = QA.SEGMENT2 )
                                                            AND QA.LOOKUP_TYPE_CODE = 'INSTANCE_ADD_OPERATION'
                                                            AND QA.ACTIVE_FLAG      = 'Y'
                                                            AND QI.LOOKUP_TYPE_CODE = 'INSTANCE_INFO'
                                                            AND QI.ACTIVE_FLAG      = 'Y'
                                                       ) VA
                                                     , ( SELECT SB.COMPANY_ID
                                                              , SB.DIVISION_ID
                                                              , SB.SITE_ID
                                                              , SB.OPERATION_ID
                                                              , SB.INSTANCE_TYPE
                                                              , CASE WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'A' AND SB.PLANT_ID = 'HQ06' THEN 'KR_CELL_M'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'A' AND SB.PLANT_ID = 'HQ10' THEN 'KR_CELL_M2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'E1' AND SB.PLANT_ID = 'HQ06' THEN 'KR_E_PRE_M'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'E1' AND SB.PLANT_ID = 'HQ10' THEN 'KR_E_PRE_M2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'E3' AND SB.PLANT_ID = 'HQ10' THEN 'KR_E_PRE_M2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'B' AND SB.FACTORY_ID = 'A2' THEN 'KR_FORM_FW'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'E2' THEN 'KR_E_POST_M'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'F' THEN 'KR_FORM_M'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'F0' THEN 'KR_FORM_T'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID IN ('81','82') AND SB.INSTANCE_TYPE = 'A' AND SB.INSTANCE_ID = 'KR_CELL_A2' THEN 'KR_CELL_A2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'A' AND SB.FACTORY_ID = 'AL' THEN 'KR_CELL_A2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID IN ('81','82') AND SB.INSTANCE_TYPE = 'A' THEN 'KR_CELL'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'E3' AND SB.FACTORY_ID != 'EG' THEN 'KR_E_PMIX'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E3' AND SB.FACTORY_ID != 'EG' THEN 'KR_E_PMIX'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'E3' AND SB.FACTORY_ID != 'ER' THEN 'KR_E_PMIX'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E3' AND SB.FACTORY_ID = 'EG' THEN 'KR_E_PRE_A2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E3' AND SB.FACTORY_ID != 'ER' THEN 'KR_E_PMIX'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E1' AND SB.FACTORY_ID != 'EG' THEN 'KR_E_PRE_A'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E1' AND SB.FACTORY_ID = 'EG' THEN 'KR_E_PRE_A2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E1' AND SB.FACTORY_ID = 'EY' THEN 'KR_E_PRE_A2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E1' AND SB.FACTORY_ID = 'EZ' THEN 'KR_E_PRE_A2'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E2' THEN 'KR_E_POST_A'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID IN ('81','82') AND SB.INSTANCE_TYPE = 'F' THEN 'KR_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'P' THEN 'KR_PACK'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'P' THEN 'KR_PACK_M'
                                                                     WHEN SB.SITE_ID = 'A001' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'S' THEN 'KR_SRS'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'A' AND SB.MODEL_TYPE IN ('Cylindrical','Prismatic','Subminiature Cylindrical') THEN 'CN_CELL_M'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'A' AND SB.MODEL_TYPE IN ('Pouch','3D') THEN 'CN_CELL_M2'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'A' AND SB.MODEL_TYPE IN ('SF') THEN 'CN_CELL_M3'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'A' AND SB.MODEL_TYPE IN ('EGL') THEN 'CN_CELL_M4'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'A' AND SB.MODEL_TYPE IN ('2D') THEN 'CN_CELL_M5'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID IN ('40','81','82') AND SB.INSTANCE_TYPE = 'E3' THEN 'CN_E_PMIX'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID IN ('81','82') AND SB.PLANT_ID = 'NA00' AND SB.INSTANCE_TYPE = 'E1' THEN 'CN_E_PRE'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID IN ('81','82') AND SB.PLANT_ID = 'NA00' AND SB.INSTANCE_TYPE = 'E2' THEN 'CN_E_POST'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID IN ('81','82') AND SB.PLANT_ID = 'NB01' AND SB.INSTANCE_TYPE = 'E1' THEN 'CN_E_PRE_AB'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID IN ('81','82') AND SB.PLANT_ID = 'NB01' AND SB.INSTANCE_TYPE = 'E2' THEN 'CN_E_POST_AB'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID IN ('40') AND SB.INSTANCE_TYPE = 'E1' THEN 'CN_E_PRE_M'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID IN ('40') AND SB.INSTANCE_TYPE = 'E2' THEN 'CN_E_POST_M'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'F' THEN 'CN_FORM_M'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'NA00' AND SB.INSTANCE_TYPE = 'F' THEN 'CN_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'NB01' AND SB.INSTANCE_TYPE = 'F' THEN 'CN_FORM_AB'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '40' AND SB.INSTANCE_TYPE = 'F0' THEN 'CN_FORM_T'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'NJ02' AND SB.INSTANCE_TYPE = 'A' THEN 'CN_CELL_E'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'NB02' AND SB.INSTANCE_TYPE = 'A' THEN 'CN_CELL_EB'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'NA00' AND SB.INSTANCE_TYPE = 'A' THEN 'CN_CELL'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'NB01' AND SB.INSTANCE_TYPE = 'A' THEN 'CN_CELL_AB'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'NA00' AND SB.INSTANCE_TYPE = 'P' THEN 'CN_PACK'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'NB01' AND SB.INSTANCE_TYPE = 'P' THEN 'CN_PACK_AB'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '40' AND SB.PLANT_ID = 'NJ01' AND SB.INSTANCE_TYPE = 'P' THEN 'CN_PACK_M'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'NJ02' AND SB.INSTANCE_TYPE = 'F' THEN 'CN_FORM_E'
                                                                     WHEN SB.SITE_ID = 'A002' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'NB02' AND SB.INSTANCE_TYPE = 'F' THEN 'CN_FORM_EB'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'MI00' AND SB.INSTANCE_TYPE = 'A' THEN 'US_CELL'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'MI00' AND SB.INSTANCE_TYPE = 'E1' THEN 'US_E_PRE'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E2' THEN 'US_E_POST'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E3' THEN 'US_E_PMIX'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'P' THEN 'US_PACK'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'MI00' AND SB.INSTANCE_TYPE = 'F' THEN 'US_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'MI02' AND SB.INSTANCE_TYPE = 'A' THEN 'US_CELL_A2'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'MI02' AND SB.INSTANCE_TYPE = 'E1' THEN 'US_E_PRE_A2'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81' AND SB.PLANT_ID = 'MI02' AND SB.INSTANCE_TYPE = 'F' THEN 'US_FORM_A2'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'MI01' AND SB.INSTANCE_TYPE = 'A' THEN 'US_CELL_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'MI01' AND SB.INSTANCE_TYPE = 'F' THEN 'US_FORM_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'MI01' AND SB.INSTANCE_TYPE = 'E1' THEN 'US_E_PRE_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'MI01' AND SB.INSTANCE_TYPE = 'P' THEN 'US_PACK_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_UC' AND SB.PLANT_ID = 'GM00' AND SB.INSTANCE_TYPE = 'A' THEN 'UC_CELL_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_UC' AND SB.PLANT_ID = 'GM00' AND SB.INSTANCE_TYPE = 'E1' THEN 'UC_E_PRE_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_UC' AND SB.PLANT_ID = 'GM00' AND SB.INSTANCE_TYPE = 'F' THEN 'UC_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_UC' AND SB.PLANT_ID = 'GM01' AND SB.INSTANCE_TYPE = 'A' THEN 'UC_CELL_A2'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_UC' AND SB.PLANT_ID = 'GM01' AND SB.INSTANCE_TYPE = 'E1' THEN 'UC_E_PRE_A2'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_UC' AND SB.PLANT_ID = 'GM01' AND SB.INSTANCE_TYPE = 'F' THEN 'UC_FORM_A2'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_HD' AND SB.PLANT_ID = 'HD00' AND SB.INSTANCE_TYPE = 'A' THEN 'HD_CELL_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_HD' AND SB.PLANT_ID = 'HD00' AND SB.INSTANCE_TYPE = 'E1' THEN 'HD_E_PRE_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_HD' AND SB.PLANT_ID = 'HD00' AND SB.INSTANCE_TYPE = 'F' THEN 'HD_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_HD' AND SB.PLANT_ID = 'HD00' AND SB.INSTANCE_TYPE = 'P' THEN 'HD_PACK_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_HG' AND SB.PLANT_ID = 'HG00' AND SB.INSTANCE_TYPE = 'A' THEN 'HG_CELL_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_HG' AND SB.PLANT_ID = 'HG00' AND SB.INSTANCE_TYPE = 'E1' THEN 'HG_E_PRE_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '81_HG' AND SB.PLANT_ID = 'HG00' AND SB.INSTANCE_TYPE = 'F' THEN 'HG_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A004' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E3' THEN 'PL_E_PMIX'
                                                                     WHEN SB.SITE_ID = 'A004' AND SB.DIVISION_ID IN ('81','82') AND SB.INSTANCE_TYPE = 'A' THEN 'PL_CELL'
                                                                     WHEN SB.SITE_ID = 'A004' AND SB.DIVISION_ID IN ('81','82') AND SB.INSTANCE_TYPE = 'P' THEN 'PL_PACK'
                                                                     WHEN SB.SITE_ID = 'A004' AND SB.DIVISION_ID IN ('81','82') AND SB.INSTANCE_TYPE = 'E1' THEN 'PL_E_PRE'
                                                                     WHEN SB.SITE_ID = 'A004' AND SB.DIVISION_ID = '81' AND SB.INSTANCE_TYPE = 'E2' THEN 'PL_E_POST'
                                                                     WHEN SB.SITE_ID = 'A004' AND SB.DIVISION_ID IN ('81','82') AND SB.INSTANCE_TYPE = 'F' THEN 'PL_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A007' AND SB.DIVISION_ID = '81_HM' AND SB.PLANT_ID = 'HM00' AND SB.INSTANCE_TYPE = 'A' THEN 'ID_CELL_A'
                                                                     WHEN SB.SITE_ID = 'A007' AND SB.DIVISION_ID = '81_HM' AND SB.PLANT_ID = 'HM00' AND SB.INSTANCE_TYPE = 'E1' THEN 'ID_E_PRE_A'
                                                                     WHEN SB.SITE_ID = 'A007' AND SB.DIVISION_ID = '81_HM' AND SB.PLANT_ID = 'HM00' AND SB.INSTANCE_TYPE = 'F' THEN 'ID_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A009' AND SB.DIVISION_ID = '81_ST' AND SB.PLANT_ID = 'ST00' AND SB.INSTANCE_TYPE = 'A' THEN 'ST_CELL_A'
                                                                     WHEN SB.SITE_ID = 'A009' AND SB.DIVISION_ID = '81_ST' AND SB.PLANT_ID = 'ST00' AND SB.INSTANCE_TYPE = 'E1' THEN 'ST_E_PRE_A'
                                                                     WHEN SB.SITE_ID = 'A009' AND SB.DIVISION_ID = '81_ST' AND SB.PLANT_ID = 'ST00' AND SB.INSTANCE_TYPE = 'F' THEN 'ST_FORM_A'
                                                                     WHEN SB.SITE_ID = 'A009' AND SB.DIVISION_ID = '81_ST' AND SB.PLANT_ID = 'ST00' AND SB.INSTANCE_TYPE = 'P' THEN 'ST_PACK_A'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'VP_GM01' AND SB.INSTANCE_TYPE = 'A' THEN 'VP_GM_CELL_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'VP_HD00' AND SB.INSTANCE_TYPE = 'A' THEN 'VP_HD_CELL_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'VP_HD00' AND SB.INSTANCE_TYPE = 'P' THEN 'VP_HD_PACK_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'VP_HD00' AND SB.INSTANCE_TYPE = 'E' THEN 'VP_HD_E_PRE_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'VP_MI02' AND SB.INSTANCE_TYPE = 'A' THEN 'VP_MI2_CELL_E'
                                                                     WHEN SB.SITE_ID = 'A009' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'VP_ST00' AND SB.INSTANCE_TYPE = 'P' THEN 'VP_ST_PACK_E'
                                                                     WHEN SB.SITE_ID = 'A009' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'VP_ST00' AND SB.INSTANCE_TYPE = 'A' THEN 'VP_ST_CELL_E'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '40' AND SB.PLANT_ID = 'AZ00' AND SB.INSTANCE_TYPE = 'A' THEN 'AZ_CELL_M'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '40' AND SB.PLANT_ID = 'AZ00' AND SB.INSTANCE_TYPE = 'E1' THEN 'AZ_E_PRE_M'
                                                                     WHEN SB.SITE_ID = 'A003' AND SB.DIVISION_ID = '82' AND SB.PLANT_ID = 'MI04' AND SB.INSTANCE_TYPE = 'L' THEN 'US_LINK_E'
                                                                     ELSE '-' END AS INSTANCE_ID
                                                           FROM ( SELECT TA.COMPANY_ID
                                                                       , TA.DIVISION_ID
                                                                       , TA.SITE_ID
                                                                       , TA.PLANT_ID
                                                                       , TA.FACTORY_ID
                                                                       , TA.OPERATION_ID
                                                                       , TA.MODEL_TYPE
                                                                       , TC.INSTANCE_TYPE
                                                                       , TD.SEGMENT1 AS INSTANCE_ID
                                                                    FROM SCM_LINE_M_SN           TA
                                                                       , SCM_SYS_LOOKUP_VALUE_SN TD
                                                                       , SCM_OPERATION_M_SN      TC
                                                                   WHERE TA.LINE_ID             = TD.SEGMENT3(+)
                                                                     AND TA.COMPANY_ID          = TC.COMPANY_ID
                                                                     AND TA.DIVISION_ID         = TC.DIVISION_ID
                                                                     AND TA.SITE_ID             = TC.SITE_ID
                                                                     AND TA.OPERATION_ID        = TC.OPERATION_ID
                                                                     AND TD.LOOKUP_TYPE_CODE(+) = 'INSTANCE_SPLIT_LINE_DEFINITION'
                                                                     AND TD.ACTIVE_FLAG(+)      = 'Y'
                                                                     AND TA.ACTIVE_FLAG         = 'Y'
                                                                     AND TC.ACTIVE_FLAG         = 'Y'
                                                                ) SB
                                                          GROUP BY SB.COMPANY_ID
                                                                 , SB.DIVISION_ID
                                                                 , SB.SITE_ID
                                                                 , SB.PLANT_ID
                                                                 , SB.FACTORY_ID
                                                                 , SB.OPERATION_ID
                                                                 , SB.MODEL_TYPE
                                                                 , SB.INSTANCE_TYPE
                                                                 , SB.INSTANCE_ID
                                                       ) VB
                                                 WHERE VA.COMPANY_ID        = VB.COMPANY_ID
                                                   AND VA.DIVISION_ID       = VB.DIVISION_ID
                                                   AND VA.SITE_ID           = VB.SITE_ID
                                                   AND VA.OPERATION_ID      = VB.OPERATION_ID
                                                   AND VA.ORG_INSTANCE_TYPE = VB.INSTANCE_TYPE
                                                   AND VB.INSTANCE_ID      <> '-'
                                                 GROUP BY VA.COMPANY_ID
                                                        , VA.DIVISION_ID
                                                        , VA.SITE_ID
                                                        , VA.OPERATION_ID ) HG
                                        WHERE HA.DIVISION_ID        = HB.SEGMENT1
                                          AND HA.COMPANY_ID         = HH.COMPANY_ID
                                          AND HA.SITE_ID            = HI.SITE_ID
                                          AND HA.COMPANY_ID         = HI.COMPANY_ID
                                          AND HA.PLANT_ID           = HC.PLANT_ID
                                          AND HA.SITE_ID            = HC.SITE_ID
                                          AND HA.DIVISION_ID        = HC.DIVISION_ID
                                          AND HA.COMPANY_ID         = HC.COMPANY_ID
                                          AND HA.FACTORY_ID         = HD.FACTORY_ID
                                          AND HA.COMPANY_ID         = HD.COMPANY_ID
                                          AND HA.COMPANY_ID         = HE.COMPANY_ID
                                          AND HA.DIVISION_ID        = HE.DIVISION_ID
                                          AND HA.SITE_ID            = HE.SITE_ID
                                          AND HA.OPERATION_ID       = HE.OPERATION_ID
                                          AND HE.OPERATION_GROUP_ID = HF.SEGMENT1
                                          AND HA.DIVISION_ID        = HG.DIVISION_ID
                                          AND HA.COMPANY_ID         = HG.COMPANY_ID
                                          AND HA.SITE_ID            = HG.SITE_ID
                                          AND HA.OPERATION_ID       = HG.OPERATION_ID
                                          AND HB.LOOKUP_TYPE_CODE   = 'DIVISION_NAME'
                                          AND HE.ACTIVE_FLAG        = 'Y'
                                          AND HF.LOOKUP_TYPE_CODE   = 'SHOP_GROUP_ID'
                                          AND HA.ACTIVE_FLAG        = 'Y' )
                          WHERE OPERATION_ID IN ( SELECT SEGMENT1
                                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                                   WHERE LOOKUP_TYPE = 'SCP_PLAN_OPERATION'
                                                     AND SEGMENT3    = 'A'   /* 공정그룹(Cell) */
                                                     AND ATTRIBUTE1  = 'Y' ) /* Final Operation */
                            AND ( TRIM(P_DIVISION_ID) IS NULL OR DIVISION_ID IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_DIVISION_ID, ',')) ) )
                            AND ( TRIM(V_PLANT_ID)    IS NULL OR PLANT_ID || '-' || OPERATION_GROUP_ID IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(V_PLANT_ID, ',')) ) )
                            AND ( TRIM(P_LINE_ID)     IS NULL OR LINE_ID  IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_LINE_ID, ',')) ) )
                       ) IA
                     , ( SELECT SA.COMPANY_ID
                              , SA.DIVISION_ID
                              , SA.SITE_ID
                              , SA.PLANT_ID
                              , SA.FACTORY_ID
                              , SA.LINE_ID
                              , SA.OPERATION_ID
                              , SA.ITEM_ID
                              , SA.PRIORITY
                           FROM SCM_MST_ITEM_LINE_ASSIGN_SN SA
                          WHERE SA.MONTH   >= V_START_MONTH
                            AND SA.MONTH   <= V_END_MONTH
                            AND SA.ITEM_ID NOT LIKE 'AJR%'
                            AND SA.ITEM_ID IS NOT NULL
                            AND ( TRIM(P_ITEM_ID) IS NULL OR UPPER(SA.ITEM_ID) IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_ITEM_ID, ',')) ) )
                       ) XA
                 WHERE IA.DIVISION_ID  = XA.DIVISION_ID(+)
                   AND IA.SITE_ID      = XA.SITE_ID(+)
                   AND IA.PLANT_ID     = XA.PLANT_ID(+)
                   AND IA.FACTORY_ID   = XA.FACTORY_ID(+)
                   AND IA.LINE_ID      = XA.LINE_ID(+)
                   AND IA.OPERATION_ID = XA.OPERATION_ID(+)
               ) XB
                        --  2026.11.27 AJS (END)
        ;

        /* #TMP_SCP0098_ITEM_LIST_YYYYMM : [E20261215-SCP0098NOYM] 품목 기간 목록이 품목 키만 쓰므로 INSERT 없앰, 아래 GT_SCP0098_ITEM_LIST_TERM 에서 EXISTS 로 확인 */

        /* #TMP_SCP0098_STD_LINE_DATA) Line List */
        INSERT INTO GT_SCP0098_STD_LINE_DATA
             ( DIVISION_ID
             , COMPANY_ID
             , SITE_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , SITE_NAME
             , FACTORY_NAME
             , OPERATION_GROUP_ID
             , OPERATION_GROUP_NAME
             , LINE_NAME
             , OPERATION_NAME
             )
        SELECT /*+ OPT_PARAM('_push_join_predicate' 'false') */ DISTINCT
               A.DIVISION_ID
             , A.COMPANY_ID
             , A.SITE_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , NVL(B.SITE_NAME      , '-') AS SITE_NAME
             , NVL(B.FACTORY_NAME   , '-') AS FACTORY_NAME
             , B.OPERATION_GROUP_ID
             , NVL(B.OPERATION_GROUP, '-') AS OPERATION_GROUP_NAME
             , NVL(B.LINE_NAME      , '-') AS LINE_NAME
             , NVL(B.OPERATION_NAME , '-') AS OPERATION_NAME
          FROM GT_SCP0098_ITEM_LIST A
             --  2026.11.27 AJS (START)
             , ( SELECT HA.COMPANY_ID
                      , HA.DIVISION_ID
                      , HA.SITE_ID
                      , HI.SITE_NAME
                      , HA.PLANT_ID
                      , CASE WHEN HA.OPERATION_ID LIKE 'P%' THEN 'P' ELSE HE.OPERATION_GROUP_ID END AS OPERATION_GROUP_ID
                      , HF.SEGMENT2 AS OPERATION_GROUP
                      , HA.FACTORY_ID
                      , HD.FACTORY_NAME
                      , HA.OPERATION_ID
                      , HE.OPERATION_NAME
                      , HA.LINE_ID
                      , HA.LINE_NAME
                   FROM SCM_LINE_M_SN           HA
                      , SCM_SYS_LOOKUP_VALUE_SN HB
                      , SCM_MST_COMPANY_SN      HH
                      , SCM_SITE_M_SN           HI
                      , SCM_PLANT_M_SN          HC
                      , SCM_FACTORY_M_SN        HD
                      , SCM_OPERATION_M_SN      HE
                      , SCM_SYS_LOOKUP_VALUE_SN HF
                  WHERE HA.DIVISION_ID        = HB.SEGMENT1
                    AND HA.COMPANY_ID         = HH.COMPANY_ID
                    AND HA.SITE_ID            = HI.SITE_ID
                    AND HA.COMPANY_ID         = HI.COMPANY_ID
                    AND HA.PLANT_ID           = HC.PLANT_ID
                    AND HA.SITE_ID            = HC.SITE_ID
                    AND HA.DIVISION_ID        = HC.DIVISION_ID
                    AND HA.COMPANY_ID         = HC.COMPANY_ID
                    AND HA.FACTORY_ID         = HD.FACTORY_ID
                    AND HA.COMPANY_ID         = HD.COMPANY_ID
                    AND HA.COMPANY_ID         = HE.COMPANY_ID
                    AND HA.DIVISION_ID        = HE.DIVISION_ID
                    AND HA.SITE_ID            = HE.SITE_ID
                    AND HA.OPERATION_ID       = HE.OPERATION_ID
                    AND HE.OPERATION_GROUP_ID = HF.SEGMENT1
                    AND HB.LOOKUP_TYPE_CODE   = 'DIVISION_NAME'
                    AND HE.ACTIVE_FLAG        = 'Y'
                    AND HF.LOOKUP_TYPE_CODE   = 'SHOP_GROUP_ID'
                    AND HA.ACTIVE_FLAG        = 'Y' ) B
             --  2026.11.27 AJS (END)
         WHERE A.COMPANY_ID   = B.COMPANY_ID(+)
           AND A.DIVISION_ID  = B.DIVISION_ID(+)
           AND A.SITE_ID      = B.SITE_ID(+)
           AND A.PLANT_ID     = B.PLANT_ID(+)
           AND A.FACTORY_ID   = B.FACTORY_ID(+)
           AND A.OPERATION_ID = B.OPERATION_ID(+)
           AND A.LINE_ID      = B.LINE_ID(+)
        ;

        /* #TMP_SCP0098_STD_ITEM_DATA) Item List */
        INSERT INTO GT_SCP0098_STD_ITEM_DATA
             ( DIVISION_ID
             , COMPANY_ID
             , SITE_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , SITE_NAME
             , FACTORY_NAME
             , OPERATION_GROUP_ID
             , OPERATION_GROUP_NAME
             , LINE_NAME
             , OPERATION_NAME
             , ITEM_ID
             , ITEM_NAME
             )
        SELECT /*+ OPT_PARAM('_push_join_predicate' 'false') OPT_PARAM('optimizer_dynamic_sampling' 2) */   /* [E20261215-SCP0098DS2] 임시 표 행 수 추정(클라우드 표본 0) */
               A.DIVISION_ID
             , A.COMPANY_ID
             , A.SITE_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , NVL(B.SITE_NAME      , '-') AS SITE_NAME
             , NVL(B.FACTORY_NAME   , '-') AS FACTORY_NAME
             , B.OPERATION_GROUP_ID
             , NVL(B.OPERATION_GROUP, '-') AS OPERATION_GROUP_NAME
             , NVL(B.LINE_NAME      , '-') AS LINE_NAME
             , NVL(B.OPERATION_NAME , '-') AS OPERATION_NAME
             , A.ITEM_ID
             , NVL(NK.NICK_NAME, '-') AS ITEM_NAME   /* [E20261215-SCP0098ITEMNM] 행마다 부르던 FN_GET_ITEM_NICKNAME 을 품목 마스터 조인으로 바꿈 */
          FROM GT_SCP0098_ITEM_LIST A
             , ( SELECT S.ITEM_ID
                      , MAX(S.NICK_NAME) AS NICK_NAME
                   FROM SCM_MST_ITEM_SN S
                  WHERE S.NICK_NAME IS NOT NULL
                    AND S.ITEM_ID IN ( SELECT L.ITEM_ID FROM GT_SCP0098_ITEM_LIST L )
                  GROUP BY S.ITEM_ID ) NK
             --  2026.11.27 AJS (START)
             , ( SELECT HA.COMPANY_ID
                      , HA.DIVISION_ID
                      , HA.SITE_ID
                      , HI.SITE_NAME
                      , HA.PLANT_ID
                      , CASE WHEN HA.OPERATION_ID LIKE 'P%' THEN 'P' ELSE HE.OPERATION_GROUP_ID END AS OPERATION_GROUP_ID
                      , HF.SEGMENT2 AS OPERATION_GROUP
                      , HA.FACTORY_ID
                      , HD.FACTORY_NAME
                      , HA.OPERATION_ID
                      , HE.OPERATION_NAME
                      , HA.LINE_ID
                      , HA.LINE_NAME
                   FROM SCM_LINE_M_SN           HA
                      , SCM_SYS_LOOKUP_VALUE_SN HB
                      , SCM_MST_COMPANY_SN      HH
                      , SCM_SITE_M_SN           HI
                      , SCM_PLANT_M_SN          HC
                      , SCM_FACTORY_M_SN        HD
                      , SCM_OPERATION_M_SN      HE
                      , SCM_SYS_LOOKUP_VALUE_SN HF
                  WHERE HA.DIVISION_ID        = HB.SEGMENT1
                    AND HA.COMPANY_ID         = HH.COMPANY_ID
                    AND HA.SITE_ID            = HI.SITE_ID
                    AND HA.COMPANY_ID         = HI.COMPANY_ID
                    AND HA.PLANT_ID           = HC.PLANT_ID
                    AND HA.SITE_ID            = HC.SITE_ID
                    AND HA.DIVISION_ID        = HC.DIVISION_ID
                    AND HA.COMPANY_ID         = HC.COMPANY_ID
                    AND HA.FACTORY_ID         = HD.FACTORY_ID
                    AND HA.COMPANY_ID         = HD.COMPANY_ID
                    AND HA.COMPANY_ID         = HE.COMPANY_ID
                    AND HA.DIVISION_ID        = HE.DIVISION_ID
                    AND HA.SITE_ID            = HE.SITE_ID
                    AND HA.OPERATION_ID       = HE.OPERATION_ID
                    AND HE.OPERATION_GROUP_ID = HF.SEGMENT1
                    AND HB.LOOKUP_TYPE_CODE   = 'DIVISION_NAME'
                    AND HE.ACTIVE_FLAG        = 'Y'
                    AND HF.LOOKUP_TYPE_CODE   = 'SHOP_GROUP_ID'
                    AND HA.ACTIVE_FLAG        = 'Y' ) B
             --  2026.11.27 AJS (END)
         WHERE A.COMPANY_ID   = B.COMPANY_ID(+)
           AND A.DIVISION_ID  = B.DIVISION_ID(+)
           AND A.SITE_ID      = B.SITE_ID(+)
           AND A.PLANT_ID     = B.PLANT_ID(+)
           AND A.FACTORY_ID   = B.FACTORY_ID(+)
           AND A.OPERATION_ID = B.OPERATION_ID(+)
           AND A.LINE_ID      = B.LINE_ID(+)
           AND A.ITEM_ID      = NK.ITEM_ID(+)
        ;

        /* #TARGET_MEASURES */
        INSERT INTO GT_SCP0098_TARGET_MEASURE
             ( MEASURE_UI
             , MEASURE_NAME
             , MEASURE_DB
             , COL_DIV
             , SORT_ORDER_NO
             )
        SELECT IA.MEASURE_UI
             , IA.MEASURE_NAME
             , SUBSTR(IA.MEASURE_UI, 1, INSTR(IA.MEASURE_UI, '_') - 1)                              AS MEASURE_DB
             , SUBSTR(IA.MEASURE_UI, INSTR(IA.MEASURE_UI, '_') + 1, LENGTH(RTRIM(IA.MEASURE_UI)))   AS COL_DIV
             , IA.SORT_ORDER_NO
          FROM ( /* user별 설정한 조회 대상 measure */
                 SELECT UM.COLUMN_NAME       AS MEASURE_UI
                      , M.COLUMN_LABEL_NAME  AS MEASURE_NAME
                      , UM.SORT_ORDER_NO
                   FROM SCM_MST_TITLESET_USER UM
                      , SCM_MST_SHEET_MEASURE M
                  WHERE M.COLUMN_NAME = UM.COLUMN_NAME
                    AND M.PROGRAM_ID  = V_PROGRAM_ID
                    AND M.SHEET_NAME  = V_SHEET_NAME
                    AND M.VALID_YN    = 'Y'
                    AND UM.USER_ID    = P_USER_ID
                    AND UM.PROGRAM_ID = V_PROGRAM_ID
                    AND UM.SHEET_NAME = V_SHEET_NAME

                 UNION ALL
                 /* user별 설정한 measure정보가 없을 경우 default measure를 보여준다. */
                 SELECT M.COLUMN_NAME        AS MEASURE_UI
                      , M.COLUMN_LABEL_NAME  AS MEASURE_NAME
                      , M.SORT_ORDER_NO
                   FROM SCM_MST_SHEET_MEASURE M
                  WHERE M.PROGRAM_ID   = V_PROGRAM_ID
                    AND M.SHEET_NAME   = V_SHEET_NAME
                    AND M.VALID_YN     = 'Y'
                    AND M.DEFAULT_FLAG = 'Y'
                    AND NOT EXISTS ( SELECT 1
                                       FROM SCM_MST_TITLESET_USER SA
                                          , SCM_MST_SHEET_MEASURE SB
                                      WHERE SB.COLUMN_NAME = SA.COLUMN_NAME
                                        AND SB.PROGRAM_ID  = V_PROGRAM_ID
                                        AND SB.SHEET_NAME  = V_SHEET_NAME
                                        AND SB.VALID_YN    = 'Y'
                                        AND SA.USER_ID     = P_USER_ID
                                        AND SA.PROGRAM_ID  = V_PROGRAM_ID
                                        AND SA.SHEET_NAME  = V_SHEET_NAME )
               ) IA
        ;

        /* #TMP_LIST)
           1) Line / Measure Cross = NO work, Ramp up, Load Rate
           2) ITEM / Measure Cross = Daily Capa                    */
        INSERT INTO GT_SCP0098_LINE_MEASURE
             ( DIVISION_ID
             , COMPANY_ID
             , SCM_SITE
             , SITE_NAME
             , PLANT_ID
             , OPERATION_GROUP_ID
             , FACTORY_ID
             , FACTORY_NAME
             , OPERATION_ID
             , OPERATION_NAME
             , LINE_ID
             , LINE_NAME
             , MEASURE_UI
             , MEASURE_NAME
             , MEASURE_DB
             , COL_DIV
             , SORT_ORDER_NO
             , ITEM_ID
             , ITEM_NAME
             )
        SELECT T.DIVISION_ID
             , T.COMPANY_ID
             , T.SITE_ID AS SCM_SITE
             , T.SITE_NAME
             , T.PLANT_ID
             , T.OPERATION_GROUP_ID
             , T.FACTORY_ID
             , T.FACTORY_NAME
             , T.OPERATION_ID
             , T.OPERATION_NAME
             , T.LINE_ID
             , T.LINE_NAME
             , M.MEASURE_UI
             , M.MEASURE_NAME
             , M.MEASURE_DB
             , M.COL_DIV
             , M.SORT_ORDER_NO
             , '/' AS ITEM_ID
             , '-' AS ITEM_NAME
          FROM GT_SCP0098_STD_LINE_DATA T
             , GT_SCP0098_TARGET_MEASURE M
         WHERE M.MEASURE_UI != 'DAILY_CAPA'
        ;

        INSERT INTO GT_SCP0098_LINE_MEAS_DIST
             ( DIVISION_ID
             , COMPANY_ID
             , SCM_SITE
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_GROUP_ID
             , OPERATION_ID
             , LINE_ID
             , MEASURE_UI
             , SITE_NAME
             , FACTORY_NAME
             , LINE_NAME
             , OPERATION_NAME
             , MEASURE_NAME
             , SORT_ORDER_NO
             )
        SELECT A.DIVISION_ID
             , A.COMPANY_ID
             , A.SCM_SITE
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_GROUP_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.MEASURE_UI
             , MAX(A.SITE_NAME)      AS SITE_NAME
             , MAX(A.FACTORY_NAME)   AS FACTORY_NAME
             , MAX(A.LINE_NAME)      AS LINE_NAME
             , MAX(A.OPERATION_NAME) AS OPERATION_NAME
             , MAX(A.MEASURE_NAME)   AS MEASURE_NAME
             , MAX(A.SORT_ORDER_NO)  AS SORT_ORDER_NO
          FROM GT_SCP0098_LINE_MEASURE A
        GROUP BY A.DIVISION_ID
               , A.COMPANY_ID
               , A.SCM_SITE
               , A.PLANT_ID
               , A.FACTORY_ID
               , A.OPERATION_GROUP_ID
               , A.OPERATION_ID
               , A.LINE_ID
               , A.MEASURE_UI
        ;

        INSERT INTO GT_SCP0098_ITEM_MEASURE
             ( DIVISION_ID
             , COMPANY_ID
             , SCM_SITE
             , SITE_NAME
             , PLANT_ID
             , OPERATION_GROUP_ID
             , FACTORY_ID
             , FACTORY_NAME
             , OPERATION_ID
             , OPERATION_NAME
             , LINE_ID
             , LINE_NAME
             , MEASURE_UI
             , MEASURE_NAME
             , MEASURE_DB
             , COL_DIV
             , SORT_ORDER_NO
             , ITEM_ID
             , ITEM_NAME
             )
        SELECT T.DIVISION_ID
             , T.COMPANY_ID
             , T.SITE_ID AS SCM_SITE
             , T.SITE_NAME
             , T.PLANT_ID
             , T.OPERATION_GROUP_ID
             , T.FACTORY_ID
             , T.FACTORY_NAME
             , T.OPERATION_ID
             , T.OPERATION_NAME
             , T.LINE_ID
             , T.LINE_NAME
             , M.MEASURE_UI
             , M.MEASURE_NAME
             , M.MEASURE_DB
             , M.COL_DIV
             , M.SORT_ORDER_NO
             , T.ITEM_ID            AS ITEM_ID
             , NVL(T.ITEM_NAME,'-') AS ITEM_NAME
          FROM GT_SCP0098_STD_ITEM_DATA T
             , GT_SCP0098_TARGET_MEASURE M
         WHERE M.MEASURE_UI = 'DAILY_CAPA'
           AND ( TRIM(P_NICK_NAME) IS NULL OR T.ITEM_NAME IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_NICK_NAME, ',')) ) )
        ;

        /********************************************************************************
        * PROD_READY_RATE
        1, PROD_READY_RATE 변경 가능성 없음으로 추정
        2, TODAY 기준으로 생산준비율 조회
        3, 추후 기간별 생산준비율 관리가 필요할 시 개선 필요
        ********************************************************************************/
        INSERT INTO GT_SCP0098_PROD_READY_RATE
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , PROD_READY_RATE
             )
        SELECT DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , CASE WHEN PROD_READY_RATE IS NOT NULL THEN CAST(PROD_READY_RATE AS NUMBER(10,3))
                    ELSE PROD_READY_RATE
               END AS PROD_READY_RATE
          FROM SCP_MST_CAPA_WORK
         WHERE MEASURE  = 'NO_WORK'
           AND YYYYMMDD = V_TODAY_YYYYMM_FIRSTDAY
        ;

        /********************************************************************************
        * #TMP_MEASURE_CAPA_WORK = ( LINE + NO_WORK, LOAD_RATE, RAMP_UP)
        ********************************************************************************/
        INSERT INTO GT_SCP0098_MEAS_WORK
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , BASIS_YYYYMMDD
             , MEASURE
             , VALUE
             )
        SELECT W.DIVISION_ID
             , W.PLANT_ID
             , W.FACTORY_ID
             , W.OPERATION_ID
             , W.LINE_ID
             , 'D_' || W.YYYYMMDD AS BASIS_YYYYMMDD
             , W.MEASURE
             , CASE WHEN W.VALUE IS NOT NULL AND W.MEASURE = 'LOAD_RATE' THEN CAST(W.VALUE AS NUMBER(13,3))
                    WHEN W.VALUE IS NOT NULL AND W.MEASURE = 'RAMP_UP'   THEN CAST(W.VALUE AS NUMBER(13,3))
                    ELSE W.VALUE
               END AS VALUE
          FROM SCP_MST_CAPA_WORK W
             , GT_SCP0098_STD_LINE_DATA D
         WHERE W.DIVISION_ID  = D.DIVISION_ID
           AND W.PLANT_ID     = D.PLANT_ID
           AND W.FACTORY_ID   = D.FACTORY_ID
           AND W.OPERATION_ID = D.OPERATION_ID
           AND W.LINE_ID      = D.LINE_ID
           AND W.YYYYMMDD     >= P_FROM_YYYYMMDD
           AND W.YYYYMMDD     <= P_TO_YYYYMMDD
        ;

        /********************************************************************************
        *#TMP_DAILYCAPA_DAY
        ********************************************************************************/
        INSERT INTO GT_SCP0098_DAILYCAPA_DAY
             ( BASIS_YYYYMMDD
             , MEASURE
             , YYYYMMDD
             )
        SELECT 'D_' || BASIS_YYYYMMDD          AS BASIS_YYYYMMDD
             , 'DAILY_CAPA'                    AS MEASURE
             , SUBSTR(BASIS_YYYYMMDD, 1, 6)    AS YYYYMMDD
          FROM SCM_SYS_CALENDAR_M
         WHERE BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
           AND BASIS_YYYYMMDD <= P_TO_YYYYMMDD
        ;

        /********************************************************************************
        * #TMP_SCP0098_ITEM_LIST_YYYYMM_TERM
        ********************************************************************************/
        INSERT INTO GT_SCP0098_ITEM_LIST_TERM
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             )
        SELECT IA.DIVISION_ID
             , IA.PLANT_ID
             , IA.FACTORY_ID
             , IA.OPERATION_ID
             , IA.LINE_ID
             , IA.ITEM_ID
             , XA.YYYYMMDD AS YYYYMM
          FROM ( SELECT DISTINCT   /* [E20261215-SCP0098NOYM] 예전 GT_SCP0098_ITEM_LIST_YYYYMM(품목 x 배정 월) 의 품목 키와 같음 */
                        A.DIVISION_ID
                      , A.PLANT_ID
                      , A.FACTORY_ID
                      , A.OPERATION_ID
                      , A.LINE_ID
                      , A.ITEM_ID
                   FROM GT_SCP0098_ITEM_LIST A
                  WHERE EXISTS ( SELECT /*+ NO_UNNEST */ 1   /* 품목 목록 1,960행마다 배정 원장 PK 범위 확인(풀면 PK 465K 전체 읽기) */
                                   FROM SCM_MST_ITEM_LINE_ASSIGN_SN B
                                  WHERE B.COMPANY_ID   = A.COMPANY_ID
                                    AND B.DIVISION_ID  = A.DIVISION_ID
                                    AND B.SITE_ID      = A.SITE_ID
                                    AND B.PLANT_ID     = A.PLANT_ID
                                    AND B.FACTORY_ID   = A.FACTORY_ID
                                    AND B.OPERATION_ID = A.OPERATION_ID
                                    AND B.LINE_ID      = A.LINE_ID
                                    AND B.ITEM_ID      = A.ITEM_ID
                                    AND B.MONTH        >= V_START_MONTH
                                    AND B.MONTH        <= V_END_MONTH ) ) IA
             , ( SELECT DISTINCT YYYYMMDD
                   FROM GT_SCP0098_DAILYCAPA_DAY ) XA
        ;

        /********************************************************************************
        * #TMP_MEASURE_CAPA
        ********************************************************************************/
        INSERT INTO GT_SCP0098_MEAS_CAPA
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             , BASIS_YYYYMM
             , VALUE
             )
        SELECT B.DIVISION_ID
             , B.PLANT_ID
             , B.FACTORY_ID
             , B.OPERATION_ID
             , B.LINE_ID
             , B.ITEM_ID
             , NVL(W.YYYYMM, B.YYYYMM)          AS YYYYMM
             , 'M_' || NVL(W.YYYYMM, B.YYYYMM)  AS BASIS_YYYYMM
             , CASE WHEN W.VALUE IS NOT NULL
                    THEN CAST(NVL(W.VALUE, 0) AS NUMBER(13,0))
                    ELSE W.VALUE
               END AS VALUE
          FROM GT_SCP0098_ITEM_LIST_TERM B
             , SCP_MST_CAPA W
         WHERE W.DIVISION_ID(+)  = B.DIVISION_ID
           AND W.PLANT_ID(+)     = B.PLANT_ID
           AND W.FACTORY_ID(+)   = B.FACTORY_ID
           AND W.OPERATION_ID(+) = B.OPERATION_ID
           AND W.LINE_ID(+)      = B.LINE_ID
           AND W.ITEM_ID(+)      = B.ITEM_ID
           AND W.YYYYMM(+)       = B.YYYYMM
           AND B.YYYYMM          >= V_START_MONTH
           AND B.YYYYMM          <= V_END_MONTH
        ;

        /********************************************************************************
        * NO WORK + Next Day
        ********************************************************************************/
        INSERT INTO GT_SCP0098_MEAS_CAPA_NOWORK
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , BASIS_YYYYMMDD
             , MEASURE
             , VALUE
             , BASIS_YYYYMMDD_NEXT
             )
        SELECT DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , BASIS_YYYYMMDD
             , MEASURE
             , VALUE
             , 'D_' || TO_CHAR(TO_DATE(SUBSTR(BASIS_YYYYMMDD, 3, 8), 'YYYYMMDD') + 1, 'YYYYMMDD') AS BASIS_YYYYMMDD_NEXT
          FROM GT_SCP0098_MEAS_WORK
         WHERE MEASURE = 'NO_WORK'
           AND VALUE   = 1
        ;

        /********************************************************************************
        * OEE = Capa/일
        ********************************************************************************/
        INSERT INTO GT_SCP0098_OEE_TERM
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             , VALUE
             )
        SELECT B.DIVISION_ID
             , B.PLANT_ID
             , B.FACTORY_ID
             , B.OPERATION_ID
             , B.LINE_ID
             , B.ITEM_ID
             , B.YYYYMM
             , W.VALUE
          FROM GT_SCP0098_ITEM_LIST_TERM B
             , SCP_MST_CAPA W
         WHERE W.DIVISION_ID(+)  = B.DIVISION_ID
           AND W.PLANT_ID(+)     = B.PLANT_ID
           AND W.FACTORY_ID(+)   = B.FACTORY_ID
           AND W.OPERATION_ID(+) = B.OPERATION_ID
           AND W.LINE_ID(+)      = B.LINE_ID
           AND W.ITEM_ID(+)      = B.ITEM_ID
           AND W.YYYYMM(+)       = B.YYYYMM
           AND B.YYYYMM          >= V_START_MONTH
           AND B.YYYYMM          <= V_END_MONTH
        ;

        /********************************************************************************
        * Daily Cala Value Calc
        ********************************************************************************/
        /* [E20261215-SCP0098NOCALC] 일 CAPA 769,032행을 GT_SCP0098_CAPA_YMD_CALC 에 넣고(다음 조회 때 DELETE) 다시 읽던 것을
         * 결과 조회문 안에서 바로 계산함. 아래 SELECT 는 예전 INSERT 의 SELECT 그대로(VALUE 만 NUMBER(13,3) 변환) */
        /* [E20261215-SCP0098KMLD] 일 칸 값 = CAST(NVL(월 CAPA, 0) x 라인 일 곱할 값 AS NUMBER(13,3)).
         * GT_SCP0098_MEAS_CAPA 는 품목 x 월 1행(ITEM_LIST_TERM 품목 x 월 DISTINCT, SCP_MST_CAPA PK 결합),
         * GT_SCP0098_DAILYCAPA_DAY.YYYYMMDD = SUBSTR(일, 1, 6) 이라 품목 x 일 769,032행을 펼쳐 피벗하지 않고 월 값과 일 곱할 값을 곱함 */
        V_CALC_SQL := q'~/* [E20261215-SCP0098CAPAYMD] 일 단위 CAPA 행을 GT_SCP0098_CAPA_YMD 에 넣고 UPDATE 5번 하던 것을 바로 계산함 */
                 /* [E20261215-SCP0098DAYJOIN] 월 CAPA 를 일로 펼친 769,032행에 W, PR, NW 를 하나씩 붙이던 것을
                  * 라인 x 일 기준 표 D(라인 81 x 일 396 = 32,076행)에 먼저 붙이고, 품목 측정 확인을 펼치기 전 월 행에서 함 */
                 ( SELECT /*+ NO_MERGE */ M.DIVISION_ID
                               , M.PLANT_ID
                               , M.FACTORY_ID
                               , M.OPERATION_ID
                               , M.LINE_ID
                               , M.ITEM_ID
                               , M.VALUE
                               , M.YYYYMM
                               , KK.KID   /* [E20261215-SCP0098PVKEY] 피벗 묶음 키 7개를 번호 1개로 */
                            FROM GT_SCP0098_MEAS_CAPA M
                               , ( SELECT ROW_NUMBER() OVER (ORDER BY Z.DIVISION_ID, Z.PLANT_ID, Z.FACTORY_ID, Z.OPERATION_ID, Z.LINE_ID, Z.ITEM_ID) AS KID, Z.* FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA ) Z ) KK
                           WHERE KK.DIVISION_ID  = M.DIVISION_ID
                             AND KK.PLANT_ID     = M.PLANT_ID
                             AND KK.FACTORY_ID   = M.FACTORY_ID
                             AND KK.OPERATION_ID = M.OPERATION_ID
                             AND KK.LINE_ID      = M.LINE_ID
                             AND KK.ITEM_ID      = M.ITEM_ID
                             AND EXISTS ( SELECT 1
                                            FROM GT_SCP0098_ITEM_MEASURE SA
                                           WHERE SA.DIVISION_ID  = M.DIVISION_ID
                                             AND SA.PLANT_ID     = M.PLANT_ID
                                             AND SA.FACTORY_ID   = M.FACTORY_ID
                                             AND SA.OPERATION_ID = M.OPERATION_ID
                                             AND SA.LINE_ID      = M.LINE_ID
                                             AND SA.ITEM_ID      = M.ITEM_ID
                                             AND SA.MEASURE_UI   = 'DAILY_CAPA' ) )~';

        V_CALC_D := q'~( SELECT /*+ NO_MERGE */ L.DIVISION_ID
                               , L.PLANT_ID
                               , L.FACTORY_ID
                               , L.OPERATION_ID
                               , L.LINE_ID
                               , IA.YYYYMMDD
                               , IA.MEASURE
                               , IA.BASIS_YYYYMMDD
                               , W.NO_WORK
                               , NW.NO_WORK_NEXTDAY
                               , W.LOAD_RATE
                               , W.RAMP_UP
                               , PR.PROD_RATE
                               , CASE WHEN XA.CAL_YN = 'Y'
                                       AND FS.FACTORY_ID IS NOT NULL
                                      THEN CASE WHEN W.NO_WORK = 1 THEN 0
                                                WHEN NW.NO_WORK_NEXTDAY = 1 THEN NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1) * NVL(PR.PROD_RATE / 100, 1)
                                                WHEN FS.SITE_ID = 'A001'
                                                 AND XA.DAYOFWEEK = 'MON'
                                                THEN NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1) * NVL(PR.PROD_RATE / 100, 1)
                                                ELSE NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1)
                                           END
                                 END AS FACTOR   /* [E20261215-SCP0098FACTOR] 예전 바깥 CASE 와 같은 분기, 값 곱하기만 바깥에서 함 */
                            FROM ( SELECT /*+ NO_MERGE */ DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID
                                     FROM GT_SCP0098_MEAS_CAPA ) L
                           CROSS JOIN GT_SCP0098_DAILYCAPA_DAY IA
                   LEFT JOIN ( SELECT CA.DIVISION_ID
                                    , CA.PLANT_ID
                                    , CA.FACTORY_ID
                                    , CA.OPERATION_ID
                                    , CA.LINE_ID
                                    , CA.BASIS_YYYYMMDD
                                    , ROUND(MAX(CASE WHEN CA.MEASURE = 'NO_WORK'   THEN CA.VALUE END), 2) AS NO_WORK
                                    , MAX(CASE WHEN CA.MEASURE = 'LOAD_RATE' THEN CA.VALUE END)           AS LOAD_RATE
                                    , MAX(CASE WHEN CA.MEASURE = 'RAMP_UP'   THEN CA.VALUE END)           AS RAMP_UP
                                 FROM GT_SCP0098_MEAS_WORK CA
                                WHERE CA.MEASURE IN ( 'NO_WORK', 'LOAD_RATE', 'RAMP_UP' )
                                GROUP BY CA.DIVISION_ID
                                       , CA.PLANT_ID
                                       , CA.FACTORY_ID
                                       , CA.OPERATION_ID
                                       , CA.LINE_ID
                                       , CA.BASIS_YYYYMMDD ) W
                     ON W.DIVISION_ID    = L.DIVISION_ID
                    AND W.PLANT_ID       = L.PLANT_ID
                    AND W.FACTORY_ID     = L.FACTORY_ID
                    AND W.OPERATION_ID   = L.OPERATION_ID
                    AND W.LINE_ID        = L.LINE_ID
                    AND W.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                   LEFT JOIN ( SELECT CA.DIVISION_ID
                                    , CA.PLANT_ID
                                    , CA.FACTORY_ID
                                    , CA.OPERATION_ID
                                    , CA.LINE_ID
                                    , MAX(CA.PROD_READY_RATE) AS PROD_RATE
                                 FROM GT_SCP0098_PROD_READY_RATE CA
                                GROUP BY CA.DIVISION_ID
                                       , CA.PLANT_ID
                                       , CA.FACTORY_ID
                                       , CA.OPERATION_ID
                                       , CA.LINE_ID ) PR
                     ON PR.DIVISION_ID  = L.DIVISION_ID
                    AND PR.PLANT_ID     = L.PLANT_ID
                    AND PR.FACTORY_ID   = L.FACTORY_ID
                    AND PR.OPERATION_ID = L.OPERATION_ID
                    AND PR.LINE_ID      = L.LINE_ID
                   LEFT JOIN ( SELECT DISTINCT
                                      CA.DIVISION_ID
                                    , CA.PLANT_ID
                                    , CA.FACTORY_ID
                                    , CA.OPERATION_ID
                                    , CA.LINE_ID
                                    , CA.BASIS_YYYYMMDD_NEXT
                                    , 1 AS NO_WORK_NEXTDAY
                                 FROM GT_SCP0098_MEAS_CAPA_NOWORK CA ) NW
                     ON NW.DIVISION_ID         = L.DIVISION_ID
                    AND NW.PLANT_ID            = L.PLANT_ID
                    AND NW.FACTORY_ID          = L.FACTORY_ID
                    AND NW.OPERATION_ID        = L.OPERATION_ID
                    AND NW.LINE_ID             = L.LINE_ID
                    AND NW.BASIS_YYYYMMDD_NEXT = IA.BASIS_YYYYMMDD
                   LEFT JOIN ( SELECT IA.BASIS_YYYYMMDD
                      , CASE WHEN EXISTS ( SELECT 1
                                             FROM SCM_SYS_CALENDAR_M SA
                                            WHERE SA.BASIS_YYYYMMDD = SUBSTR(IA.BASIS_YYYYMMDD, -8) )
                             THEN 'Y'
                        END AS CAL_YN
                      , ( SELECT SA.DAYOFWEEK
                            FROM SCM_SYS_CALENDAR_M SA
                           WHERE SA.BASIS_YYYYMMDD = SUBSTR(IA.BASIS_YYYYMMDD, -8) ) AS DAYOFWEEK
                   FROM ( SELECT DISTINCT
                                 BASIS_YYYYMMDD
                            FROM GT_SCP0098_DAILYCAPA_DAY ) IA
               ) XA
                     ON XA.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                   LEFT JOIN ( SELECT SB.FACTORY_ID
                                    , MAX(SB.SITE_ID) AS SITE_ID
                                 FROM SCM_MST_FACTORY_SN SB
                                GROUP BY SB.FACTORY_ID ) FS
                     ON FS.FACTORY_ID = L.FACTORY_ID
                        )~';

        /* PIVOIT Column 처리 */
        V_MQRY_FIELD           := NULL;
        V_MQRY_FIELD_LAST      := NULL;
        V_MQRY_FIELD_PRODREADY := NULL;
        V_PIVOT_IN             := NULL;
        V_OEE_PIVOT            := NULL;
        V_KM_IN                := NULL;   /* [E20261215-SCP0098KMLD] */
        V_PV_FIELD             := NULL;
        V_PV_MONTH             := NULL;

        FOR C1 IN ( SELECT YYYYMMDD
                      FROM ( SELECT 'M_' || A.BASIS_YYYYMM                AS YYYYMMDD
                                  , MIN(A.BASIS_START_DATE) || '01'       AS SORT_ORDER_NO
                               FROM SCM_SYS_CALENDAR_M A
                              WHERE A.BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
                                AND A.BASIS_YYYYMMDD <= P_TO_YYYYMMDD
                           GROUP BY A.BASIS_YYYYMM
                                  , A.MONTH_NAME
                           ) IA
                     WHERE YYYYMMDD LIKE 'M_%'
                  ORDER BY SORT_ORDER_NO )
        LOOP
            V_MQRY_FIELD_PRODREADY := V_MQRY_FIELD_PRODREADY
                                   || '     , CASE WHEN MEASURE_UI = ''DAILY_CAPA'''                       || CHR(10)
                                   || '            THEN XA.OEE_' || C1.YYYYMMDD                             || CHR(10)
                                   || '            ELSE NULL'                                               || CHR(10)
                                   || '       END AS ' || C1.YYYYMMDD                                       || CHR(10);

            V_OEE_PIVOT := V_OEE_PIVOT
                        || '              , MAX(CASE WHEN YYYYMM = ''' || SUBSTR(C1.YYYYMMDD, 3) || ''' THEN VALUE END) AS OEE_' || C1.YYYYMMDD || CHR(10);
        END LOOP;

        FOR C2 IN ( SELECT YYYYMMDD
                      FROM ( SELECT 'D_' || A.BASIS_YYYYMMDD              AS YYYYMMDD
                                  , A.BASIS_YYYYMMDD || '31'              AS SORT_ORDER_NO
                               FROM SCM_SYS_CALENDAR_M A
                              WHERE A.BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
                                AND A.BASIS_YYYYMMDD <= P_TO_YYYYMMDD
                           GROUP BY A.BASIS_YYYYMMDD
                           ) IA
                     WHERE YYYYMMDD LIKE 'D_%'
                  ORDER BY SORT_ORDER_NO )
        LOOP
            V_MQRY_FIELD := V_MQRY_FIELD || '     , ' || C2.YYYYMMDD || CHR(10);

            V_PIVOT_IN := V_PIVOT_IN
                       || CASE WHEN V_PIVOT_IN IS NULL THEN '                             ' ELSE '                           , ' END
                       || '''' || C2.YYYYMMDD || ''' AS ' || C2.YYYYMMDD || CHR(10);

            /* [E20261215-SCP0098KMLD] 일은 오름차순이라 월이 바뀔 때만 월 목록에 넣음 */
            IF V_PV_MONTH IS NULL OR V_PV_MONTH != SUBSTR(C2.YYYYMMDD, 3, 6) THEN
                V_PV_MONTH := SUBSTR(C2.YYYYMMDD, 3, 6);
                V_KM_IN    := V_KM_IN
                           || CASE WHEN V_KM_IN IS NULL THEN '                             ' ELSE '                           , ' END
                           || '''' || V_PV_MONTH || ''' AS M_' || V_PV_MONTH || CHR(10);
            END IF;

            V_PV_FIELD := V_PV_FIELD
                       || '                                                  , CAST( KM.M_' || SUBSTR(C2.YYYYMMDD, 3, 6) || ' * LD.' || C2.YYYYMMDD || ' AS NUMBER(13,3) ) AS ' || C2.YYYYMMDD || CHR(10);

            V_MQRY_FIELD_LAST := V_MQRY_FIELD_LAST
                              || '     , CASE WHEN MEASURE_UI = ''NO_WORK'' AND ' || C2.YYYYMMDD || ' = 1  THEN ''Y'''  || CHR(10)
                              || '            WHEN MEASURE_UI = ''NO_WORK'' AND ' || C2.YYYYMMDD || ' != 1 THEN ''''' || CHR(10)
                              || '            ELSE TO_CHAR(' || C2.YYYYMMDD || ', ''FM99999999990.000'')'   || CHR(10)
                              || '       END AS ' || C2.YYYYMMDD                                            || CHR(10);
        END LOOP;

        V_MEXEC := 'SELECT /*+ OPT_PARAM(''optimizer_dynamic_sampling'' 2) */ DIVISION_ID'   /* [E20261215-SCP0098NOCALC] 임시 표 통계 없음, 클라우드 표본 추정 0 */ || CHR(10)
                || '     , PLANT_ID'                                                 || CHR(10)
                || '     , FACTORY_ID'                                               || CHR(10)
                || '     , OPERATION_ID'                                             || CHR(10)
                || '     , LINE_ID'                                                  || CHR(10)
                || '     , MEASURE_UI'                                               || CHR(10)
                || '     , ITEM_ID'                                                  || CHR(10)
                || '     , ITEM_NAME'                                                || CHR(10)
                || '     , FACTORY_NAME'                                             || CHR(10)
                || '     , LINE_NAME'                                                || CHR(10)
                || '     , MEASURE_NAME'                                             || CHR(10)
                || '     , SORT_ORDER_NO'                                            || CHR(10)
                || V_MQRY_FIELD_PRODREADY
                || V_MQRY_FIELD_LAST
                || '     , PRODUCT_READY'                                            || CHR(10)
                || '  FROM ( SELECT DATA.DIVISION_ID'                                || CHR(10)
                || '              , DATA.PLANT_ID'                                   || CHR(10)
                || '              , DATA.FACTORY_ID'                                 || CHR(10)
                || '              , DATA.OPERATION_ID'                               || CHR(10)
                || '              , DATA.LINE_ID'                                    || CHR(10)
                || '              , DATA.MEASURE_UI'                                 || CHR(10)
                || '              , DATA.ITEM_ID'                                    || CHR(10)
                || '              , DATA.ITEM_NAME'                                  || CHR(10)
                || '              , DATA.FACTORY_NAME'                               || CHR(10)
                || '              , DATA.LINE_NAME'                                  || CHR(10)
                || '              , DATA.MEASURE_NAME'                               || CHR(10)
                || '              , DATA.SORT_ORDER_NO'                              || CHR(10)
                || REPLACE(V_MQRY_FIELD, '     , ', '              , DATA.')
                || '              , ( SELECT MAX(PROD_READY_RATE)'                   || CHR(10)
                || '                    FROM GT_SCP0098_PROD_READY_RATE'             || CHR(10)
                || '                   WHERE DIVISION_ID  = DATA.DIVISION_ID'        || CHR(10)
                || '                     AND PLANT_ID     = DATA.PLANT_ID'           || CHR(10)
                || '                     AND FACTORY_ID   = DATA.FACTORY_ID'         || CHR(10)
                || '                     AND OPERATION_ID = DATA.OPERATION_ID'       || CHR(10)
                || '                     AND LINE_ID      = DATA.LINE_ID ) AS PRODUCT_READY' || CHR(10)
                || '           FROM ( SELECT IA.DIVISION_ID'                         || CHR(10)
                || '                       , IA.PLANT_ID'                            || CHR(10)
                || '                       , IA.FACTORY_ID'                          || CHR(10)
                || '                       , IA.OPERATION_ID'                        || CHR(10)
                || '                       , IA.LINE_ID'                             || CHR(10)
                || '                       , IA.MEASURE_UI'                          || CHR(10)
                || '                       , IA.ITEM_ID'                             || CHR(10)
                || '                       , IA.ITEM_NAME'                           || CHR(10)
                || '                       , IA.FACTORY_NAME'                        || CHR(10)
                || '                       , IA.LINE_NAME'                           || CHR(10)
                || '                       , IA.MEASURE_NAME'                        || CHR(10)
                || '                       , IA.SORT_ORDER_NO'                       || CHR(10)
                || REPLACE(V_MQRY_FIELD, '     , ', '                       , IA.')
                --  2026.12.08 AJS (START)
--              || '                    FROM ( SELECT A.DIVISION_ID'                 || CHR(10)
--              || '                                , A.PLANT_ID'                    || CHR(10)
--              || '                                , A.FACTORY_ID'                  || CHR(10)
--              || '                                , A.OPERATION_ID'                || CHR(10)
--              || '                                , A.LINE_ID'                     || CHR(10)
--              || '                                , A.MEASURE   AS MEASURE_UI'     || CHR(10)
--              || '                                , A.ITEM_ID'                     || CHR(10)
--              || '                                , L.ITEM_NAME'                   || CHR(10)
--              || '                                , L.FACTORY_NAME'                || CHR(10)
--              || '                                , L.LINE_NAME'                   || CHR(10)
--              || '                                , L.MEASURE_NAME'                || CHR(10)
--              || '                                , L.SORT_ORDER_NO'               || CHR(10)
--              || '                                , A.BASIS_YYYYMMDD'              || CHR(10)
--              || '                                , A.VALUE'                       || CHR(10)
--              || '                             FROM GT_SCP0098_CAPA_YMD_CALC A'    || CHR(10)
--              || '                                , GT_SCP0098_ITEM_MEASURE L'     || CHR(10)
--              || '                            WHERE A.DIVISION_ID  = L.DIVISION_ID'  || CHR(10)
--              || '                              AND A.PLANT_ID     = L.PLANT_ID'     || CHR(10)
--              || '                              AND A.FACTORY_ID   = L.FACTORY_ID'   || CHR(10)
--              || '                              AND A.OPERATION_ID = L.OPERATION_ID' || CHR(10)
--              || '                              AND A.LINE_ID      = L.LINE_ID'      || CHR(10)
--              || '                              AND A.ITEM_ID      = L.ITEM_ID'      || CHR(10)
--              || '                              AND A.MEASURE      = L.MEASURE_UI'   || CHR(10)
--              || '                         )'                                      || CHR(10)
--              || '                   PIVOT ( MAX(VALUE)'                           || CHR(10)
--              || '                           FOR BASIS_YYYYMMDD IN ('              || CHR(10)
--              || V_PIVOT_IN
--              || '                           ) ) IA'                               || CHR(10)
                || '                    FROM ( SELECT /*+ LEADING(XP L) USE_HASH(L) */ XP.*' || CHR(10)
                || '                                , L.ITEM_NAME'             || CHR(10)
                || '                                , L.FACTORY_NAME'          || CHR(10)
                || '                                , L.LINE_NAME'             || CHR(10)
                || '                                , L.MEASURE_NAME'          || CHR(10)
                || '                                , L.SORT_ORDER_NO'         || CHR(10)
                /* [E20261215-SCP0098PVKEY] 769,032행 피벗을 키 7개 대신 번호 KID 1개로 묶고, 1,942행 피벗 결과에 키를 되붙임.
                 * MEASURE_UI 는 GT_SCP0098_DAILYCAPA_DAY.MEASURE 값('DAILY_CAPA', INSERT 2곳 상수) */
                || '                             FROM ( SELECT KK.DIVISION_ID' || CHR(10)
                || '                                         , KK.PLANT_ID' || CHR(10)
                || '                                         , KK.FACTORY_ID' || CHR(10)
                || '                                         , KK.OPERATION_ID' || CHR(10)
                || '                                         , KK.LINE_ID' || CHR(10)
                || '                                         , ''DAILY_CAPA'' AS MEASURE_UI' || CHR(10)
                || '                                         , KK.ITEM_ID' || CHR(10)
                || '                                         , PV.*' || CHR(10)
                /* [E20261215-SCP0098KMLD] 769,032행 피벗 대신 KM(품목 x 월) x LD(라인 x 일) */
                || '                                      FROM ( SELECT KM.KID' || CHR(10)
                || V_PV_FIELD
                || '                                               FROM ( SELECT *' || CHR(10)
                || '                                                        FROM ( SELECT M.KID, M.DIVISION_ID, M.PLANT_ID, M.FACTORY_ID, M.OPERATION_ID, M.LINE_ID, M.YYYYMM, NVL(M.VALUE, 0) AS VALUE' || CHR(10)
                || '                                                                 FROM ' || V_CALC_SQL || ' M' || CHR(10)
                || '                                                                WHERE M.YYYYMM IN ( SELECT YYYYMMDD FROM GT_SCP0098_DAILYCAPA_DAY WHERE MEASURE = ''DAILY_CAPA'' ) )' || CHR(10)
                || '                                                       PIVOT ( MAX(VALUE) FOR YYYYMM IN (' || CHR(10)
                || V_KM_IN
                || '                                                             ) ) ) KM' || CHR(10)
                || '                                                  , ( SELECT *' || CHR(10)
                || '                                                        FROM ( SELECT D.DIVISION_ID, D.PLANT_ID, D.FACTORY_ID, D.OPERATION_ID, D.LINE_ID, D.BASIS_YYYYMMDD, D.FACTOR' || CHR(10)
                || '                                                                 FROM ' || V_CALC_D || ' D' || CHR(10)
                || '                                                                WHERE D.MEASURE = ''DAILY_CAPA'' )' || CHR(10)
                || '                                                       PIVOT ( MAX(FACTOR) FOR BASIS_YYYYMMDD IN (' || CHR(10)
                || V_PIVOT_IN
                || '                                                             ) ) ) LD' || CHR(10)
                || '                                              WHERE LD.DIVISION_ID = KM.DIVISION_ID' || CHR(10)
                || '                                                AND LD.PLANT_ID = KM.PLANT_ID' || CHR(10)
                || '                                                AND LD.FACTORY_ID = KM.FACTORY_ID' || CHR(10)
                || '                                                AND LD.OPERATION_ID = KM.OPERATION_ID' || CHR(10)
                || '                                                AND LD.LINE_ID = KM.LINE_ID ) PV' || CHR(10)
                || '                                         , ( SELECT ROW_NUMBER() OVER (ORDER BY Z.DIVISION_ID, Z.PLANT_ID, Z.FACTORY_ID, Z.OPERATION_ID, Z.LINE_ID, Z.ITEM_ID) AS KID, Z.* FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA ) Z ) KK' || CHR(10)
                || '                                     WHERE KK.KID = PV.KID ) XP' || CHR(10)
                || '                                , ( SELECT DISTINCT DIVISION_ID' || CHR(10)
                || '                                         , PLANT_ID'       || CHR(10)
                || '                                         , FACTORY_ID'     || CHR(10)
                || '                                         , OPERATION_ID'   || CHR(10)
                || '                                         , LINE_ID'        || CHR(10)
                || '                                         , ITEM_ID'        || CHR(10)
                || '                                         , MEASURE_UI'     || CHR(10)
                || '                                         , ITEM_NAME'      || CHR(10)
                || '                                         , FACTORY_NAME'   || CHR(10)
                || '                                         , LINE_NAME'      || CHR(10)
                || '                                         , MEASURE_NAME'   || CHR(10)
                || '                                         , SORT_ORDER_NO'  || CHR(10)
                || '                                      FROM GT_SCP0098_ITEM_MEASURE ) L' || CHR(10)
                || '                            WHERE L.DIVISION_ID  = XP.DIVISION_ID' || CHR(10)
                || '                              AND L.PLANT_ID     = XP.PLANT_ID' || CHR(10)
                || '                              AND L.FACTORY_ID   = XP.FACTORY_ID' || CHR(10)
                || '                              AND L.OPERATION_ID = XP.OPERATION_ID' || CHR(10)
                || '                              AND L.LINE_ID      = XP.LINE_ID' || CHR(10)
                || '                              AND L.ITEM_ID      = XP.ITEM_ID' || CHR(10)
                || '                              AND L.MEASURE_UI   = XP.MEASURE_UI ) IA' || CHR(10)
                --  2026.12.08 AJS (END)
                || '                  UNION ALL'                                     || CHR(10)
                || '                  SELECT IB.DIVISION_ID'                         || CHR(10)
                || '                       , IB.PLANT_ID'                            || CHR(10)
                || '                       , IB.FACTORY_ID'                          || CHR(10)
                || '                       , IB.OPERATION_ID'                        || CHR(10)
                || '                       , IB.LINE_ID'                             || CHR(10)
                || '                       , IB.MEASURE_UI'                          || CHR(10)
                || '                       , IB.ITEM_ID'                             || CHR(10)
                || '                       , IB.ITEM_NAME'                           || CHR(10)
                || '                       , IB.FACTORY_NAME'                        || CHR(10)
                || '                       , IB.LINE_NAME'                           || CHR(10)
                || '                       , IB.MEASURE_NAME'                        || CHR(10)
                || '                       , IB.SORT_ORDER_NO'                       || CHR(10)
                || REPLACE(V_MQRY_FIELD, '     , ', '                       , IB.')
                || '                    FROM ( SELECT A.DIVISION_ID'                 || CHR(10)
                || '                                , A.PLANT_ID'                    || CHR(10)
                || '                                , A.FACTORY_ID'                  || CHR(10)
                || '                                , A.OPERATION_ID'                || CHR(10)
                || '                                , A.LINE_ID'                     || CHR(10)
                || '                                , A.MEASURE AS MEASURE_UI'       || CHR(10)
                || '                                , '' ''     AS ITEM_ID'          || CHR(10)
                || '                                , '' ''     AS ITEM_NAME'        || CHR(10)
                || '                                , L.FACTORY_NAME'                || CHR(10)
                || '                                , L.LINE_NAME'                   || CHR(10)
                || '                                , L.MEASURE_NAME'                || CHR(10)
                || '                                , L.SORT_ORDER_NO'               || CHR(10)
                || '                                , A.BASIS_YYYYMMDD'              || CHR(10)
                || '                                , A.VALUE'                       || CHR(10)
                || '                             FROM GT_SCP0098_MEAS_WORK A'        || CHR(10)
                || '                                , GT_SCP0098_LINE_MEAS_DIST L'   || CHR(10)
                || '                            WHERE A.DIVISION_ID  = L.DIVISION_ID'  || CHR(10)
                || '                              AND A.PLANT_ID     = L.PLANT_ID'     || CHR(10)
                || '                              AND A.FACTORY_ID   = L.FACTORY_ID'   || CHR(10)
                || '                              AND A.OPERATION_ID = L.OPERATION_ID' || CHR(10)
                || '                              AND A.LINE_ID      = L.LINE_ID'      || CHR(10)
                || '                              AND A.MEASURE      = L.MEASURE_UI'   || CHR(10)
                || '                              AND A.MEASURE      != ''DAILY_CAPA''' || CHR(10)
                || '                         )'                                      || CHR(10)
                || '                   PIVOT ( MAX(VALUE)'                           || CHR(10)
                || '                           FOR BASIS_YYYYMMDD IN ('              || CHR(10)
                || V_PIVOT_IN
                || '                           ) ) IB'                               || CHR(10)
                || '                ) DATA'                                          || CHR(10)
                || '       ) A'                                                      || CHR(10)
                || '     , ( SELECT DIVISION_ID  AS OT_DIVISION_ID'                  || CHR(10)
                || '              , PLANT_ID     AS OT_PLANT_ID'                     || CHR(10)
                || '              , FACTORY_ID   AS OT_FACTORY_ID'                   || CHR(10)
                || '              , OPERATION_ID AS OT_OPERATION_ID'                 || CHR(10)
                || '              , LINE_ID      AS OT_LINE_ID'                      || CHR(10)
                || '              , ITEM_ID      AS OT_ITEM_ID'                      || CHR(10)
                || V_OEE_PIVOT
                || '           FROM GT_SCP0098_OEE_TERM'                             || CHR(10)
                || '          GROUP BY DIVISION_ID'                                  || CHR(10)
                || '                 , PLANT_ID'                                     || CHR(10)
                || '                 , FACTORY_ID'                                   || CHR(10)
                || '                 , OPERATION_ID'                                 || CHR(10)
                || '                 , LINE_ID'                                      || CHR(10)
                || '                 , ITEM_ID ) XA'                                 || CHR(10)
                || ' WHERE XA.OT_DIVISION_ID(+)  = A.DIVISION_ID'                    || CHR(10)
                || '   AND XA.OT_PLANT_ID(+)     = A.PLANT_ID'                       || CHR(10)
                || '   AND XA.OT_FACTORY_ID(+)   = A.FACTORY_ID'                     || CHR(10)
                || '   AND XA.OT_OPERATION_ID(+) = A.OPERATION_ID'                   || CHR(10)
                || '   AND XA.OT_LINE_ID(+)      = A.LINE_ID'                        || CHR(10)
                || '   AND XA.OT_ITEM_ID(+)      = A.ITEM_ID'                        || CHR(10)
                || 'ORDER BY DIVISION_ID'                                            || CHR(10)
                || '       , PLANT_ID'                                               || CHR(10)
                || '       , FACTORY_ID'                                             || CHR(10)
                || '       , OPERATION_ID'                                           || CHR(10)
                || '       , LINE_ID'                                                || CHR(10)
                || '       , SORT_ORDER_NO'                                          || CHR(10)
                || '       , ITEM_ID'                                                || CHR(10)
        ;

        OPEN O_RC FOR V_MEXEC;

        OPEN O_RESULT_CURSOR FOR
            SELECT NULL AS ERR_MESSAGE
              FROM DUAL
             WHERE 1 = 0
        ;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_MESSAGE := SQLERRM;

            OPEN O_RC FOR
                SELECT NULL AS DUMMY
                  FROM DUAL
                 WHERE 1 = 0
            ;

            OPEN O_RESULT_CURSOR FOR
                SELECT V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL
            ;
    END P_GET_CAPA_MOBILITYIT;

/*==================================================================================================
 * Program ID   : SCP0098_GET_CAPA_MobilityIT_LINE
 * Description  :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2020/07/19   khj79          최초작성 - SCP0049_GET_CAPA 참조 => SCP0013 ,Production Plan Line 참조
 * 2020/08/21   khj79          최초작성 - SCP0049_GET_CAPA 참조 => Line Assign / Operation / LOCATION_GROUP_ROUTE
 * 2020/08/23   vadabi3        최초작성 - SCP0049_GET_CAPA 참조 => PIVOT
 * 2020/09/06   vadabi3        Version 2 - 조회 대상 개선
 * 2025/08/01   hrkim		   PJ20257329 최적화 Planning Input Constraint UI 개발 및 Master Validation 확산 : Cell 완성 공정 하드코딩 변경
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *==================================================================================================*/
    PROCEDURE P_GET_CAPA_MOBILITYIT_LINE (
        P_TODAY_YYYYMMDD    IN  VARCHAR2
      , P_FROM_YYYYMMDD     IN  VARCHAR2
      , P_TO_YYYYMMDD       IN  VARCHAR2
      , P_DIVISION_ID       IN  VARCHAR2
      , P_PLANT_ID          IN  VARCHAR2
      , P_LINE_ID           IN  VARCHAR2
      , P_OPERATION_ID      IN  VARCHAR2
      , P_MODEL_ID          IN  VARCHAR2
      , P_ITEM_ID           IN  VARCHAR2
      , P_NICK_NAME         IN  VARCHAR2
      , P_BUCKET            IN  VARCHAR2
      , P_USER_ID           IN  VARCHAR2
      , P_DEBUG_MODE        IN  VARCHAR2
      , O_RC                OUT SYS_REFCURSOR
      , O_RESULT_CURSOR     OUT SYS_REFCURSOR
    )
    IS
        /* Declare */
        V_PROGRAM_ID            VARCHAR2(400 CHAR) := 'SCP0098';
        V_SHEET_NAME            VARCHAR2(600 CHAR) := 'CAPA_SMALL';
        V_TODAY_YYYYMM          VARCHAR2(6 CHAR);

        /* 날짜 조건용 변수 설정 */
        V_START_MONTH           VARCHAR2(6 CHAR);   /* 시작 월(현재월 +1 년) */
        V_END_MONTH             VARCHAR2(6 CHAR);   /* 마지막 월 */

        V_TODAY_YYYYMM_FIRSTDAY VARCHAR2(8 CHAR);

        /* 쿼리 실행용 변수 */
        V_MEXEC                 CLOB;
        V_MQRY_FIELD            CLOB;
        V_MQRY_FIELD_LAST       CLOB;
        V_MQRY_FIELD_PRODREADY  CLOB;
        V_PIVOT_AGG             CLOB;
        V_OEE_PIVOT             CLOB;

        V_ERR_MESSAGE           VARCHAR2(4000 CHAR);
    BEGIN

        DELETE FROM GT_SCP0098_ITEM_LIST;
        DELETE FROM GT_SCP0098_ITEM_LIST_YYYYMM;
        DELETE FROM GT_SCP0098_STD_LINE_DATA;
        DELETE FROM GT_SCP0098_STD_ITEM_DATA;
        DELETE FROM GT_SCP0098_TARGET_MEASURE;
        DELETE FROM GT_SCP0098_LINE_MEASURE;
        DELETE FROM GT_SCP0098_LINE_MEAS_DIST;
        DELETE FROM GT_SCP0098_ITEM_MEASURE;
        DELETE FROM GT_SCP0098_PROD_READY_RATE;
        DELETE FROM GT_SCP0098_MEAS_WORK;
        DELETE FROM GT_SCP0098_DAILYCAPA_DAY;
        DELETE FROM GT_SCP0098_ITEM_LIST_TERM;
        DELETE FROM GT_SCP0098_MEAS_CAPA;
        DELETE FROM GT_SCP0098_MEAS_CAPA_NOWORK;
        DELETE FROM GT_SCP0098_OEE_TERM;
        DELETE FROM GT_SCP0098_CAPA_YMD;
        DELETE FROM GT_SCP0098_CAPA_YMD_CALC;

        V_TODAY_YYYYMM := SUBSTR(P_TODAY_YYYYMMDD, 1, 6);

        /* 조회 날짜 설정 */
        V_START_MONTH := SUBSTR(P_FROM_YYYYMMDD, 1, 6); /* 현재일 */
        V_END_MONTH   := SUBSTR(P_TO_YYYYMMDD  , 1, 6); /* 조회일자가 기준을 넘을 경우 Y+1 으로 조회 */

        V_TODAY_YYYYMM_FIRSTDAY := V_TODAY_YYYYMM || '01';

        /* #TMP_SCP0098_ITEM_LIST_ALL) LOCATION_GROUP_ROUTE */
        /* [PJ20257329] 2025.08.01 Cell 완성 공정 하드코딩 변경 — 테이블 변수 대신 IN 서브쿼리로 옮겼다 */
        INSERT INTO GT_SCP0098_ITEM_LIST
             ( DIVISION_ID
             , COMPANY_ID
             , SITE_ID
             , PLANT_ID
             , OPERATION_GROUP_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , ITEM_CLASS
             )
--        SELECT DISTINCT
        SELECT /*+ NO_MERGE(IA) */ DISTINCT
               IA.DIVISION_ID
             , IA.COMPANY_ID
             , IA.SITE_ID
             , IA.PLANT_ID
             , IA.OPERATION_GROUP_ID
             , IA.FACTORY_ID
             , IA.OPERATION_ID
             , IA.LINE_ID
             , XA.ITEM_ID
             , ( SELECT MAX(SA.ITEM_CLASS)
                   FROM SCM_ITEM_M_SN SA
                  WHERE SA.COMPANY_ID  = XA.COMPANY_ID
                    AND SA.DIVISION_ID = XA.DIVISION_ID
                    AND SA.SITE_ID     = XA.SITE_ID
                    AND SA.ITEM_ID     = XA.ITEM_ID
                    AND SA.ITEM_CLASS  = 'ES1901'
                    AND SA.ACTIVE_FLAG = 'Y' ) AS ITEM_CLASS
          FROM ( SELECT DISTINCT
                        DIVISION_ID
                      , COMPANY_ID
                      , SITE_ID
                      , PLANT_ID
                      , OPERATION_GROUP_ID
                      , FACTORY_ID
                      , OPERATION_ID
                      , LINE_ID
                   FROM SCM_LINE_HIERARCHY_V_SN
                  WHERE OPERATION_ID IN ( SELECT SEGMENT1
                                            FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                           WHERE LOOKUP_TYPE = 'SCP_PLAN_OPERATION'
                                             AND SEGMENT3    = 'A'   /* 공정그룹(Cell) */
                                             AND ATTRIBUTE1  = 'Y' ) /* Final Operation */
                    AND ( TRIM(P_DIVISION_ID) IS NULL OR DIVISION_ID IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_DIVISION_ID, ',')) ) )
                    AND ( TRIM(P_PLANT_ID)    IS NULL OR PLANT_ID    IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_PLANT_ID, ',')) ) )
                    AND ( TRIM(P_LINE_ID)     IS NULL OR LINE_ID     IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_LINE_ID, ',')) ) )
               ) IA
             , ( SELECT SA.COMPANY_ID
                      , SA.DIVISION_ID
                      , SA.SITE_ID
                      , SA.PLANT_ID
                      , SA.FACTORY_ID
                      , SA.LINE_ID
                      , SA.OPERATION_ID
                      , SA.ITEM_ID
                      , SA.PRIORITY
                   FROM SCM_MST_ITEM_LINE_ASSIGN_SN SA
                  WHERE SA.MONTH   >= V_START_MONTH
                    AND SA.MONTH   <= V_END_MONTH
                    AND SA.ITEM_ID NOT LIKE 'AJR%'
                    AND SA.ITEM_ID IS NOT NULL
                    AND ( TRIM(P_ITEM_ID) IS NULL OR SA.ITEM_ID IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_ITEM_ID, ',')) ) )
               ) XA
         WHERE IA.DIVISION_ID  = XA.DIVISION_ID(+)
           AND IA.SITE_ID      = XA.SITE_ID(+)
           AND IA.PLANT_ID     = XA.PLANT_ID(+)
           AND IA.FACTORY_ID   = XA.FACTORY_ID(+)
           AND IA.LINE_ID      = XA.LINE_ID(+)
           AND IA.OPERATION_ID = XA.OPERATION_ID(+)
           AND XA.PRIORITY     NOT IN ('0', '9')
        ;

        /* #TMP_SCP0098_ITEM_LIST_YYYYMM */
        INSERT INTO GT_SCP0098_ITEM_LIST_YYYYMM
             ( DIVISION_ID
             , SITE_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             )
        SELECT A.DIVISION_ID
             , A.SITE_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.ITEM_ID
             , B.MONTH AS YYYYMM
          FROM GT_SCP0098_ITEM_LIST A
             , SCM_MST_ITEM_LINE_ASSIGN_SN B
         WHERE A.COMPANY_ID   = B.COMPANY_ID
           AND A.DIVISION_ID  = B.DIVISION_ID
           AND A.SITE_ID      = B.SITE_ID
           AND A.PLANT_ID     = B.PLANT_ID
           AND A.FACTORY_ID   = B.FACTORY_ID
           AND A.OPERATION_ID = B.OPERATION_ID
           AND A.LINE_ID      = B.LINE_ID
           AND A.ITEM_ID      = B.ITEM_ID
           AND B.MONTH        >= V_START_MONTH
           AND B.MONTH        <= V_END_MONTH
        ;

        /* #TMP_SCP0098_STD_LINE_DATA) Line List */
        INSERT INTO GT_SCP0098_STD_LINE_DATA
             ( DIVISION_ID
             , COMPANY_ID
             , SITE_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , SITE_NAME
             , FACTORY_NAME
             , OPERATION_GROUP_ID
             , OPERATION_GROUP_NAME
             , LINE_NAME
             , OPERATION_NAME
             )
        SELECT /*+ OPT_PARAM('_push_join_predicate' 'false') */ DISTINCT
               A.DIVISION_ID
             , A.COMPANY_ID
             , A.SITE_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , NVL(B.SITE_NAME      , '-') AS SITE_NAME
             , NVL(B.FACTORY_NAME   , '-') AS FACTORY_NAME
             , B.OPERATION_GROUP_ID
             , NVL(B.OPERATION_GROUP, '-') AS OPERATION_GROUP_NAME
             , NVL(B.LINE_NAME      , '-') AS LINE_NAME
             , NVL(B.OPERATION_NAME , '-') AS OPERATION_NAME
          FROM GT_SCP0098_ITEM_LIST A
             , SCM_LINE_HIERARCHY_V_SN B
         WHERE A.COMPANY_ID   = B.COMPANY_ID(+)
           AND A.DIVISION_ID  = B.DIVISION_ID(+)
           AND A.SITE_ID      = B.SITE_ID(+)
           AND A.PLANT_ID     = B.PLANT_ID(+)
           AND A.FACTORY_ID   = B.FACTORY_ID(+)
           AND A.OPERATION_ID = B.OPERATION_ID(+)
           AND A.LINE_ID      = B.LINE_ID(+)
        ;

        /* #TMP_SCP0098_STD_ITEM_DATA) Item List */
        INSERT INTO GT_SCP0098_STD_ITEM_DATA
             ( DIVISION_ID
             , COMPANY_ID
             , SITE_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , SITE_NAME
             , FACTORY_NAME
             , OPERATION_GROUP_ID
             , OPERATION_GROUP_NAME
             , LINE_NAME
             , OPERATION_NAME
             , ITEM_ID
             , ITEM_NAME
             )
        SELECT /*+ OPT_PARAM('_push_join_predicate' 'false') */
               A.DIVISION_ID
             , A.COMPANY_ID
             , A.SITE_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , NVL(B.SITE_NAME      , '-') AS SITE_NAME
             , NVL(B.FACTORY_NAME   , '-') AS FACTORY_NAME
             , B.OPERATION_GROUP_ID
             , NVL(B.OPERATION_GROUP, '-') AS OPERATION_GROUP_NAME
             , NVL(B.LINE_NAME      , '-') AS LINE_NAME
             , NVL(B.OPERATION_NAME , '-') AS OPERATION_NAME
             , A.ITEM_ID
             , NVL(FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.ITEM_ID), '-') AS ITEM_NAME
          FROM GT_SCP0098_ITEM_LIST A
             , SCM_LINE_HIERARCHY_V_SN B
         WHERE A.COMPANY_ID   = B.COMPANY_ID(+)
           AND A.DIVISION_ID  = B.DIVISION_ID(+)
           AND A.SITE_ID      = B.SITE_ID(+)
           AND A.PLANT_ID     = B.PLANT_ID(+)
           AND A.FACTORY_ID   = B.FACTORY_ID(+)
           AND A.OPERATION_ID = B.OPERATION_ID(+)
           AND A.LINE_ID      = B.LINE_ID(+)
        ;

        /* #TARGET_MEASURES */
        INSERT INTO GT_SCP0098_TARGET_MEASURE
             ( MEASURE_UI
             , MEASURE_NAME
             , MEASURE_DB
             , COL_DIV
             , SORT_ORDER_NO
             )
        SELECT IA.MEASURE_UI
             , IA.MEASURE_NAME
             , SUBSTR(IA.MEASURE_UI, 1, INSTR(IA.MEASURE_UI, '_') - 1)                              AS MEASURE_DB
             , SUBSTR(IA.MEASURE_UI, INSTR(IA.MEASURE_UI, '_') + 1, LENGTH(RTRIM(IA.MEASURE_UI)))   AS COL_DIV
             , IA.SORT_ORDER_NO
          FROM ( /* user별 설정한 조회 대상 measure */
                 SELECT UM.COLUMN_NAME       AS MEASURE_UI
                      , M.COLUMN_LABEL_NAME  AS MEASURE_NAME
                      , UM.SORT_ORDER_NO
                   FROM SCM_MST_TITLESET_USER UM
                      , SCM_MST_SHEET_MEASURE M
                  WHERE M.COLUMN_NAME = UM.COLUMN_NAME
                    AND M.PROGRAM_ID  = V_PROGRAM_ID
                    AND M.SHEET_NAME  = V_SHEET_NAME
                    AND M.VALID_YN    = 'Y'
                    AND UM.USER_ID    = P_USER_ID
                    AND UM.PROGRAM_ID = V_PROGRAM_ID
                    AND UM.SHEET_NAME = V_SHEET_NAME

                 UNION ALL
                 /* user별 설정한 measure정보가 없을 경우 default measure를 보여준다. */
                 SELECT M.COLUMN_NAME        AS MEASURE_UI
                      , M.COLUMN_LABEL_NAME  AS MEASURE_NAME
                      , M.SORT_ORDER_NO
                   FROM SCM_MST_SHEET_MEASURE M
                  WHERE M.PROGRAM_ID   = V_PROGRAM_ID
                    AND M.SHEET_NAME   = V_SHEET_NAME
                    AND M.VALID_YN     = 'Y'
                    AND M.DEFAULT_FLAG = 'Y'
                    AND NOT EXISTS ( SELECT 1
                                       FROM SCM_MST_TITLESET_USER SA
                                          , SCM_MST_SHEET_MEASURE SB
                                      WHERE SB.COLUMN_NAME = SA.COLUMN_NAME
                                        AND SB.PROGRAM_ID  = V_PROGRAM_ID
                                        AND SB.SHEET_NAME  = V_SHEET_NAME
                                        AND SB.VALID_YN    = 'Y'
                                        AND SA.USER_ID     = P_USER_ID
                                        AND SA.PROGRAM_ID  = V_PROGRAM_ID
                                        AND SA.SHEET_NAME  = V_SHEET_NAME )
               ) IA
        ;

        /* #TMP_LIST)
           1) Line / Measure Cross = NO work, Ramp up, Load Rate
           2) ITEM / Measure Cross = Daily Capa                    */
        INSERT INTO GT_SCP0098_LINE_MEASURE
             ( DIVISION_ID
             , COMPANY_ID
             , SCM_SITE
             , SITE_NAME
             , PLANT_ID
             , OPERATION_GROUP_ID
             , FACTORY_ID
             , FACTORY_NAME
             , OPERATION_ID
             , OPERATION_NAME
             , LINE_ID
             , LINE_NAME
             , MEASURE_UI
             , MEASURE_NAME
             , MEASURE_DB
             , COL_DIV
             , SORT_ORDER_NO
             , ITEM_ID
             , ITEM_NAME
             )
        SELECT T.DIVISION_ID
             , T.COMPANY_ID
             , T.SITE_ID AS SCM_SITE
             , T.SITE_NAME
             , T.PLANT_ID
             , T.OPERATION_GROUP_ID
             , T.FACTORY_ID
             , T.FACTORY_NAME
             , T.OPERATION_ID
             , T.OPERATION_NAME
             , T.LINE_ID
             , T.LINE_NAME
             , M.MEASURE_UI
             , M.MEASURE_NAME
             , M.MEASURE_DB
             , M.COL_DIV
             , M.SORT_ORDER_NO
             , '/' AS ITEM_ID
             , '-' AS ITEM_NAME
          FROM GT_SCP0098_STD_LINE_DATA T
             , GT_SCP0098_TARGET_MEASURE M
         WHERE M.MEASURE_UI != 'DAILY_CAPA'
        ;

        INSERT INTO GT_SCP0098_LINE_MEAS_DIST
             ( DIVISION_ID
             , COMPANY_ID
             , SCM_SITE
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_GROUP_ID
             , OPERATION_ID
             , LINE_ID
             , MEASURE_UI
             , SITE_NAME
             , FACTORY_NAME
             , LINE_NAME
             , OPERATION_NAME
             , MEASURE_NAME
             , SORT_ORDER_NO
             )
        SELECT A.DIVISION_ID
             , A.COMPANY_ID
             , A.SCM_SITE
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_GROUP_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.MEASURE_UI
             , MAX(A.SITE_NAME)      AS SITE_NAME
             , MAX(A.FACTORY_NAME)   AS FACTORY_NAME
             , MAX(A.LINE_NAME)      AS LINE_NAME
             , MAX(A.OPERATION_NAME) AS OPERATION_NAME
             , MAX(A.MEASURE_NAME)   AS MEASURE_NAME
             , MAX(A.SORT_ORDER_NO)  AS SORT_ORDER_NO
          FROM GT_SCP0098_LINE_MEASURE A
        GROUP BY A.DIVISION_ID
               , A.COMPANY_ID
               , A.SCM_SITE
               , A.PLANT_ID
               , A.FACTORY_ID
               , A.OPERATION_GROUP_ID
               , A.OPERATION_ID
               , A.LINE_ID
               , A.MEASURE_UI
        ;

        INSERT INTO GT_SCP0098_ITEM_MEASURE
             ( DIVISION_ID
             , COMPANY_ID
             , SCM_SITE
             , SITE_NAME
             , PLANT_ID
             , OPERATION_GROUP_ID
             , FACTORY_ID
             , FACTORY_NAME
             , OPERATION_ID
             , OPERATION_NAME
             , LINE_ID
             , LINE_NAME
             , MEASURE_UI
             , MEASURE_NAME
             , MEASURE_DB
             , COL_DIV
             , SORT_ORDER_NO
             , ITEM_ID
             , ITEM_NAME
             )
        SELECT T.DIVISION_ID
             , T.COMPANY_ID
             , T.SITE_ID AS SCM_SITE
             , T.SITE_NAME
             , T.PLANT_ID
             , T.OPERATION_GROUP_ID
             , T.FACTORY_ID
             , T.FACTORY_NAME
             , T.OPERATION_ID
             , T.OPERATION_NAME
             , T.LINE_ID
             , T.LINE_NAME
             , M.MEASURE_UI
             , M.MEASURE_NAME
             , M.MEASURE_DB
             , M.COL_DIV
             , M.SORT_ORDER_NO
             , T.ITEM_ID   AS ITEM_ID
             , T.ITEM_NAME AS ITEM_NAME
          FROM GT_SCP0098_STD_ITEM_DATA T
             , GT_SCP0098_TARGET_MEASURE M
         WHERE M.MEASURE_UI = 'DAILY_CAPA'
           AND ( TRIM(P_NICK_NAME) IS NULL OR T.ITEM_NAME IN ( SELECT UPPER(COLUMN_VALUE) FROM TABLE(STRING_SPLIT(P_NICK_NAME, ',')) ) )
        ;

        /********************************************************************************
        * PROD_READY_RATE
        1, PROD_READY_RATE 변경 가능성 없음으로 추정
        2, TODAY 기준으로 생산준비율 조회
        3, 추후 기간별 생산준비율 관리가 필요할 시 개선 필요
        ********************************************************************************/
        INSERT INTO GT_SCP0098_PROD_READY_RATE
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , PROD_READY_RATE
             )
        SELECT DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , PROD_READY_RATE
          FROM SCP_MST_CAPA_WORK
         WHERE MEASURE  = 'NO_WORK'
           AND YYYYMMDD = V_TODAY_YYYYMM_FIRSTDAY
        ;

        /********************************************************************************
        * #TMP_MEASURE_CAPA_WORK = ( LINE + NO_WORK, LOAD_RATE, RAMP_UP)
        ********************************************************************************/
        INSERT INTO GT_SCP0098_MEAS_WORK
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , BASIS_YYYYMMDD
             , MEASURE
             , VALUE
             )
        SELECT W.DIVISION_ID
             , W.PLANT_ID
             , W.FACTORY_ID
             , W.OPERATION_ID
             , W.LINE_ID
             , 'D_' || W.YYYYMMDD AS BASIS_YYYYMMDD
             , W.MEASURE
             , CAST(NVL(W.VALUE, 0) AS NUMBER(13,2)) AS VALUE
          FROM SCP_MST_CAPA_WORK W
             , GT_SCP0098_STD_LINE_DATA D
         WHERE W.DIVISION_ID  = D.DIVISION_ID
           AND W.PLANT_ID     = D.PLANT_ID
           AND W.FACTORY_ID   = D.FACTORY_ID
           AND W.OPERATION_ID = D.OPERATION_ID
           AND W.LINE_ID      = D.LINE_ID
           AND W.YYYYMMDD     >= P_FROM_YYYYMMDD
           AND W.YYYYMMDD     <= P_TO_YYYYMMDD
        ;

        /********************************************************************************
        *#TMP_DAILYCAPA_DAY
        ********************************************************************************/
        INSERT INTO GT_SCP0098_DAILYCAPA_DAY
             ( BASIS_YYYYMMDD
             , MEASURE
             , YYYYMMDD
             )
        SELECT 'D_' || BASIS_YYYYMMDD          AS BASIS_YYYYMMDD
             , 'DAILY_CAPA'                    AS MEASURE
             , SUBSTR(BASIS_YYYYMMDD, 1, 6)    AS YYYYMMDD
          FROM SCM_SYS_CALENDAR_M
         WHERE BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
           AND BASIS_YYYYMMDD <= P_TO_YYYYMMDD
        ;

        /********************************************************************************
        * #TMP_SCP0098_ITEM_LIST_YYYYMM_TERM
        ********************************************************************************/
        INSERT INTO GT_SCP0098_ITEM_LIST_TERM
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             )
        SELECT IA.DIVISION_ID
             , IA.PLANT_ID
             , IA.FACTORY_ID
             , IA.OPERATION_ID
             , IA.LINE_ID
             , IA.ITEM_ID
             , XA.YYYYMMDD AS YYYYMM
          FROM ( SELECT DISTINCT
                        DIVISION_ID
                      , PLANT_ID
                      , FACTORY_ID
                      , OPERATION_ID
                      , LINE_ID
                      , ITEM_ID
                   FROM GT_SCP0098_ITEM_LIST_YYYYMM ) IA
             , ( SELECT DISTINCT YYYYMMDD
                   FROM GT_SCP0098_DAILYCAPA_DAY ) XA
        ;

        /********************************************************************************
        * #TMP_MEASURE_CAPA
        ********************************************************************************/
        INSERT INTO GT_SCP0098_MEAS_CAPA
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             , BASIS_YYYYMM
             , VALUE
             )
        SELECT B.DIVISION_ID
             , B.PLANT_ID
             , B.FACTORY_ID
             , B.OPERATION_ID
             , B.LINE_ID
             , B.ITEM_ID
             , NVL(W.YYYYMM, B.YYYYMM)          AS YYYYMM
             , 'M_' || NVL(W.YYYYMM, B.YYYYMM)  AS BASIS_YYYYMM
             , CAST(NVL(W.VALUE, 0) AS NUMBER(13,0)) AS VALUE
          FROM GT_SCP0098_ITEM_LIST_TERM B
             , SCP_MST_CAPA W
         WHERE W.DIVISION_ID(+)  = B.DIVISION_ID
           AND W.PLANT_ID(+)     = B.PLANT_ID
           AND W.FACTORY_ID(+)   = B.FACTORY_ID
           AND W.OPERATION_ID(+) = B.OPERATION_ID
           AND W.LINE_ID(+)      = B.LINE_ID
           AND W.ITEM_ID(+)      = B.ITEM_ID
           AND W.YYYYMM(+)       = B.YYYYMM
           AND B.YYYYMM          >= V_START_MONTH
           AND B.YYYYMM          <= V_END_MONTH
        ;

        /********************************************************************************
        * OEE = Capa/일
        ********************************************************************************/
        INSERT INTO GT_SCP0098_OEE_TERM
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             , VALUE
             )
        SELECT B.DIVISION_ID
             , B.PLANT_ID
             , B.FACTORY_ID
             , B.OPERATION_ID
             , B.LINE_ID
             , B.ITEM_ID
             , B.YYYYMM
             , NVL(W.VALUE, 0) AS VALUE
          FROM GT_SCP0098_ITEM_LIST_TERM B
             , SCP_MST_CAPA W
         WHERE W.DIVISION_ID(+)  = B.DIVISION_ID
           AND W.PLANT_ID(+)     = B.PLANT_ID
           AND W.FACTORY_ID(+)   = B.FACTORY_ID
           AND W.OPERATION_ID(+) = B.OPERATION_ID
           AND W.LINE_ID(+)      = B.LINE_ID
           AND W.ITEM_ID(+)      = B.ITEM_ID
           AND W.YYYYMM(+)       = B.YYYYMM
           AND B.YYYYMM          >= V_START_MONTH
           AND B.YYYYMM          <= V_END_MONTH
        ;

        /********************************************************************************
        * Daily Cala Value Calc
        ********************************************************************************/
        INSERT INTO GT_SCP0098_CAPA_YMD
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , VALUE
             , MEASURE
             , BASIS_YYYYMMDD
             )
        SELECT A.DIVISION_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.ITEM_ID
             , A.VALUE
             , IA.MEASURE
             , IA.BASIS_YYYYMMDD
          FROM GT_SCP0098_MEAS_CAPA A
             , GT_SCP0098_DAILYCAPA_DAY IA
         WHERE A.YYYYMM = IA.YYYYMMDD
        ;

        /* PIVOIT Column 처리 */
        V_MQRY_FIELD           := NULL;
        V_MQRY_FIELD_LAST      := NULL;
        V_MQRY_FIELD_PRODREADY := NULL;
        V_PIVOT_AGG            := NULL;
        V_OEE_PIVOT            := NULL;

        FOR C1 IN ( SELECT YYYYMMDD
                      FROM ( SELECT 'M_' || A.BASIS_YYYYMM                AS YYYYMMDD
                                  , MIN(A.BASIS_START_DATE) || '01'       AS SORT_ORDER_NO
                               FROM SCM_SYS_CALENDAR_M A
                              WHERE A.BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
                                AND A.BASIS_YYYYMMDD <= P_TO_YYYYMMDD
                           GROUP BY A.BASIS_YYYYMM
                                  , A.MONTH_NAME
                           ) IA
                     WHERE YYYYMMDD LIKE 'M_%'
                  ORDER BY SORT_ORDER_NO )
        LOOP
            V_MQRY_FIELD_PRODREADY := V_MQRY_FIELD_PRODREADY
                                   || '     , CASE WHEN MEASURE_UI = ''DAILY_CAPA'''                       || CHR(10)
                                   || '            THEN NVL(XA.OEE_' || C1.YYYYMMDD || ', 0)'               || CHR(10)
                                   || '            ELSE NULL'                                               || CHR(10)
                                   || '       END AS ' || C1.YYYYMMDD                                       || CHR(10);

            V_OEE_PIVOT := V_OEE_PIVOT
                        || '              , MAX(CASE WHEN YYYYMM = ''' || SUBSTR(C1.YYYYMMDD, 3) || ''' THEN VALUE END) AS OEE_' || C1.YYYYMMDD || CHR(10);
        END LOOP;

        FOR C2 IN ( SELECT YYYYMMDD
                      FROM ( SELECT 'D_' || A.BASIS_YYYYMMDD              AS YYYYMMDD
                                  , A.BASIS_YYYYMMDD || '31'              AS SORT_ORDER_NO
                               FROM SCM_SYS_CALENDAR_M A
                              WHERE A.BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
                                AND A.BASIS_YYYYMMDD <= P_TO_YYYYMMDD
                           GROUP BY A.BASIS_YYYYMMDD
                           ) IA
                     WHERE YYYYMMDD LIKE 'D_%'
                  ORDER BY SORT_ORDER_NO )
        LOOP
            V_MQRY_FIELD := V_MQRY_FIELD || '     , ' || C2.YYYYMMDD || CHR(10);

            V_PIVOT_AGG  := V_PIVOT_AGG
                         || '     , MAX(CASE WHEN A.BASIS_YYYYMMDD = ''' || C2.YYYYMMDD || ''' THEN A.VALUE END) AS ' || C2.YYYYMMDD || CHR(10);

            V_MQRY_FIELD_LAST := V_MQRY_FIELD_LAST
                              || '     , CASE WHEN MEASURE_UI = ''NO_WORK''   AND ' || C2.YYYYMMDD || ' = 1  THEN ''Y'''  || CHR(10)
                              || '            WHEN MEASURE_UI = ''NO_WORK''   AND ' || C2.YYYYMMDD || ' != 1 THEN '''''   || CHR(10)
                              || '            WHEN MEASURE_UI = ''LOAD_RATE'' THEN NVL(TO_CHAR(' || C2.YYYYMMDD || ', ''FM999999999999990.00''), ''100'')' || CHR(10)
                              || '            WHEN MEASURE_UI = ''RAMP_UP''   THEN NVL(TO_CHAR(' || C2.YYYYMMDD || ', ''FM999999999999990.00''), ''1'')'   || CHR(10)
                              || '            ELSE TO_CHAR(' || C2.YYYYMMDD || ', ''FM999999999999990.00'')'  || CHR(10)
                              || '       END AS ' || C2.YYYYMMDD                                            || CHR(10);
        END LOOP;

        V_MEXEC := 'SELECT DIVISION_ID'                                              || CHR(10)
                || '     , PLANT_ID'                                                 || CHR(10)
                || '     , FACTORY_ID'                                               || CHR(10)
                || '     , OPERATION_ID'                                             || CHR(10)
                || '     , LINE_ID'                                                  || CHR(10)
                || '     , MEASURE_UI'                                               || CHR(10)
                || '     , ITEM_ID'                                                  || CHR(10)
                || '     , ITEM_NAME'                                                || CHR(10)
                || '     , FACTORY_NAME'                                             || CHR(10)
                || '     , LINE_NAME'                                                || CHR(10)
                || '     , MEASURE_NAME'                                             || CHR(10)
                || '     , SORT_ORDER_NO'                                            || CHR(10)
                || V_MQRY_FIELD_PRODREADY
                || V_MQRY_FIELD_LAST
                || '     , NVL(PRODUCT_READY, 100) AS PRODUCT_READY'                 || CHR(10)
                || '  FROM ( SELECT DATA.DIVISION_ID'                                || CHR(10)
                || '              , DATA.PLANT_ID'                                   || CHR(10)
                || '              , DATA.FACTORY_ID'                                 || CHR(10)
                || '              , DATA.OPERATION_ID'                               || CHR(10)
                || '              , DATA.LINE_ID'                                    || CHR(10)
                || '              , DATA.MEASURE_UI'                                 || CHR(10)
                || '              , DATA.ITEM_ID'                                    || CHR(10)
                || '              , DATA.ITEM_NAME'                                  || CHR(10)
                || '              , DATA.FACTORY_NAME'                               || CHR(10)
                || '              , DATA.LINE_NAME'                                  || CHR(10)
                || '              , DATA.MEASURE_NAME'                               || CHR(10)
                || '              , DATA.SORT_ORDER_NO'                              || CHR(10)
                || REPLACE(V_MQRY_FIELD, '     , ', '              , DATA.')
                || '              , ( SELECT MAX(PROD_READY_RATE)'                   || CHR(10)
                || '                    FROM GT_SCP0098_PROD_READY_RATE'             || CHR(10)
                || '                   WHERE DIVISION_ID  = DATA.DIVISION_ID'        || CHR(10)
                || '                     AND PLANT_ID     = DATA.PLANT_ID'           || CHR(10)
                || '                     AND FACTORY_ID   = DATA.FACTORY_ID'         || CHR(10)
                || '                     AND OPERATION_ID = DATA.OPERATION_ID'       || CHR(10)
                || '                     AND LINE_ID      = DATA.LINE_ID ) AS PRODUCT_READY' || CHR(10)
                || '           FROM ( SELECT A.DIVISION_ID'                          || CHR(10)
                || '                       , A.PLANT_ID'                             || CHR(10)
                || '                       , A.FACTORY_ID'                           || CHR(10)
                || '                       , A.OPERATION_ID'                         || CHR(10)
                || '                       , A.LINE_ID'                              || CHR(10)
                || '                       , A.MEASURE   AS MEASURE_UI'              || CHR(10)
                || '                       , A.ITEM_ID   AS ITEM_ID'                 || CHR(10)
                || '                       , L.ITEM_NAME AS ITEM_NAME'               || CHR(10)
                || '                       , L.FACTORY_NAME'                         || CHR(10)
                || '                       , L.LINE_NAME'                            || CHR(10)
                || '                       , L.MEASURE_NAME'                         || CHR(10)
                || '                       , L.SORT_ORDER_NO'                        || CHR(10)
                || REPLACE(V_PIVOT_AGG, '     , ', '                       , ')
                || '                    FROM GT_SCP0098_CAPA_YMD A'                  || CHR(10)
                || '                       , GT_SCP0098_ITEM_MEASURE L'              || CHR(10)
                || '                   WHERE A.DIVISION_ID  = L.DIVISION_ID'         || CHR(10)
                || '                     AND A.PLANT_ID     = L.PLANT_ID'            || CHR(10)
                || '                     AND A.FACTORY_ID   = L.FACTORY_ID'          || CHR(10)
                || '                     AND A.OPERATION_ID = L.OPERATION_ID'        || CHR(10)
                || '                     AND A.LINE_ID      = L.LINE_ID'             || CHR(10)
                || '                     AND A.ITEM_ID      = L.ITEM_ID'             || CHR(10)
                || '                     AND A.MEASURE      = L.MEASURE_UI'          || CHR(10)
                || '                 GROUP BY A.DIVISION_ID'                         || CHR(10)
                || '                        , A.PLANT_ID'                            || CHR(10)
                || '                        , A.FACTORY_ID'                          || CHR(10)
                || '                        , A.OPERATION_ID'                        || CHR(10)
                || '                        , A.LINE_ID'                             || CHR(10)
                || '                        , A.MEASURE'                             || CHR(10)
                || '                        , A.ITEM_ID'                             || CHR(10)
                || '                        , L.ITEM_NAME'                           || CHR(10)
                || '                        , L.FACTORY_NAME'                        || CHR(10)
                || '                        , L.LINE_NAME'                           || CHR(10)
                || '                        , L.MEASURE_NAME'                        || CHR(10)
                || '                        , L.SORT_ORDER_NO'                       || CHR(10)
                || '                  UNION ALL'                                     || CHR(10)
                || '                  SELECT A.DIVISION_ID'                          || CHR(10)
                || '                       , A.PLANT_ID'                             || CHR(10)
                || '                       , A.FACTORY_ID'                           || CHR(10)
                || '                       , A.OPERATION_ID'                         || CHR(10)
                || '                       , A.LINE_ID'                              || CHR(10)
                || '                       , A.MEASURE AS MEASURE_UI'                || CHR(10)
                || '                       , '' ''     AS ITEM_ID'                   || CHR(10)
                || '                       , '' ''     AS ITEM_NAME'                  || CHR(10)
                || '                       , L.FACTORY_NAME'                         || CHR(10)
                || '                       , L.LINE_NAME'                            || CHR(10)
                || '                       , L.MEASURE_NAME'                         || CHR(10)
                || '                       , L.SORT_ORDER_NO'                        || CHR(10)
                || REPLACE(V_PIVOT_AGG, '     , ', '                       , ')
                || '                    FROM GT_SCP0098_MEAS_WORK A'                 || CHR(10)
                || '                       , GT_SCP0098_LINE_MEAS_DIST L'            || CHR(10)
                || '                   WHERE A.DIVISION_ID  = L.DIVISION_ID'         || CHR(10)
                || '                     AND A.PLANT_ID     = L.PLANT_ID'            || CHR(10)
                || '                     AND A.FACTORY_ID   = L.FACTORY_ID'          || CHR(10)
                || '                     AND A.OPERATION_ID = L.OPERATION_ID'        || CHR(10)
                || '                     AND A.LINE_ID      = L.LINE_ID'             || CHR(10)
                || '                     AND A.MEASURE      = L.MEASURE_UI'          || CHR(10)
                || '                     AND A.MEASURE      != ''DAILY_CAPA'''       || CHR(10)
                || '                 GROUP BY A.DIVISION_ID'                         || CHR(10)
                || '                        , A.PLANT_ID'                            || CHR(10)
                || '                        , A.FACTORY_ID'                          || CHR(10)
                || '                        , A.OPERATION_ID'                        || CHR(10)
                || '                        , A.LINE_ID'                             || CHR(10)
                || '                        , A.MEASURE'                             || CHR(10)
                || '                        , L.FACTORY_NAME'                        || CHR(10)
                || '                        , L.LINE_NAME'                           || CHR(10)
                || '                        , L.MEASURE_NAME'                        || CHR(10)
                || '                        , L.SORT_ORDER_NO'                       || CHR(10)
                || '                ) DATA'                                          || CHR(10)
                || '       ) A'                                                      || CHR(10)
                || '     , ( SELECT DIVISION_ID  AS OT_DIVISION_ID'                  || CHR(10)
                || '              , PLANT_ID     AS OT_PLANT_ID'                     || CHR(10)
                || '              , FACTORY_ID   AS OT_FACTORY_ID'                   || CHR(10)
                || '              , OPERATION_ID AS OT_OPERATION_ID'                 || CHR(10)
                || '              , LINE_ID      AS OT_LINE_ID'                      || CHR(10)
                || '              , ITEM_ID      AS OT_ITEM_ID'                      || CHR(10)
                || V_OEE_PIVOT
                || '           FROM GT_SCP0098_OEE_TERM'                             || CHR(10)
                || '          GROUP BY DIVISION_ID'                                  || CHR(10)
                || '                 , PLANT_ID'                                     || CHR(10)
                || '                 , FACTORY_ID'                                   || CHR(10)
                || '                 , OPERATION_ID'                                 || CHR(10)
                || '                 , LINE_ID'                                      || CHR(10)
                || '                 , ITEM_ID ) XA'                                 || CHR(10)
                || ' WHERE XA.OT_DIVISION_ID(+)  = A.DIVISION_ID'                    || CHR(10)
                || '   AND XA.OT_PLANT_ID(+)     = A.PLANT_ID'                       || CHR(10)
                || '   AND XA.OT_FACTORY_ID(+)   = A.FACTORY_ID'                     || CHR(10)
                || '   AND XA.OT_OPERATION_ID(+) = A.OPERATION_ID'                   || CHR(10)
                || '   AND XA.OT_LINE_ID(+)      = A.LINE_ID'                        || CHR(10)
                || '   AND XA.OT_ITEM_ID(+)      = A.ITEM_ID'                        || CHR(10)
                || 'ORDER BY DIVISION_ID'                                            || CHR(10)
                || '       , PLANT_ID'                                               || CHR(10)
                || '       , FACTORY_ID'                                             || CHR(10)
                || '       , OPERATION_ID'                                           || CHR(10)
                || '       , LINE_ID'                                                || CHR(10)
                || '       , SORT_ORDER_NO'                                          || CHR(10)
                || '       , ITEM_ID'                                                || CHR(10)
        ;

        OPEN O_RC FOR V_MEXEC;

        OPEN O_RESULT_CURSOR FOR
            SELECT NULL AS ERR_MESSAGE
              FROM DUAL
             WHERE 1 = 0
        ;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_MESSAGE := SQLERRM;

            OPEN O_RC FOR
                SELECT NULL AS DUMMY
                  FROM DUAL
                 WHERE 1 = 0
            ;

            OPEN O_RESULT_CURSOR FOR
                SELECT V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL
            ;
    END P_GET_CAPA_MOBILITYIT_LINE;

/*==================================================================================================
 * Program ID   : SCP0098_SAVE_SCP_CAPA
 * Description  : SCP CAPA SAVE
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2023/08/25   vadabi3      최초작성
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *==================================================================================================*/
    PROCEDURE P_SAVE_SCP_CAPA (
        P_ACTIVE_FLAG   IN  VARCHAR2
      , P_DIVISION_ID   IN  VARCHAR2
      , P_PLANT_ID      IN  VARCHAR2
      , P_FACTORY_ID    IN  VARCHAR2
      , P_OPERATION_ID  IN  VARCHAR2
      , P_LINE_ID       IN  VARCHAR2
      , P_ITEM_ID       IN  VARCHAR2
      , P_YYYYMM        IN  VARCHAR2
      , P_VALUE         IN  VARCHAR2
      , P_USER_ID       IN  VARCHAR2
      , O_RC            OUT SYS_REFCURSOR
      , O_RESULT_CURSOR OUT SYS_REFCURSOR
    )
    IS
        /* 변수 선언 */
        V_MAX_LOOP_CNT      NUMBER(10) := 0;
        V_MST_LOOP_CNT      NUMBER(10) := 0;
        V_DELIMITER         VARCHAR2(1 CHAR);

        /* 변수 설정 */
        V_DIVISION_ID       VARCHAR2(4000 CHAR);
        V_PLANT_ID          VARCHAR2(4000 CHAR);
        V_FACTORY_ID        VARCHAR2(4000 CHAR);
        V_OPERATION_ID      VARCHAR2(4000 CHAR);
        V_LINE_ID           VARCHAR2(4000 CHAR);
        V_ITEM_ID           VARCHAR2(4000 CHAR);
        V_YYYYMM            VARCHAR2(4000 CHAR);
        V_VALUE             VARCHAR2(4000 CHAR);
        V_UPD_CNT           NUMBER(10) := 0;
        V_UPDATE_ROW        NUMBER(10) := 0;

        /* Start Log */
        V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'SCP0098_SAVE_SCP_CAPA';
        V_LOG_TYPE          VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
        N_LOG_COUNT         NUMBER(10) := 0;
        V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
        V_DESCRIPTION       VARCHAR2(500 CHAR);
        D_EVENT_DATE        DATE;

        V_ERR_MESSAGE       VARCHAR2(4000 CHAR);
        V_USER_ID           VARCHAR2(100 CHAR);
    BEGIN

        V_DELIMITER    := '^';
        V_USER_ID      := SCM_ARR_SPL_VAL(P_USER_ID, V_DELIMITER, 1);
        V_MAX_LOOP_CNT := TO_NUMBER(SCM_ARR_SPL_CNT(P_ACTIVE_FLAG, V_DELIMITER));

        /* 시작 LOG */
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := P_USER_ID || ' : ' || P_ITEM_ID;
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_MAX_LOOP_CNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, NULL, NULL, NULL, NULL);

        WHILE V_MST_LOOP_CNT < V_MAX_LOOP_CNT
        LOOP

            V_MST_LOOP_CNT := V_MST_LOOP_CNT + 1;
            V_DIVISION_ID  := SCM_ARR_SPL_VAL(P_DIVISION_ID , V_DELIMITER, V_MST_LOOP_CNT);
            V_PLANT_ID     := SCM_ARR_SPL_VAL(P_PLANT_ID    , V_DELIMITER, V_MST_LOOP_CNT);
            V_FACTORY_ID   := SCM_ARR_SPL_VAL(P_FACTORY_ID  , V_DELIMITER, V_MST_LOOP_CNT);
            V_OPERATION_ID := SCM_ARR_SPL_VAL(P_OPERATION_ID, V_DELIMITER, V_MST_LOOP_CNT);
            V_LINE_ID      := SCM_ARR_SPL_VAL(P_LINE_ID     , V_DELIMITER, V_MST_LOOP_CNT);
            V_ITEM_ID      := SCM_ARR_SPL_VAL(P_ITEM_ID     , V_DELIMITER, V_MST_LOOP_CNT);
            V_YYYYMM       := SCM_ARR_SPL_VAL(P_YYYYMM      , V_DELIMITER, V_MST_LOOP_CNT);
            V_VALUE        := SCM_ARR_SPL_VAL(P_VALUE       , V_DELIMITER, V_MST_LOOP_CNT);

            UPDATE SCP_MST_CAPA
               SET VALUE            = TO_NUMBER(V_VALUE)
                 , LAST_UPDATED_BY  = V_USER_ID
                 , LAST_UPDATE_DATE = SYSDATE
             WHERE DIVISION_ID  = V_DIVISION_ID
               AND PLANT_ID     = V_PLANT_ID
               AND FACTORY_ID   = V_FACTORY_ID
               AND OPERATION_ID = V_OPERATION_ID
               AND LINE_ID      = V_LINE_ID
               AND ITEM_ID      = V_ITEM_ID
               AND YYYYMM       = V_YYYYMM
            ;

            V_UPD_CNT := SQL%ROWCOUNT;

            IF V_UPD_CNT = 0 THEN

                INSERT INTO SCP_MST_CAPA
                     ( DIVISION_ID
                     , PLANT_ID
                     , FACTORY_ID
                     , OPERATION_ID
                     , LINE_ID
                     , ITEM_ID
                     , YYYYMM
                     , VALUE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE
                     )
                VALUES
                     ( V_DIVISION_ID
                     , V_PLANT_ID
                     , V_FACTORY_ID
                     , V_OPERATION_ID
                     , V_LINE_ID
                     , V_ITEM_ID
                     , V_YYYYMM
                     , TO_NUMBER(V_VALUE)
                     , V_USER_ID
                     , SYSDATE
                     , V_USER_ID
                     , SYSDATE
                     )
                ;

                V_UPD_CNT := SQL%ROWCOUNT;

            END IF;

        END LOOP;

        /* Finish Log */
        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := P_USER_ID || ' : ' || P_VALUE;
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, NULL, NULL, NULL, NULL);

        /* 결과 코드 반환 */
        OPEN O_RC FOR
            SELECT 'S'          AS RESULT_CODE
                 , V_UPDATE_ROW AS UPDATE_ROW
              FROM DUAL
        ;

        OPEN O_RESULT_CURSOR FOR
            SELECT NULL AS ERR_MESSAGE
              FROM DUAL
             WHERE 1 = 0
        ;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_MESSAGE := SQLERRM;

            /* Error Log */
            INSERT INTO SCM_SYS_LOG_BATCH ( PROGRAM_NAME, LOG_TYPE, LOG_COUNT, LOG_MESSAGE, DESCRIPTION, EVENT_DATE, CREATION_DATE, CREATED_BY, LAST_UPDATE_DATE, LAST_UPDATED_BY )
            VALUES ( V_PROGRAM_NAME, 'ERROR', NULL, V_ERR_MESSAGE, P_USER_ID || P_VALUE, SYSDATE, SYSDATE, V_PROGRAM_NAME, SYSDATE, V_PROGRAM_NAME )
            ;

            COMMIT;

            OPEN O_RC FOR
                SELECT 'S' AS RESULT_CODE
                     , 0   AS UPDATE_ROW
                  FROM DUAL
                 WHERE 1 = 0
            ;

            OPEN O_RESULT_CURSOR FOR
                SELECT '-1'          AS CODE
                     , V_ERR_MESSAGE AS MSG
                     , V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL
            ;
    END P_SAVE_SCP_CAPA;

/*==================================================================================================
 * Program ID   : SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE
 * Description  : SCP CAPA SAVE
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2023/08/25   vadabi3      최초작성
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *==================================================================================================*/
    PROCEDURE P_SAVE_SCP_CAPA_PRODUCT_RATE (
        P_ACTIVE_FLAG     IN  VARCHAR2
      , P_DIVISION_ID     IN  VARCHAR2
      , P_PLANT_ID        IN  VARCHAR2
      , P_FACTORY_ID      IN  VARCHAR2
      , P_OPERATION_ID    IN  VARCHAR2
      , P_LINE_ID         IN  VARCHAR2
      , P_START_YYYYMMDD  IN  VARCHAR2
      , P_END_YYYYMMDD    IN  VARCHAR2
      , P_PRODUCT_RATE    IN  VARCHAR2
      , P_USER_ID         IN  VARCHAR2
      , O_RC              OUT SYS_REFCURSOR
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    )
    IS
        /* 변수 선언 */
        V_MAX_LOOP_CNT      NUMBER(10) := 0;
        V_MST_LOOP_CNT      NUMBER(10) := 0;
        V_DELIMITER         VARCHAR2(1 CHAR);

        /* 변수 설정 */
        V_DIVISION_ID       VARCHAR2(4000 CHAR);
        V_PLANT_ID          VARCHAR2(4000 CHAR);
        V_FACTORY_ID        VARCHAR2(4000 CHAR);
        V_OPERATION_ID      VARCHAR2(4000 CHAR);
        V_LINE_ID           VARCHAR2(4000 CHAR);
        V_YYYYMMDD          VARCHAR2(4000 CHAR);
        V_PRODUCT_RATE      VARCHAR2(4000 CHAR);
        V_UPD_CNT           NUMBER(10) := 0;
        V_UPDATE_ROW        NUMBER(10) := 0;

        /* Start Log */
        V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE';
        V_LOG_TYPE          VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
        N_LOG_COUNT         NUMBER(10) := 0;
        V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
        V_DESCRIPTION       VARCHAR2(500 CHAR);
        D_EVENT_DATE        DATE;

        V_ERR_MESSAGE       VARCHAR2(4000 CHAR);
        V_USER_ID           VARCHAR2(100 CHAR);
    BEGIN

        V_DELIMITER    := '^';
        V_USER_ID      := SCM_ARR_SPL_VAL(P_USER_ID, V_DELIMITER, 1);
        V_MAX_LOOP_CNT := TO_NUMBER(SCM_ARR_SPL_CNT(P_ACTIVE_FLAG, V_DELIMITER));

        /* 시작 LOG */
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := P_USER_ID || ' : ' || P_START_YYYYMMDD || ' : ' || P_END_YYYYMMDD || ' : ' || P_LINE_ID;
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_MAX_LOOP_CNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, NULL, NULL, NULL, NULL);

        /* TODAY 해당월의 1일 부터 업데이트 구간 */
        V_YYYYMMDD := TO_CHAR(SYSDATE, 'YYYYMM') || '01';

        WHILE V_MST_LOOP_CNT < V_MAX_LOOP_CNT
        LOOP

            V_MST_LOOP_CNT := V_MST_LOOP_CNT + 1;
            V_DIVISION_ID  := SCM_ARR_SPL_VAL(P_DIVISION_ID , V_DELIMITER, V_MST_LOOP_CNT);
            V_PLANT_ID     := SCM_ARR_SPL_VAL(P_PLANT_ID    , V_DELIMITER, V_MST_LOOP_CNT);
            V_FACTORY_ID   := SCM_ARR_SPL_VAL(P_FACTORY_ID  , V_DELIMITER, V_MST_LOOP_CNT);
            V_OPERATION_ID := SCM_ARR_SPL_VAL(P_OPERATION_ID, V_DELIMITER, V_MST_LOOP_CNT);
            V_LINE_ID      := SCM_ARR_SPL_VAL(P_LINE_ID     , V_DELIMITER, V_MST_LOOP_CNT);
            V_PRODUCT_RATE := SCM_ARR_SPL_VAL(P_PRODUCT_RATE, V_DELIMITER, V_MST_LOOP_CNT);

            UPDATE SCP_MST_CAPA_WORK
               SET PROD_READY_RATE  = TO_NUMBER(V_PRODUCT_RATE)
                 , LAST_UPDATED_BY  = V_USER_ID
                 , LAST_UPDATE_DATE = SYSDATE
             WHERE DIVISION_ID  = V_DIVISION_ID
               AND PLANT_ID     = V_PLANT_ID
               AND FACTORY_ID   = V_FACTORY_ID
               AND OPERATION_ID = V_OPERATION_ID
               AND LINE_ID      = V_LINE_ID
               AND YYYYMMDD     >= V_YYYYMMDD
             /*AND YYYYMMDD     LIKE '%01' */
            ;

            V_UPD_CNT := SQL%ROWCOUNT;

            IF V_UPD_CNT = 0 THEN

                INSERT INTO SCP_MST_CAPA_WORK
                     ( DIVISION_ID
                     , PLANT_ID
                     , FACTORY_ID
                     , OPERATION_ID
                     , LINE_ID
                     , MEASURE
                     , YYYYMMDD
                     , PROD_READY_RATE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE
                     )
                VALUES
                     ( V_DIVISION_ID
                     , V_PLANT_ID
                     , V_FACTORY_ID
                     , V_OPERATION_ID
                     , V_LINE_ID
                     , 'NO_WORK'
                     , P_START_YYYYMMDD
                     , TO_NUMBER(V_PRODUCT_RATE)
                     , V_USER_ID
                     , SYSDATE
                     , V_USER_ID
                     , SYSDATE
                     )
                ;

                V_UPD_CNT := SQL%ROWCOUNT;

            END IF;

        END LOOP;

        /* Finish Log */
        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := P_USER_ID || ' : ' || P_PRODUCT_RATE;
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, NULL, NULL, NULL, NULL);

        /* 결과 코드 반환 */
        OPEN O_RC FOR
            SELECT 'S'          AS RESULT_CODE
                 , V_UPDATE_ROW AS UPDATE_ROW
              FROM DUAL
        ;

        OPEN O_RESULT_CURSOR FOR
            SELECT NULL AS ERR_MESSAGE
              FROM DUAL
             WHERE 1 = 0
        ;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_MESSAGE := SQLERRM;

            /* Error Log */
            INSERT INTO SCM_SYS_LOG_BATCH ( PROGRAM_NAME, LOG_TYPE, LOG_COUNT, LOG_MESSAGE, DESCRIPTION, EVENT_DATE, CREATION_DATE, CREATED_BY, LAST_UPDATE_DATE, LAST_UPDATED_BY )
            VALUES ( V_PROGRAM_NAME, 'ERROR', NULL, V_ERR_MESSAGE, P_USER_ID || P_PRODUCT_RATE, SYSDATE, SYSDATE, V_PROGRAM_NAME, SYSDATE, V_PROGRAM_NAME )
            ;

            COMMIT;

            OPEN O_RC FOR
                SELECT 'S' AS RESULT_CODE
                     , 0   AS UPDATE_ROW
                  FROM DUAL
                 WHERE 1 = 0
            ;

            OPEN O_RESULT_CURSOR FOR
                SELECT '-1'          AS CODE
                     , V_ERR_MESSAGE AS MSG
                     , V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL
            ;
    END P_SAVE_SCP_CAPA_PRODUCT_RATE;

/*==================================================================================================
 * Program ID   : SCP0098_SAVE_SCP_CAPA_WORK
 * Description  : SCP CAPA SAVE
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2023/08/25   vadabi3      최초작성
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *==================================================================================================*/
    PROCEDURE P_SAVE_SCP_CAPA_WORK (
        P_ACTIVE_FLAG   IN  VARCHAR2
      , P_DIVISION_ID   IN  VARCHAR2
      , P_PLANT_ID      IN  VARCHAR2
      , P_FACTORY_ID    IN  VARCHAR2
      , P_OPERATION_ID  IN  VARCHAR2
      , P_LINE_ID       IN  VARCHAR2
      , P_MEASURE       IN  VARCHAR2
      , P_YYYYMMDD      IN  VARCHAR2
      , P_VALUE         IN  VARCHAR2
      , P_USER_ID       IN  VARCHAR2
      , O_RC            OUT SYS_REFCURSOR
      , O_RESULT_CURSOR OUT SYS_REFCURSOR
    )
    IS
        /* 변수 선언 */
        V_MAX_LOOP_CNT      NUMBER(10) := 0;
        V_MST_LOOP_CNT      NUMBER(10) := 0;
        V_DELIMITER         VARCHAR2(1 CHAR);

        /* 변수 설정 */
        V_DIVISION_ID       VARCHAR2(4000 CHAR);
        V_PLANT_ID          VARCHAR2(4000 CHAR);
        V_FACTORY_ID        VARCHAR2(4000 CHAR);
        V_OPERATION_ID      VARCHAR2(4000 CHAR);
        V_LINE_ID           VARCHAR2(4000 CHAR);
        V_MEASURE           VARCHAR2(4000 CHAR);
        V_YYYYMMDD          VARCHAR2(4000 CHAR);
        V_VALUE             VARCHAR2(4000 CHAR);
        V_UPD_CNT           NUMBER(10) := 0;
        V_UPDATE_ROW        NUMBER(10) := 0;

        /* Start Log */
        V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'SCP0098_SAVE_SCP_CAPA_WORK';
        V_LOG_TYPE          VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
        N_LOG_COUNT         NUMBER(10) := 0;
        V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
        V_DESCRIPTION       VARCHAR2(500 CHAR);
        D_EVENT_DATE        DATE;

        V_ERR_MESSAGE       VARCHAR2(4000 CHAR);
        V_USER_ID           VARCHAR2(100 CHAR);
    BEGIN

        V_DELIMITER    := '^';
        V_USER_ID      := SCM_ARR_SPL_VAL(P_USER_ID, V_DELIMITER, 1);
        V_MAX_LOOP_CNT := TO_NUMBER(SCM_ARR_SPL_CNT(P_ACTIVE_FLAG, V_DELIMITER));

        /* 시작 LOG */
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := P_USER_ID || ' : ' || P_LINE_ID;
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_MAX_LOOP_CNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, NULL, NULL, NULL, NULL);

        WHILE V_MST_LOOP_CNT < V_MAX_LOOP_CNT
        LOOP

            V_MST_LOOP_CNT := V_MST_LOOP_CNT + 1;
            V_DIVISION_ID  := SCM_ARR_SPL_VAL(P_DIVISION_ID , V_DELIMITER, V_MST_LOOP_CNT);
            V_PLANT_ID     := SCM_ARR_SPL_VAL(P_PLANT_ID    , V_DELIMITER, V_MST_LOOP_CNT);
            V_FACTORY_ID   := SCM_ARR_SPL_VAL(P_FACTORY_ID  , V_DELIMITER, V_MST_LOOP_CNT);
            V_OPERATION_ID := SCM_ARR_SPL_VAL(P_OPERATION_ID, V_DELIMITER, V_MST_LOOP_CNT);
            V_LINE_ID      := SCM_ARR_SPL_VAL(P_LINE_ID     , V_DELIMITER, V_MST_LOOP_CNT);
            V_MEASURE      := SCM_ARR_SPL_VAL(P_MEASURE     , V_DELIMITER, V_MST_LOOP_CNT);
            V_YYYYMMDD     := SCM_ARR_SPL_VAL(P_YYYYMMDD    , V_DELIMITER, V_MST_LOOP_CNT);
            V_VALUE        := SCM_ARR_SPL_VAL(P_VALUE       , V_DELIMITER, V_MST_LOOP_CNT);

            UPDATE SCP_MST_CAPA_WORK
               SET VALUE            = TO_NUMBER(V_VALUE)
                 , LAST_UPDATED_BY  = V_USER_ID
                 , LAST_UPDATE_DATE = SYSDATE
             WHERE DIVISION_ID  = V_DIVISION_ID
               AND PLANT_ID     = V_PLANT_ID
               AND FACTORY_ID   = V_FACTORY_ID
               AND OPERATION_ID = V_OPERATION_ID
               AND LINE_ID      = V_LINE_ID
               AND MEASURE      = V_MEASURE
               AND YYYYMMDD     = V_YYYYMMDD
            ;

            V_UPD_CNT := SQL%ROWCOUNT;

            IF V_UPD_CNT = 0 THEN

                INSERT INTO SCP_MST_CAPA_WORK
                     ( DIVISION_ID
                     , PLANT_ID
                     , FACTORY_ID
                     , OPERATION_ID
                     , LINE_ID
                     , MEASURE
                     , YYYYMMDD
                     , VALUE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE
                     )
                VALUES
                     ( V_DIVISION_ID
                     , V_PLANT_ID
                     , V_FACTORY_ID
                     , V_OPERATION_ID
                     , V_LINE_ID
                     , V_MEASURE
                     , V_YYYYMMDD
                     , TO_NUMBER(V_VALUE)
                     , V_USER_ID
                     , SYSDATE
                     , V_USER_ID
                     , SYSDATE
                     )
                ;

                V_UPD_CNT := SQL%ROWCOUNT;

            END IF;

        END LOOP;

        /* Finish Log */
        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := P_MEASURE || ' : ' || P_VALUE;
        D_EVENT_DATE  := SYSDATE;

        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, NULL, NULL, NULL, NULL);

        /* 결과 코드 반환 */
        OPEN O_RC FOR
            SELECT 'S'          AS RESULT_CODE
                 , V_UPDATE_ROW AS UPDATE_ROW
              FROM DUAL
        ;

        OPEN O_RESULT_CURSOR FOR
            SELECT NULL AS ERR_MESSAGE
              FROM DUAL
             WHERE 1 = 0
        ;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_MESSAGE := SQLERRM;

            /* Error Log */
            INSERT INTO SCM_SYS_LOG_BATCH ( PROGRAM_NAME, LOG_TYPE, LOG_COUNT, LOG_MESSAGE, DESCRIPTION, EVENT_DATE, CREATION_DATE, CREATED_BY, LAST_UPDATE_DATE, LAST_UPDATED_BY )
            VALUES ( V_PROGRAM_NAME, 'ERROR', NULL, V_ERR_MESSAGE, P_MEASURE || P_VALUE, SYSDATE, SYSDATE, V_PROGRAM_NAME, SYSDATE, V_PROGRAM_NAME )
            ;

            COMMIT;

            OPEN O_RC FOR
                SELECT 'S' AS RESULT_CODE
                     , 0   AS UPDATE_ROW
                  FROM DUAL
                 WHERE 1 = 0
            ;

            OPEN O_RESULT_CURSOR FOR
                SELECT '-1'          AS CODE
                     , V_ERR_MESSAGE AS MSG
                     , V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL
            ;
    END P_SAVE_SCP_CAPA_WORK;

END PKG_SCP0098;