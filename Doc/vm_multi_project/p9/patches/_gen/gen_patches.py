# -*- coding: utf-8 -*-
"""P9 참조 바꿈 패치 묶음 생성기(개선안 20261209103403_SELF).

입력 = Doc/vm_multi_project/p9/refs.csv, refs_config.csv, move_list.csv, 저장소 원문(읽기만).
       patches/manual/<묶음>/*.diff(손으로 넣은 절. 생성 절 뒤에 붙이고 같은 파일은 수동 절 우선).
출력 = Doc/vm_multi_project/p9/patches/<묶음>.diff, index.csv(수동 절 파일의 수동 행은 수동 절로 표시).
       --out <폴더> = 출력 자리를 그 폴더로 바꿈(diff, index.csv, virtual_miss.txt). 없으면 종전 자리.
저장소 파일은 고치지 않음. diff 는 P9 리허설 사본에서 git apply 로 적용함.

판정(줄마다)
- 경로 식을 해석해 저장소 기준 위치와 기준점(파일 위치, 프로젝트 루트 변수, 도구 루트 변수)을 구함.
- VibeCore 이동 뒤 가리키는 곳이 달라지는 식만 바꿈.
  파일 위치 기준 + 파일 이동 + 대상 CORE   = 그대로(같이 옮겨 상대 위치 같음)
  파일 위치 기준 + 파일 이동 + 대상 프로젝트 = project_root() 기준으로 바꿈
  파일 위치 기준 + 파일 남음 + 대상 CORE   = tools_root() 기준으로 바꿈
  프로젝트 루트 기준 + 대상 CORE           = tools_root() 기준으로 바꿈
  대상 tools/packs                          = 수동(이동 뒤 packs/ 로 옮겨짐, packsDirOf 사용 필요)
- 대체값(refs '프로젝트 루트(종전 대체값)') = 파일 이동이면 raise 로 바꿈.
- 해석 못 한 식, 여러 줄 식, cmd·ps1 = 수동. 설정값(json) = 파일별 판정(JSON_DECIDE, 남는 파일 = 그대로, 읽는 쪽 수정이 먼저인 파일 = 보류).
- diff 절은 move_list 구분 '이동' 파일만 만듦(개선안 20261209131027_SELF). 바꿀 줄이 있어도
  구분 제외(_scratch 등) = 그대로, 남김·목록 없음 = 수동. p9_move.py 는 이동 행만 옮김.
"""
import csv, os, re, sys, difflib, collections, json

HERE = os.path.dirname(os.path.abspath(__file__))
P9 = os.path.dirname(os.path.dirname(HERE))           # Doc/vm_multi_project/p9
REPO = os.path.abspath(os.path.join(P9, '..', '..', '..'))
OUT = os.path.dirname(HERE)                            # patches/
MANUAL = os.path.join(OUT, 'manual')                   # patches/manual/<묶음>/*.diff

