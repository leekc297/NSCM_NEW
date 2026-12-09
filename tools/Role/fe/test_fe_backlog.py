# -*- coding: utf-8 -*-
"""fe_backlog.py 시험. 실행: python tools/Role/fe/test_fe_backlog.py

기대값 출처(2026-12-08 실측)
- SCP0104: Grep ',FE,.*,Y\\s*$' 9줄 = 3, 4, 28, 50, 67, 69, 71, 86, 99
- 전체: Grep 같은 정규식 count = 27파일 233건(요청 문장의 232건은 이번 실측에서 재현 안 됨)
- 가이드: Glob Doc/**/FE_GUIDE_* = 36파일(원본 md 23, .bak 2, Doc/_doc_style style.csv 11)
"""
import csv
import glob
import os
import re
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fe_backlog as fb  # noqa: E402

FAILS = []


def check(name, cond, detail=''):
    print(('PASS ' if cond else 'FAIL ') + name + (f'  [{detail}]' if detail else ''))
    if not cond:
        FAILS.append(name)


def grep_count():
    """비교 기준: 물리 줄 정규식(지금까지 쓰던 Grep 방식)."""
    per = {}
    for p in glob.glob(os.path.join(fb.VERIFY, '*', 'fixlist.csv')):
        sid = os.path.basename(os.path.dirname(p))
        if sid.startswith('_backup_'):
            continue
        with open(p, encoding='utf-8-sig') as f:
            n = sum(1 for line in f.read().split('\n') if re.search(r',FE,.*,Y\s*$', line))
        if n:
            per[sid] = n
    return per


def t_scp0104():
    res = fb.build(['SCP0104'], with_code=False)
    lines = [r['원본줄'] for r in res['rows']]
    check('SCP0104 FE·Y 9행', len(lines) == 9, str(len(lines)))
    check('SCP0104 원본줄 3,4,28,50,67,69,71,86,99', lines == [3, 4, 28, 50, 67, 69, 71, 86, 99], str(lines))
    # 3줄 = expected 칸에 따옴표 안 쉼표가 있는 행. 칸 수 22 유지 확인
    rows, st = fb.read_fe_rows('SCP0104')
    r3 = [r for r in rows if r['_line'] == 3][0]
    check('SCP0104 3줄 칸 수 22', r3['_width'] == 22 == st['header_width'], str(r3['_width']))
    check('SCP0104 3줄 layer 칸 = FE', r3['layer'] == 'FE')
    check('SCP0104 3줄 fix_id', r3['fix_id'] == 'FX-SCP0104-002', r3['fix_id'])
    check('SCP0104 가이드 유무 Y', all(r['가이드 파일 유무'] == 'Y' for r in res['rows']))


def t_all():
    res = fb.build(None, with_code=False)
    rows = res['rows']
    per = {}
    for r in rows:
        per[r['화면ID']] = per.get(r['화면ID'], 0) + 1
    g = grep_count()
    check('전체 27화면', len(per) == 27, str(len(per)))
    check('전체 행 수 = Grep 실측', len(rows) == sum(g.values()), f'{len(rows)} vs {sum(g.values())}')
    check('화면별 건수 = Grep 실측', per == g,
          str({k: (per.get(k), g.get(k)) for k in set(per) | set(g) if per.get(k) != g.get(k)}))
    check('_backup_ 폴더 제외', not any(s.startswith('_backup_') for s in res['stats']))
    check('칸 수 불일치 0', all(not v['bad_width'] for v in res['stats'].values()))
    # 따옴표 안 줄바꿈 레코드: SSP0015 시작 줄 6, 11 (Grep 은 끝 줄 10, 15 에 걸림)
    ssp15 = [r['원본줄'] for r in rows if r['화면ID'] == 'SSP0015']
    check('SSP0015 여러 줄 레코드 시작 줄 6, 11', 6 in ssp15 and 11 in ssp15 and 10 not in ssp15, str(ssp15))


def t_guides():
    gd = fb.collect_guides()
    real = sorted(p for p in glob.glob(os.path.join(fb.ROOT, 'Doc', '**', 'FE_GUIDE_*'), recursive=True)
                  if os.path.isfile(p))
    check('Glob Doc/**/FE_GUIDE_* 36파일', gd['glob_total'] == len(real) == 36, f"{gd['glob_total']} / {len(real)}")
    check('36 = 원본 md 23 + .bak 2 + style.csv 11',
          gd['glob_kinds'] == {'화면 가이드 원본 md': 23, '.bak 사본': 2, '문장 검사 style.csv': 11}, str(gd['glob_kinds']))
    # 가이드 유무 칸 = 화면 폴더 원본 md(+ gen, VMO_ROLES/fe) 존재 여부와 일치
    res = fb.build(None, with_code=False)
    bad = []
    for r in res['rows']:
        sid = r['화면ID']
        exp = bool(glob.glob(os.path.join(fb.VERIFY, sid, 'FE_GUIDE_*.md'))
                   or glob.glob(os.path.join(fb.ROOT, 'Doc', 'gen', sid, '*FE_GUIDE*.md'))
                   or glob.glob(os.path.join(fb.ROOT, 'Doc', 'VMO_ROLES', 'fe', sid + '_*guide*.md')))
        if (r['가이드 파일 유무'] == 'Y') != exp:
            bad.append((sid, r['원본줄']))
    check('가이드 유무 칸 = 파일 존재', not bad, str(bad[:5]))
    listed = {p for r in res['rows'] for p in r['가이드 파일'].split(' ; ') if p}
    check('가이드 파일 칸에 .bak, style.csv 없음', not any('.bak' in p or p.endswith('.style.csv') for p in listed))


