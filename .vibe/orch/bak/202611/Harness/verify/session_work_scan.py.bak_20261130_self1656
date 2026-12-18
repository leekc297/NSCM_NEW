# -*- coding: utf-8 -*-
"""session_work_scan.py — 사람이 진행한 Claude 세션(데스크톱·VS Code)의 보완 작업 수집(2026-11-27 사용자 지시
'현재 클로드 데스크톱에서 보완하고 있는 것을 VMO 가 자동 검출해서 보완할 수 있도록')

~/.claude/projects/c--Projects-NSCM*/*.jsonl 세션 기록에서 entrypoint 가 claude-desktop · claude-vscode 인 세션만 읽는다
(sdk-cli = VM·VMO 자동 호출은 뺌). 세션마다 고친 파일(Edit·Write), 실행한 검증 명령, 사용자 요청, 결함 기록(_checker_defects.md 의 T번호 행)을 모아
작업 영역(tools/Harness/rules/vmo_work_areas.csv)으로 묶는다. 파일을 고치지 않는다(읽기만 · 읽은 위치만 상태 파일에 둠).

영역 상태
  covered   VMO 가 탐지기(scan_cmd)·진단(hint)으로 맡는 영역 — 이 도구는 활동만 보고. since(KST 'YYYY-MM-DD HH:MM') 전 편집은 pre_edits 로 따로 셈, 빈 값이면 전부 셈
  uncovered VMO 가 아직 맡지 않은 영역 — 최근 window 일 안에 세션 2개 이상 또는 편집 min_edits 회 이상이면 '미담당 반복 작업' 항목
  human     사람 승인 영역(실행 hook·DB 객체·작업 모드) — 항목으로 올리지 않음
  ignore    기록·원문·설정 — 세지 않음
영역에 맞지 않는 저장소 파일은 OTHER:<앞 두 폴더> 로 uncovered 취급

  python tools/Harness/verify/session_work_scan.py [--out <json>] [--days 7] [--min-edits 8] [--if-changed]
  python tools/Harness/verify/session_work_scan.py --selftest
"""
import csv, datetime, glob, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
AREAS = os.path.join(ROOT, 'tools', 'Harness', 'rules', 'vmo_work_areas.csv')
OUT_DEF = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'session_work.json')
STATE = os.path.join(ROOT, '.vibe', 'orch', 'selfcheck', 'session_work_state.json')
HUMAN = ('claude-desktop', 'claude-vscode')
RX_TROW = re.compile(r'(?:^|["\'])\|\s*(T\d{3,4})\s*\|([^|]{0,220})', re.M)  # 줄 머리 또는 스크립트 문자열 안('| T680 | …')
RX_VERIFY = re.compile(r'--selftest|engine_selfcheck|--regen-compare|playwright test|checker_defect_scan|lockfacts_scan|facts_\w+\.py|run_verify|node test/', re.I)
RX_SECRET = re.compile(r'(?i)(password|passwd|pwd|secret|token|api[_-]?key)\s*[:=]\s*\S+')
# 세션 답변이 남긴 미완료·미확인 문장(보완 대상 발굴 원천 · improve_discover.py D9)
RX_OPEN = re.compile(r'미확인|확인되지 않|확인 안 됨|확인하지 못|다음 CheckList 실행|다음 실행 뒤|남은 UNKNOWN|남은 것|남은 일|미완료|미구현|하지 않았습니다|못 했습니다|돌려 보지 않')
RX_SKIP_ASK = re.compile(r'^(<|\[Request interrupted|Caveat:)')
# VMO 20261129070313_SELF(R279): 인용, 건수 변화, 문구 이름은 improve_discover.py changelog_open 과 같은 식으로 지움
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from improve_discover import record_open  # noqa: E402  판정식은 improve_discover.py 한 곳(VMO 20261129104538_SELF)
RX_JSON = re.compile(r'"\s*,\s*"\w+"\s*:|^\{?\s*"\w+"\s*:|"\s*[}\]],?$')  # JSON 조각
RX_CNT = re.compile(r'^[*`\s]*(?:각\s*)?[\d,.]+\s*(?:건|행|개|줄|회|묶음)?[*`\s]*$')  # 표의 건수 칸


def open_sent(ln):
    """세션 답변 한 문장이 남은 일인가. 건수만 적은 표 행('| 전체 미확인 | 788건 | 774건 |'), JSON 조각, 탐지기 원천 설명('D7 …'), 인용·건수 변화 속 낱말은 남은 일 아님.
    표 행이라도 상태 칸에 미확인·미구현을 적은 행('| 팝업 필터 조작 | 1행 | 원인 미확인 |')은 남은 일"""
    if ln.startswith('|'):
        cells = [c.strip() for c in ln.strip('| ').split('|')]
        rest = [c for c in cells if c and not RX_OPEN.search(c)]
        if rest and all(RX_CNT.match(c) for c in rest):
            return False
    if RX_JSON.search(ln) or re.match(r'D[1-7] .*(?:남은 일과 미확인|미확인 문장)', ln):
        return False
    return record_open(ln, RX_OPEN)


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def redact(t):
    return RX_SECRET.sub(r'\1=***', t or '')


