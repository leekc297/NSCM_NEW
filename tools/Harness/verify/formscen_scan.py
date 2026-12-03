# -*- coding: utf-8 -*-
"""formscen_scan.py — 폼 저장형 생성 시나리오 결과 묶음(2026-11-27 VMO 20261127132743_SELF
세션 28b90713 form_scen_gen 1~8차 보완 작업을 VMO 가 이어받도록 영역 FORMSCEN 신설)

form_scen_gen.py 가 만든 화면별 시나리오(Doc/verify/<ID>/form_scen_gen.json)와 tools/E2E/lib/formscen.ts 가 잰 결과
(Doc/verify/<ID>/form_scen_results.json)에서 통과하지 못한 곳을 묶어 낸다. 파일을 고치지 않는다(읽기만 · 생성기·실행기를 돌리지 않음).
lockfacts_scan.py 와 같은 계약: 출력 {at, totals, clusters:[{key, kind, what, count, screens, refs, samples}], cluster_count, ignored, fingerprint}

탐지(묶음 단위)
  F1 결과 PASS·NA 아닌 행    form_scen_results.json(시나리오 ID 키 사전)의 result 가 PASS·NA 아닌 행 — why 정규화(시나리오 ID·MSG번호·cs:줄 → #)로 묶음
                             결과 파일이 form_scen_gen.py·formscen.ts 보다 오래되면 kind = awaiting_rerun(고친 뒤 다시 재지 않은 결과)
  F2 활성 파일에 못 넣은 항목 form_scen_gen.json 의 _pending·_blocked·_delegated·_tobe_missing — why 앞부분으로 묶음

  python tools/Harness/verify/formscen_scan.py [--out <json>] [--top 20] [--if-changed] [--ids DMF0042,SSP0020]
  python tools/Harness/verify/formscen_scan.py --selftest
"""
import collections, datetime, glob, hashlib, json, os, re, shutil, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402  쓰기 실패 다시 시도(VMO 20261130112707_SELF)
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
VER = os.path.join(ROOT, 'Doc', 'verify')
GEN = os.path.join(HERE, 'form_scen_gen.py')
RUNNER = os.path.join(ROOT, 'tools', 'E2E', 'lib', 'formscen.ts')
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'formscen_scan.json')
RES = 'form_scen_results.json'
SCN = 'form_scen_gen.json'
F2_KEYS = ('_pending', '_blocked', '_delegated', '_tobe_missing')
OK = ('PASS', 'NA')


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def rdj(p):
    try:
        with open(p, encoding='utf-8-sig') as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def screens(base=VER):
    ids = set()
    for fn in (RES, SCN):
        for p in glob.glob(os.path.join(base, '*', fn)):
            ids.add(os.path.basename(os.path.dirname(p)))
    return sorted(ids)


def norm_why(why, sid_=''):
    """시나리오 ID(G16·F09b) · MSG번호(MSG00097) · cs:줄(cs:3117) → #"""
    s = (why or '').strip()
    s = re.sub(r'MSG\d+', '#', s)
    s = re.sub(r'cs:\d+', 'cs:#', s)
    s = re.sub(r'\b[A-Z]\d{2,3}[a-z]?\b', '#', s)
    return re.sub(r'\s+', ' ', s)


def head_why(why):
    """F2 묶음 키 = why 앞부분(괄호·' — '·':' 앞) 정규화"""
    s = norm_why(why)
    return re.split(r'\(| — |: ', s, 1)[0].strip()[:80] or '(사유 없음)'


def tool_mtime():
    return max([os.path.getmtime(p) for p in (GEN, RUNNER) if os.path.exists(p)] or [0])


def fingerprint(ids, base=VER):
    h = hashlib.sha1()
    for sid in ids:
        for fn in (RES, SCN):
            p = os.path.join(base, sid, fn)
            if os.path.exists(p):
                st = os.stat(p); h.update(f'{sid}/{fn}:{st.st_size}:{int(st.st_mtime)}'.encode())
    for p in (GEN, RUNNER):
        if os.path.exists(p):
            st = os.stat(p); h.update(f'{os.path.basename(p)}:{st.st_size}:{int(st.st_mtime)}'.encode())
    return h.hexdigest()


