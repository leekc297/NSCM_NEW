import json, sys
p = 'C:/Users/LG/.claude/projects/c--Projects-NSCM/43df20fa-96ac-4aec-996e-85d6cc357c12.jsonl'
lo, hi = int(sys.argv[1]), int(sys.argv[2])
lines = open(p, encoding='utf-8').read().split('\n')
for n in range(lo, min(hi, len(lines)) + 1):
    try:
        o = json.loads(lines[n - 1])
    except Exception:
        continue
    m = o.get('message', {}) or {}
    c = m.get('content')
    if isinstance(c, str):
        t = c
    elif isinstance(c, list):
        parts = []
        for x in c:
            if not isinstance(x, dict):
                continue
            if x.get('type') == 'text':
                parts.append(x.get('text', ''))
            elif x.get('type') == 'tool_use':
                parts.append('TOOL ' + json.dumps(x.get('input'), ensure_ascii=False))
            elif x.get('type') == 'tool_result':
                cc = x.get('content')
                parts.append('RESULT ' + (cc if isinstance(cc, str) else json.dumps(cc, ensure_ascii=False)))
        t = ' | '.join(parts)
    else:
        t = ''
    if t.strip():
        print(n, m.get('role'), o.get('timestamp'), t[:int(sys.argv[3]) if len(sys.argv) > 3 else 700].replace('\n', ' '))
