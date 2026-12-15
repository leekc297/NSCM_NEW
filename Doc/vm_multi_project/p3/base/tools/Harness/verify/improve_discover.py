# -*- coding: utf-8 -*-
"""improve_discover.py — VMO 보완 대상 발굴(2026-11-27 사용자 지시 '현재 작업을 이어받는 것만이 아니고, 보완 대상을 도출하는 기능을 폭넓게 VMO 기능으로')

VM 의 파싱 → 분석 → 개발 → 보완 → 시험 → CheckList 산출물과 기록에서 '아직 안 끝났거나 고장 난 곳'을 코드로 찾아 묶는다. 파일을 고치지 않는다(읽기만).
VMO 작업 영역 DISCOVER(tools/Harness/rules/vmo_work_areas.csv)로 등록돼 orch-sessionwork.js 가 돌리고, 새 묶음을 진단(tools/Harness/prompts/vmo_work_discover.md)해 개선안으로 올린다.

발굴 원천(묶음 key = D#|원천)
  D1 기록 문서의 남은 일       Doc/verify/_ENGINE_MASTER.md 최근 줄 · tools/VibeManager/CHANGELOG.md 최근 절의 '미확인·남은·다음 CheckList' 문장
  D2 실행 로그 오류            .vibe/logs/*.log·*.txt (최근 days 일) 의 Python Traceback · node Error 를 (스크립트, 오류 종류)로 묶음(바로 앞 6줄 안 'Test timeout of N ms exceeded.' 뒤 화면 닫힘 줄은 시간 초과의 결과라 안 셈)
                               · Doc/verify/<ID>/_test_timing.jsonl (최근 days 일) 에서 시험(full)별 마지막 줄이 timedOut 인 시험 = 묶음 e2e-timeout:<ID>(뒤에 passed·failed·skipped 가 있으면 안 셈, _tmp spec 제외)
  D3 코드의 미완 표시          tools/Harness/verify/*.py · tools/E2E/lib/*.ts · tools/VibeManager/*.js 의 TODO·FIXME·미구현·임시 처리 표시
  D4 자가 시험 없는 도구       SELFTEST 영역으로 넘김(selftest_scan.py · 도구마다 묶음, 내용 변경 우선순위 · VMO 20261204040426_SELF). d4_selftest 는 DETECTORS 에서 뺌
  D5 AS-IS 사실 결손           Doc/asisfacts/screens/<ID> 중 원장(Doc/verify/<ID>/verify_ledger.csv)이 있는데 잠금 사실(lock_rules.csv)이 없는 화면 · files.csv parse_errors > 0
  D6 근거 없는 예외 등록       tools/Harness/rules/*ignore*.csv 의 reason 빈 행
  D7 사람 세션이 남긴 미확인   .vibe/orch/selfcheck/session_work.json open_items(session_work_scan.py 가 데스크톱·VS Code 세션 답변에서 모음)
  D8 결함 번호 중복            Doc/verify/_checker_defects.md 의 같은 T번호 행 2개 이상(여러 세션이 같은 때에 마지막 번호 + 1 을 씀, 2026-11-30 T755 2행) · tools/VibeManager/user_rules.json(R#), user_checks.json(U#) 의 같은 items id 2건 이상
예외 = tools/Harness/rules/improve_discover_ignore.csv(source 정규식, pattern 정규식, reason). 가린 건수가 0인 예외 행은 경고(결과 ignore_zero)로 냄. 원천 오류가 있으면 재지 않음(null)

  python tools/Harness/verify/improve_discover.py [--out <json>] [--days 3] [--if-changed]
  python tools/Harness/verify/improve_discover.py --selftest
"""
import collections, csv, datetime, glob, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from scan_io import write_json  # noqa: E402  쓰기 실패 다시 시도(VMO 20261130112707_SELF)
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
# D5 사실 폴더(개선안 20261205161956_SELF): ctx expectDir(전환 = Doc/asisfacts, 종전 값). AS-IS 단계(2) 대상 아님(신규 프로젝트)이면 D5 를 보지 않음
try:
    from vibe_ctx import resolve as _vc_resolve, stage_applies as _vc_stage
    _VC = _vc_resolve(); EXPECT_DIR = _VC['project']['expectDir']; ASIS_APPLIES = _vc_stage(_VC, 2).get('applies', True)
except Exception: EXPECT_DIR, ASIS_APPLIES = os.path.join(ROOT, 'Doc', 'asisfacts'), True
OUT_DEF =os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_DISCOVER.json')
IGN = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'improve_discover_ignore.csv')
SW = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'session_work.json')
DEFECTS = os.path.join(ROOT, 'Doc', 'verify', '_checker_defects.md')
USER_IDS = (('rno', '사용자 지시 규칙 번호(R) 중복', os.path.join(ROOT, 'tools', 'VibeManager', 'user_rules.json')),
            ('uno', '사용자 지적 번호(U) 중복', os.path.join(ROOT, 'tools', 'VibeManager', 'user_checks.json')))
