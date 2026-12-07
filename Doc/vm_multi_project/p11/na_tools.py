# -*- coding: utf-8 -*-
"""P11 도구별 대상 아님 시험(개선안 20261205192500_SELF, 앞 안 20261205161957_SELF_2 를 고친 안, 플랜 8절 581줄)

AS-IS 파일이 없는 시험 프로젝트(%TEMP%\\vm_p11_project, kind greenfield)를 VIBE_PROJECT 로 두고
도구마다 실행 모드로 1번 돌려 종료 코드, 대상 아님 줄, 오류 줄을 적는다.
오류 종료 행은 분류를 적는다. known = 처리 중인 개선안 번호, unknown = 새 원인과 파일:줄(Traceback 또는 node 스택의 마지막 저장소 안 위치).
오류 종료 수는 시험받는 도구 상태로 정해지므로 종료 코드에 쓰지 않는다. 종료 코드 1 = 분류 칸이 빈 오류 종료 행 있음.

대상
  - Doc/vm_multi_project/p3/spec_code_deferred.csv 82행(AS-IS 의존 코드 파일)
  - BATCH JOB B20261202_110738 항목 11~16 도구(마법사 필요 기능, 마법사 9번 점검, TO-BE 구성 제안, 요구 원장 투영, 원장, 대조표)

실행 방법
  - 도구마다 시험 프로젝트 사본을 새로 만들어(%TEMP%\\vmo_na_run\\<번호>) 그 폴더를 VIBE_PROJECT 와 현재 폴더로 둠. 도구끼리 결과가 섞이지 않음
  - 항목 11~16 도구는 사본 1개에서 순서대로 실행(14 투영 → 15 원장 → 16 대조표)
  - 시간 제한 60초. 넘으면 프로세스 트리 종료, 오류 종료로 셈
  - DB 실행, AI 호출, AS-IS 런처, CheckList 전체 실행이 들어가는 도구는 그 기능을 쓰지 않는 모드로 부름(MODES 표 why 칸)
  - .ts 모듈은 typescript 로 변환해 읽고 내보낸 이름 수를 셈(직접 실행 진입점 없음)
  - NSCM 저장소에 시험 화면 ID(TST0001) 경로가 새로 생기면 'NSCM 쓰기' 로 적음

판정
  오류 종료 = 종료 코드 0 아님, 또는 시간 초과, 또는 출력에 Traceback
  대상 아님 = 오류 종료 아니고 '대상 아님' 또는 '해당없음' 줄 있음
  정상 종료 = 그 밖

사용
  python -u Doc/vm_multi_project/p11/na_tools.py                결과 → Doc/vm_multi_project/p11/na_tools.json
  python -u Doc/vm_multi_project/p11/na_tools.py --only 1,82,I15  지정 번호만(결과 파일 안 씀)
  python -u Doc/vm_multi_project/p11/na_tools.py --selftest     판정 함수 자기 시험
"""
import csv, datetime, json, os, re, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
LIST = os.path.join(REPO, 'Doc', 'vm_multi_project', 'p3', 'spec_code_deferred.csv')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'na_tools.json')
SRC_PROJ = os.path.join(tempfile.gettempdir(), 'vm_p11_project')
WORK = os.path.join(tempfile.gettempdir(), 'vmo_na_run')
TS_DIR = os.path.join(REPO, 'nscm-fe', 'node_modules', 'typescript')
SID = 'TST0001'
TIMEOUT = 60
PY = sys.executable

