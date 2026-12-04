# -*- coding: utf-8 -*-
import json, re, os
REPO = r'C:\Projects\NSCM'
NEW = ['docDir.testResult', 'docDir.screenDesign', 'docDir.screenAnalysis', 'docDir.unitTest', 'feFile.asisMapping',
       'term.cloudMigration', 'account.leekc297', 'repo.NSCM_NEW', 'session.vm_dmf0082', 'term.META']
rows_dir = os.path.join(REPO, 'Doc', 'vm_multi_project', 'p3', 'tpl_draft', 'rows')
for name in ['tobe_rule_registry', 'user_rules', 'quick', 'user_checks', 'steps']:
    d = json.load(open(os.path.join(rows_dir, name + '.json'), encoding='utf-8'))
    for r in d['rows']:
        hit = [n for n in r['names'] if n in NEW]
        if hit:
            print(name, d['file'], r['item_id'], r['key'], {n: r['replaced'][n] for n in hit})
rep = json.load(open(os.path.join(REPO, '.vibe', 'orch', 'selfcheck', 'repair_20261202221533_SELF.json'), encoding='utf-8'))
s = json.dumps(rep, ensure_ascii=False, indent=1)
for m in re.finditer(r'[^\n]{0,300}(docDir\.testResult|leekc297|placeholders\.csv)[^\n]{0,600}', s):
    print('REP:', m.group(0)[:900])
    print('---')
