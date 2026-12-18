"""P9 참조 바꿀 곳 조사 -> 출력 csv (개선안 20261209103359_SELF, 저장소로 옮김 20261213203420_SELF)
사용: python p9_refs_scan.py <저장소 루트> <출력 csv>
  출력 csv 가 없으면 파일을 쓰지 않고 사용법을 낸 뒤 종료코드 2 로 끝남. 상대 경로는 실행 폴더 기준.

저장소 루트에서 실행하는 명령
  생성: python Doc/vm_multi_project/p9/p9_refs_scan.py . <새 csv>
  대조: python Doc/vm_multi_project/p9/p9_refs_count.py . <새 csv>   (csv 를 빼면 refs.csv 를 대조)

refs.csv 에는 이 패턴 밖에서 더한 38행(번호 1570~1607)이 있어 바로 덮어쓰지 않음.
"""
import csv, os, re, sys

if len(sys.argv) < 3:
    print('사용: python p9_refs_scan.py <저장소 루트> <출력 csv>')
    sys.exit(2)
ROOT = os.path.abspath(sys.argv[1])
OUT = os.path.abspath(sys.argv[2])

# 2026-12-18 VMO 20261216080359_SELF: .ts 를 코드로 봄, .claude/hooks 를 훑음,
#   ps1 Join-Path $var "..\X" 와 require(path.join(...)), join(__dirname, '..', 'X') 를 폴더 간 참조로 잡음
#   (종전 refs.csv 1608~1613 행을 손으로 더함)
CODE_EXT = {'.py', '.js', '.ps1', '.ts'}
ABS_EXT = {'.py', '.js', '.ps1', '.psm1', '.cjs', '.mjs', '.ts', '.json', '.cmd', '.bat', '.sh'}
SCAN_DIRS = ('tools', '.claude/hooks')
ROOT_RE = re.compile(r"""parents\[\d+\]|\.\.[/\\]\.\.|dirname\(.*dirname\(.*dirname\(|['"]\.\.['"]\s*,\s*['"]\.\.['"]""")
CROSS_RE = re.compile(r"""require\(\s*['"]\.\.[/\\]|from\s+['"]\.\.[/\\]|sys\.path\.(insert|append)\("""
                      r"""|Join-Path\s+\$\w+\s+['"]\.\.[/\\](?!\.\.)"""
                      r"""|require\(\s*path\.(?:join|resolve)\("""
                      r"""|join\(\s*__dirname\s*,\s*['"]\.\.['"]\s*,\s*['"][A-Za-z]""")
ABS_RE = re.compile(r"c:[\\/]+projects[\\/]+nscm", re.I)
PROJ_SEG = {'Doc', '.vibe', 'nscm-fe', 'nscm-be', '_analysis', '.claude', '_verify_next', 'Analysis_out'}


def skip_path(rel):
    low = rel.lower()
    if '_orig' in low or '.bak' in low:
        return True
    parts = rel.split('/')
    return any(p in ('node_modules', '__pycache__', '.git') for p in parts)


def load_move():
    m = {}
    f = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p9', 'move_list.csv')
    with open(f, encoding='utf-8-sig') as fh:
        for r in list(csv.reader(fh))[1:]:
            if len(r) > 1:
                m[r[1]] = r[0]
    return m


MOVE = load_move()


def move_of(rel):
    if rel in MOVE:
        return MOVE[rel]
    # 폴더면 아래 파일 구분 모음
    pre = rel.rstrip('/') + '/'
    kinds = {v for k, v in MOVE.items() if k.startswith(pre)}
    if kinds:
        return '|'.join(sorted(kinds)) + '(폴더)'
    return '목록 없음'


def seg_class(segs):
    if not segs:
        return None
    cls = set()
    for s in segs:
        if s == 'tools':
            cls.add('CORE 자산(tools)')
        elif s == 'packs':
            cls.add('PACK')
        elif s in PROJ_SEG or s.startswith('GSCM') or s in ('_artifacts', 'vibe') or s.startswith('.env'):
            cls.add('프로젝트 자료(%s)' % s)
        elif s == '..':
            cls.add('저장소 밖(..)')
        else:
            cls.add('그 밖(%s)' % s)
    return ', '.join(sorted(cls))


SEG_IN_LINE = re.compile(r"""['"`/\\](Doc|\.vibe|nscm-fe|nscm-be|_analysis|\.claude|tools|packs)(?=['"`/\\])""")


