# 개선안 20261203020146_SELF 작업용: 항목 7·8·9 반영 로그의 도구 호출(Write/Edit/Bash)을 순서대로 꺼냄
import json, os
OUT = os.path.dirname(os.path.abspath(__file__))
LOGS = (('i7', '.vibe/logs/2026-12-03T01-18-49_claude_orch.log'), ('i8', '.vibe/logs/2026-12-03T01-34-20_claude_orch.log'),
        ('i9', '.vibe/logs/2026-12-03T01-44-04_claude_orch.log'))
for tag, log in LOGS:
    calls = []
    with open(os.path.join(r'C:\Projects\NSCM', log), encoding='utf-8', errors='replace') as f:
        for line in f:
            line = line.strip()
            if not line.startswith('{'):
                continue
            try:
                d = json.loads(line)
            except Exception:
                continue
            msg = d.get('message') or {}
            for c in (msg.get('content') or []) if isinstance(msg, dict) else []:
                if isinstance(c, dict) and c.get('type') == 'tool_use' and c.get('name') in ('Write', 'Edit', 'Bash', 'PowerShell'):
                    calls.append({'name': c['name'], 'input': c.get('input')})
    with open(os.path.join(OUT, tag + '_calls.json'), 'w', encoding='utf-8', newline='\n') as w:
        json.dump(calls, w, ensure_ascii=False, indent=1)
    for i, c in enumerate(calls):
        inp = c['input'] or {}
        s = inp.get('file_path') or (inp.get('command') or '')[:160].replace('\n', ' | ')
        print(tag, i, c['name'], s)
