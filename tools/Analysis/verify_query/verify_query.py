# -*- coding: utf-8 -*-
"""검증 쿼리 요청 빠른 회신(2026-11-30 사용자 지시). VM 프롬프트, 메뉴 '검증 쿼리', Claude 세션이 같이 씀
  python -u verify_query.py ask   --id <화면ID> (--text "<요청>" | --text-file f) [--out md] [--user ID]   요청 분류 → 기존 작업분 찾기 → 쿼리 생성 → ZIOUI1 실행 확인 → 회신 글
  python -u verify_query.py make  --id <화면ID> --kind sqlerror|perf|user|data [--user ID] [--days N] [--no-run | --run Y|N]  분류 없이 바로 생성. --no-run(또는 --run N) = 사내 실행 없이 쿼리만, 결과 파일에 '미실행'
  python -u verify_query.py reply --id <화면ID> --file <회신 파일>                                            회신 결과 해석
  python -u verify_query.py find  --id <화면ID> [--text "<낱말>"]                                             기존 작업분 찾기
  python -u verify_query.py index                                                                             색인 다시 만들기
  python -u verify_query.py selftest
  분류 기준 kinds.csv, 오류 번호별 확인 항목 ora_guide.csv. 색인 Doc/verify/_vq/INDEX.csv, 실행 기록 Doc/verify/_vq/runs.jsonl
  원문 기준 = 실행 때 사내 ZIOUI1 에서 새로 읽음. 클라우드는 접속 경로 없음(사용자가 파일을 실행하고 결과를 회신)
  쿼리 원형 = Doc/verify/SSP0046/CLOUD_SEARCH_ERROR_{CHECK,REPRO}_20261130.sql, Doc/verify/_common/CLOUD_USER_*.sql, perf_check.py"""
import sys, os, io, re, csv, json, time, glob, hashlib, datetime, subprocess, collections
sys.dont_write_bytecode = True
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace'); sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
HERE = os.path.dirname(os.path.abspath(__file__))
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
    ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
    TOOLS = _vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__))))
OWNER = 'SCM_MGR'
APP_USERS = ('SCMP_APP', 'SCMD_APP')
VQ_DIR = os.path.join(ROOT, 'Doc', 'verify', '_vq')
INDEX_CSV = os.path.join(VQ_DIR, 'INDEX.csv')
SCAN_JSON = os.path.join(VQ_DIR, 'scan.json')
RUNS = os.path.join(VQ_DIR, 'runs.jsonl')
DOWNLOADS = os.path.join(os.path.expanduser('~'), 'Downloads')
COMMON = os.path.join(ROOT, 'Doc', 'verify', '_common')
USER_TPL = [('CLOUD_USER_ERROR_LIST_20261123.sql', '오류 내역'), ('CLOUD_USER_USAGE_HISTORY_20261123.sql', '사용 이력')]
TPL_USER = 'regina28'
ID_RX = re.compile(r'^[A-Z]{2,4}\d{4}(?:_\d{2})?[A-Z]?$')
SID_RX = re.compile(r'(?<![A-Z0-9])((?:DMF|SCP|SSP|SYS|SCM|COM|FPF|FP|DM)\d{4})(?!\d)')
MAX_RC = 12            # 재실행 1건의 결과 커서 수 상한
REPRO_MS = 30000       # 재실행 파일 1개의 사내 로그 소요 합 상한(첫 호출은 넘어도 넣음)
LOG_ROWS = 500000      # SCM_COM_SQL_LOG 는 PK(LOG_SEQ) 범위로만 읽음(A-12-5)
QUERY_RX = re.compile(r'(검증|점검|진단|확인|조회|클라우드).{0,24}(쿼리|QUERY|SQL(?!\s*(ERROR|에러|오류)))|(쿼리|QUERY)\s*(를|을)?\s*(다시\s*)?(제공|제시|작성|생성|만들|주세요)', re.I | re.S)
NOT_RX = re.compile(r'CheckList|체크\s*리스트|미검증|매뉴얼|화면\s*설계서|분석서|이관\s*(목록|폴더|패키지\s*(만들|생성|제공))|^화면 \w+ 의 ', re.I)
GUARD = '이상'
HEAD_VER = 'H3'        # 파일 머리 판. 머리(SET, SPOOL)를 바꾸면 올림. 본문 지문에 들어가 옛 머리 파일을 다시 쓰지 않음
# 클라우드 SPOOL 고정 폴더(사용자 지시 R596). 클라우드 PC 에 이미 있는 작업 폴더라 SQL Developer F5 작업 폴더와 상관없이 같은 곳에 저장. 하위 폴더는 만들지 못해 쓰지 않음
CLOUD_SPOOL_DIR = 'C:\\TRANFILE\\RECEIVE\\'


class InputError(Exception):
    pass


def now(fmt='%Y-%m-%d %H:%M:%S'):
    return datetime.datetime.now().strftime(fmt)


def rel(p):
    return os.path.relpath(p, ROOT).replace('\\', '/')


def link(p, label=None):
    return '[%s](%s)' % (label or os.path.basename(p), rel(p).replace(' ', '%20'))


def read_text(p):
    b = open(p, 'rb').read()
    for enc in ('utf-8-sig', 'cp949', 'utf-16'):
        try:
            return b.decode(enc)
        except Exception:
            continue
    return b.decode('utf-8', 'replace')


def load_csv(name):
    return list(csv.DictReader(io.open(os.path.join(HERE, name), encoding='utf-8-sig')))


def sq(s):
    return "'" + str(s).replace("'", "''") + "'"


# ---------------------------------------------------------------- 분류
def classify(text):
    """(kind, 사유). 검증 쿼리 요청이 아니면 (None, 사유). VM 은 vq-route.js 에서 같은 kinds.csv 로 먼저 거름"""
    t = re.sub(r'\s+', ' ', text or '')
    if NOT_RX.search(t):
        return None, '검증 쿼리 요청 아님'
    q = bool(QUERY_RX.search(t))
    for r in load_csv('kinds.csv'):
        if r['need'] == 'query' and not q:
            continue
        m = re.search(r['pattern'], t, re.I)
        if m:
            return r['kind'], m.group(0)[:40]
    return None, '검증 쿼리 요청 아님'


def kind_title(kind):
    for r in load_csv('kinds.csv'):
        if r['kind'] == kind:
            return r['title']
    return kind


def find_user(text):
    """요청 글의 사용자 ID. '사용자 regina28', 'jaehun_cho 아이디', 'minyonglee1 계정으로'"""
    stop = {'SQL', 'ERROR', 'QUERY', 'USER', 'USER_ID', 'ID', 'NSCM', 'QA', 'LIVE', 'DEV', 'LOG'}
    for rx in (r'(?:사용자|아이디|계정|USER_?ID)\s*(?:는|은|가|:|=)?\s*([A-Za-z][A-Za-z0-9_.]{3,29})', r'([A-Za-z][A-Za-z0-9_.]{3,29})\s*(?:님|사용자|아이디|계정|유저)'):
        for m in re.finditer(rx, text or ''):
            w = m.group(1).strip('.')
            if w.upper() not in stop and not SID_RX.match(w.upper()):
                return w
    return ''


def last_user(rows, sid):
    """'동일 아이디' 처럼 ID 를 적지 않은 요청 = 같은 화면의 앞 요청에 나온 ID"""
    for r in rows:
        if r['type'] == '요청' and sid in r['id'].split(',') and find_user(r['title']):
            return find_user(r['title'])
    return ''


# ---------------------------------------------------------------- 색인
def file_kind(name, head):
    s = name + ' ' + head
    for k, rx in (('user', r'USER_ERROR|USER_USAGE|사용자 1명'), ('perf', r'PERF|속도|QUERY_CHECK|BOH_CHECK|실행계획|_PLAN_'), ('fix', r'FIX_|GRANT|조치|보완'),
                  ('sqlerror', r'SQL[_ ]?ERROR|_REPRO_|SAVE_ERROR|SEARCH_ERROR|SEARCH_DIAG|INVALID|Sql Error|오류'), ('data', r'DUP|3ROW|ROWSPLIT|중복|PEGGING|CHECK')):
        if re.search(rx, s, re.I):
            return k
    return 'general'


def scan_files():
    """검증 쿼리 파일 목록. 바뀌지 않은 파일(수정 시각, 크기)은 앞 색인을 그대로 씀"""
    old = {}
    if os.path.exists(SCAN_JSON):
        try:
            old = json.load(io.open(SCAN_JSON, encoding='utf-8'))
        except Exception:
            old = {}
    out = {}
    roots = [('Doc/verify', 4, None), ('Doc/PERF_점검', 4, None), ('_artifacts/_diagnostics', 3, None), ('_artifacts', 1, r'DIAG|VERIFY|CHECK|CLOUD|CMP')]
    skip = {'_vq', 'node_modules', '_restore', 'before', 'after', '__pycache__', '_scratch', 'src'}

    def walk(d, depth, rx):
        try:
            ents = list(os.scandir(d))
        except OSError:
            return
        for e in ents:
            if e.is_dir(follow_symlinks=False):
                if depth > 1 and e.name not in skip:
                    walk(e.path, depth - 1, rx)
            elif e.name.lower().endswith('.sql') and not re.match(r'(?i)(dbo_|spec|body|20_PKG_|TRG_|PKG_\w+_PACKAGE|\w+\.PACKAGE)', e.name) and (not rx or re.search(rx, e.name, re.I)):
                st = e.stat(); k = rel(e.path)
                o = old.get(k)
                if o and o['m'] == int(st.st_mtime) and o['s'] == st.st_size:
                    out[k] = o; continue
                try:
                    head = open(e.path, 'rb').read(3000).decode('utf-8', 'replace')
                except OSError:
                    continue
                title = ''
                for ln in head.splitlines()[:12]:
                    w = ln.strip().lstrip('-').strip(' =*')
                    if ln.strip().startswith('--') and len(w) > 6:
                        title = w; break
                ids = []
                for x in SID_RX.findall((k + ' ' + head).upper()):
                    if x not in ids:
                        ids.append(x)
                out[k] = dict(m=int(st.st_mtime), s=st.st_size, title=title[:140], ids=ids[:6], kind=file_kind(e.name, title))
    for r, d, rx in roots:
        walk(os.path.join(ROOT, *r.split('/')), d, rx)
    os.makedirs(VQ_DIR, exist_ok=True)
    if out != old:
        json.dump(out, io.open(SCAN_JSON, 'w', encoding='utf-8'), ensure_ascii=False)
    return out


def scan_requests():
    """VM 프롬프트 이력 가운데 검증 쿼리 요청. 답변 링크와 소요 분"""
    rows = []
    for f in glob.glob(os.path.join(ROOT, '.vibe', 'history', '*', '*_claude', 'meta.json')):
        try:
            m = json.load(io.open(f, encoding='utf-8'))
        except Exception:
            continue
        if m.get('source') != 'prompt' or not m.get('text'):
            continue
        kind, _ = classify(m['text'])
        if not kind:
            continue
        mins = ''
        try:
            mins = round((datetime.datetime.fromisoformat(m['end']) - datetime.datetime.fromisoformat(m['start'])).total_seconds() / 60, 1)
        except Exception:
            pass
        links, last = [], ''
        cf = os.path.join(os.path.dirname(f), 'console.jsonl')
        if os.path.exists(cf):
            for l in io.open(cf, encoding='utf-8', errors='replace'):
                try:
                    o = json.loads(l)['m']
                except Exception:
                    continue
                if o.get('type') == 'chat' and o.get('role') == 'assistant':
                    last = o.get('text') or ''
            links = [x for x in dict.fromkeys(re.findall(r'\]\(([^)#]+\.sql)[^)]*\)', last))][:8]
        lines = [x.strip() for x in last.splitlines() if len(x.strip()) > 15 and not x.strip().startswith(('[T', '#', '[LITE'))]
        rows.append(dict(at=(m.get('start') or '')[:16].replace('T', ' '), id=m.get('id') or '', kind=kind, minutes=mins, request=re.sub(r'\s+', ' ', m['text'])[:200],
                         files=' ; '.join(links), answer=(lines[0] if lines else '')[:240], hist=rel(os.path.dirname(f))))
    rows.sort(key=lambda r: r['at'], reverse=True)
    return rows


def build_index():
    t0 = time.time()
    files = scan_files(); reqs = scan_requests()
    os.makedirs(VQ_DIR, exist_ok=True)
    rows = [dict(type='요청', at=r['at'], id=r['id'], kind=r['kind'], title=r['request'], path=r['files'], minutes=r['minutes'], answer=r['answer']) for r in reqs]
    for k, v in files.items():
        rows.append(dict(type='파일', at=datetime.datetime.fromtimestamp(v['m']).strftime('%Y-%m-%d %H:%M'), id=','.join(v['ids'][:3]), kind=v['kind'], title=v['title'], path=k, minutes='', answer=''))
    rows.sort(key=lambda r: r['at'], reverse=True)
    tmp = INDEX_CSV + '.tmp'
    with io.open(tmp, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['type', 'at', 'id', 'kind', 'title', 'path', 'minutes', 'answer']); w.writeheader(); w.writerows(rows)
    try:
        os.replace(tmp, INDEX_CSV)
    except OSError as e:  # 엑셀이 열고 있을 때. 색인 없이도 회신은 진행
        print('[색인] INDEX.csv 쓰기 못함(%s). 앞 판 유지' % e, flush=True)
    return rows, time.time() - t0


def find_prior(rows, sid, kind, text='', n=4):
    """같은 화면 먼저, 다음으로 다른 화면의 같은 종류"""
    words = {w for w in re.findall(r'[가-힣A-Za-z_]{2,}', (text or '').upper()) if w not in ('클라우드', '에서', '검증', '쿼리', '제공해주세요', '합니다', 'SQL', 'ERROR')}

    def score(r):
        s = 0
        ids = r['id'].split(',')
        if sid and sid in ids:
            s += 100 if ids[0] == sid else 40
        if r['kind'] == kind:
            s += 20
        blob = (r['title'] + ' ' + r['path']).upper()
        s += min(9, 3 * sum(1 for w in words if w in blob))
        return s
    c = [(score(r), r['at'], r) for r in rows]
    same = [x for x in c if x[0] >= 40]; other = [x for x in c if 20 <= x[0] < 40 and x[2]['path']]
    same.sort(key=lambda x: (x[0], x[1]), reverse=True); other.sort(key=lambda x: (x[0], x[1]), reverse=True)
    if kind == 'resend':  # 다시 제공 = 이 화면의 파일을 새것부터
        fs = sorted([r for r in rows if r['type'] == '파일' and r['id'].split(',')[0] == sid and (r['kind'] != 'general' or 'verify' in r['path'])], key=lambda r: r['at'], reverse=True)
        return fs[:10], []
    out, seen = [], set()
    for _s, _a, r in same:
        ps = [p for p in r['path'].split(' ; ') if p]
        if r['type'] == '파일' and (ps[0] in seen or '/CLOUD_VQ_' in ps[0]):
            continue
        seen.update(ps); out.append(r)
        if len(out) >= n:
            break
    return out, [x[2] for x in other if '/CLOUD_VQ_' not in x[2]['path']][:2]


# ---------------------------------------------------------------- 사내 DB
class Db:
    def __init__(self):
        sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))
        import dbconn
        self.mask = dbconn.mask
        self.cx = dbconn.connect('tobe'); self.cx.autocommit = False
        try:
            self.cx.call_timeout = 60000
        except Exception:
            pass
        self.slow = []

    def rows(self, name, sql, **b):
        t0 = time.time(); c = self.cx.cursor(); c.execute(sql, b); r = c.fetchall()
        s = time.time() - t0
        if s > 2:
            self.slow.append('%s %.1f초' % (name, s))
        return r

    def close(self):
        try:
            self.cx.rollback(); self.cx.close()
        except Exception:
            pass


def inl(xs):
    return ', '.join(sq(x) for x in xs) or "''"


