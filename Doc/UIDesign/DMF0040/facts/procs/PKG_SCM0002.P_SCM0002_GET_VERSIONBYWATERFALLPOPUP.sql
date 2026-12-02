PROCEDURE P_SCM0002_GET_VERSIONBYWATERFALLPOPUP
(
    P_START_YYYYMMDD  IN VARCHAR2,
    P_END_YYYYMMDD    IN VARCHAR2,
    P_CREATED_BY      IN VARCHAR2,
    P_DIVISION_ID     IN VARCHAR2,
    P_VERSION_TYPE    IN VARCHAR2,
    P_VERSION_NO      IN VARCHAR2,
    O_RC1             OUT SYS_REFCURSOR,
    O_RESULT_CURSOR   OUT SYS_REFCURSOR
)
AS
/************************************************************************************************
 Program ID  : DM0035_GET_SPREAD_TITLE
 Description : Procedure 작성 가이드
 Usage       : Procedure 작성 시 참조하세요!
 Parameter   :

-------------------------------------------------------------------------------------------------
 Date        In Charge    Description
-------------------------------------------------------------------------------------------------
 2018/03/12  SeungJae.Hwnag       Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 20200714     P.C.I       [PJ20200138] Created_by 'WITHOUT_SP_W' 는 제외(화요일에 Sales Paln Cutoff 제외하고 생성된 SP Version)
 20200722     P.C.I       [PJ20200138] Created_by 'WITHOUT_SP_W' 는 제외 원복
 2021/07/03   HWI1993   하반기과제 속도개선 - 데이터 이동보관 처리
 2021/12/13     kdw2819   [과제 ]EDI Waterfall 조회 조건 추가
 2022/02/24   kdw2819   [과제][PJ20216891R] LGES Digital SCM 3 Level 가속화를 위한 개선 - BMW EDI WATERFALL
 2022/06/07     kdw2819   business plan waterfall
 2022/06/22     kdw2819   [C20220620-000557] GSCM DM 영역내, Version에 주차표기
 2022/09/30     rosia27   [C20220929-000333] Plan이 없는 휴무 주차에는 PLAN명 뒤에 (NO PLAN)을 기입
 2023/05/03   kdmcc14 [EDI과제]
 2025/02/20   dsiol     [PJ2025-50017]LGES SCM DM 소형사업부 매출계획 동기화 개선          -- 1. MF_SP 추가
 2025/04/23   dsiol     [PJ2025-50188]소형 매출계획 동기화 개선 고도화 : SCM_FCST - MEASURE 추가 -- 1. MF_SP를 MF_SP_SF으로 변경 / 2. MF_SF 추가
 2026.03.31   kimcd     [PJ20264226] NextSCM Pilot 설계 및 개발.
******************************************************************************************************/
    V_PROGRAM_NAME    VARCHAR2(200  CHAR);
    V_VERSION_TYPE    VARCHAR2(100  CHAR);

    V_PROC_INPUT      VARCHAR2(4000 CHAR);
    V_BACKTRACE       VARCHAR2(4000 CHAR);
    V_SQL_CODE        VARCHAR2(100  CHAR);
    V_SQL_ERRMSG      VARCHAR2(1000 CHAR);
    V_LOG_TYPE        VARCHAR2(100  CHAR);
    V_LOG_MESSAGE     VARCHAR2(4000 CHAR);
    V_DESCRIPTION     VARCHAR2(4000 CHAR);
    N_LOG_COUNT       PLS_INTEGER        := 0;
    D_EVENT_DATE      DATE               := SYSDATE;