def var_uses(text, var):
    v = re.escape(var)
    pats = [
        r"\b%s\b\s*/\s*['\"]([^'\"/\\]+)" % v,
        r"join\(\s*%s\s*,\s*['\"]([^'\"/\\]+)" % v,
        r"\$\{%s\}[/\\]+([^/\\'\"`$]+)" % v,
        r"Join-Path\s+\$%s\s+['\"]?([^'\"\\/ )]+)" % v,
        r"\$%s[/\\]+([^/\\'\" )]+)" % v,
        r"resolve\(\s*%s\s*,\s*['\"]([^'\"/\\]+)" % v,
    ]
    segs = []
    for p in pats:
        for m in re.finditer(p, text):
            s = m.group(1).strip()
            if s and s not in segs:
                segs.append(s)
    return segs


ASSIGN = re.compile(r"""(?:^|:\s*|;\s*)\s*(?:const|let|var|\$)?\s*([A-Za-z_$][\w$]*)\s*(?::\s*\w+\s*)?=(?![=>])""")


def ups_from_file(expr):
    """__file__/__dirname/$PSScriptRoot 기준 식이면 파일 경로에서 올라가는 단계 수. 못 풀면 None"""
    if '__file__' in expr:
        n = 0
        m = re.search(r'parents\[(\d+)\]', expr)
        if m:
            n += int(m.group(1)) + 1
        n += len(re.findall(r'\.parent\b(?!s)', expr))
        n += expr.count('dirname(')
    elif '__dirname' in expr:
        n = 1 + expr.count('dirname(')
    elif 'PSScriptRoot' in expr:
        n = 1 + len(re.findall(r'Split-Path', expr))
    else:
        return None
    n += len(re.findall(r"""\.\.(?=[/\\'"`])""", expr))
    return n


def dir_after(rel, ups):
    parts = rel.split('/')
    if ups > len(parts):
        return None
    return '/'.join(parts[:len(parts) - ups])


def find_assign(text, var):
    m = re.search(r"""(?m)^.*\b%s\s*=(?![=>]).*$""" % re.escape(var), text)
    return m.group(0) if m else ''


def dir_label(rel, dd):
    if dd is None:
        return '저장소 밖'
    if dd == '':
        return '저장소 루트'
    if dd == 'tools':
        return 'CORE 자산 tools(도구 루트)'
    top_f = '/'.join(rel.split('/')[:2])
    if '/'.join(dd.split('/')[:2]) == top_f:
        return '같은 폴더(%s) %s' % (top_f, dd)
    if dd.startswith('tools/'):
        return 'CORE 자산 %s' % dd
    return '프로젝트 자료 %s' % dd


def label_tgt(rel, tgt):
    top_f = '/'.join(rel.split('/')[:2])
    if tgt.startswith('..'):
        return '저장소 밖(%s)' % tgt
    if '/'.join(tgt.split('/')[:2]) == top_f:
        return '같은 폴더(%s) %s' % (top_f, tgt)
    if tgt.startswith('tools/'):
        return 'CORE 자산 %s' % tgt
    return '프로젝트 자료 %s' % tgt


def join_target(rel, line, text):
    """Join-Path $var "..\\X" 와 path.join(var, '..', 'X') 풀이. 못 풀면 None"""
    d = os.path.dirname(rel)
    m = re.search(r"""Join-Path\s+\$(\w+)\s+['"]((?:\.\.[/\\])+[^'"]+)['"]""", line)
    if m:
        var, sub = m.group(1), m.group(2)
        if var == 'PSScriptRoot':
            base, why = d, '$PSScriptRoot 기준 상대 경로 풀이'
        else:
            am = re.search(r"""(?m)^\s*\$%s\s*=\s*(.*)$""" % re.escape(var), text)
            asg = am.group(1) if am else ''
            if not re.match(r"""Split-Path\s+-Parent\s+\$MyInvocation|\$PSScriptRoot\s*$""", asg.strip()):
                return None
            ln_no = text[:am.start()].count('\n') + 1
            base, why = d, '변수 $%s(줄 %d, 파일 폴더) 기준 상대 경로 풀이' % (var, ln_no)
        tgt = os.path.normpath(os.path.join(base, sub.replace('\\', '/'))).replace('\\', '/')
        return label_tgt(rel, tgt), why
    m = re.search(r"""join\(\s*(\w+)\s*,((?:\s*['"][^'"]+['"]\s*,?)+)\)""", line)
    if m:
        var = m.group(1)
        parts = re.findall(r"""['"]([^'"]+)['"]""", m.group(2))
        if var == '__dirname':
            base, why = d, '__dirname 기준 상대 경로 풀이'
        else:
            asg = find_assign(text, var)
            ups = ups_from_file(asg) if asg else None
            if ups is None:
                return None
            base = dir_after(rel, ups)
            if base is None:
                return None
            ln_no = text[:text.find(asg)].count('\n') + 1
            why = '변수 %s(줄 %d, 위로 %d단계) 기준' % (var, ln_no, ups)
        tgt = os.path.normpath(os.path.join(base or '.', *parts)).replace('\\', '/')
        return label_tgt(rel, tgt), why
    return None


