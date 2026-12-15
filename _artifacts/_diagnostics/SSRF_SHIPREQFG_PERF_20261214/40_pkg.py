import pathlib,json,re,datetime,sys
H=pathlib.Path(__file__).resolve().parent; D=H.parents[1]/'_deploy_packages'; rd=lambda p:open(p,encoding='utf-8',newline='').read().replace('\r\n','\n')
N='PR_SSP_ANL_SHIP_REQ_FG'; BK='ZB_SHIPREQFG_PERF_20261214'; MK='[E20261214-SSRFFG]'
out=D/'SHIP_REQ_FG_PERF_CLOUD_20261214/A_DB'; out.mkdir(parents=True,exist_ok=True); W=lambda f,t:(out/f).write_text(t,encoding='utf-8',newline='\n')
P=json.load(open(H/'pairs.json',encoding='utf-8')); asis=rd(H/(N+'.ASIS.sql')); tobe=rd(H/(N+'.TOBE.sql')); x=asis
for o,w in P: assert x.count(o)==1; x=x.replace(o,w)
assert x==tobe and '`' not in tobe
v=rd(D/'SSP0046_PERF_CLOUD_20261214_V3/A_DB/10_PATCH.sql'); b=v[v.index('SET DEFINE OFF'):]
b=b.replace('PKG_SSP0046',N).replace('PACKAGE BODY','PROCEDURE').replace('ZB_SSP0046_PERF_20261214_V3',BK)
i=b.index("  A(q'`"); j=b.index('  IF BAD > 0 THEN'); calls=''
for o,w in P:
    o=o.rstrip('\n'); w=w.rstrip('\n'); assert len(o)-len(o.lstrip())==len(w)-len(w.lstrip()); calls+=f"  A(q'`{o.strip()}`', q'`{w.strip()}`');\n"
