# -*- coding: utf-8 -*-
"""selftest_scan.py — 자가 시험(--selftest) 없는 검증 도구 탐지(VMO 작업 영역 SELFTEST · 개선안 20261204040426_SELF)

종전 improve_discover.py D4 는 파일 시각 3일 기준으로 자가 시험 없는 도구 전부를 묶음 1개(D4|selftest)로 올려, 진단 1회에 개선안 1건이라 묶음이 줄지 않았다.
여기서는 도구마다 묶음 1개(S1|<파일>)를 올리고 내용이 바뀐 순서로 우선순위를 매긴다. 파일을 고치지 않는다(읽기와 git 조회만).

대상 = tools/Harness/verify/*.py 중 __main__ 이 있고 3000자 넘고 '--selftest' 문자열이 없는 파일(.bak_ 제외)
우선순위(prio)
  1 = HEAD 뒤 내용 변경(git diff --ignore-cr-at-eol HEAD 의 변경 덩어리가 있는 파일)과 git 이 추적하지 않는 새 파일
  2 = 최근 days(3)일 안 커밋에서 내용 변경(git log -p --ignore-cr-at-eol 의 변경 덩어리)
  3 = 나머지
  파일 시각만 바뀐 것, 줄 끝 CR 만 바뀐 것은 내용 변경으로 세지 않음
예외 = tools/Harness/rules/selftest_scan_ignore.csv(path_regex, reason, evidence). evidence 가 '파일:줄' 꼴이 아니면 적용하지 않고 결과 ignore_bad 에 냄
git 조회가 실패하면 우선순위를 재지 않고(prio 3) 결과 errors 에 적음

  python tools/Harness/verify/selftest_scan.py [--out <json>] [--days 3] [--if-changed]
  python tools/Harness/verify/selftest_scan.py --selftest
"""
import csv, datetime, glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    sys.path.append(os.path.dirname(HERE)); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402

OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_SELFTEST.json')
IGN_REL = 'tools/Harness/rules/selftest_scan_ignore.csv'
VERIFY_REL = 'tools/Harness/verify'
MIN_CHARS = 3000
PRIO_NAME = {1: 'HEAD 뒤 내용 변경', 2: '최근 커밋 내용 변경', 3: '나머지'}
RX_MAIN = re.compile(r"""__name__\s*==\s*['"]__main__['"]""")
RX_PY = re.compile(r'^tools/Harness/verify/[^/]+\.py$')
RX_EVID = re.compile(r'\S+:\d+')


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def candidates(root):
    """[(상대 경로, 줄 수)] 자가 시험 없는 도구"""
    out = []
    for p in sorted(glob.glob(os.path.join(root, VERIFY_REL, '*.py'))):
        if '.bak_' in os.path.basename(p):
            continue
        try:
            t = open(p, encoding='utf-8', errors='replace').read()
        except OSError:
            continue
        if RX_MAIN.search(t) and '--selftest' not in t and len(t) > MIN_CHARS:
            out.append((f'{VERIFY_REL}/{os.path.basename(p)}', t.count('\n')))
    return out


def git(root, args, timeout=120):
    r = subprocess.run(['git', '-c', 'core.quotepath=off'] + args, cwd=root, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)
    if r.returncode:
        raise RuntimeError(f"git {' '.join(args[:2])} exit {r.returncode}: {(r.stderr or '').strip()[:160]}")
    return r.stdout


def hunk_files(patch):
    """패치에서 변경 덩어리(@@)가 1개 이상인 파일. 줄 끝 CR 만 바뀌면 --ignore-cr-at-eol 로 덩어리가 없음"""
    out, cur = set(), None
    for l in patch.splitlines():
        if l.startswith('diff --git '):
            m = re.match(r'diff --git a/(.+?) b/(.+)$', l); cur = m.group(2) if m else None
        elif l.startswith('@@') and cur:
            out.add(cur)
    return out


def changed_sets(root, days):
    """(HEAD 뒤 내용 변경과 새 파일, 최근 days 일 커밋 내용 변경)"""
    spec = ['--', f'{VERIFY_REL}/']
    head = hunk_files(git(root, ['diff', '--ignore-cr-at-eol', '-U0', '--no-color', 'HEAD'] + spec))
    head |= {l.strip() for l in git(root, ['ls-files', '--others', '--exclude-standard'] + spec).splitlines() if l.strip()}
    recent = hunk_files(git(root, ['log', f'--since={int(days)}.days', '-p', '-U0', '--no-color', '--ignore-cr-at-eol', '--format=', '--no-merges'] + spec, timeout=300))
    keep = lambda s: {x for x in s if RX_PY.match(x)}
    return keep(head), keep(recent)


