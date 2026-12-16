#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""원천 문서(Excel, Markdown) → 요구 원장 CSV 8종(<프로젝트>/Doc/spec/).

2026-12-05 VMO 20261205161944_SELF. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.8.1절(183~196줄).
열 정의 = tools/packs/specpack_v1.json. 판독 = spec_xlsx.py, spec_md.py(공용 엔진 SpecEngine).

  python -u tools/packs/spec/doc-spec/gen/spec_build.py --project <프로젝트 폴더> <원천 파일 또는 폴더> [...]
  python -u tools/packs/spec/doc-spec/gen/spec_build.py --project <프로젝트 폴더>      (원천 = vibe/project.json paths.spec, 없으면 project.json)
  python -u tools/packs/spec/doc-spec/gen/spec_build.py --selftest

출력(--out, 없으면 project.json paths.specLedger, 없으면 <프로젝트>/<doc>/spec/)
  screens.csv ~ rules.csv 7종  행마다 row_status, source_id, raw. 생성기가 만든 행은 초안 또는 미해결
  sources.csv                  원장 행 1개당 원천 위치 1행(file, page, section, doc_kind, sha256)
                               → sources.csv 행 수 = 7종 중 source_id 있는 행 수 합
  _summary.json                파일별·상태별 행 수, 미해결 건수와 사유, 원장 열로 표현 못 한 문장(원문·위치),
                               확정 행 유지·초기화·사라짐 목록
상태 규칙
  - 생성기는 '확정'을 만들지 않음. 확정은 사람이 CSV 에서 row_status 를 바꿔 정함
  - 다시 만들 때 앞 판의 확정 행과 키·값(공통 열 제외)이 같으면 확정 유지. 값이 바뀌면 초안으로 되돌리고 _summary.json 에 적음
  - 앞 판에서 source_id 가 빈 행(사람 또는 AI 초안이 직접 넣은 행)은 그대로 둠
  - 키 중복 = 뒤 행 미해결(사유 '키 중복'). 다른 파일에서 온 행이 앞 행과 공통 열 밖 값까지 같으면 원장 행을
    더하지 않고 _summary.json same_value_dup_sources 에 원천 위치와 남긴 행 source_id 를 적음
    (2026-12-16 VMO 20261213111203_SELF. 같은 화면을 담은 xlsx 와 md 를 함께 읽을 때)
