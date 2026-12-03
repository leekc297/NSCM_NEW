"""묶음2 E2E lib 자리표시 60행 반영 (개선안 20261202234727_SELF, 2026-12-03)
selftest 의 nscm-fe typescript 경로 줄 → vibe-ctx.js projectRoot + project.json paths.fe. 모듈 읽기 실패면 종전 경로.
화면 ID, DB 이름 줄은 주석, 이력 문구, 시험 표본, 실제 자료 대조라 그대로 둠(행 표시에 사유 기록).
바이트 단위로 읽고 써서 줄 끝(CRLF, LF)을 유지함.
사용: python -u apply.py [--dry]"""
import csv, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CSV = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p3', 'tpl_code_deferred.csv')
OUT = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p4', 'B2', 'lib_rows.csv')
DRY = '--dry' in sys.argv
MARK = 'VMO 20261202234727_SELF'

OLD_A = "const ts = require(path.join(__dirname, '..', '..', '..', 'nscm-fe', 'node_modules', 'typescript'));"
OLD_B = "const ts = require(path.join(ROOT, 'nscm-fe', 'node_modules', 'typescript'));"


def new_line(fallback):
    return ("const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), "
            "fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; return path.isAbsolute(fe) ? fe : path.join(r, fe); } "
            "catch { return " + fallback + "; } })(), 'node_modules', 'typescript')); "
            "// " + MARK + ": FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로")


NEW_A = new_line("path.join(__dirname, '..', '..', '..', 'nscm-fe')")
NEW_B = new_line("path.join(ROOT, 'nscm-fe')")

rows = [r for r in csv.DictReader(open(CSV, encoding='utf-8-sig')) if 'E2E/lib' in r['파일']]
out = []
changed = []
for r in rows:
    rel = r['파일']
    f = os.path.join(ROOT, rel.replace('/', os.sep))
    b = open(f, 'rb').read()
    t = b.decode('utf-8')
    kinds = r['근거 원문']
    acts = []
    if 'nscm-fe' in kinds:
        if MARK in t:
            acts.append('FE 경로 해석기 반영(이미 있음)')
        else:
            n = t.count(OLD_A) + t.count(OLD_B)
            if n != 1:
                acts.append(f'FE 경로 줄 {n}개 찾음, 반영 못 함')
            else:
                t = t.replace(OLD_A, NEW_A).replace(OLD_B, NEW_B)
                acts.append('FE 경로 해석기 반영')
    if '화면 ID' in kinds:
        acts.append('화면 ID 줄 그대로 둠(주석, 이력 문구, 시험 표본, 실제 자료 대조라 screen_id 정규식 자리 없음)')
    if 'DB 이름' in kinds:
        acts.append('DB 이름 줄 그대로 둠(SCM_MGR 스키마 정규식, 시험 표본, 주석. 해석기에 DB 계정 함수 없음)')
    nb = t.encode('utf-8')
    if nb != b:
        c0, c1 = b.count(b'\r'), nb.count(b'\r')
        if c0 != c1:
            raise SystemExit(f'CR 수 달라짐 {rel} {c0} -> {c1}')
        if b'\x08' in nb and b'\x08' not in b:
            raise SystemExit(f'0x08 생김 {rel}')
        if not DRY:
            open(f, 'wb').write(nb)
        changed.append(rel)
    out.append({'순번': r['순번'], '파일': rel, '항목': r['항목'], '근거 원문': kinds,
                '반영 표시': '반영' if acts and not any('못 함' in a for a in acts) else '미반영', '처리': ' / '.join(acts)})

if not DRY:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8-sig', newline='') as fp:
        w = csv.DictWriter(fp, fieldnames=list(out[0].keys()))
        w.writeheader()
        w.writerows(out)
print('rows', len(out), 'marked', sum(1 for x in out if x['반영 표시'] == '반영'), 'changed', len(changed), 'dry' if DRY else 'written')
for x in out:
    if x['반영 표시'] != '반영':
        print('  미반영', x['순번'], x['파일'], x['처리'])
