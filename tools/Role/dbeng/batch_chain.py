# -*- coding: utf-8 -*-
"""batch_chain.py  배치 진입 SP 의 호출 선후 관계 추출기(DB 엔지니어 역할)

쓰는 법
  python tools/Role/dbeng/batch_chain.py PR_SCP_ENG_CONTROL                 사내 ZIOUI1 ALL_SOURCE 를 읽음(조회만)
  python tools/Role/dbeng/batch_chain.py PKG_SCP0134 --src-dir <폴더>       폴더 안 *.sql, *.pkb, *.prc 원문을 읽음
  python tools/Role/dbeng/batch_chain.py PKG_SCP0134.P_MAIN --depth 3 --with-log
  옵션 --owner SCM_MGR, --depth 8(펼칠 깊이), --grep 'PR_SCP_|PKG_SCP'(원문 대조 패턴), --out-dir, --date YYYYMMDD,
       --log-sp PR_SCM_SYS_LOG_BATCH(쉼표로 여러 개, 예 PR_SCM_SYS_LOG_BATCH,PR_SCP_SYS_LOG_BATCH), --with-log(로그 SP 호출도 행으로 냄), --max-rows 3000
출력
  Doc/VMO_ROLES/dbeng/batch_chain_<진입>_<일자>.md, .csv
  csv 열 = 순번, 단계, 깊이, 호출자, 호출 SP, 원문 객체, 원문 줄, 원문, 분기 안, 분기 조건, 반복 안, 상위 경로 분기,
           PROGRAM_NAME, 직전 LOG_MESSAGE, 상태
  표준 출력 마지막 줄 = JSON 요약. 원문 대조가 어긋나면 종료코드 1

판정 규칙
  호출 = 문장 첫 자리(; BEGIN THEN ELSE LOOP >> 뒤)에 오는 이름이 ( 또는 ; 로 이어지고, ( ) 다음이 ; 인 문장.
         예약어, DBMS_, UTL_, RAISE_APPLICATION_ERROR, 컬렉션 메서드(.EXTEND .DELETE .TRIM)는 뺌
  주석(--, /* */), 문자열('', q'[]')은 토큰 단계에서 뺌. 주석 처리된 호출은 행이 없음
  분기 안 = IF, ELSIF, ELSE, CASE WHEN, EXCEPTION WHEN 안. 반복 안 = FOR, WHILE, LOOP 안(분기 안과 따로 적음)
  PROGRAM_NAME, 직전 LOG_MESSAGE = 같은 단위 안에서 그 호출보다 앞선 마지막 로그 SP 호출의 1번째, 4번째 인자.
         변수면 그 앞 마지막 대입값(선언 기본값 포함). 문자열 하나가 아니면 식 원문을 적음
  펼침 = 호출 대상 원문을 찾아 같은 규칙으로 재귀. 같은 경로 안 재호출은 순환으로 적고 펼치지 않음
  원문 대조 = 진입 원문에서 --grep 패턴이 든 줄 중 줄 첫머리가 호출 이름인 줄(주석, 문자열, 선언 줄 제외)과
         추출기가 낸 진입 원문 호출 줄(패턴 일치분)을 줄 번호로 맞춤
추출 한계
  EXECUTE IMMEDIATE, DBMS_SCHEDULER, DBMS_JOB 로 부르는 동적 호출은 줄만 적고 대상은 미추적
  식 안 함수 호출(SELECT FN_X(..), v := FN_X(..))은 행에 넣지 않음
  같은 이름 오버로드는 원문 앞쪽 1개로 펼침
"""
import sys, os, io, re, csv, json, argparse, datetime, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT_DIR = os.path.join(ROOT, 'Doc', 'VMO_ROLES', 'dbeng')

