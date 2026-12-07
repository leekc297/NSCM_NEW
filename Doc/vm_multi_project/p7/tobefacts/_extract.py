# -*- coding: utf-8 -*-
"""SAMWON TO-BE 사실 추출(읽기 전용). 개선안 20261204230929_SELF.

사용: python -u _extract.py <SAMWON 저장소 루트> <출력 폴더>
SAMWON 저장소에는 쓰지 않는다.
"""
import csv
import json
import os
import re
import sys
import time

ROOT = sys.argv[1]
OUT = sys.argv[2]
SCREEN_DIR = os.path.join(ROOT, 'packages', 'web', 'src', 'features', 'screen')
API_SRC = os.path.join(ROOT, 'packages', 'api', 'src')
ROUTE_DIR = os.path.join(API_SRC, 'routes')
SAMPLES = ['PR_MASTER_060', 'CM_MASTER_115', 'PR_MASTER_270']

RE_LINE = re.compile(r'\n')


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def line_of(text, pos):
    return text.count('\n', 0, pos) + 1


def write_csv(name, header, rows):
    p = os.path.join(OUT, name)
    with open(p, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    return len(rows)


# ---------- BE: 마운트 접두어 ----------
index_ts = read(os.path.join(API_SRC, 'index.ts'))
imports = dict((m.group(1), m.group(2)) for m in re.finditer(
    r"import\s+(\w+)\s+from\s+'\./routes/([\w.]+)\.js'", index_ts))
mounts = {}
for m in re.finditer(r"app\.use\('([^']+)',\s*(\w+)\)", index_ts):
    if m.group(2) in imports:
        mounts[imports[m.group(2)] + '.ts'] = m.group(1)

# ---------- BE: 엔드포인트 ----------
Q = r"""['"]"""
NQ = r"""[^'"]"""
RE_ROUTE = re.compile(r"router\.(get|post|put|delete|patch)\(\s*" + Q + "(" + NQ + "+)" + Q)
RE_SP = re.compile(r"dbExecSP\(\s*" + Q + "(" + NQ + "+)" + Q)
RE_SP_ANY = re.compile(r"dbExecSP\(")
RE_QRY = re.compile(r"\b(dbQuery|dbQueryOne|dbExecute)\(")
endpoints = []
sp_sites = []
for fn in sorted(os.listdir(ROUTE_DIR)):
    if not fn.endswith('.ts'):
        continue
    t = read(os.path.join(ROUTE_DIR, fn))
    prefix = mounts.get(fn, '')
    for m in RE_SP_ANY.finditer(t):
        lit = RE_SP.match(t, m.start())
        sp_sites.append((fn, line_of(t, m.start()), lit.group(1) if lit else '(동적)'))
    routes = list(RE_ROUTE.finditer(t))
    for i, m in enumerate(routes):
        end = routes[i + 1].start() if i + 1 < len(routes) else len(t)
        body = t[m.start():end]
        sps = sorted(set(RE_SP.findall(body)))
        qs = sorted(set(RE_QRY.findall(body)))
        endpoints.append({
            'method': m.group(1).upper(), 'path': prefix + m.group(2), 'file': 'packages/api/src/routes/' + fn,
            'line': line_of(t, m.start()), 'sps': sps, 'direct_sql': qs,
        })


def route_regex(path):
    parts = []
    for seg in path.strip('/').split('/'):
        parts.append('[^/]+' if seg.startswith(':') else re.escape(seg))
    return re.compile('^/' + '/'.join(parts) + '$')


for e in endpoints:
    e['rx'] = route_regex(e['path'])

# ---------- FE: 화면 ----------
RE_API = re.compile(r"\bapi\.(get|post|put|delete|patch)\(")
RE_ACC = re.compile(r"\b(\w+)\.accessor\(\s*" + Q + "(" + NQ + r"+)" + Q + r"\s*,\s*\{([^}]*)\}")
RE_ACCKEY = re.compile(r"accessorKey:\s*" + Q + "(" + NQ + "+)" + Q + r"([^}]*)")
RE_HDR = re.compile(r"header:\s*" + Q + "(" + NQ + "*)" + Q)
RE_SIZE = re.compile(r"size:\s*(\d+)")
RE_TITLE = re.compile(r'<MainLayout\s+title="([^"]*)"\s+screenId="([^"]*)"')
RE_SFIELD = re.compile(r"\{\s*name:\s*" + Q + "(" + NQ + r"+)" + Q + r",\s*label:\s*(?:" + Q + "(" + NQ + r"*)" + Q
                       + r"|t\(\s*" + Q + NQ + r"*" + Q + r"\s*,\s*" + Q + "(" + NQ + r"*)" + Q + r"\s*\))"
                       + r",\s*type:\s*" + Q + r"(\w+)" + Q)
RE_GRID = re.compile(r"<DataGrid\b[^>]*?columns=\{(\w+)\}")
RE_IMPORT = re.compile(r"import\s+(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s+'(@/[^']+)'")


def read_url_arg(t, pos):
    """api.x( 다음 첫 인자를 '문자열' + 식 + '문자열' 연결까지 읽는다. 식 자리는 {} 로 둔다."""
    out, i, n = '', pos, len(t)
    while i < n:
        while i < n and t[i] in ' \t\r\n':
            i += 1
        if i >= n or t[i] in ',)':
            break
        if t[i] == '+':
            i += 1
            continue
        if t[i] in '\'"`':
            q = t[i]
            j = t.index(q, i + 1)
            out += re.sub(r'\$\{[^}]*\}', '{}', t[i + 1:j])
            i = j + 1
            continue
        depth = 0
        while i < n:
            ch = t[i]
            if ch in '([{':
                depth += 1
            elif ch in ')]}':
                if depth == 0:
                    break
                depth -= 1
            elif depth == 0 and ch in '+,':
                break
            i += 1
        out += '{}'
    return out


def norm_call(src):
    u = src.split('?')[0]
    segs = []
    for s in u.split('/'):
        segs.append(':p' if '{}' in s else s)
    u = '/'.join(segs)
    return '/api' + u if not u.startswith('/api') else u


def match_ep(method, url):
    segs = url.split('/')
    cands = []
    for e in endpoints:
        if e['method'] != method:
            continue
        probe = '/'.join('x' if s == ':p' else s for s in segs)
        if e['rx'].match(probe):
            cands.append(e)
    return cands


screens, calls, columns, sfields = [], [], [], []
files = sorted(f for f in os.listdir(SCREEN_DIR) if f.endswith('.tsx'))
for fn in files:
    sid = fn[:-4]
    t = read(os.path.join(SCREEN_DIR, fn))
    tm = RE_TITLE.search(t)
    ncall = ncol = 0
    for m in RE_API.finditer(t):
        method = m.group(1).upper()
        src = read_url_arg(t, m.end())
        url = norm_call(src)
        eps = match_ep(method, url)
        sps = sorted(set(s for e in eps for s in e['sps']))
        calls.append([sid, line_of(t, m.start()), method, src, url,
                      ' | '.join(e['file'] + ':' + str(e['line']) for e in eps) or '(대응 엔드포인트 없음)',
                      ' | '.join(sps), ' | '.join(sorted(set(q for e in eps for q in e['direct_sql'])))])
        ncall += 1
    grids = RE_GRID.findall(t)
    for m in RE_ACC.finditer(t):
        opts = m.group(3)
        h = RE_HDR.search(opts)
        s = RE_SIZE.search(opts)
        columns.append([sid, line_of(t, m.start()), m.group(1), m.group(2), h.group(1) if h else '', s.group(1) if s else ''])
        ncol += 1
    for m in RE_ACCKEY.finditer(t):
        h = RE_HDR.search(m.group(2))
        s = RE_SIZE.search(m.group(2))
        columns.append([sid, line_of(t, m.start()), 'accessorKey', m.group(1), h.group(1) if h else '', s.group(1) if s else ''])
        ncol += 1
    for m in RE_SFIELD.finditer(t):
        sfields.append([sid, line_of(t, m.start()), m.group(1), m.group(2) if m.group(2) is not None else m.group(3), m.group(4)])
    screens.append([sid, 'packages/web/src/features/screen/' + fn, tm.group(1) if tm else '', tm.group(2) if tm else '',
                    ncall, ncol, len(grids), ' | '.join(grids)])

os.makedirs(OUT, exist_ok=True)
n_scr = write_csv('screens.csv', ['screen', 'file', 'title', 'screenId', 'api_calls', 'grid_columns', 'datagrids', 'datagrid_column_vars'], screens)
n_call = write_csv('api_calls.csv', ['screen', 'line', 'method', 'url_source', 'url_normalized', 'endpoint', 'sp', 'direct_sql'], calls)
n_col = write_csv('grid_columns.csv', ['screen', 'line', 'column_var', 'field', 'header', 'size'], columns)
n_sf = write_csv('search_fields.csv', ['screen', 'line', 'name', 'label', 'type'], sfields)
n_ep = write_csv('endpoints.csv', ['method', 'path', 'file', 'line', 'sp', 'direct_sql'],
                 [[e['method'], e['path'], e['file'], e['line'], ' | '.join(e['sps']), ' | '.join(e['direct_sql'])] for e in endpoints])
n_site = write_csv('sp_call_sites.csv', ['file', 'line', 'sp'], sp_sites)

# ---------- 표본 3화면 ----------
samples = []
for sid in SAMPLES:
    p = os.path.join(SCREEN_DIR, sid + '.tsx')
    if not os.path.exists(p):
        samples.append({'screen': sid, 'tsx': None, 'status': '대응 tsx 없음',
                        'evidence': 'packages/web/src/features/screen/' + sid + '.tsx 없음'})
        continue
    t = read(p)
    comps = []
    for m in RE_IMPORT.finditer(t):
        names = [m.group(1)] if m.group(1) else []
        if m.group(2):
            names += [n.strip().replace('type ', '') for n in m.group(2).split(',') if n.strip()]
        comps.append({'from': m.group(3), 'names': names})
    used = sorted(set(re.findall(r'<([A-Z]\w+)', t)))
    samples.append({
        'screen': sid, 'tsx': 'packages/web/src/features/screen/' + sid + '.tsx', 'status': '추출',
        'imports': comps, 'jsx_components': used,
        'search_fields': [r[2:] for r in sfields if r[0] == sid],
        'grid_columns': [r[1:] for r in columns if r[0] == sid],
        'api_calls': [r[1:] for r in calls if r[0] == sid],
    })
with open(os.path.join(OUT, 'samples.json'), 'w', encoding='utf-8') as f:
    json.dump(samples, f, ensure_ascii=False, indent=1)

route_sps = set(s[2] for s in sp_sites)
called_sps = set(s for r in calls for s in r[6].split(' | ') if s)
summary = {
    'made_at': time.strftime('%Y-%m-%d %H:%M:%S'),
    'src': ROOT.replace('\\', '/'),
    'stack': 'react19-vite-tailwind / express-mssql',
    'mounts': mounts,
    'rows': {'screens.csv': n_scr, 'api_calls.csv': n_call, 'grid_columns.csv': n_col, 'search_fields.csv': n_sf,
             'endpoints.csv': n_ep, 'sp_call_sites.csv': n_site},
    'tsx_files': len(files),
    'other_feature_tsx_not_extracted': sorted(
        os.path.relpath(os.path.join(d, f), ROOT).replace('\\', '/')
        for d, _, fs in os.walk(os.path.join(ROOT, 'packages', 'web', 'src', 'features'))
        if os.path.normpath(d) != os.path.normpath(SCREEN_DIR) for f in fs if f.endswith('.tsx')),
    'route_sp_sites': n_site,
    'route_sp_distinct': len(route_sps),
    'calls_without_endpoint': sum(1 for r in calls if r[5] == '(대응 엔드포인트 없음)'),
    'called_sp_distinct': len(called_sps),
    'called_sp_not_in_routes': sorted(called_sps - route_sps),
    'samples': [{'screen': s['screen'], 'status': s['status']} for s in samples],
}
with open(os.path.join(OUT, '_summary.json'), 'w', encoding='utf-8') as f:
    json.dump(summary, f, ensure_ascii=False, indent=1)
print(json.dumps(summary, ensure_ascii=False, indent=1))
