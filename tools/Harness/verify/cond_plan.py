# -*- coding: utf-8 -*-
"""조회조건 계획 생성기 — 사전 데이터 분석으로 시험에 쓸 조회조건과 시나리오를 만든다(2026-12-02 개선안 20261202070651_SELF).

  python tools/Harness/verify/cond_plan.py <ID> [--force] [--budget 180] [--call-sec 30]
  python tools/Harness/verify/cond_plan.py --selftest

대상   proc_meta.csv(menu_id, btn=SEARCH)의 시트별 조회 PROC. 이름에 SAVE·INS·UPD·DEL 낱말이 있으면 실행하지 않는다.
후보   dyn_facts.json combos → combo_runtime.json(search·combos) → asisfacts combo_values.json → sqllog_calls.json 기록 값.
       화면 칸 라벨 = tobefacts controls.csv(FormItem label → value=…인자) · combo_runtime.json search.
순서   base(기록 호출 최다 조건) → rec(다른 기록 조건) → one(조건 1칸씩 변경) → div(기본이 0행이면 행 나온 조건에서 Division 변경)
       → key(나온 행의 키 값으로 좁힘 · 여러 값 선택 칸은 2·3개 묶음).
상한   호출 30초 · 화면 180초. 못 잰 조건은 rows=null, note='미측정: …' 으로 남긴다.
안전   접속마다 ALTER SESSION DISABLE COMMIT IN PROCEDURE, 호출마다 rollback. 쓰기·DDL 문장 없음.
팝업   AS-IS 팝업 호출 사실(Doc/verify/_parallel/E02/facts/<AS-IS ID>.json)의 팝업 조회 SP(FindData·Search 메서드, 이름에 POPUP)를
       sp_pair.csv → proc_meta.csv SEARCH 행(이 화면 먼저)으로 TO-BE PROC 에 잇고, 그 시트 이름으로 sheets[팝업 조회 시트].by_cond 에 남긴다(2026-12-03 20261202091931_SELF).
       화면 칸 라벨 = 팝업 조건 칸(conds) 라벨. 짝이 없으면 skipped 에 사유를 적는다.
재사용 PKG LAST_DDL_TIME 과 콤보 원천, 팝업 대상이 같고 24시간 안이면 DB 호출 없이 끝낸다(--force = 다시 잼).
출력   Doc/verify/<ID>/cond_plan.json · cond_plan.md
"""
import csv, datetime, hashlib, itertools, json, os, re, sys, time
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
P = lambda *a: os.path.join(ROOT, *a)  # noqa: E731
sys.path.insert(0, HERE); sys.path.insert(0, P('tools', 'DbConn'))
import dbconn, golden  # noqa: E402
import sheet_data_cond as sdc  # noqa: E402

_SCR_IDX = {}


def indexed_screen_dir(mid, base=None):
    """Doc/tobefacts/screens/<mid> 경로. 폴더가 있는데 screens/_index.csv screen_dir 에 없으면 '' 반환과 '인덱스에 없음' 경고.
    메뉴ID가 바뀐 뒤 남은 옛 폴더를 지금 사실로 읽지 않음(2026-12-03 SCP0015). 인덱스 파일이 없으면 거르지 않음"""
    base = base or P('Doc', 'tobefacts', 'screens')
    d = os.path.join(base, mid) if mid else ''
    if not d or not os.path.isdir(d): return d
    if base not in _SCR_IDX:
        try:
            with open(os.path.join(base, '_index.csv'), encoding='utf-8-sig') as f:
                _SCR_IDX[base] = {r['screen_dir'].replace('\\', '/').split('/', 1)[-1] for r in csv.DictReader(f) if r.get('screen_dir')}
        except OSError: _SCR_IDX[base] = None
    idx = _SCR_IDX[base]
    if idx is None or mid in idx: return d
    print(f'[경고] {mid} 인덱스에 없음: tobefacts 화면 폴더가 screens/_index.csv 에 없어 읽지 않음({d})', file=sys.stderr)
    return ''

VER = 2                # 출력 형식·측정 순서가 바뀌면 올린다(옛 결과 재사용 안 함) · 2 = 팝업 조회 시트 추가
CAP = 1000             # 행을 여기까지만 센다(넘으면 capped)
KEYROWS = 200          # 키 값을 남기는 행 수
NARROW_VALUES = 5      # 키 칸마다 좁혀 볼 값 수
REC_SETS = 8           # 기록 조건 수
REUSE_HOURS = 24
STOP_SAME = 3          # 같은 오류·시간 초과가 이어지면 그 PROC 의 나머지를 미측정으로 남기는 횟수
WRITE_WORDS = {'SAVE', 'INS', 'INSERT', 'UPD', 'UPDATE', 'DEL', 'DELETE', 'MERGE'}
NOT_COND = re.compile(r'^(debugmode|userid|sesuserid|seslangcd|language|langcd|timezone|sheetname|programid|menuid|mnuid)$')
DATE_ARG = re.compile(r'(yyyymmdd|yyyymm|date|period|week|month|day)')


# ── 순수 함수 ────────────────────────────────────────────────────────────────
def now(): return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def is_write_name(proc):
    """조회 PROC 자리에 있어도 실행하지 않을 이름 — 밑줄로 나눈 낱말 기준(DELIVERY·INSPECTION 은 걸리지 않음)"""
    ws = str(proc or '').upper().split('.')[-1].split('_')
    return any(w in WRITE_WORDS or w.startswith('SAVE') for w in ws)


def stem(k):
    """조건 이름 비교용 — 인자·라벨·콤보ID·컨트롤명을 같은 꼴로(divisionId = Div = Division* = MyDivision = clbDivision)"""
    s = re.sub(r'^(clb|cbo|cmb|chk|txt|lku)(?=[A-Z])', '', str(k).strip())
    s = re.sub(r'^My(?=[A-Z])', '', s)
    s = re.sub(r'By[A-Z][A-Za-z]*$', '', s)
    s = sdc.canon(s)
    if s in ('div', 'mydivision'): return 'division'
    s = re.sub(r'(id|code|cd|yn)$', '', s) or s
    return s.replace('transport', 'trans')


def combo_stem(key, mid):
    """dyn_facts combos 키(JSON 본문) → (조건 이름, 본문)"""
    try: body = json.loads(key)
    except ValueError: return '', {}
    cid = str(body.get('comboId') or '')
    if cid == 'LookupCommon': return stem(str(body.get('lookupType') or '').strip("'")), body
    cid = re.sub(r'^SCM\d+_GET_', '', cid)
    cid = re.sub(r'_(' + re.escape(mid) + r'|SCP|SSP|DM|DMF|FP)$', '', cid)
    return stem(cid), body


def label_map(rows):
    """controls.csv 행 → {인자: 라벨} — FormItem label 다음 컨트롤의 value=…인자"""
    out, lab = {}, ''
    for r in rows:
        pr = r.get('props') or ''
        m = re.search(r"label=(?:t\([^,]*,\s*'_?([^']+)'\)|'([^']+)'|\"([^\"]+)\")", pr)
        if r.get('component') == 'FormItem': lab = next((g for g in m.groups() if g), '') if m else ''
        v = re.search(r'\bvalue=[\w?.]*?(\w+)\s*(?:\||$|\?\?)', pr)
        if v and lab and r.get('component') != 'FormItem':
            out.setdefault(v.group(1), lab); lab = ''
    return out


def label_of(arg, rt_labels, ctl):
    """인자의 화면 칸 라벨 — 화면 실측(combo_runtime search) 이름 우선, 없으면 controls.csv"""
    c = next((v for k, v in ctl.items() if sdc.canon(k) == sdc.canon(arg)), '')
    names = [stem(x) for x in (c, arg) if x]
    for l in rt_labels:
        if stem(l.rstrip('* ')) in names: return l.rstrip('* ')
    return c


def opt_codes(opts, rows_by_text):
    """화면 글 목록 → [(코드, 글)] · 콤보 응답에서 같은 글을 찾지 못한 글은 뺀다"""
    out = []
    for o in opts or []:
        if re.fullmatch(r'(?i)(select\s+)?all|select', o.strip()): continue
        if o in rows_by_text: out.append((rows_by_text[o], o))
    return out


