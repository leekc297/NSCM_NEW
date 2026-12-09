# -*- coding: utf-8 -*-
"""끊긴 배치 회차 판정 점검 쿼리 생성기(VMO DB 엔지니어 역할 도구, 2026-12-08 작업 RT20261208_230158_dbeng_7)

쓰는 법
  python tools/Role/dbeng/batch_orphan_check.py gen --programs PR_A,PKG_B.P_C [--days 14] [--owner SCM_MGR] [--max 50] [--domain SCP]
      사내 ZIOUI1 에서 프로그램 → 객체, JOB 을 읽어 점검 쿼리를 만듦
      출력 Doc/PERF_점검/BATCH/<도메인>/BATCH_미종료점검_<대상>_<시각>.sql(DBeaver), _일괄.sql(SQL*Plus, SQL Developer F5), _statements.json
  python tools/Role/dbeng/batch_orphan_check.py verify <_statements.json 경로> [--sqlplus]
      만든 쿼리를 사내 ZIOUI1 에서 조회만 실행. 블록별 초, 행 수 → <이름>_검증.txt. --sqlplus 면 _일괄.sql 을 SQL*Plus 로 통째 실행해 ORA-, SP2- 줄 수를 셈
  도메인 = 첫 프로그램 객체 이름의 업무 글자(PKG_DMF* → DM, PR_SCP_* → SCP, SSP, FP). 못 읽으면 SCM. --domain 으로 지정

회차 정의(perf_check.py [L2] 와 같은 기준)
  SCM_SYS_LOG_BATCH 에서 프로그램별로 EVENT_DATE 순서(같은 초면 ROWID 순서 = 기록 순서)로 줄을 세우고 START 줄마다 회차를 새로 엶
  2026-12-09 변경 : 같은 초 순서를 START, 단계 로그, ERROR, END 에서 ROWID 로 바꿈. perf_check.py [L2] 는 아직 START 우선(같은 초 END, START 가 이어지면 회차가 밀림)
  회차 안에 END, ERROR 줄이 0건이면 미종료 회차. 회차 구간 = START ~ 다음 START(없으면 지금)
  LOG_TYPE 은 UPPER 로 비교함. PR_SCM_SYS_LOG_BATCH 는 로그 INSERT 가 실패하면 예외 경로에서 LOG_TYPE 을 소문자 'error' 로 남김
    (Doc/UIDesign/DMF0035/facts/procs/PR_SCM_SYS_LOG_BATCH.sql:128). 이 줄도 ERROR 와 같이 회차 종료로 셈
  perf_check.py [L2-0] 의 DONE_RUNS < RUNS 는 미종료 회차가 있다는 것만 알려 줌. 이 쿼리는 미종료 회차마다 원인 근거를 1행에 모음
  SCM_SYS_LOG_BATCH 에 세션 구분 열이 없음(2026-12-09 사내 ZIOUI1 ALL_TAB_COLUMNS 24열 확인, ATTRIBUTE1~5 최근 14일 값 0건, CREATED_BY 는 계정명)
  그래서 회차는 START 누적 건수로만 묶음. 근거 PKG_DMF0003_01.P_DMF0003_01_GET_MKT_FCST_DATA 원문
    2026-11-29 12:17:59 END, START 같은 초 · 2026-11-30 11:00:33 START, ERROR, START, END 같은 초 · 2026-11-26 11:16:41~47 END, START 같은 초 3번 연속
    START 우선 순서로는 END 가 뒤 회차로 밀려 앞 회차가 미종료로 잡혔음. ROWID 순서로 3사례 모두 회차마다 END 1건으로 묶임
  두 호출이 동시에 돌아 START, START, END, END 순서면 앞 회차 END 0건, 뒤 회차 2건. 겹친 실행 판정(해석 규칙 8)으로 따로 표시함

결과 열
  START_DATE, NEXT_START, WIN_MIN          회차 시작, 다음 START, 구간 분
  LAST_LOG_TYPE, LAST_LOG_DATE, LAST_LOG_MSG 회차 안 마지막 로그 줄(단계 번호가 있으면 어디까지 갔는지)
  ASH_CNT, ASH_LAST                        GV$ACTIVE_SESSION_HISTORY 표본 수(1표본 = 1초), 마지막 표본 시각. 메모리 보존이라 최근 몇 시간만 있음
  HIST_CNT, HIST_LAST                      DBA_HIST_ACTIVE_SESS_HISTORY 표본 수(1표본 = 10초), 마지막 표본 시각. AWR 보존 기간(사내 8일)
  ASH_SESS, ASH_SESS_ALIVE                 구간 마지막 표본의 세션(인스턴스,SID,SERIAL#)과 그 세션이 GV$SESSION 에 지금 남아 있는지
  SESS_CNT, SESS_INFO                      GV$SESSION 에서 이 프로그램 객체나 JOB 을 실행 중인 세션 중, 현재 호출 시작 뒤 첫 회차가 이 회차인 세션
  PROG_SESS_NOW                            이 프로그램 객체나 JOB 을 지금 실행 중인 세션 수(회차 구분 없음)
  JOB_NAME, JOB_STATUS, JOB_START, JOB_END, JOB_ERROR  회차 시작을 감싸는 ALL_SCHEDULER_JOB_RUN_DETAILS 회차. 실행 중이면 ALL_SCHEDULER_RUNNING_JOBS 로 RUNNING
  PROG_RUNS, PROG_END_CNT                  조회 기간 이 프로그램 전체 회차 수, END 와 ERROR 줄 수
  OVL_START, OVL_END_CNT                   이 회차 뒤 END 가 붙은 첫 회차의 START, 그 회차 END 와 ERROR 줄 수(겹친 실행 근거)
  JUDGE                                    아래 해석 규칙 1~8 을 SQL 로 계산한 값(판정 순서 1, 2, 8, 3, 4, 5, 6, 7)

클라우드 회신 해석 규칙(_일괄.sql 결과 파일 또는 DBeaver 결과를 받았을 때)
  0. [B1] 이 ORA-00942, ORA-01031 이면 DBA_HIST 권한 없음 → [B2] 결과를 씀. [B2] 도 같은 오류면 V$ 권한 없음 → [B3](로그, JOB 만) 결과를 쓰고 DBA 에 [B1] 실행 요청
     [B0] 이 오류면 결과 전체를 쓰지 않음(현재 스키마가 달라 다른 표를 읽음). 0행 = 조회 기간에 미종료 회차 없음
  1. JUDGE '실행 중' : SESS_CNT > 0, ASH_SESS_ALIVE = Y, JOB_STATUS = RUNNING 중 하나. 끊긴 회차가 아님. 끝날 때까지 기다리거나 perf_check.py [L4] [L8] 로 위치를 봄
  2. JUDGE 'JOB 비정상 종료(FAILED 등)' : 스케줄러가 회차를 실패, 중지로 끝냄. JOB_ERROR 와 ALL_SCHEDULER_JOB_RUN_DETAILS.ADDITIONAL_INFO 를 회신 요청. 프로그램이 ERROR 로그를 남기기 전에 세션이 끝남
  3. JUDGE 'END 로그 없는 프로그램' : 조회 기간 이 프로그램 END, ERROR 줄이 0건. 원문에 END 기록이 없는 구조라 회차 끊김이 아님. 원문 확인 대상으로 적음
  4. JUDGE 'JOB 정상 종료, END 누락' : JOB 은 SUCCEEDED 인데 END 줄이 없음. 프로그램이 END 를 쓰지 않고 끝나는 경로(조기 RETURN, 예외 삼킴)가 있음. LAST_LOG_TYPE 이후 원문 경로를 봄
  5. JUDGE '세션 끊김' : 구간에 ASH 표본이 있고 지금 세션이 없음. 마지막 표본 시각(ASH_LAST, HIST_LAST 중 늦은 값) 무렵 세션이 끝남(KILL, 접속 끊김, 인스턴스 재시작). 그 시각의 alert log, 리스너 로그 회신 요청
  6. JUDGE '근거 없음(다음 실행 시작됨)' : 표본, 세션, JOB 기록 없음. 1초 미만 회차는 ASH 에 안 남고, 화면에서 부른 프로그램은 JOB 이 없음. LAST_LOG_TYPE 과 원문으로 판단
  7. JUDGE '근거 없음' : 다음 START 도 없는 마지막 회차. 6 과 같고 실행 중이 아님
  8. JUDGE '겹친 실행(END 수 맞음)' : 이 회차부터 END 가 붙은 첫 회차(OVL_START)까지 회차 수 n 보다 그 회차 END, ERROR 줄 수(OVL_END_CNT)가 같거나 많음
     동시 실행이나 같은 초 ROWID 순서 뒤바뀜(블록이 바뀐 경우)으로 END 가 뒤 회차에 몰린 것. 끊긴 회차가 아님
     호출 1번에 START 1번, END 2번을 남기는 프로그램이면 진짜 끊긴 회차도 이 판정으로 가려짐. 그 프로그램은 [L2] 회차별 END 수로 따로 봄
  시간대 : JOB 시각은 SYSTIMESTAMP 시간대로 바꿔 로그 EVENT_DATE(SYSDATE) 와 비교함
  같은 초에 START 가 2건 이상이면 회차 순서는 ROWID 순서. 동시에 도는 회차는 구간이 겹치지 않게 잘려 ASH 표본이 뒤 회차에 붙음
"""
import sys, os, io, re, json, argparse, datetime, subprocess, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'Analysis', 'perf_check'))
import perf_check as pc   # block, batch_text, tag_of, q, inlist, LINE 공용(일괄 실행 파일 표지를 perf_check reply 와 같게 둠)

