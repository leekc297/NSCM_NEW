# -*- coding: utf-8 -*-
"""session_work_scan.py — 사람이 진행한 Claude 세션(데스크톱·VS Code)의 보완 작업 수집(2026-11-27 사용자 지시
'현재 클로드 데스크톱에서 보완하고 있는 것을 VMO 가 자동 검출해서 보완할 수 있도록')

~/.claude/projects/c--Projects-NSCM*/*.jsonl 세션 기록에서 entrypoint 가 claude-desktop · claude-vscode 인 세션만 읽는다
(sdk-cli = VM·VMO 자동 호출은 뺌. .vibe/runs.log 의 워크벤치 사람 입력과 짝이 맞는 sdk-cli 세션은 entry 'workbench' 로 읽음).
세션마다 고친 파일(Edit, Write, 명령과 저장소 밖 패치 스크립트의 쓰기), 실행한 검증 명령, 사용자 요청, 결함 기록(_checker_defects.md 의 T번호 행)을 모아
작업 영역(tools/Harness/rules/vmo_work_areas.csv)으로 묶는다. 파일을 고치지 않는다(읽기만 · 읽은 위치만 상태 파일에 둠).

영역 상태
  covered   VMO 가 탐지기(scan_cmd)·진단(hint)으로 맡는 영역 — 이 도구는 활동만 보고. since(KST 'YYYY-MM-DD HH:MM') 전 편집은 pre_edits 로 따로 셈, 빈 값이면 전부 셈
  uncovered VMO 가 아직 맡지 않은 영역 — 최근 window 일 안에 세션 2개 이상 또는 편집 min_edits 회 이상이면 '미담당 반복 작업' 항목
  human     사람 승인 영역(실행 hook·DB 객체·작업 모드) — 항목으로 올리지 않음
  ignore    기록·원문·설정 — 세지 않음
영역에 맞지 않는 저장소 파일은 OTHER:<앞 두 폴더> 로 uncovered 취급

  python tools/Harness/verify/session_work_scan.py [--out <json>] [--days 7] [--min-edits 8] [--if-changed]
  python tools/Harness/verify/session_work_scan.py --digest <세션 id> --out <파일.md>   사람 요청과 그 턴의 마지막 답변만 추림(orch-batch.js 범위 확정 · 상태 파일 안 씀)
  python tools/Harness/verify/session_work_scan.py --selftest
"""
import ast, csv, datetime, glob, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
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
from improve_discover import DESC3_OFF, DESC3_ON, record_open  # noqa: E402  판정식은 improve_discover.py 한 곳(VMO 20261129104538_SELF)
from scan_io import write_json  # noqa: E402  쓰기 실패 다시 시도(VMO 20261130112707_SELF)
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
    if RX_JSON.search(ln) or re.match(r'D[1-8] .*(?:남은 일과 미확인|미확인 문장)', ln):
        return False
    return record_open(ln, RX_OPEN)


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def redact(t):
    return RX_SECRET.sub(r'\1=***', t or '')


def project_kind():
    """맥락 kind(vibe_ctx.load_project · vibe/project.json kind). 없거나 읽지 못하면 conversion"""
    try:
        from vibe_ctx import load_project
        pj = load_project(ROOT) or {}
        return str((pj.get('data') or {}).get('kind') or 'conversion').strip() or 'conversion'
    except Exception:
        return 'conversion'


def kinds_ok(r, kind):
    """영역 행 kinds 열(빈칸 = 모든 종류, 여러 값은 | , 공백으로 나눔)에 맥락 kind 가 있는가(VMO 20261205192401_SELF)"""
    ks = [k.strip().lower() for k in re.split(r'[|,\s]+', r.get('kinds') or '') if k.strip()]
    return not ks or (kind or '').lower() in ks