LOG_SP = 'PR_SCM_SYS_LOG_BATCH'
STMT_START = {';', 'BEGIN', 'THEN', 'ELSE', 'LOOP', '>>', None}
BOUNDARY = STMT_START | {'IS', 'AS', 'DECLARE'}
KEYWORDS = set('''NULL COMMIT ROLLBACK RAISE RETURN EXIT CONTINUE CLOSE OPEN FETCH GOTO SAVEPOINT PIPE EXECUTE FORALL
FOR WHILE IF CASE BEGIN END DECLARE ELSE ELSIF WHEN THEN LOOP SELECT INSERT UPDATE DELETE MERGE LOCK SET WITH
PRAGMA EXCEPTION PROCEDURE FUNCTION CURSOR TYPE SUBTYPE'''.split())
BUILTIN_RE = re.compile(r'^(?:SYS\.)?(?:DBMS_|UTL_|APEX_|OWA_|HTP\.|HTF\.)|^RAISE_APPLICATION_ERROR$')
COLL_METHODS = {'EXTEND', 'DELETE', 'TRIM'}
DYN_RE = re.compile(r'^(?:SYS\.)?(?:DBMS_SCHEDULER\.(?:RUN_JOB|CREATE_JOB|ENABLE)|DBMS_JOB\.(?:SUBMIT|RUN))$')
IDENT = re.compile(r'[A-Za-z_][\w$#]*(?:\.[A-Za-z_][\w$#]*)*')
NUM = re.compile(r'\d+(?:\.\d+)?(?:[eE][+-]?\d+)?')
OPS2 = (':=', '=>', '<<', '>>', '||', '..', '<=', '>=', '<>', '!=', '**')
HEADER_RE = re.compile(r'(?im)^\s*(?:CREATE\s+(?:OR\s+REPLACE\s+)?(?:(?:NON)?EDITIONABLE\s+)?)?'
                       r'(PACKAGE\s+BODY|PACKAGE|PROCEDURE|FUNCTION)\s+(?:"?\w+"?\.)?"?([A-Za-z_][\w$#]*)"?')


# ---------------------------------------------------------------- 토큰
def tokenize(src):
    """(종류, 값, 줄) 목록. 종류 I=이름(대문자), S=문자열, N=숫자, O=기호. 주석은 버림"""
    toks, i, n, line = [], 0, len(src), 1
    while i < n:
        ch = src[i]
        if ch == '\n':
            line += 1; i += 1; continue
        if ch in ' \t\r\f\v':
            i += 1; continue
        if src.startswith('--', i):
            j = src.find('\n', i)
            i = n if j < 0 else j
            continue
        if src.startswith('/*', i):
            j = src.find('*/', i + 2)
            j = n if j < 0 else j + 2
            line += src.count('\n', i, j); i = j
            continue
        m = re.match(r"[nN]?[qQ]'(.)", src[i:i + 4])
        if m:
            op = m.group(1)
            cl = {'[': ']', '{': '}', '(': ')', '<': '>'}.get(op, op)
            st = i + m.end()
            j = src.find(cl + "'", st)
            j = n if j < 0 else j
            toks.append(('S', src[st:j], line))
            line += src.count('\n', i, min(n, j + 2)); i = j + 2
            continue
        if ch == "'" or (ch in 'nN' and i + 1 < n and src[i + 1] == "'"):
            k = i + 1 if ch == "'" else i + 2
            buf = []
            while k < n:
                if src[k] == "'":
                    if k + 1 < n and src[k + 1] == "'":
                        buf.append("'"); k += 2; continue
                    break
                buf.append(src[k]); k += 1
            toks.append(('S', ''.join(buf), line))
            line += src.count('\n', i, min(n, k + 1)); i = k + 1
            continue
        if ch == '"':
            j = src.find('"', i + 1)
            j = n if j < 0 else j
            toks.append(('I', src[i + 1:j], line)); i = j + 1
            continue
        m = IDENT.match(src, i + 2) if src.startswith('$$', i) else IDENT.match(src, i)
        if m:
            toks.append(('I', src[i:m.end()].upper(), line)); i = m.end()
            continue
        m = NUM.match(src, i)
        if m:
            toks.append(('N', m.group(0), line)); i = m.end()
            continue
        two = src[i:i + 2]
        if two in OPS2:
            toks.append(('O', two, line)); i += 2
            continue
        toks.append(('O', ch, line)); i += 1
    return toks


def val(t):
    return '<S>' if t[0] == 'S' else t[1]


SPACE_PAREN = {'IN', 'AND', 'OR', 'NOT', 'WHEN', 'THEN', 'ELSE', 'EXISTS', 'VALUES', 'SELECT', 'FROM', 'WHERE', 'RETURN', 'IF', 'ELSIF', 'ON', 'BY'}


def render(toks):
    """토큰 → 식 원문(문자열 안 글자는 손대지 않음). 함수 호출 ( 는 붙이고 IN ( 처럼 예약어 뒤는 띄움"""
    s, pk, pv = '', None, None
    for k, v, _ in toks:
        t = "'%s'" % v.replace("'", "''") if k == 'S' else v
        glue = (k == 'O' and v in (')', ',', '%', '.')) or (pk == 'O' and pv in ('(', '%', '.')) \
            or (k == 'O' and v == '(' and ((pk == 'I' and pv not in SPACE_PAREN) or (pk == 'O' and pv == ')')))
        s = t if not s else (s + t if glue else s + ' ' + t)
        pk, pv = k, v
    return s.strip()


