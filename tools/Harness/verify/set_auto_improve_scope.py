# -*- coding: utf-8 -*-
"""작업 종료 뒤 개선안 이어 진행 대상 세션 범위 — tools/Harness/harness.json orch.autoImproveScope 를 읽고 쓴다
개선안 20261128162909_SELF, 사용자 지시 R274(세션 종료 때 자동으로 도는 기능은 대상 세션 범위를 VM 환경설정 항목으로 두고 기본값은 그 기능을 맡은 세션으로 좁힘 · 2026-11-26 18:59 '개선 세션만으로 좁힘')

  python tools/Harness/verify/set_auto_improve_scope.py            현재 값 출력
  python tools/Harness/verify/set_auto_improve_scope.py IMPROVE    개선 세션만(기본) — 세션 기록에 claim_proposal.js claim, done, hold, release 가 있는 세션만 이어 진행
  python tools/Harness/verify/set_auto_improve_scope.py ALL        전체 세션 — Claude Code 데스크톱 세션 전부 이어 진행
  python tools/Harness/verify/set_auto_improve_scope.py --selftest

  읽는 곳: .claude/hooks/auto-improve-on-stop.js 19행(값이 'all' 이 아니면 개선 세션만).
  VM 메뉴: 환경설정 → ♻ 작업 종료 뒤 개선안 이어 진행 대상 (개선 세션만 / 전체 세션) — steps.json S8.autoImproveScope 가 이 도구를 부른다.
  harness.json 의 다른 줄은 건드리지 않는다(orch.autoImproveScope 값만 바꾸거나, 없으면 orch 첫 줄에 넣는다).
  종료코드 0 · 2 = 값 오류 · 3 = harness.json 쓰기 실패·orch 없음
"""
import json
import os
import re
import sys

try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import harness_file as _vc_hfile; PATH = _vc_hfile()  # harness.json = vibe_ctx harness_file()(개선안 20261202234725_SELF)
except Exception: PATH = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'harness.json'))
IMPROVE_WORDS = {'IMPROVE', '개선'}
ALL_WORDS = {'ALL', '전체'}
RX = re.compile(r'("autoImproveScope"\s*:\s*)"[^"]*"')
ORCH = re.compile(r'("orch"\s*:\s*\{)(\s*)')


def describe(orch):
    v = (orch or {}).get('autoImproveScope', 'improve')
    return ('작업 종료 뒤 개선안 이어 진행 대상 = 전체 세션(Claude Code 데스크톱 세션 전부)' if v == 'all'
            else '작업 종료 뒤 개선안 이어 진행 대상 = 개선 세션만(기본 · 세션 기록에 claim_proposal.js claim, done, hold, release 가 있는 세션)')


def parse(word):
    """'improve'|'all'|None — 선택 목록 문구('ALL — …')도 받는다"""
    s = str(word or '').strip()
    if not s:
        return None
    w = s.split()[0].upper()
    if w in ALL_WORDS or s.startswith('전체'):
        return 'all'
    if w in IMPROVE_WORDS or s.startswith('개선'):
        return 'improve'
    return None


def apply_text(text, val):
    """harness.json 원문에서 orch.autoImproveScope 값만 바꾼 글. 키가 없으면 orch 첫 줄에 넣는다. orch 가 없으면 None"""
    if RX.search(text):
        return RX.sub(lambda m: m.group(1) + '"' + val + '"', text, count=1)
    m = ORCH.search(text)
    if not m:
        return None
    ind = m.group(2) if '\n' in m.group(2) else '\n    '
    return text[:m.end(1)] + ind + '"autoImproveScope": "' + val + '",' + m.group(2) + text[m.end():]


