# -*- coding: utf-8 -*-
"""csharp-winforms 팩 계약 감쌈(asisParser, asisLive) · 2026-12-04 VMO 개선안 20261204080741_SELF_2

계약 정본 = tools/packs/contract_v1.json. 기존 진입점을 부르기만 하고 기존 파일은 고치지 않음.
  asisParser.parse(srcRoot, screen)   = AsisFacts pack(pack.ps1 과 같은 명령). 결과 = <outDir>/screens/<화면ID> 폴더(Fact Pack)
  asisParser.crosscheck(srcRoot, out) = tools/AsisFacts/verify/crosscheck.py main()
  asisLive.open(screen, user)         = tools/AsisLive/asis_live_run.py <화면ID>
  asisLive.query(session, cond)       = asis_live_run.py --scenario(cond 를 시나리오 JSON 으로 바꿈)
  asisLive.dump(session)              = latest.json 의 run 폴더 controls.json, grids.json
함수가 결과를 만들지 못하면 status = '미검증' 으로 돌려줌(contract_v1.json missing_rule). 해당없음으로 바꾸지 않음.
명령만 보려면 *_cmd 함수를 씀(실행하지 않음).
"""
import builtins, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
MISSING = '미검증'
_bopen = builtins.open   # 이 모듈은 계약 함수 이름 open 을 쓰므로 파일 열기는 _bopen


def _vibe_ctx():
    tools = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
    hd = os.path.join(tools, 'Harness')
    if hd not in sys.path:
        sys.path.append(hd)
    try:
        import vibe_ctx as _vc
        return _vc, tools
    except Exception:
        return None, tools


def _tools_root():
    """tools 폴더. vibe_ctx.tools_root() 를 쓰고 import 실패면 이 파일 기준 계산(tools/packs/asis-lang/csharp-winforms → tools)"""
    vc, tools = _vibe_ctx()
    try:
        return vc.tools_root() if vc else tools
    except Exception:
        return tools


def _project_root():
    vc, tools = _vibe_ctx()
    try:
        return vc.project_root() if vc else os.path.dirname(tools)
    except Exception:
        return os.path.dirname(tools)


TOOLS = _tools_root()
ASISFACTS = os.path.join(TOOLS, 'AsisFacts')
ASISFACTS_DLL = os.path.join(ASISFACTS, '_bin', 'AsisFacts.dll')
ASISFACTS_CFG = os.path.join(ASISFACTS, 'asisfacts.json')
CROSSCHECK_PY = os.path.join(ASISFACTS, 'verify', 'crosscheck.py')
ASISLIVE_RUN_PY = os.path.join(TOOLS, 'AsisLive', 'asis_live_run.py')


def pack_info():
    with _bopen(os.path.join(HERE, 'pack.json'), encoding='utf-8') as f:
        return json.load(f)


def _cfg(config=None):
    with _bopen(config or ASISFACTS_CFG, encoding='utf-8-sig') as f:
        return json.load(f)


def _run(cmd, timeout):
    p = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)
    return p.returncode, p.stdout, p.stderr


# ───────────── asisParser ─────────────
def parse_cmd(srcRoot=None, screen=None, outDir=None, config=None):
    if not screen:
        raise ValueError('screen(화면ID) 필요')
    cmd = ['dotnet', ASISFACTS_DLL, 'pack', '--config', config or ASISFACTS_CFG]
    if srcRoot:
        cmd += ['--root', srcRoot]
    if outDir:
        cmd += ['--out', outDir]
    return cmd + [screen.strip().upper()]


def parse(srcRoot=None, screen=None, outDir=None, config=None, timeout=900):
    """Fact Pack 생성. outDir 생략 = asisfacts.json outDir(scan 결과가 있는 폴더). 반환 dict(status ok|미검증, factpack 폴더, code, cmd, stdout, stderr)"""
    cmd = parse_cmd(srcRoot, screen, outDir, config)
    res = {'contract': 'asisParser.parse', 'screen': cmd[-1], 'cmd': cmd, 'factpack': None}
    if not os.path.isfile(ASISFACTS_DLL):
        res.update(status=MISSING, code=None, why='AsisFacts.dll 없음(빌드 = tools/AsisFacts/run.ps1 또는 agent.ps1): ' + ASISFACTS_DLL)
        return res
    code, out, err = _run(cmd, timeout)
    base = outDir or _cfg(config).get('outDir', '')
    fp = os.path.join(base, 'screens', cmd[-1])
    res.update(code=code, stdout=out, stderr=err)
    if code != 0 or not os.path.isdir(fp):
        res.update(status=MISSING, why='pack 종료코드 %s, 폴더 %s' % (code, '있음' if os.path.isdir(fp) else '없음'))
        return res
    res.update(status='ok', factpack=fp)
    return res


def crosscheck_cmd(srcRoot, outDir, config=None):
    cmd = [sys.executable, '-u', CROSSCHECK_PY, '--root', srcRoot, '--out', outDir]
    if config:
        cmd += ['--config', config]
    return cmd