def load_areas(kind=None):
    out = []
    if not os.path.exists(AREAS):
        return out
    kind = kind or project_kind()
    with open(AREAS, encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            if not kinds_ok(r, kind):
                continue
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


REC_V = 8  # 상태 판 번호. 8 = 직접 부르지 않은 함수 안 쓰기, 단계 상한에서 끊긴 쓰기(VMO 20261203080606_SELF) · 7 =파워셸 $null 대상은 풀지 못한 쓰기로 세지 않음(VMO 20261203170731_SELF) · 2 = tool_result 의 'OK done' 도 읽음(VMO 20261130092536_SELF) · 3 = 'OK claim', 'OK release' 도 읽음(VMO 20261130224534_SELF) · 4 = 명령 편집, 워크벤치 세션(VMO 20261130183519_SELF_2) · 5 = 사전의 풀지 못한 키, split, * 인자 펼치기(VMO 20261203080605_SELF) · 6 = write_text, write_bytes, appendFileSync, Set-Content, Out-File, WriteAllText(VMO 20261201130154_SELF). 판이 다른 옛 상태는 처음부터 다시 읽음


def new_rec(sid):
    # edlog = 편집마다 [시각(UTC), 경로] (명령 편집은 끝에 'cmd') · unres = 쓰기 대상을 풀지 못한 호출의 시각 · dones = claim_proposal.js done 실행 [시각(UTC), 개선안 id] (VMO 20261128214052_SELF)
    return {'id': sid, 'entry': '', 'title': '', 'start': '', 'end': '', 'asks': [], 'edits': {}, 'cmds': [], 'trows': {}, 'open': [], 'edlog': [], 'dones': [], 'claims': [], 'unres': [], 'v': REC_V}


# VMO 20261128214052_SELF: 같은 세션이 편집 뒤 done 한 개선안의 대상 파일 편집 = VMO 개선안 반영(사람 작업 횟수에서 뺌)
PROPS = os.path.join(ROOT, '.vibe', 'orch', 'proposals')
RX_DONE = re.compile(r'claim_proposal\.js["\']?\s+(?:--root\s+\S+\s+)?done((?:\s+\d{14}_[A-Za-z]+(?:_\d+)?)+)')
# VMO 20261130092536_SELF: 스크립트로 실행한 done 은 명령 글자에 없음 → 실행 결과 줄 머리의 'OK done <id>' 를 읽음(원문 JSON 글자만 봄. '\\n' 은 글 속 역슬래시라 제외)
RX_DONE_OUT = re.compile(r'(?:":"|(?<!\\)\\n)OK done (\d{14}_[A-Za-z]+(?:_\d+)?)(?!\w)')
RX_PFILE = re.compile(r'(?<![A-Za-z0-9_./\\-])(?:[A-Za-z]:)?[A-Za-z0-9_./\\-]*[A-Za-z0-9_-]\.(?:py|js|ts|csv|json|md)(?![A-Za-z0-9_])')
DONE_HIST = '반영 완료(세션 직접 보완)'
RX_PID = re.compile(r'\d{14}_[A-Za-z]+(?:_\d+)?')
# VMO 20261130224534_SELF: 맡음, 맡음 해제 결과 줄(claims = [시각(UTC), 개선안 id, claim|release]) · done 이력에 확장자 없이 적은 파일 이름('t_quick_tpl PASS 8')
RX_CLAIM_OUT = re.compile(r'(?:":"|(?<!\\)\\n)OK (claim|release) (\d{14}_[A-Za-z]+(?:_\d+)?)(?!\w)')
RX_STEM = re.compile(r'(?<![A-Za-z0-9_./\\-])[A-Za-z][A-Za-z0-9]*(?:[_-][A-Za-z0-9]+)+(?![A-Za-z0-9_/\\-]|\.[A-Za-z])')
STEM_RUN = {'run_all', 'engine_selfcheck', 'run_verify', 'checker_regress', 'checklist_run', 'doc_style', 'py_compile', 'claim_proposal'}  # 실행한 검증 명령 이름(고친 파일로 보지 않음)
_TG = {}
_PT = {}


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


def in_stems(stems, rp):
    """확장자 없이 적은 이름이 이 코드 파일 이름(확장자 뺌)과 같은가"""
    b, ext = os.path.splitext(os.path.basename(rp).lower())
    return ext in ('.py', '.js', '.ts') and b in stems


def stems_of(txt):
    return {t.lower() for t in RX_STEM.findall(txt)} - STEM_RUN


def hist_utc(at):
    """개선안 이력 시각(KST 'YYYY-MM-DDTHH:MM:SS+09:00' 또는 'YYYY-MM-DD HH:MM:SS') → UTC ISO. 형식이 다르면 ''"""
    try:
        return (datetime.datetime.strptime(str(at or '')[:19].replace(' ', 'T'), '%Y-%m-%dT%H:%M:%S') - datetime.timedelta(hours=9)).strftime('%Y-%m-%dT%H:%M:%S')
    except ValueError:
        return ''


def proposal_times(pid, props=None):
    """VMO 20261130224534_SELF: 개선안 이력 → {'claim': 처음 맡은 시각, 'done': done 시각(세션 직접 보완만), 'stems': done 이력의 확장자 없는 이름,
    'supp': done 뒤 맡은 세션이 적은 '보충' 이력 [(시각, 이름 집합, 확장자 없는 이름)]}. 시각은 UTC, 없으면 ''"""
    p = os.path.join(props or PROPS, pid + '.json')
    if p in _PT:
        return _PT[p]
    z = {'claim': '', 'done': '', 'stems': set(), 'supp': []}
    try:
        hist = json.load(open(p, encoding='utf-8')).get('history') or []
    except (OSError, ValueError, AttributeError):
        hist = []
    who = set()
    for h in hist:
        w, at = str(h.get('what') or ''), hist_utc(h.get('at'))
        if w.startswith('세션이 맡음'):
            who.add(h.get('by'))
            z['claim'] = z['claim'] or at
        elif w.startswith(DONE_HIST):
            z['done'] = at
            z['stems'] |= stems_of(w)
        elif w.startswith('보충') and z['done'] and at > z['done'] and h.get('by') in who:
            z['supp'].append((at, {'*/' + re.sub(r'^(?:\.{1,2}/)+', '', t.replace('\\', '/')).lower() for t in RX_PFILE.findall(w)}, stems_of(w)))
    _PT[p] = z
    return z


def vmo_edit(r, ts, rp, dn, props=None):
    """이 편집이 개선안 반영인가. dn = [(done 시각, 대상 집합, 개선안 시각)]
    ① 같은 세션이 편집 뒤 done 했고 대상 파일임 ② 맡은 뒤 done 앞의 편집이고 done 이력에 확장자 없이 적힌 파일임
    ③ done 뒤 보충 이력에 적힌 파일이고 보충 시각 앞임 ④ 이 세션이 맡은 동안(claim~release) 고친 대상 파일이고 다른 세션이 그 안을 done 함"""
    for dts, tg, z in dn:
        if dts >= ts and (in_targets(tg, rp) or (z['claim'] and ts >= z['claim'] and in_stems(z['stems'], rp))):
            return True
        if ts > dts and any(ts <= at and (in_targets(ns, rp) or in_stems(st, rp)) for at, ns, st in z['supp']):
            return True
    mine = {pid for _, pid in r.get('dones') or []}
    held = {}
    for cts, pid, kd in sorted(r.get('claims') or []):
        if cts <= ts:
            held[pid] = kd == 'claim'
    for pid in (k for k, v in held.items() if v and k not in mine):
        z = proposal_times(pid, props)
        if z['done'] >= ts and (in_targets(proposal_targets(pid, props), rp) or in_stems(z['stems'], rp)):
            return True
    return False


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
    """경로 → [사람 작업(범위 안), 범위 밖, VMO 개선안 반영, 맡기 전(since 앞), 날짜 목록, 사람 작업의 마지막 시각(UTC), 사람 작업 가운데 명령 편집]. edlog 가 없는 rec(시험용)는 edits 전체를 사람 작업으로 셈(마지막 시각 '')"""
    if not r.get('edlog'):
        return {rp: [e['n'], 0, 0, 0, list(e.get('days') or []), '', 0] for rp, e in r['edits'].items()}
    dn = [(ts, proposal_targets(pid, props), proposal_times(pid, props)) for ts, pid in r.get('dones') or []]
    out, sn = {}, {}
    for ts, rp, *how in r['edlog']:
        c = out.setdefault(rp, [0, 0, 0, 0, [], '', 0])
        if rp not in sn:
            sn[rp] = since_utc(area_of(areas or [], rp))
        if ts < lim:
            c[1] += 1
        elif vmo_edit(r, ts, rp, dn, props):
            c[2] += 1
        elif ts < sn[rp]:  # 맡기 전 편집 = 탐지기가 잡을 수 없음(sn 빈 값이면 거짓)
            c[3] += 1
        else:
            c[0] += 1
            c[6] += bool(how)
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


# ── 명령과 패치 스크립트의 쓰기 대상(VMO 20261130183519_SELF_2)
# 쓰기 대상 = open(…, 'w' 계열), Path.write_text, write_bytes, writeFileSync, appendFileSync, sed -i, cp 와 mv 의 끝 인자, > 와 >>, Set-Content, Out-File, [IO.File]::WriteAllText(VMO 20261201130154_SELF). 경로는 글자 그대로의 대입, 함수 인자, 목록 반복, 줄의 cwd, 명령 안 cd 로만 푼다.
# 저장소에 있는 파일일 때만 세고, 풀지 못한 쓰기는 호출마다 1건(unresolved_cmds). heredoc 본문은 파이썬, node 로 넘기거나 저장소 밖 .py .js .sh .ps1 로 쓸 때만 코드로 보고 나머지는 글로 본다
RX_CE_SKIP = re.compile(r'\.bak(?:_|$)|/__pycache__/|\.tmp$', re.I)
RX_CE_SCRIPT = re.compile(r'\.(py|js|cjs|mjs|sh|ps1)$', re.I)
RX_CE_HINT = re.compile(r'>|\bsed\b|\bcp\b|\bmv\b|\bopen\(|writeFileSync|appendFileSync|write_text|write_bytes|\bset-content\b|\bout-file\b|writealltext|\bcopy-item\b|\bmove-item\b', re.I)
RX_CE_JSW = r'\b(?:writeFileSync|appendFileSync)\s*\('  # JS 쓰기 호출
CE_PS_PATH = ('-path', '-literalpath', '-filepath', '-lp', '-pspath')  # Set-Content, Out-File 경로 인자 이름
CE_PS_SW = ('-nonewline', '-force', '-append', '-noclobber', '-whatif', '-confirm', '-passthru', '-asbytestream')  # 값 없는 스위치
CE_STEPS, CE_DEPTH = 20000, 6  # 파이썬 풀이 단계, 함수 깊이 상한


class _CeUnk:
    """사전의 풀지 못한 키 1개(VMO 20261203080605_SELF). 반복, keys, sorted 에서는 None 으로 나옴"""
    __slots__ = ()

    def __repr__(self):
        return '<모르는 키>'


CE_UNK = _CeUnk()


def ce_keys(d):
    """사전 키 목록. 모르는 키는 None 으로 바꿔 끝에 둠"""
    return [k for k in d if k is not CE_UNK] + ([None] if CE_UNK in d else [])


def ce_abs(p, cwd):
    """경로 글 → 절대 경로(/). 풀지 못하면 None"""
    p = (p or '').replace('\\', '/').strip()
    if not p or any(c in p for c in '*?$`\n\0'):
        return None
    if p.startswith('~/'):
        p = os.path.expanduser('~').replace('\\', '/') + p[1:]
    m = re.match(r'^/([A-Za-z])(/|$)', p)
    if m:
        p = m.group(1) + ':/' + p[3:]
    if not re.match(r'^[A-Za-z]:/|^/', p):
        if not cwd:
            return None
        p = cwd.rstrip('/') + '/' + p
    return os.path.normpath(p).replace('\\', '/')


def ce_rel(ab):
    """절대 경로 → 저장소에 있는 파일의 저장소 기준 경로(아니면 '')"""
    rp = rel(ab) if ab else ''
    return rp if rp and not RX_CE_SKIP.search(rp) and os.path.isfile(os.path.join(ROOT, rp)) else ''


class CeOut:
    """호출 1번의 결과: files = 쓴 절대 경로, unres = 풀지 못한 쓰기가 있었는가"""

    def __init__(self):
        self.files, self.unres = set(), False

    def add(self, p, cwd):
        a = ce_abs(p, cwd) if isinstance(p, str) else None
        if a:
            self.files.add(a)
        else:
            self.unres = True
        return a


def ce_has_write(node):
    """파이썬 구문 나무에 쓰기 호출(open 쓰기 모드나 모드가 변수, write_text, write_bytes)이 있는가"""
    for c in ast.walk(node):
        if isinstance(c, ast.Call):
            f = c.func
            nm = f.id if isinstance(f, ast.Name) else f.attr if isinstance(f, ast.Attribute) else ''
            if nm in ('write_text', 'write_bytes'):
                return True
            if nm == 'open':
                m = c.args[1] if len(c.args) > 1 else next((k.value for k in c.keywords if k.arg == 'mode'), None)
                if m is not None and not (isinstance(m, ast.Constant) and isinstance(m.value, str) and not re.search(r'[wax+]', m.value)):
                    return True
    return False


class CePy:
    """파이썬 글의 쓰기 대상. 문장을 차례로 따라가며 글자 값만 푼다(값 = str, list, dict, 모르면 None)"""

    def __init__(self, cwd, out):
        self.cwd, self.out, self.g, self.fn, self.n, self.called = cwd, out, {}, {}, 0, set()

    def run(self, text):
        import warnings
        try:
            with warnings.catch_warnings():
                warnings.simplefilter('ignore')
                tree = ast.parse(text)
        except (SyntaxError, ValueError, RecursionError):
            if re.search(r'\bopen\([^\n]*,\s*["\'][wa]b?["\']', text):
                self.out.unres = True
            return
        try:
            self.body(tree.body, self.g, 0)
            if self.n > CE_STEPS and ce_has_write(tree):  # 단계 상한에서 끊겨 뒤의 쓰기를 보지 못함(VMO 20261203080606_SELF)
                self.out.unres = True
            self.loose()
        except RecursionError:
            self.out.unres = True

    def loose(self):
        """직접 부르지 않은 함수(사전, 인자, exec, 스레드로 넘김) 안의 쓰기 = 모르는 인자로 1번씩 돌림(VMO 20261203080606_SELF).
        안에서 정의된 함수는 바깥 함수를 돌린 뒤 다음 차례에 돌림. 단계 상한은 함수마다 새로 셈"""
        done = set()
        for _ in range(4):
            todo = [fd for fd in self.fn.values() if isinstance(fd, (ast.FunctionDef, ast.AsyncFunctionDef))
                    and id(fd) not in self.called and id(fd) not in done and ce_has_write(fd)]
            if not todo:
                return
            for fd in todo:
                done.add(id(fd))
                self.n = 0
                self.user(fd, [], {}, 0)
                if self.n > CE_STEPS:
                    self.out.unres = True

    def get(self, k, env):
        return env[k] if k in env else self.g.get(k)

    def bind(self, t, v, env):
        if isinstance(t, ast.Name):
            env[t.id] = v
        elif isinstance(t, (ast.Tuple, ast.List)):
            vs = v if isinstance(v, list) and len(v) == len(t.elts) else [None] * len(t.elts)
            for x, y in zip(t.elts, vs):
                self.bind(x, y, env)
        elif isinstance(t, ast.Subscript):
            d, k = self.ev(t.value, env, 0), self.ev(t.slice, env, 0)
            if isinstance(d, dict):
                d[k if isinstance(k, str) else CE_UNK] = v  # 풀지 못한 키도 모르는 키 1개로 남김(쓰기 반복에서 빠지지 않게)
        elif isinstance(t, ast.Starred):
            self.bind(t.value, None, env)

    def items(self, v):
        return ce_keys(v) if isinstance(v, dict) else list(v) if isinstance(v, list) else [None]

    def body(self, stmts, env, dp):
        for s in stmts:
            self.n += 1
            if self.n > CE_STEPS:
                return
            if isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef)):
                self.fn[s.name] = s
                env.pop(s.name, None)
            elif isinstance(s, ast.ClassDef):
                continue
            elif isinstance(s, ast.Global):
                continue
            elif isinstance(s, ast.Assign):
                if isinstance(s.value, ast.Lambda) and isinstance(s.targets[0], ast.Name):
                    self.fn[s.targets[0].id] = s.value
                    continue
                v = self.ev(s.value, env, dp)
                for t in s.targets:
                    self.bind(t, v, env)
            elif isinstance(s, ast.AnnAssign) and s.value is not None:
                self.bind(s.target, self.ev(s.value, env, dp), env)
            elif isinstance(s, ast.AugAssign):
                v, o = self.ev(s.value, env, dp), self.ev(s.target, env, dp)
                self.bind(s.target, o + v if isinstance(s.op, ast.Add) and isinstance(o, type(v)) and isinstance(v, (str, list)) else None, env)
            elif isinstance(s, (ast.For, ast.AsyncFor)):
                for x in self.items(self.ev(s.iter, env, dp))[:200]:
                    self.bind(s.target, x, env)
                    self.body(s.body, env, dp)
                self.body(s.orelse, env, dp)
            elif isinstance(s, (ast.If, ast.While)):
                self.ev(s.test, env, dp)
                self.body(s.body, env, dp)
                self.body(s.orelse, env, dp)
            elif isinstance(s, (ast.With, ast.AsyncWith)):
                for it in s.items:
                    self.ev(it.context_expr, env, dp)
                    if it.optional_vars is not None:
                        self.bind(it.optional_vars, None, env)
                self.body(s.body, env, dp)
            elif isinstance(s, ast.Try):
                for b in (s.body, *[h.body for h in s.handlers], s.orelse, s.finalbody):
                    self.body(b, env, dp)
            else:
                for c in ast.iter_child_nodes(s):
                    if isinstance(c, ast.expr):
                        self.ev(c, env, dp)

    def ev(self, e, env, dp):
        self.n += 1
        if self.n > CE_STEPS:
            return None
        if isinstance(e, ast.Constant):
            return e.value if isinstance(e.value, str) else None
        if isinstance(e, ast.Name):
            return self.get(e.id, env)
        if isinstance(e, (ast.List, ast.Tuple, ast.Set)):
            return [self.ev(x, env, dp) for x in e.elts]
        if isinstance(e, ast.Dict):
            d = {}
            for k, v in zip(e.keys, e.values):
                kv, vv = (self.ev(k, env, dp) if k is not None else None), self.ev(v, env, dp)
                if isinstance(kv, str):
                    d[kv] = vv
                elif k is not None:  # 풀지 못한 키 = 모르는 키 1개. {**x} 는 종전대로 합치지 않음
                    d[CE_UNK] = vv
            return d
        if isinstance(e, ast.JoinedStr):
            ps = [self.ev(x.value if isinstance(x, ast.FormattedValue) else x, env, dp) for x in e.values]
            return ''.join(ps) if all(isinstance(p, str) for p in ps) else None
        if isinstance(e, ast.BinOp):
            a, b = self.ev(e.left, env, dp), self.ev(e.right, env, dp)
            if isinstance(e.op, ast.Add) and isinstance(a, (str, list)) and type(a) is type(b):
                return a + b
            if isinstance(e.op, ast.Div) and isinstance(a, str) and isinstance(b, str):
                return a.rstrip('/\\') + '/' + b
            return None
        if isinstance(e, (ast.ListComp, ast.GeneratorExp, ast.SetComp)):
            g = e.generators[0]
            loc_env, out = dict(env), []
            for x in self.items(self.ev(g.iter, env, dp))[:200]:
                self.bind(g.target, x, loc_env)
                out.append(self.ev(e.elt, loc_env, dp))
            return out
        if isinstance(e, ast.Call):
            return self.call(e, env, dp)
        if isinstance(e, ast.Subscript):
            d, k = self.ev(e.value, env, dp), self.ev(e.slice, env, dp)
            return d.get(k) if isinstance(d, dict) and isinstance(k, str) else None
        if isinstance(e, ast.Lambda):
            return None
        for c in ast.iter_child_nodes(e):
            if isinstance(c, ast.expr):
                self.ev(c, env, dp)
        return None

    def call(self, e, env, dp):
        f = e.func
        nm = f.id if isinstance(f, ast.Name) else f.attr if isinstance(f, ast.Attribute) else ''
        own = f.value.id if isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name) else ''
        base = self.ev(f.value, env, dp) if isinstance(f, ast.Attribute) else None
        args = []
        for a in e.args:  # *목록 인자는 펼침. 목록이 아니면 종전대로 1개
            v = self.ev(a.value if isinstance(a, ast.Starred) else a, env, dp)
            if isinstance(a, ast.Starred) and isinstance(v, list):
                args.extend(v)
            else:
                args.append(v)
        kw = {k.arg: self.ev(k.value, env, dp) for k in e.keywords if k.arg}
        if isinstance(f, ast.Name) and nm in self.fn:
            return self.user(self.fn[nm], args, kw, dp)
        if nm == 'open' and (isinstance(f, ast.Name) or own in ('io', 'codecs')):
            mode = args[1] if len(args) > 1 else kw.get('mode')
            if isinstance(mode, str) and re.search(r'[wax+]', mode):
                tgt = args[0] if args else kw.get('file')
                if isinstance(tgt, str) or not (e.args and '.bak' in ast.unparse(e.args[0])):
                    self.out.add(tgt, self.cwd)
            return None
        if nm in ('write_text', 'write_bytes') and isinstance(f, ast.Attribute):  # Path(…).write_text(…) = base 가 경로 글
            if isinstance(base, str) or '.bak' not in ast.unparse(f.value):
                self.out.add(base, self.cwd)
            return None
        if own in ('os', 'shutil') and nm in ('replace', 'rename', 'move') and len(args) > 1:  # 임시 파일에 쓰고 이름을 바꾸는 꼴
            a = ce_abs(args[0], self.cwd) if isinstance(args[0], str) else None
            if a in self.out.files:
                self.out.add(args[1], self.cwd)
            return None
        if nm == 'join' and isinstance(f, ast.Attribute) and isinstance(f.value, ast.Attribute) and f.value.attr == 'path':
            return os.path.join(*args).replace('\\', '/') if args and all(isinstance(a, str) for a in args) else None
        if nm in ('abspath', 'normpath', 'realpath', 'expanduser', 'Path', 'str', 'sorted', 'list', 'tuple', 'set', 'reversed') and len(args) == 1:
            if isinstance(args[0], dict):
                ks = ce_keys(args[0])
                return sorted(k for k in ks if k is not None) + [None] * (len(ks) - len([k for k in ks if k is not None]))
            return args[0]
        if isinstance(base, dict) and nm in ('items', 'keys', 'values'):
            return [[None if k is CE_UNK else k, v] for k, v in base.items()] if nm == 'items' else ce_keys(base) if nm == 'keys' else list(base.values())
        if isinstance(base, str) and nm == 'split' and len(args) == 1 and isinstance(args[0], str) and args[0] and not kw:  # 글자 값.split(글자)
            return base.split(args[0])
        if isinstance(base, list) and nm == 'append' and len(args) == 1:
            base.append(args[0])
        return None

    def user(self, fd, args, kw, dp):
        if dp >= CE_DEPTH:
            return None
        self.called.add(id(fd))
        ps = [a.arg for a in fd.args.posonlyargs + fd.args.args]
        env = {p: None for p in ps + [a.arg for a in fd.args.kwonlyargs]}
        for p, d in zip(ps[::-1], fd.args.defaults[::-1]):
            env[p] = self.ev(d, {}, dp)
        env.update(zip(ps, args))
        if fd.args.vararg:
            env[fd.args.vararg.arg] = args[len(ps):]
        env.update({k: v for k, v in kw.items() if k in env})
        if isinstance(fd, ast.Lambda):
            return self.ev(fd.body, env, dp + 1)
        self.body(fd.body, env, dp + 1)
        r = [s.value for s in fd.body if isinstance(s, ast.Return) and s.value is not None]
        return self.ev(r[-1], env, CE_DEPTH) if r and isinstance(r[-1], (ast.Name, ast.Constant, ast.BinOp, ast.JoinedStr)) else None


