# -*- coding: utf-8 -*-
"""FE 조치 대기 행 분류 도구.

Doc/verify/<화면ID>/fixlist.csv 를 csv 모듈로 읽어 layer=FE, action_needed=Y 행만 뽑고
Doc/VMO_ROLES/fe/fe_backlog.csv 로 씀. 따옴표 안 쉼표, 따옴표 안 줄바꿈이 있어도 칸이 틀어지지 않음.

사용법
  python tools/Role/fe/fe_backlog.py                 # 전체(_backup_* 폴더 제외)
  python tools/Role/fe/fe_backlog.py SCP0104 SSP0020  # 지정 화면만
  옵션 --out <경로>  출력 CSV 경로(기본 Doc/VMO_ROLES/fe/fe_backlog.csv)
       --no-code      코드 근거 후보 검색 생략
       --json         요약을 JSON 으로 출력

가이드 파일 기준
  Glob Doc/**/FE_GUIDE_* 결과(가이드 원본 .md, .bak 사본, Doc/_doc_style 문장 검사 .style.csv)를 모아
  화면 폴더 Doc/verify/<ID>/FE_GUIDE_*.md 원본만 가이드로 침. 그 밖에 Doc/gen/<ID>/*FE_GUIDE*.md,
  Doc/VMO_ROLES/fe/<ID>_*guide*.md 도 가이드로 침.
대기 종류(classify_kind, fixlist symptom, grade)
  재측정 대상 = symptom 에 '근거 불충분'/'근거 부족' · 사용자 판정 = '[사용자판정]' 시작 또는 grade '사람'
  · 실측 차이 = 그 밖. 요약에 전체, 화면별 건수(kind_total, kind_per_screen)를 적음.
코드 근거 후보
  Doc/tobefacts/files.csv 의 menu_id=<화면ID> 행 file(nscm-fe 기준 경로) 중 .ts/.tsx 파일에서
  target, asis_ref 의 식별자를 찾아 파일:라인 최대 3건을 적음. 후보이며 판정 근거로 쓰지 않음.
"""
from __future__ import annotations

import argparse
import csv
import glob
import json
import os
import re
import sys
from collections import Counter, OrderedDict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
VERIFY = os.path.join(ROOT, 'Doc', 'verify')
DEFAULT_OUT = os.path.join(ROOT, 'Doc', 'VMO_ROLES', 'fe', 'fe_backlog.csv')
FILES_CSV = os.path.join(ROOT, 'Doc', 'tobefacts', 'files.csv')
FE_ROOT = os.path.join(ROOT, 'nscm-fe')

OUT_HEADER = ['화면ID', 'fix_id', 'row_id', '원본줄', '대기 종류', 'target', 'asis_ref', 'apply', 'status',
              '가이드 파일 유무', '가이드 파일', '가이드 인용', '코드 근거 후보']

# 대기 종류(fixlist.csv symptom, grade 기준). 판정 순서 = 재측정 대상 → 사용자 판정 → 실측 차이
KIND_RECHECK = '재측정 대상'
KIND_USER = '사용자 판정'
KIND_DIFF = '실측 차이'
KINDS = (KIND_RECHECK, KIND_USER, KIND_DIFF)
RECHECK_RE = re.compile(r'근거\s*(불충분|부족)')
USER_RE = re.compile(r'^\s*\[사용자\s*판정\]')

SCREEN_RE = re.compile(r'^[A-Z]{3}\d{4}$')
SCREEN_PREFIX_RE = re.compile(r'^[A-Z]{2,4}\d{4}', re.I)
IDENT_RE = re.compile(r'[A-Za-z_][A-Za-z0-9_]{2,}')
GUIDE_CITE_RE = re.compile(r'FE_GUIDE_\d{8}_\d{4}')
# 검색어에서 뺄 단어(메타, 프레임워크, 문서 단어)
STOP = {
    'AS', 'IS', 'TO', 'BE', 'cs', 'csv', 'xlsx', 'md', 'Designer', 'SHEET_COLUMNS', 'VISIBLE',
    'INPUT_TP_CD', 'CELL', 'SCALE', 'NULL', 'LockRange', 'FPComboBox', 'FPNumber', 'FPModal',
    'FPText', 'FPCheckBox', 'UsrCheckedList', 'UsrCheckBox', 'UsrDateRangePicker', 'UsrComboBox',
    'UsrMultiLineEditor', 'UsrTextBox', 'LayoutControl', 'LayoutControlItem', 'GSCM', 'Framework',
    'Windows', 'Forms', 'Class', 'SpreadInfo', 'Doc', 'verify', 'engine_gap', 'META', 'HANDLER',
    'PROC_M', 'TO-BE', 'new', 'cellTypeImage', 'TextCellType', 'CellType', 'cell_rules', 'search_cond',
    'OPEN', 'COND', 'BTN', 'CORNER', 'DYNAMIC', 'LOOP', 'SAVE', 'SEARCH', 'ALL', 'Popup', 'PopUp',
    'ShowDialog', 'pop', 'this', 'true', 'false', 'null', 'the', 'Click', 'SCPSSP', 'DM', 'DB',
    # SQL 예약어(asis_ref 에 SP 본문 조각이 들어온 행)
    'SELECT', 'FROM', 'WHERE', 'COMMIT', 'ROLLBACK', 'FOR', 'INSERT', 'UPDATE', 'DELETE', 'INTO',
    'VALUES', 'AND', 'NOT', 'MERGE', 'BEGIN', 'END', 'O_RC1', 'SYSDATE',
}