def crosscheck(srcRoot, outDir, config=None, timeout=1800):
    """두 구현(Roslyn, Python 렉서) 건수 대조. 종료코드 0 = 일치, 1 = 차이(crosscheck_report.csv)"""
    cmd = crosscheck_cmd(srcRoot, outDir, config)
    code, out, err = _run(cmd, timeout)
    return {'contract': 'asisParser.crosscheck', 'cmd': cmd, 'code': code, 'status': 'ok' if code == 0 else MISSING,
            'report': os.path.join(outDir, 'crosscheck_report.csv'), 'stdout': out, 'stderr': err}


# ───────────── asisLive (선택) ─────────────
LIVE_ARGS = {'findTimeout': '--find-timeout', 'rows': '--rows', 'noFind': '--no-find', 'keep': '--keep', 'scenario': '--scenario'}


def open_cmd(screen, findTimeout=None, rows=None, noFind=False, keep=False, scenario=None):
    if not screen:
        raise ValueError('screen(화면ID) 필요')
    cmd = [sys.executable, '-u', ASISLIVE_RUN_PY, screen.strip().upper()]
    if findTimeout is not None:
        cmd += ['--find-timeout', str(int(findTimeout))]
    if rows is not None:
        cmd += ['--rows', str(int(rows))]
    if noFind:
        cmd.append('--no-find')
    if keep:
        cmd.append('--keep')
    if scenario:
        cmd += ['--scenario', scenario]
    return cmd


def _latest_path(screen):
    return os.path.join(_project_root(), 'Doc', 'asislive', screen, 'latest.json')


def _run_dir(latest):
    """latest.json run_dir(프로젝트 루트 상대 또는 절대) → 절대 경로"""
    with _bopen(latest, encoding='utf-8') as f:
        rd = (json.load(f) or {}).get('run_dir') or ''
    if rd and not os.path.isabs(rd):
        rd = os.path.join(_project_root(), rd)
    return rd


def open(screen, user=None, timeout=1800, **opts):  # noqa: A001 (계약 함수 이름 = open)
    """화면 세션. 로그인 계정은 harness.json asisLiveUser 고정(asis_live_run.py). user 를 주면 기록만 하고 계정 바꾸기는 하지 않음.
    종료코드 0 정상, 2 FAIL, 3 미측정, 5 로컬 서버 미기동(asis_live_run.py 머리말). 0 이 아니면 status 미검증"""
    cmd = open_cmd(screen, **{k: v for k, v in opts.items() if k in LIVE_ARGS})
    sid = cmd[3]
    sess = {'contract': 'asisLive.open', 'screen': sid, 'cmd': cmd, 'user': user,
            'user_note': 'asis_live_run.py 는 harness.json asisLiveUser 계정만 씀' if user else ''}
    code, out, err = _run(cmd, timeout)
    latest = _latest_path(sid)
    sess.update(code=code, stdout=out, stderr=err, latest=latest if os.path.isfile(latest) else None)
    sess['status'] = 'ok' if code == 0 and sess['latest'] else MISSING
    return sess


def query(session, cond, timeout=1800):
    """cond = {컨트롤 이름: 값}. 시나리오 JSON({"name","set":[{"name","value"}]}, asis_live_run.load_scenario)으로 바꿔 다시 실행.
    반환 data_rows = run.json counts.data_rows"""
    if not session or not session.get('screen'):
        return {'contract': 'asisLive.query', 'status': MISSING, 'why': '세션 없음'}
    sc = {'name': 'contract_query', 'set': [{'name': k, 'value': v} for k, v in (cond or {}).items()]}
    fd, path = tempfile.mkstemp(prefix='asislive_cond_', suffix='.json')
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        json.dump(sc, f, ensure_ascii=False)
    try:
        res = open(session['screen'], user=session.get('user'), timeout=timeout, scenario=path)
    finally:
        try:
            os.remove(path)
        except OSError:
            pass
    res['contract'] = 'asisLive.query'
    res['data_rows'] = None
    if res.get('latest'):
        try:
            with _bopen(os.path.join(_run_dir(res['latest']), 'run.json'), encoding='utf-8') as f:
                run = json.load(f)
            res['data_rows'] = (run.get('counts') or {}).get('data_rows')
        except (OSError, ValueError):
            res['status'] = MISSING
    if res['data_rows'] is None:
        res['status'] = MISSING
    return res


def dump(session):
    """latest.json 의 run 폴더에서 controls.json, grids.json 경로를 돌려줌(없으면 미검증)"""
    latest = (session or {}).get('latest')
    if not latest or not os.path.isfile(latest):
        return {'contract': 'asisLive.dump', 'status': MISSING, 'why': 'latest.json 없음'}
    rd = _run_dir(latest)
    out = {'contract': 'asisLive.dump', 'run_dir': rd}
    for k in ('controls', 'grids'):
        p = os.path.join(rd, k + '.json') if rd else ''
        out[k] = p if p and os.path.isfile(p) else None
    out['status'] = 'ok' if out['controls'] or out['grids'] else MISSING
    return out


CONTRACTS = {
    'asisParser': {'parse': parse, 'crosscheck': crosscheck},
    'asisLive': {'open': open, 'query': query, 'dump': dump},
}