OBJ_TYPES = "('PROCEDURE', 'FUNCTION', 'PACKAGE', 'PACKAGE BODY')"
SLOW_SEC = 5
NAME_RE = re.compile(r'^[A-Z0-9_$#.]+$')


class InputError(Exception):
    pass


def connect():
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))
    import dbconn
    t = dbconn.connect('tobe')
    t.autocommit = False
    c = t.cursor()
    c.callTimeout = 120000
    return t, c


def domain_of(obj):
    m = re.match(r'^(?:PR|PKG|SP|FN)_([A-Z]+)', obj or '')
    tok = m.group(1) if m else ''
    if tok.startswith('DM'):
        return 'DM'
    for d in ('SCP', 'SSP', 'FP'):
        if tok.startswith(d):
            return d
    return 'SCM'


def lob(v):
    return (v.read() if hasattr(v, 'read') else v) or ''


def resolve(c, owner, progs):
    """프로그램명 → 객체(이름 . 앞), 객체를 부르는 JOB. JOB_ACTION 과 JOB 의 스케줄러 프로그램 PROGRAM_ACTION 을 봄"""
    c.execute("SELECT j.job_name, j.job_action, p.program_action FROM all_scheduler_jobs j "
              "LEFT JOIN all_scheduler_programs p ON p.owner = j.owner AND p.program_name = j.program_name WHERE j.owner = :o", o=owner)
    acts = [(jn, re.sub(r'/\*.*?\*/', ' ', (lob(a) + ' ' + lob(pa)).upper(), flags=re.S)) for jn, a, pa in c.fetchall()]
    out = []
    for p in progs:
        obj = p.split('.')[0]
        c.execute("SELECT COUNT(*) FROM all_objects WHERE owner = :o AND object_name = :n AND object_type IN " + OBJ_TYPES, o=owner, n=obj)
        exists = c.fetchone()[0] > 0
        jobs = sorted(jn for jn, a in acts if re.search(r'(?<![A-Z0-9_$#])%s(?![A-Z0-9_$#])' % re.escape(obj), a)) if exists else []
        out.append(dict(program=p, object=obj, exists=exists, jobs=jobs))
    return out


def prg_cte(res):
    rows = []
    for r in res:
        for j in (r['jobs'] or [None]):
            rows.append("SELECT %s AS PROGRAM_NAME, %s AS OBJECT_NAME, %s AS JOB_NAME FROM DUAL" % (
                pc.q(r['program']), pc.q(r['object']), pc.q(j) if j else 'CAST(NULL AS VARCHAR2(128))'))
    return ", PRG AS (\n" + "\nUNION ALL\n".join(rows) + "\n)"


