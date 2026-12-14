# 클라우드 이관 패키지 2개 만들기(SSP0046, SSP0060). 사내 DB 원문 == TOBE 확인 뒤 씀
import sys,json,pathlib,datetime,difflib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; ROOT=H.parents[2]; rd=lambda p:pathlib.Path(p).read_bytes().decode('utf-8').replace('\r\n','\n')
v1=rd(ROOT/'_artifacts/_deploy_packages/SSP0015_PERF_CLOUD_20261209_V2/A_DB/10_PATCH.sql'); APROC=v1[v1.index('  PROCEDURE W(P VARCHAR2)'):v1.index('BEGIN\n  DBMS_LOB.CREATETEMPORARY')]
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor(); J=json.load(open(H/'pairs.json',encoding='utf-8'))
SET="SET DEFINE OFF\nSET SQLBLANKLINES ON\nSET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 220\nSET PAGESIZE 500\nWHENEVER SQLERROR EXIT FAILURE\nALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n"
def merge(asis,ps,i,j,nm):   # 떨어진 두 곳을 앞 시작 ~ 뒤 끝 한 덩어리로 합침
    a=asis.index(ps[i][1]); b=asis.index(ps[j][1])+len(ps[j][1]); o=asis[a:b]; n=o.replace(ps[i][1],ps[i][2],1).replace(ps[j][1],ps[j][2],1); return [nm,o,n]
