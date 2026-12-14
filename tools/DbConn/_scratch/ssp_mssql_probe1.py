import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('tobe'); cur = c.cursor()
cur.execute("select owner, object_name, object_type, last_ddl_time from all_objects where object_name like '%STOCK_CREATE%'")
print(cur.fetchall())
cur.execute("select owner, name, type, count(*) from all_source where upper(text) like '%STOCK_CREATE_FORCED%' group by owner,name,type")
print(cur.fetchall())
