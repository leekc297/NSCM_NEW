# -*- coding: utf-8 -*-
r"""
ui_design_lookup: UI 설계서 1단계 자료 찾기 (VMW 업무 'UI 설계서' 준비 다음 단계 UD.lookup)

  python tools/Docs/ui_design_lookup.py <ID> [<ID> ...]   # 결과 = Doc/UIDesign/<ID>/facts/lookup/lookup.md, index.json
  python tools/Docs/ui_design_lookup.py --selftest

  입력 = ui_design.py prep 결과(plan.json, facts/*.csv), Doc/asisfacts, Doc/tobefacts/db. 입력이 없으면 이유를 출력하고 종료코드 1
  GSCM 은 폴더 검색 없이 files.csv 와 파싱 행의 파일 경로로 찾음. 소스와 DB 는 고치지 않음. 못 찾은 항목은 '찾지 못함' 에 적음
  facts 바로 아래에 csv 를 만들지 않음(prep 의 fp 계산 대상). 시작할 때 지난 결과를 지움
"""
import contextlib, io, json, os, re, shutil, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ui_design as U  # noqa: E402

TEST_RX = re.compile(r'\.(test|spec)\.|__tests__|__mocks__')
MSG_RX = re.compile(r'(?<![A-Za-z0-9_])MSG\d{4,6}(?!\d)')
IMPORT_RX = re.compile(r"""(?ms)^\s*(import|export)\s+(?:type\s+)?([^;'"=()]*?)\s*from\s*['"]([^'"]+)['"]""")
SIDE_RX = re.compile(r"""(?m)^\s*import\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)""")
DECL_RX = re.compile(r'(?m)^\s*export\s+(?:declare\s+)?(?:default\s+)?(?:abstract\s+)?(?:async\s+)?(?:const\s+enum|const|let|var|function\*?|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)')
MENTION_RX = re.compile(r'(?<![\w./-])((?:[\w.@-]+/)*[\w-]+(?:\.[\w-]+)*\.(?:tsx?|cs))(?![\w])')


def P(*a):
    return os.path.join(U.ROOT, *a)


def exists(rel):
    return os.path.isfile(P(rel))


def cut(s, n):
    return s if len(s) <= n else f'{s[:n]} (이하 {len(s) - n}자는 index.json)'


class NoInput(Exception):
    pass


