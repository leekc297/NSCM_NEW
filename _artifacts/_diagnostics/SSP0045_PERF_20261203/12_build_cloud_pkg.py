# -*- coding: utf-8 -*-
"""클라우드 이관 패키지 생성 · PKG_SSP0045 조회 속도 개선 (2026-12-03)
형식 = SSP_CUTOFF_PERF_CLOUD_20261203 과 같음: 클라우드 자기 원문(ALL_SOURCE)에서 바꿀 곳만 치환해 CREATE OR REPLACE.
바꿀 곳이 원문에 정확히 1건이 아니면 아무것도 바꾸지 않고 멈춤. 원문 CR(CHR(13))은 빼고 비교·치환(사내 원문 CRLF 1998줄 · LF 68줄 혼재).
  python -u 12_build_cloud_pkg.py
FRESH-GATE: 사내 DB 원문을 지금 다시 읽어 11 TOBE 와 같을 때만 생성. 파이썬으로 ASIS 에 같은 치환을 해 TOBE 와 같아지는지(CR 제외) 확인.
"""
import sys, pathlib, datetime, importlib.util
HERE = pathlib.Path(__file__).resolve().parent
sys.argv = [sys.argv[0], 'none']
spec = importlib.util.spec_from_file_location('m11', HERE / '11_apply_tuning.py')
m11 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m11)

PKG = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0045_PERF_CLOUD_20261203')
ADB = PKG / 'A_DB'
ADB.mkdir(parents=True, exist_ok=True)
ZB = 'ZB_SSP0045_PERF_20261203'
NAME = 'PKG_SSP0045'
MARK = ' * 2026.12.03   ZIONEX       속도 개선 : P_SSP0045_GET_SHIPMENT_REQUEST'
assert MARK in m11.HIST_NEW

# ---- 치환 목록 (LF 기준). 11_apply_tuning.build_lf 와 같은 결과가 나와야 함
asis = m11.rd(m11.ASIS)
tobe = m11.rd(m11.TOBE)
a_lf = asis.replace('\r', '')
t_lf = tobe.replace('\r', '')
s = a_lf
b7a = s.index(m11.B7_START)
b7b = s.index(m11.B7_END_MARK, b7a) + len(m11.B7_END_MARK)
B7_OLD = s[b7a:b7b]
built = m11.build_lf(a_lf)
assert built == t_lf, 'build_lf(ASIS) != TOBE (CR 제외)'
# 915행 INSERT 끝 ~ 'LT DAY 삭제' 사이 새 블록 = TOBE 에서 잘라 냄
head = m11.INS_END[:m11.INS_END.index('\n        /* LT DAY 삭제 */')]
assert t_lf.count(head) == 1
ie = t_lf.index(head)
le = t_lf.index('        /* LT DAY 삭제 */\n', ie) + len('        /* LT DAY 삭제 */\n')
INS_NEW = t_lf[ie:le]
PLAN = [(m11.HIST_OLD, m11.HIST_NEW), (m11.DECL_OLD, m11.DECL_NEW), (B7_OLD, m11.B7_REPLACE), (m11.INS_END, INS_NEW)]
x = a_lf
for o, n in PLAN:
    assert x.count(o) == 1, o[:80]
    x = x.replace(o, n)
assert x == t_lf, '치환 목록 적용 결과 != TOBE (CR 제외)'
for o, n in PLAN:
    assert len(o.encode('utf-8')) < 30000 and len(n.encode('utf-8')) < 30000, '치환 조각 30000바이트 초과'

# ---- FRESH-GATE (사내 ZIOUI1)
c, cur = m11.conn()
now_src = m11.db_src(cur)
assert now_src == tobe, 'FRESH-GATE 실패: 사내 현재 원문이 11 TOBE 와 다름'
last_ddl, _ = m11.ddl_time(cur)
fetched = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
corp_lines = t_lf.count('\n') + (0 if t_lf.endswith('\n') else 1)
corp_chars = len(t_lf)


def ql(v):
    """PL/SQL q-quote 리터럴. 탭 금지, 구분자 문자가 본문에 없을 것"""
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

