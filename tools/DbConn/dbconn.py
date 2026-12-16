# -*- coding: utf-8 -*-
"""
dbconn — NSCM DB 접속정보 레지스트리 (비밀번호는 절대 출력/저장하지 않는다)

  설정  : dbconn.json  (접속 '이름' → .env 키 접두어).  실제 값은 envFile(.env.asis) 의 <PREFIX>_<KEY>
  사용  : from dbconn import connect, describe
          with connect('tobe') as cx: ...
  드라이버: oracle → python-oracledb(thin, Oracle Client 불필요)   mssql → pyodbc(ODBC Driver 17) 또는 pymssql
  설치  : pip install oracledb pyodbc      (pymssql 은 pyodbc 가 없을 때만)
"""
import sys as _sys
try: _sys.stdout.reconfigure(encoding='utf-8', errors='replace'); _sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
# 2026-12-03 VMO 20261202234728_SELF: 프로젝트 루트, 도구 폴더 = tools/Harness/vibe_ctx.py(NSCM = 종전 tools/DbConn/../.. 값). import 실패 = 종전 계산
_HARNESS_DIR = os.path.join(os.path.dirname(HERE), 'Harness')
try:
    if _HARNESS_DIR not in sys.path:
        sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    ROOT = _vc.project_root()
    TOOLS = _vc.tools_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
    TOOLS = os.path.dirname(HERE)
CFG_PATH = os.environ.get('DBCONN_JSON', os.path.join(TOOLS, 'DbConn', 'dbconn.json'))


def load_cfg(path=CFG_PATH):
    """dbconn.json 읽기. envFile, outDir 가 상대 경로면 프로젝트 루트 기준(절대 경로는 그대로)"""
    with open(path, encoding='utf-8-sig') as f:
        cfg = json.load(f)
    for k in ('envFile', 'outDir'):
        v = cfg.get(k)
        if isinstance(v, str) and v and not os.path.isabs(v):
            cfg[k] = os.path.join(ROOT, v)
    return cfg


def load_env(env_file):
    """KEY=VALUE 파일 파싱. 주석(#)·빈 줄 무시. 따옴표 제거. 이미 설정된 OS 환경변수가 우선."""
    env = {}
    if not os.path.exists(env_file):
        return env
    with open(env_file, encoding='utf-8-sig') as f:
        for line in f:
            s = line.strip()
            if not s or s.startswith('#') or '=' not in s:
                continue
            k, v = s.split('=', 1)
            k, v = k.strip(), v.strip()
            if len(v) >= 2 and v[0] == v[-1] and v[0] in '"\'':
                v = v[1:-1]
            env[k] = os.environ.get(k, v)
    return env


def resolve(name, cfg=None):
    """접속 이름 → dict(type, host, port, database/service, user, password, driver, schema). 누락 키는 KeyError."""
    cfg = cfg or load_cfg()
    c = cfg['connections'][name]
    env = load_env(cfg['envFile'])
    p = c['envPrefix']
    out = {'name': name, 'type': c['type'], 'title': c.get('title', name), 'schema': c.get('schema'), 'readOnly': c.get('readOnly', False)}
    missing = []
    for field, key in c['keys'].items():
        k = f'{p}_{key}'
        if k in env:
            out[field] = env[k]
        elif field in ('driver',):
            out[field] = None
        else:
            missing.append(k)
    if missing:
        raise KeyError(f"{cfg['envFile']} 에 {', '.join(missing)} 가 없습니다")
    return out


def describe(name, cfg=None):
    """로그/리포트용 — 비밀번호 제외."""
    r = resolve(name, cfg)
    target = r.get('service') or r.get('database')
    return f"{r['title']} [{r['type']}] {r['user']}@{r['host']}:{r['port']}/{target}"


def query_limit_s(write=False, limit=None):
    """조회 1번 상한 초(2026-12-05 VMO 20261205202752_SELF · 사용자 지시 R418 '5분 넘으면 오류, 무한정 기다리지 않음').
    write=True 또는 limit=0 = 0(상한 없음). limit 미지정 = tools/Harness/verify/query_limit.LIMIT_S(QUERY_LIMIT_S, 기본 300).
    초과 판정, 기록은 query_limit.is_timeout, record 를 그대로 씀"""
    if write or limit == 0:
        return 0
    if limit:
        return int(limit)
    try:
        _vdir = os.path.join(TOOLS, 'Harness', 'verify')
        if _vdir not in sys.path:
            sys.path.append(_vdir)
        import query_limit as _ql
        return int(_ql.LIMIT_S)
    except Exception:
        return int(os.environ.get('QUERY_LIMIT_S') or os.environ.get('DIFF_QTIMEOUT') or 300)