# 파일 이름 → (인자, 이유). 인자 안 {S} = 시험 화면, {OUT} = 사본 안 출력 파일. 표에 없는 .py = [{S}]
MODES = {
    'asislive_scan.py': (['--out', '{OUT}'], '인자 없는 도구(출력만 사본으로)'),
    'backlog_types.py': ([], '인자 없는 도구'),
    'checklist_run.py': (['--selftest'], 'CheckList 전체 실행은 묶음 항목 35 흐름 시험 몫. --gate 는 해소 결과 파일이 없으면 설계상 종료 코드 1(AS-IS 와 무관)이라 자기 시험'),
    'chkspeed_scan.py': (['--out', '{OUT}'], '인자 없는 도구(출력만 사본으로)'),
    'dedup_general.py': (['--dry'], 'AI 판단 호출 없이 대상만'),
    'dedup_screen.py': (['{S}', '--dry'], 'AI 판단 호출 없이 대상만'),
    'doc_proof.py': ([], '인자 없는 도구'),
    'engine_selfcheck.py': (['--quick'], '전체 검사 금지 지시(묶음 끝 VMO 게이트)라 빠른 검사'),
    'evidence_check.py': (None, '입력 = AI 검토 봉투 파일(시험 프로젝트에 없음). 없는 봉투는 설계상 종료 코드 2(AS-IS 와 무관)라 모듈 읽기만'),
    'improve_discover.py': (['--out', '{OUT}'], '인자 없는 도구(출력만 사본으로)'),
    'judge_popup_selftest.py': (['--selftest'], '자기 시험 전용 파일'),
    'llm_desc.py': (['{S}', '--dry'], 'Claude 호출 없이 대상만'),
    'port_review.py': (['{S}', '--plan'], '이식 목록(코드, AI 없음)'),
    'row_probe.py': (['--selftest'], '행 재측정은 E2E 실행(run_verify --only)이라 자기 시험. 없는 행 지정은 설계상 종료 코드 3'),
    'run_docs_batch.py': (['--only', '{S}', '--workers', '1'], '시험 화면 1개'),
    'safe_io.py': (['--selftest'], '공용 함수 파일(실행 진입점 = 자기 시험)'),
    'save_diff.py': (['{S}'], '계획만(--run 없음, DB 실행 없음)'),
    'set_llm_review.py': ([], '현재 값 출력만(ON/OFF 쓰기 없음)'),
    'sources_extract.py': (['--only', 'dm'], '원천 1종'),
    'toolhealth_scan.py': (['--out', '{OUT}'], '인자 없는 도구(출력만 사본으로)'),
    'trace_all.py': (['--no-syn'], '인자 없는 도구'),
    'unverified_resolve.py': (['{S}', '--no-rerun'], '분류만(재측정 없음)'),
    'pkg_asis_map.py': (['{S}'], '대상 아님 판정이 DB 읽기보다 먼저'),
    'g2_asis.py': (['{S}', 's', 'b', 'x.json', 'C', 'v'], '대상 아님 판정이 DB 실행보다 먼저'),
    'asis_live_auto.py': (['{S}', '--mode', 'off'], '런처 구동 끔'),
    'facts_popup_accounts.py': (None, '계정 2개 run 폴더가 있어야 실행. 모듈 읽기만'),
    'expect_rows.py': (None, '실행 진입점 없는 모듈. 읽기만'),
    'asis_sp_src.py': (['DBO.TST0001_GET'], 'SP 이름 인자'),
}
# 오류 종료 때 붙이는 처리 중인 개선안(같은 원인). 파일 끝 → (개선안 번호, 원인). 판정은 바꾸지 않음
KNOWN = {
    '.selftest.js': ('20261205185346_SELF', 'lib selftest typescript 경로: 신규 프로젝트에 FE node_modules 없으면 실패'),
}
PY_FRAME_RE = re.compile(r'File "([^"]+)", line (\d+)')
JS_FRAME_RE = re.compile(r'\(?([A-Za-z]:[\\/][^():]+\.(?:js|ts|mjs|cjs)):(\d+)(?::\d+)?\)?')
EXC_RE = re.compile(r'^\s*([A-Za-z_][\w.]*(?:Error|Exception|Exit))\b[:\s]?(.*)$')


def err_where(out, file):
    """오류 출력에서 저장소 안 마지막 위치(상대 경로:줄). 못 찾으면 대상 파일:줄 미확인"""
    rp = REPO.replace('\\', '/').lower().rstrip('/') + '/'
    loc = ''
    for line in (out or '').splitlines():
        for rx in (PY_FRAME_RE, JS_FRAME_RE):
            for m in rx.finditer(line):
                p = m.group(1).replace('\\', '/')
                if p.lower().startswith(rp):
                    loc = '%s:%s' % (p[len(rp):], m.group(2))
    return loc or '%s:줄 미확인' % file


