# -*- coding: utf-8 -*-
"""클라우드 이관 패키지 · PKG_SSP0045 조회 문장 실행 계획 설정 고정 (2026-12-03)
optimizer_adaptive_plans TRUE, optimizer_dynamic_sampling 2 를 P_SSP0045_GET_SHIPMENT_REQUEST 조회 문장 25곳에 OPT_PARAM 힌트로 넣음.
클라우드 자기 원문(ALL_SOURCE)에서 GET 프로시저 구간만 정규식 치환 후 CREATE OR REPLACE. 기준과 다르면 멈춤.
  python -u 28_build_optparam_pkg.py
FRESH-GATE: 사내 DB 원문이 TOBE2 와 같을 때만 생성. 파이썬 재현(CR 제외 TOBE -> TOBE2) 확인.
"""
import sys, re, pathlib, datetime, importlib.util
HERE = pathlib.Path(__file__).resolve().parent
sys.argv = [sys.argv[0], 'none']
spec = importlib.util.spec_from_file_location('m11', HERE / '11_apply_tuning.py')
m11 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m11)
spec2 = importlib.util.spec_from_file_location('m26', HERE / '26_optparam.py')

PKG = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0045_OPTPARAM_CLOUD_20261203')
ADB = PKG / 'A_DB'
ADB.mkdir(parents=True, exist_ok=True)
ZB = 'ZB_SSP0045_OPTP_20261203'
NAME = 'PKG_SSP0045'
TOBE = HERE / 'PKG_SSP0045.BODY.TOBE.sql'
TOBE2 = HERE / 'PKG_SSP0045.BODY.TOBE2.sql'
H = "/*+ OPT_PARAM('optimizer_adaptive_plans' 'true') OPT_PARAM('optimizer_dynamic_sampling' 2) */"
HQ = H.replace("'", "''")
HIST_PREV = " * 2026.12.03   ZIONEX       속도 개선 : P_SSP0045_GET_SHIPMENT_REQUEST Inspection plan(SCM_DNM_PLAN_FROZEN_V) 별도 INSERT, 특성 공정 목록 변수 전달"
HIST_ADD = " * 2026.12.03   ZIONEX       속도 개선 : P_SSP0045_GET_SHIPMENT_REQUEST 조회 문장 25곳에 실행 계획 설정 고정(optimizer_adaptive_plans TRUE, optimizer_dynamic_sampling 2)"
MARK = HIST_ADD[:HIST_ADD.index('조회 문장')]  + '조회 문장'
assert MARK in HIST_ADD

# Oracle 정규식 (CR 제거 뒤 원문 기준). (이름, 패턴, 바꿀 식, 사내 건수, 최소 건수)
RULES = [
    ('INSERT GT', 'INSERT INTO GT_SSP0045_', 'INSERT ' + H + ' INTO GT_SSP0045_', 19, 1),
    ('품목 목록', r'SELECT DISTINCT IA\.ITEM_ID', 'SELECT ' + H + ' DISTINCT IA.ITEM_ID', 1, 1),
    ('계획 버전', r'SELECT (PLAN_START_YYYYMMDD\s+, PLAN_TYPE\s+, PLAN_SEQ\s+INTO)', 'SELECT ' + H + r' \1', 1, 1),
    ('대상 품목 건수', r'SELECT COUNT\(\*\) INTO V_FILTER_CNT', 'SELECT ' + H + ' COUNT(*) INTO V_FILTER_CNT', 1, 1),
    ('특성 공정', r'SELECT COUNT\(\*\)(\s+, MAX\(CASE WHEN RN =  1)', 'SELECT ' + H + r' COUNT(*)\1', 1, 1),
    ('LT DAY', 'UPDATE GT_SSP0045_SHIP_ROW', 'UPDATE ' + H + ' GT_SSP0045_SHIP_ROW', 1, 1),
    ('결과 조회', r"'SELECT P\.DIVISION_ID'", "'SELECT " + HQ + " P.DIVISION_ID'", 1, 1),
]

# ---- 파이썬 재현: TOBE(CR 제외) 에 같은 규칙 -> TOBE2(CR 제외)
t_lf = m11.rd(TOBE).replace('\r', '')
t2_lf = m11.rd(TOBE2).replace('\r', '')
a = t_lf.index('PROCEDURE P_SSP0045_GET_SHIPMENT_REQUEST'); b = t_lf.index('END P_SSP0045_GET_SHIPMENT_REQUEST;')
body = t_lf[a:b]
for name, pat, rep, corp_n, _ in RULES:
    pyp = pat.replace(r'\s', r'\s')
    n = len(re.findall(pyp, body)); assert n == corp_n, (name, n)
    body = re.sub(pyp, lambda mo, r=rep: mo.expand(r), body)
x = t_lf[:a] + body + t_lf[b:]
assert x.count(HIST_PREV + '\n') == 1
x = x.replace(HIST_PREV + '\n', HIST_PREV + '\n' + HIST_ADD + '\n')
assert x == t2_lf, '재현 결과 != TOBE2 (CR 제외)'