def scan(top=20, ids=None, base=VER, tmt=None):
    ids = ids or screens(base)
    tmt = tool_mtime() if tmt is None else tmt
    cl = {}; ign = collections.Counter()

    def add(kind, name, sid, ref, sample):
        k = f'{kind}|{name[:120]}'
        c = cl.setdefault(k, {'key': k, 'kind': kind, 'what': name[:200], 'count': 0, 'screens': set(), 'refs': [], 'samples': []})
        c['count'] += 1; c['screens'].add(sid)
        rf = f'{sid} {ref}'
        if rf not in c['refs'] and len(c['refs']) < 12:
            c['refs'].append(rf)
            c['samples'].append(sample)
    for sid in ids:
        rp = os.path.join(base, sid, RES)
        res = rdj(rp)
        if isinstance(res, dict):
            stale = os.path.getmtime(rp) < tmt
            for k, v in res.items():
                if not isinstance(v, dict) or not v.get('result'):
                    ign['결과 아닌 키'] += 1; continue
                if v.get('result') in OK:
                    continue
                kind = 'awaiting_rerun' if stale else 'F1'
                why = v.get('why') or '(사유 없음)'
                add(kind, f"{v.get('result')} {norm_why(why)}", sid, v.get('id') or k,
                    {'screen': sid, 'id': v.get('id') or k, 'msg': v.get('msg', ''), 'meth': v.get('meth', ''), 'result': v.get('result'), 'why': why[:300],
                     'file': os.path.relpath(rp, ROOT).replace('\\', '/') if base == VER else RES})
        sp = os.path.join(base, sid, SCN)
        g = rdj(sp)
        if isinstance(g, dict):
            for fk in F2_KEYS:
                for it in g.get(fk) or []:
                    if not isinstance(it, dict):
                        continue
                    why = it.get('why') or it.get('why_tobe') or '(사유 없음)'
                    sc_id = it.get('id') or it.get('sid') or ''
                    add('F2', f'{fk[1:]} {head_why(why)}', sid, sc_id or fk,
                        {'screen': sid, 'id': sc_id, 'msg': it.get('msg', ''), 'meth': it.get('meth', ''), 'list': fk, 'why': str(why)[:300]})
    cls = sorted(cl.values(), key=lambda c: (-c['count'], c['key']))
    tot = collections.Counter()
    for c in cls:
        tot[c['kind']] += c['count']; c['screens'] = sorted(c['screens'])
    return {'at': now(), 'screens': len(ids), 'fingerprint': fingerprint(ids, base), 'totals': dict(tot), 'clusters': cls[:top], 'cluster_count': len(cls),
            'ignored': dict(ign), 'tool': 'tools/Harness/verify/formscen_scan.py'}


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    chk('why 정규화(ID·MSG·cs:줄)', norm_why("[측정 경로 없음] G16 MSG00097: 조회영역 칸 'Division' 없음") == norm_why("[측정 경로 없음] G30 MSG00108: 조회영역 칸 'Division' 없음")
        and norm_why('F09b MSG00219(cs:393) x') == '# #(cs:#) x')
    chk('why 앞부분', head_why('작업 중 표시(m_bBusy) — 앞 작업') == '작업 중 표시')
    tmp = tempfile.mkdtemp(prefix='formscen_st_')
    try:
        def put(sid, fn, obj, mt):
            os.makedirs(os.path.join(tmp, sid), exist_ok=True)
            p = os.path.join(tmp, sid, fn)
            json.dump(obj, open(p, 'w', encoding='utf-8'), ensure_ascii=False); os.utime(p, (mt, mt))
        # DMF0042 모양: ERROR 15행(조회영역 칸 Division 없음) + PASS 5 + NA 15
        res = {}
        for i in range(1, 36):
            sc = f'G{i:02d}'
            r = 'PASS' if i <= 5 else ('NA' if i <= 20 else 'ERROR')
            res[sc] = {'id': sc, 'msg': f'MSG{100 + i:05d}', 'meth': 'FindData', 'result': r,
                       'why': f"[측정 경로 없음] {sc} MSG{100 + i:05d}: 조회영역 칸 'Division' 없음" if r == 'ERROR' else 'x'}
        put('AAA0001', RES, res, 2000)
        r1 = scan(ids=['AAA0001'], base=tmp, tmt=1000)
        c1 = r1['clusters']
        chk('ERROR 15행 → F1 1묶음 count 15', r1['cluster_count'] == 1 and c1[0]['kind'] == 'F1' and c1[0]['count'] == 15 and c1[0]['screens'] == ['AAA0001'])
        r2 = scan(ids=['AAA0001'], base=tmp, tmt=3000)
        chk('수정보다 오래된 결과 → awaiting_rerun', r2['cluster_count'] == 1 and r2['clusters'][0]['kind'] == 'awaiting_rerun' and r2['clusters'][0]['count'] == 15)
        chk('samples 에 화면·id·msg·meth·why', all(k in r1['clusters'][0]['samples'][0] for k in ('screen', 'id', 'msg', 'meth', 'why')))
        put('BBB0002', SCN, {'_pending': [{'id': 'P01', 'msg': 'MSG00001', 'meth': 'Save', 'why': '앞선 검사 통과값 vars 미지정: x (Doc/verify/<ID>/form_vars.json)'},
                                         {'id': 'P02', 'msg': 'MSG00002', 'meth': 'Save', 'why': '앞선 검사 통과값 vars 미지정: y (Doc/verify/<ID>/form_vars.json)'}],
                             '_blocked': [], '_delegated': [], '_tobe_missing': [{'id': 'T01', 'why_tobe': 'TO-BE 단추 미구현(btnX) — ⏳'}]}, 2000)
        r3 = scan(ids=['BBB0002'], base=tmp, tmt=1000)
        f2 = [c for c in r3['clusters'] if c['kind'] == 'F2']
        chk('pending 예시 → F2(2건 1묶음) · tobe_missing 1묶음', len(f2) == 2 and sorted(c['count'] for c in f2) == [1, 2])
        put('CCC0003', RES, {'A01': {'id': 'A01', 'result': 'PASS', 'why': 'x'}, 'A02': {'id': 'A02', 'result': 'NA', 'why': 'y'}}, 2000)
        put('CCC0003', SCN, {'_pending': [], '_blocked': [], '_delegated': [], '_tobe_missing': []}, 2000)
        chk('PASS·NA 만 있으면 0묶음', scan(ids=['CCC0003'], base=tmp, tmt=3000)['cluster_count'] == 0)
        chk('지문 = 결과 파일 변경 반영', fingerprint(['CCC0003'], tmp) != fingerprint(['AAA0001'], tmp))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    a = sys.argv
    # 2026-11-29: 모르는 옵션(--help 등)이면 사용법만 찍고 끝냄(스캔이 돌아 기본 결과 파일을 덮어쓰지 않게)
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--ids', '--out', '--top', '--if-changed')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    ids = [x.strip().upper() for x in a[a.index('--ids') + 1].split(',') if x.strip()] if '--ids' in a else None
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF
    top = int(a[a.index('--top') + 1]) if '--top' in a else 20
    if '--if-changed' in a and os.path.exists(out) and not ids:
        prev = rdj(out)
        if isinstance(prev, dict) and prev.get('fingerprint') == fingerprint(screens()):
            print(f"[formscen_scan] 폼 시나리오 결과 변화 없음 · 지난 결과 유지({prev.get('at')})"); return 0
    r = scan(top, ids)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    write_json(out, r, indent=1)
    print(f"[formscen_scan] {r['screens']}화면 · " + ' · '.join(f'{k} {v}' for k, v in sorted(r['totals'].items())) + f" · 묶음 {r['cluster_count']}개 · 제외 {sum(r['ignored'].values())} → {os.path.relpath(out, ROOT)}")
    for c in r['clusters'][:10]:
        print(f"   {c['kind']:15} {c['count']:4} {','.join(c['screens'])} {c['what'][:90]}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
