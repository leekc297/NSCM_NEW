import sys, os, re
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'tools', 'Analysis', 'verify_query'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'tools', 'DbConn'))
import verify_query as vq
import run_sql

f = dict(id='DMF0082', roots=[('PKG_DMF0082', 'PACKAGE')], deps=[('T_A', 'TABLE')], src=[('PKG_DMF0082', 'PACKAGE BODY', 10, 5)],
         cols={'T_A': [('C1', 'VARCHAR2(10)')]}, syn=[('S_A', 'O', 'T')], wired=[('S1', 'BTN', '/api/x', 'R')], procm=[('PKG_DMF0082.GET_X', 3)],
         sheet=[('COL', 'S1', 5)], menu=1, btncd=2)
body = vq.check_body(f, 30)
codes = re.findall(r"CHK\('([^']+)'", body)
print('CHK order', codes)
print('first CHK = 1', codes[0] == '1')
print('[1] rows 50', 'ROWNUM <= 50' in body.split("CHK('1-1'")[0])
print('[1] per-row 이상', "SELECT '이상|' || TO_CHAR(LOG_ST_DTM" in body.split("CHK('1-1'")[0])
print('[1-1] grouped 정보', "SELECT '정보|' || CNT" in body.split("CHK('1-2'")[0].split("CHK('1-1'")[1])
blocks = [c for c in codes]
noted = re.findall(r"-- \[([^\]]+)\] 결과 1행 = ", body)
print('row notes', noted)
print('every CHK has row note', set(codes) <= set(noted), 'and [4]', '4' in noted)
full = vq.HARNESS.replace('@@SID@@', 'DMF0082').replace('@@VER@@', vq.VER).replace('@@BODY@@', body)
print('lint_f5', vq.lint_f5(full))
print('split blocks', [k for k, _ in run_sql.split_script(full, {})])
rows = vq.parse_vq(['VQ|1|이상|2026-12-03 10:00:00|u|S|B|ORA-01400 x|보낸 값 a', 'VQ|1-1|정보|3건|t|S|B|ORA-01400'])
print('parse_vq', rows)