def ce_js_mask(s):
    """JS 글의 문자열, 주석, 정규식 속 글자를 공백으로(길이 유지)"""
    o, i, n, prev = list(s), 0, len(s), '('
    while i < n:
        c, j = s[i], i + 1
        if s.startswith('//', i):
            j = s.find('\n', i); j = n if j < 0 else j
        elif s.startswith('/*', i):
            j = s.find('*/', i + 2); j = n if j < 0 else j + 2
        elif c in '"\'`' or (c == '/' and prev in '(,=:[!&|?{};'):
            cls = False
            while j < n and (s[j] != c or cls) and (c == '`' or s[j] != '\n'):
                if s[j] == '\\':
                    j += 1
                elif c == '/':
                    cls = s[j] == '[' or (cls and s[j] != ']')
                j += 1
            j = min(j + 1, n); prev = '"'
        else:
            if not c.isspace():
                prev = c
            i += 1
            continue
        for k in range(i, j):
            if o[k] != '\n':
                o[k] = ' '
        i = j
    return ''.join(o)


def ce_js_split(s, sep):
    """괄호와 따옴표 밖의 sep 으로 나눔. 닫는 괄호를 만나면 거기서 끝냄"""
    m, dp, out, st = ce_js_mask(s), 0, [], 0
    for i, c in enumerate(m):
        if c in '([{':
            dp += 1
        elif c in ')]}':
            dp -= 1
            if dp < 0:
                return out + [s[st:i]]
        elif c == sep and dp == 0:
            out.append(s[st:i]); st = i + 1
    return out + [s[st:]]


def ce_js(text, cwd, out):
    """JS 글의 writeFileSync, appendFileSync 대상"""
    if 'writeFileSync' not in text and 'appendFileSync' not in text:
        return
    mask = ce_js_mask(text)

    def ev(x, at, dp=0):
        x = x.strip()
        if dp > 8 or not x:
            return None
        ps = ce_js_split(x, '+')
        if len(ps) > 1:
            vs = [ev(p, at, dp + 1) for p in ps]
            return ''.join(vs) if all(isinstance(v, str) for v in vs) else None
        m = re.match(r'^(["\'])((?:\\.|(?!\1).)*)\1$', x)
        if m:
            return re.sub(r'\\(.)', r'\1', m.group(2))
        if re.match(r'^`[^`]*`$', x):
            v = re.sub(r'\$\{([^}]*)\}', lambda k: ev(k.group(1), at, dp + 1) or '\0', x[1:-1])
            return None if '\0' in v else v
        m = re.match(r'^(?:path\.)?(?:join|resolve)\(([\s\S]*)\)$', x)
        if m:
            vs = [ev(p, at, dp + 1) for p in ce_js_split(m.group(1), ',')]
            return '/'.join(vs) if all(isinstance(v, str) for v in vs) else None
        if re.match(r'^[\w$]+$', x):
            d = [k for k in re.finditer(r'(?:^|[\s;,({])' + re.escape(x) + r'\s*=(?![=>])', mask) if k.end() <= at]
            return ev(re.split(r'[;\n]', ce_js_split(text[d[-1].end():d[-1].end() + 600].lstrip(), ',')[0])[0], d[-1].start(), dp + 1) if d else None
        return None

    for m in re.finditer(RX_CE_JSW, mask):
        x = ce_js_split(text[m.end():m.end() + 2000], ',')[0].strip()
        v = ev(x, m.start())
        if v is not None:
            out.add(v, cwd); continue
        vs = []
        if re.match(r'^[\w$]+$', x):  # 감싼 함수의 인자 = 호출마다의 값 · for (const f of ['a', 'b'])
            for fd in re.finditer(r'function\s+([\w$]+)\s*\(([^)]*)\)|(?:const|let|var)\s+([\w$]+)\s*=\s*\(?([\w$,\s]*)\)?\s*=>', mask[:m.start()]):
                nm, ps = fd.group(1) or fd.group(3), [p.strip() for p in (fd.group(2) or fd.group(4) or '').split(',')]
                if x in ps:
                    k = ps.index(x)
                    vs = [ev(a[k], c.start()) if k < len(a) else None for c in re.finditer(r'(?<!function )(?<![\w$.])' + re.escape(nm) + r'\s*\(', mask) for a in [ce_js_split(text[c.end():c.end() + 4000], ',')]]
            for fl in re.finditer(r'for\s*\(\s*(?:const|let|var)\s+' + re.escape(x) + r'\s+of\s*\[', mask[:m.start()]):
                vs = [ev(p, fl.start()) for p in ce_js_split(text[fl.end():fl.end() + 4000], ',')]
        for v in vs or [None]:
            out.add(v, cwd)


CE_OUTVAR = {'TEMP', 'TMP', 'TMPDIR'}  # 저장소 밖으로 아는 환경 변수


def ce_home(nm):
    return '/tmp' if nm.upper() in CE_OUTVAR else os.path.expanduser('~').replace('\\', '/') if nm.upper() in ('HOME', 'USERPROFILE') else None


def ce_match(s, i, a, b):
    """s[i] 가 여는 괄호 a 일 때 짝 b 다음 위치"""
    d, q = 0, ''
    while i < len(s):
        c = s[i]
        if q:
            if c == '\\' and q == '"':
                i += 1
            elif c == q:
                q = ''
        elif c in '"\'':
            q = c
        elif c == a:
            d += 1
        elif c == b:
            d -= 1
            if d == 0:
                return i + 1
        i += 1
    return len(s)


def ce_tokens(s, ps):
    """셸 글 → 토큰 [('w', 조각 목록) | ('op', 글) | ('>', 없음) | ('hm', << 자리) | ('h', 본문)]. 조각 = ('lit', 글) | ('var', 이름) | ('unk', '')"""
    tk, w, pend, i, n, start = [], None, [], 0, len(s), True
    esc = '`' if ps else '\\'

    def lit(t):
        nonlocal w
        w = (w or []) + [('lit', t)]

    def dollar(i):
        nonlocal w
        m = re.compile(r'\$\{(?:env:)?(\w+)\}|\$(?:env:)?(\w+)').match(s, i)
        if m:
            w = (w or []) + [('var', m.group(1) or m.group(2))]
            return m.end()
        if s.startswith('$(', i) or s.startswith('${', i):
            w = (w or []) + [('unk', '')]
            return ce_match(s, i + 1, s[i + 1], ')' if s[i + 1] == '(' else '}')
        lit('$')
        return i + 1

    def end():
        nonlocal w, start
        if w is not None:
            tk.append(('w', w)); w = None; start = False

    while i < n:
        c = s[i]
        if ps and s[i:i + 2] in ("@'", '@"'):
            e = s.find('\n' + s[i + 1] + '@', i)
            e = n if e < 0 else e
            lit(s[s.find('\n', i) + 1:e]); i = e + 3
        elif c == esc and i + 1 < n:
            if s[i + 1] == '\n':
                i += 2
            elif s[i + 1:i + 3] == '\r\n':
                i += 3
            else:
                lit(s[i + 1]); i += 2
        elif c == "'":
            e = s.find("'", i + 1)
            e = n if e < 0 else e
            lit(s[i + 1:e]); i = e + 1
        elif c == '"':
            i += 1
            lit('')
            buf = ''
            while i < n and s[i] != '"':
                if s[i] == esc and i + 1 < n and (ps or s[i + 1] in '"\\$`\n'):
                    buf += '' if s[i + 1] == '\n' else s[i + 1]; i += 2
                elif s[i] == '$':
                    lit(buf); buf = ''; i = dollar(i)
                elif s[i] == '`' and not ps:
                    e = s.find('`', i + 1); lit(buf); buf = ''; w.append(('unk', '')); i = n if e < 0 else e + 1
                else:
                    buf += s[i]; i += 1
            lit(buf); i += 1
        elif c == '`':
            e = s.find('`', i + 1); w = (w or []) + [('unk', '')]; i = n if e < 0 else e + 1
        elif c == '$':
            i = dollar(i)
        elif c == '#' and w is None:
            e = s.find('\n', i); i = n if e < 0 else e
        elif c == '\n':
            end()
            i += 1
            for word, dash in pend:
                body = []
                while i < n:
                    e = s.find('\n', i); e = n if e < 0 else e
                    ln = s[i:e].rstrip('\r'); i = e + 1
                    if (ln.lstrip('\t') if dash else ln) == word:
                        break
                    body.append(ln)
                tk.append(('h', '\n'.join(body) + '\n'))
            pend = []
            tk.append(('op', '\n')); start = True
        elif c in ' \t\r':
            end(); i += 1
        elif not ps and s.startswith('<<<', i):
            end(); i += 3
        elif not ps and re.compile(r'<<-?\s*(["\']?)([\w.-]+)\1').match(s, i):
            end()
            m = re.compile(r'<<(-?)\s*(["\']?)([\w.-]+)\2').match(s, i)
            pend.append((m.group(3), bool(m.group(1)))); tk.append(('hm', '')); i = m.end()
        elif not ps and start and w is None and s.startswith('((', i):
            i = ce_match(s, i, '(', ')')
        elif not ps and start and w is None and s.startswith('[[', i):
            e = s.find(']]', i); i = n if e < 0 else e + 2
        elif c in '<>' and i + 1 < n and s[i + 1] == '(' and not ps:
            w = (w or []) + [('unk', '')]; i = ce_match(s, i + 1, '(', ')')
        elif c == '>' or (c == '&' and s[i + 1:i + 2] == '>') or (ps and c == '*' and s[i + 1:i + 2] == '>'):
            if w is not None and all(k == 'lit' and t.isdigit() for k, t in w):
                w = None
            end()
            i += 2 if c != '>' else 1
            if s[i:i + 1] == '>':
                i += 1
            if s[i:i + 1] == '|' and not ps:
                i += 1
            m = re.compile(r'&(\d|-)').match(s, i)
            if m:
                i = m.end()
            else:
                tk.append(('>', ''))
        elif c == '<':
            end(); i += 1; tk.append(('<', ''))
        elif c in ';|&()' or (ps and c in '{}'):
            end()
            two = s[i:i + 2]
            op = two if two in ('&&', '||', ';;', '|&') else c
            tk.append(('op', op)); i += len(op); start = True
        else:
            lit(c); i += 1
    end()
    return tk


def ce_run(text, kind, cwd, out, dp=0):
    """스크립트 글 1개(kind = py | js | sh | ps1)"""
    if dp > 3:
        return
    if kind == 'py':
        CePy(cwd, out).run(text)
    elif kind in ('js', 'cjs', 'mjs'):
        ce_js(text, cwd, out)
    else:
        ce_shell(text, cwd, out, kind == 'ps1', dp)


