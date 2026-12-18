# -*- coding: utf-8 -*-
"""CREATE_DATA 속도 개선 클라우드 일괄 패키지 생성(1차 해시 힌트 3곳 + TACT_TIME 바뀐 행만 반영).
A() 치환 프로시저는 SSP0060 패키지 것 재사용, 치환 목록은 20_build_tobe.py, 52_build_tact.py 의 R. 생성 전 FRESH-GATE(사내 DB 원문 = TOBE)"""
import pathlib, runpy, sys, datetime
H = pathlib.Path(__file__).resolve().parent
PKG = 'SCP_CREATE_DATA_PERF_CLOUD_20261217'
OUT = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages') / PKG / 'A_DB'
OUT.mkdir(parents=True, exist_ok=True)
ref = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0060_PERF_CLOUD_20261209/A_DB/10_PATCH.sql').read_text(encoding='utf-8')
s = ref.index('  PROCEDURE W('); e = ref.index('\nBEGIN\n', s)
APROC = ref[s:e]
BK = 'ZB_CRTDATA_PERF_20261217'
GT = 'GT_ANL_TACT_TIME_NEW'
SRCINFO = {'PR_SCP_XLS_PSI_GLOBAL_SMALL': ('2026-12-08 18:16:55', '2026-12-17 11:34'),
           'PR_SCP_XLS_PSI_GLOBAL_SMALL_S': ('2026-12-05 16:12:38', '2026-12-17 11:34'),
           'PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S': ('2026-12-15 11:18:43', '2026-12-17 11:34'),
           'PR_SCP_ANL_TACT_TIME': ('2026-12-05 16:26:55', '2026-12-17 12:52')}
MKS = ['[E20261217-LLHASH]', '[E20261217-PKHASH]', '[E20261217-TACTDIF]', '[E20261217-DS2]']
g1 = runpy.run_path(str(H / '20_build_tobe.py'), run_name='__x__')
g2 = runpy.run_path(str(H / '52_build_tact.py'), run_name='__x__')
RL = {n: [(o, x)] for n, o, x in g1['R']}
RL['PR_SCP_ANL_TACT_TIME'] = list(g2['R'])
NAMES = list(RL)
assert len(NAMES) == 4 and len(RL['PR_SCP_ANL_TACT_TIME']) == 11
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as _P
_t, _c = _P.connect()
LC = {}; MARK = {}
for n in NAMES:
    a = (H / 'src' / f'{n}.ASIS.sql').read_text(encoding='utf-8').replace('\r', '')
    t = (H / 'src' / f'{n}.TOBE.sql').read_text(encoding='utf-8').replace('\r', '')
    b = a
    for o, x in RL[n]:
        assert b.count(o) == 1, (n, o[:60]); b = b.replace(o, x)
    assert b == t, n
    LC[n] = ('%d / %d' % (a.count('\n') + 1, len(a)), '%d / %d' % (t.count('\n') + 1, len(t)))
    MARK[n] = sum(1 for ln in t.split('\n') for m in MKS if m in ln)
    assert sum(1 for ln in a.split('\n') for m in MKS if m in ln) == 0
    # FRESH-GATE: 사내 DB 원문 == 사내 적용본(TOBE)
    _c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=n)
    db = ''.join(r[0] for r in _c.fetchall()).replace('\r', '')
    assert db.rstrip() == t.rstrip(), 'FRESH-GATE 불일치 ' + n
print('FRESH-GATE ok', LC, MARK)
GTDDL = (H / '51_GT_ANL_TACT_TIME_NEW.sql').read_text(encoding='utf-8').strip()
assert "'" not in GTDDL

def strip_tail(t):
    """A() 는 원문 쪽 줄 끝 -- 주석을 건너뛰므로 찾는 문장에서도 줄 끝 -- 주석을 뺌(따옴표 밖만)"""
    out = []
    for ln in t.split('\n'):
        if ln.lstrip().startswith('--'):
            out.append(ln); continue
        q = False; cut = None
        for i, ch in enumerate(ln):
            if ch == "'": q = not q
            elif not q and ln[i:i + 2] == '--':
                cut = i; break
        out.append(ln[:cut].rstrip() if cut is not None else ln)
    return '\n'.join(out)

def A(o, n):
    o = strip_tail(o.rstrip('\n')); n = n.rstrip('\n')
    assert "^'" not in o and "^'" not in n and '--' not in o
    assert len(o.encode('utf-8')) < 32000 and len(n.encode('utf-8')) < 32000
    return f"  A(q'^{o}^', q'^{n}^');\n"

