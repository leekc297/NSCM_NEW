# -*- coding: utf-8 -*-
"""본 E2E(_verify, _trace, _snap) 시험 단위 재사용 (2026-12-02 사용자 지시)
   "AS-IS 런처 실측은 재사용 가능. E2E, SMOKE 등에서도 소스가 변경되거나 기능이 변경된 경우가 아니면 재사용"
   "첫번째 시험이거나, 오류나 판정필요 항목이거나, 소스가 수정되었거나, 검사엔진이 수정되었으면 재사용 불가"
   "소스나 검사엔진에 변경사항이 없고 패쓰인 경우에는 재검사 없이"

  python tools/Harness/verify/e2e_reuse.py <ID> --dry     지금 기준으로 재사용·재측정 시험 수와 사유(파일 쓰기 없음, 시험 목록은 Playwright --list)
  python tools/Harness/verify/e2e_reuse.py --selftest

  기준 기록 = Doc/verify/<ID>/e2e_reuse_base.json(지난 전체기능 재점검 E2E 단계 시작 때 입력 지문 + 시험 본문 지문) + e2e/results_base.json(그 단계 Playwright 보고서)
  재사용 조건(전부 만족)
    1. 기준 기록이 있고 같은 판(VER), 같은 실행 조건(tier, VERIFY_AUTO, VERIFY_NO_SAVE, VERIFY_DUP)
    2. 소스 변경 없음: 화면 FE 폴더, @shared, 기능 묶음 src, apps, packages, nscm-be/src, DB PROC 본문, 메타 행(시트 컬럼, 버튼, 메뉴), AS-IS 사실 파일, 원장 항목 정의
       DB 를 못 읽으면(unknown) 바뀐 것으로 봄
    3. 검사엔진 변경 없음: tools/E2E lib, fixtures, 설정, 스펙 머리말, 이 화면 스펙(<ID>.*), 스펙이 부르는 파이썬 도구, 스펙이 읽는 입력 파일, 이 시험 본문
    4. 첫 시험 아님: 기준 보고서에 이 시험 결과가 있음
    5. 지난 결과 PASS: 보고서 마지막 상태 passed, 이 시험이 낸 결과 행(e2e_results.json test 칸)이 모두 PASS 또는 NA, 지난 판정 원장(verify_ledger.judged.csv)에서도 PASS 또는 NA
    6. 제목 없는 결과 행을 쓰는 스냅샷 시험(_snap)은 행 대응이 없어 재사용 안 함
    7. 원장의 E2E 행 중 결과 행이 없는데 PASS·NA 가 아닌 행이 있으면 그 규칙을 맡는 시험(judge.test_ownership)은 재측정. 맡는 시험이 없는 행(진입점 집계 등)은 수만 기록
    8. 필수 조건 자동 채움 행(시험 전체 기록을 합쳐 판정)이 지난번 PASS 가 아니면 전부 재측정
  재사용한 시험은 지난 결과 행(e2e_results.json)과 보고서 항목(results_reuse.json)을 그대로 쓰고, 다시 돈 시험 보고서와 합쳐 e2e/results.json 을 만든다.
  끄기 = 환경변수 VERIFY_E2E_REUSE=0
"""
import csv, datetime, glob, hashlib, json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
sys.path.insert(0, HERE)
csv.field_size_limit(10 ** 8)
VER = 1
E2E = os.path.join(ROOT, 'tools', 'E2E')
SPECS = ['_verify.spec.ts', '_trace.spec.ts', '_snap.spec.ts']
OK_RES = ('PASS', 'NA')
ENV_KEYS = ('VERIFY_AUTO', 'VERIFY_NO_SAVE', 'VERIFY_DUP')
SKIP_DIRS = {'node_modules', 'dist', '.turbo', 'coverage', '_artifacts', '.git'}
RX_NAME = re.compile(r"""['`]([A-Za-z0-9_.${}-]+\.(?:json|csv|txt))['`]""")
RX_PY = re.compile(r"""['"`/\\]([A-Za-z_]\w*\.py)['"`]""")


def vd(mid):
    return os.path.join(ROOT, 'Doc', 'verify', mid)


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def time_now():
    import time
    return time.time()


def fhash(p):
    import source_snap as ss
    return ss.fhash(p)


def tree_items(prefix, root, keep=None):
    out = {}
    if not os.path.isdir(root):
        return out
    for dp, dn, fns in os.walk(root):
        dn[:] = [d for d in dn if d not in SKIP_DIRS]
        for fn in fns:
            p = os.path.join(dp, fn)
            if keep and not keep(p):
                continue
            out[prefix + os.path.relpath(p, ROOT).replace(os.sep, '/')] = fhash(p)
    return out


def spec_texts(specs=SPECS):
    txt = []
    for p in [os.path.join(ROOT, 'Doc', 'e2e', 'specs', s) for s in specs] + glob.glob(os.path.join(E2E, 'lib', '*.ts')) + glob.glob(os.path.join(E2E, 'fixtures', '*.ts')):
        try:
            txt.append(open(p, encoding='utf-8', errors='replace').read())
        except OSError:
            pass
    return '\n'.join(txt)


def input_files(mid, text):
    """스펙, E2E lib 가 이름으로 읽는 데이터 파일 → 실제 경로 목록. ${ID} 는 화면 ID 로 바꾸고 다른 변수가 남은 이름은 뺌"""
    names = set()
    for n in RX_NAME.findall(text):
        n = n.replace('${ID}', mid).replace('${id}', mid)
        if '${' not in n and '}' not in n:
            names.add(n)
    dirs = [vd(mid), os.path.join(vd(mid), 'auto_expect'), os.path.join(ROOT, 'Doc', 'verify'), E2E, HERE, os.path.join(ROOT, 'Doc', 'e2e', 'specs')]
    out = set()
    for d in dirs:
        for n in names:
            p = os.path.join(d, n)
            if os.path.isfile(p):
                out.add(p)
    return sorted(out)


