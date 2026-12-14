import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('asis'); cur = c.cursor()
def q(s):
    cur.execute(s); print('---', s[:150].replace('\n',' '))
    for r in cur.fetchall(): print(r)
q("SELECT name FROM sys.tables WHERE name LIKE 'SSP_DNM_%STOCK%' OR name LIKE 'SCM_DNM_%STOCK%' ORDER BY 1")
for t in ['SSP_DNM_OWMS_STOCK','SSP_DNM_GMES_STOCK_81_82','SSP_DNM_GMES_STOCK_40','SSP_DNM_GMES_STOCK_EE','SSP_DNM_OWMS_STOCK_EE','SSP_DNM_IWMS_STOCK_EE','SCM_DNM_SCS_STOCK']:
    q(f"SELECT c.name, t.name, c.is_nullable FROM sys.columns c JOIN sys.types t ON t.user_type_id=c.user_type_id WHERE c.object_id=OBJECT_ID('dbo.{t}') ORDER BY c.column_id")
    q(f"SELECT i.name, i.is_primary_key, i.is_unique, STUFF((SELECT ','+COL_NAME(ic.object_id,ic.column_id) FROM sys.index_columns ic WHERE ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.is_included_column=0 ORDER BY ic.key_ordinal FOR XML PATH('')),1,1,'') FROM sys.indexes i WHERE i.object_id=OBJECT_ID('dbo.{t}') AND i.index_id>0")
