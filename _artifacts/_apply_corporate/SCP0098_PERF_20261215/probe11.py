import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("""select to_char(log_st_dtm,'MM-DD HH24:MI:SS'), sht_nm, created_by,
 round((cast(db_trnm_end_dtm as date)-cast(db_trnm_st_dtm as date))*86400,1) db_s,
 extract(second from (db_trnm_end_dtm-db_trnm_st_dtm)) + 60*extract(minute from (db_trnm_end_dtm-db_trnm_st_dtm)) db_s2,
 extract(second from (log_end_dtm-log_st_dtm)) + 60*extract(minute from (log_end_dtm-log_st_dtm)) tot_s
 from scm_mgr.scm_com_sys_log where mnu_id='SCP0098' and mnu_btn_cd='SEARCH' and log_st_dtm > sysdate-30 order by log_st_dtm desc fetch first 8 rows only""")
for r in cur: print(r)
