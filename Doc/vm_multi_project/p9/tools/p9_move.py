"""P9 이동 도구: move_list.csv 기준 복사, 원본 삭제, sha256 원장.

사용: python -u p9_move.py <단계> --src <원본 루트> --dst <VibeCore 루트> [--run] [--real] [--out <폴더>]
  단계   copy   = 구분 '이동' 행을 원본 '현재 경로' → 대상 '이동 뒤 경로(VibeCore 기준)' 로 복사
         delete = 대상 파일 sha256 이 원본과 같은 행만 원본에서 지움
         ledger = 패치 적용 뒤 대상 파일마다 sha256 원장(ledger.csv)을 씀
  --dry  기본. 파일을 쓰거나 지우지 않고 행마다 할 일을 plan_<단계>.csv 에 씀
  --run  쓰기 실행. 원본, 대상 루트가 C:\\Projects\\NSCM 이나 C:\\Projects\\VibeCore 이면 --real 도 있어야 함
  --list move_list.csv 경로(기본 = 이 폴더의 ../move_list.csv)
  --out  결과 폴더(기본 %TEMP%/p9_move). plan_<단계>.csv, actions_<단계>.jsonl, ledger.csv
  --no-busy   다른 세션, VMO 가 고치는 파일 건너뛰기를 끔
  --busy-file 건너뛸 파일 목록(줄마다 저장소 기준 경로). 주면 orch-busy.js 를 부르지 않음
  --selftest  임시 폴더에서 자기 시험

- plan 행 수 = move_list 행 수. 제외 행도 '제외' 로 한 줄씩 씀
- 건너뛴 행(다른 작업이 고치는 중, 원본 없음, 해시 다름)이 있으면 종료 코드 3. 다시 실행하면 같은 해시 파일은 '같음' 으로 넘어감
- actions_<단계>.jsonl 은 되돌리기 입력임. 복사 전 대상에 있던 파일의 sha256, 지운 원본의 sha256 을 적음
"""
import argparse
import csv
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
DEF_LIST = os.path.join(HERE, '..', 'move_list.csv')
PROTECTED = [r'C:\Projects\NSCM', r'C:\Projects\VibeCore']
COL_KIND, COL_SRC, COL_DST, COL_SHA = '구분', '현재 경로', '이동 뒤 경로(VibeCore 기준)', 'sha256'
PLAN_HEAD = ['줄', '구분', '현재 경로', '이동 뒤 경로', '할 일', '사유', '목록 sha256', '원본 sha256', '대상 sha256']


def norm(p):
    return os.path.normcase(os.path.abspath(p)).rstrip('\\/')


def is_protected(root, protected=None):
    return norm(root) in {norm(p) for p in (protected if protected is not None else PROTECTED)}