def t_quoted_comma():
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, 'ZZZ9999'))
        p = os.path.join(d, 'ZZZ9999', 'fixlist.csv')
        with open(p, 'w', encoding='utf-8-sig', newline='') as f:
            f.write('fix_id,row_id,target,expected,layer,apply,status,action_needed\n')
            f.write('F1,R1,a,"x, y, FE, Y",FE,적용 예정,대기,Y\n')
            f.write('F2,R2,b,"줄1\n줄2, FE",DB_META,적용 예정,대기,Y\n')
            f.write('F3,R3,c,z,FE,적용 예정,대기,N\n')
        old = fb.VERIFY
        fb.VERIFY = d
        try:
            rows, st = fb.read_fe_rows('ZZZ9999')
        finally:
            fb.VERIFY = old
        check('합성: 따옴표 안 쉼표 행만 FE·Y', [r['fix_id'] for r in rows] == ['F1'], str([r['fix_id'] for r in rows]))
        check('합성: 칸 수 불일치 0', st['bad_width'] == [], str(st['bad_width']))


def t_output_file():
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'o.csv')
        fb.main(['SCP0104', '--out', out])
        with open(out, encoding='utf-8-sig', newline='') as f:
            rows = list(csv.reader(f))
        check('출력 머리', rows[0] == fb.OUT_HEADER, str(rows[0]))
        check('출력 9행, 칸 수 일정', len(rows) == 10 and all(len(r) == len(fb.OUT_HEADER) for r in rows))
        check('코드 근거 후보 파일:라인 형식',
              all(re.fullmatch(r'nscm-fe/\S+:\d+', c) for r in rows[1:] for c in r[-1].split(' ; ') if c))


def t_kind():
    """대기 종류 3행. DMF0082 fixlist.csv:296(FX-DMF0082-293)은 action_needed=N 이라 대기 행이 아님.
    그래서 재측정 대상 기준 행은 바로 뒤 [근거 불충분] 행 298(FX-DMF0082-295)을 씀(2026-12-09 실측)."""
    cases = [('DMF0082', 298, 'FX-DMF0082-295', fb.KIND_RECHECK),
             ('SCP0016', 35, 'FX-SCP0016-034', fb.KIND_USER),
             ('SSP0060', 149, 'FX-SSP0060-148', fb.KIND_DIFF)]
    res = fb.build([c[0] for c in cases], with_code=False)
    for sid, line, fid, exp in cases:
        hit = [r for r in res['rows'] if r['화면ID'] == sid and r['원본줄'] == line]
        got = hit[0]['대기 종류'] if hit else None
        check(f'{sid} fixlist.csv:{line} {fid} = {exp}', bool(hit) and hit[0]['fix_id'] == fid and got == exp,
              f'{hit[0]["fix_id"] if hit else "행 없음"} {got}')
    dmf296 = [r for r in res['rows'] if r['화면ID'] == 'DMF0082' and r['원본줄'] == 296]
    check('DMF0082 fixlist.csv:296 은 FE 조치 대기 행 아님(action_needed=N)', not dmf296)
    s = fb.summary(res)
    n = s['kind_per_screen'].get('DMF0082', {}).get(fb.KIND_RECHECK, 0)
    check('DMF0082 재측정 대상 8건 이상', n >= 8, str(n))
    check('화면별 대기 종류 합 = 화면 행 수',
          all(sum(v.values()) == s['per_screen'][k] for k, v in s['kind_per_screen'].items()))
    # 함수 단위
    check('classify: 근거 부족 → 재측정', fb.classify_kind('x 근거 부족 y', '기계') == fb.KIND_RECHECK)
    check('classify: grade 사람 → 사용자 판정', fb.classify_kind('라벨 다름', '사람') == fb.KIND_USER)
    check('classify: 본문 중간 사용자 판정 단어만 → 실측 차이',
          fb.classify_kind('[재실측 스냅샷] ... 사용자 판정 대기', '기계') == fb.KIND_DIFF)


if __name__ == '__main__':
    for t in (t_scp0104, t_all, t_guides, t_quoted_comma, t_output_file, t_kind):
        t()
    print(f'\n결과: FAIL {len(FAILS)}건' + (f' {FAILS}' if FAILS else ''))
    sys.exit(1 if FAILS else 0)