# ---- FRESH-GATE (사내 ZIOUI1)
c, cur = m11.conn()
assert m11.db_src(cur) == m11.rd(TOBE2), 'FRESH-GATE 실패: 사내 현재 원문이 TOBE2 와 다름'
last_ddl, _ = m11.ddl_time(cur)
fetched = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
corp_lines = t2_lf.count('\n') + (0 if t2_lf.endswith('\n') else 1)
corp_chars = len(t2_lf)


def ql(v):
    assert '\t' not in v and '\r' not in v
    for d in '~#^!@':
        if d + "'" not in v:
            return f"q'{d}{v}{d}'"
    raise AssertionError('q-quote 구분자 없음')


COMMON = """SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
STAMP = f"-- SOURCE-FRESH: SCM_MGR.{NAME} PACKAGE BODY LAST_DDL={last_ddl} FETCHED={fetched} DB=ZIOUI1\n"
HINT_LIKE = "%OPT_PARAM(%optimizer_adaptive_plans%true%"

pre = f"""-- PKG_SSP0045 조회 문장 실행 계획 설정 고정 적용 전 확인. 조회만 함
{COMMON}
PROMPT === 1. 접속 DB, 현재 설정 (클라우드 2026-12-03 회신: optimizer_adaptive_plans FALSE, optimizer_dynamic_sampling 0)
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
WHENEVER SQLERROR CONTINUE
SELECT NAME, VALUE FROM V$PARAMETER WHERE NAME IN ('optimizer_adaptive_plans', 'optimizer_dynamic_sampling') ORDER BY 1;
WHENEVER SQLERROR EXIT FAILURE
PROMPT === 2. 대상 PKG 상태 (2행 VALID. PREV_APPLIED_YN = Y 이어야 함(앞 패키지 SSP0045_PERF_CLOUD_20261203 적용분), APPLIED_YN = N 이면 적용 대상)
SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PACKAGE BODY' AND S.TEXT LIKE {ql(HIST_PREV)} || '%'), 'N') AS PREV_APPLIED_YN
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PACKAGE BODY' AND S.TEXT LIKE {ql(MARK)} || '%'), 'N') AS APPLIED_YN
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '{NAME}' AND O.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY')
 ORDER BY 1;
"""

rules_sql = '\n'.join(f"  R({ql(nm)}, {ql(p)}, {ql(r)}, {cn}, {mn});" for nm, p, r, cn, mn in RULES)
patch = f"""{STAMP}-- PKG_SSP0045 조회 문장 실행 계획 설정 고정(PACKAGE BODY 1개). P_SSP0045_GET_SHIPMENT_REQUEST 안 조회 문장에
--   {H}
-- 를 넣음. 바꿀 곳을 먼저 전부 확인하고, 하나라도 맞지 않으면 아무것도 바꾸지 않고 멈춤. 이미 적용했으면 건너뜀
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함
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
  SRC   CLOB;
  ORG   CLOB;
  BODY  CLOB;
  STATE VARCHAR2(10) := 'NEW';
  BAD   NUMBER := 0;
  E     NUMBER := 0;
  P1    NUMBER;
  P2    NUMBER;
  MARK  CONSTANT VARCHAR2(400) := {ql(MARK)};
  HPREV CONSTANT VARCHAR2(400) := {ql(HIST_PREV)};
  HADD  CONSTANT VARCHAR2(400) := {ql(HIST_ADD)};

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE R(P_NAME VARCHAR2, P_PAT VARCHAR2, P_REP VARCHAR2, P_CORP NUMBER, P_MIN NUMBER) IS
    K NUMBER;
  BEGIN
    IF STATE <> 'NEW' THEN RETURN; END IF;
    K := REGEXP_COUNT(BODY, P_PAT);
    IF K < P_MIN OR (P_MIN = 1 AND P_CORP = 1 AND K <> 1) THEN
      BAD := BAD + 1; W('[중지] ' || P_NAME || ' ' || K || '건, 사내 ' || P_CORP || '건');
    ELSE
      BODY := REGEXP_REPLACE(BODY, P_PAT, P_REP);
      W('[확인] ' || P_NAME || ' ' || K || '곳 (사내 ' || P_CORP || '곳)');
    END IF;
  END;
BEGIN
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR X IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = '{NAME}' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(X.TEXT), X.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, '{NAME} PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));
  IF DBMS_LOB.INSTR(SRC, MARK) > 0 THEN
    STATE := 'DONE'; W('[건너뜀] {NAME} 이미 적용됨');
  ELSE
    P1 := DBMS_LOB.INSTR(SRC, 'PROCEDURE P_SSP0045_GET_SHIPMENT_REQUEST');
    P2 := DBMS_LOB.INSTR(SRC, 'END P_SSP0045_GET_SHIPMENT_REQUEST;');
    IF NVL(P1, 0) = 0 OR NVL(P2, 0) <= P1 THEN
      RAISE_APPLICATION_ERROR(-20996, 'P_SSP0045_GET_SHIPMENT_REQUEST 구간 없음. 바꾼 객체 0개');
    END IF;
    IF DBMS_LOB.INSTR(SRC, HPREV || CHR(10)) = 0 OR DBMS_LOB.INSTR(SRC, HPREV || CHR(10), 1, 2) > 0 THEN
      BAD := BAD + 1; W('[중지] 앞 패키지 이력 줄이 1건이 아님(SSP0045_PERF_CLOUD_20261203 미적용)');
    END IF;
    BODY := SUBSTR(SRC, P1, P2 - P1);
  END IF;

