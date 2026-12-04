# -*- coding: utf-8 -*-
"""측정 1회가 만든 행을 백업 후 지워 재측정 조건을 BASE1 직전과 같게 맞춤 · 사내 ZIOUI1
  python 08_reset_run.py check TAG 'YYYY-MM-DD HH24:MI:SS' 'YYYY-MM-DD HH24:MI:SS'
  python 08_reset_run.py apply TAG 'from' 'to'
대상 (PR_SSP_PLN_SHIP_PLAN_CUTOFF 와 하위 SP 가 쓰는 영구 테이블 중 실행마다 쌓이거나 다음 실행 분기를 바꾸는 것)
  SSP_ANL_SHIP_CONFIRM        CREATION_DATE 구간
  SSP_ANL_SHIP_CONFIRM_H      위 CONFIRM_ID
  XIF_ERP_SHIP_PLAN_CONFIRM_S_SN  위 CONFIRM_ID
  XIF_SCS_PACK_SHIP_PLAN_S_SN IF_INS_DATE 구간
  XIF_IFS_SMS_DATA_SN         IF_INS_DATE 구간
  SCP_PLN_INTERFACE_SEND_H    CREATION_DATE 구간
  SSP_ANL_OWMS_STOCK_C2       CUTOFF_DATE=오늘-1, PLAN_START=오늘 (있으면 메인 SP 가 C2 생성 구간을 건너뜀)
  SSP_MST_SHIP_PLAN_SCHEDULE  PLAN_START=오늘 11행 → BK_PERF1203_SCHED(01_seed_today 착수 전 백업) 값으로 되돌림
남기는 것: SSP_ANL_SHIP_PLAN_C·SSP_ANL_HOLD_STOCK(하위 SP 가 DELETE 후 INSERT), TB_MAIL_LOG·SCM_SYS_LOG_BATCH(로그)
"""
import sys, datetime
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

cmd, tag, a, b = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
assert cmd in ('check', 'apply') and tag.isalnum() and len(tag) <= 8
import re
assert all(re.fullmatch(r'\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}', x) for x in (a, b))


def lit(sql, bd):   # CTAS(DDL) 는 바인드 불가 -> 형식 검증한 값만 리터럴로
    for k, v in bd.items():
        assert re.fullmatch(r'[0-9: -]+', v)
        sql = re.sub(r':' + k + r'(?![A-Za-z0-9_])', "'" + v + "'", sql)
    return sql

