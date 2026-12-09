#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""AS-IS 화면 1개를 BuildTools MSBuild 로 빌드하고 오류를 요약한다(2026-12-08, RT20261208_232102_4gl_25).

쓰는 법:
  python tools/Role/4gl/asis_build.py SCP0041
  python tools/Role/4gl/asis_build.py SCP0049 --match SCP.Forms   # csproj 가 2개 이상인 화면ID
  python tools/Role/4gl/asis_build.py SCP0049 --all               # 후보 전부 빌드
  python tools/Role/4gl/asis_build.py --parse GSCM/_build_logs/build10_scp0112.log   # 기존 로그만 요약

출력: stdout JSON 1개. 로그 = GSCM/_build_logs/build_<ID>_<yyyymmdd_HHMMSS>.log
종료코드: 0 빌드 오류 0개 / 1 빌드 오류 있음, 시간 초과 / 2 입력 오류(없는 화면ID, csproj 여러 개, MSBuild 없음)
명령 원형 = GSCM/_build_logs/build11_scp0041.log 4행. AS-IS 소스는 고치지 않는다.
"""
import argparse
import collections
import datetime
import json
import os
import re
import subprocess
import sys
import time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
GSCM = os.path.join(ROOT, 'GSCM')
UIL = os.path.join(GSCM, '06.UIL')
LOG_DIR = os.path.join(GSCM, '_build_logs')
SKIP_LICX = os.path.join(ROOT, 'tools', 'AsisLocal', 'skip_licx.targets')
MSBUILD_CANDIDATES = [
    r'C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\MSBuild\Current\Bin\MSBuild.exe',
    r'C:\Program Files\Microsoft Visual Studio\2022\BuildTools\MSBuild\Current\Bin\MSBuild.exe',
]
TIMEOUT_SEC = 300
ID_RE = re.compile(r'^[A-Z]{2,4}\d{4}$')

# 요약 줄: "    오류 0개" / "    경고 4개" (한국어) 또는 "    0 Error(s)" / "    4 Warning(s)"
SUM_ERR_RE = re.compile(r'^\s*(?:오류\s+(\d+)개|(\d+)\s+Error\(s\))\s*$')
SUM_WARN_RE = re.compile(r'^\s*(?:경고\s+(\d+)개|(\d+)\s+Warning\(s\))\s*$')
# 진단 줄: "...: error CS0246: ..." / "...: warning MSB3245: ..."
DIAG_RE = re.compile(r':\s+(error|warning)\s+([A-Z]{2,}\d{3,5})\s*:')
BUILD_END_RE = re.compile(r'^(빌드했습니다\.|빌드하지 못했습니다\.|Build succeeded\.|Build FAILED\.)\s*$')
PRIMARY_RE = re.compile(r'^  \S')
MSB3245_NAME_RE =re.compile(r'warning MSB3245:[^"]*"([^"]+)"')


def die(msg, code=2, **extra):
    out = {'ok': False, 'error': msg}
    out.update(extra)
    print(json.dumps(out, ensure_ascii=False, indent=2))
    sys.exit(code)


def find_msbuild():
    for p in MSBUILD_CANDIDATES:
        if os.path.isfile(p):
            return p
    return None


def find_csproj(screen_id):
    """06.UIL 아래 파일명이 <ID>_*.csproj 또는 <ID>.csproj 인 프로젝트."""
    hits = []
    for dirpath, _dirs, files in os.walk(UIL):
        for f in files:
            if not f.lower().endswith('.csproj'):
                continue
            stem = f[:-7]
            if stem == screen_id or stem.startswith(screen_id + '_') or stem.startswith(screen_id + '.'):
                hits.append(os.path.join(dirpath, f))
    return sorted(hits)


def read_log(path):
    for enc in ('utf-8-sig', 'cp949'):
        try:
            with open(path, encoding=enc) as fh:
                return fh.read().splitlines()
        except UnicodeDecodeError:
            continue
    with open(path, encoding='utf-8', errors='replace') as fh:
        return fh.read().splitlines()


def parse_log(path):
    """MSBuild 파일 로그 요약. 마지막 요약 블록의 오류/경고 개수와 줄 번호, 코드별 건수(중복 줄 제거), MSB3245 어셈블리."""
    lines = read_log(path)
    errors = warnings = None
    err_line = warn_line = None
    for i, ln in enumerate(lines, 1):
        m = SUM_ERR_RE.match(ln)
        if m:
            errors, err_line = int(m.group(1) or m.group(2)), i
            continue
        m = SUM_WARN_RE.match(ln)
        if m:
            warnings, warn_line = int(m.group(1) or m.group(2)), i
    # 코드별 건수 = 끝 요약 블록("빌드했습니다." 뒤)에서 앞 공백 2칸으로 시작하는 진단 줄.
    # 여러 줄 경고(MSB3277)의 이어지는 줄은 공백 0칸이라 세지 않음 → 합계가 "경고 N개"와 같음.
    # 요약 블록이 없으면(시간 초과, 중단) 로그 전체에서 같은 줄을 1번만 셈.
    start = None
    for i, ln in enumerate(lines):
        if BUILD_END_RE.match(ln):
            start = i
    codes = {'error': collections.Counter(), 'warning': collections.Counter()}
    if start is not None:
        counted_from = 'summary'
        for ln in lines[start:]:
            m = DIAG_RE.search(ln)
            if m and PRIMARY_RE.match(ln):
                codes[m.group(1)][m.group(2)] += 1
    else:
        counted_from = 'body'
        seen = set()
        for ln in lines:
            m = DIAG_RE.search(ln)
            if m and ln.strip() not in seen:
                seen.add(ln.strip())
                codes[m.group(1)][m.group(2)] += 1
    missing = []
    for ln in lines:
        n = MSB3245_NAME_RE.search(ln)
        if n and n.group(1) not in missing:
            missing.append(n.group(1))
    return {
        'log': os.path.relpath(path, ROOT).replace('\\', '/'),
        'counted_from': counted_from,
        'errors': errors,
        'errors_line': err_line,
        'warnings': warnings,
        'warnings_line': warn_line,
        'error_codes': dict(codes['error'].most_common()),
        'warning_codes': dict(codes['warning'].most_common()),
        'missing_assemblies_MSB3245': missing,
    }


def build_one(msbuild, csproj, screen_id, timeout):
    os.makedirs(LOG_DIR, exist_ok=True)
    stamp = datetime.datetime.now().strftime('%Y%m%d_%H%M%S')
    log = os.path.join(LOG_DIR, 'build_%s_%s.log' % (screen_id, stamp))
    n = 1
    while os.path.exists(log):  # --all 로 같은 초에 여러 개 빌드할 때
        n += 1
        log = os.path.join(LOG_DIR, 'build_%s_%s_%d.log' % (screen_id, stamp, n))
    cmd = [
        msbuild, csproj, '-t:Build',
        '-p:Configuration=Debug', '-p:Platform=AnyCPU',
        '-p:SolutionDir=' + GSCM + os.sep,
        '-p:BuildProjectReferences=false',
        '-p:CustomAfterMicrosoftCommonTargets=' + SKIP_LICX,
        '-nr:false', '-nologo', '-v:q', '-clp:ErrorsOnly;Summary',
        '-fl', '-flp:logfile=%s;verbosity=normal' % log,
    ]
    t0 = time.time()
    timed_out = False
    rc = None
    p = subprocess.Popen(cmd, cwd=GSCM, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        rc = p.wait(timeout=timeout)
    except subprocess.TimeoutExpired:
        timed_out = True
        # 이 빌드의 MSBuild 와 자식(csc)만 종료. 다른 MSBuild 는 건드리지 않음
        subprocess.run(['taskkill', '/F', '/T', '/PID', str(p.pid)],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        p.wait(timeout=30)
    elapsed = round(time.time() - t0, 2)
    res = {'csproj': os.path.relpath(csproj, ROOT).replace('\\', '/'), 'exit_code': rc,
           'timed_out': timed_out, 'elapsed_sec': elapsed}
    if os.path.isfile(log):
        res.update(parse_log(log))
    else:
        res.update({'log': None, 'errors': None})
    res['ok'] = (not timed_out) and res.get('errors') == 0 and rc == 0
    return res


def main(argv=None):
    ap = argparse.ArgumentParser(description='AS-IS 화면 1개 MSBuild 빌드와 오류 요약')
    ap.add_argument('screen_id', nargs='?', help='화면ID 예: SCP0041')
    ap.add_argument('--match', help='csproj 경로에 들어 있는 문자열로 후보를 좁힘')
    ap.add_argument('--all', action='store_true', help='후보 csproj 전부 빌드')
    ap.add_argument('--timeout', type=int, default=TIMEOUT_SEC, help='초, 기본 300')
    ap.add_argument('--parse', help='빌드하지 않고 기존 로그만 요약')
    ap.add_argument('--list', action='store_true', help='후보 csproj 만 출력')
    a = ap.parse_args(argv)

    if a.parse:
        if not os.path.isfile(a.parse):
            die('로그 파일 없음: %s' % a.parse)
        r = parse_log(a.parse)
        r['ok'] = r['errors'] == 0
        print(json.dumps(r, ensure_ascii=False, indent=2))
        return 0 if r['ok'] else 1

    if not a.screen_id:
        die('화면ID를 입력하세요. 예: python tools/Role/4gl/asis_build.py SCP0041')
    sid = a.screen_id.strip().upper()
    if not ID_RE.match(sid):
        die('화면ID 형식이 아님: %s (예: SCP0041)' % a.screen_id)
    cands = find_csproj(sid)
    if a.match:
        cands = [c for c in cands if a.match.lower() in c.lower()]
    rel = [os.path.relpath(c, ROOT).replace('\\', '/') for c in cands]
    if not cands:
        die('06.UIL 아래 %s csproj 없음%s' % (sid, ' (--match %s)' % a.match if a.match else ''), screen_id=sid)
    if a.list:
        print(json.dumps({'ok': True, 'screen_id': sid, 'candidates': rel}, ensure_ascii=False, indent=2))
        return 0
    if len(cands) > 1 and not a.all:
        die('%s csproj 가 %d개임. --match <경로 일부> 로 좁히거나 --all 을 붙이세요' % (sid, len(cands)),
            screen_id=sid, candidates=rel)
    msbuild = find_msbuild()
    if not msbuild:
        die('BuildTools MSBuild.exe 없음: %s' % ' | '.join(MSBUILD_CANDIDATES))
    if not os.path.isfile(SKIP_LICX):
        die('skip_licx.targets 없음: %s' % SKIP_LICX)

    results = [build_one(msbuild, c, sid, a.timeout) for c in cands]
    out = {'ok': all(r['ok'] for r in results), 'screen_id': sid, 'timeout_sec': a.timeout,
           'builds': results}
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0 if out['ok'] else 1


if __name__ == '__main__':
    sys.exit(main())
