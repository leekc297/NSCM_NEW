# -*- coding: utf-8 -*-
"""구현 엔진 v2 — 작업 원장(work ledger) 단일화 (2026-10-26)

  python tools/Harness/verify/impl_engine.py <MENU_ID>

  사용자 지시: "아직 검증되지 않은 673건은 구현되고 검증되어야 한다" · "대조표 미구현이면 FAIL 인데 구현 대기열로 따로 분류한 이유?"
  → 판정(mapping_trace)과 별개의 '대기열' 을 두지 않는다. **PASS·NA 가 아닌 검사 인스턴스 전부 = 할 일** 하나의 원장에 담는다.
     원장이 0건이 될 때까지 화면은 완료가 아니다(check.js VC1 · G11).

  입력: Doc/verify/<ID>/mapping_trace_instances.csv · mapping_trace.csv · mapping_trace_checks.csv (mapping_trace.py v2)
        fixlist.csv(보완대상목록 — 원장 FAIL 의 계층 분류·FX 번호 연결) · tools/Harness/harness.json repairScope
  출력: Doc/verify/<ID>/work_ledger.csv · work_ledger.md · work_ledger_summary.json
  작업 유형(결과 → 해야 할 일)
    W1 기능 구현        FAIL X-NOTIMPL(대조표 미구현) · AS-IS 엔드포인트의 TO-BE 프로시저 대응 없음
    W2 구현 위치 확인   FAIL X-LOC — 대조표의 구현 위치가 소스에 없음(구현 누락 또는 대조표 오기)
    W3 동작 수정        그 외 FAIL — 보완대상목록 FX 번호·계층 연결
    W4 검사기 구현      TODO — 검증 엔진에 검사기를 만든다 + 그 전에 구현 여부부터 확인(TO-BE 흔적 없으면 '구현 의심')
    W5 검사기 연결      NOPATH — 검사기는 있으나 이 대상을 실행하는 경로가 없다(ledger.py 원장 항목 생성 또는 @trace 확장)
    W6 검증 실행        NOT_RUN — 검사기·경로 있음, 실행만 남음(smoke·auth·crud 스펙 생성/실행 또는 @verify/@trace 재실행)
    W7 기대값 확정      REVIEW(판정필요)·WARN — AS-IS 원문·사람 확인으로 기대 확정 후 재판정(X-REASON = 대조표 사유 보강)
    W8 구현 후 검증     BLOCKED — 선행 W1(같은 대조표 행) 완료 후 검증
    W9 도구 오류        ERROR — 판정 불가(도구·환경) 원인 해소 후 재판정
  담당 층: DB(PKG·SP·메타 — 🛠️/🧯 적용 가능) · FE(repairScope=DB_ONLY 면 가이드만) · 대조표(문서 보강) · 하네스(검증 엔진) · E2E(실행) · 사람(판정)
  이 스크립트는 코드를 고치지 않는다.
"""
import csv, json, os, re, sys, collections, datetime
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root, harness_file as _vc_hfile; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')
_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)
def _harness_path(): return _vc_hfile() if ROOT == _ROOT0 else os.path.join(ROOT, 'tools', 'Harness', 'harness.json')  # harness.json = vibe_ctx harness_file()(개선안 20261202234724_SELF)
HERE = os.path.dirname(os.path.abspath(__file__))
DOC = os.path.join(ROOT, 'Doc')
csv.field_size_limit(10 ** 8)
rdcsv = lambda p: list(csv.DictReader(open(p, encoding='utf-8-sig'))) if os.path.exists(p) else []
RX_DB = re.compile(r'SHEET_COLUMNS|INPUT_TP_CD|CMBO|콤보 ?SQL|PROC_M|API_M|\bPKG_|\bP_[A-Z0-9_]{4,}|SCM_ADM_|SCM_MST_|TO-BE 프로시저|AS-IS 엔드포인트', re.I)  # 수정 위치가 DB 객체·메타로 서술된 행만 DB
WNAME = {'W1': '기능 구현', 'W2': '구현 위치 확인', 'W3': '동작 수정', 'W4': '검사기 구현', 'W5': '검사기 연결', 'W6': '검증 실행', 'W7': '기대값 확정', 'W8': '구현 후 검증', 'W9': '도구 오류'}
RUNNER_HOW = {'smoke': 'smoke 스펙 생성·실행(🧪 E2E smoke)', 'auth': 'auth/authcrud 스펙 생성·실행', 'crud': 'crud 스펙 생성·실행', 'trace': '검증 엔진 @trace 재실행(run_verify)',
              'verify': '@verify 재실행(run_verify)', 'meta': 'judge.py META 판정(DB 접속)', 'static': 'mapping_trace.py 재실행'}


