# -*- coding: utf-8 -*-
"""PR_SSP_PLN_SHIP_PLAN_CUTOFF 당일(20261203) 실행용 입력 생성 · 사내 ZIOUI1
원본 = CUTOFF 20261119 묶음(11개 법인 전부 처리된 마지막 일자), 일자 +13일 이동 복사.
  python 01_seed_today.py check   : 대상 일자 기존 행 수만 조회(변경 없음)
  python 01_seed_today.py apply   : 백업 표 생성 → 복사·갱신 → 건수 확인 → COMMIT
  python 01_seed_today.py rollback: 생성 행 삭제 + 백업 표에서 원복
"""
import sys, time, datetime
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

SHIFT = 13
TAG = 'PERF1203'          # 생성 행 표시(LAST_UPDATED_BY / UPDATE_ID)
BK = 'BK_PERF1203_'       # 백업 표 접두(SCM_MGR)

# (소유자, 표, 키 컬럼, 원본값, 대상값, 키 형식, 날짜 이동 대상 추가 컬럼, 생성 표시 컬럼)
COPIES = [
    ('FP_MGR', 'SCM_STOCK_H', 'CUTOFF_DATE', '20261119', '20261202', 'DATE', 'ALLDATE', 'UPDATE_ID'),
    ('FP_MGR', 'SCM_STOCK_H', 'CUTOFF_DATE', '20261120', '20261203', 'DATE', 'ALLDATE', 'UPDATE_ID'),
    ('SCM_MGR', 'SSP_DNM_OWMS_STOCK', 'CUTOFF_DATE', '20261119', '20261202', 'CHAR', None, 'LAST_UPDATED_BY'),
    ('SCM_MGR', 'SSP_DNM_GMES_STOCK_81_82', 'YYYYMMDD', '20261119', '20261202', 'CHAR', None, 'LAST_UPDATED_BY'),
    ('SCM_MGR', 'SSP_ANL_OWMS_STOCK_C2', 'CUTOFF_DATE', '20261118', '20261201', 'CHAR', 'PLAN_START_YYYYMMDD', 'LAST_UPDATED_BY'),
]
SCHED_W = "PLAN_START_YYYYMMDD IN ('20261202','20261203')"
LOOK_W = "LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT1='PLAN_AUTO' AND SEGMENT3='81_82' AND VALID_YN='Y'"
SKIP_DATE_COLS = {'INSERT_TIME', 'UPDATE_TIME', 'CREATION_DATE', 'LAST_UPDATE_DATE'}


def connect():
    u, p, d = ora.conn_info()
    c = oracledb.connect(user=u, password=p, dsn=d)
    c.call_timeout = 1800000
    cur = c.cursor()
    cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
    cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','SERVER_HOST') FROM DUAL")
    db = cur.fetchone()
    assert db[0] == 'ZIOUI1', db
    print('DB', db, datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), flush=True)
    return c


def key_pred(col, val, fmt):
    return f"{col} = DATE '{val[:4]}-{val[4:6]}-{val[6:]}'" if fmt == 'DATE' else f"{col} = '{val}'"


def cols(cur, owner, table):
    cur.execute("SELECT COLUMN_NAME, DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER=:o AND TABLE_NAME=:t ORDER BY COLUMN_ID", o=owner, t=table)
    return cur.fetchall()


def one(cur, sql):
    cur.execute(sql)
    return cur.fetchone()[0]


def check(cur):
    for o, t, k, s, d, f, extra, tagc in COPIES:
        print(f"{o}.{t} 원본 {s}: {one(cur, f'SELECT COUNT(*) FROM {o}.{t} WHERE {key_pred(k, s, f)}')}"
              f" / 대상 {d}: {one(cur, f'SELECT COUNT(*) FROM {o}.{t} WHERE {key_pred(k, d, f)}')}", flush=True)
    cur.execute(f"SELECT PLAN_START_YYYYMMDD, ERP_STOCK_CUTOFF_YN||OWMS_STOCK_CUTOFF_YN||CURRENT_PLAN_DATE_YN, COUNT(*) FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE {SCHED_W} GROUP BY PLAN_START_YYYYMMDD, ERP_STOCK_CUTOFF_YN||OWMS_STOCK_CUTOFF_YN||CURRENT_PLAN_DATE_YN ORDER BY 1")
    print('SCHEDULE', cur.fetchall())
    cur.execute(f"SELECT SEGMENT5, ATTRIBUTE1, COUNT(*) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE {LOOK_W} GROUP BY SEGMENT5, ATTRIBUTE1 ORDER BY 1")
    print('IF_STOCK_CHECK', cur.fetchall(), flush=True)


