# -*- coding: utf-8 -*-
"""원장 전후 대조 (2026-11-20 CheckList 속도 개선 플랜 R0)
   속도 변경(대기 제거, AI 검토 묶기, 병렬)이 판정을 바꾸지 않았는지 row_id 별 result 로 확인한다.

  python tools/Harness/verify/ledger_diff.py <MENU_ID> --save <이름>      지금 원장을 기준선으로 보관(Doc/verify/<ID>/baseline/<이름>/)
  python tools/Harness/verify/ledger_diff.py <MENU_ID> --base <이름>      기준선과 지금 원장 대조
  python tools/Harness/verify/ledger_diff.py --files <전.csv> <후.csv>    파일 2개 직접 대조
  python tools/Harness/verify/ledger_diff.py --selftest

  python tools/Harness/verify/ledger_diff.py <MENU_ID> --stamp --mode old|new  CheckList 측정 직후 지금 원장에 지문(검사기, 데이터 시점, 속도 방식) 기록
      --save 도 --mode 를 받아 같은 지문을 남긴다

  출력 = 결과 분포 전후, 바뀐 행(전 → 후), 한쪽에만 있는 행, 차이 행마다 원인 분류. 결과 파일 Doc/verify/<ID>/ledger_diff.json
  종료코드 0 = 차이 0건 / 1 = 차이 있음 / 2 = 입력 오류

  원인 분류(개선안 20261204044431_VISION, 개념 .vibe/orch/vision/concept_20261204_L4_useraxis_checklistTime.md)
    지문 = Doc/verify/<ID>/ledger_stamp.json 의 원장 SHA1 별 { checker 검사기 파일 SHA1, data_at 측정 시작 시각, mode 속도 방식 }
    속도 방식 = 검사기 지문 같음, 데이터 시점 차 DATA_GAP_MIN 분 이내, 방식 다름(종전 old → 새 new)
    검사기 변경 = 검사기 지문 다름, 방식 같음. 또는 행 정의(expected, oracle, method, asis_ref)가 바뀐 행
    데이터 변경 = 검사기 지문 같음, 데이터 시점 차 DATA_GAP_MIN 분 초과, 방식 같음
    미확인 = 지문 없음, 둘 이상 바뀜, 셋 다 같은데 판정이 다름
    네 분류 합 = 차이 행 수(바뀐 행 + 전에만 + 후에만)
"""
import argparse, collections, csv, datetime, glob, hashlib, json, os, shutil, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
csv.field_size_limit(10 ** 8)
KEEP = ('verify_ledger.csv', '_test_timing.jsonl', 'llm_usage.csv', 'llm_review.csv', 'run_verify.result.json', 'unverified_triage.json')
# 검사기 지문 대상(원장 행과 판정을 만드는 코드). 속도 방식 전환은 이 파일들 안의 방식 값이라 두 측정의 지문이 같아야 대조가 성립함
CHECKER_GLOBS = ('tools/Harness/verify/*.py', 'tools/E2E/**/*.ts', 'Doc/e2e/specs/*.ts')
DATA_GAP_MIN = 180
DEF_COLS = ('expected', 'oracle', 'method', 'asis_ref')
CAUSES = ('속도 방식', '검사기 변경', '데이터 변경', '미확인')
STAMP = 'ledger_stamp.json'


def read(p):
    with open(p, encoding='utf-8-sig', newline='') as f:
        return {r['row_id']: r for r in csv.DictReader(f) if r.get('row_id')}


def diff(a, b):
    """(바뀐 행 [(row_id, rule, 전, 후)], 전에만 [row_id], 후에만 [row_id])"""
    ch = [(k, a[k].get('rule_id', ''), a[k].get('result', ''), b[k].get('result', '')) for k in sorted(a) if k in b and a[k].get('result', '') != b[k].get('result', '')]
    return ch, sorted(k for k in a if k not in b), sorted(k for k in b if k not in a)


def sha1_of(p):
    h = hashlib.sha1()
    with open(p, 'rb') as f:
        for blk in iter(lambda: f.read(1 << 20), b''):
            h.update(blk)
    return h.hexdigest()


