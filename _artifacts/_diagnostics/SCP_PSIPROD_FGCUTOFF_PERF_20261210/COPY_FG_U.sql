PROCEDURE PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF_U1210
( P_DIVISION_ID   IN VARCHAR2 DEFAULT NULL
, P_TEST_START    IN VARCHAR2
)
/*
 * Program ID   : PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF
 * Description  :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.04.23   byunghunjung      Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018/05/21   byunghunjung   sold to , ship to, project name 컬럼 - 처리
 * 2018.07.02   byunghunjung      전극컬럼 추가
 * 2022.02.08   KSG               PJ20216891 Digital SCM 3 Level 가속화를 위한 개선 : 사업부별 수행
 * 2026.10.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *
 */
AS
  V_DIVISION_ID          VARCHAR2(30 CHAR) := SUBSTR(P_DIVISION_ID, 1, 30);  /* AS-IS 인자 NVARCHAR(30) 길이 재현 */

  V_PLAN_START_YYYYMMDD  VARCHAR2(8 CHAR);
  D_CUTOFF_DATE          DATE;

  N_HISTORY_SEQ          PLS_INTEGER;
  /* LOG 용 변수 설정 */
  V_PROGRAM_NAME         VARCHAR2(150 CHAR) := 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF_PERF1210';
  V_LOG_TYPE             VARCHAR2(30 CHAR);  /* START/END/ERROR/... */
  N_LOG_COUNT            NUMBER := 0;
  V_LOG_MESSAGE          VARCHAR2(1000 CHAR);
  V_DESCRIPTION          VARCHAR2(500 CHAR);
  D_EVENT_DATE           DATE;

  V_IN_PARA_DATA         VARCHAR2(4000 CHAR);
  V_SQL_ERR_CODE         VARCHAR2(30 CHAR);
  V_SQL_ERR_MSG          VARCHAR2(1000 CHAR);
  V_SQL_BACKTRACE        VARCHAR2(4000 CHAR);
