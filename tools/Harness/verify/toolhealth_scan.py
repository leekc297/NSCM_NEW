# -*- coding: utf-8 -*-
"""toolhealth_scan.py — 도구 영역 결함 탐지 T1 실행 오류, T2 정적 오류, T3 시간 초과, T4 자체 시험 실패, T5 결과 없이 끝남, T6 옵션 이름 검사 없음
탐지기가 없던 도구 영역(2026-11-30 사용자 지시 'VMO 로 옮기기' · VMO 작업 영역 VERIFY, HARNESS, TOOLS)

파일을 고치지 않는다. 실행 기록과 코드만 읽고, 순수 자체 시험만 돌린다.
대상 = 작업 영역 표(vmo_work_areas.csv)에서 VERIFY, HARNESS, TOOLS 로 분류되는 파일. 다른 영역이 맡은 파일은 보지 않는다(중복 0).

묶음 kind(key = kind|파일|항목)
  T1 실행 오류: 최근 LOG_DAYS(14)일 실행 로그의 Traceback 마지막 저장소 줄이 이 영역 파일. 파일이 그 로그보다 뒤에 고쳐졌으면 fixed_after true(건수에서 뺌)
  T2 정적 오류: 컴파일 오류, 정의 안 된 이름, 제어 문자, JS 구문 — engine_selfcheck 감시 밖 파일만(감시 안은 CheckList 시작 게이트가 봄)
  T3 시간 초과: 같은 로그의 TimeoutExpired, '시간 제한 N초 초과' 문구가 이 영역 파일을 가리킴
  T4 자체 시험 실패: engine_selfcheck 가 돌리지 않는 도구의 --selftest(DB 접속 문구가 있으면 돌리지 않고 ignored)
  T5 결과 없이 끝남: _timing.csv 최근 LOG_DAYS 일, rc 0, 1, 2 밖으로 끝난 도구(뒤 실행이 정상이면 해소)
     설계된 종료 코드 표(tools/Harness/rules/toolhealth_rc.csv, 도구 이름과 rc 가 같은 행)에 있으면 ignored 에 사유와 건수만 적음. 표에 없는 코드는 묶음
  T6 옵션 이름 검사 없음: sys.argv 를 직접 읽고 파일 쓰기나 DB 쓰기가 있는데, 모르는 '-' 인자를 막는 분기도 argparse 도 없는 파이썬 도구(R281)
     정적 읽기만 하고 도구를 실행하지 않음. 범위 = T6_DIRS 에서 VMO 가 맡은 영역(covered)과 DOCS_TOOL. 이 종류를 보는 다른 탐지기가 없어 영역 제한이 T1~T5 보다 넓음
     한계: 다른 모듈 함수 안의 쓰기와 검사는 보지 못함. 후보이므로 원문 확인 뒤 올림

  python tools/Harness/verify/toolhealth_scan.py [--out <json>] [--if-changed] [--top N]
  python tools/Harness/verify/toolhealth_scan.py --selftest
"""
import ast, collections, csv, datetime, glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
sys.path.insert(0, HERE)
from scan_io import write_json
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_VERIFY.json')
AREAS = ('VERIFY', 'HARNESS', 'TOOLS'); LOG_DAYS = 14; TAIL = 8 * 1024 * 1024
KINDS = {'T1': '실행 오류', 'T2': '정적 오류', 'T3': '시간 초과', 'T4': '자체 시험 실패', 'T5': '결과 없이 끝남', 'T6': '옵션 이름 검사 없음'}
DIRS = ['tools/Harness', 'tools/Env', 'tools/DbConn', 'tools/CommonSync', 'tools/AsisLocal', 'scripts/rules']
T6_DIRS = DIRS + ['tools/Docs', 'tools/AsisLive', 'tools/Gen', 'tools/VibeManager/scripts']   # VibeManager/scripts = 영역 VM(covered) · prompt_catalog.py 등 파이썬 도구(2026-12-16)
RX_FILE = re.compile(r'File "([^"]+)", line (\d+)')
RX_END = re.compile(r'^\s*((?:[A-Za-z_][\w.]*)?(?:Error|Exception|Interrupt|Exit|Expired))\b:?(.*)$')
RX_TMO = re.compile(r'(?:TimeoutExpired|시간 제한 \d+\s*(?:s|초) 초과).{0,200}?((?:tools|scripts)[\\/][\w\\/.\-]+\.(?:py|js))')


def now():
    return datetime.datetime.now()


def areas_of(root):
    import session_work_scan as sw
    if os.path.abspath(root) == ROOT:
        return sw.load_areas()
    # 다른 루트 = 그 루트 vibe/project.json kind 로 kinds 열 거름(VMO 20261216080805_SELF)
    try:
        from vibe_ctx import load_project
        pj = load_project(root) or {}
        kind = str((pj.get('data') or {}).get('kind') or 'conversion').strip() or 'conversion'
    except Exception:
        kind = 'conversion'
    out = []
    for r in csv.DictReader(open(os.path.join(root, 'tools', 'Harness', 'rules', 'vmo_work_areas.csv'), encoding='utf-8-sig')):
        if not sw.kinds_ok(r, kind):
            continue
        out.append(dict(r, rx=re.compile(r['path_regex'])))
    return out


def rel(root, p):
    p = p.replace('\\\\', '\\'); r = root.replace('\\', '/').rstrip('/').lower() + '/'; x = p.replace('\\', '/')
    if x.lower().startswith(r):
        return x[len(r):]
    return '' if re.match(r'^([A-Za-z]:|/)', x) else x


def mine(areas, rp):
    if not rp or re.search(r'\.bak|/__pycache__/|_verify_next/|/node_modules/', rp):
        return ''
    for a in areas:
        if a['rx'].search(rp):
            return a['area'] if a['area'] in AREAS else ''
    return ''


def t6_area(areas, rp):
    if re.search(r'\.bak|/__pycache__/|_verify_next/|/node_modules/|^tools/Harness/test/', rp):
        return ''
    for a in areas:
        if a['rx'].search(rp):
            return a['area'] if a.get('status') == 'covered' or a['area'] == 'DOCS_TOOL' else ''
    return ''


