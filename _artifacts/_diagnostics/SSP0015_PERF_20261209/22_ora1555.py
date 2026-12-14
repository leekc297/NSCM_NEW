# 점검 쿼리 U4-2 ORA-01555 재현 조건 가리기: 순서대로 (A) 기본 (B) DISABLE COMMIT IN PROCEDURE (C) B + SAVEPOINT (D) C + 앞 블록(PACKER) 같은 트랜잭션
import sys, oracledb; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d = ora.conn_info()
PSI = "DECLARE R1 SYS_REFCURSOR; R2 SYS_REFCURSOR; R3 SYS_REFCURSOR; BEGIN %s PKG_SSP0015.P_SSP0015_GET_SHIPMENT_PSI('40', NULL, NULL, '20261121', 'SP', '20261121', '20261222', 'minyonglee1', 'N', 'SSP0015', 'Shipment PSI(Mobility & IT)', 'F', '1', 'N', 'N', 'Y', 'N', R1, R2, R3); END;"
PK = "DECLARE R1 SYS_REFCURSOR; BEGIN %s PKG_SSP0015.P_SSP0015_GET_SHIPMENT_PSI_PACKER('40', NULL, NULL, '20261120', 'SP', '20261119', '20261220', 'minyonglee1', 'N', 'SSP0015', 'Shipment PSI(Packer)', 'F', '1', 'N', 'N', 'Y', 'N', R1); END;"
def run(tag, stmts):
    c = oracledb.connect(user=u, password=p, dsn=d); k = c.cursor(); k.call_timeout = 600000; k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
    k.execute("SELECT VALUE FROM V$PARAMETER WHERE NAME='temp_undo_enabled'"); tu = k.fetchone()[0]
    try:
        for s in stmts: k.execute(s)
        print(tag, 'OK', 'temp_undo_enabled', tu, flush=True)
    except Exception as e: print(tag, 'ERR', str(e).split('\n')[0][:150], flush=True)
    c.rollback(); c.close()
run('A 기본', [PSI % ''])
run('B DISABLE COMMIT', ["ALTER SESSION DISABLE COMMIT IN PROCEDURE", PSI % ''])
run('C B+SAVEPOINT', ["ALTER SESSION DISABLE COMMIT IN PROCEDURE", PSI % 'SAVEPOINT SP_RUN;'])
run('D C+PACKER 먼저', ["ALTER SESSION DISABLE COMMIT IN PROCEDURE", PK % 'SAVEPOINT SP_RUN;', PSI % 'SAVEPOINT SP_RUN;'])
