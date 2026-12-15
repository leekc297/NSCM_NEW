# -*- coding: utf-8 -*-
"""SCP0049 P_GET_CAPA 결과 동등성·시간 측정 (사내 ZIOUI1)
  python eq_check.py <tag>   -> eq_<tag>.json
조건마다 O_RC 전체 행의 해시(순서 그대로, 정렬 후), 행 수, 칸 수, 프로시저·읽기 초.
세션 2종: 기본, 클라우드 설정 흉내(optimizer_dynamic_sampling 0).
"""
import sys, os, io, json, time, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
import oracledb

BASE = dict(P_TODAY_YYYYMMDD='20261213', P_FROM_YYYYMM='202612', P_TO_YYYYMM='202712', P_DIVISION_ID='81',
            P_GROUP='A', P_PLANT_ID='ALL', P_FACTORY_ID='ALL', P_VERSION_ID='Current', P_LINE_ID='ALL',
            P_OPERATION_ID='ALL', P_MODEL_ID='ALL', P_ITEM_ID='ALL', P_NICK_NAME='ALL', P_BUCKET='M',
            P_CHECK_LOSS='N', P_CHECK_LINE='Y', P_CHECK_TACT='Y', P_CHECK_YIELD='Y', P_CHECK_EMPTY='N',
            P_USER_ID=None, P_USER_AUTH='ADMIN', P_SEARCH_TYPE='CAPA', P_DEBUG_MODE='F')
CASES = [
    ('C1_log_202612_202712', {}),
    ('C2_202612_202705', dict(P_TO_YYYYMM='202705')),
    ('C3_EXCEL_admin', dict(P_SEARCH_TYPE='EXCEL', P_USER_AUTH='SCM PI ADMIN', P_USER_ID='minyonglee1')),
    ('C4_EXCEL_DAY', dict(P_SEARCH_TYPE='EXCEL_DAY')),
    ('C5_loss_empty', dict(P_CHECK_LOSS='Y', P_CHECK_EMPTY='Y')),
    ('C6_81_ALL', dict(P_GROUP='ALL')),
    ('C7_40_ALL', dict(P_DIVISION_ID='40', P_GROUP='ALL')),
]


def run(cur, kw):
    rc = [cur.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    p = dict(kw); p.update(O_RC=rc[0], O_RC2=rc[1], O_RC3=rc[2], O_RESULT_CURSOR=rc[3])
    t0 = time.time(); cur.callproc('PKG_SCP0049.P_GET_CAPA', keyword_parameters=p); t1 = time.time()
    c = rc[0].getvalue(); c.arraysize = 2000
    rows = c.fetchall(); t2 = time.time()
    cols = len(c.description) if c.description else 0
    ser = [repr(r) for r in rows]
    h1 = hashlib.sha1('\n'.join(ser).encode('utf-8')).hexdigest()
    h2 = hashlib.sha1('\n'.join(sorted(ser)).encode('utf-8')).hexdigest()
    other = []
    for v in rc[1:]:
        x = v.getvalue()
        try:
            other.append(repr(x.fetchall()))
        except Exception as e:
            other.append('ERR ' + str(e))
    return dict(rows=len(rows), cols=cols, hash_order=h1, hash_sorted=h2, proc_s=round(t1 - t0, 2),
                fetch_s=round(t2 - t1, 2), other=hashlib.sha1('|'.join(other).encode('utf-8')).hexdigest())


def main(tag):
    cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
    cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
    cur.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
    out = {}
    for mode in ('base', 'ds0'):
        if mode == 'ds0':
            cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
        for name, ov in CASES:
            if mode == 'ds0' and name not in ('C1_log_202612_202712', 'C6_81_ALL', 'C7_40_ALL'):
                continue
            kw = dict(BASE); kw.update(ov)
            try:
                r = run(cur, kw)
            except Exception as e:
                r = dict(error=str(e))
            cx.rollback()
            out[mode + ':' + name] = r
            print(mode, name, json.dumps(r, ensure_ascii=False), flush=True)
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'eq_%s.json' % tag)
    io.open(p, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
    print('OUT', p)


if __name__ == '__main__':
    main(sys.argv[1])
