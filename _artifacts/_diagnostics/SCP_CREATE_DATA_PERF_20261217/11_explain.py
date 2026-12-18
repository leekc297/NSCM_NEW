import sys, importlib.util
sys.argv=['x','NONE']
spec=importlib.util.spec_from_file_location('t','_artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217/10_test.py')
src=open(spec.origin,encoding='utf-8').read().split("c=dbconn.connect('tobe')")[0]
g={}; exec(src,g)
import dbconn
c=dbconn.connect('tobe'); cur=c.cursor()
cur.execute("alter session set current_schema=SCM_MGR"); cur.execute("alter session set optimizer_adaptive_plans=false"); cur.execute("alter session set optimizer_dynamic_sampling=2")
for k,v,card in [('LL1','ORIG','CARDINALITY(A 25)'),('LL1','HASH','CARDINALITY(A 25)'),('LL2','ORIG','CARDINALITY(A 25)'),('LL2','HASH','CARDINALITY(A 25)'),('PK','ORIG','CARDINALITY(A 2)'),('PK','HASH','CARDINALITY(A 2)')]:
    sql=g['VAR'][k][v]
    if '/*+ ' in sql: sql=sql.replace('/*+ ','/*+ '+card+' ',1)
    else: sql=g['hint'](sql,card,'MERGE ' if k=='PK' else 'SELECT ')
    sid=f'{k}{v}'
    for bk,bv in g['B'][k].items(): sql=__import__('re').sub(':'+bk+r'\b', (str(bv) if isinstance(bv,int) else "'"+bv+"'"), sql)
    cur.execute(f"explain plan set statement_id='{sid}' for "+sql)
    cur.execute("select id, lpad(' ',depth)||operation||' '||options||' '||object_name from plan_table where statement_id=:s and (object_name like '%WORK_CALENDAR%' or object_name in ('IA','VW_GBF_36') or operation like '%JOIN%' or (operation like 'NESTED%' and depth<4) or operation like 'VIEW%' and depth<6) order by id",s=sid)
    print(k,v,card); [print('   ',r[0],r[1]) for r in cur.fetchall()[:10]]
    cur.execute("delete from plan_table where statement_id=:s",s=sid)
c.rollback()
