# -*- coding: utf-8 -*-
"""PR_SCP_XLS_PSI_GLOBAL 3차 점검(2026-12-04 16:24 클라우드 회신 뒤 남은 미확인 2건).
F1 색인 열 순서, F2 테이블, 임시 테이블 통계, F3 12-03 17~20시 AWR 스냅샷, F4 4727줄 SQL 구간 통계(12-03), F5 옵티마이저 설정
사용: python -u _tmp_gen_detail3_xls_psi_global.py"""
import os, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import perf_check as P

NAME = 'PR_SCP_XLS_PSI_GLOBAL'
TABS = "'SCM_WORK_CALENDAR_M', 'SCP_ANL_PRODUCTION_PLAN', 'SCP_ANL_TACT_TIME', 'SCM_SYS_CALENDAR_M'"
GTS = "'GT_XGLB_PSI_GLOBAL_AUTO', 'GT_XGLB_LINE_WORKTIME', 'GT_XGLB_MEASURE'"
SNAPW = ("SELECT S.SNAP_ID\n          FROM DBA_HIST_SNAPSHOT S\n         WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)\n"
         "           AND S.BEGIN_INTERVAL_TIME >= TIMESTAMP '2026-12-03 16:00:00'\n           AND S.BEGIN_INTERVAL_TIME <  TIMESTAMP '2026-12-03 21:00:00'")
E = []
E.append(('F1', '색인 열 순서(근무 달력, 생산 계획, TACT, 달력)', [
    '확인 : IDX01_SCM_WORK_CALENDAR_M 4번째 열이 FACTORY_ID 인지(사내 = DIVISION_ID, PLANT_ID, OPERATION_ID, FACTORY_ID, LINE_ID, WORK_DATE ...)',
    '사내 2026-12-04 16:29 조회값과 대조'],
    "SELECT I.TABLE_OWNER\n     , I.TABLE_NAME\n     , I.INDEX_NAME\n     , I.UNIQUENESS\n     , I.VISIBILITY\n     , I.STATUS\n     , LISTAGG(C.COLUMN_NAME, ', ') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) AS COLS\n"
    "  FROM ALL_INDEXES I\n  JOIN ALL_IND_COLUMNS C\n    ON C.INDEX_OWNER = I.OWNER\n   AND C.INDEX_NAME  = I.INDEX_NAME\n WHERE I.TABLE_NAME IN (" + TABS + ")\n"
    " GROUP BY I.TABLE_OWNER, I.TABLE_NAME, I.INDEX_NAME, I.UNIQUENESS, I.VISIBILITY, I.STATUS\n ORDER BY I.TABLE_NAME, I.INDEX_NAME"))
E.append(('F2', '테이블, 임시 테이블 통계', [
    '확인 : 원천 테이블 행 수, 통계 일자. 임시 테이블(GT_)은 통계 유무(NUM_ROWS 가 비면 통계 없음)'],
    "SELECT T.OWNER\n     , T.TABLE_NAME\n     , T.NUM_ROWS\n     , T.BLOCKS\n     , TO_CHAR(T.LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LAST_ANALYZED\n     , T.TEMPORARY\n     , T.DURATION\n"
    "     , (SELECT MAX(S.STALE_STATS) FROM ALL_TAB_STATISTICS S WHERE S.OWNER = T.OWNER AND S.TABLE_NAME = T.TABLE_NAME AND S.PARTITION_NAME IS NULL) AS STALE\n"
    "  FROM ALL_TABLES T\n WHERE T.TABLE_NAME IN (" + TABS + ", " + GTS + ")\n ORDER BY T.TABLE_NAME, T.OWNER"))
E.append(('F3', '12-03 16 ~ 21시 AWR 스냅샷', [
    '확인 : 18시 ~ 19시 구간 스냅샷이 있는지. 없으면 그 구간 SQL 통계는 남지 않음'],
    "SELECT S.INSTANCE_NUMBER\n     , S.SNAP_ID\n     , TO_CHAR(S.BEGIN_INTERVAL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS BEGIN_TIME\n     , TO_CHAR(S.END_INTERVAL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS END_TIME\n"
    "     , S.SNAP_LEVEL\n     , S.ERROR_COUNT\n  FROM DBA_HIST_SNAPSHOT S\n WHERE S.SNAP_ID IN (" + SNAPW.replace('\n', '\n  ') + ")\n ORDER BY S.SNAP_ID, S.INSTANCE_NUMBER"))
