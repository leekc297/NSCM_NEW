# -*- coding: utf-8 -*-
"""클라우드 속도 점검 쿼리 생성과 로컬 검증. VMW 업무 'BATCHJOB 속도 점검'(chainId perfbatch) · 'UI 속도 점검'(chainId perfui) 이 부름
  python perf_check.py batch  --module <단위>   배치 프로시저 · JOB 실행 로그, 실행 중 단계, SQL 별 소요, 잠금, ASH 쿼리 파일
  python perf_check.py ui     --module <화면ID>  화면 조회 호출 소요(SCM_COM_SQL_LOG), 버튼 소요(SCM_COM_SYS_LOG), 조회 재실행, 문장별 소요, 실행계획, 통계
  python perf_check.py verify --module <단위> --kind batch|ui   만든 쿼리를 ZIOUI1 에서 실행(조회, 재실행 뒤 ROLLBACK)
  python perf_check.py reply  --module <단위> --kind batch|ui [회신 파일 또는 폴더 ...]   회신 결과(log, txt, lst, html) → <쿼리 파일 이름>_회신정리.xlsx. 파일을 안 적으면 VMW 업무 입력(_reply_inputs.json 의 replies), 그것도 없으면 출력 폴더의 *_RESULT* 파일
  python perf_check.py --selftest   reply 자체 시험(DB 접속 없음)
  원문 기준 = 실행 때 사내 ZIOUI1 에서 새로 읽은 ALL_SOURCE · ALL_ARGUMENTS · ALL_SCHEDULER_JOBS · SCM_COM_SQL_LOG(파일 머리에 조회 시각과 LAST_DDL_TIME)
  일괄 실행 파일 = <쿼리 파일 이름>_일괄.sql (SQL*Plus @파일, SQL Developer F5). 결과 파일(SPOOL) 1개, 블록이 오류여도 다음 블록 진행. 실행 중 감시 [U4-M*] 는 뺌
  이어서 실행 파일 = <쿼리 파일 이름>_일괄_이어서.sql. reply 가 결과 파일에서 끝난 블록을 읽어 만듦(끝난 블록 건너뜀, DB 에 쓰지 않음)
  출력 폴더 = quick.json 해당 업무 outputs 의 폴더(경로는 quick.json 1곳)
  배치 쿼리 원형 = Doc/통합테스트_SSP/PR_SSP_ANL_SHIP_PLAN_40_실행로그_점검쿼리_20261125.sql(2026-11-25 nscm-12 세션)
  UI 쿼리 원형 = Doc/verify/DMF0045/cloud_perf/DMF0045_CLOUD_QUERY_CHECK_20261125.sql(2026-11-25 DMF0045 세션)"""
import sys, os, io, re, json, datetime, collections
# 2026-12-03 VMO 20261202234731_SELF_2: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()(NSCM = 종전 값). import 실패 = 종전 계산
import os as _vc_os, sys as _vc_sys
_HARNESS_DIR = _vc_os.path.join(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__)))), 'Harness')
try:
    if _HARNESS_DIR not in _vc_sys.path:
        _vc_sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    ROOT = _vc.project_root()
    TOOLS = _vc.tools_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
    TOOLS = _vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__))))
OWNER = 'SCM_MGR'
LINE = '-- ' + '=' * 110
STEP_RE = r"'^\s*/\*\s*[0-9](-[0-9]+)*(\.|\s)'"
BATCH_MODS = ['DM', 'SCP', 'SSP', 'SCM']
SLOW_SEC = 5   # R226: verify 에서 이 초를 넘는 블록 = [SLOW] + 실행계획(2026-11-26)
WRITE_NAME = r'SAVE|INSERT|_INS(_|$)|UPDATE|_UPD(_|$)|DELETE|_DEL(_|$)|MERGE|UPLOAD|CREATE|APPLY|CONFIRM|EXEC|BATCH|SEND|COPY|RESET|CALC|CANCEL|APPROV|CLOSE'


class InputError(Exception):
    pass


def item_def(chain):
    q = json.load(io.open(os.path.join(TOOLS, 'VibeManager', 'quick.json'), encoding='utf-8-sig'))
    for g in q.get('groups', []):
        for it in g.get('items', []):
            if it.get('chainId') == chain:
                return it
    raise InputError('quick.json 에 chainId %s 업무 없음' % chain)


def out_dir(chain, unit):
    it = item_def(chain)
    rel = (it.get('outputs') or [''])[0]
    if '${id}' not in rel:
        raise InputError('quick.json %s outputs 에 ${id} 없음' % chain)
    return os.path.join(ROOT, os.path.dirname(rel.replace('${id}', unit)))


def read_inputs(chain, unit):
    it = item_def(chain)
    f = it.get('inputsFile')
    if not f:
        return {}
    p = os.path.join(ROOT, f.replace('${id}', unit))
    return json.load(io.open(p, encoding='utf-8-sig')) if os.path.exists(p) else {}


def q(s):
    return "'" + str(s).replace("'", "''") + "'"


def inlist(xs):
    return ', '.join(q(x) for x in xs)


def connect():
    sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))
    import dbconn
    t = dbconn.connect('tobe')
    t.autocommit = False
    c = t.cursor()
    try:
        c.callTimeout = 300000
    except Exception:
        pass
    return t, c


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


# 2026-11-25 클라우드 적용 회신 반영(사용자 'BATCH JOB, UI 클라우드 점검 쿼리를 최종 적용된 버전으로'):
#   ① 15:08 DMF0045 회신: 클라우드 접속 창 로그인 SCM_MGR, 현재 스키마 FP_MGR → 이름만 쓴 객체가 FP_MGR 에서 찾아짐(ORA-01031, 다른 객체). 파일 첫 쿼리에서 현재 스키마 고정
#   ② 14:05 DMF0045 회신: 클라우드 PKG 2436줄(11-24), 사내 2399줄(11-17) → 사내 원문 기준 줄 번호, 단계가 클라우드와 다름. 원문 판 대조 쿼리
#   ③ 14:03 DMF0045 회신 '3번이 계속 수행 중'(조회 재실행 972초): 재실행이 끝나지 않을 때 새 창에서 돌리는 실행 중 감시 쿼리
SCHEMA_SQL = 'ALTER SESSION SET CURRENT_SCHEMA = %s' % OWNER
SCHEMA_NOTES = ['클라우드 접속 창의 현재 스키마가 %s 가 아니면(2026-11-25 클라우드 회신 : 로그인 SCM_MGR, 현재 스키마 FP_MGR) 이름만 쓴 테이블, 패키지가 다른 스키마에서 찾아짐' % OWNER,
                '파일의 다른 쿼리보다 먼저 1회 실행. 새 접속 창을 열면 그 창에서도 다시 실행']


def src_versions(c, objs):
    """[(이름, 원문 유형, 줄 수, 원문 해시 합)] — 사내 ZIOUI1 값. 클라우드 같은 식(SUM(ORA_HASH(TEXT)))과 비교"""
    out = []
    for n, t in objs:
        c.execute("SELECT COUNT(*), SUM(ORA_HASH(text)) FROM all_source WHERE owner = :o AND name = :n AND type = :t", o=OWNER, n=n, t=t)
        k, h = c.fetchone()
        out.append((n, t, int(k or 0), int(h or 0)))
    return out


def version_sql(vers):
    """클라우드 원문 판 대조 : 줄 수, 해시 합이 사내 값과 같은지(SAME_AS_CORP)"""
    corp = '\n  UNION ALL '.join("SELECT %s AS NAME, %s AS TYPE, %d AS CORP_LINES, %d AS CORP_HASH FROM DUAL" % (q(n), q(t), k, h) for n, t, k, h in vers)
    return ("WITH CORP AS (\n  %s\n)\n, CLOUD AS (\nSELECT C.NAME\n     , C.TYPE\n     , COUNT(*) AS CLOUD_LINES\n     , SUM(ORA_HASH(C.TEXT)) AS CLOUD_HASH\n  FROM ALL_SOURCE C\n"
            " WHERE C.OWNER = '%s'\n   AND (C.NAME, C.TYPE) IN (SELECT CORP.NAME, CORP.TYPE FROM CORP)\n GROUP BY C.NAME\n        , C.TYPE\n)\n"
            "SELECT CORP.NAME\n     , CORP.TYPE\n     , (SELECT MAX(O.STATUS) FROM ALL_OBJECTS O WHERE O.OWNER = '%s' AND O.OBJECT_NAME = CORP.NAME AND O.OBJECT_TYPE = CORP.TYPE) AS STATUS\n"
            "     , (SELECT TO_CHAR(MAX(O.LAST_DDL_TIME), 'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS O WHERE O.OWNER = '%s' AND O.OBJECT_NAME = CORP.NAME AND O.OBJECT_TYPE = CORP.TYPE) AS LAST_DDL_TIME\n"
            "     , CLOUD.CLOUD_LINES\n     , CORP.CORP_LINES\n     , CASE WHEN CLOUD.CLOUD_LINES = CORP.CORP_LINES AND CLOUD.CLOUD_HASH = CORP.CORP_HASH THEN 'Y' ELSE 'N' END AS SAME_AS_CORP\n"
            "  FROM CORP\n  LEFT JOIN CLOUD\n    ON CLOUD.NAME = CORP.NAME\n   AND CLOUD.TYPE = CORP.TYPE\n ORDER BY CORP.NAME\n        , CORP.TYPE") % (corp, OWNER, OWNER, OWNER)


VERSION_NOTES = ['확인 : SAME_AS_CORP = N 이면 클라우드 원문이 사내 원문과 다름. 아래 SRC_LINE(줄 번호), 단계 이름은 클라우드 원문 기준으로 다시 봄(원문 회신 필요)',
                 'CLOUD_LINES 가 비어 있으면 클라우드에 객체 없음']


# 2026-12-18 개선안 20261217065014_SELF(R604): 원문 판이 다를 때(SAME_AS_CORP = N) 어느 회차 변경이 빠졌는지 보려고
#   사내 원문의 변경 표시 [E20YYMMDD-이름] 을 모아 표시별 사내 줄 수와 클라우드 줄 수를 한 번에 비교함
TAG_RE = re.compile(r'\[E20\d{6}-[A-Za-z0-9_]+\]')


def tags_of_text(lines):
    """원문 줄 목록 → {표시: 표시가 든 줄 수}. 한 줄에 같은 표시가 여러 번 있어도 1줄(클라우드 쿼리 INSTR 기준과 같음)"""
    out = collections.OrderedDict()
    for ln in lines:
        for t in sorted(set(TAG_RE.findall(ln or ''))):
            out[t] = out.get(t, 0) + 1
    return out


def src_tags(c, objs):
    """[(이름, 원문 유형, 표시, 사내 줄 수, 사내 LAST_DDL_TIME)] — 사내 ZIOUI1 값"""
    out = []
    for n, t in objs:
        c.execute("SELECT text FROM all_source WHERE owner = :o AND name = :n AND type = :t AND INSTR(text, '[E20') > 0 ORDER BY line", o=OWNER, n=n, t=t)
        tg = tags_of_text([r[0] for r in c.fetchall()])
        if not tg:
            continue
        c.execute("SELECT TO_CHAR(MAX(last_ddl_time), 'YYYY-MM-DD HH24:MI:SS') FROM all_objects WHERE owner = :o AND object_name = :n AND object_type = :t", o=OWNER, n=n, t=t)
        ddl = c.fetchone()[0] or ''
        out += [(n, t, k, v, ddl) for k, v in tg.items()]
    return out


def tag_sql(tags):
    """클라우드 회차별 적용 대조 : 변경 표시마다 사내 줄 수와 클라우드 줄 수, 클라우드 LAST_DDL_TIME"""
    corp = '\n  UNION ALL '.join("SELECT %s AS NAME, %s AS TYPE, %s AS TAG, %d AS CORP_TAG_LINES, %s AS CORP_LAST_DDL FROM DUAL" % (q(n), q(t), q(g), k, q(d)) for n, t, g, k, d in tags)
    return ("WITH CORP AS (\n  %s\n)\n"
            "SELECT CORP.NAME\n     , CORP.TYPE\n     , CORP.TAG\n     , CORP.CORP_TAG_LINES\n"
            "     , (SELECT COUNT(*) FROM ALL_SOURCE S WHERE S.OWNER = '%s' AND S.NAME = CORP.NAME AND S.TYPE = CORP.TYPE AND INSTR(S.TEXT, CORP.TAG) > 0) AS CLOUD_TAG_LINES\n"
            "     , (SELECT TO_CHAR(MAX(O.LAST_DDL_TIME), 'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS O WHERE O.OWNER = '%s' AND O.OBJECT_NAME = CORP.NAME AND O.OBJECT_TYPE = CORP.TYPE) AS LAST_DDL_TIME\n"
            "     , CORP.CORP_LAST_DDL\n"
            "  FROM CORP\n ORDER BY CORP.NAME\n        , CORP.TYPE\n        , CORP.TAG") % (corp, OWNER, OWNER)


TAG_NOTES = ['확인 : CLOUD_TAG_LINES 가 CORP_TAG_LINES 와 다른 표시 = 클라우드에 빠졌거나 덜 들어간 회차. 그 회차 패키지만 다시 적용',
             '표시 = 사내 원문 주석의 [E날짜-이름]. 이름 앞 날짜 순서가 적용 회차 순서. LAST_DDL_TIME = 클라우드 마지막 컴파일, CORP_LAST_DDL = 사내 마지막 컴파일']


def block(key, title, notes, sql, plsql=False):
    body = sql.rstrip().rstrip(';')
    end = body + ';\n/' if plsql else body + ';'
    return '\n'.join([LINE, '-- [%s] %s' % (key, title)] + ['-- ' + n for n in notes] + [LINE, end, '']) + '\n'


# 2026-12-01 R315(개선안 20261130225442_SELF_2): 같은 블록을 SPOOL 로 감싼 일괄 실행 파일
BATCH_SET = ['SET DEFINE OFF', 'SET ECHO OFF', 'SET FEEDBACK ON', 'SET TIMING ON', 'SET SERVEROUTPUT ON SIZE UNLIMITED', 'SET LINESIZE 32767', 'SET PAGESIZE 50000', 'SET LONG 100000',
             'SET LONGCHUNKSIZE 32767', 'SET TAB OFF', 'SET TRIMSPOOL ON', 'SET SQLBLANKLINES ON', 'SET AUTOCOMMIT OFF', 'SET EXITCOMMIT OFF', 'WHENEVER SQLERROR CONTINUE']
# 2026-12-01 R317(개선안 20261130225445_SELF_2): reply 가 읽는 표지. 파일 = ===== START/END <태그>, 블록 = ===== [키] ~ ===== END [키], 열 구분 = COLSEP
COLSEP = '|~|'
BATCH_SET = BATCH_SET[:-1] + ["SET COLSEP ' %s '" % COLSEP] + BATCH_SET[-1:]


# 2026-12-16 R596(개선안 20261216005310_SELF): SPOOL = 클라우드 작업 폴더(이미 있는 폴더) 절대 경로. 상대 경로면 SQL Developer F5 작업 폴더에 따라 SP2-0556
SPOOL_DIR = 'C:\\TRANFILE\\RECEIVE\\'


def tag_of(base):
    """쿼리 파일 이름 → 결과 파일 이름, 표지에 쓰는 글자(영문, 숫자, _)"""
    return re.sub(r'_+', '_', re.sub(r'[^A-Za-z0-9_]', '', base))


GUARD_RE = r'ALTER SESSION (SET|DISABLE)\b'   # 스키마 고정, COMMIT 막기. 새 접속마다 다시 실행


