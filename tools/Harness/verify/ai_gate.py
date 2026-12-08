# -*- coding: utf-8 -*-
"""AI 사용률 상한 검사(python 쪽) — VibeManager/ai-gate.js 와 같은 기준

  사용자 지시(2026-12-07): '감시 모듈을 제외한 모든 AI 작업은 상한선이 넘어가면 작업을 할 수 없도록 설정되어야 합니다.'
  기준 = tools/Harness/harness.json orch.aiWeeklyStopPct(키 없음 = 100), orch.aiSessionStopPct(키 없음 = 주간 값). 0 = 상한 없음.
  사용률 = .vibe/orch/ai_usage.json(VM 이 Anthropic 사용량 조회 결과를 남기는 파일)의 weekly, windows[five_hour]. 재설정 시각이 지나면 풀림.
  파일이 없거나 값이 없으면 멈추지 않음(측정값 없음).

  python tools/Harness/verify/ai_gate.py            현재 판정 1줄
  python tools/Harness/verify/ai_gate.py --selftest
  종료코드 0 = 진행 가능 · 4 = 상한 넘음(멈춤)
"""
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
HARNESS = os.path.dirname(HERE)
ROOT = os.path.abspath(os.path.join(HARNESS, '..', '..'))


def _harness_file():
    try:
        sys.path.append(HARNESS)
        from vibe_ctx import harness_file
        return harness_file()
    except Exception:
        return os.path.join(HARNESS, 'harness.json')


def _read(f):
    try:
        with open(f, 'r', encoding='utf-8-sig') as h:
            return json.load(h)
    except (OSError, ValueError):
        return None


def _num(v):
    try:
        return float(v) if v is not None and v != '' else None
    except (TypeError, ValueError):
        return None


def caps(orch):
    w = _num((orch or {}).get('aiWeeklyStopPct'))
    s = _num((orch or {}).get('aiSessionStopPct'))
    weekly = 100.0 if w is None else w
    return {'weekly': weekly, 'session': s, 'session_eff': weekly if s is None else s}


def _fmt(ms):
    try:
        return time.strftime('%Y-%m-%d %H:%M', time.localtime(ms / 1000)) if ms else ''
    except (OverflowError, OSError, ValueError):
        return ''


def _p(v):
    return int(v) if float(v).is_integer() else v


def judge(orch, usage, now_ms=None):
    """반환 {'stop': bool, 'why': str, 'pct', 'lim'}"""
    now_ms = now_ms or int(time.time() * 1000)
    c = caps(orch)
    u = usage or {}
    w = u.get('weekly') or {}
    pct = w.get('pct') if isinstance(w.get('pct'), (int, float)) else None
    reset = w.get('resetsAt') or 0
    if c['weekly'] > 0 and pct is not None and pct >= c['weekly'] and not (reset and now_ms >= reset):
        rs = _fmt(reset)
        return {'stop': True, 'pct': pct, 'lim': c['weekly'], 'why': f"AI 주간 한도 {_p(pct)}%(멈춤 기준 {_p(c['weekly'])}%){', 재설정 ' + rs if rs else ''}"}
    fh = next((x for x in (u.get('windows') or []) if isinstance(x, dict) and x.get('type') == 'five_hour'), None) or {}
    fp = fh.get('pct') if isinstance(fh.get('pct'), (int, float)) else None
    fr = fh.get('resetsAt') or 0
    if c['session_eff'] > 0 and fp is not None and fp >= c['session_eff'] and not (fr and now_ms >= fr):
        rs = _fmt(fr)
        return {'stop': True, 'pct': fp, 'lim': c['session_eff'], 'why': f"AI 5시간 한도 {_p(fp)}%(멈춤 기준 {_p(c['session_eff'])}%){', 재설정 ' + rs if rs else ''}"}
    return {'stop': False, 'pct': pct, 'lim': c['weekly'], 'why': ''}


def check(root=None):
    """지금 AI 호출을 멈춰야 하는지. 읽기 실패 = 진행(측정값 없음)"""
    cfg = _read(_harness_file()) or {}
    usage = _read(os.path.join(root or os.environ.get('VIBE_ROOT') or ROOT, '.vibe', 'orch', 'ai_usage.json'))
    return judge(cfg.get('orch') or {}, usage)


def selftest():
    ok = True

    def chk(name, cond):
        nonlocal ok
        print(f"  [{'OK' if cond else 'FAIL'}] {name}")
        ok = ok and bool(cond)
    fut = int(time.time() * 1000) + 3600000
    past = int(time.time() * 1000) - 1000
    u = {'weekly': {'pct': 92, 'resetsAt': fut}, 'windows': [{'type': 'five_hour', 'pct': 40, 'resetsAt': fut}]}
    chk('주간 92% · 기준 90 = 멈춤', judge({'aiWeeklyStopPct': 90}, u)['stop'])
    chk('주간 92% · 키 없음(100) = 진행', not judge({}, u)['stop'])
    chk('주간 92% · 0(상한 없음) = 진행', not judge({'aiWeeklyStopPct': 0}, u)['stop'])
    chk('재설정 시각 지남 = 진행', not judge({'aiWeeklyStopPct': 90}, {'weekly': {'pct': 92, 'resetsAt': past}})['stop'])
    u2 = {'weekly': {'pct': 50, 'resetsAt': fut}, 'windows': [{'type': 'five_hour', 'pct': 91, 'resetsAt': fut}]}
    chk('5시간 91% · 5시간 키 없음 = 주간 90 따름 = 멈춤', judge({'aiWeeklyStopPct': 90}, u2)['stop'])
    chk('5시간 91% · 5시간 95 = 진행', not judge({'aiWeeklyStopPct': 90, 'aiSessionStopPct': 95}, u2)['stop'])
    chk('사용량 파일 없음 = 진행', not judge({'aiWeeklyStopPct': 90}, None)['stop'])
    chk('멈춤 글', judge({'aiWeeklyStopPct': 90}, u)['why'].startswith('AI 주간 한도 92%(멈춤 기준 90%)'))
    print('selftest', 'PASS' if ok else 'FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    if '--selftest' in sys.argv[1:]:
        sys.exit(selftest())
    r = check()
    print(('[STOP] ' + r['why']) if r['stop'] else f"[OK] 진행 가능(주간 {r['pct'] if r['pct'] is not None else '측정값 없음'}%, 기준 {r['lim']}%)")
    sys.exit(4 if r['stop'] else 0)
