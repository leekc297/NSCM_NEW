"""사내 ZIOUI1 적용, 원복 (FRESH-GATE)
  python 09_apply_tuning.py apply    현재 DB 원문 == ASIS 일 때만 TOBE 컴파일
  python 09_apply_tuning.py restore  현재 DB 원문 == TOBE 일 때만 ASIS 컴파일
끝에 STATUS, ALL_ERRORS, 원문 == 대상 파일 확인"""
import sys, os, datetime
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
D = os.path.dirname(os.path.abspath(__file__))
NAME = 'PR_SCP_XLS_PSI_GLOBAL'
mode = sys.argv[1]
asis = open(os.path.join(D, NAME + '.ASIS.sql'), encoding='utf-8', newline='').read()
tobe = open(os.path.join(D, NAME + '.TOBE.sql'), encoding='utf-8', newline='').read()
src, dst = (asis, tobe) if mode == 'apply' else (tobe, asis)
log = open(os.path.join(D, '09_%s.log' % mode), 'a', encoding='utf-8')


def w(s):
    s = '%s %s' % (datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), s)
    print(s, flush=True); log.write(s + '\n')


def cur_src(c):
    c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=NAME)
    return ''.join(r[0] or '' for r in c.fetchall())


t, c = P.connect()
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
now = cur_src(c)
if now.replace('\r', '') != src.replace('\r', ''):
    w('FRESH-GATE 실패: 현재 DB 원문이 %s 기준 파일과 다름. 중단' % ('ASIS' if mode == 'apply' else 'TOBE'))
    sys.exit(2)
c.execute('CREATE OR REPLACE ' + dst)
c.execute("SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=NAME)
meta = c.fetchone()
c.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n", n=NAME)
err = c.fetchone()[0]
same = cur_src(c).replace('\r', '') == dst.replace('\r', '')
c.execute("SELECT COUNT(*), SUM(ORA_HASH(TEXT)) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE'", n=NAME)
lines, h = c.fetchone()
c.execute("""SELECT D.NAME, D.TYPE, O.STATUS FROM ALL_DEPENDENCIES D JOIN ALL_OBJECTS O ON O.OWNER=D.OWNER AND O.OBJECT_NAME=D.NAME AND O.OBJECT_TYPE=D.TYPE
             WHERE D.REFERENCED_OWNER='SCM_MGR' AND D.REFERENCED_NAME=:n AND O.STATUS<>'VALID'""", n=NAME)
inv = c.fetchall()
w('%s %s status=%s ddl=%s errors=%d source==%s lines=%s orahash=%s invalid_callers=%s' % (mode, NAME, meta[0], meta[1], err, 'TOBE' if mode == 'apply' else 'ASIS', lines, h, inv) + ('' if same else ' 원문 불일치'))
