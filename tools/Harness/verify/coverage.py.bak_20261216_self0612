# -*- coding: utf-8 -*-
"""검사 커버리지 집계 — Doc/verify/<ID>/coverage.csv + 봉투 summary.coverage (2026-10-30 WP8-b · 검사기 결함 T13 "Playwright passed ≠ 판정")

  python tools/Harness/verify/coverage.py <MENU_ID> [--asis <AS-IS ID>]      exit 0 · SUSPECT_NA100 있으면 exit 2

규칙(impl=Y)마다 원장 행을 센다: measured(PASS/FAIL — 측정 근거 접두) · not_run(NOT_RUN/ERROR) · na · na_pct.
feature_present(규칙) = 기대값 원천(AS-IS facts, 신규 프로젝트는 요구 원장 투영)에 그 규칙의 대상 기능이 있는가(화면 리터럴 없음):
  C4 ← actions GRID_CLEAR ∧ *Changed 핸들러 · G3/K-SA ← controls UsrConditionPanel · F1/F2/F4/F6 ← SAVE 엔드포인트(endpoints _SAVE_ 또는 btn SAVE)
  D1/D3 ← lock_rules 행 · E1/H8/H13 ← cell_rules NUMBER 또는 dyn_columns · K4 ← *Button 멤버 · D5 ← cell_rules 비TEXT · C1 ← LIST_REBIND/*Changed · A6 ← sort_rules
SUSPECT_NA100 = 기능은 있는데 측정 0(전부 NA/미실행) — 검사기가 대상을 못 만든 것(T15 류). 봉투 verdict hold + run_verify rc 10
원천은 원장(verify_ledger.csv)뿐이다 — Playwright 통과 수는 쓰지 않는다.
"""
import argparse, csv, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
RX_MEASURED = re.compile(r'^(E2E|STATIC|META|SYN|DB|W1 |sort)')
RX_INHERITED = re.compile(r'^(\[[^\]]*\]\s*|실측\[T-[0-9a-f]+\]: )*(행 집계|진입점 집계|선행 미구현에 종속|선행 대조표 |규칙 \w+ )')


def rd(p):
    if not os.path.exists(p): return []
    with open(p, encoding='utf-8-sig', newline='') as f: return list(csv.DictReader(f))


# 2026-12-05 개선안 20261205161951_SELF(플랜 3.8절 180줄 '4축 커버리지'): 기대값 원천 = 맥락 해석기 project.expectDir.
#   conversion(NSCM) = <ROOT>/Doc/asisfacts(종전 글자 그대로) · greenfield, generative = 요구 원장 Fact Pack 투영 폴더.
#   투영 위치 = spec_project.py 가 쓰는 <요구 원장>/screens. paths.spec(원천 문서 폴더)에 screens 가 없으면 <문서 폴더>/spec 을 씀
#   커버리지 분모(신규) = 요구 원장 원장 파일 → 1행씩 투영되는 화면 사실 파일 행 수(spec_project.py 머리말 대응표). 확정 행만 투영됨
EXPECT_FILES = {'actions.csv': ('actions.csv',), 'controls.csv': ('controls.csv',), 'grid_columns.csv': ('grid_columns_asis.csv',),
                'validations.csv': ('cell_prereq.csv',), 'rules.csv': ('lock_rules.csv', 'color_rules.csv', 'sort_rules.csv')}


def expect_src(root=None):
    """(기대값 원천 폴더, 신규 프로젝트 여부). 폴더 아래 screens/<ID> 가 화면 사실(Fact Pack 파일 이름)"""
    root = root or ROOT
    try:
        import vibe_ctx as VC
        pj = VC._lite_pick()['project'] or {}
        new = (pj.get('kind') or 'conversion') in VC.NEW_KINDS
    except Exception:
        pj, new = {}, False
    if not new:
        return os.path.join(root, 'Doc', 'asisfacts'), False
    paths = pj.get('paths') if isinstance(pj.get('paths'), dict) else {}
    ab = lambda p: os.path.normpath(p if os.path.isabs(p) else os.path.join(root, p))
    doc_spec = ab(os.path.join(paths.get('doc') or 'Doc', 'spec'))
    ctx = ab(paths['spec']) if paths.get('spec') else doc_spec
    return (ctx if os.path.isdir(os.path.join(ctx, 'screens')) or not os.path.isdir(os.path.join(doc_spec, 'screens')) else doc_spec), True


