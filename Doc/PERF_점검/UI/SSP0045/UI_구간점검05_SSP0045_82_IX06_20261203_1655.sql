-- ==============================================================================================================
-- UI_구간점검05_SSP0045_82_IX06_20261203_1655 : SSP0045 Shipment Request 82 사업부 조회 구간별 소요 점검 (클라우드 실행용, FP 인덱스 IX06 생성 뒤)
-- 실행 계정 : SCM_MGR (FP_MGR 로 실행하면 PKG_SSP0045 BODY 가 안 보여 [P2]~[P5] 가 빠짐. 12-03 16:48 04판 회신)
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : 실행 폴더의 UI_구간점검05_SSP0045_82_IX06_20261203_1655_RESULT.log 파일 1개를 회신
-- DB 에 쓰지 않음. 조회 프로시저는 GT 임시표만 쓰고 COMMIT 없음. 파일 끝에서 ROLLBACK
-- 순서 : [P0] 적용 판 → [Q1] IX06 상태, 뷰 힌트 → [Q2] 문장별 FP 표 인덱스 사용 → [Q3] IX06 을 쓰는 다른 문장 → [P1] 화면 82 조회 이력 → [P2] 화면 세션 포함 문장별 누적 소요 → [P5] 결과 조회 커서 재작성 사유
--        → [P3] 82/P, 82/A 각 2회 실행 후 구간별 소요 → [P4] 느린 문장 실행 계획
-- 소요 : [P3] 4회 + [P4] 1회. 클라우드 화면 기준 1회 53초면 300초 안팎(미측정). [P4] 를 빼려면 해당 블록을 지우고 실행
-- V$SQL, V$MYSTAT, V$SESSION_EVENT, V$SQL_SHARED_CURSOR 권한이 없으면 해당 항목만 오류로 빠지고 나머지는 진행
-- 구간 이름 = 사내 ZIOUI1 2026-12-03 V$SQL 의 SQL_ID 기준(문장 글자가 같으면 클라우드도 같은 SQL_ID)
-- ==============================================================================================================
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
SET EXITCOMMIT OFF
WHENEVER SQLERROR CONTINUE
SPOOL UI_구간점검05_SSP0045_82_IX06_20261203_1655_RESULT.log APPEND
PROMPT
PROMPT ===== START UI_구간점검05_SSP0045_82_IX06_20261203_1655
SELECT SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME, SYS_CONTEXT('USERENV', 'SESSION_USER') AS SESSION_USER, TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
DECLARE
    N NUMBER;
BEGIN
    SELECT COUNT(*) INTO N FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY';
    IF N = 0 THEN
        DBMS_OUTPUT.PUT_LINE('[계정 확인] PKG_SSP0045 PACKAGE BODY 안 보임. SCM_MGR 계정으로 다시 실행 필요. [P2]~[P5] 는 빠짐');
    ELSE
        DBMS_OUTPUT.PUT_LINE('[계정 확인] PKG_SSP0045 PACKAGE BODY 보임');
    END IF;
END;
/

PROMPT ===== [P0] 적용 판 확인 (BODY 오류 0, HINT_CNT 25, OPT_APPLIED_YN Y, PREV_APPLIED_YN Y)
SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND S.TEXT LIKE '%OPT_PARAM(%optimizer_adaptive_plans%true%') AS HINT_CNT
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND S.TEXT LIKE '%조회 문장 25곳에 실행 계획 설정 고정%'), 'N') AS OPT_APPLIED_YN
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND S.TEXT LIKE '%Inspection plan(SCM_DNM_PLAN_FROZEN_V) 별도 INSERT%'), 'N') AS PREV_APPLIED_YN
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0045' AND O.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY')
 ORDER BY 1;
PROMPT ===== END [P0]

PROMPT ===== [Q1] IX06 상태, 뷰 힌트, 세션 설정 (IX06 VISIBLE 인지, 뷰 힌트가 IX01 인지 IX06 인지)
SELECT I.INDEX_NAME, I.VISIBILITY, I.STATUS, I.NUM_ROWS, I.LEAF_BLOCKS, I.DISTINCT_KEYS, I.CLUSTERING_FACTOR
     , TO_CHAR(I.LAST_ANALYZED, 'MM-DD HH24:MI') AS ANALYZED
     , (SELECT TO_CHAR(O.CREATED, 'MM-DD HH24:MI:SS') FROM ALL_OBJECTS O WHERE O.OWNER = I.OWNER AND O.OBJECT_NAME = I.INDEX_NAME AND O.OBJECT_TYPE = 'INDEX') AS CREATED
     , (SELECT LISTAGG(C.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) FROM ALL_IND_COLUMNS C WHERE C.INDEX_OWNER = I.OWNER AND C.INDEX_NAME = I.INDEX_NAME) AS COLS
  FROM ALL_INDEXES I
 WHERE I.TABLE_OWNER = 'FP_MGR' AND I.TABLE_NAME = 'FP_DAILY_PRODUCTIOIN_PLAN_H'
 ORDER BY 1;
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS O WHERE O.OWNER = 'FP_MGR' AND O.OBJECT_NAME = 'IF_FP_RELEASE_PLAN_V' AND O.OBJECT_TYPE = 'VIEW';
DECLARE
    V_TXT VARCHAR2(32767);