EMPTY_ASH = ("SELECT CAST(NULL AS VARCHAR2(4000)) AS PROGRAM_NAME\n     , CAST(NULL AS DATE) AS SAMPLE_DT\n     , CAST(NULL AS NUMBER) AS INST_ID\n"
             "     , CAST(NULL AS NUMBER) AS SESSION_ID\n     , CAST(NULL AS NUMBER) AS SESSION_SERIAL#\n     , CAST(NULL AS NUMBER) AS SAMPLE_ID\n  FROM DUAL\n WHERE 1 = 0")
PMAP_JOIN = "(M.OBJECT_ID = {a}.PLSQL_ENTRY_OBJECT_ID\n        OR M.OBJECT_ID = {a}.PLSQL_OBJECT_ID\n        OR M.JOB_NAME  = {a}.ACTION)"
# 2026-12-08 사내 실측: DBA_HIST ASH 를 PMAP 과 OR 조인하면 [B1] 7.19초, 대상 객체, JOB 으로 먼저 거른 뒤 조인하면 0.30초(필터 단계). 원천 행은 1단계 CTE 에서 거름
PMAP_FILTER = ("({a}.PLSQL_ENTRY_OBJECT_ID IN (SELECT M.OBJECT_ID FROM PMAP M WHERE M.OBJECT_ID IS NOT NULL)\n"
               "        OR {a}.PLSQL_OBJECT_ID IN (SELECT M.OBJECT_ID FROM PMAP M WHERE M.OBJECT_ID IS NOT NULL)\n"
               "        OR {a}.ACTION IN (SELECT M.JOB_NAME FROM PMAP M WHERE M.JOB_NAME IS NOT NULL))")


