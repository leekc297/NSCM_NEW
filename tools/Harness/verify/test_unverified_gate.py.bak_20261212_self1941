# 2026-11-25 미검증 해소 게이트 시험(checklist_run.py settle_state, gate) · 사용: py tools/Harness/verify/test_unverified_gate.py
import sys, os, json, csv, shutil, io, contextlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import checklist_run as C
mid = 'ZZGATE0'; vd = os.path.join(C.ROOT, 'Doc', 'verify', mid); os.makedirs(vd, exist_ok=True)
def setup(act, stalled=False, cont=0):
    json.dump({'actionable': act, 'stalled': stalled, 'continue': cont, 'after': {'total': act}}, open(os.path.join(vd, 'unverified_triage.json'), 'w', encoding='utf-8'))
    with open(os.path.join(vd, 'unverified_triage.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['row_id', 'rule_id', 'class', 'actor', 'remedy']); w.writeheader()
        for i in range(act): w.writerow({'row_id': f'V-{i}', 'rule_id': 'A1', 'class': '검사기공백', 'actor': '엔진', 'remedy': 'x'})
def g():
    b = io.StringIO()
    with contextlib.redirect_stdout(b): rc = C.gate(mid)
    return rc, b.getvalue()
ok = True
def chk(n, c, x=''):
    global ok; print('PASS' if c else 'FAIL', n, x); ok &= bool(c)
setup(0); C.settle_state(mid, 'measured', 0); rc, o = g(); chk('처리 대상 0 → 통과', rc == 0, o.strip())
setup(3, stalled=True); C.settle_state(mid, 'measured', 0); rc, o = g(); chk('풀린 행 0 → 재검증 안 함(rc 1) + 남은 행 목록', rc == 1 and 'V-0' in o and '풀린 행 0' in o, o.splitlines()[0])
setup(2, cont=1); C.settle_state(mid, 'measured', 0); rc, o = g(); chk('5회차 상한 도달(continue 1) → rc 1 + 반복 상한', rc == 1 and '반복 상한 도달' in o)
setup(2); C.settle_state(mid, 'failed', 5); rc, o = g(); chk('해소 확인 재측정 실패 → rc 1', rc == 1 and 'rc 5' in o)
setup(4); C.settle_state(mid, 'fullonly', 0); rc, o = g(); chk('남은 행 = 전체 재측정으로만 잴 행 → 통과', rc == 0 and '전체 재검증으로만' in o)
os.remove(os.path.join(vd, 'unverified_settle.json')); rc, o = g(); chk('해소 확인 결과 없음 → rc 1', rc == 1)
# 2026-11-25 F1: 행 ID 이어 붙이기, 같은 대상 결정, 직전 보완 실패, 해소 확인 환경
import unverified_resolve as U
led = [{'row_id': 'T-aaaaaa01', 'source': 'TRACE', 'rule_id': 'F4', 'target': 'SP_XYZ_GET', 'result': '판정필요'},
       {'row_id': 'T-aaaaaa02', 'source': 'TRACE', 'rule_id': 'A6', 'target': 'SP_XYZ_GET', 'result': 'ERROR'},
       {'row_id': 'V-aaaaaa03', 'source': 'RULE', 'rule_id': 'E4', 'target': 'L/T 합계', 'result': 'ERROR'}]
for k in ('row_keys.json',):
    try: os.remove(os.path.join(vd, k))
    except OSError: pass
os.makedirs(vd, exist_ok=True)
f0 = U.id_bridge(mid, [{'row_id': 'V-old00001', 'source': 'RULE', 'rule_id': 'E4', 'target': 'L/T 합계'}])
f1 = U.id_bridge(mid, led)
chk('행 ID 이어 붙이기: 옛 ID → 같은 출처·규칙·대상의 지금 ID', f1('V-old00001') == 'V-aaaaaa03' and f1('V-zzz') == 'V-zzz')
tri = [{'row_id': 'T-aaaaaa02', 'rule_id': 'A6', 'target': 'SP_XYZ_GET', 'class': '검사기공백', 'actor': '엔진', 'remedy': ''},
       {'row_id': 'V-aaaaaa03', 'rule_id': 'E4', 'target': 'L/T 합계', 'class': '검사기공백', 'actor': '엔진', 'remedy': ''}]
dec = {'T-aaaaaa01': {'id': 'R4-D2', 'what': '진입 시나리오', 'rec': '판정필요', 'ref': 'cs:208'}}
n = U.same_target_decisions(mid, tri, led, dec)
chk('같은 대상(SP_XYZ_GET) 측정 불가 행 → 같은 결정, 다른 대상은 그대로', n == 1 and tri[0]['actor'] == '결정' and tri[1]['actor'] == '엔진')
open(os.path.join(vd, '_unverified_plan.md'), 'w', encoding='utf-8').write(chr(10).join(['| No | row_id | 결과 | 사유·고친 곳 |', '|---|---|---|---|', '| 1 | V-old00001* | 고침 | judge.py:10 |', '| 2 | T-x | 결정 | - |']) + chr(10))
pf = U.prev_fix_failed(mid, tri, f1)
chk('직전 조치표 고침인데 지금도 처리 대상(옛 ID 포함) → 직전 보완 실패 표시', pf == 1 and tri[1].get('prev_fail') == 'Y' and '직전 보완 실패' in tri[1]['remedy'])
env = C.settle_env([{'row_id': 'ES-1', 'target': 'SCP E2E authcrud 저장 왕복'}, {'row_id': 'FACT-1'}], ['suite'], [])
chk('해소 확인 환경: E2E 4종은 그 행 종류만, FACT 행 있으면 사실 검토', env['VERIFY_SETTLE'] == '1' and env['VERIFY_SUITE_KINDS'] == 'authcrud' and env['VERIFY_SETTLE_FACT'] == '1')
# 2026-11-25 행 단위 해소: 해소 원장 고정, row_run 결과 반영(닫힘, 시도 2회 뒤 결정), 회차 점검, 게이트
os.makedirs(vd, exist_ok=True)
for f in ('unverified_worklist.csv', 'unverified_worklist.json', 'row_keys.json'):
    try: os.remove(os.path.join(vd, f))
    except OSError: pass
L = [{'row_id': 'V-w1', 'source': 'RULE', 'rule_id': 'A4', 'target': 't1', 'result': 'ERROR'}, {'row_id': 'V-w2', 'source': 'RULE', 'rule_id': 'K3', 'target': 't2', 'result': 'ERROR'},
     {'row_id': 'V-w3', 'source': 'RULE', 'rule_id': 'B4', 'target': 't3', 'result': 'ERROR'}]
def wled(rows):
    with open(os.path.join(vd, 'verify_ledger.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['row_id', 'source', 'rule_id', 'target', 'result', 'evidence']); w.writeheader(); w.writerows(rows)
wled(L)
tri = [dict(r, **{'class': '검사기공백', 'actor': '엔진', 'remedy': ''}) for r in L]
m = U.worklist_sync(mid, tri, L, {'mode': 'full', 'at': 'T1'})
chk('해소 원장 고정: 3행 열림', m['open'] == 3 and m['total'] == 3)
m = U.worklist_sync(mid, tri + [{'row_id': 'V-new', 'rule_id': 'X', 'target': 'n', 'class': '검사기공백', 'actor': '엔진'}], L, {'mode': 'only', 'at': 'T2'})
chk('고정 뒤 새 미검증 행은 넣지 않음', m['total'] == 3)
U.worklist_update(mid, [{'row_id': 'V-w1', 'after': 'PASS', 'state': '닫힘', 'run': 'R1'}, {'row_id': 'V-w2', 'after': 'ERROR', 'state': '열림', 'run': 'R1'}])
m = U.worklist_update(mid, [{'row_id': 'V-w2', 'after': 'ERROR', 'state': '열림', 'run': 'R2'}])
rows_, _ = U.wl_read(mid); st = {w['row_id']: w['state'] for w in rows_}
chk('row_run 판정 = 닫힘 · 시도 2회 뒤 미검증 = 결정 · 시도 없는 행 = 열림', st == {'V-w1': 'closed', 'V-w2': 'decided', 'V-w3': 'open'}, str(st))
b = io.StringIO()
with contextlib.redirect_stdout(b): C.wl_round(mid)
j = json.load(open(os.path.join(vd, 'unverified_worklist.json'), encoding='utf-8'))
chk('회차 점검: 이번 회차 닫힘 2 · 열린 1 → 계속', j['round'] == 1 and j['last_progress'] == 2 and j['continue'] == 1, b.getvalue().strip())
with contextlib.redirect_stdout(io.StringIO()): C.wl_round(mid)
j = json.load(open(os.path.join(vd, 'unverified_worklist.json'), encoding='utf-8'))
chk('회차 점검: 닫힌 행 0 → 반복 끝', j['continue'] == 0)
rc, o = g(); chk('게이트: 열린 행 있음 → rc 1 + 행별 시도 횟수', rc == 1 and 'V-w3' in o and '시도 0회' in o)
wled([dict(L[0], result='PASS'), dict(L[1]), dict(L[2], result='FAIL')])
rc, o = g(); chk('게이트: 원장에서 판정 난 행 = 닫힘 → 열린 행 0 → 통과', rc == 0, o.strip()[:120])
# T824(2026-12-02 SSP0005 T-9c47fb04): DB MODE 가이드 행
for f in ('unverified_worklist.csv', 'unverified_worklist.json'):
    try: os.remove(os.path.join(vd, f))
    except OSError: pass
G = [{'row_id': 'T-9c47fb04', 'source': 'TRACE', 'rule_id': 'X-LOC', 'target': 'filterCalls', 'result': 'ERROR'}, {'row_id': 'V-w9', 'source': 'RULE', 'rule_id': 'B4', 'target': 't9', 'result': 'ERROR'}]
wled(G); sv_scope = U.repair_scope; U.repair_scope = lambda: 'DB_ONLY'
gt = [dict(G[0], **{'class': '대조표사유', 'actor': '가이드', 'remedy': ''}), dict(G[1], **{'class': '검사기공백', 'actor': '엔진', 'remedy': ''})]
m = U.worklist_sync(mid, gt, G, {'mode': 'full', 'at': 'T9'})
rc, o = g(); chk('T824 가이드 행, FE 가이드 없음 → 열린 행으로 셈', m['open'] == 2 and rc == 1 and 'T-9c47fb04' in o)
open(os.path.join(vd, 'FE_GUIDE_20261202_0354.md'), 'w', encoding='utf-8').write('대조표 2행(T-9c47fb04)')
rc, o = g(); chk('T824 FE 가이드 있어도 다른 열린 행이 있으면 rc 1, 가이드 행은 목록에 없음', rc == 1 and 'V-w9' in o and 'T-9c47fb04' not in o)
wled([G[0], dict(G[1], result='PASS')])
rc, o = g(); chk('T824 DB MODE, FE 가이드 있음 → 통과, 미검증 그대로라고 보고', rc == 0 and 'T-9c47fb04' in o and '미검증 그대로' in o, o.strip()[:120])
rows_, _ = U.wl_read(mid); chk('T824 가이드 행 판정은 ERROR, 상태는 열림 그대로', rows_[0]['state'] == 'open' and rows_[0]['result'] == 'ERROR')
U.repair_scope = lambda: 'DB_FE'; rc, o = g(); chk('T824 UI/DB MODE → 열린 행으로 셈', rc == 1 and 'T-9c47fb04' in o); U.repair_scope = sv_scope
# 2026-12-03 개선안 20261202042754_INC_2: 화면선행(선행 FAIL 연결)·사람(결정 등록) 행의 닫는 경로
for f in ('unverified_worklist.csv', 'unverified_worklist.json', 'row_keys.json', '_unverified_decisions.md'):
    try: os.remove(os.path.join(vd, f))
    except OSError: pass
H = [{'row_id': 'V-dd000001', 'source': 'RULE', 'rule_id': 'H2', 'target': 'W_ 칸', 'result': 'ERROR', 'evidence': '[선행 결함 V-ee000001] 체크박스 기능 보완 뒤 측정'},
     {'row_id': 'V-ee000001', 'source': 'RULE', 'rule_id': 'C1', 'target': '체크박스 Week', 'result': 'ERROR', 'evidence': '측정 전'},
     {'row_id': 'V-ff000001', 'source': 'RULE', 'rule_id': 'S1', 'target': '스냅샷', 'result': 'ERROR', 'evidence': '골든 없음'}]
wled(H); sv_scope = U.repair_scope; U.repair_scope = lambda: 'DB_FE'
ht = [dict(H[0], **{'class': '선행결함', 'actor': '보완', 'remedy': ''}), dict(H[2], **{'class': '스냅샷', 'actor': '사람', 'remedy': ''})]
m = U.worklist_sync(mid, ht, H, {'mode': 'full', 'at': 'T10'})
rc, o = g(); chk('화면선행 행, 선행 행 FAIL 아님 · 사람 행, 결정 없음 → 열린 행 2로 셈', m['open'] == 2 and rc == 1 and 'V-dd000001' in o and 'V-ff000001' in o, o.strip()[:120])
wled([H[0], dict(H[1], result='FAIL'), H[2]])
rc, o = g(); chk('화면선행 행, 선행 행 FAIL → 막지 않음, 사람 행은 그대로 셈', rc == 1 and 'V-dd000001' not in o and 'V-ff000001' in o, o.strip()[:120])
open(os.path.join(vd, '_unverified_decisions.md'), 'w', encoding='utf-8').write(chr(10).join(['| 결정 | 정할 내용 | 행 수 | 행 ID | 권장안 | 근거 경로:줄 |', '|---|---|---|---|---|---|', '| D1 | 스냅샷 골든 승인 | 1 | V-ff000001 | 승인 | cs:1 |']) + chr(10))
rc, o = g(); chk('사람 행, 결정 목록 등록 → 열린 행 0 → 통과', rc == 0, o.strip()[:120])
rows_, _ = U.wl_read(mid); chk('두 행 판정은 ERROR, 상태는 열림 그대로', all(w['state'] == 'open' and w['result'] == 'ERROR' for w in rows_ if w['row_id'] in ('V-dd000001', 'V-ff000001')))
wled([H[0], H[1], H[2]]); rc, o = g(); chk('선행 행이 FAIL 에서 ERROR 로 바뀌면 다시 셈', rc == 1 and 'V-dd000001' in o)
# 2026-12-10 개선안 20261203175427_SELF: 결정 목록에 옛 행 ID 로 적은 사람 행 = row_keys.json 키로 지금 ID 에 이어 닫음
wled([H[0], dict(H[1], result='FAIL'), H[2]])
open(os.path.join(vd, '_unverified_decisions.md'), 'w', encoding='utf-8').write(chr(10).join(['| 결정 | 정할 내용 | 행 수 | 행 ID | 권장안 | 근거 경로:줄 |', '|---|---|---|---|---|---|', '| D1 | 스냅샷 골든 승인 | 1 | V-ab000009 | 승인 | cs:1 |']) + chr(10))
try: os.remove(os.path.join(vd, 'row_keys.json'))
except OSError: pass
rc, o = g(); chk('사람 행, 결정 목록에 옛 ID 만 있고 이을 키 없음 → 그대로 셈', rc == 1 and 'V-ff000001' in o, o.strip()[:120])
json.dump({'V-ab000009': 'RULE|S1|스냅샷'}, open(os.path.join(vd, 'row_keys.json'), 'w', encoding='utf-8'), ensure_ascii=False)
rc, o = g(); chk('사람 행, 결정 목록 옛 ID → row_keys.json 키로 지금 ID 에 이음 → 통과', rc == 0, o.strip()[:120])
json.dump({'V-ab000009': 'RULE|S1|스냅샷'}, open(os.path.join(vd, 'row_keys.json'), 'w', encoding='utf-8'), ensure_ascii=False)
br = U.id_bridge_read(mid, H)
chk('이어 붙이기 읽기 함수: 옛 ID → 지금 ID, row_keys.json 은 고치지 않음', br('V-ab000009') == 'V-ff000001' and br('V-zz') == 'V-zz'
    and json.load(open(os.path.join(vd, 'row_keys.json'), encoding='utf-8')) == {'V-ab000009': 'RULE|S1|스냅샷'})
U.repair_scope = sv_scope
shutil.rmtree(vd)
print('ALL PASS' if ok else 'SOME FAIL')
