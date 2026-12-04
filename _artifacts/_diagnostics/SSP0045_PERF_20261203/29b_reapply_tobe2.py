# -*- coding: utf-8 -*-
"""클라우드 패키지 사내 시험 뒤(CR 빠진 본문) 사내 본문을 TOBE2 원본 바이트로 되돌림
FRESH-GATE: DB 원문(CR 제외) == TOBE2(CR 제외) 일 때만 컴파일"""
import sys, pathlib, datetime, importlib.util
HERE = pathlib.Path(__file__).resolve().parent
sys.argv = [sys.argv[0], 'none']
spec = importlib.util.spec_from_file_location('m11', HERE / '11_apply_tuning.py')
m11 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m11)
TOBE2 = HERE / 'PKG_SSP0045.BODY.TOBE2.sql'
c, cur = m11.conn()
db = m11.db_src(cur)
t2 = m11.rd(TOBE2)
now = lambda: datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
if db == t2:
    print(now(), '이미 TOBE2 바이트 일치', m11.ddl_time(cur)); sys.exit(0)
if db.replace('\r', '') != t2.replace('\r', ''):
    print(now(), 'FRESH-GATE 불일치, 중단', m11.ddl_time(cur)); sys.exit(3)
print(now(), 'FRESH-GATE 통과(CR 제외 일치)', m11.ddl_time(cur))
m11.compile_body(cur, t2)
errs, st = m11.check(cur)
same = m11.db_src(cur) == t2
print(now(), 'REAPPLY status', st, 'errors', errs, 'DB==TOBE2', same, m11.ddl_time(cur))
sys.exit(0 if (not errs and same and all(s == 'VALID' for _, s in st)) else 4)