def err_cause(out, rc, timed):
    if timed:
        return '시간 초과(%d초)' % TIMEOUT
    exc = [l.strip() for l in (out or '').splitlines() if EXC_RE.match(l)]
    if exc:
        return exc[-1][:300]
    tail = [l.strip() for l in (out or '').splitlines() if l.strip()]
    return ('종료 코드 %s: %s' % (rc, tail[-1][:240])) if tail else '종료 코드 %s, 출력 없음' % rc


def err_class(x, out):
    """오류 종료 행 분류 칸. known = 개선안 번호, unknown = 파일:줄"""
    hit = next((v for k, v in KNOWN.items() if x['file'].endswith(k)), None)
    if hit:
        return {'err_class': 'known', 'proposal': hit[0], 'err_cause': hit[1], 'err_at': err_where(out, x['file'])}
    return {'err_class': 'unknown', 'proposal': '', 'err_cause': err_cause(out, x['rc'], x['timeout']), 'err_at': err_where(out, x['file'])}
# 체인에서 앞에 도는 도구. 같은 사본에서 먼저 실행(결과는 기록만, 판정은 본 도구로)
PRE = {
    'pattern_coverage.py': [os.path.join(REPO, 'tools', 'Harness', 'verify', 'gen_expect.py'), '{S}'],
}

# 항목 11~16 도구. 사본 1개에서 순서대로
NODE_PREFIX = "const path=require('path');const VM=%s;" % json.dumps(os.path.join(REPO, 'tools', 'VibeManager'))
ITEMS = [
    ('I11', '항목 11 마법사 필요 기능(요구 원장 화면 패턴 수)', 'tools/VibeManager/vm-wizard-panel.js, vm-tobe-propose.js needsFromSpec', 'node',
     NODE_PREFIX + "const P=process.env.VIBE_PROJECT;require(path.join(VM,'vm-wizard-panel.js'));"
     "const r=require(path.join(VM,'vm-tobe-propose.js')).needsFromSpec(path.join(P,'Doc','spec','screens.csv'));"
     "console.log('화면 '+r.total+', 패턴 '+r.patterns.length+', 필요 기능 '+r.needs.length+', 필수 '+r.needs.filter(n=>n.required).length);"),
    ('I12', '항목 12 마법사 9번 점검(요구 원장 생성기 1화면)', 'tools/VibeManager/vm-project-create.js check', 'node',
     NODE_PREFIX + "const r=require(path.join(VM,'vm-project-create.js')).check(process.env.VIBE_PROJECT,{skipTools:true,screen:'TST0001',repoRoot:%s});"
     "console.log('요구 원장 '+r.parser.status+' '+(r.parser.reason||''));console.log(r.summary);if(r.parser.status==='오류')process.exit(1);" % json.dumps(REPO)),
    ('I13', '항목 13 TO-BE 구성 제안(요구 원장 → 3안, 확정 조합 경고)', 'tools/VibeManager/vm-tobe-propose.js propose, check', 'node',
     NODE_PREFIX + "const fs=require('fs');const P=process.env.VIBE_PROJECT;const tp=require(path.join(VM,'vm-tobe-propose.js'));"
     "const r=tp.propose({spec:path.join(P,'Doc','spec','screens.csv')});const s=JSON.parse(fs.readFileSync(path.join(P,'vibe','tobe_stack.json'),'utf8').replace(/^\\uFEFF/,''));"
     "const c=tp.check(s.items||{});console.log('제안 '+(r.plans||[]).length+'안, 제외 '+(r.excluded||[]).length+'안, 필요 기능 '+(r.needs||[]).length+', 확정 조합 경고 '+c.warnings.length);"
     "if(!(r.plans||[]).length)process.exit(1);"),
    ('I14', '항목 14 요구 원장 → Fact Pack 투영', 'tools/packs/spec/doc-spec/gen/spec_project.py', 'py',
     [os.path.join(REPO, 'tools', 'packs', 'spec', 'doc-spec', 'gen', 'spec_project.py'), '--project', '{P}', '--test-confirm']),
    ('I15', '항목 15 원장(기대값 원천 = 요구 원장)', 'tools/Harness/verify/ledger.py', 'py',
     [os.path.join(REPO, 'tools', 'Harness', 'verify', 'ledger.py'), '{S}']),
    ('I16', '항목 16 대조표(기대값 원천 = 요구 원장)', 'tools/Harness/verify/mapping_trace.py', 'py',
     [os.path.join(REPO, 'tools', 'Harness', 'verify', 'mapping_trace.py'), '{S}']),
]

