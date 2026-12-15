import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("""select to_char(trnm_st_dtm,'MM-DD HH24:MI:SS.FF3'), mnu_btn_cd, sht_nm,
 round((cast(trnm_end_dtm as date)-cast(trnm_st_dtm as date))*86400,1) tot,
 round((cast(db_trnm_end_dtm as date)-cast(db_trnm_st_dtm as date))*86400,1) db,
 to_char(db_trnm_st_dtm,'HH24:MI:SS.FF3'), to_char(db_trnm_end_dtm,'HH24:MI:SS.FF3'), to_char(trnm_end_dtm,'HH24:MI:SS.FF3'), substr(exct_msg_ctn,1,60)
 from scm_mgr.scm_com_sys_log where mnu_id='SCP0098' and creation_date>=sysdate-30 order by trnm_st_dtm desc fetch first 30 rows only""")
for r in cur: print(r)
