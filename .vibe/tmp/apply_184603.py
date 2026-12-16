import sys, json, hashlib, os, re
sys.path.insert(0, 'tools/Harness')
import vibe_merge as vm
P = 'Doc/vm_multi_project/p3/'
rd = lambda p: open(p, 'rb').read()
h = lambda b: hashlib.sha256(b).hexdigest()
MF = P + 'manifest.json'
raw = rd(MF)
man = json.loads(vm.strip_bom_text(raw))
E = [e for e in man['files'] if e.get('mode') == 'whole' and e['file'].startswith('tools/Harness/verify/')]
copied = []
for e in E:
    src = rd(e['file'])
    b = P + 'base/' + e['file']
    if not os.path.exists(b) or rd(b) != src:
        open(b, 'wb').write(src)
        copied.append(e['file'])
# manifest: 항목 블록 안 칸 줄만 바꿈
text = raw.decode('utf-8-sig') if raw.startswith(b'\xef\xbb\xbf') else raw.decode('utf-8')
bom = raw.startswith(b'\xef\xbb\xbf')
updated = []
for e in E:
    src = rd(e['file'])
    if e['sha256'] == h(src):
        continue
    f = vm.detect_format(src)
    new = {'eol': 'LF' if f['eol'] == 'NONE' else f['eol'], 'bom': f['bom'], 'final_newline': f['final_newline'],
           'encoding': f['encoding'], 'sha256': h(src), 'bytes': len(src)}
    key = '"file": ' + json.dumps(e['file'], ensure_ascii=False)
    i = text.index(key)
    s = text.rfind('{', 0, i)
    t = text.index('}', i)
    blk = text[s:t]
    for k, v in new.items():
        pat = re.compile(r'("' + k + r'":\s*)([^,\r\n]+)')
        if not pat.search(blk):
            raise SystemExit('칸 없음 %s %s' % (e['file'], k))
        blk = pat.sub(lambda m: m.group(1) + json.dumps(v, ensure_ascii=False), blk, count=1)
    text = text[:s] + blk + text[t:]
    updated.append(e['file'])
out = text.encode('utf-8')
if bom:
    out = b'\xef\xbb\xbf' + out
json.loads(text)
if updated:
    open(MF, 'wb').write(out)
print('copied', len(copied), copied)
print('manifest updated', len(updated))
