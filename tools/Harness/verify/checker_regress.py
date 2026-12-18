# -*- coding: utf-8 -*-
"""검사기 자체 회귀(P3 · 2026-11-06 근본 보완 · W8 플랜 1-6 확장) — 골든 화면의 원장 판정 스냅숏을 기준으로, 검사기·공용 컴포넌트를 고친 뒤 판정이 어떻게 바뀌었는지 대조한다.

  python tools/Harness/verify/checker_regress.py <ID>                       # 기준(Doc/verify/_checker_golden/<ID>.csv)과 현재 원장 대조 → Doc/verify/<ID>/_checker_regress.md
  python tools/Harness/verify/checker_regress.py <ID> --baseline [--only 문자열]   # 현재 원장을 기준으로 저장(--only: target 에 문자열이 있는 행만 갱신 · 나머지 기준 행 보존)
  python tools/Harness/verify/checker_regress.py <ID> --approve [--by 이름]       # 차이가 났던 received(.received.csv) 를 기준으로 승격(ApprovalTests 규약 차용)
  python tools/Harness/verify/checker_regress.py <ID> --strict                    # 악화 ≥1 이면 exit 2(기본은 경고만)
  python tools/Harness/verify/checker_regress.py --selftest                       # 자가 시험(임시 폴더, 저장소 쓰기 없음) ALL PASS 0 · SOME FAIL 1
종료코드: 기본 0(경고) · --strict 악화 → 2 · 기준이 승인된 스냅샷 행(target '스냅샷' · 기준 PASS)이 FAIL 로 바뀌면 항상 2(run_verify GATE_WARN)
자동 승인: 사용자 판정 행(tobe_ref '수동 사용자판정' 또는 _user_verdicts_direct.csv) 은 대조 때 기준을 그 값으로 갱신한다(approved_by=사용자) — '사용자 판정 = 승인'
"""
import csv, datetime, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
csv.field_size_limit(10 ** 8)
GOLD = os.path.join(ROOT, 'Doc', 'verify', '_checker_golden')
BAD = ('FAIL',)
COLS = ['row_id', 'rule_id', 'target', 'result', 'evidence_head', 'saved_at', 'approved_by', 'approved_at', 'verdict_src']


def rd(p):
    if not os.path.exists(p): return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def wr(p, rows):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    tmp = f'{p}.{os.getpid()}.tmp'
    with open(tmp, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=COLS); w.writeheader(); w.writerows([{k: r.get(k, '') for k in COLS} for r in rows])
    os.replace(tmp, p)


def snap_row(r, now, by='', src=''):
    return {'row_id': r['row_id'], 'rule_id': r['rule_id'], 'target': (r.get('target') or '')[:80], 'result': r['result'], 'evidence_head': (r.get('evidence') or '')[:80].replace('\n', ' '),
            'saved_at': now, 'approved_by': by, 'approved_at': now if by else '', 'verdict_src': src}


def arg_guard(av, allow=(), takes=()):
    """2026-12-03 옵션 이름 검사: '--help', '-h' → 사용법 뒤 0, 허용 목록 밖 '-' 인자 → 사용법 뒤 2, 그 밖 None. takes 옵션의 다음 인자는 값으로 건너뜀"""
    skip = False
    for x in av:
        if skip:
            skip = False; continue
        if x in ('--help', '-h'):
            print(__doc__); return 0
        if x.startswith('-') and x not in allow:
            print(f'[checker_regress] 모르는 옵션 {x}'); print(__doc__); return 2
        skip = x in takes
    return None


def selftest():
    return _selftest()


