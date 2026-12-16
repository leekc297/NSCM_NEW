#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""vibe_ctx.py : 프로젝트 맥락 해석기 Python 판 (VM 멀티 프로젝트 P1, 개선안 20261202133645_SELF, 2026-12-02)

플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.5절. tools/VibeManager/vibe-ctx.js 와 같은 순서, 같은 값.
P1 에서는 어떤 도구도 이 파일을 import 하지 않음(연결은 P4).

프로젝트 고르는 순서(vibe-ctx.js pickRoot 와 같음)
  1) 환경변수 VIBE_PROJECT (프로젝트 폴더, vibe/project.json 파일 경로, 또는 프로젝트 목록의 id). 창마다 다른 프로젝트는 이 값으로 고름(결정 D6)
  2) VS Code 설정 vibeManager.projectRoot
  3) 작업 폴더(없으면 현재 폴더)에서 위로 올라가며 vibe/project.json 찾기
  4) 없으면 NSCM 종전 계산(extension.js 57~66줄 findRoot)
  프로젝트 목록 ~/.vibe-manager/projects.json 은 VIBE_PROJECT 의 id 를 루트로 바꿀 때만 읽음. 목록의 selected 는 해석에 쓰지 않음(개선안 20261202171744_SELF)

VS Code 설정 읽기 대체(Doc/vm_multi_project/p0/p0_paths.js 58~67줄 방식)
  작업 폴더 .vscode/settings.json → 사용자 %APPDATA%/Code/User/settings.json → VM package.json 기본값
  작업 폴더를 주지 않으면 설정 파일만 현재 폴더 기준으로 읽고, 루트 고르기에는 작업 폴더 없음으로 넘김(vibe-ctx.js 와 같음)

경량 진입 함수(개선안 20261202234719_SELF, 2026-12-03)
  project_root, tools_root, harness_file, load_harness, screen_id_rule
  순서 = VIBE_PROJECT → 현재 폴더에서 위로 vibe/project.json → 이 파일 위치에서 위로 vibe/project.json → 종전 계산(REPO)
  VS Code 설정과 package.json 은 읽지 않음. 값은 한 프로세스 안에서 기억(VIBE_PROJECT 값, 현재 폴더가 같을 때)
  찾은 루트가 REPO 와 같은 폴더면 REPO 글자를 그대로 돌려줌(종전 ROOT 와 같은 글자)

도구 머리 3줄 표준(tools/Harness 안 도구. 다른 폴더 도구는 첫 줄 앞에 sys.path.insert(0, <tools/Harness 경로>))
  try:
      from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
  except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
  import 실패, 계산 실패 때 종전 계산으로 돌아감

사용
  python tools/Harness/vibe_ctx.py --json [--ws <폴더>]... [--ext <확장 폴더>] [--cwd <폴더>]
  python tools/Harness/vibe_ctx.py --selftest
  python tools/Harness/vibe_ctx.py --bench   (경량 함수 1,000회 소요)
"""
import csv
import json
import os
import re
import sys

PROJECT_FILE = os.path.join('vibe', 'project.json')
LEGACY_LAYOUT = 'legacy-in-repo'
# 이 파일 기준 저장소 루트(tools/Harness 의 2단계 위)
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
VM_DIR = os.path.join(REPO, 'tools', 'VibeManager')
PATH_KEYS = ['root', 'toolsDir', 'harnessDir', 'outDir', 'tobeDir', 'tobeOutDir', 'rulesDir', 'gapDir', 'genDir',
             'vibeDir', 'extDir', 'promptsDir', 'dbconnDir', 'reconDir', 'e2eDir', 'dbOutDir', 'reconOutDir',
             'e2eOutDir', 'goldenDir', 'checklistDir']

_WIN = sys.platform == 'win32'


# ── Node path 모듈과 같은 동작 ──
def _is_abs(p):
    """Node path.isAbsolute. Windows 는 '/x', '\\x', 'C:\\x', 'C:/x' 가 절대 경로"""
    if not p:
        return False
    if _WIN:
        return bool(re.match(r'^([A-Za-z]:)?[\\/]', p))
    return p.startswith('/')


def _join(*parts):
    """Node path.join = 이어 붙인 뒤 정규화(구분자 통일, '..' 처리)"""
    parts = [p for p in parts if p]
    if not parts:
        return '.'
    sep = '\\' if _WIN else '/'
    return os.path.normpath(sep.join(parts))


def _resolve(p):
    return os.path.abspath(p)


def norm_drive(p):
    """extension.js 253줄과 같은 식"""
    if isinstance(p, str):
        return re.sub(r'^([a-z]):', lambda m: m.group(1).upper() + ':', p)
    return p


def _read_json(file):
    with open(file, 'r', encoding='utf-8-sig') as f:
        return json.load(f)


def read_jsonc(file):
    """p0_paths.js readJsonc 와 같음. 문자열 밖 // 주석, /* */ 주석, 끝 쉼표 제거. 실패 = None"""
    try:
        with open(file, 'r', encoding='utf-8-sig') as f:
            t = f.read()
    except OSError:
        return None
    o = []
    q = False
    i = 0
    n = len(t)
    while i < n:
        ch = t[i]
        if q:
            o.append(ch)
            if ch == '\\':
                o.append(t[i + 1] if i + 1 < n else '')
                i += 1
            elif ch == '"':
                q = False
            i += 1
            continue
        if ch == '"':
            q = True
            o.append(ch)
            i += 1
            continue
        if ch == '/' and i + 1 < n and t[i + 1] == '/':
            while i < n and t[i] != '\n':
                i += 1
            o.append('\n')
            i += 1
            continue
        if ch == '/' and i + 1 < n and t[i + 1] == '*':
            i += 2
            while i < n and not (t[i] == '*' and i + 1 < n and t[i + 1] == '/'):
                i += 1
            i += 2
            continue
        o.append(ch)
        i += 1
    s = re.sub(r',(\s*[}\]])', r'\1', ''.join(o))
    try:
        return json.loads(s)
    except ValueError:
        return None


# ── 설정 읽기(VS Code getConfiguration 대체) ──
def _vm_package(ext_dir=None):
    for d in ([ext_dir] if ext_dir else []) + [VM_DIR]:
        f = os.path.join(d, 'package.json')
        if os.path.isfile(f):
            try:
                return _read_json(f)
            except (OSError, ValueError):
                continue
    return {}


def _pkg_defaults(pkg):
    conf = (pkg.get('contributes') or {}).get('configuration') or []
    if isinstance(conf, dict):
        conf = [conf]
    props = {}
    for x in conf:
        props.update((x or {}).get('properties') or {})
    return props


