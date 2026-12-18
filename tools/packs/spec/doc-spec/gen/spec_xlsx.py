#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""원천 문서(Excel, 시트별 화면 설계) → 요구 원장 중간 행.

2026-12-05 VMO 20261205161943_SELF. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.8.1절, 결정 D14.

  python -u tools/packs/spec/doc-spec/gen/spec_xlsx.py <원천.xlsx> [--out 중간행.jsonl]
  python -u tools/packs/spec/doc-spec/gen/spec_xlsx.py --selftest

중간 행 1개 = 원천 1곳(파일, 시트, 셀 범위, 행 번호)에서 읽은 요구 원장 행 후보.
  target      요구 원장 파일(screens.csv 등 7종). 열로 표현 못 한 문장은 빈 값
  row_status  초안 | 미해결. 확정은 사람이 정함(spec_build.py 이후 단계)
  values      specpack_v1.json 열 이름 기준 값
  defaults    원천에 없어 문맥으로 채운 열과 근거(화면ID = 시트 이름 등)
  missing     필수 열인데 값이 없는 열(미해결 사유)
  bad_values  허용 값 밖의 값(미해결 사유)
  raw         원천 원문(셀 값을 ' | ' 로 이음)
  cells       기준 행의 비어 있지 않은 셀 값(위치 검증용)
sources.csv 행과 source_id 는 spec_build.py(20261205161944_SELF)가 만든다.

판독 규칙(Excel, Markdown 공용 엔진 SpecEngine)
  1 제목 줄: 셀 1개이고 '조회조건', '버튼', '그리드: 이름', '동작', '검증', '규칙', '테이블', '화면 정보' 등으로 시작
  2 머리글 줄: 열 별칭이 2개 이상 맞고 비어 있지 않은 셀의 60% 이상이 한 원장 파일 열에 맞으며
    그 파일의 키 열(화면ID, 순서 제외)이 있음. 제목이 가리키는 파일을 먼저 고르고, 없으면 맞은 열 수가 가장 많은 파일
  3 머리글 아래 줄 = 데이터 행. 빈 줄, 제목, 다음 머리글에서 끝남
  4 표 밖 셀 2개 줄에서 첫 셀이 화면 정보 별칭(화면ID, 화면명, 메뉴 위치, 권한 그룹 등) = 화면 정보
  5 그 밖의 비어 있지 않은 줄 = 미해결(target 빈 값)
  6 머리글에 맞지 않은 열의 값 = 그 값마다 미해결 행 1개
  7 필수 열 누락, 허용 값 밖 = 그 행을 미해결로 둠
  8 (Excel) 표지 등의 화면 목록 표 = 같은 파일에 그 화면의 시트가 있으면 대조용. 원장 행을 만들지 않고
    화면 시트와 다른 값만 미해결(target 빈 값)로 남김. 화면 시트가 없는 화면의 목록 행은 종전대로 원장 행
  9 화면 문서(시트, 절) 안 테이블 표 = 화면ID 열이 없으면 그 화면ID 를 채움(쓰는 화면). 화면 밖 DB 설계 표는 빈 값.
    PK 열이 Y/N 표시면 Y = 테이블 안 순서(1, 2, ...), N = 빈 값. 숫자로 적은 순서는 그대로
"""
import hashlib
import json
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SPECPACK = os.path.join(ROOT, 'tools', 'packs', 'specpack_v1.json')

DOC_KIND = {
    'screens.csv': '메뉴 설계',
    'controls.csv': '화면 설계서',
    'grid_columns.csv': '화면 설계서',
    'actions.csv': '화면 설계서',
    'validations.csv': '업무 규칙',
    'data.csv': 'DB 설계',
    'rules.csv': '업무 규칙',
}

# 머리글 별칭(사람이 쓰는 이름). 영문 열 이름과 specpack desc 앞부분은 load_spec 에서 더함
ALIASES = {
    'screens.csv': {
        'screen_id': ['화면ID', '화면 ID', '화면코드', '화면 코드'],
        'name': ['화면명', '화면 이름', '화면이름'],
        'kind': ['화면 종류', '종류', '구분'],
        'menu_path': ['메뉴', '메뉴 위치', '메뉴 경로'],
        'parent_menu': ['상위 메뉴', '상위 메뉴 ID', '상위메뉴'],
        'sort_order': ['메뉴 순서', '순서'],
        'auth_groups': ['권한', '권한 그룹'],
        'pattern': ['패턴', '화면 패턴', '화면 유형'],
    },
    'controls.csv': {
        'name': ['컨트롤', '컨트롤명', '컨트롤 ID', '항목ID', '항목 ID', 'ID', '이름'],
        'type': ['종류', '유형', '타입', '컨트롤 종류'],
        'label': ['화면 문구', '라벨', '항목명', '문구'],
        'parent': ['영역', '소속', '소속 영역'],
        'required_flag': ['필수', '필수 여부'],
        'default_value': ['기본값', '초기값'],
        'seq': ['순서', '번호', 'No', 'NO.'],
        'combo_source': ['콤보 원천', '목록 원천', '코드 그룹', '콤보'],
    },
    'grid_columns.csv': {
        'sheet': ['그리드', '그리드명', '그리드 이름'],
        'column': ['컬럼', '컬럼ID', '컬럼 ID', '바인딩', '필드', '열'],
        'label': ['헤더', '헤더 문구', '컬럼명', '컬럼 이름', '라벨'],
        'sort': ['순서', '표시 순서', 'No'],
        'cell_type': ['형식', '유형', '타입', '셀 형식', '셀 종류'],
        'decimals': ['소수', '소수 자리', '소수점'],
        'max_length': ['최대 길이', '길이'],
        'width': ['폭', '너비'],
        'halign': ['정렬', '가로 정렬'],
        'visible': ['표시', '표시 여부'],
        'editable': ['편집', '편집 여부'],
        'sum': ['합계', '합계 행'],
        'fixed': ['고정', '고정 컬럼'],
        'data_sort': ['데이터 정렬', '정렬 방향', '정렬 순서'],
    },
    'actions.csv': {
        'target': ['대상', '버튼', '컨트롤'],
        'event': ['이벤트'],
        'seq': ['순서'],
        'kind': ['동작', '동작 종류', '종류'],
        'endpoint': ['API', 'SP', '호출', '호출 API', 'API/SP', '호출 주소'],
        'guard': ['조건', '실행 조건'],
        'meaning': ['설명', '동작 설명', '내용'],
    },
    'validations.csv': {
        'target': ['대상', '검증 대상'],
        'seq': ['순서'],
        'scope': ['시점', '검증 시점'],
        'cond_kind': ['검증 종류', '종류', '검사 종류'],
        'cond': ['검증 식', '조건', '식'],
        'min': ['최소', '최소값'],
        'max': ['최대', '최대값'],
        'msg': ['메시지', '메시지 문구'],
    },
    'data.csv': {
        'table': ['테이블', '테이블명', '테이블 이름'],
        'column': ['컬럼', '컬럼명', '컬럼 이름'],
        'data_type': ['자료형', '타입', '데이터 타입', '형식'],
        'length': ['길이'],
        'scale': ['소수', '소수 자리'],
        'nullable': ['NULL', 'NULL 허용', '널 허용', 'NULLABLE'],
        'pk': ['PK', '기본키'],
        'fk': ['FK', '참조'],
        'constraint': ['제약', '제약 조건'],
        'screen_id': ['화면ID', '사용 화면'],
    },
    'rules.csv': {
        'rule_kind': ['규칙 종류', '종류', '구분'],
        'target': ['대상'],
        'seq': ['순서'],
        'columns': ['대상 컬럼', '컬럼', '열'],
        'cond': ['조건', '적용 조건'],
        'effect': ['결과', '효과'],
        'auth_group': ['권한 그룹'],
    },
}

# 머리글에 꼭 있어야 하는 열(키 열에서 문맥으로 채울 수 있는 화면ID, 순서, 그리드 이름은 뺌)
MUST_MAP = {
    'screens.csv': ['screen_id'],
    'controls.csv': ['name'],
    'grid_columns.csv': ['column'],
    'actions.csv': ['target', 'event'],
    'validations.csv': ['target'],
    'data.csv': ['table', 'column'],
    'rules.csv': ['rule_kind', 'target'],
}

# 제목 줄 → (원장 파일, 문맥 기본값 열, 값). 앞에서부터 맞춤(공백 지운 소문자 시작 일치)
TITLE_HINTS = [
    ('화면정보', 'screens.csv', None, None),
    ('메뉴', 'screens.csv', None, None),
    ('조회조건', 'controls.csv', 'parent', '조회조건'),
    ('버튼', 'controls.csv', 'parent', '버튼 줄'),
    ('입력', 'controls.csv', 'parent', '입력 폼'),
    ('컨트롤', 'controls.csv', None, None),
    ('그리드', 'grid_columns.csv', 'sheet', None),
    ('동작', 'actions.csv', None, None),
    ('이벤트', 'actions.csv', None, None),
    ('검증', 'validations.csv', None, None),
    ('업무규칙', 'rules.csv', None, None),
    ('규칙', 'rules.csv', None, None),
    ('테이블', 'data.csv', None, None),
    ('db', 'data.csv', None, None),
]
TITLE_MAX_LEN = 20

YN_TRUE = {'y', 'yes', '예', 'o', '○', '●', 'v', '✓', 'true', '1', '필수', '사용'}
YN_FALSE = {'n', 'no', '아니오', '아니요', 'x', '×', 'false', '0', '-', '미사용'}
YN_DEFAULT = {'visible': 'Y'}  # 그 밖의 Y/N 열 기본값은 N
KIND_ALIAS = {'신규': 'greenfield', 'greenfield': 'greenfield', '전환': 'conversion', 'conversion': 'conversion'}
SCREEN_ID_RE = re.compile(r'^[A-Za-z]{2,}[A-Za-z0-9_]*\d{2,}[A-Za-z0-9_]*$')
COMMON = ('row_status', 'source_id', 'raw')


def norm(s):
    s = str(s or '').strip()
    s = re.sub(r'\(.*?\)', '', s)
    s = s.replace('*', '').replace(' ', '').replace('　', '').replace('_', '').lower()
    return s


def load_spec():
    with open(SPECPACK, encoding='utf-8-sig') as f:
        sp = json.load(f)
    spec = {}
    for fname, fdef in sp['files'].items():
        if fname == 'sources.csv':
            continue
        cols = [c for c in fdef['columns']]
        amap = {}
        for col, names in ALIASES.get(fname, {}).items():
            for n in names:
                amap.setdefault(norm(n), col)
        for c in cols:
            amap.setdefault(norm(c['name']), c['name'])
            d = re.split(r'[(.]', c.get('desc', ''))[0]
            if d.strip():
                amap.setdefault(norm(d), c['name'])
        spec[fname] = {
            'columns': [c['name'] for c in cols],
            'required': [c['name'] for c in cols if c.get('required') and c['name'] not in COMMON],
            'values': {c['name']: c['values'] for c in cols if c.get('values')},
            'alias': amap,
        }
    return spec


def cell_text(v):
    if v is None:
        return ''
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    if hasattr(v, 'isoformat'):
        s = v.isoformat()
        return s[:10] if s.endswith('T00:00:00') else s
    return str(v).strip()


def file_sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


class SpecEngine:
    """줄 단위 사건(제목, 셀 줄, 빈 줄, 화면 시작·끝)을 받아 중간 행을 만든다. Excel, Markdown 공용."""

    def __init__(self, src_file, sha):
        self.spec = load_spec()
        self.src_file = src_file
        self.sha = sha
        self.rows = []
        self.list_rows = []       # 화면 목록 표(screens.csv 표) 행: (행, [열로 표현 못 한 값 행])
        self.hint = None          # (파일, 기본값 열, 값)
        self.table = None         # dict(file, colmap, unmapped, auto_seq, n)
        self.screen = None        # dict(id, id_from, kv, kv_pos, kv_cells, kv_raw)

    # ---------- 공용 ----------
    def _emit(self, pos, target, values, defaults, cells, raw, extra_reason=None):
        missing, bad = [], []
        if target:
            sd = self.spec[target]
            for c in sd['required']:
                if not str(values.get(c, '')).strip():
                    missing.append(c)
            for c, allowed in sd['values'].items():
                v = str(values.get(c, '')).strip()
                if v and v not in allowed:
                    bad.append({'column': c, 'value': v, 'allowed': allowed})
        reason = []
        if not target:
            reason.append(extra_reason or '요구 원장 열로 표현 못 함')
        elif extra_reason:
            reason.append(extra_reason)
        if missing:
            reason.append('필수 열 없음: ' + ','.join(missing))
        if bad:
            reason.append('허용 값 밖: ' + ','.join('%s=%s' % (b['column'], b['value']) for b in bad))
        status = '미해결' if (not target or missing or bad) else '초안'
        self.rows.append({
            'file': self.src_file, 'page': pos.get('page', ''), 'section': pos.get('section', ''),
            'row': pos.get('row'), 'target': target or '', 'doc_kind': DOC_KIND.get(target, ''),
            'row_status': status, 'values': values, 'defaults': defaults, 'missing': missing,
            'bad_values': bad, 'reason': '; '.join(reason), 'raw': raw, 'cells': cells, 'sha256': self.sha,
        })

    def _alias(self, fname, text):
        return self.spec[fname]['alias'].get(norm(text))

    def _norm_value(self, fname, col, v):
        allowed = self.spec[fname]['values'].get(col)
        if not allowed or not v:
            return v
        if set(allowed) >= {'Y', 'N'}:
            low = v.strip().lower()
            if low in YN_TRUE:
                return 'Y'
            if low in YN_FALSE:
                return 'N'
        if col == 'kind' and fname == 'screens.csv':
            return KIND_ALIAS.get(v.strip().lower(), v)
        return v

    # ---------- 판독 ----------
    def _title_hint(self, text):
        n = norm(text)
        if not n or len(text.strip()) > TITLE_MAX_LEN:
            return None
        for key, fname, dcol, dval in TITLE_HINTS:
            if n.startswith(key):
                if dcol == 'sheet':
                    m = re.split(r'[:：\-]', text, maxsplit=1)
                    dval = m[1].strip() if len(m) > 1 and m[1].strip() else None
                    if not dval:
                        # 구분 기호 없는 제목: '그리드 열 GRD_MASTER', '그리드 GRD_MAIN'
                        g = re.match(r'^\s*그리드\s*(?:열|컬럼)?\s+(\S.*)$', text)
                        dval = g.group(1).strip() if g and g.group(1).strip() not in ('열', '컬럼') else None
                return (fname, dcol, dval)
        return None

    def _header(self, cells):
        """cells: [(열 번호, 값)] → (파일, {열 번호: 열 이름}, [(열 번호, 머리글)]) 또는 None"""
        ne = [(i, t) for i, t in cells if t]
        if len(ne) < 2:
            return None
        cands = []
        for fname in self.spec:
            cmap, used = {}, set()
            for i, t in ne:
                col = self._alias(fname, t)
                if col and col not in used:
                    cmap[i] = col
                    used.add(col)
            if len(cmap) < 2 or len(cmap) / len(ne) < 0.6:
                continue
            if not all(m in used for m in MUST_MAP[fname]):
                continue
            cands.append((fname, cmap))
        if not cands:
            return None
        pick = None
        if self.hint:
            pick = next((c for c in cands if c[0] == self.hint[0]), None)
        if not pick:
            cands.sort(key=lambda c: -len(c[1]))
            if len(cands) > 1 and len(cands[0][1]) == len(cands[1][1]):
                return None  # 어느 파일인지 정할 수 없음 → 미해결
            pick = cands[0]
        fname, cmap = pick
        unmapped = [(i, t) for i, t in ne if i not in cmap]
        return fname, cmap, unmapped

    def end_table(self):
        self.table = None

    def scope_reset(self):
        self.end_table()
        self.hint = None

    def screen_start(self, sid, pos, id_from):
        self.screen_end()
        self.screen = {'id': sid, 'id_from': id_from, 'kv': {}, 'kv_pos': dict(pos), 'kv_cells': [], 'kv_raw': []}

    def screen_end(self):
        s = self.screen
        self.screen = None
        if not s:
            return
        values, defaults = dict(s['kv']), {}
        if not values.get('screen_id') and s['id']:
            values['screen_id'] = s['id']
            defaults['screen_id'] = s['id_from']
        if not values.get('kind'):
            values['kind'] = 'greenfield'
            defaults['kind'] = '원천에 없음. 요구 원장 팩(신규 프로젝트) 기본값'
        raw = ' | '.join(s['kv_raw']) if s['kv_raw'] else s['id'] or ''
        cells = s['kv_cells'] if s['kv_cells'] else ([s['id']] if s['id'] else [])
        self._emit(s['kv_pos'], 'screens.csv', values, defaults, cells, raw)

    def title(self, text, pos):
        self.end_table()
        self.hint = self._title_hint(text)

    def blank(self):
        self.end_table()

    def cells(self, cells, pos):
        """cells: [(열 번호, 값)] 원본 순서. 값은 공백 정리된 문자열"""
        ne = [(i, t) for i, t in cells if t]
        if not ne:
            self.end_table()
            return
        hdr = self._header(cells)
        if hdr:
            fname, cmap, unmapped = hdr
            self.table = {'file': fname, 'colmap': cmap, 'unmapped': dict(unmapped), 'n': 0}
            return
        if self.table:
            self._data_row(cells, ne, pos)
            return
        if len(ne) == 2:
            col = self._alias('screens.csv', ne[0][1])
            if col:
                self._kv(col, ne, pos)
                return
        if len(ne) == 1:
            h = self._title_hint(ne[0][1])
            if h:
                self.title(ne[0][1], pos)
                return
        texts = [t for _, t in ne]
        self._emit(pos, '', {}, {}, texts, ' | '.join(texts))

    def _kv(self, col, ne, pos):
        key, val = ne[0][1], ne[1][1]
        if col == 'screen_id':
            if self.screen and (self.screen['kv'] or self.screen['id_from'] == 'kv'):
                if self.screen['kv'].get('screen_id') != val:
                    self.screen_end()
            if not self.screen:
                self.screen = {'id': val, 'id_from': 'kv', 'kv': {}, 'kv_pos': dict(pos), 'kv_cells': [], 'kv_raw': []}
            else:
                self.screen['id'] = val
        if not self.screen:
            self.screen = {'id': '', 'id_from': '', 'kv': {}, 'kv_pos': dict(pos), 'kv_cells': [], 'kv_raw': []}
        s = self.screen
        if not s['kv']:
            s['kv_pos'] = dict(pos)
            s['kv_cells'] = [key, val]
        if col in s['kv'] and s['kv'][col] != val:
            # 같은 화면 정보가 두 번 다르게 적힘 → 뒤 값은 미해결로 남김
            self._emit(pos, '', {}, {}, [key, val], '%s | %s' % (key, val), '화면 정보 %s 중복(앞 값 %s)' % (col, s['kv'][col]))
            return
        s['kv'][col] = self._norm_value('screens.csv', col, val)
        s['kv_raw'].append('%s: %s' % (key, val))

    def _data_row(self, cells, ne, pos):
        t = self.table
        fname, sd = t['file'], self.spec[t['file']]
        t['n'] += 1
        cdict = dict(cells)
        values, defaults = {}, {}
        for i, col in t['colmap'].items():
            values[col] = self._norm_value(fname, col, cdict.get(i, ''))
        # 문맥 기본값
        if 'screen_id' in sd['columns'] and not values.get('screen_id'):
            if self.screen and self.screen.get('id'):
                values['screen_id'] = self.screen['id']
                defaults['screen_id'] = '화면 문맥(%s)' % (self.screen['id_from'] or 'kv')
        if fname == 'data.csv':
            pk = values.get('pk', '').strip().lower()
            if pk and not pk.isdigit() and pk in YN_TRUE:
                order = t.setdefault('pk_n', {})
                order[values.get('table')] = order.get(values.get('table'), 0) + 1
                values['pk'] = str(order[values.get('table')])
                defaults['pk'] = 'PK 표시 %s, 테이블 안 순서' % pk.upper()
            elif pk and not pk.isdigit() and pk in YN_FALSE:
                values['pk'] = ''
        for scol in ('seq', 'sort'):
            if scol in sd['columns'] and scol not in t['colmap'].values():
                values[scol] = str(t['n'])
                defaults[scol] = '표 안 순서'
        if self.hint and self.hint[0] == fname and self.hint[1] and self.hint[2]:
            hc, hv = self.hint[1], self.hint[2]
            if not values.get(hc):
                values[hc] = hv
                defaults[hc] = '제목 줄'
        for col, allowed in sd['values'].items():
            if set(allowed) >= {'Y', 'N'} and not values.get(col):
                values[col] = YN_DEFAULT.get(col, 'N')
                defaults[col] = '빈 값 기본 %s' % values[col]
        texts = [x for _, x in ne]
        self._emit(pos, fname, values, defaults, texts, ' | '.join(texts))
        at = len(self.rows)
        for i, head in t['unmapped'].items():
            v = cdict.get(i, '')
            if v:
                self._emit(pos, '', {'screen_id': values.get('screen_id', '')} if values.get('screen_id') else {},
                           {}, [v], v, "열 '%s' 값 표현 못 함(%s 행)" % (head, fname))
        if fname == 'screens.csv':
            self.list_rows.append((self.rows[at - 1], self.rows[at:]))

    def finish(self):
        self.end_table()
        self.screen_end()
        return self.rows


# ---------- Excel 읽기 ----------
def col_letter(i):
    s = ''
    i += 1
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(65 + r) + s
    return s


def drop_listed_screens(eng):
    """화면 목록 표 행 중 다른 시트에 화면 정보가 있는 화면은 대조만 함(판독 규칙 8)"""
    listed = {id(row) for row, _ in eng.list_rows}
    own = {}
    for x in eng.rows:
        if x['target'] == 'screens.csv' and id(x) not in listed and x['values'].get('screen_id'):
            own.setdefault(x['values']['screen_id'], x)
    drop = set()
    for row, extras in eng.list_rows:
        sid = row['values'].get('screen_id')
        ref = own.get(sid)
        if not ref or ref['page'] == row['page']:
            continue
        diffs = ["%s 목록 '%s', 화면 시트 '%s'" % (c, v, ref['values'].get(c, ''))
                 for c, v in row['values'].items()
                 if v and c not in row['defaults'] and v != ref['values'].get(c, '')]
        if diffs:
            row.update({'target': '', 'doc_kind': '', 'row_status': '미해결', 'values': {'screen_id': sid}, 'defaults': {},
                        'missing': [], 'bad_values': [],
                        'reason': '화면 목록 값이 화면 시트(%s)와 다름: %s' % (ref['page'], '; '.join(diffs))})
        else:
            drop.add(id(row))
        # 시트 이름, 화면ID 를 다시 적은 값은 뺌. 그 밖의 값(비고 등)은 미해결로 남김
        drop.update(id(x) for x in extras if x['raw'] in (sid, ref['page'].strip()))
    eng.rows = [x for x in eng.rows if id(x) not in drop]


def read_xlsx(path, rel=None):
    import openpyxl
    rel = rel or os.path.relpath(path, ROOT).replace('\\', '/')
    wb = openpyxl.load_workbook(path, data_only=True)
    wbf = openpyxl.load_workbook(path, data_only=False)
    eng = SpecEngine(rel, file_sha256(path))
    for ws in wb.worksheets:
        wsf = wbf[ws.title]
        eng.scope_reset()
        if SCREEN_ID_RE.match(ws.title.strip()):
            eng.screen_start(ws.title.strip(), {'page': ws.title, 'section': 'A1', 'row': 1}, '시트 이름')
        else:
            eng.screen_end()
        for r in range(1, (ws.max_row or 0) + 1):
            cells = []
            for c in range(1, (ws.max_column or 0) + 1):
                v = ws.cell(r, c).value
                if v is None:
                    fv = wsf.cell(r, c).value
                    v = fv if isinstance(fv, str) and fv.startswith('=') else None  # 계산값 없는 수식은 수식 원문
                cells.append((c - 1, cell_text(v)))
            ne = [i for i, t in cells if t]
            if not ne:
                eng.blank()
                continue
            pos = {'page': ws.title, 'section': '%s%d:%s%d' % (col_letter(ne[0]), r, col_letter(ne[-1]), r), 'row': r}
            eng.cells(cells, pos)
        eng.end_table()
        eng.screen_end()
    eng.finish()
    drop_listed_screens(eng)
    return eng.rows


# ---------- 시험 표본(3화면 + DB 설계). spec_md.py 도 같은 표본을 씀 ----------
SAMPLE = [
    {'id': 'SCR001', 'info': [('화면ID', 'SCR001'), ('화면명', '생산계획 조회'), ('메뉴 위치', '계획 > 생산계획'),
                              ('권한 그룹', 'ADMIN;PLAN'), ('패턴', '조회')],
     'blocks': [
         ('조회조건', ['순서', '컨트롤', '종류', '라벨', '필수', '기본값'],
          [['1', 'PLANT', '콤보', '공장', 'Y', ''], ['2', 'YYYYMM', '날짜', '계획월', 'Y', '당월']]),
         ('버튼', ['순서', '컨트롤', '종류', '라벨'], [['1', 'BTN_SEARCH', '버튼', '조회']]),
         ('그리드: 메인', ['순서', '컬럼', '헤더', '형식', '표시', '편집', '합계'],
          [['1', 'PLANT', '공장', '문자', 'Y', 'N', 'N'], ['2', 'ITEM', '품목', '문자', 'Y', 'N', 'N'],
           ['3', 'PLAN_QTY', '계획수량', '숫자', 'Y', 'N', 'Y']]),
         ('동작', ['대상', '이벤트', '순서', '동작', 'API'], [['BTN_SEARCH', '클릭', '1', '조회', '/api/scr001/search']]),
     ],
     'text': ['공장 콤보는 로그인 사용자 공장을 먼저 고른다.']},
    {'id': 'SCR002', 'info': [('화면ID', 'SCR002'), ('화면명', '생산계획 저장'), ('메뉴 위치', '계획 > 생산계획 저장'),
                              ('권한 그룹', 'ADMIN'), ('패턴', '조회저장')],
     'blocks': [
         ('조회조건', ['순서', '컨트롤', '종류', '라벨', '필수'], [['1', 'PLANT', '콤보', '공장', 'Y']]),
         ('버튼', ['순서', '컨트롤', '종류', '라벨'], [['1', 'BTN_SEARCH', '버튼', '조회'], ['2', 'BTN_SAVE', '버튼', '저장']]),
         ('그리드: 메인', ['순서', '컬럼', '헤더', '형식', '표시', '편집', '합계', '비고'],
          [['1', 'ITEM', '품목', '문자', 'Y', 'N', 'N', ''], ['2', 'PLAN_QTY', '계획수량', '숫자', 'Y', 'Y', 'Y', '0 이상만 입력']]),
         ('동작', ['대상', '이벤트', '순서', '동작', 'API'],
          [['BTN_SAVE', '클릭', '1', '저장', 'PKG_SCR002.SP_SAVE'], ['BTN_SAVE', '클릭', '2', '승인요청', '']]),
         ('검증', ['대상', '순서', '시점', '검증 종류', '검증 식', '메시지'],
          [['PLAN_QTY', '1', '저장', '범위', 'PLAN_QTY >= 0', '계획수량은 0 이상입니다']]),
         ('규칙', ['규칙 종류', '대상', '순서', '대상 컬럼', '조건', '결과'],
          [['잠금', '메인', '1', 'PLAN_QTY', "CONFIRM_YN = 'Y'", '잠금']]),
     ],
     'text': []},
    {'id': 'SCR003', 'info': [('화면ID', 'SCR003'), ('화면명', '품목 선택 팝업'), ('메뉴 위치', '계획 > 생산계획 저장 > 품목 선택'),
                              ('패턴', '팝업')],
     'blocks': [
         ('조회조건', ['순서', '컨트롤', '종류', '라벨', '필수'], [['1', 'ITEM', '텍스트', '품목', 'N']]),
         ('그리드: 목록', ['순서', '컬럼', '헤더', '형식', '표시', '편집', '합계'],
          [['1', 'ITEM', '품목', '문자', 'Y', 'N', 'N'], ['2', 'ITEM_NAME', '품목명', '문자', 'Y', 'N', 'N']]),
         ('동작', ['대상', '이벤트', '순서', '동작', '설명'], [['GRID', '행 선택', '1', '팝업', '고른 품목을 부모 화면에 넘김']]),
     ],
     'text': ['더블클릭하면 고른 품목을 부모 화면에 넘긴다.']},
    {'id': None, 'sheet': 'DB 설계', 'info': [],
     'blocks': [
         ('테이블', ['테이블', '컬럼', '자료형', '길이', 'NULL 허용', 'PK'],
          [['TB_PLAN', 'PLANT', 'VARCHAR2', '10', 'N', '1'], ['TB_PLAN', 'ITEM', 'VARCHAR2', '20', 'N', '2'],
           ['TB_PLAN', 'PLAN_QTY', 'NUMBER', '', 'Y', '']]),
     ],
     'text': []},
]

# 표본에서 사람이 센 기대 행 수(엔진 출력에서 계산하지 않음)
#  화면: SCR001, SCR002 초안 / SCR003 권한 그룹 없음 → 미해결
#  컨트롤 3+3+1, 그리드 3+2+2, 동작 초안 1+1+1 / SCR002 '승인요청' 허용 값 밖 → 미해결
#  열로 표현 못 함: SCR001 문장 1, SCR002 '비고' 값 1, SCR003 문장 1
EXPECTED = {
    ('screens.csv', '초안'): 2, ('screens.csv', '미해결'): 1,
    ('controls.csv', '초안'): 7,
    ('grid_columns.csv', '초안'): 7,
    ('actions.csv', '초안'): 3, ('actions.csv', '미해결'): 1,
    ('validations.csv', '초안'): 1,
    ('rules.csv', '초안'): 1,
    ('data.csv', '초안'): 3,
    ('', '미해결'): 3,
}
EXPECTED_SCREENS = {'SCR001', 'SCR002', 'SCR003'}


def write_sample_xlsx(path):
    import openpyxl
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    for s in SAMPLE:
        ws = wb.create_sheet(s.get('sheet') or s['id'])
        r = 1
        if s['info']:
            ws.cell(r, 1, '화면 정보')
            r += 1
            for k, v in s['info']:
                ws.cell(r, 1, k)
                ws.cell(r, 2, v)
                r += 1
            r += 1
        for title, head, rows in s['blocks']:
            ws.cell(r, 1, title)
            r += 1
            for c, h in enumerate(head, 1):
                ws.cell(r, c, h)
            r += 1
            for row in rows:
                for c, v in enumerate(row, 1):
                    if v != '':
                        ws.cell(r, c, int(v) if v.isdigit() else v)
                r += 1
            r += 1
        for t in s['text']:
            ws.cell(r, 1, t)
            r += 2
    wb.save(path)


def count(rows):
    out = {}
    for x in rows:
        k = (x['target'], x['row_status'])
        out[k] = out.get(k, 0) + 1
    return out


def check_rows(rows, label, pos_ok):
    """공용 판정: 기대 행 수, 화면 3개, 행 위치(원천 그 줄에 cells 값이 있음), 미해결 사유"""
    res = []
    got = count(rows)
    diff = {('%s/%s' % k): (EXPECTED.get(k, 0), got.get(k, 0)) for k in set(EXPECTED) | set(got) if EXPECTED.get(k, 0) != got.get(k, 0)}
    res.append(('행 수 일치(대상·상태 %d칸, 합 %d)' % (len(EXPECTED), sum(EXPECTED.values())), not diff,
                '어긋남 ' + json.dumps(diff, ensure_ascii=False) if diff else '실제 합 %d' % len(rows)))
    sids = {x['values'].get('screen_id') for x in rows if x['target'] == 'screens.csv'}
    res.append(('화면 3개', sids == EXPECTED_SCREENS, ','.join(sorted(s for s in sids if s))))
    bad_pos = [x for x in rows if not pos_ok(x)]
    res.append(('행 위치(파일, 시트·절, 행) %d행' % len(rows), not bad_pos,
                '어긋남 %d' % len(bad_pos) + ('' if not bad_pos else ' 첫 행 %s' % json.dumps({k: bad_pos[0][k] for k in ('page', 'section', 'row', 'raw')}, ensure_ascii=False))))
    no_reason = [x for x in rows if x['row_status'] == '미해결' and not (x['reason'] and x['raw'])]
    res.append(('미해결 행 원문·사유', not no_reason, '빈 사유 %d' % len(no_reason)))
    no_ctx = [x for x in rows if x['target'] and x['target'] != 'data.csv' and not x['values'].get('screen_id')]
    res.append(('화면 행 화면ID 채움', not no_ctx, '없음 %d' % len(no_ctx)))
    return [(label + ' ' + n, ok, d) for n, ok, d in res]


def selftest():
    import openpyxl
    tmp = tempfile.mkdtemp(prefix='spec_xlsx_')
    path = os.path.join(tmp, 'sample_spec.xlsx')
    write_sample_xlsx(path)
    rows = read_xlsx(path, rel='sample_spec.xlsx')
    wb = openpyxl.load_workbook(path, data_only=True)

    def pos_ok(x):
        if x['page'] not in wb.sheetnames or not x['row']:
            return False
        vals = {cell_text(c.value) for c in wb[x['page']][x['row']] if c.value is not None}
        return bool(x['cells']) and all(c in vals for c in x['cells'])
    res = check_rows(rows, 'xlsx', pos_ok)
    # 셀 범위 표기 확인(시트 첫 열부터 마지막 값 열까지)
    sec_bad = [x for x in rows if not re.match(r'^[A-Z]+\d+:[A-Z]+\d+$', x['section'] or '')]
    res.append(('xlsx 셀 범위 표기', not sec_bad, '어긋남 %d' % len(sec_bad)))
    res += selftest_cover(path, tmp, rows)
    dpath = os.path.join(tmp, 'sample_data.xlsx')
    wbd = openpyxl.Workbook()
    wbd.active.title = DATA_SAMPLE_SCREEN
    for line in [['데이터']] + DATA_SAMPLE:
        wbd.active.append([v or None for v in line])
    wbd.save(dpath)
    res.append(check_data_rows(read_xlsx(dpath, rel='sample_data.xlsx'), 'xlsx'))
    return res, rows, tmp


# 화면 문서 안 테이블 표(머리글 '형식', PK Y/N). spec_md.py 도 같은 표본을 씀
DATA_SAMPLE_SCREEN = 'SCR001'
DATA_SAMPLE = [['테이블', '컬럼', '형식', '길이', '소수', 'NULL 허용', 'PK', 'FK'],
               ['TB_H', 'REQ_NO', 'VARCHAR2', '15', '', 'N', 'Y', ''],
               ['TB_H', 'REMARK', 'VARCHAR2', '200', '', 'Y', 'N', ''],
               ['TB_D', 'REQ_NO', 'VARCHAR2', '15', '', 'N', 'Y', 'TB_H.REQ_NO'],
               ['TB_D', 'LINE_NO', 'NUMBER', '5', '0', 'N', 'Y', '']]
DATA_EXPECTED = [('TB_H', 'REQ_NO', 'VARCHAR2', '1', 'SCR001', '초안'), ('TB_H', 'REMARK', 'VARCHAR2', '', 'SCR001', '초안'),
                 ('TB_D', 'REQ_NO', 'VARCHAR2', '1', 'SCR001', '초안'), ('TB_D', 'LINE_NO', 'NUMBER', '2', 'SCR001', '초안')]


def check_data_rows(rows, label):
    got = [tuple(x['values'].get(c, '') for c in ('table', 'column', 'data_type', 'pk', 'screen_id')) + (x['row_status'],)
           for x in rows if x['target'] == 'data.csv']
    return (label + ' 화면 안 테이블 표 = 초안, 화면ID, PK 순서', got == DATA_EXPECTED, json.dumps(got, ensure_ascii=False))


def selftest_cover(path, tmp, base):
    """표지에 화면 목록 표를 더한 표본: 같은 값은 행 없음, 다른 값, 비고, 시트 없는 화면만 남음"""
    import openpyxl
    wb = openpyxl.load_workbook(path)
    ws = wb.create_sheet('표지', 0)
    for line in (['화면ID', '화면명', '패턴', '시트', '비고'],
                 ['SCR001', '생산계획 조회', '조회', 'SCR001', None],
                 ['SCR002', '생산계획 등록', '조회저장', 'SCR002', None],
                 ['SCR003', '품목 선택 팝업', '팝업', 'SCR003', '2차 개발'],
                 ['SCR009', '시트 없는 화면', '조회', None, None]):
        ws.append(line)
    cpath = os.path.join(tmp, 'sample_cover.xlsx')
    wb.save(cpath)
    rows = read_xlsx(cpath, rel='sample_cover.xlsx')
    cover = [(x['row'], x['target'], x['raw']) for x in rows if x['page'] == '표지']
    want = [(3, '', 'SCR002 | 생산계획 등록 | 조회저장 | SCR002'), (4, '', '2차 개발'),
            (5, 'screens.csv', 'SCR009 | 시트 없는 화면 | 조회')]
    why = [x['reason'] for x in rows if x['page'] == '표지' and x['row'] == 3]
    rest = count([x for x in rows if x['page'] != '표지'])
    return [('xlsx 표지 화면 목록 = 대조용', cover == want, json.dumps(cover, ensure_ascii=False)),
            ('xlsx 표지 목록과 화면 시트 값 다름 사유', len(why) == 1 and '생산계획 등록' in why[0] and '생산계획 저장' in why[0],
             ' / '.join(why)),
            ('xlsx 표지를 더해도 화면 시트 행 같음', rest == count(base), '%d행' % sum(rest.values()))]


def print_summary(rows):
    for (t, st), n in sorted(count(rows).items()):
        print('  %-18s %-4s %d' % (t or '(표현 못 함)', st, n))
    print('  합계 %d행' % len(rows))


def run_cli(argv, reader, selftest_fn, name):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    if '--selftest' in argv:
        res, rows, tmp = selftest_fn()
        for n, ok, d in res:
            print('%s %s | %s' % ('PASS' if ok else 'FAIL', n, d))
        print_summary(rows)
        fail = sum(1 for _, ok, _ in res if not ok)
        print('결과 %d/%d 통과 (%s, 표본 %s)' % (len(res) - fail, len(res), name, tmp))
        return 1 if fail else 0
    paths = [a for a in argv if not a.startswith('--')]
    out = None
    if '--out' in argv:
        i = argv.index('--out')
        out = argv[i + 1] if i + 1 < len(argv) else None
        paths = [p for p in paths if p != out]
    if not paths:
        print(__doc__)
        return 2
    allrows = []
    for p in paths:
        rows = reader(p)
        print('%s %d행' % (p, len(rows)))
        print_summary(rows)
        allrows += rows
    if out:
        with open(out, 'w', encoding='utf-8') as f:
            for x in allrows:
                f.write(json.dumps(x, ensure_ascii=False) + '\n')
        print('중간 행 %d → %s' % (len(allrows), out))
    return 0


if __name__ == '__main__':
    sys.exit(run_cli(sys.argv[1:], read_xlsx, selftest, 'spec_xlsx'))