def logs(root):
    cut = now().timestamp() - LOG_DAYS * 86400; out = []
    for p in glob.glob(os.path.join(root, '.vibe', 'logs', '*')):
        n = os.path.basename(p)
        if 'claude' in n.lower() or '_BE' in n or not os.path.isfile(p):   # AI 실행 기록에는 일부러 낸 오류와 인용이 섞임
            continue
        try:
            st = os.stat(p)
        except OSError:
            continue
        if st.st_mtime >= cut:
            out.append((p, st.st_mtime, st.st_size))
    return sorted(out)


def read_tail(p):
    with open(p, 'rb') as f:
        f.seek(max(0, os.path.getsize(p) - TAIL)); return f.read().decode('utf-8', 'replace')


def tracebacks(text, root):
    """[(파일, 줄, 예외, 글)] — Traceback 묶음마다 저장소 안 마지막 줄"""
    out = []; L = text.split('\n'); i = 0
    while i < len(L):
        if 'Traceback (most recent call last)' not in L[i]:
            i += 1; continue
        last = None; j = i + 1; exc = ('', '')
        while j < len(L) and j < i + 120:
            m = RX_FILE.search(L[j])
            if m:
                r = rel(root, m.group(1))
                if r:
                    last = (r, int(m.group(2)))
            else:
                e = RX_END.match(re.sub(r'^\[[^\]]*\]\s*', '', L[j]))
                if e and last:
                    exc = (e.group(1), e.group(2).strip()[:160]); break
            j += 1
        if last and exc[0]:
            out.append((last[0], last[1], exc[0], exc[1]))
        i = j + 1
    return out


def src_files(root, dirs=DIRS):
    out = []
    for d in dirs:
        for dp, dn, fn in os.walk(os.path.join(root, d)):
            dn[:] = [x for x in dn if x not in ('__pycache__', 'node_modules', '_verify_next', '_scratch')]
            out += [os.path.join(dp, n) for n in fn if n.endswith(('.py', '.js', '.cjs', '.mjs')) and '.bak' not in n]
    return sorted(out)


def watched():
    import engine_selfcheck as es
    return {os.path.abspath(p).lower() for p in es.files(es.PY_GLOBS + es.JS_GLOBS)}, {os.path.abspath(p).lower() for p in es.files(['tools/Harness/verify/*.py'])}


def has_selftest(src):
    return bool(re.search(r"'--selftest'|\"--selftest\"", src)) and 'argv' in src or 'add_argument(\'--selftest\'' in src


RX_DML = re.compile(r'^\s*(?:INSERT\s+INTO|MERGE\s+INTO|DELETE\s+FROM|UPDATE\s+[\w."]+\s+SET|TRUNCATE\s+TABLE)\b', re.I)
WRITE_ATTR = {'write_text', 'write_bytes', 'to_csv', 'to_excel', 'commit'}
WRITE_MOD = {('json', 'dump'), ('os', 'replace'), ('os', 'rename'), ('os', 'remove'), ('os', 'unlink'), ('shutil', 'copy'), ('shutil', 'copy2'), ('shutil', 'copyfile'), ('shutil', 'move'), ('shutil', 'rmtree')}
COMP = (ast.ListComp, ast.SetComp, ast.GeneratorExp)


def live_nodes(tree):
    """자체 시험 함수 안을 뺀 마디"""
    st = [tree]
    while st:
        n = st.pop()
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)) and 'selftest' in n.name:
            continue
        yield n; st += list(ast.iter_child_nodes(n))


def is_argv(n):
    return isinstance(n, ast.Attribute) and n.attr == 'argv' and isinstance(n.value, ast.Name) and n.value.id == 'sys'


def write_line(nodes):
    """첫 쓰기 줄(없으면 0)"""
    out = []
    for n in nodes:
        if isinstance(n, ast.Constant) and isinstance(n.value, str) and RX_DML.match(n.value):
            out.append(n.lineno)
        if not isinstance(n, ast.Call):
            continue
        f = n.func
        if (isinstance(f, ast.Name) and f.id == 'write_json') or (isinstance(f, ast.Attribute) and f.attr == 'write_json'):
            out.append(n.lineno)
        elif (isinstance(f, ast.Name) and f.id == 'open') or (isinstance(f, ast.Attribute) and f.attr == 'open'):
            m = [k.value for k in n.keywords if k.arg == 'mode'] + (n.args[1:2] if isinstance(f, ast.Name) else n.args[:2])
            if any(isinstance(x, ast.Constant) and isinstance(x.value, str) and re.fullmatch(r'[wax][bt+]*|r[bt]*\+[bt]*', x.value) for x in m):
                out.append(n.lineno)
        elif isinstance(f, ast.Attribute) and (f.attr in WRITE_ATTR or (f.attr == 'save' and n.args) or (isinstance(f.value, ast.Name) and (f.value.id, f.attr) in WRITE_MOD)):
            out.append(n.lineno)
    return min(out) if out else 0


def exits(body):
    for s in body:
        for n in ast.walk(s):
            if isinstance(n, (ast.Return, ast.Raise)):
                return True
            if isinstance(n, ast.Call) and ast.unparse(n.func) in ('sys.exit', 'exit', 'quit', 'os._exit'):
                return True
    return False


def starts_dash(n):
    return isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr == 'startswith' and bool(n.args) and any(isinstance(c, ast.Constant) and c.value in ('-', '--') for c in ast.walk(n.args[0]))


def positive(n, pred):
    """not 밑이 아닌 자리에 pred 마디가 있음"""
    if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not):
        return False
    return pred(n) or any(positive(c, pred) for c in ast.iter_child_nodes(n))


def not_in(n):
    return isinstance(n, ast.Compare) and any(isinstance(o, ast.NotIn) for o in n.ops) and not isinstance(n.left, ast.Constant)


def truthy(n, names):
    """조건식에서 이름 자체가 참인지 보는 자리(not, 비교, 함수 인자 밑은 아님)"""
    if isinstance(n, ast.BoolOp):
        return any(truthy(v, names) for v in n.values)
    return isinstance(n, ast.Name) and n.id in names


