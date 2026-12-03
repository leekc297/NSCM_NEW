import json, sys, os
base = os.path.expanduser('~/.claude/projects/C--Projects-NSCM/')
F = {'0af975be': '0af975be-1a48-4038-8fc6-fd8238bd28a7.jsonl', 'd1e7f3cd': 'd1e7f3cd-adfd-472e-8c05-dc82ce869b78.jsonl'}
T = {'0af975be': [24471, 32925, 38640, 44688, 50511, 53628, 76806], 'd1e7f3cd': [2872, 6732, 19471, 21339]}
BACK, FWD, CAP = 40, 8, 1500

def text_of(o):
    m = o.get('message') or {}
    c = m.get('content')
    out = []
    if isinstance(c, str):
        out.append(c)
    elif isinstance(c, list):
        for b in c:
            t = b.get('type')
            if t == 'text':
                out.append('[TEXT] ' + b.get('text', ''))
            elif t == 'tool_use':
                out.append('[TOOL] ' + json.dumps(b.get('input'), ensure_ascii=False))
            elif t == 'tool_result':
                cc = b.get('content')
                if isinstance(cc, list):
                    cc = ' '.join(x.get('text', '') for x in cc if isinstance(x, dict))
                out.append('[RESULT] ' + str(cc))
    return ' | '.join(out)

out = open(sys.argv[1], 'w', encoding='utf-8')
for sid, lines in T.items():
    want = set()
    for n in lines:
        want.update(range(n - BACK, n + FWD + 1))
    with open(base + F[sid], encoding='utf-8') as f:
        for i, ln in enumerate(f, 1):
            if i > max(lines) + FWD:
                break
            if i in want:
                try:
                    o = json.loads(ln)
                except Exception:
                    continue
                s = text_of(o)
                if not s.strip():
                    continue
                mark = '>>>' if i in lines else '   '
                out.write(f"{mark}{sid}:{i} {o.get('timestamp','')} {o.get('type','')} {s[:CAP]}\n")
out.close()
