# -*- coding: utf-8 -*-
"""ds0 세션에서 C7(사업부 40 묶음 ALL) 실행 뒤 결과 조회문 실행계획(ALLSTATS LAST) 저장. python plan_check.py <tag>"""
import sys, io
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, '.')
import dbconn, eq_check
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); cur.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0'); cur.execute('ALTER SESSION SET STATISTICS_LEVEL = ALL')
kw = dict(eq_check.BASE); kw.update(P_DIVISION_ID='40', P_GROUP='ALL')
r = eq_check.run(cur, kw); print(r)
cur.execute("""SELECT sql_id, child_number, buffer_gets, ROUND(elapsed_time/1e6,2) FROM v$sql
 WHERE sql_text LIKE ' SELECT%XA.EDITORBLE_YN%'
 ORDER BY last_active_time DESC FETCH FIRST 1 ROWS ONLY""")
sid, ch, bg, el = cur.fetchone(); print('SQL', sid, ch, bg, el)
cur.execute("SELECT plan_table_output FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:1, :2, 'ALLSTATS LAST'))", [sid, ch])
txt = '\n'.join(x[0] or '' for x in cur); io.open('plan_%s.txt' % sys.argv[1], 'w', encoding='utf-8').write(txt)
cx.rollback(); cx.close()
