# -*- coding: utf-8 -*-
"""RTF_SIMULATION_FIXED 클라우드 이관 패키지 생성(SSP0060 패키지의 A() 치환 프로시저 재사용, 30_build_rtf_tobe.py 의 치환 목록 사용)"""
import pathlib, re, runpy, sys, tempfile, datetime
H = pathlib.Path(__file__).resolve().parent
PKG = 'SCP_RTF_SIM_FIXED_PERF_CLOUD_20261215'
OUT = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages') / PKG / 'A_DB'
OUT.mkdir(parents=True, exist_ok=True)
ref = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0060_PERF_CLOUD_20261209/A_DB/10_PATCH.sql').read_text(encoding='utf-8')
s = ref.index('  PROCEDURE W('); e = ref.index('\nBEGIN\n', s)
APROC = ref[s:e]
NAME = 'PR_SCP_ANL_RTF_SIMULATION_FIXED'
BK = 'ZB_RTFSIMFIX_PERF_20261215'
MKS = ['[E20261215-DS2]', '[E20261215-GSTMRG]', '[E20261215-FGDEL]', '[E20261215-ORGPRN]']
ASIS = H / (NAME + '.ASIS.sql'); TOBE = H / (NAME + '.TOBE.sql')
asis_txt = ASIS.read_text(encoding='utf-8').replace('\r', '')
tobe_txt = TOBE.read_text(encoding='utf-8').replace('\r', '')
A_LC = '%d / %d' % (asis_txt.count('\n') + 1, len(asis_txt))
T_LC = '%d / %d' % (tobe_txt.count('\n') + 1, len(tobe_txt))
assert A_LC == '1776 / 101359' and T_LC == '1767 / 101344', (A_LC, T_LC)

# FRESH-GATE: 생성 직전 사내 DB 원문을 다시 읽어 사내 적용본(TOBE)과 같은지 확인
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as _P
_t, _c = _P.connect()
_c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=NAME)
_db = ''.join(r[0] for r in _c.fetchall()).replace('\r', '')
_c.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=NAME)
DB_DDL = _c.fetchone()[0]
assert _db.rstrip() == tobe_txt.rstrip(), 'FRESH-GATE 불일치: 사내 원문이 TOBE 와 다름'
print('FRESH-GATE ok', DB_DDL)

# 치환 목록 = TOBE 생성기와 같은 R
tmp = tempfile.mktemp(suffix='.sql')
g = runpy.run_path(str(H / '30_build_rtf_tobe.py'), run_name='__x__') if False else None
argv0 = sys.argv
sys.argv = ['x', str(ASIS), tmp]
g = runpy.run_path(str(H / '30_build_rtf_tobe.py'))
sys.argv = argv0
assert pathlib.Path(tmp).read_text(encoding='utf-8').replace('\r', '') == tobe_txt, 'TOBE 재생성 불일치'
R = g['R']
assert len(R) == 7

def strip_tail(t):
    """A() 는 원문 쪽 줄 끝 -- 주석을 건너뛰므로 찾는 문장에서도 줄 끝 -- 주석을 뺌(따옴표 밖만)"""
    out = []
    for ln in t.split('\n'):
        if ln.lstrip().startswith('--'):
            out.append(ln); continue
        q = False; cut = None
        for i, ch in enumerate(ln):
            if ch == "'": q = not q
            elif not q and ln[i:i + 2] == '--':
                cut = i; break
        out.append(ln[:cut].rstrip() if cut is not None else ln)
    return '\n'.join(out)

def A(o, n):
    o = strip_tail(o.rstrip('\n')); n = n.rstrip('\n')
    assert '^\'' not in o and '^\'' not in n
    return f"  A(q'^{o}^', q'^{n}^');\n"

HEAD = """SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
APPLIED = " + ".join("(SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '%s') > 0)" % m for m in MKS)
STATE = f"""COLUMN OBJECT_NAME FORMAT A32
COLUMN LINES_CHARS FORMAT A16
COLUMN CORP_LINES_CHARS FORMAT A16
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , {APPLIED} AS MARK_LINES
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , '%s' AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME = '{NAME}';
"""
CALLERS = """COLUMN NAME FORMAT A32
SELECT D.NAME, D.TYPE, O.STATUS FROM ALL_DEPENDENCIES D, ALL_OBJECTS O
 WHERE D.REFERENCED_OWNER = 'SCM_MGR' AND D.REFERENCED_NAME = '%s' AND D.OWNER = 'SCM_MGR'
   AND O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
 ORDER BY 1, 2;
