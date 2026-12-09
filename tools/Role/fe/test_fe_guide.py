"""FE 수정 가이드 틀 시험.

python tools/Role/fe/test_fe_guide.py <가이드.md> [<가이드.md> ...]

1. 기존 가이드 2건(SCP0104, SCP0111)에서 고칠 항목 소제목 순서를 뽑아 둘이 같은지 봄
2. 대상 가이드: 머리 '대상 화면:', '항목:' 줄, G 제목 형식, 고칠 항목 소제목 순서, 고치지 않는 항목에 소제목 없음
3. tools/Docs/doc_style.py 위반 0건
하나라도 어긋나면 종료 코드 1.
"""
import os
import re
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
REFS = [
    'Doc/verify/SCP0104/FE_GUIDE_20261118_1030.md',
    'Doc/verify/SCP0111/FE_GUIDE_20261119_1340.md',
]
ORDER = ['무엇이 문제인지', 'AS-IS 동작', '고칠 곳', '변경 전', '변경 후', '확인 방법']
# 제목 끝 괄호(검증 행 id, '고치지 않음')는 SCP0111 G9 에 없어 선택으로 둠
G_TITLE = re.compile(r'^## G(\d+)\. (.+?)(?: \(([^()]+)\))?\s*$')
SUB = re.compile(r'^### (.+?)\s*$')


def parse(path):
    """머리 줄 목록과 G 항목 목록(번호, 제목, 괄호, 소제목 목록, 제목 줄)을 돌려줌."""
    head, items, cur, fence = [], [], None, False
    with open(path, encoding='utf-8-sig') as f:
        for line in f:
            line = line.rstrip('\n')
            if line.startswith('```'):
                fence = not fence
                continue
            if fence:
                continue
            if line.startswith('## '):
                m = G_TITLE.match(line)
                cur = {'no': int(m.group(1)), 'title': m.group(2), 'tag': m.group(3) or '', 'subs': [], 'line': line} if m \
                    else {'no': None, 'title': line, 'tag': '', 'subs': [], 'line': line}
                items.append(cur)
                continue
            if cur is None:
                head.append(line)
                continue
            m = SUB.match(line)
            if m:
                # 괄호 부연 '(예시)', '(`파일` 줄)' 은 빼고 소제목 이름만 비교함
                cur['subs'].append(re.sub(r'\s*\(.*\)\s*$', '', m.group(1)))
    return head, items


def is_skip(item):
    return '고치지 않음' in item['tag']


def check_guide(path):
    errs = []
    head, items = parse(path)
    if not any(h.startswith('# ') and 'FE 수정 가이드' in h for h in head):
        errs.append('첫 제목에 "FE 수정 가이드" 없음')
    for key in ('- 대상 화면:', '- 항목:'):
        if not any(h.startswith(key) for h in head):
            errs.append(f'머리 줄 "{key}" 없음')
    if not items:
        errs.append('G 항목 0건')
    for it in items:
        if it['no'] is None:
            errs.append(f'G 제목 형식 아님: {it["line"]}')
            continue
        if is_skip(it):
            if it['subs']:
                errs.append(f'G{it["no"]} 고치지 않는 항목에 소제목 {len(it["subs"])}개')
        elif it['subs'] != ORDER:
            errs.append(f'G{it["no"]} 소제목 순서 {it["subs"]} != {ORDER}')
    return errs, items


def ref_order():
    """기존 가이드 2건의 고칠 항목 소제목 순서. 서로 다르면 시험 기준이 무너진 것이라 실패 처리."""
    seen, errs = set(), []
    for rel in REFS:
        _, items = parse(os.path.join(ROOT, rel))
        for it in items:
            if it['no'] is not None and not is_skip(it):
                seen.add(tuple(it['subs']))
    if seen != {tuple(ORDER)}:
        errs.append(f'기존 가이드 소제목 순서가 기준과 다름: {sorted(seen)}')
    return errs


def doc_style(path):
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'Docs', 'doc_style.py'), path, '--quiet'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60)
    out = r.stdout.strip()
    m = re.search(r'위반 (\d+)', out)
    n = int(m.group(1)) if m else -1
    return n, out


def main(argv):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    targets = argv or ['Doc/VMO_ROLES/fe/SSP0200_FE_GUIDE_20261208.md']
    fails = 0
    errs = ref_order()
    print(f'[기준] 기존 가이드 {len(REFS)}건 소제목 순서 ' + ('일치' if not errs else 'FAIL ' + '; '.join(errs)))
    fails += len(errs)
    for t in targets:
        p = t if os.path.isabs(t) else os.path.join(ROOT, t)
        if not os.path.isfile(p):
            print(f'[FAIL] 파일 없음: {t}')
            fails += 1
            continue
        errs, items = check_guide(p)
        fix = sum(1 for i in items if i['no'] is not None and not is_skip(i))
        skip = sum(1 for i in items if i['no'] is not None and is_skip(i))
        n, out = doc_style(p)
        if n != 0:
            errs.append(f'문장 규칙 위반 {n}건: {out}')
        print(f'[{"PASS" if not errs else "FAIL"}] {t} | 고칠 항목 {fix} | 고치지 않는 항목 {skip} | 문장 규칙 위반 {n}')
        for e in errs:
            print('   ' + e)
        fails += len(errs)
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
