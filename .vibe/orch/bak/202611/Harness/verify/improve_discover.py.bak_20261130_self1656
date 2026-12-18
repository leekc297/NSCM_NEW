# -*- coding: utf-8 -*-
"""improve_discover.py — VMO 보완 대상 발굴(2026-11-27 사용자 지시 '현재 작업을 이어받는 것만이 아니고, 보완 대상을 도출하는 기능을 폭넓게 VMO 기능으로')

VM 의 파싱 → 분석 → 개발 → 보완 → 시험 → CheckList 산출물과 기록에서 '아직 안 끝났거나 고장 난 곳'을 코드로 찾아 묶는다. 파일을 고치지 않는다(읽기만).
VMO 작업 영역 DISCOVER(tools/Harness/rules/vmo_work_areas.csv)로 등록돼 orch-sessionwork.js 가 돌리고, 새 묶음을 진단(tools/Harness/prompts/vmo_work_discover.md)해 개선안으로 올린다.

발굴 원천(묶음 key = D#|원천)
  D1 기록 문서의 남은 일       Doc/verify/_ENGINE_MASTER.md 최근 줄 · tools/VibeManager/CHANGELOG.md 최근 절의 '미확인·남은·다음 CheckList' 문장
  D2 실행 로그 오류            .vibe/logs/*.log·*.txt (최근 days 일) 의 Python Traceback · node Error 를 (스크립트, 오류 종류)로 묶음
  D3 코드의 미완 표시          tools/Harness/verify/*.py · tools/E2E/lib/*.ts · tools/VibeManager/*.js 의 TODO·FIXME·미구현·임시 처리 표시
  D4 자가 시험 없는 도구       tools/Harness/verify/*.py 중 main 이 있는데 --selftest 가 없는 파일(최근 days 일 안에 바뀐 것)
  D5 AS-IS 사실 결손           Doc/asisfacts/screens/<ID> 중 원장(Doc/verify/<ID>/verify_ledger.csv)이 있는데 잠금 사실(lock_rules.csv)이 없는 화면 · files.csv parse_errors > 0
  D6 근거 없는 예외 등록       tools/Harness/rules/*ignore*.csv 의 reason 빈 행
  D7 사람 세션이 남긴 미확인   .vibe/orch/selfcheck/session_work.json open_items(session_work_scan.py 가 데스크톱·VS Code 세션 답변에서 모음)
  D8 결함 번호 중복            Doc/verify/_checker_defects.md 의 같은 T번호 행 2개 이상(여러 세션이 같은 때에 마지막 번호 + 1 을 씀, 2026-11-30 T755 2행)
예외 = tools/Harness/rules/improve_discover_ignore.csv(source 정규식, pattern 정규식, reason)

  python tools/Harness/verify/improve_discover.py [--out <json>] [--days 3] [--if-changed]
  python tools/Harness/verify/improve_discover.py --selftest
"""
import collections, csv, datetime, glob, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'work_DISCOVER.json')
IGN = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'improve_discover_ignore.csv')
SW = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'session_work.json')
DEFECTS = os.path.join(ROOT, 'Doc', 'verify', '_checker_defects.md')
RX_OPEN = re.compile(r'미확인|확인되지 않|확인 안 됨|다음 CheckList 실행|다음 실행 뒤|남은 UNKNOWN|남은 것|남은 일|미완료|미구현|창을? 다시 로드')
RX_TODO = re.compile(r'(?:#|//)\s*(?:TODO|FIXME|XXX|HACK)\b|(?:#|//).*(?:임시 처리|임시로 (?:막|끔|건너)|나중에 고칠)')  # 주석 안 표시만('미구현'은 대조표 업무 용어라 뺌)
RX_NOT_OPEN = re.compile(r'커밋(?:은)? 하지 않|force-push|푸시(?:는)? 하지 않|이관하지 않았|더 진행하지 않았|추측으로 고치지 않|(?:바꿨|고쳤|풀렸|적었)습니다|사람이 확인할 대상|^D[1-8] |D[1-8] 사람 세션|[\x27‘"]미확인·남은 일|^변경 (?:전|후):|"\s*[},]')  # 평상 보고 · 끝난 보고 · 탐지기 설명문(인용 포함) · 개선안 변경 전/후 문장 · JSON 조각(11-27 20261127203856_SELF, 11-28 20261128024110_SELF)
RX_TB = re.compile(r'Traceback \(most recent call last\):')
RX_TB_FILE = re.compile(r'File "([^"]+\.py)", line (\d+)')
RX_TB_ERR = re.compile(r'^(\w+(?:Error|Exception))\b[:\s]?(.*)$', re.M)
RX_NODE_ERR = re.compile(r'^\s*(?:Uncaught )?(TypeError|ReferenceError|SyntaxError|RangeError|Error): (.{0,120})$', re.M)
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


