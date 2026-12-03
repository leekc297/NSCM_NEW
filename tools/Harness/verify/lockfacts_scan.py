# -*- coding: utf-8 -*-
"""lockfacts_scan.py — AS-IS 잠금 사실 해석 결함 탐색 · 재생성 전후 비교(2026-11-27 사용자 지시
'세션에서 하던 VMO 보완 작업(잠금 해석 결함 T678~T686)을 VMO 가 찾아서 할 수 있도록')

facts_lockrules.py 가 만든 화면별 잠금 사실(Doc/asisfacts/screens/<ID>/lock_rules.csv · edit_expect.csv · edit_expect_sheets.csv)에서
해석하지 못한 곳을 묶어 낸다. 파일을 고치지 않는다(스캔은 읽기만). VMO 자가진단 S16(tools/VibeManager/orch-checkerscan.js)이 부르고,
묶음마다 잠금 해석 전용 Claude 진단 → 개선안(자동 반영 대상)을 만든다.

탐지(묶음 단위 · 근거 = 화면 메서드:줄 · 원문 파일)
  L1 편집 기대 UNKNOWN  edit_expect*.csv 의 new_row·existing_row 가 UNKNOWN 인 칸 — 사유 문구(앞 80자)로 묶음
  L2 평가 불가 원자     lock_rules.csv cond 의 RAW(...) 원자 — 숫자를 N 으로 바꾼 원자 문구로 묶음
  L3 근사 칸 범위       expand = LOOP~ (for 반복 칸 범위를 근사로 둔 문장)
  L4 칸 미해석 문장     expand = UNRESOLVED (어느 칸을 잠그는지 못 정한 문장)
  L5 탐지기 자체 점검   예외 행의 열 밀림 · 정규식 오류 · 일치 0건(--ids 로 일부 화면만 스캔하면 내지 않음) · 짝이 안 맞는 RAW 원자
  L6 잠금 문장 대조      actions.csv GRID_LOCK 중 lock_rules.csv 에 빠진 문장, lock_rules.csv 에만 있는 문장(파일, 줄, 컨트롤, 원문으로 비교).
                        생성기가 빼는 문장(호출되지 않는 메서드, 빌드 안 되는 사본, legacy, 본체 아닌 파일, 팝업 클래스)은 ignored 에 'L6 <사유>' 로 셈.
                        actions.csv, files.csv 가 없는 화면은 l6_unmeasured. 예외 행 문구는 '빠짐 <원문>', '남음 <원문>'
예외 = tools/Harness/rules/lockfacts_scan_ignore.csv(원문 확인 뒤 '화면 값으로 평가할 수 없음'으로 판정한 곳 · 근거 필수)

  python tools/Harness/verify/lockfacts_scan.py [--out <json>] [--top N] [--if-changed]   (--top 기본 0 = 전체 묶음)
  python tools/Harness/verify/lockfacts_scan.py --regen-compare [--ids DMF0003,SCP0104] [--out <json>]
      현재 사실을 .vibe/orch/selfcheck/lockfacts_snap/<시각>/ 에 떠 두고 facts_lockrules.py 를 화면마다 다시 돌려 비교한다.
      출력: 실패 화면 · 행 수 차이(회귀 신호) · 바뀐 칸(화면별·전후 상태) · UNKNOWN · RAW 규칙 · L1~L4 전후. 실패나 행 수 차이가 있으면 exit 1
  python tools/Harness/verify/lockfacts_scan.py --selftest
"""
import csv, collections, datetime, glob, hashlib, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402  쓰기 실패 다시 시도(VMO 20261130112707_SELF)
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
SCR = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens')
GEN = os.path.join(HERE, 'facts_lockrules.py')
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'lockfacts_scan.json')
SNAP_DIR = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'lockfacts_snap')
IGN = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'lockfacts_scan_ignore.csv')
FILES = ('lock_rules.csv', 'edit_expect.csv', 'edit_expect_sheets.csv')
RX_RAW = re.compile(r'RAW\((.*?)\)(?=\s*(?:&&|\|\||$|\)))')  # 종전 추출(괄호 못 맞추는 원자의 대체로만 씀)
RX_RAW_OPEN = re.compile(r'(?<![\w.])RAW\(')
csv.field_size_limit(10 ** 9)


def raw_atoms(cond, bad=None):
    """cond 의 RAW(...) 원자 목록. 2026-11-28 조정 세션 3acd3c 지시(S-C): 종전 RX_RAW 는 첫 ')' 뒤가 &&·||·)·끝이면 멈춰
    'RAW(siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString() != sEditMeasure)' 를
    'siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE' 로 잘라 읽었음(실원장 841 중 296).
    여는 괄호부터 짝 맞는 ')' 까지 읽음. "..." 문자열 안 괄호는 세지 않음(\\" 이스케이프 처리). 끝까지 짝이 안 맞으면 그 원자만 종전 정규식 결과
    bad(목록)를 주면 짝이 안 맞은 원자를 더함(종전 정규식도 못 읽으면 남은 문구) — L5"""
    s = cond or ''
    out = []
    pos = 0
    while True:
        m = RX_RAW_OPEN.search(s, pos)
        if not m:
            return out
        i, depth, q, end = m.end(), 1, False, -1
        while i < len(s):
            ch = s[i]
            if q:
                if ch == '\\':
                    i += 1
                elif ch == '"':
                    q = False
            elif ch == '"':
                q = True
            elif ch == '(':
                depth += 1
            elif ch == ')':
                depth -= 1
                if depth == 0:
                    end = i
                    break
            i += 1
        if end < 0:
            old = RX_RAW.match(s, m.start())
            if old:
                out.append(old.group(1))
            if bad is not None:
                bad.append(old.group(1) if old else s[m.end():])
            pos = m.end()
            continue
        out.append(s[m.end():end])
        pos = end + 1


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def rd(p):
    if not os.path.exists(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def screens():
    return sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob(os.path.join(SCR, '*', 'lock_rules.csv')))