def load_ignores(root):
    """(적용 예외 [(정규식, 사유, 근거)], 적용 안 한 행 [문구])"""
    p = os.path.join(root, IGN_REL); ok, bad = [], []
    if not os.path.exists(p):
        return ok, bad
    with open(p, encoding='utf-8-sig', newline='') as f:
        for i, r in enumerate(csv.DictReader(f), 2):
            rx, why, ev = (r.get('path_regex') or '').strip(), (r.get('reason') or '').strip(), (r.get('evidence') or '').strip()
            if not rx:
                continue
            if not why or not RX_EVID.search(ev):
                bad.append(f'{IGN_REL}:{i} 근거 파일:줄 없음({rx})'); continue
            try:
                ok.append((re.compile(rx), why, ev))
            except re.error as e:
                bad.append(f'{IGN_REL}:{i} 정규식 오류 {e}')
    return ok, bad


def scan(root=ROOT, days=3, sets=None):
    """sets = (head, recent) 를 주면 git 을 부르지 않음(자가 시험)"""
    errs = []
    if sets is None:
        try:
            sets = changed_sets(root, days)
        except Exception as e:
            errs.append(f'git: {e}'); sets = (set(), set())
    head, recent = sets
    ign, bad = load_ignores(root); ignored = {}; cls = []
    for rp, n in candidates(root):
        hit = next((x for x in ign if x[0].search(rp)), None)
        if hit:
            ignored[rp] = f'{hit[1]} ({hit[2]})'; continue
        pr = 1 if rp in head else 2 if rp in recent else 3
        cls.append({'key': f'S1|{rp}', 'kind': 'S1', 'prio': pr, 'count': 1, 'refs': [rp],
                    'what': f'자가 시험 없는 검증 도구 {os.path.basename(rp)} {n}줄 · 우선순위 {pr}({PRIO_NAME[pr]})'})
    cls.sort(key=lambda c: (c['prio'], c['refs'][0]))
    prio = {str(k): sum(1 for c in cls if c['prio'] == k) for k in PRIO_NAME}
    return {'at': now(), 'days': days, 'totals': {'S1': len(cls)}, 'prio': prio, 'clusters': cls, 'cluster_count': len(cls),
            'ignored': ignored, 'ignore_bad': bad, 'errors': errs, 'tool': f'{VERIFY_REL}/selftest_scan.py'}


def fingerprint(root=ROOT):
    h = hashlib.sha1()
    for p in sorted(glob.glob(os.path.join(root, VERIFY_REL, '*.py'))) + [os.path.join(root, IGN_REL), os.path.join(root, '.git', 'HEAD')]:
        try:
            st = os.stat(p); h.update(f'{os.path.basename(p)}:{st.st_size}:{st.st_mtime_ns}'.encode())
        except OSError:
            pass
    try:
        h.update(git(root, ['rev-parse', 'HEAD'], 30).encode())
    except Exception:
        pass
    h.update(datetime.date.today().isoformat().encode())  # 날짜가 바뀌면 최근 days 일 범위가 바뀜
    return h.hexdigest()