def classify_kind(symptom: str, grade: str) -> str:
    """FE 조치 대기 행의 대기 종류.

    재측정 대상: symptom 에 '근거 불충분' 또는 '근거 부족'(실측 내용 없이 FAIL, grade '출처 미기록').
    사용자 판정: symptom 이 '[사용자판정]' 으로 시작하거나 grade = '사람'.
    실측 차이: 그 밖의 행(기계 실측에서 AS-IS 와 다름).
    """
    s = symptom or ''
    if RECHECK_RE.search(s):
        return KIND_RECHECK
    if USER_RE.match(s) or (grade or '').strip() == '사람':
        return KIND_USER
    return KIND_DIFF


def rel(p: str) -> str:
    return os.path.relpath(p, ROOT).replace('\\', '/')


def list_screens(ids: list[str] | None) -> list[str]:
    if ids:
        return [i.upper() for i in ids]
    out = []
    for p in sorted(glob.glob(os.path.join(VERIFY, '*', 'fixlist.csv'))):
        sid = os.path.basename(os.path.dirname(p))
        if sid.startswith('_backup_'):
            continue
        out.append(sid)
    return out


def read_fe_rows(sid: str) -> tuple[list[dict], dict]:
    """fixlist.csv 를 csv 모듈로 읽음. 반환 = (FE·Y 행 목록, 파일 통계)."""
    path = os.path.join(VERIFY, sid, 'fixlist.csv')
    stat = {'path': rel(path), 'exists': os.path.isfile(path), 'records': 0, 'bad_width': []}
    rows: list[dict] = []
    if not stat['exists']:
        return rows, stat
    with open(path, encoding='utf-8-sig', newline='') as f:
        rd = csv.reader(f)
        header = [h.strip() for h in next(rd)]
        stat['header_width'] = len(header)
        prev_end = rd.line_num
        for rec in rd:
            start_line = prev_end + 1  # 레코드 첫 물리 줄(따옴표 안 줄바꿈 대응)
            prev_end = rd.line_num
            if not rec or all(not c.strip() for c in rec):
                continue
            stat['records'] += 1
            if len(rec) != len(header):
                stat['bad_width'].append(start_line)
            d = dict(zip(header, rec))
            if d.get('layer', '').strip() == 'FE' and d.get('action_needed', '').strip() == 'Y':
                d['_line'] = start_line
                d['_width'] = len(rec)
                rows.append(d)
    return rows, stat


def collect_guides() -> dict:
    """Glob Doc/**/FE_GUIDE_* 와 추가 가이드 위치를 모아 화면별 가이드 원본 목록을 만듦."""
    doc = os.path.join(ROOT, 'Doc')
    glob_all = sorted(set(rel(p) for p in glob.glob(os.path.join(doc, '**', 'FE_GUIDE_*'), recursive=True)
                          if os.path.isfile(p)))
    kinds = Counter()
    by_screen: dict[str, list[str]] = {}
    for p in glob_all:
        parts = p.split('/')
        name = parts[-1]
        if name.endswith('.style.csv'):
            kinds['문장 검사 style.csv'] += 1
        elif re.search(r'\.md\.bak', name):
            kinds['.bak 사본'] += 1
        elif name.endswith('.md') and len(parts) == 4 and parts[1] == 'verify' and SCREEN_RE.match(parts[2]):
            kinds['화면 가이드 원본 md'] += 1
            by_screen.setdefault(parts[2], []).append(p)
        else:
            kinds['기타'] += 1
    extra = []
    for p in glob.glob(os.path.join(doc, 'gen', '*', '*FE_GUIDE*.md')):
        extra.append((os.path.basename(os.path.dirname(p)), rel(p)))
    for p in glob.glob(os.path.join(doc, 'VMO_ROLES', 'fe', '*guide*.md')):
        m = SCREEN_PREFIX_RE.match(os.path.basename(p))
        if m and SCREEN_RE.match(m.group(0).upper()):
            extra.append((m.group(0).upper(), rel(p)))
    for sid, p in extra:
        by_screen.setdefault(sid, []).append(p)
    return {'glob_total': len(glob_all), 'glob_kinds': dict(kinds), 'glob_files': glob_all,
            'by_screen': {k: sorted(v) for k, v in by_screen.items()}, 'extra': sorted(p for _, p in extra)}