def extension_path(pkg=None, home=None):
    """p0_paths.js 72~78줄. 설치 폴더 ~/.vscode/extensions/<publisher>.<name>-<version>, 없으면 tools/VibeManager"""
    pkg = pkg if pkg is not None else _vm_package()
    if pkg.get('publisher') and pkg.get('name') and pkg.get('version'):
        want = ('%s.%s-%s' % (pkg['publisher'], pkg['name'], pkg['version'])).lower()
        base = os.path.join(home or os.path.expanduser('~'), '.vscode', 'extensions')
        try:
            for d in os.listdir(base):
                if d.lower() == want:
                    return os.path.join(base, d)
        except OSError:
            pass
    return VM_DIR


class SettingsCfg(object):
    """작업 폴더 .vscode/settings.json → 사용자 settings.json → package.json 기본값. sources 에 키별 출처"""

    def __init__(self, ws_folders=None, user_settings_file=None, pkg=None):
        self.ws = [{'file': os.path.join(f, '.vscode', 'settings.json'),
                    'data': read_jsonc(os.path.join(f, '.vscode', 'settings.json')) or {}} for f in (ws_folders or [])]
        if user_settings_file is None:
            user_settings_file = os.path.join(os.environ.get('APPDATA') or os.path.join(os.path.expanduser('~'), '.config'),
                                              'Code', 'User', 'settings.json')
        self.user_file = user_settings_file
        self.user = read_jsonc(user_settings_file) or {}
        self.props = _pkg_defaults(pkg if pkg is not None else _vm_package())
        self.sources = {}

    def get(self, key):
        k = 'vibeManager.' + key
        for w in self.ws:
            if k in w['data']:
                self.sources[key] = 'workspace:' + w['file']
                return w['data'][k]
        if k in self.user:
            self.sources[key] = 'user:' + self.user_file
            return self.user[k]
        p = self.props.get(k)
        if isinstance(p, dict) and 'default' in p:
            self.sources[key] = 'package.json default'
            return p['default']
        self.sources[key] = 'unset'
        return None


def _cfg_getter(cfg):
    """cfg = get(key) 메서드가 있는 객체(dict 포함), 또는 (key) -> 값 함수"""
    if cfg is None:
        return lambda k: None
    if hasattr(cfg, 'get') and callable(cfg.get):
        return lambda k: cfg.get(k)
    if callable(cfg):
        return cfg
    return lambda k: None


def _s(v):
    return v.strip() if isinstance(v, str) else ''


# ── project.json, 프로젝트 목록 ──
def load_project(root):
    """없으면 None, 구문 오류면 {'file', 'error'}"""
    if not root:
        return None
    file = _join(root, PROJECT_FILE)
    if not os.path.isfile(file):
        return None
    try:
        return {'file': file, 'data': _read_json(file)}
    except (OSError, ValueError) as e:
        return {'file': file, 'error': str(e)}


def find_up(start):
    if not start:
        return ''
    d = _resolve(start)
    while True:
        if os.path.exists(_join(d, PROJECT_FILE)):
            return d
        up = os.path.dirname(d)
        if up == d:
            return ''
        d = up


def registry_file(home=None):
    return os.path.join(home or os.path.expanduser('~'), '.vibe-manager', 'projects.json')


def read_registry(home=None):
    f = registry_file(home)
    if not os.path.exists(f):
        return None
    try:
        return {'file': f, 'data': _read_json(f) or {}}
    except (OSError, ValueError) as e:
        return {'file': f, 'error': str(e)}


def registry_root(reg, id_or_sel):
    if not reg or not reg.get('data') or id_or_sel is None:
        return ''
    if isinstance(id_or_sel, dict):
        return id_or_sel.get('root') or id_or_sel.get('path') or ''
    ps = reg['data'].get('projects') if isinstance(reg['data'], dict) else None
    if isinstance(ps, list):
        for p in ps:
            if isinstance(p, dict) and p.get('id') == id_or_sel:
                return p.get('root') or p.get('path') or ''
    elif isinstance(ps, dict) and ps.get(id_or_sel) is not None:
        h = ps[id_or_sel]
        return h if isinstance(h, str) else (h.get('root') or h.get('path') or '')
    return ''


def _root_from_env_value(v, reg):
    s = str(v or '').strip()
    if not s:
        return ''
    if os.path.exists(s):
        r = _resolve(s)
        if re.search(r'\.json$', r, re.I):
            vibe = os.path.dirname(r)
            return os.path.dirname(vibe) if os.path.basename(vibe).lower() == 'vibe' else vibe
        return r
    return registry_root(reg, s)


def legacy_root(get, ws, platform=None, home=None):
    """extension.js 57~66줄 findRoot 와 같은 식"""
    root = _s(get('projectRoot'))
    if root and os.path.exists(root):
        return root
    for f in ws:
        if os.path.exists(_join(f, get('toolsDir') or 'tools/AsisFacts')):
            return f
    for f in ws:
        d = f
        for _ in range(3):
            if os.path.exists(_join(d, 'tools', 'AsisFacts')):
                return d
            d = os.path.dirname(d)
    platform = platform or sys.platform
    default = 'C:\\Projects\\NSCM' if platform == 'win32' else _join(home or '', 'Projects', 'NSCM')
    return default if os.path.exists(default) else (ws[0] if ws else '')


def doc_paths_local(root):
    """workbench.js 320~324줄 docPaths 사본"""
    h = {}
    try:
        h = _read_json(os.path.join(root, 'tools', 'Harness', 'harness.json')) or {}
    except (OSError, ValueError):
        pass
    rel = ((h.get('paths') or {}).get('checklistDir')) or h.get('checklistDir') or 'Doc/UI_CHECKLIST'
    return {'checklist': rel if _is_abs(rel) else _join(root, rel)}


def pick_root(cfg=None, workspace_folders=None, env=None, cwd=None, home=None, platform=None, registry_home=None):
    get = _cfg_getter(cfg)
    env = os.environ if env is None else env
    warnings = []
    ws = [f for f in (workspace_folders or []) if f]
    home = home or os.path.expanduser('~')
    # 목록은 VIBE_PROJECT 가 있을 때만 읽음(id → 루트 변환용)
    reg = read_registry(registry_home or home) if env.get('VIBE_PROJECT') else None
    if reg and reg.get('error'):
        warnings.append('VM 프로젝트 목록 읽기 실패: %s %s' % (reg['file'], reg['error']))
    ok_reg = reg if reg and not reg.get('error') else None

    def take(root, source):
        pj = load_project(root)
        if pj and pj.get('error'):
            warnings.append('project.json 구문 오류, 종전 계산으로 진행: %s %s' % (pj['file'], pj['error']))
            return None
        return {'root': root, 'source': source, 'projectFile': pj['file'] if pj else '', 'project': pj['data'] if pj else None}

    hit = None
    # 1) VIBE_PROJECT
    if env.get('VIBE_PROJECT'):
        r = _root_from_env_value(env.get('VIBE_PROJECT'), ok_reg)
        if r and os.path.exists(r):
            hit = take(r, 'env:VIBE_PROJECT')
        else:
            warnings.append('VIBE_PROJECT 값의 폴더 없음: %s' % env.get('VIBE_PROJECT'))
    # 2) projectRoot 설정
    if not hit:
        pr = _s(get('projectRoot'))
        if pr and os.path.exists(pr):
            hit = take(pr, 'setting:projectRoot')
    # 3) 위로 올라가며 vibe/project.json
    if not hit:
        for s in (ws if ws else [cwd or os.getcwd()]):
            r = find_up(s)
            if r:
                hit = take(r, 'walkup')
                if hit:
                    break
    # 4) 종전 계산
    if not hit:
        r = legacy_root(get, ws, platform, home)
        pj = load_project(r)
        good = pj and not pj.get('error')
        hit = {'root': r, 'source': 'legacy', 'projectFile': pj['file'] if good else '', 'project': pj['data'] if good else None}
    hit['warnings'] = warnings
    return hit


