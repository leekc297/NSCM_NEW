# -*- coding: utf-8 -*-
"""뷰 정의, 테이블 크기, 색인(조회만)"""
import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
t, c = P.connect()
for v in sys.argv[1].split(','):
    c.execute("SELECT TEXT FROM ALL_VIEWS WHERE OWNER='SCM_MGR' AND VIEW_NAME=:v", v=v); r = c.fetchone()
    print('VIEW', v, ':', r[0] if r else None)
for tb in sys.argv[2].split(','):
    c.execute("SELECT NUM_ROWS, BLOCKS, TO_CHAR(LAST_ANALYZED,'YYYY-MM-DD HH24:MI') FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME=:t", t=tb)
    print('TABLE', tb, c.fetchone())
    c.execute("""SELECT I.INDEX_NAME, LISTAGG(C.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY C.COLUMN_POSITION), I.UNIQUENESS FROM ALL_INDEXES I JOIN ALL_IND_COLUMNS C
       ON C.INDEX_OWNER=I.OWNER AND C.INDEX_NAME=I.INDEX_NAME WHERE I.TABLE_OWNER='SCM_MGR' AND I.TABLE_NAME=:t GROUP BY I.INDEX_NAME, I.UNIQUENESS""", t=tb)
    for r in c.fetchall(): print('   IDX', r)