def match_paren(toks, i):
    """toks[i] 가 '(' 일 때 짝 ')' 위치"""
    d = 0
    for j in range(i, len(toks)):
        if toks[j][0] == 'O':
            if toks[j][1] == '(':
                d += 1
            elif toks[j][1] == ')':
                d -= 1
                if d == 0:
                    return j
    return len(toks) - 1


def split_args(toks, a, b):
    """( a .. b ) 안 최상위 쉼표로 나눈 인자 토큰 목록"""
    args, cur, d = [], [], 0
    for t in toks[a + 1:b]:
        if t[0] == 'O' and t[1] == '(':
            d += 1
        elif t[0] == 'O' and t[1] == ')':
            d -= 1
        if d == 0 and t[0] == 'O' and t[1] == ',':
            args.append(cur); cur = []
            continue
        cur.append(t)
    if cur or args:
        args.append(cur)
    return args


# ---------------------------------------------------------------- 구문 한 번 훑기
class Parsed:
    def __init__(self, src, label):
        self.label = label
        self.lines = src.split('\n')
        self.toks = tokenize(src)
        self.units = []      # dict(name, path, line, end, pkg)
        self.calls = []      # dict(idx, name, line, unit, branch, loops, args)
        self.assigns = []    # (idx, unit, var, expr_toks)
        self.dyn = []        # (line, unit, text)
        self.pkg = None
        self._walk()

    def line_text(self, ln):
        return self.lines[ln - 1].strip() if 0 < ln <= len(self.lines) else ''

    def _cur_unit(self, st):
        for e in reversed(st):
            if e['k'] == 'SUB':
                return e['key']
        return '<ANON>'

    def _ctx(self, st):
        """가장 안쪽 SUB 위쪽 문맥 = (분기 목록, 반복 목록)"""
        top = 0
        for x in range(len(st) - 1, -1, -1):
            if st[x]['k'] == 'SUB':
                top = x
                break
        br, lp = [], []
        for e in st[top:]:
            if e['k'] in ('IF', 'CASE') and e.get('branch'):
                br.append(e['branch'])
            elif e['k'] == 'LOOP':
                lp.append(e['head'])
            if e.get('phase') == 'exc':
                br.append('EXCEPTION ' + (e.get('handler') or ''))
        return br, lp

    def _upto(self, i, stop):
        j = i
        while j < len(self.toks) and not (self.toks[j][0] == 'I' and self.toks[j][1] in stop):
            j += 1
        return j

    def _walk(self):
        T = self.toks
        st, prev, loop_head = [], None, None
        i = 0
        while i < len(T):
            k, v, ln = T[i]
            nxt = T[i + 1] if i + 1 < len(T) else ('', '', 0)
            at_start = prev in STMT_START
            if k == 'I':
                if v == 'PACKAGE' and nxt[1] == 'BODY':
                    nm = T[i + 2][1] if i + 2 < len(T) else ''
                    nm = nm.split('.')[-1]
                    self.pkg = nm
                    st.append(dict(k='PKG', name=nm, phase='decl'))
                    i += 3; prev = nm; continue
                if v == 'PACKAGE' and prev in (None, ';', '/', 'REPLACE', 'EDITIONABLE', 'NONEDITIONABLE', 'CREATE'):
                    nm = nxt[1].split('.')[-1]
                    st.append(dict(k='PKGSPEC', name=nm, phase='decl'))
                    i += 2; prev = nm; continue
                if v in ('PROCEDURE', 'FUNCTION') and nxt[0] == 'I':
                    nm = nxt[1].split('.')[-1]
                    j, body = i + 2, False
                    while j < len(T):
                        if T[j][0] == 'O' and T[j][1] == '(':
                            j = match_paren(T, j) + 1; continue
                        if T[j][0] == 'O' and T[j][1] == ';':
                            break
                        if T[j][0] == 'I' and T[j][1] in ('IS', 'AS'):
                            body = True; break
                        j += 1
                    if body and not any(e['k'] == 'PKGSPEC' for e in st):
                        parent = [e['name'] for e in st if e['k'] in ('SUB', 'PKG')]
                        key = '.'.join(parent + [nm])
                        u = dict(name=nm, key=key, line=ln, end=None, pkg=self.pkg, depth=sum(1 for e in st if e['k'] == 'SUB'))
                        self.units.append(u)
                        st.append(dict(k='SUB', name=nm, key=key, phase='decl', unit=u))
                        i = j + 1; prev = T[j][1]; continue
                    i = j; prev = v; continue
                if v == 'DECLARE':
                    st.append(dict(k='DECL', phase='decl'))
                elif v == 'BEGIN':
                    if st and st[-1]['k'] in ('SUB', 'DECL', 'PKG') and st[-1]['phase'] == 'decl':
                        st[-1]['phase'] = 'body'
                    else:
                        st.append(dict(k='BEGIN', phase='body'))
                elif v == 'EXCEPTION' and prev in (';', 'BEGIN') and st and st[-1].get('phase') == 'body':
                    st[-1]['phase'] = 'exc'
                elif v == 'WHEN' and st and st[-1].get('phase') == 'exc' and prev in (';', 'EXCEPTION'):
                    j = self._upto(i + 1, {'THEN'})
                    st[-1]['handler'] = 'WHEN ' + render(T[i + 1:j])
                    i = j + 1; prev = 'THEN'; continue
                elif v == 'IF' and prev != 'END':
                    j = self._upto(i + 1, {'THEN'})
                    st.append(dict(k='IF', cond=render(T[i + 1:j]), branch='IF ' + render(T[i + 1:j])))
                    i = j + 1; prev = 'THEN'; continue
                elif v == 'ELSIF' and st and st[-1]['k'] == 'IF':
                    j = self._upto(i + 1, {'THEN'})
                    st[-1]['branch'] = 'ELSIF ' + render(T[i + 1:j])
                    i = j + 1; prev = 'THEN'; continue
                elif v == 'ELSE' and st and st[-1]['k'] in ('IF', 'CASE'):
                    st[-1]['branch'] = 'ELSE (%s)' % (st[-1].get('cond') or st[-1].get('sel') or '')
                elif v == 'CASE' and prev != 'END':
                    sel = render(T[i + 1:self._upto(i + 1, {'WHEN'})])
                    st.append(dict(k='CASE', sel=('CASE ' + sel).strip(), branch=None, stmt=at_start))
                elif v == 'WHEN' and st and st[-1]['k'] == 'CASE':
                    j = self._upto(i + 1, {'THEN'})
                    st[-1]['branch'] = (st[-1]['sel'] + ' WHEN ' + render(T[i + 1:j])).strip()
                    i = j + 1; prev = 'THEN'; continue
                elif v in ('FOR', 'WHILE') and at_start:
                    loop_head = i
                elif v == 'LOOP' and prev != 'END':
                    head = render(T[loop_head:i]) if loop_head is not None else ''
                    st.append(dict(k='LOOP', head=(head + ' LOOP').strip()))
                    loop_head = None
                elif v == 'END':
                    if nxt[0] == 'I' and nxt[1] in ('IF', 'LOOP', 'CASE'):
                        want = nxt[1]
                        while st:
                            e = st.pop()
                            if e['k'] == want:
                                break
                        i += 2; prev = want; continue
                    if st:
                        e = st.pop()
                        if e['k'] == 'SUB':
                            e['unit']['end'] = ln
                elif v == 'EXECUTE' and nxt[1] == 'IMMEDIATE':
                    self.dyn.append((ln, self._cur_unit(st), self.line_text(ln)))
                elif at_start and v not in KEYWORDS and nxt[0] == 'O' and nxt[1] in ('(', ';'):
                    if DYN_RE.match(v):
                        self.dyn.append((ln, self._cur_unit(st), self.line_text(ln)))
                    end = match_paren(T, i + 1) if nxt[1] == '(' else i
                    after = T[end + 1] if end + 1 < len(T) else ('', '', 0)
                    ok = nxt[1] == ';' or (after[0] == 'O' and after[1] == ';')
                    if ok and v.split('.')[-1] not in COLL_METHODS:
                        br, lp = self._ctx(st)
                        args = split_args(T, i + 1, end) if nxt[1] == '(' else []
                        self.calls.append(dict(idx=i, name=v, line=ln, unit=self._cur_unit(st), branch=br, loops=lp,
                                               args=args, builtin=bool(BUILTIN_RE.search(v))))
            if k == 'O' and v == ':=':
                b = i - 1
                while b >= 0 and val(T[b]) not in BOUNDARY:
                    b -= 1
                var = T[b + 1][1] if b + 1 < i else ''
                j = i + 1
                d = 0
                while j < len(T) and not (d == 0 and T[j][0] == 'O' and T[j][1] == ';'):
                    if T[j][0] == 'O' and T[j][1] in '()':
                        d += 1 if T[j][1] == '(' else -1
                    if d < 0:
                        break
                    j += 1
                self.assigns.append((i, self._cur_unit(st), var, T[i + 1:j]))
            prev = val(T[i])
            i += 1

    # 변수 값 = 같은 단위 안 앞선 마지막 대입
    def resolve(self, arg, idx, unit):
        if not arg:
            return ''
        if len(arg) == 1 and arg[0][0] == 'S':
            return arg[0][1]
        if len(arg) == 1 and arg[0][0] == 'I':
            nm = arg[0][1]
            last = None
            for a_idx, a_unit, var, expr in self.assigns:
                if a_idx < idx and var == nm and (a_unit == unit or unit.startswith(a_unit + '.')):
                    last = expr
            if last is not None:
                return last[0][1] if len(last) == 1 and last[0][0] == 'S' else render(last)
            return nm
        return render(arg)

    def unit_by_name(self, name, near=None):
        name = name.upper()
        cand = [u for u in self.units if u['name'] == name]
        if near:
            for u in cand:
                if u['key'].rsplit('.', 1)[0] == near.rsplit('.', 1)[0] or u['key'].startswith(near + '.'):
                    return u
        return cand[0] if cand else None