# ── 신규 프로젝트 단계 분기(개선안 20261205161947_SELF, 플랜 3.8.2. vibe-ctx.js stagesOf, stageApplies 와 같은 키·값) ──
NEW_KINDS = ('greenfield', 'generative')
STAGE_COUNT = 10
STAGE_NOT_NEW = {2: '신규 프로젝트, 플랜 3.8.2'}


def stages_of(kind):
    """단계 1~10 의 {'applies', 'reason'}. 키 = 문자열 '1'~'10'. 신규(greenfield, generative) 단계 2 = 대상 아님"""
    o = {}
    for n in range(1, STAGE_COUNT + 1):
        why = STAGE_NOT_NEW.get(n, '') if kind in NEW_KINDS else ''
        o[str(n)] = {'applies': not why, 'reason': why}
    return o


# 화면 단위 신규 방식(개선안 20261205164437_SELF, 플랜 3.8.4. vibe-ctx.js isGreenfieldScreen 과 같은 식)
#   전환 프로젝트 안 신규 화면 = project.json screens.greenfield 목록, 또는 요구 원장 screens.csv 의 확정 행 중 kind greenfield
#   확정 전 행(초안, 미해결)은 쓰지 않음. ctx 에 root 가 없으면 screens.greenfield 목록만 봄
STAGE_NOT_NEW_SCREEN = {'2': '전환 프로젝트의 신규 화면, 플랜 3.8.4'}


def spec_ledger_dir_of(root, pj):
    """요구 원장 폴더 = paths.specLedger, 없으면 <doc>/spec. pj = project.json 내용 또는 resolve()['project']"""
    ps = pj.get('paths') if isinstance(pj.get('paths'), dict) else {}
    legacy = (pj.get('layout') or LEGACY_LAYOUT) == LEGACY_LAYOUT
    rel = ps.get('specLedger') or _join('Doc' if legacy else (ps.get('doc') or 'Doc'), 'spec')
    return rel if _is_abs(rel) else _join(root, rel)


def _screen_key(v):
    return str('' if v is None else v).strip().upper()


def is_greenfield_screen(ctx, screen_id):
    """화면 단위 신규 여부. 대소문자 구분 없음. 원장 파일 없음, 읽기 실패 = 목록만으로 판정"""
    sid = _screen_key(screen_id)
    ctx = ctx or {}
    pj = ctx.get('project') if isinstance(ctx.get('project'), dict) else {}
    if not sid:
        return False
    screens = pj.get('screens') if isinstance(pj.get('screens'), dict) else {}
    if any(_screen_key(s) == sid for s in _str_list(screens.get('greenfield'))):
        return True
    if not ctx.get('root'):
        return False
    try:
        with open(_join(spec_ledger_dir_of(ctx['root'], pj), 'screens.csv'), encoding='utf-8-sig', newline='') as f:
            rows = list(csv.DictReader(f))
    except (OSError, ValueError, csv.Error):
        return False
    return any(_screen_key(r.get('screen_id')) == sid and (r.get('kind') or '').strip() == 'greenfield'
               and (r.get('row_status') or '').strip() == '확정' for r in rows)


def stage_applies(ctx, stage, screen_id=None):
    """단계 적용 여부. ctx = resolve() 결과 또는 {'root', 'project': project.json 내용}. 모르는 단계 = 적용
    screen_id 를 주면 전환 프로젝트 안 신규 화면은 단계 2 대상 아님. 주지 않으면 프로젝트 kind 만 봄"""
    pj = (ctx or {}).get('project') if isinstance((ctx or {}).get('project'), dict) else {}
    st = pj.get('stages') if isinstance(pj.get('stages'), dict) else stages_of(pj.get('kind') or 'conversion')
    r = st.get(str(stage)) or {'applies': True, 'reason': ''}
    why = STAGE_NOT_NEW_SCREEN.get(str(stage))
    if r.get('applies') and why and is_greenfield_screen(ctx, screen_id):
        return {'applies': False, 'reason': why}
    return r


_MODEL_TIERS = ['fable', 'opus', 'sonnet', 'haiku']


def default_model(claude_model_set, model_list):
    """model-list.js defaultModel 과 같음(R492). 설정값이 있으면 그 값, 비면 목록의 최상위 Opus(등급 → 버전 높은 순 → 출시일 최근 순), 목록에 없으면 'opus'"""
    v = str(claude_model_set or '').strip()
    if v:
        return v
    hits = []
    for i, x in enumerate(model_list if isinstance(model_list, list) else []):
        mid = x.get('id') if isinstance(x, dict) else None
        if not mid:
            continue
        t = str(mid).lower().split('-')
        if t[0] != 'claude' or next((s for s in t if s in _MODEL_TIERS), None) != 'opus':
            continue
        hits.append(([int(s) for s in t if re.fullmatch(r'\d{1,2}', s)], str(x.get('created_at') or ''), i, str(mid)))
    if not hits:
        return 'opus'
    best = hits[0]  # 버전 높은 쪽(짧은 쪽 0 채움) → 같으면 출시일 최근 → 같으면 앞 항목
    for h in hits[1:]:
        n = max(len(h[0]), len(best[0]))
        a = h[0] + [0] * (n - len(h[0]))
        b = best[0] + [0] * (n - len(best[0]))
        if a != b:
            if a > b:
                best = h
        elif h[1] > best[1]:
            best = h
    return best[3]


