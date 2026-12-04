import csv, io
P0 = 'C:/Projects/NSCM/Doc/vm_multi_project/p0/'
PFX = '3,rules_hooks.csv,'
bak = open(P0 + 'asset_class.csv.bak_prerestore_20261203_123048', encoding='utf-8-sig', newline='').read().split('\r\n')
ex = [l for l in bak if 'prompts/examples' in l]
assert len(ex) == 39 and all(l.startswith(PFX) for l in ex)

def insert(path, rows):
    raw = open(path, 'rb').read()
    bom = raw.startswith(b'\xef\xbb\xbf')
    txt = raw.decode('utf-8-sig')
    assert '\r\n' in txt and txt.count('\n') == txt.count('\r\n'), 'not pure CRLF'
    lines = txt.split('\r\n')
    if any('prompts/examples' in l for l in lines):
        print(path, 'already has examples'); return
    idx = [i for i, l in enumerate(lines) if ',HP010,' in l and 'vmo_work_toolhealth.md' in l]
    assert len(idx) == 1, idx
    i = idx[0]
    new = lines[:i + 1] + rows + lines[i + 1:]
    out = '\r\n'.join(new)
    open(path, 'wb').write((b'\xef\xbb\xbf' if bom else b'') + out.encode('utf-8'))
    print(path, 'inserted', len(rows), 'after line', i + 1)

insert(P0 + 'asset_class_parts/rules_hooks.csv', [l[len(PFX):] for l in ex])
insert(P0 + 'asset_class.csv', ex)

# self-check: dup + column count
for p, n in ((P0 + 'asset_class.csv', 12), (P0 + 'asset_class_parts/rules_hooks.csv', 10)):
    rows = list(csv.reader(io.StringIO(open(p, encoding='utf-8-sig', newline='').read())))
    hdr = rows[0]; body = [r for r in rows[1:] if r]
    fi, ii = hdr.index('file'), hdr.index('item_id')
    keys = [(r[fi], r[ii]) for r in body]
    raw = open(p, 'rb').read()
    print(p, 'cols_hdr', len(hdr), 'bad_cols', sum(1 for r in body if len(r) != n),
          'dup', len(keys) - len(set(keys)), 'examples', sum(1 for r in body if 'prompts/examples' in r[fi]),
          'LF_only', raw.count(b'\n') - raw.count(b'\r\n'))
# parts row equals combined row minus prefix
cmb = open(P0 + 'asset_class.csv', encoding='utf-8-sig', newline='').read().split('\r\n')
prt = open(P0 + 'asset_class_parts/rules_hooks.csv', encoding='utf-8-sig', newline='').read().split('\r\n')
ce = [l[len(PFX):] for l in cmb if 'prompts/examples' in l]
pe = [l for l in prt if 'prompts/examples' in l]
print('parts==combined examples', ce == pe)
