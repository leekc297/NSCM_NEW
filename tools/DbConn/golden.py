# -*- coding: utf-8 -*-
"""
golden — As-is SP(MSSQL) 와 To-Be PKG.PROC(Oracle) 를 같은 파라미터로 실행해 결과셋을 대조한다.
  python golden.py                 golden_cases.csv 전체(GET 만; SAVE 류는 --write 없으면 건너뜀)
  python golden.py DMF0003         화면 하나
  python golden.py --case DMF0003:DMF0003_GET_BUCKET_TYPE_CODE
  옵션 --write : SAVE 류도 실행(To-Be 는 실행 후 ROLLBACK, As-is 는 readOnly 접속이라 실행 자체를 거부)
  출력: Doc\golden\<screen>\<sp>.md (컬럼/행수/키별 차이), Doc\golden\_summary.csv, _summary.md
판정: PASS(행수·컬럼·값 일치) / COLS(컬럼 차이) / ROWS(행수 차이) / DIFF(값 차이) / ERR(실행 오류) / SKIP
컬럼 비교는 대소문자·언더스코어 무시(camel ↔ snake). 숫자는 소수 6자리 반올림, 날짜는 'YYYY-MM-DD HH:MM:SS' 문자열.
2026-11-06(플랜 2-3): 스크립트 본문을 main() 으로 감쌌다 — import 하면 전체가 실행되던 구조(a1_live.py:121 사고) 해소. run_asis/run_tobe/compare 를 diff_verify.py 가 재사용한다.
  compare() 의 keys/norm/alias/rs_map 인자는 기본값(None)이면 종전과 같은 동작(차등 검증 단계가 키 기반 비교를 넘긴다).
"""
import sys as _sys
try: _sys.stdout.reconfigure(encoding='utf-8', errors='replace'); _sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
import sys, os, csv, json, re, datetime, decimal
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dbconn
import collections
import time as _time
HERE = os.path.dirname(os.path.abspath(__file__))
# 2026-12-03 VMO 20261202234728_SELF: 프로젝트 루트, harness.json = vibe_ctx(dbconn 이 import, NSCM = 종전 HERE/../.. 와 tools/Harness/harness.json). import 실패 = 종전 계산
try:
    HARNESS_JSON = dbconn._vc.harness_file()
except Exception:
    HARNESS_JSON = os.path.join(os.path.dirname(HERE), 'Harness', 'harness.json')
HARNESS_DIR = os.path.dirname(HARNESS_JSON)
ROOT = dbconn.ROOT
H = json.load(open(HARNESS_JSON, encoding='utf-8-sig'))
try:  # 2026-12-16 VMO 20261213154425_SELF: 경로 키 상대 값 = 프로젝트 루트 기준 절대 경로
    H = dbconn._vc.abs_harness_paths(H, dbconn.ROOT)
except AttributeError:
    pass
OUT_DIR = os.path.join(os.path.dirname(H['genOutDir']), 'golden')
MAX_ROWS = 200000  # 2026-10-28: 5000 상한이 양쪽의 '앞 5000행' 창을 달리 잘라 395/395행 허위 차이를 만들던 결함 — 전량 비교(상한 도달 시 md 에 표기)

def nkey(c): return re.sub(r'[^a-z0-9]', '', str(c).lower())
def nval(v):
    if v is None: return ''
    if isinstance(v, (float, decimal.Decimal)): return f'{round(float(v), 6):.6f}'.rstrip('0').rstrip('.')
    if isinstance(v, (datetime.datetime, datetime.date)): return v.strftime('%Y-%m-%d %H:%M:%S')[:19] if isinstance(v, datetime.datetime) else v.strftime('%Y-%m-%d')
    if hasattr(v, 'read'): v = v.read()
    s = str(v).strip()
    return s

def run_asis(cx, sp, params):
    _LAST_ASIS['sp'] = sp  # 2026-11-25 T545: compare() 가 AS-IS ORDER BY 키를 찾는 데 쓴다(diff_verify 는 sort_keys 를 넘기지 않음)
    cur = cx.cursor()
    ps = list(params.items())
    sql = f"EXEC dbo.[{sp}] " + ', '.join(f'@{k}=?' for k, _ in ps)
    cur.execute(sql, [v for _, v in ps]) if ps else cur.execute(f"EXEC dbo.[{sp}]")
    sets = []
    while True:
        if cur.description:
            cols = [d[0] for d in cur.description]
            rows = cur.fetchmany(MAX_ROWS)
            sets.append((cols, [[nval(v) for v in r] for r in rows]))
        try:
            if not cur.nextset(): break
        except Exception as e:  # 2026-11-11 T239: SQLSTATE 01003(집계에서 NULL 제외 경고)은 오류가 아니다 — 경고를 넘기고 다음 결과셋으로(다른 예외는 그대로)
            if '01003' not in str(e): raise
    return sets

def run_tobe(cx, proc, params):
    import oracledb
    cur = cx.cursor()
    pkg, _, name = proc.rpartition('.')
    cur.execute("""SELECT ARGUMENT_NAME, IN_OUT, DATA_TYPE, POSITION FROM ALL_ARGUMENTS
                    WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND NVL(PACKAGE_NAME,'~')=NVL(:p,'~') AND DATA_LEVEL=0 AND ARGUMENT_NAME IS NOT NULL ORDER BY POSITION""",
                n=name.upper(), p=(pkg.upper() or None))
    sig = cur.fetchall()
    if not sig: raise RuntimeError(f'ALL_ARGUMENTS 에 {proc} 없음')
    lp = {nkey(k): v for k, v in params.items()}
    call, outs, missing = [], [], []
    for argn, inout, dt, pos in sig:
        if 'OUT' in inout and dt == 'REF CURSOR':
            v = cur.var(oracledb.DB_TYPE_CURSOR); outs.append((argn, v)); call.append(v)
        else:
            k = nkey(re.sub(r'^P_', '', argn))
            val = lp.get(k, lp.get(nkey(argn)))
            if val is None:  # 이름이 조금 다른 인자(AS-IS p_valid ↔ TO-BE P_VALID_YN) — 접두 일치로 잇는다(2026-10-26)
                cand = [v for k2, v in lp.items() if k2 and (k.startswith(k2) or k2.startswith(k))]
                val = cand[0] if len(cand) == 1 else None
            if val is None: missing.append(argn); val = None
            if dt in ('NUMBER', 'PLS_INTEGER', 'BINARY_INTEGER') and val not in (None, ''): val = float(val) if '.' in str(val) else int(val)
            call.append(val)
    cur.callproc(proc, call)
    sets = []
    for argn, v in outs:
        rc = v.getvalue()
        if rc is None: sets.append((argn, [], [])); continue
        cols = [d[0] for d in rc.description]
        rows = rc.fetchmany(MAX_ROWS)
        sets.append((argn, cols, [[nval(x) for x in r] for r in rows]))
    return sets, missing

def _rows_of(sets):
    try: return sum(len(x[-1]) for x in (sets or []) if not (len(x) == 3 and re.search(r'RESULT_CURSOR$', str(x[0])))) if sets else ''  # TO-BE 상태 커서(O_RESULT_CURSOR 1행)는 건수에서 제외(2026-10-28: 5000↔5001 · 1↔2 허위 건수 차이)  # AS-IS (cols, rows) · TO-BE (name, cols, rows) 모두 마지막 원소가 행
    except Exception: return ''

SENTINEL = ('', '-', '/')  # 빈 값 센티널(AS-IS '' ↔ TO-BE '-'/'/') 은 같은 값으로 본다(2026-10-15 지시)
def snorm(v): return '' if v in SENTINEL else v
ORDERPROF = []  # compare() 가 결과셋별 데이터 기준(공통/전용)·실제 순서 대조를 쌓는다 → <sp>.order.csv (A6 실측 순서 · A1 데이터 기준)
# 2026-11-25 T545 (SCP0005 AD-9d969364·AD-dc3e6a42·AD-80df7337 A6 '공통·유일 행 상대 순서' 허위 DIFF):
#   종전 _order_check 는 공통·유일 행 전체의 순서를 비교해 AS-IS ORDER BY 키가 같은 행(동률 · 예 운송방식만 다른 route 196 SEA ↔ 88 AIR)의
#   배치 차이까지 불일치로 셌다. AS-IS 는 동률 행의 순서를 정하지 않는다 → AS-IS ORDER BY 키를 알면 키 값 묶음의 순서만 비교한다(묶음 안 = 집합).
#   키 원천 = Doc/asisfacts/screens/*/sort_rules.csv(kind=SQL · depth 0) · 키 목록이 1종이고 분기 가드가 없을 때만 · 키가 결과 칸에 다 있을 때만. 아니면 종전 비교.
_SORTKEYS = {}
_LAST_ASIS = {'sp': ''}  # T545: run_asis 가 마지막으로 실행한 AS-IS SP — compare() 호출자가 sort_keys 를 넘기지 않을 때(diff_verify) 키를 찾는 데 쓴다