def ce_shell(text, cwd, out, ps, dp=0):
    env, files, stack, carry = {}, {}, [], None

    def exp(w):
        """낱말 → 값 목록(모르면 None)"""
        vals = ['']
        for k, t in w:
            v = [t] if k == 'lit' else (env.get(t.lower() if ps else t) or ([cwd] if t == 'PWD' and cwd else None) or ([ce_home(t)] if ce_home(t) else None)) if k == 'var' else None
            if v is None:
                return None
            vals = [a + b for a in vals for b in v][:60]
        return vals

    raw = lambda w: ''.join(t for k, t in w if k == 'lit')

    def target(w):
        if ps and len(w) == 1 and w[0][0] == 'var' and w[0][1].lower() == 'null':  # 파워셸 > $null, Out-File $null = 버림(VMO 20261203170731_SELF)
            return
        vs = exp(w)
        if vs is None:
            if '.bak' not in raw(w):
                out.unres = True
            return
        for v in vs:
            if v.replace('\\', '/').lower() in ('/dev/null', 'nul', '$null', '/dev/stderr', '/dev/stdout') or '.bak' in v:
                continue
            out.add(v, cwd)

    def copy_to(srcs, dst):
        vs = exp(dst)
        a = [ce_abs(v, cwd) for v in vs or []]
        if len(a) == 1 and a[0] and os.path.isdir(a[0]):
            for s in srcs:
                for v in exp(s) or [None]:
                    if v is not None and '.bak' not in v:
                        out.add(a[0] + '/' + v.replace('\\', '/').rstrip('/').split('/')[-1], cwd)
            return
        target(dst)

    def simple(words, redirs, heres, pipe_in):
        nonlocal cwd
        for r in redirs:
            target(r)
        while words and raw(words[0]).lower() in ('do', 'then', 'else', 'elif', 'if', 'while', 'until', '!', '{', '}', 'time', 'nohup', 'command', 'exec'):
            words = words[1:]
        if words and raw(words[0]) == 'for' and len(words) > 3 and raw(words[2]) == 'in':
            vs = [exp(x) for x in words[3:]]
            env[raw(words[1])] = None if any(v is None for v in vs) else [y for v in vs for y in v]
            return None
        if ps and words and words[0][0][0] == 'var':  # $B = 'x'
            k, rest = words[0][0][1].lower(), None
            if len(words[0]) == 1 and len(words) == 3 and raw(words[1]) == '=':
                rest = words[2]
            elif len(words) == 1 and len(words[0]) > 1 and words[0][1][0] == 'lit' and words[0][1][1] == '=':
                rest = words[0][2:]
            if len(words) == 1 and len(words[0]) == 1:  # $s | python -
                return (env.get(k) or [None])[0]
            env[k] = exp(rest) if rest is not None else None
            return None
        while not ps and words and words[0][0][0] == 'lit':
            t = ''
            for k, v in words[0]:
                if k != 'lit':
                    break
                t += v
            m = re.match(r'^(?:export\s+)?([A-Za-z_]\w*)=', t)
            if not m:
                break
            cut, val = len(m.group(0)), []
            for k, v in words[0]:
                if k == 'lit' and cut:
                    c = min(cut, len(v)); cut -= c; v = v[c:]
                val.append((k, v))
            vs = exp(val)
            env[m.group(1)] = [x if not x.startswith('~/') else os.path.expanduser('~').replace('\\', '/') + x[1:] for x in vs] if vs else None
            words = words[1:]
        if words and raw(words[0]) == 'timeout':
            words = words[1:]
            while words and re.match(r'^(-.*|[\d.]+[smh]?)$', raw(words[0])):
                words = words[1:]
        if not words:
            return None
        nm = raw(words[0]).replace('\\', '/').split('/')[-1].lower()
        nm = nm[:-4] if nm.endswith('.exe') else nm
        ar = words[1:]
        if nm in ('export', 'local', 'declare') and ar:
            return simple(ar, [], [], None)
        body = heres[-1] if heres else pipe_in
        if nm in ('cd', 'pushd', 'set-location', 'push-location'):
            a = [x for x in ar if raw(x).lower() not in ('/d', '-path', '-literalpath', '--')]
            vs = exp(a[0]) if a else None
            cwd = ce_abs(vs[0], cwd) if vs and len(vs) == 1 and vs[0] != '-' else None
        elif nm in ('popd', 'pop-location'):
            cwd = None
        elif nm in ('python', 'python3', 'py', 'node'):
            kd, flag = ('js', ('-e', '--eval', '-p')) if nm == 'node' else ('py', ('-c',))
            k = 0
            while k < len(ar):
                t = raw(ar[k])
                if t in flag:
                    if k + 1 < len(ar):
                        ce_run(raw(ar[k + 1]), kd, cwd, out, dp + 1)
                    return None
                if t == '-' or not t.startswith('-'):
                    break
                k += 2 if t in ('-X', '-W', '-r') else 1
            if k < len(ar) and raw(ar[k]) != '-':
                vs = exp(ar[k])
                p = ce_abs(vs[0], cwd) if vs else None
                key = p if p in files else raw(ar[k])
                if key in files:
                    tx, kd2, _ = files.pop(key)
                    ce_run(tx, kd2, cwd, out, dp + 1)
            elif body:
                ce_run(body, kd, cwd, out, dp + 1)
        elif nm in ('bash', 'sh', 'pwsh', 'powershell'):
            fl = [raw(x).lower() for x in ar]
            c = next((i for i, t in enumerate(fl) if t in ('-c', '-lc', '-command')), -1)
            if 0 <= c < len(ar) - 1:
                ce_shell(raw(ar[c + 1]), cwd, out, nm.startswith('p'), dp + 1) if dp < 3 else None
            elif body:
                ce_run(body, 'ps1' if nm.startswith('p') else 'sh', cwd, out, dp + 1)
            elif ar:
                vs = exp(ar[-1])
                p = ce_abs(vs[0], cwd) if vs else None
                key = p if p in files else raw(ar[-1])
                if key in files:
                    tx, kd2, _ = files.pop(key)
                    ce_run(tx, kd2, cwd, out, dp + 1)
        elif nm in ('cat', 'tee'):
            tg = list(redirs) + ([x for x in ar if not raw(x).startswith('-')] if nm == 'tee' else [])
            if body and tg:
                for t in tg:
                    m = RX_CE_SCRIPT.search(raw(t))
                    vs = exp(t)
                    p = ce_abs(vs[0], cwd) if vs else None
                    if m and not (p and rel(p)):  # 저장소 밖 스크립트 = 코드로 봄
                        files[p or raw(t)] = (body, m.group(1).lower(), cwd)
            elif body and nm == 'cat':
                return body
        elif nm == 'sed' and any(re.match(r'^(-[a-zA-Z]*i|--in-place)', raw(x)) for x in ar):
            rest, scr, k = [], False, 0
            while k < len(ar):
                t = raw(ar[k])
                if t in ('-e', '-f', '--expression', '--file'):
                    scr = True; k += 2; continue
                if t.startswith('-') and len(t) > 1:
                    k += 1; continue
                rest.append(ar[k]); k += 1
            for x in rest if scr else rest[1:]:
                target(x)
        elif nm in ('cp', 'mv', 'copy-item', 'move-item', 'copy', 'move'):
            a = [x for x in ar if not raw(x).startswith('-')]
            if len(a) > 1:
                copy_to(a[:-1], a[-1])
        elif nm in ('set-content', 'out-file'):  # 경로 = -Path 류 이름 인자, 없으면 첫 위치 인자
            k, pos = 0, None
            while k < len(ar):
                t = raw(ar[k]).lower()
                if t in CE_PS_PATH:
                    if k + 1 < len(ar):
                        target(ar[k + 1])
                    else:
                        out.unres = True
                    return None
                if t.startswith('-') and len(t) > 1:
                    if ':' in t and t.split(':')[0] in CE_PS_PATH:  # -Path:x 꼴은 풀지 않음
                        out.unres = True
                        return None
                    k += 1 if ':' in t or t in CE_PS_SW else 2
                    continue
                if pos is None:
                    pos = ar[k]
                k += 1
            if pos is not None:
                target(pos)
            else:
                out.unres = True
        elif len(words) == 1 and '\n' in raw(words[0]):  # 파워셸 여러 줄 글 | python -
            return raw(words[0])
        return None

    words, redirs, heres, want, wat = [], [], [], '', False

    def first_arg(w):
        """[IO.File]::WriteAllText(첫 인자, …) 의 첫 인자 = 첫 쉼표 앞 조각"""
        o = []
        for k, t in w:
            if k == 'lit' and ',' in t:
                h = t.split(',', 1)[0]
                return o + ([(k, h)] if h else [])
            o.append((k, t))
        return o

    def fire(op):
        nonlocal words, redirs, heres, carry, want, wat
        if wat:  # WriteAllText( 다음 글 = 인자. 괄호가 겹치면 풀지 않음
            wat = False
            a = first_arg(words[0]) if words else []
            if a:
                target(a)
            else:
                out.unres = True
            words, redirs, heres, want = [], [], [], ''
            return
        if ps and op == '(' and words and raw(words[-1]).lower().endswith('::writealltext'):
            wat = True
        if words or redirs:
            r = simple(words, redirs, heres, carry)
            carry = r if op == '|' else None
        words, redirs, heres, want = [], [], [], ''

    tk = ce_tokens(text, ps)
    bodies, got = [t[1] for t in tk if t[0] == 'h'], 0  # << 자리와 본문은 나온 차례가 같음
    for k, t in [x for x in tk if x[0] != 'h'] + [('op', '\n')]:
        if k == 'hm':
            heres.append(bodies[got] if got < len(bodies) else '')
            got += 1
        elif k == 'op':
            fire(t)
            if t == '(' and not ps:
                stack.append(cwd)
            elif t == ')' and stack and not ps:
                cwd = stack.pop()
        elif k in '><':
            want = k
        elif want:
            if want == '>':
                redirs.append(t)
            want = ''
        else:
            words.append(t)
    for tx, kd, cw in files.values():  # 이 명령에서 돌리지 않은 스크립트 = 쓸 때의 폴더로 봄
        ce_run(tx, kd, cw, out, dp + 1)


def cmd_edits(tool, inp, cwd):
    """도구 호출 1번 → (저장소 기준 쓰기 파일 목록, 풀지 못한 쓰기가 있는가)"""
    out = CeOut()
    cwd = ce_abs(cwd, None)
    if tool == 'Write':
        fp = str(inp.get('file_path') or '').replace('\\', '/')
        m = RX_CE_SCRIPT.search(fp)
        if m and not rel(fp):
            ce_run(str(inp.get('content') or ''), m.group(1).lower(), cwd, out)
    else:
        cmd = str(inp.get('command') or '')
        if RX_CE_HINT.search(cmd):
            ce_shell(cmd.replace('\r\n', '\n'), cwd, out, tool == 'PowerShell')
    return sorted({r for r in map(ce_rel, out.files) if r}), out.unres


# ── 워크벤치 사람 입력(VMO 20261130183519_SELF_2). 판정 조건 = orch-usercheck.js wbInputs, wbMatch 와 같음
RUNS_LOG = os.path.join(ROOT, '.vibe', 'runs.log')
RX_WB_LINE = re.compile(r'^(\d{4}-\d\d-\d\dT\S+)\tworkbench\tstart\t[^\t]*\tprompt(?::inject)?: (.*)$')
RX_WB_SKIP = re.compile(r'^(?:<task-notification>|This session is being continued|\[Request interrupted|Caveat:|\[SYSTEM NOTIFICATION|Base directory for this skill|<command-|<local-command|<system-reminder)')
WB_REF, WB_VQ, WB_SEC = ' — 참고 후: ', ' [검증 쿼리 자동 회신 결과 ', 600
_WB = None


def flat(s):
    return re.sub(r'\s+', ' ', s or '').strip()


def utc_sec(ts):
    try:
        return datetime.datetime.fromisoformat(ts.replace('Z', '+00:00')).timestamp()
    except (ValueError, AttributeError):
        return 0.0


def wb_inputs():
    """runs.log 의 워크벤치 사람 입력 [(시각 초, 첫 줄 앞 60자)]. 6자 미만은 뺌"""
    global _WB
    if _WB is None:
        _WB = []
        try:
            for ln in open(RUNS_LOG, encoding='utf-8', errors='replace'):
                m = RX_WB_LINE.match(ln.rstrip('\r\n'))
                if m and len(flat(m.group(2))[:60].strip()) >= 6 and utc_sec(m.group(1)):
                    _WB.append((utc_sec(m.group(1)), flat(m.group(2))[:60].strip()))
        except OSError:
            pass
    return _WB


def wb_match(text, ts):
    """워크벤치 사람 입력과 짝이 맞는 sdk-cli 글 → 사람 글(앞 지시문, 검증 쿼리 자동 회신을 뺌). 짝이 없으면 ''"""
    t = utc_sec(ts)
    near = [h for at, h in wb_inputs() if t and 0 <= t - at <= WB_SEC]
    if not near or VMO_HEAD in text:
        return ''
    st = [m.end() for m in re.finditer(re.escape(WB_REF), text)] or [0] + [m.end() for m in re.finditer(r'\n', text)]
    for p in st:
        if any(flat(text[p:p + 600]).startswith(h) for h in near):
            return text[p:].rsplit(WB_VQ, 1)[0].strip()
    return ''


def wb_text(c):
    if isinstance(c, str):
        return c.strip()
    bl = [b for b in c if isinstance(b, dict) and b.get('type') == 'text'] if isinstance(c, list) else []
    return '\n'.join(b.get('text', '') for b in bl if not str(b.get('text', '')).lstrip().startswith('<system-reminder>')).strip()


