# -*- coding: utf-8 -*-
"""VMO 에서 쓸 Role 고르기. tools/Harness/harness.json orch.roleUse 를 읽고 씀(2026-12-08 사용자 지시 '설정에서 사용할 Role 을 멀티로 선택')

  python tools/Harness/verify/set_role_use.py                         현재 값 출력
  python tools/Harness/verify/set_role_use.py consultant,pm,dba,fe    고른 Role 만 씀(쉼표로 여러 개)
  python tools/Harness/verify/set_role_use.py ALL                     전부 씀(키를 지움 = 기본)
  python tools/Harness/verify/set_role_use.py --selftest

  VM 설정 화면 '환경설정' 탭 VMO 묶음의 'VMO 사용할 Role' 이 부름(vm-settings-env.js). 안 쓰는 Role 은 VMO Role 탭, 스스로 점검, 배정, 실행에서 빠짐(orch-roles.js).
  harness.json 의 다른 줄은 건드리지 않음(orch.roleUse 줄만 바꾸거나 지우고, 없으면 orch 첫 줄에 넣음).
  종료코드 0 · 2 = 값 오류 · 3 = harness.json 쓰기 실패, orch 없음
"""
import json
import os
import re
import sys

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
try:
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import harness_file as _vc_hfile; PATH = _vc_hfile()
except Exception:
    PATH = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'harness.json'))
KNOWN = ['pm', 'consultant', 'dba', 'dbeng', 'security', 'solution', 'fe', '4gl']  # orch-roles.js ROLES 순서(2026-12-10 PM 맨 앞)
RX = re.compile(r'(\s*)"roleUse"\s*:\s*\[[^\]]*\]\s*,?')
ORCH = re.compile(r'("orch"\s*:\s*\{)(\s*)')


def parse(word):
    """'ALL' = None(전부), 쉼표 목록 = KNOWN 순서 목록. 모르는 키 = ValueError"""
    s = str(word or '').strip()
    if not s or s.upper() in ('ALL', '전부', '*'):
        return None
    ks = [x.strip().lower() for x in s.split(',') if x.strip()]
    bad = [k for k in ks if k not in KNOWN]
    if bad:
        raise ValueError(f'모르는 Role: {", ".join(bad)} (쓸 수 있는 값 {", ".join(KNOWN)})')
    out = [k for k in KNOWN if k in ks]
    if not out:
        raise ValueError('Role 을 1개 이상 고름')
    return None if len(out) == len(KNOWN) else out


def apply_text(text, val):
    """orch.roleUse 줄만 바꾼 글. val None = 줄 지움. orch 가 없으면 None"""
    has = RX.search(text)
    if val is None:
        if not has:
            return text
        t = RX.sub('', text, count=1)
        return re.sub(r',(\s*\})', r'\1', t)  # 마지막 줄이었으면 앞 쉼표 정리
    line = '"roleUse": ' + json.dumps(val, ensure_ascii=False)
    if has:
        m = has; tail = ',' if m.group(0).rstrip().endswith(',') else ''
        return text[:m.start()] + m.group(1) + line + tail + text[m.end():]
    m = ORCH.search(text)
    if not m:
        return None
    ind = m.group(2) if '\n' in m.group(2) else '\n    '
    after = text[m.end():].lstrip()
    sep = ',' if not after.startswith('}') else ''
    return text[:m.end(1)] + ind + line + sep + m.group(2) + text[m.end():]


def describe(orch):
    v = (orch or {}).get('roleUse')
    return 'VMO 사용할 Role = ' + (', '.join(v) if isinstance(v, list) and v else '전부(기본)')


