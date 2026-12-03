# -*- coding: utf-8 -*-
"""vibe_merge.py : 계층 파일 합치기 도구 Python 판 (VM 멀티 프로젝트 P3, 개선안 20261202204455_SELF, 2026-12-02)

JavaScript 판 tools/VibeManager/vibe-merge.js 와 같은 manifest, 같은 값 파일로 같은 바이트를 냄.
형식 정본 = Doc/vm_multi_project/p3/inherit_format.md 1~8절.

주요 함수(JS 판 이름 → Python 이름)
  merge(manifest, values, opts)      → bytes. 계층 파일을 합친 바이트
  merge_all(manifest, values, opts)  → [{ file, bytes, sha256, bytesLen, match }]
  split_rows(original, ranges, opts) → { frame, layers, format }
  split_whole(original, layer)       → { layer, content }
  render_text(tpl, values, opts)     → 자리표시 {{이름}} 을 값으로 바꾼 글자
  escape_text(raw)                   → 원문 '{{' 를 '{{lb}}' 로 바꾼 글자
  detect_format(buf)                 → { bom, eol, final_newline, encoding, crlf, lf }

글자 위치(ranges 의 start, end)는 JS 판과 같이 UTF-16 단위로 셈. 이모지 1개 = 2.
opts 는 dict: read(함수, 경로 → bytes), baseDir, file, names, where, allowMixedSep, eol.

사용
  python vibe_merge.py --selftest
  python vibe_merge.py --compare [--repo 경로] [--out 경로]
    분류표 564개 파일로 manifest 를 만들어 JS 판, Python 판이 낸 sha256 을 대조함
"""
import codecs
import csv
import hashlib
import io
import json
import math
import os
import re
import subprocess
import sys
import tempfile
from datetime import datetime

LAYERS = ['BASE', 'BASE-TPL', 'PACK', 'PROJECT']
MODES = ['whole', 'rows', 'text']
RESERVED = 'lb'
NAME_RE = re.compile(r'[A-Za-z][A-Za-z0-9_.]*')
BOM = b'\xef\xbb\xbf'


class MergeError(Exception):
    def __init__(self, code, message):
        super().__init__('[%s] %s' % (code, message))
        self.code = code


def fail(code, msg):
    raise MergeError(code, msg)


# JS Buffer.from(str, 'utf8') 와 같게: 짝 없는 서로게이트는 EF BF BD
def _fffd(err):
    return (b'\xef\xbf\xbd' * (err.end - err.start), err.end)


codecs.register_error('vibe_merge_fffd', _fffd)


def _enc(text):
    return text.encode('utf-8', errors='vibe_merge_fffd')


def _dec(buf):
    return bytes(buf).decode('utf-8', errors='replace')


def sha256(buf):
    return hashlib.sha256(bytes(buf)).hexdigest()


# ---- UTF-16 단위 위치(JS 문자열 위치와 같음) ----
def _u16(s):
    return s.encode('utf-16-le', 'surrogatepass')


def _u16len(s):
    return len(_u16(s)) // 2


def _u16slice(enc, a, b):
    return enc[2 * a:2 * b].decode('utf-16-le', 'surrogatepass')


def _is_int(x):
    if isinstance(x, bool):
        return False
    if isinstance(x, int):
        return True
    return isinstance(x, float) and math.isfinite(x) and x.is_integer()


def _truthy(x):
    if x is None or x is False:
        return False
    if isinstance(x, (int, float)) and not isinstance(x, bool):
        return x != 0 and not (isinstance(x, float) and math.isnan(x))
    if isinstance(x, (str, bytes)):
        return len(x) > 0
    return True


def _js_str(x):
    if x is None:
        return 'null'
    if x is True:
        return 'true'
    if x is False:
        return 'false'
    if isinstance(x, float) and x.is_integer():
        return str(int(x))
    return str(x)


def _js_json(x):
    try:
        return json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    except (TypeError, ValueError):
        return str(x)


def eol_str(eol):
    if eol == 'CRLF':
        return '\r\n'
    if eol == 'LF':
        return '\n'
    return fail('EOL', 'eol 값은 CRLF 또는 LF 임: %s' % _js_str(eol))


# 바이트 측정: BOM, 줄바꿈 종류(CRLF, LF, MIXED, NONE), 끝 줄바꿈, utf-8 해석 가능 여부
def detect_format(buf):
    b = bytes(buf) if isinstance(buf, (bytes, bytearray)) else _enc(str(buf))
    bom = b[:3] == BOM
    total = b.count(b'\n')
    crlf = b.count(b'\r\n')
    lf = total - crlf
    eol = 'MIXED' if crlf and lf else 'CRLF' if crlf else 'LF' if lf else 'NONE'
    final_newline = len(b) > 0 and b[-1] == 0x0A
    encoding = 'utf-8'
    try:
        b.decode('utf-8')
    except UnicodeDecodeError:
        encoding = 'other'
    return {'bom': bom, 'eol': eol, 'final_newline': final_newline, 'encoding': encoding, 'crlf': crlf, 'lf': lf}


# 원문 '{{' → '{{lb}}'. 왼쪽부터 겹치지 않게 바꿈. '}}' 는 그대로
def escape_text(raw):
    return ('{{' + RESERVED + '}}').join(str(raw).split('{{'))