def resolve(cfg=None, workspace_folders=None, extension_path=None, doc_paths=None, resolve_claude=None,
            env=None, cwd=None, home=None, platform=None, registry_home=None):
    """vibe-ctx.js resolve 와 같은 33키 + project. cfg 를 주지 않으면 SettingsCfg(작업 폴더 또는 현재 폴더 기준)"""
    if cfg is None:
        cfg = SettingsCfg(workspace_folders or [cwd or os.getcwd()])
    get = _cfg_getter(cfg)
    pick = pick_root(cfg, workspace_folders, env, cwd, home, platform, registry_home)
    root = norm_drive(pick['root'])
    pj = pick['project'] if isinstance(pick['project'], dict) else {}
    layout = pj.get('layout') or LEGACY_LAYOUT
    pj_paths = pj.get('paths') if isinstance(pj.get('paths'), dict) else {}

    def absp(p):
        return '' if not p else (p if _is_abs(p) else _join(root, p))

    legacy = layout == LEGACY_LAYOUT

    def val(key, pj_key, default):
        if legacy:
            return get(key) or default
        return (pj_key and pj_paths.get(pj_key)) or default

    doc_base = '' if legacy else (pj_paths.get('doc') or 'Doc')
    tools_base = '' if legacy else (pj_paths.get('tools') or 'tools')

    def d(rel):
        return _join(doc_base, rel) if doc_base else 'Doc/' + rel

    def t(rel):
        return _join(tools_base, rel) if tools_base else 'tools/' + rel

    harness_dir = absp(val('harnessDir', 'harness', t('Harness')))
    dp = doc_paths if callable(doc_paths) else doc_paths_local

    def claude_of():
        s = _s(get('claudeCommand'))
        if s and s != 'claude':
            return s
        if callable(resolve_claude):
            r = resolve_claude()
            return r.get('file') if isinstance(r, dict) else (r or 'claude')
        return 'claude'

    try:
        checklist = dp(root)['checklist']
    except Exception:  # vibe-ctx.js 와 같이 실패하면 기본값
        checklist = absp(d('UI_CHECKLIST'))
    try:
        delay = float(get('claudeStartupDelayMs') or 6000)
        delay = int(delay) if delay.is_integer() else delay
    except (TypeError, ValueError):
        delay = float('nan')
    model_list = get('modelList')
    out = {
        'root': root, 'toolsDir': absp(val('toolsDir', 'asisTools', t('AsisFacts'))), 'harnessDir': harness_dir,
        'outDir': absp(val('outDir', 'asisOut', d('asisfacts'))), 'tobeDir': absp(val('tobeDir', 'fe', 'nscm-fe')),
        'tobeOutDir': absp(val('tobeOutDir', 'tobeOut', d('tobefacts'))),
        'rulesDir': absp(val('rulesDir', 'rules', t('Harness/rules'))), 'gapDir': absp(val('gapDir', 'gap', d('gap'))),
        'genDir': absp(val('genDir', 'gen', d('gen'))),
        'vibeDir': _join(root, '.vibe'), 'extDir': extension_path or globals()['extension_path'](),
        'promptsDir': _join(harness_dir, 'prompts'),
        'dbconnDir': absp(val('dbconnDir', 'dbconn', t('DbConn'))), 'reconDir': absp(val('reconDir', 'recon', t('Recon'))),
        'e2eDir': absp(val('e2eDir', 'e2e', t('E2E'))),
        'dbOutDir': absp(d('db')), 'reconOutDir': absp(d('recon')), 'e2eOutDir': absp(d('e2e')), 'goldenDir': absp(d('golden')),
        'checklistDir': checklist,
        'python': get('pythonCommand') or 'python', 'powershell': get('powershell') or 'powershell', 'node': get('nodeCommand') or 'node',
        'claude': claude_of(), 'claudeModel': get('claudeModel') or '', 'modelList': model_list if isinstance(model_list, list) else [],
        'permissionMode': get('defaultPermissionMode') or 'bypassPermissions',
        'language': 'ko' if get('language') == 'ko' else 'en',
        'claudeDelay': delay, 'agentDriver': get('agentDriver') or 'claude-cli', 'agentModel': default_model(get('agentModel'), model_list),
        'excludeScreens': [], 'envFiles': get('envFiles') or []
    }
    # 프로젝트 값 중 경로가 아닌 2개. legacy-in-repo 가 아니고 project.json 에 배열이 있으면 그 값(vibe-ctx.js 와 같음, 개선안 20261204203205_SELF)
    pj_ex = not legacy and isinstance(pj.get('excludeScreenPatterns'), list)
    for s in (_str_list(pj['excludeScreenPatterns']) if pj_ex else (get('excludeScreenPatterns') or [])):
        try:
            out['excludeScreens'].append(re.compile(s))
        except re.error as e:
            pick['warnings'].append('%sexcludeScreenPatterns 정규식 오류%s: %s %s' % (('project.json ', '', s, e) if pj_ex else ('', '(Python)', s, e)))
    if not legacy and isinstance(pj.get('envFiles'), list):
        out['envFiles'] = _str_list(pj['envFiles'])
    screen_re = None
    if pj.get('screenId'):
        try:
            screen_re = re.compile(pj['screenId'])
        except re.error as e:
            pick['warnings'].append('project.json screenId 정규식 오류: %s' % e)
    out['project'] = {
        'id': pj.get('id') or 'NSCM', 'name': pj.get('name') or '', 'kind': pj.get('kind') or 'conversion', 'layout': layout,
        'packs': pj.get('packs') or {}, 'paths': pj_paths, 'screenId': pj.get('screenId') or '', 'screenIdRe': screen_re,
        'git': pj.get('git') or {}, 'inherit': pj.get('inherit') or {}, 'skills': pj.get('skills') or {},
        'screens': pj.get('screens') if isinstance(pj.get('screens'), dict) else {},
        'source': pick['source'], 'file': pick['projectFile'], 'warnings': pick['warnings']
    }
    # 기대값 원천과 TO-BE 원장(개선안 20261205161947_SELF, vibe-ctx.js 와 같은 값)
    #   specDir = 원천 문서 폴더(paths.spec, 없으면 <doc>/spec), expectDir = 전환 outDir, 신규 요구 원장 폴더 <doc>/spec(개선안 20261205180027_SELF, 결정 K1)
    #   project.json paths.specLedger 가 있으면 요구 원장 폴더 = 그 값(개선안 20261205180023_SELF)
    spec_dir = absp(pj_paths.get('spec') or d('spec'))
    ledger_dir = spec_ledger_dir_of(root, pj)
    tobe_rules_new = _join(root, 'vibe', 'rules', 'tobe_rule_registry.csv')
    kind = out['project']['kind']
    out['project'].update({
        'specDir': spec_dir, 'expectDir': ledger_dir if kind in NEW_KINDS else out['outDir'], 'stages': stages_of(kind),
        'tobeStack': _join(root, 'vibe', 'tobe_stack.json'),
        'tobeRules': tobe_rules_new if os.path.isfile(tobe_rules_new) else _join(out['rulesDir'], 'tobe_rule_registry.csv')
    })
    return out


# ── 팩 목록(개선안 20261204080747_SELF_2, vibe-ctx.js packList 와 같은 키·값) ──
def _axis_dir(a):
    return re.sub(r'[A-Z]', lambda m: '-' + m.group(0).lower(), str(a))


