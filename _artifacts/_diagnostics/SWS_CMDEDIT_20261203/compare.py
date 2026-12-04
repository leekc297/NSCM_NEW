"""반영 전후 명령 편집 비교. 늘어난 항목에서 무작위 20건(없으면 전부)을 뽑아 원문 명령에서 6종 쓰기와 대상 파일 이름을 대조
사용: python compare.py <before.json> <after.json>"""
import collections, glob, json, os, random, re, sys

b, a = (json.load(open(p, encoding='utf-8')) for p in sys.argv[1:3])
common = {x[0] for x in b['cmd']} & {x[0] for x in a['cmd']}
cb = collections.Counter(tuple(x) for x in b['cmd'] if x[0] in common)
ca = collections.Counter(tuple(x) for x in a['cmd'] if x[0] in common)
add, lost = ca - cb, cb - ca
print('공통 세션', len(common), '· 늘어난 편집', sum(add.values()), '· 줄어든 편집', sum(lost.values()))
for k, n in sorted(lost.items()):
    print('  줄어듦', n, k)
RX = re.compile(r'write_text|write_bytes|appendFileSync|Set-Content|Out-File|WriteAllText', re.I)
items = sorted(add.elements())
random.seed(20261203)
pick = random.sample(items, min(20, len(items)))
files = {os.path.basename(f)[:-6]: f for f in glob.glob(os.path.join(os.path.expanduser('~'), '.claude', 'projects', 'c--projects-nscm*', '*.jsonl'))}
ok = 0
for sid, ts, rp in pick:
    hit = ''
    for ln in open(files[sid], encoding='utf-8', errors='replace'):
        if f'"timestamp":"{ts}' not in ln or '"tool_use"' not in ln:
            continue
        try:
            j = json.loads(ln)
        except ValueError:
            continue
        for c in j.get('message', {}).get('content', []):
            if isinstance(c, dict) and c.get('type') == 'tool_use':
                inp = c.get('input') or {}
                t = str(inp.get('command') or inp.get('content') or '')
                kinds = sorted({k.lower() for k in RX.findall(t)})
                if kinds and os.path.basename(rp) in t:
                    hit = f"{c.get('name')} {','.join(kinds)}"
        if hit:
            break
    ok += bool(hit)
    print('  ', 'OK ' if hit else 'NG ', sid[:8], ts, rp, '|', hit or '원문에서 6종 쓰기와 파일 이름을 못 찾음')
print(f'대조 {ok}/{len(pick)} 일치')
