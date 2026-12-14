import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('tobe'); cur = c.cursor()
for name, var in [('PR_SSP_ANL_SHIP_PLAN_EE','V_SCP_PLAN_START_YYYYMMDD'),('PR_SSP_ANL_SHIP_PLAN_40','V_PLAN_START_YYYYMMDD'),('PR_SSP_ANL_SHIP_PLAN_EE','SCP_ANL_SHIPMENT_PLAN_SEMI'),('PR_SSP_MAIL_SHIP_REQ_MINUS_BALANCE_40','SCP_ANL_SHIPMENT_PLAN_SEMI'),('PR_SSP_ANL_SHIP_REQ_SEMI','SCP_ANL_SHIPMENT_PLAN_SEMI')]:
    cur.execute("select line from all_source where owner='SCM_MGR' and name=:1 and upper(text) like '%'||:2||'%' and (upper(text) like '%:=%' or upper(text) like '% INTO %' or upper(text) like '%FROM%') order by line", (name, var))
    lines = [r[0] for r in cur.fetchall()]
    print('##', name, var, lines[:12])
    for l in lines[:4]:
        cur.execute("select line, text from all_source where owner='SCM_MGR' and name=:1 and line between :2 and :3 order by line", (name, l-12, l+22))
        for a,t in cur.fetchall(): print(a, t.rstrip()[:150])
        print('--')