원장 열로 표현 못 한 문장(대상 파일 없음)은 7종 어디에도 넣을 수 없어 _summary.json unmapped 에 원문과 위치를 남김.
"""
import csv
import datetime
import json
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
sys.dont_write_bytecode = True  # gen 폴더에 __pycache__ 를 남기지 않음
import spec_xlsx as core  # noqa: E402
import spec_md  # noqa: E402

COMMON = ['row_status', 'source_id', 'raw']
LEDGER_FILES = ['screens.csv', 'controls.csv', 'grid_columns.csv', 'actions.csv',
                'validations.csv', 'data.csv', 'rules.csv']
SOURCES = 'sources.csv'
SUMMARY = '_summary.json'
SRC_EXT = {'.xlsx': 'xlsx', '.xlsm': 'xlsx', '.md': 'md', '.markdown': 'md'}


def load_specpack():
    with open(core.SPECPACK, encoding='utf-8-sig') as f:
        sp = json.load(f)
    out = {}
    for fname, fdef in sp['files'].items():
        cols = [c['name'] for c in fdef['columns']]
        if fname != SOURCES:
            cols = cols + [c for c in COMMON if c not in cols]
        out[fname] = {'columns': cols, 'key': fdef.get('key', [])}
    missing = [f for f in LEDGER_FILES + [SOURCES] if f not in out]
    if missing:
        raise SystemExit('specpack_v1.json 에 파일 정의 없음: ' + ','.join(missing))
    return out


def spec_dir_of(project):
    """project.json paths.spec. 프로젝트 생성(vm-project-create.js)은 vibe/project.json 에 쓰므로 먼저 보고, 없으면 폴더 바로 아래"""
    tried = [os.path.join(project, 'vibe', 'project.json'), os.path.join(project, 'project.json')]
    for pj in tried:
        if os.path.isfile(pj):
            with open(pj, encoding='utf-8-sig') as f:
                spec_dir = (json.load(f).get('paths') or {}).get('spec')
            if spec_dir:
                return spec_dir
    raise SystemExit('원천 인자 없음, project.json paths.spec 없음: ' + ', '.join(tried))


def ledger_dir_of(project):
    """요구 원장 폴더 = paths.specLedger, 없으면 <doc>/spec. 맥락 해석기 expectDir(vibe_ctx.spec_ledger_dir_of)와 같은 식.
       layout 이 없거나 legacy-in-repo 면 paths.doc 를 쓰지 않고 Doc. project.json 이 없으면 종전 <project>/Doc/spec.
       2026-12-16 개선안 20261213105925_SELF"""
    pj = {}
    for f in (os.path.join(project, 'vibe', 'project.json'), os.path.join(project, 'project.json')):
        if os.path.isfile(f):
            try:
                with open(f, encoding='utf-8-sig') as fh:
                    pj = json.load(fh)
            except (OSError, ValueError):
                pj = {}
            break
    ps = pj.get('paths') if isinstance(pj.get('paths'), dict) else {}
    legacy = (pj.get('layout') or 'legacy-in-repo') == 'legacy-in-repo'
    rel = ps.get('specLedger') or os.path.join('Doc' if legacy else (ps.get('doc') or 'Doc'), 'spec')
    return os.path.normpath(rel if os.path.isabs(rel) else os.path.join(project, rel))


def collect_sources(args, project):
    """인자(파일·폴더) → 원천 파일 목록. 인자가 없으면 project.json paths.spec"""
    if not args:
        spec_dir = spec_dir_of(project)
        args = [spec_dir if os.path.isabs(spec_dir) else os.path.join(project, spec_dir)]
    files, skipped = [], []
    for a in args:
        if os.path.isdir(a):
            for dp, dn, fn in os.walk(a):
                dn.sort()
                for n in sorted(fn):
                    p = os.path.join(dp, n)
                    if n.startswith('~$'):
                        skipped.append(p)  # Excel 잠금 파일
                    elif os.path.splitext(n)[1].lower() in SRC_EXT:
                        files.append(p)
                    else:
                        skipped.append(p)
        elif os.path.isfile(a):
            if os.path.splitext(a)[1].lower() in SRC_EXT:
                files.append(a)
            else:
                skipped.append(a)
        else:
            raise SystemExit('원천 경로 없음: ' + a)
    return files, skipped


def read_source(path, project):
    rel = os.path.relpath(os.path.abspath(path), os.path.abspath(project)).replace('\\', '/')
    kind = SRC_EXT[os.path.splitext(path)[1].lower()]
    if kind == 'xlsx':
        return core.read_xlsx(path, rel=rel)
    return spec_md.read_md(path, rel=rel)


def read_csv(path):
    if not os.path.isfile(path):
        return []
    with open(path, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def write_csv(path, columns, rows):
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=columns, extrasaction='ignore', lineterminator='\r\n')
        w.writeheader()
        for r in rows:
            w.writerow({c: r.get(c, '') for c in columns})


def key_of(row, key_cols):
    return tuple(str(row.get(k, '')).strip() for k in key_cols)


def body_of(row, columns):
    return tuple(str(row.get(c, '')).strip() for c in columns if c not in COMMON)


def build(project, src_args, out_dir=None):
    sp = load_specpack()
    out_dir = out_dir or ledger_dir_of(project)  # --out 없으면 paths.specLedger, 없으면 <doc>/spec(개선안 20261213105925_SELF)
    files, skipped = collect_sources(src_args, project)
    if not files:
        raise SystemExit('원천 파일 0개(xlsx, md). 건너뜀 %d개' % len(skipped))

    inter = []
    for p in files:
        inter += read_source(p, project)

    # 앞 판(확정 상태 유지 판단, 원천 없는 행 보존)
    prev = {f: read_csv(os.path.join(out_dir, f)) for f in LEDGER_FILES}

    ledger = {f: [] for f in LEDGER_FILES}
    sources, unmapped, unresolved, same_dups = [], [], [], []
    # 키 → 앞 행들(원천 파일, source_id, 공통 열 밖 값). 키 중복 때 다른 파일의 같은 값이면 행을 더하지 않음
    seen = {f: {} for f in LEDGER_FILES}
    n = 0
    for x in inter:
        t = x['target']
        if not t:
            unmapped.append({'file': x['file'], 'page': x['page'], 'section': x['section'], 'row': x['row'],
                             'raw': x['raw'], 'reason': x['reason'],
                             'screen_id': (x['values'] or {}).get('screen_id', '')})
            continue
        cols = sp[t]['columns']
        row = {c: x['values'].get(c, '') for c in cols if c not in COMMON}
        row['row_status'] = x['row_status']
        row['raw'] = x['raw']
        reason = x['reason']
        k = key_of(row, sp[t]['key'])
        body = body_of(row, cols)
        prev_rows = seen[t].get(k, [])
        same = next((p for p in prev_rows if p['body'] == body and p['file'] != x['file']), None)
        if same:
            same_dups.append({'ledger': t, 'key': dict(zip(sp[t]['key'], k)),
                              'kept_source_id': same['sid'], 'kept_file': same['file'],
                              'file': x['file'], 'page': x['page'],
                              'section': x['section'] or ('행 %s' % x['row'] if x['row'] else ''),
                              'raw': x['raw']})
            continue
        n += 1
        sid = 'S%05d' % n
        row['source_id'] = sid
        if prev_rows:
            row['row_status'] = '미해결'
            reason = (reason + '; ' if reason else '') + '키 중복(%s)' % ','.join(k)
        seen[t].setdefault(k, []).append({'body': body, 'file': x['file'], 'sid': sid})
        ledger[t].append(row)
        sources.append({'source_id': sid, 'file': x['file'], 'page': x['page'],
                        'section': x['section'] or ('행 %s' % x['row'] if x['row'] else ''),
                        'doc_kind': x['doc_kind'], 'sha256': x['sha256']})
        if row['row_status'] == '미해결':
            unresolved.append({'ledger': t, 'source_id': sid, 'key': dict(zip(sp[t]['key'], k)),
                               'reason': reason, 'raw': x['raw'],
                               'missing': x['missing'], 'bad_values': x['bad_values']})

    # 확정 유지
    kept, reset, dropped, manual = [], [], [], []
    for t in LEDGER_FILES:
        cols, kc = sp[t]['columns'], sp[t]['key']
        prev_conf = {}
        for r in prev[t]:
            if not str(r.get('source_id', '')).strip():
                manual.append((t, r))
            elif r.get('row_status') == '확정':
                prev_conf[key_of(r, kc)] = r
        new_keys = set()
        for r in ledger[t]:
            k = key_of(r, kc)
            new_keys.add(k)
            p = prev_conf.get(k)
            if not p or r['row_status'] == '미해결':
                if p:
                    reset.append({'ledger': t, 'key': dict(zip(kc, k)), 'why': '새 판 미해결'})
                continue
            if body_of(p, cols) == body_of(r, cols):
                r['row_status'] = '확정'
                kept.append({'ledger': t, 'key': dict(zip(kc, k))})
            else:
                diff = [c for c in cols if c not in COMMON and str(p.get(c, '')).strip() != str(r.get(c, '')).strip()]
                reset.append({'ledger': t, 'key': dict(zip(kc, k)), 'why': '원천 값 바뀜: ' + ','.join(diff)})
        for k, p in prev_conf.items():
            if k not in new_keys:
                dropped.append({'ledger': t, 'key': dict(zip(kc, k)), 'raw': p.get('raw', '')})
    for t, r in manual:
        ledger[t].append(r)

    os.makedirs(out_dir, exist_ok=True)
    for t in LEDGER_FILES:
        write_csv(os.path.join(out_dir, t), sp[t]['columns'], ledger[t])
    write_csv(os.path.join(out_dir, SOURCES), sp[SOURCES]['columns'], sources)

    counts = {}
    for t in LEDGER_FILES:
        c = {}
        for r in ledger[t]:
            c[r.get('row_status', '')] = c.get(r.get('row_status', ''), 0) + 1
        counts[t] = c
    summary = {
        'written_at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'generator': 'tools/packs/spec/doc-spec/gen/spec_build.py',
        'specpack': 'tools/packs/specpack_v1.json',
        'judge_use': ['확정'],
        'note': '초안, 미해결 행은 판정 기준으로 쓰지 않음. 확정은 사람이 row_status 를 바꿔 정함',
        'source_files': [{'file': os.path.relpath(os.path.abspath(p), os.path.abspath(project)).replace('\\', '/'),
                          'sha256': core.file_sha256(p)} for p in files],
        'skipped_files': [os.path.relpath(os.path.abspath(p), os.path.abspath(project)).replace('\\', '/') for p in skipped],
        'counts': counts,
        'ledger_rows': sum(len(ledger[t]) for t in LEDGER_FILES),
        'sources_rows': len(sources),
        'manual_rows_kept': len(manual),
        'unresolved_count': sum(c.get('미해결', 0) for c in counts.values()),
        'unresolved': unresolved,
        'unmapped_count': len(unmapped),
        'unmapped': unmapped,
        'same_value_dup_count': len(same_dups),
        'same_value_dup_sources': same_dups,
        'confirmed_kept': kept,
        'confirmed_reset': reset,
        'confirmed_dropped': dropped,
    }
    with open(os.path.join(out_dir, SUMMARY), 'w', encoding='utf-8') as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    return out_dir, summary


def print_summary(out_dir, s):
    print('요구 원장 → %s' % out_dir)
    print('  원천 %d개, 건너뜀 %d개' % (len(s['source_files']), len(s['skipped_files'])))
    for t in LEDGER_FILES:
        c = s['counts'][t]
        print('  %-18s %d행 (%s)' % (t, sum(c.values()), ', '.join('%s %d' % kv for kv in sorted(c.items())) or '-'))
    print('  sources.csv        %d행' % s['sources_rows'])
    print('  미해결 %d건, 열로 표현 못 한 문장 %d건, 원천 없는 행 유지 %d건, 다른 파일 같은 값 중복 %d건' % (
        s['unresolved_count'], s['unmapped_count'], s['manual_rows_kept'], s.get('same_value_dup_count', 0)))
    print('  확정 유지 %d, 초안으로 되돌림 %d, 원천에서 사라짐 %d' % (
        len(s['confirmed_kept']), len(s['confirmed_reset']), len(s['confirmed_dropped'])))


# ---------- 자기 시험 ----------
# 표본 = spec_xlsx.SAMPLE(3화면 + DB 설계). 사람이 센 기대값(spec_xlsx.EXPECTED 에서 대상 있는 칸)
#  7종 합 26행(화면 3, 컨트롤 7, 그리드 7, 동작 4, 검증 1, 규칙 1, 테이블 3)
#  미해결 2(SCR003 권한 그룹 없음, SCR002 동작 '승인요청'), 열로 표현 못 한 문장 3
EXP_ROWS = {'screens.csv': 3, 'controls.csv': 7, 'grid_columns.csv': 7, 'actions.csv': 4,
            'validations.csv': 1, 'data.csv': 3, 'rules.csv': 1}
EXP_UNRESOLVED = 2
EXP_UNMAPPED = 3


def _check_out(out_dir, s, sp, label):
    res = []
    names = LEDGER_FILES + [SOURCES]
    lack = [f for f in names if not os.path.isfile(os.path.join(out_dir, f))]
    res.append(('%s 파일 8종' % label, not lack, '없음 %d %s' % (len(lack), ','.join(lack))))
    bad_head, no_bom = [], []
    for f in names:
        p = os.path.join(out_dir, f)
        if not os.path.isfile(p):
            continue
        with open(p, 'rb') as fb:
            if not fb.read(3) == b'\xef\xbb\xbf':
                no_bom.append(f)
        with open(p, encoding='utf-8-sig', newline='') as fh:
            head = next(csv.reader(fh), [])
        if head != sp[f]['columns']:
            bad_head.append(f)
    res.append(('%s 머리글 = specpack 열, UTF-8 BOM' % label, not bad_head and not no_bom,
                '머리글 어긋남 %s · BOM 없음 %s' % (bad_head or 0, no_bom or 0)))
    rows = {f: read_csv(os.path.join(out_dir, f)) for f in names}
    got = {f: len(rows[f]) for f in LEDGER_FILES}
    total = sum(got.values())
    res.append(('%s 7종 행 수' % label, got == EXP_ROWS, json.dumps(got, ensure_ascii=False)))
    res.append(('%s sources.csv 행 수 = 7종 합' % label, len(rows[SOURCES]) == total,
                'sources %d · 7종 합 %d' % (len(rows[SOURCES]), total)))
    sids = [r['source_id'] for r in rows[SOURCES]]
    refs = [r['source_id'] for f in LEDGER_FILES for r in rows[f]]
    res.append(('%s source_id 1:1 참조' % label, len(set(sids)) == len(sids) and sorted(sids) == sorted(refs),
                '원천 %d · 참조 %d · 고유 %d' % (len(sids), len(refs), len(set(sids)))))
    unres = sum(1 for f in LEDGER_FILES for r in rows[f] if r['row_status'] == '미해결')
    res.append(('%s 미해결 %d' % (label, EXP_UNRESOLVED), unres == EXP_UNRESOLVED == s['unresolved_count'],
                'CSV %d · 요약 %d' % (unres, s['unresolved_count'])))
    res.append(('%s 표현 못 한 문장 %d(요약에 원문·위치)' % (label, EXP_UNMAPPED),
                s['unmapped_count'] == EXP_UNMAPPED and all(u['raw'] and u['file'] and u['row'] for u in s['unmapped']),
                '요약 %d' % s['unmapped_count']))
    conf = sum(1 for f in LEDGER_FILES for r in rows[f] if r['row_status'] == '확정')
    st_bad = [r['row_status'] for f in LEDGER_FILES for r in rows[f] if r['row_status'] not in ('초안', '미해결', '확정')]
    res.append(('%s 생성 행 상태 초안·미해결만(확정 0)' % label, conf == 0 and not st_bad, '확정 %d · 그 밖 %d' % (conf, len(st_bad))))
    no_loc = [r for r in rows[SOURCES] if not (r['file'] and r['section'] and r['doc_kind'] and r['sha256'])]
    res.append(('%s sources 위치·종류·해시 채움' % label, not no_loc, '빈 칸 행 %d' % len(no_loc)))
    unres_raw = [r for f in LEDGER_FILES for r in rows[f] if r['row_status'] == '미해결' and not r['raw']]
    res.append(('%s 미해결 행 raw 채움' % label, not unres_raw, '빈 raw %d' % len(unres_raw)))
    return res, rows


def selftest():
    sp = load_specpack()
    tmp = tempfile.mkdtemp(prefix='spec_build_')
    res = []
    # 1 Excel 표본
    px = os.path.join(tmp, 'px')
    os.makedirs(os.path.join(px, 'spec_src'))
    core.write_sample_xlsx(os.path.join(px, 'spec_src', 'sample_spec.xlsx'))
    with open(os.path.join(px, 'project.json'), 'w', encoding='utf-8') as f:
        json.dump({'kind': 'greenfield', 'paths': {'spec': 'spec_src'}}, f)
    out, s = build(px, [])
    r1, rows = _check_out(out, s, sp, 'xlsx')
    res += r1
    # 2 Markdown 표본(같은 표본 → 같은 기대값)
    pm = os.path.join(tmp, 'pm')
    os.makedirs(pm)
    spec_md.write_sample_md(os.path.join(pm, 'sample_spec.md'))
    outm, sm = build(pm, [os.path.join(pm, 'sample_spec.md')])
    r2, _ = _check_out(outm, sm, sp, 'md')
    res += r2
    # 3 확정 상태 유지: 행 2개 확정 + 원천 없는 행 1개 넣고 다시 만듦 → 유지 1, 값 바뀜 1, 원천 없는 행 유지
    scr = rows['screens.csv']
    for r in scr:
        if r['screen_id'] in ('SCR001', 'SCR002'):
            r['row_status'] = '확정'
    scr_changed = [r for r in scr if r['screen_id'] == 'SCR002'][0]
    scr_changed['name'] = '사람이 고친 이름'  # 원천과 달라짐 → 다시 만들면 초안
    scr.append({'screen_id': 'SCR900', 'name': 'AI 초안 화면', 'kind': 'greenfield', 'menu_path': '계획 > 추가',
                'auth_groups': 'ADMIN', 'row_status': '초안', 'source_id': '', 'raw': ''})
    write_csv(os.path.join(out, 'screens.csv'), sp['screens.csv']['columns'], scr)
    out2, s2 = build(px, [])
    scr2 = {r['screen_id']: r for r in read_csv(os.path.join(out2, 'screens.csv'))}
    ok3 = (scr2.get('SCR001', {}).get('row_status') == '확정' and scr2.get('SCR002', {}).get('row_status') == '초안'
           and 'SCR900' in scr2 and len(s2['confirmed_kept']) == 1 and len(s2['confirmed_reset']) == 1
           and s2['manual_rows_kept'] == 1)
    res.append(('다시 만들 때 확정 유지·값 바뀜 초안·원천 없는 행 유지', ok3,
                'SCR001 %s · SCR002 %s · SCR900 %s · 유지 %d 되돌림 %d 원천 없는 행 %d' % (
                    scr2.get('SCR001', {}).get('row_status'), scr2.get('SCR002', {}).get('row_status'),
                    'O' if 'SCR900' in scr2 else 'X', len(s2['confirmed_kept']), len(s2['confirmed_reset']),
                    s2['manual_rows_kept'])))
    src2 = read_csv(os.path.join(out2, SOURCES))
    led2 = sum(1 for f in LEDGER_FILES for r in read_csv(os.path.join(out2, f)) if r['source_id'])
    res.append(('다시 만든 판 sources.csv = 원천 있는 행 합', len(src2) == led2, 'sources %d · 원천 있는 행 %d' % (len(src2), led2)))
    # 4 vibe/project.json(프로젝트 생성이 쓰는 자리)의 paths.spec 를 폴더 바로 아래 project.json 보다 먼저 읽음
    pv = os.path.join(tmp, 'pv')
    os.makedirs(os.path.join(pv, 'vibe'))
    os.makedirs(os.path.join(pv, 'Doc', 'spec_src'))
    spec_md.write_sample_md(os.path.join(pv, 'Doc', 'spec_src', 'sample_spec.md'))
    for rel, d in (('vibe/project.json', 'Doc/spec_src'), ('project.json', 'no_such_dir')):
        with open(os.path.join(pv, rel), 'w', encoding='utf-8') as f:
            json.dump({'kind': 'greenfield', 'paths': {'spec': d}}, f)
    try:
        src4 = [x['file'] for x in build(pv, [])[1]['source_files']]
    except SystemExit as e:
        src4 = [str(e)]
    res.append(('vibe/project.json paths.spec 먼저 읽음', src4 == ['Doc/spec_src/sample_spec.md'], ','.join(src4)))
    # 5 같은 표본 xlsx + md 함께 읽음 → 다른 파일 같은 값은 행을 더하지 않음(7종 행 수, 미해결 그대로)
    pb = os.path.join(tmp, 'pb')
    os.makedirs(pb)
    core.write_sample_xlsx(os.path.join(pb, 'sample_spec.xlsx'))
    spec_md.write_sample_md(os.path.join(pb, 'sample_spec.md'))
    outb, sb = build(pb, [os.path.join(pb, 'sample_spec.xlsx'), os.path.join(pb, 'sample_spec.md')],
                     os.path.join(pb, 'out'))
    gotb = {f: len(read_csv(os.path.join(outb, f))) for f in LEDGER_FILES}
    srcb = len(read_csv(os.path.join(outb, SOURCES)))
    exp_dup = sum(EXP_ROWS.values())
    ok5 = (gotb == EXP_ROWS and sb['unresolved_count'] == EXP_UNRESOLVED and sb['same_value_dup_count'] == exp_dup
           and srcb == sum(gotb.values())
           and all(d['kept_file'] != d['file'] and d['kept_source_id'] for d in sb['same_value_dup_sources']))
    res.append(('xlsx + md 같은 값 중복 = 행 안 더함, 요약에 원천 %d' % exp_dup, ok5,
                '%s · 미해결 %d · 같은 값 중복 %d · sources %d' % (
                    json.dumps(gotb, ensure_ascii=False), sb['unresolved_count'], sb['same_value_dup_count'], srcb)))
    # 6 다른 파일인데 값이 다르면 종전대로 미해결(화면명 1개 바꾼 md)
    pd_ = os.path.join(tmp, 'pd')
    os.makedirs(pd_)
    core.write_sample_xlsx(os.path.join(pd_, 'sample_spec.xlsx'))
    pmd = os.path.join(pd_, 'sample_spec.md')
    spec_md.write_sample_md(pmd)
    with open(pmd, encoding='utf-8') as f:
        txt = f.read()
    with open(pmd, 'w', encoding='utf-8') as f:
        f.write(txt.replace('- 화면명: 생산계획 조회\n', '- 화면명: 생산계획 조회 변경\n', 1))
    outd, sd = build(pd_, [os.path.join(pd_, 'sample_spec.xlsx'), pmd], os.path.join(pd_, 'out'))
    scrd = [r for r in read_csv(os.path.join(outd, 'screens.csv')) if r['screen_id'] == 'SCR001']
    ok6 = (len(scrd) == 2 and [r['row_status'] for r in scrd].count('미해결') == 1
           and sd['unresolved_count'] == EXP_UNRESOLVED + 1 and sd['same_value_dup_count'] == exp_dup - 1)
    res.append(('다른 파일 다른 값 = 키 중복 미해결 유지', ok6,
                'SCR001 %d행(%s) · 미해결 %d · 같은 값 중복 %d' % (
                    len(scrd), ','.join(r['row_status'] for r in scrd), sd['unresolved_count'], sd['same_value_dup_count'])))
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
        print('결과 %d/%d 통과 (spec_build, 표본 %s)' % (len(res) - fail, len(res), tmp))
        return 1 if fail else 0
    if '--project' not in argv:
        print(__doc__)
        return 2
    i = argv.index('--project')
    if i + 1 >= len(argv):
        print('--project 값 없음')
        return 2
    project = argv[i + 1]
    out_dir = None
    rest = argv[:i] + argv[i + 2:]
    if '--out' in rest:
        j = rest.index('--out')
        out_dir = rest[j + 1] if j + 1 < len(rest) else None
        rest = rest[:j] + rest[j + 2:]
    out_dir, s = build(project, [a for a in rest if not a.startswith('--')], out_dir)
    print_summary(out_dir, s)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
