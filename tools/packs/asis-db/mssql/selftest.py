# -*- coding: utf-8 -*-
"""mssql 팩 자체 시험. 실제 DB 에 접속하지 않음(임시 dbconn.json, 임시 .env, 가짜 연결만 씀). DB 쓰기 호출 0.

  python -u tools/packs/asis-db/mssql/selftest.py
"""
import json
import os
import shutil
import sys
import tempfile

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import contract  # noqa: E402

RESULTS = []
WRITES = []
SQLS = []


def check(name, ok, detail=''):
    RESULTS.append((name, bool(ok)))
    print(f"{'PASS' if ok else 'FAIL'} {name}{' : ' + detail if detail else ''}")


class FakeCursor:
    def __init__(self, rows):
        self.rows = rows

    def execute(self, sql, *args):
        SQLS.append(sql)
        if contract._WRITE_WORD.search(sql):
            WRITES.append(sql)

    def fetchall(self):
        return self.rows


class FakeConn:
    def __init__(self, rows):
        self.rows = rows

    def cursor(self):
        return FakeCursor(self.rows)


class PymssqlCursor:
    """pymssql 커서 흉내. execute(sql, params) 로 받은 인자를 그대로 남김."""
    def __init__(self, rows, calls):
        self.rows = rows
        self.calls = calls

    def execute(self, sql, *args):
        SQLS.append(sql)
        if contract._WRITE_WORD.search(sql):
            WRITES.append(sql)
        self.calls.append((sql, args))

    def fetchall(self):
        return self.rows


class PymssqlConn:
    """모듈 이름이 pymssql 인 가짜 연결. contract._select 의 pymssql 갈래를 지나게 함."""
    def __init__(self, rows):
        self.rows = rows
        self.calls = []

    def cursor(self):
        return PymssqlCursor(self.rows, self.calls)


PymssqlConn.__module__ = 'pymssql._mssql'


