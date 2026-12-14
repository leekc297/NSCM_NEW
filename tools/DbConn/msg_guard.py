# -*- coding: utf-8 -*-
r"""
msg_guard — 문구(MSG) 생성 사용자 확인 (2026-12-09 사용자 지시 'BATCH JOB, VM 에서 MSG 를 생성하는 케이스가 있으면 생성하지 않도록. 생성 시 사용자 확인 후 데이터 생성')
  tools/VibeManager/msg-guard.js 와 같은 규칙, 같은 원장(.vibe/orch/msg_requests.json)의 파이썬 판. run_sql.py --commit 이 부름
  check(path, data, argv, cwd) → (통과 여부, 안내 문장). 문구 마스터 INSERT, MERGE 가 있는 파일은 승인(24시간 안, 같은 내용 지문)일 때만 통과
"""
import os, re, json, time, hashlib, datetime

TBL = 'SCM_ADM' + '_MSG_M'
RE_INTO = re.compile(r'\bINTO\s+(?:"?\w+"?\.)?"?' + TBL + r'"?(?![A-Za-z0-9_])', re.I)
RE_VERB = re.compile(r'\b(?:INSERT|MERGE)\b', re.I)
RE_ID = re.compile(r"'((?:MSG|LBL|MNU|BTN|TTL|&V_)[A-Za-z0-9_]{2,40})'")
KEEP_MS = 24 * 3600 * 1000


def detect(text):
    if not RE_VERB.search(text or ''): return None
    n = len(RE_INTO.findall(text))
    if not n: return None
    ids = []
    for m in RE_ID.finditer(text):
        if m.group(1) not in ids: ids.append(m.group(1))
    return {'n': n, 'ids': ids[:60]}


def _now_local():
    return (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).strftime('%Y-%m-%d %H:%M:%S')


def _file(orch_dir): return os.path.join(orch_dir, 'msg_requests.json')


def _load(orch_dir):
    try:
        with open(_file(orch_dir), encoding='utf-8-sig') as f: a = json.load(f)
        return a if isinstance(a, list) else []
    except Exception:
        return []


def _save(orch_dir, a):
    os.makedirs(orch_dir, exist_ok=True)
    f = _file(orch_dir); t = f'{f}.{os.getpid()}.tmp'
    with open(t, 'w', encoding='utf-8') as w: json.dump(a[-300:], w, ensure_ascii=False, indent=2)
    os.replace(t, f)


def _auto():
    return os.environ.get('VIBE_ORCH') == '1' or os.environ.get('VIBE_HARNESS') == '1'


def check(path, data, argv, cwd, root):
    """data = 파일 바이트. 반환 (ok, 문장)"""
    d = detect(data.decode('utf-8-sig', errors='replace'))
    if not d: return True, ''
    orch_dir = os.path.join(root, '.vibe', 'orch'); h = hashlib.sha256(data).hexdigest(); now = int(time.time() * 1000)
    a = _load(orch_dir); recs = [r for r in a if r.get('sha') == h]
    if any((r.get('status') == 'approved' and int(r.get('untilMs') or 0) > now) or r.get('status') == 'running' for r in recs):
        return True, f'문구 생성 문장 {d["n"]}건 사용자 확인됨(같은 내용 지문)'
    last = recs[-1] if recs else None
    if last and last.get('status') == 'done':
        return False, f'같은 내용을 {last.get("decidedAt")} 에 사용자 확인 뒤 이미 실행함({last.get("id")}). 다시 넣지 않음'
    if last and last.get('status') == 'denied':
        return False, f'사용자가 거부함({last.get("id")}). 만들지 않음'
    rel = os.path.relpath(path, root).replace('\\', '/') if os.path.abspath(path).lower().startswith(os.path.abspath(root).lower()) else path.replace('\\', '/')
    old = next((r for r in a if r.get('sha') == h and r.get('status') == 'pending'), None)
    if old:
        old['hits'] = int(old.get('hits') or 1) + 1; old['lastAt'] = _now_local(); _save(orch_dir, a); rid = old['id']
    else:
        rid = 'MSG' + _now_local().replace('-', '').replace(':', '').replace(' ', '') + '_' + h[:6]
        a.append({'id': rid, 'at': _now_local(), 'status': 'pending', 'sha': h, 'kind': 'run_sql', 'file': rel, 'n': d['n'], 'ids': d['ids'],
                  'by': 'VM 자동 세션' if _auto() else 'run_sql.py', 'auto': _auto(), 'label': os.environ.get('VIBE_LABEL', '')[:200],
                  'cmd': ' '.join(argv)[:2000], 'shell': '', 'cwd': cwd, 'argv': argv, 'rerun': True, 'hits': 1})
        _save(orch_dir, a)
    ids = ', '.join(d['ids'][:12]) + (f' 외 {len(d["ids"]) - 12}개' if len(d['ids']) > 12 else '')
    return False, (f'문구 생성({TBL} INSERT, MERGE) {d["n"]}건은 사용자 확인 뒤에만 커밋합니다(사용자 지시 2026-12-09). 확인 요청 {rid}'
                   + (f' · 문구 ID {ids}' if ids else '') + '. VM 팝업에서 승인하면 VM 이 이 명령을 1번 다시 실행합니다. 사람이 쓰는 창이면 node tools/VibeManager/msg-guard.js run ' + rid)
