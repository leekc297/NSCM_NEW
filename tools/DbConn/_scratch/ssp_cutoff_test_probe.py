import sys, os
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('tobe'); cur = c.cursor()
def q(sql, *a):
    cur.execute(sql, a); return cur.fetchall()
tabs = ['SCP_ANL_PRODUCTION_PLAN','SCP_ANL_PRODUCTION_PLAN_TEST','SCP_ANL_SHIPMENT_PLAN_SEMI','SCP_ANL_SHIPMENT_PLAN_SEMI_TEST']
for t in tabs:
    print('==', t, q("select owner, object_type, status from all_objects where object_name=:1", t))
    print('  cols', q("select count(*) from all_tab_columns where owner='SCM_MGR' and table_name=:1", t))
    print('  syn', q("select owner, synonym_name, table_owner from all_synonyms where synonym_name=:1", t))
# column diff
for a,b in [(tabs[0],tabs[1]),(tabs[2],tabs[3])]:
    ca = q("select column_name, data_type, nullable, column_id from all_tab_columns where owner='SCM_MGR' and table_name=:1 order by column_id", a)
    cb = q("select column_name, data_type, nullable, column_id from all_tab_columns where owner='SCM_MGR' and table_name=:1 order by column_id", b)
    print('DIFF', a, len(ca), b, len(cb))
    na = {r[0]:r for r in ca}; nb={r[0]:r for r in cb}
    print('  only in base', [k for k in na if k not in nb]); print('  only in test', [k for k in nb if k not in na])
    print('  order same', [r[0] for r in ca]==[r[0] for r in cb])
    print('  base cols', [r[0] for r in ca])
    print('  identity/virtual', q("select column_name, identity_column, virtual_column from all_tab_cols where owner='SCM_MGR' and table_name=:1 and (identity_column='YES' or virtual_column='YES')", a))
    print('  triggers', q("select trigger_name, status from all_triggers where table_owner='SCM_MGR' and table_name=:1", a))
    print('  pk', q("select constraint_name, constraint_type from all_constraints where owner='SCM_MGR' and table_name=:1 and constraint_type in ('P','U','R')", a))
    print('  refs', q("select owner, constraint_name, table_name from all_constraints where r_constraint_name in (select constraint_name from all_constraints where owner='SCM_MGR' and table_name=:1)", a))
# dependencies
for t in [tabs[0], tabs[2]]:
    print('DEP', t, q("select owner, name, type from all_dependencies where referenced_name=:1 and name like '%SSP%' order by name", t))
