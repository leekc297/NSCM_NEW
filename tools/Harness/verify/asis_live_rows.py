# -*- coding: utf-8 -*-
"""AS-IS 실구동 결과 ↔ TO-BE 결과 건수·데이터 대조 → A1 판정 행 (사용자 2026-11-13)

  python tools/Harness/verify/asis_live_rows.py <ID>
사용자 지시(11-13): "실구동 값의 경우에 건수 차이가 소량 날 때는 판단필요 항목으로, 아예 데이터가 다르거나 없으면 조치필요 항목으로 분류"
입력  tools/AsisLive/asis_live_cond.one(ID) — AS-IS 런처가 실제로 조회한 주 그리드의 SP·건수(asis_rows) 와, 같은 조건으로 차등 검증이 잰 TO-BE 건수(tobe_rows)·조건 일치 여부
      Doc/verify/<ID>/diff/diff_summary.csv — 같은 조건의 키 대조(공통·AS-IS 만·TO-BE 만)
판정  AS-IS 조회 완료 판단(run.json find.how)이 timeout, timeout_running, host_exited 이거나 짝 SP 호출에 오류 표시가 있으면 판정 안 함(시간 초과 미검증 · R263 2026-11-28)
      조건이 같을 때만 판정한다(조건이 다르면 건수가 달라도 오류가 아니므로 행을 만들지 않고 사유만 남긴다)
      같음(건수 같고 키도 같음)                         → PASS
      TO-BE 0건 · AS-IS 1건 이상                        → FAIL  (데이터 없음)
      AS-IS 0건 · TO-BE 1건 이상                        → FAIL  (데이터 없음 · R72 2026-11-25)
      양쪽 다 있는데 공통 키 0                          → REVIEW (AS-IS, TO-BE DB 데이터 차이 · R40 2026-11-24)
      건수 차이가 소량 = |차이| ≤ max(ABS, PCT × 큰 쪽)  → REVIEW(판정필요)
      그보다 큰 차이                                    → REVIEW (AS-IS, TO-BE DB 데이터 차이 · R40 2026-11-24)
      python tools/Harness/verify/asis_live_rows.py --selftest  → classify 자체 시험
      건수는 같은데 키 일부가 다름                       → REVIEW
      소량 기준 기본값 ABS=10건 · PCT=5%  (환경변수 VERIFY_LIVE_ROWS_ABS · VERIFY_LIVE_ROWS_PCT 로 바꾼다)
산출  Doc/verify/<ID>/a1_live.csv 에 '<시트> · AS-IS 실구동' 행 추가(eg_ingest 가 A1 행으로 반입 · 다시 돌리면 그 행만 교체)
      Doc/verify/<ID>/asis_live/live_rows.csv  판정·사유 기록(행을 만들지 않은 경우 포함)
종료코드: 0 판정 행 기록 · 3 미측정(실측 없음·AS-IS 조회 시간 초과·조건 다름·건수 한쪽 없음) · 6 조건 대조 예외(toolhealth_rc.csv 에 넣지 않음) · 2 인자 오류
"""
# 신규 프로젝트 = AS-IS 실측 단계 대상 아님(개선안 20261205161954_SELF, 플랜 3.8.2). 맥락 해석기 stageApplies 단계 2 로 판정
if __name__ == '__main__' and '--selftest' not in __import__('sys').argv:
    import os as _o, sys as _s
    try:
        _s.path.append(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))); import vibe_ctx as _vc
        _ids = [a for a in _s.argv[1:] if not a.startswith('-')]  # 첫 위치 인자 = 화면ID(개선안 20261213150445_SELF)
        _st = _vc.stage_applies(_vc._lite_pick(), 2, _ids[0] if _ids else None)
    except Exception:  # 해석기를 못 읽으면 종전 동작(전환 프로젝트)
        _st = {'applies': True, 'reason': ''}
    if not _st['applies']:
        try:
            _s.stdout.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass
        print('대상 아님(%s)' % _st['reason']); _s.exit(0)
