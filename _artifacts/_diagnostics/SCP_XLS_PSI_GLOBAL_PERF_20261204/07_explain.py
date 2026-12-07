"""4727줄 개선 전후 문장 EXPLAIN PLAN 비교(임시 테이블 빈 상태, 세션 설정별)
사용: python 07_explain.py  → 07_explain.log
설정: 기본(사내 optimizer_dynamic_sampling 기본값), ds0(동적 표본 끔)"""
import sys, os, re, datetime
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, '06_stmt_equiv.py'), encoding='utf-8').read().split("t, c = P.connect()")[0]
sys.argv = ['x', 'EXPLAIN']
g = {'__file__': os.path.join(D, '06_stmt_equiv.py')}
exec(compile(src, '06', 'exec'), g)
g['log'].close(); os.remove(os.path.join(D, '06_equiv_EXPLAIN.log'))
OLD, NEW = g['OLD'], g['NEW']
out = open(os.path.join(D, '07_explain.log'), 'w', encoding='utf-8')
t, c = P.connect()
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
c.execute("SELECT NAME, VALUE FROM V$PARAMETER WHERE NAME IN ('optimizer_dynamic_sampling','optimizer_adaptive_plans','optimizer_features_enable')")
out.write('%s 사내 설정 %s\n' % (datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), c.fetchall()))
for opt in ('기본', 'ds0'):
    if opt == 'ds0':
        c.execute("ALTER SESSION SET optimizer_dynamic_sampling = 0")
    for tag, s in (('OLD 4727', OLD[0]), ('NEW LINELOAD 적재', NEW[1]), ('NEW 4727', NEW[2])):
        sid = ('E%s%s' % (opt, tag)).replace(' ', '')[:30]
        sid = re.sub(r'[^A-Za-z0-9]', 'X', sid)
        c.execute("DELETE FROM SYS.PLAN_TABLE$ WHERE STATEMENT_ID = :s", s=sid)
        BV = dict(V_DIVISION_ID='81', V_PLAN_START_YYYYMMDD='20261116', P_PLAN_TYPE='MA', V_SEQ=1, V_P_TO_YYYYMMDD='20281112')
        c.execute("EXPLAIN PLAN SET STATEMENT_ID = '%s' INTO SYS.PLAN_TABLE$ FOR %s" % (sid, s), {n: BV[n] for n in set(re.findall(r':(\w+)', s))})
        c.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY('SYS.PLAN_TABLE$', :s, 'BASIC +ROWS +COST +PREDICATE'))", s=sid)
        out.write('\n===== [%s] %s\n' % (opt, tag))
        for r in c.fetchall():
            out.write((r[0] or '') + '\n')
t.rollback()
out.close()
print('ok')