def build(pkg,asis,ps,marks,changes,run1,run2):
    dt='20261214'; n=pkg[4:]; bak=f'ZB_{n}_PERF_{dt}'; out=ROOT/f'_artifacts/_deploy_packages/{n}_PERF_CLOUD_{dt}/A_DB'; out.mkdir(parents=True,exist_ok=True)
    k.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'",n=pkg); ddl=k.fetchone()[0]
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PACKAGE BODY' ORDER BY LINE",n=pkg); rows=[r[0].replace('\r','') for r in k.fetchall()]; tobe=rd(H/f'{pkg}.BODY.TOBE.sql'); assert ''.join(rows)==tobe,'DB != TOBE'
    def trim(o,w):   # 앞 공백이 서로 다르면 윗줄까지 넓힘. 같은 앞뒤 공백만 뺌
        while (len(o)-len(o.lstrip()))!=(len(w)-len(w.lstrip())) or not o.strip():
            i=asis.index(o); q=asis.rindex('\n',0,i-1 if asis[i-1]=='\n' else i)+1; o,w=asis[q:i]+o,asis[q:i]+w
        o,w=o.lstrip(),w.lstrip(); return (o.rstrip(),w.rstrip()) if o[len(o.rstrip()):]==w[len(w.rstrip()):] else (o,w)
    x=asis; ps=[(a,*trim(o,w)) for a,o,w in ps]
    for a,o,w in ps: assert x.count(o)==1 and asis.count(w)==0 and tobe.count(w)==1 and '^' not in o+w and max(len(o.encode()),len(w.encode()))<32000,(a,x.count(o),asis.count(w),tobe.count(w)); x=x.replace(o,w)
    if x!=tobe: print('\n'.join(list(difflib.unified_diff(x.split('\n'),tobe.split('\n'),lineterm='',n=2))[:40])); raise SystemExit('pairs != TOBE')
    mk=' || '.join(f"NVL(MAX(CASE WHEN INSTR(S.TEXT, '[{m}]') > 0 THEN 'Y' END), 'N')" for m in marks); MARK=f"(SELECT {mk} FROM ALL_SOURCE S WHERE S.OWNER = 'SCM_MGR' AND S.NAME = '{pkg}' AND S.TYPE = 'PACKAGE BODY')"; Y='Y'*len(marks)
    now=datetime.datetime.now().strftime('%Y-%m-%d %H:%M'); calls='\n'.join(f"  A(q'^{o}^', q'^{w}^');   /* {a} */" for a,o,w in ps); W=lambda f,s:(out/f).write_text(s,encoding='utf-8',newline='\n')
    W('10_PATCH.sql',f"""-- SOURCE-FRESH: SCM_MGR.{pkg} PACKAGE BODY LAST_DDL={ddl} FETCHED={now} DB=ZIOUI1
-- {pkg} 조회 속도 개선. PACKAGE BODY 1개, 바꿀 곳 {len(ps)}곳. 먼저 전부 찾고 나서 컴파일함
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
{changes}
-- 원문의 CR(CHR(13))은 빼고 비교, 치환함. 원문은 {bak} 에 보관
{SET}
DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '{bak}';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.{bak} (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
END;
/

DECLARE
  SRC   CLOB;
  ORG   CLOB;
  BAD   NUMBER := 0;
  CHG   NUMBER := 0;
  E     NUMBER := 0;

{APROC}BEGIN
  DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
  FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PACKAGE BODY' AND NAME = '{pkg}' ORDER BY LINE) LOOP
    DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
  END LOOP;
  IF DBMS_LOB.GETLENGTH(ORG) = 0 THEN
    RAISE_APPLICATION_ERROR(-20997, '{pkg} PACKAGE BODY 원문 없음');
  END IF;
  SRC := REPLACE(ORG, CHR(13));

{calls}

  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  IF CHG = 0 THEN
    W('[건너뜀] {pkg} {len(ps)}곳 이미 적용됨');
  ELSE
    W('[바꿀 곳] ' || CHG || '곳');
    INSERT INTO SCM_MGR.{bak} (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT '{pkg}', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PACKAGE BODY' AND OBJECT_NAME = '{pkg}'), SYSDATE, ORG
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.{bak} B WHERE B.OBJ_NAME = '{pkg}');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
      W('[적용] {pkg} PACKAGE BODY');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
        E := E + 1;
        W('[컴파일 오류, 원문 복원] {pkg}');
    END;
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = '{pkg}';
  W('컴파일 오류 ' || E || '건');
END;
/
""")
    ST=f"""SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , {MARK} AS APPLIED_YN
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , CASE O.OBJECT_TYPE WHEN 'PACKAGE BODY' THEN '{len(rows)} / {sum(map(len,rows))}' END AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '{pkg}' AND O.OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY')
 ORDER BY 1;"""
    tabs="'DM_PLN_MKT_FCST', 'SSP_ANL_SHIP_CONFIRM', 'SCP_ANL_PRODUCTION_PLAN', 'SCM_ITEM_M'" if n=='SSP0046' else "'SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE', 'SSP_ANL_OWMS_STOCK_C2', 'SSP_DNM_GMES_STOCK_81_82', 'SCP_ANL_PRODUCTION_PLAN'"
    IX=f"""SELECT I.TABLE_NAME, I.INDEX_NAME, I.STATUS, I.VISIBILITY, LISTAGG(C.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) AS COLS
  FROM ALL_INDEXES I, ALL_IND_COLUMNS C
 WHERE I.TABLE_OWNER IN ('SCM_MGR', 'FP_MGR') AND I.TABLE_NAME IN ({tabs})
   AND C.INDEX_OWNER = I.OWNER AND C.INDEX_NAME = I.INDEX_NAME
 GROUP BY I.TABLE_NAME, I.INDEX_NAME, I.STATUS, I.VISIBILITY ORDER BY 1, 2;"""
    W('00_PRECHECK.sql',f"-- {pkg} 조회 속도 개선 적용 전 확인. 조회만 함\n{SET}COLUMN COLS FORMAT A120\nCOLUMN INDEX_NAME FORMAT A40\nCOLUMN TABLE_NAME FORMAT A34\nPROMPT === 1. 접속 DB\nSELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;\nPROMPT === 2. 대상 PKG 상태 (2행 VALID. APPLIED_YN 이 {Y} 가 아니면 적용 대상. 글자 순서 = {', '.join(marks)})\n{ST}\nPROMPT === 3. 조회에 쓰는 표의 인덱스\n{IX}\n")
    W('05_SOURCE_DUMP.sql',f"""-- 클라우드 {pkg} PACKAGE BODY 원문을 파일로 받음. 조회만 함
-- 실행 폴더에 {n}_CLOUD_BODY_{dt}.txt 1개가 생김(줄번호|원문). 이 파일을 회신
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
SPOOL {n}_CLOUD_BODY_{dt}.txt
SELECT '-- ' || O.OBJECT_TYPE || ' ' || O.STATUS || ' LAST_DDL=' || TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS')
       || ' LINES=' || (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE)
       || ' CHARS=' || (SELECT SUM(LENGTH(S.TEXT)) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE)
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '{pkg}' AND O.OBJECT_TYPE = 'PACKAGE BODY';
SELECT LINE || '|' || RTRIM(RTRIM(TEXT, CHR(10)), CHR(13))
  FROM ALL_SOURCE
 WHERE OWNER = 'SCM_MGR' AND NAME = '{pkg}' AND TYPE = 'PACKAGE BODY'
 ORDER BY LINE;
SPOOL OFF
SET FEEDBACK ON
SET HEADING ON
SET PAGESIZE 500
""")
    W('90_VERIFY.sql',f"""-- 적용 뒤 확인. 조회만 함
{SET}PROMPT === 1. 상태 (2행 VALID, 오류 0, APPLIED_YN = {Y}. BODY 의 LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문(CR 제외)이 사내 적용본과 같음)
{ST}
PROMPT === 2. 보관한 원문 (적용했으면 1행. 보관 표가 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{bak} ORDER BY 1;
WHENEVER SQLERROR EXIT FAILURE
SET TIMING ON
PROMPT === 3. 조회 실행 확인 (오류 없이 끝나야 함)
{run1}""")
    W('95_PERF_CHECK.sql',f"""-- {pkg} 조회 속도 점검. 조회만 함(회차마다 ROLLBACK). 10_PATCH 적용 전 1회, 적용 뒤 1회 실행해 결과 회신
{SET}COLUMN COLS FORMAT A120
SET TIMING ON
PROMPT === 1. 적용 여부 ({Y} = 적용됨)
SELECT {MARK} AS APPLIED_YN FROM DUAL;
PROMPT === 2. 조회 실행 (조회별 소요 초, 결과 행 수. 1회차에 디스크 읽기 시간이 들어 있음)
{run2}
PROMPT === 3. PKG 문장별 누적 소요 (상위 15 · V$SQL 조회 권한이 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT Q.PROGRAM_LINE# AS LINE, Q.SQL_ID, Q.PLAN_HASH_VALUE, SUM(Q.EXECUTIONS) AS EXECS, ROUND(SUM(Q.ELAPSED_TIME) / 1E6, 2) AS ELAPSED_SEC
     , ROUND(SUM(Q.USER_IO_WAIT_TIME) / 1E6, 2) AS IO_SEC, SUM(Q.BUFFER_GETS) AS BUFFER_GETS, SUM(Q.DISK_READS) AS DISK_READS
  FROM V$SQL Q
 WHERE Q.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{pkg}' AND OBJECT_TYPE = 'PACKAGE BODY')
 GROUP BY Q.PROGRAM_LINE#, Q.SQL_ID, Q.PLAN_HASH_VALUE
 ORDER BY ELAPSED_SEC DESC FETCH FIRST 15 ROWS ONLY;
""")
    W('99_ROLLBACK.sql',f"""-- 보관 표 {bak} 의 원문으로 되돌림
{SET}
DECLARE
  N NUMBER := 0;
BEGIN
  FOR R IN (SELECT OBJ_NAME, SRC FROM SCM_MGR.{bak} WHERE OBJ_NAME = '{pkg}') LOOP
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
SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{pkg}' AND OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY') ORDER BY 1;
""")
    print(n,'곳',len(ps),[(a,len(o),len(w)) for a,o,w in ps]); return out