def norm(s):
    return re.sub(r'\d+', 'N', (s or '').strip())


def ignore_rows():
    """예외 행 목록 [{line 파일 줄번호, n 열 수, head 머리글 열 수, text 행 문구, screen, errs [정규식 오류], rx (screen, ref, 문구 정규식, 사유) 또는 None}]
    빈 칸은 전부. 정규식 오류 행은 rx = None(예외로 쓰지 않음).
    2026-11-29 VMO 20261129170152_SELF: 종전 ignores() 는 정규식 오류 행을 말없이 건너뛰고 열 수를 보지 않았음"""
    out = []
    if not os.path.exists(IGN):
        return out
    with open(IGN, encoding='utf-8-sig', newline='') as f:
        cr = csv.reader(f); head = next(cr, []); start = cr.line_num + 1
        for cells in cr:
            line, start = start, cr.line_num + 1
            if not cells:
                continue
            r = dict(zip(head, cells)); rx = []; errs = []
            for k in ('screen', 'ref', 'pattern'):
                try:
                    rx.append(re.compile(r.get(k) or '.*'))
                except re.error as e:
                    errs.append(f'{k} {e}')
            out.append({'line': line, 'n': len(cells), 'head': len(head), 'text': ','.join(cells), 'screen': r.get('screen', ''),
                        'errs': errs, 'rx': None if errs else (*rx, r.get('reason', ''))})
    return out


def ignored(ign, sid, ref, text, hits=None):
    """먼저 맞은 행의 사유. hits(Counter)를 주면 맞은 행을 앞뒤 상관없이 행 순번마다 셈"""
    why_ = ''
    for i, (s_, r_, p_, why) in enumerate(ign):
        if s_.fullmatch(sid) and r_.fullmatch(ref or '') and p_.search(text or ''):
            why_ = why_ or why or '예외'
            if hits is None:
                return why_
            hits[i] += 1
    return why_


def ignore_issues(rows, hits=None):
    """예외 행 자체 점검(L5) [(행, 사유, 설명)]. 열 수, 정규식, 일치 0건. hits = {줄번호: 일치 수}, None(일부 화면 스캔)이면 일치 0건은 내지 않음.
    열이 밀렸거나 정규식이 틀린 행은 패턴이 온전하지 않으므로 일치 0건을 더 내지 않음"""
    out = []
    for r in rows:
        if r['n'] != r['head']:
            out.append((r, '열 밀림', f"열 {r['n']}개(머리글 {r['head']}개)"))
        if r['errs']:
            out.append((r, '정규식 오류', ', '.join(r['errs'])))
        if hits is not None and r['n'] == r['head'] and not r['errs'] and not hits.get(r['line']):
            out.append((r, '일치 0건', '이번 스캔에서 맞은 칸·문장 없음'))
    return out


def base_name(p):
    """경로 → 확장자 뺀 파일 이름(lock_rules.csv file 칸과 같은 꼴)"""
    return os.path.splitext((p or '').replace('\\', '/').rsplit('/', 1)[-1])[0]


def src_map(sid, rows=None):
    """(method, line) 또는 (method, line, 파일 기본 이름) → 원문 파일(GSCM 기준 경로)"""
    m = {}
    for a in rd(os.path.join(SCR, sid, 'actions.csv')) if rows is None else rows:
        k = (a.get('method'), str(a.get('line'))); f = a.get('file', '')
        m.setdefault(k, f)
        m.setdefault(k + (base_name(f),), f)
    return m


def rule_src(sm, r):
    """lock_rules 행의 원문 파일. file 칸이 맞는 파일을 먼저 씀(2026-11-29 VMO 20261129094600_SELF: 같은 메서드:줄이 두 파일에 있으면
    첫 파일을 골라 1,415행 중 227행이 다른 파일을 안내했음). 없으면 종전 (method, line)"""
    k = (r.get('method'), str(r.get('line')))
    f = r.get('file') or ''
    return (sm.get(k + (f,)) if f else None) or sm.get(k, '')


SRC_FILES = ('actions.csv', 'files.csv', 'actions_entries.csv')  # L6 이 읽는 원문 사실


def lock_stmt(a):
    """actions.csv GRID_LOCK 행 → facts_lockrules.lock_id 와 같은 (파일 기본 이름, 줄, 컨트롤, 원문)"""
    tgt, val = a.get('target') or '', a.get('value') or ''
    ctl = tgt.split('.')[0]
    if re.fullmatch(r'\w*Utils?', ctl):  # facts_lockrules T683: SheetUtils.X(_siSop, …) 의 컨트롤 = 첫 인자
        m = re.match(r'\s*\(\s*(?:this\.)?(\w+)\s*,', val)
        ctl = m.group(1) if m else ctl
    return (base_name(a.get('file')), str(a.get('line')), ctl, tgt + val)