def facts(db, sid):
    """화면 1개의 배선, 패키지, 참조 객체, 컬럼, 최근 호출"""
    f = {'id': sid, 'at': db.rows('now', "SELECT TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM DUAL")[0][0]}
    f['menu'] = db.rows('menu', "SELECT COUNT(*) FROM %s.SCM_ADM_MNU_M WHERE MNU_ID = :i" % OWNER, i=sid)[0][0]
    f['wired'] = db.rows('wired', "SELECT b.SHT_NM, b.MNU_BTN_CD, a.API_URL, a.API_TP_CD FROM {0}.SCM_ADM_MNU_BTN_MPG_M b JOIN {0}.SCM_ADM_API_M a ON a.API_ID = b.API_ID "
                         "WHERE b.MNU_ID = :i AND a.API_URL IS NOT NULL AND a.API_TP_CD LIKE 'PROC%' ORDER BY 1, 2".format(OWNER), i=sid)
    pk = {r[0] for r in db.rows('pkg', "SELECT DISTINCT OBJECT_NAME FROM ALL_OBJECTS WHERE OWNER = :o AND OBJECT_TYPE IN ('PACKAGE','PACKAGE BODY') AND (OBJECT_NAME = :p OR OBJECT_NAME LIKE :l ESCAPE '!')",
                                o=OWNER, p='PKG_' + sid, l='PKG!_' + sid + '!_%')}
    pk = {p for p in pk if not re.search(r'BAK|_OLD|_\d{6,8}$|_\d{4,8}[A-Z]?$|^ZT_|TEST', p)}
    urls = sorted({(w[2] or '').upper().strip() for w in f['wired']})
    own = set(pk)
    for u in urls:
        pk.add(u.split('.')[0] if u.count('.') == 1 else u.split('.')[-1] if u.count('.') == 0 else u.split('.')[1])
    objs = db.rows('objs', "SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER = :o AND OBJECT_NAME IN (%s) "
                   "AND OBJECT_TYPE IN ('PACKAGE','PACKAGE BODY','PROCEDURE','FUNCTION') ORDER BY 1, 2" % inl(sorted(pk)), o=OWNER)
    f['roots'] = objs
    names = sorted({o[0] for o in objs})
    if not names:
        raise InputError('ZIOUI1 에 PKG_%s 패키지와 %s 버튼 연결 프로시저 없음' % (sid, sid))
    f['own'] = sorted(own & set(names))
    f['missing_here'] = sorted(pk - set(names))
    # 참조 객체 2단계
    seen = {}
    frontier = names
    for _lv in range(2):
        d = db.rows('deps', "SELECT DISTINCT REFERENCED_NAME, REFERENCED_TYPE, REFERENCED_OWNER FROM ALL_DEPENDENCIES WHERE OWNER = :o AND NAME IN (%s) AND REFERENCED_OWNER = :o "
                    "AND REFERENCED_TYPE IN ('TABLE','VIEW','SYNONYM','FUNCTION','PROCEDURE','PACKAGE','TYPE','SEQUENCE','MATERIALIZED VIEW')" % inl(frontier[:900]), o=OWNER)
        nxt = []
        for n, t, _o in d:
            if (n, t) not in seen and n not in names and not n.startswith('SYS_PLSQL') and not n.startswith('SYS_YOID'):
                seen[(n, t)] = 1
                if t in ('VIEW', 'FUNCTION', 'PROCEDURE'):
                    nxt.append(n)
        frontier = nxt
        if not frontier:
            break
    f['deps'] = sorted(seen)
    src_names = names + sorted({n for n, t in f['deps'] if t in ('FUNCTION', 'PROCEDURE')})
    f['src'] = db.rows('src', "SELECT NAME, TYPE, COUNT(*), SUM(ORA_HASH(RTRIM(TEXT, CHR(10)||CHR(13)||' '))) FROM ALL_SOURCE WHERE OWNER = :o AND NAME IN (%s) AND TYPE <> 'TRIGGER' GROUP BY NAME, TYPE ORDER BY 1, 2" % inl(src_names), o=OWNER)
    text = {}
    for n, t, _l, x in db.rows('body', "SELECT NAME, TYPE, LINE, TEXT FROM ALL_SOURCE WHERE OWNER = :o AND NAME IN (%s) ORDER BY NAME, TYPE, LINE" % inl(names), o=OWNER):
        text.setdefault((n, t), []).append(x)
    f['text'] = {k: ''.join(v) for k, v in text.items()}
    words = set(re.findall(r'[A-Z][A-Z0-9_$#]+', re.sub(r'--[^\n]*|/\*.*?\*/', ' ', '\n'.join(f['text'].values()).upper(), flags=re.S)))
    # 컬럼 = 패키지 원문에 이름이 나오는 컬럼만(임시 테이블은 전부)
    tabs = sorted({n for n, t in f['deps'] if t in ('TABLE', 'VIEW')} | {w for w in words if re.match(r'(GT|GTT)_', w)})
    cols = collections.OrderedDict()
    for t, c, dt, cl, p, s in db.rows('cols', "SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE, CHAR_LENGTH, DATA_PRECISION, DATA_SCALE FROM ALL_TAB_COLUMNS WHERE OWNER = :o AND TABLE_NAME IN (%s) ORDER BY TABLE_NAME, COLUMN_ID" % inl(tabs[:950]), o=OWNER):
        if c in words or re.match(r'(GT|GTT)_', t):
            cols.setdefault(t, []).append((c, '%s%s' % (dt, '(%d)' % cl if cl else '')))
    f['cols'] = cols
    f['syn'] = db.rows('syn', "SELECT SYNONYM_NAME, TABLE_OWNER, TABLE_NAME FROM ALL_SYNONYMS WHERE OWNER = :o AND SYNONYM_NAME IN (%s) ORDER BY 1" % inl([n for n, t in f['deps'] if t == 'SYNONYM']), o=OWNER)
    procs = sorted(set(urls))
    pkprocs = [p for p in f['own']]
    f['procm'] = db.rows('procm', "SELECT PROC_NM, COUNT(*) FROM {0}.SCM_ADM_PROC_M WHERE PROC_NM IN ({1}) OR {2} GROUP BY PROC_NM ORDER BY 1".format(
        OWNER, inl(procs), ' OR '.join("PROC_NM LIKE '%s.%%'" % p.replace('_', '!_') + " ESCAPE '!'" for p in pkprocs) or '1 = 0'))
    f['sheet'] = db.rows('sheet', "SELECT 'COL', SHEET_NAME, COUNT(*) FROM {0}.SCM_MST_SHEET_COLUMNS WHERE PROGRAM_ID = :i GROUP BY SHEET_NAME UNION ALL "
                         "SELECT 'MEA', SHEET_NAME, COUNT(*) FROM {0}.SCM_MST_SHEET_MEASURE WHERE PROGRAM_ID = :i GROUP BY SHEET_NAME ORDER BY 1, 2".format(OWNER), i=sid)
    f['btncd'] = db.rows('grp', "SELECT COUNT(*) FROM %s.SCM_ADM_USER_GR_MNU_BTN_MPG_M WHERE MNU_ID = :i" % OWNER, i=sid)[0][0]
    # 최근 화면 호출(재실행 인자 표본)
    pat = [n for n in f['own']] or names[:5]
    f['calls'] = []
    for p in pat[:4]:
        for seq, tx, ms, by in db.rows('calls', "SELECT L.LOG_SEQ, DBMS_LOB.SUBSTR(L.SQL_TEXT, 4000, 1), L.ELAPSED_MS, L.CREATED_BY FROM {0}.SCM_COM_SQL_LOG L WHERE L.LOG_SEQ > (SELECT MAX(LOG_SEQ) - {1} FROM {0}.SCM_COM_SQL_LOG) "
                                       "AND L.SQL_ID = 'com.lgcns.nscm.callProc' AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE :k ORDER BY L.LOG_SEQ DESC FETCH FIRST 60 ROWS ONLY".format(OWNER, LOG_ROWS), k='%call ' + p + '.%'):
            f['calls'].append((seq, tx, ms, by))
    f['args'] = db.rows('args', "SELECT PACKAGE_NAME, OBJECT_NAME, NVL(OVERLOAD,'0'), POSITION, ARGUMENT_NAME, IN_OUT, DATA_TYPE FROM ALL_ARGUMENTS WHERE OWNER = :o AND PACKAGE_NAME IN (%s) AND DATA_LEVEL = 0 AND POSITION > 0 "
                        "ORDER BY 1, 2, 3, 4" % inl(f['own'] or names), o=OWNER)
    return f


# ---------------------------------------------------------------- SQL ERROR 확인 쿼리
HARNESS = """DECLARE
    N_BAD PLS_INTEGER := 0;
    N_CHK PLS_INTEGER := 0;
    N_OUT PLS_INTEGER := 0;
    N4    PLS_INTEGER := 0;

    PROCEDURE W(P VARCHAR2) IS
    BEGIN
        DBMS_OUTPUT.PUT_LINE(SUBSTR(P, 1, 8000));
    END;

    PROCEDURE R(P_CODE VARCHAR2, P_ROW VARCHAR2) IS
    BEGIN
        N_OUT := N_OUT + 1;
        IF P_ROW LIKE '이상%' THEN N_BAD := N_BAD + 1; END IF;
        W('VQ|' || P_CODE || '|' || REPLACE(REPLACE(P_ROW, CHR(13), ' '), CHR(10), ' '));
    END;

    PROCEDURE CHK(P_CODE VARCHAR2, P_TITLE VARCHAR2, P_SQL VARCHAR2, P_SQL2 VARCHAR2 DEFAULT NULL) IS
        RC SYS_REFCURSOR;
        V  VARCHAR2(4000);
        N  PLS_INTEGER := 0;
        T0 NUMBER := DBMS_UTILITY.GET_TIME;
    BEGIN
        N_CHK := N_CHK + 1;
        W('[' || P_CODE || '] ' || P_TITLE);
        BEGIN
            OPEN RC FOR P_SQL;
        EXCEPTION
            WHEN OTHERS THEN
                IF P_SQL2 IS NULL THEN RAISE; END IF;
                OPEN RC FOR P_SQL2;
        END;
        LOOP
            FETCH RC INTO V;
            EXIT WHEN RC%NOTFOUND OR N >= 60;
            N := N + 1;
            R(P_CODE, V);
        END LOOP;
        CLOSE RC;
        IF N = 0 THEN R(P_CODE, 'OK|0건'); END IF;
        IF DBMS_UTILITY.GET_TIME - T0 > 100 THEN W('  ' || ROUND((DBMS_UTILITY.GET_TIME - T0) / 100, 1) || '초'); END IF;
    EXCEPTION
        WHEN OTHERS THEN R(P_CODE, '실행 못함|' || SQLERRM);
    END;

    PROCEDURE COLS(P_CODE VARCHAR2, P_TAB VARCHAR2, P_LIST VARCHAR2) IS
        V_REST VARCHAR2(32767) := P_LIST || ',';
        V_TOK  VARCHAR2(400);
        V_COL  VARCHAR2(200);
        V_TYP  VARCHAR2(200);
        V_HERE VARCHAR2(200);
        N      PLS_INTEGER;
    BEGIN
        SELECT COUNT(*) INTO N FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = P_TAB;
        IF N = 0 THEN R(P_CODE, '이상|테이블 없음 또는 권한 없음|' || P_TAB); RETURN; END IF;
        WHILE INSTR(V_REST, ',') > 0
        LOOP
            V_TOK := SUBSTR(V_REST, 1, INSTR(V_REST, ',') - 1);
            V_REST := SUBSTR(V_REST, INSTR(V_REST, ',') + 1);
            V_COL := SUBSTR(V_TOK, 1, INSTR(V_TOK, ' ') - 1);
            V_TYP := SUBSTR(V_TOK, INSTR(V_TOK, ' ') + 1);
            SELECT MAX(DATA_TYPE || CASE WHEN CHAR_LENGTH > 0 THEN '(' || CHAR_LENGTH || ')' END) INTO V_HERE
              FROM ALL_TAB_COLUMNS WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = P_TAB AND COLUMN_NAME = V_COL;
            IF V_HERE IS NULL THEN R(P_CODE, '이상|컬럼 없음|' || P_TAB || '.' || V_COL || '|사내 ' || V_TYP);
            ELSIF V_HERE <> V_TYP THEN R(P_CODE, '확인|컬럼 유형 다름|' || P_TAB || '.' || V_COL || '|사내 ' || V_TYP || '|여기 ' || V_HERE);
            END IF;
        END LOOP;
    END;
BEGIN
    W('VQ|HEAD|@@SID@@|@@VER@@|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || SYS_CONTEXT('USERENV','SERVICE_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
@@BODY@@
    W('VQ|END|이상 ' || N_BAD || '건|점검 ' || N_CHK || '개');
END;
/
"""
VER = 'VQ1'


def qq(s):
    if '~' in s:
        raise InputError('쿼리 글에 ~ 사용 불가')
    return "q'~" + s + "~'"


def chk(code, title, sql, sql2=None, row=''):
    """row = 결과 1행의 뜻과 칸 순서. 출력 SQL 의 블록 앞 주석 '-- 결과 1행 = ...' 으로 씀(R321)"""
    sql = re.sub(r'\n\s+', '\n ', sql.strip())
    if len(sql.encode('utf-8')) > 30000:
        raise InputError('[%s] 쿼리 %d바이트. 나눠야 함' % (code, len(sql.encode('utf-8'))))
    note = ''.join('    -- %s\n' % x for x in (['[%s] 결과 1행 = %s' % (code, row)] if row else []) + ['[%s] 결과 0행이면 OK|0건 1행, 쿼리 실패면 실행 못함|오류 1행' % code])
    return note + "    CHK('%s', '%s',\n        %s%s);" % (code, title, qq(sql), ',\n        ' + qq(re.sub(r'\n\s+', '\n ', sql2.strip())) if sql2 else '')


def chunks(xs, n):
    return [xs[i:i + n] for i in range(0, len(xs), n)]


def union(rows, names):
    out = []
    for i, r in enumerate(rows):
        out.append('SELECT ' + ', '.join((str(v) if isinstance(v, (int, float)) else sq(v)) + (' AS ' + n if i == 0 else '') for v, n in zip(r, names)) + ' FROM DUAL')
    return '\nUNION ALL '.join(out)