def candidates(arg, mid, dyn, rt, asis, rec_vals, div, ctl):
    """인자의 후보 → (원천, [(코드, 글)], 여러 값 선택 여부)"""
    s = stem(arg); rts = rt.get('search') or {}
    lab = label_of(arg, [k for k, v in rts.items() if not (v or {}).get('modal')], ctl)
    ent = next((v for k, v in rts.items() if lab and k.rstrip('* ') == lab and not (v or {}).get('modal')), None)
    multi = bool((ent or {}).get('multi'))
    pool = dict(dyn)
    for c in rt.get('combos') or []: pool.setdefault(c.get('body') or '', c.get('rows') or [])
    yn = bool(re.search(r'(yn|flag)$', sdc.canon(arg))) or s in ('valid', 'active')
    hits = []
    for key, rows in pool.items():
        cs, body = combo_stem(key, mid)
        if not rows or not (cs and cs == s or yn and cs == 'yesorno'): continue
        d = str(body.get('divisionId') or '').strip("'")
        hits.append((0 if d and d == div else 1 if not d else 2, rows))
    if hits:
        shown = {o for o in (ent or {}).get('opts') or []}  # 화면에 뜬 글이 있으면 그 글과 겹치는 콤보를 쓰고, 화면에 없는 값(같은 이름 다른 콤보)은 뺀다
        n_shown = lambda rows: sum(str(r.get('v')) in shown for r in rows)  # noqa: E731
        rows = min(hits, key=lambda h: (-n_shown(h[1]), h[0], -len(h[1])))[1]
        if n_shown(rows): rows = [r for r in rows if str(r.get('v')) in shown]
        return 'dyn_facts.json combos', [(str(r.get('c')), str(r.get('v'))) for r in rows if r.get('c') not in (None, '', 'ALL')], multi
    if ent:
        tx = {str(r.get('v')): str(r.get('c')) for rows in pool.values() for r in rows}
        oc = opt_codes(ent.get('opts'), tx)
        if oc: return 'combo_runtime.json search', oc, multi
    for v in (asis.get('vars') or {}).values():
        if v.get('rows') and any(t.startswith('SEARCH:') and stem(t.split(':', 1)[1]) == s for t in v.get('targets') or []):
            g = lambda r, n: next((str(x) for k, x in r.items() if k.upper() == n), '')  # noqa: E731
            return 'combo_values.json(AS-IS)', [(g(r, 'CODE'), g(r, 'NAME') or g(r, 'CODE')) for r in v['rows'] if g(r, 'CODE') not in ('', 'ALL')], multi
    if rec_vals: return 'sqllog_calls.json 기록 값', [(v, v) for v in rec_vals], multi
    return '', [], multi


def body_of(c):
    b = {k: (','.join(map(str, v)) if isinstance(v, list) else v) for k, v in dict(c.get('fe') or {}, **(c.get('ses') or {})).items()}
    if not b.get('p_user_id'): b['p_user_id'] = b.get('sesUserId') or c.get('by') or ''
    return b


def base_sets(calls, meta, proc, sheet):
    """기록 호출의 조건을 많이 나온 순서로 [(횟수, 실행 본문)] · 같은 조건은 1개"""
    cnt, first = Counter(), {}
    for c in calls:
        if (c.get('proc') or '').upper() != proc.upper(): continue
        a = sdc.fe_args(c.get('fe'))
        if sheet not in sdc.sheets_of(c['proc'], a, meta): continue
        k = json.dumps(a, sort_keys=True, ensure_ascii=False); cnt[k] += 1; first.setdefault(k, Counter())[json.dumps(body_of(c), sort_keys=True, ensure_ascii=False)] += 1
    return [(n, json.loads(first[k].most_common(1)[0][0])) for k, n in cnt.most_common()]


def cond_args(body):
    """바꿔 볼 조건 인자 — 세션·표시용·기간 인자 제외"""
    return [k for k in sdc.fe_args(body) if not k.startswith('ses') and k != 'p_user_id' and not NOT_COND.match(sdc.canon(k)) and not DATE_ARG.search(sdc.canon(k))]


def variant(body, arg, val):
    """조건 1칸 변경 · Division 이면 딸린 인자를 비운다"""
    if arg == sdc.div_key(body): return sdc.div_variant(body, val)
    return dict(body, **{arg: val})


def interleave(lists):
    return [x for t in itertools.zip_longest(*lists) for x in t if x is not None]


def narrow_sets(body, args, keyrows, multi):
    """나온 행의 키 값으로 좁힌 조건 [(바뀐 인자 목록, 본문)] — 전부 채운 1행 조건 → 칸 1개 → 여러 값 묶음"""
    cols = {a: next((c for c in (keyrows[0] if keyrows else {}) if stem(c) == stem(a)), None) for a in args}
    cols = {a: c for a, c in cols.items() if c}
    out = []
    ok = lambda v: v not in (None, '', '-', '/')  # noqa: E731
    for r in keyrows[:2]:
        ch = {a: str(r[c]) for a, c in cols.items() if ok(r[c])}
        if ch: out.append((sorted(ch), dict(body, **ch)))
    per = []
    for a, c in cols.items():
        vals = list(dict.fromkeys(str(r[c]) for r in keyrows if ok(r[c])))
        seq = [([a], dict(body, **{a: v})) for v in vals[:NARROW_VALUES]]
        if multi.get(a) and len(vals) > 1:
            seq = seq[:1] + [([a], dict(body, **{a: ','.join(vals[:n])})) for n in (2, 3) if len(vals) >= n] + seq[1:]
        per.append(seq)
    return out + interleave(per)


def ui_cond(body, args_all, info):
    """화면 칸 라벨과 후보 글 [{label, arg, code, text}] + 화면에서 고를 수 있는지"""
    out, ok = [], True
    for k, v in sdc.cond_of(body).items():
        if NOT_COND.match(sdc.canon(k)): continue
        inf = info.get(k) or {}; cand = dict(inf.get('cand') or [])
        codes = str(v).split(',')
        hit = [cand.get(c) for c in codes]
        if cand and inf.get('multi') and len(codes) > 1 and set(cand) <= set(codes): text = 'SELECT ALL'
        else: text = ', '.join(h or c for h, c in zip(hit, codes))
        if cand and any(h is None for h in hit) and text != 'SELECT ALL': ok = False
        out.append({'label': inf.get('label') or '', 'arg': k, 'code': str(v), 'text': text})
    return out, ok


def picks(tried, savable=True):
    """행 수별 대표 조건 — 화면에서 고를 수 있는 조건, 값 적게 바꾼 조건, 빠른 조건 순"""
    ms = [t for t in tried if t['rows'] is not None]
    order = {'base': 0, 'one': 1, 'div': 2, 'key': 3, 'rec': 4, 'empty': 5}
    key = lambda t: (not t['ui_ok'], order.get(t['kind'], 9), t['ms'])  # noqa: E731
    best = lambda f: next(iter(sorted((t for t in ms if f(t['rows'])), key=key)), None)  # noqa: E731
    out = {'rows_0': best(lambda n: n == 0), 'rows_1': best(lambda n: n == 1), 'rows_2': best(lambda n: n == 2), 'rows_3': best(lambda n: n == 3), 'rows_5plus': best(lambda n: n >= 5)}
    out['rows_1plus'] = max((t for t in ms if t['rows'] >= 1), key=lambda t: (t['ui_ok'], t['rows']), default=None)
    sv = [t for t in ms if t['rows'] >= 1 and savable]
    # 저장 시험 = 3행 이상 가운데 행 수가 가장 적은 조건, 없으면 2행, 1행
    out['save_test'] = min(sv, key=lambda t: (not t['ui_ok'], 0 if t['rows'] >= 3 else 3 - t['rows'], t['rows'], t['ms']), default=None)
    return {k: (None if t is None else t['id']) for k, t in out.items()}


def fp_hash(x): return hashlib.sha1(json.dumps(x, sort_keys=True, ensure_ascii=False).encode('utf-8')).hexdigest()[:16]


