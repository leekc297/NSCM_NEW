-- ZIOUI1 SCM_MGR.PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC LAST_DDL 2026-11-20 18:11:25 조회 2026-12-15
PROCEDURE PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC
IS
/*
 * Program ID   : PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC
 * Description  : NET DEMAND(DM_PLN_NET_DEMAND) 의 GROUP 정보와 접미 설정(SCP_OPMZ_LOOKUP_MASTER_DETAIL : SCP_OPT_COST_SUPPLY_MODEL_SUFFIX)으로
 *                ESS DEMAND_GROUP 마스터(SCP_MST_ITEM_GROUP · SCP_MST_ITEM_GROUP_DETAIL)를 만든다.
 *
 * Program History
 *===================================================================================================
 *   Date         In Charge   Description
 *===================================================================================================
 * 2026.11.11     -           Initial Release (MSSQL)
 * 2026.11.20     ZIONEX      MSSQL -> Oracle 전환
 */
    V_PROGRAM_NAME          VARCHAR2(150 CHAR)  := 'PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC';
    N_LOG_COUNT             NUMBER              := 0;
    V_DEMAND_CUTOFF_DAY     VARCHAR2(8 CHAR);
    V_DM_MAX_VERSION        VARCHAR2(50 CHAR);
BEGIN
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'START', N_LOG_COUNT, '########## START OF PROCEDURE ##########', '', SYSDATE);

    BEGIN
        /* 82 고정. 최근 3일 이내 최신 버전 */
        SELECT NVL(MAX(P.CUTOFF_YYYYMMDD)
                 , TO_CHAR(FN_NEXT_DAY(SYSDATE, 'MON') - 6, 'YYYYMMDD'))          /* 당주 화요일 YYYYMMDD */
          INTO V_DEMAND_CUTOFF_DAY
          FROM DM_PLN_NET_DEMAND P
         WHERE P.DIVISION_ID      = '82'
           AND P.CUTOFF_YYYYMMDD >= TO_CHAR(SYSDATE - 3, 'YYYYMMDD');           /* 최근 3일 이내 */

        SELECT MAX(P.VERSION_NO)
          INTO V_DM_MAX_VERSION
          FROM DM_PLN_NET_DEMAND P
         WHERE P.DIVISION_ID      = '82'
           AND P.CUTOFF_YYYYMMDD  = V_DEMAND_CUTOFF_DAY;

        DBMS_OUTPUT.PUT_LINE('@V_DM_MAX_VERSION : ' || V_DM_MAX_VERSION || ' @V_DEMAND_CUTOFF_DAY : ' || V_DEMAND_CUTOFF_DAY);

        /**********************************************************************************************
         STEP 000 DEMAND 기준 데이터 — 원문 임시 표 #DEMAND_BASE 는 STEP 001 · 002 · 003 에서 같은 부분 질의(DB)로 씀
           STRING_SPLIT(PRDN_CTRY, ',') : 빈 토큰도 남기는 꼴로 펼침(토큰 수 = 쉼표 수 + 1)
           PRDN_CTRY <> ''              : MSSQL 은 공백만 있는 값도 '' 와 같게 봄 → RTRIM(..) IS NOT NULL
           MDL_GR + '-' + SUFFIX        : MSSQL 은 SUFFIX 가 NULL 이면 결과 NULL → CASE 로 같게
         **********************************************************************************************/

        /**********************************************************************************************
         STEP 001 MASTER INSERT — GROUP_ID = GROUP_NAME 그대로(원문)
           묶음 이름 비교는 AS-IS 대소문자 구분 없는 비교에 맞춰 UPPER
         **********************************************************************************************/
        INSERT INTO SCP_MST_ITEM_GROUP
             ( DIVISION_ID, GROUP_ID, GROUP_NAME, OPERATION_GROUP, VALID_YN, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE )
        WITH DB AS (
             SELECT A.DIVISION_ID
                  , A.PROJECT_CODE
                  , A.PRDN_CTRY
                  , A.PRDN_CTRY_OPT
                  , A.MDL_GR
                  , A.GROUP_NAME
                  , S.TOKEN                                                       AS NEW_PRDN_CTRY
                  , CASE WHEN SUF.SUFFIX IS NULL THEN NULL ELSE A.MDL_GR || '-' || SUF.SUFFIX END AS ITEM_ID
               FROM (SELECT DISTINCT
                            ND.DIVISION_ID
                          , ND.PROJECT_CODE
                          , ND.PRDN_CTRY
                          , ND.PRDN_CTRY_OPT
                          , ND.MDL_GR
                          , ND.PROJECT_CODE || '||' || ND.MDL_GR || '||' || REPLACE(ND.PRDN_CTRY, ',', '&') AS GROUP_NAME
                       FROM DM_PLN_NET_DEMAND ND
                      WHERE RTRIM(ND.PRDN_CTRY) IS NOT NULL
                        AND ND.MDL_GR        LIKE 'ET%'
                        AND ND.DIVISION_ID   = '82'
                        AND ND.VERSION_NO    = V_DM_MAX_VERSION) A
                  , LATERAL (SELECT REGEXP_SUBSTR(A.PRDN_CTRY, '([^,]*)(,|$)', 1, N.LVL, NULL, 1) AS TOKEN
                               FROM (SELECT LEVEL AS LVL FROM DUAL CONNECT BY LEVEL <= 101) N
                              WHERE N.LVL <= REGEXP_COUNT(A.PRDN_CTRY, ',') + 1) S
                  , (SELECT L.SEGMENT1 AS DIVISION_ID
                          , L.SEGMENT2 AS SEQ
                          , L.SEGMENT6 AS SUFFIX
                       FROM SCP_OPMZ_LOOKUP_MASTER_DETAIL L
                      WHERE L.LOOKUP_TYPE = 'SCP_OPT_COST_SUPPLY_MODEL_SUFFIX'
                        AND L.VALID_YN    = 'Y'
                        AND L.SEGMENT1    = '82') SUF
              WHERE SUF.SEQ = S.TOKEN
        )
        SELECT LIST.DIVISION_ID                                                   AS DIVISION_ID
             , LIST.GROUP_NAME                                                    AS GROUP_ID
             , LIST.GROUP_NAME                                                    AS GROUP_NAME
             , 'P'                                                                AS OPERATION_GROUP
             , 'Y'                                                                AS VALID_YN
             , V_PROGRAM_NAME                                                     AS CREATED_BY
             , SYSDATE                                                            AS CREATION_DATE
             , V_PROGRAM_NAME                                                     AS LAST_UPDATED_BY
             , SYSDATE                                                            AS LAST_UPDATE_DATE
          FROM (SELECT DISTINCT ND.DIVISION_ID, ND.GROUP_NAME
                  FROM DB ND
                 WHERE NOT EXISTS (SELECT 1
                                     FROM SCP_MST_ITEM_GROUP B
                                    WHERE B.DIVISION_ID       = '82'
                                      AND UPPER(B.GROUP_NAME) = UPPER(ND.GROUP_NAME))) LIST;

        N_LOG_COUNT := SQL%ROWCOUNT;
        COMMIT;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'LOG', N_LOG_COUNT, '########## LOG OF PROCEDURE ##########', 'STEP001 MASTER INSERT', SYSDATE);

        /**********************************************************************************************
         STEP 002 매핑되지 않는 데이터 N 처리 — PROJECT_CODE · MODEL 이 같고 PRDN_CTRY 가 겹치는 기존 상세 행
           원문 UPDATE GD ... FROM DETAIL GD JOIN GROUP IG → 묶음 표 조건은 EXISTS 로(키 DIVISION_ID · GROUP_ID)
           CHARINDEX → INSTR, LEFT → SUBSTR, SUBSTRING(…, 0) 은 MSSQL '' · Oracle NULL — 뒤 비교에서 둘 다 거짓이라 결과 같음
         **********************************************************************************************/
        UPDATE SCP_MST_ITEM_GROUP_DETAIL GD
           SET GD.LAST_UPDATED_BY  = V_PROGRAM_NAME
             , GD.LAST_UPDATE_DATE = SYSDATE
             , GD.VALID_YN         = 'N'
             , GD.GROUP_ID         = NULL
         WHERE GD.DIVISION_ID = '82'
           AND GD.ITEM_ID     LIKE 'ET%'
           AND GD.VALID_YN    = 'Y'
           AND EXISTS (SELECT 1
                         FROM SCP_MST_ITEM_GROUP IG
                        WHERE IG.DIVISION_ID = GD.DIVISION_ID
                          AND IG.GROUP_ID    = GD.GROUP_ID
                          AND IG.VALID_YN    = 'Y')
           AND EXISTS (WITH DB AS (
                            SELECT A.PROJECT_CODE
                                 , A.PRDN_CTRY
                                 , A.MDL_GR
                              FROM (SELECT DISTINCT
                                           ND.DIVISION_ID
                                         , ND.PROJECT_CODE
                                         , ND.PRDN_CTRY
                                         , ND.PRDN_CTRY_OPT
                                         , ND.MDL_GR
                                      FROM DM_PLN_NET_DEMAND ND
                                     WHERE RTRIM(ND.PRDN_CTRY) IS NOT NULL
                                       AND ND.MDL_GR        LIKE 'ET%'
                                       AND ND.DIVISION_ID   = '82'
                                       AND ND.VERSION_NO    = V_DM_MAX_VERSION) A
                                 , LATERAL (SELECT REGEXP_SUBSTR(A.PRDN_CTRY, '([^,]*)(,|$)', 1, N.LVL, NULL, 1) AS TOKEN
                                              FROM (SELECT LEVEL AS LVL FROM DUAL CONNECT BY LEVEL <= 101) N
                                             WHERE N.LVL <= REGEXP_COUNT(A.PRDN_CTRY, ',') + 1) S
                                 , (SELECT L.SEGMENT2 AS SEQ
                                      FROM SCP_OPMZ_LOOKUP_MASTER_DETAIL L
                                     WHERE L.LOOKUP_TYPE = 'SCP_OPT_COST_SUPPLY_MODEL_SUFFIX'
                                       AND L.VALID_YN    = 'Y'
                                       AND L.SEGMENT1    = '82') SUF
                             WHERE SUF.SEQ = S.TOKEN
                       )
                       SELECT 1
                         FROM (SELECT LIST2.GROUP_ID, LIST2.PROJECT_CODE
                                 FROM (SELECT DISTINCT
                                              LIST.GROUP_ID
                                            , CASE WHEN LIST.P1 - 1 > 0 THEN SUBSTR(LIST.GROUP_NAME, 1, LIST.P1 - 1) ELSE LIST.GROUP_NAME END AS PROJECT_CODE
                                            , SUBSTR(LIST.GROUP_NAME
                                                   , CASE WHEN LIST.P1 + 2 >= 1 THEN LIST.P1 + 2 ELSE 1 END
                                                   , CASE WHEN LIST.P2 - LIST.P1 - 2 >= 0 THEN LIST.P2 - LIST.P1 - 2 ELSE 0 END) AS MODEL_ID
                                            , SUBSTR(LIST.GROUP_NAME
                                                   , CASE WHEN LIST.P2 + 2 >= 1 THEN LIST.P2 + 2 ELSE 1 END
                                                   , CASE WHEN LENGTH(RTRIM(LIST.GROUP_NAME)) >= 0 THEN LENGTH(RTRIM(LIST.GROUP_NAME)) ELSE 0 END) AS PRDN_CTRY
                                         FROM (SELECT X.GROUP_ID
                                                    , X.GROUP_NAME
                                                    , X.P1
                                                    , INSTR(X.GROUP_NAME, '||', X.P1 + 2) AS P2
                                                 FROM (SELECT IG2.GROUP_ID
                                                            , IG2.GROUP_NAME
                                                            , INSTR(IG2.GROUP_NAME, '||') AS P1
                                                         FROM SCP_MST_ITEM_GROUP_DETAIL GD2
                                                            , SCP_MST_ITEM_GROUP IG2
                                                        WHERE GD2.DIVISION_ID = IG2.DIVISION_ID
                                                          AND GD2.GROUP_ID    = IG2.GROUP_ID
                                                          AND GD2.DIVISION_ID = '82'
                                                          AND GD2.ITEM_ID     LIKE 'ET%'
                                                          AND GD2.VALID_YN    = 'Y'
                                                          AND IG2.VALID_YN    = 'Y'
                                                          AND IG2.GROUP_NAME  LIKE GD2.PROJECT_CODE || '||%||%') X) LIST) LIST2
                                    , DB B
                                    , LATERAL (SELECT REGEXP_SUBSTR(LIST2.PRDN_CTRY, '([^,]*)(,|$)', 1, N.LVL, NULL, 1) AS TOKEN
                                                 FROM (SELECT LEVEL AS LVL FROM DUAL CONNECT BY LEVEL <= 101) N
                                                WHERE N.LVL <= REGEXP_COUNT(LIST2.PRDN_CTRY, ',') + 1) S1
                                    , LATERAL (SELECT REGEXP_SUBSTR(B.PRDN_CTRY, '([^,]*)(,|$)', 1, N.LVL, NULL, 1) AS TOKEN
                                                 FROM (SELECT LEVEL AS LVL FROM DUAL CONNECT BY LEVEL <= 101) N
                                                WHERE N.LVL <= REGEXP_COUNT(B.PRDN_CTRY, ',') + 1) S2
                                WHERE LIST2.PROJECT_CODE = B.PROJECT_CODE
                                  AND LIST2.MODEL_ID     = B.MDL_GR
                                  AND TRIM(S1.TOKEN)     = TRIM(S2.TOKEN)) LIST3
                        WHERE GD.PROJECT_CODE = LIST3.PROJECT_CODE
                          AND GD.GROUP_ID     = LIST3.GROUP_ID);

        N_LOG_COUNT := SQL%ROWCOUNT;
        COMMIT;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'LOG', N_LOG_COUNT, '########## LOG OF PROCEDURE ##########', 'STEP 002 매핑되지 않는 데이터 N 처리', SYSDATE);

        /**********************************************************************************************
         STEP 003 DETAIL 데이터 생성 (MERGE INTO) — 키 DIVISION_ID · PROJECT_CODE · ITEM_ID
           ONE_MODEL = PRDN_CTRY_OPT 가 'OR' 이면 'Y', 아니면 'N'
         **********************************************************************************************/
        MERGE INTO SCP_MST_ITEM_GROUP_DETAIL T
        USING (
              WITH DB AS (
                   SELECT A.DIVISION_ID
                        , A.PROJECT_CODE
                        , A.PRDN_CTRY_OPT
                        , A.GROUP_NAME
                        , CASE WHEN SUF.SUFFIX IS NULL THEN NULL ELSE A.MDL_GR || '-' || SUF.SUFFIX END AS ITEM_ID
                     FROM (SELECT DISTINCT
                                  ND.DIVISION_ID
                                , ND.PROJECT_CODE
                                , ND.PRDN_CTRY
                                , ND.PRDN_CTRY_OPT
                                , ND.MDL_GR
                                , ND.PROJECT_CODE || '||' || ND.MDL_GR || '||' || REPLACE(ND.PRDN_CTRY, ',', '&') AS GROUP_NAME
                             FROM DM_PLN_NET_DEMAND ND
                            WHERE RTRIM(ND.PRDN_CTRY) IS NOT NULL
                              AND ND.MDL_GR        LIKE 'ET%'
                              AND ND.DIVISION_ID   = '82'
                              AND ND.VERSION_NO    = V_DM_MAX_VERSION) A
                        , LATERAL (SELECT REGEXP_SUBSTR(A.PRDN_CTRY, '([^,]*)(,|$)', 1, N.LVL, NULL, 1) AS TOKEN
                                     FROM (SELECT LEVEL AS LVL FROM DUAL CONNECT BY LEVEL <= 101) N
                                    WHERE N.LVL <= REGEXP_COUNT(A.PRDN_CTRY, ',') + 1) S
                        , (SELECT L.SEGMENT2 AS SEQ
                                , L.SEGMENT6 AS SUFFIX
                             FROM SCP_OPMZ_LOOKUP_MASTER_DETAIL L
                            WHERE L.LOOKUP_TYPE = 'SCP_OPT_COST_SUPPLY_MODEL_SUFFIX'
                              AND L.VALID_YN    = 'Y'
                              AND L.SEGMENT1    = '82') SUF
                    WHERE SUF.SEQ = S.TOKEN
              )
              SELECT A.DIVISION_ID                                               AS DIVISION_ID
                   , A.ITEM_ID                                                   AS ITEM_ID
                   , A.GROUP_NAME                                                AS GROUP_NAME
                   , A.PROJECT_CODE                                              AS PROJECT_CODE
                   , B.GROUP_ID                                                  AS GROUP_ID
                   , A.PRDN_CTRY_OPT                                             AS PRDN_CTRY_OPT
                FROM DB A
                   , SCP_MST_ITEM_GROUP B
               WHERE A.DIVISION_ID       = B.DIVISION_ID
                 AND UPPER(A.GROUP_NAME) = UPPER(B.GROUP_NAME)
              ) S
           ON (    T.DIVISION_ID  = S.DIVISION_ID
               AND T.PROJECT_CODE = S.PROJECT_CODE
               AND T.ITEM_ID      = S.ITEM_ID)
         WHEN MATCHED THEN
              UPDATE
                 SET T.GROUP_ID         = S.GROUP_ID
                   , T.VALID_YN         = 'Y'
                   , T.ONE_MODEL        = CASE WHEN S.PRDN_CTRY_OPT = 'OR' THEN 'Y' ELSE 'N' END
                   , T.LAST_UPDATED_BY  = V_PROGRAM_NAME
                   , T.LAST_UPDATE_DATE = SYSDATE
         WHEN NOT MATCHED THEN
              INSERT ( DIVISION_ID, PROJECT_CODE, ITEM_ID, GROUP_ID, VALID_YN, ONE_MODEL, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE )
              VALUES ( S.DIVISION_ID, S.PROJECT_CODE, S.ITEM_ID, S.GROUP_ID, 'Y', CASE WHEN S.PRDN_CTRY_OPT = 'OR' THEN 'Y' ELSE 'N' END
                     , V_PROGRAM_NAME, SYSDATE, V_PROGRAM_NAME, SYSDATE );

        N_LOG_COUNT := SQL%ROWCOUNT;
        COMMIT;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'LOG', N_LOG_COUNT, '########## LOG OF PROCEDURE ##########', 'STEP 003 DETAIL 데이터 생성. (MERGE INTO)', SYSDATE);

    EXCEPTION
        WHEN OTHERS THEN
            /* 원문 CATCH: 오류를 기록만 하고 다시 던지지 않음. 원문은 단계마다 자동 확정이라 앞 단계는 남음 → 실패한 문장만 되돌림(문장 단위) */
            ROLLBACK;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'ERROR', N_LOG_COUNT, SUBSTR(SQLERRM, 1, 1000), 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 480), SYSDATE);
    END;

    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'END', N_LOG_COUNT, '########## END OF PROCEDURE ##########', '', SYSDATE);
END PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC;