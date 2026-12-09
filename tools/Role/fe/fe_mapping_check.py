# -*- coding: utf-8 -*-
"""FE 조치 대기 행과 화면 __asis-mapping__.md 판정 대조 도구.

입력
  Doc/verify/<화면ID>/fixlist.csv 의 layer=FE, action_needed=Y 행(fe_backlog.read_fe_rows 로 읽음)
  또는 --backlog 로 Doc/VMO_ROLES/fe/fe_backlog.csv(원본줄 칸 사용)
  화면 매핑 nscm-fe/features/<feature>/src/pages/<폴더>/__asis-mapping__.md
화면 폴더 찾기
  1) fe_backlog.screen_fe_files(Doc/tobefacts/files.csv menu_id=<화면ID>) 의 pages/<폴더>
  2) 없으면 nscm-fe/features/*/src/pages/*/index.ts 본문에 화면ID 가 든 폴더
토큰
  target 의 AS-IS 컨트롤명(chk/cbo/clb/txt/drp/btn/rdo/dtp/spd/sht + 대문자), target, asis_ref 의 HANDLER:<이름>.
  화면 라벨(Item Type 등)만 있는 target 은 토큰 없음으로 둠.
매핑 행 고르기(앞 순서 우선, 판정 칸이 구현, 제외, 해당없음 인 표 행만)
  1) 행 키 = HANDLER:<이름>  2) 행 키 = HANDLER:<컨트롤>_*  3) 행 키 = 토큰  4) 행 본문에 토큰
불일치 여부
  Y = 조치 대기인데 매핑 판정이 구현, 제외, 해당없음 / 매핑 없음 = 토큰이 든 판정 행 없음
  토큰 없음 = target 에 컨트롤명, HANDLER 없음 / 매핑 파일 없음

사용법
  python tools/Role/fe/fe_mapping_check.py                 # fixlist.csv 전체 화면
  python tools/Role/fe/fe_mapping_check.py DMF0003         # 지정 화면
  python tools/Role/fe/fe_mapping_check.py --backlog       # fe_backlog.csv 입력
  옵션 --out <경로>(기본 Doc/VMO_ROLES/fe/fe_mapping_check.csv) --json(요약 JSON)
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

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fe_backlog as fb  # noqa: E402

ROOT = fb.ROOT
FE_ROOT = fb.FE_ROOT
BACKLOG_CSV = os.path.join(ROOT, 'Doc', 'VMO_ROLES', 'fe', 'fe_backlog.csv')
DEFAULT_OUT = os.path.join(ROOT, 'Doc', 'VMO_ROLES', 'fe', 'fe_mapping_check.csv')
MAPPING_NAME = '__asis-mapping__.md'

OUT_HEADER = ['화면ID', 'fix_id', 'row_id', 'target', '매핑 판정', '매핑 파일:라인', '불일치 여부',
              '원본', '토큰', '매핑 키', '고른 방법']
JUDGES = ('구현', '제외', '해당없음')
CTRL_RE = re.compile(r'(?<![A-Za-z0-9_])((?:chk|cbo|clb|txt|drp|btn|rdo|dtp|spd|sht)[A-Z][A-Za-z0-9_]*)')
HANDLER_RE = re.compile(r'HANDLER:([A-Za-z_][A-Za-z0-9_]*)')


def page_dirs(sid: str) -> list[str]:
    dirs: list[str] = []
    for fp in fb.screen_fe_files(sid):
        m = re.match(r'^(features/[^/]+/src/pages/[^/]+)/', fp)
        if m and m.group(1) not in dirs:
            dirs.append(m.group(1))
    if not dirs:
        for idx in sorted(glob.glob(os.path.join(FE_ROOT, 'features', '*', 'src', 'pages', '*', 'index.ts'))):
            try:
                with open(idx, encoding='utf-8', errors='replace') as f:
                    if sid in f.read():
                        dirs.append(os.path.relpath(os.path.dirname(idx), FE_ROOT).replace('\\', '/'))
            except OSError:
                pass
    return dirs


def mapping_file(sid: str) -> str | None:
    for d in page_dirs(sid):
        p = os.path.join(FE_ROOT, d, MAPPING_NAME)
        if os.path.isfile(p):
            return p
    return None


def split_row(line: str) -> list[str]:
    s = line.strip()
    if not s.startswith('|') or not s.endswith('|'):
        return []
    cells = re.split(r'(?<!\\)\|', s[1:-1])
    return [c.strip() for c in cells]


def norm_judge(cell: str) -> str:
    return cell.replace('*', '').replace('`', '').strip()


_MAP_CACHE: dict[str, list[dict]] = {}


def mapping_rows(path: str) -> list[dict]:
    """판정 칸(마지막 칸)이 구현, 제외, 해당없음 인 표 행만 반환."""
    if path not in _MAP_CACHE:
        rows = []
        with open(path, encoding='utf-8', errors='replace') as f:
            for i, line in enumerate(f, 1):
                cells = split_row(line)
                if len(cells) < 2:
                    continue
                judge = norm_judge(cells[-1])
                if judge not in JUDGES:
                    continue
                rows.append({'line': i, 'key': norm_judge(cells[0]), 'text': line, 'judge': judge})
        _MAP_CACHE[path] = rows
    return _MAP_CACHE[path]


def tokens(target: str, asis_ref: str) -> tuple[list[str], list[str]]:
    handlers: list[str] = []
    for src in (target, asis_ref):
        for h in HANDLER_RE.findall(src):
            if h not in handlers:
                handlers.append(h)
    ctrls: list[str] = []
    for c in CTRL_RE.findall(target):
        if c not in ctrls:
            ctrls.append(c)
    return handlers, ctrls


def word_re(tok: str) -> re.Pattern:
    return re.compile(r'(?<![A-Za-z0-9_])' + re.escape(tok) + r'(?![A-Za-z0-9])')


def pick(rows: list[dict], handlers: list[str], ctrls: list[str]) -> tuple[dict | None, str, str]:
    for h in handlers:
        for r in rows:
            if r['key'] == f'HANDLER:{h}':
                return r, h, 'HANDLER 키'
    for c in ctrls:
        for r in rows:
            if r['key'].startswith(f'HANDLER:{c}_'):
                return r, c, '컨트롤 HANDLER 키'
    for t in handlers + ctrls:
        for r in rows:
            if r['key'] == t:
                return r, t, '행 키'
    for t in handlers + ctrls:
        pat = word_re(t)
        for r in rows:
            if pat.search(r['text']):
                return r, t, '본문'
    return None, '', ''


def read_backlog(ids: list[str] | None) -> list[dict]:
    out = []
    with open(BACKLOG_CSV, encoding='utf-8-sig', newline='') as f:
        for d in csv.DictReader(f):
            sid = (d.get('화면ID') or '').strip()
            if ids and sid not in ids:
                continue
            out.append({'sid': sid, 'fix_id': d.get('fix_id', ''), 'row_id': d.get('row_id', ''),
                        'target': d.get('target', ''), 'asis_ref': d.get('asis_ref', ''),
                        'src': f"Doc/verify/{sid}/fixlist.csv:{d.get('원본줄', '')}"})
    return out


def read_fixlists(ids: list[str] | None) -> list[dict]:
    out = []
    for sid in fb.list_screens(ids):
        rows, stat = fb.read_fe_rows(sid)
        for d in rows:
            out.append({'sid': sid, 'fix_id': d.get('fix_id', ''), 'row_id': d.get('row_id', ''),
                        'target': d.get('target', ''), 'asis_ref': d.get('asis_ref', ''),
                        'src': f"{stat['path']}:{d['_line']}"})
    return out


def check(items: list[dict]) -> list[OrderedDict]:
    out = []
    for it in items:
        sid = it['sid']
        mp = mapping_file(sid)
        handlers, ctrls = tokens(it['target'], it['asis_ref'])
        rec = OrderedDict((k, '') for k in OUT_HEADER)
        rec.update({'화면ID': sid, 'fix_id': it['fix_id'], 'row_id': it['row_id'], 'target': it['target'],
                    '원본': it['src'], '토큰': ' ; '.join([f'HANDLER:{h}' for h in handlers] + ctrls)})
        if not mp:
            rec['불일치 여부'] = '매핑 파일 없음'
        elif not handlers and not ctrls:
            rec['불일치 여부'] = '토큰 없음'
        else:
            r, tok, how = pick(mapping_rows(mp), handlers, ctrls)
            if r is None:
                rec['불일치 여부'] = '매핑 없음'
            else:
                rec.update({'매핑 판정': r['judge'], '매핑 파일:라인': f"nscm-fe/{os.path.relpath(mp, FE_ROOT).replace(os.sep, '/')}:{r['line']}",
                            '불일치 여부': 'Y', '매핑 키': r['key'], '고른 방법': how})
        out.append(rec)
    return out


def write_csv(rows: list[OrderedDict], path: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=OUT_HEADER)
        w.writeheader()
        w.writerows(rows)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('ids', nargs='*')
    ap.add_argument('--backlog', action='store_true')
    ap.add_argument('--out', default=DEFAULT_OUT)
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args(argv)
    ids = [i.upper() for i in a.ids] or None
    items = read_backlog(ids) if a.backlog else read_fixlists(ids)
    rows = check(items)
    write_csv(rows, a.out)
    cnt = Counter(r['불일치 여부'] for r in rows)
    summ = {'input': 'fe_backlog.csv' if a.backlog else 'fixlist.csv', 'rows': len(rows),
            'by_result': dict(cnt), 'out': fb.rel(os.path.abspath(a.out)),
            'mismatch': [f"{r['원본']} {r['target']} → {r['매핑 판정']} {r['매핑 파일:라인']}"
                         for r in rows if r['불일치 여부'] == 'Y']}
    if a.json:
        print(json.dumps(summ, ensure_ascii=False, indent=1))
    else:
        print(f"입력 {summ['input']} {summ['rows']}행 · 결과 {summ['by_result']} · 출력 {summ['out']}")
        for m in summ['mismatch']:
            print('  불일치', m)
    return 0


if __name__ == '__main__':
    sys.exit(main())