def feature_present(rule, sd):
    # 2026-11-27 T688: lock_rules variant=Y 행(다른 본체 클래스 잠금)은 원장 ASIS 행 평가용이라 기능 판단에서 뺌
    acts = rd(os.path.join(sd, 'actions.csv')); kinds = {a['kind'] for a in acts}; meths = {a['method'] for a in acts}
    ctls = rd(os.path.join(sd, 'controls.csv')); eps = rd(os.path.join(sd, 'endpoints.csv'))
    cell = rd(os.path.join(sd, 'cell_rules.csv')); dyn = rd(os.path.join(sd, 'dyn_columns.csv')); locks = [l for l in rd(os.path.join(sd, 'lock_rules.csv')) if l.get('variant') != 'Y'];  sorts = rd(os.path.join(sd, 'sort_rules.csv'))
    changed = any(re.search(r'(Changed|ItemCheck|ValueChanged)$', m) for m in meths)
    save = any(re.search(r'_SAVE_|_SAVE$|SAVE', (e.get('candidate') or e.get('key') or '').upper()) for e in eps)
    num = any(c.get('cell_type') == 'NUMBER' for c in cell) or any(d.get('cell_type') == 'NUMBER' for d in dyn)
    # 2026-11-05 T56: E1(숫자 입력 규칙) 은 'NUMBER 셀이 있다' 만으로는 기능 있음이 아니다 — AS-IS 가 그 컬럼을 전 행 잠그면(lock_rules locked=Y ALL_ROWS/MODE,
    #   같은 컬럼의 locked=N 해제 없음) 입력 경로 자체가 없어 E1 대상이 0 이 맞다(SCP0084: Find_Data L327 전 컬럼 잠금 · EditButton L249 MEMO 만 해제 → 숫자 컬럼 전부 잠김).
    #   종전엔 이런 화면이 SUSPECT_NA100 으로 잡혀 rc 10(커버리지 게이트) 오판이 났다(11-05 05:38 SCP0084).
    locked_all, unlocked = set(), set()
    for l in locks:
        cols = {c.strip().upper() for c in (l.get('columns') or '').split(';') if c.strip()}
        if (l.get('locked') or '').upper() == 'N': unlocked |= cols
        elif (l.get('locked') or '').upper() == 'Y' and (l.get('scope') or '') in ('ALL_ROWS', 'MODE'): locked_all |= cols
    num_cols = {(c.get('column') or '').upper() for c in cell if c.get('cell_type') == 'NUMBER'} | {(d.get('column') or d.get('binding') or '').upper() for d in dyn if d.get('cell_type') == 'NUMBER'}
    # 2026-11-06 T62: AS-IS EditButton 의 SwitchLock(locked=TOGGLE) = 조회 때 전 컬럼 잠금을 푼다. 같은 메서드가 다시 잠그는(locked=Y, 범위 무관) 컬럼만 잠김으로 남는다.
    #   종전엔 TOGGLE 을 무시해 SCP0127 TYPE_APPLY_DAY(Edit 후 편집 가능)를 '숫자 편집 칸 없음'으로 봤다. SCP0084 는 같은 메서드가 MEMO 외 전부 ROW_COND 재잠금 → 그대로 잠김.
    for tm in {l.get('method') for l in locks if (l.get('locked') or '').upper() == 'TOGGLE'}:
        relocked = set()
        for l in locks:
            if l.get('method') == tm and (l.get('locked') or '').upper() == 'Y':
                relocked |= {c.strip().upper() for c in (l.get('columns') or '').split(';') if c.strip()}
        unlocked |= (num_cols - relocked)
    num_editable = any(c and (c not in locked_all or c in unlocked) for c in num_cols) if locks else num
    table = {
        'C4': 'GRID_CLEAR' in kinds and changed, 'C1': ('LIST_REBIND' in kinds or 'COMBO_DATA' in kinds) and changed,
        'G3': any('UsrConditionPanel' in (c.get('type') or '') for c in ctls), 'K-SA': any('UsrConditionPanel' in (c.get('type') or '') for c in ctls),
        'F1': save, 'F2': save, 'F4': bool(eps), 'F6': save, 'E3': save,
        'D1': bool(locks), 'D3': any(l.get('scope') == 'ROW_COND' for l in locks),
        'E1': num_editable, 'H8': num or any(c.get('cell_type') in ('DATE', 'DATETIME') for c in cell), 'H13': any(c.get('negative_red') == 'Y' for c in cell) or any(d.get('negative_red') == 'Y' for d in dyn),
        'D5': any(c.get('cell_type') not in ('', 'TEXT') for c in cell) or bool(dyn), 'K4': any(re.search(r'Button$', m) for m in meths),
        'A6': bool(sorts), 'A1': bool(eps), 'H2': bool(cell) or bool(locks), 'E2': any(c.get('cell_type') in ('DATE', 'DATETIME') for c in cell),
        # 2026-10-30 신설 검사기 근거 — K5 표준 밖 셀 타입 · D2 동적 컬럼×행 조건 잠금 · B5 콤보 필터 원천(combo_src filters) · K6/C5 시트 2개 이상(grid_columns_asis sheet 수)
        'K5': any((c.get('cell_type') or '') not in ('', 'TEXT', 'COMBO', 'NUMBER', 'DATE', 'DATETIME', 'CHECK', 'NUMBER_TEXT', 'FPTextBox', 'FPDateText') for c in cell),
        'D2': bool(dyn) and any(l.get('scope') == 'ROW_COND' for l in locks),
        'B5': any((c.get('filters') or '').strip() for c in rd(os.path.join(sd, 'combo_src.csv'))),
        'K6': len({g.get('sheet') for g in rd(os.path.join(sd, 'grid_columns_asis.csv')) if g.get('sheet')}) >= 2,
        'C5': len({g.get('sheet') for g in rd(os.path.join(sd, 'grid_columns_asis.csv')) if g.get('sheet')}) >= 2,
    }
    return table.get(rule)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('menu_id'); ap.add_argument('--asis', default=''); a = ap.parse_args()
    mid = a.menu_id.upper()
    src_dir, new = expect_src()
    # 신규 프로젝트 = 요구 원장 화면 ID 그대로(AS-IS 대조표 map_screen.csv 없음)
    asis = a.asis.upper() if a.asis else mid if new else next((m['asis_id'].upper() for m in rd(os.path.join(ROOT, 'tools', 'Harness', 'rules', 'map_screen.csv')) if m.get('tobe_id', '').upper() == mid), mid)
    sd = os.path.join(src_dir, 'screens', asis)
    led = rd(os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv'))
    defs = [d for d in rd(os.path.join(HERE, 'mapping_checkdefs.csv')) if d.get('impl') == 'Y']
    out = []; suspects = []
    for d in defs:
        rid = d['check']
        rows = [r for r in led if r['rule_id'] == rid and r['source'] not in ('GENERAL', 'DEFECT', 'CONFIRMED')]
        if not rows: continue
        meas = [r for r in rows if r['result'] in ('PASS', 'FAIL') and RX_MEASURED.match(r.get('tobe_ref') or '') and not RX_INHERITED.match(r.get('evidence') or '')]
        inh = [r for r in rows if r['result'] in ('PASS', 'FAIL') and r not in meas]
        nr = [r for r in rows if r['result'] in ('NOT_RUN', 'ERROR', '')]
        na = [r for r in rows if r['result'] == 'NA']; rev = [r for r in rows if r['result'] == '판정필요']
        na_pct = round(100.0 * len(na) / len(rows), 1) if rows else 0.0
        reasons = {}
        for r in na + nr:
            key = re.sub(r'[\[\]]', '', (r.get('evidence') or '')[:28]).strip() or '(사유 없음)'
            reasons[key] = reasons.get(key, 0) + 1
        fp = feature_present(rid, sd)
        # 근거 있는 미측정(다른 FAIL 에 명시 연결된 차단 · TO-BE 설계로 대상 없음 · 데이터/컨트롤 조건)만으로 이뤄진 규칙은 SUSPECT 가 아니다(2026-10-30 SCP0111 E1/E3)
        by_id = {r['row_id']: r for r in led}
        num_ed = feature_present('E1', sd)  # T56 과 같은 근거: AS-IS 잠금을 뺀 편집 가능 숫자 컬럼 유무
        def benign(r):
            ev = r.get('evidence') or ''
            # 2026-11-06 T62(SCP0084 F6): AS-IS 가 숫자 컬럼을 전부 잠그는 화면이면 '숫자 편집 칸 없음' 은 근거 있는 미측정(E1 T56 과 같은 사실)
            if num_ed is False and re.search(r'값 있는 숫자 편집 셀 없음|편집 가능한 숫자 칸 없음', ev):
                return True
            if ev.startswith('[편집 불가로 미측정]'):
                return any(by_id.get(m, {}).get('result') == 'FAIL' for m in re.findall(r'\b([VT]-[0-9a-f]{8})\b', ev))
            # 2026-11-05 T56: '편집 가능한 행 없음(입력 경로 없음)' · 'Division 기본 순회 — …(표시는 A5·편집은 D1 행에서 판정)' 도 근거 있는 미측정
            return bool(re.search(r'Insert 버튼 없음|전부 비울 수 없는 컨트롤|음수 값 표본 없음|현재 그리드에 없음|음수 불가 컬럼|그리드 \d+개 — 상단·하단|^행 집계 —|^진입점 집계|^검사 대상 아님 — 이 화면에 \S+ 를 적용할 요소|편집 가능한 행 없음|^Division 기본 순회 —', ev))
        suspect = bool(fp) and not meas and not inh and len(rows) > 0 and (len(na) + len(nr)) == len(rows) and not all(benign(r) for r in na + nr)
        if suspect: suspects.append(rid)
        out.append({'rule_id': rid, 'rows': len(rows), 'measured': len(meas), 'inherited': len(inh), 'not_run_error': len(nr), 'review': len(rev), 'na': len(na), 'na_pct': na_pct,
                    'feature_present': '' if fp is None else ('Y' if fp else 'N'), 'suspect_na100': 'Y' if suspect else '',
                    'na_reasons': ' | '.join(f'{k}×{v}' for k, v in sorted(reasons.items(), key=lambda kv: -kv[1])[:4])})
    od = os.path.join(ROOT, 'Doc', 'verify', mid); os.makedirs(od, exist_ok=True)
    p = os.path.join(od, 'coverage.csv')
    with open(p, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['rule_id', 'rows', 'measured', 'inherited', 'not_run_error', 'review', 'na', 'na_pct', 'feature_present', 'suspect_na100', 'na_reasons']); w.writeheader(); w.writerows(out)
    doc = {'menu_id': mid, 'rules': out, 'suspect_na100': suspects}
    if new:  # 신규 프로젝트만 기대값 원천 블록을 붙임(NSCM coverage.json 은 종전 그대로)
        by_file = {lf: sum(len(rd(os.path.join(sd, ff))) for ff in ffs) for lf, ffs in EXPECT_FILES.items()}
        doc['expect'] = {'source': 'spec', 'dir': sd.replace('\\', '/'), 'by_file': by_file, 'rows': sum(by_file.values()),
                         'test_confirm': os.path.isfile(os.path.join(sd, '_TEST_CONFIRM'))}
    json.dump(doc, open(os.path.join(od, 'coverage.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    tot_m = sum(o['measured'] for o in out); tot_r = sum(o['rows'] for o in out)
    print(f"{mid}: 규칙 {len(out)}개 · 요소 행 {tot_r} · 측정 {tot_m} · 미실행/ERROR {sum(o['not_run_error'] for o in out)} · NA {sum(o['na'] for o in out)} → {os.path.relpath(p, ROOT)}")
    if new:
        e = doc['expect']
        print(f"  기대값 원천 = 요구 원장 {e['dir']} · 확정 행 {e['rows']}" + (' (시험용 자동 확정, 판정 기준 아님)' if e['test_confirm'] else ''))
    if suspects:
        print(f"  ⚠ SUSPECT_NA100({'요구 원장' if new else 'AS-IS'} 에 기능이 있는데 측정 0): " + ', '.join(suspects) + ' — 검사기가 대상을 만들지 못했거나 측정 경로가 없음(T15)')
        return 2
    return 0


def selftest():
    """2026-12-09 개선안 20261209233049_SELF: feature_present(T56 숫자 칸 잠금, T62 잠금 해제, 기능 유무)와 정규식 표본. 임시 폴더 CSV 만 씀, DB 접속 없음"""
    import shutil, tempfile
    ok = [0, 0]

    def chk(name, got, exp):
        good = got == exp
        ok[0 if good else 1] += 1
        print(f"  {'PASS' if good else 'FAIL'} {name} → {got!r} (기대 {exp!r})")

    def wr(sd, name, rows):
        with open(os.path.join(sd, name), 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)

    lk = lambda m, lo, sc, cols, v='': {'method': m, 'locked': lo, 'scope': sc, 'columns': cols, 'variant': v}
    tmp = tempfile.mkdtemp(prefix='cov_selftest_')
    try:
        def fresh(n):
            d = os.path.join(tmp, n); os.makedirs(d); return d
        sd = fresh('empty')
        chk('① 빈 폴더 A6', feature_present('A6', sd), False)
        chk('② 없는 규칙 ZZ', feature_present('ZZ', sd), None)
        sd = fresh('c4')
        wr(sd, 'actions.csv', [{'kind': 'GRID_CLEAR', 'method': 'cboX_SelectedIndexChanged'}])
        chk('③ GRID_CLEAR + Changed 핸들러 C4', feature_present('C4', sd), True)
        wr(sd, 'actions.csv', [{'kind': 'GRID_CLEAR', 'method': 'btnX_Click'}])
        chk('③ GRID_CLEAR + Click 핸들러 C4', feature_present('C4', sd), False)
        sd = fresh('f1')
        wr(sd, 'endpoints.csv', [{'candidate': 'SP_X_SAVE_LIST', 'key': ''}])
        chk('④ 저장 엔드포인트 F1', feature_present('F1', sd), True)
        sd = fresh('lock')
        wr(sd, 'cell_rules.csv', [{'column': 'QTY', 'cell_type': 'NUMBER', 'negative_red': ''}])
        locks = [lk('Find_Data', 'Y', 'ALL_ROWS', 'QTY')]
        wr(sd, 'lock_rules.csv', locks)
        chk('⑤ 숫자 칸 전 행 잠금 E1(T56)', feature_present('E1', sd), False)
        chk('⑤ 숫자 칸 있음 H8', feature_present('H8', sd), True)
        locks.append(lk('EditButton', 'TOGGLE', 'ALL_ROWS', ''))
        wr(sd, 'lock_rules.csv', locks)
        chk('⑥ EditButton 잠금 해제 E1(T62)', feature_present('E1', sd), True)
        locks.append(lk('EditButton', 'Y', 'ROW_COND', 'QTY'))
        wr(sd, 'lock_rules.csv', locks)
        chk('⑦ 같은 메서드가 QTY 다시 잠금 E1', feature_present('E1', sd), False)
        sd = fresh('variant')
        wr(sd, 'lock_rules.csv', [lk('Find_Data', 'Y', 'ALL_ROWS', 'QTY', 'Y')])
        chk('⑧ variant=Y 잠금 행만 D1', feature_present('D1', sd), False)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    chk("⑨ RX_MEASURED 'E2E x'", bool(RX_MEASURED.match('E2E x')), True)
    chk("⑨ RX_MEASURED 'LLM x'", bool(RX_MEASURED.match('LLM x')), False)
    chk("⑩ RX_INHERITED '행 집계 — x'", bool(RX_INHERITED.match('행 집계 — x')), True)
    print(f"[coverage selftest] PASS {ok[0]} FAIL {ok[1]} · {'ALL PASS' if not ok[1] else 'SOME FAIL'}")
    return 0 if not ok[1] else 1


if __name__ == '__main__':
    sys.exit(selftest() if '--selftest' in sys.argv else main())
