# -*- coding: utf-8 -*-
"""AS-IS SP 원문(Doc/asisfacts/db/modules/<schema>.<SP>.sql) 판독 공용 함수 (2026-11-18 미검증 해소)

  sp_declared_defaults(sp)   선언부 '@인자 형식 = 값' → {인자(소문자, @ 제외): (값, '파일:행')} · 값 NULL 이면 None
  blank_means_all(sp, name)  본문이 '@인자 = ''' 비교로 빈 값을 전체로 다루는가(별칭 지역 변수 포함 · 'ALL' 비교도 있으면 False)
  쓰는 곳: gen_param_map.py(차등 검증 인자 default) · tools/DbConn/golden.py(골든 실행 파라미터 미정 판단)
"""
# 신규 프로젝트 = AS-IS 실측 단계 대상 아님(개선안 20261205161954_SELF, 플랜 3.8.2). 맥락 해석기 stageApplies 단계 2 로 판정
if __name__ == '__main__' and '--selftest' not in __import__('sys').argv:
    import os as _o, sys as _s
    try:
        _s.path.append(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))); import vibe_ctx as _vc
        _st = _vc.stage_applies({'project': _vc._lite_pick()['project']}, 2)
    except Exception:  # 해석기를 못 읽으면 종전 동작(전환 프로젝트)
        _st = {'applies': True, 'reason': ''}
    if not _st['applies']:
        try:
            _s.stdout.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass
        print('대상 아님(%s)' % _st['reason']); _s.exit(0)
import glob
import os
import re

try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
_TXT = {}


def _sp_file(sp):
    name = (sp or '').split('.')[-1].strip('[]')
    fs = glob.glob(os.path.join(ROOT, 'Doc', 'asisfacts', 'db', 'modules', f'*.{name}.sql')) if name else []
    return fs[0] if len(fs) == 1 else None


def _text(sp):
    f = _sp_file(sp)
    if not f:
        return None, None
    if f not in _TXT:
        try:
            _TXT[f] = open(f, encoding='utf-8-sig', errors='replace').read()
        except OSError:
            _TXT[f] = None
    return f, _TXT[f]


def _strip_comments(txt):
    t = re.sub(r'/\*[\s\S]*?\*/', lambda m: '\n' * m.group(0).count('\n'), txt)
    return re.sub(r'--[^\n]*', '', t)


def sp_declared_defaults(sp):
    f, txt = _text(sp)
    if not txt:
        return {}
    nc = _strip_comments(txt)
    m = re.search(r'\b(?:CREATE|ALTER)\s+(?:PROC|PROCEDURE)\s+[^\s(]+', nc, re.I)
    if not m:
        return {}
    e = re.search(r'\bAS\b\s*(?:BEGIN\b|SET\b|DECLARE\b|IF\b|SELECT\b|WITH\b|$)', nc[m.end():], re.I)
    head = nc[m.end(): m.end() + (e.start() if e else 4000)]
    out = {}
    for pm in re.finditer(r"@(\w+)\s+[\w\[\]]+(?:\s*\([^)]*\))?\s*=\s*(N?'(?:[^']|'')*'|-?\d+(?:\.\d+)?|NULL)", head, re.I):
        v = pm.group(2)
        if v.upper() == 'NULL':
            v = None
        elif v[0] in "Nn'":
            v = v[v.index("'") + 1:-1].replace("''", "'")
        line = nc[:m.end() + pm.start()].count('\n') + 1
        out[pm.group(1).lower()] = (v, f'{os.path.relpath(f, ROOT)}:{line}')
    return out


def blank_means_all(sp, pname):
    _, t = _text(sp)
    if not t:
        return False
    n = re.escape(pname.lstrip('@'))
    names = [n] + [re.escape(m.group(1)) for m in re.finditer(rf"(?i)DECLARE\s+@(\w+)[^;\n]*?=\s*@{n}\b", t)]
    names += [re.escape(m.group(1)) for m in re.finditer(rf"(?i)\bSET\s+@(\w+)\s*=\s*@{n}\b", t)]
    blank = any(re.search(rf"(?i)@{x}\s*(=|<>|!=)\s*N?''", t) for x in names)
    al = any(re.search(rf"(?i)@{x}\s*(=|<>|!=)\s*N?'ALL'", t) for x in names)
    return blank and not al