def log_args(p, call):
    args = call['args']
    named = {}
    pos = []
    for a in args:
        if len(a) >= 2 and a[0][0] == 'I' and a[1][1] == '=>':
            named[a[0][1]] = a[2:]
        else:
            pos.append(a)
    prog = named.get('P_PROGRAM_NAME', pos[0] if len(pos) > 0 else [])
    msg = named.get('P_LOG_MESSAGE', pos[3] if len(pos) > 3 else [])
    return p.resolve(prog, call['idx'], call['unit']), p.resolve(msg, call['idx'], call['unit'])


# ---------------------------------------------------------------- 원문 공급
class FolderSource:
    def __init__(self, d):
        self.dir = d
        self.idx = {}      # (이름, 종류) → 파일
        self.cache = {}
        files = []
        for ext in ('sql', 'pkb', 'pks', 'prc', 'fnc', 'pls'):
            files += glob.glob(os.path.join(d, '**', '*.' + ext), recursive=True)
        for f in sorted(files):
            txt = read_text(f)
            for m in HEADER_RE.finditer(txt):
                kind = re.sub(r'\s+', ' ', m.group(1).upper())
                self.idx.setdefault((m.group(2).upper(), kind), f)
        self.where = d

    def get(self, name, kinds):
        for kd in kinds:
            f = self.idx.get((name, kd))
            if f:
                if f not in self.cache:
                    self.cache[f] = Parsed(read_text(f), os.path.relpath(f, ROOT).replace('\\', '/'))
                return self.cache[f]
        return None

    def spec_order(self, name):
        p = self.get(name, ['PACKAGE'])
        if not p:
            return None
        return [t[1] for a, t in zip(p.toks, p.toks[1:]) if a[0] == 'I' and a[1] in ('PROCEDURE', 'FUNCTION')]