def batch_text(base, parts, stmts, skip=()):
    """일괄 실행 파일 내용. 순서는 쿼리 파일과 같고 실행 중 감시 [U4-M*](새 접속 창에서 실행)는 뺌.
    스키마 고정, COMMIT 막기가 실패하면 뒤 재실행이 다른 객체를 부르거나 COMMIT 하므로 그 두 블록만 오류 때 멈춤.
    skip = 앞 회신에서 끝난 블록 키(이어서 실행 파일). 스키마 고정, COMMIT 막기 블록은 skip 에 있어도 넣음"""
    tag = tag_of(base); log = SPOOL_DIR + tag + '_RESULT.log'
    st = {x['key']: x for x in stmts}
    gone = [x['key'] for x in stmts if x['key'] in skip and not re.match(GUARD_RE, x['sql'])]
    out = [LINE, '-- %s 일괄 실행%s' % (base, ' · 이어서' if skip else ''), '-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. DBeaver 는 쿼리 파일 %s.sql 을 씀' % base,
           '-- SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정',
           '-- 결과 : %s 파일 1개를 회신. 다시 실행하면 같은 파일 뒤에 이어 씀' % log,
           '-- 멈춘 뒤 : 회신 정리(reply)가 결과 파일에서 끝난 블록을 읽어 %s_일괄_이어서.sql 을 만듦. 그 파일은 끝난 블록을 건너뜀(DB 에 쓰지 않음)' % base,
           '-- 블록 오류 = ORA- 줄 또는 [키] 오류 줄. 다음 블록으로 진행함',
           '-- 스키마 고정, COMMIT 막기 블록이 오류면 ROLLBACK 하고 멈춤']
    if skip:
        out += ['-- 이어서 실행 : 앞 회신에서 끝난 블록 %d개 건너뜀(%s). 스키마 고정, COMMIT 막기 블록은 다시 실행' % (len(gone), ', '.join(gone) or '없음')]
    out += [LINE] + BATCH_SET + ['SPOOL %s APPEND' % log, 'PROMPT', 'PROMPT ===== START %s' % tag, "SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;", '']
    for part in parts:
        key, title = re.search(r'(?m)^-- \[([^\]]+)\] (.*)$', part).groups()
        if key.startswith('U4-M'):
            continue
        x = st[key]
        guard = re.match(GUARD_RE, x['sql'])
        if key in skip and not guard:
            continue
        body = part if x['plsql'] else '\n'.join(ln.replace("', '", "',\n '") if len(ln) > 2000 else ln for ln in part.split('\n'))   # SQL*Plus 한 줄 길이 제한
        out += ['PROMPT', 'PROMPT ===== [%s] %s' % (key, title)] + (['WHENEVER SQLERROR EXIT FAILURE ROLLBACK'] if guard else [])
        out += [body.rstrip('\n')] + (['WHENEVER SQLERROR CONTINUE'] if guard else []) + ['PROMPT', 'PROMPT ===== END [%s]' % key, '']
    return '\n'.join(out + ["SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;", 'PROMPT', 'PROMPT ===== END %s' % tag, 'SPOOL OFF', ''])


def write_out(dirp, base, head, parts, stmts, meta):
    os.makedirs(dirp, exist_ok=True)
    f = os.path.join(dirp, base + '.sql')
    io.open(f, 'w', encoding='utf-8', newline='\r\n').write(head + ''.join(parts))
    fb = os.path.join(dirp, base + '_일괄.sql')
    io.open(fb, 'w', encoding='utf-8', newline='\r\n').write(batch_text(base, parts, stmts))
    print('[OUT]', os.path.relpath(fb, ROOT).replace(os.sep, '/'))
    meta = dict(meta, file=os.path.basename(f), batch_file=os.path.basename(fb), base=base, at=now(), statements=stmts)
    io.open(os.path.join(dirp, '_statements.json'), 'w', encoding='utf-8').write(json.dumps(meta, ensure_ascii=False, indent=1))
    print('[OUT]', os.path.relpath(f, ROOT).replace(os.sep, '/'))
    return f


# ======================================================================== BATCH
def resolve_batch(c, names):
    """입력 이름(프로시저, 패키지, PKG.PROC, JOB) → 대상 객체 · 로그 PROGRAM_NAME · JOB"""
    objs, jobs, miss = collections.OrderedDict(), [], []
    for raw in names:
        n = raw.strip().upper()
        if not re.match(r'^[A-Z0-9_$#.]+$', n):
            raise InputError('이름에 쓸 수 없는 글자: %s' % raw)
        c.execute("SELECT job_name, job_action FROM all_scheduler_jobs WHERE owner = :o AND job_name = :n", o=OWNER, n=n)
        j = c.fetchone()
        if j:
            jobs.append(j[0])
            act = j[1].read() if hasattr(j[1], 'read') else (j[1] or '')
            act = re.sub(r'/\*.*?\*/', ' ', act, flags=re.S)
            for p in re.findall(r'\b((?:PR|PKG|SP|FN)_[A-Z0-9_$#]+)(?:\.[A-Z0-9_$#]+)?\s*[(;]', act.upper()):
                objs.setdefault(p, None)
            continue
        objs.setdefault(n.split('.')[0], None)
    for o in list(objs):
        c.execute("SELECT object_type, status, TO_CHAR(last_ddl_time, 'YYYY-MM-DD HH24:MI:SS') FROM all_objects WHERE owner = :o AND object_name = :n "
                  "AND object_type IN ('PROCEDURE', 'FUNCTION', 'PACKAGE', 'PACKAGE BODY') ORDER BY object_type", o=OWNER, n=o)
        rs = c.fetchall()
        if not rs:
            miss.append(o); del objs[o]; continue
        types = [r[0] for r in rs]
        src = 'PACKAGE BODY' if 'PACKAGE BODY' in types else types[0]
        c.execute("SELECT text FROM all_source WHERE owner = :o AND name = :n AND type = :t ORDER BY line", o=OWNER, n=o, t=src)
        text = ''.join(r[0] for r in c.fetchall())
        progs = sorted(set(re.findall(r"\b\w*PROGRAM_NAME\w*\s+(?:VARCHAR2\s*\([^)]*\)\s*)?(?:CONSTANT\s+)?(?:VARCHAR2\s*\([^)]*\)\s*)?:=\s*'([^']+)'", text, re.I)))
        steps = len(re.findall(r'(?m)^\s*/\*\s*[0-9](-[0-9]+)*(\.|\s)', text))
        # 2026-11-25 최종 적용본(PR_SSP_ANL_SHIP_PLAN_40 점검 쿼리 [L3]): 계획 진행 상태 SCM_MST_PLAN_DETAIL 을 쓰는 프로시저면 그 표 조건값을 원문에서 읽음
        plan = None
        if re.search(r'\bSCM_MST_PLAN_DETAIL\b', text, re.I):
            plan = {k: sorted(set(re.findall(r"\b%s\s*=\s*'([A-Z0-9_]+)'" % k, text, re.I)))[:3] for k in ('MODELING_ID', 'PLAN_TYPE')}
        objs[o] = dict(types=types, src=src, status=[r[1] for r in rs], ddl=max(r[2] for r in rs), lines=text.count('\n'), progs=progs or [o], steps=steps, plan=plan)
    if not jobs and objs:
        c.execute("SELECT job_name, job_action FROM all_scheduler_jobs WHERE owner = :o", o=OWNER)
        for jn, act in c.fetchall():
            a = (act.read() if hasattr(act, 'read') else (act or '')).upper()
            a = re.sub(r'/\*.*?\*/', ' ', a, flags=re.S)
            if any(re.search(r'\b%s\b' % re.escape(o), a) for o in objs):
                jobs.append(jn)
    # 2026-11-25 최종 적용본 [L1]: 같은 JOB 에서 앞뒤로 도는 프로그램(JOB_ACTION 의 다른 단계)도 실행 로그에 같이 보여 줌. 법인, 사업부 인자 값도 읽음
    side, divs = [], set()
    for jn in sorted(set(jobs)):
        c.execute("SELECT job_action FROM all_scheduler_jobs WHERE owner = :o AND job_name = :n", o=OWNER, n=jn)
        r = c.fetchone()
        a = re.sub(r'/\*.*?\*/', ' ', ((r[0].read() if r and hasattr(r[0], 'read') else (r[0] if r else '')) or '').upper(), flags=re.S)
        side += [p for p in re.findall(r'\b((?:PR|SP)_[A-Z0-9_$#]+)\s*[(;]', a) if p not in objs and p not in side]
        divs |= set(re.findall(r"P_DIVISION_ID\s*=>\s*'([A-Z0-9]+)'", a))
    return objs, sorted(set(jobs)), miss, side, sorted(divs)


