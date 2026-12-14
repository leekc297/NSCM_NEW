import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
T = ['DM_PLN_SHIPMENT_REQ','SSP_ANL_SHIP_REQ_P','SSP_ANL_SHIP_REQ_EE']
o = dbconn.connect('tobe'); oc = o.cursor()
for t in T:
    oc.execute("SELECT COLUMN_NAME, DATA_TYPE, NULLABLE FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME=:1 ORDER BY COLUMN_ID", [t])
    print('ORA', t, [(r[0], r[1], r[2]) for r in oc.fetchall()])
    oc.execute("""SELECT C.CONSTRAINT_TYPE, C.CONSTRAINT_NAME, LISTAGG(CC.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY CC.POSITION)
                  FROM ALL_CONSTRAINTS C JOIN ALL_CONS_COLUMNS CC ON CC.OWNER=C.OWNER AND CC.CONSTRAINT_NAME=C.CONSTRAINT_NAME
                 WHERE C.OWNER='SCM_MGR' AND C.TABLE_NAME=:1 AND C.CONSTRAINT_TYPE IN ('P','U') GROUP BY C.CONSTRAINT_TYPE, C.CONSTRAINT_NAME""", [t])
    print('ORA PK', t, oc.fetchall())
    oc.execute("SELECT NUM_ROWS, TO_CHAR(LAST_ANALYZED,'YYYYMMDD') FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME=:1", [t]); print('ORA rows', oc.fetchall())
m = dbconn.connect('asis'); mc = m.cursor()
for t in T:
    mc.execute(f"SELECT c.name, ty.name, c.is_nullable FROM sys.columns c JOIN sys.types ty ON ty.user_type_id=c.user_type_id WHERE c.object_id=OBJECT_ID('dbo.{t}') ORDER BY c.column_id")
    print('MS', t, [tuple(r) for r in mc.fetchall()])
    mc.execute(f"SELECT i.name, i.is_primary_key, STUFF((SELECT ','+COL_NAME(ic.object_id,ic.column_id) FROM sys.index_columns ic WHERE ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.is_included_column=0 ORDER BY ic.key_ordinal FOR XML PATH('')),1,1,'') FROM sys.indexes i WHERE i.object_id=OBJECT_ID('dbo.{t}') AND i.index_id>0")
    print('MS IX', t, [tuple(r) for r in mc.fetchall()])
    mc.execute(f"SELECT SUM(p.rows) FROM sys.partitions p WHERE p.object_id=OBJECT_ID('dbo.{t}') AND p.index_id IN (0,1)"); print('MS rows', mc.fetchall())
