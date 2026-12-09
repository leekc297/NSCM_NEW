#!/usr/bin/env python3
"""
pivot_col_limit.py - 동적 피벗 칸 수 1000 한도(ORA-01792) 정적 검사

LOOP 안에서 칸 목록 변수에 ' AS ' 별칭을 덧붙이는 동적 SQL 을 찾아
반복 원천(달력 기간, 코드 목록, 숫자 범위, 커서), 고정 칸 수, 1000 칸을 넘는 반복 횟수를 적는다.

사용:
  python tools/Role/dba/pivot_col_limit.py --file <PKG 본문 .sql> [--out x.csv]
  python tools/Role/dba/pivot_col_limit.py --owner SCM_MGR [--like PKG_%] [--types "PACKAGE BODY"] [--out x.csv]
  출력 기본값 = Doc/VMO_ROLES/dba/pivot_col_limit_<yyyymmdd>.csv
DB 는 ALL_SOURCE 읽기만 한다(접속 = _artifacts/_diagnostics/ora.py conn_info).

한도 계산: 한 SELECT 목록 칸 수 = 고정 칸 + 반복 횟수 x 반복당 칸 + 뒤 고정 칸 <= 1000
  최대 반복 = (1000 - 고정 칸 - 뒤 고정 칸) // 반복당 칸, 넘는 시점 = 최대 반복 + 1
못 잡는 형태: 칸 목록을 LISTAGG 같은 SQL 로 만드는 경우, 별칭 없이 칸을 붙이는 경우,
  칸 변수를 다른 변수로 옮겨 담은 뒤 쓰는 경우(고정 칸 미확인으로 남음).
"""
import argparse, csv, datetime, pathlib, re, sys, time

ROOT = pathlib.Path(__file__).resolve().parents[3]
LIMIT = 1000

# ---------------------------------------------------------------- 원문 가리기
def mask(src):
    """주석과 문자열 리터럴 안쪽을 공백으로 바꾼 사본(길이, 줄바꿈 유지)."""
    out = list(src)
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        if c == '-' and src.startswith('--', i):
            j = src.find('\n', i)
            j = n if j < 0 else j
            for k in range(i, j): out[k] = ' '
            i = j
        elif c == '/' and src.startswith('/*', i):
            j = src.find('*/', i + 2)
            j = n if j < 0 else j + 2
            for k in range(i, j):
                if src[k] != '\n': out[k] = ' '
            i = j
        elif c in 'qQ' and i + 2 < n and src[i + 1] == "'" and not (i > 0 and (src[i - 1].isalnum() or src[i - 1] == '_')):
            # q'[...]' 리터럴
            op = src[i + 2]
            cl = {'[': ']', '(': ')', '{': '}', '<': '>'}.get(op, op)
            j = src.find(cl + "'", i + 3)
            j = n if j < 0 else j + 2
            for k in range(i + 3, max(i + 3, j - 2)):
                if src[k] != '\n': out[k] = ' '
            i = j
        elif c == "'":
            j = i + 1
            while j < n:
                if src[j] == "'":
                    if j + 1 < n and src[j + 1] == "'":
                        j += 2; continue
                    break
                j += 1
            for k in range(i + 1, min(j, n)):
                if src[k] != '\n': out[k] = ' '
            i = j + 1
        else:
            i += 1
    return ''.join(out)


LIT_RE = re.compile(r"'((?:[^']|'')*)'", re.S)


MLIT_RE = re.compile(r"[qQ]?'[^']*'")


def lit_spans(text):
    """주석 밖 문자열 리터럴 (시작, 끝, 내용) 목록(''→'). text 는 코드 위치에서 시작해야 함."""
    mk = mask(text)
    res = []
    for m in MLIT_RE.finditer(mk):
        a, b = m.start(), m.end()
        if mk[a] in 'qQ':
            res.append((a, b, text[a + 3:b - 2]))
        else:
            res.append((a, b, text[a + 1:b - 1].replace("''", "'")))
    return res