def lock_gap(acts, frows, rules, main, cur, dead, copy_drop):
    """L6 잠금 문장 대조(2026-11-30 VMO 20261130112712_SELF_2 · T688, T696, T753).
    acts = actions.csv 행 · frows = files.csv 행 · rules = lock_rules.csv 행 · main, cur = 본체, 현행 파일 집합 · dead = dead_methods() · copy_drop = facts_lockrules.copy_drop
    반환 {'miss': [GRID_LOCK 행], 'extra': [(규칙 행, 사유)], 'skip': Counter(사유)}.
    문장 식별은 lock_stmt 네 값. 원문이 길이 제한으로 잘린 행(…)은 잘린 데까지, 공백은 빼고 비교.
    대상 클래스는 facts_lockrules.main 과 같음: 동작 수가 가장 많은 본체 클래스 + 본체 파일의 다른 클래스('Popup' 제외).
    한계: 이름이 같은 파일이 두 폴더에 있으면 구분하지 못함(file 칸 = 기본 이름)"""
    nz = lambda s: re.sub(r'\s+', '', s or '')
    live = [a for a in acts if (not cur or a['file'] in cur) and (a['class'], a['method']) not in dead]
    cnt = collections.Counter(a['class'] for a in live if a['file'] in main)
    sid = (acts[0].get('screen_id') or '').upper() if acts else ''
    mc = max(cnt, key=cnt.get) if cnt else next((a['class'] for a in live if a['class'].upper().startswith(sid + '_') and 'Popup' not in a['class']), '')
    drop = copy_drop(live, mc, main, frows)[1]

    def why(a):
        if cur and a['file'] not in cur:
            return '현행 아닌 파일(legacy)'
        if (a['class'], a['method']) in dead:
            return '호출되지 않는 메서드'
        if a['class'] == mc:
            return '빌드 안 되는 사본' if a['file'] in drop else ''
        if 'Popup' in a['class']:
            return '팝업 클래스'
        return '' if a['file'] in main else '본체 아닌 파일(shared)'
    want, skip, skipped = [], collections.Counter(), {}
    for a in acts:
        if a.get('kind') != 'GRID_LOCK':
            continue
        w = why(a); k = lock_stmt(a); t = (k[:3], nz(k[3]))
        if w:
            skip[w] += 1; skipped.setdefault(t, w)
        else:
            want.append((a, t))
    have = {}  # (파일, 줄, 컨트롤) → [[규칙 행, 원문, 쓴 여부]]
    for r in rules:
        have.setdefault((r.get('file') or '', str(r.get('line')), r.get('control') or ''), []).append([r, nz(r.get('raw')), False])
    seen, miss = set(), []

    def take(a, t):
        key, raw = t
        for kk in (key, ('',) + key[1:]):  # file 칸이 빈 종전 행은 줄·컨트롤·원문으로
            xs = have.get(kk, [])
            hit = [x for x in xs if x[1] == raw] or ([x for x in xs if x[1].startswith(raw[:-1])] if raw.endswith('…') else [])
            free = [x for x in hit if not x[2]]
            if free:
                free[0][2] = True; return True
            if hit and t in seen:
                return True  # 한 줄에 같은 문장이 되풀이됨(merge_variant 가 1행으로 묶음)
        return False
    for a, t in sorted(want, key=lambda z: z[1][1].endswith('…')):  # 온전한 원문부터 맞춤
        if not take(a, t):
            miss.append(a)
        seen.add(t)
    extra = []
    for (f, ln, ctl), xs in have.items():
        for r, raw, used in xs:
            if not used:
                extra.append((r, skipped.get(((f, ln, ctl), raw)) or 'actions.csv 에 그 문장 없음'))
    miss.sort(key=lambda a: (a['file'], int(a.get('line') or 0)))
    return {'miss': miss, 'extra': extra, 'skip': skip}


def screen_gap(sid, rules=None):
    """화면 사실 파일로 lock_gap. actions.csv 나 files.csv 가 없으면 None(미측정). rules 를 주면 lock_rules.csv 대신 그 행"""
    sd = os.path.join(SCR, sid)
    acts, frows = rd(os.path.join(sd, 'actions.csv')), rd(os.path.join(sd, 'files.csv'))
    if not acts or not frows:
        return None
    from facts_lockrules import copy_drop, dead_methods, is_cur, is_main  # 제외 규칙은 생성기 것을 그대로 씀
    return lock_gap(acts, frows, rd(os.path.join(sd, 'lock_rules.csv')) if rules is None else rules,
                    {f['file'] for f in frows if is_main(f, sd) and f['file'].endswith('.cs') and not f['file'].endswith('.Designer.cs')},
                    {f['file'] for f in frows if is_cur(f)}, dead_methods(sid), copy_drop)


def fingerprint(ids):
    h = hashlib.sha1()
    for sid in ids:
        for fn in FILES + SRC_FILES:
            p = os.path.join(SCR, sid, fn)
            if os.path.exists(p):
                st = os.stat(p); h.update(f'{sid}/{fn}:{st.st_size}:{int(st.st_mtime)}'.encode())
    for p in (GEN, IGN, os.path.abspath(__file__)):  # 2026-11-29 VMO 20261129170151_SELF: 탐지기만 고쳐도 --if-changed 가 다시 돎(facts_scan.py 와 같음)
        if os.path.exists(p):
            h.update(open(p, 'rb').read())
    return h.hexdigest()


def collect(base=SCR, ids=None):
    """화면별 원시 수: {sid: {'unknown': n, 'raw_rules': n, 'raw_atoms': n, 'loop_approx': n, 'unresolved': n, 'cells': {key: state}}}"""
    res = {}
    for sid in ids or screens():
        d = {'unknown': 0, 'raw_rules': 0, 'raw_atoms': 0, 'loop_approx': 0, 'unresolved': 0, 'cells': {}, 'rows': {}}
        for fn in FILES[1:]:
            rows = rd(os.path.join(base, sid, fn))
            d['rows'][fn] = len(rows)
            for r in rows:
                k = (fn, r.get('sheet', ''), r.get('column', ''))
                d['cells'][k] = (r.get('new_row'), r.get('existing_row'), r.get('new_row_cond'), r.get('existing_cond'))
                d['unknown'] += 'UNKNOWN' in (r.get('new_row'), r.get('existing_row'))
        lr = rd(os.path.join(base, sid, 'lock_rules.csv'))
        d['rows']['lock_rules.csv'] = len(lr)
        for r in lr:
            n_ = len(raw_atoms(r.get('cond', '')))
            d['raw_atoms'] += n_; d['raw_rules'] += bool(n_)
            d['loop_approx'] += r.get('expand') == 'LOOP~'
            d['unresolved'] += r.get('expand') == 'UNRESOLVED'
        res[sid] = d
    return res


KEY_LEN = 64  # orch-sessionwork.js areaKey 가 진단 기록 키로 쓰는 길이