def t6_check(src):
    """(argv 줄, 쓰기 줄) — 모르는 옵션을 막는 분기 없이 쓰는 도구. 아니면 None. 실행하지 않음"""
    tree = ast.parse(src); nodes = list(live_nodes(tree))
    own = {id(n.value) for n in nodes if isinstance(n, ast.Subscript) and isinstance(n.slice, ast.Constant) and n.slice.value == 0}   # argv[0] = 자기 이름
    argv = [n.lineno for n in nodes if is_argv(n) and id(n) not in own]
    for g in tree.body:   # 실행 블록이 자체 시험만 부르는 모듈(모르는 인자면 아무 일도 안 함)
        if isinstance(g, ast.If) and '__name__' in ast.unparse(g.test) and not write_line(ast.walk(g)):
            called = {x.func.id for x in ast.walk(g) if isinstance(x, ast.Call) and isinstance(x.func, ast.Name)} & {n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
            if called and all('selftest' in x for x in called) and all(g.lineno <= ln <= g.end_lineno for ln in argv):
                return None
    if any(isinstance(n, ast.ImportFrom) and n.module == 'sys' and any(x.name == 'argv' for x in n.names) for n in nodes):
        argv += [n.lineno for n in nodes if isinstance(n, ast.Name) and n.id == 'argv' and isinstance(n.ctx, ast.Load)]
    wl = write_line(nodes)
    if not argv or not wl:
        return None
    if any(isinstance(n, ast.Attribute) and n.attr in ('parse_args', 'getopt', 'gnu_getopt') for n in nodes):
        return None
    fn, up, bound, skip = {}, {}, {None: set()}, {None: set()}; st = [(tree, None)]   # 마디별 소속 함수, 바깥 함수, 함수마다 묶인 이름, global·nonlocal 이름
    while st:
        n, f = st.pop(); fn[id(n)] = f
        if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store):
            bound[f].add(n.id)
        elif isinstance(n, (ast.Global, ast.Nonlocal)):
            skip[f] |= set(n.names)
        elif isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
            g = n.args; up[n] = f; skip[n] = set()
            bound[n] = {p.arg for p in g.posonlyargs + g.args + g.kwonlyargs + [g.vararg, g.kwarg] if p}; f = n
        st += [(c, f) for c in ast.iter_child_nodes(n)]

    def key(n, name):
        """(이름을 묶은 함수, 이름). 묶은 함수가 없으면 모듈 맨 위(None)"""
        f = fn[id(n)]
        while f is not None and (name not in bound[f] or name in skip[f]):
            f = up[f]
        return f, name
    taint = {(None, 'argv')}; funcs = {n.name: n for n in nodes if isinstance(n, ast.FunctionDef)}

    def has(e):
        return any(is_argv(x) or (isinstance(x, ast.Name) and key(x, x.id) in taint) for x in ast.walk(e))
    while True:
        before = len(taint)
        for n in nodes:
            if isinstance(n, ast.Assign) and isinstance(n.value, (ast.Attribute, ast.Subscript, ast.Call, ast.Name, ast.IfExp, ast.BinOp) + COMP):
                v = n.value
                if isinstance(v, ast.Call) and not (isinstance(v.func, ast.Name) and v.func.id in ('set', 'list', 'sorted', 'tuple', 'iter')):
                    continue
                if has(v):
                    taint |= {key(t, t.id) for t in n.targets if isinstance(t, ast.Name)}
            elif isinstance(n, (ast.For, ast.comprehension)) and has(n.iter):
                taint |= {key(x, x.id) for x in ast.walk(n.target) if isinstance(x, ast.Name)}
            elif isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in funcs:
                taint |= {(funcs[n.func.id], p.arg) for p, x in zip(funcs[n.func.id].args.args, n.args) if is_argv(x) or (isinstance(x, (ast.Name, ast.Subscript)) and has(x))}
        if len(taint) == before:
            break

    def opt(n):
        """'--옵션' in argv 가지(본문이 return·종료로 끝남)"""
        t = n.test if isinstance(n, ast.If) else None
        return (isinstance(t, ast.Compare) and len(t.ops) == 1 and isinstance(t.ops[0], ast.In) and isinstance(t.left, ast.Constant)
                and isinstance(t.left.value, str) and t.left.value.startswith('-') and has(t.comparators[0]) and exits(n.body))

    def reach_wl(prune):
        """실행 블록(__main__)에서 닿는 함수 묶음 안 첫 쓰기 줄. 실행 블록이 없으면 파일 전체(종전). prune = 옵션 가지 안 쓰기 뺌"""
        mains = [g for g in tree.body if isinstance(g, ast.If) and '__name__' in ast.unparse(g.test) and '__main__' in ast.unparse(g.test)]
        if not mains:
            return wl
        DEF = (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)
        defs = {g.name: g for g in tree.body if isinstance(g, DEF)}
        seen, got, cut = set(), [], set(); todo = [(g, None) for g in tree.body if not isinstance(g, DEF)]
        while todo:
            n, own = todo.pop()
            if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)) and 'selftest' in n.name:
                continue
            if prune and opt(n):
                cut.add(own); todo += [(c, own) for c in n.orelse]; continue
            got.append(n)
            if isinstance(n, ast.Name) and n.id in defs and n.id not in seen:
                seen.add(n.id); d = defs[n.id]; todo += [(c, d) for c in ast.iter_child_nodes(d)]
            own2 = n if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)) or n in mains else own
            todo += [(c, own2) for c in ast.iter_child_nodes(n)]
        if prune and not all(o is not None and o.body and exits(o.body[-1:]) for o in cut):   # 가지를 지나면 return·종료로 끝나야 함
            return reach_wl(False)
        return write_line(got)
    wl = reach_wl(True)
    if not wl:
        return None

    def unknown(e):
        """모르는 인자만 남기는 식"""
        pred = lambda x: starts_dash(x) or not_in(x)
        if isinstance(e, ast.BinOp) and isinstance(e.op, ast.Sub):
            return has(e.left) and isinstance(e.right, (ast.Set, ast.Name, ast.Call, ast.BinOp))
        if isinstance(e, ast.Call) and isinstance(e.func, ast.Attribute) and e.func.attr == 'difference':
            return has(e.func.value)
        if isinstance(e, COMP) and any(has(g.iter) for g in e.generators):
            return any(positive(c, pred) for g in e.generators for c in g.ifs) or (isinstance(e, ast.GeneratorExp) and positive(e.elt, pred))
        return False
    bad = set(); plain = set()
    for n in nodes:
        if isinstance(n, ast.Assign):
            names = {t.id for t in n.targets if isinstance(t, ast.Name)}; v = n.value
            if any(unknown(x) for x in [v] + (list(v.args) if isinstance(v, ast.Call) else [])):
                bad |= {key(t, t.id) for t in n.targets if isinstance(t, ast.Name)}
            elif isinstance(v, (ast.Subscript, ast.Call)) and 'argv[1:]' in ast.unparse(v):
                plain |= names
    for n in nodes:
        if isinstance(n, (ast.For, ast.While)):
            for c in ast.walk(n):
                if not isinstance(c, ast.If) or not has(c.test):
                    continue
                if positive(c.test, lambda x: starts_dash(x) or not_in(x)):
                    if exits(c.body):
                        return None
                    bad |= {key(x.func.value, x.func.value.id) for s in c.body for x in ast.walk(s) if isinstance(x, ast.Call) and isinstance(x.func, ast.Attribute) and x.func.attr in ('append', 'add') and isinstance(x.func.value, ast.Name)}
                if any(isinstance(x, ast.Constant) and str(x.value).startswith('-') for x in ast.walk(c.test)) and c.orelse and not isinstance(c.orelse[0], ast.If) and exits(c.orelse):
                    return None
    for n in nodes:
        if isinstance(n, ast.If) and exits(n.body):
            t = n.test; here = {x.id for x in ast.walk(t) if isinstance(x, ast.Name) and key(x, x.id) in bad}
            if truthy(t, here) or (isinstance(t, ast.Name) and t.id in plain - here) or positive(t, unknown):
                return None
            if isinstance(t, ast.UnaryOp) and isinstance(t.op, ast.Not) and isinstance(t.operand, ast.Compare) and isinstance(t.operand.ops[0], ast.LtE) and has(t.operand.left):
                return None
            if has(t) and positive(t, lambda x: starts_dash(x) or (not_in(x) and re.search(r'\[[01]\]', ast.unparse(x.left)) and has(x.left))):   # 첫 인자 목록 검사
                return None
    return min(argv), wl


