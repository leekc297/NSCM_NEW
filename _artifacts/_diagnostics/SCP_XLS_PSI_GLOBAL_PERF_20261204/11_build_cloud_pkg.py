# -*- coding: utf-8 -*-
"""클라우드 이관 패키지 생성 · PR_SCP_XLS_PSI_GLOBAL 4727줄 속도 개선 [E20261204-LINELOAD] (2026-12-04)
형식 = SSP_CUTOFF_PERF_CLOUD_20261203 과 같음: 클라우드 자기 원문(ALL_SOURCE)에서 바꿀 곳만 치환해 CREATE OR REPLACE.
바꿀 곳이 원문에 정확히 1건이 아니면 아무것도 바꾸지 않고 멈춤(-20999). 이미 적용했으면 건너뜀. 컴파일 오류면 원문 복원(-20998).
원문 줄 끝이 CRLF 이면 바꿀 조각도 CRLF 로 맞춰 찾음(사내 원문 CRLF).
  python 11_build_cloud_pkg.py
FRESH-GATE: 사내 DB 원문을 지금 다시 읽어 TOBE 파일과 같을 때만 생성. ASIS 에 같은 치환을 해 TOBE 와 같아지는지도 확인.
"""
import sys, os, pathlib, datetime
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P

HERE = pathlib.Path(__file__).resolve().parent
NAME = 'PR_SCP_XLS_PSI_GLOBAL'
PKG = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP_XLS_PSI_GLOBAL_PERF_CLOUD_20261204')
ADB = PKG / 'A_DB'
ADB.mkdir(parents=True, exist_ok=True)
ZB = 'ZB_SCP_XLS_PSI_GLOBAL_20261204'
MARK = '[E20261204-LINELOAD]'

asis = (HERE / (NAME + '.ASIS.sql')).read_text(encoding='utf-8').replace('\r', '')
tobe = (HERE / (NAME + '.TOBE.sql')).read_text(encoding='utf-8').replace('\r', '')
A = asis.split('\n'); T = tobe.split('\n')
# 바꿀 조각: ASIS 4727 ~ 4837줄 → TOBE 의 같은 구간(이력 줄 1줄 뒤라 TOBE 는 4728줄부터)
old = '\n'.join(A[4726:4837])
assert A[4726].strip() == 'INSERT' and '#LineLoad' in A[4836], (A[4726], A[4836])

assert T[4727].lstrip().startswith('/* [E20261204-LINELOAD]'), T[4727]
t1 = [i for i, x in enumerate(T) if '#LineLoad [E20261204-LINELOAD]' in x]
assert len(t1) == 1
new = '\n'.join(T[4727:t1[0] + 1])
hist = [x for x in T[:200] if x.startswith(' * 2026.12.04   ZIONEX')]
assert len(hist) == 1
HISTLINE = hist[0]
# ASIS 에 같은 치환을 하면 TOBE 와 같아야 함
assert asis.count(old) == 1
sim = asis.replace(old, new)
hl = [i for i, x in enumerate(sim.split('\n')) if x.startswith(' */')][0]
S = sim.split('\n'); S.insert(hl, HISTLINE)
assert '\n'.join(S) == tobe, 'ASIS 치환 결과가 TOBE 와 다름'
for s in (old, new, HISTLINE):
    assert len(s.encode('utf-8')) < 30000, len(s.encode('utf-8'))

t, c = P.connect()
c.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=NAME)
ddl = c.fetchone()[0]
c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=NAME)
now = ''.join(r[0] or '' for r in c.fetchall()).replace('\r', '')
c.execute("SELECT COUNT(*), SUM(LENGTH(TEXT)) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE'", n=NAME)
corp_lines, corp_chars = c.fetchone()
assert now == tobe, 'FRESH-GATE 실패: 사내 현재 원문이 TOBE 와 다름(사내 적용 전)'
fetched = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')


def ql(s):
    assert '\t' not in s and '\r' not in s
    for d in '~#^!@':
        if d + "'" not in s:
            return f"q'{d}{s}{d}'"
    raise AssertionError('q-quote 구분자 없음')


