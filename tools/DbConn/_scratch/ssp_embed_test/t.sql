-- ==============================================================================================================
-- SSP 화면 사용현황 결과 저장 Oracle(TO-BE 클라우드). 대시보드 원본 CSV 6개를 만듦
-- 순서 : 1) 압축을 C:\TRANFILE\RECEIVE 에 풀어 C:\TRANFILE\RECEIVE\SSP_USAGE 폴더로 둠  2) SQL Developer 에서 이 파일 전체를 F5(스크립트 실행)
--        3) 시작일, 종료일 입력. 12/11 부터 당일까지면 20261211, TODAY  4) 같은 폴더의 대시보드_만들기.bat 실행
-- 파일이 저장되지 않는 PC : F5 출력 전체를 복사해 SSP_사용현황_DASHBOARD.html 을 열고 Ctrl+V. bat 없이 조회됨
-- 대상 기간 : YYYYMMDD. 종료일 포함. TODAY 를 그대로 두거나 비우면 당일
-- 저장 폴더 : 아래 OUT_DIR. 있는 폴더만 씀. 다른 폴더로 바꿔도 bat 이 이 줄을 읽어 찾아감. 공백 없는 경로만 씀
-- 출력에 SP2-0556 이 나오면 OUT_DIR 폴더가 없어 파일이 저장되지 않은 것. 폴더를 만들거나 OUT_DIR 을 있는 폴더로 바꿔 다시 F5
-- 저장 파일 : SSP_USAGE_U0(조회 정보), U1(화면별 요약), U2(화면별 사용자), U3(사용자별 요약), U4(사용자별 화면), U5(일자, 시간별)
-- 조회 전용(SELECT). 6개 결과를 같은 시점으로 맞추려고 읽기 전용 트랜잭션으로 조회함
-- 스크립트 출력 행 수 제한에 걸려 파일이 잘리면 대시보드 위쪽에 합계 차이가 나옴. 제한 값은 SQL Developer 환경설정 > 데이터베이스 > 워크시트
-- ORA-01453 이 나오면 앞서 실행한 작업을 COMMIT 또는 ROLLBACK 한 뒤 다시 실행
-- ==============================================================================================================
SET DEFINE ON
SET VERIFY OFF
SET ECHO OFF
SET FEEDBACK OFF
SET HEADING OFF
SET PAGESIZE 0
SET LINESIZE 4000
SET TRIMSPOOL ON
SET TERMOUT ON
PROMPT [V4] SSP 화면 사용현황 결과 저장. 첫 줄에 V4 가 없으면 예전 SQL
DEFINE OUT_DIR = 'C:\Projects\NSCM\tools\DbConn\_scratch\ssp_embed_test\src'
ACCEPT P_FROM CHAR DEFAULT 'TODAY' PROMPT '시작일 YYYYMMDD (당일은 TODAY)'
ACCEPT P_TO CHAR DEFAULT 'TODAY' PROMPT '종료일 YYYYMMDD (당일은 TODAY)'
SET TRANSACTION READ ONLY;

