import sys, subprocess, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
T = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_5/selftest'
a = dbconn.connect('tobe', write=True).cursor()
for t in ('ZZ49_A', 'ZZ49_L'):
    try: a.execute('DROP TABLE SCM_MGR.%s PURGE' % t)
    except Exception: pass
a.execute('CREATE GLOBAL TEMPORARY TABLE SCM_MGR.ZZ49_A ON COMMIT PRESERVE ROWS AS SELECT * FROM SCM_MGR.GT_SCP0049_ALL WHERE 1 = 0')
a.execute('CREATE GLOBAL TEMPORARY TABLE SCM_MGR.ZZ49_L ON COMMIT PRESERVE ROWS AS SELECT * FROM SCM_MGR.GT_SCP0049_LTY WHERE 1 = 0')
a.execute('CREATE INDEX SCM_MGR.ZZ49_IX_A ON SCM_MGR.ZZ49_A (DIVISION_ID, COMPANY_ID, SITE_ID, PLANT_ID, FACTORY_ID, LINE_ID, ELECTRODE_TYPE, OPERATION_ID, LOSS_CODE, ITEM_ID)')
a.execute('CREATE INDEX SCM_MGR.ZZ49_IX_L ON SCM_MGR.ZZ49_L (LOSS_CODE, DIVISION_ID, COMPANY_ID, SITE_ID, PLANT_ID, FACTORY_ID, LINE_ID, ELECTRODE_TYPE, OPERATION_ID, ITEM_ID)')
bx = dbconn.connect('tobe', write=True); b = bx.cursor()
b.execute("INSERT INTO SCM_MGR.ZZ49_A (DIVISION_ID) VALUES ('40')"); b.execute('DELETE FROM SCM_MGR.ZZ49_A'); bx.commit()
def run(tag, f):
    t0 = time.time()
    r = subprocess.run([sys.executable, r'C:/Projects/NSCM/tools/DbConn/run_sql.py', f], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
    print('=====', tag, round(time.time() - t0, 2), 's rc', r.returncode); print((r.stdout + r.stderr).strip()[-1500:])
run('A 사용 세션 있음', T + '/30_test.sql')
bx.close()
run('B 세션 닫은 뒤', T + '/30_test.sql')
run('C 다시 실행', T + '/30_test.sql')
run('D 되돌리기', T + '/99_test.sql')
run('E 되돌리기 다시', T + '/99_test.sql')
for t in ('ZZ49_A', 'ZZ49_L'): a.execute('DROP TABLE SCM_MGR.%s PURGE' % t)
print('cleanup OK')