def main():
    tmp = tempfile.mkdtemp(prefix='mssql_pack_st_')
    try:
        pw = 'Pw_Zx9!selftest'
        env = os.path.join(tmp, '.env.test')
        with open(env, 'w', encoding='utf-8') as f:
            f.write('ST_DB_HOST=10.0.0.1\nST_DB_PORT=1433\nST_DB_NAME=TESTDB\nST_DB_USER=tester\n'
                    f'ST_DB_PASS={pw}\nOR_DB_HOST=h\nOR_DB_PORT=1521\nOR_DB_PDB=p\nOR_DB_USER=u\nOR_DB_PASS=x\n')
        cfg = {'envFile': env, 'connections': {
            'st': {'title': 'ST', 'type': 'mssql', 'envPrefix': 'ST_DB', 'readOnly': True,
                   'keys': {'host': 'HOST', 'port': 'PORT', 'database': 'NAME', 'user': 'USER', 'password': 'PASS', 'driver': 'DRIVER'}},
            'or': {'title': 'OR', 'type': 'oracle', 'envPrefix': 'OR_DB', 'readOnly': False,
                   'keys': {'host': 'HOST', 'port': 'PORT', 'service': 'PDB', 'user': 'USER', 'password': 'PASS'}},
            'bad': {'title': 'BAD', 'type': 'mssql', 'envPrefix': 'NO_DB',
                    'keys': {'host': 'HOST', 'port': 'PORT', 'database': 'NAME', 'user': 'USER', 'password': 'PASS'}}}}

        # 1. pack.json 과 계약 v1 asisDb 함수 이름
        with open(os.path.join(HERE, 'pack.json'), encoding='utf-8') as f:
            pk = json.load(f)
        check('pack provides asisDb, requires pyodbc', pk.get('provides') == ['asisDb'] and pk.get('requires') == ['pyodbc'])
        with open(os.path.join(HERE, '..', '..', 'contract_v1.json'), encoding='utf-8') as f:
            cv = json.load(f)
        want = [fn['name'] for c in cv['contracts'] if c['name'] == 'asisDb' for fn in c['functions']]
        miss = [n for n in want if not callable(getattr(contract, n, None))]
        check('계약 함수 전부 있음', want and not miss and sorted(pk['functions']) == sorted(want), f'계약 {want} 없음 {miss}')

        # 2. 접속 이름 해석
        r = contract.resolve('st', cfg)
        check('접속 이름 해석', r['type'] == 'mssql' and r['database'] == 'TESTDB' and r['driver'] is None and r['readOnly'] is True)
        try:
            contract.resolve('bad', cfg)
            check('키 없는 접속 = KeyError', False)
        except KeyError as e:
            check('키 없는 접속 = KeyError', 'NO_DB_HOST' in str(e))

        # 3. describe 마스킹
        d = contract.describe('st', cfg)
        check('describe 에 비밀번호 없음', pw not in d and 'tester@10.0.0.1:1433/TESTDB' in d, d)
        m = contract.mask(f'login failed pwd={pw};', cfg)
        check('mask 가 비밀번호를 *** 로 바꿈', pw not in m and '***' in m, m)

        # 4. 접속 전 차단(네트워크 없음)
        try:
            contract.connect('st', cfg, write=True)
            check('readOnly 접속 write=True = PermissionError', False)
        except PermissionError:
            check('readOnly 접속 write=True = PermissionError', True)
        try:
            contract.connect('or', cfg)
            check('oracle 접속 = ValueError', False)
        except ValueError:
            check('oracle 접속 = ValueError', True)

        # 5. 조회 함수(가짜 연결) 와 쓰기 0
        objs = contract.listObjects(FakeConn([('dbo', 'UP_A', 'P ', '2026-12-01 10:00:00')]), 'SP', 'UP_%')
        check('listObjects 결과 형식', objs == [{'name': 'UP_A', 'schema': 'dbo', 'type': 'SP', 'modified': '2026-12-01 10:00:00'}], str(objs))
        check('spSource 원문', contract.spSource(FakeConn([('CREATE PROC UP_A AS SELECT 1',)]), 'UP_A') == 'CREATE PROC UP_A AS SELECT 1')
        check('spSource 원문 없음 = None(미검증)', contract.spSource(FakeConn([]), 'UP_NONE') is None)
        try:
            contract._select(FakeConn([]), 'UPDATE T SET A = 1')
            check('SELECT 아닌 문장 차단', False)
        except PermissionError:
            check('SELECT 아닌 문장 차단', True)
        pc = PymssqlConn([('UP_A',)])
        rows = contract._select(pc, "SELECT name FROM sys.objects WHERE name LIKE ? AND type = '5%'", ('UP_%',))
        want_sql = "SELECT name FROM sys.objects WHERE name LIKE %s AND type = '5%%'"
        check('pymssql 연결 = %s 문장, 인자 튜플 1개',
              rows == [('UP_A',)] and pc.calls == [(want_sql, (('UP_%',),))], str(pc.calls))
        check('보낸 SQL 이 SELECT 만', SQLS and all(s.lstrip().upper().startswith('SELECT') for s in SQLS), f'{len(SQLS)}건')

        # 6. execLog(임시 실측 폴더)
        root = os.path.join(tmp, 'asislive')
        for run, calls, ov in (('run_20261201_100000', [{'at': '2026-12-01 10:00:01.000', 'sp': 'UP_A', 'params': {'p': '1'}, 'ms': 12.0},
                                                        {'at': '2026-12-01 11:00:00.000', 'sp': 'UP_B', 'params': {}, 'ms': 3.0}], False),
                               ('run_20261201_100500', [{'at': '2026-12-01 10:05:00.000', 'sp': 'UP_X', 'params': {}, 'ms': 1.0}], True)):
            dd = os.path.join(root, 'SCRX', run)
            os.makedirs(dd)
            with open(os.path.join(dd, 'calls.json'), 'w', encoding='utf-8') as f:
                json.dump({'calls': calls}, f)
            if ov:
                with open(os.path.join(dd, 'overlap.json'), 'w', encoding='utf-8') as f:
                    f.write('{}')
        lg = contract.execLog(None, 'SCRX', '2026-12-01 10:00:00', '2026-12-01 10:59:59', root=root)
        check('execLog 구간, 겹침 폴더 뺌', [x['sp'] for x in lg] == ['UP_A'] and lg[0]['ms'] == 12.0, str(lg))
        check('execLog 기록 없음 = None(미검증)', contract.execLog(None, 'NOSCR', root=root) is None)

        check('DB 쓰기 호출 0', not WRITES, f'쓰기 {len(WRITES)}건')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    n_fail = sum(1 for _, ok in RESULTS if not ok)
    print(f'DB 쓰기 호출 {len(WRITES)}건, 보낸 SQL {len(SQLS)}건(SELECT)')
    print('ALL PASS' if n_fail == 0 else f'FAIL {n_fail}/{len(RESULTS)}')
    return 0 if n_fail == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
