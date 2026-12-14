import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=120000; c=t.cursor()
c.execute("select table_name,num_rows,blocks,to_char(last_analyzed,'YYYY-MM-DD') from all_tables where owner='SCM_MGR' and table_name in ('SCM_DNM_SCS_PROD_PLAN','SCM_DNM_SCS_SHIP_RESULT','SSP_ANL_SHIP_REQ_P','SCM_DNM_SCS_STOCK','SCM_MST_SITE_ITEM','SCM_ITEM_M','SCM_SYS_CALENDAR_M','SSP_ANL_SHIP_CONFIRM')")
for r in c.fetchall(): print(r)
c.execute("select index_name, listagg(column_name,',') within group(order by column_position) from all_ind_columns where table_owner='SCM_MGR' and table_name in ('SCM_DNM_SCS_PROD_PLAN','GT_0026_PIVOT','GT_0026_ROWDATA','GT_0026_RESULT','GT_0026_PIVOT_TEMP','GT_0026_REQUESTOR') group by table_name,index_name order by 1")
for r in c.fetchall(): print(r)
for ph in (2219958897,282655382):
    c.execute("select plan_table_output from table(dbms_xplan.display_awr('fvvwqcqahm67g', :p, null, 'BASIC +ROWS +COST +PREDICATE'))", p=ph)
    for r in c.fetchall(): print(r[0])
