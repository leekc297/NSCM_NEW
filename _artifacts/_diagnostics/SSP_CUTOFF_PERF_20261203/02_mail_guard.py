# -*- coding: utf-8 -*-
"""측정 중 메일 차단 · PKG_SEND_MAIL BODY 발송 분기 4곳에 세션 조건 추가 · 사내 ZIOUI1
기존 분기 `IF SYS_CONTEXT('USERENV', 'DB_NAME') LIKE 'OCGSCMD%' THEN` (발송 생략 + TB_MAIL_LOG SUCCESS 기록)
에 `OR SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER') = 'PERF_NOMAIL'` 를 더함. 식별자를 건 측정 세션만 SMTP 생략, 다른 세션은 그대로 발송.
  python 02_mail_guard.py fetch   : DB 원문(ALL_SOURCE) 새로 조회 → 00_BACKUP_PKG_SEND_MAIL_BODY.ASIS.sql 저장
  python 02_mail_guard.py apply   : FRESH-GATE(현재 원문 == ASIS) 통과 시 차단본 컴파일
  python 02_mail_guard.py restore : FRESH-GATE(현재 원문 == 차단본) 통과 시 ASIS 로 원복
"""
import sys, pathlib, datetime
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

HERE = pathlib.Path(__file__).resolve().parent
ASIS = HERE / '00_BACKUP_PKG_SEND_MAIL_BODY.ASIS.sql'
GUARD = HERE / '02_PKG_SEND_MAIL_BODY.PERF_NOMAIL.sql'
OLD = "IF SYS_CONTEXT('USERENV', 'DB_NAME') LIKE 'OCGSCMD%' THEN"
NEW = "IF SYS_CONTEXT('USERENV', 'DB_NAME') LIKE 'OCGSCMD%' OR SYS_CONTEXT('USERENV', 'CLIENT_IDENTIFIER') = 'PERF_NOMAIL' THEN /* PERF1203 임시 */"


def connect():
    u, p, d = ora.conn_info()
    c = oracledb.connect(user=u, password=p, dsn=d)
    cur = c.cursor()
    cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")   # 헤더에 스키마가 없어 DDL 기본 스키마 = SCM_MGR
    cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','CURRENT_SCHEMA') FROM DUAL")
    assert cur.fetchone() == ('ZIOUI1', 'SCM_MGR')
    return c


def fetch(cur):
    cur.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'), STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SEND_MAIL' AND OBJECT_TYPE='PACKAGE BODY'")
    meta = cur.fetchone()
    cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SEND_MAIL' AND TYPE='PACKAGE BODY' ORDER BY LINE")
    return meta, ''.join(r[0] for r in cur.fetchall())


def ddl(src):
    assert src.startswith('PACKAGE BODY') and src.count('"PKG_SEND_MAIL"') == 1
    return 'CREATE OR REPLACE ' + src


def compile_(cur, src):
    cur.execute(ddl(src))
    cur.execute("SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SEND_MAIL' AND OBJECT_TYPE='PACKAGE BODY'")
    st = cur.fetchone()
    cur.execute("SELECT LINE, TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SEND_MAIL'")
    err = cur.fetchall()
    _, now = fetch(cur)
    print('STATUS', st, 'ERRORS', len(err), err[:5], 'DB==적용본', now == src, flush=True)
    assert st[0] == 'VALID' and not err and now == src


def main(cmd):
    c = connect()
    cur = c.cursor()
    stamp = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    if cmd == 'fetch':
        meta, base = fetch(cur)
        assert base.count(OLD) == 4, f"대상 분기 {base.count(OLD)}곳 — 원문이 바뀌었음"
        ASIS.write_text(base, encoding='utf-8', newline='')
        GUARD.write_text(base.replace(OLD, NEW), encoding='utf-8', newline='')
        print('FETCHED', stamp, 'LAST_DDL', meta, 'lines', base.count('\n'), flush=True)
    elif cmd == 'apply':
        # FRESH-GATE: 적용 직전 DB 원문 재조회 == 착수 기준본
        _, now = fetch(cur)
        assert now == ASIS.read_text(encoding='utf-8'), 'FRESH-GATE 실패: 착수 후 DB 원문 변경 — 중단'
        compile_(cur, GUARD.read_text(encoding='utf-8'))
        print('APPLIED', stamp, flush=True)
    elif cmd == 'restore':
        _, now = fetch(cur)
        assert now == GUARD.read_text(encoding='utf-8'), 'FRESH-GATE 실패: 차단본 적용 후 DB 원문 변경 — 중단'
        compile_(cur, ASIS.read_text(encoding='utf-8'))
        print('RESTORED', stamp, flush=True)


if __name__ == '__main__':
    main(sys.argv[1])