def py_deps(text, extra=('e2e_shard.py',)):
    names = set(RX_PY.findall(text)) | set(extra)
    try:
        import run_verify as rv
        return sorted(rv.rs_deps([os.path.join(HERE, n) for n in names if os.path.isfile(os.path.join(HERE, n))]))
    except Exception:
        return sorted(os.path.relpath(os.path.join(HERE, n), ROOT).replace(os.sep, '/') for n in names if os.path.isfile(os.path.join(HERE, n)))


def global_items(mid, tier='all', env=None, specs=SPECS, extra_py=('e2e_shard.py',)):
    """재사용 판단 입력 지문 {키: 해시}. 키 앞 글자 = 종류(fe, shared, fe2, be, db, meta, asis, ledger, eng, py, in, env)
       specs = 검사 스펙(본 E2E = _verify, _trace, _snap · 검사엔진 단계 = eg_popup, eg_auth), extra_py = 단계 실행 파이썬(그 import 닫힘까지)"""
    import source_snap as ss, asis_fp
    env = env if env is not None else os.environ
    it = {}
    fe, pdir = ss.fe_items(mid); it.update(fe); it.update(ss.shared_items(pdir))
    fe_root = os.path.join(ROOT, 'nscm-fe')
    if pdir:
        m = re.match(r'(.*[\\/]features[\\/][^\\/]+[\\/]src)', pdir)
        if m:
            it.update(tree_items('fe2:', m.group(1)))
    for sub in ('apps', 'packages'):
        it.update(tree_items('fe2:', os.path.join(fe_root, sub)))
    it.update(tree_items('be:', os.path.join(ROOT, 'nscm-be', 'src')))
    dbi, _err = ss.db_items(mid); it.update(dbi)
    it.update(ss.asis_items(mid))
    it['ledger:def'] = asis_fp.ledger_fp(mid) or ss.UNKNOWN
    for p in glob.glob(os.path.join(E2E, 'lib', '*.ts')) + glob.glob(os.path.join(E2E, 'fixtures', '*.ts')) + glob.glob(os.path.join(E2E, '*.ts')):
        it['eng:' + os.path.relpath(p, ROOT).replace(os.sep, '/')] = fhash(p)
    for p in glob.glob(os.path.join(E2E, '*.json')):
        if not os.path.basename(p).startswith('_'):
            it['eng:' + os.path.relpath(p, ROOT).replace(os.sep, '/')] = fhash(p)
    for s in specs:
        if specs is SPECS:   # 본 E2E = 머리말만(시험 본문은 시험마다 따로 비교)
            it['eng:head:' + s] = blocks(os.path.join(ROOT, 'Doc', 'e2e', 'specs', s)).get('(머리말)', '')
        else:                # 검사엔진 단계 = 스펙 파일 전체
            it['eng:' + s] = fhash(os.path.join(ROOT, 'Doc', 'e2e', 'specs', s))
    for p in glob.glob(os.path.join(ROOT, 'Doc', 'e2e', 'specs', mid + '.*')):
        it['eng:' + os.path.relpath(p, ROOT).replace(os.sep, '/')] = fhash(p)
    text = spec_texts(specs)
    for r in py_deps(text, extra_py):
        it['py:' + r] = fhash(os.path.join(ROOT, r))
    for p in input_files(mid, text):
        it['in:' + os.path.relpath(p, ROOT).replace(os.sep, '/')] = fhash(p)
    it['env:'] = json.dumps({'tier': tier, **{k: env.get(k, '') for k in ENV_KEYS}}, sort_keys=True)
    return it


RX_HEAD = re.compile(r"""(?<![\w.$])test\(\s*(['"`])((?:\\.|(?!\1).)*)\1""")


def blocks(path):
    """스펙 → {제목: 본문 해시, '(머리말)': 첫 시험 앞 해시}. source_snap.test_blocks 는 줄 첫머리 test( 만 보아
       for 문 안 시험(`그리드 컬럼 프로브${…}`, `문서 시나리오 ${…}`)이 앞 시험 본문에 묻힘 → 줄 중간 test( 도 찾음. 템플릿 제목 키 = 첫 ${ 앞 고정부 + '${'"""
    import source_snap as ss
    try:
        src = open(path, encoding='utf-8').read()
    except OSError:
        return {}
    heads = list(RX_HEAD.finditer(src)); out = {}
    for i, m in enumerate(heads):
        t = m.group(2)
        if m.group(1) == '`' and '${' in t:
            t = t.split('${')[0] + '${'
        out[t] = ss.blob(src[m.start():heads[i + 1].start() if i + 1 < len(heads) else len(src)].encode('utf-8'))
    out['(머리말)'] = ss.blob(src[:heads[0].start() if heads else len(src)].encode('utf-8'))
    return out


def test_hashes():
    """{spec \\t 제목(템플릿은 고정부 + '${'): 본문 해시}"""
    out = {}
    for s in SPECS:
        for t, h in blocks(os.path.join(ROOT, 'Doc', 'e2e', 'specs', s)).items():
            if t != '(머리말)':
                out[s + '\t' + t] = h
    return out


def block_hash(hashes, file_, title):
    h = hashes.get(file_ + '\t' + title)
    if h:
        return h
    best = ''; v0 = ''
    for k, v in hashes.items():   # 템플릿 제목 = 고정부로 시작하는 제목 중 고정부가 가장 긴 것
        s, _, t = k.partition('\t')
        if s == file_ and t.endswith('${') and title.startswith(t[:-2]) and len(t) > len(best):
            best, v0 = t, v
    return v0


