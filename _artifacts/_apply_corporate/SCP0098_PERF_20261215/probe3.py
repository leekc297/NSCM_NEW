# -*- coding: utf-8 -*-
import sys, json
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cx = dbconn.connect('tobe'); cur = cx.cursor()
cur.execute("""select to_char(create_date,'MM-DD HH24:MI:SS'), elapsed_ms, params from scm_mgr.scm_com_sql_log where create_date > sysdate-30 and result_count=0 and dbms_lob.instr(sql_text,'P_GET_CAPA_MOBILITYIT')>0 order by create_date desc fetch first 6 rows only""")
for d, ms, p in cur:
    j = json.loads(p.read()); j.pop('procExec', None)
    print(d, ms, {k:v for k,v in j.items() if not isinstance(v,(list,dict))}, {k:len(v) for k,v in j.items() if isinstance(v,list)})
