# -*- coding: utf-8 -*-
"""3개 문서가 지목한 메뉴 전체에 정합검증 실행(2026-10-31) — 문서 행 많은 메뉴부터 · 동시 상한 3(BE 풀 · 메모리 기록)

  저장 시험 = 모든 메뉴 실저장 왕복(2026-11-25 R99). 정리 정의(cleanup_spec.json)가 없으면 run_verify.py 가 gen_cleanup_spec.py --write 로 만들고, 끝나면 save_residue.py 로 잔존 변경을 잰다
  python tools/Harness/verify/run_docs_batch.py [--only A,B] [--skip A,B] [--workers 3]
  결과 = Doc/verify/_batch_docs.csv(메뉴·시작·끝·rc·residue_rc·로그) — 진행율 보고는 이 파일과 doc_proof.py 만 인용한다
"""
import argparse, collections, csv, datetime, json, os, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
# 화면 사실 폴더(개선안 20261205161956_SELF): ctx expectDir(전환 = Doc/asisfacts, 종전 값).
#   AS-IS 단계(2) 대상 아님(신규 프로젝트)이면 AS-IS 화면 대응표(map_screen.csv)가 없어도 됨(없으면 빈 표)
try:
    from vibe_ctx import resolve as _vc_resolve, stage_applies as _vc_stage
    _VC = _vc_resolve(); EXPECT_DIR = _VC['project']['expectDir']; _ST2 = _vc_stage(_VC, 2); ASIS_APPLIES = _ST2.get('applies', True)
    ASIS_NA = '' if ASIS_APPLIES else '대상 아님(%s)' % (_ST2.get('reason') or '신규 프로젝트, 플랜 3.8.2')
except Exception: EXPECT_DIR, ASIS_APPLIES, ASIS_NA = os.path.join(ROOT, 'Doc', 'asisfacts'), True, ''
OUT = os.path.join(ROOT, 'Doc', 'verify', '_batch_docs.csv'); LOGD = os.path.join(ROOT, 'Doc', 'verify', '_batch_logs')
lock = threading.Lock()


def rd(f):
    with open(f, encoding='utf-8-sig') as fh:
        return list(csv.DictReader(fh))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--only', default=''); ap.add_argument('--skip', default=''); ap.add_argument('--workers', type=int, default=3); ap.add_argument('--tier', choices=['all', 'fast', 'slow'], default='fast'); a = ap.parse_args()
    src = os.path.join(ROOT, 'Doc', 'verify', '_doc_proof_rows.csv'); msp = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'map_screen.csv')
    # 개선안 20261205192502_SELF: 원천 파일 없음 = 신규 프로젝트 대상 아님(0), 전환 프로젝트 오류(2). 종전 Traceback
    if ASIS_NA and not os.path.exists(src):
        print(f'run_docs_batch: {ASIS_NA}, 원천 파일 없음 Doc/verify/_doc_proof_rows.csv'); return 0
    miss = [p for p in (src, msp) if not os.path.exists(p) and (p == src or ASIS_APPLIES)]
    if miss:
        print(f"[ERROR] run_docs_batch: 원천 파일 없음 {', '.join(miss)}"); return 2
    cnt = collections.Counter(r['menu_id'] for r in rd(src))
    smap = {m['tobe_id'].upper(): m for m in rd(msp)} if (ASIS_APPLIES or os.path.exists(msp)) else {}
    only = {x.strip().upper() for x in a.only.split(',') if x.strip()}; skip = {x.strip().upper() for x in a.skip.split(',') if x.strip()}
    todo = [m for m, _ in cnt.most_common() if m and (m in smap or os.path.isdir(os.path.join(EXPECT_DIR, 'screens', m))) and (not only or m in only) and m not in skip]
    not_runnable = [m for m in cnt if m not in todo and m not in skip and not only]
    os.makedirs(LOGD, exist_ok=True)
    print(f'대상 {len(todo)}메뉴: {" ".join(todo)}')
    print(f'실행 불가(map_screen·{os.path.basename(os.path.normpath(EXPECT_DIR))} 없음) {len(not_runnable)}: {" ".join(not_runnable)} — 문서 행 {sum(cnt[m] for m in not_runnable)}', flush=True)
    if not os.path.exists(OUT):
        with open(OUT, 'w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerow(['menu_id', 'doc_rows', 'start', 'end', 'rc', 'residue_rc', 'log'])

    def one(m):
        # 실저장 = 모든 메뉴(R99). 정리 정의가 없으면 run_verify.py 가 gen_cleanup_spec.py --write 로 만든다
        log = os.path.join(LOGD, f'{m}.log'); t0 = datetime.datetime.now()
        env = dict(os.environ); env.pop('VERIFY_NO_SAVE', None)
        with open(log, 'w', encoding='utf-8') as lf:
            rc = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'run_verify.py'), m, '--tier', a.tier], cwd=ROOT, env=env, stdout=lf, stderr=subprocess.STDOUT).returncode
        t1 = datetime.datetime.now()
        with open(log, 'a', encoding='utf-8') as lf:  # 잔존 변경 실측(save_residue.py) — 모든 메뉴
            rr = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'save_residue.py'), m, '--since', f'{t0:%Y-%m-%d %H:%M:%S}'], cwd=ROOT, stdout=lf, stderr=subprocess.STDOUT).returncode
            lf.write(f'RESIDUE_RC={rr}\n')
        with lock:
            with open(OUT, 'a', encoding='utf-8-sig', newline='') as f:
                csv.writer(f).writerow([m, cnt[m], f'{t0:%m-%d %H:%M}', f'{t1:%m-%d %H:%M}', rc, rr, os.path.relpath(log, ROOT)])
            print(f'{t1:%H:%M} {m} rc={rc} residue_rc={rr}', flush=True)
    with ThreadPoolExecutor(max_workers=a.workers) as ex:
        list(ex.map(one, todo))
    print('BATCH_DONE', flush=True)


if __name__ == '__main__':
    sys.exit(main())