BEGIN
    SELECT TEXT INTO V_TXT FROM ALL_VIEWS WHERE OWNER = 'FP_MGR' AND VIEW_NAME = 'IF_FP_RELEASE_PLAN_V';
    DBMS_OUTPUT.PUT_LINE('[Q1] 뷰 길이 ' || LENGTH(V_TXT) || ' · FP_DAILY_PRODUCTIOIN_PLAN_H 나오는 곳 ' || REGEXP_COUNT(UPPER(V_TXT), 'FP_DAILY_PRODUCTIOIN_PLAN_H'));
    FOR I IN 1 .. REGEXP_COUNT(UPPER(V_TXT), 'FP_DAILY_PRODUCTIOIN_PLAN_H') LOOP
        DBMS_OUTPUT.PUT_LINE('[Q1] ' || I || '번째 앞 150자 : ' || REGEXP_REPLACE(SUBSTR(V_TXT, GREATEST(INSTR(UPPER(V_TXT), 'FP_DAILY_PRODUCTIOIN_PLAN_H', 1, I) - 150, 1), 180), '[[:space:]]+', ' '));
    END LOOP;
EXCEPTION WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('[Q1] 뷰 힌트 확인 못함 ' || SQLERRM);
END;
/
SELECT NAME, VALUE FROM V$PARAMETER WHERE NAME IN ('optimizer_use_invisible_indexes', 'optimizer_adaptive_plans', 'optimizer_dynamic_sampling', 'optimizer_features_enable');
PROMPT ===== END [Q1]

PROMPT ===== [Q2] SSP0045 문장별 FP 계획 표, 실적 표 인덱스 사용 (커서마다. LOADED 가 IX06 CREATED 뒤면 인덱스 생성 뒤 새로 만든 계획)
SELECT S.SQL_ID, S.CHILD_NUMBER AS CH, S.PLAN_HASH_VALUE AS PHV, S.EXECUTIONS AS EXECS
     , ROUND(S.ELAPSED_TIME / 1E6 / GREATEST(S.EXECUTIONS, 1), 2) AS SEC_PER_EXEC
     , ROUND(S.USER_IO_WAIT_TIME / 1E6 / GREATEST(S.EXECUTIONS, 1), 2) AS IO_PER_EXEC
     , ROUND(S.BUFFER_GETS / GREATEST(S.EXECUTIONS, 1)) AS GETS_PER_EXEC
     , S.LAST_LOAD_TIME AS LOADED
     , (SELECT LISTAGG(P.OBJECT_NAME || ':' || P.OPTIONS, ', ') WITHIN GROUP (ORDER BY P.ID)
          FROM V$SQL_PLAN P
         WHERE P.SQL_ID = S.SQL_ID AND P.CHILD_NUMBER = S.CHILD_NUMBER AND P.OBJECT_TYPE LIKE 'INDEX%'
           AND (P.OBJECT_NAME LIKE '%FP_DAILY_PRODUCTIOIN_PLAN_H%' OR P.OBJECT_NAME LIKE '%SCM_DAILY_PRODUCT_RESULT_H%')) AS FP_INDEXES
  FROM V$SQL S
 WHERE S.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY')
   AND EXISTS (SELECT 1 FROM V$SQL_PLAN P WHERE P.SQL_ID = S.SQL_ID AND P.CHILD_NUMBER = S.CHILD_NUMBER
                  AND (P.OBJECT_NAME LIKE '%FP_DAILY_PRODUCTIOIN_PLAN_H%' OR P.OBJECT_NAME LIKE '%SCM_DAILY_PRODUCT_RESULT_H%'))
 ORDER BY S.SQL_ID, S.CHILD_NUMBER;
PROMPT ===== END [Q2]

PROMPT ===== [Q3] IX06 을 쓰는 문장 전체 (SSP0045 외 화면, 배치 포함. 30건, 회당 소요 순)
SELECT S.SQL_ID, S.CHILD_NUMBER AS CH, SUBSTR(S.MODULE, 1, 30) AS MODULE, S.EXECUTIONS AS EXECS
     , ROUND(S.ELAPSED_TIME / 1E6 / GREATEST(S.EXECUTIONS, 1), 2) AS SEC_PER_EXEC
     , ROUND(S.BUFFER_GETS / GREATEST(S.EXECUTIONS, 1)) AS GETS_PER_EXEC
     , (SELECT MAX(O.OWNER || '.' || O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = S.PROGRAM_ID) AS PROGRAM
     , SUBSTR(REGEXP_REPLACE(S.SQL_TEXT, '[[:space:]]+', ' '), 1, 80) AS SQL_HEAD
  FROM V$SQL S
 WHERE (S.SQL_ID, S.CHILD_NUMBER) IN (SELECT P.SQL_ID, P.CHILD_NUMBER FROM V$SQL_PLAN P WHERE P.OBJECT_OWNER = 'FP_MGR' AND P.OBJECT_NAME = 'IX06_FP_DAILY_PRODUCTIOIN_PLAN_H')
 ORDER BY S.ELAPSED_TIME / GREATEST(S.EXECUTIONS, 1) DESC
 FETCH FIRST 30 ROWS ONLY;
PROMPT ===== END [Q3]

PROMPT ===== [P1] 화면 82 조회 이력 (최근 2일, 최근 순 30건. ELAPSED_MS = 화면 서버 측정 소요)
WITH RNG AS (SELECT MAX(X.LOG_SEQ) - 300000 AS FROM_SEQ FROM SCM_COM_SQL_LOG X)
, APPLY AS (SELECT MAX(O.LAST_DDL_TIME) AS APPLY_TIME FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0045' AND O.OBJECT_TYPE = 'PACKAGE BODY')
, L AS (
SELECT CAST(SUBSTR(REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 300, 1), '''([^'']*)''', 1, 1, NULL, 1), 1, 5) AS VARCHAR2(5)) AS DIV
     , CAST(SUBSTR(REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 300, 1), '''([^'']*)''', 1, 2, NULL, 1), 1, 3) AS VARCHAR2(3)) AS OPG
     , CASE WHEN CAST(L.EXECUTE_TIME AS DATE) >= APPLY.APPLY_TIME THEN '2 적용 후' ELSE '1 적용 전' END AS GBN
     , L.LOG_SEQ, L.EXECUTE_TIME, L.ELAPSED_MS, L.RESULT_COUNT
  FROM SCM_COM_SQL_LOG L, RNG, APPLY
 WHERE L.LOG_SEQ > RNG.FROM_SEQ
   AND L.SQL_ID = 'com.lgcns.nscm.callProc'
   AND L.EXECUTE_TIME >= SYSTIMESTAMP - NUMTODSINTERVAL(2, 'DAY')
   AND UPPER(DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1)) LIKE '%PKG\_SSP0045.P\_SSP0045\_GET\_SHIPMENT\_REQUEST%' ESCAPE '\'
)
SELECT LOG_SEQ, TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') AS EXEC_TIME, DIV, OPG, GBN, ELAPSED_MS, RESULT_COUNT
  FROM L
 WHERE DIV = '82'
 ORDER BY LOG_SEQ DESC
 FETCH FIRST 30 ROWS ONLY;