_FILES_CACHE: dict[str, list[str]] | None = None


def screen_fe_files(sid: str) -> list[str]:
    global _FILES_CACHE
    if _FILES_CACHE is None:
        _FILES_CACHE = {}
        if os.path.isfile(FILES_CSV):
            with open(FILES_CSV, encoding='utf-8-sig', newline='') as f:
                for d in csv.DictReader(f):
                    mid = (d.get('menu_id') or '').strip()
                    fp = (d.get('file') or '').strip()
                    if mid and fp.startswith('features/') and fp.endswith(('.ts', '.tsx')):
                        _FILES_CACHE.setdefault(mid, []).append(fp)
    return _FILES_CACHE.get(sid, [])


_TEXT_CACHE: dict[str, list[str]] = {}


def file_lines(fp: str) -> list[str]:
    if fp not in _TEXT_CACHE:
        full = os.path.join(FE_ROOT, fp)
        try:
            with open(full, encoding='utf-8', errors='replace') as f:
                _TEXT_CACHE[fp] = f.read().split('\n')
        except OSError:
            _TEXT_CACHE[fp] = []
    return _TEXT_CACHE[fp]


def camel(tok: str) -> str:
    parts = tok.lower().split('_')
    return parts[0] + ''.join(x.capitalize() for x in parts[1:])


def search_terms(sid: str, target: str, asis_ref: str) -> list[str]:
    terms: list[str] = []

    def add(t: str):
        t = t.strip()
        if t and t not in terms:
            terms.append(t)

    # 화면 라벨: '조회조건 Plant Site' → 'Plant Site'
    m = re.match(r'^조회조건\s+(.+)$', target.strip())
    if m:
        add(m.group(1).strip())
    m = re.search(r'\(([A-Za-z][^()]{2,})\)', target)  # 'production.END_CUSTOMER (End Customer)'
    if m:
        add(m.group(1).strip().rstrip('*'))
    for src in (target, asis_ref):
        for tok in IDENT_RE.findall(src):
            if tok in STOP or tok.upper() in STOP or SCREEN_PREFIX_RE.match(tok) or tok.isdigit():
                continue
            if re.fullmatch(r'(PKG|P|PR|SCM|SP)_.*', tok) or tok.startswith('PKG_'):
                continue  # DB 객체는 FE 코드 근거 대상 아님
            add(tok)
            if '_' in tok and tok.upper() == tok:
                add(camel(tok))
            m2 = re.match(r'^(chk|clb|cbo|txt|drp|btn|rdo|dtp|lbl|spd|sht)([A-Z]\w+)$', tok)
            if m2:  # AS-IS 컨트롤명 접두어 제거
                add(m2.group(2)[0].lower() + m2.group(2)[1:])
    return terms[:8]


def code_candidates(sid: str, target: str, asis_ref: str, limit: int = 3) -> list[str]:
    files = screen_fe_files(sid)
    if not files:
        return []
    hits: list[str] = []
    for term in search_terms(sid, target, asis_ref):
        if ' ' in term:
            pat = re.compile(re.escape(term))
        else:
            pat = re.compile(r'(?<![A-Za-z0-9_])' + re.escape(term) + r'(?![A-Za-z0-9_])',
                             0 if len(term) < 4 else re.I)
        for fp in files:
            for i, line in enumerate(file_lines(fp), 1):
                if pat.search(line):
                    h = f'nscm-fe/{fp}:{i}'
                    if h not in hits:
                        hits.append(h)
                    break  # 파일당 첫 줄만
            if len(hits) >= limit:
                return hits
    return hits


