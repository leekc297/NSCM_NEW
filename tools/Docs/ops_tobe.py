# -*- coding: utf-8 -*-
"""운영자 매뉴얼 TO-BE 사실 수집(2026-11-24 사용자 지시). ops_manual.py prep 이 부름.

  사용자 지시: 모든 잡, 배치는 TO-BE 기준으로만. TO-BE 에 잡이 걸려 있지 않은 경우만 시각을 AS-IS 시각으로 참고 표기. AS-IS 로직은 매뉴얼에 넣지 않음.
  원천(사내 Oracle, 접속 tools/DbConn dbconn 'tobe', 실행 때 조회)
    - 화면 → TO-BE 프로시저: SCM_MGR.SCM_ADM_MNU_M, SCM_ADM_MNU_BTN_MPG_M, SCM_ADM_API_M(메뉴, 버튼, API 배선)
    - 배치: ALL_SCHEDULER_JOBS(owner SCM_MGR, job_action 의 '-- step N : 이름' 단계와 호출 프로시저), ALL_SCHEDULER_SCHEDULES(이름 붙은 스케줄)
    - 읽기, 쓰기 테이블: ALL_SOURCE(프로시저, 패키지 본문의 해당 프로시저 구간)
  AS-IS 참고 시각(시각만): Doc/asisfacts/db/batch(SQL Server Agent 잡) 중 실행 SP 가 TO-BE 에 같은 이름으로 있는데 TO-BE 잡이 그 프로시저를 부르지 않는 것.
    TO-BE 잡에 스케줄이 없는 것(같은 이름 AS-IS 잡). AS-IS 잡 이름, 단계, SP 는 쓰지 않음.
"""
import os, re, sys, csv

# 2026-12-03 VMO 20261202234728_SELF_2: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()(NSCM = 종전 tools/Docs/../.. 와 그 아래 tools). import 실패 = 종전 계산
_HARNESS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'Harness')
try:
    if _HARNESS_DIR not in sys.path:
        sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    ROOT = _vc.project_root()
    TOOLS = _vc.tools_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
    TOOLS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))
sys.path.insert(0, os.path.join(TOOLS, 'Analysis'))
BATCH = os.path.join(ROOT, 'Doc', 'asisfacts', 'db', 'batch')
OWNER = 'SCM_MGR'
DOW = {'MON': '월', 'TUE': '화', 'WED': '수', 'THU': '목', 'FRI': '금', 'SAT': '토', 'SUN': '일'}
MOD_RX = {'DM': r'PR_DM_|DMF\d{4}|DMD\d{4}|PKG_DM|(?:^|_)DM_', 'SCP': r'PR_SCP_|SCP\d{4}|PKG_SCP|(?:^|_)SCP_', 'SSP': r'PR_SSP_|SSP\d{4}|PKG_SSP|(?:^|_)SSP_', 'SYSTEM': r'PR_SCM_SYS|SYS\d{4}|PKG_SYS'}
SQL_KW = {'BEGIN', 'END', 'DECLARE', 'IF', 'THEN', 'ELSE', 'LOOP', 'COMMIT', 'ROLLBACK', 'NULL', 'RETURN', 'EXCEPTION', 'WHEN', 'OTHERS', 'RAISE', 'EXECUTE', 'IMMEDIATE', 'DBMS_OUTPUT', 'DBMS_LOCK', 'DBMS_SCHEDULER', 'TO_CHAR', 'SYSDATE', 'NVL'}


def rcsv(f):
    try:
        with open(f, encoding='utf-8-sig', newline='') as fh:
            return list(csv.DictReader(fh))
    except Exception:
        return []


def compact_times(times, keep=3, limit=4):
    """2026-12-16 사용자: 실행 시각이 10분 간격이거나 칸을 넘으면 예시 몇 개와 '10분 간격' 으로 줄임.
    시각 limit 개 이하 = 그대로. 같은 간격 = '[시작~끝 ]N분 간격(예시 keep 개 외 M개)'. 간격이 다르면 '예시 keep 개 외 M개'"""
    ts = [t for t in (times or []) if re.fullmatch(r'\d{2}:\d{2}', t)]
    if len(ts) <= limit:
        return ', '.join(times or [])
    mins = sorted({int(t[:2]) * 60 + int(t[3:]) for t in ts}); hm = [f'{m // 60:02d}:{m % 60:02d}' for m in mins]
    gaps = {b - a for a, b in zip(mins, mins[1:])}
    ex = f"{', '.join(hm[:keep])} 외 {len(hm) - keep}개"
    if len(gaps) == 1:
        g = gaps.pop(); unit = f'{g // 60}시간' if g % 60 == 0 else f'{g}분'
        whole = mins[0] < g and mins[-1] + g >= 1440
        return f"{'' if whole else hm[0] + '~' + hm[-1] + ' '}{unit} 간격({ex})"
    return ex


