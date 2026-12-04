# -*- coding: utf-8 -*-
"""SSP0045 클라우드 82 사업부 구간별 소요 점검 SQL 생성 (OPT_PARAM 적용 뒤)
  python -u 31_build_82_check.py <YYYYMMDD_HHMM>
기준: UI_구간점검_SSP0045_20261203_1459.sql 의 [K3], [K4] 블록 + 힌트 적용 뒤 SQL_ID(30_new_sqlids.json + 줄 번호 짝 4개)
출력: Doc/PERF_점검/UI/SSP0045/UI_구간점검03_SSP0045_82_<stamp>.sql (CRLF)
"""
import sys, re, json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
STAMP = sys.argv[1]
DIR = pathlib.Path(r'C:/Projects/NSCM/Doc/PERF_점검/UI/SSP0045')
BASE = DIR / 'UI_구간점검_SSP0045_20261203_1459.sql'
NAME = f'UI_구간점검03_SSP0045_82_{STAMP}'
OUT = DIR / f'{NAME}.sql'
RES = f'{NAME}_RESULT.log'

src = BASE.read_text(encoding='utf-8').replace('\r\n', '\n')
gen = (HERE / '20_build_section_check.py').read_text(encoding='utf-8')
old = re.findall(r"\('([0-9a-z]{13})', '([^']+)'\)", gen)
new = json.load(open(HERE / '30_new_sqlids.json', encoding='utf-8'))['new']
# 힌트 뺀 글자가 4000자 넘어 글자 짝이 안 된 4개 = 사내 V$SQL 줄 번호, 대상 임시표로 짝지음(2026-12-03 16:0x 조회)
new.update({
    '0fm75u5q08mys': '03 SCP Plan(주간) (힌트)',
    'f446f16n3jany': '05 ERP 출하 실적 (힌트)',
    'ds9c61dwcfxsc': '10 출하 행(1~6 분기) (힌트)',
    '1tkkw2ugw4t4u': '24 결과 조회(피벗) (힌트)',
})
assert len(new) == 23
pairs = [(k, v) for k, v in old] + sorted(new.items(), key=lambda x: x[1])


def block(tag):
    a = src.index(f'PROMPT ===== [{tag}]')
    b = src.index(f'PROMPT ===== END [{tag}]')
    b = src.index('\n', b) + 1
    return src[a:b]


# ---- K3 : 82P, 82A 2회, 라벨 갱신
k3 = block('K3')
a = k3.index("        RETURN CASE P_SQL_ID")
b = k3.index("               END;", a)
whens = '\n'.join(f"                   WHEN '{k}' THEN '{v}'" for k, v in pairs)
fallback = ("                   ELSE CASE WHEN P_TXT LIKE 'SELECT /*+ OPT_PARAM(%) */ P.DIVISION_ID%' THEN '24 결과 조회(피벗) (힌트, 일자별 새 SQL_ID)'\n"
            "                             WHEN P_TXT LIKE 'SELECT P.DIVISION_ID%' THEN '24 결과 조회(피벗) (일자별 새 SQL_ID)'\n"
            "                             ELSE '?? ' || SUBSTR(P_TXT, 1, 45) END\n")
k3 = k3[:a] + "        RETURN CASE P_SQL_ID\n" + whens + '\n' + fallback + k3[b:]
n0 = k3.count("'40P,40A,81P,81A,82P,82A'")
assert n0 == 1
k3 = k3.replace("'40P,40A,81P,81A,82P,82A'", "'82P,82A'")
k3 = k3.replace('[K3]', '[P3]')
assert "'perfchk'" in k3

# ---- K4 : 82/P 계획, 1초 이상
k4 = block('K4')
for o, n in [("V_DIV       VARCHAR2(10) := '81';     /* [K3] 에서 가장 느린 조합의 사업부. 이 줄의 값만 바꿔 실행 */",
              "V_DIV       VARCHAR2(10) := '82';     /* 사업부. 이 줄의 값만 바꿔 실행 */"),
             ("V_OPG       VARCHAR2(10) := 'A';      /* 운영 그룹 */",
              "V_OPG       VARCHAR2(10) := 'P';      /* 운영 그룹. [P3] 에서 더 느린 쪽(P 또는 A)으로 바꿔 실행 */"),
             ("V_MIN_SEC   NUMBER       := 0.5;", "V_MIN_SEC   NUMBER       := 1;  ")]:
    assert k4.count(o) == 1, o
    k4 = k4.replace(o, n)
k4 = k4.replace('[K4]', '[P4]').replace('[K3]', '[P3]')
start_plan = k4.index('ALTER SESSION SET STATISTICS_LEVEL = ALL;')
end_plan = k4.index('ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;')

label_case = 'CASE S.SQL_ID\n' + '\n'.join(f"            WHEN '{k}' THEN '{v}'" for k, v in pairs) + (
    "\n            ELSE CASE WHEN S.SQL_TEXT LIKE 'SELECT /*+ OPT_PARAM(%) */ P.DIVISION_ID%' THEN '24 결과 조회(피벗) (힌트)'"
    "\n                      WHEN S.SQL_TEXT LIKE 'SELECT P.DIVISION_ID%' THEN '24 결과 조회(피벗)'"
    "\n                      ELSE '?? ' || SUBSTR(REGEXP_REPLACE(S.SQL_TEXT, '[[:space:]]+', ' '), 1, 40) END\n        END")

head = f"""-- ==============================================================================================================
-- {NAME} : SSP0045 Shipment Request 82 사업부 조회 구간별 소요 점검 (클라우드 실행용, OPT_PARAM 적용 뒤)
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : 실행 폴더의 {RES} 파일 1개를 회신
-- DB 에 쓰지 않음. 조회 프로시저는 GT 임시표만 쓰고 COMMIT 없음. 파일 끝에서 ROLLBACK
-- 순서 : [P0] 적용 판 → [P1] 화면 82 조회 이력 → [P2] 화면 세션 포함 문장별 누적 소요 → [P5] 결과 조회 커서 재작성 사유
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
SPOOL {RES} APPEND
PROMPT
PROMPT ===== START {NAME}
SELECT SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME, SYS_CONTEXT('USERENV', 'SESSION_USER') AS SESSION_USER, TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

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
   AND UPPER(DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1)) LIKE '%PKG\\_SSP0045.P\\_SSP0045\\_GET\\_SHIPMENT\\_REQUEST%' ESCAPE '\\'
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
SELECT {label_case} AS SECTION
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

"""

tail = f"""
ROLLBACK;
PROMPT
PROMPT ===== END {NAME}
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
SPOOL OFF
"""
body = head + k3 + '\n' + k4 + tail
assert '\t' not in body
OUT.write_bytes(body.replace('\n', '\r\n').encode('utf-8'))
print('WROTE', OUT.name, body.count('\n'), 'lines', len(pairs), 'labels')
