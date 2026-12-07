#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""PowerBuilder export 소스 해석기 구현 B (Python).

계약: tools/packs/contract_v1.json asisParser.parse(srcRoot, screen)
열 정의: Doc/vm_multi_project/p0/factpack_v1.json 화면 범위 공통 열 8종
  files.csv, controls.csv, events.csv, members.csv, props.csv,
  actions.csv, endpoints.csv, grid_columns_asis.csv
형식 9종: srd srw sru srm sra srf srs srp srj
구현 A(tools/packs/asis-lang/powerbuilder/parser/*.js) 코드를 보지 않고 export 형식에서 직접 만듦.
두 구현 결과 비교(contract_v1.json 44행 crosscheck)용.

사용:
  python -u pb_parse.py --selftest
  python -u pb_parse.py --src <AS-IS 소스 루트> --screen <창 이름> --out <폴더>
  python -u pb_parse.py --file <export 파일>          (파일 1개 결과를 JSON 으로 출력)
"""
import argparse
import csv
import hashlib
import json
import os
import re
import shutil
import sys
import tempfile
from pathlib import Path

# ---------------------------------------------------------------- 계약 열
KINDS = {
    'files.csv': ['variant', 'file', 'project', 'lines', 'encoding', 'sha256', 'parse_errors', 'sln_registered'],
    'controls.csv': ['variant', 'file', 'class', 'name', 'type', 'parent', 'line'],
    'events.csv': ['variant', 'file', 'class', 'member', 'line', 'target', 'event', 'handler', 'op'],
    'members.csv': ['variant', 'file', 'class', 'member', 'kind', 'modifiers', 'params', 'line', 'end_line', 'lines'],
    'props.csv': ['variant', 'file', 'class', 'member', 'line', 'target', 'prop', 'value'],
    'actions.csv': ['screen_id', 'class', 'method', 'file', 'line', 'stmt_no', 'kind', 'target', 'value',
                    'endpoint', 'guard', 'meaning', 'raw'],
    'endpoints.csv': ['variant', 'file', 'class', 'member', 'line', 'site_kind', 'kind', 'candidate', 'key',
                      'status', 'sp_or_sql', 'objects', 'via', 'detail'],
    'grid_columns_asis.csv': ['sheet', 'column', 'source', 'class', 'ref', 'label', 'cell_type', 'combo_data_type',
                              'merge_policy', 'merge_src', 'width', 'visible', 'halign', 'decimals', 'max_length',
                              'conditions'],
}

FORMATS = {
    'srd': 'datawindow', 'srw': 'window', 'sru': 'userobject', 'srm': 'menu', 'sra': 'application',
    'srf': 'function', 'srs': 'structure', 'srp': 'pipeline', 'srj': 'project',
}
SCRIPT_EXT = ('srw', 'sru', 'srm', 'sra', 'srf', 'srs')
TRUNC_SIZE = 32770  # export 잘림 판정 크기(samwon_tool_review.md 22행)

SYSTEM_CLASSES = {
    'window', 'userobject', 'datawindow', 'menu', 'application', 'function_object', 'structure',
    'nonvisualobject', 'commandbutton', 'statictext', 'singlelineedit', 'multilineedit', 'checkbox',
    'radiobutton', 'groupbox', 'picture', 'picturebutton', 'tab', 'userobject', 'olecustomcontrol',
    'olecontrol', 'listbox', 'dropdownlistbox', 'treeview', 'listview', 'datastore', 'transaction',
    'editmask', 'hscrollbar', 'vscrollbar', 'line', 'rectangle', 'oval', 'roundrectangle', 'richtextedit',
    'dropdownpicturelistbox', 'picturelistbox', 'htrackbar', 'vtrackbar', 'hprogressbar', 'vprogressbar',
    'graph', 'animation', 'inet', 'internetresult', 'pipeline', 'connection', 'mailsession', 'dynamicstagingarea',
    'error', 'message', 'exception', 'runtimeerror', 'throwable', 'oleobject', 'contextkeyword',
}

DW_STRUCT_ELEMS = {
    'datawindow', 'header', 'summary', 'footer', 'detail', 'table', 'group', 'sparse', 'htmltable', 'htmlgen',
    'xhtmlgen', 'export.xml', 'import.xml', 'export.xhtml', 'data', 'trailer', 'header.1', 'trailer.1',
}

NAME_CH = r'[\w$#@]'
IDENT = r'[A-Za-z_\u0080-￿][\w$#@]*'
TOK = r'(?<![\w$#@])'  # 토큰 첫 글자에서만 맞춤. 긴 토큰 안 모든 위치 재시도(시간 제곱) 방지
SQLNAME = r'(?:\[[^\]]+\]|"[^"]+"|[\w$#@]+)(?:\.(?:\[[^\]]+\]|"[^"]+"|[\w$#@]+))*'

MEANING = {
    'retrieve': '조회', 'save': '저장', 'sql': 'SQL', 'sp': 'SP 선언', 'sp_exec': 'SP 실행',
    'dynamic_sql': '동적 SQL', 'dwswap': 'DW 교체', 'open': '화면 열기', 'msg': '메시지',
    'commit': '확정', 'rollback': '취소', 'connect': 'DB 연결', 'cursor': '커서', 'call': '함수 호출',
    'call_super': '상위 스크립트 호출', 'event_call': '이벤트 호출', 'return': '반환', 'assign': '대입',
    'declare': '변수 선언', 'branch': '분기', 'validate': '입력 검증', 'stmt': '기타 문장', 'close': '화면 닫기',
}

CALL_SKIP = {
    'if', 'then', 'elseif', 'and', 'or', 'not', 'return', 'choose', 'case', 'for', 'to', 'step', 'next', 'do',
    'while', 'until', 'loop', 'create', 'destroy', 'call', 'super', 'this', 'parent', 'of', 'in', 'values',
    'exists', 'count', 'sum', 'max', 'min', 'avg', 'isnull', 'coalesce', 'convert', 'cast', 'select', 'from',
    'where', 'event', 'trigger', 'post', 'dynamic', 'using', 'into',
}

DECL_TYPES = (
    'string', 'long', 'integer', 'int', 'decimal', 'dec', 'boolean', 'date', 'datetime', 'time', 'any', 'double',
    'real', 'blob', 'char', 'character', 'uint', 'ulong', 'unsignedinteger', 'unsignedlong', 'longlong', 'byte',
    'datawindowchild', 'datastore', 'transaction', 'window', 'dwobject', 'graphicobject', 'powerobject',
    'nonvisualobject', 'userobject', 'oleobject', 'menu',
)


def new_result():
    return {k: [] for k in KINDS}


def _row(_kind, **kw):
    return {c: ('' if kw.get(c) is None else kw.get(c)) for c in KINDS[_kind]}


def _collapse(s, limit=None):
    s = re.sub(r'\s+', ' ', s or '').strip()
    if limit and len(s) > limit:
        return s[:limit]
    return s


# ---------------------------------------------------------------- 읽기
def read_source(path):
    with open(path, 'rb') as f:
        raw = f.read()
    if raw[:2] == b'\xff\xfe':
        enc, text = 'utf-16-le', raw[2:].decode('utf-16-le', errors='replace')
    elif raw[:2] == b'\xfe\xff':
        enc, text = 'utf-16-be', raw[2:].decode('utf-16-be', errors='replace')
    elif raw[:3] == b'\xef\xbb\xbf':
        enc, text = 'utf-8-sig', raw[3:].decode('utf-8', errors='replace')
    else:
        try:
            enc, text = 'utf-8', raw.decode('utf-8')
        except UnicodeDecodeError:
            enc, text = 'cp949', raw.decode('cp949', errors='replace')
    # 줄바꿈 = CRLF, LF 만. 단독 CR 은 줄 안 문자로 둠(구현 A 와 같은 줄 번호. 개선안 20261205000556_SELF)
    text = text.replace('\r\n', '\n')
    return text, enc, raw


def count_lines(text):
    if not text:
        return 0
    return text.count('\n') + (0 if text.endswith('\n') else 1)


def strip_comments(lines):
    """// 와 /* */ 를 지움. 줄 수는 그대로 둠. 문자열 안 기호와 ~ 이스케이프를 따짐."""
    out = []
    in_block = 0
    for ln in lines:
        res = []
        i, n, quote = 0, len(ln), None
        while i < n:
            c = ln[i]
            if in_block:
                if ln.startswith('/*', i):
                    in_block += 1
                    i += 2
                elif ln.startswith('*/', i):
                    in_block -= 1
                    i += 2
                else:
                    i += 1
                continue
            if quote:
                res.append(c)
                if c == '~' and i + 1 < n:
                    res.append(ln[i + 1])
                    i += 2
                    continue
                if c == quote:
                    quote = None
                i += 1
                continue
            if c in ('"', "'"):
                quote = c
                res.append(c)
                i += 1
                continue
            if ln.startswith('//', i):
                break
            if ln.startswith('/*', i):
                in_block = 1
                i += 2
                continue
            res.append(c)
            i += 1
        out.append(''.join(res))
    return out


def _find_unquoted(s, ch, start=0):
    quote = None
    i = start
    while i < len(s):
        c = s[i]
        if quote:
            if c == '~':
                i += 2
                continue
            if c == quote:
                quote = None
        elif c in ('"', "'"):
            quote = c
        elif c == ch:
            return i
        i += 1
    return -1


def _split_unquoted(s, ch):
    parts, start = [], 0
    while True:
        idx = _find_unquoted(s, ch, start)
        if idx < 0:
            parts.append(s[start:])
            return parts
        parts.append(s[start:idx])
        start = idx + 1


def _strip_str_literals(s):
    return re.sub(r"'(?:[^'~]|~.)*'|\"(?:[^\"~]|~.)*\"", "''", s)


# ---------------------------------------------------------------- SQL
SQL_START = re.compile(
    r'^(select|insert|update|delete|declare|execute|fetch|commit|rollback|connect|disconnect|prepare|describe'
    r'|open|close)\b', re.I)


def is_sql_start(s):
    m = SQL_START.match(s)
    if not m:
        return False
    w = m.group(1).lower()
    rest = s[m.end():].lstrip()
    if w in ('open', 'close', 'update', 'delete', 'describe', 'select', 'execute', 'commit', 'rollback',
             'connect', 'disconnect', 'fetch', 'prepare'):
        if rest.startswith('(') or rest.startswith('=') or rest.startswith('.'):
            return False
    if w in ('open', 'close'):
        # SQL OPEN/CLOSE 커서 = 'open 커서이름;' 형태
        return bool(re.match(IDENT + r'\s*(;|$)', rest))
    return True


def _clean_name(n):
    return n.replace('[', '').replace(']', '').replace('"', '')


def sql_tables(sql):
    s = _strip_str_literals(sql)
    found, seen = [], set()

    def add(name):
        name = _clean_name(name)
        key = name.upper()
        if not name or key in seen:
            return
        if key in ('SELECT', 'SET', 'WHERE', 'OF', 'VALUES', 'DUAL') or name.startswith(':'):
            return
        seen.add(key)
        found.append(name)

    for m in re.finditer(r'\b(from|join|into|update)\s+(' + SQLNAME + ')', s, re.I):
        kw = m.group(1).lower()
        add(m.group(2))
        if kw == 'from':
            pos = m.end()
            while True:
                mm = re.match(r'(?:\s+(?:as\s+)?(?!where\b|group\b|order\b|having\b|union\b|inner\b|left\b'
                              r'|right\b|full\b|cross\b|join\b|on\b)[\w$#@]+)?\s*,\s*(' + SQLNAME + ')', s[pos:], re.I)
                if not mm:
                    break
                add(mm.group(1))
                pos += mm.end()
    for m in re.finditer(r'\bdelete\s+(?!from\b)(' + SQLNAME + ')', s, re.I):
        add(m.group(1))
    return found


def sql_info(stmt):
    """임베디드 SQL 1문장 → (action kind, endpoint kind, candidate, objects, via, status, detail)."""
    s = stmt.strip()
    low = s.lower()
    m = re.match(r'declare\s+(' + IDENT + r')\s+procedure\s+for\s+(' + SQLNAME + ')', s, re.I)
    if m:
        return ('sp', 'SP', _clean_name(m.group(2)), [], m.group(1), 'resolved', '')
    m = re.match(r'declare\s+(' + IDENT + r')\s+dynamic\s+(cursor|procedure)\b', s, re.I)
    if m:
        return ('dynamic_sql', 'DYNAMIC', '', [], m.group(1), 'unresolved', 'dynamic ' + m.group(2).lower())
    m = re.match(r'declare\s+(' + IDENT + r')\s+cursor\s+for\s+(.*)$', s, re.I | re.S)
    if m:
        inner = m.group(2)
        return ('sql', _first_word(inner), '', sql_tables(inner), m.group(1), 'resolved', 'cursor')
    if re.match(r'execute\s+immediate\b', low):
        return ('dynamic_sql', 'DYNAMIC', '', [], '', 'unresolved', 'execute immediate')
    if re.match(r'execute\s+dynamic\b', low):
        return ('dynamic_sql', 'DYNAMIC', '', [], '', 'unresolved', 'execute dynamic')
    m = re.match(r'execute\s+(' + IDENT + ')', s, re.I)
    if m:
        return ('sp_exec', '', '', [], m.group(1), '', '')
    if low.startswith('prepare'):
        return ('dynamic_sql', 'DYNAMIC', '', [], '', 'unresolved', 'prepare')
    if low.startswith('commit'):
        return ('commit', '', '', [], '', '', '')
    if low.startswith('rollback'):
        return ('rollback', '', '', [], '', '', '')
    if low.startswith('connect') or low.startswith('disconnect'):
        return ('connect', '', '', [], '', '', '')
    if re.match(r'(fetch|open|close|describe)\b', low):
        m = re.match(r'(?:fetch|open|close|describe)\s+(' + IDENT + ')', s, re.I)
        return ('cursor', '', '', [], m.group(1) if m else '', '', '')
    return ('sql', _first_word(s), '', sql_tables(s), '', 'resolved', '')


def _first_word(s):
    m = re.match(r'\s*\(?\s*(\w+)', s)
    return m.group(1).upper() if m else ''


# ---------------------------------------------------------------- 스크립트 문장
def logical_statements(items, tail_cut=None):
    """items = [(줄 번호, 주석 지운 코드)] → [(시작 줄, 문장)]. & 이어쓰기, SQL ; 끝, ; 나눔 처리.
    tail_cut = list 이면 잘린 파일 끝 본문: ; 없이 끝난 마지막 SQL 은 문장으로 내지 않고 (시작 줄, 문장) 을 담음."""
    stmts = []
    work = list(items)
    buf, start, mode = '', None, None
    k = 0
    while k < len(work):
        ln, code = work[k]
        k += 1
        s = code.strip()
        if not s and mode is None:
            continue
        if mode is None:
            start, buf = ln, s
            mode = 'sql' if is_sql_start(s) else 'ps'
        else:
            if buf.endswith('&'):
                buf = buf[:-1].rstrip()
            buf = (buf + ' ' + s).strip()
        if mode == 'sql':
            idx = _find_unquoted(buf, ';')
            if idx >= 0:
                stmts.append((start, buf[:idx].strip()))
                rest = buf[idx + 1:].strip()
                buf, mode = '', None
                if rest:
                    work.insert(k, (ln, rest))
            continue
        if buf.endswith('&'):
            continue
        parts = _split_unquoted(buf, ';')
        buf, mode = '', None
        for pi, part in enumerate(parts):
            p = part.strip()
            if not p:
                continue
            if is_sql_start(p) and pi == len(parts) - 1 and _find_unquoted(part, ';') < 0:
                # 줄 끝까지 ; 가 없는 SQL 시작 = 다음 줄로 이어짐
                mode, buf, start = 'sql', p, ln
                continue
            stmts.append((ln if pi else start, p))
    if buf:
        if mode == 'sql' and tail_cut is not None:
            tail_cut.append((start, buf))
        else:
            stmts.append((start, buf))
    return stmts


class GuardStack:
    def __init__(self):
        self.items = []  # [kind, subject, display, history]

    def text(self):
        return ' AND '.join(d for _, _, d, _ in self.items if d)

    def push(self, kind, subject, display):
        self.items.append([kind, subject, display, [subject] if subject else []])

    def top(self, kind):
        for it in reversed(self.items):
            if it[0] == kind:
                return it
        return None

    def pop(self, kind):
        for i in range(len(self.items) - 1, -1, -1):
            if self.items[i][0] == kind:
                del self.items[i:]
                return True
        return False


def _actions_in(text):
    """문장 1개(또는 조건식)에서 액션 목록을 뽑음: [(kind, target, value, endpoint)]."""
    out = []
    used = []
    for m in re.finditer(TOK + r'(' + IDENT + r'(?:\.' + IDENT + r'|\[[^\]]*\])*)\s*\.\s*retrieve\s*\(', text, re.I):
        args = _paren_args(text, m.end() - 1)
        out.append(('retrieve', m.group(1), args, ''))
        used.append(m.span())
    for m in re.finditer(TOK + r'(' + IDENT + r'(?:\.' + IDENT + r'|\[[^\]]*\])*)\s*\.\s*update\s*\(', text, re.I):
        out.append(('save', m.group(1), _paren_args(text, m.end() - 1), ''))
        used.append(m.span())
    m = re.match(r'^(' + IDENT + r'(?:\.' + IDENT + r')*)\s*\.\s*dataobject\s*=\s*(.+)$', text, re.I)
    if m:
        val = m.group(2).strip()
        lit = re.match(r'^(["\'])(.*)\1$', val)
        out.append(('dwswap', m.group(1), val, lit.group(2) if lit else ''))
        used.append(m.span())
    for m in re.finditer(r'\b(open|openwithparm|opensheet|opensheetwithparm|openuserobject|openuserobjectwithparm'
                         r'|openwithparam)\s*\(', text, re.I):
        args = _paren_args(text, m.end() - 1)
        parts = [a.strip() for a in _split_unquoted(args, ',')]
        out.append(('open', parts[0] if parts else '', ', '.join(parts[1:]), ''))
        used.append(m.span())
    for m in re.finditer(r'(?<![\w.])close\s*\(', text, re.I):
        out.append(('close', _paren_args(text, m.end() - 1), '', ''))
        used.append(m.span())
    for m in re.finditer(r'\bmessagebox\s*\(', text, re.I):
        out.append(('msg', '', _paren_args(text, m.end() - 1), ''))
        used.append(m.span())
    for m in re.finditer(TOK + r'(?:(' + IDENT + r'(?:\.' + IDENT + r')*)\s*\.\s*)?(triggerevent|postevent)\s*\(', text, re.I):
        out.append(('event_call', (m.group(1) or ''), _paren_args(text, m.end() - 1), ''))
        used.append(m.span())
    for m in re.finditer(TOK + r'(?:(' + IDENT + r'(?:\.' + IDENT + r')*)\s*\.\s*)?event\s+(?:trigger\s+|post\s+|dynamic\s+)*'
                         r'(' + IDENT + r')\s*\(', text, re.I):
        out.append(('event_call', ((m.group(1) or '') + '.' + m.group(2)).lstrip('.'),
                    _paren_args(text, m.end() - 1), ''))
        used.append(m.span())
    m = re.match(r'^call\s+(\S+)', text, re.I)
    if m:
        out.append(('call_super', m.group(1), '', ''))
        used.append(m.span())

    def in_used(pos):
        return any(a <= pos < b for a, b in used)

    plain = _strip_str_literals(text)
    for m in re.finditer(TOK + r'(' + IDENT + r'(?:\s*\.\s*' + IDENT + r')*)\s*\(', plain):
        if in_used(m.start()):
            continue
        name = re.sub(r'\s+', '', m.group(1))
        last = name.split('.')[-1].lower()
        if last in CALL_SKIP or last in ('retrieve', 'update', 'dataobject', 'triggerevent', 'postevent',
                                         'messagebox', 'open', 'openwithparm', 'opensheet', 'opensheetwithparm',
                                         'openuserobject', 'openuserobjectwithparm', 'close') \
                or last in DECL_TYPES:
            continue
        out.append(('call', name, _paren_args(plain, m.end() - 1), ''))
    return out


def _paren_args(text, open_idx):
    """text[open_idx] == '(' 부터 짝 괄호 안 문자열."""
    if open_idx < 0 or open_idx >= len(text) or text[open_idx] != '(':
        return ''
    end = _match_paren(text, open_idx)
    if end < 0:
        return text[open_idx + 1:].strip()
    return text[open_idx + 1:end].strip()


def _match_paren(s, j):
    depth, quote, i = 0, None, j
    while i < len(s):
        c = s[i]
        if quote:
            if c == '~':
                i += 2
                continue
            if c == quote:
                quote = None
        elif c in ('"', "'"):
            quote = c
        elif c == '(':
            depth += 1
        elif c == ')':
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def _truncated_tail(res, ctx, line, what, text):
    """잘린 파일 끝의 끝나지 않은 문장, 줄 = 사실 행 대신 미해결 표시 1행(props truncated_tail)."""
    res['props.csv'].append(_row('props.csv', variant=ctx['variant'], file=ctx['file'], **{'class': ctx['class']},
                                 line=line, target=ctx['class'] or ctx['stem'], prop='truncated_tail',
                                 value='미해결: 잘린 파일 끝 %s: %s' % (what, _collapse(text, 200))))


def analyze_body(items, ctx, method, target, res, cut=False):
    """메서드 본문 → actions, endpoints 행. ctx = 파일 정보 dict. cut = 잘린 파일 끝에서 끝 줄 없이 끝난 본문."""
    guard = GuardStack()
    no = [0]
    cls = ctx['class']

    def emit(line, kind, tgt, val, endpoint, raw, g=None):
        no[0] += 1
        res['actions.csv'].append(_row(
            'actions.csv', screen_id='', **{'class': cls}, method=method, file=ctx['file'], line=line,
            stmt_no=no[0], kind=kind, target=tgt, value=_collapse(val, 400), endpoint=endpoint,
            guard=guard.text() if g is None else g, meaning=MEANING.get(kind, kind), raw=_collapse(raw, 300)))
        if kind == 'dwswap' and endpoint:
            ctx['dw_refs'].append((endpoint, ctx['file'], line))
        if kind == 'dwswap' and not endpoint:
            res['endpoints.csv'].append(_row(
                'endpoints.csv', variant=ctx['variant'], file=ctx['file'], **{'class': cls}, member=method,
                line=line, site_kind='dataobject', kind='DW', candidate='', key=tgt, status='unresolved',
                sp_or_sql='', objects='', via=tgt, detail='dataobject 값이 변수: ' + _collapse(val, 200)))
        if kind == 'call':
            ctx['calls'].add(tgt.split('.')[-1].lower())
        if kind == 'open':
            ctx['opens'].add(tgt.lower())

    def plain_stmt(line, s, g=None):
        acts = _actions_in(s)
        if acts:
            for kind, tgt, val, ep in acts:
                emit(line, kind, tgt, val, ep, s, g)
            return
        if re.match(r'^return\b', s, re.I):
            emit(line, 'return', '', s[6:].strip(), '', s, g)
        elif re.match(r'^(?:' + '|'.join(DECL_TYPES) + r')\b\s+' + IDENT, s, re.I) and '(' not in s.split('=')[0]:
            emit(line, 'declare', '', s, '', s, g)
        elif re.match(r'^' + IDENT + r'(?:\.' + IDENT + r'|\[[^\]]*\])*\s*(=|\+=|-=)', s):
            emit(line, 'assign', s.split('=')[0].strip(), s.split('=', 1)[1].strip(), '', s, g)
        else:
            emit(line, 'stmt', '', s, '', s, g)

    tail = [] if cut else None
    stmts = logical_statements(items, tail)
    for line, s in tail or []:
        _truncated_tail(res, ctx, line, 'SQL 문장 ; 없음', s)
    for line, s in stmts:
        low = s.lower()
        if is_sql_start(s):
            akind, ekind, cand, objs, via, status, detail = sql_info(s)
            emit(line, akind, cand or via, ' '.join(objs), cand or ';'.join(objs), s)
            if ekind:
                res['endpoints.csv'].append(_row(
                    'endpoints.csv', variant=ctx['variant'], file=ctx['file'], **{'class': cls}, member=method,
                    line=line, site_kind='embedded_sql', kind=ekind, candidate=cand,
                    key=cand or '%s:%d' % (ctx['file'], line), status=status, sp_or_sql=_collapse(s, 4000),
                    objects=';'.join(objs), via=via, detail=detail))
            continue
        if re.match(r'^end\s+if\b', low):
            guard.pop('if')
            continue
        m = re.match(r'^elseif\s+(.*?)\s+then\s*$', s, re.I | re.S)
        if m:
            top = guard.top('if')
            if top:
                prev = ' | '.join(top[3])
                top[3].append(m.group(1))
                top[2] = 'NOT(%s) AND %s' % (prev, m.group(1))
            emit(line, 'branch', '', m.group(1), '', s)
            plain_cond = _actions_in(m.group(1))
            for kind, tgt, val, ep in plain_cond:
                emit(line, kind, tgt, val, ep, s)
            continue
        if low == 'else':
            top = guard.top('if')
            if top:
                top[2] = 'NOT(%s)' % ' | '.join(top[3])
            continue
        m = re.match(r'^if\s+(.*?)\s+then\b\s*(.*)$', s, re.I | re.S)
        if m:
            cond, rest = m.group(1), m.group(2).strip()
            emit(line, 'branch', '', cond, '', s)
            for kind, tgt, val, ep in _actions_in(cond):
                emit(line, kind, tgt, val, ep, s)
            if not rest:
                guard.push('if', cond, cond)
            else:
                parts = re.split(r'\s+else\s+', rest, maxsplit=1, flags=re.I)
                base = guard.text()
                g1 = (base + ' AND ' if base else '') + cond
                plain_stmt(line, parts[0].strip(), g1)
                if len(parts) > 1:
                    g2 = (base + ' AND ' if base else '') + 'NOT(%s)' % cond
                    plain_stmt(line, parts[1].strip(), g2)
            continue
        m = re.match(r'^choose\s+case\s+(.*)$', s, re.I)
        if m:
            guard.push('choose', m.group(1).strip(), '')
            emit(line, 'branch', '', 'choose case ' + m.group(1).strip(), '', s)
            continue
        m = re.match(r'^case\s+(.*)$', s, re.I)
        if m and guard.top('choose'):
            top = guard.top('choose')
            v = m.group(1).strip()
            top[2] = '%s: else' % top[1] if v.lower() == 'else' else '%s = %s' % (top[1], v)
            continue
        if re.match(r'^end\s+choose\b', low):
            guard.pop('choose')
            continue
        m = re.match(r'^for\s+(.*)$', s, re.I)
        if m:
            guard.push('loop', s, 'loop(%s)' % m.group(1).strip())
            continue
        if re.match(r'^next\b', low):
            guard.pop('loop')
            continue
        m = re.match(r'^do(?:\s+(while|until)\s+(.*))?$', s, re.I)
        if m:
            guard.push('loop', s, 'loop(%s %s)' % (m.group(1) or '', m.group(2) or '') if m.group(1) else 'loop')
            continue
        if re.match(r'^loop\b', low):
            guard.pop('loop')
            continue
        if low == 'try':
            guard.push('try', 'try', '')
            continue
        m = re.match(r'^catch\s*\((.*)\)\s*$', s, re.I)
        if m and guard.top('try'):
            guard.top('try')[2] = 'catch(%s)' % m.group(1).strip()
            continue
        if low == 'finally' and guard.top('try'):
            guard.top('try')[2] = ''
            continue
        if re.match(r'^end\s+try\b', low):
            guard.pop('try')
            continue
        if re.match(r'^(exit|continue|goto\b|halt\b)', low):
            emit(line, 'stmt', '', s, '', s)
            continue
        plain_stmt(line, s)


# ---------------------------------------------------------------- 스크립트 파일(srw sru srm sra srf srs)
RE_GLOBAL_TYPE = re.compile(r'^global\s+type\s+(' + IDENT + r')\s+from\s+([\w`]+)(?:\s+within\s+(' + IDENT + r'))?',
                            re.I)
RE_TYPE = re.compile(r'^type\s+(' + IDENT + r')\s+from\s+([\w`]+)(?:\s+within\s+(' + IDENT + r'))?', re.I)
RE_EVENT = re.compile(r'^event\s+(?:type\s+' + IDENT + r'\s+)?(' + IDENT + r'(?:::' + IDENT + r')?)\s*'
                      r'(?:\(([^)]*)\))?\s*;(.*)$', re.I | re.S)
RE_EVENT_DECL = re.compile(r'^event\s+(?:type\s+' + IDENT + r'\s+)?(' + IDENT + r')\s*(?:\(([^)]*)\))?\s*'
                           r'(?:event_id\s*=?\s*\S+\s*)?$', re.I)
RE_FUNC = re.compile(r'^(?:(public|private|protected|global)\s+)?(?:(function)\s+(' + IDENT + r')|(subroutine))\s+'
                     r'(' + IDENT + r')\s*\(([^)]*)\)\s*(?:throws\s+[\w,\s]+)?;(.*)$', re.I | re.S)
RE_ATTR = re.compile(r'^(' + IDENT + r')\s+(' + IDENT + r'(?:\.' + IDENT + r')?)\s*=\s*(.+)$')


def _unquote(v):
    v = v.strip()
    m = re.match(r'^(["\'])(.*)\1$', v, re.S)
    return dw_unescape(m.group(2)) if m else v


def parse_script(text, ctx):
    res = new_result()
    lines = text.split('\n')
    code = strip_comments(lines)
    n = len(code)
    # 잘린 파일의 마지막 비어 있지 않은 줄 = 끊긴 줄(원천 32,770바이트 파일은 끊긴 줄 뒤에도 CRLF 가 붙어 있음)
    cut_last = next((k for k in range(n - 1, -1, -1) if lines[k].strip()), -1) if ctx.get('truncated') else -1
    cls, anc, target = '', '', None
    errors = []
    meta = {'class': '', 'ancestor': '', 'dataobjects': {}, 'controls': {}}
    ctx.setdefault('dw_refs', [])
    ctx.setdefault('calls', set())
    ctx.setdefault('opens', set())
    ctx['class'] = ''

    def find_end(i, pats):
        for j in range(i + 1, n):
            t = code[j].strip().lower()
            if any(re.match(p, t) for p in pats):
                return j
        errors.append('끝 줄 없음: %d행 %s' % (i + 1, code[i].strip()[:40]))
        return n

    def prop(line, tgt, name, value, member=''):
        res['props.csv'].append(_row('props.csv', variant=ctx['variant'], file=ctx['file'], **{'class': cls},
                                     member=member, line=line, target=tgt, prop=name, value=_collapse(value, 400)))

    def member(name, kind, mods, params, line, end):
        res['members.csv'].append(_row('members.csv', variant=ctx['variant'], file=ctx['file'], **{'class': cls},
                                       member=name, kind=kind, modifiers=mods, params=_collapse(params), line=line,
                                       end_line=end, lines=(end - line + 1) if end else ''))

    i = 0
    while i < n:
        raw = lines[i].strip()
        s = code[i].strip()
        low = s.lower()
        ln = i + 1
        if i == cut_last:
            # 잘린 파일 끝에서 중간에 끊긴 줄 = 사실로 읽지 않고 미해결 표시 1행
            ctx['class'] = cls
            _truncated_tail(res, ctx, ln, '끊긴 줄', lines[i])
            break
        if raw.startswith('$PBExportHeader$'):
            prop(ln, '', 'export_header', raw[len('$PBExportHeader$'):])
            i += 1
            continue
        if raw.startswith('$PBExportComments$'):
            prop(ln, '', 'export_comments', raw[len('$PBExportComments$'):])
            i += 1
            continue
        if not s:
            i += 1
            continue
        if low == 'forward':
            # 앞선 선언. 본 선언에서 같은 내용을 다시 읽음. 클래스 이름만 미리 잡음
            j = find_end(i, [r'^end\s+forward$'])
            for k in range(i + 1, j):
                mm = RE_GLOBAL_TYPE.match(code[k].strip())
                if mm and not cls:
                    cls = mm.group(1)
            i = j + 1
            continue
        if low == 'forward prototypes':
            i = find_end(i, [r'^end\s+prototypes$']) + 1
            continue
        if low in ('type variables', 'shared variables', 'global variables', 'variables'):
            j = find_end(i, [r'^end\s+variables$'])
            member(low.split()[0] if ' ' in low else 'variables', 'variables', '', '', ln, j + 1 if j < n else '')
            for k in range(i + 1, min(j, n)):
                t = code[k].strip()
                if t:
                    prop(k + 1, cls, 'variable', t, member=low)
            i = j + 1
            continue
        if low == 'type prototypes':
            j = find_end(i, [r'^end\s+prototypes$'])
            for k in range(i + 1, min(j, n)):
                t = code[k].strip()
                mm = re.match(r'^(?:(public|private|protected|global)\s+)?(?:function\s+' + IDENT +
                              r'|subroutine)\s+(' + IDENT + r')\s*\(([^)]*)\)(.*)$', t, re.I)
                if mm:
                    member(mm.group(2), 'external', (mm.group(1) or '').lower(), mm.group(3), k + 1, k + 1)
                    lib = re.search(r'library\s+"([^"]+)"', mm.group(4), re.I)
                    if lib:
                        prop(k + 1, mm.group(2), 'library', lib.group(1))
            i = j + 1
            continue
        m = RE_GLOBAL_TYPE.match(s)
        if m:
            cls, anc = m.group(1), m.group(2)
            ctx['class'] = cls
            meta['class'], meta['ancestor'] = cls, anc
            target = None
            j = find_end(i, [r'^end\s+type$'])
            prop(ln, cls, 'ancestor', anc)
            is_struct = anc.lower() == 'structure'
            for k in range(i + 1, min(j, n)):
                t = code[k].strip()
                if not t:
                    continue
                ma = RE_ATTR.match(t)
                if ma:
                    prop(k + 1, cls, ma.group(2), _unquote(ma.group(3)))
                    continue
                md = RE_EVENT_DECL.match(t)
                if md:
                    res['events.csv'].append(_row('events.csv', variant=ctx['variant'], file=ctx['file'],
                                                  **{'class': cls}, member=md.group(1), line=k + 1, target=cls,
                                                  event=md.group(1), handler=md.group(1), op='declare'))
                    member(md.group(1), 'event_decl', '', md.group(2) or '', k + 1, k + 1)
                    continue
                if is_struct:
                    mf = re.match(r'^(' + IDENT + r'(?:\{[^}]*\})?)\s+(' + IDENT + r')\s*(\[[^\]]*\])?\s*$', t)
                    if mf:
                        member(mf.group(2), 'field', '', mf.group(1) + (mf.group(3) or ''), k + 1, k + 1)
                    continue
            i = j + 1
            continue
        if re.match(r'^global\s+' + IDENT + r'\s+' + IDENT + r'\s*$', s, re.I):
            i += 1
            continue
        m = RE_TYPE.match(s)
        if m:
            name, ctype, parent = m.group(1), m.group(2), m.group(3) or ''
            target = name
            j = find_end(i, [r'^end\s+type$'])
            if ctype.lower() == 'structure':
                member(name, 'structure', '', '', ln, j + 1 if j < n else '')
                for k in range(i + 1, min(j, n)):
                    mf = re.match(r'^(' + IDENT + r')\s+(' + IDENT + r')\s*(\[[^\]]*\])?\s*$', code[k].strip())
                    if mf:
                        member(name + '.' + mf.group(2), 'field', '', mf.group(1) + (mf.group(3) or ''), k + 1, k + 1)
                target = None
                i = j + 1
                continue
            res['controls.csv'].append(_row('controls.csv', variant=ctx['variant'], file=ctx['file'],
                                            **{'class': cls}, name=name, type=ctype, parent=parent, line=ln))
            meta['controls'][name.lower()] = ctype
            for k in range(i + 1, min(j, n)):
                t = code[k].strip()
                if not t:
                    continue
                ma = RE_ATTR.match(t)
                if ma:
                    val = _unquote(ma.group(3))
                    prop(k + 1, name, ma.group(2), val)
                    if ma.group(2).lower() == 'dataobject' and val:
                        meta['dataobjects'][name.lower()] = val
                        ctx['dw_refs'].append((val, ctx['file'], k + 1))
                    continue
                md = RE_EVENT_DECL.match(t)
                if md:
                    res['events.csv'].append(_row('events.csv', variant=ctx['variant'], file=ctx['file'],
                                                  **{'class': cls}, member=name + '.' + md.group(1), line=k + 1,
                                                  target=name, event=md.group(1),
                                                  handler=name + '.' + md.group(1), op='declare'))
            i = j + 1
            continue
        m = re.match(r'^on\s+(' + IDENT + r'(?:\.' + IDENT + r')?)\s*$', s, re.I)
        if m:
            j = find_end(i, [r'^end\s+on$'])
            member(m.group(1), 'on', '', '', ln, j + 1 if j < n else '')
            i = j + 1
            continue
        m = RE_EVENT.match(s)
        if m:
            ev = m.group(1)
            tgt = target or cls
            if '::' in ev:
                tgt, ev = ev.split('::', 1)
            method = ev if tgt == cls else '%s.%s' % (tgt, ev)
            j = find_end(i, [r'^end\s+event$'])
            res['events.csv'].append(_row('events.csv', variant=ctx['variant'], file=ctx['file'], **{'class': cls},
                                          member=method, line=ln, target=tgt, event=ev, handler=method, op='script'))
            member(method, 'event', '', m.group(2) or '', ln, j + 1 if j < n else '')
            items = [(ln, m.group(3))] + [(k + 1, code[k]) for k in range(i + 1, min(j, n))]
            analyze_body(items, ctx, method, tgt, res, cut=bool(ctx.get('truncated')) and j >= n)
            i = j + 1
            continue
        m = RE_FUNC.match(s)
        if m:
            mods = (m.group(1) or '').lower()
            kind = 'function' if m.group(2) else 'subroutine'
            name = m.group(5)
            j = find_end(i, [r'^end\s+function$', r'^end\s+subroutine$'])
            member(name, kind, mods, m.group(6), ln, j + 1 if j < n else '')
            if m.group(3):
                prop(ln, name, 'returns', m.group(3), member=name)
            items = [(ln, m.group(7))] + [(k + 1, code[k]) for k in range(i + 1, min(j, n))]
            analyze_body(items, ctx, name, cls, res, cut=bool(ctx.get('truncated')) and j >= n)
            i = j + 1
            continue
        m = RE_EVENT_DECL.match(s)
        if m:
            res['events.csv'].append(_row('events.csv', variant=ctx['variant'], file=ctx['file'], **{'class': cls},
                                          member=m.group(1), line=ln, target=target or cls, event=m.group(1),
                                          handler=m.group(1), op='declare'))
            i += 1
            continue
        if not cls:
            mm = RE_GLOBAL_TYPE.match(s)
            if mm:
                cls = mm.group(1)
        errors.append('해석 못한 줄: %d행 %s' % (ln, s[:40]))
        i += 1
    meta['errors'] = errors
    meta['class'] = meta['class'] or cls
    return res, meta


# ---------------------------------------------------------------- DataWindow 구문(srd, srp)
def dw_unescape(s):
    out, i = [], 0
    while i < len(s):
        c = s[i]
        if c == '~' and i + 1 < len(s):
            d = s[i + 1]
            mp = {'"': '"', "'": "'", 't': '\t', 'n': '\n', 'r': '\r', '~': '~', 'f': '\f', 'v': '\v', 'b': '\b'}
            if d in mp:
                out.append(mp[d])
                i += 2
                continue
            if d.isdigit() and i + 3 < len(s) and s[i + 1:i + 4].isdigit():
                out.append(chr(int(s[i + 1:i + 4])))
                i += 4
                continue
            out.append(d)
            i += 2
            continue
        out.append(c)
        i += 1
    return ''.join(out)


def _read_quoted(s, j):
    q = s[j]
    i = j + 1
    buf = []
    while i < len(s):
        c = s[i]
        if c == '~' and i + 1 < len(s):
            buf.append(s[i:i + 2])
            i += 2
            continue
        if c == q:
            return dw_unescape(''.join(buf)), i + 1
        buf.append(c)
        i += 1
    return dw_unescape(''.join(buf)), i


def dw_parse_attrs(s):
    """요소 괄호 안 문자열 → [(key, value)]. value 가 하위 묶음이면 ('(', 안쪽 원문)."""
    attrs = []
    i, n = 0, len(s)
    key_re = re.compile(r'[A-Za-z_][\w.]*')
    while i < n:
        while i < n and (s[i].isspace() or s[i] == ','):
            i += 1
        if i >= n:
            break
        m = key_re.match(s, i)
        if not m:
            if s[i] == '(':
                end = _match_paren(s, i)
                end = n - 1 if end < 0 else end
                attrs.append(('', ('(', s[i + 1:end])))
                i = end + 1
                continue
            if s[i] in ('"', "'"):
                v, i = _read_quoted(s, i)
                attrs.append(('', v))
                continue
            i += 1
            continue
        key = m.group(0)
        j = m.end()
        while j < n and s[j] in ' \t\n':
            j += 1
        if j < n and s[j] == '=':
            j += 1
            while j < n and s[j] in ' \t\n':
                j += 1
            if j < n and s[j] in ('"', "'"):
                v, j = _read_quoted(s, j)
            elif j < n and s[j] == '(':
                end = _match_paren(s, j)
                end = n - 1 if end < 0 else end
                v = ('(', s[j + 1:end])
                j = end + 1
            else:
                k = j
                depth = 0
                while k < n:
                    c = s[k]
                    if c == '(':
                        depth += 1
                    elif c == ')':
                        if depth == 0:
                            break
                        depth -= 1
                    elif depth == 0 and (c.isspace() or c == ','):
                        break
                    k += 1
                v = s[j:k]
                j = k
            attrs.append((key, v))
        elif j < n and s[j] == '(':
            end = _match_paren(s, j)
            end = n - 1 if end < 0 else end
            attrs.append((key, ('(', s[j + 1:end])))
            j = end + 1
        else:
            attrs.append((key, ''))
        i = j
    return attrs


def dw_elements(text, offset=0):
    """최상위 요소 [(이름, attrs, 줄)]."""
    elems = []
    i, n = 0, len(text)
    name_re = re.compile(r'(?<![\w.])([A-Za-z_][\w.]*)\s*\(')
    while i < n:
        m = name_re.search(text, i)
        if not m:
            break
        start = m.start()
        po = m.end() - 1
        end = _match_paren(text, po)
        line = text.count('\n', 0, start) + 1 + offset
        if end < 0:
            elems.append((m.group(1), dw_parse_attrs(text[po + 1:]), line, False))
            break
        elems.append((m.group(1), dw_parse_attrs(text[po + 1:end]), line, True))
        i = end + 1
    return elems


def _attr_dict(attrs):
    d = {}
    for k, v in attrs:
        d.setdefault(k.lower(), v)
    return d


def _sval(v):
    return v[1] if isinstance(v, tuple) else (v or '')


def _base_cond(v):
    v = _sval(v)
    if '\t' in v:
        b, c = v.split('\t', 1)
        return b.strip().strip('"'), c.strip()
    return v, ''


def _dw_header(text, res, ctx):
    body_start = 0
    lines = text.split('\n')
    for idx, ln in enumerate(lines):
        t = ln.strip()
        if t.startswith('$PBExportHeader$'):
            res['props.csv'].append(_row('props.csv', variant=ctx['variant'], file=ctx['file'], **{'class': ctx['class']},
                                         line=idx + 1, target='', prop='export_header',
                                         value=t[len('$PBExportHeader$'):]))
            body_start = idx + 1
        elif t.startswith('$PBExportComments$'):
            res['props.csv'].append(_row('props.csv', variant=ctx['variant'], file=ctx['file'], **{'class': ctx['class']},
                                         line=idx + 1, target='', prop='export_comments',
                                         value=t[len('$PBExportComments$'):]))
            body_start = idx + 1
        else:
            break
    return body_start, '\n'.join(lines[body_start:])


def pbselect_tables(s):
    out, seen = [], set()
    for m in re.finditer(r'TABLE\s*\(\s*NAME\s*=\s*"([^"]+)"', s, re.I):
        if m.group(1).upper() not in seen:
            seen.add(m.group(1).upper())
            out.append(m.group(1))
    return out


def _sp_name(proc):
    m = re.search(r'\bexec(?:ute)?\s+(' + SQLNAME + ')', proc, re.I)
    return _clean_name(m.group(1)) if m else ''


def parse_srd(text, ctx):
    res = new_result()
    dw = ctx['stem']
    ctx['class'] = dw
    ctx.setdefault('dw_refs', [])
    errors = []
    meta = {'class': dw, 'ancestor': '', 'errors': errors, 'dataobjects': {}, 'controls': {}}
    offset, body = _dw_header(text, res, ctx)

    def prop(line, tgt, name, value):
        res['props.csv'].append(_row('props.csv', variant=ctx['variant'], file=ctx['file'], **{'class': dw},
                                     line=line, target=tgt, prop=name, value=_collapse(value, 400)))

    m = re.search(r'^\s*release\s+([\d.]+)\s*;', body, re.I | re.M)
    if m:
        prop(body.count('\n', 0, m.start()) + 1 + offset, dw, 'release', m.group(1))
        body_elems = body[:m.start()] + ' ' * (m.end() - m.start()) + body[m.end():]
    else:
        errors.append('release 줄 없음')
        body_elems = body
    elems = dw_elements(body_elems, offset)
    columns, controls, table = [], [], None
    for name, attrs, line, closed in elems:
        if not closed:
            errors.append('괄호 짝 없음: %d행 %s' % (line, name))
        lname = name.lower()
        if lname == 'table':
            table = (attrs, line)
            for k, v in attrs:
                if k.lower() == 'column' and isinstance(v, tuple):
                    columns.append(_attr_dict(dw_parse_attrs(v[1])))
            continue
        if lname in DW_STRUCT_ELEMS or lname.startswith('group'):
            continue
        d = _attr_dict(attrs)
        controls.append((lname, d, line))

    # table: SQL, SP, Update, 인자
    sql_text, sp, tables, kind, detail = '', '', [], '', ''
    if table:
        td = _attr_dict(table[0])
        tline = table[1]
        ret = _sval(td.get('retrieve', ''))
        proc = _sval(td.get('procedure', ''))
        upd = _sval(td.get('update', ''))
        if ret:
            sql_text = ret
            if re.match(r'\s*PBSELECT\s*\(', ret, re.I):
                kind, detail, tables = 'SELECT', 'PBSELECT', pbselect_tables(ret)
            else:
                kind, tables = _first_word(ret), sql_tables(ret)
        if proc:
            sp = _sp_name(proc)
            sql_text = sql_text or proc
            kind = 'SP'
        if kind:
            res['endpoints.csv'].append(_row(
                'endpoints.csv', variant=ctx['variant'], file=ctx['file'], **{'class': dw}, member='', line=tline,
                site_kind='datawindow', kind=kind, candidate=sp or dw, key=dw,
                status='resolved' if (sp or tables) else 'unresolved', sp_or_sql=_collapse(sql_text, 4000),
                objects=';'.join(tables), via=dw, detail=detail))
            prop(tline, dw, 'sql_kind', detail or kind)
        else:
            prop(tline, dw, 'sql_kind', '없음')
        if upd:
            prop(tline, dw, 'update', upd)
            res['endpoints.csv'].append(_row(
                'endpoints.csv', variant=ctx['variant'], file=ctx['file'], **{'class': dw}, member='', line=tline,
                site_kind='datawindow_update', kind='UPDATE', candidate=upd, key=dw, status='resolved',
                sp_or_sql='', objects=upd, via=dw, detail='updatewhere=%s' % _sval(td.get('updatewhere', ''))))
        args = td.get('arguments')
        if isinstance(args, tuple):
            for am in re.finditer(r'\(\s*"([^"]*)"\s*,\s*([\w]+)', args[1]):
                prop(tline, dw, 'argument', '%s %s' % (am.group(1), am.group(2)))

    # 컨트롤
    by_name = {}
    for etype, d, line in controls:
        nm = _sval(d.get('name', '')) or '%s_%d' % (etype, line)
        by_name.setdefault(nm.lower(), []).append((etype, d, line))
        res['controls.csv'].append(_row('controls.csv', variant=ctx['variant'], file=ctx['file'], **{'class': dw},
                                        name=nm, type=etype, parent=_sval(d.get('band', '')), line=line))
        meta['controls'][nm.lower()] = etype
        if etype == 'button':
            prop(line, nm, 'text', _sval(d.get('text', '')))
            vis, cond = _base_cond(d.get('visible', '1'))
            prop(line, nm, 'visible', vis + (' / ' + cond if cond else ''))
        if etype == 'report' or 'dataobject' in d:
            sub = _sval(d.get('dataobject', ''))
            if sub:
                prop(line, nm, 'dataobject', sub)
                ctx['dw_refs'].append((sub, ctx['file'], line))

    def label_of(col):
        for etype, d, line in by_name.get((col + '_t').lower(), []):
            if etype == 'text':
                return _sval(d.get('text', ''))
        return ''

    def cell_type(d):
        keys = [k for k in d]
        for pre, nm in (('dddw.', 'dddw'), ('ddlb.', 'ddlb'), ('checkbox.', 'checkbox'),
                        ('radiobuttons.', 'radio'), ('editmask.', 'editmask'), ('edit.', 'edit')):
            if any(k.startswith(pre) for k in keys):
                return nm
        return 'edit' if d else ''

    def conds(d):
        out = []
        for k, v in d.items():
            b, c = _base_cond(v)
            if c:
                out.append('%s:%s' % (k, c))
        return ' | '.join(out)

    halign = {'0': 'left', '1': 'right', '2': 'center', '3': 'justify'}
    col_ctrls = {}
    for etype, d, line in controls:
        if etype == 'column':
            cid = _sval(d.get('id', ''))
            # 같은 열 id 표시 컨트롤이 여럿이면 보이는 컨트롤(visible 기본값 0 아님) 우선, 없으면 첫 컨트롤
            shown = _base_cond(d.get('visible', '1'))[0] != '0'
            prev = col_ctrls.get(cid)
            if prev is None or (shown and not prev[2]):
                col_ctrls[cid] = (d, line, shown)
    for idx, c in enumerate(columns, 1):
        cname = _sval(c.get('name', '')) or 'col%d' % idx
        ctype = _sval(c.get('type', ''))
        ctl = col_ctrls.get(str(idx))
        d, line = (ctl[:2] if ctl else ({}, ''))
        dec = re.match(r'decimal\((\d+)\)', ctype, re.I)
        clen = re.match(r'char\((\d+)\)', ctype, re.I)
        lim = _sval(d.get('edit.limit', '')) or _sval(d.get('editmask.limit', '')) or _sval(d.get('dddw.limit', ''))
        max_len = lim if lim and lim != '0' else (clen.group(1) if clen else '')
        vis, _ = _base_cond(d.get('visible', '1')) if d else ('', '')
        combo = _sval(d.get('dddw.name', '')) or ('values' if (_sval(c.get('values', '')) or 'ddlb.limit' in d) else '')
        res['grid_columns_asis.csv'].append(_row(
            'grid_columns_asis.csv', sheet=dw, column=cname, source=_sval(c.get('dbname', '')), **{'class': 'column'},
            ref='%s:%s' % (ctx['file'], line), label=label_of(cname), cell_type=cell_type(d) if d else '',
            combo_data_type=combo, merge_policy='', merge_src='', width=_base_cond(d.get('width', ''))[0] if d else '',
            visible=vis, halign=halign.get(_base_cond(d.get('alignment', ''))[0], '') if d else '',
            decimals=dec.group(1) if dec else '', max_length=max_len, conditions=conds(d) if d else ''))
        if _sval(c.get('key', '')).lower() == 'yes':
            prop(table[1] if table else '', cname, 'key', 'yes')
        val = _sval(c.get('validation', ''))
        if val:
            res['actions.csv'].append(_row(
                'actions.csv', screen_id='', **{'class': dw}, method='column:' + cname, file=ctx['file'],
                line=table[1] if table else '', stmt_no=idx, kind='validate', target=cname, value=_collapse(val, 400),
                endpoint=dw, guard='', meaning=MEANING['validate'], raw=_collapse(_sval(c.get('validationmsg', '')), 300)))
    for etype, d, line in controls:
        if etype != 'compute':
            continue
        nm = _sval(d.get('name', '')) or 'compute_%d' % line
        res['grid_columns_asis.csv'].append(_row(
            'grid_columns_asis.csv', sheet=dw, column=nm, source=_sval(d.get('expression', '')), **{'class': 'compute'},
            ref='%s:%s' % (ctx['file'], line), label=label_of(nm), cell_type='compute', combo_data_type='',
            merge_policy='', merge_src='', width=_base_cond(d.get('width', ''))[0], visible=_base_cond(d.get('visible', '1'))[0],
            halign=halign.get(_base_cond(d.get('alignment', ''))[0], ''), decimals='', max_length='', conditions=conds(d)))
    if table is None:
        errors.append('table 요소 없음')
    return res, meta


def parse_srp(text, ctx):
    res = new_result()
    pn = ctx['stem']
    ctx['class'] = pn
    ctx.setdefault('dw_refs', [])
    errors = []
    meta = {'class': pn, 'ancestor': '', 'errors': errors, 'dataobjects': {}, 'controls': {}}
    offset, body = _dw_header(text, res, ctx)
    src_name = ''
    for name, attrs, line, closed in dw_elements(body, offset):
        if not closed:
            errors.append('괄호 짝 없음: %d행 %s' % (line, name))
        lname = name.lower()
        d = _attr_dict(attrs)
        if lname == 'pipeline':
            for k, v in attrs:
                if k:
                    res['props.csv'].append(_row('props.csv', variant=ctx['variant'], file=ctx['file'],
                                                 **{'class': pn}, line=line, target=pn, prop=k, value=_sval(v)))
        elif lname == 'source':
            src_name = _sval(d.get('name', ''))
        elif lname == 'retrieve':
            st = _sval(d.get('statement', ''))
            if re.match(r'\s*PBSELECT\s*\(', st, re.I):
                tabs, detail = pbselect_tables(st), 'PBSELECT'
            else:
                tabs, detail = sql_tables(st), ''
            res['endpoints.csv'].append(_row(
                'endpoints.csv', variant=ctx['variant'], file=ctx['file'], **{'class': pn}, line=line,
                site_kind='pipeline_source', kind='SELECT', candidate=src_name or pn, key=pn,
                status='resolved' if tabs else 'unresolved', sp_or_sql=_collapse(st, 4000), objects=';'.join(tabs),
                via=pn, detail=detail))
        elif lname == 'destination':
            dest = _sval(d.get('name', ''))
            res['endpoints.csv'].append(_row(
                'endpoints.csv', variant=ctx['variant'], file=ctx['file'], **{'class': pn}, line=line,
                site_kind='pipeline_destination', kind='INSERT', candidate=dest, key=pn,
                status='resolved' if dest else 'unresolved', sp_or_sql='', objects=dest, via=pn, detail=''))
            for k, v in attrs:
                if k.lower() == 'column' and isinstance(v, tuple):
                    cd = _attr_dict(dw_parse_attrs(v[1]))
                    res['members.csv'].append(_row(
                        'members.csv', variant=ctx['variant'], file=ctx['file'], **{'class': pn},
                        member=_sval(cd.get('name', '')), kind='field', modifiers='',
                        params=_sval(cd.get('dbtype', '')) or _sval(cd.get('type', '')), line=line, end_line=line,
                        lines=1))
    return res, meta


def parse_srj(text, ctx):
    res = new_result()
    pj = ctx['stem']
    ctx['class'] = pj
    meta = {'class': pj, 'ancestor': '', 'errors': [], 'dataobjects': {}, 'controls': {}, 'objects': []}
    for idx, ln in enumerate(text.split('\n'), 1):
        t = ln.strip()
        if not t:
            continue
        if t.startswith('$PBExportHeader$'):
            k, v = 'export_header', t[len('$PBExportHeader$'):]
        elif t.startswith('$PBExportComments$'):
            k, v = 'export_comments', t[len('$PBExportComments$'):]
        else:
            m = re.match(r'^([A-Za-z]+)\s*:(.*)$', t)
            if not m:
                meta['errors'].append('해석 못한 줄: %d행' % idx)
                continue
            k, v = m.group(1).upper(), m.group(2)
            if k == 'OBJ':
                parts = [p.strip() for p in v.split(',')]
                if len(parts) >= 2:
                    meta['objects'].append(parts[1].lower())
        res['props.csv'].append(_row('props.csv', variant=ctx['variant'], file=ctx['file'], **{'class': pj},
                                     line=idx, target=pj, prop=k, value=v))
    return res, meta


# ---------------------------------------------------------------- 파일 1개
def parse_file(path, src_root=None, variant='current', registered=None):
    p = Path(path)
    ext = p.suffix.lower().lstrip('.')
    if ext not in FORMATS:
        raise ValueError('형식 아님: ' + str(path))
    text, enc, raw = read_source(p)
    root = Path(src_root) if src_root else p.parent
    try:
        rel = p.resolve().relative_to(Path(root).resolve()).as_posix()
    except ValueError:
        rel = p.name
    ctx = {'file': rel, 'variant': variant, 'stem': p.stem, 'class': p.stem, 'ext': ext,
           'dw_refs': [], 'calls': set(), 'opens': set(), 'truncated': len(raw) == TRUNC_SIZE}
    if ext == 'srd':
        res, meta = parse_srd(text, ctx)
    elif ext == 'srp':
        res, meta = parse_srp(text, ctx)
    elif ext == 'srj':
        res, meta = parse_srj(text, ctx)
    else:
        res, meta = parse_script(text, ctx)
    errs = list(meta.get('errors', []))
    if len(raw) == TRUNC_SIZE:
        errs.insert(0, '원본 잘림 의심: 파일 크기 %d바이트' % TRUNC_SIZE)
        res['props.csv'].append(_row('props.csv', variant=variant, file=rel, **{'class': meta['class'] or p.stem},
                                     line='', target=p.stem, prop='truncated', value='%d bytes' % TRUNC_SIZE))
    for e in errs:
        res['props.csv'].append(_row('props.csv', variant=variant, file=rel, **{'class': meta['class'] or p.stem},
                                     line='', target=p.stem, prop='parse_error', value=e))
    project = Path(rel).parent.as_posix()
    res['files.csv'].append(_row('files.csv', variant=variant, file=rel, project='' if project == '.' else project,
                                 lines=count_lines(text), encoding=enc, sha256=hashlib.sha256(raw).hexdigest(),
                                 parse_errors=len(errs),
                                 sln_registered='' if registered is None else ('Y' if p.stem.lower() in registered else 'N')))
    meta['format'] = FORMATS[ext]
    meta['ctx'] = ctx
    return res, meta


# ---------------------------------------------------------------- 화면 1개(계약 parse)
def index_sources(src_root):
    idx = {}
    for dp, _dn, fns in os.walk(src_root):
        for fn in fns:
            stem, ext = os.path.splitext(fn)
            ext = ext.lower().lstrip('.')
            if ext in FORMATS:
                idx.setdefault(stem.lower(), {}).setdefault(ext, os.path.join(dp, fn))
    return idx


def parse(src_root, screen):
    """asisParser.parse(srcRoot, screen) → {kind: [행]}."""
    idx = index_sources(src_root)
    registered = None
    srjs = [v['srj'] for v in idx.values() if 'srj' in v]
    out = new_result()
    done = set()
    metas = []

    def add(res):
        for k, rows in res.items():
            out[k].extend(rows)

    for pj in srjs:
        res, meta = parse_file(pj, src_root, 'project')
        registered = (registered or set()) | set(meta.get('objects', []))
        metas.append(meta)
        add(res)
        done.add(Path(pj).resolve())

    def unresolved(site, cand, via, detail, file='', line=''):
        out['endpoints.csv'].append(_row('endpoints.csv', variant='current', file=file, **{'class': screen},
                                         member='', line=line, site_kind=site, kind=site.upper(), candidate=cand,
                                         key=cand, status='unresolved', sp_or_sql='', objects='', via=via,
                                         detail=detail))

    def run(path, variant):
        rp = Path(path).resolve()
        if rp in done:
            return None
        done.add(rp)
        res, meta = parse_file(path, src_root, variant, registered)
        add(res)
        metas.append(meta)
        return meta

    ent = idx.get(screen.lower(), {})
    main = next((ent[e] for e in SCRIPT_EXT if e in ent), None)
    if not main:
        unresolved('screen', screen, '', '화면 파일 없음')
        return out
    m0 = run(main, 'current')
    # 상속 사슬
    anc, guard = m0['ancestor'], 0
    while anc and guard < 50:
        guard += 1
        a = idx.get(anc.lower(), {})
        ap = next((a[e] for e in SCRIPT_EXT if e in a), None)
        if not ap:
            if anc.lower() not in SYSTEM_CLASSES:
                unresolved('inherit', anc, m0['class'], '상위 클래스 export 없음')
            break
        am = run(ap, 'ancestor')
        if not am:
            break
        anc = am['ancestor']
    # DW 와 전역 함수(호출 사슬 끝까지)
    pending = True
    while pending:
        pending = False
        for meta in list(metas):
            ctx = meta['ctx']
            for dwname, f, line in list(ctx.get('dw_refs', [])):
                e = idx.get(dwname.lower(), {})
                if 'srd' in e:
                    if run(e['srd'], 'datawindow'):
                        pending = True
                elif not ctx.get('_dw_missing_' + dwname.lower()):
                    ctx['_dw_missing_' + dwname.lower()] = True
                    unresolved('dataobject', dwname, ctx['class'], 'DataWindow export 없음', f, line)
            for fn in list(ctx.get('calls', set())):
                e = idx.get(fn, {})
                if 'srf' in e and run(e['srf'], 'function'):
                    pending = True
    # 화면ID, DW 연결, 열리는 창
    dwmap = {}
    for meta in metas:
        for c, d in meta.get('dataobjects', {}).items():
            dwmap.setdefault(c, d)
    for r in out['actions.csv']:
        r['screen_id'] = screen
        if r['kind'] in ('retrieve', 'save') and not r['endpoint']:
            t = r['target'].split('.')[0].lower()
            if t in ('this', ''):
                t = r['method'].split('.')[0].lower() if '.' in r['method'] else ''
            r['endpoint'] = dwmap.get(t, '')
        if r['kind'] == 'open' and not r['endpoint']:
            e = idx.get(r['target'].lower(), {})
            ep = next((e[x] for x in SCRIPT_EXT if x in e), None)
            if ep:
                try:
                    r['endpoint'] = Path(ep).resolve().relative_to(Path(src_root).resolve()).as_posix()
                except ValueError:
                    r['endpoint'] = Path(ep).name
    return out


def write_csvs(out, folder):
    os.makedirs(folder, exist_ok=True)
    for k, cols in KINDS.items():
        with open(os.path.join(folder, k), 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.DictWriter(f, fieldnames=cols)
            w.writeheader()
            for r in out.get(k, []):
                w.writerow(r)


# ---------------------------------------------------------------- 자기 시험
FIX = {}
FIX['w_t_main.srw'] = '''$PBExportHeader$w_t_main.srw
$PBExportComments$시험 메인 화면
forward
global type w_t_main from w_t_base
end type
type dw_c1 from datawindow within w_t_main
end type
type dw_t1 from datawindow within w_t_main
end type
type ole_1 from olecustomcontrol within w_t_main
end type
type b_hidden from commandbutton within w_t_main
end type
end forward

global type w_t_main from w_t_base
integer width = 3000
string title = "시험 메인"
event ue_item_check ( )
dw_c1 dw_c1
dw_t1 dw_t1
ole_1 ole_1
b_hidden b_hidden
end type
global w_t_main w_t_main

type variables
string is_mode
end variables

forward prototypes
public function integer wf_check (string as_code)
end prototypes

public function integer wf_check (string as_code);// 검사 함수
if isnull(as_code) or as_code = '' then
	messagebox("확인", "코드를 입력하세요")
	return -1
end if
return 1
end function

event open;call super::open;
dw_c1.settransobject(sqlca)
dw_t1.settransobject(sqlca)
// dw_t1.retrieve('주석')
/* dw_t1.retrieve('블록')
*/
end event

event ue_retrieve;string ls_plant
ls_plant = dw_c1.getitemstring(1, "plant")
if wf_check(ls_plant) < 0 then return
dw_t1.retrieve(ls_plant, &
	"2026")
end event

event ue_save;long ll_rc
string ls_plant
if dw_t1.update() = 1 then
	commit using sqlca;
else
	rollback using sqlca;
	f_msg_err("저장 실패")
end if
DECLARE PROC1 PROCEDURE FOR SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만
	@as_plant = :ls_plant ;
EXECUTE PROC1;
INSERT INTO WEB_T_LOG (LOG_ID, MSG)
	VALUES (:ll_rc, '저장');
end event

event ue_popup;openwithparm(w_t_pop, "A")
dw_t1.dataobject = "d_t_missing"
end event

event ue_noaction;
end event

event ue_item_check;
end event

type dw_c1 from datawindow within w_t_main
integer x = 10
string dataobject = "d_t_c1"
end type

type dw_t1 from datawindow within w_t_main
integer x = 10
string dataobject = "d_t_t1"
end type

event clicked;choose case dwo.name
	case "b_retrieve"
		parent.triggerevent("ue_retrieve")
end choose
end event

type ole_1 from olecustomcontrol within w_t_main
integer x = 1
end type

type b_hidden from commandbutton within w_t_main
boolean visible = false
string text = "숨김"
end type
'''

FIX['w_t_base.srw'] = '''$PBExportHeader$w_t_base.srw
forward
global type w_t_base from window
end type
end forward

global type w_t_base from window
integer width = 100
event ue_retrieve ( )
event ue_save ( )
end type
global w_t_base w_t_base

event close;f_log("close")
end event
'''

FIX['w_t_pop.srw'] = '''$PBExportHeader$w_t_pop.srw
forward
global type w_t_pop from window
end type
end forward

global type w_t_pop from window
string title = "팝업"
end type
global w_t_pop w_t_pop

event open;closewithreturn(this, message.stringparm)
end event
'''

FIX['d_t_c1.srd'] = '''$PBExportHeader$d_t_c1.srd
release 10.5;
datawindow(units=0 timer_interval=0 color=1073741824 processing=0 )
header(height=0 color="536870912" )
detail(height=100 color="536870912" )
table(column=(type=char(10) updatewhereclause=yes name=plant dbname="plant" values="A~tA/B~tB/" )
 )
text(band=detail alignment="1" text="공장" border="0" x="10" y="4" height="60" width="200" name=plant_t visible="1" )
column(band=detail id=1 alignment="0" tabsequence=10 border="5" x="220" y="4" height="60" width="300" format="[general]" name=plant ddlb.limit=0 ddlb.allowedit=no visible="1" )
'''

FIX['d_t_t1.srd'] = '''$PBExportHeader$d_t_t1.srd
release 10.5;
datawindow(units=0 processing=1 )
header(height=80 )
detail(height=80 )
table(column=(type=char(10) updatewhereclause=yes key=yes name=item_code dbname="pr_m_item.item_code" validation="len(item_code) > 0" validationmsg="~\\"품목 필수~\\"" )
 column=(type=decimal(2) updatewhereclause=yes name=qty dbname="pr_m_item.qty" )
 column=(type=char(4) updatewhereclause=yes name=plant dbname="pr_m_item.plant" )
 retrieve="SELECT a.item_code, a.qty, a.plant FROM pr_m_item a, pr_m_plant b WHERE a.plant = b.plant AND a.plant = :as_plant AND a.yyyy = :as_yyyy" update="pr_m_item" updatewhere=0 updatekeyinplace=no arguments=(("as_plant", string),("as_yyyy", string)) )
text(band=header alignment="2" text="품목" name=item_code_t x="1" y="1" height="60" width="300" )
text(band=header alignment="2" text="수량" name=qty_t x="1" y="1" height="60" width="200" )
column(band=detail id=1 alignment="0" tabsequence=10 name=item_code x="1" y="1" height="60" width="300" edit.limit=10 edit.case=upper visible="1~tif(plant='A',1,0)" )
column(band=detail id=2 alignment="1" tabsequence=20 name=qty x="1" y="1" height="60" width="200" format="#,##0.00" editmask.mask="###,##0.00" )
column(band=detail id=3 alignment="0" tabsequence=30 name=plant x="1" y="1" height="60" width="200" dddw.name=d_t_dddw_plant dddw.displaycolumn=plant_nm dddw.datacolumn=plant )
compute(band=detail alignment="1" expression="qty * 2" name=c_qty2 x="1" y="1" height="60" width="200" )
button(band=header text="새로고침" name=b_retrieve action="0" x="1" y="1" height="60" width="200" visible="0" )
report(band=detail dataobject="d_t_sub" name=r_sub x="1" y="1" height="60" width="200" )
'''.replace('~\\"', '~"')

FIX['d_t_sub.srd'] = '''$PBExportHeader$d_t_sub.srd
release 8;
datawindow(units=0 )
detail(height=80 )
table(column=(type=char(10) name=cd dbname="cm_code.cd" )
 retrieve="PBSELECT( VERSION(400) TABLE(NAME=~"cm_code~" ) COLUMN(NAME=~"cm_code.cd~")WHERE(    EXP1 =~"cm_code.grp~"   OP =~"=~"    EXP2 =~"'A'~" ) ) " )
column(band=detail id=1 name=cd x="1" y="1" height="60" width="200" )
'''

FIX['d_t_sp.srd'] = '''$PBExportHeader$d_t_sp.srd
release 5;
datawindow(units=0 )
detail(height=80 )
table(column=(type=long name=cnt dbname="cnt" )
 procedure="1 execute dbo.SP_PR_조회_목록;1 @as_plant = :as_plant" arguments=(("as_plant", string)) )
'''

FIX['f_msg_err.srf'] = '''$PBExportHeader$f_msg_err.srf
global type f_msg_err from function_object
end type

forward prototypes
global subroutine f_msg_err (string as_msg)
end prototypes

global subroutine f_msg_err (string as_msg);messagebox("오류", as_msg, StopSign!)
end subroutine
'''

FIX['u_t_dw.sru'] = '''$PBExportHeader$u_t_dw.sru
forward
global type u_t_dw from datawindow
end type
end forward

global type u_t_dw from datawindow
integer width = 400
end type
global u_t_dw u_t_dw

type prototypes
function long GetTickCount() library "kernel32.dll"
end prototypes

public function long of_retrieve ();return this.retrieve()
end function

on u_t_dw.create
end on
'''

FIX['m_t_main.srm'] = '''$PBExportHeader$m_t_main.srm
forward
global type m_t_main from menu
end type
type m_file from menu within m_t_main
end type
type m_open from menu within m_file
end type
end forward

global type m_t_main from menu
end type
global m_t_main m_t_main

type m_file from menu within m_t_main
string text = "파일"
end type

type m_open from menu within m_file
string text = "열기"
end type

event clicked;opensheet(w_t_main, w_frame, 0, Original!)
end event
'''

FIX['a_t.sra'] = '''$PBExportHeader$a_t.sra
forward
global type a_t from application
end type
global transaction sqlca
global message message
end forward

global type a_t from application
string appname = "a_t"
end type
global a_t a_t

on a_t.create
appname="a_t"
end on

event open;CONNECT USING SQLCA;
open(w_t_main)
end event
'''

FIX['s_t_parm.srs'] = '''$PBExportHeader$s_t_parm.srs
global type s_t_parm from structure
	string		s_code
	long		l_qty
	string		s_list[]
end type
'''

FIX['p_t_copy.srp'] = '''$PBExportHeader$p_t_copy.srp
$PBExportComments$복사 파이프라인
PIPELINE(source_connect=SRC,destination_connect=DST,type=replace,commit=100,errors=100,keyname="p_t_copy_x",)
SOURCE(name="pr_m_item",COLUMN(type=char,name="item_code",dbtype="char(10)",key=yes,nulls_allowed=no)
 COLUMN(type=decimal,name="qty",dbtype="decimal(15,2)",nulls_allowed=yes))
RETRIEVE(statement="PBSELECT( VERSION(400) TABLE(NAME=~"pr_m_item~" ) COLUMN(NAME=~"pr_m_item.item_code~") COLUMN(NAME=~"pr_m_item.qty~")) ")
DESTINATION(name="pr_m_item_bak",COLUMN(type=char,name="item_code",dbtype="char(10)",key=yes,nulls_allowed=no)
 COLUMN(type=decimal,name="qty",dbtype="decimal(15,2)",nulls_allowed=yes))
'''

FIX['t.srj'] = '''$PBExportHeader$t.srj
$PBExportComments$Generated Application Object
EXE:t.exe,,0,1
CMP:0,0,0,2,0,0,0
PBD:t_main.pbl,,1
OBJ:t_main.pbl,w_t_main,w
OBJ:t_main.pbl,d_t_t1,d
'''


def _find_factpack():
    here = Path(__file__).resolve()
    for p in here.parents:
        f = p / 'Doc' / 'vm_multi_project' / 'p0' / 'factpack_v1.json'
        if f.is_file():
            return f
    return None


def _line_of(fix, needle):
    for i, ln in enumerate(fix.split('\n'), 1):
        if needle in ln:
            return i
    return -1


def selftest():
    results = []

    def check(name, cond, detail=''):
        results.append((name, bool(cond), detail))

    tmp = tempfile.mkdtemp(prefix='pb_parse_selftest_')
    root = Path(tmp) / 'src'
    (root / 'sub').mkdir(parents=True)
    enc_map = {'w_t_main.srw': ('utf-8', '\r\n'), 'w_t_base.srw': ('utf-16-le-bom', '\r\n'),
               'd_t_c1.srd': ('cp949', '\r\n')}
    for name, body in FIX.items():
        enc, nl = enc_map.get(name, ('utf-8', '\n'))
        data = body.replace('\n', nl)
        target = root / ('sub' if name.startswith('d_') else '') / name
        if enc == 'utf-16-le-bom':
            raw = b'\xff\xfe' + data.encode('utf-16-le')
        else:
            raw = data.encode(enc)
        target.write_bytes(raw)

    # 1. 계약 열 = factpack_v1.json 화면 범위 열
    fp = _find_factpack()
    if fp:
        kinds = json.loads(fp.read_text(encoding='utf-8'))['kinds']
        hdr = {k['kind']: k['header'] for k in kinds if k['scope'] == 'screen'}
        bad = [k for k in KINDS if hdr.get(k) != KINDS[k]]
        check('계약 열 8종 = factpack_v1 화면 범위 열', not bad, '다름: %s' % bad)
    else:
        check('계약 열 8종 = factpack_v1 화면 범위 열', False, 'factpack_v1.json 못 찾음')

    # 2. 형식 9종 전부 처리
    seen = set()
    for f in root.rglob('*'):
        if f.is_file():
            res, meta = parse_file(f, root)
            seen.add(f.suffix.lower().lstrip('.'))
    check('형식 9종 처리', seen == set(FORMATS), '처리 %s' % sorted(seen))

    # 3. 인코딩 3종
    encs = {}
    for name in enc_map:
        p = root / ('sub' if name.startswith('d_') else '') / name
        encs[name] = parse_file(p, root)[0]['files.csv'][0]['encoding']
    check('인코딩 utf-8, utf-16-le, cp949 판별',
          encs == {'w_t_main.srw': 'utf-8', 'w_t_base.srw': 'utf-16-le', 'd_t_c1.srd': 'cp949'}, str(encs))

    out = parse(str(root), 'w_t_main')
    A = out['actions.csv']
    E = out['endpoints.csv']
    main_rows = lambda k: [r for r in out[k] if r.get('file') == 'w_t_main.srw']
    fx = FIX['w_t_main.srw']

    ctr = main_rows('controls.csv')
    check('창 컨트롤 4개(ole_1 포함)',
          sorted((r['name'], r['type']) for r in ctr) ==
          [('b_hidden', 'commandbutton'), ('dw_c1', 'datawindow'), ('dw_t1', 'datawindow'),
           ('ole_1', 'olecustomcontrol')], str([(r['name'], r['type']) for r in ctr]))
    ev = [r for r in main_rows('events.csv') if r['op'] == 'script']
    check('스크립트 이벤트 7개(액션 없는 이벤트 포함)',
          sorted(r['handler'] for r in ev) ==
          sorted(['open', 'ue_retrieve', 'ue_save', 'ue_popup', 'ue_noaction', 'ue_item_check', 'dw_t1.clicked']),
          str([r['handler'] for r in ev]))
    check('이벤트 줄 번호', any(r['handler'] == 'ue_noaction' and r['line'] == _line_of(fx, 'event ue_noaction;')
                          for r in ev), '')
    rt = [r for r in A if r['kind'] == 'retrieve' and r['file'] == 'w_t_main.srw']
    check('주석 안 조회 제외, 조회 1건', len(rt) == 1, str(len(rt)))
    check('& 이어쓰기 인자, 줄 번호, DW 연결',
          rt and '"2026"' in rt[0]['value'] and rt[0]['line'] == _line_of(fx, 'dw_t1.retrieve(ls_plant, &')
          and rt[0]['endpoint'] == 'd_t_t1', str(rt[:1]))
    sp = [r for r in E if r['kind'] == 'SP' and r['site_kind'] == 'embedded_sql']
    check('한글 든 SP 이름 전체', [r['candidate'] for r in sp] == ['SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만'],
          str([r['candidate'] for r in sp]))
    cm = [r for r in A if r['kind'] == 'commit']
    rb = [r for r in A if r['kind'] == 'rollback']
    check('분기 조건(guard)', cm and cm[0]['guard'] == 'dw_t1.update() = 1' and rb
          and rb[0]['guard'] == 'NOT(dw_t1.update() = 1)', '%s / %s' % (cm[:1], rb[:1]))
    sv = [r for r in A if r['kind'] == 'save']
    check('저장 호출 DW 연결', sv and sv[0]['endpoint'] == 'd_t_t1', str(sv[:1]))
    ins = [r for r in E if r['kind'] == 'INSERT' and r['site_kind'] == 'embedded_sql']
    check('INSERT 대상 테이블', [r['objects'] for r in ins] == ['WEB_T_LOG'], str(ins))
    op = [r for r in A if r['kind'] == 'open' and r['file'] == 'w_t_main.srw']
    check('팝업 열기(창, 인자, 파일)', op and op[0]['target'] == 'w_t_pop' and op[0]['value'] == '"A"'
          and op[0]['endpoint'] == 'w_t_pop.srw', str(op))
    single = [r for r in A if r['method'] == 'ue_retrieve' and r['kind'] == 'return']
    check('한 줄 if 의 guard', single and single[0]['guard'] == 'wf_check(ls_plant) < 0', str(single))
    hid = [r for r in out['props.csv'] if r['target'] == 'b_hidden' and r['prop'] == 'visible']
    check('숨김 버튼 속성', hid and hid[0]['value'] == 'false', str(hid))
    files = {r['file']: r['variant'] for r in out['files.csv']}
    expect = {'w_t_main.srw': 'current', 'w_t_base.srw': 'ancestor', 'sub/d_t_c1.srd': 'datawindow',
              'sub/d_t_t1.srd': 'datawindow', 'sub/d_t_sub.srd': 'datawindow', 'f_msg_err.srf': 'function',
              't.srj': 'project'}
    check('화면 묶음 파일(상속, DW, 하위 DW, 전역 함수, 프로젝트)', files == expect, str(files))
    reg = {r['file']: r['sln_registered'] for r in out['files.csv']}
    check('프로젝트 등록 여부', reg.get('w_t_main.srw') == 'Y' and reg.get('sub/d_t_c1.srd') == 'N', str(reg))
    miss = [r for r in E if r['status'] == 'unresolved' and r['site_kind'] == 'dataobject']
    check('없는 DW 미해결 표시', [r['candidate'] for r in miss] == ['d_t_missing'], str(miss))
    check('화면ID 채움', A and all(r['screen_id'] == 'w_t_main' for r in A), '')
    msg = [r for r in A if r['kind'] == 'msg']
    check('메시지 호출 2건(wf_check, f_msg_err)', len(msg) == 2, str(len(msg)))

    # DataWindow
    G = {(r['sheet'], r['column']): r for r in out['grid_columns_asis.csv']}
    t1 = [k for k in G if k[0] == 'd_t_t1']
    check('d_t_t1 컬럼 3 + 계산 1', len(t1) == 4, str(t1))
    ic = G.get(('d_t_t1', 'item_code'), {})
    check('item_code 라벨, 편집, 길이, 조건식',
          ic.get('label') == '품목' and ic.get('cell_type') == 'edit' and ic.get('max_length') == '10'
          and ic.get('visible') == '1' and ic.get('conditions') == "visible:if(plant='A',1,0)"
          and ic.get('source') == 'pr_m_item.item_code', str(ic))
    q = G.get(('d_t_t1', 'qty'), {})
    check('qty 소수, 마스크, 정렬', q.get('decimals') == '2' and q.get('cell_type') == 'editmask'
          and q.get('halign') == 'right' and q.get('label') == '수량', str(q))
    pl = G.get(('d_t_t1', 'plant'), {})
    check('plant DDDW', pl.get('cell_type') == 'dddw' and pl.get('combo_data_type') == 'd_t_dddw_plant'
          and pl.get('max_length') == '4', str(pl))
    cq = G.get(('d_t_t1', 'c_qty2'), {})
    check('계산 컬럼', cq.get('class') == 'compute' and cq.get('source') == 'qty * 2', str(cq))
    c1 = G.get(('d_t_c1', 'plant'), {})
    check('d_t_c1 DDLB, 라벨(cp949)', c1.get('cell_type') == 'ddlb' and c1.get('label') == '공장'
          and c1.get('combo_data_type') == 'values', str(c1))
    dsel = [r for r in E if r['key'] == 'd_t_t1' and r['site_kind'] == 'datawindow']
    check('DW SQL 테이블 2개', dsel and dsel[0]['objects'] == 'pr_m_item;pr_m_plant', str(dsel))
    dup = [r for r in E if r['key'] == 'd_t_t1' and r['site_kind'] == 'datawindow_update']
    check('DW Update 대상', dup and dup[0]['candidate'] == 'pr_m_item', str(dup))
    args = [r['value'] for r in out['props.csv'] if r['class'] == 'd_t_t1' and r['prop'] == 'argument']
    check('DW 조회 인자 2개', args == ['as_plant string', 'as_yyyy string'], str(args))
    val = [r for r in A if r['kind'] == 'validate']
    check('DW 입력 검증', val and val[0]['target'] == 'item_code' and val[0]['raw'] == '"품목 필수"', str(val))
    dctl = [r for r in out['controls.csv'] if r['class'] == 'd_t_t1']
    check('DW 화면 요소 8개', len(dctl) == 8, str(len(dctl)))
    btn = [r['value'] for r in out['props.csv'] if r['target'] == 'b_retrieve']
    check('DW 버튼 문구, 숨김', btn == ['새로고침', '0'], str(btn))
    sub = [r for r in E if r['key'] == 'd_t_sub']
    check('PBSELECT 테이블', sub and sub[0]['objects'] == 'cm_code' and sub[0]['detail'] == 'PBSELECT', str(sub))
    rel = {r['class']: r['value'] for r in out['props.csv'] if r['prop'] == 'release'}
    check('release 판 10.5, 8', rel.get('d_t_t1') == '10.5' and rel.get('d_t_sub') == '8', str(rel))

    # 개별 형식
    r, _ = parse_file(root / 'sub' / 'd_t_sp.srd', root)
    check('DW SP(한글, release 5)', [x['candidate'] for x in r['endpoints.csv']] == ['dbo.SP_PR_조회_목록']
          and any(x['prop'] == 'release' and x['value'] == '5' for x in r['props.csv']), str(r['endpoints.csv']))
    r, _ = parse_file(root / 'u_t_dw.sru', root)
    mk = sorted((x['member'], x['kind']) for x in r['members.csv'])
    check('sru 함수, 외부 함수, on', mk == [('GetTickCount', 'external'), ('of_retrieve', 'function'),
                                       ('u_t_dw.create', 'on')], str(mk))
    r, _ = parse_file(root / 'm_t_main.srm', root)
    check('srm 메뉴 항목과 이벤트',
          sorted((x['name'], x['parent']) for x in r['controls.csv']) == [('m_file', 'm_t_main'), ('m_open', 'm_file')]
          and [x['target'] for x in r['events.csv']] == ['m_open']
          and [x['target'] for x in r['actions.csv'] if x['kind'] == 'open'] == ['w_t_main'], '')
    r, _ = parse_file(root / 'a_t.sra', root)
    check('sra 연결, 첫 화면', sorted(x['kind'] for x in r['actions.csv']) == ['connect', 'open'],
          str([x['kind'] for x in r['actions.csv']]))
    r, _ = parse_file(root / 'f_msg_err.srf', root)
    check('srf 전역 서브루틴', [(x['member'], x['kind'], x['modifiers']) for x in r['members.csv']] ==
          [('f_msg_err', 'subroutine', 'global')], str(r['members.csv']))
    r, _ = parse_file(root / 's_t_parm.srs', root)
    check('srs 구조체 필드 3개', [(x['member'], x['params']) for x in r['members.csv']] ==
          [('s_code', 'string'), ('l_qty', 'long'), ('s_list', 'string[]')], str(r['members.csv']))
    r, _ = parse_file(root / 'p_t_copy.srp', root)
    check('srp 원본, 대상 테이블, 필드',
          sorted((x['kind'], x['objects']) for x in r['endpoints.csv']) ==
          [('INSERT', 'pr_m_item_bak'), ('SELECT', 'pr_m_item')] and len(r['members.csv']) == 2,
          str(r['endpoints.csv']))
    r, _ = parse_file(root / 't.srj', root)
    check('srj 항목', [x['prop'] for x in r['props.csv'] if x['prop'] not in ('export_header', 'export_comments')]
          == ['EXE', 'CMP', 'PBD', 'OBJ', 'OBJ'], '')
    check('해석 오류 0(정상 고정 자료)', all(x['parse_errors'] == 0 for x in out['files.csv']),
          str([(x['file'], x['parse_errors']) for x in out['files.csv'] if x['parse_errors']]))

    # 잘린 파일
    head = '$PBExportHeader$w_t_trunc.srw\nevent open;\ndw_1.retrieve()\n// '
    body = head.encode('utf-8')
    tp = root / 'w_t_trunc.srw'
    tp.write_bytes(body + b'x' * (TRUNC_SIZE - len(body)))
    r, _ = parse_file(tp, root)
    check('잘린 파일 표시', r['files.csv'][0]['parse_errors'] >= 2
          and any(x['prop'] == 'truncated' for x in r['props.csv']), str(r['files.csv']))

    # 긴 토큰(20만 글자) 문장 처리 시간
    import time
    t0 = time.time()
    _actions_in('ls_x = "' + 'a' * 200000 + '" + ' + 'b' * 200000 + ' + dw_1.retrieve()')
    el = time.time() - t0
    check('긴 토큰 문장 2초 안 처리', el < 2.0, '%.2f초' % el)

    # CSV 쓰기
    od = Path(tmp) / 'out'
    write_csvs(out, str(od))
    ok = True
    for k, cols in KINDS.items():
        with open(od / k, encoding='utf-8-sig', newline='') as f:
            rows = list(csv.reader(f))
        ok = ok and rows[0] == cols and len(rows) - 1 == len(out[k])
    check('CSV 8종 쓰기(머리글, 행 수)', ok, '')

    shutil.rmtree(tmp, ignore_errors=True)
    npass = sum(1 for _, ok_, _ in results if ok_)
    for name, ok_, detail in results:
        print(('PASS ' if ok_ else 'FAIL ') + name + ('' if ok_ else ' : ' + detail))
    print('selftest %d/%d' % (npass, len(results)))
    if npass == len(results):
        print('ALL PASS')
        return 0
    return 1


def main(argv=None):
    ap = argparse.ArgumentParser(description='PowerBuilder export 해석기 구현 B')
    ap.add_argument('--selftest', action='store_true')
    ap.add_argument('--src')
    ap.add_argument('--screen')
    ap.add_argument('--out')
    ap.add_argument('--file')
    a = ap.parse_args(argv)
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    if a.selftest:
        return selftest()
    if a.file:
        res, meta = parse_file(a.file, a.src)
        print(json.dumps({k: v for k, v in res.items() if v}, ensure_ascii=False, indent=1))
        return 0
    if a.src and a.screen:
        out = parse(a.src, a.screen)
        if a.out:
            write_csvs(out, a.out)
        print(json.dumps({k: len(v) for k, v in out.items()}, ensure_ascii=False))
        return 0
    ap.print_help()
    return 2


if __name__ == '__main__':
    sys.exit(main())