pre = f"""-- PKG_SSP0045 조회 속도 개선 적용 전 확인. 조회만 함
{COMMON}
PROMPT === 1. 접속 DB
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
PROMPT === 2. 대상 PKG 상태 (2행 VALID, APPLIED_YN = N 이면 적용 대상)
SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PACKAGE BODY' AND S.TEXT LIKE '{MARK}%'), 'N') AS APPLIED_YN
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '{NAME}' AND O.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY')
 ORDER BY 1;
PROMPT === 3. 특성 공정 LOOKUP(OPERATION_CHAR) 건수 (10 이하이면 변수 목록 문장, 넘으면 종전 문장으로 실행)
SELECT COUNT(*) AS OPERATION_CHAR_CNT FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE = 'OPERATION_CHAR' AND VALID_YN = 'Y';
"""

calls = '\n'.join(f"  A({ql(o)}, {ql(n)});" for o, n in PLAN)
patch = f"""{STAMP}-- PKG_SSP0045 조회 속도 개선(PACKAGE BODY 1개). 바꿀 곳 4곳을 먼저 전부 확인하고, 하나라도 맞지 않으면 아무것도 바꾸지 않고 멈춤. 이미 적용했으면 건너뜀
-- P_SSP0045_GET_SHIPMENT_REQUEST : GT_SSP0045_SHIP_ROW INSERT 안 '7. Inspection plan'(SCM_DNM_PLAN_FROZEN_V) 분기를 별도 INSERT 로 옮기고
--   특성 공정(LOOKUP OPERATION_CHAR) 목록을 변수 10개 IN 목록으로 넘김. 10개 넘으면 종전 서브쿼리 문장으로 실행
-- 원문의 CR(CHR(13))은 빼고 비교·치환함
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
  STATE VARCHAR2(10) := 'NEW';
  BAD   NUMBER := 0;
  E     NUMBER := 0;
  MARK  CONSTANT VARCHAR2(200) := {ql(MARK)};

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE A(P_OLD VARCHAR2, P_NEW VARCHAR2) IS
    O VARCHAR2(32767) := REPLACE(P_OLD, CHR(13)); X VARCHAR2(32767) := REPLACE(P_NEW, CHR(13)); K NUMBER := 0; I NUMBER := 1;
  BEGIN
    IF STATE <> 'NEW' THEN RETURN; END IF;
    LOOP
      I := DBMS_LOB.INSTR(SRC, O, I);
      EXIT WHEN NVL(I, 0) = 0;
      K := K + 1; I := I + LENGTH(O);
    END LOOP;
    IF K <> 1 THEN
      BAD := BAD + 1; W('[중지] 바꿀 곳 ' || K || '건, 기대 1건: ' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 100));
    ELSE
      SRC := REPLACE(SRC, O, X);
    END IF;
  END;
BEGIN
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = '{NAME}' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, '{NAME} PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));
  IF DBMS_LOB.INSTR(SRC, MARK) > 0 THEN
    STATE := 'DONE'; W('[건너뜀] {NAME} 이미 적용됨');
  END IF;

{calls}

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄을 회신');
  END IF;

  IF STATE = 'NEW' THEN
    INSERT INTO SCM_MGR.{ZB} (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT '{NAME}', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = '{NAME}'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.{ZB} B WHERE B.OBJ_NAME = '{NAME}');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] {NAME} PACKAGE BODY');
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

verify = f"""-- 적용 뒤 확인. 조회만 함
{COMMON}
PROMPT === 1. 상태 (2행 VALID, 오류 0, BODY 적용 표시 Y. BODY 의 LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문(CR 제외)이 사내 적용본과 같음)
SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND S.TEXT LIKE '{MARK}%'), 'N') AS APPLIED_YN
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

rollback = f"""-- 보관 표 {ZB} 의 원문으로 되돌림
{COMMON}
DECLARE
  N NUMBER := 0;
BEGIN
  FOR R IN (SELECT OBJ_NAME, SRC FROM SCM_MGR.{ZB} WHERE OBJ_NAME = '{NAME}') LOOP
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
SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{NAME}' AND OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY') ORDER BY 1;
"""

for fn, body in [('00_PRECHECK.sql', pre), ('10_PATCH.sql', patch), ('90_VERIFY.sql', verify), ('99_ROLLBACK.sql', rollback)]:
    assert '\t' not in body
    (ADB / fn).write_text(body, encoding='utf-8', newline='\n')
    print('WROTE', ADB / fn, len(body.split('\n')), 'lines', flush=True)
