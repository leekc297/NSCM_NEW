import sys; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
def q(s):
    c.execute(s); return c.fetchall()
for t in ('SCM_COM_SYS_LOG','SCM_COM_SQL_LOG','SCM_SYS_LOG_BATCH'):
    print(t,q(f"select column_name||' '||data_type||'('||char_length||')' from all_tab_columns where owner='SCM_MGR' and table_name='{t}' order by column_id"))
    print(q(f"select index_name,column_name from all_ind_columns where table_owner='SCM_MGR' and table_name='{t}' order by 1,column_position"), q(f"select num_rows from all_tables where owner='SCM_MGR' and table_name='{t}'"))
print(q("select to_char(trunc(creation_date),'yyyymmdd'),count(*),sum(case when trim(exct_msg_ctn) is not null then 1 else 0 end) from scm_mgr.scm_com_sys_log where mnu_id='SSP0200' and creation_date>=date'2026-11-01' group by trunc(creation_date) order by 1"))
print(q("select to_char(max(creation_date),'yyyymmdd hh24:mi'),count(*) from scm_mgr.scm_com_sys_log where mnu_id='SSP0200' and trim(exct_msg_ctn) is not null"))
print(q("select object_name,object_type,to_char(last_ddl_time,'mm-dd hh24:mi:ss') from all_objects where owner='SCM_MGR' and last_ddl_time>=date'2026-12-10' and last_ddl_time<date'2026-12-12' and object_type not like 'INDEX%'"))
