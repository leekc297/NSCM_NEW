# -*- coding: utf-8 -*-
"""make_tpl_draft.py : BASE-TPL 자리표시 기준 파일 초안 생성, 합치기 대조 (VM 멀티 프로젝트 P3, 개선안 20261202204459_SELF, 2026-12-02)

대상 = BASE-TPL 문서 파일 27개 중 행 방식 5개(tobe_rule_registry.csv, quick.json, steps.json, user_checks.json,
user_rules.json)를 뺀 22개 + 실행 hook .claude/hooks/check-work-mode.ps1 초안 1개.
형식 정본 = Doc/vm_multi_project/p3/inherit_format.md 2.3절, 5절. 합치기 = tools/Harness/vibe_merge.py merge(mode text).
원문 파일과 실행 hook 은 고치지 않음. 결과는 이 폴더에만 씀. 상태 = 사용자 확인 대기.

자리표시 규칙
  - 이름과 값 = Doc/vm_multi_project/p3/placeholders.csv. 그 파일의 '쓰는 행' 에 이 파일이 있는 이름만 씀
  - 원문 '{{' 는 먼저 '{{lb}}' 로 바꿈(escape_text)
  - 긴 값부터 바꿈. 값 앞뒤 글자가 영문자, 숫자, '_' 이면 바꾸지 않음
  - 화면 ID(screen.*)는 앞뒤 '_' 를 허용함(SP_DMF0099_GET_DATA 안 DMF0099 를 바꿈)
  - 화면 ID 앞머리(screenPrefix.*)는 앞 '_', 뒤 숫자, 뒤 '_' 를 허용함. 사전에 없는 화면 ID 는 {{screenPrefix.SCP}}0099 모양이 됨

사용
  python -u make_tpl_draft.py            초안 생성 + 대조
  python -u make_tpl_draft.py --verify   생성하지 않고 대조만(nscm_values.json 으로 합친 결과 sha256 = 원문, 파일 수)
"""
import csv
import hashlib
import io
import json
import os
import re
import sys
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
P3 = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'tools', 'Harness'))
import vibe_merge as vm  # noqa: E402

PROPOSAL = '20261202204459_SELF'
STATUS = '사용자 확인 대기'
ROWS_FILES = {
    'tools/Harness/rules/tobe_rule_registry.csv',
    'tools/VibeManager/quick.json',
    'tools/VibeManager/steps.json',
    'tools/VibeManager/user_checks.json',
    'tools/VibeManager/user_rules.json',
}
# 실행 hook 초안. placeholders.csv 에 없어 questions.csv Q013(nscm-fe·be 1줄, 첫 55줄) 기준으로 이름을 정함
HOOK_DRAFT = {'.claude/hooks/check-work-mode.ps1': ['feRoot', 'beRoot']}
MANIFEST = os.path.join(HERE, 'manifest_tpl.json')
REPORT = os.path.join(HERE, 'replace_report.csv')


def load_dict():
    with open(os.path.join(P3, 'placeholders.csv'), encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    names = {}
    per_file = {}
    for r in rows:
        names[r['변수']] = r['NSCM 값']
        for u in r['쓰는 행'].split('; '):
            fp = u.split('#')[0].strip()
            if fp:
                per_file.setdefault(fp, set()).add(r['변수'])
    return names, per_file


def targets(per_file):
    out = {}
    for fp, ns in per_file.items():
        if fp in ROWS_FILES:
            continue
        out[fp] = set(ns)
    for fp, ns in HOOK_DRAFT.items():
        out.setdefault(fp, set()).update(ns)
    return dict(sorted(out.items()))


def make_tpl(text, use, names):
    """원문 글자 → 기준 글자, 이름별 바꾼 수와 줄 번호"""
    t = vm.escape_text(text)
    items = sorted(use, key=lambda n: (-len(names[n]), n))
    alts = []
    for n in items:
        v = names[n]
        if n.startswith('screenPrefix.'):
            left, right = r'(?<![A-Za-z0-9])', r'(?![A-Za-z])'
        elif n.startswith('screen.'):
            # SP·PKG 이름 안 화면 ID(SP_DMF0099_GET_DATA, SSP0021_GET_ERP_SO_NO_CNT)도 바꿈
            left, right = r'(?<![A-Za-z0-9])', r'(?![A-Za-z0-9])'
        else:
            left, right = r'(?<![A-Za-z0-9_])', r'(?![A-Za-z0-9_])'
        alts.append('(?P<g%d>%s%s%s)' % (len(alts), left, re.escape(v), right))
    if not alts:
        return t, {}
    rx = re.compile('|'.join(alts))
    hits = {}
    out = []
    pos = 0
    for m in rx.finditer(t):
        n = items[int(m.lastgroup[1:])]
        line = t.count('\n', 0, m.start()) + 1
        h = hits.setdefault(n, [0, []])
        h[0] += 1
        if line not in h[1]:
            h[1].append(line)
        out.append(t[pos:m.start()])
        out.append('{{%s}}' % n)
        pos = m.end()
    out.append(t[pos:])
    return ''.join(out), hits


def tpl_path(fp):
    return os.path.join(HERE, *fp.split('/'))


def rel(p):
    return os.path.relpath(p, REPO).replace('\\', '/')


def generate():
    names, per_file = load_dict()
    tg = targets(per_file)
    files = []
    skipped = []
    rep = []
    for fp, use in tg.items():
        raw = open(os.path.join(REPO, fp), 'rb').read()
        fmt = vm.detect_format(raw)
        bare_cr = raw.count(b'\r') - raw.count(b'\r\n')
        if fmt['encoding'] != 'utf-8' or (fmt['crlf'] and fmt['lf']) or bare_cr:
            # inherit_format.md 4절: 줄바꿈 섞인 파일은 text 를 쓰지 않음. 원문은 고치지 않고 사유만 남김
            lines = [raw.count(b'\n', 0, m.start()) + 1 for m in re.finditer(rb'\r(?!\n)', raw)]
            skipped.append({'file': fp, 'reason': '줄바꿈 섞임(CRLF %d, LF %d, CR 단독 %d, CR 단독 줄 %s). inherit_format.md 4절로 text 방식 불가' % (fmt['crlf'], fmt['lf'], bare_cr, lines),
                            'sha256': vm.sha256(raw), 'bytes': len(raw), 'names': sorted(use)})
            continue
        text = vm.strip_bom_text(raw)
        tpl, hits = make_tpl(text, use, names)
        out = tpl_path(fp)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, 'wb') as f:  # 바이트 쓰기. 줄바꿈 바꾸지 않음
            f.write(tpl.encode('utf-8'))
        unused = sorted(n for n in use if n not in hits)
        files.append({
            'file': fp, 'mode': 'text', 'layer': 'BASE-TPL', 'path': rel(out),
            'kind': '실행 hook 초안' if fp in HOOK_DRAFT else '문서',
            'status': STATUS,
            'eol': fmt['eol'], 'bom': fmt['bom'], 'final_newline': fmt['final_newline'], 'encoding': 'utf-8',
            'sha256': vm.sha256(raw), 'bytes': len(raw),
            'names': sorted(hits), 'replaced': sum(h[0] for h in hits.values()),
            'unused_names': unused,
            'lb_escaped': text.count('{{'),
        })
        for n in sorted(use):
            h = hits.get(n, [0, []])
            rep.append([fp, n, names[n], h[0], ' '.join(str(x) for x in h[1][:30])])
    man = {
        'format': 'Doc/vm_multi_project/p3/inherit_format.md',
        'created': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'proposal': PROPOSAL,
        'status': STATUS,
        'values': 'Doc/vm_multi_project/p3/nscm_values.json',
        'path_base': 'repo root',
        'note': '초안. 원문 파일과 실행 hook 은 고치지 않음. 확정판 이동은 사람 결정(질문 목록 행별 분류 확인, 실행 hook 초안) 뒤',
        'files': files,
        'skipped': skipped,
    }
    with open(MANIFEST, 'wb') as f:
        f.write(json.dumps(man, ensure_ascii=False, indent=1).encode('utf-8') + b'\n')
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator='\n')
    w.writerow(['파일', '자리표시 이름', 'NSCM 값', '바꾼 수', '줄(앞 30개)'])
    w.writerows(rep)
    with open(REPORT, 'wb') as f:
        f.write(b'\xef\xbb\xbf' + buf.getvalue().encode('utf-8'))
    return man


