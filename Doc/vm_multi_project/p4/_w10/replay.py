# 개선안 20261203020146_SELF: 묶음1 항목 7·8·9 변경을 반영 로그의 변환 스크립트 그대로 다시 적용
# 사용: python -u replay.py [--write]
#   항목 7 = .vibe/logs/2026-12-03T01-18-49_claude_orch.log 의 transform.py(도구 호출 27) --write + Edit 12건(호출 30~41)
#   항목 8 = .vibe/logs/2026-12-03T01-34-20_claude_orch.log 의 _w8/transform.py(호출 31) --write
#   항목 9 = Doc/vm_multi_project/p4/_w9/conv.py (목록 B1/_w9_list.txt)
# 전제: 대상 파일 sha256 = B1/ledger.json 원장(반영 전). 결과: 원장과 다른 파일 목록 = B1/revert.json actions 183개와 같아야 함
import csv, hashlib, json, os, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
REPO = r'C:\Projects\NSCM'
W = os.path.dirname(os.path.abspath(__file__))
P4 = os.path.join(REPO, 'Doc', 'vm_multi_project', 'p4')
WRITE = '--write' in sys.argv


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest() if os.path.isfile(p) else None


led = json.load(open(os.path.join(P4, 'B1', 'ledger.json'), encoding='utf-8-sig'))
lmap = {i['file']: i['sha256'] for i in led['files']}
rv = json.load(open(os.path.join(P4, 'B1', 'revert.json'), encoding='utf-8-sig'))
expect = sorted(a['file'] for a in rv['actions'])
calls7 = json.load(open(os.path.join(W, 'i7_calls.json'), encoding='utf-8'))
calls8 = json.load(open(os.path.join(W, 'i8_calls.json'), encoding='utf-8'))

# 대상 목록(항목 7, 8 은 로그 스크립트와 같은 선택식, targets.csv 는 반영 당시 사본과 지금 판을 둘 다 읽어 같은지 확인)
def sel(tpath):
    rows = list(csv.DictReader(open(tpath, encoding='utf-8-sig')))
    a = sorted({r['file'] for r in rows if r['file'].startswith('tools/Harness/verify/') and os.path.basename(r['file'])[:1].lower() in 'abcde' and r['status'] == '대상'})
    b = sorted({r['file'] for r in rows if r['file'].startswith('tools/Harness/verify/') and '/' not in r['file'][21:] and r['file'][21].lower() in 'fghijkl' and r['status'] == '대상'})
    return a, b


a_cur, b_cur = sel(os.path.join(P4, 'targets.csv'))
a_bak, b_bak = sel(os.path.join(P4, 'targets.csv.bak_20261203_self0539'))
print('항목 7 대상', len(a_cur), '(0539 사본', len(a_bak), '같음' if a_cur == a_bak else '다름', ')')
print('항목 8 대상', len(b_cur), '(0539 사본', len(b_bak), '같음' if b_cur == b_bak else '다름', ')')
l9 = open(os.path.join(P4, 'B1', '_w9_list.txt'), encoding='utf-8').read().split()
print('항목 9 대상', len(l9))
allf = a_bak + b_bak + l9
if len(set(allf)) != len(allf):
    sys.exit('대상 겹침')
pre_bad = [f for f in allf if sha(os.path.join(REPO, f)) != lmap.get(f)]
print('반영 전 원장과 다른 대상', len(pre_bad), pre_bad[:5])
miss = [f for f in expect if f not in allf]
print('되돌린 183 중 대상 목록 밖', len(miss), miss[:5])
if pre_bad or miss:
    sys.exit('전제 불일치, 멈춤')