-- ==============================================================================================================
-- [U0] 조회 정보 (DB, 대상 기간, 저장 시각)
-- ==============================================================================================================
SPOOL &OUT_DIR\SSP_USAGE_U0.csv
PROMPT TAG,DB_NAME,D_FROM,D_TO,SAVED_AT
WITH PRM AS (
    SELECT TO_DATE(DECODE(NVL(UPPER(TRIM('&P_FROM')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_FROM')), 'YYYYMMDD') AS D_FROM
         , TO_DATE(DECODE(NVL(UPPER(TRIM('&P_TO')), 'TODAY'), 'TODAY', TO_CHAR(SYSDATE, 'YYYYMMDD'), TRIM('&P_TO')), 'YYYYMMDD') AS D_TO
      FROM DUAL
)
SELECT '"U0",' || '"' || REPLACE(R.DB_NAME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.D_FROM, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.D_TO, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SAVED_AT, '"', '""') || '"' AS CSV_LINE
  FROM (
        SELECT SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME, TO_CHAR(PRM.D_FROM, 'YYYYMMDD') AS D_FROM
             , TO_CHAR(PRM.D_TO, 'YYYYMMDD') AS D_TO, TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT
          FROM PRM
       ) R
;
SPOOL OFF

-- ==============================================================================================================
-- [U1] 화면별 요약 (사용 0건 화면 포함, 사용자 수 많은 순)
-- ==============================================================================================================
SPOOL &OUT_DIR\SSP_USAGE_U1.csv
PROMPT TAG,PERIOD,SCREEN_ID,SCREEN_NAME,USER_CNT,OPEN_CNT,SEARCH_CNT,SAVE_CNT,UPLOAD_CNT,ETC_CNT,TOTAL_CNT,USE_DAYS,FIRST_TIME,LAST_TIME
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
SELECT '"U1",' || '"' || REPLACE(R.PERIOD, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SCREEN_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SCREEN_NAME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USER_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.OPEN_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SEARCH_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SAVE_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.UPLOAD_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.ETC_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.TOTAL_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USE_DAYS, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.FIRST_TIME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.LAST_TIME, '"', '""') || '"' AS CSV_LINE
  FROM (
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
       ) R
 ORDER BY R.USER_CNT DESC, R.TOTAL_CNT DESC, R.SCREEN_ID;
SPOOL OFF

-- ==============================================================================================================
-- [U2] 화면별 사용자 목록 (화면ID 순, 화면 안에서 사용 많은 순)
-- ==============================================================================================================
SPOOL &OUT_DIR\SSP_USAGE_U2.csv
PROMPT TAG,SCREEN_ID,SCREEN_NAME,USER_ID,USER_NM,DEPT_ID,OPEN_CNT,SEARCH_CNT,SAVE_CNT,UPLOAD_CNT,ETC_CNT,TOTAL_CNT,USE_DAYS,FIRST_TIME,LAST_TIME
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
SELECT '"U2",' || '"' || REPLACE(R.SCREEN_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SCREEN_NAME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USER_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USER_NM, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.DEPT_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.OPEN_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SEARCH_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SAVE_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.UPLOAD_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.ETC_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.TOTAL_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USE_DAYS, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.FIRST_TIME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.LAST_TIME, '"', '""') || '"' AS CSV_LINE
  FROM (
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
       ) R
 ORDER BY R.SCREEN_ID, R.TOTAL_CNT DESC, R.USER_ID;
SPOOL OFF

-- ==============================================================================================================
-- [U3] 사용자별 요약 (사용 많은 순)
-- ==============================================================================================================
SPOOL &OUT_DIR\SSP_USAGE_U3.csv
PROMPT TAG,PERIOD,USER_ID,USER_NM,DEPT_ID,SCREEN_CNT,OPEN_CNT,SEARCH_CNT,SAVE_CNT,UPLOAD_CNT,ETC_CNT,TOTAL_CNT,USE_DAYS,FIRST_TIME,LAST_TIME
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
SELECT '"U3",' || '"' || REPLACE(R.PERIOD, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USER_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USER_NM, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.DEPT_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SCREEN_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.OPEN_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SEARCH_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SAVE_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.UPLOAD_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.ETC_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.TOTAL_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USE_DAYS, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.FIRST_TIME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.LAST_TIME, '"', '""') || '"' AS CSV_LINE
  FROM (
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
       ) R
 ORDER BY R.TOTAL_CNT DESC, R.USER_ID;
SPOOL OFF

-- ==============================================================================================================
-- [U4] 사용자별 사용 화면 목록 (사용자ID 순, 사용자 안에서 사용 많은 순)
-- ==============================================================================================================
SPOOL &OUT_DIR\SSP_USAGE_U4.csv
PROMPT TAG,USER_ID,USER_NM,DEPT_ID,SCREEN_ID,SCREEN_NAME,OPEN_CNT,SEARCH_CNT,SAVE_CNT,UPLOAD_CNT,ETC_CNT,TOTAL_CNT,USE_DAYS,FIRST_TIME,LAST_TIME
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
SELECT '"U4",' || '"' || REPLACE(R.USER_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USER_NM, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.DEPT_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SCREEN_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SCREEN_NAME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.OPEN_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SEARCH_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SAVE_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.UPLOAD_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.ETC_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.TOTAL_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USE_DAYS, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.FIRST_TIME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.LAST_TIME, '"', '""') || '"' AS CSV_LINE
  FROM (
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
       ) R
 ORDER BY R.USER_ID, R.TOTAL_CNT DESC, R.SCREEN_ID;
SPOOL OFF

-- ==============================================================================================================
-- [U5] 일자, 시간별 화면, 사용자 사용 횟수 (대시보드 추이와 기간 조건용)
-- ==============================================================================================================
SPOOL &OUT_DIR\SSP_USAGE_U5.csv
PROMPT TAG,USE_DATE,USE_HOUR,SCREEN_ID,USER_ID,OPEN_CNT,SEARCH_CNT,SAVE_CNT,UPLOAD_CNT,ETC_CNT,TOTAL_CNT,USE_DAYS,FIRST_TIME,LAST_TIME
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
SELECT '"U5",' || '"' || REPLACE(R.USE_DATE, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USE_HOUR, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SCREEN_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USER_ID, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.OPEN_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SEARCH_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.SAVE_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.UPLOAD_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.ETC_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.TOTAL_CNT, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.USE_DAYS, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.FIRST_TIME, '"', '""') || '"'
       || ',' || '"' || REPLACE(R.LAST_TIME, '"', '""') || '"' AS CSV_LINE
  FROM (
        SELECT TO_CHAR(G.CREATION_DATE, 'YYYYMMDD') AS USE_DATE, TO_CHAR(G.CREATION_DATE, 'HH24') AS USE_HOUR
             , G.MNU_ID AS SCREEN_ID, G.USER_ID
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
         GROUP BY TO_CHAR(G.CREATION_DATE, 'YYYYMMDD'), TO_CHAR(G.CREATION_DATE, 'HH24'), G.MNU_ID, G.USER_ID
       ) R
 ORDER BY R.USE_DATE, R.USE_HOUR, R.SCREEN_ID, R.USER_ID;
SPOOL OFF

COMMIT;
SET HEADING ON
SET PAGESIZE 50
SET FEEDBACK ON
PROMPT [V4] 조회 끝. 저장 폴더 &OUT_DIR , 대시보드_만들기.bat 을 실행
PROMPT 위 출력에 [파일 이름이 부적합합니다] 가 있으면 파일이 저장되지 않음. 이 출력 전체를 복사해 DASHBOARD.html 화면에 Ctrl+V