def orphan_sql(owner, days, mx, res, mode):
    """mode full = 로그 + GV$ASH + DBA_HIST + GV$SESSION + JOB / mem = DBA_HIST 뺌 / log = V$, DBA_HIST 뺌(로그 + JOB)"""
    progs = [r['program'] for r in res]
    jobs = sorted({j for r in res for j in r['jobs']})
    s = ["WITH PRM AS (SELECT %d AS P_DAYS, %d AS P_MAX FROM DUAL)   /* 조회 일수, 프로그램별 최근 미종료 회차 수. 이 줄의 값만 바꿔 실행 */" % (days, mx), prg_cte(res)]
    s.append(", LG AS (\nSELECT /*+ MATERIALIZE */ L.PROGRAM_NAME\n     , L.EVENT_DATE\n     , L.LOG_TYPE\n     , SUBSTR(L.LOG_MESSAGE, 1, 100) AS LOG_MESSAGE\n"
             "     , SUBSTR(L.IN_PARA_DATA, 1, 200) AS IN_PARA_DATA\n     , DECODE(UPPER(L.LOG_TYPE), 'START', 1, 'ERROR', 3, 'END', 4, 2) AS ORD\n"
             "     , COUNT(CASE WHEN UPPER(L.LOG_TYPE) = 'START' THEN 1 END)\n         OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, L.ROWID\n"
             "               ROWS UNBOUNDED PRECEDING) AS RUN_NO\n  FROM SCM_SYS_LOG_BATCH L\n     , PRM\n WHERE L.PROGRAM_NAME IN (%s)\n   AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS\n)" % pc.inlist(progs))
    s.append(", RUNS AS (\nSELECT /*+ MATERIALIZE */ LG.PROGRAM_NAME\n     , LG.RUN_NO\n     , MIN(CASE WHEN UPPER(LG.LOG_TYPE) = 'START' THEN LG.EVENT_DATE END) AS START_DATE\n"
             "     , MAX(CASE WHEN UPPER(LG.LOG_TYPE) = 'START' THEN LG.IN_PARA_DATA END) AS IN_PARA_DATA\n     , COUNT(CASE WHEN UPPER(LG.LOG_TYPE) IN ('END', 'ERROR') THEN 1 END) AS END_CNT\n"
             "     , MAX(LG.LOG_TYPE) KEEP (DENSE_RANK LAST ORDER BY LG.EVENT_DATE, LG.ORD) AS LAST_LOG_TYPE\n     , MAX(LG.EVENT_DATE) AS LAST_LOG_DATE\n"
             "     , MAX(LG.LOG_MESSAGE) KEEP (DENSE_RANK LAST ORDER BY LG.EVENT_DATE, LG.ORD) AS LAST_LOG_MSG\n  FROM LG\n WHERE LG.RUN_NO > 0\n GROUP BY LG.PROGRAM_NAME\n        , LG.RUN_NO\n)")
    s.append(", ORPH AS (\nSELECT /*+ MATERIALIZE */ X.PROGRAM_NAME\n     , X.RUN_NO\n     , X.START_DATE\n     , X.NEXT_START\n     , NVL(X.NEXT_START, SYSDATE + 1 / 1440) AS WIN_END\n"
             "     , X.IN_PARA_DATA\n     , X.LAST_LOG_TYPE\n     , X.LAST_LOG_DATE\n     , X.LAST_LOG_MSG\n     , X.PROG_RUNS\n     , X.PROG_END_CNT\n"
             "     , X.DONE_START AS OVL_START\n     , X.DONE_END_CNT AS OVL_END_CNT\n"
             "     , CASE WHEN X.DONE_END_CNT >= X.DONE_RUN_NO - X.RUN_NO + 1 THEN 'Y' ELSE 'N' END AS OVL_YN\n  FROM (\n"
             "SELECT R.PROGRAM_NAME\n     , R.RUN_NO\n     , R.START_DATE\n     , R.END_CNT\n     , R.IN_PARA_DATA\n     , R.LAST_LOG_TYPE\n     , R.LAST_LOG_DATE\n     , R.LAST_LOG_MSG\n"
             "     , LEAD(R.START_DATE) OVER (PARTITION BY R.PROGRAM_NAME ORDER BY R.RUN_NO) AS NEXT_START\n     , COUNT(*) OVER (PARTITION BY R.PROGRAM_NAME) AS PROG_RUNS\n"
             "     , SUM(R.END_CNT) OVER (PARTITION BY R.PROGRAM_NAME) AS PROG_END_CNT\n"
             "     , SUM(CASE WHEN R.END_CNT = 0 THEN 1 ELSE 0 END) OVER (PARTITION BY R.PROGRAM_NAME ORDER BY R.RUN_NO DESC ROWS UNBOUNDED PRECEDING) AS ORPH_RN\n"
             "     , FIRST_VALUE(CASE WHEN R.END_CNT > 0 THEN R.RUN_NO END IGNORE NULLS)\n"
             "         OVER (PARTITION BY R.PROGRAM_NAME ORDER BY R.RUN_NO ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS DONE_RUN_NO\n"
             "     , FIRST_VALUE(CASE WHEN R.END_CNT > 0 THEN R.END_CNT END IGNORE NULLS)\n"
             "         OVER (PARTITION BY R.PROGRAM_NAME ORDER BY R.RUN_NO ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS DONE_END_CNT\n"
             "     , FIRST_VALUE(CASE WHEN R.END_CNT > 0 THEN R.START_DATE END IGNORE NULLS)\n"
             "         OVER (PARTITION BY R.PROGRAM_NAME ORDER BY R.RUN_NO ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS DONE_START\n"
             "  FROM RUNS R\n       ) X\n     , PRM\n WHERE X.END_CNT = 0\n   AND X.ORPH_RN <= PRM.P_MAX\n)")
    s.append(", PMAP AS (\nSELECT /*+ MATERIALIZE */ DISTINCT P.PROGRAM_NAME\n     , O.OBJECT_ID\n     , CAST(NULL AS VARCHAR2(128)) AS JOB_NAME\n  FROM PRG P\n  JOIN ALL_OBJECTS O\n"
             "    ON O.OWNER       = %s\n   AND O.OBJECT_NAME = P.OBJECT_NAME\n   AND O.OBJECT_TYPE IN %s\nUNION\nSELECT P.PROGRAM_NAME\n     , CAST(NULL AS NUMBER)\n     , P.JOB_NAME\n  FROM PRG P\n WHERE P.JOB_NAME IS NOT NULL\n)" % (pc.q(owner), OBJ_TYPES))
    vd = mode in ('full', 'mem')
    if vd:
        s.append(", AM0 AS (\nSELECT /*+ MATERIALIZE */ A.SAMPLE_TIME\n     , A.INST_ID\n     , A.SESSION_ID\n     , A.SESSION_SERIAL#\n     , A.SAMPLE_ID\n     , A.PLSQL_ENTRY_OBJECT_ID\n     , A.PLSQL_OBJECT_ID\n     , A.ACTION\n"
                 "  FROM GV$ACTIVE_SESSION_HISTORY A\n WHERE A.SAMPLE_TIME >= (SELECT CAST(MIN(ORPH.START_DATE) AS TIMESTAMP) FROM ORPH)\n   AND %s\n)" % PMAP_FILTER.format(a='A'))
        s.append(", AM AS (\nSELECT /*+ MATERIALIZE */ M.PROGRAM_NAME\n     , CAST(A.SAMPLE_TIME AS DATE) AS SAMPLE_DT\n     , A.INST_ID\n     , A.SESSION_ID\n     , A.SESSION_SERIAL#\n     , A.SAMPLE_ID\n"
                 "  FROM AM0 A\n  JOIN PMAP M\n    ON %s\n)" % PMAP_JOIN.format(a='A'))
    else:
        s.append(", AM AS (\n%s\n)" % EMPTY_ASH)
    if mode == 'full':
        s.append(", SN AS (\nSELECT /*+ MATERIALIZE */ S.DBID\n     , MIN(S.SNAP_ID) AS MIN_SNAP\n  FROM DBA_HIST_SNAPSHOT S\n WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)\n"
                 "   AND S.END_INTERVAL_TIME >= (SELECT CAST(MIN(ORPH.START_DATE) AS TIMESTAMP) FROM ORPH)\n GROUP BY S.DBID\n)")
        s.append(", AH0 AS (\nSELECT /*+ MATERIALIZE */ H.SAMPLE_TIME\n     , H.INSTANCE_NUMBER AS INST_ID\n     , H.SESSION_ID\n     , H.SESSION_SERIAL#\n     , H.SAMPLE_ID\n     , H.PLSQL_ENTRY_OBJECT_ID\n     , H.PLSQL_OBJECT_ID\n     , H.ACTION\n"
                 "  FROM SN\n  JOIN DBA_HIST_ACTIVE_SESS_HISTORY H\n    ON H.DBID     = SN.DBID\n   AND H.SNAP_ID >= SN.MIN_SNAP\n"
                 " WHERE H.SAMPLE_TIME >= (SELECT CAST(MIN(ORPH.START_DATE) AS TIMESTAMP) FROM ORPH)\n   AND %s\n)" % PMAP_FILTER.format(a='H'))
        s.append(", AH AS (\nSELECT /*+ MATERIALIZE */ M.PROGRAM_NAME\n     , CAST(H.SAMPLE_TIME AS DATE) AS SAMPLE_DT\n     , H.INST_ID\n     , H.SESSION_ID\n     , H.SESSION_SERIAL#\n     , H.SAMPLE_ID\n"
                 "  FROM AH0 H\n  JOIN PMAP M\n    ON %s\n)" % PMAP_JOIN.format(a='H'))
    else:
        s.append(", AH AS (\n%s\n)" % EMPTY_ASH)
    if vd:
        s.append(", SS0 AS (\nSELECT /*+ MATERIALIZE */ S.INST_ID\n     , S.SID\n     , S.SERIAL#\n     , S.STATUS\n     , NVL(S.EVENT, '-') AS EVENT\n     , S.LAST_CALL_ET\n"
                 "     , S.PLSQL_ENTRY_OBJECT_ID\n     , S.PLSQL_OBJECT_ID\n     , S.ACTION\n  FROM GV$SESSION S\n WHERE %s\n)" % PMAP_FILTER.format(a='S'))
        s.append(", SS AS (\nSELECT /*+ MATERIALIZE */ DISTINCT M.PROGRAM_NAME\n     , S.INST_ID\n     , S.SID\n     , S.SERIAL#\n     , S.STATUS\n     , S.EVENT\n"
                 "     , SYSDATE - S.LAST_CALL_ET / 86400 AS CALL_START\n  FROM SS0 S\n  JOIN PMAP M\n    ON %s\n)" % PMAP_JOIN.format(a='S'))
        s.append(", LIVE AS (\nSELECT /*+ MATERIALIZE */ S.INST_ID || ',' || S.SID || ',' || S.SERIAL# AS SESS_KEY\n  FROM GV$SESSION S\n"
                 " WHERE (S.INST_ID || ',' || S.SID || ',' || S.SERIAL#) IN (SELECT A.INST_ID || ',' || A.SESSION_ID || ',' || A.SESSION_SERIAL# FROM AM A\n"
                 "                                                         UNION\n                                                         SELECT H.INST_ID || ',' || H.SESSION_ID || ',' || H.SESSION_SERIAL# FROM AH H)\n)")
    else:
        s.append(", SS AS (\nSELECT CAST(NULL AS VARCHAR2(4000)) AS PROGRAM_NAME\n     , CAST(NULL AS NUMBER) AS INST_ID\n     , CAST(NULL AS NUMBER) AS SID\n     , CAST(NULL AS NUMBER) AS SERIAL#\n"
                 "     , CAST(NULL AS VARCHAR2(8)) AS STATUS\n     , CAST(NULL AS VARCHAR2(64)) AS EVENT\n     , CAST(NULL AS DATE) AS CALL_START\n  FROM DUAL\n WHERE 1 = 0\n)")
        s.append(", LIVE AS (\nSELECT CAST(NULL AS VARCHAR2(200)) AS SESS_KEY\n  FROM DUAL\n WHERE 1 = 0\n)")
    s.append(", SSR AS (\nSELECT SS.PROGRAM_NAME\n     , SS.INST_ID || ',' || SS.SID || ',' || SS.SERIAL# || ' ' || SS.STATUS || ' ' || SUBSTR(SS.EVENT, 1, 40) AS SESS_TXT\n"
             "     , (SELECT MIN(R.RUN_NO) FROM RUNS R WHERE R.PROGRAM_NAME = SS.PROGRAM_NAME AND R.START_DATE >= SS.CALL_START - 1 / 1440) AS RUN_NO\n  FROM SS\n)")
    jw = 'J.JOB_NAME IN (%s)' % pc.inlist(jobs) if jobs else '1 = 0'
    tz = "AT TIME ZONE TO_CHAR(SYSTIMESTAMP, 'TZH:TZM')"
    s.append(", JR AS (\nSELECT /*+ MATERIALIZE */ J.JOB_NAME\n     , CAST(J.ACTUAL_START_DATE %s AS DATE) AS JS\n     , CAST((J.ACTUAL_START_DATE + J.RUN_DURATION) %s AS DATE) AS JE\n"
             "     , J.STATUS\n     , J.ERROR# AS JOB_ERROR\n  FROM ALL_SCHEDULER_JOB_RUN_DETAILS J\n     , PRM\n WHERE J.OWNER = %s\n   AND %s\n   AND J.ACTUAL_START_DATE >= TRUNC(SYSTIMESTAMP) - PRM.P_DAYS - 1\n"
             "UNION ALL\nSELECT J.JOB_NAME\n     , SYSDATE - J.ELAPSED_TIME\n     , CAST(NULL AS DATE)\n     , 'RUNNING'\n     , CAST(NULL AS NUMBER)\n  FROM ALL_SCHEDULER_RUNNING_JOBS J\n WHERE J.OWNER = %s\n   AND %s\n)"
             % (tz, tz, pc.q(owner), jw, pc.q(owner), jw))
    s.append(", OA AS (\nSELECT O.PROGRAM_NAME\n     , O.RUN_NO\n     , COUNT(DISTINCT A.INST_ID || ':' || A.SAMPLE_ID || ':' || A.SESSION_ID) AS CNT\n     , MAX(A.SAMPLE_DT) AS LAST_DT\n"
             "     , MAX(A.INST_ID || ',' || A.SESSION_ID || ',' || A.SESSION_SERIAL#) KEEP (DENSE_RANK LAST ORDER BY A.SAMPLE_DT) AS LAST_SESS\n"
             "  FROM ORPH O\n  JOIN AM A\n    ON A.PROGRAM_NAME = O.PROGRAM_NAME\n   AND A.SAMPLE_DT   >= O.START_DATE\n   AND A.SAMPLE_DT    < O.WIN_END\n GROUP BY O.PROGRAM_NAME\n        , O.RUN_NO\n)")
    s.append(", OH AS (\nSELECT O.PROGRAM_NAME\n     , O.RUN_NO\n     , COUNT(DISTINCT H.INST_ID || ':' || H.SAMPLE_ID || ':' || H.SESSION_ID) AS CNT\n     , MAX(H.SAMPLE_DT) AS LAST_DT\n"
             "     , MAX(H.INST_ID || ',' || H.SESSION_ID || ',' || H.SESSION_SERIAL#) KEEP (DENSE_RANK LAST ORDER BY H.SAMPLE_DT) AS LAST_SESS\n"
             "  FROM ORPH O\n  JOIN AH H\n    ON H.PROGRAM_NAME = O.PROGRAM_NAME\n   AND H.SAMPLE_DT   >= O.START_DATE\n   AND H.SAMPLE_DT    < O.WIN_END\n GROUP BY O.PROGRAM_NAME\n        , O.RUN_NO\n)")
    s.append(", OS AS (\nSELECT S.PROGRAM_NAME\n     , S.RUN_NO\n     , COUNT(*) AS CNT\n     , LISTAGG(S.SESS_TXT, '; ' ON OVERFLOW TRUNCATE) WITHIN GROUP (ORDER BY S.SESS_TXT) AS INFO\n"
             "  FROM SSR S\n GROUP BY S.PROGRAM_NAME\n        , S.RUN_NO\n)")
    s.append(", PS AS (\nSELECT SS.PROGRAM_NAME\n     , COUNT(DISTINCT SS.INST_ID || ',' || SS.SID || ',' || SS.SERIAL#) AS CNT\n  FROM SS\n GROUP BY SS.PROGRAM_NAME\n)")
    s.append(", OJ AS (\nSELECT O.PROGRAM_NAME\n     , O.RUN_NO\n     , MAX(J.JOB_NAME)  KEEP (DENSE_RANK LAST ORDER BY J.JS, J.JOB_NAME) AS JOB_NAME\n"
             "     , MAX(J.STATUS)    KEEP (DENSE_RANK LAST ORDER BY J.JS, J.JOB_NAME) AS JOB_STATUS\n     , MAX(J.JS)        KEEP (DENSE_RANK LAST ORDER BY J.JS, J.JOB_NAME) AS JOB_START\n"
             "     , MAX(J.JE)        KEEP (DENSE_RANK LAST ORDER BY J.JS, J.JOB_NAME) AS JOB_END\n     , MAX(J.JOB_ERROR) KEEP (DENSE_RANK LAST ORDER BY J.JS, J.JOB_NAME) AS JOB_ERROR\n"
             "  FROM ORPH O\n  JOIN PRG P\n    ON P.PROGRAM_NAME = O.PROGRAM_NAME\n  JOIN JR J\n    ON J.JOB_NAME = P.JOB_NAME\n   AND J.JS      <= O.START_DATE + 1 / 1440\n"
             "   AND (J.JE IS NULL OR J.JE >= O.START_DATE - 1 / 1440)\n GROUP BY O.PROGRAM_NAME\n        , O.RUN_NO\n)")
    s.append(", RES AS (\nSELECT O.PROGRAM_NAME\n     , O.START_DATE\n     , O.NEXT_START\n     , ROUND((LEAST(O.WIN_END, SYSDATE) - O.START_DATE) * 1440, 1) AS WIN_MIN\n"
             "     , O.LAST_LOG_TYPE\n     , O.LAST_LOG_DATE\n     , O.LAST_LOG_MSG\n     , NVL(OA.CNT, 0) AS ASH_CNT\n     , OA.LAST_DT AS ASH_LAST\n     , NVL(OH.CNT, 0) AS HIST_CNT\n     , OH.LAST_DT AS HIST_LAST\n"
             "     , NVL(OA.LAST_SESS, OH.LAST_SESS) AS ASH_SESS\n     , CASE WHEN NVL(OA.LAST_SESS, OH.LAST_SESS) IS NULL THEN NULL\n"
             "            WHEN NVL(OA.LAST_SESS, OH.LAST_SESS) IN (SELECT LIVE.SESS_KEY FROM LIVE) THEN 'Y' ELSE 'N' END AS ASH_SESS_ALIVE\n"
             "     , NVL(OS.CNT, 0) AS SESS_CNT\n     , OS.INFO AS SESS_INFO\n     , NVL(PS.CNT, 0) AS PROG_SESS_NOW\n"
             "     , NVL(OJ.JOB_NAME, CASE WHEN EXISTS (SELECT 1 FROM PRG P WHERE P.PROGRAM_NAME = O.PROGRAM_NAME AND P.JOB_NAME IS NOT NULL) THEN '(JOB 회차 없음)' ELSE '(JOB 아님)' END) AS JOB_NAME\n"
             "     , OJ.JOB_STATUS\n     , OJ.JOB_START\n     , OJ.JOB_END\n     , OJ.JOB_ERROR\n     , O.PROG_RUNS\n     , O.PROG_END_CNT\n     , O.OVL_YN\n     , O.OVL_START\n     , O.OVL_END_CNT\n     , O.IN_PARA_DATA\n"
             "  FROM ORPH O\n  LEFT JOIN OA\n    ON OA.PROGRAM_NAME = O.PROGRAM_NAME\n   AND OA.RUN_NO       = O.RUN_NO\n  LEFT JOIN OH\n    ON OH.PROGRAM_NAME = O.PROGRAM_NAME\n   AND OH.RUN_NO       = O.RUN_NO\n"
             "  LEFT JOIN OS\n    ON OS.PROGRAM_NAME = O.PROGRAM_NAME\n   AND OS.RUN_NO       = O.RUN_NO\n  LEFT JOIN PS\n    ON PS.PROGRAM_NAME = O.PROGRAM_NAME\n"
             "  LEFT JOIN OJ\n    ON OJ.PROGRAM_NAME = O.PROGRAM_NAME\n   AND OJ.RUN_NO       = O.RUN_NO\n)")
    s.append("SELECT RES.PROGRAM_NAME\n     , RES.START_DATE\n     , RES.NEXT_START\n     , RES.WIN_MIN\n"
             "     , CASE WHEN RES.SESS_CNT > 0 OR RES.ASH_SESS_ALIVE = 'Y' OR RES.JOB_STATUS = 'RUNNING' THEN '실행 중'\n"
             "            WHEN RES.JOB_STATUS IN ('FAILED', 'STOPPED', 'BROKEN', 'KILLED') THEN 'JOB 비정상 종료(' || RES.JOB_STATUS || ')'\n"
             "            WHEN RES.OVL_YN = 'Y' THEN '겹친 실행(END 수 맞음)'\n"
             "            WHEN RES.PROG_END_CNT = 0 THEN 'END 로그 없는 프로그램'\n"
             "            WHEN RES.JOB_STATUS = 'SUCCEEDED' THEN 'JOB 정상 종료, END 누락'\n"
             "            WHEN RES.ASH_CNT + RES.HIST_CNT > 0 THEN '세션 끊김'\n"
             "            WHEN RES.NEXT_START IS NOT NULL THEN '근거 없음(다음 실행 시작됨)'\n            ELSE '근거 없음' END AS JUDGE\n"
             "     , RES.LAST_LOG_TYPE\n     , RES.LAST_LOG_DATE\n     , RES.LAST_LOG_MSG\n     , RES.ASH_CNT\n     , RES.ASH_LAST\n     , RES.HIST_CNT\n     , RES.HIST_LAST\n"
             "     , RES.ASH_SESS\n     , RES.ASH_SESS_ALIVE\n     , RES.SESS_CNT\n     , RES.SESS_INFO\n     , RES.PROG_SESS_NOW\n     , RES.JOB_NAME\n     , RES.JOB_STATUS\n"
             "     , RES.JOB_START\n     , RES.JOB_END\n     , RES.JOB_ERROR\n     , RES.PROG_RUNS\n     , RES.PROG_END_CNT\n     , RES.OVL_START\n     , RES.OVL_END_CNT\n     , RES.IN_PARA_DATA\n"
             "  FROM RES\n ORDER BY RES.PROGRAM_NAME\n        , RES.START_DATE DESC")
    return '\n'.join(s)