def reusable(old, fp, t=None):
    """(재사용 여부, 사유)"""
    if not old: return False, '앞 결과 없음'
    if old.get('fp') != fp:
        o = old.get('fp') or {}
        return False, '바뀐 것 ' + ', '.join(k for k in fp if o.get(k) != fp[k])
    if not any(t_['rows'] is not None for sh in (old.get('sheets') or {}).values() for t_ in sh.get('tried') or []): return False, '앞 결과에 잰 조건 0건'
    try: age = ((t or datetime.datetime.now()) - datetime.datetime.strptime(old['at'], '%Y-%m-%d %H:%M:%S')).total_seconds() / 3600
    except (KeyError, ValueError): return False, '앞 결과 시각 없음'
    return (age <= REUSE_HOURS, f'앞 측정 {old["at"]}, {age:.1f}시간 경과')


def status_note(cols, row):
    """상태 커서(O_RESULT_CURSOR) 1행이 오류를 알리면 그 글"""
    txt = {str(c).upper(): '' if v is None else str(v) for c, v in zip(cols, row or [])}
    code = next((v for c, v in txt.items() if re.search(r'(CODE|_CD|RESULT|STATUS|RTN)$', c) and v), '')
    if code and re.match(r'(?i)^(E|ERR|ERROR|FAIL|F|NG|N|-\d+|\d{4,5})$', code): return '상태 커서 ' + ' '.join(f'{c}={v}' for c, v in txt.items() if v)[:160]
    return ''


# ── 팝업 조회 PROC (2026-12-03 20261202091931_SELF) ─────────────────────────
POP_SEARCH_METHOD = re.compile(r'(?i)^(find|search)')


def ptail(p):
    """PROC 이름 비교용 — PKG 뺀 끝 이름, TO-BE P_ 접두 뺌"""
    s = str(p or '').upper().split('.')[-1]
    return s[2:] if s.startswith('P_') else s


def pop_search_sps(facts):
    """팝업 사실에서 호출되는 팝업 클래스의 조회 SP [(클래스, 제목, AS-IS SP, 조건 칸)] — 저장 SP, 콤보·제목 원천 SP(GetDivision·GetSpdTitle 등) 제외"""
    out, seen = [], set()
    for cls in dict.fromkeys(c.get('cls') for c in (facts or {}).get('calls') or [] if c.get('cls')):
        k = ((facts or {}).get('classes') or {}).get(cls) or {}
        for s in k.get('sps') or []:
            sp = str(s.get('sp') or '')
            if not sp or s.get('save') or is_write_name(sp): continue
            if not (POP_SEARCH_METHOD.match(str(s.get('method') or '')) or 'POPUP' in sp.upper()): continue
            if (cls, sp.upper()) in seen: continue
            seen.add((cls, sp.upper())); out.append((cls, str(k.get('title') or ''), sp, k.get('conds') or []))
    return out


def pop_proc(sp, mid, pm, pairs):
    """AS-IS 팝업 SP → (TO-BE PROC, 시트, 시트 원천) · sp_pair.csv 짝 → proc_meta.csv SEARCH 행(이 화면 먼저, 다른 화면은 많이 쓴 시트 이름) · 못 이으면 ('', '', 사유)"""
    tp = pairs.get(ptail(sp)) or pairs.get(str(sp).upper()) or ''
    rows = [r for r in pm if r.get('btn') == 'SEARCH' and r.get('proc') and r.get('sheet') and r.get('use_yn') != 'N' and ptail(r['proc']) == ptail(tp or sp)]
    own = [r for r in rows if str(r.get('menu_id') or '').upper() == mid]
    if own: return (tp or own[0]['proc']), own[0]['sheet'], f'proc_meta.csv {mid}'
    if rows:
        sh, _ = Counter(r['sheet'] for r in rows).most_common(1)[0]
        return (tp or next(r['proc'] for r in rows if r['sheet'] == sh)), sh, 'proc_meta.csv ' + ','.join(sorted({r['menu_id'] for r in rows if r['sheet'] == sh}))[:80]
    return '', '', ('sp_pair.csv 짝 ' + tp + ', proc_meta.csv SEARCH 행 없음') if tp else 'sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음'


def popup_targets(facts, mid, pm, pairs, main_procs):
    """([{proc, sheet, cls, title, asis_sp, sheet_src, labels}], [skipped]) · 메인 조회 PROC 와 같은 PROC 은 메인 시트에서 이미 잼"""
    tg, sk, seen = [], [], set()
    for cls, title, sp, conds in pop_search_sps(facts):
        proc, sheet, src = pop_proc(sp, mid, pm, pairs)
        if not proc: sk.append({'sheet': title or cls, 'proc': sp, 'why': f'팝업 {cls} AS-IS {sp}: TO-BE 조회 PROC {src}'}); continue
        if proc.upper() in main_procs or (proc.upper(), sheet) in seen: continue
        seen.add((proc.upper(), sheet))
        labels = {str(c.get('name') or ''): str(c.get('label') or '') for c in conds if c.get('name') and c.get('label')}
        tg.append({'proc': proc, 'sheet': sheet, 'cls': cls, 'title': title, 'asis_sp': sp, 'sheet_src': src, 'labels': labels})
    return tg, sk


def pop_label(arg, labels):
    """팝업 조건 칸 라벨 — 컨트롤 이름(clbScmSite)과 인자(scmSiteId)를 같은 꼴로 맞춰 찾음"""
    return next((l for n, l in labels.items() if stem(n) == stem(arg)), '')


