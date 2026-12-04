"""whole-BASE 사본 재생성(개선안 20261203123303_SELF).
manifest.json 의 mode whole 항목 중 원문 sha256 과 사본 또는 manifest sha256 이 다른 파일만 원문을 사본 경로로 바이트 그대로 복사하고,
manifest.json 의 그 항목 eol, bom, final_newline, encoding, sha256, bytes 줄만 바꿈(나머지 글자, 줄 순서 그대로).
실행: python -u whole_refresh.py <repo> [--dry]
"""
import hashlib, json, os, re, sys

repo = os.path.abspath(sys.argv[1])
dry = '--dry' in sys.argv
sys.path.insert(0, os.path.join(repo, 'tools', 'Harness'))
import vibe_merge as vm  # noqa: E402

mp = os.path.join(repo, 'Doc', 'vm_multi_project', 'p3', 'manifest.json')
raw = open(mp, 'rb').read()
text = raw.decode('utf-8')
m = json.loads(text)
changed = []
for e in m['files']:
    if e['mode'] != 'whole':
        continue
    src = open(os.path.join(repo, e['file']), 'rb').read()
    cp = os.path.join(repo, e['path'])
    cur = open(cp, 'rb').read() if os.path.exists(cp) else None
    h = hashlib.sha256(src).hexdigest()
    if cur == src and e['sha256'] == h:
        continue
    fmt = vm.detect_format(src)
    new = {'eol': fmt['eol'], 'bom': fmt['bom'], 'final_newline': fmt['final_newline'], 'encoding': fmt['encoding'], 'sha256': h, 'bytes': len(src)}
    changed.append({'file': e['file'], 'old_sha256': e['sha256'], 'new_sha256': h, 'old_bytes': e['bytes'], 'new_bytes': len(src),
                    'fmt_changed': {k: [e[k], v] for k, v in new.items() if k not in ('sha256', 'bytes') and e[k] != v}})
    # manifest 텍스트: 이 항목 블록 안 6개 키 줄만 바꿈
    key = '"file": ' + json.dumps(e['file'], ensure_ascii=False) + ','
    a = text.index(key)
    assert text.count(key) == 1, key
    b = text.index('}', a)
    blk = text[a:b]
    for k, v in new.items():
        pat = re.compile(r'("%s": )([^,\n]+)' % re.escape(k))
        assert len(pat.findall(blk)) == 1, (e['file'], k)
        blk = pat.sub(lambda mm: mm.group(1) + json.dumps(v, ensure_ascii=False), blk)
    text = text[:a] + blk + text[b:]
    if not dry:
        os.makedirs(os.path.dirname(cp), exist_ok=True)
        with open(cp, 'wb') as f:
            f.write(src)
print(json.dumps({'changed': len(changed), 'files': changed}, ensure_ascii=False, indent=1))
if not dry and changed:
    json.loads(text)
    with open(mp, 'wb') as f:
        f.write(text.encode('utf-8'))
    print('manifest written', len(text.encode('utf-8')), 'bytes')
