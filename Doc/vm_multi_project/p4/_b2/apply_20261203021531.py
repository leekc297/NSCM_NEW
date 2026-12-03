"""개선안 20261203021531_SELF: 원장 60행 밖 selftest 8개 nscm-fe 경로 줄 → vibe-ctx.js projectRoot + project.json paths.fe
apply.py 의 OLD_A, OLD_B 바꾸기와 같은 식. 표시 문구만 이번 안 ID. 바이트 단위로 읽고 써서 줄 끝 유지.
사용: python -u apply_20261203021531.py [--dry]"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
DRY = '--dry' in sys.argv
MARK = 'VMO 20261203021531_SELF'
FILES = ['excelcheck', 'insertpre', 'm1upload', 'mergecheck', 'rowlink.u4', 'rowlink.u5', 'saveerr', 'share5xx']

OLD_A = "const ts = require(path.join(__dirname, '..', '..', '..', 'nscm-fe', 'node_modules', 'typescript'));"
OLD_B = "const ts = require(path.join(ROOT, 'nscm-fe', 'node_modules', 'typescript'));"


def new_line(fallback):
    return ("const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), "
            "fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; return path.isAbsolute(fe) ? fe : path.join(r, fe); } "
            "catch { return " + fallback + "; } })(), 'node_modules', 'typescript')); "
            "// " + MARK + ": FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로")


NEW_A = new_line("path.join(__dirname, '..', '..', '..', 'nscm-fe')")
NEW_B = new_line("path.join(ROOT, 'nscm-fe')")

changed = 0
for n in FILES:
    f = os.path.join(ROOT, 'tools', 'E2E', 'lib', n + '.selftest.js')
    b = open(f, 'rb').read()
    t = b.decode('utf-8')
    if MARK in t:
        print('이미 있음', n)
        continue
    k = t.count(OLD_A) + t.count(OLD_B)
    if k != 1:
        raise SystemExit(f'{n}: 경로 줄 {k}개')
    t = t.replace(OLD_A, NEW_A).replace(OLD_B, NEW_B)
    nb = t.encode('utf-8')
    if b.count(b'\r') != nb.count(b'\r'):
        raise SystemExit(f'CR 수 달라짐 {n}')
    if b'\x08' in nb and b'\x08' not in b:
        raise SystemExit(f'0x08 생김 {n}')
    if not DRY:
        open(f, 'wb').write(nb)
    changed += 1
    print('반영', n)
print('changed', changed, 'dry' if DRY else 'written')
