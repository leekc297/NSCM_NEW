# -*- coding: utf-8 -*-
"""클라우드 이관 패키지 생성 · SSP 출하계획 CUTOFF 속도 개선 2건 (2026-12-03)
형식 = SSP_BATCH_FIX6_CLOUD_20261130 과 같음: 클라우드 자기 원문(ALL_SOURCE)에서 바꿀 곳만 치환해 CREATE OR REPLACE.
바꿀 곳(09_apply_tuning.py 의 PLAN)이 원문에 정확히 1건이 아니면 아무것도 바꾸지 않고 멈춤.
  python 11_build_cloud_pkg.py
FRESH-GATE: 사내 DB 원문(ALL_SOURCE)을 지금 다시 읽어 09 TOBE 파일과 같을 때만 생성. 파이썬으로 ASIS 에 같은 치환을 해 TOBE 와 같아지는지도 확인.
"""
import sys, pathlib, datetime, importlib.util
HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('m09', HERE / '09_apply_tuning.py')
m09 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m09)

PKG = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP_CUTOFF_PERF_CLOUD_20261203')
ADB = PKG / 'A_DB'
ADB.mkdir(parents=True, exist_ok=True)
ZB = 'ZB_SSP_CUTOFF_PERF_20261203'
MARK = m09.HIST.rstrip()          # ' * 2026.12.03   ZIONEX       속도 개선 :'
NAMES = [m09.MAIN, m09.SUB]
HISTLINE = {m09.MAIN: m09.MAIN_HIST.rstrip('\n'), m09.SUB: m09.SUB_HIST.rstrip('\n')}

# ---- FRESH-GATE + 기대 결과 확인 (사내 ZIOUI1)
c = m09.connect()
cur = c.cursor()
fresh = {}
for n in NAMES:
    meta, now = m09.fetch(cur, n)
    tobe = m09.path(n, 'TOBE').read_text(encoding='utf-8')
    asis = m09.path(n, 'ASIS').read_text(encoding='utf-8')
    assert now == tobe, f'FRESH-GATE 실패 {n}: 사내 현재 원문이 09 TOBE 와 다름'
    assert m09.transform(n, asis) == tobe
    fresh[n] = (meta[0], len(tobe.split('\n')), len(tobe))
fetched = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')


def ql(s):
    """PL/SQL q-quote 리터럴. 탭 금지(클라우드 실행 경로에서 탭이 바뀐 사고), 구분자 문자가 본문에 없을 것"""
    assert '\t' not in s and '\r' not in s
    for d in '~#^!@':
        if d + "'" not in s:
            return f"q'{d}{s}{d}'"
    raise AssertionError('q-quote 구분자 없음')


# 치환 조각 바이트 한계(DBMS_LOB.INSTR 패턴 32767바이트) 확인
for n in NAMES:
    for old, new in m09.PLAN[n]:
        assert len(old.encode('utf-8')) < 30000 and len(new.encode('utf-8')) < 30000

IN_LIST = ',\n'.join(f"           '{n}'" for n in NAMES)
COMMON = """SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
STAMP = ''.join(f"-- SOURCE-FRESH: SCM_MGR.{n} PROCEDURE LAST_DDL={fresh[n][0]} FETCHED={fetched} DB=ZIOUI1\n" for n in NAMES)

# ---------------------------------------------------------------- 00_PRECHECK
pre = f"""-- SSP 출하계획 CUTOFF 속도 개선 적용 전 확인. 조회만 함
{COMMON}
PROMPT === 1. 접속 DB
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
PROMPT === 2. 실행 중인 SSP 잡 (0행일 때 적용)
SELECT JOB_NAME, ELAPSED_TIME FROM ALL_SCHEDULER_RUNNING_JOBS WHERE JOB_NAME LIKE 'JOB_PR_%SSP%' OR JOB_NAME LIKE 'JOB_PR_DM_SSP%';
PROMPT === 3. SCM_DNM_STOCK_V.ORG_CUTOFF_DATE 열 (1행이어야 함. 0행이면 뷰를 먼저 맞춰야 하고 10_PATCH 는 멈춤)
SELECT OWNER, TABLE_NAME, COLUMN_NAME, DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'SCM_DNM_STOCK_V' AND COLUMN_NAME = 'ORG_CUTOFF_DATE';
PROMPT === 4. 대상 프로시저 2개 상태 (VALID, APPLIED_YN = N 이면 적용 대상)
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TEXT LIKE '{MARK}%'), 'N') AS APPLIED_YN
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE'
   AND O.OBJECT_NAME IN (
{IN_LIST})
 ORDER BY 1;
