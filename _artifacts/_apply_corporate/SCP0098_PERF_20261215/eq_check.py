# -*- coding: utf-8 -*-
"""SCP0098 P_GET_CAPA_MOBILITYIT 결과 동등성·시간 (사내 ZIOUI1)
  python eq_check.py <패키지명> <tag> [ds0]  -> eq_<tag>.json
조건마다 O_RC 전체 행 해시(순서 그대로, 정렬 후), 행 수, 칸 이름 해시, 프로시저·읽기 초, O_RESULT_CURSOR 값."""
import sys, os, io, json, time, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
BASE = dict(P_TODAY_YYYYMMDD='20261213', P_FROM_YYYYMMDD='20261201', P_TO_YYYYMMDD='20271231', P_DIVISION_ID='40',
            P_PLANT_ID='', P_LINE_ID='', P_OPERATION_ID='', P_MODEL_ID='', P_ITEM_ID='', P_NICK_NAME='', P_BUCKET='M',
            P_USER_ID='jaehun_cho', P_DEBUG_MODE='F')
CASES = [
    ('C1_log_20261201_20271231', {}),
    ('C2_2026H1_work', dict(P_TODAY_YYYYMMDD='20260105', P_FROM_YYYYMMDD='20260101', P_TO_YYYYMMDD='20260731')),
    ('C3_2024_work', dict(P_TODAY_YYYYMMDD='20240401', P_FROM_YYYYMMDD='20240101', P_TO_YYYYMMDD='20241231')),
    ('C4_2023_work', dict(P_TODAY_YYYYMMDD='20230101', P_FROM_YYYYMMDD='20230101', P_TO_YYYYMMDD='20231231')),
    ('C5_line_M6L28', dict(P_LINE_ID='M6L28,M2C06')),
    ('C6_2025_work', dict(P_TODAY_YYYYMMDD='20250601', P_FROM_YYYYMMDD='20250101', P_TO_YYYYMMDD='20251231')),
]

def run(cur, pkg, kw):
    o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
    p = dict(kw); p.update(O_RC=o1, O_RESULT_CURSOR=o2)
    t0 = time.time(); cur.callproc(pkg + '.P_GET_CAPA_MOBILITYIT', keyword_parameters=p); t1 = time.time()
    c = o1.getvalue(); c.arraysize = 2000; rows = c.fetchall(); t2 = time.time()
    names = [d[0] for d in c.description] if c.description else []
    ser = [repr(r) for r in rows]
    res = o2.getvalue().fetchall()
    nn = sum(1 for r in rows for v in r if v is not None)
    return dict(rows=len(rows), cols=len(names), nonnull=nn, names=hashlib.sha1('|'.join(names).encode()).hexdigest(),
                hash_order=hashlib.sha1('\n'.join(ser).encode('utf-8')).hexdigest(),
                hash_sorted=hashlib.sha1('\n'.join(sorted(ser)).encode('utf-8')).hexdigest(),
                proc_s=round(t1 - t0, 2), fetch_s=round(t2 - t1, 2), result=repr(res))

def main(pkg, tag, mode):
    cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
    cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
    if mode == 'ds0':
        cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
    out = {}
    for name, ov in CASES:
        kw = dict(BASE); kw.update(ov)
        try:
            r = run(cur, pkg, kw)
        except Exception as e:
            r = dict(error=str(e))
        cx.rollback()
        out[name] = r
        print(name, json.dumps(r, ensure_ascii=False), flush=True)
    io.open('eq_%s.json' % tag, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else '')