def selftest():
    """임시 폴더 표본만 씀. DB 접속, 사내 DB, 저장소 쓰기 없음"""
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    body = '#' * (MIN_CHARS + 10) + '\n'
    files = {
        'a_new.py': body + "if __name__ == '__main__':\n    pass\n",
        'b_recent.py': body + 'if __name__ == "__main__":\n    pass\n',
        'c_old.py': body + "if __name__ == '__main__':\n    pass\n",
        'd_has.py': body + "if __name__ == '__main__':\n    print('--selftest')\n",
        'e_small.py': "if __name__ == '__main__':\n    pass\n",
        'f_nomain.py': body,
        'g_ign.py': body + "if __name__ == '__main__':\n    pass\n",
        'h_badign.py': body + "if __name__ == '__main__':\n    pass\n",
        'c_old.py.bak_20261204_x': body + "if __name__ == '__main__':\n    pass\n",
    }
    td = tempfile.mkdtemp(prefix='selftest_scan_')
    try:
        vd = os.path.join(td, *VERIFY_REL.split('/')); os.makedirs(vd); os.makedirs(os.path.join(td, 'tools', 'Harness', 'rules'))
        for k, v in files.items():
            open(os.path.join(vd, k), 'w', encoding='utf-8', newline='\n').write(v)  # LF 고정(Windows 텍스트 쓰기는 CRLF)
        with open(os.path.join(td, *IGN_REL.split('/')), 'w', encoding='utf-8', newline='') as f:
            f.write('path_regex,reason,evidence\n/g_ign\\.py$,DB 접속 도구,tools/Harness/verify/g_ign.py:12\n/h_badign\\.py$,근거 없음,\n')
        rp = lambda n: f'{VERIFY_REL}/{n}'
        r = scan(td, 3, ({rp('a_new.py')}, {rp('b_recent.py'), rp('a_new.py')}))
        got = [(c['refs'][0].rsplit('/', 1)[1], c['prio']) for c in r['clusters']]
        chk(f'대상 = main 있음, 3000자 넘음, --selftest 없음, .bak_ 아님 {got}', sorted(n for n, _ in got) == ['a_new.py', 'b_recent.py', 'c_old.py', 'h_badign.py'])
        chk('우선순위 HEAD 뒤 → 최근 커밋 → 나머지 순서', got == [('a_new.py', 1), ('b_recent.py', 2), ('c_old.py', 3), ('h_badign.py', 3)] and r['prio'] == {'1': 1, '2': 1, '3': 2})
        chk('파일마다 묶음 1개(key S1|파일)', all(c['key'] == 'S1|' + c['refs'][0] and c['count'] == 1 for c in r['clusters']) and r['cluster_count'] == 4)
        chk('근거 파일:줄 있는 예외만 적용', list(r['ignored']) == [rp('g_ign.py')] and len(r['ignore_bad']) == 1 and 'h_badign' in r['ignore_bad'][0])
        # git 판정: 시각만 바뀐 파일, CR 만 바뀐 파일은 내용 변경 아님 · 내용 변경과 새 파일은 1단계
        if shutil.which('git'):
            g = lambda *a, env=None: subprocess.run(['git'] + list(a), cwd=td, capture_output=True, text=True, env=env)
            g('init', '-q'); g('config', 'user.email', 't@t'); g('config', 'user.name', 't'); g('config', 'core.autocrlf', 'false')
            old = dict(os.environ, GIT_COMMITTER_DATE='2020-01-01T00:00:00', GIT_AUTHOR_DATE='2020-01-01T00:00:00')
            g('add', '-A'); g('commit', '-q', '-m', 'base', env=old)
            os.utime(os.path.join(vd, 'c_old.py'))
            p = os.path.join(vd, 'h_badign.py'); raw = open(p, 'rb').read(); open(p, 'wb').write(raw.replace(b'\n', b'\r\n'))
            open(os.path.join(vd, 'b_recent.py'), 'a', encoding='utf-8', newline='\n').write('# 내용 변경\n')
            open(os.path.join(vd, 'i_untracked.py'), 'w', encoding='utf-8', newline='\n').write(files['a_new.py'])
            try:
                head, rec = changed_sets(td, 3)
                chk(f'git HEAD 뒤 = 내용 변경과 새 파일만(시각만, CR 만 바뀐 것 제외) {sorted(head)}', head == {rp('b_recent.py'), rp('i_untracked.py')})
                chk(f'git 최근 커밋 = 기간 밖 커밋 제외 {sorted(rec)}', rec == set())
                g('add', '-A'); g('commit', '-q', '-m', 'now')
                head, rec = changed_sets(td, 3)
                chk(f'git 최근 커밋 내용 변경(CR 만 바뀐 h_badign 제외) {sorted(rec)}', head == set() and rec == {rp('b_recent.py'), rp('i_untracked.py')})
            except Exception as e:
                chk(f'git 판정 실행 {e}', False)
        else:
            print('SKIP git 없음: git 판정 시험 미실행')
        bad = scan(td, 3, None) if not shutil.which('git') else None
        chk('git 실패면 errors 에 적고 prio 3', bad is None or (bad['errors'] and all(c['prio'] == 3 for c in bad['clusters'])))
    finally:
        shutil.rmtree(td, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


def main():
    a = sys.argv
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--days', '--if-changed')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF
    days = int(a[a.index('--days') + 1]) if '--days' in a else 3
    fp = fingerprint()
    if '--if-changed' in a and os.path.exists(out):
        try:
            prev = json.load(open(out, encoding='utf-8'))
            if prev.get('fingerprint') == fp:
                print(f"[selftest_scan] 바뀐 것 없음 · 지난 결과 유지({prev.get('at')})"); return 0
        except (OSError, ValueError):
            pass
    r = scan(ROOT, days); r['fingerprint'] = fp
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    write_json(out, r, indent=1)
    print(f"[selftest_scan] 묶음 {r['cluster_count']}개 · 우선순위 " + ' · '.join(f'{k}단계 {v}' for k, v in r['prio'].items())
          + f" · 예외 {len(r['ignored'])} · 예외 행 오류 {len(r['ignore_bad'])} · 오류 {len(r['errors'])} → {out}")
    for e in r['errors'] + r['ignore_bad']:
        print(f'  ! {e}')
    for c in r['clusters']:
        print(f"   {c['what'][:150]}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
