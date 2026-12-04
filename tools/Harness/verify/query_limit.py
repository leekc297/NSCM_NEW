# -*- coding: utf-8 -*-
"""조회 시간 상한(2026-12-03 사용자 지시 '조회 시 5분 이상 소요되는 것이 있으면 오류로 판정하고 조치대상으로 설정 · 무한정 기다리면 안 됨')

CheckList 도구가 화면 조회 프로시저를 DB 에서 다시 실행할 때 한 번에 300초(QUERY_LIMIT_S, 종전 DIFF_QTIMEOUT 도 읽음)를 넘기지 않는다.
  apply(ct=Oracle 연결, ca=MSSQL 연결)   = 연결에 상한 설정(oracledb call_timeout ms · pyodbc timeout 초)
  is_timeout(문구)                        = 상한 초과 예외인지(DPI-1067 · ORA-3156 · ORA-01013 · HYT00 · Query timeout expired)
  record(vd, side, proc, params, sec, tool, err) = Doc/verify/<ID>/query_timeout.json 에 조치 대상으로 남김(diff_ingest 가 원장 행으로 올림)
  reopen(ct, connect)                     = 상한 초과 뒤 Oracle 연결이 못 쓰게 됐으면 새로 연결
판정: TO-BE 조회 5분 초과 = FAIL(조치 대상 · PKG 조회 속도) · AS-IS DEV 조회 5분 초과 = ERROR(AS-IS DB 쪽 · TO-BE 결함 아님)
  python tools/Harness/verify/query_limit.py --selftest
"""
import datetime, hashlib, json, os, re, sys

LIMIT_S = int(os.environ.get('QUERY_LIMIT_S') or os.environ.get('DIFF_QTIMEOUT') or 300)
# python-oracledb thin 실측(2026-12-03 23:4x, call_timeout 2초 · DBMS_SESSION.SLEEP 6초): 4.0초에 'DPY-4011 … socket timed out while recovering from previous socket timeout' + 연결 끊김
TMO_RE = re.compile(r'DPI-1067|DPI-1080|DPY-4024|socket timed out|ORA-0?3156\b|ORA-0?1013\b|HYT00|Query timeout expired|call timeout', re.I)
LABEL = '조회 5분 초과'


def label(limit=None):
    s = int(limit or LIMIT_S)
    return f'조회 {s // 60}분 초과' if s % 60 == 0 else f'조회 {s}초 초과'


def apply(ct=None, ca=None, limit=None):
    s = int(limit or LIMIT_S)
    if ct is not None:
        try: ct.call_timeout = s * 1000
        except Exception: pass  # noqa: BLE001
    if ca is not None:
        try: ca.timeout = s
        except Exception: pass  # noqa: BLE001
    return s


def is_timeout(msg):
    return bool(TMO_RE.search(str(msg or '')))


def alive(ct):
    try:
        ct.ping(); return True
    except Exception:  # noqa: BLE001
        return False


def reopen(ct, connect, limit=None):
    """상한 초과 뒤 연결 확인 · 못 쓰면 닫고 새 연결(상한 다시 설정)"""
    if ct is not None and alive(ct):
        return ct
    try:
        if ct is not None: ct.close()
    except Exception: pass  # noqa: BLE001
    nc = connect()
    apply(ct=nc, limit=limit)
    return nc


def key_of(side, proc, params):
    return hashlib.md5(json.dumps([side, str(proc).upper(), params], sort_keys=True, ensure_ascii=False, default=str).encode('utf-8')).hexdigest()[:12]


def record(vd, side, proc, params, sec, tool, err, limit=None, now=None):
    """조치 대상 기록 · 같은 (쪽, PROC, 인자) 는 한 행(마지막 측정으로 갱신)"""
    p = os.path.join(vd, 'query_timeout.json')
    try:
        with open(p, encoding='utf-8') as f: d = json.load(f)
        if not isinstance(d, dict): d = {}
    except (OSError, ValueError):
        d = {}
    k = key_of(side, proc, params)
    at = (now or datetime.datetime.now()).strftime('%Y-%m-%d %H:%M:%S')
    prev = d.get(k) or {}
    d[k] = {'side': side, 'proc': proc, 'params': params, 'sec': round(float(sec), 1), 'limit': int(limit or LIMIT_S), 'tool': tool,
            'err': str(err).splitlines()[0][:300] if err else '', 'at': at, 'first_at': prev.get('first_at') or at, 'count': int(prev.get('count') or 0) + 1,
            'verdict': 'FAIL' if side == 'tobe' else 'ERROR', 'action': '조치 대상' if side == 'tobe' else 'AS-IS DB 조회 시간 확인'}
    try:
        os.makedirs(vd, exist_ok=True)
        with open(p + '.tmp', 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False, indent=1)
        os.replace(p + '.tmp', p)
    except OSError:
        pass
    return d[k]