def main(argv):
    if '--help' in argv or '-h' in argv:  # 개선안 20261217210253_SELF 옵션 허용 목록
        print(__doc__); return 0
    bad = [x for x in argv if x.startswith('-') and x not in ('--selftest', '--help', '-h')]
    if bad:
        print(__doc__); print(f'[FAIL] 모르는 옵션: {", ".join(bad)}'); return 2
    if argv and argv[0] == '--selftest':
        return selftest()
    raw = open(PATH, 'rb').read(); bom = raw.startswith(b'\xef\xbb\xbf'); text = raw.decode('utf-8-sig')
    cur = json.loads(text)
    if not argv:
        print(describe(cur.get('orch'))); return 0
    try:
        val = parse(argv[0])
    except ValueError as e:
        print(f'값 오류: {e}'); return 2
    new = apply_text(text, val)
    if new is None:
        print('harness.json 에 orch 가 없음'); return 3
    try:
        chk = json.loads(new)
    except Exception as e:
        print(f'바꾼 글이 JSON 이 아님: {e}'); return 3
    if (chk.get('orch') or {}).get('roleUse') != val:
        print('바꾼 값 확인 실패'); return 3
    try:
        open(PATH, 'wb').write((b'\xef\xbb\xbf' if bom else b'') + new.encode('utf-8'))
    except Exception as e:
        print(f'쓰기 실패: {e}'); return 3
    print(describe(chk.get('orch'))); return 0


def selftest():
    ok = True
    def chk(n, c):
        nonlocal ok; print(('PASS ' if c else 'FAIL ') + n); ok = ok and c
    base = '{\n  "repairScope": "DB_FE",\n  "orch": {\n    "memWatch": true,\n    "rerunAfterFix": "rerun"\n  }\n}\n'
    t1 = apply_text(base, ['dba', 'fe']); j1 = json.loads(t1)
    chk('없으면 orch 첫 줄에 넣음, 다른 줄 그대로', j1['orch']['roleUse'] == ['dba', 'fe'] and j1['orch']['memWatch'] is True and '"rerunAfterFix": "rerun"' in t1)
    t2 = apply_text(t1, ['pm']); chk('있으면 그 줄만 바꿈', json.loads(t2)['orch']['roleUse'] == ['pm'] and t2.count('roleUse') == 1)
    t3 = apply_text(t2, None); j3 = json.loads(t3); chk('ALL = 줄 지움', 'roleUse' not in j3['orch'] and j3['orch']['memWatch'] is True)
    last = '{\n  "orch": {\n    "memWatch": true,\n    "roleUse": ["dba"]\n  }\n}\n'
    chk('마지막 줄 지움 = 앞 쉼표 정리', json.loads(apply_text(last, None))['orch'] == {'memWatch': True})
    chk('빈 orch 에 넣음', json.loads(apply_text('{"orch": {}}', ['fe']))['orch']['roleUse'] == ['fe'])
    chk('순서 = ROLES 순서, 전부 = None', parse('fe,dba,consultant') == ['consultant', 'dba', 'fe'] and parse(','.join(KNOWN)) is None and parse('ALL') is None)
    try:
        parse('dba,xx'); chk('모르는 키 = 오류', False)
    except ValueError:
        chk('모르는 키 = 오류', True)
    chk('orch 없음 = None', apply_text('{"a": 1}', ['fe']) is None)
    _argv_guard_tests(chk, base, ('fe', '--bogus'))
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def _argv_guard_tests(chk, src, value_args):
    """옵션 허용 목록 시험(개선안 20261217210253_SELF). 임시 harness.json 으로 PATH 를 바꿔 main 을 부름"""
    global PATH
    import contextlib, io, shutil, tempfile
    d = tempfile.mkdtemp(); tmp = os.path.join(d, 'harness.json')
    with open(tmp, 'w', encoding='utf-8', newline='') as f:
        f.write(src)
    old = PATH
    try:
        PATH = tmp
        with contextlib.redirect_stdout(io.StringIO()):
            r1 = main(['--bogus']); r2 = main(list(value_args)); r3 = main(['--help'])
        chk('옵션 — --bogus 단독 rc 2', r1 == 2)
        chk('옵션 — 값 뒤 모르는 옵션 rc 2, 임시 harness.json 그대로', r2 == 2 and open(tmp, encoding='utf-8', newline='').read() == src)
        chk('옵션 — --help rc 0', r3 == 0)
    finally:
        PATH = old
        shutil.rmtree(d, ignore_errors=True)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