TS_LOADER = r"""
const fs=require('fs'),path=require('path'),Module=require('module');const ts=require(process.argv[1]);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:'commonjs',target:'es2020',esModuleInterop:true}}).outputText,f);
const m=require(process.argv[2]);const names=Object.keys(m);
console.log('모듈 읽음, 내보낸 이름 '+names.length+'개: '+names.slice(0,8).join(', '));
"""

NA_RE = re.compile(r'대상 아님|해당없음')
ERR_RE = re.compile(r'Traceback|\b\w*Error\b|\bERROR\b|Exception|오류')


def classify(rc, timed_out, out):
    """(상태, 대상 아님 줄, 오류 줄)"""
    lines = [l.rstrip() for l in (out or '').splitlines() if l.strip()]
    na = [l[:300] for l in lines if NA_RE.search(l)]
    err = [l[:300] for l in lines if ERR_RE.search(l)]
    if timed_out or rc != 0 or any('Traceback' in l for l in lines):
        return '오류 종료', na, err
    return ('대상 아님' if na else '정상 종료'), na, err


def kill_tree(p):
    try:
        subprocess.run(['taskkill', '/PID', str(p.pid), '/T', '/F'], capture_output=True, timeout=20)
    except Exception:
        try:
            p.kill()
        except Exception:
            pass


