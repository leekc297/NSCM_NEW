# 개선안 20261203020146_SELF: 재반영 결과 자기 시험
# 1) 183파일 py_compile  2) 항목 9 로그(도구 호출 7)의 ai_usage.py, judge.py difflib 출력과 지금 diff 비교
import difflib, json, os, py_compile, sys, tempfile
sys.stdout.reconfigure(encoding='utf-8')
REPO = r'C:\Projects\NSCM'
P4 = os.path.join(REPO, 'Doc', 'vm_multi_project', 'p4')
rv = json.load(open(os.path.join(P4, 'B1', 'revert.json'), encoding='utf-8-sig'))
files = [a['file'] for a in rv['actions']]
tmp = tempfile.mkdtemp(prefix='w10pyc_')
bad = []
for f in files:
    try:
        py_compile.compile(os.path.join(REPO, f), cfile=os.path.join(tmp, os.path.basename(f) + 'c'), doraise=True)
    except Exception as e:
        bad.append((f, str(e)[:200]))
print('py_compile', len(files) - len(bad), '/', len(files), '오류', len(bad), bad[:3])

# 로그에서 tool_use id → tool_result 찾기
log = os.path.join(REPO, '.vibe', 'logs', '2026-12-03T01-44-04_claude_orch.log')
uses, results = [], {}
for line in open(log, encoding='utf-8', errors='replace'):
    line = line.strip()
    if not line.startswith('{'):
        continue
    try:
        d = json.loads(line)
    except Exception:
        continue
    m = d.get('message') or {}
    for c in (m.get('content') or []) if isinstance(m, dict) else []:
        if not isinstance(c, dict):
            continue
        if c.get('type') == 'tool_use':
            uses.append(c)
        elif c.get('type') == 'tool_result':
            cc = c.get('content')
            if isinstance(cc, list):
                cc = '\n'.join(x.get('text', '') for x in cc if isinstance(x, dict))
            results[c.get('tool_use_id')] = cc or ''
u = [x for x in uses if x.get('name') == 'Bash' and 'difflib' in (x['input'].get('command') or '') and 'ai_usage.py' in (x['input'].get('command') or '')]
print('로그 difflib 호출', len(u))
if u:
    cmd = u[0]['input']['command']
    print('--- 로그 명령\n' + cmd)
    logged = results.get(u[0]['id'], '')
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crosscheck_logged.txt'), 'w', encoding='utf-8', newline='\n').write(logged)
    print('로그 출력 길이', len(logged))