def _selftest(expect_snap_rc=2):
    """2026-12-18 자가 시험: 임시 폴더를 ROOT 로 두고 원장 표본 R1~R4 로 대조, --strict, 승인 스냅샷 악화, 사용자 판정 자동 승인, --approve, --baseline --only, snap_row 를 확인한다. DB, 네트워크, 저장소 쓰기 없음.
    expect_snap_rc 는 뒤집기 확인용(0 을 주면 SOME FAIL 이 나와야 함)"""
    import contextlib, io, shutil, tempfile
    global ROOT, GOLD
    o_root, o_gold, o_argv = ROOT, GOLD, sys.argv
    tmp = tempfile.mkdtemp(prefix='checker_regress_st_')
    res = []
    def chk(name, ok, got=''):
        res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else f'  got={got}'))
    def put_csv(p, cols, rows):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.DictWriter(f, fieldnames=cols); w.writeheader(); w.writerows(rows)
    def run(*args):
        sys.argv = ['checker_regress.py'] + list(args)
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf): rc = main()
        return rc, buf.getvalue()
    LCOL = ['row_id', 'rule_id', 'target', 'result', 'evidence', 'tobe_ref']
    try:
        ROOT = tmp; GOLD = os.path.join(tmp, 'Doc', 'verify', '_checker_golden')
        mid = 'ZZT01'; led = os.path.join(tmp, 'Doc', 'verify', mid, 'verify_ledger.csv')
        gp = os.path.join(GOLD, f'{mid}.csv'); rp = os.path.join(GOLD, f'{mid}.received.csv'); md = os.path.join(tmp, 'Doc', 'verify', mid, '_checker_regress.md')
        cur = [{'row_id': 'R1', 'rule_id': 'K1', 'target': '조회 버튼', 'result': 'FAIL', 'evidence': 'e1', 'tobe_ref': ''},
               {'row_id': 'R2', 'rule_id': 'K2', 'target': '저장 버튼', 'result': 'PASS', 'evidence': 'e2', 'tobe_ref': ''},
               {'row_id': 'R4', 'rule_id': 'K4', 'target': '그리드 X 열', 'result': 'FAIL', 'evidence': 'e4', 'tobe_ref': '수동 사용자판정 2026-12-18'}]
        r3 = {'row_id': 'R3', 'rule_id': 'K3', 'target': '스냅샷 A', 'result': 'FAIL', 'evidence': 'e3', 'tobe_ref': ''}
        gold = [{'row_id': 'R1', 'rule_id': 'K1', 'target': '조회 버튼', 'result': 'PASS'}, {'row_id': 'R2', 'rule_id': 'K2', 'target': '저장 버튼', 'result': 'FAIL'},
                {'row_id': 'R4', 'rule_id': 'K4', 'target': '그리드 X 열', 'result': 'PASS'}]
        g3 = {'row_id': 'R3', 'rule_id': 'K3', 'target': '스냅샷 A', 'result': 'PASS'}
        # (1) R3 없음: 악화 1, 개선 1, 자동 승인 1 → rc 0
        put_csv(led, LCOL, cur); put_csv(gp, COLS, gold)
        rc, _ = run(mid)
        recv = [r['row_id'] for r in rd(rp)]; mdt = open(md, encoding='utf-8').read() if os.path.exists(md) else ''
        chk('(1) 대조 rc 0, received R1 R2, 악화 1', rc == 0 and sorted(recv) == ['R1', 'R2'] and '악화(기준 비FAIL → 현재 FAIL): **1**' in mdt, (rc, recv))
        # (4) 사용자 판정 R4 는 기준이 FAIL, 사용자(CheckList) 로 갱신되고 received 에 없음
        b4 = {r['row_id']: r for r in rd(gp)}.get('R4', {})
        chk('(4) 사용자 판정 자동 승인', b4.get('result') == 'FAIL' and b4.get('approved_by') == '사용자(CheckList)' and 'R4' not in recv, (b4.get('result'), b4.get('approved_by')))
        # (2) 같은 자료 --strict → rc 2
        rc, _ = run(mid, '--strict')
        chk('(2) --strict 악화 rc 2', rc == 2, rc)
        # (3) 승인 스냅샷 R3 PASS → FAIL 이면 --strict 없이 rc 2
        put_csv(led, LCOL, cur + [r3]); put_csv(gp, COLS, gold + [g3])
        rc, _ = run(mid)
        chk(f'(3) 승인 스냅샷 악화 rc {expect_snap_rc}', rc == expect_snap_rc, rc)
        # (5) --approve --by T → 기준 R1 approved_by T, received 삭제
        rc, _ = run(mid, '--approve', '--by', 'T')
        b1 = {r['row_id']: r for r in rd(gp)}.get('R1', {})
        chk('(5) --approve 승격, received 삭제', rc == 0 and b1.get('approved_by') == 'T' and b1.get('result') == 'FAIL' and not os.path.exists(rp), (rc, b1.get('approved_by'), os.path.exists(rp)))
        # (6) --baseline --only 버튼 → target 에 '버튼' 없는 기준 행(R3, R4) 보존
        put_csv(gp, COLS, gold + [g3])
        rc, _ = run(mid, '--baseline', '--only', '버튼')
        bb = {r['row_id']: r for r in rd(gp)}
        chk('(6) --baseline --only 나머지 행 보존', rc == 0 and set(bb) == {'R1', 'R2', 'R3', 'R4'} and bb['R3']['result'] == 'PASS' and bb['R4']['result'] == 'PASS' and bb['R1']['result'] == 'FAIL', (rc, sorted(bb)))
        # (7) snap_row evidence_head 80자 이하, 줄바꿈 없음
        sr = snap_row({'row_id': 'R9', 'rule_id': 'K9', 'target': 't', 'result': 'PASS', 'evidence': ('가\n' * 100)}, '2026-12-18 00:00')
        chk('(7) snap_row evidence_head 80자, 줄바꿈 없음', len(sr['evidence_head']) <= 80 and '\n' not in sr['evidence_head'], repr(sr['evidence_head'][:20]))
    except Exception as e:
        chk('예외 없이 끝남', False, repr(e))
    finally:
        ROOT, GOLD, sys.argv = o_root, o_gold, o_argv
        shutil.rmtree(tmp, ignore_errors=True)
    ok = bool(res) and all(res)
    print('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


def main():
    if '--selftest' in sys.argv:
        return selftest()
    rc = arg_guard(sys.argv[1:], ('--baseline', '--only', '--approve', '--by', '--strict'), ('--only', '--by'))
    if rc is not None:
        return rc
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a:
        print(__doc__); return 2
    opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv and sys.argv.index(k) + 1 < len(sys.argv) else ''
    mid = a[0].upper(); led = os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv')
    if not os.path.exists(led):
        print(f'[checker_regress] {mid}: 원장 없음'); return 0
    cur = {r['row_id']: r for r in rd(led)}
    gp = os.path.join(GOLD, f'{mid}.csv'); rp = os.path.join(GOLD, f'{mid}.received.csv')
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    base = {r['row_id']: r for r in rd(gp)}
    direct = {(d.get('row_id') or '').strip(): d for d in rd(os.path.join(ROOT, 'Doc', 'verify', '_user_verdicts_direct.csv')) if (d.get('menu_id') or '').upper() == mid}
    if '--baseline' in sys.argv:
        only = opt('--only')
        rows = [snap_row(r, now, by=('사용자(' + ('대화' if r['row_id'] in direct else 'CheckList') + ')') if (r.get('tobe_ref') or '').startswith('수동 사용자판정') else '', src='user' if (r.get('tobe_ref') or '').startswith('수동 사용자판정') else 'checker') for r in cur.values() if not only or only in (r.get('target') or '')]
        if only and base:
            keep = [b for rid, b in base.items() if rid not in {x['row_id'] for x in rows}]
            rows = keep + rows
        wr(gp, rows)
        print(f"[checker_regress] {mid}: 기준 저장 {len(rows)}행{(' (--only ' + only + ')') if only else ''} → {os.path.relpath(gp, ROOT)}"); return 0
    if '--approve' in sys.argv:
        rec = {r['row_id']: r for r in rd(rp)}
        if not rec:
            print(f'[checker_regress] {mid}: received 없음(차이가 난 실행이 없었다) — 승인할 것 없음'); return 0
        by = opt('--by') or '사용자'
        for rid, r in rec.items():
            r['approved_by'] = by; r['approved_at'] = now; r['verdict_src'] = 'approved'; base[rid] = r
        wr(gp, list(base.values()))
        try: os.remove(rp)
        except OSError: pass
        print(f"[checker_regress] {mid}: received {len(rec)}행 → 기준 승격(by {by}) · 기준 {len(base)}행"); return 0
    if not base:
        print(f'[checker_regress] {mid}: 기준 없음(골든 화면 아님) — 대조 생략'); return 0
    worse, better, changed, auto = [], [], [], []
    for rid, b in list(base.items()):
        c = cur.get(rid)
        if not c: continue
        user = (c.get('tobe_ref') or '').startswith('수동 사용자판정') or rid in direct
        if b['result'] == c['result']: continue
        if user:  # 사용자 판정 = 승인 → 기준을 그 값으로(검사기 결과 변화로 세지 않는다)
            base[rid] = snap_row(c, now, by='사용자(' + ('대화' if rid in direct else 'CheckList') + ')', src='user'); auto.append(rid); continue
        rec = (rid, c['rule_id'], c['target'][:60], b['result'], c['result'], (c.get('evidence') or '')[:100].replace('\n', ' '), '스냅샷' in (c.get('target') or ''), (b.get('approved_by') or ''))
        if c['result'] in BAD and b['result'] not in BAD: worse.append(rec)
        elif b['result'] in BAD and c['result'] not in BAD: better.append(rec)
        else: changed.append(rec)
    gone = [rid for rid in base if rid not in cur]; new = [rid for rid in cur if rid not in base]
    if auto:
        wr(gp, list(base.values()))
    # received = 차이가 난 행의 현재 값(승격 대기) — 차이 없으면 지운다
    diff_ids = [x[0] for x in worse + better + changed]
    if diff_ids:
        wr(rp, [snap_row(cur[rid], now, src='received') for rid in diff_ids])
    elif os.path.exists(rp):
        try: os.remove(rp)
        except OSError: pass
    snap_bad = [x for x in worse if x[6] and x[3] == 'PASS']  # 승인(기준 PASS)된 스냅샷이 FAIL 로
    saved = next(iter(base.values()), {}).get('saved_at', '')
    out = [f'# 검사기 회귀 대조 {mid} — 기준 {saved} ({len(base)}행) ↔ 현재 {now} ({len(cur)}행)', '',
           f'- 악화(기준 비FAIL → 현재 FAIL): **{len(worse)}** (그중 승인 스냅샷 {len(snap_bad)}) · 개선(FAIL → 비FAIL): {len(better)} · 그 외 변경: {len(changed)} · 사용자 판정 자동 승인 {len(auto)} · 기준에만 있는 행 {len(gone)} · 새 행 {len(new)}',
           f"- 승격 대기(received): {os.path.relpath(rp, ROOT) if diff_ids else '없음'} — 확인 뒤 `checker_regress.py {mid} --approve --by 이름`", '']
    for title, lst in (('## 악화 — 검사기 수정이 허위 FAIL 을 만들었는지 확인', worse), ('## 개선', better), ('## 그 외 변경', changed)):
        out.append(title); out.append('')
        out.append('| row_id | 규칙 | 대상 | 기준 | 현재 | 현재 증거 | 승인자 |'); out.append('|---|---|---|---|---|---|---|')
        for rec in lst[:200]: out.append('| ' + ' | '.join(str(x).replace('|', '／') for x in (rec[0], rec[1], rec[2], rec[3], rec[4], rec[5], rec[7])) + ' |')
        out.append('')
    vd = os.path.join(ROOT, 'Doc', 'verify', mid); os.makedirs(vd, exist_ok=True)
    with open(os.path.join(vd, '_checker_regress.md'), 'w', encoding='utf-8') as f: f.write('\n'.join(out))
    print(f'[checker_regress] {mid}: 악화 {len(worse)}(승인 스냅샷 {len(snap_bad)}) · 개선 {len(better)} · 변경 {len(changed)} · 자동 승인 {len(auto)} → Doc/verify/{mid}/_checker_regress.md' + (' ⚠ 악화 행 확인' if worse else ''))
    if snap_bad or ('--strict' in sys.argv and worse):
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main())
