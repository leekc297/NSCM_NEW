# -*- coding: utf-8 -*-
"""클라우드 이관 패키지 생성 · PR_SCP_ANL_PSI_PRODUCTION [E20261210-ONHANDGT][E20261210-DS2], PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF [E20261210-FGCDEL][E20261210-DS2]
클라우드 자기 원문(ALL_SOURCE)에서 20_patchdef.py 의 치환만 적용(건수가 기대와 다르면 바꾸지 않고 -20011, 표식 있으면 건너뜀, 컴파일 오류면 원문 복원 뒤 -20012).
FRESH-GATE: 사내 현재 원문을 다시 읽어 ASIS(적용 전) 또는 TOBE(적용 뒤)와 같을 때만 생성. 사내 적용도 이 10_PATCH.sql 로 함.
  python 21_build_cloud_pkg.py"""
import sys, os, pathlib, datetime, importlib.util
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('pd', str(HERE / '20_patchdef.py')); pd = importlib.util.module_from_spec(spec); spec.loader.exec_module(pd)
PKG = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP_PSIPROD_FGCUTOFF_PERF_CLOUD_20261210')
ADB = PKG / 'A_DB'; ADB.mkdir(parents=True, exist_ok=True)
ZB = 'ZB_SCP_PSIPROD_FGC_20261210'
NAMES = ['PR_SCP_ANL_PSI_PRODUCTION', 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF']
t, c = P.connect()
info = {}
for n in NAMES:
    asis = (HERE / (n + '.ASIS.sql')).read_text(encoding='utf-8', newline='') if False else open(HERE / (n + '.ASIS.sql'), encoding='utf-8', newline='').read()
    tobe = open(HERE / (n + '.TOBE.sql'), encoding='utf-8', newline='').read()
    assert pd.apply(n, asis) == tobe, n + ' TOBE 파일이 치환 결과와 다름'
    c.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=n)
    ddl = c.fetchone()[0]
    c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=n)
    now = ''.join(r[0] or '' for r in c.fetchall())
    st = 'ASIS' if now == asis else 'TOBE' if now == tobe else None
    assert st, 'FRESH-GATE 실패: 사내 현재 원문이 ASIS, TOBE 어느 쪽과도 다름 ' + n
    c.execute("SELECT COUNT(*), SUM(ORA_HASH(TEXT)), SUM(LENGTH(TEXT)) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE'", n=n)
    cur = c.fetchone()
    info[n] = dict(ddl=ddl, state=st, cur=cur, asis_lines=asis.count('\n') + (0 if asis.endswith('\n') else 1), tobe_lines=tobe.count('\n') + (0 if tobe.endswith('\n') else 1))
fetched = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
for n in NAMES: print(n, info[n])


def ql(s):
    assert '\t' not in s and '\r' not in s
    for d in '~#^!@':
        if d + "'" not in s:
            return f"q'{d}{s}{d}'"
    raise AssertionError('q-quote 구분자 없음')


COMMON = """SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 240
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
STAMP = ''.join(f"-- SOURCE-FRESH: SCM_MGR.{n} PROCEDURE LAST_DDL={info[n]['ddl']} FETCHED={fetched} DB=ZIOUI1\n" for n in NAMES)
IN_NAMES = ", ".join(f"'{n}'" for n in NAMES)
MARK = {n: pd.MARK[n] for n in NAMES}
GT_COLS = ['DIVISION_ID', 'PLAN_START_YYYYMMDD', 'PLAN_TYPE', 'SEQ', 'OPERATION_GROUP', 'SITE_ID', 'ITEM_ID', 'YYYYMMDD', 'STOCK_TYPE', 'PSI_BOH_QTY', 'PSI_EOH_QTY', 'ORIGIN_DIVISION_ID', 'ELECTRODE_TYPE']
GT_DDL = open(HERE / '18_GT_PSIP_ONHAND.sql', encoding='utf-8').read().split('\n\nGRANT')[0].strip()
assert "'" not in GT_DDL

pre = f"""-- 적용 전 확인. 조회만 함
{COMMON}
PROMPT === 1. 접속 DB
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
PROMPT === 2. 지금 두 프로시저를 실행 중인 세션 (0행일 때 적용)
SELECT S.INST_ID, S.SID, S.MODULE, S.LAST_CALL_ET FROM GV$SESSION S
 WHERE S.STATUS = 'ACTIVE' AND S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME IN ({IN_NAMES}, 'PR_SCP_ANL_CREATE_DATA', 'PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_OPTRUN'));