class DbSource:
    def __init__(self, owner):
        sys.path.insert(0, HERE)
        from batch_orphan_check import connect   # 사내 ZIOUI1 접속(tools/DbConn dbconn 'tobe')
        self.conn, self.c = connect()
        self.owner = owner
        self.cache = {}
        self.where = 'ZIOUI1 ALL_SOURCE (OWNER %s)' % owner

    def _target(self, name):
        o, n = self.owner, name
        for _ in range(3):
            self.c.execute("SELECT COUNT(*) FROM all_objects WHERE owner = :o AND object_name = :n", o=o, n=n)
            if self.c.fetchone()[0]:
                return o, n
            self.c.execute("SELECT table_owner, table_name FROM all_synonyms WHERE synonym_name = :n AND owner IN (:o, 'PUBLIC') "
                           "ORDER BY DECODE(owner, 'PUBLIC', 2, 1)", n=n, o=o)
            r = self.c.fetchone()
            if not r:
                return None
            o, n = r
        return None

    def get(self, name, kinds):
        tg = self._target(name)
        if not tg:
            return None
        o, n = tg
        for kd in kinds:
            key = (o, n, kd)
            if key not in self.cache:
                self.c.execute("SELECT text FROM all_source WHERE owner = :o AND name = :n AND type = :t ORDER BY line", o=o, n=n, t=kd)
                rows = self.c.fetchall()
                self.cache[key] = Parsed(''.join((r[0] or '').rstrip('\n') + '\n' for r in rows), '%s.%s %s' % (o, n, kd)) if rows else None
            if self.cache[key]:
                return self.cache[key]
        return None

    def spec_order(self, name):
        p = self.get(name, ['PACKAGE'])
        if not p:
            return None
        return [t[1] for a, t in zip(p.toks, p.toks[1:]) if a[0] == 'I' and a[1] in ('PROCEDURE', 'FUNCTION')]


