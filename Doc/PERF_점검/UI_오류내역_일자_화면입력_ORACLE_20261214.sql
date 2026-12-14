-- ==============================================================================================================
-- 화면(UI) 오류 내역 조회 Oracle(TO-BE 클라우드). 일자와 화면을 입력받음
-- 실행 : SQL Developer 에서 파일 전체를 F5(스크립트 실행). 입력 창 2개가 차례로 뜸. 조회 전용(SELECT)
--   일자 : YYYYMMDD. 그대로 두면 20261211. 당일은 TODAY
--   화면 : 화면ID. 그대로 두면 SSP0200. SSP 화면 전부는 SSP%, 전체 화면은 %
-- 일자 판정 : 로그를 저장한 DB 시각
-- 회신 : D0 ~ D6 결과 전체
-- ==============================================================================================================
SET DEFINE ON
SET VERIFY OFF
SET LINESIZE 4000
SET LONG 4000
ACCEPT P_DATE CHAR DEFAULT '20261211' PROMPT '일자 YYYYMMDD (당일은 TODAY)'
ACCEPT P_SCREEN CHAR DEFAULT 'SSP0200' PROMPT '화면ID (예 SSP0200, SSP%, %)'
VARIABLE V_DAY VARCHAR2(8)
VARIABLE V_SCR VARCHAR2(50)
VARIABLE V_SEQ1 NUMBER
VARIABLE V_SEQ2 NUMBER

-- 입력 값 정리, D5 에서 읽을 로그 번호 범위 찾기(SCM_COM_SQL_LOG 에 일자 색인이 없음)
DECLARE
    V_DT DATE;
    FUNCTION FIRST_SEQ(P_DT DATE) RETURN NUMBER IS
        V_LO  NUMBER;
        V_HI  NUMBER;
        V_MID NUMBER;
        V_SEQ NUMBER;
        V_AT  DATE;
    BEGIN
        SELECT MIN(LOG_SEQ) INTO V_LO FROM SCM_MGR.SCM_COM_SQL_LOG;
        SELECT MAX(LOG_SEQ) INTO V_HI FROM SCM_MGR.SCM_COM_SQL_LOG;
        WHILE V_LO < V_HI LOOP
            V_MID := FLOOR((V_LO + V_HI) / 2);
            SELECT MIN(LOG_SEQ) INTO V_SEQ FROM SCM_MGR.SCM_COM_SQL_LOG WHERE LOG_SEQ >= V_MID;
            SELECT CREATE_DATE INTO V_AT FROM SCM_MGR.SCM_COM_SQL_LOG WHERE LOG_SEQ = V_SEQ;
            IF V_AT < P_DT THEN V_LO := V_MID + 1; ELSE V_HI := V_MID; END IF;
        END LOOP;
        RETURN NVL(V_LO, 0);
    END;
BEGIN
    :V_DAY := CASE WHEN UPPER(TRIM('&P_DATE')) = 'TODAY' THEN TO_CHAR(SYSDATE, 'YYYYMMDD') ELSE NVL(TRIM('&P_DATE'), '20261211') END;
    :V_SCR := NVL(UPPER(TRIM('&P_SCREEN')), 'SSP0200');
    V_DT := TO_DATE(:V_DAY, 'YYYYMMDD');
    :V_SEQ1 := FIRST_SEQ(V_DT) - 2000;
    :V_SEQ2 := FIRST_SEQ(V_DT + 1) + 2000;
END;
/

-- ==============================================================================================================
-- [D0] 조회 조건과 건수
-- ==============================================================================================================
SELECT SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME, :V_DAY AS ERR_DATE, :V_SCR AS SCREEN_ID
     , COUNT(*) AS CALL_CNT, COUNT(TRIM(L.EXCT_MSG_CTN)) AS ERR_CNT
  FROM SCM_MGR.SCM_COM_SYS_LOG L
 WHERE L.MNU_ID LIKE :V_SCR
   AND L.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
   AND L.CREATION_DATE <  TO_DATE(:V_DAY, 'YYYYMMDD') + 1
;

