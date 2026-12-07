# -*- coding: utf-8 -*-
"""PR_SCP_XLS_PSI_GLOBAL, PR_SCP_XLS_PSI_GLOBAL_SMALL 최근 N시간 배치 로그 조회 쿼리(클라우드, 조회만)
사용: python -u _tmp_gen_log1h_xls_psi_global.py [시간(기본 1)]"""
import os, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import perf_check as P

NAMES = ['PR_SCP_XLS_PSI_GLOBAL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL']
HOURS = float(sys.argv[1]) if len(sys.argv) > 1 else 1
IN = ', '.join("'%s'" % n for n in NAMES)
PRM = "WITH PRM AS (SELECT %s AS P_HOURS FROM DUAL)   /* 조회 시간(시간 단위). 이 줄의 값만 바꿔 실행 */" % ('%g' % HOURS)
ORD = "DECODE(L.LOG_TYPE, 'START', 1, 'END', 8, 'ERROR', 9, 5)"   # 같은 초 = START 먼저, END, ERROR 마지막(TXN 'Process Complete' 가 END 와 같은 초)

Q = []
Q.append(('G1', '최근 로그 전체(프로그램별 시각 순)', [
    '확인 : 두 프로시저가 최근 P_HOURS 시간 안에 남긴 로그 줄 전부. STEP_SEC = 같은 프로그램 바로 앞 줄과의 간격(초)',
    'START 줄 DESCRIPTION 에 단계 이름, END 줄 DESCRIPTION 에 [사업부][계획::종류::순번][분:초], ERROR 줄 SQL_ERR_MSG 에 오류'],
    PRM + "\nSELECT L.PROGRAM_NAME\n     , L.EVENT_DATE\n     , L.LOG_TYPE\n     , L.LOG_COUNT\n"
    "     , ROUND((L.EVENT_DATE - LAG(L.EVENT_DATE) OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, L.LOG_COUNT)) * 86400) AS STEP_SEC\n"
    "     , SUBSTR(L.DESCRIPTION, 1, 150) AS DESCRIPTION\n     , SUBSTR(L.LOG_MESSAGE, 1, 100) AS LOG_MESSAGE\n     , SUBSTR(L.SQL_ERR_MSG, 1, 200) AS SQL_ERR_MSG\n     , L.CREATED_BY\n"
    "  FROM SCM_SYS_LOG_BATCH L\n     , PRM\n WHERE L.PROGRAM_NAME IN (%s)\n   AND L.EVENT_DATE >= SYSDATE - PRM.P_HOURS / 24\n"
    " ORDER BY L.PROGRAM_NAME\n        , L.EVENT_DATE\n        , L.LOG_COUNT" % IN))
Q.append(('G2', '끝난 회차(END, ERROR 줄)', [
    '확인 : 회차가 끝날 때 남는 END, ERROR 줄. END 줄 DESCRIPTION = [사업부::주기][계획::종류::순번][분:초], 마지막 [분:초] 가 프로시저가 잰 소요',
    'FIRST_LOG_AFTER_PREV = 같은 프로그램 앞 END, ERROR 다음 첫 로그 시각(조회 시간 안). 끝 기록 없이 끊긴 회차가 있으면 그 회차까지 합쳐 보임'],
    PRM + "\n, L AS (\nSELECT L.PROGRAM_NAME\n     , L.EVENT_DATE\n     , L.LOG_TYPE\n     , L.LOG_COUNT\n     , L.DESCRIPTION\n     , L.SQL_ERR_MSG\n"
    "     , SUM(CASE WHEN L.LOG_TYPE IN ('END', 'ERROR') THEN 1 ELSE 0 END) OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, %s, L.LOG_COUNT ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS GRP\n"
    "  FROM SCM_SYS_LOG_BATCH L\n     , PRM\n WHERE L.PROGRAM_NAME IN (%s)\n   AND L.EVENT_DATE >= SYSDATE - PRM.P_HOURS / 24\n)\n"
    "SELECT E.PROGRAM_NAME\n     , (SELECT MIN(F.EVENT_DATE) FROM L F WHERE F.PROGRAM_NAME = E.PROGRAM_NAME AND NVL(F.GRP, 0) = NVL(E.GRP, 0)) AS FIRST_LOG_AFTER_PREV\n"
    "     , E.EVENT_DATE AS END_DATE\n     , E.LOG_TYPE AS END_TYPE\n     , SUBSTR(E.DESCRIPTION, 1, 150) AS DESCRIPTION\n     , SUBSTR(E.SQL_ERR_MSG, 1, 200) AS SQL_ERR_MSG\n"
    "  FROM L E\n WHERE E.LOG_TYPE IN ('END', 'ERROR')\n ORDER BY E.PROGRAM_NAME\n        , E.EVENT_DATE" % (ORD, IN)))