BEGIN
    /* [E20261210-DS2] 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비(2026-08-06 상시 지시) */
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';

  V_PLAN_START_YYYYMMDD := P_TEST_START;  /* 시험 사본: 계획 시작일 고정 */
  D_CUTOFF_DATE         := SYSDATE;  /* DATEADD(DD, 6, CONVERT(DATETIME,@V_PLAN_START_YYYYMMDD,112)); */

  /* 시작 LOG  (START) */
  V_LOG_TYPE    := 'START';
  V_LOG_MESSAGE := '########## Start of procedure ##########';
  V_DESCRIPTION := '';
  D_EVENT_DATE  := SYSDATE;
  PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
  V_LOG_MESSAGE := NULL;  /*-- <- 변수 재사용을 위하여 초기화해야함 --*/
  /* 시작 LOG  (END) */

  /* 트랜잭션 (START) */
  SAVEPOINT PR_SHIPMENT_PLAN_FG_CUTOFF;

    /* -------------------------------------------------------------------------------------------- */
    BEGIN  /* BEGIN TRY */
    /* -------------------------------------------------------------------------------------------- */
    /* ------------------------------------------- */
    /* 1. Division별 MAX(plan_seq) */
    /* ------------------------------------------- */
    /* IF OBJECT_ID('tempdb..#plan_seq') IS NOT NULL DROP TABLE #plan_seq → GTT 초기화 */
    DELETE
      FROM GT_SFGC_PLAN_SEQ;

    /* 20220208  PJ20216891  사업부별 수행 */
    INSERT
      INTO GT_SFGC_PLAN_SEQ
         ( DIVISION_ID
         , PLAN_START_YYYYMMDD
         , PLAN_TYPE
         , SEQ
         )
    SELECT DIVISION_ID
         , PLAN_START_YYYYMMDD
         , PLAN_TYPE
         , MAX(PLAN_SEQ) AS SEQ
      FROM SCP_PLAN_VERSION_V
     WHERE PLAN_TYPE           = 'FN'  /* FN만 대상 */
       AND CONFIRM_FLAG        = 'Y'
       AND DIVISION_ID         = NVL(V_DIVISION_ID, DIVISION_ID)
       AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD  /* 금주 월요일 */
     GROUP BY
           DIVISION_ID
         , PLAN_START_YYYYMMDD
         , PLAN_TYPE;

    BEGIN
      /* CUTOFF DATA DELETE */
      /* 수동으로 생성시 cutoff date도 plan start yyyymmdd 와 동일시 해줘야 삭제가 되지 않는다. */
      DELETE
        FROM SCP_ANL_SHIPMENT_PLAN_FG_C
       WHERE DIVISION_ID         = NVL(V_DIVISION_ID, DIVISION_ID)  /* 20220208  PJ20216891  사업부별 수행 */
         AND VERSION_NO = 'SP_W_' || V_PLAN_START_YYYYMMDD  /* [E20261210-FGCDEL] 아래 INSERT 가 넣는 VERSION_NO 조건을 더해 PK(DIVISION_ID, VERSION_NO, ...) 범위 읽기로 바꿈 */  AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;
      /* AND CONVERT(CHAR(8), DATEADD(DD, -7, dbo.FN_NEXT_DAY(CONVERT(CHAR(8),CUTOFF_DATE , 112), 'MON')), 112)	= CONVERT(CHAR(8), DATEADD(DD, -7, dbo.FN_NEXT_DAY(GETDATE(), 'MON')), 112) */

      /* CUTOFF DATA INSERT */
      INSERT
        INTO SCP_ANL_SHIPMENT_PLAN_FG_C
           ( DIVISION_ID
           , VERSION_NO
           , CUTOFF_DATE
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
           , PROJECT_NAME
           , BIZ_TYPE_NAME
           , NICK_NAME
           , TO_SITE_NAME
           , FROM_SITE_NAME
           , SOLDTO_DESCRIPTION
           , SHIPTO_DESCRIPTION
           , ORIGIN_TO_DIVISION_ID
           , ORIGIN_FROM_DIVISION_ID
           , ELECTRODE_TYPE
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
           )
      SELECT DISTINCT
             A.DIVISION_ID
           , 'SP_W_' || A.PLAN_START_YYYYMMDD AS VERSION_NO  /* VERSION_NO */
           , D_CUTOFF_DATE AS CUTOFF_DATE
           /* ,CONVERT(DATETIME, '20180730' + ' ' + STUFF(STUFF('210000', 3, 0, ':'), 6, 0, ':'), 120)  AS CUTOFF_DATE */
           , A.PLAN_START_YYYYMMDD
           , A.PLAN_TYPE
           , A.SEQ
           , A.BIZ_TYPE
           , A.PROJECT_CODE
           , A.ITEM_ID
           , A.TO_SITE
           , A.INCOTERMS
           , A.FROM_SITE
           , A.BOD_ID
           , A.MEASURE
           , A.YYYYMMDD
           , A.QTY
           , '-' AS PROJECT_NAME
           , (SELECT FN_GET_LOOKUP_CODE_DESC('BIZ_TYPE', A.BIZ_TYPE) FROM DUAL) AS BIZ_TYPE_NAME
           , (SELECT FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.ITEM_ID) FROM DUAL) AS NICK_NAME
           /* , DBO.FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID,A.TO_SITE) AS TO_SITE_NAME */
           /* , DBO.FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID,A.FROM_SITE) AS FROM_SITE_NAME */
           , D.SITE_DESCRIPTION AS TO_SITE_NAME
           , C.SITE_DESCRIPTION AS FROM_SITE_NAME
           , '-' AS SOLDTO_DESCRIPTION
           , '-' AS SHIPTO_DESCRIPTION
           , A.ORIGIN_TO_DIVISION_ID
           , A.ORIGIN_FROM_DIVISION_ID
           , A.ELECTRODE_TYPE
           , A.CREATED_BY
           , A.CREATION_DATE
           , A.LAST_UPDATED_BY
           , A.LAST_UPDATE_DATE
           , A.ATTRIBUTE1
           , A.ATTRIBUTE2
           , A.ATTRIBUTE3
           , A.ATTRIBUTE4
           , A.ATTRIBUTE5
           , A.ATTRIBUTE6
           , A.ATTRIBUTE7
           , A.ATTRIBUTE8
           , A.ATTRIBUTE9
           , A.ATTRIBUTE10
        FROM SCP_ANL_SHIPMENT_PLAN_FG A
           , GT_SFGC_PLAN_SEQ B  /* 20220208  PJ20216891  사업부별 수행 */
           , (SELECT DIVISION_ID
                   , SCM_SITE_ID
                   , MAX(SITE_DESCRIPTION) AS SITE_DESCRIPTION
                FROM SCM_MST_SITE
               GROUP BY
                     DIVISION_ID
                   , SCM_SITE_ID) C  /* From */
           , (SELECT DIVISION_ID
                   , SCM_SITE_ID
                   , MAX(SITE_DESCRIPTION) AS SITE_DESCRIPTION
                FROM SCM_MST_SITE
               GROUP BY
                     DIVISION_ID
                   , SCM_SITE_ID) D  /* To */
       WHERE A.DIVISION_ID         = B.DIVISION_ID
         AND A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD
         AND A.PLAN_TYPE           = B.PLAN_TYPE
         AND A.SEQ                 = B.SEQ
         AND A.DIVISION_ID         = C.DIVISION_ID(+)
         AND A.FROM_SITE           = C.SCM_SITE_ID(+)
         AND A.DIVISION_ID         = D.DIVISION_ID(+)
         AND A.TO_SITE             = D.SCM_SITE_ID(+);

    END;

    /* IF OBJECT_ID('tempdb..#plan_seq') IS NOT NULL DROP TABLE #plan_seq → GTT(ON COMMIT DELETE ROWS)는 아래 COMMIT 으로 비워짐 */

    /* 트랜잭션 (COMMIT) */
    NULL;  /* 시험 사본: COMMIT 제거 */

    /* -------------------------------------------------------------------------------------------- */
    /* END TRY */
    /* -------------------------------------------------------------------------------------------- */

  /* -------------------------------------------------------------- */
  EXCEPTION  /* BEGIN CATCH */
  /* -------------------------------------------------------------- */
    WHEN OTHERS THEN
      /* ROLLBACK */
      /* ERROR LOG VALUE SAVE */
      V_SQL_ERR_CODE  := TO_CHAR(SQLCODE);
      V_SQL_ERR_MSG   := SUBSTR(SQLERRM, 1, 1000);
      V_SQL_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
      V_IN_PARA_DATA  := JSON_OBJECT('p_division_id' VALUE P_DIVISION_ID RETURNING VARCHAR2(4000 CHAR));
      V_LOG_TYPE      := 'ERROR';
      V_LOG_MESSAGE   := SUBSTR(SQLERRM, 1, 1000);
      V_DESCRIPTION   := 'ERROR_LINE : ' || SUBSTR(V_SQL_BACKTRACE, 1, 400);
      D_EVENT_DATE    := SYSDATE;

      DBMS_OUTPUT.PUT_LINE('[' || V_SQL_ERR_CODE || ']' || V_SQL_ERR_MSG);  /*-- 에러메시지 DISPLAY --*/

      /* 트랜잭션 (END) */
      /* AS-IS 는 ROLLBACK TRANSACTION PR_SCP_SHIPMENT_PLAN_FG_CUTOFF(시작 이름과 다름) — 시작 지점으로 되돌림 */
      ROLLBACK TO SAVEPOINT PR_SHIPMENT_PLAN_FG_CUTOFF;

      PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE
                         , V_IN_PARA_DATA, V_SQL_ERR_CODE, V_SQL_ERR_MSG, V_SQL_BACKTRACE);

  /* -------------------------------------------------------------- */
  END;  /* END CATCH; */
  /* -------------------------------------------------------------- */

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

END;