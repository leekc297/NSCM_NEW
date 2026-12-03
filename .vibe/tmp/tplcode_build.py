"""Doc/vm_multi_project/p3/tpl_code_deferred.csv 생성 (개선안 20261202204500_SELF_2).
원천 = Doc/vm_multi_project/p0/asset_class.csv 의 class BASE-TPL 이면서 코드 파일(.py .js .ts .ps1) 인 행.
"""
import csv, collections, re, os, sys

SRC = 'Doc/vm_multi_project/p0/asset_class.csv'
OUT = 'Doc/vm_multi_project/p3/tpl_code_deferred.csv'
CODE_RE = re.compile(r'\.(py|js|ts|mjs|cjs|ps1|psm1|sh)$', re.I)
POS_RE = re.compile(r'([^,()]+?)\s+(\d+)줄\(첫 (\d+)줄\)')

with open(SRC, encoding='utf-8-sig', newline='') as f:
    rows = list(csv.DictReader(f))

cls_by_file = collections.defaultdict(collections.Counter)
for r in rows:
    cls_by_file[r['file']][r['class']] += 1

code = [r for r in rows if r['class'] == 'BASE-TPL' and CODE_RE.search(r['file'])]


def stage(path):
    # P4 = 도구 맥락 읽기 묶음(검증 도구, E2E). 그 밖(VM 코드, 실행 hook) = P5 팩 추출 때 계약 함수로 감쌈
    if path.startswith('tools/Harness/verify/') or path.startswith('tools/E2E/'):
        return 'P4', 'P4 도구 맥락 읽기 묶음(' + ('검증 도구' if 'Harness/verify' in path else 'E2E') + ')'
    if path.startswith('.claude/hooks/'):
        return 'P5', '실행 hook. 결과 폴더 초안만 둠(사람 결정 대기). 실제 hook 반영은 P5'
    return 'P5', 'VM 코드. NSCM 값이 orch-dict.js 에 있어 P5 팩 추출 때 계약 함수로 감쌈'


def positions(ev):
    out = []
    for m in POS_RE.finditer(ev):
        out.append(f'{m.group(1).strip()} {m.group(2)}줄 첫 {m.group(3)}줄')
    if not out:
        for m in re.finditer(r'([\w\-]+\.(?:js|py|ts|ps1))\s+(\d+)줄', ev):
            out.append(f'{m.group(1)} {m.group(2)}번째 줄')
    return out


def nlines(path):
    try:
        with open(path, encoding='utf-8', errors='replace') as f:
            return sum(1 for _ in f)
    except OSError:
        return -1

header = ['순번', '파일', '항목', '종류', '묶음', 'NSCM 값 위치(줄)', '근거 원문', '첫 줄 최댓값', '파일 줄 수',
          '섞인 파일', '같은 파일 다른 분류', 'AS-IS 의존', '넘길 단계', '넘기는 이유', '상태']
out = []
bad = []
for i, r in enumerate(code, 1):
    p = r['file']
    pos = positions(r['evidence'])
    firsts = [int(m.group(3)) for m in POS_RE.finditer(r['evidence'])]
    mx = max(firsts) if firsts else ''
    n = nlines(p)
    if n < 0 or (firsts and mx > n):
        bad.append((p, mx, n))
    others = {k: v for k, v in cls_by_file[p].items() if k != 'BASE-TPL'}
    st, why = stage(p)
    grp = '/'.join(p.split('/')[:3]) if p.startswith('tools/') else '/'.join(p.split('/')[:2])
    out.append([i, p, r['item_id'], r['kind'], grp,
                '; '.join(pos) if pos else '원문 근거 참조(줄 표기 없음)',
                r['evidence'], mx, n,
                'Y' if others else 'N',
                ' '.join(f'{k} {v}' for k, v in sorted(others.items())),
                r['asis_dep'], st, why, 'P3 자리표시 안 함(결정 항목 22 권장안)'])

with open(OUT, 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f, lineterminator='\r\n')
    w.writerow(header)
    w.writerows(out)

print('rows', len(out), 'files', len({o[1] for o in out}))
print('stage', collections.Counter(o[12] for o in out))
print('mixed', sorted({o[1] for o in out if o[9] == 'Y'}))
print('bad_pos_or_missing', bad)
sys.exit(1 if bad else 0)