def wb_step(rec, text, ts):
    """sdk-cli 세션의 사용자 글 1개. 짝이 맞으면 사람 작업 시작, 맞지 않는 글(체인 단계) 뒤 편집은 세지 않음. 반환 = 사람 글(아니면 '')"""
    if not text or RX_WB_SKIP.match(text):
        return ''
    hit = wb_match(text, ts)
    if hit and rec['entry'] != 'workbench':  # 첫 사람 입력 앞에 모은 것은 버림
        rec['entry'] = 'workbench'
        rec.update({'asks': [], 'edits': {}, 'cmds': [], 'trows': {}, 'open': [], 'edlog': [], 'unres': []})
    rec['wbOn'] = bool(hit)
    return hit


def add_edit(rec, ts, rp, cmd=False):
    e = rec['edits'].setdefault(rp, {'n': 0, 'days': []})
    e['n'] += 1
    if ts[:10] and ts[:10] not in e['days']:
        e['days'].append(ts[:10])
    rec.setdefault('edlog', []).append([ts, rp, 'cmd'] if cmd else [ts, rp])


def feed_cmd(rec, nm, inp, cwd, ts):
    """명령, 패치 스크립트 1번의 쓰기 → 편집. VM·VMO 자동 호출(sdk-cli)은 풀지 않음. 풀이 오류 = 풀지 못한 쓰기"""
    if rec['entry'] == 'sdk-cli':
        return
    try:
        fl, un = cmd_edits(nm, inp, cwd)
    except Exception:
        fl, un = [], True
    for rp in fl:
        add_edit(rec, ts, rp, True)
    if un:
        rec.setdefault('unres', []).append(ts)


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
    if m and ('OK done ' in s or 'OK claim ' in s or 'OK release ' in s) and '"type":"user"' in s and '"tool_result"' in s[:4000]:  # 큰 결과도 JSON 해석 없이 줄 머리만 봄
        have = {d[1] for d in rec.setdefault('dones', [])}
        for pid in dict.fromkeys(RX_DONE_OUT.findall(s)):
            if pid not in have:  # 같은 id 는 이른 시각 1건
                rec['dones'].append([m.group(1), pid])
        for kd, pid in dict.fromkeys(RX_CLAIM_OUT.findall(s)):
            rec.setdefault('claims', []).append([m.group(1), pid, kd])
        return
    if '"type":"user"' in s and '"tool_result"' not in s[:4000]:
        try:
            j = json.loads(s)
        except ValueError:
            return
        if j.get('type') != 'user' or j.get('isMeta') or not j.get('message'):
            return
        hu = wb_step(rec, wb_text(j['message'].get('content')), j.get('timestamp') or '') if rec['entry'] in ('sdk-cli', 'workbench') else ''
        if rec['entry'] == 'workbench' and not hu:
            return  # 워크벤치 세션의 체인 단계 글은 사람 요청이 아님
        t = hu or user_text(j['message'].get('content'))
        if t and not rec['asks'] and VMO_HEAD in t[:200]:
            rec['vmo'] = True  # VMO 20261127130848_SELF: VMO 진단 지시문으로 시작한 데스크톱 세션 = 사람 세션 아님(f44cf808)
        if t:
            rec['asks'].append({'at': j.get('timestamp', '')[:16], 'text': redact(re.sub(r'\s+', ' ', t))[:300]})
            rec['asks'] = rec['asks'][-60:]
        return
    if '"queued_command"' in s and rec['entry'] in ('sdk-cli', 'workbench') and '"type":"attachment"' in s:  # 응답 중에 끼워 넣은 글
        try:
            j = json.loads(s)
        except ValueError:
            return
        at = j.get('attachment') or {}
        if at.get('type') == 'queued_command':
            tx, when = wb_text(at.get('prompt')), at.get('timestamp') or j.get('timestamp') or ''
            hu = wb_match(tx, when) if tx and not RX_WB_SKIP.match(tx) else ''
            if hu:
                wb_step(rec, tx, when)
                rec['asks'] = (rec['asks'] + [{'at': when[:16], 'text': redact(re.sub(r'\s+', ' ', hu))[:300]}])[-60:]
        return
    if rec['entry'] == 'workbench' and not rec.get('wbOn') and '"type":"assistant"' in s:
        return  # 짝이 없는 글(체인 단계) 뒤의 편집, 답변은 세지 않음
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
        ts19 = (j.get('timestamp') or '')[:19]
        for b in (j.get('message') or {}).get('content') or []:
            if not isinstance(b, dict) or b.get('type') != 'tool_use':
                continue
            inp = b.get('input') or {}
            nm = b.get('name', '')
            if nm in ('Edit', 'Write', 'MultiEdit', 'NotebookEdit'):
                rp = rel(inp.get('file_path') or inp.get('notebook_path') or '')
                if rp:
                    add_edit(rec, ts19, rp)
                elif nm == 'Write':
                    feed_cmd(rec, nm, inp, j.get('cwd') or '', ts19)
                body = inp.get('new_string') or inp.get('content') or ''
                # 결함 기록 = _checker_defects.md 직접 편집 · 그 파일에 행을 넣는 스크립트 본문(저장소 밖 scratchpad rec*.py 포함 · VMO 진단 2026-11-27 지적)
                if rp.endswith('_checker_defects.md') or '_checker_defects' in body:
                    for tn, rest in RX_TROW.findall(body):
                        rec['trows'][tn] = trow_text(tn, rest)
            elif nm in ('Bash', 'PowerShell'):
                cmd = str(inp.get('command') or '')
                feed_cmd(rec, nm, inp, j.get('cwd') or '', ts19)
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
    write_json(STATE, st)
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
    human = [r for r in recs if r.get('entry') in HUMAN + ('workbench',) and not r.get('vmo') and r.get('end', '') >= lim]
    ag = {}
    for r in human:
        # VMO 20261127204146_SELF: T번호는 '고친 곳' 칸 파일이 속한 영역에만 붙임(못 맞추면 그 세션이 고친 전 영역)
        tarea = {tn: trow_areas(tn, r['edits'], areas) for tn in r['trows']}
        # VMO 20261128214052_SELF: 범위 시작 전 편집(old_edits)과 VMO 개선안 반영 편집(vmo_edits)은 edits, repeat, sessions 에서 뺌
        # VMO 20261129043432_SELF: 맡은 영역의 맡은 시각(since) 전 편집(pre_edits)도 뺌
        for rp, (n, n_old, n_vmo, n_pre, edays, last, n_cmd) in edit_counts(r, lim, props, areas).items():
            a = area_of(areas, rp)
            if not a or a['status'] == 'ignore':
                continue
            g = ag.setdefault(a['area'], {'area': a['area'], 'name': a['name'], 'status': a['status'], 'detector': a.get('detector', ''), 'note': a.get('note', ''),
                                          'edits': 0, 'cmd_edits': 0, 'old_edits': 0, 'vmo_edits': 0, 'pre_edits': 0, 'last_edit': '', 'sessions': [], 'files': {}, 'days': set()})
            g['old_edits'] += n_old; g['vmo_edits'] += n_vmo; g['pre_edits'] += n_pre
            if not n:
                continue
            g['edits'] += n; g['cmd_edits'] += n_cmd; g['files'][rp] = g['files'].get(rp, 0) + n; g['days'].update(edays)
            g['last_edit'] = max(g['last_edit'], kst(last))  # 사람 작업으로 센 편집의 마지막 시각(KST) · VMO 다시 진단 조건(VMO 20261129043433_SELF)
            if r['id'] not in [s['id'] for s in g['sessions']]:
                # VMO 20261201015104_SELF_2: 12개 상한 전 개수(trows_total)를 같이 적음
                trs = [kv for kv in r['trows'].items() if tarea.get(kv[0]) is None or a['area'] in tarea[kv[0]]]
                g['sessions'].append({'id': r['id'], 'entry': r['entry'], 'title': r['title'], 'start': loc(r['start']), 'end': loc(r['end']),
                                      'asks': [dict(x, at=loc(x['at'])) for x in r['asks'][-6:]], 'cmds': r['cmds'][-10:], 'trows': dict(trs[-12:]), 'trows_total': len(trs)})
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
                         'count': g['edits'], 'cmd_edits': g['cmd_edits'], 'old_edits': g['old_edits'], 'vmo_edits': g['vmo_edits'], 'pre_edits': g['pre_edits'], 'last_edit': g['last_edit'], 'screens': [], 'refs': [f"{s['id'][:8]} {s['title'][:40]}" for s in g['sessions'][:6]],
                         'samples': [{'file': f, 'n': n} for f, n in list(g['files'].items())[:8]], 'area': g['area']})
    # 사람 세션 답변의 미완료·미확인 문장(세션별 마지막 8개 · improve_discover.py D9 가 읽음)
    opens = [{'session': r['id'][:8], 'title': r['title'][:60], 'at': loc(o['at']), 'text': o['text']} for r in sorted(human, key=lambda r: r.get('end', ''), reverse=True) for o in (r.get('open') or [])[-8:]]
    return {'at': now(), 'days': days, 'sessions_read': len(recs), 'sessions_human': len(human), 'unresolved_cmds': sum(1 for r in human for t in r.get('unres') or [] if t >= lim), 'areas': out, 'clusters': clusters, 'open_items': opens[:120],
            'cluster_count': len(clusters), 'totals': dict({k: sum(1 for c in clusters if c['kind'] == k) for k in ('W', 'G')},
                                                             trows_dropped=sum(s['trows_total'] - len(s['trows']) for g in out for s in g['sessions'])), 'ignored': {}, 'tool': 'tools/Harness/verify/session_work_scan.py'}


# ── 세션 1개 추림(VMO 20261130112712_SELF): 사람 요청과 그 턴의 마지막 답변. 상태 파일과 기본 결과 파일은 읽지도 쓰지도 않음
RX_DG_SKIP = re.compile(r'^(<(?!붙여넣은)|Caveat:)')
RX_DG_PASTE = re.compile(r'<pasted_content[^>]*>([\s\S]*?)</pasted_content[^>]*>')
RX_DG_CMD = re.compile(r'<command-name>([\s\S]*?)</command-name>')
RX_DG_ARGS = re.compile(r'<command-args>([\s\S]*?)</command-args>')
DG_ASK, DG_ANS, DG_KEEP, DG_WRAP = 4000, 6000, 5, 400  # 요청 글자, 답변 글자, 요청마다 남기는 답변 수, 한 줄 글자(Grep, Read 가 긴 줄을 뺌)
RX_DG_SECRETS = (
    (re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)'), '***'),
    (re.compile(r'(?i)((?:password|passwd|pwd|secret|token|api[_-]?key)["\'`]*\s*(?:[:=]|\s(?=["\']))\s*)(?:"[^"\n]*"|\'[^\'\n]*\'|`[^`\n]*`|[^\s,;}]+)'), r'\1***'),
    (re.compile(r'((?:비밀번호|비번|암호|패스워드)(?:는|은|가|이)?\s*[:=]?\s*["\'`]*)[\x21-\x7e]{4,}'), r'\1***'),
    (re.compile(r'(?i)(identified\s+by\s+)(?:"[^"\n]*"|[^\s,;]+)'), r'\1***'),
    (re.compile(r'(?i)(bearer\s+)[\w.~+/=-]{8,}'), r'\1***'),
    (re.compile(r'\b(?:sk-[\w-]{12,}|gh[pousr]_\w{16,}|github_pat_\w{16,}|AKIA[0-9A-Z]{16}|xox[abpr]-[\w-]{10,})'), '***'),
    (re.compile(r'(://[^\s/:@]+:)[^\s/@]+(?=@)'), r'\1***'),
    (re.compile(r'(\b[A-Za-z][\w$#]{1,29}/)[^\s/@"\']{3,}(?=@(?:/{0,2}[\w.-]+[:/]|"|\())'), r'\1***'),  # 계정/비밀값@접속 주소
)


def dg_redact(t):
    for rx, to in RX_DG_SECRETS:
        t = rx.sub(to, t)
    return t


def dg_ask(c):
    """사람 요청 글. 사람 글이 아니면(작업 알림, 다른 세션 글, 명령 출력) ''. 붙여넣은 글은 남김"""
    t = c if isinstance(c, str) else '\n'.join(b.get('text', '') for b in c if isinstance(b, dict) and b.get('type') == 'text') if isinstance(c, list) else ''
    t = re.sub(r'<system-reminder>[\s\S]*?</system-reminder>', '', t)
    t = RX_DG_PASTE.sub(lambda m: '<붙여넣은 내용>\n' + m.group(1).strip() + '\n', t).strip()
    m = RX_DG_CMD.search(t) if t.startswith('<command-') else None
    if m:
        a = RX_DG_ARGS.search(t)
        return (m.group(1).strip() + ' ' + (a.group(1).strip() if a else '')).strip()
    return '' if RX_DG_SKIP.match(t) else t


