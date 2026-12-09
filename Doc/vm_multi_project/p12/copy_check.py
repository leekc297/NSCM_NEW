# -*- coding: utf-8 -*-
"""P12 도메인 팩과 SmartMES 참고 파일의 문장 일치 검사(결정 D17).

- 팩 파일: tools/packs/domain/** 의 .csv, .json, .md (_lib 폴더, .bak 파일 제외)
- 참고 파일: SmartMES 의 database/procedures/12_INDUSTRY_CONFIG.sql,
  docs/design/SAAS_STRATEGY.md, docs/design/ui-patterns/ 9개
- 참고 파일은 임시 폴더(--src, 기본 %TEMP%/vm_p12_smartmes)에만 둔다. 저장소에 두지 않는다.
- 일치 = 같은 어절 8개 이상이 같은 순서로 이어짐(대소문자 무시, 기호 제거 뒤)
- 결과: Doc/vm_multi_project/p12/copy_check.json (원문은 앞 8어절만 적음)

사용
  python -u Doc/vm_multi_project/p12/copy_check.py            # 임시 폴더의 받은 파일로 검사
  python -u Doc/vm_multi_project/p12/copy_check.py --fetch    # gh api 로 임시 폴더에 받은 뒤 검사
  python -u Doc/vm_multi_project/p12/copy_check.py --selftest

종료 코드: 0 = 일치 0건, 1 = 일치 있음, 2 = 참고 파일 없음(미측정), 3 = 받기 실패
"""
import argparse
import base64
import datetime
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PACK_DIR = os.path.join(ROOT, 'tools', 'packs', 'domain')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'copy_check.json')
REPO = 'leekc297/SmartMES'
REF_FILES = ['database/procedures/12_INDUSTRY_CONFIG.sql', 'docs/design/SAAS_STRATEGY.md']
REF_DIRS = ['docs/design/ui-patterns']
N = 8
PACK_EXT = ('.csv', '.json', '.md')
TOKEN_RE = re.compile(r'[0-9A-Za-z_가-힣]+')


def default_src():
    return os.path.join(tempfile.gettempdir(), 'vm_p12_smartmes')


def tokens_with_line(text):
    out = []
    for ln, line in enumerate(text.splitlines(), 1):
        for t in TOKEN_RE.findall(line):
            out.append((t.lower(), ln))
    return out


def shingles(toks):
    words = [t for t, _ in toks]
    for i in range(len(words) - N + 1):
        yield i, tuple(words[i:i + N])


def read_text(path):
    with open(path, 'rb') as f:
        raw = f.read()
    for enc in ('utf-8-sig', 'cp949', 'latin-1'):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return ''


def list_pack_files():
    res = []
    for d, dirs, files in os.walk(PACK_DIR):
        dirs[:] = [x for x in dirs if x != '_lib']
        for fn in files:
            if '.bak' in fn or not fn.lower().endswith(PACK_EXT):
                continue
            res.append(os.path.join(d, fn))
    return sorted(res)


def list_ref_files(src):
    res = []
    if not os.path.isdir(src):
        return res
    for d, _, files in os.walk(src):
        for fn in files:
            if fn.endswith('.meta.json'):
                continue
            res.append(os.path.join(d, fn))
    return sorted(res)


def gh_json(path):
    p = subprocess.run(['gh', 'api', 'repos/%s/contents/%s' % (REPO, path)],
                       capture_output=True, timeout=60)
    if p.returncode != 0:
        raise RuntimeError('gh api %s 실패: %s' % (path, p.stderr.decode('utf-8', 'replace').strip()[:200]))
    return json.loads(p.stdout.decode('utf-8'))