def same_baselines(base_root, name, sha):
    """같은 내용 기준선 이름 목록. 2026-12-03 개선안 20261201083040_SELF: D2~D4 기준선 원장 SHA1 동일(eb4aa4d9)로 단계별 영향을 가를 수 없던 문제."""
    out = []
    if not os.path.isdir(base_root):
        return out
    for nm in sorted(os.listdir(base_root)):
        lp = os.path.join(base_root, nm, 'verify_ledger.csv')
        if nm == name or not os.path.isfile(lp):
            continue
        s = ''
        try:
            s = json.load(open(os.path.join(base_root, nm, 'baseline.json'), encoding='utf-8')).get('sha1', '')
        except (OSError, ValueError):
            pass
        if (s or sha1_of(lp)) == sha:
            out.append(nm)
    return out


def checker_fp(root=None):
    """검사기 파일 SHA1(경로 순서 고정). 파일 0개면 빈 값"""
    root = root or ROOT; h = hashlib.sha1(); n = 0
    files = sorted({os.path.normpath(p) for g in CHECKER_GLOBS for p in glob.glob(os.path.join(root, g), recursive=True) if os.path.isfile(p) and 'node_modules' not in p})
    for p in files:
        h.update(os.path.relpath(p, root).replace('\\', '/').encode('utf-8')); h.update(sha1_of(p).encode('ascii')); n += 1
    return h.hexdigest() if n else ''


def data_at_of(vd):
    """측정 시작 시각(run_verify.result.json started). 없으면 원장 수정 시각"""
    try:
        s = json.load(open(os.path.join(vd, 'run_verify.result.json'), encoding='utf-8')).get('started', '')
        if s:
            return str(s)[:19].replace('T', ' ')
    except (OSError, ValueError, AttributeError):
        pass
    p = os.path.join(vd, 'verify_ledger.csv')
    return datetime.datetime.fromtimestamp(os.path.getmtime(p)).strftime('%Y-%m-%d %H:%M:%S') if os.path.exists(p) else ''


def read_stamps(vd):
    try:
        return json.load(open(os.path.join(vd, STAMP), encoding='utf-8')) or {}
    except (OSError, ValueError):
        return {}


def write_stamp(vd, mode='', root=None):
    """지금 원장 SHA1 에 지문 기록. 반환 지문"""
    sha = sha1_of(os.path.join(vd, 'verify_ledger.csv')); st = read_stamps(vd)
    st[sha] = {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'checker': checker_fp(root), 'data_at': data_at_of(vd), 'mode': mode or ''}
    with open(os.path.join(vd, STAMP), 'w', encoding='utf-8') as f:
        json.dump(st, f, ensure_ascii=False, indent=1)
    return dict(st[sha], sha1=sha)


def _ms(s):
    try:
        return datetime.datetime.strptime(str(s)[:19], '%Y-%m-%d %H:%M:%S').timestamp()
    except ValueError:
        return None


def run_cause(sa, sb, gap_min=DATA_GAP_MIN):
    """두 측정 지문 → (원인, 사유). 행 정의 변경은 classify 에서 따로 봄"""
    if not sa or not sb or not sa.get('checker') or not sb.get('checker'):
        return '미확인', '기준선 또는 지금 원장 지문 없음(ledger_stamp.json)'
    ck = sa['checker'] == sb['checker']; ta, tb = _ms(sa.get('data_at')), _ms(sb.get('data_at'))
    dt = None if ta is None or tb is None else abs(tb - ta) <= gap_min * 60
    ma, mb = sa.get('mode', ''), sb.get('mode', ''); md = bool(ma and mb and ma != mb)
    if dt is None:
        return '미확인', '측정 시각 없음'
    if not ck:
        return ('미확인', '검사기 지문과 속도 방식이 함께 바뀜') if md else ('검사기 변경', f"검사기 지문 {sa['checker'][:8]} → {sb['checker'][:8]}")
    if not dt:
        return ('미확인', '데이터 시점과 속도 방식이 함께 바뀜') if md else ('데이터 변경', f"측정 시각 {sa.get('data_at')} → {sb.get('data_at')}(차 {gap_min}분 초과)")
    if md:
        return '속도 방식', f'검사기 지문 같음, 측정 시각 차 {gap_min}분 이내, 방식 {ma} → {mb}'
    return '미확인', '검사기 지문, 데이터 시점, 속도 방식이 같은데 판정이 다름'