b=b[:i]+calls+'\n'+b[j:]; b=re.sub(r"N?\[건너뜀\] "+N+r" \d+곳",f"[건너뜀] {N} {len(P)}곳",b)
now=datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
W('10_PATCH.sql',f"""-- SOURCE-FRESH: SCM_MGR.{N} PROCEDURE LAST_DDL=2026-11-17 19:30:54 FETCHED=2026-12-14 18:27 DB=ZIOUI1
-- {N} 배치 멈춤 조치. PROCEDURE 1개, 바꿀 곳 {len(P)}곳. 먼저 전부 찾고 나서 컴파일함
-- 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- 선적계획 적재(GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG, SQL_ID fcwu6xza8mtxu) : 뷰 SCP_OPT_SHIPMENT_PLAN_PEGGING_V, SCP_OPT_SHIPMENT_PLAN_V 대신 원장 SCP_EGN_OTPT_SIPM_M 을 바로 읽음
-- 힌트, 인덱스 추가 없음. 원문은 {BK} 에 보관. 되돌림은 99_ROLLBACK.sql
"""+b)
SET=b[:b.index('\nDECLARE')].strip()+'\n'
ST=f"""SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , (SELECT NVL(MAX(CASE WHEN INSTR(S.TEXT, '{MK}') > 0 THEN 'Y' END), 'N') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS APPLIED_YN
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , CASE O.OBJECT_NAME WHEN '{N}' THEN '__LC__' END AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME IN ('{N}', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_OPTRUN')
 ORDER BY 1;
"""
lc=lambda s:f"{len(s.splitlines())} / {len(s)}"
COL="COLUMN OBJECT_NAME FORMAT A30\nCOLUMN LINES_CHARS FORMAT A18\nCOLUMN CORP_LINES_CHARS FORMAT A18\nCOLUMN ERR_TEXT FORMAT A120\nCOLUMN NAME FORMAT A30\nCOLUMN START_TIME FORMAT A20\nCOLUMN SESSION_INFO FORMAT A24\nCOLUMN PROGRAM FORMAT A30\nCOLUMN DESCRIPTION FORMAT A70\nCOLUMN LOG_TYPE FORMAT A10\n"
W('00_PRECHECK.sql',f"-- 적용 전 확인. 조회만 함\n{SET}{COL}PROMPT === 1. 접속 DB\nSELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;\nPROMPT === 2. 대상 상태 ({N} 의 APPLIED_YN 이 N 이면 적용 대상)\n"+ST.replace('__LC__',lc(asis))+f"""PROMPT === 3. 오류가 남은 배치 SP 의 컴파일 오류 (0행이 정상)
SELECT NAME, LINE, SUBSTR(TEXT, 1, 120) AS ERR_TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME IN ('{N}', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_OPTRUN') ORDER BY NAME, SEQUENCE;
PROMPT === 4. 지금 이 SP 를 실행 중인 세션 (0행이어야 적용 가능. 조회 권한이 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT S.INST_ID || ',' || S.SID || ',' || S.SERIAL# AS SESSION_INFO, S.STATUS, S.PROGRAM, S.SQL_ID
  FROM GV$SESSION S
 WHERE S.STATUS = 'ACTIVE' AND S.SQL_ID IN (SELECT Q.SQL_ID FROM GV$SQL Q WHERE Q.PROGRAM_ID = (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{N}' AND OBJECT_TYPE = 'PROCEDURE'));
""")
W('90_VERIFY.sql',f"-- 적용 뒤 확인. 조회만 함\n{SET}{COL}PROMPT === 1. 상태 ({N} 이 VALID, 오류 0, APPLIED_YN = Y. LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문이 사내 적용본과 같음)\n"+ST.replace('__LC__',lc(tobe))+f"""PROMPT === 2. 컴파일 오류 (0행이 정상)
SELECT NAME, LINE, SUBSTR(TEXT, 1, 120) AS ERR_TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME IN ('{N}', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_OPTRUN') ORDER BY NAME, SEQUENCE;
PROMPT === 3. 보관한 원문 (적용했으면 1행)
WHENEVER SQLERROR CONTINUE
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{BK};
""")
# 95 : 새 적재 문장의 SELECT 만 실행
q=tobe[tobe.index("      SELECT X.DIVISION_ID\n           , X.PLAN_START_YYYYMMDD\n"):]; q=q[:q.index(';')]; g=tobe[tobe.index('      SELECT DISTINCT M.PLAN_ID'):]; g=g[:g.index(';')+1]
q=re.sub(r"/\*.*?\*/","",q,flags=re.S); q='\n'.join(l.rstrip() for l in q.split('\n') if l.strip())
W('95_PERF_CHECK.sql',f"""-- 새 적재 문장 속도 점검. 조회만 함. 최신 확정(FN) 주간 계획으로 적재 SELECT 만 실행하고 자료는 쓰지 않음
{SET}{COL}PROMPT === 1. 적재 SELECT 소요 (사업부별 1줄. 조치 전에는 81_ST 가 2시간 58분 넘게 끝나지 않음)
DECLARE
  V_DIVISION_ID VARCHAR2(30 CHAR); V_SCP_PLAN_START_YYYYMMDD VARCHAR2(8 CHAR); V_SCP_PLAN_TYPE VARCHAR2(10 CHAR); V_SCP_SEQ PLS_INTEGER;
  V_SCP_PLAN_TAB SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST(); N NUMBER; Q NUMBER; T0 NUMBER;
BEGIN
  FOR R IN (SELECT * FROM (SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, SUBSTR(A.PLAN_TYPE, 1, 10) AS PLAN_TYPE, A.PLAN_SEQ, A.PLAN_ID
                                , ROW_NUMBER() OVER (PARTITION BY A.DIVISION_ID ORDER BY A.PLAN_START_YYYYMMDD DESC, A.PLAN_SEQ DESC) AS RN
                             FROM SCP_PLAN_VERSION_V A WHERE A.PLAN_CYCLE = 'WEEKLY' AND A.PLAN_TYPE = 'FN') WHERE RN = 1 ORDER BY DIVISION_ID) LOOP
    V_DIVISION_ID := R.DIVISION_ID; V_SCP_PLAN_START_YYYYMMDD := R.PLAN_START_YYYYMMDD; V_SCP_PLAN_TYPE := R.PLAN_TYPE; V_SCP_SEQ := R.PLAN_SEQ; T0 := DBMS_UTILITY.GET_TIME;
{g}
      SELECT COUNT(*), SUM(QTY) INTO N, Q FROM (
{q}
      );
    DBMS_OUTPUT.PUT_LINE('[적재] ' || R.DIVISION_ID || ', PLAN_ID ' || R.PLAN_ID || ', ' || R.PLAN_START_YYYYMMDD || '-' || R.PLAN_TYPE || '-' || R.PLAN_SEQ || ', 원장 계획 ' || V_SCP_PLAN_TAB.COUNT || '개, ' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9990.00') || '초, 행 ' || N || ', 수량 ' || Q);
  END LOOP;
END;
/
PROMPT === 2. 오늘 배치 로그 (배치를 다시 실행한 뒤 보면 START, TXN, END 가 나옴)
SELECT TO_CHAR(EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS') AS START_TIME, PROGRAM_NAME AS OBJECT_NAME, LOG_TYPE, SUBSTR(DESCRIPTION, 1, 70) AS DESCRIPTION
  FROM SCM_SYS_LOG_BATCH
 WHERE PROGRAM_NAME IN ('{N}', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_PLN_PEGGING_PLAN') AND EVENT_DATE >= TRUNC(SYSDATE)
 ORDER BY EVENT_DATE;
""")
W('05_SOURCE_DUMP.sql',rd(D/'SSP0046_PERF_CLOUD_20261214_V3/A_DB/05_SOURCE_DUMP.sql').replace('PKG_SSP0046',N).replace('PACKAGE BODY','PROCEDURE').replace('SSP0046_CLOUD_BODY_20261214_V3','SHIP_REQ_FG_CLOUD_SOURCE_20261214'))
r=rd(D/'SSP0046_PERF_CLOUD_20261214_V3/A_DB/99_ROLLBACK.sql').replace("IN ('PACKAGE', 'PACKAGE BODY')","= 'PROCEDURE'").replace('PKG_SSP0046',N).replace('ZB_SSP0046_PERF_20261214_V3',BK); W('99_ROLLBACK.sql',r)
for f in sorted(out.iterdir()): print(f.name,f.stat().st_size,[l for l in f.read_text(encoding='utf-8').split('\n') if 'SSP0046' in l or 'PACKAGE' in l][:3])
