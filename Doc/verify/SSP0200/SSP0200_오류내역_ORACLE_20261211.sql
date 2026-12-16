-- ==============================================================================================================
-- 화면 오류 내역 조회 Oracle(TO-BE 클라우드). 일자와 화면ID 를 입력받음
-- 실행 : SQL Developer 에서 파일 전체를 F5(스크립트 실행). 입력 창 2개가 차례로 뜸. 조회 전용(SELECT)
--   일자 : YYYYMMDD. 그대로 두면 당일(TODAY)
--   화면 : 화면ID. 그대로 두면 SSP0200. SSP 화면 전부는 SSP%, 전체 화면은 %
-- 일자 판정 : 로그를 저장한 DB 시각(CREATION_DATE)
-- 회신 : D1 ~ D6 결과 전체
-- ==============================================================================================================
SET DEFINE ON
SET VERIFY OFF
SET LINESIZE 4000
SET LONG 4000
ACCEPT P_DATE CHAR DEFAULT 'TODAY' PROMPT '일자 YYYYMMDD (당일은 TODAY)'
ACCEPT P_SCREEN CHAR DEFAULT 'SSP0200' PROMPT '화면ID (예 SSP0200, SSP%, %)'
VARIABLE V_DAY VARCHAR2(8)
VARIABLE V_SCR VARCHAR2(50)
VARIABLE V_SEQ1 NUMBER
VARIABLE V_SEQ2 NUMBER

-- 입력 값 정리, D5 에서 읽을 로그 번호 범위 찾기(로그 테이블에 일자 색인이 없음)
DECLARE
    V_DT DATE;
    FUNCTION FIRST_SEQ(P_DT DATE) RETURN NUMBER IS
        V_LO NUMBER; V_HI NUMBER; V_MID NUMBER; V_SEQ NUMBER; V_AT DATE;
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
    :V_DAY := CASE WHEN UPPER(NVL(TRIM('&P_DATE'), 'TODAY')) = 'TODAY' THEN TO_CHAR(TRUNC(SYSDATE), 'YYYYMMDD') ELSE TRIM('&P_DATE') END;
    :V_SCR := NVL(UPPER(TRIM('&P_SCREEN')), 'SSP0200');
    V_DT := TO_DATE(:V_DAY, 'YYYYMMDD');
    :V_SEQ1 := FIRST_SEQ(V_DT) - 2000;
    :V_SEQ2 := FIRST_SEQ(V_DT + 1) + 2000;
END;
/

-- ==============================================================================================================
-- [D1] 오류 1건 1행 (발생 시각, 화면, 사용자, 시트, 버튼, 오류 원문, 화면이 보낸 값)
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
-- [D3] 같은 날 화면 시간, 버튼별 전체 호출과 오류 건수 (오류 버튼이 성공한 시각 확인용)
-- ==============================================================================================================
SELECT TO_CHAR(L.CREATION_DATE, 'HH24') AS HH, L.MNU_ID, L.SHT_NM, L.MNU_BTN_CD
     , COUNT(*) AS CALL_CNT
     , COUNT(TRIM(L.EXCT_MSG_CTN)) AS ERR_CNT
     , TO_CHAR(MAX(CASE WHEN TRIM(L.EXCT_MSG_CTN) IS NULL THEN L.CREATION_DATE END), 'HH24:MI:SS') AS LAST_OK_TIME
     , TO_CHAR(MAX(CASE WHEN TRIM(L.EXCT_MSG_CTN) IS NOT NULL THEN L.CREATION_DATE END), 'HH24:MI:SS') AS LAST_ERR_TIME
  FROM SCM_MGR.SCM_COM_SYS_LOG L
 WHERE L.MNU_ID LIKE :V_SCR
   AND L.CREATION_DATE >= TO_DATE(:V_DAY, 'YYYYMMDD')
   AND L.CREATION_DATE <  TO_DATE(:V_DAY, 'YYYYMMDD') + 1
 GROUP BY TO_CHAR(L.CREATION_DATE, 'HH24'), L.MNU_ID, L.SHT_NM, L.MNU_BTN_CD
 ORDER BY HH, L.MNU_ID, L.SHT_NM, L.MNU_BTN_CD
;

-- ==============================================================================================================
-- [D4] 프로시저가 남긴 화면 오류 (오류 번호, 문구, 발생 줄, 입력 값)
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
-- [D5] 서버가 남긴 화면 호출 오류 (실행한 SQL, 보낸 값, 오류)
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
   AND (Q.SQL_ID LIKE '%' || :V_SCR || '%' OR DBMS_LOB.SUBSTR(Q.SQL_TEXT, 1000, 1) LIKE '%' || :V_SCR || '%')
 ORDER BY Q.LOG_SEQ
;

-- ==============================================================================================================
-- [D6] 화면 PKG(PKG_화면ID)와 그 PKG 가 쓰는 객체의 상태, 마지막 변경 시각 (오류 시각 전후 변경 확인용)
-- ==============================================================================================================
SELECT O.OBJECT_NAME, O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL_TIME
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_TYPE NOT LIKE '%PARTITION%'
   AND (O.OBJECT_NAME LIKE 'PKG_' || :V_SCR
        OR (O.OBJECT_NAME, O.OBJECT_TYPE) IN (SELECT D.REFERENCED_NAME, D.REFERENCED_TYPE
                                                FROM ALL_DEPENDENCIES D
                                               WHERE D.OWNER = 'SCM_MGR'
                                                 AND D.NAME LIKE 'PKG_' || :V_SCR
                                                 AND D.REFERENCED_OWNER = 'SCM_MGR'))
   AND (O.STATUS <> 'VALID' OR O.OBJECT_NAME LIKE 'PKG_' || :V_SCR OR O.LAST_DDL_TIME >= TO_DATE(:V_DAY, 'YYYYMMDD') - 1)
 ORDER BY O.LAST_DDL_TIME DESC, O.OBJECT_NAME
;