def load_areas():
    out = []
    if not os.path.exists(AREAS):
        return out
    with open(AREAS, encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            try:
                r['rx'] = re.compile(r.get('path_regex') or '^$', re.I)
            except re.error:
                continue
            out.append(r)
    return out


def rel(fp):
    """절대 경로 → 저장소 기준 경로(저장소 밖이면 '')"""
    p = (fp or '').replace('\\', '/')
    r = ROOT.replace('\\', '/').rstrip('/') + '/'
    if p.lower().startswith(r.lower()):
        return p[len(r):]
    if not re.match(r'^[A-Za-z]:/|^/', p):
        return p  # 이미 상대 경로
    return ''


def area_of(areas, rp):
    if not rp or re.search(r'\.bak_|/__pycache__/|\.tmp$', rp):
        return None
    for a in areas:
        if a['rx'].search(rp):
            return a
    parts = rp.split('/')
    k = 'OTHER:' + '/'.join(parts[:2] if len(parts) > 2 else parts[:1])
    return {'area': k, 'name': f'그 밖({k[6:]})', 'status': 'uncovered', 'detector': '', 'scan_cmd': '', 'hint': '', 'note': '영역 목록에 없음'}


def user_text(c):
    if isinstance(c, str):
        t = c
    elif isinstance(c, list):
        t = '\n'.join(b.get('text', '') for b in c if isinstance(b, dict) and b.get('type') == 'text')
    else:
        t = ''
    t = re.sub(r'<system-reminder>[\s\S]*?</system-reminder>', '', t)
    t = re.sub(r'<pasted_content[\s\S]*?</pasted_content[^>]*>', '<붙여넣은 내용>', t).strip()
    return '' if not t or RX_SKIP_ASK.match(t) else t


REC_V = 2  # 상태 판 번호. 2 = tool_result 의 'OK done' 도 읽음. 판이 다른 옛 상태는 처음부터 다시 읽음(VMO 20261130092536_SELF)


def new_rec(sid):
    # edlog = 편집마다 [시각(UTC), 경로] · dones = claim_proposal.js done 실행 [시각(UTC), 개선안 id] (VMO 20261128214052_SELF)
    return {'id': sid, 'entry': '', 'title': '', 'start': '', 'end': '', 'asks': [], 'edits': {}, 'cmds': [], 'trows': {}, 'open': [], 'edlog': [], 'dones': [], 'v': REC_V}


# VMO 20261128214052_SELF: 같은 세션이 편집 뒤 done 한 개선안의 대상 파일 편집 = VMO 개선안 반영(사람 작업 횟수에서 뺌)
PROPS = os.path.join(ROOT, '.vibe', 'orch', 'proposals')
RX_DONE = re.compile(r'claim_proposal\.js["\']?\s+(?:--root\s+\S+\s+)?done((?:\s+\d{14}_[A-Za-z]+(?:_\d+)?)+)')
# VMO 20261130092536_SELF: 스크립트로 실행한 done 은 명령 글자에 없음 → 실행 결과 줄 머리의 'OK done <id>' 를 읽음(원문 JSON 글자만 봄. '\\n' 은 글 속 역슬래시라 제외)
RX_DONE_OUT = re.compile(r'(?:":"|(?<!\\)\\n)OK done (\d{14}_[A-Za-z]+(?:_\d+)?)(?!\w)')
RX_PFILE = re.compile(r'(?<![A-Za-z0-9_./\\-])(?:[A-Za-z]:)?[A-Za-z0-9_./\\-]*[A-Za-z0-9_-]\.(?:py|js|ts|csv|json|md)(?![A-Za-z0-9_])')
DONE_HIST = '반영 완료(세션 직접 보완)'
RX_PID = re.compile(r'\d{14}_[A-Za-z]+(?:_\d+)?')
_TG = {}


def proposal_targets(pid, props=None):
    """개선안 targets → 저장소 기준 경로 집합(소문자). 읽기만 함. 끝 '(신규)' 지움 · tools/VibeManager 대상이면 CHANGELOG.md 넣음.
    done 이력 문장과 before_after 에 나온 파일 이름은 '*/<이름>' 으로 더함(VMO 20261130092536_SELF · in_targets 가 경로 끝과 맞춤)"""
    p = os.path.join(props or PROPS, pid + '.json')
    if p in _TG:
        return _TG[p]
    out = set()
    try:
        j = json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        j = {}
    for t in j.get('targets') or []:
        t = re.sub(r'\s*\(신규\)\s*$', '', str(t)).replace('\\', '/').strip()
        if re.match(r'^[A-Za-z]:/|^/', t):
            t = rel(t)
        if t:
            out.add(t.lower())
    if any(t.startswith('tools/vibemanager/') for t in out):
        out.add('tools/vibemanager/changelog.md')
    txt = [str(h.get('what') or '') for h in j.get('history') or [] if str(h.get('what') or '').startswith(DONE_HIST)] + [str(j.get('before_after') or '')]
    for t in RX_PFILE.findall('\n'.join(txt)):
        t = t.replace('\\', '/')
        t = rel(t) if re.match(r'^[A-Za-z]:/|^/', t) else re.sub(r'^(?:\.{1,2}/)+', '', t)
        if t:
            out.add('*/' + t.lower())
    _TG[p] = out
    return out


def in_targets(tg, rp):
    """경로가 개선안 대상인가. '*/<이름>' 은 경로 끝이 맞으면 대상(호출부가 같은 세션의 편집만 넘김)"""
    q = rp.lower()
    return q in tg or any(t.startswith('*/') and ('/' + q).endswith(t[1:]) for t in tg)


def since_utc(a):
    """맡은 영역(covered)의 since(KST 'YYYY-MM-DD HH:MM') → UTC ISO. 맡지 않은 영역, 빈 값, 형식이 다른 값 = '' (VMO 20261129043432_SELF)"""
    v = ((a or {}).get('since') or '').strip()
    if not v or a.get('status') != 'covered':
        return ''
    try:
        return (datetime.datetime.strptime(v, '%Y-%m-%d %H:%M') - datetime.timedelta(hours=9)).strftime('%Y-%m-%dT%H:%M:%S')
    except ValueError:
        return ''


def kst(ts):
    """UTC ISO → KST 'YYYY-MM-DD HH:MM:SS'. 빈 값, 형식이 다른 값 = '' (VMO 20261129043433_SELF)"""
    try:
        return (datetime.datetime.strptime((ts or '')[:19], '%Y-%m-%dT%H:%M:%S') + datetime.timedelta(hours=9)).strftime('%Y-%m-%d %H:%M:%S')
    except ValueError:
        return ''


def edit_counts(r, lim, props=None, areas=None):
    """경로 → [사람 작업(범위 안), 범위 밖, VMO 개선안 반영, 맡기 전(since 앞), 날짜 목록, 사람 작업의 마지막 시각(UTC)]. edlog 가 없는 rec(시험용)는 edits 전체를 사람 작업으로 셈(마지막 시각 '')"""
    if not r.get('edlog'):
        return {rp: [e['n'], 0, 0, 0, list(e.get('days') or []), ''] for rp, e in r['edits'].items()}
    dn = [(ts, proposal_targets(pid, props)) for ts, pid in r.get('dones') or []]
    out, sn = {}, {}
    for ts, rp in r['edlog']:
        c = out.setdefault(rp, [0, 0, 0, 0, [], ''])
        if rp not in sn:
            sn[rp] = since_utc(area_of(areas or [], rp))
        if ts < lim:
            c[1] += 1
        elif any(dts >= ts and in_targets(tg, rp) for dts, tg in dn):
            c[2] += 1
        elif ts < sn[rp]:  # 맡기 전 편집 = 탐지기가 잡을 수 없음(sn 빈 값이면 거짓)
            c[3] += 1
        else:
            c[0] += 1
            c[5] = max(c[5], ts)
            if ts[:10] not in c[4]:
                c[4].append(ts[:10])
    return out


_DEFMAP = None
_DEFFIX = None  # T번호 → '고친 곳' 칸 글(머리줄에 '고친 곳' 또는 '수정'이 있는 표만 · VMO 20261127204146_SELF)
RX_FIXFILE = re.compile(r'[\w.-]+\.(?:py|ts|js|csv|md|json)\b', re.I)


def _load_defects():
    """_checker_defects.md 를 한 번 읽어 설명 맵(_DEFMAP)과 고친 곳 맵(_DEFFIX)을 만든다.
    표 머리줄(T번호·구분선 아닌 '|' 줄)이 바뀔 때마다 '고친 곳' 또는 '수정' 칸 위치를 다시 잡음. 행 칸 수가 머리줄과 다르면(예: T610·T611 4칸 행이 5칸 표 아래) 셋째 칸부터 끝까지"""
    global _DEFMAP, _DEFFIX
    if _DEFMAP is not None:
        return
    _DEFMAP, _DEFFIX = {}, {}
    hdr_n, fix_i = 0, -1
    try:
        for ln in open(os.path.join(ROOT, 'Doc', 'verify', '_checker_defects.md'), encoding='utf-8', errors='replace'):
            ln = ln.rstrip('\r\n')
            if not ln.startswith('|'):
                continue
            cells = [c.strip() for c in ln.strip().strip('|').split('|')]
            m = re.match(r'(T\d{3,4})$', cells[0]) if cells else None
            if not m:
                if cells and not re.match(r'^:?-{2,}', cells[0]):
                    hdr_n = len(cells); fix_i = next((i for i, c in enumerate(cells) if '고친 곳' in c or '수정' in c), -1)
                continue
            tn = m.group(1)
            if tn in _DEFMAP:
                continue
            _DEFMAP[tn] = cells[1] if len(cells) > 1 else ''
            if fix_i >= 0:
                _DEFFIX[tn] = cells[fix_i] if len(cells) == hdr_n and fix_i < len(cells) else ' | '.join(cells[2:])
    except OSError:
        pass


def defect_desc(tn):
    """_checker_defects.md 의 '| Tn | 설명 |' 둘째 칸(한 번 읽어 맵)"""
    _load_defects()
    return _DEFMAP.get(tn, '(본문 미확인)')


def known_trows(trows):
    """VMO 20261127204146_SELF: 결함 기록(_checker_defects.md)에 없는 T번호(자기 시험 값 T999·T998, 기록 스크립트가 실패한 번호)는 버림"""
    _load_defects()
    return {tn: v for tn, v in (trows or {}).items() if tn in _DEFMAP}


def trow_areas(tn, edits, areas):
    """T번호의 '고친 곳' 칸 파일 이름을 그 세션이 고친 파일 basename 과 맞춰 영역 집합을 돌려줌. 맞는 파일이 없거나 고친 곳 칸이 없으면 None(전 영역)"""
    _load_defects()
    toks = {t.lower() for t in RX_FIXFILE.findall(_DEFFIX.get(tn, ''))}
    if not toks:
        return None
    out = set()
    for rp in edits or {}:
        if os.path.basename(rp).lower() in toks:
            a = area_of(areas, rp)
            if a:
                out.add(a['area'])
    return out or None


def trow_text(tn, rest):
    """2026-11-27 VMO 20261127131232_SELF: 행을 이어 붙이는 스크립트('"| T672 | " + …')에서 T번호 뒤 코드 조각을 설명으로 가져가지 않음.
    따옴표·괄호·'+' 로 시작하거나 줄바꿈이 있거나 한글·영문 글자가 4자 미만이면 결함 목록의 같은 번호 설명을 씀"""
    r = rest.strip()
    if re.match(r'["\'()+\\]', r) or '\n' in rest or '\\n' in r or len(re.findall(r'[가-힣A-Za-z]', r)) < 4:
        return defect_desc(tn)[:220]
    return redact(r)[:220]


VMO_HEAD = 'vm-orchestra.md 의 지킬 것을 따른다'


def feed(rec, s):
    """세션 기록 한 줄 → rec 갱신"""
    if '"isSidechain":true' in s:
        return
    m = re.search(r'"timestamp":"(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)', s)
    if m:
        ts = m.group(1)
        if not rec['start'] or ts < rec['start']:
            rec['start'] = ts
        if ts > rec['end']:
            rec['end'] = ts
    if not rec['entry']:
        me = re.search(r'"entrypoint":"([^"]+)"', s)
        if me:
            rec['entry'] = me.group(1)
    if '"custom-title"' in s or '"ai-title"' in s:
        try:
            j = json.loads(s); rec['title'] = str(j.get('customTitle') or j.get('aiTitle') or rec['title'])[:120]
        except ValueError:
            pass
        return
    if m and 'OK done ' in s and '"type":"user"' in s and '"tool_result"' in s[:4000]:  # 큰 결과도 JSON 해석 없이 줄 머리만 봄
        have = {d[1] for d in rec.setdefault('dones', [])}
        for pid in dict.fromkeys(RX_DONE_OUT.findall(s)):
            if pid not in have:  # 같은 id 는 이른 시각 1건
                rec['dones'].append([m.group(1), pid])
        return
    if '"type":"user"' in s and '"tool_result"' not in s[:4000]:
        try:
            j = json.loads(s)
        except ValueError:
            return
        if j.get('type') != 'user' or j.get('isMeta') or not j.get('message'):
            return
        t = user_text(j['message'].get('content'))
        if t and not rec['asks'] and VMO_HEAD in t[:200]:
            rec['vmo'] = True  # VMO 20261127130848_SELF: VMO 진단 지시문으로 시작한 데스크톱 세션 = 사람 세션 아님(f44cf808)
        if t:
            rec['asks'].append({'at': j.get('timestamp', '')[:16], 'text': redact(re.sub(r'\s+', ' ', t))[:300]})
            rec['asks'] = rec['asks'][-60:]
        return
    if '"type":"assistant"' in s and '"tool_use"' not in s and '"type":"text"' in s and RX_OPEN.search(s):
        try:
            j = json.loads(s)
        except ValueError:
            return
        txt = '\n'.join(b.get('text', '') for b in (j.get('message') or {}).get('content') or [] if isinstance(b, dict) and b.get('type') == 'text')
        for ln in re.split(r'\n+|(?<=[.다요])\s+', txt):
            ln = ln.strip(' -*#>')
            if 12 <= len(ln) <= 400 and RX_OPEN.search(ln) and open_sent(ln):
                rec['open'].append({'at': (j.get('timestamp') or '')[:16], 'text': redact(ln)[:240]})
        rec['open'] = rec['open'][-20:]
        return
    if '"type":"assistant"' in s and '"tool_use"' in s:
        try:
            j = json.loads(s)
        except ValueError:
            return
        day = (j.get('timestamp') or '')[:10]
        ts19 = (j.get('timestamp') or '')[:19]
        for b in (j.get('message') or {}).get('content') or []:
            if not isinstance(b, dict) or b.get('type') != 'tool_use':
                continue
            inp = b.get('input') or {}
            nm = b.get('name', '')
            if nm in ('Edit', 'Write', 'MultiEdit', 'NotebookEdit'):
                rp = rel(inp.get('file_path') or inp.get('notebook_path') or '')
                if rp:
                    e = rec['edits'].setdefault(rp, {'n': 0, 'days': []})
                    e['n'] += 1
                    if day and day not in e['days']:
                        e['days'].append(day)
                    rec.setdefault('edlog', []).append([ts19, rp])
                body = inp.get('new_string') or inp.get('content') or ''
                # 결함 기록 = _checker_defects.md 직접 편집 · 그 파일에 행을 넣는 스크립트 본문(저장소 밖 scratchpad rec*.py 포함 · VMO 진단 2026-11-27 지적)
                if rp.endswith('_checker_defects.md') or '_checker_defects' in body:
                    for tn, rest in RX_TROW.findall(body):
                        rec['trows'][tn] = trow_text(tn, rest)
            elif nm in ('Bash', 'PowerShell'):
                cmd = str(inp.get('command') or '')
                for md in RX_DONE.finditer(cmd):  # 개선안 done 처리(그 개선안 대상 파일의 앞선 편집 = VMO 개선안 반영)
                    for pid in RX_PID.findall(md.group(1)):
                        rec.setdefault('dones', []).append([ts19, pid])
                for tn, rest in RX_TROW.findall(cmd):  # 스크립트로 기록한 T번호 행
                    rec['trows'][tn] = trow_text(tn, rest)
                if RX_VERIFY.search(cmd):
                    c = redact(re.sub(r'\s+', ' ', cmd))[:200]
                    if c not in rec['cmds']:
                        rec['cmds'].append(c); rec['cmds'] = rec['cmds'][-40:]


def session_files(days):
    lim = datetime.datetime.now().timestamp() - days * 86400
    out = []
    for d in glob.glob(os.path.join(os.path.expanduser('~'), '.claude', 'projects', '*')):
        if not os.path.basename(d).lower().startswith('c--projects-nscm'):
            continue
        for f in glob.glob(os.path.join(d, '*.jsonl')):
            try:
                if os.path.getmtime(f) >= lim:
                    out.append(f)
            except OSError:
                pass
    return sorted(out)


def read_sessions(days):
    st = {}
    try:
        st = json.load(open(STATE, encoding='utf-8'))
    except (OSError, ValueError):
        st = {}
    files = session_files(days)
    for f in files:
        k = os.path.basename(f)
        sz = os.path.getsize(f)
        cur = st.get(k)
        if not cur or cur.get('size', 0) > sz or 'edlog' not in (cur.get('rec') or {}) or cur['rec'].get('v') != REC_V:  # edlog 없는 옛 상태(VMO 20261128214052_SELF), 판 번호가 다른 상태 = 처음부터 다시 읽음
            cur = {'pos': 0, 'size': 0, 'rec': new_rec(k[:-6])}
        if cur['pos'] < sz:
            with open(f, 'rb') as fh:
                fh.seek(cur['pos'])
                pos = cur['pos']
                for line in fh:
                    if not line.endswith(b'\n'):
                        break
                    pos += len(line)
                    if len(line) > 2:
                        try:
                            feed(cur['rec'], line.decode('utf-8', 'replace'))
                        except Exception:  # 한 줄 오류가 전체를 멈추지 않게
                            pass
                cur['pos'] = pos
        cur['size'] = sz
        # 2026-11-27 VMO 20261127131232_SELF·20261127130848_SELF: 상태 파일에 남은 옛 결과도 다시 거름(이어 읽기는 새 줄만 feed 함)
        rc = cur['rec']
        rc['trows'] = {tn: trow_text(tn, v) for tn, v in known_trows(rc.get('trows')).items()}
        # VMO 20261129070313_SELF: 옛 판정으로 남은 문장도 다시 거름(240자에서 잘려 낱말이 안 보이는 문장은 둠)
        rc['open'] = [o for o in rc.get('open') or [] if not RX_OPEN.search(o['text']) or open_sent(o['text'])]
        if not rc.get('vmo') and rc.get('asks') and VMO_HEAD in (rc['asks'][0].get('text') or '')[:200]:
            rc['vmo'] = True
        st[k] = cur
    keep = {os.path.basename(f) for f in files}
    st = {k: v for k, v in st.items() if k in keep}
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    json.dump(st, open(STATE + '.tmp', 'w', encoding='utf-8'), ensure_ascii=False); os.replace(STATE + '.tmp', STATE)
    return [v['rec'] for v in st.values()]


def loc(ts):
    """세션 기록 시각(UTC ISO) → 이 PC 시각 'YYYY-MM-DD HH:MM'"""
    try:
        d = datetime.datetime.strptime((ts or '')[:16], '%Y-%m-%dT%H:%M').replace(tzinfo=datetime.timezone.utc)
        return d.astimezone().strftime('%Y-%m-%d %H:%M')
    except ValueError:
        return ts or ''


def build(recs, days, min_edits, areas, props=None):
    lim = (datetime.datetime.utcnow() - datetime.timedelta(days=days)).strftime('%Y-%m-%dT%H:%M:%S')
    human = [r for r in recs if r.get('entry') in HUMAN and not r.get('vmo') and r.get('end', '') >= lim]
    ag = {}
    for r in human:
        # VMO 20261127204146_SELF: T번호는 '고친 곳' 칸 파일이 속한 영역에만 붙임(못 맞추면 그 세션이 고친 전 영역)
        tarea = {tn: trow_areas(tn, r['edits'], areas) for tn in r['trows']}
        # VMO 20261128214052_SELF: 범위 시작 전 편집(old_edits)과 VMO 개선안 반영 편집(vmo_edits)은 edits, repeat, sessions 에서 뺌
        # VMO 20261129043432_SELF: 맡은 영역의 맡은 시각(since) 전 편집(pre_edits)도 뺌
        for rp, (n, n_old, n_vmo, n_pre, edays, last) in edit_counts(r, lim, props, areas).items():
            a = area_of(areas, rp)
            if not a or a['status'] == 'ignore':
                continue
            g = ag.setdefault(a['area'], {'area': a['area'], 'name': a['name'], 'status': a['status'], 'detector': a.get('detector', ''), 'note': a.get('note', ''),
                                          'edits': 0, 'old_edits': 0, 'vmo_edits': 0, 'pre_edits': 0, 'last_edit': '', 'sessions': [], 'files': {}, 'days': set()})
            g['old_edits'] += n_old; g['vmo_edits'] += n_vmo; g['pre_edits'] += n_pre
            if not n:
                continue
            g['edits'] += n; g['files'][rp] = g['files'].get(rp, 0) + n; g['days'].update(edays)
            g['last_edit'] = max(g['last_edit'], kst(last))  # 사람 작업으로 센 편집의 마지막 시각(KST) · VMO 다시 진단 조건(VMO 20261129043433_SELF)
            if r['id'] not in [s['id'] for s in g['sessions']]:
                g['sessions'].append({'id': r['id'], 'entry': r['entry'], 'title': r['title'], 'start': loc(r['start']), 'end': loc(r['end']),
                                      'asks': [dict(x, at=loc(x['at'])) for x in r['asks'][-6:]], 'cmds': r['cmds'][-10:], 'trows': dict([kv for kv in r['trows'].items() if tarea.get(kv[0]) is None or a['area'] in tarea[kv[0]]][-12:])})
    out = []
    for g in ag.values():
        g['days'] = sorted(g['days']); g['files'] = dict(sorted(g['files'].items(), key=lambda x: -x[1])[:15])
        g['repeat'] = len(g['sessions']) >= 2 or g['edits'] >= min_edits
        out.append(g)
    out.sort(key=lambda g: (-g['edits'], g['area']))
    clusters = []
    for g in out:
        # W = VMO 가 맡지 않은 영역의 반복 작업(이어받기) · G = VMO 가 맡은 영역인데 사람이 계속 고침(탐지기·진단이 놓친 것 점검)
        if g['status'] not in ('uncovered', 'covered') or not g['repeat']:
            continue
        kd = 'W' if g['status'] == 'uncovered' else 'G'
        clusters.append({'key': f"{kd}|{g['area']}", 'kind': kd, 'what': f"{g['name']} 세션 {len(g['sessions'])}개 · 편집 {g['edits']}회 · 파일 {len(g['files'])}개" + (f" · 맡은 점검 {g['detector']}" if kd == 'G' else ''),
                         'count': g['edits'], 'old_edits': g['old_edits'], 'vmo_edits': g['vmo_edits'], 'pre_edits': g['pre_edits'], 'last_edit': g['last_edit'], 'screens': [], 'refs': [f"{s['id'][:8]} {s['title'][:40]}" for s in g['sessions'][:6]],
                         'samples': [{'file': f, 'n': n} for f, n in list(g['files'].items())[:8]], 'area': g['area']})
    # 사람 세션 답변의 미완료·미확인 문장(세션별 마지막 8개 · improve_discover.py D9 가 읽음)
    opens = [{'session': r['id'][:8], 'title': r['title'][:60], 'at': loc(o['at']), 'text': o['text']} for r in sorted(human, key=lambda r: r.get('end', ''), reverse=True) for o in (r.get('open') or [])[-8:]]
    return {'at': now(), 'days': days, 'sessions_read': len(recs), 'sessions_human': len(human), 'areas': out, 'clusters': clusters, 'open_items': opens[:120],
            'cluster_count': len(clusters), 'totals': {k: sum(1 for c in clusters if c['kind'] == k) for k in ('W', 'G')}, 'ignored': {}, 'tool': 'tools/Harness/verify/session_work_scan.py'}


def fingerprint(days):
    h = hashlib.sha1()
    for f in session_files(days):
        try:
            h.update(f'{os.path.basename(f)}:{os.path.getsize(f)}'.encode())
        except OSError:
            pass
    if os.path.exists(AREAS):
        h.update(open(AREAS, 'rb').read())
    return h.hexdigest()


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
    areas = load_areas()
    chk('영역 목록 읽기', len(areas) >= 10)
    chk('잠금 해석 영역', area_of(areas, 'tools/Harness/verify/facts_lockrules.py')['area'] == 'LOCKFACTS')
    chk('검사기 영역', area_of(areas, 'tools/Harness/verify/judge.py')['area'] == 'CHECKER')
    chk('사실 추출기 영역', area_of(areas, 'tools/Harness/verify/facts_defcols.py')['area'] == 'FACTS')
    chk('DB 객체 = 사람', area_of(areas, 'db/pkg/PKG_X.sql')['status'] == 'human')
    chk('목록 밖 = OTHER', area_of(areas, 'scripts/x/y.py')['area'] == 'OTHER:scripts/x')
    chk('백업 파일 제외', area_of(areas, 'tools/Harness/verify/a.py.bak_20261127_x') is None)
    chk('저장소 밖 = 빈 경로', rel('C:/Users/LG/AppData/x.py') == '')
    chk('비밀값 가림', 'abc' not in redact('password=abc'))
    # 2026-11-28 09:59: 묶음·T번호 판정 시험은 시험용 영역 목록(상태 고정)으로 본다. 실제 vmo_work_areas.csv 상태가 바뀌어도(09:43 VMO 20261128093534_SELF FACTS → covered) 판정 시험이 흔들리지 않게 함
    ta = []
    for ar, rx, st in (('LOCKFACTS', r'^tools/Harness/verify/facts_lockrules\.py$', 'covered'), ('CHECKER', r'^tools/Harness/verify/judge\.py$|^tools/E2E/', 'covered'),
                       ('VM', r'^tools/VibeManager/', 'covered'), ('FACTS', r'^tools/Harness/verify/facts_\w+\.py$', 'uncovered'), ('DB', r'\.(sql|pks|pkb|pls)$', 'human')):
        ta.append({'area': ar, 'name': f'시험 {ar}', 'path_regex': rx, 'status': st, 'detector': 'S16 시험' if st == 'covered' else '', 'scan_cmd': '', 'hint': '', 'note': '', 'rx': re.compile(rx, re.I)})
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))  # 세션 기록 줄은 공백 없는 JSON
    # VMO 20261127204146_SELF: 결함 기록 맵을 시험 값으로 채움(실제 _checker_defects.md 와 무관하게 판정) · 끝에 되돌림
    global _DEFMAP, _DEFFIX
    _keep = (_DEFMAP, _DEFFIX)
    _DEFMAP = {'T672': '잠금 조건 원자 해석 누락 2차', 'T611': '저장 직후 알림 뒤 60초 대기', 'T500': '고친 곳 칸 없는 표', 'T981': 'foreach 목록 칸 해석'}
    _DEFFIX = {'T672': 'facts_lockrules.py atom', 'T611': 'tools/E2E/lib/nscm.ts save()'}
    rec = new_rec('t')
    feed(rec, js({'type': 'assistant', 'entrypoint': 'claude-desktop', 'timestamp': '2026-11-27T01:00:00', 'message': {'content': [
        {'type': 'tool_use', 'name': 'Edit', 'input': {'file_path': ROOT + '\\Doc\\verify\\_checker_defects.md', 'new_string': '| T999 | 시험 결함 |'}},
        {'type': 'tool_use', 'name': 'Bash', 'input': {'command': 'python tools/Harness/verify/facts_lockrules.py --selftest'}}]}}))
    feed(rec, js({'type': 'user', 'timestamp': '2026-11-27T01:01:00', 'message': {'content': '다른 보완 대상도 찾아서 고쳐줘'}}))
    feed(rec, js({'type': 'assistant', 'timestamp': '2026-11-27T01:02:00', 'message': {'content': [
        {'type': 'tool_use', 'name': 'Write', 'input': {'file_path': 'C:/Users/LG/AppData/Local/Temp/x/rec.py', 'content': "f = '_checker_defects.md'\nrows = ['| T998 | 스크립트 기록 |']"}}]}}))
    chk('스크립트 본문으로 기록한 T번호', 'T998' in rec['trows'])
    # VMO 20261127131232_SELF: 행 잇기 스크립트의 코드 조각을 설명으로 가져가지 않음
    feed(rec, js({'type': 'assistant', 'timestamp': '2026-11-27T01:02:30', 'message': {'content': [
        {'type': 'tool_use', 'name': 'Bash', 'input': {'command': 'python - <<EOF\nrows = "| T997 | " + x + "\'))\\nlines[idx + 1:idx + 1] = ["\nEOF'}}]}}))
    chk('T997 코드 조각 = lines[ 안 들어감 · 결함 기록에 없으면 제외', 'T997' in rec['trows'] and 'lines[' not in rec['trows']['T997'] and 'T997' not in known_trows(rec['trows']))
    chk('T999·T998 제외(결함 기록에 없음, 자기 시험 값)', not ({'T999', 'T998'} & set(known_trows(rec['trows']))))
    ed = {'tools/Harness/verify/facts_lockrules.py': {'n': 5, 'days': ['2026-11-27']}, 'tools/E2E/lib/nscm.ts': {'n': 2, 'days': ['2026-11-27']}, 'tools/VibeManager/orch-watch.js': {'n': 9, 'days': ['2026-11-27']}}
    rt = dict(new_rec('st'), entry='claude-desktop', end='2099-01-01T00:00:00', edits=ed, trows={'T672': 'a', 'T611': 'b', 'T500': 'c'})
    bt = {g['area']: g['sessions'][0]['trows'] for g in build([rt], 7, 8, ta)['areas']}
    chk('T672 → LOCKFACTS 에만(고친 곳 facts_lockrules.py)', 'T672' in bt.get('LOCKFACTS', {}) and all('T672' not in v for k, v in bt.items() if k != 'LOCKFACTS'))
    chk('T611 → CHECKER 에만(고친 곳 nscm.ts)', 'T611' in bt.get('CHECKER', {}) and sum('T611' in v for v in bt.values()) == 1)
    chk('고친 곳 칸 없는 번호(T500) = 그 세션 전 영역', len(bt) >= 3 and all('T500' in v for v in bt.values()))
    chk('정상 행 설명 유지', trow_text('T981', ' foreach 목록 칸 해석 ') == 'foreach 목록 칸 해석')
    # VMO 20261127130848_SELF: VMO 진단 지시문으로 시작한 데스크톱 세션 제외
    rv = new_rec('v')
    feed(rv, js({'type': 'user', 'entrypoint': 'claude-desktop', 'timestamp': '2099-01-01T00:00:00', 'message': {'content': '.claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 파일을 고치지 않는다(읽기만).'}}))
    rv['edits'] = {'tools/Harness/verify/facts_defcols.py': {'n': 20, 'days': ['2026-11-27']}}
    chk('VMO 진단 지시문 세션 표시', rv.get('vmo') is True and rv['entry'] == 'claude-desktop')
    feed(rec, js({'type': 'assistant', 'timestamp': '2026-11-27T01:03:00', 'message': {'content': [{'type': 'text', 'text': '원장 반영은 다음 CheckList 실행 뒤에 확인됩니다. 커밋은 하지 않았습니다.'}]}}))
    chk('답변의 미완료 문장 수집', any('다음 CheckList 실행' in o['text'] for o in rec['open']))
    # VMO 20261129070313_SELF(R279): 낱말 포함 대신 문장 구조로 판정
    chk('남은 일 판정: 인용·건수 변화·건수 표 행·탐지기 설명·JSON 조각 제외', not any(open_sent(s) for s in (
        "미확인으로 적을 것이 없으면 '- 미확인:' 줄을 아예 넣지 않습니다.", '미확인 2 → 3건, 다시 로드 필요', '| 전체 미확인 | 788건 | 774건 |', '| TO-BE 미구현 | 116 |',
        'D7 사람 세션이 남긴 미확인 문장', "설명문에 나오는 '미확인' 낱말을 남은 일로 세고 있었습니다.", '읽어야 함 미확인", "measure": "건수" },')))
    chk('남은 일 판정: 원인 미확인·상태 칸 표 행·미확인으로 남긴 일은 남음', all(open_sent(s) for s in (
        '원인은 미확인입니다.', '| 팝업 필터 조작 | 1행 | 원인 미확인 |', '| B4 고정 대기를 조건 대기로 | 미구현 | 시나리오 0.8초 대기 등.', "실제 체인 실행 확인은 CHANGELOG 에 '미확인'으로 남깁니다.",
        '이 실행 확인은 CHANGELOG 에 미확인으로 남아 있습니다.', '미확인 3건 남음', 'D2 형 메뉴는 제가 시험하지 않았습니다.', "'반영'을 눌렀으나 화면은 미확인입니다.")))
    # VMO 20261130092211_SELF(T756): improve_discover.py RX_DESC2
    chk('남은 일 판정: 남은 일이 없음을 확인했다는 보고는 제외, 확인하지 못했다는 문장은 남음', not open_sent('빠진 23문장을 읽어 남은 일이 없음을 확인했고, 새로 생긴 문장은 0건입니다.')
        and open_sent('남은 일이 없음을 확인하지 못했습니다.') and open_sent('남은 일은 10건입니다.'))
    ro2 = new_rec('o2')
    feed(ro2, js({'type': 'assistant', 'timestamp': '2026-11-27T01:04:00', 'message': {'content': [{'type': 'text', 'text': '| 전체 미확인 | 788건 | 774건 |\n느려진 원인은 미확인입니다.'}]}}))
    chk('남은 일 수집: 건수 표 행은 빠지고 원인 미확인 문장은 남음', [o['text'] for o in ro2['open']] == ['느려진 원인은 미확인입니다.'])
    chk('세션 줄 읽기(편집·T번호·검증 명령·요청)', rec['entry'] == 'claude-desktop' and 'Doc/verify/_checker_defects.md' in rec['edits'] and 'T999' in rec['trows'] and rec['cmds'] and rec['asks'])
    r2 = dict(new_rec('s2'), entry='claude-desktop', end='2099-01-01T00:00:00', edits={'tools/Harness/verify/facts_defcols.py': {'n': 3, 'days': ['2026-11-27']}})
    r3 = dict(new_rec('s3'), entry='claude-desktop', end='2099-01-01T00:00:00', edits={'tools/Harness/verify/facts_defcols.py': {'n': 1, 'days': ['2026-11-27']}})
    r4 = dict(new_rec('s4'), entry='sdk-cli', end='2099-01-01T00:00:00', edits={'tools/Harness/verify/facts_x.py': {'n': 50, 'days': ['2026-11-27']}})
    b = build([r2, r3, r4], 7, 8, ta)
    chk('미담당 반복 작업 = 세션 2개 FACTS · 자동 호출 세션 제외', [c['area'] for c in b['clusters']] == ['FACTS'] and b['clusters'][0]['kind'] == 'W' and b['sessions_human'] == 2)
    r5 = dict(new_rec('s5'), entry='claude-vscode', end='2099-01-01T00:00:00', edits={'tools/Harness/verify/judge.py': {'n': 9, 'days': ['2026-11-27']}})
    b2 = build([r5], 7, 8, ta)
    chk('맡은 영역 반복 수정 = G(VS Code 세션 포함)', [(c['kind'], c['area']) for c in b2['clusters']] == [('G', 'CHECKER')])
    rv['end'] = '2099-01-01T00:00:00'
    chk('VMO 진단 지시문 세션 = 사람 세션 수에서 빠짐', build([r2, rv], 7, 8, ta)['sessions_human'] == 1)
    # VMO 20261128214052_SELF: 범위 밖 편집 · done 개선안 대상 파일 편집 = 사람 작업 횟수에서 뺌(개선안 폴더 = 시험용 임시 폴더)
    import tempfile
    pdir = tempfile.mkdtemp(prefix='sws_props_')
    try:
        json.dump({'targets': ['tools/Harness/verify/facts_b.py (신규)']}, open(os.path.join(pdir, '20990101000000_SELF.json'), 'w', encoding='utf-8'))
        json.dump({'targets': ['tools/VibeManager/orch-watch.js']}, open(os.path.join(pdir, '20990101000001_SELF.json'), 'w', encoding='utf-8'))
        rd = new_rec('d')
        feed(rd, js({'type': 'assistant', 'entrypoint': 'claude-desktop', 'timestamp': '2099-01-01T00:00:01.000Z', 'message': {'content': [
            {'type': 'tool_use', 'name': 'Edit', 'input': {'file_path': ROOT + '\\tools\\Harness\\verify\\facts_b.py', 'new_string': 'x'}},
            {'type': 'tool_use', 'name': 'Bash', 'input': {'command': 'node tools/VibeManager/claim_proposal.js done 20990101000000_SELF "확인"; node tools/VibeManager/claim_proposal.js done 20990101000001_SELF 20990101000002_SELF_2 "확인"'}}]}}))
        chk('편집 시각·경로(edlog)와 done id(dones) 수집', rd['edlog'] == [['2099-01-01T00:00:01', 'tools/Harness/verify/facts_b.py']] and [d[1] for d in rd['dones']] == ['20990101000000_SELF', '20990101000001_SELF', '20990101000002_SELF_2'])
        chk('개선안 대상 = 끝 (신규) 지움 · VM 대상이면 CHANGELOG.md 넣음', proposal_targets('20990101000000_SELF', pdir) == {'tools/harness/verify/facts_b.py'} and 'tools/vibemanager/changelog.md' in proposal_targets('20990101000001_SELF', pdir))
        fb = 'tools/Harness/verify/facts_b.py'
        ro = dict(new_rec('so'), entry='claude-desktop', end='2099-01-01T03:00:00', edits={fb: {'n': 9, 'days': ['2000-01-01']}}, edlog=[['2000-01-01T00:00:00', fb]] * 9)
        bo = build([ro], 7, 8, ta, pdir)
        chk('① 범위 밖 편집만 있는 세션 = 항목 없음(old_edits 9)', bo['clusters'] == [] and [(g['area'], g['edits'], g['old_edits'], len(g['sessions'])) for g in bo['areas']] == [('FACTS', 0, 9, 0)])
        rm = dict(new_rec('sm'), entry='claude-desktop', end='2099-01-01T03:00:00', edits={fb: {'n': 9, 'days': ['2099-01-01']}},
                  edlog=[[f'2099-01-01T00:00:0{i}', fb] for i in range(9)], dones=[['2099-01-01T01:00:00', '20990101000000_SELF']])
        bm = build([rm], 7, 8, ta, pdir)
        chk('② done 개선안 대상 파일 편집 = vmo_edits 로 빠짐', bm['clusters'] == [] and [(g['area'], g['edits'], g['vmo_edits']) for g in bm['areas']] == [('FACTS', 0, 9)])
        rm2 = dict(rm, edlog=rm['edlog'] + [[f'2099-01-01T02:00:0{i}', fb] for i in range(9)])
        bm2 = build([rm2], 7, 8, ta, pdir)
        chk('③ done 뒤 같은 파일 편집 = 사람 작업으로 남음(W|FACTS 9 · vmo_edits 9)', [(c['key'], c['count'], c['vmo_edits']) for c in bm2['clusters']] == [('W|FACTS', 9, 9)])
        # VMO 20261130092536_SELF: 실행 결과의 'OK done', done 이력 문장과 before_after 의 파일 이름
        res = lambda t, at: js({'type': 'user', 'timestamp': at, 'message': {'role': 'user', 'content': [{'tool_use_id': 'x', 'type': 'tool_result', 'content': t}]}, 'toolUseResult': {'stdout': t}})
        eds = [[f'2099-01-01T00:00:0{i}', fb] for i in range(9)]
        rt2 = dict(new_rec('tr'), entry='claude-desktop', end='2099-01-01T03:00:00', edits={fb: {'n': 9, 'days': ['2099-01-01']}}, edlog=list(eds))
        feed(rt2, res('기록 OK done 20990101000003_SELF\n  OK done 20990101000004_SELF\nx\\nOK done 20990101000005_SELF', '2099-01-01T00:30:00.000Z'))
        chk('실행 결과 ① 문장 중간, 들여 쓴 줄, 글 속 역슬래시 n 의 OK done 은 무시', rt2['dones'] == [])
        chk('실행 결과 ② done 없으면 종전(W|FACTS 9)', [(c['key'], c['count']) for c in build([rt2], 7, 8, ta, pdir)['clusters']] == [('W|FACTS', 9)])
        feed(rt2, res('OK done 20990101000000_SELF\r\nOK done 20990101000001_SELF', '2099-01-01T01:00:00.000Z'))
        feed(rt2, res('x' * 9000 + '\nOK done 20990101000006_SELF_2\nOK done 20990101000000_SELF', '2099-01-01T02:00:00.000Z'))
        chk('실행 결과 ③ 줄 머리 OK done 수집, 같은 id 는 이른 시각 1건, 큰 결과의 뒤쪽 줄도 봄', rt2['dones'] == [['2099-01-01T01:00:00', '20990101000000_SELF'], ['2099-01-01T01:00:00', '20990101000001_SELF'], ['2099-01-01T02:00:00', '20990101000006_SELF_2']])
        bt2 = build([rt2], 7, 8, ta, pdir)
        chk('실행 결과 ④ OK done 만 있는 세션 편집 = vmo_edits 9', bt2['clusters'] == [] and [(g['edits'], g['vmo_edits']) for g in bt2['areas']] == [(0, 9)])
        bt3 = build([dict(rt2, edlog=eds + [[f'2099-01-01T04:00:0{i}', fb] for i in range(9)])], 7, 8, ta, pdir)
        chk('실행 결과 ⑤ done 뒤 편집은 사람 작업 유지', [(c['count'], c['vmo_edits']) for c in bt3['clusters']] == [(9, 9)])
        json.dump({'targets': ['tools/VibeManager/quick.json'], 'before_after': '전: verify/facts_d.py 값 없음',
                   'history': [{'what': 'S-T 세션이 맡음 facts_e.py'}, {'what': '반영 완료(세션 직접 보완) · facts_b.py신규, selftest 7건'}]}, open(os.path.join(pdir, '20990101000007_SELF.json'), 'w', encoding='utf-8'))
        tg = proposal_targets('20990101000007_SELF', pdir)
        chk('문장 이름 ① done 이력과 before_after 의 이름만, 조사가 붙어도 읽음', {t for t in tg if t.startswith('*/')} == {'*/facts_b.py', '*/verify/facts_d.py'})
        chk('문장 이름 ② 경로 끝이 맞을 때만(x_facts_b.py, 다른 폴더의 facts_d.py 아님)', in_targets(tg, fb) and in_targets(tg, 'tools/Harness/verify/facts_d.py') and not any(in_targets(tg, p) for p in ('tools/Harness/verify/x_facts_b.py', 'tools/x/facts_d.py', 'tools/Harness/verify/facts_e.py')))
        rn = dict(new_rec('tn'), entry='claude-desktop', end='2099-01-01T03:00:00', edits={fb: {'n': 9, 'days': ['2099-01-01']}}, edlog=list(eds), dones=[['2099-01-01T01:00:00', '20990101000007_SELF']])
        bn = build([rn], 7, 8, ta, pdir)
        chk('문장 이름 ③ targets 밖 새 파일 편집 = vmo_edits 9', bn['clusters'] == [] and [(g['edits'], g['vmo_edits']) for g in bn['areas']] == [(0, 9)])
        chk('영역 목록: 검사기 부속, asis_sem, 속도 도구 배정', [area_of(areas, 'tools/Harness/verify/' + n)['area'] for n in ('judge_lockfile_selftest.py', 'row_run.py', 'row_probe.py', 'grid_absent_guard.py', 'sheet_nav_gen.py', 'checklist_run.py', 'asis_sem.py', 'e2e_shard.py', 'dup_audit.py', 'set_auto_improve_scope.py')] == ['CHECKER'] * 6 + ['FACTS', 'CHKSPEED', 'CHKSPEED', 'VERIFY'])
        # VMO 20261129043432_SELF: 맡은 영역의 맡은 시각(since) 전 편집 = pre_edits
        ja = 'tools/Harness/verify/judge.py'
        tas = [dict(x, since='2099-01-02 09:00') if x['area'] in ('CHECKER', 'FACTS') else x for x in ta]  # UTC 2099-01-02 00:00
        before, after = [[f'2099-01-01T23:59:5{i}', ja] for i in range(9)], [[f'2099-01-02T00:00:0{i}', ja] for i in range(9)]
        rs = dict(new_rec('sp'), entry='claude-desktop', end='2099-01-03T00:00:00', edits={ja: {'n': 9, 'days': ['2099-01-01']}}, edlog=before)
        bs = build([rs], 7, 8, tas, pdir)
        chk('맡은 시각 ① since 전 편집만 = G 없음, pre_edits 9', bs['clusters'] == [] and [(g['area'], g['edits'], g['pre_edits'], g['sessions'], g['files'], g['days'], g['repeat']) for g in bs['areas']] == [('CHECKER', 0, 9, [], {}, [], False)])
        bs2 = build([dict(rs, edlog=before + after)], 7, 8, tas, pdir)
        chk('맡은 시각 ② since 뒤 편집 9회 = G|CHECKER 9, pre_edits 9', [(c['key'], c['count'], c['pre_edits']) for c in bs2['clusters']] == [('G|CHECKER', 9, 9)] and bs2['areas'][0]['days'] == ['2099-01-02'])
        # VMO 20261129043433_SELF: 사람 작업으로 센 편집의 마지막 시각(KST) · done 개선안 반영 편집(마지막)은 빼고 잼 · edlog 없는 rec 는 ''
        rl = dict(rm, edlog=[['2099-01-01T05:00:00', 'tools/Harness/verify/facts_c.py']] * 8 + [['2099-01-01T06:00:00', fb]], dones=[['2099-01-01T07:00:00', '20990101000000_SELF']])
        chk('last_edit = 사람 작업 마지막 편집 시각 KST(VMO 개선안 반영 편집 제외 · edlog 없음 = 빈 값)', [(c['key'], c['count'], c['last_edit']) for c in build([rl], 7, 8, ta, pdir)['clusters']] == [('W|FACTS', 8, '2099-01-01 14:00:00')] and b['clusters'][0]['last_edit'] == '')
        bs3 = build([rs], 7, 8, [dict(x, since='') for x in ta], pdir)
        chk('맡은 시각 ③ since 빈 값 = 종전 결과(G|CHECKER 9, pre_edits 0)', [(c['key'], c['count'], c['pre_edits']) for c in bs3['clusters']] == [('G|CHECKER', 9, 0)] and bs3['clusters'] == build([rs], 7, 8, ta, pdir)['clusters'])
        bs4 = build([dict(rs, edlog=[[t, fb] for t, _ in before])], 7, 8, tas, pdir)
        chk('맡은 시각: 맡지 않은 영역(uncovered)은 since 를 보지 않음(W|FACTS 9)', [(c['key'], c['count'], c['pre_edits']) for c in bs4['clusters']] == [('W|FACTS', 9, 0)])
        chk('맡은 시각: 실제 영역 목록의 since 는 형식이 맞고 covered 행에만 있음', all(since_utc(x) for x in areas if (x.get('since') or '').strip()))
    finally:
        import shutil
        shutil.rmtree(pdir, ignore_errors=True); _TG.clear()
    _DEFMAP, _DEFFIX = _keep
    # 실제 결함 기록 표 읽기: '고친 곳' 칸이 있는 표(T450~)는 고친 곳 맵에 들어가고, 머리줄 칸 수와 다른 행(T611 4칸)은 셋째 칸부터
    _DEFMAP = _DEFFIX = None; _load_defects()
    if os.path.exists(os.path.join(ROOT, 'Doc', 'verify', '_checker_defects.md')):
        chk('실제 결함 기록: T672 고친 곳에 facts_lockrules.py · T611 에 nscm.ts', 'facts_lockrules.py' in _DEFFIX.get('T672', '') and 'nscm.ts' in _DEFFIX.get('T611', ''))
    chk('영역 목록 ANALYSIS = human(VMO 20261127204147_SELF)', area_of(areas, 'tools/Analysis/x/y.py')['status'] == 'human')
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    a = sys.argv
    # 2026-11-29: 모르는 옵션(--help 등)이면 사용법만 찍고 끝냄(스캔이 돌아 기본 결과 파일을 덮어쓰지 않게)
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--days', '--min-edits', '--if-changed')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    out = a[a.index('--out') + 1] if '--out' in a else OUT_DEF
    days = float(a[a.index('--days') + 1]) if '--days' in a else 7
    me = int(a[a.index('--min-edits') + 1]) if '--min-edits' in a else 8
    fp = fingerprint(days)
    if '--if-changed' in a and os.path.exists(out):
        try:
            prev = json.load(open(out, encoding='utf-8'))
            if prev.get('fingerprint') == fp:
                print(f"[session_work] 세션 기록 변화 없음 · 지난 결과 유지({prev.get('at')})"); return 0
        except (OSError, ValueError):
            pass
    r = build(read_sessions(days), days, me, load_areas()); r['fingerprint'] = fp
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump(r, open(out + '.tmp', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(out + '.tmp', out)
    print(f"[session_work] 세션 {r['sessions_read']}개 중 사람 세션 {r['sessions_human']}개(최근 {days:g}일) · 영역 {len(r['areas'])}개 · 이어받을 작업(W) {r['totals'].get('W', 0)}개 · 놓친 것 점검(G) {r['totals'].get('G', 0)}개 → {os.path.relpath(out, ROOT)}")
    for g in r['areas'][:15]:
        print(f"   {g['status']:9} {g['area']:24} 세션 {len(g['sessions'])} · 편집 {g['edits']}" + (' · 반복' if g['repeat'] else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main())