RX_OPEN = re.compile(r'미확인|확인되지 않|확인 안 됨|다음 CheckList 실행|다음 실행 뒤|남은 UNKNOWN|남은 것|남은 일|미완료|미구현|창을? 다시 로드')
RX_TODO = re.compile(r'(?:#|//)\s*(?:TODO|FIXME|XXX|HACK)\b|(?:#|//).*(?:임시 처리|임시로 (?:막|끔|건너)|나중에 고칠)')  # 주석 안 표시만('미구현'은 대조표 업무 용어라 뺌)
RX_NOT_OPEN = re.compile(r'커밋(?:은)? 하지 않|force-push|푸시(?:는)? 하지 않|이관하지 않았|더 진행하지 않았|추측으로 고치지 않|(?:바꿨|고쳤|풀렸|적었)습니다|사람이 확인할 대상|^D[1-8] |D[1-8] 사람 세션|[\x27‘"]미확인·남은 일|^변경 (?:전|후):|"\s*[},]')  # 평상 보고 · 끝난 보고 · 탐지기 설명문(인용 포함) · 개선안 변경 전/후 문장 · JSON 조각(11-27 20261127203856_SELF, 11-28 20261128024110_SELF)
RX_TB = re.compile(r'Traceback \(most recent call last\):')
RX_TB_FILE = re.compile(r'File "([^"]+\.py)", line (\d+)')
RX_TB_ERR = re.compile(r'^(\w+(?:Error|Exception))\b[:\s]?(.*)$', re.M)
RX_NODE_ERR = re.compile(r'^\s*(?:Uncaught )?(TypeError|ReferenceError|SyntaxError|RangeError|Error): (.{0,120})$', re.M)
# VMO 20261202064724_SELF: Playwright 시간 초과 뒤 나오는 화면 닫힘 줄(fixtures/test.ts:56 이 그대로 다시 던짐)은 JS 오류가 아님
RX_PW_TIMEOUT = re.compile(r'Test timeout of \d+\s*ms exceeded\.')
PW_CLOSED = 'Target page, context or browser has been closed'
csv.field_size_limit(10 ** 9)


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def rd(p):
    if not os.path.exists(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def relp(p):
    return os.path.relpath(p, ROOT).replace('\\', '/')


def recent(p, days):
    try:
        return os.path.getmtime(p) >= datetime.datetime.now().timestamp() - days * 86400
    except OSError:
        return False


def ignores(bad=None):
    out = []
    for r in rd(IGN):
        try:
            out.append((re.compile(r.get('source') or '.*'), re.compile(r.get('pattern') or '.*'), r.get('reason', '')))
        except re.error as e:
            if bad is not None:
                bad.append({'source': r.get('source') or '', 'pattern': r.get('pattern') or '', 'reason': r.get('reason') or '', 'why': f'정규식 오류: {e}'})
    return out


class Acc:
    def __init__(self, ign):
        self.cl = {}; self.ign = ign; self.ignored = collections.Counter(); self.hits = collections.Counter()

    def add(self, kind, source, what, ref, text, n=1):
        for i_, (s_, p_, why) in enumerate(self.ign):
            if s_.search(source) and p_.search(text or what):
                self.hits[i_] += n; self.ignored[(why or '예외')[:60]] += n; return
        k = f'{kind}|{source}'[:120]
        c = self.cl.setdefault(k, {'key': k, 'kind': kind, 'what': what[:200], 'count': 0, 'screens': [], 'refs': [], 'samples': []})
        c['count'] += n
        if ref and ref not in c['refs'] and len(c['refs']) < 10:
            c['refs'].append(ref)
        if len(c['samples']) < 6 and text:
            c['samples'].append({'ref': ref, 'text': text[:300]})

    def zero(self):
        """가린 건수가 0인 예외 행(F6)"""
        return [{'source': s_.pattern, 'pattern': p_.pattern, 'reason': why or '', 'why': '가린 건수 0'} for i, (s_, p_, why) in enumerate(self.ign) if not self.hits[i]]


# 2026-11-29: '- 미확인' 으로 시작하지 않는 줄의 설명 속 '미확인'(따옴표 인용, 건수 변화, 문구·줄 이름)은 남은 일이 아님. CHANGELOG 전체 설명 줄 134개로 대조해 빠지는 줄 원문을 확인함
RX_QUOTE = re.compile(r"'[^']*'|\"[^\"]*\"|‘[^’]*’|“[^”]*”")
# VMO 20261129104538_SELF: '으로' 뒤에 '남김·남음·남아·남았·남습·남깁·남겼'이 오면 남은 일(tools/VibeManager/orch-history.js RX_DESC 와 같은 예외)
# VMO 20261202154632_SELF_2: 예외식 desc, stay, desc2 와 공용 표본은 tools/Harness/rules/open_text_rules.json 한 곳(orch-history.js 도 같은 파일을 읽음). 아래 식은 파일이 없거나 읽기, 컴파일 실패 때 쓰는 종전 식
OPEN_RULES_FILE = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'open_text_rules.json')


def _open_rules(p=OPEN_RULES_FILE):
    try:
        with open(p, encoding='utf-8-sig') as f:
            v = json.load(f)
        return v if isinstance(v, dict) else {}
    except (OSError, ValueError):
        return {}


OPEN_RULES = _open_rules()
OPEN_RULES_SRC = {}  # 키별 출처(file | code)


def _rx(key, fallback):
    p = OPEN_RULES.get(key)
    if isinstance(p, str) and p:
        try:
            r = re.compile(p); OPEN_RULES_SRC[key] = 'file'; return r
        except re.error:
            pass
    OPEN_RULES_SRC[key] = 'code'
    return re.compile(fallback)


RX_DESC = _rx('desc', r'미확인\s*\d+\s*건?\s*(?:으로(?!\s*남(?:[김음아았습깁]|겼(?!던)))|→)|미확인으로(?!\s*남(?:[김음아았습깁]|겼(?!던)))\s|미확인\s*(?:문구|줄)')
# session_work_scan.py 도 같은 식을 가져다 씀
RX_STAY = _rx('stay', r'[\'"‘“]?(?:원인 )?미확인[\'"’”]?으로 (?:남아|남았|남깁|남겼|적었|적혀)(?!던)')  # '미확인으로 남아/적었' = 남은 일(인용을 지우기 전에 봄)
RX_DESC2 = _rx('desc2', r'미확인 문장|미확인뿐인 조각|남은 일로 [세셌]|끝난 남은 일|남은 일(?:이 없음을 확인했|은 0건입니다)'  # 탐지기 설명, 끝난 확인 보고 속 낱말
                      # VMO 20261130112706_SELF: 답변 첫 줄, 옮김·확정 보고, 검사 이름, 건수 변화, 절 제목, 일감 이름, 다음 행동이 없는 동작 설명. 이 글만 지우고 나머지 글로 판정함
                      r'|^[\s*`>-]*\[T\d\d[^\]]*?적용:[^\]]*(?:\]|$)|남은 일을 (?:(?!못 )[^.,|]){0,40}?(?:옮겼|확정하게 했)|남은 일 나누기'
                      r'|남은 일이 [\d,]+건에서 [\d,]+건|남은 일 [\d,]+\s*건?\s*→\s*[\d,]+\s*건|남은 일[*`]* \(BATCH JOB 요청|미확인 목록 묶기|남은 것: 인자 없이 실행하면 종전대로 [가-힣]+함'
                      # VMO 20261130181917_SELF(T761): 동작 설명으로 문장이 끝남, 앞에 적은 미확인을 확인했다는 보고(일부, N건 중, 못, 않음이 끼면 남은 일)
                      r'|남은 (?:것|일)을 적고 마무리(?:합니다|함)(?=[.\s]*$)|미확인이라고 적은 (?:(?!미확인|못 | 중 |일부|않)[^.|]|\.(?=\w)){1,60}?확인했습니다'
                      # VMO DISCOVER 2026-12-02(T838): 남은 것이 없다고 끝낸 보고(세션 dbd126e9 13:37)
                      r'|남은 (?:것|일|항목)(?:은|이) 없습니다(?=[.\s]*$)')


def changelog_open(l):
    """CHANGELOG 설명 줄에 미확인이 남은 일로 적혔는가"""
    return '미확인' in RX_DESC.sub(' ', RX_QUOTE.sub(' ', l))


def record_open(sent, rx=RX_OPEN):
    """진행 기록 한 문장이 남은 일인가. 인용, 건수 변화, 탐지기 설명 속 낱말을 지운 뒤에도 rx 낱말이 남아야 함"""
    return bool(RX_STAY.search(sent) or rx.search(RX_DESC2.sub(' ', RX_DESC.sub(' ', RX_QUOTE.sub(' ', sent)))))


# VMO 20261130015558_SELF: 설치 폴더 복사 0개인 개선안 절의 '창 다시 로드 필요' 문구는 남은 일이 아님(orch-improve.js logChangelog 가 쓴 문구, 개선안 기록으로 확인될 때만 지움)
PROPS = os.path.join(ROOT, '.vibe', 'orch', 'proposals')
RX_CL_PROP = re.compile(r'^- 사용자\([^)]*\): 개선안 (\w+) 승인')
RELOAD_TXT = 'VS Code 실화면(창 다시 로드 필요).'
NO_COPY_WHY = '설치 폴더 복사 0개(개선안 기록)'


