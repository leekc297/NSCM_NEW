# -*- coding: utf-8 -*-
"""시트별 데이터 조건 탐색(2026-11-17 SCP0104 SOP 탭 0행 미측정 대응).

기본 Division 으로 조회하면 0행인 탭·시트가 있다. 화면이 보낸 조회 호출(sqllog_calls.json)을 DB 에서 다시 실행해
시트별로 어느 조건(Division 등)에서 행이 나오는지 세고 Doc/verify/<ID>/sheet_data_cond.json·.md 로 남긴다.
E2E(tools/E2E/lib/smoke-extra.ts clickSheetTab·ensureRows)와 AS-IS 런처 시나리오(tools/AsisLive/asis_live_sheet_rows.py)가 이 파일의 div 를 먼저 쓴다.

  python tools/Harness/verify/sheet_data_cond.py <ID> [--no-asis] [--rec-only] [--max-sets 12]
  python tools/Harness/verify/sheet_data_cond.py --selftest

호출의 시트 = 시트 이름 인자(p_sheet_name) → 없으면 Doc/tobefacts/db/proc_meta.csv(menu_id, btn=SEARCH, proc)의 시트. 둘 다 없는 호출(공통 팝업 등)은 세지 않는다.
인자 이름은 앞의 p_ 와 밑줄·대소문자를 없앤 이름으로 비교한다(divisionId = p_division_id).

후보 조건
  rec   SQL 로그에 남은 호출 인자 그대로(Division 마다 화면이 채운 Site·Plant·Line 포함)
  div   (--rec-only 가 아니면) 시트마다 첫 기록 호출에서 Division 인자만 바꾸고(Division 인자가 없으면 하지 않음) Division 에 딸린 인자(site·plant·factory·line·item)를 빈 값으로 둔 변형.
        Division 후보 = combo_runtime.json search.Div(.opts) 실측 후보
AS-IS 는 param_hint.csv 의 tobe_proc → asis_sp·@인자 짝으로 같은 값을 넣어 실행한다(.env.asis 접속 · GET 만 · 쓰기 없음).
TO-BE 는 GET 만 실행하고 호출마다 rollback 한다. 행 수 = 결과 커서 행(O_RESULT_CURSOR 상태 커서 제외).
"""
import csv, datetime, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
P = lambda *a: os.path.join(ROOT, *a)
sys.path.insert(0, HERE); sys.path.insert(0, P('tools', 'DbConn'))
import dbconn, golden  # noqa: E402

DIV_DEP = re.compile(r'^(site|plant|factory|line|item|subline|team)')  # canon() 이름 기준


def canon(k):
    """인자 이름 비교용 — 앞의 @·p_ 와 밑줄·대소문자를 없앤 이름(divisionId = p_division_id = P_DIVISION_ID)"""
    return golden.nkey(re.sub(r'^@?p_', '', str(k), flags=re.I))


def fe_args(fe):
    """조회 인자만 — debugMode 제외 · userId 는 p_ 인자를 쓰는 화면에서만 제외(세션 잔여값) · camelCase 화면의 userId 는 조회 인자"""
    has_p = any(str(k).lower().startswith('p_') and k != 'p_user_id' for k in fe or {})  # p_user_id 는 group_calls 가 채우는 자리라 빼고 봄
    return {k: v for k, v in (fe or {}).items() if golden.nkey(k) != 'debugmode' and not (has_p and golden.nkey(k) == 'userid')}


def div_key(d): return next((k for k in d if canon(k) == 'divisionid'), None)


def div_variant(body, div):
    """Division 인자만 바꾸고 딸린 인자를 빈 값으로 둔 변형 · Division 인자가 없으면 None"""
    dk = div_key(body)
    if not dk: return None
    return {k: (div if k == dk else '' if DIV_DEP.match(canon(k)) and not k.startswith('ses') else v) for k, v in body.items()}


