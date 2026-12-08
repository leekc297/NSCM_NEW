# -*- coding: utf-8 -*-
"""erd_da.py 시험. DB 접속 없음(스냅샷 파일만), 임시 폴더만 씀"""
import sys as _sys
try:
    _sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
import csv, json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import erd_da as E

fails = 0
def chk(name, ok, info=''):
    global fails
    print(('PASS ' if ok else 'FAIL ') + name + (f' :: {info}' if (info and not ok) else ''))
    if not ok:
        fails += 1

DB = {'source': 'test', 'owners': ['SCM_MGR'], 'at': '2026-12-08 11:00:00', 'tables': {
    'TB_A': {'owner': 'SCM_MGR', 'comment': '주문', 'pkName': 'PK_TB_A', 'pk': ['ID'], 'fks': [{'name': 'FK_A_B', 'cols': ['B_ID'], 'rtable': 'TB_B', 'rcols': ['ID']}], 'cols': [
        {'id': 1, 'name': 'ID', 'type': 'VARCHAR2(20)', 'nullable': False, 'default': '', 'comment': '주문ID'},
        {'id': 2, 'name': 'B_ID', 'type': 'NUMBER(10)', 'nullable': True, 'default': '', 'comment': ''},
        {'id': 3, 'name': 'QTY', 'type': 'NUMBER(18,3)', 'nullable': True, 'default': '0', 'comment': "수량's"},
        {'id': 4, 'name': 'DB_ONLY', 'type': 'DATE', 'nullable': True, 'default': '', 'comment': ''}]},
    'TB_B': {'owner': 'SCM_MGR', 'comment': '', 'pk': ['ID'], 'fks': [], 'cols': [{'id': 1, 'name': 'ID', 'type': 'NUMBER(10)', 'nullable': False, 'default': '', 'comment': ''}]},
    'TB_DBONLY': {'owner': 'SCM_MGR', 'comment': '', 'pk': [], 'fks': [], 'cols': [{'id': 1, 'name': 'X', 'type': 'CHAR(1)', 'nullable': True, 'default': '', 'comment': ''}]}}}