def read_text(f):
    b = open(f, 'rb').read()
    for enc in ('utf-8-sig', 'cp949'):
        try:
            return b.decode(enc).replace('\r\n', '\n')
        except UnicodeDecodeError:
            pass
    return b.decode('utf-8', 'replace').replace('\r\n', '\n')


# ---------------------------------------------------------------- 펼치기
class Chain:
    def __init__(self, srcs, depth, log_sp, with_log, max_rows):
        self.srcs, self.depth, self.with_log, self.max_rows = srcs, depth, with_log, max_rows
        self.log_sps = {x.strip().upper() for x in log_sp.split(',') if x.strip()}
        self.rows, self.missing, self.dyn, self.builtin = [], {}, [], 0
        self.seen_parsed = []
        self.truncated = False

    def locate(self, name, parsed=None, unit=None):
        """호출 이름 → (Parsed, unit) 또는 (None, 사유)"""
        nm = name.upper()
        parts = nm.split('.')
        if len(parts) == 1 and parsed is not None:
            u = parsed.unit_by_name(nm, unit)
            if u and (u['depth'] > 0 or (u['pkg'] and (unit or '').startswith(u['pkg'] + '.'))):
                return parsed, u
        if len(parts) >= 2:
            pk, sub = parts[-2], parts[-1]
            p = self.srcs.get(pk, ['PACKAGE BODY'])
            if p:
                u = p.unit_by_name(sub)
                return (p, u) if u else (None, '패키지 %s 안 %s 원문 없음' % (pk, sub))
            nm = parts[-1]
        p = self.srcs.get(nm, ['PROCEDURE', 'FUNCTION'])
        if p:
            u = p.unit_by_name(nm)
            return (p, u) if u else (None, '%s 원문 단위 못 찾음' % nm)
        return None, '원문 없음'

    def note_parsed(self, p):
        if p not in self.seen_parsed:
            self.seen_parsed.append(p)
            for ln, un, tx in p.dyn:
                self.dyn.append((p.label, ln, un, tx))

    def expand(self, p, u, depth, path, prefix, parent_br):
        self.note_parsed(p)
        last_log = None
        n = 0
        for call in [c for c in p.calls if c['unit'] == u['key']]:
            if len(self.rows) >= self.max_rows:
                self.truncated = True
                return
            is_log = call['name'].split('.')[-1] in self.log_sps
            if is_log:
                last_log = log_args(p, call)
                if not self.with_log:
                    continue
            if call['builtin']:
                self.builtin += 1
                continue
            n += 1
            step = '%s.%d' % (prefix, n) if prefix else str(n)
            row = dict(seq=len(self.rows) + 1, step=step, depth=depth, caller=u['key'], callee=call['name'], obj=p.label,
                       line=call['line'], text=p.line_text(call['line'])[:200], in_branch='Y' if call['branch'] else 'N',
                       branch=' > '.join(call['branch']), in_loop='Y' if call['loops'] else 'N',
                       up_branch='Y' if parent_br else 'N',
                       prog=last_log[0] if last_log else '', msg=last_log[1] if last_log else '', state='', entry_src=(depth == 1))
            self.rows.append(row)
            if is_log:
                row['state'] = '로그'
                continue
            if depth >= self.depth:
                row['state'] = '깊이 한도'
                continue
            tp, tu = self.locate(call['name'], p, u['key'])
            if tp is None:
                row['state'] = tu
                self.missing.setdefault(call['name'], []).append(row['seq'])
                continue
            key = (tp.label, tu['key'])
            if key in path:
                row['state'] = '순환(펼치지 않음)'
                continue
            row['state'] = '펼침'
            before = len(self.rows)
            self.expand(tp, tu, depth + 1, path | {key}, step, parent_br or bool(call['branch']))
            if len(self.rows) == before:
                row['state'] = '하위 호출 없음'