def no_copy_proposal(pid, props=None):
    """개선안 기록이 설치 폴더 복사 0개로 끝났는가. 기록이 없거나 못 읽거나 조건이 다르면 False(종전대로 셈). 복사 실패, 건너뛴 사유가 있으면 '0개 · CHANGELOG' 문구가 아님"""
    if not pid:
        return False
    try:
        with open(os.path.join(props or PROPS, pid + '.json'), encoding='utf-8') as f:
            j = json.load(f)
        return j.get('synced') == [] and any('설치 폴더 복사 0개 · CHANGELOG' in str(h.get('what') or '') for h in j.get('history') or [])
    except (OSError, ValueError, AttributeError, TypeError):
        return False


def changelog_items(ls, props=None):
    """CHANGELOG 앞 12절의 미확인 항목 [(줄 번호, 절 제목, 글, 뺀 사유)]. 뺀 사유가 있으면 세지 않음"""
    out = []; sec = 0; head = ''; pid = ''
    for i, l in enumerate(ls, 1):
        if l.startswith('## '):
            sec += 1; head = l[3:80]; pid = ''
            if sec > 12:
                break
            continue
        m = RX_CL_PROP.match(l)
        if m:
            pid = m.group(1)
        if l.startswith('- 미확인') or (l.startswith('- ') and changelog_open(l)):
            t = l[2:]; why = ''
            if t.startswith('미확인:') and RELOAD_TXT in t and no_copy_proposal(pid, props):
                rest = t[len('미확인:'):].replace(RELOAD_TXT, '', 1).strip()
                t = '미확인: ' + rest if rest else t
                why = '' if rest else NO_COPY_WHY
            out.append((i, head, t, why))
    return out


def d1_records(acc, days):
    """기록 문서의 남은 일: _ENGINE_MASTER 끝 150줄 · CHANGELOG 앞 12절"""
    p = os.path.join(ROOT, 'Doc', 'verify', '_ENGINE_MASTER.md')
    if os.path.exists(p):
        ls = open(p, encoding='utf-8', errors='replace').read().splitlines()
        base = max(0, len(ls) - 150)
        for i, l in enumerate(ls[base:], base + 1):
            for sent in re.split(r'(?<=[.다])\s+|\s·\s', l):
                if len(sent) > 10 and record_open(sent):
                    acc.add('D1', 'ENGINE_MASTER', '진행 기록의 남은 일·미확인', f'Doc/verify/_ENGINE_MASTER.md:{i}', sent.strip(' -'))
    p = os.path.join(ROOT, 'tools', 'VibeManager', 'CHANGELOG.md')
    if os.path.exists(p):
        ls = open(p, encoding='utf-8', errors='replace').read().splitlines()
        for i, head, t, why in changelog_items(ls):
            if why:
                acc.ignored[why] += 1; continue
            acc.add('D1', 'CHANGELOG', 'VM CHANGELOG 의 미확인 항목', f'tools/VibeManager/CHANGELOG.md:{i}', f'[{head}] {t}')


def d2_logs(acc, days):
    seen = collections.Counter()
    for p in glob.glob(os.path.join(ROOT, '.vibe', 'logs', '*')):
        if not os.path.isfile(p) or not recent(p, days) or os.path.getsize(p) > 30 * 1024 * 1024:
            continue
        try:
            t = open(p, encoding='utf-8', errors='replace').read()
        except OSError:
            continue
        for m in RX_TB.finditer(t):
            seg = t[m.end():m.end() + 6000]
            fs = [f for f in RX_TB_FILE.findall(seg) if 'site-packages' not in f[0] and 'Python3' not in f[0]]
            er = RX_TB_ERR.search(seg)
            if not er:
                continue
            src = os.path.basename(fs[-1][0]) if fs else '?'
            line = fs[-1][1] if fs else ''
            sig = f'{src}:{er.group(1)}'
            seen[sig] += 1
            acc.add('D2', sig, f'실행 로그 Python 오류 {src} {er.group(1)}', f'{relp(p)}', f'{src}:{line} {er.group(1)}: {er.group(2)[:160]}')
        for m in RX_NODE_ERR.finditer(t):
            if 'claude_orch' in p or 'Traceback' in m.group(0):
                continue
            if PW_CLOSED in m.group(2) and after_timeout(t, m.start(1)):  # m.start() 는 ^\s* 가 앞 빈 줄까지 먹어 앞당겨짐
                continue
            sig = f'node:{m.group(1)}:{re.sub(r"[0-9]+", "N", m.group(2))[:40]}'
            acc.add('D2', sig, f'실행 로그 JS 오류 {m.group(1)}', relp(p), m.group(0).strip()[:200])


def after_timeout(t, pos, n=6):
    """pos 줄 바로 앞 n줄 안에 Playwright 시간 초과 줄이 있는가"""
    s = t.rfind('\n', 0, pos) + 1
    return bool(RX_PW_TIMEOUT.search('\n'.join(t[:s].splitlines()[-n:])))


def timing_timeouts(lines, cut):
    """_test_timing.jsonl 줄 → 시험(full)별 마지막 줄이 timedOut 이고 at >= cut(UTC ISO) 인 [(줄 번호, 줄 dict)]. full 없는 옛 줄, _tmp spec, 깨진 줄은 건너뜀"""
    last = {}
    for i, l in enumerate(lines, 1):
        try:
            j = json.loads(l)
        except ValueError:
            continue
        if not isinstance(j, dict) or not j.get('full') or str(j.get('file') or '').startswith('_tmp'):
            continue
        last[j['full']] = (i, j)
    return [(i, j) for i, j in last.values() if j.get('status') == 'timedOut' and str(j.get('at') or '') >= cut]


def d2_timeouts(acc, days):
    """D2 E2E 시험 시간 초과(시험별 마지막 결과) = 묶음 e2e-timeout:<ID>"""
    cut = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=days)).strftime('%Y-%m-%dT%H:%M:%S')
    for p in sorted(glob.glob(os.path.join(ROOT, 'Doc', 'verify', '*', '_test_timing.jsonl'))):
        if not recent(p, days):
            continue
        sid = os.path.basename(os.path.dirname(p))
        with open(p, encoding='utf-8-sig', errors='replace') as f:
            ls = f.read().splitlines()
        for i, j in timing_timeouts(ls, cut):
            acc.add('D2', f'e2e-timeout:{sid}', f'E2E 시험 시간 초과(시험별 마지막 결과) {sid}', f'{relp(p)}:{i}', f"{j.get('title')} · {j.get('at')} · {str(j.get('err') or '')[:120]}")


def d3_todo(acc, days):
    pats = [('tools/Harness/verify', '*.py'), ('tools/E2E/lib', '*.ts'), ('tools/VibeManager', '*.js')]
    for d, g in pats:
        for p in glob.glob(os.path.join(ROOT, d, g)):
            if '.bak_' in p or not recent(p, max(days, 7)):
                continue
            try:
                ls = open(p, encoding='utf-8', errors='replace').read().splitlines()
            except OSError:
                continue
            for i, l in enumerate(ls, 1):
                if RX_TODO.search(l) and 'RX_TODO' not in l:
                    acc.add('D3', relp(p), f'코드의 미완 표시 {os.path.basename(p)}', f'{relp(p)}:{i}', l.strip()[:200])


