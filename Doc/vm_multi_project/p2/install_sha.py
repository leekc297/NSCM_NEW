import hashlib, os, sys, shutil, json, datetime
REPO = r'C:\Projects\NSCM\tools\VibeManager'
INST = os.path.join(os.environ['USERPROFILE'], r'.vscode\extensions\marisoft.vibe-manager-2.0.1')
FILES = ['vm-projects.js', 'vm-state-key.js', 'vm-project-switch.js', 'vibe-ctx.js', 'extension.js',
         'workbench.js', 'jobs.js', 'menu-view.js', 'prompt-panel.js', 'orch-heal.js', 'package.json']


def sha(p):
    if not os.path.isfile(p):
        return None
    with open(p, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def rel(name):
    # 저장소 폴더 안 상대 위치(최상위 우선, 없으면 하위 1단계 검색)
    if os.path.isfile(os.path.join(REPO, name)):
        return name
    hits = []
    for d in os.listdir(REPO):
        p = os.path.join(REPO, d, name)
        if os.path.isdir(os.path.join(REPO, d)) and d != 'node_modules' and os.path.isfile(p):
            hits.append(os.path.join(d, name))
    return hits[0] if len(hits) == 1 else (hits or None)


def table():
    rows = []
    for n in FILES:
        r = rel(n)
        if not isinstance(r, str):
            rows.append((n, r, None, None))
            continue
        rows.append((r, r, sha(os.path.join(REPO, r)), sha(os.path.join(INST, r))))
    return rows


mode = sys.argv[1] if len(sys.argv) > 1 else 'check'
if mode == 'apply':
    tag = sys.argv[2]
    for r, rr, rs, is_ in table():
        if not isinstance(rr, str) or rs is None:
            print('SKIP 저장소 파일 없음', r)
            continue
        dst = os.path.join(INST, rr)
        if os.path.isfile(dst):
            bak = dst + '.bak_' + tag + '_p2'
            if not os.path.exists(bak):
                shutil.copy2(dst, bak)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(os.path.join(REPO, rr), dst)
        print('COPY', rr)
rows = table()
same = sum(1 for _, _, a, b in rows if a and a == b)
print('설치 폴더', INST)
for r, _, a, b in rows:
    print(f"{r}\t{(a or '-')[:16]}\t{(b or '-')[:16]}\t{'같음' if a and a == b else '다름'}")
print(f'같음 {same}/{len(FILES)}')
if mode in ('apply', 'md'):
    now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    lines = ['# 설치 폴더 sha256 대조 (개선안 20261202171754_SELF)', '',
             f'- 측정 {now}', f'- 설치 폴더 `{INST}`', ('- 백업 `<파일>.bak_' + sys.argv[2] + '_p2`' if mode == 'apply' else '- 백업 없음. 반영 전 측정에서 11개 파일 sha256 이 저장소와 같아 복사하지 않음'), '',
             '| 파일 | 저장소 sha256 | 설치 폴더 sha256 | 결과 |', '|---|---|---|---|']
    for r, _, a, b in rows:
        lines.append(f"| {r} | {a or '-'} | {b or '-'} | {'같음' if a and a == b else '다름'} |")
    lines += ['', f'같음 {same}/{len(FILES)}', '', '되돌리기: 설치 폴더 `.bak_<날짜>_p2` 사본을 원래 이름으로 복사함. 창 다시 로드는 사람이 함.']
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'install_sha.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(lines) + '\n')
    print('기록 install_sha.md')