def entry_units(srcs, entry):
    """진입 이름 → [(Parsed, unit)], 원문 Parsed 목록"""
    parts = entry.upper().split('.')
    if len(parts) == 2:
        p = srcs.get(parts[0], ['PACKAGE BODY'])
        if not p:
            raise SystemExit('[ERROR] %s 패키지 본문 원문 없음 (%s)' % (parts[0], srcs.where))
        u = p.unit_by_name(parts[1])
        if not u:
            raise SystemExit('[ERROR] %s 안 %s 단위 없음' % (parts[0], parts[1]))
        return [(p, u)], [p]
    nm = parts[0]
    p = srcs.get(nm, ['PROCEDURE', 'FUNCTION'])
    if p:
        u = p.unit_by_name(nm)
        if not u:
            raise SystemExit('[ERROR] %s 원문에서 단위 못 찾음' % nm)
        return [(p, u)], [p]
    p = srcs.get(nm, ['PACKAGE BODY'])
    if not p:
        raise SystemExit('[ERROR] %s 원문 없음 (%s)' % (nm, srcs.where))
    order = srcs.spec_order(nm)
    tops = [u for u in p.units if u['depth'] == 0]
    if order:
        pub = set(order)
        tops = [u for u in tops if u['name'] in pub]
    return [(p, u) for u in tops], [p]


# ---------------------------------------------------------------- 원문 대조(끝난 기준)
def grep_check(parsed_list, rows, pattern, log_sp):
    rx = re.compile(pattern)
    head = re.compile(r'^\s*(?:(?:WHEN\s.+?\sTHEN|THEN|ELSE|BEGIN|LOOP)\s+)?((?:\w+\.){0,2}\w+)\s*(\(|;|$)', re.I)
    raw, grep_calls = 0, {}
    for p in parsed_list:
        for ln, tx in enumerate(p.lines, 1):
            if not rx.search(tx):
                continue
            raw += 1
            m = head.match(tx)
            if m and rx.search(m.group(1)) and m.group(1).upper().split('.')[-1] not in {x.strip().upper() for x in log_sp.split(',')}:
                grep_calls[(p.label, ln)] = m.group(1).upper()
    labels = {p.label for p in parsed_list}
    ext = {(r['obj'], r['line']): r['callee'] for r in rows if r['obj'] in labels and rx.search(r['callee']) and r['state'] != '로그'}
    only_grep = sorted(set(grep_calls) - set(ext))
    only_ext = sorted(set(ext) - set(grep_calls))
    return dict(pattern=pattern, raw_lines=raw, grep_call_lines=len(grep_calls), extractor_lines=len(ext),
                match=not only_grep and not only_ext and len(grep_calls) == len(ext),
                only_grep=['%s:%d %s' % (k[0], k[1], grep_calls[k]) for k in only_grep],
                only_extractor=['%s:%d %s' % (k[0], k[1], ext[k]) for k in only_ext])


# ---------------------------------------------------------------- 출력
COLS = [('seq', '순번'), ('step', '단계'), ('depth', '깊이'), ('caller', '호출자'), ('callee', '호출 SP'), ('obj', '원문 객체'),
        ('line', '원문 줄'), ('text', '원문'), ('in_branch', '분기 안'), ('branch', '분기 조건'), ('in_loop', '반복 안'),
        ('up_branch', '상위 경로 분기'), ('prog', 'PROGRAM_NAME'), ('msg', '직전 LOG_MESSAGE'), ('state', '상태')]


def md_cell(s):
    return str(s).replace('|', '\\|').replace('\n', ' ')