# 작업 폴더에 로그 스크립트 복원
for tag, calls, idx, files in (('i7', calls7, 27, a_bak), ('i8', calls8, 31, b_bak)):
    d = os.path.join(W, tag)
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'transform.py'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(calls[idx]['input']['content'])
    with open(os.path.join(d, 'files.txt'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(files) + '\n')

if not WRITE:
    for tag in ('i7', 'i8'):
        r = subprocess.run([sys.executable, '-u', os.path.join(W, tag, 'transform.py')], capture_output=True, cwd=REPO)
        print(tag, 'DRY 끝줄', r.stdout.decode('utf-8', 'replace').strip().splitlines()[-1], 'rc', r.returncode)
    r = subprocess.run([sys.executable, '-u', os.path.join(P4, '_w9', 'conv.py'), '--dry'], capture_output=True, cwd=REPO)
    print('i9 DRY 끝줄', r.stdout.decode('utf-8', 'replace').strip().splitlines()[-1], 'rc', r.returncode)
    sys.exit(0)

for tag in ('i7', 'i8'):
    r = subprocess.run([sys.executable, '-u', os.path.join(W, tag, 'transform.py'), '--write'], capture_output=True, cwd=REPO)
    out = r.stdout.decode('utf-8', 'replace') + r.stderr.decode('utf-8', 'replace')
    open(os.path.join(W, tag, 'transform_out.txt'), 'w', encoding='utf-8', newline='\n').write(out)
    print(tag, 'WRITE 끝줄', out.strip().splitlines()[-1], 'rc', r.returncode)
    if r.returncode != 0:
        sys.exit('변환 실패 ' + tag)

# 항목 7 Edit 12건(호출 30~41), Edit 도구와 같은 규칙: replace_all 아니면 1건만 있어야 함. 줄 끝은 파일 것을 따름
for i in range(30, 42):
    e = calls7[i]['input']
    p = e['file_path']
    raw = open(p, 'rb').read()
    crlf = b'\r\n' in raw
    text = raw.decode('utf-8')
    old, new = e['old_string'], e['new_string']
    if crlf:
        old, new = old.replace('\n', '\r\n'), new.replace('\n', '\r\n')
    n = text.count(old)
    if n == 0 or (n > 1 and not e.get('replace_all')):
        sys.exit(f'Edit {i} 일치 {n}건 {p}')
    text = text.replace(old, new) if e.get('replace_all') else text.replace(old, new, 1)
    open(p, 'wb').write(text.encode('utf-8'))
    print('Edit', i, os.path.basename(p), '일치', n)

r = subprocess.run([sys.executable, '-u', os.path.join(P4, '_w9', 'conv.py')], capture_output=True, cwd=REPO)
out = r.stdout.decode('utf-8', 'replace') + r.stderr.decode('utf-8', 'replace')
open(os.path.join(W, 'i9_conv_out.txt'), 'w', encoding='utf-8', newline='\n').write(out)
print('i9 WRITE 끝줄', out.strip().splitlines()[-1], 'rc', r.returncode, 'ERROR 줄', out.count('ERROR'))

changed = sorted(f for f in lmap if f.startswith('tools/Harness/verify/') and sha(os.path.join(REPO, f)) != lmap[f])
print('반영 뒤 verify 원장과 다름', len(changed), '되돌린 목록과', '같음' if changed == expect else '다름')
print('  목록에만', sorted(set(expect) - set(changed))[:10], '반영에만', sorted(set(changed) - set(expect))[:10])
# 줄 끝, 제어 문자, BOM 비교(원장 사본 대비)
bad = 0
for f in changed:
    a = open(os.path.join(P4, 'B1', 'backup', f), 'rb').read()
    b = open(os.path.join(REPO, f), 'rb').read()
    k = lambda x: (x.count(b'\r\n') == x.count(b'\n'), x.count(b'\r\n') == 0, x.startswith(b'\xef\xbb\xbf'),
                   sum(x.count(bytes([c])) for c in range(32) if c not in (9, 10, 13)))
    if k(a) != k(b):
        bad += 1
        print('줄 끝/BOM/제어 문자 다름', f)
print('줄 끝·BOM·제어 문자 다름', bad, '/', len(changed))
