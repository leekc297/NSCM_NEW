# -*- coding: utf-8 -*-
"""E2E 테스트 결과 중 CheckList 판정에 들어가지 않던 기능 시험 → 원장 ES- 행 (2026-11-18 사용자 지시
   "누락된 기능테스트가 있으면 CheckList에 넣도록")

  python tools/Harness/verify/e2e_suite_ingest.py <MENU_ID>
  run_verify 가 eg_ingest 바로 뒤에 부른다(원장을 다시 만들 때마다 같이 다시 넣는다 · 이전 ES- 행은 지우고 다시 만든다).

  2026-11-18 전 화면 E2E 요약(Doc/e2e/results/*/_summary.csv) 실측: judge 가 읽는 기록 = smoke cond·common·columns·i18n, auth·authcrud access·buttons·authcrud·cascade.
  읽지 않던 기능 시험 기록을 여기서 옮긴다.
    crud(crud 종류·authcrud 안의 crud) → F1 저장 후 DB 반영(마커 행 추가 → 저장 → 재조회 → 수정 → 삭제 · 편집 저장형은 값 변경 → 복원)
    auth division                    → J1 Division 별 조회
    dberr(BE 5xx)                    → F4 저장·조회 SQL 오류 0 (이 화면 호출 경로만 · 공통 경로는 참고)
    auth·authcrud gap                → J4 메뉴 권한 없는 계정의 직접 접근(참고 · 판정 근거는 eg_auth 새 세션 측정, 계정 순회 탭은 앞 계정 화면을 물려받아 허위 FAIL, 11-17 SSP0020)
    smoke labels                     → G4 조회조건 라벨 표시
    smoke header                     → H3 그리드 헤더 행 구성
  옮기지 않는 기록 = calls·condsum·commonsum(요약) · console(FE 게이트 fe_gate.py 가 판정) · dynamic(기대값 없는 목록)

  판정 원칙(허위 오류 금지)
    - 실행 예외(클릭 시간 초과·테스트 시간 초과·브라우저 닫힘)나 시험 행 저장 불가만으로 실패한 기록 = ERROR(측정 전제 미충족 · 미검증). FAIL 아님
    - 복원 실패(restored=N)는 ERROR + '[수동 복원 확인 필요]'
    - 실행 예외 없이 저장 요청이 갔는데 반영·삭제가 확인되지 않으면 FAIL
    - 결과 기록이 없는 종류는 e2e_suite.json 의 사유로 ERROR 행 1개(미검증)를 만든다
    - 실행했으나 요약이 갱신되지 않은 종류(e2e_suite.json fresh=false)는 지난 행을 쓰지 않고 ERROR 행 1개를 만든다(T770)
  python tools/Harness/verify/e2e_suite_ingest.py --selftest
"""
import csv, hashlib, io, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
sys.path.insert(0, HERE)
import safe_io  # noqa: E402
csv.field_size_limit(10 ** 8)
RX_EXC = re.compile(r'예외|Timeout|timeout|exceeded|has been closed|locator\.', re.I)
RX_MARKER = re.compile(r'마커 행 저장|재조회 후 신규 행 존재|SAVE call-proc 없음|마커 행 정리|Insert 후 행 증가 없음|첫 저장 호출 0건')


def rid(mid, *parts):
    return 'ES-' + hashlib.md5('|'.join([mid] + [str(x) for x in parts]).encode('utf-8')).hexdigest()[:8]


def kv(text):
    return dict(re.findall(r'(\w+)=([^\s·]*)', text or ''))