def load(vd):
    try:
        with open(os.path.join(vd, 'query_timeout.json'), encoding='utf-8') as f: d = json.load(f)
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def selftest():
    import tempfile
    ok = True

    def chk(n, c):
        nonlocal ok
        print(('PASS ' if c else 'FAIL ') + n); ok = ok and c

    class O:
        call_timeout = 0; timeout = 0; closed = False; up = True
        def ping(self):
            if not self.up: raise RuntimeError('DPI-1010: not connected')
        def close(self): self.closed = True
    o, m = O(), O()
    chk('상한 기본 300초', LIMIT_S == int(os.environ.get('QUERY_LIMIT_S') or os.environ.get('DIFF_QTIMEOUT') or 300))
    chk('Oracle ms · MSSQL 초 설정', apply(ct=o, ca=m, limit=300) == 300 and o.call_timeout == 300000 and m.timeout == 300)
    chk('oracledb thin 시간 초과 문구', is_timeout('DPI-1067: call timeout of 300000 ms exceeded with ORA-3156'))
    chk('oracledb thin 실측 문구(DPY-4011 socket timed out)', is_timeout('DPY-4011: the database or network closed the connection\nsocket timed out while recovering from previous socket timeout'))
    chk('DPY-4011 단독(시간 초과 아님)은 아님(변이)', not is_timeout('DPY-4011: the database or network closed the connection'))
    chk('ORA-01013 사용자 취소', is_timeout('ORA-01013: user requested cancel of current operation'))
    chk('pyodbc HYT00', is_timeout("('HYT00', '[HYT00] [Microsoft][ODBC Driver 17 for SQL Server]Query timeout expired (0)')"))
    chk('다른 오류는 아님(변이)', not is_timeout('ORA-06550: line 1, column 7: PLS-00306') and not is_timeout('ORA-31560'))
    chk('이름표', label(300) == '조회 5분 초과' and label(90) == '조회 90초 초과')
    chk('살아 있는 연결은 그대로', reopen(o, lambda: O()) is o and not o.closed)
    o.up = False; n = reopen(o, lambda: O(), limit=300)
    chk('끊긴 연결 = 닫고 새 연결 + 상한', n is not o and o.closed and n.call_timeout == 300000)
    with tempfile.TemporaryDirectory() as td:
        t0 = datetime.datetime(2026, 12, 3, 23, 30, 0)
        record(td, 'tobe', 'PKG_A.P_GET', {'d': '81'}, 300.2, 'sheet_data_cond', 'DPI-1067 x\nline2', now=t0)
        r = record(td, 'tobe', 'pkg_a.p_get', {'d': '81'}, 301, 'diff_verify', 'DPI-1067 y', now=t0 + datetime.timedelta(minutes=9))
        record(td, 'asis', 'X_GET', {'d': '81'}, 300, 'diff_verify', 'HYT00', now=t0)
        d = load(td)
        chk('같은 PROC·인자 = 한 행 · 횟수 2 · 처음 시각 유지', len(d) == 2 and r['count'] == 2 and r['first_at'] == '2026-12-03 23:30:00' and r['tool'] == 'diff_verify')
        chk('TO-BE = FAIL 조치 대상 · AS-IS = ERROR', r['verdict'] == 'FAIL' and r['action'] == '조치 대상' and [x['verdict'] for x in d.values() if x['side'] == 'asis'] == ['ERROR'])
        chk('오류 문구 첫 줄만', r['err'] == 'DPI-1067 y')
    print('ALL PASS' if ok else 'SOME FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(selftest() if '--selftest' in sys.argv else (print(__doc__) or 2))
