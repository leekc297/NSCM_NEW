# -*- coding: utf-8 -*-
"""한 화면 E2E 나눠 동시 실행 (2026-11-20 D1 · 사용자 지시)
   "E2E 테스트의 경우에도 간섭이 없는 범위에서 동시 수행" · "정합성에 문제가 되는 것이라면 방법으로 고려해서는 안됩니다"

  run_verify.py 가 부른다: e2e_shard.run(mid, env, spec_files, tier_args, out_dir, e2e_dir) → 종료코드 · None(나눠 실행 조건 아님 → 종전 1개 실행)

  간섭 없는 범위의 정의(tools/E2E/lib/writeguard.ts)
    - 쓰기 시험 = 지난 실행에서 서버 상태를 바꾸는 요청(실저장 call-proc · 언어 · 시간대 · 즐겨찾기 · 개인화 등 GET 이 아닌 /api/ 요청 중 읽기 목록 밖)을 보낸 시험
    - 읽기 시험 = 지난 차례 실행에서 그런 요청이 0건인 시험. 처음 보는 시험은 쓰기로 본다(차례 실행)
  순서
    1) 읽기 시험을 작업자 N개(harness.json e2eReadPar · 기본 3)에 나눠 동시에 돈다(E2E_PHASE=read).
       이 단계에서 쓰기 요청이 나오면 서버로 보내지 않고 끊는다 → 그 시험은 위반으로 기록되고 2) 에서 다시 돈다(결과는 행 단위로 덮어씀)
    2) 쓰기 시험 + 1) 의 위반 시험을 작업자 1개로 차례 실행(종전과 같은 조건)
    3) Playwright JSON 보고서를 합쳐 e2e/results.json 하나로. 필수 조건 자동 채움 행 판정은 run_verify 가 이 함수(finalize_req_notes)로 한 번 한다
  결과 파일(e2e_results.json · combo_runtime.json · index_verify.json)은 스펙 쪽 파일 잠금(withFileLock)으로 합친다
  끄기 = harness.json e2eReadPar 1

  2026-11-20 사용자 지시 '읽기 시험은 작업자 10개를 설정하고 부하에 따라 조정 · 작업자 10명의 아이디가 없으면 있는 아이디만큼을 최대치'
                       '서로 연관된 기능은 하나의 아이디로, 연관되지 않은 기능은 각각의 아이디로 병렬' · '몇개의 계정을 각각의 개인화 설정으로 인지하면 문제되지 않음'
    - 작업자 최대 = harness.json e2eReadPar(기본 10). 실제 = min(최대, 쓸 수 있는 계정 수, 묶음 수)
    - 계정 = 작업자 1 은 기본 계정(E2E_ACCOUNT, e2e.config forceAccount, defaultAccount), 나머지는 users.json adminPool.users(기본 계정과 사업부 권한이 같은 ADMIN)에서
      다른 시험 계정(영역 명부, 화면 지정, GUEST)을 빼고, 다른 실행이 잡은 계정(잠금 Doc/e2e/_run.langacct.<USER>.lock, 언어 시험과 같은 잠금)도 뺀다
    - 연관 기능 묶음 = 같은 스펙 파일에서 시험 제목의 첫 규칙 번호(A5, SC1, X-ROW 등)가 같은 시험. 규칙 번호가 없는 시험은 혼자 한 묶음. 한 묶음은 한 실행(한 계정) 안에서만 돈다
    - 부하 조절 = 작업자를 한 번에 하나씩 늘린다. 늘리기 전 CPU 사용률 < verifyLoadCpuMax(80) 이고 여유 메모리 >= verifyLoadMemFreeMinMB(3072MB)일 때만
      (tools/E2E/e2e.config.json, CheckList 입장과 같은 값). 늘린 뒤 e2eReadRampSec(기본 20초) 동안은 더 늘리지 않음. 작업자 0개면 부하와 무관하게 1개 시작
      다른 화면이 입장 대기 중이면 늘리지 않음(표식 _run.admitwait.<ID>.lock, 표식마다 최대 30분, 2026-12-02 20261201204531_INC)
    - 일 단위 = 묶음 여러 개(예상 소요 합 >= 전체 / (작업자 최대 x 2)) → Playwright 실행 1회. 끝난 작업자 자리는 같은 계정으로 다음 일을 받는다(부하 기준을 넘으면 받지 않음)
"""
import csv, hashlib, json, os, re, subprocess, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root, harness_file as _vc_hfile; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')
_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)
csv.field_size_limit(10 ** 8)
TEST_LINE = re.compile(r'^\s+(ok|x|✘|-|✓)\s+(\d+)\s+(.*)$')


def _json(p):
    try:
        return json.load(open(p, encoding='utf-8-sig'))
    except (OSError, ValueError):
        return {}


def _harness_path():
    """harness.json 경로 = vibe_ctx harness_file(). 자기 시험이 ROOT 를 임시 폴더로 바꾸면 그 폴더 기준(개선안 20261202234723_SELF_2)"""
    return _vc_hfile() if ROOT == _ROOT0 else os.path.join(ROOT, 'tools', 'Harness', 'harness.json')


def cfg_par():
    """읽기 작업자 최대(harness.json e2eReadPar, 기본 10, 2026-11-20 사용자 지시 3 → 10)"""
    try:
        v = _json(_harness_path()).get('e2eReadPar')
        return max(1, int(10 if v is None else v))
    except (ValueError, TypeError):
        return 10


def cfg_mem():
    """(작업자 1개 몫 MB, 사용자 몫 예약 MB) — harness.json e2eWorkerMemMB(기본 1721, 2026-12-02 실측), orch.memReserveMB(기본 6144, 결정 MD6)"""
    h = _json(_harness_path())
    try:
        return int(h.get('e2eWorkerMemMB', 1721)), int(((h.get('orch') or {}).get('memReserveMB', 6144)))
    except (ValueError, TypeError, AttributeError):
        return 1721, 6144


def lane_mem_ok(load, need):
    """2026-12-03 개선안 20261202174934_SELF(R346): S5 언어 줄을 업무 데이터 줄과 같이 띄울지.
    load = run_verify.load_now() 값 (CPU %, 여유 메모리 MB). 여유 메모리 >= need 일 때만 같이 띄움. 미측정이면 같이 띄우지 않음.
    반환 = (같이 띄움 여부, 여유 메모리 MB 또는 None)"""
    try:
        _cpu, mem = load
    except (TypeError, ValueError):
        return False, None
    return (mem is not None and mem >= need), mem


def _load_now():
    try:
        if HERE not in sys.path:
            sys.path.insert(0, HERE)
        import run_verify as _rv
        return _rv.load_now()
    except Exception:
        return (None, None)


def cfg_load():
    """(CPU 상한 %, 여유 메모리 하한 MB, 작업자 늘린 뒤 대기 초) — e2e.config.json 의 CheckList 입장 기준과 같은 값"""
    e = _json(os.path.join(ROOT, 'tools', 'E2E', 'e2e.config.json')); h = _json(_harness_path())
    try:
        return float(e.get('verifyLoadCpuMax', 80)), int(e.get('verifyLoadMemFreeMinMB', 3072)), int(h.get('e2eReadRampSec', 20))
    except (ValueError, TypeError):
        return 80.0, 3072, 20


# 계정(2026-11-20)
LOCK_DIR = os.path.join(ROOT, 'Doc', 'e2e')


def _lock_path(u):
    return os.path.join(LOCK_DIR, '_run.langacct.' + re.sub(r'[^A-Za-z0-9._-]', '_', u) + '.lock')   # tools/E2E/lib/langacct.ts LK 와 같은 이름(언어 시험과 서로 비켜 감)


def _pid_alive(pid):
    try:
        pid = int(pid)
    except (TypeError, ValueError):
        return False
    if pid <= 0:
        return False
    if pid == os.getpid():
        return True
    try:
        return f'"{pid}"' in subprocess.run(['tasklist', '/FI', f'PID eq {pid}', '/FO', 'CSV', '/NH'], capture_output=True, text=True, timeout=20).stdout
    except Exception:
        return True   # 확인 못 함 = 살아 있다고 봄(남의 계정을 빼앗지 않음)


def default_account(env):
    cfg = _json(os.path.join(ROOT, 'tools', 'E2E', 'e2e.config.json'))
    return str(env.get('E2E_ACCOUNT') or cfg.get('forceAccount') or cfg.get('defaultAccount') or '').strip()


def reserved_accounts(env):
    """langacct.ts reservedAccounts() 와 같은 기준 — 다른 시험이 로그인하는 계정 + 기본 계정"""
    uj = _json(os.path.join(ROOT, 'tools', 'E2E', 'users.json')); cfg = _json(os.path.join(ROOT, 'tools', 'E2E', 'e2e.config.json')); out = set()
    skip = re.compile(r'^_|note|doc|updated|mode|conds|extracted|appliesTo|roles|groupDisabled', re.I)

    def walk(v):
        if isinstance(v, str):
            if v.strip():
                out.add(v.strip().lower())
        elif isinstance(v, list):
            for x in v:
                walk(x)
        elif isinstance(v, dict):
            for k, x in v.items():
                if not skip.search(k):
                    walk(x)
    for a in (uj.get('areas') or {}).values():
        if isinstance(a, dict):
            walk(a.get('divisions')); walk(a.get('admins'))
    for sc in (uj.get('screens') or {}).values():
        if isinstance(sc, dict):
            walk(sc.get('accounts')); walk(sc.get('extra'))
    walk(uj.get('guestAccount'))
    for k in ('defaultAccount', 'forceAccount'):
        if cfg.get(k):
            out.add(str(cfg[k]).lower())
    if env.get('E2E_ACCOUNT'):
        out.add(env['E2E_ACCOUNT'].lower())
    if (uj.get('adminPool') or {}).get('default'):
        out.add(str(uj['adminPool']['default']).lower())
    return out