def ignores():
    out = []
    for r in rd(IGN):
        try:
            out.append((re.compile(r.get('source') or '.*'), re.compile(r.get('pattern') or '.*'), r.get('reason', '')))
        except re.error:
            pass
    return out


class Acc:
    def __init__(self, ign):
        self.cl = {}; self.ign = ign; self.ignored = collections.Counter()

    def add(self, kind, source, what, ref, text, n=1):
        for s_, p_, why in self.ign:
            if s_.search(source) and p_.search(text or what):
                self.ignored[(why or '예외')[:60]] += n; return
        k = f'{kind}|{source}'[:120]
        c = self.cl.setdefault(k, {'key': k, 'kind': kind, 'what': what[:200], 'count': 0, 'screens': [], 'refs': [], 'samples': []})
        c['count'] += n
        if ref and ref not in c['refs'] and len(c['refs']) < 10:
            c['refs'].append(ref)
        if len(c['samples']) < 6 and text:
            c['samples'].append({'ref': ref, 'text': text[:300]})


# 2026-11-29: '- 미확인' 으로 시작하지 않는 줄의 설명 속 '미확인'(따옴표 인용, 건수 변화, 문구·줄 이름)은 남은 일이 아님. CHANGELOG 전체 설명 줄 134개로 대조해 빠지는 줄 원문을 확인함
RX_QUOTE = re.compile(r"'[^']*'|\"[^\"]*\"|‘[^’]*’|“[^”]*”")
# VMO 20261129104538_SELF: '으로' 뒤에 '남김·남음·남아·남았·남습·남깁·남겼'이 오면 남은 일(tools/VibeManager/orch-history.js RX_DESC 와 같은 예외)
RX_DESC = re.compile(r'미확인\s*\d+\s*건?\s*(?:으로(?!\s*남(?:[김음아았습깁]|겼(?!던)))|→)|미확인으로(?!\s*남(?:[김음아았습깁]|겼(?!던)))\s|미확인\s*(?:문구|줄)')
# session_work_scan.py 도 같은 식을 가져다 씀
RX_STAY = re.compile(r'[\'"‘“]?(?:원인 )?미확인[\'"’”]?으로 (?:남아|남았|남깁|남겼|적었|적혀)(?!던)')  # '미확인으로 남아/적었' = 남은 일(인용을 지우기 전에 봄)
RX_DESC2 = re.compile(r'미확인 문장|미확인뿐인 조각|남은 일로 [세셌]|끝난 남은 일|남은 일(?:이 없음을 확인했|은 0건입니다)')  # 탐지기 설명, 끝난 확인 보고 속 낱말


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
            sig = f'node:{m.group(1)}:{re.sub(r"[0-9]+", "N", m.group(2))[:40]}'
            acc.add('D2', sig, f'실행 로그 JS 오류 {m.group(1)}', relp(p), m.group(0).strip()[:200])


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
    scr = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens')
    for led in glob.glob(os.path.join(ROOT, 'Doc', 'verify', '*', 'verify_ledger.csv')):
        sid = os.path.basename(os.path.dirname(led))
        sd = os.path.join(scr, sid)
        if not os.path.isdir(sd):
            continue
        if os.path.exists(os.path.join(sd, 'actions.csv')) and not os.path.exists(os.path.join(sd, 'lock_rules.csv')):
            acc.add('D5', 'lock_rules', '원장은 있는데 잠금 사실(lock_rules.csv) 없는 화면', sid, f'{sid}: Doc/verify/{sid}/verify_ledger.csv 있음 · Doc/asisfacts/screens/{sid}/lock_rules.csv 없음')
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


