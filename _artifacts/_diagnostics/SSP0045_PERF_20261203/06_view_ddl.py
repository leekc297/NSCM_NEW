# -*- coding: utf-8 -*-
"""SCM_DNM_PLAN_FROZEN_V / IF_FP_RELEASE_PLAN_V 원문 + FP_DAILY_PRODUCTIOIN_PLAN_H 인덱스·행수 (읽기 전용)"""
import sys, pathlib
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora
HERE = pathlib.Path(__file__).resolve().parent
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 60000
cur = c.cursor()
for v in ('SCM_DNM_PLAN_FROZEN_V', 'IF_FP_RELEASE_PLAN_V'):
    cur.execute("SELECT OWNER, TEXT FROM ALL_VIEWS WHERE VIEW_NAME=:v", v=v)
    for o, t in cur.fetchall():
        (HERE / f'06_{o}.{v}.sql').write_text(t, encoding='utf-8')
        print(v, o, len(t))
    cur.execute("SELECT OWNER, SYNONYM_NAME, TABLE_OWNER, TABLE_NAME FROM ALL_SYNONYMS WHERE SYNONYM_NAME=:v", v=v)
    print(cur.fetchall())
for t in ('FP_DAILY_PRODUCTIOIN_PLAN_H', 'SCM_DAILY_PRODUCT_RESULT_H'):
    cur.execute("SELECT OWNER, NUM_ROWS, LAST_ANALYZED FROM ALL_TABLES WHERE TABLE_NAME=:t", t=t)
    print(t, cur.fetchall())
    cur.execute("""SELECT i.INDEX_NAME, LISTAGG(c.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY c.COLUMN_POSITION)
                     FROM ALL_INDEXES i JOIN ALL_IND_COLUMNS c ON c.INDEX_OWNER=i.OWNER AND c.INDEX_NAME=i.INDEX_NAME
                    WHERE i.TABLE_NAME=:t GROUP BY i.INDEX_NAME ORDER BY 1""", t=t)
    for r in cur.fetchall():
        print('  ', r)
