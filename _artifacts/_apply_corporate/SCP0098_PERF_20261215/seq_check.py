# 화면처럼 같은 세션 연속 조회(호출마다 COMMIT, 임시 표 행이 세션에 남음) 시간. 메인 조회 프로시저는 임시 표에만 씀(확인함)
import sys, time, json
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
out = {}
for mode in ('base', 'ds0'):
    for pkg in ('PKG_SCP0098', 'PKG_SCP0098_T'):
        cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
        cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
        if mode == 'ds0': cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
        r = []
        for i in range(3):
            o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
            kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
            t0 = time.time(); cur.callproc(pkg + '.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); t1 = time.time()
            c = o1.getvalue(); c.arraysize = 2000; n = len(c.fetchall()); t2 = time.time()
            cx.commit()
            r.append((round(t1 - t0, 2), round(t2 - t1, 2), n))
        cur.execute('select count(*) from gt_scp0098_capa_ymd_calc'); left = cur.fetchone()[0]
        cur.execute('delete from gt_scp0098_capa_ymd_calc'); cur.execute('delete from gt_scp0098_capa_ymd'); cx.commit(); cx.close()
        out[mode + ':' + pkg] = dict(runs=r, calc_rows_left=left)
        print(mode, pkg, r, 'CALC 남은 행', left, flush=True)
json.dump(out, open('seq_check.json', 'w'), indent=1)