def batch_statements(objs, jobs, days, side=(), divs=(), vers=(), tags=()):
    names = list(objs)
    progs = sorted({p for o in objs.values() for p in o['progs']})
    pkgs = sorted(n for n, o in objs.items() if 'PACKAGE' in o['types'])

    def prog_pred(al):
        """로그 PROGRAM_NAME 조건. 패키지는 'PKG.프로시저' 형식으로도 남으므로 LIKE 'PKG.%' 추가"""
        c = ['%s.PROGRAM_NAME IN (%s)' % (al, inlist(progs))] + ["%s.PROGRAM_NAME LIKE '%s.%%' ESCAPE '\\'" % (al, p.replace('_', '\\_')) for p in pkgs]
        return '(' + '\n        OR '.join(c) + ')'
    srcs = sorted({(n, o['src']) for n, o in objs.items()})
    S = collections.OrderedDict()
    S['L0'] = SCHEMA_SQL
    if vers:
        S['L0-1'] = version_sql(vers)
    if tags:
        S['L0-2'] = tag_sql(tags)
    obj_cte = ("OBJ AS (\nSELECT /*+ MATERIALIZE */ O.OBJECT_ID\n     , O.OBJECT_NAME\n  FROM ALL_OBJECTS O\n WHERE O.OWNER = '%s'\n   AND O.OBJECT_NAME IN (%s)\n"
               "   AND O.OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION', 'PACKAGE', 'PACKAGE BODY')\n)" % (OWNER, inlist(names)))
    src_cond = '\n    OR '.join("(C.NAME = %s AND C.TYPE = %s)" % (q(n), q(t)) for n, t in srcs)
    step_cte = ("STEP AS (\nSELECT /*+ MATERIALIZE */ C.NAME\n     , C.LINE AS FROM_LINE\n     , NVL(LEAD(C.LINE) OVER (PARTITION BY C.NAME ORDER BY C.LINE) - 1, 999999) AS TO_LINE\n"
                "     , RTRIM(LTRIM(C.TEXT), ' ' || CHR(9) || CHR(10) || CHR(13)) AS STEP_NAME\n  FROM ALL_SOURCE C\n WHERE C.OWNER = '%s'\n   AND (%s)\n   AND REGEXP_LIKE(C.TEXT, %s)\n)" % (OWNER, src_cond, STEP_RE))
    job_like = ('\n    OR '.join('S.ACTION = %s' % q(j) for j in jobs)) if jobs else "1 = 0"
    S['L1'] = ("WITH PRM AS (SELECT %d AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */\nSELECT L.EVENT_DATE\n     , L.PROGRAM_NAME\n     , L.LOG_TYPE\n     , L.LOG_COUNT\n"
               "     , SUBSTR(L.LOG_MESSAGE, 1, 200) AS LOG_MESSAGE\n     , SUBSTR(L.DESCRIPTION, 1, 300) AS DESCRIPTION\n     , L.SQL_ERR_CODE\n     , SUBSTR(L.IN_PARA_DATA, 1, 200) AS IN_PARA_DATA\n     , L.CREATED_BY\n"
               "  FROM SCM_SYS_LOG_BATCH L\n     , PRM\n WHERE %s\n   AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS\n ORDER BY L.EVENT_DATE DESC") % (min(days, 3), prog_pred('L')[:-1] + ('\n        OR L.PROGRAM_NAME IN (%s))' % inlist(side) if side else ')'))
    S['L2'] = ("WITH PRM AS (SELECT %d AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */\n, LG AS (\nSELECT L.PROGRAM_NAME\n     , L.EVENT_DATE\n     , L.LOG_TYPE\n"
               "     , LEAD(L.EVENT_DATE) OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE\n"
               "     , LEAD(L.LOG_TYPE)   OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_TYPE\n"
               "  FROM SCM_SYS_LOG_BATCH L\n     , PRM\n WHERE %s\n   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')\n   AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS\n)\n"
               "SELECT LG.PROGRAM_NAME\n     , LG.EVENT_DATE AS START_DATE\n     , CASE WHEN LG.NEXT_TYPE IN ('END', 'ERROR') THEN LG.NEXT_DATE END AS END_DATE\n"
               "     , CASE WHEN LG.NEXT_TYPE IN ('END', 'ERROR') THEN LG.NEXT_TYPE END AS END_TYPE\n"
               "     , ROUND((NVL(CASE WHEN LG.NEXT_TYPE IN ('END', 'ERROR') THEN LG.NEXT_DATE END, SYSDATE) - LG.EVENT_DATE) * 1440, 1) AS ELAPSED_MIN\n"
               "     , TO_CHAR(LG.EVENT_DATE, 'HH24:MI') AS START_HHMI\n  FROM LG\n WHERE LG.LOG_TYPE = 'START'\n ORDER BY LG.PROGRAM_NAME, LG.EVENT_DATE DESC") % (days, prog_pred('L'))
    # 2026-12-04 사용자 지시: 대상을 여러 개 고르면 클라우드 로그로 대상별 소요를 먼저 보고 오래 걸리는 것부터 진행. 순위 = 끝난 회차 평균 소요 큰 순서
    #   대상 = 로그 PROGRAM_NAME(SCM_SYS_LOG_BATCH START → 다음 END/ERROR) + JOB(ALL_SCHEDULER_JOB_RUN_DETAILS RUN_DURATION)
    S['L2-0'] = ("WITH PRM AS (SELECT %d AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */\n, LG AS (\nSELECT L.PROGRAM_NAME\n     , L.EVENT_DATE\n     , L.LOG_TYPE\n"
                 "     , LEAD(L.EVENT_DATE) OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE\n"
                 "     , LEAD(L.LOG_TYPE)   OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_TYPE\n"
                 "  FROM SCM_SYS_LOG_BATCH L\n     , PRM\n WHERE %s\n   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')\n   AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS\n)\n"
                 ", RUNS AS (\nSELECT LG.PROGRAM_NAME AS TARGET\n     , 'LOG' AS SRC\n     , LG.EVENT_DATE AS START_DATE\n"
                 "     , CASE WHEN LG.NEXT_TYPE IN ('END', 'ERROR') THEN ROUND((LG.NEXT_DATE - LG.EVENT_DATE) * 1440, 1) END AS ELAPSED_MIN\n"
                 "     , CASE WHEN LG.NEXT_TYPE = 'ERROR' THEN 1 ELSE 0 END AS ERR\n  FROM LG\n WHERE LG.LOG_TYPE = 'START'\nUNION ALL\n"
                 "SELECT D.JOB_NAME\n     , 'JOB'\n     , CAST(D.ACTUAL_START_DATE AS DATE)\n"
                 "     , ROUND(EXTRACT(DAY FROM D.RUN_DURATION) * 1440 + EXTRACT(HOUR FROM D.RUN_DURATION) * 60 + EXTRACT(MINUTE FROM D.RUN_DURATION) + EXTRACT(SECOND FROM D.RUN_DURATION) / 60, 1)\n"
                 "     , CASE WHEN D.STATUS = 'SUCCEEDED' THEN 0 ELSE 1 END\n  FROM ALL_SCHEDULER_JOB_RUN_DETAILS D\n     , PRM\n WHERE D.OWNER = '%s'\n   AND %s\n"
                 "   AND D.ACTUAL_START_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS\n)\n"
                 "SELECT RANK() OVER (ORDER BY ROUND(AVG(R.ELAPSED_MIN), 1) DESC NULLS LAST, MAX(R.ELAPSED_MIN) DESC NULLS LAST) AS PRIORITY\n     , R.TARGET\n     , R.SRC\n     , COUNT(*) AS RUNS\n"
                 "     , COUNT(R.ELAPSED_MIN) AS DONE_RUNS\n     , SUM(R.ERR) AS ERR_RUNS\n     , ROUND(AVG(R.ELAPSED_MIN), 1) AS AVG_MIN\n     , MAX(R.ELAPSED_MIN) AS MAX_MIN\n"
                 "     , MAX(R.ELAPSED_MIN) KEEP (DENSE_RANK LAST ORDER BY R.START_DATE) AS LAST_MIN\n     , ROUND(SUM(R.ELAPSED_MIN), 1) AS SUM_MIN\n     , MAX(R.START_DATE) AS LAST_START\n"
                 "  FROM RUNS R\n GROUP BY R.TARGET\n        , R.SRC\n ORDER BY PRIORITY\n        , R.TARGET") % (days, prog_pred('L'), OWNER, (('D.JOB_NAME IN (%s)' % inlist(jobs)) if jobs else '1 = 0'))
    plan = [o['plan'] for o in objs.values() if o.get('plan') is not None]
    if plan:
        mods = sorted({x for p in plan for x in p.get('MODELING_ID', [])}); pts = sorted({x for p in plan for x in p.get('PLAN_TYPE', [])})
        cond = ''.join(['\n   AND D.MODELING_ID IN (%s)' % inlist(mods) if mods else '', '\n   AND D.DIVISION_ID IN (%s)' % inlist(divs) if divs else '', '\n   AND D.PLAN_TYPE IN (%s)' % inlist(pts) if pts else ''])
        S['L2-1'] = ("SELECT D.MODELING_ID\n     , D.DIVISION_ID\n     , D.PLAN_ID\n     , D.PLAN_SEQ\n     , D.PLAN_TYPE\n     , D.PLAN_STATUS\n     , D.PLAN_START_DATE\n     , D.PLAN_END_DATE\n"
                     "     , ROUND((NVL(D.PLAN_END_DATE, SYSDATE) - D.PLAN_START_DATE) * 1440, 1) AS ELAPSED_MIN\n     , D.CREATION_DATE\n     , D.LAST_UPDATE_DATE\n  FROM SCM_MST_PLAN_DETAIL D\n"
                     " WHERE D.CREATION_DATE >= TRUNC(SYSDATE) - %d%s\n ORDER BY D.CREATION_DATE DESC NULLS LAST\n FETCH FIRST 10 ROWS ONLY") % (days, cond)
    jw = ('J.JOB_NAME IN (%s)' % inlist(jobs)) if jobs else '1 = 0'
    S['L3'] = ("SELECT J.JOB_NAME\n     , J.ENABLED\n     , J.STATE\n     , J.LAST_START_DATE\n     , J.LAST_RUN_DURATION\n     , J.NEXT_RUN_DATE\n     , J.REPEAT_INTERVAL\n"
               "     , R.SESSION_ID AS RUNNING_SID\n     , R.ELAPSED_TIME AS RUNNING_ELAPSED\n  FROM ALL_SCHEDULER_JOBS J\n  LEFT JOIN ALL_SCHEDULER_RUNNING_JOBS R\n    ON R.OWNER    = J.OWNER\n   AND R.JOB_NAME = J.JOB_NAME\n"
               " WHERE J.OWNER = '%s'\n   AND %s\n ORDER BY J.JOB_NAME") % (OWNER, jw)
    S['L3-1'] = ("SELECT D.JOB_NAME\n     , D.ACTUAL_START_DATE\n     , D.RUN_DURATION\n     , D.STATUS\n     , D.ERROR#\n     , SUBSTR(D.ADDITIONAL_INFO, 1, 300) AS ADDITIONAL_INFO\n"
                 "  FROM ALL_SCHEDULER_JOB_RUN_DETAILS D\n WHERE D.OWNER = '%s'\n   AND %s\n   AND D.ACTUAL_START_DATE >= TRUNC(SYSDATE) - %d\n ORDER BY D.ACTUAL_START_DATE DESC") % (OWNER, jw.replace('J.', 'D.'), days)
    S['L4'] = ("WITH %s\n, %s\nSELECT S.INST_ID\n     , S.SID\n     , S.SERIAL#\n     , S.USERNAME\n     , S.MODULE\n     , S.ACTION\n     , S.STATUS\n     , S.LOGON_TIME\n     , S.SQL_EXEC_START\n"
               "     , ROUND((SYSDATE - S.SQL_EXEC_START) * 1440, 1) AS SQL_RUN_MIN\n     , S.SQL_ID\n     , (SELECT MAX(OBJ.OBJECT_NAME) FROM OBJ WHERE OBJ.OBJECT_ID = Q.PROGRAM_ID) AS SRC_OBJECT\n     , Q.PROGRAM_LINE# AS SRC_LINE\n"
               "     , (SELECT MAX(ST.STEP_NAME) FROM STEP ST, OBJ WHERE OBJ.OBJECT_ID = Q.PROGRAM_ID AND ST.NAME = OBJ.OBJECT_NAME AND Q.PROGRAM_LINE# BETWEEN ST.FROM_LINE AND ST.TO_LINE) AS STEP_NAME\n"
               "     , S.EVENT\n     , S.WAIT_CLASS\n     , S.SECONDS_IN_WAIT\n     , S.BLOCKING_INSTANCE\n     , S.BLOCKING_SESSION\n     , SUBSTR(Q.SQL_TEXT, 1, 200) AS SQL_TEXT\n"
               "  FROM GV$SESSION S\n  LEFT JOIN GV$SQL Q\n    ON Q.INST_ID      = S.INST_ID\n   AND Q.SQL_ID       = S.SQL_ID\n   AND Q.CHILD_NUMBER = S.SQL_CHILD_NUMBER\n"
               " WHERE S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n    OR S.PLSQL_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n    OR Q.PROGRAM_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n    OR %s") % (obj_cte, step_cte, job_like)
    S['L5'] = ("WITH PRM AS (SELECT %d AS P_DAYS FROM DUAL)   /* 이 일수 안에 실행된 SQL. 이 줄의 값만 바꿔 실행 */\n, %s\n, %s\nSELECT OBJ.OBJECT_NAME AS SRC_OBJECT\n     , Q.PROGRAM_LINE# AS SRC_LINE\n"
               "     , (SELECT MAX(ST.STEP_NAME) FROM STEP ST WHERE ST.NAME = OBJ.OBJECT_NAME AND Q.PROGRAM_LINE# BETWEEN ST.FROM_LINE AND ST.TO_LINE) AS STEP_NAME\n"
               "     , Q.SQL_ID\n     , Q.EXECUTIONS\n     , ROUND(Q.ELAPSED_TIME / 1000000, 1) AS ELAPSED_SEC\n     , ROUND(Q.ELAPSED_TIME / NULLIF(Q.EXECUTIONS, 0) / 1000000, 2) AS SEC_PER_EXEC\n"
               "     , ROUND(Q.CPU_TIME / 1000000, 1) AS CPU_SEC\n     , Q.BUFFER_GETS\n     , Q.DISK_READS\n     , Q.ROWS_PROCESSED\n     , Q.PLAN_HASH_VALUE\n     , Q.LAST_ACTIVE_TIME\n"
               "     , SUBSTR(Q.SQL_TEXT, 1, 150) AS SQL_TEXT\n  FROM GV$SQL Q\n  JOIN OBJ\n    ON OBJ.OBJECT_ID = Q.PROGRAM_ID\n     , PRM\n WHERE Q.LAST_ACTIVE_TIME >= TRUNC(SYSDATE) - PRM.P_DAYS + 1\n"
               " ORDER BY Q.ELAPSED_TIME DESC\n FETCH FIRST 50 ROWS ONLY") % (1, obj_cte, step_cte)
    S['L6'] = ("WITH %s\nSELECT W.INST_ID\n     , W.SID AS WAIT_SID\n     , W.EVENT AS WAIT_EVENT\n     , W.SECONDS_IN_WAIT\n     , B.SID AS BLOCK_SID\n     , B.SERIAL# AS BLOCK_SERIAL\n"
               "     , B.USERNAME AS BLOCK_USER\n     , B.MODULE AS BLOCK_MODULE\n     , B.ACTION AS BLOCK_ACTION\n     , B.STATUS AS BLOCK_STATUS\n     , B.SQL_ID AS BLOCK_SQL_ID\n     , B.PREV_SQL_ID AS BLOCK_PREV_SQL_ID\n"
               "     , (SELECT O.OWNER || '.' || O.OBJECT_NAME FROM ALL_OBJECTS O WHERE O.OBJECT_ID = W.ROW_WAIT_OBJ#) AS LOCK_OBJECT\n  FROM GV$SESSION W\n  JOIN GV$SESSION B\n"
               "    ON B.INST_ID = W.BLOCKING_INSTANCE\n   AND B.SID     = W.BLOCKING_SESSION\n WHERE W.BLOCKING_SESSION IS NOT NULL\n   AND (W.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n        OR %s)") % (obj_cte, job_like.replace('S.ACTION', 'W.ACTION').replace('\n    OR', '\n        OR'))
    S['L7'] = "SELECT INST_ID\n     , INSTANCE_NAME\n     , HOST_NAME\n  FROM GV$INSTANCE\n ORDER BY INST_ID"
    # 2026-11-26 R226(개선안 20261125150348_SELF): ASH 는 시작 ~ SYSTIMESTAMP 범위를 WHERE 첫 조건으로 좁히고, 생성 시각 기준 리터럴 하한(LAST_RUN 의 START 검색 범위와 같은 전날 0시)을 같이 둠.
    #   START 로그가 없을 때 기본 조회 범위 180분 → 30분. SQL_LINE 은 ASH 에 나온 SQL_ID 와 시작 뒤 실행된 문장만 읽음
    ash_floor = (datetime.datetime.now() - datetime.timedelta(days=1)).strftime('%Y-%m-%d 00:00:00')
    S['L8'] = ("WITH PRM AS (SELECT 30 AS P_FROM_MIN FROM DUAL)   /* START 로그가 없을 때 조회 시작(분 전). 이 줄의 값만 바꿔 실행 */\n, %s\n, %s\n"
               ", LAST_RUN AS (\nSELECT /*+ MATERIALIZE */ CAST(NVL(MAX(L.EVENT_DATE), MAX(SYSDATE - PRM.P_FROM_MIN / 1440)) AS TIMESTAMP) AS FROM_TS\n  FROM PRM\n  LEFT JOIN SCM_SYS_LOG_BATCH L\n"
               "    ON %s\n   AND L.LOG_TYPE     = 'START'\n   AND L.EVENT_DATE  >= TRUNC(SYSDATE) - 1\n)\n"
               ", ASH AS (\nSELECT /*+ MATERIALIZE */ A.INST_ID\n     , A.SQL_ID\n     , NVL(A.EVENT, 'ON CPU') AS EVENT\n     , COUNT(*) AS SAMPLE_CNT\n     , MIN(A.SAMPLE_TIME) AS FIRST_SAMPLE\n     , MAX(A.SAMPLE_TIME) AS LAST_SAMPLE\n"
               "  FROM GV$ACTIVE_SESSION_HISTORY A\n WHERE A.SAMPLE_TIME BETWEEN (SELECT LAST_RUN.FROM_TS FROM LAST_RUN) AND SYSTIMESTAMP\n"
               "   AND A.SAMPLE_TIME >= TIMESTAMP '" + ash_floor + "'   /* 생성 시각 기준 하한(전날 0시). 다른 날 실행하면 이 값도 바꿈 */\n"
               "   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n"
               " GROUP BY A.INST_ID\n        , A.SQL_ID\n        , NVL(A.EVENT, 'ON CPU')\n)\n"
               ", SQL_LINE AS (\nSELECT /*+ MATERIALIZE */ Q.INST_ID\n     , Q.SQL_ID\n     , MAX(OBJ.OBJECT_NAME) AS SRC_OBJECT\n     , MAX(Q.PROGRAM_LINE#) AS SRC_LINE\n     , MAX(SUBSTR(Q.SQL_TEXT, 1, 150)) AS SQL_TEXT\n"
               "  FROM GV$SQL Q\n  JOIN OBJ\n    ON OBJ.OBJECT_ID = Q.PROGRAM_ID\n WHERE Q.SQL_ID IN (SELECT ASH.SQL_ID FROM ASH)\n   AND Q.LAST_ACTIVE_TIME >= CAST((SELECT LAST_RUN.FROM_TS FROM LAST_RUN) AS DATE)\n"
               " GROUP BY Q.INST_ID\n        , Q.SQL_ID\n)\n"
               "SELECT SL.SRC_OBJECT\n     , ST.STEP_NAME\n     , SL.SRC_LINE\n     , A.SQL_ID\n     , A.EVENT\n     , A.SAMPLE_CNT\n     , A.FIRST_SAMPLE\n     , A.LAST_SAMPLE\n     , SL.SQL_TEXT\n"
               "  FROM ASH A\n  LEFT JOIN SQL_LINE SL\n    ON SL.INST_ID = A.INST_ID\n   AND SL.SQL_ID  = A.SQL_ID\n  LEFT JOIN STEP ST\n    ON ST.NAME = SL.SRC_OBJECT\n   AND SL.SRC_LINE BETWEEN ST.FROM_LINE AND ST.TO_LINE\n"
               " ORDER BY A.SAMPLE_CNT DESC") % (obj_cte, step_cte, prog_pred('L'))
    return S, progs


