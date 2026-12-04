# -*- coding: utf-8 -*-
"""decide_apply.reapply 시험(2026-12-03 VMO 20261202043219_VISION)
   python tools/Harness/verify/test_decide_reapply.py
   사례: 실측 같음 = 다시 적용 · 실측 다름 = ERROR 유지 · base 없는 행 = 적용 안 함 · 이미 PASS 로 바뀐 행 = 적용 안 함
   임시 폴더에 원장·ai_recommend.csv·ai_recommend_base.json 을 만들어 파일 단위로 확인. 저장소 Doc/verify 는 읽지도 쓰지도 않음
   종료코드 0 = 전부 통과 · 1 = 실패 있음"""
import csv, json, os, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import decide_apply as D

LED_FIELDS = ['row_id', 'rule_id', 'target', 'result', 'evidence', 'tobe_ref', 'note']


def main():
    ok = True

    def chk(name, cond):
        nonlocal ok
        print(('PASS ' if cond else 'FAIL ') + name); ok = ok and bool(cond)

    with tempfile.TemporaryDirectory() as vd:
        # judge 가 되돌린 뒤의 원장 상태
        led = [{'row_id': 'R1', 'rule_id': 'H6', 'target': 't1', 'result': 'ERROR', 'evidence': '실측  1', 'tobe_ref': '', 'note': ''},       # 실측 같음(공백 차이만)
               {'row_id': 'R2', 'rule_id': 'M3', 'target': 't2', 'result': 'ERROR', 'evidence': '실측 2 달라짐', 'tobe_ref': '', 'note': ''},  # 실측 다름
               {'row_id': 'R3', 'rule_id': 'K3', 'target': 't3', 'result': 'ERROR', 'evidence': '실측 3', 'tobe_ref': '', 'note': ''},        # base 없음
               {'row_id': 'R4', 'rule_id': 'F1', 'target': 't4', 'result': 'PASS', 'evidence': '실측 4', 'tobe_ref': '', 'note': ''},         # 이미 PASS
               {'row_id': 'R5', 'rule_id': 'E3', 'target': 't5', 'result': 'ERROR', 'evidence': '실측 5', 'tobe_ref': '', 'note': ''}]        # ai_recommend 에서 engine
        with open(os.path.join(vd, 'verify_ledger.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
            w = csv.DictWriter(fh, fieldnames=LED_FIELDS); w.writeheader(); w.writerows(led)
        recs = [{'row_id': f'R{i}', 'rule_id': '', 'target': '', 'status': 'applied', 'recommend': '판정필요', 'confidence': '보통', 'reason': f'이유 {i}',
                 'evidence_ref': f'a.cs:{i}', 'alternatives': '', 'action': '', 'at': '2026-12-01 22:02:42'} for i in range(1, 5)]
        recs.append({'row_id': 'R5', 'status': 'engine', 'recommend': '', 'confidence': '', 'reason': '', 'evidence_ref': '', 'alternatives': '', 'action': '', 'at': ''})
        with open(os.path.join(vd, 'ai_recommend.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
            w = csv.DictWriter(fh, fieldnames=D.FIELDS, extrasaction='ignore'); w.writeheader(); w.writerows(recs)
        base = {'R1': {'result': 'ERROR', 'evidence': '실측 1', 'tobe_ref': '', 'note': ''}, 'R2': {'result': 'ERROR', 'evidence': '실측 2', 'tobe_ref': '', 'note': ''},
                'R4': {'result': 'ERROR', 'evidence': '실측 4', 'tobe_ref': '', 'note': ''}, 'R5': {'result': 'ERROR', 'evidence': '실측 5', 'tobe_ref': '', 'note': ''}}
        json.dump(base, open(os.path.join(vd, 'ai_recommend_base.json'), 'w', encoding='utf-8'), ensure_ascii=False)

        logs = []
        out = D.reapply('TEST', say=lambda *a, **k: logs.append(' '.join(map(str, a))), vd=vd)
        with open(os.path.join(vd, 'verify_ledger.csv'), encoding='utf-8-sig', newline='') as fh:
            got = {r['row_id']: r for r in csv.DictReader(fh)}
        chk('실측 같음 = 다시 적용(판정필요 · 표식 · 원 근거 유지)', got['R1']['result'] == '판정필요' and got['R1']['tobe_ref'] == D.REF
            and got['R1']['evidence'].startswith(D.TAG + ' 권장 판정필요(신뢰 보통) — 이유 1 · 근거 a.cs:1') and got['R1']['evidence'].endswith('— 실측: 실측  1') and out['reapplied'] == ['R1'])
        chk('실측 다름 = ERROR 유지 · 달라진 행으로 보고', got['R2']['result'] == 'ERROR' and got['R2']['evidence'] == '실측 2 달라짐' and out['changed'] == ['R2'] and 'R2' in (logs[0] if logs else ''))
        chk('base 없는 행 = 적용 안 함', got['R3']['result'] == 'ERROR' and got['R3']['tobe_ref'] == '' and out['nobase'] == ['R3'])
        chk('이미 PASS 로 바뀐 행 = 적용 안 함', got['R4']['result'] == 'PASS' and got['R4']['tobe_ref'] == '' and out['skipped'] == ['R4'])
        chk('applied 아닌 행(engine) = 대상 아님', got['R5']['result'] == 'ERROR' and 'R5' not in sum(out.values(), []))
        out2 = D.reapply('TEST', say=lambda *a, **k: None, vd=vd)
        with open(os.path.join(vd, 'verify_ledger.csv'), encoding='utf-8-sig', newline='') as fh:
            got2 = {r['row_id']: r for r in csv.DictReader(fh)}
        chk('두 번 불러도 겹쳐 쓰지 않음', out2['reapplied'] == [] and got2['R1']['evidence'] == got['R1']['evidence'])
        n = D.reset_rows(list(got2.values()), base)
        chk('judge 되돌리기와 짝: 다시 적용한 행을 되돌리면 base 로 복원', n == 1)
        os.remove(os.path.join(vd, 'ai_recommend.csv'))
        chk('ai_recommend.csv 없음 = 할 일 없음', D.reapply('TEST', say=lambda *a, **k: None, vd=vd) == {'reapplied': [], 'changed': [], 'nobase': [], 'skipped': []})
    print('TEST ' + ('OK' if ok else 'FAIL'))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