def classify(a, b, ch, only_a, only_b, sa=None, sb=None):
    """차이 행마다 원인 분류. 반환 rows [{row_id, kind, rule, before, after, cause, why}]"""
    rc, rw = run_cause(sa, sb); rows = []
    for k, rule, x, y in ch:
        dcols = [c for c in DEF_COLS if a[k].get(c, '') != b[k].get(c, '')]
        if dcols and rc != '속도 방식':  # 같은 행의 규칙 정의 글이 바뀜 = 검사기 쪽. 대조가 성립한 측정(속도 방식)에서는 방식 원인으로 둠
            rows.append({'row_id': k, 'kind': 'changed', 'rule': rule, 'before': x, 'after': y, 'cause': '검사기 변경', 'why': '행 정의 바뀜: ' + ', '.join(dcols)})
        else:
            rows.append({'row_id': k, 'kind': 'changed', 'rule': rule, 'before': x, 'after': y, 'cause': rc, 'why': rw})
    for k in only_a:
        rows.append({'row_id': k, 'kind': 'only_before', 'rule': a[k].get('rule_id', ''), 'before': a[k].get('result', ''), 'after': '', 'cause': rc, 'why': rw})
    for k in only_b:
        rows.append({'row_id': k, 'kind': 'only_after', 'rule': b[k].get('rule_id', ''), 'before': '', 'after': b[k].get('result', ''), 'cause': rc, 'why': rw})
    return rows