PROMPT ===== END [P1]

PROMPT ===== [P2] 문장별 누적 소요 (화면 세션 포함, 커서마다 1행, 1초 이상. SEC_PER_EXEC 큰 구간이 화면 53초의 내역)
COLUMN SECTION FORMAT A45
COLUMN MODULE FORMAT A30
SELECT CASE S.SQL_ID
            WHEN 'g6u72w9byzuqz' THEN '00 임시표 비우기'
            WHEN '9q77zf711scdt' THEN '00 임시표 비우기'
            WHEN '32m2d3wvhv0m7' THEN '00 임시표 비우기'
            WHEN '2hw4hyk5znb8t' THEN '00 임시표 비우기'
            WHEN 'bvaquvjry12g3' THEN '00 임시표 비우기'
            WHEN '3km7mwgp32xgy' THEN '00 임시표 비우기'
            WHEN '0pyjsf39azp48' THEN '00 임시표 비우기'
            WHEN '7b8y330u8fmah' THEN '00 임시표 비우기'
            WHEN '9a1ctc3da0g3j' THEN '00 임시표 비우기'
            WHEN '210191ggmmsmg' THEN '00 임시표 비우기'
            WHEN '71p4bsfqsny2r' THEN '00 임시표 비우기'
            WHEN 'ck6tzyn1y5hxw' THEN '00 임시표 비우기'
            WHEN 'gj0p79r5rn9dk' THEN '01 계획 버전 조회'
            WHEN 'aghhfgf3yv8gy' THEN '02 FG 출하계획 대상'
            WHEN '0u5an7hsarxa6' THEN '03 SCP Plan(주간)'
            WHEN 'bp66bkgc3k22n' THEN '04 Ship Plan(일별)'
            WHEN 'bbqx0khp9kc69' THEN '05 ERP 출하 실적'
            WHEN '7403v41jnmfjs' THEN '06 Ship Req 출하 요청'
            WHEN 'c9k4hy3mv01ut' THEN '07 OWMS 출하 요청'
            WHEN 'a2r3twp7p09a3' THEN '08 대상 품목'
            WHEN '37612qsqacufg' THEN '09 소형(40) 기준'
            WHEN 'dqh0bwdcz2quv' THEN '10 출하 행(1~6 분기)'
            WHEN '7rrfs4p2s1qh6' THEN '10 출하 행(1~7 분기, 12-03 수정 전)'
            WHEN 'dr1whbwxhrk4f' THEN '11 대상 품목 있음 확인(12-03 추가)'
            WHEN 'f558x52qdcku6' THEN '12 특성 공정 목록(12-03 추가)'
            WHEN 'fhtjwgccacxsz' THEN '13 Inspection plan(12-03 분리)'
            WHEN '6unh3hxb4m3u6' THEN '14 LT DAY 정리'
            WHEN 'fc962zyb9m6f1' THEN '15 재고'
            WHEN '8734qyqysfha3' THEN '16 계산 수량'
            WHEN 'bncmsd9a8ff45' THEN '17 W/H BOH(Plan)'
            WHEN 'cgpx3u3vhmaj9' THEN '18 W/H BOH(Req)'
            WHEN 'bswtrf38cvyky' THEN '19 Requestor'
            WHEN '5yn7h9h0yan43' THEN '20 출하 행 추가 1'
            WHEN '7yavxdz2qmfxh' THEN '21 출하 행 추가 2'
            WHEN '7c496n4r8nk6n' THEN '22 피벗 자료'
            WHEN '43sgqs9vs9kff' THEN '23 일자 열 목록'
            WHEN '4rw61xqztps7f' THEN '24 결과 조회(피벗)'
            WHEN 'f4u5bud3sztpm' THEN '01 계획 버전 조회 (힌트)'
            WHEN 'bkcby3janxj2c' THEN '02 FG 출하계획 대상 (힌트)'
            WHEN '0fm75u5q08mys' THEN '03 SCP Plan(주간) (힌트)'
            WHEN '9aw2tuj4bm60v' THEN '04 Ship Plan(일별) (힌트)'
            WHEN 'f446f16n3jany' THEN '05 ERP 출하 실적 (힌트)'
            WHEN '0d68d259c70d8' THEN '06 Ship Req 출하 요청 (힌트)'
            WHEN '6fu0s40bnxx0v' THEN '07 OWMS 출하 요청 (힌트)'
            WHEN '4wjgg5fyny95z' THEN '08 대상 품목 (힌트)'
            WHEN 'ft2hwzjjjdf1j' THEN '09 소형(40) 기준 (힌트)'
            WHEN 'ds9c61dwcfxsc' THEN '10 출하 행(1~6 분기) (힌트)'
            WHEN '7ckttk1hk08cw' THEN '11 대상 품목 있음 확인(12-03 추가) (힌트)'
            WHEN 'gv7wh8ybt6hyq' THEN '12 특성 공정 목록(12-03 추가) (힌트)'
            WHEN '0hwhv1bdh6tft' THEN '13 Inspection plan(12-03 분리) (힌트)'
            WHEN 'av4w9kqgmv9fr' THEN '14 LT DAY 정리 (힌트)'
            WHEN 'cytmpzd7f3b2s' THEN '15 재고 (힌트)'
            WHEN '3zqjdudpy6kna' THEN '16 계산 수량 (힌트)'
            WHEN 'd48grvksbcpub' THEN '17 W/H BOH(Plan) (힌트)'
            WHEN 'cy1pva8kj8zx1' THEN '18 W/H BOH(Req) (힌트)'
            WHEN 'ckkgvyfz1j3t8' THEN '19 Requestor (힌트)'
            WHEN '50fvz7chpwvub' THEN '20 출하 행 추가 1 (힌트)'
            WHEN '1472umdc0tvtg' THEN '21 출하 행 추가 2 (힌트)'
            WHEN 'czt6ud2axz1bh' THEN '22 피벗 자료 (힌트)'
            WHEN '1tkkw2ugw4t4u' THEN '24 결과 조회(피벗) (힌트)'
            ELSE CASE WHEN S.SQL_TEXT LIKE 'SELECT /*+ OPT_PARAM(%) */ P.DIVISION_ID%' THEN '24 결과 조회(피벗) (힌트)'
                      WHEN S.SQL_TEXT LIKE 'SELECT P.DIVISION_ID%' THEN '24 결과 조회(피벗)'
                      ELSE '?? ' || SUBSTR(REGEXP_REPLACE(S.SQL_TEXT, '[[:space:]]+', ' '), 1, 40) END
        END AS SECTION
     , S.SQL_ID, S.CHILD_NUMBER AS CH, S.PLAN_HASH_VALUE, S.EXECUTIONS AS EXECS
     , ROUND(S.ELAPSED_TIME / 1E6 / GREATEST(S.EXECUTIONS, 1), 2) AS SEC_PER_EXEC
     , ROUND(S.CPU_TIME / 1E6 / GREATEST(S.EXECUTIONS, 1), 2) AS CPU_PER_EXEC
     , ROUND(S.USER_IO_WAIT_TIME / 1E6 / GREATEST(S.EXECUTIONS, 1), 2) AS IO_PER_EXEC
     , ROUND(S.BUFFER_GETS / GREATEST(S.EXECUTIONS, 1)) AS GETS_PER_EXEC
     , ROUND(S.DISK_READS / GREATEST(S.EXECUTIONS, 1)) AS DISK_PER_EXEC
     , ROUND(S.ROWS_PROCESSED / GREATEST(S.EXECUTIONS, 1)) AS ROWS_PER_EXEC
     , S.IS_REOPTIMIZABLE AS REOPT
     , SUBSTR(S.MODULE, 1, 30) AS MODULE
     , TO_CHAR(S.LAST_ACTIVE_TIME, 'MM-DD HH24:MI:SS') AS LAST_ACTIVE
  FROM V$SQL S
 WHERE S.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY')
   AND S.ELAPSED_TIME >= 1E6
 ORDER BY S.ELAPSED_TIME / GREATEST(S.EXECUTIONS, 1) DESC;