def target_of(rel, line, kind, text, lines=None, i=0):
    """(가리키는 것, 근거)"""
    d = os.path.dirname(rel)
    if kind == '폴더 간 참조' and 'sys.path' not in line and not re.search(r"""(?:require\(\s*|from\s+)['"]\.\.""", line):
        jt = join_target(rel, line, text)
        if jt:
            return jt
    if kind == '폴더 간 참조' and CROSS_RE.search(line) and 'sys.path' in line:
        m = re.search(r'sys\.path\.(?:insert|append)\((.*)', line)
        arg = m.group(1) if m else ''
        if re.match(r'\s*0\s*,', arg):
            arg = arg.split(',', 1)[1]
        ups = ups_from_file(arg)
        how = '식 계산'
        if ups is None:
            vm = re.match(r'\s*(?:str\()?\s*([A-Za-z_]\w*)\s*\)?\s*\)', arg)
            if vm:
                asg = find_assign(text, vm.group(1))
                ups = ups_from_file(asg) if asg else None
                how = '변수 %s 대입 계산' % vm.group(1)
        if ups is not None:
            dd = dir_after(rel, ups)
            return dir_label(rel, dd), '%s(위로 %d단계)' % (how, ups)
    if kind == '폴더 간 참조':
        m = re.search(r"""(?:require\(\s*|from\s+)['"](\.\.[^'"]*)['"]""", line)
        if m:
            tgt = os.path.normpath(os.path.join(d, m.group(1))).replace('\\', '/')
            top_f = '/'.join(rel.split('/')[:2])
            top_t = '/'.join(tgt.split('/')[:2])
            if tgt.startswith('..'):
                return '저장소 밖(%s)' % tgt, '상대 경로 풀이'
            if top_t == top_f:
                return '같은 폴더(%s) %s' % (top_f, tgt), '상대 경로 풀이'
            if tgt.startswith('tools/'):
                return 'CORE 자산 %s' % tgt, '상대 경로 풀이'
            return '프로젝트 자료 %s' % tgt, '상대 경로 풀이'
        segs = [s for s in SEG_IN_LINE.findall(line)]
        tm = re.findall(r"""['"]([A-Z][A-Za-z]+)['"]""", line)
        if segs or tm:
            if segs:
                return seg_class(segs), '줄 문구'
            if re.search(r'\bTOOLS\w*\b', line, re.I):
                return 'CORE 자산 tools/%s' % tm[0], '줄 문구(도구 루트 변수 + 폴더 이름)'
            return '미확인(이름 %s)' % ','.join(tm), '줄 문구, 기준 변수 미해석'
        return '미확인', 'sys.path 값이 변수'
    segs = SEG_IN_LINE.findall(line)
    if segs:
        return seg_class(segs), '줄 문구'
    if kind == '루트 계산':
        ups = ups_from_file(line)
        dd = dir_after(rel, ups) if ups is not None else 'X'
        am = ASSIGN.findall(line)
        var = am[-1] if am else ''
        if dd != 'X' and dd not in ('', None):
            lab = dir_label(rel, dd)
            return lab, '식 계산(위로 %d단계)%s' % (ups, (' 변수 ' + var) if var else '')
        if dd is None:
            return '저장소 밖', '식 계산(위로 %d단계)' % ups
        base = '저장소 루트' if dd == '' else '루트 식 미해석'
        if dd == '' and lines is not None:
            win = lines[max(0, i - 7):i - 1]
            for j, w in enumerate(win):
                if re.search(r'project_root\(|projectRoot\(|_vc_root\(', w):
                    return '프로젝트 루트(종전 대체값)', '윗줄 %d 이 vibe_ctx 프로젝트 루트 사용, 이 줄은 실패 때 대체값' % (max(0, i - 7) + j + 1)
        if var:
            uses = var_uses(text, var)
            if uses:
                return seg_class(uses[:8]), '%s 변수 %s 쓰는 곳 첫 폴더 %s' % (base, var, ','.join(uses[:8]))
            return '미확인(%s)' % base, '변수 %s 쓰는 곳에서 폴더 이름 못 찾음' % var
        return '미확인(%s)' % base, '대입 아닌 식'
    return '프로젝트 루트', '경로 뒤 폴더 없음(C:/Projects/NSCM 자체)'