-- ==============================================================================================================
-- [D1] 오류 1건 1행 (발생 시각, 사용자, 시트, 버튼, 오류 원문, 화면이 보낸 값)
-- ==============================================================================================================
WITH ER AS (
    SELECT L.*
      FROM SCM_MGR.SCM_COM_SYS_LOG L
     WHERE L.MNU_ID LIKE :V_SCR
       AND L.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
       AND L.CREATION_DATE <  TO_DATE(:V_DAY, 'YYYYMMDD') + 1
       AND TRIM(L.EXCT_MSG_CTN) IS NOT NULL
)
SELECT TO_CHAR(E.CREATION_DATE, 'YYYY-MM-DD HH24:MI:SS') AS ERR_TIME, E.MNU_ID
     , E.CREATED_BY AS USER_ID, U.USER_NM, E.LOG_TP_CD, E.SHT_NM, E.MNU_BTN_CD
     , REGEXP_SUBSTR(E.EXCT_MSG_CTN, '(ORA|PLS)-[0-9]{5}') AS ERR_CODE
     , E.EXCT_MSG_CTN AS ERR_MSG
     , E.SYS_LOG_MSG_CTN AS SENT_VALUE
     , E.CALL_PGM_URL, E.SYS_LOG_ID
  FROM ER E
  LEFT JOIN SCM_MGR.SCM_ADM_USER_M U ON U.USER_ID = E.CREATED_BY
 ORDER BY E.CREATION_DATE, E.SYS_LOG_ID
;

-- ==============================================================================================================
-- [D2] 같은 오류 묶음별 건수, 사용자 수, 처음과 마지막 발생 시각
-- ==============================================================================================================
WITH ER AS (
    SELECT L.*
      FROM SCM_MGR.SCM_COM_SYS_LOG L
     WHERE L.MNU_ID LIKE :V_SCR
       AND L.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
       AND L.CREATION_DATE <  TO_DATE(:V_DAY, 'YYYYMMDD') + 1
       AND TRIM(L.EXCT_MSG_CTN) IS NOT NULL
)
SELECT X.MNU_ID, X.SHT_NM, X.MNU_BTN_CD, X.ERR_TEXT, COUNT(*) AS ERR_CNT, COUNT(DISTINCT X.CREATED_BY) AS USER_CNT
     , TO_CHAR(MIN(X.CREATION_DATE), 'HH24:MI:SS') AS FIRST_TIME, TO_CHAR(MAX(X.CREATION_DATE), 'HH24:MI:SS') AS LAST_TIME
  FROM (SELECT E.MNU_ID, E.SHT_NM, E.MNU_BTN_CD, E.CREATED_BY, E.CREATION_DATE
             , SUBSTR(NVL(REGEXP_SUBSTR(E.EXCT_MSG_CTN, '(ORA|PLS)-[0-9]{5}.{0,150}'), E.EXCT_MSG_CTN), 1, 300) AS ERR_TEXT
          FROM ER E) X
 GROUP BY X.MNU_ID, X.SHT_NM, X.MNU_BTN_CD, X.ERR_TEXT
 ORDER BY ERR_CNT DESC, FIRST_TIME
;

-- ==============================================================================================================
-- [D3] 오류가 난 버튼의 시간별 호출, 오류 건수 (같은 버튼이 성공한 시각 확인용)
-- ==============================================================================================================
SELECT L.MNU_ID, L.SHT_NM, L.MNU_BTN_CD, TO_CHAR(L.CREATION_DATE, 'HH24') AS HH
     , COUNT(*) AS CALL_CNT
     , COUNT(TRIM(L.EXCT_MSG_CTN)) AS ERR_CNT
     , TO_CHAR(MAX(CASE WHEN TRIM(L.EXCT_MSG_CTN) IS NULL THEN L.CREATION_DATE END), 'HH24:MI:SS') AS LAST_OK_TIME
     , TO_CHAR(MAX(CASE WHEN TRIM(L.EXCT_MSG_CTN) IS NOT NULL THEN L.CREATION_DATE END), 'HH24:MI:SS') AS LAST_ERR_TIME
  FROM SCM_MGR.SCM_COM_SYS_LOG L
 WHERE L.MNU_ID LIKE :V_SCR
   AND L.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
   AND L.CREATION_DATE <  TO_DATE(:V_DAY, 'YYYYMMDD') + 1
   AND (L.MNU_ID, NVL(L.SHT_NM, '-'), NVL(L.MNU_BTN_CD, '-')) IN (
        SELECT E.MNU_ID, NVL(E.SHT_NM, '-'), NVL(E.MNU_BTN_CD, '-')
          FROM SCM_MGR.SCM_COM_SYS_LOG E
         WHERE E.MNU_ID LIKE :V_SCR
           AND E.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
           AND E.CREATION_DATE <  TO_DATE(:V_DAY, 'YYYYMMDD') + 1
           AND TRIM(E.EXCT_MSG_CTN) IS NOT NULL)
 GROUP BY L.MNU_ID, L.SHT_NM, L.MNU_BTN_CD, TO_CHAR(L.CREATION_DATE, 'HH24')
 ORDER BY L.MNU_ID, L.SHT_NM, L.MNU_BTN_CD, HH
;