E.append(('F4', '4727줄 SQL(2s1j3ta543knr) 12-03 16 ~ 21시 구간 통계', [
    '확인 : 12-03 17:27 회차(77.1분)의 18시 구간 행. 2차 [E3] 에는 17시 구간 1,705.5초만 나옴',
    '같은 시간대에 5095줄 MERGE(f393dndwd108b), PR_SCP_XLS_PSI_GLOBAL_S 143줄(2acuwp4jnc43c)도 함께 봄'],
    "SELECT Q.SQL_ID\n     , Q.PLAN_HASH_VALUE\n     , Q.INSTANCE_NUMBER\n     , TO_CHAR(S.BEGIN_INTERVAL_TIME, 'YYYY-MM-DD HH24:MI') AS BEGIN_TIME\n     , TO_CHAR(S.END_INTERVAL_TIME, 'YYYY-MM-DD HH24:MI') AS END_TIME\n"
    "     , Q.EXECUTIONS_DELTA\n     , ROUND(Q.ELAPSED_TIME_DELTA / 1e6, 1) AS ELAPSED_SEC\n     , ROUND(Q.CPU_TIME_DELTA / 1e6, 1) AS CPU_SEC\n     , Q.BUFFER_GETS_DELTA\n     , Q.DISK_READS_DELTA\n     , Q.ROWS_PROCESSED_DELTA\n"
    "  FROM DBA_HIST_SQLSTAT Q\n  JOIN DBA_HIST_SNAPSHOT S\n    ON S.DBID            = Q.DBID\n   AND S.SNAP_ID         = Q.SNAP_ID\n   AND S.INSTANCE_NUMBER = Q.INSTANCE_NUMBER\n"
    " WHERE Q.DBID = (SELECT D.DBID FROM V$DATABASE D)\n   AND Q.SNAP_ID IN (" + SNAPW.replace('\n', '\n  ') + ")\n   AND Q.SQL_ID IN ('2s1j3ta543knr', 'f393dndwd108b', '2acuwp4jnc43c')\n"
    " ORDER BY Q.SQL_ID, S.BEGIN_INTERVAL_TIME, Q.INSTANCE_NUMBER"))
E.append(('F5', '옵티마이저 설정', [
    '확인 : 동적 표본(optimizer_dynamic_sampling), 적응 계획(optimizer_adaptive_plans), 통계 없는 임시 테이블 추정에 영향 주는 값'],
    "SELECT P.INST_ID\n     , P.NAME\n     , P.VALUE\n     , P.ISDEFAULT\n  FROM GV$PARAMETER P\n"
    " WHERE P.NAME IN ('optimizer_dynamic_sampling', 'optimizer_adaptive_plans', 'optimizer_adaptive_statistics', 'optimizer_features_enable', 'optimizer_mode', 'cpu_count', 'pga_aggregate_target', '_optimizer_use_feedback')\n"
    " ORDER BY P.NAME, P.INST_ID"))

if __name__ == '__main__':
    t, c = P.connect()
    c.execute("SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); at = c.fetchone()[0]
    t.close()
    base = 'BATCH_상세점검3_%s_%s' % (NAME, datetime.datetime.now().strftime('%Y%m%d_%H%M'))
    head = '\n'.join([P.LINE, '-- BATCHJOB 상세 점검 쿼리 3차(1개 대상) · Oracle(클라우드) · 조회만 수행',
        '-- 실행 : DBeaver 에서 쿼리 하나씩(커서를 쿼리 안에 두고 Ctrl+Enter). 한 번에 실행은 %s_일괄.sql(SQL*Plus, SQL Developer F5)' % base,
        '-- 입력 : %s · 2026-12-04 16:24 회신 뒤 미확인 2건(근무 달력 색인 열 순서, 12-03 18시 구간 통계)' % NAME,
        '-- 사내 ZIOUI1 %s 조회 기준으로 확인' % at,
        '-- F3, F4 는 DBA_HIST 조회 권한 필요. ORA-00942 가 나면 DBA 에 실행 요청', P.LINE, '', ''])
    parts = [P.block('L0', '현재 스키마 고정(파일 첫 쿼리)', P.SCHEMA_NOTES, P.SCHEMA_SQL)] + [P.block(k, ti, n, s) for k, ti, n, s in E]
    stmts = [dict(key='L0', sql=P.SCHEMA_SQL, plsql=False)] + [dict(key=k, sql=s, plsql=False) for k, ti, n, s in E]
    P.write_out(P.out_dir('perfbatch', 'SCP'), base, head, parts, stmts, dict(kind='batch', unit='SCP', targets=[NAME], objects=[NAME], jobs=[], programs=[NAME], missing=[], side=[], versions=[]))
    print(base)
