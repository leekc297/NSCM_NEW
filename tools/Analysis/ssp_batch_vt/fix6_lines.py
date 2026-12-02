# -*- coding: utf-8 -*-
"""2026-11-30 수정(fix6) 뒤 원문 줄 번호로 바꿈. 케이스와 배정표에는 수정 전 줄이 적혀 있음"""
import os, re, difflib
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'facts', 'fix6')
_M = {}


def _map(sp):
    if sp not in _M:
        f = [os.path.join(D, x, '%s.sql' % sp) for x in ('before', 'after')]
        if not all(os.path.exists(x) for x in f):
            _M[sp] = None
        else:
            a, b = [open(x, encoding='utf8').read().split('\n') for x in f]
            d = {}
            for t, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
                for k in range(i1, i2):
                    d[k + 1] = (j1 + (k - i1) if t == 'equal' else min(j1 + k - i1, max(j2 - 1, j1))) + 1
            _M[sp] = d
    return _M[sp]


def m(sp, line):
    d = _map(sp)
    if not d or line is None or '(' in str(line):
        return line
    return re.sub(r'\d+', lambda x: str(d.get(int(x.group(0)), x.group(0))), str(line))


def apply(cs):
    for x in cs:
        x['line'] = m(x['sp'], x['line'])
    return cs
