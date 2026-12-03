import json, sys, os
base = os.path.expanduser('~/.claude/projects/c--Projects-NSCM/')
targets = {
    '0af975be-1a48-4038-8fc6-fd8238bd28a7.jsonl': [14164, 23923, 47891, 56926, 59531, 59696, 60337, 67756],
    'd1e7f3cd-adfd-472e-8c05-dc82ce869b78.jsonl': [122, 9035, 25432, 27303, 32527],
}
out = open(sys.argv[1], 'w', encoding='utf-8')

def texts(o):
    m = o.get('message') or {}
    c = m.get('content')
    if isinstance(c, str):
        yield c
    elif isinstance(c, list):
        for b in c:
            if b.get('type') == 'text':
                yield b.get('text', '')
            elif b.get('type') == 'tool_use':
                yield 'TOOL_USE ' + json.dumps(b.get('input'), ensure_ascii=False)[:1500]
            elif b.get('type') == 'tool_result':
                cc = b.get('content')
                yield 'TOOL_RESULT ' + (json.dumps(cc, ensure_ascii=False) if not isinstance(cc, str) else cc)[:1500]

for fn, lines in targets.items():
    want = set(lines)
    with open(base + fn, encoding='utf-8') as f:
        for i, ln in enumerate(f, 1):
            if i in want:
                try:
                    o = json.loads(ln)
                except Exception as e:
                    out.write(f'## {fn[:8]}:{i} PARSE ERR {e}\n'); continue
                out.write(f"## {fn[:8]}:{i} ts={o.get('timestamp')} type={o.get('type')}\n")
                for t in texts(o):
                    out.write(t[:6000] + '\n')
                out.write('\n')
out.close()