NOTE_COMMON = ['확인 : 미종료 회차(START 뒤 END, ERROR 없음) 1회차 = 1행. JUDGE 해석은 파일 머리 해석 규칙',
               '0행 = 조회 기간에 미종료 회차 없음']


def gen(a):
    progs = []
    for x in re.split(r'[\s,]+', a.programs or ''):
        x = x.strip().upper()
        if not x:
            continue
        if not NAME_RE.match(x):
            raise InputError('프로그램명에 쓸 수 없는 글자: %s' % x)
        if x not in progs:
            progs.append(x)
    if not progs:
        raise InputError('프로그램명 목록이 비어 있음')
    owner = (a.owner or 'SCM_MGR').strip().upper()
    if not re.match(r'^[A-Z0-9_$#]+$', owner):
        raise InputError('소유자 이름 오류: %s' % owner)
    days = max(1, min(60, int(a.days)))
    mx = max(1, min(500, int(a.max)))
    t, c = connect()
    c.execute("SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); at = c.fetchone()[0]
    res = resolve(c, owner, progs)
    t.close()
    dom = (a.domain or domain_of(res[0]['object'])).strip().upper()
    tag = re.sub(r'[^A-Z0-9_]', '_', progs[0])[:60] + ('_외%d' % (len(progs) - 1) if len(progs) > 1 else '')
    base = 'BATCH_미종료점검_%s_%s' % (tag, datetime.datetime.now().strftime('%Y%m%d_%H%M'))
    S = [('B0', '현재 스키마 고정(파일 첫 쿼리)', pc.SCHEMA_NOTES, 'ALTER SESSION SET CURRENT_SCHEMA = %s' % owner),
         ('B1', '미종료 회차 판정(로그 + ASH 메모리 + AWR ASH + 세션 + JOB)', NOTE_COMMON + ['GV$, DBA_HIST 조회 권한 필요. ORA-00942, ORA-01031 이면 [B2] 결과를 씀'], orphan_sql(owner, days, mx, res, 'full')),
         ('B2', '미종료 회차 판정(DBA_HIST 뺌)', NOTE_COMMON + ['[B1] 이 권한 오류일 때 씀. HIST_CNT = 0 고정. GV$ 권한 필요'], orphan_sql(owner, days, mx, res, 'mem')),
         ('B3', '미종료 회차 판정(로그 + JOB 만)', NOTE_COMMON + ['[B2] 도 권한 오류일 때 씀. ASH, 세션 열은 0, 빈 값 고정'], orphan_sql(owner, days, mx, res, 'log'))]
    parts = [pc.block(k, ti, n, sq) for k, ti, n, sq in S]
    stmts = [dict(key=k, sql=sq, plsql=False) for k, ti, n, sq in S]
    head = [pc.LINE, '-- BATCH 미종료 회차 판정 점검 쿼리 · Oracle(클라우드) · 조회만 수행',
            '-- 실행 : DBeaver 는 이 파일에서 [B0] 다음 [B1] 하나씩. 한 번에 실행은 %s_일괄.sql(SQL*Plus @파일, SQL Developer F5). 결과 파일 1개 회신' % base,
            '-- 입력 : %s · 조회 일수 %d · 프로그램별 최근 미종료 %d회차 · 소유자 %s' % (', '.join(progs), days, mx, owner),
            '-- 원문 기준 : 사내 ZIOUI1 %s 조회(ALL_OBJECTS, ALL_SCHEDULER_JOBS)' % at]
    for r in res:
        head.append('--   %s : 객체 %s%s · JOB %s' % (r['program'], r['object'], '' if r['exists'] else '(ZIOUI1 에 없음. 로그만 봄)', ', '.join(r['jobs']) or '없음'))
    head += ['-- 해석 규칙 : 생성기 tools/Role/dbeng/batch_orphan_check.py 머리 주석 "클라우드 회신 해석 규칙" 0~8',
             '--   JUDGE = 실행 중 / JOB 비정상 종료 / 겹친 실행(END 수 맞음) / END 로그 없는 프로그램 / JOB 정상 종료, END 누락 / 세션 끊김 / 근거 없음(다음 실행 시작됨) / 근거 없음',
             '--   겹친 실행(END 수 맞음) = 동시 실행으로 END 가 뒤 회차에 붙은 회차. 끊긴 회차가 아님. 같은 초 줄 순서 = ROWID(기록 순서)',
             '--   [B1] 권한 오류면 [B2], [B2] 도 권한 오류면 [B3] 결과로 판정. [B0] 오류면 결과 전체 무효',
             '-- SCM_SYS_LOG_BATCH 는 인덱스 없음(전체 읽기, 프로그램, 일수로 거름)', pc.LINE, '', '']
    d = os.path.join(ROOT, 'Doc', 'PERF_점검', 'BATCH', dom)
    os.makedirs(d, exist_ok=True)
    f = os.path.join(d, base + '.sql')
    io.open(f, 'w', encoding='utf-8', newline='\r\n').write('\n'.join(head) + ''.join(parts))
    fb = os.path.join(d, base + '_일괄.sql')
    io.open(fb, 'w', encoding='utf-8', newline='\r\n').write(pc.batch_text(base, parts, stmts))
    fj = os.path.join(d, base + '_statements.json')
    io.open(fj, 'w', encoding='utf-8').write(json.dumps(dict(kind='batch_orphan', programs=progs, owner=owner, days=days, max=mx, domain=dom, resolved=res,
                                                              base=base, file=os.path.basename(f), batch_file=os.path.basename(fb), at=at, statements=stmts), ensure_ascii=False, indent=1))
    for x in (fb, f, fj):
        print('[OUT]', os.path.relpath(x, ROOT).replace(os.sep, '/'))
    return fj


def sqlplus_run(meta, d):
    """_일괄.sql 을 SQL*Plus 로 통째 실행. 접속 문자열은 BOM 없는 러너 파일 안에 둠(argv 에 비밀번호 안 남김)"""
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))
    import dbconn
    r = dbconn.resolve('tobe')
    tmp = tempfile.mkdtemp(prefix='bo_sqlplus_')
    runner = os.path.join(tmp, 'runner.sql')
    io.open(runner, 'w', encoding='utf-8', newline='\n').write('CONNECT %s/"%s"@//%s:%s/%s\n@"%s"\nEXIT\n' % (
        r['user'], r['password'], r['host'], r['port'], r['service'], os.path.join(d, meta['batch_file'])))
    env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
    t0 = time.time()
    p = subprocess.run(['sqlplus', '-S', '-L', '/nolog', '@' + runner], cwd=tmp, env=env, capture_output=True, timeout=300)
    sec = time.time() - t0
    os.remove(runner)
    logs = [x for x in os.listdir(tmp) if x.endswith('_RESULT.log')]
    text = io.open(os.path.join(tmp, logs[0]), encoding='utf-8', errors='replace').read() if logs else ''
    keep = os.path.join(d, meta['base'] + '_사내실행.log')
    io.open(keep, 'w', encoding='utf-8').write(text)
    errs = [ln.strip() for ln in text.splitlines() if re.match(r'^\s*(ORA|PLS|SP2)-\d{4,5}', ln)]
    ela = re.findall(r'(?:Elapsed|경\s*과)\s*:\s*(\d+):(\d+):(\d+(?:\.\d+)?)', text)
    secs = [int(h) * 3600 + int(m) * 60 + float(s) for h, m, s in ela]
    marks = re.findall(r'===== END \[([^\]]+)\]', text)
    return dict(rc=p.returncode, sec=round(sec, 1), errors=errs, elapsed=secs, done_blocks=marks, log=keep, stderr=p.stderr.decode('utf-8', 'replace')[:300])


