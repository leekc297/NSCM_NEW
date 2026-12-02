# -*- coding: utf-8 -*-
"""시험 전후 기준선: SP 가 쓰는 테이블 전부의 건수와 내용 해시 합(ORA_HASH). python baseline.py save|cmp"""
import sys, os, csv, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import vt
cx, c = vt.db(); cx.call_timeout = 600000
W = set()
for f in os.listdir(os.path.join(vt.FACTS, 'src')):
    if not f.startswith(('PR_', 'SCM_ADM')):
        continue
    s = open(os.path.join(vt.FACTS, 'src', f), encoding='utf8').read(); s = re.sub(r'--[^\n]*', '', re.sub(r'/\*.*?\*/', '', s, flags=re.S))
    W |= {x.upper() for x in re.findall(r'(?:INSERT\s+INTO|MERGE\s+INTO|UPDATE|DELETE\s+FROM|DELETE)\s+(?:SCM_MGR\.)?([A-Z][A-Z0-9_]{4,})', s, re.I)}
W = {t for t in W if not t.startswith(('GT_', 'SCM_SYS_LOG'))}
c.execute("select table_name from all_tables where owner='SCM_MGR' and temporary='N' union select synonym_name from all_synonyms where owner='SCM_MGR' and synonym_name like '%SN'"); ok = {r[0] for r in c.fetchall()}
W |= {'SCM_ADM_RECIPIENT_LIST', 'SCM_MST_SITE', 'SCP_MST_SHIPMENT_LOT_SIZE', 'SSP_DNM_OWMS_STOCK', 'SCM_MST_PLAN', 'SCM_MST_PLAN_DETAIL', 'SCM_SYS_CALENDAR_M', 'SCM_MST_DIVISION', 'SCM_CODE_LOOKUP_VALUE', 'SCM_DNM_EXFACTORY_RESULT', 'SSP_MST_MODEL_USER', 'SCM_MST_FUTURE_PRICE', 'SCP_MST_BOD'}
R = {}
for t in sorted(W & ok):
    try:
        c.execute(f"select count(*) from {t}"); n = c.fetchone()[0]
        syn = t
        c.execute("select table_owner,table_name from all_synonyms where owner='SCM_MGR' and synonym_name=:1", [t]); y = c.fetchone(); o, n2 = y or ('SCM_MGR', t)
        c.execute("select column_name from all_tab_columns where owner=:1 and table_name=:2 and data_type not in('CLOB','BLOB','LONG','NCLOB') order by column_id", [o, n2]); col = [r[0] for r in c.fetchall()]
        h = None
        if n and n < 3000000:
            c.execute(f"select sum(ora_hash({'||chr(1)||'.join(chr(34)+x+chr(34) for x in col[:40])})) from {t}"); h = str(c.fetchone()[0])
        R[t] = [n, h]
    except Exception as e:
        R[t] = ['ERR', str(e)[:80]]
f = os.path.join(vt.HERE, 'facts', 'baseline.json')
if sys.argv[1] == 'save':
    json.dump(R, open(f, 'w')); print('저장', len(R), '오류', [t for t in R if R[t][0] == 'ERR'])
else:
    B = json.load(open(f)); d = [(t, B.get(t), R.get(t)) for t in sorted(set(B) | set(R)) if B.get(t) != R.get(t)]; print('다른 테이블', len(d)); [print(*x) for x in d]
