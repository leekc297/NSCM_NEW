"""keep_locales_dir.cjs 자체 시험 (2026-11-30). 임시 폴더만 쓰고 nscm-fe 는 읽지도 쓰지도 않음

  python tools/Env/test_keep_locales_dir.py            사례 3건. 전부 PASS 면 종료코드 0, FAIL 이 있으면 1
  python tools/Env/test_keep_locales_dir.py --mutant   keep 처리를 뺀 사본으로 실행. 첫 사례 FAIL 이면 정상(종료코드 1)
"""
import os, subprocess, sys, tempfile

CJS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'keep_locales_dir.cjs')
# sync-i18n.mjs 와 같은 ESM 방식. 이름 가져오기(rmSync)와 기본 가져오기(fs.rmSync)를 나눠 실행
ESM = {
    'named': "import { rmSync } from 'node:fs';\nrmSync(process.argv[2], { recursive: true, force: true });\n",
    'default': "import fs from 'node:fs';\nfs.rmSync(process.argv[2], { recursive: true, force: true });\n",
}
KEEP_LINE = "if (keep && typeof p === 'string'"


def make_tree(root):
    for lang in ('ko', 'en'):
        d = os.path.join(root, lang)
        os.makedirs(d)
        with open(os.path.join(d, 'a.json'), 'w', encoding='utf-8') as f:
            f.write('{}')
    with open(os.path.join(root, 'KO.json'), 'w', encoding='utf-8') as f:
        f.write('{}')


def rm(cjs, work, target, keep, style):
    script = os.path.join(work, f'rm_{style}.mjs')
    with open(script, 'w', encoding='utf-8') as f:
        f.write(ESM[style])
    env = {k: v for k, v in os.environ.items() if k != 'KEEP_DIR'}
    if keep:
        env['KEEP_DIR'] = keep
    r = subprocess.run(['node', '--require', cjs, script, target], env=env, capture_output=True,
                       text=True, encoding='utf-8', errors='replace', timeout=60)
    return '' if r.returncode == 0 else f'node 종료코드 {r.returncode} {r.stderr.strip()[-200:]}'


def case_keep(cjs, work, style):
    d = os.path.join(work, 'locales')
    make_tree(d)
    ino = os.stat(d).st_ino
    err = rm(cjs, work, d, d, style)
    if err:
        return err
    if not os.path.isdir(d):
        return 'KEEP_DIR 폴더가 지워짐'
    if os.stat(d).st_ino != ino:
        return '폴더가 새로 만들어짐'
    left = os.listdir(d)
    return f'안에 {len(left)}개 남음 {left}' if left else ''


def case_outside(cjs, work, style):
    d, other = os.path.join(work, 'locales'), os.path.join(work, 'other')
    make_tree(d)
    make_tree(other)
    err = rm(cjs, work, other, d, style)
    if err:
        return err
    if os.path.exists(other):
        return 'KEEP_DIR 밖 폴더가 남음'
    left = sorted(os.listdir(d))
    return '' if left == ['KO.json', 'en', 'ko'] else f'KEEP_DIR 폴더 내용이 바뀜 {left}'


def case_no_env(cjs, work, style):
    d = os.path.join(work, 'locales')
    make_tree(d)
    err = rm(cjs, work, d, None, style)
    if err:
        return err
    return 'KEEP_DIR 없는데 폴더가 남음(종전 동작 아님)' if os.path.exists(d) else ''


CASES = (
    ('KEEP_DIR 폴더는 남고 안의 내용은 0개', case_keep),
    ('KEEP_DIR 밖 폴더는 삭제', case_outside),
    ('KEEP_DIR 없으면 폴더째 삭제(종전 동작)', case_no_env),
)


def main():
    if not os.path.isfile(CJS):
        print(f'FAIL 파일 없음 {CJS}')
        return 1
    bad = 0
    with tempfile.TemporaryDirectory(prefix='keep_locales_') as tmp:
        cjs = CJS
        if '--mutant' in sys.argv[1:]:
            src = open(CJS, encoding='utf-8').read()
            if KEEP_LINE not in src:
                print('FAIL 사본에서 뺄 keep 처리 줄을 못 찾음')
                return 2
            cjs = os.path.join(tmp, 'mutant.cjs')
            with open(cjs, 'w', encoding='utf-8') as f:
                f.write(src.replace(KEEP_LINE, "if (false && typeof p === 'string'"))
        for i, (name, fn) in enumerate(CASES, 1):
            errs = []
            for style in ESM:
                work = os.path.join(tmp, f'c{i}_{style}')
                os.makedirs(work)
                e = fn(cjs, work, style)
                if e:
                    errs.append(f'[{style}] {e}')
            bad += bool(errs)
            print(f'{"FAIL" if errs else "PASS"} {i}. {name}' + (f' : {" / ".join(errs)}' if errs else ''))
    print(f'{len(CASES)}건 중 FAIL {bad}건')
    return 1 if bad else 0


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