BEGIN
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    ELSE
        V_PROGRAM_NAME := $$PLSQL_UNIT;
    END IF;

    -- [과제 ]EDI Waterfall 조회 조건 추가 - EDI VERSION 조회시 CURRENT 제외
    IF INSTR(P_VERSION_TYPE, 'EC') != 0 THEN
        V_DESCRIPTION := 'EC IN CASE';

        OPEN O_RC1 FOR
            SELECT VERSION_NO AS CODE
                 , VERSION_NO || '(' || B.WEEK_NAME || ')' AS VERSION_NO
                 , VERSION_DESCRIPTION
                 , VERSION_TYPE
                 , 'N'  AS EDI_APPLY
                 , VER_CRE_SEQ
                 , YYYYMMDD
                 , MAX(CREATED_BY)      AS CREATED_BY
                 , MAX(CREATION_DATE)   AS CREATION_DATE
            FROM   SCM_MGR.DM_MST_VERSION     A
            INNER JOIN SCM_MGR.SCM_SYS_CALENDAR_M B ON A.YYYYMMDD = B.BASIS_YYYYMMDD
            WHERE  (YYYYMMDD >= P_START_YYYYMMDD AND YYYYMMDD <= P_END_YYYYMMDD)
            AND    DIVISION_ID IN (
                       SELECT TRIM(REGEXP_SUBSTR(P_DIVISION_ID, '[^,]+', 1, LEVEL))
                       FROM   DUAL
                       CONNECT BY REGEXP_SUBSTR(P_DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                   )
            AND    VERSION_TYPE IN (
                       SELECT TRIM(REGEXP_SUBSTR(P_VERSION_TYPE, '[^,]+', 1, LEVEL))
                       FROM   DUAL
                       CONNECT BY REGEXP_SUBSTR(P_VERSION_TYPE, '[^,]+', 1, LEVEL) IS NOT NULL
                   )
            AND    EXISTS (
                       SELECT 1
                       FROM   (
                                  SELECT TRIM(REGEXP_SUBSTR(P_VERSION_NO, '[^,]+', 1, LEVEL)) AS TOKEN
                                  FROM   DUAL
                                  CONNECT BY REGEXP_SUBSTR(P_VERSION_NO, '[^,]+', 1, LEVEL) IS NOT NULL
                              ) P
                       WHERE  VERSION_NO LIKE P.TOKEN || '%'
                   )
            AND    ( NVL(ATTRIBUTE1, '') <> 'MOVE' OR ATTRIBUTE1 IS NULL )
            --AND CREATED_BY <> 'WITHOUT_SP_W' -- [PJ20200138] Created_by 'WITHOUT_SP_W' 는 제외
            GROUP BY VERSION_NO, VERSION_DESCRIPTION, VERSION_TYPE, VER_CRE_SEQ, YYYYMMDD, B.WEEK_NAME
            ORDER BY CODE DESC, VERSION_NO DESC;

    ELSIF INSTR(P_VERSION_TYPE, 'BP') != 0 THEN
        V_DESCRIPTION := 'BP IN CASE';

        OPEN O_RC1 FOR
            SELECT 'BP_Z_CURRENT' AS CODE
                 , 'Current'      AS VERSION_NO
                 , 'Current'      AS VERSION_DESCRIPTION
                 , ''             AS VERSION_TYPE
                 , ''             AS EDI_APPLY
                 , CASE WHEN 1 = 2 THEN 1 ELSE NULL END AS VER_CRE_SEQ
                 , ''             AS YYYYMMDD
                 , ''             AS CREATED_BY
                 , SYSDATE        AS CREATION_DATE
            FROM   DUAL
            UNION ALL
            SELECT VERSION_NO AS CODE
                 , VERSION_NO || '(' || B.WEEK_NAME || ')' AS VERSION_NO
                 , VERSION_DESCRIPTION
                 , VERSION_TYPE
                 , 'N'         AS EDI_APPLY
                 , VER_CRE_SEQ
                 , YYYYMMDD
                 , CREATED_BY
                 , CREATION_DATE
            FROM   SCM_MGR.DM_MST_VERSION     A
            INNER JOIN SCM_MGR.SCM_SYS_CALENDAR_M B ON A.YYYYMMDD = B.BASIS_YYYYMMDD
            WHERE  (YYYYMMDD >= P_START_YYYYMMDD AND YYYYMMDD <= P_END_YYYYMMDD)
            AND    DIVISION_ID = P_DIVISION_ID
            AND    VERSION_TYPE IN (
                       SELECT TRIM(REGEXP_SUBSTR(P_VERSION_TYPE, '[^,]+', 1, LEVEL))
                       FROM   DUAL
                       CONNECT BY REGEXP_SUBSTR(P_VERSION_TYPE, '[^,]+', 1, LEVEL) IS NOT NULL
                   )
            AND    ( P_VERSION_NO IS NULL OR VERSION_DESCRIPTION LIKE P_VERSION_NO || '%' )
            AND    ( NVL(ATTRIBUTE1, '') <> 'MOVE' OR ATTRIBUTE1 IS NULL )
            ORDER BY CODE DESC, VERSION_NO DESC;

    ELSIF INSTR(P_VERSION_TYPE, 'MF_SP_SF') != 0 THEN  --[PJ2025-50188] MF_SP를 MF_SP_SF으로 변경
                                                         -- 작성기준 DMF0082_FcstNPrice_Mgmt.cs 에서 호출
        V_DESCRIPTION := 'MF_SP_SF IN CASE';

        V_VERSION_TYPE := '';
        --EXEC SCM0002_GET_VERSIONBYWATERFALLPOPUP '20250101','20250531','test','40','MF_SP_SF_D,MF_SP_SF_W,MF_SP_SF_M',''
        IF INSTR(P_VERSION_TYPE, 'MF_SP_SF_D') != 0 THEN
            V_VERSION_TYPE := 'SP_D,MF_D,SF_D,';
        END IF;
        IF INSTR(P_VERSION_TYPE, 'MF_SP_SF_W') != 0 THEN
            V_VERSION_TYPE := V_VERSION_TYPE || 'SP_W,MF_W,SF_W,';
        END IF;
        IF INSTR(P_VERSION_TYPE, 'MF_SP_SF_M') != 0 THEN
            V_VERSION_TYPE := V_VERSION_TYPE || 'SP_M,MF_M,SF_M,';
        END IF;

        -- LEFT(@V_VERSION_TYPE, LEN(@V_VERSION_TYPE)-1) → 마지막 쉼표 제거
        V_VERSION_TYPE := SUBSTR(V_VERSION_TYPE, 1, LENGTH(V_VERSION_TYPE) - 1);

        OPEN O_RC1 FOR
            SELECT * FROM (
                SELECT 'CURRENT' AS CODE
                     , 'Current' AS VERSION_NO
                     , 'Current' AS VERSION_DESCRIPTION
                     , ''        AS VERSION_TYPE
                     , ''        AS EDI_APPLY
                     , CASE WHEN 1 = 2 THEN 1 ELSE NULL END AS VER_CRE_SEQ
                     , ''        AS YYYYMMDD
                     , ''        AS CREATED_BY
                     , SYSDATE   AS CREATION_DATE
                FROM   DUAL
                UNION ALL
                SELECT VERSION_NO AS CODE
                     , CASE WHEN C.DM_RTF_YN = 'N'
                                 THEN VERSION_NO || '(' || B.WEEK_NAME || ') (NO PLAN)'
                                 ELSE VERSION_NO || '(' || B.WEEK_NAME || ')'
                            END AS VERSION_NO
                     , VERSION_DESCRIPTION
                     , VERSION_TYPE
                     , CASE WHEN VERSION_TYPE = 'ME_S' THEN 'Y' ELSE 'N' END AS EDI_APPLY
                     , VER_CRE_SEQ
                     , YYYYMMDD
                     , MAX(CREATED_BY)      AS CREATED_BY
                     , MAX(CREATION_DATE)   AS CREATION_DATE
                FROM   SCM_MGR.DM_MST_VERSION       A
                INNER JOIN SCM_MGR.SCM_SYS_CALENDAR_M B ON A.YYYYMMDD = B.BASIS_YYYYMMDD
                LEFT  JOIN SCM_MGR.SCP_PLN_INTERFACE_YN C
                       ON  A.DIVISION_ID       = C.DIVISION_ID
                       AND B.BASIS_START_DATE  = C.PLAN_START_YYYYMMDD
                WHERE  (YYYYMMDD >= P_START_YYYYMMDD AND YYYYMMDD <= P_END_YYYYMMDD)
                AND    A.DIVISION_ID IN (
                           SELECT TRIM(REGEXP_SUBSTR(P_DIVISION_ID, '[^,]+', 1, LEVEL))
                           FROM   DUAL
                           CONNECT BY REGEXP_SUBSTR(P_DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                       )
                AND    VERSION_TYPE IN (
                           SELECT TRIM(REGEXP_SUBSTR(V_VERSION_TYPE, '[^,]+', 1, LEVEL))
                           FROM   DUAL
                           CONNECT BY REGEXP_SUBSTR(V_VERSION_TYPE, '[^,]+', 1, LEVEL) IS NOT NULL
                       )
                AND    EXISTS (
                           SELECT 1
                           FROM   (
                                      SELECT TRIM(REGEXP_SUBSTR(P_VERSION_NO, '[^,]+', 1, LEVEL)) AS TOKEN
                                      FROM   DUAL
                                      CONNECT BY REGEXP_SUBSTR(P_VERSION_NO, '[^,]+', 1, LEVEL) IS NOT NULL
                                  ) P
                           WHERE  VERSION_NO LIKE P.TOKEN || '%'
                       )
                AND    ( NVL(ATTRIBUTE1, '') <> 'MOVE' OR ATTRIBUTE1 IS NULL )
                --AND CREATED_BY <> 'WITHOUT_SP_W' -- [PJ20200138] Created_by 'WITHOUT_SP_W' 는 제외
                GROUP BY VERSION_NO, VERSION_DESCRIPTION, VERSION_TYPE, VER_CRE_SEQ, YYYYMMDD, B.WEEK_NAME, C.DM_RTF_YN
            ) A
            --팝업에 표시되는 기준 CURRENT가 제일 위, 그 다음은 코드에 상관없이 최근 생성 시간순으로 정렬 (필요시 아래 참고해서 변경바람)
            ORDER BY CASE WHEN CODE = 'CURRENT'          THEN 1  --팝업에 표시되는 순서1
                          --WHEN INSTR(CODE,'SP') <> 0   THEN 2  --팝업에 표시되는 순서2
                          --WHEN INSTR(CODE,'MF') <> 0   THEN 3  --팝업에 표시되는 순서3
                          --WHEN INSTR(CODE,'SF') <> 0   THEN 4  --팝업에 표시되는 순서4
                          ELSE 5
                          --END, VERSION_NO DESC
                     END, CREATION_DATE DESC;

    ELSIF INSTR(P_VERSION_TYPE, 'MF_SF') != 0 THEN  --[PJ2025-50188] 2. MF_SF 추가
                                                      -- 작성기준 DMF0035_MktFcstWaterfall.cs 에서 호출
        V_DESCRIPTION := 'MF_SF IN CASE';

        V_VERSION_TYPE := '';
        --EXEC SCM0002_GET_VERSIONBYWATERFALLPOPUP '20250101','20250531','test','40','MF_SF_D,MF_SF_W,MF_SF_M',''
        IF INSTR(P_VERSION_TYPE, 'MF_SF_D') != 0 THEN
            V_VERSION_TYPE := 'MF_D,SF_D,';
        END IF;
        IF INSTR(P_VERSION_TYPE, 'MF_SF_W') != 0 THEN
            V_VERSION_TYPE := V_VERSION_TYPE || 'MF_W,SF_W,';
        END IF;
        IF INSTR(P_VERSION_TYPE, 'MF_SF_M') != 0 THEN
            V_VERSION_TYPE := V_VERSION_TYPE || 'MF_M,SF_M,';
        END IF;

        V_VERSION_TYPE := SUBSTR(V_VERSION_TYPE, 1, LENGTH(V_VERSION_TYPE) - 1);

        OPEN O_RC1 FOR
            SELECT * FROM (
                SELECT 'CURRENT' AS CODE
                     , 'Current' AS VERSION_NO
                     , 'Current' AS VERSION_DESCRIPTION
                     , ''        AS VERSION_TYPE
                     , ''        AS EDI_APPLY
                     , CASE WHEN 1 = 2 THEN 1 ELSE NULL END AS VER_CRE_SEQ
                     , ''        AS YYYYMMDD
                     , ''        AS CREATED_BY
                     , SYSDATE   AS CREATION_DATE
                FROM   DUAL
                UNION ALL
                SELECT VERSION_NO AS CODE
                     , CASE WHEN C.DM_RTF_YN = 'N'
                                 THEN VERSION_NO || '(' || B.WEEK_NAME || ') (NO PLAN)'
                                 ELSE VERSION_NO || '(' || B.WEEK_NAME || ')'
                            END AS VERSION_NO
                     , VERSION_DESCRIPTION
                     , VERSION_TYPE
                     , CASE WHEN VERSION_TYPE = 'ME_S' THEN 'Y' ELSE 'N' END AS EDI_APPLY
                     , VER_CRE_SEQ
                     , YYYYMMDD
                     , MAX(CREATED_BY)      AS CREATED_BY
                     , MAX(CREATION_DATE)   AS CREATION_DATE
                FROM   SCM_MGR.DM_MST_VERSION       A
                INNER JOIN SCM_MGR.SCM_SYS_CALENDAR_M B ON A.YYYYMMDD = B.BASIS_YYYYMMDD
                LEFT  JOIN SCM_MGR.SCP_PLN_INTERFACE_YN C
                       ON  A.DIVISION_ID       = C.DIVISION_ID
                       AND B.BASIS_START_DATE  = C.PLAN_START_YYYYMMDD
                WHERE  (YYYYMMDD >= P_START_YYYYMMDD AND YYYYMMDD <= P_END_YYYYMMDD)
                AND    A.DIVISION_ID IN (
                           SELECT TRIM(REGEXP_SUBSTR(P_DIVISION_ID, '[^,]+', 1, LEVEL))
                           FROM   DUAL
                           CONNECT BY REGEXP_SUBSTR(P_DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                       )
                AND    VERSION_TYPE IN (
                           SELECT TRIM(REGEXP_SUBSTR(V_VERSION_TYPE, '[^,]+', 1, LEVEL))
                           FROM   DUAL
                           CONNECT BY REGEXP_SUBSTR(V_VERSION_TYPE, '[^,]+', 1, LEVEL) IS NOT NULL
                       )
                AND    EXISTS (
                           SELECT 1
                           FROM   (
                                      SELECT TRIM(REGEXP_SUBSTR(P_VERSION_NO, '[^,]+', 1, LEVEL)) AS TOKEN
                                      FROM   DUAL
                                      CONNECT BY REGEXP_SUBSTR(P_VERSION_NO, '[^,]+', 1, LEVEL) IS NOT NULL
                                  ) P
                           WHERE  VERSION_NO LIKE P.TOKEN || '%'
                       )
                AND    ( NVL(ATTRIBUTE1, '') <> 'MOVE' OR ATTRIBUTE1 IS NULL )
                --AND CREATED_BY <> 'WITHOUT_SP_W' -- [PJ20200138] Created_by 'WITHOUT_SP_W' 는 제외
                GROUP BY VERSION_NO, VERSION_DESCRIPTION, VERSION_TYPE, VER_CRE_SEQ, YYYYMMDD, B.WEEK_NAME, C.DM_RTF_YN
            ) A
            --팝업에 표시되는 기준 CURRENT가 제일 위, 그 다음은 코드에 상관없이 최근 생성 시간순으로 정렬 (필요시 아래 참고해서 변경바람)
            ORDER BY CASE WHEN CODE = 'CURRENT'          THEN 1     --팝업에 표시되는 순서1
                          --WHEN INSTR(CODE,'SP') <> 0   THEN 2     --팝업에 표시되는 순서2
                          --WHEN INSTR(CODE,'MF') <> 0   THEN 3     --팝업에 표시되는 순서3
                          --WHEN INSTR(CODE,'SF') <> 0   THEN 4     --팝업에 표시되는 순서4
                          ELSE 5
                          --END, VERSION_NO DESC
                     END, CREATION_DATE DESC;

    ELSE
        V_DESCRIPTION := 'ELSE CASE';

        OPEN O_RC1 FOR
            SELECT 'SP_Z_CURRENT' AS CODE
                 , 'Current'      AS VERSION_NO
                 , 'Current'      AS VERSION_DESCRIPTION
                 , ''             AS VERSION_TYPE
                 , ''             AS EDI_APPLY
                 , CASE WHEN 1 = 2 THEN 1 ELSE NULL END AS VER_CRE_SEQ
                 , ''             AS YYYYMMDD
                 , ''             AS CREATED_BY
                 , SYSDATE        AS CREATION_DATE
            FROM   DUAL
            UNION ALL
            SELECT VERSION_NO AS CODE
                 , CASE WHEN C.DM_RTF_YN = 'N'
                             THEN VERSION_NO || '(' || B.WEEK_NAME || ') (NO PLAN)'
                             ELSE VERSION_NO || '(' || B.WEEK_NAME || ')'
                        END AS VERSION_NO
                 , VERSION_DESCRIPTION
                 , VERSION_TYPE
                 , CASE WHEN VERSION_TYPE = 'ME_S' THEN 'Y' ELSE 'N' END AS EDI_APPLY
                 , VER_CRE_SEQ
                 , YYYYMMDD
                 , MAX(CREATED_BY)      AS CREATED_BY
                 , MAX(CREATION_DATE)   AS CREATION_DATE
            FROM   SCM_MGR.DM_MST_VERSION       A
            INNER JOIN SCM_MGR.SCM_SYS_CALENDAR_M B ON A.YYYYMMDD = B.BASIS_YYYYMMDD
            LEFT  JOIN SCM_MGR.SCP_PLN_INTERFACE_YN C
                   ON  A.DIVISION_ID       = C.DIVISION_ID
                   AND B.BASIS_START_DATE  = C.PLAN_START_YYYYMMDD
            WHERE  (YYYYMMDD >= P_START_YYYYMMDD AND YYYYMMDD <= P_END_YYYYMMDD)
            AND    A.DIVISION_ID IN (
                       SELECT TRIM(REGEXP_SUBSTR(P_DIVISION_ID, '[^,]+', 1, LEVEL))
                       FROM   DUAL
                       CONNECT BY REGEXP_SUBSTR(P_DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                   )
            AND    VERSION_TYPE IN (
                       SELECT TRIM(REGEXP_SUBSTR(P_VERSION_TYPE, '[^,]+', 1, LEVEL))
                       FROM   DUAL
                       CONNECT BY REGEXP_SUBSTR(P_VERSION_TYPE, '[^,]+', 1, LEVEL) IS NOT NULL
                   )
            AND    EXISTS (
                       SELECT 1
                       FROM   (
                                  SELECT TRIM(REGEXP_SUBSTR(P_VERSION_NO, '[^,]+', 1, LEVEL)) AS TOKEN
                                  FROM   DUAL
                                  CONNECT BY REGEXP_SUBSTR(P_VERSION_NO, '[^,]+', 1, LEVEL) IS NOT NULL
                              ) P
                       WHERE  VERSION_NO LIKE P.TOKEN || '%'
                   )
            AND    ( NVL(ATTRIBUTE1, '') <> 'MOVE' OR ATTRIBUTE1 IS NULL )
            --AND CREATED_BY <> 'WITHOUT_SP_W' -- [PJ20200138] Created_by 'WITHOUT_SP_W' 는 제외
            GROUP BY VERSION_NO, VERSION_DESCRIPTION, VERSION_TYPE, VER_CRE_SEQ, YYYYMMDD, B.WEEK_NAME, C.DM_RTF_YN
            ORDER BY CODE DESC, VERSION_NO DESC;

    END IF;

    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_START_YYYYMMDD' VALUE P_START_YYYYMMDD,
            'P_END_YYYYMMDD'   VALUE P_END_YYYYMMDD,
            'P_CREATED_BY'     VALUE P_CREATED_BY,
            'P_DIVISION_ID'    VALUE P_DIVISION_ID,
            'P_VERSION_TYPE'   VALUE P_VERSION_TYPE,
            'P_VERSION_NO'     VALUE P_VERSION_NO
        );
        V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT, V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE); END;
        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || V_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );

END P_SCM0002_GET_VERSIONBYWATERFALLPOPUP;