# ── DB 실행 ─────────────────────────────────────────────────────────────────
class Runner:
    """TO-BE 조회 PROC 실행 — 접속마다 확정 차단, 호출마다 rollback, 왕복마다 남은 시간 상한"""

    def __init__(self, deadline, call_sec):
        self.deadline, self.call_sec, self.cx, self.sigs, self.ran, self.stop, self.streak, self.procs = deadline, call_sec, None, {}, {}, {}, {}, Counter()
        self.order = {}
        try:
            with open(P('Doc', 'tobefacts', 'db', 'proc_params.csv'), encoding='utf-8-sig') as f:
                for r in csv.DictReader(f):
                    if r['col_tp_cd'] == 'IN': self.order.setdefault(r['proc'].upper(), []).append((int(r['sort_ord'] or 0), r['col_nm']))
        except (OSError, KeyError, ValueError) as e: print(f'[cond_plan] proc_params.csv 읽기 실패, 인자 이름으로만 잇음: {e}')

    def open(self):
        if self.cx is None:
            self.cx = dbconn.connect('tobe'); self.cx.call_timeout = 15000
            with self.cx.cursor() as cur: cur.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
        return self.cx

    def close(self):
        if self.cx is not None:
            for fn in (self.cx.rollback, self.cx.close):
                try: fn()
                except Exception: pass  # noqa: BLE001
        self.cx = None

    def ddl_times(self, procs):
        names = sorted({p.upper().split('.')[0] if '.' in p else p.upper() for p in procs}); out = {}
        with self.open().cursor() as cur:
            for n in names:
                cur.execute("SELECT OBJECT_TYPE, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = :n AND OBJECT_TYPE IN ('PACKAGE', 'PACKAGE BODY', 'PROCEDURE') ORDER BY 1", n=n)
                out[n] = {t: d for t, d in cur.fetchall()}
        return out

    def sig(self, proc):
        if proc not in self.sigs:
            pkg, _, name = proc.upper().rpartition('.')
            with self.open().cursor() as cur:
                cur.execute("SELECT ARGUMENT_NAME, IN_OUT, DATA_TYPE FROM ALL_ARGUMENTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = :n AND NVL(PACKAGE_NAME, '~') = NVL(:p, '~') AND DATA_LEVEL = 0 AND ARGUMENT_NAME IS NOT NULL ORDER BY POSITION", n=name, p=pkg or None)
                self.sigs[proc] = cur.fetchall()
        return self.sigs[proc]

    def values(self, proc, sig, body):
        """인자 값 — PROC_M 등록 순서(BE 방식)가 IN 인자 수와 같으면 순서로, 아니면 이름으로"""
        lp = {sdc.canon(k): v for k, v in body.items() if v is not None}
        ins = [a for a, io, _ in sig if io == 'IN']
        cols = [c for _, c in sorted(self.order.get(proc.upper(), []))]
        pair = dict(zip(ins, cols)) if len(cols) == len(ins) else {}
        return {a: lp.get(sdc.canon(a), lp.get(sdc.canon(pair[a])) if a in pair else None) for a in ins}

    def run(self, proc, body):
        """{'rows','capped','ms','note','keyrows'} · 못 쟀으면 rows=None"""
        k = (proc.upper(), sdc.sig_of(body), body.get('sesUserId'))
        if k in self.ran: return self.ran[k]
        miss = lambda why: {'rows': None, 'capped': False, 'ms': 0, 'note': '미측정: ' + why, 'keyrows': [], 'at': now()}  # noqa: E731
        if is_write_name(proc): return miss('쓰기 이름 PROC 실행 안 함')
        if proc in self.stop: return miss(self.stop[proc])
        if time.time() >= self.deadline: return miss('시간 상한')
        t0 = time.time(); end = min(self.deadline, t0 + self.call_sec)
        try:
            out = self._call(proc, body, end); self.streak.pop(proc, None)
        except Exception as e:  # noqa: BLE001
            msg = dbconn.mask(str(e).splitlines()[0])[:160]; tmo = time.time() >= end - 0.3 or 'DPY-4024' in msg or 'ORA-03136' in msg
            full = end - t0 >= self.call_sec - 0.1
            out = miss((f'호출 {self.call_sec}초 상한' if full else '시간 상한') if tmo else '오류 ' + msg)
            sg = 'timeout' if tmo else msg[:40]; n = self.streak.get(proc, ('', 0)); self.streak[proc] = (sg, n[1] + 1 if n[0] == sg else 1)
            if self.streak[proc][1] >= STOP_SAME: self.stop[proc] = f'같은 사유 {STOP_SAME}회 이어짐({out["note"][5:90]})'
            if tmo or re.search(r'DPY-(1001|4011)|ORA-(03113|03114|12170)', msg): self.close()
        finally:
            if self.cx is not None:
                try: self.cx.call_timeout = 15000; self.cx.rollback()
                except Exception: self.close()  # noqa: BLE001
        out['ms'] = int((time.time() - t0) * 1000); self.ran[k] = out
        return out

    def _call(self, proc, body, end):
        import oracledb
        cx = self.open(); sig = self.sig(proc)
        if not sig: raise RuntimeError(f'ALL_ARGUMENTS 에 {proc} 없음')
        vals = self.values(proc, sig, body); call, outs, missing = [], [], []
        left = lambda: setattr(cx, 'call_timeout', max(200, int((end - time.time()) * 1000)))  # noqa: E731
        with cx.cursor() as cur:
            for a, io, dt in sig:
                if 'OUT' in io and dt == 'REF CURSOR': v = cur.var(oracledb.DB_TYPE_CURSOR); outs.append((a, v)); call.append(v)
                elif 'OUT' in io: call.append(cur.var(str))
                else:
                    v = vals.get(a)
                    if v is None: missing.append(a)
                    elif dt in ('NUMBER', 'PLS_INTEGER', 'BINARY_INTEGER'): v = None if v == '' else float(v) if '.' in str(v) else int(v)
                    call.append(v)
            left(); self.procs[proc] += 1
            cur.callproc(proc, call)
            main, note, keyrows, cnt = None, '', [], {}
            for a, v in outs:
                rc = v.getvalue()
                if rc is None or rc.description is None: continue
                cols = [d[0] for d in rc.description]; left()
                if a.upper().endswith('RESULT_CURSOR'):
                    note = status_note(cols, rc.fetchone()); continue
                n, first = 0, main is None
                while n < CAP and time.time() < end:
                    left(); rows = rc.fetchmany(min(100, CAP - n))
                    if not rows: break
                    if first and len(keyrows) < KEYROWS: keyrows += [dict(zip(cols[:60], [golden.nval(x) for x in r[:60]])) for r in rows]
                    n += len(rows)
                else:
                    if n < CAP: raise TimeoutError('DPY-4024 행 읽기 시간 상한')
                cnt[a] = n
                if first: main = n
            if note: return {'rows': None, 'capped': False, 'note': '미측정: 오류 ' + note, 'keyrows': [], 'at': now()}
            extra = [f'인자 없음 {", ".join(missing)}'] if missing else []
            if len(cnt) > 1: extra.append('결과셋 ' + ', '.join(f'{a} {n}' for a, n in cnt.items()))
            return {'rows': main or 0, 'capped': (main or 0) >= CAP, 'note': '; '.join(extra), 'keyrows': keyrows[:KEYROWS], 'at': now()}


# ── 화면 1개 계획 ────────────────────────────────────────────────────────────
def load_inputs(mid):
    vd = P('Doc', 'verify', mid); rj = sdc.rj
    ctl = []
    td = indexed_screen_dir(mid)
    try:
        if td:
            with open(os.path.join(td, 'controls.csv'), encoding='utf-8-sig') as f: ctl = list(csv.DictReader(f))
    except OSError: pass
    asis = rj(P('Doc', 'asisfacts', 'screens', mid, 'combo_values.json'), None)
    if asis is None:  # AS-IS 화면 ID 가 다른 화면(_V2 등)은 asis_live 결과의 ID 를 쓴다
        aid = (rj(os.path.join(vd, 'asis_live', 'latest.json'), {}) or {}).get('asis_id') or ''
        asis = rj(P('Doc', 'asisfacts', 'screens', aid, 'combo_values.json'), {}) if aid else {}
    save = set()  # 저장 PROC 이 등록된 시트만 저장 시험 조건을 남긴다
    try:
        with open(P('Doc', 'tobefacts', 'db', 'proc_meta.csv'), encoding='utf-8-sig') as f:
            save = {r['sheet'] for r in csv.DictReader(f) if r['menu_id'].upper() == mid and r['btn'] == 'SAVE' and r['proc'] and r.get('use_yn') != 'N'}
    except (OSError, KeyError) as e: print(f'[cond_plan] proc_meta.csv SAVE 행 읽기 실패: {e}')
    sq = rj(os.path.join(vd, 'sqllog_calls.json'), {}) or {}
    # 팝업 조회 PROC: AS-IS 팝업 호출 사실(E02 facts) · AS-IS ID 가 다른 화면은 asis_live 결과의 ID
    fd = P('Doc', 'verify', '_parallel', 'E02', 'facts')
    facts = rj(os.path.join(fd, f'{mid}.json'), None)
    if facts is None:
        aid = (rj(os.path.join(vd, 'asis_live', 'latest.json'), {}) or {}).get('asis_id') or ''
        facts = rj(os.path.join(fd, f'{aid}.json'), None) if aid else None
    pm, pairs = [], {}
    try:
        with open(P('Doc', 'tobefacts', 'db', 'proc_meta.csv'), encoding='utf-8-sig') as f: pm = list(csv.DictReader(f))
    except OSError as e: print(f'[cond_plan] proc_meta.csv 읽기 실패, 팝업 PROC 짝 못 찾음: {e}')
    try:
        with open(P('tools', 'Harness', 'rules', 'sp_pair.csv'), encoding='utf-8-sig') as f:
            pairs = {r['asis_sp'].upper(): r['tobe_proc'] for r in csv.DictReader(f) if r.get('menu_id', '').upper() == mid and r.get('asis_sp') and r.get('tobe_proc')}
    except (OSError, KeyError) as e: print(f'[cond_plan] sp_pair.csv 읽기 실패, proc_meta.csv 이름 비교만: {e}')
    return {'vd': vd, 'facts': facts, 'pm': pm, 'pairs': pairs, 'meta': sdc.load_meta(mid), 'save': save, 'dyn': (rj(os.path.join(vd, 'dyn_facts.json'), {}) or {}).get('combos') or {},
            'rt': rj(os.path.join(vd, 'combo_runtime.json'), {}) or {}, 'asis': asis or {}, 'ctl': label_map(ctl),
            'calls': [c for c in sq.get('calls') or [] if c.get('params_parsed') and c.get('kind') == 'GET'], 'sq_at': sq.get('at')}


def combo_fp(inp):
    """콤보 원천 — 시각·순서를 뺀 후보 값"""
    rows = lambda rs: sorted({f"{r.get('c')}|{r.get('v')}" for r in rs or []})  # noqa: E731
    return fp_hash({'dyn': {k: rows(v) for k, v in inp['dyn'].items()},
                    'rt': {k: sorted((v or {}).get('opts') or []) for k, v in (inp['rt'].get('search') or {}).items()},
                    'rtc': {c.get('body') or '': rows(c.get('rows')) for c in inp['rt'].get('combos') or []},
                    'asis': {k: v.get('rows') or [] for k, v in (inp['asis'].get('vars') or {}).items()}})


