# -*- coding: utf-8 -*-
"""전환 차이 6종 패치 SQL 생성(SQL*Plus). 사내와 클라우드가 같은 파일을 씀."""
import os, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fix6_build as B
import vt

# 2026-12-03 VMO 20261202234731_SELF_2: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()(NSCM = 종전 값). import 실패 = 종전 계산
import os as _vc_os, sys as _vc_sys
_HARNESS_DIR = _vc_os.path.join(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__)))), 'Harness')
try:
    if _HARNESS_DIR not in _vc_sys.path:
        _vc_sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    ROOT = _vc.project_root()
    TOOLS = _vc.tools_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
    TOOLS = _vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__))))
OUT = os.path.join(ROOT, '_artifacts', '_deploy_packages', 'SSP_BATCH_FIX6_CLOUD_20261130', 'A_DB')
os.makedirs(OUT, exist_ok=True)
BK = 'ZB_SSP_FIX6_20261130'
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
names = list(B.CH)
cx, c = vt.db()
stamp = []
for n in names:
    c.execute("select to_char(last_ddl,'YYYY-MM-DD HH24:MI:SS') from scm_mgr.ZB_SSP_FIX6_20261130 where obj_name=:1", [n])
    stamp.append('-- SOURCE-FRESH: SCM_MGR.%s PROCEDURE LAST_DDL=%s FETCHED=%s DB=ZIOUI1' % (n, c.fetchone()[0], now))


def lit(s):
    for a, z in (('~', '~'), ('^', '^'), ('!', '!')):
        if a not in s:
            return "q'%s%s%s'" % (a, s, z)
    raise SystemExit('literal')


adds = []
for n in names:
    src = open(os.path.join(B.D, 'before', n + '.sql'), encoding='utf8', newline='').read()
    _, after = B.build(n)
    hist, pairs = B.CH[n]
    for a, r, k in pairs:
        if a == '@@CUTOFF@@':
            i = after.index('        FOR CUR_NOBOD IN ('); j = after.index('        END LOOP;\n\n', i) + len('        END LOOP;\n\n')
            h = after.rfind('        /*', 0, i)
            a = '        INSERT\n          INTO SSP_ANL_SHIP_PLAN_C\n'
            r, k = after[h:j] + a, 1
        elif hasattr(a, 'sub'):
            m = a.search(src); a, r = m.group(0), a.sub(r, m.group(0))
        assert src.count(a) == k, (n, src.count(a), a)
        adds.append("  A('%s', %d, %s, %s);" % (n, k, lit(a), lit(r)))
    adds.append("  H('%s', %s);" % (n, lit((B.HIST % hist).rstrip('\n'))))

HEAD = """SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
INL = ',\n           '.join("'%s'" % n for n in names)

patch = '\n'.join(stamp) + "\n-- SSP 배치 전환 차이 6종(프로시저 %d개). 10개를 먼저 전부 확인하고, 하나라도 맞지 않으면 아무것도 바꾸지 않고 멈춤. 이미 적용한 프로시저는 건너뜀\n" % len(names) + HEAD + """
DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '%(BK)s';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.%(BK)s (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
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
  MARK CONSTANT VARCHAR2(30) := ' * 2026.11.30   ZIONEX       ';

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
%(ADDS)s

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 프로시저 0개. 위 [중지] 줄을 회신');
  END IF;

  V := SRC.FIRST;
  WHILE V IS NOT NULL LOOP
    IF STATE(V) = 'NEW' THEN
      INSERT INTO SCM_MGR.%(BK)s (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
      SELECT V, (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = V), SYSDATE, ORG(V)
        FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.%(BK)s B WHERE B.OBJ_NAME = V);
      COMMIT;
      BEGIN
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC(V);
      EXCEPTION
        WHEN OTHERS THEN
          IF SQLCODE <> -24344 THEN RAISE; END IF;
      END;
      W('[적용] ' || V);
    END IF;
    V := SRC.NEXT(V);
  END LOOP;

  FOR R IN (SELECT DISTINCT D.NAME, D.TYPE FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
             WHERE D.OWNER = 'SCM_MGR' AND D.REFERENCED_OWNER = 'SCM_MGR' AND O.STATUS <> 'VALID' AND D.TYPE IN ('PACKAGE BODY', 'PROCEDURE') AND D.REFERENCED_NAME IN (
           %(INL)s)) LOOP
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

  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME IN (
           %(INL)s);
  W('컴파일 오류 ' || E || '건');
END;
/
""" % dict(BK=BK, ADDS='\n'.join(adds), INL=INL)

verify = HEAD + """
PROMPT === 1. 상태 (10행, VALID, 오류 0, 적용 표시 Y 여야 함)
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME) AS ERR_CNT
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TEXT LIKE ' * 2026.11.30   ZIONEX       %%'), 'N') AS APPLIED_YN
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(S.TEXT)) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME) AS LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE'
   AND O.OBJECT_NAME IN (
           %s)
 ORDER BY 1;