def cal_info(ri):
    """DBMS_SCHEDULER 달력 문자열 → { days, every, times, hours, text }"""
    d = {}
    for kv in str(ri or '').upper().replace(' ', '').split(';'):
        if '=' in kv:
            k, v = kv.split('=', 1); d[k] = v
    f = d.get('FREQ', ''); iv = int(d.get('INTERVAL', '1') or 1)
    hrs = [int(x) for x in d.get('BYHOUR', '').split(',') if x.isdigit()]
    mins = [int(x) for x in d.get('BYMINUTE', '').split(',') if x.isdigit()] or [0]
    if d.get('BYDAY'):
        days = ','.join(DOW.get(x[-3:], x) for x in d['BYDAY'].split(','))
    elif f == 'MONTHLY':
        days = f'매월 {d.get("BYMONTHDAY", "")}일'.replace(' 일', '')
    elif f == 'WEEKLY':
        days = '매주'
    else:
        days = '매일' if iv == 1 or f in ('HOURLY', 'MINUTELY') else f'{iv}일마다'
    if f in ('HOURLY', 'MINUTELY'):
        every = f'{iv}{"시간" if f == "HOURLY" else "분"}마다'
        hours = hrs or list(range(24)); times = []
        text = f'{days} {every}' + (f'({min(hours):02d}~{max(hours):02d}시)' if hrs else '')
    else:
        every = ''; hours = hrs or [0]
        times = [f'{h:02d}:{m:02d}' for h in (hrs or [0]) for m in mins]
        text = f'{days} {compact_times(times)}'
    return {'days': days, 'every': every, 'times': times, 'hours': hours, 'text': text.strip()}


