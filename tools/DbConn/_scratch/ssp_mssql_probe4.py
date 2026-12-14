import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('asis'); c.timeout = 60
cur = c.cursor()
def q(sql, *a):
    cur.execute(sql, a); return cur.fetchall()
tabs = [('LGCE_SCMDEV','SSP_DNM_GMES_STOCK_40'),('LGCE_SCMDEV','SSP_DNM_OWMS_STOCK'),('LGCE_SCMDEV','SSP_ANL_OWMS_STOCK_C2'),('LGCE_SCMDEV','SSP_DNM_GMES_STOCK_EE'),('LGCE_SCMDEV','SSP_DNM_OWMS_STOCK_EE'),('LGCE_SCMDEV','SSP_DNM_IWMS_STOCK_EE'),('LGCE_SCMDEV','SCM_DNM_SCS_STOCK'),('LGCE_SCMDEV','SCM_MST_PLAN'),('LGCE_FPDEV_TR','SCM_STOCK_H'),('LGCE_FPDEV_TR','SCM_SYS_LOOKUP_VALUE')]
for db,t in tabs:
    cols = q(f"select c.name, type_name(c.user_type_id), c.max_length, c.is_nullable, c.is_identity, c.is_computed from [{db}].sys.columns c join [{db}].sys.tables o on o.object_id=c.object_id where o.name=? order by c.column_id", t)
    pk = q(f"select c.name from [{db}].sys.indexes i join [{db}].sys.index_columns ic on ic.object_id=i.object_id and ic.index_id=i.index_id join [{db}].sys.columns c on c.object_id=ic.object_id and c.column_id=ic.column_id join [{db}].sys.tables o on o.object_id=i.object_id where o.name=? and i.is_primary_key=1 order by ic.key_ordinal", t)
    rc = q(f"select sum(p.rows) from [{db}].sys.partitions p join [{db}].sys.tables o on o.object_id=p.object_id where o.name=? and p.index_id in (0,1)", t)
    trg = q(f"select tr.name from [{db}].sys.triggers tr join [{db}].sys.tables o on o.object_id=tr.parent_id where o.name=?", t)
    print('##', db, t, 'rows', rc[0][0], 'pk', [r[0] for r in pk], 'trg', trg)
    print('  ', ', '.join(f"{r[0]}:{r[1]}{'' if r[3] else ' NN'}{' ID' if r[4] else ''}{' CMP' if r[5] else ''}" for r in cols))