def take_accounts(env, n, tag):
    """[기본 계정, 잡은 명부 계정 …] 최대 n 개. 명부 계정은 잠금 파일을 원자적으로 만들어 잡는다(주인 = 이 프로세스)"""
    first = default_account(env); got = [first] if first else []
    if n <= len(got):
        return got[:max(n, 1)]
    pool = [str(u) for u in ((_json(os.path.join(ROOT, 'tools', 'E2E', 'users.json')).get('adminPool') or {}).get('users') or []) if str(u).strip()]
    rs = reserved_accounts(env); os.makedirs(LOCK_DIR, exist_ok=True)
    for u in pool:
        if len(got) >= n:
            break
        if u.lower() in rs:
            continue
        lk = _lock_path(u); me = {'pid': os.getpid(), 'at': int(time.time() * 1000), 'tag': tag, 'user': u, 'orig': ''}
        try:
            fd = os.open(lk, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            with os.fdopen(fd, 'w', encoding='utf-8') as f:
                json.dump(me, f)
            got.append(u); continue
        except FileExistsError:
            pass
        except OSError:
            continue
        old = _json(lk)
        if not old or _pid_alive(old.get('pid')):
            continue                                    # 다른 실행이 쓰는 중(막 만들어 내용이 없는 잠금 포함)
        if old.get('orig') and old.get('restored') is False:
            continue                                    # 언어를 못 되돌린 계정 = 언어 시험이 먼저 되돌려야 함
        try:
            json.dump(me, open(lk, 'w', encoding='utf-8'))
            if (_json(lk) or {}).get('pid') == os.getpid():
                got.append(u)
        except OSError:
            continue
    return got


def release_accounts(users):
    for u in users:
        lk = _lock_path(u)
        if (_json(lk) or {}).get('pid') == os.getpid():
            try:
                os.remove(lk)
            except OSError:
                pass


# 2026-12-02 개선안 20261201204531_INC: 다른 화면이 입장 대기 중이면 작업자를 늘리지 않음(작업자 1개 이상일 때만, 실행 중 작업자는 멈추지 않음)
ADMIT_FRESH_SEC = 90      # run_verify 입장 대기 표식 at 유효 시간과 같은 값
ADMIT_HOLD_MAX_SEC = 1800  # 표식 하나가 증원을 멈추는 최대 시간(정한 값)


def admit_waiters(mid):
    """[(화면, since 등 표식 구분)] 다른 화면의 유효한 입장 대기 표식(at 90초 이내, 주인 생존). 표식은 run_verify 가 만들고 여기서는 읽기만 함"""
    out = []
    try:
        names = sorted(os.listdir(LOCK_DIR))
    except OSError:
        return out
    for f in names:
        m = re.fullmatch(r'_run\.admitwait\.(.+)\.lock', f)
        if not m or m.group(1).upper() == mid.upper():
            continue
        o = _json(os.path.join(LOCK_DIR, f))
        try:
            if time.time() - float(o['at']) > ADMIT_FRESH_SEC:
                continue
        except (KeyError, TypeError, ValueError):
            continue
        if _pid_alive(o.get('pid')):
            out.append((m.group(1).upper(), (o.get('pid'), o.get('since'))))
    return out


def admit_hold(mid, held, now):
    """증원을 멈추게 하는 화면 ID 목록. held = {(화면, 구분): 처음 멈춘 시각}, 처음 멈춘 뒤 30분이 지난 표식은 뺌"""
    return [w[0] for w in admit_waiters(mid) if now - held.setdefault(w, now) < ADMIT_HOLD_MAX_SEC]


# 연관 기능 묶음(2026-11-20)
RULE_IN_TITLE = re.compile(r'(?<![A-Za-z0-9])([A-N]\d{1,2}|SC\d|X-[A-Z]+)(?![0-9])')


def group_key(t):
    m = RULE_IN_TITLE.search(t[2] or '')
    return ('rule', t[0], m.group(1).upper()) if m else ('test', t[0], t[1])


def groups_of(tests, dur):
    """[(시험 목록, 예상 ms)] 긴 묶음부터 — 같은 스펙 파일 안에서 제목의 첫 규칙 번호가 같으면 한 묶음"""
    g = {}
    for t in tests:
        g.setdefault(group_key(t), []).append(t)
    out = [(v, sum(dur.get(t[2], 60000) for t in v)) for v in g.values()]
    return sorted(out, key=lambda x: -x[1])


def next_job(queue, target):
    """줄 앞(긴 묶음)부터 꺼내 예상 합이 target 이상이 되면 멈춘다(최소 1묶음)"""
    job, ms = [], 0
    while queue and (not job or ms < target):
        v, m = queue.pop(0); job += v; ms += m
    return job, ms


def list_tests(e2e_dir, env, spec_files, tier_args):
    """[(file, full_title, title)] — Playwright --list(JSON)"""
    cmd = ['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', *spec_files, *tier_args, '--list', '--reporter=json']
    e = dict(env); e.pop('PLAYWRIGHT_JSON_OUTPUT_NAME', None)
    r = subprocess.run(cmd, cwd=e2e_dir, env=e, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=600)
    txt = r.stdout; i = txt.find('{')
    if i < 0:
        return []
    try:
        j = json.loads(txt[i:])
    except ValueError:
        return []
    out = []

    def walk(s, path, file_):
        file_ = s.get('file') or file_
        t = s.get('title') or ''
        p = path + ([t] if t and not t.endswith('.ts') else [])
        for sp in s.get('specs', []):
            out.append((os.path.basename(sp.get('file') or file_ or ''), ' '.join(p + [sp.get('title', '')]), sp.get('title', '')))
        for c in s.get('suites', []):
            walk(c, p, file_)
    for s in j.get('suites', []):
        walk(s, [], '')
    return out


def read_api_rx():
    """tools/E2E/lib/writeguard.ts 의 READ_API 정규식(단일 원천) · 못 읽으면 None(기록값 그대로)"""
    try:
        src = open(os.path.join(ROOT, 'tools', 'E2E', 'lib', 'writeguard.ts'), encoding='utf-8').read()
        m = re.search(r'^const READ_API = /(.+)/([a-z]*);', src, re.M)
        return re.compile(m.group(1).replace('\/', '/'), re.I if 'i' in m.group(2) else 0) if m else None
    except (OSError, re.error):
        return None


def _still_write(u, rx):
    """기록 주소 1개가 지금 기준으로도 쓰기인가 — 저장 call-proc 은 기록 때 판정(가짜 응답 여부 포함)을 그대로 따름"""
    if re.search(r'/call-proc(?:-stream)?(?:\?|$)', u, re.I):
        return True
    return not rx.search(u)


# 2026-12-01 VMO 20261130233509_VISION_2: 언어 전환 시나리오만 모은 시험(_verify.spec.ts). 언어 변경 요청(lang-cd)이 나가므로 기록과 관계없이 쓰기(차례 실행)
#   근거: 차례 기록이 write false 라 다음 실행도 읽기로 봐서 읽기 단계에서 끊기고 차례에서 다시 돌았음(11-30 SCP0005 1/4, 3.8분)
WRITE_TITLES = frozenset({'문서 시나리오 언어'})


# 2026-12-02 사용자 승인 S5(Doc/CHECKLIST_SPEED_ROOT_20261202.md): 차례 단계를 두 줄로. 쓰기 요청이 계정 언어·시간대 전환(/user/session/lang-cd, tmz-cd)뿐인 시험은
#   계정별 설정만 바꾼다(언어 시험은 lib/langacct.ts takeLangAccount 로 자기 명부 계정을 잠그고 그 계정 언어만 바꿈). 업무 데이터 저장 시험과 동시에 돌려도 서로 건드리는 행이 없음.
#   업무 데이터 저장(call-proc SAVE류, 업로드 등) 시험은 지금처럼 작업자 1개로 차례 실행(시험마다 고르는 행이 실행 중 정해져 구획을 미리 정할 수 없음, 정합성 우선)
#   실측(12-01~02 마지막 차례 기록): 쓰기 시험 SSP0005 5개 중 2, SCP0028 8개 중 2, SSP0014 5개 중 3, SCP0005 11개 중 1, SSP0046 3개 중 1 이 언어 전환뿐. 끄기 = E2E_SERIAL_LANG_LANE=0
SESSION_ONLY = re.compile(r'/user/session/(lang-cd|tmz-cd)\b', re.I)


def session_only_tests(mid):
    """{(file, title)} — 마지막 차례 기록의 쓰기 주소(지금 읽기 목록으로 다시 판정)가 1개 이상이고 전부 계정 언어·시간대 전환인 시험"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_test_kind.jsonl'); last = {}
    try:
        for ln in open(p, encoding='utf-8'):
            try:
                x = json.loads(ln)
            except ValueError:
                continue
            if x.get('phase') == 'serial':
                last[(x.get('file', ''), x.get('title', ''))] = x
    except OSError:
        return set()
    rx = read_api_rx(); out = set()
    for k, x in last.items():
        if not x.get('write') or x.get('blocked'):
            continue
        ws = [u for u in (x.get('urls') or []) if (not rx) or _still_write(u, rx)]
        if ws and len(x.get('urls') or []) < 8 and all(SESSION_ONLY.search(u) for u in ws):
            out.add(k)
    # 지난 차례 기록 중 한 번이라도 다른 쓰기(주소 8개 이상으로 잘린 기록 포함)가 있었던 시험은 뺌
    try:
        for ln in open(p, encoding='utf-8'):
            try:
                x = json.loads(ln)
            except ValueError:
                continue
            k = (x.get('file', ''), x.get('title', ''))
            if k in out and x.get('phase') == 'session' and x.get('blocked'):
                out.discard(k); continue
            if k in out and x.get('phase') == 'serial' and x.get('write'):
                us = x.get('urls') or []
                if len(us) >= 8 or any(not SESSION_ONLY.search(u) for u in us if (not rx) or _still_write(u, rx)):
                    out.discard(k)
    except OSError:
        pass
    return out


def lane_blocked(mid, lane, since_iso):
    """계정 설정 줄(E2E_PHASE=session)에서 since_iso(UTC) 뒤 쓰기를 끊은 시험(lane 안)"""
    keys = {(t[0], t[2]): t for t in lane}; out = []
    try:
        for ln in open(os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_test_kind.jsonl'), encoding='utf-8'):
            try:
                x = json.loads(ln)
            except ValueError:
                continue
            k = (x.get('file', ''), x.get('title', ''))
            if x.get('phase') == 'session' and x.get('blocked') and (x.get('at') or '') >= since_iso and k in keys and keys[k] not in out:
                out.append(keys[k])
    except OSError:
        pass
    return out


def serial_lanes(todo, sess):
    """(업무 데이터 줄, 계정 설정 줄). 두 줄 모두 시험이 있을 때만 나눔(한쪽뿐이면 종전 한 줄)"""
    b = [t for t in todo if (t[0], t[2]) in sess]; a = [t for t in todo if (t[0], t[2]) not in sess]
    return (a, b) if a and b else (list(todo), [])


def kinds(mid):
    """{(file, title): 'read'|'write'} — 차례 실행 기록의 마지막 값. 동시 실행 단계 위반(blocked)과 WRITE_TITLES 는 쓰기"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_test_kind.jsonl'); out = {}
    rx = read_api_rx()
    try:
        for ln in open(p, encoding='utf-8'):
            try:
                x = json.loads(ln)
            except ValueError:
                continue
            k = (x.get('file', ''), x.get('title', ''))
            if k[1] in WRITE_TITLES:
                out[k] = 'write'
            elif x.get('phase') == 'serial':    # 차례 실행 기록이 기준(마지막 값)
                w = bool(x.get('write'))
                if w and rx and len(x.get('urls') or []) < 8:   # 2026-11-20: 기록한 쓰기 주소를 지금 읽기 목록(writeguard.ts READ_API)으로 다시 판정 — 읽기 목록을 넓히면 다음 실행부터 바로 반영
                    w = any(_still_write(u, rx) for u in (x.get('urls') or []))
                out[k] = 'write' if w else 'read'
            elif x.get('blocked'):              # 동시 실행 단계에서 쓰기 요청을 끊은 시험 = 쓰기(뒤 차례 실행 기록이 다시 정함)
                out[k] = 'write'
    except OSError:
        pass
    return out


# 2026-11-29 사용자 지시(속도 저하 원인 보완): 이 화면 기록이 없는 시험은 차례 실행이 기본이나, 아래 둘이면 동시 실행(쓰기 차단 보호 아래)에 먼저 넣는다.
#   (가) 같은 파일·제목이 다른 화면 2개 이상에 기록 있고 전부 읽기(11-29 06:5x 실측: 다른 화면 2개 이상 전부 읽기 402건 중 395건이 실제 읽기)
#   (나) 'N/M' 으로 나눈 시험인데 나누기 전 제목의 기록이 이 화면에 있음(문서 시나리오, SCP0005 11-27 나눈 4개 중 3개 읽기)
#   정합: 쓰기 요청은 서버로 보내지 않고 끊김(writeguard). 끊긴 시험, 이번 실행 기록이 없는 시험, 통과하지 못한 시험은 차례 실행에서 다시 돌아 그 결과가 남는다.
#   끄기 = harness.json e2eReadPredict false
def predict_on():
    return _json(_harness_path()).get('e2eReadPredict', True) is not False


def other_kinds(mid):
    """다른 화면들의 kinds() 목록"""
    out = []
    base = os.path.join(ROOT, 'Doc', 'verify')
    try:
        names = os.listdir(base)
    except OSError:
        return out
    for n in names:
        if n.upper() != mid.upper() and os.path.isfile(os.path.join(base, n, 'e2e_test_kind.jsonl')):
            k = kinds(n)
            if k:
                out.append(k)
    return out


SHARD_RX = re.compile(r'^(.*\S)\s+\d+/\d+$')


def predict_read(key, kd, others):
    """이 화면 기록이 없는 시험 key=(파일, 제목) 을 동시 실행에 먼저 넣을 근거 문구 · 아니면 '' """
    if key in kd or key[1] in WRITE_TITLES:
        return ''
    o =[k[key] for k in others if key in k]
    if len(o) >= 2 and all(v == 'read' for v in o):
        return f'다른 화면 {len(o)}개 전부 읽기'
    if any(v == 'write' for v in o):
        return ''
    m = SHARD_RX.match(key[1])
    if m and (key[0], m.group(1)) in kd:
        return '나누기 전 시험 기록 있음'
    return ''


def report_ok(paths):
    """Playwright JSON 보고서들 → {(파일, 제목): 통과했는가}"""
    out = {}

    def walk(s, file_):
        file_ = s.get('file') or file_
        for sp in s.get('specs', []):
            out[(os.path.basename(sp.get('file') or file_ or ''), sp.get('title', ''))] = bool(sp.get('ok'))
        for c in s.get('suites', []):
            walk(c, file_)
    for p in paths:
        try:
            j = json.load(open(p, encoding='utf-8'))
        except (OSError, ValueError):
            continue
        for s in j.get('suites', []):
            walk(s, '')
    return out


def predict_redo(pred, ran, ok):
    """예측으로 동시 실행한 시험 중 차례 실행에서 다시 돌릴 것: 이번 실행 기록 없음, 통과 못 함"""
    return [t for t in pred if (t[0], t[2]) not in ran or not ok.get((t[0], t[2]))]


# 2026-11-29 개선안 20261129154318_VISION(D2): 읽기 시험 세션 공유. 일(Playwright 실행 1회)마다 대상 시험 목록을 e2e/share_read<N>.json 에 쓰고 E2E_SHARE_LIST 로 넘긴다(tools/E2E/fixtures/test.ts 가 읽음).
#   대상 = 이 화면 차례 실행 기록이 읽기인 시험. 뺌 = 처음 보는 시험(예측 실행), 화면 진입 자체·언어·권한 계정을 재는 시험(SHARE_NOT), 차이가 난 시험 목록
#   차이가 난 시험 = Doc/verify/<ID>/session_share_off.json ["시험 제목", …]. 원장 전후 대조에서 차이가 난 시험을 적으면 다음 실행부터 종전 방식(시험마다 새 세션)
#   끄기 = harness.json e2eReadShare false. 녹화(e2eView record)는 시험마다 동영상이 필요해 공유하지 않음. 쓰기·차례 실행 단계에는 목록을 주지 않음
SHARE_NOT = re.compile(r'다국어|언어|권한별|REOPEN|화면 틀|메뉴 오픈|재진입|조회 전|초기값|로드 문장|화면샷')


def share_on(env):
    h = _json(_harness_path())
    return h.get('e2eReadShare', True) is not False and str(env.get('E2E_VIEW') or h.get('e2eView') or '').lower() != 'record'


def share_off_titles(mid):
    v = _json(os.path.join(ROOT, 'Doc', 'verify', mid, 'session_share_off.json'))
    return {str(x) for x in v} if isinstance(v, list) else set()


def share_tests(job, kd, off):
    """일 하나에서 세션을 이어 쓸 시험 [(파일, 전체 제목)], 2개 미만이면 []"""
    out = [(t[0], t[1]) for t in job if kd.get((t[0], t[2])) == 'read' and t[2] not in off and not SHARE_NOT.search(t[2] or '')]
    return out if len(out) >= 2 else []


def test_ms(ms):
    """시험 1개의 소요 ms: total 이 있으면 total 만(login, open, search, wait, body 는 total 안의 구간), 없으면 칸 합, 0 이면 60000"""
    ms = ms or {}
    return int(ms.get('total') or 0) or sum(int(v or 0) for v in ms.values()) or 60000


def durations(mid):
    """{title: 지난 실행 소요 ms} — _test_timing.jsonl 마지막 값"""
    p = os.path.join(ROOT, 'Doc', 'verify', mid, '_test_timing.jsonl'); out = {}
    try:
        for ln in open(p, encoding='utf-8'):
            try:
                x = json.loads(ln); out[x.get('title', '')] = test_ms(x.get('ms'))
            except (ValueError, TypeError, AttributeError):
                continue
    except OSError:
        pass
    return out


def balance(tests, dur, n):
    """긴 시험부터 가장 덜 찬 작업자에 → n 묶음"""
    bins = [[] for _ in range(n)]; load = [0] * n
    for t in sorted(tests, key=lambda t: -dur.get(t[2], 60000)):
        k = load.index(min(load)); bins[k].append(t); load[k] += dur.get(t[2], 60000)
    return [b for b in bins if b], load


def grep_of(tests):
    # Playwright grep 대상 = 상위 묶음 제목(프로젝트·파일·describe) + 시험 제목 + 태그(@x)를 공백으로 이은 문자열(node_modules/playwright/lib/common/index.js _grepTitleWithTags) → 앞은 공백 경계, 끝은 태그만 허용
    return '(?:' + '|'.join('(?:^| )' + re.escape(full) + '(?: @\S+)*$' for _f, full, _t in tests) + ')'


def _spec_key(file_, path, sp):
    return (os.path.basename(sp.get('file') or file_ or ''), ' '.join(path + [sp.get('title', '')]))


def merge_reports(paths, out):
    """보고서 여러 개 → 하나. 2026-11-20 작업 재개(R3): 같은 시험(파일, 묶음 제목 + 시험 제목)이 둘 이상이면 뒤 보고서 것만 남기고,
       결과가 interrupted 뿐인 항목(끊긴 프로세스가 남긴 것)은 버린다. 건수(stats expected, unexpected, flaky, skipped)는 남은 항목으로 다시 센다"""
    reps, errors, stats, cfg = [], [], {}, None
    for p in paths:
        try:
            j = json.load(open(p, encoding='utf-8'))
        except (OSError, ValueError):
            continue
        reps.append(j); cfg = cfg or j.get('config'); errors += j.get('errors', [])
        for k, v in (j.get('stats') or {}).items():
            if isinstance(v, (int, float)) and not isinstance(v, bool):
                stats[k] = (stats.get(k) or 0) + v
            elif k not in stats:
                stats[k] = v
    last = {}

    def mark(s, path, file_, ri):
        file_ = s.get('file') or file_
        t = s.get('title') or ''
        p2 = path + ([t] if t and not t.endswith('.ts') else [])
        for sp in s.get('specs', []):
            for t_ in sp.get('tests', []):
                t_['results'] = [r for r in (t_.get('results') or []) if r.get('status') != 'interrupted']
            if any(t_.get('results') for t_ in sp.get('tests', [])):
                last[_spec_key(file_, p2, sp)] = (ri, id(sp))
        for c in s.get('suites', []):
            mark(c, p2, file_, ri)
    for ri, j in enumerate(reps):
        for s in j.get('suites', []):
            mark(s, [], '', ri)
    cnt = {'expected': 0, 'unexpected': 0, 'flaky': 0, 'skipped': 0}

    def keep(s, path, file_, ri):
        file_ = s.get('file') or file_
        t = s.get('title') or ''
        p2 = path + ([t] if t and not t.endswith('.ts') else [])
        specs = []
        for sp in s.get('specs', []):
            if last.get(_spec_key(file_, p2, sp)) != (ri, id(sp)):
                continue
            specs.append(sp)
            for t_ in sp.get('tests', []):
                rs = t_.get('results') or []
                st = rs[-1].get('status') if rs else ''
                k = 'skipped' if st == 'skipped' else ('flaky' if st == 'passed' and len(rs) > 1 else ('expected' if st == 'passed' else 'unexpected'))
                cnt[k] += 1
        subs = [x for x in (keep(c, p2, file_, ri) for c in s.get('suites', [])) if x]
        if not specs and not subs:
            return None
        return dict(s, specs=specs, suites=subs)
    suites = []
    for ri, j in enumerate(reps):
        suites += [x for x in (keep(s, [], '', ri) for s in j.get('suites', [])) if x]
    stats.update(cnt)
    json.dump({'config': cfg or {}, 'suites': suites, 'errors': errors, 'stats': stats}, open(out, 'w', encoding='utf-8'), ensure_ascii=False)


# 2026-11-20 작업 재개(플랜 vm-ui-snug-mountain R3 2.3): 끊긴 E2E 를 같은 실행 ID 로 다시 돌릴 때 끝난 시험은 건너뛴다.
#   끝난 시험 = 이번 실행 ID(vrun)의 _test_timing.jsonl 마지막 기록이 passed, skipped 이거나, failed, timedOut 이면서 재시도를 다 쓴 것(retry ≥ rmax).
#   동시 실행 단계(read)에서 쓰기 요청을 끊은 시험(wblocked)은 차례 실행에서 다시 돌아야 하므로 끝나지 않은 것으로 본다. interrupted 도 끝나지 않은 것.
#   끝난 시험의 Playwright 보고서 항목은 기록으로 다시 만든다(results_carry.json, 상태, 오류 문구 첫 500자, 소요)
DONE_OK = ('passed', 'skipped')
DONE_FAIL = ('failed', 'timedOut')


def run_records(mid, run_id):
    """{(file, full): [기록 …]}, 이번 실행(vrun == run_id)의 시험 기록, 쓴 순서"""
    out = {}
    if not run_id:
        return out
    try:
        for ln in open(os.path.join(ROOT, 'Doc', 'verify', mid, '_test_timing.jsonl'), encoding='utf-8'):
            try:
                x = json.loads(ln)
            except ValueError:
                continue
            if not isinstance(x, dict) or x.get('vrun') != run_id or not x.get('full'):
                continue
            out.setdefault((x.get('file', ''), x['full']), []).append(x)
    except OSError:
        pass
    return out


def is_done(recs):
    if not recs:
        return False
    x = recs[-1]; st = x.get('status')
    if x.get('wblocked'):
        return False
    if st in DONE_OK:
        return True
    if st in DONE_FAIL:
        try:
            return int(x.get('retry') or 0) >= int(x.get('rmax') or 0)
        except (TypeError, ValueError):
            return False
    return False


def last_attempts(recs):
    """마지막 시도 묶음(마지막 retry 0 기록부터 끝까지), 끊겨 버려진 앞 시도는 뺀다"""
    i = max((k for k, x in enumerate(recs) if int(x.get('retry') or 0) == 0), default=0)
    return recs[i:]


def done_tests(mid, run_id):
    """{(file, full): [마지막 시도 기록 …]}, 끝난 시험만"""
    return {k: last_attempts(v) for k, v in run_records(mid, run_id).items() if is_done(v)}


def carry_report(done, out):
    """끝난 시험 기록 → Playwright JSON 보고서 형식(results_carry.json). 반환 = 시험 수"""
    files = {}
    for (file_, full), recs in sorted(done.items()):
        x = recs[-1]; tp = list(x.get('tp') or []); title = x.get('title') or full
        res = []
        for r in recs:
            err = str(r.get('err') or '')[:500]
            rr = {'workerIndex': 0, 'status': r.get('status'), 'duration': int(((r.get('ms') or {}).get('total')) or 0), 'retry': int(r.get('retry') or 0),
                  'startTime': r.get('at') or '', 'errors': [{'message': err}] if err else [], 'attachments': [], 'stdout': [], 'stderr': [],
                  'annotations': list(r.get('ann') or [])}
            if err:
                rr['error'] = {'message': err}
            res.append(rr)
        st = res[-1]['status']
        test = {'timeout': 0, 'annotations': list(x.get('ann') or []), 'expectedStatus': 'skipped' if st == 'skipped' else 'passed', 'projectId': '', 'projectName': '',
                'results': res, 'status': 'skipped' if st == 'skipped' else ('flaky' if st == 'passed' and len(res) > 1 else ('expected' if st == 'passed' else 'unexpected'))}
        spec = {'title': title, 'ok': st in DONE_OK, 'tags': [], 'tests': [test], 'id': '', 'file': file_, 'line': 0, 'column': 0, 'carried': True}
        node = files.setdefault(file_, {'title': file_, 'file': file_, 'line': 0, 'column': 0, 'specs': [], 'suites': []})
        for d in tp:
            nxt = next((c for c in node['suites'] if c.get('title') == d), None)
            if nxt is None:
                nxt = {'title': d, 'file': file_, 'line': 0, 'column': 0, 'specs': [], 'suites': []}; node['suites'].append(nxt)
            node = nxt
        node['specs'].append(spec)
    json.dump({'config': {}, 'suites': list(files.values()), 'errors': [], 'stats': {}}, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
    return len(done)


def resume_split(mid, run_id, tests, out_dir):
    """재개: (남은 시험, results_carry.json 경로), 이번 목록 중 끝난 시험의 보고서 항목을 results_carry.json 으로"""
    keys = {(t[0], t[1]) for t in tests}
    done = {k: v for k, v in done_tests(mid, run_id).items() if k in keys}
    left = [t for t in tests if (t[0], t[1]) not in done]
    cp = os.path.join(out_dir, 'e2e', 'results_carry.json'); os.makedirs(os.path.dirname(cp), exist_ok=True)
    n = carry_report(done, cp)
    print(f"[재개] E2E 실행 ID {run_id}: 시험 {len(tests)}개 중 끝난 시험 {n}개 건너뜀(기록으로 보고서 항목, e2e/results_carry.json), 남은 시험 {len(left)}개", flush=True)
    return left, cp


def tier_invert(tier_args):
    return ['--grep-invert', tier_args[tier_args.index('--grep-invert') + 1]] if '--grep-invert' in tier_args else []


def run_serial_resume(mid, env, spec_files, tier_args, out_dir, e2e_dir):
    """차례 실행(나눠 실행 조건 아님, --only)의 재개: 남은 시험만 --grep 으로 돌리고 results_carry.json 과 합쳐 e2e/results.json.
       반환 = 종료코드, None(시험 목록을 못 읽음 → 호출자가 처음부터 차례 실행)"""
    tests = list_tests(e2e_dir, env, spec_files, tier_args)
    if not tests:
        print('[재개] 시험 목록을 못 읽음 → 이 단계 시험을 처음부터 실행', flush=True); return None
    left, cp = resume_split(mid, env.get('VERIFY_RUN_ID', ''), tests, out_dir)
    e2e_out = os.path.join(out_dir, 'e2e'); rp = os.path.join(e2e_out, 'results_resume.json'); rc = 0
    try:
        os.remove(rp)
    except OSError:
        pass
    if left:
        e = dict(env, PLAYWRIGHT_JSON_OUTPUT_NAME=rp)
        cmd = ['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', *spec_files, '--grep', grep_of(left), *tier_invert(tier_args), '--workers', '1', '--reporter=list,json']
        print('$ ' + ' '.join(cmd[:4]) + f' --grep <남은 시험 {len(left)}개> ' + ' '.join(tier_invert(tier_args)), flush=True)
        rc = subprocess.call(cmd, cwd=e2e_dir, env=e)
    merge_reports([cp, rp], os.path.join(e2e_out, 'results.json'))
    return rc


def finalize_req_notes(mid, run_id, res_json):
    """_verify.spec afterAll 과 같은 판정·문구(E2E_SHARD 실행에서는 스펙이 판정하지 않고 이 함수가 함)"""
    led = os.path.join(ROOT, 'Doc', 'verify', mid, 'verify_ledger.csv')
    try:
        rows = list(csv.DictReader(open(led, encoding='utf-8-sig')))
    except OSError:
        return
    rq = next((r for r in rows if r.get('source') == 'RULE_SCREEN' and re.search('필수 조건 자동 채움', r.get('target') or '')), None)
    if not rq:
        return
    fp = os.path.join(ROOT, 'Doc', 'verify', mid, f'_req_notes_{run_id or "run"}.json')
    try:
        notes = json.load(open(fp, encoding='utf-8'))
    except (OSError, ValueError):
        notes = []
    res, ev = ('판정필요', f"[필수 조건 자동 채움 {len(notes)}건 — 검사기가 우회한 필수 알림] {' | '.join(notes[:5])} → 그 조건의 기본값(ALL 등)·필수 처리가 결함인지 사람 판정") if notes else ('PASS', '필수 조건 자동 채움 0건 — 조회가 기본값으로 바로 됨')
    try:
        cur = json.load(open(res_json, encoding='utf-8'))
    except (OSError, ValueError):
        cur = []
    cur = [x for x in cur if x.get('row_id') != rq['row_id']]
    cur.append({'row_id': rq['row_id'], 'result': res, 'evidence': ev[:900], 'tobe_ref': 'E2E @verify', 'cond': hashlib.sha1((rq.get('condition') or '').encode('utf-8')).hexdigest()[:8], 'run': run_id})
    tmp = res_json + '.tmp'; json.dump(cur, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(tmp, res_json)
    try:
        os.remove(fp)
    except OSError:
        pass


REC_LINKS = []


def rec_report(e2e_out):
    """나눠 실행에서 녹화가 있으면 위치를 한 번에(2026-11-20 사용자 지시 'AS-IS, TO-BE 녹화완료되면 위치 알려주세요')"""
    dirs = [ln.split('|', 1)[1].strip() for ln in REC_LINKS if '|' in ln]
    if not dirs:
        return
    for d in dirs:
        print(f'[TO-BE 녹화] {os.path.relpath(d, ROOT)}', flush=True)
    print(f'@@LINK 🎬 TO-BE 녹화(실행 {len(dirs)}회, 각 read*·serial 아래 video)|{os.path.relpath(e2e_out, ROOT)}', flush=True)
    del REC_LINKS[:]


# 2026-11-27 개선안 20261127190519_VISION: 부하 조절 결과를 out_dir/e2e_shard_stats.json 에 남김(run_verify 가 run_timing.json e2e_workers 로 붙임)
#   유지 1회 = 작업자 자리가 비어 있고 늘린 뒤 대기가 지났는데 새로 잰 부하가 기준을 넘어 늘리지 않은 측정 1회(부하 측정은 10초마다 새로 잼)
#   유지 사유는 CPU 이상, 메모리 미달을 각각 셈(둘 다면 둘 다 1). 미측정은 hold_n 에만 셈. 판정과 부하 기준값은 바꾸지 않음
STATS_NAME = 'e2e_shard_stats.json'


def worker_avg(samples, t_end):
    """[(시각, 작업자 수)] 바뀐 시점 목록 → 시간 가중 평균. 구간이 0초면 None"""
    if not samples:
        return None
    span = t_end - samples[0][0]
    if span <= 0:
        return None
    acc = 0.0
    for i, (t, n) in enumerate(samples):
        nxt = samples[i + 1][0] if i + 1 < len(samples) else t_end
        acc += max(0.0, nxt - t) * n
    return round(acc / span, 2)


def hold_add(h, cpu, mem, cpu_max, mem_min):
    """늘리지 않은 측정 1회를 사유별로 셈"""
    h['hold_n'] += 1
    if cpu is not None and cpu >= cpu_max:
        h['hold_cpu_n'] += 1
    if mem is not None and mem < mem_min:
        h['hold_mem_n'] += 1


def write_stats(out_dir, st):
    try:
        os.makedirs(out_dir, exist_ok=True)
        json.dump(st, open(os.path.join(out_dir, STATS_NAME), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    except OSError as e:
        print(f'[WARN] {STATS_NAME} 기록 실패({e})', flush=True)


# 2026-11-29 사용자 지시(11-27 SCP0005 1차 CheckList 119.4분 원인 확인 뒤): E2E 중 30초마다 부하 기록. 같은 시험이 11-26 대비 1.80배 느렸는데
#   부하 값은 작업자를 못 늘릴 때만 남아 PC 부하인지 서버 응답인지 구분 못 함 → CPU · 여유 메모리 · claude/node/브라우저/java 프로세스 수·메모리를 표본으로 남김.
#   기록 = <out_dir>/e2e/load_samples.csv + 실행 로그 '[부하 기록]' 줄 · 끝에 '[부하 기록 요약]'. 간격 harness.json e2eLoadSampleSec(기본 30, 0 = 끔). 판정·작업자 기준은 바꾸지 않음
LOAD_NAME = 'load_samples.csv'
LOAD_COLS = ['at', 'phase', 'workers', 'cpu', 'mem_free_mb', 'claude_n', 'claude_mb', 'node_n', 'node_mb', 'browser_n', 'browser_mb', 'java_n', 'java_mb',
             'db_wait_n', 'db_logsw_n', 'db_ms',   # 2026-12-01 VMO 20261130182303_SELF: DB 정지 표본(redo 로그 전환 대기). 빈 칸 = 미측정
             'mem_total_mb', 'other_top']   # 2026-12-01 VMO 20261201013552_SELF: 총 메모리, 4종 밖 상위 프로그램 5개 '이름:MB;이름:MB'(WorkingSet 합, 프로그램 이름만). 빈 칸 = 미측정
DB_COLS = LOAD_COLS[13:16]
DB_SQL = ("SELECT COUNT(CASE WHEN wait_class <> 'Idle' THEN 1 END), COUNT(CASE WHEN event LIKE 'log file switch%' AND state = 'WAITING' THEN 1 END)"
          " FROM v$session WHERE type = 'USER' AND status = 'ACTIVE'")   # state = 지금 기다리는 세션만(event 는 끝난 대기도 남음)
STATE ={'phase': '차례', 'workers': 1}   # run() 이 읽기 단계·작업자 수를 적고 표본이 읽음
_PS_LOAD = (r"try { $c=[math]::Round(((Get-Counter '\Processor(_Total)\% Processor Time' -SampleInterval 1 -MaxSamples 3 -ErrorAction Stop).CounterSamples | Measure-Object -Property CookedValue -Average).Average,1) }"
            r" catch { $c=(Get-CimInstance Win32_Processor | Measure-Object -Property LoadPercentage -Average).Average };"
            r" $o=Get-CimInstance Win32_OperatingSystem; $r=@{cpu=$c; mem=[int]($o.FreePhysicalMemory/1024)};"
            r" if($o){ $r['mem_total_mb']=[int]($o.TotalVisibleMemorySize/1024) }; $x=@();"
            r" foreach($g in @(@('claude','claude'),@('node','node'),@('browser','chrome','msedge','chromium','headless_shell'),@('java','java'))){"
            r" $x+=$g[1..($g.Count-1)]; $p=@(Get-Process -Name $g[1..($g.Count-1)] -ErrorAction SilentlyContinue); $r[$g[0]+'_n']=$p.Count;"
            r" $r[$g[0]+'_mb']=[int](($p | Measure-Object WorkingSet64 -Sum).Sum/1MB) };"
            r" try { $r['other_top']=(@(Get-Process -ErrorAction Stop | Where-Object { $x -notcontains $_.ProcessName } | Group-Object ProcessName"
            r" | ForEach-Object { [pscustomobject]@{n=($_.Name -replace '[;:,]','_'); m=[int](($_.Group | Measure-Object WorkingSet64 -Sum).Sum/1MB)} }"
            r" | Sort-Object m -Descending | Select-Object -First 5 | ForEach-Object { '{0}:{1}' -f $_.n,$_.m }) -join ';') } catch { };"
            r" $r | ConvertTo-Json -Compress")


def load_sample():
    """실측 1회 {'cpu','mem','claude_n','claude_mb','node_n','node_mb','browser_n','browser_mb','java_n','java_mb','mem_total_mb','other_top'} · 실패 None · 일부 조회 실패 = 그 키 없음(빈 칸)"""
    try:
        o = subprocess.run(['powershell', '-NoProfile', '-Command', _PS_LOAD], capture_output=True, text=True, timeout=60, errors='replace').stdout.strip()
        return json.loads(o.splitlines()[-1]) if o else None
    except Exception:
        return None


def cfg_sample_sec():
    try:
        return int(_json(_harness_path()).get('e2eLoadSampleSec', 30))
    except (ValueError, TypeError):
        return 30


def load_row(s, phase, workers, at):
    s = s or {}
    g = lambda k: '' if s.get(k) is None else s.get(k)
    return {'at': at, 'phase': phase, 'workers': workers, 'cpu': g('cpu'), 'mem_free_mb': g('mem'), **{k: g(k) for k in LOAD_COLS[5:]}}


def load_summary(rows, mem_min, sec, path=''):
    """표본 목록 → 요약 한 줄(미측정 표본은 건수만)"""
    import statistics as _st
    ok = [r for r in rows if r['cpu'] != '' and r['mem_free_mb'] != '']
    if not ok:
        return f"[부하 기록 요약] 표본 {len(rows)}개 · 측정값 없음(미측정)"
    cpu = [float(r['cpu']) for r in ok]; mem = [int(r['mem_free_mb']) for r in ok]
    cl = [r for r in ok if r.get('claude_n') != '']
    low = sum(1 for m in mem if m < mem_min)
    s = (f"[부하 기록 요약] 표본 {len(rows)}개({sec}초마다, 미측정 {len(rows) - len(ok)}개) · CPU 중앙값 {round(_st.median(cpu), 1)}% 최대 {max(cpu)}%"
         f" · 여유 메모리 최소 {min(mem)}MB 중앙값 {int(_st.median(mem))}MB · {mem_min}MB 미만 표본 {low}개")
    if cl:
        s += f" · claude 최대 {max(int(r['claude_n']) for r in cl)}개 {max(int(r['claude_mb'] or 0) for r in cl)}MB"
    return s + db_summary(rows) + (f" · 기록 {os.path.relpath(path, ROOT)}" if path else '')


def db_summary(rows):
    """DB 정지 표본 요약. 잰 표본이 없으면 미측정"""
    v = [int(r['db_logsw_n']) for r in rows if r.get('db_logsw_n', '') != '']
    if not v:
        return ' · DB 정지 미측정'
    return f" · DB 정지 표본 {sum(1 for x in v if x > 0)}개(최대 {max(v)}세션, 잰 표본 {len(v)}개)"


def db_connect():
    """TO-BE 접속 1개. tools/DbConn 설정. 응답 제한 5초"""
    p = os.path.join(ROOT, 'tools', 'DbConn')
    if p not in sys.path:
        sys.path.append(p)
    enc = [(f, f.encoding, f.errors) for f in (sys.stdout, sys.stderr) if hasattr(f, 'reconfigure')]
    import dbconn, oracledb
    for f, e, er in enc:   # dbconn 이 출력 인코딩을 바꾸므로 되돌림(실행 로그 인코딩 유지)
        if f.encoding != e or f.errors != er:
            f.reconfigure(encoding=e, errors=er)
    r = dbconn.resolve('tobe')
    cx = oracledb.connect(user=r['user'], password=r['password'], dsn=f"{r['host']}:{r['port']}/{r['service']}", tcp_connect_timeout=5)
    cx.call_timeout = 5000
    return cx


class DbSampler:
    """DB 정지 표본. 접속은 시작 때 1번만(새 로그인도 같은 대기에 걸림) 따로 도는 스레드에서 하고 이어 쓴다. 접속 전, 실패 = {}(빈 칸)"""

    def __init__(self, connect=db_connect):
        self.cx = None; self.closed = False; self.connect = connect
        threading.Thread(target=self._open, daemon=True).start()

    def _open(self):
        try:
            cx = self.connect()
        except Exception as e:
            print(f'[부하 기록] DB 정지 표본 없음(접속 실패 {type(e).__name__}), 빈 칸으로 기록', flush=True); return
        self.cx = cx
        if self.closed:
            self.close()

    def sample(self):
        cx = self.cx
        if cx is None:
            return {}
        try:
            t = time.time()
            with cx.cursor() as cur:
                cur.execute(DB_SQL); n, sw = cur.fetchone()
            return {'db_wait_n': int(n), 'db_logsw_n': int(sw), 'db_ms': round((time.time() - t) * 1000)}
        except Exception:
            return {}

    def close(self):
        self.closed = True; cx, self.cx = self.cx, None
        if cx is not None:
            try:
                cx.close()
            except Exception:
                pass


class LoadSampler:
    """E2E 단계 동안 sec 초마다 load_sample → csv 한 행 + 로그 한 줄. stop() 에서 요약 줄
       db = DbSampler 를 만드는 함수(기본: 실측 표본기일 때만 DB 접속, 가짜 표본기는 접속 안 함)"""

    def __init__(self, out_dir, sec=None, sampler=load_sample, append=False, mem_min=None, db=None):
        self.mk_db = db or (DbSampler if sampler is load_sample else None); self.db = None
        self.sec = cfg_sample_sec() if sec is None else sec; self.sampler = sampler; self.rows = []
        self.path = os.path.join(out_dir, 'e2e', LOAD_NAME); self.append = append
        self.mem_min = cfg_load()[1] if mem_min is None else mem_min
        self.ev = threading.Event(); self.th = None; self.f = None; self.w = None

    def start(self):
        if self.sec <= 0:
            print('[부하 기록] 끔(harness.json e2eLoadSampleSec 0)', flush=True); return self
        try:
            os.makedirs(os.path.dirname(self.path), exist_ok=True)
            new = not (self.append and os.path.exists(self.path))
            if not new:   # 옛 머리글(칸 수 다름) 파일에 이어 쓰면 칸이 어긋남 → 옛 파일을 옮기고 새로 씀
                with open(self.path, encoding='utf-8-sig', errors='replace', newline='') as f:
                    head = next(csv.reader(f), [])
                if head != LOAD_COLS:
                    old = os.path.join(os.path.dirname(self.path), f"{LOAD_NAME[:-4]}_{time.strftime('%Y%m%d_%H%M%S')}.csv")
                    os.rename(self.path, old); new = True
                    print(f'[부하 기록] 머리글이 다른 앞 기록을 {os.path.basename(old)} 로 옮김', flush=True)
            self.f = open(self.path, 'a' if not new else 'w', encoding='utf-8-sig' if new else 'utf-8', newline='')
            self.w = csv.DictWriter(self.f, fieldnames=LOAD_COLS)
            if new:
                self.w.writeheader()
        except OSError as e:
            print(f'[WARN] {LOAD_NAME} 열기 실패({e}), 로그에만 기록', flush=True); self.f = self.w = None
        try:
            self.db = self.mk_db() if self.mk_db else None
        except Exception:
            self.db = None
        self.th = threading.Thread(target=self._loop, daemon=True); self.th.start(); return self

    def _db(self):
        try:
            return self.db.sample() if self.db else {}
        except Exception:
            return {}

    def _loop(self):
        while True:
            t = time.time(); d = self._db(); s = self.sampler()
            r = load_row({**(s or {}), **d},STATE.get('phase', ''), STATE.get('workers', ''), time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(t))); self.rows.append(r)
            try:
                if self.w:
                    self.w.writerow(r); self.f.flush()
            except Exception:
                pass
            v = lambda k, u='': (f"{r[k]}{u}" if r[k] != '' else '미측정')
            print(f"[부하 기록] {r['at'][11:]} {r['phase']} 작업자 {r['workers']} · CPU {v('cpu', '%')} · 여유 메모리 {v('mem_free_mb', 'MB')}"
                  f" · claude {v('claude_n', '개')} {v('claude_mb', 'MB')} · node {v('node_n', '개')} · 브라우저 {v('browser_n', '개')} {v('browser_mb', 'MB')} · java {v('java_mb', 'MB')}", flush=True)
            if self.ev.wait(max(1.0, self.sec - (time.time() - t))):
                return

    def stop(self):
        if not self.th:
            return None
        self.ev.set(); self.th.join(timeout=90); self.th = None
        if self.db:
            threading.Thread(target=self.db.close, daemon=True).start()   # 닫기가 DB 대기에 걸려도 끝내기를 막지 않음
        try:
            if self.f:
                self.f.close()
        except Exception:
            pass
        s = load_summary(self.rows, self.mem_min, self.sec, self.path if self.w else ''); print(s, flush=True); return s


def _pump(proc, tag, counter, lock, logf):
    for raw in iter(proc.stdout.readline, b''):
        ln = raw.decode('utf-8', 'replace').rstrip('\r\n')
        with lock:
            try:
                logf.write(ln + '\n')
            except Exception:
                pass
            if ln.startswith('@@LINK'):          # 2026-11-20 녹화 위치(video_keep.js) — 실행마다 찍히므로 모아 두었다가 끝에 한 번
                REC_LINKS.append(ln); continue
            m = TEST_LINE.match(ln)
            if m:
                counter[0] += 1; print(f"  {m.group(1)} {counter[0]} {m.group(3)}  [{tag}]", flush=True)
            elif ln.strip():
                print(f"[{tag}] {ln}", flush=True)


def run(mid, env, spec_files, tier_args, out_dir, e2e_dir, resume=False):
    par = cfg_par()
    if par <= 1:
        return None
    tests = list_tests(e2e_dir, env, spec_files, tier_args)
    if not tests:
        print('[INFO] 나눠 실행 안 함: 시험 목록을 못 읽음 → 차례 실행', flush=True); return None
    carry = []
    if resume:  # 2026-11-20 작업 재개: 이번 실행 ID 로 끝난 시험은 빼고 보고서 항목은 기록으로(results_carry.json)
        all_n = len(tests); tests, cp = resume_split(mid, env.get('VERIFY_RUN_ID', ''), tests, out_dir); carry = [cp]
        if not tests:
            merge_reports(carry, os.path.join(out_dir, 'e2e', 'results.json'))
            print(f'[재개] 시험 {all_n}개 모두 끝남, Playwright 실행 없음', flush=True); return 0
    kd = kinds(mid)
    pred = []
    if predict_on():
        oth = other_kinds(mid); pw = {t: predict_read((t[0], t[2]), kd, oth) for t in tests}
        pred = [t for t in tests if pw[t]]
        if pred:
            print(f'[INFO] 처음 보는 시험 중 동시 실행 예측 {len(pred)}개(쓰기 차단 보호, 통과 못 하면 차례 실행에서 다시): ' + ' | '.join(f'{t[2]}({pw[t]})' for t in pred)[:600], flush=True)
    ps = set(pred); read = [t for t in tests if kd.get((t[0], t[2])) == 'read' or t in ps]; serial = [t for t in tests if t not in read]
    if len(read) < 2:
        print(f'[INFO] 나눠 실행 안 함: 지난 차례 실행 기록으로 확인된 읽기 시험 {len(read)}개(시험 {len(tests)}개) → 차례 실행(이번 실행이 시험 종류를 기록)', flush=True); return None
    dur = durations(mid); tier_inv = tier_invert(tier_args)
    e2e_out = os.path.join(out_dir, 'e2e'); os.makedirs(e2e_out, exist_ok=True)
    grp = groups_of(read, dur); total = sum(m for _v, m in grp)
    accts = take_accounts(env, min(par, len(grp)), f'e2e-read {mid}')
    maxw = max(1, min(par, len(accts) or 1, len(grp)))
    cpu_max, mem_min, ramp = cfg_load(); target = total / (maxw * 2)
    # 2026-12-02 메모리 플랜 M4-2: 작업자를 하나 더 띄우려면 여유 메모리 >= max(입장 기준, 사용자 몫 예약 orch.memReserveMB) + 작업자 1개 몫(e2eWorkerMemMB).
    #   종전 = 여유 >= 3072MB 만 보고 늘림 → 늘린 뒤 브라우저가 커져 여유 최소 318MB(작업자 4개, load_samples.csv 11-30~12-02 표본 24개)
    #   작업자 1개 몫 1721MB = 같은 표본 1,094개 최소제곱(브라우저 1138MB + node 583MB, 작업자 1→9)
    w_mb, reserve = cfg_mem(); mem_need = max(mem_min, reserve) + w_mb
    print(f"[INFO] E2E 나눠 실행: 시험 {len(tests)}개 = 읽기 {len(read)}개(연관 기능 묶음 {len(grp)}개, 지난 소요 합 {round(total / 60000, 1)}분) + 차례 {len(serial)}개(쓰기 또는 처음 보는 시험)", flush=True)
    print(f"[INFO] 읽기 작업자 최대 {maxw}개 = min(설정 e2eReadPar {par}, 쓸 수 있는 계정 {len(accts)}개, 묶음 {len(grp)}개) · 계정 {', '.join(accts) or '(기본 계정 없음)'}"
          f" · 늘리는 기준 CPU < {cpu_max:g}%, 여유 메모리 >= {mem_need}MB(max(입장 {mem_min}, 예약 {reserve}) + 작업자 1개 {w_mb}), 늘린 뒤 {ramp}초 대기", flush=True)
    print(f"Running {len(tests)} tests using up to {maxw} workers(읽기) + 1 worker(차례)", flush=True)
    counter = [0]; lock = threading.Lock(); reports = list(carry); rc_all = 0; t0 = time.time()
    s_on = share_on(env); s_off = share_off_titles(mid) if s_on else set(); s_all = set()
    queue = list(grp); slots = {}; runs = [0]; peak = 0; last_up = 0.0; lc = {'at': 0.0, 'v': (None, None), 'said': 0.0, 'fresh': False}; busy_s = {}
    hold = {'hold_n': 0, 'hold_cpu_n': 0, 'hold_mem_n': 0}; wsamp = []   # 2026-11-27 부하 조절 통계(e2e_shard_stats.json)
    aw = {'held': {}, 'at': 0.0, 'v': [], 'said': 0.0}   # 2026-12-02 다른 화면 입장 대기(hold 통계에는 넣지 않음)

    def wait_ids():
        if time.time() - aw['at'] > 10:   # 생존 확인(tasklist)을 2초마다 부르지 않게 부하 측정과 같은 간격
            aw['v'] = admit_hold(mid, aw['held'], time.time()); aw['at'] = time.time()
        return aw['v']

    def load_ok():
        lc['fresh'] = False
        if time.time() - lc['at'] > 10:
            lc['fresh'] = True
            try:
                if HERE not in sys.path:
                    sys.path.insert(0, HERE)
                import run_verify as _rv
                lc['v'] = _rv.load_now()
            except Exception:
                lc['v'] = (None, None)
            lc['at'] = time.time()
        cpu, mem = lc['v']
        return (cpu is not None and cpu < cpu_max and mem is not None and mem >= mem_need), cpu, mem

    def launch(k, acct):
        job, ms = next_job(queue, target); runs[0] += 1; n = runs[0]
        rp = os.path.join(e2e_out, f'results_read{n}.json'); reports.append(rp)
        try:
            os.remove(rp)  # 지난 실행이 남긴 보고서가 이번 합치기에 섞이지 않게
        except OSError:
            pass
        e = dict(env, E2E_PHASE='read', E2E_SHARD=f'read{n}', E2E_RESULTS=os.path.join(e2e_out, f'read{n}'), PLAYWRIGHT_JSON_OUTPUT_NAME=rp)
        e.pop('E2E_SHARE_LIST', None); sh = share_tests(job, kd, s_off) if s_on else []
        if sh:
            sp = os.path.join(e2e_out, f'share_read{n}.json')
            with open(sp, 'w', encoding='utf-8') as f:
                json.dump({'share': sh}, f, ensure_ascii=False)
            e['E2E_SHARE_LIST'] = sp; s_all.update(sh)
        if acct:
            e['E2E_ACCOUNT'] = acct
        cmd = ['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', *spec_files, '--grep', grep_of(job), *tier_inv, '--workers', '1', '--reporter=list,json']
        logf = open(os.path.join(e2e_out, f'read{n}.log'), 'w', encoding='utf-8')
        p = subprocess.Popen(cmd, cwd=e2e_dir, env=e, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        th = threading.Thread(target=_pump, args=(p, f'작업자 {k} {acct}', counter, lock, logf), daemon=True); th.start()
        slots[k] = (p, th, logf, time.time())
        with lock:
            print(f"[작업자 {k} · 계정 {acct or '-'}] 일 {n}: 시험 {len(job)}개(세션 공유 {len(sh)}개) · 지난 소요 합 {round(ms / 60000, 1)}분 · 남은 묶음 {len(queue)}개", flush=True)

    STATE.update(phase='읽기', workers=0)
    try:
        while queue or slots:
            STATE['workers'] = len(slots)
            for k in list(slots):                                   # 끝난 일 거두기
                p, th, logf, st = slots[k]
                if p.poll() is not None:
                    rc_all = max(rc_all, p.returncode or 0); th.join(timeout=30); logf.close(); busy_s[k] = busy_s.get(k, 0) + time.time() - st; del slots[k]
            if queue:
                idle = [k for k in range(1, maxw + 1) if k not in slots]
                if idle and not slots:                              # 작업자 0개 = 부하와 무관하게 1개는 돈다
                    launch(idle[0], accts[idle[0] - 1] if accts else ''); last_up = time.time()
                elif idle and time.time() - last_up >= ramp:
                    ok, cpu, mem = load_ok()
                    wid = wait_ids() if ok else []                  # 부하 기준을 넘긴 때만 확인(실제로 멈춘 때부터 30분을 셈)
                    if wid:
                        if time.time() - aw['said'] > 120:
                            aw['said'] = time.time()
                            with lock:
                                print(f"[부하 조절] {', '.join(wid)} 입장 대기로 늘리지 않음 · 작업자 {len(slots)}개 유지", flush=True)
                    elif ok:
                        launch(idle[0], accts[idle[0] - 1]); last_up = time.time(); lc['at'] = 0.0
                    elif lc['fresh']:
                        hold_add(hold, cpu, mem, cpu_max, mem_need)
                    if not ok and time.time() - lc['said'] > 120:
                        lc['said'] = time.time()
                        with lock:
                            print(f"[부하 조절] 작업자 {len(slots)}개 유지 · CPU {cpu if cpu is not None else '미측정'}% · 여유 메모리 {mem if mem is not None else '미측정'}MB (늘리는 기준 CPU < {cpu_max:g}%, 메모리 >= {mem_need}MB)", flush=True)
            peak = max(peak, len(slots))
            if not wsamp or wsamp[-1][1] != len(slots):
                wsamp.append((time.time(), len(slots)))
            time.sleep(2)
    finally:
        for k, (p, th, logf, st) in list(slots.items()):
            try:
                p.wait(timeout=5)
            except Exception:
                pass
            try:
                logf.close()
            except Exception:
                pass
        release_accounts(accts[1:])
        STATE.update(phase='차례', workers=1)
    t1 = time.time()
    print(f"[시간] 읽기 {round((t1 - t0) / 60, 1)}분 · 실행 {runs[0]}회 · 동시 최대 {peak}개 · 작업자별 일한 시간 " + ', '.join(f"{(accts[k - 1] if accts else k)} {round(v / 60, 1)}분" for k, v in sorted(busy_s.items())), flush=True)
    # 동시 실행 단계 위반(쓰기 요청을 끊은 시험) → 차례 실행에 더함
    viol = set(); ran = set()
    try:
        for ln in open(os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_test_kind.jsonl'), encoding='utf-8'):
            try:
                x = json.loads(ln)
            except ValueError:
                continue
            if x.get('run') == env.get('VERIFY_RUN_ID') and x.get('phase') == 'read':
                ran.add((x.get('file', ''), x.get('title', '')))
            if x.get('run') == env.get('VERIFY_RUN_ID') and x.get('blocked'):
                viol.add((x.get('file', ''), x.get('title', '')))
    except OSError:
        pass
    redo = [t for t in read if (t[0], t[2]) in viol]
    if redo:
        print(f"[INFO] 동시 실행 단계에서 쓰기 요청이 나온 시험 {len(redo)}개 → 차례 실행에서 다시: " + ' | '.join(t[2] for t in redo)[:300], flush=True)
    if pred:
        rp2 = [t for t in predict_redo(pred, ran, report_ok(reports)) if t not in redo]
        print(f'[INFO] 동시 실행 예측 {len(pred)}개 · 통과 {len(pred) - len(rp2) - len([t for t in pred if t in redo])} · 쓰기 요청 {len([t for t in pred if t in redo])} · 통과 못 함 또는 기록 없음 {len(rp2)}', flush=True)
        redo = redo + rp2
    if s_all:   # D2: 세션을 이어 쓴 시험이 통과하지 못했거나 이번 실행 기록이 없으면 차례 실행에서 새 세션으로 다시(그 결과가 남음)
        rs = [t for t in predict_redo([t for t in read if (t[0], t[1]) in s_all], ran, report_ok(reports)) if t not in redo]
        print(f'[INFO] 세션 공유 시험 {len(s_all)}개 · 통과 못 함 또는 기록 없음 {len(rs)}개 → 차례 실행에서 새 세션으로 다시' + (': ' + ' | '.join(t[2] for t in rs)[:300] if rs else ''), flush=True)
        redo = redo + rs
    todo = serial + redo; seq_n = 0
    if todo:
        rp = os.path.join(e2e_out, 'results_serial.json'); reports.append(rp)
        try:
            os.remove(rp)
        except OSError:
            pass
        e = dict(env, E2E_SHARD='serial', E2E_RESULTS=os.path.join(e2e_out, 'serial'), PLAYWRIGHT_JSON_OUTPUT_NAME=rp); e.pop('E2E_PHASE', None); e.pop('E2E_SHARE_LIST', None)
        # 2026-12-02 사용자 승인 S4(Doc/CHECKLIST_SPEED_ROOT_20261202.md): 차례 단계도 같은 워커의 앞 시험 로그인 세션(쿠키, localStorage)을 다시 씀(lib/nscm.ts D2 장치).
        #   12-01 차례 단계 로그인 304회 12.1분(_test_timing.jsonl). 화면은 시험마다 새로 엶(새 page). 다른 계정 로그인, 언어·시간대 변경, 로그아웃이면 그 세션을 버림. 끄기 = E2E_SESSION_REUSE=0
        if e.get('E2E_SESSION_REUSE') != '0':
            e['E2E_SESSION_REUSE'] = '1'
        lane_a, lane_b = serial_lanes(todo, session_only_tests(mid) if os.environ.get('E2E_SERIAL_LANG_LANE') != '0' else set())
        if lane_b:
            print(f"[INFO] 차례 단계 두 줄(S5): 업무 데이터 저장 {len(lane_a)}개(작업자 1) + 계정 언어·시간대 전환뿐 {len(lane_b)}개(동시, 자기 명부 계정): " + ' | '.join(t[2] for t in lane_b)[:300], flush=True)
        procs = []; t_lane = time.strftime('%Y-%m-%dT%H:%M:%S', time.gmtime(time.time() - 5))

        def start_lane(tag, lane, rpx, sub, phase=None):
            if rpx != rp:
                reports.append(rpx)
                try:
                    os.remove(rpx)
                except OSError:
                    pass
            ex = dict(e, E2E_RESULTS=os.path.join(e2e_out, sub), PLAYWRIGHT_JSON_OUTPUT_NAME=rpx)
            if phase:
                ex['E2E_PHASE'] = phase   # session = 언어·시간대 전환만 보내고 그 밖 쓰기는 끊음(lib/writeguard.ts)
            cmd = ['node', os.path.join('node_modules', '@playwright', 'test', 'cli.js'), 'test', *spec_files, '--grep', grep_of(lane), *tier_inv, '--workers', '1', '--reporter=list,json']
            logf = open(os.path.join(e2e_out, sub + '.log'), 'w', encoding='utf-8')
            p = subprocess.Popen(cmd, cwd=e2e_dir, env=ex, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
            th = threading.Thread(target=_pump, args=(p, tag, counter, lock, logf), daemon=True); th.start()
            return p, th, logf
        # 2026-12-03 개선안 20261202174934_SELF(R346): 언어 줄은 여유 메모리 >= max(입장 기준, 예약) + 작업자 1개 몫일 때만 같이 띄움. 모자라면 업무 데이터 줄이 끝난 뒤 이어서
        lane_b_with = False
        if lane_b:
            lane_b_with, mem_b = lane_mem_ok(_load_now(), mem_need)
            if lane_b_with:
                seq_n = 2
            else:
                seq_n = 1
                print(f"[부하 조절] 차례 단계 언어 줄 {len(lane_b)}개는 업무 데이터 줄이 끝난 뒤 시작 · 여유 메모리 {mem_b if mem_b is not None else '미측정'}MB (같이 띄우는 기준 >= {mem_need}MB)", flush=True)
        else:
            seq_n = 1
        procs.append(start_lane('차례', lane_a, rp, 'serial'))
        if lane_b and lane_b_with:
            procs.append(start_lane('차례(언어)', lane_b, os.path.join(e2e_out, 'results_serial_lang.json'), 'serial_lang', 'session'))
        for p, th, logf in procs:
            rc_all = max(rc_all, p.wait() or 0); th.join(timeout=30); logf.close()
        if lane_b and not lane_b_with:
            p, th, logf = start_lane('차례(언어)', lane_b, os.path.join(e2e_out, 'results_serial_lang.json'), 'serial_lang', 'session')
            rc_all = max(rc_all, p.wait() or 0); th.join(timeout=30); logf.close()
        # S5: 계정 설정 줄에서 다른 쓰기가 끊긴 시험 = 업무 데이터 저장 시험. 업무 데이터 줄이 끝난 뒤 작업자 1개로 다시 돌림(보고서는 뒤 것이 남음)
        rb = lane_blocked(mid, lane_b, t_lane) if lane_b else []
        if rb:
            print(f"[INFO] 계정 설정 줄에서 다른 쓰기가 끊긴 시험 {len(rb)}개 → 차례 실행으로 다시: " + ' | '.join(t[2] for t in rb)[:300], flush=True)
            p, th, logf = start_lane('차례(다시)', rb, os.path.join(e2e_out, 'results_serial_redo.json'), 'serial_redo')
            rc_all = max(rc_all, p.wait() or 0); th.join(timeout=30); logf.close()
    merge_reports(reports, os.path.join(e2e_out, 'results.json'))
    rec_report(e2e_out)
    # 필수 조건 자동 채움 행 확정(finalize_req_notes)은 run_verify 가 E2E 뒤 한 번 한다(2026-11-20: 여기서도 부르면 기록 파일이 지워진 뒤 두 번째 호출이 0건 PASS 로 덮었다)
    print(f"[시간] E2E 나눠 실행 · 읽기 {round((t1 - t0) / 60, 1)}분(작업자 동시 최대 {peak}) · 차례 {round((time.time() - t1) / 60, 1)}분(시험 {len(todo)}) · 합계 {round((time.time() - t0) / 60, 1)}분", flush=True)
    write_stats(out_dir, dict({'set_max': par, 'acct_n': len(accts), 'workers_max': peak, 'workers_cap': maxw, 'workers_avg': worker_avg(wsamp, t1)}, **hold,
                              read_min=round((t1 - t0) / 60, 1), seq_min=round((time.time() - t1) / 60, 1), seq_workers=seq_n if todo else 0, seq_tests=len(todo)))
    return rc_all


def selftest():
    ok = True

    def chk(n, c):
        nonlocal ok
        print('PASS' if c else 'FAIL', n); ok = ok and bool(c)
    # 2026-12-02 S5 차례 단계 두 줄
    import tempfile as _tf
    _d = _tf.mkdtemp(); _r0 = globals()['ROOT']
    try:
        os.makedirs(os.path.join(_d, 'Doc', 'verify', 'ZZ1'))
        with open(os.path.join(_d, 'Doc', 'verify', 'ZZ1', 'e2e_test_kind.jsonl'), 'w', encoding='utf-8') as f:
            for x in ({'file': 'f', 'title': 'lang', 'phase': 'serial', 'write': True, 'urls': ['/api/user/session/lang-cd']},
                      {'file': 'f', 'title': 'save', 'phase': 'serial', 'write': True, 'urls': ['/api/SSP0005/main/SAVE/call-proc']},
                      {'file': 'f', 'title': 'mix', 'phase': 'serial', 'write': True, 'urls': ['/api/user/session/lang-cd', '/api/SSP0005/main/SAVE/call-proc']},
                      {'file': 'f', 'title': 'nourl', 'phase': 'serial', 'write': True, 'urls': []},
                      {'file': 'f', 'title': 'tmz', 'phase': 'serial', 'write': True, 'urls': ['/api/user/session/tmz-cd']},
                      {'file': 'f', 'title': 'blk', 'phase': 'read', 'blocked': True, 'write': True, 'urls': ['/api/user/session/lang-cd']}):
                f.write(json.dumps(x) + '\n')
        globals()['ROOT'] = _d
        so = session_only_tests('ZZ1')
        chk('S5: 언어·시간대 전환뿐 = 계정 설정 줄, 저장 섞임·주소 없음·동시 단계 기록은 아님', so == {('f', 'lang'), ('f', 'tmz')})
        td = [('f', 'X lang', 'lang'), ('f', 'X save', 'save'), ('f', 'X mix', 'mix')]
        a_, b_ = serial_lanes(td, so)
        chk('S5: 두 줄 나눔', [t[2] for t in a_] == ['save', 'mix'] and [t[2] for t in b_] == ['lang'])
        chk('S5: 한쪽뿐이면 한 줄', serial_lanes(td[:1], so) == (td[:1], []) and serial_lanes(td[1:], so) == (td[1:], []))
        with open(os.path.join(_d, 'Doc', 'verify', 'ZZ1', 'e2e_test_kind.jsonl'), 'a', encoding='utf-8') as f:
            f.write(json.dumps({'file': 'f', 'title': 'tmz', 'phase': 'session', 'blocked': True, 'write': True, 'urls': ['/api/X/main/SAVE/call-proc'], 'at': '2026-12-02T10:00:00'}) + '\n')
        lb = [('f', 'X lang', 'lang'), ('f', 'X tmz', 'tmz')]
        chk('S5: 계정 설정 줄에서 끊긴 시험 = 다시 돌릴 대상(시각 뒤만)', lane_blocked('ZZ1', lb, '2026-12-02T09:00:00') == [lb[1]] and lane_blocked('ZZ1', lb, '2026-12-02T11:00:00') == [])
        chk('S5: 끊긴 기록 있는 시험은 다음 실행부터 계정 설정 줄에서 뺌', session_only_tests('ZZ1') == {('f', 'lang')})
        # 2026-12-03 개선안 20261202174934_SELF(R346): 언어 줄 같이 띄우기 = 여유 메모리 기준
        need = max(3072, 6144) + 1721
        chk('S5 메모리: 기준 이상만 같이 띄움, 모자람, 미측정, 깨진 값은 뒤에 이어서', lane_mem_ok((30.0, need), need) == (True, need) and lane_mem_ok((30.0, need - 1), need) == (False, need - 1)
            and lane_mem_ok((None, None), need) == (False, None) and lane_mem_ok(None, need) == (False, None))
    finally:
        globals()['ROOT'] = _r0
        import shutil as _sh; _sh.rmtree(_d, ignore_errors=True)
    t = [('_verify.spec.ts', '정합검증 X @verify 합계 값(A3)', '합계 값(A3)'), ('_verify.spec.ts', '정합검증 X @verify 조회 전 합계 값(A3)', '조회 전 합계 값(A3)'), ('_trace.spec.ts', '추적 X @trace a.b(c)', 'a.b(c)')]
    g = re.compile(grep_of(t[:1]))
    chk('grep: 같은 꼬리 다른 시험은 고르지 않음', g.search('정합검증 X @verify 합계 값(A3)') and not g.search('정합검증 X @verify 조회 전 합계 값(A3)'))
    chk('grep: 특수 문자 이스케이프', re.compile(grep_of(t[2:])).search('추적 X @trace a.b(c)') and not re.compile(grep_of(t[2:])).search('추적 X @trace aXb(c)'))
    b, load = balance(t, {'합계 값(A3)': 300000, '조회 전 합계 값(A3)': 100000, 'a.b(c)': 100000}, 2)
    chk('묶음: 긴 시험 따로 · 나머지 함께', len(b) == 2 and sorted(len(x) for x in b) == [1, 2] and sorted(load) == [200000, 300000])
    # 2026-11-20 연관 기능 묶음, 일 나누기, 계정
    tt = [('_verify.spec.ts', 'X 표시 컬럼(A5) 1', '표시 컬럼(A5) 1'), ('_verify.spec.ts', 'X 표시 컬럼 폭(A5) 2', '표시 컬럼 폭(A5) 2'), ('_verify.spec.ts', 'X 조회조건(G3)', '조회조건(G3)'),
          ('_verify.spec.ts', 'X 규칙 없음', '규칙 없음'), ('_trace.spec.ts', 'Y 표시(A5)', '표시(A5)')]
    gg = groups_of(tt, {'표시 컬럼(A5) 1': 100, '표시 컬럼 폭(A5) 2': 100, '조회조건(G3)': 50, '규칙 없음': 10, '표시(A5)': 10})
    chk('묶음: 같은 스펙 같은 첫 규칙 = 한 묶음, 다른 스펙은 따로, 규칙 없는 시험 혼자', len(gg) == 4 and gg[0][1] == 200 and len(gg[0][0]) == 2)
    q = list(gg); j1, m1 = next_job(q, 150); j2, m2 = next_job(q, 150)
    chk('일 나누기: 묶음을 쪼개지 않고 예상 합 >= 기준까지', len(j1) == 2 and m1 == 200 and m2 == 70 and not q)
    chk('기본 계정 = E2E_ACCOUNT 우선', default_account({'E2E_ACCOUNT': 'zz'}) == 'zz')
    import tempfile, shutil
    d0 = tempfile.mkdtemp(); g0 = globals(); ld0 = g0['LOCK_DIR']
    try:
        g0['LOCK_DIR'] = d0
        pool = [str(u) for u in ((_json(os.path.join(ROOT, 'tools', 'E2E', 'users.json')).get('adminPool') or {}).get('users') or [])]
        free = [u for u in pool if u.lower() not in reserved_accounts({})]
        if len(free) >= 4:
            json.dump({'pid': 99999991, 'user': free[0], 'orig': 'KO', 'restored': False}, open(_lock_path(free[0]), 'w', encoding='utf-8'))
            json.dump({'pid': 4, 'user': free[1]}, open(_lock_path(free[1]), 'w', encoding='utf-8'))   # pid 4 = System(살아 있음)
            a = take_accounts({}, 3, 'selftest')
            chk('계정: 기본 계정 + 언어 원복 대기, 사용 중 계정 건너뜀, 최대 n개', len(a) == 3 and a[0] == default_account({}) and free[0] not in a and free[1] not in a and all(os.path.exists(_lock_path(u)) for u in a[1:]))
            release_accounts(a[1:])
            chk('계정 반납: 이 프로세스 잠금만 지움', not any(os.path.exists(_lock_path(u)) for u in a[1:]) and os.path.exists(_lock_path(free[1])))
        else:
            chk('계정 명부 후보 4개 이상', False)
    finally:
        g0['LOCK_DIR'] = ld0; shutil.rmtree(d0, ignore_errors=True)
    d = tempfile.mkdtemp()
    try:
        p1 = os.path.join(d, 'a.json'); p2 = os.path.join(d, 'b.json')
        json.dump({'config': {'x': 1}, 'suites': [{'title': 'A', 'specs': [{'title': 'a1', 'tests': [{'results': [{'status': 'passed'}]}]}]}], 'errors': [], 'stats': {'expected': 2, 'duration': 10.5, 'startTime': 's'}}, open(p1, 'w'))
        json.dump({'suites': [{'title': 'B', 'specs': [{'title': 'b1', 'tests': [{'results': [{'status': 'failed'}]}]}]}], 'errors': ['e'], 'stats': {'expected': 3, 'duration': 4}}, open(p2, 'w'))
        merge_reports([p1, p2, os.path.join(d, 'none.json')], os.path.join(d, 'r.json')); r = json.load(open(os.path.join(d, 'r.json')))
        chk('보고서 합치기: 묶음 2 · 건수 = 남은 항목으로 다시 셈, 소요 합 · 오류 합', [s['title'] for s in r['suites']] == ['A', 'B'] and r['stats']['expected'] == 1 and r['stats']['unexpected'] == 1 and r['stats']['duration'] == 14.5 and r['errors'] == ['e'] and r['config'] == {'x': 1})
    finally:
        shutil.rmtree(d, ignore_errors=True)
    # 2026-11-20 작업 재개(R3): 끝난 시험 판별, 마지막 시도 묶음, 기록으로 만든 보고서 항목, 합치기(중복은 뒤 것, interrupted 버림, 건수 다시 셈)
    R = lambda st, rt=0, rmax=1, **k: dict({'vrun': 'R1', 'file': '_verify.spec.ts', 'full': 'D a', 'tp': ['D'], 'title': 'a', 'status': st, 'retry': rt, 'rmax': rmax, 'ms': {'total': 1000}, 'err': ''}, **k)
    chk('끝남: passed, skipped', is_done([R('passed')]) and is_done([R('skipped')]))
    chk('끝나지 않음: failed 재시도 남음, interrupted, 빈 기록', not is_done([R('failed', 0, 1)]) and not is_done([R('interrupted')]) and not is_done([]))
    chk('끝남: failed, timedOut 재시도 다 씀', is_done([R('failed', 0, 1), R('failed', 1, 1)]) and is_done([R('timedOut', 0, 0)]))
    chk('끝나지 않음: 동시 실행 단계에서 쓰기 요청 차단(wblocked)', not is_done([R('passed', wblocked=True)]))
    la = last_attempts([R('failed', 0), R('failed', 0, err='x'), R('passed', 1)])
    chk('마지막 시도 묶음 = 마지막 retry 0 부터', len(la) == 2 and la[0]['err'] == 'x' and la[1]['status'] == 'passed')
    d = tempfile.mkdtemp(); g = globals(); root0 = g['ROOT']
    try:
        g['ROOT'] = d; vd = os.path.join(d, 'Doc', 'verify', 'X1'); os.makedirs(vd)
        with open(os.path.join(vd, '_test_timing.jsonl'), 'w', encoding='utf-8') as f:
            for x in [R('passed', full='D a', title='a'), R('failed', 0, full='D b', title='b', err='E' * 900), R('failed', 1, full='D b', title='b', err='boom'),
                      R('failed', 0, full='D c', title='c'), dict(R('passed', full='D a', title='a'), vrun='R0'), R('passed', full='T t', title='t', tp=['T'], file='_trace.spec.ts')]:
                f.write(json.dumps(x, ensure_ascii=False) + '\n')
            f.write('깨진 줄\n')
        # 2026-12-01 개선안 20261201015107_SELF: 지난 소요 = total 만
        chk('지난 소요: total 만, total 없으면 칸 합, 기록 0 이면 60000', test_ms({'total': 1000, 'login': 300, 'wait': 600, 'miss': 2, 'body': 100}) == 1000
            and test_ms({'login': 300, 'wait': 600}) == 900 and test_ms({'total': 0, 'wait': 600}) == 600 and test_ms({}) == 60000 and test_ms(None) == 60000 and durations('X1') == {'a': 1000, 'b': 1000, 'c': 1000, 't': 1000})
        dn = done_tests('X1', 'R1')
        chk('기록 판별: a 끝, b 재시도 다 씀 끝, c 재시도 남음, 다른 실행 기록 무시', set(dn) == {('_verify.spec.ts', 'D a'), ('_verify.spec.ts', 'D b'), ('_trace.spec.ts', 'T t')} and len(dn[('_verify.spec.ts', 'D b')]) == 2)
        tests = [('_verify.spec.ts', 'D a', 'a'), ('_verify.spec.ts', 'D b', 'b'), ('_verify.spec.ts', 'D c', 'c'), ('_verify.spec.ts', 'D d', 'd')]
        left, cp = resume_split('X1', 'R1', tests, vd)
        chk('남은 시험 = c, d(목록 밖 끝난 시험은 보고서에 넣지 않음)', [t[2] for t in left] == ['c', 'd'])
        cj = json.load(open(cp, encoding='utf-8'))
        sp = {s_['title']: s_ for s_ in cj['suites'][0]['suites'][0]['specs']}
        chk('보고서 항목: 묶음 D 아래 a, b, b 결과 2개, 오류 문구 500자, 상태', set(sp) == {'a', 'b'} and [r['status'] for r in sp['b']['tests'][0]['results']] == ['failed', 'failed']
            and sp['b']['tests'][0]['results'][-1]['error']['message'] == 'boom' and len(sp['b']['tests'][0]['results'][0]['error']['message']) == 500)
        # 끊긴 프로세스 보고서(c interrupted, a passed) + 기록 보고서(a, b) + 이어 돈 보고서(c failed, d passed) → a 1, b 1, c 1, d 1
        rpt = lambda specs: {'suites': [{'title': '_verify.spec.ts', 'file': '_verify.spec.ts', 'specs': [], 'suites': [{'title': 'D', 'file': '_verify.spec.ts', 'specs': specs, 'suites': []}]}], 'stats': {'duration': 5}}
        spc = lambda t, *st: {'title': t, 'file': '_verify.spec.ts', 'tests': [{'results': [{'status': x} for x in st]}]}
        p0 = os.path.join(d, 'p0.json'); p2 = os.path.join(d, 'p2.json'); out = os.path.join(d, 'm.json')
        json.dump(rpt([spc('a', 'passed'), spc('c', 'interrupted')]), open(p0, 'w', encoding='utf-8'))
        json.dump(rpt([spc('c', 'failed', 'failed'), spc('d', 'failed', 'passed')]), open(p2, 'w', encoding='utf-8'))
        merge_reports([p0, cp, p2], out); m = json.load(open(out, encoding='utf-8'))
        got = []

        def walk(s_, f_=''):
            for x in s_.get('specs', []):
                got.append((x['title'], [r['status'] for r in x['tests'][0]['results']], bool(x.get('carried'))))
            for c in s_.get('suites', []):
                walk(c)
        for s_ in m['suites']:
            walk(s_)
        chk('합치기: 시험마다 1개, 뒤 보고서 우선, interrupted 버림', sorted(got) == [('a', ['passed'], True), ('b', ['failed', 'failed'], True), ('c', ['failed', 'failed'], False), ('d', ['failed', 'passed'], False)])
        chk('합치기 건수 다시 셈: expected 1, unexpected 2, flaky 1', m['stats']['expected'] == 1 and m['stats']['unexpected'] == 2 and m['stats']['flaky'] == 1 and m['stats']['duration'] == 10)
    finally:
        g['ROOT'] = root0; shutil.rmtree(d, ignore_errors=True)
    # 2026-11-27 개선안 20261127190519_VISION: 부하 조절 통계(작업자 1 → 2 → 3, 유지 사유)
    chk('작업자 시간 가중 평균: 1개 60초, 2개 60초, 3개 120초 = 2.25', worker_avg([(0, 1), (60, 2), (120, 3)], 240) == 2.25)
    chk('작업자 평균: 표본 없음, 구간 0초 = None', worker_avg([], 10) is None and worker_avg([(5, 1)], 5) is None)
    hh = {'hold_n': 0, 'hold_cpu_n': 0, 'hold_mem_n': 0}
    for c_, m_ in [(95.8, 3703), (79.5, 1204), (90.0, 1500), (None, None)]:
        hold_add(hh, c_, m_, 80.0, 3072)
    chk('유지 사유: CPU 이상 2, 메모리 미달 2(둘 다 1회 포함), 미측정은 전체에만 = 4', hh == {'hold_n': 4, 'hold_cpu_n': 2, 'hold_mem_n': 2})
    d = tempfile.mkdtemp()
    try:
        write_stats(d, dict({'set_max': 10, 'acct_n': 10, 'workers_max': 3, 'workers_avg': 2.25}, **hh))
        sj = json.load(open(os.path.join(d, STATS_NAME), encoding='utf-8'))
        chk('통계 파일 기록: e2e_shard_stats.json 칸', sj['workers_max'] == 3 and sj['set_max'] == 10 and sj['hold_mem_n'] == 2)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    # 2026-12-02 개선안 20261201204531_INC: 다른 화면 입장 대기 중 증원 멈춤. run() 을 가짜 시계, 가짜 Playwright, 가짜 부하로 돌림
    import contextlib, io, types
    d = tempfile.mkdtemp(); g = globals(); T0 = 1800000000.0
    names = ('time', 'ROOT', 'LOCK_DIR', '_pid_alive', 'subprocess', 'cfg_par', 'cfg_load', 'list_tests', 'kinds', 'predict_on', 'durations', 'take_accounts',
             'share_on', '_pump', 'merge_reports', 'rec_report', 'report_ok')
    keep = {k: g[k] for k in names}; st0 = dict(STATE); rv0 = sys.modules.get('run_verify')
    try:
        ld = os.path.join(d, 'lock'); os.makedirs(ld)
        tq = [('_verify.spec.ts', f'X 시험(A{i})', f'시험(A{i})') for i in range(1, 5)]
        ck = {'t': T0}; started = []; shards = []; alive = []; mem_now = [9000]

        def _mark(sid, at, pid=100, since=T0 - 60):
            with open(os.path.join(ld, f'_run.admitwait.{sid}.lock'), 'w', encoding='utf-8') as f:
                json.dump({'pid': pid, 'since': since, 'at': at}, f)

        def _sim(marks, job_sec, par=4):
            """marks(now) 가 표식을 다시 씀. 반환 = (작업자를 시작한 시각(초) 목록, 로그)"""
            for f in os.listdir(ld):
                os.remove(os.path.join(ld, f))
            ck['t'] = T0; started.clear(); shards.clear(); alive.clear()

            def _sleep(s):
                ck['t'] += s; marks(ck['t'])

            class _P:   # kill, terminate 없음 = 실행 중 작업자를 멈추면 오류
                stdout = None; returncode = 0

                def __init__(self, *a, **k):
                    self.t = ck['t']; started.append(int(ck['t'] - T0)); shards.append((os.path.basename((k.get('env') or {}).get('PLAYWRIGHT_JSON_OUTPUT_NAME') or '').replace('results_', '').replace('.json', ''), len(alive)))
                    alive.append(self)

                def _done(self):
                    if self in alive:
                        alive.remove(self)

                def poll(self):
                    if ck['t'] - self.t >= job_sec:
                        self._done(); return 0
                    return None

                def wait(self, timeout=None):
                    self._done(); return 0
            g.update(time=types.SimpleNamespace(time=lambda: ck['t'], sleep=_sleep, strftime=keep['time'].strftime, gmtime=keep['time'].gmtime),subprocess=types.SimpleNamespace(Popen=_P, PIPE=None, STDOUT=None), ROOT=d, LOCK_DIR=ld,
                     _pid_alive=lambda p: p != 999, cfg_par=lambda: par, cfg_load=lambda: (80.0, 3072, 20), list_tests=lambda *a: list(tq),
                     kinds=lambda m: {(t_[0], t_[2]): ('read' if '(A' in t_[2] else 'write') for t_ in tq},predict_on=lambda: False, durations=lambda m: {}, take_accounts=lambda e, n, tag: ['u1', 'u2', 'u3', 'u4'][:n],
                     share_on=lambda e: False, _pump=lambda *a: None, merge_reports=lambda *a: None, rec_report=lambda *a: None, report_ok=lambda p: {})
            sys.modules['run_verify'] = types.SimpleNamespace(load_now=lambda: (30.0, mem_now[0]))
            marks(T0); buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                run('SSP0005', {}, ['_verify.spec.ts'], [], os.path.join(d, 'out'), d)
            return list(started), buf.getvalue()
        free_s, o = _sim(lambda t_: None, 5000)
        chk('입장 대기 없음: 종전처럼 4개까지 늘림', len(free_s) == 4 and free_s[0] == 0 and free_s[-1] <= 120 and '입장 대기로' not in o)
        s_, o = _sim(lambda t_: _mark('SCP0028', t_), 1500)
        chk('입장 대기 있음: 작업자 1개면 늘리지 않음(둘째 일은 첫 일이 끝난 뒤 시작), 로그에 화면 ID', s_[:2] == [0, 1500] and '[부하 조절] SCP0028 입장 대기로 늘리지 않음' in o)
        s_, o = _sim(lambda t_: _mark('SCP0028', t_), 300)
        chk('작업자 0개: 표식이 있어도 1개 실행(빈자리는 채우지 않음)', s_ == [0, 300, 600, 900])
        s_, o = _sim(lambda t_: _mark('SCP0028', t_), 9000)
        chk('30분 초과: 처음 멈춘 뒤 1800초가 지나면 종전 기준으로 늘림', len(s_) == 4 and 1800 <= s_[1] - 20 <= 1815 and s_[-1] < 2000)
        s_, o = _sim(lambda t_: _mark('SCP0028', t_, pid=999), 5000)
        chk('죽은 주인 표식 무시', s_ == free_s and '입장 대기로' not in o)
        s_, o = _sim(lambda t_: _mark('SCP0028', T0 - 71), 5000)   # 늘리기를 처음 확인하는 20초에 91초
        chk('at 90초 초과 표식 무시', s_ == free_s and '입장 대기로' not in o)
        s_, o = _sim(lambda t_: _mark('SSP0005', t_), 5000)
        chk('자기 화면 표식 무시', s_ == free_s and '입장 대기로' not in o)
        s_, o = _sim(lambda t_: _mark('SCP0028', t_) if t_ < T0 + 200 else None, 5000)
        chk('표식 갱신이 멈추면 90초 뒤 늘림', len(s_) == 4 and 285 <= s_[1] <= 305)
        s_, o = _sim(lambda t_: (_mark('SCP0028', t_), _mark('SSP0014', t_) if t_ >= T0 + 1000 else None), 9000)
        chk('30분은 표식마다 셈: 뒤에 온 표식은 그 표식을 처음 본 때부터 30분', len(s_) == 4 and 2800 <= s_[1] <= 2830)
        # 2026-12-03 개선안 20261202174934_SELF(R346): 차례 단계 언어 줄 = 여유 메모리 기준을 넘을 때만 업무 데이터 줄과 같이 시작
        tq.extend([('_verify.spec.ts', 'X 저장', '저장'), ('_verify.spec.ts', 'X 언어', '언어')])
        vd5 = os.path.join(d, 'Doc', 'verify', 'SSP0005'); os.makedirs(vd5, exist_ok=True)
        with open(os.path.join(vd5, 'e2e_test_kind.jsonl'), 'w', encoding='utf-8') as f:
            f.write(json.dumps({'file': '_verify.spec.ts', 'title': '언어', 'phase': 'serial', 'write': True, 'urls': ['/api/user/session/lang-cd']}, ensure_ascii=False) + '\n')
        sj_ = lambda: json.load(open(os.path.join(d, 'out', STATS_NAME), encoding='utf-8')).get('seq_workers')
        w_mb_, res_ = cfg_mem(); need_ = max(3072, res_) + w_mb_
        mem_now[0] = need_; _sim(lambda t_: None, 300)
        sh_ = dict(shards)
        chk('S5 메모리 기준 이상: 언어 줄을 업무 데이터 줄과 같이 시작(동시 2), 통계 seq_workers 2', sh_.get('serial') == 0 and sh_.get('serial_lang') == 1 and sj_() == 2)
        mem_now[0] = need_ - 1; s_, o = _sim(lambda t_: None, 300)
        sh_ = dict(shards)
        chk('S5 메모리 모자람: 업무 데이터 줄이 끝난 뒤 언어 줄 시작(동시 1), 통계 seq_workers 1, 로그', sh_.get('serial') == 0 and sh_.get('serial_lang') == 0
            and [x[0] for x in shards][-2:] == ['serial', 'serial_lang'] and sj_() == 1 and '언어 줄 1개는 업무 데이터 줄이 끝난 뒤 시작' in o)
        mem_now[0] = 9000; del tq[4:]; os.remove(os.path.join(vd5, 'e2e_test_kind.jsonl'))
        for f in os.listdir(ld):
            os.remove(os.path.join(ld, f))
        ck['t'] = T0; _mark('SCP0028', T0 - 90); _mark('SSP0014', T0 - 91); _mark('SCP0005', 'x')
        with open(os.path.join(ld, '_run.admitwait.SSP0020.lock'), 'w', encoding='utf-8') as f:
            f.write('{')
        chk('표식 경계: 90초는 유효, 91초와 깨진 표식은 무시', [w[0] for w in admit_waiters('SSP0005')] == ['SCP0028'])
    finally:
        g.update(keep); STATE.clear(); STATE.update(st0); shutil.rmtree(d, ignore_errors=True)
        if rv0 is None:
            sys.modules.pop('run_verify', None)
        else:
            sys.modules['run_verify'] = rv0
    # 2026-11-29 처음 보는 시험 예측
    A = ('_verify.spec.ts', 'a'); W = ('_verify.spec.ts', 'w'); S1 = ('_verify.spec.ts', '문서 시나리오 1/4')
    chk('예측: 다른 화면 2개 전부 읽기 = 동시 실행', predict_read(A, {}, [{A: 'read'}, {A: 'read'}]))
    chk('예측 안 함: 다른 화면 1개, 쓰기 섞임, 기록 없음', not predict_read(A, {}, [{A: 'read'}]) and not predict_read(A, {}, [{A: 'read'}, {A: 'read'}, {A: 'write'}]) and not predict_read(A, {}, []))
    chk('예측 안 함: 이 화면 기록이 있으면 그 값(쓰기)', not predict_read(W, {W: 'write'}, [{W: 'read'}, {W: 'read'}]))
    chk('예측: 나눈 시험은 나누기 전 기록이 있을 때만', predict_read(S1, {('_verify.spec.ts', '문서 시나리오'): 'write'}, []) and not predict_read(S1, {}, []))
    # 2026-12-01 VMO 20261130233509_VISION_2: 언어 시나리오 시험 = 쓰기
    LG = ('_verify.spec.ts', '문서 시나리오 언어'); d = tempfile.mkdtemp(); g = globals(); root0 = g['ROOT']
    try:
        g['ROOT'] = d; vd = os.path.join(d, 'Doc', 'verify', 'X2'); os.makedirs(vd)
        chk('문서 시나리오 언어 = 쓰기: 기록 없음이면 읽기 아님, 예측 안 함', kinds('X2').get(LG) != 'read' and not predict_read(LG, {}, [{LG: 'read'}, {LG: 'read'}]) and not predict_read(LG, {('_verify.spec.ts', '문서 시나리오'): 'read'}, []))
        with open(os.path.join(vd, 'e2e_test_kind.jsonl'), 'w', encoding='utf-8') as f:
            for t_ in (LG[1], S1[1]):
                f.write(json.dumps({'file': LG[0], 'title': t_, 'phase': 'serial', 'write': False, 'urls': []}, ensure_ascii=False) + '\n')
        kx = kinds('X2')
        chk('문서 시나리오 언어 = 쓰기: 읽기 기록에서도 쓰기, 1/4 은 기록대로 읽기', kx.get(LG) == 'write' and kx.get(S1) == 'read')
    finally:
        g['ROOT'] = root0; shutil.rmtree(d, ignore_errors=True)
    try:
        vs = open(os.path.join(ROOT, 'Doc', 'e2e', 'specs', '_verify.spec.ts'), encoding='utf-8').read()
    except OSError:
        vs = ''
    chk('스펙의 언어 시험 제목 = WRITE_TITLES', 'test(`문서 시나리오 ${scnTitle(SK)}`' in vs and re.findall(r"const scnTitle = .*\? '([^']+)' :", vs) == [t_.split(' ')[-1] for t_ in WRITE_TITLES])
    # 2026-11-29 D2 세션 공유 대상
    sj =[('f.ts', 'D p', 'p'), ('f.ts', 'D q', 'q'), ('f.ts', 'D w', 'w'), ('f.ts', 'D n', 'n'), ('f.ts', 'D x', '언어 전환(I2)'), ('f.ts', 'D o', 'o')]
    sk = {('f.ts', 'p'): 'read', ('f.ts', 'q'): 'read', ('f.ts', 'w'): 'write', ('f.ts', '언어 전환(I2)'): 'read', ('f.ts', 'o'): 'read'}
    chk('세션 공유: 읽기 기록만, 쓰기·처음 보는 시험·언어 시험·차이 난 시험은 뺌', share_tests(sj, sk, {'o'}) == [('f.ts', 'D p'), ('f.ts', 'D q')])
    chk('세션 공유: 대상 1개면 종전 방식', share_tests(sj[:1], sk, set()) == [])
    chk('세션 공유: 녹화면 끔', share_on({'E2E_VIEW': 'record'}) is False)
    pt = [('f.ts', 'D p', 'p'), ('f.ts', 'D q', 'q'), ('f.ts', 'D r', 'r')]
    chk('예측 다시 돌림: 실패 q, 기록 없는 r', [t[2] for t in predict_redo(pt, {('f.ts', 'p'), ('f.ts', 'q')}, {('f.ts', 'p'): True, ('f.ts', 'q'): False, ('f.ts', 'r'): True})] == ['q', 'r'])
    dd = tempfile.mkdtemp()
    try:
        json.dump({'suites': [{'file': 'x/f.ts', 'suites': [{'title': 'D', 'specs': [{'title': 'p', 'ok': True}, {'title': 'q', 'ok': False}]}]}]}, open(os.path.join(dd, 'r.json'), 'w', encoding='utf-8'))
        chk('보고서 통과 읽기: 파일 이름 물려받음, 없는 파일 무시', report_ok([os.path.join(dd, 'r.json'), os.path.join(dd, 'none.json')]) == {('f.ts', 'p'): True, ('f.ts', 'q'): False})
    finally:
        shutil.rmtree(dd, ignore_errors=True)
    # 2026-11-29 부하 기록(30초 표본): 가짜 표본기로 행 기록, 단계·작업자 칸, 미측정 표본, 요약, 끔, 이어 쓰기
    d = tempfile.mkdtemp(); st0 = dict(STATE)
    try:
        seq = [{'cpu': 95.8, 'mem': 1204, 'claude_n': 26, 'claude_mb': 4531, 'node_n': 3, 'node_mb': 850, 'browser_n': 12, 'browser_mb': 502, 'java_n': 4, 'java_mb': 3419}, None,
               {'cpu': 58.7, 'mem': 3703, 'claude_n': 20, 'claude_mb': 3000, 'node_n': 2, 'node_mb': 400, 'browser_n': 6, 'browser_mb': 300, 'java_n': 4, 'java_mb': 3400}]
        it = iter(seq + [None] * 50)
        STATE.update(phase='읽기', workers=3)
        ls = LoadSampler(d, sec=1, sampler=lambda: next(it), mem_min=3072).start(); time.sleep(2.6); sm = ls.stop()
        rr = list(csv.DictReader(open(os.path.join(d, 'e2e', LOAD_NAME), encoding='utf-8-sig')))
        chk('부하 기록: 표본 3개 이상 · 칸 순서 · 단계·작업자 칸', len(rr) >= 3 and list(rr[0]) == LOAD_COLS and rr[0]['phase'] == '읽기' and rr[0]['workers'] == '3' and rr[0]['claude_n'] == '26')
        chk('부하 기록: 실패 표본 = 빈 칸(미측정)', rr[1]['cpu'] == '' and rr[1]['mem_free_mb'] == '')
        chk('부하 요약: 미측정 제외 CPU 중앙값·최대, 메모리 최소·기준 미만 수, claude 최대', '최대 95.8%' in sm and '최소 1204MB' in sm and '3072MB 미만 표본 1개' in sm and 'claude 최대 26개 4531MB' in sm and f'미측정 {len(rr) - 2}개' in sm)
        chk('부하 요약: 측정값 없음 = 미측정', '미측정' in load_summary([load_row(None, '차례', 1, 'x')], 3072, 30))
        chk('부하 기록 끔(0초) = 스레드 없음, 파일 없음', LoadSampler(os.path.join(d, 'off'), sec=0).start().stop() is None and not os.path.exists(os.path.join(d, 'off', 'e2e', LOAD_NAME)))
        it2 = iter([seq[0]] + [None] * 50)
        LoadSampler(d, sec=1, sampler=lambda: next(it2), append=True, mem_min=3072).start().stop()
        rr2 = list(csv.DictReader(open(os.path.join(d, 'e2e', LOAD_NAME), encoding='utf-8-sig')))
        chk('부하 기록 이어 쓰기(재개): 머리글 1번, 행 더함', len(rr2) == len(rr) + 1 and list(rr2[0]) == LOAD_COLS)
        # 2026-12-01 VMO 20261130182303_SELF: DB 정지 표본
        chk('DB 칸: java_mb 다음 3칸 순서', DB_COLS == ['db_wait_n', 'db_logsw_n', 'db_ms'] and LOAD_COLS[:13][-1] == 'java_mb')

        class _Cur:
            def __init__(self, cx): self.cx = cx
            def __enter__(self): return self
            def __exit__(self, *a): return False
            def execute(self, q):
                self.cx.n += 1
                if self.cx.n == 2:
                    raise RuntimeError('call timeout')
            def fetchone(self): return (7, 5 if self.cx.n == 1 else 0)

        class _Cx:
            n = 0; shut = False
            def cursor(self): return _Cur(self)
            def close(self): self.shut = True
        opened = []

        def _ok():
            opened.append(_Cx()); return opened[-1]

        def _bad():
            raise OSError('no db')

        def _mk(conn):
            def f():
                x = DbSampler(conn); time.sleep(0.2); return x
            return f
        rows_of = lambda dd_: list(csv.DictReader(open(os.path.join(dd_, 'e2e', LOAD_NAME), encoding='utf-8-sig')))
        d1 = os.path.join(d, 'db1'); fk = lambda: dict(seq[0])
        ls = LoadSampler(d1, sec=1, sampler=fk, mem_min=3072, db=_mk(_ok)).start(); time.sleep(2.6); sm = ls.stop(); time.sleep(0.2); q = rows_of(d1)
        chk('DB 칸 값: 첫 표본 7/5, 접속 1번만, 끝나면 닫음', q[0]['db_wait_n'] == '7' and q[0]['db_logsw_n'] == '5' and q[0]['db_ms'] != '' and len(opened) == 1 and opened[0].shut)
        chk('DB 조회 실패 = 빈 칸이고 표본 계속', q[1]['db_wait_n'] == '' and q[1]['cpu'] == '95.8' and len(q) >= 3 and q[2]['db_wait_n'] == '7')
        chk('부하 요약: DB 정지 표본 1개(최대 5세션)', 'DB 정지 표본 1개(최대 5세션' in sm)
        d2 = os.path.join(d, 'db2'); ls = LoadSampler(d2, sec=1, sampler=fk, mem_min=3072, db=_mk(_bad)).start(); time.sleep(1.6); sm = ls.stop(); q = rows_of(d2)
        chk('DB 접속 실패 = 빈 칸이고 표본 계속, 요약 DB 정지 미측정', len(q) >= 2 and all(x['db_ms'] == '' and x['cpu'] == '95.8' for x in q) and 'DB 정지 미측정' in sm)
        chk('가짜 표본기(기본) = DB 접속 안 함', LoadSampler(d2, sec=1, sampler=fk).mk_db is None and LoadSampler(d2, sec=1).mk_db is DbSampler)
        d3 = os.path.join(d, 'db3'); os.makedirs(os.path.join(d3, 'e2e')); old_h = ','.join(LOAD_COLS[:13])
        with open(os.path.join(d3, 'e2e', LOAD_NAME), 'w', encoding='utf-8-sig', newline='') as f:
            f.write(old_h + '\r\n' + ','.join(['x'] * 13) + '\r\n')
        LoadSampler(d3, sec=1, sampler=fk, append=True, mem_min=3072).start().stop(); q = rows_of(d3)
        mv = [x for x in os.listdir(os.path.join(d3, 'e2e')) if re.fullmatch(r'load_samples_\d{8}_\d{6}\.csv', x)]
        chk('옛 머리글 파일에 이어 쓰기 = 옮기고 새로 씀', len(mv) == 1 and old_h in open(os.path.join(d3, 'e2e', mv[0]), encoding='utf-8-sig').read() and list(q[0]) == LOAD_COLS and len(q) == 1)
        # 2026-12-01 VMO 20261201013552_SELF: 총 메모리, 4종 밖 상위 프로그램
        chk('메모리 칸: LOAD_COLS 맨 끝 2칸, 4종 칸 순서 그대로', LOAD_COLS[-2:] == ['mem_total_mb', 'other_top'] and LOAD_COLS[5:13] == ['claude_n', 'claude_mb', 'node_n', 'node_mb', 'browser_n', 'browser_mb', 'java_n', 'java_mb'])
        d4 = os.path.join(d, 'mem1'); it4 = iter([{**seq[0], 'mem_total_mb': 32327, 'other_top': 'Code:3284;Memory Compression:3349'}] + [dict(seq[0])] * 50)
        ls = LoadSampler(d4, sec=1, sampler=lambda: next(it4), mem_min=3072).start(); time.sleep(1.6); ls.stop(); q = rows_of(d4)
        chk('메모리 칸 값 기록, 조회 실패 = 빈 칸이고 표본 계속', q[0]['mem_total_mb'] == '32327' and q[0]['other_top'] == 'Code:3284;Memory Compression:3349' and len(q) >= 2 and q[1]['mem_total_mb'] == q[1]['other_top'] == '' and q[1]['cpu'] == '95.8')
        d5 = os.path.join(d, 'mem3'); os.makedirs(os.path.join(d5, 'e2e')); old16 = ','.join(LOAD_COLS[:16])
        with open(os.path.join(d5, 'e2e', LOAD_NAME), 'w', encoding='utf-8-sig', newline='') as f:
            f.write(old16 + '\r\n' + ','.join(['x'] * 16) + '\r\n')
        LoadSampler(d5, sec=1, sampler=fk, append=True, mem_min=3072).start().stop(); q = rows_of(d5)
        mv = [x for x in os.listdir(os.path.join(d5, 'e2e')) if re.fullmatch(r'load_samples_\d{8}_\d{6}\.csv', x)]
        chk('새 칸 없는 옛 머리글(16칸)에 이어 쓰기 = 옮기고 새로 씀', len(mv) == 1 and list(q[0]) == LOAD_COLS and len(q) == 1)
        chk('부하 측정 명령: 이름으로 묶은 상위 5개, 명령줄과 창 제목 없음', all(x in _PS_LOAD for x in ('Group-Object ProcessName', '-First 5', 'TotalVisibleMemorySize')) and not re.search(r'CommandLine|MainWindowTitle', _PS_LOAD))
        chk('부하 측정 명령: 프로세스 묶음 4종 · CPU 성능 카운터', all(x in _PS_LOAD for x in ("'claude'", "'node'", "'chrome'", "'java'", 'Processor(_Total)')))
    finally:
        STATE.clear(); STATE.update(st0); shutil.rmtree(d, ignore_errors=True)
    print('ALL PASS' if ok else 'SOME FAIL'); return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(selftest() if '--selftest' in sys.argv else 0)