"""

# ---------------------------------------------------------------- 10_PATCH
calls = []
for n in NAMES:
    for old, new in m09.PLAN[n]:
        calls.append(f"  A('{n}', 1, {ql(old + chr(10))}, {ql(new + chr(10))});")
    calls.append(f"  H('{n}', {ql(HISTLINE[n])});")
patch = f"""{STAMP}-- SSP 출하계획 CUTOFF 속도 개선(프로시저 2개). 바꿀 곳을 먼저 전부 확인하고, 하나라도 맞지 않으면 아무것도 바꾸지 않고 멈춤. 이미 적용한 프로시저는 건너뜀
-- 1) {m09.MAIN} : ERP 재고 확인(SCM_DNM_STOCK_V) ORG_CUTOFF_DATE 조건 + 1건 확인
-- 2) {m09.SUB} : WH_STOCK, BALANCE 스칼라 서브쿼리 -> 누계(분석함수), 사전 합계 외부조인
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
  TYPE T_C IS TABLE OF CLOB INDEX BY VARCHAR2(128);
  TYPE T_S IS TABLE OF VARCHAR2(4000) INDEX BY VARCHAR2(128);
  SRC T_C; ORG T_C; STATE T_S;
  V   VARCHAR2(128);
  BAD NUMBER := 0;
  E   NUMBER := 0;
  N   NUMBER;
  MARK CONSTANT VARCHAR2(200) := {ql(MARK)};

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE LD(P VARCHAR2) IS
    C CLOB;
  BEGIN
    IF SRC.EXISTS(P) THEN RETURN; END IF;
    DBMS_LOB.CREATETEMPORARY(C, TRUE);
    FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = P ORDER BY LINE) LOOP
      DBMS_LOB.WRITEAPPEND(C, LENGTH(R.TEXT), R.TEXT);
    END LOOP;
    SRC(P) := C; STATE(P) := 'NEW';
    DBMS_LOB.CREATETEMPORARY(C, TRUE);
    IF DBMS_LOB.GETLENGTH(SRC(P)) > 0 THEN
      DBMS_LOB.COPY(C, SRC(P), DBMS_LOB.GETLENGTH(SRC(P)));
    END IF;
    ORG(P) := C;
    IF DBMS_LOB.GETLENGTH(SRC(P)) = 0 THEN
      STATE(P) := 'BAD'; BAD := BAD + 1; W('[중지] ' || P || ' 원문 없음');
    ELSIF DBMS_LOB.INSTR(SRC(P), MARK) > 0 THEN
      STATE(P) := 'DONE'; W('[건너뜀] ' || P || ' 이미 적용됨');
    END IF;
  END;

  PROCEDURE A(P VARCHAR2, P_CNT NUMBER, P_OLD VARCHAR2, P_NEW VARCHAR2) IS
    O VARCHAR2(32767) := REPLACE(P_OLD, CHR(13)); X VARCHAR2(32767) := REPLACE(P_NEW, CHR(13)); K NUMBER := 0; I NUMBER := 1;
  BEGIN
    LD(P);
    IF STATE(P) <> 'NEW' THEN RETURN; END IF;
    LOOP
      I := DBMS_LOB.INSTR(SRC(P), O, I);
      EXIT WHEN NVL(I, 0) = 0;
      K := K + 1; I := I + LENGTH(O);
    END LOOP;
    IF K <> P_CNT THEN
      STATE(P) := 'BAD'; BAD := BAD + 1; W('[중지] ' || P || ' 바꿀 곳 ' || K || '건, 기대 ' || P_CNT || '건: ' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 80));
    ELSE
      SRC(P) := REPLACE(SRC(P), O, X);
    END IF;
  END;

  PROCEDURE H(P VARCHAR2, P_LINE VARCHAR2) IS
    I NUMBER; L NUMBER;
  BEGIN
    IF STATE(P) <> 'NEW' THEN RETURN; END IF;
    I := DBMS_LOB.INSTR(SRC(P), '*/');
    L := DBMS_LOB.INSTR(SRC(P), CHR(10), 1, REGEXP_COUNT(DBMS_LOB.SUBSTR(SRC(P), I - 1, 1), CHR(10)));
    SRC(P) := SUBSTR(SRC(P), 1, L) || P_LINE || CHR(10) || SUBSTR(SRC(P), L + 1);
  END;