def split_keys(cls):
    """앞 64자가 같은 묶음 키만 '종류|문구 sha1 앞 8자|문구' 로 바꿈. 겹치지 않는 키는 그대로(진단 기록 유지).
    2026-11-29 VMO 20261129170151_SELF: 2쌍이 겹쳐 한쪽이 진단한 것으로 세어졌음"""
    same = collections.Counter(c['key'][:KEY_LEN] for c in cls)
    for c in cls:
        if same[c['key'][:KEY_LEN]] > 1:
            kind, text = c['key'].split('|', 1)
            c['key'] = f"{kind}|{hashlib.sha1(text.encode('utf-8')).hexdigest()[:8]}|{text}"
    return cls


def scan(top=0, ids=None):
    """top 0 = 전체 묶음(2026-11-29 VMO 20261129170151_SELF: 20개만 내면 21위 뒤 묶음이 진단에 오르지 않음)"""
    full = not ids; ids = ids or screens()
    irows = ignore_rows(); use = [r for r in irows if r['rx']]; ign = [r['rx'] for r in use]; hits = collections.Counter()
    cl = {}; ign_cnt = collections.Counter(); no_l6 = []

    def add(kind, name, sid, ref, src, n=1, sample=''):
        k = f'{kind}|{name[:80]}'
        c = cl.setdefault(k, {'key': k, 'kind': kind, 'what': name[:200], 'count': 0, 'screens': set(), 'refs': [], 'samples': []})
        c['count'] += n; c['screens'].add(sid)
        rf = f'{sid} {ref}'
        if rf not in c['refs'] and len(c['refs']) < 12:
            c['refs'].append(rf)
            if src:
                c['samples'].append({'screen': sid, 'ref': ref, 'file': 'GSCM/' + src.replace('\\', '/'), 'text': sample[:240]})
    for sid in ids:
        sm = src_map(sid)
        for fn in FILES[1:]:
            for r in rd(os.path.join(SCR, sid, fn)):
                for side, why_k in (('new_row', 'new_row_cond'), ('existing_row', 'existing_cond')):
                    if r.get(side) != 'UNKNOWN':
                        continue
                    why = (r.get(why_k) or '').strip() or '(사유 없음)'
                    mref = re.search(r'(\w+):(\d+)', why); ref = f'{mref.group(1)}:{mref.group(2)}' if mref else side
                    name = f"{sid} {side} {norm(why)[:70]}"
                    w = ignored(ign, sid, ref, f"{why} [{r.get('column', '')}]", hits)  # 문구 끝 칸 이름 = 예외를 칸 단위로(VMO 20261130181534_SELF_2)
                    if w:
                        ign_cnt[w[:60]] += 1; continue
                    add('L1', name, sid, ref, sm.get((mref.group(1), mref.group(2))) if mref else '', 1, f"{r.get('sheet', '')}.{r.get('column', '')} {why}")
        for r in rd(os.path.join(SCR, sid, 'lock_rules.csv')):
            ref = f"{r.get('method')}:{r.get('line')}"; src = rule_src(sm, r)
            bad = []
            for a in raw_atoms(r.get('cond', ''), bad):
                if a == '루프 칸 범위 근사':
                    continue  # L3 이 센다
                w = ignored(ign, sid, ref, a, hits)
                if w:
                    ign_cnt[w[:60]] += 1; continue
                add('L2', norm(a), sid, ref, src, 1, r.get('raw', ''))
            for a in bad:
                add('L5', f'짝 안 맞는 RAW 원자 {sid} {ref} {norm(a)}', sid, ref, src, 1, r.get('cond', ''))
            if r.get('expand') == 'LOOP~':
                w = ignored(ign, sid, ref, 'LOOP~ ' + r.get('raw', ''), hits)
                if w:
                    ign_cnt[w[:60]] += 1
                else:
                    add('L3', f"{sid} {r.get('method')} 근사 칸 범위", sid, ref, src, 1, r.get('raw', ''))
            if r.get('expand') == 'UNRESOLVED':
                w = ignored(ign, sid, ref, 'UNRESOLVED ' + r.get('raw', ''), hits)
                if w:
                    ign_cnt[w[:60]] += 1
                else:
                    add('L4', f"{sid} {ref} {norm(r.get('raw', ''))[:60]}", sid, ref, src, 1, r.get('raw', ''))
        gap = screen_gap(sid)
        if gap is None:
            no_l6.append(sid); continue
        for w, n in gap['skip'].items():
            ign_cnt[f'L6 {w}'] += n
        for a in gap['miss']:
            _, ln, _, raw = lock_stmt(a); ref = f"{a['method']}:{ln}"
            w = ignored(ign, sid, ref, '빠짐 ' + raw, hits)
            if w:
                ign_cnt[w[:60]] += 1; continue
            add('L6', f"{sid} 규칙에 빠짐 {base_name(a['file'])}", sid, ref, a['file'], 1, raw)
        for r, why in gap['extra']:
            ref = f"{r.get('method')}:{r.get('line')}"
            w = ignored(ign, sid, ref, '남음 ' + (r.get('raw') or ''), hits)
            if w:
                ign_cnt[w[:60]] += 1; continue
            add('L6', f"{sid} 규칙에만 있음 {r.get('file')} {why}", sid, ref, rule_src(sm, r), 1, r.get('raw') or '')
    for r, why, desc in ignore_issues(irows, {use[i]['line']: n for i, n in hits.items()} if full else None):
        k = f"L5|예외 {r['line']} {why}"; rf = f"{os.path.basename(IGN)}:{r['line']}"
        cl[k] = {'key': k, 'kind': 'L5', 'what': f"예외 {r['line']}행 {why} {desc}"[:200], 'count': 1, 'screens': set(), 'refs': [rf],
                 'samples': [{'screen': r['screen'], 'ref': rf, 'file': 'tools/Harness/rules/' + os.path.basename(IGN), 'text': r['text'][:240]}]}
    cls = split_keys(sorted(cl.values(), key=lambda c: (-c['count'], c['key'])))
    tot = collections.Counter({'L5': 0, 'L6': 0})
    for c in cls:
        tot[c['kind']] += c['count']
    for c in cls:
        c['screens'] = sorted(c['screens'])
    return {'at': now(), 'screens': len(ids), 'fingerprint': fingerprint(ids), 'totals': dict(tot), 'clusters': cls[:top] if top > 0 else cls,'cluster_count': len(cls),
            'ignored': dict(ign_cnt), 'l6_unmeasured': no_l6, 'tool': 'tools/Harness/verify/lockfacts_scan.py'}