def rc_table(root):
    """{(도구 파일 이름, rc): 뜻} — 설계된 종료 코드 표. 표가 없으면 빈 표(종전대로 묶음)"""
    p = os.path.join(root, 'tools', 'Harness', 'rules', 'toolhealth_rc.csv')
    if not os.path.exists(p):
        return {}
    with open(p, encoding='utf-8-sig', newline='') as f:
        return {(r['tool'].strip(), r['rc'].strip()): r['meaning'].strip() for r in csv.DictReader(f)}


def t6_ok_table(root):
    """{도구 경로: ((argv 줄 번호, 원문), (첫 쓰기 줄 번호, 원문), 사유)} — 원문 확인으로 결함 아님이 된 T6 도구.
    칸 형식 'N: 원문'. 표가 없으면 빈 표(종전대로 묶음). 형식이 틀리면 ValueError·KeyError"""
    p = os.path.join(root, 'tools', 'Harness', 'rules', 'toolhealth_t6_ok.csv')
    if not os.path.exists(p):
        return {}

    def cell(s):
        n, sep, t = s.partition(':')
        if not sep or not n.strip().isdigit() or not t.strip():
            raise ValueError(f'칸 형식 {s[:40]}')
        return int(n), t.strip()
    with open(p, encoding='utf-8-sig', newline='') as f:
        return {r['tool'].strip(): (cell(r['argv_line']), cell(r['write_line']), r['reason'].strip()) for r in csv.DictReader(f)}


