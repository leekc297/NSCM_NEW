# R322 자기 시험 2: 99_ROLLBACK 이 컬럼이 바뀐 영구 테이블을 DROP 하지 않고 MANUAL 만 내는지
import os, sys, datetime
sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_diagnostics/R322_20261203')
sys.path.insert(0, r'C:/Projects/NSCM/tools/CloudPkg')
import cloud_pkg as cp
import t_sync_util as u

T = 'ZT_R322_R'
c, cur = u.conn()
u.drop(cur, T)
cur.execute(f"CREATE TABLE {T} (A VARCHAR2(10))")
cur.execute(f"INSERT INTO {T} VALUES ('keep')"); c.cx.commit()
mk = u.mk
D = {'tables': {T: {'temp': False, 'duration': None, 'cols': [mk('A', 'VARCHAR2', 50, 'B')], 'idx': [], 'pk': None, 'sig': '', 'ddl': ''}},
     'grants': [], 'seq_ddl': {}, 'names': [T], 'objects': [], 'deps': []}
ctx = {'ID': 'R322', 'db': 'X', 'host': 'X', 'fetched': 'X', 'pkg': 'T', 'built': datetime.datetime.now(), 'tag': 'R322T'}
b05, r99 = cp.build_05_99(ctx, D, [], [T], [])
print('05', u.run_text(c, cur, b05))
print('10', u.run_text(c, cur, cp.build_10(ctx, D, [T], [])))
print('99', u.run_text(c, cur, r99))
cur.execute(f"SELECT A FROM {T}"); print('DATA_AFTER_99', cur.fetchall())
print('COLS', u.cols(cur, T))
for z in ('ZB_R322T_OBJ', 'ZB_R322T_TAB', 'ZB_R322T_IDX'):
    u.drop(cur, z)
u.drop(cur, T)
cur.execute("SELECT COUNT(*) FROM USER_TABLES WHERE TABLE_NAME IN ('ZT_R322_R','ZB_R322T_OBJ','ZB_R322T_TAB','ZB_R322T_IDX')")
print('LEFT', cur.fetchone()[0])