BEGIN
  /* 1) 의 ORG_CUTOFF_DATE 조건은 뷰에 이 열이 있어야 컴파일됨 */
  SELECT COUNT(*) INTO N FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'SCM_DNM_STOCK_V' AND COLUMN_NAME = 'ORG_CUTOFF_DATE';
  IF N = 0 THEN
    BAD := BAD + 1; W('[중지] SCM_DNM_STOCK_V 에 ORG_CUTOFF_DATE 열 없음');
  END IF;

{chr(10).join(calls)}

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 프로시저 0개. 위 [중지] 줄을 회신');
  END IF;

  V := SRC.FIRST;
  WHILE V IS NOT NULL LOOP
    IF STATE(V) = 'NEW' THEN
      INSERT INTO SCM_MGR.{ZB} (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
      SELECT V, (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = V), SYSDATE, ORG(V)
        FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.{ZB} B WHERE B.OBJ_NAME = V);
      COMMIT;
      BEGIN
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC(V);
        W('[적용] ' || V);
      EXCEPTION
        WHEN OTHERS THEN
          IF SQLCODE <> -24344 THEN RAISE; END IF;
          /* 컴파일 오류: 원문으로 되돌림 */
          EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG(V);
          E := E + 1;
          W('[컴파일 오류, 원문 복원] ' || V);
      END;
    END IF;
    V := SRC.NEXT(V);
  END LOOP;

  FOR R IN (SELECT DISTINCT D.NAME, D.TYPE FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
             WHERE D.OWNER = 'SCM_MGR' AND D.REFERENCED_OWNER = 'SCM_MGR' AND O.STATUS <> 'VALID' AND D.TYPE IN ('PACKAGE BODY', 'PROCEDURE') AND D.REFERENCED_NAME IN (
{IN_LIST})) LOOP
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
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 해당 프로시저는 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME IN (
{IN_LIST});
  W('컴파일 오류 ' || E || '건');
END;
/
"""

# ---------------------------------------------------------------- 90_VERIFY
exp = '\nUNION ALL\n'.join(f"SELECT '{n}' AS OBJECT_NAME, {fresh[n][1]} AS CORP_LINES, {fresh[n][2]} AS CORP_CHARS FROM DUAL" for n in NAMES)
verify = f"""-- 적용 뒤 확인. 조회만 함
{COMMON}
PROMPT === 1. 상태 (2행, VALID, 오류 0, 적용 표시 Y 여야 함. LINES_CHARS 가 사내 적용본 CORP_ 와 같으면 원문 전체가 사내와 같음)
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME) AS ERR_CNT
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TEXT LIKE '{MARK}%'), 'N') AS APPLIED_YN
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(S.TEXT)) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME) AS LINES_CHARS
     , X.CORP_LINES || ' / ' || X.CORP_CHARS AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
  JOIN ({exp}) X ON X.OBJECT_NAME = O.OBJECT_NAME
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE'
 ORDER BY 1;
PROMPT === 2. 부르는 객체 중 INVALID (0행이어야 함)
SELECT D.OWNER, D.NAME, D.TYPE
  FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
 WHERE D.REFERENCED_OWNER = 'SCM_MGR' AND O.STATUS <> 'VALID'
   AND D.REFERENCED_NAME IN (
{IN_LIST});
PROMPT === 3. 보관한 원문 (적용한 프로시저 수만큼)
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{ZB} ORDER BY 1;
"""

# ---------------------------------------------------------------- 99_ROLLBACK
rollback = f"""-- 보관 표 {ZB} 의 원문으로 되돌림
{COMMON}
DECLARE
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
SELECT OBJECT_NAME, STATUS FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME IN (SELECT OBJ_NAME FROM SCM_MGR.{ZB});
"""

for fn, body in [('00_PRECHECK.sql', pre), ('10_PATCH.sql', patch), ('90_VERIFY.sql', verify), ('99_ROLLBACK.sql', rollback)]:
    assert '\t' not in body
    (ADB / fn).write_text(body, encoding='utf-8', newline='\n')
    print('WROTE', ADB / fn, len(body.split('\n')), 'lines', flush=True)
print('FRESH', fresh, 'FETCHED', fetched)