def plan_sheet(rn, mid, proc, sheet, inp, start, budget, pop=None):
    """pop = popup_targets 항목이면 팝업 조회 시트 — 라벨은 팝업 조건 칸, 메인 화면 검색 칸(combo_runtime search, controls.csv)은 안 씀"""
    if pop is not None:
        inp = dict(inp, meta=dict(inp['meta'], **{proc.upper(): [sheet]}), rt={'combos': inp['rt'].get('combos') or []}, ctl={})
    sets = base_sets(inp['calls'], inp['meta'], proc, sheet)
    note = ''
    if sets: base = sets[0][1]
    else:
        note = '기록 호출 없음, 인자 빈 값으로 잼'
        user = Counter(c.get('by') for c in inp['calls']).most_common(1)
        base = {c: '' for _, c in sorted(rn.order.get(proc.upper(), []))}
        base.update({'sesUserId': user[0][0] if user else '', 'sesLangCd': 'KO', 'p_user_id': user[0][0] if user else ''})
    args = cond_args(base); dk = sdc.div_key(base)
    info = {}
    for a in args:
        rec = list(dict.fromkeys(x for _, b in sets for x in [b.get(a)] if x not in (None, '')))
        div0 = str(base.get(dk) or '') if dk else ''
        src, cand, multi = candidates(a, mid, inp['dyn'], inp['rt'], inp['asis'], [str(x) for x in rec], div0, inp['ctl'])
        info[a] = {'label': pop_label(a, pop['labels']) if pop is not None else label_of(a, [k for k, v in (inp['rt'].get('search') or {}).items() if not (v or {}).get('modal')], inp['ctl']),
                   'src': src, 'cand': cand, 'multi': multi or any(',' in str(x) and all(p in dict(cand) for p in str(x).split(',')) for x in rec)}
    tried, seen = [], {}

    def add(kind, body, changed, until, value=''):
        sig = sdc.sig_of(body)
        if sig in seen and kind not in ('one', 'div'): return seen[sig]
        if time.time() >= until and (proc.upper(), sig, body.get('sesUserId')) not in rn.ran:
            r = {'rows': None, 'capped': False, 'ms': 0, 'note': '미측정: 시간 상한', 'keyrows': [], 'at': now()}
        else: r = rn.run(proc, body)
        ui, ok = ui_cond(body, args, info)
        t = {'id': f'{len(tried) + 1:03d}', 'kind': kind, 'changed': changed, 'value': value, 'div': str(body.get(dk) or '') if dk else '', 'cond': sdc.cond_of(body), 'ui': ui, 'ui_ok': ok,
             'rows': r['rows'], 'capped': r['capped'], 'ms': r['ms'], 'note': r['note'], 'at': r['at'], 'user': body.get('sesUserId') or ''}
        tried.append(t); seen.setdefault(sig, t); t['_b'], t['_k'] = body, r['keyrows']
        print(f"  {kind:<5} {','.join(changed)}{'=' + value if value else ''} → {t['rows'] if t['rows'] is not None else ''}{'+' if t['capped'] else ''} {t['ms']}ms {t['note'][:90]}")
        return t
    mid_dl, end_dl = start + budget * 0.7, start + budget
    b0 = add('base' if sets else 'empty', base, [], mid_dl)
    for n, b in sets[1:1 + REC_SETS]: add('rec', b, [], start + budget * 0.35)
    per = [[(a, c) for c, _ in info[a]['cand']] for a in args]
    for a, c in interleave(per): add('one', variant(base, a, c), [a], mid_dl, c)
    best = lambda: max((t for t in tried if (t['rows'] or 0) > 0), key=lambda t: (t['ui_ok'], t['kind'] != 'rec', t['rows']), default=None)  # noqa: E731
    b = best()
    if b and not (b0['rows'] or 0) and dk and dk in info:
        others = sorted({t['id']: t for t in tried if (t['rows'] or 0) > 0 and t['kind'] == 'one' and t['changed'] != [dk]}.values(), key=lambda t: -t['rows'])[:3] or [b]
        for c, _ in info[dk]['cand']:
            for t in others: add('div', variant(t['_b'], dk, c), [dk], start + budget * 0.85, c)
    b = best()
    if b:
        for ch, body in narrow_sets(b['_b'], args, b['_k'], {a: info[a]['multi'] for a in args}): add('key', body, ch, end_dl)
    by_cond = {}
    for a in args:
        lst = [{'code': t['value'], 'text': dict(info[a]['cand']).get(t['value'], t['value']), 'rows': t['rows'], 'ms': t['ms'], 'note': t['note'], 'id': t['id']} for t in tried if t['kind'] == 'one' and t['changed'] == [a]]
        if lst: by_cond[info[a]['label'] or a] = {'arg': a, 'src': info[a]['src'], 'multi': info[a]['multi'], 'items': lst}
    by_div = {}
    if dk and dk in info:
        for c, tx in info[dk]['cand']:
            ts = [t for t in tried if t['div'] == c and t['rows'] is not None]
            m = max(ts, key=lambda t: (t['rows'], t['ui_ok']), default=None)
            by_div[c] = {'text': tx, 'rows': m['rows'] if m else None, 'id': m['id'] if m else None, 'note': '' if m else '미측정'}
    pk = picks(tried, sheet in inp['save'] and pop is None)
    for t in tried: t.pop('_b'); t.pop('_k')
    if pop is not None: note = '; '.join(x for x in (f"팝업 {pop['title'] or pop['cls']}({pop['cls']}) AS-IS {pop['asis_sp']} · 시트 {pop['sheet_src']}", note) if x)
    return {'proc': proc, 'note': note, **({'popup': {k: pop[k] for k in ('cls', 'title', 'asis_sp', 'sheet_src')}} if pop is not None else {}), 'user': base.get('sesUserId') or '', 'base_calls': sets[0][0] if sets else 0, 'args_without_cand': [a for a in args if not info[a]['cand']],
            'by_cond': by_cond, 'by_div': by_div, 'picks': pk, 'measured': sum(t['rows'] is not None for t in tried), 'unmeasured': sum(t['rows'] is None for t in tried), 'tried': tried}


def ui_text(t):
    return ', '.join(f"{u['label'] or u['arg']}={u['text']}" for u in t['ui']) or '조건 없음'


USES = [('rows_0', '조회 결과 없음', '조회 뒤 빈 시트와 안내 문구'), ('rows_1', '1행', '셀 값 대조, 1행 편집'), ('rows_2', '2행', '2행 선택, 복사, 중복 검사'), ('rows_3', '3행', '정렬, 필터, 붙여넣기'),
        ('rows_5plus', '5행 이상', '스크롤, Excel 내려받기, 여러 행 선택'), ('rows_1plus', '행이 가장 많은 조건', '조회 값 대조, 합계'), ('save_test', '저장 시험용', '저장, 삭제, 되돌리기')]


