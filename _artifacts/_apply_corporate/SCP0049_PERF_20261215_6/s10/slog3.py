import sys,re; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor()
mx=c.execute("select max(log_seq) from scm_mgr.scm_com_sql_log").fetchone()[0]
rows=c.execute("""select log_seq, elapsed_ms, result_count, dbms_lob.getlength(params), to_char(create_date,'MM-DD HH24:MI:SS'), created_by, params
 from scm_mgr.scm_com_sql_log where log_seq > :1 - 3000000 and sql_id='com.lgcns.nscm.callProc' and elapsed_ms > 800 and dbms_lob.getlength(params) > 1000000 and dbms_lob.instr(params,'PKG_SCP0049.P_GET_CAPA(') > 0 order by log_seq desc fetch first 15 rows only""",[mx]).fetchall()
for i,r in enumerate(rows):
    p=r[6].read() if r[6] else ''
    pass
    def g(k):
        m=re.search(r'"?'+k+r'"?\s*[:=]\s*"?([^",}]*)',p,re.I); return m and m.group(1)
    print(r[0],'ms',r[1],'cnt',r[2],'plen',r[3],r[4],r[5],'div',g('P_DIVISION_ID') or g('divisionId'),'grp',g('P_GROUP') or g('group'),'from',g('P_FROM_YYYYMM') or g('fromYyyymm'),'to',g('P_TO_YYYYMM') or g('toYyyymm'))