def verify():
    man = json.load(open(MANIFEST, encoding='utf-8'))
    values = json.load(open(os.path.join(P3, 'nscm_values.json'), encoding='utf-8'))
    names, per_file = load_dict()
    want = targets(per_file)
    ok = 0
    bad = []
    for e in man['files']:
        if not os.path.isfile(os.path.join(REPO, e['path'])):
            bad.append((e['file'], '기준 파일 없음'))
            continue
        try:
            b = vm.merge(e, values, {'baseDir': REPO})
        except Exception as ex:  # 합치기 오류 코드 그대로 보고
            bad.append((e['file'], 'merge 오류 %s' % ex))
            continue
        cur = vm.sha256(open(os.path.join(REPO, e['file']), 'rb').read())
        h = vm.sha256(b)
        if h == e['sha256'] == cur:
            ok += 1
        else:
            bad.append((e['file'], 'sha256 다름 merged=%s manifest=%s 원문=%s' % (h[:12], e['sha256'][:12], cur[:12])))
    sk = sorted(s['file'] for s in man.get('skipped', []))
    got = sorted(e['file'] for e in man['files'])
    on_disk = []
    for root, _d, fs in os.walk(HERE):
        # rows/(HERE 바로 아래 별도 생성기 폴더), __pycache__ 는 기준 파일이 아님
        _d[:] = [x for x in _d if x != '__pycache__' and not (x == 'rows' and root == HERE)]
        for f in fs:
            if '.bak_' in f:  # VMO 반영 백업(<파일>.bak_<태그>)은 세지 않음
                continue
            p = rel(os.path.join(root, f))
            if p.endswith(('make_tpl_draft.py', 'manifest_tpl.json', 'replace_report.csv', 'README.md')) and os.path.dirname(os.path.join(root, f)) == HERE:
                continue
            on_disk.append(p)
    ph = sum(1 for e in man['files'] for _ in [0] if e['replaced'])
    print('대상 파일 수 기대 %d, manifest %d + 뺀 파일 %d, 기준 파일 %d' % (len(want), len(got), len(sk), len(on_disk)))
    for s in man.get('skipped', []):
        print('뺀 파일 %s : %s' % (s['file'], s['reason']))
    print('목록 일치 %s' % (sorted(got + sk) == sorted(want)))
    print('합친 결과 sha256 = 원문 %d/%d' % (ok, len(man['files'])))
    print('자리표시 1개 이상 파일 %d/%d, 자리표시 합계 %d' % (ph, len(man['files']), sum(e['replaced'] for e in man['files'])))
    for f, why in bad:
        print('FAIL %s %s' % (f, why))
    good = not bad and sorted(got + sk) == sorted(want) and len(on_disk) == len(got)
    print('RESULT %s' % ('PASS' if good else 'FAIL'))
    return good


if __name__ == '__main__':
    if '--verify' not in sys.argv:
        m = generate()
        print('생성 %d개 %s' % (len(m['files']), m['created']))
    sys.exit(0 if verify() else 1)