def param_unused(sp, pname, given=None, text=None):
    """2026-12-02 T802(SSP0005 V-d8993ea0 A7 '입력 인자 미정: p_offset_month'): 빈 인자 값이 결과를 바꾸지 않는다는 원문 근거. 없으면 ''
    ① 본문에서 이 인자가 처음 나오는 곳이 조건 없는 'SET @인자 = <이 인자를 안 쓰는 식>'(바깥 BEGIN 1겹, 앞 문장이 끝남)  ② 나오는 곳이 전부 'IF ISNULL(@다른,'')='' 문장 1개' 안이고 다른 인자 값이 비어 있지 않음"""
    f, t = (None, text) if text is not None else _text(sp)
    if not t:
        return ''
    nc = _strip_comments(t)
    m = re.search(r'\b(?:CREATE|ALTER)\s+(?:PROC|PROCEDURE)\b[\s\S]*?\n\s*AS\b', nc, re.I)
    if not m:
        return ''
    body, base = nc[m.end():], m.end()
    n = re.escape(pname.lstrip('@'))
    occ = [x.start() for x in re.finditer(rf'@{n}\b', body, re.I)]
    ln = lambda p: nc[:base + p].count('\n') + 1
    where = (os.path.basename(f) if f else sp)
    if not occ:
        return f'{where} 본문에서 @{pname.lstrip("@")} 를 쓰지 않음'
    sm = re.search(rf'\bSET\s+$', body[:occ[0]], re.I)
    if sm:
        st = re.match(rf'@{n}\s*=\s*([^;\n]+)', body[occ[0]:], re.I)
        pre = body[:sm.start()].rstrip()
        depth = len(re.findall(r'\b(?:BEGIN|CASE)\b', pre, re.I)) - len(re.findall(r'\bEND\b', pre, re.I))
        if st and not re.search(rf'@{n}\b', st.group(1), re.I) and depth <= 1 and (pre.endswith(';') or re.search(r'\bBEGIN$', pre, re.I) or not pre):
            return f'{where}:{ln(occ[0])} SET @{pname.lstrip("@")} = {st.group(1).strip()} 로 조건 없이 덮어씀'
    given = {str(k).lstrip('@').lower(): v for k, v in (given or {}).items()}
    for g in re.finditer(r"\bIF\s+ISNULL\(\s*@(\w+)\s*,\s*''\s*\)\s*=\s*''\s*(SET\b[^;]*;)", body, re.I):
        if str(given.get(g.group(1).lower()) or '') != '' and all(g.start(2) <= o < g.end(2) for o in occ):
            return f"{where}:{ln(occ[0])} @{pname.lstrip('@')} 는 @{g.group(1)} 가 빈 값일 때만 쓰임(@{g.group(1)}='{given[g.group(1).lower()]}')"
    return ''


def selftest():
    bad = []
    q = "CREATE PROCEDURE X\n @a NVARCHAR(3)\n,@b NVARCHAR(2)\n,@c NVARCHAR(9)\nAS\nBEGIN\n IF ISNULL(@a,'')=''\n  SET @a = FN(@c);\n --IF ISNULL(@b,'')=''\n  SET @b = '12'\n SELECT @a, @b\nEND"
    if not param_unused('X', 'b', {}, q) or not param_unused('X', 'c', {'a': '1'}, q) or param_unused('X', 'c', {'a': ''}, q) or param_unused('X', 'a', {}, q):
        bad.append('param_unused 판독')
    if param_unused('X', 'b', {}, q.replace("--IF ISNULL(@b,'')=''", "IF ISNULL(@b,'')=''")):
        bad.append('param_unused 조건 있는 대입을 조건 없음으로 읽음')
    d = sp_declared_defaults('SCP0096_GET_SHIPMENT_WORKING_DAY_OSP')
    if not _sp_file('SCP0096_GET_SHIPMENT_WORKING_DAY_OSP'):
        return bad  # 원문 없는 환경은 건너뜀
    if (d.get('debug_mode') or (None,))[0] != 'F':
        bad.append(f'debug_mode 기본값 {d.get("debug_mode")}(기대 F)')
    if 'p_division_id' in d:
        bad.append('기본값 없는 인자를 기본값 있음으로 읽음')
    return bad


if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == '--selftest':
        b = selftest(); print('selftest', 'OK' if not b else 'FAIL', *b, sep='\n'); sys.exit(1 if b else 0)
    for sp in sys.argv[1:]:
        print(sp, sp_declared_defaults(sp), {p: blank_means_all(sp, p) for p in ('p_plant_site_id',)})
