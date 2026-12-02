import os, vt, time
cx, c = vt.db()
src = open(os.path.join(vt.FACTS, 'fix6', 'before', 'PR_SSP_ANL_SHIP_PLAN_CUTOFF.sql'), encoding='utf8', newline='').read().rstrip()
src = src.replace('PROCEDURE', 'PROCEDURE', 1)
import re
src = re.sub(r'^(\s*PROCEDURE\s+)"?PR_SSP_ANL_SHIP_PLAN_CUTOFF"?', r'\1ZZ_FIX6_OLD', src, count=1)
src = re.sub(r'END\s+PR_SSP_ANL_SHIP_PLAN_CUTOFF\s*;\s*$', 'END;', src)
c.execute("select count(*) from user_tables where 1=0")
c.execute('alter session set current_schema=SCM_MGR')
c.execute('create or replace ' + src)
c.execute("select count(*) from all_errors where owner='SCM_MGR' and name='ZZ_FIX6_OLD'"); print('old 오류', c.fetchone()[0])
try:
    c.execute("select company_id,max(plan_start_yyyymmdd) from ssp_anl_ship_plan_c where plan_start_yyyymmdd>='20261101' group by company_id order by count(*)"); cos = c.fetchall()
    cols = "DIVISION_ID,COMPANY_ID,PLAN_START_YYYYMMDD,ITEM_ID,FROM_SITE,TO_SITE,MEASURE,YYYYMMDD,BOD_ID,QTY,ROUTE_ID,INCOTERMS,TRANSPORT_MODE,BIZ_TYPE,PROJECT_CODE,FCST_TYPE,FCST_ETD_DATE,FCST_ETA_DATE,ETD_DATE,ETA_DATE,CONFIRM_FLAG,CONFIRM_ID,REQUESTOR,ATTRIBUTE1"
    for co, last in cos:
        res = []
        for p in ('ZZ_FIX6_OLD', 'PR_SSP_ANL_SHIP_PLAN_CUTOFF'):
            out = c.var(str, 4000); t = time.time()
            c.execute("begin delete from ssp_anl_ship_plan_c where company_id=:a and plan_start_yyyymmdd=:b; %s(:a,:b,:o); end;" % p, a=co, b=last, o=out)
            el = time.time() - t
            c.execute("select count(*), sum(ora_hash(%s)) from ssp_anl_ship_plan_c where company_id=:a and plan_start_yyyymmdd=:b" % cols.replace(',', "||'|'||"), a=co, b=last)
            res.append((c.fetchone(), (out.getvalue() or '')[:90], round(el, 1))); cx.rollback()
        print(co, '같음' if res[0][:2] == res[1][:2] else '다름', res, flush=True)
finally:
    cx.rollback(); c.execute('drop procedure SCM_MGR.ZZ_FIX6_OLD')
    c.execute("select object_name,object_type,status from all_objects where owner='SCM_MGR' and object_name in('PKG_SSP0003','PKG_SSP0021','PKG_SSP0060','ZZ_FIX6_OLD','PR_SSP_ANL_SHIP_CONFIRM_BATCH_N')"); print(c.fetchall())
