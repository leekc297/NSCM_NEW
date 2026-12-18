import sys, re, time
sys.path.insert(0,'tools/DbConn'); import dbconn
D='_artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217'
def seg(name, start_pat, end_pat):
    s=open(f'{D}/src/{name}.ASIS.sql',encoding='utf-8').read()
    i=s.index(start_pat); j=s.index(end_pat,i)
    return s[i:j]
def bindify(t, names):
    for n in names: t=re.sub(r'\b'+n+r'\b', ':'+n.lower(), t)
    return t
LL1=seg('PR_SCP_XLS_PSI_GLOBAL_SMALL','INSERT\n          INTO GT_XPGS_LINELOAD','\n        ;')
LL2=seg('PR_SCP_XLS_PSI_GLOBAL_SMALL_S','INSERT\n              INTO GT_XPGS_LINELOAD','\n            ;')
PK=seg('PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S','MERGE INTO SCP_XLS_PSI_GLOBAL_SMALL_PACK A','SET A.CHILD_ITEM_ID = IA.CHILD_ITEM_ID')+'SET A.CHILD_ITEM_ID = IA.CHILD_ITEM_ID'
LL1=bindify(LL1,['V_DIVISION_ID','V_PLAN_START_YYYYMMDD','V_PLAN_TYPE','V_SEQ','V_TO_YYYYMMDD'])
LL2=bindify(LL2,['V_DIVISION_ID','V_PLAN_START_YYYYMMDD','V_PLAN_TYPE','V_SEQ','V_CREATE_FROM_YYYYMMDD','V_CREATE_TO_YYYYMMDD'])
PK=bindify(PK,['V_PLAN_START_YYYYMMDD','V_CREATE_FROM_YYYYMMDD','P_PLAN_TYPE','N_SEQ'])
def hint(t,h,first='SELECT '):
    k=t.index(first); return t[:k]+first+'/*+ '+h+' */ '+t[k+len(first):]
VAR={
 'LL1':{'FULLLOW':hint(LL1,'CARDINALITY(A 25) USE_HASH(M) FULL(M)'),'FULL':hint(LL1,'USE_HASH(M) FULL(M)'),'HASHLOW':hint(LL1,'CARDINALITY(A 25) USE_HASH(M)'),'ORIG':LL1,'HASH':hint(LL1,'USE_HASH(M)'),'NLFORCE':hint(LL1,'LEADING(A C) USE_NL(M) INDEX(M IDX01_SCM_WORK_CALENDAR_M)')},
 'LL2':{'FULLLOW':hint(LL2,'CARDINALITY(A 25) USE_HASH(M) FULL(M)'),'FULL':hint(LL2,'USE_HASH(M) FULL(M)'),'HASHLOW':hint(LL2,'CARDINALITY(A 25) USE_HASH(M)'),'ORIG':LL2,'HASH':hint(LL2,'USE_HASH(M)')},
 'PK':{'HASHLOW':hint(PK,'CARDINALITY(A 2) USE_HASH(IA) NO_PUSH_PRED(IA)','MERGE '),'ORIG':PK,'HASH':hint(PK,'USE_HASH(IA) NO_PUSH_PRED(IA)','MERGE '),'NLFORCE':hint(PK,'LEADING(A) USE_NL(IA) PUSH_PRED(IA)','MERGE ')},
}
B={'LL1':dict(v_division_id='40',v_plan_start_yyyymmdd='20261116',v_plan_type='FN',v_seq=2,v_to_yyyymmdd='20281112'),
   'LL2':dict(v_division_id='40',v_plan_start_yyyymmdd='20261116',v_plan_type='FN',v_seq=2,v_create_from_yyyymmdd='20261116',v_create_to_yyyymmdd='20281112'),
   'PK':dict(v_plan_start_yyyymmdd='20261116',v_create_from_yyyymmdd='20261116',p_plan_type='FN',n_seq=2)}