def compare(before, after):
    ch = collections.Counter(); trans = collections.Counter(); rowdiff = []; ex = []
    for sid in sorted(set(before) | set(after)):
        b = before.get(sid, {'cells': {}, 'rows': {}}); a = after.get(sid, {'cells': {}, 'rows': {}})
        for fn in set(b['rows']) | set(a['rows']):
            if b['rows'].get(fn) != a['rows'].get(fn):
                rowdiff.append(f"{sid} {fn} {b['rows'].get(fn)} → {a['rows'].get(fn)}")
        for k in set(b['cells']) & set(a['cells']):
            if b['cells'][k] != a['cells'][k]:
                ch[sid] += 1; trans[f"{b['cells'][k][0]}/{b['cells'][k][1]} → {a['cells'][k][0]}/{a['cells'][k][1]}"] += 1
                if len(ex) < 8:
                    ex.append(f"{sid} {k[1]}.{k[2]}: {str(b['cells'][k][3])[:100]} → {str(a['cells'][k][3])[:100]}")
    s = lambda d, f: sum(x[f] for x in d.values())
    return {'changed_cells': sum(ch.values()), 'changed_by_screen': dict(ch), 'transitions': dict(trans.most_common(10)), 'row_diff': rowdiff, 'examples': ex,
            **{f'{f}_before': s(before, f) for f in ('unknown', 'raw_rules', 'raw_atoms', 'loop_approx', 'unresolved')},
            **{f'{f}_after': s(after, f) for f in ('unknown', 'raw_rules', 'raw_atoms', 'loop_approx', 'unresolved')}}


