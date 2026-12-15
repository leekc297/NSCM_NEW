import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("""select to_char(create_date,'MM-DD HH24:MI:SS'), elapsed_ms, round(dbms_lob.getlength(params)/1024/1024,1) from scm_mgr.scm_com_sql_log where create_date > sysdate-30 and result_count=0 and dbms_lob.instr(sql_text,'P_GET_CAPA_MOBILITYIT')>0 order by create_date desc fetch first 4 rows only""")
print(cur.fetchall())
cur.execute("select column_name from all_tab_columns where owner='SCM_MGR' and table_name='SCM_COM_SYS_LOG' order by column_id"); print([r[0] for r in cur])