def verify(a):
    fj = os.path.abspath(a.meta)
    d = os.path.dirname(fj)
    meta = json.load(io.open(fj, encoding='utf-8'))
    t, c = connect()
    log, fail, slow, rows_by = [], [], [], {}
    def P(*x):
        s = ' '.join(str(y) for y in x); print(s, flush=True); log.append(s)
    try:
        c.execute("SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), SYS_CONTEXT('USERENV', 'SESSION_USER') FROM DUAL"); P('ZIOUI1', c.fetchone())
        for st in meta['statements']:
            t0 = time.time()
            try:
                c.execute(st['sql'])
                if st['sql'].strip().upper().startswith('ALTER SESSION'):
                    P('[%s] %s' % (st['key'], st['sql'])); continue
                cols = [x[0] for x in c.description]; rs = c.fetchall(); sec = time.time() - t0
                rows_by[st['key']] = (cols, rs)
                jd = cols.index('JUDGE') if 'JUDGE' in cols else None
                cnt = {}
                for r in rs:
                    if jd is not None:
                        cnt[r[jd]] = cnt.get(r[jd], 0) + 1
                P('[%s] %.2f초 · %d행 · JUDGE %s' % (st['key'], sec, len(rs), json.dumps(cnt, ensure_ascii=False)))
                for r in rs[:3]:
                    P('    ' + ' | '.join('%s=%s' % (k, v) for k, v in zip(cols, r) if v is not None)[:600])
                if sec > SLOW_SEC:
                    slow.append('[%s] %.2f초' % (st['key'], sec))
            except Exception as e:
                msg = str(e).split('\n')[0][:200]
                P('[%s] 오류 %.2f초 · %s' % (st['key'], time.time() - t0, msg)); fail.append('[%s] %s' % (st['key'], msg))
    finally:
        t.rollback(); t.close()
    sp = None
    if a.sqlplus:
        sp = sqlplus_run(meta, d)
        P('[SQL*Plus 일괄] rc=%s · %.1f초 · 끝난 블록 %s · 오류 줄 %d · 문장별 경과 %s' % (sp['rc'], sp['sec'], ','.join(sp['done_blocks']), len(sp['errors']), sp['elapsed']))
        for e in sp['errors']:
            P('    ' + e)
        if sp['errors']:
            fail.append('SQL*Plus 오류 줄 %d' % len(sp['errors']))
        if any(x > SLOW_SEC for x in sp['elapsed']):
            slow.append('SQL*Plus 문장 경과 %s' % sp['elapsed'])
    res = 'FAIL' if fail else ('SLOW' if slow else 'PASS')
    f = os.path.join(d, meta['base'] + '_검증.txt')
    io.open(f, 'w', encoding='utf-8').write('\n'.join(['미종료 회차 판정 쿼리 사내 검증 ' + datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                                                       '방식 : 블록을 사내 ZIOUI1 에서 차례로 조회 실행(쓰기 없음). %d초 넘는 블록 = SLOW' % SLOW_SEC] + log
                                                      + ['[FAIL] ' + x for x in fail] + ['[SLOW] ' + x for x in slow]
                                                      + ['결과 : %s · 실패 %d건 · 느린 블록 %d건' % (res, len(fail), len(slow))]) + '\n')
    print('[OUT]', os.path.relpath(f, ROOT).replace(os.sep, '/'))
    print('결과 :', res)
    return dict(result=res, fail=fail, slow=slow, rows={k: len(v[1]) for k, v in rows_by.items()}, sqlplus=sp, file=f)


def main(argv=None):
    ap = argparse.ArgumentParser(description='끊긴 배치 회차 판정 점검 쿼리 생성')
    sub = ap.add_subparsers(dest='cmd', required=True)
    g = sub.add_parser('gen'); g.add_argument('--programs', required=True); g.add_argument('--days', default=14, type=int)
    g.add_argument('--owner', default='SCM_MGR'); g.add_argument('--max', default=50, type=int); g.add_argument('--domain')
    v = sub.add_parser('verify'); v.add_argument('meta'); v.add_argument('--sqlplus', action='store_true')
    a = ap.parse_args(argv)
    try:
        if a.cmd == 'gen':
            gen(a)
            return 0
        return 0 if verify(a)['result'] != 'FAIL' else 1
    except InputError as e:
        print('[입력 오류]', e)
        return 2


if __name__ == '__main__':
    sys.exit(main())