def scan(root=ROOT, top=0, run_tests=True, watch=None, use_static=True):
    ign = collections.Counter(); cl = collections.OrderedDict(); ar = areas_of(root)

    def add(kind, rp, item, what, ref, sample, n=1):
        k = f'{kind}|{rp}|{item}'[:120]
        c = cl.setdefault(k, {'key': k, 'kind': kind, 'what': f'{KINDS[kind]}: {rp} {what}', 'count': 0, 'screens': [], 'area': mine(ar, rp), 'refs': [], 'samples': []})
        c['count'] += n
        if ref not in c['refs'] and len(c['refs']) < 6:
            c['refs'].append(ref)
        if len(c['samples']) < 6:
            c['samples'].append(sample)
    for p, mt, size in logs(root):
        try:
            t = read_tail(p)
        except OSError:
            ign['로그 읽기 실패'] += 1; continue
        ref = '.vibe/logs/' + os.path.basename(p)
        for rp, ln, exc, msg in tracebacks(t, root):
            if not mine(ar, rp):
                ign['다른 영역이나 저장소 밖 오류'] += 1; continue
            fp = os.path.join(root, rp)
            if os.path.exists(fp) and os.stat(fp).st_mtime > mt:
                ign['그 뒤 고친 파일의 오류'] += 1; continue
            add('T1', rp, exc, f'{exc} {msg}'[:200], ref, f'{rp}:{ln} {exc} {msg}'[:240])
        for m in RX_TMO.finditer(t):
            rp = m.group(1).replace('\\', '/')
            if mine(ar, rp):
                add('T3', rp, 'timeout', '시간 초과', ref, m.group(0)[:200])
    if use_static:
        try:
            import engine_selfcheck as es
            wa, st_ok = watch if watch else watched()
        except Exception as ex:
            ign[f'정적 점검 못 함 {type(ex).__name__}'] += 1; es = None
        if es:
            for p in src_files(root):
                rp = os.path.relpath(p, root).replace('\\', '/'); low = os.path.abspath(p).lower()
                if not mine(ar, rp):
                    continue
                try:
                    src = open(p, encoding='utf-8-sig').read()
                except (OSError, UnicodeDecodeError) as ex:
                    ign[f'읽기 실패 {rp}'] += 1; continue
                if low not in wa:
                    if p.endswith('.py'):
                        try:
                            compile(src, p, 'exec')
                            for n, ln in es.undefined_names(src, p):
                                add('T2', rp, n, f"정의 안 된 이름 '{n}'", f'{rp}:{ln}', f'{rp}:{ln} {n}')
                        except SyntaxError as ex:
                            add('T2', rp, 'syntax', f'컴파일 오류 {ex.msg}', f'{rp}:{ex.lineno}', str(ex)[:200])
                    else:
                        r = subprocess.run(['node', '--check', p], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60)
                        if r.returncode:
                            add('T2', rp, 'syntax', 'JS 구문 오류', rp, (r.stderr or '')[-200:])
                    if es.CTRL.search(src.replace('\r', '')):
                        add('T2', rp, 'ctrl', '제어 문자', rp, rp)
                if run_tests and p.endswith('.py') and low not in st_ok and has_selftest(src):
                    if re.search(r'\bconnect\(|dbconn', src):
                        ign['자체 시험 안 돌림(DB 접속 문구 있음)'] += 1; continue
                    try:
                        r = subprocess.run([sys.executable, p, '--selftest'], cwd=root, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=90, env=dict(os.environ, PYTHONIOENCODING='utf-8'))
                        if r.returncode:
                            add('T4', rp, 'selftest', f'--selftest 종료 코드 {r.returncode}', rp, ((r.stdout or '') + (r.stderr or '')).strip()[-240:])
                    except subprocess.TimeoutExpired:
                        add('T4', rp, 'selftest', '--selftest 90초 초과', rp, rp)
        # T6
        try:
            t6ok = t6_ok_table(root)
        except (OSError, csv.Error, KeyError, AttributeError, ValueError, UnicodeDecodeError) as ex:
            t6ok = {}; ign[f'T6 결함 아님 표 읽기 실패 {type(ex).__name__}'] += 1
        for p in src_files(root, T6_DIRS):
            rp = os.path.relpath(p, root).replace('\\', '/'); area = t6_area(ar, rp)
            if not p.endswith('.py') or not area:
                continue
            try:
                src = open(p, encoding='utf-8-sig').read(); hit = t6_check(src)
            except (OSError, UnicodeDecodeError, SyntaxError, ValueError) as ex:
                ign[f'T6 읽기 실패 {rp} {type(ex).__name__}'] += 1; continue
            if hit and rp in t6ok:   # 표의 argv 줄과 첫 쓰기 줄이 번호, 원문 모두 같을 때만 뺌. 하나라도 바뀌면 다시 묶음
                lines = src.splitlines(); txt = lambda n: lines[n - 1].strip() if 0 < n <= len(lines) else ''
                (an, at), (wn, wt), why = t6ok[rp]
                if (hit[0], txt(hit[0]), hit[1], txt(hit[1])) == (an, at, wn, wt):
                    ign[f'결함 아님 {rp}: {why}'] += 1; continue
            if hit:
                add('T6', rp, 'argv', '모르는 옵션을 막는 분기 없이 쓰기', f'{rp}:{hit[0]}', f'argv {rp}:{hit[0]}, 쓰기 {rp}:{hit[1]}')
                cl[f'T6|{rp}|argv'[:120]]['area'] = area
    # T5
    last = {}; cut = (now() - datetime.timedelta(days=LOG_DAYS)).strftime('%Y-%m-%d %H:%M:%S')
    for p in glob.glob(os.path.join(root, 'Doc', 'verify', '*', '_timing.csv')):
        mid = os.path.basename(os.path.dirname(p))
        try:
            for r in csv.DictReader(open(p, encoding='utf-8-sig', newline='')):
                if (r.get('run_at') or '') >= cut and str(r.get('tool') or '').endswith('.py'):
                    last[(mid, r['tool'])] = (r['run_at'], str(r.get('rc') or '0').strip())
        except (OSError, csv.Error):
            ign[f'_timing.csv 읽기 실패 {mid}'] += 1
    try:
        rct = rc_table(root)
    except (OSError, csv.Error, KeyError, AttributeError, UnicodeDecodeError) as ex:
        rct = {}; ign[f'설계된 종료 코드 표 읽기 실패 {type(ex).__name__}'] += 1
    for (mid, tool), (at, rc) in sorted(last.items()):
        rp = f'tools/Harness/verify/{tool}'
        if rc not in ('0', '1', '2', '') and mine(ar, rp):
            if (tool, rc) in rct:
                ign[f'설계된 종료 코드 {tool} rc={rc}: {rct[(tool, rc)]}'] += 1; continue
            add('T5', rp, f'rc{rc}', f'rc={rc}', f'Doc/verify/{mid}/_timing.csv {at}', f'{mid} {at} rc={rc}')
            c = cl[f'T5|{rp}|rc{rc}'[:120]]
            if mid not in c['screens']:
                c['screens'].append(mid)
    out = sorted(cl.values(), key=lambda c: (c['kind'], -c['count'], c['key']))
    tot = collections.Counter(c['kind'] for c in out)
    return {'at': now().strftime('%Y-%m-%d %H:%M:%S'), 'fingerprint': fingerprint(root), 'totals': dict(sorted(tot.items())), 'clusters': out[:top] if top else out, 'cluster_count': len(out), 'ignored': dict(ign), 'tool': 'tools/Harness/verify/toolhealth_scan.py'}