PROMPT === 3. 임시 테이블 GT_PSIP_ONHAND (적용 전 0행이면 05_CREATE_GT.sql 이 만듦. 있으면 칸 13개)
SELECT COLUMN_ID, COLUMN_NAME, DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_PSIP_ONHAND' ORDER BY COLUMN_ID;
PROMPT === 4. 대상 프로시저 상태 (VALID, APPLIED_YN = N 이면 적용 대상)
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND (S.TEXT LIKE '%[E20261210-ONHANDGT]%' OR S.TEXT LIKE '%[E20261210-FGCDEL]%')), 'N') AS APPLIED_YN
     , (SELECT COUNT(*) || ' / ' || SUM(ORA_HASH(S.TEXT)) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PROCEDURE') AS LINES_HASH
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME IN ({IN_NAMES})
 ORDER BY 1;
PROMPT === 5. 사내 적용 전 원문 줄 수 (참고): PR_SCP_ANL_PSI_PRODUCTION {info['PR_SCP_ANL_PSI_PRODUCTION']['asis_lines']}줄, PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF {info['PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF']['asis_lines']}줄
"""

chk = f"""-- FG_CUTOFF 삭제 조건 확인. 조회만 함. SCP_ANL_SHIPMENT_PLAN_FG_C 전체(사내 1억 3천만 행)를 읽음
-- 10_PATCH 는 삭제 문장에 VERSION_NO = 'SP_W_' || 계획 시작일 조건을 더함. 아래 MISMATCH_CNT 가 0 이어야 삭제 대상 행이 바뀌지 않음
{COMMON}
SELECT COUNT(*) AS TOTAL_CNT
     , SUM(CASE WHEN VERSION_NO = 'SP_W_' || PLAN_START_YYYYMMDD THEN 0 ELSE 1 END) AS MISMATCH_CNT
     , MIN(CASE WHEN VERSION_NO = 'SP_W_' || PLAN_START_YYYYMMDD THEN NULL ELSE DIVISION_ID || '|' || VERSION_NO || '|' || PLAN_START_YYYYMMDD END) AS MISMATCH_SAMPLE
  FROM SCP_ANL_SHIPMENT_PLAN_FG_C;
"""

gt = f"""-- 임시 테이블 GT_PSIP_ONHAND 생성(없을 때만) + 조회 권한(다른 GT_PSIP_* 와 같은 RL_SCM_SEL)
{COMMON}
DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_PSIP_ONHAND';
  IF N = 0 THEN
    EXECUTE IMMEDIATE '{GT_DDL.replace(chr(10), ' ')}';
    DBMS_OUTPUT.PUT_LINE('[생성] GT_PSIP_ONHAND');
  ELSE
    DBMS_OUTPUT.PUT_LINE('[건너뜀] GT_PSIP_ONHAND 있음');
  END IF;
  BEGIN
    EXECUTE IMMEDIATE 'GRANT SELECT ON SCM_MGR.GT_PSIP_ONHAND TO RL_SCM_SEL';
    DBMS_OUTPUT.PUT_LINE('[권한] RL_SCM_SEL SELECT');
  EXCEPTION
    WHEN OTHERS THEN
      IF SQLCODE NOT IN (-1917, -1919) THEN RAISE; END IF;
      DBMS_OUTPUT.PUT_LINE('[권한 건너뜀] RL_SCM_SEL 없음');
  END;
END;
/
SELECT COUNT(*) AS COL_CNT FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_PSIP_ONHAND'
   AND COLUMN_NAME IN ({", ".join("'" + x + "'" for x in GT_COLS)});
"""


def patch_block(n):
    steps = []
    for old, new, k in pd.REPL[n]:
        steps.append(f"  STEP({ql(old)}, {ql(new)}, {k});")
    gtcheck = ''
    if n == 'PR_SCP_ANL_PSI_PRODUCTION':
        gtcheck = f"""  SELECT COUNT(*) INTO N FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_PSIP_ONHAND'
     AND COLUMN_NAME IN ({", ".join("'" + x + "'" for x in GT_COLS)});
  IF N <> 13 THEN
    RAISE_APPLICATION_ERROR(-20011, '[중지] GT_PSIP_ONHAND 칸 ' || N || '개, 기대 13개. 05_CREATE_GT.sql 먼저 실행. 바꾼 것 없음');
  END IF;
"""
    return f"""DECLARE
  P    CONSTANT VARCHAR2(128) := '{n}';
  MARK CONSTANT VARCHAR2(100) := '{MARK[n]}';
  SRC  CLOB;
  ORG  CLOB;
  N    NUMBER;
  E    NUMBER := 0;
  PROCEDURE W(S VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(S); END;
  PROCEDURE STEP(O VARCHAR2, X VARCHAR2, K NUMBER) IS
    J NUMBER := 1;
    C NUMBER := 0;
  BEGIN
    LOOP
      J := DBMS_LOB.INSTR(SRC, O, J);
      EXIT WHEN NVL(J, 0) = 0;
      C := C + 1; J := J + LENGTH(O);
    END LOOP;
    IF C <> K THEN
      RAISE_APPLICATION_ERROR(-20011, '[중지] ' || P || ' 바꿀 곳 ' || C || '건, 기대 ' || K || '건 (' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 60) || '). 바꾼 것 없음. 15_DIFF_SOURCE.sql 결과 회신');
    END IF;
    SRC := REPLACE(SRC, O, X);
  END;
BEGIN
  DBMS_LOB.CREATETEMPORARY(SRC, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = P ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(SRC, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(SRC) = 0 THEN
    RAISE_APPLICATION_ERROR(-20011, '[중지] ' || P || ' 원문 없음');
  END IF;
  IF DBMS_LOB.INSTR(SRC, MARK) > 0 THEN
    W('[건너뜀] ' || P || ' 이미 적용됨');
    RETURN;
  END IF;
{gtcheck}  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  DBMS_LOB.COPY(ORG, SRC, DBMS_LOB.GETLENGTH(SRC));
{chr(10).join(steps)}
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
    RAISE_APPLICATION_ERROR(-20012, '[중지] ' || P || ' 컴파일 오류, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = P;
  W(P || ' 컴파일 오류 ' || E || '건');
END;
/
"""


patch = f"""{STAMP}-- 속도 개선 치환 {MARK['PR_SCP_ANL_PSI_PRODUCTION']} {MARK['PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF']} {pd.M3}
-- 자기 원문에서 정해진 문자열만 바꿈. 건수가 기대와 다르면 아무것도 바꾸지 않고 멈춤(-20011). 이미 적용했으면 건너뜀. 컴파일 오류면 원문 복원(-20012)
-- 적용 전 원문은 {ZB} 에 보관(99_ROLLBACK.sql 이 씀)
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

PROMPT === PR_SCP_ANL_PSI_PRODUCTION
{patch_block('PR_SCP_ANL_PSI_PRODUCTION')}
PROMPT === PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF
{patch_block('PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF')}"""

diff = f"""-- 10_PATCH 가 '바꿀 곳 n건, 기대 m건' 으로 멈췄을 때만 실행. 바꿀 곳이 들어 있는 줄과 줄 수, 해시. 조회만 함
{COMMON}
SELECT NAME, COUNT(*) AS LINES, SUM(ORA_HASH(TEXT)) AS HASH_SUM FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME IN ({IN_NAMES}) AND TYPE = 'PROCEDURE' GROUP BY NAME ORDER BY NAME;
SELECT NAME, LINE, TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME IN ({IN_NAMES}) AND TYPE = 'PROCEDURE'
   AND (TEXT LIKE '%SCP_OPT_PLANT_ONHAND_V%' OR TEXT LIKE '%DELETE FROM GT_PSIP_DIO3%' OR TEXT LIKE '%4. STOCK%' OR REGEXP_LIKE(TEXT, '^BEGIN')
        OR TEXT LIKE '%PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD%' OR TEXT LIKE '%E20261210%')
 ORDER BY NAME, LINE;
"""


def corp_line(n):
    return f"{info[n]['tobe_lines']}"


verify = f"""-- 적용 뒤 확인. 조회만 함
{COMMON}
PROMPT === 1. 상태 (VALID, ERR_CNT 0, 표식 수 PSI_PRODUCTION ONHANDGT 9 + DS2 1, FG_CUTOFF FGCDEL 1 + DS2 1)
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME) AS ERR_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PROCEDURE' AND (INSTR(S.TEXT, '[E20261210-ONHANDGT]') > 0 OR INSTR(S.TEXT, '[E20261210-FGCDEL]') > 0)) AS MARK_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PROCEDURE' AND INSTR(S.TEXT, '[E20261210-DS2]') > 0) AS DS2_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PROCEDURE') AS LINES
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME IN ({IN_NAMES})
 ORDER BY 1;
PROMPT === 2. 사내 적용본 줄 수 (참고, 클라우드 원문이 사내와 같았다면 위 LINES 와 같음): PR_SCP_ANL_PSI_PRODUCTION {corp_line('PR_SCP_ANL_PSI_PRODUCTION')}줄, PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF {corp_line('PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF')}줄
PROMPT === 3. 부르는 객체 중 INVALID (0행이어야 함)
SELECT D.OWNER, D.NAME, D.TYPE
  FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
 WHERE D.REFERENCED_OWNER = 'SCM_MGR' AND O.STATUS <> 'VALID' AND D.REFERENCED_NAME IN ({IN_NAMES});
PROMPT === 4. GT_PSIP_ONHAND 칸 수 (13)
SELECT COUNT(*) AS COL_CNT FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'GT_PSIP_ONHAND';
PROMPT === 5. 보관한 원문 (2행)
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{ZB} ORDER BY 1;
"""

rollback = f"""-- 보관 표 {ZB} 의 원문으로 두 프로시저를 되돌림. GT_PSIP_ONHAND 는 남김(되돌린 원문은 쓰지 않음)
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
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME IN (SELECT OBJ_NAME FROM SCM_MGR.{ZB}) ORDER BY 1;
"""

for fn, body in [('00_PRECHECK.sql', pre), ('01_CHECK_FGC_VERSION.sql', chk), ('05_CREATE_GT.sql', gt), ('10_PATCH.sql', patch),
                 ('15_DIFF_SOURCE.sql', diff), ('90_VERIFY.sql', verify), ('99_ROLLBACK.sql', rollback)]:
    assert '\t' not in body and '&' not in body
    (ADB / fn).write_text(body, encoding='utf-8', newline='\n')
    print('WROTE', fn, len(body.split('\n')), 'lines', flush=True)
print('FETCHED', fetched)