HEAD = """SET DEFINE OFF
SET SQLBLANKLINES ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 220
SET PAGESIZE 500
WHENEVER SQLERROR EXIT FAILURE
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
INL = ', '.join("'%s'" % n for n in NAMES)
APPLIED = " + ".join("(SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE AND INSTR(S.TEXT, '%s') > 0)" % m for m in MKS)
def state(k):
    case = ' '.join(f"WHEN '{n}' THEN '{LC[n][k]}'" for n in NAMES)
    mk = ' '.join(f"WHEN '{n}' THEN {MARK[n] if k else 0}" for n in NAMES)
    return f"""COLUMN OBJECT_NAME FORMAT A36
COLUMN LINES_CHARS FORMAT A16
COLUMN CORP_LINES_CHARS FORMAT A16
SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME AND E.TYPE = O.OBJECT_TYPE) AS ERR_CNT
     , {APPLIED} AS MARK_LINES
     , CASE O.OBJECT_NAME {mk} END AS CORP_MARK
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , CASE O.OBJECT_NAME {case} END AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME IN ({INL})
 ORDER BY 1;
"""
GTSTATE = f"""COLUMN TABLE_NAME FORMAT A30
SELECT T.TABLE_NAME, T.TEMPORARY, T.DURATION
     , (SELECT COUNT(*) FROM ALL_TAB_COLUMNS C WHERE C.OWNER = T.OWNER AND C.TABLE_NAME = T.TABLE_NAME) AS COL_CNT
  FROM ALL_TABLES T
 WHERE T.OWNER = 'SCM_MGR' AND T.TABLE_NAME = '{GT}';
"""
CALLERS = f"""COLUMN NAME FORMAT A36
COLUMN REFERENCED_NAME FORMAT A36
SELECT D.REFERENCED_NAME, D.NAME, D.TYPE, O.STATUS FROM ALL_DEPENDENCIES D, ALL_OBJECTS O
 WHERE D.REFERENCED_OWNER = 'SCM_MGR' AND D.REFERENCED_NAME IN ({INL}) AND D.OWNER = 'SCM_MGR'
   AND O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE
 ORDER BY 1, 2, 3;
"""
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')

(OUT / '00_PRECHECK.sql').write_text(f"""-- CREATE_DATA 속도 개선 적용 전 확인. 조회만 함
{HEAD}
PROMPT === 1. 접속 DB
SELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;
PROMPT === 2. 대상 4개 상태 (VALID. LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 사내 적용 전 원문과 같음. MARK_LINES 0 = 적용 전)
{state(0)}PROMPT === 3. 새 임시 표 {GT} (적용 전 0행. 있으면 10_PATCH 가 만들지 않고 그대로 씀)
{GTSTATE}PROMPT === 4. 부르는 객체 상태
{CALLERS}PROMPT === 5. 지금 이 SP 를 실행 중인 세션 (0행이어야 적용 가능. 조회 권한이 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT S.INST_ID || ',' || S.SID || ',' || S.SERIAL# AS SESSION_INFO, S.STATUS, S.PROGRAM, S.SQL_ID
  FROM GV$SESSION S
 WHERE S.STATUS = 'ACTIVE' AND S.SQL_ID IN (SELECT Q.SQL_ID FROM GV$SQL Q WHERE Q.PROGRAM_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME IN ({INL}) AND OBJECT_TYPE = 'PROCEDURE'));
""", encoding='utf-8')

(OUT / '05_SOURCE_DUMP.sql').write_text(f"""-- 클라우드 대상 4개 원문을 파일로 받음. 조회만 함. 10_PATCH 가 [중지] 로 멈췄을 때만 실행
-- C:\\TRANFILE\\RECEIVE 에 CRTDATA_CLOUD_SRC_20261217.txt 1개가 생김(이름|줄번호|원문). 이 파일을 회신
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
SPOOL C:\\TRANFILE\\RECEIVE\\CRTDATA_CLOUD_SRC_20261217.txt
SELECT '-- ' || O.OBJECT_NAME || ' ' || O.STATUS || ' LAST_DDL=' || TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS')
       || ' LINES=' || (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE)
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME IN ({INL}) AND O.OBJECT_TYPE = 'PROCEDURE'
 ORDER BY O.OBJECT_NAME;
SELECT NAME || '|' || LINE || '|' || RTRIM(RTRIM(TEXT, CHR(10)), CHR(13))
  FROM ALL_SOURCE
 WHERE OWNER = 'SCM_MGR' AND NAME IN ({INL}) AND TYPE = 'PROCEDURE'
 ORDER BY NAME, LINE;