{rules_sql}

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄을 회신');
  END IF;

  IF STATE = 'NEW' THEN
    SRC := SUBSTR(SRC, 1, P1 - 1) || BODY || SUBSTR(SRC, P2);
    SRC := REPLACE(SRC, HPREV || CHR(10), HPREV || CHR(10) || HADD || CHR(10));
    DELETE FROM SCM_MGR.{ZB} WHERE OBJ_NAME = '{NAME}';
    INSERT INTO SCM_MGR.{ZB} (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT '{NAME}', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = '{NAME}'), SYSDATE, ORG
      FROM DUAL;
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] {NAME} PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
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

verify = f"""-- 적용 뒤 확인. 조회만 함
{COMMON}
PROMPT === 1. 상태 (2행 VALID, 오류 0, BODY 적용 표시 Y, HINT_CNT 25(사내 25). LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문(CR 제외)이 사내 적용본과 같음)
SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND S.TEXT LIKE {ql(MARK)} || '%'), 'N') AS APPLIED_YN
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND S.TEXT LIKE '{HINT_LIKE}') AS HINT_CNT
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , CASE O.OBJECT_TYPE WHEN 'PACKAGE BODY' THEN '{corp_lines} / {corp_chars}' END AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '{NAME}' AND O.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY')
 ORDER BY 1;
PROMPT === 2. 보관한 원문 (적용했으면 1행)
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{ZB} ORDER BY 1;
PROMPT === 3. 조회 실행 확인 (CODE 0 이어야 함. 사업부 82, 운영 그룹 A, 오늘부터 55일)
VAR RC1 REFCURSOR
VAR RC2 REFCURSOR
DECLARE
  V_FROM VARCHAR2(8) := TO_CHAR(SYSDATE, 'YYYYMMDD');
  V_TO   VARCHAR2(8) := TO_CHAR(SYSDATE + 55, 'YYYYMMDD');
BEGIN
  PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST('82', 'A', NULL, NULL, V_FROM, V_TO, 'SSP0045', 'Shipment Request', 'verify', 'F', :RC1, :RC2);
END;
/
PRINT RC2
"""

rollback = f"""-- 보관 표 {ZB} 의 원문(이번 적용 직전 본문)으로 되돌림
{COMMON}
DECLARE
  N NUMBER := 0;
BEGIN
  FOR X IN (SELECT OBJ_NAME, SRC FROM SCM_MGR.{ZB} WHERE OBJ_NAME = '{NAME}') LOOP
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || X.SRC;
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
    END;
    N := N + 1;
    DBMS_OUTPUT.PUT_LINE('[원복] ' || X.OBJ_NAME);
  END LOOP;
  IF N = 0 THEN DBMS_OUTPUT.PUT_LINE('[원복 대상 없음] 보관 표에 원문 없음'); END IF;
END;
/
SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{NAME}' AND OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY') ORDER BY 1;
"""

perf_src = (pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0045_PERF_CLOUD_20261203/A_DB/95_PERF_CHECK.sql')).read_text(encoding='utf-8')
old_mark_line = [l for l in perf_src.split('\n') if 'APPLIED_YN FROM ALL_SOURCE' in l]
assert len(old_mark_line) == 1
perf = perf_src.replace('10_PATCH 적용 전 1회, 적용 뒤 1회 실행해 결과 회신', '10_PATCH 적용 전 1회, 적용 뒤 1회 실행해 결과 회신 (SSP0045_OPTPARAM_CLOUD_20261203)')
perf = perf.replace(old_mark_line[0], f"SELECT NVL(MAX('Y'), 'N') AS APPLIED_YN FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '{NAME}' AND TYPE = 'PACKAGE BODY' AND TEXT LIKE {ql(MARK)} || '%';")
assert perf != perf_src

for fn, body in [('00_PRECHECK.sql', pre), ('10_PATCH.sql', patch), ('90_VERIFY.sql', verify), ('95_PERF_CHECK.sql', perf), ('99_ROLLBACK.sql', rollback)]:
    assert '\t' not in body
    (ADB / fn).write_text(body, encoding='utf-8', newline='\n')
    print('WROTE', fn, len(body.split('\n')), 'lines', flush=True)
print('FRESH', last_ddl, 'FETCHED', fetched, 'CORP(CR 제외)', corp_lines, corp_chars)