def load_meta(mid):
    """proc_meta.csv 의 이 화면 SEARCH 행 — {PROC 대문자: [시트…]}"""
    m = {}
    try:
        with open(P('Doc', 'tobefacts', 'db', 'proc_meta.csv'), encoding='utf-8-sig') as f:
            for r in csv.DictReader(f):
                if r['menu_id'].upper() == mid and r['btn'] == 'SEARCH' and r['proc'] and r['sheet'] and r.get('use_yn') != 'N':
                    sh = m.setdefault(r['proc'].upper(), [])
                    if r['sheet'] not in sh: sh.append(r['sheet'])
    except OSError as e: print(f'[sheet_data_cond] proc_meta.csv 읽기 실패 — 시트 이름 인자 있는 호출만 셈: {e}')
    return m


def sheets_of(proc, args, meta):
    """호출의 시트 — 시트 이름 인자 → proc_meta.csv 짝(한 PROC 을 여러 시트가 쓰면 인자 값이 시트 이름인 것, 없으면 짝 전부) · 못 이으면 []"""
    s = next((str(v) for k, v in args.items() if canon(k) == 'sheetname' and v), '')
    if s: return [s]
    cand = meta.get((proc or '').upper(), [])
    if len(cand) > 1:
        vals = {golden.nkey(v) for v in args.values() if isinstance(v, str) and v}
        hit = [x for x in cand if golden.nkey(x) in vals]
        if hit: return hit
    return list(cand)


def group_calls(calls, meta):
    """(proc, sheet) → {중복 없는 인자 키: 실행 본문}"""
    groups = {}
    for c in calls:
        args = fe_args(c.get('fe'))
        key = json.dumps(args, sort_keys=True, ensure_ascii=False)
        for sheet in sheets_of(c['proc'], args, meta):
            g = groups.setdefault((c['proc'], sheet), {})
            if key not in g:
                b = dict(c.get('fe') or {}, **(c.get('ses') or {}))
                if not b.get('p_user_id'): b['p_user_id'] = b.get('sesUserId') or c.get('by') or ''  # BE 가 세션 사용자로 채우는 자리
                g[key] = b
    return groups


def cond_of(body):
    """조회 인자 전부(빈 값·세션 값 제외) — 화면이 보낸 이름 그대로"""
    return {k: v for k, v in fe_args(body).items() if not k.startswith('ses') and k != 'p_user_id' and v not in (None, '')}


def sig_of(body):
    return json.dumps({canon(k): v for k, v in body.items() if not k.startswith('ses') and golden.nkey(k) != 'debugmode' and v is not None}, sort_keys=True, ensure_ascii=False)


def asis_params_of(body, asis_params):
    """AS-IS @인자 ← 같은 이름(canon) TO-BE 인자. 화면이 보낸 값이 세션으로 채운 p_user_id 보다 먼저"""
    lp = {}
    for k in sorted(body, key=lambda k: k != 'p_user_id'):
        if body[k] is not None: lp[canon(k)] = body[k]
    ps = {}
    for ap in asis_params:
        nm = ap.lstrip('@'); v = lp.get(canon(nm))
        if v is None and canon(nm) == 'userid': v = body.get('sesUserId') or ''
        ps[nm] = '' if v is None else v
    return ps


def rj(p, d=None):
    try:
        with open(p, encoding='utf-8-sig') as f: return json.load(f)
    except (OSError, ValueError): return d


def now(): return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def tobe_rows(cx, proc, body):
    import diff_verify
    try:
        body = {k: v for k, v in body.items() if v is not None}  # userId: null 이 P_USER_ID 자리를 None 으로 막던 결함
        sets, missing = golden.run_tobe(cx, proc, diff_verify.bind_like_be(cx, proc, body))
        n = sum(len(s[2]) for s in sets if not re.search(r'RESULT_CURSOR$', str(s[0])))
        return n, ('인자 없음 ' + ','.join(missing)) if missing else ''
    except Exception as e:  # noqa: BLE001
        return None, f'오류 {str(e)[:160]}'
    finally:
        try: cx.rollback()
        except Exception: pass  # noqa: E722


def asis_rows(ax, sp, params):
    try:
        sets = golden.run_asis(ax, sp, params)
        return max((len(r) for _, r in sets), default=0), ''
    except Exception as e:  # noqa: BLE001
        return None, f'오류 {str(e)[:160]}'