Q.append(('G3', '지금 실행 중으로 보이는 회차(마지막 줄이 END, ERROR 아님)', [
    '확인 : 프로그램별 마지막 로그가 END, ERROR 가 아니면 실행 중이거나 끝 기록 없이 끊긴 회차. LAST_GAP_MIN = 마지막 로그 뒤 지난 분',
    '0행이면 조회 시간 안 두 프로그램 모두 마지막 줄이 END, ERROR'],
    PRM + "\n, L AS (\nSELECT L.PROGRAM_NAME\n     , L.EVENT_DATE\n     , L.LOG_TYPE\n     , L.DESCRIPTION\n"
    "     , ROW_NUMBER() OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE DESC, L.LOG_COUNT DESC) AS RN\n"
    "  FROM SCM_SYS_LOG_BATCH L\n     , PRM\n WHERE L.PROGRAM_NAME IN (%s)\n   AND L.EVENT_DATE >= SYSDATE - PRM.P_HOURS / 24\n)\n"
    "SELECT L.PROGRAM_NAME\n     , L.EVENT_DATE AS LAST_LOG_DATE\n     , L.LOG_TYPE\n     , SUBSTR(L.DESCRIPTION, 1, 150) AS LAST_DESCRIPTION\n"
    "     , ROUND((SYSDATE - L.EVENT_DATE) * 1440, 1) AS LAST_GAP_MIN\n  FROM L\n WHERE L.RN = 1\n   AND L.LOG_TYPE NOT IN ('END', 'ERROR', 'TXN')\n ORDER BY L.PROGRAM_NAME" % IN))

if __name__ == '__main__':
    base = 'BATCH_최근로그_PR_SCP_XLS_PSI_GLOBAL_외1_%s' % datetime.datetime.now().strftime('%Y%m%d_%H%M')
    head = '\n'.join([P.LINE, '-- BATCHJOB 최근 로그 조회(2개 대상) · Oracle(클라우드) · 조회만 수행',
        '-- 실행 : DBeaver 에서 쿼리 하나씩(커서를 쿼리 안에 두고 Ctrl+Enter). 한 번에 실행은 %s_일괄.sql(SQL*Plus, SQL Developer F5)' % base,
        '-- 대상 : %s · 조회 시간 %g시간(PRM 줄 P_HOURS 값만 바꿔 다시 실행)' % (', '.join(NAMES), HOURS),
        '-- SCM_SYS_LOG_BATCH 는 색인 없음(사내 195,627행, 전체 읽기). EVENT_DATE 기준', P.LINE, '', ''])
    parts = [P.block('L0', '현재 스키마 고정(파일 첫 쿼리)', P.SCHEMA_NOTES, P.SCHEMA_SQL)] + [P.block(k, ti, n, s) for k, ti, n, s in Q]
    stmts = [dict(key='L0', sql=P.SCHEMA_SQL, plsql=False)] + [dict(key=k, sql=s, plsql=False) for k, ti, n, s in Q]
    P.write_out(P.out_dir('perfbatch', 'SCP'), base, head, parts, stmts, dict(kind='batch', unit='SCP', targets=NAMES, objects=NAMES, jobs=[], programs=NAMES, missing=[], side=[], versions=[]))