PROMPT ===== END [P2]

PROMPT ===== [P5] 결과 조회 커서 개수, 다시 만든 사유 (사내: 실행마다 새 커서, 사유 Auto Reoptimization Mismatch)
SELECT S.SQL_ID, COUNT(*) AS CHILD_CNT, SUM(S.EXECUTIONS) AS EXECS
     , ROUND(SUM(S.ELAPSED_TIME) / 1E6 / GREATEST(SUM(S.EXECUTIONS), 1), 2) AS SEC_PER_EXEC
     , SUM(S.LOADS) AS LOADS, MAX(S.IS_REOPTIMIZABLE) AS REOPT
  FROM V$SQL S
 WHERE S.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY')
   AND (S.SQL_TEXT LIKE 'SELECT /*+ OPT_PARAM(%) */ P.DIVISION_ID%' OR S.SQL_TEXT LIKE 'SELECT P.DIVISION_ID%')
 GROUP BY S.SQL_ID
 ORDER BY 2 DESC;
SELECT C.SQL_ID
     , SUM(CASE WHEN C.REASON LIKE '%Auto Reoptimization Mismatch%' THEN 1 ELSE 0 END) AS AUTO_REOPT
     , SUM(CASE WHEN C.REASON LIKE '%Optimizer mismatch%' THEN 1 ELSE 0 END) AS OPT_MISMATCH
     , SUM(CASE WHEN C.REASON LIKE '%Bind mismatch%' OR C.REASON LIKE '%bind%length%' THEN 1 ELSE 0 END) AS BIND_MISMATCH
     , SUM(CASE WHEN C.REASON LIKE '%Language%' OR C.REASON LIKE '%NLS%' THEN 1 ELSE 0 END) AS NLS_MISMATCH
     , COUNT(*) AS CHILD_CNT
  FROM V$SQL_SHARED_CURSOR C
 WHERE C.SQL_ID IN (SELECT S.SQL_ID FROM V$SQL S
                     WHERE S.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY')
                       AND (S.SQL_TEXT LIKE 'SELECT /*+ OPT_PARAM(%) */ P.DIVISION_ID%' OR S.SQL_TEXT LIKE 'SELECT P.DIVISION_ID%'))
 GROUP BY C.SQL_ID
 ORDER BY 6 DESC;