def rcsv(name):
    with open(os.path.join(P9, name), encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

REFS = rcsv('refs.csv')
MOVE = {x['현재 경로']: x['구분'] for x in rcsv('move_list.csv')}
MOVE_DIRS = collections.defaultdict(collections.Counter)
for p, k in MOVE.items():
    parts = p.split('/')
    for i in range(1, len(parts)):
        MOVE_DIRS['/'.join(parts[:i])][k] += 1

def file_move(rel):
    """파일 이동 구분. 목록 없음이면 가장 가까운 상위 폴더에 이동 파일이 있으면 이동."""
    if rel in MOVE:
        return MOVE[rel], ''
    d = rel.rsplit('/', 1)[0]
    while d:
        c = MOVE_DIRS.get(d)
        if c and c['이동']:
            return '이동', '목록 없음, 상위 폴더 %s 이동 %d건 기준' % (d, c['이동'])
        if '/' not in d:
            break
        d = d.rsplit('/', 1)[0]
    return '제외', '목록 없음, 상위 폴더 이동 파일 없음'

def drop_unmoved(rel, line_res):
    """이동 행이 아닌 파일의 '변경' 판정을 바꿈. 바꿨으면 True(diff 절을 만들지 않음)."""
    k = MOVE.get(rel)
    if k == '이동': return False
    act = '그대로' if k == '제외' else '수동'
    for ln, (a, why) in list(line_res.items()):
        if a == '변경':
            line_res[ln] = (act, '이동하지 않는 파일(move_list %s)이라 diff 에 넣지 않음. 바꿀 사유였던 것: %s' % ('구분 ' + k if k else '목록 없음', why))
    return True

def target_kind(rel):
    """저장소 기준 경로 → core | project | packs."""
    if rel == '' or not (rel == 'tools' or rel.startswith('tools/')):
        return 'project'
    if rel == 'tools':
        return 'core'
    if rel == 'tools/packs' or rel.startswith('tools/packs/'):
        return 'packs'
    if rel in MOVE:
        return 'core' if MOVE[rel] == '이동' else 'project'
    c = MOVE_DIRS.get(rel)
    if c:
        return 'core' if c['이동'] else 'project'
    # 없는 파일(생성될 출력 등) = 가장 가까운 상위 폴더 기준
    d = rel
    while '/' in d:
        d = d.rsplit('/', 1)[0]
        c = MOVE_DIRS.get(d)
        if c:
            return 'core' if c['이동'] else 'project'
    return 'project'

# ---------------------------------------------------------------- 가림(문자열·주석)
def mask(line, lang):
    """문자열 안과 주석을 '\\0' 으로 가린 줄. 따옴표 자리는 남김."""
    out = list(line); i = 0; n = len(line)
    while i < n:
        ch = line[i]
        if lang == 'py' and ch == '#':
            for j in range(i, n): out[j] = '\0'
            break
        if lang == 'js' and line.startswith('//', i):
            for j in range(i, n): out[j] = '\0'
            break
        if lang == 'js' and line.startswith('/*', i):
            e = line.find('*/', i + 2); e = n if e < 0 else e + 2
            for j in range(i, e): out[j] = '\0'
            i = e; continue
        if ch in '\'"`':
            q = ch
            if lang == 'py' and line.startswith(q * 3, i):
                e = line.find(q * 3, i + 3)
                e = n if e < 0 else e + 3
                for j in range(i + 3, max(i + 3, e - 3)): out[j] = '\0'
                i = e; continue
            j = i + 1
            while j < n and line[j] != q:
                if line[j] == '\\': j += 1
                j += 1
            for k in range(i + 1, min(j, n)): out[k] = '\0'
            i = j + 1; continue
        i += 1
    return ''.join(out)

# ---------------------------------------------------------------- 식 해석
def split_args(s):
    """'a, b(c, d), e' → 최상위 쉼표로 나눈 (시작, 끝) 목록."""
    res = []; depth = 0; st = 0
    for i, ch in enumerate(s):
        if ch in '([{': depth += 1
        elif ch in ')]}': depth -= 1
        elif ch == ',' and depth == 0:
            res.append((st, i)); st = i + 1
    res.append((st, len(s)))
    return res

def close_paren(m, start):
    """m[start] == '(' 의 짝 위치."""
    depth = 0
    for i in range(start, len(m)):
        if m[i] == '(': depth += 1
        elif m[i] == ')':
            depth -= 1
            if depth == 0: return i
    return -1

LIT = re.compile(r'''^\s*[rRbuU]?(['"])(.*)\1\s*$''', re.S)

class Ev:
    """파일 1개 안 식 해석기. 값 = (기준, 저장소 기준 경로) 기준 = file | proj | tools."""
    def __init__(self, rel, text, lang, fmove='이동'):
        self.rel = rel; self.lang = lang; self.fmove = fmove
        self.virtual = []   # (변수, 정의 줄 번호) = 바뀔 정의로 보고 해석한 변수
        self.lines = text.splitlines()
        self.defs = {}; self.lams = {}; self.defline = {}
        self._scan_defs()
        self.alias = {'proj': set(), 'tools': set()}
        for a, k in (('project_root', 'proj'), ('tools_root', 'tools'), ('projectRoot', 'proj'), ('toolsRoot', 'tools')):
            for mm in re.finditer(r'\b%s\s+as\s+(\w+)' % a, text):
                self.alias[k].add(mm.group(1))
            for mm in re.finditer(r'\b%s\s*:\s*(\w+)' % a, text):   # JS 구조 분해 별칭
                self.alias[k].add(mm.group(1))

    def _scan_defs(self):
        if self.lang == 'py':
            rx = re.compile(r'^\s*(?:try:\s*)?(?:except\s+\w*\s*(?:as\s+\w+)?:\s*)?([A-Za-z_]\w*)\s*=\s*(.+)$')
        else:
            rx = re.compile(r'^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(.+?);?\s*$')
        for no, ln in enumerate(self.lines, 1):
            for stmt in (ln.split(';') if self.lang == 'py' else [ln]):
                m = rx.match(stmt)
                if not m: continue
                name, rhs = m.group(1), m.group(2).strip()
                if self.lang == 'py':
                    lm = re.match(r'lambda\s+\*(\w+)\s*:\s*os\.path\.join\(\s*(\w+)\s*,\s*\*\1\s*\)$', rhs)
                    if lm:
                        self.lams[name] = lm.group(2); continue
                self.defs.setdefault(name, []).append(rhs); self.defline.setdefault(name, []).append(no)

    def var(self, name, seen):
        if name in seen: return None
        seen = seen | {name}
        cand = self.defs.get(name) or []
        # vibe_ctx 호출이 있는 정의 먼저
        for rhs in cand:
            if re.search(r'\bproject_root\(\)|\.projectRoot\(\)', rhs): return ('proj', '')
            if re.search(r'\btools_root\(\)|\.toolsRoot\(\)', rhs): return ('tools', 'tools')
            am = re.match(r'^(\w+)\(\)', rhs.strip())
            if am and am.group(1) in self.alias['proj']: return ('proj', '')
            if am and am.group(1) in self.alias['tools']: return ('tools', 'tools')
        vals = set()
        for k, rhs in enumerate(cand):
            v = self.ev(rhs, seen)
            if v is None: return None
            if v[0] == 'file':
                kind, _ = decide(v, self.fmove)
                if kind in ('proj', 'tools'):
                    self.virtual.append((name, self.defline[name][k]))
                    v = (kind, v[1])
            vals.add(v)
        return vals.pop() if len(vals) == 1 else None

    def ev(self, s, seen=frozenset()):
        s = s.strip().replace('_vc_os.path.', 'os.path.')
        if re.match(r'^[\w.]*(?:project_root|projectRoot)\(\)$', s): return ('proj', '')
        if re.match(r'^[\w.]*(?:tools_root|toolsRoot)\(\)$', s): return ('tools', 'tools')
        am = re.match(r'^(\w+)\(\)$', s)
        if am and am.group(1) in self.alias['proj']: return ('proj', '')
        if am and am.group(1) in self.alias['tools']: return ('tools', 'tools')
        m = LIT.match(s)
        if m: return ('lit', m.group(2))
        if s in ('__file__',):
            return ('file', self.rel)
        if s == '__dirname':
            return ('file', self.rel.rsplit('/', 1)[0])
        if re.match(r'^[A-Za-z_$][\w$]*$', s):
            if s in ('ROOT',) and not self.defs.get(s): return None
            return self.var(s, seen)
        m = re.match(r'^(os\.path\.(abspath|normpath|realpath|dirname|join)|path\.(join|resolve|dirname)|(\w+))\(', s)
        if not m or not s.endswith(')'): return None
        if close_paren(s, m.end() - 1) != len(s) - 1: return None
        fn = m.group(1); inner = s[m.end():-1]
        args = [inner[a:b] for a, b in split_args(inner)] if inner.strip() else []
        if fn in ('os.path.abspath', 'os.path.normpath', 'os.path.realpath'):
            return self.ev(args[0], seen) if len(args) == 1 else None
        if fn in ('os.path.dirname', 'path.dirname'):
            if len(args) != 1: return None
            v = self.ev(args[0], seen)
            if not v or v[0] == 'lit': return None
            return up(v, 1)
        if fn in ('os.path.join', 'path.join', 'path.resolve') or fn in self.lams:
            if fn in self.lams:
                args = [self.lams[fn]] + args
            if not args: return None
            base = self.ev(args[0], seen)
            if not base or base[0] == 'lit': return None
            cur = base
            for a in args[1:]:
                v = self.ev(a, seen)
                if not v or v[0] != 'lit': return None
                cur = join(cur, v[1])
                if cur is None: return None
            return cur
        return None

def up(v, n):
    kind, p = v
    parts = [x for x in p.split('/') if x]
    if len(parts) < n: return None
    return (kind, '/'.join(parts[:len(parts) - n]))

def join(v, lit):
    if re.match(r'^[A-Za-z]:|^/', lit): return None
    kind, p = v
    parts = [x for x in p.split('/') if x]
    for seg in re.split(r'[\\/]', lit):
        if seg in ('', '.'): continue
        if seg == '..':
            if not parts: return None
            parts.pop()
        else:
            parts.append(seg)
    return (kind, '/'.join(parts))

# ---------------------------------------------------------------- 바꿀 식 만들기
def rel_to(rel_file, target_dir):
    d = os.path.dirname(rel_file)
    if d == 'tools/packs' or d.startswith('tools/packs/'):
        d = d[len('tools/'):]          # 이동 뒤 위치 = VibeCore/packs/...(move_list)
    r = os.path.relpath(target_dir, d).replace('\\', '/')
    return [x for x in r.split('/') if x and x != '.']

def py_root_expr(rel_file, fn):
    segs = rel_to(rel_file, 'tools/Harness')
    a = ', '.join(repr(x) for x in segs)
    j = "__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__))%s)" % ((', ' + a) if a else '')
    return ("(lambda _h: (_h in __import__('sys').path or __import__('sys').path.append(_h), "
            "__import__('vibe_ctx').%s())[1])(%s)" % (fn, j))

def js_root_expr(rel_file, fn, has_path):
    segs = rel_to(rel_file, 'tools/VibeManager') + ['vibe-ctx.js']
    p = 'path' if has_path else "require('path')"
    return "require(%s.join(__dirname, %s)).%s()" % (p, ', '.join(repr(x) for x in segs), fn)

def build(lang, rel_file, text, kind, rest_parts, ctx_has_os, has_path):
    """kind = proj | tools. rest_parts = 기준 아래 경로 조각."""
    if lang == 'py':
        base = py_root_expr(rel_file, 'project_root' if kind == 'proj' else 'tools_root')
        if not rest_parts:
            return base
        osn = 'os' if ctx_has_os else "__import__('os')"
        return '%s.path.join(%s, %s)' % (osn, base, ', '.join(repr(x) for x in rest_parts))
    base = js_root_expr(rel_file, 'projectRoot' if kind == 'proj' else 'toolsRoot', has_path)
    if not rest_parts:
        return base
    p = 'path' if has_path else "require('path')"
    return '%s.join(%s, %s)' % (p, base, ', '.join(repr(x) for x in rest_parts))

CALL = re.compile(r'((?:_vc_)?os\.path\.(?:abspath|normpath|realpath|join|dirname)|(?<![\w.])path\.(?:join|resolve)|(?<![\w.])[A-Za-z_]\w*)\(')

def decide(v, fmove):
    """(바꿀 기준 or None, 사유)."""
    kind, why = _decide(v, fmove)
    p = v[1]
    if p and not os.path.exists(os.path.join(REPO, p)) and not any(os.path.exists(os.path.join(REPO, p + e)) for e in ('.js', '.py')):
        why += ' / 대상 경로가 저장소에 없음(종전에도 없는 경로)'
    return kind, why

CUR = {'file': ''}

def _decide(v, fmove):
    anchor, p = v
    tk = target_kind(p)
    in_packs = CUR['file'].startswith('tools/packs/')
    if in_packs and anchor == 'file' and fmove == '이동':
        if tk == 'packs':
            return None, '같은 tools/packs 아래(%s). 같이 packs/ 로 이동, 상대 위치 같음' % p
        if tk == 'core':
            return 'tools', 'packs 파일은 이동 뒤 packs/ 로 한 단계 올라가 대상(%s) 상대 위치 바뀜' % p
        return 'proj', 'packs 파일 CORE 이동, 대상(%s) 프로젝트에 남음' % (p or '프로젝트 루트')
    if tk == 'packs':
        return 'manual', '대상 %s = tools/packs. 이동 뒤 packs/ 로 옮겨짐(packsDirOf 필요)' % (p or '(루트)')
    if anchor == 'file':
        if fmove == '이동':
            if tk == 'core':
                return None, '파일, 대상(%s) 같이 CORE 이동. 상대 위치 같음' % p
            return 'proj', '파일 CORE 이동, 대상(%s) 프로젝트에 남음' % (p or '프로젝트 루트')
        if tk == 'core':
            return 'tools', '파일 프로젝트에 남음, 대상(%s) CORE 이동' % p
        return None, '파일, 대상(%s) 같이 프로젝트에 남음' % (p or '프로젝트 루트')
    if anchor == 'proj':
        if tk == 'core':
            return 'tools', '프로젝트 루트 기준인데 대상(%s) CORE 이동' % p
        return None, '프로젝트 루트 기준, 대상(%s) 프로젝트에 남음' % (p or '루트')
    if anchor == 'tools':
        if tk == 'core':
            return None, '도구 루트 기준, 대상(%s) CORE' % p
        return 'proj', '도구 루트 기준인데 대상(%s) 프로젝트에 남음' % p
    return 'manual', '기준 해석 안 됨'

def rewrite_line(ev, line, fmove, text, lang):
    """줄 1개 → (새 줄, [(판정, 사유)])."""
    m = mask(line, lang)
    ctx_has_os = bool(re.search(r'^\s*import\s+(?:[\w.]+\s*,\s*)*os\b', text, re.M))
    has_path = bool(re.search(r'''\b(?:const|let|var)\s+path\s*=\s*require\(\s*['"](?:node:)?path['"]\s*\)''', text))
    notes = []; edits = []
    i = 0
    while True:
        mm = CALL.search(m, i)
        if not mm: break
        st = mm.start(); op = mm.end() - 1
        cp = close_paren(m, op)
        if cp < 0:
            notes.append(('manual', '여러 줄 식')); break
        expr = line[st:cp + 1]
        name = mm.group(1)
        is_path_fn = name.startswith('os.path.') or name.startswith('_vc_os.path.') or name.startswith('path.') or name in ev.lams
        if lang == 'js' and name == 'require':
            a = line[op + 1:cp]; lm = LIT.match(a)
            if lm and lm.group(2).startswith('.'):
                v = join(('file', ev.rel.rsplit('/', 1)[0]), lm.group(2))
                if v is None:
                    notes.append(('manual', 'require 경로 해석 안 됨'))
                else:
                    tgt = v[1]
                    # 확장자 없는 모듈 = .js 또는 폴더
                    for cand in (tgt, tgt + '.js', tgt + '/index.js'):
                        if os.path.exists(os.path.join(REPO, cand)): tgt = cand; break
                    kind, why = decide(('file', tgt), fmove)
                    if kind == 'manual': notes.append(('manual', why))
                    elif kind:
                        rest = [x for x in tgt.split('/') if x]
                        if kind == 'tools': rest = rest[1:]
                        edits.append((op + 1, cp, build(lang, ev.rel, text, kind, rest, ctx_has_os, has_path))); notes.append(('change', 'require ' + why))
                    else: notes.append(('keep', 'require ' + why))
            i = cp + 1; continue
        v = ev.ev(expr) if is_path_fn else None
        if v and v[0] in ('file', 'proj', 'tools'):
            kind, why = decide(v, fmove)
            if kind == 'manual':
                notes.append(('manual', why))
            elif kind:
                p = v[1]
                rest = [x for x in p.split('/') if x]
                if kind == 'tools':
                    rest = rest[1:]
                new = build(lang, ev.rel, text, kind, rest, ctx_has_os, has_path)
                # dirname(...) 로 감싼 경우 = 폴더 값 그대로 유지(바꾼 식이 이미 최종 경로)
                edits.append((st, cp + 1, new)); notes.append(('change', why))
            else:
                notes.append(('keep', why))
            i = cp + 1; continue
        if is_path_fn:
            notes.append(('manual', '경로 식 해석 안 됨: ' + expr[:70]))
            i = cp + 1; continue
        i = op + 1
    # 경로 함수 없이 변수만 쓰는 곳(sys.path.insert(0, HERE) 등)
    if not notes:
        lhs = set(re.findall(r'(?:^|;)\s*([A-Za-z_]\w*)\s*=(?!=)', m))
        for name in dict.fromkeys(re.findall(r'(?<![\w.$])([A-Za-z_$][\w$]*)(?![\w$])', m)):
            if name in lhs or name not in ev.defs: continue
            v = ev.var(name, frozenset())
            if v is None:
                notes.append(('manual', '변수 %s 해석 안 됨' % name)); continue
            if v[0] == 'lit': continue
            if v[0] in ('proj', 'tools'):
                notes.append(('keep', '변수 %s = %s 값(정의 줄에서 vibe_ctx 로 구하거나 바뀜)' % (name, 'project_root' if v[0] == 'proj' else 'tools_root')))
            else:
                kind, why = decide(v, fmove)
                notes.append(('keep', '변수 %s: %s' % (name, why)) if not kind else ('manual', '변수 %s: %s. 정의 줄에서 바꿔야 함' % (name, why)))
    # 베어 변수(ROOT 등) 는 정의 줄에서 판정. 줄에 경로 식이 없을 때 변수 사용 판정
    new = line
    for st, en, rep in sorted(edits, reverse=True):
        new = new[:st] + rep + new[en:]
    return new, notes

ABS = re.compile(r'''(?P<pre>[rR]?)(?P<q>['"])(?P<p>[Cc]:(?:\\\\|\\|/)Projects(?:\\\\|\\|/)NSCM(?P<rest>(?:(?:\\\\|\\|/)[^'"\\/]+)*)(?:\\\\|\\|/)?)(?P=q)''')

def rewrite_abs(ev, line, fmove, text, lang):
    """C:\\Projects\\NSCM 로 시작하는 문자열 리터럴 전체를 식으로 바꿈."""
    m = mask(line, lang)
    ctx_has_os = bool(re.search(r'^\s*import\s+(?:[\w.]+\s*,\s*)*os\b', text, re.M))
    has_path = bool(re.search(r'''\b(?:const|let|var)\s+path\s*=\s*require\(\s*['"](?:node:)?path['"]\s*\)''', text))
    notes = []; edits = []
    for mm in ABS.finditer(line):
        st = mm.start()
        # 주석 안이면 건너뜀(가린 줄에서 따옴표 자리가 \0 이면 주석)
        if m[st + len(mm.group('pre'))] == '\0':
            continue
        rest = [x for x in re.split(r'[\\/]+', mm.group('rest')) if x]
        p = '/'.join(rest)
        tk = target_kind(p)
        if tk == 'packs':
            notes.append(('manual', '절대 경로 %s = tools/packs' % p)); continue
        kind = 'tools' if tk == 'core' else 'proj'
        r = rest[1:] if kind == 'tools' else rest
        edits.append((st, mm.end(), build(lang, ev.rel, text, kind, r, ctx_has_os, has_path)))
        notes.append(('change', '고정 경로 %s → %s' % (p or '프로젝트 루트', 'tools_root' if kind == 'tools' else 'project_root')))
    new = line
    for st, en, rep in sorted(edits, reverse=True):
        new = new[:st] + rep + new[en:]
    return new, notes

FALLBACK_MSG = "vibe_ctx project_root() 실패: VibeCore 이동 뒤 __file__ 기준 대체값은 프로젝트 루트가 아님(P9 20261209103403_SELF)"

def fallback_line(line, lang):
    """대체값 줄 → raise/throw 줄. 못 바꾸면 None."""
    if lang == 'py':
        m = re.match(r'^(\s*)except(\s+[\w.]+(?:\s+as\s+\w+)?)?\s*:\s*\S', line)
        if m:
            return '%sexcept%s: raise RuntimeError(%r)' % (m.group(1), m.group(2) or '', FALLBACK_MSG)
        m = re.match(r'^(\s*)[A-Za-z_]\w*\s*=\s*os\.path\.', line)
        if m:
            return '%sraise RuntimeError(%r)' % (m.group(1), FALLBACK_MSG)
        return None
    return None

# ---------------------------------------------------------------- 묶음
def bundle_of(rel):
    if rel.startswith('tools/VibeManager/'): return 'vibemanager'
    if rel.startswith('tools/Harness/'): return 'harness'
    if rel.startswith('tools/E2E/'): return 'e2e'
    if rel.startswith('tools/Docs/'): return 'docs'
    if rel.startswith('tools/packs/'): return 'packs'
    return 'tools_other'

def lf_lines(s):
    """LF 기준 줄(keepends). git diff, git apply 와 같은 줄 번호."""
    parts = s.split('\n')
    return [p + '\n' for p in parts[:-1]] + ([parts[-1]] if parts[-1] else [])

def read_text(rel):
    raw = open(os.path.join(REPO, rel), 'rb').read()
    bom = raw.startswith(b'\xef\xbb\xbf')
    return raw, raw[3:].decode('utf-8') if bom else raw.decode('utf-8'), bom

FIXED_ROOT_RE = re.compile(r'Projects[\\/]+NSCM', re.I)

def shell_fixed_lines(rel, ext):
    """cmd, ps1 파일에서 주석 줄(REM, ::, #, <# #>)을 뺀 실행 줄 중 Projects\\NSCM 고정 경로가 있는 줄 번호 집합.
    파일이 없으면 None(개선안 20261216105617_SELF)."""
    p = os.path.join(REPO, rel)
    if not os.path.exists(p):
        return None
    raw = open(p, 'rb').read()
    if raw.startswith(b'\xef\xbb\xbf'): raw = raw[3:]
    try: text = raw.decode('utf-8')
    except UnicodeDecodeError: text = raw.decode('cp949', errors='replace')
    hits, in_block = set(), False
    for i, line in enumerate(text.splitlines(), 1):
        s = line.strip()
        if ext == 'ps1':
            if in_block:
                if '#>' in s:
                    in_block = False
                    s = s.split('#>', 1)[1].strip()
                else:
                    continue
            while '<#' in s:
                head, tail = s.split('<#', 1)
                if '#>' in tail:
                    s = head + tail.split('#>', 1)[1]
                else:
                    s = head; in_block = True
            s = s.split('#', 1)[0].strip() if s.startswith('#') else s
        else:
            low = s.lower()
            if low.startswith('::') or low == 'rem' or low.startswith(('rem ', 'rem\t', '@rem ')):
                continue
        if s and FIXED_ROOT_RE.search(s):
            hits.add(i)
    return hits

VIRT_MISS = []

# ---------------------------------------------------------------- 수동 절(개선안 20261209150720_SELF)
BUNDLES = ('vibemanager', 'harness', 'e2e', 'docs', 'packs', 'tools_other', 'settings')
SEC_HDR = re.compile(r'^diff --git a/(\S+) b/')

def load_manual():
    """patches/manual/<묶음>/*.diff → {묶음: {파일: 절}}. 절 머리 없음, 같은 파일 절 2개, 묶음 다름 = 멈춤."""
    res = {}
    if not os.path.isdir(MANUAL): return res
    for b in sorted(os.listdir(MANUAL)):
        d = os.path.join(MANUAL, b)
        if not os.path.isdir(d): continue
        if b not in BUNDLES: raise SystemExit('수동 절 폴더 이름이 묶음이 아님: %s' % d)
        secs = {}
        for n in sorted(x for x in os.listdir(d) if x.endswith('.diff')):
            fp = os.path.join(d, n)
            with open(fp, encoding='utf-8', newline='') as f: text = f.read()
            if not SEC_HDR.match(text): raise SystemExit('수동 절 첫 줄이 diff --git 이 아님: %s' % fp)
            for sec in re.split(r'(?m)^(?=diff --git )', text):
                if not sec: continue
                m = SEC_HDR.match(sec)
                if not m: raise SystemExit('수동 절 머리 해석 안 됨: %s' % fp)
                rel = m.group(1)
                if rel in secs: raise SystemExit('수동 절 중복: %s (%s)' % (rel, fp))
                if bundle_of(rel) != b: raise SystemExit('수동 절 묶음 다름: %s 는 %s (%s)' % (rel, bundle_of(rel), fp))
                secs[rel] = sec if sec.endswith('\n') else sec + '\n'
        if secs: res[b] = secs
    return res

def merge_manual(diffs, manual):
    """생성 절 뒤에 수동 절을 붙임. 같은 파일은 수동 절만 남김. 반환 = 수동 절로 바뀐 생성 절 파일 목록."""
    replaced = []
    for b, secs in manual.items():
        keep = []
        for part in diffs.get(b, []):
            rel = SEC_HDR.match(part).group(1)
            if rel in secs: replaced.append(rel)
            else: keep.append(part)
        diffs[b] = keep + list(secs.values())
    return replaced

def mark_manual(index, manual, stat):
    """수동 절 파일의 '수동' 행 → '수동 절'(20261217032906_INC). '그대로', '변경' 행은 그대로."""
    where = {rel: b for b, secs in manual.items() for rel in secs}
    names = {}
    for b in manual:
        d = os.path.join(MANUAL, b)
        for n in sorted(x for x in os.listdir(d) if x.endswith('.diff')):
            with open(os.path.join(d, n), encoding='utf-8', newline='') as f:
                for m in re.finditer(r'(?m)^diff --git a/(\S+) b/', f.read()):
                    names.setdefault(m.group(1), 'manual/%s/%s' % (b, n))
    for r in index:
        if r['처리'] != '수동' or r['파일'] not in where: continue
        b = where[r['파일']]
        r['처리'] = '수동 절'; r['diff 파일'] = '%s.diff' % b
        r['사유'] = '%s 수동 절 / 종전: %s' % (names.get(r['파일'], 'manual/%s' % b), r['사유'])
        stat['수동'] -= 1; stat['수동 절'] += 1
    if stat['수동'] <= 0: stat.pop('수동', None)

def out_dir():
    """--out <폴더> 가 있으면 그 폴더(없으면 만듦), 없으면 patches/."""
    a = sys.argv[1:]
    if '--out' in a:
        i = a.index('--out')
        if i + 1 >= len(a): raise SystemExit('--out 뒤에 폴더 필요')
        p = os.path.abspath(a[i + 1]); os.makedirs(p, exist_ok=True); return p
    return OUT

RESOLVER_SELF = ('tools/Harness/vibe_ctx.py', 'tools/VibeManager/vibe-ctx.js')

# 설정 json 파일별 판정(2026-12-16 · 읽는 코드 확인). '남김' 파일은 main() 에서 그대로. 여기 없는 이동 파일 = 보류
_HOLD_ASIS = ('보류', '읽는 쪽 tools/AsisFacts/src/Program.cs:12 가 실행 폴더의 asisfacts.json 값을 절대 경로 그대로 씀. '
              '상대 경로로 바꾸려면 Program.cs 가 프로젝트 루트 기준으로 풀어야 함. 읽는 쪽 수정 선행')
JSON_DECIDE = {
    'tools/AsisFacts/_bin/asisfacts.json': _HOLD_ASIS,
    'tools/AsisFacts/_bin_test/asisfacts.json': _HOLD_ASIS,
    'tools/E2E/e2e.config.json': ('보류', '읽는 쪽 tools/E2E/lib/nscm.ts:21 이 값을 절대 경로 그대로 씀(condeval.ts, langacct.ts, playwright.config.ts 도 읽음). '
                                  '상대 경로로 바꾸려면 읽는 쪽이 프로젝트 루트 기준으로 풀어야 함. 읽는 쪽 수정 선행'),
    'tools/E2E/tsconfig.json': ('보류', 'include 절대 경로, tsc 가 파일 폴더 기준으로 읽음, 파일 CORE 이동이라 상대 경로 불가'),
    'tools/VibeManager/templates/project/values.nscm.json': ('그대로', 'NSCM 프로젝트 값 파일(repoRootFwd, repoRootJson). 값 = NSCM 프로젝트 루트이고 프로젝트 생성 때 이 파일 값으로 채움'),
    'tools/VibeManager/package.json': ('수동', '설정 설명 문구 안 NSCM 경로. 경로 값 아님, 문구를 프로젝트 중립으로 고칠지 사람이 정함'),
    'tools/VibeManager/steps.json': ('수동', '단계 정의의 prompt, 설명 문구 안 NSCM 경로. 경로 값 아님, 문구를 프로젝트 중립으로 고칠지 사람이 정함'),
    'tools/VibeManager/user_rules.json': ('수동', '사용자 지시 원문 인용 안 NSCM 경로. 원문 인용은 고치지 않음, 프로젝트 팩으로 옮길지 사람이 정함'),
}

def main():
    by_file = collections.defaultdict(list)
    for r in REFS:
        by_file[r['파일']].append(r)
    index = []
    diffs = collections.defaultdict(list)
    stat = collections.Counter()
    for rel in sorted(by_file):
        rows = by_file[rel]
        ext = rel.rsplit('.', 1)[-1].lower()
        b = bundle_of(rel)
        fmove, fnote = file_move(rel); CUR['file'] = rel
        def put(r, act, why, diff=''):
            index.append({'refs 번호': r['번호'], '파일': rel, '줄': r['줄'], '묶음': b if act == '변경' else ('settings' if ext == 'json' else b),
                          'diff 파일': diff, '처리': act, '사유': why, '파일 이동(판정)': fmove + ((' · ' + fnote) if fnote else ''),
                          'refs 바꿀 식': r['바꿀 식']})
            stat[act] += 1
        if ext == 'json':
            jd = JSON_DECIDE.get(rel)
            for r in rows:
                if fmove == '제외':
                    put(r, '그대로', '프로젝트에 남는 파일(빌드 산출물 포함). 절대 경로 = NSCM 프로젝트 경로, 이동 뒤에도 같은 곳')
                elif jd:
                    put(r, jd[0], jd[1])
                elif fmove.startswith('남김'):
                    put(r, '그대로', '프로젝트에 남는 설정 파일. 값 = NSCM 프로젝트 경로 또는 프로젝트 루트 기준 상대 경로, 이동 뒤에도 같은 곳')
                else:
                    put(r, '보류', '파일별 판정(JSON_DECIDE) 없음. 읽는 코드 확인 뒤 판정 필요')
            continue
        if ext in ('cmd', 'ps1'):
            hits = shell_fixed_lines(rel, ext)
            for r in rows:
                if hits is None:
                    put(r, '수동', '저장소에 파일 없음')
                elif int(r['줄']) in hits:
                    put(r, '수동', '%s 실행 줄에 Projects\\NSCM 고정 경로 남음. 프로젝트 루트를 얻는 방법(VIBE_PROJECT 또는 vibe_ctx.py 출력)으로 수정(followup F2)' % ext)
                else:
                    put(r, '그대로', '%s 실행 줄에 Projects\\NSCM 고정 경로 없음(주석 줄 제외, 실행 줄은 프로젝트 루트를 실행 때 얻음)' % ext)
            continue
        if not os.path.exists(os.path.join(REPO, rel)):
            for r in rows: put(r, '수동', '저장소에 파일 없음')
            continue
        raw, text, bom = read_text(rel)
        lang = 'py' if ext == 'py' else 'js'
        # 줄 판정은 refs.csv 줄 번호 기준(CRLF, LF, 단독 CR 경계). diff 는 아래에서 LF 기준 줄로 다시 나눔.
        # splitlines 는 \x0b, \x0c, \x1c~\x1e, \x85, \u2028 도 경계로 봐서 쓰지 않음(20261216173746_SELF)
        lines = re.findall(r'[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+\Z', text)
        ev = Ev(rel, text, lang, fmove)
        newlines = list(lines)
        line_res = {}
        for ln in sorted({int(r['줄']) for r in rows}):
            if ln < 1 or ln > len(lines):
                line_res[ln] = ('수동', '줄 번호가 파일 줄 수(%d) 밖' % len(lines)); continue
            body = lines[ln - 1]
            eol = body[len(body.rstrip('\r\n')):]
            src = body.rstrip('\r\n')
            rws = [r for r in rows if int(r['줄']) == ln]
            orig = rws[0]['줄 원문(앞 160자)']
            so, oo = src.strip(), orig.strip()
            if not (so.startswith(oo) or oo.startswith(so) or so[:40] == oo[:40]):
                line_res[ln] = ('수동', '줄 원문이 refs.csv 와 다름(파일이 그 뒤 바뀜)'); continue
            is_fb = any(r['가리키는 것'] == '프로젝트 루트(종전 대체값)' for r in rws)
            if is_fb:
                if fmove != '이동':
                    line_res[ln] = ('그대로', '대체값 줄. 파일이 프로젝트에 남아 ../.. 가 프로젝트 루트 그대로'); continue
                if lang == 'py':
                    nl = fallback_line(src, lang)
                    if nl:
                        newlines[ln - 1] = nl + eol
                        line_res[ln] = ('변경', '대체값 줄을 RuntimeError 로 바꿈(파일 CORE 이동 뒤 ../.. = VibeCore)'); continue
                # JS 대체값 = 일반 식 해석으로 처리
            if rel in RESOLVER_SELF:
                # 경로 해석기 자신은 자기 project_root()/projectRoot() 를 부르면 순환 import, 재귀가 남(20261209132118_SELF)
                line_res[ln] = ('그대로', '경로 해석기 자신. 자기 호출은 순환 import, 재귀가 남. __file__ 기준 계산 유지'); continue
            new, notes = rewrite_line(ev, src, fmove, text, lang)
            if new == src:
                new2, notes2 = rewrite_abs(ev, src, fmove, text, lang)
                if new2 != src:
                    new, notes = new2, notes + notes2
                else:
                    notes += notes2
            kinds = [k for k, _ in notes]
            if new != src:
                newlines[ln - 1] = new + eol
                extra = ' / 수동 남음: ' + '; '.join(w for k, w in notes if k == 'manual') if 'manual' in kinds else ''
                line_res[ln] = ('변경', '; '.join(w for k, w in notes if k == 'change') + extra)
            elif 'manual' in kinds:
                line_res[ln] = ('수동', '; '.join(w for k, w in notes if k == 'manual'))
            elif kinds:
                line_res[ln] = ('그대로', '; '.join(sorted(set(w for k, w in notes if k == 'keep'))))
            else:
                mk = mask(src, lang)
                if re.search(r'Projects.{1,2}NSCM|__file__|__dirname|\.\.|\.ROOT|sys\.path\.(?:insert|append)\(', mk):
                    line_res[ln] = ('수동', '경로 식 해석 안 됨(변수, 인자, 여러 줄 식)')
                else:
                    line_res[ln] = ('그대로', '경로가 문자열, 주석, 사용법 문구 안에만 있음(실행 경로 아님)')
        for name, no in sorted(set(ev.virtual)):
            if newlines[no - 1] == lines[no - 1]:
                VIRT_MISS.append('%s:%d %s' % (rel, no, name))
        if drop_unmoved(rel, line_res):
            newlines = list(lines)
        for r in rows:
            act, why = line_res.get(int(r['줄']), ('수동', '판정 없음'))
            put(r, act, why, '%s.diff' % b if act == '변경' else '')
        if newlines != lines:
            a = ''.join(lines); bb = ''.join(newlines)
            # git 은 LF 만 줄 경계로 봄. 단독 CR 이 든 줄을 둘로 나눈 절은 git apply 에 실패함(20261216173746_SELF)
            d = list(difflib.unified_diff(lf_lines(a), lf_lines(bb), 'a/' + rel, 'b/' + rel, n=3))
            # 마지막 줄 줄바꿈 없음 처리
            fixed = []
            for x in d:
                if not x.endswith('\n'):
                    fixed.append(x + '\n\\ No newline at end of file\n')
                else:
                    fixed.append(x)
            hdr = 'diff --git a/%s b/%s\n' % (rel, rel)
            diffs[b].append(hdr + ''.join(fixed))
    manual = load_manual()          # 종전 diff 를 지우기 전에 읽음(오류면 종전 diff 그대로 남음)
    replaced = merge_manual(diffs, manual)
    mark_manual(index, manual, stat)
    out = out_dir()
    for b in BUNDLES:
        f0 = os.path.join(out, '%s.diff' % b)
        if os.path.exists(f0): os.remove(f0)
    for b, parts in diffs.items():
        with open(os.path.join(out, '%s.diff' % b), 'w', encoding='utf-8', newline='') as f:
            f.write(''.join(parts))
    index.sort(key=lambda x: int(x['refs 번호']))
    with open(os.path.join(out, 'index.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(index[0].keys())); w.writeheader(); w.writerows(index)
    with open(os.path.join(HERE if out == OUT else out, 'virtual_miss.txt'), 'w', encoding='utf-8') as f:
        f.write(chr(10).join(VIRT_MISS))
    print('virtual_miss', len(VIRT_MISS))
    not_in_move = sorted(r for p in diffs.values() for r in (SEC_HDR.match(x).group(1) for x in p) if MOVE.get(r) != '이동')
    print('patched_not_in_move', len(not_in_move), not_in_move[:20])   # 수동 절까지 포함. 기대 0
    print(json.dumps({'refs': len(REFS), 'index': len(index), 'by_act': stat, 'diffs': {b: len(p) for b, p in diffs.items()},
                      'manual': {b: len(s) for b, s in manual.items()}, 'manual_replaced': replaced}, ensure_ascii=False))

if __name__ == '__main__':
    main()
