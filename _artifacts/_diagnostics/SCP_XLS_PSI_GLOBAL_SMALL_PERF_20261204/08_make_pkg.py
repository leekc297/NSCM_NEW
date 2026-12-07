"""SMALL 클라우드 패키지 00, 90, 99 와 sqlplus 리허설 도구 생성
사용: python 08_make_pkg.py [C1 C2]  (C1, C2 = 사내 적용본 줄 수 / 글자 수. 없으면 90 에 @C1@ 자리표시)"""
import sys, os
ROOT = r'C:\Projects\NSCM'
SRC = os.path.join(ROOT, r'_artifacts\_deploy_packages\SCP_XLS_PSI_GLOBAL_PERF_CLOUD_20261204\A_DB')
PK = os.path.join(ROOT, r'_artifacts\_deploy_packages\SCP_XLS_PSI_GLOBAL_SMALL_PERF_CLOUD_20261204\A_DB')
D = os.path.dirname(os.path.abspath(__file__))
C1, C2 = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ('@C1@', '@C2@')
ZB = 'ZB_SCP_XLS_PSI_GLOBAL_SMALL_20261204'


def wr(name, text):
    open(os.path.join(PK, name), 'w', encoding='utf-8', newline='\n').write(text)


wr('99_ROLLBACK.sql', open(os.path.join(SRC, '99_ROLLBACK.sql'), encoding='utf-8').read().replace('ZB_SCP_XLS_PSI_GLOBAL_20261204', ZB))
HEAD = ("SET DEFINE OFF\nSET SQLBLANKLINES ON\nSET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 220\nSET PAGESIZE 500\n"
        "WHENEVER SQLERROR EXIT FAILURE\nALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n\n")
N = "('PR_SCP_XLS_PSI_GLOBAL_SMALL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S')"
STAT = ("SELECT O.OBJECT_NAME, O.STATUS, TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL\n"
        "     , (SELECT COUNT(*) FROM ALL_ERRORS E WHERE E.OWNER = O.OWNER AND E.NAME = O.OBJECT_NAME) AS ERR_CNT\n"
        "     , NVL((SELECT MAX('Y') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TEXT LIKE '%[E20261204-DS2]%'), 'N') AS DS2_YN\n"
        "     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(S.TEXT)) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = 'PROCEDURE') AS LINES_CHARS\n"
        "     @EXTRA@\n  FROM ALL_OBJECTS O\n WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE = 'PROCEDURE' AND O.OBJECT_NAME IN " + N + "\n ORDER BY 1;\n")
wr('00_PRECHECK.sql', "-- PR_SCP_XLS_PSI_GLOBAL_SMALL 동적 표본 설정 적용 전 확인. 조회만 함\n" + HEAD
   + "PROMPT === 1. 접속 DB\nSELECT SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') AS NOW FROM DUAL;\n"
   + "PROMPT === 2. 지금 이 프로시저를 실행 중인 세션 (0행일 때 적용)\nSELECT S.INST_ID, S.SID, S.MODULE, S.LAST_CALL_ET FROM GV$SESSION S\n"
   + " WHERE S.STATUS = 'ACTIVE' AND S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME IN ('PR_SCP_XLS_PSI_GLOBAL_SMALL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S', 'PKG_SCP0134', 'PR_SCP_ENG_CONTROL'));\n"
   + "PROMPT === 3. 대상 프로시저 상태 (VALID, DS2_YN N. 사내 적용 전 원문 6539줄, 8800줄)\n" + STAT.replace('@EXTRA@', ''))
wr('90_VERIFY.sql', "-- 적용 뒤 확인. 조회만 함\n" + HEAD
   + "PROMPT === 1. 상태 (VALID, 오류 0, DS2_YN Y. LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문 전체가 사내 적용본과 같음)\n"
   + STAT.replace('@EXTRA@', ", DECODE(O.OBJECT_NAME, 'PR_SCP_XLS_PSI_GLOBAL_SMALL', '%s', '%s') AS CORP_LINES_CHARS" % (C1, C2))
   + "PROMPT === 2. 부르는 객체 중 INVALID (0행이어야 함)\nSELECT D.OWNER, D.NAME, D.TYPE\n"
   + "  FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER = D.OWNER AND O.OBJECT_NAME = D.NAME AND O.OBJECT_TYPE = D.TYPE\n"
   + " WHERE D.REFERENCED_OWNER = 'SCM_MGR' AND O.STATUS <> 'VALID' AND D.REFERENCED_NAME IN " + N + ";\n"
   + "PROMPT === 3. 보관한 원문 (2행)\nSELECT OBJ_NAME, TO_CHAR(LAST_DDL, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL, TO_CHAR(SAVED_AT, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT, DBMS_LOB.GETLENGTH(SRC) AS CHARS FROM SCM_MGR."
   + ZB + " ORDER BY 1;\n")
r = open(os.path.join(ROOT, r'_artifacts\_diagnostics\SCP_XLS_PSI_GLOBAL_PERF_20261204\12_sqlplus_test.py'), encoding='utf-8').read()
r = r.replace('SCP_XLS_PSI_GLOBAL_PERF_CLOUD_20261204/A_DB', 'SCP_XLS_PSI_GLOBAL_SMALL_PERF_CLOUD_20261204/A_DB').replace("NAME = 'PR_SCP_XLS_PSI_GLOBAL'", "NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL'")
r = r[:r.index('t, c = P.connect()\nc.execute("SELECT TEXT')] + "print('== 전체', 'OK' if ok_all else 'FAIL')\n"
open(os.path.join(D, '09_sqlplus_test.py'), 'w', encoding='utf-8', newline='').write(r)
print('ok', os.listdir(PK))
