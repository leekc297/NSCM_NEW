#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""요구 원장 교차검증: 같은 화면을 담은 Excel 원천과 Markdown 원천의 판독 결과 대조.

2026-12-05 VMO 20261205161945_SELF. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 2절 원칙 4, 3.3절 105줄(두 구현 교차검증).

  python -u tools/packs/spec/doc-spec/gen/spec_crosscheck.py
      (기본 = Doc/vm_multi_project/p11/sample_src 의 xlsx 1개와 md 3개, 표지 시트 제외,
       출력 Doc/vm_multi_project/p11/spec_crosscheck.json)
  python -u tools/packs/spec/doc-spec/gen/spec_crosscheck.py --xlsx <a.xlsx> --md <b.md> [--md ...]
      [--skip-page <시트 이름>] [--out <결과.json>]
  python -u tools/packs/spec/doc-spec/gen/spec_crosscheck.py --selftest

판독 = spec_xlsx.read_xlsx, spec_md.read_md(공용 엔진 SpecEngine). 이 스크립트는 판독 결과만 대조한다.
대조 대상 = 요구 원장 7종 행(target 있는 행)
  1 파일별 건수     (원장 파일, 상태)
  2 화면별 건수     (화면ID, 원장 파일, 상태). 화면ID = 값의 screen_id, 없으면 원천 위치의 화면
                    (Excel 시트 이름, Markdown 절 경로·파일 이름 앞 낱말 중 화면ID 꼴)
  3 행 값          (원장 파일, 상태, 값 전체) 같은 값 행 수
차이 수 = 1, 2, 3 에서 건수가 다른 칸 수 합. 0 이면 두 원천 판독 결과 같음.
열로 표현 못 한 문장(target 빈 값)은 원천 형식마다 다른 줄(표지, 머리말, 주석)이 섞여 차이 수에 넣지 않고
건수와 원문 차이를 unmapped 에 따로 적는다.
--skip-page 로 뺀 시트는 excluded 에 행 수와 사유를 적는다.
기대값 대조(--xlsx, --md 를 주지 않은 기본 실행만) = Doc/vm_multi_project/p11/sample_expect.csv
  열 = 화면ID, 파일(Markdown 파일 이름), 위치('비고 3행' = 비고 절 안 중간 행 순번, 1부터), 문장, 기대 row_status
  행마다 다섯 칸이 같은 Markdown 중간 행이 1개면 일치. '기대값 대조 n/m' 1줄을 출력하고 결과 JSON expect 에 적는다.
  어긋난 행이 있거나 파일이 없거나 0행이면 종료 코드 1.
