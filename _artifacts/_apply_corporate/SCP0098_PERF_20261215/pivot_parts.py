# 같은 세션에서 PKG 호출로 임시 표 채운 뒤 결과 피벗 문장과 그 부분만 따로 시간 측정
import sys, time, io, re
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
if 'ds0' in sys.argv: cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw)
o1.getvalue().close()
cur.execute("select sql_fulltext from v$sql where sql_id='f5sr77z6m7w06' and rownum=1"); full = cur.fetchone()[0].read()
io.open('pivot_full.sql','w',encoding='utf-8').write(full)
i = full.index('FROM ( '); 
# 계산 조회문 = 'FROM ( ' 뒤 ~ 짝 괄호
depth=0; j=i+5
for k in range(i+5, len(full)):
    c=full[k]
    if c=='(': depth+=1
    elif c==')':
        depth-=1
        if depth==0: j=k; break
calc = full[i+7:j]
io.open('calc_only.sql','w',encoding='utf-8').write(calc)
def t(name, sql, fetch=True):
    t0=time.time(); c=cx.cursor(); c.arraysize=2000; c.execute(sql); n=len(c.fetchall()) if fetch else 0; print(name, round(time.time()-t0,2), n, flush=True)
for r in range(2):
    t('full', full)
    t('calc count', 'select count(*) from (' + calc + ')')
print('calc len', len(calc), 'full len', len(full))