print('FRESH', last_ddl, 'FETCHED', fetched, 'CORP(CR 제외)', corp_lines, corp_chars)

# ---------------------------------------------------------------- 95_PERF_CHECK (사용자 2026-12-03 '클라우드 81 조회 15초 이상' → 적용 전후 같은 파일로 문장별 소요 회신용)
perf = f"""-- PKG_SSP0045 조회 속도 점검. 조회만 함(GT 임시 표만 씀). 10_PATCH 적용 전 1회, 적용 뒤 1회 실행해 결과 회신
-- 사업부 81 운영 그룹 P, A / 오늘부터 55일(화면 기본 기간). 사업부를 바꾸려면 아래 V_DIV 값만 바꿈
{COMMON}
SET TIMING ON
PROMPT === 1. 적용 여부 (Y = 10_PATCH 적용됨)
SELECT NVL(MAX('Y'), 'N') AS APPLIED_YN FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '{NAME}' AND TYPE = 'PACKAGE BODY' AND TEXT LIKE '{MARK}%';
PROMPT === 2. 조회 실행 (사업부 81, 운영 그룹별 소요 초 · 결과 행 수)
DECLARE
  V_DIV  VARCHAR2(10) := '81';
  V_FROM VARCHAR2(8)  := TO_CHAR(SYSDATE, 'YYYYMMDD');
  V_TO   VARCHAR2(8)  := TO_CHAR(SYSDATE + 55, 'YYYYMMDD');
  RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR;
  T0 NUMBER; T1 NUMBER; N NUMBER; C VARCHAR2(10); M VARCHAR2(4000); EV VARCHAR2(10);
  CUR_ID NUMBER; COLS NUMBER; DESC_T DBMS_SQL.DESC_TAB2;
BEGIN
  FOR G IN (SELECT 'P' AS OPG FROM DUAL UNION ALL SELECT 'A' FROM DUAL) LOOP
    FOR K IN 1 .. 2 LOOP
      T0 := DBMS_UTILITY.GET_TIME;
      PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST(V_DIV, G.OPG, NULL, NULL, V_FROM, V_TO, 'SSP0045', 'Shipment Request', 'perfchk', 'F', RC1, RC2);
      CUR_ID := DBMS_SQL.TO_CURSOR_NUMBER(RC1);
      DBMS_SQL.DESCRIBE_COLUMNS2(CUR_ID, COLS, DESC_T);
      N := 0;
      WHILE DBMS_SQL.FETCH_ROWS(CUR_ID) > 0 LOOP N := N + 1; END LOOP;
      DBMS_SQL.CLOSE_CURSOR(CUR_ID);
      T1 := DBMS_UTILITY.GET_TIME;
      FETCH RC2 INTO C, M, EV; CLOSE RC2;
      DBMS_OUTPUT.PUT_LINE('[조회] 사업부 ' || V_DIV || ' 운영 그룹 ' || G.OPG || ' ' || K || '회차 ' || TO_CHAR((T1 - T0) / 100, 'FM9990.00') || '초, 행 ' || N || ', CODE ' || C || ' ' || SUBSTR(M, 1, 200));
    END LOOP;
  END LOOP;
END;
/
PROMPT === 3. PKG 문장별 누적 소요 (상위 15 · V$SQL 조회 권한이 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT Q.PROGRAM_LINE# AS LINE, Q.SQL_ID, SUM(Q.EXECUTIONS) AS EXECS, ROUND(SUM(Q.ELAPSED_TIME) / 1E6, 2) AS ELAPSED_SEC
     , SUM(Q.BUFFER_GETS) AS BUFFER_GETS, SUM(Q.DISK_READS) AS DISK_READS
  FROM V$SQL Q
 WHERE Q.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{NAME}' AND OBJECT_TYPE = 'PACKAGE BODY')
 GROUP BY Q.PROGRAM_LINE#, Q.SQL_ID
 ORDER BY ELAPSED_SEC DESC FETCH FIRST 15 ROWS ONLY;
"""
assert '\t' not in perf
(ADB / '95_PERF_CHECK.sql').write_text(perf, encoding='utf-8', newline='\n')
print('WROTE', ADB / '95_PERF_CHECK.sql', len(perf.split('\n')), 'lines')