COMMON = """SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
STAMP = f"-- SOURCE-FRESH: SCM_MGR.{NAME} PROCEDURE LAST_DDL={ddl} FETCHED={fetched} DB=ZIOUI1\n"

pre = f"""-- PR_SCP_XLS_PSI_GLOBAL 속도 개선 적용 전 확인. 조회만 함
{COMMON}
PROMPT === 1. 접속 DB
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
PROMPT === 2. 지금 이 프로시저를 실행 중인 세션 (0행일 때 적용)
SELECT S.INST_ID, S.SID, S.MODULE, S.LAST_CALL_ET FROM GV$SESSION S
 WHERE S.STATUS = 'ACTIVE' AND S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME IN ('{NAME}', 'PKG_SCP0134', 'PR_SCP_ENG_CONTROL'));
PROMPT === 3. 임시 테이블 GT_XGLS_LINELOAD 칸 (13행이어야 함. 아니면 10_PATCH 가 멈춤)
SELECT COLUMN_ID, COLUMN_NAME, DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_XGLS_LINELOAD' ORDER BY COLUMN_ID;
PROMPT === 4. 대상 프로시저 상태 (VALID, APPLIED_YN = N 이면 적용 대상. 사내 적용 전 원문 {len(A)}줄)
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TEXT LIKE '%{MARK}%'), 'N') AS APPLIED_YN
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PROCEDURE') AS LINES
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME = '{NAME}';
"""

patch = f"""{STAMP}-- PR_SCP_XLS_PSI_GLOBAL 속도 개선 {MARK}
-- 4727줄 INSERT GT_XGLB_PSI_GLOBAL_AUTO 의 생산 부하 집계(#LineLoad)를 임시 테이블 GT_XGLS_LINELOAD 에 한 번 담고 조인함
-- 바꿀 곳을 먼저 확인하고, 맞지 않으면 아무것도 바꾸지 않고 멈춤. 이미 적용했으면 건너뜀. 적용 전 원문은 {ZB} 에 보관
{COMMON}
DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '{ZB}';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.{ZB} (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  P    CONSTANT VARCHAR2(128) := '{NAME}';
  MARK CONSTANT VARCHAR2(200) := '{MARK}';
  SRC  CLOB;
  ORG  CLOB;
  NL   VARCHAR2(2) := CHR(10);
  O    VARCHAR2(32767);
  X    VARCHAR2(32767);
  HL   VARCHAR2(4000);
  K    NUMBER := 0;
  I    NUMBER := 1;
  L    NUMBER;
  N    NUMBER;
  E    NUMBER := 0;
  PROCEDURE W(S VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(S); END;
BEGIN
  DBMS_LOB.CREATETEMPORARY(SRC, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = P ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(SRC, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(SRC) = 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '[중지] ' || P || ' 원문 없음');
  END IF;
  IF DBMS_LOB.INSTR(SRC, MARK) > 0 THEN
    W('[건너뜀] ' || P || ' 이미 적용됨');
    RETURN;
  END IF;
  SELECT COUNT(*) INTO N FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_XGLS_LINELOAD'
     AND COLUMN_NAME IN ('DIVISION_ID','SCM_SITE_ID','OPERATION_GROUP','OPERATION_ID','LINE_ID','MEASURE','QTY','CAPA_TACT','WORKING_TIME','YYYYMMDD','ISO_YYYYWW','TIME_TERM','WEEK_COLUMN');
  IF N <> 13 THEN
    RAISE_APPLICATION_ERROR(-20999, '[중지] GT_XGLS_LINELOAD 칸 ' || N || '개, 기대 13개. 바꾼 것 없음');
  END IF;
  IF DBMS_LOB.INSTR(SRC, CHR(13) || CHR(10)) > 0 THEN
    NL := CHR(13) || CHR(10);
  END IF;
  O  := REPLACE({ql(old)}, CHR(10), NL);
  X  := REPLACE({ql(new)}, CHR(10), NL);
  HL := {ql(HISTLINE)} || NL;
  LOOP
    I := DBMS_LOB.INSTR(SRC, O, I);
    EXIT WHEN NVL(I, 0) = 0;
    K := K + 1; I := I + LENGTH(O);
  END LOOP;
  IF K <> 1 THEN
    RAISE_APPLICATION_ERROR(-20999, '[중지] 바꿀 곳 ' || K || '건, 기대 1건. 바꾼 것 없음. 15_DIFF_SOURCE.sql 결과를 회신');
  END IF;
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  DBMS_LOB.COPY(ORG, SRC, DBMS_LOB.GETLENGTH(SRC));
  SRC := REPLACE(SRC, O, X);
  -- 머리 주석 이력 끝(첫 별표 슬래시 줄) 앞에 이력 1줄
  I := DBMS_LOB.INSTR(SRC, NL || ' */');
  SRC := SUBSTR(SRC, 1, I + LENGTH(NL) - 1) || TO_CLOB(HL) || SUBSTR(SRC, I + LENGTH(NL));
  INSERT INTO SCM_MGR.{ZB} (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
  SELECT P, (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = P), SYSDATE, ORG
    FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.{ZB} B WHERE B.OBJ_NAME = P);
  COMMIT;
  BEGIN
    EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
    W('[적용] ' || P);
  EXCEPTION
    WHEN OTHERS THEN
      IF SQLCODE <> -24344 THEN RAISE; END IF;
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
      E := 1;
      W('[컴파일 오류, 원문 복원] ' || P);
  END;
  FOR R IN (SELECT DISTINCT D.NAME, D.TYPE FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS OB ON OB.OWNER = D.OWNER AND OB.OBJECT_NAME = D.NAME AND OB.OBJECT_TYPE = D.TYPE
             WHERE D.OWNER = 'SCM_MGR' AND D.REFERENCED_OWNER = 'SCM_MGR' AND OB.STATUS <> 'VALID' AND D.TYPE IN ('PACKAGE BODY', 'PROCEDURE') AND D.REFERENCED_NAME = P) LOOP
    BEGIN
      IF R.TYPE = 'PROCEDURE' THEN
        EXECUTE IMMEDIATE 'ALTER PROCEDURE SCM_MGR.' || R.NAME || ' COMPILE';
      ELSE
        EXECUTE IMMEDIATE 'ALTER PACKAGE SCM_MGR.' || R.NAME || ' COMPILE BODY';
      END IF;
      W('[재컴파일] ' || R.NAME);
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        W('[재컴파일 오류] ' || R.NAME);
    END;
  END LOOP;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = P;
  W('컴파일 오류 ' || E || '건');
END;
/
"""

diff = f"""-- 10_PATCH 가 '바꿀 곳 0건' 으로 멈췄을 때만 실행. 클라우드 원문 4700 ~ 4850줄과 줄 수, 해시. 조회만 함
{COMMON}
SELECT COUNT(*) AS LINES, SUM(ORA_HASH(TEXT)) AS HASH_SUM FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '{NAME}' AND TYPE = 'PROCEDURE';
SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '{NAME}' AND TYPE = 'PROCEDURE' AND LINE BETWEEN 4700 AND 4850 ORDER BY LINE;
"""

verify = f"""-- 적용 뒤 확인. 조회만 함
{COMMON}
PROMPT === 1. 상태 (VALID, 오류 0, 적용 표시 Y. LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문 전체가 사내 적용본과 같음)
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME) AS ERR_CNT
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TEXT LIKE '%{MARK}%'), 'N') AS APPLIED_YN
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(S.TEXT)) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PROCEDURE') AS LINES_CHARS
     , '{corp_lines} / {corp_chars}' AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME = '{NAME}';
