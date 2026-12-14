import sys, io, os, datetime
sys.path.insert(0, 'tools/DbConn')
import dbconn

t = dbconn.connect('tobe'); c = t.cursor()
c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0026' and object_type='PACKAGE BODY'")
ddl = c.fetchone()[0]
c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SSP0026' and type='PACKAGE BODY' order by line")
cur = ''.join(r[0] for r in c.fetchall())
base = io.open('Doc/PERF_점검/UI/SSP0026/_work/body_before.sql', encoding='utf-8', newline='').read()
print('LAST_DDL', ddl, 'same_as_dump', cur == base)
assert cur == base
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
src = io.open('_artifacts/_deploy_packages/SSP0060_PERF_CLOUD_20261209/A_DB/10_PATCH.sql', encoding='utf-8').read().split('\n')
aproc = '\n'.join(src[24:118])
aproc = aproc.replace('  VT    VARCHAR2(32767);\n', '')
assert aproc.startswith('DECLARE') and aproc.rstrip().endswith('END;'), aproc[-30:]

OLD = """|| '    SELECT T0.DIVISION_ID' || CHR(10)
          || '         , T0.ITEM_ID AS MODEL_ID' || CHR(10)
          || '         , NVL(IT.NICK_NAME, ''-'') AS NICK_NAME' || CHR(10)"""
NEW = """|| '    SELECT /*+ NO_PUSH_PRED(IA) */ T0.DIVISION_ID' || CHR(10)   /* [E20261209-SSP0026RUN] 2026.12.09 조회 속도 개선 : 출하 동결일 IA 에 조건을 밀어넣으면 작업 표 GT_0026_PIVOT 을 행마다 다시 읽음 */
          || '         , T0.ITEM_ID AS MODEL_ID' || CHR(10)
          || '         , NVL(IT.NICK_NAME, ''-'') AS NICK_NAME' || CHR(10)"""
nb = base.replace('\r', '')
assert nb.count(OLD) == 1, nb.count(OLD)
after = nb.replace(OLD, NEW)
io.open('Doc/PERF_점검/UI/SSP0026/_work/body_after_expected.sql', 'w', encoding='utf-8', newline='').write(after)
print('expected after: lines', after.count('\n') + (0 if after.endswith('\n') else 1), 'chars', len(after))

head = f"""-- SOURCE-FRESH: SCM_MGR.PKG_SSP0026 PACKAGE BODY LAST_DDL={ddl} FETCHED={now} DB=ZIOUI1
-- PKG_SSP0026 Pack 메인 조회(P_SSP0026_GET_SHIPMENT_REQUEST_PACK) 속도 개선. PACKAGE BODY 1개, 바꿀 곳 1곳
-- 마지막 결과 조회 SELECT 에 NO_PUSH_PRED(IA) 힌트 1개 추가. 결과 행, 순서 같음
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 1곳으로 정해지지 않으면 아무것도 바꾸지 않고 멈춤
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함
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
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SSP0026_PERF_20261209';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SSP0026_PERF_20261209 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

"""
body = f"""
BEGIN
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = 'PKG_SSP0026' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, 'PKG_SSP0026 PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

  A(q'^{OLD}^',
    q'^{NEW}^');   /* P_SSP0026_GET_SHIPMENT_REQUEST_PACK 결과 조회 */

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    STATE := 'DONE'; W('[건너뜀] PKG_SSP0026 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
  END IF;

  IF STATE = 'NEW' THEN
    INSERT INTO SCM_MGR.ZB_SSP0026_PERF_20261209 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT 'PKG_SSP0026', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = 'PKG_SSP0026'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SSP0026_PERF_20261209 B WHERE B.OBJ_NAME = 'PKG_SSP0026');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] PKG_SSP0026 PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] PKG_SSP0026');
    END;
  END IF;

  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0026';
  W('컴파일 오류 ' || E || '건');
END;
/
"""
d = '_artifacts/_deploy_packages/SSP0026_PERF_CLOUD_20261209/A_DB'
os.makedirs(d, exist_ok=True)
io.open(d + '/10_PATCH.sql', 'w', encoding='utf-8', newline='\n').write(head + aproc + body)
print('written', d + '/10_PATCH.sql')