def msg_mapper():
    """AS-IS 메시지 ID → TO-BE ID (문구 일치 — tools/Harness/lib/msgmap.js 와 같은 규칙: KO → EN, 자리표시자 {n}). AS-IS ID 를 그대로 쓰면 다른 문구가 된다"""
    nm = lambda t: re.sub(r"""[\s.,!?。！？:;'"`·~\-_()\[\]]""", '', re.sub(r'\{\s*\d+\s*\}', '{n}', str(t or '')).lower())
    unq = lambda t: str(t or '').strip('"')
    asis = {unq(r.get('MessageID')).upper(): (unq(r.get('Ko')), unq(r.get('En'))) for r in rdcsv(os.path.join(DOC, 'asisfacts', 'db', 'meta', 'dbo.TB_FX_MessageInfo.csv'))}
    by = collections.defaultdict(list)
    for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'msg_master.csv')):
        if r.get('msg_id', '').startswith('MSG') and r.get('use_yn', 'Y') == 'Y' and r.get('msg_nm'): by[(r['lang_cd'].upper(), nm(r['msg_nm']))].append(r['msg_id'])
    def f(mid):
        ko, en = asis.get(mid.upper(), ('', ''))
        c = by.get(('KO', nm(ko)), []) if ko else []
        c = c or (by.get(('EN', nm(en)), []) if en else [])
        return (sorted(set(c))[0] if c else ''), ko or en
    return f