def packs_dir_of(ctx):
    """<도구 폴더>/packs. legacy-in-repo = <root>/tools, 그 밖 = project.json paths.tools"""
    root = (ctx or {}).get('root') or ''
    pj = (ctx or {}).get('project') or {}
    if (pj.get('layout') or LEGACY_LAYOUT) == LEGACY_LAYOUT:
        return _join(root, 'tools', 'packs')
    paths = pj.get('paths') if isinstance(pj.get('paths'), dict) else {}
    t = paths.get('tools') or 'tools'
    return _join(t if _is_abs(t) else _join(root, t), 'packs')


def _str_list(v):
    return [x for x in v if isinstance(x, str)] if isinstance(v, list) else []


def pack_list(ctx, packs_dir=None):
    """project.json packs 축마다 pack.json 요약 목록. 키 = axis, dir, name, file, missing, error, label, provides, skills, members"""
    base = packs_dir or packs_dir_of(ctx)
    pj = (ctx or {}).get('project') or {}
    packs = pj.get('packs') if isinstance(pj.get('packs'), dict) else {}
    out = []
    for axis, v in packs.items():
        want = v if isinstance(v, str) else (v.get('name') if isinstance(v, dict) and isinstance(v.get('name'), str) else '')
        d = _axis_dir(axis)
        file = _join(base, d, want, 'pack.json')
        rec = {'axis': axis, 'dir': d, 'name': want, 'file': file, 'missing': False, 'error': '', 'label': '',
               'provides': [], 'skills': {'required': [], 'recommended': []}, 'members': 0}
        if not want or not os.path.isfile(file):
            rec['missing'] = True
            out.append(rec)
            continue
        try:
            data = _read_json(file)
        except (OSError, ValueError):
            rec['error'] = '구문 오류'
            out.append(rec)
            continue
        if not isinstance(data, dict):
            rec['error'] = '형식 오류'
            out.append(rec)
            continue
        nm = data.get('name') if isinstance(data.get('name'), str) and data.get('name') else None
        pk = data.get('pack') if isinstance(data.get('pack'), str) and data.get('pack') else None
        rec['name'] = nm or pk or want
        rec['label'] = data['label'] if isinstance(data.get('label'), str) else ''
        rec['provides'] = _str_list(data.get('provides'))
        sk = data.get('skills')
        if isinstance(sk, list):
            rec['skills'] = {'required': _str_list(sk), 'recommended': []}
        elif isinstance(sk, dict):
            rec['skills'] = {'required': _str_list(sk.get('required')), 'recommended': _str_list(sk.get('recommended'))}
        rec['members'] = len(data['members']) if isinstance(data.get('members'), list) else 0
        out.append(rec)
    return out


# ── 경량 진입 함수(VS Code 설정 안 읽음, 한 프로세스 안 기억) ──
_LITE = {}


def _lite_reset():
    _LITE.clear()


def _same_dir(a, b):
    return os.path.normcase(os.path.abspath(a)) == os.path.normcase(os.path.abspath(b))


def _lite_pick(env=None, cwd=None):
    """{'root', 'source', 'project'(dict)}. env, cwd 를 주지 않으면 os.environ, 현재 폴더 기준으로 기억"""
    use_cache = env is None and cwd is None
    env = os.environ if env is None else env
    try:
        cwd = cwd or os.getcwd()
    except OSError:
        cwd = REPO
    key = (env.get('VIBE_PROJECT') or '', cwd)
    if use_cache and key in _LITE:
        return _LITE[key]
    hit = None
    v = env.get('VIBE_PROJECT')
    if v:
        reg = read_registry()
        r = _root_from_env_value(v, reg if reg and not reg.get('error') else None)
        if r and os.path.exists(r):
            hit = (r, 'env:VIBE_PROJECT')
    if not hit:
        for s in (cwd, os.path.dirname(os.path.abspath(__file__))):
            r = find_up(s)
            if r:
                hit = (r, 'walkup')
                break
    if not hit:
        hit = (REPO, 'legacy')
    root = REPO if _same_dir(hit[0], REPO) else norm_drive(hit[0])
    pj = load_project(root)
    out = {'root': root, 'source': hit[1], 'project': pj['data'] if pj and isinstance(pj.get('data'), dict) else {}}
    if use_cache:
        _LITE[key] = out
    return out


def project_root(env=None, cwd=None):
    """프로젝트 루트. NSCM = 종전 ROOT 와 같은 글자"""
    return _lite_pick(env, cwd)['root']


def tools_root(env=None, cwd=None):
    """도구 폴더. legacy-in-repo = <root>/tools, 그 밖 = project.json paths.tools"""
    p = _lite_pick(env, cwd)
    pj = p['project']
    paths = pj.get('paths') if isinstance(pj.get('paths'), dict) else {}
    rel = 'tools' if (pj.get('layout') or LEGACY_LAYOUT) == LEGACY_LAYOUT else (paths.get('tools') or 'tools')
    return rel if _is_abs(rel) else _join(p['root'], rel)


# CORE 기본값 파일(개선안 20261204204054_SELF, 플랜 3.6절). legacy-in-repo(NSCM)는 읽지 않음. vibe-ctx.js HARNESS_DEFAULT_FILE 과 같은 파일
HARNESS_DEFAULT_FILE = os.path.join(VM_DIR, 'templates', 'project', 'harness.default.json')


def _is_legacy(pj):
    return (pj.get('layout') or LEGACY_LAYOUT) == LEGACY_LAYOUT


def _proj_harness_file(root, pj):
    """프로젝트 harness.json 경로. legacy-in-repo = <root>/tools/Harness/harness.json(종전 그대로).
    그 밖 = project.json paths.harness/harness.json, 없으면 <root>/vibe/harness.json(마법사가 쓰는 위치). vibe-ctx.js projHarnessFile 과 같음"""
    if _is_legacy(pj):
        return _join(root, 'tools', 'Harness', 'harness.json')
    paths = pj.get('paths') if isinstance(pj.get('paths'), dict) else {}
    hd = paths.get('harness')
    if not hd:
        return _join(root, 'vibe', 'harness.json')
    return _join(hd if _is_abs(hd) else _join(root, hd), 'harness.json')


def harness_file(env=None, cwd=None):
    """harness.json 경로(프로젝트 값 파일). legacy-in-repo 가 아니면 project.json paths.harness, 없으면 vibe/harness.json"""
    p = _lite_pick(env, cwd)
    return _proj_harness_file(p['root'], p['project'])


def merge_harness(base, over):
    """키 단위 덮어쓰기. 둘 다 dict 인 키는 안쪽 키까지 덮고, 그 밖(값, 배열)은 프로젝트 값으로 바꿈. vibe-ctx.js mergeHarness 와 같음"""
    out = dict(base)
    for k, v in over.items():
        out[k] = merge_harness(out[k], v) if isinstance(out.get(k), dict) and isinstance(v, dict) else v
    return out