import csv, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
P = lambda *a: os.path.join(ROOT, *a)
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8', errors='replace')
    except Exception: pass
ABS = int(os.environ.get('VERIFY_LIVE_ROWS_ABS', '10')); PCT = float(os.environ.get('VERIFY_LIVE_ROWS_PCT', '5')) / 100.0
TAG = ' · AS-IS 실구동'
RC_COND_ERROR = 6
FIELDS = ['menu_id', 'sheet', 'asis_sp', 'verdict', 'asis_rows', 'tobe_rows', 'detail', 'note']


def to_int(v):
    try: return int(float(str(v).replace(',', '').strip()))
    except Exception: return None


def classify(a, t, common=None, asis_only=None, tobe_only=None):
    """(verdict, 사람이 읽는 설명). a = AS-IS 실구동 건수 · t = 같은 조건 TO-BE 건수"""
    lim = max(ABS, int(round(PCT * max(a, t))))
    base = f'AS-IS 를 실제로 띄워 조회한 결과 {a:,}건 ↔ TO-BE 같은 조건 조회 결과 {t:,}건'
    keys = '' if common is None else f' · 키 대조: 공통 {common:,} · AS-IS 에만 {asis_only or 0:,} · TO-BE 에만 {tobe_only or 0:,}'
    if a == t and (common is None or (not asis_only and not tobe_only)): return 'PASS', base + ' — 같음' + keys
    if t == 0 and a > 0: return 'FAIL', base + ' — TO-BE 에 데이터가 없음(조치 필요)' + keys
    # 2026-11-25 R72(사용자 11-13 14:25): 한쪽 데이터 없음 = 조치필요. AS-IS 0건 · TO-BE 1건 이상도 FAIL. 아래 소량 판정은 양쪽 1건 이상일 때만 탄다
    if a == 0 and t > 0: return 'FAIL', base + ' — AS-IS 에 데이터가 없음(조치 필요)' + keys
    # 2026-11-24 R40(사용자 11-11 16:49): 양쪽 조회가 된 값 차이 = AS-IS, TO-BE DB 데이터 차이 → 판정필요. FAIL 은 조회 실패, 조회 불가(위 TO-BE 0행)만
    if common is not None and common == 0 and a > 0 and t > 0: return 'REVIEW', base + ' — 양쪽 모두 데이터가 있지만 같은 키가 하나도 없음(AS-IS, TO-BE DB 데이터 차이 · 판정필요)' + keys
    d = abs(a - t)
    if a == t: return 'REVIEW', base + ' — 건수는 같지만 일부 키가 다름(판정필요)' + keys
    if d <= lim: return 'REVIEW', base + f' — 건수 차이 {d:,}건(소량 기준 {lim:,}건 이하 = max({ABS}건, {PCT * 100:g}%) · 판정필요: 두 DB 의 데이터 시점 차이일 수 있음)' + keys
    return 'REVIEW', base + f' — 건수 차이 {d:,}건(소량 기준 {lim:,}건 초과 · AS-IS, TO-BE DB 데이터 차이 · 판정필요)' + keys


# 2026-11-28 R263(사용자 11-13 17:12): AS-IS 실측 조회가 시간 초과로 끝나면 건수를 비교하지 않는다(조회불가 오류 아님 · 원인 SP 확인·보완 전까지 미검증)
TIMEOUT_HOW = {'timeout', 'timeout_running', 'host_exited'}


def timeout_note(how, sp_error, sp):
    """조회 완료 판단(find.how)·짝 SP 호출 오류 → 미검증 사유 문자열 · 해당 없으면 ''"""
    sp = sp or '미확인'
    if str(how or '') in TIMEOUT_HOW: return f'시간 초과 미검증(원인 SP 확인 필요: {sp}) · 조회 완료 판단 {how}'
    if sp_error: return f'시간 초과 미검증(원인 SP 확인 필요: {sp}) · AS-IS 호출 기록에 오류 표시'
    return ''


