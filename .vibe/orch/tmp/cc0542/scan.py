import json, sys
for path in sys.argv[1:]:
    print('==', path)
    for i, line in enumerate(open(path, encoding='utf-8', errors='replace')):
        try:
            d = json.loads(line)
        except Exception:
            continue
        if not isinstance(d, dict) or d.get('type') != 'assistant':
            continue
        for c in d.get('message', {}).get('content', []) or []:
            if isinstance(c, dict) and c.get('type') == 'tool_use':
                s = json.dumps(c.get('input', {}), ensure_ascii=False)
                if 'crosscheck_pb' in s:
                    print(i, c['name'], s[:220].replace('\n', ' '))
