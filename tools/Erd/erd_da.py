# -*- coding: utf-8 -*-
"""
erd_da.py  DBA Role ERD(DA#) 자료 생성, ERD 보완 점검  (2026-12-08 사용자 지시)

  DB 는 사전 뷰(ALL_TABLES, ALL_TAB_COLUMNS, ALL_TAB_COMMENTS, ALL_COL_COMMENTS, ALL_CONSTRAINTS, ALL_CONS_COLUMNS)만 읽음. DB 에 쓰지 않음.
  접속 = tools/DbConn/dbconn.py 이름(기본 tobe = 사내 ZIOUI1). 비밀번호는 출력하지 않음.

  export : DB 구조 → DA# 가져오기용 자료
           python tools/Erd/erd_da.py export --conn tobe --owner SCM_MGR [--like TB_DM_%,TB_SCM_%] --name DM --out Doc/VMO_ROLES/dba/erd/20261208
           출력 = <name>_model.sql(CREATE TABLE, PK, FK, COMMENT ON) · <name>_columns.csv(UTF-8 BOM, 표 형식) · <name>_snapshot.json
  diff   : ERD 모델(DA# 에서 내보낸 DDL .sql, 표 .csv/.xlsx, 스냅샷 .json) ↔ DB 비교
           python tools/Erd/erd_da.py diff --model <파일> --conn tobe --owner SCM_MGR --out Doc/VMO_ROLES/dba/erd/diff
           DB 대신 스냅샷과 비교 = --db-snapshot <export 의 snapshot.json>
           출력 = erd_diff.json(findings 전부) · erd_diff.md · 마지막 줄 = 요약 JSON 1줄
  미확인 : DA# 이 위 DDL, CSV 를 그대로 가져오는지(DA# 이 이 PC 에 없음, 2026-12-08 10:43 확인). 표 머리 이름은 --map 으로 바꿀 수 있음.
"""
import sys as _sys
try:
    _sys.stdout.reconfigure(encoding='utf-8', errors='replace'); _sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
import argparse, csv, datetime, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.dirname(HERE)

# ── 형식 맞추기 ──
def norm_type(t):
    """타입 문자열 비교용. VARCHAR2(100 BYTE) = VARCHAR2(100), INTEGER = NUMBER(38), NUMBER(*,0) = NUMBER(38)"""
    s = re.sub(r'\s+', ' ', str(t or '').upper().strip())
    s = re.sub(r'\(\s*', '(', s); s = re.sub(r'\s*\)', ')', s); s = re.sub(r'\s*,\s*', ',', s)
    s = s.replace(' BYTE)', ')')
    if s in ('INTEGER', 'INT', 'SMALLINT', 'NUMBER(*,0)'):
        return 'NUMBER(38)'
    s = re.sub(r'^NUMBER\((\d+),0\)$', r'NUMBER(\1)', s)
    s = re.sub(r'^(TIMESTAMP)\(6\)$', r'\1', s)
    return s

def col_type(dt, clen, cused, prec, scale, dlen):
    dt = str(dt or '').upper()
    if dt in ('VARCHAR2', 'NVARCHAR2', 'CHAR', 'NCHAR', 'VARCHAR'):
        n = clen or dlen
        return f"{dt}({n}{' CHAR' if (cused == 'C' and dt in ('VARCHAR2', 'CHAR')) else ''})"
    if dt == 'NUMBER':
        if prec is None and scale is None:
            return 'NUMBER'
        if prec is None:
            return 'NUMBER(38)' if scale == 0 else f'NUMBER(*,{scale})'
        return f'NUMBER({prec},{scale})' if scale else f'NUMBER({prec})'
    if dt == 'RAW':
        return f'RAW({dlen})'
    return dt

def up(s):
    return str(s or '').strip().strip('"').upper()

# ── DB 읽기 ──
def read_db(conn, owners, likes):
    sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))
    import dbconn
    cx = dbconn.connect(conn)
    try:
        cx.call_timeout = 300000  # 조회 1번 5분 상한(2026-12-03 사용자 지시)
    except Exception:
        pass
    cur = cx.cursor(); cur.arraysize = 5000
    own = [up(o) for o in owners]
    ob = ','.join(f':o{i}' for i in range(len(own))); bind = {f'o{i}': o for i, o in enumerate(own)}
    lk = ''
    if likes:
        lk = ' and (' + ' or '.join(f't.table_name like :l{i}' for i in range(len(likes))) + ')'
        bind.update({f'l{i}': up(x) for i, x in enumerate(likes)})
    tabs = {}
    cur.execute(f"select t.owner, t.table_name, c.comments from all_tables t left join all_tab_comments c on c.owner = t.owner and c.table_name = t.table_name"
                f" where t.owner in ({ob}) and t.nested = 'NO' and t.secondary = 'N' and t.table_name not like 'BIN$%'{lk} order by t.owner, t.table_name", bind)
    for o, t, cm in cur:
        tabs[t] = {'owner': o, 'comment': cm or '', 'cols': [], 'pk': [], 'fks': []}
    cur.execute(f"select t.table_name, t.column_id, t.column_name, t.data_type, t.char_length, t.char_used, t.data_precision, t.data_scale, t.data_length, t.nullable, t.data_default, c.comments"
                f" from all_tab_columns t left join all_col_comments c on c.owner = t.owner and c.table_name = t.table_name and c.column_name = t.column_name"
                f" where t.owner in ({ob}){lk} order by t.table_name, t.column_id", bind)
    for tn, cid, cn, dt, clen, cused, prec, scale, dlen, nul, dflt, cm in cur:
        if tn not in tabs:
            continue  # 뷰 컬럼
        tabs[tn]['cols'].append({'id': cid, 'name': cn, 'type': col_type(dt, clen, cused, prec, scale, dlen), 'nullable': nul == 'Y',
                                 'default': (str(dflt).strip() if dflt is not None else ''), 'comment': cm or ''})
    cur.execute(f"select c.table_name, c.constraint_name, c.constraint_type, c.r_owner, c.r_constraint_name, cc.column_name, cc.position"
                f" from all_constraints c join all_cons_columns cc on cc.owner = c.owner and cc.constraint_name = c.constraint_name and cc.table_name = c.table_name"
                f" where c.owner in ({ob}) and c.constraint_type in ('P','R'){lk.replace('t.table_name', 'c.table_name')} order by c.table_name, c.constraint_name, cc.position", bind)
    cons = {}
    for tn, cn, ct, rown, rcn, col, pos in cur:
        cons.setdefault((tn, cn), {'type': ct, 'r': (rown, rcn), 'cols': []})['cols'].append(col)
    rmap = {}
    if any(v['type'] == 'R' for v in cons.values()):
        cur.execute(f"select c.owner, c.constraint_name, c.table_name, cc.column_name from all_constraints c join all_cons_columns cc on cc.owner = c.owner and cc.constraint_name = c.constraint_name"
                    f" where c.constraint_type in ('P','U') and c.owner in (select distinct r_owner from all_constraints where owner in ({ob}) and constraint_type = 'R') order by c.owner, c.constraint_name, cc.position",
                    {k: v for k, v in bind.items() if k.startswith('o')})
        for o, cn, tn, col in cur:
            rmap.setdefault((o, cn), {'table': tn, 'cols': []})['cols'].append(col)
    for (tn, cn), v in cons.items():
        if tn not in tabs:
            continue
        if v['type'] == 'P':
            tabs[tn]['pk'] = v['cols']; tabs[tn]['pkName'] = cn
        else:
            r = rmap.get(v['r'], {'table': '', 'cols': []})
            tabs[tn]['fks'].append({'name': cn, 'cols': v['cols'], 'rtable': r['table'], 'rcols': r['cols']})
    cx.close()
    return {'source': f'db:{conn}', 'owners': own, 'like': likes or [], 'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'tables': tabs}

# ── 모델 읽기 ──
HEAD = {  # 표 머리 이름(여러 이름 허용). --map 으로 더할 수 있음
    'table': ['테이블명', '테이블', 'TABLE_NAME', 'TABLE', '엔터티물리명', '테이블물리명', '물리테이블명'],
    'tcomment': ['테이블한글명', '테이블논리명', '엔터티명', '엔터티논리명', 'TABLE_COMMENT', '논리테이블명'],
    'column': ['컬럼명', 'COLUMN_NAME', 'COLUMN', '속성물리명', '컬럼물리명', '물리컬럼명'],
    'ccomment': ['컬럼한글명', '컬럼논리명', '속성명', '속성논리명', 'COLUMN_COMMENT', '논리컬럼명'],
    'type': ['데이터타입', '타입', 'DATA_TYPE', 'TYPE', '도메인데이터타입'],
    'nullable': ['NULL여부', 'NULL', 'NULLABLE', '널여부', 'NOT NULL'],
    'pk': ['PK', 'PK여부', '기본키'],
    'fk': ['FK참조', 'FK', 'FK여부', '참조'],
    'default': ['기본값', 'DEFAULT', '디폴트'],
    'order': ['컬럼순서', '순서', 'COLUMN_ID', 'NO'],
}

def _yes(v):
    s = str(v or '').strip().upper()
    return s in ('Y', 'YES', 'TRUE', '1', 'O', 'PK', 'V', '●', '○')

def _rows_table(rows, extra_map=None):
    hm = {k: [x.upper() for x in v] for k, v in HEAD.items()}
    for k, v in (extra_map or {}).items():
        hm.setdefault(k, []).extend([str(x).upper() for x in (v if isinstance(v, list) else [v])])
    hi = None; idx = {}
    for i, r in enumerate(rows[:20]):
        cells = [str(c or '').strip().upper().replace(' ', '') for c in r]
        got = {}
        for k, names in hm.items():
            for j, c in enumerate(cells):
                if c and c in [n.replace(' ', '') for n in names]:
                    got.setdefault(k, j)
        if 'table' in got and 'column' in got:
            hi = i; idx = got; break
    if hi is None:
        raise ValueError('표 머리(테이블명, 컬럼명)를 찾지 못함. --map 으로 머리 이름을 알려줌')
    g = lambda r, k: (str(r[idx[k]]).strip() if k in idx and idx[k] < len(r) and r[idx[k]] is not None else '')
    tabs = {}; cur_t = ''
    for r in rows[hi + 1:]:
        tn = up(g(r, 'table')) or cur_t  # 병합 셀(테이블명 첫 행만)
        cn = up(g(r, 'column'))
        if not tn or not cn:
            continue
        cur_t = tn
        t = tabs.setdefault(tn, {'owner': '', 'comment': '', 'cols': [], 'pk': [], 'fks': []})
        if g(r, 'tcomment') and not t['comment']:
            t['comment'] = g(r, 'tcomment')
        nl = g(r, 'nullable').upper()
        nullable = nl not in ('N', 'NO', 'NOT NULL', 'NOTNULL', 'FALSE', '0')
        t['cols'].append({'id': len(t['cols']) + 1, 'name': cn, 'type': g(r, 'type'), 'nullable': nullable, 'default': g(r, 'default'), 'comment': g(r, 'ccomment')})
        if _yes(g(r, 'pk')):
            t['pk'].append(cn)
        fk = g(r, 'fk')
        if fk and not _yes(fk):  # 'TB_X.COL' 형식만 FK 로 읽음
            m = re.match(r'^\s*"?([\w$#]+)"?\s*[.(]\s*"?([\w$#]+)', fk)
            if m:
                t['fks'].append({'name': '', 'cols': [cn], 'rtable': up(m.group(1)), 'rcols': [up(m.group(2))]})
    for t in tabs.values():  # 같은 참조 테이블 FK 컬럼 묶음
        merged = {}
        for f in t['fks']:
            m = merged.setdefault(f['rtable'], {'name': '', 'cols': [], 'rtable': f['rtable'], 'rcols': []})
            m['cols'] += f['cols']; m['rcols'] += f['rcols']
        t['fks'] = list(merged.values())
    return tabs

def _split_top(s):
    out, depth, cur = [], 0, ''
    for ch in s:
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ',' and depth == 0:
            out.append(cur); cur = ''
        else:
            cur += ch
    if cur.strip():
        out.append(cur)
    return out

def _cols_of(s):
    return [up(x) for x in s.split(',') if x.strip()]

def read_sql(text):
    """DA# 등에서 내보낸 Oracle DDL. CREATE TABLE, PRIMARY KEY, FOREIGN KEY, COMMENT ON 을 읽음"""
    txt = re.sub(r'--[^\n]*', '', text); txt = re.sub(r'/\*.*?\*/', '', txt, flags=re.S)
    name = r'(?:"?[\w$#]+"?\.)?"?([\w$#]+)"?'
    tabs = {}
    for m in re.finditer(r'CREATE\s+(?:GLOBAL\s+TEMPORARY\s+)?TABLE\s+' + name + r'\s*\(', txt, flags=re.I):
        tn = up(m.group(1)); i = m.end(); depth = 1; j = i
        while j < len(txt) and depth:
            if txt[j] == '(':
                depth += 1
            elif txt[j] == ')':
                depth -= 1
            j += 1
        body = txt[i:j - 1]
        t = tabs.setdefault(tn, {'owner': '', 'comment': '', 'cols': [], 'pk': [], 'fks': []})
        for part in _split_top(body):
            p = part.strip()
            if not p:
                continue
            pm = re.match(r'(?:CONSTRAINT\s+"?([\w$#]+)"?\s+)?PRIMARY\s+KEY\s*\(([^)]*)\)', p, flags=re.I)
            fm = re.match(r'(?:CONSTRAINT\s+"?([\w$#]+)"?\s+)?FOREIGN\s+KEY\s*\(([^)]*)\)\s*REFERENCES\s+' + name + r'\s*\(([^)]*)\)', p, flags=re.I)
            if pm:
                t['pk'] = _cols_of(pm.group(2)); continue
            if fm:
                t['fks'].append({'name': up(fm.group(1)), 'cols': _cols_of(fm.group(2)), 'rtable': up(fm.group(3)), 'rcols': _cols_of(fm.group(4))}); continue
            if re.match(r'(CONSTRAINT|UNIQUE|CHECK)\b', p, flags=re.I):
                continue
            cm = re.match(r'"?([\w$#]+)"?\s+([A-Za-z0-9_]+(?:\s*\([^)]*\))?(?:\s+(?:BYTE|CHAR))?)(.*)$', p, flags=re.S)
            if not cm:
                continue
            rest = cm.group(3)
            dm = re.search(r'DEFAULT\s+(.+?)(?=\s+(?:NOT\s+NULL|NULL|CONSTRAINT|PRIMARY|ENABLE)\b|$)', rest, flags=re.I | re.S)
            t['cols'].append({'id': len(t['cols']) + 1, 'name': up(cm.group(1)), 'type': cm.group(2).strip(), 'nullable': not re.search(r'NOT\s+NULL', rest, flags=re.I),
                              'default': dm.group(1).strip() if dm else '', 'comment': ''})
            if re.search(r'PRIMARY\s+KEY', rest, flags=re.I):
                t['pk'].append(up(cm.group(1)))
    for m in re.finditer(r'ALTER\s+TABLE\s+' + name + r'\s+ADD\s+(?:CONSTRAINT\s+"?([\w$#]+)"?\s+)?(PRIMARY\s+KEY|FOREIGN\s+KEY)\s*\(([^)]*)\)(?:\s*REFERENCES\s+' + name + r'\s*\(([^)]*)\))?', txt, flags=re.I):
        tn = up(m.group(1)); t = tabs.get(tn)
        if not t:
            continue
        if m.group(3).upper().startswith('PRIMARY'):
            t['pk'] = _cols_of(m.group(4))
        elif m.group(5):
            t['fks'].append({'name': up(m.group(2)), 'cols': _cols_of(m.group(4)), 'rtable': up(m.group(5)), 'rcols': _cols_of(m.group(6) or '')})
    for m in re.finditer(r"COMMENT\s+ON\s+TABLE\s+" + name + r"\s+IS\s+'((?:[^']|'')*)'", txt, flags=re.I):
        t = tabs.get(up(m.group(1)))
        if t:
            t['comment'] = m.group(2).replace("''", "'")
    for m in re.finditer(r"COMMENT\s+ON\s+COLUMN\s+(?:\"?[\w$#]+\"?\.)?\"?([\w$#]+)\"?\.\"?([\w$#]+)\"?\s+IS\s+'((?:[^']|'')*)'", txt, flags=re.I):
        t = tabs.get(up(m.group(1)))
        if t:
            for c in t['cols']:
                if c['name'] == up(m.group(2)):
                    c['comment'] = m.group(3).replace("''", "'")
    return tabs

def read_model(path, extra_map=None):
    ext = os.path.splitext(path)[1].lower()
    if ext == '.json':
        j = json.load(open(path, encoding='utf-8-sig')); return j.get('tables', j)
    if ext in ('.sql', '.ddl', '.txt'):
        raw = open(path, 'rb').read()
        for enc in ('utf-8-sig', 'cp949'):
            try:
                return read_sql(raw.decode(enc))
            except UnicodeDecodeError:
                continue
        return read_sql(raw.decode('utf-8', 'replace'))
    if ext == '.csv':
        raw = open(path, 'rb').read(); text = None
        for enc in ('utf-8-sig', 'cp949'):
            try:
                text = raw.decode(enc); break
            except UnicodeDecodeError:
                continue
        return _rows_table(list(csv.reader((text or raw.decode('utf-8', 'replace')).splitlines())), extra_map)
    if ext in ('.xlsx', '.xlsm'):
        import openpyxl
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True); tabs = {}; errs = []
        for ws in wb.worksheets:  # 시트 전부 읽음(테이블별 시트 형식 포함)
            try:
                for k, v in _rows_table([list(r) for r in ws.iter_rows(values_only=True)], extra_map).items():
                    tabs.setdefault(k, v)
            except ValueError as e:
                errs.append(f'{ws.title}: {e}')
        if not tabs:
            raise ValueError('; '.join(errs) or '읽은 테이블 0개')
        return tabs
    raise ValueError(f'모델 형식 미지원: {ext} (.sql .ddl .csv .xlsx .json)')

# ── 내보내기 ──
def q(s):
    return "'" + str(s or '').replace("'", "''") + "'"

def write_export(snap, out, name):
    os.makedirs(out, exist_ok=True); tabs = snap['tables']; base = os.path.join(out, name)
    L = [f'-- ERD 자료 {name} · {snap["source"]} · {",".join(snap["owners"])} · {snap["at"]} · 테이블 {len(tabs)}개', '']
    fk_lines = []
    for tn in sorted(tabs):
        t = tabs[tn]; own = t.get('owner') or ''
        full = f'{own}.{tn}' if own else tn
        cols = [f'  {c["name"]} {c["type"]}' + (f' DEFAULT {c["default"]}' if c.get('default') else '') + ('' if c.get('nullable', True) else ' NOT NULL') for c in t['cols']]
        if t.get('pk'):
            cols.append(f'  CONSTRAINT {t.get("pkName") or ("PK_" + tn)[:128]} PRIMARY KEY ({", ".join(t["pk"])})')
        L += [f'CREATE TABLE {full} (', ',\n'.join(cols), ');']
        if t.get('comment'):
            L.append(f'COMMENT ON TABLE {full} IS {q(t["comment"])};')
        for c in t['cols']:
            if c.get('comment'):
                L.append(f'COMMENT ON COLUMN {full}.{c["name"]} IS {q(c["comment"])};')
        L.append('')
        for f in t.get('fks', []):
            ro = tabs.get(f['rtable'], {}).get('owner') or own
            fk_lines.append(f'ALTER TABLE {full} ADD CONSTRAINT {f["name"] or "FK_" + tn} FOREIGN KEY ({", ".join(f["cols"])}) REFERENCES {ro + "." if ro else ""}{f["rtable"]} ({", ".join(f["rcols"])});')
    if fk_lines:
        L += ['-- FK', *fk_lines, '']
    open(base + '_model.sql', 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
    with open(base + '_columns.csv', 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh); w.writerow(['테이블명', '테이블한글명', '컬럼순서', '컬럼명', '컬럼한글명', '데이터타입', 'NULL여부', '기본값', 'PK', 'FK참조'])
        for tn in sorted(tabs):
            t = tabs[tn]; fkm = {}
            for f in t.get('fks', []):
                for a, b in zip(f['cols'], f['rcols'] or [''] * len(f['cols'])):
                    fkm[a] = f'{f["rtable"]}.{b}'
            for c in t['cols']:
                w.writerow([tn, t.get('comment', ''), c.get('id', ''), c['name'], c.get('comment', ''), c['type'], 'Y' if c.get('nullable', True) else 'N', c.get('default', ''), 'Y' if c['name'] in t.get('pk', []) else '', fkm.get(c['name'], '')])
    json.dump(snap, open(base + '_snapshot.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ncol = sum(len(t['cols']) for t in tabs.values()); nfk = sum(len(t.get('fks', [])) for t in tabs.values())
    return {'ok': True, 'tables': len(tabs), 'columns': ncol, 'fks': nfk, 'files': [base + '_model.sql', base + '_columns.csv', base + '_snapshot.json']}

# ── 비교 ──
KIND = {
    'TABLE_ONLY_MODEL': 'ERD 에만 있는 테이블(DB 미생성)', 'TABLE_ONLY_DB': 'DB 에만 있는 테이블(ERD 누락)',
    'COL_ONLY_MODEL': 'ERD 에만 있는 컬럼', 'COL_ONLY_DB': 'DB 에만 있는 컬럼(ERD 누락)',
    'TYPE_DIFF': '타입, 길이 다름', 'NULL_DIFF': 'NULL 여부 다름', 'PK_DIFF': 'PK 다름',
    'FK_ONLY_MODEL': 'ERD 에만 있는 FK(DB 미생성)', 'FK_ONLY_DB': 'DB 에만 있는 FK(ERD 누락)',
    'TCOMMENT_DB_EMPTY': '테이블 코멘트 DB 비어 있음', 'TCOMMENT_MODEL_EMPTY': '테이블 한글명 ERD 비어 있음', 'TCOMMENT_DIFF': '테이블 한글명 다름',
    'CCOMMENT_DB_EMPTY': '컬럼 코멘트 DB 비어 있음', 'CCOMMENT_MODEL_EMPTY': '컬럼 한글명 ERD 비어 있음', 'CCOMMENT_DIFF': '컬럼 한글명 다름',
}

def diff(model, db):
    """같은 테이블은 컬럼, PK, FK, 코멘트 비교. 한쪽에만 있는 테이블은 전부 적음"""
    F = []
    add = lambda k, t, c='', m='', d='': F.append({'key': f'erd:{k}:{t}' + (f'.{c}' if c else ''), 'kind': k, 'kindKo': KIND[k], 'table': t, 'column': c, 'model': m, 'db': d})
    mt = {up(k): v for k, v in model.items()}; dt = {up(k): v for k, v in db.items()}
    for t in sorted(set(mt) - set(dt)):
        add('TABLE_ONLY_MODEL', t, m=mt[t].get('comment', ''))
    for t in sorted(set(dt) - set(mt)):
        add('TABLE_ONLY_DB', t, d=dt[t].get('comment', ''))
    for t in sorted(set(mt) & set(dt)):
        a, b = mt[t], dt[t]
        ac = {up(c['name']): c for c in a.get('cols', [])}; bc = {up(c['name']): c for c in b.get('cols', [])}
        for c in [x for x in ac if x not in bc]:
            add('COL_ONLY_MODEL', t, c, m=ac[c].get('type', ''))
        for c in [x for x in bc if x not in ac]:
            add('COL_ONLY_DB', t, c, d=bc[c].get('type', ''))
        for c in [x for x in ac if x in bc]:
            x, y = ac[c], bc[c]
            if x.get('type') and norm_type(x['type']) != norm_type(y.get('type')):
                add('TYPE_DIFF', t, c, x['type'], y.get('type', ''))
            if bool(x.get('nullable', True)) != bool(y.get('nullable', True)):
                add('NULL_DIFF', t, c, 'NULL' if x.get('nullable', True) else 'NOT NULL', 'NULL' if y.get('nullable', True) else 'NOT NULL')
            xc, yc = str(x.get('comment') or '').strip(), str(y.get('comment') or '').strip()
            if xc and not yc:
                add('CCOMMENT_DB_EMPTY', t, c, xc, '')
            elif yc and not xc:
                add('CCOMMENT_MODEL_EMPTY', t, c, '', yc)
            elif xc and yc and xc != yc:
                add('CCOMMENT_DIFF', t, c, xc, yc)
        ap, bp = [up(x) for x in a.get('pk', [])], [up(x) for x in b.get('pk', [])]
        if ap != bp and (ap or bp):
            add('PK_DIFF', t, '', ','.join(ap), ','.join(bp))
        fk = lambda f: (tuple(up(x) for x in f.get('cols', [])), up(f.get('rtable')))
        af, bf = {fk(f): f for f in a.get('fks', [])}, {fk(f): f for f in b.get('fks', [])}
        for k in [x for x in af if x not in bf]:
            add('FK_ONLY_MODEL', t, ','.join(k[0]), f'→ {k[1]}', '')
        for k in [x for x in bf if x not in af]:
            add('FK_ONLY_DB', t, ','.join(k[0]), '', f'→ {k[1]}')
        xc, yc = str(a.get('comment') or '').strip(), str(b.get('comment') or '').strip()
        if xc and not yc:
            add('TCOMMENT_DB_EMPTY', t, '', xc, '')
        elif yc and not xc:
            add('TCOMMENT_MODEL_EMPTY', t, '', '', yc)
        elif xc and yc and xc != yc:
            add('TCOMMENT_DIFF', t, '', xc, yc)
    cnt = {}
    for f in F:
        cnt[f['kind']] = cnt.get(f['kind'], 0) + 1
    return {'counts': cnt, 'findings': F, 'modelTables': len(mt), 'dbTables': len(dt), 'bothTables': len(set(mt) & set(dt))}

def write_diff(res, out, model_path, db_src):
    os.makedirs(out, exist_ok=True)
    res = dict(res, model=model_path, db=db_src, at=datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
    json.dump(res, open(os.path.join(out, 'erd_diff.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    L = [f'# ERD 보완 점검 {res["at"]}', '', f'- ERD 모델: {model_path} (테이블 {res["modelTables"]}개)', f'- DB: {db_src} (테이블 {res["dbTables"]}개, 같은 테이블 {res["bothTables"]}개)',
         f'- 차이 {len(res["findings"])}건', '', '| 구분 | 건수 |', '|---|---:|']
    L += [f'| {KIND[k]} | {res["counts"][k]} |' for k in KIND if k in res['counts']]
    for k in KIND:
        rows = [f for f in res['findings'] if f['kind'] == k]
        if not rows:
            continue
        L += ['', f'## {KIND[k]} ({len(rows)}건)', '', '| 테이블 | 컬럼 | ERD | DB |', '|---|---|---|---|']
        L += [f'| {f["table"]} | {f["column"]} | {str(f["model"]).replace("|", "/")} | {str(f["db"]).replace("|", "/")} |' for f in rows]
    open(os.path.join(out, 'erd_diff.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')
    return res

def main(argv=None):
    ap = argparse.ArgumentParser(description='DBA Role ERD(DA#) 자료 생성, 보완 점검')
    sp = ap.add_subparsers(dest='cmd', required=True)
    e = sp.add_parser('export'); e.add_argument('--conn', default='tobe'); e.add_argument('--owner', default='SCM_MGR'); e.add_argument('--like', default='')
    e.add_argument('--name', default='ERD'); e.add_argument('--out', required=True); e.add_argument('--db-snapshot', default='')
    d = sp.add_parser('diff'); d.add_argument('--model', required=True); d.add_argument('--conn', default='tobe'); d.add_argument('--owner', default='SCM_MGR'); d.add_argument('--like', default='')
    d.add_argument('--out', required=True); d.add_argument('--db-snapshot', default=''); d.add_argument('--map', default='', help='표 머리 이름 JSON 예 {"table":["엔터티"]}')
    a = ap.parse_args(argv)
    likes = [x.strip() for x in a.like.split(',') if x.strip()]; owners = [x.strip() for x in a.owner.split(',') if x.strip()]
    try:
        if a.db_snapshot:
            snap = json.load(open(a.db_snapshot, encoding='utf-8-sig')); src = f'snapshot:{a.db_snapshot}'
        else:
            snap = read_db(a.conn, owners, likes); src = f'db:{a.conn} {",".join(owners)}' + (f' like {",".join(likes)}' if likes else '')
        if a.cmd == 'export':
            snap.setdefault('source', src); snap.setdefault('owners', owners); snap.setdefault('at', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
            r = write_export(snap, a.out, a.name)
        else:
            model = read_model(a.model, json.loads(a.map) if a.map else None)
            res = write_diff(diff(model, snap['tables']), a.out, a.model, src)
            r = {'ok': True, 'total': len(res['findings']), 'counts': res['counts'], 'modelTables': res['modelTables'], 'dbTables': res['dbTables'], 'bothTables': res['bothTables'],
                 'files': [os.path.join(a.out, 'erd_diff.json'), os.path.join(a.out, 'erd_diff.md')]}
    except Exception as ex:
        r = {'ok': False, 'error': f'{type(ex).__name__}: {str(ex)[:300]}'}
    print(json.dumps(r, ensure_ascii=False))
    return 0 if r.get('ok') else 1

if __name__ == '__main__':
    sys.exit(main())