def fingerprint(root=ROOT):
    h = hashlib.sha1()
    for p, mt, size in logs(root):
        h.update(f'{os.path.basename(p)}:{size}'.encode())
    for p in src_files(root, T6_DIRS) + sorted(glob.glob(os.path.join(root, 'Doc', 'verify', '*', '_timing.csv'))) + [os.path.join(root, 'tools', 'Harness', 'rules', n) for n in ('vmo_work_areas.csv', 'toolhealth_rc.csv', 'toolhealth_t6_ok.csv')]:
        try:
            st = os.stat(p); h.update(f'{os.path.relpath(p, root)}:{st.st_size}:{st.st_mtime_ns}'.encode())
        except OSError:
            pass
    return h.hexdigest()


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    tmp = tempfile.mkdtemp(prefix='toolhealth_')

    def w(rp, s, age=0):
        p = os.path.join(tmp, rp); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
        t = now().timestamp() - age * 86400; os.utime(p, (t, t)); return p
    try:
        w('tools/Harness/rules/vmo_work_areas.csv', 'area,name,path_regex,status\nCHECKER,c,^tools/Harness/verify/judge\\.py$,covered\nVERIFY,v,^tools/Harness/verify/,covered\nHARNESS,h,^tools/Harness/[^/]+$,covered\nTOOLS,t,^(tools/(Env|DbConn|CommonSync|AsisLocal)|scripts/rules)/,covered\n')
        w('tools/Harness/verify/x.py', 'import sys\n', 5); w('tools/Harness/verify/y.py', 'a=1\n', 0); w('tools/Harness/verify/judge.py', 'a=1\n', 5)
        w('tools/Env/bad.py', 'def f():\n    return NOPE\n', 5); w('tools/Env/syn.py', 'def f(:\n', 5)
        w('tools/Env/st.py', "import sys\nif '--selftest' in sys.argv:\n    print('NG'); sys.exit(1)\n", 5); w('tools/Env/st_ok.py', "import sys\nif '--selftest' in sys.argv:\n    sys.exit(0)\n", 5)
        w('scripts/rules/db.py', "import sys\n# connect(\nif '--selftest' in sys.argv:\n    sys.exit(1)\n", 5); w('tools/Env/j.js', 'function (', 5)
        tb = lambda f, e: f'Traceback (most recent call last):\n  File "{os.path.join(tmp, f)}", line 7, in main\n    x()\n  File "C:\\Python\\lib\\json.py", line 3, in load\n{e}: bad 1\n'
        w('.vibe/logs/2026_run.log', 'ok\n' + tb('tools/Harness/verify/x.py', 'KeyError') + tb('tools/Harness/verify/x.py', 'KeyError') + tb('tools/Harness/verify/y.py', 'ValueError') + tb('tools/Harness/verify/judge.py', 'ValueError') + '[eg] 시간 제한 2400s 초과: python tools\\Harness\\verify\\x.py A\n', 1)
        w('.vibe/logs/2026_claude_orch.log', tb('tools/Harness/verify/x.py', 'TypeError'), 1); w('.vibe/logs/old.log', tb('tools/Harness/verify/x.py', 'OSError'), 40)
        d = now().strftime('%Y-%m-%d'); w('Doc/verify/A1/_timing.csv', f'run_at,stage,tool,start,sec,rc\n{d} 01:00:00,s,x.py,01:00:00,1,0\n{d} 02:00:00,s,x.py,02:00:00,1,3\n{d} 02:00:00,s,y.py,02:00:00,1,3\n{d} 03:00:00,s,y.py,03:00:00,1,0\n')
        r = scan(tmp, watch=(set(), set())); by = {c['key']: c for c in r['clusters']}
        chk('T1 같은 오류 2건 묶음, 마지막 저장소 줄(라이브러리 줄 아님)', by.get('T1|tools/Harness/verify/x.py|KeyError', {}).get('count') == 2 and 'x.py:7' in by['T1|tools/Harness/verify/x.py|KeyError']['samples'][0])
        chk('T1 그 뒤 고친 파일은 뺌(y.py), 다른 영역 파일은 뺌(judge.py)', not any('y.py' in k and k.startswith('T1') for k in by) and not any('judge' in k for k in by))
        chk('AI 실행 기록, 40일 전 로그는 안 봄', not any('TypeError' in k or 'OSError' in k for k in by))
        chk('T3 시간 제한 초과', any(k.startswith('T3|tools/Harness/verify/x.py') for k in by))
        chk('T2 정의 안 된 이름, 컴파일 오류, JS 구문', any('T2|tools/Env/bad.py|NOPE' == k for k in by) and any('T2|tools/Env/syn.py' in k for k in by) and any('T2|tools/Env/j.js' in k for k in by))
        chk('T4 자체 시험 실패 1건(통과, DB 문구 제외)', [k for k in by if k.startswith('T4')] == ['T4|tools/Env/st.py|selftest'] and any('DB 접속' in k for k in r['ignored']))
        chk('T5 마지막 실행 rc 3 만(뒤 실행 정상이면 해소)', [k for k in by if k.startswith('T5')] == ['T5|tools/Harness/verify/x.py|rc3'])
        chk('영역 이름이 붙음', by['T2|tools/Env/bad.py|NOPE']['area'] == 'TOOLS' and by['T1|tools/Harness/verify/x.py|KeyError']['area'] == 'VERIFY')
        t5 = lambda: (lambda r: ([c['key'] for c in r['clusters'] if c['kind'] == 'T5'], r['ignored']))(scan(tmp, run_tests=False, use_static=False))
        w('Doc/verify/A2/_timing.csv', f'run_at,stage,tool,start,sec,rc\n{d} 02:00:00,s,x.py,02:00:00,1,3\n{d} 02:00:00,s,y.py,02:00:00,1,5\n{d} 02:00:00,s,z.py,02:00:00,1,6\n')
        f0 = fingerprint(tmp); w('tools/Harness/rules/toolhealth_rc.csv', 'tool,rc,meaning\nx.py,3,미측정\ny.py,5,환경\nz.py,5,환경\n', 5)
        chk('종료 코드 표를 바꾸면 지문 바뀜', f0 != fingerprint(tmp))
        k5, ig = t5()
        chk('T5 표에 있는 rc 는 묶음에서 빼고 ignored 에 사유와 건수', ig.get('설계된 종료 코드 x.py rc=3: 미측정') == 2 and ig.get('설계된 종료 코드 y.py rc=5: 환경') == 1 and not any('/x.py' in k or '/y.py' in k for k in k5))
        chk('T5 같은 도구라도 표에 없는 rc 는 묶음 유지(z.py rc 6)', k5 == ['T5|tools/Harness/verify/z.py|rc6'])
        w('tools/Harness/rules/toolhealth_rc.csv', 'a,b\n1,2\n'); k5, ig = t5()
        chk('T5 표 형식이 틀리면 종전대로 묶고 ignored 에 적음', len(k5) == 3 and any('표 읽기 실패' in k for k in ig))
        os.remove(os.path.join(tmp, 'tools/Harness/rules/toolhealth_rc.csv')); k5, ig = t5()
        chk('T5 표가 없으면 종전대로 묶음', len(k5) == 3 and not any('설계된' in k for k in ig))
        f1 = fingerprint(tmp); chk('지문 같음', f1 == fingerprint(tmp)); w('tools/Env/new.py', 'a=1\n'); chk('지문 바뀜', f1 != fingerprint(tmp))
        chk('감시 안 파일은 T2 를 보지 않음', not [c for c in scan(tmp, run_tests=False, watch=({os.path.abspath(p).lower() for p in src_files(tmp)}, set()))['clusters'] if c['kind'] == 'T2'])
        # T6
        wr = "    open('o.csv', 'w').write('x')\n"
        smp = {'none': "import sys\ndef main():\n    a = sys.argv[1:]\n    mid = [x for x in a if not x.startswith('--')]\n" + wr,
               'db': "import sys\ndef main(c):\n    c.execute('UPDATE T SET A = 1 WHERE B = :1', [sys.argv[1]]); c.commit()\n",
               'posfilter': "import sys\ndef main():\n    r = [x for x in sys.argv[1:] if x not in ('--a',)]\n    if not r:\n        return 2\n" + wr,
               'argparse': "import argparse, sys\ndef main():\n    p = argparse.ArgumentParser(); p.parse_args(sys.argv[1:])\n" + wr,
               'allow': "import sys\ndef main():\n    a = sys.argv\n    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--out',)]\n    if bad:\n        return 2\n" + wr,
               'setdiff': "import sys\ndef main():\n    bad = set(sys.argv[1:]) - {'--a'}\n    if bad:\n        return 2\n" + wr,
               'loop': "import sys\nV = ('--a',)\ndef err(a):\n    for x in a:\n        if x not in V:\n            return x\n    return ''\ndef main():\n    if err(sys.argv[1:]):\n        return 2\n" + wr,
               'inline': "import sys\ndef main():\n    if any(x.startswith('-') for x in sys.argv[1:]):\n        return 2\n" + wr,
               'nowrite': "import sys\nprint(sys.argv, open('a').read())\n",
               'lib': "import sys\ndef put():\n    open('o', 'w')\ndef _selftest():\n    return 0\nif __name__ == '__main__':\n    sys.exit(_selftest() if '--selftest' in sys.argv else 0)\n",
               'arg0': "import sys\nprint(sys.argv[0])\n" + wr.lstrip(),
               'first': "import sys\ndef main():\n    a = sys.argv[1:]\n    if not a or a[0] not in ('ASIS', 'TOBE'):\n        return 2\n" + wr,
               'selfwrite':"import sys\ndef selftest():\n    open('o', 'w')\nprint(sys.argv)\n"}
        got = {k for k, v in smp.items() if t6_check(v)}
        chk('T6 검사 없음(파일 쓰기, DB 쓰기, 위치 인자만 거름) = 나옴', {'none', 'db', 'posfilter'} <= got)
        chk('T6 argparse, 허용 목록 4가지, 첫 인자 목록 검사, 쓰기 없음, 자체 시험만 있는 모듈, argv[0] = 안 나옴', got == {'none', 'db', 'posfilter'})
        wj = {'name': "import sys\ndef main():\n    write_json(sys.argv[1], {})\n", 'attr': "import sys, scan_io\ndef main():\n    scan_io.write_json(sys.argv[1], {})\n",
              'guard': "import sys\ndef main():\n    if any(x.startswith('-') for x in sys.argv[1:]):\n        return 2\n    write_json(sys.argv[1], {})\n"}
        chk('T6 write_json 이름 호출, scan_io.write_json 속성 호출 = 나옴, 옵션 검사가 있는 write_json = 안 나옴', {k for k, v in wj.items() if t6_check(v)} == {'name', 'attr'})
        flt = "[x for x in a[1:] if x.startswith('-') and x not in ('--out',)]\n"
        sco = {'hit_one': "import sys\ndef r(a, b):\n    out = [x for x in a if x not in b]\n    if out:\n        return out\ndef main():\n    a = sys.argv[1:]\n" + wr,
               'hit_two': "import sys\ndef p(a, b):\n    out = [x for x in a if x not in b]\n    return out\ndef q(out):\n    if out:\n        return 1\ndef main():\n    a = sys.argv[1:]; p(a, ())\n" + wr,
               'hit_loop': "import sys\ndef r(rows):\n    out = []\n    for x in rows:\n        if x not in out:\n            out.append(x)\n    if out:\n        return out\ndef main():\n    for x in sys.argv[1:]:\n        print(x)\n" + wr,
               'hit_nested': "import sys\ndef main():\n    for x in sys.argv[1:]:\n        print(x)\n    def r(rows):\n        out = []\n        for x in rows:\n            if x not in out:\n                out.append(x)\n        if out:\n            return out\n" + wr,
               'main_bad': "import sys\ndef main():\n    a = sys.argv\n    bad = " + flt + "    if bad:\n        return 2\n" + wr,
               'closure_bad': "import sys\ndef main():\n    a = sys.argv\n    def c():\n        bad = " + flt + "        if bad:\n            sys.exit(2)\n    c()\n" + wr,
               'closure_outer': "import sys\ndef main():\n    a = sys.argv\n    bad = " + flt + "    def c():\n        if bad:\n            sys.exit(2)\n    c()\n" + wr,
               'module_bad': "import sys\na = sys.argv\nbad = " + flt + "def main():\n    if bad:\n        return 2\n" + wr,
               'global_bad': "import sys\nbad = []\ndef load():\n    global bad\n    a = sys.argv\n    bad = " + flt + "def main():\n    load()\n    if bad:\n        return 2\n" + wr}
        got = {k for k, v in sco.items() if t6_check(v)}
        chk('T6 다른 함수의 같은 이름(한 함수 안 대입과 If, 두 함수로 나뉨, 반복문, 중첩 함수) = 나옴', {'hit_one', 'hit_two', 'hit_loop', 'hit_nested'} <= got)
        chk('T6 main, 중첩 함수, 바깥 함수, 모듈 맨 위, global 이름 검사 = 안 나옴', not got & {'main_bad', 'closure_bad', 'closure_outer', 'module_bad', 'global_bad'})
        ent = "if __name__ == '__main__':\n    sys.exit(main())\n"; pos = "    args = [x for x in sys.argv[1:] if not x.startswith('--')]\n    if not args:\n        return 2\n"
        rch = {'unreach': "import sys\ndef save():\n" + wr + "def main():\n" + pos + "    print(args)\n    return 0\n" + ent,
               'optmark': "import sys\ndef mark(m):\n" + wr + "def main():\n" + pos + "    if '--mark' in sys.argv:\n        mark(args[0]); return 0\n    print(args)\n    return 2\n" + ent,
               'reach': "import sys\ndef save():\n" + wr + "def main():\n" + pos + "    save()\n    return 0\n" + ent,
               'optfall': "import sys\ndef mark(m):\n" + wr + "def main():\n" + pos + "    if '--mark' in sys.argv:\n        mark(args[0]); return 0\n    mark(args[0])\n    return 2\n" + ent,
               'optnoend': "import sys\ndef mark(m):\n" + wr + "def main():\n" + pos + "    if '--mark' in sys.argv:\n        mark(args[0]); return 0\n    print(args)\n" + ent}
        got = {k for k, v in rch.items() if t6_check(v)}
        chk('T6 main 밖 함수에만 쓰기, --mark 가지 안에만 쓰기 + 끝 return = 안 나옴', not got & {'unreach', 'optmark'})
        chk('T6 main 에서 부르는 쓰기, 가지 밖에도 쓰기, 가지 뒤 return 없음 = 나옴', {'reach', 'optfall', 'optnoend'} <= got)
        w('tools/Harness/rules/vmo_work_areas.csv', 'area,name,path_regex,status\nVERIFY,v,^tools/Harness/verify/,covered\nHOOKS,k,^tools/Harness/hooks/,human\nDOCS_TOOL,d,^tools/Docs/,human\n')
        w('tools/Docs/none.py', smp['none']); w('tools/Harness/verify/pa.py', smp['argparse']); w('tools/Harness/verify/al.py', smp['allow']); w('tools/Harness/hooks/hk.py', smp['none'])
        c6 = [c for c in scan(tmp, run_tests=False, watch=(set(), set()))['clusters'] if c['kind'] == 'T6']
        chk('T6 검사 없음 1건, argparse, 허용 목록, 실행 hook 0건', [(c['key'], c['area'], c['count']) for c in c6] == [('T6|tools/Docs/none.py|argv', 'DOCS_TOOL', 1)])
        w('tools/Harness/rules/vmo_work_areas.csv', 'area,name,path_regex,status\nVERIFY,v,^tools/Harness/verify/,covered\nHOOKS,k,^tools/Harness/hooks/,human\nDOCS_TOOL,d,^tools/Docs/,human\nVM,m,^tools/VibeManager/,covered\n')
        vm = w('tools/VibeManager/scripts/vs.py', smp['none'])
        c6 = [c for c in scan(tmp, run_tests=False, watch=(set(), set()))['clusters'] if c['kind'] == 'T6']
        chk('T6 tools/VibeManager/scripts 검사 없음 1건(영역 VM)', [(c['key'], c['area']) for c in c6 if 'VibeManager' in c['key']] == [('T6|tools/VibeManager/scripts/vs.py|argv', 'VM')])
        os.remove(vm)
        t6 = lambda: (lambda r: ([c['key'] for c in r['clusters'] if c['kind'] == 'T6'], r['ignored']))(scan(tmp, run_tests=False, watch=(set(), set())))
        ok_csv = 'tools/Harness/rules/toolhealth_t6_ok.csv'; f3 = fingerprint(tmp)
        w(ok_csv, 'tool,argv_line,write_line,reason\ntools/Docs/none.py,3: a = sys.argv[1:],"5: open(\'o.csv\', \'w\').write(\'x\')",폴더 없음 종료\n')
        k6, ig = t6()
        chk('T6 결함 아님 표에 있고 두 줄 같음 = 묶음에서 빼고 ignored 에 사유와 건수, 표 바꾸면 지문 바뀜', k6 == [] and ig.get('결함 아님 tools/Docs/none.py: 폴더 없음 종료') == 1 and f3 != fingerprint(tmp))
        w('tools/Docs/none.py', smp['none'].replace("open('o.csv'", "open('p.csv'")); k6, ig = t6()
        chk('T6 결함 아님 표에 있어도 쓰기 줄 원문이 바뀌면 다시 묶음', k6 == ['T6|tools/Docs/none.py|argv'] and not any(k.startswith('결함 아님') for k in ig))
        w('tools/Docs/none.py', smp['none']); w(ok_csv, 'tool,argv\ntools/Docs/none.py,3\n'); k6, ig = t6()
        chk('T6 결함 아님 표 형식이 틀리면 종전대로 묶고 ignored 에 표 읽기 실패', k6 == ['T6|tools/Docs/none.py|argv'] and any('표 읽기 실패' in k for k in ig))
        os.remove(os.path.join(tmp, ok_csv))
        f2 = fingerprint(tmp); w('tools/Docs/none.py', smp['allow']); chk('T6 tools/Docs 파일이 바뀌면 지문 바뀜', f2 != fingerprint(tmp))
        # VMO 20261216080805_SELF: 다른 루트 영역 표도 그 루트 project.json kind 로 kinds 열 거름
        gf = tempfile.mkdtemp(prefix='toolhealth_gf_')
        try:
            os.makedirs(os.path.join(gf, 'tools', 'Harness', 'rules')); os.makedirs(os.path.join(gf, 'vibe'))
            open(os.path.join(gf, 'vibe', 'project.json'), 'w', encoding='utf-8').write('{"kind": "greenfield"}')
            open(os.path.join(gf, 'tools', 'Harness', 'rules', 'vmo_work_areas.csv'), 'w', encoding='utf-8').write(
                'area,name,path_regex,status,kinds\nASIS,a,^x/,covered,conversion\nVERIFY,v,^tools/Harness/verify/,covered,\nGF,g,^y/,covered,greenfield\n')
            chk('다른 루트 greenfield 맥락 = AS-IS(conversion) 영역 0, 빈칸 행과 greenfield 행은 남음', [a['area'] for a in areas_of(gf)] == ['VERIFY', 'GF'])
            os.remove(os.path.join(gf, 'vibe', 'project.json'))
            chk('다른 루트 project.json 없음 = conversion 맥락(AS-IS 행 남고 greenfield 행 빠짐)', [a['area'] for a in areas_of(gf)] == ['ASIS', 'VERIFY'])
        finally:
            shutil.rmtree(gf, ignore_errors=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    a = sys.argv
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--top', '--if-changed')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF; top = int(a[a.index('--top') + 1]) if '--top' in a else 0
    if '--if-changed' in a and os.path.exists(out):
        try:
            prev = json.load(open(out, encoding='utf-8'))
            if prev.get('fingerprint') == fingerprint():
                print(f"[toolhealth_scan] 바뀐 것 없음 · 지난 결과 유지({prev.get('at')})"); return 0
        except (OSError, ValueError):
            pass
    r = scan(top=top); os.makedirs(os.path.dirname(out), exist_ok=True)
    write_json(out, r, indent=1)
    print(f"[toolhealth_scan] 묶음 {r['cluster_count']}개 · " + ' · '.join(f'{k} {v}' for k, v in r['totals'].items()) + f" · 예외 {sum(r['ignored'].values())} → {out}")
    for c in r['clusters']:
        print(f"   {c['kind']} {c['count']}건 {c['what'][:150]}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