def d4_selftest(acc, days):
    for p in glob.glob(os.path.join(ROOT, 'tools', 'Harness', 'verify', '*.py')):
        if '.bak_' in p or not recent(p, days):
            continue
        t = open(p, encoding='utf-8', errors='replace').read()
        if "__name__ == '__main__'" in t and '--selftest' not in t and len(t) > 3000:
            acc.add('D4', 'selftest', '자가 시험 없는 검증 도구(최근 바뀜)', relp(p), f'{relp(p)} {t.count(chr(10))}줄 · --selftest 없음')


def d5_facts(acc, days):
    if not ASIS_APPLIES:
        return
    scr = os.path.join(EXPECT_DIR, 'screens')
    rel_scr = os.path.relpath(scr, ROOT).replace('\\', '/')
    for led in glob.glob(os.path.join(ROOT, 'Doc', 'verify', '*', 'verify_ledger.csv')):
        sid = os.path.basename(os.path.dirname(led))
        sd = os.path.join(scr, sid)
        if not os.path.isdir(sd):
            continue
        if os.path.exists(os.path.join(sd, 'actions.csv')) and not os.path.exists(os.path.join(sd, 'lock_rules.csv')):
            acc.add('D5', 'lock_rules', '원장은 있는데 잠금 사실(lock_rules.csv) 없는 화면', sid, f'{sid}: Doc/verify/{sid}/verify_ledger.csv 있음 · {rel_scr}/{sid}/lock_rules.csv 없음')
        pe = sum(int(r.get('parse_errors') or 0) for r in rd(os.path.join(sd, 'files.csv')) if r.get('variant') == 'current')
        if pe:
            acc.add('D5', 'parse_errors', 'AS-IS 원문 파싱 오류가 있는 화면', sid, f'{sid}: files.csv current parse_errors 합 {pe}', pe)


def d6_ignores(acc, days):
    for p in glob.glob(os.path.join(ROOT, 'tools', 'Harness', 'rules', '*ignore*.csv')):
        if os.path.abspath(p) == os.path.abspath(IGN):
            continue
        for i, r in enumerate(rd(p), 2):
            if not (r.get('reason') or '').strip():
                acc.add('D6', os.path.basename(p), '근거 없는 예외 등록', f'{relp(p)}:{i}', json.dumps(r, ensure_ascii=False)[:200])


def d7_sessions(acc, days):
    try:
        j = json.load(open(SW, encoding='utf-8'))
    except (OSError, ValueError):
        return
    cut = (datetime.datetime.now() - datetime.timedelta(days=days)).strftime('%Y-%m-%d %H:%M')  # 최근 days 일만(at = 'YYYY-MM-DD HH:MM')
    for o in j.get('open_items') or []:
        if (o.get('at') or '') < cut:
            continue
        if not RX_OPEN.search(o.get('text', '')) or RX_NOT_OPEN.search(o.get('text', '')):
            continue
        acc.add('D7', f"session:{o.get('session')}", f"사람 세션 미확인·남은 일 {o.get('session')} {o.get('title', '')[:40]}", f"세션 {o.get('session')} {o.get('at')}", o.get('text', ''))


def dup_tnos(text):
    """같은 T번호로 시작하는 표 행이 2개 이상 → [(번호, [(줄, 설명 60자)])]. 코드 블록 안 줄은 보지 않음"""
    seen = collections.OrderedDict(); code = False
    for i, l in enumerate(text.splitlines(), 1):
        if l.lstrip().startswith('```'):
            code = not code
        m = None if code else re.match(r'\|\s*(T\d+)\s*\|\s*([^|]*)', l)
        if m:
            seen.setdefault(m.group(1), []).append((i, m.group(2).strip()[:60]))
    return [(k, v) for k, v in seen.items() if len(v) > 1]


def dup_ids(text):
    """JSON items 에서 같은 id 가 2건 이상 → [(번호, [(items 순번 0부터, 설명 60자)])]. id 없는 항목과 다른 칸(also 등)의 번호는 세지 않음"""
    seen = collections.OrderedDict()
    for i, x in enumerate(json.loads(text).get('items') or []):
        k = str(x.get('id') or '').strip()
        if k:
            seen.setdefault(k, []).append((i, str(x.get('rule') or x.get('symptom') or x.get('quote') or '').strip()[:60]))
    return [(k, v) for k, v in seen.items() if len(v) > 1]


def d8_tno(acc, days):
    # VMO 20261130104104_SELF(R288): T 번호 + 사용자 지시 규칙 R#, 사용자 지적 U#
    for src, what, p in USER_IDS:
        if not os.path.exists(p):
            continue
        with open(p, encoding='utf-8-sig') as f:
            dups = dup_ids(f.read())
        for k, v in dups:
            acc.add('D8', src, what, f'{relp(p)} items[{v[-1][0]}]', f'{k} {len(v)}건: ' + ' / '.join(f'items[{n}] {d}' for n, d in v))
    if not os.path.exists(DEFECTS):
        return
    for k, v in dup_tnos(open(DEFECTS, encoding='utf-8', errors='replace').read()):
        acc.add('D8', 'tno', '결함 번호(T) 중복', f'{relp(DEFECTS)}:{v[-1][0]}', f'{k} {len(v)}행: ' + ' / '.join(f'{n}행 {d}' for n, d in v))


DETECTORS = (d1_records, d2_logs, d2_timeouts, d3_todo, d5_facts, d6_ignores, d7_sessions, d8_tno)  # D4 = SELFTEST 영역(selftest_scan.py)


def fingerprint(days):
    h = hashlib.sha1()
    srcs = [os.path.join(ROOT, 'Doc', 'verify', '_ENGINE_MASTER.md'), os.path.join(ROOT, 'tools', 'VibeManager', 'CHANGELOG.md'), SW, IGN, DEFECTS] + [u[2] for u in USER_IDS]
    srcs += [p for p in glob.glob(os.path.join(ROOT, '.vibe', 'logs', '*')) if recent(p, days)]
    srcs += [p for p in glob.glob(os.path.join(ROOT, 'Doc', 'verify', '*', '_test_timing.jsonl')) if recent(p, days)]
    for d, g in (('tools/Harness/verify', '*.py'), ('tools/E2E/lib', '*.ts'), ('tools/VibeManager', '*.js'), ('tools/Harness/rules', '*ignore*.csv')):
        srcs += glob.glob(os.path.join(ROOT, d, g))
    srcs += glob.glob(os.path.join(ROOT, 'Doc', 'verify', '*', 'verify_ledger.csv'))
    for p in sorted(srcs):
        try:
            st = os.stat(p); h.update(f'{p}:{st.st_size}:{int(st.st_mtime)}'.encode())
        except OSError:
            pass
    return h.hexdigest()


