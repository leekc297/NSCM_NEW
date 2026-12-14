# -*- coding: utf-8 -*-
"""mssql 팩 계약 asisDb(tools/packs/contract_v1.json) 감쌈.

connect     = tools/DbConn/dbconn.py connect(write 기본 False). 접속 종류가 mssql 이 아니면 ValueError
listObjects = sys.objects 조회. 조회문은 SELECT 만 보냄(_select 가 SELECT 아닌 문장을 막음)
spSource    = sys.sql_modules 조회. 원문이 없으면 None(계약 missing_rule = 미검증)
execLog     = Doc/asislive/<화면ID>/run_*/calls.json 읽기(AS-IS 실측 asis_live_run.py 가 DbProfile 로그에서 만든 기록).
              overlap.json 있는 폴더는 다른 화면 호출이 섞여 뺌(asis_live_overlap.py). 기록 파일이 없으면 None(미검증)
DB 쓰기 호출 없음.
"""
import glob
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
_DBCONN_DIR = os.path.abspath(os.path.join(HERE, '..', '..', '..', 'DbConn'))
if _DBCONN_DIR not in sys.path:
    sys.path.append(_DBCONN_DIR)
import dbconn  # noqa: E402

TYPE_MAP = {
    'SP': ('P',),
    'TABLE': ('U',),
    'VIEW': ('V',),
    'FUNCTION': ('FN', 'IF', 'TF'),
}
_SELECT_ONLY = re.compile(r'^\s*(SELECT|WITH)\b', re.I)
_WRITE_WORD = re.compile(r'\b(INSERT|UPDATE|DELETE|MERGE|TRUNCATE|DROP|ALTER|CREATE|EXEC|EXECUTE|GRANT|REVOKE)\b', re.I)


def resolve(profile='asis', cfg=None):
    return dbconn.resolve(profile, cfg)


def describe(profile='asis', cfg=None):
    return dbconn.describe(profile, cfg)


def mask(text, cfg=None):
    return dbconn.mask(text, cfg)


def connect(profile='asis', cfg=None, write=False):
    r = dbconn.resolve(profile, cfg)
    if r['type'] != 'mssql':
        raise ValueError(f"'{profile}' 접속 종류 {r['type']} 는 mssql 팩 대상 아님")
    return dbconn.connect(profile, cfg, write=write)


def _select(conn, sql, args=()):
    if not _SELECT_ONLY.match(sql) or _WRITE_WORD.search(sql):
        raise PermissionError('mssql 팩은 SELECT 조회만 보냄: ' + sql.strip().split('\n')[0][:80])
    cur = conn.cursor()
    if not args:
        cur.execute(sql)
    elif type(conn).__module__.split('.')[0] == 'pymssql':
        # dbconn.connect 는 pyodbc 가 없으면 pymssql 로 접속함. pymssql 인자 자리 = %s, 인자 = 튜플 1개
        cur.execute(sql.replace('%', '%%').replace('?', '%s'), tuple(args))
    else:
        cur.execute(sql, *args)
    return cur.fetchall()


def listObjects(conn, type='SP', filter=None):
    codes = TYPE_MAP.get(str(type).upper())
    if not codes:
        raise ValueError(f'type {type} 는 SP, TABLE, VIEW, FUNCTION 중 1개가 아님')
    sql = ("SELECT SCHEMA_NAME(o.schema_id), o.name, o.type, o.modify_date FROM sys.objects o "
           f"WHERE o.type IN ({', '.join('?' for _ in codes)})")
    args = list(codes)
    if filter:
        sql += " AND o.name LIKE ?"
        args.append(filter)
    sql += " ORDER BY o.name"
    out = []
    for row in _select(conn, sql, args):
        out.append({'name': row[1], 'schema': row[0], 'type': str(type).upper(),
                    'modified': str(row[3]) if row[3] is not None else None})
    return out


def spSource(conn, name):
    full = name if '.' in name else f'dbo.[{name}]'
    rows = _select(conn, "SELECT m.definition FROM sys.sql_modules m WHERE m.object_id = OBJECT_ID(?)", [full])
    if not rows or rows[0][0] is None:
        return None
    return rows[0][0]


def _asislive_root():
    try:
        harness = os.path.abspath(os.path.join(HERE, '..', '..', '..', 'Harness'))
        if harness not in sys.path:
            sys.path.append(harness)
        import vibe_ctx
        return os.path.join(vibe_ctx.project_root(), 'Doc', 'asislive')
    except Exception:
        return os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', 'Doc', 'asislive'))


def execLog(conn, screen, from_=None, to=None, root=None):
    """conn 은 계약 인자라 받기만 함(기록 원천 = 실측 폴더 파일). from_, to = 'YYYY-MM-DD HH:MM:SS' 앞부분 문자열 비교"""
    base = os.path.join(root or _asislive_root(), screen)
    files = sorted(glob.glob(os.path.join(base, 'run_*', 'calls.json')))
    if not files:
        return None
    out = []
    for f in files:
        if os.path.exists(os.path.join(os.path.dirname(f), 'overlap.json')):
            continue
        try:
            with open(f, encoding='utf-8') as fh:
                j = json.load(fh)
        except (OSError, ValueError):
            continue
        calls = j if isinstance(j, list) else (j or {}).get('calls') or []
        for c in calls:
            at = str(c.get('at') or '')
            if from_ and at < str(from_):
                continue
            if to and at > str(to):
                continue
            out.append({'sp': c.get('sp'), 'params': c.get('params') or {}, 'at': at, 'ms': c.get('ms'),
                        'run': os.path.basename(os.path.dirname(f))})
    out.sort(key=lambda x: x['at'])
    return out
