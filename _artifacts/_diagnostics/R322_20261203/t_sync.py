# R322 자기 시험: 영구 테이블 컬럼 동기화 PL/SQL 을 사내 SCM_MGR 시험 테이블(ZT_R322_T)에 실행하고 지움
import os, sys, datetime, re
ROOT = r'C:/Projects/NSCM'
sys.path.insert(0, ROOT + '/tools/CloudPkg')
import cloud_pkg as cp
import run_sql

T = 'ZT_R322_T'
c = cp.owner_conn()
cur = c.cur


def out_lines():
    lv, st = cur.var(str), cur.var(int)
    res = []
    while True:
        cur.callproc('DBMS_OUTPUT.GET_LINE', (lv, st))
        if st.getvalue() != 0:
            break
        res.append(lv.getvalue() or '')
    return res


def run_text(text):
    cur.callproc('DBMS_OUTPUT.ENABLE', [None])
    lines, fails = [], []
    for kind, s in run_sql.split_script(text, {}):
        s = s.strip()
        if not s:
            continue
        try:
            cur.execute(s)
            if re.match(r'^\s*SELECT', s, re.I):
                rows = cur.fetchall()
                lines.append(f'SELECT {len(rows)}행 {rows[:20]}')
        except Exception as e:
            fails.append(str(e).splitlines()[0])
        lines += out_lines()
    return lines, fails


def cols():
    cur.execute("SELECT COLUMN_NAME, DATA_TYPE, CHAR_LENGTH, DATA_PRECISION, DATA_SCALE, NULLABLE FROM USER_TAB_COLUMNS WHERE TABLE_NAME = :t ORDER BY COLUMN_ID", t=T)
    return cur.fetchall()


cur.execute("SELECT COUNT(*) FROM USER_TABLES WHERE TABLE_NAME = :t", t=T)
if cur.fetchone()[0]:
    cur.execute(f'DROP TABLE {T} PURGE')
cur.execute(f"CREATE TABLE {T} (A VARCHAR2(10), B NUMBER(5,0), C VARCHAR2(100) NOT NULL, X NUMBER, W VARCHAR2(30))")
cur.execute(f"CREATE INDEX ZT_R322_T_IX ON {T} (X)")
for i in range(1, 4):
    cur.execute(f"INSERT INTO {T} (A, B, C, X, W) VALUES (:a, :b, :c, :x, :w)", a=f'a{i}', b=i * 10, c=f'long text {i}', x=i, w=f'w{i}')
cur.execute(f"INSERT INTO {T} (A, B, C, X, W) VALUES ('big', 12345, 'z', 9, 'w9')")   # B 12345 → NUMBER(3) 변환 실패 확인
c.cx.commit()
print('BEFORE', cols())

mk = lambda n, dt, cl=None, cu=None, dl=None, p=None, s=None, nul='Y', df=None, **k: dict(COLUMN_NAME=n, DATA_TYPE=dt, CHAR_LENGTH=cl or 0, CHAR_USED=cu, DATA_LENGTH=dl, DATA_PRECISION=p, DATA_SCALE=s, NULLABLE=nul, DATA_DEFAULT=df, IDENTITY_COLUMN='NO', VIRTUAL=False, **k)
corp = [
    mk('D', 'DATE'),                                            # 클라우드에 없음 → ADD, 순서 맨 앞
    mk('A', 'VARCHAR2', 50, 'B', nul='N'),                      # 늘림 + NOT NULL
    mk('B', 'NUMBER', p=3, s=0),                                # 정밀도 줄임 → MODIFY 실패 → 복사, 12345 변환 실패 → MANUAL
    mk('C', 'CLOB', nul='Y'),                                   # VARCHAR2 → CLOB 복사·이름 바꿈 + NULL 허용
    mk('X', 'VARCHAR2', 20, 'B'),                               # 인덱스 사용 컬럼 타입 변경 → MANUAL
    mk('W', 'VARCHAR2', 10, 'B'),                               # 줄임(값 2자) → MODIFY 성공
    mk('E', 'NUMBER', nul='N', df='0'),                         # 새 NOT NULL DEFAULT 0
    mk('L', 'LONG'),                                            # 미지원 타입 → chk_col MANUAL
]
D = {'tables': {T: {'temp': False, 'duration': None, 'cols': corp, 'idx': [], 'pk': None, 'sig': '', 'ddl': f'CREATE TABLE {T} (D DATE)'}},
     'grants': [], 'seq_ddl': {}, 'names': [T], 'objects': [{'OBJECT_NAME': T, 'OBJECT_TYPE': 'TABLE'}], 'deps': []}
ctx = {'ID': 'R322', 'db': 'X', 'host': 'X', 'fetched': 'X', 'pkg': 'T', 'built': datetime.datetime.now()}
print('MANUAL_LIST', cp.perm_col_manual(D, [T]))
sql10 = cp.build_10(ctx, D, [T], [])
open(os.path.join(os.path.dirname(__file__), 'gen_10.sql'), 'w', encoding='utf-8').write(sql10)
sql00 = cp.build_00(ctx, D, [])
open(os.path.join(os.path.dirname(__file__), 'gen_00.sql'), 'w', encoding='utf-8').write(sql00)

dry = sql10.replace('c_dry   CONSTANT BOOLEAN := FALSE', 'c_dry   CONSTANT BOOLEAN := TRUE')
l, f = run_text(dry)
print('DRY_OUT', l[-3:], 'DRY_FAIL', f)
print('AFTER_DRY', cols())
l, f = run_text(sql00)
print('PRE00', [x for x in l if x.startswith('SELECT')], f)
l, f = run_text(sql10)
print('RUN_OUT'); [print('  ' + x) for x in l]
print('RUN_FAIL', f)
print('AFTER', cols())
cur.execute(f"SELECT A, B, DBMS_LOB.SUBSTR(C, 50, 1), X, W, E FROM {T} ORDER BY X")
print('DATA', cur.fetchall())
l, f = run_text(sql10)
print('RERUN_RESULT', [x for x in l if x.startswith(('RESULT', 'MANUAL'))], f)
l, f = run_text(sql00)
print('POST00', [x for x in l if x.startswith('SELECT')], f)
cur.execute(f'DROP TABLE {T} PURGE')
# 시나리오 2: 사내 컬럼이 다 생기는 경우 순서 맞춤(D, A, C)
cur.execute(f"CREATE TABLE {T} (A VARCHAR2(10), C VARCHAR2(100) NOT NULL)")
cur.execute(f"INSERT INTO {T} VALUES ('a', 'ctext')")
c.cx.commit()
D['tables'][T]['cols'] = [mk('D', 'DATE'), mk('A', 'VARCHAR2', 10, 'B'), mk('C', 'CLOB', nul='N')]
sql10b = cp.build_10(ctx, D, [T], [])
l, f = run_text(sql10b)
print('ORDER_OUT'); [print('  ' + x) for x in l]
print('ORDER_FAIL', f)
print('ORDER_AFTER', cols())
cur.execute(f"SELECT * FROM {T}")
print('ORDER_DATA', [(r[0], r[1], r[2].read() if hasattr(r[2], 'read') else r[2]) for r in cur.fetchall()])
l, f = run_text(sql10b)
print('ORDER_RERUN', [x for x in l if x.startswith(('RESULT', 'MANUAL'))], f)
cur.execute(f'DROP TABLE {T} PURGE')
cur.execute("SELECT COUNT(*) FROM USER_TABLES WHERE TABLE_NAME = :t", t=T)
print('DROPPED', cur.fetchone()[0] == 0)
c.cx.close()
