# -*- coding: utf-8 -*-
"""batch_orphan_check.py 시험
  python tools/Role/dbeng/test_batch_orphan_check.py        정적 시험(DB 접속 없음)
  python tools/Role/dbeng/test_batch_orphan_check.py --db   정적 + 사내 ZIOUI1 판정 경로 시험(조회만)
판정 경로 시험 = 생성 SQL 의 SCM_SYS_LOG_BATCH 를 합성 로그 인라인 뷰로 바꿔 실행. JOB 회차, AWR 표본은 사내 실제 값을 실행 때 읽어 씀
"""
import sys, os, re, io, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import batch_orphan_check as bo

FAIL = []


def chk(name, cond, detail=''):
    print('[%s] %s%s' % ('PASS' if cond else 'FAIL', name, (' · ' + str(detail)) if detail else ''))
    if not cond:
        FAIL.append(name)


RES = [dict(program='PR_X', object='PR_X', exists=True, jobs=['JOB_X']), dict(program='PKG_Y.P_Z', object='PKG_Y', exists=True, jobs=[])]
MSSQL = re.compile(r"\b(DATEADD|DATEDIFF|CHARINDEX|STRING_SPLIT|GETDATE|ISNULL|IIF|NOLOCK|TOP\s+\d)\b|\bN'", re.I)


def static():
    for mode in ('full', 'mem', 'log'):
        s = bo.orphan_sql('SCM_MGR', 14, 50, RES, mode)
        body = re.sub(r"'(?:[^']|'')*'", "''", re.sub(r'/\*.*?\*/', '', s, flags=re.S))
        chk('%s 괄호 짝' % mode, body.count('(') == body.count(')'), '%d/%d' % (body.count('('), body.count(')')))
        chk('%s MSSQL 키워드 0건' % mode, not MSSQL.search(body), MSSQL.findall(body))
        chk('%s 세미콜론 없음' % mode, ';' not in body)
        chk('%s 표 이름 SCM_SYS_LOG_BATCH 1곳' % mode, s.count('SCM_SYS_LOG_BATCH') == 1)
        defined = set(re.findall(r'(?:WITH|,)\s*([A-Z0-9_]+) AS \(', s))
        used = set(re.findall(r'\b(?:FROM|JOIN)\s+([A-Z][A-Z0-9_]*)\b', body)) - {'SCM_SYS_LOG_BATCH', 'DUAL', 'ALL_OBJECTS', 'GV', 'DBA_HIST_SNAPSHOT', 'DBA_HIST_ACTIVE_SESS_HISTORY',
                                                                             'V', 'ALL_SCHEDULER_JOB_RUN_DETAILS', 'ALL_SCHEDULER_RUNNING_JOBS'}
        chk('%s 쓴 CTE 정의됨' % mode, used <= defined, sorted(used - defined))
    chk('log 모드 V$, DBA_HIST 없음', not re.search(r'\bG?V\$|DBA_HIST', bo.orphan_sql('SCM_MGR', 14, 50, RES, 'log')))
    chk('mem 모드 DBA_HIST 없음, GV$ASH 있음', 'DBA_HIST' not in bo.orphan_sql('SCM_MGR', 14, 50, RES, 'mem') and 'GV$ACTIVE_SESSION_HISTORY' in bo.orphan_sql('SCM_MGR', 14, 50, RES, 'mem'))
    chk('JOB 없으면 JR 조건 1 = 0', '1 = 0' in bo.orphan_sql('SCM_MGR', 14, 50, [RES[1]], 'full'))
    chk('도메인', [bo.domain_of(x) for x in ('PKG_DMF0003', 'PR_DM_MST', 'PR_SCP_X', 'PR_SSP_Y', 'PR_FP_Z', 'SCM_ADM_MAIL_SEND', '')] == ['DM', 'DM', 'SCP', 'SSP', 'FP', 'SCM', 'SCM'])
    full = bo.orphan_sql('SCM_MGR', 14, 50, RES, 'full')
    judges = re.findall(r"THEN '([^']+)'", full.split('AS JUDGE')[0].split('CASE WHEN RES.SESS_CNT')[1]) + ["JOB 비정상 종료("]
    chk('JUDGE 값이 머리 해석 규칙에 있음', all(j.rstrip('(') in bo.__doc__ for j in judges), judges)
    chk('머리에 클라우드 회신 해석 규칙', '클라우드 회신 해석 규칙' in bo.__doc__)
    chk('겹친 실행 판정이 END 로그 없는 프로그램보다 앞', 0 < full.find("'겹친 실행(END 수 맞음)'") < full.find("'END 로그 없는 프로그램'"))
    chk('LOG_TYPE 비교 UPPER(소문자 error 종료)', 'UPPER(LG.LOG_TYPE) IN (\'END\', \'ERROR\')' in full and 'DECODE(UPPER(L.LOG_TYPE)' in full
        and not re.search(r"(?<!UPPER\()\b(?:L|LG)\.LOG_TYPE\s*(?:=|IN\b)", full))
    chk('결과 열 OVL_START, OVL_END_CNT', all('RES.%s' % k in full.split('FROM RES')[-2] for k in ('OVL_START', 'OVL_END_CNT')))
    S = [('B0', 't', [], 'ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'), ('B1', 't', [], full)]
    parts = [bo.pc.block(k, t, n, q) for k, t, n, q in S]
    txt = bo.pc.batch_text('BATCH_미종료점검_T', parts, [dict(key=k, sql=q, plsql=False) for k, t, n, q in S])
    chk('일괄 파일 표지', all(x in txt for x in ('===== [B0]', '===== END [B1]', 'SPOOL OFF', 'WHENEVER SQLERROR EXIT FAILURE ROLLBACK')))
    chk('일괄 파일 줄 길이 2,000 이하', max(len(x) for x in txt.split('\n')) <= 2000, max(len(x) for x in txt.split('\n')))


