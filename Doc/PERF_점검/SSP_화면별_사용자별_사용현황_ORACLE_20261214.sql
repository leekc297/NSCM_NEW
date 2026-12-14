-- ==============================================================================================================
-- SSP 화면별 사용자 현황, 사용자별 SSP 화면 사용현황 Oracle(TO-BE 클라우드)
-- 기준 : 화면 사용 로그 SCM_MGR.SCM_COM_SYS_LOG 중 화면ID(MNU_ID) 가 SSP 로 시작하는 행
-- 대상 기간 : 실행하면 시작일, 종료일 입력 창이 차례로 뜸. YYYYMMDD 로 입력하고 종료일도 포함함
--   입력 창의 TODAY 를 그대로 두거나 비우면 당일. 예) 20261201, 20261214
-- 기간 판정 칸 : CREATION_DATE(로그를 저장한 DB 시각). LOG_ST_DTM 은 사용자 PC 시각이라 쓰지 않음
-- 횟수 칸
--   OPEN_CNT   화면 열기(LOG_TP_CD = MENU)
--   SEARCH_CNT 조회 호출(버튼 코드 SEARCH 로 시작). 한 번 눌러 시트 2개를 조회하면 2건
--   SAVE_CNT   저장 호출(버튼 코드에 SAVE 포함)
--   UPLOAD_CNT 엑셀 업로드(LOG_TP_CD = EXCELUPLOAD)
--   ETC_CNT    그 밖의 호출(화면이 자동으로 부르는 확인 호출 포함)
-- 실행 : SQL Developer 에서 파일 전체를 F5(스크립트 실행). 조회 전용(SELECT)
-- [U1] 화면별 요약(사용 0건 화면 포함) / [U2] 화면별 사용자 목록 / [U3] 사용자별 요약 / [U4] 사용자별 사용 화면 목록
-- ==============================================================================================================
SET DEFINE ON
SET VERIFY OFF
ACCEPT P_FROM CHAR DEFAULT 'TODAY' PROMPT '시작일 YYYYMMDD (당일은 TODAY)'
ACCEPT P_TO CHAR DEFAULT 'TODAY' PROMPT '종료일 YYYYMMDD (당일은 TODAY)'

