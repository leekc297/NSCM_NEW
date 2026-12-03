# -*- coding: utf-8 -*-
"""SSP BATCH JOB VALIDATION 시험: 원문, 컬럼, 키를 ZIOUI1 에서 새로 받음. 결과 facts/src/*.sql, facts/columns.csv, facts/keys.csv, facts/synonyms.csv, facts/src_hash.csv, facts/jobs.csv"""
import sys, os, re, csv, hashlib, collections
HERE = os.path.dirname(os.path.abspath(__file__))
# 2026-12-03 VMO 20261202234731_SELF_2: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()(NSCM = 종전 값). import 실패 = 종전 계산
import os as _vc_os, sys as _vc_sys
_HARNESS_DIR = _vc_os.path.join(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__)))), 'Harness')
try:
    if _HARNESS_DIR not in _vc_sys.path:
        _vc_sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    ROOT = _vc.project_root()
    TOOLS = _vc.tools_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
    TOOLS = _vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__))))
sys.path[:0] = [os.path.join(TOOLS, 'Docs'), os.path.join(TOOLS, 'DbConn')]
import user_manual  # noqa  경로 설정
from dbconn import connect
F = os.path.join(HERE, 'facts'); os.makedirs(os.path.join(F, 'src'), exist_ok=True)
cx = connect('tobe'); cx.call_timeout = 120000; c = cx.cursor()


def w(name, head, rows):
    with open(os.path.join(F, name), 'w', encoding='utf-8-sig', newline='') as fh:
        x = csv.writer(fh); x.writerow(head); x.writerows(rows)


strip = lambda s: re.sub(r'--[^\n]*', '', re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), s, flags=re.S))
c.execute("select job_name,enabled,job_action,repeat_interval from all_scheduler_jobs where owner='SCM_MGR' and (job_name like '%SSP%' or upper(job_action) like '%SSP%') order by 1")
J = c.fetchall(); roots = {}
for n, e, a, r in J:
    for p in set(re.findall(r'\b(PR_\w+)', strip(a or ''))):
        roots.setdefault(p, []).append(n)
w('jobs.csv', ['job', 'enabled', 'action', 'interval'], J)
c.execute("select name,referenced_name,referenced_type from all_dependencies where owner='SCM_MGR' and referenced_owner='SCM_MGR' and type in('PROCEDURE','PACKAGE BODY','FUNCTION','VIEW')")
dep = collections.defaultdict(set)
for a, b, t in c.fetchall():
    if t in ('PROCEDURE', 'PACKAGE', 'FUNCTION', 'VIEW'):
        dep[a].add((b, t))
sp, others, st = {}, {}, [(p, 'PROCEDURE', 0, p) for p in roots]
while st:
    p, t, d, r = st.pop()
    tgt = sp if t == 'PROCEDURE' else others
    if p in tgt:
        continue
    tgt[p] = (t, d, r)
    for b, bt in dep[p]:
        if bt == 'PROCEDURE' or d <= 1 or t != 'VIEW':
            st.append((b, bt, d + 1, r))
hashes = []
c.execute("select name,type,text from all_source where owner='SCM_MGR' and type in('PROCEDURE','PACKAGE BODY','FUNCTION') order by name,type,line")
src = collections.defaultdict(list)
for n, t, x in c:
    src[n].append(x or '')
for n in list(sp) + [o for o in others if others[o][0] != 'VIEW']:
    s = ''.join(src.get(n, [])).replace('\r', '')
    open(os.path.join(F, 'src', n + '.sql'), 'w', encoding='utf8', newline='\n').write(s)
    if n in sp:
        hashes.append([n, sp[n][1], s.count('\n') + 1, len(s), hashlib.md5(s.encode()).hexdigest(), '|'.join(roots.get(n, []))])
c.execute("select view_name,text from all_views where owner='SCM_MGR'")
for n, t in c.fetchall():
    if n in others:
        open(os.path.join(F, 'src', n + '.view.sql'), 'w', encoding='utf8', newline='\n').write(t or '')
w('src_hash.csv', ['sp', 'depth', 'lines', 'chars', 'md5', 'jobs'], sorted(hashes))
c.execute("select distinct referenced_owner,referenced_name,referenced_type from all_dependencies where owner='SCM_MGR' and name in (%s) and referenced_type in('TABLE','VIEW','SYNONYM')" % ','.join(f"'{x}'" for x in sp))
R = c.fetchall(); syn = {}
c.execute("select owner,synonym_name,table_owner,table_name from all_synonyms where owner in('SCM_MGR','PUBLIC')")
for o, s, to, tn in c.fetchall():
    if o == 'SCM_MGR' or s not in syn:
        syn[s] = (to, tn)
tabs = set()
for o, n, t in R:
    tabs.add((o, n) if t != 'SYNONYM' else syn.get(n, (o, n)))
w('synonyms.csv', ['synonym', 'owner', 'table'], sorted([n, *syn[n]] for o, n, t in R if t == 'SYNONYM' and n in syn))
names = sorted({n for o, n in tabs})
cols, keys, info = [], [], []
for i in range(0, len(names), 400):
    L = ','.join(f"'{x}'" for x in names[i:i + 400])
    c.execute(f"select owner,table_name,column_name,data_type,char_length,data_precision,data_scale,nullable,column_id from all_tab_columns where owner in('SCM_MGR','INF_MGR','FP_MGR') and table_name in({L}) order by 1,2,9"); cols += c.fetchall()
    c.execute(f"select k.owner,k.table_name,k.constraint_type,k.constraint_name,listagg(cc.column_name,',') within group(order by cc.position) from all_constraints k join all_cons_columns cc on cc.owner=k.owner and cc.constraint_name=k.constraint_name where k.owner in('SCM_MGR','INF_MGR','FP_MGR') and k.constraint_type in('P','U') and k.table_name in({L}) group by k.owner,k.table_name,k.constraint_type,k.constraint_name"); keys += c.fetchall()
    c.execute(f"select owner,table_name,num_rows,temporary,duration from all_tables where owner in('SCM_MGR','INF_MGR','FP_MGR') and table_name in({L})"); info += c.fetchall()
w('columns.csv', ['owner', 'table', 'column', 'type', 'char_len', 'prec', 'scale', 'nullable', 'pos'], cols)
w('keys.csv', ['owner', 'table', 'type', 'name', 'columns'], keys); w('tables.csv', ['owner', 'table', 'num_rows', 'temporary', 'duration'], info)
print('SP', len(sp), 'other', len(others), 'tables', len(names), 'cols', len(cols), 'keys', len(keys))
c.execute("select grantee,privilege from dba_sys_privs where grantee='SCM_MGR'"); print(c.fetchall())
c.execute("select name from v$database"); print(c.fetchall())