# ───────────────────────── TO-BE import 따라가기 ─────────────────────────
class Fe:
    """nscm-fe 의 import 를 선언 파일과 줄까지 찾음"""

    def __init__(self):
        self.base = P('nscm-fe'); self.pk = {}; self.txt = {}; self.ex = {}; self.im = {}; self._names = None
        for g in ('packages', 'features', 'apps'):
            d = os.path.join(self.base, g)
            for n in sorted(os.listdir(d)) if os.path.isdir(d) else []:
                j = U.rj(os.path.join(d, n, 'package.json'))
                if j and j.get('name'):
                    self.pk[j['name']] = (os.path.join(d, n), j.get('exports') if isinstance(j.get('exports'), dict) else {}, j.get('main') or './src/index.ts')

    def rel(self, f):
        return os.path.relpath(f, U.ROOT).replace('\\', '/')

    def text(self, f):
        if f not in self.txt:
            self.txt[f] = U.read_text(f)
        return self.txt[f]

    def code(self, f):
        """주석을 같은 길이의 빈칸으로 바꿈(줄 번호 유지)"""
        t = re.sub(r'(?s)/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), self.text(f))
        return re.sub(r'(?m)^\s*//.*$', lambda m: ' ' * len(m.group(0)), t)

    @staticmethod
    def file_of(p):
        for x in ('', '.ts', '.tsx', '.d.ts', '/index.ts', '/index.tsx'):
            if os.path.isfile(p + x):
                return os.path.normpath(p + x)
        return ''

    def resolve(self, spec, frm):
        """(파일, 안쪽 여부). 외부 라이브러리는 ('', False)"""
        spec = spec.split('?')[0]
        if spec.startswith('.'):
            return self.file_of(os.path.join(os.path.dirname(frm), spec)), True
        for n, (d, exp, main) in self.pk.items():
            if spec != n and not spec.startswith(n + '/'):
                continue
            sub = '.' + spec[len(n):]; t = exp.get(sub)
            if t is None:
                for k, v in exp.items():
                    if '*' in k and isinstance(v, str) and sub.startswith(k.split('*')[0]):
                        t = v.replace('*', sub[len(k.split('*')[0]):]); f = self.file_of(os.path.join(d, t))
                        if f:
                            return f, True
            if isinstance(t, dict):
                t = t.get('import') or t.get('default')
            return (self.file_of(os.path.join(d, t)) if t else '') or self.file_of(os.path.join(d, 'src', sub[2:])) or (self.file_of(os.path.join(d, main)) if sub == '.' else ''), True
        return '', False

    @staticmethod
    def names(clause):
        """import 절 → [가져오는 이름]. 전체는 '*'"""
        res = []; m = re.search(r'\{([^}]*)\}', clause, re.S)
        if m:
            for x in m.group(1).split(','):
                x = re.sub(r'^\s*type\s+', '', x).strip()
                if x:
                    res.append(re.split(r'\s+as\s+', x)[0].strip())
        rest = re.sub(r'(?s)\{[^}]*\}', '', clause)
        for x in (y.strip() for y in rest.split(',')):
            if x:
                res.append('*' if x.startswith('*') else 'default')
        return res

    def imports(self, f):
        if f not in self.im:
            c = self.code(f); r = []
            for m in IMPORT_RX.finditer(c):
                r.append((m.group(1), self.names(m.group(2)), m.group(3), m.group(2)))
            for m in SIDE_RX.finditer(c):
                r.append(('import', ['*'], m.group(1) or m.group(2), '*'))
            self.im[f] = r
        return self.im[f]

    def decls(self, f):
        if f not in self.ex:
            c = self.code(f); d = {}
            for m in DECL_RX.finditer(c):
                d.setdefault(m.group(1), c.count('\n', 0, m.start(1)) + 1)
            for m in re.finditer(r'(?s)(?<!\w)export\s*(?:type\s*)?\{([^}]*)\}(?!\s*from)', c):
                for x in m.group(1).split(','):
                    nm = re.split(r'\s+as\s+', re.sub(r'^\s*type\s+', '', x).strip())[-1].strip()
                    if nm:
                        d.setdefault(nm, c.count('\n', 0, m.start()) + 1)
            m = re.search(r'\bexport\s+default\b', c)
            if m:
                d.setdefault('default', c.count('\n', 0, m.start()) + 1)
            self.ex[f] = d
        return self.ex[f]

    def find(self, f, name, seen=None):
        """이름을 선언한 (파일, 줄). 없으면 None"""
        seen = seen if seen is not None else set()
        if (f, name) in seen or not f.endswith(('.ts', '.tsx')):
            return None
        seen.add((f, name))
        for kind, nm, spec, clause in self.imports(f):
            if kind != 'export' or '{' not in clause:
                continue
            m = re.search(r'\{([^}]*)\}', clause, re.S)
            for x in m.group(1).split(',') if m else []:
                p = re.split(r'\s+as\s+', re.sub(r'^\s*type\s+', '', x).strip())
                if p[-1].strip() == name and p[0].strip():
                    g, inside = self.resolve(spec, f)
                    return (self.find(g, p[0].strip(), seen) or (g, 0)) if g else (f, 0) if not inside else None
        if name in self.decls(f):
            return f, self.decls(f)[name]
        ext = False
        for kind, nm, spec, clause in self.imports(f):
            if kind == 'export' and clause.strip().startswith('*'):
                g, inside = self.resolve(spec, f)
                if g:
                    r = self.find(g, name, seen)
                    if r:
                        return r
                elif not inside:
                    ext = True
        return (f, 0) if ext else None  # 외부 라이브러리를 통째로 내보내는 파일

    def walk(self, pages):
        """화면 파일에서 시작해 따라간 파일 {경로: {depth, names: {이름: 줄}, from}} , 찾지 못한 import"""
        got, miss, todo, q = {}, [], [(f, 0) for f in pages], set(pages)
        while todo:
            f, dep = todo.pop(0)
            if not f.endswith(('.ts', '.tsx')):
                continue
            for kind, nm, spec, _c in self.imports(f):
                g, inside = self.resolve(spec, f)
                if not g:
                    if inside:
                        miss.append((self.rel(f), spec, ', '.join(nm)))
                    continue
                for n in nm:
                    hit = (g, 0) if n == '*' or not g.endswith(('.ts', '.tsx')) else self.find(g, n)  # 스타일, 그림은 파일까지만
                    if not hit:
                        miss.append((self.rel(f), spec, n)); continue  # 묶음 파일을 통째로 따라가지 않음
                    h, ln = hit
                    if h not in pages:
                        r = got.setdefault(h, {'depth': dep + 1, 'names': {}, 'from': []})
                        r['depth'] = min(r['depth'], dep + 1); r['names'].setdefault(n, ln)
                        if self.rel(f) not in r['from']:
                            r['from'].append(self.rel(f))
                    if h not in q:
                        q.add(h); todo.append((h, dep + 1))
        return got, list(dict.fromkeys(miss))

    def by_name(self, base):
        """파일 이름 → [경로]. nscm-fe 의 src 폴더만 1회 읽음"""
        if self._names is None:
            self._names = {}
            for g in ('packages', 'features', 'apps'):
                for d, ds, fs in os.walk(os.path.join(self.base, g)):
                    ds[:] = [x for x in ds if x not in ('node_modules', 'dist', '.turbo')]
                    for f in fs:
                        if f.endswith(('.ts', '.tsx')):
                            self._names.setdefault(f, []).append(os.path.join(d, f))
        return self._names.get(base, [])


# ───────────────────────── 화면 1개 ─────────────────────────
def load_inputs(sid, d):
    why = []
    plan = U.rj(os.path.join(d, 'plan.json'))
    if not plan:
        why.append('plan.json 없음(UI 설계서 준비 먼저)')
    for n in ('asis_items.csv', 'tobe_items.csv', 'calls.csv', 'wiring.csv', 'grid.csv'):
        if not os.path.isfile(os.path.join(d, 'facts', n)):
            why.append(f'facts/{n} 없음')
    for n in ('msg_master.csv', 'combo_sql.csv'):
        if not U.db(n):
            why.append(f'Doc/tobefacts/db/{n} 없음 또는 0행')
    asis = (plan or {}).get('asisId') or ''
    if asis and not U.rcsv(P('Doc', 'asisfacts', 'screens', asis, 'files.csv')):
        why.append(f'Doc/asisfacts/screens/{asis}/files.csv 없음 또는 0행')
    if plan and not plan.get('pageFiles'):
        why.append('plan.json pageFiles 0건')
    if why:
        raise NoInput('; '.join(why))
    return plan, asis


def gscm(asis, items, md, ix, miss):
    """AS-IS 항목 → GSCM 파일과 줄"""
    md.append('## 1. AS-IS 항목의 GSCM 파일\n')
    if not asis:
        md.append('AS-IS 대응 화면 없음\n'); return []
    from asis_variant import is_main
    pk = P('Doc', 'asisfacts', 'screens', asis); line, mem, cls = {}, {}, {}
    fs = U.rcsv(os.path.join(pk, 'files.csv')); norm = lambda f: (f or '').replace('\\', '/')
    cur = {norm(r.get('file')): r for r in fs}
    for n in ('controls.csv', 'events.csv', 'endpoints.csv', 'members.csv', 'actions.csv'):
        rows = U.rcsv(os.path.join(pk, n))
        for r in sorted(rows, key=lambda r: not is_main(r, pk)) if n != 'actions.csv' else rows:
            f = norm(r.get('file')); c = r.get('class') or ''
            if not f:
                continue
            line.setdefault((c, (r.get('member') or r.get('method') or '') if n != 'controls.csv' else '', str(r.get('line') or '')), f)  # Designer 와 본문의 줄 번호가 겹쳐 함수 이름까지 봄
            if n == 'members.csv':
                mem.setdefault((c, r.get('member')), (f, r.get('line') or ''))
            if not f.endswith('.Designer.cs'):
                cls.setdefault(c, f)
    allf = {}
    for r in U.rcsv(P('Doc', 'asisfacts', 'files.csv')):
        allf.setdefault(norm(r.get('file')).split('/')[-1], []).append(norm(r.get('file')))
    for f in cur:
        allf.setdefault(f.split('/')[-1], [f])
    by = {}
    for x in items:
        m = re.match(r'([^.:]+)(?:\.(.*?))?(?::(\d*))?$', x['ref'] or ''); f = ''; ln = ''
        if x['kind'] == 'P':  # 팝업은 부르는 곳(ref)과 팝업 자신의 파일
            own = [g for g in cur if g.split('/')[-1] in (x['key'] + '.cs', x['key'] + '.Designer.cs')] or allf.get(x['key'] + '.cs', []) + allf.get(x['key'] + '.Designer.cs', [])
            own = [g for g in own if exists('GSCM/' + g)]
            if not own:
                miss.append({'kind': '팝업 파일', 'item': f'{x["id"]} {x["key"]}', 'why': '화면, 전체 files.csv 에 같은 이름의 .cs 없음'})
            for g in own:
                by.setdefault(g, []).append((x['id'], '', '팝업'))
        if m:
            c, member, ln = m.group(1), m.group(2) or '', m.group(3) or ''
            f = line.get((c, member, ln), '') if ln else ''
            if not f:
                f, ln2 = mem.get((c, member), ('', '')); ln = ln or ln2
            f = f or cls.get(c, '') or next(iter(allf.get(c + '.cs', [])), '')
        if f and exists('GSCM/' + f):
            by.setdefault(f, []).append((x['id'], ln, ''))
        else:
            miss.append({'kind': 'GSCM 파일', 'item': f'{x["id"]} {x["ref"]}', 'why': 'GSCM 에 파일 없음 ' + f if f else '파싱 자료에 파일 경로 없음'})
    for f in sorted(by):
        md.append(f'- GSCM/{f}\n  ' + ', '.join(i + (f' L{n}' if n else '') + (f' {k}' if k else '') for i, n, k in by[f]))
    oth = [f for f in cur if f not in by]
    for f in oth:
        if not exists('GSCM/' + f):
            miss.append({'kind': 'GSCM 파일', 'item': f, 'why': 'files.csv 에 있으나 GSCM 에 없음'})
    if oth:
        md.append('\n항목이 걸리지 않은 화면 파일: ' + ', '.join(f'GSCM/{f}({cur[f].get("variant") or "-"})' for f in oth if exists('GSCM/' + f)))
    md.append('')
    files = list(by) + [f for f in oth if exists('GSCM/' + f)]
    ix['gscm'] = {'files': ['GSCM/' + f for f in files], 'items': {f: [list(v) for v in by[f]] for f in by}}
    return files


def asis_procs(asis, plan, d, items, md, ix, miss):
    """AS-IS 프로시저 본문 경로"""
    md.append('## 2. AS-IS 프로시저 본문\n')
    md_dir = P('Doc', 'asisfacts', 'db', 'modules'); mods = {}
    for f in sorted(os.listdir(md_dir)) if os.path.isdir(md_dir) else []:
        if f.lower().endswith('.sql'):
            mods.setdefault(re.sub(r'(?i)\.sql$', '', f).split('.', 1)[-1].upper(), []).append('Doc/asisfacts/db/modules/' + f)
    want = {}  # 이름 → 근거
    add = lambda n, w: want.setdefault(n.upper().replace('[', '').replace(']', '').split('.')[-1], w)
    if asis:
        from asis_variant import is_main
        pk = P('Doc', 'asisfacts', 'screens', asis)
        for r in U.rcsv(os.path.join(pk, 'endpoints.csv')):
            if not is_main(r, pk) or r.get('status') == 'COMMENTED':
                continue
            for n in re.findall(r'\bSP\s+([\w.\[\]]+)', r.get('sp_or_sql') or '') + re.findall(r'EXEC:([\w.\[\]]+)', r.get('objects') or ''):
                add(n, f'화면 호출 {r.get("member")}')
        for r in U.rcsv(os.path.join(pk, 'combo_src.csv')):
            if re.fullmatch(r'[\w.\[\]]+', r.get('sp') or '') and r['sp'] != 'STATIC':
                add(r['sp'], '콤보 조회')
    for x in items:
        if x['kind'] == 'S':
            for n in re.findall(r'\bSP\s+([\w.\[\]]+)', x['detail']) + re.findall(r'EXEC:([\w.\[\]]+)', x['detail']):
                add(n, f'AS-IS 항목 {x["id"]}')
    F = lambda n: U.rcsv(os.path.join(d, 'facts', n))
    tob = [os.path.splitext(os.path.basename(f))[0] for f in plan.get('procFiles') or []] + [c['callee'] for c in F('calls.csv')] + [c['proc'] for c in F('calls.csv')] + [w['proc'] for w in F('wiring.csv')]
    nomap = []
    for p in dict.fromkeys(x for x in tob if x):
        n = p.split('.')[-1].upper(); c1 = re.sub(r'^P_', '', n)
        hit = [c for c in dict.fromkeys((n, c1, re.sub(r'_\d{2}(?=_)', '', c1, count=1), 'PR_' + c1)) if c in mods]
        if hit:
            add(hit[0], f'TO-BE {p}')
        else:
            nomap.append(p); miss.append({'kind': 'AS-IS 프로시저', 'item': f'TO-BE {p}', 'why': '이름이 대응하는 AS-IS 프로시저 본문 없음'})
    refs = {}
    for r in U.rcsv(P('Doc', 'asisfacts', 'db', 'db_module_refs.csv')):
        refs.setdefault((r.get('module') or '').split('.')[-1].upper(), []).append(r)
    todo = list(want)
    while todo:  # 안에서 부르는 프로시저, 함수
        n = todo.pop(0)
        for r in refs.get(n, []):
            c = (r.get('name') or '').split('.')[-1].upper()
            if c in want or not c or c.startswith(('#', '@')):
                continue
            if r.get('ref_kind') == 'EXEC' or (c in mods and c.startswith(('FN_', 'UF_', 'SCM_ARR', 'PR_'))):
                want[c] = f'{n} 안에서 씀'; todo.append(c)
    got = []
    for n, w in want.items():
        if n in mods:
            for f in mods[n]:
                got.append(f); md.append(f'- {f} ({w})')
        else:
            miss.append({'kind': 'AS-IS 프로시저', 'item': n, 'why': f'{w}. Doc/asisfacts/db/modules 에 본문 없음'})
    suf = {re.sub(r'^[A-Z]{2,4}\d{4}_', '', n) for n in want if re.match(r'[A-Z]{2,4}\d{4}_', n) and n in mods}
    ids = [x for x in dict.fromkeys([plan['id'], asis]) if x]
    like = [f for n, fs in mods.items() if n not in want and (any(i in n for i in ids) or any(re.sub(r'^[A-Z]{2,4}\d{4}_', '', n).startswith(s) for s in suf)) for f in fs]
    if like:
        md.append('\n이름에 화면 ID 가 있거나 같은 이름을 쓰는 프로시저: ' + ', '.join(os.path.basename(f) for f in like))
    tabs = {}
    wt = {t.strip().upper() for r in F('wiring.csv') + F('calls.csv') for t in (r.get('write') or '').split(',') if t.strip()}
    for t in sorted(wt):
        pat = re.compile(r'(?i)(?<!\w)' + re.escape(t) + r'(?!\w)')
        use = [f for n, fs in mods.items() for f in fs if pat.search(U.read_text(P(f)))] if not t.startswith('SCM_SYS_LOG') else []
        tabs[t] = use
        if use:
            md.append(f'\n{t} 이(가) 본문에 나오는 AS-IS 프로시저 {len(use)}개: ' + ', '.join(os.path.basename(f) for f in use[:40]) + (' (나머지는 index.json)' if len(use) > 40 else ''))
        else:
            miss.append({'kind': 'AS-IS 프로시저', 'item': f'테이블 {t}', 'why': '로그 테이블이라 찾지 않음' if t.startswith('SCM_SYS_LOG') else '이 이름이 나오는 AS-IS 프로시저 본문 없음'})
    md.append('')
    ix['asisProcs'] = {'files': got, 'similar': like, 'byTable': tabs}
    return got


def common(sid, plan, md, ix, miss):
    """화면 파일에서 import 로 닿는 공통 파일과 선언 위치"""
    fe = Fe(); md.append('## 3. 화면이 쓰는 공통 파일\n')
    pages = []
    for f in plan['pageFiles']:
        if exists(f):
            if f.endswith(('.ts', '.tsx')) and not TEST_RX.search(f):
                pages.append(os.path.normpath(P(f)))
        else:
            miss.append({'kind': '화면 파일', 'item': f, 'why': 'plan.json pageFiles 에 있으나 파일 없음'})
    got, bad = fe.walk(pages)
    for f, spec, n in bad:
        miss.append({'kind': 'import', 'item': f'{n} ({spec})', 'why': f'{f} 에서 가져오나 선언을 찾지 못함'})
    nm = lambda r: ', '.join(k + (f' L{v}' if v else '') for k, v in r['names'].items())
    d1 = {f: r for f, r in got.items() if r['depth'] == 1}; d2 = {f: r for f, r in got.items() if r['depth'] > 1}
    md.append('화면이 바로 가져오는 파일')
    md += [f'- {fe.rel(f)}: {nm(r)}' for f, r in sorted(d1.items())]
    md.append('\n공통 파일이 다시 가져오는 파일(괄호는 거친 횟수)')
    md += [f'- {fe.rel(f)} ({r["depth"]}): {nm(r)}' for f, r in sorted(d2.items(), key=lambda x: (x[1]['depth'], x[0]))]
    tests = [fe.rel(t) for f in got for t in [re.sub(r'(\.tsx?)$', r'.test\1', f)] if t != f and os.path.isfile(t)]
    if tests:
        md.append('\n공통 파일의 시험 파일: ' + ', '.join(sorted(tests)))
    # 화면을 여는 곳
    opens = []; fts = sorted({m.group(1) for f in plan['pageFiles'] for m in [re.match(r'(nscm-fe/features/[^/]+)/', f)] if m})
    for ft in fts:
        opens += [x for x in (ft + '/src/index.ts',) if exists(x)]
    for g in ('nscm-fe/apps/web/src/mdi', 'nscm-fe/apps/web/src/core'):
        if os.path.isdir(P(g)):
            opens += [f'{g}/{f}' for f in sorted(os.listdir(P(g))) if f.endswith(('.ts', '.tsx', '.scss'))]
    md.append('\n화면을 여는 파일: ' + (', '.join(opens) or '없음'))
    # 사내 메뉴 경로의 폴더가 plan 의 화면 폴더와 다를 때
    tail = (plan.get('route') or '').rstrip('/').split('/')[-1]; alt = []
    for ft in fts if tail else []:
        dd = P(ft, 'src', 'pages', tail)
        if os.path.isdir(dd) and not any(f'/pages/{tail}/' in f for f in plan['pageFiles']):
            for b, _ds, fs in os.walk(dd):
                alt += [fe.rel(os.path.join(b, f)) for f in sorted(fs)]
    if alt:
        md.append(f'\n사내 메뉴 경로 {plan["route"]} 의 폴더 파일(plan.json pageFiles 와 다른 폴더): ' + ', '.join(alt))
    elif tail and not any(f'/pages/{tail}/' in f for f in plan['pageFiles']):
        miss.append({'kind': '메뉴 경로 폴더', 'item': plan['route'], 'why': '화면 영역의 pages 에 같은 이름의 폴더 없음'})
    # 같은 영역의 공통 컴포넌트 중 화면이 가져오지 않는 것
    rest = []
    for ft in fts:
        for b, _ds, fs in os.walk(P(ft, 'src', 'components')):
            rest += [x for x in (os.path.normpath(os.path.join(b, f)) for f in sorted(fs)) if x.endswith(('.ts', '.tsx')) and x not in got and not TEST_RX.search(x)]
    if rest:
        md.append(f'\n같은 영역 공통 컴포넌트 중 화면이 가져오지 않는 파일 {len(rest)}개: ' + ', '.join(fe.rel(f) for f in rest))
    # 소스 주석과 문자열에 나온 다른 파일 이름
    known = {os.path.basename(f) for f in got} | {os.path.basename(f) for f in pages}; men = {}
    for f in pages + list(d1):
        if f.endswith(('.ts', '.tsx')):
            for x in MENTION_RX.findall(fe.text(f)):
                if os.path.basename(x) not in known:
                    men.setdefault(x, fe.rel(f))
    allcs = {}
    for r in U.rcsv(P('Doc', 'asisfacts', 'files.csv')):
        p = (r.get('file') or '').replace('\\', '/'); allcs.setdefault(p.split('/')[-1], []).append(p)
    mres = {}
    for x, f in sorted(men.items()):
        b = os.path.basename(x)
        hit = ['GSCM/' + p for p in allcs.get(b, []) if exists('GSCM/' + p)] if b.endswith('.cs') else [fe.rel(p) for p in fe.by_name(b)]
        if '/' in x and not b.endswith('.cs'):
            hit = [p for p in hit if p.endswith('/' + x.lstrip('./'))] or hit
        if hit:
            mres[x] = hit
        else:
            miss.append({'kind': '주석에 나온 파일', 'item': x, 'why': f'{f} 에 적혀 있으나 파일 없음'})
    if mres:
        md.append('\n소스 주석에 나온 다른 파일')
        md += [f'- {k}: {", ".join(v[:4])}' for k, v in mres.items()]
    md.append('')
    ix['common'] = {'files': {fe.rel(f): {'depth': r['depth'], 'names': r['names'], 'from': r['from'][:5]} for f, r in got.items()}, 'tests': tests, 'opens': opens, 'routeFolder': alt, 'unused': [fe.rel(f) for f in rest], 'mentions': mres}
    return fe, pages, got


def messages(d, items, tob, texts, md, ix, miss):
    md.append('## 4. 메시지 문구\n')
    mt = U.msg_text(); src = {}

    def put(c, w):
        v = src.setdefault(c, [])
        if w not in v:
            v.append(w)
    for x in items + tob:
        for c in MSG_RX.findall(x['key'] + ' ' + x['name'] + ' ' + x['detail']):
            put(c, x['id'])
    for w, t in texts:
        for c in MSG_RX.findall(t):
            put(c, w)
    res = {}
    for c in sorted(src):
        w = ', '.join(src[c][:4]) + (f' 외 {len(src[c]) - 4}곳' if len(src[c]) > 4 else '')
        if c in mt:
            ko, en = (re.sub(r'\s+', ' ', mt[c].get(k) or '') for k in ('KO', 'EN')); res[c] = {'KO': ko, 'EN': en, 'where': src[c]}
            md.append(f'- {c} | {ko} | {en} | {w}')
        else:
            miss.append({'kind': '메시지', 'item': c, 'why': f'사내 메시지 마스터에 없음. 나온 곳 {w}'})
    md.append(''); ix['messages'] = res


def combos(asis, items, grid, fe, pages, got, md, ix, miss):
    md.append('## 5. 콤보 쿼리\n')
    q = {}
    for r in U.db('combo_sql.csv'):
        q[r['sql_id']] = r
    up = {k.upper(): k for k in q}; use = {}
    for f in pages + [x for x, r in got.items() if r['depth'] == 1 and '/features/' in fe.rel(x)]:
        if f.endswith(('.ts', '.tsx')):
            for s in re.findall(r"""['"`]([A-Za-z_][\w]*)['"`]""", fe.code(f)):
                if s in q:
                    use.setdefault(s, []).append(os.path.basename(f))
    codes = {}
    for x in items:
        for c in re.findall(r'\[code=([\w]+)\]', x['key']):
            codes.setdefault(c, x['id'])
    for r in U.rcsv(P('Doc', 'asisfacts', 'screens', asis, 'combo_src.csv')) if asis else []:
        if re.fullmatch(r'\w+', r.get('code') or ''):
            codes.setdefault(r['code'], f'AS-IS 콤보 {r.get("target")}')
    for c, w in codes.items():
        if c.upper() in up:
            use.setdefault(up[c.upper()], []).append(w)
        else:
            miss.append({'kind': '콤보', 'item': c, 'why': f'{w}. 사내 콤보 쿼리(combo_sql.csv)에 같은 이름 없음'})
    for s, w in use.items():
        r = q[s]; md.append(f'- {s} (사용 {r.get("use_yn") or "-"}, 나온 곳 {", ".join(dict.fromkeys(w))}): ' + cut(re.sub(r'\s+', ' ', r.get('sql_dtl_ctn') or '').strip(), 1500))
    cb = [f'{r["sheet_name"]}.{r["column_name"]}' for r in grid if 'Combo' in (r.get('cell_control_object_type_code') or '')]
    if cb:
        miss.append({'kind': '콤보', 'item': '컬럼 메타 콤보 ' + ', '.join(cb), 'why': '컬럼별 콤보 이름이 sheet_columns.csv 에 없음'})
    md.append(''); ix['combos'] = {k: {'where': list(dict.fromkeys(v)), 'sql': q[k].get('sql_dtl_ctn') or ''} for k, v in use.items()}


def flow_lines(sid, asis, plan, md, ix, miss):
    md.append('## 6. 업무 흐름 자료에서 화면이 나온 곳\n')
    ids = [x for x in dict.fromkeys([sid, asis]) if x]; rx = re.compile('(?<![A-Za-z0-9])(' + '|'.join(map(re.escape, ids)) + r')(?!\d)'); res = {}
    f = 'Doc/화면분석서/DM_분석_마인드맵.html'; t = U.read_text(P(f)) if exists(f) else ''
    out_, end = [], -1
    for m in rx.finditer(t):  # 한 줄이 20만 자라 앞뒤 글자로 자름
        a, b = max(0, m.start() - 200), min(len(t), m.end() + 400)
        if a <= end:
            out_[-1][1] = b
        else:
            out_.append([a, b])
        end = b
    out_ = [re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t[a:b])).strip() for a, b in out_]
    res[f] = out_; md.append(f'{f} {len(out_)}곳')
    md += ['- ' + cut(x, 1500) for x in out_[:20]]
    if len(out_) > 20:
        md.append(f'- 나머지 {len(out_) - 20}곳은 index.json flow')
    if not out_:
        miss.append({'kind': '업무 흐름', 'item': f, 'why': '파일 없음' if not exists(f) else f'{", ".join(ids)} 이(가) 나오지 않음'})
    pd = '_analysis/_phase3'; n = 0
    for b in sorted(os.listdir(P(pd))) if os.path.isdir(P(pd)) else []:
        if b.endswith('.md'):
            L = [(i, x) for i, x in enumerate(U.read_text(P(pd, b)).split('\n'), 1) if rx.search(x)]
            if L:
                n += len(L); res[f'{pd}/{b}'] = [[i, x.strip()] for i, x in L]; md.append(f'\n{pd}/{b} {len(L)}줄')
                md += [f'- L{i} {cut(x.strip(), 400)}' for i, x in L[:30]]
                if len(L) > 30:
                    md.append(f'- 나머지 {len(L) - 30}줄은 index.json flow')
    if not n:
        miss.append({'kind': '업무 흐름', 'item': pd, 'why': f'{", ".join(ids)} 이(가) 나온 줄 없음(.md 만 봄, .docx 와 .xlsx 는 보지 않음)'})
    md.append(''); ix['flow'] = res