def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fp:
        for b in iter(lambda: fp.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def safe_rel(rel):
    r = rel.replace('\\', '/').strip()
    if not r or r.startswith('/') or ':' in r or any(x == '..' for x in r.split('/')):
        return None
    return r


def read_list(path):
    with open(path, encoding='utf-8-sig', newline='') as fp:
        rows = list(csv.DictReader(fp))
    for c in (COL_KIND, COL_SRC, COL_DST, COL_SHA):
        if rows and c not in rows[0]:
            raise SystemExit('ERROR move_list 칸 없음: %s' % c)
    return rows


def busy_files(repo, busy_file=None):
    if busy_file:
        with open(busy_file, encoding='utf-8') as fp:
            return {ln.strip().replace('\\', '/').lower() for ln in fp if ln.strip()}
    js = ("const ob=require(process.argv[1]);const r=process.argv[2];"
          "const b=ob.collect({root:r,vibeDir:require('path').join(r,'.vibe')},{fresh:true});"
          "process.stdout.write(JSON.stringify(b.map(x=>x.file)))")
    mod = os.path.join(repo, 'tools', 'VibeManager', 'orch-busy.js')
    out = subprocess.run(['node', '-e', js, mod, repo], capture_output=True, text=True, encoding='utf-8', timeout=120)
    if out.returncode != 0:
        raise SystemExit('ERROR orch-busy.js 실행 실패: %s' % out.stderr.strip()[:300])
    return {str(f).replace('\\', '/').lower() for f in json.loads(out.stdout or '[]')}


def plan_rows(step, rows, src, dst, busy):
    """행마다 (plan dict). 파일을 바꾸지 않음."""
    out = []
    for i, r in enumerate(rows, start=2):
        kind = (r.get(COL_KIND) or '').strip()
        s_rel, d_rel, l_sha = safe_rel(r.get(COL_SRC) or ''), safe_rel(r.get(COL_DST) or ''), (r.get(COL_SHA) or '').strip().lower()
        p = {'줄': i, '구분': kind, '현재 경로': r.get(COL_SRC) or '', '이동 뒤 경로': r.get(COL_DST) or '',
             '할 일': '', '사유': '', '목록 sha256': l_sha, '원본 sha256': '', '대상 sha256': ''}
        out.append(p)
        if kind != '이동':
            p['할 일'] = '제외'
            p['사유'] = (r.get('비고') or '').strip()
            continue
        if not s_rel or not d_rel:
            p['할 일'], p['사유'] = '건너뜀', '경로 형식 오류(절대 경로, .. 포함, 빈 칸)'
            continue
        if s_rel.lower() in busy:
            p['할 일'], p['사유'] = '건너뜀', '다른 작업이 고치는 중(orch-busy)'
            continue
        sp, dp = os.path.join(src, s_rel), os.path.join(dst, d_rel)
        s_sha = sha(sp) if os.path.isfile(sp) else ''
        d_sha = sha(dp) if os.path.isfile(dp) else ''
        p['원본 sha256'], p['대상 sha256'] = s_sha, d_sha
        if step == 'copy':
            if not s_sha:
                p['할 일'], p['사유'] = ('같음', '원본 없음, 대상에 있음') if d_sha else ('건너뜀', '원본 없음')
            elif s_sha == d_sha:
                p['할 일'] = '같음'
            else:
                p['할 일'] = '복사'
                why = []
                if l_sha and s_sha != l_sha:
                    why.append('원본 해시가 목록과 다름(패치 적용 또는 목록 뒤 수정)')
                if d_sha:
                    why.append('대상에 다른 파일 있음, 덮어씀')
                p['사유'] = '; '.join(why)
        elif step == 'delete':
            if not s_sha:
                p['할 일'], p['사유'] = '같음', '원본 이미 없음'
            elif not d_sha:
                p['할 일'], p['사유'] = '건너뜀', '대상 없음, 지우지 않음'
            elif s_sha != d_sha:
                p['할 일'], p['사유'] = '건너뜀', '대상 해시가 원본과 다름, 지우지 않음'
            else:
                p['할 일'] = '삭제'
        else:  # ledger
            if not d_sha:
                p['할 일'], p['사유'] = '건너뜀', '대상 없음'
            else:
                p['할 일'] = '기록'
                if l_sha and d_sha != l_sha:
                    p['사유'] = '대상 해시가 목록과 다름(패치 적용)'
    return out


def write_csv(path, head, rows):
    with open(path, 'w', encoding='utf-8-sig', newline='') as fp:
        w = csv.DictWriter(fp, fieldnames=head, extrasaction='ignore')
        w.writeheader()
        w.writerows(rows)


def execute(step, plan, src, dst, out_dir):
    act_path = os.path.join(out_dir, 'actions_%s.jsonl' % step)
    n = 0
    with open(act_path, 'a', encoding='utf-8') as fp:
        for p in plan:
            s_rel, d_rel = safe_rel(p['현재 경로']), safe_rel(p['이동 뒤 경로'])
            rec = {'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'step': step, 'line': p['줄'], 'src': s_rel, 'dst': d_rel}
            if step == 'copy' and p['할 일'] == '복사':
                dp = os.path.join(dst, d_rel)
                os.makedirs(os.path.dirname(dp), exist_ok=True)
                rec['dst_before_sha256'] = p['대상 sha256']
                shutil.copy2(os.path.join(src, s_rel), dp)
                rec['dst_after_sha256'] = sha(dp)
                rec['ok'] = rec['dst_after_sha256'] == p['원본 sha256']
            elif step == 'delete' and p['할 일'] == '삭제':
                sp = os.path.join(src, s_rel)
                rec['src_sha256'] = p['원본 sha256']
                os.remove(sp)
                rec['ok'] = not os.path.exists(sp)
            else:
                continue
            fp.write(json.dumps(rec, ensure_ascii=False) + '\n')
            n += 1
            if not rec['ok']:
                p['할 일'], p['사유'] = '오류', '실행 뒤 확인 실패'
    return n, act_path


def run(a, protected=None):
    src, dst = os.path.abspath(os.path.expandvars(a.src)), os.path.abspath(os.path.expandvars(a.dst))
    if norm(src) == norm(dst):
        print('ERROR 원본과 대상 루트가 같음', src)
        return 2
    if a.run:
        hit = [r for r in (src, dst) if is_protected(r, protected)]
        if hit and not a.real:
            print('ERROR 실제 루트(%s)는 --real 없이 쓰지 않음' % ', '.join(hit))
            return 2
    elif a.real:
        print('ERROR --real 은 --run 과 같이 씀')
        return 2
    t0 = time.time()
    rows = read_list(a.list)
    busy = set() if a.no_busy else busy_files(REPO, a.busy_file)
    plan = plan_rows(a.step, rows, src, dst, busy)
    out_dir = os.path.abspath(os.path.expandvars(a.out))
    os.makedirs(out_dir, exist_ok=True)
    done = 0
    act_path = ''
    if a.run and a.step in ('copy', 'delete'):
        done, act_path = execute(a.step, plan, src, dst, out_dir)
    plan_path = os.path.join(out_dir, 'plan_%s.csv' % a.step)
    write_csv(plan_path, PLAN_HEAD, plan)
    led_path = ''
    if a.step == 'ledger':
        led = [{'줄': p['줄'], '이동 뒤 경로': p['이동 뒤 경로'], 'sha256': p['대상 sha256'], '목록 sha256': p['목록 sha256'],
                '목록과 같음': 'Y' if p['대상 sha256'] == p['목록 sha256'] else 'N',
                '크기(byte)': os.path.getsize(os.path.join(dst, safe_rel(p['이동 뒤 경로'])))}
               for p in plan if p['할 일'] == '기록']
        led_path = os.path.join(out_dir, 'ledger.csv')
        if a.run:
            write_csv(led_path, ['줄', '이동 뒤 경로', 'sha256', '목록 sha256', '목록과 같음', '크기(byte)'], led)
        else:
            led_path = '(dry: 쓰지 않음, %d행 예정)' % len(led)
    cnt = {}
    for p in plan:
        cnt[p['할 일']] = cnt.get(p['할 일'], 0) + 1
    print('step', a.step, 'mode', 'run' if a.run else 'dry', 'src', src, 'dst', dst)
    print('rows', len(rows), 'plan', len(plan), 'busy', len(busy), ' '.join('%s=%d' % kv for kv in sorted(cnt.items())))
    print('plan_csv', plan_path)
    if act_path:
        print('actions', act_path, 'written', done)
    if led_path:
        print('ledger', led_path)
    print('sec', round(time.time() - t0, 1), time.strftime('%Y-%m-%d %H:%M:%S'), flush=True)
    return 3 if cnt.get('건너뜀') or cnt.get('오류') else 0


def selftest():
    ok = []

    def chk(name, cond):
        ok.append(bool(cond))
        print(('PASS ' if cond else 'FAIL ') + name)

    with tempfile.TemporaryDirectory(prefix='p9_move_st_') as t:
        src, dst, out = (os.path.join(t, x) for x in ('src', 'dst', 'out'))
        files = {'tools/VibeManager/a.js': b'a', 'tools/packs/x/p/b.md': b'b', 'tools/Harness/c.py': b'c', 'tools/busy.py': b'busy', 'x.bak': b'old'}
        for k, v in files.items():
            os.makedirs(os.path.dirname(os.path.join(src, k)), exist_ok=True)
            with open(os.path.join(src, k), 'wb') as fp:
                fp.write(v)
        lst = os.path.join(t, 'move_list.csv')
        rows = [('이동', 'tools/VibeManager/a.js', 'tools/VibeManager/a.js', hashlib.sha256(b'a').hexdigest(), ''),
                ('이동', 'tools/packs/x/p/b.md', 'packs/x/p/b.md', hashlib.sha256(b'b').hexdigest(), ''),
                ('이동', 'tools/Harness/c.py', 'tools/Harness/c.py', 'f' * 64, ''),
                ('이동', 'tools/busy.py', 'tools/busy.py', hashlib.sha256(b'busy').hexdigest(), ''),
                ('이동', '../evil.py', 'evil.py', '', ''),
                ('제외', 'x.bak', '', '', '제외 사유 .bak')]
        with open(lst, 'w', encoding='utf-8-sig', newline='') as fp:
            w = csv.writer(fp)
            w.writerow([COL_KIND, COL_SRC, COL_DST, '분류', '팩', '근거', COL_SHA, '크기(byte)', '비고'])
            for k, s, d, h, note in rows:
                w.writerow([k, s, d, '', '', '', h, '', note])
        bf = os.path.join(t, 'busy.txt')
        with open(bf, 'w', encoding='utf-8') as fp:
            fp.write('tools/busy.py\n')

        def A(step, **kw):
            ns = argparse.Namespace(step=step, src=src, dst=dst, list=lst, out=out, run=False, real=False, no_busy=False, busy_file=bf)
            for k, v in kw.items():
                setattr(ns, k, v)
            return ns

        rc = run(A('copy'))
        with open(os.path.join(out, 'plan_copy.csv'), encoding='utf-8-sig') as fp:
            plan = list(csv.DictReader(fp))
        chk('dry plan 행 수 = 목록 행 수(6)', len(plan) == len(rows))
        chk('dry 는 대상에 쓰지 않음', not os.path.exists(dst))
        chk('dry 건너뜀 있으면 종료 코드 3', rc == 3)
        by = {p['현재 경로']: p for p in plan}
        chk('다른 작업이 고치는 파일 건너뜀', by['tools/busy.py']['할 일'] == '건너뜀' and 'orch-busy' in by['tools/busy.py']['사유'])
        chk('.. 경로 거부', by['../evil.py']['할 일'] == '건너뜀')
        chk('제외 행 = 제외', by['x.bak']['할 일'] == '제외')
        chk('목록 해시 다름 사유', '목록과 다름' in by['tools/Harness/c.py']['사유'])
        chk('protected 루트 --run 거부(--real 없음)', run(A('copy', run=True), protected=[dst]) == 2 and not os.path.exists(dst))
        chk('--real 만 쓰면 거부', run(A('copy', real=True)) == 2)
        run(A('copy', run=True))
        chk('복사됨(packs 경로 바뀜)', os.path.isfile(os.path.join(dst, 'packs/x/p/b.md')) and os.path.isfile(os.path.join(dst, 'tools/Harness/c.py')))
        chk('busy 파일 복사 안 함', not os.path.exists(os.path.join(dst, 'tools/busy.py')))
        with open(os.path.join(out, 'actions_copy.jsonl'), encoding='utf-8') as fp:
            acts = [json.loads(x) for x in fp]
        chk('actions 3건, 전부 확인 통과', len(acts) == 3 and all(x['ok'] for x in acts))
        run(A('copy'))
        with open(os.path.join(out, 'plan_copy.csv'), encoding='utf-8-sig') as fp:
            chk('다시 dry = 같음 3건', sum(1 for p in csv.DictReader(fp) if p['할 일'] == '같음') == 3)
        with open(os.path.join(dst, 'tools/Harness/c.py'), 'wb') as fp:
            fp.write(b'patched')
        run(A('delete', run=True))
        chk('대상 해시 다른 원본은 지우지 않음', os.path.isfile(os.path.join(src, 'tools/Harness/c.py')))
        chk('같은 해시 원본은 지움', not os.path.exists(os.path.join(src, 'tools/VibeManager/a.js')))
        chk('busy 원본 지우지 않음', os.path.isfile(os.path.join(src, 'tools/busy.py')))
        run(A('ledger', run=True))
        with open(os.path.join(out, 'ledger.csv'), encoding='utf-8-sig') as fp:
            led = {x['이동 뒤 경로']: x for x in csv.DictReader(fp)}
        chk('원장 3행', len(led) == 3)
        chk('원장 패치 뒤 해시', led['tools/Harness/c.py']['sha256'] == hashlib.sha256(b'patched').hexdigest() and led['tools/Harness/c.py']['목록과 같음'] == 'N')
        chk('원장 목록과 같음 Y', led['packs/x/p/b.md']['목록과 같음'] == 'Y')
    n_fail = ok.count(False)
    print('selftest PASS %d FAIL %d' % (ok.count(True), n_fail))
    return 1 if n_fail else 0


def main():
    if '--selftest' in sys.argv:
        return selftest()
    ap = argparse.ArgumentParser(description='P9 이동 도구')
    ap.add_argument('step', choices=['copy', 'delete', 'ledger'])
    ap.add_argument('--src', required=True)
    ap.add_argument('--dst', required=True)
    ap.add_argument('--list', default=DEF_LIST)
    ap.add_argument('--out', default=os.path.join(tempfile.gettempdir(), 'p9_move'))
    g = ap.add_mutually_exclusive_group()
    g.add_argument('--dry', action='store_true', help='기본')
    g.add_argument('--run', action='store_true')
    ap.add_argument('--real', action='store_true')
    ap.add_argument('--no-busy', action='store_true')
    ap.add_argument('--busy-file')
    return run(ap.parse_args())


if __name__ == '__main__':
    sys.exit(main())