def d8_tno(acc, days):
    if not os.path.exists(DEFECTS):
        return
    for k, v in dup_tnos(open(DEFECTS, encoding='utf-8', errors='replace').read()):
        acc.add('D8', 'tno', '결함 번호(T) 중복', f'{relp(DEFECTS)}:{v[-1][0]}', f'{k} {len(v)}행: ' + ' / '.join(f'{n}행 {d}' for n, d in v))


DETECTORS = (d1_records, d2_logs, d3_todo, d4_selftest, d5_facts, d6_ignores, d7_sessions, d8_tno)


def fingerprint(days):
    h = hashlib.sha1()
    srcs = [os.path.join(ROOT, 'Doc', 'verify', '_ENGINE_MASTER.md'), os.path.join(ROOT, 'tools', 'VibeManager', 'CHANGELOG.md'), SW, IGN, DEFECTS]
    srcs += [p for p in glob.glob(os.path.join(ROOT, '.vibe', 'logs', '*')) if recent(p, days)]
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
    acc = Acc(ignores()); errs = []
    for d in DETECTORS:
        try:
            d(acc, days)
        except Exception as e:  # 원천 하나가 깨져도 나머지는 센다
            errs.append(f'{d.__name__}: {e}')
    cls = sorted(acc.cl.values(), key=lambda c: (c['kind'], -c['count']))
    tot = collections.Counter(c['kind'] for c in cls)
    return {'at': now(), 'days': days, 'totals': dict(tot), 'clusters': cls, 'cluster_count': len(cls), 'ignored': dict(acc.ignored), 'errors': errs,
            'tool': 'tools/Harness/verify/improve_discover.py'}


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    a = Acc([(re.compile('^D?CHANGELOG$'), re.compile('창 다시 로드'), '실화면 확인은 사람')])
    a.add('D1', 'CHANGELOG', 'x', 'r1', '미확인: 창 다시 로드 뒤 실화면')
    a.add('D1', 'CHANGELOG', 'x', 'r2', '미확인: 원장 반영')
    chk('예외 일치는 빼고 셈', a.cl['D1|CHANGELOG']['count'] == 1 and sum(a.ignored.values()) == 1)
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
    _dt = '| 번호 | 내용 |\n|---|---|\n| T1 | 가 |\n| T2 | 나 |\n```\n| T2 | 예시 |\n```\n| T12 | 다 T2 | T1 |\n'
    chk('결함 번호 중복 없음(코드 블록, 다른 칸의 번호는 안 셈)', dup_tnos(_dt) == [])
    chk('결함 번호 중복 1건', dup_tnos(_dt + '| T2 | 라 |\n') == [('T2', [(4, '나'), (9, '라')])])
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
    r = scan(3)
    chk('실제 스캔 실행(원천 오류 0)', not r['errors'])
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
    json.dump(r, open(out + '.tmp', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(out + '.tmp', out)
    print(f"[discover] 최근 {days:g}일 · " + ' · '.join(f'{k} {v}묶음' for k, v in sorted(r['totals'].items())) + f" · 예외 {sum(r['ignored'].values())} · 원천 오류 {len(r['errors'])} → {relp(out)}")
    for e in r['errors']:
        print('  !', e)
    return 0


if __name__ == '__main__':
    sys.exit(main())