def check_values(plan, items, md):
    md.append('## 7. 분석 내용 검사 조건(ui_design.py check)\n')
    md.append(f'- changes category: {" / ".join(U.CCATS)}')
    md.append(f'- changes status: {" / ".join(U.STATUS)}. 동일, 방식 변경은 tobe 와 src 필수. 동일이 아니면 note 필수')
    md.append(f'- rules axis: {" / ".join(U.AXES)}')
    md.append(f'- overview 3~6줄, flow 에 here=true 1개, AS-IS 항목 {len(items)}건을 ids 로 1번씩' + (f', changes {int(len(items) * 0.7)}건 이하' if len(items) >= 20 else ''))
    md.append('- sps = wiring.csv proc, calls.csv callee 값 전부. tables = write, read 테이블 전부')
    md.append('- 칸 길이(자): ' + ', '.join(f'{k} {v}' for k, v in U.MAXLEN.items()) + ', 그 밖 160')
    md.append('- 쓰지 않는 말: ' + ', '.join(f'{a}({b})' for a, b in U.AI_WORDS))
    md.append(f'- 소스 함수 이름, 줄 번호 금지: {U.CAMEL_FN.pattern} / {U.LINE_REF.pattern}')
    md.append('- 18자 이상 같은 문장 3번 이상 금지\n')


