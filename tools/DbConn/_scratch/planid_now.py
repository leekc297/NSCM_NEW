import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('tobe'); cur = c.cursor()
def q(s):
    cur.execute(s); return cur.fetchall()
print('now', q("select to_char(sysdate,'YYYYMMDD HH24:MI'), to_char(sysdate,'DY','NLS_DATE_LANGUAGE=AMERICAN'), to_char(FN_NEXT_DAY(SYSDATE,'MON')-7,'YYYYMMDD') from dual"))
print('obj', q("select object_name, status, to_char(last_ddl_time,'YYYYMMDD HH24MI') from all_objects where owner='SCM_MGR' and object_name in ('PR_SCM_MST_PLAN','FN_NEXT_DAY') and object_type in ('PROCEDURE','FUNCTION')"))
print('args', q("select argument_name, data_type, in_out, defaulted from all_arguments where owner='SCM_MGR' and object_name='PR_SCM_MST_PLAN' and package_name is null order by position"))
print('last', q("select plan_cycle, max(plan_name), count(distinct division_id) from scm_mst_plan where plan_name>='20261101' group by plan_cycle"))
print('recent daily', q("select plan_name, count(*), min(plan_id), max(plan_id) from scm_mst_plan where plan_cycle='DAILY' and plan_name>='20261201' group by plan_name order by 1"))
print('weekly', q("select plan_name, count(*), min(plan_id) from scm_mst_plan where plan_cycle='WEEKLY' and plan_name>='20261116' group by plan_name order by 1"))
print('jobs', q("select job_name, enabled, state, to_char(last_start_date,'YYYYMMDD HH24:MI'), substr(job_action,1,120) from all_scheduler_jobs where upper(job_action) like '%PR_SCM_MST_PLAN%'"))