"""
import collections
import csv
import glob
import json
import os
import re
import sys
import tempfile
import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
sys.dont_write_bytecode = True  # gen 폴더에 __pycache__ 를 남기지 않음
import spec_xlsx as core  # noqa: E402
import spec_md  # noqa: E402

P11 = os.path.join(core.ROOT, 'Doc', 'vm_multi_project', 'p11')
DEFAULT_SRC = os.path.join(P11, 'sample_src')
DEFAULT_OUT = os.path.join(P11, 'spec_crosscheck.json')
DEFAULT_SKIP = {'표지': '화면 목록 표지. Markdown 원천에 대응 문서 없음'}
DEFAULT_EXPECT = os.path.join(P11, 'sample_expect.csv')
EXPECT_COLS = ['화면ID', '파일', '위치', '문장', '기대 row_status']


def rel(p):
    return os.path.relpath(os.path.abspath(p), core.ROOT).replace('\\', '/')


def screen_of(x, kind):
    sid = (x.get('values') or {}).get('screen_id', '')
    if sid:
        return sid
    if kind == 'xlsx':
        page = (x.get('page') or '').strip()
        return page if core.SCREEN_ID_RE.match(page) else ''
    for part in (x.get('section') or '').split(' > '):
        first = part.split()[0] if part.split() else ''
        if core.SCREEN_ID_RE.match(first):
            return first
    first = re.split(r'[_\s.]', os.path.basename(x.get('file') or ''))[0]
    return first if core.SCREEN_ID_RE.match(first) else ''


def tally(rows, kind):
    led = [x for x in rows if x['target']]
    by_file = collections.Counter((x['target'], x['row_status']) for x in led)
    by_screen = collections.Counter((screen_of(x, kind), x['target'], x['row_status']) for x in led)
    by_value = collections.Counter((x['target'], x['row_status'], json.dumps(x['values'], ensure_ascii=False, sort_keys=True))
                                   for x in led)
    unm = collections.Counter(x['raw'] for x in rows if not x['target'])
    return by_file, by_screen, by_value, unm


def diff(a, b, names):
    out = []
    for k in sorted(set(a) | set(b)):
        if a.get(k, 0) != b.get(k, 0):
            d = dict(zip(names, k))
            d.update({'xlsx': a.get(k, 0), 'md': b.get(k, 0)})
            out.append(d)
    return out


def crosscheck(xlsx_paths, md_paths, skip_pages=None):
    skip_pages = skip_pages or {}
    xrows, excluded = [], []
    for p in xlsx_paths:
        rows = core.read_xlsx(p, rel=rel(p))
        for name, why in skip_pages.items():
            n = sum(1 for x in rows if x['page'] == name)
            if n:
                excluded.append({'file': rel(p), 'page': name, 'rows': n, 'reason': why})
        xrows += [x for x in rows if x['page'] not in skip_pages]
    mrows = []
    for p in md_paths:
        mrows += spec_md.read_md(p, rel=rel(p))
    xf, xs, xv, xu = tally(xrows, 'xlsx')
    mf, ms, mv, mu = tally(mrows, 'md')
    d_file = diff(xf, mf, ['ledger', 'row_status'])
    d_screen = diff(xs, ms, ['screen_id', 'ledger', 'row_status'])
    d_value = diff(xv, mv, ['ledger', 'row_status', 'values'])
    for d in d_value:
        d['values'] = json.loads(d['values'])

    def table(c, names):
        return [dict(list(zip(names, k)) + [('rows', n)]) for k, n in sorted(c.items())]
    screens_x = sorted({k[0] for k in xs})
    screens_m = sorted({k[0] for k in ms})
    return {
        'written_at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'generator': 'tools/packs/spec/doc-spec/gen/spec_crosscheck.py',
        'proposal': '20261205161945_SELF',
        'sources': {'xlsx': [rel(p) for p in xlsx_paths], 'md': [rel(p) for p in md_paths]},
        'excluded': excluded,
        'screens': {'xlsx': screens_x, 'md': screens_m},
        'ledger_rows': {'xlsx': sum(xf.values()), 'md': sum(mf.values())},
        'by_file': {'xlsx': table(xf, ['ledger', 'row_status']), 'md': table(mf, ['ledger', 'row_status'])},
        'by_screen': {'xlsx': table(xs, ['screen_id', 'ledger', 'row_status']),
                      'md': table(ms, ['screen_id', 'ledger', 'row_status'])},
        'diff_count': len(d_file) + len(d_screen) + len(d_value),
        'diffs': {'by_file': d_file, 'by_screen': d_screen, 'by_value': d_value},
        'unmapped': {
            'note': '열로 표현 못 한 문장. 원천 형식마다 다른 줄이 섞여 차이 수에 넣지 않음',
            'xlsx': sum(xu.values()), 'md': sum(mu.values()),
            'raw_diff': [{'raw': k, 'xlsx': xu.get(k, 0), 'md': mu.get(k, 0)}
                         for k in sorted(set(xu) | set(mu)) if xu.get(k, 0) != mu.get(k, 0)],
        },
    }


def md_positions(md_paths):
    """Markdown 중간 행마다 (화면ID, 파일 이름, '절 n행', 문장, row_status). n = 같은 절 안 원천 줄 순번"""
    out = []
    for p in md_paths:
        rows = spec_md.read_md(p, rel=rel(p))
        lines = collections.defaultdict(set)
        for x in rows:
            lines[x['section']].add(x['row'])
        for x in rows:
            n = sorted(lines[x['section']]).index(x['row']) + 1
            sec = x['section'].split(' > ')[-1]
            out.append((screen_of(x, 'md'), os.path.basename(p), '%s %d행' % (sec, n), x['raw'], x['row_status']))
    return out


def check_expect(path, md_paths):
    """기대값 파일의 행마다 다섯 칸이 같은 Markdown 중간 행이 1개인지 대조"""
    res = {'file': rel(path), 'total': 0, 'matched': 0, 'mismatches': [], 'error': ''}
    if not os.path.isfile(path):
        res['error'] = '파일 없음'
        return res
    with open(path, encoding='utf-8-sig', newline='') as f:
        rd = csv.DictReader(f)
        rows = list(rd)
        lack = [c for c in EXPECT_COLS if c not in (rd.fieldnames or [])]
    if lack or not rows:
        res['error'] = '열 없음: %s' % ', '.join(lack) if lack else '0행'
        return res
    got = collections.Counter(md_positions(md_paths))
    res['total'] = len(rows)
    for r in rows:
        want = tuple((r[c] or '').strip() for c in EXPECT_COLS)
        n = got.get(want, 0)
        if n == 1:
            res['matched'] += 1
            continue
        near = [dict(zip(EXPECT_COLS, k)) for k in got if k[1] == want[1] and (k[2] == want[2] or k[3] == want[3])]
        res['mismatches'].append({'expect': dict(zip(EXPECT_COLS, want)), 'same_rows': n, 'near': near})
    return res


def expect_ok(e):
    return not e['error'] and e['total'] > 0 and e['matched'] == e['total']


def selftest():
    """표본(spec_xlsx.SAMPLE)을 두 형식으로 써서 대조 → 차이 0. md 에서 행 1개를 빼면 차이 3칸(파일·화면·값).
    임시 기대값 파일의 위치가 같으면 일치, 1행 바꾸면 불일치"""
    tmp = tempfile.mkdtemp(prefix='spec_crosscheck_')
    xp = os.path.join(tmp, 'sample_spec.xlsx')
    mp = os.path.join(tmp, 'sample_spec.md')
    core.write_sample_xlsx(xp)
    spec_md.write_sample_md(mp)
    res = []
    r = crosscheck([xp], [mp])
    exp_led = sum(n for (t, _), n in core.EXPECTED.items() if t)
    res.append(('같은 표본 차이 0', r['diff_count'] == 0, '차이 %d' % r['diff_count']))
    res.append(('원장 행 수 = 표본 기대 %d' % exp_led, r['ledger_rows'] == {'xlsx': exp_led, 'md': exp_led},
                json.dumps(r['ledger_rows'])))
    res.append(('화면 목록 같음', r['screens']['xlsx'] == r['screens']['md'] and
                set(r['screens']['xlsx']) - {''} == core.EXPECTED_SCREENS, ','.join(r['screens']['xlsx'])))
    # 컨트롤 행 1개를 뺀 md → 파일 1, 화면 1, 값 1 칸 차이
    with open(mp, encoding='utf-8') as f:
        lines = f.read().splitlines()
    cut = [i for i, s in enumerate(lines) if s.startswith('| 2 | YYYYMM |')]
    lines = [s for i, s in enumerate(lines) if i not in cut[:1]]
    mp2 = os.path.join(tmp, 'sample_spec_cut.md')
    with open(mp2, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(lines) + '\n')
    r2 = crosscheck([xp], [mp2])
    dd = r2['diffs']
    ok = (len(cut) >= 1 and r2['diff_count'] == 3 and len(dd['by_file']) == 1 and len(dd['by_screen']) == 1
          and dd['by_screen'][0]['screen_id'] == 'SCR001' and dd['by_file'][0]['ledger'] == 'controls.csv')
    res.append(('md 행 1개 뺌 → 차이 3(파일·화면·값)', ok, '차이 %d %s' % (r2['diff_count'], json.dumps(dd['by_screen'], ensure_ascii=False))))
    # 시트 제외 기록
    r3 = crosscheck([xp], [mp], {'DB 설계': '시험'})
    ex = r3['excluded']
    res.append(('--skip-page 행 수 기록', len(ex) == 1 and ex[0]['rows'] == 3 and r3['diff_count'] > 0,
                json.dumps(ex, ensure_ascii=False)))
    # 기대값 대조: 위치와 문장이 같으면 일치, 위치를 1행 바꾸면 불일치
    mp3 = os.path.join(tmp, 'TST0009_시험.md')
    with open(mp3, 'w', encoding='utf-8', newline='\n') as f:
        f.write('# TST0009 시험 화면\n\n## 비고\n\n- 첫 문장은 시험용으로 적는다.\n- 둘째 문장은 보기 좋게 꾸민다.\n')
    for name, pos, want in (('기대값 위치·문장 같음 → 일치', '비고 2행', 1), ('기대값 위치 1행 바꿈 → 불일치', '비고 1행', 0)):
        ep = os.path.join(tmp, 'expect_%d.csv' % want)
        with open(ep, 'w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows([EXPECT_COLS, ['TST0009', 'TST0009_시험.md', pos, '둘째 문장은 보기 좋게 꾸민다.', '미해결']])
        e = check_expect(ep, [mp3])
        ok = (not e['error'] and e['total'] == 1 and e['matched'] == want and len(e['mismatches']) == 1 - want
              and expect_ok(e) == bool(want))
        res.append((name, ok, '대조 %d/%d %s' % (e['matched'], e['total'], e['error'])))
    return res, tmp


def main(argv):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    if '--selftest' in argv:
        res, tmp = selftest()
        for name, ok, d in res:
            print('%s %s | %s' % ('PASS' if ok else 'FAIL', name, d))
        fail = sum(1 for _, ok, _ in res if not ok)
        print('결과 %d/%d 통과 (spec_crosscheck, 표본 %s)' % (len(res) - fail, len(res), tmp))
        return 1 if fail else 0
    xl, md, skip, out = [], [], {}, DEFAULT_OUT
    i = 0
    while i < len(argv):
        a = argv[i]
        v = argv[i + 1] if i + 1 < len(argv) else None
        if a in ('--xlsx', '--md', '--skip-page', '--out') and v is None:
            print('%s 값 없음' % a)
            return 2
        if a == '--xlsx':
            xl.append(v)
        elif a == '--md':
            md.append(v)
        elif a == '--skip-page':
            skip[v] = '사용자 지정'
        elif a == '--out':
            out = v
        else:
            print(__doc__)
            return 2
        i += 2
    is_default = not xl and not md
    if is_default:
        xl =sorted(p for p in glob.glob(os.path.join(DEFAULT_SRC, '*.xlsx')) if not os.path.basename(p).startswith('~$'))
        md = sorted(glob.glob(os.path.join(DEFAULT_SRC, '*.md')))
        skip = dict(DEFAULT_SKIP)
    if not xl or not md:
        print('xlsx %d개, md %d개. 둘 다 1개 이상 필요' % (len(xl), len(md)))
        return 2
    r = crosscheck(xl, md, skip)
    if is_default:
        r['expect'] = check_expect(DEFAULT_EXPECT, md)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(r, f, ensure_ascii=False, indent=2)
    print('원장 행 xlsx %d, md %d · 화면 %s · 제외 %s' % (
        r['ledger_rows']['xlsx'], r['ledger_rows']['md'], ','.join(s for s in r['screens']['xlsx'] if s),
        ', '.join('%s %d행' % (e['page'], e['rows']) for e in r['excluded']) or '없음'))
    print('차이 %d (파일별 %d, 화면별 %d, 값 %d) · 열로 표현 못 한 문장 xlsx %d, md %d' % (
        r['diff_count'], len(r['diffs']['by_file']), len(r['diffs']['by_screen']), len(r['diffs']['by_value']),
        r['unmapped']['xlsx'], r['unmapped']['md']))
    bad = r['diff_count'] > 0
    if is_default:
        e = r['expect']
        print('기대값 대조 %d/%d%s' % (e['matched'], e['total'], ' · %s %s' % (e['file'], e['error']) if e['error'] else ''))
        for m in e['mismatches']:
            print('  어긋남 %s · 같은 행 %d개' % (' | '.join(m['expect'][c] for c in EXPECT_COLS), m['same_rows']))
        bad = bad or not expect_ok(e)
    print('→ %s' % rel(out))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