def crud_verdict(ann, errors, status):
    """crud 기록 1건 → (결과, 근거)"""
    d = kv(ann); errs = (errors or '').strip(); both = f'{ann} {errs}'
    if (status or '').upper() == 'PASS' and d.get('restored', 'Y') != 'N':
        return 'PASS', f"저장 왕복 확인 · {ann[:300]}"
    # T786(2026-12-01 SCP0028 ES-9df30e6a): 첫 시도가 화면 업무 검증(시험 값 문제)에 막혀 저장 요청이 없었고 재시도에서 저장·재조회·원복이 모두 확인된 FLAKY = 통과.
    #   첫 시도 오류가 저장 오류(ORA·HTTP·서버 실패)이거나 사유 기록이 없으면 종전 FAIL 그대로
    if (status or '').upper() == 'FLAKY' and all(d.get(k) == 'Y' for k in ('saved', 'found', 'restored')) and (d.get('saveCalls') or '0') not in ('0',):
        f1 = [re.sub(r'^\[첫 시도\]\s*(?:Error:\s*)?', '', p.strip()) for p in errs.split('||') if p.strip().startswith('[첫 시도]')]
        blk = [p for p in f1 if re.match(r'수정 저장 성공 SAVE: \S', p)]
        if blk and not re.search(r'ORA-|PLS-|HTTP \d|Exception|실패|오류|에러|fail|error|call-proc 없음', blk[0][len('수정 저장 성공 '):], re.I):
            return 'PASS', f"저장 왕복 확인(재시도 통과 · 첫 시도는 화면 업무 검증에 막혀 저장 요청 없음: {blk[0][len('수정 저장 성공 SAVE: '):][:120]}) · {ann[:300]}"
    if d.get('restored') == 'N':
        return 'ERROR', f"[수동 복원 확인 필요] 시험 값 복원 실패 · {ann[:300]} · 오류: {errs[:300]}"
    if RX_EXC.search(both):
        return 'ERROR', f"[측정 전제 미충족: 실행 예외] 저장 기능 판정 못 함 · {ann[:300]} · 오류: {errs[:300]}"
    parts = [p.strip() for p in re.split(r'\|\||<br>|\n', errs) if p.strip()]
    # 2026-11-25 T559(SCP0005 ES-88905017): 저장 요청 0건 + 시험이 필수 칸을 못 채운 표시(crud.ts T558) = 측정 전제 미충족(ERROR) · 다른 단언 오류가 섞여도 FAIL 로 적지 않음
    if d.get('saveCalls') in ('0', None) and '[시험 입력 미충족]' in both:
        return 'ERROR', f"[측정 전제 미충족: 시험 필수 칸 입력 실패 · 저장 요청 없음(saveCalls={d.get('saveCalls', '?')})] · {ann[:300]} · 오류: {errs[:300]}"
    if (d.get('saveCalls') in ('0', None) or d.get('saved') == 'N') and (not parts or all(RX_MARKER.search(p) for p in parts)):
        return 'ERROR', f"[측정 전제 미충족: 시험 행 저장 요청 없음(saveCalls={d.get('saveCalls', '?')})] 화면 검증·필수 칸에 막혔을 수 있음 · {ann[:300]} · 오류: {errs[:300]}"
    return 'FAIL', f"저장 왕복 실패 · {ann[:300]} · 오류: {errs[:400]}"


def not_fresh(rec):
    """T770: 실행을 시도했으나 그 종류의 요약이 갱신되지 않은 기록(e2e_suite.py fresh=False). fresh 가 없던 때의 기록은 재사용이 아니고 실행기가 0, 1 밖의 코드로 끝난 것"""
    if 'fresh' in rec:
        return rec['fresh'] is False
    return not rec.get('reused') and not str(rec.get('reason') or '').startswith('최신 결과 재사용') and rec.get('rc') not in (None, 0, 1)


HELP_OPTS = ('--help', '-h')