def selftest():
    """DB 접속 없음 — 호출 묶기·인자 이름 비교·변형"""
    meta = {'PKG_SSP0005.P_GET': ['Shipment Working Day'], 'PKG_X.P_TWO': ['ASSEMBLY', 'ELTR']}
    ses = {'sesUserId': 'u1', 'sesLangCd': 'KO'}
    c = lambda proc, **fe: {'proc': proc, 'by': 'u1', 'fe': fe, 'ses': ses}  # noqa: E731
    camel = c('PKG_SSP0005.P_GET', companyId='HQ00', debugMode='N', divisionId='81', fromYyyymmdd='20261201', toYyyymmdd='20261231')
    camel2 = c('PKG_SSP0005.P_GET', companyId='AA00', debugMode='Y', divisionId='81', fromYyyymmdd='20261201', toYyyymmdd='20261231')
    pcall = c('PKG_Y.P_GET', p_sheet_name='LINE', p_division_id='81', p_site_id='S1', p_version='V1', debug_mode='N', userId=None)
    none = c('PKG_COM0000.P_POPUP', ssoUserYn='Y', user='kim')
    g = group_calls([camel, camel2, dict(camel), pcall, none], meta)
    body = next(iter(g.get(('PKG_SSP0005.P_GET', 'Shipment Working Day'), {'': {}}).values()))
    pbody = next(iter(g.get(('PKG_Y.P_GET', 'LINE'), {'': {}}).values()))
    var = div_variant(body, '40') or {}
    pvar = div_variant(pbody, '40') or {}
    uid = group_calls([c('PKG_SSP0005.P_GET', divisionId='81', userId=u) for u in ('', 'kim')], meta)
    cases = [
        ('camelCase 호출 → proc_meta 시트', ('PKG_SSP0005.P_GET', 'Shipment Working Day') in g, True),
        ('camelCase 중복 제거(debugMode 차이 무시)', len(g.get(('PKG_SSP0005.P_GET', 'Shipment Working Day'), {})), 2),
        ('camelCase 조건 다르면 실행 서명 다름', sig_of(body) != sig_of(dict(body, companyId='AA00')), True),
        ('p_ 호출 → p_sheet_name 시트', ('PKG_Y.P_GET', 'LINE') in g, True),
        ('시트 못 이은 호출 제외', [k for k in g if k[0] == 'PKG_COM0000.P_POPUP'], []),
        ('묶음 수', len(g), 2),
        ('Division 읽기 camelCase', body.get(div_key(body) or ''), '81'),
        ('Division 읽기 p_', pbody.get(div_key(pbody) or ''), '81'),
        ('cond 조회 인자 전부 camelCase', cond_of(body), {'companyId': 'HQ00', 'divisionId': '81', 'fromYyyymmdd': '20261201', 'toYyyymmdd': '20261231'}),
        ('cond 조회 인자 전부 p_', cond_of(pbody), {'p_sheet_name': 'LINE', 'p_division_id': '81', 'p_site_id': 'S1', 'p_version': 'V1'}),
        ('Division 변형 camelCase(p_division_id 안 생김)', (var.get('divisionId'), 'p_division_id' in var), ('40', False)),
        ('Division 변형 p_ 딸린 인자 비움', (pvar.get('p_division_id'), pvar.get('p_site_id'), pvar.get('p_version')), ('40', '', 'V1')),
        ('Division 변형 딸린 인자 비움 camelCase', (div_variant({'divisionId': '1', 'itemId': 'A', 'fromSite': 'B'}, '2')), {'divisionId': '2', 'itemId': '', 'fromSite': 'B'}),
        ('Division 인자 없음', div_variant({'city': 'A'}, '40'), None),
        ('camelCase userId 는 조회 인자', len(uid.get(('PKG_SSP0005.P_GET', 'Shipment Working Day'), {})), 2),
        ('camelCase userId cond 에 남음', [cond_of(b).get('userId') for b in uid.get(('PKG_SSP0005.P_GET', 'Shipment Working Day'), {}).values()], [None, 'kim']),
        ('여러 시트 PROC · 인자 값이 시트 이름', sheets_of('pkg_x.p_two', {'area': 'ELTR'}, meta), ['ELTR']),
        ('여러 시트 PROC · 구분 못 함', sheets_of('PKG_X.P_TWO', {'area': ''}, meta), ['ASSEMBLY', 'ELTR']),
        ('AS-IS 인자 짝 camelCase ↔ @p_', asis_params_of(body, ['@p_division_id', '@P_COMPANY_ID', '@p_user_id', '@p_none']), {'p_division_id': '81', 'P_COMPANY_ID': 'HQ00', 'p_user_id': 'u1', 'p_none': ''}),
    ]
    bad = 0
    for n, got, want in cases:
        k = got == want; bad += 0 if k else 1
        print(f"{'OK ' if k else 'NG '} {n}" + ('' if k else f' → {got}(기대 {want})'))
    print(f'{len(cases) - bad}/{len(cases)}')
    return 1 if bad else 0