def change_expr(rel, kind, target):
    ext = os.path.splitext(rel)[1].lower()
    if kind == '설정값':
        return '상대 경로로 바꾸고 읽는 쪽에서 프로젝트 루트(vibe_ctx project_root) 기준으로 풂. refs_config.csv 같은 파일 행과 대조'
    if target.startswith('같은 폴더'):
        return '바꾸지 않음(같은 폴더 안 위치)'
    if kind == '폴더 간 참조' and target.startswith('CORE 자산'):
        return '두 파일 이동 구분이 같으면 그대로, 다르면 VibeCore 경로(tools_root 기준)로 바꿈'
    if target.startswith('프로젝트 루트(종전 대체값)'):
        return '파일 이동 구분이 이동이면 대체값 줄을 지우고 project_root() 실패 때 오류로 멈춤(옮긴 뒤 ../.. 는 VibeCore 를 가리킴), 제외면 그대로'
    if target.startswith('저장소 밖'):
        return '확인 필요(저장소 밖을 가리킴)'
    py = ext == '.py'
    js = ext in ('.js', '.cjs', '.mjs', '.ts')
    proj = 'project_root()(tools/Harness/vibe_ctx.py)' if py else ('projectRoot()(tools/VibeManager/vibe-ctx.js)' if js else '$env:VIBE_PROJECT 또는 vibe_ctx.py 출력값')
    core = 'tools_root()(tools/Harness/vibe_ctx.py)' if py else ('toolsRoot()(tools/VibeManager/vibe-ctx.js)' if js else 'VibeCore 루트 값($PSScriptRoot 기준 유지)')
    t = target or ''
    has_p = '프로젝트 자료' in t or t.startswith('프로젝트 루트')
    has_c = 'CORE 자산' in t or 'PACK' in t
    if kind == '절대 경로':
        if has_c and not has_p:
            return '고정 경로 → ' + core
        return '고정 경로 → ' + proj
    if has_p and has_c:
        return '루트 둘로 나눔: 자료 = %s, 도구 자산 = %s' % (proj, core)
    if has_p:
        return proj
    if has_c:
        return core
    return '쓰는 곳 확인 뒤 %s 또는 %s 중 고름' % (proj, core)


def main():
    rows = []
    walk = []
    for sd in SCAN_DIRS:
        walk.extend(os.walk(os.path.join(ROOT, *sd.split('/'))))
    for dp, dns, fns in walk:
        dns[:] = [x for x in dns if x not in ('node_modules', '__pycache__', '.git')]
        for fn in fns:
            full = os.path.join(dp, fn)
            rel = os.path.relpath(full, ROOT).replace('\\', '/')
            if skip_path(rel):
                continue
            ext = os.path.splitext(fn)[1].lower()
            if ext not in CODE_EXT and ext not in ABS_EXT:
                continue
            try:
                with open(full, encoding='utf-8', errors='replace') as fh:
                    text = fh.read()
            except OSError:
                continue
            lines = text.split('\n')
            vc = 'Y' if ('vibe_ctx' in text or 'vibe-ctx' in text) else 'N'
            mv = move_of(rel)
            for i, ln in enumerate(lines, 1):
                kinds = []
                if ext in CODE_EXT and (ROOT_RE.search(ln) or CROSS_RE.search(ln)):
                    kinds.append('폴더 간 참조' if CROSS_RE.search(ln) else '루트 계산')
                if ext in ABS_EXT and ABS_RE.search(ln):
                    kinds.append('설정값' if ext == '.json' else '절대 경로')
                for k in kinds:
                    tg, why = target_of(rel, ln, k, text, lines, i)
                    tmv = ''
                    m = re.match(r'(?:CORE 자산|같은 폴더\([^)]*\)|프로젝트 자료) (\S+)', tg)
                    if m:
                        tmv = move_of(m.group(1))
                    note = '_verify_next 아래' if '/_verify_next/' in rel else ''
                    if not rel.startswith('tools/'):
                        note = 'tools 밖 파일(%s), move_list 에 없음' % os.path.dirname(rel)
                    rows.append([rel, i, k, ln.strip()[:160], tg, why, mv, tmv, vc,
                                 change_expr(rel, k, tg), note])
    rows.sort(key=lambda r: (r[0], r[1], r[2]))
    with open(OUT, 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh)
        w.writerow(['번호', '파일', '줄', '참조 종류', '줄 원문(앞 160자)', '가리키는 것', '가리키는 것 근거',
                    '파일 이동 구분(move_list)', '대상 이동 구분(move_list)', '파일 vibe_ctx 사용', '바꿀 식', '비고'])
        for n, r in enumerate(rows, 1):
            w.writerow([n] + r)
    from collections import Counter
    print('rows', len(rows))
    print('kind', dict(Counter(r[2] for r in rows)))
    print('files', len({r[0] for r in rows}))
    print('target', Counter(re.split(r'[ (]', r[4])[0] for r in rows).most_common())
    print('unres', Counter((r[2], r[5][:24]) for r in rows if r[4].startswith('미확인')).most_common(10))


main()