PROMPT ===== END [P5]

PROMPT ===== [P3] 구간별 소요 (조합마다 조회 실행 후 문장별 증가분)
-- ==============================================================================================================
-- [P3] 구간별 소요 (조합마다 조회 실행 후 문장별 증가분)
-- 확인 : 조합, 회차마다 합 초와 구간별 소요초. 소요초가 큰 구간의 SQL_ID 는 [K4] 에서 계획 확인. 디스크대기초가 소요초 대부분이면 디스크 읽기 대기, CPU초가 대부분이면 읽는 양(BUFFER_GETS) 문제
-- ==============================================================================================================
DECLARE
    V_LIST      VARCHAR2(200) := '82P,82A';   /* 사업부 + 운영 그룹(P/A). 이 줄의 값만 바꿔 실행 */
    V_REPEAT    PLS_INTEGER   := 2;                          /* 조합마다 실행 횟수. 1회차 = 캐시 비었을 때, 2회차 = 캐시 찬 뒤 */
    V_FROM      VARCHAR2(8)   := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_TO        VARCHAR2(8)   := TO_CHAR(SYSDATE + 55, 'YYYYMMDD');
    TYPE T_REC IS RECORD (E NUMBER, CPU NUMBER, IO NUMBER, G NUMBER, D NUMBER, X NUMBER, R NUMBER, TXT VARCHAR2(200));
    TYPE T_MAP IS TABLE OF T_REC INDEX BY VARCHAR2(80);
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    M0 T_MAP; M1 T_MAP; S0 T_NUM; S1 T_NUM; W0 T_NUM; W1 T_NUM;
    V_PID       NUMBER;
    V_VSQL      BOOLEAN := TRUE;
    V_VSES      BOOLEAN := TRUE;
    V_TOK       VARCHAR2(10);
    V_DIV       VARCHAR2(10);
    V_OPG       VARCHAR2(10);
    RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR;
    V_CUR INTEGER; V_COLS INTEGER; V_DESC DBMS_SQL.DESC_TAB2; V_ROWS NUMBER;
    V_CODE VARCHAR2(100); V_MSG VARCHAR2(4000); V_EV VARCHAR2(100);
    T0 NUMBER; T1 NUMBER; T2 NUMBER;
    K VARCHAR2(80); V_SUM NUMBER; V_OTH NUMBER; V_D T_REC;

    FUNCTION LBL(P_SQL_ID VARCHAR2, P_TXT VARCHAR2) RETURN VARCHAR2 IS
    BEGIN
        RETURN CASE P_SQL_ID
                   WHEN 'g6u72w9byzuqz' THEN '00 임시표 비우기'
                   WHEN '9q77zf711scdt' THEN '00 임시표 비우기'
                   WHEN '32m2d3wvhv0m7' THEN '00 임시표 비우기'
                   WHEN '2hw4hyk5znb8t' THEN '00 임시표 비우기'
                   WHEN 'bvaquvjry12g3' THEN '00 임시표 비우기'
                   WHEN '3km7mwgp32xgy' THEN '00 임시표 비우기'
                   WHEN '0pyjsf39azp48' THEN '00 임시표 비우기'
                   WHEN '7b8y330u8fmah' THEN '00 임시표 비우기'
                   WHEN '9a1ctc3da0g3j' THEN '00 임시표 비우기'
                   WHEN '210191ggmmsmg' THEN '00 임시표 비우기'
                   WHEN '71p4bsfqsny2r' THEN '00 임시표 비우기'
                   WHEN 'ck6tzyn1y5hxw' THEN '00 임시표 비우기'
                   WHEN 'gj0p79r5rn9dk' THEN '01 계획 버전 조회'
                   WHEN 'aghhfgf3yv8gy' THEN '02 FG 출하계획 대상'
                   WHEN '0u5an7hsarxa6' THEN '03 SCP Plan(주간)'
                   WHEN 'bp66bkgc3k22n' THEN '04 Ship Plan(일별)'
                   WHEN 'bbqx0khp9kc69' THEN '05 ERP 출하 실적'
                   WHEN '7403v41jnmfjs' THEN '06 Ship Req 출하 요청'
                   WHEN 'c9k4hy3mv01ut' THEN '07 OWMS 출하 요청'
                   WHEN 'a2r3twp7p09a3' THEN '08 대상 품목'
                   WHEN '37612qsqacufg' THEN '09 소형(40) 기준'
                   WHEN 'dqh0bwdcz2quv' THEN '10 출하 행(1~6 분기)'
                   WHEN '7rrfs4p2s1qh6' THEN '10 출하 행(1~7 분기, 12-03 수정 전)'
                   WHEN 'dr1whbwxhrk4f' THEN '11 대상 품목 있음 확인(12-03 추가)'
                   WHEN 'f558x52qdcku6' THEN '12 특성 공정 목록(12-03 추가)'
                   WHEN 'fhtjwgccacxsz' THEN '13 Inspection plan(12-03 분리)'
                   WHEN '6unh3hxb4m3u6' THEN '14 LT DAY 정리'
                   WHEN 'fc962zyb9m6f1' THEN '15 재고'
                   WHEN '8734qyqysfha3' THEN '16 계산 수량'
                   WHEN 'bncmsd9a8ff45' THEN '17 W/H BOH(Plan)'
                   WHEN 'cgpx3u3vhmaj9' THEN '18 W/H BOH(Req)'
                   WHEN 'bswtrf38cvyky' THEN '19 Requestor'
                   WHEN '5yn7h9h0yan43' THEN '20 출하 행 추가 1'
                   WHEN '7yavxdz2qmfxh' THEN '21 출하 행 추가 2'
                   WHEN '7c496n4r8nk6n' THEN '22 피벗 자료'
                   WHEN '43sgqs9vs9kff' THEN '23 일자 열 목록'
                   WHEN '4rw61xqztps7f' THEN '24 결과 조회(피벗)'
                   WHEN 'f4u5bud3sztpm' THEN '01 계획 버전 조회 (힌트)'
                   WHEN 'bkcby3janxj2c' THEN '02 FG 출하계획 대상 (힌트)'
                   WHEN '0fm75u5q08mys' THEN '03 SCP Plan(주간) (힌트)'
                   WHEN '9aw2tuj4bm60v' THEN '04 Ship Plan(일별) (힌트)'
                   WHEN 'f446f16n3jany' THEN '05 ERP 출하 실적 (힌트)'
                   WHEN '0d68d259c70d8' THEN '06 Ship Req 출하 요청 (힌트)'
                   WHEN '6fu0s40bnxx0v' THEN '07 OWMS 출하 요청 (힌트)'
                   WHEN '4wjgg5fyny95z' THEN '08 대상 품목 (힌트)'
                   WHEN 'ft2hwzjjjdf1j' THEN '09 소형(40) 기준 (힌트)'
                   WHEN 'ds9c61dwcfxsc' THEN '10 출하 행(1~6 분기) (힌트)'
                   WHEN '7ckttk1hk08cw' THEN '11 대상 품목 있음 확인(12-03 추가) (힌트)'
                   WHEN 'gv7wh8ybt6hyq' THEN '12 특성 공정 목록(12-03 추가) (힌트)'
                   WHEN '0hwhv1bdh6tft' THEN '13 Inspection plan(12-03 분리) (힌트)'
                   WHEN 'av4w9kqgmv9fr' THEN '14 LT DAY 정리 (힌트)'
                   WHEN 'cytmpzd7f3b2s' THEN '15 재고 (힌트)'
                   WHEN '3zqjdudpy6kna' THEN '16 계산 수량 (힌트)'
                   WHEN 'd48grvksbcpub' THEN '17 W/H BOH(Plan) (힌트)'
                   WHEN 'cy1pva8kj8zx1' THEN '18 W/H BOH(Req) (힌트)'
                   WHEN 'ckkgvyfz1j3t8' THEN '19 Requestor (힌트)'
                   WHEN '50fvz7chpwvub' THEN '20 출하 행 추가 1 (힌트)'
                   WHEN '1472umdc0tvtg' THEN '21 출하 행 추가 2 (힌트)'
                   WHEN 'czt6ud2axz1bh' THEN '22 피벗 자료 (힌트)'
                   WHEN '1tkkw2ugw4t4u' THEN '24 결과 조회(피벗) (힌트)'
                   ELSE CASE WHEN P_TXT LIKE 'SELECT /*+ OPT_PARAM(%) */ P.DIVISION_ID%' THEN '24 결과 조회(피벗) (힌트, 일자별 새 SQL_ID)'
                             WHEN P_TXT LIKE 'SELECT P.DIVISION_ID%' THEN '24 결과 조회(피벗) (일자별 새 SQL_ID)'
                             ELSE '?? ' || SUBSTR(P_TXT, 1, 45) END
               END;
    END;

    FUNCTION F2(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0), 'FM9999990.00'), 9); END;

    PROCEDURE SNAP_SQL(M OUT T_MAP) IS
        C SYS_REFCURSOR; L NUMBER; SID VARCHAR2(13); PH NUMBER; REC T_REC;
    BEGIN
        IF NOT V_VSQL THEN RETURN; END IF;
        OPEN C FOR 'SELECT PROGRAM_LINE#, SQL_ID, PLAN_HASH_VALUE, SUM(ELAPSED_TIME), SUM(CPU_TIME), SUM(USER_IO_WAIT_TIME)'
                || ', SUM(BUFFER_GETS), SUM(DISK_READS), SUM(EXECUTIONS), SUM(ROWS_PROCESSED)'
                || ', MAX(SUBSTR(REGEXP_REPLACE(SQL_TEXT, ''[[:space:]]+'', '' ''), 1, 120))'
                || ' FROM V$SQL WHERE PROGRAM_ID = :1 GROUP BY PROGRAM_LINE#, SQL_ID, PLAN_HASH_VALUE' USING V_PID;
        LOOP
            FETCH C INTO L, SID, PH, REC.E, REC.CPU, REC.IO, REC.G, REC.D, REC.X, REC.R, REC.TXT;
            EXIT WHEN C%NOTFOUND;
            M(LPAD(L, 6, '0') || ' ' || SID || ' ' || PH) := REC;
        END LOOP;
        CLOSE C;
    EXCEPTION
        WHEN OTHERS THEN
            V_VSQL := FALSE;
            DBMS_OUTPUT.PUT_LINE('[P3] V$SQL 권한 없음, 구간 표 빠짐 : ' || SQLERRM);
    END;

    PROCEDURE SNAP_SES(S OUT T_NUM, W OUT T_NUM) IS
        C SYS_REFCURSOR; N VARCHAR2(80); V NUMBER;
    BEGIN
        IF NOT V_VSES THEN RETURN; END IF;
        OPEN C FOR 'SELECT N.NAME, M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC# = M.STATISTIC#'
                || ' WHERE N.NAME IN (''CPU used by this session'', ''session logical reads'', ''physical reads'', ''physical read total bytes'''
                || ', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''parse count (hard)'')';
        LOOP FETCH C INTO N, V; EXIT WHEN C%NOTFOUND; S(N) := V; END LOOP;
        CLOSE C;
        OPEN C FOR 'SELECT EVENT, TIME_WAITED_MICRO FROM V$SESSION_EVENT WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'') AND WAIT_CLASS <> ''Idle''';
        LOOP FETCH C INTO N, V; EXIT WHEN C%NOTFOUND; W(N) := V; END LOOP;
        CLOSE C;
    EXCEPTION
        WHEN OTHERS THEN
            V_VSES := FALSE;
            DBMS_OUTPUT.PUT_LINE('[P3] V$MYSTAT / V$SESSION_EVENT 권한 없음, 세션 통계 빠짐 : ' || SQLERRM);
    END;

    FUNCTION NV(T T_NUM, P VARCHAR2) RETURN NUMBER IS BEGIN IF T.EXISTS(P) THEN RETURN T(P); END IF; RETURN 0; END;
