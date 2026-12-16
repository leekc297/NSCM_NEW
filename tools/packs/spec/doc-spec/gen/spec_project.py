#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""요구 원장(<프로젝트>/Doc/spec/*.csv) → Fact Pack 모양 투영(<프로젝트>/Doc/spec/screens/<화면ID>/).

2026-12-05 VMO 20261205161946_SELF. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.8.1절 194줄
'원장, 판정, 문서, CheckList 는 기대값 원천만 바꿔 같은 코드'. ledger.py(tools/Harness/verify) 가
Doc/asisfacts/screens/<ID>/actions.csv, grid_columns_asis.csv, files.csv 를 읽는 것처럼
신규 프로젝트는 같은 파일 이름과 열을 Doc/spec/screens/<ID>/ 에서 읽게 함.
열 대응 = Doc/vm_multi_project/p11/specpack_factpack_map.csv, 열 정의 = Doc/vm_multi_project/p0/factpack_v1.json.

  python -u tools/packs/spec/doc-spec/gen/spec_project.py --project <프로젝트 폴더> [--spec <요구 원장 폴더>] [--out <출력 폴더>]
  python -u tools/packs/spec/doc-spec/gen/spec_project.py --project <프로젝트 폴더> --test-confirm   (시험용 자동 확정)
  python -u tools/packs/spec/doc-spec/gen/spec_project.py --selftest

규칙
  - 확정 행만 씀. 초안, 미해결 행은 넣지 않고 _projection.json 에 화면·원장 파일별 건수만 남김
  - --test-confirm = 시험용 자동 확정. 초안도 확정처럼 씀(미해결은 그대로 뺌). _projection.json test_confirm=true,
    화면 폴더마다 _TEST_CONFIRM 표지 파일. 판정 기준으로 쓰지 않음
  - screens.csv kind=conversion 화면은 Fact Pack(Doc/asisfacts) 기준이라 투영하지 않고 건수만 남김(3.8.4절)
  - 앞 판이 쓴 파일(_projection.json written)만 지우고 다시 씀. 그 밖 파일은 건드리지 않음
투영 파일(요구 원장 → Fact Pack 파일, 열)
  actions.csv            actions       target, event → method, seq → stmt_no, kind, endpoint, guard, meaning, raw, 원천 file·section → file·line
  events.csv             actions       (target, event) 고유 1행
  controls.csv           controls      name, type, parent, 원천 file·section → file·line
  props.csv              controls      label → prop=Text, seq → prop=TabIndex, default_value → prop=DefaultValue, required_flag → prop=Required
  combo_src.csv          controls      combo_source 있는 행. combo_source → sp
  grid_columns_asis.csv  grid_columns  sheet, column, label, cell_type, width, visible, halign, decimals, max_length. source=SPEC, ref=원천 위치
  grid_rule.csv          grid_columns  sheet, sort, column, label, cell_type, width, visible. program_id=화면ID
  edit_expect.csv        grid_columns  editable → new_row, existing_row(조건이면 ambiguous=Y)
  cell_prereq.csv        validations   target, scope, cond_kind, msg, cond, ref
  cell_rules.csv         validations   min 또는 max 있는 행. target → column
  lock_rules.csv         rules         rule_kind=잠금. target → control, columns, cond, effect → locked
  color_rules.csv        rules         rule_kind=색. columns, cond, effect → color_edit
  sort_rules.csv         rules         rule_kind=정렬. columns → keys, cond → guard, effect → note
  append_tables.csv      data          screen_id 목록에 그 화면이 있는 (화면, 테이블) 고유 1행. pk 열 → key_var
  files.csv              sources       그 화면 투영 행이 참조한 원천 파일 고유 1행. variant=current, sha256
  ../_index.csv          화면마다 1행(screen_id, files, current_files, legacy_files, endpoints, unresolved, controls, events)
