// VM 시험 전체 실행기 — test/t_*.js 를 돌려 파일별 결과를 모은다(자가진단 S2 · 개선안 반영 게이트가 쓴다)
//   사용: node test/run_all.js [VibeManager 폴더] [--json] [--only t_orch_watch,t_orch_errlog]
//   실제 Claude 를 부르는 시험(t_orch_agent_real · t_orch_agent_diag)은 돌리지 않는다.
//   판정: 종료코드 0 이고 'FAIL ' 로 시작하는 줄 · 'SOME FAIL' · 'LOAD_FAIL' 이 없으면 통과. 마지막 줄 = --json 이면 RESULT <JSON>, 아니면 RESULT_FILE <JSON 파일 경로>(2026-12-08)
//   2026-12-02 개선안 20261201043355_SELF_2: 환경변수 VM_TEST_PAR(기본 4, 시작 때 남은 메모리 3072MB 미만이면 1)만큼 동시에 돌림.
//     직전 실행에서 오래 걸린 시험을 먼저 시작함(직전 기록 없으면 이름순). files 는 이름순. VM_TEST_PAR=1 = 종전 순차 동작
//     동시 실행에서 실패한 시험은 나머지가 다 끝난 뒤 혼자 다시 돌린 결과로 판정. 다시 돌려 통과하면 parRerun 에 파일과 첫 실패를 남김
const cp = require('child_process'); const fs = require('fs'); const path = require('path'); const os = require('os');
// 2026-11-29 사용자 지시(속도 저하 원인 보완): CheckList E2E 가 CPU 를 먼저 쓰게 '보통 이하' 우선순위로 돈다(시험 자식 프로세스도 물려받음). 시험 내용·판정은 그대로. 끄기 = VM_TEST_PRIORITY=normal
if (process.env.VM_TEST_PRIORITY !== 'normal') { try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { } }
const args = process.argv.slice(2); const dir = path.resolve(args.find(a => !a.startsWith('--')) || path.join(__dirname, '..'));
// 개선안 20261218061444_SELF: --only 이름 끝 .js 를 떼고 비교(종전 't_x.js' 로 적으면 0개가 돌고 ALL OK). 잡힌 파일 0개면 SOME FAIL 로 끝냄
const only = (() => { const i = args.indexOf('--only'); return i >= 0 && args[i + 1] ? args[i + 1].split(',').map(s => s.trim().replace(/\.js$/i, '')).filter(Boolean) : null; })();
const SKIP = ['t_orch_agent_real.js', 't_orch_agent_diag.js']; const TIMEOUT = 300000; const MAXBUF = 32 * 1024 * 1024;
const files = fs.readdirSync(path.join(dir, 'test')).filter(f => /^t_.*\.js$/.test(f) && !SKIP.includes(f) && (!only || only.includes(f.replace(/\.js$/, '')))).sort();
// 개선안 20261214144845_INC: 시작 때 1개로 정해도 시험 1개가 끝날 때마다 다시 계산해 늘림(줄이지는 않음). 사건 20261214_144219 = 12:52 1587MB 로 1개 시작, 12:57 3533MB 회복 뒤에도 1개로 돌아 907초
//   VM_TEST_PAR 를 준 실행은 그 값 고정. 결과 par, parWhy = 시작 값, parMax = 가장 컸던 동시 개수, parUp = [{sec, from, to, why}]. --json 이면 30초마다 stdout 에 PROG 한 줄
const parOf = () => {
  const v = parseInt(process.env.VM_TEST_PAR, 10); if (v >= 1) return { n: v, why: `VM_TEST_PAR=${v}` };
  // 2026-12-03 사용자 지시 '게이트 시간이 너무 길어요': 남은 메모리 4096MB 이상이면 코어 절반(최대 8). 11:20~11:24 실측 4개 111.1초, 6개 80.8초, 8개 67.0초·60.5초(181/181 통과, 남은 메모리 최저 5617MB)
  const free = Math.round(os.freemem() / 1048576); const cores = (os.cpus() || []).length || 1; const big = Math.max(4, Math.min(8, Math.floor(cores / 2)));
  return free < 3072 ? { n: 1, why: `남은 메모리 ${free}MB < 3072MB` } : free < 4096 ? { n: 4, why: `남은 메모리 ${free}MB < 4096MB` } : { n: big, why: `기본(남은 메모리 ${free}MB, 코어 ${cores})` };
};
const PAR = parOf();
const HUMAN = !args.includes('--json');
const out = { dir, at: new Date().toISOString(), files: [], pass: 0, fail: 0, skipped: SKIP, rerun: [], removed: [], par: PAR.n, parWhy: PAR.why, parMax: PAR.n, parUp: [], parRerun: [] };
const t00 = Date.now();
// 직전 실행의 파일별 소요(오래 걸린 시험 먼저 시작용). 저장소 밖 임시 폴더에 둠(VM 폴더 변경 감지에 걸리지 않게)
// 개선안 20261212213649_SELF: 고정 사본(vm-freeze.js)은 폴더 이름이 매번 달라 VM_TEST_MS_DIR(저장소 VM 폴더)로 기록 이름을 만듦. 시험이 띄우는 다른 run_all 에 넘어가지 않게 읽고 지움
const msGiven = !!process.env.VM_TEST_MS_DIR; const msDir = msGiven ? path.resolve(process.env.VM_TEST_MS_DIR) : dir; delete process.env.VM_TEST_MS_DIR;
const MSFILE = path.join(os.tmpdir(), `vm_run_all_ms_${require('crypto').createHash('md5').update(msDir.toLowerCase()).digest('hex').slice(0, 12)}.json`);
// 개선안 20261217181134_INC: 시험이 임시 폴더에 만든 VM 표본(t_a.js 1~4행)으로 run_all 을 부를 때마다 %TEMP% 에 기록 파일 1개가 쌓임(12-17 42,374개).
//   VM 폴더가 %TEMP% 아래이고 VM_TEST_MS_DIR 을 주지 않은 실행은 소요 기록을 쓰지 않음. VM_TEST_MS_DIR 을 준 실행(고정 사본)은 종전대로 씀
const underTmp = p => { const t = path.resolve(os.tmpdir()).toLowerCase() + path.sep; return path.resolve(p).toLowerCase().startsWith(t); };
const MS_WRITE = msGiven || !underTmp(msDir);
//   이미 쌓인 기록은 저장소 VM 폴더 실행에서 하루 1번(%TEMP%/vm_run_all_clean.stamp) 마지막 수정 뒤 7일(orch.selfDeleteMinDays 기본) 지난 것만 지움.
//   지우기 전 목록과 크기를 <저장소>/.vibe/orch/selfcheck/delete_log.jsonl 에 남김. 그 폴더가 없으면 지우지 않음. 지금 쓰는 MSFILE 은 남김
const cleanOldMs = () => {
  try {
    const T = os.tmpdir(); const stamp = path.join(T, 'vm_run_all_clean.stamp'); const now = Date.now();
    try { if (now - fs.statSync(stamp).mtimeMs < 86400000) return; } catch { }
    const logDir = path.join(path.resolve(msDir, '..', '..'), '.vibe', 'orch', 'selfcheck'); if (!fs.existsSync(logDir)) return;
    fs.writeFileSync(stamp, new Date(now).toISOString());
    const lim = now - 7 * 86400000; const del = []; let bytes = 0;
    for (const f of fs.readdirSync(T)) {
      if (!/^vm_run_all_ms_[0-9a-f]{12}\.json$/.test(f) || path.join(T, f) === MSFILE) continue;
      try { const s = fs.statSync(path.join(T, f)); if (s.isFile() && s.mtimeMs < lim) { del.push({ f, size: s.size }); bytes += s.size; } } catch { }
    }
    if (!del.length) return;
    fs.appendFileSync(path.join(logDir, 'delete_log.jsonl'), JSON.stringify({ at: new Date(now).toISOString(), id: '20261217181134_INC', title: `%TEMP% 시험 소요 기록 vm_run_all_ms_*.json ${del.length}개 삭제(${bytes}바이트)`, minDays: 7, dir: T, deleted: del.map(x => `${x.f} ${x.size}`), kept: [] }) + '\n');
    let n = 0; for (const x of del) { try { fs.rmSync(path.join(T, x.f)); n++; } catch { } }
    out.msClean = { deleted: n, of: del.length, bytes };
  } catch { }
};
const prevMs = (() => { try { return JSON.parse(fs.readFileSync(MSFILE, 'utf8')) || {}; } catch { return {}; } })();
// 2026-11-26 개선안 20261126180319_VISION: 여러 세션이 같은 VM 폴더를 고치는 동안 전체 실행을 돌리면, 시험이 도는 사이 소스가 바뀌어 실패하는 일이 있음
//   (11-26 17:37 t_run_end.js · orch-agent.js 같은 분 수정, 17:45 t_om_job.js·t_lk_job.js 단독 통과). 실패한 시험 중 그 시험이 도는 동안 VM 폴더 *.js, *.json, test/*.js 가 바뀐 것만 단독 1번 다시 돌린다.
//   다시 돌려 통과하면 통과로 두고 rerun 목록에 바뀐 파일을 남긴다. 바뀐 파일이 없거나 다시 돌려도 실패하면 종전대로 실패
const mkRec = (f, t0, stdout, stderr, code) => {
  const text = `${stdout || ''}\n${stderr || ''}`; const lines = text.split(/\r?\n/).filter(l => l.trim());
  const pass = lines.filter(l => /^PASS /.test(l)).length; const failLines = lines.filter(l => /^FAIL |^LOAD_FAIL|^SOME FAIL|^ERROR /.test(l));
  // 2026-11-27 S-Y 보고: t_claude_usage.js 가 PASS 6 뒤 예외로 끝났는데 결과에 마지막 줄만 남아 원인 미확인. 종료 코드 0 이 아니면 stderr 끝 20줄을 errTail 로 남김
  const errTail = code !== 0 ? String(stderr || '').split(/\r?\n/).filter(l => l.trim()).slice(-20).map(l => l.slice(0, 300)) : [];
  return { t0, rec: { file: f, ok: code === 0 && !failLines.length, code, pass, fail: failLines.filter(l => /^FAIL /.test(l)).length, failLines: failLines.slice(0, 5).map(l => l.slice(0, 200)), last: (lines[lines.length - 1] || '').slice(0, 160), ...(errTail.length ? { errTail } : {}), ms: Date.now() - t0 } };
};
// 2026-12-03 사용자 지시 '게이트 시간이 너무 길어요': 시험 자식에게 workbench 후속 프로세스 조회 끔(VM_TEST_NO_DESC=1), Claude 결과 뒤 입력 닫기 대기 2500 → 200ms.
//   시험의 가짜 Claude 는 자식 프로세스를 띄우지 않음. 11:12 실측 PowerShell 조회 70회 69.2초. 종전 동작 = VM_TEST_REAL_WAIT=1
const TEST_ENV = process.env.VM_TEST_REAL_WAIT === '1' ? process.env : Object.assign({}, process.env, { VM_TEST_NO_DESC: process.env.VM_TEST_NO_DESC || '1', VM_TEST_CLAUDE_IDLE_MS: process.env.VM_TEST_CLAUDE_IDLE_MS || '200' });
// 개선안 20261216020630_INC: --trace <출력 JSON> = 시험마다 읽은 파일(node fs 읽기, 실행한 python 의 open, import 한 .py/.pyc, 폴더 목록)을 기록해 표로 남김.
//   node = NODE_OPTIONS --require 추적 모듈(자식 프로세스 env 에도 넣음), python = PYTHONPATH 앞 sitecustomize.py 의 audit hook. python -I 로 띄운 자식은 기록하지 못함
//   표 = { at, root, tests: { 't_x.js': { files: [저장소 기준 경로], dirs: [목록을 읽은 폴더] } } }. 자가진단 S2 가 VM 밖 변경으로만 무효가 됐을 때 다시 실행할 시험을 고르는 데 씀
const TRACE_OUT = (() => { const i = args.indexOf('--trace'); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? path.resolve(args[i + 1]) : null; })();
const TRACE_DIR = TRACE_OUT ? path.join(os.tmpdir(), `vm_trace_${process.pid}`) : null;
const TRACE_NODE = `'use strict';const fs=require('fs');const path=require('path');let F=process.env.VM_TRACE_FILE;const TD=process.env.VM_TRACE_DIR;const B=path.basename(process.argv[1]||'');
if(!F&&TD&&/^t_.*\\.js$/.test(B)){F=path.join(TD,B+'.log');process.env.VM_TRACE_FILE=F;}
if(F&&!global.__vmTrace){global.__vmTrace=1;const ap=fs.appendFileSync;const seen=new Set();let busy=false;
const note=(k,p)=>{if(busy)return;try{if(p&&typeof p==='object'&&p.href)p=require('url').fileURLToPath(p);else if(Buffer.isBuffer(p))p=p.toString();if(typeof p!=='string'||!p)return;const s=k+'\\t'+path.resolve(p);if(seen.has(s))return;seen.add(s);busy=true;ap(F,s+'\\n');}catch{}finally{busy=false;}};
const wrap=(o,n,k)=>{const f=o[n];if(typeof f!=='function')return;o[n]=function(p,...r){note(k,p);return f.call(this,p,...r);};};
for(const n of ['readFileSync','readFile','existsSync','statSync','stat','lstatSync','lstat','openSync','open','createReadStream','accessSync','access','copyFileSync','copyFile'])wrap(fs,n,'f');
for(const n of ['readdirSync','readdir','opendirSync','opendir'])wrap(fs,n,'d');
for(const n of ['readFile','stat','lstat','open','access','copyFile'])wrap(fs.promises,n,'f');for(const n of ['readdir','opendir'])wrap(fs.promises,n,'d');
const cp=require('child_process');const keep=['VM_TRACE_FILE','VM_TRACE_DIR','NODE_OPTIONS','PYTHONPATH'];
for(const n of ['spawn','spawnSync','execFile','execFileSync','exec','execSync','fork']){const f=cp[n];if(typeof f!=='function')continue;cp[n]=function(...a){for(const x of a)if(x&&typeof x==='object'&&!Array.isArray(x)&&x.env&&typeof x.env==='object'){for(const k of keep)if(process.env[k]&&k!=='PYTHONPATH'&&!(k in x.env))x.env[k]=process.env[k];if(process.env.PYTHONPATH){const pp=String(x.env.PYTHONPATH||'');const td=process.env.PYTHONPATH.split(path.delimiter)[0];if(!pp.split(path.delimiter).includes(td))x.env.PYTHONPATH=pp?td+path.delimiter+pp:td;}}return f.apply(this,a);};}}
`;
const TRACE_PY = `import os, sys
_F = os.environ.get('VM_TRACE_FILE')
if _F:
    _seen = set()
    _busy = [False]
    def _vm_trace(ev, args):
        if _busy[0]:
            return
        if ev == 'open':
            k = 'f'
        elif ev in ('os.listdir', 'os.scandir'):
            k = 'd'
        else:
            return
        try:
            p = args[0] if args else None
            if p is None:
                p = '.'
            if isinstance(p, int):
                return
            if isinstance(p, bytes):
                p = p.decode('utf-8', 'replace')
            s = k + '\\t' + os.path.abspath(os.fspath(p))
            if s in _seen:
                return
            _seen.add(s)
            _busy[0] = True
            with open(_F, 'a', encoding='utf-8') as fh:
                fh.write(s + '\\n')
        except Exception:
            pass
        finally:
            _busy[0] = False
    sys.addaudithook(_vm_trace)
`;
if (TRACE_DIR) { fs.mkdirSync(TRACE_DIR, { recursive: true }); fs.writeFileSync(path.join(TRACE_DIR, 'vm_trace.js'), TRACE_NODE); fs.writeFileSync(path.join(TRACE_DIR, 'sitecustomize.py'), TRACE_PY); }
const traceLog = f => path.join(TRACE_DIR, `${f}.log`);
// 추적 실행 = 시험 자식 env 에 추적 폴더(VM_TRACE_DIR)를 넣음. 시험 프로세스의 추적 모듈이 자기 시험 파일 이름으로 VM_TRACE_FILE 을 정해 자식에게 물려줌. 바깥 추적의 VM_TRACE_FILE 은 비움(안쪽 run_all --trace 가 바깥 기록에 섞이지 않게)
if (TRACE_DIR) Object.assign(TEST_ENV, { VM_TRACE_DIR: TRACE_DIR, VM_TRACE_FILE: '', NODE_OPTIONS: `${TEST_ENV.NODE_OPTIONS ? `${TEST_ENV.NODE_OPTIONS} ` : ''}--require "${path.join(TRACE_DIR, 'vm_trace.js').replace(/\\/g, '/')}"`, PYTHONPATH: TRACE_DIR + (TEST_ENV.PYTHONPATH ? path.delimiter + TEST_ENV.PYTHONPATH : '') });
/** 추적 기록 → 저장소 기준 경로(소문자 비교는 읽는 쪽). __pycache__/x.cpython-NN.pyc 는 x.py 로 바꿈. 저장소 밖, node_modules, 추적 폴더는 뺌 */
function traceTable(root) {
  const tests = {}; const rootN = path.resolve(root).replace(/\\/g, '/'); const rl = rootN.toLowerCase() + '/';
  // 개선안 20261214231447_SELF: 고정 사본에서 돌면 정션 너머 읽기가 저장소 루트 경로로 남음. msDir(저장소 VM 폴더)의 루트도 같은 상대 경로로 셈
  const rl2 = path.resolve(msDir, '..', '..').replace(/\\/g, '/').toLowerCase() + '/';
  const rel = a => { let p = path.resolve(a).replace(/\\/g, '/'); const pl = p.toLowerCase(); const hit = pl.startsWith(rl) ? rl : pl.startsWith(rl2) ? rl2 : null; if (!hit) return null; p = p.slice(hit.length); if (/(^|\/)node_modules\//i.test(p)) return null; const m = /^(.*\/)?__pycache__\/([^/.]+)\.[^/]*\.pyc$/i.exec(p); return m ? `${m[1] || ''}${m[2]}.py` : p; };
  for (const f of files) {
    let t = ''; try { t = fs.readFileSync(traceLog(f), 'utf8'); } catch { }
    const fs1 = new Set(), ds = new Set();
    for (const l of t.split(/\r?\n/)) { const i = l.indexOf('\t'); if (i < 0) continue; const p = rel(l.slice(i + 1)); if (!p) continue; (l[0] === 'd' ? ds : fs1).add(p); }
    tests[f] = { files: [...fs1].sort(), dirs: [...ds].sort() };
  }
  return { at: new Date().toISOString(), root: rootN, tests };
}
// 비동기 실행(동시 실행용). 시간 제한·출력 상한은 종전 spawnSync 와 같음(제한 넘으면 '오류 ETIMEDOUT')
const runOne = f => new Promise(resolve => {
  const t0 = Date.now(); let so = '', se = '', killed = null, done = false, ch = null, tm = null, late = null;
  const end = code => { if (done) return; done = true; clearTimeout(tm); clearTimeout(late); resolve(mkRec(f, t0, so, se, code)); };
  try { ch = cp.spawn(process.execPath, [path.join(dir, 'test', f), dir], { windowsHide: true, env: TEST_ENV }); } catch (e) { return end(`오류 ${e.code || e.message}`); }
  ch.stdout.setEncoding('utf8'); ch.stderr.setEncoding('utf8');
  ch.stdout.on('data', d => { if (so.length < MAXBUF) so += d; }); ch.stderr.on('data', d => { if (se.length < MAXBUF) se += d; });
  tm = setTimeout(() => { killed = 'ETIMEDOUT'; try { ch.kill(); } catch { } late = setTimeout(() => end(`오류 ${killed}`), 5000); }, TIMEOUT);
  ch.on('error', e => end(`오류 ${e.code || e.message}`));
  ch.on('close', (code, sig) => end(killed ? `오류 ${killed}` : code == null ? `신호 ${sig}` : code));
});
const changedSince = ms => { const res = []; for (const [sub, re] of [['', /\.(js|json)$/], ['test', /\.js$/]]) { let names = []; try { names = fs.readdirSync(path.join(dir, sub)); } catch { continue; } for (const n of names) { if (!re.test(n)) continue; try { const st = fs.statSync(path.join(dir, sub, n)); if (st.isFile() && st.mtimeMs >= ms) res.push(sub ? `${sub}/${n}` : n); } catch { } } } return res; };
const print = rec => {
  if (!HUMAN) return;
  if (rec.removed) { console.log(`DEL  ${rec.file}  실행 중 삭제(실패로 세지 않음)`); return; }
  console.log(`${rec.ok ? 'OK  ' : 'FAIL'} ${rec.file}  PASS ${rec.pass}${rec.failLines.length ? `  ${rec.failLines[0].slice(0, 120)}` : ''}${rec.rerun ? '  (재실행 통과)' : ''}${rec.parRerun ? '  (동시 실패, 혼자 다시 돌려 통과)' : ''}  ${Math.round(rec.ms / 100) / 10}s`);
  if (!rec.ok && rec.errTail) { const t = rec.errTail; const i = t.findIndex(l => /^\s*\w*Error\b|^\s*\w+Error:/.test(l)); for (const l of (i >= 0 ? t.slice(Math.max(0, i - 3), i + 4) : t.slice(-8))) console.log(`     | ${l}`); } // 예외 문구 줄 앞 3줄(파일:줄, 코드), 뒤 3줄(호출 위치)
};
const finish = rec => { out.files.push(rec); if (!rec.removed) { out.pass += rec.pass; out.fail += rec.fail; } print(rec); };
// 2026-11-26 개선안 20261126190701_SELF: 실행 도중 지워진 시험(다른 세션이 만들다 지운 파일)은 실패로 세지 않고 removed 로 따로 적음(19:00 t_session_continue.js 실측)
const asRemoved = (f, rec) => { if (rec.ok || fs.existsSync(path.join(dir, 'test', f))) return false; rec.ok = true; rec.removed = '실행 중 삭제'; rec.fail = 0; out.removed.push(f); return true; };
// 실패 판정: 그 시험이 도는 동안 소스가 바뀌었으면 단독 1회 재실행(rerun). solo = 동시 실행에서 실패한 시험이면 소스 변경이 없어도 혼자 다시 돌려 그 결과로 판정
const settle = async (f, t0, rec, solo) => {
  if (asRemoved(f, rec)) return rec;
  if (rec.ok) return rec;
  const changed = changedSince(t0); // 그 시험 시작 뒤 바뀐 파일만(앞 시험이 바꾼 파일은 넣지 않음)
  if (changed.length) {
    const again = (await runOne(f)).rec;
    if (asRemoved(f, again)) return again;
    out.rerun.push({ file: f, changed: changed.slice(0, 10), first: { code: rec.code, fail: rec.fail, failLines: rec.failLines.slice(0, 2) }, ok: again.ok });
    if (again.ok) { again.rerun = `실행 중 소스 변경 뒤 단독 재실행 통과(바뀐 파일 ${changed.slice(0, 5).join(', ')}${changed.length > 5 ? ` 외 ${changed.length - 5}` : ''})`; return again; }
    return rec;
  }
  if (!solo) return rec;
  const again = (await runOne(f)).rec;
  if (asRemoved(f, again)) return again;
  const first = { code: rec.code, fail: rec.fail, failLines: rec.failLines.slice(0, 2), ms: rec.ms };
  if (again.ok) { out.parRerun.push({ file: f, first }); again.parRerun = `동시 실행 중 실패, 혼자 다시 돌려 통과(첫 실패 ${first.failLines[0] || `종료 코드 ${first.code}`})`.slice(0, 300); return again; }
  again.parSolo = `동시 실행 실패 뒤 혼자 다시 돌려도 실패(첫 실패 ${first.failLines[0] || `종료 코드 ${first.code}`})`.slice(0, 300); return again;
};
(async () => {
  // 시작 1개 = 이름순(종전 순차), 2개 이상 = 오래 걸린 시험 먼저(직전 기록 있는 것 소요 큰 순, 기록 없는 것은 그 뒤 이름순)
  const order = PAR.n <= 1 ? files.slice() : files.slice().sort((a, b) => { const x = prevMs[a], y = prevMs[b]; if (x != null && y != null) return y - x || (a < b ? -1 : 1); if (x != null) return -1; if (y != null) return 1; return a < b ? -1 : a > b ? 1 : 0; });
  const failed = []; let next = 0, live = 0; const ws = [];
  let pAt = t00, nDone = 0;
  const prog = () => { nDone++; if (HUMAN || Date.now() - pAt < 30000) return; pAt = Date.now(); console.log(`PROG ${nDone}/${order.length} 동시 ${out.parMax} ${Math.round((pAt - t00) / 1000)}초 (시작 ${out.par}: ${out.parWhy})`); };
  // 시험 1개가 끝날 때마다 다시 계산. 지금보다 크면 작업자를 늘림(줄이지 않음)
  const raise = () => { if (next >= order.length) return; const p = parOf(); if (p.n <= out.parMax) return; out.parUp.push({ sec: Math.round((Date.now() - t00) / 1000), from: out.parMax, to: p.n, why: p.why }); out.parMax = p.n; fill(); };
  // 동시 1개일 때 난 실패 = 종전 순차대로 바로 판정(solo false). 2개 이상일 때 난 실패 = 나머지가 다 끝난 뒤 혼자 다시 돌림
  const worker = async () => { while (next < order.length) { const f = order[next++]; const { t0, rec } = await runOne(f); if (rec.ok || asRemoved(f, rec)) finish(rec); else if (out.parMax <= 1) finish(await settle(f, t0, rec, false)); else failed.push({ f, t0, rec }); prog(); raise(); } };
  const fill = () => { while (live < Math.min(out.parMax, order.length)) { live++; ws.push(worker()); } };
  fill(); for (let i = 0; i < ws.length; i++) await ws[i];
  failed.sort((a, b) => (a.f < b.f ? -1 : 1));
  for (const x of failed) finish(await settle(x.f, x.t0, x.rec, true));
  out.files.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  out.sec = Math.round((Date.now() - t00) / 100) / 10; out.ok = out.files.every(x => x.ok);
  if (only && !out.files.length) { out.ok = false; out.onlyMiss = `--only ${only.join(',')} 에 맞는 시험 파일 0개`; if (HUMAN) console.log(`FAIL --only 에 맞는 시험 파일 0개(${only.join(',')})`); }
  if (MS_WRITE) { try { const ms = { ...prevMs }; for (const r of out.files) if (!r.removed) ms[r.file] = r.ms; fs.writeFileSync(MSFILE, JSON.stringify(ms)); } catch { } }
  if (MS_WRITE && !msGiven) cleanOldMs();
  if (TRACE_OUT) { const tt = Date.now(); try { const tb = traceTable(path.resolve(dir, '..', '..')); fs.mkdirSync(path.dirname(TRACE_OUT), { recursive: true }); fs.writeFileSync(TRACE_OUT, JSON.stringify(tb)); out.trace = { out: TRACE_OUT, tests: Object.keys(tb.tests).length, ms: Date.now() - tt }; } catch (e) { out.trace = { error: String(e.message || e).slice(0, 200) }; } try { fs.rmSync(TRACE_DIR, { recursive: true, force: true }); } catch { } }
  if (HUMAN) {
    for (const p of out.parRerun) console.log(`PAR  ${p.file}  동시 실행 중 실패, 혼자 다시 돌려 통과  첫 실패: ${(p.first.failLines[0] || `종료 코드 ${p.first.code}`).slice(0, 120)}`);
    console.log(`${out.ok ? 'ALL OK' : 'SOME FAIL'}  파일 ${out.files.filter(x => x.ok).length}/${out.files.length}  PASS ${out.pass}  FAIL ${out.fail}  재실행 ${out.rerun.length}  삭제 ${out.removed.length}  동시 ${out.par}  동시실패 단독통과 ${out.parRerun.length}  ${out.sec}s`);
  }
  // 2026-12-08 사용자 '토큰을 아끼기 위해서 할수 있는 보완': 사람용 출력(--json 없음)은 RESULT JSON 을 파일로만 남기고 경로 1줄만 보임.
  //   실측(12-08 06:5x, 지난 7일 세션 기록): run_all 명령 결과 997건이 뒤 응답에서 다시 읽힌 양 29.7M토큰, 그중 500자 넘는 줄(RESULT JSON 한 줄, 252파일 약 60KB)이 든 결과 22.4M.
  //   사람용 줄(파일별 OK/FAIL, 실패 첫 줄, 예외 끝줄, PAR, 합계)은 그대로. --json(자가진단 S2, 반영 게이트)은 종전대로 RESULT <JSON>
  if (HUMAN) { const rf = path.join(os.tmpdir(), `vm_run_all_result_${require('crypto').createHash('md5').update(dir.toLowerCase()).digest('hex').slice(0, 12)}.json`); try { fs.writeFileSync(rf, JSON.stringify(out)); console.log('RESULT_FILE ' + rf); } catch { console.log('RESULT ' + JSON.stringify(out)); } }
  else console.log('RESULT ' + JSON.stringify(out));
  process.exit(out.ok ? 0 : 1);
})();
