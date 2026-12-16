PACKAGE BODY         PKG_SCP0009
IS

    /* ==============================================================================================
               (2023.04.10 LWY : DIVISION_ID 공통화 작업 div_commonization)
       ============================================================================================== */
    FUNCTION F_IS_EE_DIVISION
    (
        P_DIVISION_ID   IN VARCHAR2
    )
    RETURN VARCHAR2
    IS
        V_YN    VARCHAR2(1 CHAR);
    BEGIN

        SELECT NVL(MAX('Y'), 'N')
          INTO V_YN
          FROM TABLE(FN_GET_DIVISION_DIV('EE'))
         WHERE COLUMN_VALUE = P_DIVISION_ID;

        RETURN V_YN;

    END F_IS_EE_DIVISION;


    PROCEDURE P_FIX_HIST
    (
        P_FIX_ID                    IN VARCHAR2,
        P_DIVISION_ID               IN VARCHAR2,
        P_BIZ_TYPE                  IN VARCHAR2,
        P_ITEM_ID                   IN VARCHAR2,
        P_TO_SITE                   IN VARCHAR2,
        P_FROM_SITE                 IN VARCHAR2,
        P_PROJECT_CODE              IN VARCHAR2,
        P_INCOTERMS                 IN VARCHAR2,
        P_BOD_ID                    IN VARCHAR2,
        P_YYYYMMDD                  IN VARCHAR2,
        P_QTY                       IN VARCHAR2,
        P_ORIGIN_FROM_DIVISION_ID   IN VARCHAR2,
        P_ORIGIN_TO_DIVISION_ID     IN VARCHAR2,
        P_ELECTRODE_TYPE            IN VARCHAR2,
        P_FIX_REASON                IN VARCHAR2,
        P_CREATED_BY                IN VARCHAR2,
        P_CREATION_DATE             IN DATE,
        P_LAST_UPDATED_BY           IN VARCHAR2
    )
    IS
    /*
     * Program ID   : PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST
     * Description  : SHIPMENT PLAN FG FIX History
     * Program History
     *===================================================================================================
     *   Date       In Charge		Description
     *===================================================================================================
     * 2018/05/24   KYH             Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
     * 2018/07/19	KYH				신규 컬럼 추가 조회. (ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE)
     * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
     */
        V_N_HISTORY_SEQ     NUMBER;
    BEGIN

        SELECT SEQ1_SCP_ANL_PRODUCTION_PLAN_FIX_H.NEXTVAL
          INTO V_N_HISTORY_SEQ
          FROM DUAL;

        INSERT
          INTO SCP_ANL_SHIPMENT_PLAN_FIX_H
             ( HISTORY_SEQ
             , FIX_ID
             , DIVISION_ID
             , BIZ_TYPE
             , ITEM_ID
             , TO_SITE
             , FROM_SITE
             , PROJECT_CODE
             , INCOTERMS
             , BOD_ID
             , YYYYMMDD
             , QTY
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , FIX_REASON
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , HISTORY_CREATION_DATE)
        VALUES
             ( V_N_HISTORY_SEQ
             , P_FIX_ID
             , P_DIVISION_ID
             , P_BIZ_TYPE
             , P_ITEM_ID
             , P_TO_SITE
             , P_FROM_SITE
             , P_PROJECT_CODE
             , P_INCOTERMS
             , P_BOD_ID
             , P_YYYYMMDD
             , TO_NUMBER(P_QTY DEFAULT NULL ON CONVERSION ERROR)
             , P_ORIGIN_FROM_DIVISION_ID
             , P_ORIGIN_TO_DIVISION_ID
             , P_ELECTRODE_TYPE
             , P_FIX_REASON
             , P_CREATED_BY
             , P_CREATION_DATE
             , P_LAST_UPDATED_BY
             , SYSDATE
             , SYSDATE);

    END P_FIX_HIST;


    PROCEDURE P_FIX_HIST_DATASET
    (
        P_SCP0009   IN T_SCP0009_TAB
    )
    IS
    /*
     * Program ID   : PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET
     * Description  : SHIPMENT PLAN FG FIX History
     * Program History
     *===================================================================================================
     *   Date       In Charge		Description
     *===================================================================================================
     * 2019/06/07   HWYOON			[CSR ID:4010290] SCP UI 생산/출하 계획 저장속도 개선
     * 2019/07/22	HWYOON			[CSR ID:4053788] 자체개선 - Tact TIme Except 입력 날짜 Validation 추가 외 3건
     *                              -> 오류선조치 - qty INT 캐스팅 오류 수정
     * 2019.09.03	HWYOON			[CSR ID:4071705] Production Plan Fix에서 Unfix 기능 추가 - I/M/D FLAG 추가
     * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
     */
    BEGIN

        INSERT
          INTO SCP_ANL_SHIPMENT_PLAN_FIX_H
             ( HISTORY_SEQ
             , FIX_ID
             , DIVISION_ID
             , BIZ_TYPE
             , ITEM_ID
             , TO_SITE
             , FROM_SITE
             , PROJECT_CODE
             , INCOTERMS
             , BOD_ID
             , YYYYMMDD
             , QTY
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , FIX_REASON
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , HISTORY_CREATION_DATE
             , ATTRIBUTE1)
        SELECT SEQ1_SCP_ANL_PRODUCTION_PLAN_FIX_H.NEXTVAL
             , A.FIX_ID
             , B.P_DIVISION_ID
             , B.P_BIZ_TYPE
             , B.P_ITEM_ID
             , B.P_TO_SITE
             , B.P_FROM_SITE
             , B.P_PROJECT_CODE
             , B.P_INCOTERMS
             , B.P_BOD_ID
             , B.P_YYYYMMDD
               /* ,cast(B.p_qty as int) */
             , TRUNC(TO_NUMBER(B.P_QTY DEFAULT NULL ON CONVERSION ERROR), 0)
             , B.P_ORIGIN_FROM_DIVISION_ID
             , B.P_ORIGIN_TO_DIVISION_ID
             , B.P_ELECTRODE_TYPE
             , A.FIX_REASON
             , B.P_CREATED_BY
             , SYSDATE
             , B.P_LAST_UPDATED_BY
             , SYSDATE
             , SYSDATE
             , NVL(B.P_ACTIVE_FLAG, '/')
          FROM SCP_ANL_SHIPMENT_PLAN_FIX A
             , TABLE(P_SCP0009) B
         WHERE A.DIVISION_ID             = B.P_DIVISION_ID
           AND A.BIZ_TYPE                = B.P_BIZ_TYPE
           AND A.ITEM_ID                 = B.P_ITEM_ID
           AND A.TO_SITE                 = B.P_TO_SITE
           AND A.FROM_SITE               = B.P_FROM_SITE
           AND A.PROJECT_CODE            = B.P_PROJECT_CODE
           AND A.INCOTERMS               = B.P_INCOTERMS
           AND A.BOD_ID                  = B.P_BOD_ID
           AND A.YYYYMMDD                = B.P_YYYYMMDD
           AND A.ORIGIN_FROM_DIVISION_ID = B.P_ORIGIN_FROM_DIVISION_ID
           AND A.ORIGIN_TO_DIVISION_ID   = B.P_ORIGIN_TO_DIVISION_ID
           AND NVL(A.ELECTRODE_TYPE, '-') = NVL(B.P_ELECTRODE_TYPE, '-');

    END P_FIX_HIST_DATASET;


    PROCEDURE P_FG_HIST_DATASET
    (
        P_SCP0009   IN T_SCP0009_TAB
    )
    IS
    /*
     * Program ID   : PR_SCP_ANL_SHIPMENT_PLAN_FG_HIST_DATASET
     * Description  : Shipment Plan FG History
     * Program History
     *===================================================================================================
     *   Date       In Charge		Description
     *===================================================================================================
     * 2019/05/20   HWYOON			[CSR ID:4010290] SCP UI 생산/출하 계획 저장속도 개선
     * 2019/07/22	HWYOON			오류선조치 - qty INT 캐스팅 오류 수정
     * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
     */
    BEGIN

        INSERT
          INTO SCP_ANL_SHIPMENT_PLAN_FG_H
             ( HISTORY_SEQ
             , DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , TO_SITE
             , INCOTERMS
             , FROM_SITE
             , BOD_ID
             , MEASURE
             , YYYYMMDD
             , QTY
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , HISTORY_CREATION_DATE)
        SELECT SEQ1_SCP_ANL_SHIPMENT_PLAN_FG_H.NEXTVAL
             , P_DIVISION_ID
             , P_PLAN_START_YYYYMMDD
             , P_PLAN_TYPE
             , TO_NUMBER(P_SEQ DEFAULT NULL ON CONVERSION ERROR)
             , P_BIZ_TYPE
             , P_PROJECT_CODE
             , P_ITEM_ID
             , P_TO_SITE
             , P_INCOTERMS
             , P_FROM_SITE
             , P_BOD_ID
             , P_MEASURE
             , P_YYYYMMDD
             , TRUNC(TO_NUMBER(P_QTY DEFAULT NULL ON CONVERSION ERROR), 0)
             , P_ORIGIN_FROM_DIVISION_ID
             , P_ORIGIN_TO_DIVISION_ID
             , P_ELECTRODE_TYPE
             , P_CREATED_BY
             , SYSDATE
             , P_LAST_UPDATED_BY
             , SYSDATE
             , SYSDATE
          FROM TABLE(P_SCP0009);

    END P_FG_HIST_DATASET;


    PROCEDURE P_MAKE_PIVOT_COLUMNS
    (
        P_FROM_YYYYMMDD IN  VARCHAR2,
        P_TO_YYYYMMDD   IN  VARCHAR2,
        P_BUCKET        IN  VARCHAR2,
        P_TITLE_YN      IN  VARCHAR2,
        O_QRY_SUM       OUT CLOB
    )
    IS
        V_DAY_QTY   VARCHAR2(10 CHAR) := 'QTY';
    BEGIN

        DBMS_LOB.CREATETEMPORARY(O_QRY_SUM, TRUE);

        FOR R IN
        (
            SELECT IA.YYYYMMDD
              FROM (SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK    AS YYYYMMDD
                         , A.BASIS_START_DATE || '21'              AS SORT_ORDER_NO
                      FROM SCM_SYS_CALENDAR_M A
                     WHERE A.BASIS_YYYYMMDD BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                       AND (P_BUCKET = 'DAILY' OR P_BUCKET = 'WEEKLY')   /* 2021/10/05 : UI 속도 개선 */
                     GROUP BY A.BASIS_YYYYMM
                            , A.ISO_WEEK
                            , A.BASIS_START_DATE
                    UNION ALL
                    SELECT 'M_' || A.BASIS_YYYYMM                  AS YYYYMMDD
                         , MIN(A.BASIS_START_DATE) || '01'         AS SORT_ORDER_NO
                      FROM SCM_SYS_CALENDAR_M A
                     WHERE A.BASIS_YYYYMMDD BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                     GROUP BY A.BASIS_YYYYMM
                            , A.MONTH_NAME
                    UNION ALL
                    SELECT 'D_' || A.BASIS_YYYYMMDD                AS YYYYMMDD
                         , A.BASIS_YYYYMMDD || '31'                AS SORT_ORDER_NO
                      FROM SCM_SYS_CALENDAR_M A
                     WHERE A.BASIS_YYYYMMDD BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                       AND P_BUCKET = 'DAILY'                           /* 2021/10/05 : UI 속도 개선 */
                     GROUP BY A.BASIS_YYYYMMDD
                   ) IA
             ORDER BY IA.SORT_ORDER_NO
        )
        LOOP

            IF P_TITLE_YN = 'Y' THEN

                /* AS-IS : SELECT @mQry_sum = @mQry_sum+', '''' '+yyyymmdd */
                DBMS_LOB.WRITEAPPEND(O_QRY_SUM
                                   , LENGTH(', '' '' AS ' || R.YYYYMMDD || CHR(10))
                                   , ', '' '' AS ' || R.YYYYMMDD || CHR(10));

            ELSIF SUBSTR(R.YYYYMMDD, 1, 2) = 'M_' THEN

                DBMS_LOB.APPEND(O_QRY_SUM
                              , TO_CLOB(', SUM(CASE WHEN YYYYMM = SUBSTR(''' || R.YYYYMMDD || ''', -6) AND MEASURE IN (''SHIP_PLAN_ENERGY'', ''SHIP_PLAN_AMEND_ENERGY'')'
                                     || ' THEN CAST(' || V_DAY_QTY || ' AS NUMBER(15,3))'
                                     || ' WHEN YYYYMM = SUBSTR(''' || R.YYYYMMDD || ''', -6) AND MEASURE NOT IN (''BALANCE'', ''WH_IN_BALANCE'')'
                                     || ' THEN CAST(' || V_DAY_QTY || ' AS NUMBER(15,2))'
                                     || ' WHEN YYYYMM = SUBSTR(''' || R.YYYYMMDD || ''', -6) AND MEASURE IN (''BALANCE'', ''WH_IN_BALANCE'') AND MONTH_YN = ''Y'''
                                     || ' THEN CAST(' || V_DAY_QTY || ' AS NUMBER(15,2))'
                                     || ' ELSE 0 END) AS ' || R.YYYYMMDD || CHR(10)));

            ELSIF SUBSTR(R.YYYYMMDD, 1, 2) = 'W_' THEN

                DBMS_LOB.APPEND(O_QRY_SUM
                              , TO_CLOB(', SUM(CASE WHEN ISO_WEEK = SUBSTR(''' || R.YYYYMMDD || ''', -6) AND MEASURE IN (''SHIP_PLAN_ENERGY'', ''SHIP_PLAN_AMEND_ENERGY'')'
                                     || ' THEN CAST(' || V_DAY_QTY || ' AS NUMBER(15,3))'
                                     || ' WHEN ISO_WEEK = SUBSTR(''' || R.YYYYMMDD || ''', -6) AND MEASURE NOT IN (''BALANCE'', ''WH_IN_BALANCE'')'
                                     || ' THEN CAST(' || V_DAY_QTY || ' AS NUMBER(15,2))'
                                     || ' WHEN ISO_WEEK = SUBSTR(''' || R.YYYYMMDD || ''', -6) AND MEASURE IN (''BALANCE'', ''WH_IN_BALANCE'') AND WEEK_YN = ''Y'''
                                     || ' THEN CAST(' || V_DAY_QTY || ' AS NUMBER(15,2))'
                                     || ' ELSE 0 END) AS ' || R.YYYYMMDD || CHR(10)));

            ELSIF SUBSTR(R.YYYYMMDD, 1, 2) = 'D_' THEN

                DBMS_LOB.APPEND(O_QRY_SUM
                              , TO_CLOB(', SUM(CASE WHEN YYYYMMDD = ''' || R.YYYYMMDD || ''' AND MEASURE IN (''SHIP_PLAN_ENERGY'', ''SHIP_PLAN_AMEND_ENERGY'')'
                                     || ' THEN CAST(' || V_DAY_QTY || ' AS NUMBER(15,3))'
                                     || ' WHEN YYYYMMDD = ''' || R.YYYYMMDD || ''''
                                     || ' THEN CAST(' || V_DAY_QTY || ' AS NUMBER(15,2))'
                                     || ' ELSE 0 END) AS ' || R.YYYYMMDD || CHR(10)));

            END IF;

        END LOOP;

    END P_MAKE_PIVOT_COLUMNS;


    PROCEDURE P_MAKE_PIVOT_IN_LIST
    (
        P_FROM_YYYYMMDD IN  VARCHAR2,
        P_TO_YYYYMMDD   IN  VARCHAR2,
        P_BUCKET        IN  VARCHAR2,
        O_PIVOT_IN      OUT CLOB,
--      O_QRY_SUM       OUT CLOB  --  2026.12.08 AJS
        O_QRY_SUM       OUT CLOB,  --  2026.12.08 AJS
        O_PIVOT_IN_D    OUT CLOB,  --  2026.12.08 AJS
        O_PIVOT_IN_W    OUT CLOB,  --  2026.12.08 AJS
        O_PIVOT_IN_M    OUT CLOB  --  2026.12.08 AJS
    )
    IS
        V_SEP   VARCHAR2(2 CHAR) := '  ';
        V_SEP_D VARCHAR2(2 CHAR) := '  ';  --  2026.12.08 AJS
        V_SEP_W VARCHAR2(2 CHAR) := '  ';  --  2026.12.08 AJS
        V_SEP_M VARCHAR2(2 CHAR) := '  ';  --  2026.12.08 AJS
    BEGIN

        DBMS_LOB.CREATETEMPORARY(O_PIVOT_IN, TRUE);
        DBMS_LOB.CREATETEMPORARY(O_QRY_SUM, TRUE);
        DBMS_LOB.CREATETEMPORARY(O_PIVOT_IN_D, TRUE);  --  2026.12.08 AJS
        DBMS_LOB.CREATETEMPORARY(O_PIVOT_IN_W, TRUE);  --  2026.12.08 AJS
        DBMS_LOB.CREATETEMPORARY(O_PIVOT_IN_M, TRUE);  --  2026.12.08 AJS

        FOR R IN
        (
            SELECT IA.YYYYMMDD
              FROM (SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK    AS YYYYMMDD
                         , A.BASIS_START_DATE || '21'              AS SORT_ORDER_NO
                      FROM SCM_SYS_CALENDAR_M A
                     WHERE A.BASIS_YYYYMMDD BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                       AND (P_BUCKET = 'DAILY' OR P_BUCKET = 'WEEKLY')
                     GROUP BY A.BASIS_YYYYMM
                            , A.ISO_WEEK
                            , A.BASIS_START_DATE
                    UNION ALL
                    SELECT 'M_' || A.BASIS_YYYYMM                  AS YYYYMMDD
                         , MIN(A.BASIS_START_DATE) || '01'         AS SORT_ORDER_NO
                      FROM SCM_SYS_CALENDAR_M A
                     WHERE A.BASIS_YYYYMMDD BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                     GROUP BY A.BASIS_YYYYMM
                            , A.MONTH_NAME
                    UNION ALL
                    SELECT 'D_' || A.BASIS_YYYYMMDD                AS YYYYMMDD
                         , A.BASIS_YYYYMMDD || '31'                AS SORT_ORDER_NO
                      FROM SCM_SYS_CALENDAR_M A
                     WHERE A.BASIS_YYYYMMDD BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                       AND P_BUCKET = 'DAILY'
                     GROUP BY A.BASIS_YYYYMMDD
                   ) IA
             ORDER BY IA.SORT_ORDER_NO
        )
        LOOP

            DBMS_LOB.APPEND(O_PIVOT_IN
                          , TO_CLOB('                                             ' || V_SEP
                                 || CASE WHEN SUBSTR(R.YYYYMMDD, 1, 2) = 'W_'
                                         THEN '''W_' || SUBSTR(R.YYYYMMDD, -6) || ''''
                                         ELSE '''' || R.YYYYMMDD || ''''
                                     END
                                 || ' AS ' || R.YYYYMMDD || CHR(10)));

            DBMS_LOB.APPEND(O_QRY_SUM
                          , TO_CLOB('             , NVL(IA.' || R.YYYYMMDD || ', 0) AS ' || R.YYYYMMDD || CHR(10)));

            V_SEP := ', ';
            --  2026.12.08 AJS (START)
            IF SUBSTR(R.YYYYMMDD, 1, 2) = 'D_' THEN
                DBMS_LOB.APPEND(O_PIVOT_IN_D
                              , TO_CLOB('                                             ' || V_SEP_D || '''' || R.YYYYMMDD || ''' AS ' || R.YYYYMMDD || CHR(10)));
                V_SEP_D := ', ';
            ELSIF SUBSTR(R.YYYYMMDD, 1, 2) = 'W_' THEN
                DBMS_LOB.APPEND(O_PIVOT_IN_W
                              , TO_CLOB('                                             ' || V_SEP_W || '''W_' || SUBSTR(R.YYYYMMDD, -6) || ''' AS ' || R.YYYYMMDD || CHR(10)));
                V_SEP_W := ', ';
            ELSE
                DBMS_LOB.APPEND(O_PIVOT_IN_M
                              , TO_CLOB('                                             ' || V_SEP_M || '''' || R.YYYYMMDD || ''' AS ' || R.YYYYMMDD || CHR(10)));
                V_SEP_M := ', ';
            END IF;
            --  2026.12.08 AJS (END)

        END LOOP;

    END P_MAKE_PIVOT_IN_LIST;


    /* ==============================================================================================
       [내부] 실적 3벌(ERP CONFIRM 있음 · ERP CONFIRM 없음 · SSP 출하계획) 적재
       AS-IS : WITH RESULT_ERP_C_EXIST / RESULT_ERP_C_NON / PLAN_SSP
       P_TITLE_YN = 'Y' 이면 TITLE_PARAL 용이며 첫 갈래 수량을 0 으로 둔다(AS-IS 동일).
       ============================================================================================== */
    PROCEDURE P_LOAD_RESULT_SOURCE
    (
        P_DIVISION_ID   IN VARCHAR2,
        P_BIZ_TYPE      IN VARCHAR2,
        P_FROM_YYYYMMDD IN VARCHAR2,
        P_TO_YYYYMMDD   IN VARCHAR2,
        P_FROM_RESULT   IN VARCHAR2,
        P_TO_RESULT     IN VARCHAR2,
        P_TITLE_YN      IN VARCHAR2
    )
    IS
    BEGIN

        /* ------------------------------------------------------------------------------------------
           RESULT_ERP_C_EXIST : ERP 출하실적에서 CONFIRM_ID 존재, SSP_TYPE 대상
           ------------------------------------------------------------------------------------------ */
        INSERT
          INTO GT_SCP0009_ERP_C_EXIST
             ( DIVISION_ID
             , CONFIRM_ID
             , ERP_SO_NO
             , YYYYMMDD
             , TRANSPORT_MODE
             , INCOTERMS
             , ETA_DATE
             , ETD_DATE
             , PROJECT_CODE
             , RESULT_QTY
             , TO_SITE
             , ITEM_ID)
        SELECT A.DIVISION_ID AS DIVISION_ID
             , A.CONFIRM_ID AS CONFIRM_ID
             , A.ORDER_NO AS ERP_SO_NO
             , A.EXFACTORY_DATE AS YYYYMMDD
             , A.TRANSPORT_MODE AS TRANSPORT_MODE
             , A.INCOTERMS AS INCOTERMS
             , A.ETA_DATE AS ETA_DATE
             , A.ETD_DATE AS ETD_DATE
             , A.PROJECT_CODE AS PROJECT_CODE
             , CASE WHEN P_TITLE_YN = 'Y' THEN 0 ELSE SUM(A.EXFACTORY_QTY) END AS RESULT_QTY
             , A.TO_SCM_SITE_ID AS TO_SITE /* 20220316 수정 */
             , A.ITEM_ID AS ITEM_ID /* 20240627 E20240612-001030 실제 Item ID 로 조회 */
          FROM SCM_DNM_EXFACTORY_RESULT A
             , SCM_ADM_LOOKUP_MASTER_DETAIL B
             , SCM_MST_SITE C
         WHERE B.SEGMENT1         = A.SSP_TYPE
           AND A.DIVISION_ID      = C.DIVISION_ID
           AND A.FROM_SCM_SITE_ID = C.SCM_SITE_ID
           AND B.LOOKUP_TYPE      = 'ERP_SSP_TYPE' /* LOOKUP에 등록된 공정만 */
           AND B.VALID_YN         = 'Y'
           AND C.OSP_YN           = 'N'
           AND NVL(A.EXFACTORY_STATUS, 'D90') NOT IN ('D90', 'D10') /* D90: DO삭제 , D10:DO생성 */
           AND A.CONFIRM_ID LIKE 'C%'
           AND A.EXFACTORY_DATE   >= P_FROM_RESULT
           AND A.EXFACTORY_DATE < P_TO_RESULT
         GROUP BY A.DIVISION_ID
                , A.CONFIRM_ID
                , A.ORDER_NO
                , A.EXFACTORY_DATE
                , A.TRANSPORT_MODE
                , A.INCOTERMS
                , A.ETA_DATE
                , A.ETD_DATE
                , A.PROJECT_CODE
                , A.TO_SCM_SITE_ID /* 20220316 수정 */
                , A.ITEM_ID /* 20240627 E20240612-001030 실제 Item ID 로 조회 */
                  /* 2022.06.09 */
         UNION ALL /* SCS (외주) 실적
           --------------------------------------------------------------------------
            1. PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R  // SCM_DNM_SCS_SHIP_RESULT  i/f 테이블
              , ATTR_05		AS CNFM_ID   -- confirm_id
               , MAX(ATTR_04)  AS SHIP_TO
               , MAX(ATTR_08)  AS TRANS_MODE
               , MAX(ATTR_09)  AS INCOTERMS
           --------------------------------------------------------------------------- */
        SELECT A.DIVISION_ID AS DIVISION_ID
             , NVL(NULLIF(RTRIM(A.ATTRIBUTE5), ''), '/') AS CONFIRM_ID
             , '-' AS ERP_SO_NO
             , A.SHIP_DATE AS YYYYMMDD
             , NVL(NULLIF(RTRIM(D.TRANSPORT_MODE), ''), '/') AS TRANSPORT_MODE
             , NVL(NULLIF(RTRIM(D.INCOTERMS), ''), '/') AS INCOTERMS
             , D.ETA_DATE AS ETA_DATE
             , D.ETD_DATE AS ETD_DATE
             , NVL(NULLIF(RTRIM(D.PROJECT_CODE), ''), '/') AS PROJECT_CODE
             , SUM(A.SHIP_QTY) AS RESULT_QTY
             , A.TO_SITE AS TO_SITE
             , A.ITEM_ID AS ITEM_ID /* 20240627 E20240612-001030 실제 Item ID 로 조회 */
          FROM SCM_DNM_SCS_SHIP_RESULT A
             , SCP_MST_FINAL_ITEM B
             , SCM_MST_SITE C
             , SSP_ANL_SHIP_CONFIRM D
         WHERE B.ITEM_ID     = A.ITEM_ID /* SCP 대상 ITEM만 */
           AND B.DIVISION_ID = A.DIVISION_ID
           AND C.SCM_SITE_ID = A.SCM_SITE_ID
           AND C.DIVISION_ID = A.DIVISION_ID
               /* JOIN SSP_ANL_SHIP_CONFIRM C  --2022-08-19 */
           AND A.DIVISION_ID     = D.DIVISION_ID(+)
           AND A.PACK_MODEL_CODE = D.ITEM_ID(+)
           AND A.SCM_SITE_ID     = D.FROM_SITE(+)
           AND A.TO_SITE         = D.TO_SITE(+)
           AND A.ATTRIBUTE5      = D.CONFIRM_ID(+)
           AND C.OSP_YN          = 'Y'
           AND A.ATTRIBUTE5 LIKE 'C%' /* confirm_id */
           AND A.SHIP_DATE       >= P_FROM_RESULT
           AND A.SHIP_DATE < P_TO_RESULT
         GROUP BY A.DIVISION_ID
                , A.ATTRIBUTE5
                , A.SHIP_DATE
                , A.TO_SITE
                , D.TRANSPORT_MODE
                , D.INCOTERMS
                , D.PROJECT_CODE
                , D.ETA_DATE
                , D.ETD_DATE
                , A.ITEM_ID;        /* 20240627 E20240612-001030 실제 Item ID 로 조회 */

        /* ------------------------------------------------------------------------------------------
           RESULT_ERP_C_NON : ERP 출하실적에서 CONFIRM_ID 없는 실적
           ------------------------------------------------------------------------------------------ */
        INSERT
          INTO GT_SCP0009_ERP_C_NON
             ( DIVISION_ID
             , CONFIRM_ID
             , ERP_SO_NO
             , FROM_SITE
             , TO_SITE
             , ITEM_ID
             , YYYYMMDD
             , TRANSPORT_MODE
             , INCOTERMS
             , ETA_DATE
             , ETD_DATE
             , PROJECT_CODE
             , QTY)
        SELECT A.DIVISION_ID AS DIVISION_ID
             , '-' AS CONFIRM_ID
             , A.ORDER_NO AS ERP_SO_NO
             , A.FROM_SCM_SITE_ID AS FROM_SITE
             , NVL(D.SEGMENT4, A.TO_SCM_SITE_ID) AS TO_SITE
             , A.ITEM_ID AS ITEM_ID
             , A.EXFACTORY_DATE AS YYYYMMDD
             , A.TRANSPORT_MODE AS TRANSPORT_MODE
             , A.INCOTERMS AS INCOTERMS
             , A.ETA_DATE AS ETA_DATE
             , A.ETD_DATE AS ETD_DATE
             , A.PROJECT_CODE AS PROJECT_CODE
             , CASE WHEN P_TITLE_YN = 'Y' THEN 0 ELSE SUM(A.EXFACTORY_QTY) END AS QTY
          FROM SCM_DNM_EXFACTORY_RESULT A
             , SCP_MST_FINAL_ITEM B
             , SCM_MST_SITE C
             , SCM_ADM_LOOKUP_MASTER_DETAIL D
         WHERE B.ITEM_ID     = A.ITEM_ID /* SCP 대상 ITEM만 */
           AND B.DIVISION_ID = A.DIVISION_ID
           AND C.SCM_SITE_ID = A.FROM_SCM_SITE_ID
           AND C.DIVISION_ID = A.DIVISION_ID
               /* SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE */
           AND D.LOOKUP_TYPE(+) = 'SHIP_RESULT_TO_SITE_MAPPING'
           AND D.SEGMENT1(+) = A.DIVISION_ID
           AND D.SEGMENT2(+) = A.SOLDTO_CODE
           AND D.SEGMENT3(+) = A.SHIPTO_CODE
               /* 사외 창고 제외 LOOKUP 관리 */
           AND NOT EXISTS (SELECT 1
                             FROM SCM_ADM_LOOKUP_MASTER_DETAIL IA
                            WHERE IA.SEGMENT1    = A.STORAGE_ID
                              AND IA.LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                              AND IA.VALID_YN    = 'Y')
               /* ERP오더타입 제외 LOOKUP 관리 */
           AND NOT EXISTS (SELECT 1
                             FROM SCM_ADM_LOOKUP_MASTER_DETAIL XA
                            WHERE XA.SEGMENT1    = A.ORDER_TYPE_CODE
                              AND XA.LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_ERP_ORDER_TYPE'
                              AND XA.VALID_YN    = 'Y')
           AND C.OSP_YN = 'N'
           AND NVL(A.EXFACTORY_STATUS, 'D90') NOT IN ('D90', 'D10') /* D90: DO삭제 , D10:DO생성 */
           AND NVL(A.CONFIRM_ID, '-') NOT LIKE 'C%'
           AND A.STORAGE_ID NOT IN ('6000', '799A') /* 상품창고제외 */
           AND A.EXFACTORY_DATE BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
               /* 추가 */
           AND A.EXFACTORY_DATE >= P_FROM_RESULT
           AND A.EXFACTORY_DATE < P_TO_RESULT
         GROUP BY A.DIVISION_ID
                , A.ORDER_NO
                , A.FROM_SCM_SITE_ID
                , NVL(D.SEGMENT4, A.TO_SCM_SITE_ID)
                , A.ITEM_ID
                , A.EXFACTORY_DATE
                , A.TRANSPORT_MODE
                , A.INCOTERMS
                , A.ETA_DATE
                , A.ETD_DATE
                , A.PROJECT_CODE
                  /* 2022.06.09 */
         UNION ALL
        SELECT A.DIVISION_ID AS DIVISION_ID
             , '-' AS CONFIRM_ID
             , '-' AS ERP_SO_NO
             , A.SCM_SITE_ID AS FROM_SITE
             , A.TO_SITE AS TO_SITE
             , A.ITEM_ID AS ITEM_ID
             , A.SHIP_DATE AS YYYYMMDD
             , NVL(NULLIF(RTRIM(D.TRANSPORT_MODE), ''), '/') AS TRANSPORT_MODE
             , NVL(NULLIF(RTRIM(D.INCOTERMS), ''), '/') AS INCOTERMS
             , D.ETA_DATE AS ETA_DATE
             , D.ETD_DATE AS ETD_DATE
             , NVL(NULLIF(RTRIM(D.PROJECT_CODE), ''), '/') AS PROJECT_CODE
             , SUM(A.SHIP_QTY) AS QTY
          FROM SCM_DNM_SCS_SHIP_RESULT A
             , SCP_MST_FINAL_ITEM B
             , SCM_MST_SITE C
             , SSP_ANL_SHIP_CONFIRM D
         WHERE B.ITEM_ID     = A.ITEM_ID /* SCP 대상 ITEM만 */
           AND B.DIVISION_ID = A.DIVISION_ID
           AND C.SCM_SITE_ID = A.SCM_SITE_ID
           AND C.DIVISION_ID = A.DIVISION_ID
               /* JOIN SSP_ANL_SHIP_CONFIRM C  --2022-08-19 */
           AND A.DIVISION_ID     = D.DIVISION_ID(+)
           AND A.PACK_MODEL_CODE = D.ITEM_ID(+)
           AND A.SCM_SITE_ID     = D.FROM_SITE(+)
           AND A.TO_SITE         = D.TO_SITE(+)
           AND A.ATTRIBUTE5      = D.CONFIRM_ID(+)
           AND C.OSP_YN          = 'Y'
           AND A.ATTRIBUTE5 NOT LIKE 'C%' /* confirm_id */
           AND A.SHIP_DATE       >= P_FROM_RESULT
           AND A.SHIP_DATE < P_TO_RESULT
         GROUP BY A.DIVISION_ID
                , A.SCM_SITE_ID
                , A.TO_SITE
                , A.ITEM_ID
                , A.SHIP_DATE
                , D.TRANSPORT_MODE
                , D.INCOTERMS
                , D.PROJECT_CODE
                , D.ETA_DATE
                , D.ETD_DATE;

        /* ------------------------------------------------------------------------------------------
           PLAN_SSP : SSP출하계획 ( confirm된 계획)
           20220106 PJ20209643 소형 OSP Pack Item 처리
           ------------------------------------------------------------------------------------------ */
        INSERT
          INTO GT_SCP0009_PLAN_SSP
             ( DIVISION_ID
             , ERP_SO_NO
             , CONFIRM_ID
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , END_CUSTOMER
             , QTY
             , YYYYMMDD
             , TRANSPORT_MODE
             , INCOTERMS
             , ETD_DATE
             , ETA_DATE
             , SHIP_TYPE)
        SELECT A.DIVISION_ID AS DIVISION_ID
             , A.ERP_SO_NO AS ERP_SO_NO
             , A.CONFIRM_ID AS CONFIRM_ID
               /* 20220106 PJ20209643 소형 OSP Pack Item 처리
                , c.item_id */
             , CASE WHEN D.PACKER_PLAN_ITEM_ID IS NULL
                   OR D.PACKER_PLAN_ITEM_ID = '/' THEN A.ITEM_ID ELSE D.PACKER_PLAN_ITEM_ID END AS ITEM_ID
             , A.FROM_SITE AS FROM_SITE
             , A.TO_SITE AS TO_SITE
             , CASE WHEN A.DIVISION_ID = '4O' THEN NVL(NULLIF(RTRIM(B.PROJECT_CODE), ''), '/') ELSE NVL(NULLIF(RTRIM(C.END_CUSTOMER), ''), '/') END AS END_CUSTOMER
             , A.QTY AS QTY
             , A.YYYYMMDD AS YYYYMMDD
             , A.TRANSPORT_MODE AS TRANSPORT_MODE
             , A.INCOTERMS AS INCOTERMS
             , A.ETD_DATE AS ETD_DATE
             , A.ETA_DATE AS ETA_DATE
             , NULL AS SHIP_TYPE
          FROM SSP_ANL_SHIP_CONFIRM A
             , SCM_MST_SITE_ITEM B
             , SCM_MST_SITE C
             , SCP_MST_FINAL_ITEM D
         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
           AND B.ITEM_ID(+) = A.ITEM_ID
           AND B.SCM_SITE_ID(+) = A.TO_SITE
           AND B.PROJECT_CODE(+) = A.PROJECT_CODE
           AND C.DIVISION_ID(+) = A.DIVISION_ID
           AND C.SCM_SITE_ID(+) = A.TO_SITE
               /* 20220106 PJ20209643 소형 OSP Pack Item 처리 */
           AND A.DIVISION_ID = D.DIVISION_ID(+) /* 2018.06.29 */
           AND A.ITEM_ID     = D.ITEM_ID(+)
           AND D.DIVISION_ID(+) = '40'
           AND A.CHANGE_TYPE = 'C'
               /* AND   QTY > 0  -- 2022-08-11 */
           AND A.BIZ_TYPE = P_BIZ_TYPE
           AND (P_TITLE_YN = 'Y' OR A.DIVISION_ID = P_DIVISION_ID);
           /* AND C.YYYYMMDD >=	@V_FROM_RESULT
              AND C.YYYYMMDD <	@V_TO_RESULT */

    END P_LOAD_RESULT_SOURCE;


    PROCEDURE P_MAKE_OUTER_SELECT
    (
        P_DIVISION_ID           IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_TEAM_ID               IN  VARCHAR2,
        P_EE_YN                 IN  VARCHAR2,
        P_SOURCE_TABLE          IN  VARCHAR2,
        P_QRY_SUM               IN  CLOB,
        P_PIVOT_IN              IN  CLOB DEFAULT NULL,
        P_PIVOT_IN_D            IN  CLOB DEFAULT NULL,  --  2026.12.08 AJS
        P_PIVOT_IN_W            IN  CLOB DEFAULT NULL,  --  2026.12.08 AJS
        P_PIVOT_IN_M            IN  CLOB DEFAULT NULL,  --  2026.12.08 AJS
        O_SQL                   OUT CLOB
    )
    IS
        V_DIV_ENERGY    VARCHAR2(30 CHAR) := '82';
    BEGIN

        DBMS_LOB.CREATETEMPORARY(O_SQL, TRUE);

        /* 20230411 ENERGY (UI 셀병합 위해서 문자열 AND Null일 경우 공백으로 처리 필요) */
        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            'SELECT A.*' || CHR(10)
         || '     , NVL(B.PROJECT_NAME, ''-'')      AS PROJECT_NAME' || CHR(10)
         || '     , NVL(EG.ENERGY, '' '')           AS ENERGY' || CHR(10)));

        /* @p_division_id NOT IN ('EE','EE_UC')  --div_commonization */
        IF P_EE_YN = 'N' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '     , NVL(CASE WHEN A.DIVISION_ID <> ''40'' AND A.DIVISION_ID <> ''82'' THEN B.PROJECT_OWNER ELSE F.USER_NAME_EN END, ''-'') AS PROJECT_OWNER' || CHR(10)));
        ELSE
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '     , NVL(CASE WHEN A.ORIGIN_TO_DIVISION_ID <> ''40'' AND A.DIVISION_ID <> ''82'' THEN B.PROJECT_OWNER ELSE F.USER_NAME_EN END, ''-'') AS PROJECT_OWNER' || CHR(10)));
        END IF;

        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '     , CASE WHEN C.ITEM_TYPE IS NULL THEN ''/'' ELSE (SELECT FN_GET_LOOKUP_CODE_DESC(''ITEM_TYPE_CODE'', C.ITEM_TYPE) FROM DUAL) END AS ITEM_TYPE' || CHR(10)
         || '     , NVL(G.DEPT_NAME_KO, ''-'')      AS DEPT_NAME_KO' || CHR(10)));

        /* add start jahn1501 */
        IF P_DIVISION_ID = '40' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '     , NVL(C.CELL_TYPE, ''-'')                 AS PRODUCT_GROUP' || CHR(10)
         || '     , NVL(E.ATTRIBUTE5, ''-'')                AS CELL_MODEL' || CHR(10)
         || '     , CAST(NVL(K.CELL_PACK_COUNT, 0) AS NUMBER(10)) AS CELL_PACK_COUNT' || CHR(10)
         || '     , NVL(E.APPLICATION, ''-'')               AS APPLICATION' || CHR(10)
         || '     , NVL(K.MIN_CAPACITY, ''-'')              AS MIN_CAPACITY' || CHR(10)
         || '     , NVL(D.SOLDTO_CUSTOMER, ''-'')           AS SOLDTO_CUSTOMER' || CHR(10)
         || '     , NVL(K.FORECAST_INFO_SPEC, ''-'')        AS MODEL_SPEC' || CHR(10)
         || '     , NVL(K.FORECAST_INFOR_VERSION, ''-'')    AS MODEL_VERSION' || CHR(10)
         || '     , NVL(K.FORECAST_INFO_ALL, ''-'')         AS SPEC_VERSION' || CHR(10)));
        ELSE
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '     , ''-''  AS PRODUCT_GROUP' || CHR(10)
         || '     , ''-''  AS CELL_MODEL' || CHR(10)
         || '     , 0      AS CELL_PACK_COUNT' || CHR(10)
         || '     , ''-''  AS APPLICATION' || CHR(10)
         || '     , ''-''  AS MIN_CAPACITY' || CHR(10)
         || '     , ''-''  AS SOLDTO_CUSTOMER' || CHR(10)
         || '     , ''-''  AS MODEL_SPEC' || CHR(10)
         || '     , ''-''  AS MODEL_VERSION' || CHR(10)
         || '     , ''-''  AS SPEC_VERSION' || CHR(10)));
        END IF;
        /* end */

        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '  FROM (SELECT /*+ NO_USE_HASH_AGGREGATION */ IA.KEY_IDX' || CHR(10)
         || '             , IA.DIVISION_ID' || CHR(10)
         || '             , IA.BIZ_TYPE' || CHR(10)
         || '             , (SELECT FN_GET_LOOKUP_CODE_DESC(''BIZ_TYPE'', IA.BIZ_TYPE) FROM DUAL) AS BIZ_TYPE_NAME' || CHR(10)
         || '             , IA.PROJECT_CODE' || CHR(10)
         || '             , IA.ITEM_ID' || CHR(10)
         || '             , (SELECT NVL(XA.NICK_NAME, ''-'') FROM SCM_MST_ITEM_SN XA WHERE XA.ITEM_ID = IA.ITEM_ID AND ROWNUM = 1) AS NICK_NAME' || CHR(10)
         || '             , (SELECT NVL(SA.SCP_EXTRA_SPEC, ''-'') FROM SCM_MST_ITEM_SN SA WHERE SA.DIVISION_ID = IA.DIVISION_ID AND SA.ITEM_ID = IA.ITEM_ID AND ROWNUM = 1) AS EXTRA_SPEC' || CHR(10)
         || '             , IA.TO_SITE' || CHR(10)
         || '             , IA.TO_SITE2' || CHR(10)));

        IF P_EE_YN = 'N' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '             , (SELECT SITE_DESCRIPTION FROM SCM_MST_SITE WHERE SCM_SITE_ID = IA.TO_SITE2 AND ROWNUM = 1) AS TO_SITE_NAME' || CHR(10)));
        ELSE
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '             , IA.TO_SITE AS TO_SITE_NAME' || CHR(10)));
        END IF;

        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '             , IA.INCOTERMS' || CHR(10)
         || '             , IA.FROM_SITE' || CHR(10)
         || '             , NVL((SELECT SITE_DESCRIPTION FROM SCM_MST_SITE WHERE SCM_SITE_ID = IA.FROM_SITE AND ROWNUM = 1), ''/'') AS FROM_SITE_NAME' || CHR(10)
         || '             , IA.BOD_ID' || CHR(10)
         || '             , IA.BOD_FROM_YYYYMMDD' || CHR(10)     /* BOD 2단계 */
         || '             , IA.BOD_TO_YYYYMMDD' || CHR(10)       /* BOD 2단계 */
         || '             , NVL(IA.TRANSPORT_MODE, ''/'')  AS TRANSPORT_MODE' || CHR(10)
         || '             , NVL(IA.LT_DAY, 0)              AS LT_DAY' || CHR(10)
         || '             , IA.ORIGIN_FROM_DIVISION_ID' || CHR(10)
         || '             , IA.ORIGIN_TO_DIVISION_ID' || CHR(10)
         || '             , IA.ELECTRODE_TYPE' || CHR(10)
         || '             , CAST(ROUND((SELECT FN_GET_SCP_ANL_BOH_QTY(IA.DIVISION_ID, IA.PLAN_START_YYYYMMDD, IA.PLAN_TYPE, TO_NUMBER(IA.SEQ), IA.TO_SITE, IA.ITEM_ID, IA.FROM_YYYYMMDD) FROM DUAL), 1) AS NUMBER(10)) AS BOH' || CHR(10)));

        IF P_EE_YN = 'N' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '             , TO_CHAR(TO_DATE(''' || P_PLAN_START_YYYYMMDD || ''', ''YYYYMMDD'') + (SELECT NVL(SHIP_FROZEN, 0) FROM SCM_MST_SITE WHERE DIVISION_ID = DIVISION_ID AND SCM_SITE_ID = IA.FROM_SITE), ''YYYY-MM-DD'') AS SHIP_FROZEN' || CHR(10)));
        ELSE
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '             , TO_CHAR(TO_DATE(''' || P_PLAN_START_YYYYMMDD || ''', ''YYYYMMDD'') + (SELECT NVL(SHIP_FROZEN, 0) FROM SCM_MST_SITE WHERE DIVISION_ID = IA.ORIGIN_FROM_DIVISION_ID AND SCM_SITE_ID = IA.FROM_SITE), ''YYYY-MM-DD'') AS SHIP_FROZEN' || CHR(10)));
        END IF;

        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '             , IA.MEASURE' || CHR(10)
         || '             , IA.MEASURE_ORDER_NO' || CHR(10)
         || '             , IA.MEASURE_LABEL' || CHR(10)
         || '             , IA.PLAN_START_YYYYMMDD' || CHR(10)
         || '             , IA.PLAN_TYPE' || CHR(10)
         || '             , IA.SEQ' || CHR(10)
         || '             , IA.FROM_YYYYMMDD' || CHR(10)
         || '             , IA.TO_YYYYMMDD' || CHR(10)));

        DBMS_LOB.APPEND(O_SQL, P_QRY_SUM);

        IF P_PIVOT_IN IS NOT NULL THEN

            --  2026.12.07 AJS (START)
            --  2026.12.08 AJS (START)
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                '          FROM (SELECT /*+ LEADING(XA XM XW XD) USE_HASH(XM XW XD) */' || CHR(10)
             || '                       XA.*' || CHR(10)
             || '                     , XM.*' || CHR(10)));

            IF DBMS_LOB.GETLENGTH(P_PIVOT_IN_W) > 0 THEN
                DBMS_LOB.APPEND(O_SQL, TO_CLOB('                     , XW.*' || CHR(10)));
            END IF;

            IF DBMS_LOB.GETLENGTH(P_PIVOT_IN_D) > 0 THEN
                DBMS_LOB.APPEND(O_SQL, TO_CLOB('                     , XD.*' || CHR(10)));
            END IF;

            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                '                  FROM (SELECT DISTINCT' || CHR(10)
             || '                               XC.KEY_IDX' || CHR(10)
             || '                             , XC.DIVISION_ID' || CHR(10)
             || '                             , XC.BIZ_TYPE' || CHR(10)
             || '                             , XC.PROJECT_CODE' || CHR(10)
             || '                             , XC.ITEM_ID' || CHR(10)
             || '                             , XC.TO_SITE' || CHR(10)
             || '                             , XC.TO_SITE2' || CHR(10)
             || '                             , XC.INCOTERMS' || CHR(10)
             || '                             , XC.FROM_SITE' || CHR(10)
             || '                             , XC.BOD_ID' || CHR(10)
             || '                             , XC.TRANSPORT_MODE' || CHR(10)
             || '                             , XC.LT_DAY' || CHR(10)
             || '                             , XC.ORIGIN_FROM_DIVISION_ID' || CHR(10)
             || '                             , XC.ORIGIN_TO_DIVISION_ID' || CHR(10)
             || '                             , XC.ELECTRODE_TYPE' || CHR(10)
             || '                             , XC.MEASURE' || CHR(10)
             || '                             , XC.MEASURE_ORDER_NO' || CHR(10)
             || '                             , XC.MEASURE_LABEL' || CHR(10)
             || '                             , XC.PLAN_START_YYYYMMDD' || CHR(10)
             || '                             , XC.PLAN_TYPE' || CHR(10)
             || '                             , XC.SEQ' || CHR(10)
             || '                             , XC.FROM_YYYYMMDD' || CHR(10)
             || '                             , XC.TO_YYYYMMDD' || CHR(10)
             || '                             , XC.BOD_FROM_YYYYMMDD' || CHR(10)
             || '                             , XC.BOD_TO_YYYYMMDD' || CHR(10)
             || '                          FROM ' || P_SOURCE_TABLE || ' XC' || CHR(10)
             || '                       ) XA' || CHR(10)));

            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                '                     , (SELECT *' || CHR(10)
             || '                          FROM (SELECT XB.KEY_IDX AS XM_KEY_IDX' || CHR(10)
             || '                                     , XB.MEASURE AS XM_MEASURE' || CHR(10)
             || '                                     , XB.FROM_SITE AS XM_FROM_SITE' || CHR(10)
             || '                                     , XB.BOD_ID AS XM_BOD_ID' || CHR(10)
             || '                                     , ''M_'' || XB.YYYYMM AS PVT_COL' || CHR(10)
             || '                                     , SUM(CASE WHEN XB.MEASURE IN (''SHIP_PLAN_ENERGY'', ''SHIP_PLAN_AMEND_ENERGY'') THEN CAST(XB.QTY AS NUMBER(15,3))' || CHR(10)
             || '                                                WHEN XB.MEASURE NOT IN (''BALANCE'', ''WH_IN_BALANCE'') THEN CAST(XB.QTY AS NUMBER(15,2))' || CHR(10)
             || '                                                WHEN XB.MEASURE IN (''BALANCE'', ''WH_IN_BALANCE'') AND XB.MONTH_YN = ''Y'' THEN CAST(XB.QTY AS NUMBER(15,2))' || CHR(10)
             || '                                            END) AS PVT_QTY' || CHR(10)
             || '                                  FROM ' || P_SOURCE_TABLE || ' XB' || CHR(10)
             || '                                 GROUP BY XB.KEY_IDX' || CHR(10)
             || '                                        , XB.MEASURE' || CHR(10)
             || '                                        , XB.FROM_SITE' || CHR(10)
             || '                                        , XB.BOD_ID' || CHR(10)
             || '                                        , XB.YYYYMM' || CHR(10)
             || '                               )' || CHR(10)
             || '                         PIVOT (SUM(PVT_QTY) FOR PVT_COL IN (' || CHR(10)));

            DBMS_LOB.APPEND(O_SQL, P_PIVOT_IN_M);

            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                '                                           ))' || CHR(10)
             || '                       ) XM' || CHR(10)));

            IF DBMS_LOB.GETLENGTH(P_PIVOT_IN_W) > 0 THEN
                DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                    '                     , (SELECT *' || CHR(10)
                 || '                          FROM (SELECT XB.KEY_IDX AS XW_KEY_IDX' || CHR(10)
                 || '                                     , XB.MEASURE AS XW_MEASURE' || CHR(10)
                 || '                                     , XB.FROM_SITE AS XW_FROM_SITE' || CHR(10)
                 || '                                     , XB.BOD_ID AS XW_BOD_ID' || CHR(10)
                 || '                                     , ''W_'' || XB.ISO_WEEK AS PVT_COL' || CHR(10)
                 || '                                     , SUM(CASE WHEN XB.MEASURE IN (''SHIP_PLAN_ENERGY'', ''SHIP_PLAN_AMEND_ENERGY'') THEN CAST(XB.QTY AS NUMBER(15,3))' || CHR(10)
                 || '                                                WHEN XB.MEASURE NOT IN (''BALANCE'', ''WH_IN_BALANCE'') THEN CAST(XB.QTY AS NUMBER(15,2))' || CHR(10)
                 || '                                                WHEN XB.MEASURE IN (''BALANCE'', ''WH_IN_BALANCE'') AND XB.WEEK_YN = ''Y'' THEN CAST(XB.QTY AS NUMBER(15,2))' || CHR(10)
                 || '                                            END) AS PVT_QTY' || CHR(10)
                 || '                                  FROM ' || P_SOURCE_TABLE || ' XB' || CHR(10)
                 || '                                 GROUP BY XB.KEY_IDX' || CHR(10)
                 || '                                        , XB.MEASURE' || CHR(10)
                 || '                                        , XB.FROM_SITE' || CHR(10)
                 || '                                        , XB.BOD_ID' || CHR(10)
                 || '                                        , XB.ISO_WEEK' || CHR(10)
                 || '                               )' || CHR(10)
                 || '                         PIVOT (SUM(PVT_QTY) FOR PVT_COL IN (' || CHR(10)));

                DBMS_LOB.APPEND(O_SQL, P_PIVOT_IN_W);

                DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                    '                                           ))' || CHR(10)
                 || '                       ) XW' || CHR(10)));
            END IF;

            IF DBMS_LOB.GETLENGTH(P_PIVOT_IN_D) > 0 THEN
                DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                    '                     , (SELECT *' || CHR(10)
                 || '                          FROM (SELECT XB.KEY_IDX AS XD_KEY_IDX' || CHR(10)
                 || '                                     , XB.MEASURE AS XD_MEASURE' || CHR(10)
                 || '                                     , XB.FROM_SITE AS XD_FROM_SITE' || CHR(10)
                 || '                                     , XB.BOD_ID AS XD_BOD_ID' || CHR(10)
                 || '                                     , XB.YYYYMMDD AS PVT_COL' || CHR(10)
                 || '                                     , CASE WHEN XB.MEASURE IN (''SHIP_PLAN_ENERGY'', ''SHIP_PLAN_AMEND_ENERGY'') THEN CAST(XB.QTY AS NUMBER(15,3))' || CHR(10)
                 || '                                            ELSE CAST(XB.QTY AS NUMBER(15,2))' || CHR(10)
                 || '                                        END AS PVT_QTY' || CHR(10)
                 || '                                  FROM ' || P_SOURCE_TABLE || ' XB' || CHR(10)
                 || '                               )' || CHR(10)
                 || '                         PIVOT (SUM(PVT_QTY) FOR PVT_COL IN (' || CHR(10)));

                DBMS_LOB.APPEND(O_SQL, P_PIVOT_IN_D);

                DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                    '                                           ))' || CHR(10)
                 || '                       ) XD' || CHR(10)));
            END IF;

            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                '                 WHERE NVL(XM.XM_KEY_IDX, CHR(1)) = NVL(XA.KEY_IDX, CHR(1))' || CHR(10)
             || '                   AND NVL(XM.XM_MEASURE, CHR(1)) = NVL(XA.MEASURE, CHR(1))' || CHR(10)
             || '                   AND NVL(XM.XM_FROM_SITE, CHR(1)) = NVL(XA.FROM_SITE, CHR(1))' || CHR(10)
             || '                   AND NVL(XM.XM_BOD_ID, CHR(1)) = NVL(XA.BOD_ID, CHR(1))' || CHR(10)));

            IF DBMS_LOB.GETLENGTH(P_PIVOT_IN_W) > 0 THEN
                DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                    '                   AND NVL(XW.XW_KEY_IDX, CHR(1)) = NVL(XA.KEY_IDX, CHR(1))' || CHR(10)
                 || '                   AND NVL(XW.XW_MEASURE, CHR(1)) = NVL(XA.MEASURE, CHR(1))' || CHR(10)
                 || '                   AND NVL(XW.XW_FROM_SITE, CHR(1)) = NVL(XA.FROM_SITE, CHR(1))' || CHR(10)
                 || '                   AND NVL(XW.XW_BOD_ID, CHR(1)) = NVL(XA.BOD_ID, CHR(1))' || CHR(10)));
            END IF;

            IF DBMS_LOB.GETLENGTH(P_PIVOT_IN_D) > 0 THEN
                DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                    '                   AND NVL(XD.XD_KEY_IDX, CHR(1)) = NVL(XA.KEY_IDX, CHR(1))' || CHR(10)
                 || '                   AND NVL(XD.XD_MEASURE, CHR(1)) = NVL(XA.MEASURE, CHR(1))' || CHR(10)
                 || '                   AND NVL(XD.XD_FROM_SITE, CHR(1)) = NVL(XA.FROM_SITE, CHR(1))' || CHR(10)
                 || '                   AND NVL(XD.XD_BOD_ID, CHR(1)) = NVL(XA.BOD_ID, CHR(1))' || CHR(10)));
            END IF;

            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                '               ) IA' || CHR(10)
             || '       ) A' || CHR(10)));
            --  2026.12.08 AJS (END)
            --  2026.12.07 AJS (END)

        ELSE

            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
                '          FROM ' || P_SOURCE_TABLE || ' IA' || CHR(10)
             /* BOD 2단계 개발 : FROM, TO 추가 */
             || '         GROUP BY IA.KEY_IDX' || CHR(10)
             || '                , IA.DIVISION_ID' || CHR(10)
             || '                , IA.BIZ_TYPE' || CHR(10)
             || '                , IA.PROJECT_CODE' || CHR(10)
             || '                , IA.ITEM_ID' || CHR(10)
             || '                , IA.TO_SITE' || CHR(10)
             || '                , IA.TO_SITE2' || CHR(10)
             || '                , IA.INCOTERMS' || CHR(10)
             || '                , IA.FROM_SITE' || CHR(10)
             || '                , IA.BOD_ID' || CHR(10)
             || '                , IA.TRANSPORT_MODE' || CHR(10)
             || '                , IA.LT_DAY' || CHR(10)
             || '                , IA.ORIGIN_FROM_DIVISION_ID' || CHR(10)
             || '                , IA.ORIGIN_TO_DIVISION_ID' || CHR(10)
             || '                , IA.ELECTRODE_TYPE' || CHR(10)
             || '                , IA.MEASURE' || CHR(10)
             || '                , IA.MEASURE_ORDER_NO' || CHR(10)
             || '                , IA.MEASURE_LABEL' || CHR(10)
             || '                , IA.PLAN_START_YYYYMMDD' || CHR(10)
             || '                , IA.PLAN_TYPE' || CHR(10)
             || '                , IA.SEQ' || CHR(10)
             || '                , IA.FROM_YYYYMMDD' || CHR(10)
             || '                , IA.TO_YYYYMMDD' || CHR(10)
             || '                , IA.BOD_FROM_YYYYMMDD' || CHR(10)
             || '                , IA.BOD_TO_YYYYMMDD' || CHR(10)
             || '       ) A' || CHR(10)));

        END IF;

        /* 20230411 ENERGY / only div = 82 ess */
        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '     , (SELECT /*+ LEADING(EG2 EG1) USE_NL(EG1) INDEX(EG1 PK_SCM_ITEM_M) */ EG1.ITEM_ID' || CHR(10)
         || '             , TO_CHAR(CAST(TO_NUMBER(MAX(EG1.ENERGE) DEFAULT NULL ON CONVERSION ERROR) AS NUMBER(13,4)), ''FM999999990.0000'') AS ENERGY' || CHR(10)
         || '          FROM (SELECT /*+ NO_MERGE */ DISTINCT EG3.ITEM_ID FROM ' || P_SOURCE_TABLE || ' EG3) EG2' || CHR(10)
         || '             , SCM_ITEM_M_SN EG1' || CHR(10)
         || '         WHERE EG1.ITEM_ID = EG2.ITEM_ID' || CHR(10)
         || '           AND EG1.ENERGE IS NOT NULL' || CHR(10)
         || '           AND ROWNUM > 0' || CHR(10)  --  2026.12.15 AJS
         || '         GROUP BY EG1.ITEM_ID) EG' || CHR(10)
         || '     , (SELECT DIVISION_ID' || CHR(10)
         || '             , PROJECT_CODE' || CHR(10)
         || '             , PROJECT_NAME' || CHR(10)
         || '             , PROJECT_OWNER' || CHR(10)
         || '             , ROW_NUMBER() OVER (PARTITION BY DIVISION_ID, PROJECT_CODE ORDER BY PROJECT_VER_SEQ ASC) AS NUMS' || CHR(10)
         || '          FROM SCM_MST_PROJECT) B' || CHR(10)
         || '     , (SELECT /*+ LEADING(C3 C1) USE_NL(C1) INDEX(C1 PK_SCM_ITEM_M) */ C1.DIVISION_ID' || CHR(10)
         || '             , C1.ITEM_ID' || CHR(10)
         || '             , C1.ITEM_NAME' || CHR(10)
         || '             , C1.NICK_NAME' || CHR(10)
         || '             , C1.ITEM_TYPE' || CHR(10)
         || '             , C2.SEGMENT2 AS CELL_TYPE' || CHR(10)
         || '             , ROW_NUMBER() OVER (PARTITION BY C1.DIVISION_ID, C1.ITEM_ID ORDER BY CASE C1.ITEM_TYPE WHEN ''P'' THEN 999 WHEN ''H'' THEN 888 WHEN ''R'' THEN 777 WHEN ''Q'' THEN 666 ELSE 0 END DESC) AS NUMS' || CHR(10)
         || '          FROM (SELECT /*+ NO_MERGE */ DISTINCT C4.ITEM_ID FROM ' || P_SOURCE_TABLE || ' C4) C3' || CHR(10)   --  2026.12.07 AJS
         || '             , SCM_MST_ITEM_SN C1' || CHR(10)
         || '             , SCM_ADM_LOOKUP_MASTER_DETAIL C2' || CHR(10)
         || '         WHERE C1.ITEM_ID = C3.ITEM_ID' || CHR(10)
         || '           AND C1.CELL_TYPE = C2.SEGMENT1(+)' || CHR(10)
--         || '           AND C2.LOOKUP_TYPE(+) = ''CELL_TYPE'') C' || CHR(10)));  --  2026.12.15 AJS
         || '           AND C2.LOOKUP_TYPE(+) = ''CELL_TYPE''' || CHR(10)  --  2026.12.15 AJS
         || '           AND ROWNUM > 0) C' || CHR(10)));  --  2026.12.15 AJS

        /* add start jahn1501 */
        IF P_DIVISION_ID = '40' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '     , (SELECT DIVISION_ID' || CHR(10)
         || '             , ITEM_ID' || CHR(10)
         || '             , FORECAST_INFO_CELL_MODEL AS CELL_MODEL' || CHR(10)
         || '             , FORECAST_INFO_CELL_PACK_COUNT AS CELL_PACK_COUNT' || CHR(10)
         || '             , MIN_CAPACITY' || CHR(10)
         || '             , FORECAST_INFO_SPEC' || CHR(10)
         || '             , FORECAST_INFOR_VERSION' || CHR(10)
         || '             , FORECAST_INFO_SPEC || FORECAST_INFOR_VERSION AS FORECAST_INFO_ALL' || CHR(10)
         || '          FROM DM_MST_ITEM_SINGLE_V) K' || CHR(10)));
        END IF;
        /* end */

        /* DEPT NAME START */
        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '     , SCM_MST_SITE D' || CHR(10)
         || '     , SCM_MST_SITE_ITEM E' || CHR(10)
         || '     , SCM_MST_SSO_USER_INFO F' || CHR(10)
         || '     , SCM_MST_SSO_DEPT_INFO G' || CHR(10)
         || ' WHERE CASE WHEN A.DIVISION_ID = ''' || V_DIV_ENERGY || ''' THEN A.ITEM_ID ELSE NULL END = EG.ITEM_ID(+)' || CHR(10)
         || '   AND A.PROJECT_CODE = B.PROJECT_CODE(+)' || CHR(10)));

        IF P_EE_YN = 'N' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB('   AND A.DIVISION_ID = B.DIVISION_ID(+)' || CHR(10)));
        ELSE
            DBMS_LOB.APPEND(O_SQL, TO_CLOB('   AND A.ORIGIN_TO_DIVISION_ID = B.DIVISION_ID(+)' || CHR(10)));
        END IF;

        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '   AND B.NUMS(+) = 1' || CHR(10)
         || '   AND A.ITEM_ID = C.ITEM_ID(+)' || CHR(10)));

        IF P_EE_YN = 'N' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB('   AND A.DIVISION_ID = C.DIVISION_ID(+)' || CHR(10)));
        ELSE
            DBMS_LOB.APPEND(O_SQL, TO_CLOB('   AND A.ORIGIN_TO_DIVISION_ID = C.DIVISION_ID(+)' || CHR(10)));
        END IF;

        DBMS_LOB.APPEND(O_SQL, TO_CLOB('   AND C.NUMS(+) = 1' || CHR(10)));

        IF P_DIVISION_ID = '40' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '   AND A.ITEM_ID     = K.ITEM_ID(+)' || CHR(10)
         || '   AND A.DIVISION_ID = K.DIVISION_ID(+)' || CHR(10)));
        END IF;

        IF P_EE_YN = 'N' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '   AND D.DIVISION_ID(+) = A.DIVISION_ID' || CHR(10)
         || '   AND D.SCM_SITE_ID(+) = A.TO_SITE' || CHR(10)));
        ELSE
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '   AND D.DIVISION_ID(+) = A.ORIGIN_TO_DIVISION_ID' || CHR(10)
         || '   AND D.SCM_SITE_ID(+) = A.TO_SITE2' || CHR(10)));
        END IF;

        DBMS_LOB.APPEND(O_SQL, TO_CLOB('   AND D.VALID_YN(+) = ''Y''' || CHR(10)));

        IF P_EE_YN = 'N' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '   AND E.DIVISION_ID(+) = A.DIVISION_ID' || CHR(10)
         || '   AND E.SCM_SITE_ID(+) = A.TO_SITE' || CHR(10)));
        ELSE
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '   AND E.DIVISION_ID(+) = A.ORIGIN_TO_DIVISION_ID' || CHR(10)
         || '   AND E.SCM_SITE_ID(+) = A.TO_SITE2' || CHR(10)));
        END IF;

        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            '   AND E.PROJECT_CODE(+) = A.PROJECT_CODE' || CHR(10)
         || '   AND E.ITEM_ID(+)      = A.ITEM_ID' || CHR(10)
         || '   AND E.VALID_YN(+)     = ''Y''' || CHR(10)
         || '   AND SUBSTR(E.OWNER, 1, CASE WHEN INSTR(E.OWNER, '','') = 0 THEN LENGTH(E.OWNER) ELSE INSTR(E.OWNER, '','') - 1 END) = F.USER_ID(+)' || CHR(10)
         /* 20241113 E20241105-000454 : 소형외 사업부도 소형과 동일하게 Site 의 부서 대신 Site Itme의 Owner 부서 기준으로 표시 */
         || '   AND F.DEPT_ID = G.DEPT_ID(+)' || CHR(10)));

        IF P_TEAM_ID IS NOT NULL AND UPPER(TRIM(P_TEAM_ID)) <> 'ALL' THEN
            DBMS_LOB.APPEND(O_SQL, TO_CLOB(FN_SCM_GET_WHERE_SQL('G.DEPT_ID', 'IN', P_TEAM_ID) || CHR(10)));
        END IF;

        DBMS_LOB.APPEND(O_SQL, TO_CLOB(
            ' ORDER BY A.DIVISION_ID' || CHR(10)
         || '        , A.BIZ_TYPE' || CHR(10)
         || '        , A.ITEM_ID' || CHR(10)
         || '        , A.TO_SITE' || CHR(10)
         || '        , A.PROJECT_CODE' || CHR(10)
         || '        , A.INCOTERMS' || CHR(10)
         || '        , A.FROM_SITE' || CHR(10)
         || '        , A.BOD_ID' || CHR(10)
         || '        , A.MEASURE_ORDER_NO' || CHR(10)));

    END P_MAKE_OUTER_SELECT;


    /* ==============================================================================================
       SCP0009_GET_SHIPMENT_PLAN_FG
       ============================================================================================== */
    PROCEDURE P_SCP0009_GET_SHIPMENT_PLAN_FG
    (
        --CREATE PROCEDURE [dbo].[SCP0009_GET_SHIPMENT_PLAN_FG]
        P_FROM_YYYYMMDD         IN  VARCHAR2,
        P_TO_YYYYMMDD           IN  VARCHAR2,
        P_DIVISION_ID           IN  VARCHAR2,
        P_BIZ_TYPE              IN  VARCHAR2,
        P_PROJECT_CODE          IN  VARCHAR2,
        P_ITEM_ID               IN  VARCHAR2,
        P_ELECTYPE              IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_PLAN_TYPE             IN  VARCHAR2,
        P_SEQ                   IN  VARCHAR2,
        P_FROMSITE              IN  VARCHAR2,
        P_TEAM_ID               IN  VARCHAR2,
        P_TOSITE                IN  VARCHAR2,
        P_BUCKET                IN  VARCHAR2,    -- 2021.10.05 : UI 속도 개선 (bucket 별 컬럼 설정 변경하여 조회되도록 수정 함)
        P_TO_PERIOD             IN  VARCHAR2,    -- 2021.10.05 : UI 속도 개선 (bucket 별 컬럼 설정 변경하여 조회되도록 수정 함)
        P_CHK_ALL               IN  VARCHAR2,
        P_PROGRAM_ID            IN  VARCHAR2 DEFAULT 'SCP0009',
        P_SHEET_NAME            IN  VARCHAR2 DEFAULT 'Shipment Plan FG',
        P_USER_ID               IN  VARCHAR2,
        P_DEBUG_MODE            IN  VARCHAR2 DEFAULT 'F',
        O_RC1                   OUT SYS_REFCURSOR,
        O_RC2                   OUT SYS_REFCURSOR,
        O_RC3                   OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : SCP0009_GET_SHIPMENT_PLAN_FG
 * Description  : Shipment Plan 조회
 * Program History
 
 *===================================================================================================
 * Date         In Charge                 Description
 *===================================================================================================
 * 2018/01/29   byunghunjung              Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018/05/21   byunghunjung              sold to , ship to, project name 컬럼 제거
 * 2018/05/21   KYH                       plan type = PR일때 수정못하도록 수정
 * 2018/05/22   byunghunjung              order by 순서 변경
 * 2018/05/25   KYH                       FIX 조회 추가
 * 2018/05/31   KYH                       메시지 511오류로 nemeric(10,2)로 수량 컬럼 convert (+ 1년조회시 년도가 다른 같은 월 조회시 sum이 표시되는 문제 건 수정)
 * 2018/06/12   YHW                       메인시트 조회항목 추가
 * 2018/06/19   YHW                       데이터 조회쿼리 수정(성능관련)
 * 2018/06/19   YHW                       itemType 조회 수정
 * 2018/06/25   YHW                       성능개선(디버그모드 해제)
 * 2018/07/09   KYH                       신규 컬럼 추가 조회. (ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE)
 * 2018/08/13   YHW                       #TblDynamicPivot_SCP0009_02 measure_order_no 데이터 타입 INT로 변경
 * 2018/08/14   YHW                       PROJECT CODE 문제로 안나오는 오류 수정(조인조건)
 * 2018/08/22   YHW                       TEAM, OWNER 조회 수정
 * 2018/09/14   ygkim                     속도 개선(함수 제거)
 * 2018/11/30   YHW                       SHIP FROZEN 일수 조정
 * 2019/03/08   YHW                       [CSR:]실적 쿼리오류 수정
 * 2019/05/15   YHW                       [CSR ID:3992947] 사용자 PC환경에 따른 SHIP FROZEN 구간 미지정 현상 사전조치(Shipment Plan FG, SEMI)
 * 2019/10/21   YHW                       오류수정 - 출하실적 조회 시 "삭제"수량 제외 r.EXFACTORY_STATUS IN ('D20','D30','D40')
 * 2020/03/12   YHW                       긴급수정 - Ship Frozen 전일기준->플랜일자 기준으로 변경
 * 2020/05/08   YHW                       C20200407-000231 SHIPMENT PLAN FG상의 PJT OWNER 항목 변경의 건
 * 2021/02/25   PJG                       Shipment plan semi에서 From site 추가
 * 2021/03/24   PJG                       EXTRA_SPEC 컬럼 추가
 * 2021/04/28   PJG                       Team 파라미터 추가
 * 2021.07.12   lwy                       PJ20209643 LGES Digital SCM Level.3 달성을 위한 개선 (Phase.2) - 계획 이 없을경우 실적 조회 안되는 현상 개선
 * 2021.07.22   lwy                       PJ20209643 LGES Digital SCM Level.3 달성을 위한 개선 (Phase.2) - SCP_ANL_SHIPMENT_PLAN_FG / HIST_SCP_ANL_SHIPMENT_PLAN_FG 분리작업
                                                                                                       - 계획구간 / 실적구간 조회 분리
 * 2021/07/07   khj79                     [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.2) - BOD 2단계 개발 : FROM,TO 추가 , scp_mst_bod_v=> scp_mst_bod_n_v
 * 2021/10/05   khj79                     [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - UI 속도 개선 (bucket 별 컬럼 설정 변경하여 조회되도록 수정 함)
 * 2021.11.02   LWY                       [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - 실적 조회 관련 from site / to site 조회 안되는 현상 수정
 * 2021.12.02   LWY                       [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - 실적 조회 관련 measure join 조건 추가
 * 2021.11.24   khj79                     [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - @p_chk_all 추가 ( 체크 시 bucket='daily' 조회)
 * 2022.01.11   khj79                     [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 : 소형 OSP Pack Item 처리
 * 2022.03.16   LWY                       [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 : 과거 실적구간 TO_SITE 수정 - RESULT_ERP_C_EXIST 에 To_scm_SitE_id 를 TO_SITE로 처리
 * 2022.05.13   LSC                       PJ20216891 Digital SCM 3 Level 가속화를 위한 개선 : GM JV 추가
 * 2022.05.13   LSC                       PJ20216891 Digital SCM 3 Level 가속화를 위한 개선 : GM JV 추가
 * 2022.06.09   LWY                       [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - Packer의 경우(outsourcing :Y) 과거구간에 SCS 출하실적을 표시하도록 변경
 * 2022.06.28   jahn1501                  PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - BOD L/T History 변경 (SCP_MST_BOD_N_V -> SCP_ANL_BOD_N_V_PLAN_H)
 * 2022-07-18   jahn1501                  PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 컬럼추가 (product_group, cell_model, cell_pack_count, application, min_capacity, soldto_customer, model_spec, model_version, spec_version) 
 * 2022-08-11   LWY                       PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 실적 : PLAN_SSP 의 qty > 0 조건 주석처리
 * 2022-08-19   LWY                       PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 사외실적 수정 : ConfirmID 없는것도 실적 보여주도록.
 * 2023.01.02   lwy                       PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 조회기준 변경(main / hist) - 당주,전주(main) / 당주,전주 이전(hist) 
 * 2023.04.10   vadabi3                   PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제  - E20230405-001043 [ESS영업관리팀] Shipment Plan FG창 Measure 추가 요청의 건
                                                                                          - DIV = 82 만 적용
 * 2023.04.10   LWY                       PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 이행 - DIVISION_ID 공통화 작업(div_commonization)
 * 2023.06.23   KJJ                       PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 이행 - Like 검색기능
 * 2023.08.24   vadabi3                   PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 이행 - 82주 조회 개선
 * 2024-01-08   chaan                     PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - UI성능개선 - 조회조건 속도 개선
 * 2024-01-19   chaan           V1.1.1    PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - UI성능개선 - 조회조건 속도 개선 - 2차 튜닝
 * 2024-03-05   chaan           V1.1.2    PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - UI성능개선 - 실적포함 조회시 속도 지연 개선
 * 2024.06.27   ksg                       E20240612-001030 Shipment plan FG 실적조회 시 confirm_id 참조하는 데이터 변경 (from_site, item_id →from_site only)
 *                                           선적계획 실적구간 조회 시 confirm_id 를 [SSP_ANL_SHIP_CONFIRM]에 조인하여 from_site_ID와 item_id 를 업데이트해서 적용하는데,
 *                                           조인해서 가져오는 값을 from_site_id 만 가져오고, item_id 는 기존에 있는 값을 사용하여 출하실적으로 적용
 * 2024.11.13   KSG                       E20241105-000454 Shipment plan FG 팀정보 기준 변경 요청 : 소형외 사업부도 소형과 동일하게 Site 의 부서 대신 Site Itme의 Owner 부서 기준으로 표시
 * 2025.03.04   mrchois                   PJ20249548R  LGES SCP역량 강화를 위한 기준정보PSI엔진 기능개선 - measure 세팅시 사용자가 선택한 모든 MEASRUE 를 추가 / 삭제 가능하며 정렬한 순서가 화면에 보여지도록 수정 요청 필요 (E20250226-000749)
 * 2026.02-23   YMH						  20260223 YMH UI 조회 안되는 이슈로 긴급반영
 * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
--------------------------------------------------------------------------------------------------------------------------------------------------------------------------
 EXEC SCP0009_GET_SHIPMENT_PLAN_FG 
 @p_from_yyyymmdd='20230403'
 , @p_to_yyyymmdd='20240331'
 , @p_division_id='81'
 , @p_biz_type='A'
 , @p_project_code=''
 , @p_item_id=''
 , @p_electype=''
 , @p_plan_start_yyyymmdd='20230410'
 , @p_plan_type='BP'
 , @p_seq='1'
 , @p_fromsite=''
 , @p_team_id=''
 , @p_tosite=''
 , @p_bucket='WEEKLY'
 , @p_to_period='20240331'
 , @p_chk_all='N'
 , @p_program_id='SCP0009'
 , @p_sheet_name='Shipment Plan FG'
 , @p_user_id='vadabi3'
 , @debug_mode='F'

 */
        V_CNT_USR_MEASURE       PLS_INTEGER := 0;
        V_FROM_YYYYMMDD         VARCHAR2(8 CHAR);
        V_TO_YYYYMMDD           VARCHAR2(8 CHAR);
        V_FROM_RESULT           VARCHAR2(8 CHAR);
        V_TO_RESULT             VARCHAR2(8 CHAR);
        V_MIN_YYYYMMDD          VARCHAR2(8 CHAR);    /* 2021/07/21 */
        V_RSLT_FLAG             VARCHAR2(1 CHAR) := 'Y';   /* 2021/07/21 */
        V_DIV_ENERGY            VARCHAR2(30 CHAR) := '82';
        V_BUCKET                VARCHAR2(10 CHAR) := P_BUCKET;
        V_EE_YN                 VARCHAR2(1 CHAR);
        V_SHIP_PLAN_ORDER_NO    NUMBER;
        V_QRY_SUM               CLOB;
        V_SQL                   CLOB;
        V_PARA                  VARCHAR2(4000 CHAR);
        V_ITEM_ALL              VARCHAR2(1 CHAR) := 'Y';
        V_ITEM_TAB              T_STR_TAB        := T_STR_TAB();
        V_PIVOT_IN              CLOB;
        V_QRY_PVT               CLOB;
        V_PIVOT_IN_D            CLOB;  --  2026.12.08 AJS
        V_PIVOT_IN_W            CLOB;  --  2026.12.08 AJS
        V_PIVOT_IN_M            CLOB;  --  2026.12.08 AJS
    BEGIN


        V_PARA := 'P_FROM_YYYYMMDD=' || P_FROM_YYYYMMDD || ', P_TO_YYYYMMDD=' || P_TO_YYYYMMDD
               || ', P_DIVISION_ID=' || P_DIVISION_ID || ', P_BIZ_TYPE=' || P_BIZ_TYPE
               || ', P_PLAN_START_YYYYMMDD=' || P_PLAN_START_YYYYMMDD || ', P_PLAN_TYPE=' || P_PLAN_TYPE
               || ', P_SEQ=' || P_SEQ || ', P_BUCKET=' || P_BUCKET || ', P_USER_ID=' || P_USER_ID;

        DELETE
          FROM GT_SCP0009_MEASURE;
        DELETE
          FROM GT_SCP0009_STD;
        DELETE
          FROM GT_SCP0009_BOD_PLAN_H;
        DELETE
          FROM GT_SCP0009_FG_VALUE;
        --  2026.12.07 AJS (START)
        DELETE
          FROM GT_SCP0009_FG_RAW;
        --  2026.12.07 AJS (END)
        DELETE
          FROM GT_SCP0009_ADD_MEASURE;
        DELETE
          FROM GT_SCP0009_PLAN;
        DELETE
          FROM GT_SCP0009_ERP_C_EXIST;
        DELETE
          FROM GT_SCP0009_ERP_C_NON;
        DELETE
          FROM GT_SCP0009_PLAN_SSP;
        DELETE
          FROM GT_SCP0009_RSLT_TMP;
        DELETE
          FROM GT_SCP0009_RSLT;
        DELETE
          FROM GT_SCP0009_FNL_RSLT_PLAN;

        V_EE_YN := F_IS_EE_DIVISION(P_DIVISION_ID);

        IF P_ITEM_ID IS NOT NULL AND UPPER(TRIM(P_ITEM_ID)) <> 'ALL' THEN
            V_ITEM_ALL := 'N';
            SELECT COLUMN_VALUE BULK COLLECT
              INTO V_ITEM_TAB
              FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_ITEM_ID, ''));
        END IF;

        --DECLARE @p_from_yyyymmdd		NVARCHAR(8)		= N'20240101';
        --DECLARE @p_to_yyyymmdd			NVARCHAR(8)		= N'20250223';
        --DECLARE @p_division_id			NVARCHAR(10)	= N'40';
        --DECLARE @p_biz_type				NVARCHAR(10)	= N'P';
        --DECLARE @p_project_code			NVARCHAR(max)	= N'';
        --DECLARE @p_item_id				NVARCHAR(max)	= N'';
        --DECLARE @p_electype				NVARCHAR(30)	= N'';
        --DECLARE @p_plan_start_yyyymmdd	NVARCHAR(8)		= N'20240226';
        --DECLARE @p_plan_type			NVARCHAR(50)	= N'MA';
        --DECLARE @p_seq					NVARCHAR(50)	= N'1';
        --DECLARE @p_fromsite				NVARCHAR(MAX)	= N'';
        --DECLARE @p_team_id				NVARCHAR(MAX)	= N'';
        --DECLARE @p_tosite				NVARCHAR(MAX)	= N'';
        --DECLARE @p_bucket				NVARCHAR(30)	= N'DAILY';
        --   DECLARE @p_to_period			NVARCHAR(8)		= N'20250223';
        --DECLARE @p_chk_all				NVARCHAR(1)		= N'N';
        --DECLARE @p_program_id			NVARCHAR(30)	= N'SCP0009';
        --DECLARE @p_sheet_name			NVARCHAR(30)	= N'Shipment Plan FG';
        --DECLARE @p_user_id				NVARCHAR(30)	= N'iamarock';
        --DECLARE @debug_mode				NVARCHAR(1)		= N'F';
        SELECT COUNT(*)
          INTO V_CNT_USR_MEASURE
          FROM SCM_MST_TITLESET_USER
         WHERE 1          = 1
           AND PROGRAM_ID = P_PROGRAM_ID
           AND SHEET_NAME = P_SHEET_NAME
           AND USER_ID    = P_USER_ID;

        SELECT MAX(BASIS_START_DATE)
          INTO V_FROM_YYYYMMDD
          FROM SCM_SYS_CALENDAR_M
         WHERE 1              = 1
           AND BASIS_YYYYMMDD = P_PLAN_START_YYYYMMDD;

        SELECT MAX(BASIS_START_DATE)
          INTO V_FROM_RESULT
          FROM SCM_SYS_CALENDAR_M
         WHERE 1              = 1
           AND BASIS_YYYYMMDD = P_FROM_YYYYMMDD;

        SELECT MAX(BASIS_START_DATE)
          INTO V_TO_RESULT
          FROM SCM_SYS_CALENDAR_M
         WHERE 1              = 1
           AND BASIS_YYYYMMDD = P_TO_YYYYMMDD;

        IF NVL(V_FROM_YYYYMMDD, ' ') > NVL(V_FROM_RESULT, ' ') THEN
            /* 실적 보여줌 */
            V_TO_YYYYMMDD := P_TO_YYYYMMDD;
            V_TO_RESULT   := V_FROM_YYYYMMDD;
        ELSIF NVL(V_FROM_YYYYMMDD, ' ') <= NVL(V_FROM_RESULT, ' ') THEN
            /* 실적 없음 */
            V_RSLT_FLAG   := 'N';   /* 2021/07/21 // 계획만 조회 */
            V_TO_YYYYMMDD := P_TO_YYYYMMDD;
            V_FROM_RESULT := TO_CHAR(ADD_MONTHS(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'),  6), 'YYYYMMDD');
            V_TO_RESULT   := TO_CHAR(ADD_MONTHS(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'), -6), 'YYYYMMDD');
        ELSIF NVL(V_FROM_YYYYMMDD, ' ') > NVL(V_TO_RESULT, ' ') THEN
            V_FROM_YYYYMMDD := TO_CHAR(ADD_MONTHS(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'), -6), 'YYYYMMDD');
            V_TO_YYYYMMDD   := TO_CHAR(ADD_MONTHS(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'), -6), 'YYYYMMDD');
            V_FROM_RESULT   := P_FROM_YYYYMMDD;
            V_TO_RESULT     := P_TO_YYYYMMDD;
        ELSIF NVL(V_FROM_YYYYMMDD, ' ') = NVL(V_TO_RESULT, ' ') THEN
            V_TO_YYYYMMDD := V_FROM_YYYYMMDD;
            V_FROM_RESULT := P_FROM_YYYYMMDD;
            V_TO_RESULT   := P_TO_YYYYMMDD;
        END IF;

        /* 2021.11.24 : 체크 시 bucket='daily' 조회 */
        -- 2021.11.24 : 체크 시 bucket='daily' 조회
        IF P_CHK_ALL = 'Y' THEN
            V_BUCKET := 'DAILY';
        -- ##############################################################################
        -- MEASURE 정보 생성
        -- ##############################################################################
        END IF;

        /********************************************************************************
        * 임시테이블만들기 - Header 부분
        ********************************************************************************/

        /* ##############################################################################
           MEASURE 정보 생성
           ############################################################################## */
        INSERT
          INTO GT_SCP0009_MEASURE
             ( COLUMN_NAME
             , COLUMN_LABEL_NAME
             , MEASURE_ORDER_NO)
        SELECT A.COLUMN_NAME
             , A.COLUMN_LABEL_NAME
             , NVL(B.SORT_ORDER_NO, A.SORT_ORDER_NO) AS MEASURE_ORDER_NO
          FROM SCM_MST_SHEET_MEASURE A
             , SCM_MST_TITLESET_USER B
         WHERE A.PROGRAM_ID  = B.PROGRAM_ID(+)
           AND A.SHEET_NAME  = B.SHEET_NAME(+)
           AND A.COLUMN_NAME = B.COLUMN_NAME(+)
           AND B.PROGRAM_ID(+) = P_PROGRAM_ID
           AND B.SHEET_NAME(+) = P_SHEET_NAME
           AND B.USER_ID(+) = P_USER_ID
           AND A.PROGRAM_ID  = P_PROGRAM_ID
           AND A.SHEET_NAME  = P_SHEET_NAME
           AND A.VALID_YN    = 'Y'
           AND (V_CNT_USR_MEASURE = 0 OR B.COLUMN_NAME IS NOT NULL);

        /* ##############################################################################
           기준 정보 생성 - 0 값 포함 조회 한다.
           ############################################################################## */
        /* 2023.01.02
           SELECT @v_min_yyyymmdd = MIN_YYYYMMDD FROM [dbo].[FN_GET_SCP_PLAN_MIN_DATE](...); */
        /* previous monday
           AS-IS : replace(convert(char(10), dateadd(d, datepart(dw, GETDATE()) * -1 - 5, GETDATE()), 120), '-', '') */
        -- ##############################################################################
        -- 기준 정보 생성
        -- 0 값 포함 조회 한다.
        -- ##############################################################################   
        --,MEASURE_ORDER_NO			NVARCHAR(128)
        --정렬한 순서가 화면에 보여지도록 수정 (2025-03-04 mrchois E20250226-000749)
        -- 2023.01.02
        --SELECT @v_min_yyyymmdd = MIN_YYYYMMDD FROM [dbo].[FN_GET_SCP_PLAN_MIN_DATE](@p_program_id, @p_division_id, @p_plan_type, @p_biz_type, @p_seq);
        V_MIN_YYYYMMDD := TO_CHAR(TRUNC(SYSDATE) - (MOD(TRUNC(SYSDATE) - DATE '1900-01-07', 7) + 1) - 5, 'YYYYMMDD');    -- previous monday

        /* 20260223 YMH UI 조회 안되는 이슈로 긴급반영 */
        --TESTING BEGIN!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        INSERT
          INTO GT_SCP0009_BOD_PLAN_H
             ( DIVISION_ID
             , PLAN_NAME
             , PLAN_TYPE
             , PLAN_SEQ
             , ORG_DIVISION_ID
             , BOD_ID
             , FROM_SITE
             , TO_SITE
             , INCOTERMS
             , TRANSPORT_MODE
             , LT_TOTAL
             , FROM_YYYYMMDD
             , TO_YYYYMMDD)
        SELECT DIVISION_ID
             , PLAN_NAME
             , PLAN_TYPE
             , PLAN_SEQ
             , ORG_DIVISION_ID
             , BOD_ID
             , FROM_SITE
             , TO_SITE
             , INCOTERMS
             , TRANSPORT_MODE
             , LT_TOTAL
             , FROM_YYYYMMDD
             , TO_YYYYMMDD
          FROM SCP_ANL_BOD_N_V_PLAN_H
         WHERE 1           = 1
           AND PLAN_NAME   = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE   = P_PLAN_TYPE
           AND PLAN_SEQ    = TO_NUMBER(P_SEQ)
           AND DIVISION_ID = P_DIVISION_ID;

--      DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_BOD_PLAN_H', NO_INVALIDATE => FALSE);  --  2026.12.08 AJS

        /* Dynamic Query 로 변경해 보았으나 속도 문제로 IF/ELSE 로 분기 */
        --TESTING : OK
        --select * from #TMPSCP0009_RESULT_TEMP;return;
        --TESTING END!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        IF P_PLAN_START_YYYYMMDD >= V_MIN_YYYYMMDD THEN

            /*		LEFT JOIN SCP_MST_BOD_N_V C 
			  ON ( CASE WHEN @P_DIVISION_ID IN ('EE','EE_UC') THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END )= C.DIVISION_ID 
			  AND  A.BOD_ID = C.BOD_ID 
			  AND A.FROM_SITE = C.FROM_SITE*/
            --TESTING!!!			 LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H C WITH(NOLOCK)
            --  2026.12.07 AJS (START)
            INSERT
              INTO GT_SCP0009_FG_RAW
                 ( STD_YN
                 , YYYYMMDD
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , FROM_SITE
                 , INCOTERMS
                 , BOD_ID
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , QTY)
            SELECT MAX(IA.STD_YN) AS STD_YN
                 , CASE WHEN IA.VALUE_YN = 'Y' THEN IA.YYYYMMDD END AS YYYYMMDD
                 , IA.DIVISION_ID
                 , IA.BIZ_TYPE
                 , IA.PROJECT_CODE
                 , IA.ITEM_ID
                 , IA.TO_SITE
                 , IA.FROM_SITE
                 , IA.INCOTERMS
                 , IA.BOD_ID
                 , IA.MEASURE
                 , IA.ORIGIN_FROM_DIVISION_ID
                 , IA.ORIGIN_TO_DIVISION_ID
                 , IA.ELECTRODE_TYPE
                 , MAX(CASE WHEN IA.VALUE_YN = 'Y' THEN IA.QTY END) AS QTY
              FROM (SELECT /*+ NO_MERGE FULL(XA) NO_EXPAND */ XA.DIVISION_ID
                         , XA.BIZ_TYPE
                         , XA.PROJECT_CODE
                         , XA.ITEM_ID
                         , XA.TO_SITE
                         , XA.FROM_SITE
                         , XA.INCOTERMS
                         , XA.BOD_ID
                         , XA.MEASURE
                         , XA.ORIGIN_FROM_DIVISION_ID
                         , XA.ORIGIN_TO_DIVISION_ID
                         , XA.ELECTRODE_TYPE
                         , XA.YYYYMMDD
                         , XA.QTY
                         , CASE WHEN XA.YYYYMMDD >= V_FROM_YYYYMMDD
                                 AND XA.YYYYMMDD <= V_TO_YYYYMMDD
                                 AND (P_PROJECT_CODE IS NULL OR UPPER(TRIM(P_PROJECT_CODE)) = 'ALL' OR UPPER(XA.PROJECT_CODE) IN (SELECT UPPER(COLUMN_VALUE)
                                                                                                                                     FROM TABLE(STRING_SPLIT(P_PROJECT_CODE, ','))))
                                 AND (V_ITEM_ALL = 'Y' OR XA.ITEM_ID IN (SELECT COLUMN_VALUE
                                                                           FROM TABLE(V_ITEM_TAB)))
                                 AND (P_FROMSITE IS NULL OR UPPER(TRIM(P_FROMSITE)) = 'ALL' OR XA.FROM_SITE IN (SELECT COLUMN_VALUE
                                                                                                                  FROM TABLE(STRING_SPLIT(P_FROMSITE, ','))))
                                 AND (P_TOSITE IS NULL OR UPPER(TRIM(P_TOSITE)) = 'ALL' OR XA.TO_SITE IN (SELECT COLUMN_VALUE
                                                                                                            FROM TABLE(STRING_SPLIT(P_TOSITE, ','))))
                                 AND (P_ELECTYPE IS NULL OR UPPER(TRIM(P_ELECTYPE)) = 'ALL' OR XA.ELECTRODE_TYPE IN (SELECT COLUMN_VALUE
                                                                                                                       FROM TABLE(STRING_SPLIT(P_ELECTYPE, ','))))
                                THEN 'Y'
                           END AS STD_YN
                         , CASE WHEN XA.YYYYMMDD >= P_FROM_YYYYMMDD
                                 AND XA.YYYYMMDD <= P_TO_YYYYMMDD
                                 AND XA.QTY      <> 0
                                THEN 'Y'
                           END AS VALUE_YN
                      FROM SCP_ANL_SHIPMENT_PLAN_FG XA
                     WHERE XA.DIVISION_ID              = P_DIVISION_ID
                       AND XA.BIZ_TYPE                 = P_BIZ_TYPE
                       AND XA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                       AND XA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                       AND XA.PLAN_TYPE                = P_PLAN_TYPE
                       AND XA.SEQ                      = TO_NUMBER(P_SEQ)
                       AND (   (    XA.YYYYMMDD >= V_FROM_YYYYMMDD
                                AND XA.YYYYMMDD <= V_TO_YYYYMMDD)
                            OR (    XA.YYYYMMDD >= P_FROM_YYYYMMDD
                                AND XA.YYYYMMDD <= P_TO_YYYYMMDD
                                AND XA.QTY      <> 0))) IA
             GROUP BY CASE WHEN IA.VALUE_YN = 'Y' THEN IA.YYYYMMDD END
                    , IA.DIVISION_ID
                    , IA.BIZ_TYPE
                    , IA.PROJECT_CODE
                    , IA.ITEM_ID
                    , IA.TO_SITE
                    , IA.FROM_SITE
                    , IA.INCOTERMS
                    , IA.BOD_ID
                    , IA.MEASURE
                    , IA.ORIGIN_FROM_DIVISION_ID
                    , IA.ORIGIN_TO_DIVISION_ID
                    , IA.ELECTRODE_TYPE;
            --  2026.12.07 AJS (END)

            INSERT
              INTO GT_SCP0009_STD
                 ( DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , FROM_SITE
                 , INCOTERMS
                 , BOD_ID
                 , MEASURE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , TRANSPORT_MODE
                 , LT_DAY
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ)
            SELECT DISTINCT A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.TO_SITE
                 , A.FROM_SITE
                 , A.INCOTERMS
                 , A.BOD_ID
                 , A.MEASURE
                 , B.COLUMN_LABEL_NAME AS MEASURE_LABEL
                 , B.MEASURE_ORDER_NO AS MEASURE_ORDER_NO
                 , C.TRANSPORT_MODE
                 , C.LT_TOTAL AS LT_DAY
                 , NVL(NULLIF(RTRIM(A.ORIGIN_FROM_DIVISION_ID), ''), '/') AS ORIGIN_FROM_DIVISION_ID
                 , NVL(A.ORIGIN_TO_DIVISION_ID, '-') AS ORIGIN_TO_DIVISION_ID
                 , NVL(NULLIF(RTRIM(A.ELECTRODE_TYPE), ''), '/') AS ELECTRODE_TYPE
                 , P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE AS PLAN_TYPE
                 , P_SEQ AS SEQ
            --  2026.12.07 AJS (START)
--                   WHERE 1 = 1
/* /* BOD 2단계 개발 : FROM , TO 로 변경 */
/* BOD 2단계 개발 : FROM , TO 로 변경 */
              FROM (SELECT DISTINCT XA.DIVISION_ID
                         , XA.BIZ_TYPE
                         , XA.PROJECT_CODE
                         , XA.ITEM_ID
                         , XA.TO_SITE
                         , XA.FROM_SITE
                         , XA.INCOTERMS
                         , XA.BOD_ID
                         , XA.MEASURE
                         , XA.ORIGIN_FROM_DIVISION_ID
                         , XA.ORIGIN_TO_DIVISION_ID
                         , XA.ELECTRODE_TYPE
                      FROM GT_SCP0009_FG_RAW XA
                     WHERE XA.STD_YN = 'Y') A
            --  2026.12.07 AJS (END)
                 , GT_SCP0009_MEASURE B
                 , GT_SCP0009_BOD_PLAN_H C
             WHERE A.MEASURE = B.COLUMN_NAME --TESTING!!!
                   /* BOD 2단계 개발 : VIEW 수정 */
               AND A.DIVISION_ID = C.DIVISION_ID(+)
               AND A.BOD_ID      = C.BOD_ID(+)
               AND A.FROM_SITE   = C.FROM_SITE(+)
               AND C.PLAN_SEQ(+) = TO_NUMBER(P_SEQ)
               AND C.PLAN_TYPE(+) = P_PLAN_TYPE
               AND C.PLAN_NAME(+) = P_PLAN_START_YYYYMMDD;

        ELSIF P_PLAN_START_YYYYMMDD < V_MIN_YYYYMMDD THEN

            INSERT
              INTO GT_SCP0009_STD
                 ( DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , FROM_SITE
                 , INCOTERMS
                 , BOD_ID
                 , MEASURE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , TRANSPORT_MODE
                 , LT_DAY
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ)
            SELECT DISTINCT A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.TO_SITE
                 , A.FROM_SITE
                 , A.INCOTERMS
                 , A.BOD_ID
                 , A.MEASURE
                 , B.COLUMN_LABEL_NAME AS MEASURE_LABEL
                 , B.MEASURE_ORDER_NO AS MEASURE_ORDER_NO
                 , C.TRANSPORT_MODE
                 , C.LT_TOTAL AS LT_DAY
                 , NVL(NULLIF(RTRIM(A.ORIGIN_FROM_DIVISION_ID), ''), '/') AS ORIGIN_FROM_DIVISION_ID
                 , NVL(A.ORIGIN_TO_DIVISION_ID, '-') AS ORIGIN_TO_DIVISION_ID
                 , NVL(NULLIF(RTRIM(A.ELECTRODE_TYPE), ''), '/') AS ELECTRODE_TYPE
                 , P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE AS PLAN_TYPE
                 , P_SEQ AS SEQ
              FROM (SELECT DISTINCT IA.DIVISION_ID
                         , IA.BIZ_TYPE
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.TO_SITE
                         , IA.FROM_SITE
                         , IA.INCOTERMS
                         , IA.BOD_ID
                         , IA.MEASURE
                         , IA.ORIGIN_FROM_DIVISION_ID
                         , IA.ORIGIN_TO_DIVISION_ID
                         , IA.ELECTRODE_TYPE
                      FROM HIST_SCP_ANL_SHIPMENT_PLAN_FG IA
                     WHERE 1                           = 1
                       AND IA.YYYYMMDD                 = P_PLAN_START_YYYYMMDD
                       AND IA.DIVISION_ID              = P_DIVISION_ID
                       AND IA.BIZ_TYPE                 = P_BIZ_TYPE
                       AND IA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                       AND IA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                       AND IA.PLAN_TYPE                = P_PLAN_TYPE
                       AND IA.SEQ = TO_NUMBER(P_SEQ)
                       AND (P_PROJECT_CODE IS NULL OR UPPER(TRIM(P_PROJECT_CODE)) = 'ALL' OR UPPER(IA.PROJECT_CODE) IN (SELECT UPPER(COLUMN_VALUE)
                                                                                                                          FROM TABLE(STRING_SPLIT(P_PROJECT_CODE, ','))))
                       AND (V_ITEM_ALL = 'Y' OR IA.ITEM_ID IN (SELECT COLUMN_VALUE
                                                                 FROM TABLE(V_ITEM_TAB)))
                       AND (P_FROMSITE IS NULL OR UPPER(TRIM(P_FROMSITE)) = 'ALL' OR IA.FROM_SITE IN (SELECT COLUMN_VALUE
                                                                                                        FROM TABLE(STRING_SPLIT(P_FROMSITE, ','))))
                       AND (P_TOSITE IS NULL OR UPPER(TRIM(P_TOSITE)) = 'ALL' OR IA.TO_SITE IN (SELECT COLUMN_VALUE
                                                                                                  FROM TABLE(STRING_SPLIT(P_TOSITE, ','))))
                       AND (P_ELECTYPE IS NULL OR UPPER(TRIM(P_ELECTYPE)) = 'ALL' OR IA.ELECTRODE_TYPE IN (SELECT COLUMN_VALUE
                                                                                                             FROM TABLE(STRING_SPLIT(P_ELECTYPE, ','))))) A
                 , GT_SCP0009_MEASURE B
                 , GT_SCP0009_BOD_PLAN_H C
             WHERE A.MEASURE     = B.COLUMN_NAME
               AND A.DIVISION_ID = C.DIVISION_ID(+)
               AND A.BOD_ID      = C.BOD_ID(+)
               AND A.FROM_SITE   = C.FROM_SITE(+)
               AND C.PLAN_SEQ(+) = TO_NUMBER(P_SEQ)
               AND C.PLAN_TYPE(+) = P_PLAN_TYPE
               AND C.PLAN_NAME(+) = P_PLAN_START_YYYYMMDD;

        END IF;

--      DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_STD', NO_INVALIDATE => FALSE);  --  2026.12.08 AJS

        /* ##############################################################################
           기준 정보를 기준으로 계획 구간 정보 조회 - 0 값 포함하지 않는다.
           ############################################################################## */
        IF P_PLAN_START_YYYYMMDD >= V_MIN_YYYYMMDD THEN

            --AND (( @p_item_id		IS NULL OR @p_item_id		='') OR A.ITEM_ID			LIKE (SELECT '%' + TOKEN + '%'  FROM DBO.STRING_SPLIT(@p_item_id		, ',')))
            /*		LEFT JOIN SCP_MST_BOD_N_V C 
			  ON ( CASE WHEN @P_DIVISION_ID IN ('EE','EE_UC') THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END )= C.DIVISION_ID 
			  AND  A.BOD_ID = C.BOD_ID 
			  AND A.FROM_SITE = C.FROM_SITE*/
            --TESTING!!!			 LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H C WITH(NOLOCK)
            --TESTING!!!
            -- ##############################################################################
            -- 기준 정보를 기준으로 계획 구간 정보 조회
            -- 0 값 포함하지 않는다.
            -- ##############################################################################
            --JOIN SCP_ANL_SHIPMENT_PLAN_FG F WITH(NOLOCK INDEX(PK_SCP_ANL_SHIPMENT_PLAN_FG))
            -- BOD 2단계 개발 : VIEW 수정
            /*		  LEFT JOIN SCP_MST_BOD_N_V C
			ON ( CASE WHEN @P_DIVISION_ID IN ('EE','EE_UC') THEN F.ORIGIN_FROM_DIVISION_ID ELSE F.DIVISION_ID END )= C.DIVISION_ID 
		   AND F.BOD_ID		= C.BOD_ID 
		   AND F.FROM_SITE	= C.FROM_SITE*/
            --TESTING!!!			 LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H C WITH(NOLOCK)
            --TESTING!!!
            INSERT
              INTO GT_SCP0009_FG_VALUE
                 ( YYYYMMDD
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , FROM_SITE
                 , INCOTERMS
                 , BOD_ID
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , TRANSPORT_MODE
                 , ITEM_VALUE)
            SELECT B.YYYYMMDD
                 , A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.TO_SITE
                 , A.FROM_SITE
                 , A.INCOTERMS
                 , A.BOD_ID
                 , A.MEASURE
                 , NVL(NULLIF(RTRIM(B.ORIGIN_FROM_DIVISION_ID), ''), '/') AS ORIGIN_FROM_DIVISION_ID
                 , NVL(B.ORIGIN_TO_DIVISION_ID, '-') AS ORIGIN_TO_DIVISION_ID
                 , NVL(NULLIF(RTRIM(B.ELECTRODE_TYPE), ''), '/') AS ELECTRODE_TYPE
                 , A.TRANSPORT_MODE
                 , B.QTY AS ITEM_VALUE
              FROM GT_SCP0009_STD A
--               , (SELECT XA.YYYYMMDD  --  2026.11.27 AJS
            --  2026.12.07 AJS (START)
--               , (SELECT /*+ NO_MERGE FULL(XA) */ XA.YYYYMMDD  --  2026.11.27 AJS
                 , (SELECT /*+ NO_MERGE */ XA.YYYYMMDD
                         , XA.DIVISION_ID
                         , P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                         , P_PLAN_TYPE AS PLAN_TYPE
                         , TO_NUMBER(P_SEQ) AS SEQ
                         , XA.BIZ_TYPE
                         , XA.ITEM_ID
                         , XA.PROJECT_CODE
                         , XA.TO_SITE
                         , XA.INCOTERMS
                         , XA.FROM_SITE
                         , XA.BOD_ID
                         , XA.MEASURE
                         , XA.QTY
                         , XA.ORIGIN_FROM_DIVISION_ID
                         , XA.ORIGIN_TO_DIVISION_ID
                         , XA.ELECTRODE_TYPE
                         , SA.TRANSPORT_MODE AS BOD_TRANSPORT_MODE
                      FROM GT_SCP0009_FG_RAW XA
                         , GT_SCP0009_BOD_PLAN_H SA
                     WHERE XA.DIVISION_ID = SA.DIVISION_ID(+)
                       AND XA.BOD_ID      = SA.BOD_ID(+)
                       AND XA.FROM_SITE   = SA.FROM_SITE(+)
                       AND SA.PLAN_SEQ(+)  = TO_NUMBER(P_SEQ)
                       AND SA.PLAN_TYPE(+) = P_PLAN_TYPE
                       AND SA.PLAN_NAME(+) = P_PLAN_START_YYYYMMDD
                       AND XA.YYYYMMDD IS NOT NULL) B
            --  2026.12.07 AJS (END)
             WHERE A.DIVISION_ID         = B.DIVISION_ID
               AND A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD
               AND A.PLAN_TYPE           = B.PLAN_TYPE
               AND TO_NUMBER(A.SEQ) = B.SEQ
               AND A.BIZ_TYPE            = B.BIZ_TYPE
               AND A.ITEM_ID             = B.ITEM_ID
               AND A.PROJECT_CODE        = B.PROJECT_CODE
               AND A.TO_SITE             = B.TO_SITE
               AND A.INCOTERMS           = B.INCOTERMS
               AND A.FROM_SITE           = B.FROM_SITE
               AND A.BOD_ID              = B.BOD_ID
               AND A.MEASURE             = B.MEASURE
               AND NVL(A.TRANSPORT_MODE, '/') = NVL(B.BOD_TRANSPORT_MODE, '/');

        ELSIF P_PLAN_START_YYYYMMDD < V_MIN_YYYYMMDD THEN

            -- BOD 2단계 개발 : VIEW 수정
            /*		  LEFT JOIN SCP_MST_BOD_N_V C 
			ON ( CASE WHEN @P_DIVISION_ID IN ('EE','EE_UC') THEN F.ORIGIN_FROM_DIVISION_ID ELSE F.DIVISION_ID END )= C.DIVISION_ID 
		   AND F.BOD_ID		= C.BOD_ID 
		   AND F.FROM_SITE	= C.FROM_SITE*/
            --TESTING!!!			 LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H C WITH(NOLOCK)
            --TESTING!!!
            -- ##############################################################################
            -- 0값 데이터로 누락된 MEASURE 를 생성한다.
            -- ##############################################################################
            INSERT
              INTO GT_SCP0009_FG_VALUE
                 ( YYYYMMDD
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , FROM_SITE
                 , INCOTERMS
                 , BOD_ID
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , TRANSPORT_MODE
                 , ITEM_VALUE)
            SELECT B.YYYYMMDD
                 , A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.TO_SITE
                 , A.FROM_SITE
                 , A.INCOTERMS
                 , A.BOD_ID
                 , A.MEASURE
                 , NVL(NULLIF(RTRIM(B.ORIGIN_FROM_DIVISION_ID), ''), '/') AS ORIGIN_FROM_DIVISION_ID
                 , NVL(B.ORIGIN_TO_DIVISION_ID, '-') AS ORIGIN_TO_DIVISION_ID
                 , NVL(NULLIF(RTRIM(B.ELECTRODE_TYPE), ''), '/') AS ELECTRODE_TYPE
                 , A.TRANSPORT_MODE
                 , B.QTY AS ITEM_VALUE
              FROM GT_SCP0009_STD A
                 , (SELECT /*+ NO_MERGE INDEX(XA IX01_HIST_SCP_ANL_SHIPMENT_PLAN_FG) */ XA.YYYYMMDD   --  2026.12.07 AJS
                         , XA.DIVISION_ID
                         , XA.PLAN_START_YYYYMMDD
                         , XA.PLAN_TYPE
                         , XA.SEQ
                         , XA.BIZ_TYPE
                         , XA.ITEM_ID
                         , XA.PROJECT_CODE
                         , XA.TO_SITE
                         , XA.INCOTERMS
                         , XA.FROM_SITE
                         , XA.BOD_ID
                         , XA.MEASURE
                         , XA.QTY
                         , XA.ORIGIN_FROM_DIVISION_ID
                         , XA.ORIGIN_TO_DIVISION_ID
                         , XA.ELECTRODE_TYPE
                         , SA.TRANSPORT_MODE AS BOD_TRANSPORT_MODE
                      FROM HIST_SCP_ANL_SHIPMENT_PLAN_FG XA
                         , GT_SCP0009_BOD_PLAN_H SA
                     WHERE XA.DIVISION_ID              = SA.DIVISION_ID(+)
                       AND XA.BOD_ID                   = SA.BOD_ID(+)
                       AND XA.FROM_SITE                = SA.FROM_SITE(+)
                       AND SA.PLAN_SEQ(+) = TO_NUMBER(P_SEQ)
                       AND SA.PLAN_TYPE(+) = P_PLAN_TYPE
                       AND SA.PLAN_NAME(+) = P_PLAN_START_YYYYMMDD
                       AND XA.YYYYMMDD                 >= P_FROM_YYYYMMDD
                       AND XA.YYYYMMDD                 <= P_TO_YYYYMMDD
                       AND XA.DIVISION_ID              = P_DIVISION_ID
                       AND XA.BIZ_TYPE                 = P_BIZ_TYPE
                       AND XA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                       AND XA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                       AND XA.PLAN_TYPE                = P_PLAN_TYPE
                       AND XA.SEQ                      = TO_NUMBER(P_SEQ)
                       AND XA.QTY                      <> 0) B
             WHERE A.DIVISION_ID         = B.DIVISION_ID
               AND A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD
               AND A.PLAN_TYPE           = B.PLAN_TYPE
               AND TO_NUMBER(A.SEQ) = B.SEQ
               AND A.BIZ_TYPE            = B.BIZ_TYPE
               AND A.ITEM_ID             = B.ITEM_ID
               AND A.PROJECT_CODE        = B.PROJECT_CODE
               AND A.TO_SITE             = B.TO_SITE
               AND A.INCOTERMS           = B.INCOTERMS
               AND A.FROM_SITE           = B.FROM_SITE
               AND A.BOD_ID              = B.BOD_ID
               AND A.MEASURE             = B.MEASURE
               AND NVL(A.TRANSPORT_MODE, '/') = NVL(B.BOD_TRANSPORT_MODE, '/');

        END IF;

        /* ##############################################################################
           0값 데이터로 누락된 MEASURE 를 생성한다.
           ############################################################################## */
        INSERT
          INTO GT_SCP0009_ADD_MEASURE
             ( YYYYMMDD
             , DIVISION_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , INCOTERMS
             , MEASURE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , BOD_ID
             , LT_DAY
             , TRANSPORT_MODE
             , MEASURE_LABEL
             , MEASURE_ORDER_NO
             , ITEM_VALUE)
        SELECT NVL(B.YYYYMMDD, V_FROM_YYYYMMDD) AS YYYYMMDD
             , A.DIVISION_ID
             , A.BIZ_TYPE
             , A.PROJECT_CODE
             , A.ITEM_ID
             , A.FROM_SITE
             , A.TO_SITE
             , A.INCOTERMS
             , A.MEASURE
             , A.ORIGIN_FROM_DIVISION_ID
             , A.ORIGIN_TO_DIVISION_ID
             , A.ELECTRODE_TYPE
             , A.BOD_ID
             , A.LT_DAY
             , A.TRANSPORT_MODE
             , A.MEASURE_LABEL
             , A.MEASURE_ORDER_NO
             , NVL(B.ITEM_VALUE, 0) AS ITEM_VALUE
          FROM GT_SCP0009_STD A
             , GT_SCP0009_FG_VALUE B
         WHERE A.DIVISION_ID             = B.DIVISION_ID(+)
           AND A.PROJECT_CODE            = B.PROJECT_CODE(+)
           AND A.ITEM_ID                 = B.ITEM_ID(+)
           AND A.FROM_SITE               = B.FROM_SITE(+)
           AND A.TO_SITE                 = B.TO_SITE(+)
           AND A.MEASURE                 = B.MEASURE(+)
           AND A.ORIGIN_FROM_DIVISION_ID = B.ORIGIN_FROM_DIVISION_ID(+)
           AND A.ORIGIN_TO_DIVISION_ID   = B.ORIGIN_TO_DIVISION_ID(+)
           AND A.ELECTRODE_TYPE          = B.ELECTRODE_TYPE(+)
           AND NVL(A.INCOTERMS, '/') = NVL(B.INCOTERMS(+), '/')
           AND NVL(A.TRANSPORT_MODE, '/') = NVL(B.TRANSPORT_MODE(+), '/')
           AND NVL(A.BOD_ID, '/') = NVL(B.BOD_ID(+), '/');   /* BOD 2단계 개발 : 조건 추가 */

        /* ##############################################################################
           최종 Plan Data 생성
           ############################################################################## */
        -- ##############################################################################
        -- 최종 Plan Data 생성
        -- ##############################################################################
        /*	  LEFT JOIN SCP_MST_BOD_N_V B WITH(NOLOCK)
	    ON A.BOD_ID		= B.BOD_ID*/
        --TESTING!!!	  LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H B WITH(NOLOCK)
        INSERT
          INTO GT_SCP0009_FNL_RSLT_PLAN  --  2026.12.08 AJS
             ( KEY_IDX
             , DIVISION_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , TO_SITE2
             , INCOTERMS
             , MEASURE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , QTY
             , BOD_ID
             , BOD_FROM_YYYYMMDD
             , BOD_TO_YYYYMMDD
             , LT_DAY
             , TRANSPORT_MODE
             , MEASURE_LABEL
             , MEASURE_ORDER_NO
             , FROM_YYYYMMDD
             , TO_YYYYMMDD
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , YYYYMMDD
             , YYYYMM
             , ISO_WEEK)
        SELECT A.DIVISION_ID||A.BIZ_TYPE||A.PROJECT_CODE||A.ITEM_ID||A.TO_SITE||A.INCOTERMS AS KEY_IDX
             , A.DIVISION_ID
             , A.BIZ_TYPE
             , A.PROJECT_CODE
             , A.ITEM_ID
             , A.FROM_SITE
             , A.TO_SITE
             , CASE WHEN SUBSTR(A.TO_SITE, -2) = '-S' THEN SUBSTR(A.TO_SITE, 1, LENGTH(RTRIM(A.TO_SITE)) - 2) ELSE A.TO_SITE END AS TO_SITE2
             , A.INCOTERMS
             , A.MEASURE
             , A.ORIGIN_FROM_DIVISION_ID
             , A.ORIGIN_TO_DIVISION_ID
             , A.ELECTRODE_TYPE
             , A.ITEM_VALUE AS QTY
             , A.BOD_ID
             , NVL(NULLIF(RTRIM(C.FROM_YYYYMMDD), ''), '/') AS BOD_FROM_YYYYMMDD
             , NVL(NULLIF(RTRIM(C.TO_YYYYMMDD), ''), '/') AS BOD_TO_YYYYMMDD
             , A.LT_DAY
             , A.TRANSPORT_MODE
             , A.MEASURE_LABEL
             , A.MEASURE_ORDER_NO
             , P_FROM_YYYYMMDD AS FROM_YYYYMMDD
             , P_TO_YYYYMMDD AS TO_YYYYMMDD
             , P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
             , P_PLAN_TYPE AS PLAN_TYPE
             , P_SEQ AS SEQ
             , 'D_'||A.YYYYMMDD AS YYYYMMDD
             , B.BASIS_YYYYMM AS YYYYMM
             , SUBSTR(B.BASIS_YYYYMM, -4)||B.ISO_WEEK AS ISO_WEEK
          FROM GT_SCP0009_ADD_MEASURE A
             , SCM_SYS_CALENDAR_M B
             , GT_SCP0009_BOD_PLAN_H C
         WHERE A.YYYYMMDD = B.BASIS_YYYYMMDD --TESTING!!!
               /* BOD 2단계 개발 : VIEW 수정 */
           AND A.DIVISION_ID = C.DIVISION_ID(+)
           AND A.BOD_ID      = C.BOD_ID(+)
           AND C.PLAN_SEQ(+) = TO_NUMBER(P_SEQ)
           AND C.PLAN_TYPE(+) = P_PLAN_TYPE
           AND C.PLAN_NAME(+) = P_PLAN_START_YYYYMMDD;

        /* ##############################################################################
           최종 Plan Data 생성 :  SHIP_PLAN, SHIP_PLAN_AMEND
           ############################################################################## */
        -- ##############################################################################
        -- 최종 Plan Data 생성 :  SHIP_PLAN, SHIP_PLAN_AMEND
        -- ##############################################################################
        IF P_DIVISION_ID = V_DIV_ENERGY THEN

            INSERT
              INTO GT_SCP0009_FNL_RSLT_PLAN  --  2026.12.08 AJS
                 ( KEY_IDX
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , TO_SITE2
                 , INCOTERMS
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , QTY
                 , BOD_ID
                 , BOD_FROM_YYYYMMDD
                 , BOD_TO_YYYYMMDD
                 , LT_DAY
                 , TRANSPORT_MODE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , FROM_YYYYMMDD
                 , TO_YYYYMMDD
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , YYYYMMDD
                 , YYYYMM
                 , ISO_WEEK)
            SELECT A.KEY_IDX
                 , A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.FROM_SITE
                 , A.TO_SITE
                 , A.TO_SITE2
                 , A.INCOTERMS
                 , A.MEASURE
                 , A.ORIGIN_FROM_DIVISION_ID
                 , A.ORIGIN_TO_DIVISION_ID
                 , A.ELECTRODE_TYPE
                 , A.QTY
                 , A.BOD_ID
                 , A.BOD_FROM_YYYYMMDD
                 , A.BOD_TO_YYYYMMDD
                 , A.LT_DAY
                 , A.TRANSPORT_MODE
                 , B.COLUMN_LABEL_NAME
                 , B.MEASURE_ORDER_NO
                 , A.FROM_YYYYMMDD
                 , A.TO_YYYYMMDD
                 , A.PLAN_START_YYYYMMDD
                 , A.PLAN_TYPE
                 , A.SEQ
                 , A.YYYYMMDD
                 , A.YYYYMM
                 , A.ISO_WEEK
              FROM (SELECT IA.KEY_IDX
                         , IA.DIVISION_ID
                         , IA.BIZ_TYPE
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.FROM_SITE
                         , IA.TO_SITE
                         , IA.TO_SITE2
                         , IA.INCOTERMS
                         , CASE WHEN IA.MEASURE = 'SHIP_PLAN' THEN 'SHIP_PLAN_ENERGY'
                                WHEN IA.MEASURE = 'SHIP_PLAN_AMEND' THEN 'SHIP_PLAN_AMEND_ENERGY'
                            END AS MEASURE
                         , IA.ORIGIN_FROM_DIVISION_ID
                         , IA.ORIGIN_TO_DIVISION_ID
                         , IA.ELECTRODE_TYPE
                         , CASE WHEN IA.QTY IS NOT NULL AND XA.ENERGY IS NOT NULL THEN ROUND(IA.QTY * XA.ENERGY / 1000, 4) ELSE 0 END AS QTY
                         , IA.BOD_ID
                         , IA.BOD_FROM_YYYYMMDD
                         , IA.BOD_TO_YYYYMMDD
                         , IA.LT_DAY
                         , IA.TRANSPORT_MODE
                         , IA.MEASURE_LABEL
                         , IA.MEASURE_ORDER_NO
                         , IA.FROM_YYYYMMDD
                         , IA.TO_YYYYMMDD
                         , IA.PLAN_START_YYYYMMDD
                         , IA.PLAN_TYPE
                         , IA.SEQ
                         , IA.YYYYMMDD
                         , IA.YYYYMM
                         , IA.ISO_WEEK
                      FROM GT_SCP0009_FNL_RSLT_PLAN IA  --  2026.12.08 AJS
                         , (SELECT ITEM_ID
                                 , CAST(TO_NUMBER(MAX(ENERGE) DEFAULT NULL ON CONVERSION ERROR) AS NUMBER(13, 4)) AS ENERGY
                              FROM SCM_ITEM_M_SN
                             WHERE ENERGE IS NOT NULL
                             GROUP BY ITEM_ID) XA
                     WHERE IA.ITEM_ID     = XA.ITEM_ID(+)
                       AND IA.MEASURE IN ('SHIP_PLAN', 'SHIP_PLAN_AMEND')
                       AND IA.DIVISION_ID = V_DIV_ENERGY) A
                 , GT_SCP0009_MEASURE B
             WHERE A.MEASURE = B.COLUMN_NAME(+)
               AND B.COLUMN_NAME IN ('SHIP_PLAN_ENERGY', 'SHIP_PLAN_AMEND_ENERGY');

        END IF;

        /* ======================== Result Start =============================== */

        /* 실적 포함 시 */
        IF V_RSLT_FLAG = 'Y' THEN

            /* ##############################################################################
               Shipment Plan (Auto & Ess) 기준 실적 가져온다. by 고C, 장C
               ############################################################################## */
            P_LOAD_RESULT_SOURCE(P_DIVISION_ID   => P_DIVISION_ID
                               , P_BIZ_TYPE      => P_BIZ_TYPE
                               , P_FROM_YYYYMMDD => P_FROM_YYYYMMDD
                               , P_TO_YYYYMMDD   => P_TO_YYYYMMDD
                               , P_FROM_RESULT   => V_FROM_RESULT
                               , P_TO_RESULT     => V_TO_RESULT
                               , P_TITLE_YN      => 'N');

            -- ##############################################################################
            -- Shipment Plan (Auto & Ess) 기준 실적 가져온다. by 고C, 장C
            -- ##############################################################################
            -- ERP 출하실적에서 CONFIRM_ID 존재, SSP_TYPE 대상 
            -- D90: DO삭제 , D10:DO생성 
            --AND   E.EXFACTORY_DATE BETWEEN @p_from_yyyymmdd  AND @p_to_yyyymmdd
            -- 2022.06.09
            -- SCS (외주) 실적
            /*--------------------------------------------------------------------------
			 1. PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R  // SCM_DNM_SCS_SHIP_RESULT  i/f 테이블			 
			   , ATTR_05		AS CNFM_ID   -- confirm_id
				, MAX(ATTR_04)  AS SHIP_TO
				, MAX(ATTR_08)  AS TRANS_MODE
				, MAX(ATTR_09)  AS INCOTERMS
			---------------------------------------------------------------------------*/
            -- SCP 대상 ITEM만 
            --JOIN SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK)  --2022-08-19
            -- confirm_id
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            -- ERP 출하실적에서 CONFIRM_ID 없는 실적 
            -- SCP 대상 ITEM만 
            --SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE 
            -- D90: DO삭제 , D10:DO생성 
            --상품창고제외
            -- 사외 창고 제외 LOOKUP 관리
            -- ERP오더타입 제외 LOOKUP 관리
            /* 추가 */
            -- 2022.06.09
            -- SCP 대상 ITEM만 
            --JOIN SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK)  --2022-08-19
            -- confirm_id
            -- 20220106 PJ20209643 소형 OSP Pack Item 처리
            -- SSP출하계획 ( confirm된 계획) 
            -- 20220106 PJ20209643 소형 OSP Pack Item 처리
            --, c.item_id
            --SCM_MST_SITE_ITEM SI WITH(NOLOCK) 
            --SCM_MST_SITE TS WITH(NOLOCK) 
            -- 20220106 PJ20209643 소형 OSP Pack Item 처리
            --2018.06.29
            --AND   QTY > 0  -- 2022-08-11
            --AND C.YYYYMMDD >=	@V_FROM_RESULT
            --AND C.YYYYMMDD <	@V_TO_RESULT
            --* 2021.11.02   LWY
            --,      ISNULL(dbo.FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.FROM_SITE),X.FROM_SITE)   AS FROM_SITE 
            --,      ISNULL(dbo.FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.TO_SITE),X.TO_SITE)       AS TO_SITE
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            --,      P.ITEM_ID         AS ITEM_ID
            --,      P.TO_SITE         AS TO_SITE
            --,        P.TO_SITE 
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            --,        P.ITEM_ID
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            --,      P.ITEM_ID         AS ITEM_ID
            --,      P.TO_SITE         AS TO_SITE
            --,        P.TO_SITE 
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            --,        P.ITEM_ID 
            -- ##############################################################################
            -- Final 실적정보 생성
            -- ##############################################################################
            INSERT
              INTO GT_SCP0009_RSLT_TMP
                 ( DIVISION_ID
                 , COMPANY_ID
                 , TYPE
                 , ERP_SO_NO
                 , CONFIRM_ID
                 , ITEM_ID
                 , NICK_NAME
                 , FROM_SITE
                 , TO_SITE
                 , END_CUSTOMER
                 , QTY
                 , YYYYMMDD
                 , TRANSPORT_MODE
                 , INCOTERMS
                 , ETD_DATE
                 , ETA_DATE
                 , SHIP_TYPE
                 , PROJECT_CODE)
            SELECT A.DIVISION_ID
                 , B.COMPANY_ID AS COMPANY_ID
                 , C.SEGMENT2 AS TYPE
                 , A.ERP_SO_NO
                 , A.CONFIRM_ID
                 , A.ITEM_ID
                 , FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.ITEM_ID) AS NICK_NAME
                   /* 2021.11.02   LWY
                    , ISNULL(dbo.FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.FROM_SITE),X.FROM_SITE) AS FROM_SITE
                    , ISNULL(dbo.FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.TO_SITE),X.TO_SITE)     AS TO_SITE */
                 , A.FROM_SITE AS FROM_SITE
                 , A.TO_SITE AS TO_SITE -- 20240627 E20240612-001030 실제 Item ID 로 조회
                 , A.END_CUSTOMER
                 , A.QTY
                   /* , CONVERT(VARCHAR(10), CONVERT(DATETIME, X.YYYYMMDD,112), 23) AS YYYYMMDD */
                 , A.YYYYMMDD AS YYYYMMDD
                 , A.TRANSPORT_MODE
                 , A.INCOTERMS
                 , CASE WHEN REGEXP_LIKE(A.ETD_DATE, '^[0-9]{8}$') THEN TO_CHAR(TO_DATE(A.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') END AS ETD_DATE
                 , CASE WHEN REGEXP_LIKE(A.ETA_DATE, '^[0-9]{8}$') THEN TO_CHAR(TO_DATE(A.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') END AS ETA_DATE
                 , A.SHIP_TYPE --SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK) 
                 , A.PROJECT_CODE
              FROM (
                   /* CONFIRM_ID ,날짜동일한 기준으로 계획정보의 FROM, TO SITE기준으로 실적 집계 */
                       SELECT IA.DIVISION_ID AS DIVISION_ID, 'E' AS TYPE, XA.ERP_SO_NO AS ERP_SO_NO, XA.CONFIRM_ID AS CONFIRM_ID
                   /* 20240627 E20240612-001030 실제 Item ID 로 조회 */
                       , XA.ITEM_ID AS ITEM_ID, IA.FROM_SITE AS FROM_SITE, XA.TO_SITE AS TO_SITE /* 20220316 수정 */, NULL AS END_CUSTOMER, SUM(XA.RESULT_QTY) AS QTY, XA.YYYYMMDD AS YYYYMMDD, XA.TRANSPORT_MODE AS TRANSPORT_MODE, XA.INCOTERMS AS INCOTERMS, XA.ETD_DATE AS ETD_DATE, XA.ETA_DATE AS ETA_DATE, NULL AS SHIP_TYPE, XA.PROJECT_CODE AS PROJECT_CODE FROM GT_SCP0009_PLAN_SSP IA, GT_SCP0009_ERP_C_EXIST XA WHERE XA.DIVISION_ID = IA.DIVISION_ID AND XA.CONFIRM_ID = IA.CONFIRM_ID AND XA.YYYYMMDD = IA.YYYYMMDD GROUP BY IA.DIVISION_ID, XA.ERP_SO_NO, IA.FROM_SITE, XA.TO_SITE /* 20220316 수정 */, XA.ITEM_ID /* 20240627 E20240612-001030 실제 Item ID 로 조회 */, XA.TRANSPORT_MODE, XA.INCOTERMS, XA.ETD_DATE, XA.ETA_DATE, XA.YYYYMMDD, XA.CONFIRM_ID, XA.PROJECT_CODE UNION ALL
                   /* CONFIRM_ID ,기준으로 날짜가 다른 계획정보의 FROM, TO SITE기준으로 실적 집계 */
                       SELECT IA.DIVISION_ID AS DIVISION_ID, 'E' AS TYPE, XA.ERP_SO_NO AS ERP_SO_NO, XA.CONFIRM_ID AS CONFIRM_ID, XA.ITEM_ID AS ITEM_ID, IA.FROM_SITE AS FROM_SITE, XA.TO_SITE AS TO_SITE /* 20220316 수정 */
                   -- 20220316 수정
                       , NULL AS END_CUSTOMER, SUM(XA.RESULT_QTY) AS QTY, XA.YYYYMMDD AS YYYYMMDD, XA.TRANSPORT_MODE AS TRANSPORT_MODE, XA.INCOTERMS AS INCOTERMS, XA.ETD_DATE AS ETD_DATE, XA.ETA_DATE AS ETA_DATE, NULL AS SHIP_TYPE, XA.PROJECT_CODE AS PROJECT_CODE FROM GT_SCP0009_PLAN_SSP IA, GT_SCP0009_ERP_C_EXIST XA WHERE XA.DIVISION_ID = IA.DIVISION_ID AND XA.CONFIRM_ID = IA.CONFIRM_ID AND XA.YYYYMMDD <> IA.YYYYMMDD GROUP BY IA.DIVISION_ID, XA.ERP_SO_NO, IA.FROM_SITE, XA.TO_SITE /* 20220316 수정 */
                   -- 20220316 수정 
                       , XA.ITEM_ID, XA.TRANSPORT_MODE, XA.INCOTERMS, XA.ETD_DATE, XA.ETA_DATE, XA.YYYYMMDD, XA.CONFIRM_ID, XA.PROJECT_CODE UNION ALL
                   /* CONFIRM_ID 없는 실적 */
                       SELECT DIVISION_ID AS DIVISION_ID, 'E' AS TYPE, ERP_SO_NO AS ERP_SO_NO, NULL AS CONFIRM_ID, ITEM_ID AS ITEM_ID, FROM_SITE AS FROM_SITE, TO_SITE AS TO_SITE, NULL AS END_CUSTOMER, QTY AS QTY, YYYYMMDD AS YYYYMMDD, TRANSPORT_MODE AS TRANSPORT_MODE, INCOTERMS AS INCOTERMS, ETD_DATE AS ETD_DATE, ETA_DATE AS ETA_DATE, NULL AS SHIP_TYPE, PROJECT_CODE AS PROJECT_CODE FROM GT_SCP0009_ERP_C_NON UNION ALL SELECT DIVISION_ID AS DIVISION_ID, 'P' AS TYPE, ERP_SO_NO AS ERP_SO_NO, CONFIRM_ID AS CONFIRM_ID, ITEM_ID AS ITEM_ID, FROM_SITE AS FROM_SITE, TO_SITE AS TO_SITE, END_CUSTOMER AS END_CUSTOMER, QTY AS QTY, YYYYMMDD AS YYYYMMDD, TRANSPORT_MODE AS TRANSPORT_MODE, INCOTERMS AS INCOTERMS, ETD_DATE AS ETD_DATE, ETA_DATE AS ETA_DATE, NULL AS SHIP_TYPE, NULL AS PROJECT_CODE FROM GT_SCP0009_PLAN_SSP
                   --WHERE P.YYYYMMDD BETWEEN  @p_from_yyyymmdd  AND @p_to_yyyymmdd 
                       WHERE 1 = 1 AND YYYYMMDD >= V_FROM_RESULT AND YYYYMMDD < V_TO_RESULT) A
                 , SCM_MST_SITE B
                 , SCM_ADM_LOOKUP_MASTER_DETAIL C
                 , SSP_MST_MODEL_USER D
             WHERE B.DIVISION_ID     = A.DIVISION_ID
               AND B.SCM_SITE_ID     = A.FROM_SITE
               AND C.SEGMENT1        = A.TYPE
               AND D.DIVISION_ID(+) = A.DIVISION_ID
               AND D.FROM_SITE(+) = A.FROM_SITE
               AND D.ITEM_ID(+) = A.ITEM_ID
               AND D.VALID_YN(+) = 'Y'
               AND B.OPERATION_GROUP <> 'E'
               AND C.LOOKUP_TYPE = 'SSP_SHIPMENT_RESULT_TYPE' /* LOOKUP에 등록된 공정만 */
                   -- LOOKUP에 등록된 공정만 
               AND C.VALID_YN    = 'Y'
               AND A.DIVISION_ID = P_DIVISION_ID
               AND A.TYPE = 'E' /* Result(ERP) */
               AND (P_FROMSITE IS NULL OR UPPER(TRIM(P_FROMSITE)) = 'ALL' OR A.FROM_SITE IN (SELECT COLUMN_VALUE
                                                                                               FROM TABLE(STRING_SPLIT(P_FROMSITE, ','))))
                   /* 2026.11.04 Model 조건 성능 — 원문: AND (P_ITEM_ID  IS NULL OR UPPER(TRIM(P_ITEM_ID)) = 'ALL' OR A.ITEM_ID   IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_ITEM_ID, '')))); */
                   --AND ( ( @p_item_id   IS NULL OR @p_item_id ='')  OR X.ITEM_ID LIKE (SELECT '%' + TOKEN + '%'  FROM DBO.STRING_SPLIT(@p_item_id	, ',')))	
               AND (V_ITEM_ALL = 'Y' OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                                        FROM TABLE(V_ITEM_TAB)));

            /* ##############################################################################
               Final 실적정보 생성
               ############################################################################## */
            -- BOD 2단계 개발 : VIEW 수정 및 FROM , TO 조건 추가
            --LEFT JOIN SCP_MST_BOD_N_V B
            --TESTING!!!				    LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H B WITH(NOLOCK)
            --TESTING!!!
            --ON R.DIVISION_ID	= (CASE WHEN @P_DIVISION_ID IN ('EE','EE_UC') THEN B.ORG_DIVISION_ID ELSE B.DIVISION_ID END )
            --JOIN SCM_MST_FINAL_ITEM_V D 
            --ON  R.DIVISION_ID = D.DIVISION_ID 
            --AND R.ITEM_ID = D.ITEM_ID 
            --AND D.OPERATION_GROUP_ID IN (SELECT TOKEN FROM DBO.STRING_SPLIT(@V_OPERATION_GROUP_ID, ','))
            INSERT INTO GT_SCP0009_RSLT
            (
                KEY_IDX
              , DIVISION_ID
              , BIZ_TYPE
              , PROJECT_CODE
              , ITEM_ID
              , FROM_SITE
              , TO_SITE
              , TO_SITE2
              , INCOTERMS
              , MEASURE
              , ORIGIN_FROM_DIVISION_ID
              , ORIGIN_TO_DIVISION_ID
              , ELECTRODE_TYPE
              , QTY
              , BOD_ID
              , BOD_FROM_YYYYMMDD
              , BOD_TO_YYYYMMDD
              , LT_DAY
              , TRANSPORT_MODE
              , MEASURE_LABEL
              , MEASURE_ORDER_NO
              , FROM_YYYYMMDD
              , TO_YYYYMMDD
              , PLAN_START_YYYYMMDD
              , PLAN_TYPE
              , SEQ
              , YYYYMMDD
              , YYYYMM
              , ISO_WEEK
            )
            -- Final Result
            SELECT A.DIVISION_ID || P_BIZ_TYPE || NVL(NULLIF(RTRIM(A.PROJECT_CODE),''), '/') || NVL(NULLIF(RTRIM(A.ITEM_ID),''), '/') || NVL(NULLIF(RTRIM(A.TO_SITE),''), '/') || NVL(NULLIF(RTRIM(A.INCOTERMS),''), '/')  AS KEY_IDX
                 , A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.FROM_SITE                      AS FROM_SITE
                 , A.TO_SITE                        AS TO_SITE
                 , CASE WHEN SUBSTR(A.TO_SITE, -2) = '-S' THEN SUBSTR(A.TO_SITE, 1, LENGTH(RTRIM(A.TO_SITE)) - 2) ELSE A.TO_SITE END  AS TO_SITE2
                 , A.INCOTERMS
                 , CAST(A.MEASURE AS VARCHAR2(400 CHAR))    AS MEASURE
                 , A.DIVISION_ID                    AS ORIGIN_FROM_DIVISION_ID
                 , A.DIVISION_ID                    AS ORIGIN_TO_DIVISION_ID
                 , NVL(NULLIF(RTRIM(D.ELECTRODE_TYPE),''), '/')       AS ELECTRODE_TYPE
                 , A.QTY
                 , NVL(NULLIF(RTRIM(A.BOD_ID),''), '/')               AS BOD_ID
                 , NVL(A.BOD_FROM_YYYYMMDD, '-')    AS BOD_FROM_YYYYMMDD
                 , NVL(A.BOD_TO_YYYYMMDD, '-')      AS BOD_TO_YYYYMMDD
                 , NVL(D.LT_DAY, '/')               AS LT_DAY
                 , A.TRANSPORT_MODE
                 , CAST(A.MEASURE_LABEL AS VARCHAR2(300 CHAR))  AS MEASURE_LABEL
                 , B.MEASURE_ORDER_NO               AS MEASURE_ORDER_NO
                 , P_FROM_YYYYMMDD                  AS FROM_YYYYMMDD
                 , P_TO_YYYYMMDD                    AS TO_YYYYMMDD
                 , P_PLAN_START_YYYYMMDD            AS PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE                      AS PLAN_TYPE
                 , P_SEQ                            AS SEQ
                 , 'D_' || A.EXFACTORY_DATE         AS YYYYMMDD
                 , C.BASIS_YYYYMM                   AS YYYYMM
                 , SUBSTR(C.BASIS_YYYYMM, -4) || C.ISO_WEEK     AS ISO_WEEK
              FROM (SELECT IA.DIVISION_ID
                         , P_BIZ_TYPE                       AS BIZ_TYPE
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.FROM_SITE
                         , IA.TO_SITE
                         , IA.INCOTERMS
                         /* SHIP_PLAN_AMEND 가 SHIP_PLAN 보다 문자열 길어서 TEMP INSERT 시 오류 때문에 순서바꿈 */
                         , 'SHIP_PLAN_AMEND'                AS MEASURE
                         , IA.DIVISION_ID                   AS ORIGIN_FROM_DIVISION_ID
                         , IA.DIVISION_ID                   AS ORIGIN_TO_DIVISION_ID
                         , IA.TRANSPORT_MODE
                         , 'Ship Plan Amend'                AS MEASURE_LABEL
                         , IA.YYYYMMDD                      AS EXFACTORY_DATE   /* EXFACTORY_DATE */
                         , XA.BOD_ID                        AS BOD_ID
                         , XA.FROM_YYYYMMDD                 AS BOD_FROM_YYYYMMDD
                         , XA.TO_YYYYMMDD                   AS BOD_TO_YYYYMMDD
                         , SUM(IA.QTY)                      AS QTY              /* EXFACTORY_QTY */
                      FROM GT_SCP0009_RSLT_TMP IA
                         /* BOD 2단계 개발 : VIEW 수정 및 FROM , TO 조건 추가
                            --div_commonization : EE 계열이면 ORG_DIVISION_ID 로 붙는다 */
                         , (SELECT CASE WHEN V_EE_YN = 'Y' THEN SA.ORG_DIVISION_ID ELSE SA.DIVISION_ID END  AS JOIN_DIVISION_ID    --div_commonization
                                 , SA.DIVISION_ID
                                 , SA.FROM_SITE
                                 , SA.TO_SITE
                                 , SA.TRANSPORT_MODE
                                 , SA.INCOTERMS
                                 , SA.FROM_YYYYMMDD
                                 , SA.TO_YYYYMMDD
                                 , SA.BOD_ID
                                 , SA.PLAN_TYPE
                                 , SA.PLAN_SEQ
                                 , SA.PLAN_NAME
                              FROM GT_SCP0009_BOD_PLAN_H SA) XA
                     WHERE IA.DIVISION_ID     = XA.JOIN_DIVISION_ID(+)
                       AND IA.FROM_SITE       = XA.FROM_SITE(+)
                       AND IA.TO_SITE         = XA.TO_SITE(+)
                       AND IA.TRANSPORT_MODE  = XA.TRANSPORT_MODE(+)
                       AND IA.INCOTERMS       = XA.INCOTERMS(+)
                       AND IA.YYYYMMDD       >= XA.FROM_YYYYMMDD(+)
                       AND IA.YYYYMMDD       <= XA.TO_YYYYMMDD(+)
                       AND XA.DIVISION_ID(+)  = P_DIVISION_ID
                       AND XA.PLAN_TYPE(+)    = P_PLAN_TYPE
                       AND XA.PLAN_SEQ(+)     = TO_NUMBER(P_SEQ)
                       AND XA.PLAN_NAME(+)    = P_PLAN_START_YYYYMMDD
                     GROUP BY IA.DIVISION_ID
                            , IA.PROJECT_CODE
                            , IA.ITEM_ID
                            , IA.FROM_SITE
                            , IA.TO_SITE
                            , IA.INCOTERMS
                            , IA.TRANSPORT_MODE
                            , IA.YYYYMMDD
                            , XA.BOD_ID
                            , XA.FROM_YYYYMMDD
                            , XA.TO_YYYYMMDD
                   ) A
                 , GT_SCP0009_MEASURE B
                 , SCM_SYS_CALENDAR_M C
                 , GT_SCP0009_STD D
             WHERE A.MEASURE          = B.COLUMN_NAME
               AND A.EXFACTORY_DATE   = C.BASIS_YYYYMMDD
               AND A.BOD_ID           = D.BOD_ID(+)
               AND A.ITEM_ID          = D.ITEM_ID(+)
               AND A.PROJECT_CODE     = D.PROJECT_CODE(+)
               /* AND 'SHIP_PLAN' = B.MEASURE */
               /* 2021.12.02   LWY */
               AND A.MEASURE          = D.MEASURE(+);

            /* ##############################################################################
               SHIP_PLAN_AMEND -> SHIP_PLAN  Copy.......
               ############################################################################## */
            SELECT MAX(MEASURE_ORDER_NO)
              INTO V_SHIP_PLAN_ORDER_NO
              FROM GT_SCP0009_MEASURE
             WHERE COLUMN_NAME = 'SHIP_PLAN';

            IF V_SHIP_PLAN_ORDER_NO IS NOT NULL THEN

                -- ##############################################################################
                -- SHIP_PLAN_AMEND -> SHIP_PLAN  Copy.......
                -- ##############################################################################
                INSERT
                  INTO GT_SCP0009_RSLT
                     ( KEY_IDX
                     , DIVISION_ID
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , FROM_SITE
                     , TO_SITE
                     , TO_SITE2
                     , INCOTERMS
                     , MEASURE
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , QTY
                     , BOD_ID
                     , BOD_FROM_YYYYMMDD
                     , BOD_TO_YYYYMMDD
                     , LT_DAY
                     , TRANSPORT_MODE
                     , MEASURE_LABEL
                     , MEASURE_ORDER_NO
                     , FROM_YYYYMMDD
                     , TO_YYYYMMDD
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , YYYYMMDD
                     , YYYYMM
                     , ISO_WEEK)
                SELECT KEY_IDX
                     , DIVISION_ID
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , FROM_SITE
                     , TO_SITE
                     , TO_SITE2
                     , INCOTERMS
                     , 'SHIP_PLAN' /* MEASURE */
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , QTY
                     , BOD_ID
                     , BOD_FROM_YYYYMMDD /* BOD 2단계 */
                     , BOD_TO_YYYYMMDD /* BOD 2단계 */
                     , LT_DAY
                     , TRANSPORT_MODE
                     , 'Ship Plan' /* MEASURE LABEL */
                     , V_SHIP_PLAN_ORDER_NO
                     , FROM_YYYYMMDD
                     , TO_YYYYMMDD
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , YYYYMMDD
                     , YYYYMM
                     , ISO_WEEK
                  FROM GT_SCP0009_RSLT;

            END IF;

            IF P_DIVISION_ID = V_DIV_ENERGY THEN

                INSERT
                  INTO GT_SCP0009_RSLT
                     ( KEY_IDX
                     , DIVISION_ID
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , FROM_SITE
                     , TO_SITE
                     , TO_SITE2
                     , INCOTERMS
                     , MEASURE
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , QTY
                     , BOD_ID
                     , BOD_FROM_YYYYMMDD
                     , BOD_TO_YYYYMMDD
                     , LT_DAY
                     , TRANSPORT_MODE
                     , MEASURE_LABEL
                     , MEASURE_ORDER_NO
                     , FROM_YYYYMMDD
                     , TO_YYYYMMDD
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , YYYYMMDD
                     , YYYYMM
                     , ISO_WEEK)
                SELECT KEY_IDX
                     , DIVISION_ID
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , FROM_SITE
                     , TO_SITE
                     , TO_SITE2
                     , INCOTERMS
                     , 'SHIP_PLAN_AMEND_ENERGY' AS MEASURE
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , NVL(QTY, 0) * 2
                     , BOD_ID
                     , BOD_FROM_YYYYMMDD
                     , BOD_TO_YYYYMMDD
                     , LT_DAY
                     , TRANSPORT_MODE
                     , 'Ship Plan Amend (MWh)' AS MEASURE_LABEL
                     , MEASURE_ORDER_NO
                     , FROM_YYYYMMDD
                     , TO_YYYYMMDD
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , YYYYMMDD
                     , YYYYMM
                     , ISO_WEEK
                  FROM GT_SCP0009_RSLT
                 WHERE MEASURE     = 'SHIP_PLAN_AMEND'
                   AND DIVISION_ID = V_DIV_ENERGY;

            END IF;

        END IF;  /* IF(@v_RSLT_FLAG = 'Y') */

        /* ======================== Result END   =============================== */

        /* 2021/10/05 : UI 속도 개선 - RSLT + PLAN */
        --  2026.12.08 AJS (START)
--        , DIVISION_ID
--        , BIZ_TYPE
--        , PROJECT_CODE
--        , ITEM_ID
--        , FROM_SITE
--        , TO_SITE
--        , INCOTERMS
--        , MEASURE
--        , ORIGIN_FROM_DIVISION_ID
--        , ORIGIN_TO_DIVISION_ID
--        , ELECTRODE_TYPE
--        , BOD_ID
--        , TRANSPORT_MODE
--        , MEASURE_LABEL
--        , PLAN_START_YYYYMMDD
--        , PLAN_TYPE
--        , YYYYMMDD
--        , YYYYMM
--        , ISO_WEEK
--      --BEGIN
--      --	SELECT  *
--      --	FROM (
--      --			SELECT *
--      --			SELECT *
--           , DIVISION_ID
--           , BIZ_TYPE
--           , PROJECT_CODE
--           , ITEM_ID
--           , FROM_SITE
--           , TO_SITE
--           , INCOTERMS
--           , MEASURE
--           , ORIGIN_FROM_DIVISION_ID
--           , ORIGIN_TO_DIVISION_ID
--           , ELECTRODE_TYPE
--           , BOD_ID
--           , TRANSPORT_MODE
--           , MEASURE_LABEL
--           , PLAN_START_YYYYMMDD
--           , PLAN_TYPE
--           , YYYYMMDD
--           , YYYYMM
--           , ISO_WEEK
        --  2026.12.08 AJS (END)

        IF V_RSLT_FLAG = 'Y' THEN

            INSERT
              INTO GT_SCP0009_FNL_RSLT_PLAN
                 ( KEY_IDX
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , TO_SITE2
                 , INCOTERMS
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , QTY
                 , BOD_ID
                 , BOD_FROM_YYYYMMDD
                 , BOD_TO_YYYYMMDD
                 , LT_DAY
                 , TRANSPORT_MODE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , FROM_YYYYMMDD
                 , TO_YYYYMMDD
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , YYYYMMDD
                 , YYYYMM
                 , ISO_WEEK)
            SELECT KEY_IDX
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , TO_SITE2
                 , INCOTERMS
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , QTY
                 , BOD_ID
                 , BOD_FROM_YYYYMMDD
                 , BOD_TO_YYYYMMDD
                 , LT_DAY
                 , TRANSPORT_MODE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , FROM_YYYYMMDD
                 , TO_YYYYMMDD
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , YYYYMMDD
                 , YYYYMM
                 , ISO_WEEK
              FROM GT_SCP0009_RSLT;

        END IF;

        /* 2021/10/05 : UI 속도 개선 ( SUM을 위한 컬럼 UPDATE) */
        UPDATE GT_SCP0009_FNL_RSLT_PLAN A
           SET A.WEEK_YN = 'Y'
         WHERE A.MEASURE IN ('BALANCE', 'WH_IN_BALANCE')
           AND EXISTS (SELECT 1
                         FROM (SELECT MAX(BASIS_YYYYMMDD) AS YYYYMMDD
                                 FROM SCM_SYS_CALENDAR_M
                                WHERE BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
                                  AND BASIS_YYYYMMDD <= P_TO_PERIOD /* 마지막 구간 오류 발생으로 1개월 더함 */
                                GROUP BY ISO_WEEK
                                       , PARTIAL_WEEK_NAME
                                       , CALENDAR_YYYY) IA
                        WHERE IA.YYYYMMDD = SUBSTR(A.YYYYMMDD, -8));

        UPDATE GT_SCP0009_FNL_RSLT_PLAN A
           SET A.MONTH_YN = 'Y'
         WHERE A.MEASURE IN ('BALANCE', 'WH_IN_BALANCE')
           AND EXISTS (SELECT 1
                         FROM (SELECT MAX(BASIS_YYYYMMDD) AS YYYYMMDD
                                 FROM SCM_SYS_CALENDAR_M
                                WHERE BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
                                  AND BASIS_YYYYMMDD <= P_TO_PERIOD /* 마지막 구간 오류 발생으로 1개월 더함 */
                                GROUP BY BASIS_YYYYMM) XA
                        WHERE XA.YYYYMMDD = SUBSTR(A.YYYYMMDD, -8));

--      DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_FNL_RSLT_PLAN', NO_INVALIDATE => FALSE);  --  2026.12.08 AJS

        COMMIT;

        /********************************************************************************
        * PIVOIT처리
        ********************************************************************************/
        P_MAKE_PIVOT_COLUMNS(P_FROM_YYYYMMDD => P_FROM_YYYYMMDD
                           , P_TO_YYYYMMDD   => P_TO_YYYYMMDD
                           , P_BUCKET        => V_BUCKET
                           , P_TITLE_YN      => 'N'
                           , O_QRY_SUM       => V_QRY_SUM);

        P_MAKE_PIVOT_IN_LIST(P_FROM_YYYYMMDD => P_FROM_YYYYMMDD
                           , P_TO_YYYYMMDD   => P_TO_YYYYMMDD
                           , P_BUCKET        => V_BUCKET
                           , O_PIVOT_IN      => V_PIVOT_IN
--                         , O_QRY_SUM       => V_QRY_PVT);  --  2026.12.08 AJS
                           , O_QRY_SUM       => V_QRY_PVT  --  2026.12.08 AJS
                           , O_PIVOT_IN_D    => V_PIVOT_IN_D  --  2026.12.08 AJS
                           , O_PIVOT_IN_W    => V_PIVOT_IN_W  --  2026.12.08 AJS
                           , O_PIVOT_IN_M    => V_PIVOT_IN_M);  --  2026.12.08 AJS

        IF DBMS_LOB.GETLENGTH(V_PIVOT_IN) > 0 THEN
            V_QRY_SUM := V_QRY_PVT;
        ELSE
            V_PIVOT_IN := NULL;
        END IF;

        P_MAKE_OUTER_SELECT(P_DIVISION_ID         => P_DIVISION_ID
                          , P_PLAN_START_YYYYMMDD => P_PLAN_START_YYYYMMDD
                          , P_TEAM_ID             => P_TEAM_ID
                          , P_EE_YN               => V_EE_YN
                          , P_SOURCE_TABLE        => 'GT_SCP0009_FNL_RSLT_PLAN'
                          , P_QRY_SUM             => V_QRY_SUM
                          , P_PIVOT_IN            => V_PIVOT_IN
                          , P_PIVOT_IN_D          => V_PIVOT_IN_D  --  2026.12.08 AJS
                          , P_PIVOT_IN_W          => V_PIVOT_IN_W  --  2026.12.08 AJS
                          , P_PIVOT_IN_M          => V_PIVOT_IN_M  --  2026.12.08 AJS
                          , O_SQL                 => V_SQL);

        /* DEBUG QRY 출력 */
        IF P_DEBUG_MODE = 'T' THEN
            -- PIVOIT 대상 날짜문자열 생성
            --2021/10/05 : UI 속도 개선
            --CASE WHEN CHARINDEX('M_', yyyymmdd) =1 THEN  'SUM(CASE WHEN yyyymm=RIGHT('''+yyyymmdd+''',6) THEN convert(numeric(15,2), '+@mDAY_QTY+') ELSE 0 END) AS ' + yyyymmdd
            FOR I IN 0 .. TRUNC((DBMS_LOB.GETLENGTH(V_SQL) - 1) / 4000)
            LOOP
                DBMS_OUTPUT.PUT_LINE(DBMS_LOB.SUBSTR(V_SQL, 4000, I * 4000 + 1));
            END LOOP;
        --2021/10/05 : UI 속도 개선
        --2021/10/05 : UI 속도 개선
        -- 20230411 ENERGY (UI 셀병합 위해서 문자열 AND Null일 경우 공백으로 처리 필요)
        --@p_division_id NOT IN ('EE','EE_UC')
        END IF;

        OPEN O_RC1 FOR V_SQL;

        /* ################################################################################################
           Return Data 2 - IsEditable, plan_Start_Date
           Daily 는 parallel 처리로 title 프로시저에서 수정구간, FIX 정보를 조회한다.
           WEEKLY, MONTHLY 는 parallel 처리하지 않아 여기에서 조회한다.
           AS-IS 는 그 밖의 bucket 이면 결과셋을 아예 반환하지 않으나,
           Oracle 은 OUT 커서 벌 수를 바꿀 수 없으므로 조건을 그대로 커서 안에 둔다(조건 밖이면 0 건).
           ################################################################################################ */
        --div_commonization
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        --2021/10/05 : UI 속도 개선
        --IF(@v_RSLT_FLAG = 'Y')
        --ELSE IF(@v_RSLT_FLAG = 'N')
        --	SET @mEXEC = @mEXEC+'       FROM #TMP_SCP0009_PLAN  a																		'+CHAR(10);
        -- BOD 2단계 개발
        --SET @mEXEC = @mEXEC+'	   GROUP BY key_idx, division_id, biz_type, project_code, item_id,to_site,to_site2,incoterms,  from_site,bod_id ,transport_mode, lt_day,origin_from_division_id, origin_to_division_id, electrode_type, measure,measure_order_no,measure_label ,plan_start_yyyymmdd, plan_type, seq,from_yyyymmdd,to_yyyymmdd'+CHAR(10) ;
        -- 20230411 ENERGY / only div = 82 ess
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        /*add start jahn1501*/
        /*end*/
        /********** DEPT NAME START **********/
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        -- 20241113 E20241105-000454 : 소형외 사업부도 소형과 동일하게 Site 의 부서 대신 Site Itme의 Owner 부서 기준으로 표시
        --div_commonization
        /*
			IF @p_division_id NOT IN (SELECT DIVISION_ID FROM dbo.FN_GET_DIVISION_DIV('EE')) --div_commonization
				SET @mEXEC = @mEXEC+'				   ON  CASE WHEN a.DIVISION_ID = ''40'' THEN f.DEPT_ID ELSE d.DEPT_ID END  = g.DEPT_ID 					'+CHAR(10);
			ELSE 
				SET @mEXEC = @mEXEC+'				   ON  CASE WHEN a.origin_to_division_id = ''40'' THEN f.DEPT_ID ELSE d.DEPT_ID END  = g.DEPT_ID 					'+CHAR(10);
           */
        ---------------------------------------------------------
        ---------------------------------------------------------
        ---------------------------------------------------------
        --################################################################################################
        -- Return Data 2 - IsEditable, plan_Start_Date
        --################################################################################################
        -- 속도 테스트
        -- Daily 는 parallel 처리로 title 프로시저에서 수정구간, FIX 정보를 조회한다
        -- WEEKLY, MONTHLY 는 parallel 처리하지 TITLE 프로시저도 실행하지 않는다.
        -- 수정가능여부 구간 조회
        OPEN O_RC2 FOR
            SELECT CASE
                       WHEN P_PLAN_START_YYYYMMDD < TO_CHAR(TRUNC(SYSDATE) - (MOD(TRUNC(SYSDATE) - DATE '1900-01-07', 7) + 1) - 5, 'YYYYMMDD') THEN 'N'
                       ELSE 'Y'
                   END                                      AS IS_EDITABLE
                 , A.PLAN_NAME
                 , A.PLAN_SEQ
                 , A.PLAN_TYPE
                 , A.CONFIRM_FLAG
                 , A.PLAN_START_YYYYMMDD
                 , A.PLAN_STATUS
                 , A.CONFIRM_YN
                 , A.PLAN_TYPE_SEQ
                 , B.BASIS_START_DATE
                 , TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') AS PLAN_START_DATE
              FROM (SELECT IA.PLAN_NAME
                         , XA.PLAN_SEQ
                         , XA.PLAN_TYPE
                         , SA.CONFIRM_FLAG
                         , IA.PLAN_NAME AS PLAN_START_YYYYMMDD
                         , XA.PLAN_STATUS
                         , NVL(XA.CONFIRM_FLAG, 'N') AS CONFIRM_YN
                         , CASE XA.PLAN_TYPE
                                WHEN 'PR' THEN 0
                                WHEN 'MA' THEN 1
                                WHEN 'SE' THEN 2
                                WHEN 'FN' THEN 3
                            END AS PLAN_TYPE_SEQ
                      FROM SCM_MST_PLAN_DETAIL XA
                         , SCM_MST_MODELING YA
                         , SCM_MST_PLAN IA
                         , SCP_PLAN_VERSION_V SA
                     WHERE YA.MODELING_ID = XA.MODELING_ID
                       AND YA.DIVISION_ID = XA.DIVISION_ID
                       AND IA.DIVISION_ID = XA.DIVISION_ID
                       AND IA.PLAN_CYCLE  = YA.PLAN_CYCLE
                       AND IA.PLAN_ID     = XA.PLAN_ID
                       AND XA.DIVISION_ID = SA.DIVISION_ID
                       AND XA.PLAN_TYPE   = SA.PLAN_TYPE
                       AND XA.PLAN_SEQ    = SA.PLAN_SEQ
                       AND IA.PLAN_NAME   = SA.PLAN_START_YYYYMMDD
                       AND YA.PLAN_CYCLE  = 'WEEKLY'
                       AND XA.PLAN_TYPE IN ('PR', 'MA', 'SE', 'FN', 'TE')
                       AND XA.DISPLAY_YN  = 'Y'
                       AND XA.DIVISION_ID = P_DIVISION_ID
                       AND IA.PLAN_NAME   = P_PLAN_START_YYYYMMDD) A
                 , (SELECT BASIS_START_DATE
                      FROM SCM_SYS_CALENDAR_M
                     WHERE BASIS_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD')) B
             WHERE P_BUCKET IN ('WEEKLY', 'MONTHLY');

        /* ################################################################################################
           Return Data 3 - Fix 컬럼 색상 설정
           ################################################################################################ */
        /* 05/25 FIX 추가관련 */
        OPEN O_RC3 FOR
            --################################################################################################
            -- Return Data 3 - Fix 컬럼 색상 설정
            --################################################################################################
            /*
		declare @p_item_id nvarchar(100)='ACEN1042I-A1',
		@p_project_code nvarchar(100) ='A15HC2006'
		*/
            -- FIX 추가관련
            --  2026.12.08 AJS (START)
--               , FIX_ID
--               , FROM_SITE
--               , INCOTERMS
--               , BOD_ID
                   --and ( (@p_item_id is null or @p_item_id = '') or a.ITEM_ID LIKE (SELECT '%' + TOKEN + '%'  FROM DBO.STRING_SPLIT(@p_item_id		, ',')))
                   --and ( (@p_project_code is null or @p_item_id = '') or a.ITEM_ID LIKE (SELECT '%' + TOKEN + '%'  FROM DBO.STRING_SPLIT(@p_item_id, ',')))
--                  , DIVISION_ID
--                  , BIZ_TYPE
--                  , ITEM_ID
--                  , TO_SITE
--                  , PROJECT_CODE
--                  , INCOTERMS
--                  , FROM_SITE
            SELECT A.DIVISION_ID||A.BIZ_TYPE||A.PROJECT_CODE||A.ITEM_ID||A.TO_SITE||A.INCOTERMS AS KEY_IDX
                 , A.FIX_ID
                 , A.FROM_SITE
                 , A.INCOTERMS
                 , A.BOD_ID
                 , 'D_'||A.YYYYMMDD AS YYYYMMDD
              FROM SCP_ANL_SHIPMENT_PLAN_FIX A
             WHERE EXISTS (SELECT 1
                             FROM GT_SCP0009_FNL_RSLT_PLAN XA
                            WHERE XA.KEY_IDX = A.DIVISION_ID||A.BIZ_TYPE||A.PROJECT_CODE||A.ITEM_ID||A.TO_SITE||A.INCOTERMS
                              AND NVL(XA.FROM_SITE, CHR(1)) = NVL(A.FROM_SITE, CHR(1))
                              AND NVL(XA.INCOTERMS, CHR(1)) = NVL(A.INCOTERMS, CHR(1))
                              AND NVL(XA.BOD_ID, CHR(1)) = NVL(A.BOD_ID, CHR(1)))
               AND A.DIVISION_ID = P_DIVISION_ID
               AND A.BIZ_TYPE    = P_BIZ_TYPE
               AND A.YYYYMMDD    >= P_FROM_YYYYMMDD
               AND A.YYYYMMDD    <= P_TO_YYYYMMDD
               AND (V_ITEM_ALL = 'Y' OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                                        FROM TABLE(V_ITEM_TAB)))
               AND (P_PROJECT_CODE IS NULL OR UPPER(TRIM(P_PROJECT_CODE)) = 'ALL' OR V_ITEM_ALL = 'Y' OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                                                                                                         FROM TABLE(V_ITEM_TAB)))
             ORDER BY KEY_IDX
                    , A.DIVISION_ID
                    , A.BIZ_TYPE
                    , A.ITEM_ID
                    , A.TO_SITE
                    , A.PROJECT_CODE
                    , A.INCOTERMS
                    , A.FROM_SITE
                    , A.BOD_ID;
            --  2026.12.08 AJS (END)

    EXCEPTION
        WHEN OTHERS THEN
            PR_SCM_SYS_LOG_BATCH(P_PROGRAM_NAME  => $$PLSQL_UNIT || '.P_SCP0009_GET_SHIPMENT_PLAN_FG'
                               , P_LOG_TYPE      => 'ERROR'
                               , P_LOG_COUNT     => NULL
                               , P_LOG_MESSAGE   => SQLERRM
                               , P_DESCRIPTION   => NULL
                               , P_EVENT_DATE    => SYSDATE
                               , P_IN_PARA_DATA  => V_PARA
                               , P_SQL_ERR_CODE  => TO_CHAR(SQLCODE)
                               , P_SQL_ERR_MSG   => SQLERRM
                               , P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
            RAISE;

    END P_SCP0009_GET_SHIPMENT_PLAN_FG;


    /* ==============================================================================================
       SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL
       ============================================================================================== */
    PROCEDURE P_SCP0009_GET_SHIP_PLAN_FG_TITLE_PARAL
    (
        P_FROM_YYYYMMDD         IN  VARCHAR2,
        P_TO_YYYYMMDD           IN  VARCHAR2,
        P_DIVISION_ID           IN  VARCHAR2,
        P_BIZ_TYPE              IN  VARCHAR2,
        P_PROJECT_CODE          IN  VARCHAR2,
        P_ITEM_ID               IN  VARCHAR2,
        P_ELECTYPE              IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_PLAN_TYPE             IN  VARCHAR2,
        P_SEQ                   IN  VARCHAR2,
        P_FROMSITE              IN  VARCHAR2,
        P_TEAM_ID               IN  VARCHAR2,
        P_TOSITE                IN  VARCHAR2,
        P_BUCKET                IN  VARCHAR2,    -- 2021.10.05 : UI 속도 개선
        P_CHK_ALL               IN  VARCHAR2,    -- 2021.11.24 :  체크 시 bucket='daily' 조회
        P_PROGRAM_ID            IN  VARCHAR2 DEFAULT 'SCP0009',
        P_SHEET_NAME            IN  VARCHAR2 DEFAULT 'Shipment Plan FG',
        P_USER_ID               IN  VARCHAR2,
        P_DEBUG_MODE            IN  VARCHAR2 DEFAULT 'F',
        O_RC1                   OUT SYS_REFCURSOR,
        O_RC2                   OUT SYS_REFCURSOR,
        O_RC3                   OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL
 * Description  : Shipment Plan 조회
 * Program History
 
 *===================================================================================================
 * Date         In Charge                 Description
 *===================================================================================================
 * 2018/01/29   byunghunjung              Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018/05/21   byunghunjung              sold to , ship to, project name 컬럼 제거
 * 2018/05/21   KYH                       plan type = PR일때 수정못하도록 수정
 * 2018/05/22   byunghunjung              order by 순서 변경
 * 2018/05/25   KYH                       FIX 조회 추가
 * 2018/05/31   KYH                       메시지 511오류로 nemeric(10,2)로 수량 컬럼 convert (+ 1년조회시 년도가 다른 같은 월 조회시 sum이 표시되는 문제 건 수정)
 * 2018/06/12   YHW                       메인시트 조회항목 추가
 * 2018/06/19   YHW                       데이터 조회쿼리 수정(성능관련)
 * 2018/06/19   YHW                       itemType 조회 수정
 * 2018/06/25   YHW                       성능개선(디버그모드 해제)
 * 2018/07/09   KYH                       신규 컬럼 추가 조회. (ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE)
 * 2018/08/13   YHW                       #TblDynamicPivot_SCP0009_02 measure_order_no 데이터 타입 INT로 변경
 * 2018/08/14   YHW                       PROJECT CODE 문제로 안나오는 오류 수정(조인조건)
 * 2018/08/22   YHW                       TEAM, OWNER 조회 수정
 * 2018/09/14   ygkim                     속도 개선(함수 제거)
 * 2018/11/30   YHW                       SHIP FROZEN 일수 조정
 * 2019/03/08   YHW                       [CSR:]실적 쿼리오류 수정
 * 2019/05/15   YHW                       [CSR ID:3992947] 사용자 PC환경에 따른 SHIP FROZEN 구간 미지정 현상 사전조치(Shipment Plan FG, SEMI)
 * 2019/10/21   YHW                       오류수정 - 출하실적 조회 시 "삭제"수량 제외 r.EXFACTORY_STATUS IN ('D20','D30','D40')
 * 2020/03/12   YHW                       긴급수정 - Ship Frozen 전일기준->플랜일자 기준으로 변경
 * 2020/05/08   YHW                       C20200407-000231 SHIPMENT PLAN FG상의 PJT OWNER 항목 변경의 건
 * 2021/02/25   PJG                       Shipment plan semi에서 From site 추가
 * 2021/03/24   PJG                       EXTRA_SPEC 컬럼 추가
 * 2021/04/28   PJG                       Team 파라미터 추가
 * 2021.07.12   lwy                       PJ20209643 LGES Digital SCM Level.3 달성을 위한 개선 (Phase.2) - 계획 이 없을경우 실적 조회 안되는 현상 개선
 * 2021.07.22   lwy                       PJ20209643 LGES Digital SCM Level.3 달성을 위한 개선 (Phase.2) - SCP_ANL_SHIPMENT_PLAN_FG / HIST_SCP_ANL_SHIPMENT_PLAN_FG 분리작업
                                                                                                       - 계획구간 / 실적구간 조회 분리
 * 2021.10.05   khj79                     [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - UI 속도 개선 (bucket 별 컬럼 설정 변경하여 조회되도록 수정 함)
 * 2021.11.02   LWY                       [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - 실적 조회 관련 from site / to site 조회 안되는 현상 수정
 * 2021.12.02   LWY                       [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - 실적 조회 관련 measure join 조건 추가
 * 2021.11.24   khj79                     [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - p_chk_all 추가 ( 체크 시 bucket='daily' 조회)
 * 2022.01.11   khj79                     [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 : 소형 OSP Pack Item 처리
 * 2022.03.16   LWY                       [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 : 과거 실적구간 TO_SITE 수정 - RESULT_ERP_C_EXIST 에 To_scm_SitE_id 를 TO_SITE로 처리
 * 2022.05.13   LSC                       PJ20216891 Digital SCM 3 Level 가속화를 위한 개선 : GM JV 추가
 * 2022.06.09   LWY                       [PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - Packer의 경우(outsourcing :Y) 과거구간에 SCS 출하실적을 표시하도록 변경
 * 2022.06.28   jahn1501                  PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - BOD L/T History 변경 (SCP_MST_BOD_N_V -> SCP_ANL_BOD_N_V_PLAN_H)
 * 2022-07-18   jahn1501                  PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 컬럼추가 (product_group, cell_model, cell_pack_count, application, min_capacity, soldto_customer, model_spec, model_version, spec_version) 
 * 2022-08-11   LWY                       PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 실적 : PLAN_SSP 의 qty > 0 조건 주석처리
 * 2022-08-19   LWY                       PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 사외실적 수정 : ConfirmID 없는것도 실적 보여주도록.
 * 2023.01.02   lwy                       PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 조회기준 변경(main / hist) - 당주,전주(main) / 당주,전주 이전(hist) 
 * 2023.04.10   vadabi3                   PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제  - E20230405-001043 [ESS영업관리팀] Shipment Plan FG창 Measure 추가 요청의 건
                                                                                             - DIV = 82 만 적용
 * 2023.04.10   LWY                                                                                                                                                                                                                    PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 이행 - DIVISION_ID 공통화 작업(div_commonization)
 * 2023.06.23   KJJ                       PJ20230691R  LGES SCM 역량 강화 위한 SCP 개선과제 이행 - Like 검색기능
 * 2024-03-05   chaan           V1.1.2    PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - UI성능개선 - 실적포함 조회시 속도 지연 개선
 * 2024.06.27   ksg                       E20240612-001030 Shipment plan FG 실적조회 시 confirm_id 참조하는 데이터 변경 (from_site, item_id →from_site only)
 *                                           선적계획 실적구간 조회 시 confirm_id 를 [SSP_ANL_SHIP_CONFIRM]에 조인하여 from_site_ID와 item_id 를 업데이트해서 적용하는데,
 *                                           조인해서 가져오는 값을 from_site_id 만 가져오고, item_id 는 기존에 있는 값을 사용하여 출하실적으로 적용
 * 2024.11.13   KSG                       E20241105-000454 Shipment plan FG 팀정보 기준 변경 요청 : 소형외 사업부도 소형과 동일하게 Site 의 부서 대신 Site Itme의 Owner 부서 기준으로 표시
 * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
--------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    EXEC SCP0009_GET_SHIPMENT_PLAN_FG @p_from_yyyymmdd='20180430', @p_to_yyyymmdd='20180506', @p_division_id='81', @p_biz_type='A', @p_project_code='', @p_item_id='', @p_plan_start_yyyymmdd='20180430', @p_plan_type='PR', @p_seq='1', @p_fromsite='' ,@p_tosite='', @p_program_id='SCP0009', @p_sheet_name='Shipment Plan FG', @p_user_id='kaiser99' ,@debug_mode ='T'
 */
        V_CNT_USR_MEASURE       PLS_INTEGER := 0;
        V_FROM_YYYYMMDD         VARCHAR2(8 CHAR);
        V_TO_YYYYMMDD           VARCHAR2(8 CHAR);
        V_FROM_RESULT           VARCHAR2(8 CHAR);
        V_TO_RESULT             VARCHAR2(8 CHAR);
        V_MIN_YYYYMMDD          VARCHAR2(8 CHAR);
        V_RSLT_FLAG             VARCHAR2(1 CHAR) := 'Y';
        V_DIV_ENERGY            VARCHAR2(30 CHAR) := '82';
        V_BUCKET                VARCHAR2(30 CHAR) := P_BUCKET;
        V_EE_YN                 VARCHAR2(1 CHAR);
        V_SHIP_PLAN_ORDER_NO    VARCHAR2(512 CHAR);
        V_SOURCE_TABLE          VARCHAR2(50 CHAR);
        V_QRY_SUM               CLOB;
        V_SQL                   CLOB;
        V_PARA                  VARCHAR2(4000 CHAR);
        V_ITEM_ALL              VARCHAR2(1 CHAR) := 'Y';
        V_ITEM_TAB              T_STR_TAB        := T_STR_TAB();
    BEGIN

        V_PARA := 'P_FROM_YYYYMMDD=' || P_FROM_YYYYMMDD || ', P_TO_YYYYMMDD=' || P_TO_YYYYMMDD
               || ', P_DIVISION_ID=' || P_DIVISION_ID || ', P_BIZ_TYPE=' || P_BIZ_TYPE
               || ', P_PLAN_START_YYYYMMDD=' || P_PLAN_START_YYYYMMDD || ', P_PLAN_TYPE=' || P_PLAN_TYPE
               || ', P_SEQ=' || P_SEQ || ', P_BUCKET=' || P_BUCKET || ', P_USER_ID=' || P_USER_ID;

        DELETE
          FROM GT_SCP0009_TMP_MEASURE;
        DELETE
          FROM GT_SCP0009_TMP_STD;
        DELETE
          FROM GT_SCP0009_BOD_PLAN_H;
        DELETE
          FROM GT_SCP0009_BOD_PLAN_H0;
        DELETE
          FROM GT_SCP0009_TMP_ADD_MEASURE;
        DELETE
          FROM GT_SCP0009_ADD_CALENDAR;
        DELETE
          FROM GT_SCP0009_TMP_PLAN;
        DELETE
          FROM GT_SCP0009_ERP_C_EXIST;
        DELETE
          FROM GT_SCP0009_ERP_C_NON;
        DELETE
          FROM GT_SCP0009_PLAN_SSP;
        DELETE
          FROM GT_SCP0009_TMP_RSLT_TMP;
        DELETE
          FROM GT_SCP0009_RSLT_TMP2;
        DELETE
          FROM GT_SCP0009_TMP_RSLT;
        DELETE
          FROM GT_SCP0009_TMP_FNL_RSLT_PLAN;

        V_EE_YN := F_IS_EE_DIVISION(P_DIVISION_ID);

        IF P_ITEM_ID IS NOT NULL AND UPPER(TRIM(P_ITEM_ID)) <> 'ALL' THEN
            V_ITEM_ALL := 'N';
            SELECT COLUMN_VALUE BULK COLLECT
              INTO V_ITEM_TAB
              FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_ITEM_ID, ''));
        END IF;

        --DECLARE @p_from_yyyymmdd		NVARCHAR(8)		= N'20240101';
        --DECLARE @p_to_yyyymmdd			NVARCHAR(8)		= N'20250223';
        --DECLARE @p_division_id			NVARCHAR(10)	= N'40';
        --DECLARE @p_biz_type				NVARCHAR(10)	= N'P';
        --DECLARE @p_project_code			NVARCHAR(max)	= N'';
        --DECLARE @p_item_id				NVARCHAR(max)	= N'';
        --DECLARE @p_electype				NVARCHAR(30)	= N'';
        --DECLARE @p_plan_start_yyyymmdd	NVARCHAR(8)		= N'20240226';
        --DECLARE @p_plan_type			NVARCHAR(50)	= N'MA';
        --DECLARE @p_seq					NVARCHAR(50)	= N'1';
        --DECLARE @p_fromsite				NVARCHAR(MAX)	= N'';
        --DECLARE @p_team_id				NVARCHAR(MAX)	= N'';
        --DECLARE @p_tosite				NVARCHAR(MAX)	= N'';
        --DECLARE @p_bucket				NVARCHAR(30)	= N'DAILY';
        --DECLARE @p_chk_all				NVARCHAR(1)		= N'N';
        --DECLARE @p_program_id			NVARCHAR(30)	= N'SCP0009';
        --DECLARE @p_sheet_name			NVARCHAR(30)	= N'Shipment Plan FG';
        --DECLARE @p_user_id				NVARCHAR(30)	= N'iamarock';
        --DECLARE @debug_mode				NVARCHAR(1)		= N'F';
        -- 2021/07/21	
        -- 2021/07/21
        SELECT COUNT(*)
          INTO V_CNT_USR_MEASURE
          FROM SCM_MST_TITLESET_USER
         WHERE 1          = 1
           AND PROGRAM_ID = P_PROGRAM_ID
           AND SHEET_NAME = P_SHEET_NAME
           AND USER_ID    = P_USER_ID;

        SELECT MAX(BASIS_START_DATE)
          INTO V_FROM_YYYYMMDD
          FROM SCM_SYS_CALENDAR_M
         WHERE 1              = 1
           AND BASIS_YYYYMMDD = P_PLAN_START_YYYYMMDD;

        SELECT MAX(BASIS_START_DATE)
          INTO V_FROM_RESULT
          FROM SCM_SYS_CALENDAR_M
         WHERE 1              = 1
           AND BASIS_YYYYMMDD = P_FROM_YYYYMMDD;

        SELECT MAX(BASIS_START_DATE)
          INTO V_TO_RESULT
          FROM SCM_SYS_CALENDAR_M
         WHERE 1              = 1
           AND BASIS_YYYYMMDD = P_TO_YYYYMMDD;

        IF NVL(V_FROM_YYYYMMDD, ' ') > NVL(V_FROM_RESULT, ' ') THEN
            /* 실적 보여줌 */
            V_TO_YYYYMMDD := P_TO_YYYYMMDD;
            V_TO_RESULT   := V_FROM_YYYYMMDD;
        ELSIF NVL(V_FROM_YYYYMMDD, ' ') <= NVL(V_FROM_RESULT, ' ') THEN
            /* 실적 없음 */
            V_RSLT_FLAG   := 'N';
            V_TO_YYYYMMDD := P_TO_YYYYMMDD;
            V_FROM_RESULT := TO_CHAR(ADD_MONTHS(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'),  6), 'YYYYMMDD');
            V_TO_RESULT   := TO_CHAR(ADD_MONTHS(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'), -6), 'YYYYMMDD');
        ELSIF NVL(V_FROM_YYYYMMDD, ' ') > NVL(V_TO_RESULT, ' ') THEN
            V_FROM_YYYYMMDD := TO_CHAR(ADD_MONTHS(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'), -6), 'YYYYMMDD');
            V_TO_YYYYMMDD   := TO_CHAR(ADD_MONTHS(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'), -6), 'YYYYMMDD');
            V_FROM_RESULT   := P_FROM_YYYYMMDD;
            V_TO_RESULT     := P_TO_YYYYMMDD;
        ELSIF NVL(V_FROM_YYYYMMDD, ' ') = NVL(V_TO_RESULT, ' ') THEN
            V_TO_YYYYMMDD := V_FROM_YYYYMMDD;
            -- 2021/07/21 // 계획만 조회
            V_FROM_RESULT := P_FROM_YYYYMMDD;
            V_TO_RESULT   := P_TO_YYYYMMDD;
        END IF;

        /* 2021.11.24 : 체크 시 bucket='daily' 조회 */
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        -- 2021.11.24 : 체크 시 bucket='daily' 조회
        IF P_CHK_ALL = 'Y' THEN
            V_BUCKET := 'Daily';
        -- ##############################################################################
        -- ##############################################################################
        END IF;

        /* MEASURE 정보 생성 */
        INSERT
          INTO GT_SCP0009_TMP_MEASURE
             ( COLUMN_NAME
             , COLUMN_LABEL_NAME
             , MEASURE_ORDER_NO)
        SELECT A.COLUMN_NAME
             , A.COLUMN_LABEL_NAME
             , TO_CHAR(NVL(B.SORT_ORDER_NO, A.SORT_ORDER_NO)) AS MEASURE_ORDER_NO
          FROM SCM_MST_SHEET_MEASURE A
             , SCM_MST_TITLESET_USER B
         WHERE A.PROGRAM_ID  = B.PROGRAM_ID(+)
           AND A.SHEET_NAME  = B.SHEET_NAME(+)
           AND A.COLUMN_NAME = B.COLUMN_NAME(+)
           AND B.PROGRAM_ID(+) = P_PROGRAM_ID
           AND B.SHEET_NAME(+) = P_SHEET_NAME
           AND B.USER_ID(+) = P_USER_ID
           AND A.PROGRAM_ID  = P_PROGRAM_ID
           AND A.SHEET_NAME  = P_SHEET_NAME
           AND A.VALID_YN    = 'Y'
           AND (V_CNT_USR_MEASURE = 0 OR B.COLUMN_NAME IS NOT NULL);

        /* previous monday
           AS-IS : replace(convert(char(10), dateadd(d, datepart(dw, GETDATE()) * -1 - 5, GETDATE()), 120), '-', '') */
        -- ##############################################################################
        -- 기준 정보 생성
        -- 0 값 포함 조회 한다.
        -- 플랜 시작일자 하루만 조회 한다
        -- ##############################################################################
        -- 2023.01.02
        --SELECT @v_min_yyyymmdd = MIN_YYYYMMDD FROM [dbo].[FN_GET_SCP_PLAN_MIN_DATE](@p_program_id, @p_division_id, @p_plan_type, @p_biz_type, @p_seq);
        V_MIN_YYYYMMDD := TO_CHAR(TRUNC(SYSDATE) - (MOD(TRUNC(SYSDATE) - DATE '1900-01-07', 7) + 1) - 5, 'YYYYMMDD');    -- previous monday

        --TESTING BEGIN!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        INSERT
          INTO GT_SCP0009_BOD_PLAN_H
             ( DIVISION_ID
             , PLAN_NAME
             , PLAN_TYPE
             , PLAN_SEQ
             , ORG_DIVISION_ID
             , BOD_ID
             , FROM_SITE
             , TO_SITE
             , INCOTERMS
             , TRANSPORT_MODE
             , LT_TOTAL
             , FROM_YYYYMMDD
             , TO_YYYYMMDD)
        SELECT DIVISION_ID
             , PLAN_NAME
             , PLAN_TYPE
             , PLAN_SEQ
             , ORG_DIVISION_ID
             , BOD_ID
             , FROM_SITE
             , TO_SITE
             , INCOTERMS
             , TRANSPORT_MODE
             , LT_TOTAL
             , FROM_YYYYMMDD
             , TO_YYYYMMDD
          FROM SCP_ANL_BOD_N_V_PLAN_H
         WHERE 1         = 1
           AND PLAN_NAME = P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE = P_PLAN_TYPE
           AND PLAN_SEQ  = TO_NUMBER(P_SEQ);

        DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_BOD_PLAN_H', NO_INVALIDATE => FALSE);

        --TESTING : OK
        --select * from #TMPSCP0009_RESULT_TEMP;return;
        --TESTING END!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        IF P_PLAN_START_YYYYMMDD >= V_MIN_YYYYMMDD THEN

            -- BOD 2단계 개발 : VIEW 변경
            /*			 LEFT JOIN SCP_MST_BOD_N_V C WITH(NOLOCK)
			   ON ( CASE WHEN @P_DIVISION_ID IN ('EE','EE_UC') THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END )= C.DIVISION_ID
			  AND A.BOD_ID = C.BOD_ID 
			  AND A.FROM_SITE = C.FROM_SITE*/
            --TESTING!!!			 LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H C WITH(NOLOCK)
            INSERT
              INTO GT_SCP0009_TMP_STD
                 ( DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , FROM_SITE
                 , INCOTERMS
                 , BOD_ID
                 , MEASURE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , TRANSPORT_MODE
                 , LT_DAY
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ)
            SELECT DISTINCT A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.TO_SITE
                 , A.FROM_SITE
                 , A.INCOTERMS
                 , A.BOD_ID
                 , A.MEASURE
                 , B.COLUMN_LABEL_NAME AS MEASURE_LABEL
                 , B.MEASURE_ORDER_NO AS MEASURE_ORDER_NO
                 , C.TRANSPORT_MODE
                 , C.LT_TOTAL AS LT_DAY
                 , NVL(NULLIF(RTRIM(A.ORIGIN_FROM_DIVISION_ID), ''), '/') AS ORIGIN_FROM_DIVISION_ID
                 , NVL(A.ORIGIN_TO_DIVISION_ID, '-') AS ORIGIN_TO_DIVISION_ID
                 , NVL(NULLIF(RTRIM(A.ELECTRODE_TYPE), ''), '/') AS ELECTRODE_TYPE
                 , P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE AS PLAN_TYPE
                 , P_SEQ AS SEQ
              FROM (SELECT DISTINCT IA.DIVISION_ID
                         , IA.BIZ_TYPE
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.TO_SITE
                         , IA.FROM_SITE
                         , IA.INCOTERMS
                         , IA.BOD_ID
                         , IA.MEASURE
                         , IA.ORIGIN_FROM_DIVISION_ID
                         , IA.ORIGIN_TO_DIVISION_ID
                         , IA.ELECTRODE_TYPE
                      FROM SCP_ANL_SHIPMENT_PLAN_FG IA
                     WHERE 1 = 1
                           /* BOD 2단계 개발 : FROM , TO 변경 */
                           --AND A.YYYYMMDD				= @p_plan_start_yyyymmdd
                       AND IA.YYYYMMDD                 >= P_FROM_YYYYMMDD
                       AND IA.YYYYMMDD                 <= P_TO_YYYYMMDD
                       AND IA.DIVISION_ID              = P_DIVISION_ID
                       AND IA.BIZ_TYPE                 = P_BIZ_TYPE
                       AND IA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                       AND IA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                       AND IA.PLAN_TYPE                = P_PLAN_TYPE
                       AND IA.SEQ = TO_NUMBER(P_SEQ)
                       AND (P_PROJECT_CODE IS NULL OR UPPER(TRIM(P_PROJECT_CODE)) = 'ALL' OR UPPER(IA.PROJECT_CODE) IN (SELECT UPPER(COLUMN_VALUE)
                                                                                                                          FROM TABLE(STRING_SPLIT(P_PROJECT_CODE, ','))))
                       AND (V_ITEM_ALL = 'Y' OR IA.ITEM_ID IN (SELECT COLUMN_VALUE
                                                                 FROM TABLE(V_ITEM_TAB)))
                       AND (P_FROMSITE IS NULL OR UPPER(TRIM(P_FROMSITE)) = 'ALL' OR IA.FROM_SITE IN (SELECT COLUMN_VALUE
                                                                                                        FROM TABLE(STRING_SPLIT(P_FROMSITE, ','))))
                       AND (P_TOSITE IS NULL OR UPPER(TRIM(P_TOSITE)) = 'ALL' OR IA.TO_SITE IN (SELECT COLUMN_VALUE
                                                                                                  FROM TABLE(STRING_SPLIT(P_TOSITE, ','))))
                       AND (P_ELECTYPE IS NULL OR UPPER(TRIM(P_ELECTYPE)) = 'ALL' OR IA.ELECTRODE_TYPE IN (SELECT COLUMN_VALUE
                                                                                                             FROM TABLE(STRING_SPLIT(P_ELECTYPE, ','))))) A
                 , GT_SCP0009_TMP_MEASURE B
                 , GT_SCP0009_BOD_PLAN_H C
             WHERE A.MEASURE     = B.COLUMN_NAME --TESTING!!!
               AND A.DIVISION_ID = C.DIVISION_ID(+)
               AND A.BOD_ID      = C.BOD_ID(+)
               AND A.FROM_SITE   = C.FROM_SITE(+)
               AND C.PLAN_SEQ(+) = TO_NUMBER(P_SEQ)
               AND C.PLAN_TYPE(+) = P_PLAN_TYPE
               AND C.PLAN_NAME(+) = P_PLAN_START_YYYYMMDD;

        ELSIF P_PLAN_START_YYYYMMDD < V_MIN_YYYYMMDD THEN

            -- BOD 2단계 개발 : VIEW 변경
            /*			 LEFT JOIN SCP_MST_BOD_N_V C WITH(NOLOCK)
			   ON ( CASE WHEN @P_DIVISION_ID IN ('EE','EE_UC') THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END )= C.DIVISION_ID
			  AND A.BOD_ID = C.BOD_ID 
			  AND A.FROM_SITE = C.FROM_SITE*/
            --TESTING!!!			 LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H C WITH(NOLOCK)
            INSERT
              INTO GT_SCP0009_TMP_STD
                 ( DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , FROM_SITE
                 , INCOTERMS
                 , BOD_ID
                 , MEASURE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , TRANSPORT_MODE
                 , LT_DAY
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ)
            SELECT DISTINCT A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.TO_SITE
                 , A.FROM_SITE
                 , A.INCOTERMS
                 , A.BOD_ID
                 , A.MEASURE
                 , B.COLUMN_LABEL_NAME AS MEASURE_LABEL
                 , B.MEASURE_ORDER_NO AS MEASURE_ORDER_NO
                 , C.TRANSPORT_MODE
                 , C.LT_TOTAL AS LT_DAY
                 , NVL(NULLIF(RTRIM(A.ORIGIN_FROM_DIVISION_ID), ''), '/') AS ORIGIN_FROM_DIVISION_ID
                 , NVL(A.ORIGIN_TO_DIVISION_ID, '-') AS ORIGIN_TO_DIVISION_ID
                 , NVL(NULLIF(RTRIM(A.ELECTRODE_TYPE), ''), '/') AS ELECTRODE_TYPE
                 , P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE AS PLAN_TYPE
                 , P_SEQ AS SEQ
              FROM (SELECT DISTINCT IA.DIVISION_ID
                         , IA.BIZ_TYPE
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.TO_SITE
                         , IA.FROM_SITE
                         , IA.INCOTERMS
                         , IA.BOD_ID
                         , IA.MEASURE
                         , IA.ORIGIN_FROM_DIVISION_ID
                         , IA.ORIGIN_TO_DIVISION_ID
                         , IA.ELECTRODE_TYPE
                      FROM HIST_SCP_ANL_SHIPMENT_PLAN_FG IA
                     WHERE 1                           = 1
                       AND IA.YYYYMMDD                 = P_PLAN_START_YYYYMMDD
                       AND IA.DIVISION_ID              = P_DIVISION_ID
                       AND IA.BIZ_TYPE                 = P_BIZ_TYPE
                       AND IA.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                       AND IA.PLAN_START_YYYYMMDD      = P_PLAN_START_YYYYMMDD
                       AND IA.PLAN_TYPE                = P_PLAN_TYPE
                       AND IA.SEQ = TO_NUMBER(P_SEQ)
                       AND (P_PROJECT_CODE IS NULL OR UPPER(TRIM(P_PROJECT_CODE)) = 'ALL' OR UPPER(IA.PROJECT_CODE) IN (SELECT UPPER(COLUMN_VALUE)
                                                                                                                          FROM TABLE(STRING_SPLIT(P_PROJECT_CODE, ','))))
                       AND (V_ITEM_ALL = 'Y' OR IA.ITEM_ID IN (SELECT COLUMN_VALUE
                                                                 FROM TABLE(V_ITEM_TAB)))
                       AND (P_FROMSITE IS NULL OR UPPER(TRIM(P_FROMSITE)) = 'ALL' OR IA.FROM_SITE IN (SELECT COLUMN_VALUE
                                                                                                        FROM TABLE(STRING_SPLIT(P_FROMSITE, ','))))
                       AND (P_TOSITE IS NULL OR UPPER(TRIM(P_TOSITE)) = 'ALL' OR IA.TO_SITE IN (SELECT COLUMN_VALUE
                                                                                                  FROM TABLE(STRING_SPLIT(P_TOSITE, ','))))
                       AND (P_ELECTYPE IS NULL OR UPPER(TRIM(P_ELECTYPE)) = 'ALL' OR IA.ELECTRODE_TYPE IN (SELECT COLUMN_VALUE
                                                                                                             FROM TABLE(STRING_SPLIT(P_ELECTYPE, ','))))) A
                 , GT_SCP0009_TMP_MEASURE B
                 , GT_SCP0009_BOD_PLAN_H C
             WHERE A.MEASURE     = B.COLUMN_NAME --TESTING!!!
               AND A.DIVISION_ID = C.DIVISION_ID(+)
               AND A.BOD_ID      = C.BOD_ID(+)
               AND A.FROM_SITE   = C.FROM_SITE(+)
               AND C.PLAN_SEQ(+) = TO_NUMBER(P_SEQ)
               AND C.PLAN_TYPE(+) = P_PLAN_TYPE
               AND C.PLAN_NAME(+) = P_PLAN_START_YYYYMMDD;

        END IF;

        DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_TMP_STD', NO_INVALIDATE => FALSE);

        /* 0값 데이터로 누락된 MEASURE 를 생성한다. (타이틀이라 수량은 0) */
        -- ##############################################################################
        -- 기준 날짜 정보 생성
        -- 조회 날짜 첫번째 일만 입력 한다
        -- ##############################################################################
        --##########################################################
        -- INSERT #TMP_SCP0009_STD SHIP_PLAN, SHIP_PLAN_AMEND
        --##########################################################
        INSERT
          INTO GT_SCP0009_TMP_ADD_MEASURE
             ( YYYYMMDD
             , DIVISION_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , INCOTERMS
             , MEASURE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , BOD_ID
             , LT_DAY
             , TRANSPORT_MODE
             , MEASURE_LABEL
             , MEASURE_ORDER_NO
             , ITEM_VALUE)
        SELECT NULL AS YYYYMMDD
             , A.DIVISION_ID
             , A.BIZ_TYPE
             , A.PROJECT_CODE
             , A.ITEM_ID
             , A.FROM_SITE
             , A.TO_SITE
             , A.INCOTERMS
             , A.MEASURE
             , A.ORIGIN_FROM_DIVISION_ID
             , A.ORIGIN_TO_DIVISION_ID
             , A.ELECTRODE_TYPE
             , A.BOD_ID
             , A.LT_DAY
             , A.TRANSPORT_MODE
             , A.MEASURE_LABEL
             , A.MEASURE_ORDER_NO
             , 0 AS ITEM_VALUE
          FROM GT_SCP0009_TMP_STD A
             , GT_SCP0009_TMP_STD B
         WHERE A.DIVISION_ID             = B.DIVISION_ID(+)
           AND A.PROJECT_CODE            = B.PROJECT_CODE(+)
           AND A.ITEM_ID                 = B.ITEM_ID(+)
           AND A.FROM_SITE               = B.FROM_SITE(+)
           AND A.TO_SITE                 = B.TO_SITE(+)
           AND A.MEASURE                 = B.MEASURE(+)
           AND A.ORIGIN_FROM_DIVISION_ID = B.ORIGIN_FROM_DIVISION_ID(+)
           AND A.ORIGIN_TO_DIVISION_ID   = B.ORIGIN_TO_DIVISION_ID(+)
           AND A.ELECTRODE_TYPE          = B.ELECTRODE_TYPE(+)
           AND NVL(A.INCOTERMS, '/') = NVL(B.INCOTERMS(+), '/')
           AND NVL(A.TRANSPORT_MODE, '/') = NVL(B.TRANSPORT_MODE(+), '/')
           AND NVL(A.BOD_ID, '/') = NVL(B.BOD_ID(+), '/');   /* BOD 2단계 개발 : 조건 추가 */

        INSERT
          INTO GT_SCP0009_ADD_CALENDAR
             ( YYYYMMDD
             , DIVISION_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , INCOTERMS
             , MEASURE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , BOD_ID
             , LT_DAY
             , TRANSPORT_MODE
             , MEASURE_LABEL
             , MEASURE_ORDER_NO
             , ITEM_VALUE)
        SELECT V_FROM_YYYYMMDD AS YYYYMMDD
             , DIVISION_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , INCOTERMS
             , CAST(MEASURE AS VARCHAR2(400 CHAR)) AS MEASURE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , BOD_ID
             , LT_DAY
             , TRANSPORT_MODE
             , CAST(MEASURE_LABEL AS VARCHAR2(300 CHAR)) AS MEASURE_LABEL
             , MEASURE_ORDER_NO
             , 0 AS ITEM_VALUE
          FROM GT_SCP0009_TMP_ADD_MEASURE;

        /* ##########################################################
           INSERT #TMP_SCP0009_STD SHIP_PLAN, SHIP_PLAN_AMEND
           ########################################################## */
        IF P_DIVISION_ID = V_DIV_ENERGY THEN

            INSERT
              INTO GT_SCP0009_ADD_CALENDAR
                 ( YYYYMMDD
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , INCOTERMS
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , BOD_ID
                 , LT_DAY
                 , TRANSPORT_MODE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , ITEM_VALUE)
            SELECT A.YYYYMMDD
                 , A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.FROM_SITE
                 , A.TO_SITE
                 , A.INCOTERMS
                 , A.MEASURE
                 , A.ORIGIN_FROM_DIVISION_ID
                 , A.ORIGIN_TO_DIVISION_ID
                 , A.ELECTRODE_TYPE
                 , A.BOD_ID
                 , A.LT_DAY
                 , A.TRANSPORT_MODE
                 , B.COLUMN_LABEL_NAME
                 , B.MEASURE_ORDER_NO
                 , A.ITEM_VALUE
              FROM (SELECT IA.YYYYMMDD
                         , IA.DIVISION_ID
                         , IA.BIZ_TYPE
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.FROM_SITE
                         , IA.TO_SITE
                         , IA.INCOTERMS
                         , CASE WHEN IA.MEASURE = 'SHIP_PLAN' THEN 'SHIP_PLAN_ENERGY'
                                WHEN IA.MEASURE = 'SHIP_PLAN_AMEND' THEN 'SHIP_PLAN_AMEND_ENERGY'
                            END AS MEASURE
                         , IA.ORIGIN_FROM_DIVISION_ID
                         , IA.ORIGIN_TO_DIVISION_ID
                         , IA.ELECTRODE_TYPE
                         , IA.BOD_ID
                         , IA.LT_DAY
                         , IA.TRANSPORT_MODE
                         , IA.MEASURE_LABEL
                         , IA.MEASURE_ORDER_NO
                         , IA.ITEM_VALUE
                      FROM GT_SCP0009_ADD_CALENDAR IA
                     WHERE IA.MEASURE IN ('SHIP_PLAN', 'SHIP_PLAN_AMEND')) A
                 , GT_SCP0009_TMP_MEASURE B
             WHERE A.MEASURE = B.COLUMN_NAME(+)
               AND B.COLUMN_NAME IN ('SHIP_PLAN_ENERGY', 'SHIP_PLAN_AMEND_ENERGY');

        END IF;

        /* 최종 Plan Data 생성 */
        /*	   LEFT JOIN SCP_MST_BOD_N_V B WITH(NOLOCK)
	     ON A.BOD_ID	= B.BOD_ID*/
        INSERT
          INTO GT_SCP0009_TMP_PLAN
             ( KEY_IDX
             , DIVISION_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , TO_SITE2
             , INCOTERMS
             , MEASURE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , QTY
             , BOD_ID
             , BOD_FROM_YYYYMMDD
             , BOD_TO_YYYYMMDD
             , LT_DAY
             , TRANSPORT_MODE
             , MEASURE_LABEL
             , MEASURE_ORDER_NO
             , FROM_YYYYMMDD
             , TO_YYYYMMDD
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , YYYYMMDD
             , YYYYMM
             , ISO_WEEK)
        SELECT A.DIVISION_ID||A.BIZ_TYPE||A.PROJECT_CODE||A.ITEM_ID||A.TO_SITE||A.INCOTERMS AS KEY_IDX
             , A.DIVISION_ID
             , A.BIZ_TYPE
             , A.PROJECT_CODE
             , A.ITEM_ID
             , A.FROM_SITE
             , A.TO_SITE
             , CASE WHEN SUBSTR(A.TO_SITE, -2) = '-S' THEN SUBSTR(A.TO_SITE, 1, LENGTH(RTRIM(A.TO_SITE)) - 2) ELSE A.TO_SITE END AS TO_SITE2
             , A.INCOTERMS
             , A.MEASURE
             , A.ORIGIN_FROM_DIVISION_ID
             , A.ORIGIN_TO_DIVISION_ID
             , A.ELECTRODE_TYPE
             , A.ITEM_VALUE AS QTY
             , A.BOD_ID
             , NVL(NULLIF(RTRIM(C.FROM_YYYYMMDD), ''), '/') AS BOD_FROM_YYYYMMDD /* BOD 2단계 */
             , NVL(NULLIF(RTRIM(C.TO_YYYYMMDD), ''), '/') AS BOD_TO_YYYYMMDD /* BOD 2단계 */
             , A.LT_DAY
             , A.TRANSPORT_MODE
             , A.MEASURE_LABEL
             , A.MEASURE_ORDER_NO
             , P_FROM_YYYYMMDD AS FROM_YYYYMMDD
             , P_TO_YYYYMMDD AS TO_YYYYMMDD
             , P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
             , P_PLAN_TYPE AS PLAN_TYPE
             , P_SEQ AS SEQ
             , 'D_'||A.YYYYMMDD AS YYYYMMDD
             , B.BASIS_YYYYMM AS YYYYMM
             , SUBSTR(B.BASIS_YYYYMM, -4)||B.ISO_WEEK AS ISO_WEEK
          FROM GT_SCP0009_ADD_CALENDAR A
             , SCM_SYS_CALENDAR_M B
             , GT_SCP0009_BOD_PLAN_H C
         WHERE A.YYYYMMDD = B.BASIS_YYYYMMDD --TESTING!!!
               /* BOD 2단계 : FROM , TO 추가 */
               --TESTING!!!	   LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H B WITH(NOLOCK)
           AND A.BOD_ID      = C.BOD_ID(+)
           AND A.DIVISION_ID = C.DIVISION_ID(+)
           AND C.PLAN_SEQ(+) = TO_NUMBER(P_SEQ)
           AND C.PLAN_TYPE(+) = P_PLAN_TYPE
           AND C.PLAN_NAME(+) = P_PLAN_START_YYYYMMDD;

        /* ======================== Result Start =============================== */

        -- 실적 포함 시
        IF V_RSLT_FLAG = 'Y' THEN

            P_LOAD_RESULT_SOURCE(P_DIVISION_ID   => P_DIVISION_ID
                               , P_BIZ_TYPE      => P_BIZ_TYPE
                               , P_FROM_YYYYMMDD => P_FROM_YYYYMMDD
                               , P_TO_YYYYMMDD   => P_TO_YYYYMMDD
                               , P_FROM_RESULT   => V_FROM_RESULT
                               , P_TO_RESULT     => V_TO_RESULT
                               , P_TITLE_YN      => 'Y');

            -- ##############################################################################
            -- Shipment Plan (Auto & Ess) 기준 실적 가져온다. by 고C, 장C
            -- ##############################################################################
            -- ERP 출하실적에서 CONFIRM_ID 존재, SSP_TYPE 대상 
            -- 20220316 수정
            -- D90: DO삭제 , D10:DO생성 
            --AND   E.EXFACTORY_DATE BETWEEN @p_from_yyyymmdd  AND @p_to_yyyymmdd
            -- 20220316 수정
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            -- 2022.06.09
            -- SCS (외주) 실적
            /*--------------------------------------------------------------------------
			 1. PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R  // SCM_DNM_SCS_SHIP_RESULT  i/f 테이블			 
			    , ATTR_05		AS CNFM_ID   -- confirm_id
				, MAX(ATTR_04)  AS SHIP_TO
				, MAX(ATTR_08)  AS TRANS_MODE
				, MAX(ATTR_09)  AS INCOTERMS
			---------------------------------------------------------------------------*/
            -- SCP 대상 ITEM만 
            --JOIN SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK)  --2022-08-19
            -- confirm_id
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            -- ERP 출하실적에서 CONFIRM_ID 없는 실적 
            -- SCP 대상 ITEM만 
            --SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE 
            -- D90: DO삭제 , D10:DO생성 
            --상품창고제외
            -- 사외 창고 제외 LOOKUP 관리
            -- ERP오더타입 제외 LOOKUP 관리
            /* 추가 */
            -- 2022.06.09
            -- SCP 대상 ITEM만 
            --JOIN SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK)  --2022-08-19
            -- confirm_id
            -- 20220106 PJ20209643 소형 OSP Pack Item 처리
            -- SSP출하계획 ( confirm된 계획) 
            --SCM_MST_SITE_ITEM SI WITH(NOLOCK) 
            --SCM_MST_SITE TS WITH(NOLOCK) 
            -- 20220106 PJ20209643 소형 OSP Pack Item 처리
            --2018.06.29
            --AND   QTY > 0  -- 2022-08-11
            -- * 2021.11.02   LWY
            --,      ISNULL(dbo.FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.FROM_SITE),X.FROM_SITE)   AS FROM_SITE 
            --,      ISNULL(dbo.FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.TO_SITE),X.TO_SITE)       AS TO_SITE 
            --,      CONVERT(VARCHAR(10),   CONVERT(DATETIME, X.YYYYMMDD,112), 23) AS YYYYMMDD 
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            --,      P.ITEM_ID         AS ITEM_ID 
            --,      P.TO_SITE AS TO_SITE
            --,        P.TO_SITE 
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            --,        P.ITEM_ID
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            --,      P.ITEM_ID         AS ITEM_ID 
            --,      P.TO_SITE         AS TO_SITE
            --,        P.TO_SITE 
            -- 20240627 E20240612-001030 실제 Item ID 로 조회
            --,        P.ITEM_ID 
            -- ##############################################################################
            -- Final 실적정보 생성
            -- ##############################################################################
            INSERT
              INTO GT_SCP0009_TMP_RSLT_TMP
                 ( DIVISION_ID
                 , COMPANY_ID
                 , TYPE
                 , ERP_SO_NO
                 , CONFIRM_ID
                 , ITEM_ID
                 , NICK_NAME
                 , FROM_SITE
                 , TO_SITE
                 , END_CUSTOMER
                 , QTY
                 , YYYYMMDD
                 , TRANSPORT_MODE
                 , INCOTERMS
                 , ETD_DATE
                 , ETA_DATE
                 , SHIP_TYPE
                 , PROJECT_CODE)
            SELECT A.DIVISION_ID
                 , B.COMPANY_ID AS COMPANY_ID
                 , C.SEGMENT2 AS TYPE
                 , A.ERP_SO_NO
                 , A.CONFIRM_ID
                 , A.ITEM_ID
                 , FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.ITEM_ID) AS NICK_NAME -- 20240627 E20240612-001030 실제 Item ID 로 조회
                 , A.FROM_SITE AS FROM_SITE
                 , A.TO_SITE AS TO_SITE -- 20240627 E20240612-001030 실제 Item ID 로 조회
                 , A.END_CUSTOMER
                 , A.QTY
                 , A.YYYYMMDD AS YYYYMMDD
                 , A.TRANSPORT_MODE
                 , A.INCOTERMS
                 , CASE WHEN REGEXP_LIKE(A.ETD_DATE, '^[0-9]{8}$') THEN TO_CHAR(TO_DATE(A.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') END AS ETD_DATE
                 , CASE WHEN REGEXP_LIKE(A.ETA_DATE, '^[0-9]{8}$') THEN TO_CHAR(TO_DATE(A.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') END AS ETA_DATE
                 , A.SHIP_TYPE --SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK) 
                 , A.PROJECT_CODE
              FROM (
                   --CONFIRM_ID ,날짜동일한 기준으로 계획정보의 FROM, TO SITE기준으로 실적 집계 
                       SELECT IA.DIVISION_ID AS DIVISION_ID, 'E' AS TYPE, XA.ERP_SO_NO AS ERP_SO_NO, XA.CONFIRM_ID AS CONFIRM_ID, XA.ITEM_ID AS ITEM_ID, IA.FROM_SITE AS FROM_SITE, XA.TO_SITE AS TO_SITE -- 20220316 수정
                       , NULL AS END_CUSTOMER, SUM(XA.RESULT_QTY) AS QTY, XA.YYYYMMDD AS YYYYMMDD, XA.TRANSPORT_MODE AS TRANSPORT_MODE, XA.INCOTERMS AS INCOTERMS, XA.ETD_DATE AS ETD_DATE, XA.ETA_DATE AS ETA_DATE, NULL AS SHIP_TYPE, XA.PROJECT_CODE AS PROJECT_CODE FROM GT_SCP0009_PLAN_SSP IA, GT_SCP0009_ERP_C_EXIST XA WHERE XA.DIVISION_ID = IA.DIVISION_ID AND XA.CONFIRM_ID = IA.CONFIRM_ID AND XA.YYYYMMDD = IA.YYYYMMDD GROUP BY IA.DIVISION_ID, XA.ERP_SO_NO, IA.FROM_SITE, XA.TO_SITE -- 20220316 수정
                       , XA.ITEM_ID, XA.TRANSPORT_MODE, XA.INCOTERMS, XA.ETD_DATE, XA.ETA_DATE, XA.YYYYMMDD, XA.CONFIRM_ID, XA.PROJECT_CODE UNION ALL
                   --CONFIRM_ID ,기준으로 날짜가 다른 계획정보의 FROM, TO SITE기준으로 실적 집계
                       SELECT IA.DIVISION_ID AS DIVISION_ID, 'E' AS TYPE, XA.ERP_SO_NO AS ERP_SO_NO, XA.CONFIRM_ID AS CONFIRM_ID, XA.ITEM_ID AS ITEM_ID, IA.FROM_SITE AS FROM_SITE, XA.TO_SITE AS TO_SITE -- 20220316 수정 
                       , NULL AS END_CUSTOMER, SUM(XA.RESULT_QTY) AS QTY, XA.YYYYMMDD AS YYYYMMDD, XA.TRANSPORT_MODE AS TRANSPORT_MODE, XA.INCOTERMS AS INCOTERMS, XA.ETD_DATE AS ETD_DATE, XA.ETA_DATE AS ETA_DATE, NULL AS SHIP_TYPE, XA.PROJECT_CODE AS PROJECT_CODE FROM GT_SCP0009_PLAN_SSP IA, GT_SCP0009_ERP_C_EXIST XA WHERE XA.DIVISION_ID = IA.DIVISION_ID AND XA.CONFIRM_ID = IA.CONFIRM_ID AND XA.YYYYMMDD <> IA.YYYYMMDD GROUP BY IA.DIVISION_ID, XA.ERP_SO_NO, IA.FROM_SITE, XA.TO_SITE -- 20220316 수정 
                       , XA.ITEM_ID, XA.TRANSPORT_MODE, XA.INCOTERMS, XA.ETD_DATE, XA.ETA_DATE, XA.YYYYMMDD, XA.CONFIRM_ID, XA.PROJECT_CODE UNION ALL
                   --CONFIRM_ID 없는 실적 
                       SELECT DIVISION_ID AS DIVISION_ID, 'E' AS TYPE, ERP_SO_NO AS ERP_SO_NO, NULL AS CONFIRM_ID, ITEM_ID AS ITEM_ID, FROM_SITE AS FROM_SITE, TO_SITE AS TO_SITE, NULL AS END_CUSTOMER, QTY AS QTY, YYYYMMDD AS YYYYMMDD, TRANSPORT_MODE AS TRANSPORT_MODE, INCOTERMS AS INCOTERMS, ETD_DATE AS ETD_DATE, ETA_DATE AS ETA_DATE, NULL AS SHIP_TYPE, PROJECT_CODE AS PROJECT_CODE FROM GT_SCP0009_ERP_C_NON UNION ALL SELECT DIVISION_ID AS DIVISION_ID, 'P' AS TYPE, ERP_SO_NO AS ERP_SO_NO, CONFIRM_ID AS CONFIRM_ID, ITEM_ID AS ITEM_ID, FROM_SITE AS FROM_SITE, TO_SITE AS TO_SITE, END_CUSTOMER AS END_CUSTOMER, QTY AS QTY, YYYYMMDD AS YYYYMMDD, TRANSPORT_MODE AS TRANSPORT_MODE, INCOTERMS AS INCOTERMS, ETD_DATE AS ETD_DATE, ETA_DATE AS ETA_DATE, NULL AS SHIP_TYPE, NULL AS PROJECT_CODE FROM GT_SCP0009_PLAN_SSP
                   --WHERE P.YYYYMMDD BETWEEN  @p_from_yyyymmdd  AND @p_to_yyyymmdd 
                       WHERE 1 = 1 AND YYYYMMDD >= V_FROM_RESULT AND YYYYMMDD < V_TO_RESULT) A
                 , SCM_MST_SITE B
                 , SCM_ADM_LOOKUP_MASTER_DETAIL C
                 , SSP_MST_MODEL_USER D
             WHERE B.DIVISION_ID     = A.DIVISION_ID
               AND B.SCM_SITE_ID     = A.FROM_SITE
               AND C.SEGMENT1        = A.TYPE
               AND D.DIVISION_ID(+) = A.DIVISION_ID
               AND D.FROM_SITE(+) = A.FROM_SITE
               AND D.ITEM_ID(+) = A.ITEM_ID
               AND D.VALID_YN(+) = 'Y'
               AND B.OPERATION_GROUP <> 'E'
               AND C.LOOKUP_TYPE = 'SSP_SHIPMENT_RESULT_TYPE' /* LOOKUP에 등록된 공정만 */
                   -- LOOKUP에 등록된 공정만 
               AND C.VALID_YN    = 'Y'
               AND A.DIVISION_ID = P_DIVISION_ID
               AND A.TYPE = 'E' /* Result(ERP) */
               AND (P_FROMSITE IS NULL OR UPPER(TRIM(P_FROMSITE)) = 'ALL' OR A.FROM_SITE IN (SELECT COLUMN_VALUE
                                                                                               FROM TABLE(STRING_SPLIT(P_FROMSITE, ','))))
                   /* 2026.11.04 Model 조건 성능 — 원문: AND (P_ITEM_ID  IS NULL OR UPPER(TRIM(P_ITEM_ID)) = 'ALL' OR A.ITEM_ID   IN (SELECT COLUMN_VALUE FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_ITEM_ID, '')))); */
               AND (V_ITEM_ALL = 'Y' OR A.ITEM_ID IN (SELECT COLUMN_VALUE
                                                        FROM TABLE(V_ITEM_TAB)));

            INSERT
              INTO GT_SCP0009_RSLT_TMP2
                 ( FROM_SITE
                 , TO_SITE
                 , TRANSPORT_MODE
                 , INCOTERMS
                 , YYYYMMDD)
            SELECT FROM_SITE
                 , TO_SITE
                 , TRANSPORT_MODE
                 , INCOTERMS
                 , YYYYMMDD
              FROM GT_SCP0009_TMP_RSLT_TMP
             GROUP BY FROM_SITE
                    , TO_SITE
                    , TRANSPORT_MODE
                    , INCOTERMS
                    , YYYYMMDD;

            --TESTING : OK
            --select * from #TMP_SCP0009_RSLT_TMP2;return;
            INSERT
              INTO GT_SCP0009_BOD_PLAN_H0
                 ( DIVISION_ID
                 , PLAN_NAME
                 , PLAN_TYPE
                 , PLAN_SEQ
                 , ORG_DIVISION_ID
                 , BOD_ID
                 , FROM_SITE
                 , TO_SITE
                 , INCOTERMS
                 , TRANSPORT_MODE
                 , LT_TOTAL
                 , FROM_YYYYMMDD
                 , TO_YYYYMMDD)
            SELECT A.DIVISION_ID
                 , A.PLAN_NAME
                 , A.PLAN_TYPE
                 , A.PLAN_SEQ
                 , A.ORG_DIVISION_ID
                 , A.BOD_ID
                 , A.FROM_SITE
                 , A.TO_SITE
                 , A.INCOTERMS
                 , A.TRANSPORT_MODE
                 , A.LT_TOTAL
                 , A.FROM_YYYYMMDD
                 , A.TO_YYYYMMDD
              FROM SCP_ANL_BOD_N_V_PLAN_H A
                 , GT_SCP0009_RSLT_TMP2 B
             WHERE A.FROM_SITE      = B.FROM_SITE
               AND A.TO_SITE        = B.TO_SITE
               AND A.TRANSPORT_MODE = B.TRANSPORT_MODE
               AND A.INCOTERMS      = B.INCOTERMS
               AND B.YYYYMMDD       >= A.FROM_YYYYMMDD
               AND B.YYYYMMDD       <= A.TO_YYYYMMDD;

            DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_BOD_PLAN_H0', NO_INVALIDATE => FALSE);

            --TESTING : OK
            --select * from #TMPSCP0009_RESULT_TEMP0;return;
            -- BOD 2단계 개발 : VIEW 변경 및 FROM, TO 조건 추가
            --LEFT JOIN SCP_MST_BOD_N_V B
            --TESTING!!!	   LEFT JOIN SCP_ANL_BOD_N_V_PLAN_H B WITH(NOLOCK)
            --TESTING!!!
            --ON R.DIVISION_ID		= (CASE WHEN @P_DIVISION_ID IN ('EE','EE_UC') THEN B.ORG_DIVISION_ID ELSE B.DIVISION_ID END )
            --JOIN SCM_MST_FINAL_ITEM_V D 
            --ON  R.DIVISION_ID = D.DIVISION_ID 
            --AND R.ITEM_ID = D.ITEM_ID 
            --AND D.OPERATION_GROUP_ID IN (SELECT TOKEN FROM DBO.STRING_SPLIT(@V_OPERATION_GROUP_ID, ','))
            INSERT INTO GT_SCP0009_TMP_RSLT
            (
                KEY_IDX
              , DIVISION_ID
              , BIZ_TYPE
              , PROJECT_CODE
              , ITEM_ID
              , FROM_SITE
              , TO_SITE
              , TO_SITE2
              , INCOTERMS
              , MEASURE
              , ORIGIN_FROM_DIVISION_ID
              , ORIGIN_TO_DIVISION_ID
              , ELECTRODE_TYPE
              , QTY
              , BOD_ID
              , BOD_FROM_YYYYMMDD
              , BOD_TO_YYYYMMDD
              , LT_DAY
              , TRANSPORT_MODE
              , MEASURE_LABEL
              , MEASURE_ORDER_NO
              , FROM_YYYYMMDD
              , TO_YYYYMMDD
              , PLAN_START_YYYYMMDD
              , PLAN_TYPE
              , SEQ
              , YYYYMMDD
              , YYYYMM
              , ISO_WEEK
            )
            -- Final Result
            SELECT A.DIVISION_ID || P_BIZ_TYPE || NVL(NULLIF(RTRIM(A.PROJECT_CODE),''), '/') || NVL(NULLIF(RTRIM(A.ITEM_ID),''), '/') || NVL(NULLIF(RTRIM(A.TO_SITE),''), '/') || NVL(NULLIF(RTRIM(A.INCOTERMS),''), '/')  AS KEY_IDX
                 , A.DIVISION_ID
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.ITEM_ID
                 , A.FROM_SITE                      AS FROM_SITE
                 , A.TO_SITE                        AS TO_SITE
                 , CASE WHEN SUBSTR(A.TO_SITE, -2) = '-S' THEN SUBSTR(A.TO_SITE, 1, LENGTH(RTRIM(A.TO_SITE)) - 2) ELSE A.TO_SITE END  AS TO_SITE2
                 , A.INCOTERMS
                 , A.MEASURE
                 , A.DIVISION_ID                    AS ORIGIN_FROM_DIVISION_ID
                 , A.DIVISION_ID                    AS ORIGIN_TO_DIVISION_ID
                 , NVL(NULLIF(RTRIM(D.ELECTRODE_TYPE),''), '/')       AS ELECTRODE_TYPE
                 , A.QTY
                 , NVL(NULLIF(RTRIM(A.BOD_ID),''), '/')               AS BOD_ID
                 , NVL(A.BOD_FROM_YYYYMMDD, '-')    AS BOD_FROM_YYYYMMDD
                 , NVL(A.BOD_TO_YYYYMMDD, '-')      AS BOD_TO_YYYYMMDD
                 , NVL(D.LT_DAY, '/')               AS LT_DAY
                 , A.TRANSPORT_MODE
                 , A.MEASURE_LABEL
                 , NVL(B.MEASURE_ORDER_NO, '-')     AS MEASURE_ORDER_NO
                 , P_FROM_YYYYMMDD                  AS FROM_YYYYMMDD
                 , P_TO_YYYYMMDD                    AS TO_YYYYMMDD
                 , P_PLAN_START_YYYYMMDD            AS PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE                      AS PLAN_TYPE
                 , P_SEQ                            AS SEQ
                 , 'D_' || A.EXFACTORY_DATE         AS YYYYMMDD
                 , C.BASIS_YYYYMM                   AS YYYYMM
                 , SUBSTR(C.BASIS_YYYYMM, -4) || C.ISO_WEEK     AS ISO_WEEK
              FROM (SELECT IA.DIVISION_ID
                         , P_BIZ_TYPE                       AS BIZ_TYPE
                         , IA.PROJECT_CODE
                         , IA.ITEM_ID
                         , IA.FROM_SITE
                         , IA.TO_SITE
                         , IA.INCOTERMS
                         /* SHIP_PLAN_AMEND 가 SHIP_PLAN 보다 문자열 길어서 TEMP INSERT 시 오류 때문에 순서바꿈 */
                         , 'SHIP_PLAN_AMEND'                AS MEASURE
                         , IA.DIVISION_ID                   AS ORIGIN_FROM_DIVISION_ID
                         , IA.DIVISION_ID                   AS ORIGIN_TO_DIVISION_ID
                         , IA.TRANSPORT_MODE
                         , 'Ship Plan Amend'                AS MEASURE_LABEL
                         , IA.YYYYMMDD                      AS EXFACTORY_DATE    -- EXFACTORY_DATE
                         , XA.BOD_ID                        AS BOD_ID
                         , XA.FROM_YYYYMMDD                 AS BOD_FROM_YYYYMMDD
                         , XA.TO_YYYYMMDD                   AS BOD_TO_YYYYMMDD
                         , 0                                AS QTY              /* EXFACTORY_QTY */
                      FROM GT_SCP0009_TMP_RSLT_TMP IA
                         , (SELECT CASE WHEN V_EE_YN = 'Y' THEN SA.ORG_DIVISION_ID ELSE SA.DIVISION_ID END  AS JOIN_DIVISION_ID    --div_commonization
                                 , SA.FROM_SITE
                                 , SA.TO_SITE
                                 , SA.TRANSPORT_MODE
                                 , SA.INCOTERMS
                                 , SA.FROM_YYYYMMDD
                                 , SA.TO_YYYYMMDD
                                 , SA.BOD_ID
                              FROM GT_SCP0009_BOD_PLAN_H0 SA) XA
                     WHERE IA.DIVISION_ID     = XA.JOIN_DIVISION_ID(+)
                       AND IA.FROM_SITE       = XA.FROM_SITE(+)
                       AND IA.TO_SITE         = XA.TO_SITE(+)
                       AND IA.TRANSPORT_MODE  = XA.TRANSPORT_MODE(+)
                       AND IA.INCOTERMS       = XA.INCOTERMS(+)
                       AND IA.YYYYMMDD       >= XA.FROM_YYYYMMDD(+)
                       AND IA.YYYYMMDD       <= XA.TO_YYYYMMDD(+)
                     GROUP BY IA.DIVISION_ID
                            , IA.PROJECT_CODE
                            , IA.ITEM_ID
                            , IA.FROM_SITE
                            , IA.TO_SITE
                            , IA.INCOTERMS
                            , IA.TRANSPORT_MODE
                            , IA.YYYYMMDD
                            , XA.BOD_ID
                            , XA.FROM_YYYYMMDD
                            , XA.TO_YYYYMMDD
                   ) A
                 , GT_SCP0009_TMP_MEASURE B
                 , SCM_SYS_CALENDAR_M C
                 , GT_SCP0009_TMP_STD D
             WHERE A.MEASURE          = B.COLUMN_NAME
               AND A.EXFACTORY_DATE   = C.BASIS_YYYYMMDD
               AND A.BOD_ID           = D.BOD_ID(+)
               AND A.ITEM_ID          = D.ITEM_ID(+)
               AND A.PROJECT_CODE     = D.PROJECT_CODE(+)
               /* 2021.12.02   LWY */
               --AND 'SHIP_PLAN' = B.MEASURE
               AND A.MEASURE          = D.MEASURE(+);

            /* SHIP_PLAN_AMEND -> SHIP_PLAN  Copy....... */
            SELECT MAX(MEASURE_ORDER_NO)
              INTO V_SHIP_PLAN_ORDER_NO
              FROM GT_SCP0009_TMP_MEASURE
             WHERE COLUMN_NAME = 'SHIP_PLAN';

            IF V_SHIP_PLAN_ORDER_NO IS NOT NULL THEN

                -- ##############################################################################
                -- ##############################################################################
                INSERT
                  INTO GT_SCP0009_TMP_RSLT
                     ( KEY_IDX
                     , DIVISION_ID
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , FROM_SITE
                     , TO_SITE
                     , TO_SITE2
                     , INCOTERMS
                     , MEASURE
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , QTY
                     , BOD_ID
                     , BOD_FROM_YYYYMMDD
                     , BOD_TO_YYYYMMDD
                     , LT_DAY
                     , TRANSPORT_MODE
                     , MEASURE_LABEL
                     , MEASURE_ORDER_NO
                     , FROM_YYYYMMDD
                     , TO_YYYYMMDD
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , YYYYMMDD
                     , YYYYMM
                     , ISO_WEEK)
                SELECT KEY_IDX
                     , DIVISION_ID
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , ITEM_ID
                     , FROM_SITE
                     , TO_SITE
                     , TO_SITE2
                     , INCOTERMS
                     , 'SHIP_PLAN' /* MEASURE */
                     , ORIGIN_FROM_DIVISION_ID
                     , ORIGIN_TO_DIVISION_ID
                     , ELECTRODE_TYPE
                     , QTY
                     , BOD_ID
                     , BOD_FROM_YYYYMMDD
                     , BOD_TO_YYYYMMDD
                     , LT_DAY
                     , TRANSPORT_MODE
                     , 'Ship Plan' /* MEASURE LABEL */
                     , V_SHIP_PLAN_ORDER_NO
                     , FROM_YYYYMMDD
                     , TO_YYYYMMDD
                     , PLAN_START_YYYYMMDD
                     , PLAN_TYPE
                     , SEQ
                     , YYYYMMDD
                     , YYYYMM
                     , ISO_WEEK
                  FROM GT_SCP0009_TMP_RSLT;

            END IF;

        END IF;  /* IF(@v_RSLT_FLAG = 'Y') */

        /* ======================== Result END   =============================== */

        /* RSLT + PLAN */
        IF V_RSLT_FLAG = 'Y' THEN

            V_SOURCE_TABLE := 'GT_SCP0009_TMP_FNL_RSLT_PLAN';

            -- RSLT + PLAN
            INSERT
              INTO GT_SCP0009_TMP_FNL_RSLT_PLAN
                 ( KEY_IDX
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , TO_SITE2
                 , INCOTERMS
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , QTY
                 , BOD_ID
                 , BOD_FROM_YYYYMMDD
                 , BOD_TO_YYYYMMDD
                 , LT_DAY
                 , TRANSPORT_MODE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , FROM_YYYYMMDD
                 , TO_YYYYMMDD
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , YYYYMMDD
                 , YYYYMM
                 , ISO_WEEK)
            SELECT KEY_IDX
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , TO_SITE2
                 , INCOTERMS
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , QTY
                 , BOD_ID
                 , BOD_FROM_YYYYMMDD
                 , BOD_TO_YYYYMMDD
                 , LT_DAY
                 , TRANSPORT_MODE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , FROM_YYYYMMDD
                 , TO_YYYYMMDD
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , YYYYMMDD
                 , YYYYMM
                 , ISO_WEEK
              FROM GT_SCP0009_TMP_PLAN
             UNION
            SELECT KEY_IDX
                 , DIVISION_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , TO_SITE2
                 , INCOTERMS
                 , MEASURE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , QTY
                 , BOD_ID
                 , BOD_FROM_YYYYMMDD
                 , BOD_TO_YYYYMMDD
                 , LT_DAY
                 , TRANSPORT_MODE
                 , MEASURE_LABEL
                 , MEASURE_ORDER_NO
                 , FROM_YYYYMMDD
                 , TO_YYYYMMDD
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , YYYYMMDD
                 , YYYYMM
                 , ISO_WEEK
              FROM GT_SCP0009_TMP_RSLT;

            DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_TMP_FNL_RSLT_PLAN', NO_INVALIDATE => FALSE);

        ELSE

            V_SOURCE_TABLE := 'GT_SCP0009_TMP_PLAN';

        END IF;

        COMMIT;

        /********************************************************************************
        * PIVOIT처리
        ********************************************************************************/
        -- PIVOIT 대상 날짜문자열 생성
        /*SELECT  @mQry_sum = @mQry_sum+','+ CASE WHEN CHARINDEX('M_', yyyymmdd) =1 THEN  'convert(numeric(15,2),SUM(CASE WHEN yyyymm=RIGHT('''+yyyymmdd+''',6) THEN '+@mDAY_QTY+' END)) AS ' + yyyymmdd
													WHEN CHARINDEX('W_', yyyymmdd) =1 THEN  'convert(numeric(15,2),SUM(CASE WHEN iso_week=RIGHT('''+yyyymmdd+''',6) THEN '+@mDAY_QTY+' END)) AS ' + yyyymmdd
											        WHEN CHARINDEX('D_', yyyymmdd) =1 THEN  'convert(numeric(15,2),SUM(CASE WHEN yyyymmdd='''+yyyymmdd+''' THEN '+@mDAY_QTY+'  END)) AS ' + yyyymmdd
									         END +''+CHAR(10)*/
        --SELECT  @mQry_sum = @mQry_sum+','+ CASE WHEN CHARINDEX('M_', yyyymmdd) =1 THEN  'SUM(CASE WHEN yyyymm=RIGHT('''+yyyymmdd+''',6) THEN '+@mDAY_QTY+' END) AS ' + yyyymmdd
        --							WHEN CHARINDEX('W_', yyyymmdd) =1 THEN  'SUM(CASE WHEN iso_week=RIGHT('''+yyyymmdd+''',6) THEN '+@mDAY_QTY+' END) AS ' + yyyymmdd
        --					        WHEN CHARINDEX('D_', yyyymmdd) =1 THEN  'SUM(CASE WHEN yyyymmdd='''+yyyymmdd+''' THEN '+@mDAY_QTY+'  END) AS ' + yyyymmdd
        --			   END +''+CHAR(10)
        P_MAKE_PIVOT_COLUMNS(P_FROM_YYYYMMDD => P_FROM_YYYYMMDD
                           , P_TO_YYYYMMDD   => P_TO_YYYYMMDD
                           , P_BUCKET        => UPPER(V_BUCKET)    -- 2021.10.05 : UI 속도 개선
                           , P_TITLE_YN      => 'Y'
                           , O_QRY_SUM       => V_QRY_SUM);

        P_MAKE_OUTER_SELECT(P_DIVISION_ID         => P_DIVISION_ID
                          , P_PLAN_START_YYYYMMDD => P_PLAN_START_YYYYMMDD
                          , P_TEAM_ID             => P_TEAM_ID
                          , P_EE_YN               => V_EE_YN
                          , P_SOURCE_TABLE        => V_SOURCE_TABLE
                          , P_QRY_SUM             => V_QRY_SUM
                          , O_SQL                 => V_SQL);

        -- 2021.10.05 : UI 속도 개선
        -- 20230411 ENERGY (UI 셀병합 위해서 문자열 AND Null일 경우 공백으로 처리 필요)
        --IF @p_division_id NOT IN ('EE','EE_UC')
        IF P_DEBUG_MODE = 'T' THEN
            FOR I IN 0 .. TRUNC((DBMS_LOB.GETLENGTH(V_SQL) - 1) / 4000)    --div_commonization
            LOOP
                DBMS_OUTPUT.PUT_LINE(DBMS_LOB.SUBSTR(V_SQL, 4000, I * 4000 + 1));
            END LOOP;
        --SET @mEXEC = @mEXEC+' 			  , H.FROM_YYYYMMDD		AS BOD_FROM_YYYYMMDD								'+CHAR(10); -- BOD 2단계 개발 : FROM , TO 추가
        --SET @mEXEC = @mEXEC+' 			  , H.TO_YYYYMMDD		AS BOD_TO_YYYYMMDD									'+CHAR(10); -- BOD 2단계 개발 : FROM , TO 추가
        END IF;

        OPEN O_RC1 FOR V_SQL;

        /* 수정가능여부 구간 조회 */
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        -- BOD 2단계
        -- BOD 2단계
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        --SET @mEXEC = @mEXEC+'       FROM #TMP_SCP0009_RESULT a																	'+CHAR(10);
        -- BOD 2단계 : FROM, TO 추가
        --SET @mEXEC = @mEXEC+'	   GROUP BY key_idx, division_id, biz_type, project_code, item_id,to_site,to_site2,incoterms,  from_site,bod_id ,transport_mode, lt_day,origin_from_division_id, origin_to_division_id, electrode_type, measure,measure_order_no,measure_label ,plan_start_yyyymmdd, plan_type, seq,from_yyyymmdd,to_yyyymmdd'+CHAR(10) ;
        -- 20230411 ENERGY / only div = 82 ess
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        /*add start jahn1501*/
        /*end*/
        /********** DEPT NAME START **********/
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        --IF @p_division_id NOT IN ('EE','EE_UC')
        --div_commonization
        -- 20241113 E20241105-000454 : 소형외 사업부도 소형과 동일하게 Site 의 부서 대신 Site Itme의 Owner 부서 기준으로 표시
        --div_commonization
        /*
			IF @p_division_id NOT IN (SELECT DIVISION_ID FROM dbo.FN_GET_DIVISION_DIV('EE')) --div_commonization
				SET @mEXEC = @mEXEC+'				   ON  CASE WHEN a.DIVISION_ID = ''40'' THEN f.DEPT_ID ELSE d.DEPT_ID END  = g.DEPT_ID 					'+CHAR(10);
			ELSE 
				SET @mEXEC = @mEXEC+'				   ON  CASE WHEN a.origin_to_division_id = ''40'' THEN f.DEPT_ID ELSE d.DEPT_ID END  = g.DEPT_ID 					'+CHAR(10);
		    */
        -- BOD 2단계 개발 시작
        --SET @mEXEC = @mEXEC+'			LEFT JOIN SCP_MST_BOD_N_V H WITH(NOLOCK) 		'+CHAR(10);
        --SET @mEXEC = @mEXEC+'				   ON A.BOD_ID = H.BOD_ID 					'+CHAR(10);
        -- BOD 2단계 개발 끝
        /********** DEPT NAME END **********/
        -----------------------------------------------------------
        -- DEBUG QRY 출력
        -----------------------------------------------------------
        -----------------------------------------------------------
        --TESTING : OK
        --exec debug_log @mEXEC, 'T';return;
        OPEN O_RC2 FOR
            SELECT CASE
                       WHEN P_PLAN_START_YYYYMMDD < TO_CHAR(TRUNC(SYSDATE) - (MOD(TRUNC(SYSDATE) - DATE '1900-01-07', 7) + 1) - 5, 'YYYYMMDD') THEN 'N'
                       ELSE 'Y'
                   END                                      AS IS_EDITABLE
                 , A.PLAN_NAME
                 , A.PLAN_SEQ
                 , A.PLAN_TYPE
                 , A.CONFIRM_FLAG
                 , A.PLAN_START_YYYYMMDD
                 , A.PLAN_STATUS
                 , A.CONFIRM_YN
                 , A.PLAN_TYPE_SEQ
                 , B.BASIS_START_DATE
                 , TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') AS PLAN_START_DATE
              FROM (SELECT IA.PLAN_NAME
                         , XA.PLAN_SEQ
                         , XA.PLAN_TYPE
                         , SA.CONFIRM_FLAG
                         , IA.PLAN_NAME AS PLAN_START_YYYYMMDD
                         , XA.PLAN_STATUS
                         , NVL(XA.CONFIRM_FLAG, 'N') AS CONFIRM_YN
                         , CASE XA.PLAN_TYPE
                                WHEN 'PR' THEN 0
                                WHEN 'MA' THEN 1
                                WHEN 'SE' THEN 2
                                WHEN 'FN' THEN 3
                            END AS PLAN_TYPE_SEQ
                      FROM SCM_MST_PLAN_DETAIL XA
                         , SCM_MST_MODELING YA
                         , SCM_MST_PLAN IA
                         , SCP_PLAN_VERSION_V SA
                     WHERE YA.MODELING_ID = XA.MODELING_ID
                       AND YA.DIVISION_ID = XA.DIVISION_ID
                       AND IA.DIVISION_ID = XA.DIVISION_ID
                       AND IA.PLAN_CYCLE  = YA.PLAN_CYCLE
                       AND IA.PLAN_ID     = XA.PLAN_ID
                       AND XA.DIVISION_ID = SA.DIVISION_ID
                       AND XA.PLAN_TYPE   = SA.PLAN_TYPE
                       AND XA.PLAN_SEQ    = SA.PLAN_SEQ
                       AND IA.PLAN_NAME   = SA.PLAN_START_YYYYMMDD
                       AND YA.PLAN_CYCLE  = 'WEEKLY'
                       AND XA.PLAN_TYPE IN ('PR', 'MA', 'SE', 'FN', 'TE')
                       AND XA.DISPLAY_YN  = 'Y'
                       AND XA.DIVISION_ID = P_DIVISION_ID
                       AND IA.PLAN_NAME   = P_PLAN_START_YYYYMMDD) A
                 , (SELECT BASIS_START_DATE
                      FROM SCM_SYS_CALENDAR_M
                     WHERE BASIS_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD')) B;

        /* 05/25 FIX 추가관련 */
        OPEN O_RC3 FOR
            /*
	declare @p_item_id nvarchar(100)='ACEN1042I-A1',
	@p_project_code nvarchar(100) ='A15HC2006'
	*/
            -- FIX 추가관련
            SELECT DIVISION_ID||BIZ_TYPE||PROJECT_CODE||ITEM_ID||TO_SITE||INCOTERMS AS KEY_IDX
                 , FIX_ID
                 , FROM_SITE
                 , INCOTERMS
                 , BOD_ID
                 , 'D_'||YYYYMMDD AS YYYYMMDD
              FROM SCP_ANL_SHIPMENT_PLAN_FIX
             WHERE DIVISION_ID = P_DIVISION_ID
               AND BIZ_TYPE    = P_BIZ_TYPE
               AND YYYYMMDD    >= P_FROM_YYYYMMDD
               AND YYYYMMDD <= P_TO_YYYYMMDD
               AND (V_ITEM_ALL = 'Y' OR ITEM_ID IN (SELECT COLUMN_VALUE
                                                      FROM TABLE(V_ITEM_TAB)))
               AND (P_PROJECT_CODE IS NULL OR UPPER(TRIM(P_PROJECT_CODE)) = 'ALL' OR V_ITEM_ALL = 'Y' OR ITEM_ID IN (SELECT COLUMN_VALUE
                                                                                                                       FROM TABLE(V_ITEM_TAB)))
             ORDER BY KEY_IDX
                    , DIVISION_ID
                    , BIZ_TYPE
                    , ITEM_ID
                    , TO_SITE
                    , PROJECT_CODE
                    , INCOTERMS
                    , FROM_SITE
                    , BOD_ID;

    EXCEPTION
        WHEN OTHERS THEN
            PR_SCM_SYS_LOG_BATCH(P_PROGRAM_NAME  => $$PLSQL_UNIT || '.P_SCP0009_GET_SHIP_PLAN_FG_TITLE_PARAL'
                               , P_LOG_TYPE      => 'ERROR'
                               , P_LOG_COUNT     => NULL
                               , P_LOG_MESSAGE   => SQLERRM
                               , P_DESCRIPTION   => NULL
                               , P_EVENT_DATE    => SYSDATE
                               , P_IN_PARA_DATA  => V_PARA
                               , P_SQL_ERR_CODE  => TO_CHAR(SQLCODE)
                               , P_SQL_ERR_MSG   => SQLERRM
                               , P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
            RAISE;

    END P_SCP0009_GET_SHIP_PLAN_FG_TITLE_PARAL;


    /* ==============================================================================================
       SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING
       ============================================================================================== */
    PROCEDURE P_SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING
    (
        P_DIVISION_ID               IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD       IN  VARCHAR2,
        P_PLAN_TYPE                 IN  VARCHAR2,
        P_SEQ                       IN  NUMBER,
        P_ITEM_ID                   IN  VARCHAR2,
        P_ORIGIN_FROM_DIVISION_ID   IN  VARCHAR2,
        P_ORIGIN_TO_DIVISION_ID     IN  VARCHAR2,
        P_ELECTRODE_TYPE            IN  VARCHAR2,
        P_BIZ_TYPE                  IN  VARCHAR2,
        P_TO_SITE                   IN  VARCHAR2,
        P_DUEDATE                   IN  VARCHAR2,
        P_PROJECT_CODE              IN  VARCHAR2,
        O_RC1                       OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING
 * Description  : Shipment Plan - pegging 조회
 *===================================================================================================
 *   Date			In Charge		Description
 *===================================================================================================
 * 2018/05/17		KYH				Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018/07/12		KYH				신규 컬럼 추가 조회. (ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE)
 * 2018/08/14		YHW				PROJECT CODE 문제로 안나오는 오류 수정(조인조건)
 * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환

 EX)
 EXEC SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING @p_division_id='81', @p_plan_start_yyyymmdd='20180514', @p_plan_type='MA', @p_seq=2, 
	@p_item_id='ACPP1015U-B1', @p_origin_from_division_id='' , @p_origin_to_division_id='', @p_electrode_type='', @p_biz_type='A', @p_to_site='BAE_US_ENC', @p_duedate='20180528'

 */
    BEGIN

        --AND A.ORIGIN_FROM_DIVISION_ID = @p_origin_from_division_id
        --AND A.ORIGIN_TO_DIVISION_ID =@p_origin_to_division_id
        --AND A.ELECTRODE_TYPE = @p_electrode_type
        OPEN O_RC1 FOR
            SELECT A.PEGGING_OPERATION_CODE
                 , B.SEGMENT2 AS PEGGING_OPERATION
                 , A.ITEM_ID
                 , NVL(A.ORIGIN_FROM_DIVISION_ID, '-') AS ORIGIN_FROM_DIVISION_ID
                 , A.FROM_SITE
                 , NVL(A.ORIGIN_TO_DIVISION_ID, '-') AS ORIGIN_TO_DIVISION_ID
                 , A.TO_SITE
                 , A.DUE_DATE
                 , A.PLAN_START_DATE
                 , A.PLAN_END_DATE
                 , FN_GET_LOOKUP_CODE_DESC('BIZ_TYPE', A.OPERATION_GROUP) AS OPERATION_GROUP
                 , NVL(A.ELECTRODE_TYPE, '-') AS ELECTRODE_TYPE
                 , A.REQUIRED_QTY
                 , A.PLANNED_QTY
                 , A.PROBLEM_TYPE AS PROBLEM_TYPE
                 , A.LPST
                 , A.STOCK_PLAN_LOT_ID
              FROM SCP_ANL_PROBLEM_REPORT_PEGGING A
                 , SCM_ADM_LOOKUP_MASTER_DETAIL B
             WHERE A.PEGGING_OPERATION_CODE = B.SEGMENT1(+)
               AND B.LOOKUP_TYPE(+) = 'PEGGING_OPERATION'
               AND FN_SCM_SPLIT(A.ENG_DEMAND_ID, 2, '::') = P_PROJECT_CODE
               AND A.DIVISION_ID            = P_DIVISION_ID
               AND A.PLAN_START_YYYYMMDD    = P_PLAN_START_YYYYMMDD
               AND A.PLAN_TYPE              = P_PLAN_TYPE
               AND A.SEQ = P_SEQ
                   /* and a.pegging_operation_code in ('ALLOC','PSHIP','CSHIP','ESHIP') */
               AND A.OPERATION_GROUP = P_BIZ_TYPE
               AND A.TO_SITE         = P_TO_SITE
               AND A.ITEM_ID         = P_ITEM_ID
               AND A.DUE_DATE = TO_TIMESTAMP(P_DUEDATE, 'YYYYMMDD')
                   /* AND A.ORIGIN_FROM_DIVISION_ID = @p_origin_from_division_id
                  AND A.ORIGIN_TO_DIVISION_ID   = @p_origin_to_division_id
                  AND A.ELECTRODE_TYPE          = @p_electrode_type */
               AND NVL(A.ELECTRODE_TYPE, '-') = NVL(P_ELECTRODE_TYPE, '-');

    --DECLARE @mEXEC NVARCHAR(MAX) = '';
    --DECLARE @v_SEQ nvarchar(50) = convert(nvarchar(50) , @p_SEQ);
    --SET @mEXEC = @mEXEC+'	SELECT																						'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.pegging_operation_code ,																'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		b.segment2 as PEGGING_OPERATION ,														'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.item_id ,																				'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		ISNULL(NULLIF(a.ORIGIN_FROM_DIVISION_ID,'''') , ''-'') as ORIGIN_FROM_DIVISION_ID ,					'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.FROM_SITE ,																			'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		ISNULL(NULLIF(a.ORIGIN_TO_DIVISION_ID,'''') , ''-'') as ORIGIN_TO_DIVISION_ID ,						'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.to_site ,																				'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.DUE_DATE ,																			'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.PLAN_START_DATE ,																		'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.PLAN_END_DATE ,																		'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		dbo.FN_GET_LOOKUP_CODE_DESC(''BIZ_TYPE'', a.OPERATION_GROUP) as OPERATION_GROUP ,		'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		ISNULL(NULLIF(a.ELECTRODE_TYPE,''''), ''-'') AS ELECTRODE_TYPE ,									'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.REQUIRED_QTY ,																		'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.PLANNED_QTY ,																			'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.PROBLEM_TYPE AS PROBLEM_TYPE ,														'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.LPST ,																				'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		a.STOCK_PLAN_LOT_ID																		'+CHAR(10);
    --SET @mEXEC = @mEXEC+'	FROM SCP_ANL_PROBLEM_REPORT_PEGGING (nolock) a												'+CHAR(10);
    --SET @mEXEC = @mEXEC+'	LEFT JOIN SCM_ADM_LOOKUP_MASTER_DETAIL (nolock) b on b.lookup_type=''PEGGING_OPERATION''	'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.pegging_operation_code = b.SEGMENT1												'+CHAR(10);
    --SET @mEXEC = @mEXEC+'	WHERE a.DIVISION_ID = ''' + @p_division_id + '''											'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.PLAN_START_YYYYMMDD = ''' + @p_Plan_Start_yyyymmdd + '''										'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.PLAN_TYPE = ''' + @p_PLAN_TYPE + '''															'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.SEQ = ' + @v_SEQ + '																		'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.PEGGING_OPERATION_CODE in (''ALLOC'',''PSHIP'',''CSHIP'',''ESHIP'')				'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.OPERATION_GROUP = ''' + @p_biz_type + '''														'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.TO_SITE = ''' + @p_to_site + '''															'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.ITEM_ID = ''' + @p_item_id + '''																'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and a.DUE_DATE = CONVERT(DATETIME , '''+ @p_duedate + ''')											'+CHAR(10);
    --SET @mEXEC = @mEXEC+'		and dbo.fn_scm_split(a.[eng_demand_id],2,''::'') = ''' + @p_project_code + '''						'+CHAR(10);
    --IF @p_division_id = 'EE'
    --	--SET @mEXEC = @mEXEC+'		AND A.ORIGIN_TO_DIVISION_ID = ''' + @p_origin_to_division_id + '''								'+CHAR(10);
    --	--IF NOT(@p_electrode_type = '' OR @p_electrode_type IS NULL OR @p_electrode_type = '-')
    --	--	SET @mEXEC = @mEXEC+'		AND A.ORIGIN_FROM_DIVISION_ID = ''' + @p_origin_from_division_id + '''							'+CHAR(10);
    --	IF NOT(@p_electrode_type = '' OR @p_electrode_type IS NULL OR @p_electrode_type = '-')
    --		SET @mEXEC = @mEXEC+'		AND A.ELECTRODE_TYPE = ''' + @p_electrode_type + '''												'+CHAR(10);
    --EXEC (@mEXEC);
    --DECLARE @POS INT =1;
    --	DECLARE @LEN INT =LEN(@mEXEC);
    --	WHILE @POS <= @LEN
    --		PRINT SUBSTRING(@mEXEC,@POS,4000);
    --		SET @POS = @POS+4000;
    END P_SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING;


    /* ==============================================================================================
       SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM
       ============================================================================================== */
    PROCEDURE P_SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM
    (
        P_DIVISION_ID           IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_PLAN_TYPE             IN  VARCHAR2,
        P_SEQ                   IN  NUMBER,
        P_ITEM_ID               IN  VARCHAR2,
        P_PROJECT_CODE          IN  VARCHAR2,
        --, @p_biz_type				nvarchar(1)
        P_TO_SITE               IN  VARCHAR2,
        P_DUEDATE               IN  VARCHAR2,
        O_RC1                   OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM
 * Description  : Plan Problem 조회
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2018/08/20	hwyoon			Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
    BEGIN

        OPEN O_RC1 FOR
            SELECT PROBLEM_SEQ
                 , ENG_PROBLEM_TYPE
                 , ENG_PROBLEM_DESC
                 , REQUEST_TIME
                 , RESPONSE_TIME
                 , CAST(PROBLEM_QTY AS NUMBER(10)) AS PROBLEM_QTY
                   /* , CREATED_BY
                    , CREATION_DATE
                    , LAST_UPDATED_BY
                    , LAST_UPDATE_DATE */
                   --, a.CREATED_BY
                   --, a.CREATION_DATE
                   --, a.LAST_UPDATED_BY
                   --, a.LAST_UPDATE_DATE
              FROM SCP_ANL_PROBLEM_REPORT_DESC
             WHERE 1                   = 1
               AND FN_SCM_SPLIT(ENG_DEMAND_ID, 1, '::') = P_ITEM_ID
               AND FN_SCM_SPLIT(ENG_DEMAND_ID, 2, '::') = P_PROJECT_CODE
               AND FN_SCM_SPLIT(ENG_DEMAND_ID, 3, '::') = P_TO_SITE
               AND FN_SCM_SPLIT(ENG_DEMAND_ID, 6, '::') = P_DUEDATE
               AND DIVISION_ID         = P_DIVISION_ID
               AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
               AND PLAN_TYPE           = P_PLAN_TYPE
               AND SEQ = P_SEQ
                   /* and REQUEST_TIME = CONVERT(DATETIME , @p_duedate)
                  AND eng_demand_id		= @p_eng_demand_id
                  AND eng_problem_type    = @p_problemtype */
                   --and REQUEST_TIME = CONVERT(DATETIME , @p_duedate)
                   --AND eng_demand_id		= @p_eng_demand_id
                   --AND eng_problem_type    = @p_problemtype
             ORDER BY PROBLEM_SEQ;

    END P_SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM;


    /* ==============================================================================================
       SCP0011_GET_LAST_PLAN_VERSION
       ============================================================================================== */
    PROCEDURE P_SCP0011_GET_LAST_PLAN_VERSION
    (
        P_DIVISION_ID   IN  VARCHAR2,
        O_RC1           OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : SCP0011_GET_LAST_PLAN_VERSION
 * Description  : PLAN VERSION 기본값 조회
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018/02/20   PJS    			Initial Release  전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * ex)
 * EXEC [SCP0011_GET_LAST_PLAN_VERSION] @p_division_id='81'
 */
        V_PLAN_VERSION  VARCHAR2(100 CHAR);
    BEGIN

        V_PLAN_VERSION := FN_GET_SCP_LAST_PLAN_VERSION_ID(P_DIVISION_ID);

        OPEN O_RC1 FOR
            SELECT FN_SCM_SPLIT(V_PLAN_VERSION, 1, '-') AS PLAN_START_YYYYMMDD
                 , FN_SCM_SPLIT(V_PLAN_VERSION, 2, '-') AS PLAN_TYPE
                 , TO_CHAR(TO_NUMBER(FN_SCM_SPLIT(V_PLAN_VERSION, 3, '-') DEFAULT NULL ON CONVERSION ERROR)) AS PLAN_SEQ
              FROM DUAL;

    END P_SCP0011_GET_LAST_PLAN_VERSION;


    /* ==============================================================================================
       SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX
       ============================================================================================== */
    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_FIX
    (
        P_ACTIVE_FLAG               IN  VARCHAR2,
        P_DIVISION_ID               IN  VARCHAR2,
        P_BIZ_TYPE                  IN  VARCHAR2,
        P_ITEM_ID                   IN  VARCHAR2,
        P_TO_SITE                   IN  VARCHAR2,
        P_FROM_SITE                 IN  VARCHAR2,
        P_PROJECT_CODE              IN  VARCHAR2,
        P_INCOTERMS                 IN  VARCHAR2,
        P_BOD_ID                    IN  VARCHAR2,
        P_YYYYMMDD                  IN  VARCHAR2,
        P_QTY                       IN  VARCHAR2,
        P_ORIGIN_FROM_DIVISION_ID   IN  VARCHAR2,
        P_ORIGIN_TO_DIVISION_ID     IN  VARCHAR2,
        P_ELECTRODE_TYPE            IN  VARCHAR2,
        P_FIX_REASON                IN  VARCHAR2,
        P_USER_ID                   IN  VARCHAR2,
        P_DEBUG_MODE                IN  VARCHAR2 DEFAULT 'F',
        O_RC1                       OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX
 * Description  : SHIPMENT PLAN FG FIX 등록,수정
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2018/05/24   KYH				Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018/07/19	KYH				신규 컬럼 추가 조회. (ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE) 
 * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
        V_ACTIVE_FLAG               VARCHAR2(4000 CHAR);
        V_DIVISION_ID               VARCHAR2(4000 CHAR);
        V_BIZ_TYPE                  VARCHAR2(4000 CHAR);
        V_ITEM_ID                   VARCHAR2(4000 CHAR);
        V_TO_SITE                   VARCHAR2(4000 CHAR);
        V_FROM_SITE                 VARCHAR2(4000 CHAR);
        V_PROJECT_CODE              VARCHAR2(4000 CHAR);
        V_INCOTERMS                 VARCHAR2(4000 CHAR);
        V_BOD_ID                    VARCHAR2(4000 CHAR);
        V_YYYYMMDD                  VARCHAR2(4000 CHAR);
        V_QTY                       VARCHAR2(4000 CHAR);
        V_ORIGIN_FROM_DIVISION_ID   VARCHAR2(4000 CHAR);
        V_ORIGIN_TO_DIVISION_ID     VARCHAR2(4000 CHAR);
        V_ELECTRODE_TYPE            VARCHAR2(4000 CHAR);
        V_FIX_REASON                VARCHAR2(4000 CHAR);
        V_LAST_UPDATED_BY           VARCHAR2(4000 CHAR) := P_USER_ID;
        V_FIX_ID                    VARCHAR2(4000 CHAR);
        V_DELIMITER                 VARCHAR2(1 CHAR) := '^';
        V_MAX_LOOP_CNT              PLS_INTEGER := 0;
        V_MST_LOOP_CNT              PLS_INTEGER := 0;
        V_PK_CNT                    PLS_INTEGER := 0;
        V_SEQ                       NUMBER;
        /* LOG 용 변수 설정 */
        V_PROGRAM_NAME              VARCHAR2(150 CHAR) := 'SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX';
        V_LOG_TYPE                  VARCHAR2(30 CHAR);      /* START/END/ERROR/... */
        V_N_LOG_COUNT               PLS_INTEGER := 0;
        V_LOG_MESSAGE               VARCHAR2(1000 CHAR);
        V_DESCRIPTION               VARCHAR2(500 CHAR);
        V_EVENT_DATE                DATE;
        /* 예외처리 변수 설정 */
        V_ERR_CODE                  VARCHAR2(20 CHAR);
        V_ERR_MESSAGE               VARCHAR2(4000 CHAR);
    BEGIN

        /* 시작 LOG */
        --SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        V_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

        /* 프로시저 LOOP 길이를 판단 */
        V_MAX_LOOP_CNT := SCM_ARR_SPL_CNT(P_ACTIVE_FLAG, V_DELIMITER);

        WHILE NVL(LENGTH(P_ACTIVE_FLAG), 0) > 0
          AND V_MST_LOOP_CNT < V_MAX_LOOP_CNT
        LOOP

            /* @mst_loop_cnt 1증가 */
            V_MST_LOOP_CNT := V_MST_LOOP_CNT + 1;

            /* 각 컬럼들에 대한 스플릿처리로직 스타트 */
            --SELECT @mst_loop_cnt,'@mst_loop_cnt'		
            V_ACTIVE_FLAG             := SCM_ARR_SPL_VAL(P_ACTIVE_FLAG            , V_DELIMITER, V_MST_LOOP_CNT);
            V_DIVISION_ID             := SCM_ARR_SPL_VAL(P_DIVISION_ID            , V_DELIMITER, V_MST_LOOP_CNT);
            V_BIZ_TYPE                := SCM_ARR_SPL_VAL(P_BIZ_TYPE               , V_DELIMITER, V_MST_LOOP_CNT);
            V_ITEM_ID                 := SCM_ARR_SPL_VAL(P_ITEM_ID                , V_DELIMITER, V_MST_LOOP_CNT);
            V_TO_SITE                 := SCM_ARR_SPL_VAL(P_TO_SITE                , V_DELIMITER, V_MST_LOOP_CNT);
            V_FROM_SITE               := SCM_ARR_SPL_VAL(P_FROM_SITE              , V_DELIMITER, V_MST_LOOP_CNT);
            V_PROJECT_CODE            := SCM_ARR_SPL_VAL(P_PROJECT_CODE           , V_DELIMITER, V_MST_LOOP_CNT);
            V_INCOTERMS               := SCM_ARR_SPL_VAL(P_INCOTERMS              , V_DELIMITER, V_MST_LOOP_CNT);
            V_BOD_ID                  := SCM_ARR_SPL_VAL(P_BOD_ID                 , V_DELIMITER, V_MST_LOOP_CNT);
            V_YYYYMMDD                := SCM_ARR_SPL_VAL(P_YYYYMMDD               , V_DELIMITER, V_MST_LOOP_CNT);
            V_QTY                     := SCM_ARR_SPL_VAL(P_QTY                    , V_DELIMITER, V_MST_LOOP_CNT);
            V_ORIGIN_FROM_DIVISION_ID := SCM_ARR_SPL_VAL(P_ORIGIN_FROM_DIVISION_ID, V_DELIMITER, V_MST_LOOP_CNT);
            V_ORIGIN_TO_DIVISION_ID   := SCM_ARR_SPL_VAL(P_ORIGIN_TO_DIVISION_ID  , V_DELIMITER, V_MST_LOOP_CNT);
            V_ELECTRODE_TYPE          := SCM_ARR_SPL_VAL(P_ELECTRODE_TYPE         , V_DELIMITER, V_MST_LOOP_CNT);
            V_FIX_REASON              := P_FIX_REASON;

            IF P_DEBUG_MODE = 'T' THEN
                DBMS_OUTPUT.PUT_LINE('V_MST_LOOP_CNT = ' || TO_CHAR(V_MST_LOOP_CNT));
                DBMS_OUTPUT.PUT_LINE('=================================================');
                DBMS_OUTPUT.PUT_LINE('V_ACTIVE_FLAG   = ''' || V_ACTIVE_FLAG   || '''');
                DBMS_OUTPUT.PUT_LINE('V_DIVISION_ID   = ''' || V_DIVISION_ID   || '''');
                DBMS_OUTPUT.PUT_LINE('V_BIZ_TYPE      = ''' || V_BIZ_TYPE      || '''');
                DBMS_OUTPUT.PUT_LINE('V_ITEM_ID       = ''' || V_ITEM_ID       || '''');
                DBMS_OUTPUT.PUT_LINE('V_TO_SITE       = ''' || V_TO_SITE       || '''');
                DBMS_OUTPUT.PUT_LINE('V_FROM_SITE     = ''' || V_FROM_SITE     || '''');
                DBMS_OUTPUT.PUT_LINE('V_PROJECT_CODE  = ''' || V_PROJECT_CODE  || '''');
                DBMS_OUTPUT.PUT_LINE('V_INCOTERMS     = ''' || V_INCOTERMS     || '''');
                DBMS_OUTPUT.PUT_LINE('V_BOD_ID        = ''' || V_BOD_ID        || '''');
                DBMS_OUTPUT.PUT_LINE('V_YYYYMMDD      = ''' || V_YYYYMMDD      || '''');
                DBMS_OUTPUT.PUT_LINE('V_QTY           = ''' || V_QTY           || '''');
                DBMS_OUTPUT.PUT_LINE('V_ORIGIN_FROM_DIVISION_ID = ''' || V_ORIGIN_FROM_DIVISION_ID || '''');
                DBMS_OUTPUT.PUT_LINE('V_ORIGIN_TO_DIVISION_ID   = ''' || V_ORIGIN_TO_DIVISION_ID   || '''');
                DBMS_OUTPUT.PUT_LINE('V_ELECTRODE_TYPE          = ''' || V_ELECTRODE_TYPE          || '''');
                DBMS_OUTPUT.PUT_LINE('V_FIX_REASON    = ''' || V_FIX_REASON    || '''');
                DBMS_OUTPUT.PUT_LINE('P_USER_ID       = ''' || P_USER_ID       || '''');
            END IF;

            /* 기존 데이타 존재여부 조회 */
            SELECT COUNT(*)
              INTO V_PK_CNT
              FROM SCP_ANL_SHIPMENT_PLAN_FIX
             WHERE 1                       = 1
               AND DIVISION_ID             = V_DIVISION_ID
               AND BIZ_TYPE                = V_BIZ_TYPE
               AND ITEM_ID                 = V_ITEM_ID
               AND TO_SITE                 = V_TO_SITE
               AND FROM_SITE               = V_FROM_SITE
               AND PROJECT_CODE            = V_PROJECT_CODE
               AND INCOTERMS               = V_INCOTERMS
               AND BOD_ID                  = V_BOD_ID
               AND YYYYMMDD                = V_YYYYMMDD
               AND ORIGIN_FROM_DIVISION_ID = V_ORIGIN_FROM_DIVISION_ID
               AND ORIGIN_TO_DIVISION_ID   = V_ORIGIN_TO_DIVISION_ID
               AND ELECTRODE_TYPE          = V_ELECTRODE_TYPE;

            /* 입력, 수정 모드 결정 */
            IF V_ACTIVE_FLAG != 'D' THEN
                IF V_PK_CNT > 0 THEN
                    V_ACTIVE_FLAG := 'M';
                ELSE
                    V_ACTIVE_FLAG := 'I';
                END IF;
            END IF;

            /* FIX_KEY 생성 */
            IF V_ACTIVE_FLAG = 'I' THEN

                SELECT SEQ1_SCP_ANL_SHIPMENT_PLAN_FIX.NEXTVAL
                  INTO V_SEQ
                  FROM DUAL;

                V_FIX_ID := 'F' || V_YYYYMMDD || LPAD(TO_CHAR(V_SEQ), 11, '0');

            ELSE

                SELECT MAX(FIX_ID)
                  INTO V_FIX_ID
                  FROM SCP_ANL_SHIPMENT_PLAN_FIX
                 WHERE 1                       = 1
                   AND DIVISION_ID             = V_DIVISION_ID
                   AND BIZ_TYPE                = V_BIZ_TYPE
                   AND ITEM_ID                 = V_ITEM_ID
                   AND TO_SITE                 = V_TO_SITE
                   AND FROM_SITE               = V_FROM_SITE
                   AND PROJECT_CODE            = V_PROJECT_CODE
                   AND INCOTERMS               = V_INCOTERMS
                   AND BOD_ID                  = V_BOD_ID
                   AND YYYYMMDD                = V_YYYYMMDD
                   AND ORIGIN_FROM_DIVISION_ID = V_ORIGIN_FROM_DIVISION_ID
                   AND ORIGIN_TO_DIVISION_ID   = V_ORIGIN_TO_DIVISION_ID
                   AND ELECTRODE_TYPE          = V_ELECTRODE_TYPE;

            END IF;

            IF V_QTY IS NULL THEN
                V_QTY := NULL;
            END IF;

            P_FIX_HIST(P_FIX_ID                  => V_FIX_ID
                     , P_DIVISION_ID             => V_DIVISION_ID
                     , P_BIZ_TYPE                => V_BIZ_TYPE
                     , P_ITEM_ID                 => V_ITEM_ID
                     , P_TO_SITE                 => V_TO_SITE
                     , P_FROM_SITE               => V_FROM_SITE
                     , P_PROJECT_CODE            => V_PROJECT_CODE
                     , P_INCOTERMS               => V_INCOTERMS
                     , P_BOD_ID                  => V_BOD_ID
                     , P_YYYYMMDD                => V_YYYYMMDD
                     , P_QTY                     => V_QTY
                     , P_ORIGIN_FROM_DIVISION_ID => V_ORIGIN_FROM_DIVISION_ID
                     , P_ORIGIN_TO_DIVISION_ID   => V_ORIGIN_TO_DIVISION_ID
                     , P_ELECTRODE_TYPE          => V_ELECTRODE_TYPE
                     , P_FIX_REASON              => V_FIX_REASON
                     , P_CREATED_BY              => V_LAST_UPDATED_BY
                     , P_CREATION_DATE           => V_EVENT_DATE
                     , P_LAST_UPDATED_BY         => V_LAST_UPDATED_BY);

            IF V_MST_LOOP_CNT > 0 THEN

                IF V_ACTIVE_FLAG = 'I' THEN

                    INSERT
                      INTO SCP_ANL_SHIPMENT_PLAN_FIX
                         ( FIX_ID
                         , DIVISION_ID
                         , BIZ_TYPE
                         , ITEM_ID
                         , TO_SITE
                         , FROM_SITE
                         , PROJECT_CODE
                         , INCOTERMS
                         , BOD_ID
                         , YYYYMMDD
                         , QTY
                         , ORIGIN_FROM_DIVISION_ID
                         , ORIGIN_TO_DIVISION_ID
                         , ELECTRODE_TYPE
                         , FIX_REASON
                         , CREATED_BY
                         , CREATION_DATE
                         , LAST_UPDATED_BY
                         , LAST_UPDATE_DATE)
                    VALUES
                         ( V_FIX_ID
                         , V_DIVISION_ID
                         , V_BIZ_TYPE
                         , V_ITEM_ID
                         , V_TO_SITE
                         , V_FROM_SITE
                         , V_PROJECT_CODE
                         , V_INCOTERMS
                         , V_BOD_ID
                         , V_YYYYMMDD
                         , TO_NUMBER(V_QTY DEFAULT NULL ON CONVERSION ERROR)
                         , V_ORIGIN_FROM_DIVISION_ID
                         , V_ORIGIN_TO_DIVISION_ID
                         , V_ELECTRODE_TYPE
                         , V_FIX_REASON
                         , V_LAST_UPDATED_BY
                         , V_EVENT_DATE
                         , V_LAST_UPDATED_BY
                         , V_EVENT_DATE);

                ELSIF V_ACTIVE_FLAG = 'M' THEN

                    UPDATE SCP_ANL_SHIPMENT_PLAN_FIX
                       SET QTY = TO_NUMBER(V_QTY DEFAULT NULL ON CONVERSION ERROR)
                         , FIX_REASON = V_FIX_REASON
                         , LAST_UPDATED_BY = V_LAST_UPDATED_BY
                         , LAST_UPDATE_DATE = V_EVENT_DATE
                     WHERE 1                       = 1
                       AND DIVISION_ID             = V_DIVISION_ID
                       AND BIZ_TYPE                = V_BIZ_TYPE
                       AND ITEM_ID                 = V_ITEM_ID
                       AND TO_SITE                 = V_TO_SITE
                       AND FROM_SITE               = V_FROM_SITE
                       AND PROJECT_CODE            = V_PROJECT_CODE
                       AND INCOTERMS               = V_INCOTERMS
                       AND BOD_ID                  = V_BOD_ID
                       AND YYYYMMDD                = V_YYYYMMDD
                       AND ORIGIN_FROM_DIVISION_ID = V_ORIGIN_FROM_DIVISION_ID
                       AND ORIGIN_TO_DIVISION_ID   = V_ORIGIN_TO_DIVISION_ID
                       AND ELECTRODE_TYPE          = V_ELECTRODE_TYPE;

                ELSIF V_ACTIVE_FLAG = 'D' THEN

                    DELETE
                      FROM SCP_ANL_SHIPMENT_PLAN_FIX
                     WHERE DIVISION_ID             = V_DIVISION_ID
                       AND BIZ_TYPE                = V_BIZ_TYPE
                       AND ITEM_ID                 = V_ITEM_ID
                       AND TO_SITE                 = V_TO_SITE
                       AND FROM_SITE               = V_FROM_SITE
                       AND PROJECT_CODE            = V_PROJECT_CODE
                       AND INCOTERMS               = V_INCOTERMS
                       AND BOD_ID                  = V_BOD_ID
                       AND YYYYMMDD                = V_YYYYMMDD
                       AND ORIGIN_FROM_DIVISION_ID = V_ORIGIN_FROM_DIVISION_ID
                       AND ORIGIN_TO_DIVISION_ID   = V_ORIGIN_TO_DIVISION_ID
                       AND ELECTRODE_TYPE          = V_ELECTRODE_TYPE;

                END IF;

            END IF;

        END LOOP;   /* END OF WHILE */

        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '';
        V_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

        COMMIT;

        /* 결과코드, 결과 카운트 반환 */
        OPEN O_RC1 FOR
            SELECT 'S' AS RESULT_CODE
                 , V_MAX_LOOP_CNT AS RESULT_CNT
              FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_CODE    := TO_CHAR(SQLCODE);
            V_ERR_MESSAGE := SQLERRM;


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
                 , LAST_UPDATED_BY)
            VALUES
                 ( V_PROGRAM_NAME
                 , 'ERROR'
                 , NULL
                 , V_ERR_MESSAGE
                 , NULL
                 , SYSDATE
                 , SYSDATE
                 , V_PROGRAM_NAME
                 , SYSDATE
                 , V_PROGRAM_NAME);

            COMMIT;

            /* error코드, error 메시지 반환 */
            OPEN O_RC1 FOR
                -- error코드, errror 메시지 반환
                SELECT 'F' AS RESULT_CODE
                     , '['||V_ERR_CODE||']'||V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL;

    --SELECT '[' + Convert(NVARCHAR(10), ERROR_NUMBER()) + ']' + ERROR_MESSAGE();
    END P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_FIX;


    /* ==============================================================================================
       SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET
       ============================================================================================== */
    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET
    (
        P_SCP0009   IN  T_SCP0009_TAB,
        O_RC1       OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET
 * Description  : SHIPMENT PLAN FG FIX 등록,수정
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2019/05/24   yhw				[CSR ID:4010290] SCP UI 생산/출하 계획 저장속도 개선
 * 2021.10.18	khj79			[PJ20209643] LGES Digital SCM Level.3 달성을 위한 개선 (Phase.3) - 주차 fix 를 위한 @SCP0009.p_bucket_type 컬럼 추가
 * 2022/04/29   chaan			81_UC, EE_UC 추가로 DIVSION 크기 확장
 * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 
 */
        V_MAX_LOOP_CNT      VARCHAR2(50 CHAR);
        /* LOG 용 변수 설정 */
        V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET';
        V_LOG_TYPE          VARCHAR2(30 CHAR);
        V_N_LOG_COUNT       PLS_INTEGER := 0;
        V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
        V_DESCRIPTION       VARCHAR2(500 CHAR);
        V_EVENT_DATE        DATE;
        /* 실행시간 확인용 */
        V_START_TIME        DATE := SYSDATE;
        V_EXEC_TIME         VARCHAR2(10 CHAR) := '';
        V_SCP0009_HIST      T_SCP0009_TAB;
        /* 예외처리 변수 설정 */
        V_ERR_CODE          VARCHAR2(20 CHAR);
        V_ERR_MESSAGE       VARCHAR2(4000 CHAR);
    BEGIN

        DELETE
          FROM GT_SCP0009_FIX;

        /* 시작 LOG */
        -- START/END/ERROR/...
        --'00:00';   
        /********************************************************************************
	* 임시테이블만들기
	********************************************************************************/
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        V_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

        INSERT
          INTO GT_SCP0009_FIX
             ( P_ACTIVE_FLAG
             , P_DIVISION_ID
             , P_PLAN_START_YYYYMMDD
             , P_PLAN_TYPE
             , P_SEQ
             , P_BIZ_TYPE
             , P_ITEM_ID
             , P_TO_SITE
             , P_FROM_SITE
             , P_PROJECT_CODE
             , P_INCOTERMS
             , P_BOD_ID
             , P_YYYYMMDD
             , P_QTY
             , P_ORIGIN_FROM_DIVISION_ID
             , P_ORIGIN_TO_DIVISION_ID
             , P_ELECTRODE_TYPE
             , P_FIX_REASON
             , P_BUCKET_TYPE
             , P_USER_ID
             , DEBUG_MODE
             , FIX_ID)
        SELECT P_ACTIVE_FLAG
             , P_DIVISION_ID
             , P_PLAN_START_YYYYMMDD /* 2021.10.18 : 주차 fix 를 위한 컬럼 추가 */
               -- 2021.10.18 : 주차 fix 를 위한 컬럼 추가
             , P_PLAN_TYPE /* 2021.10.18 : 주차 fix 를 위한 컬럼 추가 */
               -- 2021.10.18 : 주차 fix 를 위한 컬럼 추가
             , P_SEQ /* 2021.10.18 : 주차 fix 를 위한 컬럼 추가 */
               -- 2021.10.18 : 주차 fix 를 위한 컬럼 추가
             , P_BIZ_TYPE
             , P_ITEM_ID
             , P_TO_SITE
             , P_FROM_SITE
             , P_PROJECT_CODE
             , P_INCOTERMS
             , P_BOD_ID
             , P_YYYYMMDD
             , P_QTY
             , P_ORIGIN_FROM_DIVISION_ID
             , P_ORIGIN_TO_DIVISION_ID
             , P_ELECTRODE_TYPE
             , P_FIX_REASON
             , P_BUCKET_TYPE /* 2021.10.18 : 주차 fix 를 위한 @SCP0009.p_bucket_type 컬럼 추가 */
               -- 2021.10.18 : 주차 fix 를 위한 @SCP0009.p_bucket_type 컬럼 추가
             , P_LAST_UPDATED_BY
             , DEBUG_MODE
             , NULL
          FROM TABLE(P_SCP0009);

        /* 2021.10.18 : 주차 fix UI 에서 fix 처리 시 0 으로 전달. SCP_ANL_SHIPMENT_PLAN_FG 값으로 update 한다 */
        UPDATE GT_SCP0009_FIX A
           SET A.P_QTY = (SELECT TO_CHAR(MAX(B.QTY))
                            FROM SCP_ANL_SHIPMENT_PLAN_FG B
                           WHERE B.PLAN_START_YYYYMMDD_DATE = TO_DATE(A.P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                             AND B.DIVISION_ID              = A.P_DIVISION_ID
                             AND B.PLAN_START_YYYYMMDD      = A.P_PLAN_START_YYYYMMDD
                             AND B.PLAN_TYPE                = A.P_PLAN_TYPE
                             AND B.SEQ                      = TO_NUMBER(A.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                             AND B.YYYYMMDD                 = A.P_YYYYMMDD
                             AND B.BIZ_TYPE                 = A.P_BIZ_TYPE
                             AND B.ITEM_ID                  = A.P_ITEM_ID
                             AND B.PROJECT_CODE             = A.P_PROJECT_CODE
                             AND B.TO_SITE                  = A.P_TO_SITE
                             AND B.FROM_SITE                = A.P_FROM_SITE
                             AND B.INCOTERMS                = A.P_INCOTERMS
                             AND B.BOD_ID                   = A.P_BOD_ID
                             AND B.MEASURE                  = 'SHIP_PLAN_AMEND')
         WHERE A.P_BUCKET_TYPE = 'WEEKLY'
           AND EXISTS (SELECT 1
                         FROM SCP_ANL_SHIPMENT_PLAN_FG IA
                        WHERE IA.PLAN_START_YYYYMMDD_DATE = TO_DATE(A.P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                          AND IA.DIVISION_ID              = A.P_DIVISION_ID
                          AND IA.PLAN_START_YYYYMMDD      = A.P_PLAN_START_YYYYMMDD
                          AND IA.PLAN_TYPE                = A.P_PLAN_TYPE
                          AND IA.SEQ                      = TO_NUMBER(A.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                          AND IA.YYYYMMDD                 = A.P_YYYYMMDD
                          AND IA.BIZ_TYPE                 = A.P_BIZ_TYPE
                          AND IA.ITEM_ID                  = A.P_ITEM_ID
                          AND IA.PROJECT_CODE             = A.P_PROJECT_CODE
                          AND IA.TO_SITE                  = A.P_TO_SITE
                          AND IA.FROM_SITE                = A.P_FROM_SITE
                          AND IA.INCOTERMS                = A.P_INCOTERMS
                          AND IA.BOD_ID                   = A.P_BOD_ID
                          AND IA.MEASURE                  = 'SHIP_PLAN_AMEND');

        DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_FIX', NO_INVALIDATE => FALSE);

        /* 수정 Row */
        SELECT TO_CHAR(NVL(COUNT(*), 0))
          INTO V_MAX_LOOP_CNT
          FROM GT_SCP0009_FIX;

        /* 입력,수정모드 결정 */
        UPDATE GT_SCP0009_FIX
           SET P_ACTIVE_FLAG = NULL
         WHERE NVL(P_ACTIVE_FLAG, '/') != 'D';

        /* 수정모드 */
        UPDATE GT_SCP0009_FIX B
           SET B.P_ACTIVE_FLAG = 'M'
             , B.FIX_ID = (SELECT MAX(A.FIX_ID)
                             FROM SCP_ANL_SHIPMENT_PLAN_FIX A
                            WHERE A.DIVISION_ID             = B.P_DIVISION_ID
                              AND A.BIZ_TYPE                = B.P_BIZ_TYPE
                              AND A.ITEM_ID                 = B.P_ITEM_ID
                              AND A.TO_SITE                 = B.P_TO_SITE
                              AND A.FROM_SITE               = B.P_FROM_SITE
                              AND A.PROJECT_CODE            = B.P_PROJECT_CODE
                              AND A.INCOTERMS               = B.P_INCOTERMS
                              AND A.BOD_ID                  = B.P_BOD_ID
                              AND A.YYYYMMDD                = B.P_YYYYMMDD
                              AND A.ORIGIN_FROM_DIVISION_ID = B.P_ORIGIN_FROM_DIVISION_ID
                              AND A.ORIGIN_TO_DIVISION_ID   = B.P_ORIGIN_TO_DIVISION_ID
                              AND NVL(A.ELECTRODE_TYPE, '-') = NVL(B.P_ELECTRODE_TYPE, '-'))
         WHERE NVL(B.P_ACTIVE_FLAG, '/') != 'D'
           AND EXISTS (SELECT 1
                         FROM SCP_ANL_SHIPMENT_PLAN_FIX IA
                        WHERE IA.DIVISION_ID             = B.P_DIVISION_ID
                          AND IA.BIZ_TYPE                = B.P_BIZ_TYPE
                          AND IA.ITEM_ID                 = B.P_ITEM_ID
                          AND IA.TO_SITE                 = B.P_TO_SITE
                          AND IA.FROM_SITE               = B.P_FROM_SITE
                          AND IA.PROJECT_CODE            = B.P_PROJECT_CODE
                          AND IA.INCOTERMS               = B.P_INCOTERMS
                          AND IA.BOD_ID                  = B.P_BOD_ID
                          AND IA.YYYYMMDD                = B.P_YYYYMMDD
                          AND IA.ORIGIN_FROM_DIVISION_ID = B.P_ORIGIN_FROM_DIVISION_ID
                          AND IA.ORIGIN_TO_DIVISION_ID   = B.P_ORIGIN_TO_DIVISION_ID
                          AND NVL(IA.ELECTRODE_TYPE, '-') = NVL(B.P_ELECTRODE_TYPE, '-'));

        /* 입력모드 */
        UPDATE GT_SCP0009_FIX
           SET P_ACTIVE_FLAG = 'I'
         WHERE P_ACTIVE_FLAG IS NULL;

        /* 입력대상 데이타 FIX_ID 채번 */
        UPDATE GT_SCP0009_FIX
           SET FIX_ID = TO_CHAR(SEQ1_SCP_ANL_SHIPMENT_PLAN_FIX.NEXTVAL)
         WHERE P_ACTIVE_FLAG = 'I';

        UPDATE GT_SCP0009_FIX
           SET FIX_ID = 'F'||P_YYYYMMDD||LPAD(FIX_ID, 11, '0')
         WHERE P_ACTIVE_FLAG = 'I';

        /* 1. 입력 */
        INSERT
          INTO SCP_ANL_SHIPMENT_PLAN_FIX
             ( FIX_ID
             , DIVISION_ID
             , BIZ_TYPE
             , ITEM_ID
             , TO_SITE
             , FROM_SITE
             , PROJECT_CODE
             , INCOTERMS
             , BOD_ID
             , YYYYMMDD
             , QTY
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , ELECTRODE_TYPE
             , FIX_REASON
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE)
        SELECT FIX_ID
             , P_DIVISION_ID
             , P_BIZ_TYPE
             , P_ITEM_ID
             , P_TO_SITE
             , P_FROM_SITE
             , P_PROJECT_CODE
             , P_INCOTERMS
             , P_BOD_ID
             , P_YYYYMMDD
             , TO_NUMBER(P_QTY DEFAULT NULL ON CONVERSION ERROR)
             , P_ORIGIN_FROM_DIVISION_ID
             , P_ORIGIN_TO_DIVISION_ID
             , P_ELECTRODE_TYPE
             , P_FIX_REASON
             , P_USER_ID
             , V_EVENT_DATE
             , P_USER_ID
             , V_EVENT_DATE
          FROM GT_SCP0009_FIX
         WHERE P_ACTIVE_FLAG = 'I';

        /* 2. 수정 */
        UPDATE SCP_ANL_SHIPMENT_PLAN_FIX A
           SET (A.QTY, A.FIX_REASON, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE) = (SELECT TO_NUMBER(B.P_QTY DEFAULT NULL ON CONVERSION ERROR)
                                                                                    , B.P_FIX_REASON
                                                                                    , B.P_USER_ID
                                                                                    , V_EVENT_DATE
                                                                                 FROM GT_SCP0009_FIX B
                                                                                WHERE A.DIVISION_ID             = B.P_DIVISION_ID
                                                                                  AND A.BIZ_TYPE                = B.P_BIZ_TYPE
                                                                                  AND A.ITEM_ID                 = B.P_ITEM_ID
                                                                                  AND A.TO_SITE                 = B.P_TO_SITE
                                                                                  AND A.FROM_SITE               = B.P_FROM_SITE
                                                                                  AND A.PROJECT_CODE            = B.P_PROJECT_CODE
                                                                                  AND A.INCOTERMS               = B.P_INCOTERMS
                                                                                  AND A.BOD_ID                  = B.P_BOD_ID
                                                                                  AND A.YYYYMMDD                = B.P_YYYYMMDD
                                                                                  AND A.ORIGIN_FROM_DIVISION_ID = B.P_ORIGIN_FROM_DIVISION_ID
                                                                                  AND A.ORIGIN_TO_DIVISION_ID   = B.P_ORIGIN_TO_DIVISION_ID
                                                                                  AND NVL(A.ELECTRODE_TYPE, '-') = NVL(B.P_ELECTRODE_TYPE, '-')
                                                                                  AND B.P_ACTIVE_FLAG IN ('M')
                                                                                  AND ROWNUM                    = 1)
         WHERE EXISTS (SELECT 1
                         FROM GT_SCP0009_FIX IA
                        WHERE A.DIVISION_ID             = IA.P_DIVISION_ID
                          AND A.BIZ_TYPE                = IA.P_BIZ_TYPE
                          AND A.ITEM_ID                 = IA.P_ITEM_ID
                          AND A.TO_SITE                 = IA.P_TO_SITE
                          AND A.FROM_SITE               = IA.P_FROM_SITE
                          AND A.PROJECT_CODE            = IA.P_PROJECT_CODE
                          AND A.INCOTERMS               = IA.P_INCOTERMS
                          AND A.BOD_ID                  = IA.P_BOD_ID
                          AND A.YYYYMMDD                = IA.P_YYYYMMDD
                          AND A.ORIGIN_FROM_DIVISION_ID = IA.P_ORIGIN_FROM_DIVISION_ID
                          AND A.ORIGIN_TO_DIVISION_ID   = IA.P_ORIGIN_TO_DIVISION_ID
                          AND NVL(A.ELECTRODE_TYPE, '-') = NVL(IA.P_ELECTRODE_TYPE, '-')
                          AND IA.P_ACTIVE_FLAG IN ('M'));

        /* 3. Fix History
           2021.10.18 : 주차 fix UI 에서 fix 처리 시 0 으로 전달. 임시 테이블로 이력 테이블 생성 */
        SELECT T_SCP0009_ROW(NULL /* A */, P_ACTIVE_FLAG, P_DIVISION_ID, P_PLAN_START_YYYYMMDD, P_PLAN_TYPE, P_SEQ, P_BIZ_TYPE, P_PROJECT_CODE, P_ITEM_ID, P_TO_SITE, P_INCOTERMS, P_FROM_SITE, P_BOD_ID, NULL /* P_MEASURE */, P_YYYYMMDD, P_QTY, P_ORIGIN_FROM_DIVISION_ID, P_ORIGIN_TO_DIVISION_ID, P_ELECTRODE_TYPE, P_FIX_REASON, P_BUCKET_TYPE, NULL /* P_TRANS_MODE */, P_USER_ID, P_USER_ID, '', '') BULK COLLECT
          INTO V_SCP0009_HIST
          FROM GT_SCP0009_FIX;

        P_FIX_HIST_DATASET(V_SCP0009_HIST);

        /* 4. 삭제 */
        --3. Fix History
        -- 2021.10.18 : 주차 fix UI 에서 fix 처리 시 0 으로 전달. 임시 테이블로 이력 테이블 생성 
        DELETE
          FROM SCP_ANL_SHIPMENT_PLAN_FIX A
         WHERE EXISTS (SELECT 1
                         FROM GT_SCP0009_FIX B
                        WHERE A.DIVISION_ID             = B.P_DIVISION_ID
                          AND A.BIZ_TYPE                = B.P_BIZ_TYPE
                          AND A.ITEM_ID                 = B.P_ITEM_ID
                          AND A.TO_SITE                 = B.P_TO_SITE
                          AND A.FROM_SITE               = B.P_FROM_SITE
                          AND A.PROJECT_CODE            = B.P_PROJECT_CODE
                          AND A.INCOTERMS               = B.P_INCOTERMS
                          AND A.BOD_ID                  = B.P_BOD_ID
                          AND A.YYYYMMDD                = B.P_YYYYMMDD
                          AND A.ORIGIN_FROM_DIVISION_ID = B.P_ORIGIN_FROM_DIVISION_ID
                          AND A.ORIGIN_TO_DIVISION_ID   = B.P_ORIGIN_TO_DIVISION_ID
                          AND NVL(A.ELECTRODE_TYPE, '-') = NVL(B.P_ELECTRODE_TYPE, '-')
                          AND B.P_ACTIVE_FLAG           = 'D');

        V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0')
                    || ':'
                    || LPAD(TO_CHAR(MOD(TRUNC((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0');

        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '[' || V_EXEC_TIME || ']';
        V_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, V_N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

        COMMIT;

        /* 결과코드, 결과 카운트 반환 */
        OPEN O_RC1 FOR
            SELECT 'S' AS RESULT_CODE
                 , V_MAX_LOOP_CNT AS RESULT_CNT
              FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_CODE    := TO_CHAR(SQLCODE);
            V_ERR_MESSAGE := SQLERRM;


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
                 , LAST_UPDATED_BY)
            VALUES
                 ( V_PROGRAM_NAME
                 , 'ERROR'
                 , NULL
                 , V_ERR_MESSAGE
                 , NULL
                 , SYSDATE
                 , SYSDATE
                 , V_PROGRAM_NAME
                 , SYSDATE
                 , V_PROGRAM_NAME);

            COMMIT;

            OPEN O_RC1 FOR
                -- error코드, errror 메시지 반환
                SELECT 'F' AS RESULT_CODE
                     , '['||V_ERR_CODE||']'||V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL;

    END P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET;


    /* ==============================================================================================
       SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY
       ============================================================================================== */
    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY
    (
        P_SCP0009   IN  T_SCP0009_TAB,
        O_RC1       OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY
 * Description  : ANL SHIPMENT PLAN FG save
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2022/09/07	jahn1501		PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 주차별 수량 입력
 * 2022/12/01   jahn1501        PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - Parial Weekly 수량 입력 가능하도록 변경
 * 2024/07/04   mrchois         PJ20244573 / LGES SCM SCP 생산모델 기반 공급계획 수립체계 구성		- Weekly로 저장 시에 연도가 바뀌는 W01주차에 정상저장 되도록 변경
 * 2026/07/06	YMH				E20260211-000957 SHIPMENT FG - SHIP PLAN AMEND WEEKLY 입력시 DAILY 환산 문제
 * 2026.09.11   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 2026.11.11   ZIONEX       [PJ202650304] 저장 마지막 스텝에 RTF 재계산(PR_SCP_ANL_RTF_SIMULATION) 호출 추가
 * 2026.11.19   ZIONEX       [PJ202650304] RTF 재계산을 기준정보 기반 PR_SCP_ANL_RTF_SIMULATION_FIXED 로 교체
 *                           (엔진 미수행 대비 — 통합 Dataset PLAN_ID 불요, 수요/재고/운송중 스냅샷은 자동 결정)
 * ※ AS-IS 의 주차 분배 INSERT 는 EXEC(@mEXEC) 동적 SQL 이나, 조립되는 문장이
 *    분배횟수(@ship_count) 3 갈래의 고정 CASE 식이므로 정적 SQL 로 옮긴다.
 */
        V_MAX_LOOP_CNT      VARCHAR2(50 CHAR);
        /* LOG 용 변수 설정 */
        V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY';
        V_LOG_TYPE          VARCHAR2(30 CHAR);
        V_N_LOG_COUNT       PLS_INTEGER := 0;
        V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
        V_DESCRIPTION       VARCHAR2(500 CHAR);
        V_EVENT_DATE        DATE;
        V_TIME_ZONE         VARCHAR2(100 CHAR);
        V_CREATION_DATE     DATE;              /* timezone에 따른 저장위해서 */
        /* 실행시간 확인용 */
        V_START_TIME        DATE := SYSDATE;
        V_EXEC_TIME         VARCHAR2(10 CHAR) := '';
        V_BUCKET            VARCHAR2(50 CHAR) := '';
        V_MM                VARCHAR2(10 CHAR);
        V_YYYY              VARCHAR2(4 CHAR);
        V_WW                VARCHAR2(2 CHAR);
        V_YYYYWW            VARCHAR2(10 CHAR);
        V_LOTSIZE           NUMBER := 0;
        V_LOTSIZE_TMP       NUMBER;
        V_SHIP_DAYS         PLS_INTEGER := 0;
        V_SHIP_COUNT        PLS_INTEGER := 0;
        V_A                 NUMBER := 1;       /* 나머지 */
        V_C                 NUMBER := 1;       /* 몫 */
        V_SUM               NUMBER := 0;
        V_MO                NUMBER := 0;       /* 몫 */
        V_CNT               PLS_INTEGER := 0;
        V_ROW_CNT           PLS_INTEGER;
        V_ALL_CNT           PLS_INTEGER;
        V_QTY               NUMBER;
        V_RTF_RESULT_CODE   VARCHAR2(1 CHAR);
        V_RTF_ERR_MESSAGE   VARCHAR2(1000 CHAR);
        V_RTF_FAIL_MSG      VARCHAR2(1000 CHAR);
        V_RTF_FAIL_CNT      PLS_INTEGER := 0;
        V_ONE_KEY           VARCHAR2(1 CHAR) := 'N';    /* [E20261216-SCP0009WKUPD] 입력 행 차수, 수정자가 1개씩이면 Y */
        V_ONE_SEQ           VARCHAR2(4000 CHAR);
        V_ONE_USER          VARCHAR2(4000 CHAR);
        /* 예외처리 변수 설정 */
        V_ERR_CODE          VARCHAR2(20 CHAR);
        V_ERR_MESSAGE       VARCHAR2(4000 CHAR);
    BEGIN

        DELETE
          FROM GT_SCP0009_DYNAMIC;
        DELETE
          FROM GT_SCP0009_LAST_INFO;
        DELETE
          FROM GT_SCP0009_SHIP_EXIST_DATA;
        DELETE
          FROM GT_SCP0009_SHIP_EXIST_INFO;

        /* 시작 LOG */
        -- START/END/ERROR/...
        --'00:00';  
        /********************************************************************************
	* 임시테이블만들기
	********************************************************************************/
        -- 트렌젝션 시작
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        V_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, V_LOG_TYPE, V_N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

        SELECT MAX(P_BUCKET_TYPE)
          INTO V_BUCKET
          FROM (SELECT P_BUCKET_TYPE
                  FROM TABLE(P_SCP0009)
                 WHERE ROWNUM = 1);

        /* TimeZone set */
        SELECT MAX(P_TIME_ZONE)
          INTO V_TIME_ZONE
          FROM (SELECT P_TIME_ZONE
                  FROM TABLE(P_SCP0009)
                 WHERE ROWNUM = 1);

        IF V_TIME_ZONE IS NULL THEN
            V_TIME_ZONE := 'AS054';
        END IF;

        V_CREATION_DATE := FN_MULTY_TIME(V_TIME_ZONE);

        IF V_BUCKET = 'DAILY' THEN

            /* 임시테이블 데이타 생성 */
            INSERT
              INTO GT_SCP0009_DYNAMIC
                 ( A
                 , P_ACTIVE_FLAG
                 , P_DIVISION_ID
                 , P_PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE
                 , P_SEQ
                 , P_BIZ_TYPE
                 , P_PROJECT_CODE
                 , P_ITEM_ID
                 , P_TO_SITE
                 , P_INCOTERMS
                 , P_FROM_SITE
                 , P_BOD_ID
                 , P_MEASURE
                 , P_YYYYMMDD
                 , P_QTY
                 , P_ORIGIN_FROM_DIVISION_ID
                 , P_ORIGIN_TO_DIVISION_ID
                 , P_ELECTRODE_TYPE
                 , P_CREATED_BY
                 , P_LAST_UPDATED_BY
                 , P_TIME_ZONE
                 , P_CPLT_FLAG)
            SELECT A
                 , P_ACTIVE_FLAG
                 , P_DIVISION_ID
                 , P_PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE
                 , P_SEQ
                 , P_BIZ_TYPE
                 , P_PROJECT_CODE
                 , P_ITEM_ID
                 , P_TO_SITE
                 , P_INCOTERMS
                 , P_FROM_SITE
                 , P_BOD_ID
                 , P_MEASURE
                 , P_YYYYMMDD
                 , P_QTY
                 , P_ORIGIN_FROM_DIVISION_ID
                 , P_ORIGIN_TO_DIVISION_ID
                 , P_ELECTRODE_TYPE
                 , P_CREATED_BY
                 , P_LAST_UPDATED_BY
                 , P_TIME_ZONE
                 , NULL
              FROM TABLE(P_SCP0009);

            DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_SCP0009_DYNAMIC', NO_INVALIDATE => FALSE);

            /* 수정 Row */
            SELECT TO_CHAR(NVL(COUNT(*), 0))
              INTO V_MAX_LOOP_CNT
              FROM GT_SCP0009_DYNAMIC;

            /* 1. 수정수량 UPDATE */
            UPDATE SCP_ANL_SHIPMENT_PLAN_FG A
               SET (A.QTY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY) = (SELECT TRUNC(TO_NUMBER(B.P_QTY DEFAULT NULL ON CONVERSION ERROR), 0)
                                                                            /* A.QTY = cast(B.p_qty as int) */
                                                                          , V_CREATION_DATE
                                                                          , B.P_LAST_UPDATED_BY
                                                                       FROM GT_SCP0009_DYNAMIC B
                                                                      WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(B.P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                                        AND A.DIVISION_ID              = B.P_DIVISION_ID
                                                                        AND A.PLAN_START_YYYYMMDD      = B.P_PLAN_START_YYYYMMDD
                                                                        AND A.PLAN_TYPE                = B.P_PLAN_TYPE
                                                                        AND A.SEQ                      = TO_NUMBER(B.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                                                                        AND A.BIZ_TYPE                 = B.P_BIZ_TYPE
                                                                        AND A.PROJECT_CODE             = B.P_PROJECT_CODE
                                                                        AND A.ITEM_ID                  = B.P_ITEM_ID
                                                                        AND A.TO_SITE                  = B.P_TO_SITE
                                                                        AND A.INCOTERMS                = B.P_INCOTERMS
                                                                        AND A.FROM_SITE                = B.P_FROM_SITE
                                                                        AND A.BOD_ID                   = B.P_BOD_ID
                                                                        AND A.MEASURE                  = B.P_MEASURE
                                                                        AND A.YYYYMMDD                 = B.P_YYYYMMDD
                                                                        AND A.ORIGIN_FROM_DIVISION_ID  = B.P_ORIGIN_FROM_DIVISION_ID
                                                                        AND A.ORIGIN_TO_DIVISION_ID    = B.P_ORIGIN_TO_DIVISION_ID
                                                                        AND NVL(A.ELECTRODE_TYPE, '-') = NVL(B.P_ELECTRODE_TYPE, '-')
                                                                        AND B.P_ACTIVE_FLAG IN ('M', 'I')
                                                                        AND ROWNUM                     = 1)
             WHERE EXISTS (SELECT 1
                             FROM GT_SCP0009_DYNAMIC IA
                            WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(IA.P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                              AND A.DIVISION_ID              = IA.P_DIVISION_ID
                              AND A.PLAN_START_YYYYMMDD      = IA.P_PLAN_START_YYYYMMDD
                              AND A.PLAN_TYPE                = IA.P_PLAN_TYPE
                              AND A.SEQ                      = TO_NUMBER(IA.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                              AND A.BIZ_TYPE                 = IA.P_BIZ_TYPE
                              AND A.PROJECT_CODE             = IA.P_PROJECT_CODE
                              AND A.ITEM_ID                  = IA.P_ITEM_ID
                              AND A.TO_SITE                  = IA.P_TO_SITE
                              AND A.INCOTERMS                = IA.P_INCOTERMS
                              AND A.FROM_SITE                = IA.P_FROM_SITE
                              AND A.BOD_ID                   = IA.P_BOD_ID
                              AND A.MEASURE                  = IA.P_MEASURE
                              AND A.YYYYMMDD                 = IA.P_YYYYMMDD
                              AND A.ORIGIN_FROM_DIVISION_ID  = IA.P_ORIGIN_FROM_DIVISION_ID
                              AND A.ORIGIN_TO_DIVISION_ID    = IA.P_ORIGIN_TO_DIVISION_ID
                              AND NVL(A.ELECTRODE_TYPE, '-') = NVL(IA.P_ELECTRODE_TYPE, '-')
                              AND IA.P_ACTIVE_FLAG IN ('M', 'I'));

            UPDATE GT_SCP0009_DYNAMIC B
               SET B.P_CPLT_FLAG = 'Y'
             WHERE B.P_ACTIVE_FLAG IN ('M', 'I')
               AND EXISTS (SELECT 1
                             FROM SCP_ANL_SHIPMENT_PLAN_FG A
                            WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(B.P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                              AND A.DIVISION_ID              = B.P_DIVISION_ID
                              AND A.PLAN_START_YYYYMMDD      = B.P_PLAN_START_YYYYMMDD
                              AND A.PLAN_TYPE                = B.P_PLAN_TYPE
                              AND A.SEQ                      = TO_NUMBER(B.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                              AND A.BIZ_TYPE                 = B.P_BIZ_TYPE
                              AND A.PROJECT_CODE             = B.P_PROJECT_CODE
                              AND A.ITEM_ID                  = B.P_ITEM_ID
                              AND A.TO_SITE                  = B.P_TO_SITE
                              AND A.INCOTERMS                = B.P_INCOTERMS
                              AND A.FROM_SITE                = B.P_FROM_SITE
                              AND A.BOD_ID                   = B.P_BOD_ID
                              AND A.MEASURE                  = B.P_MEASURE
                              AND A.YYYYMMDD                 = B.P_YYYYMMDD
                              AND A.ORIGIN_FROM_DIVISION_ID  = B.P_ORIGIN_FROM_DIVISION_ID
                              AND A.ORIGIN_TO_DIVISION_ID    = B.P_ORIGIN_TO_DIVISION_ID
                              AND NVL(A.ELECTRODE_TYPE, '-') = NVL(B.P_ELECTRODE_TYPE, '-'));

            /* 2. 신규수량 INSERT */
            INSERT
              INTO SCP_ANL_SHIPMENT_PLAN_FG
                 ( DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , ITEM_ID
                 , TO_SITE
                 , INCOTERMS
                 , FROM_SITE
                 , BOD_ID
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , ELECTRODE_TYPE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE  )
            SELECT P_DIVISION_ID
                 , P_PLAN_START_YYYYMMDD
                 , P_PLAN_TYPE
                 , TO_NUMBER(P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                 , P_BIZ_TYPE
                 , P_PROJECT_CODE
                 , P_ITEM_ID
                 , P_TO_SITE
                 , P_INCOTERMS
                 , P_FROM_SITE
                 , P_BOD_ID
                 , P_MEASURE
                 , P_YYYYMMDD
                   /* , cast(p_qty as int) */
                 , TRUNC(TO_NUMBER(P_QTY DEFAULT NULL ON CONVERSION ERROR), 0)
                 , P_ORIGIN_FROM_DIVISION_ID
                 , P_ORIGIN_TO_DIVISION_ID
                 , P_ELECTRODE_TYPE
                 , P_CREATED_BY
                 , V_CREATION_DATE
                 , P_LAST_UPDATED_BY
                 , V_CREATION_DATE
              FROM GT_SCP0009_DYNAMIC
             WHERE P_ACTIVE_FLAG IN ('M', 'I')
               AND P_CPLT_FLAG IS NULL;

            /* 3. 삭제수량 DELETE */
            DELETE
              FROM SCP_ANL_SHIPMENT_PLAN_FG A
             WHERE EXISTS (SELECT 1
                             FROM GT_SCP0009_DYNAMIC B
                            WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(B.P_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                              AND A.DIVISION_ID              = B.P_DIVISION_ID
                              AND A.PLAN_START_YYYYMMDD      = B.P_PLAN_START_YYYYMMDD
                              AND A.PLAN_TYPE                = B.P_PLAN_TYPE
                              AND A.SEQ                      = TO_NUMBER(B.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                              AND A.BIZ_TYPE                 = B.P_BIZ_TYPE
                              AND A.PROJECT_CODE             = B.P_PROJECT_CODE
                              AND A.ITEM_ID                  = B.P_ITEM_ID
                              AND A.TO_SITE                  = B.P_TO_SITE
                              AND A.INCOTERMS                = B.P_INCOTERMS
                              AND A.FROM_SITE                = B.P_FROM_SITE
                              AND A.BOD_ID                   = B.P_BOD_ID
                              AND A.MEASURE                  = B.P_MEASURE
                              AND A.YYYYMMDD                 = B.P_YYYYMMDD
                              AND A.ORIGIN_FROM_DIVISION_ID  = B.P_ORIGIN_FROM_DIVISION_ID
                              AND A.ORIGIN_TO_DIVISION_ID    = B.P_ORIGIN_TO_DIVISION_ID
                              AND A.ELECTRODE_TYPE           = B.P_ELECTRODE_TYPE
                              AND B.P_ACTIVE_FLAG            = 'D');

            /* 4. FIX수량 UPDATE */
            UPDATE SCP_ANL_SHIPMENT_PLAN_FIX A
               SET (A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE) = (SELECT TO_NUMBER(B.P_QTY DEFAULT NULL ON CONVERSION ERROR) --cast(round (cast(B.p_qty as numeric(20,10)), 0 ,1) as int)
                                                                            /* A.qty = cast(round (cast(B.p_qty as numeric(20,10)), 0 ,1) as int) */
                                                                          , B.P_LAST_UPDATED_BY
                                                                          , V_CREATION_DATE
                                                                       FROM GT_SCP0009_DYNAMIC B
                                                                      WHERE A.DIVISION_ID             = B.P_DIVISION_ID
                                                                        AND A.BIZ_TYPE                = B.P_BIZ_TYPE
                                                                        AND A.ITEM_ID                 = B.P_ITEM_ID
                                                                        AND A.TO_SITE                 = B.P_TO_SITE
                                                                        AND A.FROM_SITE               = B.P_FROM_SITE
                                                                        AND A.PROJECT_CODE            = B.P_PROJECT_CODE
                                                                        AND A.INCOTERMS               = B.P_INCOTERMS
                                                                        AND A.BOD_ID                  = B.P_BOD_ID
                                                                        AND A.YYYYMMDD                = B.P_YYYYMMDD
                                                                        AND A.ORIGIN_FROM_DIVISION_ID = B.P_ORIGIN_FROM_DIVISION_ID
                                                                        AND A.ORIGIN_TO_DIVISION_ID   = B.P_ORIGIN_TO_DIVISION_ID
                                                                        AND NVL(A.ELECTRODE_TYPE, '-') = NVL(B.P_ELECTRODE_TYPE, '-')
                                                                        AND ROWNUM                    = 1)
             WHERE EXISTS (SELECT 1
                             FROM GT_SCP0009_DYNAMIC IA
                            WHERE A.DIVISION_ID             = IA.P_DIVISION_ID
                              AND A.BIZ_TYPE                = IA.P_BIZ_TYPE
                              AND A.ITEM_ID                 = IA.P_ITEM_ID
                              AND A.TO_SITE                 = IA.P_TO_SITE
                              AND A.FROM_SITE               = IA.P_FROM_SITE
                              AND A.PROJECT_CODE            = IA.P_PROJECT_CODE
                              AND A.INCOTERMS               = IA.P_INCOTERMS
                              AND A.BOD_ID                  = IA.P_BOD_ID
                              AND A.YYYYMMDD                = IA.P_YYYYMMDD
                              AND A.ORIGIN_FROM_DIVISION_ID = IA.P_ORIGIN_FROM_DIVISION_ID
                              AND A.ORIGIN_TO_DIVISION_ID   = IA.P_ORIGIN_TO_DIVISION_ID
                              AND NVL(A.ELECTRODE_TYPE, '-') = NVL(IA.P_ELECTRODE_TYPE, '-'));

            COMMIT;

            /* 5. FIX이력저장 */
            P_FIX_HIST_DATASET(P_SCP0009);

            /* 6. 이력저장 */
            P_FG_HIST_DATASET(P_SCP0009);

        ELSE    /* WEEKLY */

            /* 수정 Row */
            --TimeZone set
            SELECT TO_CHAR(NVL(COUNT(*), 0))
              INTO V_MAX_LOOP_CNT
              FROM TABLE(P_SCP0009);

            /* [E20261216-SCP0009WKUPD] 입력 행 차수, 수정자 값 개수 */
            SELECT CASE WHEN COUNT(DISTINCT NVL(P_SEQ, '/')) = 1 AND COUNT(DISTINCT NVL(P_LAST_UPDATED_BY, '/')) = 1 THEN 'Y' ELSE 'N' END
                 , MAX(P_SEQ)
                 , MAX(P_LAST_UPDATED_BY)
              INTO V_ONE_KEY
                 , V_ONE_SEQ
                 , V_ONE_USER
              FROM TABLE(P_SCP0009);

            FOR CUR IN (SELECT P_DIVISION_ID
                             , P_ITEM_ID
                             , P_FROM_SITE
                             , P_TO_SITE
                             , P_PROJECT_CODE
                             , P_QTY
                             , P_PLAN_TYPE
                             , P_BOD_ID
                             , P_PLAN_START_YYYYMMDD
                             , P_SEQ
                             , P_YYYYMMDD
                             , P_TRANS_MODE
                             , P_LAST_UPDATED_BY
                          FROM TABLE(P_SCP0009))
            LOOP

                DELETE
                  FROM GT_SCP0009_SHIP_EXIST_DATA;
                DELETE
                  FROM GT_SCP0009_SHIP_EXIST_INFO;

                V_QTY := TO_NUMBER(CUR.P_QTY DEFAULT NULL ON CONVERSION ERROR);

                /* 마지막 주차 수량 수정시 에러 대응 20240704 mrchois START */
                V_MM   := SUBSTR(CUR.P_YYYYMMDD, 5, 2);
                --SELECT @v_yyyyWW = (SELECT SUBSTRING(@p_yyyymmdd,1,4)+ SUBSTRING(@p_yyyymmdd,7,2))
                V_YYYY := SUBSTR(CUR.P_YYYYMMDD, 1, 4);
                V_WW   := SUBSTR(CUR.P_YYYYMMDD, 7, 2);

                /* 월 마지막주차인경우 다음해 첫주차이므로 ISO_YYYYWW 매칭을 위해 해당년도 + 1 */
                IF V_MM = '12' AND V_WW = '01' THEN
                    V_YYYY := TO_CHAR(TO_NUMBER(V_YYYY) + 1);   /* 해당년도 + 1 */
                END IF;

                /* E20260211-000957 SHIPMENT FG - SHIP PLAN AMEND WEEKLY 입력시 DAILY 환산 문제 */
                IF V_MM = '01' AND V_WW = '53' THEN
                    V_YYYY := TO_CHAR(TO_NUMBER(V_YYYY) - 1);   /* 해당년도 - 1 */
                END IF;

                V_YYYYWW := V_YYYY || SUBSTR(CUR.P_YYYYMMDD, 7, 2);     /* 실적년도주차 */
                /* 마지막 주차 수량 수정시 에러 대응 20240704 mrchois END */

                /* 주차 정보 조회 */
                -- 항차별 LOT SIZE 분배를 위한 처리를 위한 추가
                INSERT
                  INTO GT_SCP0009_SHIP_EXIST_DATA
                     ( DIVISION_ID
                     , BOD_ID
                     , FROM_SITE
                     , TO_SITE
                     , SHIP_LT_TOTAL
                     , DAYOFWEEK_NM
                     , DAYOFWEEK_CD
                     , EXIST_YN
                     , TRANSPORT_MODE
                     , REMARK)
                SELECT DIVISION_ID
                     , BOD_ID
                     , FROM_SITE
                     , TO_SITE
                     , SHIP_LT_TOTAL
                     , DAYOFWEEK AS DAYOFWEEK_NM
                     , CASE WHEN DAYOFWEEK = 'DAYS_MON' THEN '2' /* MON */
                            WHEN DAYOFWEEK = 'DAYS_TUE' THEN '3' /* TUE */
                            WHEN DAYOFWEEK = 'DAYS_WED' THEN '4' /* WED */
                            WHEN DAYOFWEEK = 'DAYS_THU' THEN '5' /* THU */
                            WHEN DAYOFWEEK = 'DAYS_FRI' THEN '6' /* FRI */
                            WHEN DAYOFWEEK = 'DAYS_SAT' THEN '7' /* SAT */
                            WHEN DAYOFWEEK = 'DAYS_SUN' THEN '1' /* SUN */
                            ELSE ''
                        END AS DAYOFWEEK_CD
                     , EXIST_YN
                     , TRANSPORT_MODE
                     , NULL AS REMARK /* lotsize가 입력 수량보다 클때 분배요일 재지정 */
                  FROM (SELECT DIVISION_ID
                             , BOD_ID
                             , FROM_SITE
                             , TO_SITE
                             , SHIP_LT_TOTAL
                             , TRANSPORT_MODE
                             , DAYS_MON
                             , DAYS_TUE
                             , DAYS_WED
                             , DAYS_THU
                             , DAYS_FRI
                             , DAYS_SAT
                             , DAYS_SUN
                          FROM SCP_MST_BOD_N_V
                         WHERE DIVISION_ID = CUR.P_DIVISION_ID
                           AND BOD_ID      = CUR.P_BOD_ID) UNPIVOT(EXIST_YN FOR DAYOFWEEK IN (DAYS_MON, DAYS_TUE, DAYS_WED, DAYS_THU, DAYS_FRI, DAYS_SAT, DAYS_SUN));

                INSERT
                  INTO GT_SCP0009_SHIP_EXIST_INFO
                     ( DIVISION_ID
                     , BOD_ID
                     , FROM_SITE
                     , TO_SITE
                     , SHIP_LT_TOTAL
                     , DAYOFWEEK_NM
                     , DAYOFWEEK_CD
                     , EXIST_YN
                     , TRANSPORT_MODE
                     , REMARK
                     , CALENDAR_MONTH)
                SELECT A.DIVISION_ID
                     , A.BOD_ID
                     , A.FROM_SITE
                     , A.TO_SITE
                     , A.SHIP_LT_TOTAL
                     , A.DAYOFWEEK_NM
                     , A.DAYOFWEEK_CD
                     , A.EXIST_YN
                     , A.TRANSPORT_MODE
                     , A.REMARK
                     , B.CALENDAR_MONTH
                  FROM GT_SCP0009_SHIP_EXIST_DATA A
                     , SCM_SYS_CALENDAR_M B
                 WHERE TO_NUMBER(A.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) = B.DAYOFWEEK_NO
                   AND B.ISO_YYYYWW = V_YYYYWW;

                /* 분배횟수 */
                SELECT COUNT(*)
                  INTO V_SHIP_COUNT
                  FROM GT_SCP0009_SHIP_EXIST_INFO A
                     , SCM_SYS_CALENDAR_M B
                 WHERE TO_NUMBER(A.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) = B.DAYOFWEEK_NO
                   AND B.ISO_YYYYWW     = V_YYYYWW
                   AND A.EXIST_YN       = 'Y'
                   AND B.CALENDAR_MONTH = V_MM;

                /* 출하 Lot Size */
                SELECT MAX(LOT_SIZE)
                  INTO V_LOTSIZE_TMP
                  FROM SCP_MST_SHIPMENT_LOT_SIZE
                 WHERE DIVISION_ID    = CUR.P_DIVISION_ID
                   AND ITEM_ID        = CUR.P_ITEM_ID
                   AND FROM_SITE      = CUR.P_FROM_SITE
                   AND TO_SITE        = CUR.P_TO_SITE
                   AND TRANSPORT_MODE = CUR.P_TRANS_MODE
                   AND VALID_YN       = 'Y';

                IF V_LOTSIZE_TMP IS NOT NULL THEN
                    V_LOTSIZE := V_LOTSIZE_TMP;
                END IF;

                IF NVL(V_LOTSIZE, 0) = 0 THEN
                    V_LOTSIZE := 1;
                END IF;

                V_SHIP_DAYS := CASE WHEN V_SHIP_COUNT = 0 THEN 1 ELSE V_SHIP_COUNT END;

                /* 항차분배 계산 (MSSQL 정수 나눗셈이므로 TRUNC 를 쓴다) */
                V_A := CASE WHEN MOD(V_QTY, V_LOTSIZE * V_SHIP_DAYS) = 0 THEN 0
                            ELSE MOD(V_QTY, V_LOTSIZE * V_SHIP_DAYS) END;   /* 나머지 */

                V_CNT := 0;

                /* 입력수량보다 @v_a 같은 경우 (몫이 lotsize보다 작을수없다.) */
                IF V_A = V_QTY THEN

                    V_A         := CASE WHEN V_QTY < V_LOTSIZE THEN 0 ELSE MOD(V_QTY, V_LOTSIZE) END;
                    V_C         := CASE WHEN V_QTY < V_LOTSIZE OR V_SHIP_DAYS = 1 THEN V_QTY
                                        ELSE TRUNC((V_QTY - V_A) / TRUNC(V_QTY / V_LOTSIZE)) END;
                    V_SHIP_DAYS := CASE WHEN V_QTY < V_LOTSIZE THEN 1 ELSE TRUNC(V_QTY / V_LOTSIZE) END;

                    V_ROW_CNT := 2;
                    V_ALL_CNT := 0;

                    WHILE 7 > V_CNT
                    LOOP

                        V_CNT := V_CNT + 1;

                        UPDATE GT_SCP0009_SHIP_EXIST_INFO
                           SET REMARK = 'Y'
                         WHERE DAYOFWEEK_CD   = TO_CHAR(V_ROW_CNT)
                           AND EXIST_YN       = 'Y'
                           AND CALENDAR_MONTH = V_MM;

                        V_ROW_CNT := V_ROW_CNT + 1;

                        IF V_ROW_CNT = 7 THEN
                            V_ROW_CNT := 1;
                        END IF;

                        SELECT COUNT(*)
                          INTO V_ALL_CNT
                          FROM GT_SCP0009_SHIP_EXIST_INFO
                         WHERE REMARK = 'Y';

                        IF V_ALL_CNT = V_SHIP_DAYS THEN

                            UPDATE GT_SCP0009_SHIP_EXIST_INFO
                               SET REMARK = 'N'
                             WHERE REMARK IS NULL;

                            EXIT;

                        END IF;

                    END LOOP;

                ELSE

                    V_C := CASE WHEN V_A = 0 THEN TRUNC(V_QTY / V_SHIP_DAYS)
                                ELSE TRUNC((V_QTY - V_A) / V_SHIP_DAYS) END;

                END IF;

                V_SUM := V_A + V_C;
                V_MO  := V_C;

                IF V_SHIP_COUNT = 1 THEN

                    INSERT
                      INTO GT_SCP0009_LAST_INFO
                         ( LT_WEEK
                         , EXIST_YN
                         , BASIS_YYYYMMDD
                         , QTY
                         , DIVISION_ID
                         , BOD_ID
                         , ITEM_ID
                         , PROJECT_CODE
                         , PLAN_TYPE
                         , PLAN_START_YYYYMMDD)
                    SELECT CASE WHEN A.TRANSPORT_MODE = 'TRK' THEN A.DAYOFWEEK_CD ELSE TO_CHAR(A.LT_WEEK) END AS LT_WEEK
                         , A.EXIST_YN
                         , A.BASIS_YYYYMMDD
                         , CASE WHEN A.DAYOFWEEK_CD IN ('1', '2', '3', '4', '5', '6', '7') THEN CASE WHEN A.EXIST_YN = 'Y' THEN CASE WHEN A.CALENDAR_MONTH = V_MM THEN V_SUM ELSE 0 END ELSE 0 END ELSE 0 END AS QTY
                         , A.DIVISION_ID
                         , A.BOD_ID
                         , A.ITEM_ID
                         , A.PROJECT_CODE
                         , A.PLAN_TYPE
                         , A.PLAN_START_YYYYMMDD
                      FROM (SELECT X.EXIST_YN
                                 , X.REMARK
                                 , X.DAYOFWEEK_CD
                                 , X.SHIP_LT_TOTAL
                                 , CASE WHEN TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) <= MOD(X.SHIP_LT_TOTAL, 7) THEN (7 + TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR)) - MOD(X.SHIP_LT_TOTAL, 7) ELSE TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) - MOD(X.SHIP_LT_TOTAL, 7) END AS LT_WEEK
                                 , X.TRANSPORT_MODE
                                 , X.DIVISION_ID
                                 , X.BOD_ID
                                 , X.FROM_SITE
                                 , X.TO_SITE
                                 , K.BASIS_YYYYMMDD
                                 , K.CALENDAR_MONTH
                                 , CUR.P_ITEM_ID AS ITEM_ID
                                 , CUR.P_PROJECT_CODE AS PROJECT_CODE
                                 , CUR.P_PLAN_TYPE AS PLAN_TYPE
                                 , CUR.P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                                 , ROW_NUMBER() OVER (PARTITION BY X.CALENDAR_MONTH ORDER BY NULL) AS SEQ
                              FROM GT_SCP0009_SHIP_EXIST_INFO X
                                 , SCM_SYS_CALENDAR_M K
                             WHERE TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) = K.DAYOFWEEK_NO
                               AND K.ISO_YYYYWW     = V_YYYYWW
                               AND X.CALENDAR_MONTH = V_MM) A;

                ELSIF V_SHIP_COUNT = 0 THEN

                    INSERT
                      INTO GT_SCP0009_LAST_INFO
                         ( LT_WEEK
                         , EXIST_YN
                         , BASIS_YYYYMMDD
                         , QTY
                         , DIVISION_ID
                         , BOD_ID
                         , ITEM_ID
                         , PROJECT_CODE
                         , PLAN_TYPE
                         , PLAN_START_YYYYMMDD)
                    SELECT CASE WHEN A.TRANSPORT_MODE = 'TRK' THEN A.DAYOFWEEK_CD ELSE TO_CHAR(A.LT_WEEK) END AS LT_WEEK
                         , A.EXIST_YN
                         , A.BASIS_YYYYMMDD
                         , CASE WHEN A.DAYOFWEEK_CD IN ('1', '2', '3', '4', '5', '6', '7') THEN CASE WHEN A.CALENDAR_MONTH = V_MM THEN CASE WHEN A.SEQ = 1 THEN V_SUM ELSE 0 END ELSE 0 END ELSE 0 END AS QTY
                         , A.DIVISION_ID
                         , A.BOD_ID
                         , A.ITEM_ID
                         , A.PROJECT_CODE
                         , A.PLAN_TYPE
                         , A.PLAN_START_YYYYMMDD
                      FROM (SELECT X.EXIST_YN
                                 , X.REMARK
                                 , X.DAYOFWEEK_CD
                                 , X.SHIP_LT_TOTAL
                                 , CASE WHEN TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) <= MOD(X.SHIP_LT_TOTAL, 7) THEN (7 + TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR)) - MOD(X.SHIP_LT_TOTAL, 7) ELSE TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) - MOD(X.SHIP_LT_TOTAL, 7) END AS LT_WEEK
                                 , X.TRANSPORT_MODE
                                 , X.DIVISION_ID
                                 , X.BOD_ID
                                 , X.FROM_SITE
                                 , X.TO_SITE
                                 , K.BASIS_YYYYMMDD
                                 , K.CALENDAR_MONTH
                                 , CUR.P_ITEM_ID AS ITEM_ID
                                 , CUR.P_PROJECT_CODE AS PROJECT_CODE
                                 , CUR.P_PLAN_TYPE AS PLAN_TYPE
                                 , CUR.P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                                 , ROW_NUMBER() OVER (PARTITION BY X.CALENDAR_MONTH ORDER BY NULL) AS SEQ
                              FROM GT_SCP0009_SHIP_EXIST_INFO X
                                 , SCM_SYS_CALENDAR_M K
                             WHERE TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) = K.DAYOFWEEK_NO
                               AND K.ISO_YYYYWW     = V_YYYYWW
                               AND X.CALENDAR_MONTH = V_MM) A;

                ELSIF V_SHIP_COUNT <> V_SHIP_DAYS THEN

                    /* lotsize 가 입력 수량보다 큰 경우 Remark = 'Y' 로 분배
                       AS-IS 는 DAYOFWEEK_CD = 2 일 때만 달(CALENDAR_MONTH)이 다르면 @v_sum 을 넣고
                       나머지 요일은 0 을 넣는다. */
                    INSERT
                      INTO GT_SCP0009_LAST_INFO
                         ( LT_WEEK
                         , EXIST_YN
                         , BASIS_YYYYMMDD
                         , QTY
                         , DIVISION_ID
                         , BOD_ID
                         , ITEM_ID
                         , PROJECT_CODE
                         , PLAN_TYPE
                         , PLAN_START_YYYYMMDD)
                    SELECT CASE WHEN A.TRANSPORT_MODE = 'TRK' THEN A.DAYOFWEEK_CD ELSE TO_CHAR(A.LT_WEEK) END AS LT_WEEK
                         , A.EXIST_YN
                         , A.BASIS_YYYYMMDD
                         , CASE WHEN A.DAYOFWEEK_CD IN ('1', '2', '3', '4', '5', '6', '7') THEN CASE WHEN A.REMARK = 'Y' THEN CASE WHEN A.CALENDAR_MONTH = V_MM THEN CASE WHEN A.SEQ = 1 THEN V_SUM ELSE V_MO END ELSE CASE WHEN A.DAYOFWEEK_CD = '2' THEN V_SUM ELSE 0 END END ELSE 0 END ELSE 0 END AS QTY
                         , A.DIVISION_ID
                         , A.BOD_ID
                         , A.ITEM_ID
                         , A.PROJECT_CODE
                         , A.PLAN_TYPE
                         , A.PLAN_START_YYYYMMDD
                      FROM (SELECT X.EXIST_YN
                                 , X.REMARK
                                 , X.DAYOFWEEK_CD
                                 , X.SHIP_LT_TOTAL
                                 , CASE WHEN TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) <= MOD(X.SHIP_LT_TOTAL, 7) THEN (7 + TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR)) - MOD(X.SHIP_LT_TOTAL, 7) ELSE TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) - MOD(X.SHIP_LT_TOTAL, 7) END AS LT_WEEK
                                 , X.TRANSPORT_MODE
                                 , X.DIVISION_ID
                                 , X.BOD_ID
                                 , X.FROM_SITE
                                 , X.TO_SITE
                                 , K.BASIS_YYYYMMDD
                                 , K.CALENDAR_MONTH
                                 , CUR.P_ITEM_ID AS ITEM_ID
                                 , CUR.P_PROJECT_CODE AS PROJECT_CODE
                                 , CUR.P_PLAN_TYPE AS PLAN_TYPE
                                 , CUR.P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                                 , ROW_NUMBER() OVER (PARTITION BY X.CALENDAR_MONTH ORDER BY NULL) AS SEQ
                              FROM GT_SCP0009_SHIP_EXIST_INFO X
                                 , SCM_SYS_CALENDAR_M K
                             WHERE TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) = K.DAYOFWEEK_NO
                               AND K.ISO_YYYYWW     = V_YYYYWW
                               AND X.CALENDAR_MONTH = V_MM) A;

                ELSE

                    -- 출하 Lot Size
                    -- 항차분배 계산
                    /* 나머지 */
                    INSERT
                      INTO GT_SCP0009_LAST_INFO
                         ( LT_WEEK
                         , EXIST_YN
                         , BASIS_YYYYMMDD
                         , QTY
                         , DIVISION_ID
                         , BOD_ID
                         , ITEM_ID
                         , PROJECT_CODE
                         , PLAN_TYPE
                         , PLAN_START_YYYYMMDD)
                    SELECT CASE WHEN A.TRANSPORT_MODE = 'TRK' THEN A.DAYOFWEEK_CD ELSE TO_CHAR(A.LT_WEEK) END AS LT_WEEK
                         , A.EXIST_YN
                         , A.BASIS_YYYYMMDD
                         , CASE WHEN A.DAYOFWEEK_CD IN ('1', '2', '3', '4', '5', '6', '7') THEN CASE WHEN A.EXIST_YN = 'Y' THEN CASE WHEN A.CALENDAR_MONTH = V_MM THEN CASE WHEN A.SEQ = 1 THEN V_SUM ELSE V_MO END ELSE CASE WHEN A.DAYOFWEEK_CD = '2' THEN V_SUM ELSE 0 END END ELSE 0 END ELSE 0 END AS QTY
                         , A.DIVISION_ID
                         , A.BOD_ID
                         , A.ITEM_ID
                         , A.PROJECT_CODE
                         , A.PLAN_TYPE
                         , A.PLAN_START_YYYYMMDD
                      FROM (SELECT X.EXIST_YN
                                 , X.REMARK
                                 , X.DAYOFWEEK_CD
                                 , X.SHIP_LT_TOTAL
                                 , CASE WHEN TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) <= MOD(X.SHIP_LT_TOTAL, 7) THEN (7 + TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR)) - MOD(X.SHIP_LT_TOTAL, 7) ELSE TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) - MOD(X.SHIP_LT_TOTAL, 7) END AS LT_WEEK
                                 , X.TRANSPORT_MODE
                                 , X.DIVISION_ID
                                 , X.BOD_ID
                                 , X.FROM_SITE
                                 , X.TO_SITE
                                 , K.BASIS_YYYYMMDD
                                 , K.CALENDAR_MONTH
                                 , CUR.P_ITEM_ID AS ITEM_ID
                                 , CUR.P_PROJECT_CODE AS PROJECT_CODE
                                 , CUR.P_PLAN_TYPE AS PLAN_TYPE
                                 , CUR.P_PLAN_START_YYYYMMDD AS PLAN_START_YYYYMMDD
                                 , ROW_NUMBER() OVER (PARTITION BY X.CALENDAR_MONTH ORDER BY NULL) AS SEQ
                              FROM GT_SCP0009_SHIP_EXIST_INFO X
                                 , SCM_SYS_CALENDAR_M K
                             WHERE TO_NUMBER(X.DAYOFWEEK_CD DEFAULT NULL ON CONVERSION ERROR) = K.DAYOFWEEK_NO
                               AND K.ISO_YYYYWW     = V_YYYYWW
                               AND X.CALENDAR_MONTH = V_MM) A;

                END IF;

                /* [E20261216-SCP0009WKUPD] 입력 행 차수, 수정자가 2개 이상일 때만 행마다 반영(종전 방식) */
                IF V_ONE_KEY = 'N' THEN
                    /* Daily Update. */
                    --lotsize 가 입력 수량보다 큰 경우 Remark = 'Y' 로 분배
                    --ORDER BY Y.LT_WEEK ;   
                    UPDATE SCP_ANL_SHIPMENT_PLAN_FG A
                       SET (A.QTY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY) = (SELECT B.QTY
                                                                                  , NVL(V_CREATION_DATE, SYSDATE)
                                                                                  , CUR.P_LAST_UPDATED_BY
                                                                               FROM GT_SCP0009_LAST_INFO B
                                                                              WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(B.PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                                                AND A.YYYYMMDD                 = B.BASIS_YYYYMMDD
                                                                                AND A.DIVISION_ID              = B.DIVISION_ID
                                                                                AND A.BOD_ID                   = B.BOD_ID
                                                                                AND A.PLAN_TYPE                = B.PLAN_TYPE
                                                                                AND A.PLAN_START_YYYYMMDD      = B.PLAN_START_YYYYMMDD
                                                                                AND A.PROJECT_CODE             = B.PROJECT_CODE
                                                                                AND A.ITEM_ID                  = B.ITEM_ID
                                                                                AND ROWNUM                     = 1)
                     WHERE A.SEQ     = TO_NUMBER(CUR.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                       AND A.MEASURE = 'SHIP_PLAN_AMEND'
                       AND EXISTS (SELECT 1
                                     FROM GT_SCP0009_LAST_INFO IA
                                    WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(IA.PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                      AND A.YYYYMMDD                 = IA.BASIS_YYYYMMDD
                                      AND A.DIVISION_ID              = IA.DIVISION_ID
                                      AND A.BOD_ID                   = IA.BOD_ID
                                      AND A.PLAN_TYPE                = IA.PLAN_TYPE
                                      AND A.PLAN_START_YYYYMMDD      = IA.PLAN_START_YYYYMMDD
                                      AND A.PROJECT_CODE             = IA.PROJECT_CODE
                                      AND A.ITEM_ID                  = IA.ITEM_ID);

                    /* FIX수량 UPDATE */
                    --and A.BIZ_TYPE					= B.p_biz_type
                    --and A.TO_SITE					= B.p_to_site
                    --and A.FROM_SITE					= B.p_from_site
                    --and A.INCOTERMS					= B.p_incoterms
                    --AND A.ORIGIN_FROM_DIVISION_ID	= B.p_origin_from_division_id
                    --AND A.ORIGIN_TO_DIVISION_ID		= B.p_origin_to_division_id
                    --AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-')				   
                    UPDATE SCP_ANL_SHIPMENT_PLAN_FIX A
                       SET (A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE) = (SELECT B.QTY
                                                                                  , CUR.P_LAST_UPDATED_BY
                                                                                  , NVL(V_CREATION_DATE, SYSDATE)
                                                                               FROM GT_SCP0009_LAST_INFO B
                                                                              WHERE A.DIVISION_ID  = B.DIVISION_ID
                                                                                AND A.ITEM_ID      = B.ITEM_ID
                                                                                AND A.PROJECT_CODE = B.PROJECT_CODE
                                                                                AND A.BOD_ID       = B.BOD_ID
                                                                                AND A.YYYYMMDD     = B.BASIS_YYYYMMDD
                                                                                AND ROWNUM         = 1)
                     WHERE EXISTS (SELECT 1
                                     FROM GT_SCP0009_LAST_INFO IA
                                    WHERE A.DIVISION_ID  = IA.DIVISION_ID
                                      AND A.ITEM_ID      = IA.ITEM_ID
                                      AND A.PROJECT_CODE = IA.PROJECT_CODE
                                      AND A.BOD_ID       = IA.BOD_ID
                                      AND A.YYYYMMDD     = IA.BASIS_YYYYMMDD);
                    /* and A.BIZ_TYPE = B.p_biz_type
                       and A.TO_SITE = B.p_to_site
                       and A.FROM_SITE = B.p_from_site
                       and A.INCOTERMS = B.p_incoterms
                       AND A.ORIGIN_FROM_DIVISION_ID = B.p_origin_from_division_id
                       AND A.ORIGIN_TO_DIVISION_ID = B.p_origin_to_division_id
                       AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-') */
                END IF;

            END LOOP;

            /* [E20261216-SCP0009WKUPD] 입력 행 차수, 수정자가 1개씩이면 반복이 끝난 뒤 1번 반영.
               종전 방식은 반복마다 쌓인 GT_SCP0009_LAST_INFO 전체로 다시 고쳐 마지막 반복 결과와 같음 */
            IF V_ONE_KEY = 'Y' THEN
                /* Daily Update. */
                --lotsize 가 입력 수량보다 큰 경우 Remark = 'Y' 로 분배
                --ORDER BY Y.LT_WEEK ;   
                UPDATE SCP_ANL_SHIPMENT_PLAN_FG A
                   SET (A.QTY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY) = (SELECT B.QTY
                                                                              , NVL(V_CREATION_DATE, SYSDATE)
                                                                              , V_ONE_USER
                                                                           FROM GT_SCP0009_LAST_INFO B
                                                                          WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(B.PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                                            AND A.YYYYMMDD                 = B.BASIS_YYYYMMDD
                                                                            AND A.DIVISION_ID              = B.DIVISION_ID
                                                                            AND A.BOD_ID                   = B.BOD_ID
                                                                            AND A.PLAN_TYPE                = B.PLAN_TYPE
                                                                            AND A.PLAN_START_YYYYMMDD      = B.PLAN_START_YYYYMMDD
                                                                            AND A.PROJECT_CODE             = B.PROJECT_CODE
                                                                            AND A.ITEM_ID                  = B.ITEM_ID
                                                                            AND ROWNUM                     = 1)
                 WHERE A.SEQ     = TO_NUMBER(V_ONE_SEQ DEFAULT NULL ON CONVERSION ERROR)
                   AND A.MEASURE = 'SHIP_PLAN_AMEND'
                   AND EXISTS (SELECT 1
                                 FROM GT_SCP0009_LAST_INFO IA
                                WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(IA.PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                  AND A.YYYYMMDD                 = IA.BASIS_YYYYMMDD
                                  AND A.DIVISION_ID              = IA.DIVISION_ID
                                  AND A.BOD_ID                   = IA.BOD_ID
                                  AND A.PLAN_TYPE                = IA.PLAN_TYPE
                                  AND A.PLAN_START_YYYYMMDD      = IA.PLAN_START_YYYYMMDD
                                  AND A.PROJECT_CODE             = IA.PROJECT_CODE
                                  AND A.ITEM_ID                  = IA.ITEM_ID);

                /* FIX수량 UPDATE */
                --and A.BIZ_TYPE					= B.p_biz_type
                --and A.TO_SITE					= B.p_to_site
                --and A.FROM_SITE					= B.p_from_site
                --and A.INCOTERMS					= B.p_incoterms
                --AND A.ORIGIN_FROM_DIVISION_ID	= B.p_origin_from_division_id
                --AND A.ORIGIN_TO_DIVISION_ID		= B.p_origin_to_division_id
                --AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-')				   
                UPDATE SCP_ANL_SHIPMENT_PLAN_FIX A
                   SET (A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE) = (SELECT B.QTY
                                                                              , V_ONE_USER
                                                                              , NVL(V_CREATION_DATE, SYSDATE)
                                                                           FROM GT_SCP0009_LAST_INFO B
                                                                          WHERE A.DIVISION_ID  = B.DIVISION_ID
                                                                            AND A.ITEM_ID      = B.ITEM_ID
                                                                            AND A.PROJECT_CODE = B.PROJECT_CODE
                                                                            AND A.BOD_ID       = B.BOD_ID
                                                                            AND A.YYYYMMDD     = B.BASIS_YYYYMMDD
                                                                            AND ROWNUM         = 1)
                 WHERE EXISTS (SELECT 1
                                 FROM GT_SCP0009_LAST_INFO IA
                                WHERE A.DIVISION_ID  = IA.DIVISION_ID
                                  AND A.ITEM_ID      = IA.ITEM_ID
                                  AND A.PROJECT_CODE = IA.PROJECT_CODE
                                  AND A.BOD_ID       = IA.BOD_ID
                                  AND A.YYYYMMDD     = IA.BASIS_YYYYMMDD);
                /* and A.BIZ_TYPE = B.p_biz_type
                   and A.TO_SITE = B.p_to_site
                   and A.FROM_SITE = B.p_from_site
                   and A.INCOTERMS = B.p_incoterms
                   AND A.ORIGIN_FROM_DIVISION_ID = B.p_origin_from_division_id
                   AND A.ORIGIN_TO_DIVISION_ID = B.p_origin_to_division_id
                   AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-') */
            END IF;

            /* 5. FIX이력저장 */
            P_FIX_HIST_DATASET(P_SCP0009);

            /* 6. 이력저장 */
            P_FG_HIST_DATASET(P_SCP0009);

            COMMIT;

        END IF;

/*        BEGIN
            FOR RTF IN (SELECT P_DIVISION_ID                                     AS DIVISION_ID
                             , P_PLAN_START_YYYYMMDD                             AS PLAN_START_YYYYMMDD
                             , P_PLAN_TYPE                                       AS PLAN_TYPE
                             , TO_NUMBER(P_SEQ DEFAULT NULL ON CONVERSION ERROR) AS SEQ
                             , COUNT(DISTINCT P_PROJECT_CODE)                    AS PROJECT_CNT
                             , MAX(P_PROJECT_CODE)                               AS PROJECT_CODE
                             , MAX(P_LAST_UPDATED_BY)                            AS USER_ID
                          FROM TABLE(P_SCP0009)
                         WHERE (V_BUCKET = 'DAILY' AND P_MEASURE = 'SHIP_PLAN_AMEND')
                            OR NVL(V_BUCKET, '-') <> 'DAILY'
                         GROUP BY P_DIVISION_ID
                                , P_PLAN_START_YYYYMMDD
                                , P_PLAN_TYPE
                                , TO_NUMBER(P_SEQ DEFAULT NULL ON CONVERSION ERROR))
            LOOP
                PR_SCP_ANL_RTF_SIMULATION_FIXED
                (
                    P_DIVISION_ID         => RTF.DIVISION_ID
                  , P_PLAN_START_YYYYMMDD => RTF.PLAN_START_YYYYMMDD
                  , P_PLAN_TYPE           => RTF.PLAN_TYPE
                  , P_SEQ                 => RTF.SEQ
                  , P_PROJECT_CODE        => CASE WHEN RTF.PROJECT_CNT = 1 THEN RTF.PROJECT_CODE ELSE NULL END
                  , P_GEN_MKT_FCST        => 'Y'
                  , P_GEN_SHIP_REQ        => 'N'
                  , P_USER_ID             => NVL(RTF.USER_ID, 'rtf_sim')
                  , O_RESULT_CODE         => V_RTF_RESULT_CODE
                  , O_ERR_MESSAGE         => V_RTF_ERR_MESSAGE
                );

                IF NVL(V_RTF_RESULT_CODE, 'F') <> 'S' THEN
                    V_RTF_FAIL_CNT := V_RTF_FAIL_CNT + 1;
                    V_RTF_FAIL_MSG := SUBSTR(CASE WHEN V_RTF_FAIL_MSG IS NULL THEN V_RTF_ERR_MESSAGE
                                                  ELSE V_RTF_FAIL_MSG || ' / ' || V_RTF_ERR_MESSAGE END, 1, 1000);
                END IF;
            END LOOP;
        EXCEPTION
            WHEN OTHERS THEN
                V_RTF_FAIL_CNT := V_RTF_FAIL_CNT + 1;
                V_RTF_FAIL_MSG := SUBSTR('[RTF][' || TO_CHAR(SQLCODE) || ']' || SQLERRM, 1, 1000);
        END;*/

        V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0')
                    || ':'
                    || LPAD(TO_CHAR(MOD(TRUNC((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0');

        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '[' || V_EXEC_TIME || ']';
        V_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, V_LOG_TYPE, V_N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

        /* 결과코드, 결과 카운트 반환 (RTF 재계산 결과 포함) */
        OPEN O_RC1 FOR
            -- 결과코드, 결과 카운트 반환
            SELECT 'S' AS RESULT_CODE
                 , V_MAX_LOOP_CNT AS RESULT_CNT
                 , CASE WHEN V_RTF_FAIL_CNT = 0 THEN 'S' ELSE 'F' END AS RTF_RESULT_CODE
                 , V_RTF_FAIL_MSG AS RTF_ERR_MESSAGE
              FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_CODE    := TO_CHAR(SQLCODE);
            V_ERR_MESSAGE := SQLERRM;

            ROLLBACK;   /* AS-IS : if (xact_state() <> 0) ROLLBACK TRAN - 입력 데이타 롤백 처리 */
--입력 데이타 롤백 처리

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
                 , LAST_UPDATED_BY)
            VALUES
                 ( V_PROGRAM_NAME
                 , 'ERROR'
                 , NULL
                 , V_ERR_MESSAGE
                 , NULL
                 , SYSDATE
                 , SYSDATE
                 , V_PROGRAM_NAME
                 , SYSDATE
                 , V_PROGRAM_NAME);

            COMMIT;

            OPEN O_RC1 FOR
                -- error코드, errror 메시지 반환
                SELECT 'F' AS RESULT_CODE
                     , '['||V_ERR_CODE||']'||V_ERR_MESSAGE AS ERR_MESSAGE
                  FROM DUAL;

    END P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY;


    FUNCTION F_SCP0009_JSON_TO_COLLECTION
    (
        P_DATA  IN CLOB
    )
    RETURN T_SCP0009_TAB
    IS
        V_TAB  T_SCP0009_TAB := T_SCP0009_TAB();
    BEGIN
        IF P_DATA IS NULL OR DBMS_LOB.GETLENGTH(P_DATA) = 0 THEN
            RETURN V_TAB;
        END IF;

        SELECT T_SCP0009_ROW(A, ACTIVE_FLAG, DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, BIZ_TYPE, PROJECT_CODE, ITEM_ID, TO_SITE, INCOTERMS, FROM_SITE, BOD_ID, MEASURE, YYYYMMDD, NVL(TRIM(QTY), '0')  , ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, FIX_REASON, BUCKET_TYPE, TRANS_MODE, CREATED_BY, LAST_UPDATED_BY, TIME_ZONE, DEBUG_MODE) BULK COLLECT
          INTO V_TAB
          FROM JSON_TABLE(P_DATA, '$[*]' ERROR ON ERROR COLUMNS(RN FOR ORDINALITY, A VARCHAR2(4000 CHAR) PATH '$.a' NULL ON EMPTY, ACTIVE_FLAG VARCHAR2(4000 CHAR) PATH '$.activeFlag' NULL ON EMPTY, DIVISION_ID VARCHAR2(4000 CHAR) PATH '$.divisionId' NULL ON EMPTY, PLAN_START_YYYYMMDD VARCHAR2(4000 CHAR) PATH '$.planStartYyyymmdd' NULL ON EMPTY, PLAN_TYPE VARCHAR2(4000 CHAR) PATH '$.planType' NULL ON EMPTY, SEQ VARCHAR2(4000 CHAR) PATH '$.seq' NULL ON EMPTY, BIZ_TYPE VARCHAR2(4000 CHAR) PATH '$.bizType' NULL ON EMPTY, PROJECT_CODE VARCHAR2(4000 CHAR) PATH '$.projectCode' NULL ON EMPTY, ITEM_ID VARCHAR2(4000 CHAR) PATH '$.itemId' NULL ON EMPTY, TO_SITE VARCHAR2(4000 CHAR) PATH '$.toSite' NULL ON EMPTY, INCOTERMS VARCHAR2(4000 CHAR) PATH '$.incoterms' NULL ON EMPTY, FROM_SITE VARCHAR2(4000 CHAR) PATH '$.fromSite' NULL ON EMPTY, BOD_ID VARCHAR2(4000 CHAR) PATH '$.bodId' NULL ON EMPTY, MEASURE VARCHAR2(4000 CHAR) PATH '$.measure' NULL ON EMPTY, YYYYMMDD VARCHAR2(4000 CHAR) PATH '$.yyyymmdd' NULL ON EMPTY, QTY VARCHAR2(4000 CHAR) PATH '$.qty' NULL ON EMPTY, ORIGIN_FROM_DIVISION_ID VARCHAR2(4000 CHAR) PATH '$.originFromDivisionId' NULL ON EMPTY, ORIGIN_TO_DIVISION_ID VARCHAR2(4000 CHAR) PATH '$.originToDivisionId' NULL ON EMPTY, ELECTRODE_TYPE VARCHAR2(4000 CHAR) PATH '$.electrodeType' NULL ON EMPTY, FIX_REASON VARCHAR2(4000 CHAR) PATH '$.fixReason' NULL ON EMPTY, BUCKET_TYPE VARCHAR2(4000 CHAR) PATH '$.bucketType' NULL ON EMPTY, TRANS_MODE VARCHAR2(4000 CHAR) PATH '$.transMode' NULL ON EMPTY, CREATED_BY VARCHAR2(4000 CHAR) PATH '$.createdBy' NULL ON EMPTY, LAST_UPDATED_BY VARCHAR2(4000 CHAR) PATH '$.lastUpdatedBy' NULL ON EMPTY, TIME_ZONE VARCHAR2(4000 CHAR) PATH '$.timeZone' NULL ON EMPTY, DEBUG_MODE VARCHAR2(4000 CHAR) PATH '$.debugMode' NULL ON EMPTY))
         ORDER BY RN;

        RETURN V_TAB;
    END F_SCP0009_JSON_TO_COLLECTION;

    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY_JSON
    (
        P_DATA  IN  CLOB
      , O_RC1   OUT SYS_REFCURSOR    /* RESULT_CODE · RESULT_CNT | ERR_MESSAGE */
    )
    IS
        V_TAB          T_SCP0009_TAB;
        V_ERR_CODE     VARCHAR2(20);
        V_ERR_MESSAGE  VARCHAR2(4000);
    BEGIN
        BEGIN
            V_TAB := F_SCP0009_JSON_TO_COLLECTION(P_DATA);
        EXCEPTION
            WHEN OTHERS THEN
                V_ERR_CODE    := TO_CHAR(SQLCODE);
                V_ERR_MESSAGE := SQLERRM;

                OPEN O_RC1 FOR
                    SELECT 'F' AS RESULT_CODE
                         , '['||V_ERR_CODE||']'||V_ERR_MESSAGE AS ERR_MESSAGE
                      FROM DUAL;
                RETURN;
        END;

        IF V_TAB.COUNT = 0 THEN
            OPEN O_RC1 FOR
                SELECT 'S' AS RESULT_CODE
                     , '0' AS RESULT_CNT
                  FROM DUAL;
            RETURN;
        END IF;

        P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY(V_TAB, O_RC1);
    END P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY_JSON;

    PROCEDURE P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET_JSON
    (
        P_DATA  IN  CLOB
      , O_RC1   OUT SYS_REFCURSOR    /* RESULT_CODE · RESULT_CNT | ERR_MESSAGE */
    )
    IS
        V_TAB          T_SCP0009_TAB;
        V_ERR_CODE     VARCHAR2(20);
        V_ERR_MESSAGE  VARCHAR2(4000);
    BEGIN
        BEGIN
            V_TAB := F_SCP0009_JSON_TO_COLLECTION(P_DATA);
        EXCEPTION
            WHEN OTHERS THEN
                V_ERR_CODE    := TO_CHAR(SQLCODE);
                V_ERR_MESSAGE := SQLERRM;

                OPEN O_RC1 FOR
                    SELECT 'F' AS RESULT_CODE
                         , '['||V_ERR_CODE||']'||V_ERR_MESSAGE AS ERR_MESSAGE
                      FROM DUAL;
                RETURN;
        END;

        IF V_TAB.COUNT = 0 THEN
            OPEN O_RC1 FOR
                SELECT 'S' AS RESULT_CODE
                     , '0' AS RESULT_CNT
                  FROM DUAL;
            RETURN;
        END IF;

        P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET(V_TAB, O_RC1);
    END P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET_JSON;

    --  2026.12.06 AJS (START)
    /* ==============================================================================================
       SCP0009_EXE_RTF_SIMULATION
       ============================================================================================== */
    PROCEDURE P_SCP0009_EXE_RTF_SIMULATION
    (
        P_DIVISION_ID           IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        P_PLAN_TYPE             IN  VARCHAR2,
        P_SEQ                   IN  NUMBER,
        O_RC1                   OUT SYS_REFCURSOR
    )
    IS
    /*
 * Program ID   : P_SCP0009_EXE_RTF_SIMULATION
 * Description  : 사업부 별 RTF 결과 재수립
 * Program History
 *===================================================================================================
 *   Date       In Charge       Description
 *===================================================================================================
 * 2026.09.11   ZIONEX       Initial Release 
 */
    /* LOG 용 변수 설정 */
    v_program_name  VARCHAR2(150 CHAR) := 'PR_SCP_ENG_CONTROL';
    v_log_type      VARCHAR2(30 CHAR); /* START/END/ERROR/... */
    n_log_count     PLS_INTEGER := 0;
    v_log_message   VARCHAR2(1000 CHAR);
    v_description   VARCHAR2(500 CHAR);
    v_table_id      VARCHAR2(150 CHAR) := '';
    d_event_date    DATE;

    
    /* PR_SCP_ANL_RTF_SIMULATION_FIXED OUT 수신용 — 성패를 OUT 으로만 반환하는 구조라 별도 변수 필요 */
    v_rtf_result_code   VARCHAR2(10 CHAR);
    v_rtf_err_message   VARCHAR2(4000 CHAR);
    
    V_PLAN_ID       VARCHAR2(10 CHAR);
    BEGIN
    
    SELECT PLAN_ID
      INTO V_PLAN_ID
      FROM SCM_MST_PLAN
     WHERE DIVISION_ID = P_DIVISION_ID
       AND PLAN_CYCLE  = 'WEEKLY'
       AND PLAN_NAME   = P_PLAN_START_YYYYMMDD
    ;

        /* 현재 수행중인 RTF 실행이 있는지 확인 */
        
        BEGIN
            PR_SCP_ANL_RTF_SIMULATION_FIXED
                                    ( P_DIVISION_ID         => P_DIVISION_ID
                                    , P_PLAN_START_YYYYMMDD => P_PLAN_START_YYYYMMDD
                                    , P_PLAN_TYPE           => P_PLAN_TYPE
                                    , P_SEQ                 => P_SEQ
                                    , P_DEMAND_VERSION_NO   => NULL
                                    , P_STOCK_CUTOFF        => NULL
                                    , P_INTRANSIT_DATE      => NULL
                                    , P_PROJECT_CODE        => NULL
                                    , P_HORIZON_DAYS        => NULL
                                    , P_GEN_MKT_FCST        => 'N'
                                    , P_GEN_SHIP_REQ        => 'N'
                                    , P_USER_ID             => 'scp_batch'
                                    , O_RESULT_CODE         => v_rtf_result_code
                                    , O_ERR_MESSAGE         => v_rtf_err_message
                                    );
        
            PR_SCM_SYS_LOG_BATCH('P_SCP0009_EXE_RTF_SIMULATION', v_log_type, n_log_count
                               , 'Generate PR_SCP_ANL_RTF_SIMULATION_FIXED Result : ' || v_rtf_result_code
                                 || CASE WHEN v_rtf_result_code <> 'S' THEN ' / ' || SUBSTR(v_rtf_err_message, 1, 300) END
                               , v_description, d_event_date);
        EXCEPTION
          WHEN OTHERS THEN
            PR_SCM_SYS_LOG_BATCH('P_SCP0009_EXE_RTF_SIMULATION', v_log_type, n_log_count
                               , 'Generate PR_SCP_ANL_RTF_SIMULATION_FIXED Error : ' || SUBSTR(SQLERRM, 1, 300)
                               , v_description, d_event_date);
        END;
        
        OPEN O_RC1 FOR
            SELECT 'S' AS RESULT_CODE
                 , '0' AS RESULT_CNT
              FROM DUAL;

    END P_SCP0009_EXE_RTF_SIMULATION;

        
    --  2026.12.06 AJS (END)
        
END PKG_SCP0009;