def _read_obj(f):
    try:
        h = _read_json(f)
        return h if isinstance(h, dict) else {}
    except (OSError, ValueError):
        return {}


# harness.json 최상위 경로 키(개선안 20261213154423_SELF). vibe-ctx.js HARNESS_PATH_KEYS 와 같은 목록
HARNESS_PATH_KEYS = ('feRoot', 'beRoot', 'asisOutDir', 'asisSrcRoot', 'tobeOutDir', 'genOutDir', 'analysisRoot', 'gapDir',
                     'rulesDir', 'tobePkgDir', 'dbconnDir', 'vibeRulesDir', 'verifyDir')


def abs_harness_paths(h, root):
    """경로 키 값이 상대 경로면 프로젝트 루트 기준 절대 경로로 바꾼 사본. 절대 경로, 빈 값, 없는 키는 그대로"""
    out = dict(h)
    for k in HARNESS_PATH_KEYS:
        v = out.get(k)
        if isinstance(v, str) and v and not _is_abs(v):
            out[k] = _join(root, v)
    return out


def load_harness(env=None, cwd=None):
    """harness.json 내용. 경로 키의 상대 값은 절대 경로로 풂. 없거나 구문 오류 = {}. 한 프로세스 안 기억(파일 경로 기준).
    legacy-in-repo = 프로젝트 파일 1개(종전 그대로). 그 밖 = 기본값 파일 위에 프로젝트 파일을 키 단위로 덮음"""
    p = _lite_pick(env, cwd)
    legacy = _is_legacy(p['project'])
    f = _proj_harness_file(p['root'], p['project'])
    k = ('harness', '' if legacy else 'merge', f)
    if k in _LITE:
        return _LITE[k]
    h = abs_harness_paths(_read_obj(f) if legacy else merge_harness(_read_obj(HARNESS_DEFAULT_FILE), _read_obj(f)), p['root'])
    _LITE[k] = h
    return h


def screen_id_rule(env=None, cwd=None):
    """project.json screenId 를 컴파일한 정규식. 없거나 정규식 오류 = None"""
    s = _lite_pick(env, cwd)['project'].get('screenId')
    if not s:
        return None
    k = ('screenId', s)
    if k not in _LITE:
        try:
            _LITE[k] = re.compile(s)
        except re.error:
            _LITE[k] = None
    return _LITE[k]


def _bench(n=1000):
    import time
    fns = [project_root, tools_root, harness_file, load_harness, screen_id_rule]
    _lite_reset()
    t0 = time.perf_counter()
    for f in fns:
        f()
    first = (time.perf_counter() - t0) * 1000
    t0 = time.perf_counter()
    for _ in range(n):
        for f in fns:
            f()
    tot = (time.perf_counter() - t0) * 1000
    print('첫 호출 5함수 %.3fms' % first)
    print('%d회 x 5함수 %.3fms (1회 5함수 %.4fms)' % (n, tot, tot / n))
    print('project_root = %s' % project_root())
    return 0


def to_json(ctx):
    """정규식을 source 문자열로 바꾼 JSON 용 사본"""
    o = dict(ctx)
    o['excludeScreens'] = [r.pattern for r in ctx['excludeScreens']]
    p = dict(ctx['project'])
    p['screenIdRe'] = p['screenIdRe'].pattern if p['screenIdRe'] is not None else None
    o['project'] = p
    return o