CNT="""      CUR_ID := DBMS_SQL.TO_CURSOR_NUMBER(RC1); N1 := 0;
      WHILE DBMS_SQL.FETCH_ROWS(CUR_ID) > 0 LOOP N1 := N1 + 1; END LOOP;
      DBMS_SQL.CLOSE_CURSOR(CUR_ID);
"""
# ---- SSP0046: 12-09 변경 전 원문(body_before) 기준. 12-09 변경 3곳 + 12-14 변경
before=rd(ROOT/'Doc/PERF_점검/UI/SSP0046/_work/body_before.sql'); asis=rd(H/'PKG_SSP0046.BODY.ASIS.sql'); P=[list(x) for x in J['46']]; D=[]
A,B=before.split('\n'),asis.split('\n')
for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
    if tag=='equal': continue
    a=1
    while before.count('\n'.join(A[i1-a:i2+1]))!=1 or not A[i1-a].strip(): a+=1
    D.append(['12-09 MKT_FCST 기간 범위','\n'.join(A[i1-a:i2+1]),'\n'.join(B[j1-a:j2+1])])
PS46=D+[merge(asis,P,0,1,'SHIP_REQ 적재 품목 구분'),merge(asis,P,2,3,'SHIP_PLAN 적재 품목 구분')]+P[4:]
R46=lambda lst,rep:f"""DECLARE
  V_FR VARCHAR2(8) := TO_CHAR(SYSDATE, 'YYYYMMDD');
  V_TO VARCHAR2(8) := TO_CHAR(SYSDATE + 55, 'YYYYMMDD');
  RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; T0 NUMBER; T1 NUMBER; N1 NUMBER; CUR_ID NUMBER;
BEGIN
  FOR C IN ({lst}) LOOP
    FOR K IN 1 .. {rep} LOOP
      T0 := DBMS_UTILITY.GET_TIME;
      PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST(C.SHT, C.DIV, 'ALL', 'ALL', 'ALL', 'ALL', NULL, NULL, V_FR, V_TO, 'perfchk', RC1, RC2);
{CNT}      T1 := DBMS_UTILITY.GET_TIME;
      ROLLBACK;
      DBMS_OUTPUT.PUT_LINE('[SHIPMENT_REQUEST] ' || C.SHT || ', 사업부 ' || C.DIV || ', ' || V_FR || '~' || V_TO || ', ' || K || '회차 ' || TO_CHAR((T1 - T0) / 100, 'FM9990.00') || '초, 행 ' || N1);
    END LOOP;
  END LOOP;
END;
/
"""
o46=build('PKG_SSP0046',before,PS46,['E20261209-SSP0046MKT','E20261214-SSP0046BOD','E20261214-SSP0046ITEM'],"""-- 12-09 변경 : GT_SSP0046_MKT 적재 때 DM_PLN_MKT_FCST 를 도착일 범위로 먼저 좁힘(전에는 전체 기간을 읽음)
-- 12-14 변경 : 작업 표 GT_SSP0046_PIVOT 의 BOD_ID, NICK_NAME 을 행마다 조회하던 UPDATE → MERGE 1번. 품목 마스터 SCM_MST_ITEM_SN 전체 DISTINCT 2곳 → EXISTS. 품목 별칭은 화면에 나올 품목만 집계""",
 R46("SELECT 'Pack Biz' AS SHT, '81' AS DIV FROM DUAL",1),R46("SELECT 'Pack Biz' AS SHT, '81' AS DIV FROM DUAL UNION ALL SELECT 'Pack Biz', '82' FROM DUAL UNION ALL SELECT 'Cell Biz', '81' FROM DUAL UNION ALL SELECT 'Cell Biz', '40' FROM DUAL",2))
