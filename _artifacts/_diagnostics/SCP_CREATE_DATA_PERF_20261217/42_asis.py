# -*- coding: utf-8 -*-
"""AS-IS MSSQL 원문에서 PACK_S CHILD_ITEM_ID UPDATE, TACT_TIME 삭제/입력 부분 확인"""
import sys, re
sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
cn=dbconn.connect(sys.argv[1]); cur=cn.cursor()
for n in sys.argv[2:]:
    cur.execute("SELECT m.definition FROM sys.sql_modules m JOIN sys.objects o ON o.object_id=m.object_id WHERE o.name=%s" if 'pymssql' in str(type(cn)) else "SELECT m.definition FROM sys.sql_modules m JOIN sys.objects o ON o.object_id=m.object_id WHERE o.name=?", (n,))
    r=cur.fetchone()
    if not r: print(n,'없음'); continue
    s=r[0]; open(f'C:/Projects/NSCM/_artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217/src/{n}.MSSQL.sql','w',encoding='utf-8').write(s)
    print(n,'chars',len(s))