def make_md(o):
    e = lambda x: str(x).replace('|', '/').replace('\n', ' ')  # noqa: E731
    n = lambda t: '미측정' if t['rows'] is None else f"{t['rows']}{' 이상' if t['capped'] else ''}"  # noqa: E731
    md = [f"# {o['menu_id']} 조회조건 계획", '', f"- 측정 {o['at']}, 소요 {o['sec']}초, 실행 {o['calls']}회", f"- PKG 변경 시각 {json.dumps(o['fp']['ddl'], ensure_ascii=False)}", '',
          '## 시험 시나리오', '', '| 시트 | 목적 | 조회조건 | 기대 행 수 | 쓰는 시험 |', '|---|---|---|---|---|']
    for s, sh in sorted(o['sheets'].items()):
        ids = {t['id']: t for t in sh['tried']}; b = sh['tried'][0] if sh['tried'] else None
        if b: md.append(f"| {e(s)} | 기본 조건 | {e(ui_text(b))} | {n(b)} | 첫 조회 |")
        for k, goal, use in USES:
            t = ids.get(sh['picks'].get(k) or '')
            md.append(f"| {e(s)} | {goal} | {e(ui_text(t)) if t else '찾지 못함'} | {n(t) if t else '-'} | {use} |")
        for c, d in sh['by_div'].items():
            t = ids.get(d['id'] or '')
            md.append(f"| {e(s)} | Division {e(c)} | {e(ui_text(t)) if t else e(d['text'])} | {n(t) if t else '미측정'} | Division 별 조회 |")
    md += ['', '## 조건별 행 수', '', '| 시트 | 화면 칸 | 값 | 화면 글 | 행 수 | 소요(ms) | 후보 원천 | 비고 |', '|---|---|---|---|---|---|---|---|']
    for s, sh in sorted(o['sheets'].items()):
        for lab, bc in sh['by_cond'].items():
            for i in bc['items']: md.append(f"| {e(s)} | {e(lab)} | {e(i['code'])} | {e(i['text'])} | {'미측정' if i['rows'] is None else i['rows']} | {i['ms']} | {bc['src']} | {e(i['note'])[:90]} |")
    md += ['', '## 시트별 측정', '', '| 시트 | PROC | 계정 | 잰 조건 | 미측정 | 후보 없는 인자 | 비고 |', '|---|---|---|---|---|---|---|']
    for s, sh in sorted(o['sheets'].items()):
        md.append(f"| {e(s)} | {sh['proc']} | {sh['user'] or '-'} | {sh['measured']} | {sh['unmeasured']} | {', '.join(sh['args_without_cand']) or '없음'} | {e(sh['note']) or '-'} |")
    for x in o['skipped']: md.append(f"| {e(x['sheet'])} | {x['proc']} | - | 0 | - | - | {x['why']} |")
    return '\n'.join(md) + '\n'


def write(p, s):
    with open(p + '.tmp', 'w', encoding='utf-8', newline='\n') as f: f.write(s)
    os.replace(p + '.tmp', p)