tmp = tempfile.mkdtemp(prefix='erd_t_')
try:
    sp = os.path.join(tmp, 'db.json'); json.dump(DB, open(sp, 'w', encoding='utf-8'), ensure_ascii=False)
    # 1 export 가 만든 DDL, CSV 를 다시 읽으면 차이 0
    r = E.write_export(json.loads(json.dumps(DB)), os.path.join(tmp, 'ex'), 'T')
    chk('export 3파일, 테이블 3, 컬럼 6, FK 1', r['tables'] == 3 and r['columns'] == 6 and r['fks'] == 1 and all(os.path.exists(f) for f in r['files']), r)
    ddl = open(r['files'][0], encoding='utf-8').read()
    chk('DDL = CREATE TABLE, PK, FK, 코멘트 따옴표', 'CREATE TABLE SCM_MGR.TB_A (' in ddl and 'CONSTRAINT PK_TB_A PRIMARY KEY (ID)' in ddl and 'REFERENCES SCM_MGR.TB_B (ID)' in ddl and "IS '수량''s'" in ddl and 'DEFAULT 0' in ddl)
    d1 = E.diff(E.read_model(r['files'][0]), DB['tables'])
    chk('DDL 되읽기 차이 0', len(d1['findings']) == 0, d1['findings'][:3])
    d2 = E.diff(E.read_model(r['files'][1]), DB['tables'])
    chk('CSV 되읽기 차이 0', len(d2['findings']) == 0, d2['findings'][:3])
    with open(r['files'][1], 'rb') as fh:
        chk('CSV = UTF-8 BOM', fh.read(3) == b'\xef\xbb\xbf')
    # 2 ERD 모델(DA# 내보내기 가정)과 DB 차이 종류
    model_sql = """
-- DA# 내보내기 가정
CREATE TABLE "SCM_MGR"."TB_A" (
  "ID" VARCHAR2(20 BYTE) NOT NULL,
  "B_ID" NUMBER(10),
  "QTY" NUMBER(18,2) NOT NULL,
  "M_ONLY" VARCHAR2(10),
  CONSTRAINT "PK_TB_A" PRIMARY KEY ("ID", "B_ID")
);
CREATE TABLE TB_B ( ID NUMBER(10,0) NOT NULL PRIMARY KEY, NM VARCHAR2(50) );
CREATE TABLE TB_MONLY ( K INTEGER );
ALTER TABLE TB_B ADD CONSTRAINT FK_B_MONLY FOREIGN KEY (ID) REFERENCES TB_MONLY (K);
COMMENT ON TABLE TB_A IS '주문 정보';
COMMENT ON TABLE TB_B IS '품목';
COMMENT ON COLUMN TB_A.B_ID IS '품목ID';
COMMENT ON COLUMN TB_A.ID IS '';
"""
    mp = os.path.join(tmp, 'm.sql'); open(mp, 'w', encoding='cp949').write(model_sql)
    m = E.read_model(mp)
    chk('cp949 DDL 읽기, 테이블 3', sorted(m) == ['TB_A', 'TB_B', 'TB_MONLY'], sorted(m))
    d = E.diff(m, DB['tables']); kinds = d['counts']
    exp = {'TABLE_ONLY_MODEL': 1, 'TABLE_ONLY_DB': 1, 'COL_ONLY_MODEL': 2, 'COL_ONLY_DB': 1, 'TYPE_DIFF': 1, 'NULL_DIFF': 1, 'PK_DIFF': 1, 'FK_ONLY_MODEL': 1, 'FK_ONLY_DB': 1,
           'TCOMMENT_DIFF': 1, 'TCOMMENT_DB_EMPTY': 1, 'CCOMMENT_DB_EMPTY': 1, 'CCOMMENT_MODEL_EMPTY': 2}
    chk('차이 종류별 건수', kinds == exp, json.dumps(kinds, ensure_ascii=False))
    chk('VARCHAR2(20 BYTE) = VARCHAR2(20), NUMBER(10,0) = NUMBER(10) 은 차이 아님', not any(f['kind'] == 'TYPE_DIFF' and f['column'] in ('ID',) for f in d['findings']))
    chk('키 고정 형식', any(f['key'] == 'erd:COL_ONLY_DB:TB_A.DB_ONLY' for f in d['findings']))
    # 3 표(.csv, 다른 머리 이름, 병합 셀 형식)
    cp = os.path.join(tmp, 'm.csv')
    with open(cp, 'w', encoding='cp949', newline='') as fh:
        w = csv.writer(fh); w.writerow(['엔터티물리명', '엔터티명', '속성물리명', '속성명', '데이터타입', 'NULL여부', 'PK여부', 'FK참조'])
        w.writerow(['TB_B', '', 'ID', '', 'NUMBER(10)', 'N', 'Y', '']); w.writerow(['TB_A', '주문', 'ID', '주문ID', 'VARCHAR2(20)', 'N', 'Y', ''])
        w.writerow(['', '', 'B_ID', '', 'NUMBER(10)', 'Y', '', 'TB_B.ID'])
        w.writerow(['', '', 'QTY', "수량's", 'NUMBER(18,3)', 'Y', '', '']); w.writerow(['', '', 'DB_ONLY', '', 'DATE', 'Y', '', ''])
        w.writerow(['TB_DBONLY', '', 'X', '', 'CHAR(1)', 'Y', '', ''])
    dc = E.diff(E.read_model(cp), DB['tables'])
    chk('cp949 CSV, DA# 식 머리, 병합 셀 = 차이 0', len(dc['findings']) == 0, dc['findings'][:3])
    # 4 CLI: --db-snapshot 으로 diff, 마지막 줄 요약 JSON, md 파일
    out = os.path.join(tmp, 'diff')
    p = subprocess.run([sys.executable, os.path.join(HERE, 'erd_da.py'), 'diff', '--model', mp, '--db-snapshot', sp, '--out', out], capture_output=True, text=True, encoding='utf-8')
    last = json.loads(p.stdout.strip().splitlines()[-1])
    chk('CLI diff 종료 0, 요약 총 15건', p.returncode == 0 and last['ok'] and last['total'] == 15, p.stdout[-300:] + p.stderr[-300:])
    md = open(os.path.join(out, 'erd_diff.md'), encoding='utf-8').read()
    chk('md = 구분별 표, 전부 나열', '| DB 에만 있는 컬럼(ERD 누락) | 1 |' in md and '| TB_A | DB_ONLY |' in md and md.count('\n| TB_') == 15)
    p2 = subprocess.run([sys.executable, os.path.join(HERE, 'erd_da.py'), 'diff', '--model', os.path.join(tmp, 'no.xyz'), '--db-snapshot', sp, '--out', out], capture_output=True, text=True, encoding='utf-8')
    chk('미지원 형식 = 종료 1, ok false', p2.returncode == 1 and json.loads(p2.stdout.strip().splitlines()[-1])['ok'] is False)
    p3 = subprocess.run([sys.executable, os.path.join(HERE, 'erd_da.py'), 'export', '--db-snapshot', sp, '--name', 'S', '--out', os.path.join(tmp, 'ex2')], capture_output=True, text=True, encoding='utf-8')
    chk('CLI export(스냅샷) 종료 0', p3.returncode == 0 and json.loads(p3.stdout.strip().splitlines()[-1])['tables'] == 3, p3.stdout[-300:])
finally:
    shutil.rmtree(tmp, ignore_errors=True)
print('ALL PASS' if not fails else f'FAIL {fails}')
sys.exit(1 if fails else 0)
