import json, os
D = os.path.dirname(os.path.abspath(__file__))
T = os.path.join(os.environ['LOCALAPPDATA'], 'Temp', 'vmo_rt_20261203')
b = json.load(open(os.path.join(T, 'before.json'), encoding='utf-8'))
p = json.load(open(os.path.join(T, 'after.json'), encoding='utf-8'))
a = json.load(open(os.path.join(D, 'after.json'), encoding='utf-8'))
bd = {d['file']: d['methods'] for d in b['diffs']}
pd = {d['file']: d['methods'] for d in p['diffs']}
ad = {d['file']: d['methods'] for d in a['diffs']}
ex = [r for r in a['rows'] if 'prompts/examples' in r['file']]
ok = sum(1 for r in ex if r['chosen_same'] and all(v is True for v in r['methods'].values()))
print('12:28:55 before files', b['files'], 'diff', b['diffCount'], '| 12:29:57 prev-after files', p['files'], 'diff', p['diffCount'],
      '| now', a['measuredAt'], 'files', a['files'], 'diff', a['diffCount'])
print('examples', len(ex), 'match', ok)
print('new diffs vs before:', {k: v for k, v in ad.items() if k not in bd})
print('gone diffs vs before:', [k for k in bd if k not in ad])
