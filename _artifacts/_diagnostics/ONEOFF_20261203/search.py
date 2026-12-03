"""세션 로그 검색. 사용:
  search.py out.txt win <fromZ> <toZ> <regex> [nameprefix]   : 모든 세션 jsonl 에서 시각 구간 + 정규식
  search.py out.txt rng <sid> <from_line> <to_line> <regex>  : 한 세션 줄 범위 + 정규식
"""
import json, sys, os, re, glob
base = os.path.expanduser('~/.claude/projects/C--Projects-NSCM/')
CAP = 700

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

def snip(s, rx):
    m = rx.search(s)
    a = max(0, m.start() - 250)
    return s[a:a + CAP].replace('\n', ' ')

out = open(sys.argv[1], 'w', encoding='utf-8')
mode = sys.argv[2]
if mode == 'win':
    fz, tz, rx = sys.argv[3], sys.argv[4], re.compile(sys.argv[5])
    pre = sys.argv[6] if len(sys.argv) > 6 else ''
    files = [f for f in glob.glob(base + pre + '*.jsonl')]
    from datetime import datetime, timezone
    t0 = datetime.fromisoformat(fz.replace('Z', '+00:00')).timestamp()
    files = [f for f in files if os.path.getmtime(f) >= t0]
    out.write(f'files {len(files)}\n')
    for f in files:
        sid = os.path.basename(f)[:8]
        with open(f, encoding='utf-8', errors='replace') as fh:
            for i, ln in enumerate(fh, 1):
                if '"timestamp":"' + fz[:10] not in ln and '"timestamp":"' + tz[:10] not in ln:
                    continue
                try:
                    o = json.loads(ln)
                except Exception:
                    continue
                ts = o.get('timestamp', '')
                if not (fz <= ts <= tz):
                    continue
                s = text_of(o)
                if rx.search(s):
                    out.write(f'{sid}:{i} {ts} {o.get("type")} {snip(s, rx)}\n')
else:
    sid, a, b, rx = sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), re.compile(sys.argv[6])
    f = glob.glob(base + sid + '*.jsonl')[0]
    with open(f, encoding='utf-8', errors='replace') as fh:
        for i, ln in enumerate(fh, 1):
            if i < a:
                continue
            if i > b:
                break
            try:
                o = json.loads(ln)
            except Exception:
                continue
            s = text_of(o)
            if rx.search(s):
                out.write(f'{sid}:{i} {o.get("timestamp","")} {o.get("type")} {snip(s, rx)}\n')
out.close()