def build(sid):
    d = U.wdir(sid); od = os.path.join(d, 'facts', 'lookup'); t0 = time.time()
    for n in ('lookup.md', 'index.json'):
        f = os.path.join(od, n)
        if os.path.exists(f):
            os.remove(f)
    plan, asis = load_inputs(sid, d)
    F = lambda n: U.rcsv(os.path.join(d, 'facts', n))
    items, tob, grid = F('asis_items.csv'), F('tobe_items.csv'), F('grid.csv'); md, ix, miss = [], {'id': sid, 'asisId': asis}, []
    cs = gscm(asis, items, md, ix, miss)
    ap = asis_procs(asis, plan, d, items, md, ix, miss)
    fe, pages, got = common(sid, plan, md, ix, miss)
    tx = [(os.path.basename(f), fe.text(f)) for f in pages + [x for x in got if x.endswith(('.ts', '.tsx'))]]
    for f in plan.get('procFiles') or []:
        if not exists(f) and not os.path.isfile(os.path.join(d, 'facts', 'procs', os.path.basename(f))):
            miss.append({'kind': 'TO-BE 프로시저', 'item': f, 'why': '파일 없음'}); continue
        tx.append((os.path.basename(f), U.read_text(P(f)) or U.read_text(os.path.join(d, 'facts', 'procs', os.path.basename(f)))))
    tx += [(os.path.basename(f), U.read_text(P(f))) for f in ap] + [(os.path.basename(f), U.read_text(P('GSCM', f))) for f in cs]
    messages(d, items, tob, tx, md, ix, miss)
    combos(asis, items, grid, fe, pages, got, md, ix, miss)
    flow_lines(sid, asis, plan, md, ix, miss)
    check_values(plan, items, md)
    uniq = list({(x['kind'], x['item']): x for x in miss}.values())
    head = [f'# {sid} {plan.get("name") or ""} 자료 찾기', '', f'plan.json {plan.get("at") or "-"} 기준. AS-IS {asis or "없음"}. 찾지 못함 {len(uniq)}건', '']
    md.append(f'## 8. 찾지 못함 {len(uniq)}건\n'); md += [f'- {x["kind"]} | {x["item"]} | {x["why"]}' for x in uniq] or ['- 없음']
    ix['notFound'] = uniq; ix['notFoundCount'] = len(uniq); ix['plan_fp'] = plan.get('fp'); ix['sec'] = round(time.time() - t0, 1)
    ix['counts'] = {'gscm': len(cs), 'asisProcs': len(ap), 'common': len(got), 'messages': len(ix['messages']), 'combos': len(ix['combos'])}
    os.makedirs(od, exist_ok=True)
    for n, body in (('index.json', json.dumps(ix, ensure_ascii=False, indent=1)), ('lookup.md', '\n'.join(head + md) + '\n')):
        f = os.path.join(od, n)
        with open(f + '.tmp', 'w', encoding='utf-8', newline='\n') as fh:
            fh.write(body)
        os.replace(f + '.tmp', f)
    U.out(f'== {sid} 자료 찾기: GSCM {len(cs)}, AS-IS 프로시저 {len(ap)}, 공통 파일 {len(got)}, 메시지 {len(ix["messages"])}, 콤보 {len(ix["combos"])}, 찾지 못함 {len(uniq)}건, {ix["sec"]}초 → {U.rel(od)}')