def dbtest():
    t, c = bo.connect()
    try:
        c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
        c.execute("SELECT job_name, CAST(actual_start_date AT TIME ZONE TO_CHAR(SYSTIMESTAMP, 'TZH:TZM') AS DATE) FROM all_scheduler_job_run_details "
                  "WHERE owner = 'SCM_MGR' AND status = 'SUCCEEDED' AND actual_start_date >= SYSTIMESTAMP - 12 ORDER BY actual_start_date DESC FETCH FIRST 1 ROWS ONLY")
        job = c.fetchone()
        c.execute("SELECT o.object_name, CAST(MIN(h.sample_time) AS DATE), CAST(MAX(h.sample_time) AS DATE) FROM dba_hist_active_sess_history h JOIN all_objects o ON o.object_id = h.plsql_entry_object_id "
                  "WHERE h.dbid = (SELECT dbid FROM v$database) AND h.sample_time >= SYSTIMESTAMP - 3 AND h.sample_time < SYSTIMESTAMP - 1 / 24 AND o.owner = 'SCM_MGR' "
                  "GROUP BY o.object_name, h.session_id, h.session_serial# HAVING COUNT(*) >= 3 ORDER BY 2 DESC FETCH FIRST 1 ROWS ONLY")
        ash = c.fetchone()
        print('사내 고정값 JOB', job, '· AWR', ash)
        now = datetime.datetime.now().replace(microsecond=0)
        D = datetime.timedelta
        rows, res = [], []
        def add(p, when, typ):
            rows.append((p, when, typ))
        # 1) END 로그 없는 프로그램
        add('T_NOEND', now - D(days=2), 'START'); add('T_NOEND', now - D(days=1), 'START')
        res.append(dict(program='T_NOEND', object='ZZ_NO_OBJ', exists=False, jobs=[]))
        # 2) 근거 없음 2종
        add('T_NONE', now - D(days=3), 'START'); add('T_NONE', now - D(days=3) + D(minutes=1), 'END')
        add('T_NONE', now - D(days=2), 'START'); add('T_NONE', now - D(days=2), '1'); add('T_NONE', now - D(days=1), 'START')
        res.append(dict(program='T_NONE', object='ZZ_NO_OBJ', exists=False, jobs=[]))
        expect = {('T_NOEND', now - D(days=2)): 'END 로그 없는 프로그램', ('T_NOEND', now - D(days=1)): 'END 로그 없는 프로그램',
                  ('T_NONE', now - D(days=2)): '근거 없음(다음 실행 시작됨)', ('T_NONE', now - D(days=1)): '근거 없음'}
        # 2-1) 겹친 실행(2026-12-09 RT20261209_030203_dbeng_1). 근거 = 사내 PKG_DMF0003_01.P_DMF0003_01_GET_MKT_FCST_DATA 2026-11-29 12:17:59, 2026-11-30 11:00:33 원문 순서
        b = (now - D(days=4)).replace(hour=10, minute=0, second=0)
        add('T_SEQ', b, 'START'); add('T_SEQ', b + D(seconds=3), 'END'); add('T_SEQ', b + D(seconds=3), 'START'); add('T_SEQ', b + D(seconds=9), 'END')
        add('T_SAME', b, 'START'); add('T_SAME', b, 'ERROR'); add('T_SAME', b, 'START'); add('T_SAME', b + D(seconds=7), 'END')
        add('T_CASC', b, 'START')
        for s in (3, 6, 9):
            add('T_CASC', b + D(seconds=s), 'END'); add('T_CASC', b + D(seconds=s), 'START')
        add('T_CASC', b + D(seconds=12), 'END')
        add('T_OVL', b, 'START'); add('T_OVL', b + D(seconds=90), 'START'); add('T_OVL', b + D(seconds=120), 'END'); add('T_OVL', b + D(seconds=150), 'END')
        # 진짜 끊긴 회차는 가리지 않음: 뒤 회차 END 1건이면 그대로 미종료, 3회차 묶음에 END 2건이면 앞 1회차만 미종료
        add('T_REAL', b, 'START'); add('T_REAL', b + D(minutes=5), 'START'); add('T_REAL', b + D(minutes=6), 'END')
        add('T_CHAIN', b, 'START'); add('T_CHAIN', b + D(seconds=10), 'START'); add('T_CHAIN', b + D(seconds=20), 'START')
        add('T_CHAIN', b + D(seconds=30), 'END'); add('T_CHAIN', b + D(seconds=40), 'END')
        # 2-2) 소문자 error 로 끝난 회차(2026-12-09 RT20261209_070333_dbeng_44). 근거 PR_SCM_SYS_LOG_BATCH.sql:128 예외 경로 LOG_TYPE 'error'
        add('T_LOWER', b, 'START'); add('T_LOWER', b + D(seconds=4), 'error'); add('T_LOWER', b + D(minutes=1), 'START'); add('T_LOWER', b + D(minutes=1, seconds=2), 'END')
        for p in ('T_SEQ', 'T_SAME', 'T_CASC', 'T_OVL', 'T_REAL', 'T_CHAIN', 'T_LOWER'):
            res.append(dict(program=p, object='ZZ_NO_OBJ', exists=False, jobs=[]))
        closed = ('T_SEQ', 'T_SAME', 'T_CASC', 'T_LOWER')   # 같은 초 END, START 는 기록 순서(ROWID, 시험에서는 SEQ)로 묶여 끝난 회차가 됨. 소문자 error 도 종료로 셈
        expect.update({('T_OVL', b): '겹친 실행(END 수 맞음)',
                       ('T_REAL', b): '근거 없음(다음 실행 시작됨)',
                       ('T_CHAIN', b): '근거 없음(다음 실행 시작됨)', ('T_CHAIN', b + D(seconds=10)): '겹친 실행(END 수 맞음)'})
        # 3) JOB 정상 종료, END 누락(사내 실제 JOB 회차 시작 3초 뒤 START)
        if job:
            add('T_JOB', job[1] - D(days=1), 'START'); add('T_JOB', job[1] - D(days=1) + D(seconds=5), 'END')
            add('T_JOB', job[1] + D(seconds=3), 'START'); add('T_JOB', job[1] + D(hours=6), 'START'); add('T_JOB', job[1] + D(hours=6, seconds=2), 'END')
            res.append(dict(program='T_JOB', object='ZZ_NO_OBJ', exists=False, jobs=[job[0]]))
            expect[('T_JOB', job[1] + D(seconds=3))] = 'JOB 정상 종료, END 누락'
        # 4) 세션 끊김(사내 AWR 표본 구간을 감싸는 START, 다음 START)
        if ash:
            add('T_ASH', ash[1] - D(days=1), 'START'); add('T_ASH', ash[1] - D(days=1) + D(seconds=5), 'END')
            add('T_ASH', ash[1] - D(seconds=5), 'START'); add('T_ASH', ash[2] + D(seconds=30), 'START'); add('T_ASH', ash[2] + D(seconds=31), 'END')
            res.append(dict(program='T_ASH', object=ash[0], exists=True, jobs=[]))
            expect[('T_ASH', ash[1] - D(seconds=5))] = '세션 끊김'
        view = '(\n' + '\nUNION ALL\n'.join("SELECT '%s' AS PROGRAM_NAME, TO_DATE('%s', 'YYYY-MM-DD HH24:MI:SS') AS EVENT_DATE, '%s' AS LOG_TYPE, 'T' AS LOG_MESSAGE, 'P' AS IN_PARA_DATA, %d AS SEQ FROM DUAL"
                                                 % (p, w.strftime('%Y-%m-%d %H:%M:%S'), ty, i) for i, (p, w, ty) in enumerate(rows)) + '\n)'
        for mode in ('full', 'mem', 'log'):
            s = bo.orphan_sql('SCM_MGR', 14, 50, res, mode).replace('FROM SCM_SYS_LOG_BATCH L', 'FROM ' + view + ' L').replace('L.ROWID', 'L.SEQ')
            t0 = datetime.datetime.now(); c.execute(s); cols = [x[0] for x in c.description]; got = c.fetchall(); sec = (datetime.datetime.now() - t0).total_seconds()
            ix = {k: i for i, k in enumerate(cols)}
            m = {(r[ix['PROGRAM_NAME']], r[ix['START_DATE']]): r for r in got}
            chk('%s 실행 %.2f초 · %d행' % (mode, sec, len(got)), sec <= bo.SLOW_SEC)
            for k, want in expect.items():
                r = m.get(k)
                if mode != 'full' and want == '세션 끊김':
                    want = '근거 없음(다음 실행 시작됨)'   # AWR 표본은 full 에서만 읽음
                if r is not None and want == '세션 끊김' and r[ix['ASH_SESS_ALIVE']] == 'Y':
                    want = '실행 중'
                chk('%s %s %s → %s' % (mode, k[0], k[1], want), r is not None and r[ix['JUDGE']] == want,
                    None if r is None else '%s · HIST_CNT=%s · JOB=%s/%s' % (r[ix['JUDGE']], r[ix['HIST_CNT']], r[ix['JOB_NAME']], r[ix['JOB_STATUS']]))
            chk('%s 끝난 회차 행 없음' % mode, len(got) == len(expect), '%d/%d' % (len(got), len(expect)))
            chk('%s 같은 초 END, START 회차 미종료 아님 %s' % (mode, ','.join(closed)), not [k for k in m if k[0] in closed], sorted(m))
    finally:
        t.rollback(); t.close()


if __name__ == '__main__':
    static()
    if '--db' in sys.argv:
        dbtest()
    print('결과 :', 'FAIL %d건 %s' % (len(FAIL), FAIL) if FAIL else 'PASS')
    sys.exit(1 if FAIL else 0)