def gen_batch(unit):
    unit = unit.strip().upper()
    parts_ = [p for p in unit.split('_') if p]
    if not parts_ or any(p not in BATCH_MODS for p in parts_):
        raise InputError('단위 %s: 모듈은 %s 만 씀' % (unit, ', '.join(BATCH_MODS)))
    inp = read_inputs('perfbatch', unit)
    names = [x for x in re.split(r'[\s,]+', str(inp.get('targets') or '')) if x]
    if not names:
        raise InputError('대상 프로시저 또는 JOB 이름이 비어 있음')
    try:
        days = max(1, min(60, int(str(inp.get('days') or '14').strip())))
    except ValueError:
        raise InputError('조회 일수는 숫자: %s' % inp.get('days'))
    t, c = connect()
    c.execute("SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); at = c.fetchone()[0]
    objs, jobs, miss, side, divs = resolve_batch(c, names)
    vers = src_versions(c, [(n, o['src']) for n, o in objs.items()]) if objs else []
    tags = src_tags(c, [(n, o['src']) for n, o in objs.items()]) if objs else []
    t.close()
    if not objs:
        raise InputError('ZIOUI1 에 없는 이름: %s' % ', '.join(miss or names))
    S, progs = batch_statements(objs, jobs, days, side, divs, vers, tags)
    tag = re.sub(r'[^A-Z0-9_]', '_', names[0].upper())[:60] + ('_외%d' % (len(names) - 1) if len(names) > 1 else '')
    base = 'BATCH_속도점검_%s_%s' % (tag, datetime.datetime.now().strftime('%Y%m%d_%H%M'))
    head = [LINE, '-- BATCHJOB 속도 점검 쿼리 · Oracle(클라우드) · 조회만 수행',
            '-- 실행 : DBeaver 에서 쿼리 하나씩(커서를 쿼리 안에 두고 Ctrl+Enter). 결과를 회신. 한 번에 실행은 %s_일괄.sql(SQL*Plus, SQL Developer F5)' % base,
            '-- 입력 : %s · 조회 일수 %d' % (', '.join(names), days),
            '-- 원문 기준 : 사내 ZIOUI1 %s 조회' % at]
    for n, o in objs.items():
        head.append('--   %s : %s · %s · LAST_DDL_TIME %s · %d줄 · 단계 주석 %d개' % (n, '/'.join(o['types']), '/'.join(o['status']), o['ddl'], o['lines'], o['steps']))
    head += ['-- 로그 PROGRAM_NAME(SCM_SYS_LOG_BATCH) : %s' % ', '.join(progs + ['%s.(프로시저 이름)' % n for n, o in objs.items() if 'PACKAGE' in o['types']]),
             '-- JOB : %s' % (', '.join(jobs) if jobs else '없음(JOB 에서 부르지 않음. [L3] 결과 0행)')]
    if side:
        head.append('-- 같은 JOB 의 다른 단계(실행 로그 [L1] 에 같이 표시) : %s' % ', '.join(side))
    if miss:
        head.append('-- ZIOUI1 에 없는 이름(쿼리에서 뺌) : %s' % ', '.join(miss))
    head += ['-- [L4] ~ [L8] 은 V$ 조회 권한 필요. [L8] 은 Diagnostics Pack(ASH) 사용 조건. ORA-00942 가 나면 DBA 에 실행 요청',
             '-- 단계 이름(STEP_NAME) = 프로시저 안 /* 1-1 … */ 형식 주석. 주석이 없는 프로시저는 빈 값이고 SRC_LINE 으로 봄',
             '-- SCM_SYS_LOG_BATCH 는 인덱스가 없음(ZIOUI1 195,627행 기준). [L1] [L2] 는 전체 읽기', LINE, '', '']
    parts = [block('L0', '현재 스키마 고정(파일 첫 쿼리)', SCHEMA_NOTES, S['L0'])]
    if 'L0-1' in S:
        parts.append(block('L0-1', '클라우드 원문 판 대조(사내 ZIOUI1 원문과 같은지)', VERSION_NOTES, S['L0-1']))
    if 'L0-2' in S:
        parts.append(block('L0-2', '회차별 적용 대조(변경 표시별 사내, 클라우드 줄 수)', TAG_NOTES, S['L0-2']))
    parts += [block('L1', '최근 실행 로그' + (' · 같은 JOB 에서 앞뒤로 도는 프로그램 포함' if side else ''), ['확인 : 마지막 START 뒤에 END 나 ERROR 가 있는지. ERROR 면 LOG_MESSAGE, DESCRIPTION(오류 줄)'], S['L1']),
             block('L2', '실행 회차별 소요 시간', ['확인 : 회차마다 시작, 종료, 소요 분. END_TYPE 이 비어 있으면 실행 중이거나 세션이 끊긴 회차'], S['L2']),
             block('L2-0', '대상별 소요 순위(여러 대상일 때 진행 순서)', ['확인 : PRIORITY 1 부터 진행. 순위 = 끝난 회차 평균 소요(AVG_MIN) 큰 순서, 같으면 최대 소요(MAX_MIN) 큰 순서. SRC LOG = 배치 로그 프로그램, JOB = 스케줄러 JOB',
                                                         'DONE_RUNS 가 RUNS 보다 작으면 END 없는 회차(실행 중이거나 끊김)가 있음. ERR_RUNS = 오류로 끝난 회차'], S['L2-0'])]
    if 'L2-1' in S:
        parts.append(block('L2-1', '계획 진행 상태(SCM_MST_PLAN_DETAIL, 최근 10회)', ['확인 : PLAN_STATUS 0 = 진행 중, 1 = 정상 종료, -1 = 오류. 0 인데 [L4] 에 세션이 없으면 비정상 종료', '조건값(MODELING_ID, DIVISION_ID, PLAN_TYPE) = 사내 원문, JOB 인자에서 읽은 값'], S['L2-1']))
    parts += [
             block('L3', 'JOB 상태, 실행 중 JOB', ['확인 : RUNNING_SID 값이 있으면 실행 중. LAST_RUN_DURATION 으로 이전 회차 소요'], S['L3']),
             block('L3-1', 'JOB 실행 이력', ['확인 : 회차별 RUN_DURATION, STATUS, 오류'], S['L3-1']),
             block('L4', '지금 실행 중인 세션과 현재 단계(V$ 권한 필요)', ['확인 : STEP_NAME, SRC_LINE = 지금 실행 중인 위치. EVENT, BLOCKING_SESSION = 대기 원인. BLOCKING_SESSION 값이 있으면 [L6]'], S['L4']),
             block('L5', 'SQL 별 소요 시간(V$ 권한 필요)', ['확인 : 누적 소요 큰 순서. ELAPSED_SEC 는 공유 풀 누적값이라 앞 회차가 더해져 있음(EXECUTIONS, SEC_PER_EXEC 로 구분)'], S['L5']),
             block('L6', '잠금 대기(V$ 권한 필요)', ['확인 : 대상 세션을 막는 세션의 MODULE, ACTION, SQL'], S['L6']),
             block('L7', '인스턴스 수', ['확인 : 2 이상이면 GV$ 조회가 인스턴스마다 나뉘어 실행됨'], S['L7']),
             block('L8', '이번 회차 단계별 소요와 대기(ASH, V$ 권한 + Diagnostics Pack)', ['확인 : 단계(STEP_NAME)별 표본 수. 1표본 = 약 1초. EVENT 가 ON CPU 외 값이면 그 대기가 원인', '조회 범위 = 마지막 START 부터. START 가 없으면 P_FROM_MIN 분 전부터'], S['L8'])]
    stmts = [dict(key=k, sql=v, plsql=False) for k, v in S.items()]
    write_out(out_dir('perfbatch', unit), base, '\n'.join(head), parts, stmts, dict(kind='batch', unit=unit, targets=names, objects=list(objs), jobs=jobs, programs=progs, missing=miss, side=side, versions=vers))
    print('대상 객체 :', ', '.join(objs), '· JOB :', ', '.join(jobs) or '없음', '· PROGRAM_NAME :', ', '.join(progs))
    return 0


# ======================================================================== UI
def split_args(s):
    """{call P( 'a', 'b''c', NULL, 1)} 의 인자 목록(문자 그대로)"""
    out, cur, inq, i = [], '', False, 0
    while i < len(s):
        ch = s[i]
        if inq:
            cur += ch
            if ch == "'":
                if i + 1 < len(s) and s[i + 1] == "'":
                    cur += "'"; i += 1
                else:
                    inq = False
        elif ch == "'":
            inq = True; cur += ch
        elif ch == ',':
            out.append(cur.strip()); cur = ''
        else:
            cur += ch
        i += 1
    if cur.strip() or out:
        out.append(cur.strip())
    return out


def safe_lit(v):
    """로그 값 → PL/SQL 리터럴. & ? : 는 CHR() 로(DBeaver 변수 입력 창 방지)"""
    if v.upper() == 'NULL' or v == '':
        return 'NULL'
    if v.startswith("'"):
        body = v[1:-1]
        for ch, n in (('&', 38), ('?', 63), (':', 58)):
            body = body.replace(ch, "' || CHR(%d) || '" % n)
        return "'" + body + "'"
    return v if re.match(r'^-?\d+(\.\d+)?$', v) else 'NULL'


# 2026-12-03 VMO 20261201165947_SELF: 12-01 16:48 gen_ui('DMF0045') 가 첫 [OUT] 전 580초 무출력. 12-03 12:38 단계별 실측 = 전체 39.9초 중
#   로그 표본 조회(SCM_COM_SQL_LOG 최근 50만 행, 인덱스 LOG_SEQ 뿐, SQL_TEXT LOB 앞 200자 비교) 37.1초, 나머지 DB 호출 합 1.3초. 580초 재현 안 됨(원인 미확인)
#   → 단계마다 진행 줄 출력 · 표본 조회를 최근 행부터 LOG_SEQ_STEP 행씩 나눠 읽고 재실행 후보 표본이 다 모이면 멈춤(고르는 표본 = 종전과 같은 후보별 최신 호출)
LOG_SEQ_STEP = 50000
_T0 = [None]


def progress(msg):
    import time
    if _T0[0] is None:
        _T0[0] = time.time()
    print('[진행] %s · %.1f초' % (msg, time.time() - _T0[0]), flush=True)


def log_samples(c, sid, pk, log_rows, want):
    """재실행 후보(want)별 최신 화면 호출 1건. LOG_SEQ 큰 쪽부터 LOG_SEQ_STEP 행씩, 최근 log_rows 행까지. 반환 (표본, MAX(LOG_SEQ))"""
    c.execute("SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG"); mx = c.fetchone()[0] or 0
    sample, hi, low = {}, mx, mx - log_rows
    if not want:
        progress('재실행 후보 없음. 로그 표본 조회 생략')
        return sample, mx
    while hi > low:
        lo = max(hi - LOG_SEQ_STEP, low)
        c.execute("SELECT L.LOG_SEQ, DBMS_LOB.SUBSTR(L.SQL_TEXT, 4000, 1), L.ELAPSED_MS FROM SCM_COM_SQL_LOG L WHERE L.LOG_SEQ > :f AND L.LOG_SEQ <= :t AND L.SQL_ID = 'com.lgcns.nscm.callProc' "
                  "AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE :k ORDER BY L.LOG_SEQ DESC", f=lo, t=hi, k='%PKG_' + sid + '%')
        for seq, txt, ms in c.fetchall():
            m = re.search(r'call\s+((PKG_\w+)\.(\w+))\s*\((.*)\)\s*\}?\s*$', txt or '', re.S | re.I)
            if m and m.group(2).upper() in pk and m.group(1).upper() not in sample:
                sample[m.group(1).upper()] = dict(seq=seq, ms=ms, args=split_args(m.group(4)), text=txt)
        got = len(want & set(sample))
        progress('로그 표본 LOG_SEQ %d ~ %d 읽음(%d/%d 행) · 후보 표본 %d/%d' % (lo + 1, hi, mx - lo, log_rows, got, len(want)))
        hi = lo
        if got == len(want):
            break
    return sample, mx


def ui_info(c, sid, log_rows):
    c.execute("SELECT object_name, object_type, status, TO_CHAR(last_ddl_time, 'YYYY-MM-DD HH24:MI:SS') FROM all_objects WHERE owner = :o AND object_type IN ('PACKAGE', 'PACKAGE BODY') "
              "AND (object_name = :p OR object_name LIKE :l) ORDER BY object_name, object_type", o=OWNER, p='PKG_' + sid, l='PKG_' + sid + '\\_%')
    pk = collections.OrderedDict()
    for n, ty, st, ddl in c.fetchall():
        pk.setdefault(n, []).append((ty, st, ddl))
    if not pk:
        raise InputError('ZIOUI1 에 PKG_%s 패키지 없음' % sid)
    progress('패키지 %s 확인' % ', '.join(pk))
    # 조회 프로시저 = 표본에 있는 것 + OUT REF CURSOR 가 있고 이름에 GET, SEARCH, SELECT 가 든 것
    c.execute("SELECT package_name, object_name, NVL(overload, '0'), position, argument_name, in_out, data_type FROM all_arguments WHERE owner = :o AND package_name IN (%s) "
              "AND data_level = 0 ORDER BY package_name, object_name, overload, position" % inlist(pk), o=OWNER)
    args = collections.OrderedDict()
    for pn, on, ov, pos, an, io_, dt in c.fetchall():
        args.setdefault((pn + '.' + on, ov), []).append(dict(pos=pos, name=an, io=io_, type=dt))
    # 2026-11-25 14:08 사고 : 로그 표본에 있던 저장 프로시저(P_DMF0045_SAVE_SHIPMENT_REQUEST, P_SCP0007_SAVE_BOD)를 재실행 대상에 넣음
    #   → 재실행 대상 = 이름에 GET, SEARCH, SELECT 가 있고 저장 낱말이 없으며, 본문에 COMMIT 과 GT_ 외 테이블 쓰기가 없는 프로시저만
    body = {}
    for pn in pk:
        c.execute("SELECT text FROM all_source WHERE owner = :o AND name = :n AND type = 'PACKAGE BODY' ORDER BY line", o=OWNER, n=pn)
        body[pn] = ''.join(r[0] for r in c.fetchall())
    def proc_body(full):
        pn, nm = full.split('.')
        s = body.get(pn, '')
        m = re.search(r'(?im)^\s*PROCEDURE\s+%s\b' % re.escape(nm), s)
        if not m:
            return ''
        n = re.search(r'(?im)^\s*(PROCEDURE|FUNCTION)\s+\w+', s[m.end():])
        return s[m.start():m.end() + (n.start() if n else len(s))]
    procs, skipped = [], []
    for (full, ov), al in args.items():
        al = [a for a in al if a['pos'] and a['pos'] > 0]
        has_cur = any(a['type'] == 'REF CURSOR' and 'OUT' in a['io'] for a in al)
        nm = full.split('.')[1]
        if not has_cur or not re.search(r'GET|SEARCH|SELECT|_SEL', nm):
            continue
        if re.search(WRITE_NAME, nm):
            skipped.append((full, '이름에 저장 낱말')); continue
        b = re.sub(r'--[^\n]*|/\*.*?\*/', ' ', proc_body(full), flags=re.S)
        if re.search(r'\bCOMMIT\b', b, re.I):
            skipped.append((full, '본문에 COMMIT')); continue
        w = [x for x in re.findall(r'\b(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM|MERGE\s+INTO)\s+(?:SCM_MGR\.)?(\w+)', b, re.I) if not x.upper().startswith('GT_')]
        procs.append(dict(full=full, ov=ov, args=al, sample=None, writes=sorted({x.upper() for x in w})))
    progress('재실행 후보 %d개, 제외 %d개' % (len({p['full'] for p in procs}), len(skipped)))
    # 최근 화면 호출 표본(ZIOUI1 SCM_COM_SQL_LOG 마지막 log_rows 행). 재실행 후보 표본이 다 모이면 그 앞 행은 읽지 않음
    sample, mx = log_samples(c, sid, pk, log_rows, {p['full'] for p in procs})
    for p in procs:
        p['sample'] = sample.get(p['full'])
    procs.sort(key=lambda p: (p['sample'] is None, -(p['sample'] or {}).get('ms', 0) if p['sample'] else 0, p['full']))
    # 참조 테이블(패키지 본문 의존 관계)
    c.execute("SELECT DISTINCT d.referenced_name, NVL(t.temporary, 'N') FROM all_dependencies d JOIN all_tables t ON t.owner = d.referenced_owner AND t.table_name = d.referenced_name "
              "WHERE d.owner = :o AND d.name IN (%s) AND d.type = 'PACKAGE BODY' AND d.referenced_type = 'TABLE' ORDER BY 1" % inlist(pk), o=OWNER)
    tabs = c.fetchall()
    c.execute("SELECT DISTINCT d.referenced_name FROM all_dependencies d WHERE d.owner = :o AND d.name IN (%s) AND d.type = 'PACKAGE BODY' AND d.referenced_type = 'SYNONYM' ORDER BY 1" % inlist(pk), o=OWNER)
    syns = [r[0] for r in c.fetchall()]
    if syns:
        c.execute("SELECT DISTINCT s.table_name, NVL(t.temporary, 'N') FROM all_synonyms s JOIN all_tables t ON t.owner = s.table_owner AND t.table_name = s.table_name WHERE s.synonym_name IN (%s) AND s.owner IN (:o, 'PUBLIC')" % inlist(syns[:900]), o=OWNER)
        tabs = sorted(set(tabs) | set(c.fetchall()))
    return pk, procs[:10], tabs, skipped, mx


def call_block(p, key):
    """조회 1회 실행 블록 : 소요(프로시저, FETCH), 커서별 행 수. 프로시저 오류는 '[키] 오류 SQLERRM' 출력 뒤 끝남(다음 블록 진행)"""
    decl, call, after = [], [], []
    vals = (p['sample'] or {}).get('args') or []
    for i, a in enumerate(p['args']):
        nm = a['name'] or 'P%d' % a['pos']
        if 'OUT' in a['io']:
            v = 'V_%d' % a['pos']
            if a['type'] == 'REF CURSOR':
                decl.append('    %-12s SYS_REFCURSOR;' % v)
                after.append(v)
            elif a['type'] in ('NUMBER', 'INTEGER', 'BINARY_INTEGER', 'PLS_INTEGER', 'FLOAT'):
                decl.append('    %-12s NUMBER;' % v)
            elif a['type'] == 'DATE':
                decl.append('    %-12s DATE;' % v)
            else:
                decl.append('    %-12s VARCHAR2(32767);' % v)
            call.append('%s => %s' % (nm, v))
        else:
            raw = vals[i] if i < len(vals) else None
            if raw is None:
                lit = "'ALL'" if a['type'] in ('VARCHAR2', 'CHAR', 'NVARCHAR2') else 'NULL'
                call.append('%s => %s   /* 로그 표본 없음. 조건값 확인 필요 */' % (nm, lit))
            elif a['type'] == 'DATE':
                call.append('%s => NULL   /* DATE 인자. 로그 값 %s */' % (nm, raw.replace('*/', '')))
            else:
                call.append('%s => %s' % (nm, safe_lit(raw)))
    lines = ['DECLARE'] + decl + ['    V_CUR        INTEGER;', '    V_COLS       INTEGER;', '    V_DESC       DBMS_SQL.DESC_TAB2;', '    V_ROWS       NUMBER;',
             '    V_T0         NUMBER;', '    V_T1         NUMBER;', '    V_T2         NUMBER;', 'BEGIN', '    SAVEPOINT SP_RUN;', '    V_T0 := DBMS_UTILITY.GET_TIME;',
             '    %s(' % p['full'], '        ' + '\n      , '.join(call), '    );', '    V_T1 := DBMS_UTILITY.GET_TIME;']
    for v in after:
        lines += ['    BEGIN', '        V_ROWS := 0;', '        V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(%s);' % v, '        DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);',
                  '        WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP', '            V_ROWS := V_ROWS + 1;', '        END LOOP;', '        DBMS_SQL.CLOSE_CURSOR(V_CUR);',
                  "        DBMS_OUTPUT.PUT_LINE('%s ROWS = ' || V_ROWS || ' , COLS = ' || V_COLS);" % v,
                  '    EXCEPTION', "        WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('%s 열리지 않음 : ' || SQLERRM);" % v, '    END;']
    lines += ['    V_T2 := DBMS_UTILITY.GET_TIME;', "    DBMS_OUTPUT.PUT_LINE('PROC_SEC  = ' || TO_CHAR((V_T1 - V_T0) / 100, 'FM9999990.00'));",
              "    DBMS_OUTPUT.PUT_LINE('FETCH_SEC = ' || TO_CHAR((V_T2 - V_T1) / 100, 'FM9999990.00'));",
              "    DBMS_OUTPUT.PUT_LINE('TOTAL_SEC = ' || TO_CHAR((V_T2 - V_T0) / 100, 'FM9999990.00'));",
              'EXCEPTION', '    WHEN OTHERS THEN', "        DBMS_OUTPUT.PUT_LINE('[%s] 오류 ' || SQLERRM);" % key, '        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);', '        ROLLBACK TO SP_RUN;   /* 오류를 잡으면 이 블록이 넣은 행이 남으므로 되돌림 */', 'END;']
    return '\n'.join(lines)


def gen_ui(sid):
    sid = sid.strip().upper()
    if not re.match(r'^[A-Z]{2,4}\d{4}[A-Z]?$', sid):
        raise InputError('화면 ID 형식 아님: %s' % sid)
    log_rows = 500000
    progress('%s ZIOUI1 접속' % sid)
    t, c = connect()
    c.execute("SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); at = c.fetchone()[0]
    pk, procs, tabs, skipped, mx = ui_info(c, sid, log_rows)
    progress('참조 테이블 %d개 확인' % len(tabs))
    vers = src_versions(c, [(n, ty) for n, v in pk.items() for ty, _st, _d in v])
    tags = src_tags(c, [(n, ty) for n, v in pk.items() for ty, _st, _d in v])
    t.close()
    progress('원문 판 확인. 쿼리 파일 쓰기')
    pkl = inlist(pk)
    like = "DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%%PKG\\_%s%%' ESCAPE '\\'" % sid
    rng = ("PRM AS (SELECT 7 AS P_DAYS, 500000 AS P_LOG_ROWS FROM DUAL)   /* 조회 일수, 최근 로그 행 수 범위. 이 줄의 값만 바꿔 실행 */\n"
           ", RNG AS (SELECT MAX(X.LOG_SEQ) - MAX(PRM.P_LOG_ROWS) AS FROM_SEQ FROM SCM_COM_SQL_LOG X, PRM)")
    S = collections.OrderedDict()
    S['U0-0'] = SCHEMA_SQL
    S['U0-1'] = version_sql(vers)
    if tags:
        S['U0-2'] = tag_sql(tags)
    S['U0'] = ("WITH %s\nSELECT MIN(L.LOG_SEQ) AS FROM_SEQ\n     , MAX(L.LOG_SEQ) AS TO_SEQ\n     , MIN(L.EXECUTE_TIME) AS FROM_TIME\n     , MAX(L.EXECUTE_TIME) AS TO_TIME\n"
               "  FROM SCM_COM_SQL_LOG L\n     , RNG\n WHERE L.LOG_SEQ > RNG.FROM_SEQ") % rng
    S['U1'] = ("WITH %s\nSELECT REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1), 'PKG_[A-Z0-9_]+\\.[A-Z0-9_]+', 1, 1, 'i') AS PROC_NAME\n     , COUNT(*) AS CALL_CNT\n"
               "     , ROUND(AVG(L.ELAPSED_MS)) AS AVG_MS\n     , ROUND(PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY L.ELAPSED_MS)) AS P90_MS\n     , MAX(L.ELAPSED_MS) AS MAX_MS\n"
               "     , SUM(CASE WHEN L.EXCEPTION IS NOT NULL THEN 1 ELSE 0 END) AS ERR_CNT\n     , MAX(L.EXECUTE_TIME) AS LAST_TIME\n"
               "  FROM SCM_COM_SQL_LOG L\n     , RNG\n     , PRM\n WHERE L.LOG_SEQ > RNG.FROM_SEQ\n   AND L.SQL_ID = 'com.lgcns.nscm.callProc'\n   AND L.EXECUTE_TIME >= SYSTIMESTAMP - NUMTODSINTERVAL(PRM.P_DAYS, 'DAY')\n"
               "   AND %s\n GROUP BY REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1), 'PKG_[A-Z0-9_]+\\.[A-Z0-9_]+', 1, 1, 'i')\n ORDER BY MAX_MS DESC") % (rng, like)
    S['U2'] = ("WITH %s\nSELECT L.LOG_SEQ\n     , L.EXECUTE_TIME\n     , L.ELAPSED_MS\n     , L.RESULT_COUNT\n     , L.CREATED_BY\n     , DBMS_LOB.SUBSTR(L.SQL_TEXT, 2000, 1) AS SQL_TEXT\n"
               "     , DBMS_LOB.SUBSTR(L.EXCEPTION, 300, 1) AS EXCEPTION\n  FROM SCM_COM_SQL_LOG L\n     , RNG\n     , PRM\n WHERE L.LOG_SEQ > RNG.FROM_SEQ\n   AND L.SQL_ID = 'com.lgcns.nscm.callProc'\n"
               "   AND L.EXECUTE_TIME >= SYSTIMESTAMP - NUMTODSINTERVAL(PRM.P_DAYS, 'DAY')\n   AND %s\n ORDER BY L.ELAPSED_MS DESC\n FETCH FIRST 30 ROWS ONLY") % (rng, like)
    S['U3'] = ("WITH PRM AS (SELECT 7 AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */\nSELECT L.MNU_BTN_CD\n     , L.SHT_NM\n     , COUNT(*) AS CNT\n"
               "     , ROUND(AVG((CAST(L.TRNM_END_DTM AS DATE) - CAST(L.TRNM_ST_DTM AS DATE)) * 86400), 1) AS AVG_TOTAL_SEC\n"
               "     , ROUND(MAX((CAST(L.TRNM_END_DTM AS DATE) - CAST(L.TRNM_ST_DTM AS DATE)) * 86400), 1) AS MAX_TOTAL_SEC\n"
               "     , ROUND(AVG((CAST(L.DB_TRNM_END_DTM AS DATE) - CAST(L.DB_TRNM_ST_DTM AS DATE)) * 86400), 1) AS AVG_DB_SEC\n"
               "     , ROUND(MAX((CAST(L.DB_TRNM_END_DTM AS DATE) - CAST(L.DB_TRNM_ST_DTM AS DATE)) * 86400), 1) AS MAX_DB_SEC\n"
               "     , SUM(CASE WHEN LENGTH(TRIM(L.EXCT_MSG_CTN)) > 0 THEN 1 ELSE 0 END) AS ERR_CNT\n     , MAX(L.CREATION_DATE) AS LAST_DATE\n"
               "  FROM SCM_COM_SYS_LOG L\n     , PRM\n WHERE L.MNU_ID = '%s'\n   AND L.CREATION_DATE >= SYSDATE - PRM.P_DAYS\n   AND L.LOG_TP_CD IN ('BUTTON', 'EXCELUPLOAD')\n"
               " GROUP BY L.MNU_BTN_CD\n        , L.SHT_NM\n ORDER BY MAX_TOTAL_SEC DESC NULLS LAST") % sid
    runs = []
    if procs:
        S['U4-0'] = 'ALTER SESSION DISABLE COMMIT IN PROCEDURE'
    for i, p in enumerate(procs, 1):
        k = 'U4-%d' % i
        S[k] = call_block(p, k); runs.append((k, p))
    if procs:
        # 2026-11-25 14:03 DMF0045 회신 '3번이 계속 수행 중'(재실행 972초) → 재실행이 끝나지 않을 때 새 창에서 돌리는 실행 중 감시(DMF0045_CLOUD_RUNNING_CHECK 최종본)
        own = "SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = '%s' AND O.OBJECT_NAME IN (%s)" % (OWNER, pkl)
        act = ("SELECT S.SQL_ID, S.SQL_CHILD_NUMBER FROM V$SESSION S, V$SQL Q WHERE S.SQL_ID = Q.SQL_ID AND S.SQL_CHILD_NUMBER = Q.CHILD_NUMBER AND S.STATUS = 'ACTIVE' AND Q.PROGRAM_ID IN (%s)" % own)
        # 2026-11-25 R226: V$SESSION 전체와 V$SQL 을 OR 조건으로 맞붙이면 사내 18.0초 → 실행 중 사용자 세션을 먼저 좁힌 뒤 V$SQL 을 SQL_ID, CHILD_NUMBER 로 붙임(사내 0.1초)
        S['U4-M1'] = ("WITH OBJ AS (SELECT /*+ MATERIALIZE */ O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = '%s' AND O.OBJECT_NAME IN (%s))\n"
                      ", SES AS (SELECT /*+ MATERIALIZE */ S.SID, S.SERIAL#, S.USERNAME, S.MACHINE, S.STATUS, S.SQL_ID, S.SQL_CHILD_NUMBER, S.SQL_EXEC_START, S.LAST_CALL_ET\n"
                      "                 , S.EVENT, S.WAIT_CLASS, S.BLOCKING_SESSION, S.PLSQL_ENTRY_OBJECT_ID\n"
                      "              FROM V$SESSION S WHERE S.STATUS = 'ACTIVE' AND S.TYPE = 'USER' AND S.SQL_ID IS NOT NULL)\n"
                      "SELECT S.SID\n     , S.SERIAL#\n     , S.USERNAME\n     , S.MACHINE\n     , S.SQL_ID\n     , (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = Q.PROGRAM_ID) AS SRC_OBJECT\n"
                      "     , Q.PROGRAM_LINE# AS SRC_LINE\n     , ROUND((SYSDATE - S.SQL_EXEC_START) * 86400) AS STMT_SEC\n     , S.LAST_CALL_ET AS CALL_SEC\n     , S.EVENT\n     , S.WAIT_CLASS\n     , S.BLOCKING_SESSION\n"
                      "     , SUBSTR(Q.SQL_TEXT, 1, 80) AS SQL_TEXT\n  FROM SES S\n  JOIN V$SQL Q\n    ON Q.SQL_ID       = S.SQL_ID\n   AND Q.CHILD_NUMBER = S.SQL_CHILD_NUMBER\n"
                      " WHERE Q.PROGRAM_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n    OR S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n ORDER BY S.LAST_CALL_ET DESC") % (OWNER, pkl)
        S['U4-M2'] = ("SELECT (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = Q.PROGRAM_ID) AS SRC_OBJECT\n     , Q.PROGRAM_LINE# AS SRC_LINE\n     , Q.SQL_ID\n     , Q.EXECUTIONS\n     , Q.USERS_EXECUTING\n"
                      "     , ROUND(Q.ELAPSED_TIME / 1000000, 2) AS ELAPSED_SEC\n     , Q.BUFFER_GETS\n     , Q.ROWS_PROCESSED\n     , TO_CHAR(Q.LAST_ACTIVE_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_ACTIVE\n"
                      "     , SUBSTR(Q.SQL_TEXT, 1, 60) AS SQL_TEXT\n  FROM V$SQL Q\n WHERE Q.PROGRAM_ID IN (%s)\n   AND Q.LAST_ACTIVE_TIME >= SYSDATE - 1 / 24\n ORDER BY Q.LAST_ACTIVE_TIME") % own
        S['U4-M3'] = ("SELECT T.PLAN_TABLE_OUTPUT\n  FROM (SELECT DISTINCT A.SQL_ID, A.SQL_CHILD_NUMBER FROM (%s) A) X\n     , TABLE(DBMS_XPLAN.DISPLAY_CURSOR(X.SQL_ID, X.SQL_CHILD_NUMBER, 'TYPICAL')) T") % act
        S['U4-M4'] = ("SELECT L.SID\n     , L.SQL_ID\n     , L.OPNAME\n     , L.TARGET\n     , L.SOFAR\n     , L.TOTALWORK\n     , ROUND(L.SOFAR / NULLIF(L.TOTALWORK, 0) * 100, 1) AS PCT\n"
                      "     , L.ELAPSED_SECONDS\n     , L.TIME_REMAINING\n  FROM V$SESSION_LONGOPS L\n WHERE L.SOFAR < L.TOTALWORK\n   AND L.SID IN (SELECT S.SID FROM V$SESSION S, V$SQL Q WHERE S.SQL_ID = Q.SQL_ID\n"
                      "                    AND S.SQL_CHILD_NUMBER = Q.CHILD_NUMBER AND S.STATUS = 'ACTIVE' AND Q.PROGRAM_ID IN (%s))\n ORDER BY L.ELAPSED_SECONDS DESC") % own
    gts = [n for n, tmp in tabs if tmp == 'Y']
    if gts:
        S['U5'] = '\nUNION ALL\n'.join("SELECT '%s' AS GT_NAME, COUNT(*) AS CNT FROM %s" % (n, n) for n in gts)
    obj_pb = ("SELECT O.OBJECT_ID FROM ALL_OBJECTS O WHERE O.OWNER = '%s' AND O.OBJECT_NAME IN (%s) AND O.OBJECT_TYPE = 'PACKAGE BODY'" % (OWNER, pkl))
    # 2026-11-26 R226(개선안 20261125150348_SELF): U6, U7 은 V$SQL 을 최근 P_DAYS 일 안에 실행된 문장으로 좁혀 읽음
    S['U6'] = ("WITH PRM AS (SELECT 1 AS P_DAYS FROM DUAL)   /* 이 일수 안에 실행된 문장. 이 줄의 값만 바꿔 실행 */\nSELECT (SELECT O.OBJECT_NAME FROM ALL_OBJECTS O WHERE O.OBJECT_ID = S.PROGRAM_ID) AS SRC_OBJECT\n     , S.PROGRAM_LINE# AS SRC_LINE\n     , S.SQL_ID\n     , S.CHILD_NUMBER\n     , S.EXECUTIONS\n"
               "     , ROUND(S.ELAPSED_TIME / 1000000, 2) AS ELAPSED_SEC\n     , ROUND(S.ELAPSED_TIME / NULLIF(S.EXECUTIONS, 0) / 1000000, 2) AS SEC_PER_EXEC\n     , ROUND(S.CPU_TIME / 1000000, 2) AS CPU_SEC\n"
               "     , S.BUFFER_GETS\n     , S.DISK_READS\n     , S.ROWS_PROCESSED\n     , S.PLAN_HASH_VALUE\n     , S.LAST_ACTIVE_TIME\n     , SUBSTR(S.SQL_TEXT, 1, 100) AS SQL_TEXT\n"
               "  FROM V$SQL S\n     , PRM\n WHERE S.LAST_ACTIVE_TIME >= SYSDATE - PRM.P_DAYS\n   AND S.PROGRAM_ID IN (%s)\n ORDER BY S.ELAPSED_TIME DESC\n FETCH FIRST 20 ROWS ONLY") % obj_pb
    S['U7'] = ("WITH PRM AS (SELECT 1 AS P_DAYS FROM DUAL)   /* 이 일수 안에 실행된 문장. 이 줄의 값만 바꿔 실행 */\nSELECT T.PLAN_TABLE_OUTPUT\n  FROM (SELECT S.SQL_ID\n             , S.CHILD_NUMBER\n          FROM V$SQL S\n             , PRM\n         WHERE S.LAST_ACTIVE_TIME >= SYSDATE - PRM.P_DAYS\n           AND S.PROGRAM_ID IN (%s)\n         ORDER BY S.ELAPSED_TIME DESC\n"
               "         FETCH FIRST 5 ROWS ONLY) X\n     , TABLE(DBMS_XPLAN.DISPLAY_CURSOR(X.SQL_ID, X.CHILD_NUMBER, 'TYPICAL')) T") % obj_pb
    perm = [n for n, tmp in tabs if tmp != 'Y']
    if perm:
        S['U8'] = ("SELECT T.TABLE_NAME\n     , T.NUM_ROWS\n     , T.BLOCKS\n     , T.LAST_ANALYZED\n     , T.STALE_STATS\n  FROM ALL_TAB_STATISTICS T\n WHERE T.OWNER = '%s'\n"
                   "   AND T.OBJECT_TYPE = 'TABLE'\n   AND T.TABLE_NAME IN (%s)\n ORDER BY T.NUM_ROWS DESC NULLS LAST") % (OWNER, inlist(perm))
        S['U8-1'] = ("SELECT C.TABLE_NAME\n     , C.INDEX_NAME\n     , LISTAGG(C.COLUMN_NAME, ', ') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) AS COLUMNS\n     , MAX(I.STATUS) AS STATUS\n"
                     "  FROM ALL_IND_COLUMNS C\n  JOIN ALL_INDEXES I\n    ON I.OWNER      = C.INDEX_OWNER\n   AND I.INDEX_NAME = C.INDEX_NAME\n WHERE C.TABLE_OWNER = '%s'\n   AND C.TABLE_NAME IN (%s)\n"
                     "   AND C.TABLE_NAME IN (SELECT S.TABLE_NAME FROM ALL_TAB_STATISTICS S WHERE S.OWNER = '%s' AND S.NUM_ROWS >= 100000)\n GROUP BY C.TABLE_NAME\n        , C.INDEX_NAME\n ORDER BY C.TABLE_NAME\n        , C.INDEX_NAME") % (OWNER, inlist(perm), OWNER)
    S['U9'] = 'ROLLBACK'
    if procs:
        S['U9-1'] = 'ALTER SESSION ENABLE COMMIT IN PROCEDURE'
    base = 'UI_속도점검_%s_%s' % (sid, datetime.datetime.now().strftime('%Y%m%d_%H%M'))
    head = [LINE, '-- %s UI 속도 점검 쿼리 · Oracle(클라우드)' % sid,
            '-- 실행 : DBeaver 에서 쿼리 하나씩(Ctrl+Enter). [U4-*] 블록은 출력 창(DBMS_OUTPUT)을 켜고 실행. 마지막 [U9] ROLLBACK',
            '-- 한 번에 실행은 %s_일괄.sql(SQL*Plus, SQL Developer F5. 결과 파일 저장, 오류 블록 다음 진행, [U4-M*] 제외)' % base,
            '-- 원문 기준 : 사내 ZIOUI1 %s 조회' % at,
            '-- 순서 : [U0-0] 현재 스키마 고정 → [U0-1] 원문 판 대조(SAME_AS_CORP = N 이면 줄 번호는 클라우드 원문 기준으로 다시 봄) → [U0-2] 변경 표시별 회차 대조 → [U0] ~ [U9-1]']
    if not tags:
        head.append('-- [U0-2] 생략 : 사내 원문에 변경 표시 [E날짜-이름] 없음')
    for n, v in pk.items():
        head.append('--   %s : %s' % (n, ' · '.join('%s %s %s' % x for x in v)))
    head += ['-- 화면 호출 로그 = SCM_COM_SQL_LOG(SQL_ID = com.lgcns.nscm.callProc, SQL_TEXT = 호출 원문, ELAPSED_MS). 인덱스가 LOG_SEQ 뿐이라 최근 P_LOG_ROWS 행으로 범위를 먼저 좁힘',
             '--   [U0] FROM_TIME 이 조회 일수보다 늦으면 P_LOG_ROWS 를 늘림',
             '-- 버튼 로그 = SCM_COM_SYS_LOG(MNU_ID = 화면 ID). TOTAL = 서버 요청 처리 전체, DB = DB 호출 구간. 차이가 크면 DB 밖(서버, 전송) 시간',
             '-- [U4-*] 조회 1회 재실행 = ZIOUI1 최근 호출 로그 값(LOG_SEQ 범위 %d ~ %d). 느린 조건으로 바꾸려면 [U2] SQL_TEXT 값을 같은 순서로 넣음' % (mx - log_rows, mx),
             '-- [U5] 는 [U4-*] 직후 같은 세션에서 실행(임시 테이블 건수). [U6] [U7] 은 V$ 조회 권한 필요(ORA-00942 = DBA 에 SELECT_CATALOG_ROLE 요청)']
    head.append('-- [U4-0] 은 저장 프로시저 안 COMMIT 을 막는 세션 설정(COMMIT 을 만나면 ORA-00034). [U9-1] 에서 되돌림')
    head.append('-- [U4-*] 는 DBeaver 수동 커밋 모드(Manual Commit)에서 실행. 자동 커밋이면 블록이 끝날 때 DBeaver 가 COMMIT 함')
    if procs:
        head.append('-- [U4-*] 가 1분 넘게 끝나지 않으면 그 창은 두고 새 접속 창에서 [U0-0] 실행 뒤 [U4-M1] ~ [U4-M4] 를 1~2분 간격으로 2~3회 실행해 회신(2026-11-25 클라우드 재실행 972초 사례)')
    for full, why in skipped:
        head.append('-- 재실행 제외 : %s (%s)' % (full, why))
    if not procs:
        head.append('-- 조회 프로시저 없음(OUT REF CURSOR 가 있는 GET, SEARCH, SELECT 프로시저를 찾지 못함). [U4] 생략')
    head += [LINE, '', '']
    parts = [block('U0-0', '현재 스키마 고정(파일 첫 쿼리)', SCHEMA_NOTES, S['U0-0']),
             block('U0-1', '클라우드 원문 판 대조(사내 ZIOUI1 원문과 같은지)', VERSION_NOTES, S['U0-1'])]
    if 'U0-2' in S:
        parts.append(block('U0-2', '회차별 적용 대조(변경 표시별 사내, 클라우드 줄 수)', TAG_NOTES, S['U0-2']))
    parts += [block('U0', '로그 범위 확인', ['확인 : FROM_TIME ~ TO_TIME 이 점검할 기간을 덮는지'], S['U0']),
             block('U1', '조회 프로시저별 소요(최근 조회 일수)', ['확인 : MAX_MS, P90_MS 가 큰 프로시저'], S['U1']),
             block('U2', '느린 호출 30건', ['확인 : 느린 호출의 조건값(SQL_TEXT), 사용자, 결과 행 수'], S['U2']),
             block('U3', '버튼별 처리 시간(SCM_COM_SYS_LOG)', ['확인 : TOTAL 과 DB 차이'], S['U3'])]
    if 'U4-0' in S:
        parts.append(block('U4-0', '저장 프로시저 COMMIT 막기(재실행 전 필수)', ['확인 : 오류 없이 끝남. 같은 탭에서 [U4-*] 실행'], S['U4-0']))
    for k, p in runs:
        smp = p['sample']
        note = ['ZIOUI1 로그 LOG_SEQ %s, %s ms 호출 값' % (smp['seq'], smp['ms']) if smp else 'ZIOUI1 로그 표본 없음. 조건값 확인 필요']
        if p['writes']:
            note.append('테이블 쓰기 있음(%s, COMMIT 없음). DBeaver 수동 커밋 모드에서 실행하고 [U9] ROLLBACK' % ', '.join(p['writes'][:4]))
        parts.append(block(k, '조회 1회 재실행 %s' % p['full'], ['확인 : PROC_SEC = 프로시저 시간, FETCH_SEC = 결과 읽기 시간, 커서별 행 수. [%s] 오류 줄이 나오면 실행 실패' % k] + note, S[k], plsql=True))
    if 'U4-M1' in S:
        mn = ['[U4-*] 가 끝나지 않을 때만. 재실행 창은 두고 새 접속 창에서 [U0-0] 실행 뒤 실행. 조회만 함']
        parts += [block('U4-M1', '실행 중 감시 : 지금 도는 세션, 문장 줄 번호(V$ 권한 필요)', mn + ['확인 : SRC_LINE 이 회차마다 바뀌는지, STMT_SEC, EVENT, BLOCKING_SESSION',
                                                                                     '멈추기 : ALTER SYSTEM CANCEL SQL \'<SID>, <SERIAL#>\'; (DBA 권한, 문장만 취소. 취소된 창에서 [U9] ROLLBACK)'], S['U4-M1']),
                  block('U4-M2', '실행 중 감시 : 최근 60분 문장 진행 이력', mn + ['확인 : LAST_ACTIVE 순. 마지막 줄이 지금 단계'], S['U4-M2']),
                  block('U4-M3', '실행 중 감시 : 지금 도는 문장 실행계획', mn, S['U4-M3']),
                  block('U4-M4', '실행 중 감시 : 오래 걸리는 읽기 진행률', mn + ['확인 : PCT, TIME_REMAINING'], S['U4-M4'])]
    if 'U5' in S:
        parts.append(block('U5', '임시 테이블 건수([U4-*] 직후 같은 세션)', ['확인 : 단계별 중간 결과 건수. 큰 단계가 느린 단계 후보'], S['U5']))
    parts += [block('U6', '패키지 안 문장별 누적 소요(V$ 권한 필요)', ['확인 : SRC_LINE = 패키지 본문 줄 번호. SEC_PER_EXEC 가 큰 문장'], S['U6']),
              block('U7', '소요 상위 5문장 실행계획(V$ 권한 필요)', ['확인 : FULL 읽기, 예상 행 수와 실제 차이'], S['U7'])]
    if 'U8' in S:
        parts += [block('U8', '참조 테이블 통계', ['확인 : STALE_STATS = YES, LAST_ANALYZED 오래된 테이블'], S['U8']),
                  block('U8-1', '10만 행 이상 참조 테이블 인덱스', [], S['U8-1'])]
    parts.append(block('U9', '되돌림', ['[U4-*] 에서 사용자 설정 기본행, 임시 테이블 행이 들어갔을 때 되돌림'], S['U9']))
    if 'U9-1' in S:
        parts.append(block('U9-1', 'COMMIT 막기 해제', [], S['U9-1']))
    stmts = [dict(key=k, sql=v, plsql=k.startswith('U4-') and not k.startswith('U4-M') and k != 'U4-0') for k, v in S.items()]
    write_out(out_dir('perfui', sid), base, '\n'.join(head), parts, stmts, dict(kind='ui', unit=sid, packages=list(pk), procs=[p['full'] for p in procs], skipped=skipped, gts=gts, tables=perm, versions=vers))
    print('패키지 :', ', '.join(pk), '· 재실행 프로시저 :', ', '.join(p['full'] for p in procs) or '없음', '· 참조 테이블', len(perm), '· 임시 테이블', len(gts))
    return 0


# ======================================================================== 검증
SKIP_MARK = '-- 미실행 쿼리 : ZIOUI1 실행 확인 건너뜀(사용자 선택 N). 오류, 소요 확인 안 됨'


def skip_verify(d, meta):
    """verify = N: DB 접속 없이 _검증.txt 에 미실행 기록, 생성 파일 머리 주석에 미실행 쿼리 표시"""
    f = os.path.join(d, meta['base'] + '_검증.txt')
    io.open(f, 'w', encoding='utf-8').write('\n'.join(['속도 점검 쿼리 로컬 검증 ' + now(), '결과 : 미실행(사용자 선택 N)']) + '\n')
    for n in (meta.get('file'), meta.get('batch_file')):
        p = os.path.join(d, n) if n else ''
        if not p or not os.path.exists(p):
            continue
        s = io.open(p, encoding='utf-8', newline='').read()
        if SKIP_MARK in s:
            continue
        i = s.find('\n') + 1
        io.open(p, 'w', encoding='utf-8', newline='').write(s[:i] + SKIP_MARK + '\r\n' + s[i:])
    print('[SKIP] 입력 ZIOUI1 실행 확인 = N. DB 에 접속하지 않음(미실행)')
    print('[OUT]', os.path.relpath(f, ROOT).replace(os.sep, '/'))
    print('결과 : 미실행(사용자 선택 N)')
    return 0


def verify(unit, kind):
    chain = 'perfbatch' if kind == 'batch' else 'perfui'
    unit = unit.strip().upper()
    d = out_dir(chain, unit)
    meta = json.load(io.open(os.path.join(d, '_statements.json'), encoding='utf-8'))
    # 2026-12-03 개선안 20261202110608_SELF: 업무 입력 verify = N 이면 DB 접속 없이 미실행 표시(lookup_migrate.py verify 와 같은 틀)
    if str(read_inputs(chain, unit).get('verify') or 'Y').strip().upper() == 'N':
        return skip_verify(d, meta)
    t, c = connect()
    log, fail, slow, plans = [], [], [], []
    def P(*a):
        s = ' '.join(str(x) for x in a); print(s, flush=True); log.append(s)
    c.execute("SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') FROM DUAL"); P('ZIOUI1', c.fetchone())
    c.callproc('DBMS_OUTPUT.ENABLE', [None])
    try:
        for st in meta['statements']:
            t0 = datetime.datetime.now()
            try:
                if st['plsql']:
                    c.execute(st['sql'])
                    out = []; lv = c.var(str); sv = c.var(int)
                    while True:
                        c.callproc('DBMS_OUTPUT.GET_LINE', (lv, sv))
                        if sv.getvalue() != 0: break
                        out.append(lv.getvalue())
                    P('[%s] %.1f초 · %s' % (st['key'], (datetime.datetime.now() - t0).total_seconds(), ' | '.join(o or '' for o in out)[:300]))
                    if any('열리지 않음' in (o or '') for o in out): fail.append('[%s] 커서 열리지 않음 %s' % (st['key'], ' | '.join(o or '' for o in out)[:200]))
                    if any((o or '').startswith('[%s] 오류' % st['key']) for o in out): fail.append('[%s] 블록 오류 %s' % (st['key'], ' | '.join(o or '' for o in out)[:200]))
                elif st['sql'].strip().upper().startswith('ALTER SESSION'):
                    c.execute(st['sql']); P('[%s] %s' % (st['key'], st['sql']))
                elif st['sql'].strip().upper() == 'ROLLBACK':
                    t.rollback(); P('[%s] ROLLBACK' % st['key'])
                else:
                    c.execute(st['sql']); rows = c.fetchall()
                    P('[%s] %.1f초 · %d행%s' % (st['key'], (datetime.datetime.now() - t0).total_seconds(), len(rows), (' · 첫 행 ' + str(rows[0])[:200]) if rows else ''))
                sec = (datetime.datetime.now() - t0).total_seconds()
                if sec > SLOW_SEC and not st['sql'].strip().upper().startswith(('ALTER SESSION', 'ROLLBACK')):
                    slow.append('[%s] %.1f초 > %d초' % (st['key'], sec, SLOW_SEC))
                    P('[SLOW] [%s] %.1f초 > %d초. 범위를 줄인 뒤 제공' % (st['key'], sec, SLOW_SEC))
                    if not st['plsql']:
                        plans.append('===== [%s] %.1f초 실행계획(EXPLAIN PLAN FOR + DBMS_XPLAN.DISPLAY)' % (st['key'], sec))
                        try:
                            sid_ = ('PERF_' + re.sub(r'[^A-Z0-9_]', '_', st['key'].upper()))[:30]
                            c.execute("EXPLAIN PLAN SET STATEMENT_ID = '%s' FOR %s" % (sid_, st['sql']))
                            c.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY(NULL, :stid, 'TYPICAL'))", stid=sid_)
                            plans += [r[0] for r in c.fetchall()]
                        except Exception as e2:
                            plans.append('실행계획 조회 오류 · ' + str(e2).split('\n')[0][:200])
                    else:
                        plans.append('===== [%s] %.1f초 PL/SQL 블록. 실행계획은 [U4-M3] 또는 [U7] 로 확인' % (st['key'], sec))
            except Exception as e:
                msg = str(e).split('\n')[0][:200]
                P('[%s] 오류 %.1f초 · %s' % (st['key'], (datetime.datetime.now() - t0).total_seconds(), msg))
                fail.append('[%s] %s' % (st['key'], msg))
    finally:
        t.rollback(); t.close()
    # 2026-11-26 R226(개선안 20261125150348_SELF_2): 5초 넘는 블록은 PASS 로 두지 않음. 결과 = SLOW, 느린 블록 건수와 실행계획을 _검증.txt 에 남김
    res = 'FAIL' if fail else ('SLOW' if slow else 'PASS')
    f = os.path.join(d, meta['base'] + '_검증.txt')
    io.open(f, 'w', encoding='utf-8').write('\n'.join(['속도 점검 쿼리 로컬 검증 ' + now(), '방식 : 파일의 쿼리를 사내 ZIOUI1 에서 차례로 실행(조회. 재실행 블록 뒤 ROLLBACK). %d초 넘는 블록 = [SLOW] + 실행계획' % SLOW_SEC] + log
                                                       + ['[FAIL] ' + x for x in fail] + ['[SLOW] ' + x for x in slow] + plans
                                                       + ['결과 : %s · 실패 %d건 · 느린 블록(%d초 초과) %d건' % (res, len(fail), SLOW_SEC, len(slow))]) + '\n')
    print('[OUT]', os.path.relpath(f, ROOT).replace(os.sep, '/'))
    print('결과 :', res, '· 느린 블록 %d건' % len(slow))
    return 0 if not fail else 1


# ======================================================================== 회신 정리(R317)
REPLY_EXT = ('.log', '.txt', '.lst', '.html', '.htm')
RAW_MAX = 100000   # 결과 시트 1개에 넣는 줄 수
RE_RUN = re.compile(r'^\s*=====\s+(START|END)\s+([A-Za-z0-9_]+)\s*$')
RE_KEY_END = re.compile(r'^\s*=====\s+END\s+\[([^\]]+)\]\s*$')
RE_KEY = re.compile(r'^\s*(?:=+|--)?\s*\[([A-Z]\d[A-Z0-9-]*)\](?!\s*오류)(.*)$')
RE_OKEND = re.compile(r'rows? selected|행이\s*선택|선택된 (?:레코드|행)[이가]?\s*없|procedure successfully completed|프로시저가 성공적으로|처리가 정상적으로 완료|Session altered|세션이 변경|Rollback complete|롤백이? ?완료', re.I)
RE_ROWS = re.compile(r'^\s*([\d,]+)\s*(?:rows? selected|개?의?\s*행이\s*선택)', re.I)
RE_NOROWS = re.compile(r'^\s*(?:no rows selected|선택된 (?:레코드|행)[이가]?\s*없)', re.I)
RE_ELAPSED = re.compile(r'^\s*(?:Elapsed|경\s*과(?:\s*시간)?)\s*:\s*(\d+):(\d+):(\d+(?:\.\d+)?)', re.I)
RE_ERRHEAD = re.compile(r'^\s*(?:ERROR(?: at line \d+)?\s*:|\d+행에 오류\s*:|오류\s*:|Error report -|오류 보고 -)\s*$', re.I)
RE_ORA = re.compile(r'^\s*(?:SQL (?:Error|오류)\s*:\s*)?(?:ORA|PLS)-\d{5}')
RE_TS = re.compile(r'\b(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)\b')


def read_reply(f):
    """회신 파일 → 글. HTML 이면 표 한 행을 한 줄(열 구분 COLSEP)로 바꿈"""
    b = open(f, 'rb').read()
    if b[:2] in (b'\xff\xfe', b'\xfe\xff'):
        s = b.decode('utf-16', 'replace')
    else:
        try:
            s = b.decode('utf-8-sig')
        except UnicodeDecodeError:
            s = b.decode('cp949', 'replace')
    s = s.replace('\r\n', '\n').replace('\r', '\n')
    if f.lower().endswith(('.html', '.htm')) or s.lstrip()[:1] == '<':
        import html
        s = re.sub(r'(?is)<(style|script|head)\b.*?</\1>', ' ', s)
        s = re.sub(r'(?is)<tr\b.*?</tr>', lambda m: '\n' + re.sub(r'(?i)(?:\s*<t[dh]\b[^>]*>)', ' ', re.sub(r'(?i)</t[dh]>\s*(?=<t[dh]\b)', ' %s ' % COLSEP, re.sub(r'\s+', ' ', m.group(0)))) + '\n', s)
        s = html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'(?i)<(?:br|/p|/div|/h\d|/pre|/table|/body)\b[^>]*>', '\n', s)))
    return s


