import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('tobe'); cur = c.cursor()
def show(name, a, b):
    cur.execute("select line, text from all_source where owner='SCM_MGR' and name=:1 and line between :2 and :3 order by line", (name,a,b))
    print('##', name, a, b)
    for l,t in cur.fetchall(): print(l, t.rstrip()[:160])
show('PR_SSP_ANL_SHIP_PLAN_CUTOFF', 505, 545)
show('PR_SSP_ANL_SHIP_PLAN_40', 355, 380)
show('PR_SSP_ANL_SHIP_PLAN_40', 428, 450)
show('PR_SSP_ANL_SHIP_PLAN_EE', 1318, 1345)
show('PR_SSP_ANL_SHIP_PLAN_EE', 1440, 1465)
cur.execute("select line,text from all_source where owner='SCM_MGR' and name='PR_SSP_ANL_SHIP_PLAN_P' and regexp_like(upper(text),'PR_SSP_|SCP_ANL') order by line")
print('## P', cur.fetchall()[:30])