PROMPT === 2. 부르는 객체 중 INVALID (0행이어야 함)
SELECT D.OWNER, D.NAME, D.TYPE
  FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
 WHERE D.REFERENCED_OWNER = 'SCM_MGR' AND O.STATUS <> 'VALID' AND D.REFERENCED_NAME = '{NAME}';
PROMPT === 3. 보관한 원문 (1행)
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{ZB} ORDER BY 1;
"""

rollback = f"""-- 보관 표 {ZB} 의 원문으로 되돌림
{COMMON}
BEGIN
  FOR R IN (SELECT OBJ_NAME, SRC FROM SCM_MGR.{ZB} ORDER BY 1) LOOP
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || R.SRC;
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
    END;
    DBMS_OUTPUT.PUT_LINE('[원복] ' || R.OBJ_NAME);
  END LOOP;
END;
/
SELECT OBJECT_NAME, STATUS, (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = 'SCM_MGR' AND S.NAME = OBJECT_NAME AND S.TYPE = 'PROCEDURE') AS LINES
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME IN (SELECT OBJ_NAME FROM SCM_MGR.{ZB});
"""

for fn, body in [('00_PRECHECK.sql', pre), ('10_PATCH.sql', patch), ('15_DIFF_SOURCE.sql', diff), ('90_VERIFY.sql', verify), ('99_ROLLBACK.sql', rollback)]:
    assert '\t' not in body
    (ADB / fn).write_text(body, encoding='utf-8', newline='\n')
    print('WROTE', ADB / fn, len(body.split('\n')), 'lines', flush=True)
print('FRESH', ddl, corp_lines, corp_chars, 'FETCHED', fetched)
