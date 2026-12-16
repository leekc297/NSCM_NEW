# -*- coding: utf-8 -*-
"""genflow_scan.py  AI 생성형 신규 프로젝트 생성 흐름 영역 탐지기. 2026-12-16 VMO 20261216074610_SELF.

vmo_work_areas.csv 의 GENWAIT, GENGATE 행 scan_cmd 자리. 생성 흐름(tools/Harness/generative/flow.js)이 남긴
<루트>/vibe/gen/state.json 을 읽기만 한다. approvals.jsonl 과 state.json 은 쓰지 않는다.

탐지(묶음 단위)
  GENWAIT  state.json status waiting 이고 waiting(확정 지점 1~5)이 남은 곳. 묶음 = 확정 지점 번호
  GENGATE  state.json status blocked(blocked 값), steps 의 status failed 인 단계 G1~G9. 묶음 = 단계
영역 고르기 = --area GENWAIT|GENGATE, 없으면 --out 파일 이름 work_<영역>.json, 둘 다 없으면 두 영역 전부.
같은 scan_cmd 를 두 영역이 써도 결과 묶음이 겹치지 않는다.
state.json 이 없으면 '대상 아님'(exit 0).

  python -u tools/Harness/verify/genflow_scan.py [--root <프로젝트 폴더>] [--area GENWAIT|GENGATE] [--out <json>] [--if-changed]
  python -u tools/Harness/verify/genflow_scan.py --selftest
"""
import datetime, hashlib, json, os, re, shutil, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402
TOOLS = os.path.abspath(os.path.join(HERE, '..', '..'))
REPO = os.path.abspath(os.path.join(TOOLS, '..'))
try:
    sys.path.append(os.path.dirname(HERE))
    from vibe_ctx import project_root as _vc_root  # noqa: E402
    ROOT = _vc_root()
except Exception:
    ROOT = REPO
OUT_DEF = os.path.join(REPO, '.vibe', 'orch', 'selfcheck', 'genflow_scan.json')
AREAS = ('GENWAIT', 'GENGATE')
KIND_NAME = {'GENWAIT': '생성 흐름 승인 대기 정체', 'GENGATE': '생성 흐름 단계 게이트 실패'}
STATE_REL = os.path.join('vibe', 'gen', 'state.json')


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def state_path(root):
    return os.path.join(root, STATE_REL)


def fingerprint(root, areas):
    h = hashlib.sha256(('|'.join(areas) + '\n').encode('utf-8'))
    p = state_path(root)
    if os.path.isfile(p):
        with open(p, 'rb') as f:
            h.update(f.read())
    else:
        h.update(b'-')
    return h.hexdigest()[:16]


def pick_areas(area, out):
    if area:
        a = area.upper()
        return [a] if a in AREAS else None
    m = re.match(r'work_([A-Z0-9]+)\.json$', os.path.basename(out or ''))
    if m and m.group(1) in AREAS:
        return [m.group(1)]
    return list(AREAS)