def write_out(entry, ch, chk, a, where, base):
    os.makedirs(a.out_dir, exist_ok=True)
    csv_p, md_p = base + '.csv', base + '.md'
    with open(csv_p, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow([h for _, h in COLS])
        for r in ch.rows:
            w.writerow([r[k] for k, _ in COLS])
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    L = ['# 배치 호출 순서 %s' % entry, '',
         '- 원문 출처: %s' % where,
         '- 추출 시각: %s' % now,
         '- 명령: `python tools/Role/dbeng/batch_chain.py %s`' % ' '.join(sys.argv[1:]),
         '- 펼친 깊이 한도 %d, 행 %d건%s, 내장 패키지 호출 제외 %d건' % (a.depth, len(ch.rows), ' (행 한도 도달, 뒤는 잘림)' if ch.truncated else '', ch.builtin),
         '- 분기 안 Y = IF, ELSIF, ELSE, CASE WHEN, EXCEPTION WHEN 안. 반복 안은 따로 적음',
         '- PROGRAM_NAME, 직전 LOG_MESSAGE = 같은 단위에서 그 호출 앞 마지막 %s 호출 인자' % a.log_sp, '',
         '## 원문 대조', '',
         '| 항목 | 값 |', '|---|---|',
         '| 대조 패턴 | %s |' % md_cell(chk['pattern']),
         '| 진입 원문에서 패턴 든 줄 | %d |' % chk['raw_lines'],
         '| 그중 줄 첫머리가 호출인 줄 | %d |' % chk['grep_call_lines'],
         '| 추출기 진입 원문 호출 줄 | %d |' % chk['extractor_lines'],
         '| 일치 | %s |' % ('일치' if chk['match'] else '불일치'), '']
    if chk['only_grep'] or chk['only_extractor']:
        L += ['- 원문에만 있음: ' + (', '.join(chk['only_grep']) or '없음'), '- 추출기에만 있음: ' + (', '.join(chk['only_extractor']) or '없음'), '']
    L += ['## 호출 순서', '', '| ' + ' | '.join(h for k, h in COLS if k != 'text') + ' |', '|' + '---|' * (len(COLS) - 1)]
    for r in ch.rows:
        L.append('| ' + ' | '.join(md_cell(r[k]) for k, _ in COLS if k != 'text') + ' |')
    L += ['', '## 원문 없는 호출', '']
    if ch.missing:
        for nm, seqs in sorted(ch.missing.items()):
            L.append('- %s: 순번 %s' % (nm, ', '.join(map(str, seqs))))
    else:
        L.append('- 없음')
    L += ['', '## 동적 호출(대상 미추적)', '']
    if ch.dyn:
        for lb, ln, un, tx in ch.dyn:
            L.append('- %s:%d (%s) `%s`' % (lb, ln, un, tx[:150].replace('`', "'")))
    else:
        L.append('- 없음')
    L += ['', '## 추출 한계', '',
          '- 식 안 함수 호출(SELECT, 대입 오른쪽)은 행에 넣지 않음',
          '- 같은 이름 오버로드는 원문 앞쪽 1개로 펼침',
          '- 주석 처리된 호출은 행이 없음', '']
    open(md_p, 'w', encoding='utf-8').write('\n'.join(L))
    return md_p, csv_p


def run(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('entry')
    ap.add_argument('--src-dir')
    ap.add_argument('--owner', default='SCM_MGR')
    ap.add_argument('--depth', type=int, default=8)
    ap.add_argument('--grep', default='PR_SCP_|PKG_SCP')
    ap.add_argument('--out-dir', default=OUT_DIR)
    ap.add_argument('--date', default=datetime.date.today().strftime('%Y%m%d'))
    ap.add_argument('--log-sp', default=LOG_SP)
    ap.add_argument('--with-log', action='store_true')
    ap.add_argument('--max-rows', type=int, default=3000)
    a = ap.parse_args(argv)
    entry = a.entry.upper()
    srcs = FolderSource(a.src_dir) if a.src_dir else DbSource(a.owner.upper())
    units, plist = entry_units(srcs, entry)
    ch = Chain(srcs, a.depth, a.log_sp, a.with_log, a.max_rows)
    multi = len(units) > 1
    for n, (p, u) in enumerate(units, 1):
        if multi:
            ch.rows.append(dict(seq=len(ch.rows) + 1, step=str(n), depth=0, caller=entry, callee=u['key'], obj=p.label, line=u['line'],
                                text=p.line_text(u['line'])[:200], in_branch='N', branch='', in_loop='N', up_branch='N', prog='', msg='',
                                state='진입 단위', entry_src=True))
        ch.expand(p, u, 1, {(p.label, u['key'])}, str(n) if multi else '', False)
    chk = grep_check(plist, ch.rows, a.grep, a.log_sp)
    base = os.path.join(a.out_dir, 'batch_chain_%s_%s' % (entry, a.date))
    md_p, csv_p = write_out(entry, ch, chk, a, srcs.where, base)
    res = dict(entry=entry, rows=len(ch.rows), missing=sorted(ch.missing), dynamic=len(ch.dyn), truncated=ch.truncated,
               check=chk, md=os.path.relpath(md_p, ROOT).replace('\\', '/'), csv=os.path.relpath(csv_p, ROOT).replace('\\', '/'))
    return res, ch


def main(argv=None):
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    res, _ = run(argv)
    print(json.dumps(res, ensure_ascii=False))
    return 0 if res['check']['match'] else 1


if __name__ == '__main__':
    sys.exit(main())
