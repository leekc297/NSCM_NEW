# -*- coding: utf-8 -*-
"""개선 전(BASE1) 실행 결과 vs 개선 후 실행 결과 비교 · 사내 ZIOUI1 · 조회만
BASE1 결과는 08_reset_run(R1 백업)·스냅숏(BK_PERF1203_BASE1_PLAN_C)에 있음. 실행마다 달라지는 컬럼(DATE 형, CONFIRM_ID, 인터페이스 순번)만 빼고 양방향 MINUS.
  python 10_compare_output.py 'after-from' 'after-to'
"""
import sys
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

a, b = sys.argv[1], sys.argv[2]
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
W = f"BETWEEN TO_DATE('{a}','YYYY-MM-DD HH24:MI:SS') AND TO_DATE('{b}','YYYY-MM-DD HH24:MI:SS')"
SKIP = {'CONFIRM_ID', 'IFSEQNO', 'IF_SEQ', 'IF_ID', 'SEQ_NO', 'IF_INS_DATE', 'IF_SND_DATE', 'HISTORY_SEQ'}   # HISTORY_SEQ = 시퀀스(실행마다 새 번호)
PAIRS = [  # (이름, BASE1 백업, 현재 조건 SELECT 원본 테이블, 현재 WHERE, 컬럼 기준 owner.table)
    ('SSP_ANL_SHIP_PLAN_C', 'BK_PERF1203_BASE1_PLAN_C', 'SSP_ANL_SHIP_PLAN_C', "PLAN_START_YYYYMMDD = '20261202'", ('SCM_MGR', 'SSP_ANL_SHIP_PLAN_C')),
    ('SSP_ANL_SHIP_CONFIRM', 'BK_PERF1203_R1_CONF', 'SSP_ANL_SHIP_CONFIRM', f"CREATION_DATE {W}", ('SCM_MGR', 'SSP_ANL_SHIP_CONFIRM')),
    ('SSP_ANL_SHIP_CONFIRM_H', 'BK_PERF1203_R1_CONF_H', 'SSP_ANL_SHIP_CONFIRM_H', f"CONFIRM_ID IN (SELECT CONFIRM_ID FROM SSP_ANL_SHIP_CONFIRM WHERE CREATION_DATE {W})", ('SCM_MGR', 'SSP_ANL_SHIP_CONFIRM_H')),
    ('XIF_ERP_SHIP_PLAN_CONFIRM_S', 'BK_PERF1203_R1_XIF_CF', 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN', f"CONFIRM_ID IN (SELECT CONFIRM_ID FROM SSP_ANL_SHIP_CONFIRM WHERE CREATION_DATE {W})", ('INF_MGR', 'XIF_ERP_SHIP_PLAN_CONFIRM_S')),
    ('XIF_SCS_PACK_SHIP_PLAN_S', 'BK_PERF1203_R1_XIF_PK', 'XIF_SCS_PACK_SHIP_PLAN_S_SN', f"IF_INS_DATE {W}", ('INF_MGR', 'XIF_SCS_PACK_SHIP_PLAN_S')),
    ('SCP_PLN_INTERFACE_SEND_H', 'BK_PERF1203_R1_SEND_H', 'SCP_PLN_INTERFACE_SEND_H', f"CREATION_DATE {W}", ('SCM_MGR', 'SCP_PLN_INTERFACE_SEND_H')),
    ('SSP_ANL_OWMS_STOCK_C2', 'BK_PERF1203_R1_C2', 'SSP_ANL_OWMS_STOCK_C2', "CUTOFF_DATE = '20261202' AND PLAN_START_YYYYMMDD = '20261203'", ('SCM_MGR', 'SSP_ANL_OWMS_STOCK_C2')),
]
# 실행마다 새로 붙는 값이 든 컬럼: XIF_SCS_PACK_SHIP_PLAN_S.SSP_CNFM = 그 실행이 발번한 CONFIRM_ID 일 때만 표시값으로,
# ATTR_01 = '사업부_기준일_' + 실행 시각(YYYYMMDDHH24MISS 14자리) -> 시각 앞부분만
RUN_CONF = {'BASE': "SELECT CONFIRM_ID FROM BK_PERF1203_R1_CONF", 'AFTER': f"SELECT CONFIRM_ID FROM SSP_ANL_SHIP_CONFIRM WHERE CREATION_DATE {W}"}
EXPR = {'XIF_SCS_PACK_SHIP_PLAN_S': {
    'SSP_CNFM': lambda side: f"CASE WHEN \"SSP_CNFM\" IN ({RUN_CONF[side]}) THEN '#RUN_CONFIRM_ID' ELSE \"SSP_CNFM\" END",
    'ATTR_01': lambda side: "SUBSTR(\"ATTR_01\", 1, LENGTH(\"ATTR_01\") - 14)",
}}
allok = True
for name, bk, cur_t, w, (ow, tb) in PAIRS:
    cur.execute("SELECT COLUMN_NAME, DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER=:o AND TABLE_NAME=:t ORDER BY COLUMN_ID", o=ow, t=tb)
    cols = [n for n, t in cur.fetchall() if not (t == 'DATE' or t.startswith('TIMESTAMP') or n in SKIP or t in ('CLOB', 'BLOB', 'LONG'))]
    ex = EXPR.get(name, {})
    sel = lambda side: ', '.join(f'{ex[x](side)} AS "{x}"' if x in ex else f'"{x}"' for x in cols)   # 따옴표 = COMMENT 같은 예약어 컬럼
    cl = ', '.join(f'"{x}"' for x in cols)
    cur.execute(f"SELECT COUNT(*) FROM {bk}"); nb = cur.fetchone()[0]
    cur.execute(f"SELECT COUNT(*) FROM {cur_t} WHERE {w}"); na = cur.fetchone()[0]
    # 중복 행까지 맞추려고 ROW_NUMBER 로 번호를 붙여 비교
    num = lambda src, side: f"SELECT {cl}, ROW_NUMBER() OVER (PARTITION BY {cl} ORDER BY NULL) RN_ FROM (SELECT {sel(side)} FROM {src})"
    after_src = f'(SELECT * FROM {cur_t} WHERE {w})'
    cur.execute(f"SELECT COUNT(*) FROM ({num(bk, 'BASE')} MINUS {num(after_src, 'AFTER')})"); only_b = cur.fetchone()[0]
    cur.execute(f"SELECT COUNT(*) FROM ({num(after_src, 'AFTER')} MINUS {num(bk, 'BASE')})"); only_a = cur.fetchone()[0]
    ok = nb == na and only_a == 0 and only_b == 0
    allok &= ok
    print(f"{name:30s} 개선 전 {nb:7d} / 개선 후 {na:7d} / 전만 {only_b} / 후만 {only_a} / 비교 컬럼 {len(cols)} / 일치 {'Y' if ok else 'N'}", flush=True)
print('== 전체 일치', 'Y' if allok else 'N')
