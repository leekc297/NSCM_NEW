CREATE OR REPLACE PROCEDURE SCM_MGR.PR_SCP_ANL_TACT_TIME
(
      p_plan_cycle           VARCHAR2
    , p_plan_start_yyyymmdd  VARCHAR2     -- plan_name
    , p_plan_id              VARCHAR2
    , p_modeling_id          VARCHAR2
    , p_seq                  VARCHAR2
    , p_plan_type            VARCHAR2
    , p_master_id            VARCHAR2
    , p_division_id          VARCHAR2
    , p_engine_plan_id       VARCHAR2
    , p_user_id              VARCHAR2   DEFAULT 'scp_batch'
    ---- , p_debug       OUT INTEGER
    )
 AS

/*
 * ========================================
 * [변환검증] 2026-03-02 20:38:59
 * 파일: dbo.PR_SCP_ANL_TACT_TIME.sql
 * ----------------------------------------
 * ⚠ BEGIN: BEGIN:2  END:4  차이:-2
 * ----------------------------------------
 * BEGIN 위치: L88, L133
 * END;  위치: L651, L664, L694, L742
 * ----------------------------------------
 * 힌트: END가 2개 더 많음 → 고아 END; 확인 필요
 * 수정 완료 후 이 주석 블록을 삭제하세요.
 * ========================================
 */


    v_batch_user VARCHAR2(150 CHAR) := N'';
    v_program_name VARCHAR2(150 CHAR) := 'PR_SCP_ANL_TACT_TIME';
    v_log_type VARCHAR2(30 CHAR);
    n_log_count INTEGER := 0;
    v_log_message VARCHAR2(1000 CHAR);
    v_description VARCHAR2(500 CHAR);
    v_table_id VARCHAR2(150 CHAR) := 'SCP_ANL_TACT_TIME';
    d_event_date DATE;
    v_start_time DATE := SYSTIMESTAMP;
    v_exec_time VARCHAR2(10 CHAR) := NULL--'[00:00]';
    v_bucket_yyyymmdd VARCHAR2(8 CHAR) := FN_GET_BUCKET_YYYYMMDD(0);
    v_bucket_yyyymm0 VARCHAR2(6 CHAR) := SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 0), 'YYYYMMDD'), 1, 6);
    v_bucket_yyyymm1 VARCHAR2(6 CHAR) := SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 1), 'YYYYMMDD'), 1, 6);
    v_bucket_yyyymm2 VARCHAR2(6 CHAR) := SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 2), 'YYYYMMDD'), 1, 6);
    v_pet_date VARCHAR2(12 CHAR) := NULL;
    v_cnt_1  INTEGER := 0;