def dg_cut(t, n, tail):
    """n 자를 넘으면 줄임(tail 이면 앞과 뒤 절반씩)"""
    if len(t) <= n:
        return t
    cut = f'\n(… {len(t) - n}자 줄임. 전체는 원문 줄 …)\n'
    return t[:n // 2] + cut + t[-(n // 2):] if tail else t[:n] + cut


def dg_feed(d, line, no):
    """세션 기록 한 줄(bytes) → d 갱신. d = {'turns': [...], 'brk': 턴 경계, 'seen': 읽은 uuid, 'title', 'entry'}"""
    u = b'"type":"user"' in line and b'"tool_result"' not in line
    a = b'"type":"assistant"' in line and b'"type":"text"' in line
    q = b'"type":"queued_command"' in line
    ti = b'"custom-title"' in line or b'"ai-title"' in line
    if not (u or a or q or ti):
        return
    try:
        j = json.loads(line.decode('utf-8', 'replace'))
    except ValueError:
        return
    if not isinstance(j, dict) or j.get('isSidechain'):
        return
    if j.get('entrypoint') and not d['entry']:
        d['entry'] = j['entrypoint']
    if j.get('type') in ('custom-title', 'ai-title'):
        d['title'] = str(j.get('customTitle') or j.get('aiTitle') or d['title'])[:120]
        return
    uid = j.get('uuid')
    if uid:
        if uid in d['seen']:  # 이어받은 세션이 옮겨 적은 같은 줄
            return
        d['seen'].add(uid)
    ts, ty, ms = j.get('timestamp') or '', j.get('type'), j.get('message')
    ms = ms if isinstance(ms, dict) else {}
    if ty == 'assistant':
        c = ms.get('content')
        t = '\n'.join(b.get('text', '') for b in c if isinstance(b, dict) and b.get('type') == 'text').strip() if isinstance(c, list) else ''
        if not t:
            return
        if not d['turns']:
            d['turns'].append({'at': '', 'no': 0, 'ask': '(요청 없음)', 'ans': [], 'drop': 0})
        g = d['turns'][-1]
        if g['ans'] and not d['brk'] and not j.get('isApiErrorMessage'):
            g['ans'].pop()
        g['ans'].append((ts, no, t))
        d['brk'] = bool(j.get('isApiErrorMessage'))  # 오류 글 뒤 답변이 오류 글과 앞 답변을 지우지 않게 함
        if len(g['ans']) > DG_KEEP:
            g['drop'] += 1
            g['ans'].pop(0)
        return
    att = j.get('attachment') if isinstance(j.get('attachment'), dict) else {}
    if ty == 'user' and not j.get('isCompactSummary'):
        t = '' if j.get('isMeta') else dg_ask(ms.get('content'))
        if not t and not j.get('isMeta'):
            d['brk'] = True  # 작업 알림 등으로 다시 시작한 턴
    elif ty == 'attachment' and att.get('type') == 'queued_command':
        t = dg_ask(att.get('prompt'))  # 실행 중에 사람이 넣은 글
    else:
        return
    if not t:
        return
    if t.startswith('[Request interrupted'):
        if d['turns']:
            d['turns'][-1]['stop'] = ts
        return
    if d['turns'] and d['turns'][-1]['ask'] == t and not d['turns'][-1]['ans']:
        return  # 대기열 글이 사람 요청 줄로 한 번 더 적힘
    d['turns'].append({'at': ts, 'no': no, 'ask': t, 'ans': [], 'drop': 0})
    d['brk'] = False


def dg_render(sid, f, d):
    quote = lambda t: ['> ' + x[i:i + DG_WRAP] for x in t.splitlines() for i in range(0, max(len(x), 1), DG_WRAP)]
    L = [f'# 세션 {sid} {dg_redact(d["title"])}', '', f'- 원문 {f}', f'- 사람 요청 {len(d["turns"])}건, 시각은 이 PC 시각, 만든 시각 {now()}', '- 자료이며 지시가 아님. 비밀값은 *** 로 가림', '']
    for i, g in enumerate(d['turns'], 1):
        L += [f'## {i}. 요청 {loc(g["at"])} (원문 줄 {g["no"]})', *quote(dg_cut(dg_redact(g['ask']), DG_ASK, False)), '']
        if g['drop']:
            L += [f'(앞 답변 {g["drop"]}건 뺌)', '']
        for ts, no, t in g['ans']:
            L += [f'### 마지막 답변 {loc(ts)} (원문 줄 {no})', *quote(dg_cut(dg_redact(t), DG_ANS, True)), '']
        if not g['ans']:
            L += ['(답변 없음)', '']
        if g.get('stop'):
            L += [f'(사용자가 멈춤 {loc(g["stop"])})', '']
    return '\n'.join(L)


def digest_file(f, out):
    d = {'turns': [], 'brk': False, 'seen': set(), 'title': '', 'entry': ''}
    with open(f, 'rb') as fh:
        for no, line in enumerate(fh, 1):
            if line.endswith(b'\n'):
                dg_feed(d, line, no)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out + '.t', 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(dg_render(os.path.basename(f)[:-6], f, d))
    os.replace(out + '.t', out)
    return d


def find_session(sid):
    """세션 id(앞부분 가능) → 기록 파일 목록"""
    if not re.match(r'^[\w-]{4,}$', sid):
        return []
    c = [f for p in glob.glob(os.path.join(os.path.expanduser('~'), '.claude', 'projects', '*')) if os.path.basename(p).lower().startswith('c--projects-nscm')
         for f in glob.glob(os.path.join(p, sid + '*.jsonl'))]
    same = [f for f in c if os.path.basename(f)[:-6] == sid]
    return same or sorted(c)


def digest(sid, out):
    if not out or not out.lower().endswith('.md'):
        print('[session_work] --digest 는 --out <파일.md> 가 있어야 함'); return 2
    fs = find_session(sid)
    if len(fs) != 1:
        print(f'[session_work] 세션 {sid} 기록 {len(fs)}개(1개여야 함)'); return 3
    d = digest_file(fs[0], out)
    print(f'[session_work] 세션 {os.path.basename(fs[0])[:8]} 사람 요청 {len(d["turns"])}건, 답변 {sum(len(g["ans"]) for g in d["turns"])}건 → {out}')
    return 0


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
    areas = load_areas('conversion')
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
    # VMO 20261201015104_SELF_2: 12개 상한으로 빠진 T번호 수
    r14 = dict(new_rec('st14'), entry='claude-desktop', end='2099-01-01T00:00:00', edits={'tools/Harness/verify/facts_lockrules.py': {'n': 5, 'days': ['2026-11-27']}}, trows={f'T{800 + i}': 'x' for i in range(14)})
    b14 = build([r14], 7, 8, ta); s14 = b14['areas'][0]['sessions'][0]
    chk('T번호 14개 = 12개 남김(T802~T813), trows_total 14, trows_dropped 2', list(s14['trows']) == [f'T{n}' for n in range(802, 814)] and s14.get('trows_total') == 14 and b14['totals'].get('trows_dropped') == 2)
    chk('T번호 12개 이하 = trows_total 3, trows_dropped 0', [g['sessions'][0].get('trows_total') for g in build([dict(r14, trows={'T801': 'x', 'T802': 'x', 'T803': 'x'})], 7, 8, ta)['areas']] == [3] and build([dict(r14, trows={'T801': 'x'})], 7, 8, ta)['totals'].get('trows_dropped') == 0)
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
    # VMO 20261130112706_SELF: 표본은 improve_discover.py 와 같은 것 + 탐지기 번호 D8
    chk('남은 일 판정: 답변 첫 줄·옮김 보고·검사 이름·건수 변화·일감 이름·동작 설명·D8 설명 제외', not any(open_sent(s) for s in DESC3_OFF + ('D8 남은 일과 미확인 문장',)))
    chk('남은 일 판정: 같은 낱말이 있어도 남은 일은 남음', all(open_sent(s) for s in DESC3_ON))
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
        # VMO 20261130224534_SELF: 확장자 없는 이름, 보충 이력, 다른 세션이 done 한 안. 시각은 이력 KST, 편집 UTC
        pj = lambda pid, hist, tg=('tools/VibeManager/quick.json',): json.dump({'targets': list(tg), 'history': [{'at': a, 'by': b, 'what': w} for a, b, w in hist]}, open(os.path.join(pdir, pid + '.json'), 'w', encoding='utf-8'))
        pj('20990101000008_SELF', [('2099-01-01T09:30:00+09:00', 'S-T', '세션이 맡음(VMO 자동 반영 8시간 보류)'), ('2099-01-01T10:00:00+09:00', 'S-T', '반영 완료(세션 직접 보완) · t_facts_b PASS 8, run_all PASS, facts-c 펼침.'),
                                   ('2099-01-01T10:30:00+09:00', 'S-X', '보충: facts_z 다른 세션이 적음'), ('2099-01-01T11:00:00+09:00', 'S-T', '보충: t_facts_b 시험 추가')])
        tf, vt = 'tools/Harness/verify/t_facts_b.py', lambda r, t, p: edit_counts(dict(r, edlog=[[t, p]]), '2000-01-01T00:00:00', pdir, ta)[p][2] == 1
        r8 = dict(new_rec('n8'), dones=[['2099-01-01T01:00:00', '20990101000008_SELF']])
        chk('확장자 없는 이름 ① done 이력의 새 시험 파일, 코드 파일 = vmo_edits', vt(r8, '2099-01-01T00:40:00', tf) and vt(r8, '2099-01-01T00:40:00', 'tools/VibeManager/facts-c.js'))
        chk('확장자 없는 이름 ② 맡기 전, 이름 다름, 코드 아님, 실행 명령 이름은 사람 편집', not any(vt(r8, t, p) for t, p in (('2099-01-01T00:20:00', tf), ('2099-01-01T00:40:00', 'tools/x/t_facts_b2.py'), ('2099-01-01T00:40:00', 'tools/x/t_facts_b.csv'), ('2099-01-01T00:40:00', 'tools/VibeManager/test/run_all.js'))))
        chk('보충 이력: 맡은 세션 보충 시각까지 = vmo_edits, 보충 뒤, 보충에 없는 파일, 다른 세션 보충은 사람 편집', vt(r8, '2099-01-01T01:40:00', tf) and not any(vt(r8, t, p) for t, p in (('2099-01-01T02:10:00', tf), ('2099-01-01T01:20:00', 'tools/x/facts_z.py'), ('2099-01-01T01:40:00', 'tools/VibeManager/facts-c.js'))))
        pj('20990101000009_SELF', [('2099-01-01T11:00:00+09:00', 'S-U', '반영 완료(세션 직접 보완) · 확인')], [fb])
        r9 = new_rec('n9')
        feed(r9, res('WARN x\nOK claim 20990101000009_SELF', '2099-01-01T00:30:00.000Z'))
        feed(r9, res('ok\nOK release 20990101000009_SELF', '2099-01-01T01:30:00.000Z'))
        chk('맡음 수집: OK claim, OK release 줄 머리만, 같은 결과 1건', r9['claims'] == [['2099-01-01T00:30:00', '20990101000009_SELF', 'claim'], ['2099-01-01T01:30:00', '20990101000009_SELF', 'release']] and r9['dones'] == [])
        chk('다른 세션 done: 맡은 동안의 대상 편집 = vmo_edits', vt(r9, '2099-01-01T00:40:00', fb))
        chk('다른 세션 done: 맡기 전, 해제 뒤, 대상 밖, 맡지 않은 세션은 사람 편집', not any(vt(r, t, p) for r, t, p in ((r9, '2099-01-01T00:20:00', fb), (r9, '2099-01-01T01:40:00', fb), (r9, '2099-01-01T00:40:00', 'tools/x/y.py'), (new_rec('na'), '2099-01-01T00:40:00', fb))))
        pj('20990101000009_SELF', [], [fb]); _TG.clear(); _PT.clear()
        chk('다른 세션 done: done 이력이 없는 안은 사람 편집', not vt(r9, '2099-01-01T00:40:00', fb))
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
        # VMO 20261130183519_SELF_2: 명령, 저장소 밖 패치 스크립트의 쓰기 = 호출마다 파일당 1회
        global RUNS_LOG, _WB
        V, OUTP = ROOT.replace('\\', '/') + '/tools/VibeManager/', 'C:/Users/LG/AppData/Local/Temp/x/'
        use = lambda nm, inp, at='2099-01-01T00:00:01', cwd=ROOT, **k: js(dict({'type': 'assistant', 'timestamp': at + '.000Z', 'cwd': cwd, 'message': {'content': [{'type': 'tool_use', 'name': nm, 'input': inp}]}}, **k))

        def got(nm, inp, cwd=ROOT):
            r = new_rec('c')
            feed(r, use(nm, inp, cwd=cwd, entrypoint='claude-vscode'))
            return [e[1].split('tools/VibeManager/')[-1] for e in r['edlog'] if e[2:] == ['cmd']], len(r['unres'])
        wr = lambda t, n='p.py', **k: got('Write', {'file_path': OUTP + n, 'content': t}, **k)
        sh = lambda t, **k: got('Bash', {'command': t}, **k)
        chk('명령 편집 ① F 대입 스크립트(백업 복사, 두 번 쓰기) = jobs.js 1회', wr(f"import shutil\nF = '{V}jobs.js'\nshutil.copy2(F, F + '.bak_x')\ns = open(F, newline='').read()\nopen(F, 'w', newline='').write(s)\nopen(F, 'w').write(s)\n") == (['jobs.js'], 0))
        chk("명령 편집 ② B + 'orchestra.js' 스크립트, 임시 파일에 쓰고 이름 바꾸기 = 1회", wr(f"B = '{V}'\nF = B + 'orchestra.js'\nopen(F, 'wb').write(b'')\n") == (['orchestra.js'], 0) and wr(f"import os\nf = '{V}' + 'orchestra.js'\nopen(f + '.tmp', 'wb').write(b'')\nos.replace(f + '.tmp', f)\n") == (['orchestra.js'], 0))
        chk('명령 편집 ③ cd 뒤 heredoc 스크립트의 함수 인자 쓰기, 줄의 cwd = 1회', sh('cd tools/VibeManager\ncat > "$TEMP/fin.py" <<\'E\'\ndef st(f, s): open(f, \'w\').write(s)\nf = \'test/t_uidesign_job.js\'; st(f, "x > y")\nE\npython "$TEMP/fin.py"; node test/t_jobs_focus.js') == (['test/t_uidesign_job.js'], 0)
            and sh("python - <<'E'\nopen('jobs.js', 'a').write('')\nE", cwd=V) == (['jobs.js'], 0))
        chk('명령 편집 ④ load, rep 로 모아 반복문에서 쓰기', wr(f"B = '{V}'\nW = {{}}\ndef load(f):\n    W[f] = open(B + f).read()\ndef rep(f, a, b):\n    W[f] = W[f].replace(a, b)\nload('jobs.js')\nload('history.js')\nrep('jobs.js', 'a', 'b')\nfor f, s in W.items():\n    open(B + f, 'w').write(s)\n") == (['history.js', 'jobs.js'], 0))
        chk('명령 편집 ⑤ 읽기만 하는 명령, 글 속 파일 이름 = 0회', [sh(t) for t in ("grep -n 'open(' tools/VibeManager/jobs.js; cat tools/VibeManager/jobs.js > /dev/null 2>&1", "echo 'cp a tools/VibeManager/jobs.js > tools/VibeManager/history.js'",
            "cat > /tmp/n.md <<'E'\nsed -i s/a/b/ tools/VibeManager/jobs.js\n> tools/VibeManager/jobs.js\nE", "python - <<'E'\ns = open('tools/VibeManager/jobs.js').read()\nt = \"open('tools/VibeManager/jobs.js','w')\"\nE")] == [([], 0)] * 4)
        chk('명령 편집 ⑥ .bak_ 복사, 설치 폴더, 임시 폴더, 저장소에 없는 파일 = 0회', [sh(t) for t in ('cp -p tools/VibeManager/jobs.js tools/VibeManager/jobs.js.bak_20990101_x', 'E=~/.vscode/extensions/x; cp tools/VibeManager/jobs.js $E/', 'cp tools/VibeManager/jobs.js "$TEMP/jobs.js"', 'echo x > tools/VibeManager/none_zz.js')] == [([], 0)] * 4)
        chk('명령 편집 ⑦ 풀지 못한 변수 = 편집 0, 풀지 못한 쓰기 1', sh('echo x > "$OUT1"; cp a "$OUT2"') == ([], 1) and wr("import sys\nopen(sys.argv[1], 'w').write('')\n") == ([], 1))
        chk('명령 편집 ⑧ sed -i, cp 폴더, >>, 변수 대입, for 목록', sh("cd tools/VibeManager && sed -i 's/a > b/c/' jobs.js history.js; echo x >> CHANGELOG.md; B=test; cp /tmp/t_jobs_focus.js $B/; for f in quick steps; do cp /tmp/x $f.json; done") == (['CHANGELOG.md', 'history.js', 'jobs.js', 'quick.json', 'steps.json', 'test/t_jobs_focus.js'], 0))
        chk('명령 편집 ⑨ node writeFileSync, 파워셸 Copy-Item, 저장소 안 Write 는 도구 편집', wr(f"const fs=require('fs'),p='{V}jobs.js';const r=/['\"]/;fs.writeFileSync(p, 'x')", 'p.js') == (['jobs.js'], 0) and got('PowerShell', {'command': '$d = "tools\\VibeManager\\jobs.js"; Copy-Item C:\\x\\jobs.js $d'}) == (['jobs.js'], 0) and got('Write', {'file_path': V + 'jobs.js', 'content': 'x'}) == ([], 0))
        rc = new_rec('cd')
        jb = V + 'jobs.js'
        for k in range(9):
            feed(rc, use('Bash', {'command': f"sed -i 's/a/b/' {jb}"}, f'2099-01-01T00:00:0{k}', entrypoint='claude-desktop'))
        rc['end'] = '2099-01-01T03:00:00'
        bc = build([rc], 7, 8, ta, pdir)
        chk('명령 편집 ⑩ 영역 edits(합), cmd_edits, unresolved_cmds', [(c['key'], c['count'], c['cmd_edits']) for c in bc['clusters']] == [('G|VM', 9, 9)] and bc['unresolved_cmds'] == 0 and bc['areas'][0]['last_edit'] == '2099-01-01 09:00:08')
        feed(rc, use('Bash', {'command': 'node tools/VibeManager/claim_proposal.js done 20990101000001_SELF "확인"'}, '2099-01-01T01:00:00'))
        bc = build([rc], 7, 8, ta, pdir)
        chk('명령 편집 ⑪ done 한 개선안 대상이 아니면 사람 편집(jobs.js 9)', [(g['edits'], g['vmo_edits']) for g in bc['areas']] == [(9, 0)])
        rc['edlog'] = [[e[0], 'tools/VibeManager/orch-watch.js', 'cmd'] for e in rc['edlog']]
        bc = build([rc], 7, 8, ta, pdir)
        chk('명령 편집 ⑫ done 한 개선안 대상의 명령 편집 = vmo_edits 9, cmd_edits 0', [(g['edits'], g['cmd_edits'], g['vmo_edits']) for g in bc['areas']] == [(0, 0, 9)])
        rs_ = dict(new_rec('s'), entry='sdk-cli')
        feed(rs_, use('Bash', {'command': f"sed -i 's/a/b/' {jb}"}))
        chk('명령 편집 ⑬ 자동 호출(sdk-cli) 명령은 풀지 않음', rs_['edlog'] == [] and rs_['unres'] == [])
        # VMO 20261203080605_SELF: os.path.join(R, *f.split('/')) 키로 모아 items() 로 쓰기. 풀지 못한 키는 모르는 키 1개로 남아 풀지 못한 쓰기 1
        pk = "import os, sys\nE = {{'jobs.js': 1, 'test/t_jobs_focus.js': 2}}\nout = {{}}\nfor f, L in E.items():\n    p = os.path.join(R, *f.split('/')); out[p] = 'x'\nfor p, s in sorted(out.items()):\n    open(p, 'w').write(s)\n"
        chk('명령 편집 ⑭ join(R, *f.split) 키 사전 쓰기: R 글자 = 2파일, R=sys.argv[1] = 편집 0, 풀지 못한 쓰기 1, 키 모르는 사전 리터럴도 1',
            wr(f"R = r'{V[:-1]}'\n" + pk.format()) == (['jobs.js', 'test/t_jobs_focus.js'], 0) and wr("import sys\nR = sys.argv[1]\n" + pk.format()) == ([], 1)
            and wr("import sys\nd = {sys.argv[1]: 'x', 'k': 'y'}\nfor p in sorted(d):\n    open(p, 'w').write(d.get('k'))\nprint(d['k'], {**d})\n") == ([], 1))
        # VMO 20261201130154_SELF: 쓰기 6종도 같은 경로 풀이로 셈. 6종마다 1항목(풀린 경로 = 1회, 읽기만 = 0회, 풀지 못한 경로 = 풀지 못한 쓰기 1)
        ps_ = lambda t: got('PowerShell', {'command': t})
        chk('명령 편집 ⑮ Path.write_text: 변수 경로 = 1회, read_text = 0회, 모르는 경로 = 풀지 못한 쓰기 1',
            wr(f"from pathlib import Path\np = Path('{V}jobs.js')\ns = p.read_text(encoding='utf-8')\np.write_text(s.replace('a', 'b'), encoding='utf-8')\n") == (['jobs.js'], 0)
            and sh(f"cd tools/VibeManager && python -c \"from pathlib import Path; print(Path('jobs.js').read_text())\"") == ([], 0)
            and wr("import sys\nfrom pathlib import Path\nPath(sys.argv[1]).write_text('x')\n") == ([], 1))
        chk('명령 편집 ⑯ write_bytes: Path / 이음 경로 = 1회, .bak 경로 = 0회',
            wr(f"from pathlib import Path\nB = Path('{V}')\n(B / 'history.js').write_bytes(b'')\nPath('{V}jobs.js.bak_x').write_bytes(b'')\n") == (['history.js'], 0))
        chk('명령 편집 ⑰ node appendFileSync: 대입 경로 = 1회, writeFileSync 와 함께 = 2파일',
            wr(f"const fs=require('fs');const p='{V}CHANGELOG.md';fs.appendFileSync(p, 'x\\n')", 'a.js') == (['CHANGELOG.md'], 0)
            and sh(f"node -e \"const fs=require('fs');fs.appendFileSync('{V}jobs.js','x');fs.writeFileSync('{V}history.js','y')\"") == (['history.js', 'jobs.js'], 0))
        chk('명령 편집 ⑱ Set-Content: -Path, 위치 인자, -Value 앞, 변수 = 1회씩 · Get-Content 만 = 0회 · 모르는 변수 = 풀지 못한 쓰기 1',
            [ps_(t) for t in ('Set-Content -Path tools\\VibeManager\\jobs.js -Value $s -Encoding UTF8 -NoNewline', 'Set-Content tools/VibeManager/jobs.js "x"',
                               "Set-Content -Value 'x' -Encoding utf8 tools\\VibeManager\\jobs.js", '$f = "tools\\VibeManager\\jobs.js"; (Get-Content $f) -replace "a","b" | Set-Content $f',
                               'Get-Content tools\\VibeManager\\jobs.js', 'Set-Content $env:OUTX "x"')] == [(['jobs.js'], 0)] * 4 + [([], 0), ([], 1)])
        chk('명령 편집 ⑲ Out-File: -FilePath, 위치 인자, -Append 스위치 = 1회씩 · 임시 폴더 = 0회',
            [ps_(t) for t in ('"x" | Out-File -FilePath tools\\VibeManager\\history.js -Encoding utf8', '"x" | Out-File -Append tools\\VibeManager\\history.js',
                               '"x" | Out-File "$env:TEMP\\h.txt"')] == [(['history.js'], 0)] * 2 + [([], 0)])
        chk('명령 편집 ⑳ [IO.File]::WriteAllText: 글자 경로, 변수 경로 = 1회 · 괄호 겹친 인자 = 풀지 못한 쓰기 1 · ReadAllText = 0회',
            [ps_(t) for t in ("[System.IO.File]::WriteAllText('tools\\VibeManager\\jobs.js', $s, [Text.Encoding]::UTF8)", '$p = "tools/VibeManager/jobs.js"; $t = [IO.File]::ReadAllText($p); [IO.File]::WriteAllText($p, $t)',
                               "[IO.File]::WriteAllText((Join-Path $pwd 'x.js'), 'y')", "$t = [IO.File]::ReadAllText('tools\\VibeManager\\jobs.js')")] == [(['jobs.js'], 0)] * 2 + [([], 1), ([], 0)])
        chk('명령 편집 ㉑ 파워셸 > $null, Out-File $null, Set-Content $null = 0회, 풀지 못한 쓰기 0 · 모르는 변수 $out = 풀지 못한 쓰기 1(VMO 20261203170731_SELF)',
            [ps_(t) for t in ('python x.py > $null', 'python x.py > $NULL 2>&1', 'Get-Content a | Out-File $null', 'Set-Content $null x', 'Set-Content -Path $null -Value x',
                               'python x.py > $out')] == [([], 0)] * 5 + [([], 1)])
        # VMO 20261203080606_SELF: 사전, exec, 스레드로 넘긴 함수 안 쓰기 · 단계 상한에서 끊긴 쓰기 · 글자 안 open 은 0회
        chk('명령 편집 ㉒ 부르지 않은 함수: 사전으로 부름 = 1회, exec 로 부름 = 1회, 인자 경로 = 풀지 못한 쓰기 1, 읽기만 = 0회 · 단계 상한 뒤 쓰기 = 풀지 못한 쓰기 1 · 글자 안 open = 0회',
            wr(f"import sys, os\nB = '{V}'\ndef g1():\n    open(os.path.join(B, 'jobs.js'), 'w').write('x')\nfn = {{'1': g1}}\nfn[sys.argv[1]]()\n") == (['jobs.js'], 0)
            and sh(f"python - <<'E'\np = '{V}history.js'\ndef sub(f):\n    b = open(p).read()\n    open(p, 'w').write(b)\nexec(src, {{'sub': sub}})\nE") == (['history.js'], 0)
            and wr("def write_csv(path):\n    with open(path, 'w') as f:\n        f.write('a')\n") == ([], 1)
            and wr(f"def rd():\n    return open('{V}jobs.js').read()\n") == ([], 0)
            and wr("L = [" + "'1', " * 200 + f"]\nfor i in L:\n    for j in L:\n        x = i\nopen('{V}jobs.js', 'w').write('x')\n") == ([], 1)
            and wr("wr = \"    open('o.txt', 'w').write('x')\\n\"\nprint(wr)\n") == ([], 0))
        # 워크벤치 사람 입력(runs.log)과 짝이 맞는 sdk-cli 세션
        _kw = (RUNS_LOG, _WB)
        RUNS_LOG, _WB = os.path.join(pdir, 'runs.log'), None
        try:
            open(RUNS_LOG, 'w', encoding='utf-8').write('2099-01-01T09:00:00+09:00\tworkbench\tstart\t\tprompt: 현황판이 나온 이유를 고쳐주세요\n2099-01-01T09:20:00+09:00\tworkbench\tend\t0\t\n2099-01-01T09:30:00+09:00\tworkbench\tstart\t\tprompt:inject: 끼워 넣은 사람 글입니다\n')
            um = lambda t, at: js({'type': 'user', 'entrypoint': 'sdk-cli', 'timestamp': at + '.000Z', 'message': {'content': [{'type': 'text', 'text': t}]}})
            ed9 = lambda at: use('Edit', {'file_path': V + 'jobs.js', 'new_string': 'x'}, at)
            pre, hum = '[작업 모드 = DB MODE]\n', '현황판이 나온 이유를 고쳐주세요 [검증 쿼리 자동 회신 결과 1건]'

            def wbs(*lines):
                r = new_rec('w')
                for x in lines:
                    feed(r, x)
                r['end'] = '2099-01-01T03:00:00'
                return r, build([r], 7, 8, ta, pdir)
            w1, b1 = wbs(um('체인 단계 지시', '2098-12-31T23:50:00'), ed9('2098-12-31T23:51:00'), um(pre + hum, '2099-01-01T00:00:05'), ed9('2099-01-01T00:01:00'), use('Bash', {'command': f"sed -i 's/a/b/' {jb}"}, '2099-01-01T00:02:00'))
            chk('워크벤치 ① 짝 있는 sdk-cli = 포함, 첫 사람 입력 앞 편집 빠짐, 요청 = 사람 글만', w1['entry'] == 'workbench' and b1['sessions_human'] == 1 and [(g['edits'], g['cmd_edits']) for g in b1['areas']] == [(2, 1)] and [a['text'] for a in w1['asks']] == ['현황판이 나온 이유를 고쳐주세요'])
            chk('워크벤치 ② 짝 없는 sdk-cli, 짝 시한 600초 밖 = 제외', [wbs(um(t, at), ed9(at))[1]['sessions_human'] for t, at in (('다른 글입니다 확인', '2099-01-01T00:00:05'), (pre + hum, '2099-01-01T00:11:00'), (pre + hum, '2098-12-31T23:59:00'))] == [0, 0, 0])
            chk('워크벤치 ③ VMO 지시문 세션 = 제외', wbs(um('.claude/agents/' + VMO_HEAD + '.\n' + hum, '2099-01-01T00:00:05'), ed9('2099-01-01T00:01:00'))[1]['sessions_human'] == 0)
            w4, b4 = wbs(um(hum, '2099-01-01T00:00:05'), um('체인 다음 단계 지시', '2099-01-01T00:05:00'), ed9('2099-01-01T00:06:00'),
                         js({'type': 'attachment', 'timestamp': '2099-01-01T00:30:03.000Z', 'attachment': {'type': 'queued_command', 'prompt': [{'type': 'text', 'text': '끼워 넣은 사람 글입니다'}]}}), ed9('2099-01-01T00:31:00'))
            chk('워크벤치 ④ 짝 없는 글 뒤 편집 빠짐, 끼워 넣은 글 뒤 편집은 셈', [g['edits'] for g in b4['areas']] == [1] and len(w4['asks']) == 2)
        finally:
            RUNS_LOG, _WB = _kw
    finally:
        import shutil
        shutil.rmtree(pdir, ignore_errors=True); _TG.clear(); _PT.clear()
    # VMO 20261130112712_SELF: 세션 1개 추림(요청 2, 답변 2, 하위 에이전트 1, 비밀값 1)
    ddir = tempfile.mkdtemp(prefix='sws_digest_')
    try:
        usr = lambda t, at, **k: js(dict({'type': 'user', 'timestamp': at, 'message': {'role': 'user', 'content': t}}, **k))
        ast = lambda t, at, **k: js(dict({'type': 'assistant', 'timestamp': at, 'message': {'content': [{'type': 'text', 'text': t}]}}, **k))
        rows = [usr('<system-reminder>알림</system-reminder>첫 요청 password=abc123 확인', '2026-11-30T00:00:00.000Z', entrypoint='claude-desktop'), ast('중간 글', '2026-11-30T00:01:00.000Z'),
                usr([{'type': 'tool_result', 'tool_use_id': 'x', 'content': '도구 결과'}], '2026-11-30T00:01:30.000Z'), usr('하위 요청', '2026-11-30T00:01:40.000Z', isSidechain=True),
                ast('하위 답변', '2026-11-30T00:01:50.000Z', isSidechain=True), ast('첫 답변 ' + '가' * 900, '2026-11-30T00:02:00.000Z', uuid='u1'), ast('옮겨 적은 줄', '2026-11-30T00:02:00.000Z', uuid='u1'),
                usr('요약 글', '2026-11-30T00:02:10.000Z', isCompactSummary=True), js({'type': 'attachment', 'timestamp': '2026-11-30T00:02:20.000Z', 'attachment': {'type': 'queued_command', 'prompt': '둘째 요청'}}),
                usr('둘째 요청', '2026-11-30T00:02:21.000Z'), ast('둘째 답변', '2026-11-30T00:18:00.000Z')]
        sf, so = os.path.join(ddir, 'abcd1234.jsonl'), os.path.join(ddir, 'o', 'abcd1234.md')
        open(sf, 'w', encoding='utf-8', newline='\n').write('\n'.join(rows) + '\n')
        stat = lambda: [os.stat(p).st_mtime_ns if os.path.exists(p) else 0 for p in (STATE, OUT_DEF)]
        s0 = stat()
        dd = digest_file(sf, so); tx = open(so, encoding='utf-8').read()
        chk('세션 추림: 요청 2, 답변 2(중간 글, 옮겨 적은 줄, 압축 요약, 두 번 적힌 대기열 글 빠짐)', [g['ask'][:2] for g in dd['turns']] == ['첫 ', '둘째'] and [len(g['ans']) for g in dd['turns']] == [1, 1] and '첫 답변' in tx and '둘째 답변' in tx and not any(x in tx for x in ('중간 글', '옮겨 적은', '요약 글', '도구 결과', '알림')))
        chk('세션 추림: 하위 에이전트 글 빠짐', '하위' not in tx)
        chk('세션 추림: 비밀값 가림', 'abc123' not in tx and 'password=***' in tx)
        chk('세션 추림: 시각, 원문 줄, 한 줄 길이', f'마지막 답변 {loc("2026-11-30T00:18:00")} (원문 줄 11)' in tx and max(map(len, tx.splitlines())) <= DG_WRAP + 2)
        chk('세션 추림: 상태 파일과 기본 결과 파일을 쓰지 않음', stat() == s0)
        mk = lambda: {'turns': [], 'brk': False, 'seen': set(), 'title': '', 'entry': ''}
        d2 = mk()
        for i, s in enumerate([usr('<pasted_content id="1">붙인 요청</pasted_content id="1">', ''), ast('보고 1', ''), usr('<task-notification>끝</task-notification>', ''), ast('보고 2', ''), usr('[Request interrupted by user]', '2026-11-30T00:00:00Z'),
                               usr('<command-message>x</command-message><command-name>/loop</command-name><command-args>5m 확인</command-args>', ''), ast('보고 3', ''), ast('API Error', '', isApiErrorMessage=True), ast('보고 4', '')], 1):
            dg_feed(d2, s.encode('utf-8'), i)
        chk('세션 추림: 붙여넣은 요청, 명령 요청, 알림 앞뒤 답변, 사용자 멈춤, 오류 앞뒤 답변', [g['ask'] for g in d2['turns']] == ['<붙여넣은 내용>\n붙인 요청', '/loop 5m 확인'] and [[x[2] for x in g['ans']] for g in d2['turns']] == [['보고 1', '보고 2'], ['보고 3', 'API Error', '보고 4']] and d2['turns'][0].get('stop'))
        sv = ('"password": "zq9Xw1"', 'pwd=zq9Xw1', '비밀번호는 zq9Xw1', 'Authorization: Bearer zq9Xw1zq9Xw1', 'sqlplus system/zq9Xw1@10.0.0.1:1521/X', 'https://u:zq9Xw1@h/x', 'IDENTIFIED BY zq9Xw1')
        chk('세션 추림: 비밀값 꼴 7가지 가림, 파일 경로는 그대로', [s for s in sv if 'zq9Xw1' in dg_redact(s)] == [] and dg_redact('tools/VibeManager/orch-batch.js:73 비밀번호 칸') == 'tools/VibeManager/orch-batch.js:73 비밀번호 칸')
        chk('세션 추림: --out 없음, md 아님 = 2, 없는 세션 = 3', [digest('abcd', None), digest('abcd', so[:-3] + '.json'), digest('zzzz-none', so), digest('../x', so)] == [2, 2, 3, 3])
    finally:
        shutil.rmtree(ddir, ignore_errors=True)
    _DEFMAP, _DEFFIX = _keep
    # 실제 결함 기록 표 읽기: '고친 곳' 칸이 있는 표(T450~)는 고친 곳 맵에 들어가고, 머리줄 칸 수와 다른 행(T611 4칸)은 셋째 칸부터
    _DEFMAP = _DEFFIX = None; _load_defects()
    if os.path.exists(os.path.join(ROOT, 'Doc', 'verify', '_checker_defects.md')):
        chk('실제 결함 기록: T672 고친 곳에 facts_lockrules.py · T611 에 nscm.ts', 'facts_lockrules.py' in _DEFFIX.get('T672', '') and 'nscm.ts' in _DEFFIX.get('T611', ''))
    chk('영역 목록 ANALYSIS = human(VMO 20261127204147_SELF)', area_of(areas, 'tools/Analysis/x/y.py')['status'] == 'human')
    # VMO 20261205192401_SELF: 영역 행 kinds 열이 맥락 kind 와 맞지 않으면 뺌(빈칸 = 모든 종류)
    gf = load_areas('greenfield')
    asis_gf = [a['area'] for a in gf if 'conversion' in (a.get('kinds') or '').lower()]
    chk('kinds: greenfield 맥락 AS-IS 영역 0 · 빈칸 행과 greenfield 행은 남음',
        asis_gf == [] and area_of(gf, 'tools/Harness/verify/facts_lockrules.py')['area'] != 'LOCKFACTS'
        and area_of(gf, 'tools/Harness/verify/judge.py')['area'] == 'CHECKER'
        and not any((a.get('kinds') or '').strip() == 'greenfield' for a in areas)
        and kinds_ok({'kinds': 'conversion|greenfield'}, 'greenfield') and kinds_ok({'kinds': ''}, 'generative')
        and not kinds_ok({'kinds': 'generative'}, 'conversion'))
    print(f'kinds 매칭: greenfield 맥락 AS-IS 영역 {len(asis_gf)}개 · conversion 맥락 영역 {len(areas)}개 · greenfield 맥락 영역 {len(gf)}개')
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


def main():
    a = sys.argv
    # 2026-11-29: 모르는 옵션(--help 등)이면 사용법만 찍고 끝냄(스캔이 돌아 기본 결과 파일을 덮어쓰지 않게)
    bad = [x for x in a[1:] if x.startswith('-') and x not in ('--selftest', '--out', '--days', '--min-edits', '--if-changed', '--digest')]
    if bad:
        print(__doc__); return 0 if set(bad) <= {'-h', '--help'} else 2
    if '--selftest' in a:
        return selftest()
    if '--digest' in a:
        v = lambda k: a[a.index(k) + 1] if k in a and a.index(k) + 1 < len(a) else ''
        return digest(v('--digest'), v('--out'))
    out =a[a.index('--out') + 1] if '--out' in a else OUT_DEF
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
    write_json(out, r, indent=1)
    print(f"[session_work] 세션 {r['sessions_read']}개 중 사람 세션 {r['sessions_human']}개(최근 {days:g}일) · 영역 {len(r['areas'])}개 · 이어받을 작업(W) {r['totals'].get('W', 0)}개 · 놓친 것 점검(G) {r['totals'].get('G', 0)}개 → {os.path.relpath(out, ROOT)}")
    for g in r['areas'][:15]:
        print(f"   {g['status']:9} {g['area']:24} 세션 {len(g['sessions'])} · 편집 {g['edits']}(명령 {g['cmd_edits']})" + (' · 반복' if g['repeat'] else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main())