class TobeDB:
    """사내 Oracle TO-BE 사실(한 번 읽고 캐시)"""

    def __init__(self):
        from dbconn import connect
        self.cx = connect('tobe'); self.cx.call_timeout = 120000
        self.cur = self.cx.cursor(); self._src = {}; self._pkg = {}; self._io = {}
        self.cur.execute(f"""SELECT M.MNU_ID, NVL(BMP.SHT_NM,'_DEFAULT_'), NVL(BMP.MNU_BTN_CD,'SEARCH'), API.API_URL
                               FROM {OWNER}.SCM_ADM_MNU_M M
                               JOIN {OWNER}.SCM_ADM_MNU_BTN_MPG_M BMP ON BMP.MNU_ID = M.MNU_ID
                               JOIN {OWNER}.SCM_ADM_API_M API ON API.API_ID = BMP.API_ID
                              WHERE NVL(BMP.USE_YN,'Y') = 'Y' AND API.API_URL IS NOT NULL""")
        self.meta = {}
        for mid, sht, btn, url in self.cur.fetchall():
            self.meta.setdefault(mid, []).append({'sheet': sht, 'btn': btn, 'proc': url.upper().replace(f'{OWNER}.', '')})
        self.cur.execute(f"SELECT OBJECT_NAME, OBJECT_TYPE FROM ALL_OBJECTS WHERE OWNER = '{OWNER}' AND OBJECT_TYPE IN ('PROCEDURE','PACKAGE','FUNCTION')")
        self.objects = {r[0].upper(): r[1] for r in self.cur.fetchall()}
        # 테이블 = TO-BE 실제 테이블, 뷰, 시노님만(임시 테이블 GT_* = TEMPORARY 'Y' 제외)
        self.cur.execute(f"SELECT TABLE_NAME FROM ALL_TABLES WHERE OWNER = '{OWNER}' AND TEMPORARY = 'N'")
        self.tables = {r[0].upper() for r in self.cur.fetchall()}
        self.cur.execute(f"SELECT OBJECT_NAME FROM ALL_OBJECTS WHERE OWNER = '{OWNER}' AND OBJECT_TYPE IN ('VIEW','SYNONYM')")
        self.tables |= {r[0].upper() for r in self.cur.fetchall()}
        self.cur.execute(f"SELECT SCHEDULE_NAME, REPEAT_INTERVAL FROM ALL_SCHEDULER_SCHEDULES WHERE OWNER = '{OWNER}'")
        self.sched = {r[0].upper(): r[1] for r in self.cur.fetchall()}
        self.cur.execute(f"""SELECT JOB_NAME, ENABLED, STATE, REPEAT_INTERVAL, SCHEDULE_NAME, RUN_COUNT, FAILURE_COUNT,
                                    TO_CHAR(LAST_START_DATE,'YYYY-MM-DD HH24:MI'), COMMENTS, JOB_ACTION FROM ALL_SCHEDULER_JOBS WHERE OWNER = '{OWNER}'""")
        self.jobs = []
        for r in self.cur.fetchall():
            self.jobs.append({'job': r[0], 'enabled': 'Y' if str(r[1]).upper() == 'TRUE' else 'N', 'state': r[2] or '', 'ri': r[3] or '', 'sname': r[4] or '',
                              'runs': r[5] or 0, 'failed': r[6] or 0, 'last': r[7] or '', 'comments': (r[8] or '').replace('\n', ' '), 'action': r[9].read() if hasattr(r[9], 'read') else (r[9] or '')})

    def close(self):
        try:
            self.cx.close()
        except Exception:
            pass

    def schedules(self, j):
        """잡 스케줄 → [cal_info]. repeat_interval 이 이름 붙은 스케줄 목록이면 각각 풀어 씀. 없으면 []"""
        out = []
        names = [x.strip().upper() for x in (j['ri'] or j['sname'] or '').split(',') if x.strip()]
        if j['ri'] and 'FREQ=' in j['ri'].upper():
            return [cal_info(j['ri'])]
        for n in names:
            if n in self.sched and self.sched[n]:
                out.append(cal_info(self.sched[n]))
        return out

    def steps(self, j):
        """job_action → [(번호, 이름, [프로시저])]. 프로시저 = TO-BE 객체에 있는 이름만"""
        st = []; cur = None
        for ln in str(j['action']).splitlines():
            m = re.match(r'\s*--\s*step\s*(\d+)\s*:\s*(.*)$', ln, re.I)
            if m:
                cur = [int(m.group(1)), m.group(2).strip(), []]; st.append(cur); continue
            for p in re.findall(r'\b((?:' + OWNER + r'\.)?[A-Z][A-Z0-9_$#]*(?:\.[A-Z][A-Z0-9_$#]*)?)\s*(?:\(|;)', ln.upper()):
                p = p.replace(f'{OWNER}.', ''); base = p.split('.')[0]
                if base in SQL_KW or self.objects.get(base) not in ('PROCEDURE', 'PACKAGE'):  # 함수(FN_NEXT_DAY 등) = 단계 프로시저 아님
                    continue
                if cur is None:
                    cur = [1, '', []]; st.append(cur)
                if p not in cur[2]:
                    cur[2].append(p)
        return st

    def source(self, proc):
        """'PKG.PROC' = 패키지 본문 중 그 프로시저 구간, 'PROC' = 프로시저 본문. 없으면 ''"""
        proc = proc.upper()
        if proc in self._src:
            return self._src[proc]
        pkg, _, name = proc.partition('.')
        txt = ''
        try:
            if name:
                if pkg not in self._pkg:
                    self.cur.execute(f"SELECT TEXT FROM ALL_SOURCE WHERE OWNER = '{OWNER}' AND NAME = :n AND TYPE = 'PACKAGE BODY' ORDER BY LINE", n=pkg)
                    self._pkg[pkg] = ''.join(r[0] or '' for r in self.cur.fetchall())
                body = self._pkg[pkg]
                m = re.search(r'(?is)\b(?:PROCEDURE|FUNCTION)\s+' + re.escape(name) + r'\b', body)
                if m:  # 끝 = 'END <이름>;'(내부 PROCEDURE 선언에서 자르지 않게). 없으면 다음 줄머리 PROCEDURE/FUNCTION
                    en = re.search(r'(?is)\bEND\s+' + re.escape(name) + r'\s*;', body[m.end():])
                    nx = None if en else re.search(r'(?im)^\s*(?:PROCEDURE|FUNCTION)\s+\w+', body[m.end():])
                    txt = body[m.start(): m.end() + (en.end() if en else nx.start() if nx else len(body))]
            else:
                self.cur.execute(f"SELECT TEXT FROM ALL_SOURCE WHERE OWNER = '{OWNER}' AND NAME = :n AND TYPE IN ('PROCEDURE','FUNCTION') ORDER BY LINE", n=pkg)
                txt = ''.join(r[0] or '' for r in self.cur.fetchall())
        except Exception:
            txt = ''
        self._src[proc] = txt
        return txt

    def io(self, proc):
        """TO-BE 본문 기준 쓰기, 읽기 테이블. 본문 없으면 (None, None)"""
        import ops_struct as OS
        if proc in self._io:
            return self._io[proc]
        b = self.source(proc)
        if not b.strip():
            return None, None
        b = re.sub(r'(?s)/\*.*?\*/', ' ', b); b = re.sub(r'--[^\n]*', ' ', b)
        rx_w = r'(?is)\b(?:INSERT\s+(?:/\*.*?\*/\s*)?INTO\s+|UPDATE\s+|MERGE\s+INTO\s+|DELETE\s+(?:FROM\s+)?|TRUNCATE\s+TABLE\s+)(?:\w+\.)?([A-Z][\w$#]*)'
        rx_r = r'(?is)\b(?:FROM|JOIN)\s+(?:\w+\.)?([A-Z][\w$#]*)'
        cur = {m.upper() for m in re.findall(r'(?is)\bCURSOR\s+(\w+)\s+IS', b)}
        real = getattr(self, 'tables', None)
        w = OS.tbl_names(rx_w, b) - cur - set(self.objects)
        r = OS.tbl_names(rx_r, b) - w - cur - set(self.objects) - {'DUAL', 'TABLE'}
        if real is not None:
            w &= real; r &= real
        self._io[proc] = (sorted(w), sorted(r))
        return self._io[proc]