def check_body(f, days=30):
    sid = f['id']; b = []
    roots = sorted({o[0] for o in f['roots']})
    b.append(chk('1', '화면 오류 1건 1행, 오류 원문과 화면이 보낸 값 (최근 %d일, 최근 50건)' % days, """
        SELECT '이상|' || TO_CHAR(LOG_ST_DTM,'YYYY-MM-DD HH24:MI:SS') || '|' || CREATED_BY || '|' || SHT_NM || '|' || MNU_BTN_CD || '|' || SUBSTRB(EXCT_MSG_CTN,1,2000) || '|보낸 값 ' || SUBSTRB(SYS_LOG_MSG_CTN,1,1800) FROM (
        SELECT * FROM {0}.SCM_COM_SYS_LOG WHERE MNU_ID = '{1}' AND TRIM(EXCT_MSG_CTN) IS NOT NULL AND CREATION_DATE >= SYSDATE - {2} ORDER BY LOG_ST_DTM DESC) WHERE ROWNUM <= 50""".format(OWNER, sid, days),
        row='화면 오류 1건. 칸 순서 = 이상|발생 시각|사용자|시트|버튼|오류 원문(ORA 번호 포함)|보낸 값(화면이 보낸 인자)'))
    b.append(chk('1-1', '화면 오류 종류별 건수 (최근 %d일)' % days, """
        SELECT '정보|' || CNT || '건|' || LAST_AT || '|' || SHT || '|' || BTN || '|' || MSG FROM (
        SELECT COUNT(*) CNT, TO_CHAR(MAX(LOG_ST_DTM),'YYYY-MM-DD HH24:MI:SS') LAST_AT, SHT_NM SHT, MNU_BTN_CD BTN
             , SUBSTR(NVL(REGEXP_SUBSTR(EXCT_MSG_CTN,'(ORA|PLS)-[0-9]{{5}}.{{0,150}}'), EXCT_MSG_CTN),1,300) MSG
          FROM {0}.SCM_COM_SYS_LOG
         WHERE MNU_ID = '{1}' AND TRIM(EXCT_MSG_CTN) IS NOT NULL AND CREATION_DATE >= SYSDATE - {2}
         GROUP BY SHT_NM, MNU_BTN_CD, SUBSTR(NVL(REGEXP_SUBSTR(EXCT_MSG_CTN,'(ORA|PLS)-[0-9]{{5}}.{{0,150}}'), EXCT_MSG_CTN),1,300)
         ORDER BY MAX(LOG_ST_DTM) DESC) WHERE ROWNUM <= 20""".format(OWNER, sid, days),
        row='같은 시트, 버튼, 오류 문구 묶음 1개. 칸 순서 = 정보|건수|마지막 발생 시각|시트|버튼|오류 문구(ORA 번호부터 150자)'))
    b.append(chk('1-2', '프로시저가 남긴 오류 로그 (최근 %d일)' % days, """
        SELECT '이상|' || CNT || '건|' || LAST_AT || '|' || BY_USER || '|' || PROGRAM_NAME || '|' || EM || '|' || BT FROM (
        SELECT COUNT(*) CNT, TO_CHAR(MAX(CREATION_DATE),'YYYY-MM-DD HH24:MI:SS') LAST_AT, MAX(CREATED_BY) BY_USER, PROGRAM_NAME, SUBSTR(SQL_ERR_MSG,1,300) EM, SUBSTR(SQL_BACKTRACE,1,300) BT FROM {0}.SCM_SYS_LOG_BATCH
         WHERE SQL_ERR_MSG IS NOT NULL AND CREATION_DATE >= SYSDATE - {2} AND ({1}) GROUP BY PROGRAM_NAME, SUBSTR(SQL_ERR_MSG,1,300), SUBSTR(SQL_BACKTRACE,1,300) ORDER BY MAX(CREATION_DATE) DESC) WHERE ROWNUM <= 10""".format(
        OWNER, ' OR '.join("PROGRAM_NAME = '%s' OR PROGRAM_NAME LIKE '%s.%%' ESCAPE '!'" % (r, r.replace('_', '!_')) for r in roots[:20]), days),
        row='같은 프로시저, 오류 문구, 줄 위치 묶음 1개. 칸 순서 = 이상|건수|마지막 발생 시각|사용자|프로시저|오류 문구|오류 줄 위치(BACKTRACE)'))
    b.append(chk('1-3', 'BE 호출 로그 오류 (최근 200000행 범위)', """
        SELECT '이상|' || TO_CHAR(CREATE_DATE,'MM-DD HH24:MI:SS') || '|' || CREATED_BY || '|' || ELAPSED_MS || 'ms|' || EX || '|' || TX FROM (
        SELECT CREATE_DATE, CREATED_BY, ELAPSED_MS, DBMS_LOB.SUBSTR(EXCEPTION,500,1) EX, DBMS_LOB.SUBSTR(SQL_TEXT,500,1) TX FROM {0}.SCM_COM_SQL_LOG
         WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) - 200000 FROM {0}.SCM_COM_SQL_LOG) AND EXCEPTION IS NOT NULL AND ({1}) ORDER BY LOG_SEQ DESC) WHERE ROWNUM <= 5""".format(
        OWNER, ' OR '.join("DBMS_LOB.SUBSTR(SQL_TEXT,200,1) LIKE '%%%s%%'" % r for r in roots[:8])),
        row='BE 호출 오류 1건. 칸 순서 = 이상|발생 시각|사용자|걸린 시간|오류 문구|호출 SQL 앞 500자'))
    objs = [(n, t) for n, t in f['deps']] + [(o[0], o[1]) for o in f['roots']]
    for i, part in enumerate(chunks(objs, 150)):
        b.append(chk('2' if i == 0 else '2.%d' % i, '참조 객체 %d개 중 없음, INVALID' % len(part), """
        SELECT '이상|' || NVL2(O.OBJECT_NAME,'INVALID','없음') || '|' || E.NM || '|' || E.TP FROM (
        {1}) E
        LEFT JOIN ALL_OBJECTS O ON O.OWNER = '{0}' AND O.OBJECT_NAME = E.NM AND (O.OBJECT_TYPE = E.TP OR (E.TP IN ('TABLE','VIEW','SYNONYM','MATERIALIZED VIEW') AND O.OBJECT_TYPE IN ('TABLE','VIEW','SYNONYM')))
        WHERE O.OBJECT_NAME IS NULL OR O.STATUS <> 'VALID' ORDER BY E.NM""".format(OWNER, union(part, ['NM', 'TP'])),
            row='없거나 INVALID 인 객체 1개. 칸 순서 = 이상|없음 또는 INVALID|객체 이름|객체 유형'))
    code = sorted(set(roots) | {n for n, t in f['deps'] if t in ('VIEW', 'FUNCTION', 'PROCEDURE', 'PACKAGE')})
    b.append(chk('2-1', '컴파일 오류 문장', "SELECT '이상|' || NAME || '|' || TYPE || '|' || LINE || '행|' || SUBSTR(TEXT,1,300) FROM ALL_ERRORS WHERE OWNER = '%s' AND ATTRIBUTE = 'ERROR' AND NAME IN (%s) AND ROWNUM <= 30" % (OWNER, inl(code[:600])),
                 row='컴파일 오류 문장 1개. 칸 순서 = 이상|객체 이름|객체 유형|오류 줄|오류 문구'))
    for i, part in enumerate(chunks([(a, t, int(l), int(h or 0)) for a, t, l, h in f['src']], 150)):
        b.append(chk('3' if i == 0 else '3.%d' % i, '원문 비교 %d개 (사내와 다르면 확인)' % len(part), """
        SELECT CASE WHEN S.LN IS NULL THEN '이상|없음' ELSE '확인|다름' END || '|' || E.NM || '|' || E.TP || '|사내 ' || E.LN || '줄|여기 ' || S.LN || '줄|' || (SELECT TO_CHAR(MAX(LAST_DDL_TIME),'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER = '{0}' AND OBJECT_NAME = E.NM AND OBJECT_TYPE = E.TP) FROM (
        {1}) E
        LEFT JOIN (SELECT NAME, TYPE, COUNT(*) LN, SUM(ORA_HASH(RTRIM(TEXT, CHR(10)||CHR(13)||' '))) H FROM ALL_SOURCE WHERE OWNER = '{0}' AND NAME IN ({2}) GROUP BY NAME, TYPE) S ON S.NAME = E.NM AND S.TYPE = E.TP
        WHERE S.LN IS NULL OR S.H <> E.H ORDER BY 1 DESC""".format(OWNER, union(part, ['NM', 'TP', 'LN', 'H']), inl(sorted({p[0] for p in part}))),
            row='사내와 원문이 다르거나 없는 객체 1개. 칸 순서 = 이상 없음 또는 확인 다름|객체 이름|객체 유형|사내 줄 수|여기 줄 수|여기 마지막 DDL 시각'))
    b.append("    -- [4] 결과 1행 = 없거나 유형이 다른 컬럼 1개. 칸 순서 = 이상 컬럼 없음 또는 확인 컬럼 유형 다름|테이블.컬럼|사내 유형|여기 유형\n"
             "    -- [4] 결과 0행이면 OK|0건 1행")
    b.append("    N_CHK := N_CHK + 1; W('[4] 테이블, 뷰, 임시 테이블 %d개의 컬럼 (패키지 원문에 나오는 컬럼)');" % len(f['cols']))
    b.append("    N4 := N_OUT;")
    for t, cs in f['cols'].items():
        for part in chunks(cs, 120):
            b.append("    COLS('4', '%s', '%s');" % (t, ','.join('%s %s' % c for c in part)))
    b.append("    IF N_OUT = N4 THEN R('4', 'OK|0건'); END IF;")
    ex = sorted(roots)
    b.append(chk('5', '앱 계정 실행 권한과 시노님 (SCM_MGR 로 실행)', """
        SELECT CASE WHEN EXEC_YN = 'N' OR SYN_YN = 'N' THEN CASE WHEN PEER = 0 THEN '확인' ELSE '이상' END ELSE '정보' END || '|' || USERNAME || '|' || NM || '|EXECUTE ' || EXEC_YN || '|시노님 ' || SYN_YN || '|이 계정의 다른 패키지 권한 ' || PEER || '건' FROM (
        SELECT U.USERNAME, E.NM
             , CASE WHEN EXISTS (SELECT 1 FROM @P P WHERE P.@O = '{0}' AND P.TABLE_NAME = E.NM AND P.PRIVILEGE = 'EXECUTE' AND P.GRANTEE IN (U.USERNAME,'PUBLIC')) THEN 'Y' ELSE 'N' END EXEC_YN
             , CASE WHEN EXISTS (SELECT 1 FROM ALL_SYNONYMS S WHERE S.OWNER IN (U.USERNAME,'PUBLIC') AND S.SYNONYM_NAME = E.NM AND S.TABLE_OWNER = '{0}') THEN 'Y' ELSE 'N' END SYN_YN
             , (SELECT COUNT(*) FROM @P P WHERE P.@O = '{0}' AND P.PRIVILEGE = 'EXECUTE' AND P.GRANTEE = U.USERNAME AND P.TABLE_NAME LIKE 'PKG%' AND P.TABLE_NAME NOT IN ({2})) PEER
          FROM ALL_USERS U CROSS JOIN ({1}) E
         WHERE U.USERNAME IN ({3})) ORDER BY 1 DESC""".format(OWNER, union([(x,) for x in ex[:60]], ['NM']), inl(ex[:60]), inl(APP_USERS)).replace('@P', 'DBA_TAB_PRIVS').replace('@O', 'OWNER'),
        """
        SELECT CASE WHEN EXEC_YN = 'N' OR SYN_YN = 'N' THEN CASE WHEN PEER = 0 THEN '확인' ELSE '이상' END ELSE '정보' END || '|' || USERNAME || '|' || NM || '|EXECUTE ' || EXEC_YN || '|시노님 ' || SYN_YN || '|이 계정의 다른 패키지 권한 ' || PEER || '건' FROM (
        SELECT U.USERNAME, E.NM
             , CASE WHEN EXISTS (SELECT 1 FROM ALL_TAB_PRIVS P WHERE P.TABLE_SCHEMA = '{0}' AND P.TABLE_NAME = E.NM AND P.PRIVILEGE = 'EXECUTE' AND P.GRANTEE IN (U.USERNAME,'PUBLIC')) THEN 'Y' ELSE 'N' END EXEC_YN
             , CASE WHEN EXISTS (SELECT 1 FROM ALL_SYNONYMS S WHERE S.OWNER IN (U.USERNAME,'PUBLIC') AND S.SYNONYM_NAME = E.NM AND S.TABLE_OWNER = '{0}') THEN 'Y' ELSE 'N' END SYN_YN
             , (SELECT COUNT(*) FROM ALL_TAB_PRIVS P WHERE P.TABLE_SCHEMA = '{0}' AND P.PRIVILEGE = 'EXECUTE' AND P.GRANTEE = U.USERNAME AND P.TABLE_NAME LIKE 'PKG%' AND P.TABLE_NAME NOT IN ({2})) PEER
          FROM ALL_USERS U CROSS JOIN ({1}) E
         WHERE U.USERNAME IN ({3})) ORDER BY 1 DESC""".format(OWNER, union([(x,) for x in ex[:60]], ['NM']), inl(ex[:60]), inl(APP_USERS)),
        row='앱 계정 1개와 패키지 1개 조합. 칸 순서 = 이상, 확인 또는 정보|앱 계정|패키지|EXECUTE Y/N|시노님 Y/N|이 계정의 다른 패키지 권한 건수'))
    if f['syn']:
        b.append(chk('5-1', '다른 계정 테이블 시노님 %d개' % len(f['syn']), """
        SELECT '이상|' || CASE WHEN S.SYNONYM_NAME IS NULL THEN '시노님 없음' ELSE '대상 없음 또는 권한 없음' END || '|' || E.NM || '|사내 ' || E.TG || '|여기 ' || S.TABLE_OWNER || '.' || S.TABLE_NAME FROM (
        {1}) E LEFT JOIN ALL_SYNONYMS S ON S.OWNER = '{0}' AND S.SYNONYM_NAME = E.NM
        WHERE S.SYNONYM_NAME IS NULL OR (S.DB_LINK IS NULL AND NOT EXISTS (SELECT 1 FROM ALL_OBJECTS O WHERE O.OWNER = S.TABLE_OWNER AND O.OBJECT_NAME = S.TABLE_NAME))""".format(OWNER, union([(a, o + '.' + t) for a, o, t in f['syn'][:150]], ['NM', 'TG'])),
            row='문제 있는 시노님 1개. 칸 순서 = 이상|시노님 없음 또는 대상 없음|시노님 이름|사내 대상|여기 대상'))
    if f['wired']:
        for i, part in enumerate(chunks([tuple(x or '/' for x in w) for w in f['wired']], 120)):
            b.append(chk('6' if i == 0 else '6.%d' % i, '버튼, API, 프로시저 연결 %d건' % len(part), """
        SELECT '이상|' || CASE WHEN B.MNU_ID IS NULL THEN '버튼 없음' WHEN A.API_ID IS NULL THEN 'API 없음' WHEN NVL(B.USE_YN,'Y') <> 'Y' THEN '버튼 미사용' ELSE '프로시저 다름' END || '|' || E.SHT || '|' || E.BTN || '|사내 ' || E.URL || '|여기 ' || A.API_URL FROM (
        {1}) E LEFT JOIN {0}.SCM_ADM_MNU_BTN_MPG_M B ON B.MNU_ID = '{2}' AND B.SHT_NM = E.SHT AND B.MNU_BTN_CD = E.BTN
        LEFT JOIN {0}.SCM_ADM_API_M A ON A.API_ID = B.API_ID
        WHERE B.MNU_ID IS NULL OR A.API_ID IS NULL OR NVL(A.API_URL,'/') <> E.URL OR NVL(A.API_TP_CD,'/') <> E.TP""".format(OWNER, union(part, ['SHT', 'BTN', 'URL', 'TP']), sid),
                row='사내와 연결이 다른 버튼 1개. 칸 순서 = 이상|차이 종류|시트|버튼|사내 프로시저|여기 프로시저'))
    if f['procm']:
        for i, part in enumerate(chunks([(a, int(n)) for a, n in f['procm']], 150)):
            b.append(chk('7' if i == 0 else '7.%d' % i, '프로시저 인자 등록 건수 %d개' % len(part), """
        SELECT CASE WHEN S.CN IS NULL THEN '이상|등록 없음' ELSE '이상|건수 다름' END || '|' || E.NM || '|사내 ' || E.CN || '|여기 ' || NVL(S.CN,0) FROM (
        {1}) E LEFT JOIN (SELECT PROC_NM, COUNT(*) CN FROM {0}.SCM_ADM_PROC_M GROUP BY PROC_NM) S ON S.PROC_NM = E.NM WHERE S.CN IS NULL OR S.CN <> E.CN""".format(OWNER, union(part, ['NM', 'CN'])),
                row='인자 등록 건수가 사내와 다른 프로시저 1개. 칸 순서 = 이상|등록 없음 또는 건수 다름|프로시저|사내 건수|여기 건수'))
    wp = sorted({w[2].upper() for w in f['wired'] if w[2] and w[2].count('.') == 1})
    if wp:
        b.append(chk('7-1', '버튼에 연결된 프로시저의 등록 인자와 패키지 인자 순번, 방향 차이', """
        SELECT '이상|' || NVL(P.PROC_NM, A.PROC_NM) || '|' || NVL(P.SORT_ORD, A.POSITION) || '번|등록 ' || P.COL_NM || ' ' || P.COL_TP_CD || '|패키지 ' || A.ARGUMENT_NAME || ' ' || A.IN_OUT
          FROM (SELECT PROC_NM, ROW_NUMBER() OVER (PARTITION BY PROC_NM ORDER BY SORT_ORD) SORT_ORD, COL_NM, COL_TP_CD FROM {0}.SCM_ADM_PROC_M WHERE PROC_NM IN ({1})) P
          FULL OUTER JOIN (SELECT PACKAGE_NAME||'.'||OBJECT_NAME PROC_NM, POSITION, ARGUMENT_NAME, IN_OUT FROM ALL_ARGUMENTS
                            WHERE OWNER = '{0}' AND PACKAGE_NAME||'.'||OBJECT_NAME IN ({1}) AND DATA_LEVEL = 0 AND OVERLOAD IS NULL) A ON A.PROC_NM = P.PROC_NM AND A.POSITION = P.SORT_ORD
         WHERE P.PROC_NM IS NULL OR A.PROC_NM IS NULL OR REPLACE(P.COL_TP_CD,'INOUT','IN/OUT') <> A.IN_OUT""".format(OWNER, inl(wp[:150])),
            row='순번 또는 방향이 다른 인자 1개. 칸 순서 = 이상|프로시저|순번|등록 인자와 방향|패키지 인자와 방향'))
    if f['sheet']:
        b.append(chk('8', '시트 컬럼, 측정값 건수 (사내와 다르면 확인)', """
        SELECT '확인|' || E.KD || '|' || E.SH || '|사내 ' || E.CN || '|여기 ' || NVL(S.CN,0) FROM (
        {1}) E LEFT JOIN (SELECT 'COL' KD, SHEET_NAME SH, COUNT(*) CN FROM {0}.SCM_MST_SHEET_COLUMNS WHERE PROGRAM_ID = '{2}' GROUP BY SHEET_NAME
        UNION ALL SELECT 'MEA', SHEET_NAME, COUNT(*) FROM {0}.SCM_MST_SHEET_MEASURE WHERE PROGRAM_ID = '{2}' GROUP BY SHEET_NAME) S ON S.KD = E.KD AND S.SH = E.SH WHERE NVL(S.CN,0) <> E.CN""".format(OWNER, union([(a, s or '/', int(n)) for a, s, n in f['sheet'][:150]], ['KD', 'SH', 'CN']), sid),
            row='건수가 사내와 다른 시트 1개. 칸 순서 = 확인|COL 컬럼 또는 MEA 측정값|시트|사내 건수|여기 건수'))
    b.append(chk('9', '메뉴 등록과 버튼 권한', "SELECT CASE WHEN M.CN = 0 THEN '이상' ELSE '정보' END || '|메뉴 ' || M.CN || '건(사내 {2})|그룹 버튼 권한 ' || G.CN || '건(사내 {3})' FROM (SELECT COUNT(*) CN FROM {0}.SCM_ADM_MNU_M WHERE MNU_ID = '{1}') M"
                 " CROSS JOIN (SELECT COUNT(*) CN FROM {0}.SCM_ADM_USER_GR_MNU_BTN_MPG_M WHERE MNU_ID = '{1}') G".format(OWNER, sid, f['menu'], f['btncd']),
                 row='항상 1행. 칸 순서 = 메뉴 0건이면 이상, 아니면 정보|메뉴 건수(사내 건수)|그룹 버튼 권한 건수(사내 건수)'))
    return '\n\n'.join(b)


# ---------------------------------------------------------------- 조회 재실행
def perf_mod():
    sys.path.insert(0, os.path.join(TOOLS, 'Analysis', 'perf_check'))
    import perf_check
    return perf_check


def strip_code(s):
    return re.sub(r"--[^\n]*|/\*.*?\*/", ' ', s, flags=re.S)


def proc_map(f, pkg, loader=None):
    """패키지 본문의 프로시저, 함수별 원문(주석 제외). {이름: 원문}"""
    pm = f.setdefault('_pm', {})
    if pkg not in pm:
        s = f['text'].get((pkg, 'PACKAGE BODY'))
        if s is None:
            s = loader(pkg, 'PACKAGE BODY') if loader else ''
        s = strip_code(s or ''); ms = list(re.finditer(r'(?im)^\s*(?:PROCEDURE|FUNCTION)\s+"?(\w+)"?', s)); d = {}
        for k, m in enumerate(ms):
            d[m.group(1).upper()] = d.get(m.group(1).upper(), '') + s[m.start():ms[k + 1].start() if k + 1 < len(ms) else len(s)]
        pm[pkg] = d
    return pm[pkg]


def proc_body(f, full):
    pn, nm = full.split('.')
    return proc_map(f, pn).get(nm.upper(), '')


def commit_risk(f, full, loader=None):
    """부르는 프로시저까지 따라가 COMMIT 이 있으면 그 이름. 독립 트랜잭션(로그 기록)은 제외(2026-11-25 14:07 저장 재실행 사고)"""
    sa = {n for n, t in f.get('deps', []) if t in ('PROCEDURE', 'FUNCTION')} | {k[0] for k in f['text'] if k[1] in ('PROCEDURE', 'FUNCTION')}
    pkgs = {n for n, t in f.get('deps', []) if t == 'PACKAGE'} | {k[0] for k in f['text'] if k[1] == 'PACKAGE BODY'}
    todo, seen = [tuple(full.split('.'))], set()
    while todo:
        nd = todo.pop()
        if nd in seen or len(seen) > 400:
            continue
        seen.add(nd)
        if len(nd) == 2:
            b = proc_map(f, nd[0], loader).get(nd[1], '')
        else:
            sc = f.setdefault('_sa', {})
            if nd[0] not in sc:
                tx = f['text'].get((nd[0], 'PROCEDURE')) or f['text'].get((nd[0], 'FUNCTION')) or (loader(nd[0], None) if loader else '')
                sc[nd[0]] = strip_code(tx or '')
            b = sc[nd[0]]
        up = b.upper()
        if re.search(r'\bCOMMIT\b', up) and 'AUTONOMOUS_TRANSACTION' not in up:
            return '.'.join(nd)
        words = set(re.findall(r'[A-Z][A-Z0-9_$#]+', up))
        if len(nd) == 2:
            todo += [(nd[0], x) for x in words & set(proc_map(f, nd[0], loader)) if x != nd[1]]
        todo += [(x,) for x in words & sa]
        todo += [(a, x) for a, x in re.findall(r'\b(\w+)\s*\.\s*(\w+)', up) if a in pkgs and a != nd[0]]
    return ''