def read_csv(p):
    try:
        with open(p, encoding='utf-8-sig', newline='') as f:
            return list(csv.DictReader(f))
    except OSError:
        return []


def report_status(path):
    """{(file, full): 마지막 상태} — Playwright JSON 보고서"""
    import e2e_shard as SH
    out = {}
    try:
        j = json.load(open(path, encoding='utf-8'))
    except (OSError, ValueError):
        return out

    def walk(s, p, file_):
        file_ = s.get('file') or file_
        t = s.get('title') or ''
        p2 = p + ([t] if t and not t.endswith('.ts') else [])
        for sp in s.get('specs', []):
            for t_ in sp.get('tests', []):
                rs = t_.get('results') or []
                out[SH._spec_key(file_, p2, sp)] = rs[-1].get('status') if rs else ''
        for c in s.get('suites', []):
            walk(c, p2, file_)
    for s in j.get('suites', []):
        walk(s, [], '')
    return out


def filter_report(src, keys, out):
    """보고서 src 에서 (file, full) 이 keys 인 시험만 남겨 out 에 씀. 반환 = 남은 시험 수"""
    import e2e_shard as SH
    try:
        j = json.load(open(src, encoding='utf-8'))
    except (OSError, ValueError):
        j = {'suites': []}
    n = [0]

    def keep(s, p, file_):
        file_ = s.get('file') or file_
        t = s.get('title') or ''
        p2 = p + ([t] if t and not t.endswith('.ts') else [])
        specs = [sp for sp in s.get('specs', []) if SH._spec_key(file_, p2, sp) in keys]
        n[0] += len(specs)
        subs = [x for x in (keep(c, p2, file_) for c in s.get('suites', [])) if x]
        return dict(s, specs=specs, suites=subs) if specs or subs else None
    suites = [x for x in (keep(s, [], '') for s in j.get('suites', [])) if x]
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump({'config': j.get('config') or {}, 'suites': suites, 'errors': [], 'stats': {}}, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
    return n[0]


def bad_owner_titles(mid, ledger, e2e_rows):
    """원장 E2E 행 중 결과 행이 없고 PASS·NA 가 아닌 행 → (그 규칙을 맡는 시험 제목 집합, 맡는 시험을 못 찾은 행 수, 행 수)"""
    import judge
    own = judge.test_ownership([os.path.join(ROOT, 'Doc', 'e2e', 'specs', '_verify.spec.ts'), os.path.join(ROOT, 'Doc', 'e2e', 'specs', '_trace.spec.ts')])
    have = {r.get('row_id') for r in e2e_rows}
    bad = [r for r in ledger if 'E2E' in (r.get('method') or '') and not (r.get('row_id') or '').startswith(('EG-', 'ES-', 'AD-'))
           and r.get('row_id') not in have and (r.get('result') or '') not in OK_RES]
    titles, orphan = set(), 0
    for r in bad:
        rule = (r.get('rule_id') or '').upper(); tg = r.get('target') or ''; hit = set()
        for k, v in own.items():
            if not isinstance(k, tuple):
                continue
            if rule in {x.upper() for x in (v.get('rules') or set())} or re.search(rf'(?<![A-Z0-9]){re.escape(rule)}(?![A-Z0-9])', k[1]):
                hit.add(k[1]); continue
            for rx in v.get('target_res') or []:
                try:
                    if re.search(rx, tg):
                        hit.add(k[1]); break
                except re.error:
                    continue
        for _rn, pre, _suf, v in own.get('_tmpl', []):
            if rule in {x.upper() for x in (v.get('rules') or set())} and pre:
                hit.add('\x00' + pre)   # 템플릿 시험 = 제목 앞부분으로 맞춤
        if ' 시나리오 ' in tg:
            hit.add('문서 시나리오')
        if hit:
            titles |= hit
        else:
            orphan += 1
    return titles, orphan, len(bad)


def decide(mid, tests, tier='all', env=None, cur=None, base=None):
    """tests = e2e_shard.list_tests 결과 [(file, full, title)]. 반환 dict(reuse=[t], rerun=[t], why={사유: 수}, all_why='', cur=입력 지문, hashes=시험 지문)"""
    env = env if env is not None else os.environ
    cur = cur if cur is not None else global_items(mid, tier, env)
    hashes = test_hashes()
    out = {'reuse': [], 'rerun': list(tests), 'why': {}, 'all_why': '', 'cur': cur, 'hashes': hashes}
    if env.get('VERIFY_E2E_REUSE') == '0':
        out['all_why'] = 'VERIFY_E2E_REUSE=0'; return out
    if base is None:
        try:
            base = json.load(open(os.path.join(vd(mid), 'e2e_reuse_base.json'), encoding='utf-8'))
        except (OSError, ValueError):
            base = None
    rp = os.path.join(vd(mid), 'e2e', 'results_base.json')
    if not base or base.get('ver') != VER or not os.path.isfile(rp):
        out['all_why'] = '첫 시험(재사용 기준 기록 없음)'; return out
    out['base_start'] = base.get('at_start') or ''
    b = base.get('items') or {}; outs = set(base.get('outs') or [])
    ch = sorted(k for k in set(b) | set(cur) if k not in outs and (b.get(k) != cur.get(k) or cur.get(k) == 'unknown'))
    if ch:
        kinds = {'fe': '화면 소스', 'shared': '공용 FE', 'fe2': 'FE 공통 소스', 'be': 'BE 소스', 'db': 'DB PROC', 'meta': '메타', 'asis': 'AS-IS 사실', 'ledger': '원장 정의',
                 'eng': '검사엔진', 'py': '검사엔진(파이썬)', 'in': '검사 입력 파일', 'env': '실행 조건'}
        cnt = {}
        for k in ch:
            kk = kinds.get(k.split(':', 1)[0], k.split(':', 1)[0]); cnt[kk] = cnt.get(kk, 0) + 1
        out['all_why'] = '변경 ' + ', '.join(f'{k} {v}건' for k, v in cnt.items()) + ' (' + ', '.join(ch[:4]) + (' 외' if len(ch) > 4 else '') + ')'
        out['changed'] = ch; return out
    ledger = read_csv(os.path.join(vd(mid), 'verify_ledger.judged.csv'))
    if not ledger:
        out['all_why'] = '지난 판정 원장 없음(verify_ledger.judged.csv)'; return out
    lres = {r['row_id']: (r.get('result') or '') for r in ledger}
    req = next((r for r in ledger if r.get('source') == 'RULE_SCREEN' and re.search('필수 조건 자동 채움', r.get('target') or '')), None)
    if req and (req.get('result') or '') not in OK_RES:
        out['all_why'] = f"필수 조건 자동 채움 행 {req['row_id']} 지난 판정 {req.get('result') or '빈 값'}(시험 전체 기록 합산 판정)"; return out
    try:
        e2e_rows = json.load(open(os.path.join(vd(mid), 'e2e_results.json'), encoding='utf-8'))
    except (OSError, ValueError):
        out['all_why'] = '지난 결과 행 없음(e2e_results.json)'; return out
    # 맡는 시험이 없는 미해결 행 = 판정기가 다른 행을 묶어 계산하는 행(진입점 집계 X-ROW 등)이나 E2E 밖 검사기 행. 시험을 다시 돌려도 직접 바뀌지 않아 전체 재측정 사유로 쓰지 않고 수만 남김
    #   (12-02 16:5x 실측: SCP0028 X-ROW 7행, SSP0005 X-ROW 1행 + combo_oracle G7 1행. 집계 행의 구성 행은 결과 행이 있어 그 시험이 재측정됨)
    owners, orphan, nbad = bad_owner_titles(mid, ledger, e2e_rows)
    out['orphan'] = orphan
    by_t = {}
    for r in e2e_rows:
        if r.get('test'):
            by_t.setdefault(r['test'], []).append(r)
    st = report_status(rp); bh = base.get('tests') or {}
    reuse, rerun, why = [], [], {}

    def no(t, w):
        rerun.append(t); why[w] = why.get(w, 0) + 1
    for t in tests:
        f, full, title = t
        if f == '_snap.spec.ts':
            no(t, '스냅샷 시험(행 대응 없음)'); continue
        k = (f, full)
        if k not in st:
            no(t, '첫 시험(지난 보고서에 없음)'); continue
        h = block_hash(hashes, f, title)
        if not h or h != block_hash(bh, f, title):
            no(t, '검사엔진 수정(시험 본문)'); continue
        if st[k] != 'passed':
            no(t, f'지난 실행 {st[k] or "결과 없음"}'); continue
        rs = by_t.get(title, [])
        if any((r.get('result') or '') not in OK_RES for r in rs):
            no(t, '지난 결과 PASS 아님(FAIL, 오류, 판정필요)'); continue
        if any(lres.get(r.get('row_id'), '') not in OK_RES for r in rs if r.get('row_id') in lres):
            no(t, '지난 판정 PASS·NA 아님(판정 원장)'); continue
        if title in owners or any(o.startswith('\x00') and title.startswith(o[1:]) for o in owners):
            no(t, '결과 행 없는 미해결 행의 규칙을 맡음'); continue
        reuse.append(t)
    out.update(reuse=reuse, rerun=rerun, why=why, unowned_bad=nbad)
    return out


def prepare(mid, dec, out_dir):
    """재사용 준비: 결과 행은 재사용 시험 것만 남기고(제목 없는 행, 다시 도는 시험 행은 뺌) 보고서 항목은 results_reuse.json. 반환 = 보고서 경로"""
    titles = {t[2] for t in dec['reuse']} - {t[2] for t in dec['rerun']}
    rj = os.path.join(out_dir, 'e2e_results.json')
    try:
        rows = json.load(open(rj, encoding='utf-8'))
    except (OSError, ValueError):
        rows = []
    if os.path.exists(rj):
        shutil.copy2(rj, rj + '.prev')
    keep = [r for r in rows if r.get('test') in titles]
    tmp = rj + '.tmp'; json.dump(keep, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(tmp, rj)
    cp = os.path.join(out_dir, 'e2e', 'results_reuse.json')
    n = filter_report(os.path.join(out_dir, 'e2e', 'results_base.json'), {(t[0], t[1]) for t in dec['reuse']}, cp)
    try:
        os.remove(os.path.join(out_dir, 'e2e', 'results.json'))   # 이번 실행이 쓰지 못하면 지난 보고서가 섞이지 않게(합칠 때는 재사용 항목 + 이번 보고서만)
    except OSError:
        pass
    # judge.f4_calllog 가 '이번 실행 시작 뒤 포착'만 읽음 → 재사용 시험 포착(calls/)은 기준 실행 E2E 시작 뒤 것까지 읽게 시각을 남김
    json.dump({'at': now(), 'base_start': dec.get('base_start') or '', 'reuse': len(dec['reuse']), 'rerun': len(dec['rerun'])},
              open(os.path.join(out_dir, 'e2e_reuse.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'[재사용] E2E 지난 결과 행 {len(keep)}행(시험 {len(titles)}개), 보고서 항목 {n}개 → e2e/results_reuse.json', flush=True)
    return cp


def save_base(mid, out_dir, dec, t_start, run_id):
    """E2E 단계 정상 끝: 다음 전체기능 재점검의 재사용 기준. 입력 파일 중 이 단계 안에서 고쳐진 것(시험이 쓴 결과)은 비교에서 뺌"""
    rp = os.path.join(out_dir, 'e2e', 'results.json')
    if not os.path.isfile(rp):
        return False
    outs = sorted(k for k in dec['cur'] if k.startswith('in:') and os.path.exists(os.path.join(ROOT, k[3:])) and os.path.getmtime(os.path.join(ROOT, k[3:])) >= t_start - 1) if dec else []
    shutil.copy2(rp, os.path.join(out_dir, 'e2e', 'results_base.json'))
    b = {'ver': VER, 'menu_id': mid, 'run_id': run_id, 'at_start': datetime.datetime.fromtimestamp(t_start).strftime('%Y-%m-%d %H:%M:%S'), 'at_end': now(),
         'items': dec['cur'], 'tests': dec['hashes'], 'outs': outs}
    p = os.path.join(out_dir, 'e2e_reuse_base.json'); tmp = p + '.tmp'
    json.dump(b, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); os.replace(tmp, p)
    return True


# ── 검사엔진 단계(eg_chain: 팝업 eg_popup, 권한 eg_auth) 재사용 ──
#   2026-12-02 사용자 '검사엔진 수행분도 소스나 검사엔진에 변경사항이 없고 패쓰인 경우에는 재검사 없이'
#   단위 = 팝업 호출 번호(eg_chain --calls 와 같은 단위), 권한 검사기 전체(eg_chain --auth-only 와 같은 단위)
#   재사용 조건 = 입력 지문 같음(본 E2E 와 같은 소스 + 검사 스펙 eg_popup, eg_auth 전체 + eg_chain.py 와 그 import 닫힘) + 지난 결과 행 전부 PASS·NA
#   + 지난 Playwright 상태 passed + 지난 판정 원장(verify_ledger.judged.csv) 같은 대상 행 PASS·NA. 끄기 = VERIFY_EG_REUSE=0
EG_SPECS = ['eg_popup.spec.ts', 'eg_auth.spec.ts']
EG_CALL_RX = re.compile(r'^@eg-popup \S+ \S+ #(\d+) ')


def eg_items(mid, env=None):
    return global_items(mid, 'eg', env, specs=EG_SPECS, extra_py=('eg_chain.py', 'e2e_shard.py'))


def title_status(path):
    """{시험 제목: 마지막 상태} — 검사엔진 보고서(제목에 호출 번호가 들어 있음)"""
    out = {}
    try:
        j = json.load(open(path, encoding='utf-8'))
    except (OSError, ValueError):
        return out

    def walk(s):
        for sp in s.get('specs', []):
            for t_ in sp.get('tests', []):
                rs = t_.get('results') or []
                out[sp.get('title', '')] = rs[-1].get('status') if rs else ''
        for c in s.get('suites', []):
            walk(c)
    for s in j.get('suites', []):
        walk(s)
    return out


def eg_status(mid):
    """이번 검사엔진 실행 보고서 → ({호출 번호: 상태(전부 passed 면 passed)}, 권한 상태)"""
    pd = os.path.join(vd(mid), 'eg', 'popup'); ad = os.path.join(vd(mid), 'eg', 'auth')
    pop = {}
    for t, st in title_status(os.path.join(pd, 'results.json')).items():
        m = EG_CALL_RX.match(t)
        if m:
            c = m.group(1); pop[c] = st if pop.get(c, 'passed') == 'passed' else pop[c]
    au = title_status(os.path.join(ad, 'results.json'))
    return pop, ('passed' if au and all(v in ('passed', 'skipped') for v in au.values()) else ('없음' if not au else 'failed'))


def eg_decide(mid, cur, calls, env=None, base=None):
    """calls = 지금 팝업 시험 호출 번호 집합(문자열). 반환 dict(all_why, pop_redo 집합, pop_keep 집합, auth_redo, why {사유: 수}, cur)"""
    env = env if env is not None else os.environ
    calls = {str(c) for c in calls}
    out = {'all_why': '', 'pop_redo': set(calls), 'pop_keep': set(), 'auth_redo': True, 'why': {}, 'cur': cur, 'base_pop': {}, 'base_auth': ''}
    if env.get('VERIFY_EG_REUSE') == '0':
        out['all_why'] = 'VERIFY_EG_REUSE=0'; return out
    if base is None:
        try:
            base = json.load(open(os.path.join(vd(mid), 'eg_reuse_base.json'), encoding='utf-8'))
        except (OSError, ValueError):
            base = None
    if not base or base.get('ver') != VER:
        out['all_why'] = '첫 실행(재사용 기준 기록 없음)'; return out
    b = base.get('items') or {}; outs = set(base.get('outs') or [])
    ch = sorted(k for k in set(b) | set(cur) if k not in outs and (b.get(k) != cur.get(k) or cur.get(k) == 'unknown'))
    if ch:
        out['all_why'] = f'변경 {len(ch)}건(' + ', '.join(ch[:4]) + (' 외' if len(ch) > 4 else '') + ')'; return out
    ledger = read_csv(os.path.join(vd(mid), 'verify_ledger.judged.csv'))
    if not ledger:
        out['all_why'] = '지난 판정 원장 없음(verify_ledger.judged.csv)'; return out
    lbad = {r.get('target') or '' for r in ledger if (r.get('row_id') or '').startswith('EG-') and (r.get('result') or '') not in OK_RES}
    lbad_auth = [r for r in ledger if (r.get('tobe_ref') or '').startswith('E2E @eg-auth') and (r.get('result') or '') not in OK_RES]
    out['base_pop'] = bp = {str(k): v for k, v in (base.get('pop_status') or {}).items()}; out['base_auth'] = base.get('auth_status') or ''
    pd = os.path.join(vd(mid), 'eg', 'popup'); ad = os.path.join(vd(mid), 'eg', 'auth')
    try:
        prow = json.load(open(os.path.join(pd, 'popup_results.json'), encoding='utf-8'))
    except (OSError, ValueError):
        prow = []
    by = {}
    for r in prow:
        by.setdefault(str(r.get('call')), []).append(r)
    redo, keep, why = set(), set(), {}

    def no(c, w):
        redo.add(c); why[w] = why.get(w, 0) + 1
    for c in sorted(calls):
        rs = by.get(c, [])
        if c not in bp:
            no(c, '첫 시험(지난 기록 없음)'); continue
        if bp[c] != 'passed':
            no(c, f'지난 실행 {bp[c] or "결과 없음"}'); continue
        if any((r.get('result') or '') not in OK_RES for r in rs):
            no(c, '지난 결과 PASS 아님'); continue
        if any(f"{r.get('screen') or mid} 팝업 {r.get('cls')} {r.get('trig')} {r.get('check')}" in lbad for r in rs):
            no(c, '지난 판정 PASS·NA 아님(판정 원장)'); continue
        keep.add(c)
    try:
        arow = json.load(open(os.path.join(ad, 'e2e.json'), encoding='utf-8'))
    except (OSError, ValueError):
        arow = []
    if out['base_auth'] != 'passed':
        aw = f"권한 지난 실행 {out['base_auth'] or '기록 없음'}"
    elif not arow:
        aw = '권한 지난 결과 행 없음'
    elif any((r.get('result') or '') not in OK_RES for r in arow):
        aw = '권한 지난 결과 PASS 아님'
    elif lbad_auth:
        aw = f'권한 지난 판정 PASS·NA 아님 {len(lbad_auth)}행'
    else:
        aw = ''
    out.update(pop_redo=redo, pop_keep=keep, auth_redo=bool(aw), why=why, auth_why=aw)
    return out


def eg_save_base(mid, dec, t_start, ran_calls, ran_auth):
    """검사엔진 단계 끝: 이번에 돈 호출·권한의 상태 + 재사용한 호출·권한의 지난 상태 → eg_reuse_base.json"""
    pop, au = eg_status(mid)
    ps = {c: v for c, v in (dec.get('base_pop') or {}).items() if c in dec.get('pop_keep', set())}
    ps.update({c: pop.get(c, '') for c in ran_calls})
    outs = sorted(k for k in dec['cur'] if k.startswith('in:') and os.path.exists(os.path.join(ROOT, k[3:])) and os.path.getmtime(os.path.join(ROOT, k[3:])) >= t_start - 1)
    b = {'ver': VER, 'menu_id': mid, 'at_start': datetime.datetime.fromtimestamp(t_start).strftime('%Y-%m-%d %H:%M:%S'), 'at_end': now(), 'items': dec['cur'], 'outs': outs,
         'pop_status': ps, 'auth_status': au if ran_auth else (dec.get('base_auth') or '')}
    p = os.path.join(vd(mid), 'eg_reuse_base.json'); tmp = p + '.tmp'
    json.dump(b, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); os.replace(tmp, p)


def selftest():
    import tempfile, types
    ok = [True]

    def chk(n, c):
        print(('PASS ' if c else 'FAIL ') + n); ok[0] = ok[0] and bool(c)
    g = globals(); keep = (g['vd'], g['test_hashes'], g['bad_owner_titles']); root0 = g['ROOT']
    d = tempfile.mkdtemp(); os.makedirs(os.path.join(d, 'e2e'))
    try:
        g['vd'] = lambda mid: d
        g['test_hashes'] = lambda: {'_verify.spec.ts\tA': 'h1', '_verify.spec.ts\tB': 'h2', '_verify.spec.ts\tC': 'h3', '_verify.spec.ts\tD': 'h4', '_verify.spec.ts\t문서 ${': 'h5'}
        g['bad_owner_titles'] = lambda mid, l, e: ({'D'}, 0, 1)
        sp = lambda t, st: {'title': t, 'tests': [{'results': [{'status': st}]}]}
        rep = {'suites': [{'title': '_verify.spec.ts', 'file': '_verify.spec.ts', 'specs': [sp('A', 'passed'), sp('B', 'passed'), sp('C', 'failed'), sp('D', 'passed'), sp('문서 x', 'passed')], 'suites': []}]}
        json.dump(rep, open(os.path.join(d, 'e2e', 'results_base.json'), 'w', encoding='utf-8'))
        json.dump([{'row_id': 'r1', 'result': 'PASS', 'test': 'A'}, {'row_id': 'r2', 'result': '판정필요', 'test': 'B'}, {'row_id': 'r3', 'result': 'PASS', 'test': 'D'},
                   {'row_id': 'r4', 'result': 'NA', 'test': '문서 x'}, {'row_id': 'e1', 'result': 'PASS'}], open(os.path.join(d, 'e2e_results.json'), 'w', encoding='utf-8'))
        with open(os.path.join(d, 'verify_ledger.judged.csv'), 'w', encoding='utf-8', newline='') as f:
            w = csv.DictWriter(f, ['row_id', 'source', 'target', 'result', 'method', 'rule_id']); w.writeheader()
            for r in ('r1', 'r2', 'r3', 'r4'):
                w.writerow({'row_id': r, 'result': 'PASS', 'method': 'E2E'})
        cur = {'fe:a': '1', 'env:': 'x'}
        base = {'ver': VER, 'items': dict(cur), 'tests': g['test_hashes'](), 'outs': []}
        T = [('_verify.spec.ts', 'A', 'A'), ('_verify.spec.ts', 'B', 'B'), ('_verify.spec.ts', 'C', 'C'), ('_verify.spec.ts', 'D', 'D'), ('_verify.spec.ts', 'E', 'E'),
             ('_verify.spec.ts', '문서 x', '문서 x'), ('_snap.spec.ts', 'S', 'S')]
        r = decide('ZZ1', T, env={}, cur=cur, base=base)
        chk('PASS 이고 변경 없음 = 재사용(A, 템플릿 시험 문서 x)', sorted(t[2] for t in r['reuse']) == ['A', '문서 x'])
        chk('판정필요 행 = 재측정(B)', any(t[2] == 'B' for t in r['rerun']))
        chk('지난 실행 failed = 재측정(C)', any(t[2] == 'C' for t in r['rerun']))
        chk('결과 행 없는 미해결 행 규칙 소유 = 재측정(D)', any(t[2] == 'D' for t in r['rerun']))
        chk('첫 시험 = 재측정(E)', any(t[2] == 'E' for t in r['rerun']) and r['why'].get('첫 시험(지난 보고서에 없음)') == 1)
        chk('스냅샷 시험 = 재측정', any(t[2] == 'S' for t in r['rerun']))
        r2 = decide('ZZ1', T, env={}, cur={'fe:a': '2', 'env:': 'x'}, base=base)
        chk('소스 변경 = 전부 재측정', not r2['reuse'] and '화면 소스 1건' in r2['all_why'])
        r3 = decide('ZZ1', T, env={}, cur={'fe:a': '1', 'env:': 'x', 'py:t.py': 'z'}, base=base)
        chk('검사엔진 파일 추가 = 전부 재측정', not r3['reuse'] and '검사엔진(파이썬)' in r3['all_why'])
        b2 = dict(base, tests=dict(base['tests'], **{'_verify.spec.ts\tA': 'old'}))
        r4 = decide('ZZ1', T, env={}, cur=cur, base=b2)
        chk('시험 본문 수정 = 그 시험만 재측정', 'A' not in [t[2] for t in r4['reuse']] and '문서 x' in [t[2] for t in r4['reuse']])
        r5 = decide('ZZ1', T, env={}, cur={'fe:a': 'unknown', 'env:': 'x'}, base=dict(base, items={'fe:a': 'unknown', 'env:': 'x'}))
        chk('DB 못 읽음(unknown) = 바뀐 것', not r5['reuse'])
        chk('기준 없음 = 첫 시험', '첫 시험' in decide('ZZ1', T, env={}, cur=cur, base={})['all_why'])
        chk('VERIFY_E2E_REUSE=0 = 끔', not decide('ZZ1', T, env={'VERIFY_E2E_REUSE': '0'}, cur=cur, base=base)['reuse'])
        g['bad_owner_titles'] = lambda mid, l, e: (set(), 2, 2)
        r7 = decide('ZZ1', T, env={}, cur=cur, base=base)
        chk('맡는 시험 없는 미해결 행(집계 행) = 수만 기록, 재사용 막지 않음', r7['orphan'] == 2 and sorted(t[2] for t in r7['reuse']) == ['A', 'D', '문서 x'])
        lp = os.path.join(d, 'verify_ledger.judged.csv'); lsave = open(lp, encoding='utf-8').read()
        for qres in ('NA', 'FAIL'):
            with open(lp, 'w', encoding='utf-8', newline='') as f:
                w = csv.DictWriter(f, ['row_id', 'source', 'target', 'result', 'method', 'rule_id']); w.writeheader()
                for r in ('r1', 'r2', 'r3', 'r4'):
                    w.writerow({'row_id': r, 'result': 'PASS', 'method': 'E2E'})
                w.writerow({'row_id': 'q1', 'source': 'RULE_SCREEN', 'target': 'ZZ1 필수 조건 자동 채움', 'result': qres})
            rq = decide('ZZ1', T, env={}, cur=cur, base=base)
            if qres == 'NA':
                chk('필수 조건 자동 채움 행 NA = 재사용', sorted(t[2] for t in rq['reuse']) == ['A', 'D', '문서 x'] and '필수 조건' not in (rq.get('all_why') or ''))
            else:
                chk('필수 조건 자동 채움 행 FAIL = 전부 재측정', not rq['reuse'] and '필수 조건 자동 채움' in rq['all_why'])
        open(lp, 'w', encoding='utf-8', newline='').write(lsave)
        g['bad_owner_titles'] = lambda mid, l, e: (set(), 0, 0)
        r6 = decide('ZZ1', T, env={}, cur=cur, base=base)
        cp = prepare('ZZ1', r6, d)
        rows = json.load(open(os.path.join(d, 'e2e_results.json'), encoding='utf-8'))
        chk('준비 = 재사용 시험 행만 남김(제목 없는 행, 재측정 시험 행 뺌)', sorted(x['row_id'] for x in rows) == ['r1', 'r3', 'r4'])
        st = report_status(cp)
        chk('준비 = 재사용 시험 보고서 항목만', sorted(k[1] for k in st) == ['A', 'D', '문서 x'])
        import e2e_shard as SH
        json.dump({'suites': [{'title': '_verify.spec.ts', 'file': '_verify.spec.ts', 'specs': [sp('B', 'passed')], 'suites': []}]}, open(os.path.join(d, 'e2e', 'results.json'), 'w', encoding='utf-8'))
        SH.merge_reports([cp, os.path.join(d, 'e2e', 'results.json')], os.path.join(d, 'e2e', 'results.json'))
        chk('합친 보고서 = 재사용 + 이번 실행', sorted(k[1] for k in report_status(os.path.join(d, 'e2e', 'results.json'))) == ['A', 'B', 'D', '문서 x'])
        open(os.path.join(d, 'in.csv'), 'w').write('x')
        g['ROOT'] = d
        chk('기준 저장', save_base('ZZ1', d, {'cur': {'in:in.csv': '1', 'fe:a': '1'}, 'hashes': {}}, os.path.getmtime(os.path.join(d, 'in.csv')) - 0.5, 'R1'))
        bj = json.load(open(os.path.join(d, 'e2e_reuse_base.json'), encoding='utf-8'))
        chk('단계 안에서 고친 입력 파일 = 비교 제외(outs)', bj['outs'] == ['in:in.csv'])
        # 검사엔진 단계
        pd_ = os.path.join(d, 'eg', 'popup'); ad_ = os.path.join(d, 'eg', 'auth'); os.makedirs(pd_); os.makedirs(ad_)
        json.dump([{'call': '0', 'cls': 'P', 'trig': 'BTN:a', 'check': 'TITLE', 'result': 'PASS'}, {'call': '1', 'cls': 'Q', 'trig': 'BTN:b', 'check': 'TITLE', 'result': 'FAIL'},
                   {'call': '2', 'cls': 'R', 'trig': 'BTN:c', 'check': 'TITLE', 'result': 'NA'}, {'call': '3', 'cls': 'S', 'trig': 'BTN:d', 'check': 'TITLE', 'result': 'PASS'}],
                  open(os.path.join(pd_, 'popup_results.json'), 'w', encoding='utf-8'))
        json.dump([{'eg': 'EG1', 'result': 'PASS'}], open(os.path.join(ad_, 'e2e.json'), 'w', encoding='utf-8'))
        with open(os.path.join(d, 'verify_ledger.judged.csv'), 'w', encoding='utf-8', newline='') as f:
            w = csv.DictWriter(f, ['row_id', 'target', 'result', 'tobe_ref']); w.writeheader()
            w.writerow({'row_id': 'EG-1', 'target': 'ZZ1 팝업 S BTN:d TITLE', 'result': '판정필요', 'tobe_ref': 'E2E @eg-popup'})
            w.writerow({'row_id': 'EG-2', 'target': 'ZZ1 EG1', 'result': 'PASS', 'tobe_ref': 'E2E @eg-auth'})
        eb = {'ver': VER, 'items': dict(cur), 'outs': [], 'pop_status': {'0': 'passed', '1': 'passed', '2': 'passed', '3': 'passed'}, 'auth_status': 'passed'}
        e1 = eg_decide('ZZ1', cur, {'0', '1', '2', '3', '4'}, env={}, base=eb)
        chk('검사엔진: PASS·NA 호출만 재사용(0, 2)', e1['pop_keep'] == {'0', '2'})
        chk('검사엔진: FAIL 호출(1), 판정 원장 판정필요(3), 첫 호출(4) = 재측정', e1['pop_redo'] == {'1', '3', '4'})
        chk('검사엔진: 권한 전부 PASS = 재사용', e1['auth_redo'] is False)
        e2 = eg_decide('ZZ1', {'fe:a': '9', 'env:': 'x'}, {'0'}, env={}, base=eb)
        chk('검사엔진: 소스 변경 = 전부 재측정', e2['all_why'].startswith('변경') and e2['auth_redo'] and e2['pop_redo'] == {'0'})
        e3 = eg_decide('ZZ1', cur, {'0'}, env={}, base=dict(eb, auth_status='failed'))
        chk('검사엔진: 권한 지난 실행 failed = 재측정', e3['auth_redo'])
        chk('검사엔진: VERIFY_EG_REUSE=0 = 끔', eg_decide('ZZ1', cur, {'0'}, env={'VERIFY_EG_REUSE': '0'}, base=eb)['all_why'] == 'VERIFY_EG_REUSE=0')
        json.dump({'suites': [{'title': 'eg_popup.spec.ts', 'specs': [sp('@eg-popup MAIN ZZ1 #1 Q BTN:b', 'passed'), sp('@eg-popup MAIN ZZ1 #3 S BTN:d', 'failed')], 'suites': []}]},
                  open(os.path.join(pd_, 'results.json'), 'w', encoding='utf-8'))
        eg_save_base('ZZ1', dict(e1, base_pop=eb['pop_status'], base_auth='passed'), time_now() - 5, {'1', '3', '4'}, False)
        sb = json.load(open(os.path.join(d, 'eg_reuse_base.json'), encoding='utf-8'))
        chk('검사엔진 기준 저장: 재사용 호출 지난 상태 + 이번 상태', sb['pop_status'] == {'0': 'passed', '2': 'passed', '1': 'passed', '3': 'failed', '4': ''} and sb['auth_status'] == 'passed')
    finally:
        g['vd'], g['test_hashes'], g['bad_owner_titles'] = keep; g['ROOT'] = root0
        shutil.rmtree(d, ignore_errors=True)
    print('ALL PASS' if ok[0] else 'SOME FAIL'); return 0 if ok[0] else 1


def main():
    if '--selftest' in sys.argv:
        return selftest()
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        print(__doc__); return 2
    mid = args[0].upper()
    import e2e_shard as SH, time
    t0 = time.time()
    env = dict(os.environ, VERIFY_ID=mid)
    tests = SH.list_tests(E2E, env, ['_verify', '_trace', '_snap'], ['--grep', '@verify|@trace|@snap'])
    t1 = time.time(); cur = global_items(mid, 'all', env); t2 = time.time()
    r = decide(mid, tests, 'all', env, cur=cur)
    print(f"{mid}: 시험 {len(tests)}개 · 재사용 {len(r['reuse'])} · 재측정 {len(r['rerun'])} · 입력 지문 {len(cur)}개({t2 - t1:.1f}초) · 목록 {t1 - t0:.1f}초")
    if r['all_why']:
        print('  전부 재측정: ' + r['all_why'])
    for k, v in sorted(r['why'].items(), key=lambda x: -x[1]):
        print(f'  {k}: {v}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
