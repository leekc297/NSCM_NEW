import glob, hashlib, json, sys
out = {p.replace('\\', '/'): hashlib.md5(open(p, 'rb').read()).hexdigest() for p in sorted(glob.glob('Doc/asisfacts/screens/*/color_rules.csv'))}
if sys.argv[1] == 'save':
    json.dump(out, open(sys.argv[2], 'w'), indent=0)
    print('saved', len(out))
else:
    old = json.load(open(sys.argv[2]))
    diff = [k for k in set(old) | set(out) if old.get(k) != out.get(k)]
    print('files', len(old), '->', len(out), 'changed', len(diff), sorted(diff))