def literals(text):
    return [x[2] for x in lit_spans(text)]


VAR_SKIP = {'TRUE', 'FALSE', 'NULL', 'CHR', 'TO_CLOB', 'DBMS_LOB', 'APPEND', 'WRITEAPPEND', 'OPEN', 'FOR',
            'EXECUTE', 'IMMEDIATE', 'USING', 'IN', 'OUT', 'INTO', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END'}


def sql_text_marked(expr_src, skip=()):
    """리터럴 내용 + 사이 코드의 변수 자리 표시(\x01이름\x01)."""
    out, last = [], 0
    mk = mask(expr_src)
    sk = {x.upper() for x in skip} | VAR_SKIP
    def gap(g):
        g = re.sub(r'\b\w+\s*:=', ' ', g)
        for t in re.finditer(r'(?<![\w$#.])[A-Za-z_][\w$#.]*(?![\w$#.])(?!\s*\()', g):
            nm = t.group(0).upper()
            if nm.split('.')[-1] in sk or nm in sk or nm.startswith('DBMS_LOB'):
                continue
            out.append(' \x01' + nm + '\x01 ')
    for a, b, c in lit_spans(expr_src):
        gap(mk[last:a])
        out.append(' ' + c)
        last = b
    gap(mk[last:])
    return ''.join(out)


def line_of(src, pos):
    return src.count('\n', 0, pos) + 1


def stmt_end(masked, pos):
    j = masked.find(';', pos)
    return len(masked) if j < 0 else j + 1


def stmt_start(masked, pos):
    """pos 를 담은 문장의 시작(앞 ; 또는 블록 키워드 뒤)."""
    j = masked.rfind(';', 0, pos)
    best = j + 1 if j >= 0 else 0
    seg = masked[best:pos]
    m = re.search(r'\w+\s*:=|\bOPEN\s+\w+\s+FOR\b|\bEXECUTE\s+IMMEDIATE\b|\bDBMS_LOB\s*\.', seg, re.I)
    return best + m.start() if m else best

# ---------------------------------------------------------------- 단위 구조
HDR_RE = re.compile(r'\b(PROCEDURE|FUNCTION)\s+("?[\w$#]+"?)', re.I)


def units(masked):
    """(이름, 시작, 끝) 목록. 'END 이름;' 이 있으면 그 범위, 없으면 다음 머리까지."""
    hdrs = [(m.start(), m.group(2).strip('"').upper()) for m in HDR_RE.finditer(masked)
            if not re.search(r'\bEND\s*$', masked[max(0, m.start() - 10):m.start()], re.I)]
    res = []
    for idx, (st, name) in enumerate(hdrs):
        m = re.compile(r'\bEND\s+' + re.escape(name) + r'\s*;', re.I).search(masked, st)
        if m:
            res.append((name, st, m.end(), True))
        else:
            nxt = hdrs[idx + 1][0] if idx + 1 < len(hdrs) else len(masked)
            res.append((name, st, nxt, False))
    return res


def enclosing_unit(us, pos):
    cands = [u for u in us if u[1] <= pos < u[2] and u[3]]
    if cands:
        return min(cands, key=lambda u: u[2] - u[1])
    before = [u for u in us if u[1] <= pos]
    return before[-1] if before else ('(익명 블록)', 0, 0, False)


def loops(masked):
    """(LOOP 키워드 위치, END LOOP 끝 위치) 목록."""
    res, stack = [], []
    for m in re.finditer(r'\bEND\s+LOOP\b|\bLOOP\b', masked, re.I):
        if m.group(0).upper().startswith('END'):
            if stack:
                res.append((stack.pop(), m.end()))
        else:
            stack.append(m.start())
    return res

# ---------------------------------------------------------------- 반복 원천
def loop_header(src, masked, loop_pos):
    """LOOP 앞에서 같은 괄호 깊이의 FOR/WHILE 을 찾음. 없으면 기본 LOOP."""
    depth, i = 0, loop_pos - 1
    while i >= 0:
        c = masked[i]
        if c == ')': depth += 1
        elif c == '(': depth -= 1
        elif c == ';' and depth == 0:
            return 'LOOP', None, loop_pos
        elif depth == 0 and c.isalpha() and (i == 0 or not (masked[i - 1].isalnum() or masked[i - 1] == '_')):
            w = re.match(r'\w+', masked[i:]).group(0).upper()
            if w in ('FOR', 'WHILE'):
                return w, src[i:loop_pos], i
            if w in ('BEGIN', 'THEN', 'ELSE', 'LOOP', 'IS') and i + len(w) <= loop_pos and masked[i:loop_pos].strip().upper() != w:
                return 'LOOP', None, loop_pos
        i -= 1
    return 'LOOP', None, loop_pos


def tables_of(q):
    m = mask(q)
    tabs = []
    for t in re.finditer(r'\b(?:FROM|JOIN)\s+([\w$#.]+)', m, re.I):
        name = t.group(1).upper()
        if name not in ('DUAL', '(') and name not in tabs:
            tabs.append(name)
    for t in re.finditer(r'\bFROM\s+[\w$#.]+\s+\w+\s*((?:,\s*[\w$#.]+(?:\s+\w+)?\s*)+)', m, re.I):
        for nm in re.findall(r',\s*([\w$#.]+)', t.group(1)):
            nm = nm.upper()
            if nm not in tabs: tabs.append(nm)
    return tabs


def one_line(s, lim=220):
    s = re.sub(r'\s+', ' ', s).strip()
    return s if len(s) <= lim else s[:lim] + '…'


def classify_query(q):
    """(원천 종류, 단위, 설명)."""
    mq = mask(q)
    tabs = tables_of(q)
    rng = re.search(r'([\w.]+)\s+BETWEEN\s+([\w.:]+(?:\s*\([^)]*\))?)\s+AND\s+([\w.:]+(?:\s*\([^)]*\))?)', mq, re.I)
    ge = re.search(r'([\w.]+)\s*>=?\s*([\w.:]+)', mq)
    le = re.search(r'([\w.]+)\s*<=?\s*([\w.:]+)', mq)
    is_cal = any(re.search(r'CALENDAR|_CAL\b|_CAL_|CALENDAR', t) for t in tabs)
    col = (rng.group(1) if rng else (ge.group(1) if ge else '')).upper()
    unit = '건'
    if re.search(r'YYYYMMDD|_DATE\b|_DT\b|DAY', col): unit = '일'
    elif re.search(r'YYYYMM\b|MONTH', col): unit = '개월'
    elif re.search(r'WEEK|YYYYWW', col): unit = '주'
    if rng and (is_cal or unit != '건'):
        return '달력 기간', unit, f"{','.join(tabs)} {col} BETWEEN {rng.group(2)} AND {rng.group(3)}"
    if ge and le and (is_cal or unit != '건'):
        return '달력 기간', unit, f"{','.join(tabs)} {ge.group(0)} AND {le.group(0)}"
    if is_cal:
        return '달력 기간', '일' if unit == '건' else unit, f"{','.join(tabs)} 조건 {one_line(mq[mq.upper().find('WHERE'):], 120) if 'WHERE' in mq.upper() else '없음'}"
    where = mq.upper().find('WHERE')
    cond = one_line(mq[where + 5:], 120) if where >= 0 else '조건 없음'
    return '코드 목록', '건', f"{','.join(tabs) or '미확인'} WHERE {cond}"


def loop_source(src, masked, loop_pos, loop_end, unit_rng):
    kind, hdr, hpos = loop_header(src, masked, loop_pos)
    u0, u1 = unit_rng
    if kind == 'FOR':
        mh = mask(hdr)
        m = re.match(r'FOR\s+(\w+)\s+IN\s+(REVERSE\s+)?(.*)$', mh, re.I | re.S)
        if not m:
            return '미확인', '건', one_line(hdr), line_of(src, hpos)
        body_m = mh[m.start(3):].strip()
        body = hdr[m.start(3):].strip()
        if body_m.startswith('('):
            q = body[1:body.rfind(')')]
            k, u, d = classify_query(q)
            return k, u, d, line_of(src, hpos)
        if '..' in body_m:
            return '숫자 범위', '건', 'FOR ' + one_line(body), line_of(src, hpos)
        cname = re.match(r'(\w+)', body_m).group(1)
        q = cursor_query(src, masked, cname, u0, hpos)
        if q:
            k, u, d = classify_query(q)
            return k, u, f'커서 {cname.upper()}: {d}', line_of(src, hpos)
        return '미확인', '건', f'커서 {cname.upper()} 정의 못 찾음', line_of(src, hpos)
    if kind == 'WHILE':
        return 'WHILE 조건', '건', one_line(hdr), line_of(src, hpos)
    # 기본 LOOP: FETCH 커서
    f = re.search(r'\bFETCH\s+(\w+)', masked[loop_pos:loop_end], re.I)
    if f:
        cname = f.group(1)
        q = cursor_query(src, masked, cname, u0, loop_pos)
        if q:
            k, u, d = classify_query(q)
            return k, u, f'커서 {cname.upper()}: {d}', line_of(src, loop_pos)
        return '미확인', '건', f'FETCH {cname.upper()} 정의 못 찾음', line_of(src, loop_pos)
    return '미확인', '건', '기본 LOOP(EXIT 조건)', line_of(src, loop_pos)


def cursor_query(src, masked, cname, u0, before):
    pat = re.compile(r'\bCURSOR\s+' + re.escape(cname) + r'\b[^;]*?\bIS\b(.*?);', re.I | re.S)
    pat2 = re.compile(r'\bOPEN\s+' + re.escape(cname) + r'\s+FOR\b(.*?);', re.I | re.S)
    best = None
    for p in (pat2, pat):
        for m in p.finditer(masked, 0, before):
            best = src[m.start(1):m.end(1)]
        if best:
            return best
    return None

# ---------------------------------------------------------------- 고정 칸
def select_items(text):
    """SELECT 목록 글(리터럴 내용 이음)에서 깊이 0 쉼표로 칸 수 셈."""
    depth, items, cur = 0, 0, ''
    for c in text:
        if c == '(': depth += 1
        elif c == ')': depth -= 1
        if c == ',' and depth == 0:
            if cur.strip(): items += 1
            cur = ''
        else:
            cur += c
    if cur.strip(): items += 1
    return items


def sql_text(expr_src):
    """문장 원문 → 주석 밖 리터럴 내용만 이은 SQL 글."""
    return ''.join(' ' + x for x in literals(expr_src))


BR_RE = re.compile(r'\bEND\s+(?:IF|LOOP|CASE)\b|\bEND\b|\bIF\b|\bCASE\b|\bELSIF\b|\bELSE\b', re.I)


def other_branch(masked, a, b):
    """a~b 사이에 a 쪽 IF 갈래를 닫고 다른 갈래(ELSE, ELSIF)로 넘어가는 곳이 있으면 True."""
    depth, case = 0, 0
    for m in BR_RE.finditer(masked, a, b):
        g = re.sub(r'\s+', ' ', m.group(0).upper())
        if g == 'END IF':
            depth -= 1
        elif g in ('END LOOP',):
            continue
        elif g == 'END CASE' or g == 'END':
            if case > 0: case -= 1
        elif g == 'CASE':
            case += 1
        elif g == 'IF':
            depth += 1
        elif g in ('ELSE', 'ELSIF') and case == 0 and depth <= 0:
            return True
    return False


def writers(masked, tgt, u0, u1):
    """단위 안에서 tgt 에 글을 쓰는 문장 (시작, 끝, 새로 시작 여부) 목록."""
    res = []
    t = re.escape(tgt)
    pat = re.compile(r'\b' + t + r'\s*:=|\bDBMS_LOB\s*\.\s*(?:APPEND|WRITEAPPEND)\s*\(\s*' + t + r'\s*,|'
                     r'\bDBMS_LOB\s*\.\s*(?:TRIM\s*\(\s*' + t + r'\s*,\s*0\s*\)|CREATETEMPORARY\s*\(\s*' + t + r'\b)', re.I)
    for m in pat.finditer(masked, u0, u1):
        en = stmt_end(masked, m.start())
        g = m.group(0).upper()
        reset = ('TRIM' in g or 'CREATETEMPORARY' in g) or \
                (':=' in g and not re.match(r'\s*' + t + r'\s*\|\|', masked[m.end():en], re.I))
        res.append((m.start(), en, reset))
    return res


def fixed_cols(src, masked, var, acc_spans, unit_rng):
    """칸 변수를 쓰는 문장에서 앞 고정 칸, 뒤 고정 칸, 근거 줄.
    조회문을 여러 문장(T := T || ..., DBMS_LOB.APPEND(T, ...))으로 이어 붙이면
    마지막 새로 시작한 문장부터 이어서 본다."""
    u0, u1 = unit_rng
    v = re.escape(var)
    ref = re.compile(r'\|\|\s*' + v + r'\b(?!\s*:=)|\b' + v + r'\s*\|\||'
                     r'\bDBMS_LOB\s*\.\s*(?:APPEND|WRITEAPPEND)\s*\(\s*\w+\s*,\s*(?:TO_CLOB\s*\(\s*)?' + v + r'\b|'
                     r'\bREPLACE\s*\(\s*' + v + r'\b', re.I)
    ph = re.compile(r"\bREPLACE\s*\(\s*\w+\s*,\s*'[^']*'\s*,\s*" + v + r'\s*\)', re.I)
    pm = ph.search(masked, u0, u1)
    placeholder = line_of(src, pm.start()) if pm else None
    for m in ref.finditer(masked, u0, u1):
        if any(a <= m.start() < b for a, b in acc_spans):
            continue
        st = stmt_start(masked, m.start())
        en = stmt_end(masked, m.start())
        seg = masked[st:en]
        tg = re.match(r'\s*(\w+)\s*:=', seg) or re.match(r'\s*DBMS_LOB\s*\.\s*\w+\s*\(\s*(\w+)', seg, re.I)
        if not tg:
            tg2 = re.search(r'\bDBMS_LOB\s*\.\s*(?:APPEND|WRITEAPPEND)\s*\(\s*(\w+)', seg, re.I)
            tg = tg2
            if tg2:
                st = st + tg2.start()
                seg = masked[st:en]
        tgt = tg.group(1) if tg else None
        if tgt and tgt.upper() == var.upper():
            continue
        vpos = re.search(r'\b' + v + r'\b', masked[m.start():en], re.I).start() + m.start()
        pre_parts, post_parts, joined = [src[st:vpos]], [src[vpos:en]], False
        if tgt:
            ws = [w for w in writers(masked, tgt, u0, u1)
                  if not (w[1] <= st and other_branch(masked, w[1], st))
                  and not (w[0] >= en and other_branch(masked, en, w[0]))]
            before = [w for w in ws if w[1] <= st]
            if not re.match(r'\s*' + re.escape(tgt) + r'\s*:=\s*(?!' + re.escape(tgt) + r'\s*\|\|)', seg, re.I):
                k = len(before) - 1
                while k >= 0 and not before[k][2]:
                    k -= 1
                chain = before[max(k, 0):] if before else []
                if chain:
                    pre_parts = [src[a:b] for a, b, _ in chain] + pre_parts
                    joined = True
            post_parts += [src[a:b] for a, b, _ in ws if a >= en][:40]
        skip = (var, tgt) if tgt else (var,)
        pre = ''.join(sql_text_marked(p, skip) for p in pre_parts)
        post = ''.join(sql_text_marked(p, skip) for p in post_parts)
        if re.search(r'\bREPLACE\s*\(\s*' + v, masked[m.start():m.start() + 60], re.I) and not re.search(r'SELECT', pre, re.I):
            continue
        # 앞: 깊이 0 SELECT 찾기(뒤에서 앞으로)
        depth, i, sel = 0, len(pre) - 1, None
        up = pre.upper()
        while i >= 0:
            c = pre[i]
            if c == ')': depth += 1
            elif c == '(': depth -= 1
            if depth == 0 and up.startswith('SELECT', i) and (i == 0 or not up[i - 1].isalnum()):
                sel = i; break
            if depth < 0 and re.search(r'\bIN\s*$', up[:i]):
                return None, None, line_of(src, vpos), 'PIVOT IN 목록(고정 칸 미확인)'
            i -= 1
        if sel is None:
            return None, None, line_of(src, vpos), '앞 SELECT 못 찾음'
        lst = re.sub(r'^\s*(DISTINCT|ALL|UNIQUE)\b', '', pre[sel + 6:], flags=re.I)
        lst = re.sub(r'/\*\+.*?\*/', '', lst, flags=re.S)
        if re.search(r'(^|,)\s*[\w.]*\*\s*(,|$)', lst):
            return None, None, line_of(src, vpos), 'SELECT * 포함(고정 칸 미확인)'
        n_pre = select_items(lst)
        # 뒤: 깊이 0 FROM 전까지
        depth, j, upp = 0, 0, post.upper()
        cut = len(post)
        while j < len(post):
            c = post[j]
            if c == '(': depth += 1
            elif c == ')':
                depth -= 1
                if depth < 0: cut = j; break
            if depth == 0 and upp.startswith('FROM', j) and (j == 0 or not upp[j - 1].isalnum()) and (j + 4 >= len(upp) or not upp[j + 4].isalnum()):
                cut = j; break
            j += 1
        n_post = select_items(post[:cut])
        notes = []
        if joined:
            notes.append('앞 문장 이어 붙여 셈')
        vitems = re.findall(r'(?:^|,)\s*\x01([^\x01]+)\x01\s*(?=,|$)', lst + ',' + post[:cut], re.S)
        if vitems:
            notes.append('고정 칸에 변수 ' + ','.join(dict.fromkeys(vitems)) + ' 포함(1칸으로 셈, 실제는 더 많을 수 있어 한도는 상한)')
        return n_pre, n_post, line_of(src, vpos), ' / '.join(notes)
    if placeholder:
        return None, None, placeholder, '자리표시 REPLACE 로 끼움(고정 칸 미확인)'
    hdr = masked[u0:u0 + 3000]
    if re.search(r'\b' + v + r'\s+(IN\s+)?OUT\b', hdr[:hdr.find(')') + 1] if ')' in hdr else hdr, re.I):
        return None, None, None, '출력 인자로 넘김(호출하는 프로시저 확인 필요)'
    return None, None, None, '칸 변수 사용 문장 못 찾음'

# ---------------------------------------------------------------- 검사
def aliases_per_iter(stmt_src):
    lits = literals(stmt_src)
    n = 0
    for s in lits:
        n += len(re.findall(r'\bAS\b(?=\s|"|$)', s, re.I))
        n -= len(re.findall(r'\bCAST\s*\(', s, re.I))
    return n


ACC_RE = re.compile(r'\b(\w+)\s*:=\s*\1\s*\|\||\bDBMS_LOB\s*\.\s*(?:APPEND|WRITEAPPEND)\s*\(\s*(\w+)\s*,', re.I)


def scan(owner, name, otype, src):
    masked = mask(src)
    us = units(masked)
    lps = loops(masked)
    rows, found = [], {}
    for m in ACC_RE.finditer(masked):
        var = m.group(1) or m.group(2)
        en = stmt_end(masked, m.start())
        stmt = src[m.start():en]
        k = aliases_per_iter(stmt)
        if k <= 0:
            continue
        inl = [l for l in lps if l[0] < m.start() < l[1]]
        if not inl:
            continue
        lp = max(inl, key=lambda l: l[0])
        u = enclosing_unit(us, m.start())
        key = (u[0], var.upper(), lp[0])
        found.setdefault(key, {'unit': u, 'loop': lp, 'spans': [], 'k': 0, 'lines': []})
        found[key]['spans'].append((m.start(), en))
        found[key]['k'] += k
        found[key]['lines'].append(line_of(src, m.start()))
    for (uname, var, _), f in found.items():
        u, lp = f['unit'], f['loop']
        urng = (u[1], u[2] if u[2] else len(src))
        kind, unit, desc, src_line = loop_source(src, masked, lp[0], lp[1], urng)
        allspans = [s for (un, v, _), g in found.items() if un == uname and v == var for s in g['spans']]
        n_pre, n_post, use_line, note = fixed_cols(src, masked, var, allspans, urng)
        k = f['k']
        if n_pre is not None:
            fixed = n_pre + n_post
            max_iter = (LIMIT - fixed) // k
            over = f'{max_iter + 1}{unit} 이상(최대 {max_iter}{unit})'
        else:
            fixed, max_iter, over = '', '', '미확인'
        rows.append({
            'OWNER': owner, 'OBJECT': name, 'TYPE': otype, 'PROCEDURE': uname,
            'LOOP_LINE': src_line, 'APPEND_LINES': ' '.join(map(str, f['lines'])),
            'USE_LINE': use_line or '', 'COL_VAR': var,
            'COLS_PER_ITER': k, 'FIXED_COLS': fixed,
            'FIXED_PRE': '' if n_pre is None else n_pre, 'FIXED_POST': '' if n_post is None else n_post,
            'SOURCE_KIND': kind, 'SOURCE': desc, 'UNIT': unit,
            'MAX_ITER': max_iter, 'OVER_LIMIT_AT': over, 'NOTE': note,
        })
    return rows

# ---------------------------------------------------------------- 입력
def split_file(text):
    """.sql 파일 → (이름, 종류, 원문) 목록. CREATE 문 기준, 없으면 파일 하나."""
    text = text.replace('\r', '')
    hits = list(re.finditer(r'CREATE\s+(?:OR\s+REPLACE\s+)?(?:EDITIONABLE\s+|NONEDITIONABLE\s+)?(PACKAGE\s+BODY|PACKAGE|PROCEDURE|FUNCTION)\s+(?:"?\w+"?\.)?"?(\w+)"?', mask(text), re.I))
    if not hits:
        return [('(파일)', 'FILE', text)]
    res = []
    for i, h in enumerate(hits):
        st = h.start()
        en = hits[i + 1].start() if i + 1 < len(hits) else len(text)
        # 줄 번호를 파일 기준으로 맞추려고 앞을 줄바꿈으로 채움
        body = '\n' * text.count('\n', 0, st) + text[st:en]
        res.append((h.group(2).upper(), re.sub(r'\s+', ' ', h.group(1).upper()), body))
    return res


def load_db(owner, like, types):
    sys.path.insert(0, str(ROOT / '_artifacts' / '_diagnostics'))
    import oracledb
    from ora import conn_info
    u, p, d = conn_info()
    con = oracledb.connect(user=u, password=p, dsn=d)
    cur = con.cursor()
    cur.arraysize = 20000
    cur.execute("SELECT SYS_CONTEXT('USERENV','SERVICE_NAME'), SYS_CONTEXT('USERENV','SERVER_HOST') FROM dual")
    info = cur.fetchone()
    tlist = [t.strip() for t in types.split(',') if t.strip()]
    binds = {'o': owner.upper(), 'l': like.upper()}
    tb = ','.join(f':t{i}' for i in range(len(tlist)))
    for i, t in enumerate(tlist): binds[f't{i}'] = t.upper()
    cur.execute(f"SELECT name, type, line, text FROM all_source WHERE owner = :o AND name LIKE :l ESCAPE '\\' "
                f"AND type IN ({tb}) ORDER BY name, type, line", binds)
    objs, key, buf = [], None, []
    for name, typ, line, text in cur:
        if (name, typ) != key:
            if key: objs.append((key[0], key[1], ''.join(buf)))
            key, buf = (name, typ), []
        buf.append(text or '\n')
    if key: objs.append((key[0], key[1], ''.join(buf)))
    con.close()
    return objs, info


COLS = ['OWNER', 'OBJECT', 'TYPE', 'PROCEDURE', 'LOOP_LINE', 'APPEND_LINES', 'USE_LINE', 'COL_VAR',
        'COLS_PER_ITER', 'FIXED_COLS', 'FIXED_PRE', 'FIXED_POST', 'SOURCE_KIND', 'SOURCE', 'UNIT',
        'MAX_ITER', 'OVER_LIMIT_AT', 'NOTE']


def run(args):
    t0 = time.time()
    rows, nobj, info = [], 0, None
    if args.file:
        text = pathlib.Path(args.file).read_text(encoding='utf-8', errors='ignore')
        objs = split_file(text)
        for name, typ, src in objs:
            rows += scan('(file)', name, typ, src)
        nobj = len(objs)
    else:
        like = args.like.replace('_', '\\_') if args.escape_underscore else args.like
        objs, info = load_db(args.owner, like, args.types)
        for name, typ, src in objs:
            rows += scan(args.owner.upper(), name, typ, src.replace('\r', ''))
        nobj = len(objs)
    sec = round(time.time() - t0, 2)
    return rows, nobj, sec, info


def main(argv=None):
    ap = argparse.ArgumentParser(description='동적 피벗 칸 수 1000 한도 정적 검사')
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument('--file')
    g.add_argument('--owner')
    ap.add_argument('--like', default='PKG_%')
    ap.add_argument('--types', default='PACKAGE BODY,PROCEDURE,FUNCTION')
    ap.add_argument('--escape-underscore', action='store_true', default=True,
                    help='--like 의 _ 를 글자 그대로 봄(기본 켬)')
    ap.add_argument('--out')
    a = ap.parse_args(argv)
    rows, nobj, sec, info = run(a)
    out = pathlib.Path(a.out) if a.out else ROOT / 'Doc' / 'VMO_ROLES' / 'dba' / f'pivot_col_limit_{datetime.date.today():%Y%m%d}.csv'
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, 'w', newline='', encoding='utf-8-sig') as fp:
        w = csv.DictWriter(fp, fieldnames=COLS)
        w.writeheader()
        w.writerows(rows)
    src = a.file or f'{a.owner} {a.like} [{a.types}]'
    db = f' DB={info[0]}/{info[1]}' if info else ''
    print(f'[pivot_col_limit] 입력={src}{db} 객체={nobj} 탐지={len(rows)} 실행초={sec} 출력={out}')
    for r in rows:
        print(f"  {r['OBJECT']}.{r['PROCEDURE']} 줄{r['LOOP_LINE']} 고정칸={r['FIXED_COLS']} 반복당={r['COLS_PER_ITER']} "
              f"원천={r['SOURCE_KIND']} 한도={r['OVER_LIMIT_AT']} {r['NOTE']}")
    return rows


if __name__ == '__main__':
    main()
