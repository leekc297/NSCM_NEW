# -*- coding: utf-8 -*-
"""AI 사용률 상한(멈춤 기준) — tools/Harness/harness.json orch.aiWeeklyStopPct, orch.aiSessionStopPct 를 읽고 쓴다

  사용자 지시(2026-12-07): 'VMO 상단에 "AI 검토 켬 · 상한 없음" 이 보입니다. 현재는 90% 상한 설정이 되어 있는 상황이므로
                          90%상한으로 표기하고, AI컴토에 대한 상단 설정도 설정에 추가해주세요.'
  상한을 넘으면 VMO 자가진단, 자동 보완, BATCH JOB 의 자동 AI 호출을 멈춘다(orch-agent.js aiLimit). 감시, 사건, 알림과 사람이 시킨 일은 계속.

  python tools/Harness/verify/set_ai_stop_pct.py WEEKLY             주간 한도 상한 현재 값
  python tools/Harness/verify/set_ai_stop_pct.py WEEKLY 90          주간 한도 90% 에서 멈춤
  python tools/Harness/verify/set_ai_stop_pct.py WEEKLY 0           멈추지 않음(상한 없음)
  python tools/Harness/verify/set_ai_stop_pct.py SESSION 80         5시간 한도 80% 에서 멈춤
  python tools/Harness/verify/set_ai_stop_pct.py SESSION SAME       5시간 한도 = 주간과 같은 값(키 지움)
  python tools/Harness/verify/set_ai_stop_pct.py --selftest

  VM 설정 화면 환경설정 탭 'CheckList, AI 검토' 묶음 — steps.json S8.aiWeeklyStop, S8.aiSessionStop 이 이 도구를 부른다.
  harness.json 의 다른 줄, 줄끝(CRLF/LF)은 건드리지 않는다. 종료코드 0 · 2 = 값 오류 · 3 = harness.json 읽기, 쓰기 실패 또는 orch 없음
"""
import json
import os
import re
import sys

try:
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import harness_file as _vc_hfile; PATH = _vc_hfile()
except Exception: PATH = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'harness.json'))

KEYS = {'WEEKLY': 'aiWeeklyStopPct', 'SESSION': 'aiSessionStopPct'}
ORCH = re.compile(r'("orch"\s*:\s*\{)(\s*)')


def weekly_of(orch):
    v = (orch or {}).get('aiWeeklyStopPct')
    try:
        return float(v) if v is not None and v != '' else 100.0  # orch-agent.js aiLimit: 키 없음 = 100
    except (TypeError, ValueError):
        return 100.0


def session_of(orch):
    v = (orch or {}).get('aiSessionStopPct')
    try:
        return float(v) if v is not None and v != '' else None  # None = 주간과 같음
    except (TypeError, ValueError):
        return None


def pct_txt(v):
    return '상한 없음(멈추지 않음)' if not v or v <= 0 else f'{int(v) if float(v).is_integer() else v}%'


def describe(which, orch):
    w = weekly_of(orch)
    if which == 'WEEKLY':
        return f'AI 주간 한도 상한 = {pct_txt(w)}{" (기본, 다 쓴 때만)" if (orch or {}).get("aiWeeklyStopPct") is None else ""}'
    s = session_of(orch)
    return f'AI 5시간 한도 상한 = {"주간과 같음(" + pct_txt(w) + ")" if s is None else pct_txt(s)}'


def parse(which, word):
    """반환 숫자(0~100) | 'SAME' | None"""
    s = str(word or '').strip().split()[0].upper() if str(word or '').strip() else ''
    if not s:
        return None
    if which == 'SESSION' and s in ('SAME', '같음', '주간'):
        return 'SAME'
    if s in ('OFF', 'NONE', '없음'):
        return 0
    s = s.rstrip('%')
    try:
        v = float(s)
    except ValueError:
        return None
    if v < 0 or v > 100:
        return None
    return int(v) if v.is_integer() else v


def apply_text(text, key, val):
    """원문에서 orch.<key> 값만 바꾼 글. val 'SAME' = 키 줄 지움. 키가 없으면 orch 첫 줄에 넣음. orch 가 없으면 None"""
    rx = re.compile(r'("' + key + r'"\s*:\s*)(-?[0-9.]+|null|"[^"]*")')
    if val == 'SAME':
        line = re.compile(r'[ \t]*"' + key + r'"\s*:\s*(-?[0-9.]+|null|"[^"]*")\s*,?[ \t]*\r?\n')
        m = line.search(text)
        if not m:
            return text
        out = text[:m.start()] + text[m.end():]
        try:
            json.loads(out)
            return out
        except ValueError:  # 마지막 줄이라 앞 줄 쉼표가 남은 경우
            return re.sub(r',(\s*\})', r'\1', out, count=1) if _ok(re.sub(r',(\s*\})', r'\1', out, count=1)) else None
    if rx.search(text):
        return rx.sub(lambda m: m.group(1) + str(val), text, count=1)
    m = ORCH.search(text)
    if not m:
        return None
    ind = m.group(2) if '\n' in m.group(2) else '\n    '
    return text[:m.end(1)] + ind + '"' + key + '": ' + str(val) + ',' + m.group(2) + text[m.end():]