def parse_reply(text, keys):
    """회신 글 → 실행 회차 목록. START 표지가 없는 파일은 태그 없는 회차 1개. 모르는 키는 unknown"""
    runs, cur, blk = [], None, None
    def new(tag):
        r = dict(tag=tag, end=False, start_dt='', end_dt='', blocks=[], rest=[], unknown=[])
        runs.append(r)
        return r
    for ln in text.split('\n'):
        m = RE_RUN.match(ln)
        if m:
            if m.group(1) == 'START':
                cur, blk = new(m.group(2)), None
            else:
                if cur is None:
                    cur = new(m.group(2))
                ts = RE_TS.findall('\n'.join(cur['rest']))
                cur['end'] = True; cur['end_dt'] = ts[-1] if len(ts) > 1 else ''
                cur, blk = None, None
            continue
        m = RE_KEY_END.match(ln)
        if m:
            if blk and blk['key'] == m.group(1):
                blk['end'] = True
            blk = None
            continue
        m = RE_KEY.match(ln)
        if m and not (blk and blk['key'] == m.group(1)):
            if cur is None:
                cur = new('')
            blk = dict(key=m.group(1), title=m.group(2).strip(), lines=[], end=False)
            cur['blocks'].append(blk)
            if blk['key'] not in keys:
                cur['unknown'].append(blk['key'])
            continue
        if blk is not None:
            blk['lines'].append(ln)
        elif cur is not None:
            cur['rest'].append(ln)
            if not cur['start_dt'] and not cur['blocks'] and RE_TS.search(ln):
                cur['start_dt'] = RE_TS.search(ln).group(1)
    return runs