PROMPT === 2. 부르는 객체 중 INVALID (0행이어야 함)
SELECT D.OWNER, D.NAME, D.TYPE
  FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
 WHERE D.REFERENCED_OWNER = 'SCM_MGR' AND O.STATUS <> 'VALID'
   AND D.REFERENCED_NAME IN (
           %s);
PROMPT === 3. 이미 '/' 로 저장된 행 (건수)
SELECT 'SCM_MST_PLAN_DETAIL.PLAN_ID' AS ITEM, COUNT(*) AS CNT FROM SCM_MST_PLAN_DETAIL WHERE PLAN_ID = '/'
UNION ALL
SELECT 'SSP_ANL_SHIP_PLAN_C.BOD_ID', COUNT(*) FROM SSP_ANL_SHIP_PLAN_C WHERE BOD_ID = '/';
""" % (INL, INL)

pre = HEAD + """
PROMPT === 1. 접속 DB
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
PROMPT === 2. 실행 중인 SSP 잡 (0행일 때 적용)
SELECT JOB_NAME, ELAPSED_TIME FROM ALL_SCHEDULER_RUNNING_JOBS WHERE JOB_NAME LIKE 'JOB_PR_%%SSP%%' OR JOB_NAME LIKE 'JOB_PR_DM_SSP%%';
PROMPT === 3. 적용하면 CUTOFF 가 멈추는 출하요청: BOD 뷰에 없는 오늘 이후 요청 (0행이어야 함. 행이 있으면 BOD 등록 뒤 적용)
SELECT R.DIVISION_ID, R.PLANT_SITE_ID, R.SCM_SITE_ID, R.BOD_ID, COUNT(*) AS CNT, MIN(R.YYYYMMDD) AS MIN_YMD, MAX(R.YYYYMMDD) AS MAX_YMD
  FROM DM_PLN_SHIPMENT_REQ R
 WHERE R.MEASURE = 'SHIP_REQ' AND R.YYYYMMDD >= TO_CHAR(SYSDATE - 1, 'YYYYMMDD') AND R.DIVISION_ID IN ('81', '82')
   AND NOT EXISTS (SELECT 1 FROM SCP_MST_BOD_N_V B WHERE B.DIVISION_ID = R.DIVISION_ID AND B.FROM_SITE = R.PLANT_SITE_ID AND B.BOD_ID = R.BOD_ID)
 GROUP BY R.DIVISION_ID, R.PLANT_SITE_ID, R.SCM_SITE_ID, R.BOD_ID
 ORDER BY 1, 2, 3;
PROMPT === 4. 적용하면 CUTOFF 가 멈추는 확정: BOD_ID 빈 값인 오늘 이후 확정 (0행이어야 함)
SELECT C.DIVISION_ID, C.FROM_SITE, COUNT(*) AS CNT, MIN(C.CONFIRM_ID) AS MIN_CONFIRM_ID
  FROM SSP_ANL_SHIP_CONFIRM C
 WHERE C.CHANGE_TYPE = 'C' AND C.YYYYMMDD >= TO_CHAR(SYSDATE - 1, 'YYYYMMDD') AND C.DIVISION_ID IN ('81', '82') AND C.BOD_ID IS NULL
 GROUP BY C.DIVISION_ID, C.FROM_SITE;
PROMPT === 5. 당일 소형(40) 일 계획 (1행 이상이어야 PLAN_40 이 진행됨)
SELECT PLAN_ID, PLAN_NAME FROM SCM_MST_PLAN WHERE DIVISION_ID = '40' AND PLAN_CYCLE = 'DAILY' AND PLAN_NAME = TO_CHAR(SYSDATE, 'YYYYMMDD');
""".replace('%%', '%')

rb = HEAD + """
-- 보관한 원문으로 되돌림
DECLARE
BEGIN
  FOR R IN (SELECT OBJ_NAME, SRC FROM SCM_MGR.%s ORDER BY 1) LOOP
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
SELECT OBJECT_NAME, STATUS FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME IN (SELECT OBJ_NAME FROM SCM_MGR.%s);
""" % (BK, BK)

for f, s in (('00_PRECHECK.sql', pre), ('10_PATCH.sql', patch), ('90_VERIFY.sql', verify), ('99_ROLLBACK.sql', rb)):
    open(os.path.join(OUT, f), 'w', encoding='utf8', newline='\n').write(s)
print('ok', len(adds))