BEGIN
                    -- LOG 용 변수 설정

    v_batch_user := p_user_id







    -- 2023.03.29 IF (p_division_id = 'EE' OR p_division_id = 'EE_UC')		-- 2022.03.22 KSW JV GM 반영 <-- p_division_id = 'EE'
	SELECT COUNT(1)
	INTO v_cnt_1
	FROM SCM_MST_DIVISION   -- 2023.03.29 HM JV 가상 사업부 추가 대응
	WHERE DIVISION_ID = p_division_id
	AND ATTRIBUTE3  = 'EE'
	AND VALID_YN	 = 'Y';
	IF v_cnt_1 > 0 THEN
            RETURN;
       END IF;

  -- 시작 LOG
    v_log_type := 'START';
    v_log_message := N'########## Start of procedure ##########';
    v_description := v_program_name  ||  ':'  ||  p_division_id  ||  N' SCP_ANL_TACT_TIME INSERT INTO LOGIC';
    d_event_date := SYSTIMESTAMP;
    PR_SCP_SYS_LOG_BATCH  p_program_name  = v_program_name
                              ,p_log_type      = v_log_type
                              ,p_log_count     = n_log_count
                              ,p_log_message   = v_log_message
                              ,p_description   = v_description
                              ,p_event_date    = d_event_date
                              ,p_user_id       = v_batch_user


    -- 임시 실행시간 확인용







    -- BEGIN TRY (Oracle: EXCEPTION 블록으로 대체)
      BEGIN

      --
	    -- * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - start

		SELECT p.horizon_end_date
  INTO v_pet_date
		FROM   scm_mst_plan p
		WHERE  p.division_id = p_division_id
		AND    p.plan_id     = p_plan_id ;

		v_pet_date := TO_CHAR(TO_DATE(v_pet_date, 'YYYYMMDD') + (37), 'YYYYMMDD');
		-- * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - end


        -- --------------------------------------------------------
        -- 1. SCP_ANL_TACT_TIME 삭제
        -- --------------------------------------------------------
        DELETE SCP_ANL_TACT_TIME
        WHERE 1=1
          AND YYYYMMDD  >= v_bucket_yyyymm0 + '01' --SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 0), 'YYYYMMDD'), 1, 6)+'01'
          AND DIVISION_ID = p_division_id;

        -- --------------------------------------------------------
        -- 2. SCP_ANL_TACT_TIME 입력
        -- --------------------------------------------------------
        /* 2.1 OUTSOURCING VENDOR */
        INSERT INTO SCP_ANL_TACT_TIME WITH(TABLOCK)
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMMDD
             , TACT_TIME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1 -- ITEM_UOM
              )
            SELECT A.DIVISION_ID
                  ,A.PLANT_SITE_ID AS SCM_SITE_ID
                  ,(SELECTPLANT_ID
                      FROM SCM_MST_SITE X
                     WHERE X.DIVISION_ID = A.DIVISION_ID
                       AND X.SCM_SITE_ID = A.PLANT_SITE_ID ) AS OPERATION_ID
                  ,'-'  AS LINE_ID
                  ,A.ITEM_ID
                  ,B.YYYYMMDD
             --     , (1440 * 60) / A.DAILY_CAPA_QTY   AS TACT_TIME
                  , 60          AS TACT_TIME --SECOND
                  , 'SCP_BATCH' AS CREATED_BY
                  , SYSDATE   AS CREATION_DATE
                  , 'SCP_BATCH' AS LAST_UPDATED_BY
                  , SYSDATE   AS LAST_UPDATE_DATE
                  , ITEM_UOM
            FROM
                (
FETCH FIRST 1 ROWS ONLY
                 SELECT O.DIVISION_ID,
                        O.PLANT_SITE_ID,
                        O.ITEM_ID,
                       (SELECTITEM_UOM
                          FROM SCM_MST_ITEM_SN U
                         WHERE U.DIVISION_ID = O.DIVISION_ID
                          AND U.ITEM_ID      = O.ITEM_ID  ) AS ITEM_UOM
                 FROM SCP_MST_OUTSOURCING_CAPA O
                      INNER JOIN SCM_MST_SITE S         -- ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정
                             ON S.DIVISION_ID              = O.DIVISION_ID
                            AND S.SCM_SITE_ID              = O.PLANT_SITE_ID
                            AND S.OSP_YN                   = 'Y'
                            AND NVL(S.ATTRIBUTE1, 'N')  IN ('N','')
                WHERE 1=1
                  AND O.ITEM_ID    <> '-'
                  AND O.VALID_YN    = 'Y'
                  AND O.DIVISION_ID = p_division_id
                ) A CROSS JOIN
                (  -- 400 DAYS
FETCH FIRST 1 ROWS ONLY
                 SELECT C.BASIS_YYYYMMDD AS YYYYMMDD
                   FROM SCM_SYS_CALENDAR_M    C
                  WHERE 1=1
                    AND C.BASIS_YYYYMMDD >= v_bucket_yyyymm0 + '01' --SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 0), 'YYYYMMDD'), 1, 6)+'01'

					-- * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - start
                    --AND C.BASIS_YYYYMMDD <  TO_CHAR(TO_DATE(v_bucket_yyyymmdd, 'YYYYMMDD') + (400), 'YYYYMMDD')
					--
					AND C.BASIS_YYYYMMDD <  v_pet_date
					-- * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - end
                ) B;

        /* 2.2 ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정 */
        INSERT INTO SCP_ANL_TACT_TIME WITH(TABLOCK)
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMMDD
             , TACT_TIME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1 -- ITEM_UOM
              )
            SELECT A.DIVISION_ID
                  ,A.PLANT_SITE_ID AS SCM_SITE_ID
                  ,A.OPERATION_ID
                  ,A.LINE_ID
                  ,A.ITEM_ID
                  ,B.YYYYMMDD
                  ,NVL(A.TACT_TIME,0) AS TACT_TIME
                  ,'SCP_BATCH' AS CREATED_BY
                  ,SYSDATE   AS CREATION_DATE
                  ,'SCP_BATCH' AS LAST_UPDATED_BY
                  ,SYSDATE   AS LAST_UPDATE_DATE
                  ,A.ITEM_UOM
            FROM
                (
                 SELECT T.DIVISION_ID,
                        T.PLANT_SITE_ID,
                        T.OPERATION_ID,
                        T.LINE_ID,
                        T.ITEM_ID,
                        --T.ITEM_UOM,
                        (SELECTITEM_UOM
                           FROM SCM_MST_ITEM_SN U
                          WHERE U.DIVISION_ID = T.DIVISION_ID
                            AND U.ITEM_ID     = T.ITEM_ID  ) AS ITEM_UOM,;
                        T.TACT_TIME
                        -- T TABLE에는 ITEM_UOM이 있음.
                   FROM SCP_MST_TACT_TIME_OSP T
                        INNER JOIN SCM_MST_SITE S
                            ON S.DIVISION_ID              = T.DIVISION_ID
                           AND S.SCM_SITE_ID              = T.PLANT_SITE_ID
                           AND S.OSP_YN                   = 'Y'
                           AND NVL(S.ATTRIBUTE1, 'N')  = 'Y'
                  WHERE 1=1
                    AND T.VALID_YN   = 'Y'
                    --AND S.OSP_YN     = 'Y'
                    AND T.DIVISION_ID = p_division_id
                 ) A CROSS JOIN
                 (  -- M+2 ~400 DAYS
FETCH FIRST 1 ROWS ONLY
                  SELECT C.BASIS_YYYYMMDD AS YYYYMMDD
                    FROM SCM_SYS_CALENDAR_M    C
                   WHERE 1=1
                     AND C.BASIS_YYYYMMDD >= v_bucket_yyyymm0 + '01' --SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 0), 'YYYYMMDD'), 1, 6)+'01'

					 -- * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - start
                     --AND C.BASIS_YYYYMMDD <  TO_CHAR(TO_DATE(v_bucket_yyyymmdd, 'YYYYMMDD') + (400), 'YYYYMMDD')
					 --
					 AND C.BASIS_YYYYMMDD <  v_pet_date
					 -- * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - end
                 ) B;
            --  WHERE 0 = 0
			 WHERE PLANT_SITE_ID IS NOT NULL; -- 개발서버 실행시 주석해제 KSW

        /* 2.3 당차월 사내 TACT TIME */
        INSERT INTO SCP_ANL_TACT_TIME WITH(TABLOCK)
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMMDD
             , TACT_TIME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1 -- ITEM_UOM
             )
            SELECT A.DIVISION_ID
                  ,A.PLANT_SITE_ID AS SCM_SITE_ID
                  ,A.OPERATION_ID
                  ,A.LINE_ID
                  ,A.ITEM_ID
                  ,B.YYYYMMDD
                --  ,NVL(A.TACT_TIME,0) AS TACT_TIME
                  , CASE SUBSTR(B.YYYYMMDD,1,6) WHEN v_bucket_yyyymm0 -- SUBSTR(TO_CHAR(ADD_MONTHS(SYSDATE, 0), 'YYYYMMDD'),1,6)
                                                        THEN NVL(TACT_TIME0,0)
                                                   WHEN v_bucket_yyyymm1 --SUBSTR(TO_CHAR(ADD_MONTHS(SYSDATE, 1), 'YYYYMMDD'),1,6)
                                                        THEN NVL(TACT_TIME1,NVL(TACT_TIME0,0))
                                                  -- ELSE NVL(TACT_TIME2,NVL(TACT_TIME1,NVL(TACT_TIME0,0)))
                    END AS TACT_TIME
                  , 'SCP_BATCH' AS CREATED_BY
                  , SYSDATE   AS CREATION_DATE
                  , 'SCP_BATCH' AS LAST_UPDATED_BY
                  , SYSDATE   AS LAST_UPDATE_DATE
                  , A.ITEM_UOM
            FROM
                ( -- Table A
                   SELECT  DIVISION_ID
                         , PLANT_SITE_ID
                         , ITEM_ID
                         , OPERATION_ID
                         , LINE_ID
                         , TACT_TIME2
                         , TACT_TIME1
                         , TACT_TIME0
                         , VALID_YN
                         , CREATED_BY
                         , CREATION_DATE
                         , LAST_UPDATED_BY
                         , LAST_UPDATE_DATE
                         , (SELECTITEM_UOM
                              FROM SCM_MST_ITEM_SN U
                             WHERE U.DIVISION_ID = X.DIVISION_ID
                               AND U.ITEM_ID     = X.ITEM_ID  ) AS ITEM_UOM
                   FROM
                         (-- Table X
FETCH FIRST 1 ROWS ONLY
                                SELECT   SUB.DIVISION_ID
                                        ,SUB.PLANT_SITE_ID
                                        ,SUB.ITEM_ID
                                        ,SUB.OPERATION_ID
                                        ,SUB.LINE_ID

                                        ,MAX( CASE WHEN SUB.MONTH = v_bucket_yyyymm2 THEN SUB.TACT_TIME ELSE NULL END ) AS TACT_TIME2
                                        ,MAX( CASE WHEN SUB.MONTH = v_bucket_yyyymm1 THEN SUB.TACT_TIME ELSE NULL END ) AS TACT_TIME1
                                        ,MAX( CASE WHEN SUB.MONTH = v_bucket_yyyymm0 THEN SUB.TACT_TIME ELSE NULL END ) AS TACT_TIME0

                                        , 'Y'       AS VALID_YN
                                        , 'COPY'    AS CREATED_BY
                                        , SYSDATE AS CREATION_DATE
                                        , 'COPY'    AS LAST_UPDATED_BY
                                        , SYSDATE AS LAST_UPDATE_DATE

                                  FROM
                                           (-- Table SUB
                                             SELECT T.DIVISION_ID
                                                  , T.PLANT_ID || '-'
                                                     ||
                                                     (SELECTNVL(I.SCP_OPERATION_GROUP, NULL)
                                                       FROM SCM_MST_ITEM_SN I
                                                       WHERE 1=1
                                                       AND I.DIVISION_ID          = T.DIVISION_ID
                                                       AND I.ITEM_ID              = T.ITEM_ID
                                                     )  AS PLANT_SITE_ID
                                                  , T.ITEM_ID
                                                  , T.OPERATION_ID
                                                  , T.LINE_ID
                                                  , T.MONTH
                                                  , MAX(NVL(t.tact_time, 0))  AS TACT_TIME
											  /* -- PJ20209642
                                                  , (CASE WHEN (SELECT /*__FETCH_1__*/NVL(I.SCP_OPERATION_GROUP, NULL)
                                                                 FROM SCM_MST_ITEM_SN I
                                                                WHERE 1=1
                                                                  AND I.DIVISION_ID          = T.DIVISION_ID
                                                                  AND I.ITEM_ID              = T.ITEM_ID
                                                                ) <> 'E'
                                                            THEN IIF( SUM(NVL(t.daily_capa,0)) = 0 , 0, ROUND((60 * 60 * 24)/MAX(NVL(t.daily_capa,0)),3) ) -- 셀, 팩일때
                                                          --전극일때
                                                          WHEN MAX(NVL(l.lane_qty, 0)) = 0
                                                            THEN MAX(NVL(t.tact_time, 0))
                                                          ELSE MAX(NVL(t.tact_time, 0)) / MAX(NVL(l.lane_qty, 0))
FETCH FIRST 1 ROWS ONLY
                                                     END )   AS TACT_TIME
												*/

                                               FROM   scm_mst_tact_time_ver_h_v T   -- PJ20209642
                                               --FROM SCM_MST_TACT_TIME_SN T
                                                    LEFT OUTER JOIN scm_mst_item_lane_m_sn l
                                                                          ON     t.division_id  = l.division_id
                                                                          AND    t.company_id   = l.company_id
                                                                          AND    t.site_id      = l.site_id
                                                                          AND    t.plant_id     = l.plant_id
                                                                          AND    t.factory_id   = l.factory_id
                                                                          AND    t.item_id      = l.item_id
											  /* -- PJ20209642
                                                    INNER JOIN SCM_MST_ITEM_LINE_ASSIGN_SN  A
                                                                          ON  T.DIVISION_ID    = A.DIVISION_ID
                                                                          AND T.OPERATION_ID   = A.OPERATION_ID
                                                                          AND T.ITEM_ID        = A.ITEM_ID
                                                                          AND T.LINE_ID        = A.LINE_ID
                                                                          AND T.MONTH          = A.MONTH;
												*/
                                              WHERE 1=1
                                                AND T.DIVISION_ID    = p_division_id
/*
                                                AND T.OPERATION_ID   IN (
                                                                          SELECT DISTINCT b.segment4
                                                                            FROM scm_adm_lookup_master_detail b
                                                                           WHERE b.lookup_type = 'LOCATION_GROUP_ROUTE'
                                                                             AND b.valid_yn    = 'Y'
                                                                             AND b.segment3    = 'Y' -- Capa 세부 공정 여부
                                                                         )
 */
                                                -- PJ20216891
                                                -- ISUZU item
                                                AND (;
                                                     T.OPERATION_ID IN (
                                                                        SELECT DISTINCT b.segment4
                                                                          FROM scm_adm_lookup_master_detail b
                                                                         WHERE b.lookup_type = 'LOCATION_GROUP_ROUTE'
                                                                           AND b.valid_yn    = 'Y'
                                                                           AND b.segment3    = 'Y' -- Capa 세부 공정 여부
                                                                       )
                                                     OR (;
                                                         T.OPERATION_ID = 'P5000'
                                                         AND EXISTS (
                                                                     SELECT 1
                                                                       FROM SCM_MST_FINAL_ITEM_V A
                                                                      INNER JOIN SCP_MST_FINAL_ITEM_V B  ON A.ITEM_ID = B.ITEM_ID
                                                                      WHERE A.ITEM_ID = T.ITEM_ID
                                                                        AND A.IS_YN = 'Y'
                                                                    )
                                                        )
                                                    )
                                                AND T.MONTH          in ( v_bucket_yyyymm1, v_bucket_yyyymm0
                                                                        --  select SUBSTR(TO_CHAR(ADD_MONTHS(SYSDATE, 2), 'YYYYMMDD'),1,6)  --1순위:차차월
                                                                        --  union all
                                                                          --select SUBSTR(TO_CHAR(ADD_MONTHS(SYSDATE, 1), 'YYYYMMDD'),1,6)  --2순위:차월
                                                                          --union all
                                                                          --select SUBSTR(TO_CHAR(ADD_MONTHS(SYSDATE, 0), 'YYYYMMDD'),1,6)  --3순위:당월
                                                                         )
											  /* -- PJ20209642
                                                AND A.ACTIVE_FLAG    ='Y'
                                                AND A.PRIORITY       NOT IN ( 0, 9 );
												*/

                                              GROUP BY T.DIVISION_ID
                                                     , T.PLANT_ID
                                                     , T.ITEM_ID
                                                     , T.OPERATION_ID
                                                     , T.LINE_ID
                                                     , T.MONTH
                                              HAVING MAX(NVL(t.tact_time, 0)) > 0
											  /* -- PJ20209642
                                              HAVING (CASE WHEN (SELECTNVL(I.SCP_OPERATION_GROUP, NULL)
                                                                  FROM SCM_MST_ITEM_SN I
                                                                WHERE 1=1
                                                                  AND I.DIVISION_ID          = T.DIVISION_ID
                                                                  AND I.ITEM_ID              = T.ITEM_ID
                                                                ) <> 'E'
                                                            THEN IIF( SUM(NVL(t.daily_capa,0)) = 0 , 0, ROUND((60 * 60 * 24)/MAX(NVL(t.daily_capa,0)),3) ) -- 셀, 팩일때
                                                         --전극일때
                                                          WHEN MAX(NVL(l.lane_qty, 0)) = 0
                                                            THEN MAX(NVL(t.tact_time, 0))
                                                          ELSE MAX(NVL(t.tact_time, 0)) / MAX(NVL(l.lane_qty, 0))
FETCH FIRST 1 ROWS ONLY
                                                     END )   > 0
												*/
                                           ) SUB;
                                 WHERE 1=1
                                GROUP BY SUB.DIVISION_ID
                                        ,SUB.PLANT_SITE_ID
                                        ,SUB.ITEM_ID
                                        ,SUB.OPERATION_ID
                                        ,SUB.LINE_ID
                         ) X;
                ) A CROSS JOIN
                (  -- M0, M+1 DAYS
                 SELECT C.BASIS_YYYYMMDD AS YYYYMMDD
                   FROM SCM_SYS_CALENDAR_M    C
                  WHERE 1=1
                    AND C.BASIS_YYYYMMDD >= v_bucket_yyyymm0 + '01' --SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 0), 'YYYYMMDD'), 1, 6)+'01'
                    AND C.BASIS_YYYYMMDD <  v_bucket_yyyymm2 + '01' --SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 2), 'YYYYMMDD'), 1, 6)+'01'
                ) B;
			WHERE PLANT_SITE_ID IS NOT NULL; -- 개발서버 실행시 주석해제 KSW

        /* 2.4 차차월이후  사내 TACT TIME = SCP TACT TIME */
        INSERT INTO SCP_ANL_TACT_TIME WITH(TABLOCK)
             ( DIVISION_ID
             , SCM_SITE_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMMDD
             , TACT_TIME
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1 -- ITEM_UOM
              )
            SELECT A.DIVISION_ID
                  ,A.PLANT_SITE_ID AS SCM_SITE_ID
                  ,A.OPERATION_ID
                  ,A.LINE_ID
                  ,A.ITEM_ID
                  ,B.YYYYMMDD
                  ,NVL(A.TACT_TIME,0) AS TACT_TIME
                  , 'SCP_BATCH' AS CREATED_BY
                  , SYSDATE   AS CREATION_DATE
                  , 'SCP_BATCH' AS LAST_UPDATED_BY
                  , SYSDATE   AS LAST_UPDATE_DATE
                  ,A.ITEM_UOM
            FROM
                (
                SELECT T.DIVISION_ID,
                       T.PLANT_SITE_ID,
                       T.OPERATION_ID,
                       T.LINE_ID,
                       T.ITEM_ID,
                       T.ITEM_UOM,
                       T.TACT_TIME
                       -- T TABLE에는 ITEM_UOM이 있음.
                  FROM SCP_MST_TACT_TIME T
                       INNER JOIN SCM_MST_SITE S
                          ON T.DIVISION_ID   = S.DIVISION_ID
                         AND T.PLANT_SITE_ID = S.SCM_SITE_ID
                 WHERE 1=1
                   AND T.VALID_YN   = 'Y'
                   AND S.OSP_YN     <> 'Y'
                   AND T.DIVISION_ID = p_division_id
                ) A CROSS JOIN
                (  -- M+2 ~400 DAYS
                 SELECT C.BASIS_YYYYMMDD AS YYYYMMDD
                   FROM SCM_SYS_CALENDAR_M    C
                  WHERE 1=1
                    AND C.BASIS_YYYYMMDD >= v_bucket_yyyymm2 + '01' --SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 2), 'YYYYMMDD'), 1, 6)+'01'

					-- * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - start
                    --AND C.BASIS_YYYYMMDD <  TO_CHAR(TO_DATE(v_bucket_yyyymmdd, 'YYYYMMDD') + (400), 'YYYYMMDD')
					--
					AND C.BASIS_YYYYMMDD <  v_pet_date
					-- * 2021.05.10   KSW         PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 - 중장기 플랜 대응 - end
                ) B;

        -- --------------------------------------------------------
        -- 3. SCP_MST_TACT_TIME_EXCEPT 예외구간 반영
        -- --------------------------------------------------------
        UPDATE X
           SET X.TACT_TIME        = Y.TACT_TIME
              ,X.LAST_UPDATED_BY  = 'EXCEPT'
              ,X.LAST_UPDATE_DATE = SYSDATE
          FROM SCP_ANL_TACT_TIME X
          INNER JOIN
          (
            SELECT DIVISION_ID
                  ,PLANT_SITE_ID AS SCM_SITE_ID
                  ,OPERATION_ID
                  ,LINE_ID
                  ,ITEM_ID
                  ,TACT_TIME_START_DATE
                  ,TACT_TIME_END_DATE
                  ,(CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
              FROM SCP_MST_TACT_TIME_EXCEPT
             WHERE DIVISION_ID         = p_division_id
               AND TACT_TIME_END_DATE >= v_bucket_yyyymmdd
            UNION
            -- ESS 외주 Line별 생산 Target 관련 OSP_YN로직 수정
            SELECT DIVISION_ID
                  ,PLANT_SITE_ID AS SCM_SITE_ID
                  ,OPERATION_ID
                  ,LINE_ID
                  ,ITEM_ID
                  ,TACT_TIME_START_DATE
                  ,TACT_TIME_END_DATE
                  ,(CASE USE_YN WHEN 'N' THEN 0.0 ELSE TACT_TIME END) AS TACT_TIME
              FROM SCP_MST_TACT_TIME_EXCEPT_OSP
             WHERE DIVISION_ID         = p_division_id
               AND TACT_TIME_END_DATE >= v_bucket_yyyymmdd
          ) Y;
          ON  0 = 0
          AND X.DIVISION_ID    = Y.DIVISION_ID
          AND X.SCM_SITE_ID    = Y.SCM_SITE_ID
          AND X.OPERATION_ID   = Y.OPERATION_ID
          AND X.LINE_ID        = Y.LINE_ID
          AND X.ITEM_ID        = Y.ITEM_ID
          AND ( X.YYYYMMDD >= Y.TACT_TIME_START_DATE AND X.YYYYMMDD <= Y.TACT_TIME_END_DATE );

        -- --------------------------------------------------------
        -- 4. 소형전지, 전극 UOM='EA'인 경우는
        --    원각형 전극이며, TACT TIME은 UOM CONVERSION VALUE로 나눈다.
        -- --------------------------------------------------------
        IF p_division_id = '40' THEN

            UPDATE SCP_ANL_TACT_TIME
            SET    ATTRIBUTE2 = ( SELECTCASE SUB.UOM_CONVERT_VALUE WHEN 0.0 THEN 1.0
                                                                    ELSE SUB.UOM_CONVERT_VALUE
FETCH FIRST 1 ROWS ONLY
                                         END IF;
                                    FROM (
                                          SELECT I.ITEM_ID,I.ITEM_UOM
                                               , CASE WHEN NVL(MAX(L.LANE_QTY),1) = 0 THEN NVL(MAX(C.VALUE),1)
											          ELSE NVL(MAX(C.VALUE),1)/NVL(MAX(L.LANE_QTY),1)
												 END AS UOM_CONVERT_VALUE
                                            FROM SCM_MST_ITEM_CONV_CALC_SN C
                                                 LEFT OUTER JOIN SCM_MST_ITEM_LANE_M_SN L
                                                            ON  C.DIVISION_ID = L.DIVISION_ID
                                                            AND C.COMPANY_ID  = L.COMPANY_ID
                                                            AND C.SITE_ID     = L.SITE_ID
                                                            AND C.PLANT_ID    = L.PLANT_ID
                                                            AND C.FACTORY_ID  = L.FACTORY_ID
                                                            AND C.ITEM_ID     = L.ITEM_ID
                                                 INNER JOIN SCM_MST_ITEM_SN I
                                                            ON  C.DIVISION_ID  = I.DIVISION_ID
                                                            AND  C.COMPANY_ID   = I.COMPANY_ID
                                                            AND  C.SITE_ID      = I.SITE_ID
                                                            AND  C.ITEM_ID      = I.ITEM_ID
                                           WHERE  C.MAX_VER_FLAG = 'Y'
                                             AND  C.CATEGORY     = 'Jumbo Roll (cell/m)'
                                             AND  C.DIVISION_ID  = '40'
                                             AND  I.ITEM_UOM     = 'EA'
                                             AND  C.DIVISION_ID  = SCP_ANL_TACT_TIME.DIVISION_ID
                                             AND  C.ITEM_ID      = SCP_ANL_TACT_TIME.ITEM_ID
                                          GROUP BY I.ITEM_ID,I.ITEM_UOM
                                         ) SUB;
                                ),
                   ATTRIBUTE3 = TACT_TIME
             WHERE DIVISION_ID  = '40'
               AND OPERATION_ID = 'E2000'
			   AND SCM_SITE_ID IN (  SELECT SEGMENT2
									   FROM SCM_CODE_LOOKUP_VALUE
									  WHERE LOOKUP_TYPE_CODE = 'PR_SCP_ANL_TACT_TIME'
									    AND SEGMENT1         = 'SCM_SITE_ID_IN'
								   ) -- A011-E, G183-E
               AND YYYYMMDD    >= SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 0), 'YYYYMMDD'), 1, 6) || '01'
               AND ATTRIBUTE1   = 'EA';

            UPDATE SCP_ANL_TACT_TIME
            SET    TACT_TIME = CASE WHEN TO_NUMBER(ATTRIBUTE2) = 0 THEN TO_NUMBER(ATTRIBUTE3)
			                        ELSE (TO_NUMBER(ATTRIBUTE3) / TO_NUMBER(ATTRIBUTE2) )
							   END;
             WHERE DIVISION_ID  = '40'
               AND OPERATION_ID = 'E2000'
               AND SCM_SITE_ID IN (  SELECT SEGMENT2
									   FROM SCM_CODE_LOOKUP_VALUE
									  WHERE LOOKUP_TYPE_CODE = 'PR_SCP_ANL_TACT_TIME'
									    AND SEGMENT1         = 'SCM_SITE_ID_IN'
								   ) -- A011-E, G183-E
               AND YYYYMMDD    >= SUBSTR(TO_CHAR(ADD_MONTHS(v_bucket_yyyymmdd, 0), 'YYYYMMDD'), 1, 6) || '01'
               AND ATTRIBUTE1   = 'EA'
               AND ATTRIBUTE2 IS NOT NULL
               AND ATTRIBUTE3 IS NOT NULL;

        END;

        DBMS_OUTPUT.PUT_LINE('프로시저 종료');

        -- --------------------------------------------------------
        -- 9. 종료 처리
        -- --------------------------------------------------------
       -- IF @V_TRANCOUNT > 0
       --   BEGIN
       --     COMMIT WORK;
       --   END;

        -- --------------------------------------------------------
        -- 실행 Logic END --
        -- --------------------------------------------------------
        -- TXN LOG
        v_log_type := 'TXN';
        n_log_count := SQL%ROWCOUNT;
        v_log_message := 'INSERT INTO ' || v_table_id;
        v_description := 'Process Complete...'  ||  ':'  ||  TO_CHAR(d_event_date, 'YYYYMMDD');
        d_event_date := SYSTIMESTAMP;

        PR_SCP_SYS_LOG_BATCH  p_program_name  =v_program_name
                                  ,p_log_type      =v_log_type
                                  ,p_log_count     =n_log_count
                                  ,p_log_message   =v_log_message
                                  ,p_description   =v_description
                                  ,p_event_date    =d_event_date
                                  ,p_user_id       =v_batch_user

      END;

    -- END TRY

    EXCEPTION
        WHEN OTHERS THEN

      --IF @V_TRANCOUNT > 0
      --  BEGIN
      --    ROLLBACK;
      --  END;

      -- ERROR LOG
      v_log_type := 'ERROR';
      v_log_message := CAST(SQLERRM AS VARCHAR2(1000 CHAR));
      v_description := 'ERROR_LINE : '  ||  STR(NULL);
      d_event_date := SYSTIMESTAMP;
      PR_SCP_SYS_LOG_BATCH  p_program_name  =v_program_name
                                ,p_log_type      =v_log_type
                                ,p_log_count     =n_log_count
                                ,p_log_message   =v_log_message
                                ,p_description   =v_description
                                ,p_event_date    =d_event_date
                                ,p_user_id       =v_batch_user

      return -1
    -- END CATCH

    v_exec_time := RPAD('_', '0',2 - LENGTH((TO_CHAR((((SYSTIMESTAMP - v_start_time) * 86400)/ 60))) ))  ||  (TO_CHAR((((SYSTIMESTAMP - v_start_time) * 86400)/ 60)))  ||  ':'  ||;
                         RPAD('_', '0',2 - LENGTH((TO_CHAR((((SYSTIMESTAMP - v_start_time) * 86400))% 60)) ))  ||  (TO_CHAR((((SYSTIMESTAMP - v_start_time) * 86400))% 60))

    -- 종료 LOG
    v_log_type := 'END';
    v_log_message := N'########## END of procedure ##########';
--    v_description := v_program_name + ':' + p_division_id + N' SCP_ANL_TACT_TIME INSERT INTO LOGIC';
--    v_description := N'[' + p_division_id + '][' + v_exec_time + ']';
    v_description := N'['  ||  p_master_id  ||  '][' || p_engine_plan_id || ']['  ||  v_exec_time  ||  ']';
    d_event_date := SYSTIMESTAMP;
    PR_SCP_SYS_LOG_BATCH  p_program_name  =v_program_name
                              ,p_log_type      =v_log_type
                              ,p_log_count     =n_log_count
                              ,p_log_message   =v_log_message
                              ,p_description   =v_description
                              ,p_event_date    =d_event_date
                              ,p_user_id       =v_batch_user
    return 1

        RAISE_APPLICATION_ERROR(-20001, '오류가 발생했습니다.');
  END;