"""
import csv
import datetime
import json
import os
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
sys.dont_write_bytecode = True  # gen 폴더에 __pycache__ 를 남기지 않음

ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
FACTPACK = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p0', 'factpack_v1.json')
LEDGER_FILES = ['screens.csv', 'controls.csv', 'grid_columns.csv', 'actions.csv',
                'validations.csv', 'data.csv', 'rules.csv']
SOURCES = 'sources.csv'
SUMMARY = '_projection.json'
TEST_MARK = '_TEST_CONFIRM'
CONFIRMED = '확정'
DRAFT = '초안'
UNRESOLVED = '미해결'

# factpack_v1.json 에서 읽을 화면 범위 파일. 머리글은 factpack 정의를 그대로 씀
SCREEN_FILES = ['actions.csv', 'events.csv', 'controls.csv', 'props.csv', 'combo_src.csv',
                'grid_columns_asis.csv', 'grid_rule.csv', 'edit_expect.csv', 'cell_prereq.csv',
                'cell_rules.csv', 'lock_rules.csv', 'color_rules.csv', 'sort_rules.csv',
                'append_tables.csv', 'files.csv']
INDEX = '_index.csv'
# grid_rule.csv 의 Division 열(확장_SCM메타)은 NSCM 메타 전용이라 신규 프로젝트 투영에서 씀 대상 아님
GRID_RULE_COMMON = ['table', 'program_id', 'sheet', 'sort', 'column', 'label', 'cell_type', 'width',
                    'division_id(raw)', 'visible', 'valid', 'default', 'user_selectable']


def load_factpack_headers(path=FACTPACK):
    with open(path, encoding='utf-8-sig') as f:
        fp = json.load(f)
    heads = {}
    for k in fp['kinds']:
        if k.get('scope') == 'screen' and k['kind'] in SCREEN_FILES:
            heads[k['kind']] = list(k['header'])
        elif k.get('scope') == 'screens_index' and k['kind'] == INDEX:
            heads[INDEX] = list(k['header'])
    missing = [f for f in SCREEN_FILES + [INDEX] if f not in heads]
    if missing:
        raise SystemExit('factpack_v1.json 에 화면 범위 파일 정의 없음: ' + ','.join(missing))
    heads['grid_rule.csv'] = [c for c in heads['grid_rule.csv'] if c in GRID_RULE_COMMON]
    return heads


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


def g(row, col):
    return str(row.get(col, '') or '').strip()


def split_ids(v):
    return [x.strip() for x in str(v or '').replace(',', ';').split(';') if x.strip()]


def project(project_dir, spec_dir=None, out_dir=None, test_confirm=False):
    if not spec_dir:  # --spec 없으면 paths.specLedger, 없으면 <doc>/spec(개선안 20261213105925_SELF, spec_build 와 같은 식)
        import spec_build  # noqa: E402  같은 gen 폴더
        spec_dir = spec_build.ledger_dir_of(project_dir)
    out_dir = out_dir or os.path.join(spec_dir, 'screens')
    heads = load_factpack_headers()
    led = {f: read_csv(os.path.join(spec_dir, f)) for f in LEDGER_FILES}
    if not any(led.values()):
        raise SystemExit('요구 원장 행 0개: ' + spec_dir)
    src = {g(r, 'source_id'): r for r in read_csv(os.path.join(spec_dir, SOURCES)) if g(r, 'source_id')}

    use = {CONFIRMED, DRAFT} if test_confirm else {CONFIRMED}
    conversion = {g(r, 'screen_id') for r in led['screens.csv'] if g(r, 'kind') == 'conversion'}

    # 상태별 건수(원장 파일 × 상태) · 화면별 확정 전 건수
    counts, pending, conv_skip = {}, {}, {}
    taken = {f: [] for f in LEDGER_FILES}
    for f in LEDGER_FILES:
        c = {}
        for r in led[f]:
            st = g(r, 'row_status')
            c[st] = c.get(st, 0) + 1
            sids = split_ids(r.get('screen_id')) if f == 'data.csv' else [g(r, 'screen_id')]
            if st not in use:
                for s in sids or ['']:
                    pending.setdefault(s, {}).setdefault(f, {})
                    pending[s][f][st] = pending[s][f].get(st, 0) + 1
                continue
            if f != 'data.csv' and sids[0] in conversion:
                conv_skip[sids[0]] = conv_skip.get(sids[0], 0) + 1
                continue
            taken[f].append(r)
        counts[f] = c

    def loc(r):
        s = src.get(g(r, 'source_id'), {})
        return g(s, 'file'), g(s, 'section') or g(s, 'page'), g(s, 'sha256')

    def ref(r):
        fl, sec, _ = loc(r)
        return (fl + (':' + sec if sec else '')) if fl else ('원천 없음 source_id=' + g(r, 'source_id') if g(r, 'source_id') else '원천 없음')

    out = {}  # screen_id → {fact file → rows}
    used_src = {}  # screen_id → {file: sha256}

    def put(sid, fname, row, r=None):
        out.setdefault(sid, {fn: [] for fn in SCREEN_FILES})[fname].append(row)
        if r is not None:
            fl, _, sha = loc(r)
            if fl:
                used_src.setdefault(sid, {})[fl] = sha

    for r in taken['screens.csv']:
        out.setdefault(g(r, 'screen_id'), {fn: [] for fn in SCREEN_FILES})
        fl, _, sha = loc(r)
        if fl:
            used_src.setdefault(g(r, 'screen_id'), {})[fl] = sha

    for r in taken['actions.csv']:
        sid = g(r, 'screen_id')
        fl, sec, _ = loc(r)
        put(sid, 'actions.csv', {'screen_id': sid, 'class': sid, 'method': g(r, 'event'), 'file': fl, 'line': sec,
                                 'stmt_no': g(r, 'seq'), 'kind': g(r, 'kind'), 'target': g(r, 'target'), 'value': '',
                                 'endpoint': g(r, 'endpoint'), 'guard': g(r, 'guard'), 'meaning': g(r, 'meaning'),
                                 'raw': g(r, 'raw')}, r)
    for sid, d in out.items():  # events.csv = (target, event) 고유
        seen = set()
        for a in d['actions.csv']:
            k = (a['target'], a['method'])
            if k in seen:
                continue
            seen.add(k)
            d['events.csv'].append({'variant': 'current', 'file': a['file'], 'class': sid, 'member': a['method'],
                                    'line': a['line'], 'target': a['target'], 'event': a['method'],
                                    'handler': '', 'op': ''})

    for r in taken['controls.csv']:
        sid = g(r, 'screen_id')
        fl, sec, _ = loc(r)
        base = {'variant': 'current', 'file': fl, 'class': sid, 'line': sec}
        put(sid, 'controls.csv', dict(base, name=g(r, 'name'), type=g(r, 'type'), parent=g(r, 'parent')), r)
        for prop, col in (('Text', 'label'), ('TabIndex', 'seq'), ('DefaultValue', 'default_value'), ('Required', 'required_flag')):
            if g(r, col):
                put(sid, 'props.csv', dict(base, member='', target=g(r, 'name'), prop=prop, value=g(r, col)))
        if g(r, 'combo_source'):
            put(sid, 'combo_src.csv', {'target_kind': 'control', 'target': g(r, 'name'), 'label': g(r, 'label'),
                                       'method': '', 'var': '', 'filters': '', 'wrapper': '', 'sp': g(r, 'combo_source'),
                                       'code': '', 'args': '', 'unresolved': '', 'ref': ref(r), 'added_rows': ''})

    for r in taken['grid_columns.csv']:
        sid = g(r, 'screen_id')
        put(sid, 'grid_columns_asis.csv', {'sheet': g(r, 'sheet'), 'column': g(r, 'column'), 'source': 'SPEC', 'class': sid,
                                           'ref': ref(r), 'label': g(r, 'label'), 'cell_type': g(r, 'cell_type'),
                                           'width': g(r, 'width'), 'visible': g(r, 'visible'), 'halign': g(r, 'halign'),
                                           'decimals': g(r, 'decimals'), 'max_length': g(r, 'max_length')}, r)
        put(sid, 'grid_rule.csv', {'table': '', 'program_id': sid, 'sheet': g(r, 'sheet'), 'sort': g(r, 'sort'),
                                   'column': g(r, 'column'), 'label': g(r, 'label'), 'cell_type': g(r, 'cell_type'),
                                   'width': g(r, 'width'), 'visible': g(r, 'visible')})
        ed = g(r, 'editable')
        if ed:
            cond = ed == '조건'
            put(sid, 'edit_expect.csv', {'column': g(r, 'column'), 'asis_visible': g(r, 'visible'),
                                         'new_row': '' if cond else ed, 'existing_row': '' if cond else ed,
                                         'new_row_cond': 'rules.csv 잠금' if cond else '',
                                         'existing_cond': 'rules.csv 잠금' if cond else '',
                                         'ambiguous': 'Y' if cond else '', 'ref': ref(r), 'control': '',
                                         'sheet': g(r, 'sheet')})

    for r in taken['validations.csv']:
        sid = g(r, 'screen_id')
        put(sid, 'cell_prereq.csv', {'target': g(r, 'target'), 'except': '', 'prereq': '', 'scope': g(r, 'scope'),
                                     'cond_kind': g(r, 'cond_kind'), 'msg': g(r, 'msg'), 'cond': g(r, 'cond'),
                                     'ref': ref(r)}, r)
        if g(r, 'min') or g(r, 'max'):
            put(sid, 'cell_rules.csv', {'sheet': '', 'column': g(r, 'target'), 'min': g(r, 'min'), 'max': g(r, 'max'),
                                        'source': 'SPEC', 'ref': ref(r)})

    for r in taken['rules.csv']:
        sid, kind = g(r, 'screen_id'), g(r, 'rule_kind')
        fl, sec, _ = loc(r)
        if kind == '잠금':
            put(sid, 'lock_rules.csv', {'method': '', 'line': sec, 'api': '', 'scope': '', 'locked': g(r, 'effect'),
                                        'lock_expr': '', 'columns': g(r, 'columns'), 'expand': '', 'cond': g(r, 'cond'),
                                        'guard': '', 'control': g(r, 'target'), 'raw': g(r, 'raw'), 'file': fl,
                                        'variant': 'current'}, r)
        elif kind == '색':
            put(sid, 'color_rules.csv', {'method': '', 'line': sec, 'api': '', 'columns': g(r, 'columns'), 'expand': '',
                                         'color_edit': g(r, 'effect'), 'color_view': '', 'cond': g(r, 'cond'),
                                         'ref': ref(r), 'raw': g(r, 'raw')}, r)
        elif kind == '정렬':
            put(sid, 'sort_rules.csv', {'screen_id': sid, 'kind': kind, 'sp': '', 'file': fl, 'line': sec,
                                        'guard': g(r, 'cond'), 'keys': g(r, 'columns'), 'raw': g(r, 'raw'),
                                        'depth': '', 'note': g(r, 'effect')}, r)
        # 계산, 권한, 기타 = 대응 Fact Pack 파일 없음(map 일치 칸 '요구 원장 전용') → no_target 건수

    tbl = {}
    for r in taken['data.csv']:
        for sid in split_ids(r.get('screen_id')):
            if sid in conversion:
                conv_skip[sid] = conv_skip.get(sid, 0) + 1
                continue
            t = tbl.setdefault((sid, g(r, 'table')), {'pk': [], 'r': r})
            if g(r, 'pk'):
                t['pk'].append((g(r, 'pk'), g(r, 'column')))
    for (sid, table), t in sorted(tbl.items()):
        fl, sec, _ = loc(t['r'])
        put(sid, 'append_tables.csv', {'root': '', 'table': table, 'sp': '', 'line': sec,
                                       'key_var': ';'.join(c for _, c in sorted(t['pk'], key=lambda x: (len(x[0]), x[0]))),
                                       'key_src': 'data.csv pk'}, t['r'])

    for sid, files in used_src.items():
        out.setdefault(sid, {fn: [] for fn in SCREEN_FILES})
        for fl in sorted(files):
            out[sid]['files.csv'].append({'variant': 'current', 'file': fl, 'project': '', 'lines': '', 'encoding': '',
                                          'sha256': files[fl], 'parse_errors': '', 'sln_registered': ''})
    out.pop('', None)

    # 앞 판이 쓴 파일만 지움
    prev = {}
    sp = os.path.join(out_dir, SUMMARY)
    if os.path.isfile(sp):
        try:
            with open(sp, encoding='utf-8') as f:
                prev = json.load(f)
        except Exception:
            prev = {}
    for rel in prev.get('written', []):
        p = os.path.join(out_dir, rel)
        if os.path.isfile(p):
            os.remove(p)
    for d in sorted({os.path.dirname(r) for r in prev.get('written', []) if os.path.dirname(r)}):
        p = os.path.join(out_dir, d)
        if os.path.isdir(p) and not os.listdir(p):
            os.rmdir(p)

    os.makedirs(out_dir, exist_ok=True)
    written, per_screen = [], {}
    for sid in sorted(out):
        sd = os.path.join(out_dir, sid)
        os.makedirs(sd, exist_ok=True)
        for fn in SCREEN_FILES:
            write_csv(os.path.join(sd, fn), heads[fn], out[sid][fn])
            written.append(sid + '/' + fn)
        if test_confirm:
            with open(os.path.join(sd, TEST_MARK), 'w', encoding='utf-8') as f:
                f.write('시험용 자동 확정 투영. 판정 기준으로 쓰지 않음\n')
            written.append(sid + '/' + TEST_MARK)
        per_screen[sid] = {fn: len(out[sid][fn]) for fn in SCREEN_FILES}
    idx_rows = []
    for sid in sorted(out):
        d = out[sid]
        unres = sum(v.get(UNRESOLVED, 0) for v in pending.get(sid, {}).values())
        idx_rows.append({'screen_id': sid, 'files': len(d['files.csv']), 'current_files': len(d['files.csv']),
                         'legacy_files': 0, 'endpoints': len({a['endpoint'] for a in d['actions.csv'] if a['endpoint']}),
                         'unresolved': unres, 'controls': len(d['controls.csv']), 'events': len(d['events.csv'])})
    write_csv(os.path.join(out_dir, INDEX), heads[INDEX], idx_rows)
    written.append(INDEX)

    no_target = {}
    for r in taken['rules.csv']:
        k = g(r, 'rule_kind')
        if k not in ('잠금', '색', '정렬') and g(r, 'screen_id') not in conversion:
            no_target[k] = no_target.get(k, 0) + 1

    summary = {
        'written_at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'generator': 'tools/packs/spec/doc-spec/gen/spec_project.py',
        'spec_dir': spec_dir.replace('\\', '/'),
        'factpack': 'Doc/vm_multi_project/p0/factpack_v1.json',
        'map': 'Doc/vm_multi_project/p11/specpack_factpack_map.csv',
        'test_confirm': bool(test_confirm),
        'used_status': sorted(use),
        'note': ('시험용 자동 확정 투영(초안 포함). 판정 기준으로 쓰지 않음' if test_confirm
                 else '확정 행만 투영. 초안, 미해결은 건수만'),
        'ledger_counts': counts,
        'projected_source_rows': {f: len(taken[f]) for f in LEDGER_FILES},
        'pending_by_screen': pending,
        'conversion_screens_skipped': sorted(conversion),
        'conversion_rows_skipped': conv_skip,
        'rules_no_factpack_file': no_target,
        'screens': per_screen,
        'written': written,
    }
    with open(sp, 'w', encoding='utf-8') as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    return out_dir, summary


def print_summary(out_dir, s):
    print('Fact Pack 투영 → %s%s' % (out_dir, ' (시험용 자동 확정)' if s['test_confirm'] else ''))
    for f in LEDGER_FILES:
        c = s['ledger_counts'][f]
        print('  %-16s 원장 %s → 투영 원천 행 %d' % (f, ', '.join('%s %d' % kv for kv in sorted(c.items())) or '-',
                                                  s['projected_source_rows'][f]))
    print('  화면 %d개, 전환 화면 건너뜀 %d개, 대응 파일 없는 규칙 %s' % (
        len(s['screens']), len(s['conversion_screens_skipped']),
        ', '.join('%s %d' % kv for kv in sorted(s['rules_no_factpack_file'].items())) or '0'))


# ---------- 자기 시험 ----------
def _ledger_status_count(spec_dir, fname, statuses):
    return sum(1 for r in read_csv(os.path.join(spec_dir, fname)) if g(r, 'row_status') in statuses)


def _projected_count(out_dir, fname):
    if not os.path.isdir(out_dir):
        return 0
    return sum(len(read_csv(os.path.join(out_dir, d, fname))) for d in os.listdir(out_dir)
               if os.path.isdir(os.path.join(out_dir, d)))


def selftest():
    import spec_build  # noqa: E402  같은 gen 폴더. 표본 원장을 spec_build 로 만듦
    import spec_xlsx as core  # noqa: E402
    heads = load_factpack_headers()
    tmp = tempfile.mkdtemp(prefix='spec_project_')
    res = []
    px = os.path.join(tmp, 'px')
    os.makedirs(os.path.join(px, 'spec_src'))
    core.write_sample_xlsx(os.path.join(px, 'spec_src', 'sample_spec.xlsx'))
    with open(os.path.join(px, 'project.json'), 'w', encoding='utf-8') as f:
        json.dump({'kind': 'greenfield', 'paths': {'spec': 'spec_src'}}, f)
    spec_dir, _ = spec_build.build(px, [])
    out_dir = os.path.join(spec_dir, 'screens')

    # 1 생성 직후(확정 0) → 투영 행 0, 건수만
    _, s1 = project(px)
    act0 = _projected_count(out_dir, 'actions.csv')
    res.append(('확정 0 → 투영 actions 0행, 확정 전 건수 남김', act0 == 0 and len(s1['screens']) == 0 and s1['pending_by_screen'],
                '투영 %d · 화면 %d · 건수 남긴 화면 %d' % (act0, len(s1['screens']), len(s1['pending_by_screen']))))

    # 2 일부 확정 → 원장 파일마다 투영 행 = 확정 행
    for f in LEDGER_FILES:
        rows = read_csv(os.path.join(spec_dir, f))
        n = 0
        for r in rows:
            if r['row_status'] == DRAFT and n % 2 == 0:
                r['row_status'] = CONFIRMED
            if r['row_status'] == DRAFT:
                n += 1
            elif r['row_status'] == CONFIRMED:
                n += 1
        cols = list(rows[0].keys()) if rows else []
        if rows:
            write_csv(os.path.join(spec_dir, f), cols, rows)
    _, s2 = project(px)
    pairs = [('actions.csv', 'actions.csv'), ('controls.csv', 'controls.csv'),
             ('grid_columns.csv', 'grid_columns_asis.csv'), ('validations.csv', 'cell_prereq.csv')]
    for lf, ff in pairs:
        want = _ledger_status_count(spec_dir, lf, {CONFIRMED})
        got = _projected_count(out_dir, ff)
        res.append(('투영 %s 행 수 = 원장 %s 확정 행 수' % (ff, lf), want == got, '원장 확정 %d · 투영 %d' % (want, got)))
    draft_total = sum(s2['ledger_counts'][f].get(DRAFT, 0) + s2['ledger_counts'][f].get(UNRESOLVED, 0) for f in LEDGER_FILES)
    pend_total = sum(v for sc in s2['pending_by_screen'].values() for st in sc.values() for v in st.values())
    res.append(('확정 전(초안·미해결) 건수 = 화면별 남긴 건수 합', draft_total == pend_total,
                '원장 %d · 남김 %d' % (draft_total, pend_total)))

    # 3 머리글 = factpack_v1 열, UTF-8 BOM
    bad = []
    for d in s2['screens']:
        for fn in SCREEN_FILES:
            p = os.path.join(out_dir, d, fn)
            with open(p, 'rb') as fb:
                bom = fb.read(3) == b'\xef\xbb\xbf'
            with open(p, encoding='utf-8-sig', newline='') as fh:
                head = next(csv.reader(fh), [])
            if head != heads[fn] or not bom:
                bad.append(d + '/' + fn)
    with open(os.path.join(out_dir, INDEX), encoding='utf-8-sig', newline='') as fh:
        if next(csv.reader(fh), []) != heads[INDEX]:
            bad.append(INDEX)
    res.append(('머리글 = factpack_v1 열, UTF-8 BOM', not bad and bool(s2['screens']), '어긋남 %d %s' % (len(bad), ','.join(bad[:5]))))

    # 4 files.csv = 투영 행 원천 파일, sha256 채움, actions.file ⊂ files.csv.file(ledger.py 793~794줄 거르기 통과)
    bad_f = []
    for d in s2['screens']:
        fs = {r['file'] for r in read_csv(os.path.join(out_dir, d, 'files.csv')) if r['variant'] == 'current' and r['sha256']}
        for a in read_csv(os.path.join(out_dir, d, 'actions.csv')):
            if a['file'] not in fs:
                bad_f.append(d)
    res.append(('actions.file 이 files.csv 현행 파일에 있음', not bad_f, '빠짐 %d' % len(bad_f)))

    # 5 시험용 자동 확정 → 투영 = 확정 + 초안, 표지 파일
    _, s3 = project(px, test_confirm=True)
    want3 = _ledger_status_count(spec_dir, 'actions.csv', {CONFIRMED, DRAFT})
    got3 = _projected_count(out_dir, 'actions.csv')
    marks = all(os.path.isfile(os.path.join(out_dir, d, TEST_MARK)) for d in s3['screens'])
    res.append(('시험용 자동 확정 투영 actions = 확정+초안, 표지 파일', want3 == got3 and marks and s3['test_confirm'],
                '원장 확정+초안 %d · 투영 %d · 표지 %s' % (want3, got3, 'O' if marks else 'X')))

    # 6 다시 일반 투영 → 앞 판 파일 지우고 표지 없음, 사람 파일 보존
    keep = os.path.join(out_dir, 'README_사람.txt')
    with open(keep, 'w', encoding='utf-8') as f:
        f.write('보존\n')
    _, s4 = project(px)
    marks4 = any(os.path.isfile(os.path.join(out_dir, d, TEST_MARK)) for d in os.listdir(out_dir)
                 if os.path.isdir(os.path.join(out_dir, d)))
    got4 = _projected_count(out_dir, 'actions.csv')
    want4 = _ledger_status_count(spec_dir, 'actions.csv', {CONFIRMED})
    res.append(('다시 투영: 표지 지움, 행 수 = 확정, 앞 판 밖 파일 보존', not marks4 and got4 == want4 and os.path.isfile(keep),
                '표지 %s · 투영 %d · 확정 %d · 사람 파일 %s' % ('남음' if marks4 else '없음', got4, want4,
                                                     'O' if os.path.isfile(keep) else 'X')))

    # 7 전환 화면(kind=conversion)은 투영하지 않음
    scr = read_csv(os.path.join(spec_dir, 'screens.csv'))
    conv_sid = ''
    for r in scr:
        if r['row_status'] == CONFIRMED and s4['screens'].get(r['screen_id']):
            r['kind'] = 'conversion'
            conv_sid = r['screen_id']
            break
    write_csv(os.path.join(spec_dir, 'screens.csv'), list(scr[0].keys()), scr)
    _, s5 = project(px)
    res.append(('전환 화면 투영 안 함', bool(conv_sid) and conv_sid not in s5['screens']
                and conv_sid in s5['conversion_screens_skipped'], '대상 %s · 투영 화면 %s' % (conv_sid or '없음', sorted(s5['screens']))))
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
        print('결과 %d/%d 통과 (spec_project, 표본 %s)' % (len(res) - fail, len(res), tmp))
        if not fail:
            shutil.rmtree(tmp, ignore_errors=True)
        return 1 if fail else 0

    def opt(name):
        if name in argv:
            i = argv.index(name)
            return argv[i + 1] if i + 1 < len(argv) else None
        return None
    proj = opt('--project')
    if not proj:
        print(__doc__)
        return 2
    out_dir, s = project(proj, opt('--spec'), opt('--out'), '--test-confirm' in argv)
    print_summary(out_dir, s)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