def selftest():
    ok = True

    def chk(name, cond):
        nonlocal ok
        print(f"  [{'OK' if cond else 'FAIL'}] {name}")
        ok = ok and bool(cond)
    chk('값 해석 — IMPROVE·개선 세션만·선택 문구', parse('improve') == 'improve' and parse('개선 세션만') == 'improve' and parse('IMPROVE — 개선 세션만') == 'improve')
    chk('값 해석 — ALL·전체 세션', parse('ALL') == 'all' and parse('전체 세션') == 'all' and parse('ALL — 전체 세션') == 'all')
    chk('값 해석 — 모르는 값', parse('maybe') is None and parse('') is None)
    chk('설명 — 값 없음 = 개선 세션만(hook 기본과 같음)', '개선 세션만' in describe({}) and '전체 세션' in describe({'autoImproveScope': 'all'}))
    src = '{\n  "llmReview": false,\n  "orch": {\n    "enabled": true,\n    "x": "autoImproveScope 설명"\n  }\n}\n'
    out = apply_text(src, 'improve')
    chk('키 없음 → orch 첫 줄에 넣음 · 다른 값 그대로', json.loads(out)['orch']['autoImproveScope'] == 'improve' and json.loads(out)['orch']['enabled'] is True and json.loads(out)['llmReview'] is False)
    out2 = apply_text(out, 'all')
    chk('키 있음 → 값만 바뀜(키 1개)', json.loads(out2)['orch']['autoImproveScope'] == 'all' and out2.count('"autoImproveScope"') == 1 and out2.replace('"all"', '"improve"', 1) == out)
    chk('orch 없음 = None', apply_text('{\n  "a": 1\n}\n', 'all') is None)
    crlf = apply_text(src.replace('\n', '\r\n'), 'improve')
    chk('CRLF 원문 → 넣은 줄도 CRLF(LF 단독 없음)', json.loads(crlf)['orch']['autoImproveScope'] == 'improve' and crlf.count('\n') == crlf.count('\r\n'))
    _argv_guard_tests(chk, src, ('ALL', '--dry-run'))
    print('selftest', 'PASS' if ok else 'FAIL')
    return 0 if ok else 1


def _argv_guard_tests(chk, src, value_args):
    """옵션 허용 목록 시험(개선안 20261217210253_SELF). 임시 harness.json 으로 PATH 를 바꿔 main 을 부름"""
    global PATH
    import contextlib, io, shutil, tempfile
    d = tempfile.mkdtemp(); tmp = os.path.join(d, 'harness.json')
    with open(tmp, 'w', encoding='utf-8', newline='') as f:
        f.write(src)
    old = (PATH, sys.argv)

    def run(*av):
        sys.argv = ['x'] + list(av)
        with contextlib.redirect_stdout(io.StringIO()):
            return main()
    try:
        PATH = tmp
        chk('옵션 — --bogus 단독 rc 2', run('--bogus') == 2)
        chk('옵션 — 값 뒤 모르는 옵션 rc 2, 임시 harness.json 그대로', run(*value_args) == 2 and open(tmp, encoding='utf-8', newline='').read() == src)
        chk('옵션 — --help rc 0', run('--help') == 0)
    finally:
        PATH, sys.argv = old
        shutil.rmtree(d, ignore_errors=True)


def main():
    args = [a for a in sys.argv[1:] if a.strip()]
    if '--help' in args or '-h' in args:  # 개선안 20261217210253_SELF 옵션 허용 목록
        print(__doc__); return 0
    bad = [x for x in args if x.startswith('-') and x not in ('--selftest', '--help', '-h')]
    if bad:
        print(__doc__); print(f'[FAIL] 모르는 옵션: {", ".join(bad)}'); return 2
    if args and args[0] == '--selftest':
        return selftest()
    try:
        text = open(PATH, encoding='utf-8-sig', newline='').read()  # 줄 끝(CRLF) 그대로 읽고 그대로 씀
        cfg = json.loads(text)
    except (OSError, ValueError) as e:
        print(f'[FAIL] harness.json 읽기 실패: {e}')
        return 3
    orch = cfg.get('orch') or {}
    if not args or args[0].upper() == 'STATUS' or args[0].startswith('현재'):
        print(describe(orch))
        return 0
    val = parse(' '.join(args))
    if val is None:
        print(f'[FAIL] 값 오류: {" ".join(args)} — IMPROVE(개선 세션만) 또는 ALL(전체 세션)')
        return 2
    new = apply_text(text, val)
    if new is None:
        print('[FAIL] harness.json 에 orch 가 없음')
        return 3
    try:
        json.loads(new)
        with open(PATH, 'w', encoding='utf-8', newline='') as f:
            f.write(new)
    except (OSError, ValueError) as e:
        print(f'[FAIL] 쓰기 실패: {e}')
        return 3
    print(f"[OK] {describe({'autoImproveScope': val})}")
    print('적용: 다음 작업 턴 종료부터(hook 이 턴마다 harness.json 을 읽음)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