-- ==============================================================================================================
-- [U1] 화면별 요약 (사용 0건 화면 포함, 사용자 수 많은 순)
-- ==============================================================================================================
WITH PRM AS (
    SELECT TO_DATE(DECODE(NVL(UPPER(TRIM('&P_FROM')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_FROM')), 'YYYYMMDD') AS D_FROM
         , TO_DATE(DECODE(NVL(UPPER(TRIM('&P_TO')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_TO')), 'YYYYMMDD') AS D_TO
      FROM DUAL
)
, LG AS (
    SELECT L.MNU_ID, L.CREATED_BY AS USER_ID, L.CREATION_DATE
         , CASE WHEN L.LOG_TP_CD = 'MENU'        THEN 'OPEN'
                WHEN L.LOG_TP_CD = 'EXCELUPLOAD' THEN 'UPLOAD'
                WHEN L.MNU_BTN_CD LIKE 'SEARCH%' THEN 'SEARCH'
                WHEN L.MNU_BTN_CD LIKE '%SAVE%'  THEN 'SAVE'
                ELSE 'ETC' END AS USE_TP
      FROM SCM_MGR.SCM_COM_SYS_LOG L
     CROSS JOIN PRM
     WHERE L.MNU_ID LIKE 'SSP%'
       AND L.CREATION_DATE >= PRM.D_FROM
       AND L.CREATION_DATE <  PRM.D_TO + 1
)
SELECT TO_CHAR(MAX(PRM.D_FROM), 'YYYYMMDD') || ' ~ ' || TO_CHAR(MAX(PRM.D_TO), 'YYYYMMDD') AS PERIOD
     , M.MNU_ID AS SCREEN_ID, M.MNU_DESC AS SCREEN_NAME
     , COUNT(DISTINCT G.USER_ID) AS USER_CNT
     , COUNT(CASE WHEN G.USE_TP = 'OPEN'   THEN 1 END) AS OPEN_CNT
     , COUNT(CASE WHEN G.USE_TP = 'SEARCH' THEN 1 END) AS SEARCH_CNT
     , COUNT(CASE WHEN G.USE_TP = 'SAVE'   THEN 1 END) AS SAVE_CNT
     , COUNT(CASE WHEN G.USE_TP = 'UPLOAD' THEN 1 END) AS UPLOAD_CNT
     , COUNT(CASE WHEN G.USE_TP = 'ETC'    THEN 1 END) AS ETC_CNT
     , COUNT(G.USE_TP) AS TOTAL_CNT
     , COUNT(DISTINCT TRUNC(G.CREATION_DATE)) AS USE_DAYS
     , TO_CHAR(MIN(G.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') AS FIRST_TIME
     , TO_CHAR(MAX(G.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') AS LAST_TIME
  FROM SCM_MGR.SCM_ADM_MNU_M M
 CROSS JOIN PRM
  LEFT JOIN LG G ON G.MNU_ID = M.MNU_ID
 WHERE M.MNU_ID LIKE 'SSP%'
   AND M.MNU_TP_CD = 'SCREEN'
   AND M.USE_YN    = 'Y'
 GROUP BY M.MNU_ID, M.MNU_DESC
 ORDER BY USER_CNT DESC, TOTAL_CNT DESC, M.MNU_ID
;

-- ==============================================================================================================
-- [U2] 화면별 사용자 목록 (화면ID 순, 화면 안에서 사용 많은 순)
-- ==============================================================================================================
WITH PRM AS (
    SELECT TO_DATE(DECODE(NVL(UPPER(TRIM('&P_FROM')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_FROM')), 'YYYYMMDD') AS D_FROM
         , TO_DATE(DECODE(NVL(UPPER(TRIM('&P_TO')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_TO')), 'YYYYMMDD') AS D_TO
      FROM DUAL
)
, LG AS (
    SELECT L.MNU_ID, L.CREATED_BY AS USER_ID, L.CREATION_DATE
         , CASE WHEN L.LOG_TP_CD = 'MENU'        THEN 'OPEN'
                WHEN L.LOG_TP_CD = 'EXCELUPLOAD' THEN 'UPLOAD'
                WHEN L.MNU_BTN_CD LIKE 'SEARCH%' THEN 'SEARCH'
                WHEN L.MNU_BTN_CD LIKE '%SAVE%'  THEN 'SAVE'
                ELSE 'ETC' END AS USE_TP
      FROM SCM_MGR.SCM_COM_SYS_LOG L
     CROSS JOIN PRM
     WHERE L.MNU_ID LIKE 'SSP%'
       AND L.CREATION_DATE >= PRM.D_FROM
       AND L.CREATION_DATE <  PRM.D_TO + 1
)
SELECT G.MNU_ID AS SCREEN_ID, M.MNU_DESC AS SCREEN_NAME
     , G.USER_ID, U.USER_NM, U.DEPT_ID
     , COUNT(CASE WHEN G.USE_TP = 'OPEN'   THEN 1 END) AS OPEN_CNT
     , COUNT(CASE WHEN G.USE_TP = 'SEARCH' THEN 1 END) AS SEARCH_CNT
     , COUNT(CASE WHEN G.USE_TP = 'SAVE'   THEN 1 END) AS SAVE_CNT
     , COUNT(CASE WHEN G.USE_TP = 'UPLOAD' THEN 1 END) AS UPLOAD_CNT
     , COUNT(CASE WHEN G.USE_TP = 'ETC'    THEN 1 END) AS ETC_CNT
     , COUNT(G.USE_TP) AS TOTAL_CNT
     , COUNT(DISTINCT TRUNC(G.CREATION_DATE)) AS USE_DAYS
     , TO_CHAR(MIN(G.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') AS FIRST_TIME
     , TO_CHAR(MAX(G.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') AS LAST_TIME
  FROM LG G
  LEFT JOIN SCM_MGR.SCM_ADM_MNU_M M ON M.MNU_ID = G.MNU_ID
  LEFT JOIN SCM_MGR.SCM_ADM_USER_M U ON U.USER_ID = G.USER_ID
 GROUP BY G.MNU_ID, M.MNU_DESC, G.USER_ID, U.USER_NM, U.DEPT_ID
 ORDER BY G.MNU_ID, TOTAL_CNT DESC, G.USER_ID
;

-- ==============================================================================================================
-- [U3] 사용자별 요약 (사용 많은 순)
-- ==============================================================================================================
WITH PRM AS (
    SELECT TO_DATE(DECODE(NVL(UPPER(TRIM('&P_FROM')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_FROM')), 'YYYYMMDD') AS D_FROM
         , TO_DATE(DECODE(NVL(UPPER(TRIM('&P_TO')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_TO')), 'YYYYMMDD') AS D_TO
      FROM DUAL
)
, LG AS (
    SELECT L.MNU_ID, L.CREATED_BY AS USER_ID, L.CREATION_DATE
         , CASE WHEN L.LOG_TP_CD = 'MENU'        THEN 'OPEN'
                WHEN L.LOG_TP_CD = 'EXCELUPLOAD' THEN 'UPLOAD'
                WHEN L.MNU_BTN_CD LIKE 'SEARCH%' THEN 'SEARCH'
                WHEN L.MNU_BTN_CD LIKE '%SAVE%'  THEN 'SAVE'
                ELSE 'ETC' END AS USE_TP
      FROM SCM_MGR.SCM_COM_SYS_LOG L
     CROSS JOIN PRM
     WHERE L.MNU_ID LIKE 'SSP%'
       AND L.CREATION_DATE >= PRM.D_FROM
       AND L.CREATION_DATE <  PRM.D_TO + 1
)
SELECT TO_CHAR(MAX(PRM.D_FROM), 'YYYYMMDD') || ' ~ ' || TO_CHAR(MAX(PRM.D_TO), 'YYYYMMDD') AS PERIOD
     , G.USER_ID, U.USER_NM, U.DEPT_ID
     , COUNT(DISTINCT G.MNU_ID) AS SCREEN_CNT
     , COUNT(CASE WHEN G.USE_TP = 'OPEN'   THEN 1 END) AS OPEN_CNT
     , COUNT(CASE WHEN G.USE_TP = 'SEARCH' THEN 1 END) AS SEARCH_CNT
     , COUNT(CASE WHEN G.USE_TP = 'SAVE'   THEN 1 END) AS SAVE_CNT
     , COUNT(CASE WHEN G.USE_TP = 'UPLOAD' THEN 1 END) AS UPLOAD_CNT
     , COUNT(CASE WHEN G.USE_TP = 'ETC'    THEN 1 END) AS ETC_CNT
     , COUNT(G.USE_TP) AS TOTAL_CNT
     , COUNT(DISTINCT TRUNC(G.CREATION_DATE)) AS USE_DAYS
     , TO_CHAR(MIN(G.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') AS FIRST_TIME
     , TO_CHAR(MAX(G.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') AS LAST_TIME
  FROM LG G
 CROSS JOIN PRM
  LEFT JOIN SCM_MGR.SCM_ADM_USER_M U ON U.USER_ID = G.USER_ID
 GROUP BY G.USER_ID, U.USER_NM, U.DEPT_ID
 ORDER BY TOTAL_CNT DESC, G.USER_ID
;

-- ==============================================================================================================
-- [U4] 사용자별 사용 화면 목록 (사용자ID 순, 사용자 안에서 사용 많은 순)
-- ==============================================================================================================
WITH PRM AS (
    SELECT TO_DATE(DECODE(NVL(UPPER(TRIM('&P_FROM')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_FROM')), 'YYYYMMDD') AS D_FROM
         , TO_DATE(DECODE(NVL(UPPER(TRIM('&P_TO')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_TO')), 'YYYYMMDD') AS D_TO
      FROM DUAL
)
, LG AS (
    SELECT L.MNU_ID, L.CREATED_BY AS USER_ID, L.CREATION_DATE
         , CASE WHEN L.LOG_TP_CD = 'MENU'        THEN 'OPEN'
                WHEN L.LOG_TP_CD = 'EXCELUPLOAD' THEN 'UPLOAD'
                WHEN L.MNU_BTN_CD LIKE 'SEARCH%' THEN 'SEARCH'
                WHEN L.MNU_BTN_CD LIKE '%SAVE%'  THEN 'SAVE'
                ELSE 'ETC' END AS USE_TP
      FROM SCM_MGR.SCM_COM_SYS_LOG L
     CROSS JOIN PRM
     WHERE L.MNU_ID LIKE 'SSP%'
       AND L.CREATION_DATE >= PRM.D_FROM
       AND L.CREATION_DATE <  PRM.D_TO + 1
)
SELECT G.USER_ID, U.USER_NM, U.DEPT_ID
     , G.MNU_ID AS SCREEN_ID, M.MNU_DESC AS SCREEN_NAME
     , COUNT(CASE WHEN G.USE_TP = 'OPEN'   THEN 1 END) AS OPEN_CNT
     , COUNT(CASE WHEN G.USE_TP = 'SEARCH' THEN 1 END) AS SEARCH_CNT
     , COUNT(CASE WHEN G.USE_TP = 'SAVE'   THEN 1 END) AS SAVE_CNT
     , COUNT(CASE WHEN G.USE_TP = 'UPLOAD' THEN 1 END) AS UPLOAD_CNT
     , COUNT(CASE WHEN G.USE_TP = 'ETC'    THEN 1 END) AS ETC_CNT
     , COUNT(G.USE_TP) AS TOTAL_CNT
     , COUNT(DISTINCT TRUNC(G.CREATION_DATE)) AS USE_DAYS
     , TO_CHAR(MIN(G.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') AS FIRST_TIME
     , TO_CHAR(MAX(G.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') AS LAST_TIME
  FROM LG G
  LEFT JOIN SCM_MGR.SCM_ADM_MNU_M M ON M.MNU_ID = G.MNU_ID
  LEFT JOIN SCM_MGR.SCM_ADM_USER_M U ON U.USER_ID = G.USER_ID
 GROUP BY G.USER_ID, U.USER_NM, U.DEPT_ID, G.MNU_ID, M.MNU_DESC
 ORDER BY G.USER_ID, TOTAL_CNT DESC, G.MNU_ID
;