def report(a, b, label_a, label_b, sa=None, sb=None):
    ch, only_a, only_b = diff(a, b)
    da = collections.Counter(r.get('result', '') for r in a.values()); db = collections.Counter(r.get('result', '') for r in b.values())
    print(f'[원장 대조] 전 {label_a} {len(a)}행 · 후 {label_b} {len(b)}행')
    print('  결과 분포 전: ' + ' · '.join(f'{k} {v}' for k, v in sorted(da.items())))
    print('  결과 분포 후: ' + ' · '.join(f'{k} {v}' for k, v in sorted(db.items())))
    mv = collections.Counter((x[2], x[3]) for x in ch)
    print(f'  바뀐 행 {len(ch)} · 전에만 {len(only_a)} · 후에만 {len(only_b)}')
    for (x, y), n in sorted(mv.items(), key=lambda t: -t[1]):
        print(f'    {x} → {y}: {n}행')
    rows = classify(a, b, ch, only_a, only_b, sa, sb); cnt = collections.Counter(r['cause'] for r in rows)
    cause_count = {c: cnt.get(c, 0) for c in CAUSES}
    print(f'  원인 분류(차이 {len(rows)}행): ' + ' · '.join(f'{c} {n}' for c, n in cause_count.items()) + f' · 합 {sum(cause_count.values())}')
    for r in rows[:40]:
        print(f"    {r['row_id']} [{r['rule']}] {r['before'] or '(없음)'} → {r['after'] or '(없음)'} · 원인 {r['cause']}")
    if len(rows) > 40:
        print(f'    그 밖 {len(rows) - 40}행은 ledger_diff.json rows 참조')
    if rows:
        print(f"  원인 사유(첫 행): {rows[0]['why']}")
    return {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'before': label_a, 'after': label_b, 'rows_before': len(a), 'rows_after': len(b),
            'dist_before': dict(da), 'dist_after': dict(db), 'changed': [list(x) for x in ch], 'only_before': only_a, 'only_after': only_b,
            'same': not ch and not only_a and not only_b,
            'diff_rows': len(rows), 'cause_count': cause_count, 'rows': rows, 'stamp_before': sa or {}, 'stamp_after': sb or {},
            'speed_rows': [r['row_id'] for r in rows if r['cause'] == '속도 방식']}


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        print('PASS' if c else 'FAIL', n); ok = ok and bool(c)
    d = tempfile.mkdtemp()
    try:
        def w(name, rows):
            p = os.path.join(d, name)
            with open(p, 'w', encoding='utf-8-sig', newline='') as f:
                wr = csv.DictWriter(f, fieldnames=['row_id', 'rule_id', 'result']); wr.writeheader(); wr.writerows(rows)
            return p
        base = [{'row_id': 'V-1', 'rule_id': 'A1', 'result': 'PASS'}, {'row_id': 'V-2', 'rule_id': 'A3', 'result': 'ERROR'}, {'row_id': 'V-3', 'rule_id': 'B8', 'result': 'FAIL'}]
        a = read(w('a.csv', base)); b = read(w('b.csv', list(reversed(base))))
        chk('행 순서만 다름 = 차이 0건', diff(a, b) == ([], [], []))
        c = read(w('c.csv', [dict(base[0]), dict(base[1], result='PASS'), {'row_id': 'V-9', 'rule_id': 'K1', 'result': 'NA'}]))
        ch, oa, ob = diff(a, c)
        chk('판정 바뀐 행 1, 전에만 1, 후에만 1', ch == [('V-2', 'A3', 'ERROR', 'PASS')] and oa == ['V-3'] and ob == ['V-9'])
        r = report(a, c, 'a', 'c'); chk('보고 same = False · 분포 기록', r['same'] is False and r['dist_before'] == {'PASS': 1, 'ERROR': 1, 'FAIL': 1})
        chk('같은 원장 same = True', report(a, b, 'a', 'b')['same'] is True)
        vd = os.path.join(d, 'vd'); os.makedirs(vd)
        shutil.copy2(os.path.join(d, 'a.csv'), os.path.join(vd, 'verify_ledger.csv'))
        save_baseline(vd, 'T', 'D2_before')
        save_baseline(vd, 'T', 'D3_before')
        j3 = json.load(open(os.path.join(vd, 'baseline', 'D3_before', 'baseline.json'), encoding='utf-8'))
        shutil.copy2(os.path.join(d, 'c.csv'), os.path.join(vd, 'verify_ledger.csv'))
        save_baseline(vd, 'T', 'D4_before')
        j4 = json.load(open(os.path.join(vd, 'baseline', 'D4_before', 'baseline.json'), encoding='utf-8'))
        chk('같은 내용 보관 = 앞 기준선 알림 · 다른 내용 = 알림 없음', j3['same_as'] == ['D2_before'] and j4['same_as'] == [] and len(j3['sha1']) == 40)
        # 원인 분류(개선안 20261204044431_VISION). 차이 3행(바뀜 1 · 전에만 1 · 후에만 1)
        S = lambda ck, t, m: {'checker': ck, 'data_at': t, 'mode': m}
        def cc(sa, sb, x=c):
            r = report(a, x, 'a', 'c', sa, sb); return r['cause_count'], r
        k, r = cc(None, None)
        chk('지문 없음 = 3행 미확인 · 합 = 차이 행 수', k['미확인'] == 3 and sum(k.values()) == r['diff_rows'] == 3 and all('cause' in x for x in r['rows']))
        k, r = cc(S('A', '2026-12-04 10:00:00', 'old'), S('A', '2026-12-04 11:00:00', 'new'))
        chk('같은 지문, 같은 시점, 방식 다름 = 속도 방식 3행, speed_rows 3', k['속도 방식'] == 3 and len(r['speed_rows']) == 3)
        k, _ = cc(S('A', '2026-12-04 10:00:00', 'new'), S('B', '2026-12-04 11:00:00', 'new'))
        chk('검사기 지문만 다름 = 검사기 변경 3행', k['검사기 변경'] == 3)
        k, _ = cc(S('A', '2026-11-29 10:00:00', 'new'), S('A', '2026-12-04 10:00:00', 'new'))
        chk('데이터 시점만 다름 = 데이터 변경 3행', k['데이터 변경'] == 3)
        k, _ = cc(S('A', '2026-11-29 10:00:00', 'old'), S('B', '2026-12-04 10:00:00', 'new'))
        chk('둘 이상 바뀜 = 미확인 3행', k['미확인'] == 3)
        k, _ = cc(S('A', '2026-12-04 10:00:00', 'new'), S('A', '2026-12-04 10:30:00', 'new'))
        chk('셋 다 같은데 판정 다름 = 미확인 3행', k['미확인'] == 3)
        cd = read(w('cd.csv', [dict(base[0]), dict(base[1], result='PASS'), dict(base[2])])); cd['V-2']['expected'] = 'x2'; a['V-2']['expected'] = 'x1'
        k, _ = cc(S('A', '2026-12-04 10:00:00', 'new'), S('B', '2026-12-04 11:00:00', 'old'), cd)
        chk('행 정의 바뀐 행 = 지문과 상관없이 검사기 변경', k['검사기 변경'] == 1 and sum(k.values()) == 1)
        a['V-2'].pop('expected', None)
        sv = write_stamp(vd, 'new', d)
        chk('지문 기록 = 원장 SHA1 열쇠, 방식 new', read_stamps(vd).get(sv['sha1'], {}).get('mode') == 'new' and 'checker' in sv)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def save_baseline(vd, mid, name, mode=''):
    if mode:
        st = write_stamp(vd, mode); print(f"[OK] 지문 기록 검사기 {st['checker'][:8]} · 측정 시작 {st['data_at']} · 방식 {mode}")
    cur = os.path.join(vd, 'verify_ledger.csv'); base_root = os.path.join(vd, 'baseline')
    sha = sha1_of(cur); same = same_baselines(base_root, name, sha)
    bd = os.path.join(base_root, name); os.makedirs(bd, exist_ok=True); n = 0
    for fn in KEEP:
        if os.path.exists(os.path.join(vd, fn)):
            shutil.copy2(os.path.join(vd, fn), os.path.join(bd, fn)); n += 1
    rows = read(cur); dist = collections.Counter(r.get('result', '') for r in rows.values())
    with open(os.path.join(bd, 'baseline.json'), 'w', encoding='utf-8') as f:
        json.dump({'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'rows': len(rows), 'dist': dict(dist), 'files': n, 'sha1': sha, 'same_as': same}, f, ensure_ascii=False, indent=1)
    print(f"[OK] 기준선 보관 Doc/verify/{mid}/baseline/{name} · 파일 {n}개, 원장 {len(rows)}행, SHA1 {sha[:8]} · " + ' · '.join(f'{k} {v}' for k, v in sorted(dist.items())))
    if same:
        print(f"[WARN] 앞 기준선 {', '.join(same)} 과 원장 내용 같음(SHA1 {sha[:8]}). 원장이 다시 만들어지지 않았으면 단계별 영향을 가를 수 없음. 해당 단계 CheckList 실행 뒤 다시 보관")
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('menu_id', nargs='?'); ap.add_argument('--save'); ap.add_argument('--base'); ap.add_argument('--files', nargs=2); ap.add_argument('--selftest', action='store_true')
    ap.add_argument('--stamp', action='store_true'); ap.add_argument('--mode', choices=['old', 'new'], default='')
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if a.files:
        try:
            r = report(read(a.files[0]), read(a.files[1]), a.files[0], a.files[1])
        except (OSError, KeyError) as e:
            print(f'[ERROR] 원장 읽기 실패: {e}'); return 2
        return 0 if r['same'] else 1
    if not a.menu_id or not (a.save or a.base or a.stamp):
        print(__doc__); return 2
    mid = a.menu_id.upper(); vd = os.path.join(ROOT, 'Doc', 'verify', mid); cur = os.path.join(vd, 'verify_ledger.csv')
    if not os.path.exists(cur):
        print(f'[ERROR] 원장 없음: Doc/verify/{mid}/verify_ledger.csv'); return 2
    if a.stamp:
        if not a.mode:
            print('[ERROR] --stamp 는 --mode old|new 가 필요함'); return 2
        st = write_stamp(vd, a.mode); print(f"[OK] 지문 기록 Doc/verify/{mid}/{STAMP} · 원장 SHA1 {st['sha1'][:8]} · 검사기 {st['checker'][:8]} · 측정 시작 {st['data_at']} · 방식 {a.mode}"); return 0
    if a.save:
        return save_baseline(vd, mid, a.save, a.mode)
    bp = os.path.join(vd, 'baseline', a.base, 'verify_ledger.csv')
    if not os.path.exists(bp):
        print(f'[ERROR] 기준선 없음: Doc/verify/{mid}/baseline/{a.base}/verify_ledger.csv'); return 2
    stamps = read_stamps(vd)
    r = report(read(bp), read(cur), f'기준선 {a.base}', '지금', stamps.get(sha1_of(bp)), stamps.get(sha1_of(cur)))
    json.dump(r, open(os.path.join(vd, 'ledger_diff.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f"[{'OK' if r['same'] else 'DIFF'}] {'판정 차이 0건' if r['same'] else '판정 차이 있음'} → Doc/verify/{mid}/ledger_diff.json")
    return 0 if r['same'] else 1


if __name__ == '__main__':
    sys.exit(main())