def run(cmd, proj):
    env = dict(os.environ, VIBE_PROJECT=proj, PYTHONIOENCODING='utf-8', PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1')
    t0 = time.time()
    p = subprocess.Popen(cmd, cwd=proj, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL,
                         creationflags=getattr(subprocess, 'CREATE_NEW_PROCESS_GROUP', 0))
    timed = False
    try:
        raw, _ = p.communicate(timeout=TIMEOUT)
    except subprocess.TimeoutExpired:
        timed = True
        kill_tree(p)
        try:
            raw, _ = p.communicate(timeout=20)
        except Exception:
            raw = b''
    return (p.returncode if not timed else None), timed, (raw or b'').decode('utf-8', errors='replace'), round(time.time() - t0, 1)


def fresh_copy(tag):
    d = os.path.join(WORK, tag)
    shutil.rmtree(d, ignore_errors=True)
    shutil.copytree(SRC_PROJ, d)
    return d


def fill(args, proj):
    o = os.path.join(proj, '_na_out.json')
    return [a.replace('{S}', SID).replace('{OUT}', o).replace('{P}', proj) for a in args]


def tool_cmd(f):
    name = os.path.basename(f)
    absf = os.path.join(REPO, f)
    if f.endswith('.py'):
        args, why = MODES.get(name, (['{S}'], '화면 ID 1개'))
        if args is None:
            mod = os.path.splitext(name)[0]
            code = 'import sys; sys.path.insert(0, %r); sys.path.insert(0, %r); import %s as m; print("모듈 읽음, 이름 %%d개" %% len([k for k in dir(m) if not k.startswith("_")]))' % (
                os.path.dirname(absf), os.path.join(REPO, 'tools', 'Harness'), mod)
            return 'import', [PY, '-u', '-c', code], why
        return 'run', [PY, '-u', absf] + args, why
    if f.endswith('.selftest.js'):
        return 'run', ['node', absf], '자기 시험 파일(실행 진입점)'
    if f.endswith('.ts'):
        return 'import', ['node', '-e', TS_LOADER, TS_DIR, absf], '실행 진입점 없는 lib 모듈. typescript 변환 뒤 읽기'
    if name == 'gen-e2e.js':
        return 'run', ['node', absf, SID], '시험 화면 1개 스펙 생성'
    return 'run', ['node', absf], '인자 없음'


def nscm_tst_paths():
    found = []
    for base in ('Doc/verify', 'Doc/asisfacts/screens', 'Doc/gen', 'Doc/tobefacts', 'Doc/e2e/specs', 'Doc/UI_CHECKLIST', 'Doc/asislive', 'Doc/spec', 'Doc/UI_TEST(SCP&SSP)'):
        d = os.path.join(REPO, base)
        if os.path.isdir(d):
            found += [base + '/' + n for n in os.listdir(d) if SID in n.upper()]
    return set(found)


def one(r):
    no, f = r['순번'], r['파일']
    mode, cmd, why = tool_cmd(f)
    proj = fresh_copy('T%02d' % int(no))
    pre = None
    if os.path.basename(f) in PRE:
        prc, ptimed, pout, _ = run([PY, '-u'] + fill(PRE[os.path.basename(f)], proj), proj)
        pl = [l for l in pout.splitlines() if l.strip()]
        pre = {'cmd': ' '.join(os.path.basename(x) if os.path.isabs(x) else x for x in fill(PRE[os.path.basename(f)], '<사본>')),
               'rc': prc, 'timeout': ptimed, 'tail': [l[:300] for l in pl[-2:]]}
    rc, timed, out, sec = run(fill(cmd, proj), proj)
    st, na, err = classify(rc, timed, out)
    lines = [l for l in out.splitlines() if l.strip()]
    x = {'no': int(no), 'file': f, 'kind': r['종류'], 'mode': mode, 'why': why, 'pre': pre,
         'cmd': ' '.join(os.path.basename(c) if os.path.isabs(c) and os.path.exists(c) else c for c in fill(cmd, '<사본>') if '\n' not in c),
         'rc': rc, 'timeout': timed, 'sec': sec, 'status': st, 'na_lines': na[:3], 'err_lines': err[:5],
         'head': [l[:300] for l in lines[:3]], 'tail': [l[:300] for l in lines[-2:]]}
    if st == '오류 종료':
        x.update(err_class(x, out))
    return x


def items_run(only):
    res = []
    proj = fresh_copy('ITEMS')
    # 시험 프로젝트 paths.spec(Doc/spec_src)에 원천 Markdown 3개를 넣음. 항목 13 과 같은 원천(Excel 표본은 같은 화면이라 뺌, tobe_confirm.json excludedSource)
    sd = os.path.join(proj, 'Doc', 'spec_src')
    os.makedirs(sd, exist_ok=True)
    src = os.path.join(REPO, 'Doc', 'vm_multi_project', 'p11', 'sample_src')
    for n in sorted(os.listdir(src)):
        if n.lower().endswith('.md'):
            shutil.copy2(os.path.join(src, n), os.path.join(sd, n))
    for tag, title, target, kind, cmd in ITEMS:
        if only and tag not in only:
            continue
        c = ['node', '-e', cmd] if kind == 'node' else [PY, '-u'] + fill(cmd, proj)
        rc, timed, out, sec = run(c, proj)
        st, na, err = classify(rc, timed, out)
        lines = [l for l in out.splitlines() if l.strip()]
        x = {'no': tag, 'file': target, 'kind': title, 'mode': 'run', 'why': '항목 11~16 도구(사본 1개에서 순서대로)',
             'cmd': 'node -e <%s>' % target if kind == 'node' else ' '.join(os.path.basename(a) if os.path.isabs(a) else a for a in fill(cmd, '<사본>')),
             'rc': rc, 'timeout': timed, 'sec': sec, 'status': st, 'na_lines': na[:3], 'err_lines': err[:5],
             'head': [l[:300] for l in lines[:3]], 'tail': [l[:300] for l in lines[-2:]]}
        if st == '오류 종료':
            x.update(err_class(x, out))
        res.append(x)
    return res


def blank_class(rows):
    """분류 칸이 빈 오류 종료 행(known 인데 개선안 번호 없음, unknown 인데 파일:줄 없음, 분류 없음)"""
    bad = []
    for x in rows:
        if x.get('status') != '오류 종료':
            continue
        c = x.get('err_class')
        if not ((c == 'known' and x.get('proposal')) or (c == 'unknown' and x.get('err_at'))):
            bad.append(x)
    return bad


def selftest():
    cases = [
        ('rc 0 + 대상 아님', classify(0, False, '대상 아님(신규 프로젝트)\n')[0], '대상 아님'),
        ('rc 0 + 해당없음', classify(0, False, 'X: 해당없음\n')[0], '대상 아님'),
        ('rc 0 일반', classify(0, False, 'ok\n')[0], '정상 종료'),
        ('rc 1', classify(1, False, '대상 아님\n')[0], '오류 종료'),
        ('시간 초과', classify(None, True, '')[0], '오류 종료'),
        ('rc 0 + Traceback', classify(0, False, 'Traceback (most recent call last):\n')[0], '오류 종료'),
        ('오류 줄 수집', len(classify(0, False, 'a\nKeyError: x\nb\n')[2]), 1),
        ('표에 없는 .py = 화면 1개', tool_cmd('tools/Harness/verify/asis_fp.py')[1][-1], '{S}'),
        ('.ts = 모듈 읽기', tool_cmd('tools/E2E/lib/cellclear.ts')[0], 'import'),
        ('.selftest.js = node 실행', tool_cmd('tools/E2E/lib/popk3.selftest.js')[1][0], 'node'),
        ('항목 11~16 = 6개', len(ITEMS), 6),
        ('Traceback 저장소 안 마지막 위치', err_where('Traceback (most recent call last):\n  File "%s", line 127, in <module>\n  File "C:\\Python311\\Lib\\json\\__init__.py", line 9, in load\nFileNotFoundError: x\n'
                                            % os.path.join(REPO, 'tools', 'Harness', 'verify', 'doc_proof.py'), 'tools/Harness/verify/doc_proof.py'), 'tools/Harness/verify/doc_proof.py:127'),
        ('node 스택 위치', err_where('Error: Cannot find module\n    at Object.<anonymous> (%s:4:12)\n' % os.path.join(REPO, 'tools', 'E2E', 'lib', 'popk3.selftest.js'), 'x'), 'tools/E2E/lib/popk3.selftest.js:4'),
        ('위치 없음 = 파일:줄 미확인', err_where('rc 1\n', 'tools/a.py'), 'tools/a.py:줄 미확인'),
        ('예외 줄 = 원인', err_cause('Traceback\nFileNotFoundError: [Errno 2] x\n', 1, False), 'FileNotFoundError: [Errno 2] x'),
        ('시간 초과 원인', err_cause('', None, True), '시간 초과(%d초)' % TIMEOUT),
        ('selftest.js 오류 = known 개선안 번호', err_class({'file': 'tools/E2E/lib/popk3.selftest.js', 'rc': 1, 'timeout': False}, '')['proposal'], '20261205185346_SELF'),
        ('그 밖 오류 = unknown 파일:줄', err_class({'file': 'tools/a.py', 'rc': 1, 'timeout': False}, 'boom\n')['err_class'] + ' ' + err_class({'file': 'tools/a.py', 'rc': 1, 'timeout': False}, 'boom\n')['err_at'], 'unknown tools/a.py:줄 미확인'),
        ('분류 칸 빈 행 셈', len(blank_class([{'status': '오류 종료', 'err_class': 'unknown', 'err_at': ''}, {'status': '오류 종료', 'err_class': 'known', 'proposal': 'P'}, {'status': '정상 종료'}])), 1),
    ]
    bad = [c for c in cases if c[1] != c[2]]
    for c in cases:
        print(('PASS ' if c[1] == c[2] else 'FAIL ') + c[0], '' if c[1] == c[2] else '(%r != %r)' % (c[1], c[2]))
    print('selftest %d/%d 통과' % (len(cases) - len(bad), len(cases)))
    return 1 if bad else 0


def main(argv):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    if '--selftest' in argv:
        return selftest()
    only = set()
    if '--only' in argv:
        i = argv.index('--only')
        only = {x.strip().upper() for x in (argv[i + 1] if i + 1 < len(argv) else '').split(',') if x.strip()}
    if not os.path.isfile(os.path.join(SRC_PROJ, 'vibe', 'project.json')):
        print('시험 프로젝트 없음: %s (개선안 20261205162009_SELF 가 만든 폴더)' % SRC_PROJ)
        return 2
    kind = json.load(open(os.path.join(SRC_PROJ, 'vibe', 'project.json'), encoding='utf-8-sig')).get('kind')
    rows = list(csv.DictReader(open(LIST, encoding='utf-8-sig')))
    if only:
        rows = [r for r in rows if r['순번'] in only]
    t0 = time.time()
    started = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    before = nscm_tst_paths()
    os.makedirs(WORK, exist_ok=True)
    with ThreadPoolExecutor(max_workers=6) as ex:
        res = list(ex.map(one, rows))
    res.sort(key=lambda x: x['no'])
    items = items_run(only) if (not only or any(x.startswith('I') for x in only)) else []
    after = nscm_tst_paths()
    new_nscm = sorted(after - before)
    allr = res + items
    blank = blank_class(allr)
    cnt = {}
    for x in allr:
        cnt[x['status']] = cnt.get(x['status'], 0) + 1
    err = [x for x in allr if x['status'] == '오류 종료']
    summary = {
        'tools': len(res), 'items': len(items), 'total': len(allr),
        'error_exit': len(err), 'na': cnt.get('대상 아님', 0), 'ok': cnt.get('정상 종료', 0),
        'error_exit_list': ['%s %s rc=%s%s' % (x['no'], x['file'], x['rc'], ' 시간 초과' if x['timeout'] else '') for x in err],
        'known': ['%s %s → %s' % (x['no'], x['file'], x.get('proposal', '')) for x in err if x.get('err_class') == 'known'],
        'known_by_proposal': {p: sum(1 for x in err if x.get('proposal') == p) for p in sorted({x.get('proposal') for x in err if x.get('err_class') == 'known'})},
        'unknown': [{'no': x['no'], 'file': x['file'], 'at': x.get('err_at', ''), 'cause': x.get('err_cause', '')} for x in err if x.get('err_class') == 'unknown'],
        'class_blank': [x['no'] for x in blank],
        'by_mode': {m: sum(1 for x in allr if x['mode'] == m) for m in ('run', 'import')},
        'nscm_writes': new_nscm,
    }
    for x in allr:
        print('%-4s %-8s rc=%-4s %5.1fs %s %s' % (x['no'], x['status'], x['rc'], x['sec'], x['file'], (x['na_lines'] or x['err_lines'] or x['tail'] or [''])[0][:120]))
    for x in err:
        print('  오류 분류 %-4s %-7s %s %s' % (x['no'], x.get('err_class', ''), x.get('proposal') or x.get('err_at', ''), x.get('err_cause', '')[:120]))
    print('도구 %d + 항목 %d = %d · 오류 종료 %d(known %d, unknown %d, 분류 빈 행 %d) · 대상 아님 %d · 정상 종료 %d · NSCM 쓰기 %d · %.1f초' % (
        len(res), len(items), len(allr), len(err), len(summary['known']), len(summary['unknown']), len(blank),
        summary['na'], summary['ok'], len(new_nscm), time.time() - t0))
    if only:
        shutil.rmtree(WORK, ignore_errors=True)
        return 1 if (blank or new_nscm) else 0
    doc = {
        'proposal': '20261205192500_SELF',
        'prev_proposal': '20261205161957_SELF_2',
        'exit_rule': '종료 코드 1 = 분류 칸 빈 오류 종료 행 또는 NSCM 쓰기 있음. 오류 종료 수는 시험받는 도구 상태라 종료 코드에 안 씀',
        'generator': 'Doc/vm_multi_project/p11/na_tools.py',
        'started_at': started, 'finished_at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'sec': round(time.time() - t0, 1),
        'project': {'root': '%TEMP%\\vm_p11_project', 'kind': kind, 'copy': '도구마다 %TEMP%\\vmo_na_run\\<번호> 사본, VIBE_PROJECT = 사본', 'screen': SID},
        'timeout_sec': TIMEOUT,
        'rule': {'오류 종료': '종료 코드 0 아님, 시간 초과, 출력에 Traceback', '대상 아님': '오류 종료 아니고 대상 아님 또는 해당없음 줄 있음', '정상 종료': '그 밖'},
        'source_list': 'Doc/vm_multi_project/p3/spec_code_deferred.csv',
        'summary': summary,
        'tools': res,
        'items_11_16': items,
    }
    with open(OUT, 'w', encoding='utf-8', newline='\n') as h:
        json.dump(doc, h, ensure_ascii=False, indent=1)
    print('결과 → %s' % os.path.relpath(OUT, REPO).replace('\\', '/'))
    shutil.rmtree(WORK, ignore_errors=True)
    print('사본 폴더 삭제: %s %s' % (WORK, '남음' if os.path.exists(WORK) else '없음'))
    return 1 if (blank or new_nscm) else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