def asis_run_state(run_dir, sp):
    """AS-IS 실측 run.json 의 find.how 와 calls.json 에서 짝 SP 호출의 오류 표시 여부 → (how, sp_error)"""
    if not run_dir: return '', False
    rd = run_dir if os.path.isabs(run_dir) else P(run_dir)
    how, err = '', False
    try:
        with open(os.path.join(rd, 'run.json'), encoding='utf-8') as f: how = str(((json.load(f) or {}).get('find') or {}).get('how') or '')
    except Exception: pass
    if sp:
        try:
            with open(os.path.join(rd, 'calls.json'), encoding='utf-8') as f: cs = json.load(f)
            cs = cs.get('calls', []) if isinstance(cs, dict) else cs
            err = any(isinstance(c, dict) and str(c.get('sp') or '').upper() == sp.upper() and 'EXCEPTION' in str(c.get('inline') or '') for c in cs or [])
        except Exception: pass
    return how, err


def selftest():
    """classify 자체 시험(변이 사례 포함). 0 = 통과"""
    cases = [
        ((100, 100, 100, 0, 0), 'PASS'),
        ((100, 0), 'FAIL'),                      # TO-BE 0행 = 조회 불가
        ((0, 5), 'FAIL'),                        # AS-IS 0행 · TO-BE 소량(R72, 종전 REVIEW)
        ((0, 0), 'PASS'),                        # 양쪽 0행 = 같음
        ((100, 100, 0, 100, 100), 'REVIEW'),     # 공통 키 0 = DB 데이터 차이(R40, 종전 FAIL)
        ((1000, 500), 'REVIEW'),                 # 소량 기준 초과 건수 차이(R40, 종전 FAIL)
        ((100, 95), 'REVIEW'),                   # 소량 차이
        ((100, 100, 90, 10, 10), 'REVIEW'),      # 건수 같고 키 일부 다름
    ]
    bad = 0
    for args, exp in cases:
        got = classify(*args)[0]
        ok = got == exp; bad += 0 if ok else 1
        print(f"{'OK  ' if ok else 'FAIL'} classify{args} = {got} (기대 {exp})")
    # R263 시간 초과 사례: 시간 초과 계열·짝 SP 오류 = 미검증 사유 있음 · 정상 완료 = 사유 없음(종전 판정)
    tcases = [
        (('timeout', False, 'USP_A'), True), (('timeout_running', False, 'USP_A'), True), (('host_exited', False, 'USP_A'), True),
        (('status', True, 'USP_A'), True), (('status', False, 'USP_A'), False), (('no_signal', False, 'USP_A'), False),
        (('dialog', False, ''), False), (('', False, ''), False),
    ]
    for args, exp in tcases:
        n = timeout_note(*args); ok = bool(n) == exp and (not n or ('원인 SP 확인 필요: ' + (args[2] or '미확인')) in n); bad += 0 if ok else 1
        print(f"{'OK  ' if ok else 'FAIL'} timeout_note{args} = {n!r} (기대 {'미검증' if exp else '없음'})")
    # 종료코드: 임시 폴더를 저장소로 두고 main() 의 조건 대조만 바꿔 끼움
    import shutil, tempfile, types
    g = globals(); old_p, old_argv, old_path, old_c = P, sys.argv, list(sys.path), sys.modules.get('asis_live_cond'); tmp = tempfile.mkdtemp()

    def boom(*_a): raise ValueError('x')
    ecases = [('실측 기록 없음', False, None, 3), ('조건 대조 예외', True, boom, RC_COND_ERROR), ('조건 다름', True, lambda *_a: {'cond': '다름'}, 3),
              ('건수 한쪽 없음', True, lambda *_a: {'cond': '같은 조건', 'asis_rows': 1}, 3)]
    try:
        g['P'] = lambda *a: os.path.join(tmp, *a); sys.argv = ['asis_live_rows.py', 'ZZSELFTEST']
        for name, has, one, exp in ecases:
            if has:
                os.makedirs(P('Doc', 'asislive', 'ZZSELFTEST'), exist_ok=True)
                with open(P('Doc', 'asislive', 'ZZSELFTEST', 'latest.json'), 'w', encoding='utf-8') as f: f.write('{}')
                sys.modules['asis_live_cond'] = types.SimpleNamespace(one=one)
            got = main(); ok = got == exp; bad += 0 if ok else 1
            print(f"{'OK  ' if ok else 'FAIL'} 종료코드 {name} = {got} (기대 {exp})")
    finally:
        g['P'] = old_p; sys.argv = old_argv; sys.path[:] = old_path; shutil.rmtree(tmp, ignore_errors=True)
        if old_c is None: sys.modules.pop('asis_live_cond', None)
        else: sys.modules['asis_live_cond'] = old_c
    total = len(cases) + len(tcases) + len(ecases)
    print(f'selftest {total - bad}/{total}')
    return 1 if bad else 0


