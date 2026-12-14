-- ==============================================================================================================
-- 화면(UI) DB 오류 발생 확인 Oracle(TO-BE)
-- 기준 : 화면 호출 로그 SCM_MGR.SCM_COM_SYS_LOG. 오류 행 = EXCT_MSG_CTN(오류 메시지) 값이 있는 행
--   MNU_ID = 화면ID, MENU_DESCRIPTION = 화면 이름, MNU_BTN_CD = 버튼(SEARCH, SAVE 등), LOG_TP_CD = BUTTON, COMBO, MENU 등
--   CALL_PGM_URL = 호출 주소, LOG_ST_DTM = 호출 시각, CREATED_BY = 사용자
-- 기간 : PRM 의 P_FROM ~ P_TO (기본 최근 7일 00:00 ~ 지금). 다른 기간은 PRM 두 값만 바꿈
-- 사내 ZIOUI1 2026-12-11 기준 45만 행, LOG_ST_DTM 인덱스 없음(전체 읽기). 개발 DB 실행 시간은 각 문장 머리에 적음
-- 조회 전용(SELECT), 치환 변수 없음, 전체 실행 가능
-- ==============================================================================================================


-- ==============================================================================================================
-- [E1] 시간대별, 화면별 오류 건수
-- ==============================================================================================================
WITH PRM AS (SELECT CAST(TRUNC(SYSDATE) - 6 AS TIMESTAMP) AS P_FROM, SYSTIMESTAMP AS P_TO FROM DUAL)
SELECT TO_CHAR(L.LOG_ST_DTM, 'YYYY-MM-DD HH24') || ':00'           AS HOUR_SLOT
     , L.MNU_ID                                                      AS SCREEN_ID
     , MAX(L.MENU_DESCRIPTION)                                       AS SCREEN_NAME
     , COUNT(*)                                                      AS ERR_CNT
     , COUNT(DISTINCT L.CREATED_BY)                                  AS USER_CNT
     , LISTAGG(DISTINCT L.MNU_BTN_CD, ',') WITHIN GROUP (ORDER BY L.MNU_BTN_CD) AS BUTTONS
     , LISTAGG(DISTINCT REGEXP_SUBSTR(L.EXCT_MSG_CTN, 'ORA-[0-9]{5}'), ',') WITHIN GROUP (ORDER BY REGEXP_SUBSTR(L.EXCT_MSG_CTN, 'ORA-[0-9]{5}')) AS ORA_CODES
  FROM SCM_COM_SYS_LOG L, PRM
 WHERE L.LOG_ST_DTM >= PRM.P_FROM
   AND L.LOG_ST_DTM <  PRM.P_TO
   AND L.EXCT_MSG_CTN IS NOT NULL
 GROUP BY TO_CHAR(L.LOG_ST_DTM, 'YYYY-MM-DD HH24'), L.MNU_ID
 ORDER BY 1 DESC, 4 DESC
;

-- ==============================================================================================================
-- [E2] 화면별, 오류 코드별 합계 (같은 원인 묶음. FIRST_MSG = 첫 오류 메시지 앞 300자)
-- ==============================================================================================================
WITH PRM AS (SELECT CAST(TRUNC(SYSDATE) - 6 AS TIMESTAMP) AS P_FROM, SYSTIMESTAMP AS P_TO FROM DUAL)
SELECT L.MNU_ID                                                      AS SCREEN_ID
     , MAX(L.MENU_DESCRIPTION)                                       AS SCREEN_NAME
     , L.MNU_BTN_CD                                                  AS BUTTON
     , NVL(REGEXP_SUBSTR(L.EXCT_MSG_CTN, 'ORA-[0-9]{5}'), '(ORA 없음)') AS ORA_CODE
     , COUNT(*)                                                      AS ERR_CNT
     , MIN(L.LOG_ST_DTM)                                             AS FIRST_TIME
     , MAX(L.LOG_ST_DTM)                                             AS LAST_TIME
     , MIN(SUBSTR(L.EXCT_MSG_CTN, 1, 300)) KEEP (DENSE_RANK FIRST ORDER BY L.LOG_ST_DTM) AS FIRST_MSG
  FROM SCM_COM_SYS_LOG L, PRM
 WHERE L.LOG_ST_DTM >= PRM.P_FROM
   AND L.LOG_ST_DTM <  PRM.P_TO
   AND L.EXCT_MSG_CTN IS NOT NULL
 GROUP BY L.MNU_ID, L.MNU_BTN_CD, NVL(REGEXP_SUBSTR(L.EXCT_MSG_CTN, 'ORA-[0-9]{5}'), '(ORA 없음)')
 ORDER BY 5 DESC, 1
;

-- ==============================================================================================================
-- [E3] 오류 행 상세 (최근 순)
-- ==============================================================================================================
WITH PRM AS (SELECT CAST(TRUNC(SYSDATE) - 6 AS TIMESTAMP) AS P_FROM, SYSTIMESTAMP AS P_TO FROM DUAL)
SELECT L.LOG_ST_DTM                                                  AS CALL_TIME
     , L.MNU_ID                                                      AS SCREEN_ID
     , L.MENU_DESCRIPTION                                            AS SCREEN_NAME
     , L.LOG_TP_CD
     , L.MNU_BTN_CD                                                  AS BUTTON
     , L.CREATED_BY                                                  AS USER_ID
     , L.RQR_CLNT_IP                                                 AS CLIENT_IP
     , L.CALL_PGM_URL
     , REGEXP_SUBSTR(L.EXCT_MSG_CTN, 'ORA-[0-9]{5}')                 AS ORA_CODE
     , SUBSTR(L.EXCT_MSG_CTN, 1, 1000)                               AS ERR_MSG
     , L.SYS_LOG_ID
  FROM SCM_COM_SYS_LOG L, PRM
 WHERE L.LOG_ST_DTM >= PRM.P_FROM
   AND L.LOG_ST_DTM <  PRM.P_TO
   AND L.EXCT_MSG_CTN IS NOT NULL
 ORDER BY L.LOG_ST_DTM DESC
;