def regen_compare(ids=None):
    ids = ids or screens()
    snap = os.path.join(SNAP_DIR, datetime.datetime.now().strftime('%Y%m%d_%H%M%S'))
    for sid in ids:
        os.makedirs(os.path.join(snap, sid), exist_ok=True)
        for fn in FILES:
            p = os.path.join(SCR, sid, fn)
            if os.path.exists(p):
                shutil.copy2(p, os.path.join(snap, sid, fn))
    before = collect(snap, ids)
    fails = []
    for sid in ids:
        r = subprocess.run([sys.executable, GEN, sid], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')
        if r.returncode != 0:
            fails.append(f'{sid} exit {r.returncode}: {(r.stderr or r.stdout).strip()[-200:]}')
    after = collect(SCR, ids)
    out = {'at': now(), 'screens': len(ids), 'snapshot': os.path.relpath(snap, ROOT).replace('\\', '/'), 'fail': fails, **compare(before, after)}
    # 오래된 사진은 최근 10개만 남긴다
    olds = sorted(glob.glob(os.path.join(SNAP_DIR, '*')))[:-10]
    for o in olds:
        shutil.rmtree(o, ignore_errors=True)
    return out


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    chk('RAW 원자 추출', raw_atoms('COL(X)=="Y" && RAW(a == 1) && !(RAW(b > 2))') == ['a == 1', 'b > 2'])
    # 2026-11-28 잘림 사례(DMF0049 EditButton:435 · DMF0003 spdMain_ClipboardPasted · DMF0003 기간 칸 비교 실원장 문구)
    c49 = 'RAW(clbPlanResult.SelectedItem.ToString() == "Plan") && DIV!="40" && RAW(siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString() != sEditMeasure)'
    chk('RAW 원자 안 괄호 = 짝 맞는 괄호까지(종전은 MEASURE 에서 잘림)',
        raw_atoms(c49) == ['clbPlanResult.SelectedItem.ToString() == "Plan"', 'siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE)).ToString() != sEditMeasure']
        and RX_RAW.findall(c49)[1] == 'siMain.GetValue(iRow, siMain.GetColumnIndex(DefColumns.MEASURE')
    c03 = 'SELF~"^D_" && RAW(int.Parse(sYYYYMMDD) > int.Parse(siMain.GetColumnTag(iCol).Replace("D_", ""))) && DIV=="40"'
    chk('RAW 원자 끝 괄호 3겹', raw_atoms(c03) == ['int.Parse(sYYYYMMDD) > int.Parse(siMain.GetColumnTag(iCol).Replace("D_", ""))'])
    cq = 'RAW(dtAsSalesSite.Select("Name = \'" + (x) + "\' (") .Length > 0) && !(RAW(?))'
    chk('문자열 안 괄호는 세지 않음 · RAW(?) 유지', raw_atoms(cq) == ['dtAsSalesSite.Select("Name = \'" + (x) + "\' (") .Length > 0', '?'])
    chk('짝 안 맞는 원자 = 종전 정규식 결과 · 이름 일부 RAW 무시', raw_atoms('RAW(a(b) && c') == ['a(b'] and raw_atoms('xRAW(a) && RAW(b)') == ['b'])
    chk('숫자 정규화', norm('ds.Tables[0].Rows.Count > 0') == 'ds.Tables[N].Rows.Count > N')
    ign = [(re.compile('DMF0042'), re.compile('.*'), re.compile('valid_YN'), '조회 값')]
    chk('예외 일치', ignored(ign, 'DMF0042', 'EditButton:595', 'valid_YN == "Y"') == '조회 값')
    chk('예외 화면 다름', ignored(ign, 'DMF0003', 'EditButton:595', 'valid_YN == "Y"') == '')
    b = {'S': {'cells': {('e', '', 'A'): ('Y', 'UNKNOWN', '', 'x')}, 'rows': {'e': 1}, 'unknown': 1, 'raw_rules': 1, 'raw_atoms': 1, 'loop_approx': 0, 'unresolved': 1}}
    a = {'S': {'cells': {('e', '', 'A'): ('Y', 'N', '', 'y')}, 'rows': {'e': 1}, 'unknown': 0, 'raw_rules': 1, 'raw_atoms': 1, 'loop_approx': 0, 'unresolved': 0}}
    c = compare(b, a)
    chk('비교 바뀐 칸 1 · UNKNOWN 1 → 0 · 행 차이 없음', c['changed_cells'] == 1 and c['unknown_before'] == 1 and c['unknown_after'] == 0 and not c['row_diff'])
    sm = src_map('', [{'method': 'EditButton', 'line': '1201', 'file': 'Plan\\A_1\\A_1.cs'}, {'method': 'EditButton', 'line': '1201', 'file': 'Plan\\A\\A.cs'}])
    rs = lambda f: rule_src(sm, {'method': 'EditButton', 'line': '1201', 'file': f})
    chk('같은 메서드:줄이 두 파일에 있으면 file 칸 쪽', rs('A') == 'Plan\\A\\A.cs' and rs('A_1') == 'Plan\\A_1\\A_1.cs')
    chk('file 칸이 비었거나 없는 파일 = 종전 첫 파일 · 모르는 줄 = 빈 값', rs('') == rs('B') == sm[('EditButton', '1201')] == 'Plan\\A_1\\A_1.cs' and rule_src(sm, {'method': 'X', 'line': '1', 'file': 'A'}) == '')
    # 2026-11-29 VMO 20261129170151_SELF: 전체 묶음 출력 · 겹친 키 구분 · 지문에 탐지기 파일(임시 폴더에서 scan·fingerprint 를 돌림)
    import tempfile
    g = globals(); keep = {k: g[k] for k in ('SCR', 'IGN', '__file__')}
    with tempfile.TemporaryDirectory() as td:
        try:
            g['SCR'] = os.path.join(td, 'screens'); g['IGN'] = os.path.join(td, 'ign.csv'); g['__file__'] = os.path.join(td, 'tool.py')
            os.makedirs(os.path.join(g['SCR'], 'T1'))
            long_ = 'int.Parse(sYYYYMMDD) > int.Parse(siMain.GetColumnTag(iCol).Replace('
            conds = [f'RAW(v{chr(97 + i // 26)}{chr(97 + i % 26)} == x)' for i in range(28)] + [f'RAW({long_}"D_")))', f'RAW({long_}"W_")))']
            with open(os.path.join(g['SCR'], 'T1', 'lock_rules.csv'), 'w', encoding='utf-8', newline='') as f:
                w = csv.writer(f); w.writerow(['method', 'line', 'file', 'cond', 'expand', 'raw'])
                for i, c_ in enumerate(conds):
                    w.writerow(['EditButton', i + 1, 'A', c_, '', ''])
            with open(g['__file__'], 'w', encoding='utf-8') as f:
                f.write('# 1')
            r0, r5, rd_ = scan(0, ['T1']), scan(5, ['T1']), scan(ids=['T1'])
            chk('top 0(기본) = 전체 묶음 30 · top 5 = 5', len(r0['clusters']) == len(rd_['clusters']) == r0['cluster_count'] == 30 and len(r5['clusters']) == 5 and r5['cluster_count'] == 30)
            ks = [c['key'] for c in r0['clusters']]; lk = [k for k in ks if long_[:20] in k]
            chk('앞 64자가 겹친 키 2개가 서로 다름 · 전체 고유', len(lk) == 2 and len({k[:KEY_LEN] for k in ks}) == 30
                and all(re.fullmatch(r'L2\|[0-9a-f]{8}\|int\.Parse.*', k) for k in lk))
            chk('겹치지 않는 키는 그대로', sorted(k for k in ks if k not in lk) == sorted(f'L2|{c_[4:-1]}' for c_ in conds[:28]))
            with open(g['__file__'], 'w', encoding='utf-8') as f:
                f.write('# 2')
            chk('탐지기 파일만 바뀌어도 지문이 달라짐', fingerprint(['T1']) != r0['fingerprint'] == rd_['fingerprint'])
            # 2026-11-29 VMO 20261129170152_SELF: 예외 행 자체 점검 L5(머리글 = 실원장 6열)
            head = 'screen,ref,pattern,reason,decided_at,by\n'
            # 11-28 21:52:55 세션 28b90713 이 넣은 행(쉼표가 든 패턴에 따옴표 없음 = 7열) · 21:53:09 에 따옴표를 넣은 행
            p49 = r'!=\s*sEditMeasure|^siMain\.GetValue\(iRow\s*,\s*siMain\.GetColumnIndex\(DefColumns\.MEASURE$'
            q49 = r'DMF0049,EditButton:\d+|InsertRow:\d+,{},"허용 측정 sEditMeasure = 공통 조회 DM_LOOKUP_DIV DM_SR_ETC_CURRENCY 결과 첫 행 값(DMF0049_Sales_ETC_Reports.cs:350~355, 951~956) · 다른 표 값 · 평가 재료 없음",2026-11-28 21:52,VMO 원문 확인' + '\n'

            def l5(body, ids_=None):
                with open(g['IGN'], 'w', encoding='utf-8', newline='') as f_:
                    f_.write(head + body)
                r_ = scan(0, ids_)
                return [c for c in r_['clusters'] if c['kind'] == 'L5'], r_
            okrow = 'T1,EditButton:\\d+,vaa == x,사유,2026-11-29,시험\n'
            x, r_ = l5(okrow)
            chk('정상 행(일치 1건) = L5 없음', x == [] and r_['totals']['L5'] == 0 and sum(r_['ignored'].values()) == 1)
            x, _ = l5(okrow + 'T1,.*,vab == x,사유,넘침,2026-11-29,시험\n')
            chk('열 7개 행 = 열 밀림 1건(줄번호 · refs · 정상 행은 안 나옴)', [(c['key'], c['refs'], c['count']) for c in x] == [('L5|예외 3 열 밀림', ['ign.csv:3'], 1)] and '열 7개(머리글 6개)' in x[0]['what'])
            x, _ = l5('T1,.*,vab == x,사유\n')
            chk('열 4개 행도 열 밀림 1건', [c['key'] for c in x] == ['L5|예외 2 열 밀림'])
            x, r_ = l5(okrow + 'T1,.*,(vab,사유,2026-11-29,시험\nT1,[,vab,사유,2026-11-29,시험\n')
            chk('정규식 오류 행 = 행마다 1건 · 오류 칸 이름 · 일치 0건은 따로 안 냄', sorted(c['key'] for c in x) == ['L5|예외 3 정규식 오류', 'L5|예외 4 정규식 오류']
                and any('pattern ' in c['what'] for c in x) and any('ref ' in c['what'] for c in x) and sum(r_['ignored'].values()) == 1)
            x, _ = l5(okrow + 'T9,.*,vaa,사유,2026-11-29,시험\n')
            chk('일치 0건 행 1건', [c['key'] for c in x] == ['L5|예외 3 일치 0건'])
            chk('일부 화면(--ids) 스캔은 일치 0건을 안 냄 · 열 밀림은 냄', l5(okrow + 'T9,.*,vaa,사유,2026-11-29,시험\n', ['T1'])[0] == []
                and len(l5('T1,.*,vab == x,사유,넘침,2026-11-29,시험\n', ['T1'])[0]) == 1)
            x, r_ = l5(okrow + 'T1,.*,vaa,뒤 행,2026-11-29,시험\n')
            chk('앞 행이 먼저 잡아도 뒤 행 일치로 셈 · 예외 수는 앞 행 1건', x == [] and r_['ignored'] == {'사유': 1})
            x, _ = l5(q49.format(p49))
            chk('11-28 21:52:55 따옴표 없는 DMF0049 행 = 열 밀림 1건', [c['key'] for c in x] == ['L5|예외 2 열 밀림'] and '열 7개' in x[0]['what'])
            x, _ = l5(q49.format('"' + p49 + '"'), ['T1'])
            chk('따옴표를 넣은 DMF0049 행 = 열 밀림 없음', x == [])
            x, _ = l5('"T1",.*,"vaa\nvab",사유,2026-11-29,시험\n\nT9,.*,z,사유,2026-11-29,시험\n')
            chk('여러 줄 칸·빈 줄 뒤에도 파일 줄번호', sorted(c['key'] for c in x) == ['L5|예외 2 일치 0건', 'L5|예외 5 일치 0건'])
            os.remove(g['IGN'])
            with open(os.path.join(g['SCR'], 'T1', 'lock_rules.csv'), 'a', encoding='utf-8', newline='') as f:
                csv.writer(f).writerows([['InsertRow', 99, 'A', 'RAW(a(b) && c', '', ''], ['InsertRow', 100, 'A', 'RAW(a(b', '', '']])
            r_ = scan(0); x = sorted((c['refs'][0], c['what']) for c in r_['clusters'] if c['kind'] == 'L5')
            chk('짝 안 맞는 원자 = L5(종전 정규식으로 읽은 것 · 못 읽은 것) · 짝 맞는 30원자는 안 나옴', [a_ for a_, _ in x] == ['T1 InsertRow:100', 'T1 InsertRow:99'] and all(w_.endswith('a(b') for _, w_ in x)
                and r_['totals']['L2'] == 31)
            # 2026-12-01 VMO 20261130181534_SELF_2: L1 예외를 칸 이름으로(표본 칸 2개, 같은 사유)
            os.makedirs(os.path.join(g['SCR'], 'T2'))
            with open(os.path.join(g['SCR'], 'T2', 'edit_expect.csv'), 'w', encoding='utf-8', newline='') as f:
                csv.writer(f).writerows([['sheet', 'column', 'new_row', 'existing_row', 'new_row_cond', 'existing_cond']]
                                        + [['', c_, 'UNKNOWN', 'Y', '메타 칸 순서에 없는 칸(미확인)', ''] for c_ in ('KWH_CELL', 'KWH_CELL_X')])

            def l1(pat):
                with open(g['IGN'], 'w', encoding='utf-8', newline='') as f_:
                    f_.write(head + f'T2,new_row|existing_row,{pat},사유,2026-12-01,시험\n')
                r_ = scan(0, ['T2'])
                return r_['totals'].get('L1', 0), sum(r_['ignored'].values())
            chk('칸 이름으로 예외를 건다(이름이 앞부분만 같은 칸은 남음)', l1(r'메타 칸 순서에 없는 칸.*\[(?:KWH_CELL)\]') == (1, 1))
            chk('칸 이름이 다르면 안 걸린다', l1(r'메타 칸 순서에 없는 칸.*\[(?:KWH_PACK)\]') == (2, 0))
        finally:
            g.update(keep)
    # 2026-11-30 VMO 20261130112712_SELF_2: L6
    from facts_lockrules import copy_drop as cd_
    M, M2, CP, PP = 'F\\A.cs', 'F\\A_1.cs', 'P\\A - 복사본.cs', 'P\\A_Pop.cs'
    act = lambda f, c_, ln, v, m='EditButton', t='siMain.LockColumn': {'screen_id': 'A', 'file': f, 'class': c_, 'method': m, 'line': str(ln), 'kind': 'GRID_LOCK', 'target': t, 'value': v}
    rule = lambda f, ln, raw, ctl='siMain': {'file': f, 'line': str(ln), 'control': ctl, 'raw': raw, 'method': 'EditButton'}
    ac = [act(M, 'A', 10, '(0, 1, true)'), act(M, 'A', 11, '(2, 2, true)'), act(M2, 'A_1', 10, '(0, 1, true)'), act(M, 'A', 12, '(3, 3, true)', m='Old'),
          act(CP, 'A', 10, '(0, 1, true)'), act(PP, 'APopup', 5, '(0, 1, true)'), act(M, 'A', 13, '(siMain.GetColumnIndex(DefColumns.MEA…'),
          act(M, 'A', 14, '(_siSop, true)', t='SheetUtils.SetLockAllRows')]
    fr = [{'file': M, 'variant': 'current', 'project': 'p'}, {'file': M2, 'variant': 'current', 'project': 'p'}, {'file': CP, 'variant': 'shared', 'project': 'p'}, {'file': PP, 'variant': 'shared', 'project': 'p'}]
    full_r = [rule('A', 10, 'siMain.LockColumn(0, 1, true)'), rule('A', 11, 'siMain.LockColumn(2, 2, true)'), rule('A_1', 10, 'siMain.LockColumn(0, 1, true)'),
              rule('A', 13, 'siMain.LockColumn(siMain.GetColumnIndex(DefColumns.MEASURE), 3, true)'), rule('A', 14, 'SheetUtils.SetLockAllRows(_siSop, true)', '_siSop')]
    gap = lambda rs_: lock_gap(ac, fr, rs_, {M, M2}, {M, M2, CP, PP}, {('A', 'Old'): '참조 없음'}, lambda a_, c_, m_, f_: cd_(a_, c_, m_, f_, lambda p_, fn_: False if fn_ == CP else True))
    at_ = lambda g_: [(base_name(x['file']), x['line']) for x in g_['miss']]
    g0 = gap(full_r)
    chk('L6 전부 있으면 빠짐 0 · 남음 0(잘린 원문, SheetUtils 컨트롤 포함)', not g0['miss'] and not g0['extra'])
    chk('L6 호출되지 않는 메서드 1 · 빌드 안 되는 사본 1 · 팝업 클래스 1 은 제외로 셈', g0['skip'] == {'호출되지 않는 메서드': 1, '빌드 안 되는 사본': 1, '팝업 클래스': 1})
    chk('L6 빠짐 1(같은 줄 번호의 다른 본체 파일 · T753)', at_(gap([r for r in full_r if r['file'] != 'A_1'])) == [('A_1', '10')])
    g1 = gap(full_r + [rule('A', 99, 'siMain.LockColumn(9, 9, true)')])
    chk('L6 남음 1(actions.csv 에 없는 문장)', not g1['miss'] and [(r['line'], w_) for r, w_ in g1['extra']] == [('99', 'actions.csv 에 그 문장 없음')])
    chk('L6 남음 = 사본 문장이 규칙에 섞임(T696) · 같은 행 2번도 남음', [w_ for _, w_ in gap(full_r + [rule('A - 복사본', 10, 'siMain.LockColumn(0, 1, true)')])['extra']] == ['빌드 안 되는 사본']
        and len(gap(full_r + full_r[:1])['extra']) == 1)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    a = sys.argv
    # 2026-11-29: 모르는 옵션(--help 등)이면 사용법만 찍고 끝냄. 종전엔 스캔이 돌아 기본 결과 파일을 덮어씀(11-27 13:12, 11-29 06:44 사고)
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--regen-compare', '--ids', '--out', '--top', '--if-changed')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    ids = [x.strip().upper() for x in a[a.index('--ids') + 1].split(',') if x.strip()] if '--ids' in a else None
    if '--regen-compare' in a:
        r = regen_compare(ids)
        out = a[a.index('--out') + 1] if '--out' in a else os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'lockfacts_regen.json')
        os.makedirs(os.path.dirname(out), exist_ok=True)
        write_json(out, r, indent=1)
        print(f"[lockfacts_regen] {r['screens']}화면 · 실패 {len(r['fail'])} · 행 수 차이 {len(r['row_diff'])} · 바뀐 칸 {r['changed_cells']} {r['changed_by_screen']} · "
              f"UNKNOWN {r['unknown_before']} → {r['unknown_after']} · RAW 규칙 {r['raw_rules_before']} → {r['raw_rules_after']} · RAW 원자 {r['raw_atoms_before']} → {r['raw_atoms_after']} · "
              f"근사 범위 {r['loop_approx_before']} → {r['loop_approx_after']} · 칸 미해석 {r['unresolved_before']} → {r['unresolved_after']} → {os.path.relpath(out, ROOT)}")
        for x in r['fail'] + r['row_diff']:
            print('  !', x)
        for k, v in r['transitions'].items():
            print(f'   {v} {k}')
        for e in r['examples']:
            print('   예', e)
        return 1 if (r['fail'] or r['row_diff']) else 0
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF
    top = int(a[a.index('--top') + 1]) if '--top' in a else 0
    if '--if-changed' in a and os.path.exists(out) and not ids:
        try:
            prev = json.load(open(out, encoding='utf-8'))
            if prev.get('fingerprint') == fingerprint(screens()):
                print(f"[lockfacts_scan] 잠금 사실 변화 없음 · 지난 결과 유지({prev.get('at')})"); return 0
        except (OSError, ValueError):
            pass
    r = scan(top, ids)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write_json(out, r, indent=1)
    print(f"[lockfacts_scan] {r['screens']}화면 · " + ' · '.join(f'{k} {v}' for k, v in sorted(r['totals'].items())) + f" · 묶음 {r['cluster_count']}개 · 예외 {sum(n for k, n in r['ignored'].items() if not k.startswith('L6 '))}"
          f" · L6 제외 {sum(n for k, n in r['ignored'].items() if k.startswith('L6 '))}" + (f" · L6 미측정 {','.join(r['l6_unmeasured'])}" if r['l6_unmeasured'] else '') + f" → {os.path.relpath(out, ROOT)}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