def scan(days=3):
    ibad = []; acc = Acc(ignores(ibad)); errs = []
    for d in DETECTORS:
        try:
            d(acc, days)
        except Exception as e:  # 원천 하나가 깨져도 나머지는 센다
            errs.append(f'{d.__name__}: {e}')
    cls = sorted(acc.cl.values(), key=lambda c: (c['kind'], -c['count']))
    tot = collections.Counter(c['kind'] for c in cls)
    return {'at': now(), 'days': days, 'totals': dict(tot), 'clusters': cls, 'cluster_count': len(cls), 'ignored': dict(acc.ignored), 'ignore_zero': None if errs else ibad + acc.zero(), 'errors': errs,
            'tool': 'tools/Harness/verify/improve_discover.py'}


# 자기 시험 표본(session_work_scan.py --selftest 도 같은 표본을 씀)
DESC3_OFF = ('[T00 적용: 남은 영역 탐지기, 세션에 남은 일 BATCH JOB 등록 / Read: 이번 턴에 룰 파일을 열지 않음(자동 첨부 앞부분만)]',
             '탐지기가 없던 영역과 세션에 남은 일을 VMO 로 옮겼습니다.', '세션에 남은 일** (BATCH JOB 요청 `BQ20261130_104034`)',
             '세션 8개(이 세션, S-A, S-B)의 남은 일을 한 목록으로 확정하게 했습니다.', 'S6 남은 일 나누기 오판 1건을 새로 찾아 고쳤고, done 처리했습니다.',
             '게이트를 통과한 절의 run_all 실행 조각과 낱말 나열은 세지 않음 | 남은 일 831 → 809건(09:11:43) |', '| 210411 | S-Z | 자가진단 S6 미확인 목록 묶기 |',
             '임시 출력에서 세션 4f30164e의 남은 일이 6건에서 5건이 됐고, `engine_selfcheck`는 PASS 신규 0입니다.', '남은 것: 인자 없이 실행하면 종전대로 저장함.',
             '항목이 12시간 동안 하나도 안 끝나면 남은 것을 적고 마무리합니다.', '앞에서 미확인이라고 적은 `session_work_scan.py` 동시 편집은 확인했습니다.',
             '문서 작업에서 남은 것은 없습니다.')
DESC3_ON = ('남은 일은 4건이고 원인은 미확인입니다.', '원인은 미확인입니다.', '[T00 적용: 남은 일 등록] 원인은 미확인입니다.', '남은 일을 VMO 로 옮겼는지는 미확인입니다.',
            '남은 일을 VMO 로 못 옮겼습니다.', '남은 일을 VMO 로 옮길까요?', '남은 일이 6건에서 5건이 됐고 5건의 원인은 미확인입니다.', '남은 일 4건',
            '| 210411 | S-Z | 자가진단 S6 | 미확인 |', '남은 것: 인자 없이 실행하면 저장되는 동작 고치기',
            '남은 것을 적고 마무리하는 동작은 미확인입니다.', '남은 것을 적고 마무리합니다, 실제 회차는 미확인입니다.', '앞에서 미확인이라고 적은 3건 중 2건을 확인했습니다.',
            '앞에서 미확인이라고 적은 A 는 확인했습니다, B 는 미확인입니다.', '앞에서 미확인이라고 적은 A 는 확인하지 못했습니다.', '앞에서 미확인이라고 적은 일부를 확인했습니다.',
            '미확인이라고 적은 것이 남았는지 미확인입니다.', '남은 것은 없습니다만 원인은 미확인입니다.')


# VMO 20261201015103_SELF_2(F6): D1 표본 (원천, 남은 일이면 True, 줄). 잡히면 안 되는 쪽 = 설명 줄 오탐 문구
D1_SAMPLES = (
    ('ENGINE_MASTER', True, '- 원인은 미확인입니다.'),
    ('ENGINE_MASTER', True, '- 원장 반영은 다음 CheckList 실행 뒤 확인'),
    ('ENGINE_MASTER', False, '- 인용, 건수 변화, 탐지기 설명 속 낱말을 남은 일로 세지 않음.'),
    ('ENGINE_MASTER', False, "- 두 줄은 반영 전 상태와 계획인데, 그 안의 '미확인', '미측정'을 남은 일로 셌습니다."),
    ('CHANGELOG', True, '- 원인: 강제 종료 경위는 미확인.'),
    ('CHANGELOG', True, '- 확인: 미확인 3건 남음'),
    ('CHANGELOG', False, "- 변경: 적을 것이 없으면 '- 미확인:' 줄을 뺌"),
    ('CHANGELOG', False, '- 근거: 묶음 1개가 미확인 4건으로 나뉨'),
)


def d1_sample_errors(samples, ign):
    """D1 표본마다 d1_records 를 임시 기록 문서로 돌려 다른 판정 [문구]. 예외 행이 잡혀야 할 표본을 가리면 그 사유를 적음"""
    global ROOT
    import tempfile
    out = []; keep = ROOT
    with tempfile.TemporaryDirectory() as td:
        ps = {'ENGINE_MASTER': os.path.join(td, 'Doc', 'verify', '_ENGINE_MASTER.md'), 'CHANGELOG': os.path.join(td, 'tools', 'VibeManager', 'CHANGELOG.md')}
        for p in ps.values():
            os.makedirs(os.path.dirname(p))
        try:
            ROOT = td
            for i, (src, want, line) in enumerate(samples):
                for k, p in ps.items():
                    with open(p, 'w', encoding='utf-8') as f:
                        f.write('## 절\n' + (line + '\n' if k == src else ''))
                a = Acc(ign); d1_records(a, 3)
                if bool(a.cl) != want:
                    out.append(f'D1 표본 {i} ' + (f"예외 행이 가림({', '.join(a.ignored)})" if want and a.ignored else '못 잡음' if want else '오탐') + f': {line[:60]}')
        finally:
            ROOT = keep
    have = {(s, w) for s, w, _ in samples}
    return out + [f"{s} {'잡힘' if w else '안 잡힘'} 표본 없음" for s in ('ENGINE_MASTER', 'CHANGELOG') for w in (True, False) if (s, w) not in have]