def screen_facts(db, sid):
    """TO-BE 화면 사실: 버튼별 프로시저, 쓰기, 읽기 테이블"""
    f = {'id': sid, 'facts': '', 'sps': set(), 'reads': set(), 'writes': set(), 'buttons': {}}
    rows = db.meta.get(sid, [])
    if rows:
        f['facts'] = 'TO-BE 메뉴 API 배선(SCM_ADM_MNU_BTN_MPG_M, SCM_ADM_API_M)'
    for r in rows:
        f['sps'].add(r['proc']); f['buttons'].setdefault(r['btn'].title(), set()).add(r['proc'])
        w, rd = db.io(r['proc'])
        f['writes'] |= set(w or []); f['reads'] |= set(rd or [])
    return f


def asis_times():
    """AS-IS 잡 실행 SP, 잡 이름 → [{text, hours}]. 시각만 참고용이고 잡 이름, 단계, SP 본문은 매뉴얼에 쓰지 않음"""
    import ops_struct as OS
    sch = {}
    for s in rcsv(os.path.join(BATCH, 'agent_schedules.csv')):
        i = OS.sched_info(s)
        if i['days'] == '해독 불가':
            continue
        sch.setdefault(s['job_name'], []).append({'text': f"{i['days']} {i['every'] or ', '.join(i['times'])}".strip(), 'hours': i['hours']})
    by_sp, by_job = {}, {}
    for st in rcsv(os.path.join(BATCH, 'agent_jobsteps.csv')):
        tms = sch.get(st['job_name']) or []
        if not tms:
            continue
        by_job[re.sub(r'[^A-Z0-9]', '_', st['job_name'].upper())] = tms
        for m in re.findall(r'(?i)\bEXEC(?:UTE)?\s+(?:@\w+\s*=\s*)?([\w.\[\]]+)', st.get('command') or ''):
            lst = by_sp.setdefault(m.split('.')[-1].strip('[]').upper(), [])
            for t in tms:
                if t not in lst:
                    lst.append(t)
    return by_sp, by_job


def clean_desc(t):
    """TO-BE 잡 COMMENTS 중 이관 메모('ORACLE job: JOB.<AS-IS 잡> | schedules(n): <AS-IS 스케줄 이름>')는 설명으로 쓰지 않음(AS-IS 이름, 2026-11-24 사용자 지시)"""
    t = str(t or '').strip()
    return '' if re.match(r'(?i)^ORACLE job\s*:', t) or re.search(r'(?i)\bJOB\.[A-Z]', t) else t