def main():
    mid = (sys.argv[1] if len(sys.argv) > 1 else '').upper()
    if not mid: print(__doc__); return 2
    od = os.path.join(DOC, 'verify', mid)
    inst = rdcsv(os.path.join(od, 'mapping_trace_instances.csv'))
    if not inst: print(f'[ERROR] {od}/mapping_trace_instances.csv 없음 — mapping_trace.py {mid} 먼저'); return 2
    trows = {r['row_id']: r for r in rdcsv(os.path.join(od, 'mapping_trace.csv'))}
    rows_of = collections.defaultdict(list)
    for r in rdcsv(os.path.join(od, 'mapping_trace_checks.csv')): rows_of[r['instance']].append(r['row_id'])
    summ = json.load(open(os.path.join(od, 'mapping_trace_summary.json'), encoding='utf-8'))
    defs = {r['check']: r for r in rdcsv(os.path.join(HERE, 'mapping_checkdefs.csv'))}
    scope = 'DB_ONLY'
    try: scope = json.load(open(_harness_path(), encoding='utf-8-sig')).get('repairScope', 'DB_ONLY')
    except Exception: pass
    fe_guide = scope == 'DB_ONLY'
    fixl = rdcsv(os.path.join(od, 'fixlist.csv')); fix_by_row = {r['row_id']: r for r in fixl}
    # TO-BE 흔적(W4 구현 의심 판정) — 화면 FE 소스 · SHEET_COLUMNS · 문구로 환산한 TO-BE MSG ID
    page = os.path.join(ROOT, summ.get('fe_page') or '__none__'); fe_txt = ''
    for dp, dn, fs in os.walk(page) if os.path.isdir(page) else []:
        dn[:] = [x for x in dn if x not in ('node_modules', '__tests__')]  # R561 시험 폴더 제외
        for f in fs:
            if f.endswith(('.ts', '.tsx')) and not re.search(r'\.(test|spec|asis\.spec)\.', f):  # R561 시험 파일 제외(i18n_static.py:145 와 같음)
                try: fe_txt += open(os.path.join(dp, f), encoding='utf-8').read() + '\n'
                except Exception: pass
    meta_cols = {r['column_name'] for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'sheet_columns.csv')) if r.get('column_name')}
    procs = {re.sub(r'^(P_|UP_|SP_)', '', r['proc'].split('.')[-1].upper()) for r in rdcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv')) if r.get('proc')}
    mmap = msg_mapper()

    def trace_of(d):
        """TO-BE 구현 흔적 — 있음/없음/판단불가"""
        if d['et'] == 'COL': return '있음(SHEET_COLUMNS)' if d['name'] in meta_cols else ('있음(FE 소스)' if re.search(r'\b' + re.escape(d['name']) + r'\b', fe_txt) else '없음')
        if d['et'] == 'MSG':
            t, txt = mmap(d['name'])
            if not t: return f"없음(TO-BE 에 '{txt[:30]}' 문구 메시지 미등록)"
            return f'있음({t})' if t in fe_txt else f'없음(TO-BE {t} 발생 지점이 화면 소스에 없음)'
        if d['et'] in ('COND', 'BTN'):
            als = [x for x in d['display'].split(' / ') if len(x) >= 3] + [d['name']]
            return '있음(FE 소스)' if any(re.search(r'(?<![A-Za-z0-9_])' + re.escape(a) + r'(?![A-Za-z0-9_])', fe_txt) for a in als) else '없음'
        if d['et'] == 'SP':
            return '있음(PROC_M)' if re.sub(r'^(P_|UP_|SP_)', '', d['name'].split('.')[-1].upper()) in procs else '없음(PROC_M 대응 없음)'
        return '판단불가(대상 단위 ' + d['et'] + ')'

    def owner(d, text):
        if fe_guide: fe = 'FE(repairScope=DB_ONLY — 이번 범위 밖)'
        else: fe = 'FE(적용 대상 — 공통 컴포넌트는 변경 전 확인)'
        return 'DB(🛠️/🧯 적용 가능)' if RX_DB.search(text) else fe

    out = []
    for d in inst:
        res = d['result']
        if res in ('PASS', 'NA'): continue
        df = defs.get(d['check'], {}); rids = list(dict.fromkeys(rows_of.get(d['key'], [])))
        rtxt = ' '.join(trows.get(r, {}).get('summary', '') for r in rids[:5])
        runners = [x for x in (df.get('runner') or 'verify').split('|') if x]
        tr = ''
        if res == 'FAIL' and d['check'] == 'X-NOTIMPL':
            w = 'W1'; what = f"대조표 미구현 행 구현 — {trows.get(d['name'], {}).get('summary', '')[:200]}"; who = owner(d, rtxt)
            done = f"대조표 상태 '구현' + 구현 위치 기입 → 같은 행의 BLOCKED 검사 실행(W8)"
        elif res == 'FAIL' and d['check'] == 'X-LOC':
            w = 'W2'; what = f"구현 위치 확인·대조표 보강 — {d['why'][:160]}"; who = '대조표(FE __asis-mapping__.md)'
            done = 'X-LOC PASS(구현 위치 파일:라인 실존)'
        elif res == 'FAIL':
            fx = next((fix_by_row[x] for x in re.findall(r'(V-[0-9a-f]{8}|T-[0-9a-f]{8})', d['why'] + ' ' + d.get('trace_row', '')) if x in fix_by_row), None)
            w = 'W3'; what = f"{d['check']} FAIL 수정 — {d['display'][:60]}: {d['why'][:140]}" + (f" ({fx['fix_id']})" if fx else '')
            who = (f"{fx['layer_name']}({fx['apply']})" if fx else owner(d, rtxt + ' ' + d['why'])); done = f"{d['check']} 재판정 PASS(judge + @verify/@trace)"
        elif res == 'TODO':
            tr = trace_of(d)
            w = 'W4'; what = f"검사기 구현 {d['check']} — {df.get('how', '')[:120]} · 대상 {d['display'][:50]}"
            who = '하네스(검증 엔진 _trace.spec.ts)' + (' + 구현 확인(TO-BE 흔적 없음 → 구현 의심)' if tr.startswith('없음') else '')
            done = f"{d['check']} 판정 PASS — 검사기 구현 → 원장 TRACE 행 실행"
        elif res == 'NOPATH':
            tr = trace_of(d)
            w = 'W5'; what = f"검사기 연결 {d['check']}({df.get('checker', '')[:40]}) → 대상 {d['et']} {d['display'][:50]}"
            who = '하네스(ledger.py 원장 항목 생성 또는 @trace 확장)' + (' + 구현 확인(TO-BE 흔적 없음)' if tr.startswith('없음') else '')
            done = f"{d['check']} 판정 PASS"
        elif res == 'NOT_RUN':
            w = 'W6'; what = f"{d['check']} 실행 — {d['display'][:50]} · {d['why'][:100]}"; who = 'E2E(' + ' / '.join(RUNNER_HOW.get(x, x) for x in runners) + ')'
            done = f"{d['check']} 판정 PASS"
        elif res in ('REVIEW', 'WARN'):
            w = 'W7'
            if d['check'] == 'X-REASON': what = f"제외·해당없음 사유 근거 보강 — {trows.get(d['name'], {}).get('summary', '')[:150]}"; who = '대조표(사유 열: 룰·지시·AS-IS 원문·이동 위치)'
            else: what = f"{d['check']} 기대값 확정 — {d['display'][:50]}: {d['why'][:150]}"; who = '사람 판정 / AS-IS 원문 확인 → 재판정'
            done = f"{d['check']} PASS 또는 FAIL 로 확정(판정필요 0)"
        elif res == 'BLOCKED':
            pre = [r for r in rids if trows.get(r, {}).get('verdict') == '미구현']
            w = 'W8'; what = f"{d['check']} — 대조표 미구현 행 {', '.join(pre[:4])} 구현 후 검증 · 대상 {d['display'][:50]}"; who = '선행 W1 완료 후 ' + ('E2E' if 'E2E' in df.get('method', '') else '검증')
            done = f"선행 W1 완료 → {d['check']} PASS"
        else:
            w = 'W9'; what = f"{d['check']} 도구 오류 — {d['why'][:150]}"; who = '하네스·환경'; done = '재판정'
        out.append({'work_id': '', 'type': w, 'type_name': WNAME[w], 'check': d['check'], 'layer': d['layer'], 'result': res, 'target_unit': d['et'], 'target': d['display'][:80],
                    'owner': who, 'what': what[:400], 'tobe_trace': tr, 'asis_ref': d.get('cs', '')[:200], 'rows': len(rids), 'row_ids': ' '.join(rids[:12])[:300],
                    'done_when': done, 'instance': d['key'], 'trace_row': d.get('trace_row', '')})
    order = {k: i for i, k in enumerate(WNAME)}
    out.sort(key=lambda x: (order[x['type']], x['layer'], x['check'], x['target']))
    for i, x in enumerate(out, 1): x['work_id'] = f'WK-{mid}-{i:04d}'
    cols = list(out[0].keys()) if out else ['work_id']
    with open(os.path.join(od, 'work_ledger.csv'), 'w', encoding='utf-8-sig', newline='') as fp:
        w = csv.DictWriter(fp, fieldnames=cols); w.writeheader(); [w.writerow(x) for x in out]
    for old in ('impl_queue.csv', 'impl_queue.md', 'impl_queue_summary.json', 'engine_backlog.md'):  # v1 산출물(대기열 분리) 폐기 — 작업 원장 하나로 통합
        p = os.path.join(od, old)
        if os.path.exists(p): os.remove(p)
    ct = collections.Counter(x['type'] for x in out)
    total = len(inst); done_n = sum(1 for d in inst if d['result'] in ('PASS', 'NA'))
    susp = [x for x in out if x['tobe_trace'].startswith('없음')]
    by_check = collections.defaultdict(collections.Counter)
    for x in out: by_check[x['check']][x['type']] += 1
    by_owner = collections.Counter(re.sub(r'\(.*', '', x['owner']).strip() for x in out)
    json.dump({'menu_id': mid, 'generated': datetime.datetime.now().isoformat(timespec='seconds'), 'instances': total, 'done': done_n, 'open': len(out), 'by_type': dict(ct),
               'by_owner': dict(by_owner), 'suspect_not_implemented': len(susp), 'by_check': {k: dict(v) for k, v in by_check.items()}},
              open(os.path.join(od, 'work_ledger_summary.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    L = [f'# 작업 원장 — {mid} · {datetime.datetime.now():%Y-%m-%d %H:%M}', '',
         f'> 검사 인스턴스 {total}건 중 PASS·NA {done_n}건 외 **{len(out)}건 전부가 할 일**이다(판정과 별도 대기열 없음). 0건이 될 때까지 화면 미완료(VC1·G11).',
         f'> 보완 범위 repairScope = **{scope}** — FE 항목은 {"이번 범위 밖(DB_ONLY)" if fe_guide else "적용 대상"}. 이 원장은 코드를 고치지 않는다.', '',
         '| 유형 | 할 일 | 건수 | 완료 조건 |', '|---|---|---|---|']
    DONE = {'W1': '대조표 구현 + 위치 기입 → W8 실행', 'W2': '구현 위치 실존', 'W3': '재판정 PASS', 'W4': '검사기 구현 → 실행 PASS', 'W5': '원장 항목/엔진 연결 → 실행 PASS',
            'W6': '실행 → PASS', 'W7': '기대 확정 → PASS/FAIL', 'W8': '선행 W1 → PASS', 'W9': '원인 해소 → 재판정'}
    for k in WNAME:
        if ct.get(k): L.append(f'| {k} | {WNAME[k]} | {ct[k]} | {DONE[k]} |')
    L += ['', f'- 담당: ' + ' · '.join(f'{k} {v}' for k, v in by_owner.most_common()),
          f'- **구현 의심**(검사기 없음/경로 없음인데 TO-BE 흔적도 없음): {len(susp)}건 — 검증 전에 구현 여부부터 확인', '',
          '## 검사별 할 일 분포', '', '| 검사 | 층 | ' + ' | '.join(WNAME) + ' | 검사 방법 |', '|---' * (len(WNAME) + 3) + '|']
    for k, c in sorted(by_check.items(), key=lambda kv: -sum(kv[1].values())):
        L.append(f"| {k} | {defs.get(k, {}).get('layer', '')} | " + ' | '.join(str(c.get(t, 0) or '') for t in WNAME) + f" | {defs.get(k, {}).get('how', '')[:70]} |")
    for k in WNAME:
        sub = [x for x in out if x['type'] == k]
        if not sub: continue
        L += ['', f'## {k} {WNAME[k]} ({len(sub)})', '', '| ID | 검사 | 대상 | 담당 | 할 일 | TO-BE 흔적 | 대조표 행 |', '|---|---|---|---|---|---|---|']
        L += [f"| {x['work_id']} | {x['check']} | {x['target'][:40].replace('|', '/')} | {x['owner'][:40]} | {x['what'][:130].replace('|', '/')} | {x['tobe_trace'][:30]} | {x['rows']} ({x['row_ids'][:40]}) |" for x in sub]
    open(os.path.join(od, 'work_ledger.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f"{mid}: 작업 원장 {len(out)}건(인스턴스 {total} 중 PASS·NA {done_n}) — " + ' · '.join(f'{k} {WNAME[k]} {v}' for k, v in sorted(ct.items())) + f" · 구현 의심 {len(susp)} → Doc/verify/{mid}/work_ledger.md")
    return 0


_ST_FLIP = False  # True = 자기 시험의 PASS 표본을 FAIL 로 바꿔 시험이 실패하는지 확인(뒤집기 확인용)


def selftest():
    """작업 원장 유형 판정(W1~W9) 자가 시험(개선안 20261217210009_SELF). 임시 폴더로 ROOT, DOC 를 바꿔 표본 11행을 넣고 main() 을 부름"""
    import shutil, tempfile
    flip = _ST_FLIP
    global ROOT, DOC
    r0, d0, a0 = ROOT, DOC, sys.argv
    tmp = tempfile.mkdtemp(prefix='impl_engine_st_')
    ok = True

    def chk(name, cond):
        nonlocal ok
        ok &= bool(cond); print(('PASS ' if cond else 'FAIL ') + name)

    def wcsv(p, cols, rows):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'w', encoding='utf-8-sig', newline='') as fp:
            w = csv.writer(fp); w.writerow(cols); [w.writerow(r) for r in rows]
    try:
        ROOT = tmp; DOC = os.path.join(tmp, 'Doc')
        od = os.path.join(DOC, 'verify', 'ZZTEST')
        os.makedirs(os.path.join(tmp, 'tools', 'Harness'), exist_ok=True)
        json.dump({'repairScope': 'DB_ONLY'}, open(os.path.join(tmp, 'tools', 'Harness', 'harness.json'), 'w', encoding='utf-8'))
        ic = ['key', 'result', 'check', 'et', 'name', 'display', 'why', 'layer', 'cs', 'trace_row']
        wcsv(os.path.join(od, 'mapping_trace_instances.csv'), ic, [
            ['k01', 'FAIL' if flip else 'PASS', 'X-COL', 'COL', 'A', 'A', '', 'L', '', ''],
            ['k02', 'NA', 'X-COL', 'COL', 'B', 'B', '', 'L', '', ''],
            ['k03', 'FAIL', 'X-NOTIMPL', 'ROW', 'R1', 'R1', '', 'L', '', ''],
            ['k04', 'FAIL', 'X-LOC', 'ROW', 'R2', 'R2', '위치 없음', 'L', '', ''],
            ['k05', 'FAIL', 'X-COL', 'COL', 'C', 'C', '값 다름 V-0000000a', 'L', '', ''],
            ['k06', 'TODO', 'X-COL', 'COL', 'PLAN_QTY', 'PLAN_QTY', '', 'L', '', ''],
            ['k07', 'NOPATH', 'X-MSG', 'MSG', 'M001', 'M001', '', 'L', '', ''],
            ['k08', 'NOT_RUN', 'X-COL', 'COL', 'D', 'D', '', 'L', '', ''],
            ['k09', 'REVIEW', 'X-REASON', 'ROW', 'R1', 'R1', '', 'L', '', ''],
            ['k10', 'BLOCKED', 'X-COL', 'COL', 'E', 'E', '', 'L', '', ''],
            ['k11', 'ERROR', 'X-COL', 'COL', 'F', 'F', '도구 오류', 'L', '', '']])
        wcsv(os.path.join(od, 'mapping_trace.csv'), ['row_id', 'summary', 'verdict'], [['R1', 'SCM_ADM_ 메타 행', '미구현']])
        wcsv(os.path.join(od, 'mapping_trace_checks.csv'), ['instance', 'row_id'], [['k03', 'R1'], ['k10', 'R1']])
        json.dump({'fe_page': ''}, open(os.path.join(od, 'mapping_trace_summary.json'), 'w', encoding='utf-8'))
        wcsv(os.path.join(od, 'fixlist.csv'), ['fix_id', 'row_id', 'layer_name', 'apply'], [['FX-1', 'V-0000000a', 'DB', '적용']])
        wcsv(os.path.join(DOC, 'asisfacts', 'db', 'meta', 'dbo.TB_FX_MessageInfo.csv'), ['MessageID', 'Ko', 'En'], [['M001', '저장 하시겠습니까?', '']])
        wcsv(os.path.join(DOC, 'tobefacts', 'db', 'msg_master.csv'), ['msg_id', 'lang_cd', 'msg_nm', 'use_yn'], [['MSG0001', 'KO', '저장하시겠습니까', 'Y']])
        wcsv(os.path.join(DOC, 'tobefacts', 'db', 'sheet_columns.csv'), ['column_name'], [])
        wcsv(os.path.join(DOC, 'tobefacts', 'db', 'proc_meta.csv'), ['proc'], [])
        wcsv(os.path.join(od, 'impl_queue.csv'), ['x'], [])
        sys.argv = ['impl_engine.py', 'zztest']
        rc = main()
        chk('rc 0', rc == 0)
        led = rdcsv(os.path.join(od, 'work_ledger.csv'))
        by = {x['type']: x for x in led}
        chk('유형 W1~W9 각 1, 이 순서', [x['type'] for x in led] == list(WNAME))
        chk('첫 work_id WK-ZZTEST-0001', bool(led) and led[0]['work_id'] == 'WK-ZZTEST-0001')
        chk("W1 owner 'DB(' 시작(RX_DB SCM_ADM_)", by.get('W1', {}).get('owner', '').startswith('DB('))
        chk("W3 owner 'DB(적용)'(fixlist FX-1)", by.get('W3', {}).get('owner') == 'DB(적용)')
        chk("W4 tobe_trace '없음'", by.get('W4', {}).get('tobe_trace') == '없음')
        chk('W5 tobe_trace MSG0001 발생 지점 없음', 'MSG0001 발생 지점이 화면 소스에 없음' in by.get('W5', {}).get('tobe_trace', ''))
        chk('W8 what 에 R1', 'R1' in by.get('W8', {}).get('what', ''))
        sm = json.load(open(os.path.join(od, 'work_ledger_summary.json'), encoding='utf-8'))
        chk('summary open 9, done 2, 구현 의심 2', (sm.get('open'), sm.get('done'), sm.get('suspect_not_implemented')) == (9, 2, 2))
        chk('impl_queue.csv 지워짐', not os.path.exists(os.path.join(od, 'impl_queue.csv')))
        mm = msg_mapper()
        chk("msg_mapper('m001') == ('MSG0001','저장 하시겠습니까?')", mm('m001') == ('MSG0001', '저장 하시겠습니까?'))
        chk("msg_mapper('NONE') == ('','')", mm('NONE') == ('', ''))
    except Exception as e:
        chk(f'예외 없음({type(e).__name__}: {e})', False)
    finally:
        ROOT, DOC, sys.argv = r0, d0, a0
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    if '--selftest' in sys.argv: sys.exit(selftest())
    sys.exit(main())