SPOOL OFF
SET FEEDBACK ON
SET HEADING ON
SET PAGESIZE 500
""", encoding='utf-8')

K = len(NAMES)
import re as _re
_tt = (H / 'src' / 'PR_SCP_ANL_TACT_TIME.TOBE.sql').read_text(encoding='utf-8')
REAL_N = len(_re.findall(g2['RE_REAL'], _tt, _re.I))
ORA_RE = "(INTO|UPDATE|FROM|JOIN|,)[[:space:]]*SCP_ANL_TACT_TIME([^_A-Za-z0-9$#.]|$)"
EXTRA = {'PR_SCP_ANL_TACT_TIME': f"""  /* 실제 표 SCP_ANL_TACT_TIME 을 쓰는 문장이 사내 적용본과 같은 {REAL_N}곳인지 확인(다른 문장이 더 있으면 임시 표로 못 옮긴 것이라 멈춤) */
  N := REGEXP_COUNT(SRC, '{ORA_RE}', 1, 'i');
  IF N = {REAL_N} THEN
    W('[일치] 실제 표 쓰는 문장 ' || N || '곳');
  ELSE
    W('[중지] 실제 표 쓰는 문장 ' || N || '곳, 기대 {REAL_N}곳');
    BAD := BAD + 1;
  END IF;
"""}
find = ''
for i, n in enumerate(NAMES, 1):
    find += f"""  /* {i}. {n} : {len(RL[n])}곳 */
  ORG{i} := LOADSRC('{n}');
  SRC := REPLACE(ORG{i}, CHR(13)); CHG := 0;
{''.join(A(o, x) for o, x in RL[n])}{EXTRA.get(n, '')}  SRC{i} := SRC; CHG{i} := CHG;

"""
comp = ''
for i, n in enumerate(NAMES, 1):
    comp += f"""  IF CHG{i} = 0 THEN
    W('[건너뜀] {n} 이미 적용됨');
  ELSIF INUSE('{n}') > 0 THEN
    U := U + 1;
    W('[사용 중] {n} 을 실행 중인 세션이 있어 바꾸지 않음. 06_WAIT_CHECK 3번으로 세션 확인, 배치가 끝난 뒤 10_PATCH 다시 실행');
  ELSE
    INSERT INTO SCM_MGR.{BK} (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
    SELECT '{n}', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME = '{n}'), SYSDATE, ORG{i}
      FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.{BK} B WHERE B.OBJ_NAME = '{n}');
    COMMIT;
    BEGIN
      EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC{i};
      W('[적용] {n}');
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLCODE <> -24344 THEN RAISE; END IF;
        /* 컴파일 오류: 원문으로 되돌림 */
        EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG{i};
        E := E + 1;
        W('[컴파일 오류, 원문 복원] {n}');
    END;
  END IF;

