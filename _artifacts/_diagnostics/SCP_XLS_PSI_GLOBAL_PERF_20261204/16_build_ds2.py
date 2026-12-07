"""클라우드 패키지 12_PATCH_DS2.sql 생성(원문 새로 읽어 SOURCE-FRESH 스탬프)
대상 프로시저 본문 0열 BEGIN 다음 줄에 동적 표본 2 세션 설정 2줄 추가. 표식 [E20261204-DS2]
기준: 2026-08-06 사용자 지시(GT 쓰는 SP 진입 직후 optimizer_dynamic_sampling = 2), 선례 E20261126-DS2
사용: python 16_build_ds2.py <패키지 A_DB 폴더> <보관 표> <대상 프로시저 ...>"""
import sys, os, datetime
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P

OUTDIR, ZB = sys.argv[1], sys.argv[2]
NAMES = sys.argv[3:]
MARK = '[E20261204-DS2]'
t, c = P.connect(); t.call_timeout = 60000
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
stamps = []
for n in NAMES:
    c.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=n)
    ddl = c.fetchone()[0]
    # FRESH-GATE: 생성 직전 DB 원문을 다시 읽어 0열 BEGIN 줄 1개 이상, 표식 없음(또는 이미 적용)을 확인
    c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=n)
    src = [r[0] or '' for r in c.fetchall()]
    assert any(x.rstrip('\r\n').rstrip() == 'BEGIN' for x in src), (n, 'BEGIN 줄 없음')
    print(n, 'lines', len(src), 'ddl', ddl, 'marked', any(MARK in x for x in src))
    stamps.append('-- SOURCE-FRESH: SCM_MGR.%s PROCEDURE LAST_DDL=%s FETCHED=%s DB=ZIOUI1' % (n, ddl, now))
names_sql = ', '.join("'%s'" % n for n in NAMES)
body = '''-- 동적 표본 2 세션 설정 %(MARK)s
-- 대상: %(LIST)s
-- 본문 0열 BEGIN 다음 줄에 2줄 추가. 임시 테이블(통계 없음) 행 수를 실행 때 표본으로 추정하게 함. 클라우드 optimizer_dynamic_sampling 0 대비
-- 이미 있으면 건너뜀. 0열 BEGIN 줄이 없으면 멈추고 바꾼 것 없음. 컴파일 오류면 원문으로 되돌리고 ORA-20998
-- 적용 전 원문은 %(ZB)s 에 보관(이미 보관한 프로시저는 그대로 둠). 99_ROLLBACK 이 보관 원문으로 되돌림
SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '%(ZB)s';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.%(ZB)s (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  MARK CONSTANT VARCHAR2(100) := '%(MARK)s';
  SRC  CLOB;
  NEWS CLOB;
  NL   VARCHAR2(2);
  INS  BOOLEAN;
  ST   VARCHAR2(30);
  PROCEDURE AP(C IN OUT NOCOPY CLOB, S VARCHAR2) IS
  BEGIN
    IF S IS NOT NULL THEN DBMS_LOB.WRITEAPPEND(C, LENGTH(S), S); END IF;
  END;
BEGIN
  FOR P IN (SELECT OBJECT_NAME, LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME IN (%(NAMES)s) ORDER BY OBJECT_NAME) LOOP
    DBMS_LOB.CREATETEMPORARY(SRC, TRUE);
    DBMS_LOB.CREATETEMPORARY(NEWS, TRUE);
    INS := FALSE;
    FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = P.OBJECT_NAME ORDER BY LINE) LOOP
      AP(SRC, R.TEXT);
      AP(NEWS, R.TEXT);
      IF NOT INS AND REGEXP_LIKE(R.TEXT, '^BEGIN[[:space:]]*$') THEN
        NL := CASE WHEN INSTR(R.TEXT, CHR(13)) > 0 THEN CHR(13) || CHR(10) ELSE CHR(10) END;
        AP(NEWS, '    /* ' || MARK || ' 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비 */' || NL);
        AP(NEWS, q'~    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';~' || NL);
        INS := TRUE;
      END IF;
    END LOOP;
    IF DBMS_LOB.INSTR(SRC, MARK) > 0 THEN
      DBMS_OUTPUT.PUT_LINE('[건너뜀] ' || P.OBJECT_NAME || ' 이미 적용됨');
    ELSIF NOT INS THEN
      RAISE_APPLICATION_ERROR(-20999, '[중지] ' || P.OBJECT_NAME || ' 0열 BEGIN 줄 없음. 바꾼 것 없음');
    ELSE
      INSERT INTO SCM_MGR.%(ZB)s (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
      SELECT P.OBJECT_NAME, P.LAST_DDL_TIME, SYSDATE, SRC FROM DUAL
       WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.%(ZB)s B WHERE B.OBJ_NAME = P.OBJECT_NAME);
      COMMIT;
      BEGIN
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || NEWS;
      EXCEPTION
        WHEN OTHERS THEN IF SQLCODE <> -24344 THEN RAISE; END IF;
      END;
      SELECT STATUS INTO ST FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = P.OBJECT_NAME;
      IF ST <> 'VALID' THEN
        BEGIN EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC; EXCEPTION WHEN OTHERS THEN NULL; END;
        RAISE_APPLICATION_ERROR(-20998, '[원복] ' || P.OBJECT_NAME || ' 컴파일 오류로 원문으로 되돌림. ALL_ERRORS 확인');
      END IF;
      DBMS_OUTPUT.PUT_LINE('[적용] ' || P.OBJECT_NAME || ', ' || ST);
    END IF;
    DBMS_LOB.FREETEMPORARY(SRC);
    DBMS_LOB.FREETEMPORARY(NEWS);
  END LOOP;
END;
/
SELECT O.OBJECT_NAME, O.STATUS
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME) AS ERR_CNT
     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PROCEDURE' AND INSTR(S.TEXT, '%(MARK)s') > 0) AS MARK_CNT
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME IN (%(NAMES)s)
 ORDER BY 1;
''' % dict(MARK=MARK, LIST=', '.join(NAMES), ZB=ZB, NAMES=names_sql)
out = os.path.join(OUTDIR, '12_PATCH_DS2.sql')
open(out, 'w', encoding='utf-8', newline='\n').write('\n'.join(stamps) + '\n' + body)
print('written', out, stamps)