def scan(root=None, areas=AREAS):
    root = os.path.abspath(root or ROOT)
    areas = list(areas)
    p = state_path(root)
    base = {'at': now(), 'tool': 'tools/Harness/verify/genflow_scan.py', 'root': root, 'areas': areas,
            'state': p}
    if not os.path.isfile(p):
        return dict(base, status='not_applicable', reason=f'생성 흐름 상태 파일 없음({STATE_REL})',
                    totals={a: 0 for a in areas}, clusters=[], cluster_count=0)
    try:
        with open(p, encoding='utf-8-sig') as f:
            st = json.load(f)
        if not isinstance(st, dict):
            raise ValueError('최상위가 객체 아님')
    except (OSError, ValueError) as e:
        return dict(base, status='error', reason=f'state.json 읽기 실패: {e}',
                    totals={a: 0 for a in areas}, clusters=[], cluster_count=0)
    ref = os.path.relpath(p, root).replace('\\', '/')
    upd = st.get('updatedAt') or ''
    cls = []
    if 'GENWAIT' in areas:
        w = st.get('waiting')
        if st.get('status') == 'waiting' and isinstance(w, dict):
            pt = w.get('point')
            cls.append({'key': f'GENWAIT|point{pt}', 'kind': 'GENWAIT', 'kind_name': KIND_NAME['GENWAIT'],
                        'what': f"확정 지점 {pt} {w.get('name', '')} 승인 대기(단계 {w.get('after', '')} 뒤, 다음 {w.get('next', '')})"[:200],
                        'count': 1, 'refs': [ref], 'since': upd,
                        'samples': [{'ref': ref, 'point': pt, 'after': w.get('after'), 'next': w.get('next'),
                                     'how': w.get('how'), 'updatedAt': upd}]})
    if 'GENGATE' in areas:
        b = st.get('blocked')
        if st.get('status') == 'blocked' or b:
            bd = b if isinstance(b, dict) else {'why': str(b or '')}
            stp = bd.get('step') or st.get('current') or ''
            cls.append({'key': f'GENGATE|blocked|{stp}', 'kind': 'GENGATE', 'kind_name': KIND_NAME['GENGATE'],
                        'what': f"흐름 멈춤(blocked) 단계 {stp} {str(bd.get('why') or bd.get('reason') or '')}"[:200],
                        'count': 1, 'refs': [ref], 'since': upd,
                        'samples': [{'ref': ref, 'step': stp, 'blocked': bd, 'updatedAt': upd}]})
        steps = st.get('steps') if isinstance(st.get('steps'), dict) else {}
        for sk in sorted(steps):
            s = steps[sk] if isinstance(steps[sk], dict) else {}
            if s.get('status') != 'failed':
                continue
            cls.append({'key': f'GENGATE|failed|{sk}', 'kind': 'GENGATE', 'kind_name': KIND_NAME['GENGATE'],
                        'what': f"단계 {sk} {s.get('name', '')} 게이트 실패({s.get('gateRule', '')}) {s.get('why', '')}"[:200],
                        'count': 1, 'refs': [ref], 'since': s.get('at') or upd,
                        'samples': [{'ref': ref, 'step': sk, 'code': s.get('code'), 'why': s.get('why'),
                                     'tail': str(s.get('tail') or '')[:240], 'at': s.get('at')}]})
    tot = {a: sum(c['count'] for c in cls if c['kind'] == a) for a in areas}
    return dict(base, status='scanned', flow_status=st.get('status'), current=st.get('current'),
                totals=tot, fingerprint=fingerprint(root, areas), clusters=cls, cluster_count=len(cls))


def line_of(r):
    if r['status'] != 'scanned':
        return f"[genflow_scan] {'대상 아님' if r['status'] == 'not_applicable' else '오류'} · {r.get('reason')}"
    return '[genflow_scan] ' + ', '.join(f'{a} {r["totals"].get(a, 0)}' for a in r['areas']) + \
        f" · 흐름 상태 {r.get('flow_status')} · 현재 단계 {r.get('current')}"