def main():
    # 개선안 20261209072303_SELF: 허용 옵션 = --selftest(__main__ 이 거름). 그 밖의 '-' 인자는 화면 ID 로 쓰지 않고 원장·e2e_results.json 도 쓰지 않음.
    #   --help, -h = 사용법 출력 후 0, 그 밖 = 사용법 출력 후 2(종전 '<ID> --bogus' 는 원장을 다시 씀)
    bad = [x for x in sys.argv[1:] if x.startswith('-') and x != '--selftest']
    if bad or len(sys.argv) < 2:
        print(__doc__)
        return 0 if bad and all(x in HELP_OPTS for x in bad) else 2
    mid = sys.argv[1].upper()
    import e2e_paths
    vd = os.path.join(ROOT, 'Doc', 'verify', mid)
    # T455: AS-IS 화면 컨트롤 수(Division 조건이 하나도 없을 때만 값 · 있으면 0 = 종전 경로)
    _ctl = []
    try:
        with open(os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', mid, 'controls.csv'), encoding='utf-8-sig') as _f:
            _ctl = [r.get('name') or '' for r in csv.DictReader(_f)]
    except OSError:
        _ctl = []
    no_div = len(_ctl) if _ctl and not any(re.search(r'(?i)div(?!ider)', n) for n in _ctl) else 0
    lp = os.path.join(vd, 'verify_ledger.csv')
    if not os.path.exists(lp):
        print(f'[e2e_suite_ingest] {mid}: 원장 없음, 생략'); return 0
    summ = e2e_paths.summary_rows(mid)
    try:
        suite = json.load(open(os.path.join(vd, 'e2e_suite.json'), encoding='utf-8'))
    except Exception:
        suite = {}
    with open(lp, encoding='utf-8-sig', newline='') as f:
        rd = csv.DictReader(f); fields = rd.fieldnames; rows = [r for r in rd if not r['row_id'].startswith('ES-')]
    out = {}

    def add(key, rule, target, cond, expected, asis, result, evidence, tag):
        r = {k: '' for k in fields}
        r.update({'row_id': rid(mid, key), 'source': 'RULE_SCREEN', 'family': rule[:1], 'rule_id': rule, 'target': target, 'condition': cond, 'expected': expected,
                  'asis_ref': asis, 'method': 'E2E', 'result': 'NOT_RUN', 'area': tag})
        evidence = evidence[:1400] + reuse_note.get(tag.replace('e2e-', '', 1), '')   # 근거 첫 낱말([미측정] 등)로 거르는 곳이 있어 끝에 붙임
        rows.append(r); out[r['row_id']] = {'row_id': r['row_id'], 'result': result, 'evidence': evidence[:1500], 'tobe_ref': f'E2E @{tag}'}

    have = {k: 0 for k in ('crud', 'auth', 'authcrud')}
    # T770(2026-12-01 SCP0005 11-30 auth rc 6 · crud 결과 파일 쓰기 실패): 갱신되지 않은 종류의 지난 행은 반입하지 않음 → 아래 [미측정] 행 1개. 재사용은 실제 측정 시각을 근거 끝에 적음
    skip = {k for k in have if not_fresh(suite.get(k) or {})}
    reuse_note = {k: f" [최신 결과 재사용, 측정 {v.get('measured_at') or '시각 미확인'}]" for k, v in suite.items() if isinstance(v, dict) and v.get('reused') and k not in skip}
    for i, x in enumerate(summ):
        kind = x.get('kind') or ''; st = x.get('status') or ''; errs = x.get('errors') or ''
        if kind in skip:
            continue
        if kind in have:
            have[kind] += 1
        acc = ''; roster = (re.search(r'roster=(\S+(?: \S+)*?) \(', x.get('annotations') or '') or [None, ''])[1]
        for part in (x.get('annotations') or '').split(' || '):
            t, _, desc = part.partition(': '); t = t.strip()
            if t == 'authcrud' and kind == 'authcrud':
                m = re.match(r'(\S+) div=', desc); acc = m.group(1) if m else acc
            if t == 'crud' and kind in ('crud', 'authcrud'):
                res, ev = crud_verdict(desc, errs, st if kind == 'crud' else ('PASS' if 'saved=Y' in desc and 'found=Y' in desc else 'FAIL'))
                d = kv(desc)
                # 2026-11-18 미검증 해소(SCP0096 ES-e648b9a6 lucky-alex): 권한별 CRUD 에서 Save 가 안 보이는 계정(no-save)은 저장 권한이 없는 계정이다 —
                #   저장 왕복(F1) 대상이 아니다(버튼 권한 일치 여부는 J2·authcrud 권한 행이 판정). 관리자 crud(kind=crud)의 Save 비노출은 그대로 미검증·FAIL 경로
                if kind == 'authcrud' and d.get('mode') == 'no-save' and 'Save 비노출' in desc and not (errs or '').strip():
                    res, ev = 'NA', f"이 계정({acc or '?'}) Save 비노출 = 저장 권한 없음 — 저장 왕복 대상 아님(버튼 권한 일치는 J2 행) · {desc[:300]}"
                add(f'crud|{kind}|{i}|{d.get("mode")}', 'F1', f"{mid} E2E {kind} 저장 왕복({d.get('mode', '-')}){' ' + acc if acc else ''}",
                    '마커 행 추가 → 저장 → 재조회 → 수정 → 삭제 · 편집 저장형은 값 변경 → 저장 → 복원', '저장 요청 1건 이상, 재조회 반영, 정리와 복원 완료',
                    'AS-IS 저장 동작(저장 버튼, 저장 SP), tools/E2E/lib/crud.ts', res, ev, f'e2e-{kind}')
            elif t == 'division' and kind.startswith('auth'):
                m = re.match(r'(\S+)\s+set=(\w+)\s+rows=(\d+|\?)\s*alert=(.*)', desc.strip())
                if not m:
                    continue
                div, setv, n, alert = m.groups()
                if setv != 'true' and no_div:
                    # T455(2026-11-20 SCP0005 ES-0967e6d0·ES-fe8e48bc): AS-IS 화면 컨트롤에 Division 조건이 없으면(controls.csv 이름에 Div 0건) TO-BE 도 고를 Division 이 없다 — 측정 대상 없음
                    res, ev = 'NA', f'AS-IS 화면 컨트롤 {no_div} 중 Division 조회조건 0건(controls.csv) · TO-BE Division 선택 칸 없음(set=false) — Division 별 조회 대상 아님 · {desc[:160]}'
                elif setv != 'true':
                    res, ev = 'ERROR', f'[측정 전제 미충족] Division {div} 선택 못 함 · {desc[:200]}'
                elif n in ('0', '?'):
                    res, ev = 'ERROR', f'[측정 전제 미충족: 조회 0행] Division {div} 데이터 없음, 범위 판정 못 함' + (f' · 알림 {alert[:120]}' if alert.strip() else '')
                else:
                    res, ev = 'PASS', f'Division {div} 조회 {n}행' + (f' · 알림 {alert[:120]}' if alert.strip() else '')
                add(f'div|{kind}|{i}|{div}', 'J1', f"{mid} E2E {kind} Division {div} 조회" + (f' · 계정 {roster}' if roster else ''), f'Division {div} 선택 후 조회', '조회 성공 · 데이터 범위 = 선택 Division',
                    'AS-IS Division 권한 조회 · tools/E2E auth 스펙', res, ev, f'e2e-{kind}')
            elif t == 'dberr':
                paths = re.findall(r'500 (\S+)', desc)
                mine = [p for p in paths if mid in p.upper()]
                if mine:
                    res, ev = 'FAIL', f'이 화면 호출 BE 5xx {len(mine)}건: {", ".join(sorted(set(mine)))[:300]} · {desc[:300]}'
                else:
                    res, ev = 'NA', f'BE 5xx 가 이 화면 밖 공통 경로만({", ".join(sorted(set(paths)))[:200]}), 화면 판정 대상 아님(참고) · {desc[:200]}'
                add(f'dberr|{kind}|{i}', 'F4', f"{mid} E2E {kind} BE 서버 오류", f'E2E {kind} 실행 중 BE 응답', '이 화면 호출 5xx 0건', 'AS-IS 조회·저장 정상(공통 규칙)', res, ev, f'e2e-{kind}')
            elif t == 'gap' and kind.startswith('auth'):
                add(f'gap|{kind}|{i}', 'J4', f"{mid} E2E {kind} 메뉴 권한 없는 계정 직접 접근", '메뉴 권한 없는 계정으로 /view/<ID> 직접 접근', '접근 차단 또는 기능 비노출',
                    'AS-IS 메뉴 권한', 'NA', f'[참고] {desc[:300]}, 계정 순회 탭 측정이라 판정 근거 아님. J4 판정 = eg_auth 새 브라우저 세션 측정(사용자 지시 2026-11-17)', f'e2e-{kind}')
            elif t == 'labels' and kind == 'smoke':
                m = re.search(r'일치 (\d+) / 누락 (\d+)(?::\s*(.*))?', desc)
                if not m:
                    continue
                ok_n, miss_n, names = m.group(1), int(m.group(2)), (m.group(3) or '').split(' / ')[0].strip()  # ' / 제외 n: …' 는 측정 제외 목록(누락 아님)
                res = 'PASS' if miss_n == 0 else '판정필요'
                ev = f'조회조건 라벨 일치 {ok_n} · 누락 {miss_n}' + (f': {names[:200]}' if names else '') + ('' if miss_n == 0 else ', TO-BE 룰(라벨 변경 CR-092 · 필수 표시 CR-077 등) 해당 여부 확인 필요')
                add(f'labels|{i}', 'G4', f"{mid} E2E smoke 조회조건 라벨", '화면 열기 · 접힌 조건 펼침', '기대 라벨(TO-BE LBL · AS-IS 라벨) 전부 표시', 'AS-IS 조회조건 라벨 · msg_master', res, ev, 'e2e-smoke')
            elif t == 'header' and kind == 'smoke':
                m = re.search(r'As-is 헤더 (\d+)행.*?To-Be 행 (\d+)', desc)
                if not m:
                    continue
                a_n, t_n = m.groups()
                res = 'PASS' if a_n == t_n else '판정필요'
                add(f'header|{i}', 'H3', f"{mid} E2E smoke 그리드 헤더 행", '화면 열기 · 그리드 헤더', 'AS-IS 헤더 행 수 = TO-BE', 'AS-IS SetSheetHeaderColumn·ColumnHeaderSpan',
                    res, f'{desc[:300]}' + ('' if res == 'PASS' else ', 행 수 차이: 디자인 룰 여부 확인 필요'), 'e2e-smoke')
    # 실행 기록이 없는 종류 = 미검증 행(사유 = e2e_suite.json)
    for kind, n in have.items():
        if n:
            continue
        s = suite.get(kind) or {}
        why = s.get('reason') or 'E2E 결과 없음, CheckList 전체 실행(E2E 포함)에서 e2e_suite.py 가 실행'
        add(f'none|{kind}', {'crud': 'F1', 'auth': 'J1', 'authcrud': 'J2'}[kind], f"{mid} E2E {kind} 실행", f'run-e2e.cmd {kind} {mid}', f'{kind} 시험 실행 · 결과 기록',
            'AS-IS 저장·권한 동작 · tools/E2E', 'ERROR', f'[미측정] {why}', f'e2e-{kind}')
    seen = {}
    for r in rows:
        seen[r['row_id']] = r
    rows = list(seen.values())
    try:
        import applicability as _AP
        need = [r for r in rows if r['row_id'].startswith('ES-') and not (r.get('applicable') or '').strip()]
        if need:
            _AP.apply(need, mid, '')
    except Exception as _ex:
        print(f'[e2e_suite_ingest] 적용성 보충 실패(무시): {_ex}')
    buf = io.StringIO(newline='')
    w = csv.DictWriter(buf, fieldnames=fields); w.writeheader(); w.writerows(rows)
    safe_io.write_text(lp, buf.getvalue(), 'utf-8-sig', log=print)
    ej = os.path.join(vd, 'e2e_results.json')
    # 2026-12-02 T821(SSP0005 03:38 e2e_results.json 763건 → 156건): 잠긴 파일을 못 읽은 것을 '이전 결과 없음'으로 보고 덮어써 시험 판정이 사라졌다 → 못 읽으면 멈춘다(T284 와 같은 유형, safe_io)
    prev = safe_io.read_json_list(ej)
    keep = [e for e in prev if not str(e.get('row_id', '')).startswith('ES-')]
    safe_io.write_text(ej, json.dumps(keep + list(out.values()), ensure_ascii=False, indent=1).replace('\n', os.linesep), 'utf-8', log=print)
    import collections
    print(f"[e2e_suite_ingest] {mid}: E2E 기록 crud {have['crud']} · auth {have['auth']} · authcrud {have['authcrud']} → 원장 ES- 행 {len(out)} · "
          f"{dict(collections.Counter(o['result'] for o in out.values()))}")
    return 0


def selftest():
    """python e2e_suite_ingest.py --selftest : 임시 폴더 표본(지난 요약 1행 + e2e_suite.json 기록별 판정). DB, 브라우저, 화면 파일을 쓰지 않음"""
    import tempfile
    import e2e_paths
    global ROOT
    mid = 'ZZT0001'; keep = (ROOT, e2e_paths.RES, sys.argv); ok = True
    cases = [('지난 요약 + rc 6(갱신 안 됨)', {'ran': False, 'rc': 6, 'fresh': False, 'reason': '실행 실패 rc=6'}, 'ERROR', '[미측정]'),
             ('지난 요약 + rc 1 + 갱신 안 됨', {'ran': False, 'rc': 1, 'fresh': False, 'reason': '요약 갱신 안 됨'}, 'ERROR', '[미측정]'),
             ('rc 1 + 갱신됨 = 종전 판정', {'ran': True, 'rc': 1, 'fresh': True, 'reason': '실행'}, 'PASS', '저장 왕복 확인'),
             ('재사용 = 종전 판정 + 실제 측정 시각', {'ran': False, 'rc': 0, 'reused': True, 'measured_at': '2026-11-25 23:41:46', 'reason': '최신 결과 재사용'}, 'PASS', '[최신 결과 재사용, 측정 2026-11-25 23:41:46]'),
             ('fresh 없는 옛 기록 rc 6', {'ran': False, 'rc': 6, 'reason': '실행 실패 rc=6'}, 'ERROR', '[미측정]'),
             ('fresh 없는 옛 기록 rc 0 = 종전 판정', {'ran': True, 'rc': 0, 'reason': '실행 · 전부 PASS'}, 'PASS', '저장 왕복 확인')]
    try:
        for name, rec, want, text in cases:
            with tempfile.TemporaryDirectory() as d:
                ROOT = d; e2e_paths.RES = os.path.join(d, 'res'); vd = os.path.join(d, 'Doc', 'verify', mid)
                os.makedirs(vd); os.makedirs(os.path.join(e2e_paths.RES, mid))
                with open(os.path.join(vd, 'verify_ledger.csv'), 'w', encoding='utf-8-sig') as f:
                    f.write('row_id,source,family,rule_id,axis,area,target,condition,expected,asis_ref,method,tobe_ref,result,evidence,applicable,applicable_why\n')
                with open(os.path.join(e2e_paths.RES, mid, '_summary.csv'), 'w', encoding='utf-8-sig', newline='') as f:
                    w = csv.writer(f); w.writerow('menu_id,kind,account,status,duration_ms,soft_fails,errors,annotations'.split(','))
                    w.writerow([mid, 'crud', '', 'PASS', 1, 0, '', 'crud: mode=insert saved=Y found=Y restored=Y saveCalls=2'])
                with open(os.path.join(vd, 'e2e_suite.json'), 'w', encoding='utf-8') as f:
                    json.dump({'crud': rec}, f)
                sys.argv = ['e2e_suite_ingest.py', mid]
                main()
                with open(os.path.join(vd, 'e2e_results.json'), encoding='utf-8') as f:
                    got = [(x['result'], x['evidence']) for x in json.load(f) if x['tobe_ref'] == 'E2E @e2e-crud']
            good = len(got) == 1 and got[0][0] == want and text in got[0][1]
            ok = ok and good
            print(f"[{'PASS' if good else 'FAIL'}] {name}: {got} (기대 1행 {want} '{text}')")
    finally:
        ROOT, e2e_paths.RES, sys.argv = keep
    fa = 'mode=edit-save saved=Y found=Y restored=Y saveCalls=2'
    for name, er, want in (('FLAKY 첫 시도 업무 검증', '[첫 시도] Error: 수정 저장 성공 SAVE: Increment은 Lot Size 보다 클 수 없습니다. || [첫 시도] Error: 원래 값으로', 'PASS'), ('FLAKY 첫 시도 저장 오류', '[첫 시도] Error: 수정 저장 성공 SAVE: ORA-00001', 'FAIL'),
                           ('FLAKY 사유 없음', '', 'FAIL'), ('FLAKY 첫 시도 저장 요청 없음', '[첫 시도] Error: 수정 저장 성공 SAVE: SAVE call-proc 없음', 'FAIL')):
        got = crud_verdict(fa, er, 'FLAKY')[0]; ok = ok and got == want
        print(f"[{'PASS' if got == want else 'FAIL'}] {name}: {got} (기대 {want})")
    print('ALL PASS' if ok else 'FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(selftest() if '--selftest' in sys.argv else main())
