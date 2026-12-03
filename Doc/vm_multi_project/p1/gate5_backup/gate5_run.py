"""게이트 5: 3화면 ledger.py 재생성 전후 행 비교. 원장은 사본으로 두고 끝에 항상 복원."""
import csv, hashlib, json, os, shutil, subprocess, sys, time
from collections import Counter

ROOT = r'C:\Projects\NSCM'
P1 = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p1')
BK = os.path.join(P1, 'gate5_backup')
LEDGER = os.path.join(ROOT, 'tools', 'Harness', 'verify', 'ledger.py')
BASE_COMMIT = '6a9a2775f'
SCREENS = ['SCP0005', 'DMF0042', 'SSP0014']
csv.field_size_limit(1 << 30)


def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def rows(p):
    with open(p, encoding='utf-8-sig', newline='') as f:
        r = list(csv.reader(f))
    return r[0], r[1:]


def run_ledger(mid, tag, out_copy):
    t = time.time()
    p = subprocess.run([sys.executable, '-u', LEDGER, mid, '--asis', mid], cwd=ROOT, capture_output=True,
                       text=True, encoding='utf-8', errors='replace', timeout=600)
    sec = round(time.time() - t, 1)
    led = os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv')
    shutil.copy2(led, out_copy)
    hd, rs = rows(out_copy)
    return {'exit': p.returncode, 'sec': sec, 'stdout_tail': p.stdout[-600:], 'stderr_tail': p.stderr[-600:],
            'rows': len(rs), 'sha256': sha(out_copy)}, hd, rs


def main():
    res = {'gate': 5, 'title': '3화면 원장 재생성 행 비교(사본 뒤 재생성)',
           'started': time.strftime('%Y-%m-%d %H:%M:%S'),
           'cmd': f'python -u tools/Harness/verify/ledger.py <ID> --asis <ID> (run_verify.py:1366, 1557 과 같은 인자)',
           'method': ('ledger.py 와 import 모듈 2개의 P0 기준 커밋 ' + BASE_COMMIT + ' 판과 지금 판 sha256 비교(code_same_as_p0). '
                      '같으면 전 재생성, 후 재생성을 같은 입력(Doc/asisfacts, Doc/tobefacts, Doc/gen)으로 연속 실행해 행 다중집합 비교. '
                      '비교 기준 원장은 CheckList 전체 단계가 덧붙인 행이 든 verify_ledger.csv 가 아니라 ledger.py 단독 출력'),
           'screens': {}}
    # 코드 판 비교: ledger.py 와 import 모듈
    code = {}
    for rel in ('tools/Harness/verify/ledger.py', 'tools/Harness/verify/asis_variant.py', 'tools/Harness/verify/facts_lockrules.py'):
        old = subprocess.run(['git', 'show', f'{BASE_COMMIT}:{rel}'], cwd=ROOT, capture_output=True).stdout
        cur = open(os.path.join(ROOT, rel), 'rb').read()
        code[rel] = {'p0_sha256': hashlib.sha256(old).hexdigest(), 'now_sha256': hashlib.sha256(cur).hexdigest(),
                     'same': hashlib.sha256(old).hexdigest() == hashlib.sha256(cur).hexdigest()}
    res['code_same_as_p0'] = code
    total = 0
    for mid in SCREENS:
        led = os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv')
        bdir = os.path.join(BK, mid)
        os.makedirs(bdir, exist_ok=True)
        bk = os.path.join(bdir, 'verify_ledger.csv')
        shutil.copy2(led, bk)
        orig = sha(bk)
        s = {'original': {'sha256': orig, 'size': os.path.getsize(bk)},
             'backup': os.path.relpath(bk, ROOT).replace('\\', '/')}
        try:
            a, ha, ra = run_ledger(mid, 'before', os.path.join(bdir, 'regen_before.csv'))
            b, hb, rb = run_ledger(mid, 'after', os.path.join(bdir, 'regen_after.csv'))
            ca, cb = Counter(map(tuple, ra)), Counter(map(tuple, rb))
            only_a, only_b = sum((ca - cb).values()), sum((cb - ca).values())
            s.update({'before': a, 'after': b, 'header_same': ha == hb, 'row_order_same': ra == rb,
                      'rows_only_before': only_a, 'rows_only_after': only_b, 'row_diff': only_a + only_b})
            total += only_a + only_b + (0 if ha == hb else 1)
        finally:
            shutil.copy2(bk, led)
            s['restored_from_copy'] = True
            s['final_sha256'] = sha(led)
            s['final_equals_original'] = s['final_sha256'] == orig
        res['screens'][mid] = s
    res['ended'] = time.strftime('%Y-%m-%d %H:%M:%S')
    res['row_diff_total'] = total
    res['restore_ok'] = all(v['final_equals_original'] for v in res['screens'].values())
    res['pass'] = total == 0 and res['restore_ok'] and all(c['same'] for c in code.values()) and all(v['before']['exit'] == 0 and v['after']['exit'] == 0 for v in res['screens'].values())
    json.dump(res, open(os.path.join(BK, 'result.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(json.dumps({k: res[k] for k in ('row_diff_total', 'restore_ok', 'pass')}, ensure_ascii=False))


if __name__ == '__main__':
    main()