def build(ids: list[str] | None, with_code: bool = True) -> dict:
    screens = list_screens(ids)
    guides = collect_guides()
    out_rows: list[OrderedDict] = []
    stats = OrderedDict()
    missing = []
    for sid in screens:
        rows, st = read_fe_rows(sid)
        if not st['exists']:
            missing.append(sid)
            continue
        stats[sid] = {'fe_y': len(rows), 'records': st['records'], 'bad_width': st['bad_width'],
                      'lines': [r['_line'] for r in rows]}
        g = guides['by_screen'].get(sid, [])
        for r in rows:
            text = ','.join(v for k, v in r.items() if not k.startswith('_'))
            cites = sorted(set(GUIDE_CITE_RE.findall(text)))
            code = code_candidates(sid, r.get('target', ''), r.get('asis_ref', '')) if with_code else []
            out_rows.append(OrderedDict([
                ('화면ID', sid), ('fix_id', r.get('fix_id', '')), ('row_id', r.get('row_id', '')),
                ('원본줄', r['_line']), ('대기 종류', classify_kind(r.get('symptom', ''), r.get('grade', ''))),
                ('target', r.get('target', '')), ('asis_ref', r.get('asis_ref', '')),
                ('apply', r.get('apply', '')), ('status', r.get('status', '')),
                ('가이드 파일 유무', 'Y' if g else 'N'), ('가이드 파일', ' ; '.join(g)),
                ('가이드 인용', ' ; '.join(cites)), ('코드 근거 후보', ' ; '.join(code)),
            ]))
    return {'screens': screens, 'missing': missing, 'rows': out_rows, 'stats': stats, 'guides': guides}


def write_csv(rows: list[OrderedDict], out: str) -> None:
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=OUT_HEADER, quoting=csv.QUOTE_MINIMAL)
        w.writeheader()
        w.writerows(rows)


def summary(res: dict) -> dict:
    rows = res['rows']
    scr = sorted({r['화면ID'] for r in rows})
    gy = [r for r in rows if r['가이드 파일 유무'] == 'Y']
    kind_total = OrderedDict((k, 0) for k in KINDS)
    kind_screen: dict[str, OrderedDict] = OrderedDict()
    for r in rows:
        k = r['대기 종류']
        kind_total[k] += 1
        kind_screen.setdefault(r['화면ID'], OrderedDict((x, 0) for x in KINDS))[k] += 1
    return {
        'kind_total': dict(kind_total), 'kind_per_screen': {k: dict(v) for k, v in kind_screen.items()},
        'screens_read': len(res['stats']), 'screens_with_rows': len(scr), 'rows': len(rows),
        'per_screen': {k: v['fe_y'] for k, v in res['stats'].items()},
        'bad_width': {k: v['bad_width'] for k, v in res['stats'].items() if v['bad_width']},
        'missing_fixlist': res['missing'],
        'guide_glob_total': res['guides']['glob_total'], 'guide_glob_kinds': res['guides']['glob_kinds'],
        'guide_extra': res['guides']['extra'],
        'rows_guide_Y': len(gy), 'screens_guide_Y': sorted({r['화면ID'] for r in gy}),
        'rows_with_code': sum(1 for r in rows if r['코드 근거 후보']),
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description='FE 조치 대기 행 분류(fixlist.csv layer=FE, action_needed=Y)')
    ap.add_argument('ids', nargs='*', help='화면ID 목록(생략 = Doc/verify/*/fixlist.csv 전체, _backup_* 제외)')
    ap.add_argument('--out', default=DEFAULT_OUT)
    ap.add_argument('--no-code', action='store_true')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args(argv)
    res = build(a.ids, with_code=not a.no_code)
    write_csv(res['rows'], a.out)
    s = summary(res)
    s['out'] = rel(os.path.abspath(a.out))
    if a.json:
        print(json.dumps(s, ensure_ascii=False, indent=1))
    else:
        print(f"[fe_backlog] 화면 {s['screens_with_rows']}/{s['screens_read']} · FE 조치 대기 {s['rows']}행 → {s['out']}")
        print(f"  가이드 Glob Doc/**/FE_GUIDE_* {s['guide_glob_total']}파일 {s['guide_glob_kinds']}")
        print('  대기 종류 ' + ' · '.join(f'{k} {v}행' for k, v in s['kind_total'].items()))
        for sid, kc in s['kind_per_screen'].items():
            print(f'    {sid} ' + ' · '.join(f'{k} {v}' for k, v in kc.items()))
        print(f"  가이드 있음 {s['rows_guide_Y']}행 ({len(s['screens_guide_Y'])}화면) · 코드 근거 후보 있음 {s['rows_with_code']}행")
        if s['bad_width']:
            print(f"  칸 수 불일치 {s['bad_width']}")
        if s['missing_fixlist']:
            print(f"  fixlist 없음 {s['missing_fixlist']}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