def judge_block(b, spooled):
    """블록 판정. spooled = 시작 표지가 있는 회차(블록 끝 표지가 없으면 끊김)"""
    L = [x.rstrip() for x in b['lines']]
    ok = any(RE_OKEND.search(x) for x in L)
    err, prev = [], ''
    for x in L:
        if x.lstrip().startswith('SP2-') or x.startswith('[%s] 오류' % b['key']) or re.search(r'^V_\d+ 열리지 않음', x.strip()):
            err.append(x.strip())
        elif RE_ORA.match(x) and (not ok or RE_ERRHEAD.match(prev) or re.match(r'\s*SQL (?:Error|오류)', x)):
            err.append(x.strip())
        if x.strip():
            prev = x
    sec, nrow = None, None
    for x in L:
        m = RE_ELAPSED.match(x)
        if m:
            sec = round((sec or 0) + int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)), 2)
        m = RE_ROWS.match(x)
        if m:
            nrow = int(m.group(1).replace(',', ''))
        elif RE_NOROWS.match(x):
            nrow = 0
    out = {k: (float(v[-1]) if v else None) for k, v in ((k, re.findall(r'(?m)^\s*%s\s*=\s*(\d*\.?\d+)' % k, '\n'.join(L))) for k in ('PROC_SEC', 'FETCH_SEC', 'TOTAL_SEC'))}
    if err:
        st = '오류'
    elif spooled and not b['end']:
        st = '끊김'
    elif ok or out['TOTAL_SEC'] is not None:
        st = '정상'
    else:
        st = '결과 미확인' if any(L) else '내용 없음'
    return dict(status=st, err=err, sec=sec, rows=nrow, cut=spooled and not b['end'], lines=L, **out)