BEGIN
    SELECT OBJECT_ID INTO V_PID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY';
    DBMS_OUTPUT.PUT_LINE('[P3] 기간 ' || V_FROM || ' ~ ' || V_TO || ' · 같은 시각에 다른 사용자가 SSP0045 를 조회하면 그 소요도 더해짐');
    FOR I IN 1 .. REGEXP_COUNT(V_LIST, ',') + 1 LOOP
        V_TOK := TRIM(REGEXP_SUBSTR(V_LIST, '[^,]+', 1, I));
        V_DIV := SUBSTR(V_TOK, 1, LENGTH(V_TOK) - 1);
        V_OPG := SUBSTR(V_TOK, -1);
        FOR R IN 1 .. V_REPEAT LOOP
            M0.DELETE; M1.DELETE; S0.DELETE; S1.DELETE; W0.DELETE; W1.DELETE;
            SNAP_SQL(M0); SNAP_SES(S0, W0);
            T0 := DBMS_UTILITY.GET_TIME;
            BEGIN
                PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST(V_DIV, V_OPG, NULL, NULL, V_FROM, V_TO, 'SSP0045', 'Shipment Request', 'perfchk', 'F', RC1, RC2);
                T1 := DBMS_UTILITY.GET_TIME;
                V_ROWS := 0;
                V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(RC1);
                DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
                WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_ROWS := V_ROWS + 1; END LOOP;
                DBMS_SQL.CLOSE_CURSOR(V_CUR);
                FETCH RC2 INTO V_CODE, V_MSG, V_EV;
                CLOSE RC2;
            EXCEPTION
                WHEN OTHERS THEN
                    T1 := NVL(T1, DBMS_UTILITY.GET_TIME);
                    V_CODE := 'ERR';
                    V_MSG := SQLERRM;
            END;
            T2 := DBMS_UTILITY.GET_TIME;
            SNAP_SQL(M1); SNAP_SES(S1, W1);
            DBMS_OUTPUT.PUT_LINE(' ');
            DBMS_OUTPUT.PUT_LINE('[P3] ' || V_DIV || '/' || V_OPG || ' ' || R || '회차 · 프로시저 ' || TRIM(F2((T1 - T0) / 100))
                || '초 · 결과 읽기 ' || TRIM(F2((T2 - T1) / 100)) || '초 · 합 ' || TRIM(F2((T2 - T0) / 100))
                || '초 · 행 ' || V_ROWS || ' · CODE ' || V_CODE || ' ' || SUBSTR(V_MSG, 1, 200));
            IF V_VSQL THEN
                DBMS_OUTPUT.PUT_LINE('  ' || RPAD('구간', 38) || '     소요초     CPU초  디스크대기초   BUFFER_GETS  DISK_READS  실행  처리행  SQL_ID         PLAN_HASH');
                V_SUM := 0; V_OTH := 0;
                K := M1.FIRST;
                WHILE K IS NOT NULL LOOP
                    V_D := M1(K);
                    IF M0.EXISTS(K) THEN
                        V_D.E := V_D.E - M0(K).E; V_D.CPU := V_D.CPU - M0(K).CPU; V_D.IO := V_D.IO - M0(K).IO;
                        V_D.G := V_D.G - M0(K).G; V_D.D := V_D.D - M0(K).D; V_D.X := V_D.X - M0(K).X; V_D.R := V_D.R - M0(K).R;
                    END IF;
                    IF V_D.X > 0 OR V_D.E > 0 THEN
                        V_SUM := V_SUM + V_D.E;
                        IF V_D.E >= 10000 THEN
                            DBMS_OUTPUT.PUT_LINE('  ' || RPAD(LBL(SUBSTR(K, 8, 13), V_D.TXT), 38) || F2(V_D.E / 1E6) || ' ' || F2(V_D.CPU / 1E6) || '    ' || F2(V_D.IO / 1E6)
                                || LPAD(V_D.G, 14) || LPAD(V_D.D, 12) || LPAD(V_D.X, 6) || LPAD(V_D.R, 8) || '  ' || SUBSTR(K, 8));
                        ELSE
                            V_OTH := V_OTH + V_D.E;
                        END IF;
                    END IF;
                    K := M1.NEXT(K);
                END LOOP;
                DBMS_OUTPUT.PUT_LINE('  ' || RPAD('(0.01초 미만 문장 합)', 38) || F2(V_OTH / 1E6));
                DBMS_OUTPUT.PUT_LINE('  ' || RPAD('(문장 합)', 38) || F2(V_SUM / 1E6) || ' · 합 초와 차이 = PL/SQL 처리, 결과 전달');
            END IF;
            IF V_VSES THEN
                DBMS_OUTPUT.PUT_LINE('  세션 : CPU ' || TRIM(F2((NV(S1, 'CPU used by this session') - NV(S0, 'CPU used by this session')) / 100))
                    || '초 · logical reads ' || (NV(S1, 'session logical reads') - NV(S0, 'session logical reads'))
                    || ' · physical reads ' || (NV(S1, 'physical reads') - NV(S0, 'physical reads'))
                    || ' (' || ROUND((NV(S1, 'physical read total bytes') - NV(S0, 'physical read total bytes')) / 1048576) || ' MB)'
                    || ' · hard parse ' || (NV(S1, 'parse count (hard)') - NV(S0, 'parse count (hard)'))
                    || ' · disk sort ' || (NV(S1, 'sorts (disk)') - NV(S0, 'sorts (disk)'))
                    || ' · onepass ' || (NV(S1, 'workarea executions - onepass') - NV(S0, 'workarea executions - onepass'))
                    || ' · multipass ' || (NV(S1, 'workarea executions - multipass') - NV(S0, 'workarea executions - multipass')));
                K := W1.FIRST;
                WHILE K IS NOT NULL LOOP
                    IF W1(K) - NV(W0, K) >= 10000 THEN
                        DBMS_OUTPUT.PUT_LINE('  대기 : ' || RPAD(K, 45) || F2((W1(K) - NV(W0, K)) / 1E6) || '초');
                    END IF;
                    K := W1.NEXT(K);
                END LOOP;
            END IF;
        END LOOP;
    END LOOP;
    ROLLBACK;