# ── 자기 시험(임시 폴더만 씀, 저장소 파일 쓰기 없음) ──
def _selftest():
    import shutil
    import tempfile
    res = []

    def check(name, cond, detail=''):
        res.append((name, bool(cond), detail))

    tmp = tempfile.mkdtemp(prefix='vibe_ctx_st_')
    try:
        def mk(rel, data=None, text=None):
            f = os.path.join(tmp, rel)
            os.makedirs(os.path.dirname(f), exist_ok=True)
            with open(f, 'w', encoding='utf-8') as fh:
                fh.write(text if text is not None else json.dumps(data))
            return f

        a = os.path.join(tmp, 'A')
        b = os.path.join(tmp, 'B')
        c = os.path.join(tmp, 'C')
        bad = os.path.join(tmp, 'BAD')
        mk('A/vibe/project.json', {'id': 'PA', 'layout': 'tools-outside', 'paths': {'fe': 'web', 'doc': 'docs'}, 'screenId': '^[A-Z]{3}\\d{4}$'})
        mk('B/vibe/project.json', {'id': 'PB'})
        mk('C/vibe/project.json', {'id': 'PC'})
        mk('BAD/vibe/project.json', text='{ "id": ')
        os.makedirs(os.path.join(a, 'sub', 'deep'), exist_ok=True)
        os.makedirs(os.path.join(bad, 'sub'), exist_ok=True)
        home = os.path.join(tmp, 'home')
        os.makedirs(home)
        empty_cfg = {}
        kw = dict(home=home, registry_home=home, extension_path='EXT')

        # 1 순서: VIBE_PROJECT 가 1순위
        mk('home/.vibe-manager/projects.json', {'selected': 'pb', 'projects': [{'id': 'pb', 'root': b}]})
        r = resolve(cfg={'projectRoot': c}, env={'VIBE_PROJECT': a}, cwd=c, **kw)
        check('순서 1 VIBE_PROJECT 폴더', r['project']['source'] == 'env:VIBE_PROJECT' and r['project']['id'] == 'PA', r['project']['source'])
        r = resolve(cfg=empty_cfg, env={'VIBE_PROJECT': os.path.join(a, 'vibe', 'project.json')}, cwd=c, **kw)
        check('순서 1 VIBE_PROJECT project.json 경로', r['root'] == norm_drive(_resolve(a)), r['root'])
        r = resolve(cfg=empty_cfg, env={'VIBE_PROJECT': 'pb'}, cwd=c, **kw)
        check('순서 1 VIBE_PROJECT 목록 id', r['project']['id'] == 'PB', r['project']['id'])
        # 목록의 selected 는 해석에 쓰지 않음(창별 선택 = VIBE_PROJECT, 개선안 20261202171744_SELF)
        r = resolve(cfg={'projectRoot': c}, env={}, cwd=c, **kw)
        check('목록 selected 안 씀 = projectRoot 설정', r['project']['source'] == 'setting:projectRoot' and r['project']['id'] == 'PC', r['project']['source'])
        r = resolve(cfg=empty_cfg, env={}, cwd=os.path.join(a, 'sub', 'deep'), **kw)
        check('목록 selected 안 씀 = 위로 찾기', r['project']['source'] == 'walkup' and r['project']['id'] == 'PA', r['project']['source'])
        # 목록 객체 형식(VIBE_PROJECT id 변환)
        mk('home/.vibe-manager/projects.json', {'selected': 'pb', 'projects': {'pb': {'root': b}}})
        r = resolve(cfg=empty_cfg, env={'VIBE_PROJECT': 'pb'}, cwd=c, **kw)
        check('VIBE_PROJECT id 목록 객체 형식', r['project']['id'] == 'PB' and r['project']['source'] == 'env:VIBE_PROJECT', r['project']['id'])
        os.remove(os.path.join(home, '.vibe-manager', 'projects.json'))
        # 3 projectRoot 설정이 위로 찾기보다 앞
        r = resolve(cfg={'projectRoot': c}, env={}, cwd=os.path.join(a, 'sub', 'deep'), **kw)
        check('순서 3 projectRoot 설정', r['project']['source'] == 'setting:projectRoot' and r['project']['id'] == 'PC', r['project']['source'])
        # 4 위로 찾기(cwd, 작업 폴더)
        r = resolve(cfg=empty_cfg, env={}, cwd=os.path.join(a, 'sub', 'deep'), **kw)
        check('순서 4 위로 찾기 cwd', r['project']['source'] == 'walkup' and r['project']['id'] == 'PA', r['project']['source'])
        r = resolve(cfg=empty_cfg, workspace_folders=[os.path.join(a, 'sub')], env={}, cwd=c, **kw)
        check('순서 4 위로 찾기 작업 폴더', r['project']['id'] == 'PA', r['project']['id'])
        # 5 project.json 구문 오류 = 종전 계산 + 경고 1줄
        r = resolve(cfg=empty_cfg, env={}, cwd=os.path.join(bad, 'sub'), platform='linux', **kw)
        check('구문 오류 = 종전 계산 + 경고', r['project']['source'] == 'legacy' and len(r['project']['warnings']) == 1
              and 'project.json 구문 오류' in r['project']['warnings'][0], r['project']['warnings'])
        # VIBE_PROJECT 폴더 없음 경고
        r = resolve(cfg=empty_cfg, env={'VIBE_PROJECT': os.path.join(tmp, 'NONE')}, cwd=c, **kw)
        check('VIBE_PROJECT 폴더 없음 경고', r['project']['id'] == 'PC' and any('VIBE_PROJECT' in w for w in r['project']['warnings']))
        # 목록 구문 오류 경고
        mk('home/.vibe-manager/projects.json', text='{')
        r = resolve(cfg=empty_cfg, env={'VIBE_PROJECT': 'pb'}, cwd=c, **kw)
        check('목록 구문 오류 경고', any('VM 프로젝트 목록 읽기 실패' in w for w in r['project']['warnings']))
        r = resolve(cfg=empty_cfg, env={}, cwd=c, **kw)
        check('VIBE_PROJECT 없으면 목록 안 읽음', not any('VM 프로젝트 목록' in w for w in r['project']['warnings']) and r['project']['id'] == 'PC', r['project']['warnings'])
        os.remove(os.path.join(home, '.vibe-manager', 'projects.json'))
        # legacy 외 layout = project.json paths
        r = resolve(cfg={'tobeDir': 'IGNORED'}, env={}, cwd=a, **kw)
        ra = norm_drive(_resolve(a))
        check('다른 layout 경로 = project.json', r['tobeDir'] == _join(ra, 'web') and r['genDir'] == _join(ra, 'docs', 'gen')
              and r['toolsDir'] == _join(ra, 'tools', 'AsisFacts'), (r['tobeDir'], r['genDir'], r['toolsDir']))
        check('screenId 정규식', r['project']['screenIdRe'] is not None and r['project']['screenIdRe'].match('DMF0004'))
        # legacy layout = 설정값 우선
        r = resolve(cfg={'tobeDir': 'web2'}, env={}, cwd=b, **kw)
        check('legacy layout 설정값 우선', r['tobeDir'] == _join(norm_drive(_resolve(b)), 'web2') and r['project']['layout'] == LEGACY_LAYOUT, r['tobeDir'])
        # 종전 계산: 작업 폴더에 tools/AsisFacts
        n = os.path.join(tmp, 'N')
        os.makedirs(os.path.join(n, 'tools', 'AsisFacts'))
        os.makedirs(os.path.join(n, 'x', 'y'))
        g = lambda k: None
        check('종전 계산 작업 폴더', legacy_root(g, [n], 'linux', home) == n)
        check('종전 계산 위 3단계', legacy_root(g, [os.path.join(n, 'x', 'y')], 'linux', home) == n)
        # 기타 함수
        check('normDrive', norm_drive('c:\\a') == 'C:\\a' and norm_drive('C:\\a') == 'C:\\a')
        check('readJsonc 주석·끝 쉼표', read_jsonc(mk('j.jsonc', text='{ // c\n "a": "x//y", /* z */ "b": [1,2,], }')) == {'a': 'x//y', 'b': [1, 2]})
        check('extDir 인자', resolve(cfg=empty_cfg, env={}, cwd=c, **kw)['extDir'] == 'EXT')
        # 33키
        r = resolve(cfg=empty_cfg, env={}, cwd=c, **kw)
        keys = [k for k in r if k != 'project']
        check('반환 키 33개', len(keys) == 33 and all(k in r for k in PATH_KEYS), len(keys))
        # 현재 저장소(NSCM, project.json 없음) = 종전 계산 결과
        r = resolve(env={}, cwd=REPO)
        check('NSCM 저장소 root', bool(r['root']) and os.path.isdir(r['root']), r['root'])
        check('NSCM 저장소 layout', r['project']['layout'] == LEGACY_LAYOUT and r['project']['id'] == 'NSCM')
        json.dumps(to_json(r), ensure_ascii=False)
        check('JSON 직렬화', True)
        # 경량 함수: NSCM 값 = 종전 계산(tools 머리 ROOT 식)
        old_root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
        _lite_reset()
        check('경량 NSCM project_root = 종전 ROOT 글자', project_root(env={}, cwd=REPO) == old_root, project_root(env={}, cwd=REPO))
        check('경량 NSCM 다른 폴더 cwd = 종전 ROOT 글자', project_root(env={}, cwd=tmp) == old_root, project_root(env={}, cwd=tmp))
        check('경량 NSCM tools_root', tools_root(env={}, cwd=REPO) == os.path.join(old_root, 'tools'), tools_root(env={}, cwd=REPO))
        check('경량 NSCM harness_file', harness_file(env={}, cwd=REPO) == os.path.join(old_root, 'tools', 'Harness', 'harness.json'))
        check('경량 NSCM load_harness dict', isinstance(load_harness(env={}, cwd=REPO), dict) and bool(load_harness(env={}, cwd=REPO)))
        sr = screen_id_rule(env={}, cwd=REPO)
        check('경량 NSCM screen_id_rule', sr is not None and sr.match('DMF0004') and not sr.match('XYZ'), sr)
        check('경량 = resolve root', _same_dir(project_root(env={}, cwd=REPO), resolve(env={}, cwd=REPO)['root']))
        # 경량 함수: 순서(VIBE_PROJECT → 위로 찾기)와 다른 layout
        check('경량 VIBE_PROJECT 폴더', _same_dir(project_root(env={'VIBE_PROJECT': a}, cwd=c), a))
        check('경량 위로 찾기 cwd', _same_dir(project_root(env={}, cwd=os.path.join(a, 'sub', 'deep')), a))
        mk('A/vibe/project.json', {'id': 'PA', 'layout': 'tools-outside', 'paths': {'tools': 'tl', 'harness': 'hz'}, 'screenId': '^[A-Z]{3}\\d{4}$'})
        check('경량 다른 layout tools_root', tools_root(env={}, cwd=a) == _join(norm_drive(_resolve(a)), 'tl'), tools_root(env={}, cwd=a))
        check('경량 다른 layout harness_file', harness_file(env={}, cwd=a) == _join(norm_drive(_resolve(a)), 'hz', 'harness.json'))
        # harness.json 경로 키: 상대 = 프로젝트 루트 기준, 절대와 빈 값 = 그대로, 경로 키가 아닌 글자 = 그대로
        mk('A/hz/harness.json', {'feRoot': 'web', 'genOutDir': 'Doc/gen', 'beRoot': b, 'gapDir': '', 'repairScope': 'DB_ONLY'})
        ra = norm_drive(_resolve(a))
        ha = load_harness(env={}, cwd=a)
        check('harness 상대 경로 = 프로젝트 루트 기준', ha.get('feRoot') == _join(ra, 'web') and ha.get('genOutDir') == _join(ra, 'Doc', 'gen'), ha.get('feRoot'))
        check('harness 절대 경로, 빈 값, 다른 키 그대로', ha.get('beRoot') == b and ha.get('gapDir') == '' and 'verifyDir' not in ha and ha.get('repairScope') == 'DB_ONLY', ha)
        # 기억: 기본 인자 호출은 같은 객체
        _lite_reset()
        p1 = _lite_pick()
        check('경량 한 프로세스 기억', p1 is _lite_pick())
        _lite_reset()
        # 팩 목록: NSCM 저장소 7축 = pack.json 있음
        pl = pack_list(resolve(env={}, cwd=REPO))
        miss = [p['axis'] for p in pl if p['missing'] or p['error']]
        check('팩 목록 NSCM 7축 없음 0', len(pl) == 7 and not miss, (len(pl), miss))
        check('팩 목록 NSCM provides 7축 값 있음', all(p['provides'] for p in pl), [p['axis'] for p in pl if not p['provides']])
        check('팩 목록 NSCM 축 폴더 kebab', any(p['axis'] == 'asisLang' and p['dir'] == 'asis-lang' for p in pl))
        # 팩 목록: 없음, 구문 오류, 형식 오류, skills 배열, members 수, 다른 layout 도구 폴더
        mk('P/vibe/project.json', {'id': 'PP', 'layout': 'tools-outside', 'paths': {'tools': 'tl'},
                                   'packs': {'tobeFe': 'x1', 'asisDb': 'x2', 'tobeDb': 'x3', 'devMode': 'x4', 'tobeBe': 'nope'}})
        mk('P/tl/packs/tobe-fe/x1/pack.json', {'name': 'x1n', 'provides': ['a', 1, 'b'], 'skills': {'required': ['s1'], 'recommended': ['s2']}, 'members': [{}, {}]})
        mk('P/tl/packs/asis-db/x2/pack.json', {'pack': 'x2p', 'skills': ['s3'], 'label': 'L2'})
        mk('P/tl/packs/tobe-db/x3/pack.json', text='{ "name": ')
        mk('P/tl/packs/dev-mode/x4/pack.json', text='[1]')
        pp = pack_list(resolve(cfg=empty_cfg, env={}, cwd=os.path.join(tmp, 'P'), **kw))
        by = dict((p['axis'], p) for p in pp)
        check('팩 목록 다른 layout 도구 폴더', by['tobeFe']['file'] == _join(norm_drive(_resolve(os.path.join(tmp, 'P'))), 'tl', 'packs', 'tobe-fe', 'x1', 'pack.json'), by['tobeFe']['file'])
        check('팩 목록 name, provides, skills, members', by['tobeFe']['name'] == 'x1n' and by['tobeFe']['provides'] == ['a', 'b']
              and by['tobeFe']['skills'] == {'required': ['s1'], 'recommended': ['s2']} and by['tobeFe']['members'] == 2, by['tobeFe'])
        check('팩 목록 pack 키 이름, skills 배열', by['asisDb']['name'] == 'x2p' and by['asisDb']['skills'] == {'required': ['s3'], 'recommended': []}
              and by['asisDb']['label'] == 'L2' and by['asisDb']['members'] == 0, by['asisDb'])
        check('팩 목록 구문 오류, 형식 오류', by['tobeDb']['error'] == '구문 오류' and by['devMode']['error'] == '형식 오류'
              and not by['tobeDb']['missing'], (by['tobeDb']['error'], by['devMode']['error']))
        check('팩 목록 없음 표시', by['tobeBe']['missing'] and by['tobeBe']['name'] == 'nope' and [p['axis'] for p in pp] == ['tobeFe', 'asisDb', 'tobeDb', 'devMode', 'tobeBe'])
        check('팩 목록 packs 없음 = 빈 목록', pack_list(resolve(cfg=empty_cfg, env={}, cwd=c, **kw)) == [])
    except Exception as e:  # 시험 자체 오류는 FAIL 1건으로
        check('시험 실행 오류', False, repr(e))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    fail = 0
    for name, ok, detail in res:
        print('%s %s%s' % ('PASS' if ok else 'FAIL', name, '' if ok else ' :: %s' % (detail,)))
        fail += 0 if ok else 1
    print('ALL PASS (%d)' % len(res) if not fail else 'FAIL %d / %d' % (fail, len(res)))
    return 0 if not fail else 1


def _main(argv):
    if '--selftest' in argv:
        return _selftest()
    if '--bench' in argv:
        return _bench()

    def all_of(name):
        return [argv[i + 1] for i, x in enumerate(argv) if x == name and i + 1 < len(argv)]

    def one(name):
        v = all_of(name)
        return v[0] if v else None

    ws = [os.path.abspath(p) for p in all_of('--ws')]
    cwd = one('--cwd')
    ctx = resolve(workspace_folders=ws or None, extension_path=one('--ext'), cwd=cwd)
    # 출력은 JSON 하나뿐(--json 은 명시용)
    sys.stdout.write(json.dumps(to_json(ctx), ensure_ascii=False, indent=2) + '\n')
    return 0


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(_main(sys.argv[1:]))