def selftest():
    """DB 접속 없음"""
    ses = {'sesUserId': 'u1', 'sesLangCd': 'KO'}
    c = lambda **fe: {'proc': 'PKG_SSP0005.P_GET', 'by': 'u1', 'fe': fe, 'ses': ses}  # noqa: E731
    meta = {'PKG_SSP0005.P_GET': ['Main']}
    calls = [c(companyId='AE00', divisionId='81,40', fromYyyymmdd='20261201', debugMode='F')] * 3 + [c(companyId='GM00', divisionId='81', fromYyyymmdd='20261201', debugMode='F')]
    bs = base_sets(calls, meta, 'PKG_SSP0005.P_GET', 'Main'); b = bs[0][1]
    dyn = {'{"comboId":"Company_SSP0005","mnuId":"SSP0005"}': [{'c': 'AE00', 'v': 'Arizona'}, {'c': 'HQ00', 'v': 'LGES'}], '{"comboId":"MyDivision","mnuId":"SSP0005"}': [{'c': '81', 'v': '81 A'}, {'c': '40', 'v': '40 B'}],
           '{"comboId":"LookupCommon","lookupType":"\'TRANSPORT_MODE_CODE\'"}': [{'c': 'SEA', 'v': 'Sea'}], '{"comboId":"FromSiteByDivision","divisionId":"\'\'"}': [{'c': 'X', 'v': 'X'}], '{"comboId":"FromSiteByDivision","divisionId":"\'81\'"}': [{'c': 'Y', 'v': 'Y'}], '{"comboId":"YesOrNo"}': [{'c': 'Y', 'v': 'Y'}]}
    rt = {'search': {'Div': {'opts': ['SELECT ALL', '81 A'], 'multi': True}, 'Trans Mode': {'opts': [], 'multi': True}, 'Input Value': {'opts': ['Y'], 'modal': 'Bulk'}}}
    ctl = label_map([{'component': 'FormItem', 'props': "label=t(LBL.COMPANY, '_Company')"}, {'component': 'CustomDropdown', 'props': 'disabled=disabled | value=sc.companyId'}, {'component': 'FormItem', 'props': "label=t(LBL.DIVISION, '_Div')"}, {'component': 'CustomDropdown', 'props': 'value=sc.divisionId'}])
    cd = lambda a, div='': candidates(a, 'SSP0005', dyn, rt, {}, [], div, ctl)  # noqa: E731
    asis = {'vars': {'v': {'targets': ['SEARCH:cboPlant'], 'rows': [{'CODE': 'P1', 'NAME': '공장1'}]}}}
    info = {'companyId': {'label': 'Company', 'cand': [('AE00', 'Arizona')]}, 'divisionId': {'label': 'Div', 'cand': [('81', '81 A'), ('40', '40 B')], 'multi': True}}
    T = lambda i, kind, rows, ok=True, ms=1: {'id': i, 'kind': kind, 'rows': rows, 'ui_ok': ok, 'ms': ms}  # noqa: E731
    pk = picks([T('1', 'base', 0), T('2', 'one', 1), T('3', 'one', 3), T('4', 'key', 2), T('5', 'one', 40), T('6', 'one', None), T('7', 'rec', 1, False)])
    keyrows = [{'COMPANY_ID': 'HQ00', 'DIVISION_ID': '81'}, {'COMPANY_ID': 'HQ00', 'DIVISION_ID': '40'}, {'COMPANY_ID': 'HQ00', 'DIVISION_ID': '-'}]
    nw = [x[1] for x in narrow_sets(b, ['companyId', 'divisionId'], keyrows, {'divisionId': True})]
    fp = {'ver': 1, 'ddl': {'A': 1}, 'combo': 'x'}; t0 = datetime.datetime(2026, 12, 2, 12)
    old = {'fp': fp, 'at': '2026-12-02 00:00:00', 'sheets': {'M': {'tried': [{'rows': 1}]}}}
    rn = Runner.__new__(Runner); rn.ran, rn.stop, rn.deadline = {}, {}, 0; rn.order = {'P': [(1, 'fromDt'), (2, 'sesLangCd')]}
    mk = {'menu_id': 'X', 'at': 'a', 'sec': 1, 'calls': 1, 'fp': {'ddl': {}}, 'skipped': [{'sheet': 'S', 'proc': 'P', 'why': 'w'}],
          'sheets': {'M': {'proc': 'P', 'user': 'u', 'note': '', 'measured': 1, 'unmeasured': 1, 'args_without_cand': [], 'by_div': {'81': {'text': '81 A', 'rows': None, 'id': None}}, 'picks': {'rows_1': '1'},
                           'by_cond': {'Company': {'src': 's', 'items': [{'code': 'AE|00', 'text': 'A', 'rows': None, 'ms': 0, 'note': '미측정: 시간 상한'}]}}, 'tried': [{'id': '1', 'rows': 1, 'capped': False, 'ui': [{'label': 'Company', 'arg': 'companyId', 'text': 'A'}]}]}}}
    md = make_md(mk)
    fx = {'calls': [{'cls': 'ItemPop'}, {'cls': 'TitlePop'}, {'cls': 'ItemPop'}, {'cls': 'NoPairPop'}],
          'classes': {'ItemPop': {'title': 'Model Popup', 'conds': [{'name': 'clbScmSite', 'label': 'Sales Site'}, {'name': 'clbTeam', 'label': ''}],
                                  'sps': [{'sp': 'SCM0002_GET_ITEM_BY_DIVISION_POPUP', 'method': 'FindData', 'save': False}, {'sp': 'SCM0001_GET_DIVISION', 'method': 'GetDivision', 'save': False},
                                          {'sp': 'DMF0000_GET_COMMON_SPREAD_TITLE', 'method': 'GetSpdTitle', 'save': False}, {'sp': 'X_SAVE_POPUP', 'method': 'SaveData', 'save': True}]},
                      'TitlePop': {'title': 'Title', 'conds': [], 'sps': [{'sp': 'DMF0002_GET_TITLESET_POPUP', 'method': 'GetTitleSet', 'save': False}]},
                      'NoPairPop': {'title': 'No Pair', 'conds': [], 'sps': [{'sp': 'ZZ_FIND_X', 'method': 'FindData', 'save': False}]},
                      'Unused': {'title': 'U', 'conds': [], 'sps': [{'sp': 'U_GET_POPUP', 'method': 'FindData', 'save': False}]}}}
    pmx = [{'menu_id': 'SCM0002', 'sheet': 'ModelPopup', 'btn': 'SEARCH', 'proc': 'PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP', 'use_yn': 'Y'},
           {'menu_id': 'SCP0033', 'sheet': 'popup', 'btn': 'SEARCH', 'proc': 'PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP', 'use_yn': 'Y'},
           {'menu_id': 'SSP0019', 'sheet': 'popup', 'btn': 'SEARCH', 'proc': 'PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP', 'use_yn': 'Y'},
           {'menu_id': 'X', 'sheet': 'titleSet', 'btn': 'SEARCH', 'proc': 'DMF0002_GET_TITLESET_POPUP', 'use_yn': 'N'},
           {'menu_id': 'X', 'sheet': 'titleSet2', 'btn': 'SEARCH', 'proc': 'DMF0002_GET_TITLESET_POPUP', 'use_yn': 'Y'},
           {'menu_id': 'X', 'sheet': 'titleSet', 'btn': 'SAVE', 'proc': 'PKG_X.P_DMF0002_GET_TITLESET_POPUP', 'use_yn': 'Y'}]
    ptg, psk = popup_targets(fx, 'X', pmx, {}, set())
    ptg2, _ = popup_targets(fx, 'X', pmx, {'ZZ_FIND_X': 'PKG_Z.P_ZZ_FIND_X'}, {'DMF0002_GET_TITLESET_POPUP'})
    pp = ptg[0]['proc']; rn2 = Runner.__new__(Runner); rn2.ran, rn2.order = {}, {}
    rn2.run = lambda proc, body: {'rows': {'S1': 0, 'S2': 4}.get(body.get('scmSiteId'), 1), 'capped': False, 'ms': 1, 'note': '', 'keyrows': [], 'at': 'a'}  # noqa: E731
    pin = {'calls': [{'proc': pp, 'by': 'u1', 'fe': {'scmSiteId': 'S1', 'itemId': ''}, 'ses': ses}], 'meta': {'PKG_SSP0005.P_GET': ['Main']}, 'save': {'popup'}, 'asis': {}, 'ctl': {'scmSiteId': 'Main Site'},
           'dyn': {'{"comboId":"ScmSite"}': [{'c': 'S1', 'v': 'Site 1'}, {'c': 'S2', 'v': 'Site 2'}]}, 'rt': {'search': {'Main Site': {'opts': ['Site 1']}}}}
    psh = plan_sheet(rn2, 'X', pp, 'popup', pin, time.time(), 100, ptg[0])
    pbc = psh['by_cond'].get('Sales Site') or {}
    cases = [
        ('팝업 조회 SP = 호출된 클래스의 Find·Search 메서드, 이름 POPUP · 콤보·제목·저장 SP, 호출 안 된 클래스 제외', [(c, s) for c, _, s, _ in pop_search_sps(fx)],
         [('ItemPop', 'SCM0002_GET_ITEM_BY_DIVISION_POPUP'), ('TitlePop', 'DMF0002_GET_TITLESET_POPUP'), ('NoPairPop', 'ZZ_FIND_X')]),
        ('팝업 PROC 짝 = P_ 접두 무시, 다른 화면은 많이 쓴 시트', pop_proc('SCM0002_GET_ITEM_BY_DIVISION_POPUP', 'SSP0003', pmx, {})[:2], ('PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP', 'popup')),
        ('팝업 PROC 짝 = 이 화면 시트 먼저', pop_proc('SCM0002_GET_ITEM_BY_DIVISION_POPUP', 'SCM0002', pmx, {})[1], 'ModelPopup'),
        ('팝업 PROC 짝 = 사용 안 함(N)·SEARCH 아닌 행 제외', pop_proc('DMF0002_GET_TITLESET_POPUP', 'X', pmx, {})[:2], ('DMF0002_GET_TITLESET_POPUP', 'titleSet2')),
        ('팝업 대상과 짝 없음 사유', ([(x['proc'], x['sheet']) for x in ptg], [x['proc'] for x in psk], 'proc_meta.csv' in psk[0]['why']),
         ([('PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP', 'popup'), ('DMF0002_GET_TITLESET_POPUP', 'titleSet2')], ['ZZ_FIND_X'], True)),
        ('sp_pair.csv 짝은 proc_meta 행 없어도 쓰지 않음(시트 이름 없음) · 메인 PROC 과 같으면 뺌', [x['proc'] for x in ptg2], ['PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP']),
        ('팝업 라벨 = 조건 칸 라벨(빈 라벨 칸 제외)', (ptg[0]['labels'], pop_label('scmSiteId', ptg[0]['labels']), pop_label('teamId', ptg[0]['labels'])), ({'clbScmSite': 'Sales Site'}, 'Sales Site', '')),
        ('팝업 시트 by_cond = 팝업 라벨로 콤보 값별 행 수 · 메인 화면 칸 라벨·화면 글 안 씀 · 저장 시험 조건 없음',
         (list(psh['by_cond']), [(i['code'], i['text'], i['rows']) for i in pbc.get('items') or []], pbc.get('arg'), psh['picks']['save_test'], psh['popup']['asis_sp'], psh['note'].startswith('팝업 Model Popup(ItemPop)')),
         (['Sales Site'], [('S1', 'Site 1', 0), ('S2', 'Site 2', 4)], 'scmSiteId', None, 'SCM0002_GET_ITEM_BY_DIVISION_POPUP', True)),
        ('쓰기 이름 거름', [is_write_name(x) for x in ('PKG_A.P_A_SAVE_X', 'P_A_INS', 'PKG.P_UPD_A', 'PKG.P_DEL', 'P_SAVEALL')], [True] * 5),
        ('조회 이름 통과', [is_write_name(x) for x in ('PKG_SSP0005.P_SSP0005_GET_X', 'P_GET_DELIVERY', 'P_GET_INSPECTION', 'PKG_SAVE.P_GET')], [False] * 4),
        ('쓰기 이름 실행 안 함', rn.run('PKG_A.P_SAVE_X', {})['note'], '미측정: 쓰기 이름 PROC 실행 안 함'),
        ('상한 지난 호출 미측정', (rn.run('PKG_A.P_GET', {})['rows'], rn.run('PKG_A.P_GET', {})['note']), (None, '미측정: 시간 상한')),
        ('인자 = PROC_M 순서', rn.values('P', [('P_FROM', 'IN', 'VARCHAR2'), ('P_LANGUAGE', 'IN', 'VARCHAR2'), ('O_RC1', 'OUT', 'REF CURSOR')], {'fromDt': 'D', 'sesLangCd': 'KO'}), {'P_FROM': 'D', 'P_LANGUAGE': 'KO'}),
        ('기본 조건 = 기록 최다', (bs[0][0], b['companyId'], b['p_user_id']), (3, 'AE00', 'u1')),
        ('바꿀 인자에서 기간·debug 제외', sorted(cond_args(b)), ['companyId', 'divisionId']),
        ('라벨 controls.csv', ctl, {'companyId': 'Company', 'divisionId': 'Div'}),
        ('라벨 화면 실측 우선', label_of('divisionId', ['Division*'], {}), 'Division'),
        ('후보 Company', cd('companyId'), ('dyn_facts.json combos', [('AE00', 'Arizona'), ('HQ00', 'LGES')], False)),
        ('후보 Division 여러 값', cd('divisionId')[2], True),
        ('후보 화면에 없는 값 제외', candidates('divisionId', 'X', {'{"comboId":"SCM0001_GET_DIVISION"}': [{'c': '81', 'v': 'A'}, {'c': 'EE', 'v': 'E'}], '{"comboId":"MyDivision"}': [{'c': '81', 'v': '81 A'}, {'c': 'EE', 'v': 'EE E'}]}, {'search': {'Div': {'opts': ['81 A']}}}, {}, [], '', {})[1], [('81', '81 A')]),
        ('후보 LookupCommon', cd('transMode')[1], [('SEA', 'Sea')]),
        ('후보 Division 딸린 콤보', (cd('fromSite')[1], cd('fromSite', '81')[1]), ([('X', 'X')], [('Y', 'Y')])),
        ('후보 Yn = YesOrNo', cd('validYn')[1], [('Y', 'Y')]),
        ('후보 AS-IS', candidates('plantId', 'X', {}, {}, asis, [], '', {})[1], [('P1', '공장1')]),
        ('후보 기록 값', candidates('zoneId', 'X', {}, {}, {}, ['Z'], '', {})[0], 'sqllog_calls.json 기록 값'),
        ('후보 없음', candidates('itemId', 'X', {}, {}, {}, [], '', {}), ('', [], False)),
        ('1칸 변경 Division 딸린 인자 비움', variant({'divisionId': '1', 'fromSite': 'B', 'plantId': 'C'}, 'divisionId', '2'), {'divisionId': '2', 'fromSite': 'B', 'plantId': ''}),
        ('번갈아 순서', interleave([[1, 2, 3], [4]]), [1, 4, 2, 3]),
        ('좁힌 조건 1행', (nw[0]['companyId'], nw[0]['divisionId']), ('HQ00', '81')),
        ('좁힌 조건 여러 값 2개', any(x['divisionId'] == '81,40' for x in nw), True),
        ('빈 표시 값은 좁히지 않음', any(x['divisionId'] == '-' for x in nw), False),
        ('화면 글 SELECT ALL', ui_cond({'divisionId': '81,40'}, [], info)[0][0]['text'], 'SELECT ALL'),
        ('화면 후보에 없는 값', ui_cond({'companyId': 'ZZ'}, [], info)[1], False),
        ('대표 조건', (pk['rows_0'], pk['rows_1'], pk['rows_2'], pk['rows_3'], pk['rows_5plus'], pk['rows_1plus'], pk['save_test']), ('1', '2', '4', '3', '5', '5', '3')),
        ('저장 PROC 없는 시트 = 저장 시험 조건 없음', picks([T('1', 'base', 9)], False)['save_test'], None),
        ('대표 조건 없음', set(picks([T('1', 'one', None)]).values()), {None}),
        ('재사용 24시간 안', reusable(old, fp, t0)[0], True),
        ('재사용 24시간 지남', reusable(old, fp, t0 + datetime.timedelta(hours=13))[0], False),
        ('재사용 PKG 바뀜', reusable(old, dict(fp, ddl={'A': 2}), t0), (False, '바뀐 것 ddl')),
        ('재사용 잰 조건 0건', reusable(dict(old, sheets={'M': {'tried': [{'rows': None}]}}), fp, t0)[0], False),
        ('상태 커서 오류', status_note(['RESULT_CODE', 'MSG'], ['E', 'ORA-1']), '상태 커서 RESULT_CODE=E MSG=ORA-1'),
        ('상태 커서 정상', status_note(['RESULT_CODE'], ['0']), ''),
        ('md 시나리오·미측정 표기', ('| M | 1행 | Company=A | 1 |' in md, '| AE/00 | A | 미측정 |' in md), (True, True)),
    ]
    import tempfile
    with tempfile.TemporaryDirectory() as tb:  # 인덱스에 없는 임시 폴더 1개
        for n in ('AAA0001', 'ZZZ9999'): os.makedirs(os.path.join(tb, n))
        with open(os.path.join(tb, '_index.csv'), 'w', encoding='utf-8') as f: f.write('page_key,menu_id,screen_dir\na/b,AAA0001,screens/AAA0001\n')
        ix = (bool(indexed_screen_dir('AAA0001', tb)), indexed_screen_dir('ZZZ9999', tb), indexed_screen_dir('QQQ0000', tb).endswith('QQQ0000'))
    cases.append(('화면 인덱스에 없는 폴더 읽지 않음 · 인덱스 행 폴더 읽음 · 없는 폴더는 종전대로', ix, (True, '', True)))
    bad = 0
    for n, got, want in cases:
        k = got == want; bad += 0 if k else 1
        print(f"{'OK ' if k else 'NG '} {n}" + ('' if k else f' → {got}(기대 {want})'))
    print(f'{len(cases) - bad}/{len(cases)}')
    return 1 if bad else 0


