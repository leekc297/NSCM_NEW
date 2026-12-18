# -*- coding: utf-8 -*-
"""GT_ANL_TACT_TIME_NEW DDL 생성(SCP_ANL_TACT_TIME 컬럼 정의, PK 같은 키) → 51_GT_ANL_TACT_TIME_NEW.sql, 인자 create 면 사내 생성"""
import sys, pathlib
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check'); import perf_check as P
H=pathlib.Path(__file__).resolve().parent
t,c=P.connect()
c.execute("SELECT COLUMN_NAME,DATA_TYPE,CHAR_LENGTH,CHAR_USED,DATA_PRECISION,DATA_SCALE FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCP_ANL_TACT_TIME' ORDER BY COLUMN_ID")
cols=[]
for n,ty,cl,cu,pr,sc in c.fetchall():
    if ty=='VARCHAR2': d=f"VARCHAR2({cl} {'CHAR' if cu=='C' else 'BYTE'})"
    elif ty=='NUMBER': d='NUMBER' if pr is None else (f'NUMBER({pr},{sc})' if sc else f'NUMBER({pr})')
    else: d=ty
    cols.append(f'    {n:<17} {d}')
ddl=("CREATE GLOBAL TEMPORARY TABLE SCM_MGR.GT_ANL_TACT_TIME_NEW\n(\n"+",\n".join(cols)+
     ",\n    CONSTRAINT PK_GT_ANL_TACT_TIME_NEW PRIMARY KEY (DIVISION_ID, SCM_SITE_ID, OPERATION_ID, LINE_ID, ITEM_ID, YYYYMMDD)\n) ON COMMIT DELETE ROWS")
(H/'51_GT_ANL_TACT_TIME_NEW.sql').write_text(ddl+'\n',encoding='utf-8'); print(ddl)
if len(sys.argv)>1 and sys.argv[1]=='create':
    c.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='GT_ANL_TACT_TIME_NEW'")
    if c.fetchone()[0]==0: c.execute(ddl); print('created')
    else: print('exists')