def ref_row(job, on, ref, basis):
    return {'job': job, 'jobOn': on, 'on': '0', 'days': 'AS-IS 참고 ' + ' / '.join(x['text'] for x in ref), 'every': '', 'times': '',
            'hours': ' '.join(str(h) for h in sorted({h for x in ref for h in x['hours']})), 'basis': basis}


def group_fn(mod):
    """모듈별 배치 그룹 함수(2026-12-18 VMO 20261218064016_SELF, 규칙 R608). SCP = scp_flow.job_group, SSP = ssp_batch_flow.group_of.
    그룹 규칙이 없는 모듈 = '기타'(SSP 규칙을 빌려 쓰지 않음). 가져오기 실패 = None(그룹 칸 빈 값)"""
    try:
        if mod == 'SCP':
            import scp_flow as SCF
            return SCF.job_group
        if mod == 'SSP':
            import ssp_batch_flow as SB
            return SB.group_of
    except Exception:
        return None
    return lambda b: '기타'


def batch_facts(db, mod, mod_procs):
    """TO-BE 배치 행(batch.csv 칸 + basis)과 실행표 행. 반환 (rows, timeline)"""
    try:
        import ssp_batch_flow as SB  # ext_of = 프로시저 이름 안 _XIF_<시스템>_, _DNM_<시스템>_ 에서 외부 시스템만 뽑음(모듈 공통)
    except Exception:
        SB = None
    gfn = group_fn(mod)
    rx = re.compile(MOD_RX.get(mod, r'^$'), re.I)
    asis_sp, asis_job = asis_times()
    rows, tl, called = [], [], set()

    def grp(p):
        b = p.split('.')[-1]
        if not b:
            return ('', '')
        return (gfn(b) if gfn else '', SB.ext_of(b) if SB else '')
    for j in db.jobs:
        st = db.steps(j)
        procs = [p for s in st for p in s[2]]
        if not (rx.search(j['job']) or any(rx.search(p) for p in procs) or (set(procs) & mod_procs)):
            continue
        called |= {p.split('.')[-1] for p in procs} | set(procs)
        sc = db.schedules(j)
        if sc:
            text = ' / '.join(x['text'] for x in sc); basis = 'TO-BE 잡'
            for x in sc:
                tl.append({'job': j['job'], 'jobOn': j['enabled'], 'on': '1' if j['enabled'] == 'Y' else '0', 'days': x['days'], 'every': x['every'],
                           'times': ' '.join(x['times']), 'hours': ' '.join(str(h) for h in x['hours']), 'basis': basis})
        else:  # TO-BE 잡에 스케줄 없음 → 같은 이름 AS-IS 잡 또는 같은 프로시저 AS-IS 시각만 참고
            ref = asis_job.get(re.sub(r'[^A-Z0-9]', '_', j['job'].upper())) or next((asis_sp[p.split('.')[-1]] for p in procs if p.split('.')[-1] in asis_sp), None)
            basis = 'TO-BE 잡(시각 = AS-IS 참고)' if ref else 'TO-BE 잡(스케줄 없음)'
            text = ('TO-BE 스케줄 없음. AS-IS 참고 시각: ' + ' / '.join(x['text'] for x in ref)) if ref else 'TO-BE 스케줄 없음(AS-IS 참고 시각 없음)'
            tl.append(ref_row(j['job'], j['enabled'], ref, basis) if ref else {'job': j['job'], 'jobOn': j['enabled'], 'on': '0', 'days': '스케줄 없음', 'every': '', 'times': '', 'hours': '', 'basis': basis})
        for no, name, ps in (st or [(1, '', [])]):
            g, e = grp(ps[0]) if ps else ('', '')
            if re.match(r'(?i)^\s*JOB\.', name or ''):  # 단계 이름이 AS-IS 잡 이름(JOB.LGCE_SCMPROD.X) = TO-BE 프로시저 이름으로
                name = ', '.join(ps) or re.sub(r'(?i)^\s*JOB\.(?:LGCE_\w+\.)?', '', name)
            rows.append({'module': mod, 'job': j['job'], 'enabled': j['enabled'], 'desc': clean_desc(j['comments']), 'schedule': text, 'step': no, 'stepName': name, 'exec': ', '.join(ps),
                         'group': g, 'ext': e, 'lastOutcome': j['state'], 'lastRun': j['last'], 'runs': j['runs'], 'failed': j['failed'], 'basis': basis})
    # TO-BE 프로시저는 있는데 TO-BE 잡이 부르지 않는 배치 → TO-BE 프로시저 이름과 AS-IS 참고 시각만
    for sp, tms in sorted(asis_sp.items()):
        if db.objects.get(sp) == 'PROCEDURE' and rx.search(sp) and sp not in called:
            job = f'(TO-BE 잡 미등록) {sp}'; basis = 'TO-BE 잡 미등록(시각 = AS-IS 참고)'
            g, e = grp(sp)
            rows.append({'module': mod, 'job': job, 'enabled': 'N', 'desc': '', 'schedule': 'TO-BE 잡 미등록. AS-IS 참고 시각: ' + ' / '.join(x['text'] for x in tms), 'step': 1, 'stepName': '', 'exec': sp,
                         'group': g, 'ext': e, 'lastOutcome': '', 'lastRun': '', 'runs': '', 'failed': '', 'basis': basis})
            tl.append(ref_row(job, 'N', tms, basis))
    return rows, tl


