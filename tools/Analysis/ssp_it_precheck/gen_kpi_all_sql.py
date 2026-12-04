# -*- coding: utf-8 -*-
"""SSP KPI 배치 7종 실행 쿼리 파일 생성(Oracle, 클라우드 실행용)
  python gen_kpi_all_sql.py <실행일 YYYYMMDD> <출력 .sql> [--check]
  대상 = AS-IS 운영 JOB 목록(Doc/asisfacts/ref_ssp/prod_jobs.csv) 의 SSP KPI JOB 7개. gen_kpi_sql.py(2종) 를 7종으로 넓힌 판
  실행 블록 = 사내 ZIOUI1 JOB_ACTION 을 생성 때 새로 읽어 씀. BR 은 같은 날 두 번 넣지 않도록 실행 전 확인을 덧붙임(원문 = INSERT 만, 삭제 · PK 없음)
  --check : 조회 문장은 ZIOUI1 에서 실행, PL/SQL 블록은 DBMS_SQL.PARSE 로 컴파일만(실행하지 않음)
  생성 2026-12-03"""
import sys, io, datetime
sys.stdout.reconfigure(encoding='utf-8')
import os as _vc_os, sys as _vc_sys
_HARNESS_DIR = _vc_os.path.join(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__)))), 'Harness')
try:
    if _HARNESS_DIR not in _vc_sys.path:
        _vc_sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    TOOLS = _vc.tools_root()
except Exception:
    TOOLS = _vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__))))
sys.path.insert(0, _vc_os.path.join(TOOLS, 'DbConn'))
import dbconn

DAY, OUT = sys.argv[1], sys.argv[2]
LINE = '-- ' + '=' * 110
WD = datetime.datetime.strptime(DAY, '%Y%m%d').strftime('%a').upper()