def repro_targets(f, loader=None):
    """재실행 대상 = 조회 프로시저만(이름에 저장 낱말 없음, 본문에 COMMIT 과 DDL 없음, 2026-11-25 14:07 사고). 인자가 다른 최근 호출 2건까지"""
    pf = perf_mod()
    args = collections.OrderedDict()
    for p, o, ov, pos, an, io_, dt in f['args']:
        args.setdefault(p + '.' + o, collections.OrderedDict()).setdefault(ov, []).append((pos, an, io_, dt))
    wired_sel = {w[2].upper() for w in f['wired'] if w[2] and w[3] == 'PROC_SELECT'}
    wired_save = {w[2].upper() for w in f['wired'] if w[2] and w[3] == 'PROC_SAVE'}
    out, skip, cnt = [], [], collections.Counter(); seen = set(); tot = 0
    for seq, tx, ms, by in f['calls']:
        m = re.search(r'call\s+((PKG_\w+)\.(\w+))\s*\((.*)\)\s*\}?\s*$', tx or '', re.S | re.I)
        if not m:
            continue
        full = m.group(1).upper(); nm = m.group(3).upper()
        if full in wired_save:
            skip.append((full, '저장 프로시저')); continue
        ovs = args.get(full)
        if not ovs or len(ovs) != 1:
            continue
        al = list(ovs.values())[0]
        nrc = len([a for a in al if a[2] != 'IN' and a[3] == 'REF CURSOR'])
        body = proc_body(f, full)
        why = ('이름에 저장 낱말' if re.search(pf.WRITE_NAME, nm) else '조회 이름 아님' if full not in wired_sel and not re.search(r'GET|SEARCH|SELECT|_SEL', nm) else '본문 못 찾음' if not body else '본문에 COMMIT' if re.search(r'\bCOMMIT\b', body, re.I)
               else '커서 %d개' % nrc if not 0 < nrc <= MAX_RC else '본문에 DDL' if re.search(r"EXECUTE\s+IMMEDIATE\s+'\s*(TRUNCATE|CREATE|ALTER(?!\s+SESSION)|DROP)", body, re.I) else '')
        if not why:
            cr = commit_risk(f, full, loader); why = '부르는 %s 에 COMMIT' % cr if cr else ''
        if why:
            skip.append((full, why)); continue
        vals = pf.split_args(m.group(4))
        if len(vals) != len(al) or cnt[full] >= 2:
            continue
        ins = tuple(v for v, a in zip(vals, al) if a[2] == 'IN' and not re.match(r"^'\d{8}'$", v))
        if (full, ins) in seen:
            continue
        if out and tot + (ms or 0) > REPRO_MS:
            skip.append((full, '재실행 소요 합 %d초 초과' % (REPRO_MS // 1000))); continue
        tot += ms or 0
        seen.add((full, ins)); cnt[full] += 1
        out.append(dict(full=full, args=al, vals=vals, ms=ms, by=by or '', seq=seq))
        if len(out) >= 8:
            break
    return out, sorted(set(skip))


def repro_sql(f, targets):
    """호출마다 블록 1개(2026-12-01). 끝난 R 번호와 사용자는 세션의 CLIENT_INFO 에 두어, 멈춘 뒤 같은 접속에서 다시 실행하면 건너뜀. 접속이 끊겼으면 첫 블록 V_DONE 에 적음"""
    pf = perf_mod()
    calls = []
    for i, t in enumerate(targets):
        parts, outs, bad = [], [], ''
        for (pos, an, io_, dt), v in zip(t['args'], t['vals']):
            if io_ != 'IN':
                if dt == 'REF CURSOR':
                    outs.append('OUT RC%d' % (len([o for o in outs if 'RC' in o]) + 1))
                elif dt in ('NUMBER', 'FLOAT', 'BINARY_INTEGER', 'PLS_INTEGER'):
                    outs.append('%s VN' % ('OUT' if io_ == 'OUT' else 'IN OUT'))
                else:
                    outs.append('%s VS' % ('OUT' if io_ == 'OUT' else 'IN OUT'))
                parts.append("'%s => :%d'" % (an, len(outs)))
            elif v.startswith("'") and t['by'] and v[1:-1] == t['by']:
                parts.append("'%s => ' || U" % an)
            else:
                lit = pf.safe_lit(v)
                if len(lit) > 3000:
                    bad = '인자 %s 3000자 초과' % an
                parts.append(sq('%s => %s' % (an, lit)))
        nrc = len([o for o in outs if 'RC' in o])
        if bad:
            calls.append((i + 1, "    W('VQ|R%d|실행 못함|%s|%s');" % (i + 1, t['full'], bad), False)); continue
        label = ', '.join(v.strip("'") for v, a in zip(t['vals'], t['args']) if a[2] == 'IN')[:150].replace("'", "''").replace('&', '/').replace('?', '/').replace(':', ' ')
        calls.append((i + 1, """    IF INSTR(V_DONE, '%(i)d') > 0 THEN
        W('[끝남, 건너뜀] R%(i)d %(full)s');
        RETURN;
    END IF;
    W('== %(full)s (%(label)s) 사내 로그 %(ms)sms');
    T0 := DBMS_UTILITY.GET_TIME;
    BEGIN
        EXECUTE IMMEDIATE 'BEGIN %(own)s.%(full)s(' || %(parts)s || '); END;'
            USING %(outs)s;
%(reads)s
        W('VQ|R%(i)d|OK|%(full)s|' || NROW || '행|' || SEC || '초');
        FIN := TRUE;
    EXCEPTION
        WHEN OTHERS THEN
            FIN := SQLCODE <> -1013;
            SHOW_ERR('R%(i)d', '%(full)s', SQLERRM, DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || DBMS_UTILITY.FORMAT_ERROR_STACK);
    END;
    ROLLBACK;
    IF FIN THEN SAVE_STATE(V_DONE || '%(i)d'); END IF;""" % dict(full=t['full'], label=label, ms=t['ms'], own=OWNER, parts=" || ', ' || ".join(parts), outs=', '.join(outs), i=i + 1,
                        reads='        NROW := NULL;\n' + '\n'.join('        NROW := NROW || CASE WHEN NROW IS NOT NULL THEN \', \' END || READ_ALL(RC%d);' % (k + 1) for k in range(nrc))), True))
    users = [t['by'] for t in targets if t['by']]
    du = users[0] if users else '/'
    n_run = ''.join(str(i) for i, _, run in calls if run)
    key = 'VQ|%s|%s|' % (f['id'], hashlib.sha1('\n'.join(x for _, x, _ in calls).encode('utf-8')).hexdigest()[:6])
    c = dict(own=OWNER, sid=f['id'], ver=VER, du=du, key=key, all=n_run)
    # CLIENT_INFO(64바이트) = VQ|화면ID|호출 지문|끝난 R 번호|사용자
    state = """
    PROCEDURE SAVE_STATE(P_DONE VARCHAR2) IS
    BEGIN
        DBMS_APPLICATION_INFO.SET_CLIENT_INFO('%(key)s' || P_DONE || '|' || CASE WHEN LENGTHB(V_USER) <= 30 THEN V_USER END);
    END;

    PROCEDURE LOAD_STATE IS
        V_INFO VARCHAR2(64);
    BEGIN
        DBMS_APPLICATION_INFO.READ_CLIENT_INFO(V_INFO);
        IF V_INFO LIKE '%(key)s%%' THEN
            V_INFO := SUBSTR(V_INFO, LENGTH('%(key)s') + 1);
            V_DONE := SUBSTR(V_INFO, 1, INSTR(V_INFO, '|') - 1);
            V_USER := NVL(V_USER, SUBSTR(V_INFO, INSTR(V_INFO, '|') + 1));
        END IF;
    END;
""" % c
    w_proc = """
    PROCEDURE W(P VARCHAR2) IS
    BEGIN
        DBMS_OUTPUT.PUT_LINE(SUBSTR(P, 1, 8000));
    END;
"""
    first = """DECLARE
    V_USER VARCHAR2(50)  := NULL;
    V_DONE VARCHAR2(20)  := NULL; -- 접속이 끊긴 뒤 다시 실행할 때 로그에서 끝난 R 번호를 적음. 예 R1, R2 가 끝났으면 '12'
    V_SET  VARCHAR2(20)  := V_DONE;
""" + w_proc + state + """BEGIN
    LOAD_STATE;
    V_DONE := NVL(V_SET, V_DONE);
    IF V_USER IS NULL THEN
        SELECT MAX(CREATED_BY) KEEP (DENSE_RANK LAST ORDER BY LOG_ST_DTM) INTO V_USER FROM %(own)s.SCM_COM_SYS_LOG WHERE MNU_ID = '%(sid)s';
    END IF;
    SAVE_STATE(V_DONE);
    W('VQ|HEAD|%(sid)s|%(ver)s-REPRO|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || SYS_CONTEXT('USERENV','SERVICE_NAME') || '|' || USER || '|사용자 ' || NVL(V_USER, '%(du)s'));
END;
/
""" % c
    out = [first]
    for i, call, run in calls:
        if not run:
            out.append("BEGIN\n" + call.replace('    W(', '    DBMS_OUTPUT.PUT_LINE(') + "\nEND;\n/\n"); continue
        out.append("""DECLARE
    V_USER VARCHAR2(50);
    V_DONE VARCHAR2(20);
    FIN    BOOLEAN := FALSE;
    U      VARCHAR2(100);
    %(rcs)s
    VS     VARCHAR2(32767);
    VN     NUMBER;
    NROW   VARCHAR2(200);
    T0     NUMBER;
""" % dict(rcs=' '.join('RC%d SYS_REFCURSOR;' % (k + 1) for k in range(MAX_RC))) + w_proc + """
    FUNCTION SEC RETURN VARCHAR2 IS
    BEGIN
        RETURN TO_CHAR(ROUND((DBMS_UTILITY.GET_TIME - T0) / 100, 1), 'FM99990.0');
    END;

    FUNCTION READ_ALL(P_RC IN OUT SYS_REFCURSOR) RETURN NUMBER IS
        C INTEGER; N INTEGER; D DBMS_SQL.DESC_TAB2; V VARCHAR2(4000); K NUMBER := 0;
    BEGIN
        IF NOT P_RC%ISOPEN THEN RETURN 0; END IF;
        C := DBMS_SQL.TO_CURSOR_NUMBER(P_RC);
        DBMS_SQL.DESCRIBE_COLUMNS2(C, N, D);
        FOR I IN 1 .. N LOOP DBMS_SQL.DEFINE_COLUMN(C, I, V, 4000); END LOOP;
        WHILE DBMS_SQL.FETCH_ROWS(C) > 0 LOOP K := K + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(C);
        RETURN K;
    END;

    PROCEDURE SHOW_ERR(P_CODE VARCHAR2, P_PROC VARCHAR2, P_ERR VARCHAR2, P_BT VARCHAR2) IS
        V_OBJ VARCHAR2(130);
        V_LN  NUMBER;
    BEGIN
        W('VQ|' || P_CODE || '|이상|' || P_PROC || '|' || SEC || '초|' || REPLACE(SUBSTR(P_ERR, 1, 1500), CHR(10), ' '));
        W('VQ|' || P_CODE || '|정보|' || REPLACE(SUBSTR(P_BT, 1, 1500), CHR(10), ' '));
        V_OBJ := REGEXP_SUBSTR(P_BT, '"SCM_MGR[.]([A-Z0-9_$#]+)[."]', 1, 1, NULL, 1);
        V_LN := TO_NUMBER(REGEXP_SUBSTR(P_BT, '"SCM_MGR[.][^"]+",[^0-9]*([0-9]+)', 1, 1, NULL, 1));
        FOR R IN (SELECT TYPE, LINE, TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = V_OBJ AND TYPE IN ('PACKAGE BODY','PROCEDURE','FUNCTION') AND LINE BETWEEN V_LN - 3 AND V_LN + 6 ORDER BY LINE)
        LOOP
            W('  ' || V_OBJ || ' ' || R.LINE || ' ' || RTRIM(SUBSTR(R.TEXT, 1, 180), CHR(10) || CHR(13)));
        END LOOP;
    END;
""" + state + """BEGIN
    LOAD_STATE;
    U := DBMS_ASSERT.ENQUOTE_LITERAL(REPLACE(NVL(V_USER, '%(du)s'), '''', ''''''));
""" % c + call + "\nEND;\n/\n")
    # 끝 줄은 재실행 대상이 다 끝났을 때만. 취소한 호출이 있으면 상태를 남겨 그 번호만 다시 실행
    out.append("""DECLARE
    V_USER VARCHAR2(50);
    V_DONE VARCHAR2(20);
    V_LEFT VARCHAR2(20);
""" + w_proc + state + """BEGIN
    ROLLBACK;
    LOAD_STATE;
    V_LEFT := TRANSLATE('%(all)s', 'x' || V_DONE, 'x');
    IF V_LEFT IS NULL THEN
        DBMS_APPLICATION_INFO.SET_CLIENT_INFO(NULL);
        W('VQ|END|재실행 끝');
    ELSE
        W('[남음] R 번호 ' || V_LEFT || '. 이 파일을 다시 실행');
    END IF;
END;
/
""" % c)
    return '\n'.join(out)


# ---------------------------------------------------------------- 실행 확인
def run_blocks(db, text, guard=True):
    """파일을 사내에서 실행. (출력 줄, 오류 목록, 초). 끝에 ROLLBACK. 저장 프로시저 COMMIT 은 세션에서 막음"""
    sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))
    import run_sql
    c = db.cx.cursor(); c.callproc('DBMS_OUTPUT.ENABLE', [None])
    out, err = [], []; t0 = time.time()
    try:
        db.cx.call_timeout = 150000
    except Exception:
        pass
    c.callproc('DBMS_APPLICATION_INFO.SET_CLIENT_INFO', [''])  # 앞 실행의 끝난 R 번호를 지움(다시 잴 때 건너뛰지 않게)
    c.execute('ALTER SESSION %s COMMIT IN PROCEDURE' % ('DISABLE' if guard else 'ENABLE'))
    try:
        for kind, s in run_sql.split_script(text, {}):
            t1 = time.time()
            try:
                c.execute(s)
                if c.description:
                    c.fetchmany(200)
            except Exception as e:
                err.append('%s : %s' % (re.sub(r'\s+', ' ', s)[:70], db.mask(str(e)).splitlines()[0][:300]))
            lv, sv = c.var(str), c.var(int)
            try:
                while True:
                    c.callproc('DBMS_OUTPUT.GET_LINE', (lv, sv))
                    if sv.getvalue() != 0:
                        break
                    out.append(lv.getvalue() or '')
            except Exception as e:
                err.append('DBMS_OUTPUT : ' + db.mask(str(e)).splitlines()[0][:200])
            if time.time() - t1 > 5:
                db.slow.append('문장 %.1f초 %s' % (time.time() - t1, re.sub(r'\s+', ' ', s)[:50]))
    finally:
        db.cx.rollback()
        try:
            c.execute('ALTER SESSION ENABLE COMMIT IN PROCEDURE')
        except Exception:
            pass
    return out, err, time.time() - t0


def parse_vq(lines):
    rows = []
    for l in lines:
        m = re.search(r'VQ\|([^|]+)\|(.*)$', l.rstrip())
        if m:
            rows.append((m.group(1), m.group(2).split('|')))
    return rows


def last_run(body):
    """이어 쓴 로그(SPOOL APPEND)에서 마지막 실행만 남김. 같은 화면, 종류, DB 의 앞 실행이 끝 줄까지 갔으면 버리고, 멈춘 실행은 이어 붙이되 같은 R 번호는 뒤 결과만"""
    tag, done, seen, key, code = [], set(), {}, None, ''
    for l in body.splitlines():
        m = re.search(r'VQ\|([^|]+)\|(.*)$', l.rstrip())
        if m:
            code = m.group(1)
            if code == 'HEAD':
                key = tuple(m.group(2).split('|')[:4])
                if key in done:
                    tag = [x for x in tag if x[0] != key]; done.discard(key)
                seen[key] = set()
            elif code == 'END' and key:
                done.add(key)
            elif key and re.match(r'R\d', code) and code not in seen[key]:
                tag = [x for x in tag if x[:2] != (key, code)]; seen[key].add(code)
        tag.append((key, code, l))
    return '\n'.join(x[2] for x in tag)


def lint_f5(text):
    """클라우드 전체 F5 기준: 바인드(문자열 밖), 치환 변수, 탭"""
    bad = []
    body = re.sub(r"q'~.*?~'", "''", text, flags=re.S)
    body = re.sub(r"'(?:[^']|'')*'", "''", body)
    body = re.sub(r'--[^\n]*', '', body)
    if re.search(r'(?<![:\w]):[A-Za-z0-9_]+', body):
        bad.append('문자열 밖 바인드 변수')
    if re.search(r'&\w', text):
        bad.append('치환 변수 기호')
    if '\t' in text:
        bad.append('탭 문자')
    return bad


def write_if_changed(path, body, head, spool=''):
    """본문과 머리 판이 앞 판과 같으면 앞 파일을 그대로 씀. (경로, 새로 씀 여부, 지문). spool = 빈 값(새로 씀), APPEND(이어 씀), None(SPOOL 없음)"""
    h = hashlib.sha1((HEAD_VER + '\n' + body).encode('utf-8')).hexdigest()[:12]
    d, base = os.path.split(path)
    os.makedirs(d, exist_ok=True)
    stem = re.sub(r'_\d{8}(_\d{4})?\.sql$', '', base)
    for p in sorted(glob.glob(os.path.join(d, stem + '_*.sql')), key=os.path.getmtime, reverse=True):
        if ('-- 본문 지문 ' + h) in read_text(p)[:3000]:
            return p, False, h
    if os.path.exists(path):
        path = path[:-4] + now('_%H%M') + '.sql'
    pre = 'SET DEFINE OFF\nSET SERVEROUTPUT ON SIZE UNLIMITED\n'
    if spool is not None:
        pre += 'SET ECHO OFF\nSET FEEDBACK OFF\nSET LINESIZE 32767\nSET TRIMSPOOL ON\nSPOOL %s\n' % ('%s%s.log %s' % (CLOUD_SPOOL_DIR, os.path.basename(path)[:-4], spool)).strip()
    tail = '' if spool is None else '\nSPOOL OFF\n'
    io.open(path, 'w', encoding='utf-8', newline='\n').write(head.rstrip() + '\n-- 본문 지문 ' + h + '\n' + pre + '\n' + body.rstrip('\n') + '\n' + tail)
    return path, True, h


def baseline(rows):
    """코드별 사내 결과 한 줄"""
    by = collections.OrderedDict()
    for c, v in rows:
        if c in ('HEAD', 'END'):
            continue
        by.setdefault(c, collections.Counter())[v[0]] += 1
    return by


def make_sqlerror(db, sid, text='', days=30, run=True):
    t0 = time.time(); r = dict(kind='sqlerror', files=[], notes=[], rows=[])
    f = facts(db, sid); r['facts_sec'] = round(time.time() - t0, 1)
    d = os.path.join(ROOT, 'Doc', 'verify', sid); day = now('%Y%m%d')
    items = []
    body = HARNESS.replace('@@SID@@', sid).replace('@@VER@@', VER).replace('@@BODY@@', check_body(f, days))
    items.append(('CHECK', 'CLOUD_VQ_CHECK_%s_%s.sql' % (sid, day), body, '로그 오류, 객체, 원문, 컬럼, 권한, 버튼 연결, 인자 등록 비교. 조회만 함'))
    def load(n, ty):
        return ''.join(x[0] for x in db.rows('src ' + n, "SELECT TEXT FROM ALL_SOURCE WHERE OWNER = :o AND NAME = :n AND TYPE IN (%s) ORDER BY TYPE, LINE" % (sq(ty) if ty else "'PROCEDURE','FUNCTION'"), o=OWNER, n=n))
    tg, skip = repro_targets(f, load)
    if tg:
        items.append(('REPRO', 'CLOUD_VQ_REPRO_%s_%s.sql' % (sid, day), repro_sql(f, tg), '화면과 같은 인자로 조회 프로시저 %d회 실행. 끝에 ROLLBACK' % len(tg)))
    else:
        r['notes'].append('재실행 파일 없음. 최근 사내 호출 로그 %d행 범위에 조회 호출 표본이 없음' % LOG_ROWS)
    for full, why in skip:
        r['notes'].append('재실행 제외 %s (%s)' % (full, why))
    if f['missing_here']:
        r['notes'].append('사내에 없는 연결 프로시저 %s' % ', '.join(f['missing_here']))
    for typ, name, bd, desc in items:
        head = '-- %s %s (%s)\n-- 실행 계정 SCM_MGR, 클라우드에서 전체 F5. 결과 = 같은 이름의 .log 파일(SPOOL)을 회신. SPOOL 을 못 쓰는 도구는 DBMS_OUTPUT 의 VQ 줄 전체를 회신\n-- 원천 사내 ZIOUI1 조회 %s\n' % (sid, 'SQL ERROR 확인 쿼리' if typ == 'CHECK' else '조회 재실행 쿼리', desc, f['at'])
        if typ == 'CHECK':
            head += '-- 첫 블록 [1] = 화면 오류 1건 1행(발생 시각, 사용자, 시트, 버튼, 오류 원문, 화면이 보낸 값). [1-1] = 같은 오류 문구 종류별 건수. 블록마다 앞 주석 \'결과 1행 = \' 에 행 뜻과 칸 순서\n'
        if typ == 'REPRO':
            head += '-- 멈췄으면 이 파일을 다시 실행. 같은 접속이면 끝난 R 번호를 건너뜀. 접속이 끊겼으면 첫 블록 V_DONE 에 끝난 R 번호를 적음. 로그는 이어 씀\n'
        p, fresh, h = write_if_changed(os.path.join(d, name), bd, head, 'APPEND' if typ == 'REPRO' else '')
        lint = lint_f5(bd)
        rec = os.path.join(VQ_DIR, 'verify', '%s_%s.json' % (sid, h))
        v = None
        if not run:  # 사용자 지시 R332(2026-12-01 '실행하지 말고 쿼리만 제공') = --no-run 이면 사내 실행 생략
            r['files'].append(dict(type=typ, path=p, desc=desc, reused=False, at='미실행', sec=0, err=[], lint=lint, rows=[], norun=True))
            continue
        if not fresh and os.path.exists(rec):
            v = json.load(io.open(rec, encoding='utf-8'))
            if v.get('err'):
                v = None
        if not v:
            out, err, sec = run_blocks(db, read_text(p))
            hit = [x for c, x in parse_vq(out) if any('ORA-00034' in y for y in x)]
            if hit:  # 독립 트랜잭션 로그 프로시저 때문이면(COMMIT 검사 통과한 대상) 막지 않고 다시 잼. 그 밖이면 재실행 파일을 주지 않음
                if any('SYS_LOG' in y for x in hit for y in x):
                    out, err, sec = run_blocks(db, read_text(p), guard=False)
                else:
                    os.remove(p); r['notes'].append('재실행 파일 없음. 조회 중 COMMIT 시도'); continue
            v = dict(at=now(), sec=round(sec, 1), err=err, rows=parse_vq(out), out=out[:400])
            os.makedirs(os.path.dirname(rec), exist_ok=True)
            json.dump(v, io.open(rec, 'w', encoding='utf-8'), ensure_ascii=False)
            reused = False
        else:
            reused = True
        rows = [(c, x) for c, x in v['rows']]
        ended = any(c == 'END' for c, _ in rows)
        r['files'].append(dict(type=typ, path=p, desc=desc, reused=reused, at=v['at'], sec=v['sec'], err=v['err'] + ([] if ended else ['끝 줄(VQ|END) 없음']), lint=lint, rows=rows))
        r['rows'] += rows
    if len(r['files']) > 1:
        head = '-- %s SQL ERROR 일괄 실행(%s 순서)\n-- 실행 계정 SCM_MGR. 아래 파일을 같은 폴더에 두고 이 파일을 실행. 결과 = 파일별 .log 를 회신\n' % (sid, ', '.join(x['type'] for x in r['files']))
        p, fresh, h = write_if_changed(os.path.join(d, 'CLOUD_VQ_RUN_%s_%s.sql' % (sid, day)), ''.join('@@%s\n' % os.path.basename(x['path']) for x in r['files']), head, None)
        r['files'].insert(0, dict(type='RUN', path=p, desc='CHECK, REPRO 일괄 실행', reused=not fresh, at=now(), sec=0, err=[], lint=[], rows=[]))
    sd = os.path.join(VQ_DIR, 'src', sid); os.makedirs(sd, exist_ok=True)
    for (n, t), tx in f['text'].items():
        if n in f['own']:
            io.open(os.path.join(sd, '%s.%s.sql' % (n, t.replace(' ', '_'))), 'w', encoding='utf-8', newline='').write(tx)
    r['facts'] = dict(at=f['at'], own=[(o[0], o[1], o[2], o[3]) for o in f['roots'] if o[0] in f['own']], deps=len(f['deps']), cols=sum(len(v) for v in f['cols'].values()), wired=len(f['wired']), calls=len(f['calls']), src=rel(sd))
    r['sec'] = round(time.time() - t0, 1)
    return r


def make_user(db, user, days=30, run=True):
    t0 = time.time(); r = dict(kind='user', files=[], notes=[], rows=[])
    if not re.match(r'^[A-Za-z][A-Za-z0-9_.]{2,29}$', user or ''):
        raise InputError('사용자 ID 를 요청 글에서 찾지 못함. --user 로 지정')
    for tpl, desc in USER_TPL:
        src = os.path.join(COMMON, tpl); tx = read_text(src).replace("'%s'" % TPL_USER, sq(user)).replace('SYSDATE - 30', 'SYSDATE - %d' % days)
        base = tpl.replace('20261123.sql', '%s_%s.sql' % (re.sub(r'\W', '_', user).upper(), now('%Y%m%d')))
        p = os.path.join(COMMON, base)
        same = os.path.exists(p) and read_text(p) == tx
        if not same:
            io.open(p, 'w', encoding='utf-8', newline='\n').write(tx)
        if not run:
            r['files'].append(dict(type='USER', path=p, desc='사용자 %s 의 %s (최근 %d일)' % (user, desc, days), reused=same, at='미실행', sec=0, err=[], lint=[], rows=[], norun=True))
            continue
        out, err, sec = run_blocks(db, tx)
        r['files'].append(dict(type='USER', path=p, desc='사용자 %s 의 %s (최근 %d일)' % (user, desc, days), reused=same, at=now(), sec=round(sec, 1), err=err, lint=[], rows=[]))
    r['sec'] = round(time.time() - t0, 1)
    return r


def make_perf(db, sid, kind='ui'):
    """perf_check.py 에 맡김. 패키지 최종 변경 시각과 생성기보다 새 판이 있고 실행 확인이 끝났으면 그 판을 다시 씀(7일 안)"""
    t0 = time.time(); r = dict(kind='perf', files=[], notes=[], rows=[])
    pf = perf_mod(); d = pf.out_dir('perfui' if kind == 'ui' else 'perfbatch', sid)
    ddl = db.rows('ddl', "SELECT TO_CHAR(MAX(LAST_DDL_TIME),'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER = :o AND OBJECT_NAME LIKE :p ESCAPE '!'", o=OWNER, p='PKG!_' + sid + '%')[0][0] if kind == 'ui' else None
    tool = os.path.getmtime(pf.__file__)

    def latest():
        fs = sorted([p for p in glob.glob(os.path.join(d, '*.sql')) if not os.path.basename(p).startswith('_')], key=os.path.getmtime, reverse=True)
        return fs[0] if fs else None

    def ver_ok(p):
        vs = sorted(glob.glob(os.path.join(d, '*검증*.txt')), key=os.path.getmtime, reverse=True)
        return bool(vs) and os.path.getmtime(vs[0]) >= os.path.getmtime(p) and not re.search(r'\[FAIL\]|실패 [1-9]|오류 [1-9]', read_text(vs[0]))
    p = latest()
    if kind == 'ui' and p and ddl and os.path.getmtime(p) > tool and time.time() - os.path.getmtime(p) < 7 * 86400 and datetime.datetime.fromtimestamp(os.path.getmtime(p)).strftime('%Y-%m-%d %H:%M:%S') > ddl and ver_ok(p):
        r['files'].append(dict(type='PERF', path=p, desc='화면 속도 점검. 기존 판 다시 사용(패키지 최종 변경 %s)' % ddl, reused=True, at=datetime.datetime.fromtimestamp(os.path.getmtime(p)).strftime('%Y-%m-%d %H:%M:%S'), sec=0, err=[], lint=[], rows=[]))
        r['sec'] = round(time.time() - t0, 1); return r
    log = []
    env = dict(os.environ, PYTHONIOENCODING='utf-8', PYTHONDONTWRITEBYTECODE='1')
    for a, lim in ((['ui' if kind == 'ui' else 'batch', '--module', sid], 120), (['verify', '--module', sid, '--kind', kind], 300)):
        t1 = time.time()
        try:
            x = subprocess.run([sys.executable, '-u', pf.__file__] + a, capture_output=True, env=env, timeout=lim)
            o = x.stdout.decode('utf-8', 'replace') + x.stderr.decode('utf-8', 'replace'); rc = x.returncode
        except subprocess.TimeoutExpired:
            o, rc = '%d초 제한 초과' % lim, 124
        log.append((a[0], rc, round(time.time() - t1, 1), o))
        if rc != 0:
            break
    p = latest()
    err = ['%s 종료 코드 %d %s' % (a, rc, ' / '.join(o.strip().splitlines()[-3:])[:400]) for a, rc, s, o in log if rc != 0]
    r['notes'] += ['%s %.1f초' % (a, s) for a, rc, s, o in log] + [l.strip()[:160] for a, rc, s, o in log for l in o.splitlines() if l.startswith('[SLOW]')][:5]
    if p and os.path.getmtime(p) >= t0 - 1:
        r['files'].append(dict(type='PERF', path=p, desc='속도 점검 쿼리', reused=False, at=now(), sec=round(time.time() - t0, 1), err=err, lint=[], rows=[]))
    else:
        r['notes'] += err or ['생성 파일 없음']
        r['failed'] = True
    r['sec'] = round(time.time() - t0, 1)
    return r


def make_data(db, sid):
    """데이터 이상 요청은 원인 문장이 화면마다 달라 쿼리를 만들지 않음. 조사에 쓸 자료를 한 파일로 모음"""
    t0 = time.time(); r = dict(kind='data', files=[], notes=[], rows=[])
    f = facts(db, sid); d = os.path.join(VQ_DIR, 'src', sid); os.makedirs(d, exist_ok=True)
    tabs = [n for n, t in f['deps'] if t == 'TABLE']
    keys = collections.defaultdict(list)
    for t, n, ty, c in db.rows('keys', "SELECT C.TABLE_NAME, C.CONSTRAINT_NAME, C.CONSTRAINT_TYPE, LISTAGG(L.COLUMN_NAME, ', ') WITHIN GROUP (ORDER BY L.POSITION) FROM ALL_CONSTRAINTS C JOIN ALL_CONS_COLUMNS L ON L.OWNER = C.OWNER AND L.CONSTRAINT_NAME = C.CONSTRAINT_NAME "
                               "WHERE C.OWNER = :o AND C.CONSTRAINT_TYPE IN ('P','U') AND C.TABLE_NAME IN (%s) GROUP BY C.TABLE_NAME, C.CONSTRAINT_NAME, C.CONSTRAINT_TYPE" % inl(tabs), o=OWNER):
        keys[t].append('%s(%s)' % (ty, c))
    L = ['# %s 조사 자료' % sid, '', '원천 사내 ZIOUI1 조회 %s' % f['at'], '', '## 패키지']
    for o in f['roots']:
        L.append('- %s %s %s, 최종 변경 %s' % o)
    for (n, t), tx in f['text'].items():
        if n in f['own']:
            p = os.path.join(d, '%s.%s.sql' % (n, t.replace(' ', '_'))); io.open(p, 'w', encoding='utf-8', newline='').write(tx)
            L.append('- 원문 %s' % link(p))
    L += ['', '## 버튼 연결'] + ['- %s / %s : %s (%s)' % w for w in f['wired']]
    L += ['', '## 최근 화면 호출'] + ['- %s, %sms, %s' % (tx[:300].replace('\n', ' '), ms, by) for _s, tx, ms, by in f['calls'][:10]]
    L += ['', '## 참조 테이블과 키'] + ['- %s : %s' % (t, ', '.join(keys[t]) or 'PK, UNIQUE 없음') for t in tabs]
    L += ['', '## 참조 뷰, 함수'] + ['- %s %s' % (t, n) for n, t in f['deps'] if t in ('VIEW', 'FUNCTION', 'PROCEDURE')]
    p = os.path.join(d, 'FACTS.md'); io.open(p, 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')
    r['files'].append(dict(type='FACTS', path=p, desc='패키지 원문, 버튼 연결, 최근 호출, 참조 테이블 %d개와 키' % len(tabs), reused=False, at=now(), sec=round(time.time() - t0, 1), err=[], lint=[], rows=[]))
    r['sec'] = round(time.time() - t0, 1)
    return r


# ---------------------------------------------------------------- 회신 해석
def reply_source(text):
    """회신 글이 가리키는 파일(다운로드 폴더, 프로젝트) 전부. 글에 적힌 순서로 읽어 이어 붙임.
    반환 (파일 경로 목록, 본문). 파일이 없으면 ([], 붙여 넣은 글 자체)"""
    ps = []
    for m in re.findall(r'[\w가-힣()\-\[\]. ]*?[\w가-힣()\-]+\.(?:txt|log|csv|lst|out|md|html|htm|xlsx)', text or '', re.I):
        hit = ''
        for nm in (m.strip(), m.strip().split(' ')[-1]):
            for d in (DOWNLOADS, ROOT):
                p = os.path.join(d, nm)
                if os.path.isfile(p):
                    hit = p
                    break
            if hit:
                break
        if hit and os.path.abspath(hit) not in [os.path.abspath(x) for x in ps]:
            ps.append(hit)
    if not ps:
        return [], text or ''
    return ps, '\n'.join(read_reply(p).rstrip('\n') for p in ps) + '\n'


def vq_lines(rows):
    """표 행(칸 목록)에서 VQ 줄만 뽑음. 칸 안의 VQ| 줄은 그대로, 첫 칸이 VQ 인 행은 칸을 | 로 이음"""
    out = []
    for cells in rows:
        cells = [('' if c is None else str(c)).strip() for c in cells]
        if cells and cells[0] == 'VQ' and len(cells) > 1:
            out.append('|'.join(cells))
            continue
        for c in cells:
            out += [l.strip() for l in c.splitlines() if 'VQ|' in l]
    return out


def html_rows(tx):
    """HTML 을 행 목록으로. 표(tr/td)는 칸 단위, 나머지는 줄 단위"""
    import html as _h
    tx = re.sub(r'(?is)<(script|style)\b.*?</\1>', '', tx)
    rows = []
    for k, part in enumerate(re.split(r'(?is)(<tr\b.*?</tr>)', tx)):
        if k % 2:
            rows.append([_h.unescape(re.sub(r'(?s)<[^>]+>', '', re.sub(r'(?i)<br\s*/?>', '\n', c)))
                         for c in re.findall(r'(?is)<t[dh]\b[^>]*>(.*?)</t[dh]>', part)])
        else:
            part = re.sub(r'(?i)<br\s*/?>|</(p|div|pre|li|h\d)>', '\n', part)
            rows += [[l] for l in _h.unescape(re.sub(r'(?s)<[^>]+>', '', part)).splitlines()]
    return rows


def read_reply(p):
    """회신 파일 본문. html, htm, xlsx 는 VQ 줄만 뽑아 글과 같은 해석에 넣음"""
    ext = os.path.splitext(p)[1].lower()
    if ext in ('.html', '.htm'):
        return '\n'.join(vq_lines(html_rows(read_text(p)))) + '\n'
    if ext == '.xlsx':
        import openpyxl
        wb = openpyxl.load_workbook(p, read_only=True, data_only=True)
        rows = [list(r) for ws in wb.worksheets for r in ws.iter_rows(values_only=True)]
        wb.close()
        return '\n'.join(vq_lines(rows)) + '\n'
    return read_text(p)


def row_kind(code, v):
    """VQ 줄이 나온 파일 종류. HEAD 는 판 이름, END 는 끝 문구, 나머지는 R 번호로 구분"""
    if code == 'HEAD':
        return 'REPRO' if len(v) > 1 and v[1].endswith('-REPRO') else 'CHECK'
    if code == 'END':
        return 'REPRO' if v and v[0].startswith('재실행') else 'CHECK'
    return 'REPRO' if re.match(r'R\d', code) else 'CHECK'


def reply_runs(body, sid=''):
    """회신 줄을 파일 종류(CHECK, REPRO), DB 별로 묶음. HEAD 와 END 를 짝지음. 종류가 다른 줄과 HEAD 앞의 줄은 머리 줄 없는 묶음에 넣음"""
    runs, cur = collections.OrderedDict(), None
    for l in body.splitlines():
        m = re.search(r'VQ\|([^|]+)\|(.*)$', l.rstrip())
        if not m:
            k = re.match(r'\s*\[끝남, 건너뜀\] (R\d+)', l)
            if k and cur and cur['kind'] == 'REPRO':
                cur['skip'].append(k.group(1))
            continue
        c, v = m.group(1), m.group(2).split('|')
        kind = row_kind(c, v)
        if c == 'HEAD':
            key = (v[0], kind, '/'.join(v[2:4]))
            cur = runs.setdefault(key, dict(id=v[0], kind=kind, db=key[2], head=True, end=False, rows=[], skip=[]))
            continue
        x = cur
        if not cur or cur['kind'] != kind:
            x = runs.setdefault((sid, kind, ''), dict(id=sid, kind=kind, db='', head=False, end=False, rows=[], skip=[]))
        if c == 'END':
            x['end'] = True
        else:
            x['rows'].append((c, v))
    return list(runs.values())


def sent_files(sid, src=''):
    """보낸 파일 {종류: {path, hash, codes, at, why}}. 실행 기록(runs.jsonl)의 마지막 생성분. 회신 파일 이름이 보낸 파일 이름이면 그 파일이 든 생성분.
    기록이 없으면 Doc/verify/<ID> 의 마지막 파일. codes = 사내 결과 코드(None = 사내 결과 기록 없음)"""
    sets, d = [], os.path.join(ROOT, 'Doc', 'verify', sid)
    if os.path.isfile(RUNS):
        for l in read_text(RUNS).splitlines():
            try:
                x = json.loads(l)
            except ValueError:
                continue
            fs = {m.group(1): os.path.join(ROOT, p) for p in x.get('files', []) for m in [re.match(r'CLOUD_VQ_(CHECK|REPRO)_', os.path.basename(p))] if m}
            if x.get('id') == sid and fs:
                sets.append(fs)
    stem = re.sub(r'\.[A-Za-z]+$', '', os.path.basename(src or ''))
    hit = [fs for fs in sets if any(os.path.basename(p)[:-4] == stem for p in fs.values())]
    fs = (hit or sets)[-1] if sets else {}
    if not fs:
        for k in ('CHECK', 'REPRO'):
            ps = sorted(glob.glob(os.path.join(d, 'CLOUD_VQ_%s_%s_*.sql' % (k, sid))), key=os.path.getmtime)
            if ps:
                fs[k] = ps[-1]
    out = collections.OrderedDict()
    for k in ('CHECK', 'REPRO'):
        if k not in fs:
            continue
        e = out[k] = dict(path=fs[k], hash='', codes=None, at='', why='')
        if not os.path.isfile(fs[k]):
            e['why'] = '보낸 파일 없음'; continue
        m = re.search(r'^-- 본문 지문 ([0-9a-f]{12})', read_text(fs[k])[:3000], re.M)
        e['hash'] = m.group(1) if m else ''
        rec = os.path.join(VQ_DIR, 'verify', '%s_%s.json' % (sid, e['hash']))
        if not m or not os.path.isfile(rec):
            e['why'] = '사내 결과 기록 없음'; continue
        try:
            v = json.loads(read_text(rec))
            e['codes'] = list(collections.OrderedDict((c, 1) for c, _ in v['rows'] if c not in ('HEAD', 'END')))
            e['at'] = v.get('at', '')
            if v.get('err') or not any(c == 'END' for c, _ in v['rows']):
                e['why'] = '사내 실행이 끝까지 가지 않아 사내 결과에 있는 코드만 비교함'
        except (ValueError, KeyError, TypeError):
            e['why'] = '사내 결과 기록을 읽지 못함'
    return out


def check_reply(sid, a, src=''):
    """보낸 파일의 항목과 회신 항목 비교. 파일별 {id, kind, db, state, n, total, missing, skip, note}. state = 끝남 | 끝나지 않음 | 회신 없음"""
    out, sent = [], {}

    def add(i, kind, db, run):
        if i not in sent:
            sent[i] = sent_files(i, src) if i else {}
        e = sent[i].get(kind)
        got = {c for c, _ in run['rows']} if run else set()
        note = [] if not run or run['head'] else ['머리 줄(VQ|HEAD) 없음']
        if not e:
            note.append('보낸 파일 기록 없음. 항목 비교 못함')
        elif e['why']:
            note.append(e['why'] + ('' if e['codes'] is not None else '. 항목 비교 못함'))
        codes = e['codes'] if e and e['codes'] is not None else None
        out.append(dict(id=i, kind=kind, db=db, state='회신 없음' if not run else '끝남' if run['end'] else '끝나지 않음', n=len(got), total=None if codes is None else len(codes),
                        missing=[c for c in codes or [] if c not in got], skip=[c for c in (run['skip'] if run else []) if c not in got],
                        extra=[] if codes is None else sorted(got - set(codes)), note=note, sent=os.path.basename(e['path']) if e else '', at=e['at'] if e else ''))
    for x in a['runs']:
        add(x['id'], x['kind'], x['db'], x)
    seen = list(collections.OrderedDict(((x['id'], x['db']), 1) for x in a['runs'] if x['head'])) or [(sid, '')]
    if sid and sid not in {i for i, _ in seen}:
        seen.append((sid, ''))
    for i, db in seen:
        for kind in (sent_files(i, src) if i else {}):
            if not any(x['id'] == i and x['kind'] == kind and x['db'] in (db, '') for x in a['runs']):
                add(i, kind, db, None)
    return out


def md_check(rows):
    """파일별 끝남 여부와 없는 항목"""
    L = []
    for x in rows:
        nm = ' '.join(y for y in (x['id'], x['kind'], x['db'] and '(%s)' % x['db']) if y)
        t = '- %s 파일: %s' % (nm, {'끝남': '끝 줄 있음', '끝나지 않음': '끝나지 않음(끝 줄 없음)', '회신 없음': '회신 없음'}[x['state']])
        if x['total'] is not None:
            t += '. 보낸 항목 %d개 중 회신 %d개' % (x['total'], x['total'] - len(x['missing']))
            t += ', 없는 항목 %d개%s' % (len(x['missing']), ': ' + ', '.join(x['missing']) if x['missing'] else '')
        for y in ([('앞 실행에서 끝나 건너뛴 항목(결과 줄 없음) ' + ', '.join(x['skip']))] if x['skip'] else []) + ([('사내 결과에 없던 항목 ' + ', '.join(x['extra']))] if x['extra'] else []) + x['note']:
            t += '. ' + y
        L.append(t)
    return L


def reply_xlsx(sid, md, r):
    """회신 글을 Excel 로 저장. 시트 = 회신 해석(글 그대로), 파일별 확인, 결과 줄(글에서 줄인 것 없이 회신 줄 그대로), 오류 번호"""
    import openpyxl
    from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils import get_column_letter
    a = r['reply']; wb = openpyxl.Workbook()

    def sheet(title, head, rows, widths):
        ws = wb.create_sheet(title); ws.append(head)
        for n, row in enumerate(rows, 2):
            for k, v in enumerate(row, 1):
                c = ws.cell(n, k)
                if isinstance(v, int):
                    c.value = v
                else:
                    c.value = ILLEGAL_CHARACTERS_RE.sub('', str(v))[:32000]; c.data_type = 's'
                c.alignment = Alignment(vertical='top', wrap_text=True)
        for c in ws[1]:
            c.font = Font(bold=True); c.fill = PatternFill('solid', fgColor='D9E1F2')
        for k, w in enumerate(widths, 1):
            ws.column_dimensions[get_column_letter(k)].width = w
        ws.freeze_panes = 'A2'
        if rows:
            ws.auto_filter.ref = ws.dimensions
    wb.remove(wb.active)
    sheet('회신 해석', ['내용'], [[l] for l in md.splitlines() if l.strip() and not re.match(r'^\|[-|]+\|$', l)], [150])
    sheet('파일별 확인', ['화면 ID', '파일', 'DB', '상태', '보낸 항목 수', '회신 항목 수', '없는 항목', '건너뛴 항목', '비고', '보낸 파일', '사내 결과 시각'],
          [[x['id'], x['kind'], x['db'], x['state'], '확인 못함' if x['total'] is None else x['total'], x['n'], ', '.join(x['missing']), ', '.join(x['skip']),
            '. '.join(x['note'] + (['사내 결과에 없던 항목 ' + ', '.join(x['extra'])] if x['extra'] else [])), x['sent'], x['at']] for x in a['check'] or []], [12, 9, 26, 12, 12, 12, 40, 20, 40, 42, 20])
    sheet('결과 줄', ['화면 ID', '파일', 'DB', '항목', '판정', '내용'], [[x['id'], x['kind'], x['db'], c, v[0], ' / '.join(v[1:])] for x in a['runs'] for c, v in x['rows']], [12, 9, 26, 9, 11, 120])
    sheet('오류 번호', ['오류 번호', '건수', '뜻', '볼 곳', '조치'], [list(c) for c in a['codes']], [14, 8, 40, 50, 50])
    d = os.path.join(ROOT, 'Doc', 'verify', sid or '_common'); os.makedirs(d, exist_ok=True)
    stem, n = os.path.join(d, 'VQ_REPLY_%s_%s' % (sid or 'COMMON', now('%Y%m%d_%H%M%S'))), 1
    p = stem + '.xlsx'
    while os.path.exists(p):
        n += 1; p = '%s_%d.xlsx' % (stem, n)
    wb.save(p)
    return p


def analyze_reply(sid, body):
    guide = {r['code']: r for r in load_csv('ora_guide.csv')}
    body = last_run(body); rows = parse_vq(body.splitlines())
    res = dict(vq=len(rows), head='', bad=[], chk=[], err=[], codes=[], fix=None, end=False, objs=[], rows=rows, runs=reply_runs(body, sid), check=None, xlsx='', xlsx_err='')
    res['end'] = bool(res['runs']) and all(x['end'] for x in res['runs'])
    for c, v in rows:
        if c == 'HEAD':
            res['head'] = ' / '.join(v)
        elif c == 'END':
            continue
        elif v[0] == '이상':
            res['bad'].append((c, v[1:]))
        elif v[0] == '확인':
            res['chk'].append((c, v[1:]))
        elif v[0] == '실행 못함':
            res['err'].append((c, v[1:]))
    cnt = collections.Counter(re.findall(r'(?:ORA|PLS)-\d{5}', body))
    for k in ('ORA-06512', 'ORA-06550', 'ORA-20001'):
        cnt.pop(k, None)
    for k, n in cnt.most_common(8):
        g = guide.get(k)
        res['codes'].append((k, n, g['meaning'] if g else 'ora_guide.csv 에 없음', g['check'] if g else '', g['action'] if g else ''))
    obj = sorted({m.split('.')[0].upper() for m in re.findall(r"PLS-00201[^'\n]{0,80}'(?:SCM_MGR\.)?([A-Z0-9_$#.]+)'", body, re.I)} | {v[1] for c, v in res['bad'] if c == '5' and len(v) > 1})
    res['objs'] = [o for o in obj if re.match(r'^[A-Z][A-Z0-9_$#]{2,100}$', o)]
    return res


def grant_fix(sid, objs):
    """PLS-00201 조치. 있는 앱 계정에만 실행 권한과 시노님(원형 Doc/verify/SSP0046/CLOUD_FIX_GRANT_PKG_SSP0046_20261130.sql)"""
    lst = ', '.join(sq(o) for o in objs)
    body = """DECLARE
    V_CNT PLS_INTEGER;
BEGIN
    FOR U IN (SELECT X.USERNAME, O.OBJECT_NAME FROM ALL_USERS X JOIN ALL_OBJECTS O ON O.OWNER = 'SCM_MGR' AND O.OBJECT_TYPE IN ('PACKAGE','PROCEDURE','FUNCTION') AND O.OBJECT_NAME IN (%s)
               WHERE X.USERNAME IN (%s) ORDER BY 1, 2)
    LOOP
        EXECUTE IMMEDIATE 'GRANT EXECUTE ON SCM_MGR.' || U.OBJECT_NAME || ' TO ' || U.USERNAME;
        DBMS_OUTPUT.PUT_LINE('GRANT EXECUTE ON ' || U.OBJECT_NAME || ' TO ' || U.USERNAME);
        SELECT COUNT(*) INTO V_CNT FROM ALL_SYNONYMS WHERE OWNER IN (U.USERNAME,'PUBLIC') AND SYNONYM_NAME = U.OBJECT_NAME AND TABLE_OWNER = 'SCM_MGR';
        IF V_CNT = 0 THEN
            BEGIN
                EXECUTE IMMEDIATE 'CREATE SYNONYM ' || U.USERNAME || '.' || U.OBJECT_NAME || ' FOR SCM_MGR.' || U.OBJECT_NAME;
                DBMS_OUTPUT.PUT_LINE('SYNONYM ' || U.USERNAME || '.' || U.OBJECT_NAME || ' 생성');
            EXCEPTION
                WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('SYNONYM ' || U.USERNAME || '.' || U.OBJECT_NAME || ' 생성 못함. DBA 계정으로 생성 필요. ' || SQLERRM);
            END;
        ELSE
            DBMS_OUTPUT.PUT_LINE('SYNONYM ' || U.USERNAME || '.' || U.OBJECT_NAME || ' 있음');
        END IF;
    END LOOP;
END;
/
""" % (lst, inl(APP_USERS))
    d = os.path.join(ROOT, 'Doc', 'verify', sid or '_common')
    p, fresh, _h = write_if_changed(os.path.join(d, 'CLOUD_VQ_FIX_GRANT_%s_%s.sql' % (sid or 'COMMON', now('%Y%m%d'))), body,
                                    '-- %s 앱 계정 실행 권한, 시노님 조치 (권한을 바꿈. 클라우드 SCM_MGR 전체 F5)\n-- 대상 객체 %s\n-- 되돌리기 REVOKE EXECUTE, DROP SYNONYM' % (sid, ', '.join(objs)))
    return p


# ---------------------------------------------------------------- 회신 글
def md_files(r):
    L = []
    for f in r['files']:
        st = '미실행(실행하지 않고 쿼리만 만듦)' if f.get('norun') else '일괄 실행 자체는 사내 미실행. 부르는 파일의 결과는 아래 줄' if f['type'] == 'RUN' else '사내 실행 오류 %d건' % len(f['err']) if f['err'] else ('사내 실행 오류 0건(%s, %.1f초%s)' % (f['at'], f['sec'], ', 앞 확인 결과 사용' if f['reused'] else '')) if f['type'] != 'FACTS' else f['at']
        L.append('- %s: %s. %s' % (link(f['path']), f['desc'], st))
        for e in f['err'][:3]:
            L.append('  - 오류 %s' % e)
        for e in f['lint']:
            L.append('  - F5 실행 문제 %s' % e)
    return L


# 검증 쿼리 항목 코드별 이상 뜻과 조치(sqlerror 회신 표와 같은 내용)
CODE_ACT = {'1': ('화면 오류 1건 1행', '오류 번호로 아래 항목 확인'), '1-1': ('같은 오류 문구 반복', '많이 난 종류부터 확인'),
            '1-2': ('프로시저가 남긴 오류', '그 줄의 원문 확인'), '1-3': ('BE 가 남긴 오류', '그 줄의 원문 확인'),
            '2': ('객체 없음', '빠진 DDL 이관'), '2-1': ('INVALID, 컴파일 오류', '빠진 DDL 이관, 재컴파일'),
            '3': ('원문이 사내와 다름', '이관 누락 또는 클라우드만 고친 내용 확인'), '4': ('컬럼 없음, 유형 다름', '컬럼 DDL 이관'),
            '5': ('실행 권한, 시노님 없음', 'GRANT, 시노님 조치'), '5-1': ('실행 권한, 시노님 없음', 'GRANT, 시노님 조치'),
            '6': ('버튼 연결 차이', '30_META 이관'), '7': ('인자 등록 차이', '30_META 이관'), '7-1': ('인자 등록 차이', '30_META 이관'),
            '8': ('시트 컬럼 건수 차이', '메타 이관 확인'), '9': ('메뉴, 권한 건수 차이', '메타 이관 확인')}


def reply_cause(a):
    """회신 해석 맨 앞 원인, 근거 값, 조치 줄. 이상 행이나 오류 번호로 정해지지 않으면 원인 미확인과 다음 확인 항목"""
    fix = '. 조치 SQL %s' % link(a['fix']) if a.get('fix') else ''
    if a['codes']:
        k, n, mean, see, act = a['codes'][0]
        ev = ', '.join('%s %d건' % (c[0], c[1]) for c in a['codes'][:4])
        if a['bad']:
            ev += '. 이상 [%s] %s' % (a['bad'][0][0], ' / '.join(a['bad'][0][1])[:200])
        return ['- 원인: %s (%s)' % (mean, k), '- 근거 값: %s' % ev, '- 조치: %s%s%s' % (act or '미정', '. 볼 곳 ' + see if see else '', fix)]
    if a['bad']:
        c, v = a['bad'][0]
        m = 'R' if re.match(r'R\d', c) else c
        mean, act = CODE_ACT.get(m, ('재실행 오류', '해당 SQL 보완') if m == 'R' else ('항목 [%s] 이상' % c, '회신 줄 원문 확인'))
        ev = '; '.join('[%s] %s' % (x, ' / '.join(y)[:160]) for x, y in a['bad'][:3]) + (' 외 %d건' % (len(a['bad']) - 3) if len(a['bad']) > 3 else '')
        return ['- 원인: %s ([%s])' % (mean, c), '- 근거 값: %s' % ev, '- 조치: %s%s' % (act, fix)]
    nxt = []
    if not a['vq']:
        nxt.append('파일별 .log(SPOOL) 또는 DBMS_OUTPUT 의 VQ 줄 전체 회신')
    nxt += ['%s %s 끝까지 실행한 결과 회신' % (x['kind'], x['db']) if x['db'] else '%s 끝까지 실행한 결과 회신' % x['kind'] for x in a['runs'] if not x['end']]
    for x in a.get('check') or []:
        if x['missing']:
            nxt.append('%s %s 없는 항목 %s 회신' % (x['id'], x['kind'], ', '.join(x['missing'][:8])))
    nxt += ['확인 [%s] %s' % (c, ' / '.join(v)[:160]) for c, v in a['chk'][:3]]
    nxt += ['실행 못함 [%s] %s' % (c, ' / '.join(v)[:160]) for c, v in a['err'][:3]]
    if not nxt:
        nxt.append('회신 항목 이상 0건. 오류가 난 시각의 화면 오류 원문(검증 쿼리 [1])과 보낸 값 확인')
    ev = 'VQ 줄 %d개, 이상 0건, 확인 %d건, 실행 못함 %d건, 오류 번호 0종' % (a['vq'], len(a['chk']), len(a['err'])) if a['vq'] else 'VQ 줄 0개. 결과 줄 없음'
    return ['- 원인: 원인 미확인', '- 근거 값: %s' % ev, '- 다음 확인: %s' % '; '.join(nxt)]


def answer(sid, kind, why, r, same, other, sec):
    L = ['[검증 쿼리 자동 회신] %s, %s. %.0f초' % (sid or '화면 미지정', kind_title(kind), sec), '']
    if r and r.get('reply'):
        a = r['reply']
        sps = r.get('src_paths') or ([r['src_path']] if r.get('src_path') else [])

        def one(sp):
            try:
                return link(sp) if not rel(sp).startswith('..') else os.path.basename(sp)
            except ValueError:
                return os.path.basename(sp)
        src = (('파일 %d개 ' % len(sps) if len(sps) > 1 else '') + ', '.join(one(sp) for sp in sps)) if sps else r['src']
        L += ['## 원인'] + reply_cause(a) + ['']
        L += ['## 회신 결과 해석', '읽은 자료 %s. VQ 줄 %d개%s' % (src, a['vq'], '' if not a['vq'] or a['end'] else '. 끝나지 않은 파일 %s' % ', '.join(x['kind'] + (' ' + x['db'] if x['db'] else '') for x in a['runs'] if not x['end']))]
        if not a['vq']:
            L.append('- 결과 줄 없음, 판정 못함')
        if a.get('check'):
            L += ['', '## 보낸 파일과 비교'] + md_check(a['check']) + ['', '## 회신 줄']
        if a['head']:
            L.append('실행 위치 %s' % a['head'])
        by = {}
        for c, v in a['bad']:
            by.setdefault(c, []).append(v)
        for c, vs in by.items():
            cap = 5 if c == '1' else 10
            L += ['- 이상 [%s] %s' % (c, ' / '.join(v)[:400]) for v in vs[:cap]]
            if len(vs) > cap:
                L.append('- 이상 [%s] 나머지 %d건은 회신 파일에 있음' % (c, len(vs) - cap))
        L += ['- 확인 [%s] %s' % (c, ' / '.join(v)[:300]) for c, v in a['chk'][:10]]
        L += ['- 실행 못함 [%s] %s' % (c, ' / '.join(v)[:300]) for c, v in a['err'][:5]]
        if len(a['chk']) > 10:
            L.append('- 나머지 확인 %d건은 회신 파일에 있음' % (len(a['chk']) - 10))
        if a['codes']:
            L += ['', '| 오류 번호 | 건수 | 뜻 | 볼 곳 | 조치 |', '|---|---|---|---|---|'] + ['| %s | %d | %s | %s | %s |' % c for c in a['codes']]
        if a['fix']:
            L += ['', '## 조치 SQL', '- %s: 클라우드 SCM_MGR 로 전체 F5. 권한을 바꾸는 파일임. 클라우드 미실행' % link(a['fix'])]
        if r.get('pkg'):
            L += ['', '## 최근 이관 묶음'] + ['- ' + link(x) for x in r['pkg']]
        if a['vq'] and not (a['bad'] or a['chk'] or a['err'] or a['codes']):
            part = not a['end'] or any(x['missing'] or x['state'] != '끝남' or x['total'] is None for x in a.get('check') or [])
            L.append('- 받은 줄에서 이상, 확인, 오류 번호 0건. 받지 못한 항목은 판정 못함' if part else '- 이상, 확인, 오류 번호 0건')
    elif r:
        if r['files']:
            L += ['## 파일'] + md_files(r) + ['']
        if kind in ('sqlerror', 'nodata') and r['files']:
            L += ['실행: 오류가 난 클라우드에서 SCM_MGR 로 ' + ('RUN 파일 1개를 실행(CHECK, REPRO 를 순서대로 부름). ' if any(x['type'] == 'RUN' for x in r['files']) else 'CHECK 파일 전체 F5. ') + '파일별 .log(SPOOL) 또는 DBMS_OUTPUT 의 VQ 줄 전체를 회신.', '클라우드 오류 원인은 회신 전이라 미확인.', '',
                  '| 코드 | 이상이 나오면 | 조치 |', '|---|---|---|',
                  '| [1] | 화면 오류 1건 1행, 오류 원문과 보낸 값 | 오류 번호로 아래 항목 확인 |', '| [1-1] | 같은 오류 문구 종류별 건수 | 많이 난 종류부터 확인 |', '| [1-2] [1-3] | 프로시저, BE 가 남긴 오류와 줄 번호 | 그 줄의 원문 확인 |', '| [2] [2-1] | 객체 없음, INVALID, 컴파일 오류 | 빠진 DDL 이관, 재컴파일 |',
                  '| [3] | 원문이 사내와 다름 | 이관 누락 또는 클라우드만 고친 내용 확인 |', '| [4] | 컬럼 없음, 유형 다름 | 컬럼 DDL 이관 |', '| [5] [5-1] | 실행 권한, 시노님 없음 | GRANT, 시노님 조치 |',
                  '| [6] [7] [7-1] | 버튼 연결, 인자 등록 차이 | 30_META 이관 |', '| [8] [9] | 시트 컬럼, 메뉴, 권한 건수 차이 | 메타 이관 확인 |', '| R1 ~ | 재실행 오류 줄과 원문 | 해당 SQL 보완 |', '']
            hit = [(c, v) for c, v in r['rows'] if v and v[0] in ('이상', '실행 못함')]
            L.append('## 사내 ZIOUI1 결과')
            L += ['- [%s] %s' % (c, ' / '.join(v)[:260]) for c, v in hit[:8]] or ['- 이상 0건']
            if len(hit) > 8:
                L.append('- 이상 나머지 %d건은 CHECK 파일 사내 실행 결과에 있음' % (len(hit) - 8))
            rr = [(c, v) for c, v in r['rows'] if re.match(r'R\d', c) and v[0] == 'OK']
            L += ['- 재실행 %s %s' % (c, ' / '.join(v[1:])) for c, v in rr]
            fx = r['facts']
            L += ['- %s %s %s, 최종 변경 %s' % o for o in fx['own']]
            L.append('- 패키지 원문 사본 %s' % fx['src'])
        if r['notes']:
            L += ['', '## 알림'] + ['- ' + n for n in r['notes'][:10]]
    if same or other:
        L += ['', '## 기존 작업분']
        for x in same + other:
            ps = [p for p in x['path'].split(' ; ') if p]
            L.append('- %s %s %s: %s%s' % (x['at'], x['id'], kind_title(x['kind']), x['title'][:90], ''.join(' ' + link(os.path.join(ROOT, p)) for p in ps[:3])))
            if x.get('answer'):
                L.append('  - 그때 답 %s' % x['answer'][:200])
    if kind in ('deploy', 'data', 'general'):
        L += ['', '쿼리 자동 생성 대상이 아님. 위 자료로 이어서 작성 필요.']
    return '\n'.join(L).rstrip() + '\n'


def record(**k):
    os.makedirs(VQ_DIR, exist_ok=True)
    with io.open(RUNS, 'a', encoding='utf-8') as f:
        f.write(json.dumps(dict(at=now(), **k), ensure_ascii=False) + '\n')


def save_reply_md(sid, md, out='', xlsx=''):
    """회신 분석 MD. --out 이 저장소 안이면 그 파일(main 이 같은 글로 씀), 아니면 Doc/verify/<ID>/VQ_REPLY_<ID>_<시각>.md 를 쓰고 링크 줄을 붙인 글을 돌려줌"""
    p = os.path.abspath(out) if out else ''
    try:
        inside = bool(p) and not os.path.relpath(p, ROOT).startswith('..')
    except ValueError:
        inside = False
    if not inside:
        if xlsx:
            p = os.path.splitext(xlsx)[0] + '.md'
        else:
            d = os.path.join(ROOT, 'Doc', 'verify', sid or '_common'); os.makedirs(d, exist_ok=True)
            p = os.path.join(d, 'VQ_REPLY_%s_%s.md' % (sid or 'COMMON', now('%Y%m%d_%H%M%S')))
    md += '\n## 분석 파일\n- %s: 이 회신 해석 글\n' % link(p)
    if not inside:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        io.open(p, 'w', encoding='utf-8', newline='\n').write(md)
    return md


def handle(sid, kind, why, text, user='', days=30, reply_file='', out='', run=True):
    t0 = time.time(); r, db, fail = None, None, ''
    rows, isec = build_index()
    same, other = find_prior(rows, sid, kind, text)
    try:
        if kind == 'reply':
            srcs, body = ([reply_file], read_text(reply_file)) if reply_file else reply_source(text)
            src = srcs[0] if srcs else ''
            a = analyze_reply(sid, body)
            a['check'] = check_reply(sid, a, src)
            if a['objs'] and any(c[0] == 'PLS-00201' for c in a['codes']) or a['objs'] and any(c == '5' for c, _ in a['bad']):
                a['fix'] = grant_fix(sid, a['objs'])
            r = dict(reply=a, src=', '.join(os.path.basename(x) for x in srcs) if srcs else '붙여 넣은 글', src_path=os.path.abspath(src) if src else '',
                     src_paths=[os.path.abspath(x) for x in srcs], files=[], notes=[], rows=[])
            other = []
        elif kind == 'resend':
            other = []
        elif kind == 'user':
            db = Db(); r = make_user(db, user or find_user(text) or last_user(rows, sid), days, run)
        elif kind in ('sqlerror', 'nodata', 'perf', 'perfbatch', 'data', 'general', 'deploy'):
            if not sid:
                raise InputError('화면 ID 없음')
            if kind == 'deploy':
                a = analyze_reply(sid, text); pk = sorted(glob.glob(os.path.join(ROOT, '_artifacts', '_deploy_packages', sid + '_CLOUD_*')), key=os.path.getmtime, reverse=True)
                r = dict(reply=a, src='붙여 넣은 글', files=[], notes=[], rows=[], pkg=[x for x in (sorted(glob.glob(os.path.join(pk[0], 'A_DB', '*.sql'))) if pk else [])])
            else:
                db = Db()
                r = make_sqlerror(db, sid, text, days, run) if kind in ('sqlerror', 'nodata') else make_perf(db, sid) if kind == 'perf' else make_data(db, sid) if kind in ('data', 'general') else None
                if kind == 'perfbatch':
                    m = re.search(r'(DM|SCP|SSP|SCM)', sid); r = make_perf(db, m.group(1) if m else sid, 'batch')
    except InputError as e:
        fail = str(e)
    except Exception as e:
        fail = '%s: %s' % (type(e).__name__, (db.mask(str(e)) if db else str(e)).splitlines()[0][:300] if str(e) else '')
    finally:
        if db:
            db.close()
    sec = time.time() - t0
    md = answer(sid, kind, why, r, same, other, sec)
    if fail:
        md += '\n## 자동 생성 못함\n- %s\n' % fail
    if kind == 'reply' and r and r.get('reply'):
        try:
            p = r['reply']['xlsx'] = reply_xlsx(sid, md, r)
            md += '\n## Excel\n- %s: 회신 해석, 파일별 확인, 결과 줄 %d개, 오류 번호 %d종\n' % (link(p), sum(len(x['rows']) for x in r['reply']['runs']), len(r['reply']['codes']))
        except Exception as e:
            r['reply']['xlsx_err'] = '%s: %s' % (type(e).__name__, str(e)[:200]); r['failed'] = True
            md += '\n## Excel\n- 저장 못함. %s\n' % r['reply']['xlsx_err']
        try:
            md = save_reply_md(sid, md, out, r['reply'].get('xlsx') or '')
        except Exception as e:
            r['failed'] = True
            md += '\n## 분석 파일\n- 저장 못함. %s: %s\n' % (type(e).__name__, str(e)[:200])
    if db and db.slow:
        md += '\n오래 걸린 단계: %s\n' % ', '.join(db.slow[:4])
    bad = bool(fail) or bool(r and (r.get('failed') or any(f['err'] or f['lint'] for f in r['files'])))
    record(id=sid, kind=kind, sec=round(sec, 1), index_sec=round(isec, 1), files=[rel(f['path']) for f in (r or {}).get('files', [])], reused=sum(1 for f in (r or {}).get('files', []) if f['reused']), ok=not bad, fail=fail, request=re.sub(r'\s+', ' ', text or '')[:200])
    return md, (1 if bad else 0)


def selftest():
    bad = []

    def ck(n, c):
        print(('PASS ' if c else 'FAIL ') + n)
        if not c:
            bad.append(n)
    cases = [('클라우드, 개발에서 조회 시 SQL ERROR 발생합니다. 검증쿼리 제공해주세요.', 'sqlerror'), ('다운로드 폴더 내 20260608_01.txt 파일에 결과 회신합니다.', 'reply'),
             ('클라우드에서 조회 시 시간이 많이 걸립니다. 클라우드에서 조회 쿼리 점검 할 수있도록 점검 쿼리 제공해주세요.', 'perf'), ('이전에 생성했던 클라우드 확인 검증 쿼리 다시 제공해주세요.', 'resend'),
             ('클라우드 운영에서 DMF0082 에 한정하지 않고, 사용자 regina28 을 기준으로 오류 발생 내역을 찾는 검증쿼리 제공해주세요.', 'user'),
             ('클라우드 QA 에서는 조회 됩니다. 클라우드 LIVE 에서 조회가 되지 않습니다. 왜 조회가 안되는지 검증 QUERY 제공해주세요.', 'nodata'),
             ('조회 시 2행 3행이 동일 데이터가 조회되는데 클라우드 에서 확인할 수 있는 점검 쿼리 제공해주세요', 'data'), ('클라우드에서 20 실행 시 아래 오류 발생', 'deploy'),
             ('동일 아이디로 로그인 및 화면 오픈 이력이나 NSCM 사용이력 전체 조회하는 쿼리로 다시 제공해주세요.', 'user'), ('20 실행 시 클라우드 DEV 에서는 정상 종료됩니다. QA에서 실행 시 아래 오류 발생합니다.', 'deploy'),
             ('CHECKLIST 건수현황 보여주세요.', None), ('클라우드 이관 목록을 다시 제시해주세요', None), ('조회조건의 SUM CHECK 시 UNIT PRICE 를 보완해주세요', None)]
    for t, k in cases:
        g = classify(t)[0]
        ck('분류 %s = %s (%s)' % (t[:30], k, g), g == k)
    ck('사용자 ID 앞', find_user('사용자 regina28 을 기준으로') == 'regina28')
    ck('사용자 ID 뒤', find_user('클라우드에서 jaehun_cho 아이디 81 division') == 'jaehun_cho')
    ck('사용자 ID 없음', find_user('오류가 발생한 USER_ID 를 확인할 수 있나요') == '')
    a = analyze_reply('SSP0046', "VQ|HEAD|SSP0046|VQ1|P01\nVQ|5|이상|SCMD_APP|PKG_SSP0046|EXECUTE N|시노님 N\nVQ|2|OK|0건\nORA-06550: line 1\nPLS-00201: identifier 'PKG_SSP0046' must be declared\nVQ|END|이상 1건\n")
    ck('회신 이상 1건', len(a['bad']) == 1 and a['end'])
    ck('회신 PLS-00201', [c[0] for c in a['codes']] == ['PLS-00201'])
    ck('회신 조치 객체', a['objs'] == ['PKG_SSP0046'])
    b = analyze_reply('X', "PLS-00201: identifier 'SCM_MGR.PKG_A.P_B' must be declared; DROP TABLE X")
    ck('회신 객체명만 채택', b['objs'] == ['SCM_MGR'] or b['objs'] == ['PKG_A'])
    ck('F5 바인드 검출', lint_f5('BEGIN X(:A); END;') == ['문자열 밖 바인드 변수'])
    ck('F5 := 통과', lint_f5("BEGIN A := 1; B := ':x'; END;") == [])
    f = dict(text={('PKG_A', 'PACKAGE BODY'): 'PROCEDURE GET_X IS BEGIN NULL; END;\nPROCEDURE GET_Y IS BEGIN COMMIT; END;\nPROCEDURE SAVE_Z IS BEGIN NULL; END;\n'}, wired=[],
             args=[('PKG_A', n, '0', 1, 'O_RC', 'OUT', 'REF CURSOR') for n in ('GET_X', 'GET_Y', 'SAVE_Z')], calls=[(1, '{call PKG_A.%s( NULL)}' % n, 5, 'u') for n in ('GET_X', 'GET_Y', 'SAVE_Z')])
    tg, sk = repro_targets(f)
    ck('재실행 대상 = 조회만', [t['full'] for t in tg] == ['PKG_A.GET_X'] and len(sk) == 2)
    tg = [dict(full='PKG_A.GET_X', args=[(1, 'P_A', 'IN', 'VARCHAR2'), (2, 'O_RC', 'OUT', 'REF CURSOR')], vals=[v, 'NULL'], ms=1, by='') for v in ("'1'", "'2'")]
    q = repro_sql(dict(id='SSP0001'), tg)
    sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))
    import run_sql, tempfile
    ck('재실행 블록 = 머리 1 + 호출 2 + 끝 1', [k for k, _ in run_sql.split_script(q, {})] == ['block'] * 4)
    ck('재실행 F5', lint_f5(q) == [] and '@@' not in q and '%%' not in q)
    ck('재실행 건너뜀', all("INSTR(V_DONE, '%d')" % i in q and "SAVE_STATE(V_DONE || '%d')" % i in q for i in (1, 2)))
    with tempfile.TemporaryDirectory() as td:
        p0 = os.path.join(td, 'CLOUD_VQ_REPRO_SSP0001_20260101.sql')
        io.open(p0, 'w', encoding='utf-8').write('-- 본문 지문 ' + hashlib.sha1(q.encode('utf-8')).hexdigest()[:12] + '\n')
        p1, fresh, _ = write_if_changed(os.path.join(td, 'CLOUD_VQ_REPRO_SSP0001_20260102.sql'), q, '-- x', 'APPEND')
        tx = read_text(p1)
        ck('옛 머리 파일 다시 쓰지 않음', fresh and p1 != p0)
        ck('SPOOL 머리, 끝', '\nSPOOL C:\\TRANFILE\\RECEIVE\\CLOUD_VQ_REPRO_SSP0001_20260102.log APPEND\n' in tx and tx.endswith('\nSPOOL OFF\n'))
        ck('SPOOL 은 사내 실행에서 무시', len(run_sql.split_script(tx, {})) == 4)
        ck('같은 판은 다시 씀', write_if_changed(os.path.join(td, 'CLOUD_VQ_REPRO_SSP0001_20260103.sql'), q, '-- x', 'APPEND')[:2] == (p1, False))
        ck('일괄 실행 파일에 SPOOL 없음', 'SPOOL' not in read_text(write_if_changed(os.path.join(td, 'CLOUD_VQ_RUN_SSP0001_20260102.sql'), '@@a.sql\n', '-- x', None)[0]))
    hd = 'VQ|HEAD|SSP0001|VQ1-REPRO|P|S|U|\n'
    ck('이어 쓴 로그: 끝난 앞 실행 버림', analyze_reply('SSP0001', hd + 'VQ|R1|이상|A|ORA-00942\nVQ|END|x\n' + hd + 'VQ|R1|OK|A\nVQ|END|x\n')['bad'] == [])
    ck('이어 쓴 로그: 멈춘 실행 이어 붙임', [c for c, _ in analyze_reply('SSP0001', hd + 'VQ|R1|이상|A|x\n' + hd + '[끝남, 건너뜀] R1\nVQ|R2|OK|A\nVQ|END|x\n')['bad']] == ['R1'])
    ck('다른 DB 결과는 함께 남김', len(analyze_reply('SSP0001', hd + 'VQ|R1|이상|A|x\nVQ|END|x\n' + hd.replace('|P|', '|Q|') + 'VQ|R1|OK|A\nVQ|END|x\n')['bad']) == 1)
    ck('CHECK 만 끝 줄 없음', [(x['kind'], x['end']) for x in analyze_reply('SSP0001', hd.replace('-REPRO', '') + 'VQ|2|OK|0건\n' + hd + 'VQ|R1|OK|A\nVQ|END|재실행 끝\n')['runs']] == [('CHECK', False), ('REPRO', True)])
    ck('REPRO 만 끝 줄 없음', [(x['kind'], x['end']) for x in analyze_reply('SSP0001', hd.replace('-REPRO', '') + 'VQ|2|OK|0건\nVQ|END|이상 0건|점검 1개\n' + hd + 'VQ|R1|OK|A\n')['runs']] == [('CHECK', True), ('REPRO', False)])
    ck('머리 줄 없는 REPRO 줄을 CHECK 에 넣지 않음', [(x['kind'], x['head'], x['end']) for x in analyze_reply('SSP0001', hd.replace('-REPRO', '') + 'VQ|2|OK|0건\nVQ|R1|OK|A\nVQ|END|재실행 끝\n')['runs']] == [('CHECK', True, False), ('REPRO', False, True)])
    sv = ROOT, VQ_DIR, RUNS
    with tempfile.TemporaryDirectory() as td:
        try:
            globals().update(ROOT=td, VQ_DIR=os.path.join(td, 'vq'), RUNS=os.path.join(td, 'vq', 'runs.jsonl'))
            os.makedirs(os.path.join(td, 'vq', 'verify')); os.makedirs(os.path.join(td, 'Doc', 'verify', 'SSP0001'))
            fs = []
            for k, h, cs in (('CHECK', 'a' * 12, ('1', '2', '5-1')), ('REPRO', 'b' * 12, ('R1', 'R2'))):
                fs.append('Doc/verify/SSP0001/CLOUD_VQ_%s_SSP0001_20260101.sql' % k)
                io.open(os.path.join(td, fs[-1]), 'w', encoding='utf-8').write('-- x\n-- 본문 지문 %s\n' % h)
                json.dump(dict(at='t', err=[], rows=[['HEAD', ['x']]] + [[c, ['OK', '0건']] for c in cs] + [['END', ['x']]]), io.open(os.path.join(td, 'vq', 'verify', 'SSP0001_%s.json' % h), 'w', encoding='utf-8'))
            io.open(RUNS, 'w', encoding='utf-8').write(json.dumps(dict(id='SSP0001', kind='sqlerror', files=fs)) + '\n')

            def cmp_(body):
                a = analyze_reply('SSP0001', body); a['check'] = check_reply('SSP0001', a, ''); return a
            full = hd.replace('-REPRO', '') + 'VQ|1|OK|0건\nVQ|2|OK|0건\nVQ|5-1|OK|0건\nVQ|END|이상 0건|점검 3개\n' + hd + 'VQ|R1|OK|A\nVQ|R2|OK|A\nVQ|END|재실행 끝\n'
            say = lambda a: answer('SSP0001', 'reply', '', dict(reply=a, src='x', files=[], notes=[], rows=[]), [], [], 0)
            ck('회신 전부 받음', [(x['state'], x['missing']) for x in cmp_(full)['check']] == [('끝남', [])] * 2 and '받은 줄에서' not in say(cmp_(full)))
            a = cmp_(full.replace('VQ|2|OK|0건\n', '').replace('VQ|R2|OK|A\nVQ|END|재실행 끝\n', ''))
            ck('없는 항목, 끝나지 않은 파일', [(x['state'], x['missing']) for x in a['check']] == [('끝남', ['2']), ('끝나지 않음', ['R2'])] and '없는 항목 1개: 2' in say(a) and '끝나지 않은 파일 REPRO' in say(a))
            a = cmp_(full[:full.index(hd)])
            ck('REPRO 회신 없음', [(x['kind'], x['state'], x['missing']) for x in a['check']] == [('CHECK', '끝남', []), ('REPRO', '회신 없음', ['R1', 'R2'])] and '판정 못함' in say(a))
            a = cmp_('아무 글')
            ck('결과 줄 없음, 판정 못함', '결과 줄 없음, 판정 못함' in say(a) and '0건' not in say(a) and [x['state'] for x in a['check']] == ['회신 없음'] * 2)
            a = cmp_(hd + '[끝남, 건너뜀] R1\nVQ|R2|OK|A\nVQ|END|재실행 끝\n')
            ck('건너뛴 항목', [(x['missing'], x['skip']) for x in a['check'] if x['kind'] == 'REPRO'] == [(['R1'], ['R1'])])
            ck('보낸 파일 기록 없음', [x['total'] for x in check_reply('SSP0009', analyze_reply('SSP0009', hd.replace('0001', '0009') + 'VQ|R1|OK|A\nVQ|END|재실행 끝\n'))] == [None])
            i0 = full.index(hd)
            io.open(os.path.join(td, 'VQSELF_CHECK_SSP0001.log'), 'w', encoding='utf-8').write(full[:i0])
            io.open(os.path.join(td, 'VQSELF_REPRO_SSP0001.log'), 'w', encoding='utf-8').write(full[i0:])
            ps2, b2 = reply_source('다운로드 폴더 VQSELF_CHECK_SSP0001.log, VQSELF_REPRO_SSP0001.log 파일에 결과 회신합니다. VQSELF_CHECK_SSP0001.log')
            a = cmp_(b2)
            s3 = answer('SSP0001', 'reply', '', dict(reply=a, src='', src_paths=ps2, files=[], notes=[], rows=[]), [], [], 0)
            ck('회신 파일 2개 전부 읽음, 이름 적음', [os.path.basename(x) for x in ps2] == ['VQSELF_CHECK_SSP0001.log', 'VQSELF_REPRO_SSP0001.log']
               and [(x['state'], x['missing']) for x in a['check']] == [('끝남', [])] * 2 and '파일 2개' in s3 and 'VQSELF_CHECK_SSP0001.log' in s3 and 'VQSELF_REPRO_SSP0001.log' in s3)
            ck('회신 파일 없음 = 붙여 넣은 글', reply_source('VQ|END|x 없는파일_VQSELF.log') == ([], 'VQ|END|x 없는파일_VQSELF.log'))
            import html as _h, openpyxl as _ox
            fl = [l for l in full.splitlines() if l]; n0 = full[:i0].count('\n')
            hx = '<html><body><p>결과</p><pre>%s</pre><table><tr><th>A</th></tr>%s</table></body></html>' % (
                _h.escape('\n'.join(fl[:n0])), ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % _h.escape(c) for c in l.split('|')) for l in fl[n0:]))
            io.open(os.path.join(td, 'VQSELF_SSP0001.html'), 'w', encoding='utf-8').write(hx)
            wbx = _ox.Workbook(); wsx = wbx.active; wsx.append(['결과'])
            for l in fl:
                wsx.append([l])
            wbx.save(os.path.join(td, 'VQSELF_SSP0001.xlsx'))
            ok = []
            for nm in ('VQSELF_SSP0001.html', 'VQSELF_SSP0001.xlsx'):
                ps4, b4 = reply_source('다운로드 폴더 %s 파일에 결과 회신합니다.' % nm)
                ok.append([os.path.basename(x) for x in ps4] == [nm] and b4.splitlines() == fl and [(x['state'], x['missing']) for x in cmp_(b4)['check']] == [('끝남', [])] * 2)
            ck('회신 HTML, Excel 파일에서 VQ 줄 읽음', ok == [True, True])
            s0 = say(cmp_(full))
            ck('원인 줄이 해석 앞, 이상 0건은 원인 미확인', s0.index('## 원인') < s0.index('## 회신 결과 해석') and '- 원인: 원인 미확인' in s0 and '- 다음 확인:' in s0)
            s1 = say(cmp_(full.replace('VQ|5-1|OK|0건', 'VQ|5-1|이상|SCMD_APP|PKG_A|EXECUTE N')))
            ck('이상 행 원인, 근거, 조치', '- 원인: 실행 권한, 시노님 없음 ([5-1])' in s1 and '- 근거 값: [5-1] SCMD_APP / PKG_A' in s1 and '- 조치: GRANT, 시노님 조치' in s1)
            s5 = say(cmp_(full.replace('VQ|1|OK|0건\n', ''.join('VQ|1|이상|E%02d|화면 오류\n' % i for i in range(20))) + 'VQ|5|이상|SCMD_APP|PKG_B|EXECUTE N\n'))
            ck('[1] 이상 20줄 + [5] 이상 1줄 = [5] 줄 남음, [1] 은 앞 5줄과 나머지 건수',
               '- 이상 [5] SCMD_APP / PKG_B / EXECUTE N' in s5 and s5.count('- 이상 [1] E') == 5 and '- 이상 [1] 나머지 15건은 회신 파일에 있음' in s5)
            s2 = say(cmp_(full + "ORA-00942: table or view does not exist\n"))
            ck('오류 번호 원인', '- 원인: ' in s2 and '(ORA-00942)' in s2 and 'ORA-00942 1건' in s2)
            m1 = save_reply_md('SSP0001', 'x\n', '', '')
            ps = glob.glob(os.path.join(td, 'Doc', 'verify', 'SSP0001', 'VQ_REPLY_SSP0001_*.md'))
            ck('분석 MD 저장, 링크', len(ps) == 1 and '](Doc/verify/SSP0001/VQ_REPLY_SSP0001_' in m1 and read_text(ps[0]) == m1)
            m2 = save_reply_md('SSP0001', 'x\n', os.path.join(td, 'o', 'r.md'), '')
            ck('--out 저장소 안이면 그 파일 링크', '- [r.md](o/r.md)' in m2 and len(glob.glob(os.path.join(td, 'Doc', 'verify', 'SSP0001', '*.md'))) == 1)
            a = cmp_(full.replace('VQ|1|OK|0건', 'VQ|1|이상|=1+1')); p = reply_xlsx('SSP0001', say(a), dict(reply=a))
            import openpyxl
            wb = openpyxl.load_workbook(p); ws = wb['결과 줄']
            ck('Excel 시트, 줄 수, 수식 아님', wb.sheetnames == ['회신 해석', '파일별 확인', '결과 줄', '오류 번호'] and ws.max_row == 6 and wb['파일별 확인'].max_row == 3 and ws['F2'].data_type == 's' and ws['F2'].value == '=1+1')
            wb.close()
        finally:
            globals().update(ROOT=sv[0], VQ_DIR=sv[1], RUNS=sv[2])
    # --no-run, --run N(R332) = main 옵션 해석부터 파일 기록까지. DB 접속, 원문 조회, 쿼리 실행만 대역
    import contextlib
    names = ('ROOT', 'VQ_DIR', 'RUNS', 'COMMON', 'Db', 'build_index', 'facts', 'check_body', 'repro_targets', 'run_blocks', 'answer')
    sv, av0, real, got, ran = {n: globals()[n] for n in names}, sys.argv, answer, [], []

    class NoDb:
        slow = []

        def close(self):
            pass
    with tempfile.TemporaryDirectory() as td:
        try:
            cm = os.path.join(td, 'Doc', 'verify', '_common'); os.makedirs(cm)
            for t, _ in USER_TPL:
                io.open(os.path.join(cm, t), 'w', encoding='utf-8').write(read_text(os.path.join(COMMON, t)))
            globals().update(ROOT=td, VQ_DIR=os.path.join(td, 'vq'), RUNS=os.path.join(td, 'vq', 'runs.jsonl'), COMMON=cm, Db=NoDb, build_index=lambda: ([], 0),
                             facts=lambda db, sid: dict(id=sid, at='t', missing_here=[], text={}, own=[], roots=[], deps=[], cols={}, wired=[], calls=[]),
                             check_body=lambda f, days: 'BEGIN NULL; END;\n/\n', repro_targets=lambda f, load: (tg, []),
                             run_blocks=lambda *a, **k: (ran.append(1), (['VQ|END|x'], [], 0))[1],
                             answer=lambda *a: (got.append(a[3]), real(*a))[1])

            def make_(*a):
                got.clear(); ran.clear(); sys.argv = ['verify_query.py', 'make', '--id', 'SSP0001'] + list(a); o = io.StringIO()
                with contextlib.redirect_stdout(o):
                    rc = main()
                fs = [x for x in (got[0] or {}).get('files', []) if x['type'] != 'RUN']
                return rc, len(ran), [(x['type'], x.get('norun'), x['at'] == '미실행') for x in fs], o.getvalue().count('미실행(실행하지 않고 쿼리만 만듦)')
            off = [make_('--kind', k, '--user', 'abc', *o) for k in ('sqlerror', 'user') for o in (('--no-run',), ('--run', 'N'))]
            on = make_('--kind', 'sqlerror')
            ck('--no-run, --run N = 사내 실행 0번, 미실행 표시', off == [(0, 0, [(t, True, True) for t in ts], 2) for ts in (('CHECK', 'REPRO'), ('USER', 'USER')) for _ in '12']
               and on == (0, 2, [('CHECK', None, False), ('REPRO', None, False)], 0))
        finally:
            globals().update(sv); sys.argv = av0
    for r in load_csv('kinds.csv'):
        re.compile(r['pattern'])
    ck('kinds.csv 열 5개', all(len(x) == 5 and None not in x for x in load_csv('kinds.csv')))
    ck('ora_guide.csv 열 4개', all(len(x) == 4 and None not in x and all(x.values()) for x in load_csv('ora_guide.csv')))
    ck('사용자 틀 파일', all(os.path.exists(os.path.join(COMMON, t)) and TPL_USER in read_text(os.path.join(COMMON, t)) for t, _ in USER_TPL))
    print('ALL PASS' if not bad else 'SOME FAIL %d' % len(bad))
    return 1 if bad else 0


