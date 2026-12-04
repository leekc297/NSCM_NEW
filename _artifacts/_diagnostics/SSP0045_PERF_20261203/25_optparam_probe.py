import sys, importlib.util, time
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
# 사내 기본 TRUE / 2. 힌트로 반대값(FALSE / 0)을 주고 커서 환경에 반영되는지 확인
tag = 'SSP0045_OPTPARAM_PROBE_' + time.strftime('%H%M%S')
sql = f"SELECT /*+ OPT_PARAM('optimizer_adaptive_plans' 'false') OPT_PARAM('optimizer_dynamic_sampling' 0) */ COUNT(*) FROM SCM_MST_SITE WHERE SCM_SITE_ID IS NOT NULL /* {tag} */"
cur.execute(sql); print('rows', cur.fetchone())
sql2 = f"SELECT COUNT(*) FROM SCM_MST_SITE WHERE SCM_SITE_ID IS NOT NULL /* {tag}_B */"
cur.execute(sql2); cur.fetchone()
cur.execute("""select s.sql_id, case when s.sql_text like '%OPT_PARAM%' then 'HINT' else 'NOHINT' end, e.name, e.value
  from v$sql s join v$sql_optimizer_env e on e.sql_id = s.sql_id and e.child_number = s.child_number
 where s.sql_text like :t and s.sql_text not like '%v$sql%' and e.name in ('optimizer_adaptive_plans','optimizer_dynamic_sampling','optimizer_adaptive_reporting_only')
 order by 2, 3""", t=f'%{tag}%')
for r in cur: print(r)
# PL/SQL 안 INSERT 힌트 위치 확인 (GTT, 커밋 없음)
cur.execute(f"""BEGIN
  INSERT /*+ OPT_PARAM('optimizer_adaptive_plans' 'false') OPT_PARAM('optimizer_dynamic_sampling' 0) */ INTO GT_SSP0045_FILTER (DIVISION_ID)
  SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ROWNUM = 1 AND '{tag}' IS NOT NULL;
  DELETE FROM GT_SSP0045_FILTER;
END;""")
cur.execute("""select s.sql_id, substr(s.sql_text,1,60), e.name, e.value
  from v$sql s join v$sql_optimizer_env e on e.sql_id = s.sql_id and e.child_number = s.child_number
 where s.sql_text like :t and s.sql_text like 'INSERT%' and e.name in ('optimizer_adaptive_plans','optimizer_dynamic_sampling') order by 3""", t=f'%{tag}%')
for r in cur: print(r)
c.rollback()