""" % NAME
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')

(OUT / '00_PRECHECK.sql').write_text(f"""-- {NAME} 속도 개선 적용 전 확인. 조회만 함
{HEAD}
PROMPT === 1. 접속 DB
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
PROMPT === 2. 대상 상태 (VALID. LINES_CHARS 가 CORP_LINES_CHARS 1776 / 101359 와 같으면 사내 적용 전 원문과 같음. MARK_LINES 0 = 적용 전, 7 = 적용됨)
{STATE % A_LC}PROMPT === 3. 부르는 객체 상태 (PR_SCP_ENG_CONTROL, PKG_SCP0009)
{CALLERS}PROMPT === 4. 지금 이 SP 를 실행 중인 세션 (0행이어야 적용 가능. 조회 권한이 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT S.INST_ID || ',' || S.SID || ',' || S.SERIAL# AS SESSION_INFO, S.STATUS, S.PROGRAM, S.SQL_ID
  FROM GV$SESSION S
 WHERE S.STATUS = 'ACTIVE' AND S.SQL_ID IN (SELECT Q.SQL_ID FROM GV$SQL Q WHERE Q.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{NAME}' AND OBJECT_TYPE = 'PROCEDURE'));
""", encoding='utf-8')

(OUT / '05_SOURCE_DUMP.sql').write_text(f"""-- 클라우드 {NAME} 원문을 파일로 받음. 조회만 함. 10_PATCH 가 [중지] 로 멈췄을 때만 실행
-- C:\TRANFILE\RECEIVE 에 RTFSIMFIX_CLOUD_SRC_20261215.txt 1개가 생김(줄번호|원문). 이 파일을 회신
SET DEFINE OFF
SET FEEDBACK OFF
SET HEADING OFF
SET PAGESIZE 0
SET LINESIZE 4000
SET TRIMSPOOL ON
SET TRIMOUT ON
SET VERIFY OFF
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
SPOOL C:\TRANFILE\RECEIVE\RTFSIMFIX_CLOUD_SRC_20261215.txt
SELECT '-- ' || O.OBJECT_TYPE || ' ' || O.STATUS || ' LAST_DDL=' || TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS')
       || ' LINES=' || (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE)
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '{NAME}' AND O.OBJECT_TYPE = 'PROCEDURE';
SELECT LINE || '|' || RTRIM(RTRIM(TEXT, CHR(10)), CHR(13))
  FROM ALL_SOURCE
 WHERE OWNER = 'SCM_MGR' AND NAME = '{NAME}' AND TYPE = 'PROCEDURE'
 ORDER BY LINE;
SPOOL OFF
SET FEEDBACK ON
SET HEADING ON
SET PAGESIZE 500
""", encoding='utf-8')

calls = ''.join(A(o, n) for _, o, n in R)
patch = f"""-- SOURCE-FRESH: SCM_MGR.{NAME} PROCEDURE LAST_DDL=2026-12-09 01:03:53 FETCHED=2026-12-15 14:18 DB=ZIOUI1
-- {NAME} 속도 개선. PROCEDURE 1개, 바꿀 곳 7곳. 먼저 전부 찾고 나서 컴파일함. 인덱스, 힌트 추가 없음
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 아무것도 바꾸지 않고 멈춤
-- [E20261215-DS2]    본문 첫 줄 세션 동적 표본 2 (임시 테이블 행 수 추정)
-- [E20261215-GSTMRG] 5절 그룹 상태 갱신 UPDATE 2곳 → MERGE (행마다 GT_RTFS_GT4 를 다시 읽지 않음)
-- [E20261215-FGDEL]  7절 4000행씩 반복 삭제 3곳 → 1문장 삭제 (반복 사이 COMMIT 없음. 삭제 행, 건수 같음)
-- [E20261215-ORGPRN] 끝 ORIGIN_FROM/TO 갱신에 파티션 키 조건
-- 원문은 {BK} 에 보관. 되돌림은 99_ROLLBACK.sql
{HEAD}
DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '{BK}';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.{BK} (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  SRC   CLOB;
  ORG   CLOB;
  STATE VARCHAR2(10) := 'NEW';
  BAD   NUMBER := 0;
  CHG   NUMBER := 0;
  E     NUMBER := 0;

{APROC}
BEGIN
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = '{NAME}' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, '{NAME} PROCEDURE 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

{calls}
  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    STATE := 'DONE'; W('[건너뜀] {NAME} 7곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
  END IF;

  IF STATE = 'NEW' THEN
    INSERT INTO SCM_MGR.{BK} (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT '{NAME}', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = '{NAME}'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.{BK} B WHERE B.OBJ_NAME = '{NAME}');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] {NAME} PROCEDURE');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] {NAME}');
    END;
  END IF;

  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = '{NAME}';
  W('컴파일 오류 ' || E || '건');
END;
/
"""
(OUT / '10_PATCH.sql').write_text(patch, encoding='utf-8')

(OUT / '90_VERIFY.sql').write_text(f"""-- 적용 뒤 확인. 조회만 함
{HEAD}
PROMPT === 1. 상태 (VALID, 오류 0, MARK_LINES 7. LINES_CHARS 가 CORP_LINES_CHARS 1767 / 101344 와 같으면 원문(CR 제외)이 사내 적용본과 같음)
{STATE % T_LC}PROMPT === 2. 부르는 객체 상태 (INVALID 면 다음 호출 때 자동 재컴파일됨)
{CALLERS}PROMPT === 3. 보관한 원문 (적용했으면 1행. 보관 표가 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{BK} ORDER BY 1;
""", encoding='utf-8')

(OUT / '99_ROLLBACK.sql').write_text(f"""-- 보관 표 {BK} 의 원문으로 되돌림
{HEAD}
DECLARE
  N NUMBER := 0;
BEGIN
  FOR R IN (SELECT OBJ_NAME, SRC FROM SCM_MGR.{BK} WHERE OBJ_NAME = '{NAME}') LOOP
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || R.SRC;
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
    END;
    N := N + 1;
    DBMS_OUTPUT.PUT_LINE('[원복] ' || R.OBJ_NAME);
  END LOOP;
  IF N = 0 THEN DBMS_OUTPUT.PUT_LINE('[원복 대상 없음] 보관 표에 원문 없음'); END IF;
END;
/
SELECT OBJECT_NAME, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{NAME}' AND OBJECT_TYPE = 'PROCEDURE';
""", encoding='utf-8')
print('ok', OUT, A_LC, T_LC, 'gen', now)