u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), TO_CHAR(SYSDATE,'YYYYMMDD'), TO_CHAR(SYSDATE-1,'YYYYMMDD') FROM DUAL")
db, today, prev = cur.fetchone()
assert db == 'ZIOUI1'
W = "BETWEEN TO_DATE(:a,'YYYY-MM-DD HH24:MI:SS') AND TO_DATE(:b,'YYYY-MM-DD HH24:MI:SS')"
CONF_IDS = f"SELECT CONFIRM_ID FROM SSP_ANL_SHIP_CONFIRM WHERE CREATION_DATE {W}"
T = [  # (약칭, 테이블, WHERE, 바인드)
    ('CONF_H', 'SSP_ANL_SHIP_CONFIRM_H', f"CONFIRM_ID IN ({CONF_IDS})", dict(a=a, b=b)),
    ('XIF_CF', 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN', f"CONFIRM_ID IN ({CONF_IDS})", dict(a=a, b=b)),
    ('CONF', 'SSP_ANL_SHIP_CONFIRM', f"CREATION_DATE {W}", dict(a=a, b=b)),
    ('XIF_PK', 'XIF_SCS_PACK_SHIP_PLAN_S_SN', f"IF_INS_DATE {W}", dict(a=a, b=b)),
    ('XIF_SMS', 'XIF_IFS_SMS_DATA_SN', f"IF_INS_DATE {W}", dict(a=a, b=b)),
    ('SEND_H', 'SCP_PLN_INTERFACE_SEND_H', f"CREATION_DATE {W}", dict(a=a, b=b)),
    ('C2', 'SSP_ANL_OWMS_STOCK_C2', "CUTOFF_DATE = :c AND PLAN_START_YYYYMMDD = :t", dict(c=prev, t=today)),
]
stamp = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
print(f'{cmd} {tag} 구간 {a} ~ {b} today={today} at {stamp}', flush=True)
cnt = {}
for k, t, w, bd in T:
    cur.execute(f"SELECT COUNT(*) FROM {t} WHERE {w}", bd)
    cnt[k] = cur.fetchone()[0]
    print(f'  {t:32s} {cnt[k]}', flush=True)

# 스케줄: 백업과 다른 컬럼 수
cur.execute("SELECT COLUMN_NAME FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SSP_MST_SHIP_PLAN_SCHEDULE' ORDER BY COLUMN_ID")
cols = [r[0] for r in cur.fetchall()]
cur.execute("SELECT COLUMN_NAME FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='BK_PERF1203_SCHED' ORDER BY COLUMN_ID")
assert [r[0] for r in cur.fetchall()] == cols, '백업 표 컬럼 구성 불일치'
keys = ['COMPANY_ID', 'PLAN_START_YYYYMMDD']
assert all(k in cols for k in keys)
nonkey = [x for x in cols if x not in keys]
diffw = ' OR '.join(f"DECODE(s.{x}, k.{x}, 0, 1) = 1" for x in nonkey)
cur.execute(f"""SELECT COUNT(*) FROM SSP_MST_SHIP_PLAN_SCHEDULE s JOIN BK_PERF1203_SCHED k
                  ON k.COMPANY_ID = s.COMPANY_ID AND k.PLAN_START_YYYYMMDD = s.PLAN_START_YYYYMMDD
                 WHERE s.PLAN_START_YYYYMMDD = :t AND ({diffw})""", t=today)
sdiff = cur.fetchone()[0]
cur.execute("SELECT COUNT(*) FROM BK_PERF1203_SCHED WHERE PLAN_START_YYYYMMDD = :t", t=today)
sbk = cur.fetchone()[0]
print(f'  SSP_MST_SHIP_PLAN_SCHEDULE 오늘 행 중 백업과 다른 행 {sdiff} / 백업 {sbk}', flush=True)

if cmd == 'apply':
    for k, t, w, bd in T:
        bk = f'BK_PERF1203_{tag}_{k}'
        cur.execute(lit(f"CREATE TABLE {bk} AS SELECT * FROM {t} WHERE {w}", bd))   # DDL = 자동 COMMIT, 이후 DELETE 는 한 트랜잭션
        cur.execute(f"SELECT COUNT(*) FROM {bk}")
        nb = cur.fetchone()[0]
        assert nb == cnt[k], (bk, nb, cnt[k])
        print(f'  백업 {bk} {nb}', flush=True)
    for k, t, w, bd in T:   # CONF_H·XIF_CF 가 CONF 의 CONFIRM_ID 를 쓰므로 CONF 보다 먼저
        cur.execute(f"DELETE FROM {t} WHERE {w}", bd)
        assert cur.rowcount == cnt[k], (t, cur.rowcount, cnt[k])
        print(f'  삭제 {t} {cur.rowcount}', flush=True)
    sets = ', '.join(f"s.{x} = k.{x}" for x in nonkey)
    cur.execute(f"""MERGE INTO SSP_MST_SHIP_PLAN_SCHEDULE s
                    USING (SELECT * FROM BK_PERF1203_SCHED WHERE PLAN_START_YYYYMMDD = :t) k
                       ON (s.COMPANY_ID = k.COMPANY_ID AND s.PLAN_START_YYYYMMDD = k.PLAN_START_YYYYMMDD)
                     WHEN MATCHED THEN UPDATE SET {sets}""", t=today)
    print(f'  스케줄 되돌림 {cur.rowcount}', flush=True)
    assert cur.rowcount == sbk
    c.commit()
    cur.execute(f"""SELECT COUNT(*) FROM SSP_MST_SHIP_PLAN_SCHEDULE s JOIN BK_PERF1203_SCHED k
                      ON k.COMPANY_ID = s.COMPANY_ID AND k.PLAN_START_YYYYMMDD = s.PLAN_START_YYYYMMDD
                     WHERE s.PLAN_START_YYYYMMDD = :t AND ({diffw})""", t=today)
    print('  COMMIT', datetime.datetime.now().strftime('%H:%M:%S'), '되돌린 뒤 백업과 다른 행', cur.fetchone()[0], flush=True)