def main(argv):
    if '--selftest' in argv: return selftest()
    if not argv or argv[0].startswith('-'):
        print(__doc__); return 2
    mid = argv[0].upper(); use_asis = '--no-asis' not in argv
    max_sets = int(argv[argv.index('--max-sets') + 1]) if '--max-sets' in argv else 12
    vd = P('Doc', 'verify', mid)
    calls = [c for c in (rj(os.path.join(vd, 'sqllog_calls.json'), {}) or {}).get('calls', []) if c.get('params_parsed') and c.get('kind') == 'GET']
    if not calls:
        print(f'[sheet_data_cond] {mid}: sqllog_calls.json GET 호출 없음 — tools/Harness/verify/sqllog_calls.py {mid} 먼저'); return 3
    hint = {}
    try:
        with open(os.path.join(vd, 'asis_live', 'param_hint.csv'), encoding='utf-8-sig') as f:
            for r in csv.DictReader(f): hint.setdefault(r['tobe_proc'].upper(), (r['asis_sp'], []))[1].append(r['asis_param'])
    except OSError: pass
    cr = rj(os.path.join(vd, 'combo_runtime.json'), {}) or {}
    div_opts = []
    for k, v in (cr.get('search') or {}).items():
        if re.fullmatch(r'(?i)div\.?|division', k.strip()):
            div_opts = [o.split()[0] for o in v.get('opts', []) if o.split() and not re.fullmatch(r'(?i)all|select', o.split()[0])]
    # (proc, sheet) → 중복 없는 인자 묶음
    groups = group_calls(calls, load_meta(mid))
    if not groups: print(f'[sheet_data_cond] {mid}: 시트에 이은 호출 0건 — 시트 이름 인자 없음, proc_meta.csv SEARCH 짝 없음(GET 호출 {len(calls)}건)')
    ran = {}  # (proc, 인자) → 측정값 · 한 PROC 을 여러 시트가 쓰면 다시 실행하지 않음
    cx = dbconn.connect('tobe')
    ax = None
    if use_asis:
        try: ax = dbconn.connect('asis')
        except Exception as e: print(f'[sheet_data_cond] AS-IS 접속 실패 — AS-IS 열 미측정: {str(e)[:120]}')  # noqa: BLE001
    out = {'menu_id': mid, 'at': now(), 'source': 'sqllog_calls.json GET 호출 재실행(TO-BE 사내 Oracle · AS-IS MSSQL .env.asis)', 'div_opts': div_opts, 'sheets': {}}
    for (proc, sheet), sets in sorted(groups.items()):
        asis_sp, asis_params = hint.get(proc.upper(), ('', []))
        tried, seen = [], set()

        def run(kind, body):
            sig = sig_of(body)
            if sig in seen: return None
            seen.add(sig)
            if (proc, sig) not in ran:
                t, tn = tobe_rows(cx, proc, body)
                a, an = (None, '미측정(접속 없음)') if ax is None or not asis_sp else (None, '')
                if ax is not None and asis_sp: a, an = asis_rows(ax, asis_sp, asis_params_of(body, asis_params))
                ran[(proc, sig)] = (t, tn, a, an)
            t, tn, a, an = ran[(proc, sig)]
            row = {'kind': kind, 'div': str(body.get(div_key(body) or '') or ''), 'tobe_rows': t, 'asis_rows': a,
                   'cond': cond_of(body),
                   'note': '; '.join(x for x in (tn, an) if x), 'at': now()}
            tried.append(row); print(f'  {sheet:<22} {kind:<4} Div {row["div"]:<7} TO-BE {t} · AS-IS {a} {row["note"][:80]}'); return row
        print(f'[{proc}] 시트 {sheet} 기록 인자 {len(sets)}묶음 · AS-IS {asis_sp or "짝 없음"}')
        for body in list(sets.values())[:max_sets]: run('rec', body)
        if '--rec-only' not in argv:  # 기록에 없는 Division 도 센다(행 나오는 Division 전부를 표로 남김)
            base = next(iter(sets.values()))
            for d in div_opts:
                b = div_variant(base, d)
                if b is None: break  # Division 인자가 없는 조회
                run('div', b)
        best_t = max((r for r in tried if (r['tobe_rows'] or 0) > 0), key=lambda r: (r['kind'] == 'rec', r['tobe_rows']), default=None)
        best_a = max((r for r in tried if (r['asis_rows'] or 0) > 0), key=lambda r: (r['kind'] == 'rec', r['asis_rows']), default=None)
        sh = out['sheets'].setdefault(sheet, {'procs': [], 'tried': []})
        sh['procs'].append(proc); sh['tried'] += [dict(r, proc=proc) for r in tried]
        for tag, b in (('tobe', best_t), ('asis', best_a)):
            if b and (not sh.get(tag) or b[f'{tag}_rows'] > sh[tag]['rows']):
                sh[tag] = {'div': b['div'], 'rows': b[f'{tag}_rows'], 'kind': b['kind'], 'cond': b['cond'], 'proc': proc}
    for sh in out['sheets'].values():
        # E2E·런처가 먼저 시도할 Division 순서 = TO-BE 행 > 0 인 Division(행 많은 순) → AS-IS 행 > 0 인 Division
        tdivs = sorted({r['div'] for r in sh['tried'] if r['div'] and (r['tobe_rows'] or 0) > 0}, key=lambda d: -max(r['tobe_rows'] or 0 for r in sh['tried'] if r['div'] == d))
        adivs = sorted({r['div'] for r in sh['tried'] if r['div'] and (r['asis_rows'] or 0) > 0}, key=lambda d: -max(r['asis_rows'] or 0 for r in sh['tried'] if r['div'] == d))
        sh['divs'] = tdivs + [d for d in adivs if d not in tdivs]
        sh['both'] = [d for d in tdivs if d in adivs]
    with open(os.path.join(vd, 'sheet_data_cond.json'), 'w', encoding='utf-8') as f: json.dump(out, f, ensure_ascii=False, indent=1)
    md = [f'# {mid} 시트별 데이터 조건', '', f'- 측정 {out["at"]} · {out["source"]}', f'- Division 후보(combo_runtime.json) {", ".join(div_opts) or "없음"}', '',
          '| 시트 | 양쪽 행 있는 Div | TO-BE 행 있는 Div | TO-BE 최대 | AS-IS 최대 |', '|---|---|---|---|---|']
    for s, sh in sorted(out['sheets'].items()):
        md.append(f"| {s} | {', '.join(sh['both']) or '없음'} | {', '.join(d for d in sh['divs'] if any(r['div'] == d and (r['tobe_rows'] or 0) > 0 for r in sh['tried'])) or '없음'} | "
                  f"{(sh.get('tobe') or {}).get('rows', 0)} (Div {(sh.get('tobe') or {}).get('div', '-')}) | {(sh.get('asis') or {}).get('rows', 0)} (Div {(sh.get('asis') or {}).get('div', '-')}) |")
    md += ['', '| 시트 | 종류 | Div | 조건 | TO-BE 행 | AS-IS 행 | 비고 | 측정 |', '|---|---|---|---|---|---|---|---|']
    for s, sh in sorted(out['sheets'].items()):
        for r in sh['tried']:
            md.append(f"| {s} | {r['kind']} | {r['div']} | {', '.join(f'{k}={v}' for k, v in r['cond'].items() if canon(k) != 'divisionid')} | {r['tobe_rows']} | {r['asis_rows']} | {r['note'][:60]} | {r['at']} |")
    with open(os.path.join(vd, 'sheet_data_cond.md'), 'w', encoding='utf-8') as f: f.write('\n'.join(md) + '\n')
    print(f'[sheet_data_cond] {mid} → Doc/verify/{mid}/sheet_data_cond.json·.md · 시트 {len(out["sheets"])}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