def connect(name, cfg=None, write=False, limit=None):
    r = resolve(name, cfg)
    if r['readOnly'] and write:
        raise PermissionError(f"'{name}' 은 readOnly 접속입니다")
    lim = query_limit_s(write, limit)
    if r['type'] == 'oracle':
        import oracledb
        dsn = f"{r['host']}:{r['port']}/{r['service']}"
        cx = oracledb.connect(user=r['user'], password=r['password'], dsn=dsn)
        try:
            with cx.cursor() as cur:
                cur.execute("ALTER SESSION SET NLS_DATE_FORMAT='YYYY-MM-DD HH24:MI:SS'")
                if r.get('schema'):
                    cur.execute(f"ALTER SESSION SET CURRENT_SCHEMA={r['schema']}")
        except Exception:
            pass
        if lim:
            try:
                cx.call_timeout = lim * 1000
            except Exception:
                pass
        return cx
    if r['type'] == 'mssql':
        try:
            import pyodbc
            drv = r.get('driver') or 'ODBC Driver 17 for SQL Server'
            cs = (f"DRIVER={{{drv}}};SERVER={r['host']},{r['port']};DATABASE={r['database']};"
                  f"UID={r['user']};PWD={r['password']};TrustServerCertificate=yes;Encrypt=no")
            cx = pyodbc.connect(cs, timeout=15)
            if lim:
                try:
                    cx.timeout = lim
                except Exception:
                    pass
            return cx
        except ImportError:
            import pymssql
            # 2026-12-16(20261213090746_SELF): pyodbc 와 같이 조회 1번 상한(lim 초)을 pymssql timeout 으로 넘김. 0 = 상한 없음
            return pymssql.connect(server=r['host'], port=int(r['port']), database=r['database'],
                                   user=r['user'], password=r['password'], login_timeout=15,
                                   timeout=int(lim or 0))
    raise ValueError(f"unknown type {r['type']}")


def mask(text, cfg=None):
    """문자열 안에 비밀번호가 섞여 들어갔을 때 치환(예외 메시지 출력용)."""
    cfg = cfg or load_cfg()
    env = load_env(cfg['envFile'])
    for k, v in env.items():
        if re.search(r'(PASS|PWD|PASSWORD)', k, re.I) and v and v in text:
            text = text.replace(v, '***')
    return text


def write_csv(path, cursor, header=None, lower_header=True):
    """커서 결과 → CSV(UTF-8 BOM, Excel 호환). 반환: 행 수"""
    import csv
    cols = header or [d[0] for d in cursor.description]
    if lower_header and not header:
        cols = [c.lower() for c in cols]
    os.makedirs(os.path.dirname(path), exist_ok=True)
    n = 0
    # 2026-11-06(동시 실행 영향 차단): 커서를 받는 동안(수 초) 반쯤 쓰인 CSV 를 다른 화면 실행(gen-e2e·검증엔진)이 읽지 않게
    #   임시 파일에 다 쓴 뒤 원자 교체(os.replace). Windows 에서 다른 프로세스가 잠깐 열고 있으면(PermissionError) 0.25초 간격 최대 10초 재시도
    tmp = f'{path}.{os.getpid()}.tmp'
    try:
        with open(tmp, 'w', newline='', encoding='utf-8-sig') as f:
            w = csv.writer(f)
            w.writerow(cols)
            for row in cursor:
                w.writerow(['' if v is None else (v.read() if hasattr(v, 'read') else v) for v in row])
                n += 1
        import time
        for i in range(41):
            try:
                os.replace(tmp, path)
                break
            except PermissionError:
                if i == 40:
                    raise
                time.sleep(0.25)
    finally:
        if os.path.exists(tmp):
            try:
                os.remove(tmp)
            except OSError:
                pass
    return n


if __name__ == '__main__':
    cfg = load_cfg()
    for n in cfg['connections']:
        try:
            print(describe(n, cfg))
        except Exception as e:
            print(f"{n}: 설정 오류 — {mask(str(e), cfg)}")
