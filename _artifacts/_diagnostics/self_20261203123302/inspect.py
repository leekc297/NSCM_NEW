import csv, io, sys
P0 = 'C:/Projects/NSCM/Doc/vm_multi_project/p0/'
bak = open(P0 + 'asset_class.csv.bak_prerestore_20261203_123048', encoding='utf-8-sig', newline='').read()
cur = open(P0 + 'asset_class.csv', encoding='utf-8-sig', newline='').read()
bl = bak.split('\r\n'); cl = cur.split('\r\n')
ex = [l for l in bl if 'prompts/examples' in l]
rest = [l for l in bl if 'prompts/examples' not in l]
print('bak lines', len(bl), 'examples', len(ex), 'rest==cur', rest == cl)
if rest != cl:
    import difflib
    for d in list(difflib.unified_diff(rest, cl, lineterm='', n=0))[:20]:
        print(d[:200])
for i, l in enumerate(bl):
    if 'prompts/examples' in l:
        print('first example idx', i, 'prev', bl[i-1][:80]); break
for r in csv.reader(io.StringIO('\n'.join(ex))):
    print(len(r), r[2], r[3], r[5], r[6], r[7], r[8], r[11])
print(ex[0])