"""
TOT = sum(len(RL[n]) for n in NAMES)
stamps = ''.join(f"-- SOURCE-FRESH: SCM_MGR.{n} PROCEDURE LAST_DDL={SRCINFO[n][0]} FETCHED={SRCINFO[n][1]} DB=ZIOUI1\n" for n in NAMES)
stamps += f"-- SOURCE-FRESH: NEW-OBJECT SCM_MGR.{GT} TABLE FETCHED=2026-12-17 13:05 DB=ZIOUI1\n"
decl = '\n'.join(f"  ORG{i} CLOB; SRC{i} CLOB; CHG{i} NUMBER;" for i in range(1, K + 1))
gtsql = GTDDL.replace('\n', '\n      ')
patch = f"""{stamps}-- PR_SCP_ANL_CREATE_DATA 속도 개선 일괄. PROCEDURE {K}개, 바꿀 곳 {TOT}곳, 새 임시 표 1개. 바꿀 곳을 먼저 전부 찾고 나서 컴파일함. 인덱스 추가 없음
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 프로시저를 하나도 바꾸지 않고 멈춤
-- [E20261217-LLHASH] SMALL, SMALL_S 의 GT_XPGS_LINELOAD 적재 SELECT 에 USE_HASH(M) (AS-IS LEFT HASH JOIN)
-- [E20261217-PKHASH] SMALL_PACK_S 의 CHILD_ITEM_ID MERGE 에 USE_HASH(IA) NO_PUSH_PRED(IA) (AS-IS HASH 추가 의도)
-- [E20261217-TACTDIF] PR_SCP_ANL_TACT_TIME 당월 이후 행을 지우고 다시 넣던 것을 {GT} 에 만든 뒤 바뀐 행만 반영
-- [E20261217-DS2] PR_SCP_ANL_TACT_TIME 본문 첫 줄 세션 동적 표본 2 (임시 표 행 수 추정)
-- 원문은 {BK} 에 보관. 되돌림은 99_ROLLBACK.sql
{HEAD}
DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '{BK}';
  IF N = 0 THEN
    EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.{BK} (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
  END IF;
  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '{GT}';
  IF N = 0 THEN
    EXECUTE IMMEDIATE '{gtsql}';
    DBMS_OUTPUT.PUT_LINE('[생성] {GT}');
  ELSE
    DBMS_OUTPUT.PUT_LINE('[있음] {GT}');
  END IF;
END;
/

DECLARE
  SRC   CLOB;
{decl}
  BAD   NUMBER := 0;
  U     NUMBER := 0;
  N     NUMBER := 0;
  CHG   NUMBER := 0;
  E     NUMBER := 0;

{APROC}

  /* 다른 세션이 실행 중인 프로시저는 컴파일이 최대 15분 기다린 뒤 ORA-04021 로 끝나므로 먼저 확인함. 실행 중(ACTIVE) 세션만 셈. 쉬는(INACTIVE) 세션은 컴파일을 막지 않음(사내 재현 0.1초). V$ACCESS 권한이 없으면 -1(확인 못함, 그대로 컴파일) */
  FUNCTION INUSE(P_NAME VARCHAR2) RETURN NUMBER IS
    C NUMBER;
  BEGIN
    EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID WHERE A.OWNER = ''SCM_MGR'' AND A.OBJECT = :1 AND A.TYPE = ''PROCEDURE'' AND S.STATUS = ''ACTIVE'' AND A.SID <> TO_NUMBER(SYS_CONTEXT(''USERENV'', ''SID''))'
      INTO C USING P_NAME;
    RETURN C;
  EXCEPTION
    WHEN OTHERS THEN
      W('[확인 못함] V$ACCESS 조회 ' || SQLERRM);
      RETURN -1;
  END;

  FUNCTION LOADSRC(P_NAME VARCHAR2) RETURN CLOB IS
    T CLOB;
  BEGIN
    DBMS_LOB.CREATETEMPORARY(T, TRUE);
    FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' AND NAME = P_NAME ORDER BY LINE) LOOP
      DBMS_LOB.WRITEAPPEND(T, LENGTH(R.TEXT), R.TEXT);
    END LOOP;
    IF DBMS_LOB.GETLENGTH(T) = 0 THEN
      RAISE_APPLICATION_ERROR(-20997, P_NAME || ' PROCEDURE 원문 없음');
    END IF;
    RETURN T;
  END;
BEGIN
{find}  IF BAD > 0 THEN
    RAISE_APPLICATION_ERROR(-20999, '원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신');
  END IF;
  W('[바꿀 곳] ' || ({' + '.join(f'CHG{i}' for i in range(1, K + 1))}) || '곳');

{comp}  IF U > 0 THEN
    RAISE_APPLICATION_ERROR(-20996, '실행 중이라 바꾸지 못한 프로시저 ' || U || '개. 위 [사용 중] 줄 확인 뒤 10_PATCH 다시 실행');
  END IF;
  IF E > 0 THEN
    RAISE_APPLICATION_ERROR(-20998, '컴파일 오류 ' || E || '건, 원문으로 되돌림. 위 줄을 회신');
  END IF;
  SELECT COUNT(*) INTO E FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME IN ({INL});
  W('컴파일 오류 ' || E || '건');
END;
/
"""
(OUT / '10_PATCH.sql').write_text(patch, encoding='utf-8')

(OUT / '90_VERIFY.sql').write_text(f"""-- 적용 뒤 확인. 조회만 함
{HEAD}
PROMPT === 1. 상태 (VALID, 오류 0, MARK_LINES 가 CORP_MARK 와 같음. LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문(CR 제외)이 사내 적용본과 같음)
{state(1)}PROMPT === 2. 새 임시 표 {GT} (1행, TEMPORARY Y, DURATION SYS$TRANSACTION, COL_CNT 21)
{GTSTATE}PROMPT === 3. 부르는 객체 상태 (INVALID 면 다음 호출 때 자동 재컴파일됨)
{CALLERS}PROMPT === 4. 보관한 원문 (적용했으면 {K}행. 보관 표가 없으면 ORA-00942 가 나오고 이 항목만 빠짐)
WHENEVER SQLERROR CONTINUE
SELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR.{BK} ORDER BY 1;
""", encoding='utf-8')

(OUT / '99_ROLLBACK.sql').write_text(f"""-- 보관 표 {BK} 의 원문으로 되돌림. 새 임시 표 {GT} 는 남김(원문은 쓰지 않음)
{HEAD}
DECLARE
  N NUMBER := 0;
BEGIN
  FOR R IN (SELECT OBJ_NAME, SRC FROM SCM_MGR.{BK} WHERE OBJ_NAME IN ({INL})) LOOP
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
SELECT OBJECT_NAME, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME IN ({INL}) AND OBJECT_TYPE = 'PROCEDURE' ORDER BY 1;
""", encoding='utf-8')
print('ok', OUT, 'gen', now, 'TOT', TOT)