-- ==============================================================================================================
-- [D4] 프로시저가 남긴 오류 (프로시저 이름 또는 오류 위치에 화면ID 가 있는 행)
-- ==============================================================================================================
SELECT TO_CHAR(B.CREATION_DATE, 'YYYY-MM-DD HH24:MI:SS') AS ERR_TIME, B.CREATED_BY, B.PROGRAM_NAME
     , B.SQL_ERR_CODE, B.SQL_ERR_MSG, B.SQL_BACKTRACE, B.IN_PARA_DATA, B.LOG_MESSAGE
  FROM SCM_MGR.SCM_SYS_LOG_BATCH B
 WHERE B.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
   AND B.CREATION_DATE <  TO_DATE(:V_DAY, 'YYYYMMDD') + 1
   AND (B.SQL_ERR_MSG IS NOT NULL OR B.LOG_TYPE = 'ERROR')
   AND (B.PROGRAM_NAME LIKE '%' || :V_SCR || '%' OR B.SQL_BACKTRACE LIKE '%' || :V_SCR || '%')
 ORDER BY B.CREATION_DATE
;

-- ==============================================================================================================
-- [D5] 서버가 남긴 호출 오류 (실행한 SQL 또는 보낸 값에 화면ID 가 있는 행)
-- ==============================================================================================================
SELECT TO_CHAR(Q.CREATE_DATE, 'YYYY-MM-DD HH24:MI:SS') AS ERR_TIME, Q.CREATED_BY, Q.SQL_ID, Q.ELAPSED_MS
     , DBMS_LOB.SUBSTR(Q.EXCEPTION, 1000, 1) AS ERR_MSG
     , DBMS_LOB.SUBSTR(Q.SQL_TEXT, 1000, 1) AS SQL_TEXT
     , DBMS_LOB.SUBSTR(Q.PARAMS, 1000, 1) AS PARAMS
  FROM SCM_MGR.SCM_COM_SQL_LOG Q
 WHERE Q.LOG_SEQ BETWEEN :V_SEQ1 AND :V_SEQ2
   AND Q.CREATE_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
   AND Q.CREATE_DATE <  TO_DATE(:V_DAY, 'YYYYMMDD') + 1
   AND Q.EXCEPTION IS NOT NULL
   AND (DBMS_LOB.SUBSTR(Q.SQL_TEXT, 1000, 1) LIKE '%' || :V_SCR || '%' OR DBMS_LOB.SUBSTR(Q.PARAMS, 1000, 1) LIKE '%' || :V_SCR || '%')
 ORDER BY Q.LOG_SEQ
;

-- ==============================================================================================================
-- [D6] 이름에 화면ID 가 있는 패키지, 프로시저와 그 안에서 쓰는 객체 중 INVALID 이거나 전날 이후 바뀐 객체
-- ==============================================================================================================
WITH PG AS (
    SELECT P.OBJECT_NAME, P.OBJECT_TYPE, P.STATUS, P.LAST_DDL_TIME, ROWNUM AS RN
      FROM ALL_OBJECTS P
     WHERE P.OWNER = 'SCM_MGR'
       AND P.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY', 'PROCEDURE', 'FUNCTION')
       AND P.OBJECT_NAME LIKE '%' || :V_SCR || '%'
)
, RF AS (
    SELECT D.REFERENCED_NAME AS OBJECT_NAME, D.REFERENCED_TYPE AS OBJECT_TYPE, MAX(ROWNUM) AS RN
      FROM ALL_DEPENDENCIES D
     WHERE D.OWNER = 'SCM_MGR'
       AND D.REFERENCED_OWNER = 'SCM_MGR'
       AND D.NAME LIKE '%' || :V_SCR || '%'
     GROUP BY D.REFERENCED_NAME, D.REFERENCED_TYPE
)
, CH AS (
    SELECT O.OBJECT_NAME, O.OBJECT_TYPE, O.STATUS, O.LAST_DDL_TIME, ROWNUM AS RN
      FROM ALL_OBJECTS O
     WHERE O.OWNER = 'SCM_MGR'
       AND (O.STATUS <> 'VALID' OR O.LAST_DDL_TIME >= TO_DATE(:V_DAY, 'YYYYMMDD') - 1)
)
SELECT X.OBJECT_NAME, X.OBJECT_TYPE, X.STATUS, TO_CHAR(X.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL_TIME
  FROM (SELECT PG.OBJECT_NAME, PG.OBJECT_TYPE, PG.STATUS, PG.LAST_DDL_TIME
          FROM PG
         UNION
        SELECT CH.OBJECT_NAME, CH.OBJECT_TYPE, CH.STATUS, CH.LAST_DDL_TIME
          FROM CH
          JOIN RF ON RF.OBJECT_NAME = CH.OBJECT_NAME AND RF.OBJECT_TYPE = CH.OBJECT_TYPE) X
 ORDER BY X.LAST_DDL_TIME DESC, X.OBJECT_NAME, X.OBJECT_TYPE
;