def apply(c):
    cur = c.cursor()
    check(cur)
    # 대상 일자에 기존 행이 있으면 중단(덮어쓰기 없음)
    for o, t, k, s, d, f, extra, tagc in COPIES:
        n = one(cur, f"SELECT COUNT(*) FROM {o}.{t} WHERE {key_pred(k, d, f)}")
        assert n == 0, f"{o}.{t} 대상 {d} 기존 {n}행 — 중단"
    # 백업 (CTAS 는 DDL 이라 자동 COMMIT — 변경 전에 수행)
    for name, src, w in [('SCHED', 'SSP_MST_SHIP_PLAN_SCHEDULE', SCHED_W), ('LOOKUP', 'SCM_ADM_LOOKUP_MASTER_DETAIL', LOOK_W)]:
        cur.execute(f"SELECT COUNT(*) FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME='{BK}{name}'")
        if cur.fetchone()[0] == 0:
            cur.execute(f"CREATE TABLE SCM_MGR.{BK}{name} AS SELECT * FROM SCM_MGR.{src} WHERE {w}")
        print('backup', BK + name, one(cur, f'SELECT COUNT(*) FROM SCM_MGR.{BK}{name}'), flush=True)
    # 복사
    for o, t, k, s, d, f, extra, tagc in COPIES:
        cl = cols(cur, o, t)
        sel = []
        for cn, dt in cl:
            if cn == k:
                sel.append(f"DATE '{d[:4]}-{d[4:6]}-{d[6:]}'" if f == 'DATE' else f"'{d}'")
            elif extra == 'ALLDATE' and dt == 'DATE' and cn not in SKIP_DATE_COLS:
                sel.append(f"{cn} + {SHIFT}")
            elif extra and cn == extra:
                sel.append(f"TO_CHAR(TO_DATE({cn},'YYYYMMDD') + {SHIFT},'YYYYMMDD')")
            elif cn == tagc:
                sel.append(f"'{TAG}'")
            elif cn in ('LAST_UPDATE_DATE', 'UPDATE_TIME'):
                sel.append('SYSDATE')
            else:
                sel.append(cn)
        sql = (f"INSERT INTO {o}.{t} ({', '.join(c_[0] for c_ in cl)}) "
               f"SELECT {', '.join(sel)} FROM {o}.{t} WHERE {key_pred(k, s, f)}")
        t0 = time.time()
        cur.execute(sql)
        print(f"INSERT {o}.{t} {s}->{d}: {cur.rowcount} rows {time.time()-t0:.1f}s", flush=True)
    # 스케줄 20261202 행 = 전일 처리 완료 표시
    cur.execute("UPDATE SSP_MST_SHIP_PLAN_SCHEDULE SET ERP_STOCK_CUTOFF_YN='Y', OWMS_STOCK_CUTOFF_YN='Y', CURRENT_PLAN_DATE_YN='Y', LAST_UPDATED_BY=:t, LAST_UPDATE_DATE=SYSDATE WHERE PLAN_START_YYYYMMDD='20261202'", t=TAG)
    print('SCHEDULE 20261202 Y:', cur.rowcount, flush=True)
    n = one(cur, "SELECT COUNT(*) FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE PLAN_START_YYYYMMDD='20261203' AND CURRENT_PLAN_DATE_YN='N'")
    print('SCHEDULE 20261203 N:', n, flush=True)
    # 재고 I/F 당일 수신 표시
    cur.execute(f"UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET SEGMENT5='20261203', ATTRIBUTE1='Y', LAST_UPDATED_BY=:t, LAST_UPDATE_DATE=SYSDATE WHERE {LOOK_W}", t=TAG)
    print('IF_STOCK_CHECK:', cur.rowcount, flush=True)
    check(cur)
    c.commit()
    print('COMMIT', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), flush=True)


def rollback(c):
    cur = c.cursor()
    for o, t, k, s, d, f, extra, tagc in COPIES:
        cur.execute(f"DELETE FROM {o}.{t} WHERE {key_pred(k, d, f)} AND {tagc}='{TAG}'")
        print(f"DELETE {o}.{t} {d}: {cur.rowcount}", flush=True)
    cur.execute(f"DELETE FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE {SCHED_W}")
    cur.execute(f"INSERT INTO SSP_MST_SHIP_PLAN_SCHEDULE SELECT * FROM SCM_MGR.{BK}SCHED")
    print('SCHEDULE restore', cur.rowcount)
    cur.execute(f"DELETE FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE {LOOK_W}")
    cur.execute(f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL SELECT * FROM SCM_MGR.{BK}LOOKUP")
    print('LOOKUP restore', cur.rowcount)
    c.commit()


if __name__ == '__main__':
    c = connect()
    {'check': lambda: check(c.cursor()), 'apply': lambda: apply(c), 'rollback': lambda: rollback(c)}[sys.argv[1]]()
