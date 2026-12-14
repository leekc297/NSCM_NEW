import sys,time,hashlib; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
c.execute("select index_name, listagg(column_name,',') within group(order by column_position) from all_ind_columns where table_owner='SCM_MGR' and table_name='SCM_MST_SITE_ITEM' group by index_name"); print(c.fetchall())
c.execute("select division_id, count(*) from scm_mst_site_item where valid_yn='Y' group by division_id order by 2 desc"); print(c.fetchall())
c.execute("select sql_fulltext from v$sql where sql_id='gzckwau0ug9ya' and rownum=1"); s=c.fetchone()[0].read(); open('pivot_temp_sql.txt','w',encoding='utf-8').write(s)
import re; print(sorted(set(re.findall(r':\w+', s))))