def key_counts(mid, sheet, a, t):
    """diff_summary.csv 에서 같은 시트·같은 건수의 대조 행 → (공통, AS-IS 만, TO-BE 만) · 없으면 (None, None, None)"""
    p = P('Doc', 'verify', mid, 'diff', 'diff_summary.csv')
    if not os.path.exists(p): return None, None, None
    with open(p, encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            if r.get('sheet') == sheet and to_int(r.get('tobe_rows')) == t and to_int(r.get('asis_rows')) is not None and to_int(r.get('common')) is not None:
                return to_int(r.get('common')), to_int(r.get('asis_only')) or 0, to_int(r.get('tobe_only')) or 0
    return None, None, None


def main():
    if len(sys.argv) < 2: print(__doc__); return 2
    if sys.argv[1] == '--selftest': return selftest()
    mid = sys.argv[1].upper(); vd = P('Doc', 'verify', mid); od = os.path.join(vd, 'asis_live'); os.makedirs(od, exist_ok=True)
    rec = {'menu_id': mid, 'sheet': '', 'asis_sp': '', 'verdict': '', 'asis_rows': '', 'tobe_rows': '', 'detail': '', 'note': ''}

    def save(rc):
        with open(os.path.join(od, 'live_rows.csv'), 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.DictWriter(f, fieldnames=FIELDS); w.writeheader(); w.writerow(rec)
        print(f"[asis_live_rows] {mid}: {rec['verdict'] or '판정 안 함'} — {rec['detail'] or rec['note']}")
        return rc
    if not os.path.exists(P('Doc', 'asislive', mid, 'latest.json')): rec['note'] = 'AS-IS 실구동 기록 없음(미측정)'; return save(3)
    sys.path.insert(0, P('tools', 'AsisLive'))
    try:
        import asis_live_cond as C
        s = C.one(mid, False)
    except Exception as e:
        rec['note'] = f'조건 대조 실패: {type(e).__name__} {str(e)[:160]}'; return save(RC_COND_ERROR)   # 2026-12-01 VMO 20261130213609_SELF: 예외는 설계된 미측정(3)과 구별
    rec['sheet'] = s.get('main_sheet') or ''; rec['asis_sp'] = s.get('main_asis_sp') or ''; rec['asis_rows'] = s.get('asis_rows'); rec['tobe_rows'] = s.get('tobe_rows')
    # R263: 판정 전에 AS-IS 조회 완료 판단과 짝 SP 오류 표시 확인 · 시간 초과 계열이면 비교 행을 만들지 않고 미검증으로 끝냄
    run_dir = s.get('asis_run')
    if not run_dir:
        try:
            with open(P('Doc', 'asislive', mid, 'latest.json'), encoding='utf-8') as f: run_dir = (json.load(f) or {}).get('run_dir')
        except Exception: run_dir = None
    _how, _err = asis_run_state(run_dir, rec['asis_sp'])
    _tn = timeout_note(_how, _err, rec['asis_sp'])
    if _tn: rec['note'] = _tn; return save(3)
    if s.get('cond') != '같은 조건':
        rec['note'] = f"판정 안 함 — AS-IS 실구동 조건과 TO-BE 시험 조건이 같지 않음({s.get('cond')}){': ' + s['diff_params'][:300] if s.get('diff_params') else ''}"; return save(3)
    a, t = to_int(s.get('asis_rows')), to_int(s.get('tobe_rows'))
    if a is None or t is None:
        rec['note'] = f"판정 안 함 — 조건은 같지만 건수가 한쪽에 없음(AS-IS {s.get('asis_rows')!r} · TO-BE {s.get('tobe_rows')!r} — TO-BE 건수는 차등 검증이 같은 조건으로 잰 값만 쓴다)"; return save(3)
    c, ao, to_ = key_counts(mid, rec['sheet'], a, t)
    rec['verdict'], rec['detail'] = classify(a, t, c, ao, to_)
    # 2026-11-16(SSP0020 EG-52f23308 허위 FAIL 'TO-BE 에 데이터가 없음'): 조회 SP 의 입력 인자가 전부 세션·언어류면 결과는 로그인 계정에 달려 있다.
    #   AS-IS 실구동 계정과 TO-BE 시험 계정은 다르므로 건수가 달라도 같은 조건의 차이가 아니다 → 판정에서 뺀다(해당없음 · 근거 = 인자 목록). 건수가 같으면 종전대로 PASS
    if rec['verdict'] != 'PASS' and rec['asis_sp']:
        try:
            _nz = lambda s_: re.sub(r'[^a-z0-9]', '', re.sub(r'^(@p_|@|p_)', '', str(s_ or ''), flags=re.I).lower())
            _SES = {'userid', 'language', 'langcd', 'lang', 'debugmode', 'programid', 'sheetname', 'mnuid', 'menuid'}
            with open(P('Doc', 'asisfacts', 'db', 'db_params.csv'), encoding='utf-8-sig', newline='') as f:
                _ps = [r['param_name'] for r in csv.DictReader(f) if r['object_name'].upper() == rec['asis_sp'].upper() and r['type'].strip() == 'P' and r['is_output'] == '0']
            if _ps and not [x for x in _ps if _nz(x) not in _SES]:
                rec['verdict'] = 'NA'; rec['detail'] = f"판정 제외 — {rec['asis_sp']} 의 입력 인자가 전부 세션·언어류({', '.join(_ps)})라 조회 결과가 로그인 계정에 달려 있음. AS-IS 실구동 계정과 TO-BE 시험 계정이 달라 같은 조건이 아님 · 원 대조: {rec['detail'][:200]}"
        except Exception as _e:
            rec['note'] = f'세션 인자 판별 실패: {str(_e)[:80]}'
    rec['note'] = f"AS-IS 실구동 {os.path.basename(str(s.get('asis_run') or ''))} · SP {rec['asis_sp']} · 조건 같음(인자 {s.get('same')}개 일치)"
    # a1_live.csv 에 반입(eg_ingest 가 A1 행으로 읽는다)
    p = os.path.join(vd, 'a1_live.csv'); rows = []
    if os.path.exists(p):
        with open(p, encoding='utf-8-sig', newline='') as f: rows = [r for r in csv.DictReader(f) if not str(r.get('sheet') or '').endswith(TAG)]
    rows.append(dict(rec, sheet=rec['sheet'] + TAG))
    with open(p + '.tmp', 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, extrasaction='ignore'); w.writeheader(); w.writerows(rows)
    os.replace(p + '.tmp', p)
    return save(0)


if __name__ == '__main__':
    # 2026-12-03 VMO 20261203042842_SELF: 화면ID 자리에 옵션이 오면 폴더·파일 쓰기 전에 끝냄. --help, -h = 사용법 0 · 모르는 '-' 인자 = 사용법 2(인자 오류)
    if {'--help', '-h'} & set(sys.argv[1:]): print(__doc__); sys.exit(0)
    bad = [x for x in sys.argv[1:] if x.startswith('-') and x not in ('--selftest',)]
    if bad: print(f'[asis_live_rows] 모르는 옵션 {bad}\n{__doc__}'); sys.exit(2)
    sys.exit(main())
