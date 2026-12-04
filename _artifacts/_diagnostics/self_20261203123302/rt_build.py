"""항목 17 왕복 검증 재생성. %TEMP%/vmo_rt_20261203/rt_build.py(12:28:51, VMO 20261202223649_SELF) 사본. 규칙 같음."""
import csv, glob, hashlib, json, os, sys, time
from datetime import datetime

repo = os.path.abspath(sys.argv[1])
out = sys.argv[sys.argv.index('--out') + 1]
sys.path.insert(0, os.path.join(repo, 'tools', 'Harness'))
import vibe_merge as vm  # noqa: E402

t0 = time.time()
p3 = os.path.join(repo, 'Doc', 'vm_multi_project', 'p3')
with open(os.path.join(repo, 'Doc', 'vm_multi_project', 'p0', 'asset_class.csv'), encoding='utf-8-sig', newline='') as f:
    files = sorted({r['file'] for r in csv.DictReader(f)})
with open(os.path.join(p3, 'nscm_values.json'), 'rb') as f:
    values = json.loads(vm.strip_bom_text(f.read()))


def load(p):
    with open(p, encoding='utf-8-sig') as f:
        return json.load(f)


arts = {}
for e in load(os.path.join(p3, 'manifest.json'))['files']:
    arts.setdefault(e['file'], {})['whole-BASE'] = e
for e in load(os.path.join(p3, 'tpl_draft', 'manifest_tpl.json'))['files']:
    arts.setdefault(e['file'], {})['text-BASE-TPL'] = e
for p in glob.glob(os.path.join(p3, 'layers', '*', 'manifest_entry.json')):
    e = load(p)
    arts.setdefault(e['file'], {})['rows'] = e
order = ['rows', 'text-BASE-TPL', 'whole-BASE', 'whole-PROJECT']
layer_cnt = {k: sum(1 for f in files if k in arts.get(f, {})) for k in order[:3]}
rows, diffs, missing = [], [], []
by = {k: {'files': 0, 'same': 0, 'diff': 0, 'error': 0} for k in order}
chosen_by = {k: 0 for k in order}
for rel in files:
    ap = os.path.join(repo, rel)
    if not os.path.exists(ap):
        missing.append(rel)
        continue
    with open(ap, 'rb') as f:
        raw = f.read()
    h = hashlib.sha256(raw).hexdigest()
    ms = dict(arts.get(rel, {}))
    ms['whole-PROJECT'] = {'file': rel, 'mode': 'whole', 'layer': 'PROJECT', 'path': rel}
    res = {}
    for k in order:
        if k not in ms:
            continue
        by[k]['files'] += 1
        try:
            b = vm.merge(ms[k], values, {'baseDir': repo})
            ok = hashlib.sha256(b).hexdigest() == h
            by[k]['same' if ok else 'diff'] += 1
            res[k] = ok
        except vm.MergeError as err:
            by[k]['error'] += 1
            res[k] = 'ERR ' + str(getattr(err, 'code', err))
    ch = next(k for k in order if k in res)
    chosen_by[ch] += 1
    row = {'file': rel, 'orig_sha256': h, 'orig_bytes': len(raw), 'chosen': ch, 'chosen_same': res[ch] is True, 'methods': res}
    if not all(v is True for v in res.values()):
        diffs.append(row)
    rows.append(row)
rep = {
    'measuredAt': datetime.now().astimezone().isoformat(timespec='seconds'),
    'files': len(rows), 'layerArtifacts': layer_cnt, 'chosenByMethod': chosen_by, 'byMethod': by,
    'chosenSame': sum(1 for r in rows if r['chosen_same']), 'diffCount': len(diffs), 'missingCount': len(missing),
    'diffs': diffs, 'missing': missing, 'seconds': round(time.time() - t0, 1), 'rows': rows,
}
with open(out, 'w', encoding='utf-8', newline='\n') as f:
    f.write(json.dumps(rep, ensure_ascii=False, indent=1) + '\n')
print('files %d chosenSame %d diffCount %d missingCount %d' % (rep['files'], rep['chosenSame'], rep['diffCount'], rep['missingCount']))
print('seconds', rep['seconds'])
