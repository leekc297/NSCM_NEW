# 통계 수준 ALL 로 1회 호출 후 DISPLAY_CURSOR ALLSTATS LAST
import sys, runpy, oracledb
sys.argv = ['03_measure.py'] + sys.argv[1:4] + ['1']
import builtins
src = open('03_measure.py', encoding='utf-8').read().replace('cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")', 'cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); cur.execute("ALTER SESSION SET STATISTICS_LEVEL=ALL")')
g = {'__file__': __file__}; exec(compile(src, '03_measure.py', 'exec'), g)
cur = g['cur']; sqlid = sys.argv[4] if len(sys.argv) > 4 else None
cur.execute("SELECT SQL_ID, CHILD_NUMBER FROM V$SQL WHERE PROGRAM_ID=:o ORDER BY LAST_ACTIVE_TIME DESC FETCH FIRST 1 ROWS ONLY", o=g['oid']); sid_, ch = cur.fetchone()
cur.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:s, :c, 'ALLSTATS LAST'))", s=sid_, c=ch)
for r in cur.fetchall(): print(r[0])
