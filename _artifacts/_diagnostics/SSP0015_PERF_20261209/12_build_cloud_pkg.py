# -*- coding: utf-8 -*-
"""클라우드 이관 패키지 생성 · PKG_SSP0015 조회 속도 개선 [E20261209-SSP0015TEAM] + [E20261209-SSP0015WHS](12-09 16:38 추가)
클라우드 자기 원문(ALL_SOURCE)에서 TEAM 스칼라 서브쿼리 3곳, PSI WH_STOCK 적재문 2곳을 치환. 이미 바뀐 곳은 건너뛰고, 나머지 중 한 곳이라도 1건이 아니면 아무것도 바꾸지 않고 멈춤
FRESH-GATE: 사내 DB 원문을 지금 다시 읽어 TOBE2 와 같을 때만 생성"""
import sys, pathlib, datetime, difflib
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent
PKG = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0015_PERF_CLOUD_20261209'); ADB = PKG / 'A_DB'; ADB.mkdir(parents=True, exist_ok=True)
ZB = 'ZB_SSP0015_PERF_20261209'; NAME = 'PKG_SSP0015'; MARK = '[E20261209-SSP0015TEAM]'; MARK2 = '[E20261209-SSP0015WHS]'
rd = lambda f: open(H / f, encoding='utf-8', newline='').read()
a_lf = rd('PKG_SSP0015.BODY.ASIS.sql').replace('\r', ''); t_lf = rd('PKG_SSP0015.BODY.TOBE2.sql').replace('\r', '')
# 치환 조각 = diff 의 바뀐 구간(앞뒤 1줄 포함해 유일하게)
A, T = a_lf.split('\n'), t_lf.split('\n'); PLAN = []
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, T, autojunk=False).get_opcodes():
    if tag == 'equal': continue
    o = '\n'.join(A[i1 - 1:i2 + 1]); n = '\n'.join(T[j1 - 1:j2 + 1]); PLAN.append((o, n))
assert len(PLAN) == 5, len(PLAN)
x = a_lf
for o, n in PLAN:
    assert x.count(o) == 1 and x.count(n) == 0 and MARK not in o and MARK2 not in o and (MARK in n or MARK2 in n), o[:80]; x = x.replace(o, n)
assert x == t_lf, '치환 결과 != TOBE'
for o, n in PLAN: assert len(o.encode()) < 30000 and len(n.encode()) < 30000
u, p, d = ora.conn_info(); cur = oracledb.connect(user=u, password=p, dsn=d).cursor()
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert cur.fetchone()[0] == 'ZIOUI1'
cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PACKAGE BODY' ORDER BY LINE", n=NAME)
assert ''.join(r[0] for r in cur.fetchall()).replace('\r', '') == t_lf, 'FRESH-GATE 실패: 사내 원문 != TOBE2'
cur.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'", n=NAME); last_ddl = cur.fetchone()[0]
fetched = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
corp_lines = t_lf.count('\n') + (0 if t_lf.endswith('\n') else 1); corp_chars = len(t_lf)

def ql(v):
    assert '\t' not in v and '\r' not in v
    for dl in '~#^!@':
        if dl + "'" not in v: return f"q'{dl}{v}{dl}'"
    raise AssertionError('q-quote')

COMMON = """SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
STAMP = f"-- SOURCE-FRESH: SCM_MGR.{NAME} PACKAGE BODY LAST_DDL={last_ddl} FETCHED={fetched} DB=ZIOUI1\n"
AP1 = lambda m: f"NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PACKAGE BODY' AND INSTR(S.TEXT, '{m}') > 0), 'N')"
APPLIED = AP1(MARK) + ' || ' + AP1(MARK2)
pre = f"""-- PKG_SSP0015 조회 속도 개선 적용 전 확인. 조회만 함
{COMMON}
PROMPT === 1. 접속 DB
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
PROMPT === 2. 대상 PKG 상태 (2행 VALID. APPLIED_YN 두 글자 = TEAM, WH_STOCK 변경 적용 여부. YY 가 아니면 적용 대상)
SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, {APPLIED} AS APPLIED_YN
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '{NAME}' AND O.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY')
 ORDER BY 1;
