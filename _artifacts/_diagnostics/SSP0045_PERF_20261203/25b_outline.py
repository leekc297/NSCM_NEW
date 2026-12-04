import sys, importlib.util
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
for sid in ['cja760d5h2duj','5a2vd70htht3z','4dwjs67gzwwru']:
    cur.execute("select plan_table_output from table(dbms_xplan.display_cursor(:s, null, 'BASIC +OUTLINE +NOTE'))", s=sid)
    lines=[r[0] for r in cur]
    print('==', sid); [print(l) for l in lines if any(k in l for k in ('OPT_PARAM','dynamic','adaptive','OPTIMIZER_FEATURES','Note'))]