def main():
    for s in (sys.stdout, sys.stderr):
        try: s.reconfigure(encoding='utf-8')
        except Exception: pass  # noqa: BLE001
    if '--selftest' in sys.argv: return selftest()
    a = sys.argv[1:]
    if not a or a[0].startswith('-'):
        print(__doc__); return 2
    mid = a[0].upper(); opt = lambda k, d: int(a[a.index(k) + 1]) if k in a else d  # noqa: E731
    budget, call_sec, t0 = opt('--budget', 180), opt('--call-sec', 30), time.time()
    if not os.path.isdir(P('Doc', 'verify', mid)): print(f'[cond_plan] {mid}: Doc/verify/{mid} 없음'); return 3
    inp = load_inputs(mid); targets, skipped = [], []
    for proc, sheets in inp['meta'].items():
        for s in sheets:
            (skipped.append({'sheet': s, 'proc': proc, 'why': '쓰기 이름 PROC, 실행 안 함'}) if is_write_name(proc) else targets.append((proc, s)))
    if not targets: print(f'[cond_plan] {mid}: proc_meta.csv SEARCH PROC 0건'); return 3
    pops, psk = popup_targets(inp['facts'], mid, inp['pm'], inp['pairs'], set(inp['meta']))
    skipped += psk
    print(f"[cond_plan] {mid}: 팝업 조회 PROC {len(pops)}건{' · ' + ', '.join(x['proc'] + '(' + x['sheet'] + ')' for x in pops) if pops else ''} · 짝 없음 {len(psk)}건{'' if inp['facts'] is not None else ' · 팝업 사실 파일 없음'}")
    rn = Runner(t0 + budget - 5, call_sec)  # 5초 = 마무리(파일 쓰기)
    jp = os.path.join(inp['vd'], 'cond_plan.json')
    try:
        fp = {'ver': VER, 'ddl': rn.ddl_times([p for p, _ in targets] + [x['proc'] for x in pops]), 'combo': combo_fp(inp),
              'popup': fp_hash([[x['proc'], x['sheet'], x['labels']] for x in pops])}
        ok, why = reusable(sdc.rj(jp), fp)
        if ok and '--force' not in a: print(f'[cond_plan] {mid}: 재사용({why}) · Doc/verify/{mid}/cond_plan.json'); return 0
        print(f'[cond_plan] {mid}: 측정 시작 {now()} · 시트 {len(targets)} · 팝업 시트 {len(pops)} · {"--force" if ok else why}')
        out = {'menu_id': mid, 'at': now(), 'sec': 0, 'calls': 0, 'fp': fp, 'limits': {'budget_sec': budget, 'call_sec': call_sec, 'row_cap': CAP}, 'sqllog_at': inp['sq_at'], 'procs_run': {}, 'skipped': skipped, 'sheets': {}}
        # 바꿔 볼 조건이 없는 시트(달력 등)는 금방 끝나므로 남은 시간을 남은 시트 수로 나눈다 · 팝업 조회 시트는 메인 시트 뒤
        allt = [(p, s, None) for p, s in targets] + [(x['proc'], x['sheet'], x) for x in pops]
        for i, (proc, s, pop) in enumerate(allt):
            st = time.time(); share = max(0, (rn.deadline - st) / (len(allt) - i))
            print(f"[{proc}] {'팝업 ' if pop else ''}시트 {s} · 시간 {share:.0f}초")
            name = s if s not in out['sheets'] else f'{s} ({proc})'
            out['sheets'][name] = plan_sheet(rn, mid, proc, s, inp, st, share, pop)
    except Exception as e:  # noqa: BLE001
        if 'out' not in locals(): print(f'[cond_plan] {mid}: DB 접속·조회 실패 {dbconn.mask(str(e))[:200]}'); return 3
        raise
    finally: rn.close()
    out['sec'] = round(time.time() - t0, 1); out['calls'] = sum(rn.procs.values()); out['procs_run'] = dict(rn.procs)
    write(jp, json.dumps(out, ensure_ascii=False, indent=1)); write(os.path.join(inp['vd'], 'cond_plan.md'), make_md(out))
    for s, sh in out['sheets'].items(): print(f"[cond_plan] {s}: 잰 조건 {sh['measured']} · 미측정 {sh['unmeasured']} · 행 1 이상 {sum((t['rows'] or 0) > 0 for t in sh['tried'])} · 대표 {sh['picks']}")
    print(f"[cond_plan] {mid}: 실행 PROC {out['procs_run']} · 쓰기 이름 PROC 실행 {sum(n for p, n in rn.procs.items() if is_write_name(p))}건 · 소요 {out['sec']}초 → Doc/verify/{mid}/cond_plan.json·.md")
    return 0


if __name__ == '__main__':
    sys.exit(main())