PROMPT === 3. TEAM 조회 참조 표 PK (USER_ID, DEPT_ID 각 1행이어야 결과가 사내와 같음)
SELECT C.TABLE_NAME, C.CONSTRAINT_NAME, LISTAGG(CC.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY CC.POSITION) AS PK_COLS
  FROM ALL_CONSTRAINTS C, ALL_CONS_COLUMNS CC
 WHERE C.OWNER = 'SCM_MGR' AND C.TABLE_NAME IN ('SCM_ADM_USER_M', 'SCM_MST_SSO_DEPT_INFO') AND C.CONSTRAINT_TYPE = 'P'
   AND CC.OWNER = C.OWNER AND CC.CONSTRAINT_NAME = C.CONSTRAINT_NAME
 GROUP BY C.TABLE_NAME, C.CONSTRAINT_NAME ORDER BY 1;
"""
calls = '\n'.join(f"  A({ql(o)}, {ql(n)});" for o, n in PLAN)
patch = f"""{STAMP}-- PKG_SSP0015 조회 속도 개선(PACKAGE BODY 1개). 바꿀 곳 5곳을 먼저 전부 확인함. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 맞지 않으면 아무것도 바꾸지 않고 멈춤
-- P_SSP0015_GET_SHIPMENT_RESULT : TEAM 스칼라 서브쿼리 3곳. SCM_ADM_USER_M x SCM_MST_SSO_DEPT_INFO 전체 조인 뒤 담당자 필터 → 담당자(SCM_MST_SITE_ITEM.OWNER) 먼저 좁힌 뒤 PK 조인
-- P_SSP0015_GET_SHIPMENT_PSI : [I]WH_STOCK 적재문 B, IA 뷰에 ROWNUM > 0. 작업 테이블 행 수를 1행으로 잘못 보면(동적 샘플링 0) 행마다 SCP_MST_FINAL_ITEM 전체를 다시 읽던 것을 한 번만 계산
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
  STATE VARCHAR2(10) := 'NEW';
  BAD   NUMBER := 0;
  CHG   NUMBER := 0;
  E     NUMBER := 0;

  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;

  PROCEDURE A(P_OLD VARCHAR2, P_NEW VARCHAR2) IS
    O VARCHAR2(32767) := REPLACE(P_OLD, CHR(13)); X VARCHAR2(32767) := REPLACE(P_NEW, CHR(13)); K NUMBER := 0; I NUMBER := 1;
  BEGIN
    IF DBMS_LOB.INSTR(SRC, X) > 0 AND NVL(DBMS_LOB.INSTR(SRC, O), 0) = 0 THEN
      W('[건너뜀] 이미 바뀐 곳: ' || SUBSTR(REPLACE(X, CHR(10), ' '), 1, 120)); RETURN;
    END IF;
    LOOP
      I := DBMS_LOB.INSTR(SRC, O, I);
      EXIT WHEN NVL(I, 0) = 0;
      K := K + 1; I := I + LENGTH(O);
    END LOOP;
    IF K <> 1 THEN
      BAD := BAD + 1; W('[중지] 바꿀 곳 ' || K || '건, 기대 1건: ' || SUBSTR(REPLACE(O, CHR(10), ' '), 1, 160));
    ELSE
      SRC := REPLACE(SRC, O, X); CHG := CHG + 1;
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