def main(argv):
    ids = [x.upper() for a in argv for x in re.split(r'[\s,]+', a) if x]
    if not ids:
        U.out('[FAIL] 화면 ID 없음. 사용: ui_design_lookup.py <화면ID>'); return 1
    rc = 0
    for s in ids:
        if not U.ID_RX.match(s):
            U.out(f'[FAIL] 화면 ID 형식 아님: {s}'); rc = 1; continue
        try:
            build(s)
        except NoInput as e:
            U.out(f'[FAIL] {s} 자료 찾기 입력 없음: {e}'); rc = 1
        except Exception as e:  # 선택 단계라 실패해도 체인은 이어짐. 원인 줄을 남김
            import traceback
            U.out(f'[FAIL] {s} 자료 찾기 오류: {type(e).__name__} {e}'); U.out(traceback.format_exc()[-1500:]); rc = 1
    return rc


# ───────────────────────── 자기 시험 ─────────────────────────
def selftest():
    ok = True

    def chk(n, c, x=''):
        nonlocal ok
        U.out('PASS' if c else 'FAIL', n, x if not c else ''); ok = ok and bool(c)
    tmp = tempfile.mkdtemp(prefix='udlookup_'); oroot, oenv = U.ROOT, os.environ.get('UIDESIGN_DIR')
    otools = U.TOOLS; U.TOOLS = os.path.join(tmp, 'tools')  # 2026-12-03 VMO 20261202234728_SELF_2: 도구 폴더도 임시 폴더로(종전 U.ROOT/tools 와 같음)
    wd = os.path.join(tmp, 'work'); U.ROOT = tmp; os.environ['UIDESIGN_DIR'] = wd

    def W(rel, s):
        f = os.path.join(tmp, rel); os.makedirs(os.path.dirname(f), exist_ok=True)
        with open(f, 'w', encoding='utf-8', newline='\n') as fh:
            fh.write(s)

    def go(*a):
        b = io.StringIO()
        with contextlib.redirect_stdout(b):
            rc = main(list(a))
        return rc, b.getvalue()
    try:
        S = 'DMF9001'; L = f'work/{S}/facts/lookup/'
        lk = lambda n: os.path.join(tmp, L, n)
        rc, o = go(S); chk('입력 없음 = 종료코드 1과 이유', rc == 1 and 'plan.json 없음' in o and 'msg_master.csv' in o, o)
        chk('화면 ID 없음, 형식 아님 = 종료코드 1', go()[0] == 1 and go('../X')[0] == 1)
        pg = 'nscm-fe/features/master/src/pages/foo/'
        W('nscm-fe/packages/shared/package.json', json.dumps({'name': '@shared', 'exports': {'./components': './src/components/index.ts', './*': './src/lib/*.ts'}}))
        W('nscm-fe/packages/shared/src/components/index.ts', "export * from './grid/index';\nexport { Old as Btn } from './Btn';\n")
        W('nscm-fe/packages/shared/src/components/grid/index.ts', "export * from './DataGrid';\n")
        W('nscm-fe/packages/shared/src/components/grid/DataGrid.tsx', "// 주석\nimport { util } from './util';\nexport const DataGrid = () => t('MSG00777');\n")
        W('nscm-fe/packages/shared/src/components/grid/util.ts', "export function util() { return 1; }\n")
        W('nscm-fe/packages/shared/src/components/Btn.tsx', "const Old = 1;\nexport { Old };\n")
        W('nscm-fe/packages/shared/src/lib/mui.ts', "export * from '@mui/material';\n")
        W(pg + 'Foo.tsx', "import {\n  DataGrid,\n  Btn as B,\n  Nope,\n} from '@shared/components';\nimport { Grid } from '@shared/mui';\nimport React from 'react';\n// import { Dead } from './dead';\nimport { useFoo } from './useFoo';\nimport st from './Foo.module.scss';\nimport { IcA } from '@shared/lib-icon';\nconst c = 'DeptId'; t('MSG00001'); t('MSG09999'); // 근거 Other.cs, Ghost.cs\n")
        W(pg + 'Foo.module.scss', 'a'); W('nscm-fe/packages/shared/src/lib/lib-icon.ts', "export { default as IcA } from './a.svg?react';\n"); W('nscm-fe/packages/shared/src/lib/a.svg', 'x')
        W(pg + 'useFoo.ts', "import { x } from '../../gone';\nexport const useFoo = 1;\n")
        W('GSCM/06.UIL/Foo/DMF9001_Foo.cs', 'x MSG00002'); W('GSCM/06.UIL/Foo/DMF9001_Foo.Designer.cs', 'x'); W('GSCM/06.UIL/Pop/FooPop.cs', 'x'); W('GSCM/06.UIL/Other.cs', 'x')
        D = 'Doc/asisfacts/screens/DMF9001/'
        W(D + 'files.csv', 'variant,file\ncurrent,06.UIL\\Foo\\DMF9001_Foo.cs\ncurrent,06.UIL\\Foo\\DMF9001_Foo.Designer.cs\n')
        W(D + 'controls.csv', 'variant,file,class,name,line\ncurrent,06.UIL\\Foo\\DMF9001_Foo.Designer.cs,DMF9001_Foo,btn,12\n')
        W(D + 'events.csv', 'variant,file,class,member,line,target,event,handler,op\ncurrent,06.UIL\\Foo\\DMF9001_Foo.Designer.cs,DMF9001_Foo,InitializeComponent,40,a,b,c,+=\n')
        W(D + 'members.csv', 'variant,file,class,member,line\ncurrent,06.UIL\\Foo\\DMF9001_Foo.cs,DMF9001_Foo,FindButton,30\n')
        W(D + 'endpoints.csv', 'variant,file,class,member,line,status,sp_or_sql,objects\ncurrent,06.UIL\\Foo\\DMF9001_Foo.cs,DMF9001_Foo,FindData,40,OK,SP DMF9001_GET,EXEC:DMF9001_GET\n')
        W('Doc/asisfacts/files.csv', 'file\n06.UIL\\Pop\\FooPop.cs\n06.UIL\\Other.cs\n')
        W('Doc/asisfacts/db/modules/dbo.DMF9001_GET.sql', "x 'MSG00003' T_FOO"); W('Doc/asisfacts/db/modules/dbo.PR_SUB.sql', 'x')
        W('Doc/asisfacts/db/db_module_refs.csv', 'module,ref_kind,name\ndbo.DMF9001_GET,EXEC,PR_SUB\ndbo.DMF9001_GET,EXEC,PR_NONE\n')
        W('Doc/tobefacts/db/msg_master.csv', 'msg_id,lang_cd,msg_nm\nMSG00001,KO,저장\nMSG00001,EN,Save\nMSG00002,KO,둘\nMSG00003,KO,셋\nMSG00777,KO,공통\n')
        W('Doc/tobefacts/db/combo_sql.csv', 'sql_id,use_yn,sql_dtl_ctn\nDeptId,Y,SELECT 1 FROM DUAL\n')
        W('Doc/화면분석서/DM_분석_마인드맵.html', '<b>DMF9001 흐름</b>'); W('_analysis/_phase3/06.md', 'a\nDMF9001 줄\nDMF90011 아님\n')
        w = f'work/{S}/'
        W(w + 'plan.json', json.dumps({'id': S, 'name': 'Foo', 'asisId': S, 'fp': 'x', 'route': 'master/foo', 'pageFiles': [pg + 'Foo.tsx', pg + 'useFoo.ts'], 'procFiles': []}))
        W(w + 'facts/asis_items.csv', 'id,kind,key,name,detail,ref\nAC001,C,btn,n,버튼,DMF9001_Foo:12\nAB001,B,FindButton,n,,DMF9001_Foo.FindButton\nAS001,S,x [code=NoCombo],n,SP DMF9001_GET,DMF9001_Foo.FindData:40\nAP001,P,FooPop,FooPop,,DMF9001_Foo.FindData:40\nAP002,P,GonePop,GonePop,,Zzz.q:1\n')
        W(w + 'facts/tobe_items.csv', 'id,kind,key,name,detail,ref\n'); W(w + 'facts/calls.csv', 'proc,callee,write,read\n'); W(w + 'facts/grid.csv', 'sheet_name,column_name,cell_control_object_type_code\n')
        W(w + 'facts/wiring.csv', 'sheet,btn,proc,params,write,read,source\nfoo,SEARCH,PKG_DMF9001.P_DMF9001_01_GET,,T_FOO,,Y\nfoo,SAVE,PKG_DMF9001.P_NEW_ONLY,,,,Y\n')
        rc, o = go(S); ix = U.rj(lk('index.json'), {}) or {}; md = U.read_text(lk('lookup.md')); nf = {x['item'] for x in ix.get('notFound', [])}
        chk('정상 = 종료코드 0, 파일 2개', rc == 0 and bool(ix) and bool(md), o)
        cf = (ix.get('common') or {}).get('files', {}); b = 'nscm-fe/packages/shared/src/components/'
        chk('import 따라가기: 묶음 파일을 지나 선언 파일과 줄', (cf.get(b + 'grid/DataGrid.tsx') or {}).get('names') == {'DataGrid': 3}, str(cf))
        chk('import 따라가기: 두 번째 단계, 이름 바꿔 내보내기, 외부 라이브러리', (cf.get(b + 'grid/util.ts') or {}).get('depth') == 2 and (cf.get(b + 'Btn.tsx') or {}).get('depth') == 1 and 'nscm-fe/packages/shared/src/lib/mui.ts' in cf and not any('react' in k for k in cf), str(list(cf)))
        chk('import 따라가기: 주석 import 는 보지 않음, 없는 선언은 찾지 못함', 'Nope (@shared/components)' in nf and 'x (../../gone)' in nf and not any('dead' in x for x in nf), str(nf))
        g = (ix.get('gscm') or {}).get('items', {})
        chk('GSCM 파일과 줄', g.get('06.UIL/Foo/DMF9001_Foo.Designer.cs') == [['AC001', '12', '']] and ['AB001', '30', ''] in g.get('06.UIL/Foo/DMF9001_Foo.cs', []) and '06.UIL/Pop/FooPop.cs' in g, str(g))
        chk('줄 번호가 Designer 와 겹쳐도 함수가 있는 파일로 찾음', ['AS001', '40', ''] in g.get('06.UIL/Foo/DMF9001_Foo.cs', []), str(g))
        chk('스타일, 그림 파일까지 따라감', any(k.endswith('/Foo.module.scss') for k in cf) and 'nscm-fe/packages/shared/src/lib/a.svg' in cf and not any('scss' in x or 'IcA' in x for x in nf), str(list(cf)))
        ap = (ix.get('asisProcs') or {}).get('files', [])
        chk('AS-IS 프로시저와 안에서 부르는 것', [os.path.basename(x) for x in ap] == ['dbo.DMF9001_GET.sql', 'dbo.PR_SUB.sql'] and 'PR_NONE' in nf and 'TO-BE PKG_DMF9001.P_NEW_ONLY' in nf and len(ix['asisProcs']['byTable']['T_FOO']) == 1, str(ap) + str(nf))
        chk('메시지 문구(화면, 공통, GSCM, 프로시저)', all(k in ix['messages'] for k in ('MSG00001', 'MSG00002', 'MSG00003', 'MSG00777')) and 'MSG00001 | 저장 | Save' in md and 'MSG09999' in nf, str(list(ix.get('messages', {}))))
        chk('콤보 쿼리 본문, 없는 콤보', 'SELECT 1 FROM DUAL' in md and 'NoCombo' in nf)
        chk('주석에 나온 파일', 'Other.cs' in ix['common']['mentions'] and 'Ghost.cs' in nf)
        chk('업무 흐름 줄, 검사 조건 값', 'L2 DMF9001 줄' in md and 'DMF90011' not in md and U.CCATS[0] in md)
        ex = {'Nope (@shared/components)', 'x (../../gone)', 'GonePop', 'PR_NONE', 'MSG09999', 'NoCombo', 'Ghost.cs', 'TO-BE PKG_DMF9001.P_NEW_ONLY', 'AP002 GonePop', 'AP002 Zzz.q:1'} - {'GonePop'}
        chk('찾지 못함 건수 = 목록 수 = 본문 건수', nf == ex and ix['notFoundCount'] == len(ex) and f'찾지 못함 {len(ex)}건' in md, str(nf ^ ex))
        fx = os.path.join(tmp, w, 'facts')
        chk('facts 바로 아래 csv 미생성', sorted(x for x in os.listdir(fx) if os.path.isfile(os.path.join(fx, x))) == sorted(['asis_items.csv', 'tobe_items.csv', 'calls.csv', 'grid.csv', 'wiring.csv']) and sorted(os.listdir(os.path.join(fx, 'lookup'))) == ['index.json', 'lookup.md'])
        os.remove(os.path.join(tmp, w, 'plan.json')); rc, o = go(S)
        chk('시작 때 지난 결과 지움(실패하면 옛 결과 없음)', rc == 1 and not os.path.exists(lk('lookup.md')) and not os.path.exists(lk('index.json')), o)
    finally:
        U.ROOT = oroot; U.TOOLS = otools
        if oenv is None:
            os.environ.pop('UIDESIGN_DIR', None)
        else:
            os.environ['UIDESIGN_DIR'] = oenv
        shutil.rmtree(tmp, ignore_errors=True)
    U.out('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(selftest() if '--selftest' in sys.argv[1:] else main(sys.argv[1:]))
