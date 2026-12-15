import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor()
mx=c.execute("select max(log_seq) from scm_mgr.scm_com_sql_log").fetchone()[0]; print('max seq',mx)
rows=c.execute("""select log_seq, sql_id, elapsed_ms, result_count, dbms_lob.getlength(params) plen, to_char(create_date,'MM-DD HH24:MI:SS'), created_by, dbms_lob.substr(params,1500,1)
 from scm_mgr.scm_com_sql_log where log_seq > :1 - 300000 and dbms_lob.instr(params,'SCP0049') > 0 order by log_seq desc fetch first 12 rows only""",[mx]).fetchall()
for r in rows:
    p=r[7] or ''
    import re
    g=re.search(r'"group"\s*:\s*"([^"]*)"',p); f=re.search(r'"fromYyyymm"\s*:\s*"([^"]*)"',p); t=re.search(r'"toYyyymm"\s*:\s*"([^"]*)"',p); d=re.search(r'"divisionId"\s*:\s*"([^"]*)"',p)
    print(r[0],r[1],'ms',r[2],'cnt',r[3],'plen',r[4],r[5],r[6],'div',d and d.group(1),'grp',g and g.group(1),'from',f and f.group(1),'to',t and t.group(1))
