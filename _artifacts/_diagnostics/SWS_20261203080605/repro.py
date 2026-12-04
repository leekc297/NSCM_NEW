"""세션 1a09d305 jsonl 의 해당 호출 입력을 cmd_edits 에 넣어 결과 출력(VMO 20261203080605_SELF 검증 2)"""
import json, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', '..', 'tools', 'Harness', 'verify'))
import session_work_scan as s

SF = r'C:/Users/LG/.claude/projects/c--Projects-NSCM/1a09d305-77b0-4b44-9014-2c212ef299f2.jsonl'
WANT = {'par10.py': '2026-11-30T22:19:29', 'parnow.py': '2026-12-01T00:22:17', 'cmpatch.py': '2026-12-01T14:23:59', 'dup.py': '2026-11-30T22:39:59'}
for ln in open(SF, encoding='utf-8', errors='replace'):
    try:
        o = json.loads(ln)
    except Exception:
        continue
    ts = str(o.get('timestamp') or '')[:19]
    for c in (o.get('message') or {}).get('content') or []:
        if not isinstance(c, dict) or c.get('type') != 'tool_use':
            continue
        inp = c.get('input') or {}
        blob = json.dumps(inp, ensure_ascii=False)
        for nm, at in WANT.items():
            if ts == at and nm in blob:
                fs, un = s.cmd_edits(c.get('name'), inp, o.get('cwd') or s.ROOT)
                print(nm, ts, c.get('name'), 'edits=', [f.split('/')[-1] for f in fs], 'unres=', int(un))