END;
/
PROMPT
PROMPT ===== END [P3]

PROMPT ===== [P4] 느린 문장 실행 계획 (실제 행 수 포함)
-- ==============================================================================================================
-- [P4] 느린 문장 실행 계획 (실제 행 수 포함)
-- 확인 : SQL_ID 마다 계획 표. A-Rows(실제 행), Buffers, A-Time 이 큰 줄이 병목 위치. E-Rows 와 A-Rows 차이가 크면 통계 문제
-- ==============================================================================================================
ALTER SESSION SET STATISTICS_LEVEL = ALL;
DECLARE
    V_DIV       VARCHAR2(10) := '82';     /* 사업부. 이 줄의 값만 바꿔 실행 */
    V_OPG       VARCHAR2(10) := 'P';      /* 운영 그룹. [P3] 에서 더 느린 쪽(P 또는 A)으로 바꿔 실행 */
    V_MIN_SEC   NUMBER       := 1;        /* 이 초 이상 걸린 문장만 계획 출력 */
    V_FROM      VARCHAR2(8)  := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_TO        VARCHAR2(8)  := TO_CHAR(SYSDATE + 55, 'YYYYMMDD');
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(40);
    E0 T_NUM; E1 T_NUM;
    V_PID NUMBER; C SYS_REFCURSOR; SID VARCHAR2(13); CH NUMBER; V NUMBER; K VARCHAR2(40); L VARCHAR2(4000);
    RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; V_CUR INTEGER; V_COLS INTEGER; V_DESC DBMS_SQL.DESC_TAB2; T0 NUMBER;
    PROCEDURE SNAP(E OUT T_NUM) IS
    BEGIN
        OPEN C FOR 'SELECT SQL_ID, CHILD_NUMBER, ELAPSED_TIME FROM V$SQL WHERE PROGRAM_ID = :1' USING V_PID;
        LOOP FETCH C INTO SID, CH, V; EXIT WHEN C%NOTFOUND; E(SID || ' ' || CH) := V; END LOOP;
        CLOSE C;
    END;
