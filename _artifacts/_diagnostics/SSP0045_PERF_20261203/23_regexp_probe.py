import sys, importlib.util, time
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
RX="REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')"
TR=("SUBSTR(M.PLAN_ID, INSTR(M.PLAN_ID, '-', -1) + 1) IS NOT NULL "
    "AND TRANSLATE(SUBSTR(M.PLAN_ID, INSTR(M.PLAN_ID, '-', -1) + 1), '#0123456789', '#') IS NULL")
def stat():
    cur.execute("select s.value from v$mystat s join v$statname n on n.statistic#=s.statistic# where n.name='CPU used by this session'")
    return cur.fetchone()[0]
def run(label, pred, rep=20):
    sql=f"select count(*) from SCP_EGN_OTPT_SIPM_M M where {pred}"
    cur.execute(sql); n=cur.fetchone()[0]
    c0=stat(); t0=time.time()
    for _ in range(rep):
        cur.execute(sql); cur.fetchone()
    el=time.time()-t0; cpu=(stat()-c0)/100
    print(f'{label:28s} rows={n:6d} rep={rep} elapsed={el:.2f}s cpu={cpu:.2f}s per_row_us={el/rep/21547*1e6:.2f}', flush=True)
    return n
cur.execute("select count(*), count(distinct plan_id), max(length(plan_id)) from SCP_EGN_OTPT_SIPM_M"); print('table', cur.fetchone())
for nls in [None, "ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'", "ALTER SESSION SET NLS_SORT='BINARY_CI' NLS_COMP='LINGUISTIC'"]:
    if nls: cur.execute(nls)
    cur.execute("select value from nls_session_parameters where parameter in ('NLS_LANGUAGE','NLS_SORT','NLS_COMP') order by parameter"); print('NLS', [r[0] for r in cur])
    a=run('none', '1=1'); b=run('regexp', RX); t=run('translate', TR)
    cur.execute(f"select count(*) from SCP_EGN_OTPT_SIPM_M M where ({RX} and not ({TR})) or ({TR} and not ({RX}))"); print('mismatch rows', cur.fetchone()[0], flush=True)
cur.execute("ALTER SESSION SET NLS_SORT='BINARY' NLS_COMP='BINARY'")
cur.execute("select plan_id, count(*) from SCP_EGN_OTPT_SIPM_M group by plan_id order by 2 desc fetch first 8 rows only")
for r in cur: print('plan_id', r)