def fetch(src):
    os.makedirs(src, exist_ok=True)
    got = []
    paths = list(REF_FILES)
    for d in REF_DIRS:
        for it in gh_json(d):
            if it.get('type') == 'file':
                paths.append(it['path'])
    for p in paths:
        js = gh_json(p)
        data = base64.b64decode(js.get('content', ''))
        dst = os.path.join(src, p.replace('/', os.sep))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, 'wb') as f:
            f.write(data)
        got.append({'path': p, 'sha': js.get('sha'), 'bytes': len(data)})
    meta = {'repo': REPO, 'at': datetime.datetime.now().isoformat(timespec='seconds'), 'files': got}
    with open(os.path.join(src, 'fetch.meta.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    return meta


def check(pack_files, ref_files, rel_pack, rel_ref):
    ref_index = {}
    for rf in ref_files:
        for i, sh in shingles(tokens_with_line(read_text(rf))):
            ref_index.setdefault(sh, rel_ref(rf))
    matches = []
    for pf in pack_files:
        toks = tokens_with_line(read_text(pf))
        last_end = -1
        for i, sh in shingles(toks):
            if sh in ref_index and i > last_end:
                matches.append({'pack': rel_pack(pf), 'line': toks[i][1], 'ref': ref_index[sh],
                                'words': ' '.join(sh)})
                last_end = i + N - 1
    return matches


def selftest():
    tmp = tempfile.mkdtemp(prefix='p12_cc_')
    ref = os.path.join(tmp, 'ref.md')
    pk8 = os.path.join(tmp, 'pack8.md')
    pk7 = os.path.join(tmp, 'pack7.json')
    s = '업종 변경은 비교 뒤 일괄 적용 하고 스냅샷 으로 되돌린다'
    with open(ref, 'w', encoding='utf-8') as f:
        f.write('# 참고\n' + s + '\n')
    with open(pk8, 'w', encoding='utf-8') as f:
        f.write('머리\n"' + ', '.join(s.split()[:8]) + '"\n')
    with open(pk7, 'w', encoding='utf-8') as f:
        f.write(json.dumps({'a': ' '.join(s.split()[:7]) + ' 다른말'}, ensure_ascii=False))
    rel = os.path.basename
    m8 = check([pk8], [ref], rel, rel)
    m7 = check([pk7], [ref], rel, rel)
    ok = len(m8) == 1 and m8[0]['line'] == 2 and len(m7) == 0
    print('selftest 8어절 일치 %d건(기대 1, 줄 2), 7어절 일치 %d건(기대 0) => %s' % (len(m8), len(m7), 'PASS' if ok else 'FAIL'))
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', default=default_src())
    ap.add_argument('--fetch', action='store_true')
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    src = os.path.abspath(a.src)
    if src.startswith(ROOT + os.sep):
        print('참고 파일은 저장소 밖 임시 폴더에만 둔다: %s' % src)
        return 3
    fetched = None
    if a.fetch:
        try:
            fetched = fetch(src)
        except Exception as e:  # noqa: BLE001
            print('받기 실패: %s' % e)
            return 3
    pack_files = list_pack_files()
    ref_files = list_ref_files(src)
    result = {
        'at': datetime.datetime.now().isoformat(timespec='seconds'),
        'rule': '같은 어절 %d개 이상 연속 일치' % N,
        'pack_dir': 'tools/packs/domain',
        'pack_files': len(pack_files),
        'ref_src': src,
        'ref_expected': REF_FILES + [d + '/*' for d in REF_DIRS],
        'ref_files': [],
        'matches': [],
    }
    if not ref_files:
        result['status'] = 'ref_missing'
        result['note'] = '참고 파일 없음. --fetch 로 받거나 --src 에 받은 폴더를 지정해야 함. 미측정'
        code = 2
    else:
        for rf in ref_files:
            with open(rf, 'rb') as f:
                result['ref_files'].append({'path': os.path.relpath(rf, src).replace(os.sep, '/'),
                                            'sha1': hashlib.sha1(f.read()).hexdigest()})
        if fetched:
            result['fetched_at'] = fetched['at']
        m = check(pack_files, ref_files,
                  lambda p: os.path.relpath(p, ROOT).replace(os.sep, '/'),
                  lambda p: os.path.relpath(p, src).replace(os.sep, '/'))
        result['matches'] = m
        result['status'] = 'ok' if not m else 'copied'
        code = 0 if not m else 1
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
    print('팩 파일 %d개, 참고 파일 %d개, 일치 %d건, 상태 %s' % (
        len(pack_files), len(result['ref_files']), len(result['matches']), result['status']))
    for x in result['matches'][:20]:
        print('  %s:%d <- %s : %s' % (x['pack'], x['line'], x['ref'], x['words']))
    return code


if __name__ == '__main__':
    sys.exit(main())
