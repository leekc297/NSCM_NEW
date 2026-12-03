import json, sys
# usage: python stall_1126_lines.py <jsonl> <line1,line2,...> [maxchars]
path = sys.argv[1]
want = set(int(x) for x in sys.argv[2].split(','))
mx = int(sys.argv[3]) if len(sys.argv) > 3 else 2500
with open(path, encoding='utf-8') as f:
    for i, line in enumerate(f, 1):
        if i in want:
            try:
                d = json.loads(line)
            except Exception:
                print(i, 'PARSE_FAIL'); continue
            m = d.get('message', {}) or {}
            c = m.get('content')
            if isinstance(c, list):
                parts = []
                for p in c:
                    if p.get('type') == 'text': parts.append(p['text'])
                    elif p.get('type') == 'tool_use': parts.append('TOOL_USE ' + json.dumps(p.get('input'), ensure_ascii=False))
                    elif p.get('type') == 'tool_result':
                        cc = p.get('content')
                        parts.append('TOOL_RESULT ' + (cc if isinstance(cc, str) else json.dumps(cc, ensure_ascii=False)))
                c = '\n'.join(parts)
            print('=====', i, d.get('timestamp'), m.get('role'))
            print(str(c)[:mx])