# values = { 이름: 값 } 또는 nscm_values.json 모양 { values: {...} }
def value_map(values):
    if isinstance(values, dict) and isinstance(values.get('values'), dict):
        v = values['values']
    else:
        v = values if isinstance(values, dict) else {}
    if RESERVED in v:
        fail('RESERVED', "값 파일에 예약어 '%s' 가 있음" % RESERVED)
    return v


# 기준 글자를 왼쪽부터 1번 훑어 {{이름}} 을 값으로 바꿈. 바꿔 넣은 값은 다시 훑지 않음
#   opts.names = 변수 사전 이름 목록, opts.where = 오류 문구에 붙일 위치
def render_text(tpl, values, opts=None):
    o = opts or {}
    v = value_map(values)
    names = o.get('names')
    d = set(names) if names else None
    where = ' (%s)' % o['where'] if o.get('where') else ''
    s = str(tpl)
    out = []
    i = 0
    while True:
        at = s.find('{{', i)
        if at < 0:
            out.append(s[i:])
            break
        out.append(s[i:at])
        end = s.find('}}', at + 2)
        name = None if end < 0 else s[at + 2:end]
        pos = _u16len(s[:at])
        if name is None or not NAME_RE.fullmatch(name):
            enc = _u16(s)
            fail('BAD_PLACEHOLDER', "자리표시 형식이 아님: '%s' 위치 %d%s" % (_u16slice(enc, pos, min(len(enc) // 2, pos + 40)), pos, where))
        if name == RESERVED:
            out.append('{{')
        else:
            if d is not None and name not in d:
                fail('UNKNOWN_NAME', '모르는 자리표시 {{%s}} 위치 %d%s' % (name, pos, where))
            if name not in v:
                fail('MISSING_VALUE', '값 빠짐 {{%s}} 위치 %d%s' % (name, pos, where))
            if not isinstance(v[name], str):
                fail('VALUE_TYPE', '값이 문자열이 아님 {{%s}}%s' % (name, where))
            out.append(v[name])
        i = end + 2
    return ''.join(out)


def pick_entry(manifest, opts=None):
    if not isinstance(manifest, dict):
        fail('MANIFEST', 'manifest 가 객체가 아님')
    files = manifest.get('files')
    if not isinstance(files, list):
        return manifest
    want = (opts or {}).get('file')
    if want:
        hit = [e for e in files if isinstance(e, dict) and e.get('file') == want]
        if len(hit) != 1:
            fail('MANIFEST', "manifest 에 file '%s' 항목 %d개" % (want, len(hit)))
        return hit[0]
    if len(files) == 1:
        return files[0]
    return fail('MANIFEST', 'manifest.files %d개 중 opts.file 지정 필요' % len(files))


def reader(opts=None):
    o = opts or {}
    if callable(o.get('read')):
        def rd(p):
            r = o['read'](p)
            return bytes(r) if isinstance(r, (bytes, bytearray)) else _enc(str(r))
        return rd
    base = o.get('baseDir') or os.getcwd()

    def rd2(p):
        full = p if os.path.isabs(p) else os.path.join(base, p)
        with open(full, 'rb') as f:
            return f.read()
    return rd2


def strip_bom_text(buf):
    t = _dec(buf)
    return t[1:] if t[:1] == '﻿' else t


def read_json_src(src, read, what):
    if isinstance(src, (dict, list)):
        return src
    if not isinstance(src, str):
        fail('MANIFEST', '%s 가 없음' % what)
    t = strip_bom_text(read(src))
    try:
        return json.loads(t)
    except ValueError as e:
        return fail('LAYER_FILE', '%s JSON 구문 오류 %s: %s' % (what, src, e))


# 줄바꿈 섞임 검사(rows, text): 선언한 eol 이 아닌 줄바꿈이 있으면 오류
def check_eol(text, eol, where):
    crlf = text.count('\r\n')
    lf = text.count('\n') - crlf
    bare_cr = text.count('\r') - crlf
    if eol == 'CRLF' and lf:
        fail('EOL_MIXED', 'CRLF 파일에 LF %d개 (%s)' % (lf, where))
    if eol == 'LF' and crlf:
        fail('EOL_MIXED', 'LF 파일에 CRLF %d개 (%s)' % (crlf, where))
    if bare_cr:
        fail('EOL_MIXED', 'CR 단독 %d개 (%s)' % (bare_cr, where))


def apply_final(text, nl, final_newline):
    has = text.endswith(nl)
    if final_newline and not has:
        return text + nl
    if not final_newline and has:
        return text[:-len(nl)]
    return text


def collect_rows(entry, read):
    layers = entry.get('layers')
    if not isinstance(layers, dict):
        fail('MANIFEST', 'rows 항목에 layers 없음 (%s)' % (entry.get('file') or ''))
    allr, key_at, ord_at = [], {}, {}
    for name in layers.keys():
        if name not in LAYERS:
            fail('LAYER', "모르는 계층 '%s' (%s)" % (name, entry.get('file') or ''))
    for name in LAYERS:
        if name not in layers:
            continue
        src = layers[name]
        j = src if isinstance(src, list) else read_json_src(src, read, '계층 %s 행 묶음' % name)
        if isinstance(j, list):
            rows = j
        elif isinstance(j, dict) and isinstance(j.get('rows'), list):
            rows = j['rows']
        else:
            rows = fail('LAYER_FILE', '계층 %s 행 묶음이 배열이 아님' % name)
        for r in rows:
            if not isinstance(r, dict) or not isinstance(r.get('key'), str) or not isinstance(r.get('text'), str) or not _is_int(r.get('ord')):
                fail('ROW', '계층 %s 행 칸(key 문자열, ord 정수, text 문자열) 오류: %s' % (name, _js_json(r)[:80]))
            k, od = r['key'], r['ord']
            if k in key_at:
                fail('DUP_KEY', "같은 행 키 '%s' 가 %s, %s 두 계층에 있음" % (k, key_at[k], name))
            if od in ord_at:
                fail('DUP_ORD', '같은 ord %s (%s)' % (_js_str(od), ord_at[od]))
            key_at[k] = name
            ord_at[od] = "%s '%s'" % (name, k)
            allr.append({'layer': name, 'key': k, 'ord': od, 'text': r['text']})
    return sorted(allr, key=lambda r: r['ord'])


# 틀 = { parts: [앞, 사이1, ..., 뒤] } 또는 { head, sep, tail }
def frame_parts(frame, n):
    if isinstance(frame, dict) and isinstance(frame.get('parts'), list):
        parts = frame['parts']
        if any(not isinstance(p, str) for p in parts):
            fail('FRAME', '틀 parts 에 문자열 아닌 값')
        if len(parts) != n + 1:
            fail('FRAME_COUNT', '틀 자리 %d개, 행 %d개' % (len(parts) - 1, n))
        return parts
    if isinstance(frame, dict) and all(isinstance(frame.get(k), str) for k in ('head', 'tail', 'sep')):
        if n == 0:
            return [frame['head'] + frame['tail']]
        return [frame['head']] + [frame['sep']] * (n - 1) + [frame['tail']]
    return fail('FRAME', '틀은 parts 배열 또는 head, sep, tail 3칸')


def merge(manifest, values, opts=None):
    o = opts or {}
    e = pick_entry(manifest, o)
    read = reader(o)
    where = e.get('file') or '(file 없음)'
    if e.get('mode') not in MODES:
        fail('MODE', 'mode 는 whole, rows, text 임: %s (%s)' % (_js_str(e.get('mode')) if 'mode' in e else 'undefined', where))

    if e['mode'] == 'whole':
        if _truthy(e.get('layer')) and e.get('layer') not in LAYERS:
            fail('LAYER', "모르는 계층 '%s' (%s)" % (e.get('layer'), where))
        c = e.get('content')
        if isinstance(c, (bytes, bytearray)):
            return bytes(c)
        if isinstance(c, str):
            return _enc(c)
        if isinstance(e.get('path'), str):
            return bytes(read(e['path']))
        return fail('MANIFEST', 'whole 항목에 content 또는 path 없음 (%s)' % where)

    if _truthy(e.get('encoding')) and e.get('encoding') != 'utf-8':
        fail('ENCODING', 'rows, text 는 utf-8 만 씀: %s (%s)' % (e.get('encoding'), where))
    nl = eol_str(e.get('eol'))
    if not isinstance(e.get('bom'), bool) or not isinstance(e.get('final_newline'), bool):
        fail('MANIFEST', 'bom, final_newline 은 true/false (%s)' % where)
    names = o.get('names') or None

    if e['mode'] == 'text':
        if _truthy(e.get('layer')) and e.get('layer') not in LAYERS:
            fail('LAYER', "모르는 계층 '%s' (%s)" % (e.get('layer'), where))
        c = e.get('content')
        if isinstance(c, str):
            tpl = c
        elif isinstance(c, (bytes, bytearray)):
            tpl = strip_bom_text(c)
        elif isinstance(e.get('path'), str):
            tpl = strip_bom_text(read(e['path']))
        else:
            tpl = fail('MANIFEST', 'text 항목에 content 또는 path 없음 (%s)' % where)
        text = render_text(tpl, values, {'names': names, 'where': where})
    else:
        rows = collect_rows(e, read)
        frame = read_json_src(e.get('frame'), read, '틀')
        parts = frame_parts(frame, len(rows))
        buf = [parts[0]]
        for i, r in enumerate(rows):
            t = render_text(r['text'], values, {'names': names, 'where': '%s 행 %s' % (where, r['key'])}) if r['layer'] == 'BASE-TPL' else r['text']
            buf.append(t)
            buf.append(parts[i + 1])
        text = ''.join(buf)

    check_eol(text, e.get('eol'), where)
    text = apply_final(text, nl, e['final_newline'])
    body = _enc(text)
    return BOM + body if e['bom'] else body


def merge_all(manifest, values, opts=None):
    if not isinstance(manifest, dict) or not isinstance(manifest.get('files'), list):
        fail('MANIFEST', 'manifest.files 배열 없음')
    seen = set()
    out = []
    for e in manifest['files']:
        f = e.get('file')
        if f in seen:
            fail('MANIFEST', '같은 file 두 항목: %s' % f)
        seen.add(f)
        b = merge(e, values, opts)
        h = sha256(b)
        out.append({'file': f, 'bytes': b, 'sha256': h, 'bytesLen': len(b), 'match': (e['sha256'] == h) if _truthy(e.get('sha256')) else None})
    return out


def split_whole(original, layer=None):
    if _truthy(layer) and layer not in LAYERS:
        fail('LAYER', "모르는 계층 '%s'" % layer)
    return {'layer': layer or 'PROJECT', 'content': bytes(original)}


# 계층 분리: rows. ranges = [{ key, layer, start, end, group? }] (BOM 뺀 글자 기준 UTF-16 위치, end 는 포함하지 않음)
def split_rows(original, ranges, opts=None):
    o = opts or {}
    buf = bytes(original) if isinstance(original, (bytes, bytearray)) else _enc(str(original))
    fmt = detect_format(buf)
    if fmt['encoding'] != 'utf-8':
        fail('ENCODING', '원문이 utf-8 이 아님 → whole')
    if fmt['eol'] == 'MIXED':
        fail('EOL_MIXED', '원문 줄바꿈 섞임(CRLF %d, LF %d) → whole' % (fmt['crlf'], fmt['lf']))
    if b'\r' in buf and fmt['crlf'] != buf.count(b'\r'):
        fail('EOL_MIXED', '원문에 CR 단독 → whole')
    text = strip_bom_text(buf)
    enc = _u16(text)
    tlen = len(enc) // 2
    rs = sorted([dict(r, i=i) for i, r in enumerate(ranges or [])], key=lambda r: r.get('start') if _is_int(r.get('start')) else 0)
    keys = set()
    for i, r in enumerate(rs):
        if not isinstance(r.get('key'), str) or r.get('layer') not in LAYERS:
            fail('ROW', '행 %d key 또는 layer 오류' % r['i'])
        st, en = r.get('start'), r.get('end')
        if not (_is_int(st) and _is_int(en) and st >= 0 and en >= st and en <= tlen):
            fail('ROW', "행 '%s' 범위 오류 %s~%s" % (r['key'], _js_str(st), _js_str(en)))
        if i > 0 and st < rs[i - 1]['end']:
            fail('ROW', "행 '%s', '%s' 범위 겹침" % (rs[i - 1]['key'], r['key']))
        if r['key'] in keys:
            fail('DUP_KEY', "같은 행 키 '%s'" % r['key'])
        keys.add(r['key'])
    parts = []
    pos = 0
    for r in rs:
        parts.append(_u16slice(enc, pos, int(r['start'])))
        pos = int(r['end'])
    parts.append(_u16slice(enc, pos, tlen))
    sep_by_group = {}
    for i in range(1, len(rs)):
        g = '' if 'group' not in rs[i] else _js_str(rs[i]['group'])
        gp = '' if 'group' not in rs[i - 1] else _js_str(rs[i - 1]['group'])
        if g != gp:
            continue
        sep_by_group.setdefault(g, set()).add(parts[i])
    if not o.get('allowMixedSep'):
        for g, st in sep_by_group.items():
            if len(st) > 1:
                fail('SEP_MIXED', '배열%s 안 구분자 %d가지 → whole' % (" '%s'" % g if g else '', len(st)))
    layers = {}
    for i, r in enumerate(rs):
        t = _u16slice(enc, int(r['start']), int(r['end']))
        layers.setdefault(r['layer'], []).append({'key': r['key'], 'ord': (i + 1) * 10, 'text': escape_text(t) if r['layer'] == 'BASE-TPL' else t})
    return {
        'frame': {'parts': parts},
        'layers': layers,
        'format': {'eol': (o.get('eol') or 'LF') if fmt['eol'] == 'NONE' else fmt['eol'], 'bom': fmt['bom'], 'final_newline': fmt['final_newline'],
                   'encoding': 'utf-8', 'sha256': sha256(buf), 'bytes': len(buf)},
    }


# ---- 자체 시험(합성 표본). JS 판 selftest 22항목과 같은 이름 + Python 판 추가 3항목 ----
def selftest():
    res = {'pass': 0, 'fail': 0}

    def ok(name, cond):
        if cond:
            res['pass'] += 1
            print('PASS ' + name)
        else:
            res['fail'] += 1
            print('FAIL ' + name)

    def throws_code(name, fn, code):
        try:
            fn()
            ok(name, False)
        except MergeError as e:
            ok('%s (%s)' % (name, e.code), e.code == code)
        except Exception as e:  # noqa: BLE001 - 다른 예외는 실패로 셈
            ok('%s (%s)' % (name, type(e).__name__), False)

    vals = {'values': {'feRoot': 'nscm-fe', 'screen.DMF0004': 'DMF0004'}}

    ok('text 치환', render_text('a {{feRoot}} b {{screen.DMF0004}}', vals) == 'a nscm-fe b DMF0004')
    ok('lb → {{', render_text('x {{lb}}y}} z', vals) == 'x {{y}} z')
    ok('값 안 {{ 다시 안 훑음', render_text('{{a}}', {'a': '{{feRoot}}'}) == '{{feRoot}}')
    ok('escape 왕복 {{{', render_text(escape_text('p {{{q}} r'), {}) == 'p {{{q}} r')
    throws_code('값 빠짐', lambda: render_text('{{nope}}', vals), 'MISSING_VALUE')
    throws_code('모르는 자리표시(사전)', lambda: render_text('{{nope}}', vals, {'names': ['feRoot']}), 'UNKNOWN_NAME')
    throws_code('형식 아닌 {{', lambda: render_text('a {{ b', vals), 'BAD_PLACEHOLDER')
    throws_code('예약어 lb 값', lambda: render_text('x', {'lb': '{'}), 'RESERVED')

    t_entry = {'file': 't.md', 'mode': 'text', 'layer': 'BASE-TPL', 'eol': 'CRLF', 'bom': True, 'final_newline': False, 'content': 'L1 {{feRoot}}\r\nL2\r\n'}
    ok('text BOM CRLF 끝 줄바꿈 없음', merge(t_entry, vals) == BOM + _enc('L1 nscm-fe\r\nL2'))
    throws_code('text 줄바꿈 섞임', lambda: merge(dict(t_entry, content='a\r\nb\n'), vals), 'EOL_MIXED')

    orig = BOM + _enc('id,v\r\nR1,a\r\nR2,{{x}}\r\nR3,c\r\n')
    t = strip_bom_text(orig)
    rg = []
    for k in ['R1', 'R2', 'R3']:
        s = t.find(k + ',')
        rg.append({'key': k, 'start': s, 'end': t.find('\r\n', s)})
    rg[0]['layer'] = 'PROJECT'
    rg[1]['layer'] = 'BASE-TPL'
    rg[2]['layer'] = 'BASE'
    sp = split_rows(orig, rg)
    r_entry = dict({'file': 'r.csv', 'mode': 'rows', 'frame': sp['frame'], 'layers': sp['layers']}, **sp['format'])
    ok('rows 왕복 바이트 같음', merge(r_entry, vals) == orig)
    ok('rows 계층 순서와 무관하게 ord 순', sp['layers']['BASE'][0]['ord'] == 30 and sp['layers']['PROJECT'][0]['ord'] == 10)
    ok('rows {head,sep,tail} 틀', merge(dict(r_entry, frame={'head': sp['frame']['parts'][0], 'sep': '\r\n', 'tail': sp['frame']['parts'][3]}), vals) == orig)
    throws_code('같은 키 두 계층', lambda: merge(dict(r_entry, layers=dict(sp['layers'], PACK=[{'key': 'R1', 'ord': 40, 'text': 'z'}])), vals), 'DUP_KEY')
    throws_code('같은 ord', lambda: merge(dict(r_entry, layers=dict(sp['layers'], PACK=[{'key': 'R9', 'ord': 20, 'text': 'z'}])), vals), 'DUP_ORD')
    throws_code('행 수와 틀 자리 수 차이', lambda: merge(dict(r_entry, layers=dict(sp['layers'], PACK=[{'key': 'R9', 'ord': 40, 'text': 'z'}])), vals), 'FRAME_COUNT')
    throws_code('모르는 계층', lambda: merge(dict(r_entry, layers=dict(sp['layers'], CORE=[])), vals), 'LAYER')
    throws_code('구분자 2가지', lambda: split_rows(b'[1,2, 3]', [{'key': 'a', 'layer': 'BASE', 'start': 1, 'end': 2}, {'key': 'b', 'layer': 'BASE', 'start': 3, 'end': 4}, {'key': 'c', 'layer': 'BASE', 'start': 6, 'end': 7}]), 'SEP_MIXED')
    throws_code('원문 줄바꿈 섞임', lambda: split_rows(b'a\r\nb\nc', []), 'EOL_MIXED')

    wb = bytes([0x61, 0x0A, 0xFF, 0x62])
    ok('whole 바이트 그대로', merge({'file': 'w.bin', 'mode': 'whole', 'layer': 'PROJECT', 'content': wb}, vals) == wb)
    allr = merge_all({'files': [dict(r_entry, sha256=sha256(orig)), {'file': 'w.bin', 'mode': 'whole', 'content': wb, 'sha256': '0'}]}, vals)
    ok('mergeAll sha256 대조', allr[0]['match'] is True and allr[1]['match'] is False)
    f = detect_format(orig)
    ok('detectFormat', f['bom'] and f['eol'] == 'CRLF' and f['final_newline'] and f['encoding'] == 'utf-8')

    # Python 판 추가: UTF-16 위치(JS 와 같은 위치 규칙), 짝 없는 서로게이트 바이트, ord 실수 10.0
    em = _enc('[\U0001F600a,b]')
    sp2 = split_rows(em, [{'key': 'x', 'layer': 'BASE', 'start': 1, 'end': 4}, {'key': 'y', 'layer': 'PACK', 'start': 5, 'end': 6}])
    ok('UTF-16 위치(이모지 = 2)', sp2['layers']['BASE'][0]['text'] == '\U0001F600a' and sp2['frame']['parts'] == ['[', ',', ']'])
    ok('짝 없는 서로게이트 = EF BF BD', merge({'file': 's', 'mode': 'whole', 'content': 'a\ud800'}, {}) == b'a\xef\xbf\xbd')
    ok('ord 10.0 = 정수', merge({'file': 'o', 'mode': 'rows', 'eol': 'LF', 'bom': False, 'final_newline': False, 'frame': {'parts': ['[', ']']}, 'layers': {'BASE': [{'key': 'k', 'ord': 10.0, 'text': '1'}]}}, {}) == b'[1]')

    n = res['pass'] + res['fail']
    print('SOME FAIL %d/%d' % (res['fail'], n) if res['fail'] else 'ALL PASS %d/%d' % (res['pass'], n))
    return res['fail'] == 0


# ---- JS 판 대조(--compare) ----
ROW_FILES = {
    'tools/Harness/rules/tobe_rule_registry.csv': ('csv', 'rule_id', ''),
    'tools/VibeManager/user_rules.json': ('json', ('items',), 'UR-'),
    'tools/VibeManager/user_checks.json': ('json', ('items',), 'UC-'),
    'tools/VibeManager/steps.json': ('json', ('steps',), ''),
    'tools/VibeManager/quick.json': ('json', ('groups', '*', 'items'), 'Q'),
}

NODE_JOB = r'''
const fs = require('fs');
const m = require(process.argv[2]);
const job = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const path = require('path');
const out = { formats: {}, splits: [], merges: [] };
for (const f of job.files) {
  const d = m.detectFormat(fs.readFileSync(path.join(job.baseDir, f)));
  out.formats[f] = d;
}
for (const s of job.splits) {
  try {
    const r = m.splitRows(fs.readFileSync(path.join(job.baseDir, s.file)), s.ranges);
    out.splits.push({ file: s.file, ok: true, frame: r.frame, layers: r.layers, format: r.format });
  } catch (e) { out.splits.push({ file: s.file, ok: false, code: e.code || String(e) }); }
}
for (const e of job.manifest.files) {
  try {
    const b = m.merge(e, job.values, { baseDir: job.baseDir });
    out.merges.push({ id: e.id, sha256: m.sha256(b), bytes: b.length });
  } catch (err) { out.merges.push({ id: e.id, err: err.code || String(err) }); }
}
fs.writeFileSync(process.argv[4], JSON.stringify(out), 'utf8');
'''


def _cp_to_u16(s):
    # 코드포인트 위치 k → UTF-16 위치
    cum = [0] * (len(s) + 1)
    acc = 0
    for k, ch in enumerate(s):
        cum[k] = acc
        acc += 2 if ord(ch) > 0xFFFF else 1
    cum[len(s)] = acc
    return cum


def _json_elements(s):
    """JSON 글자를 훑어 배열 원소마다 (부모 경로, 위치 번호, 시작, 끝) 를 냄. 위치는 코드포인트."""
    n = len(s)
    out = []
    ws = ' \t\r\n'

    def skip(i):
        while i < n and s[i] in ws:
            i += 1
        return i

    def string_end(i):
        j = i + 1
        while s[j] != '"':
            j += 2 if s[j] == '\\' else 1
        return j + 1

    def val(i, path):
        c = s[i]
        if c == '{':
            i = skip(i + 1)
            if s[i] == '}':
                return i + 1
            while True:
                ke = string_end(i)
                key = json.loads(s[i:ke])
                i = skip(ke)
                i = skip(i + 1)
                i = skip(val(i, path + (key,)))
                if s[i] == ',':
                    i = skip(i + 1)
                    continue
                return i + 1
        if c == '[':
            i = skip(i + 1)
            if s[i] == ']':
                return i + 1
            idx = 0
            while True:
                st = i
                e = val(i, path + (idx,))
                out.append((path, idx, st, e))
                i = skip(e)
                idx += 1
                if s[i] == ',':
                    i = skip(i + 1)
                    continue
                return i + 1
        if c == '"':
            return string_end(i)
        j = i
        while j < n and s[j] not in ',]}' + ws:
            j += 1
        return j

    val(skip(0), ())
    return out


def _path_match(path, pat):
    return len(path) == len(pat) and all(p == '*' or p == q for p, q in zip(pat, path))


def _csv_records(s):
    """CSV 글자를 따옴표 밖 줄바꿈으로 나눔. [(시작, 끝)] 코드포인트, 끝 = 줄바꿈 앞"""
    recs, st, q, i, n = [], 0, False, 0, len(s)
    while i < n:
        c = s[i]
        if c == '"':
            q = not q
        elif not q and c == '\n':
            e = i - 1 if i > 0 and s[i - 1] == '\r' else i
            recs.append((st, e))
            st = i + 1
        i += 1
    if st < n:
        recs.append((st, n))
    return recs


def build_ranges(rel, raw, cls):
    """원문 1개의 행 범위(UTF-16) 목록. cls = {(file, item_id): class}"""
    kind, spec, prefix = ROW_FILES[rel]
    s = strip_bom_text(raw)
    cum = _cp_to_u16(s)
    ranges, unmatched = [], 0

    def layer_of(item_id):
        c = cls.get((rel, item_id))
        return c if c in LAYERS else None

    if kind == 'csv':
        recs = _csv_records(s)
        head = next(csv.reader(io.StringIO(s[recs[0][0]:recs[0][1]])))
        ki = head.index(spec)
        for st, en in recs[1:]:
            row = next(csv.reader(io.StringIO(s[st:en])))
            key = row[ki]
            lay = layer_of(key)
            unmatched += lay is None
            ranges.append({'key': key, 'layer': lay or 'PROJECT', 'start': cum[st], 'end': cum[en]})
        return ranges, unmatched
    els = [x for x in _json_elements(s) if _path_match(x[0], spec)]
    for n_, (path, idx, st, en) in enumerate(els):
        if prefix == 'Q':
            key = 'groups[%d].items[%d]' % (path[1], idx)
            lay = layer_of('Q%03d' % (n_ + 1))
        else:
            key = json.loads(s[st:en]).get('id')
            lay = layer_of(prefix + str(key))
        unmatched += lay is None
        ranges.append({'key': str(key), 'layer': lay or 'PROJECT', 'start': cum[st], 'end': cum[en], 'group': '.'.join(str(p) for p in path)})
    return ranges, unmatched


def compare(repo, out_path):
    t0 = datetime.now()
    asset = os.path.join(repo, 'Doc', 'vm_multi_project', 'p0', 'asset_class.csv')
    with open(asset, encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    cls = {(r['file'], r['item_id']): r['class'] for r in rows}
    file_class = {}
    for r in rows:
        file_class.setdefault(r['file'], set()).add(r['class'])
    files = sorted(file_class)
    with open(os.path.join(repo, 'Doc', 'vm_multi_project', 'p3', 'nscm_values.json'), 'rb') as f:
        values = json.loads(strip_bom_text(f.read()))

    raws = {}
    for rel in files:
        with open(os.path.join(repo, rel), 'rb') as f:
            raws[rel] = f.read()

    entries, splits, split_py, row_info = [], [], {}, {}
    for rel in files:
        raw = raws[rel]
        h = sha256(raw)
        entries.append({'id': 'whole:' + rel, 'file': rel, 'mode': 'whole', 'layer': 'PROJECT', 'path': rel, 'sha256': h})
        fm = detect_format(raw)
        if fm['encoding'] == 'utf-8' and fm['eol'] != 'MIXED' and (b'\r' not in raw or fm['crlf'] == raw.count(b'\r')):
            entries.append({'id': 'text:' + rel, 'file': rel, 'mode': 'text', 'layer': 'BASE-TPL',
                            'eol': 'LF' if fm['eol'] == 'NONE' else fm['eol'], 'bom': fm['bom'], 'final_newline': fm['final_newline'],
                            'encoding': 'utf-8', 'content': escape_text(strip_bom_text(raw)), 'sha256': h})
        if rel in ROW_FILES:
            rg, unmatched = build_ranges(rel, raw, cls)
            splits.append({'file': rel, 'ranges': rg})
            try:
                sp = split_rows(raw, rg)
                split_py[rel] = {'ok': True, 'frame': sp['frame'], 'layers': sp['layers'], 'format': sp['format']}
                entries.append(dict({'id': 'rows:' + rel, 'file': rel, 'mode': 'rows', 'frame': sp['frame'], 'layers': sp['layers']}, **sp['format']))
            except MergeError as e:
                split_py[rel] = {'ok': False, 'code': e.code}
            row_info[rel] = {'rows': len(rg), 'unmatchedToProject': unmatched,
                             'byLayer': {k: sum(1 for r in rg if r['layer'] == k) for k in LAYERS}}
    # 값 파일 전체 이름을 쓰는 자리표시 표본 1건(값 치환 경로 대조)
    names = sorted(value_map(values).keys())
    entries.append({'id': 'text:values-all', 'file': 'values-all.md', 'mode': 'text', 'layer': 'BASE-TPL', 'eol': 'CRLF', 'bom': False,
                    'final_newline': True, 'encoding': 'utf-8', 'content': ''.join('%s={{%s}}\r\n' % (n, n) for n in names)})

    manifest = {'files': entries}
    js_path = os.path.join(repo, 'tools', 'VibeManager', 'vibe-merge.js')
    with tempfile.TemporaryDirectory(prefix='vibe_merge_cmp_') as td:
        job_p, res_p, scr_p = os.path.join(td, 'job.json'), os.path.join(td, 'res.json'), os.path.join(td, 'job.js')
        with open(job_p, 'wb') as f:
            f.write(_enc(json.dumps({'baseDir': repo, 'files': files, 'splits': splits, 'manifest': manifest, 'values': values}, ensure_ascii=False)))
        with open(scr_p, 'wb') as f:
            f.write(_enc(NODE_JOB))
        t1 = datetime.now()
        cp = subprocess.run(['node', scr_p, js_path, job_p, res_p], capture_output=True, timeout=300)
        js_sec = (datetime.now() - t1).total_seconds()
        if cp.returncode != 0:
            print(_dec(cp.stderr))
            fail('NODE', 'node 실행 실패 rc=%d' % cp.returncode)
        with open(res_p, 'rb') as f:
            js = json.loads(_dec(f.read()))

    diffs, out_rows = [], []
    # 1) detectFormat
    fmt_keys = ['bom', 'eol', 'final_newline', 'encoding', 'crlf', 'lf']
    for rel in files:
        p = detect_format(raws[rel])
        j = js['formats'][rel]
        if any(p[k] != j[k] for k in fmt_keys):
            diffs.append({'kind': 'detectFormat', 'file': rel, 'js': j, 'py': p})
    # 2) splitRows
    for s in js['splits']:
        p = split_py[s['file']]
        diff_keys = [k for k in ('ok', 'code', 'frame', 'layers', 'format')
                     if json.dumps(p.get(k), sort_keys=True, ensure_ascii=False) != json.dumps(s.get(k), sort_keys=True, ensure_ascii=False)]
        if diff_keys:
            diffs.append({'kind': 'splitRows', 'file': s['file'], 'keys': diff_keys, 'js_ok': s.get('ok'), 'py_ok': p.get('ok')})
    # 3) merge 바이트
    js_m = {m['id']: m for m in js['merges']}
    by_mode = {}
    t2 = datetime.now()
    for e in entries:
        try:
            b = merge(e, values, {'baseDir': repo})
            py = {'sha256': sha256(b), 'bytes': len(b)}
        except MergeError as err:
            py = {'err': err.code}
        j = js_m.get(e['id'], {'err': 'NO_RESULT'})
        same = py.get('sha256') == j.get('sha256') and py.get('err') == j.get('err')
        orig_same = (py.get('sha256') == e['sha256']) if e.get('sha256') else None
        mode = e['mode']
        st = by_mode.setdefault(mode, {'entries': 0, 'jsPySame': 0, 'origSame': 0})
        st['entries'] += 1
        st['jsPySame'] += same
        st['origSame'] += bool(orig_same)
        if not same:
            diffs.append({'kind': 'merge', 'id': e['id'], 'js': j, 'py': py})
        out_rows.append({'id': e['id'], 'js': j.get('sha256') or j.get('err'), 'py': py.get('sha256') or py.get('err'),
                         'same': same, 'origSame': orig_same})
    py_sec = (datetime.now() - t2).total_seconds()

    report = {
        'title': '합치기 도구 Python 판과 JavaScript 판 대조 (개선안 20261202204455_SELF)',
        'measuredAt': datetime.now().astimezone().isoformat(timespec='seconds'),
        'input': {'repo': repo, 'files': 'Doc/vm_multi_project/p0/asset_class.csv 의 file 고유값', 'values': 'Doc/vm_multi_project/p3/nscm_values.json',
                  'js': 'tools/VibeManager/vibe-merge.js', 'py': 'tools/Harness/vibe_merge.py'},
        'commands': ['python tools/Harness/vibe_merge.py --selftest', 'node tools/VibeManager/vibe-merge.js --selftest',
                     'python tools/Harness/vibe_merge.py --compare (같은 manifest 를 node 로 JS 판 merge, Python 판 merge 후 sha256 대조)'],
        'manifestRule': {
            'whole': '분류표 파일 전체. path = 원문 경로',
            'text': 'utf-8 이고 줄바꿈이 한 가지인 파일. content = 원문(BOM 뺌)의 {{ 를 {{lb}} 로 바꾼 글자, 계층 BASE-TPL',
            'rows': '행 분리 대상 5개 파일. 행 범위 = CSV 따옴표 밖 줄, JSON 배열 원소. 행 계층 = 분류표 item_id 의 class, 분류표에 없는 행 = PROJECT',
            'values-all': '값 파일 이름 전체를 이름={{이름}} 줄로 둔 자리표시 표본 1건. 원문 해시 대조 없음',
        },
        'files': len(files),
        'entries': len(entries),
        'byMode': by_mode,
        'rowsFiles': row_info,
        'detectFormatCompared': len(files),
        'splitRowsCompared': len(js['splits']),
        'diffCount': len(diffs),
        'diffs': diffs,
        'seconds': {'total': round((datetime.now() - t0).total_seconds(), 1), 'jsNode': round(js_sec, 1), 'pyMerge': round(py_sec, 1)},
        'rows': out_rows,
    }
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, 'wb') as f:
        f.write(_enc(json.dumps(report, ensure_ascii=False, indent=1) + '\n'))
    print('files %d entries %d diffCount %d' % (len(files), len(entries), len(diffs)))
    for k, v in by_mode.items():
        print('  %s entries %d jsPySame %d origSame %d' % (k, v['entries'], v['jsPySame'], v['origSame']))
    for rel, v in row_info.items():
        print('  rows %s %d행 분류표에 없음 %d' % (rel, v['rows'], v['unmatchedToProject']))
    print('seconds', report['seconds'])
    print('out', out_path)
    return len(diffs) == 0


def _arg(name, default=None):
    if name in sys.argv:
        i = sys.argv.index(name)
        if i + 1 < len(sys.argv):
            return sys.argv[i + 1]
    return default


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except (AttributeError, ValueError):
        pass
    if '--selftest' in sys.argv:
        sys.exit(0 if selftest() else 1)
    if '--compare' in sys.argv:
        # 2026-12-03 VMO 20261202234729_SELF: --repo 기본 = vibe_ctx.project_root()(NSCM = 종전 tools/Harness/../..). import 실패 = 종전 계산
        try:
            import vibe_ctx as _vc
            _repo0 = _vc.project_root()
        except Exception:
            _repo0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
        repo_dir = os.path.abspath(_arg('--repo', _repo0))
        out = _arg('--out', os.path.join(repo_dir, 'Doc', 'vm_multi_project', 'p3', 'merge_js_py_diff.json'))
        sys.exit(0 if compare(repo_dir, out) else 1)
    print('사용: python vibe_merge.py --selftest | --compare [--repo 경로] [--out 경로]')
