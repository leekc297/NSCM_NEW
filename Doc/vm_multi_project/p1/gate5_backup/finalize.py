"""gate5 result.json → Doc/vm_multi_project/p1/gate5_ledger.json. 줄바꿈 판정 반영, 원장 최종 sha 와 P0 기준 sha 대조."""
import hashlib, json, os, subprocess, time
ROOT = r'C:\Projects\NSCM'
BK = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p1', 'gate5_backup')
d = json.load(open(os.path.join(BK, 'result.json'), encoding='utf-8'))
base = json.load(open(os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p0', 'baseline.json'), encoding='utf-8'))['screens']['items']
lf = lambda b: hashlib.sha256(b.replace(b'\r\n', b'\n')).hexdigest()
for rel, c in d['code_same_as_p0'].items():
    o = subprocess.run(['git', 'show', '6a9a2775f:' + rel], capture_output=True, cwd=ROOT).stdout
    n = open(os.path.join(ROOT, rel), 'rb').read()
    c['same_ignoring_crlf'] = lf(o) == lf(n)
    if not c['same']:
        CR = b'\r\n'
        nc, oc = n.count(CR), o.count(CR)
        c['note'] = f'바이트 차이 = 줄바꿈만(지금 판 CRLF {nc}줄, P0 커밋 판 CRLF {oc}줄). LF 로 맞춘 sha256 일치. Python 실행 결과에 영향 없음'
for m, s in d['screens'].items():
    cur = hashlib.sha256(open(os.path.join(ROOT, 'Doc', 'verify', m, 'verify_ledger.csv'), 'rb').read()).hexdigest()
    bl = base.get(m, {})
    led = bl.get('ledger') or bl.get('verify_ledger') or {}
    s['now_sha256'] = cur
    s['baseline_p0'] = {'wc_l': led.get('wc_l'), 'sha256': led.get('sha256')}
    s['now_equals_p0'] = cur == led.get('sha256')
    for k in ('before', 'after'):
        s[k]['copy'] = f'Doc/vm_multi_project/p1/gate5_backup/{m}/regen_{k}.csv(비교 뒤 삭제)'
code_ok = all(c['same_ignoring_crlf'] for c in d['code_same_as_p0'].values())
d['pass'] = d['row_diff_total'] == 0 and d['restore_ok'] and code_ok and all(
    s['before']['exit'] == 0 and s['after']['exit'] == 0 for s in d['screens'].values())
d['busy_check'] = '2026-12-02 16:09:38 orch-busy collect(fresh, 20261202133651_SELF_2 제외) 16건 중 Doc/verify/<3화면>/, ledger.py, asis_variant.py, facts_lockrules.py 겹침 0 · batch.json 실행 중 항목 0'
d['compare'] = '행 = csv 레코드 전체 열 튜플, 중복 수까지 비교(다중집합). 행 순서 일치도 따로 기록'
d['restore'] = '3화면 모두 재생성 뒤 사본으로 복원(CheckList 가 읽는 원장은 전체 실행 단계가 덧붙인 행이 들어 있어 ledger.py 단독 출력으로 두지 않음). final_sha256 = original.sha256'
d['prev_attempt'] = ('15:59 시도(gate5_ledger.json.bak_failed_20261202133651_SELF_2) 는 원장 파일(CheckList 전체 단계 결과) 과 ledger.py 단독 출력을 비교해 '
                     '행 차이 14,764 로 실패. ledger.py 단독 출력 행 수 = 원장의 49~59%. 원장에는 mapping_trace --to-ledger, judge, eg_ingest 등 run_verify.py 뒤 단계가 행을 덧붙임(run_verify.py:1557 뒤 1644, 2142). '
                     '이번에는 같은 ledger.py 단독 출력끼리 비교')
d['rollback'] = '실패 때 gate5_backup/<ID>/verify_ledger.csv 로 Doc/verify/<ID>/verify_ledger.csv 복원(이번 실행에서 이미 복원함), gate5_backup 폴더와 이 파일 삭제'
d['finalized'] = time.strftime('%Y-%m-%d %H:%M:%S')
json.dump(d, open(os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p1', 'gate5_ledger.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('pass', d['pass'], 'row_diff_total', d['row_diff_total'], 'restore_ok', d['restore_ok'], 'code_ok', code_ok)
for m, s in d['screens'].items():
    print(m, 'rows', s['before']['rows'], s['after']['rows'], 'diff', s['row_diff'], 'final==orig', s['final_equals_original'], 'now==p0', s['now_equals_p0'])