(o46/'20_INDEX.sql').write_text(f"""-- SSP0046 시장 수요 조회용 인덱스 IDX_DM_PLN_MKT_FCST_N4 (DIVISION_ID, SCM_SITE_ID, MEASURE, YYYYMMDD). 사내 ZIOUI1 에는 2026-12-09 적용됨
-- 10_PATCH 다음에 실행. 같은 열 순서의 인덱스가 있으면 만들지 않음. 테이블스페이스는 IDX_DM_PLN_MKT_FCST_N2 와 같은 곳(없으면 PK 와 같은 곳)
-- 되돌림 : DROP INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4
{SET}SET TIMING ON
DECLARE
  N NUMBER; TS VARCHAR2(128);
BEGIN
  SELECT COUNT(*) INTO N
    FROM (SELECT INDEX_NAME, LISTAGG(COLUMN_NAME, ',') WITHIN GROUP (ORDER BY COLUMN_POSITION) AS COLS
            FROM ALL_IND_COLUMNS WHERE TABLE_OWNER = 'SCM_MGR' AND TABLE_NAME = 'DM_PLN_MKT_FCST' GROUP BY INDEX_NAME)
   WHERE COLS LIKE 'DIVISION_ID,SCM_SITE_ID,MEASURE,YYYYMMDD%' OR INDEX_NAME = 'IDX_DM_PLN_MKT_FCST_N4';
  IF N > 0 THEN
    DBMS_OUTPUT.PUT_LINE('[건너뜀] 같은 인덱스가 이미 있음');
  ELSE
    SELECT MAX(TABLESPACE_NAME) KEEP (DENSE_RANK FIRST ORDER BY CASE INDEX_NAME WHEN 'IDX_DM_PLN_MKT_FCST_N2' THEN 1 ELSE 2 END, INDEX_NAME) INTO TS
      FROM ALL_INDEXES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'DM_PLN_MKT_FCST' AND TABLESPACE_NAME IS NOT NULL;
    EXECUTE IMMEDIATE 'CREATE INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4 ON SCM_MGR.DM_PLN_MKT_FCST (DIVISION_ID, SCM_SITE_ID, MEASURE, YYYYMMDD)' || CASE WHEN TS IS NOT NULL THEN ' TABLESPACE ' || TS END || ' ONLINE';
    DBMS_OUTPUT.PUT_LINE('[적용] IDX_DM_PLN_MKT_FCST_N4, 테이블스페이스 ' || TS);
  END IF;
END;
/
SELECT INDEX_NAME, STATUS, VISIBILITY FROM ALL_INDEXES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'DM_PLN_MKT_FCST' ORDER BY 1;
""",encoding='utf-8',newline='\n')
# ---- SSP0060
a6=rd(H/'PKG_SSP0060.BODY.ASIS.sql'); P=[list(x) for x in J['60']]; PS60=[merge(a6,P,0,1,'ESS 생산계획 버전 1개로 읽기')]+P[2:]
R60=lambda top,rep:f"""DECLARE
  V_PS VARCHAR2(8) := TO_CHAR(SYSDATE, 'YYYYMMDD');
  V_TO VARCHAR2(8) := TO_CHAR(SYSDATE + 14, 'YYYYMMDD');
  RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; T0 NUMBER; T1 NUMBER; N1 NUMBER; CUR_ID NUMBER;
BEGIN
  FOR C IN (SELECT DIVISION_ID, COMPANY_ID, CNT
              FROM (SELECT DIVISION_ID, FROM_SITE_COMPANY_ID AS COMPANY_ID, COUNT(*) AS CNT
                         , ROW_NUMBER() OVER (ORDER BY COUNT(*) DESC, DIVISION_ID, FROM_SITE_COMPANY_ID) AS RN
                         , ROW_NUMBER() OVER (PARTITION BY CASE WHEN DIVISION_ID = '82' THEN 1 ELSE 0 END ORDER BY COUNT(*) DESC, FROM_SITE_COMPANY_ID) AS RN82
                      FROM SSP_ANL_SHIP_CONFIRM
                     WHERE YYYYMMDD BETWEEN V_PS AND V_TO AND CHANGE_TYPE = 'C'
                     GROUP BY DIVISION_ID, FROM_SITE_COMPANY_ID)
             WHERE RN <= {top} OR (DIVISION_ID = '82' AND RN82 = 1)
             ORDER BY CNT DESC) LOOP
    FOR K IN 1 .. {rep} LOOP
      T0 := DBMS_UTILITY.GET_TIME;
      PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN(C.DIVISION_ID, C.COMPANY_ID, NULL, V_PS, V_PS, V_TO, NULL, NULL, 'perfchk', 'SSP0060', 'Shipment Plan', 'Y', RC1, RC2);
{CNT}      T1 := DBMS_UTILITY.GET_TIME;
      ROLLBACK;
      DBMS_OUTPUT.PUT_LINE('[SHIPMENT_PLAN] 사업부 ' || C.DIVISION_ID || ', 회사 ' || C.COMPANY_ID || ', ' || V_PS || '~' || V_TO || ', ' || K || '회차 ' || TO_CHAR((T1 - T0) / 100, 'FM9990.00') || '초, 행 ' || N1);
      T0 := DBMS_UTILITY.GET_TIME;
      PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN_DETAIL(P_DIVISION_ID => C.DIVISION_ID, P_COMPANY_ID => C.COMPANY_ID, P_FROM_SITE => NULL, P_ITEM_ID => NULL, P_PRODUCT_LEVEL1 => NULL, P_REQUESTOR => NULL
        , P_TO_SITE => NULL, P_TRANSPORT_MODE => NULL, P_INCOTERMS => NULL, P_FCST_TYPE => NULL, P_PLAN_START_YYYYMMDD => V_PS, P_FROM_YYYYMMDD => V_PS, P_TO_YYYYMMDD => V_TO
        , P_DBL_FLAG => 'N', P_REAL_FLAG => 'Y', P_LANGUAGE => 'KO', P_PROGRAM_ID => 'SSP0060', P_SHEET_NAME => 'Shipment Plan Detail', DEBUG_MODE => 'F', O_RC1 => RC1);
{CNT}      T1 := DBMS_UTILITY.GET_TIME;
      ROLLBACK;
      DBMS_OUTPUT.PUT_LINE('[SHIPMENT_PLAN_DETAIL] 사업부 ' || C.DIVISION_ID || ', 회사 ' || C.COMPANY_ID || ', ' || K || '회차 ' || TO_CHAR((T1 - T0) / 100, 'FM9990.00') || '초, 행 ' || N1);
    END LOOP;
  END LOOP;
END;
/
"""
build('PKG_SSP0060',a6,PS60,['E20261214-SSP0060VER','E20261214-SSP0060DTL'],"""-- 메인 조회 P_SSP0060_GET_SHIPMENT_PLAN : ESS(82) 생산계획 최신 버전 1개를 먼저 정하고 그 버전만 읽음
-- 상세 조회 P_SSP0060_GET_SHIPMENT_PLAN_DETAIL : 변경요청 표 순번을 조회 대상 출하확정 번호만 매김. 이름 조회 함수 7개는 같은 값이면 1번만 부름""",R60(1,1),R60(2,2))