def main():
    av = sys.argv[1:]
    if not av:
        print(__doc__); return 2
    cmd = av[0]

    def opt(n, d=''):
        return av[av.index('--' + n) + 1] if '--' + n in av and av.index('--' + n) + 1 < len(av) else d
    sid = opt('id').strip().upper()
    if sid and not ID_RX.match(sid):
        print('[입력] 화면 ID 형식 아님: %s' % sid); return 2
    text = read_text(opt('text-file')) if opt('text-file') else opt('text')
    days = int(opt('days', '30'))
    run = not ('--no-run' in av or opt('run', 'Y').strip().upper() in ('N', 'NO', '0'))
    if cmd == 'selftest':
        return selftest()
    if cmd == 'classify':
        print(json.dumps(classify(text), ensure_ascii=False)); return 0
    if cmd == 'index':
        rows, sec = build_index(); c = collections.Counter((r['type'], r['kind']) for r in rows)
        print('색인 %d행 %.1f초 %s' % (len(rows), sec, link(INDEX_CSV)))
        for k, n in sorted(c.items()):
            print('  %s %s %d' % (k[0], k[1], n))
        return 0
    if cmd == 'find':
        rows, _ = build_index(); s, o = find_prior(rows, sid, classify(text)[0] or '', text, 15)
        for x in s + o:
            print('%s | %s | %s | %s | %s' % (x['at'], x['id'], x['kind'], x['title'][:90], x['path']))
        return 0
    if cmd == 'ask':
        kind, why = classify(text)
        if not kind:
            print('[검증 쿼리 아님] %s' % why); return 3
        m = SID_RX.search(text.upper())
        if m and not sid:
            sid = m.group(1)
        md, rc = handle(sid, kind, why, text, opt('user'), days, out=opt('out'), run=run)
    elif cmd == 'make':
        kind = opt('kind', 'sqlerror')
        if kind not in {r['kind'] for r in load_csv('kinds.csv')} or kind in ('reply',):
            print('[입력] 종류 아님: %s' % kind); return 2
        md, rc = handle(sid, kind, '메뉴', text, opt('user'), days, run=run)
    elif cmd == 'reply':
        if not os.path.isfile(opt('file')):
            print('[입력] 회신 파일 없음: %s' % opt('file')); return 2
        md, rc = handle(sid, 'reply', '메뉴', text, '', days, opt('file'), opt('out'))
    else:
        print(__doc__); return 2
    out = opt('out')
    if out:
        os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
        io.open(out, 'w', encoding='utf-8', newline='\n').write(md)
    print(md)
    for m in re.finditer(r'^- \[([^\]]+)\]\(([^)]+\.(?:sql|md|xlsx))\)', md, re.M):
        print('@@LINK %s|%s' % (m.group(1), m.group(2).replace('%20', ' ')))
    return rc


if __name__ == '__main__':
    sys.exit(main())