BEGIN
    SELECT OBJECT_ID INTO V_PID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY';
    SNAP(E0);
    T0 := DBMS_UTILITY.GET_TIME;
    PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST(V_DIV, V_OPG, NULL, NULL, V_FROM, V_TO, 'SSP0045', 'Shipment Request', 'perfchk', 'F', RC1, RC2);
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(RC1);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP NULL; END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    CLOSE RC2;
    DBMS_OUTPUT.PUT_LINE('[P4] ' || V_DIV || '/' || V_OPG || ' 실행 ' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9999990.00') || '초 (계획 통계 수집 중이라 [P3] 보다 느림)');
    SNAP(E1);
    K := E1.FIRST;
    WHILE K IS NOT NULL LOOP
        IF E1(K) - CASE WHEN E0.EXISTS(K) THEN E0(K) ELSE 0 END >= V_MIN_SEC * 1E6 THEN
            DBMS_OUTPUT.PUT_LINE(' ');
            DBMS_OUTPUT.PUT_LINE('[P4] SQL_ID ' || K || ' · ' || TO_CHAR((E1(K) - CASE WHEN E0.EXISTS(K) THEN E0(K) ELSE 0 END) / 1E6, 'FM9999990.00') || '초');
            OPEN C FOR 'SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:1, :2, ''ALLSTATS LAST +PREDICATE''))'
                USING SUBSTR(K, 1, INSTR(K, ' ') - 1), TO_NUMBER(SUBSTR(K, INSTR(K, ' ') + 1));
            LOOP FETCH C INTO L; EXIT WHEN C%NOTFOUND; DBMS_OUTPUT.PUT_LINE(L); END LOOP;
            CLOSE C;
        END IF;
        K := E1.NEXT(K);
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[P4] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
PROMPT
PROMPT ===== END [P4]

ROLLBACK;
PROMPT
PROMPT ===== END UI_구간점검05_SSP0045_82_IX06_20261203_1655
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
SPOOL OFF