# ---------- 자기 시험 ----------
def _mk(d, st):
    os.makedirs(os.path.join(d, 'vibe', 'gen'), exist_ok=True)
    with open(state_path(d), 'w', encoding='utf-8') as f:
        json.dump(st, f, ensure_ascii=False)


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c)
        print(('PASS ' if c else 'FAIL ') + n)
    tmp = tempfile.mkdtemp(prefix='genflow_scan_')
    try:
        r = scan(os.path.join(tmp, 'none'))
        chk('state.json 없음 = 대상 아님, 묶음 0', r['status'] == 'not_applicable' and r['cluster_count'] == 0)
        d1 = os.path.join(tmp, 'w')
        _mk(d1, {'status': 'waiting', 'current': 'G6', 'blocked': None, 'updatedAt': 'T1',
                 'waiting': {'point': 5, 'name': '화면 설계 확정', 'after': 'G6', 'next': 'G7'},
                 'steps': {'G1': {'status': 'done'}, 'G6': {'status': 'done'}}})
        ap = os.path.join(d1, 'vibe', 'gen', 'approvals.jsonl')
        r = scan(d1)
        chk('waiting = GENWAIT 1, GENGATE 0', r['totals'] == {'GENWAIT': 1, 'GENGATE': 0})
        chk('GENWAIT 묶음 키 = 확정 지점 5', [c['key'] for c in r['clusters']] == ['GENWAIT|point5'])
        chk('approvals.jsonl 쓰지 않음', not os.path.exists(ap))
        r = scan(d1, ['GENGATE'])
        chk('GENGATE 만 고름 = 묶음 0', r['cluster_count'] == 0 and r['totals'] == {'GENGATE': 0})
        d2 = os.path.join(tmp, 'b')
        _mk(d2, {'status': 'blocked', 'current': 'G4', 'waiting': None, 'blocked': {'step': 'G4', 'why': 'FK 검사 2건'},
                 'steps': {'G4': {'status': 'failed', 'name': 'DB 설계', 'why': 'FK 검사 2건'}, 'G5': {'status': 'failed'},
                           'G3': {'status': 'done'}}})
        r = scan(d2)
        chk('blocked + failed 2 = GENGATE 3, GENWAIT 0', r['totals'] == {'GENWAIT': 0, 'GENGATE': 3})
        chk('GENGATE 키 겹침 없음', len({c['key'] for c in r['clusters']}) == 3)
        chk('영역 고르기 --area', pick_areas('genwait', None) == ['GENWAIT'] and pick_areas('X', None) is None)
        chk('영역 고르기 --out work_GENGATE.json', pick_areas(None, os.path.join(tmp, 'work_GENGATE.json')) == ['GENGATE'])
        chk('영역 고르기 없음 = 두 영역', pick_areas(None, os.path.join(tmp, 'x.json')) == ['GENWAIT', 'GENGATE'])
        out = os.path.join(tmp, 'work_GENWAIT.json')
        rc = main(['--root', d1, '--out', out])
        w1 = json.load(open(out, encoding='utf-8'))
        chk('main --out work_GENWAIT.json = GENWAIT 만', rc == 0 and w1['areas'] == ['GENWAIT'] and w1['totals'] == {'GENWAIT': 1})
        rc = main(['--root', d1, '--out', out, '--if-changed'])
        chk('--if-changed 변화 없음 = 지난 결과 유지', rc == 0 and json.load(open(out, encoding='utf-8'))['at'] == w1['at'])
        d3 = os.path.join(tmp, 'e')
        os.makedirs(os.path.join(d3, 'vibe', 'gen'))
        open(state_path(d3), 'w').write('{깨짐')
        chk('state.json 깨짐 = 오류 상태, 예외 없음', scan(d3)['status'] == 'error')
        chk('알 수 없는 영역 = exit 2', main(['--root', d1, '--area', 'NOPE', '--out', out]) == 2)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


def main(argv):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    known = {'--root', '--project', '--area', '--out', '--if-changed', '--selftest', '-h', '--help'}
    flags = [a for a in argv if a.startswith('--') or a in ('-h',)]
    if any(a not in known for a in flags) or '-h' in argv or '--help' in argv:
        print(__doc__)
        return 0 if all(a in ('-h', '--help') for a in flags) else 2
    if '--selftest' in argv:
        return selftest()

    def val(k, d=None):
        if k in argv:
            i = argv.index(k)
            return argv[i + 1] if i + 1 < len(argv) else d
        return d
    out = val('--out', OUT_DEF)
    root = os.path.abspath(val('--root') or val('--project') or ROOT)
    areas = pick_areas(val('--area'), out)
    if areas is None:
        print(f"[genflow_scan] 알 수 없는 영역 {val('--area')} · 허용 {', '.join(AREAS)}")
        return 2
    if '--if-changed' in argv and os.path.isfile(out):
        try:
            with open(out, encoding='utf-8') as f:
                prev = json.load(f)
            if prev.get('status') == 'scanned' and prev.get('root') == root and \
                    prev.get('fingerprint') == fingerprint(root, areas):
                print(f"[genflow_scan] 생성 흐름 상태 변화 없음 · 지난 결과 유지({prev.get('at')})")
                return 0
        except (OSError, ValueError):
            pass
    r = scan(root, areas)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    write_json(out, r, indent=1)
    print(line_of(r))
    for c in r['clusters']:
        print(f"   {c['kind_name']} {c['count']} {c['what']} | {', '.join(c['refs'][:3])}")
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