def lookup_facts(db, S, sps, fe_root):
    """2026-12-16 사용자: 모듈이 쓰는 LOOKUP 데이터(SCM_ADM_LOOKUP_MASTER, _DETAIL)를 운영자 매뉴얼에 넣음.
    S = facts/screens.csv 행, sps = 화면 프로시저 + 배치 실행 프로시저. 사용 근거 4곳(TO-BE 원천만)
      프로시저 = ALL_SOURCE 본문(LOOKUP 을 부르는 본문의 따옴표 값 중 LOOKUP_TYPE 과 같은 것)
      그리드 콤보 = SCM_MST_SHEET_COLUMNS.CELL_COMBO_DATA_TYPE(콤보 SQL 이 @lookupType 을 받으면 ATTRIBUTE1 = LOOKUP_TYPE)
      콤보 SQL = SCM_ADM_CMBO_SQL_M.SQL_DTL_CTN 의 따옴표 값
      화면 코드 = 메뉴 ROUTE_PATH 의 FE 페이지 폴더(.ts, .tsx) 따옴표 값
    한계: LOOKUP_TYPE 을 변수로 넘기는 호출(값이 실행 때 정해짐)은 잡지 못함. 이 한계를 반환 limits 에 적음"""
    c = db.cur
    c.execute(f"SELECT LOOKUP_TYPE, DESCRIPTION, LOOKUP_GROUP, VALID_YN FROM {OWNER}.SCM_ADM_LOOKUP_MASTER")
    M = {r[0]: {'desc': r[1] or '', 'group': r[2] or '', 'valid': r[3] or ''} for r in c.fetchall() if r[0]}
    c.execute(f"SELECT LOOKUP_TYPE, COUNT(*), SUM(CASE WHEN VALID_YN = 'Y' THEN 1 ELSE 0 END) FROM {OWNER}.SCM_ADM_LOOKUP_MASTER_DETAIL GROUP BY LOOKUP_TYPE")
    CNT = {r[0]: (int(r[1] or 0), int(r[2] or 0)) for r in c.fetchall()}
    c.execute(f"SELECT SQL_ID, SQL_DTL_CTN FROM {OWNER}.SCM_ADM_CMBO_SQL_M WHERE NVL(USE_YN, 'Y') = 'Y'")
    CB = {r[0]: (r[1].read() if hasattr(r[1], 'read') else (r[1] or '')) for r in c.fetchall() if r[0]}
    rx_q = re.compile(r"""['"]([A-Za-z][A-Za-z0-9_]{2,})['"]""")
    rx_lt = re.compile(r"""(?i)(?:LOOKUP_TYPE\s*(?:=|IN\s*\()\s*|lookupType\s*[:=]\s*)['"]([A-Za-z0-9_]{3,})['"]""")
    U = {}

    def add(t, via, scr=None, proc=None):
        u = U.setdefault(t, {'via': set(), 'screens': set(), 'procs': set()}); u['via'].add(via)
        if scr:
            u['screens'].add(scr)
        if proc:
            u['procs'].add(proc)

    def near(txt):
        """'LOOKUP' 글자 뒤 300자 안 + LOOKUP 상수 블록(LOOKUP_X = { … }) 안의 따옴표 값만(흔한 값 'SYSTEM', 'CITY' 오인 방지)"""
        rg = [(m.start(), m.start() + 300) for m in re.finditer(r'(?i)lookup', txt)]
        rg += [(m.start(), m.end()) for m in re.finditer(r'(?s)\bLOOKUP\w*\s*=\s*\{.*?\}', txt)]
        return {m.group(1) for m in rx_q.finditer(txt) if m.group(1) in M and any(a <= m.start() < b for a, b in rg)}

    def scan(txt, via, scr=None, proc=None, combo=True):
        hit = near(txt) | set(rx_lt.findall(txt))
        for t in hit:
            add(t, via, scr, proc)
        if combo:
            for cid in {m for m in rx_q.findall(txt) if m in CB}:
                for t in near(CB[cid]) | set(rx_lt.findall(CB[cid])):
                    add(t, f'콤보 SQL {cid}', scr, proc)
    scr_of = {}
    for s in S:
        for p in s['sps'].split():
            scr_of.setdefault(p, set()).add(s['id'])
    for p in sorted(set(sps)):
        b = db.source(p)
        b = re.sub(r'(?s)/\*.*?\*/', ' ', b); b = re.sub(r'--[^\n]*', ' ', b)
        if 'LOOKUP' in b.upper():
            for sc in (scr_of.get(p) or {None}):
                scan(b, '프로시저', sc, p, combo=False)
    ids = [s['id'] for s in S]
    if ids:
        c.execute(f"SELECT PROGRAM_ID, CELL_COMBO_DATA_TYPE, ATTRIBUTE1 FROM {OWNER}.SCM_MST_SHEET_COLUMNS WHERE CELL_COMBO_DATA_TYPE IS NOT NULL AND NVL(VALID_YN, 'Y') = 'Y' AND PROGRAM_ID IN ("
                  + ','.join(f':b{i}' for i in range(len(ids))) + ')', {f'b{i}': v for i, v in enumerate(ids)})
        for pid, ct, a1 in c.fetchall():
            if ct in M:
                add(ct, '그리드 콤보', pid)
            elif ct in CB:
                if '@lookupType' in CB[ct] and a1:
                    add(a1, f'그리드 콤보 {ct}', pid)
                for t in near(CB[ct]) | set(rx_lt.findall(CB[ct])):
                    add(t, f'콤보 SQL {ct}', pid)
        c.execute(f"SELECT MNU_ID, ROUTE_PATH FROM {OWNER}.SCM_ADM_MNU_M WHERE ROUTE_PATH IS NOT NULL AND MNU_ID IN ("
                  + ','.join(f':b{i}' for i in range(len(ids))) + ')', {f'b{i}': v for i, v in enumerate(ids)})
        for mid, rp in c.fetchall():
            seg = [x for x in rp.split('/') if x]
            d = os.path.join(fe_root, 'features', seg[0], 'src', 'pages', seg[-1]) if len(seg) >= 2 else ''
            for dp, _dn, fs in (os.walk(d) if d and os.path.isdir(d) else []):
                for f in fs:
                    if f.endswith(('.ts', '.tsx')) and not f.endswith(('.test.ts', '.test.tsx', '.spec.ts')):
                        try:
                            scan(open(os.path.join(dp, f), encoding='utf-8', errors='replace').read(), '화면 코드', mid)
                        except OSError:
                            pass
    rows = []
    for t in sorted(U):
        m = M.get(t); n, v = CNT.get(t, (0, 0)); smp = []
        if m and v:
            c.execute(f"SELECT SEGMENT1, SEGMENT2 FROM {OWNER}.SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE = :t AND VALID_YN = 'Y' ORDER BY DISPLAY_SEQ, SEGMENT1", t=t)
            smp = [f"{a}{'(' + b + ')' if b and b != a else ''}" for a, b in c.fetchmany(3)]
        u = U[t]
        rows.append({'lookupType': t, 'registered': 'Y' if m else 'N', 'desc': (m or {}).get('desc', '').replace('\n', ' '), 'group': (m or {}).get('group', ''),
                     'masterValid': (m or {}).get('valid', ''), 'rows': n, 'validRows': v, 'sample': ', '.join(smp),
                     'screens': ' '.join(sorted(u['screens'])), 'procs': ' '.join(sorted(u['procs'])), 'via': ' / '.join(sorted(u['via']))})
    return rows, ['LOOKUP_TYPE 을 변수로 넘기는 호출은 실행 때 값이 정해져 원문에서 찾지 못함']