CHK={'LL':"select count(*), sum(ora_hash(division_id||'|'||scm_site_id||'|'||operation_group||'|'||operation_id||'|'||line_id||'|'||measure||'|'||qty||'|'||capa_tact||'|'||working_time||'|'||yyyymmdd||'|'||iso_yyyyww||'|'||time_term||'|'||week_column)) from scm_mgr.gt_xpgs_lineload",
     'PK':"select count(*), sum(ora_hash(xls_key1||'|'||child_item_id)), count(child_item_id) from scm_mgr.scp_xls_psi_global_small_pack where plan_start_yyyymmdd='20261116' and plan_type='FN' and seq=2 and create_from_yyyymmdd='20261116'"}
c=dbconn.connect('tobe'); c.call_timeout=900000; cur=c.cursor()
cur.execute("alter session set current_schema=SCM_MGR")
cur.execute("alter session set optimizer_adaptive_plans=false")
cur.execute("alter session set optimizer_dynamic_sampling=2")
cur.execute("delete from gt_xpgs_line_workingtime_by_loss")
cur.execute("insert into gt_xpgs_line_workingtime_by_loss(division_id,scm_site_id,operation_id,line_id,yyyymmdd,working_time) select a.division_id,a.plant_site_id,a.operation_id,a.line_id,a.yyyymmdd,a.working_time from table(fn_line_workingtime_by_loss('40','20261116','20281112',null)) a")
print('WT rows',cur.rowcount, flush=True)
c.commit()  # GT: keep WT if on commit preserve; recheck
cur.execute("select count(*) from gt_xpgs_line_workingtime_by_loss"); print('WT after commit',cur.fetchone(), flush=True)
only=sys.argv[1:] or None
for k,vs in VAR.items():
    for v,sql in vs.items():
        tag=f'{k}_{v}'
        if only and tag not in only: continue
        sql=sql.replace(sql.split()[0], sql.split()[0]+f' /* TST_{tag}_1217 */',1) if False else sql
        cur.execute("select value from v$mystat s join v$statname n using(statistic#) where n.name='session logical reads'"); lr0=cur.fetchone()[0]
        t=time.time()
        try:
            cur.execute(sql, B[k]); n=cur.rowcount; el=time.time()-t
        except Exception as e:
            print(tag,'ERROR',str(e)[:200],round(time.time()-t,1), flush=True); c.rollback(); continue
        cur.execute("select value from v$mystat s join v$statname n using(statistic#) where n.name='session logical reads'"); lr=cur.fetchone()[0]-lr0
        cur.execute("select prev_sql_id, prev_child_number from v$session where sid=sys_context('userenv','sid')")
        cur.execute(CHK['PK' if k=='PK' else 'LL']); h=cur.fetchone()
        cur.execute("select sql_id, plan_hash_value from v$sql where sql_text like :p and sql_text not like '%v$sql%' order by last_active_time desc fetch first 1 rows only", p=sql[:60]+'%')
        pid=cur.fetchone()
        ops=[]
        if pid:
            cur.execute("select id, operation||' '||options||' '||object_name from v$sql_plan where sql_id=:s and plan_hash_value=:p and (object_name in ('SCM_WORK_CALENDAR_M','IDX01_SCM_WORK_CALENDAR_M','PK_SCM_WORK_CALENDAR_M') or operation like 'VIEW%' or operation like 'HASH JOIN%' or operation like 'NESTED%') and child_number=(select max(child_number) from v$sql_plan where sql_id=:s and plan_hash_value=:p) order by id", s=pid[0], p=pid[1])
            ops=[f'{a}:{b}' for a,b in cur.fetchall()][:12]
        print(tag, 'rows',n, 'sec',round(el,1), 'gets',lr, 'chk',h, 'plan',pid, flush=True)
        print('   ', ' | '.join(ops), flush=True)
        c.rollback()
