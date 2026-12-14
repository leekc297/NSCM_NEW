import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('tobe'); cur = c.cursor()
def q(sql, *a):
    cur.execute(sql, a); return cur.fetchall()
for t in ['SCP_ANL_PRODUCTION_PLAN','SCP_ANL_SHIPMENT_PLAN_SEMI']:
    print(t, q("select partitioning_type, subpartitioning_type, partition_count, interval from all_part_tables where owner='SCM_MGR' and table_name=:1", t))
    print('  key', q("select column_name from all_part_key_columns where owner='SCM_MGR' and name=:1", t))
    print('  idx', q("select index_name, partitioned, uniqueness, status from all_indexes where owner='SCM_MGR' and table_name=:1", t))
    print('  rows', q("select num_rows, to_char(last_analyzed,'YYYYMMDD') from all_tables where owner='SCM_MGR' and table_name=:1", t))
    print('  vcol expr', q("select column_name, data_default from all_tab_cols where owner='SCM_MGR' and table_name=:1 and virtual_column='YES'", t))
    print('  pkcols', q("select column_name from all_cons_columns where owner='SCM_MGR' and constraint_name=(select constraint_name from all_constraints where owner='SCM_MGR' and table_name=:1 and constraint_type='P') order by position", t))
for t,cols in [('SCM_SYS_LOG_BATCH',['EVENT_DATE','PROGRAM_NAME']),('SCP_PLAN_VERSION_V',['DIVISION_ID','PLAN_START_YYYYMMDD','PLAN_TYPE','PLAN_SEQ','PLAN_CYCLE','PLAN_TYPE_ORDER']),('SCM_MST_PLAN',['PLAN_NAME'])]:
    print(t, q("select owner, column_name, data_type from all_tab_columns where table_name=:1 and column_name in (%s)" % ','.join("'%s'"%x for x in cols), t))
print('FP_MGR.SCM_STOCK_H', q("select owner,column_name,data_type from all_tab_columns where table_name='SCM_STOCK_H' and column_name in ('CUTOFF_DATE','COMPANY_ID')"))
print('LOOKUP', q("select owner,object_type from all_objects where object_name in ('SCM_SYS_LOOKUP_VALUE','SSP_DNM_GMES_STOCK_40','SSP_DNM_OWMS_STOCK','SSP_ANL_OWMS_STOCK_C2','SSP_DNM_GMES_STOCK_EE','SSP_DNM_OWMS_STOCK_EE','SSP_DNM_IWMS_STOCK_EE','SCM_DNM_SCS_STOCK','SSP_MST_SHIP_PLAN_SCHEDULE','SSP_ANL_SHIP_PLAN_C','SSP_ANL_SHIP_PLAN_P','SSP_ANL_SHIP_PLAN_EE','SSP_ANL_SHIP_PLAN_40') and object_type in ('TABLE','VIEW','SYNONYM')"))
