# -*- coding: utf-8 -*-
import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cx = dbconn.connect('tobe'); cur = cx.cursor()
cur.execute("""select to_char(create_date,'MM-DD HH24:MI:SS'), elapsed_ms, result_count, created_by, dbms_lob.substr(params,700,1), dbms_lob.substr(exception,100,1)
from scm_mgr.scm_com_sql_log where create_date > sysdate-30 and dbms_lob.instr(sql_text,'P_GET_CAPA_MOBILITYIT')>0 and 1=1 or 1=0 and 'x' like '%P_GET_CAPA_MOBILITYIT%' order by create_date desc fetch first 25 rows only""")
for r in cur: print(r)
