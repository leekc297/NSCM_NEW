import sys, io, subprocess
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
B=r'C:/Projects/NSCM/tools/Gen/pkg_perf_bench.py'
for tag,f in [('B','body_before.sql'),('A','body_after_ds.sql'),('B2','body_before.sql'),('A2','body_after_ds.sql')]:
    c.execute('CREATE OR REPLACE '+io.open(f,encoding='utf-8').read())
    c.execute("select status from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0027' and object_type='PACKAGE BODY'"); print(tag,c.fetchone(),flush=True)
    for k in range(2):
        subprocess.run([sys.executable,'-u',B,'run','PKG_SCP0027.P_SCP0027_GET_PROJECTROUTE_ELECTRODE','--cases','cases.json','--out',f'ab_{tag}{k}.json','--no-sql'],capture_output=True,timeout=400)
        r=subprocess.run([sys.executable,'-u',B,'diff','base.json',f'ab_{tag}{k}.json'],capture_output=True,text=True,encoding='utf-8',errors='replace')
        print(tag,k,' / '.join(l.split('|')[-1].strip() for l in r.stdout.splitlines() if l[:1].isdigit()), r.stdout.strip().splitlines()[-1],flush=True)