def sent_files(dirp):
    """보낸 쿼리 파일: {태그: (base, [(키, 제목)])}. 파일 머리 '-- [키] 제목' 줄에서 읽음"""
    out = {}
    for n in sorted(os.listdir(dirp)) if os.path.isdir(dirp) else []:
        if n.endswith('.sql') and not n.endswith(('_일괄.sql', '_일괄_이어서.sql')):
            s = io.open(os.path.join(dirp, n), encoding='utf-8-sig', errors='replace').read()
            ks = re.findall(r'(?m)^-- =+\r?\n-- \[([A-Z]\d[A-Z0-9-]*)\] ([^\r\n]*)', s)
            if ks:
                out[tag_of(n[:-4])] = (n[:-4], ks)
    return out


def reply_xlsx(dst, base, keys, runs, files):
    """회차 → Excel. 돌려주는 값 = 확인 줄 목록, 상태별 건수"""
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment
    bad = re.compile(r'[\x00-\x08\x0b\x0c\x0e-\x1f]')
    wb = Workbook(); wb.remove(wb.active)
    def cell(v):
        return bad.sub('', v)[:32000] if isinstance(v, str) else v
    def num(v):
        v = v.strip()
        return float(v) if re.match(r'^-?\d{0,15}\.\d+$', v) else int(v) if re.match(r'^-?(0|[1-9]\d{0,14})$', v) else v
    def sheet(name, head, rows, width):
        ws = wb.create_sheet(name)
        for r in ([head] if head else []) + rows:
            ws.append([cell(v) for v in r])
        for row in ws.iter_rows():
            for x in row:
                if isinstance(x.value, str) and x.value[:1] == '=':
                    x.data_type = 's'
                x.font = Font(name='맑은 고딕', size=9, bold=bool(head) and x.row == 1); x.alignment = Alignment(wrap_text=bool(head), vertical='top')
                if head and x.row == 1:
                    x.fill = PatternFill('solid', fgColor='D9E1F2')
        for i, w in enumerate(width):
            ws.column_dimensions['ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]].width = w
        if head:
            ws.freeze_panes = 'A2'
        return ws
    title = dict(keys); best = {}
    for n, r in enumerate(runs, 1):
        for b in r['blocks']:
            j = judge_block(b, bool(r['tag'] and r['start_mark']))
            # 같은 키가 여러 회차에 있으면 끝까지 저장된 것 중 늦은 회차
            o = (not j['cut'], r['start_dt'], n)
            if b['key'] not in best or o > best[b['key']][0]:
                best[b['key']] = (o, n, r, b, j)
    extra = [k for k in best if k not in title]
    rows, cnt, miss, cut, errs = [], collections.Counter(), [], [], []
    for k, t in list(keys) + [(k, '보낸 파일에 없는 키') for k in extra]:
        if k not in best:
            opt = k.startswith('U4-M')
            st = '선택 실행' if opt else '회신 없음'
            cnt[st] += 1
            if not opt:
                miss.append(k)
            rows.append([len(rows) + 1, k, t, st, None, None, None, None, None, '재실행이 끝나지 않을 때만 실행' if opt else '받은 파일에 [%s] 구간 없음' % k, '', '', ''])
            continue
        _o, n, r, b, j = best[k]
        cnt[j['status']] += 1
        if j['cut']:
            cut.append(k)
        if j['status'] == '오류':
            errs.append(k)
        note = '\n'.join(j['err'][:5]) + ('\n' if j['err'] and j['cut'] else '') + ('블록 끝 표지 없음' if j['cut'] else '')
        slow = j['sec'] if j['sec'] is not None else j['TOTAL_SEC']
        if slow is not None and slow > SLOW_SEC:
            note += ('\n' if note else '') + '%d초 초과' % SLOW_SEC
        rows.append([len(rows) + 1, k, t, j['status'], j['sec'], j['rows'], j['PROC_SEC'], j['FETCH_SEC'], j['TOTAL_SEC'], note, r['start_dt'], r['file'], n])
    unk = [k for k in best if best[k][4]['status'] in ('결과 미확인', '내용 없음')]
    unfin = [f for f in files if f['unfinished']]
    warn = []
    if miss:
        warn.append('회신에 없는 키 %d개 : %s' % (len(miss), ', '.join(miss)))
    if cut:
        warn.append('끝까지 저장되지 않은 블록 %d개 : %s' % (len(cut), ', '.join(cut)))
    if errs:
        warn.append('오류 블록 %d개 : %s' % (len(errs), ', '.join(errs)))
    if unk:
        warn.append('결과를 확인하지 못한 블록 %d개 : %s' % (len(unk), ', '.join(unk)))
    if extra:
        warn.append('보낸 파일에 없는 키 %d개 : %s' % (len(extra), ', '.join(extra)))
    for f in unfin:
        warn.append('끝 표지 없는 파일 : %s(%s)' % (f['name'], f['unfinished']))
    sums = [['보낸 쿼리 파일', base + '.sql'], ['정리 시각', now()], ['보낸 키', len(keys)]] + [[k, v] for k, v in cnt.items()] + [['회신에 없는 키', ', '.join(miss) or '없음'], ['끝 표지 없는 파일', ', '.join(f['name'] for f in unfin) or '없음']] + [['확인', w] for w in warn]
    ws = sheet('요약', None, sums, [24, 110])
    sheet('블록별 결과', ['No', '키', '제목', '상태', '소요(초)', '행 수', 'PROC_SEC', 'FETCH_SEC', 'TOTAL_SEC', '오류, 비고', '실행 시작', '파일', '회차'], rows, [5, 9, 46, 12, 10, 10, 11, 11, 11, 70, 19, 40, 6])
    sheet('회신에 없는 키', ['키', '제목', '상태'], [[k, title.get(k, ''), '회신 없음'] for k in miss] + [[k, title.get(k, ''), '끊김(블록 끝 표지 없음)'] for k in cut] or [['없음', '', '']], [10, 60, 30])
    sheet('회신 파일', ['파일', '회차', '시작', '끝', '블록 수', '끝 표지'], [x for f in files for x in f['rows']], [60, 6, 20, 20, 10, 40])
    for k, _t in list(keys) + [(k, '') for k in extra]:
        if k in best:
            body = []
            for x in best[k][4]['lines']:
                if x.strip() and not (COLSEP in x and not x.replace(COLSEP, '').strip(' -')) and not re.match(r'^\s*-{3,}\s*$', x):
                    body.append([num(c) for c in x.split(COLSEP)] if COLSEP in x else [x])
            if len(body) > RAW_MAX:
                warn.append('[%s] 결과 %d줄 중 %d줄만 시트에 넣음' % (k, len(body), RAW_MAX)); ws.append(['확인', warn[-1]])
            sheet(k, None, body[:RAW_MAX] or [['결과 줄 없음']], [])
    try:
        wb.save(dst)
    except PermissionError:
        dst = dst[:-5] + datetime.datetime.now().strftime('_%H%M%S') + '.xlsx'; wb.save(dst)
    return dst, warn, cnt


def parts_of(f):
    """보낸 쿼리 파일 → (블록 글 목록, 블록 정보). 블록 = block() 이 쓴 '-- ===' 줄과 '-- [키] 제목' 줄로 시작"""
    s = io.open(f, encoding='utf-8-sig').read()
    parts = re.split(r'(?m)^(?=-- =+\n-- \[[A-Z]\d[A-Z0-9-]*\] )', s)[1:]
    stmts = []
    for p in parts:
        key = re.search(r'(?m)^-- \[([^\]]+)\] ', p).group(1)
        body = p.split(LINE + '\n', 2)[-1]
        stmts.append(dict(key=key, sql=body.strip(), plsql=body.rstrip().endswith('\n/')))
    return parts, stmts


def done_keys(runs):
    """회차 목록에서 끝난 블록 키(정상 또는 오류로 끝 표지까지 저장된 것). 끊김, 결과 미확인은 끝나지 않음"""
    out = set()
    for r in runs:
        for b in r['blocks']:
            j = judge_block(b, bool(r['tag'] and r.get('start_mark')))
            if j['status'] in ('정상', '오류') and not j['cut']:
                out.add(b['key'])
    return out


def write_resume(dirp, base, done):
    """R315 이어서 실행 파일 <base>_일괄_이어서.sql. 끝난 블록이 있고 남은 블록이 있을 때만 만듦. 남은 블록이 없거나 끝난 블록이 없으면 옛 파일을 지움.
    건너뛰기 판단 = 회신 결과 파일(DB 에 쓰지 않음). 결과는 같은 _RESULT.log 에 이어 쓰고 reply 는 키마다 끝까지 저장된 늦은 회차를 씀"""
    f = os.path.join(dirp, base + '.sql'); fr = os.path.join(dirp, base + '_일괄_이어서.sql')
    if not os.path.exists(f):
        return None, []
    parts, stmts = parts_of(f)
    left = [x['key'] for x in stmts if x['key'] not in done and not x['key'].startswith('U4-M') and not re.match(GUARD_RE, x['sql'])]
    if not left or not (done & {x['key'] for x in stmts}):
        if os.path.exists(fr):
            os.remove(fr)
        return None, left
    io.open(fr, 'w', encoding='utf-8', newline='\r\n').write(batch_text(base, parts, stmts, skip=done))
    return fr, left


def reply_run(dirp, meta, paths):
    """회신 파일을 보낸 쿼리 파일별로 나눠 Excel 1개씩"""
    fs = []
    for p in paths or [dirp]:
        if os.path.isdir(p):
            fs += [os.path.join(p, n) for n in sorted(os.listdir(p)) if n.lower().endswith(REPLY_EXT) and (paths or '_RESULT' in n) and not n.endswith('_검증.txt')]
        elif os.path.isfile(p):
            fs.append(p)
        else:
            raise InputError('회신 파일 없음: %s' % p)
    fs = list(collections.OrderedDict.fromkeys(os.path.abspath(f) for f in fs))
    if not fs:
        raise InputError('회신 파일 없음: %s (이름에 _RESULT 가 든 %s)' % (dirp, ', '.join(REPLY_EXT)))
    sent = sent_files(dirp); mt = tag_of(meta['base'])
    skeys = [x['key'] for x in meta['statements']]
    sent[mt] = (meta['base'], [(k, dict(sent[mt][1]).get(k, '') if mt in sent else '') for k in skeys])
    groups = collections.OrderedDict(); warn_all = 0; rc = 0
    for f in fs:
        text = read_reply(f); name = os.path.basename(f)
        mf = re.match(r'(.+)_RESULT', name); ft = mf.group(1) if mf and mf.group(1) in sent else mt
        runs = parse_reply(text, [])
        if not runs:
            print('[확인] 회신 구간 없음 :', name); warn_all += 1
            groups.setdefault(ft, ([], []))[1].append(dict(name=name, unfinished='[키] 구간 없음', rows=[[name, 0, '', '', 0, '[키] 구간 없음']]))
            continue
        by = collections.OrderedDict()
        starts = set(re.findall(r'(?m)^\s*=====\s+START\s+([A-Za-z0-9_]+)\s*$', text))
        for r in runs:
            r['file'] = name; r['start_mark'] = r['tag'] in starts
            by.setdefault(r['tag'] or ft, []).append(r)
        for tg, rs in by.items():
            if tg not in sent:
                print('[FAIL] 보낸 쿼리 파일 없음 : %s 의 표지 %s' % (name, tg)); rc = 1; warn_all += 1
                continue
            g = groups.setdefault(tg, ([], []))
            rows = [[name, len(g[0]) + i, r['start_dt'], r['end_dt'], len(r['blocks']), '있음' if r['end'] else '없음'] for i, r in enumerate(rs, 1)]
            # 다시 실행해 이어 쓴 파일은 끊긴 앞 회차도 표시
            no = [str(x[1]) for x in rows if x[5] == '없음']
            g[0].extend(rs)
            g[1].append(dict(name=name, unfinished='회차 %s 끝 표지 없음' % ', '.join(no) if no else '', rows=rows))
    for tg, (runs, files) in groups.items():
        base, keys = sent[tg]
        dst, warn, cnt = reply_xlsx(os.path.join(dirp, base + '_회신정리.xlsx'), base, keys, runs, files)
        print('[OUT]', os.path.relpath(dst, ROOT).replace(os.sep, '/') if os.path.splitdrive(dst)[0].lower() == os.path.splitdrive(ROOT)[0].lower() else dst)
        print('보낸 키 %d개 · %s' % (len(keys), ' · '.join('%s %d' % x for x in cnt.items())))
        for w in warn:
            print('[확인]', w)
        warn_all += len(warn)
        done = done_keys(runs)
        fr, left = write_resume(dirp, base, done)
        if fr:
            print('[OUT]', os.path.relpath(fr, ROOT).replace(os.sep, '/') if os.path.splitdrive(fr)[0].lower() == os.path.splitdrive(ROOT)[0].lower() else fr)
            print('이어서 실행 : 남은 블록 %d개 : %s · 끝난 블록은 건너뜀, 스키마 고정, COMMIT 막기 블록은 다시 실행' % (len(left), ', '.join(left)))
        if not runs:
            rc = 1
    print('결과 :', '확인 필요 %d건' % warn_all if warn_all else '빠짐 없음')
    return rc


def input_replies(kind, unit):
    """개선안 20261202114714_SELF: VMW 업무 입력(quick.json perfbatchreply, perfuireply 의 inputsFile)의 회신 파일 목록. 상대 경로는 저장소 기준"""
    v = read_inputs('perfbatchreply' if kind == 'batch' else 'perfuireply', unit).get('replies') or []
    if isinstance(v, str):
        v = v.splitlines()
    return [x if os.path.isabs(x) else os.path.join(ROOT, x) for x in (str(s).strip() for s in v) if x]


def reply(unit, kind, paths):
    unit = unit.strip().upper()
    if not re.match(r'^[A-Z0-9_]+$', unit):
        raise InputError('단위 형식 아님: %s' % unit)
    d = out_dir('perfbatch' if kind == 'batch' else 'perfui', unit)
    f = os.path.join(d, '_statements.json')
    if not os.path.exists(f):
        raise InputError('보낸 쿼리 기록 없음: %s' % os.path.relpath(f, ROOT))
    if not paths:
        paths = input_replies(kind, unit)
        if paths:
            print('회신 파일 = 업무 입력 %d개' % len(paths))
    return reply_run(d, json.load(io.open(f, encoding='utf-8')), paths)


def selftest():
    """reply 자체 시험. 임시 폴더에 쿼리 파일, 결과 파일을 만들어 확인(DB 접속 없음)"""
    import tempfile, contextlib, shutil
    from openpyxl import load_workbook
    n_fail = 0
    def chk(name, cond, x=''):
        nonlocal n_fail
        print('PASS' if cond else 'FAIL', name, '' if cond else x)
        n_fail += 0 if cond else 1
    # 개선안 20261217065014_SELF(R604): 변경 표시 2종 표본 → 표시별 줄 수, 회차별 대조 쿼리
    src = ['  /* [E20261209-SCP0027NICK] 별칭 */ X := 1;', '  Y := 2;   -- [E20261216-SCP0009WKUPD] 주간 저장', '  -- [E20261209-SCP0027NICK] [E20261209-SCP0027NICK] 같은 줄 2번',
           '  -- [E2026-BAD] 표시 아님', '  /* [E20261216-SCP0009WKUPD] */']
    tg = tags_of_text(src)
    chk('변경 표시 취합: 2종, 줄 수(같은 줄 2번 = 1줄), 형식 아닌 글 제외', dict(tg) == {'[E20261209-SCP0027NICK]': 2, '[E20261216-SCP0009WKUPD]': 2}, dict(tg))
    ts = tag_sql([('PKG_SCP0027', 'PACKAGE BODY', '[E20261209-SCP0027NICK]', 2, '2026-12-09 10:00:00'), ('PKG_SCP0009', 'PACKAGE BODY', '[E20261216-SCP0009WKUPD]', 4, '2026-12-16 11:45:00')])
    chk('회차별 대조 쿼리: 표시 2종, 사내 줄 수, 클라우드 줄 수, LAST_DDL 칸',
        "'[E20261209-SCP0027NICK]' AS TAG" in ts and "'[E20261216-SCP0009WKUPD]' AS TAG" in ts and '4 AS CORP_TAG_LINES' in ts and 'AS CLOUD_TAG_LINES' in ts
        and 'AS LAST_DDL_TIME' in ts and 'AS CORP_LAST_DDL' in ts and "INSTR(S.TEXT, CORP.TAG) > 0" in ts and ts.count('UNION ALL') == 1, ts)
    bs, _p = batch_statements({'PR_X': dict(progs=['PR_X'], types=['PROCEDURE'], src='PROCEDURE')}, [], 7, vers=[('PR_X', 'PROCEDURE', 10, 1)], tags=[('PR_X', 'PROCEDURE', '[E20261217-DS2]', 1, '')])
    bn, _p = batch_statements({'PR_X': dict(progs=['PR_X'], types=['PROCEDURE'], src='PROCEDURE')}, [], 7, vers=[('PR_X', 'PROCEDURE', 10, 1)])
    chk('배치: 표시 있으면 [L0-2] 가 [L0-1] 다음, 없으면 생략', list(bs)[:3] == ['L0', 'L0-1', 'L0-2'] and 'L0-2' not in bn, list(bs)[:4])
    d = tempfile.mkdtemp(prefix='perf_reply_')
    try:
        base = 'UI_속도점검_ZZZ0001_20261201_0900'; tag = tag_of(base)
        S = [('U0-0', SCHEMA_SQL, False), ('U1', 'SELECT 1 FROM DUAL', False), ('U2', 'SELECT 1 FROM NOTAB', False), ('U4-1', 'BEGIN NULL; END;', True), ('U4-M1', 'SELECT 1 FROM DUAL', False), ('U9', 'ROLLBACK', False)]
        stmts = [dict(key=k, sql=s, plsql=p) for k, s, p in S]; parts = [block(k, '제목 ' + k, [], s, plsql=p) for k, s, p in S]
        with contextlib.redirect_stdout(io.StringIO()):
            write_out(d, base, '-- 머리\n', parts, stmts, dict(kind='ui', unit='ZZZ0001'))
        meta = json.load(io.open(os.path.join(d, '_statements.json'), encoding='utf-8'))
        bt = io.open(os.path.join(d, base + '_일괄.sql'), encoding='utf-8').read()
        chk('일괄 파일: 시작, 끝 표지와 블록 끝 표지', 'PROMPT ===== START ' + tag in bt and 'PROMPT ===== END ' + tag in bt and all('PROMPT ===== END [%s]' % k in bt for k in ('U0-0', 'U1', 'U2', 'U4-1', 'U9')) and '[U4-M1]' not in bt)
        el = 'Elapsed: 00:00:0%s\n'
        def b(k, body, end=True):
            return '\n===== [%s] 제목 %s\n%s\n' % (k, k, body) + ('\n===== END [%s]\n' % k if end else '')
        head = '\n===== START %s\n\nSTART_DT\n-------------------\n2026-12-01 09:0%d:00\n\n1 row selected.\n\n'
        tail = '\nEND_DT\n-------------------\n2026-12-01 09:30:00\n\n1 row selected.\n\n===== END ' + tag + '\n'
        u1 = 'A   |~| B\n--- |~| ----\n 12 |~| =x\nORA-00001 값 안의 글\n\n1 row selected.\n\n' + el % '7.50'
        u2 = 'SELECT 1 FROM NOTAB\n              *\nERROR at line 1:\nORA-00942: table or view does not exist\n\n' + el % '0.01'
        u4 = 'V_1 ROWS = 3 , COLS = 2\nPROC_SEC  = 1.20\nFETCH_SEC = 0.30\nTOTAL_SEC = 1.50\n\nPL/SQL procedure successfully completed.\n\n' + el % '1.51'
        full = head % (tag, 1) + b('U0-0', 'Session altered.\n\n' + el % '0.00') + b('U1', u1) + b('U2', u2) + b('U4-1', u4) + b('U9', 'Rollback complete.') + tail
        log = os.path.join(d, tag + '_RESULT.log'); xl = os.path.join(d, base + '_회신정리.xlsx')
        def go(name, text, paths=None, enc='utf-8'):
            for x in os.listdir(d):
                if '_RESULT' in x or x.endswith(('.xlsx', '.html')):
                    os.remove(os.path.join(d, x))
            io.open(name, 'w', encoding=enc, newline='\r\n').write(text)
            o = io.StringIO()
            with contextlib.redirect_stdout(o):
                rc = reply_run(d, meta, paths)
            w = load_workbook(xl) if os.path.exists(xl) else None
            R = {r[1]: r for r in w['블록별 결과'].iter_rows(min_row=2, values_only=True)} if w else {}
            return rc, o.getvalue(), w, R
        rc, o, w, R = go(log, full)
        chk('온전한 회신: 상태', [R[k][3] for k in ('U0-0', 'U1', 'U2', 'U4-1', 'U4-M1', 'U9')] == ['정상', '정상', '오류', '정상', '선택 실행', '정상'], R)
        chk('소요, 행 수, PROC_SEC', R['U1'][4] == 7.5 and R['U1'][5] == 1 and R['U4-1'][6:9] == (1.2, 0.3, 1.5) and '초과' in R['U1'][9], R)
        chk('결과 값 안의 ORA 는 오류로 보지 않음, 열 나눔', w['U1']['A2'].value == 12 and w['U1']['B2'].value == '=x' and w['U1']['B2'].data_type == 's', [[c.value for c in r] for r in w['U1'].iter_rows()])
        chk('빠짐 없음(없는 키 0, 파일 끝 표지 있음)', '회신에 없는 키' not in o and '끝 표지 없는 파일' not in o and rc == 0 and w['회신 파일']['F2'].value == '있음' and w['회신 파일']['D2'].value == '2026-12-01 09:30:00', o)
        rf = os.path.join(d, base + '_일괄_이어서.sql')
        chk('온전한 회신(오류 블록도 끝 표지 있음): 이어서 실행 파일 없음', not os.path.exists(rf) and '이어서 실행' not in o, o)
        rc, o, w, R = go(log, head % (tag, 1) + b('U0-0', 'Session altered.') + b('U1', 'A\n---\n1\n', end=False))
        chk('끊긴 파일: 끝 표지 없는 파일, 끊김, 없는 키', R['U1'][3] == '끊김' and '끝 표지 없는 파일' in o and '회신에 없는 키 3개 : U2, U4-1, U9' in o and [r[0] for r in w['회신에 없는 키'].iter_rows(min_row=2, values_only=True)] == ['U2', 'U4-1', 'U9', 'U1'], o)
        rt =io.open(rf, encoding='utf-8').read() if os.path.exists(rf) else ''
        chk('끊긴 파일: 이어서 실행 파일 = 끝난 블록 건너뜀, 스키마 고정 다시 실행, 같은 결과 파일·표지',
            'PROMPT ===== [U0-0]' in rt and all('PROMPT ===== END [%s]' % k in rt for k in ('U1', 'U2', 'U4-1', 'U9')) and '[U4-M1]' not in rt
            and 'SPOOL %s%s_RESULT.log APPEND' % (SPOOL_DIR, tag) in rt and 'PROMPT ===== START ' + tag in rt and '이어서 실행 : 남은 블록 4개 : U1, U2, U4-1, U9' in o and 'BEGIN NULL; END;\n/' in rt, o + rt[:300])
        rc, o2, w2, R2 = go(log, head % (tag, 1) + b('U0-0', 'Session altered.') + b('U1', u1) + b('U2', 'x', end=False))
        rt2 = io.open(rf, encoding='utf-8').read() if os.path.exists(rf) else ''
        chk('끊긴 파일 2: U1 건너뜀, U2 부터', 'PROMPT ===== [U0-0]' in rt2 and 'PROMPT ===== [U1]' not in rt2 and all('PROMPT ===== [%s]' % k in rt2 for k in ('U2', 'U4-1', 'U9')) and '끝난 블록 1개 건너뜀(U1)' in rt2, o2 + rt2[:600])
        sent = sent_files(d)
        chk('이어서 실행 파일은 보낸 쿼리 파일로 세지 않음', list(sent) == [tag], list(sent))
        rc, o, w, R = go(log, head % (tag, 1) + b('U0-0', 'Session altered.') + b('U1', 'x', end=False) + full.replace('09:01', '09:05'))
        chk('이어 쓴 2회차: 늦은 회차 결과, 앞 회차 끝 표지 없음 표시', R['U1'][3] == '정상' and R['U1'][12] == 2 and '회차 1 끝 표지 없음' in o, o)
        chk('이어 쓴 2회차: 남은 블록 없음 = 이어서 실행 파일 지움', not os.path.exists(rf) and '이어서 실행' not in o, o)
        rc, o, w, R = go(log, full.replace('1 row selected', '1 행이 선택되었습니다').replace('ERROR at line 1:', '1행에 오류:').replace('Elapsed:', '경   과:').replace('PL/SQL procedure successfully completed', 'PL/SQL 처리가 정상적으로 완료되었습니다').replace('Session altered', '세션이 변경되었습니다').replace('Rollback complete', '선택된 레코드가 없습니다'), enc='cp949')
        chk('한글 메시지, cp949', [R[k][3] for k in ('U0-0', 'U1', 'U2', 'U4-1', 'U9')] == ['정상', '정상', '오류', '정상', '정상'] and R['U1'][4] == 7.5 and R['U9'][5] == 0, R)
        hm = '<html><head><style>x</style></head><body>===== START %s<br>\n===== [U1] 제목<br>\n<table><tr><th>\nA</th><th>B</th></tr>\n<tr><td>\n7\n</td><td>&lt;v&gt;</td></tr></table>\n1 row selected.<br>\n===== END [U1]<br>\n===== END %s<br></body></html>' % (tag, tag)
        hf = os.path.join(d, 'reply.html')
        rc, o, w, R = go(hf, hm, paths=[hf])
        chk('HTML 회신: 열 나눔, 글자 되돌림', R['U1'][3] == '정상' and w['U1']['A2'].value == 7 and w['U1']['B2'].value.strip() == '<v>' and '끝 표지 없는 파일' not in o, o)
        tf = os.path.join(d, 'x_RESULT.txt')
        rc, o, w, R = go(tf, '[U1] 느린 호출\n1 row selected.\n[U4-1] 조회\n[U4-1] 오류 ORA-01013\n', paths=[tf])
        chk('손으로 붙인 회신: [키] 구간, 블록 오류 줄', R['U1'][3] == '정상' and R['U4-1'][3] == '오류' and '끝 표지 없는 파일' in o, o)
        rc, o, w, R = go(log, full.replace(tag, 'OTHER_TAG'))
        chk('보낸 쿼리 파일이 없는 표지 = [FAIL], 종료 코드 1', rc == 1 and '보낸 쿼리 파일 없음' in o and w is None, o)
        rc, o, w, R = go(log, '아무 글')
        chk('[키] 구간 없는 파일 표시, 종료 코드 1', rc == 1 and '[키] 구간 없음' in o and R['U1'][3] == '회신 없음', o)
        # 개선안 20261202114714_SELF: 명령 인자 없음 = 업무 입력 replies(이름에 _RESULT 없는 파일, 상대 경로) 사용, 입력 없음 = 폴더 *_RESULT*
        g = globals(); keep = (g['out_dir'], g['read_inputs'], g['ROOT'])
        try:
            inp = {}
            g['out_dir'] = lambda chain, unit: d; g['read_inputs'] = lambda chain, unit: inp.get(chain, {}); g['ROOT'] = d
            def go2(text):
                for x in os.listdir(d):
                    if '_RESULT' in x or x.endswith(('.xlsx', '.html')) or x.startswith('cloud_'):
                        os.remove(os.path.join(d, x))
                io.open(os.path.join(d, 'cloud_reply.txt'), 'w', encoding='utf-8', newline='\r\n').write(text)
                o = io.StringIO()
                with contextlib.redirect_stdout(o):
                    rc = reply('ZZZ0001', 'ui', [])
                w = load_workbook(xl) if os.path.exists(xl) else None
                return rc, o.getvalue(), {r[1]: r for r in w['블록별 결과'].iter_rows(min_row=2, values_only=True)} if w else {}
            inp['perfuireply'] = dict(replies=['cloud_reply.txt'])
            rc, o, R = go2(full)
            chk('업무 입력 회신 파일(이름에 _RESULT 없음, 상대 경로) 읽음', rc == 0 and '회신 파일 = 업무 입력 1개' in o and R.get('U1', [0] * 4)[3] == '정상', o)
            inp['perfuireply'] = dict(replies=[])
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    go2(full); ex = ''
            except InputError as e:
                ex = str(e)
            chk('업무 입력 빈 목록 = 폴더 *_RESULT* 만 찾음(종전과 같음)', '회신 파일 없음' in ex, ex)
            inp['perfbatchreply'] = dict(replies=['cloud_reply.txt']); inp['perfuireply'] = {}
            chk('배치 입력은 UI 회신에 쓰지 않음', input_replies('ui', 'ZZZ0001') == [] and input_replies('batch', 'SSP') == [os.path.join(d, 'cloud_reply.txt')])
        finally:
            g['out_dir'], g['read_inputs'], g['ROOT'] = keep
    finally:
        shutil.rmtree(d, ignore_errors=True)
    print('ALL PASS' if not n_fail else 'FAIL %d건' % n_fail)
    return 1 if n_fail else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    a = sys.argv[1:]
    try:
        if a[:1] == ['--selftest']:
            sys.exit(selftest())
        if len(a) >= 5 and a[0] == 'reply' and a[1] == '--module' and a[3] == '--kind' and a[4] in ('batch', 'ui'):
            sys.exit(reply(a[2], a[4], a[5:]))
        if len(a) >= 3 and a[0] == 'batch' and a[1] == '--module':
            sys.exit(gen_batch(a[2]))
        if len(a) >= 3 and a[0] == 'ui' and a[1] == '--module':
            sys.exit(gen_ui(a[2]))
        if len(a) >= 5 and a[0] == 'verify' and a[1] == '--module' and a[3] == '--kind' and a[4] in ('batch', 'ui'):
            sys.exit(verify(a[2], a[4]))
        print(__doc__); sys.exit(2)
    except InputError as e:
        print('[FAIL] 입력 오류 :', e); sys.exit(3)