def asis_order_keys(sp):
    """T545 AS-IS SP 결과 ORDER BY 키 목록 · 못 정하면 None(행 없음 · 가드 분기 · 키 목록 여러 종 · 'ORDER BY 없음' 행 섞임)"""
    k = (sp or '').split('.')[-1].strip('[]').upper()
    if not k:
        return None
    if k in _SORTKEYS:
        return _SORTKEYS[k]
    import glob as _g
    lists, bad = set(), False
    for f in _g.glob(os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', '*', 'sort_rules.csv')):
        try:
            with open(f, encoding='utf-8-sig', newline='') as fh:
                for r in csv.DictReader(fh):
                    if (r.get('kind') or '') != 'SQL' or (r.get('sp') or '').upper() != k or str(r.get('depth') or '0') != '0':
                        continue
                    ks = tuple(x.strip().upper() for x in (r.get('keys') or '').split(',') if x.strip())
                    if not ks or (r.get('guard') or '').strip():
                        bad = True; continue
                    lists.add(ks)
        except (OSError, csv.Error):
            continue
    _SORTKEYS[k] = list(next(iter(lists))) if (len(lists) == 1 and not bad) else None
    return _SORTKEYS[k]


def _key_index(sort_keys, common):
    """T545 ORDER BY 키 → 공통 칸 위치 목록 · 키 하나라도 결과 칸에 없으면 None"""
    if not sort_keys:
        return None
    pos = {k: i for i, k in enumerate(common)}
    kk = [nkey(re.sub(r'(?i)\s+(ASC|DESC)$', '', s.strip()).split('.')[-1]) for s in sort_keys]
    return [pos[x] for x in kk] if kk and all(x in pos for x in kk) else None


def _order_check(setno, a, t, ac, tc, common, ai, ti, md, sort_keys=None):
    """같은 인자로 받은 두 결과의 ① 데이터 기준(공통·한쪽 전용 행) ② 공통·유일 행의 상대 순서 — 2026-10-28 사용자: 'AS-IS 와 TO-BE 의 데이터가 조회되는 기준이 달라 비교 불가 → 정합검증에 추가'
    2026-11-25 T545: sort_keys(AS-IS ORDER BY 키) 가 결과 칸에 다 있으면 공통·유일 행의 '키 값' 순서만 비교한다(키 동률 묶음 안 순서는 AS-IS 미정 = 집합)"""
    A = [tuple(r[j] for j in ai) for r in a[1]]; T = [tuple(r[j] for j in ti) for r in t[2]]
    An = [tuple(snorm(v) for v in r) for r in A]; Tn = [tuple(snorm(v) for v in r) for r in T]
    ca, ct_ = collections.Counter(An), collections.Counter(Tn)
    both = [k for k in ca if k in ct_]
    common_rows = sum(min(ca[k], ct_[k]) for k in both)
    uniq = {k for k in both if ca[k] == 1 and ct_[k] == 1}
    seqA = [k for k in An if k in uniq]; seqT = [k for k in Tn if k in uniq]
    kix = _key_index(sort_keys, common)
    basis, tie_note = '행 전체', ''
    if kix is not None:  # T545 키 값 순서 비교 — 키가 다른 자리에서 갈리면 그대로 DIFF(FAIL)
        seqA = [tuple(r[i] for i in kix) for r in seqA]; seqT = [tuple(r[i] for i in kix) for r in seqT]
        _tg = collections.Counter(seqA)
        _ties = [n for n in _tg.values() if n > 1]
        basis = 'AS-IS ORDER BY 키 ' + ','.join(sort_keys)
        tie_note = f" · {basis} 기준 · 키 동률 묶음 {len(_ties)}개({sum(_ties)}행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교"
    first = next((i for i in range(min(len(seqA), len(seqT))) if seqA[i] != seqT[i]), -1)
    # 센티널 차이 — 같은 행(정규화 일치)에서 원값이 ''↔'-'/'/' 로 다른 컬럼과 행수(AS-IS '' 행이 MSSQL 에서는 '-' 행보다 앞에 정렬되므로 순서 차이의 원인이 된다)
    rawA = {}; rawT = {}
    for r, rn in zip(A, An):
        if rn in uniq: rawA[rn] = r
    for r, rn in zip(T, Tn):
        if rn in uniq: rawT[rn] = r
    sent_cnt = collections.Counter()
    for k in uniq:
        ra, rt = rawA[k], rawT[k]
        for idx in range(len(common)):
            if ra[idx] != rt[idx] and ra[idx] in SENTINEL and rt[idx] in SENTINEL: sent_cnt[ac[common[idx]]] += 1
    sent_cols = [f"{c}({n}행 AS-IS '{next(rawA[k][common.index(nkey(c))] for k in uniq if rawA[k][common.index(nkey(c))] != rawT[k][common.index(nkey(c))])}'↔TO-BE '{next(rawT[k][common.index(nkey(c))] for k in uniq if rawA[k][common.index(nkey(c))] != rawT[k][common.index(nkey(c))])}')" for c, n in sent_cnt.most_common(6)]
    # NULL/빈 값 정렬 위치 — MSSQL 은 '' 를 맨 앞, Oracle 은 ''=NULL 을 맨 뒤(NULLS LAST)에 둔다(2026-10-28 SCP0007 CUSTOMER 110행 실측) → 같은 ORDER BY 라도 실제 순서가 달라지는 원인
    null_cols = []
    for idx, k in enumerate(common):
        ea = [i for i, r in enumerate(A) if r[idx] == '']; et = [i for i, r in enumerate(T) if r[idx] == '']
        if len(ea) >= 2 and len(et) >= 2 and len(ea) < len(A) and len(et) < len(T):
            ra = sum(ea) / len(ea) / max(1, len(A) - 1); rt = sum(et) / len(et) / max(1, len(T) - 1)
            if (ra < 0.35 and rt > 0.65) or (ra > 0.65 and rt < 0.35): null_cols.append(f"{ac[k]}(빈 값 {len(ea)}행 AS-IS {'앞' if ra < 0.5 else '뒤'}↔TO-BE {'앞' if rt < 0.5 else '뒤'})")
    cap = len(a[1]) >= MAX_ROWS or len(t[2]) >= MAX_ROWS
    verdict = 'NA' if len(uniq) < 2 else ('PASS' if first < 0 and len(seqA) == len(seqT) else 'DIFF')
    ex = ''
    if first >= 0:
        ex = f"r{first}: AS-IS={[x[:20] for x in seqA[first][:6]]} ↔ TO-BE={[x[:20] for x in seqT[first][:6]]}"
    md.append(f"- 데이터 기준: 공통 {common_rows}행 · AS-IS 전용 {len(A) - common_rows}행 · TO-BE 전용 {len(T) - common_rows}행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급){' · ⚠ 행 상한 ' + str(MAX_ROWS) + ' 도달' if cap else ''}")
    md.append(f"- 실제 순서(공통·유일 {len(uniq)}행의 상대 순서{tie_note}): " + ('일치' if verdict == 'PASS' else ('불일치 — 첫 차이 ' + ex) if verdict == 'DIFF' else '비교 불가(공통 행 2 미만)')
              + (f" · 센티널 차이 컬럼 {', '.join(sent_cols[:6])} — 빈 값 표기가 달라 정렬 위치가 달라질 수 있음(TO-BE 센티널 정책 2026-10-15)" if sent_cols else '')
              + (f" · NULL 정렬 위치 차이 {', '.join(null_cols[:4])} — MSSQL '' 맨 앞 ↔ Oracle NULL 맨 뒤(NULLS LAST): PKG ORDER BY 에 NULLS FIRST 또는 NVL 센티널 적용 대상" if null_cols else ''))
    ORDERPROF.append({'set': setno, 'asis_rows': len(A), 'tobe_rows': len(T), 'common_rows': common_rows, 'asis_only': len(A) - common_rows, 'tobe_only': len(T) - common_rows,
                      'uniq_rows': len(uniq), 'order': verdict, 'first_mismatch': ex[:400], 'sentinel_cols': ','.join(sent_cols), 'null_order_cols': ','.join(null_cols), 'capped': 'Y' if cap else '',
                      'order_basis': basis})  # T545 순서 비교 기준(행 전체 / AS-IS ORDER BY 키)


def unnamed_cols(a, t_cols):
    """2026-12-02 T818(SSP0005 SCM0001_GET_SCP_PERIOD 'To-Be 에만 있는 컬럼 PERIOD'): AS-IS 식 결과(SELECT A + ':' + B)는 칸 이름이 없다(빈 글자).
    칸 수가 같고 이름 없는 칸의 같은 자리 TO-BE 이름이 AS-IS 다른 칸 이름과 겹치지 않으면 그 이름으로 본다. 아니면 그대로"""
    cols = list(a[0])
    if len(cols) != len(t_cols) or all(str(c or '').strip() for c in cols):
        return a
    used = {nkey(c) for c in cols if str(c or '').strip()}
    out = [c if str(c or '').strip() else (t_cols[j] if nkey(t_cols[j]) not in used else c) for j, c in enumerate(cols)]
    return (out,) + tuple(a[1:])


def compare(a_sets, t_sets, *, keys=None, norm=None, alias=None, rs_map=None, sort_keys=None):
    """As-is 결과셋 i ↔ To-Be O_RC{i} (O_RESULT_CURSOR 는 상태용이라 제외). 반환 (판정, 상세 md 라인)
    keys/norm/alias/rs_map (2026-11-06 플랜 2-3 · 차등 검증 전용 · 기본 None = 종전 동작):
      keys   {set_no: [업무 키 컬럼(nkey)]} — 주어지면 그 키로 같은 행을 잇는다(자동 복합 키 대신)
      norm   {nkey 컬럼 정규식: {'num_scale','trim','upper','date_fmt','sentinel_class'}} — 컬럼별 정규화(diff_verify 가 norm_rules.csv 에서 만든다)
      alias  [(정규식, 치환)] — 동적 컬럼명(M_yyyymm 등) 정규화
      rs_map {asis_set_no: tobe_cursor_name} — 결과셋 짝(기본 서수)
    sort_keys (2026-11-25 T545) AS-IS ORDER BY 키 목록 · None = 마지막 run_asis SP 의 sort_rules 키 · [] = 키 없이 종전 비교 · AS-IS 결과셋이 1개일 때만 쓴다"""
    if sort_keys is None:
        sort_keys = asis_order_keys(_LAST_ASIS['sp'])
    if len(a_sets or []) != 1:
        sort_keys = None  # T545: 결과셋이 여럿이면 ORDER BY 가 어느 셋 것인지 증명 못 함 → 종전 비교
    t_data = [s for s in t_sets if not re.search(r'RESULT_CURSOR$', s[0])]
    if rs_map:  # 결과셋 짝을 이름으로 지정(서수 대신)
        by_name = {s[0].upper(): s for s in t_data}
        t_data = [by_name.get(str(rs_map.get(i + 1, '')).upper()) for i in range(len(a_sets))]
    md, verdict = [], 'PASS'
    n = max(len(a_sets), len(t_data))
    for i in range(n):
        a = a_sets[i] if i < len(a_sets) else None
        t = t_data[i] if i < len(t_data) else None
        md.append(f"\n### 결과셋 {i+1}  As-is {len(a[1]) if a else '-'}행 ↔ To-Be {t[0] if t else '-'} {len(t[2]) if t else '-'}행")
        if not a or not t: verdict = 'ROWS'; md.append('- 한쪽에만 결과셋이 있음'); continue
        if alias or norm:
            a, t = _apply_norm(a, t, alias, norm)
        a = unnamed_cols(a, t[1])  # T818
        ac, tc = {nkey(c): c for c in a[0]}, {nkey(c): c for c in t[1]}
        only_a, only_t = [ac[k] for k in ac if k not in tc], [tc[k] for k in tc if k not in ac]
        common = [k for k in ac if k in tc]
        if only_a or only_t:
            verdict = 'COLS' if verdict == 'PASS' else verdict
            md.append(f"- As-is 에만 있는 컬럼: {', '.join(only_a) or '-'}"); md.append(f"- To-Be 에만 있는 컬럼: {', '.join(only_t) or '-'}")
        if len(a[1]) != len(t[2]):
            verdict = 'ROWS' if verdict in ('PASS', 'COLS') else verdict; md.append(f"- 행수 불일치 {len(a[1])} ↔ {len(t[2])}")
        # 값 비교: 공통 컬럼 기준으로 행을 정렬된 튜플 집합으로 비교(순서 무관)
        ai = [a[0].index(ac[k]) for k in common]; ti = [t[1].index(tc[k]) for k in common]
        A = sorted(tuple(r[j] for j in ai) for r in a[1]); T = sorted(tuple(r[j] for j in ti) for r in t[2])
        if A != T:
            verdict = 'DIFF'
            sa, st = set(A), set(T)
            da, dt = [r for r in A if r not in st][:10], [r for r in T if r not in sa][:10]
            md.append(f"- 값 차이: As-is 전용 {len(sa-st)}행 / To-Be 전용 {len(st-sa)}행 (공통 컬럼 {len(common)})")
            md.append('| 측 | ' + ' | '.join(ac[k] for k in common[:12]) + ' |'); md.append('|---' * (min(12, len(common)) + 1) + '|')
            for r in da: md.append('| A | ' + ' | '.join(str(x)[:30] for x in r[:12]) + ' |')
            for r in dt: md.append('| T | ' + ' | '.join(str(x)[:30] for x in r[:12]) + ' |')
        elif not only_a and not only_t and len(a[1]) == len(t[2]):
            md.append('- 일치')
        _order_check(i + 1, a, t, ac, tc, common, ai, ti, md, sort_keys=sort_keys)  # 데이터 기준 · 실제 순서(2026-10-28) · T545 AS-IS ORDER BY 키 기준
        # A7 컬럼별 결과 값 (2026-10-27) — DEV↔사내 데이터가 달라 행 값 직접 비교는 차이가 많다 → 데이터 무관 판정 2가지
        #   ① 공란 컬럼: AS-IS 에 값이 있는 컬럼이 TO-BE 전 행 공란이면 FAIL (예: DM-169 Version 컬럼 공란)
        #   ② 같은 키 행 대조: 키 후보 복합 키로 겹치는 행의 컬럼별 불일치 — 1행이라도 있으면 REVIEW(예시 포함)
        def filled(rows_, j):
            return sum(1 for r in rows_ if nval(r[j]) not in ('', '-', '/')) / max(len(rows_), 1)  # 센티널 '-'·'/' = 공란
        # 키 = 키 후보(_ID·CODE·NO·YYYYMMDD·이름) 컬럼을 고유값 많은 순으로 더해 AS-IS 행이 유일해지는 복합 키(EG040 · 2026-11-02 — 단일 키는 복합 키 화면에서 대조 행 0)
        keyc = []
        given = [k for k in ((keys or {}).get(i + 1) or []) if k in ac and k in tc]  # 2026-11-06 차등 검증: 업무 키 지정(양쪽에 있는 것만)
        def _uniq(cols_):
            ja_ = [a[0].index(ac[x]) for x in cols_]
            return len({tuple(nval(r[j]) for j in ja_) for r in a[1]}) / max(len(a[1]), 1)
        if given and a[1] and _uniq(given) < 0.99:  # 지정 키가 유일하지 않으면(SCP0016 KEY_IDX 452행→78키 실측) 후보 컬럼을 더해 유일해질 때까지 확장
            kc = [k for k in common if k not in given and re.search(r'(id|code|no|yyyymmdd|name|type|measure|site|idx|seq)$', k)]
            kc.sort(key=lambda k: -len({nval(r[a[0].index(ac[k])]) for r in a[1]}))
            ext = list(given)
            for k in kc[:8]:
                ext.append(k)
                if _uniq(ext) >= 0.99: break
            given = ext if _uniq(ext) >= 0.99 else []  # 확장해도 유일하지 않으면 지정 키를 버리고 자동 복합 키로
        if given:
            keyc = given
        elif a[1]:
            kc = [k for k in common if re.search(r'(id|code|no|yyyymmdd|name|type|measure|site)$', k)]
            kc.sort(key=lambda k: -len({nval(r[a[0].index(ac[k])]) for r in a[1]}))
            for k in kc[:8]:
                keyc.append(k)
                ja_ = [a[0].index(ac[x]) for x in keyc]
                if len({tuple(nval(r[j]) for j in ja_) for r in a[1]}) / len(a[1]) >= 0.99:
                    break
            else:
                keyc = []  # 8개로도 유일하지 않으면 같은 행을 특정할 수 없다
        amap = tmap = {}
        if keyc:
            ka, kt = [a[0].index(ac[k]) for k in keyc], [t[1].index(tc[k]) for k in keyc]
            amap = {tuple(nval(r[j]) for j in ka): r for r in a[1]}
            tmap = {tuple(nval(r[j]) for j in kt): r for r in t[2]}
        both = [k for k in amap if k in tmap]
        # 2026-11-06 차등 검증용 키 기반 요약(set 단위) — 공통행(키 양쪽 존재)·단독행·불일치 셀(키 컬럼 제외)·예시 ≤50
        kp = {'set': i + 1, 'key_source': 'given' if given else ('auto' if keyc else ''), 'keys': '+'.join(ac[k] for k in keyc), 'asis_rows': len(a[1]), 'tobe_rows': len(t[2]),
              'key_rows': len(both), 'asis_only_keys': (len(amap) - len(both)) if keyc else '', 'tobe_only_keys': (len(tmap) - len(both)) if keyc else '', 'diff_cells': 0, 'examples': []}
        if keyc:
            for k in common:
                if k in keyc: continue
                ja, jt = a[0].index(ac[k]), t[1].index(tc[k])
                for kk in both:
                    va, vt = nval(amap[kk][ja]), nval(tmap[kk][jt])
                    if va != vt and snorm(va) != snorm(vt):  # 2026-11-11 T239: 빈 값 센티널(''·'-'·'/')끼리는 같은 값(2026-10-15 지시) — 행 집합 비교엔 있었고 키 기반 셀 비교엔 빠져 SCP0005 150셀이 DIFF
                        kp['diff_cells'] += 1
                        if len(kp['examples']) < 50: kp['examples'].append({'key': '|'.join(str(x) for x in kk), 'column': ac[k], 'asis': va[:80], 'tobe': vt[:80]})
        KEYPROF.append(kp)
        for k in common:
            ja, jt = a[0].index(ac[k]), t[1].index(tc[k])
            fa, ft = filled(a[1], ja), filled(t[2], jt)
            # 2026-11-25 T643(SCP0005 V-6e159871 A7 'a_port_name·shipping_company·lt_type ''↔'/'' 확인 필요 3): 키 기반 셀 비교(T239)에 넣은 센티널 동치를
            #   컬럼 프로파일 불일치 계산에는 넣지 않아 AS-IS '' ↔ TO-BE '/'(TO-BE 룰 CR-020 · NOT NULL 빈 값 = '/') 가 같은 키 값 다름으로 잡혔다
            misk = [kk for kk in both if nval(amap[kk][ja]) != nval(tmap[kk][jt]) and snorm(nval(amap[kk][ja])) != snorm(nval(tmap[kk][jt]))]; mis = len(misk)
            mex = ' 예: ' + ' / '.join(f"{'|'.join(str(x)[:18] for x in kk[:3])}: '{str(nval(amap[kk][ja]))[:18]}'↔'{str(nval(tmap[kk][jt]))[:18]}'" for kk in misk[:2]) if misk else ''
            if fa >= 0.05 and ft == 0 and len(t[2]) > 0:
                v, note = 'FAIL', f"공란 컬럼 — AS-IS 값 있음 {fa:.1%} ↔ TO-BE 전 행 공란"
            elif fa > 0 and ft == 0 and len(t[2]) > 0:
                v, note = 'REVIEW', f"AS-IS 소수 행만 값 있음({fa:.2%}) ↔ TO-BE 전 행 공란 — DEV·사내 데이터 차이일 수 있음(같은 키 행 확인)"
            elif len(both) >= 1 and mis >= 1 and k not in keyc:  # 소수 행 차이도 근거와 함께 남긴다 — DEV↔사내 데이터 차이일 수 있어 FAIL 로 단정하지 않는다
                v, note = 'REVIEW', f"같은 키({'+'.join(keyc[:4])}) {len(both)}행 중 {mis}행 값 다름({mis / len(both):.0%}){mex}"
            else:
                v, note = 'PASS', f"채움 AS-IS {fa:.0%} ↔ TO-BE {ft:.0%}" + (f" · 같은 키 {len(both)}행 중 다름 {mis}" if both else '')
            COLPROF.append({'set': i + 1, 'column': ac[k], 'asis_fill': f"{fa:.3f}", 'tobe_fill': f"{ft:.3f}", 'key_rows': len(both), 'mismatch': mis, 'verdict': v, 'note': note,
                            'key_source': 'given' if given else ('auto' if keyc else ''), 'keys': '+'.join(keyc)})
        empties = [p['column'] for p in COLPROF if p['set'] == i + 1 and p['verdict'] == 'FAIL']
        if empties:
            md.append(f"- A7 공란 컬럼(AS-IS 값 있음 · TO-BE 전 행 공란): {', '.join(empties)}")
    return verdict, md


def _apply_norm(a, t, alias, norm):
    """차등 검증 전용(2026-11-06): 컬럼명 별칭(alias: [(정규식, 치환)]) · 컬럼별 값 정규화(norm: {컬럼 nkey 정규식: 규칙}) 를 양쪽 결과셋에 같게 적용. 기본 호출에선 쓰지 않는다."""
    def ren(c):
        s = str(c)
        for rx, rep in (alias or []):
            s2 = re.sub(rx, rep, s)
            if s2 != s: return s2
        return s
    def rule_for(c):
        k = nkey(c)
        for rx, rule in (norm or {}).items():
            try:
                if re.search(rx, k): return rule
            except re.error:
                continue
        return None
    def fix(v, rule):
        if rule is None: return v
        if (rule.get('compare') or 'Y').upper() == 'N': return ''  # 비교 제외 컬럼(감사 컬럼) — 양쪽을 빈 값으로 두어 불일치로 세지 않는다(norm_rules.csv compare=N)
        s = '' if v is None else str(v)
        if rule.get('trim', 'Y') == 'Y': s = s.strip()
        if rule.get('upper') == 'Y': s = s.upper()
        sc = rule.get('sentinel_class') or 'DATA'
        if sc == 'PK_NOTNULL' and s in ('', '/'): s = ''  # NOT NULL 키의 '/' 초기값 = 빈 값
        if sc == 'DATA' and s == 'NULL': s = ''
        if sc.startswith('EMPTY_DEFAULT:') and s in ('', 'NULL'): s = sc.split(':', 1)[1]  # 2026-11-07: AS-IS MSSQL 빈문자('') ≠ NULL 이라 ISNULL(x,'N') 기본값이 안 먹고 Oracle 은 ''=NULL → 'N' — 빈 값을 SP 기본값으로 맞춘다(SCP0037 INV_FLAG 64셀)
        ns = rule.get('num_scale')
        if ns not in (None, '') and re.fullmatch(r'-?\d+(\.\d+)?', s):
            try: s = f'{round(float(s), int(ns)):.{int(ns)}f}'.rstrip('0').rstrip('.') if int(ns) > 0 else str(int(round(float(s))))
            except ValueError: pass
        if rule.get('date_fmt') == 'day' and re.fullmatch(r'\d{4}-\d{2}-\d{2}( 00:00:00)?', s): s = s[:10]
        return s
    ac = [ren(c) for c in a[0]]; tcn = [ren(c) for c in t[1]]
    ra = [rule_for(c) for c in ac]; rt = [rule_for(c) for c in tcn]
    A = [[fix(v, ra[j]) for j, v in enumerate(r)] for r in a[1]]
    T = [[fix(v, rt[j]) for j, v in enumerate(r)] for r in t[2]]
    return (ac, A), (t[0], tcn, T)


COLPROF = []  # compare() 가 결과셋 공통 컬럼별 채움·불일치 프로파일을 쌓는다 → <sp>.cols.csv
KEYPROF = []  # compare() 가 결과셋별 키 기반 요약(공통행·단독행·불일치 셀·예시)을 쌓는다 — diff_verify.py 가 읽고 비운다(2026-11-06)
COLPROF_FN = ['set', 'column', 'asis_fill', 'tobe_fill', 'key_rows', 'mismatch', 'verdict', 'note', 'key_source', 'keys']
_fn = ['screen', 'case_id', 'kind', 'asis_sp', 'tobe_proc', 'verdict', 'asis_rows', 'tobe_rows', 'common_rows', 'asis_only', 'tobe_only', 'order']


# 2026-10-28: 화면별 병합 — 이번에 돌린 화면의 행만 바꾸고 다른 화면 행은 보존(화면마다 통째로 덮어써 다른 화면 골든 행이 사라지던 결함 · 창별 동시 실행 대비)
# 2026-11-06(사용자 지시 · 동시 실행 영향 차단): 화면별 요약 Doc/golden/<ID>/_summary.csv(정본 · 그 화면만) + 공용 색인 Doc/golden/_summary.csv
#   공용 색인은 잠금(_summary.lock) 안에서 읽고-합치고-원자 교체 — 두 화면이 거의 동시에 끝나면 나중에 쓴 쪽이 앞 화면 행을 지우던 경합 차단
#   읽는 쪽은 화면 폴더 요약을 먼저, 없으면 공용 색인(tools/Harness/verify/e2e_paths.golden_rows)
def _golden_replace(tmp, dst):
    for _i in range(41):
        try:
            os.replace(tmp, dst); return
        except PermissionError:
            if _i == 40: raise
            _time.sleep(0.25)


def _golden_write_csv(dst, rows):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    tmp = dst + f'.{os.getpid()}.tmp'
    with open(tmp, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=_fn); w.writeheader(); w.writerows([{k: s.get(k, '') for k in _fn} for s in rows])
    _golden_replace(tmp, dst)


def _golden_write_text(dst, text):
    tmp = dst + f'.{os.getpid()}.tmp'
    open(tmp, 'w', encoding='utf-8').write(text)
    _golden_replace(tmp, dst)


def _golden_md(rows):
    c = {k: sum(1 for s in rows if s['verdict'] == k) for k in ['PASS', 'COLS', 'ROWS', 'DIFF', 'ERR', 'SKIP']}
    md = [f"# 골든 테스트 요약 {datetime.datetime.now():%Y-%m-%d %H:%M}", '', ' · '.join(f'{k} {v}' for k, v in c.items()), '', '| 화면 | As-is SP | To-Be PROC | 판정 |', '|---|---|---|---|'] + [f"| {s['screen']} | {s['asis_sp']} | {s['tobe_proc']} | {s['verdict']} |" for s in rows]
    return c, '\n'.join(md) + '\n'


def write_summary(summary, only_case=None):
    """화면별 정본 + 공용 색인(잠금·원자 교체). diff_verify 는 쓰지 않는다(자기 폴더에 쓴다)."""
    _sp = os.path.join(OUT_DIR, '_summary.csv'); _ran = {s['screen'] for s in summary}
    _ran_case = {(s['screen'], s['case_id']) for s in summary}

    def _golden_stale(r):
        """이번 실행이 다시 판정한 행인가 — 화면 전체 실행은 그 화면 행 전부, --case 실행은 그 (화면, 케이스) 행만(종전: --case 도 화면 행 전부를 지웠다)"""
        return ((r.get('screen'), r.get('case_id')) in _ran_case) if only_case else (r.get('screen') in _ran)

    for _sc in sorted(_ran):  # 화면별 정본
        _rows_sc = [s for s in summary if s['screen'] == _sc]
        _pf = os.path.join(OUT_DIR, _sc, '_summary.csv')
        if only_case and os.path.exists(_pf):
            with open(_pf, encoding='utf-8-sig', newline='') as f:
                _rows_sc = [r for r in csv.DictReader(f) if not _golden_stale(r)] + _rows_sc
        _golden_write_csv(os.path.join(OUT_DIR, _sc, '_summary.csv'), _rows_sc)
        _golden_write_text(os.path.join(OUT_DIR, _sc, '_summary.md'), _golden_md(_rows_sc)[1])
    _lk = os.path.join(OUT_DIR, '_summary.lock'); _fd = None
    for _i in range(480):
        try:
            _fd = os.open(_lk, os.O_CREAT | os.O_EXCL | os.O_WRONLY); break
        except FileExistsError:
            try:
                if _time.time() - os.path.getmtime(_lk) > 120: os.remove(_lk); continue
            except OSError:
                pass
            _time.sleep(0.25)
    if _fd is None:
        raise SystemExit(f'[ERROR] 골든 요약 잠금 획득 실패(120초): {_lk}')
    try:
        _keep = []
        if os.path.exists(_sp):
            with open(_sp, encoding='utf-8-sig', newline='') as f:
                _keep = [r for r in csv.DictReader(f) if not _golden_stale(r)]
        summary_all = _keep + summary
        _golden_write_csv(_sp, summary_all)
        cnt, _md_all = _golden_md(summary_all)
        _golden_write_text(os.path.join(OUT_DIR, '_summary.md'), _md_all)
    finally:
        os.close(_fd)
        try: os.remove(_lk)
        except OSError: pass
    return cnt


_ROOT = ROOT
_pkey = lambda k: nkey(re.sub(r'^@?p_', '', str(k), flags=re.I))


def sqllog_args(sc, proc, keys):
    """T489 이번 TO-BE 호출 기록(Doc/verify/<sc>/sqllog_calls.json)에서 proc 호출의 fe 인자로 keys 를 채운다 → ({키: 값}, 사유) · 한 호출에서 keys 전부를 못 채우면 ({}, '')"""
    try:
        calls = json.load(open(os.path.join(_ROOT, 'Doc', 'verify', sc, 'sqllog_calls.json'), encoding='utf-8')).get('calls') or []
    except (OSError, ValueError):
        return {}, ''
    for c in calls:
        if (c.get('proc') or '').upper().split('.')[-1] != proc.upper().split('.')[-1] or not isinstance(c.get('fe'), dict):
            continue
        fe = {_pkey(k): v for k, v in c['fe'].items()}
        hit = {k: str(fe[_pkey(k)]) for k in keys if str(fe.get(_pkey(k), '') or '') != ''}
        if len(hit) == len(keys):
            return hit, f"빈 인자 {', '.join(sorted(hit))} = TO-BE 호출 기록 sqllog_calls.json #{c.get('seq')} 실측 인자({c.get('at', '')})"
    return {}, ''


def _arg_origins(sc, sp, keys):
    """T489 인자의 AS-IS 원천 판독 → (asis 화면ID, actions 행, [{k, var, ex, lo, pc}]) · var None = 원천 미확인
    2026-11-20 T514 (SCP0028 V-8da88867 A7): no_arg_source_note 본문에서 분리(문구 불변) · popup_list_args 가 재사용"""
    asis = sc
    try:
        for r in csv.DictReader(open(os.path.join(_ROOT, 'tools', 'Harness', 'rules', 'map_screen.csv'), encoding='utf-8-sig')):
            if (r.get('tobe_id') or '').upper() == sc.upper(): asis = r['asis_id'].upper(); break
    except OSError:
        pass
    try:
        acts = list(csv.DictReader(open(os.path.join(_ROOT, 'Doc', 'asisfacts', 'screens', asis, 'actions.csv'), encoding='utf-8-sig')))
    except OSError:
        acts = []
    pops = {}  # 메서드 → {객체 변수: 팝업 클래스}
    for a in acts:
        m = re.match(r'^(?:[\w.]+\s+)?(\w+)\s*=\s*new\s+(?:\w+\.)*(\w*Pop\w*)\s*\(', a.get('raw') or '')
        if m: pops.setdefault(a['method'], {})[m.group(1)] = m.group(2)
    for meth in {a['method'] for a in acts if a.get('kind') == 'POPUP'}:  # 'new X()' 행 + '<객체>.Form_Load/ShowDialog' 행(같은 메서드 팝업 1종)
        cls_ = {re.sub(r'^new\s+(?:\w+\.)*', '', a['target']) for a in acts if a['method'] == meth and a.get('kind') == 'POPUP' and re.match(r'^new\s+(?:\w+\.)*\w*Pop\w*$', a.get('target') or '')}
        if len(cls_) == 1:
            for a in acts:
                om = re.match(r'^(\w+)\.(Form_Load|ShowDialog|Show)$', a.get('target') or '') if a['method'] == meth and a.get('kind') == 'POPUP' else None
                if om: pops.setdefault(meth, {}).setdefault(om.group(1), next(iter(cls_)))
    out = []
    ep = {a['method'] for a in acts if a.get('kind') == 'ENDPOINT' and re.search(r'[".]' + re.escape(sp) + r'"', (a.get('target') or '') + (a.get('value') or ''), re.I)}  # 이 SP 를 부르는 메서드
    callers = ep | {a['method'] for a in acts if a.get('kind') == 'CALL_LOCAL' and a.get('target') in ep}
    for k in keys:
        dm = next((a for a in acts if a.get('method') in ep and a.get('kind') == 'DATA_OP' and re.fullmatch(r'\w+\.Parameters\[\s*"' + re.escape(k.lstrip('@')) + r'"\s*\]', a.get('target') or '', re.I)), None)
        if not dm:
            out.append({'k': k, 'var': None, 'ex': '', 'lo': None, 'pc': None}); continue
        var = (dm.get('value') or '').strip()
        lo = next((a for a in acts if a.get('method') in callers and a.get('kind') == 'LOCAL' and re.search(r'(?:^|\s)' + re.escape(var) + r'\s*=\s*(.+?);?$', a.get('target') or '')), None)
        ex = re.search(r'(?:^|\s)' + re.escape(var) + r'\s*=\s*(.+?);?$', lo['target']).group(1).strip() if lo else ''
        ob = re.match(r'^(\w+)\.', ex)
        pc = pops.get(lo['method'], {}).get(ob.group(1)) if (lo and ob) else None
        out.append({'k': k, 'var': var, 'ex': ex, 'lo': lo, 'pc': pc})
    return asis, acts, out


def no_arg_source_note(sc, sp, proc, keys):
    """T489 빈 인자의 AS-IS 원천(actions.csv request.Parameters["k"] = 변수 ← 대입식 · 팝업 객체면 팝업 클래스)과 실행 기록 0 을 한 줄로. 원천 판독 실패 = '원천 미확인'"""
    asis, _acts, _og = _arg_origins(sc, sp, keys)
    orig = []
    for o in _og:
        k, var, ex, lo, pc = o['k'], o['var'], o['ex'], o['lo'], o['pc']
        if var is None:
            orig.append(f'{k}(원천 미확인)'); continue
        orig.append(f"{k}={var}" + (f" ← {ex}({lo['method']}:{lo['line']}{' · 팝업 ' + pc + ' 선택 결과' if pc else ''})" if lo else ''))
    n_sql = 0
    try:
        n_sql = sum(1 for c in json.load(open(os.path.join(_ROOT, 'Doc', 'verify', sc, 'sqllog_calls.json'), encoding='utf-8')).get('calls') or [] if (c.get('proc') or '').upper().split('.')[-1] == proc.upper().split('.')[-1])
    except (OSError, ValueError):
        pass
    n_diff = 0
    try:
        n_diff = sum(1 for r in csv.DictReader(open(os.path.join(_ROOT, 'Doc', 'verify', sc, 'diff', 'diff_summary.csv'), encoding='utf-8-sig')) if (r.get('asis_sp') or '').upper() == sp.upper())
    except OSError:
        pass
    import glob as _g
    n_live = sum(1 for f in _g.glob(os.path.join(_ROOT, 'Doc', 'asislive', asis, 'run_*', '*.json')) if sp.upper() in open(f, encoding='utf-8', errors='replace').read().upper())
    if n_sql or n_diff or n_live:
        return f"입력 인자 미정: {' · '.join(orig)} · 실행 기록은 있으나 빈 인자를 못 채움(TO-BE 호출 {n_sql} · 차등 검증 {n_diff} · AS-IS 실측 파일 {n_live})"
    return f"입력 인자 원천 없음: {' · '.join(orig)} · 실행 기록 없음(TO-BE sqllog_calls.json {proc} 호출 0 · 차등 검증 diff_summary {sp} 0 · AS-IS 실측 Doc/asislive/{asis} {sp} 0)"


# 2026-11-20 T514 (SCP0028 V-8da88867 A7): 빈 인자 원천이 AS-IS 팝업 '체크 행 목록' getter(<팝업 객체>.Get<X>)면
#   1) 팝업 클래스 원문(GSCM/06.UIL/**/<cls>.cs)에서 getter → 필드 → '<필드> += ….Field<…>(DefColumns.<COL>)' 열을 판독하고
#   2) 그 메서드를 부르는 컨트롤(actions.csv EVENT_WIRE)로 연 TO-BE 팝업 조회 기록(Doc/verify/<sc>/eg/popup/popup_rowsets.json sample)의 첫 행 값을 쓴다.
#   같은 팝업 객체의 목록 인자 전부를 같은 1행에서 채울 수 있을 때만 채운다(위치 대응 · 체크 1행 = AS-IS 목록 원소 1개).
#   하나라도 증명 못 하면 아무것도 바꾸지 않는다(④ 의 ERROR 사유 유지). 트리거가 다른 같은 팝업 기록(다른 모드)은 쓰지 않는다.
_POPUP_CS = {}


def popup_cs_file(cls):
    """AS-IS 팝업 클래스 원문 경로(GSCM/06.UIL 아래 <cls>.cs 1개) · 0개·2개 이상 = ''"""
    if cls not in _POPUP_CS:
        import glob as _g
        fs = _g.glob(os.path.join(_ROOT, 'GSCM', '06.UIL', '**', cls + '.cs'), recursive=True)
        _POPUP_CS[cls] = fs[0] if len(fs) == 1 else ''
    return _POPUP_CS[cls]


def popup_getter_column(cls, getter):
    """팝업 getter → (열 이름, 'cs 상대경로:줄') · 'Get<X> { get { return this.<필드>; } }' → '<필드> += ….Field<…>(DefColumns.<COL>)' 열 1종 → DefColumns 상수 값. 증명 못 하면 ('', '')"""
    f = popup_cs_file(cls)
    if not f:
        return '', ''
    try:
        lines = open(f, encoding='utf-8-sig', errors='replace').read().splitlines()
    except OSError:
        return '', ''
    code = [re.sub(r'//.*$', '', ln) for ln in lines]  # 줄 주석 제외(주석 코드는 동작 아님)
    txt = '\n'.join(code)
    gm = re.search(r'\b' + re.escape(getter) + r'\s*\{\s*get\s*\{\s*return\s+(?:this\.)?(\w+)\s*;\s*\}', txt)
    if not gm:
        return '', ''
    fld = gm.group(1)
    hits = []
    for i, ln in enumerate(code, 1):
        m = re.search(r'(?:^|[^\w.])(?:this\.)?' + re.escape(fld) + r'\s*\+=\s*.*?\bDefColumns\.(\w+)\s*\)', ln)
        if m: hits.append((m.group(1), i))
    if len({h[0] for h in hits}) != 1:
        return '', ''
    const, line = hits[0]
    cm = re.search(r'\bconst\s+string\s+' + re.escape(const) + r'\s*=\s*"([^"]*)"', txt)
    return (cm.group(1) if cm else const), f"{os.path.relpath(f, _ROOT).replace(os.sep, '/')}:{line}"


def popup_recorded_row(sc, cls, controls):
    """TO-BE 팝업 조회 기록(Doc/verify/<sc>/eg/popup/popup_rowsets.json)에서 cls 이고 trig 컨트롤이 controls 인 기록의 첫 행 → (행 dict, 파일 상대경로, call 번호) · 없으면 ({}, '', None)"""
    fp = os.path.join(_ROOT, 'Doc', 'verify', sc, 'eg', 'popup', 'popup_rowsets.json')
    try:
        recs = json.load(open(fp, encoding='utf-8'))
    except (OSError, ValueError):
        return {}, '', None
    ctl = {nkey(c) for c in controls}
    for e in recs if isinstance(recs, list) else []:
        if e.get('cls') != cls or nkey(str(e.get('trig') or '').split(':', 1)[-1]) not in ctl:
            continue
        for r in e.get('sample') or []:
            try:
                row = json.loads(r) if isinstance(r, str) else r
            except ValueError:
                continue
            if isinstance(row, dict) and row:
                return row, os.path.relpath(fp, _ROOT).replace(os.sep, '/'), e.get('call')
    return {}, '', None


def popup_list_args(sc, sp, params, empties):
    """빈 인자 empties 원천이 전부 같은 팝업 객체 getter 면 그 객체의 목록 인자 전부(이미 채워진 것 포함)를 같은 기록 1행으로 채운다 → ({키: 값}, 사유) · 증명 못 하면 ({}, '')"""
    if not empties:
        return {}, ''
    _asis, acts, og = _arg_origins(sc, sp, list(params.keys()))
    def pop_of(o):
        m = re.fullmatch(r'(\w+)\.(Get\w+)', o['ex'] or '')
        return (o['lo']['method'], m.group(1), o['pc'], m.group(2)) if (o['pc'] and o['lo'] and m) else None
    by_k = {o['k']: pop_of(o) for o in og}
    srcs = {by_k[k][:3] if by_k.get(k) else None for k in empties}
    if None in srcs or len(srcs) != 1:
        return {}, ''
    meth, obj, cls = next(iter(srcs))
    lst = [k for k, v in by_k.items() if v and v[:3] == (meth, obj, cls)]  # 같은 팝업 객체의 목록 인자 전부(위치 대응)
    cols = {k: popup_getter_column(cls, by_k[k][3]) for k in lst}
    if any(not c for c, _ in cols.values()):
        return {}, ''
    controls = set()
    for a in acts:  # 메서드를 부르는 컨트롤: 'this.<ctl>.<Event> += <meth>'
        if a.get('kind') == 'EVENT_WIRE' and re.fullmatch(r'\+=\s*(?:new\s+[\w.]+\(\s*)?' + re.escape(meth) + r'\s*\)?', (a.get('value') or '').strip()):
            cm = re.fullmatch(r'(?:this\.)?(\w+)\.\w+', a.get('target') or '')
            if cm: controls.add(cm.group(1))
    if not controls:
        return {}, ''
    row, rf, call = popup_recorded_row(sc, cls, controls)
    if not row:
        return {}, ''
    rv = {nkey(c): v for c, v in row.items()}
    hit = {k: str(rv.get(nkey(cols[k][0]), '') or '') for k in lst}
    if any(v == '' for v in hit.values()):
        return {}, ''
    over = [f"{k} {params[k]}→{hit[k]}" for k in lst if k not in empties and str(params.get(k, '')) != hit[k]]
    note = (f"빈 인자 {', '.join(sorted(k for k in lst if k in empties))} = AS-IS 팝업 {cls} 체크 행 목록("
            + ' · '.join(f"{k}←{cols[k][0]} {cols[k][1]}" for k in lst)
            + f") ← TO-BE 팝업 조회 기록 {rf} call {call} 첫 행(행 0 · 트리거 {meth})"
            + (f" · 같은 행으로 맞춘 인자 {', '.join(over)}" if over else ''))
    return hit, note


# 2026-11-25 T547 (SCP0005 T-94b3ad3d·T-c65db01b A1 · V-4d5799f3 A7 'AS-IS -1행 · TO-BE -1행' 골든 SKIP):
#   p_route_id 처럼 행 하나를 가리키는 키 인자(이름 끝 id·no·seq)는 ①~⑤ 원천(선언 기본값·차등 검증 인자·TO-BE 호출 기록·팝업 기록)이 없으면 SKIP 됐다.
#   AS-IS 에서 이 값은 본 조회 그리드의 같은 이름 칸(ROUTE_ID 더블클릭 등)에서 온다 → 같은 화면 차등 검증이 실행한 다른 GET SP(diff_summary PASS/DIFF · 공통 행 > 0)
#   중 결과 칸(Doc/golden/<sc>/<sp>.cols.csv 셋 1)에 같은 이름 칸이 다 있는 것을 그 실측 인자로 AS-IS·TO-BE 양쪽 다시 조회(읽기)하고,
#   양쪽에 다 있는 값 묶음 중 AS-IS 첫 행을 쓴다. 후보가 여럿이면 공통 행이 가장 적은 호출(조회 부담 최소). 못 찾으면 아무것도 바꾸지 않는다(④ 사유 유지).
_KEYARG = re.compile(r'(id|no|seq)$')


def pick_common_row(a_set, t_set, cols):
    """T547 a_set=(칸, 행) · t_set=(커서, 칸, 행) · cols=[nkey 칸] → (값 묶음, 양쪽 공통 묶음 수) · 빈 값·센티널 묶음 제외 · 못 찾으면 (None, 0)"""
    ac = [nkey(c) for c in a_set[0]]; tc = [nkey(c) for c in t_set[1]]
    if not all(c in ac for c in cols) or not all(c in tc for c in cols):
        return None, 0
    ia = [ac.index(c) for c in cols]; it = [tc.index(c) for c in cols]
    tv = {tuple(r[j] for j in it) for r in t_set[2]}
    hits = [v for v in (tuple(r[j] for j in ia) for r in a_set[1]) if v in tv and all(x not in SENTINEL for x in v)]
    return (hits[0] if hits else None), len(set(hits))


def main_result_args(sc, sp, params, empties, ca, ct):
    """T547 빈 키 인자 empties 를 같은 화면 본 조회 결과의 같은 이름 칸 값으로 → ({키: 값}, 사유) · 못 채우면 ({}, '')"""
    if not empties:
        return {}, ''
    want = {k: nkey(re.sub(r'^@?p_', '', k, flags=re.I)) for k in empties}
    if not all(_KEYARG.search(v) for v in want.values()):
        return {}, ''
    try:
        with open(os.path.join(_ROOT, 'Doc', 'verify', sc, 'diff', 'diff_summary.csv'), encoding='utf-8-sig', newline='') as f:
            rows = list(csv.DictReader(f))
    except OSError:
        return {}, ''
    cands = []
    for r in rows:
        asp, proc = (r.get('asis_sp') or '').strip(), (r.get('tobe_proc') or '').strip()
        if not asp or not proc or asp.upper() == sp.upper() or r.get('verdict') not in ('PASS', 'DIFF') or not r.get('params_asis'):
            continue
        try:
            n = int(r.get('common') or 0); cn = int(r.get('call_no') or 0)
        except ValueError:
            continue
        if n <= 0:
            continue
        try:
            with open(os.path.join(OUT_DIR, sc, f'{asp}.cols.csv'), encoding='utf-8-sig', newline='') as f:
                cols = {nkey(x.get('column') or '') for x in csv.DictReader(f) if str(x.get('set')) == '1'}
        except OSError:
            continue
        if set(want.values()) <= cols:
            cands.append((n, cn, asp, proc, r))
    for n, cn, asp, proc, r in sorted(cands, key=lambda x: (x[0], x[1]))[:1]:
        try:
            pa = json.loads(r['params_asis'])
            a_sets = run_asis(ca, asp, pa)
            try:
                t_sets, _miss = run_tobe(ct, proc, pa)
            finally:
                ct.rollback()
        except Exception:
            return {}, ''
        t_data = [s for s in t_sets if not re.search(r'RESULT_CURSOR$', s[0])]
        if not a_sets or not t_data:
            return {}, ''
        keys_ = list(want)
        v, ncommon = pick_common_row(a_sets[0], t_data[0], [want[k] for k in keys_])
        if v is None:
            return {}, ''
        hit = {k: v[i] for i, k in enumerate(keys_)}
        _cn = {nkey(c): c for c in a_sets[0][0]}
        return hit, (f"빈 인자 {', '.join(keys_)} = 같은 화면 본 조회 {asp} 결과 칸 {', '.join(_cn.get(want[k], want[k]) for k in keys_)} 값"
                     f"(차등 검증 호출 #{cn} 실측 인자로 AS-IS {len(a_sets[0][1])}행 · TO-BE {len(t_data[0][2])}행 다시 조회 · 양쪽 공통 값 {ncommon}개 중 AS-IS 첫 행 · T547)")
    return {}, ''


def selftest():
    """2026-11-25 T545·T547 판정 변이 시험(DB 없이)"""
    cols = ['RID', 'FC', 'TM']
    common = [nkey(c) for c in cols]
    def run(a_rows, t_rows, sk):
        ORDERPROF.clear(); md = []
        a = (cols, a_rows); t = ('O_RC', cols, t_rows)
        _order_check(1, a, t, {k: c for k, c in zip(common, cols)}, {k: c for k, c in zip(common, cols)}, common, [0, 1, 2], [0, 1, 2], md, sort_keys=sk)
        return ORDERPROF[-1]['order']
    a = [['196', 'KR', 'SEA'], ['88', 'KR', 'AIR'], ['5', 'US', 'TRK']]
    t_tie = [['88', 'KR', 'AIR'], ['196', 'KR', 'SEA'], ['5', 'US', 'TRK']]   # 키 FC 동률 묶음 안 순서만 다름
    t_bad = [['5', 'US', 'TRK'], ['196', 'KR', 'SEA'], ['88', 'KR', 'AIR']]   # 키 순서 자체가 다름
    cases = [('T545 키 없음 = 종전(동률 배치 차이도 DIFF)', run(a, t_tie, None), 'DIFF'),
             ('T545 AS-IS 키 기준 동률 묶음 = 집합 → PASS', run(a, t_tie, ['FC']), 'PASS'),
             ('T545 키 순서가 다르면 DIFF 유지(변이)', run(a, t_bad, ['FC']), 'DIFF'),
             ('T545 키가 결과 칸에 없으면 종전 비교', run(a, t_tie, ['NOPE']), 'DIFF'),
             ('T545 DESC 표기 키도 칸 대응', run(a, t_tie, ['FC DESC']), 'PASS'),
             ('T545 키 2개 · 두 번째 키에서 갈림 = DIFF', run(a, t_tie, ['FC', 'TM']), 'DIFF')]
    ra = (['ROUTE_ID', 'X'], [['/', 'a'], ['11', 'b'], ['12', 'c']])
    rt = ('O_RC', ['route_id', 'X'], [['12', 'c'], ['/', 'a'], ['11', 'b']])
    cases += [('T547 공통 값 중 AS-IS 첫 행(센티널 제외)', pick_common_row(ra, rt, ['routeid'])[0], ('11',)),
              ('T547 TO-BE 에 없는 값은 안 씀', pick_common_row(ra, ('O_RC', ['ROUTE_ID'], [['99']]), ['routeid'])[0], None),
              ('T547 칸 없음 = 못 채움', pick_common_row(ra, rt, ['cityid'])[0], None),
              ('T547 키 인자 아님(이름 끝 id·no·seq 아님) = 대상 아님', main_result_args('X', 'Y', {}, ['p_from_country'], None, None), ({}, '')),
              ('T643 센티널 동치(AS-IS \'\' ↔ TO-BE \'/\')', snorm(nval('')) == snorm(nval('/')), True),
              ('T643 실값 차이는 유지(변이)', snorm(nval('MAX')) == snorm(nval('/')), False)]
    bad = 0
    for n, got, want in cases:
        ok = got == want
        bad += 0 if ok else 1
        print(f"{'OK ' if ok else 'NG '} {n} → {got}(기대 {want})")
    for nm_, got_, want_ in [('T818 이름 없는 칸 = 같은 자리 이름', unnamed_cols((['', 'X'], [1]), ['P', 'X'])[0], ['P', 'X']), ('T818 이름이 겹치면 그대로(변이)', unnamed_cols((['', 'X'], [1]), ['X', 'P'])[0], ['', 'X']), ('T818 칸 수 다르면 그대로(변이)', unnamed_cols(([''], [1]), ['P', 'Q'])[0], [''])]:
        if got_ != want_:
            print('NG', nm_, got_); bad += 1
    print(f'selftest {len(cases) - bad}/{len(cases)}')
    return 1 if bad else 0


def main(argv=None):
    argv = sys.argv[1:] if argv is None else list(argv)
    # 2026-11-30 R281: 목록에 없는 옵션이면 사용법만 출력(--help, -h 는 0, 그 밖 2). 종전에는 --help 도 전체 케이스를 양쪽 DB 에서 실행했음
    i, bad = 0, []
    while i < len(argv):
        if argv[i] in ("--case",):
            i += 1
            if i >= len(argv) or not argv[i].strip() or argv[i].startswith("--"): bad.append(argv[i - 1] + " 값 없음")
        elif argv[i].startswith("-") and argv[i] not in ("--write", "--selftest"): bad.append(argv[i])
        i += 1
    if bad: print(__doc__); print("인자 오류: " + ", ".join(bad)); return 0 if set(bad) <= {"-h", "--help"} else 2
    WRITE = '--write' in argv
    args = [a for a in argv if not a.startswith('--')]
    only_case = None
    if '--case' in argv: only_case = argv[argv.index('--case') + 1]; args = [a for a in args if a != only_case]
    cases = []
    with open(os.path.join(OUT_DIR, 'golden_cases.csv'), encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            if only_case and r['case_id'] != only_case: continue
            if args and r['screen'] not in args: continue
            cases.append(r)
    cfg = dbconn.load_cfg()
    print('As-is:', dbconn.describe('asis', cfg)); print('To-Be:', dbconn.describe('tobe', cfg))
    ca = dbconn.connect('asis', cfg); ct = dbconn.connect('tobe', cfg)
    summary = []
    for c in cases:
        sc, sp, proc = c['screen'], c['asis_sp'], c['tobe_proc']
        params = json.loads(c['params'] or '{}')
        # 2026-11-18 미검증 해소(SCP0096 A7 3행 '파라미터 값 미정'): 빈 값은 ① AS-IS SP 선언 기본값으로 채우고 ② 본문이 '@인자 = ''' 로 빈 값을 전체로 다루면 의도된 빈 값으로 본다
        _blank_ok = set()
        try:
            sys.path.insert(0, os.path.join(HARNESS_DIR, 'verify'))
            import asis_sp_src as _src
            _dd = _src.sp_declared_defaults(sp)
            for _k, _v in list(params.items()):
                if _v == '':
                    _d = _dd.get(_k.lstrip('@').lower())
                    if _d and _d[0] is not None:
                        params[_k] = _d[0]
                        if _d[0] == '':  # 2026-11-20 T447(SCP0028 A7 V-ee003a13 '@p_to_site NVARCHAR(max)=''' · 파라미터 값 미정 SKIP): 선언 기본값이 빈 글자면 빈 값이 AS-IS 의도 값
                            _blank_ok.add(_k)
                    elif _src.blank_means_all(sp, _k):
                        _blank_ok.add(_k)
                    elif _src.param_unused(sp, _k, params):  # T802 원문에서 값이 결과에 쓰이지 않는 인자 = 빈 값으로 실행
                        _blank_ok.add(_k)
        except Exception:  # 원문 판독 실패 = 종전 판단(빈 값이면 SKIP)
            _blank_ok = set()
        # ③ 남은 빈 값 = 같은 화면 차등 검증이 실제 호출에서 잡은 AS-IS 인자(diff_summary.csv params_asis · 실행된 호출)로 채운다(실측 인자 · 추측 아님)
        _live_note = ''
        if any(v == '' and k not in _blank_ok for k, v in params.items()):
            try:
                _ds = os.path.join(ROOT, 'Doc', 'verify', sc, 'diff', 'diff_summary.csv')
                with open(_ds, encoding='utf-8-sig', newline='') as _f:
                    for _r in csv.DictReader(_f):
                        if (_r.get('asis_sp') or '').upper() != sp.upper() or _r.get('verdict') not in ('PASS', 'DIFF', 'ROWS_ONLY') or not _r.get('params_asis'):
                            continue
                        _pa = json.loads(_r['params_asis'])
                        _hit = {k: str(_pa[k]) for k, v in params.items() if v == '' and k not in _blank_ok and str(_pa.get(k, '')) != ''}
                        if _hit:
                            params.update(_hit); _live_note = f"빈 인자 {', '.join(_hit)} = 차등 검증 호출 #{_r.get('call_no')} 실측 AS-IS 인자({_r.get('measured_at', '')})"
                        break
            except (OSError, ValueError):
                pass
        # ④ 2026-11-20 T489(SCP0028 V-8da88867 A7 SCP0028_GET_SHIPMENT_LOT_SIZE_INPUT '파라미터 값 미정' SKIP): 남은 빈 값 = 이번 TO-BE 호출 기록(sqllog_calls.json fe 인자)으로 채운다.
        #   이름 대응 = 'p_' 접두·밑줄·대소문자 무시(p_from_site ↔ fromSite). 기록이 없으면 인자를 만들지 않고 원천·기록 0 을 사유로 남긴다(judge A7 가 반입)
        _src_note = ''
        if proc and any(v == '' and k not in _blank_ok for k, v in params.items()):
            _hit, _note = sqllog_args(sc, proc, {k for k, v in params.items() if v == '' and k not in _blank_ok})
            if _hit:
                params.update(_hit); _live_note = (_live_note + ' · ' if _live_note else '') + _note
            else:
                _src_note = no_arg_source_note(sc, sp, proc, [k for k, v in params.items() if v == '' and k not in _blank_ok])
        # ⑤ 2026-11-20 T514 (SCP0028 V-8da88867 A7): 남은 빈 값 원천이 AS-IS 팝업 체크 행 목록이면 TO-BE 팝업 조회 기록 같은 1행으로 채운다(popup_list_args) · 못 채우면 ④ 사유 그대로
        if _src_note:
            _hit, _note = popup_list_args(sc, sp, params, {k for k, v in params.items() if v == '' and k not in _blank_ok})
            if _hit:
                params.update(_hit); _live_note = (_live_note + ' · ' if _live_note else '') + _note; _src_note = ''
        # ⑥ 2026-11-25 T547 (SCP0005 T-94b3ad3d·T-c65db01b · V-4d5799f3): 남은 빈 키 인자(p_<X>_id 등) = 같은 화면 본 조회 결과의 같은 이름 칸 값(main_result_args) · 못 채우면 ④ 사유 그대로
        if _src_note and proc:
            _hit, _note = main_result_args(sc, sp, params, [k for k, v in params.items() if v == '' and k not in _blank_ok], ca, ct)
            if _hit:
                params.update(_hit); _live_note = (_live_note + ' · ' if _live_note else '') + _note; _src_note = ''
        md = [f"# {sc} · {sp} ↔ {proc or '(미매칭)'}", '', f"- 실행: {datetime.datetime.now():%Y-%m-%d %H:%M:%S}", f"- 파라미터: `{json.dumps(params, ensure_ascii=False)}`", f"- 종류: {c['kind']}"] + ([f'- {_live_note}'] if _live_note else []) + ([f'- {_src_note}'] if _src_note else [])
        a_sets = t_sets = None
        if c['kind'] == 'SAVE' and not WRITE: verdict = 'SKIP'; md.append('- SAVE 류 — `--write` 없이 건너뜀')
        elif not proc: verdict = 'SKIP'; md.append('- To-Be proc 미매칭 — golden_cases.csv 의 tobe_proc 를 지정(manual=Y)')
        elif any(v == '' and k not in _blank_ok for k, v in params.items()) and (c.get('manual') or '').upper() != 'Y': verdict = 'SKIP'; md.append('- 파라미터 값 미정 — param_defaults.json 또는 golden_cases.csv params 보완 (manual=Y 면 빈값도 의도된 값으로 실행)')
        else:
            try:
                a_sets = run_asis(ca, sp, params)
                try:
                    t_sets, missing = run_tobe(ct, proc, params)
                    if missing: md.append(f"- To-Be 인자 중 값 없음(NULL 전달): {', '.join(missing)}")
                    COLPROF.clear(); ORDERPROF.clear(); KEYPROF.clear(); verdict, lines = compare(a_sets, t_sets, sort_keys=asis_order_keys(sp)); md += lines  # T545
                finally:
                    if c['kind'] == 'SAVE': ct.rollback()
            except Exception as e:
                verdict = 'ERR'; md.append(f"- 오류: {dbconn.mask(str(e), cfg).splitlines()[0][:400]}")
        os.makedirs(os.path.join(OUT_DIR, sc), exist_ok=True)
        open(os.path.join(OUT_DIR, sc, f'{sp}.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')
        if COLPROF and a_sets is not None:  # A7 컬럼 프로파일 — 정합검증 judge 가 반입(원장 A7 행)
            with open(os.path.join(OUT_DIR, sc, f'{sp}.cols.csv'), 'w', encoding='utf-8-sig', newline='') as f:
                w = csv.DictWriter(f, fieldnames=COLPROF_FN); w.writeheader(); w.writerows(COLPROF)
            COLPROF.clear()
        if ORDERPROF and a_sets is not None:  # A6 실측 순서 · A1 데이터 기준 — judge/mapping_trace 가 반입
            with open(os.path.join(OUT_DIR, sc, f'{sp}.order.csv'), 'w', encoding='utf-8-sig', newline='') as f:
                w = csv.DictWriter(f, fieldnames=list(ORDERPROF[0].keys())); w.writeheader(); w.writerows(ORDERPROF)
        o1 = ORDERPROF[0] if ORDERPROF else {}
        summary.append({'screen': sc, 'case_id': c['case_id'], 'kind': c['kind'], 'asis_sp': sp, 'tobe_proc': proc, 'verdict': verdict, 'asis_rows': _rows_of(a_sets), 'tobe_rows': _rows_of(t_sets),
                        'common_rows': o1.get('common_rows', ''), 'asis_only': o1.get('asis_only', ''), 'tobe_only': o1.get('tobe_only', ''), 'order': o1.get('order', '')})
        ORDERPROF.clear()
        print(f"[{verdict}] {c['case_id']}")
    ca.close(); ct.close()
    cnt = write_summary(summary, only_case)
    print('요약:', ' · '.join(f'{k} {v}' for k, v in cnt.items()), '→', os.path.join(OUT_DIR, '_summary.md'))
    return 0


if __name__ == '__main__':
    sys.exit(selftest() if '--selftest' in sys.argv[1:] else main())  # 2026-11-25 T545·T547 --selftest