def shared_sample_errors(rules=None):
    """open_text_rules.json 공용 표본 판정 대조. CHANGELOG 표본 = changelog_open, ENGINE_MASTER 표본 = record_open. D1_SAMPLES 가 공용 표본에 빠지면 어긋남"""
    rules = OPEN_RULES if rules is None else rules
    sm = [s for s in (rules.get('samples') or []) if isinstance(s, dict) and s.get('text')]
    if not sm:
        return ['공용 표본 없음(open_text_rules.json 못 읽음)'], 0
    out = []
    for i, s in enumerate(sm):
        t = s['text']
        got = changelog_open(t) if s.get('src') == 'CHANGELOG' else record_open(t)
        if got != bool(s.get('open')):
            out.append(f"공용 표본 {i}({s.get('src')}) 기대 {bool(s.get('open'))} 판정 {got}: {t[:60]}")
    have = {(s.get('src'), bool(s.get('open')), s['text']) for s in sm}
    out += [f'D1 표본이 공용 표본에 없음: {l[:60]}' for s_, w_, l in D1_SAMPLES if (s_, w_, l) not in have]
    return out, len(sm)


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    a = Acc([(re.compile('^D?CHANGELOG$'), re.compile('창 다시 로드'), '실화면 확인은 사람')])
    a.add('D1', 'CHANGELOG', 'x', 'r1', '미확인: 창 다시 로드 뒤 실화면')
    a.add('D1', 'CHANGELOG', 'x', 'r2', '미확인: 원장 반영')
    chk('예외 일치는 빼고 셈', a.cl['D1|CHANGELOG']['count'] == 1 and sum(a.ignored.values()) == 1)
    chk('F6 가린 건수 0 예외 행 = 경고', a.zero() == [] and [z['reason'] for z in Acc(a.ign).zero()] == ['실화면 확인은 사람'])
    # VMO 20261201015103_SELF_2(F6): D1 표본(실제 예외 행 적용) · 표본 1건을 뒤집으면 어긋남 1건 · 표본을 가리는 예외 행
    ri = ignores(); se = d1_sample_errors(D1_SAMPLES, ri)
    chk('F6 D1 표본(실제 예외 행 적용)' + (' ' + ' / '.join(se) if se else ''), se == [])
    for i, (s_, w_, l_) in enumerate(D1_SAMPLES):
        fl = [x for x in d1_sample_errors(D1_SAMPLES[:i] + ((s_, not w_, l_),) + D1_SAMPLES[i + 1:], ri) if not x.endswith(' 표본 없음')]
        chk(f'F6 D1 표본 {i}({s_}) 뒤집으면 어긋남 1건', len(fl) == 1 and fl[0].startswith(f'D1 표본 {i} '))
    # VMO 20261202154632_SELF_2: 공용 표본(orch-history.js 시험과 같은 표본, 같은 기대값)
    sse, ssn = shared_sample_errors()
    chk(f"공용 표본 대조 {ssn}건(식 출처 {', '.join(f'{k}={v}' for k, v in sorted(OPEN_RULES_SRC.items()))})" + (' ' + ' / '.join(sse) if sse else ''), sse == [] and set(OPEN_RULES_SRC.values()) == {'file'})
    chk('F6 예외 행이 잡혀야 할 표본을 가림 · 표본 빠짐 = 어긋남', d1_sample_errors(D1_SAMPLES, [(re.compile('^CHANGELOG$'), re.compile('경위는'), '넓은 예외')]) == ['D1 표본 4 예외 행이 가림(넓은 예외): - 원인: 강제 종료 경위는 미확인.']
        and d1_sample_errors([s for s in D1_SAMPLES if s[:2] != ('CHANGELOG', False)], []) == ['CHANGELOG 안 잡힘 표본 없음'])
    seg = 'Traceback (most recent call last):\n  File "C:\\\\x\\\\judge.py", line 12, in f\nKeyError: \'A\'\n'
    m = RX_TB.search(seg); fs = RX_TB_FILE.findall(seg[m.end():]); er = RX_TB_ERR.search(seg[m.end():])
    chk('Traceback 파일·줄·오류', fs and fs[-1][1] == '12' and er.group(1) == 'KeyError')
    chk('미완 표시 = 주석만', bool(RX_TODO.search('# TODO: 고칠 것')) and not RX_TODO.search('todo_list = []') and not RX_TODO.search("RX = re.compile(r'대조표 상태 미구현')"))
    chk('평상 보고 문장 제외', bool(RX_NOT_OPEN.search('커밋은 하지 않았습니다.')))
    chk('남은 일 문장', bool(RX_OPEN.search('원장 반영은 다음 CheckList 실행 뒤 확인')) and not RX_OPEN.search('PASS 입니다'))
    chk('CHANGELOG 설명 줄의 인용·건수 변화·문구 이름 제외', not any(changelog_open(s) for s in ("- 변경: 적을 것이 없으면 '- 미확인:' 줄을 뺌", '- 근거: 묶음 1개가 미확인 4건으로 나뉨', '- 변경 파일: x.js(미확인 줄)'))
        and all(changelog_open(s) for s in ('- 확인: 설치 폴더 cmp 일치. VS Code 실화면 미확인(창 다시 로드 필요)', '- 확인: 미확인 3건 남음', '- 원인: 강제 종료 경위는 미확인.')))
    stay = ('- 원인: 강제 종료 경위는 미확인으로 남김.', '- 확인: 실화면은 미확인으로 남음', '- 원인은 미확인으로 남아 있음', '- 확인: 미확인 3건으로 남음', '- 원인은 미확인으로 남겼음')
    desc = ("- 변경: 적을 것이 없으면 '- 미확인:' 줄을 뺌", '- 근거: 묶음 1개가 미확인 4건으로 나뉨', '- 변경 파일: x.js(미확인 줄)', '- 변경: 빈 칸을 미확인으로 적음', '- 원인: 같은 경로로 설명됨(미확인으로 남겼던 항목).')
    chk('미확인으로 남김·미확인 N건으로 남음 = 남은 일(CHANGELOG, 진행 기록)', all(changelog_open(s) and record_open(s) for s in stay) and not any(changelog_open(s) or record_open(s) for s in desc))
    chk('진행 기록 = 탐지기 설명 속 낱말 제외, 남은 일 유지', not record_open('인용, 건수 변화, 건수만 적은 표 행, 탐지기 설명, JSON 조각 속 낱말을 남은 일로 세지 않음.') and record_open('다른 5건 미확인.') and record_open('원장 반영은 다음 CheckList 실행 뒤 확인'))
    # VMO 20261130092211_SELF(T756): 판정 도구 설명과 끝난 확인 보고 속 낱말
    chk('탐지기 설명·끝난 확인 보고 속 남은 일 낱말 제외', not any(record_open(s) for s in (
        '글이 미실행, 미측정, 미확인뿐인 조각은 항목에서 뺍니다.', "두 줄은 반영 전 상태와 계획인데, 그 안의 '미확인', '미측정'을 남은 일로 셌습니다.",
        '빠진 23문장을 읽어 남은 일이 없음을 확인했고, 새로 생긴 문장은 0건입니다.', '현재 식으로 빠지는 77문장을 읽은 결과 문장으로 적은 남은 일은 0건입니다.')))
    chk('같은 낱말이 있어도 남은 일은 유지', all(record_open(s) for s in (
        '남은 일이 없는지 미확인입니다.', '남은 일은 10건입니다.', '남은 일로 셌던 3건의 원인은 미확인입니다.',
        '미확인뿐인 조각의 처리는 다음 실행 뒤 확인합니다.', '남은 일이 없음을 확인하지 못했습니다.')))
    # VMO 20261130112706_SELF: 표본 원문 = work_DISCOVER.json 10:45 · 남은 일 유지 문장은 같은 낱말을 씀
    chk('답변 첫 줄·옮김 보고·검사 이름·건수 변화·일감 이름·동작 설명 제외', not any(record_open(s) for s in DESC3_OFF))
    chk('옮김 보고·건수 변화와 같은 낱말이 있어도 남은 일은 유지', all(record_open(s) for s in DESC3_ON))
    _dt = '| 번호 | 내용 |\n|---|---|\n| T1 | 가 |\n| T2 | 나 |\n```\n| T2 | 예시 |\n```\n| T12 | 다 T2 | T1 |\n'
    chk('결함 번호 중복 없음(코드 블록, 다른 칸의 번호는 안 셈)', dup_tnos(_dt) == [])
    chk('결함 번호 중복 1건', dup_tnos(_dt + '| T2 | 라 |\n') == [('T2', [(4, '나'), (9, '라')])])
    _dj = [{'id': 'R1', 'rule': '가', 'also': [{'id': 'R2'}]}, {'id': 'R2', 'rule': '나'}, {'id': 'R12', 'rule': 'R2'}, {'rule': '번호 없음'}, {'rule': '번호 없음'}]
    chk('R#, U# 번호 중복 없음(다른 칸의 번호, 번호 없는 항목은 안 셈)', dup_ids(json.dumps({'items': _dj})) == [] and dup_ids('{}') == [])
    chk('R# 번호 중복 1건', dup_ids(json.dumps({'items': _dj + [{'id': 'R2', 'quote': '라'}]})) == [('R2', [(1, '나'), (5, '라')])])
    chk('U# 번호 중복 1건', dup_ids(json.dumps({'items': [{'id': 'U9', 'symptom': '가'}, {'id': 'U10'}, {'id': 'U9', 'symptom': '나'}]})) == [('U9', [(0, '가'), (2, '나')])])
    chk('D8 원천 = user_rules.json, user_checks.json', [(u[0], os.path.basename(u[2]), os.path.exists(u[2])) for u in USER_IDS] == [('rno', 'user_rules.json', True), ('uno', 'user_checks.json', True)])
    chk('끝난 보고 제외',bool(RX_NOT_OPEN.search("'원인 미확인'을 위 확인 결과로 바꿨습니다.")) and not RX_NOT_OPEN.search('원인은 미확인입니다.'))
    chk('탐지기 설명문·JSON 조각 제외', bool(RX_NOT_OPEN.search('D7 사람 세션이 남긴 미확인 문장')) and bool(RX_NOT_OPEN.search('미확인", "measure": 1')))
    chk('탐지기 설명문 인용·변경 전/후 문장 제외', all(RX_NOT_OPEN.search(s) for s in ("탐지기 설명문('D7 사람 세션이 남긴 미확인 문장')", "답변에 남긴 '미확인·남은 일' 문장을 모읍니다.", '변경 후: check.js 가 정해진 미구현 건수를 내는지 확인.')) and not RX_NOT_OPEN.search('원인은 미확인입니다.'))
    global SW
    import tempfile
    old_sw = SW; td = tempfile.mkdtemp()
    try:
        SW = os.path.join(td, 'session_work.json'); t0 = datetime.datetime.now()
        items = [{'session': 'aaaa1111', 'at': (t0 - datetime.timedelta(days=10)).strftime('%Y-%m-%d %H:%M'), 'text': '원인은 미확인입니다.'},
                 {'session': 'bbbb2222', 'at': (t0 - datetime.timedelta(hours=2)).strftime('%Y-%m-%d %H:%M'), 'text': '원인은 미확인입니다.'}]
        json.dump({'open_items': items}, open(SW, 'w', encoding='utf-8'), ensure_ascii=False)
        a7 = Acc([]); d7_sessions(a7, 3)
        chk('D7 기간 = 최근 days 일만', list(a7.cl) == ['D7|session:bbbb2222'])
    finally:
        SW = old_sw
        try:
            os.remove(os.path.join(td, 'session_work.json')); os.rmdir(td)
        except OSError:
            pass
    with tempfile.TemporaryDirectory() as pd:
        def prop(pid, synced, what):
            with open(os.path.join(pd, pid + '.json'), 'w', encoding='utf-8') as f:
                json.dump({'synced': synced, 'history': [{'what': what}]}, f, ensure_ascii=False)
        prop('P0', [], '게이트 통과: 정의 정합 통과 · 설치 폴더 복사 0개 · CHANGELOG 절 추가')
        prop('P1', ['a.js'], '게이트 통과: 정의 정합 통과 · 설치 폴더 복사 1개 · CHANGELOG 절 추가')
        prop('PF', [], '게이트 통과: 정의 정합 통과 · 설치 폴더 복사 0개 · 복사 실패 1개 · CHANGELOG 절 추가')
        prop('PS', [], '게이트 통과: 정의 정합 통과 · 설치 폴더 복사 0개 (설치 폴더 없음) · CHANGELOG 절 추가')
        with open(os.path.join(pd, 'PB.json'), 'w', encoding='utf-8') as f:
            f.write('{')

        def one(pid, tail='VS Code 실화면(창 다시 로드 필요).'):
            return changelog_items(['## 절', f'- 사용자(2026-11-30): 개선안 {pid} 승인(VM 자가진단 S16). 근거 = x', f'- 미확인: {tail}'], pd)[0][2:]
        raw = '미확인: ' + RELOAD_TXT
        chk('설치 폴더 복사 0개 절의 창 다시 로드 문구 제외', one('P0') == (raw, NO_COPY_WHY))
        chk('복사 1개 절 유지', one('P1') == (raw, ''))
        chk("복사 0개라도 '반영 뒤 확인 1건' 유지", one('P0', RELOAD_TXT + ' 반영 뒤 확인 1건: 전환한 날 차이 줄 수 1..') == ('미확인: 반영 뒤 확인 1건: 전환한 날 차이 줄 수 1..', ''))
        chk("'설치 폴더 복사 실패' 유지", one('PF', RELOAD_TXT + ' 설치 폴더 복사 실패 1개.') == (raw + ' 설치 폴더 복사 실패 1개.', '') and one('PF') == (raw, ''))
        chk('복사 건너뜀 사유 절 유지', one('PS') == (raw, ''))
        chk('기록 파일 없음·못 읽음 유지', one('PX') == (raw, '') and one('PB') == (raw, ''))
        nx = changelog_items(['## 절1', '- 사용자(2026-11-30): 개선안 P0 승인(VM)', '## 절2', f'- {raw}'], pd)
        chk('앞 절의 개선안이 다음 절에 이어지지 않음', [x[3] for x in nx] == [''])
    # VMO 20261202064724_SELF: D2 시간 초과 뒤 화면 닫힘 줄 · _test_timing.jsonl 시험별 마지막 결과(임시 ROOT 로 실제 탐지기를 돌림)
    global ROOT
    keep_root = ROOT
    with tempfile.TemporaryDirectory() as rt:
        try:
            ROOT = rt
            os.makedirs(os.path.join(rt, '.vibe', 'logs'))
            closed = '    Error: page.origWait: Target page, context or browser has been closed\n'
            with open(os.path.join(rt, '.vibe', 'logs', 'a.log'), 'w', encoding='utf-8') as f:
                f.write('  1) x\n\n    Test timeout of 600000ms exceeded.\n\n' + closed)
            a2 = Acc([]); d2_logs(a2, 3)
            chk('D2 시간 초과 뒤 화면 닫힘 줄은 안 잡힘', a2.cl == {})
            with open(os.path.join(rt, '.vibe', 'logs', 'b.log'), 'w', encoding='utf-8') as f:
                f.write('  1) x\n' + '\n' * 7 + '    Test timeout of 600000ms exceeded.\n' + '\n' * 6 + closed + 'z\n' + closed)
            a2 = Acc([]); d2_logs(a2, 3)
            chk('D2 시간 초과 없는(7줄 밖) 같은 문구는 잡힘', [c['count'] for c in a2.cl.values()] == [2])
            vd = os.path.join(rt, 'Doc', 'verify', 'X1'); os.makedirs(vd)
            u = datetime.datetime.now(datetime.timezone.utc)
            iso = lambda d: (u - datetime.timedelta(days=d)).strftime('%Y-%m-%dT%H:%M:%S.000Z')

            def tl(full, st, d, file='_verify.spec.ts'):
                return json.dumps({'file': file, 'title': full, 'full': full, 'status': st, 'at': iso(d), 'err': 'Test timeout of 1ms exceeded.' if st == 'timedOut' else ''}, ensure_ascii=False)
            rows = [tl('A', 'passed', 1), tl('A', 'timedOut', 0.5),            # 마지막 timedOut → 1건
                    tl('B', 'timedOut', 1), tl('B', 'passed', 0.5),            # 뒤에 passed → 0건
                    tl('C', 'timedOut', 10),                                   # 기간 밖 → 0건
                    '{깨진 줄', json.dumps({'status': 'timedOut', 'at': iso(0.1)}),  # 깨진 줄 · full 없는 옛 줄
                    tl('D', 'timedOut', 0.2, '_tmp_x.spec.ts'),                # _tmp spec → 0건
                    tl('E', 'timedOut', 0.3)]                                  # 깨진 줄 뒤에도 셈 → 1건
            with open(os.path.join(vd, '_test_timing.jsonl'), 'w', encoding='utf-8') as f:
                f.write('\n'.join(rows) + '\n')
            a2 = Acc([]); d2_timeouts(a2, 3); c2 = a2.cl.get('D2|e2e-timeout:X1') or {}
            got = sorted(s['text'].split(' · ')[0] for s in c2.get('samples', []))
            chk('D2 마지막 timedOut = 1건 · 뒤 passed·기간 밖·_tmp·full 없음 = 0건 · 깨진 줄 뒤에도 셈', list(a2.cl) == ['D2|e2e-timeout:X1'] and c2['count'] == 2 and got == ['A', 'E'])
            fp1 = fingerprint(3); os.remove(os.path.join(vd, '_test_timing.jsonl'))
            chk('fingerprint 원천에 _test_timing.jsonl', fp1 != fingerprint(3))
        finally:
            ROOT = keep_root
    # 개선안 20261205161956_SELF: D5 사실 폴더 = ctx expectDir, 신규 프로젝트(AS-IS 단계 대상 아님) = D5 안 봄
    global EXPECT_DIR, ASIS_APPLIES
    keep_ed, keep_ap = EXPECT_DIR, ASIS_APPLIES
    with tempfile.TemporaryDirectory() as rt:
        try:
            ROOT = rt; EXPECT_DIR = os.path.join(rt, 'Doc', 'spec')
            os.makedirs(os.path.join(rt, 'Doc', 'verify', 'X5')); os.makedirs(os.path.join(EXPECT_DIR, 'screens', 'X5'))
            open(os.path.join(rt, 'Doc', 'verify', 'X5', 'verify_ledger.csv'), 'w').close(); open(os.path.join(EXPECT_DIR, 'screens', 'X5', 'actions.csv'), 'w').close()
            ASIS_APPLIES = True; a5 = Acc([]); d5_facts(a5, 3)
            s5 = [s['text'] for c in a5.cl.values() for s in c.get('samples', [])]
            chk('D5 = expectDir 아래 화면 사실 · 문구에 그 폴더', len(a5.cl) == 1 and any('Doc/spec/screens/X5/lock_rules.csv' in t for t in s5))
            ASIS_APPLIES = False; a5 = Acc([]); d5_facts(a5, 3)
            chk('D5 신규 프로젝트(AS-IS 단계 대상 아님) = 안 봄', a5.cl == {})
        finally:
            ROOT, EXPECT_DIR, ASIS_APPLIES = keep_root, keep_ed, keep_ap
    r = scan(3)
    chk('실제 스캔 실행(원천 오류 0)', not r['errors'])
    global IGN, DETECTORS
    keep_ = IGN, DETECTORS
    with tempfile.TemporaryDirectory() as d_:
        try:
            IGN = os.path.join(d_, 'ign.csv')
            with open(IGN, 'w', encoding='utf-8', newline='') as f:
                csv.writer(f).writerows([['source', 'pattern', 'reason'], ['^S$', '가림', '가'], ['^S$', '없음', '나'], ['[', 'x', '다']])

            def one_(acc, days):
                acc.add('D1', 'S', 'w', 'r', '가림')

            def boom_(acc, days):
                raise ValueError('원천 오류')
            DETECTORS = (one_,); z = scan(3)['ignore_zero']
            DETECTORS = (boom_,); ze = scan(3)['ignore_zero']
        finally:
            IGN, DETECTORS = keep_
    chk('F6 scan 예외 경고 = 정규식 오류 행 · 가린 건수 0 행 · 원천 오류면 재지 않음', [(x['reason'], x['why'].split(':')[0]) for x in z] == [('다', '정규식 오류'), ('나', '가린 건수 0')] and ze is None)
    # VMO 20261204040426_SELF: D4 는 SELFTEST 영역(selftest_scan.py)으로 넘김. 발굴 결과에 D4 0건
    d4 = scan(3)
    chk(f"D4 0건(SELFTEST 영역으로 넘김) · DETECTORS 에 d4_selftest 없음 · 결과 D4 {d4['totals'].get('D4', 0)}건", d4_selftest not in DETECTORS and not d4['totals'].get('D4'))
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    a = sys.argv
    # 2026-11-29: 모르는 옵션(--help 등)이면 사용법만 찍고 끝냄(스캔이 돌아 기본 결과 파일을 덮어쓰지 않게)
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--days', '--if-changed')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF
    days = float(a[a.index('--days') + 1]) if '--days' in a else 3
    fp = fingerprint(days)
    if '--if-changed' in a and os.path.exists(out):
        try:
            prev = json.load(open(out, encoding='utf-8'))
            if prev.get('fingerprint') == fp:
                print(f"[discover] 원천 변화 없음 · 지난 결과 유지({prev.get('at')})"); return 0
        except (OSError, ValueError):
            pass
    r = scan(days); r['fingerprint'] = fp
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write_json(out, r, indent=1)
    print(f"[discover] 최근 {days:g}일 · " + ' · '.join(f'{k} {v}묶음' for k, v in sorted(r['totals'].items())) + f" · 예외 {sum(r['ignored'].values())} · 원천 오류 {len(r['errors'])} → {relp(out)}")
    for e in r['errors']:
        print('  !', e)
    for z in r['ignore_zero'] or []:
        print(f"  ! 경고 예외 행 {z['why']}: {z['source']} / {z['pattern']} ({z['reason'][:60]})")
    return 0


if __name__ == '__main__':
    sys.exit(main())