# (키, SP, 운영 주기, 기준 일자, 다시 실행, 쓰는 테이블)
PGM = [
    ('R1', 'PR_SSP_KPI_USR_URGENT_SHIP_REQ', '매일 07:00', '집계일 = 실행일 - 1',
     '집계일 행을 지우고 다시 넣음', 'SSP_KPI_USR_URGENT_SHIP_REQ'),
    ('R2', 'PR_SSP_KPI_BR_BOD_REGISTRATION', '매일 07:10', '집계일 = 실행일',
     '지우지 않고 INSERT 만 함. PK 없음. 같은 날 두 번 실행하면 행이 두 벌. 실행 전 확인을 덧붙임', 'SSP_KPI_BR_BOD_REGISTRATION'),
    ('R3', 'PR_SSP_KPI_SHIPMENT_PSI_DW', '매주 월 06:00', '집계일 SUM_YYYYMMDD = 실행일',
     '같은 집계일 행을 지우고 다시 넣음. 월요일이 아닌 날 실행하면 월요일이 아닌 집계일 행이 생기고 다음 회차 시작일 판정에 쓰임', 'SSP_KPI_SHIPMENT_PSI'),
    ('R4', 'PR_SSP_KPI_ASR_AUTO_SO_RATE', '매주 일, 월 07:00', '실행일이 속한 주의 전주 월~일',
     '전주 월~일 행을 지우고 다시 넣음', 'SSP_KPI_ASR_AUTO_SO_RATE, SSP_KPI_ASR_AUTO_SO_RATE_DW'),
    ('R5', 'PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY', '매주 월 11:00', '실행일이 속한 주의 전주 월~일',
     '전주 월~일 행을 지우고 다시 넣음', 'SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY'),
    ('R6', 'PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY', '매주 월 11:20', '실적 = 전주 월~일, 계획 = 이번 주 월~일',
     '구간 행을 지우고 다시 넣음. 이번 주 계획(VERSION_TYPE PLAN)은 실행 시점 확정 수량으로 바뀌고 다음 주 실행 때 계획 수량으로 쓰임', 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY, SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C'),
    ('R7', 'PR_SSP_KPI_SPA_OTD1', '매주 월 01:00~21:45 15분마다', '계획 = 이번 주 월~일, 실적 = 전주 월~일',
     '월요일 01시(계획), 월요일 06~21시(실적)에만 처리함. 그 밖의 시각에는 로그만 남기고 행을 만들지 않음. 계획은 이번 주 행이 있으면 건너뜀, 실적은 이미 들어간 법인을 건너뜀', 'SSP_KPI_SPA_OTD1, SSP_KPI_SPA_OTD1_C'),
]
NAMES = [p[1] for p in PGM]
JOBS = ['JOB_' + n for n in NAMES]

t = dbconn.connect('tobe'); c = t.cursor()
c.execute("SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); at = c.fetchone()[0]
act, ddl = {}, {}
for j in JOBS:
    c.execute("SELECT job_action FROM all_scheduler_jobs WHERE owner = 'SCM_MGR' AND job_name = :j", j=j)
    r = c.fetchone()
    if r is None:
        raise SystemExit('JOB 없음: ' + j)
    a = r[0]; act[j] = (a.read() if hasattr(a, 'read') else a).strip()
for p in NAMES:
    c.execute("SELECT TO_CHAR(last_ddl_time, 'YYYY-MM-DD HH24:MI:SS') || ' ' || status FROM all_objects WHERE owner = 'SCM_MGR' AND object_name = :p AND object_type = 'PROCEDURE'", p=p)
    r = c.fetchone()
    ddl[p] = r[0] if r else '없음'

PRM = "WITH PRM AS (SELECT '%s' AS P_DAY FROM DUAL)   /* 실행일. 이 줄의 값만 바꿔 실행 */" % DAY
# 실행일 기준 구간: D0 = 실행일, D1 = 전일, PW = 전주 월~일, CW = 이번 주 월~일
DAYS = PRM + """
, D AS (
    SELECT PRM.P_DAY AS D0
         , TO_CHAR(TO_DATE(PRM.P_DAY, 'YYYYMMDD') - 1, 'YYYYMMDD') AS D1
         , TO_CHAR(TRUNC(TO_DATE(PRM.P_DAY, 'YYYYMMDD'), 'IW') - 7, 'YYYYMMDD') AS PW_FROM
         , TO_CHAR(TRUNC(TO_DATE(PRM.P_DAY, 'YYYYMMDD'), 'IW') - 1, 'YYYYMMDD') AS PW_TO
         , TO_CHAR(TRUNC(TO_DATE(PRM.P_DAY, 'YYYYMMDD'), 'IW'), 'YYYYMMDD') AS CW_FROM
         , TO_CHAR(TRUNC(TO_DATE(PRM.P_DAY, 'YYYYMMDD'), 'IW') + 6, 'YYYYMMDD') AS CW_TO
      FROM PRM
)"""


def cnt(no, pgm, tbl, col, frm, to, extra=''):
    w = "T.%s BETWEEN D.%s AND D.%s%s" % (col, frm, to, extra)
    return ("SELECT '%s' AS NO, '%s' AS PROGRAM_NAME, '%s' AS TABLE_NAME, D.%s AS RANGE_FROM, D.%s AS RANGE_TO\n"
            "     , (SELECT COUNT(*) FROM %s T WHERE %s) AS RANGE_CNT\n"
            "     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM %s T WHERE %s) AS RANGE_LAST_CREATED\n"
            "     , (SELECT MAX(T.%s) FROM %s T) AS TABLE_LAST_DAY\n"
            "  FROM D") % (no, pgm, tbl + ('(' + extra.split("'")[1] + ')' if extra else ''), frm, to, tbl, w, tbl, w, col, tbl)


K0_PARTS = [
    cnt('R1', 'USR_URGENT_SHIP_REQ', 'SSP_KPI_USR_URGENT_SHIP_REQ', 'YYYYMMDD', 'D1', 'D1'),
    cnt('R2', 'BR_BOD_REGISTRATION', 'SSP_KPI_BR_BOD_REGISTRATION', 'YYYYMMDD', 'D0', 'D0'),
    cnt('R3', 'SHIPMENT_PSI_DW', 'SSP_KPI_SHIPMENT_PSI', 'SUM_YYYYMMDD', 'D0', 'D0'),
    cnt('R4', 'ASR_AUTO_SO_RATE', 'SSP_KPI_ASR_AUTO_SO_RATE', 'YYYYMMDD', 'PW_FROM', 'PW_TO'),
    cnt('R4', 'ASR_AUTO_SO_RATE', 'SSP_KPI_ASR_AUTO_SO_RATE_DW', 'YYYYMMDD', 'PW_FROM', 'PW_TO'),
    cnt('R5', 'DIA_DELIVERY_INSTRUCTION_ACCURACY', 'SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY', 'YYYYMMDD', 'PW_FROM', 'PW_TO'),
    cnt('R6', 'SPA_SHIPPING_PLAN_ACCURACY', 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY', 'YYYYMMDD', 'PW_FROM', 'PW_TO'),
    cnt('R6', 'SPA_SHIPPING_PLAN_ACCURACY', 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C', 'YYYYMMDD', 'PW_FROM', 'PW_TO', " AND T.VERSION_TYPE = 'RESULT'"),
    cnt('R6', 'SPA_SHIPPING_PLAN_ACCURACY', 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C', 'YYYYMMDD', 'CW_FROM', 'CW_TO', " AND T.VERSION_TYPE = 'PLAN'"),
    cnt('R7', 'SPA_OTD1', 'SSP_KPI_SPA_OTD1', 'YYYYMMDD', 'PW_FROM', 'PW_TO'),
    cnt('R7', 'SPA_OTD1', 'SSP_KPI_SPA_OTD1_C', 'YYYYMMDD', 'PW_FROM', 'PW_TO', " AND T.VERSION_TYPE = 'RESULT'"),
    cnt('R7', 'SPA_OTD1', 'SSP_KPI_SPA_OTD1_C', 'YYYYMMDD', 'CW_FROM', 'CW_TO', " AND T.VERSION_TYPE = 'PLAN'"),
]

S = []  # (key, title, notes, sql, plsql)
S.append(('K0', 'KPI 테이블별 실행 대상 구간 건수(실행 전, 실행 뒤 같은 쿼리 다시 실행)',
          ['확인 : NO = 아래 실행 블록 번호. RANGE_FROM ~ RANGE_TO = 실행일 기준 SP 가 지우고 다시 넣는 구간',
           'R2 의 RANGE_CNT 가 1 이상이면 [R2] 를 실행하지 않음(실행하면 [R2] 블록이 멈춤)',
           '실행 뒤 다시 돌려 RANGE_LAST_CREATED 가 실행 시각으로 바뀌었는지 확인'],
          DAYS + '\n' + '\n UNION ALL\n'.join(K0_PARTS) + '\n ORDER BY 1, 3', False))
S.append(('K1', 'KPI JOB 7개 상태 · 실행 중 JOB',
          ['확인 : ENABLED = TRUE 면 스케줄대로 자동 실행됨. RUNNING_SID 값이 있으면 실행 중이므로 같은 블록 실행하지 않음'],
          """SELECT J.JOB_NAME
     , J.ENABLED
     , J.STATE
     , J.REPEAT_INTERVAL
     , J.LAST_START_DATE
     , J.LAST_RUN_DURATION
     , J.NEXT_RUN_DATE
     , R.SESSION_ID AS RUNNING_SID
  FROM ALL_SCHEDULER_JOBS J
  LEFT JOIN ALL_SCHEDULER_RUNNING_JOBS R
    ON R.OWNER    = J.OWNER
   AND R.JOB_NAME = J.JOB_NAME
 WHERE J.OWNER = 'SCM_MGR'
   AND J.JOB_NAME IN (%s)
 ORDER BY J.JOB_NAME""" % ',\n                      '.join("'%s'" % j for j in JOBS), False))
S.append(('K2', 'PR_SSP_KPI_SHIPMENT_PSI_DW 입력 자료(일마감 결과) 최근 일자',
          ['확인 : [R3] 은 SSP_ANL_SHIP_PLAN_40, SSP_ANL_SHIP_PLAN_C 를 읽음. 실행일 일마감이 끝난 뒤 [R3] 실행'],
          PRM + """
SELECT '40' AS SRC
     , MAX(A.PLAN_START_YYYYMMDD) AS LAST_PLAN_START
     , SUM(CASE WHEN A.PLAN_START_YYYYMMDD = PRM.P_DAY THEN 1 ELSE 0 END) AS DAY_ROWS
  FROM SSP_ANL_SHIP_PLAN_40 A
     , PRM
 WHERE A.PLAN_START_YYYYMMDD >= TO_CHAR(TO_DATE(PRM.P_DAY, 'YYYYMMDD') - 7, 'YYYYMMDD')
 UNION ALL
SELECT 'C'
     , MAX(A.PLAN_START_YYYYMMDD)
     , SUM(CASE WHEN A.PLAN_START_YYYYMMDD = PRM.P_DAY THEN 1 ELSE 0 END)
  FROM SSP_ANL_SHIP_PLAN_C A
     , PRM
 WHERE A.PLAN_START_YYYYMMDD >= TO_CHAR(TO_DATE(PRM.P_DAY, 'YYYYMMDD') - 7, 'YYYYMMDD')""", False))

BR_GUARD = """DECLARE
  N_CNT NUMBER;
BEGIN
  /* 실행 전 확인(원문에 없음) : 실행일 행이 이미 있으면 멈춤. 원문은 INSERT 만 하고 PK 가 없어 다시 실행하면 같은 행이 한 번 더 들어감 */
  SELECT COUNT(*) INTO N_CNT FROM SSP_KPI_BR_BOD_REGISTRATION WHERE YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD');
  IF N_CNT > 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'SSP_KPI_BR_BOD_REGISTRATION 실행일 행 ' || N_CNT || '건 있음. 다시 실행하지 않음');
  END IF;"""
for key, name, cyc, basis, rerun, tbl in PGM:
    body = act['JOB_' + name]
    if name == 'PR_SSP_KPI_BR_BOD_REGISTRATION':
        body = body.replace('BEGIN', BR_GUARD, 1)
    notes = ['JOB : JOB_%s(운영 %s) · %s(실행 시각 SYSDATE 기준, 날짜 인자 없음)' % (name, cyc, basis),
             '쓰는 테이블 : %s' % tbl, '다시 실행 : %s' % rerun, '변경 문장. 프로그램 안에서 COMMIT 함']
    if name == 'PR_SSP_KPI_SPA_OTD1' and WD != 'MON':
        notes.append('실행일 %s(%s) 은 월요일이 아님. 이 날 실행하면 행이 생기지 않음' % (DAY, WD))
    if name == 'PR_SSP_KPI_SHIPMENT_PSI_DW':
        notes.append('실행 전 [K2] 로 실행일 일마감 결과 확인')
    S.append((key, '%s 실행' % name, notes, body, True))

S.append(('L1', 'KPI 프로그램 실행 로그(실행일)',
          ['확인 : START 뒤 END. ERROR 면 LOG_MESSAGE, SQL_ERR_MSG 회신. END 의 DESCRIPTION = 소요 시간'],
          PRM + """
SELECT L.EVENT_DATE
     , L.PROGRAM_NAME
     , L.LOG_TYPE
     , L.LOG_COUNT
     , SUBSTR(L.LOG_MESSAGE, 1, 200) AS LOG_MESSAGE
     , SUBSTR(L.DESCRIPTION, 1, 300) AS DESCRIPTION
     , L.SQL_ERR_CODE
     , SUBSTR(L.SQL_ERR_MSG, 1, 300) AS SQL_ERR_MSG
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.EVENT_DATE >= TO_DATE(PRM.P_DAY, 'YYYYMMDD')
   AND L.EVENT_DATE <  TO_DATE(PRM.P_DAY, 'YYYYMMDD') + 1
   AND L.PROGRAM_NAME IN (%s)
 ORDER BY L.EVENT_DATE DESC""" % ',\n                         '.join("'%s'" % n for n in NAMES), False))

PIN = ', '.join("'%s'" % n for n in NAMES)
S.append(('L2', 'KPI 프로그램 수행시간(실행일, 시작, 종료, 소요시간, 상태)',
          ['확인 : 실행 1회마다 1행. 상태 = OK 면 정상, ERROR 면 [L1] 의 LOG_MESSAGE, SQL_ERR_MSG 회신',
           '소요시간 = 같은 프로그램의 START 와 그 뒤 END(또는 ERROR) 를 짝지은 시간(분 : 초). END, ERROR 가 없으면 상태 = 종료 로그 없음'],
          PRM + """
, LOG0 AS (
    SELECT L.PROGRAM_NAME
         , L.LOG_TYPE
         , L.EVENT_DATE
         , COUNT(CASE WHEN L.LOG_TYPE = 'START' THEN 1 END)
             OVER (PARTITION BY L.PROGRAM_NAME
                       ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 2)
                        ROWS UNBOUNDED PRECEDING) AS EXEC_NO
      FROM SCM_SYS_LOG_BATCH L
         , PRM
     WHERE L.EVENT_DATE >= TO_DATE(PRM.P_DAY, 'YYYYMMDD')
       AND L.EVENT_DATE <  TO_DATE(PRM.P_DAY, 'YYYYMMDD') + 1
       AND L.PROGRAM_NAME IN (%s)
       AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
)
, RUN AS (
    SELECT PROGRAM_NAME
         , EXEC_NO
         , MIN(CASE WHEN LOG_TYPE = 'START' THEN EVENT_DATE END) AS START_DT
         , MAX(CASE WHEN LOG_TYPE <> 'START' THEN EVENT_DATE END) AS END_DT
         , MAX(CASE WHEN LOG_TYPE = 'ERROR' THEN 'ERROR' END) AS ERR
      FROM LOG0
     WHERE EXEC_NO > 0
     GROUP BY PROGRAM_NAME
            , EXEC_NO
)
, SEQ AS (
    SELECT R.*
         , ROUND((END_DT - START_DT) * 86400) AS SEC
      FROM RUN R
)
SELECT PROGRAM_NAME
     , TO_CHAR(START_DT, 'YYYY-MM-DD HH24:MI:SS') AS "시작"
     , TO_CHAR(END_DT, 'YYYY-MM-DD HH24:MI:SS') AS "종료"
     , CASE WHEN SEC IS NOT NULL THEN TO_CHAR(TRUNC(SEC / 60), 'FM9900') || ':' || TO_CHAR(MOD(SEC, 60), 'FM00') END AS "소요시간"
     , CASE WHEN ERR IS NOT NULL THEN ERR
            WHEN END_DT IS NULL THEN '종료 로그 없음'
            ELSE 'OK' END AS "상태"
  FROM SEQ
 ORDER BY START_DT
        , PROGRAM_NAME""" % PIN, False))

if '--check' in sys.argv:
    c.callTimeout = 180000
    for k, title, notes, sql, pl in S:
        t0 = datetime.datetime.now()
        try:
            if pl:
                c.execute("DECLARE N INTEGER := DBMS_SQL.OPEN_CURSOR; BEGIN DBMS_SQL.PARSE(N, :s, DBMS_SQL.NATIVE); DBMS_SQL.CLOSE_CURSOR(N); END;", s=sql)
                print('[%s] 컴파일 통과(실행 안 함)' % k)
            else:
                c.execute(sql); rows = c.fetchall()
                print('[%s] %.1f초 · %d행 · %s' % (k, (datetime.datetime.now() - t0).total_seconds(), len(rows), str(rows[:12])[:1500]))
        except Exception as e:
            print('[%s] 오류 %s' % (k, str(e).split('\n')[0][:200]))
    t.rollback()
t.close()


def blk(k, title, notes, sql, pl):
    body = sql.rstrip().rstrip(';') + ';' + ('\n\n/' if pl else '')
    return '\n'.join([LINE, '-- [%s] %s' % (k, title)] + ['-- ' + n for n in notes] + [LINE, body, '', ''])


head = [LINE, '-- SSP KPI 배치 7종 실행, Oracle(클라우드), 실행일 %s(%s)' % (DAY, WD),
        '-- 대상(AS-IS 운영 JOB 7개, TO-BE 프로그램 상태는 사내 ZIOUI1 %s 조회) :' % at]
head += ['--   [%s] %s · 운영 %s · %s' % (k, n, cy, ddl[n]) for k, n, cy, _b, _r, _t in PGM]
head += ['-- 7개 SP 인자 없음. 기준 일자는 실행 시각(SYSDATE) 이라 실행일 당일에 실행',
         '-- 서로 결과를 넘기지 않음. 필요한 블록만 골라 실행. 운영 순서는 [R1]~[R7] 순서(월요일 06:00 PSI → 07:00 ASR → 11:00 DIA → 11:20 SPA)',
         '-- 순서 : [K0] [K1] 확인 → 필요한 [R#] 실행 → [K0] 다시 실행 → [L1] [L2] 확인',
         '-- 실행 : DBeaver = 쿼리 · 블록 안에 커서를 두고 Ctrl+Enter(블록 아래 / 줄은 실행하지 않음). SQL Developer · SQLcl = 블록과 / 줄까지 선택해 실행',
         '--        파일 전체 실행(F5, Alt+X)은 하지 않음. [R1]~[R7] 이 한꺼번에 돌아감',
         '-- 주의 : [R#] 은 프로그램 안에서 COMMIT 함. 되돌릴 수 없음',
         '-- 실행문 = TO-BE JOB 실행문(사내 ZIOUI1 %s 조회). [R2] 는 실행일 행이 있으면 멈추는 확인을 앞에 덧붙임' % at,
         '-- 생성 %s · tools/Analysis/ssp_it_precheck/gen_kpi_all_sql.py' % datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), LINE, '', '']
io.open(OUT, 'w', encoding='utf-8', newline='\r\n').write('\n'.join(head) + ''.join(blk(*x) for x in S).rstrip() + '\n')
print('written', OUT)
