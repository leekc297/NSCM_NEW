import csv, collections, sys, os
rows = list(csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')))
files = {r['파일'] for r in rows}
ext = collections.Counter(os.path.splitext(f)[1].lower() or '(없음)' for f in files)
print('ext', dict(ext.most_common()))
bak = [f for f in files if '.bak' in f.lower()]
print('bak files', len(bak))
