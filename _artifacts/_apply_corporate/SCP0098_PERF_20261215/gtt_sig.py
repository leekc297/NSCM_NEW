import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cx = dbconn.connect('tobe'); c = cx.cursor()
SQL = """SELECT T.TABLE_NAME, T.TEMPORARY, T.DURATION,
  (SELECT COUNT(*) FROM ALL_TAB_COLUMNS C WHERE C.OWNER = T.OWNER AND C.TABLE_NAME = T.TABLE_NAME) CNT,
  (SELECT ORA_HASH(LISTAGG(C.COLUMN_NAME || ':' || C.DATA_TYPE || ':' || C.DATA_LENGTH || ':' || C.DATA_PRECISION || ':' || C.DATA_SCALE, ',') WITHIN GROUP (ORDER BY C.COLUMN_NAME))
     FROM ALL_TAB_COLUMNS C WHERE C.OWNER = T.OWNER AND C.TABLE_NAME = T.TABLE_NAME) SIG
FROM ALL_TABLES T WHERE T.OWNER = 'SCM_MGR' AND T.TABLE_NAME LIKE 'GT\\_SCP0098\\_%' ESCAPE '\\' ORDER BY 1"""
c.execute(SQL)
for r in c: print(r)
c.execute("select object_type,status,to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0098'"); print(c.fetchall())
c.execute("select sum(length(text)), count(*) from all_source where owner='SCM_MGR' and name='PKG_SCP0098' and type='PACKAGE BODY'"); print(c.fetchall())
c.execute("select table_name from all_tables where owner='SCM_MGR' and table_name like 'ZB\\_SCP0098%' escape '\\' order by 1"); print(c.fetchall())