{calls}

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄을 회신');
  END IF;
  IF CHG = 0 THEN
    STATE := 'DONE'; W('[건너뜀] {NAME} 5곳 모두 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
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
RUN_SR = """      PKG_SSP0015.P_SSP0015_GET_SHIPMENT_RESULT('40', NULL, NULL, V_FROM, V_TO, NULL, 'perfchk', NULL, 'N', 'N', 'N', 'N', 'Y', {rf}, V_FROM, RC1);"""
def run_block(title, loops):
    return f"""PROMPT === {title}
DECLARE
  V_FROM VARCHAR2(8) := TO_CHAR(SYSDATE - 30, 'YYYYMMDD');
  V_TO   VARCHAR2(8) := TO_CHAR(SYSDATE, 'YYYYMMDD');
  V_PS   VARCHAR2(8) := TO_CHAR(SYSDATE - 6, 'YYYYMMDD');
  V_PL   VARCHAR2(8);
  RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; RC3 SYS_REFCURSOR; T0 NUMBER; T1 NUMBER; N NUMBER; CUR_ID NUMBER;
BEGIN
  SELECT MAX(PLAN_START_YYYYMMDD) INTO V_PL FROM SSP_ANL_SHIP_PLAN_40 WHERE PLAN_START_YYYYMMDD <= V_TO;
  FOR K IN 1 .. {loops} LOOP
    T0 := DBMS_UTILITY.GET_TIME;
    PKG_SSP0015.P_SSP0015_GET_SHIPMENT_PSI('40', NULL, NULL, V_PL, 'SP', V_PL, TO_CHAR(TO_DATE(V_PL, 'YYYYMMDD') + 31, 'YYYYMMDD'), 'perfchk', 'N', 'SSP0015', 'Shipment PSI(Mobility & IT)', 'F', '1', 'N', 'N', 'Y', 'N', RC1, RC2, RC3);
    CUR_ID := DBMS_SQL.TO_CURSOR_NUMBER(RC1); N := 0;
    WHILE DBMS_SQL.FETCH_ROWS(CUR_ID) > 0 LOOP N := N + 1; END LOOP;
    DBMS_SQL.CLOSE_CURSOR(CUR_ID); CLOSE RC2; CLOSE RC3; T1 := DBMS_UTILITY.GET_TIME;
    DBMS_OUTPUT.PUT_LINE('[SHIPMENT_PSI] 사업부 40, 계획 ' || V_PL || ', ' || K || '회차 ' || TO_CHAR((T1 - T0) / 100, 'FM9990.00') || '초, 행 ' || N);
    FOR F IN (SELECT 'Y' AS RF FROM DUAL UNION ALL SELECT 'N' FROM DUAL) LOOP
      T0 := DBMS_UTILITY.GET_TIME;
{RUN_SR.format(rf='F.RF')}
      CUR_ID := DBMS_SQL.TO_CURSOR_NUMBER(RC1); N := 0;
      WHILE DBMS_SQL.FETCH_ROWS(CUR_ID) > 0 LOOP N := N + 1; END LOOP;
      DBMS_SQL.CLOSE_CURSOR(CUR_ID); T1 := DBMS_UTILITY.GET_TIME;
      DBMS_OUTPUT.PUT_LINE('[SHIPMENT_RESULT] 사업부 40, ' || V_FROM || '~' || V_TO || ', REAL_FLAG ' || F.RF || ', ' || K || '회차 ' || TO_CHAR((T1 - T0) / 100, 'FM9990.00') || '초, 행 ' || N);
    END LOOP;
    FOR C IN (SELECT COMPANY_ID FROM SCM_DNM_STOCK_V WHERE DIVISION_ID = '40' AND STOCK_TYPE = 'INVENTORY' AND PLANT_ID = FN_GET_LOOKUP_VALUE('SSP0015_GET_STOCK_LOCATION_DETAIL', 'A010') AND CUTOFF_DATE = TO_DATE(V_PS, 'YYYYMMDD') - 1 GROUP BY COMPANY_ID ORDER BY COUNT(*) DESC FETCH FIRST 1 ROWS ONLY) LOOP
      T0 := DBMS_UTILITY.GET_TIME;
      PKG_SSP0015.P_SSP0015_GET_STOCK_LOCATION_DETAIL('40', C.COMPANY_ID, NULL, NULL, V_PS, 'N', 'KO', 'SSP0015', 'Stock Location Detail', 'F', 'perfchk', 'N', 'N', 'N', 'N', 'Y', RC1);
      CUR_ID := DBMS_SQL.TO_CURSOR_NUMBER(RC1); N := 0;
      WHILE DBMS_SQL.FETCH_ROWS(CUR_ID) > 0 LOOP N := N + 1; END LOOP;
      DBMS_SQL.CLOSE_CURSOR(CUR_ID); T1 := DBMS_UTILITY.GET_TIME;
      DBMS_OUTPUT.PUT_LINE('[STOCK_LOCATION_DETAIL] 사업부 40, 회사 ' || C.COMPANY_ID || ', 기준일 ' || V_PS || ', ' || K || '회차 ' || TO_CHAR((T1 - T0) / 100, 'FM9990.00') || '초, 행 ' || N);
    END LOOP;
  END LOOP;
END;
/
"""
verify = f"""-- 적용 뒤 확인. 조회만 함
{COMMON}
PROMPT === 1. 상태 (2행 VALID, 오류 0, BODY 적용 표시 Y. BODY 의 LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문(CR 제외)이 사내 적용본과 같음)
SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , {APPLIED} AS APPLIED_YN
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , CASE O.OBJECT_TYPE WHEN 'PACKAGE BODY' THEN '{corp_lines} / {corp_chars}' END AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '{NAME}' AND O.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY')
 ORDER BY 1;
PROMPT === 2. 보관한 원문 (적용했으면 1행. 보관 표가 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{ZB} ORDER BY 1;
WHENEVER SQLERROR EXIT FAILURE
SET TIMING ON
{run_block('3. 조회 실행 확인 (오류 없이 끝나야 함. 최근 30일)', 1)}"""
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
perf = f"""-- PKG_SSP0015 조회 속도 점검. 조회만 함. 10_PATCH 적용 전 1회, 적용 뒤 1회 실행해 결과 회신
-- SHIPMENT_PSI = 사업부 40, 출하계획 최신 계획 시작일, 31일 / SHIPMENT_RESULT = 사업부 40, 최근 30일, 유형 전체, REAL_FLAG Y/N / STOCK_LOCATION_DETAIL = 사업부 40, 기준일 전날 재고 행이 가장 많은 회사, 기준일 오늘 - 6일. 2회씩
{COMMON}
SET TIMING ON
PROMPT === 1. 적용 여부 (YY = 10_PATCH 두 변경 적용됨)
SELECT NVL(MAX(CASE WHEN INSTR(TEXT, '{MARK}') > 0 THEN 'Y' END), 'N') || NVL(MAX(CASE WHEN INSTR(TEXT, '{MARK2}') > 0 THEN 'Y' END), 'N') AS APPLIED_TEAM_WHS FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '{NAME}' AND TYPE = 'PACKAGE BODY';
{run_block('2. 조회 실행 (조회별 소요 초, 결과 행 수)', 2)}
PROMPT === 3. PKG 문장별 누적 소요 (상위 15 · V$SQL 조회 권한이 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT Q.PROGRAM_LINE# AS LINE, Q.SQL_ID, SUM(Q.EXECUTIONS) AS EXECS, ROUND(SUM(Q.ELAPSED_TIME) / 1E6, 2) AS ELAPSED_SEC
     , SUM(Q.BUFFER_GETS) AS BUFFER_GETS, SUM(Q.DISK_READS) AS DISK_READS
  FROM V$SQL Q
 WHERE Q.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{NAME}' AND OBJECT_TYPE = 'PACKAGE BODY')
 GROUP BY Q.PROGRAM_LINE#, Q.SQL_ID
 ORDER BY ELAPSED_SEC DESC FETCH FIRST 15 ROWS ONLY;
"""
for fn, body in [('00_PRECHECK.sql', pre), ('10_PATCH.sql', patch), ('90_VERIFY.sql', verify), ('95_PERF_CHECK.sql', perf), ('99_ROLLBACK.sql', rollback)]:
    assert '\t' not in body
    (ADB / fn).write_text(body, encoding='utf-8', newline='\n'); print('WROTE', fn, len(body.split('\n')), 'lines')
print('FRESH', last_ddl, 'FETCHED', fetched, 'CORP(CR 제외)', corp_lines, corp_chars)