def _ok(t):
    try:
        json.loads(t)
        return True
    except ValueError:
        return False


def selftest():
    ok = True

    def chk(name, cond):
        nonlocal ok
        print(f"  [{'OK' if cond else 'FAIL'}] {name}")
        ok = ok and bool(cond)
    chk('값 해석 — 숫자, %, 0, 끔', parse('WEEKLY', '90') == 90 and parse('WEEKLY', '95%') == 95 and parse('WEEKLY', '0') == 0 and parse('WEEKLY', 'OFF') == 0)
    chk('값 해석 — SAME 은 SESSION 만, 범위 밖 = 오류', parse('SESSION', 'SAME') == 'SAME' and parse('WEEKLY', 'SAME') is None and parse('WEEKLY', '120') is None and parse('WEEKLY', '') is None)
    src = '{\r\n  "llmReview": true,\r\n  "orch": {\r\n    "autoImproveScope": "improve",\r\n    "aiWeeklyStopPct": 90,\r\n    "memWatch": true\r\n  }\r\n}\r\n'
    o1 = apply_text(src, 'aiWeeklyStopPct', 80)
    chk('키 있음 → 값만 바뀜, CRLF 유지', json.loads(o1)['orch']['aiWeeklyStopPct'] == 80 and o1.replace('80', '90', 1) == src and o1.count('\r\n') == src.count('\r\n'))
    o2 = apply_text(src, 'aiSessionStopPct', 85)
    chk('키 없음 → orch 첫 줄에 넣음, 다른 값 그대로', json.loads(o2)['orch']['aiSessionStopPct'] == 85 and json.loads(o2)['orch']['aiWeeklyStopPct'] == 90 and json.loads(o2)['llmReview'] is True)
    o3 = apply_text(o2, 'aiSessionStopPct', 'SAME')
    chk('SAME → 키 줄 지움(원문과 같음)', o3 == src)
    chk('orch 없음 = None', apply_text('{\n  "a": 1\n}\n', 'aiWeeklyStopPct', 90) is None)
    chk('표시 글', describe('WEEKLY', {'aiWeeklyStopPct': 90}) == 'AI 주간 한도 상한 = 90%' and describe('SESSION', {'aiWeeklyStopPct': 90}) == 'AI 5시간 한도 상한 = 주간과 같음(90%)' and describe('WEEKLY', {'aiWeeklyStopPct': 0}).endswith('상한 없음(멈추지 않음)'))
    _argv_guard_tests(chk, o1, ('WEEKLY', '90', '--dry-run'))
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
    which = (args[0].upper() if args else '')
    if which not in KEYS:
        print('[FAIL] 첫 인자 = WEEKLY(주간 한도) 또는 SESSION(5시간 한도)')
        return 2
    try:
        with open(PATH, 'rb') as f:
            raw = f.read()
        bom = raw.startswith(b'\xef\xbb\xbf')
        text = raw.decode('utf-8-sig')
        cfg = json.loads(text)
    except (OSError, ValueError) as e:
        print(f'[FAIL] harness.json 읽기 실패: {e}')
        return 3
    orch = cfg.get('orch') or {}
    rest = args[1:]
    if not rest or rest[0].upper() == 'STATUS' or rest[0].startswith('현재'):
        print(describe(which, orch))
        return 0
    val = parse(which, ' '.join(rest))
    if val is None:
        print(f'[FAIL] 값 오류: {" ".join(rest)} — 0~100 숫자{", SAME(주간과 같음)" if which == "SESSION" else ""}')
        return 2
    new = apply_text(text, KEYS[which], val)
    if new is None:
        print('[FAIL] harness.json 에 orch 가 없음')
        return 3
    try:
        json.loads(new)
        with open(PATH, 'wb') as f:
            f.write((b'\xef\xbb\xbf' if bom else b'') + new.encode('utf-8'))
    except (OSError, ValueError) as e:
        print(f'[FAIL] 쓰기 실패: {e}')
        return 3
    o2 = dict(orch)
    if val == 'SAME':
        o2.pop(KEYS[which], None)
    else:
        o2[KEYS[which]] = val
    print(f'[OK] {describe(which, o2)}')
    print('적용: 바로(VMO 가 자동 AI 작업 전에 harness.json 을 읽음)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
