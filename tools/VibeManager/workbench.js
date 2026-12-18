'use strict';
const dfmt = require('./date-fmt'); // 2026-11-23 사용자: VM 일자 = Windows 일자 형식
// VibeManager 1.5 — 워크벤치 (멀티 인스턴스 · 리본 메뉴 · 내부 탭 FLOW/이력 · 첨부 · 자동 컨텍스트/하네스 · 로딩 애니)
//   왼쪽: 전체 메뉴 아코디언 (quick.json 그룹 + 단계·DoD·룰/Hook/하네스·환경설정)
//   오른쪽 위: 작업출력 / Claude / 화면현황 / FLOW / 이력 (탭=언더라인, 버튼=필) + 로딩 스피너
//   오른쪽 아래: 프롬프트 + 첨부(📎) + 전송·새세션·새화면·새창·지우기·중지
//   멀티: ➕ 새 창 → 각 패널이 독립 Claude 세션·화면ID·procs·attached 보유
//   자동: 화면ID 가 있으면 컨텍스트 자동 첨부, S5/S4/S3 등 신규 UI·GAP 작업은 하네스 자동 ON
const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
// 개선안 20261125034940_SELF_2(R218): 수선 회차 안에서 돌리지 않는 전체 재검증 작업(반복이 끝나고 해소 게이트 통과 때 1회만)
const REPAIR_FULL_RERUN = new Set(['S8.verify', 'S8.checklistRecheck', 'S8.verifyIfStale']);
// SCP·SSP 화면 VALIDATION 취합 화면 파일(Doc/화면분석서/{SCP|SSP}_화면_VALIDATION_취합_<최신>/<ID>.md) — 2026-10-23 사용자 지시: 검증 관련 작업 참고자료
function valRefOf(p, id) {
  try { const r = require(path.join(path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'lib', 'valref.js')).find({ validationRefDir: path.join(p.root, 'Doc', '화면분석서') }, id); return r && r.screen ? r.screen : ''; } catch { return ''; }
}
const cp = require('./proc-registry').cp('workbench');
const promptPanel = require('./prompt-panel');
const flow = require('./flow-panel');
const history = require('./history');
// 2026-11-19 VMO P1: 실행 사건 기록(.vibe/orch/events.jsonl). 모듈이 없거나 기록에 실패해도 본 작업은 그대로 진행한다
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }
// 개선안 20261214230647_VISION: 화면 전송 작업 이름을 멈춤 기록(host-lag.js)에 남김. 모듈이 없으면 함수만 실행
let hostLag = null; try { hostLag = require('./host-lag'); } catch { hostLag = null; }
const lagWrap = (n, fn) => (hostLag ? hostLag.wrap(n, fn) : fn());
function evt(p, type, data) { try { if (!orchEv || !p || !p.vibeDir) return; orchEv.init(p.vibeDir); orchEv.emit(type, data); } catch { } }
// 개선안 20261120005942_INC: 실행 중 체인(runId → { p, evCh, t0 }). VM 창이 끝날 때(extension.deactivate) 끝 기록 없이 사라지지 않게 chain.end(aborted) 를 남긴다
//   (실측: events.jsonl:38 체인 job "" · 21:53 체인 4건이 끝 기록 없이 사라져 R5 사건 4건)
const liveChains = new Map();
const chainKeys = new Set(); // 개선안 20261201090236_SELF_2(R319): 시작 처리 중인 '체인 label|화면 ID' · await 전에 넣고 끝나면 뺌
function busyChains() { return liveChains.size; } // 개선안 20261202171747_SELF: 프로젝트 전환 모듈이 실행 중 체인 수를 읽음
// 개선안 20261202171747_SELF(VM 멀티 프로젝트 P2): 창 상태 키는 vm-state-key 를 거침. NSCM = 종전 키 이름 그대로
const SK = require('./vm-state-key');
function projOfPaths(p) { const pj = (p && p.project) || {}; const id = String(pj.id || SK.DEFAULT_PROJECT); return { id, name: String(pj.name || id) }; }
function projOf(api) { try { return projOfPaths(api && api.paths()); } catch { return projOfPaths(null); } }
const skey = (api, name) => SK.key(projOf(api).id, name);
// 머리 윗줄 '프로젝트: <이름>'. VM 창은 #top 첫 줄, VMO 창은 body 첫 줄에 넣고 'project' 메시지로 갱신. 인자 = paths() 값
// 2026-12-18 사용자 지시 '버튼 추가': 머리를 누르거나 Enter 를 치면 'selectProject' 메시지 → onMsg 가 명령 vibeManager.selectProject 실행. vscode 는 창 본문 스크립트의 acquireVsCodeApi 값(누를 때 읽음)
const PROJ_CLICK_JS = `<script>(function(){var h=document.getElementById('projHead');if(!h)return;var go=function(){try{vscode.postMessage({type:'selectProject'});}catch(e){}};h.addEventListener('click',go);h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});})();</script>`;
const projHeadHtml = p => `<div id="projHead" class="projhead" role="button" tabindex="0" title="눌러서 VM 프로젝트 선택" style="flex:none;font-size:11px;opacity:.75;padding:2px 8px;cursor:pointer">프로젝트: ${esc(projOfPaths(p).name)}</div>${PROJ_CLICK_JS}`;
const PROJ_HEAD_JS = `<script>window.addEventListener('message',function(e){var m=e.data||{};if(m.type!=='project')return;var h=document.getElementById('projHead');if(h)h.textContent='프로젝트: '+(m.name||m.id||'');});</script>`;
// 2026-11-20 사용자 지시 '창 다시 로드 뒤 작업 재개': 체인 진행 기록 .vibe/orch/chain_progress/<runId>.json
//   단계 시작마다 기록(끝난 단계 결과 res, 보드에 올린 단계 shown, 지금 단계 cur). 정상 종료·사용자 중지 = 삭제. 창 다시 로드·VS Code 종료 = interruptedAt, resumeFrom 남김
//   재개 = runChain(..., { resume }) 끊긴 단계부터. 체인 정의 지문(sig)이 다르면 재개 거부. 유효 24시간
const PROG_TTL_MS = 24 * 3600 * 1000; // 기본값. 2026-11-20 설정 vibeManager.jobs.interruptedKeepHours 를 따름(0 = 기한 없음)
function progTtlMs() { try { const v = require('./vm-settings').get('jobs.interruptedKeepHours'); if (v != null && v !== '' && !isNaN(Number(v))) return Number(v) > 0 ? Number(v) * 3600000 : Infinity; } catch { /* 설정 읽기 실패 = 기본값 */ } return PROG_TTL_MS; }
const progDir = p => path.join(p.vibeDir, 'orch', 'chain_progress');
function chainSig(steps) { const t = (steps || []).map(st => [st.task || '', st.title || '', st.claudeOf || '', st.claude ? 'c' : ''].join('|')).join(String.fromCharCode(10)); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return `${(steps || []).length}:${h.toString(36)}`; }
// 개선안 20261125000907_VISION 재개 원장: 끊긴 실행의 상태는 이 원장(chain_progress)에만 쓴다. VMW 화면 카드, Workbench 재개 띠, VMO 상황판은 ledgerView 하나로 읽기만 한다.
//   원장 필드 = state(running, cut) · resumedFrom(계보) · screen(필수) · sub.inner(단계 안 재개 지점 참조 { tool, runId }). 옛 기록은 읽을 때 state 를 interruptedAt 으로 계산한다
//   화면 ID 빈 기록은 쓰지 않는다(2026-11-23 18:46 WB1_1795427182442_ai screen '' 가 VMO 에만 보이던 사례). 반환 = 썼는가
const progRefused = new Set();
function progWrite(p, rec) {
  if (!rec || !rec.runId) return false;
  if (!String(rec.screen || '').trim() && !rec.free) { if (!progRefused.has(rec.runId)) /* 2026-12-03 VMA 창 기록(free)은 화면 ID 없이 씀 */ { progRefused.add(rec.runId); evt(p, 'progress.refuse', { runId: rec.runId, screen: '', job: rec.job || '', why: '화면 ID 없음' }); } return false; }
  rec.state = rec.failedAt ? 'failed' : rec.interruptedAt ? 'cut' : 'running'; // 개선안 20261202043220_VISION: 스크립트 단계 실패로 끝난 체인 = failed
  try { fs.mkdirSync(progDir(p), { recursive: true }); require('./fs-retry').writeFileSyncRetry(path.join(progDir(p), `${rec.runId}.json`), JSON.stringify(rec), 'utf8'); return true; } catch { return false; /* 기록 실패 = 재개 불가일 뿐 */ }
}
// 개선안 20261120184524_SELF_2: 지운 뒤 progress.drop 사건을 남김. why = resume, userDrop, ttl, jobRemove, normalEnd. 파일이 없어 안 지웠으면 사건 없음. 반환 = 지웠는가
function progDel(p, runId, why) {
  const f = path.join(progDir(p), `${runId}.json`); let r = null; try { r = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { /* 없음·깨짐 */ }
  try { fs.unlinkSync(f); } catch { return false; }
  evt(p, 'progress.drop', { runId, screen: (r && r.screen) || '', job: (r && r.job) || '', why: why || '' }); return true;
}

/** 2026-11-20 19:08 실측: 창 다시 로드(18:56:53) 뒤에도 18:47 실행의 checklist_run(43504) → run_verify(30288) → Playwright 가 살아 남아, 재개 실행이 그 시험 데이터 잠금을 기다렸다(Workbench 에 대기 줄 1줄만 보임).
 *  재개 기록의 pids(단계 프로세스 PID · 시작 ms)에서 끊긴 실행이 남긴 프로세스를 찾아 트리째 끝낸다. 기록 주인 VM 이 살아 있으면(다른 창이 돌리는 중) 건드리지 않는다.
 *  찾는 법: 기록 PID 가 살아 있고 생성 시각이 시작 ms 와 5초 안이면 그 PID, 부모가 집합 안이고 생성 시각이 시작 ms 뒤면 자손(PID 재사용 방지). 반환 = 끝낸 [{ pid, name }] */
async function reapOrphans(p, rec) {
  if (rec && rec.ownerPid && rec.ownerPid !== process.pid && pidAlive(rec.ownerPid)) return [];
  return reapList(p, rec, 'reapOrphans');
}
/** 개선안 20261214160357_SELF: 프로세스 목록 조회는 이 함수 1개로 함(powershell 명령 1개, 비동기라 확장 메인 스레드를 막지 않음). 시한 8초, 시간 초과면 1번 다시 조회.
 *  o = { p, by, runId, screen }. 반환 { ok, out, why, dur }. 실패(ok false)를 빈 목록으로 보지 않음. 실패면 사건 proc.list.fail(by, why, dur)과 오류 기록 1줄(<by>.list)을 남김. 예외를 던지지 않음 */
const PROC_LIST_MS = 8000;
async function procList(cmd, o = {}) {
  const q0 = Date.now(); let why = '';
  for (let left = 1; ; left--) {
    const r = await new Promise(res => { try { cp.execFile('powershell', ['-NoProfile', '-Command', cmd], { encoding: 'utf8', windowsHide: true, timeout: PROC_LIST_MS, maxBuffer: 8 * 1024 * 1024 }, (err, out, se) => res({ err, out, se })); } catch (err) { res({ err }); } });
    if (!r.err) return { ok: true, out: String(r.out || ''), why: '', dur: Date.now() - q0 };
    const late = r.err.killed && r.err.code !== 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER';
    why = (late ? 'ETIMEDOUT' : typeof r.err.code === 'number' ? `종료코드 ${r.err.code} ${String(r.se || '').trim().split(/\r?\n/)[0]}`.trim() : String(r.err.code || r.err.message || r.err)).slice(0, 200);
    if (!late || left <= 0) break;
  }
  const dur = Date.now() - q0; const at = { runId: o.runId || '', screen: o.screen || '' }; // 사건의 ms 는 기록 시각이라 조회 소요는 dur
  try { require('./orch-errlog').note('workbench', `${o.by || 'procList'}.list`, `프로세스 목록 조회 실패: ${why} (${dur}ms)`, at); } catch { /* 기록 실패 */ }
  evt(o.p, 'proc.list.fail', Object.assign({ by: o.by || '', why, dur }, at));
  return { ok: false, out: '', why, dur };
}
/** 실행 시작 6초 전 뒤에 생긴 프로세스 목록 명령. 줄 = PID|부모 PID|생성 ms|이름 */
function procListCmd(pids) {
  const t0 = Math.min(...pids.map(x => Number(x.ms)));
  const since = new Date(t0 - 6000).toISOString().replace(/[-:T]/g, '').replace('Z', '000+000'); // WMI 시각(UTC)
  return `Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,CreationDate,Name -Filter "CreationDate >= '${since}'" | ForEach-Object { '{0}|{1}|{2}|{3}' -f $_.ProcessId, $_.ParentProcessId, ([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds(), $_.Name }`;
}
/** 목록 출력에서 기록 PID([{ pid, ms, end }])와 그 자손을 고름. 반환 Map(pid → { pid, ppid, ms, name }).
 *  end(끝난 ms)가 있으면 그 PID 의 자식은 시작과 끝 사이에 생긴 것만 봄(끝난 뒤 같은 PID 를 받은 다른 프로그램의 자식을 끝내지 않음) */
function leftoverSet(text, pids) {
  const t0 = Math.min(...pids.map(x => Number(x.ms)));
  const all = String(text || '').split(/\r?\n/).map(l => l.split('|')).filter(a => a.length >= 4 && /^\d+$/.test(a[0])).map(a => ({ pid: Number(a[0]), ppid: Number(a[1]), ms: Number(a[2]), name: a.slice(3).join('|').trim() }));
  const set = new Map();
  for (const x of pids) { const q = all.find(a => a.pid === Number(x.pid)); if (q && Math.abs(q.ms - Number(x.ms)) <= 5000) set.set(q.pid, q); }
  const fromRoot = a => pids.some(x => Number(x.pid) === a.ppid && (!x.end || (a.ms >= Number(x.ms) - 1000 && a.ms <= Number(x.end) + 1000)));
  let grew = true; while (grew) { grew = false; for (const a of all) if (!set.has(a.pid) && (fromRoot(a) || set.has(a.ppid)) && a.ms >= t0 - 1000 && a.pid !== process.pid) { set.set(a.pid, a); grew = true; } }
  return set;
}
/** 개선안 20261210001447_SELF(R463): 중지한 실행이 남긴 프로세스 정리. taskkill /T 는 부모가 먼저 끝난 자손을 찾지 못함.
 *  rec = { runId, screen, pids: [{ pid, ms, end }] }. 확장 호스트를 멈추지 않게 비동기로 조회하고 끝냄. 반환 Promise<[{ pid, name }]> */
async function reapStopped(p, rec) { return reapList(p, rec, 'reapStopped'); }
/** reapOrphans, reapStopped 공용 본문: 실행 시작 6초 전 뒤에 생긴 프로세스만 조회(개선안 20261211154309_INC)하고 기록 PID 와 자손을 트리째 끝냄. 조회 실패 = [] 와 사건 proc.reap.fail */
async function reapList(p, rec, by) {
  try {
    const pids = (rec && Array.isArray(rec.pids) ? rec.pids : []).filter(x => x && Number(x.pid) > 0 && Number(x.ms) > 0);
    if (!pids.length || process.platform !== 'win32') return [];
    const stop = by === 'reapStopped'; const at = { screen: rec.screen || '', runId: rec.runId || '' }; const tag = stop ? { by: 'stop' } : {};
    const r = await procList(procListCmd(pids), Object.assign({ p, by }, at));
    if (!r.ok) { evt(p, 'proc.reap.fail', Object.assign({ why: r.why, dur: r.dur }, at, tag)); return []; }
    const set = leftoverSet(r.out, pids); const done = [];
    const kill = pid => new Promise(res => cp.execFile('taskkill', ['/PID', String(pid), '/T', '/F'], { encoding: 'utf8', windowsHide: true, timeout: 15000 }, err => res(!err)));
    for (const a of [...set.values()].filter(x => !set.has(x.ppid))) if (await kill(a.pid)) done.push(...[...set.values()].filter(x => x === a || isUnder(x, a, set)));
    if (done.length) evt(p, 'proc.reap', Object.assign({ ownerPid: stop ? process.pid : rec.ownerPid || null, pids: done.map(x => x.pid), names: done.map(x => x.name) }, at, tag));
    return done.map(x => ({ pid: x.pid, name: x.name }));
  } catch (e) { require('./orch-errlog').note('workbench', by, e); return []; }
}
function isUnder(x, top, set) { let c = x; for (let i = 0; i < 20 && c; i++) { if (c.ppid === top.pid) return true; c = set.get(c.ppid); } return false; }
// 2026-11-20 사용자 지시 '작업재개는 중단된 시점이나 그 바로 이전단계부터 … 처음부터 시작하는 것이면 재시작': 단계 안 재개 표시와 신호
const RESUME_NOTE = '창 다시 로드로 이 작업이 중단됐습니다. 지금 파일 상태를 먼저 확인하고, 이미 끝난 부분은 다시 하지 말고 끊긴 지점부터 이어서 진행하세요.';
const resumePrompt = text => `${RESUME_NOTE}\n\n[원래 지시]\n${text}`;
const scriptResumeCache = new Map();
/** 스크립트 단계가 단계 안 재개(VM_RESUME 신호)를 지원하는가 = 스크립트 원문에 VM_RESUME 처리가 있음 */
function scriptResumes(p, api, taskId) {
  try {
    const t = api && api.findTask ? api.findTask(taskId) : null; if (!t || !t.script) return false;
    const f = api.subst ? api.subst(t.script, Object.assign({}, p, { inputs: {} })) : t.script; const mt = fs.statSync(f).mtimeMs; const k = `${f}|${mt}`;
    if (!scriptResumeCache.has(k)) scriptResumeCache.set(k, /VM_RESUME/.test(fs.readFileSync(f, 'utf8')));
    return scriptResumeCache.get(k);
  } catch { return false; }
}
/** 2026-11-20 R4 세션 요청: 같은 스크립트라도 인자에 따라 단계 안 재개 여부가 다른 작업(steps.json resumeArg { flag, inner, why } · 예 pipeline.js --phase 4·5 만).
 *  반환 null = resumeArg 없음(스크립트 원문 판단으로) · { ok, why } */
function argResume(api, r) {
  const t = api && api.findTask ? api.findTask(r.curTask) : null; const ra = t && t.resumeArg; if (!ra || !ra.flag) return null;
  const args = Array.isArray(r.curArgs) ? r.curArgs : []; const k = args.indexOf(ra.flag); const v = k >= 0 ? String(args[k + 1] || '') : '';
  const inner = (ra.inner || []).map(String);
  if (v && inner.includes(v)) return { ok: true, why: '' };
  return { ok: false, why: v ? `${ra.flag.replace(/^-+/, '')} ${v}: 단계 안 재개 없음` : `${ra.flag.replace(/^-+/, '')} ${inner.join('·')} 만 단계 안 재개` };
}
/** 재개 기록 → 이어갈 지점 문구와 재시작 여부. { text, restart } */
function resumePlan(p, api, r) {
  const sub = (r && r.sub) || {}; const no = r.resumeFrom || ((r.cur || 0) + 1);
  const head = r.single ? String(r.label || 'AI 작업').slice(0, 60) : `${no}/${r.steps || '?'}단계${r.curName ? ` '${String(r.curName).slice(0, 40)}'` : ''}`;
  let detail = ''; let restart = false;
  if (r.failedAt) return { text: `${head} · 실패한 단계 처음부터, 앞 단계는 이전 실행 결과 사용`, restart: false }; // 개선안 20261202043220_VISION
  if (r.single) detail = sub.session ? 'AI 세션 이어받기(끊긴 지점부터)' : '새 AI 세션으로 이어서(파일 상태 기준)';
  else if (sub.round) detail = `수선 ${sub.round}회차${sub.stage === 'rerun' ? ' 재실행' : ''}부터${sub.session && sub.stage !== 'rerun' ? '(AI 세션 이어받기)' : ''}`;
  else if (r.curActor === 'claude') detail = sub.session ? 'AI 세션 이어받기(끊긴 지점부터)' : '새 AI 세션으로 이어서(파일 상태 기준)';
  else if (r.curTask && argResume(api, r) !== null) { const ar = argResume(api, r); if (ar.ok) detail = `단계 안 끊긴 지점부터${sub.prog ? `(끊길 때 ${sub.prog})` : ''}`; else { restart = true; detail = `이 단계는 처음부터(${ar.why})${sub.prog ? ` · 끊길 때 ${sub.prog}` : ''}`; } }
  else if (r.curTask && scriptResumes(p, api, r.curTask)) detail = `단계 안 끊긴 지점부터${sub.prog ? `(끊길 때 ${sub.prog})` : ''}`;
  else { restart = true; detail = `이 단계는 처음부터${sub.prog ? `(끊길 때 ${sub.prog})` : ''} · 단계 안 재개 미지원`; }
  return { text: `${head} · ${detail}`, restart };
}
/** 단독 AI 메뉴 뒤 증명 단계(proofTasks) · 후속 단계(postTask). 2026-11-20 재개 경로와 공용으로 분리 */
async function claudeMenuAfter(wb, p, label, r, effId) {
              const src2 = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items).find(x => x.label === label) || { label };
              // 2026-11-11 EN-03/EN-05: 보완 뒤 증명 단계 — quick 항목 proofTasks(예 ["S8.pkgGate"]). 프롬프트의 "적용 후 확인" 지시 대신 엔진이 사내 DB 를 실측한다. 종료코드 0 이 아니면 경고(보완 결과는 유지)
              if (Array.isArray(src2.proofTasks) && r && r.ok && effId) {
                for (const pt of src2.proofTasks) {
                  wb.out('task', `\n── 증명 단계: ${pt} (${effId}). 보완 결과를 사내 DB 실측으로 확인\n`, 'cmd');
                  const pcp = await wb.runTaskStreaming(p, pt, effId, { noConfirm: true, inFlow: true });
                  if (pcp !== 0) wb.out('task', `증명 단계 ${pt} 종료코드 ${pcp}. 2 = FAIL 있음, 3 = 미측정 있음. 위 출력의 FAIL·ERROR 줄을 확인하세요(보완이 증명되지 않은 상태)\n`, 'warn');
                  else wb.out('task', `증명 단계 ${pt} 통과\n`, 'ok');
                }
              }
              if (src2.postTask && r && r.ok && effId) {
                wb.out('task', `\n── 후속 단계: ${src2.postTask} (${effId}). 클라우드 이관 파일 사전 생성\n`, 'cmd');
                const pc2 = await wb.runTaskStreaming(p, src2.postTask, effId, { noConfirm: true, inFlow: true });
                if (pc2 !== 0) wb.out('task', `후속 단계 종료코드 ${pc2}. 이관 메뉴 실행 시 그 자리에서 다시 만듭니다\n`, 'warn');
              }
            }
function pidAlive(pid) { if (!pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
/** 재개 가능한 체인 기록 목록. filter = { screen, job, wb } 일부. 끊긴(interruptedAt) 것과 주인 VM 프로세스가 사라진 것만. 24시간 넘은 것 제외 */
function resumable(p, filter) {
  const out = []; let names = []; try { names = fs.readdirSync(progDir(p)).filter(n => n.endsWith('.json')); } catch { return out; }
  for (const n of names) {
    let r = null; try { r = JSON.parse(fs.readFileSync(path.join(progDir(p), n), 'utf8')); } catch { continue; }
    if (!r || !r.runId) continue; const age = Date.now() - (r.updatedMs || 0);
    const failed = !!r.failedAt; const cut = failed || !!r.interruptedAt || (r.ownerPid && r.ownerPid !== process.pid && !pidAlive(r.ownerPid)); if (!cut) continue;
    if (age > progTtlMs()) { if (n === `${r.runId}.json`) progDel(p, r.runId, 'ttl'); else try { fs.unlinkSync(path.join(progDir(p), n)); } catch { /* 이미 지움 */ } continue; } // 2026-11-20 중단 뒤 설정 시간이 지난 재개 기록 = 자동 삭제(종전 = 목록에서만 뺌)
    if (!String(r.screen || '').trim() && !r.free) continue; // 재개 원장: 화면 ID 빈 옛 기록은 세 창 모두 보이지 않음(설정 시간 뒤 위 ttl 로 지움). 2026-12-03 VMA 창 기록(free)은 화면 ID 없이 둠
    if (failed !== !!(filter && filter.failed)) continue; // 개선안 20261202043220_VISION: 실패 기록은 filter.failed 로 부를 때만(자동 재개 목록에 넣지 않음)
    if (filter && filter.free && !r.free) continue; // 2026-12-03 사용자 지시 'VMA 도 다시 로드 뒤 작업 재개': VMA 창 = VMA 기록만
    if (filter && filter.screen && r.screen !== String(filter.screen).toUpperCase()) continue;
    if (filter && filter.job != null && (r.job || '') !== filter.job) continue;
    if (filter && filter.noJob && r.job) continue;
    out.push(Object.assign({ resumeFrom: (r.cur || 0) + 1 }, r, { state: failed ? 'failed' : 'cut' }));
  }
  return out.sort((a, b) => (b.updatedMs || 0) - (a.updatedMs || 0));
}
/** 개선안 20261125000907_VISION 재개 원장 조회(세 창 공용). who = 'vmw'(key = 작업 번호) · 'wb'(key = 화면 ID) · 'vmo'(전체). 반환 = 끊긴(cut) 원장 기록, 최신 먼저 */
function ledgerView(p, who, key) {
  if (who === 'vmw') return resumable(p, { job: String(key || '') }).filter(r => !!r.job);
  if (who === 'wb') return key ? resumable(p, { screen: key }) : [];
  if (who === 'vma') return resumable(p, { free: true }); // 2026-12-03 VMA 창(화면 ID 없음)의 끊긴 AI 대화
  if (who === 'failed') return resumable(p, key ? { failed: true, job: String(key) } : { failed: true }); // 개선안 20261202043220_VISION: 실패로 끝난 체인(key = 작업 번호, 없으면 전체)
  return resumable(p);
}
// 개선안 20261122000646_SELF: 실행 끝 기록 단일화. 중지 길(중지 단추, stopInst, 창 닫기, abortRunningChains, job-runner stop·stopScreen·requeueScreen·dispose)은 endRun 만 부른다.
//   종전 = 길마다 stopReq, stopBy, user.stop, chain.end 를 따로 남기고 일부를 빠뜨림(events.jsonl user.stop 37줄 중 runId 있는 줄 4줄). 읽는 쪽(orch-watch, orch-improve, orch-usercheck)이 60초, 5초, 10분 시각 차이로 실행을 추정함
//   endRun = 그 창 stopReq 지정과 프로세스 종료(stopAll · sync 선택) + user.stop 1줄(runId, job, screen, by, why) + 그 runId 의 chain.end 에 쓸 stopped, stopBy 표시(lv.stopBy).
//   같은 runId 를 다시 부르면(VS Code 종료 때 job-runner.dispose 뒤 abortRunningChains) 프로세스 종료만 다시 하고 user.stop 을 또 남기지 않는다. by 없이 부르면 errlog 에 남기고 by '미지정'
/** 이 창(WB)이 지금 돌리는 체인 runId. 없으면 '' */
function runIdOf(wb) { const lv = wb && wb._lv; const id = lv && lv.evCh && lv.evCh.runId; return id && liveChains.get(id) === lv ? id : ''; }
/** o = { by, why, sync, wb(체인이 없을 때 창), job, noEvent(체인 밖 AI 호출 기록 = 사건 없음) }. 반환 { runId, by, logged } */
function endRun(runId, o) {
  o = o || {}; const lv = runId ? liveChains.get(runId) || null : null; const wb = o.wb || (lv && lv.wb) || null;
  let by = String(o.by || '');
  if (!by) { try { require('./orch-errlog').note('workbench', 'endRun', `by 없이 부름, runId ${runId || '-'}, why ${o.why || '-'}`); } catch { /* 기록 실패 = 그대로 진행 */ } by = '미지정'; }
  const why = String(o.why || ''); const first = !(lv && lv.stopBy);
  if (lv && first) { lv.stopBy = by; lv.stopWhy = why; }
  const logged = first && !o.noEvent;
  if (logged) { // 중지 기록을 프로세스 종료보다 먼저 남겨 뒤따르는 proc.end, step.end 가 중지로 읽히게 한다
    const evCh = (lv && lv.evCh) || {}; let p = lv && lv.p; if (!p && wb && wb.api && wb.api.paths) try { p = wb.api.paths(); } catch { p = null; }
    evt(p, 'user.stop', { wb: evCh.wb != null ? evCh.wb : (wb ? wb.inst : ''), screen: evCh.screen || (wb ? wb.titleId || '' : ''), job: evCh.job || o.job || (wb && wb.jobId) || '', runId: runId || '', by, why, ms: Date.now() });
  }
  if (wb) { wb.stopBy = by; try { wb.stopAll({ sync: !!o.sync, logged: logged || (!first && !o.noEvent) }); /* 두 번째 부름 = 이미 남긴 1줄이 이 실행의 중지 기록 */ } catch (e) { try { require('./orch-errlog').note('workbench', 'endRun.stopAll', e); } catch { /* 기록 실패 */ } } }
  return { runId: runId || '', by, logged };
}
function abortRunningChains(why) {
  const reason = why || 'VM 창 종료로 중단'; let n = 0;
  for (const [runId, lv] of liveChains) {
    if (lv.aborted) continue; lv.aborted = true; n++; /* 2026-11-23 사용자 '18:46 재개 대기 건': 18:46:30 답을 받고 18:46:32 창이 닫혀 끝난 AI 대화가 재개 대기로 남음. 마지막 입력 뒤 정상 답을 받은 체인 밖 AI 대화는 재개 기록을 지움 */ if (lv.single && lv.wb && lv.wb._resultOkMs && lv.wb._resultOkMs >= Math.max(lv.t0 || 0, lv.wb._inputMs || 0)) { progDel(lv.p, runId, 'resultDone'); endRun(runId, { by: 'VS Code 종료', why: 'vscode.dispose', sync: true, noEvent: true }); continue; }

    if (lv.prog) { lv.prog.interruptedAt = history.nowLocal ? history.nowLocal() : new Date().toISOString(); lv.prog.resumeFrom = (lv.prog.cur || 0) + 1; lv.prog.updatedMs = Date.now(); lv.prog.why = reason; if (progWrite(lv.p, lv.prog)) evt(lv.p, 'progress.cut', { runId, screen: lv.prog.screen || '', job: lv.prog.job || '', resumeFrom: lv.prog.resumeFrom }); } // 재개 표시(동기 기록) · 개선안 20261120184524_SELF_2 사건
    // user.stop 을 먼저 남겨 감시기가 이 chain.end 로 R11, CheckList 정체 사건을 만들지 않게 한다. sync = 비동기 taskkill 은 확장 호스트가 먼저 끝나 실행되지 않음(2026-11-20 18:47 실행 고아)
    endRun(runId, { by: 'VS Code 종료', why: 'vscode.dispose', sync: true, noEvent: !!lv.single }); // 체인 밖 AI 호출 기록 = 재개 표시만(체인 사건 없음)
    if (lv.single) continue;
    evt(lv.p, 'chain.end', Object.assign({ ok: false, aborted: true, why: reason, failNo: null, ms_run: Date.now() - lv.t0, okN: 0, repairs: 0, hold: 0, md: '' }, abortCounts(lv.prog), lv.evCh, { runId, stopped: true, stopBy: lv.stopBy || 'VS Code 종료' }));
  }
  liveChains.clear();
  return n;
}
/** 개선안 20261120115806_VISION: 끊긴 체인의 단계별 실행 수. prog.res(끝난 단계) + 끊길 때 돌던 단계(cur · curActor)를 actor 별로 센다. 종전 = claudeRan 0, scriptRan 0 고정 */
function abortCounts(prog) {
  const res = (prog && Array.isArray(prog.res)) ? prog.res : [];
  const rows = res.map(r => ({ no: r.no, task: r.task || '', actor: r.actor || '', status: r.status, exit: r.code, sec: r.sec }));
  if (prog && prog.curActor && (prog.cur || 0) >= res.length) rows.push({ no: (prog.cur || 0) + 1, task: prog.curTask || '', actor: prog.curActor, status: 'ABORTED', exit: null, sec: 0 });
  const ran = rows.filter(r => r.status !== 'SKIP' && r.status !== 'NOT_RUN');
  return { claudeRan: ran.filter(r => r.actor === 'claude').length, claudeSkipped: rows.filter(r => r.actor === 'claude' && (r.status === 'SKIP' || r.status === 'NOT_RUN')).length, scriptRan: ran.filter(r => r.actor === 'script').length, rows };
}

let seq = 0;
let instSeq = 0;
const panels = new Set();  // WB 인스턴스 집합
let lastWB = null;
let orchWB = null;         // 2026-11-19 VMO 창(1개) — panels 에 넣지 않는다
// 개선안 20261202133233_SELF(규칙 R341, 사용자 지시 2026-12-02 12:46): VM 소스 백업 계정과 원격은 이 한 곳에서 정함.
//   PC 전역 git 계정, 저장소에 등록된 origin 주소에 기대지 않고 계정과 URL 을 명시해 push 함. 프로젝트 소스 Git(업로드, 다운로드)은 이 값을 쓰지 않음
const VM_BACKUP = Object.freeze({ user: 'leekc297', url: 'https://github.com/leekc297/NSCM_NEW.git' });
// Source Backup push 대상. quick.json credUser 가 있으면 VM 전용 계정과 같아야 함. 계정이 leekc297 이 아니거나 비었으면, URL 이 비었으면 err 를 돌려주고 push 하지 않음
function vmBackupTarget(item, conf) {
  const c = conf || VM_BACKUP; const user = String(c.user || '').trim(); const url = String(c.url || '').trim();
  const given = String((item && item.credUser) || '').trim();
  let err = '';
  if (!user) err = 'VM 백업 계정이 비어 있음';
  else if (user !== 'leekc297') err = `VM 백업 계정이 leekc297 이 아님(${user})`;
  else if (given && given !== user) err = `quick.json Source Backup credUser(${given})가 VM 백업 계정 ${user} 와 다름`;
  else if (!/^https:\/\/github\.com\/[^/\s]+\/[^/\s]+\.git$/.test(url)) err = `VM 백업 원격 URL 이 비었거나 형식이 다름(${url || '빈 값'})`;
  const branch = String(c.branch || (item && item.branch) || 'main').trim();
  if (!err && !/^[A-Za-z0-9._\/-]{1,100}$/.test(branch)) err = `VM 백업 브랜치 형식이 다름(${branch})`;
  return { user, url, branch, err, credArg: err ? '' : `-c credential.https://github.com.username=${user} -c credential.https://github.com.helper=manager ` }; // 2026-12-15: 백업 계정은 leekc297(VM_BACKUP). 업로드 경로(gyucheollee297)와 같게 Windows 자격 증명 관리자(manager)를 이 명령에만 붙임. 전역 설정은 바꾸지 않음. 백업 push 에 manager 가 필요한 사유는 미확인(확인 뒤 적음)
}
// 2026-12-07 사용자 지시 '설정에 SOURCE BACKUP 주소 및 계정': VM 설정 화면 연결, 계정 묶음이 쓰는 vibe/project.json git.backup 의 url, branch 를 씀(없으면 VM_BACKUP).
//   계정은 VM_BACKUP.user(leekc297) 고정. project.json credUser 가 다르면 vmBackupTarget 이 멈춤(2026-12-02 사용자 지시 'VM 소스 백업 = leekc297 만')
function vmBackupConf(p) {
  const g = require('./vm-settings-conn').gitConf(p, 'backup'); const s = v => String(v || '').trim();
  const cu = s(g.credUser); return { user: cu && cu !== VM_BACKUP.user ? cu : VM_BACKUP.user, url: s(g.url) || VM_BACKUP.url, branch: s(g.branch) };
}
// 개선안 20261211092839_SELF(규칙 R10, 사용자 지시 2026-11-05 19:15): git-merge, git-fetch 의 계정과 원격 URL.
//   quick.json url, credUser 먼저, 없으면 vibe/project.json git.download 값. 등록된 원격 주소와 PC 전역 git 계정은 쓰지 않음
//   항목의 원격 이름이 git.download.remote 와 다르면 주소를 대신 쓰지 않고 err. 계정, URL, 원격 이름이 비었거나 형식이 다르면 err
function gitRemoteTarget(p, item) {
  const cn = require('./vm-settings-conn'); const s = v => String(v || '').trim(); const it = item || {}; const g = cn.gitConf(p, 'download');
  const remote = s(it.remote) || s(g.remote); const same = !s(g.remote) || remote === s(g.remote);
  const url = s(it.url) || (same ? s(g.url) : ''); const user = s(it.credUser) || (same ? s(g.credUser) : '');
  let err = '';
  if (!/^[A-Za-z0-9._][A-Za-z0-9._-]{0,99}$/.test(remote)) err = `원격 이름이 비었거나 형식이 다름(${remote || '빈 값'})`;
  else if (!url || cn.checkVal('url', url)) err = `원격 ${remote} 의 저장소 주소가 비었거나 형식이 다름(${url || '빈 값'}). vibe/project.json git.download.url 확인`;
  else if (!user || cn.checkVal('credUser', user)) err = `원격 ${remote} 의 계정이 비었거나 형식이 다름(${user || '빈 값'}). vibe/project.json git.download.credUser 확인`;
  return { remote, url, user, err, credArgs: err ? [] : ['-c', `credential.https://github.com.username=${user}`] };
}
/** 계정과 URL 을 명시한 fetch 인자 배열. branch '*' = 전체 브랜치. 받은 자리 = refs/remotes/<원격 이름>/<브랜치> */
const gitFetchArgs = (t, branch) => [...t.credArgs, 'fetch', t.url, `+refs/heads/${branch}:refs/remotes/${t.remote}/${branch}`];
// 2026-11-26 개선안 20261126164857_INC(후 2): Source Backup 3/3 push 전 검사. upstream..HEAD 에서 더하거나 바꾼 파일 중
//   .gitignore 제외 규칙에 걸리는 파일, stopBytes(100MB, GitHub 파일 한도) 넘는 파일 = push 멈춤 · warnBytes(50MB) 넘는 파일 = 경고 줄만.
//   크기 = 커밋에 든 blob 크기(git diff --raw + cat-file --batch-check, 디스크 파일과 무관). 읽기 명령만 씀. upstream 이 없으면 검사 안 함(ok, why)
function prePushCheck(cwd, upstream, lim) {
  const L = Object.assign({ stopBytes: 100 * 1048576, warnBytes: 50 * 1048576 }, lim || {});
  const g = (args, input) => cp.spawnSync('git', ['-c', 'core.quotepath=false', ...args], { cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28, input });
  if (g(['rev-parse', '--verify', '-q', upstream]).status !== 0) return { ok: true, skipped: `원격 기준 ${upstream} 없음`, stop: [], warn: [], ignored: [] };
  const raw = g(['diff', '--raw', '--no-abbrev', '--no-renames', '--diff-filter=AM', `${upstream}..HEAD`]);
  if (raw.status !== 0) return { ok: true, skipped: `git diff 실패 exit ${raw.status}`, stop: [], warn: [], ignored: [] };
  const rows = String(raw.stdout || '').split(/\r?\n/).map(l => /^:\d+ \d+ [0-9a-f]+ ([0-9a-f]+) [AM]\t(.+)$/.exec(l)).filter(Boolean).map(m => ({ sha: m[1], f: m[2] }));
  const sizes = new Map(); if (rows.length) { const cf = g(['cat-file', '--batch-check'], rows.map(r => r.sha).join('\n') + '\n'); for (const ln of String(cf.stdout || '').split(/\r?\n/)) { const m = /^([0-9a-f]+) blob (\d+)$/.exec(ln); if (m) sizes.set(m[1], Number(m[2])); } }
  const ign = rows.length ? new Set(String(g(['check-ignore', '--no-index', '--stdin'], rows.map(r => r.f).join('\n') + '\n').stdout || '').split(/\r?\n/).filter(Boolean)) : new Set();
  const list = rows.map(r => ({ f: r.f, size: sizes.get(r.sha) || 0 }));
  const ignored = list.filter(x => ign.has(x.f)); const stop = list.filter(x => x.size > L.stopBytes); const warn = list.filter(x => x.size > L.warnBytes && x.size <= L.stopBytes);
  return { ok: !ignored.length && !stop.length, files: list.length, stop, warn, ignored };
}
// 2026-11-26 개선안 20261126182424_SELF(R255): VMO Overall Review 카드에 지난 큰 그림 점검 결과(vision/<시각>.json)와 개념 재정립 문서(concept_*.md) 목록.
//   orch-vision.js meta() 는 마지막 1건만 줌. 결과마다 날짜, 요약, 목적 판단 수(어긋남), 그 결과로 등록한 개선안 id. 열기는 orch:visionOpen(VISION_FILE_RE 경로만)
const VISION_FILE_RE = /^\.vibe\/orch\/vision\/(\d{8}_\d{6}\.json|concept_[^/\\]+\.md|plan_[^/\\]+\.md)$/;
/** CheckList 1판 목표 시간(분) = harness.json orch.checklistTargetMin(없으면 최상위, 그것도 없으면 30). 웹뷰 CL_TGT(2026-11-27 개선안 20261127114237_VISION) */
function clTargetMinWb(p) { try { const h = require('./vibe-ctx').readHarnessOf(p); return Number(h.orch && h.orch.checklistTargetMin) || Number(h.checklistTargetMin) || 30; } catch { return 30; } }
function visionHistory(p, limit) {
  const dir = path.join(p.vibeDir || path.join(p.root, '.vibe'), 'orch', 'vision'); let names = []; try { names = fs.readdirSync(dir); } catch { return { results: [], concepts: [] }; }
  const rel = n => `.vibe/orch/vision/${n}`; const n = limit || 20;
  const results = names.filter(x => /^\d{8}_\d{6}\.json$/.test(x)).sort().reverse().slice(0, n).map(x => { let j = {}; try { j = JSON.parse(fs.readFileSync(path.join(dir, x), 'utf8')); } catch { j = {}; } const pu = Array.isArray(j.purposes) ? j.purposes : []; return { file: rel(x), at: j.at || '', summary: String(j.summary || '').slice(0, 160), purposes: pu.length, miss: pu.filter(q => q && q.verdict === '어긋남').length, proposals: Array.isArray(j.proposals) ? j.proposals.slice(0, 20) : [] }; });
  const concepts = names.filter(x => /^concept_.+\.md$/.test(x)).map(x => { let ms = 0; try { ms = fs.statSync(path.join(dir, x)).mtimeMs; } catch { ms = 0; } return { file: rel(x), name: x.replace(/^concept_/, '').replace(/\.md$/, ''), ms }; }).sort((a, b) => b.ms - a.ms).slice(0, n);
  return { results, concepts };
}
// 2026-11-26 개선안 20261126165225_INC: Source Backup 2/3 commit 은 git 자동 정리(maintenance.auto, gc.auto)를 끄고 실행. 끝나며 정리가 돌아 3/3 push 시작이 늦어지던 것 막음
const backupCommitArgs = msg => `-c core.safecrlf=false -c maintenance.auto=false -c gc.auto=0 commit -q -m "${String(msg).replace(/"/g, "'")}"`;
// 2026-11-25 규칙 R57(사용자 지시 2026-11-11 21:07 Source Backup exit 128): VM 의 Git 작업(git-upload · git-merge)은 실행 전 이 함수를 부른다.
//   인덱스를 쓰는 다른 git.exe 가 있으면 끝날 때까지 기다리고(3초 간격 · 30초마다 진행 출력 · 30분 넘으면 중단),
//   없는데 남은 index.lock 이 있으면 강제 종료 잔재로 보고 index.lock.stale_<생성시각> 로 이름을 바꿔 보존한 뒤 진행한다.
//   반환 true = 진행 가능 · false = 중단(30분 대기 초과 · 잠금 정리 실패). 종전 Source Backup 안의 clearLock 을 공용으로 뺀 것.
const GIT_WRITE_RE = /\s(add|commit|merge|rebase|reset|checkout|switch|stash|pull|am|cherry-pick|revert|rm|mv|restore)(\s|$)/;
//   2026-12-14 개선안 20261212110406_SELF: 조회를 비동기로 바꿈. 성공 = 쓰기 작업 줄 배열, 실패(procList ok false) = null.
//   null 을 '쓰기 작업 없음'으로 보지 않음: index.lock 이 있으면 그대로 두고 다시 조회, 30분 넘으면 중단. onFail 은 실패 사유를 받음
async function gitWriters(onFail, p) {
  const r = await procList("Get-CimInstance Win32_Process -Filter \"Name='git.exe'\" | ForEach-Object { \"$($_.ProcessId)`t$($_.CommandLine)\" }", { p, by: 'gitWriters' });
  if (!r.ok) { if (onFail) onFail(r.why === 'ETIMEDOUT' ? `시간 초과 ${Math.round(r.dur / 1000)}초` : r.why); return null; }
  return r.out.split(/\r?\n/).filter(Boolean).filter(l => GIT_WRITE_RE.test(l) && !/update-index\b.*--stdin/.test(l));
}
async function gitLockGate(wb, cwd, label, opt = {}) {
  const gitDir = (() => { const r = cp.spawnSync('git', ['rev-parse', '--absolute-git-dir'], { cwd, encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout.trim() : path.join(cwd, '.git'); })();
  const lockF = path.join(gitDir, 'index.lock');
  const maxMs = opt.maxWaitMs || 30 * 60000; const t0 = Date.now(); let lastOut = 0; let lastNull = 0;
  const writers = opt.writers || gitWriters; const pollMs = opt.pollMs || 3000; // 시험용 값(없으면 종전 동작)
  let p = null; try { p = wb.api.paths(); } catch { p = null; } // 사건 proc.list.fail 기록 위치
  for (;;) {
    let why = ''; const live = await writers(w => { why = w; }, p);
    const el = Date.now() - t0;
    if (!live) { // 조회 실패 = 쓰기 작업이 있는지 모름
      if (!fs.existsSync(lockF)) return true;
      if (el > maxMs) { wb.out('task', `⛔ ${label} 중단. git 쓰기 작업 조회가 ${Math.round(el / 60000)}분 넘게 실패함(${why || '사유 없음'}). index.lock 은 그대로 둠: ${lockF}\n`, 'bad'); try { vscode.window.showErrorMessage(`VibeManager ⛔ ${label}: git 쓰기 작업 조회 실패(${why || '사유 없음'}). index.lock 은 그대로 둠`); } catch { } return false; }
      if (!lastNull || Date.now() - lastNull >= 30000) { lastNull = Date.now(); wb.out('task', `⏳ ${label}: git 쓰기 작업 조회 실패(${why || '사유 없음'}), 다시 조회 (${Math.round(el / 1000)}s). index.lock 은 그대로 둠\n`, 'warn'); }
      await new Promise(rs => setTimeout(rs, pollMs)); continue;
    }
    if (!live.length) break;
    if (el > maxMs) { wb.out('task', `⛔ ${label} 중단. 다른 git 작업 ${live.length}개가 ${Math.round(el / 60000)}분 넘게 끝나지 않음:\n${live.map(l => '   ' + l.slice(0, 200)).join('\n')}\n`, 'bad'); try { vscode.window.showErrorMessage(`VibeManager ⛔ ${label}: 다른 git 작업이 끝나지 않음(${Math.round(el / 60000)}분)`); } catch { } return false; }
    if (!lastOut || Date.now() - lastOut >= 30000) { lastOut = Date.now(); wb.out('task', `⏳ ${label}: 다른 git 작업 ${live.length}개가 끝날 때까지 대기 (${Math.round(el / 1000)}s)\n${live.map(l => '   ' + l.slice(0, 200)).join('\n')}\n`, 'warn'); }
    await new Promise(rs => setTimeout(rs, pollMs));
  }
  if (!fs.existsSync(lockF)) return true;
  let st; try { st = fs.statSync(lockF); } catch { return true; } // 확인 사이에 사라짐
  const ageMin = Math.round((Date.now() - st.mtimeMs) / 60000);
  const stamp = new Date(st.mtimeMs); const pad2 = n => String(n).padStart(2, '0');
  const moved = `${lockF}.stale_${stamp.getFullYear()}${pad2(stamp.getMonth() + 1)}${pad2(stamp.getDate())}_${pad2(stamp.getHours())}${pad2(stamp.getMinutes())}${pad2(stamp.getSeconds())}`;
  try { fs.renameSync(lockF, moved); wb.out('task', `🧹 남은 index.lock 정리: 생성 ${ageMin}분 전, 크기 ${st.size}, 실행 중인 git 쓰기 작업 없음. ${path.basename(moved)} 로 이름 변경\n`, 'warn'); return true; }
  catch (e) { wb.out('task', `⛔ ${label} 중단. index.lock 정리 실패: ${e.message}\n`, 'bad'); return false; }
}
// 개선안 20261204194551_SELF: 환경설정 스킬 표(플랜 5.4). 표, 후보, 설치 승인 = vm-wizard-panel.js openSkills(마법사 7번과 같은 표)
//   VMO 환경설정 그룹에는 quick.json 을 바꾸지 않고 이 항목을 코드로 덧붙임(SKILL_ITEM). 맥락 = 지금 프로젝트 paths()(packs, skills)
const SKILL_ITEM = { label: '🧰 스킬 표', label_en: '🧰 Skills', kind: 'skill-table', hint: '필요, 설치됨, 없음, 판. 없는 스킬은 후보 보기와 설치 승인(누를 때마다 승인 기록). 값 = 팩 pack.json, project.json skills' };
function openSkillTable(api) {
  try { return require('./vm-wizard-panel').openSkills(api.ctx, { ctx: () => api.paths() }); }
  catch (e) { vscode.window.showErrorMessage(`스킬 표 열기 실패: ${e.message}`); return null; }
}
// 기능 판별: quick.json 그룹 area 'common'(Server · Git · 환경설정) 안의 항목 중 화면 ID 가 필요 없고 프로세스·서버·설정을 다루는 종류.
//   이 항목은 어느 창에서 눌러도 VMO 창에서 실행한다(출력·진행이 한곳에 모인다). 파일 열기·명령·브라우저는 누른 자리에서 그대로 실행한다
const COMMON_KINDS = /^(terminal|multi|server-stop|app|git-common-sync|git-common-sync-be|git-status|git-fetch|git-merge|git-upload|work-mode|task)$/;
function isCommonItem(p, item) {
  try {
    if (!item || item.needsId || !COMMON_KINDS.test(String(item.kind || ''))) return false;
    const g = promptPanel.loadQuick(p.extDir, p.root).groups.find(x => (x.items || []).some(y => y.label === item.label));
    return !!(g && g.area === 'common');
  } catch { return false; }
}

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// 2026-12-03 사용자 지시 'WORKBENCH-UI비종속형': 화면 ID 없이 BATCH JOB, VM·VMO 개선, 도구 작업을 Claude Code 로 하는 Workbench 창(wb.free).
//   화면 ID 단추 대신 'BATCH JOB 요청' 단추, Status 탭 = BATCH JOB 현황, 지시 앞 문맥 = 화면 문맥 대신 VM 작업 문맥. 화면 ID 가 필요한 메뉴는 일반 Workbench 창으로 넘김.
//   이름 = VS Code 설정 vibeManager.freeWorkbenchName(기본 아래 값)
const FREE_NAME_DEF = 'VMA'; // 2026-12-03 사용자 지시: 이름 VMA(VM Agent). 처음 이름 WORKBENCH-UI비종속형
// 2026-12-04 사용자 '작업 고르기 클릭 시 목록 읽는 중에 시간이 많이 소요. 당일 이전 목록은 JSON 으로 미리, 당일 프롬프트는 바로 바로 취합/분류'
//   pickRefresh = prompt_catalog.py --refresh(바뀐 대화 파일만 다시 읽고 끝에 pick.json) 를 백그라운드로 1개만 돌림. 끝나면 VMA 창에 새 목록을 보냄
//   부르는 곳 = 작업 고르기 열 때, VMA, VMU 실행이 끝날 때. 30초 안에 끝난 취합이 있으면 다시 돌리지 않음. AI 분류 보정(--ai)은 10분에 1번
const pickRun = { on: false, endMs: 0, aiMs: 0, rebuild: false };
let pickRoot = ''; // 정형업무 목록을 저장소에서 읽을 프로젝트 루트(pickTask, pickRefresh, routineOpts 가 넣음)
// 개선안 20261209204222_SELF: 웹뷰 메시지 수신(in), 송신(out) 기록 → orch-usercheck noteWv(U70 단추 반응 없음 판정 자료). 창 id = VMO0, VMA<번호>, VMU<번호>(수신, 송신 같은 값)
//   기록은 최근 400건만 남아 출력 흐름(out, fb 등)과 1초 신호(hb)는 적지 않음. 목록 다시 취합(pickTask rebuild)은 취합이 끝난 뒤 pickData 를 보내므로 이름을 나눠 5초 판정에서 뺌
const WV_SKIP = new Set(['out', 'fb', 'hb', 'noop', 'busy', 'board']);
function noteWv(dir, w, m) {
  try {
    const t = m && m.type; if (!t || !w || (dir === 'out' && WV_SKIP.has(t))) return;
    const win = (w.orch ? 'VMO' : w.free ? 'VMA' : 'VMU') + w.inst;
    require('./orch-usercheck').noteWv(dir, win, dir === 'in' && t === 'pickTask' && m.rebuild ? 'pickTask:rebuild' : t);
  } catch { /* 기록 실패는 창 동작에 영향 없음 */ }
}
function pickPost(j, extra) { for (const w of panels) if (w && w.panel) try { // 2026-12-04 VMU 창도 받음(웹뷰가 UI 작업만 거름)
   w.panel.webview.postMessage(Object.assign({}, j, { routine: require('./task-pick').routine(pickRoot) }, extra || {})); noteWv('out', w, j); } catch { /* 창 닫힘 */ } } // routine = routine_work.json 최신
// 2026-12-04 사용자 지시 'BATCH JOB 속도개선 = JOB NAME, PKG, SP 입력 또는 선택 · UI 속도개선 = UI_ID, 조회/저장, 대상 부분 · 값 입력, 선택은 VS Code 상단 입력 상자 대신 POPUP'
//   입력 POPUP 선택 목록 = .vibe/prompt_catalog/routine_options.json. 있으면 바로 보내고, 없거나 12시간 지났거나 새로(m.refresh) = scripts/routine_options.py(사내 DB 조회만) 1개만 돌린 뒤 다시 보냄
const optRun = { on: false };
function routineOpts(p, refresh) {
  pickRoot = p.root; const tp = require('./task-pick'); const send = (j, extra) => pickPost(Object.assign({ type: 'routineOpts' }, { data: j || null }, extra || {}));
  const j = tp.readOpts(p.root); let age = Infinity; try { age = Date.now() - fs.statSync(tp.optsPath(p.root)).mtimeMs; } catch { }
  send(j, { busy: !j || refresh || age > 12 * 3600000 });
  if (!(!j || refresh || age > 12 * 3600000) || optRun.on) return;
  optRun.on = true; let e2 = ''; let ch;
  const done = code => { optRun.on = false; send(tp.readOpts(p.root), { busy: false, err: code !== 0 ? `선택 목록 만들기 실패(종료코드 ${code}). ${String(e2 || '').slice(-200)}` : '' }); };
  try { ch = cp.spawn(p.python || 'python', [path.join(p.root, 'tools', 'VibeManager', 'scripts', 'routine_options.py'), '--root', p.root], { cwd: p.root, windowsHide: true, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }); } catch (ex) { e2 = ex.message; done(-1); return; }
  const kill = setTimeout(() => { e2 = '180초 넘음'; try { ch.kill(); } catch { } }, 180000);
  ch.stdout.on('data', () => { }); ch.stderr.on('data', d => { e2 = (e2 + d).slice(-400); }); ch.on('error', ex => { e2 = ex.message; }); ch.on('close', code => { clearTimeout(kill); done(code == null ? -1 : code); });
}
function pickRefresh(p, opt) {
  opt = opt || {}; pickRoot = p.root; const tp = require('./task-pick');
  if (pickRun.on) { pickRun.rebuild = pickRun.rebuild || !!opt.rebuild; return; } // 도는 중 = 그 결과를 함께 받음(전체 다시 취합 요청만 끝난 뒤 이어서)
  if (!opt.rebuild && Date.now() - pickRun.endMs < 30000) { const j = tp.readPick(p.root); if (j) pickPost(j, { busy: false }); return; }
  const ai = !opt.rebuild && Date.now() - pickRun.aiMs > 600000;
  const sp = path.join(p.root, 'tools', 'VibeManager', 'scripts', 'prompt_catalog.py'); // 스크립트는 설치 폴더에 복사하지 않으므로 저장소 위치
  const args = opt.rebuild ? [sp, '--root', p.root] : [sp, '--refresh', '--root', p.root].concat(ai ? ['--ai'] : []);
  pickRun.on = true; pickRun.rebuild = false; if (ai) pickRun.aiMs = Date.now();
  let e2 = ''; let ch;
  const done = code => {
    pickRun.on = false; pickRun.endMs = Date.now();
    let j = tp.readPick(p.root); if (!j) try { j = tp.build(p.root); } catch { j = null; }
    const err = code !== 0 ? `목록 취합 실패(종료코드 ${code}). ${String(e2 || '').slice(-200)}` : '';
    pickPost(j || { type: 'pickData', at: '', src: '', tree: [] }, { busy: false, err: err || (j ? j.err : '목록이 없습니다. 다시 취합을 누르세요') || '' });
    if (pickRun.rebuild) { pickRun.rebuild = false; pickRefresh(p, { rebuild: true }); }
  };
  try { ch = cp.spawn(p.python || 'python', args, { cwd: p.root, windowsHide: true, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }); } catch (ex) { e2 = ex.message; done(-1); return; }
  ch.stdout.on('data', () => { }); ch.stderr.on('data', d => { e2 = (e2 + d).slice(-400); }); ch.on('error', ex => { e2 = ex.message; }); ch.on('close', code => done(code == null ? -1 : code));
}
// 2026-12-04 사용자 'Claude 로그인이 안 될 때 로그인 처리, /login 과정을 자동으로': af = 실패한 실행({ prompt, harness, hmeta, text }), null = /login 입력
//   VMA, VMU(사람이 보는 창) = 바로 로그인 창(터미널 claude auth login → 브라우저), 로그인 확인 뒤 실패한 글을 다시 보냄
//   VMW 업무 실행(창 없는 실행기) = VMO 와 같이 10분 안 2번 실패 때 시작(claude-login.noteFail)
function authLogin(wb, p, af) {
  const cl = require('./claude-login'); const src = af === null ? '/login' : wb.headless ? 'VMW' : wb.free ? 'VMA' : `VMU#${wb.inst}`;
  const post = t => { try { wb.post({ type: 'chat', role: 'meta', text: t }); } catch { /* 창 닫힘 */ } };
  if (af && wb.headless) return cl.noteFail({ root: p.root, source: src, post }, af.text);
  const onDone = ok => {
    if (!ok || !af || !af.prompt || wb.claudeProc) return;
    post('로그인 확인. 실패한 글을 다시 보냅니다');
    try { wb.askClaude(p, af.prompt, af.harness, Object.assign({}, af.hmeta || {}, { source: (af.hmeta && af.hmeta.source) || 'relogin' })); } catch (ex) { require('./orch-errlog').note('workbench', 'reloginResend', ex); }
  };
  return cl.start({ root: p.root, source: src, reason: af ? af.text : '사용자 /login', post, onDone });
}
// 2026-12-04 사용자 'VMA 에서 실행 중일 때 VMO 에 프롬프트 자리에 - 가 들어가서 어떤 작업인지 안 보임 → 마지막 프롬프트 첫 줄 앞부분(프롬프트 요약)'
//   claude.start 사건 label(화면 ID 없는 실행만), 진행 중 추가 글은 claude.label 사건 → VMO 카드(orchestra.js)가 '-' 자리에 표시
function promptBrief(t, n = 60) {
  let s = String(t || ''); const k = s.lastIndexOf(' — 참고 후: '); if (k >= 0) s = s.slice(k + ' — 참고 후: '.length); // VM 머리말이 붙은 글은 사람 글만
  const line = s.split(/\r?\n/).map(x => x.trim()).find(x => x && !/^\[[^\]]*\]$/.test(x)) || '';
  const one = line.replace(/\s+/g, ' '); return one.length > n ? one.slice(0, n) + '…' : one;
}
/** 기본 추천 글에서 뺄 사용자 제외 주제 낱말(R464). 원장 읽기 = next-prompt.js excluded */
function suggEx(p) { try { return require('./next-prompt').excluded(p); } catch (e) { require('./orch-errlog').note('workbench', 'suggEx', e); return []; } }
function freeName() { try { const v = require('./vm-settings').get('freeWorkbenchName'); return typeof v === 'string' && v.trim() ? v.trim().slice(0, 40) : FREE_NAME_DEF; } catch { return FREE_NAME_DEF; } }
// 2026-12-03 사용자 지시: VMA 이름 = 첫 프롬프트를 간단히 표현한 'VMA - 간단명칭'. 사용자가 이름을 눌러 고치면 그 값이 우선(by 'user')
//   by: 'quick' = 입력 글 앞부분(바로), 'ai' = Claude(haiku) 1회 호출 결과(vma-title.js), 'user' = 사용자가 고친 값
function freeLabel(w) { return w && w.freeTitle ? `${freeName()} - ${w.freeTitle}` : freeName(); }
function freeTitleSet(wb, name, by) {
  const n = require('./vma-title').clean(name); if (!n) return false; if (by !== 'user' && wb.freeTitleBy === 'user') return false;
  wb.freeTitle = n; wb.freeTitleBy = by; retitle(); wb.post({ type: 'freeTitle', name: n, full: freeLabel(wb), by });
  try { evt(wb.api && wb.api.paths ? wb.api.paths() : null, 'vma.title', { wb: wb.inst, win: 'vma', title: freeLabel(wb) }); } catch { /* 감시 표기용 */ } // 2026-12-04 사용자 지시 'VMO 실행 중 목록에서 VMA 도 VMO 처럼 상단에 VMA - 제목(예 VMA - 마지막 세션 프롬프트 조회)': 제목이 AI 로 늦게 정해져도 VMO 카드가 따라감
  return true;
}
// 2026-12-03 사용자 'VMA 에서 프롬프트 추가 시 현재 작업에 추가해서 진행하고 한번에 결론': 추가 지시 머리, 대기열 묶음 글
// 2026-12-03 사용자 '프롬프트를 추가 입력하면 현재 작업을 잠깐 멈추고 제일 먼저 작업 순서를 정리해 간단히 보여준 뒤 계속 진행': 받은 즉시 첫 행동 = 작업 순서 목록
// 2026-12-04 사용자 지시 '작업 중에 계속 프롬프트를 입력하면 변경된 전체 작업 목록을 보여 주고 계속 진행(VMA, VMU 공통)': 남은 일만 적던 목록을 전체 목록(끝남, 진행 중, 남음, 이번 새 요청 표시)으로 바꿈
const FREE_ORDER_FIRST = '이 요청을 받으면 하던 도구 실행을 잠깐 멈추고 제일 먼저 변경된 전체 작업 목록(이 대화에서 받은 요청 전부 + 이 요청)을 번호 붙은 짧은 목록(항목당 한 줄)으로 먼저 보여 준다. 항목마다 앞에 상태(끝남, 진행 중, 남음, 새 요청)를 붙인다. 목록을 보여 준 뒤 남은 항목을 그 순서대로 이어서 진행한다. 추가 요청 뒤에 글로 쓴 목록은 Console 에 남지 않으므로(2026-12-04 실측 6건) 목록은 Bash 도구로 printf 를 실행해 첫 줄이 [작업 목록] 인 출력으로 내보낸다. VM 이 그 출력을 Console 카드로 보인다.';
// 2026-12-04 사용자 '작업 중 프롬프트를 추가로 입력했을 때 작업순서를 정리해서 보여주는 부분이 안보이네요': 추가 요청 직후 첫 응답의 글이 Claude 출력(stream)과 대화 기록에 없음(11:37~11:51 추가 요청 5건 모두).
//   11:55 도구를 먼저 부르고 쓴 목록도 없음(대화 기록 응답에 글 블록 없음, 추가 요청이 없는 목록 글은 남음). 그래서 1) AI 는 목록을 도구 출력([작업 목록] 첫 줄)으로 내보내고 VM 이 카드로 보임(ORDER_MARK)
//   2) VM 이 받은 요청 목록 카드를 직접 보임(freeAskList, AI 출력과 상관없이 보임)
const ORDER_MARK = '[작업 목록]';
function freeAskList(asks) { const a = (asks || []).map(x => String(x || '').replace(/\s+/g, ' ').trim()).filter(Boolean); if (a.length < 2) return ''; return `📋 이번 작업 요청 목록 ${a.length}건(상태는 AI Agent 가 이어서 정리)\n` + a.map((x, i) => `${i + 1}. ${i === a.length - 1 ? '새 요청: ' : ''}${x.length > 90 ? x.slice(0, 90) + '…' : x}`).join('\n'); }
const FREE_MERGE_PRE = '[추가 요청: 진행 중인 작업에 합침] ' + FREE_ORDER_FIRST + ' 앞 요청의 결론을 따로 보고하지 않는다. 모든 요청을 끝낸 뒤 요청 항목마다 결과를 한 보고에 모아 쓴다.\n\n';
// 2026-12-04 사용자 '우선 이라고 앞에 붙이면 현재 작업에 우선해서 먼저 작업이 진행되도록'(VMA, VMU 공통): 맨 앞 '우선 ' = 하던 작업을 잠깐 멈추고 이 요청 먼저.
//   끝나면 [우선 결과] 와 링크를 도구 출력으로 바로 내보내 Console 카드로 보인 뒤(PRI_MARK) 하던 작업을 이어 감. 입력이 닫혀 있으면 대기열 맨 앞
//   '우선순위', '우선적' 처럼 낱말이 이어지면 해당 없음(뒤에 띄어쓰기나 문장 부호가 있어야 함)
const PRI_MARK = '[우선 결과]'; const OUT_MARK = '[산출물 완성]';
function priorityOf(text) { const t = String(text || ''); if (!/^\s*우선(?:\s|[:：,.)]|$)/.test(t)) return ''; return t.replace(/^\s*우선\s*[:：,.)]?\s*/, '').trim(); }
const PRI_PRE = `[우선 요청: 하던 작업보다 먼저] 하던 도구 실행을 멈추고 이 요청을 가장 먼저 처리한다. 먼저 Bash 도구로 printf 를 실행해 첫 줄이 ${ORDER_MARK} 인 전체 작업 목록(이 요청 = 진행 중, 하던 작업 = 보류)을 내보낸다. 이 요청을 끝내면 하던 작업으로 돌아가기 전에 Bash 도구로 printf 를 실행해 첫 줄 ${PRI_MARK}, 결과 3줄 이내, 파일 링크([이름](프로젝트 루트 기준 경로))를 내보낸다. 그 뒤 보류한 작업을 이어서 진행하고, 최종 보고에 이 요청 결과도 함께 적는다.\n\n`;
function freeMergeText(texts) { return `[여러 요청을 한 작업으로] 아래 ${texts.length}건을 한 작업으로 진행한다. 제일 먼저 전체 작업 순서를 번호 붙은 짧은 목록(항목당 한 줄)으로 보여 준 뒤 그 순서대로 진행한다. 요청마다 결론을 따로 내지 않고, ${texts.length}건을 끝낸 뒤 요청 항목마다 결과를 한 보고에 모아 쓴다.\n\n` + texts.map((t, i) => `${i + 1}) ${String(t).trim()}`).join('\n\n'); }
// 2026-12-17 R550: 화면 ID 를 바꿔 세션을 리셋할 때 CONSOLE 도 같이 비움(긴 대화 지우기와 같은 순서). 같은 화면 ID 면 지우지 않음. resumeFail 재시도는 같은 일을 이어가므로 부르지 않음
function resetScreenSession(wb, prevId, nextId) { const same = String(prevId || '').toUpperCase() === String(nextId || '').toUpperCase(); if (!same) wb.post({ type: 'clearView' }); wb.claudeSession = null; wb._cpHist = []; wb.post({ type: 'session', id: '' }); return !same; }
function freeTitleClear(wb) { wb.freeTitle = ''; wb.freeTitleBy = ''; wb._titleGen = (wb._titleGen || 0) + 1; retitle(); wb.post({ type: 'freeTitle', name: '', full: freeLabel(wb), by: '' }); try { evt(wb.api && wb.api.paths ? wb.api.paths() : null, 'vma.title', { wb: wb.inst, win: 'vma', title: freeLabel(wb) }); } catch { /* 감시 표기용 */ } } // 이름을 지워도 VMO 실행 중 카드가 지운 이름을 남기지 않게 같은 사건을 냄
/** 첫 프롬프트(이름 없는 VMA 창)에서만: 입력 글 앞부분으로 바로 붙이고, Claude 결과가 오면 사용자가 고치지 않았을 때만 바꿈 */
function freeTitleStart(wb, p, text, aiFn) {
  if (!wb || !wb.free || wb.freeTitle) return false; const vt = require('./vma-title'); const gen = wb._titleGen = (wb._titleGen || 0) + 1;
  freeTitleSet(wb, vt.quick(text), 'quick');
  Promise.resolve((aiFn || vt.ai)(p, text)).then(n => { if (n && gen === wb._titleGen && wb.freeTitleBy !== 'user') freeTitleSet(wb, n, 'ai'); }, ex => require('./orch-errlog').note('workbench', 'vmaTitle', ex));
  return true;
}
// 개선안 20261124012049_SELF_4(R83): quick.json 지시문의 ${checklistDir} = harness.json 산출물 폴더(docPaths). vars 에 없고 root 가 있을 때 채움
const substQ = (s, vars) => String(s == null ? '' : s).replace(/\$\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : (k === 'checklistDir' && vars.root ? checklistRel(vars.root) : m)));

// 신규 UI 생성·GAP 분석/보완은 하네스 자동 ON — 사용자가 체크 안 해도 적용
const AUTO_HARNESS_TASKS = new Set([
  'S5.pipeline', 'S5.pipelinedesign', 'S5.pipelineregen', 'S5.pipelinedry',
  'S5.new', 'S5.claude', 'S5.repair', 'S5.check', 'S5.final', 'S5.finalId',
  'S5.pkgrepair', 'S5.pkg', 'S5.pkgdeploy',
  'S3.agent'
]);
function effectiveHarness(userHarness, taskId, item, id) {
  if (userHarness) return true;
  if (taskId && AUTO_HARNESS_TASKS.has(taskId)) return true;
  if (item && item.needsId === true) return true;
  if (id) return true; // 화면ID 가 지정된 모든 Claude 지시 — 사용자 지시 "불이익 없게"
  return false;
}

function claudeArgs(p, resume, overrides) {
  // 1.7: 모델 선택은 Claude Code 공식 메커니즘(/model · settings.json) 그대로 사용.
  //   VibeManager 자체 하드코딩 리스트 없음 → 최신 모델(Opus 5.5, Fable 5.1 등) 자동 노출.
  //   vibeManager.claudeModel 설정이 있으면 --model 로 override, 비어 있으면 미전달(=CLI 자체 디폴트).
  //   1.7.2: 하단 모델 드롭다운 복원 — 세션 선택값(overrides.model) > 전역 설정 > 미전달(CLI 디폴트).
  overrides = overrides || {};
  const mode = overrides.permissionMode || p.permissionMode || 'bypassPermissions';
  // 2026-12-08 사용자 지시: Plan 모드 = 플랜 모델(최상위 Fable), 그 밖 = 창에서 고른 모델 → 설정 claudeModel → 최상위 Opus. 실행마다 다시 정해 플랜이 끝나면 다음 전송부터 Opus
  const model = require('./model-list').pick(p, mode, overrides.model);
  // 2026-11-18: --input-format stream-json = 입력을 열어 두고 실행 중에 보낸 프롬프트를 진행 중인 응답에 추가 지시로 넣는다(injectPrompt)
  const a = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--permission-mode', mode, '--allowedTools', 'Read,Edit,Write,Glob,Grep,Bash(node *),Bash(dir *),Bash(ls *),Bash(type *),Bash(cat *),Bash(python *),Bash(git status*),Bash(git diff*),Bash(git log*)'];
  if (model) a.push('--model', model);
  if (resume) a.push('--resume', resume);
  // 개선안 20261216004023_INC: 도구 호출 사이 진행 문장까지 한국어. 설정 language 가 en 이 아니면 시스템 지시로 덧붙임(--resume 에도 매번). Windows 는 shell 실행이라 공백 있는 값을 큰따옴표로 묶음
  if (p.language !== 'en') a.push('--append-system-prompt', process.platform === 'win32' ? `"${KO_SYS_PROMPT}"` : KO_SYS_PROMPT);
  return a;
}
const KO_SYS_PROMPT = '답변, 도구 호출 사이 진행 문장, 최종 보고는 한국어로 쓴다. 코드, 경로, 명령, 원문 인용만 원문 그대로 둔다. 도구를 부르기 전 한 줄 진행 문장도 한국어로 쓴다. 예: Now add H26 rule rows → 이어서 H26 규칙 행을 추가합니다'; // 개선안 20261217012823_INC: 진행 문장 예시
// 개선안 20261217012823_INC: 실행 중 영문 답변 판정. orch-usercheck.js alText 와 같은 셈법(코드, 경로, 식별자, 숫자 섞인 낱말, 대문자 약어 뺌 → 40자 이상, 한글 30% 미만)
const KO_FIX_MSG = '방금 진행 문장이 영문이었습니다. 이후 진행 문장과 보고는 한국어로 씁니다.';
function isEnAnswer(s) {
  const t = String(s || '').replace(/```[\s\S]*?(?:```|$)/g, ' ').replace(/`[^`\n]*`/g, ' ').replace(/\]\([^)\s]*\)/g, ' ')
    .replace(/[^\s가-힣]*[\\/_.:=<>{}][^\s가-힣]*[A-Za-z0-9][^\s가-힣]*/g, ' ').replace(/[A-Za-z]*\d[A-Za-z\d]*/g, ' ').replace(/\b[A-Z]{2,}\b/g, ' ');
  const ko = (t.match(/[가-힣]/g) || []).length, en = (t.match(/[A-Za-z]/g) || []).length;
  return ko + en >= 40 && ko * 100 < 30 * (ko + en);
}
/** 실행마다 첫 영문 답변 1건만 true. st = 실행별 { done }. 하위 에이전트 글(par)과 language en 은 제외 */
function koFixGate(st, text, par, language) {
  if (st.done || par || language === 'en' || !isEnAnswer(text)) return false;
  st.done = true; return true;
}
/** 개선안 20261217194924_INC: 답변 chat 메시지. fold = koFixGate 참이면 enFolded 표시(웹뷰가 한국어 안내 한 줄로 접음), inj = 정정 지시 넣음 여부. text 는 그대로(기록, U75 판정 같음) */
function assistantMsg(text, par, fold, inj) {
  const m = { type: 'chat', role: 'assistant', text, parent: par };
  if (fold) { m.enFolded = true; m.enInj = !!inj; }
  return m;
}
// 1.9.37(2026-11-02 사용자): 환경설정 작업 모드 — 단일 원천 tools/Harness/harness.json repairScope(DB_ONLY = DB MODE · DB_FE = UI/DB MODE). 실행 시점마다 읽는다
function workMode(p) {
  let v = 'DB_ONLY';
  try { v = require('./vibe-ctx').readHarnessOf(p).repairScope || 'DB_ONLY'; } catch { }
  const db = v !== 'DB_FE'; return { code: db ? 'DB_ONLY' : 'DB_FE', db, name: db ? 'DB MODE' : 'UI/DB MODE' };
}
// 개선안 20261209030411_SELF(플랜 5.3절): quick.json 항목 kinds = 그 프로젝트 종류(project.json kind)에서만 메뉴에 보임. kinds 없으면 전 종류
//   메뉴를 그리는 곳에서만 부름. 이름으로 항목을 찾는 곳(체인, 서버 기동)은 종류와 무관하게 전체를 봄. 거른 뒤 빈 그룹은 뺌
function projectKind(root) { try { const pj = require('./vibe-ctx').loadProject(root); const k = pj && !pj.error && pj.data && pj.data.kind; return k ? String(k) : 'conversion'; } catch { return 'conversion'; } }
function quickByKind(groups, kind) {
  const k = String(kind || 'conversion'); const hide = it => !!it && Array.isArray(it.kinds) && !it.kinds.includes(k); const src = groups || [];
  return src.map(g => ((g.items || []).some(hide) ? Object.assign({}, g, { items: g.items.filter(it => !hide(it)) }) : g)).filter((g, i) => (g.items || []).length || !(src[i].items || []).length);
}
// 개선안 20261202111246_SELF(사용자 지시 2026-12-02, 설정은 프로젝트 단위): 프로젝트 값 = harness.json project 키 → vibe/project.json(paths.fe, paths.be, git.uploadUi.url, credUser, dbAlias)
//   NSCM 값을 기본값으로 쓰지 않음. feRepoUrl 없음 = 빈 값이고 화면 소스 올리기가 오류로 멈춤
//   dbAlias = harness.json project.dbAlias → vibe/project.json dbAlias → db.alias. 없으면 빈 값(개선안 20261204181243_SELF: 프로젝트 id 로 정하던 대체값 삭제)
function projConf(p) {
  const vc = require('./vibe-ctx'); const isO = x => !!x && typeof x === 'object' && !Array.isArray(x); const s = v => String(v || '').trim();
  let root = (p && p.root) || ''; try { if (!root) root = vc.projectRoot(); } catch { }
  let pj = {}; try { const r = vc.loadProject(root); if (r && !r.error && isO(r.data)) pj = r.data; } catch { }
  let hp = {}; try { const h = vc.readHarnessOf(p && p.root ? p : root); if (h && isO(h.project)) hp = h.project; } catch { }
  const pp = isO(pj.paths) ? pj.paths : {}; const up = isO(pj.git) && isO(pj.git.uploadUi) ? pj.git.uploadUi : {};
  const id = s(hp.id || pj.id);
  const feDir = s(hp.feDir || pp.fe); const beDir = s(hp.beDir || pp.be);
  return { id, root, feDir, beDir, feLabel: feDir ? `FE(${feDir})` : 'FE', beLabel: beDir ? `BE(${beDir})` : 'BE',
    feRepoUrl: s(hp.feRepoUrl || up.url), feCredUser: s(hp.feCredUser || up.credUser),
    dbAlias: s(hp.dbAlias || pj.dbAlias || (isO(pj.db) ? pj.db.alias : '')) };
}
/** 2026-11-26 R230(개선안 20261125211759_SELF, _2): 승인된 계획의 구현 항목이 남았는지. tools/Harness/plan_state.json 을 plan_state.py pending() 과 같은 기준(status done, dropped 외 = 남음)으로 읽는다. 반환 = 남은 항목 이름 배열 */
function planPending(root) {
  try { const s = JSON.parse(fs.readFileSync(path.join(path.dirname(require('./vibe-ctx').harnessFileOf(root)), 'plan_state.json'), 'utf8').replace(/^\uFEFF/, '')) || {}; return (Array.isArray(s.items) ? s.items : []).filter(i => i && !/^(done|dropped)$/.test(String(i.status || ''))).map(i => String(i.name || i.id || '?')); } catch { return []; }
}
const MEASURE_RE = /(run_verify|checklist_run|row_run)\.py/i; // check-plan-before-test hook 이 막는 화면 측정 스크립트
// 개선안 20261124012049_SELF(R83): 산출물 폴더 경로 = harness.json paths.checklistDir(또는 checklistDir) 1곳. 값이 없으면 Doc/UI_CHECKLIST(2026-11-16 지시). 실행 시점마다 읽는다
function docPaths(root) {
  let h = {}; try { h = require('./vibe-ctx').readHarnessOf(root) || {}; } catch { }
  const rel = (h.paths && h.paths.checklistDir) || h.checklistDir || 'Doc/UI_CHECKLIST';
  return { checklist: path.isAbsolute(rel) ? rel : path.join(root, rel) };
}
// 개선안 20261217230702_SELF: 검증 폴더 = p.verifyDir(extension.js paths, harness.json verifyDir). 값이 없거나 root 문자열이면 root/Doc/verify. 문구는 root 상대 경로
function verifyDirOf(p) { return (p && typeof p === 'object' && p.verifyDir) || path.join(typeof p === 'string' ? p : p.root, 'Doc/verify'); }
function verifyRelOf(p) { const root = typeof p === 'string' ? p : p.root; const d = verifyDirOf(p); const r = path.relative(root, d); return (!r || r.startsWith('..') || path.isAbsolute(r) ? d : r).replace(/\\/g, '/'); }
function checklistRel(root) { const d = docPaths(root).checklist; const r = path.relative(root, d); return (!r || r.startsWith('..') || path.isAbsolute(r) ? d : r).replace(/\\/g, '/'); }
// 개선안 20261130233510_VISION_2: CheckList 체인이 끝나면 이번 판정 건수와 다음 행동. CheckList 업무가 아니면 null
//   건수 = run_verify.result.json 의 ts 가 이번 체인 시작(startMs) 뒤일 때만. 지난 봉투, 봉투 없음, 건수 없는 봉투(실행 오류) = '이번 실행 판정 결과 없음'
//   E2E = 이번 체인에서 쓴 e2e_suite.json 기록(at) 중 실행 못 함(ran false) 또는 rc 0, 1 이외. 최신 결과 재사용(reused)은 실패 아님
// 개선안 20261202043221_VISION_2: run = { docOk(문서 갱신 단계 OK, WARN), failStep(첫 실패 단계 이름) }. 봉투 시각 뒤 해소 원장이 바뀌었고 docOk 아님 = 봉투 건수 대신 해소 원장 값, 다음 = 실패 단계 확인
//   screen_sync.json 이 이번 실행(at 이 시작 뒤)에 error = 판정 줄 끝에 소스 받기 실패, ok false
function runVerdict(root, item, id, startMs, run, vp) {
  if (!item || !/^checklist(-|$)/.test(String(item.chainId || ''))) return null; run = run || {};
  const vd = verifyDirOf(vp || root), vrel = verifyRelOf(vp || root); // 개선안 20261217230702_SELF: vp = 프로젝트 경로 객체(verifyDir)
  const rd = n => { try { return JSON.parse(fs.readFileSync(path.join(vd, id, n), 'utf8').replace(/^﻿/, '')); } catch { return null; /* 파일 없음 */ } };
  const after = v => { const t = Date.parse(String(v || '').trim().replace(' ', 'T')); return Number.isFinite(t) && t >= startMs - 1000; }; // 시각은 초 단위라 1초 여유
  const j = rd('run_verify.result.json'); const sm = j && j.summary; let cnt = null;
  if (sm && after(j.ts) && ['FAIL', '판정필요', '미검증'].every(k => typeof sm[k] === 'number')) { const d = new Date(Date.parse(j.ts)); cnt = { fail: sm.FAIL, review: sm['판정필요'], unv: sm['미검증'], ts: j.ts, hm: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }; }
  const e2e = []; for (const [k, r] of Object.entries(rd('e2e_suite.json') || {})) { if (!r || typeof r !== 'object' || !after(r.at) || r.reused || /^최신 결과 재사용/.test(String(r.reason || ''))) continue; if (r.ran === false || (r.rc !== 0 && r.rc !== 1)) e2e.push(`E2E ${k} ${r.rc == null ? '실행 안 함' : '실행 실패'}`); }
  const docs = require('./job-runner').outputsOf(item, id, startMs, root);
  const pick = kind => docs.map(f => ({ f, v: Number((new RegExp(`_${kind}_v(\\d+)\\.xlsx$`, 'i').exec(f) || [])[1]) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v)[0] || null;
  const kind = cnt && !cnt.fail && !cnt.review && !cnt.unv ? 'CheckList' : 'ActionItemList'; const doc = cnt ? pick(kind) : null;
  // 개선안 20261202141409_VISION_2: 이번 건수가 없고 open_check.json 의 at 이 이번 체인 시작 뒤이며 ok false = 측정 전 진입 실패. 판정 줄에 사유, 다음 = 진입 확인 결과 링크
  const oc = cnt ? null : rd('open_check.json'); const openFail = oc && oc.ok === false && after(oc.at) ? openFailWhy(oc) : '';
  const wl = cnt ? rd('unverified_worklist.json') : null; let wlMs = wl ? Date.parse(String(wl.at || '').trim().replace(' ', 'T')) : NaN;
  if (wl && !Number.isFinite(wlMs)) try { wlMs = fs.statSync(path.join(vd, id, 'unverified_worklist.json')).mtimeMs; } catch { /* 파일 없음 */ }
  const stale = wl && ['open', 'closed', 'total'].every(k => typeof wl[k] === 'number') && wlMs > Date.parse(cnt.ts) + 1000 && !run.docOk ? { open: wl.open, closed: wl.closed, total: wl.total, at: wl.at || '' } : null;
  const ss = rd('screen_sync.json'); const syncFail = ss && ss.state === 'error' && after(ss.at) ? '화면 소스 받기 실패, 로컬 소스로 측정' : '';
  const head = stale ? `보완 뒤 문서 갱신 전, 해소 원장 열린 행 ${stale.open}(닫힘 ${stale.closed}/전체 ${stale.total})` : cnt ? `판정 FAIL ${cnt.fail}, 판정필요 ${cnt.review}, 미검증 ${cnt.unv} (결과 봉투 ${cnt.hm})` : openFail ? `화면 진입 실패: ${openFail}` : '이번 실행 판정 결과 없음';
  const sNext = run.failStep ? `${run.failStep} 실패 원인 확인` : '실행 기록에서 단계 결과 확인';
  return { text: [head, ...e2e, syncFail].filter(Boolean).join(', '),
    next: stale ? sNext : doc ? `${kind} v${doc.v} 열기` : openFail ? '진입 확인 결과 열기' : '실행 기록에서 단계 결과 확인', file: stale ? '' : doc ? doc.f : openFail ? `${vrel}/${id}/open_check.json` : '', docs, counts: stale ? null : cnt, e2e, openFail, stale, syncFail, ok: !!cnt && !stale && !syncFail && kind === 'CheckList' && !e2e.length };
}
/** 개선안 20261217230703_SELF: server-service 의 현재 BE, FE 포트(팩 값 BE_PORT, FE_PORT). stream = 'be' | 'fe'. 상태 목록에 없으면 빈 값 */
function srvPortOf(stream) { try { const sv = require('./server-service'); const st = sv.stateList().find(s => sv.streamOf(s.port, '') === stream); return st ? st.port : ''; } catch { return ''; } }
/** 개선안 20261202141409_VISION_2: open_check.json → 진입 실패 사유 1줄. tools/Harness/verify/run_verify.py open_fail_why, route_why 와 같은 문구(viteMissing 이 있으면 같은 꼬리 문구) */
function openFailWhy(j) {
  if (j.feError) return 'FE 변환 오류 ' + String(j.feError).slice(0, 200);
  if (j.beDown) return 'BE 응답 없음';
  const u = `사용자 ${j.user || ''} · ${j.url || ''}`;
  if (!(j.notFound && j.authorized)) return `권한 안내 또는 Home 으로 돌아감(${u})`;
  const rt = j.route && typeof j.route === 'object' && j.route.state ? j.route : null; const at = rt && rt.menuCsvAt ? `menu.csv 스냅샷 ${rt.menuCsvAt}` : 'menu.csv 없음';
  const tail = !rt ? '메뉴 ROUTE_PATH 와 FE 화면 폴더 index.ts, FE 개발 서버 반영 확인'
    : rt.state === 'ROUTE_PATH 없음' ? `ROUTE_PATH 없음(${rt.menuRow ? 'menu.csv 에 ROUTE_PATH, MNU_URL 빈 값' : 'menu.csv 에 화면 행 없음'}, ${at})`
    : rt.state === '폴더 없음' ? `폴더 없음(ROUTE_PATH ${rt.routePath || '빈 값'}, MNU_URL ${rt.mnuUrl || '빈 값'}, ${projConf().feDir || 'FE'}/features/*/src/pages 에 index.ts 없음, ${at})`
    : `등록 일치(계정 메뉴 목록 또는 FE 개발 서버 반영 확인, ROUTE_PATH ${rt.routePath || '빈 값'}, ${rt.pageIndex} 수정 ${rt.indexMtime}, ${at})`;
  const g = j.viteMissing; const vt = g && Array.isArray(g.missing) && g.missing.length ? ` · FE 개발 서버 화면 목록에 없음 ${g.missing.join(', ')} (디스크 ${g.disk}, 서버 ${g.server}) → Vite 재시작 필요(server_guard.py --ports ${srvPortOf('fe') || 'FE 포트'})` : '';
  return `화면 없음(Not Found 표시 · 권한은 있음 · ${u}) · ${tail}${vt}`;
}
/** Markdown 링크(fromDir 기준 상대 경로). 공백, 괄호는 % 표기 */
function mdLink(root, fromDir, rel, label) { return `[${label || rel.split('/').pop()}](${encodeURI(path.relative(fromDir, path.join(root, rel)).split(path.sep).join('/')).replace(/\(/g, '%28').replace(/\)/g, '%29')})`; }
// 2026-11-12 사용자: DB MODE 에서는 화면을 통째로 만드는 일괄 작업(FLOW Batch Run · ID 하나로 전체 · 새 화면 체인 · pipeline 작업)을 시작하지 않는다.
//   판정은 실행 시점의 harness.json repairScope. 막힌 사실은 Task Log 와 알림으로 알린다(조용히 무시하지 않는다)
const GEN_TASK = /^S5\.(pipeline|pipelinedesign|pipelinedry|pipelineregen|new)$/;
function isGenChain(item) { return !!item && (!!item.newScreen || (item.steps || []).some(st => GEN_TASK.test(st.task || ''))); }
function dbModeBlock(p, what, out) {
  if (!workMode(p).db) return false;
  const msg = p.language === 'en' ? `Not run in DB MODE (${what}). Switch Work Mode to UI/DB MODE in Settings and run it again.` : `DB MODE 에서는 실행하지 않습니다(${what}). 환경설정에서 작업 모드를 UI/DB MODE 로 바꾼 뒤 다시 실행하세요.`;
  try { if (out) out(`⛔ ${msg}\n`); } catch { }
  try { vscode.window.showWarningMessage(`VibeManager: ${msg}`); } catch { }
  return true;
}
// DB MODE 면 모든 Claude 요청 앞에 붙는다(메뉴·체인·수선·직접 입력 공통) — 메뉴를 나누지 않고 이 문단 하나로 범위를 정한다
// 2026-11-19 사용자: 프롬프트창 모델 옆 작업 모드 표시 문구(2개 모드)
function workModeLabel(p) { return workMode(p).db ? 'DB Mode' : 'UI&DB Mode'; }
function workModePrefix(p, id) {
  if (!workMode(p).db) return '';
  const g = `${verifyRelOf(p)}/${id || '<화면ID>'}/FE_GUIDE_<YYYYMMDD_HHMM>.md`; const pc = projConf(p);
  return `[작업 모드 = DB MODE, 환경설정 값. 아래 본문보다 이 문단이 우선한다] DB 객체(PKG/SP)·DB 메타는 사내 ${pc.dbAlias || 'DB'} 에 직접 수정·적용한다. 화면 ${pc.feLabel}·${pc.beLabel}·공통 컴포넌트는 한 줄도 수정하지 않는다. FE 페이지 폴더 안 파일(대조표 __asis-mapping__.md 포함) 쓰기, FE 실행 확인 목적의 수정도 하지 않는다(실행 hook check-work-mode 가 차단한다). FE/BE 수정이 필요한 항목은 가이드(파일:라인, 변경 전/후, 이유, 검증법)로 ${g} 에 모으고, fixlist.csv 해당 행 status=보류(가이드)·change 에 가이드 파일명을 적는다. 본문에서 FE·BE 를 고치라는 지시와 'FE 수정 승인' 문구는 '가이드로 남긴다' 로 읽는다. 가이드 문장은 tools/VibeManager/rules/50_DOC_STYLE.md 규칙 19(개발 용어 대신 업무 단어)와 'FE·BE 가이드 문서 틀'을 따르고, 작성 뒤 python tools/Docs/doc_style.py <가이드 파일> 로 위반 0 을 확인한다. 보고 끝에 가이드 파일 경로와 항목 수를 적는다. CheckList(run_verify)는 모드와 무관하게 전체를 실행한다. 모드를 이유로 어떤 검사·E2E 도 건너뛰거나 NA 처리하지 않는다.\n\n`;
}
let flowSeq = 0; // 1.8.9: Flow 보드 일련번호(체인·단일 작업)
// 2026-12-04 R319: 단일 작업 실행 중 키('작업 ID|화면 ID'). 같은 키로 다시 누르면 시작하지 않고 알림 1번. 체인 안 단계(inFlow)와 보완 뒤 재실행(rerun)은 막지 않음
const runningTasks = new Set();
function taskRunKey(taskId, id) { return `${String(taskId || '')}|${String(id || '').toUpperCase()}`; }
// 개선안 20261210171306_SELF(R319): 실행 단추 잠금을 푸는 때. match(key) 가 맞는 작업이 시작하거나 run 이 끝나면(중복, 취소, 오류 포함) done 을 1번 부름. 체인 key = taskRunKey('chain', 화면 ID)
const runStartSubs = new Set();
function runStarted(key) { for (const f of [...runStartSubs]) f(key); }
async function untilRunStart(match, run, done) {
  let did = false; const once = () => { if (did) return; did = true; runStartSubs.delete(sub); done(); };
  const sub = key => { if (match(key)) once(); }; runStartSubs.add(sub);
  try { return await run(); } finally { once(); }
}
// 1.9.5: 체인 단계 산출물 검증 — verify: { type: 'e2eRows', kind } → Doc/e2e/results/_summary.csv 에 (화면, 종류) 행이 이번 실행(파일 갱신 시각 ≥ 단계 시작) 뒤 존재 · { type: 'fileExists', file }
// RFC 4180 최소 파서 — 따옴표 칸 안 쉼표·줄바꿈·"" 이스케이프
function parseCsv(t) {
  const out = []; let row = [], cell = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); out.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); out.push(row); }
  return out;
}
// 1.9.42(2026-11-06 사용자 지시): run-e2e.cmd <종류> <ID 1개> 의 결과는 화면 폴더 Doc/e2e/results/<ID>/ — 화면 요약은 그 폴더 파일을 먼저, 없으면(전환 전 결과) 공용 색인
//   (공용 색인은 다른 화면 실행에도 갱신 시각이 바뀌어 '이번 실행에서 갱신됨' 판정이 거짓 통과할 수 있었다)
function e2eSummaryFile(p, id) { const f = path.join(p.e2eOutDir, 'results', String(id || '').toUpperCase(), '_summary.csv'); return id && fs.existsSync(f) ? f : path.join(p.e2eOutDir, 'results', '_summary.csv'); }
function verifyStep(p, v, id) {
  if (process.env.VIBE_CHAIN_NO_VERIFY === '1') return { ok: true, why: '검증 생략(VIBE_CHAIN_NO_VERIFY)' }; // 모의 테스트 전용
  try {
    if (v.type === 'e2eRows') {
      const f = e2eSummaryFile(p, id); if (!fs.existsSync(f)) return { ok: false, why: `E2E 요약 없음: ${f}` };
      const since = v._since || 0; const mt = fs.statSync(f).mtimeMs; if (since && mt < since) return { ok: false, why: `E2E 요약이 이번 실행에서 갱신되지 않음(Playwright 미실행 가능성). ${path.relative(p.root, f)}` };
      const rows = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.includes(`"${id}"`) && (!v.kind || l.includes(`"${v.kind}"`)));
      if (!rows.length) return { ok: false, why: `E2E 결과에 ${id}${v.kind ? '/' + v.kind : ''} 행이 없음(스펙 미생성 또는 실행 실패)` };
      const pass = rows.filter(l => l.includes('"PASS"')).length; return { ok: true, why: `E2E ${v.kind || ''} ${pass}/${rows.length} PASS` };
    }
    // 2026-11-04: CheckList 재판정 — 이번 실행이 만든 Doc/verify/<ID>/fixlist.csv 의 조치 필요(action_needed=Y) 행이 0 이어야 통과(남으면 repair → 재판정)
    if (v.type === 'checklistOpen') {
      const f = path.join(verifyDirOf(p), id, 'fixlist.csv'); if (!fs.existsSync(f)) return { ok: false, why: `CheckList 결과 없음: ${path.relative(p.root, f)}`, from: 'run' };
      const since = v._since || 0; if (since && fs.statSync(f).mtimeMs < since) return { ok: false, why: `CheckList 가 이번 실행에서 갱신되지 않음. ${path.relative(p.root, f)}`, from: 'run' };
      // 칸 안 따옴표·쉼표·줄바꿈이 있다(DMF0003·DMF0082·SCP0007·SCP0111 실측) → 줄 분할 대신 CSV 파서
      const rowsAll = parseCsv(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')).filter(r => r.some(x => x !== '')); const hh = rowsAll[0] || []; const ai = hh.indexOf('action_needed');
      if (ai < 0) return { ok: false, why: 'fixlist.csv 에 action_needed 열 없음', from: 'run' };
      const body = rowsAll.slice(1); const open = body.filter(r => String(r[ai] || '').trim().toUpperCase() === 'Y').length;
      return open ? { ok: false, why: `CheckList 조치 필요 ${open}행 남음(전체 ${body.length}행)` } : { ok: true, why: `CheckList 조치 필요 0행(전체 ${body.length}행)` };
    }
    // 2026-11-18 사용자: CheckList 뒤 미검증 자동 해소 — 이번 실행이 만든 unverified_triage.json 의 처리 대상(엔진·대조표·판단·미분류·자동 남음)이 0 이어야 통과(남으면 repair = 🧪 미검증 해소 → 재측정)
    if (v.type === 'unverifiedOpen') {
      const f = path.join(verifyDirOf(p), id, 'unverified_triage.json'); if (!fs.existsSync(f)) return { ok: false, why: `미검증 분류 결과 없음: ${path.relative(p.root, f)}`, from: 'run' };
      const since = v._since || 0; if (since && fs.statSync(f).mtimeMs < since) return { ok: false, why: `미검증 분류가 이번 실행에서 갱신되지 않음. ${path.relative(p.root, f)}`, from: 'run' };
      const j = JSON.parse(fs.readFileSync(f, 'utf8')); const a = j.after || {}; const n = Number(j.actionable || 0);
      // 2026-11-19 사용자: 보완 뒤 재수행 전이면 보완 전 원장 건수를 문구에 넣지 않는다(통과 여부 판단은 그대로)
      const prc = require('./recheck').pendingRecheck(path.join(verifyDirOf(p), id));
      if (prc) return n ? { ok: false, why: `미검증 해소 보완 ${prc.fixedAt}, CheckList 재수행 전. 건수는 재수행 뒤 표시` } : { ok: true, why: `미검증 처리 대상 0, 보완 ${prc.fixedAt}, CheckList 재수행 전` };
      const tail =`원장 미검증 ${(j.before || {}).total ?? '?'} → ${a.total ?? '?'}행, 사람 확인 ${a.human || 0}, 집계 ${a.aggregate || 0}${j.unverified_sheet != null ? `, 미검증 시트 ${j.unverified_sheet}` : ''}`;
      return n ? { ok: false, why: `미검증 처리 대상 ${n}행 남음(${tail})` } : { ok: true, why: `미검증 처리 대상 0(${tail})` };
    }
    // 2026-11-19 VMO P6: fresh = 이번 단계가 만든 파일이어야 통과(종전: 파일만 있으면 통과 → 분류기가 실패해도 예전 unverified_triage.json 으로 CheckList 1단계가 통과함)
    if (v.type === 'fileExists' && v.fresh) { const f = substQ(v.file, Object.assign({}, p, { id })); if (!fs.existsSync(f)) return { ok: false, why: `산출물 없음 ${f}`, from: 'run' }; const since = v._since || 0; if (since && fs.statSync(f).mtimeMs < since) return { ok: false, why: `산출물이 이번 실행에서 갱신되지 않음. ${path.relative(p.root, f)}`, from: 'run' }; return { ok: true, why: `산출물 갱신 확인 ${path.relative(p.root, f)}` }; }
    if (v.type === 'fileExists') { const f = substQ(v.file, Object.assign({}, p, { id })); return fs.existsSync(f) ? { ok: true, why: `산출물 있음 ${path.relative(p.root, f)}` } : { ok: false, why: `산출물 없음 ${f}` }; }
    return { ok: true, why: '검증 규칙 없음' };
  } catch (e) { return { ok: false, why: `검증 예외: ${e.message}` }; }
}
const tabview = require('./tabview'); // 1.9.0: VMU 내부 탭 뷰어
// E2E 단계 의존 — 키 단계는 값 단계가 OK 일 때만 실행, 아니면 SKIP(사용자 지시 2026-10-22: CRUD 실패 시 권한별 CRUD 제외)
const E2E_DEPENDS = { authcrud: 'crud' };
// 체인 단계 st.ifMissing — 항목 중 하나라도 없으면 실행, 모두 있으면 SKIP. 항목 = 경로 문자열(존재) 또는 { file, minLines(최소 줄 수), has(포함 문자열) }
//   경로 치환 ${root} ${id} ${genDir}. 반환 = 부족한 첫 항목 설명(실행 이유) 또는 null(자료 충분 → SKIP)
function missingInput(p, list, id) {
  const sub = x => substQ(x, Object.assign({}, p, { id })); // 개선안 20261218005519_SELF: 경로 변수(verifyDir, tobeDir, beDir 등) 전체 치환
  for (const e of [].concat(list || [])) {
    const c = typeof e === 'string' ? { file: e } : e; const fp = sub(c.file); const rel = path.relative(p.root, fp);
    if (!fs.existsSync(fp)) return `${rel} 없음`;
    if (c.minLines || c.has) {
      let t = ''; try { t = fs.readFileSync(fp, 'utf8'); } catch { return `${rel} 읽기 실패`; }
      if (c.minLines && t.split(/\r?\n/).filter(l => l.trim()).length < c.minLines) return `${rel} 내용 없음`;
      if (c.has && !t.includes(sub(c.has))) return `${rel} 에 ${sub(c.has)} 없음`;
    }
  }
  return null;
}
// E2E 수선 판정 — Doc/gen/<ID>/E2E_REPAIR.md 의 마지막 '## 수선 <N> — <kind>' 섹션 끝 '판정요약: a= b= c=' (🩹 프롬프트 [4 보고] 형식)
function readRepairVerdict(p, id) {
  try {
    const md = fs.readFileSync(path.join(p.genDir, id, 'E2E_REPAIR.md'), 'utf8'); const secs = md.split(/^## /m); const last = secs[secs.length - 1] || '';
    const m = /판정요약:\s*a=(\d+)\s*b=(\d+)\s*c=(\d+)/.exec(last); const h = /^수선\s+(\d+)/.exec(last);
    return m ? { a: +m[1], b: +m[2], c: +m[3], round: h ? +h[1] : null } : null;
  } catch { return null; }
}
// 2026-10-26: 결과 봉투 vibe-result/1 읽기(tools/Harness/lib/envelope.js) — 파일 없음·깨짐·형식 위반 = state 'error'(판정 없음을 통과로 보지 않음)
function readEnvelope(p, file) {
  try { return require(path.join(path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'lib', 'envelope.js')).read(file); }
  catch (e) { return { state: 'error', verdict: null, why: `봉투 모듈 없음: ${e.message}`, issues: [] }; }
}
const qArg = s => (/\s/.test(String(s)) ? `"${s}"` : String(s));
// 1.9.14: 새 화면 생성 전 기존 생성분 탐지(2026-10-22 SSP0015 사고 — 커밋본이 있는데 🚀 체인이 파싱·Agent 18분 뒤 gen --apply 에서 exit 3).
//   ① register.json ② To-Be 메뉴 메타(menu.csv MNU_URL 끝 세그먼트 = 페이지 폴더명, feature 무관 탐색) ③ __asis-mapping__.md 머리에 화면 ID — 셋의 합집합
function findExistingPages(p, id) {
  const ID = String(id || '').toUpperCase(); const found = new Set(); const pagesRoots = [];
  try { for (const f of fs.readdirSync(path.join(p.tobeDir, 'features'))) { const pg = path.join(p.tobeDir, 'features', f, 'src', 'pages'); if (fs.existsSync(pg)) pagesRoots.push(pg); } } catch { }
  try { const r = JSON.parse(fs.readFileSync(path.join(p.genDir, ID, 'register.json'), 'utf8')); found.add(path.join(p.tobeDir, 'features', r.feature, 'src', 'pages', r.pageDir)); } catch { }
  try {
    const rows = fs.readFileSync(path.join(p.tobeOutDir, 'db', 'menu.csv'), 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean).map(l => l.split(','));
    const h = rows[0] || []; const me = rows.slice(1).find(r => String(r[h.indexOf('mnu_id')] || '').toUpperCase() === ID);
    const seg = me ? String(me[h.indexOf('mnu_url')] || '').split('/').filter(Boolean).pop() : '';
    if (seg) for (const pg of pagesRoots) found.add(path.join(pg, seg));
  } catch { }
  const idRe = new RegExp(`\\b${ID.replace(/[^A-Z0-9_]/g, '')}\\b`);
  for (const pg of pagesRoots) { try { for (const d of fs.readdirSync(pg)) { const mp = path.join(pg, d, '__asis-mapping__.md'); if (fs.existsSync(mp) && idRe.test(fs.readFileSync(mp, 'utf8').slice(0, 4000))) found.add(path.join(pg, d)); } } catch { } }
  return [...found].filter(d => { try { return fs.statSync(d).isDirectory(); } catch { return false; } });
}
// 개선안 20261129140132_VISION: 보완 단계 게이트(체인 단계 st.gate)의 페이지 폴더. register.json → 없으면 기존 화면 탐색(Doc/gen 이 없는 화면 포함). 후보가 2개 이상이면 MENU_ID 상수로 1개를 고름
function gatePageDir(p, api, id) {
  const reg = api.pageDirOf(id); if (reg && fs.existsSync(reg)) return { dir: reg, why: '' };
  const c = findExistingPages(p, id); if (c.length === 1) return { dir: c[0], why: '' };
  if (!c.length) return { dir: '', why: '페이지 폴더 없음' };
  const own = c.filter(d => { try { return fs.readdirSync(d).some(f => /\.constants\.ts$/.test(f) && new RegExp(`MENU_ID\\s*=\\s*['"]${id}['"]`).test(fs.readFileSync(path.join(d, f), 'utf8'))); } catch { return false; } });
  return own.length === 1 ? { dir: own[0], why: '' } : { dir: '', why: `페이지 폴더 후보 ${c.length}개, MENU_ID 로 1개를 고르지 못함` };
}
// 게이트 판정 = 이번 실행이 쓴 Doc/gen/<ID>/CHECK.result.json(check.js --final). 종료코드로 통과를 정하지 않음(폴더 없음 exit 0, 스크립트 예외 exit 1)
function readGate(p, id, since) {
  try {
    const f = path.join(p.genDir, id, 'CHECK.result.json'); if (fs.statSync(f).mtimeMs < since - 1000) return { state: 'error', why: 'CHECK.result.json 이 이번 실행에서 갱신되지 않음', items: [] };
    const j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); if (j.final !== true || !/^(pass|fail)$/.test(String(j.verdict))) return { state: 'error', why: '최종 게이트 판정 없음', items: [] };
    return { state: j.verdict, why: '', items: (Array.isArray(j.issues) ? j.issues : []).map(x => `${x.id || ''} ${x.msg || ''}${x.where ? ` @${x.where}` : ''}`.trim()) };
  } catch (e) { return { state: 'error', why: `CHECK.result.json 읽기 실패(${e.code || e.message})`, items: [] }; }
}
const summ = inp => { try { const s = JSON.stringify(inp); return s.length > 160 ? s.slice(0, 160) + '…' : s; } catch { return ''; } };
// 2026-12-03 사용자 지시 'Console 진행 현황, 결과 = Claude Code 표시 방식': 도구 입력에서 Claude Code 가 보이는 값만 뽑아 웹뷰로(크기 제한)
//   Bash, PowerShell = 설명 + 명령(IN) · Write = 파일, 줄 수, 앞 12줄 · Edit = 파일, 지운 줄, 넣은 줄 · Read = 파일, 범위 · Grep, Glob = 패턴, 경로 · Agent = 설명 + 지시 · 그 밖 = 입력 JSON
function ccTool(name, inp, root) {
  const i = inp || {}; const n = String(name || '');
  const cut = (s, k) => { s = String(s == null ? '' : s); return s.length > k ? `${s.slice(0, k)}\n… (+${s.length - k})` : s; };
  const rel = f => { const s = String(f || ''); if (!s) return ''; try { const r = path.relative(root || '', s); return r && !r.startsWith('..') && !path.isAbsolute(r) ? r.split(path.sep).join('/') : s.replace(/\\/g, '/'); } catch { return s; } };
  const o = { name: n }; const fileOf = f => { o.file = String(f || ''); o.rel = rel(f); };
  try {
    if (/^(Bash|PowerShell)$/.test(n)) { o.desc = String(i.description || ''); o.in = cut(i.command, 3000); if (i.run_in_background) o.bg = true; }
    else if (n === 'Write') { fileOf(i.file_path); const c = String(i.content || ''); const L = c.split('\n'); o.lines = L.length; o.preview = cut(L.slice(0, 12).join('\n'), 1500); }
    else if (n === 'Edit') { fileOf(i.file_path); o.old = cut(i.old_string, 1200); o.new = cut(i.new_string, 1200); if (i.replace_all) o.all = true; }
    else if (n === 'MultiEdit') { fileOf(i.file_path); const e = Array.isArray(i.edits) ? i.edits : []; o.n = e.length; if (e[0]) { o.old = cut(e[0].old_string, 800); o.new = cut(e[0].new_string, 800); } }
    else if (n === 'NotebookEdit') { fileOf(i.notebook_path); o.desc = String(i.edit_mode || ''); }
    else if (n === 'Read') { fileOf(i.file_path); if (i.offset || i.limit) o.range = `${i.offset || 1}${i.limit ? `~${Number(i.offset || 1) + Number(i.limit) - 1}` : '~'}`; if (i.pages) o.range = `p.${i.pages}`; }
    else if (n === 'Grep') { o.desc = String(i.pattern || ''); o.path = rel(i.path || ''); if (i.glob) o.path = `${o.path ? o.path + ' ' : ''}${i.glob}`; }
    else if (n === 'Glob') { o.desc = String(i.pattern || ''); o.path = rel(i.path || ''); }
    else if (n === 'Agent' || n === 'Task') { o.desc = String(i.description || ''); o.in = cut(i.prompt, 1500); }
    else if (n === 'WebFetch') { o.desc = String(i.url || ''); }
    else if (n === 'WebSearch') { o.desc = String(i.query || ''); }
    else { const s = JSON.stringify(i); o.in = cut(s === '{}' ? '' : s, 1500); }
  } catch { o.in = ''; }
  return o;
}
/** 2026-12-03 Claude Code 방식 결과 값: stream-json 의 tool_use_result(구조화 결과)에서 Claude Code 가 보이는 값만.
 *  필드 이름은 .vibe/logs 실행 로그 40개(2026-12-03 19:5x 집계)에서 확인: Bash = stdout, stderr, interrupted, backgroundTaskId, returnCodeInterpretation, timedOutAfterMs, persistedOutputPath
 *  Edit/Write = structuredPatch[{oldStart, oldLines, newStart, newLines, lines}], type(create/update) · Read = file{numLines, startLine, totalLines} · Grep/Glob = numFiles, filenames, numLines, mode
 *  Agent(totalToolUseCount, totalDurationMs, totalTokens), WebFetch(code, codeText, bytes, url) 필드는 로그에 표본 없음(미확인, 있으면 표시) */
function ccRes(t) {
  if (!t || typeof t !== 'object') return null;
  const o = {}; const num = v => (typeof v === 'number' && isFinite(v) ? v : undefined);
  try {
    if ('stdout' in t || 'stderr' in t) {
      if (t.interrupted) o.intr = true; if (t.backgroundTaskId) o.bg = String(t.backgroundTaskId);
      if (t.returnCodeInterpretation) o.code = String(t.returnCodeInterpretation).slice(0, 200);
      if (num(t.timedOutAfterMs)) o.tmo = t.timedOutAfterMs; if (t.persistedOutputPath) o.saved = String(t.persistedOutputPath);
      if (t.stderr) o.stderr = String(t.stderr).slice(0, 1500);
    }
    if (Array.isArray(t.structuredPatch)) {
      let add = 0, del = 0, left = 160; const hunks = [];
      for (const h of t.structuredPatch) {
        const L = Array.isArray(h.lines) ? h.lines.map(String) : [];
        for (const x of L) { if (x[0] === '+') add++; else if (x[0] === '-') del++; }
        if (left > 0) { hunks.push({ os: num(h.oldStart) || 0, ns: num(h.newStart) || 0, lines: L.slice(0, left).map(x => x.slice(0, 400)) }); left -= L.length; }
      }
      o.add = add; o.del = del; o.hunks = hunks; if (left < 0) o.more = -left;
      if (t.type) o.kind = String(t.type);
      if (t.type === 'create' && typeof t.content === 'string') o.add = t.content.split('\n').length;
    }
    if (t.file && typeof t.file === 'object') { o.lines = num(t.file.numLines); o.start = num(t.file.startLine); o.total = num(t.file.totalLines); }
    if (num(t.numFiles) !== undefined) { o.files = t.numFiles; if (Array.isArray(t.filenames)) o.names = t.filenames.slice(0, 50).map(String); if (t.truncated) o.trunc = true; }
    if (num(t.numLines) !== undefined && t.mode) { o.nlines = t.numLines; o.mode = String(t.mode); }
    if (num(t.totalToolUseCount) !== undefined) { o.uses = t.totalToolUseCount; o.ms = num(t.totalDurationMs); o.tok = num(t.totalTokens); }
    if (num(t.code) !== undefined && (t.url || t.bytes !== undefined)) { o.http = t.code; o.httpText = String(t.codeText || ''); o.bytes = num(t.bytes); o.url = String(t.url || ''); }
    if (Array.isArray(t.results) && t.query) o.hits = t.results.length;
  } catch { /* 형식이 다르면 표시 값 없음 */ }
  return Object.keys(o).length ? o : null;
}
/** 2026-12-14 개선안 20261210040944_SELF: 다시 보기 줄(history.replayLines)의 원문(raw)으로 Console 카드 메시지(chat)를 만듦. 값은 실행 중 Console 과 같은 ccTool, ccRes
 *  raw 없음(2만 자 초과), JSON 아님, 도구 id 없음 = 글(text)로 그림. raw 는 웹뷰로 보내지 않음 */
function replayCards(lines, root, ko) {
  let last = '', j = null; // 응답 1줄에 도구가 여러 개면 같은 raw 가 이어짐
  return (lines || []).map(ln => {
    const { raw, ...o } = ln; if (!raw || !o.id || (o.kind !== 'tool' && o.kind !== 'result')) return o;
    if (raw !== last) { last = raw; try { j = JSON.parse(raw); } catch { j = null; } }
    const a = j && j.message && Array.isArray(j.message.content) ? j.message.content : []; const parent = j && j.parent_tool_use_id ? String(j.parent_tool_use_id) : '';
    if (o.kind === 'tool') {
      const c = a.find(x => x && x.type === 'tool_use' && x.id === o.id);
      if (c) o.chat = { role: 'tool', name: c.name, id: o.id, parent, cc: ccTool(c.name, c.input, root), text: `${c.name} ${summ(c.input)}`, brief: toolBrief(c.name, c.input, ko) };
    } else {
      const c = a.find(x => x && x.type === 'tool_result' && x.tool_use_id === o.id);
      if (c) { const t = typeof c.content === 'string' ? c.content : Array.isArray(c.content) ? c.content.map(x => x.text || '').join('\n') : ''; o.chat = { role: 'result', id: o.id, parent, x: ccRes(j.tool_use_result), err: c.is_error === true, n: t.split('\n').length, text: t.length > 3000 ? t.slice(0, 3000) + ` … (+${t.length - 3000})` : t }; }
    }
    return o;
  });
}
/** 2026-12-03 Console 표시 방식: 'claude'(기본, Claude Code 방식) 또는 'board'(종전 단계 카드). VS Code 설정 vibeManager.consoleStyle */
function consoleStyle() { try { const v = require('./vm-settings').get('consoleStyle'); return v === 'board' ? 'board' : 'claude'; } catch { return 'claude'; } }
// 1.8.4: 도구 호출 한 줄 요약(사람이 읽는 형태) — Step 카드의 접힌 요약·도구 행 제목에 사용
// 1.8.7: 로컬 파일·폴더를 OS 기본 프로그램으로 열기 — vscode.env.openExternal(Uri.file) 은 Windows 에서 한글 경로(Doc\화면설계서 등)를
//   file: URI 로 넘기며 깨져 "지정된 파일을 찾을 수 없습니다 (0x2)" 가 난다 → Windows 는 cmd start 로, 그 외는 openExternal
/** 2026-11-26 개선안 20261126192236_SELF(R256): VMO 단추 공용 응답. 누른 즉시 '접수', 에이전트가 다른 조치 중이면 '대기'와 대기 사유, 결과 ok:false·skipped·busy 와 예외를 같은 에이전트 탭 줄로 보낸다
 *  work = 함수 또는 Promise · o.queue = 사건 대기열 순번 표시 · o.noWait = 대기 줄 안 씀(바로 끝나는 안내) · o.ag = 시험용 에이전트 모듈. 반환 = work 의 Promise 그대로(부른 쪽 then 은 종전대로) */
function orchAck(wb, label, work, o) {
  o = o || {}; let ag = o.ag || null; if (!ag) { try { ag = require('./orch-agent'); } catch { ag = null; } }
  const st = () => { try { return ag && ag.status ? ag.status() : null; } catch { return null; } };
  const note = text => {
    try { if (ag && ag.say) ag.say('note', { text }); else wb.post({ type: 'agent', kind: 'note', at: '', text }); } catch (ex) { try { require('./orch-errlog').note('workbench', 'orchAck:note', ex); } catch { } }
    try { const s = st(); if (s) wb.post({ type: 'agentStatus', status: s }); } catch { }
  };
  const fail = (why, ex) => { if (ex) { try { require('./orch-errlog').note('workbench', `orchAck:${label}`, ex); } catch { } } note(`실패: ${label} · ${why || '사유 없음'}`); };
  const before = st(); note(`접수: ${label}`);
  let pr; try { pr = Promise.resolve(typeof work === 'function' ? work() : work); } catch (ex) { pr = Promise.reject(ex); }
  if (!o.noWait && before && (before.busy || before.current)) {
    const after = st(); const why = `대기 사유 = 현재 조치 ${before.current || '다른 조치'}`;
    if (o.queue) pr.then(v => { if (!(v && v.ok === false)) note(`대기: ${label} · 대기열 ${(after && after.queued) || 1}번째, ${why}`); }, () => { });
    else note(`대기: ${label} · ${why}. 자리가 나면 이어서 진행`);
  }
  pr.then(v => {
    if (v && v.ok === false) fail(v.why || v.error || v.skipped);
    else if (v && v.busy) note(`대기: ${label} · 에이전트가 다른 조치 중이라 이번에는 진행하지 않음`);
    else if (v && v.skipped) note(`건너뜀: ${label} · ${typeof v.skipped === 'string' ? v.skipped : (v.why || '사유 없음')}`);
  }, ex => fail(ex && ex.message ? ex.message : String(ex), ex));
  return pr;
}
/** 2026-11-26 컨설팅 보고서 열기 — markdown.showPreview 를 웹뷰 단추에서 바로 부르면 화면에 아무것도 뜨지 않았음(18:13 실화면). 편집기로 열고 그 문서를 미리보기로 바꾼다. 실패하면 편집기 그대로 둔다 */
function openConsultReport(f) {
  vscode.workspace.openTextDocument(vscode.Uri.file(f)).then(doc => vscode.window.showTextDocument(doc, { preview: true }).then(() => vscode.commands.executeCommand('markdown.showPreview').then(undefined, () => undefined)),
    e => vscode.window.showErrorMessage(`VibeManager VMO 컨설팅 보고서 열기 실패 ${f}: ${e && e.message ? e.message : e}`));
}
/** 2026-12-10 사용자 지시 'VMA, VMU 에서 링크 파일을 열었을 때 상단에 해당 위치를 여는 탐색기 버튼': 탐색기로 파일이 있는 폴더를 열고 그 파일을 골라 둠. 폴더면 그 폴더를 엶 */
function revealInExplorer(wb, file) {
  try {
    const f = path.normalize(String(file || ''));
    if (!f || !fs.existsSync(f)) { const msg = `파일/폴더가 없습니다: ${f}`; vscode.window.showErrorMessage(`VibeManager: ${msg}`); if (wb) wb.out('task', msg + '\n', 'bad'); return; }
    if (process.platform === 'win32') {
      const isDir = fs.statSync(f).isDirectory(); const ch = cp.spawn('explorer.exe', [isDir ? `"${f}"` : `/select,"${f}"`], { windowsVerbatimArguments: true, windowsHide: false, detached: true, stdio: 'ignore' });
      ch.on('error', e => vscode.window.showErrorMessage(`VibeManager: 탐색기 열기 실패 ${f}: ${e.message}`)); ch.unref();
      if (wb) wb.out('task', `📁 탐색기: ${f}\n`, 'ok');
    } else vscode.commands.executeCommand('revealFileInOS', vscode.Uri.file(f));
  } catch (e) { vscode.window.showErrorMessage(`VibeManager: 탐색기 열기 실패 ${file}: ${e.message}`); }
}
function openWithOS(p, wb, file) {
  try {
    const f = path.normalize(String(file || ''));
    if (!f || !fs.existsSync(f)) { const msg = `파일/폴더가 없습니다: ${f}`; vscode.window.showErrorMessage(`VibeManager: ${msg}`); if (wb) wb.out('task', msg + '\n', 'bad'); return; }
    if (process.platform === 'win32') {
      const ch = cp.spawn('cmd.exe', ['/d', '/s', '/c', `start "" "${f}"`], { windowsVerbatimArguments: true, windowsHide: true, detached: true, stdio: 'ignore' });
      ch.on('error', e => vscode.window.showErrorMessage(`VibeManager: 열기 실패 ${f}: ${e.message}`)); ch.unref();
      if (wb) wb.out('task', `📂 열기: ${f}\n`, 'ok');
    } else vscode.env.openExternal(vscode.Uri.file(f));
  } catch (e) { vscode.window.showErrorMessage(`VibeManager: 열기 실패 ${file}: ${e.message}`); }
}
function toolBrief(name, inp, ko) {
  try {
    inp = inp || {}; const base = s => String(s || '').replace(/\\/g, '/').split('/').slice(-2).join('/');
    const W = ko ? { read: '읽기', write: '쓰기', edit: '수정', grep: '검색', glob: '파일 찾기', run: '실행', agent: '에이전트', fetch: '웹 열기', search: '웹 검색', ask: '사용자 질문' }
                 : { read: 'Read', write: 'Write', edit: 'Edit', grep: 'Search', glob: 'Find files', run: 'Run', agent: 'Agent', fetch: 'Fetch', search: 'Web search', ask: 'Ask user' };
    switch (name) {
      case 'Read': return `${W.read} ${base(inp.file_path)}`;
      case 'Edit': case 'MultiEdit': case 'Write': case 'NotebookEdit': return `${name === 'Write' ? W.write : W.edit} ${base(inp.file_path || inp.notebook_path)}`;
      case 'Grep': return `${W.grep} "${String(inp.pattern || '').slice(0, 40)}"${inp.path ? ' in ' + base(inp.path) : ''}`;
      case 'Glob': return `${W.glob} ${String(inp.pattern || '').slice(0, 50)}`;
      case 'Bash': case 'PowerShell': return `${W.run} ${String(inp.description || inp.command || '').replace(/\s+/g, ' ').slice(0, 70)}`;
      case 'Agent': case 'Task': return `${W.agent} ${String(inp.description || '').slice(0, 60)}`;
      case 'WebFetch': case 'WebSearch': return `${name === 'WebFetch' ? W.fetch : W.search} ${String(inp.url || inp.query || '').slice(0, 60)}`;
      case 'AskUserQuestion': return W.ask;
      default: return `${name} ${summ(inp).slice(0, 60)}`;
    }
  } catch { return name; }
}

// 2.0.0: 모델 ID → 짧은 표시명. 웹뷰에도 toString() 으로 그대로 주입하므로 바깥 변수를 쓰지 않는다
function mShort(id) {
  var s = String(id || '').trim(); if (!s) return '';
  var big = /\[1m\]/i.test(s) ? ' 1M' : ''; var b = s.replace(/\[[^\]]*\]/g, '').replace(/^[a-z0-9.]+\./i, '').replace(/@.*$/, '');
  var cap = function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); };
  var m = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{6,8})?(?:-v[\d:.]+)?$/i.exec(b); if (m) return cap(m[1]) + ' ' + m[2] + (m[3] ? '.' + m[3] : '') + big;
  m = /^claude-(\d+)(?:-(\d{1,2}))?-([a-z]+)(?:-\d{6,8})?(?:-v[\d:.]+)?$/i.exec(b); if (m) return cap(m[3]) + ' ' + m[1] + (m[2] ? '.' + m[2] : '') + big;
  if (/^[a-z]+$/i.test(b)) return cap(b) + big;
  return s;
}
// ── 1.8.3: UI 텍스트 사전 (vibeManager.language: en 기본 / ko) ──
const UI = {
  tab_claude: ['AI Agent', 'AI Agent'], tab_log: ['Log', 'Log'], tab_task: ['Task Log', 'Task Log'], tab_status: ['Status', 'Status'], tab_flow: ['FLOW', 'FLOW'], tab_hist: ['Revision', 'Revision'], tab_thist: ['Task History', 'Task History'],
  send: ['📤 Send (Enter)', '📤 전송 (Enter)'], sending: ['⌛ Responding…', '⌛ 응답 중…'], stop: ['⏹️ Stop', '⏹️ 중지'], clear: ['🧹 Clear', '🧹 지우기'], attach: ['📎 Attach', '📎 첨부'],
  noid: ['(no ID)', '(ID 없음)'], mode_auto: ['🤖 Auto (accept edits)', '🤖 자동 (수용)'], mode_manual: ['🖐️ Manual', '🖐️ 수동'], mode_plan: ['📋 PLAN', '📋 PLAN'], mode_bypass: ['🔓 Auto-approve (all)', '🔓 자동승인 (전부허용)'],
  model_default: ['Default (/model · settings)', '기본 (/model·settings)'], model_default_set: ['Default (setting: ', '기본 (설정: '], model_custom: ['✏️ Enter model…', '✏️ 직접 입력…'], inuse: ['in use', '사용중'], after_send: ['(shown after first send)', '(전송 후 표시)'],
  remote: ['📱 Remote', '📱 원격'], nosess: ['no session', '세션 없음'], sess: ['session ', '세션 '], newsess: ['🔄 New Session', '🔄 새 세션'], newwin: ['➕ New Window', '➕ 새 창'], editq: ['✎ quick.json', '✎ quick.json'],
  latest: ['⤓ Latest', '⤓ 최신'], belog: ['☕ BE Log', '☕ BE Log'], felog: ['🎨 FE Log', '🎨 FE Log'], tasklog: ['🧾 Task Log', '🧾 Task Log'],
  ph: ['Enter to send · Shift+Enter for new line', 'Enter to send · Shift+Enter for new line'], // 2026-11-12 사용자: 입력 전 안내를 짧게 · 영문(언어 설정과 무관)
  chat_hint: ['Send a prompt — AI Agent replies and tool use appear here (session kept).', '프롬프트를 보내면 AI Agent 응답·도구 사용이 여기 표시됩니다 (세션 유지).'], flow_hint: ['Loads when the FLOW tab is opened…', 'FLOW 탭 선택 시 자동 로드됩니다…'], hist_hint: ['Loads when the Revision tab is opened…', 'Revision 탭 선택 시 자동 로드됩니다…'],
  st_pick: ['Set a screen ID to see its progress, gates and outputs here.', '화면ID 를 입력하면 그 화면의 단계 현황·산출물이 여기 나옵니다.'], st_progress: ['Progress', '진행률'], st_stages: ['stages done', '단계 완료'], st_dod: ['DoD', 'DoD'], st_fe: ['FE Gate', 'FE 게이트'], st_pkg: ['PKG Gate', 'PKG 게이트'], st_chk: ['Fix left', '보완 남음'], st_cl: ['CheckList', 'CheckList'], st_live: ['AS-IS Live', 'AS-IS 실측'], st_e2e: ['E2E', 'E2E'],
  st_notrun: ['not run', '미실행'], st_nospec: ['no spec', '스펙 없음'], st_items: ['items', '건'], st_outputs: ['Outputs', '산출물'], st_docs: ['Documents', '문서'], st_recent: ['Recent work', '최근 작업'], st_none: ['none', '없음'], st_changed: ['changed', '변경'], st_open: ['open', '진행중'], st_pipeline: ['Last pipeline', '마지막 파이프라인'],
  tb: [{ reload: 'Reload', edit: 'Edit', view: 'View', save: 'Save', editor: 'Open in editor', os: 'Open with OS', explorer: 'Explorer', close: 'Close tab' }, { reload: '새로고침', edit: '편집', view: '보기', save: '저장', editor: '에디터로', os: 'OS 로 열기', explorer: '탐색기', close: '탭 닫기' }],
  bd: [{ late: 'Follow-up work', step: 'Step', tools: 'tools', edits: 'edits', elapsed: 'elapsed', running: 'Running', done: 'Done', error: 'Error', stopped: 'Stopped', prep: 'Prep', final: 'Final report', retry: 'retry', stage: 'Stage', sub: 'sub', runN: 'run', firstRun: 'First run', optional: 'optional', warn: 'Done w/ warnings', pending: 'Reported · follow-up work still running', fs: { RUN: 'running', OK: 'done', FAIL: 'failed', WARN: 'warning', CANCEL: 'cancelled', NOT_RUN: 'not run', SKIP: 'skipped', WAIT: 'waiting' ,REPAIR:'Repairing'}, k: { read: 'Read', edit: 'Edit', run: 'Run', find: 'Search', agent: 'Agent', web: 'Web', other: 'Tool' } },
       { late: '이어진 작업', step: 'Step', tools: '도구', edits: '수정', elapsed: '경과', running: '진행 중', done: '완료', error: '오류', stopped: '중지', prep: '준비', final: '최종 보고', retry: '재시도', stage: '단계', sub: '세부', runN: '번째 실행', firstRun: '처음 실행', optional: '선택', warn: '경고 포함 완료', pending: '보고 완료 · 후속 작업 진행 중', fs: { RUN: '진행 중', OK: '완료', FAIL: '실패', WARN: '경고', CANCEL: '취소', NOT_RUN: '미실행', SKIP: '건너뜀', WAIT: '대기' ,REPAIR:'수선 중'}, k: { read: '읽기', edit: '수정', run: '실행', find: '검색', agent: '에이전트', web: '웹', other: '도구' } }],
  st_menu: ['Menu', '메뉴'], st_page: ['Page', '페이지'], st_click: ['Click a stage to run it', '단계를 누르면 실행됩니다'],
};
const t = (p, k) => (UI[k] || [k, k])[(p && p.language) === 'ko' ? 1 : 0];
// 2026-11-18: 파싱부터 완료까지 바뀐 순서(flow-panel.js STAGES 와 같은 키)
const STAGE_EN = { pack: '1 Parse', live: '2 Live', docs: '3 Docs', gen: '4 Build', reg: '5 Reg SQL', pkg: '6 PKG', gate: '7 Gate', chk: '8 Test (CheckList)', repair: '9 Fix', report: '10 TestResultList', xlsx: '11 Excel', e2e: 'E2E', smoke: 'Smoke', crud: 'CRUD', auth: 'Auth', authcrud: 'Auth×CRUD' };
// 1.8.8: UI Status 의 테스트 타일 4종(단계 키 → 라벨)
// 2026-11-18: 4종 모두 CheckList(테스트 단계) 안에서 실행 — 타일 이름은 그대로, 위치는 CheckList 타일 뒤
const E2E_TILES = [['smoke', 'Smoke', 'Smoke'], ['crud', 'CRUD', 'CRUD'], ['auth', 'Auth', '권한'], ['authcrud', 'Auth×CRUD', '권한별 CRUD']];

// ── 화면 현황(UI Status) — 1.8.3 대시보드 ──
function statusHtml(p, id) {
  if (!id) return `<div class="hint">${t(p, 'st_pick')}</div>`;
  const s = flow.stageStatus(Object.assign({}, p, { pageDirOf: () => '' }), id); const g = path.join(p.genDir, id);
  const rd = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
  // 화면명·메뉴 경로 (운영 메뉴 CSV)
  let name = '', mpath = '';
  try {
    const rows = rd(path.join(p.tobeOutDir, 'db', 'menu.csv')).replace(/^﻿/, '').split(/\r?\n/).filter(Boolean).map(l => l.split(','));
    const h = rows[0] || []; const ix = k => h.indexOf(k); const byId = new Map(rows.slice(1).map(r => [r[ix('mnu_id')], r]));
    const me = byId.get(id); if (me) { name = me[ix('mnu_desc')] || ''; const chain = []; let cur = me, seen = new Set(); while (cur && !seen.has(cur[ix('mnu_id')])) { seen.add(cur[ix('mnu_id')]); chain.unshift(cur[ix('mnu_desc')] || cur[ix('mnu_id')]); cur = byId.get(cur[ix('uppr_mnu_id')]); } mpath = chain.join(' › '); }
  } catch { }
  let pageRel = ''; try { const r = JSON.parse(rd(path.join(g, 'register.json'))); pageRel = `features/${r.feature}/src/pages/${r.pageDir}`; } catch { }
  const dod = /(\d+)\/(\d+) 충족/.exec(rd(path.join(g, 'DOD.md'))); const fe = /BLOCK (\d+) \/ WARN (\d+)/.exec(rd(path.join(g, 'CHECK.md'))); const pk = /BLOCK (\d+) \/ WARN (\d+)/.exec(rd(path.join(g, 'CHECK_PKG.md')));
  // 2026-10-30 GAP 분석 폐지 → CheckList 조치 필요(Doc/verify/<ID>/fixlist.csv action_needed=Y 중 미적용) — 변수명은 타일 코드 호환
  // 2026-11-18: CSV 를 쉼표로만 나누면 따옴표 안 쉼표로 열이 밀림(SSP0020 1/1 오표시) — flow.stageStatus 의 CSV 해석값(fixOpen·fixTot)을 쓴다
  const gapOpen = s.fixOpen == null ? null : s.fixOpen, gapTot = s.fixTot || 0;
  const stages = flow.STAGES; const done = stages.filter(st => s[st.key] === 'ok').length; const pct = Math.round(done / stages.length * 100);
  const tile = (label, value, sub, cls) => `<div class="kpi ${cls || ''}"><div class="kv">${value}</div><div class="kl">${label}</div>${sub ? `<div class="ks">${sub}</div>` : ''}</div>`;
  const kpis = [
    tile(t(p, 'st_progress'), `${pct}%`, `${done}/${stages.length} ${t(p, 'st_stages')}`, pct === 100 ? 'ok' : pct ? 'mid' : ''),
    // 2026-11-18: 완료 기준 = CheckList(FAIL·판정필요·미검증·미검증 시트) · AS-IS 실측 상태를 앞에
    (() => { if (s.chkPending) return tile(t(p, 'st_cl'), p.language === 'ko' ? '재수행 전' : 'Recheck pending', p.language === 'ko' ? `보완 ${s.chkPending.fixedAt} · 건수는 재수행 뒤 표시` : `Fixed ${s.chkPending.fixedAt} · counts after re-run`, 'mid'); // 2026-11-19 보완 전 건수 숨김
      const c = s.chkCounts; if (!c) return tile(t(p, 'st_cl'), '–', t(p, 'st_notrun'), ''); const ko2 = p.language === 'ko';
      // 개선안 20261203175431_SELF: 미검증 뒤에 처리 대상, 결정, 집계(flow-panel triageSplit). 분류가 지금 원장 기준이 아니면 '분류 미갱신'
      const uSp = c['분류'] ? (ko2 ? '(분류 미갱신)' : '(triage outdated)') : c['처리대상'] != null ? (ko2 ? `(처리 대상 ${c['처리대상']} · 결정 ${c['결정']} · 집계 ${c['집계']})` : `(actionable ${c['처리대상']} · decision ${c['결정']} · aggregate ${c['집계']})`) : '';
      return tile(t(p, 'st_cl'), `FAIL ${c.FAIL}`, `${ko2 ? '판정필요' : 'Review'} ${c['판정필요']} · ${ko2 ? '미검증' : 'Unverified'} ${c['미검증']}${uSp} · ${ko2 ? '미검증 시트' : 'Unverified sheet'} ${c['미검증시트'] == null ? '–' : c['미검증시트']}`, s.chk === 'ok' ? 'ok' : s.chk === 'bad' ? 'bad' : 'mid'); })(),
    tile(t(p, 'st_live'), s.liveN || '–', s.liveN ? '' : t(p, 'st_notrun'), s.live === 'ok' ? 'ok' : s.live === 'bad' ? 'bad' : s.live === 'warn' ? 'mid' : ''),
    tile(t(p, 'st_dod'), dod ? `${dod[1]}/${dod[2]}` : '–', dod ? '' : t(p, 'st_notrun'), dod ? (dod[1] === dod[2] ? 'ok' : 'mid') : ''),
    // 개선안 20261124043431_SELF_2(규칙 R135 · 2026-11-19 사용자 지시): DB MODE = FE 소스 변경 대상 아님 → 타일 'DB MODE 제외'·ok.
    //   UI/DB MODE = flow.stageStatus 가 gate_baseline.tsv 이후 바뀐 파일 없음으로 판정한 화면(gateTip 'UI/DB MODE:')은 '변경 없음'·ok, 그 밖에만 CHECK.md BLOCK 판정
    (() => { const ko3 = p.language === 'ko'; let wm3 = null; try { wm3 = workMode(p); } catch { }
      if (wm3 && wm3.db) return tile(t(p, 'st_fe'), ko3 ? 'DB MODE 제외' : 'Excluded (DB MODE)', ko3 ? 'FE 변경 대상 아님' : 'FE not a change target', 'ok');
      if (/^UI\/DB MODE:/.test(s.gateTip || '')) return tile(t(p, 'st_fe'), ko3 ? '변경 없음' : 'No change', ko3 ? '기준선 이후 바뀐 파일 없음' : 'No file changed since baseline', 'ok');
      return tile(t(p, 'st_fe'), fe ? `B ${fe[1]} · W ${fe[2]}` : '–', fe ? '' : t(p, 'st_notrun'), fe ? (fe[1] === '0' ? 'ok' : 'bad') : ''); })(),
    tile(t(p, 'st_pkg'), pk ? `B ${pk[1]} · W ${pk[2]}` : '–', pk ? '' : t(p, 'st_notrun'), pk ? (pk[1] === '0' ? 'ok' : 'bad') : ''),
    tile(t(p, 'st_chk'), gapOpen == null ? '–' : String(gapOpen), gapOpen == null ? t(p, 'st_notrun') : `/ ${gapTot} ${t(p, 'st_items')}`, gapOpen == null ? '' : (gapOpen === 0 ? 'ok' : 'bad')),

    // 2026-11-18 사용자: E2E 4종(Smoke·CRUD·Auth·Auth×CRUD) 타일 삭제 — 테스트 전 단계를 CheckList 가 포함(단계 8 테스트(CheckList) · CheckList 타일)
  ].join('');
  const SYM = { ok: '✓', warn: '◐', bad: '✖', none: '' };
  const stepper = stages.map(st => { const stt = s[st.key] || 'none'; const lbl = p.language === 'ko' ? st.label : (STAGE_EN[st.key] || st.label); return `<div class="stp ${stt}" tabindex="0" role="button" data-task="${esc(st.task || '')}" title="${esc(lbl)}${s[st.key + 'N'] ? ' — ' + esc(s[st.key + 'N']) : ''}"><span class="dot">${SYM[stt] || ''}</span><span class="sl">${esc(lbl)}</span>${s[st.key + 'N'] ? `<span class="sn">${esc(s[st.key + 'N'])}</span>` : ''}</div>`; }).join('<span class="stc"></span>');
  const ko = p.language === 'ko';
  const files = [['PIPELINE.md', ko ? '🛤️ 파이프라인' : '🛤️ Pipeline'], ['DOD.md', '✔️ DoD'], ['CHECK.md', ko ? '🚧 FE 게이트' : '🚧 FE Gate'], ['REPAIR.md', ko ? '🔧 FE 수선' : '🔧 FE Repair'], ['CHECK_PKG.md', ko ? '🧱 PKG 게이트' : '🧱 PKG Gate'], ['REPAIR_PKG.md', ko ? '🔗 PKG 이식' : '🔗 PKG Port'], ['GEN_NOTES.md', ko ? '📝 생성 노트' : '📝 Gen Notes'], [`${id}_registration.sql`, ko ? '✅ 등록 SQL' : '✅ Registration SQL'], [`${id}_PKG.sql`, '📦 PKG'], [`${id}_revert.sql`, ko ? '↩️ 되돌리기' : '↩️ Revert']].filter(([f]) => fs.existsSync(path.join(g, f)));
  const pack = path.join(p.outDir, 'screens', id, `${id}_summary.md`); const agent = path.join(p.outDir, 'agent', id); const docs = fs.existsSync(agent) ? fs.readdirSync(agent).filter(f => /\.md$/.test(f) && !/^_/.test(f)) : [];
  // Excel 문서: 팀 폴더(화면설계서·화면분석서·단위테스트) + 구 documents 폴더
  // 1.9.28+(2026-10-27): 같은 문서(폴더 + 끝 버전 토큰들을 뗀 이름)는 마지막 버전 1건만 — 날짜(_20261014) 둘 다 있으면 날짜 우선,
  //   아니면 버전(_v1.0·_v28·TestCases4.1·_v1.2_20260827) 숫자 비교, 같으면 수정 시각 최신
  const xlsx = [];
  const VER_RE = /(?:[_\s-]?v?\d+(?:\.\d+)*)+$/i;
  const verOf = s => { const m = VER_RE.exec(s); const toks = m ? m[0].split(/[_\s-]+|(?=v\d)/i).filter(Boolean).map(x => x.replace(/^v/i, '')) : []; const dt = toks.find(x => /^20\d{6}$/.test(x)); return { dt: dt ? Number(dt) : 0, n: toks.filter(x => x !== dt).flatMap(x => x.split('.').map(Number)) }; };
  const cmpVer = (a, b) => { if (a.dt && b.dt && a.dt !== b.dt) return a.dt - b.dt; for (let i = 0; i < Math.max(a.n.length, b.n.length); i++) { const d = (a.n[i] || 0) - (b.n[i] || 0); if (d) return d; } return 0; };
  for (const [dir, icon] of [[path.join(p.root, 'Doc', '화면설계서'), '📘'], [path.join(p.root, 'Doc', '화면분석서'), '📗'], [docPaths(p.root).checklist, '📋'], [path.join(p.root, 'Doc', '단위테스트'), '🧪'], [path.join(p.root, 'Doc', 'documents', id), '📄']]) {
    const latest = new Map();
    try {
      for (const f of fs.readdirSync(dir)) {
        if (!/\.xlsx$/i.test(f) || !f.toUpperCase().startsWith(id)) continue;
        const stem = f.replace(/\.xlsx$/i, ''); const rest = stem.slice(id.length); const key = (id + rest.replace(VER_RE, '')).toUpperCase(); const ver = verOf(rest); // ID 숫자는 버전으로 떼지 않음
        let mt = 0; try { mt = fs.statSync(path.join(dir, f)).mtimeMs; } catch { }
        const cur = latest.get(key); const c = cur ? cmpVer(ver, cur.ver) : 1;
        if (!cur || c > 0 || (c === 0 && mt > cur.mt)) latest.set(key, { f, stem, ver, mt });
      }
    } catch { }
    for (const { f, stem } of [...latest.values()].sort((a, b) => a.stem.localeCompare(b.stem))) xlsx.push([path.join(dir, f), `${icon} ${stem}`]);
  }
  const hist = history.list(p).filter(h => h.id === id && h.scope !== 'none').slice(0, 8);
  const chip = (href, label, attr = 'data-f') => `<a class="chip" tabindex="0" role="link" ${attr}="${esc(href)}">${esc(label)}</a>`;
  return `<div class="dash">
    <div class="dhead"><div class="did">${esc(id)}</div><div class="dmeta"><div class="dname">${esc(name || '')}</div><div class="dsub">${mpath ? `${t(p, 'st_menu')}: ${esc(mpath)}` : ''}${pageRel ? `${mpath ? ' · ' : ''}${t(p, 'st_page')}: ${esc(pageRel)}` : ''}</div></div></div>
    <div class="kpis">${kpis}</div>
    <div class="dcard"><div class="dct">${ko ? '단계' : 'Stages'} <span class="hint">· ${t(p, 'st_click')}</span>${s.pipeline ? `<span class="hint" style="margin-left:auto">${t(p, 'st_pipeline')}: ${esc(s.pipeline)}</span>` : ''}</div><div class="stepper">${stepper}</div></div>
    <div class="dcols">
      <div class="dcard"><div class="dct">📂 ${t(p, 'st_outputs')}</div><div class="chips">${fs.existsSync(pack) ? chip(pack, ko ? '📜 Fact Pack 요약' : '📜 Fact Pack summary') : ''}${files.map(([f, l]) => chip(path.join(g, f), l)).join('')}${!files.length && !fs.existsSync(pack) ? `<span class="hint">${t(p, 'st_none')}</span>` : ''}</div></div>
      <div class="dcard"><div class="dct">📚 ${t(p, 'st_docs')} <span class="hint">· MD ${docs.length} · Excel ${xlsx.length}</span></div><div class="chips">${docs.map(f => chip(path.join(agent, f), f.replace('.md', ''))).join('')}${xlsx.map(([f, l]) => chip(f, l, 'data-open')).join('')}${!docs.length && !xlsx.length ? `<span class="hint">${t(p, 'st_none')}</span>` : ''}</div></div>
    </div>
    <div class="dcard"><div class="dct">🕒 ${t(p, 'st_recent')}</div>${hist.length ? `<div class="tl">${hist.map(h => `<div class="tli"><span class="tlt">${esc(dfmt.fmtDT(h.start))}</span><a tabindex="0" role="link" data-hist="${esc(h.dir)}">${esc(h.task)}</a><span class="tln ${h.exit === 0 ? 'ok' : (h.end ? 'bad' : '')}">${h.changed ? `${t(p, 'st_changed')} ${h.changed.length}` : t(p, 'st_open')}</span></div>`).join('')}</div>` : `<div class="hint">${t(p, 'st_none')}</div>`}</div>
  </div>`;
}

// 2026-11-19 VMO P2: 포트 점유자 조회·프로세스 트리 종료·보호 프로세스 목록은 server-service.js 로 옮김(서버 소유 = 창이 아닌 확장 호스트)
const serverSvc = require('./server-service');
const { portOwnerInfo, portOwner, killTree, PROTECTED_PROC } = serverSvc;
// 1.9.30(2026-10-29 사용자: VM#2 가 '완료' 로 표시된 뒤에도 백그라운드 검증(run_verify SCP0020 r41)이 돌고 있었고, 중지하자 23/23 직전에 함께 죽어 결과 소실):
//   Claude 가 result 를 보낸 뒤에도 살아 있는 자식 프로세스 트리(run_verify.py·playwright·bash·chrome …) = '후속 작업'. 셸 래퍼(cmd/conhost)와 claude 자체는 제외.
//   조회 실패(권한·시간초과)는 null — 모르면 '완료' 로 바꾸지 않고 '확인 불가' 로 적는다. Windows 는 부모가 죽어도 ParentProcessId 가 남으므로 고아도 같은 걸음으로 찾는다
// 2026-11-19 사용자: 후속 작업 안내 = 요약 한 줄(종류별 개수 · 주요 스크립트) + 클릭하면 펼치는 상세 목록
function procSummary(ds) {
  const cnt = {}; for (const x of ds) { const n = String(x.name || '').replace(/\.exe$/i, ''); cnt[n] = (cnt[n] || 0) + 1; }
  const kinds = Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} ${c}`).join(', ');
  const mains = [...new Set(ds.filter(x => /python|node/i.test(x.name || '')).map(x => { const m = /([\w.-]+\.py)\s+(\S+)?/.exec(x.cmd || '') || /\btest\s+(\S+)/.exec(x.cmd || ''); return m ? (m[2] && /\.py$/.test(m[1]) ? `${m[1]} ${m[2]}` : (/playwright/i.test(x.cmd || '') ? `playwright ${m[0]}` : m[0])) : ''; }).filter(Boolean))].slice(0, 3).join(', ');
  return `${kinds}${mains ? ` · ${mains}` : ''}`;
}
const procDetail = ds => ds.map(x => `· ${x.name}(${x.pid}) ${String(x.cmd || '').slice(0, 160)}`).join('\n');
// 2026-12-09 개선안 20261205150853_VISION(개념 재정립 L4 postReportTail, U66~U68): VMA 보고 뒤 남은 작업 = 이 요청 작업(own) 또는 다른 세션, 다른 작업 감시(watch).
//   watch = 설명, 명령에 감시 도구 이름(cap_watch, watch, monitor, tail -f, 감시) 또는 다른 작업 ID(업무 작업 J…, BATCH JOB B…)가 있음. 나머지 = own.
//   own 이 남으면 중간 보고(마감 안 함, 사건 claude.midResult), 끝난 뒤 최종 보고 1회. watch 만 남으면 감시 원장(.vibe/orch/vma_watch.jsonl)에 넘기고 실행을 끝냄(AI 를 깨우지 않음).
//   harness.json vma.ownerSplit = false 면 종전 bgOnly(보고 뒤 완료 마감, 알림 턴마다 진행 중으로 되돌림)
const BG_WATCH_RE = /cap_watch|\bwatch|monitor|tail\s+-f|감시|모니터/i;
const BG_OTHER_ID_RE = /\b(J\d{8}_\d{6}|B\d{8}_[A-Za-z0-9_]+)\b/;
function bgKind(desc, cmd) { const s = `${desc || ''} ${cmd || ''}`; return BG_WATCH_RE.test(s) || BG_OTHER_ID_RE.test(s) ? 'watch' : 'own'; }
function vmaOwnerSplit(p) { try { const h = require('./vibe-ctx').readHarnessOf(p); return !(h.vma && h.vma.ownerSplit === false); } catch { return true; } }
// 개선안 20261210164852_INC: 조회는 확장 메인 스레드를 막지 않게 비동기(procList). cb 는 자손 배열 또는 null(조회 실패 = 확인 불가)을 받음. o = procList 의 { p, by, runId, screen }
function liveDescendantsAsync(pid, cb, o = {}) {
  if (!pid) return cb([]);
  if (process.env.VM_TEST_NO_DESC === '1') return cb([]);
  if (process.platform !== 'win32') return cb(descPgrep(pid));
  const rec = typeof o.record === 'function' ? o.record : null; const q = Object.assign({ by: 'liveDescendants' }, o); delete q.record; // 개선안 20261213222255_SELF: record = 거르기 전 자손 전체(cmd, conhost 포함, ppid, 시작 ms)를 받음
  procList(descScript(pid), q).then(r => { if (r.ok && rec) { try { rec(descParseAll(r.out)); } catch (e) { require('./orch-errlog').note('workbench', 'liveDescendants.record', e); } } cb(r.ok ? descParse(r.out) : null); }).catch(e => require('./orch-errlog').note('workbench', 'liveDescendants', e));
}
const STOP_LIST_MS = 2000; // 중지, 감시 인계 때 조회를 기다리는 상한
// 개선안 20261214122329_SELF: 실행 중 자손 기록 주기. 중간 프로세스(python, node)가 먼저 끝나면 그 아래 외부 프로그램은 부모 사슬로 찾지 못함 → 실행 중에 자손 PID, 부모 PID, 생성 ms 를 그 실행 기록(lv.pids, procs 의 descRecs)에 더해 stopAll 이 reapStopped 에 넘김.
//   VM_DESC_POLL_MS 로 바꿈(0 = 끔). 시험 실행기(VM_TEST_NO_DESC=1)는 따로 주지 않으면 끔
const DESC_POLL_MS = 15000; const DESC_MAX = 200;
function descPollMs() { const v = process.env.VM_DESC_POLL_MS; if (v != null && v !== '') return Math.max(0, Number(v) || 0); return process.env.VM_TEST_NO_DESC === '1' ? 0 : DESC_POLL_MS; }
function descPoll(wb, p, child, pidRec, recs) {
  const ms = descPollMs(); if (!ms || !child.pid || process.platform !== 'win32') return;
  let busy = false;
  const tm = setInterval(() => {
    if (busy || pidRec.end) return; busy = true;
    procList(descScript(child.pid), { p, by: 'descPoll', runId: runIdOf(wb), screen: wb.titleId || '' }).then(r => {
      busy = false; if (!r.ok || pidRec.end) return;
      for (const d of descParseAll(r.out)) {
        if (!(d.pid > 0) || !(d.ms > 0) || recs.length >= DESC_MAX || recs.some(x => x.pid === d.pid && Math.abs(x.ms - d.ms) <= 1000)) continue;
        const rec = { pid: d.pid, ms: d.ms, end: 0, ppid: d.ppid, name: d.name, desc: true }; recs.push(rec); wb.notePid(rec);
      }
    }).catch(e => { busy = false; require('./orch-errlog').note('workbench', 'descPoll', e); });
  }, ms);
  if (tm.unref) tm.unref(); child.once('exit', () => clearInterval(tm));
}
const descScript = pid => `$all=Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name,CommandLine,CreationDate; $q=@(${pid}); $seen=@{}; $out=@(); while($q.Count){ $p=$q[0]; $q=@($q | Select-Object -Skip 1); foreach($c in ($all | Where-Object { $_.ParentProcessId -eq $p })){ if(-not $seen.ContainsKey($c.ProcessId)){ $seen[$c.ProcessId]=1; $q+=$c.ProcessId; $out+=$c } } }; $out | ForEach-Object { '{0}|{1}|{2}|{3}|{4}' -f $_.ProcessId,$_.Name,$_.ParentProcessId,$(if($_.CreationDate){([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds()}else{0}),((([string]$_.CommandLine) -replace '\\s+',' ') -replace '^(.{0,160}).*','$1') }`;
// 개선안 20261213222255_SELF: 줄 = PID|이름|부모 PID|시작 ms|명령. 예전 줄(PID|이름|명령)도 읽음. descParseAll = 거르기 전 전체(원장 기록용)
const descParseAll = s => String(s || '').split(/\r?\n/).map(l => l.split('|')).filter(a => a.length >= 2 && /^\d+$/.test(a[0].trim()))
  .map(a => { const nw = a.length >= 5 && /^\d+$/.test(a[2].trim()) && /^\d+$/.test(a[3].trim()); return { pid: Number(a[0]), name: a[1].trim(), ppid: nw ? Number(a[2]) : 0, ms: nw ? Number(a[3]) : 0, cmd: a.slice(nw ? 4 : 2).join('|').trim() }; });
const descParse = s => descParseAll(s).filter(x => !/^(cmd|conhost|claude)(\.exe)?$/i.test(x.name));
// 2026-12-03 사용자 지시 '게이트 시간이 너무 길어요': 시험 실행기(test/run_all.js)가 VM_TEST_NO_DESC=1 을 주면 후속 프로세스 조회를 건너뜀.
//   시험의 가짜 Claude 는 자식 프로세스를 띄우지 않음. 11:12 전체 시험 실측 = 이 조회 70회 69.2초, 그중 58.3초가 가장 오래 걸리는 시험 3개(t_chain_runner, t_job_par, t_resume_inner)
/** win32 밖의 자손 조회(pgrep) */
function descPgrep(pid) {
  try {
    const out = []; const walk = (p, depth) => { if (depth > 12) return; const r = cp.spawnSync('pgrep', ['-P', String(p)], { encoding: 'utf8', timeout: 5000 }); for (const c of String(r.stdout || '').split(/\s+/).filter(Boolean)) { const cm = cp.spawnSync('ps', ['-o', 'comm=,args=', '-p', c], { encoding: 'utf8', timeout: 5000 }); const ln = String(cm.stdout || '').trim(); out.push({ pid: Number(c), name: ln.split(/\s+/)[0] || '', cmd: ln.slice(0, 160) }); walk(c, depth + 1); } };
    walk(pid, 0); return out.filter(x => !/^(sh|bash|claude)$/i.test(x.name));
  } catch { return null; }
}
// ── WB 클래스: 패널 하나의 독립 상태 ──
// ── 업무 작업 ↔ Workbench 공유(2026-11-20 사용자 지시 '업무작업의 모든 항목은 WORKBENCH 와 공유') ──
//   업무 작업창이 돌리는 창 없는 실행기(createRunner · jobId 있음)가 내는 출력, 단계 보드, 대화, 실행 중 표시를 같은 화면 ID 의 Workbench 창에도 보낸다.
//   화면마다 최근 실행 1개의 메시지를 메모리에 쌓아 두고, 나중에 그 화면 ID 를 지정한 창에는 처음부터 다시 보낸다(창마다 1번).
//   VS Code 를 다시 로드해 메모리에 없으면 .vibe/jobs/<작업번호>/<화면>.log 의 끝 200KB 를 Console 에 보인다(실행 중이거나 24시간 안에 끝난 작업만).
const jobMirror = new Map();           // 화면 ID → { runner, jobId, msgs[], outN, seen:Set(WB), done }
const MIRROR_TYPES = new Set(['out', 'fb', 'chat', 'todos', 'run', 'claude', 'busy', 'proc', 'html']);
const MIRROR_OUT_MAX = 6000;
const mirrorIdOf = w => (w.titleId != null ? w.titleId : String((w.getState() || {}).id || '').trim().toUpperCase());
// 2026-11-23 사용자 '18:46 재개 대기 건이 Workbench 에 안 보임': titleId 가 빈 문자열인 창(다시 로드 뒤)은 창 상태의 화면 ID 를 씀. AI 대화 재개 기록과 재개 띠가 같은 값을 씀
const screenIdOf = w => String(w.titleId || (w.getState ? (w.getState() || {}).id : '') || '').trim().toUpperCase();
function mirrorSend(w, m) { try { if (w.panel) { w.panel.webview.postMessage(m); noteWv('out', w, m); } } catch { /* 닫힌 창 */ } }
/** 2026-11-25: 이 화면을 실행 중인 VMW 작업 번호(없으면 빈 문자열, job-runner 실행기 목록) */
function jobRunning(scr) { try { return String(require('./job-runner').runningScreen(scr) || ''); } catch { return ''; } }
/** 개선안 20261204190219_SELF: 이 화면이 VMW 작업에서 입장 대기(admit, busy) 중이면 { job, why }, 아니면 null */
function jobWaiting(scr) { try { return require('./job-runner').waitingScreen(scr) || null; } catch { return null; } }
/** 개선안 20261130173535_SELF(사용자 지시 R312): 이 창이 돌리는 체인의 실행 표시 { label, done, total, step, wait }. 프로세스와 AI 응답이 없는 구간(단계 사이, 대기)에도 보인다. 체인이 없으면 null */
function chainBusy(w) { const lv = runIdOf(w) ? w._lv : null; if (!lv || !lv.view) return null; return Object.assign(lv.view(), { wait: lv.wait || '' }); }
/** R312: 체인 대기 시작(why)과 끝('') 표시. 반환 = 직전 대기 사유(끝날 때 되돌림) */
function chainWait(w, why) { if (!runIdOf(w)) return ''; const prev = w._lv.wait || ''; w._lv.wait = String(why || ''); w.updateBusy(); return prev; }
/** R312: VMW 작업이 돌리는 이 화면의 실행 표시. 단계 수 = job-runner s.flow, 대기 사유 = 실행기 대기와 s.summary */
function jobChain(jid, scr) {
  try {
    const j = require('./job-runner').get(jid); const s = j && (j.screens || []).find(x => x.id === scr); if (!s) return null;
    const f = (s.flow && s.flow.steps) || []; const cur = f.find(x => x.st === 'run' || x.st === 'repair'); const b = jobMirror.get(scr); const rc = b && b.runner && b.runner.jobId === jid ? chainBusy(b.runner) : null;
    return { label: j.itemLabel || '', done: f.filter(x => /^(ok|warn|hold|skip)$/.test(x.st)).length, total: f.length, step: cur ? cur.name : '', wait: [rc && rc.wait, s.summary].filter(Boolean).join(', ') };
  } catch (ex) { require('./orch-errlog').note('workbench', 'jobChain', ex); return null; }
}
/** 2026-11-25: VMW 작업 시작·끝, 실행기 busy 변화 → 같은 화면 ID 창의 중지 단추·실행 표시를 다시 계산 */
function jobRunChanged(scr) { for (const w of panels) { try { if (mirrorIdOf(w) === String(scr || '').toUpperCase()) w.updateBusy(); } catch (ex) { require('./orch-errlog').note('workbench', 'jobRunChanged', ex); } } }
function mirrorPost(runner, m) {
  if (!m || !MIRROR_TYPES.has(m.type)) return;
  const scr = runner.titleId; if (!scr) return;
  if (m.type === 'busy') { jobRunChanged(scr); return; }  // 2026-11-25: 실행기 busy 를 그대로 보내면 창 자신의 busy 와 서로 덮음 → 창마다 합쳐 다시 계산
  let b = jobMirror.get(scr);
  if (!b || b.runner !== runner) {
    b = { runner, jobId: runner.jobId, msgs: [], outN: 0, seen: new Set(), done: false }; jobMirror.set(scr, b);
    b.msgs.push({ type: 'out', stream: 'task', cls: 'warn', text: `\n===== VMW ${runner.jobId} · ${scr} · ${history.fmtLocal(history.nowLocal())} (VMW 에서 실행) =====\n` });
    for (const w of panels) if (mirrorIdOf(w) === scr) { b.seen.add(w); mirrorSend(w, b.msgs[0]); }
  }
  b.msgs.push(/^(fb|chat|run|claude)$/.test(m.type) ? Object.assign({}, m, { ms: Date.now() }) : m); // 보낸 시각(ms). 나중에 연 창의 경과 시간 = 원래 시작 시각부터. claude = 창의 endRun 이 쓰는 끝 시각
  if (m.type === 'out' && ++b.outN > MIRROR_OUT_MAX + 1000) { let drop = b.outN - MIRROR_OUT_MAX; b.msgs = b.msgs.filter((x, i) => !(i > 0 && x.type === 'out' && drop-- > 0)); b.outN = MIRROR_OUT_MAX; }
  for (const w of panels) { if (mirrorIdOf(w) !== scr) continue; if (!b.seen.has(w)) { mirrorAttach(w); continue; } mirrorSend(w, m); }
  if ((m.type === 'fb' && m.state === 'end') || (m.type === 'claude' && m.state === 'end')) mirrorHistory(runner.api.paths());
}
/** 이 창의 화면 ID 로 도는(돌았던) 업무 작업 내용을 이 창에 보낸다. 같은 실행은 창마다 1번 */
function mirrorAttach(w) {
  try {
    if (!w || !w.panel || w.headless || w.orch) return false;
    const scr = mirrorIdOf(w); if (!scr) return false;
    const b = jobMirror.get(scr);
    if (b) { if (b.seen.has(w)) return false; b.seen.add(w); for (const m of b.msgs) mirrorSend(w, m); try { w.updateBusy(); } catch { /* 닫힌 창 */ } return true; }
    w._mirrorFile = w._mirrorFile || new Set(); if (w._mirrorFile.has(scr)) return false; w._mirrorFile.add(scr);
    const last = mirrorLastJobLog(w.api.paths(), scr); if (!last) return false;
    mirrorSend(w, { type: 'out', stream: 'task', cls: 'warn', text: `\n===== VMW ${last.jobId} · ${scr} · ${last.status} (기록 파일 ${last.rel}${last.cut ? ' · 끝 200KB' : ''}) =====\n` });
    mirrorSend(w, { type: 'out', stream: 'task', cls: '', text: last.text });
    return true;
  } catch (ex) { require('./orch-errlog').note('workbench', 'mirrorAttach', ex); return false; }
}
/** 화면이 들어 있는 가장 최근 업무 작업의 기록 파일. 실행 중이거나 끝난 지 24시간 안일 때만. 없으면 null */
function mirrorLastJobLog(p, scr) {
  const dir = path.join(p.vibeDir, 'jobs'); let names = []; try { names = fs.readdirSync(dir).filter(n => /^J\d{8}_\d{6}/.test(n)).sort().reverse(); } catch { return null; }
  for (const n of names.slice(0, 40)) {
    const f = path.join(dir, n, `${scr}.log`); let st; try { st = fs.statSync(f); } catch { continue; }
    let job = null; try { job = JSON.parse(fs.readFileSync(path.join(dir, n, 'job.json'), 'utf8').replace(/^\uFEFF/, '')); } catch { job = null; }
    const s = job && (job.screens || []).find(x => x.id === scr); const status = s ? s.status : '';
    if (status !== 'run' && Date.now() - st.mtimeMs > 24 * 3600000) return null;
    const len = Math.min(st.size, 200 * 1024); const buf = Buffer.alloc(len); const fd = fs.openSync(f, 'r'); try { fs.readSync(fd, buf, 0, len, st.size - len); } finally { fs.closeSync(fd); }
    let text = buf.toString('utf8'); if (len < st.size) text = text.slice(text.indexOf('\n') + 1);
    return { jobId: n, status: status || '상태 기록 없음', rel: path.relative(p.root, f).replace(/\\/g, '/'), cut: len < st.size, text };
  }
  return null;
}
// 업무 작업이 남긴 이력(.vibe/history)을 열려 있는 Workbench 창의 Revision History, Task History 에 바로 반영(3초에 1번)
let mirrorHistAt = 0, mirrorHistTimer = null;
function mirrorHistory(p) {
  const run = () => { mirrorHistTimer = null; mirrorHistAt = Date.now(); try { if (!panels.size) return; const rev = history.innerHtml(p, 'date', '', 'all', 'rev'); const task = history.innerHtml(p, 'date', '', 'all', 'task'); let rv = null, tv = null; for (const w of panels) { if (w.free && !rv) { rv = history.innerHtml(p, 'date', '', 'all', 'rev', 'vma'); tv = history.innerHtml(p, 'date', '', 'all', 'task', 'vma'); } mirrorSend(w, { type: 'history', view: 'rev', html: w.free ? rv : rev }); mirrorSend(w, { type: 'history', view: 'task', html: w.free ? tv : task }); } } catch (ex) { require('./orch-errlog').note('workbench', 'mirrorHistory', ex); } };
  if (mirrorHistTimer) return; const wait = Math.max(0, 3000 - (Date.now() - mirrorHistAt)); mirrorHistTimer = setTimeout(run, wait); if (mirrorHistTimer.unref) mirrorHistTimer.unref();
}
/** 이 창의 화면 ID 로 업무 작업이 실행 중이면 그 화면만 중지한다(Workbench 중지 버튼). 반환 = 중지 요청 여부 */
function mirrorStop(w) {
  try { const scr = mirrorIdOf(w); if (!scr) return false; const r = require('./job-runner').stopScreen(scr, '사용자', 'VMU 창에서 중지'); return !!(r && r.job); } catch (ex) { require('./orch-errlog').note('workbench', 'mirrorStop', ex); return false; }
}

// 2026-11-24 사용자: 클라우드 이관 패키지를 제공할 때 VS Code 탐색기에서 그 위치로 이동.
//   2026-11-24 20:2x 사용자: README.md 를 열 필요 없음, 이관 목록만 링크로. → 편집기로 README 를 열지 않고 탐색기만 패키지 폴더로 옮긴다.
//   이관 파일 링크는 cloud_pkg.py 가 '@@LINK 📄 이관 n. 경로' 줄로 찍는다(Flow 보드 링크).
//   실행이 '@@LINK …|<_artifacts/_deploy_packages/<패키지>/…>' 를 찍고 종료코드 0 으로 끝나면 대상. 알림 단추 '탐색기에서 보기'(VS Code 탐색기) · '폴더 열기'(Windows 탐색기).
function cloudReadmeOf(p, links) {
  const root = path.join(p.root, '_artifacts', '_deploy_packages'); const pk = (root + path.sep).toLowerCase();
  const l = (links || []).find(x => x && String(x.file || '').toLowerCase().startsWith(pk) && fs.existsSync(x.file)); if (!l) return null;
  const rel = path.relative(root, l.file).split(path.sep); const dir = path.join(root, rel[0]); // 패키지 폴더 = _deploy_packages 바로 아래 폴더
  return fs.existsSync(dir) ? { label: l.label, file: dir } : null;
}
// 2026-12-04 이관 파일 링크 카드(마크다운, Console 에서 눌러 열림)
function cloudLinkCard(p, links) {
  const rel = f => encodeURI(path.relative(p.root, f).split(path.sep).join('/')).replace(/\(/g, '%28').replace(/\)/g, '%29');
  const rd = cloudReadmeOf(p, links);
  return `📦 클라우드 이관 파일 완성${rd ? ` (${path.relative(p.root, rd.file).split(path.sep).join('/')})` : ''}\n` + links.map(x => `- [${String(x.label).replace(/[[\]]/g, '')}](${rel(x.file)})`).join('\n');
}
async function revealCloudReadme(p, links, quiet) {
  const rd = cloudReadmeOf(p, links); if (!rd) return false;
  const uri = vscode.Uri.file(rd.file);
  try { await vscode.commands.executeCommand('revealInExplorer', uri); } catch { /* 탐색기 없음 */ }
  if (!quiet) Promise.resolve(vscode.window.showInformationMessage(`VibeManager 클라우드 이관 패키지: ${path.relative(p.root, rd.file).split(path.sep).join('/')}`, '탐색기에서 보기', '폴더 열기')).then(a => {
    if (a === '탐색기에서 보기') vscode.commands.executeCommand('revealInExplorer', uri);
    else if (a === '폴더 열기') vscode.commands.executeCommand('revealFileInOS', uri);
  }, () => { });
  return true;
}
// 개선안 20261120042556_INC: 실행이 중지로 끝났는지 판정. 반환 = '' 또는 '중지됨(…)'
//   flagged = 중지 단추(stopAll)가 표시한 실행. 표시가 없으면 종료코드 1 이면서 마지막 출력이 진행 줄(표식 줄 아님)일 때만 외부 종료(taskkill)로 본다
const PROG_RE = /^\s*(\[\s*\d+\s*\/\s*\d+\s*\]|\(\s*\d+\s*\/\s*\d+\s*\)|[▶⏳⌛]|진행|실행 중|대기 중)|(\.\.\.|…)\s*$|\b\d{1,3}(\.\d+)?\s*%\s*$/;
function stopMarkOf(code, flagged, lastLine, lastIsFail) {
  if (code === 0) return '';
  if (flagged) return '중지됨(사용자 지시)';
  if (code === 1 && !lastIsFail && PROG_RE.test(String(lastLine || ''))) return '중지됨(외부 종료, 마지막 출력 = 진행 줄)';
  return '';
}

class WB {
  constructor(api) {
    this.api = api;
    this.inst = ++instSeq;
    this.panel = null;
    this.claudeProc = null;
    this.claudeSession = null;
    this.procs = new Map();  // id → {child, label}
    this.attached = [];       // {path, name, isImage}
  }
  stateKey() { if (this.free) return skey(this.api, 'vibe.wbfree.state'); return skey(this.api, this.inst === 1 ? 'vibe.wb.state' : `vibe.wb.state.${this.inst}`); } // 2026-12-03 공통 작업 창 = 모델, 권한 모드만 저장(화면 ID 없음)
  /** 2026-12-08 사용자 지시 '플랜 종료 시 Opus 로 자동 전환': Plan 모드 실행에서 ExitPlanMode 가 나오면 창 모드를 설정 기본 모드로 되돌린다. 다음 전송부터 model-list.pick 이 Opus 를 고른다 */
  planEnd(p) {
    const back = p.permissionMode && p.permissionMode !== 'plan' ? p.permissionMode : 'acceptEdits';
    try { this.setState(Object.assign({}, this.getState(), { permissionMode: back })); } catch { }
    const ml = require('./model-list'); const nm = ml.pick(p, back, this.getState().model);
    this.post({ type: 'setMode', mode: back });
    this.post({ type: 'chat', role: 'meta', text: `플랜 종료. 모드 Plan → ${back}, 다음 전송 모델 ${ml.planModel(p) || '그대로'} → ${nm}` });
    try { evt(p, 'plan.end', { wb: this.inst, mode: back, model: nm }); } catch { }
  }
  getState() {
    // 1.6: ctx/harness 체크박스는 UI 에서 제거되었지만 workspaceState 하위호환을 위해 그대로 둔다(없어도 로직 영향 없음).
    //   신규 필드: permissionMode (default = 설정 defaultPermissionMode), model ('' = 전역 설정 사용).
    //   1.7.1: 기본 모드 = VS Code 설정 vibeManager.defaultPermissionMode (기본 bypassPermissions = 자동승인).
    //   예전 버전이 저장해 둔 permissionMode('acceptEdits')는 permVer<2 이면 버리고 설정값을 따른다.
    if (this.headless) return Object.assign({ id: '', ctx: true, harness: false, permissionMode: this.api.paths().permissionMode, model: '', permVer: 2 }, this._hstate || {});
    const saved = Object.assign({}, this.api.ctx.workspaceState.get(this.stateKey()) || {});
    // 1.9.28+: 창별 ID 독립 — 이 창이 저장한 ID 가 있으면 그것, 없으면 1번 창만 마지막 ID 를 복원하고 추가 창(VM#2…)은 빈 ID 로 시작(다른 창의 ID 를 자기 ID 로 오인하던 결함 2026-10-28)
    const def = { id: ('id' in saved) ? String(saved.id || '') : (this.inst === 1 ? this.api.ctx.workspaceState.get(skey(this.api, 'vibeManager.lastId'), '') : ''), ctx: true, harness: false, permissionMode: this.api.paths().permissionMode, model: '', permVer: 2 };
    if (saved.permVer !== 2) delete saved.permissionMode;
    return Object.assign(def, saved, { permVer: 2 }, this.free ? Object.assign({}, this._fstate || {}, { id: '' }) : {}); // 개선안 20261214071620_SELF: VMA 창은 그 창의 모델, 권한 모드(_fstate)를 먼저 읽음. 공용 저장값은 새 창의 첫 값
  }
  setState(s) {
    if (this.free) { s = Object.assign({}, s, { id: '' }); const f = {}; if (s.model !== undefined) f.model = s.model; if (s.permissionMode !== undefined) f.permissionMode = s.permissionMode; this._fstate = Object.assign({}, this._fstate || {}, f); } // 2026-12-03 공통 작업 창은 화면 ID 를 저장하지 않음. 창별 모델, 권한 모드는 _fstate
    if (this.headless) { this._hstate = Object.assign({}, s); this.titleId = String((s || {}).id || '').trim().toUpperCase(); return; } // P7: 창 없는 실행기는 상태를 메모리에만 둔다
    this.api.ctx.workspaceState.update(this.stateKey(), s); this.titleId = String((s || {}).id || '').trim().toUpperCase(); if (this.vmaKey) vmaSaveMeta(this, { id: this.free ? '' : String((s || {}).id || '') }); retitle(); mirrorAttach(this); // 화면 ID 를 지정하면 그 화면의 업무 작업 내용을 Console 에 보인다
  }
  // 2026-11-19 VMO P7: 출력 대상 = 창(webview) 또는 sink(창 없는 실행기 — 업무 작업창·파일). 둘 다 있으면 둘 다 받는다
  post(m) { if (m && m.type === 'session' && typeof this.ctxPost === 'function') setTimeout(() => this.ctxPost(), 200); /* 2026-12-08 세션 바뀜 = 토큰 원그래프 갱신 */ if (m && m.type === 'fb' && (m.state === 'sub' || m.state === 'step' || m.state === 'end')) this._subMark(m); if (this.panel) try { this.panel.webview.postMessage(m); noteWv('out', this, m); } catch { } if (this.sink) try { this.sink(m); } catch { } if (this.headless && this.jobId) try { mirrorPost(this, m); } catch { }
    if (this.vmaKey && m) { if (REC_TYPES.has(m.type) && !(m.type === 'out' && (m.stream === 'be' || m.stream === 'fe'))) require('./vma-restore').rec(this.api.paths(), this.vmaKey, m); else if (m.type === 'session' || m.type === 'freeTitle') vmaSaveMeta(this, m.type === 'session' ? { session: m.id || '' } : null); } // 2026-12-03 VMA 다시 로드 복원 기록
    if (this._rec && this._rec.size && m && REC_TYPES.has(m.type) && !(m.type === 'out' && (m.stream === 'be' || m.stream === 'fe'))) for (const d of [...this._rec]) if (!history.recAdd(d, m)) this._rec.delete(d); } // 2026-11-24 Console 녹화(History 다시 보기)
  /** 2026-11-26 R234(개선안 20261126083525_SELF_2): 하위 단계(수선 회차, 시험 기준 보정, 전체 재검증, 다시 실행, 스크립트의 '[작업 k/K]' 줄) 시작과 소요를 사건 step.sub 로 남긴다.
   *  새 하위 단계가 오거나 단계가 끝나면 직전 하위 단계를 step.sub.end(ms_run)로 닫는다. 체인 밖 실행(_lv 없음)은 남기지 않는다 */
  _subMark(m) {
    try {
      const lv = this._lv; if (!lv || !lv.prog || liveChains.get(lv.prog.runId) !== lv || !m) return;
      const close = () => { const o = this._subOpen; if (!o) return; this._subOpen = null; evt(lv.p, 'step.sub.end', Object.assign({ no: o.no, name: o.name, src: o.src, ms_run: Date.now() - o.ms }, lv.evCh)); };
      if (m.type === 'fb' && m.state === 'sub') { close(); this._subOpen = { no: m.no, name: String(m.name || '').slice(0, 160), ms: Date.now(), src: 'chain' }; evt(lv.p, 'step.sub', Object.assign({ no: m.no, name: this._subOpen.name, src: 'chain' }, lv.evCh)); }
      else if (m.type === 'sub-task') { close(); this._subOpen = { no: m.no, name: m.name, ms: Date.now(), src: 'script' }; evt(lv.p, 'step.sub', Object.assign({ no: m.no, name: m.name, src: 'script' }, lv.evCh)); }
      else if ((m.type === 'fb' && m.state === 'step' && !/^(RUN|REPAIR)$/.test(String(m.status || ''))) || (m.type === 'fb' && m.state === 'end')) close();
    } catch (e) { require('./orch-errlog').note('workbench', '_subMark', e); }
  }
  recBegin(dir) { if (!dir) return; (this._rec = this._rec || new Set()).add(dir); history.recStart(dir); }
  out(stream, text, cls, nm) { this.post(Object.assign({ type: 'out', stream, text: String(text), cls: cls || '' }, nm ? { nm: 1 } : {})); } // nm = 같은 내용을 Console 안내 줄로 따로 보냄(VMA Console 에 Task Log 줄을 다시 보이지 않음)
  updateBusy() {
    // 1.9.32: 기동 완료(ready)된 상주 서버(BE/FE)는 '실행 중 작업'이 아니므로 스피너 대상에서 제외
    const busy = [...this.procs.values()].filter(x => !x.ready);
    const labels = busy.map(x => x.label);
    // 2026-11-25 사용자 'VMW 에서 CHECKLIST 실행 후 WORKBENCH 로 연결한 경우 중지 버튼이 보이지 않음': 이 창 화면 ID 로 VMW 작업이 돌고 있으면 job=true
    //   → 중지 단추를 보이고(웹뷰 pbox.busy) 누르면 mirrorStop 이 그 VMW 화면을 멈춘다. 창 자신의 실행이 없어도 같다
    let job = false; const jl = []; let chain = chainBusy(this); // R312: AI 호출과 프로세스가 없는 구간에도 진행 중 체인을 보인다
    if (!this.headless && !this.orch) { const scr = mirrorIdOf(this); const jid = scr ? jobRunning(scr) : ''; if (jid) { job = true; chain = chain || jobChain(jid, scr); const b = jobMirror.get(scr); const rb = b && b.runner && b.runner.procs ? [...b.runner.procs.values()].filter(x => !x.ready).map(x => x.label) : []; jl.push(`VMW ${jid} 작업 실행 중`, ...rb); } else if (scr) { const wt = jobWaiting(scr); if (wt) { chain = chain || jobChain(wt.job, scr); jl.push(`VMW ${wt.job} 작업 입장 대기: ${wt.why}`); } } }
    this.post({ type: 'busy', procs: busy.length, claude: !!this.claudeProc && !this.claudeBgOnly, bg: !!this.claudeProc && !!this.claudeBgOnly, labels: labels.concat(jl), job, chain });
  }

  // 2026-11-18: 답변·도구 출력에 '@@HTML 라벨|경로' 줄이 있으면 그 HTML 을 Console 탭 안에 그대로 그린다(건수 현황판 tools/Docs/screen_status.py 등)
  //   프로젝트 폴더 안 .html 만, 3MB 이하만. 같은 파일은 한 턴에 한 번만 그린다
  /** 2026-12-03 Claude Code 방식: system 하위 유형 → 웹뷰 role 'cc'. init 은 위에서 처리. 생각 토큰은 1초에 1번만 */
  ccSys(j) {
    const st = j.subtype;
    if (st === 'compact_boundary') { const m = j.compact_metadata || {}; this.post({ type: 'chat', role: 'cc', k: 'compact', trigger: String(m.trigger || ''), pre: Number(m.pre_tokens) || 0, post: Number(m.post_tokens) || 0, ms: Number(m.duration_ms) || 0 }); }
    else if (st === 'status') this.post({ type: 'chat', role: 'cc', k: 'status', status: j.status == null ? '' : String(j.status) });
    else if (st === 'thinking_tokens') { const now = Date.now(); if (!this._ttokMs || now - this._ttokMs >= 1000) { this._ttokMs = now; this.post({ type: 'chat', role: 'cc', k: 'ttok', n: Number(j.estimated_tokens) || 0 }); } }
    else if (st === 'task_started' || st === 'task_notification' || st === 'task_updated') this.post({ type: 'chat', role: 'cc', k: 'task', ev: st, id: String(j.tool_use_id || ''), task: String(j.task_id || ''), desc: String(j.description || j.summary || '').slice(0, 300), bg: j.is_backgrounded === true, status: String(j.status || ''), ms: Number(j.duration_ms) || 0 });
    else if (/^hook/.test(st)) this.post({ type: 'chat', role: 'cc', k: 'hook', ev: st, name: String(j.hook_name || j.hook_event || j.name || ''), code: j.exit_code == null ? null : Number(j.exit_code), out: String(j.stdout || j.output || '').slice(0, 1500), err: String(j.stderr || '').slice(0, 1500) });
  }
  postHtmlMarks(p, txt) {
    const re = /^\s*@@HTML\s+([^|\r\n]+)\|([^\r\n]+?)\s*$/gm; let m;
    this._htmlSeen = this._htmlSeen || new Set();
    while ((m = re.exec(String(txt || '')))) {
      const f = path.resolve(p.root, m[2].trim()); const label = m[1].trim();
      if (this._htmlSeen.has(f)) continue; this._htmlSeen.add(f);
      try {
        if (!/\.html?$/i.test(f) || path.relative(p.root, f).startsWith('..')) throw new Error('프로젝트 폴더 안 .html 파일만 표시함');
        const st = fs.statSync(f); if (st.size > 3 * 1024 * 1024) throw new Error(`파일 크기 ${st.size} 바이트, 3MB 초과`);
        this.post({ type: 'html', label, file: f, time: dfmt.fmtDT(history.nowLocal()), html: fs.readFileSync(f, 'utf8') });
      } catch (e) { this.post({ type: 'chat', role: 'meta', text: `HTML 표시 안 함: ${f} (${e.message})` }); }
    }
  }
  // 2026-11-18(사용자: 건수 현황을 DASHBOARD 형태로 Console 창에 · 15:35 답변이 글로만 나옴): Claude 가 screen_status.py 를 돌리지 않아 '@@HTML' 줄이 없던 것이 원인.
  //   질문(화면 문맥 뒤 본문)에 건수·현황·대시보드가 있고 이 턴에 그린 HTML 이 없으면 VM 이 tools/Docs/screen_status.py <화면ID> 를 직접 실행해 그린다
  autoStatusHtml(p, id, prompt) {
    try {
      const ask = require('./status-ask').statusAsk(prompt); if (!ask) return; // 2026-11-18 사용자: 숫자로 답하는 간단한 질문도 현황판. 2026-11-30 사용자: 붙여 넣은 점검 결과의 '건수' 글자로 현황판이 뜸 → 문장 단위 판별(status-ask.js)
      const sid = ask.sid || id; if (!sid) return;
      if (this._htmlSeen && this._htmlSeen.size) return;
      const py = path.join(p.root, 'tools', 'Docs', 'screen_status.py'); if (!fs.existsSync(py)) return;
      cp.execFile(p.python || 'python', [py, sid], { cwd: p.root, windowsHide: true, timeout: 120000, maxBuffer: 8 * 1024 * 1024, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }, (err, out, errOut) => {
        if (err) { this.post({ type: 'chat', role: 'meta', text: `HTML 현황판 생성 실패: screen_status.py ${sid} (${String(errOut || err.message).trim().split(/\r?\n/).pop()})` }); return; }
        if (String(out).includes('@@HTML')) this.postHtmlMarks(p, String(out));
      });
    } catch (e) { this.post({ type: 'chat', role: 'meta', text: `HTML 현황판 생성 실패: ${e.message}` }); }
  }
  spawnStream(p, cmd, args, opts, stream, label) {
    const id = ++seq; const logDir = path.join(p.vibeDir, 'logs'); fs.mkdirSync(logDir, { recursive: true });
    // 2026-11-20 개선안 20261120042237_INC: 시각 뒤에 화면 ID(없으면 창 번호 wb<n>)와 실행 번호를 넣는다. 같은 초에 띄운 4화면 CheckList 가 로그 1개에 섞였음(events.jsonl 364~367줄)
    //   2026-11-20 개선안 20261120064043_SELF: opts.screen 이 있으면 화면 ID 로 먼저 쓴다
    const logOwner = String((opts && opts.screen) || this.titleId || '').replace(/[^\w.-]/g, '_') || `wb${this.inst}`;
    const logF = path.join(logDir, `${history.nowLocal().slice(0, 19).replace(/[:.]/g, '-')}_${logOwner}_${id}_${(label || 'run').replace(/[^\w.-]/g, '_')}.log`); // 1.8.2: 로컬 시간
    for (const hd of [opts && opts.hist, this._chainHist]) if (hd) history.addLog(hd, logF); // 2026-11-24 사용자: Task History 에서 그 실행의 Console 을 보이게
    this.out(stream, `▶ ${label || cmd} \n  $ ${cmd} ${args.join(' ')}\n`, 'cmd');
    const child = cp.spawn(cmd, args, Object.assign({ cwd: p.root, shell: process.platform === 'win32', env: Object.assign({}, process.env, opts && opts.env || {}), vmRun: { win: this.free ? 'vma' : this.orch ? 'vmo' : 'vmu', job: this.jobId || '', runId: runIdOf(this) } }, opts && opts.spawn || {})); // 개선안 20261214122329_SELF: vmRun = 원장 procs.jsonl 의 창, 작업 ID, runId
    const evT0 = Date.now(); const pidRec = { pid: child.pid || 0, ms: evT0, end: 0 }; const descRecs = []; this.procs.set(id, { child, label, pidRec, descRecs }); this.notePid(pidRec); descPoll(this, p, child, pidRec, descRecs); child.once('exit', () => { pidRec.end = Date.now(); }); const evBase = { wb: this.inst, win: this.free ? 'vma' : '', title: this.free ? freeLabel(this) : '', screen: this.titleId || '', runId: runIdOf(this), label: label || cmd, stream, procId: id, childPid: child.pid || null, log: path.relative(p.root, logF) };
    evt(p, 'proc.start', Object.assign({ cmd: `${cmd} ${args.join(' ')}`.slice(0, 400) }, evBase));
    { const lv = this._lv; if (lv && lv.prog && child.pid && liveChains.get(lv.prog.runId) === lv) { lv.prog.pids = (lv.prog.pids || []).concat({ pid: child.pid, ms: evT0 }).slice(-6); lv.prog.updatedMs = Date.now(); progWrite(lv.p, lv.prog); } } // 2026-11-20 재개 때 끊긴 실행의 남은 프로세스 정리용(reapOrphans)
    this.post({ type: 'proc', id, label, state: 'start' }); this.updateBusy();
    const ws = fs.createWriteStream(logF); let buf = '';
    // 2026-11-11: 작업이 '@@LINK 라벨|경로' 줄을 찍으면 종료 후 Flow 보드에 클릭 링크로 붙인다(클라우드 이관 패키지 폴더·README 등)
    this._links = []; const noteLink = ln => { const mm = /^@@LINK\s+([^|]+)\|(.+)$/.exec(String(ln).trim()); if (mm) this._links.push({ label: mm[1].trim(), file: path.resolve(p.root, mm[2].trim()) }); };
    const onLine = opts && typeof opts.onLine === 'function' ? opts.onLine : null; // 1.7.9: 줄 단위 콜백(서버 기동 완료 감지 등)
    // 1.9.40: 실패 원인 수집 — 로그에 찍힌 [FAIL]/[ERROR]/Traceback/ORA- 줄과 마지막 출력 줄을 모아 두었다가 종료코드≠0 이면 작업창·채팅·VS Code 알림에 그대로 보여준다
    //   (2026-11-04 사용자: "작업창에 어떤 오류인지가 보이지 않습니다" — CheckList exit 6 의 실제 원인 '[FAIL] files.csv current 변형 없음' 이 Task Log 65줄 안에 묻혀 있었다)
    //   표식 = 하네스 스크립트가 쓰는 [FAIL]/[ERROR]/✖ · Python Traceback/…Error: · Oracle ORA-/PLS- · node ENOENT/EADDRINUSE/npm ERR!/TS 오류 · '실패 0' 같은 집계 줄은 제외
    const FAIL_RE = /\[(FAIL|ERROR)\]|^[✖✘]|^(FAIL|ERROR)\b|Traceback \(most recent|^\s*[A-Za-z_.]*(Error|Exception)\b\s*[:(]|ORA-\d{5}|PLS-\d{5}|npm ERR!|error TS\d{4}|\bENOENT\b|\bEADDRINUSE\b|\bECONNREFUSED\b|^✖/;
    const failLines = []; const lastLines = [];
    const noteLine = ln => { const s = String(ln).replace(/\u001b\[[0-9;]*m/g, '').trim(); if (!s) return; lastLines.push(s); if (lastLines.length > 3) lastLines.shift(); if (FAIL_RE.test(s) && !failLines.includes(s)) { failLines.push(s); if (failLines.length > 8) failLines.shift(); } };
    const onData = d => { const t = d.toString('utf8'); ws.write(t); buf += t; const lines = buf.split(/\r?\n/); buf = lines.pop(); for (const ln of lines) { this.out(stream, ln + '\n'); noteLine(ln); noteLink(ln); if (onLine) try { onLine(ln); } catch { } if (this._progHook) try { this._progHook(ln); } catch { } { const mk = /^\s*\[작업 (\d+)\/(\d+)\]\s*(.*)$/.exec(ln); if (mk && this._lv && this._lv.prog) this._subMark({ type: 'sub-task', no: (this._lv.prog.cur || 0) + 1, name: `[작업 ${mk[1]}/${mk[2]}] ${mk[3]}`.slice(0, 160) }); } } }; // R234: 스크립트 하위 단계 줄
    child.stdout.on('data', onData); child.stderr.on('data', onData);
    child.on('error', e => noteLine(`spawn 실패: ${e.message}`)); // 실행 파일 없음(ENOENT) 등 — close 전에 원인을 남긴다
    if (opts && opts.input != null) { child.stdin.write(opts.input); child.stdin.end(); }
    return new Promise(res => child.on('close', code => {
      if (buf) { this.out(stream, buf + '\n'); noteLine(buf); noteLink(buf); }
      const rec = this.procs.get(id); ws.end(); this.procs.delete(id);
      // 개선안 20261120042556_INC: 중지 단추(stopAll)로 끝났거나, 종료코드 1 이면서 마지막 출력이 진행 줄(외부 taskkill)이면 '중지됨'. 로그의 [FAIL] 줄(판정 결과 줄)을 원인으로 쓰지 않고 R1 사건 대상에서 뺀다
      const lastLn = lastLines[lastLines.length - 1] || '';
      const stopMark = stopMarkOf(code, !!(rec && rec.stopped), lastLn, FAIL_RE.test(lastLn));
      this.post({ type: 'proc', id, label, state: 'end', code }); this.updateBusy();
      this.out(stream, `■ 종료 exit ${code}${stopMark ? `, ${stopMark}` : ''}, 로그 ${path.relative(p.root, logF)}\n`, code === 0 ? 'ok' : (stopMark ? 'warn' : 'bad'));
      // orch-watch userStopped 가 뒤따르는 proc.end, step.end 를 실패 사건으로 올리지 않는다. 개선안 20261122000646_SELF: endRun 으로 멈춘 프로세스(stopLogged)는 endRun 이 남긴 1줄로 끝. 기본값 '중지 단추' 없앰(by 없으면 errlog)
      if (stopMark && !(rec && rec.stopped && rec.stopLogged)) {
        const sBy = rec && rec.stopped ? (this.stopBy || '') : '외부 종료 감지';
        if (!sBy) try { require('./orch-errlog').note('workbench', 'stopNoBy', `endRun 밖 중지 · 창 ${this.inst} · ${label || cmd}`); } catch { /* 기록 실패 */ }
        evt(p, 'user.stop', { wb: evBase.wb, screen: evBase.screen, job: this.jobId || '', runId: runIdOf(this), by: sBy || '미지정', why: stopMark, procId: id });
      }
      { const evWhy = stopMark || (code !== 0 ? (failLines.length ? failLines.slice(-5) : lastLines).join('\n').slice(0, 1200) : '');
        evt(p, 'proc.end', Object.assign({ exit: code, ms_run: Date.now() - evT0, server: !!(opts && opts.failReport === false), stopped: !!stopMark, why: evWhy, whySrc: stopMark ? 'stop' : (code !== 0 ? (failLines.length ? 'mark' : 'tail') : ''), sig: code !== 0 && !stopMark && orchEv ? orchEv.signature(label || cmd, evWhy) : '' }, evBase)); }
      if (stopMark && !(opts && opts.failReport === false)) {
        const rel = path.relative(p.root, logF);
        this._lastFail = { id, label, code, why: stopMark, log: rel, src: 'stop', stopped: true, at: Date.now() };
        this.post({ type: 'chat', role: 'meta', text: `⏹ ${label || cmd} ${stopMark} (exit ${code})\n로그: ${rel}` });
      }
      else if (code !== 0 && !(opts && opts.failReport === false)) {
        const picked = failLines.length ? failLines.slice(-5) : lastLines; // 표식 줄이 없으면 마지막 출력 3줄을 원인 후보로
        const why = picked.map(s => s.length > 240 ? s.slice(0, 240) + '…' : s).join('\n');
        const rel = path.relative(p.root, logF);
        this._lastFail = { id, label, code, why, log: rel, src: failLines.length ? 'mark' : 'tail', at: Date.now() };
        this.out(stream, `✖ 실패 원인(${failLines.length ? '로그의 [FAIL]/[ERROR] 줄' : '표식 줄 없음, 마지막 출력'}):\n${why.split('\n').map(s => '   ' + s).join('\n')}\n`, 'bad');
        this.post({ type: 'chat', role: 'meta', text: `✖ ${label || cmd} 실패 (exit ${code})\n${why}\n로그: ${rel}` });
        if (!this.quiet) try { Promise.resolve(vscode.window.showWarningMessage(`VibeManager ✖ ${label || cmd} 실패 (exit ${code}) — ${picked[0] || ''}`.slice(0, 300), 'Log 보기')).then(a => { if (a) this.post({ type: 'showTab', tab: 'log' }); }, () => { }); } catch { }
      }
      if (code === 0 && !stopMark && this._links && this._links.length) { const lk = this._links.slice(); revealCloudReadme(p, lk, this.quiet).then(ok => { if (ok) this.out(stream, `클라우드 이관 패키지 탐색기 이동: ${path.relative(p.root, cloudReadmeOf(p, lk).file)}\n`, 'ok'); }, () => { }); } // 2026-11-24 사용자: 클라우드 이관 패키지 위치로 탐색기 이동
      res(code);
    }));
  }
  // 1.9.40: 직전 spawnStream 실패 원인(종료코드가 같을 때만) — execShell·체인 단계 요약이 '원인: …' 으로 덧붙인다
  takeFail(code) { const f = this._lastFail; if (!f || code === 0 || code == null || f.code !== code) return null; this._lastFail = null; return f; }

  // 2026-11-12 사용자: Server > As-Is — 창 프로그램 실행(quick.json kind 'app'). 서버처럼 로그를 붙잡지 않고 띄우기만 한다.
  //   path = 실행 파일 · waitPort/waitSec = 그 포트가 열릴 때까지 대기(안 열리면 실행 안 함) · proc = 이미 실행 중이면 또 띄우지 않음
  //   requireConfig = 실행 파일 옆 설정(ClientConfig.xml)의 접속 주소가 기대값일 때만 실행 — 재빌드로 원본 서버 주소로 되돌아간 채 띄우는 사고 방지
  async launchApp(p, it, name) {
    const say = (t, cls) => { this.out('task', t + '\n', cls || '', 1); this.post({ type: 'chat', role: 'meta', text: t }); };
    const exe = substQ(it.path, p);
    if (!exe || !fs.existsSync(exe)) { say(`✖ ${name} 실행 파일 없음: ${exe}`, 'bad'); return false; }
    if (it.proc) {
      let on = ''; try { on = cp.execFileSync('tasklist', ['/FI', `IMAGENAME eq ${it.proc}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true }); } catch { }
      const m = new RegExp('"' + String(it.proc).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '","(\\d+)"', 'i').exec(on);
      if (m) { say(`⏸ ${name} 이미 실행 중 (PID ${m[1]}). 새로 띄우지 않습니다`, 'warn'); return true; }
    }
    if (it.requireConfig) {
      const rc = it.requireConfig; const cf = path.join(path.dirname(exe), rc.file); let url = null;
      try { const x = fs.readFileSync(cf, 'utf8').replace(/<!--[\s\S]*?-->/g, ''); const re = /<address\b[^>]*>/gi; let mm; while ((mm = re.exec(x))) { const nm = /\bname\s*=\s*"([^"]*)"/i.exec(mm[0]); const bu = /\bbaseUrl\s*=\s*"([^"]*)"/i.exec(mm[0]); if (nm && bu && nm[1] === rc.address) { url = bu[1]; break; } } } catch (e) { say(`✖ ${name} 설정 읽기 실패: ${cf}, ${e.message}`, 'bad'); return false; }
      const norm = s => String(s || '').trim().replace(/\/+$/, '').toLowerCase();
      if (norm(url) !== norm(rc.baseUrl)) { say(`✖ ${name} 실행 안 함. ${rc.file} 의 접속 주소가 ${url || '(없음)'} 입니다(기대 ${rc.baseUrl}).\n   재빌드하면 원본 서버 주소로 되돌아갑니다. ${cf} 의 <address name="${rc.address}" baseUrl> 을 ${rc.baseUrl} 로 바꾼 뒤 다시 실행하세요.`, 'bad'); try { vscode.window.showWarningMessage(`VibeManager ${name}: ${rc.file} 접속 주소가 ${url || '없음'}, ${rc.baseUrl} 와 달라 실행하지 않았습니다`); } catch { } return false; }
    }
    if (it.waitPort) {
      const lim = Number(it.waitSec || 60) * 1000; const t0 = Date.now(); let occ = portOwner(it.waitPort);
      if (!occ) say(`⏳ ${name}: 포트 ${it.waitPort} 가 열릴 때까지 대기(최대 ${Math.round(lim / 1000)}초)`);
      while (!occ && Date.now() - t0 < lim) { await new Promise(r => setTimeout(r, 1500)); occ = portOwner(it.waitPort); }
      if (!occ) { say(`✖ ${name} 실행 안 함. 포트 ${it.waitPort} 가 열려 있지 않습니다. IIS 를 먼저 기동하세요.`, 'bad'); try { vscode.window.showWarningMessage(`VibeManager ${name}: 포트 ${it.waitPort} 미기동. 실행하지 않았습니다`); } catch { } return false; }
    }
    try {
      const child = cp.spawn(exe, [], { cwd: path.dirname(exe), detached: true, stdio: 'ignore', windowsHide: false }); const pid = child.pid;
      const err = await new Promise(r => { child.once('error', e => r(e)); setTimeout(() => r(null), 800); }); if (err) throw err;
      child.unref(); say(`✅ ${name} 실행 (PID ${pid}) — ${path.relative(p.root, exe)}`, 'ok'); try { vscode.window.showInformationMessage(`VibeManager ✅ ${name} 실행`); } catch { } return true;
    } catch (e) { say(`✖ ${name} 실행 실패: ${e.message}`, 'bad'); return false; }
  }

  // 1.7.9: 서버 기동 = 스트리밍 + 완료 감지 (quick.json: ready 정규식 · port · readyTimeoutSec)
  //   완료 로그 매치 → ✅ 기동 완료(초) 출력 + VS Code 알림 · 완료 전 종료 → ✖ 기동 실패 + 마지막 출력 · 시간 초과 → ⚠ 안내(포트 LISTEN 이면 완료로 간주)
  //   1.9.6: Promise<{ok,sec}> 반환 — 기동 완료/실패/시간초과 시 한 번 resolve (E2E 선행 자동 기동이 기다린다)
  // 2026-11-19 VMO P2: 서버 프로세스는 server-service.js 가 소유한다(이 창을 닫아도 서버 유지 · 출력은 VMO 창 BE Log / FE Log).
  startServerStream(p, it, cwd, name) {
    const r = serverSvc.start(p, it, cwd, name, (t, c) => this.out('task', t, c));
    this.out('task', `▶ ${name} 기동 요청. 출력은 VMO 창 ${serverSvc.streamOf(it.port, name) === 'be' ? 'BE Log' : serverSvc.streamOf(it.port, name) === 'fe' ? 'FE Log' : '서버 Log'}\n`, 'cmd');
    r.then(x => { if (!x) return; this.out('task', `${x.ok ? '✅' : '✖'} ${name} ${x.msg} (${x.sec}s)\n`, x.ok ? 'ok' : 'bad', 1); this.post({ type: 'chat', role: 'meta', text: `${x.ok ? '✅' : '✖'} ${name} ${x.msg} (${x.sec}s)` }); }, () => { });
    return r;
  }

  // 1.9.6: E2E 선행 — BE/FE 포트(server-service 팩 값)가 LISTEN 이 아니면 quick.json 의 ☕ BE Start / 🎨 FE Start 항목으로 먼저 기동하고 완료를 기다린다(사용자 지시 2026-10-21).
  //   둘 다 동시에 기동 · 완료 로그(ready) 또는 포트 LISTEN 으로 판정 · 이미 이 워크벤치가 띄운 중이면 포트가 열릴 때까지만 대기(readyTimeoutSec).
  //   반환 true = 두 포트 모두 LISTEN. false 면 호출자가 E2E 를 실행하지 않는다.
  async ensureServers(p, ports) {
    const all = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items);
    const w0 = chainWait(this, '서버 기동 대기'); let ok; // R312
    try { ok = await serverSvc.ensure(p, ports, all, it => substQ(it.cwd, p), (t, c) => this.out('task', t, c)); } finally { chainWait(this, w0); }
    this.post({ type: 'chat', role: 'meta', text: ok ? '🔌 E2E 선행: BE·FE 기동 확인' : '✖ E2E 선행 실패. VMO 창 BE Log / FE Log 확인' });
    return ok;
  }

  // 1.8.1: 서버 종료(Finish) — ① 포트 점유 프로세스(java/node) 트리 종료 ② 워크벤치가 띄운 같은 이름의 프로세스 트리 종료 ③ 포트 해제까지 대기(최대 20초)
  //   보호: PROTECTED_PROC(VPN 등)·expectProc 밖의 프로세스는 종료하지 않고 안내만.
  async stopServer(p, it, name) {
    this.out('task', `⏹ ${name} 종료 요청. 진행은 VMO 창 Log\n`, 'cmd');
    const r = await serverSvc.stop(p, it, name);
    this.post({ type: 'chat', role: 'meta', text: r && r.ok ? `✅ ${name} 종료${r.why === 'not-running' ? '(실행 중 아님)' : ` 완료 (${r.sec}s)`}` : `${name} 종료 안 됨. VMO 창 Log 확인` });
    return r;
  }

  /** 실행 중 체인이 띄운 프로세스 PID 를 그 실행(runId) 기록에 모음. 체인 밖 실행은 procs, claudeProc 에서 바로 읽음 */
  notePid(rec) { const lv = runIdOf(this) ? this._lv : null; if (lv && rec.pid) (lv.pids = lv.pids || []).push(rec); }
  stopAll(opts) {
    const sync = !!(opts && opts.sync); // 2026-11-20: VS Code 다시 로드·종료 때는 taskkill 을 끝까지 기다린다
    const tk = pid => (sync ? cp.spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true, timeout: 4000 }) : cp.spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true }));
    this.stopReq = Date.now(); // 2026-11-20 사용자 중지(09:57 J20261120_060728): 지금 프로세스만 끊고 체인이 실패로 받아 보완·다음 단계를 계속 띄우던 결함 → 체인 루프가 이 표시를 보고 멈춘다
    // 1.9.30: 중지 전에 Claude 가 띄운 후속 작업을 보여 준다 — 함께 종료되어 결과가 소실되는 것을 사용자가 알 수 있게
    if (this.claudeProc && this.claudeProc.vmCopilot) { if (!this.claudeProc.vmStopBy) this.claudeProc.vmStopBy = this.stopBy || ''; try { this.claudeProc.vmCancel(); } catch { } } // 2026-12-07 Copilot 요청 = 프로세스 없음, 요청 취소
    // 개선안 20261210001447_SELF(R463): 이 실행이 띄운 PID(끝난 단계 포함)를 종료 전에 모아 둠
    const lvS = runIdOf(this) ? this._lv : null; const left = { runId: runIdOf(this), screen: this.titleId || '', pids: [...new Set([...((lvS && lvS.pids) || []), ...[...this.procs.values()].flatMap(x => [x.pidRec, ...(x.descRecs || [])]), this.claudeProc && this.claudeProc.vmPidRec])].filter(x => x && x.pid) };
    const logged = !!(opts && opts.logged); // 개선안 20261122000646_SELF: endRun 이 user.stop 을 이미 남김 = 종료 처리에서 다시 남기지 않음
    for (const [, pr] of this.procs) try { pr.stopped = true; if (logged) pr.stopLogged = true; if (process.platform === 'win32') tk(pr.child.pid); else pr.child.kill('SIGTERM'); } catch { } // 개선안 20261120042556_INC: stopped = 종료 처리에서 '중지됨'으로 표시
    if (this.claudeProc && !this.claudeProc.vmStopBy) this.claudeProc.vmStopBy = this.stopBy || ''; // 개선안 20261130114223_SELF: 중지 주체를 이 AI 프로세스에 달아 둠(claude.end stoppedBy). 먼저 부른 주체 유지
    // 개선안 20261214160357_SELF: 후속 작업 조회는 2초까지만 기다린 뒤 AI Agent 를 종료. VS Code 종료(sync)는 조회 없이 바로 종료. 기다리는 동안 새 입력은 이 프로세스에 넣지 않음(vmStopping → 대기열)
    let aiEnd = Promise.resolve();
    if (this.claudeProc && !this.claudeProc.vmCopilot) {
      const ai = this.claudeProc; const kill = () => { if (ai.exitCode != null) return; try { if (process.platform === 'win32') tk(ai.pid); else ai.kill(); } catch { } };
      if (sync) { ai.vmStopping = ai.vmStopping || aiEnd; kill(); }
      else if (ai.vmStopping) aiEnd = ai.vmStopping; // 두 번째 중지 = 이미 기다리는 중
      else {
        let pq = null; try { pq = this.api.paths(); } catch { pq = null; }
        aiEnd = ai.vmStopping = new Promise(r => { const t = setTimeout(() => r(null), STOP_LIST_MS); liveDescendantsAsync(ai.pid, ds => { clearTimeout(t); r(ds); }, { p: pq, by: 'stopAll', runId: runIdOf(this) || '', screen: this.titleId || '', record: all => require('./proc-registry').noteDesc(all, { mod: 'workbench.stopAll', why: 'stop', root: ai.pid, runId: runIdOf(this) || '', screen: this.titleId || '' }) }); }) // 개선안 20261213222255_SELF: 자손을 procs.jsonl 에 남겨 U74 가 봄
          .then(ds => { kill(); if (ds && ds.length) this.post({ type: 'chat', role: 'meta', text: `⏹ 중지: 함께 종료되는 후속 작업 ${ds.length}개 (${procSummary(ds)})`, detail: procDetail(ds) }); })
          .catch(e => { require('./orch-errlog').note('workbench', 'stopAll.list', e); });
      }
    }
    // sync(VS Code 종료)는 조회를 기다릴 시간이 없어 하지 않음. 그 실행은 재개 때 reapOrphans 가 정리
    if (!sync && left.pids.length && this.api && this.api.paths) { let p = null; try { p = this.api.paths(); } catch { p = null; }
      if (p) this._reaping = aiEnd.then(() => new Promise(r => setTimeout(r, 1000))).then(() => reapStopped(p, left)).then(rp => { if (rp.length) this.out('task', `⏹ 중지한 실행이 남긴 프로세스 ${rp.length}개 종료(${rp.map(x => `${x.name} ${x.pid}`).join(', ').slice(0, 300)})\n`, 'warn'); return rp; }).catch(e => { require('./orch-errlog').note('workbench', 'stopAll.reap', e); return []; }); }
  }

  // 1.8.8: Promise 반환 — 체인(runChain)이 Claude 단계의 종료(코드·is_error)를 기다릴 수 있게. 바쁘면 null
  // 1.9.11: 체인 전용 — Claude 가 다른 요청(사용자 채팅 등)에 응답 중이면 끝날 때까지 기다렸다가 보낸다. 종전엔 askClaude 가 null 을 돌려 체인이 CANCEL 로 끝났다
  //   (2026-10-21 19:28 SCP0100 🚒: smoke 실패 → 🩹 수선 2 호출 시점에 사용자의 "진행중인가요?" 채팅이 응답 중 → CANCEL → 체인 종료). 최대 maxMs(기본 60분) 대기, 2초 간격.
  // 2026-11-19 VMO P9: 업무 작업(창 없는 실행기 여러 개)이 동시에 여는 Claude 세션 수를 제한한다(claudeGate — chain-runner.js).
  //   자리가 날 때까지 기다린 시간은 사건 claude.wait(reason gate)로 남긴다. Workbench 창은 종전대로 제한이 없다
  async askClaudeWhenIdle(p, prompt, harness, maxMs = 60 * 60 * 1000, label = 'AI Agent') {
    const gate = this.headless ? this.claudeGate : null; let release = null;
    if (gate) {
      const g0 = { limit: gate.limit(), activeAtStart: gate.active(), queuedAtStart: gate.waiting() }; // 개선안 20261204193045_REVIEW: 줄 서기 전 값(동시 상한, 사용 중 수, 앞에 선 대기 수)
      const t0 = Date.now(); if (gate.busy()) this.out('task', `⏳ ${label}: 동시 AI Agent 세션 상한 ${gate.limit()}개 사용 중. 자리가 나면 진행합니다\n`, 'warn');
      const w0 = gate.busy() ? chainWait(this, `AI Agent 자리 대기(동시 상한 ${gate.limit()}개)`) : null; // R312
      try { release = await gate.acquire(); } finally { if (w0 !== null) chainWait(this, w0); }
      this._waitMs = (this._waitMs || 0) + (Date.now() - t0); // 개선안 20261201065648_REVIEW: 단계 끝 기록 ms_wait 에 더할 자리 대기
      if (Date.now() - t0 > 1000) { this.out('task', `▶ ${label}: AI Agent 세션 자리 확보 (${Math.round((Date.now() - t0) / 1000)}s 대기)\n`, 'ok'); evt(p, 'claude.wait', { wb: this.inst, screen: this.titleId || '', label, ms_wait: Date.now() - t0, reason: 'gate', job: this.jobId || '', ...g0 }); }
    }
    try { return await this._askClaudeWhenIdle(p, prompt, harness, maxMs, label); } finally { if (release) release(); }
  }
  async _askClaudeWhenIdle(p, prompt, harness, maxMs = 60 * 60 * 1000, label = 'AI Agent') {
    if (this.claudeProc) {
      const t0 = Date.now(); let told = false; const w0 = chainWait(this, 'AI Agent 가 다른 요청에 응답 중'); // R312
      while (this.claudeProc && Date.now() - t0 < maxMs) {
        if (!told) { told = true; this.out('task', `⏳ ${label}: AI Agent 가 다른 요청(사용자 채팅 등)에 응답 중. 끝나면 이어서 진행합니다\n`, 'warn', 1); this.post({ type: 'chat', role: 'meta', text: `⏳ ${label} 대기. AI Agent 가 다른 응답 중` }); }
        await new Promise(r => setTimeout(r, 2000));
      }
      chainWait(this, w0); this._waitMs = (this._waitMs || 0) + (Date.now() - t0);
      evt(p, 'claude.wait', { wb: this.inst, screen: this.titleId || '', label, ms_wait: Date.now() - t0, gaveUp: !!this.claudeProc });
      if (this.claudeProc) { this.out('task', `✖ ${label}: ${Math.round(maxMs / 60000)}분을 기다려도 AI Agent 가 비지 않음. 단계 취소\n`, 'bad'); return null; }
      this.out('task', `▶ ${label}: AI Agent 응답 끝남. 이어서 진행 (${Math.round((Date.now() - t0) / 1000)}s 대기)\n`, 'ok');
    }
    if (this.chainNotes && this.chainNotes.length) { // 2026-11-23 작업 중 입력한 같은 안건 의견 = 이 AI 단계 지시에 붙여 반영
      const ns = this.chainNotes.splice(0); prompt = `${prompt}\n\n[사용자 추가 의견. 일괄 작업 중 입력. 이 단계 작업에 반영]\n${ns.map((x, k) => `${k + 1}. ${x.text}`).join('\n')}`;
      this.post({ type: 'chat', role: 'meta', text: `➕ ${label}: 작업 중 입력한 의견 ${ns.length}건을 이 단계 지시에 넣어 보냅니다` });
    }
    let r = await this.askClaude(p, prompt, harness, { source: 'chain', label });
    if (r && !r.ok && r.resumeFail) { // 이전 세션을 이어받지 못함 → 새 세션으로 1회 재시도(종전: 안내만 하고 단계 실패)
      this.claudeSession = null; this.post({ type: 'session', id: '' });
      this.out('task', `↻ ${label}: 이전 AI Agent 세션을 이어받지 못함. 새 세션으로 다시 보냅니다(1회)\n`, 'warn');
      this.post({ type: 'chat', role: 'meta', text: `↻ ${label}: 세션 이어받기 실패 → 새 세션으로 재시도` });
      evt(p, 'claude.retry', { wb: this.inst, screen: this.titleId || '', label, why: 'resume-fail' });
      r = await this.askClaude(p, prompt, harness, { source: 'chain', label });
    }
    return r;
  }
  /** 재개 지시 감싸기: on 이면 저장한 AI 세션을 이어받고(있으면) 재개 문구를 앞에 붙임 */
  _resumeWrap(on, sub, text) { if (!on) return text; if (sub && sub.session) { this.claudeSession = sub.session; this.post({ type: 'session', id: sub.session }); } return resumePrompt(text); }
  /** 2026-11-20: 체인 밖 AI 호출(메뉴 · 채팅)도 창 다시 로드 뒤 이어받을 수 있게 1단계 재개 기록(kind claude · single)을 남긴다. 체인 안 호출(source chain)은 체인 기록이 맡음 */
  askClaude(p, prompt, harness, hmeta = {}) {
    const scr = screenIdOf(this); // 재개 원장: 화면 ID 없는 창의 AI 대화는 원장에 쓰지 않음(2026-11-23 18:46 screen '' 기록)
    // 2026-12-03 사용자 지시 'VMA 의 작업도 리로드 시 중단된 작업 재개': VMA 창(free)은 화면 ID 없이 free 표시로 원장에 씀
    const fr = !!this.free && !scr;
    const track = !this.headless && !this.orch && hmeta.source !== 'chain' && !this.claudeProc && (!!scr || fr);
    if (!track) return this.askClaudeCore(p, prompt, harness, hmeta);
    const t0 = Date.now(); const label = hmeta.label || `${fr ? `${freeName()} 대화` : 'AI 대화'} · ${String(hmeta.text || prompt).replace(/\s+/g, ' ').slice(0, 40)}`;
    const prog = { runId: `${scr || `${fr ? 'VMA' : 'WB'}${this.inst}`}_${t0}_ai`, screen: scr, free: fr, chainId: 'claude', label, kind: 'claude', single: true, wb: this.inst, job: '', t0, startedAt: history.nowLocal ? history.nowLocal(new Date(t0)) : '', steps: 1, sig: 'claude', res: [], shown: [0], cur: 0, curActor: 'claude', curTask: '', curName: label, harness: harness !== false, ownerPid: process.pid, updatedMs: t0, prompt: String(prompt).slice(0, 60000), source: hmeta.source || '', menu: hmeta.menu || '', sub: { session: this.claudeSession || '' } };
    progWrite(p, prog); const lv = { p, evCh: { wb: this.inst, screen: scr, job: '' }, t0, prog, single: true, wb: this }; liveChains.set(prog.runId, lv);
    const prevOn = this._onSession; this._onSession = sid => { prog.sub.session = sid; prog.updatedMs = Date.now(); progWrite(p, prog); if (prevOn) try { prevOn(sid); } catch { } };
    return this.askClaudeCore(p, prompt, harness, Object.assign({}, hmeta, { runId: prog.runId })).finally(() => { this._onSession = prevOn; liveChains.delete(prog.runId); if (!lv.aborted) progDel(p, prog.runId, 'normalEnd'); });
  }
  // 2026-12-07 사용자 지시 'claude 에 연결할지? copilot 에 연결할지? 에 대한 설정': VM 설정 aiProvider = copilot 이면 VMU, VMA 채팅(체인 밖, VMW, VMO 아님)을 Copilot 으로.
  //   claude.exe 를 띄우지 않고 vscode.lm 으로 보냄(copilot-lm.js). 도구 없음 = 답만. 중지 = 요청 취소. 창마다 앞 대화 20개를 같이 보냄(새 세션 = 비움)
  copilotEligible(hmeta) { return !this.headless && !this.orch && !(hmeta && hmeta.source === 'chain'); }
  askCopilotCore(p, prompt, harness, hmeta = {}) {
    if (this.claudeProc) { vscode.window.showWarningMessage(`${this.free ? 'VMA' : 'VMU#' + this.inst}: AI Agent 가 아직 응답 중입니다. 중지 후 다시 보내세요.`); return Promise.resolve(null); }
    const cl = require('./copilot-lm'); const files = this.attached.slice(); const s = this.getState();
    this.curAsk = String(hmeta.text || prompt).slice(0, 4000);
    this.post({ type: 'chat', role: 'user', text: (files.length ? files.map(f => `@${String(f.path).replace(/\\/g, '/')}`).join(' ') + '\n' : '') + prompt });
    if (this.attached.length) { this.attached = []; this.post({ type: 'attached', files: [] }); }
    const cts = new vscode.CancellationTokenSource(); const fake = { pid: 0, vmCopilot: true, vmStopBy: '', vmCancel: () => { try { cts.cancel(); } catch { } } };
    this.claudeProc = fake; this.post({ type: 'claude', state: 'start' }); this.updateBusy(); doneClear(this);
    const t0 = Date.now(); const evCB = { wb: this.inst, win: this.free ? 'vma' : '', title: this.free ? freeLabel(this) : '', screen: (s.id || '').toUpperCase(), source: hmeta.source || 'prompt', label: String(hmeta.label || promptBrief(hmeta.text || prompt)).slice(0, 140), provider: 'copilot' };
    evt(p, 'copilot.start', Object.assign({ model: cl.wantModel() || '(자동)', files: files.length, promptHead: String(prompt || '').replace(/\s+/g, ' ').slice(0, 200) }, evCB));
    const w = cl.withFiles(prompt, files);
    this.post({ type: 'chat', role: 'meta', text: `Copilot 으로 보냄(VM 설정 AI 접속 = Copilot). CLAUDE.md, 메모리, hook, 실행 룰을 Claude Code 와 같게 붙이고 읽기 도구(Read, Glob, Grep, LS)로 md, 룰, 하네스 파일을 읽음${w.n ? `, 첨부 ${w.n}개 내용 포함` : ''}. 파일 생성, 수정, 명령 실행은 하지 않음` });
    // 2026-12-07 사용자 'vm 의 모든 md 파일을 확인할 수 있고, rule, hook, 하네스 등을 따라줄 것': Claude 실행(askClaudeCore writeUser)과 같은 머리글(작업 모드, 실행 룰 A-13, 다른 세션 편집 목록)
    let ruleNote = ''; try { ruleNote = require('./run-rule').noteFor(hmeta.text || prompt) + '\n'; } catch { } try { ruleNote += require('./orch-busy').note({ root: p.root, vibeDir: p.vibeDir }, { wb: true }); } catch { }
    const full = workModePrefix(p, (s.id || '').toUpperCase()) + ruleNote + w.text; if (!Array.isArray(this._cpHist)) this._cpHist = [];
    const env = harness ? { VIBE_HARNESS: '1', NSCM_SKIP_RULE_READ: '1' } : {};
    return require('./copilot-agent').run({ vscode, root: p.root, prompt: full, rawPrompt: prompt, hist: this._cpHist, token: cts.token, env, sessionId: `vm-copilot-${this.inst}`,
      onTool: (name, input, id) => this.post({ type: 'chat', role: 'tool', name, id: String(id || ''), parent: '', cc: ccTool(name, input, p.root), text: `${name} ${summ(input)}`, brief: toolBrief(name, input, p.language === 'ko') }),
      onResult: (id, text, err) => { const s2 = String(text || ''); this.post({ type: 'chat', role: 'result', id: String(id || ''), parent: '', err: !!err, n: s2.split('\n').length, text: s2.length > 3000 ? s2.slice(0, 3000) + ` … (+${s2.length - 3000})` : s2 }); },
      onHook: (event, ran) => { for (const h of ran || []) this.post({ type: 'chat', role: 'cc', k: 'hook', ev: event, name: String(h.command || '').slice(0, 200), code: h.code, out: String(h.out || ''), err: String(h.err || '') }); } }).then(r => {
      this._cpHist.push({ role: 'user', text: full }, { role: 'assistant', text: r.text }); if (this._cpHist.length > cl.HIST_MAX) this._cpHist.splice(0, this._cpHist.length - cl.HIST_MAX);
      if (r.model && r.model.id) this.post({ type: 'model', name: `copilot:${r.model.id}` });
      this.post({ type: 'chat', role: 'assistant', text: r.text || '(빈 답)' }); this._resultOkMs = Date.now();
      return { code: 0, ok: true, model: r.model ? r.model.id : '', n: r.text.length };
    }, e => {
      const stopped = cts.token.isCancellationRequested; const msg = stopped ? '⏹ 중지(Copilot 요청 취소)' : cl.errText(e);
      this.post({ type: 'chat', role: 'cc', k: 'err', sub: 'copilot', text: String(msg).slice(0, 1500) });
      return { code: 1, ok: false, model: '', why: String(msg).slice(0, 300), stopped };
    }).then(res => {
      this.claudeProc = null; try { cts.dispose(); } catch { }
      this.post({ type: 'run', state: 'done', ok: res.ok, text: `${res.ok ? '✓ 완료' : '✖ 오류'} · Copilot${res.model ? ` ${res.model}` : ''} · ${Math.round((Date.now() - t0) / 1000)}s` }); doneMark(this);
      this.post({ type: 'claude', state: 'end', code: res.code, by: fake.vmStopBy || '' }); this.updateBusy();
      evt(p, 'copilot.end', Object.assign({ ok: res.ok, model: res.model, chars: res.n || 0, why: res.why || '', stoppedBy: fake.vmStopBy || '', ms_run: Date.now() - t0 }, evCB));
      setTimeout(() => this.drainQueue(), 500);
      return { code: res.code, ok: res.ok, error: !res.ok, resumeFail: false };
    });
  }
  /** 2026-12-08 사용자 '클로드 데스크탑은 사이즈가 특정 사이즈 이상이 되면 자동압축. VMA, VMU 에도 추가': 이어 쓰는 세션의 마지막 맥락이 기준(VM 설정 autoCompactTokens, 기본 300000, 0 = 끔) 이상이면
   *  글을 보내기 전에 같은 세션에 /compact 를 먼저 보냄(실측 12-08: stream-json --resume 으로 /compact = compact_boundary manual, 32,685 → 7,671 토큰).
   *  Claude Code 자체 자동 압축은 창 한도 가까이(실측 데스크톱 약 96만 토큰)에서만 돌아 그 전까지 응답마다 큰 맥락을 다시 읽음. 이미 압축한 세션(마지막 응답 뒤 압축 표시)은 다시 하지 않음. 반환 = 맥락 토큰 또는 0 */
  // 2026-12-08 사용자 지시 '400,000 토큰을 기준, 90%가 넘으면 자동 압축': 기준 = VM 설정 ctxWindowTokens(기본 400000), 압축 = autoCompactTokens(값 있으면 그 값) 또는 기준의 autoCompactPct(기본 90)%
  ctxLimits() { const S = require('./vm-settings'); let win = Number(S.get('ctxWindowTokens')); if (!(win > 0)) win = 400000; let lim = Number(S.get('autoCompactTokens')); if (!Number.isFinite(lim) || S.get('autoCompactTokens') == null || S.get('autoCompactTokens') === '') { let pc = Number(S.get('autoCompactPct')); if (!(pc > 0 && pc <= 100)) pc = 90; lim = Math.round(win * pc / 100); } return { win, lim }; }
  /** 이어 쓰는 세션의 마지막 맥락 { ctx, compacted } 또는 null */
  ctxNow(p) {
    const sid = this.claudeSession; if (!sid) return null;
    const LS = require('./orch-longsess'); let f = ''; for (const d of require('./orch-busy').sessionDirs(p.root)) { const c = path.join(d, sid + '.jsonl'); if (fs.existsSync(c)) { f = c; break; } } if (!f) return null;
    const size = fs.statSync(f).size; const n = Math.min(size, 1024 * 1024); const fd = fs.openSync(f, 'r'); const b = Buffer.alloc(n); try { fs.readSync(fd, b, 0, n, size - n); } finally { fs.closeSync(fd); }
    const row = LS.parseTail(b.toString('utf8')); return row ? { ctx: Number(row.ctx) || 0, compacted: !!row.compacted } : null;
  }
  /** 프롬프트 원그래프 자료(ctxUse). 세션 없음 = ctx 0 */
  ctxPost(p) { try { const L = this.ctxLimits(); const r = this.ctxNow(p || this.api.paths()) || { ctx: 0, compacted: false }; this.post({ type: 'ctxUse', ctx: r.ctx, win: L.win, lim: L.lim, compacted: r.compacted, sess: this.claudeSession || '' }); } catch (e) { require('./orch-errlog').note('workbench', 'ctxPost', e); } }
  autoCompactNeed(p) {
    try { if (!this.claudeSession || this.claudeProc) return 0; const L = this.ctxLimits(); if (!(L.lim > 0)) return 0;
      try { if (require('./copilot-lm').provider() === 'copilot') return 0; } catch { }
      const row = this.ctxNow(p); return row && !row.compacted && row.ctx >= L.lim ? row.ctx : 0; } catch (e) { require('./orch-errlog').note('workbench', 'autoCompactNeed', e); return 0; }
  }
  askClaudeCore(p, prompt, harness, hmeta = {}) {
    if (!hmeta.noCompact) { const ctx = this.autoCompactNeed(p); if (ctx) { const lim = this.ctxLimits().lim; const nm = `${this.free ? 'VMA' : 'VMU'}#${this.inst}`;
      this.post({ type: 'chat', role: 'meta', text: `맥락 ${ctx.toLocaleString('en-US')} 토큰, 자동 압축 기준 ${lim.toLocaleString('en-US')} 이상이라 이 글을 보내기 전에 대화를 먼저 압축합니다(/compact)` }); evt(p, 'claude.autocompact', { wb: this.inst, win: this.free ? 'vma' : 'vmu', ctx, lim });
      const next = () => this.askClaudeCore(p, prompt, harness, Object.assign({}, hmeta, { noCompact: true }));
      return this.askClaudeCore(p, '/compact', harness, { source: 'autocompact', label: `${nm} 자동 압축`, text: '/compact', noCompact: true }).then(r => { if (r && r.error) this.post({ type: 'chat', role: 'meta', text: '자동 압축이 끝나지 않았습니다. 압축 없이 글을 보냅니다' }); return r && r.limited ? r : next(); }, () => next()); } }
    // 2026-12-07 사용자 지시 '감시 모듈을 제외한 모든 AI 작업은 상한선이 넘어가면 작업을 할 수 없도록': VMU, VMA 대화와 체인 단계(Claude, Copilot 둘 다)를 상한에서 멈춤
    // 2026-12-08 사용자 지시 'vma, vmu 에서 사용자가 프롬프트를 입력해서 요청할때는 진행. 90% 넘어 실행 불가는 vmo 의 자가진단 및 자기보완, batch job 등': 창(VMA, VMU)에서 사람이 입력한 글은 상한을 넘어도 실행하고 넘었다는 안내만. 같은 날 '체인 단계, 메뉴 실행, 이어하기 - 실행 입니다' = 창에서 시작한 실행 전부(입력, 체인, 메뉴, 이어하기, 재로그인 재전송) 실행. 창 없는 실행(VMW, BATCH JOB 러너), VMO 는 멈춤. PC 메모리 부족 멈춤은 창 실행도 그대로. 같은 날 'vma 창에서 실행중인 프롬프트의 경우에도 지금 멈춰있으면 그대로 중지되도록': 멈출 때 화면 실행 칸 끝 신호(claude end, code 없음 = 중지 표시)를 보냄. 전에는 사용자 글(chat user)이 실행 칸을 열고 끝 신호가 없어 실행 시간이 계속 올라감
    // 2026-12-15 사용자 지시 '부하의 영향을 받아서 멈추는 것은 vmo 의 작업들. vma, vmu, vmw 등 사용자가 지시한 작업은 계속 진행', 'vma 는 ai 주간 사용량이 100%가 아니면 진행': PC 메모리 부족 멈춤은 VMO(this.orch)만. 창(VMA, VMU), 창 없는 실행(VMW)은 메모리 부족이어도 실행하고 안내 1줄. 창 실행은 AI 한도 100% 부터 멈춤(종전 = 상한을 넘어도 끝없이 실행). 12-08 'PC 메모리 부족 멈춤은 창 실행도 그대로' 는 이 지시로 바뀜
    const humanIn = !this.headless && !this.orch; const winNm = `${this.free ? 'VMA' : 'VMU'}#${this.inst}`; const aiGate = require('./ai-gate');
    let L = null; try { L = require('./ai-gate').check(p); } catch { L = null; }
    if (L && L.stop && L.mem && !this.orch) { this.post({ type: 'chat', role: 'meta', text: `${L.why}. 사용자가 지시한 작업이라 실행합니다(메모리 부족 멈춤은 VMO 자동 작업만)` }); evt(p, 'ai.limit', { pct: L.pct, lim: L.lim, what: `${winNm} ${hmeta.source || 'prompt'} ${String(hmeta.label || '').slice(0, 60)}`.trim(), allowed: true }); try { L = aiGate.check(p, { noMem: true }); } catch { L = null; } if (L && L.mem) L = null; }
    const full100 = L && typeof L.pct === 'number' && L.pct >= 100;
    if (humanIn && L && L.stop && !full100) { this.post({ type: 'chat', role: 'meta', text: `${L.why}. ${winNm.slice(0, 3)} 창에서 요청한 작업이라 실행합니다(VMO 자동 작업, BATCH JOB 은 멈춤 유지)` }); evt(p, 'ai.limit', { pct: L.pct, lim: L.lim, what: `${winNm} ${hmeta.source || 'prompt'} ${String(hmeta.label || '').slice(0, 60)}`.trim(), allowed: true }); }
    else if (L && L.stop) { const msg = aiGate.blockText(L, 'AI 작업'); this.post({ type: 'chat', role: 'user', text: String(prompt || '').slice(0, 2000) }); this.post({ type: 'chat', role: 'meta', text: msg }); evt(p, 'ai.limit', { pct: L.pct, lim: L.lim, what: `${winNm} ${humanIn ? (hmeta.source || 'prompt') + ' ' : ''}${String(hmeta.label || '').slice(0, 60)}`.trim() }); this.post({ type: 'claude', state: 'end', by: 'limit' }); return Promise.resolve({ code: -1, ok: false, error: true, resumeFail: false, limited: true, why: L.why }); }
    if (this.copilotEligible(hmeta) && require('./copilot-lm').provider() === 'copilot') return this.askCopilotCore(p, prompt, harness, hmeta);
    if (this.claudeProc) { vscode.window.showWarningMessage(`${this.free ? 'VMA' : 'VMU#' + this.inst}: AI Agent 가 아직 응답 중입니다. 중지 후 다시 보내세요.`); return Promise.resolve(null); }
    return new Promise(resolveDone => { let resultError = false; this._htmlSeen = new Set(); const aiLinks = []; // 2026-11-26 R193(개선안 20261124232610_SELF): AI 가 돌린 도구 출력의 '@@LINK 라벨|경로' 줄
    // 첨부 파일 → Claude Code 에 @path 토큰으로 전달
    const atPrefix = this.attached.length ? this.attached.map(f => `@${f.path.replace(/\\/g, '/')}`).join(' ') + '\n' : '';
    const full = atPrefix + prompt;
    this.curAsk = String(hmeta.text || prompt).slice(0, 4000); // 2026-11-23 작업 중 입력 관련 판정(prompt-relate) 자료
    this.post({ type: 'chat', role: 'user', text: full });
    if (this.attached.length) { this.attached = []; this.post({ type: 'attached', files: [] }); }
    const env = Object.assign({}, process.env, harness ? { VIBE_HARNESS: '1', NSCM_SKIP_RULE_READ: '1' } : {});
    const s = this.getState();
    // 1.7.2: 모델 드롭다운 복원 — permissionMode·model 세션별 override ('' = 전역 설정/CLI 기본).
    const overrides = { permissionMode: s.permissionMode || p.permissionMode, model: s.model || '' };
    // 1.7.5: p.claude = 자동 선택된 최신 CLI 전체 경로 — shell 실행이므로 공백 경로 인용
    // 1.8.0: Claude 프롬프트(🛠️/🧯/💬 보완 포함)도 작업 전·후 스냅샷 — 화면ID 가 있을 때 FE 페이지 + DB 객체(both)
    // 1.9.36: 화면 ID 가 없어도 실행 기록(scope none) — 메뉴 이름·프롬프트 원문·출처를 함께 남긴다
    let hdir = null; try { const sid = (s.id || '').toUpperCase(); hdir = history.begin(Object.assign({}, p, { pageDirOf: this.api.pageDirOf }), sid, 'claude', (hmeta.label || prompt).replace(/\s+/g, ' ').slice(0, 140), sid ? 'both' : 'none', { source: hmeta.source || 'prompt', label: hmeta.label || '', text: hmeta.text || prompt, job: this.jobId || '', win: this.free ? 'vma' : 'vmu' }); this.recBegin(hdir); } catch { }
    const child = cp.spawn(/\s/.test(p.claude) ? `"${p.claude}"` : p.claude, claudeArgs(p, this.claudeSession, overrides), { cwd: p.root, shell: process.platform === 'win32', env });
    child.vmPidRec = { pid: child.pid || 0, ms: Date.now(), end: 0 }; this.notePid(child.vmPidRec); child.once('exit', () => { child.vmPidRec.end = Date.now(); }); // 중지 뒤 남은 프로세스 찾기용(reapStopped)
    this.claudeProc = child; this.post({ type: 'claude', state: 'start' }); this.updateBusy(); doneClear(this);
    const evC0 = Date.now(); const evCB = { wb: this.inst, win: this.free ? 'vma' : '', title: this.free ? freeLabel(this) : '', screen: (s.id || '').toUpperCase(), source: hmeta.source || 'prompt', label: String(hmeta.label || (!s.id ? promptBrief(hmeta.text || prompt) : '')).slice(0, 140), childPid: child.pid || null, harness: !!harness };
    const evRun = hmeta.runId || (hmeta.source === 'chain' ? runIdOf(this) : ''); // 시작 때 정함(창 종료 때는 끝 기록 전에 liveChains 가 비워짐)
    evt(p, 'claude.start', Object.assign({ model: require('./model-list').pick(p, overrides.permissionMode || p.permissionMode, overrides.model) || '', permissionMode: overrides.permissionMode || '', resume: !!this.claudeSession, promptHead: String(prompt || '').replace(/\s+/g, ' ').slice(0, 200) }, evCB));
    let buf = ''; let any = false;
    let asstSeen = false; // 개선안 20261210024501_INC: 이번 실행에 assistant 줄이 나왔는지
    let hasResult = false, lastType = '', turns = 0; // 개선안 20261202100408_REVIEW: claude.end 에 결과 줄 받음, 마지막 stream 줄 종류, 턴 수를 남김(orch-agent.js 끝 기록과 같은 필드)
    // 1.9.30(2026-10-29 사용자: VM#2 '완료' 표시 뒤에도 검증이 돌고 있었고 중단으로 소실): result 가 와도 Claude 가 띄운 자식이 살아 있으면 '완료' 가 아니라
    //   '보고 완료 · 후속 작업 진행 중'(run pending). 10초마다 다시 보고 전부 끝났을 때 '완료'. 조회 실패면 완료로 바꾸지 않고 '확인 불가' 를 적는다
    let doneMsg = null, finished = false, pendTimer = null, pendSince = 0;
    const descText = procDetail;
    const finish = (ok, text) => { if (finished) return; finished = true; if (pendTimer) { clearInterval(pendTimer); pendTimer = null; } this.post({ type: 'run', state: 'done', ok, text }); doneMark(this); };
    // 개선안 20261210164852_INC: 조회는 비동기. 조회 중에 새 입력이나 새 보고가 오면(doneMsg 바뀜) 그 조회 결과는 버린다. after = 조회가 끝난 뒤 할 일(close 뒤처리)
    let settleQ = null; const descAt = { p, by: 'liveDescendants', runId: evRun || '', screen: evCB.screen };
    const settle = after => {
      if (finished || !doneMsg) { if (after) after(); return; }
      if (settleQ && settleQ.dm === doneMsg) { if (after) settleQ.after.push(after); return; }
      const q = settleQ = { dm: doneMsg, after: after ? [after] : [] };
      liveDescendantsAsync(child.pid, ds => {
        if (settleQ === q) settleQ = null;
        try { if (!finished && doneMsg === q.dm) settleWith(ds); } finally { for (const f of q.after) f(); }
      }, descAt);
    };
    const settleWith = ds => {
      if (ds === null) { finish(doneMsg.ok, doneMsg.text + ' · 후속 작업 확인 불가(프로세스 조회 실패). 검증을 띄웠다면 로그로 종료를 확인하세요'); return; }
      if (!ds.length) {
        finish(doneMsg.ok, doneMsg.text + (pendSince ? ` · 후속 작업 종료 확인 ${history.nowLocal().slice(11, 19)}(보고 후 ${Math.round((Date.now() - pendSince) / 1000)}s)` : ''));
        if (pendSince) this.post({ type: 'chat', role: 'meta', text: '보고 뒤에 돌던 후속 작업이 전부 끝났습니다. 이제 완료입니다' });
        return;
      }
      if (ownerSplit && ds.every(x => bgKind('', x.cmd) === 'watch')) { watchHandoff([], ds, '보고 뒤 남은 자식 프로세스가 다른 작업 감시뿐'); return; } // 2026-12-09 개선안 20261205150853_VISION: 자식 프로세스 대기에도 같은 구분
      if (!pendSince) {
        pendSince = Date.now();
        this.post({ type: 'run', state: 'pending', text: `${doneMsg.text} · 후속 작업 ${ds.length}개 진행 중` });
        this.post({ type: 'chat', role: 'meta', text: `⏳ 보고 뒤 띄워 둔 작업 ${ds.length}개 진행 중 (${procSummary(ds)}). 끝나면 '완료'로 바뀝니다. 지금 중지하면 결과가 없어집니다.`, detail: descText(ds) });
        pendTimer = setInterval(() => settle(), 10000);
      }
    };
    // 2026-11-18 사용자: "VM 작업 진행 중 프롬프트를 입력하면 돌고 있던 작업이 중지된다 · 클로드코드처럼 중지되지 않고 추가되도록".
    //   입력(stdin)을 stream-json 으로 열어 두고, 실행 중에 보낸 프롬프트는 같은 프로세스에 사용자 메시지 1줄로 쓴다. Claude Code 가 진행 중인 응답의
    //   다음 도구 경계에서 추가 지시로 반영한다(11-18 18:5x 2.1.318 실측: 도구 실행 중 보낸 지시가 같은 응답 결과 1건에 반영).
    //   결과(result) 뒤 IDLE_MS 동안 새 출력·새 입력이 없으면 입력을 닫아 종전처럼 프로세스가 끝나게 한다.
    const BG_END_IDLE_MS = Number(process.env.VM_TEST_CLAUDE_BGEND_MS) > 0 ? Number(process.env.VM_TEST_CLAUDE_BGEND_MS) : 30000; const bgOpen = new Map(); this.claudeBgOnly = false; // 2026-12-03 백그라운드 작업 task_id → 설명
    const bgOwn = new Map(); const bgCmd = new Map(); const bgTask = new Map(); const ownerSplit = this.free && vmaOwnerSplit(p); let watchDone = false; // 2026-12-09 개선안 20261205150853_VISION: task_id → own|watch, tool_use_id → 명령
    const bgIds = k => [...bgOpen.keys()].filter(id => bgOwn.get(id) === k);
    // 개선안 20261214160357_SELF: ds0 가 없으면(보고 시점) 마감을 먼저 하고 조회 결과를 받은 뒤 원장, 사건, 안내 글에 씀. 입력 닫기는 조회를 2초까지만 기다림. 조회 실패(null) = '후속 작업 확인 불가'
    const watchHandoff = (tasks, ds0, why) => { // watch 만 남음 = 감시 원장에 넘기고 실행 끝냄(입력 닫기 → 2초 뒤 남았으면 트리 종료)
      if (watchDone) return; watchDone = true; const session = this.claudeSession || '';
      finish(doneMsg.ok, `${doneMsg.text} · 다른 작업 감시 ${tasks.length || (ds0 || []).length}개는 VMO 감시 원장으로 넘기고 종료`);
      const record = got => {
        const ds = got || []; const unk = got ? {} : { note: '후속 작업 확인 불가' };
        try { const f = path.join(p.vibeDir, 'orch', 'vma_watch.jsonl'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.appendFileSync(f, JSON.stringify(Object.assign({ at: history.nowLocal(), ms: Date.now(), wb: this.inst, win: 'vma', session, why, tasks, pids: ds.map(x => x.pid) }, unk)) + '\n'); } catch (ex) { require('./orch-errlog').note('workbench', 'vmaWatch', ex); }
        evt(p, 'claude.watchHandoff', Object.assign({ tasks, pids: ds.map(x => x.pid), why }, unk, evCB));
        this.post({ type: 'chat', role: 'meta', text: `보고 완료. 남은 작업 ${tasks.length || ds.length}개(${tasks.map(x => x.desc || x.cmd || '(설명 없음)').concat(ds.map(x => x.cmd)).join(', ').slice(0, 200)})는 다른 작업을 지켜보는 감시라 이 요청에 묶지 않고 끝냈습니다${got ? '' : '. 후속 작업 확인 불가(프로세스 조회 실패)'}. 기록 = .vibe/orch/vma_watch.jsonl. 다시 지켜봐야 하면 PowerShell Start-Process 로 따로 띄웁니다`, detail: ds.length ? procDetail(ds) : '' });
      };
      let closing = false; const close = () => { if (closing) return; closing = true; closeInput(); setTimeout(() => { if (child.exitCode == null && !child.killed) { child.vmStopBy = child.vmStopBy || 'VMA 감시 인계'; try { cp.spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true }); } catch { } } }, 2000); };
      if (ds0) { record(ds0); close(); return; }
      const t = setTimeout(close, STOP_LIST_MS); liveDescendantsAsync(child.pid, ds => { clearTimeout(t); try { record(ds); } finally { close(); } }, descAt);
    };
    const IDLE_MS = Number(process.env.VM_TEST_CLAUDE_IDLE_MS) > 0 ? Number(process.env.VM_TEST_CLAUDE_IDLE_MS) : 2500; let idleTimer = null; let inputOpen = true; let afterResult = false; // 2026-12-03 IDLE_MS 는 시험 실행기(test/run_all.js)만 짧게
    // 2026-11-18 사용자 '숫자 답은 DASHBOARD 로 — 표현되지 않음': 같은 프로세스에 이어 넣은 질문(claudeInject)은 close 때 검사하던 첫 질문(prompt)과 달라 현황판 조건을 못 탔다
    //   → 턴마다 그 턴의 질문(turnPrompt)으로 결과(result) 때 검사 · 한 턴 1회(turnStatusDone)
    let turnPrompt = prompt; let turnStatusDone = false; const enFix = { done: false }; // enFix = 이 실행에서 영문 정정 지시를 넣었음(개선안 20261217012823_INC)
    const closeInput = () => { if (!inputOpen) return; inputOpen = false; if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; } try { child.stdin.end(); } catch { } };
    const writeUser = text => { this._inputMs = Date.now(); try { child.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'text', text }] } }) + '\n'); return true; } catch { return false; } };
    this.claudeInject = (text, o = {}) => { // o.pre = AI 에 보내는 글 앞에만 붙는 지시(Console 에는 입력한 글만)
      if (!inputOpen || watchDone || child.vmStopping || child.exitCode != null || child.killed) return false;
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
      const ap = this.attached.length ? this.attached.map(f => `@${f.path.replace(/\\/g, '/')}`).join(' ') + '\n' : '';
      if (!writeUser(ap + (afterResult ? '' : (o.pre || '')) + text)) return false; // 2026-12-03 보고 뒤(백그라운드 작업만 남음)에 넣는 글 = 새 요청이라 합침 지시를 붙이지 않음
      if (!s.id) { const lb = promptBrief(text); if (lb) try { evt(p, 'claude.label', Object.assign({}, evCB, { label: lb })); } catch { /* 기록 실패는 무시 */ } } // 2026-12-04 VMO 카드 = 마지막 프롬프트 요약
      if (this.claudeBgOnly) { this.claudeBgOnly = false; this.updateBusy(); }
      this.curAsk = `${afterResult ? '' : (this.curAsk || '') + '\n'}${text}`.slice(-4000);
      turnPrompt = afterResult ? text : `${turnPrompt}
${text}`; turnStatusDone = false; if (afterResult) this._htmlSeen = new Set();
      if (this.attached.length) { this.attached = []; this.post({ type: 'attached', files: [] }); }
      if (logWs) try { logWs.write(`\n--- inject ${history.nowLocal().slice(11, 19)} ---\n${(ap + text).slice(0, 2000)}\n`); } catch { }
      if (afterResult) { // 결과를 낸 뒤라면 새 응답 = 새 상황판
        afterResult = false; doneMsg = null; finished = false; pendSince = 0; if (pendTimer) { clearInterval(pendTimer); pendTimer = null; }
        this.post({ type: 'chat', role: 'user', text: ap + text });
      } else this.post({ type: 'chat', role: 'meta', inject: String(text).slice(0, 4000), text: `➕ 추가 지시. 진행 중인 응답에 이어서 반영합니다(중지 없음): ${text.replace(/\s+/g, ' ').slice(0, 160)}` }); // 2026-12-03 inject = Claude Code 방식에서 타임라인 안 사용자 상자
      return true;
    };
    const handle = line => {
      let j; try { j = JSON.parse(line); } catch { this.out('claude', line + '\n'); return; }
      if (j && j.type && j.type !== 'keep_alive') lastType = String(j.type + (j.tool_name ? `:${j.tool_name}` : j.subtype ? `:${j.subtype}` : '')).slice(0, 80);
      // 2026-12-03 사용자 'SSP0046 CHECKLIST 는 다른 세션의 작업. VMA 가 그 작업 종료 여부에 영향을 받으면 안 됨': 23:20 VMA 실행이 띄운 cap_watch.py(run_in_background, 제한 7200초)가
      //   23:34:45 보고 뒤에도 남아 실행이 '후속 작업 진행 중'으로 묶이고 다음 프롬프트가 대기열로 감. VMA 창은 보고 시점에 백그라운드 작업(is_backgrounded)만 남으면
      //   완료로 마감하고 입력을 열어 둔다(다음 프롬프트 = 같은 프로세스에 바로 넣음). 마지막 백그라운드 작업이 끝나면 30초 뒤 입력을 닫는다(그 사이 새 출력이 오면 취소)
      if (j.type === 'assistant') asstSeen = true;
      // 개선안 20261216001003_INC: Bash, PowerShell 명령은 전경이어도 기록(120초를 넘기면 자동으로 배경에 넘어감)
      if (j.type === 'assistant' && j.message && Array.isArray(j.message.content)) for (const c of j.message.content) if (c && c.type === 'tool_use' && c.id && c.input && (c.input.run_in_background === true || c.name === 'Bash' || c.name === 'PowerShell')) bgCmd.set(String(c.id), String(c.input.command || '').slice(0, 300));
      if (j.type === 'system' && j.subtype === 'task_started' && j.task_id) bgTask.set(String(j.task_id), { tu: String(j.tool_use_id || ''), desc: String(j.description || '') });
      const bgReg = (id, desc, tu) => { bgOpen.set(id, String(desc || '').slice(0, 160)); const tc = bgCmd.get(String(tu || '')) || ''; bgOwn.set(id, bgKind(desc, tc)); bgCmd.set(`task:${id}`, tc); };
      if (j.type === 'system' && j.subtype === 'task_started' && j.is_backgrounded === true && j.task_id) bgReg(String(j.task_id), j.description, j.tool_use_id);
      if (j.type === 'system' && j.subtype === 'task_updated' && j.task_id && j.patch && j.patch.is_backgrounded === true && !bgOpen.has(String(j.task_id))) { const t = bgTask.get(String(j.task_id)) || {}; bgReg(String(j.task_id), j.description || t.desc, j.tool_use_id || t.tu); }
      const bgEnd = j.type === 'system' && j.subtype === 'task_notification' && !!j.task_id && bgOpen.delete(String(j.task_id)) && !bgOpen.size && afterResult && inputOpen;
      if (bgEnd) { if (idleTimer) clearTimeout(idleTimer); idleTimer = setTimeout(closeInput, BG_END_IDLE_MS); }
      else if (j.type === 'result') { afterResult = true; if (idleTimer) clearTimeout(idleTimer); idleTimer = this.free && bgOpen.size ? null : setTimeout(closeInput, IDLE_MS); }
      else if (!(j.type === 'system' && j.subtype === 'thinking_tokens') && j.type !== 'keep_alive' && idleTimer) { clearTimeout(idleTimer); idleTimer = null; afterResult = false; } // keep_alive = 백그라운드 작업 대기 중 CLI 가 보내는 줄(새 출력 아님)
      if (finished && this.claudeBgOnly && j.type === 'assistant') { finished = false; doneMsg = null; pendSince = 0; this.claudeBgOnly = false; this.updateBusy(); } // 백그라운드 작업 알림으로 AI 가 새 턴을 시작함
      if (j.type === 'system' && j.session_id) {
        this.claudeSession = j.session_id;
        this.post({ type: 'session', id: this.claudeSession }); if (this._onSession) try { this._onSession(j.session_id); } catch { } // 2026-11-20 재개 기록
        // 1.7: Claude Code system init 에 model 필드가 있으면 UI 모델 라벨에 즉시 반영 (최신 모델이 자동 노출됨)
        if (j.model) this.post({ type: 'model', name: String(j.model) });
      }
      else if (j.type === 'system' && j.subtype) this.ccSys(j); // 2026-12-03 Claude Code 방식: 대화 압축, 생각 토큰, 백그라운드 작업, hook
      else if (j.type === 'tool_progress' && j.parent_tool_use_id) { if (!j.heartbeat || !(Number(j.elapsed_time_seconds) % 10)) this.post({ type: 'chat', role: 'cc', k: 'prog', id: String(j.parent_tool_use_id), sec: Number(j.elapsed_time_seconds) || 0 }); }
      else if (j.type === 'assistant' && j.message && Array.isArray(j.message.content)) {
        const par = j.parent_tool_use_id ? String(j.parent_tool_use_id) : ''; // 하위 에이전트(Agent) 안 메시지
        if (!par && j.message.usage) { const u = j.message.usage; const c = (Number(u.input_tokens) || 0) + (Number(u.cache_read_input_tokens) || 0) + (Number(u.cache_creation_input_tokens) || 0); if (c > 0 && c !== this._ctxLive) { this._ctxLive = c; const L = this.ctxLimits(); this.post({ type: 'ctxUse', ctx: c, win: L.win, lim: L.lim, compacted: false, sess: this.claudeSession || '' }); } } // 2026-12-08 사용자 지시: 응답 중에도 맥락 사용률 갱신(응답마다 usage 값)
        if (j.message.model) this.post({ type: 'model', name: String(j.message.model) });
        for (const c of j.message.content) {
          if (c.type === 'text' && c.text) { any = true; const enF = koFixGate(enFix, c.text, par, p.language), enI = enF && !!this.claudeInject(KO_FIX_MSG); // 개선안 20261217194924_INC: 정정 걸린 영문 진행 문장은 접어 보냄
            this.post(assistantMsg(c.text, par, enF, enI)); if (c.text.includes('@@HTML')) this.postHtmlMarks(p, c.text);
            if (enI) this.post({ type: 'chat', role: 'meta', text: `영문 진행 문장 감지(${c.text.replace(/\s+/g, ' ').slice(0, 60)}). 한국어 정정 지시 1번 넣음` }); } // 개선안 20261217012823_INC: 실행마다 첫 1건만 정정
          else if (c.type === 'tool_use') {
            // 1.8.4: 할 일 목록(TodoWrite) = Step 총수/현재 Step 의 원천 → 상황판 헤더로. 그 외 도구는 이름·요약을 분리해 Step 카드 안에 묶는다
            if (c.name === 'ExitPlanMode' && !par && overrides.permissionMode === 'plan') this._planExit = true; // 2026-12-08 플랜 종료 → 결과 뒤 모드·모델 되돌림
            if (c.name === 'TodoWrite' && c.input && Array.isArray(c.input.todos)) this.post({ type: 'todos', items: c.input.todos.map(x => ({ content: String(x.content || ''), status: String(x.status || ''), active: String(x.activeForm || '') })) });
            else this.post({ type: 'chat', role: 'tool', name: c.name, id: c.id || '', parent: par, cc: ccTool(c.name, c.input, p.root), text: `${c.name} ${summ(c.input)}`, brief: toolBrief(c.name, c.input, p.language === 'ko') }); // 2026-12-03 id, cc = Claude Code 방식 표시
          }
          else if (c.type === 'thinking' && !par) this.post({ type: 'chat', role: 'thinking', text: String(c.thinking || '').slice(0, 6000) }); // 2026-12-03 'Thought for Ns'
        }
      }
      else if (j.type === 'user' && j.message && Array.isArray(j.message.content)) {
        const par = j.parent_tool_use_id ? String(j.parent_tool_use_id) : '';
        for (const c of j.message.content) if (c.type === 'tool_result') {
          const t = typeof c.content === 'string' ? c.content : Array.isArray(c.content) ? c.content.map(x => x.text || '').join('\n') : '';
          if (t || c.is_error) this.post({ type: 'chat', role: 'result', id: c.tool_use_id || '', parent: par, x: ccRes(j.tool_use_result), err: c.is_error === true, n: t.split('\n').length, text: t.length > 3000 ? t.slice(0, 3000) + ` … (+${t.length - 3000})` : t }); // 2026-12-03 id(도구와 짝), err(빨간 점), n(줄 수), 3000자
          if (t && t.trimStart().startsWith(ORDER_MARK)) this.post({ type: 'chat', role: 'meta', text: '📋 ' + t.trim().slice(0, 3000) }); // 2026-12-04 AI 가 도구 출력으로 낸 작업 목록 = Console 카드
          if (t && t.includes('@@HTML')) this.postHtmlMarks(p, t);
          if (t && (t.trimStart().startsWith(PRI_MARK) || t.trimStart().startsWith(OUT_MARK))) this.post({ type: 'chat', role: 'assistant', text: (t.trimStart().startsWith(PRI_MARK) ? '⏫ ' : '📦 ') + t.trim().slice(0, 3000) }); // 2026-12-04 우선 요청 결과, 산출물 완성 = 작업 중에도 링크가 눌리는 카드
          if (t && t.includes('@@LINK')) { for (const ln of t.split(/\r?\n/)) { const mm = /^@@LINK\s+([^|]+)\|(.+)$/.exec(ln.trim()); if (mm && aiLinks.length < 50) aiLinks.push({ label: mm[1].trim(), file: path.resolve(p.root, mm[2].trim()) }); } // spawnStream noteLink 와 같은 정규식
            // 2026-12-04 사용자 '클라우드 이관 파일을 완성해놓고 링크를 제공하지 않고 계속 다른 일을 진행하면 사용자는 계속 기다리기만 함': 종전 = 실행이 끝난 뒤(1회 종료 코드 0)에만 링크 알림. 이관 파일 링크가 찍히면 바로 카드 + 탐색기 이동
            const nl = aiLinks.filter(x => !x.ann && cloudReadmeOf(p, [x])); if (nl.length) { nl.forEach(x => { x.ann = true; }); this.post({ type: 'chat', role: 'assistant', text: cloudLinkCard(p, nl) }); revealCloudReadme(p, nl, this.quiet).catch(() => { }); } }
        }
      }
      else if (j.type === 'result' && !j.is_error && j.num_turns === 0 && !j.result && !asstSeen && !slashCmd) {
        // 개선안 20261210024501_INC: --resume 시작 때 CLI 가 끝나지 않은 백그라운드 작업 알림 뒤 내는 빈 결과(0턴). 보고로 세지 않고 사건만 남김. 입력 닫힘 타이머는 위에서 걸리고 다음 init 줄이 취소함
        //   '/compact' 도 0턴 빈 결과로 끝나므로(12-09 17:28, 12-11 17:05 로그) 명령 글은 종전대로 결과 처리
        evt(p, 'claude.preResult', Object.assign({ session: j.session_id || '', turns: 0, ms_api: j.duration_ms || 0 }, evCB));
      }
      else if (j.type === 'result') { hasResult = true; turns = j.num_turns || 0;
        if (this._planExit) { this._planExit = false; this.planEnd(p); }
        if (j.session_id) this.claudeSession = j.session_id; if (j.is_error) resultError = true; else this._resultOkMs = Date.now(); /* 2026-11-23 답을 받은 시각(창 종료 때 재개 기록을 남길지 판단) */
        const midRep = ownerSplit && !j.is_error && bgIds('own').length > 0; // 2026-12-09 이 요청 작업이 남은 보고 = 중간 보고(사건 claude.midResult, 최종 보고 집계에서 뺌)
        evt(p, midRep ? 'claude.midResult' : 'claude.result', Object.assign({ session: j.session_id || '', isError: !!j.is_error, turns: j.num_turns || 0, ms_api: j.duration_ms || 0, costUsd: j.total_cost_usd != null ? Number(j.total_cost_usd) : null, resultHead: j.is_error ? String(j.result || '').slice(0, 300) : '' }, evCB));
        if (j.is_error && j.result && !any) this.post({ type: 'chat', role: 'assistant', text: String(j.result) });
        if (j.is_error) this.post({ type: 'chat', role: 'cc', k: 'err', sub: String(j.subtype || ''), text: String(j.result || (Array.isArray(j.errors) ? j.errors.join('\n') : '') || '').slice(0, 1500) }); // 2026-12-03 Claude Code 방식 오류 띠
        if (j.is_error && require('./claude-login').isAuthFail(j.result)) this._authFail = { prompt, harness, hmeta, text: String(j.result || '').slice(0, 300) }; // 2026-12-04 로그인 만료 = 실행 끝(close) 뒤 로그인 창 열기
        if (Array.isArray(j.permission_denials) && j.permission_denials.length) this.post({ type: 'chat', role: 'cc', k: 'deny', items: j.permission_denials.slice(0, 20).map(d => ({ name: String(d.tool_name || ''), id: String(d.tool_use_id || ''), in: String((d.tool_input && (d.tool_input.command || d.tool_input.file_path)) || '').slice(0, 300) })) });
        // 1.8.4: 최종 결과 = 상황판 마감(run done) — 헤더 상태·진행바 100%·최종 보고 펼침
        // 1.9.30: 자식 프로세스가 살아 있으면 마감하지 않고 '보고 완료 · 후속 작업 진행 중' (settle 이 끝을 확인한 뒤 마감)
        if (!turnStatusDone) { turnStatusDone = true; this.autoStatusHtml(p, (s.id || '').toUpperCase(), turnPrompt); }
        doneMsg = { ok: !j.is_error, text: `${j.is_error ? '✖ 오류' : '✓ 완료'} · ${j.num_turns || ''}턴 · ${Math.round((j.duration_ms || 0) / 1000)}s` };  // 2026-11-20 사용자 지시: 답변 끝 문구에 비용(USD) 표시 안 함 · 비용은 claude.result 사건(costUsd)에만 기록
        if (ownerSplit && bgOpen.size) { // 2026-12-09 개선안 20261205150853_VISION: 남은 백그라운드 작업을 이 요청 작업(own)과 감시(watch)로 나눔
          const own = bgIds('own'); const watch = bgIds('watch');
          if (midRep) { // own 남음 = 마감하지 않고 끝날 때까지 기다림. 알림 턴 보고가 최종 보고
            this.post({ type: 'run', state: 'pending', text: `${doneMsg.text} · 중간 보고. 이 요청 작업 ${own.length}개 진행 중(끝나면 최종 보고)` });
            this.post({ type: 'chat', role: 'meta', text: `중간 보고. 이 요청에 필요한 백그라운드 작업 ${own.length}개(${own.map(id => bgOpen.get(id) || '(설명 없음)').join(', ').slice(0, 200)})가 끝나면 AI 가 결과를 정리해 최종 보고합니다${watch.length ? `. 다른 작업 감시 ${watch.length}개는 최종 보고 때 VMO 감시 원장으로 넘깁니다` : ''}` });
          } else if (!own.length) watchHandoff(watch.map(id => ({ id, desc: bgOpen.get(id) || '', cmd: bgCmd.get(`task:${id}`) || '' })), null, '보고 때 다른 작업 감시만 남음');
          else { finish(doneMsg.ok, `${doneMsg.text} · 오류 보고. 이 요청 작업 ${own.length}개 남음`); setTimeout(closeInput, IDLE_MS); }
          this.updateBusy();
        } else if (this.free && bgOpen.size) { // 2026-12-03 VMA: 백그라운드 작업만 남음 = 완료 마감, 남은 작업과 PID 표시, 입력 열어 둠
          const tasks = [...bgOpen.entries()].map(([id, d]) => ({ id, desc: d })); const names = tasks.map(x => x.desc || '(설명 없음)'); // 보고 시점 값(조회 중에 작업이 끝나도 그대로)
          this.claudeBgOnly = true;
          finish(doneMsg.ok, `${doneMsg.text} · 백그라운드 작업 ${bgOpen.size}개 계속 실행(완료 판정에 넣지 않음)`);
          liveDescendantsAsync(child.pid, got => { const ds = got || []; // 개선안 20261214160357_SELF: 마감 뒤 목록을 받아 안내 글과 사건에 넣음
            this.post({ type: 'chat', role: 'meta', text: `보고 완료. AI 가 띄운 백그라운드 작업 ${tasks.length}개(${names.join(', ').slice(0, 200)})는 이 창 작업과 따로 계속 돕니다. 다음 프롬프트는 기다리지 않고 바로 넣습니다. ⏹ 중지를 누르면 이 작업도 함께 끝납니다${ds.length ? ` (${procSummary(ds)})` : got ? '' : ' · 후속 작업 확인 불가(프로세스 조회 실패)'}`, detail: ds.length ? procDetail(ds) : '' });
            evt(p, 'claude.bgOnly', Object.assign({ tasks, pids: ds.map(x => x.pid) }, got ? {} : { note: '후속 작업 확인 불가' }, evCB));
          }, descAt);
          this.updateBusy(); setTimeout(() => this.drainQueue(), 500);
        } else settle();
      }
    };
    const onData = d => { buf += d.toString('utf8'); const lines = buf.split(/\r?\n/); buf = lines.pop(); for (const ln of lines) if (ln.trim()) handle(ln); };
    // 1.9.29(2026-10-29 사용자: "세션이 끊어졌다" 메시지만 반복되고 원인을 알 수 없음): claude 의 stderr 를 파일(.vibe/logs/<ts>_claude.log)에 남기고
    //   비정상 종료 시 마지막 stderr 줄을 메시지에 그대로 붙인다 — '새 세션' 으로 해결되는 것은 --resume 실패(세션 없음)일 때만이고, 그 밖(인증 만료·CLI 경로·네트워크·CPU 과부하 타임아웃)은 stderr 가 답이다
    const errTail = []; let logWs = null; let logF = ''; let logCmd = '';
    try { const logDir = path.join(p.vibeDir, 'logs'); fs.mkdirSync(logDir, { recursive: true }); logF = path.join(logDir, `${history.nowLocal().slice(0, 19).replace(/[:.]/g, '-')}_claude_wb${String(this.inst).replace(/[^\w.-]/g, '_')}.log`); /* 2026-11-25: VMW 실행기 이름 'J…:SCP0028' 의 콜론 = NTFS 숨은 스트림(본 파일 0바이트) → 파일 이름 문자만 */ for (const hd of [hdir, this._chainHist]) if (hd) history.addLog(hd, logF); logWs = fs.createWriteStream(logF); logCmd = `$ ${p.claude} ${claudeArgs(p, this.claudeSession, overrides).join(' ')}\n`; } catch { logWs = null; }
    child.stdout.on('data', d => { onData(d); if (logWs) try { logWs.write(d); } catch { } });
    child.stderr.on('data', d => { const t = d.toString('utf8'); this.out('claude', t); if (logWs) try { logWs.write('[stderr] ' + t); } catch { } for (const ln of t.split(/\r?\n/)) if (ln.trim()) { errTail.push(ln.trim().slice(0, 200)); if (errTail.length > 6) errTail.shift(); } });
    try { child.stdin.on('error', () => { inputOpen = false; }); } catch { } // 입력을 닫은 뒤 쓰기(EPIPE)로 확장이 죽지 않게
    child.on('error', e => { errTail.push(`spawn 실패: ${e.message}`); this.out('claude', `spawn 실패: ${e.message}\n`, 'bad'); });
    // 2026-11-19 사용자: 작업 모드는 Console 줄 대신 프롬프트창 모델 옆 표시로(매 실행 때 현재 값으로 맞춤 · harness.json 이 밖에서 바뀐 경우 포함)
    this.post({ type: 'workMode', label: workModeLabel(p), code: workMode(p).code });
    let ruleNote = ''; try { ruleNote = require('./run-rule').noteFor(hmeta.text || prompt) + '\n'; } catch (ex) { require('./orch-errlog').note('workbench', 'runRule', ex); } // 2026-11-23 사용자: 실행 룰 A-13(누락 0 안에서 가장 빠르게)을 VM, VMW 모든 AI 호출 앞에 붙임. 2026-12-18 개선안 20261218063331_SELF: 속도 요청 글이면 H24 속도 개선 순서 문구를 더함(noteFor)
    // 2026-12-01 개선안 20261130104059_SELF(규칙 R285): VMO 와 다른 세션이 고치는 파일 목록을 붙임. 머리글은 orch-busy.js VMO_MARK(VMO 실행 표시)와 같으면 이 실행의 편집이 목록에서 빠지므로 wb 머리글을 씀. 이어받는 세션이 앞서 고친 파일은 뺌(2026-12-02 개선안 20261201001316_SELF)
    try { ruleNote += require('./orch-busy').note({ root: p.root, vibeDir: p.vibeDir }, { wb: true, excludeSession: this.claudeSession }); } catch (ex) { require('./orch-errlog').note('workbench', 'busyNote', ex); }
    // 2026-12-08 자동 압축 결함: 머리글(작업 모드, 실행 룰, 다른 작업 파일)을 붙이면 '/compact' 가 명령으로 안 읽히고 일반 글로 감(12-08 10:0x VMA 실측). 명령 글(/로 시작, 한 줄)은 머리글 없이 그대로 보냄
    const slashCmd = /^\/[a-z][\w-]*(?:[ \t][^\n]*)?$/i.test(String(prompt || '').trim()) && !atPrefix;
    const sendHead = slashCmd ? '' : workModePrefix(p, (s.id || '').toUpperCase()) + ruleNote;
    // 개선안 20261216004025_INC: 실제로 보낸 머리글(작업 모드, 실행 룰, 다른 작업 파일)의 길이와 sha8 을 prompt 칸 앞에 적음. 본문 2000자는 종전대로
    if (logWs) try { const sha8 = require('crypto').createHash('sha256').update(sendHead, 'utf8').digest('hex').slice(0, 8); logWs.write(`${logCmd}# 머리글 ${sendHead.length}자 sha8 ${sha8}\n--- prompt ---\n${full.slice(0, 2000)}\n--- output ---\n`); } catch { }
    writeUser(slashCmd ? String(prompt).trim() : sendHead + full); // 2026-11-18: 입력을 닫지 않음 — 결과 뒤 IDLE_MS 가 지나면 closeInput
    child.on('close', code => {
      if (buf.trim()) handle(buf);
      inputOpen = false; if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; } this.claudeInject = null;
      // 개선안 20261210164852_INC: 조회가 끝날 때까지 claudeProc 를 남겨 다음 프롬프트는 대기열로 감. run done, claude end 순서는 종전과 같음
      const afterSettle = () => {
      this.claudeProc = null; this.claudeBgOnly = false; setTimeout(() => this.ctxPost(), 300); // 2026-12-08 토큰 원그래프
      this.post({ type: 'claude', state: 'end', code, by: child.vmStopBy || '' }); this.updateBusy();
      if (!this.orch && !this.headless) try { pickRefresh(p); } catch (ex) { require('./orch-errlog').note('workbench', 'pickRefresh', ex); } // 2026-12-04 작업 고르기: 방금 보낸 글을 목록에 바로 반영(백그라운드)
      if (this._authFail) { const af = this._authFail; this._authFail = null; try { authLogin(this, p, af); } catch (ex) { require('./orch-errlog').note('workbench', 'authLogin', ex); } } // 2026-12-04 사용자 'Claude 로그인이 안 될 때 로그인 처리'
      if (code === 0 && aiLinks.some(x => !x.ann)) { const lk = aiLinks.filter(x => !x.ann); /* 2026-12-04 실행 중 카드로 이미 알린 이관 링크는 다시 알리지 않음 */ revealCloudReadme(p, lk, this.quiet).then(ok => { if (ok) { const rd = cloudReadmeOf(p, lk); this.post({ type: 'chat', role: 'meta', text: `클라우드 이관 패키지: ${rd ? path.relative(p.root, rd.file).split(path.sep).join('/') : ''} · 탐색기 이동`, detail: lk.map(x => `${x.label}: ${path.relative(p.root, x.file).split(path.sep).join('/')}`).join('\n') }); } }, () => { }); } // R193: README 는 열지 않음(R196)
      if (logWs) try { logWs.end(`\n--- exit ${code} ---\n`); } catch { }
      evt(p, 'claude.end', Object.assign({ exit: code, ms_run: Date.now() - evC0, anyOutput: any, resultError, session: this.claudeSession || '', stderrTail: errTail.slice(-6).join(' | ').slice(0, 800), log: logF ? path.relative(p.root, logF) : '', runId: evRun, stoppedBy: child.vmStopBy || '', hasResult, lastType, turns, timedOut: /시간 초과|timeout/i.test(child.vmStopBy || '') }, evCB)); // timedOut: 이 실행기는 자체 시간 제한이 없어 중지 주체가 시간 초과일 때만 true
      if (code !== 0 && !any) {
        const why = errTail.length ? errTail.join(' | ') : '(stderr 없음)';
        const isResume = /No conversation found|session.*not found|resume/i.test(why) && !!this.claudeSession;
        const hint = isResume ? '이전 세션을 이어받지 못했습니다. "새 세션" 후 다시 보내세요' : /not logged in|authentication|401|login/i.test(why) ? 'Claude Code 로그인 만료 → 터미널에서 `claude` 실행해 다시 로그인' : /is not recognized|ENOENT|cannot find/i.test(why) ? `Claude CLI 경로 문제(${p.claude}) → 설정 vibeManager.claudePath 확인` : /ETIMEDOUT|ECONNRESET|fetch failed|network|EAI_AGAIN/i.test(why) ? '네트워크/API 연결 실패 → VPN·프록시·PC 부하 확인 후 재시도' : '"새 세션" 으로 해결되는 문제가 아닐 수 있음. 아래 stderr 와 로그를 확인';
        this.post({ type: 'chat', role: 'meta', text: `✖ claude 종료 코드 ${code}: ${hint}\nstderr: ${why}${logF ? `\n로그: ${path.relative(p.root, logF)}` : ''}` });
      }
      if (!turnStatusDone) { turnStatusDone = true; this.autoStatusHtml(p, (s.id || '').toUpperCase(), turnPrompt); } // 2026-11-18: 건수 현황 질문 = 답변에 현황판 표시 줄이 없어도 VM 이 현황판을 그린다(턴 결과 때 이미 했으면 생략)
      if (hdir) { try { history.finish(Object.assign({}, p, { pageDirOf: this.api.pageDirOf }), hdir, code, 'end'); const hm = JSON.parse(fs.readFileSync(path.join(hdir, 'meta.json'), 'utf8')); const n = (hm.changed || []).length; if (hm.scope !== 'none') this.post({ type: 'chat', role: 'meta', text: `🕒 수정 이력 저장. 변경 ${n}개 파일 (이력 탭에서 수정전 ↔ 수정후 비교)` }); } catch { } this.post({ type: 'history', html: history.innerHtml(p, 'screen', '', 'all', 'rev', this.free ? 'vma' : '') }); }
      // 2026-11-19 VMO P4: 세션 이어받기 실패(출력 없이 종료 + stderr 에 세션 없음)를 호출자에게 알린다 — 체인은 새 세션으로 1회 다시 보낸다
      const resumeFail = code !== 0 && !any && /No conversation found|session.*not found/i.test(errTail.join(' | '));
      resolveDone({ code, ok: code === 0 && !resultError, error: resultError, resumeFail });
      setTimeout(() => this.drainQueue(), 500); // 2026-11-13: 응답이 끝나면 대기열의 다음 프롬프트를 보낸다
      };
      // 1.9.30: 보고 뒤 후속 작업이 돌던 중 종료 코드≠0 = 중지(taskkill /T) — 후속 작업도 함께 죽었음을 적는다. 정상 종료면 고아가 남아 있을 수 있으므로 settle 이 끝을 확인
      if (doneMsg && !finished) { if (code !== 0 && settleQ && !pendSince && child.vmStopBy) finish(false, '⏹ 중지. 보고 뒤 후속 작업을 조회하던 중 종료됨(돌던 후속 작업이 있었다면 결과 소실, 재실행 필요)'); else if (code !== 0 && pendSince) finish(false, `⏹ 중지. 보고 뒤 돌고 있던 후속 작업 ${Math.round((Date.now() - pendSince) / 1000)}s 만에 함께 종료됨(그 작업의 결과는 소실·재실행 필요)`); else { settle(afterSettle); return; } }
      afterSettle();
    });
    });
  }

  // 1.9.0: 파일/폴더를 Workbench 탭으로. 바이너리(xlsx 등)는 OS 프로그램, http 는 브라우저. line 이 있으면 그 줄로 스크롤·강조
  openTab(p, file, opts = {}) {
    try {
      const f = path.normalize(String(file || '')); if (!f) return false;
      if (/^https?:\/\//i.test(String(file))) { vscode.env.openExternal(vscode.Uri.parse(String(file))); return true; }
      if (!fs.existsSync(f)) { const msg = `파일/폴더가 없습니다: ${f}`; vscode.window.showWarningMessage(`VibeManager: ${msg}`); this.out('task', msg + '\n', 'bad'); return true; }
      const kind = tabview.kindOf(f);
      if (kind === 'binary') { openWithOS(p, this, f); return true; }
      let imgSrc = ''; if (kind === 'image') { try { imgSrc = String(this.panel.webview.asWebviewUri(vscode.Uri.file(f))); } catch { } }
      const t = tabview.buildTab(f, { root: p.root, line: opts.line || 0, imgSrc });
      if (t.external) { openWithOS(p, this, f); return true; }
      t.meta = t.size != null ? `${t.size < 1024 ? t.size + ' B' : (t.size / 1024).toFixed(1) + ' KB'} · ${history.fmtLocal ? history.fmtLocal(t.mtime, 16) : t.mtime}` : '';
      this.post(Object.assign({ type: 'tab' }, t)); try { this.panel.reveal(undefined, true); } catch { }
      return true;
    } catch (e) { vscode.window.showErrorMessage(`VibeManager: 탭 열기 실패 ${file}: ${e.message}`); return true; }
  }
  openDiffTab(key, title, aText, bText, aLabel, bLabel, sub) {
    this.post({ type: 'tab', key: 'diff:' + key, title: '⇄ ' + title, sub: sub || '', path: '', kind: 'diff', html: tabview.diffHtml(aText, bText, aLabel, bLabel), editable: false, canEditor: false, canOS: false, isDir: false, meta: `${aLabel} ↔ ${bLabel}` });
    try { this.panel.reveal(undefined, true); } catch { }
  }

  // 1.9.14: 새 화면 생성 요청(quick 체인·steps 작업의 newScreen:true) 시 기존 생성분이 있으면 [중지 / 기존 삭제 후 신규 생성] 을 묻는다(사용자 지시 2026-10-22).
  //   기본값(Esc·창 닫기)은 중지. 삭제를 고르면 페이지 폴더 + Doc/gen/<ID>(이전 REPAIR.md·applied.json·이식된 PKG.sql 이 새 생성에 섞이지 않게)를
  //   Doc/gen/_backup/<ID>/<시각>/ 에 복사한 뒤 지운다. 커밋본이면 git 에는 삭제로 보이고 같은 경로에 새로 생성된다. 반환 true = 진행
  async confirmExistingPage(p, id, label) {
    const ID = String(id || '').toUpperCase(); const pages = findExistingPages(p, ID); if (!pages.length) return true;
    const walk = d => { try { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); } catch { return []; } };
    let applied = null; try { applied = require(path.join(path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'lib', 'applied.js')); } catch { }
    const lines = pages.map(d => { const gt = applied ? applied.gitTracked(d) : null; return `• ${path.relative(p.root, d)} — 파일 ${walk(d).length}개${gt ? ` · git 추적 ${gt.files.length}개(커밋본)` : ''}`; });
    const STOP = '⏹ 중지', REPLACE = '🗑 기존 삭제 후 신규 생성';
    // 2026-11-19 VMO P10: 창 없는 실행기(업무 작업)는 기존 화면을 지우지 않는다 — 이미 생성된 화면은 그 화면만 건너뛴다(기존 화면은 자동보완 업무 대상)
    if (this.headless) { this.lastBlock = `기존 생성분 있음(${pages.map(d => path.relative(p.root, d)).join(', ')}). 일괄 작업은 기존 화면을 지우지 않음. 자동보완 업무 대상`; this.out('task', `⏭ ${ID} ${this.lastBlock}\n`, 'warn'); this.api.record('existing:skip', `${ID} ${label}`); return false; }
    const pick = await vscode.window.showWarningMessage(`${ID} 는 이미 생성된 화면이 있습니다. 어떻게 할까요?`, { modal: true, detail: `${label}\n\n${lines.join('\n')}\n\n· 중지: 아무것도 바꾸지 않고 멈춥니다(기존 화면 보완은 🛠️ 수동 보완 / 🧯 자동 보완 메뉴).\n· 삭제 후 신규 생성: 위 폴더와 Doc/gen/${ID} 를 Doc/gen/_backup/${ID}/ 에 백업한 뒤 지우고 처음부터 생성합니다.` }, STOP, REPLACE);
    if (pick !== REPLACE) { this.out('task', `⏹ 중지. ${ID} 기존 생성분 있음(${pages.map(d => path.relative(p.root, d)).join(', ')}) · ${label}\n`, 'warn'); this.api.record('existing:stop', `${ID} ${label}`); return false; }
    const stamp = (history.nowLocal ? history.nowLocal() : new Date().toISOString()).slice(0, 19).replace(/[:T]/g, '-');
    const bak = path.join(p.genDir, '_backup', ID, stamp); const gdir = path.join(p.genDir, ID);
    try {
      for (const d of pages) fs.cpSync(d, path.join(bak, 'page', path.relative(p.tobeDir, d)), { recursive: true });
      if (fs.existsSync(gdir)) fs.cpSync(gdir, path.join(bak, 'gen'), { recursive: true });
      for (const d of pages) fs.rmSync(d, { recursive: true, force: true });
      if (fs.existsSync(gdir)) fs.rmSync(gdir, { recursive: true, force: true });
    } catch (e) { this.out('task', `✖ 기존 생성분 삭제 실패: ${e.message} (백업: ${bak}) → 중지\n`, 'bad'); return false; }
    this.out('task', `🗑 ${ID} 기존 생성분 삭제 → 신규 생성 진행\n   삭제: ${pages.map(d => path.relative(p.root, d)).join(', ')}${fs.existsSync(path.join(bak, 'gen')) ? `, ${path.relative(p.root, gdir)}` : ''}\n   백업: ${path.relative(p.root, bak)}\n`, 'warn');
    this.api.record('existing:replace', `${ID} → ${path.relative(p.root, bak)}`);
    return true;
  }

  // 1.8.8: 체인 실행 — quick 항목 kind 'chain': steps[] 를 순서대로(작업 task / Claude 프롬프트 claude·claudeOf). 실패하면 거기서 멈추고(optional 단계는 계속),
  //   어디까지 됐는지 Task Log + Doc/gen/<ID>/FULLRUN.md 에 남긴다. 단계 내부 확인창(task.confirm)은 체인 시작 확인으로 갈음한다.
  // 2026-11-13 사용자: 실행 중에도 프롬프트를 보낼 수 있게 — Claude 응답 중이거나 일괄 작업(체인) 중이면 대기열에 넣고, 끝나면 순서대로 같은 세션에 이어 보낸다.
  //   '지금 보내기' = 진행 중인 Claude 응답을 멈추고 그 프롬프트를 바로 보낸다(같은 세션 이어받기). 일괄 작업 중에는 단계가 깨지지 않게 '지금 보내기' 를 받지 않는다.
  //   claude -p 는 프롬프트 1건마다 프로세스 1개(입력 닫힘)라, 도는 중인 응답에 글을 끼워 넣을 수는 없다 → 대기열·중지 후 전송 두 가지로 처리.
  postQueue() { this.post({ type: 'pq', items: (this.pq || []).map(x => ({ qid: x.qid, text: x.text, at: x.at || 0 })), chain: (this.chainN || 0) > 0 }); }
  /** 2026-11-23 작업 중 입력 관련 판정 자료: 현재 화면 ID · 현재 AI 지시문 · 체인 이름 · 단계 이름 */
  relateCtx(id) { const c = this.chainCtx || {}; return { screens: [id, this.titleId, c.id].filter(Boolean), texts: [this.claudeProc ? this.curAsk : '', c.label, c.step].filter(Boolean) }; }
  /** 체인에서 지금 단계 뒤에 AI 단계가 남았는가 */
  chainAiLeft() { const c = this.chainCtx; return !!(c && Array.isArray(c.steps) && c.steps.slice(c.i + 1).some(st => st && (st.claude || st.claudeOf))); }
  enqueuePrompt(text, run, o = {}) {
    this.pq = this.pq || []; this.pqSeq = (this.pqSeq || 0) + 1; const qit = { qid: this.pqSeq, text, run, mk: o.mk || null, at: Date.now() }; // 2026-12-15 사용자 지시 '프롬프트 입력 후 실제 실행까지 대기 메세지와 대기 시간': 넣은 시각(대기 칸에 대기 N초) if (o.front) this.pq.unshift(qit); else this.pq.push(qit);
    this.post({ type: 'chat', role: 'meta', pend: 1, text: `⏳ 대기열에 넣음(${o.front ? '맨 앞' : `${this.pq.length}번째`}${o.why ? `, ${o.why}` : ''}). ${(this.chainN || 0) > 0 ? '일괄 작업' : '진행 중인 응답'}이 끝나면 자동으로 보냅니다: ${text.replace(/\s+/g, ' ').slice(0, 80)}` });
    this.postQueue();
  }
  drainQueue() {
    if (this.pq && this.pq.length && this.claudeProc && this.claudeBgOnly && this.claudeInject && !(this.chainN > 0)) { // 2026-12-03 VMA 보고 뒤 백그라운드 작업만 남음 = 대기열을 같은 프로세스에 바로 넣음
      const all = this.pq.splice(0); this.postQueue(); const txt = all.length > 1 ? freeMergeText(all.map(x => x.text)) : all[0].text;
      if (this.claudeInject(txt)) { this.post({ type: 'chat', role: 'meta', text: `▶ 대기열 ${all.length}건 전송. 백그라운드 작업은 기다리지 않음` }); return; }
      this.pq.unshift(...all); this.postQueue(); return;
    }
    if (!this.pq || !this.pq.length || this.claudeProc || (this.chainN || 0) > 0) return;
    if (this.free && this.pq.length > 1 && this.pq.every(x => x.mk)) { // 2026-12-03 사용자: VMA 추가 프롬프트 = 한 작업, 결론 한 번
      const all = this.pq.splice(0); this.postQueue(); const txt = freeMergeText(all.map(x => x.text));
      this.post({ type: 'chat', role: 'meta', text: `▶ 대기열 ${all.length}건을 한 요청으로 묶어 전송. 결론은 한 번에 보고` });
      try { all[0].mk(txt)(); } catch (e) { this.out('task', `대기열 전송 실패: ${e.message}\n`, 'bad'); } return;
    }
    const it = this.pq.shift(); this.postQueue();
    this.post({ type: 'chat', role: 'meta', text: `▶ 대기열 전송(남은 ${this.pq.length}건)` });
    try { it.run(); } catch (e) { this.out('task', `대기열 전송 실패: ${e.message}\n`, 'bad'); }
  }
  removeQueued(qid) { this.pq = (this.pq || []).filter(x => x.qid !== qid); this.postQueue(); }
  sendQueuedNow(qid) {
    const i = (this.pq || []).findIndex(x => x.qid === qid); if (i < 0) return;
    if ((this.chainN || 0) > 0) { this.post({ type: 'chat', role: 'meta', text: '⏸ 일괄 작업 중에는 지금 보내기를 할 수 없습니다. 작업이 끝나면 대기열 순서대로 자동 전송됩니다(바로 보내려면 ⏹ 중지 후 전송).' }); return; }
    const it = this.pq.splice(i, 1)[0]; this.pq.unshift(it); this.postQueue();
    if (!this.claudeProc) { this.drainQueue(); return; }
    // 2026-11-18: 응답 중인 Claude 의 입력이 열려 있으면 멈추지 않고 추가 지시로 넣는다
    if (this.claudeInject && this.claudeInject(it.text)) { this.pq.shift(); this.postQueue(); return; }
    // 입력이 이미 닫힘(보고를 끝내고 띄운 후속 작업만 도는 중 등) = 멈추지 않고 대기열 맨 앞에 둔다 — 중지하면 후속 작업 결과가 소실된다(종전 taskkill 경로 폐지)
    this.post({ type: 'chat', role: 'meta', text: '⏭ 지금 넣을 수 없음. AI Agent 가 보고를 끝내 입력이 닫혔습니다. 멈추지 않고 대기열 맨 앞에 두었다가 프로세스가 끝나면 바로 보냅니다(즉시 보내려면 ⏹ 중지 후 전송).' });
  }
  // 2026-11-20 작업 재개: 이 창 화면 ID 의 끊긴 체인 기록을 Console 위 띠로 보낸다(업무 작업 VMW 화면 포함)
  postResume() { try { if (this.headless || this.orch) return; const p = this.api.paths(); const id = this.free ? '' : (mirrorIdOf(this) || screenIdOf(this)); const items = this.free ? ledgerView(p, 'vma') : ledgerView(p, 'wb', id); /* 2026-11-20: 다시 로드 뒤 연 창은 titleId 없음 → 저장된 화면 ID · 2026-12-03 VMA 창 = VMA 기록 */ this.post({ type: 'resumeInfo', screen: id || '', items: items.slice(0, 5).map(r => ({ runId: r.runId, label: r.label, screen: r.screen || (r.free ? freeName() : ''), from: r.resumeFrom, of: r.steps, what: resumePlan(p, this.api, r).text, restart: resumePlan(p, this.api, r).restart, at: dfmt.fmtDT(r.interruptedAt || ''), job: r.job || '' })) }); } catch { /* 띠 없음 */ } }
  async runChain(p, item, id, harness, opts) {
    // 개선안 20261201090236_SELF_2(R319): 같은 체인·같은 화면이 시작 처리 중이거나 실행 중이면 다시 실행하지 않고 경고 1번. 작업 실행기(headless)는 busyElsewhere 대기가 맡음
    const ckey = `${(item && item.label) || ''}|${id || ''}`; let held = false;
    if (!this.headless) {
      const live = [...liveChains.values()].some(lv => lv && lv.evCh && lv.evCh.chainLabel === (item && item.label) && lv.evCh.screen === id);
      if (chainKeys.has(ckey) || live) { const why = `${(item && item.label) || '체인'}, ${id || '-'} 이미 실행 중이라 다시 실행하지 않음`; this.out('task', `⛔ ${why}\n`, 'warn'); try { vscode.window.showWarningMessage(`VibeManager ${why}`); } catch { } return; }
      chainKeys.add(ckey); held = true;
    }
    this.chainN = (this.chainN || 0) + 1; this.postQueue();
    try { return await this._runChain(p, item, id, harness, opts); }
    finally { if (held) chainKeys.delete(ckey); this.chainN--; this.chainCtx = null; if (this.chainN <= 0 && this._lv) this._lv.view = null; this.updateBusy(); /* R312: 예외로 끝난 체인도 실행 표시를 끔 */ if ((this.chainN || 0) === 0 && this.chainNotes && this.chainNotes.length) { const left = this.chainNotes.splice(0); for (const n of left.reverse()) this.enqueuePrompt(n.text, n.run, { front: true, why: '일괄 작업 안에서 반영할 AI 단계가 남지 않음' }); } this._progHook = null; this._onSession = null; this.postQueue(); setTimeout(() => this.drainQueue(), 500); this.postResume(); }
  }
  async _runChain(p, item, id, harness, opts) {
    // 개선안 20261205162000_SELF(20261203133840_SELF): AS-IS 없는 프로젝트 = requiresAsis 단계를 창 체인에서도 뺌(창 없이 실행 chain-runner 와 같은 방식). 다 빠지면 해당없음으로 멈춤
    { const cr = require('./chain-runner'); if (!cr.projectHasAsis(p.root)) { const dr = cr.dropAsisSteps(item.steps, this.api.findTask); if (dr.dropped.length) {
      if (!dr.steps.length) { this.lastBlock = cr.ASIS_NA; this.out('task', `⏭ ${item.label} · ${id}: ${cr.ASIS_NA}\n`, 'warn'); evt(p, 'chain.block', { screen: id, chain: item.chainId || '', why: 'noAsis', job: this.jobId || '' }); return; }
      this.out('task', `⏭ ${cr.ASIS_NA}: ${dr.dropped.join(', ')} 단계 건너뜀\n`, 'warn'); item = Object.assign({}, item, { steps: dr.steps, asisDropped: true }); } } }
    const asisDropped = item.asisDropped === true; // 개선안 20261205191702_SELF: AS-IS 단계 뺌 여부. 창 없는 실행은 chain-runner 가 뺀 뒤 표시해 넘김
    const steps = (item.steps || []).slice(); const baseSig = chainSig(item.steps || []); const resume = opts && opts.resume ? opts.resume : null; // 2026-11-20: 사본(반복 묶음이 회차를 덧붙임) · 지문은 정의 기준
    if (!id) { this.out('task', `체인 '${item.label}' 은 화면 ID 가 필요합니다\n`, 'bad'); return; }
    if (!steps.length) { this.out('task', `체인 '${item.label}' 에 steps 가 없습니다 (quick.json)\n`, 'bad'); return; }
    if (isGenChain(item) && dbModeBlock(p, `${item.label} · ${id}`, t => this.out('task', t, 'bad'))) return; // 2026-11-12: DB MODE = 일괄 생성 체인 차단
    if (item.newScreen && !(await this.confirmExistingPage(p, id, `🚀 ${item.label}`))) return; // 1.9.14: 첫 단계 전에 판정(파싱·Agent 를 돌린 뒤 멈추지 않게)
    const all = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items);
    if (resume && resume.sig !== baseSig) { const asisChg = typeof resume.asisDropped === 'boolean' && resume.asisDropped !== asisDropped; // 값이 없는 옛 기록 = 종전 문구
      this.lastBlock = `체인 정의가 끊길 때와 달라 재개할 수 없음(${asisChg ? '프로젝트 AS-IS 유무가 끊길 때와 다름' : 'quick.json 단계가 바뀜'}). 처음부터 실행하세요`;this.out('task', `⛔ ${item.label} · ${id}: ${this.lastBlock}\n`, 'bad'); return; }
    if (resume && resume.failedAt) { let mx = 2; try { mx = require('./orch-ledger').rerunMax(p.root); } catch { /* 설정 읽기 실패 = 기본 2 */ } // 개선안 20261202043220_VISION: 실패 단계부터 이어서 실행 = 재수행 한도(orch.rerunMax) 공용
      if ((Number(resume.resumeN) || 0) >= mx) { this.lastBlock = `실패 단계부터 이어서 실행한 횟수 ${Number(resume.resumeN) || 0}번이 재수행 한도 ${mx}번에 닿아 이어서 실행하지 않음. 처음부터 다시 실행하세요`; this.out('task', `⛔ ${item.label} · ${id}: ${this.lastBlock}\n`, 'bad'); evt(p, 'chain.block', { screen: id, chain: item.chainId || '', why: 'resumeLimit', resumeN: Number(resume.resumeN) || 0, max: mx, job: this.jobId || '' }); return; } }
    { const meas = steps.some(st => { const t = st.task && this.api.findTask(st.task); return !!(t && MEASURE_RE.test(`${t.script || ''} ${(t.args || []).join(' ')}`)); }); const pend = meas ? planPending(p.root) : []; // R230: 계획 구현 항목이 남았으면 측정 체인을 시작하지 않음
      if (pend.length) { this.lastBlock = `계획 구현 항목 ${pend.length}건 남음(${pend.slice(0, 6).join(', ')}${pend.length > 6 ? ' 외' : ''}). 구현을 끝내고 plan_state.py done 으로 표시한 뒤 측정`; this.out('task', `⛔ ${item.label} · ${id}: ${this.lastBlock}\n`, 'bad'); evt(p, 'chain.block', { screen: id, chain: item.chainId || '', why: 'plan', pending: pend.length, job: this.jobId || '' }); return; } }
    runStarted(taskRunKey('chain', id));
    // 개선안 20261201090236_SELF_2(R319): 시작 알림은 차단 검사(화면 ID, 단계, DB MODE, 재개 정의, 계획 항목)를 지난 뒤 1번만(업무 메뉴, Batch Run 알림을 여기로 옮김)
    if (!this.headless) { try { vscode.window.showInformationMessage(resume ? `VibeManager ↻ ${item.label}, ${id} 작업 재개 ${resume.resumeFrom || 1}단계부터 (Console 탭 Flow 보드에서 진행 확인)` : `VibeManager 🚀 ${item.label}, ${id} 시작 (Console 탭 Flow 보드에서 진행 확인)`); } catch { } }
    const t0 = Date.now(); const res = []; let stopped = false; const fresh0 = resume && resume.t0 ? resume.t0 : t0; const resumeIdx = resume ? Math.max(0, (resume.resumeFrom || 1) - 1) : 0; // 재개 = 원래 체인 시작 시각 기준으로 '이번 실행 결과' 판정
    let chHist = null; try { chHist = history.begin(Object.assign({}, p, { pageDirOf: this.api.pageDirOf }), id, `chain_${item.chainId || 'run'}`, item.label, 'none', { source: 'menu', label: item.label, text: steps.map((st, k) => `${k + 1}. ${st.title || st.task || st.claudeOf || ''}`).join('\n'), job: this.jobId || '', win: this.free ? 'vma' : 'vmu' }); } catch { } this._chainHist = chHist; this.recBegin(chHist); // 2026-11-24 체인 단계 Console 로그를 체인 이력에도 연결 + Console 녹화
    const genDir = path.join(p.genDir, id); try { fs.mkdirSync(genDir, { recursive: true }); } catch { }
    const mdPath = path.join(genDir, 'FULLRUN.md');
    const nameOf = st => st.title || (st.task ? `${st.task} ${(this.api.findTask(st.task) || {}).title || ''}`.trim() : (st.claudeOf || 'AI Agent'));
    // 2026-11-19 사용자: 조건부 단계(ifJsonGt · ifPrevRan — CheckList 의 검증 보완·재수행 회차)는 처음 STEP 수에 넣지 않고 실행 조건이 맞을 때 보드에 추가한다.
    //   번호·총 STEP 수 = 보드에 올라간 단계 기준(shown) · 조건이 안 맞아 건너뛴 조건부 단계는 번호 없이 로그 한 줄만 남긴다
    const isCond = st => !!(st.ifJsonGt || st.ifPrevRan || st.ifLoopRan || st.askUser || st.loop || st.late); // askUser = 사용자 승인 때만 실행(2026-11-19) · loop = 반복 묶음 · late = 반복 뒤 끝 단계(2026-11-20, 실행할 때 보드에 올림)
    const condN = steps.filter(isCond).length;
    const shown = new Set(steps.map((st, k) => (isCond(st) ? -1 : k)).filter(k => k >= 0));
    const shownN = () => shown.size;
    const pos = k => [...shown].filter(x => x <= k).length;
    let fid = 0;
    const addStep = k => { if (shown.has(k)) return; shown.add(k); const st = steps[k]; this.post({ type: 'fb', state: 'add', id: fid, step: { no: k + 1, name: nameOf(st), kind: st.task ? 'task' : 'claude', optional: !!st.optional } }); };
    // 개선안 20261130233510_VISION: 건너뛴 단계. 보드에 올라간 단계면 SKIP 과 이유(note)를 보내고, 보드에 없는 조건부 단계는 결과 기록만 남긴다
    const skipStep = (k, name, note) => { res.push({ no: k + 1, name, status: 'SKIP', code: null, sec: 0, note }); if (shown.has(k)) this.post({ type: 'fb', state: 'step', id: fid, no: k + 1, status: 'SKIP', note }); this.updateBusy(); };
    let vdt = null; // 개선안 20261130233510_VISION_2: 체인이 끝날 때만 채움
    const writeMd = (final) => {
      const stamp = history.nowLocal ? dfmt.fmtDT(history.nowLocal()) : new Date().toISOString();
      const fail = res.find(r => r.status === 'FAIL' || r.status === 'CANCEL'); const warn = res.some(r => r.status === 'WARN');
      const holdM = res.filter(r => r.status === 'HOLD').length; // 2026-10-26: 사람 확인 단계가 있으면 '전부 완료' 가 아니다
      const head = !final ? '⏳ 진행 중' : fail ? `✖ ${pos(fail.no - 1)}단계에서 중단 (${fail.name})` : /* 개선안 20261202043221_VISION: 화면 표의 번호(pos) · fail.no 는 기록 번호라 쓰지 않음 */ holdM ? `⏸ 사람 확인 필요 ${holdM}단계(Doc/e2e/_human_review.md)` : warn ? '경고 포함 완료' : '전부 완료';
      const rows = steps.map((st, i) => { if (!shown.has(i)) return null; const r = res[i]; return `| ${pos(i)} | ${nameOf(st)}${st.optional ? ' (선택)' : ''}${r && r.repairs ? ` (수선 ${r.repairs}회)` : ''}${r && r.note ? ` — ${String(r.note).replace(/\|/g, '/')}` : ''} | ${r ? r.status : 'NOT_RUN'} | ${r && r.code != null ? r.code : '-'} | ${r ? r.sec + 's' : '-'} |`; }).filter(Boolean);
      // 개선안 20261130215842_VISION: 제목 = 상태와 단계명, 원인 줄 = 표에 1번, 엔진 점검 차단의 다음 할 일 = 검사 이름과 원인 앞 120자
      const gw = fail ? /엔진 점검 차단: (\S+) (.*)/.exec(String(fail.why || '')) : null;
      // 개선안 20261202141409_VISION_2: 판정 줄의 다음 행동이 링크(vdt.file)를 채우면 아래쪽 다음 할 일 줄은 쓰지 않음(다음 행동 1줄)
      const next = final && vdt && (vdt.file || vdt.stale) ? '' : gw ? `다음 할 일: 엔진 점검 ${gw[1]}: ${gw[2].slice(0, 120)}` : fail && final && lvRef.failKeep === fail.no - 1 ? `다음 할 일: ${pos(fail.no - 1)}단계 '${fail.name}' 의 원인을 Task Log 에서 확인하고 고친 뒤 VMW 화면 카드의 [이어서 실행] 버튼으로 이 단계부터 실행합니다. 앞 단계는 이전 실행 결과를 씁니다. 처음부터 다시 하려면 이 체인을 다시 누릅니다.` : fail ? `다음 할 일: ${pos(fail.no - 1)}단계 '${fail.name}' 의 원인을 Task Log 에서 확인하고 그 단계 메뉴를 다시 실행 → 이후 단계는 이 체인을 다시 누르면 처음부터(완료 단계는 각 도구가 보존/건너뜀) 진행됩니다.` : (final && !vdt ? '다음 할 일: Status 탭의 단계·E2E 타일과 Doc/gen/' + id + '/PIPELINE.md · Doc/e2e/results/_summary.md 확인' : '');
      const vl = final && vdt ? [vdt.text, '', `다음: ${vdt.file ? mdLink(p.root, genDir, vdt.file, vdt.next) : vdt.next}`, '', ...(vdt.docs.length ? [`산출물: ${vdt.docs.map(f => mdLink(p.root, genDir, f)).join(', ')}`, ''] : [])] : [];
      const md = [`# FULLRUN ${id} — ${stamp} ${head}`, '', ...vl, `체인: ${item.label} · 총 ${Math.round((Date.now() - t0) / 1000)}s`, '', '| # | 단계 | 결과 | exit | 소요 |', '|---|---|---|---|---|', ...rows, '', next, ''].join('\n');
      try { fs.writeFileSync(mdPath, md, 'utf8'); } catch { }
    };
    // 1.8.9: Flow 보드 — Console 탭(2026-11-13 Claude → Console 이름 변경)에 체인 전체(Step 수·현재 Step·진행바)와 Step 별 상태 카드. 작업 출력은 Task Log 에 그대로 남고 카드에는 최근 줄만
    fid = ++flowSeq; try { this.panel.reveal(undefined, true); this.post({ type: 'showTab', tab: 'chat', auto: true }); } catch { }
    this.post({ type: 'fb', state: 'start', id: fid, runId: `${id}_${t0}`, title: item.label, screen: id, steps: steps.map((st, i) => ({ no: i + 1, name: nameOf(st), kind: st.task ? 'task' : 'claude', optional: !!st.optional })).filter((_, i) => shown.has(i)), md: `Doc/gen/${id}/FULLRUN.md` }); // runId = 아래 evCh.runId(웹뷰 보고 tab wb 용 · 개선안 20261121001943_SELF)
    this.out('task', `\n🚀 체인 시작: ${item.label} · ${id} · ${shownN()}단계${condN ? ` (조건이 맞으면 최대 ${condN}단계 추가)` : ''}\n`, 'cmd');
    this.api.record(`chain:${item.chainId || item.label}`, id);
    // 2026-11-19 VMO P1: 체인·단계 사건 기록. actor = 그 단계를 실행한 주체(script | claude)
    const evCh = { wb: this.inst, win: this.free ? 'vma' : '', title: this.free ? freeLabel(this) : '', screen: id, chain: item.chainId || '', chainLabel: item.label, runId: `${id}_${t0}`, job: this.jobId || '' };
    this.lastRun = null; // P7: 실행 결과 요약(창 없는 실행기가 읽는다) — 체인이 끝나면 채운다
    const actorOf = st => (st.task ? 'script' : 'claude');
    evt(p, 'chain.start', Object.assign({ steps: steps.length, shown: shownN(), cond: condN, plan: steps.map((st, k) => ({ no: k + 1, task: st.task || '', actor: actorOf(st), cond: isCond(st) })) }, evCh));
    const lvRef = { p, evCh, t0, wb: this }; liveChains.set(evCh.runId, lvRef); this._lv = lvRef; this.stopReq = 0; this.stopBy = ''; // 중지 표시·중지 주체는 체인마다 새로 시작
    lvRef.view = () => ({ label: item.label, done: res.filter((r, k) => shown.has(k) && /^(OK|WARN|HOLD|SKIP)$/.test(r.status)).length, total: shownN(), step: lvRef.stepNow || '' }); this.updateBusy(); // R312: 체인 시작부터 실행 표시
    lvRef.prog = { runId: evCh.runId, screen: id, chainId: item.chainId || '', label: item.label, kind: item.kind || 'chain', wb: this.inst, job: this.jobId || '', t0: fresh0, startedAt: history.nowLocal ? history.nowLocal(new Date(t0)) : '', steps: steps.length, sig: baseSig, asisDropped, res: [], shown: [], cur: resumeIdx, harness: harness !== false, ownerPid: process.pid, updatedMs: Date.now(), resumedFrom: resume ? resume.runId : '' };
    if (resume) lvRef.prog.resumeN = (Number(resume.resumeN) || 0) + (resume.failedAt ? 1 : 0); // 개선안 20261202043220_VISION: 실패 단계부터 이어서 실행한 횟수
    if (resume) progDel(p, resume.runId, 'resume'); // 개선안 20261214160357_SELF: 정리가 비동기라 옛 재개 기록을 먼저 지움(조회 중 창을 다시 로드하면 재개 기록이 2개 남는 것 방지)
    if (resume) { lvRef.prog.pids = (resume.pids || []).slice(-6); const rp = await reapOrphans(p, resume); lvRef.prog.pids = []; if (rp.length) this.out('task', `⏹ 끊긴 실행이 남긴 프로세스 ${rp.length}개 종료(${rp.map(x => `${x.name} ${x.pid}`).join(', ').slice(0, 300)}) · 시험 데이터 잠금 대기 방지\n`, 'warn'); }
    if (resume) { this.out('task', resume.failedAt ? `↻ 실패 단계부터 이어서 실행: ${resume.resumeFrom}단계부터(실패 시각 ${resume.failedAt} · 앞 단계 ${resumeIdx}개는 이전 실행 결과 사용 · 이어서 실행 ${lvRef.prog.resumeN}번째)\n` : `↻ 작업 재개: ${resume.resumeFrom}단계부터(끊긴 시각 ${resume.interruptedAt || '-'} · 앞 단계 ${resumeIdx}개는 이전 실행 결과 사용)\n`, 'warn'); }
    // 2026-11-20 반복 묶음(사용자 지시 'CheckList 한 번 실행에서 미검증이 없어질 때까지'): quick.json 체인 loops { <묶음>: { while: { file, key, gt }, max } } + 단계 loop: '<묶음>'.
    //   회차 첫 단계에서 조건(JSON 값 > gt · 파일이 이번 체인에서 쓰였고 직전 회차 뒤 갱신됨)을 한 번 보고, 참이면 그 회차를 실행하면서 다음 회차 단계를 바로 뒤에 덧붙인다.
    //   거짓이면 그 회차 단계를 모두 건너뛰고 더 덧붙이지 않는다(반복 끝). max 0 또는 없음 = 회차 상한 없음(끝은 조건이 정함 · unverified_triage.json continue = 처리 대상이 남고 줄어드는 동안)
    const loops = item.loops || {}; const loopSt = {};
    const roundIdx = (g, rd) => steps.map((x, k) => (x.loop === g && (x._round || 1) === rd ? k : -1)).filter(k => k >= 0);
    const addRound = (g, rd) => {
      if (roundIdx(g, rd + 1).length) return; const idx = roundIdx(g, rd); if (!idx.length) return; const at = idx[idx.length - 1] + 1;
      const clones = (item.steps || []).filter(x => x.loop === g).map(x => Object.assign({}, x, { _round: rd + 1, title: `${x.title || nameOf(x)} · ${rd + 1}회차` }));
      steps.splice(at, 0, ...clones); const sh = [...shown].map(k => (k >= at ? k + clones.length : k)); shown.clear(); sh.forEach(k => shown.add(k));
      (loopSt[g] || (loopSt[g] = { rounds: 1, go: {} })).rounds = rd + 1;
    };
    if (resume && resume.loopRounds) for (const [g, n] of Object.entries(resume.loopRounds)) { loopSt[g] = { rounds: 1, go: {} }; for (let r = 1; r < Number(n); r++) addRound(g, r); } // 재개: 끊길 때의 회차 수만큼 다시 펼쳐 단계 번호를 맞춤
    if (Object.keys(loopSt).length) lvRef.prog.loopRounds = Object.fromEntries(Object.entries(loopSt).map(([k, x]) => [k, x.rounds]));
    // 2026-11-20 사용자 지시 '작업재개 시 전체 단계를 보여주고 이전단계 이후 부터의 현재 단계를': 재개 = 회차를 다시 펼친 뒤 전체 단계 수와 앞 단계의 이전 실행 결과를 사건으로(VMO 실행 카드가 앞 단계를 채움)
    if (resume) evt(p, 'chain.resume', Object.assign({ steps: steps.length, resumeFrom: resumeIdx + 1, resumedFrom: resume.runId, interruptedAt: resume.interruptedAt || '', carried: (resume.res || []).slice(0, resumeIdx).map((r, k) => ({ no: k + 1, status: (r && r.status) || 'SKIP', actor: (r && r.actor) || actorOf(steps[k] || {}) })) }, evCh));
    for (let i = 0; i < steps.length; i++) {
      let st = steps[i]; let name = nameOf(st); const no = i + 1;
      if (resume && i < resumeIdx) { const r0 = (resume.res || [])[i] || { no, name, status: 'SKIP', code: null, sec: 0 }; res.push(Object.assign({}, r0, { note: [r0.note, '이전 실행 결과(재개)'].filter(Boolean).join(' · ') })); if ((resume.shown || []).includes(i)) addStep(i); if (shown.has(i)) this.post({ type: 'fb', state: 'step', id: fid, no, status: r0.status, note: r0.status === 'SKIP' ? (r0.note || '') : '' }); continue; }
      if (stopped || this.stopReq) { stopped = true; res.push({ no, name, status: 'NOT_RUN', code: null, sec: 0 }); if (shown.has(i)) this.post({ type: 'fb', state: 'step', id: fid, no, status: 'NOT_RUN' }); continue; }
      if (st.loop) {
        const g = st.loop; const rd = st._round || 1; const L = loops[g] || {}; const ls = loopSt[g] || (loopSt[g] = { rounds: 1, go: {} });
        if (ls.go[rd] === undefined) {
          const c = Object.assign({}, L.while || {}, rd === 1 && L.first ? L.first : {}); /* first = 1회차만 다른 키(처리 대상이 있으면 시작) */ const fp = substQ(c.file, Object.assign({}, p, { id })); let v = null, mt = 0;
          let jo = null; try { mt = fs.statSync(fp).mtimeMs; jo = JSON.parse(fs.readFileSync(fp, 'utf8')); v = String(c.key || '').split('.').reduce((o, k) => (o == null ? o : o[k]), jo); } catch { /* 파일 없음 = 조건 거짓 */ }
          const fresh = mt >= fresh0 - 1000 && (rd === 1 || !ls.mt || mt > ls.mt);
          const go = fresh && typeof v === 'number' && v > Number(c.gt || 0);
          ls.go[rd] = go; ls.why = !fresh ? (mt < fresh0 - 1000 ? '이번 실행의 분류 결과 없음' : '직전 회차가 분류 결과를 갱신하지 않음') : `${c.key} = ${v}`; ls.mt = mt;
          if (go && !(Number(L.max) > 0 && rd >= Number(L.max))) addRound(g, rd);
          // 2026-11-20 사용자 지시 'CheckList 작업 시 검사기 보완에 미검증 건수 표기': 회차를 시작할 때 이번 분류 결과(unverified_triage.json, 이번 측정이 갱신한 파일만 = fresh 확인됨)의 미검증·처리 대상 건수를 그 회차 단계 이름에 붙인다
          // 개선안 20261201112955_SELF_2(규칙 R325 · 2026-11-25 사용자 지시 '41을 처리했는데 103건으로 표기되는 이유'): 처리 대상 뒤에 담당 결정, 집계 건수를 붙이고(결정 = after.decide + 사람 확인 human · flow-panel.js triageSplit 과 같은 셈)
          //   앞 회차보다 늘었으면(unverified_resolve.py added) 회차 판단 줄과 chain.unv 사건에 늘어난 행 수와 사유를 적는다. 분류 파일에 나눈 값이 없으면(옛 판) 붙이지 않는다
          const ua = (jo && jo.after) || {}; const uN = v => (Array.isArray(v) ? v.length : Number(v) || 0);
          const uSplit = jo && (ua.decide != null || ua.aggregate != null || ua.human != null || jo.human != null) ? { decide: uN(ua.decide) + uN(ua.human != null ? ua.human : jo.human), aggregate: uN(ua.aggregate) } : null;
          const uAdd = jo && jo.added && typeof jo.added === 'object' && Number(jo.added.delta) > 0 ? jo.added : null;
          const uBy = o => Object.entries(o || {}).map(([k, v]) => `${k} ${v}`).join(', ') || '-';
          const uTxt = `미검증 ${ua.total}건 · 처리 대상 ${typeof (jo && jo.actionable) === 'number' ? jo.actionable : ua.actionable}건${uSplit ? ` · 결정 ${uSplit.decide}건 · 집계 ${uSplit.aggregate}건` : ''}`;
          const ucnt = go && jo && jo.after && typeof jo.after.total === 'number' ? uTxt : '';
          if (ucnt) for (const k of roundIdx(g, rd)) steps[k] = Object.assign({}, steps[k], { title: `${nameOf(steps[k])} · ${ucnt}` });
          // 개선안 20261202043221_VISION_2: 반복 조건 파일이 해소 원장(unverified_worklist.json · after 없음, open, closed, total 숫자)이면 열린 행, 닫힘, 전체를 회차 판단 줄과 chain.unv 사건에 적음
          const wlN = jo && !jo.after && ['open', 'closed', 'total'].every(k => typeof jo[k] === 'number') ? jo : null; const wlTxt = wlN ? `해소 원장 열린 행 ${wlN.open}건, 닫힘 ${wlN.closed}건, 전체 ${wlN.total}건` : '';
          const ucntLog = fresh && jo && jo.after && typeof jo.after.total === 'number' ? `${uTxt}${uAdd ? ` · 앞 회차 ${uAdd.prev_total}건보다 ${uAdd.delta}건 늘어남(새 행 ${uAdd.rows}건, 사유 ${uBy(uAdd.by_reason)}, 유형 ${uBy(uAdd.by_class)})` : ''}` : fresh && wlTxt ? wlTxt : ''; // 2026-11-20 VMW 카드(job-runner 가 이 줄을 읽음) · 반복 끝 회차도 마지막 건수 표시
          if (fresh && wlN) evt(p, 'chain.unv', Object.assign({ round: rd, go: !!go, total: wlN.open, actionable: wlN.open, human: 0, unvAt: jo.at || '', wl: { open: wlN.open, closed: wlN.closed, total: wlN.total } }, evCh));
          // 2026-11-20 사용자 지시 'VMO 에도 미검증 건수 표기': 이번 측정이 갱신한 분류 결과만(fresh) 사건으로 → orch-state 체인 스냅샷 unv → VMO 실행 카드
          if (fresh && jo && jo.after && typeof jo.after.total === 'number') evt(p, 'chain.unv', Object.assign({ round: rd, go: !!go, total: jo.after.total, actionable: typeof jo.actionable === 'number' ? jo.actionable : (jo.after.actionable || 0), human: typeof jo.human === 'number' ? jo.human : 0, unvAt: jo.at || '' }, uSplit || {}, uAdd ? { added: { prev: Number(uAdd.prev_total) || 0, delta: Number(uAdd.delta) || 0, rows: Number(uAdd.rows) || 0, byReason: uAdd.by_reason || {}, byClass: uAdd.by_class || {}, byActor: uAdd.by_actor || {} } } : {}, evCh)); // 개선안 20261201065648_REVIEW_3: 분류 파일 측정 시각은 unvAt(사건 at 은 기록 시각)
          this.out('task', `\n↻ 반복 ${rd}회차 ${go ? '진행' : '없음(반복 끝)'}: ${ls.why}${ucntLog ? ` · ${ucntLog}` : ''}\n`, go ? 'warn' : '');
          lvRef.prog.loopRounds = Object.fromEntries(Object.entries(loopSt).map(([k, x]) => [k, x.rounds]));
        }
        st = steps[i]; name = nameOf(st); // 회차 단계 이름에 미검증 건수가 붙었으면 다시 읽음
        if (!ls.go[rd]) { skipStep(i, name, `반복 끝(${ls.why})`); continue; }
        if (!st.ifJsonGt && !st.ifPrevRan && !st.askUser) addStep(i);
      }
      if (st.late) addStep(i);
      if (st.ifMissing) { // 2026-10-22: 자료가 이미 있으면 이 단계는 건너뛴다(문서 생성 체인의 선행 분석 등)
        const why = missingInput(p, st.ifMissing, id);
        if (!why) { skipStep(i, name, '자료 있음'); this.out('task', `\n⏭ [${pos(i)}/${shownN()}] ${name}: 자료 있음, 건너뜀\n`, ''); writeMd(false); continue; }
        this.out('task', `\nℹ [${pos(i)}/${shownN()}] ${name}: 자료 부족(${why}) → 실행\n`, 'warn');
      }
      if (st.ifExists) { // 2026-11-14: 입력 자료가 있어야 실행하는 단계(저장 시나리오 정의·TO-BE 호출 기록) — 없으면 SKIP 하고 사유를 남긴다
        const why = missingInput(p, st.ifExists, id);
        if (why) { skipStep(i, name, why); this.out('task', `\n⏭ [${pos(i)}/${shownN()}] ${name} — ${why}, 건너뜀\n`, ''); writeMd(false); continue; }
      }
      if (st.ifJsonGt) { // 2026-11-18: JSON 값이 기준보다 클 때만 실행(예 미검증 처리 대상 actionable > 0 → 🧪 검증 보완) · 파일이 없거나 이번 체인 전 파일이면 SKIP
        const c = st.ifJsonGt; const fp = substQ(c.file, Object.assign({}, p, { id })); let v = null, fresh = false;
        try { fresh = fs.statSync(fp).mtimeMs >= fresh0 - 1000; v = String(c.key || '').split('.').reduce((o, k) => (o == null ? o : o[k]), JSON.parse(fs.readFileSync(fp, 'utf8'))); } catch { }
        const go = fresh && typeof v === 'number' && v > Number(c.gt || 0);
        if (!go) { const why = !fresh ? `${path.relative(p.root, fp)} 이번 실행 결과 없음` : (c.skipNote ? `${c.skipNote}(${c.key} = ${v})` : `${c.key} = ${v}`); skipStep(i, name, why); this.out('task', `\n⏭ 추가 단계 없음 · ${name}: ${why}\n`, ''); writeMd(false); continue; }
        if (!st.askUser) addStep(i); this.out('task', `\nℹ [${pos(i)}/${shownN()}] ${name}: ${c.key} = ${v} → 단계 추가·실행\n`, 'warn');
      }
      if (st.ifPrevRan) { // 2026-11-18: 바로 앞 단계가 건너뜀(SKIP)이 아닐 때만 실행 — 검증 보완을 안 했으면 CheckList 재수행도 안 한다
        const pr = res[i - 1];
        if (!pr || pr.status === 'SKIP' || pr.status === 'NOT_RUN') { const why = st.skipNote || `앞 단계 ${i} ${pr ? pr.status : '없음'}`; skipStep(i, name, why); this.out('task', `\n⏭ 추가 단계 없음 · ${name}: ${why}\n`, ''); writeMd(false); continue; }
        if (!st.askUser) addStep(i);
      }
      if (st.ifLoopRan) { // 2026-11-25: 반복 묶음이 1회차라도 실행됐을 때만(🔎 CheckList 재검증 = 미검증 해소 반복이 끝난 뒤 1회)
        const g = st.ifLoopRan; const ran = !!(loopSt[g] && loopSt[g].go && loopSt[g].go[1]);
        if (!ran) { const why = st.skipNote || `반복 ${g} 실행 안 함`; skipStep(i, name, why); this.out('task', `\n⏭ 추가 단계 없음 · ${name}: ${why}\n`, ''); writeMd(false); continue; }
        if (!st.askUser) addStep(i);
      }
      if (st.askUser) { // 2026-11-19 사용자: 메뉴에서 직접 실행한 🧪 미검증 해소는 보완까지만 — CheckList 재수행은 사용자가 승인할 때만(창 닫기·취소 = 실행 안 함)
        const yes = st.askYes || '실행'; let ans;
        // P7: 창 없는 실행기(업무 작업)는 시작할 때 받은 답(autoAnswer)을 전 화면에 쓴다 — 화면마다 확인 창을 띄우지 않는다. 답이 없으면 실행 안 함
        if (this.headless) ans = this.autoAnswer === true ? yes : undefined;
        else { const w0 = chainWait(this, '사용자 승인 대기'); try { ans = await vscode.window.showInformationMessage(substQ(st.askUser, { root: p.root, id }), { modal: true }, yes); } catch { ans = undefined; } finally { chainWait(this, w0); } }
        if (ans !== yes) { const why = '사용자 승인 안 함'; skipStep(i, name, why); this.out('task', `\n⏭ 추가 단계 없음 · ${name}: ${why}\n`, ''); writeMd(false); continue; }
        addStep(i); this.out('task', `\nℹ [${pos(i)}/${shownN()}] ${name}: 사용자 승인 → 단계 추가·실행\n`, 'warn');
      }
      if (st.ifOk) { // 2026-11-14: 앞 단계(작업 id)가 OK 일 때만 실행 — 저장 연습이 통과해야 저장 실행
        const di = steps.findIndex((x, k) => k < i && x.task === st.ifOk);
        if (di >= 0 && res[di] && res[di].status !== 'OK') {
          const why = `앞 단계 ${di + 1} ${res[di].status}`;
          skipStep(i, name, why);
          this.out('task', `\n⏭ [${pos(i)}/${shownN()}] ${name} — ${why}, 건너뜀\n`, 'warn'); writeMd(false); continue;
        }
      }
      { // 2026-10-22: CRUD(S7.crud) 가 OK 가 아니면(실패·경고) 권한별 CRUD(S7.authcrud) 는 SKIP 하고 다음 단계로
        const mk = /^S7\.(\w+)$/.exec(st.task || ''); const dep = mk && E2E_DEPENDS[mk[1]];
        const di = dep ? steps.findIndex((x, k) => k < i && x.task === `S7.${dep}`) : -1;
        if (di >= 0 && res[di] && res[di].status !== 'OK') {
          skipStep(i, name, `${dep} ${res[di].status} → 실행 안 함`);
          this.out('task', `\n⏭ [${pos(i)}/${shownN()}] ${name} — SKIP (${dep} ${res[di].status})\n`, 'warn'); writeMd(false); continue;
        }
      }
      // 1.9.37: DB MODE 는 FE 를 만들지 않으므로 페이지가 없는 화면의 E2E 는 실행할 대상이 없다(CheckList 단계는 건너뛰지 않는다)
      if (/^S7\./.test(st.task || '') && workMode(p).db) {
        const pd = this.api.pageDirOf(id);
        if (!pd || !fs.existsSync(pd)) { skipStep(i, name, 'DB MODE · FE 페이지 없음'); this.out('task', `\n⏭ [${pos(i)}/${shownN()}] ${name}: DB MODE · FE 페이지 없음, 건너뜀\n`, 'warn'); writeMd(false); continue; }
      }
      this.out('task', `\n── [${pos(i)}/${shownN()}] ${name}\n`, 'cmd'); const s0 = Date.now(); const sw0 = this._waitMs || 0; let code = null, cancelled = false;
      this.post({ type: 'fb', state: 'step', id: fid, no, status: 'RUN' }); lvRef.stepNow = name; this.updateBusy();
      evt(p, 'step.start', Object.assign({ no, name, task: st.task || '', actor: actorOf(st) }, evCh));
      // 2026-11-20 단계 안 재개: 끊긴 단계면 기록의 sub(세부 진행 · 수선 회차 · AI 세션)를 이어받는다
      const rsub = resume && i === resumeIdx && !lvRef.resumedStep ? Object.assign({}, resume.sub || {}) : null; if (rsub) lvRef.resumedStep = true;
      const sub = rsub ? Object.assign({}, rsub) : {}; let resumeOnce = !!(rsub && !rsub.round && !resume.failedAt); /* 개선안 20261202043220_VISION: 실패 단계는 단계 처음부터(단계 안 재개 신호 없음) */ const useResume = () => { const u = resumeOnce; resumeOnce = false; return u; };
      if (rsub) this.out('task', `↻ 작업 재개: ${resumePlan(p, this.api, Object.assign({}, resume, { cur: i, curActor: actorOf(st), curTask: st.task || '', curName: name, sub: rsub })).text}\n`, 'warn');
      this.chainCtx = { id, label: item.label, step: name, i, steps }; // 2026-11-23 작업 중 입력 관련 판정 · 남은 AI 단계 판단
      Object.assign(lvRef.prog, { cur: i, curActor: actorOf(st), curTask: st.task || '', curName: name, curArgs: Array.isArray(st.args) ? st.args.map(String) : [], sub, res: res.map((r, k) => ({ no: r.no, name: r.name, status: r.status, code: r.code, sec: r.sec, note: r.note || '', actor: actorOf(steps[k] || {}), task: (steps[k] || {}).task || '' })), shown: [...shown], updatedMs: Date.now() }); progWrite(p, lvRef.prog); // actor · cur
      const flushSub = force => { if (!force && Date.now() - (lvRef.subMs || 0) < 10000) return; lvRef.subMs = Date.now(); lvRef.prog.updatedMs = Date.now(); progWrite(p, lvRef.prog); };
      { const pgS = {}; const jrm = require('./job-runner'); this._progHook = ln => { const im = /^\[VM_INNER\] (\w+) run_id=(\S+)/.exec(String(ln)); if (im) { sub.inner = { tool: im[1], runId: im[2] }; flushSub(true); return; } /* 재개 원장: 단계 안 재개 지점 참조(측정 도구 실행 ID) */ if (jrm.parseProg(pgS, ln)) { sub.prog = jrm.progText(pgS); flushSub(false); } }; } // 진행 줄 → 세부 진행(10초 간격 기록)
      this._onSession = sid => { sub.session = sid; flushSub(true); }; // AI 세션 확정 → 즉시 기록Actor = 끊길 때 abortCounts 가 센다
      const kind = st.task ? String(st.task).split('.').pop() : '';
      // 단계 1회 실행(작업 또는 Claude) + verify — 1.9.7: 수선 뒤 재실행을 위해 함수로 분리
      let failFrom = null; let okCodeNote = ''; let failWhy = ''; // 2026-11-04: 실패 출처(run = 실행·산출물 실패 / verify = 판정 결과) · okCodes 로 통과시킨 종료코드 기록 · 1.9.40 failWhy = 로그 [FAIL]/[ERROR] 줄
      const runOnce = async () => {
        let c = null; cancelled = false; failFrom = null; okCodeNote = ''; failWhy = '';
        if (st.verify) st.verify = Object.assign({}, st.verify, { _since: Date.now() - 1000 });
        try {
          if (st.task) { const ru = useResume(); c = await this.runTaskStreaming(p, st.task, id, { noConfirm: true, inFlow: true, args: st.args || null, resume: ru ? (resume.runId || lvRef.prog.runId) : null, resumeInner: ru && sub.inner && sub.inner.runId ? String(sub.inner.runId) : '' }); if (c == null) cancelled = true; }
          else {
            const q = st.claudeOf ? all.find(x => x.label === st.claudeOf || x.label_en === st.claudeOf) : null;
            const prompt = st.claude || (q && q.prompt);
            if (!prompt) { this.out('task', `프롬프트 없음: ${st.claudeOf || '(claude)'}\n`, 'bad'); c = 2; }
            else { const r = await this.askClaudeWhenIdle(p, this._resumeWrap(useResume(), sub, substQ(prompt, { root: p.root, id, kind, step: name })), harness !== false, 60 * 60 * 1000, `[${pos(i)}/${shownN()}] ${name}`); c = r ? (r.ok ? 0 : (r.code || 1)) : null; if (!r) { cancelled = true; this.out('task', `[${pos(i)}/${shownN()}] ${name} 취소. AI Agent 를 쓸 수 없음(다른 응답이 끝나지 않음)\n`, 'bad'); } }
          }
        } catch (e) { c = -1; this.out('task', `예외: ${e.message}\n`, 'bad'); }
        // 1.9.5: 단계 결과 검증(verify) — 종료코드 0 이어도 산출물이 없으면 실패로 본다(E2E 가 시작도 못 했는데 '완료' 로 닫힌 SCP0100 사고)
        // 2026-11-04: okCodes — 산출물은 만들어졌지만 경고인 종료코드(run_verify 10 = 검사기 회귀·커버리지 게이트)는 통과로 보고 verify 로 넘긴다(화면 보완으로 풀 문제가 아님 · 경고로 남김)
        if (c != null && c !== 0 && Array.isArray(st.okCodes) && st.okCodes.includes(c)) { okCodeNote = st.okNote ? `종료코드 ${c} 경고(${st.okNote})` : `종료코드 ${c} 경고(검사기 게이트, Doc/verify/_regress_report.md · coverage.csv)`; this.out('task', `${okCodeNote} → 판정 계속\n`, 'warn'); c = 0; }
        if (c != null && c !== 0) { failFrom = 'run'; const fw = this.takeFail(c); failWhy = fw ? fw.why : ''; }
        if (this.stopReq) { cancelled = true; return c; } // 사용자 중지 = 이 단계 CANCEL · 보완(수선)·다음 단계 없음
        if (c === 0 && st.verify) { const v = verifyStep(p, st.verify, id); if (!v.ok) { c = 3; failFrom = v.from || 'verify'; failWhy = v.why || ''; this.out('task', `✖ 검증 실패: ${v.why}\n`, 'bad'); } else this.out('task', `✔ 검증: ${v.why}\n`, 'ok'); }
        return c;
      };
      if (rsub && rsub.round && st.repair) { code = rsub.code != null ? rsub.code : 1; failFrom = rsub.failFrom || null; failWhy = rsub.failWhy || ''; this.out('task', `↻ 첫 실행 결과(exit ${code})는 끊기기 전 결과 사용 · 수선 ${rsub.round}회차부터\n`, 'warn'); }
      else code = await runOnce();
      // 1.9.7: 단계 수선(repair) — 실패(종료코드≠0 또는 verify 실패)하면 st.repair.claudeOf 프롬프트(🩹 E2E 오류 보완 등)로 Claude 가 원인을 찾아 고친 뒤 같은 단계를 다시 실행.
      //   rounds(기본 1)만큼 반복, 그래도 실패면 FAIL(선택 단계면 WARN). 사용자 지시 2026-10-21: "생성 후 GAP·TEST 시 오류에 대한 보완까지".
      let repairs = 0; let expectOnly = null; let lastV = null; // 1.9.12: 수선 판정이 전부 (c) 기대값/측정 결함이면 { c } — 재실행 생략, 단계 WARN 으로 계속(사용자 지시 "E2E 오류로 멈추지 말 것")
      // 2026-10-26: 독립 판정(lastJ) · 사람 확인 사유(hold) · 테스트 약화(weakened) — 근거 미확인 (c)·약화 의심은 WARN 이 아니라 HOLD(사람 확인, 체인은 계속)
      let lastJ = null; const hold = []; let weakened = false;
      const readVerdict = () => readRepairVerdict(p, id);
      if (code !== 0 && !cancelled && st.repair && st.repair.claudeOf) {
        const rounds = Math.max(1, Number(st.repair.rounds || 1)); const r0 = rsub && rsub.round ? Math.min(Number(rsub.round), rounds) : 1; if (r0 > 1) repairs = r0 - 1; let roundResume = !!(rsub && rsub.round); // 2026-11-20 재개 = 끊긴 회차부터
        const rq = all.find(x => x.label === st.repair.claudeOf || x.label_en === st.repair.claudeOf);
        if (!rq || !rq.prompt) this.out('task', `수선 프롬프트 없음(quick.json): ${st.repair.claudeOf}\n`, 'warn');
        else for (let r = r0; r <= rounds && code !== 0 && !cancelled && !this.stopReq; r++) {
          // 2026-11-04: repair.on='verify' — 판정 결과(조치 필요 남음)일 때만 보완. 실행 실패(서버 미기동·CheckList 미생성)는 화면 보완 대상이 아니다
          if (st.repair.on === 'verify' && failFrom !== 'verify') { this.out('task', `⏭ [${pos(i)}/${shownN()}] ${name}: 실행 실패(exit ${code})라 보완하지 않음(원인 확인 후 다시 실행)${failWhy ? `\n   원인: ${failWhy.split('\n').join('\n   ')}` : ''}\n`, 'bad'); break; }
          repairs++;
          const resumeRound = roundResume; roundResume = false; const skipAi = resumeRound && rsub.stage === 'rerun'; // 재개: 끊긴 회차의 AI 가 끝났으면(stage rerun) 재실행부터
          if (!skipAi) { Object.assign(sub, { round: r, stage: 'ai', code, failFrom, failWhy: String(failWhy || '').slice(0, 600) }); flushSub(true); }
          this.out('task', `\n🩹 [${pos(i)}/${shownN()}] ${name} 실패(exit ${code}) → 수선 ${r}/${rounds}: ${rq.label}${resumeRound ? (skipAi ? ' (재개: AI 수선은 끊기기 전에 끝남, 재실행부터)' : ' (재개: 끊긴 수선 이어서)') : ''}\n`, 'warn');
          // 2026-11-19 사용자: 단계 안에서 이어지는 작업 = 하위 단계(카드 안 '단계-하위' 목록 · 진행 표시는 하위 단계 기준)
          this.post({ type: 'fb', state: 'sub', id: fid, no, name: `${rq.label} ${r}/${rounds}`, prev: failFrom === 'verify' ? 'warn' : 'bad' });
          this.post({ type: 'fb', state: 'step', id: fid, no, status: 'REPAIR', round: r, rounds });
          this.post({ type: 'chat', role: 'meta', text: `🩹 ${name} 실패 → 수선 ${r}/${rounds} (${rq.label})` });
          const rr = skipAi ? { ok: true, resumed: true } : await this.askClaudeWhenIdle(p, this._resumeWrap(resumeRound, sub, substQ(rq.prompt, { root: p.root, id, kind, step: name, round: r })), harness !== false, 60 * 60 * 1000, `수선 ${r}/${rounds}`);
          if (!rr) { cancelled = true; this.out('task', `수선 ${r}/${rounds} 취소. AI Agent 를 쓸 수 없음(다른 응답이 끝나지 않음) → 단계 CANCEL\n`, 'bad'); break; }
          if (this.stopReq) { cancelled = true; break; } // 2026-11-20: 수선 AI 도중 중지·창 다시 로드 = 재실행하지 않음(종전: AI 오류로 보고 단계를 한 번 더 돌림 · 재개 기록이 '재실행'으로 바뀌어 AI 수선을 건너뜀)
          if (!rr.ok) { this.out('task', `✖ 수선 ${r}/${rounds} AI Agent 오류(exit ${rr.code}). 재실행은 그래도 시도\n`, 'bad'); }
          const v = readVerdict(); lastV = v;
          // 2026-10-26: 수선 세션이 기대값 결함(c)을 주장했거나 판정요약이 없으면 → 독립 판정(새 세션·읽기 전용·근거 기계 확인)
          let xids = [];
          if (!skipAi && rq.expectPrompt && (!v || v.c > 0)) {
            const jd = await this.judgeRepair(p, id, kind, v && v.round ? v.round : null); lastJ = jd;
            if (jd.state === 'error') hold.push(`독립 판정 불가(${jd.why || '-'})`);
            else {
              xids = (jd.decision && jd.decision.expectFix) || [];
              const hn = ((jd.decision && jd.decision.human) || []).length;
              if (hn) hold.push(`근거 미확인 기대값 결함·판정 불가 ${hn}건(Doc/e2e/_human_review.md)`);
            }
          }
          if (xids.length) { // 시험 기준(E2E 생성기·스펙) 보정 — 근거가 확인된 기대값 결함 항목만 · 전후 테스트 약화 검사
            this.out('task', `🔧 [${pos(i)}/${shownN()}] ${name}: 시험 기준 보정(근거 확인 항목 ${xids.join(',')})\n`, 'warn');
            this.post({ type: 'fb', state: 'sub', id: fid, no, name: `🔧 시험 기준 보정 ${r}`, prev: rr.ok ? 'done' : 'bad' });
            await this.weakenCheck(p, id, '--snapshot');
            const xr = await this.askClaudeWhenIdle(p, substQ(rq.expectPrompt, { root: p.root, id, kind, step: name, round: r, xids: xids.join(',') }), harness !== false, 60 * 60 * 1000, `시험 기준 보정 ${r}`);
            if (!xr) { cancelled = true; this.out('task', `시험 기준 보정 취소. AI Agent 를 쓸 수 없어 단계를 CANCEL 로 끝냅니다\n`, 'bad'); break; }
            if (!xr.ok) this.out('task', `✖ 시험 기준 보정 AI Agent 오류(exit ${xr.code}). 재실행은 그래도 시도\n`, 'bad');
            const w = await this.weakenCheck(p, id, '--compare');
            if (w.state !== 'completed') { weakened = true; hold.push(w.state === 'error' ? `테스트 약화 검사 불가(${w.why || '-'})` : `테스트 약화 의심 ${(w.summary && w.summary.weakened) || '?'}건(Doc/gen/${id}/E2E_EXPECTFIX.result.json)`); }
          }
          sub.stage = 'rerun'; flushSub(true);
          this.out('task', `↻ [${pos(i)}/${shownN()}] ${name} 재실행 (수선 ${r} 뒤)\n`, 'cmd');
          this.post({ type: 'fb', state: 'step', id: fid, no, status: 'RUN' });
          // 2026-11-18 사용자: 미검증 해소 = 전체 목록 → 일괄 보완 → 전체 검증 1회. repair.rerunTask(예 S8.verify = CheckList 전체)가 있으면 보완 뒤 그 작업을 먼저 돌리고 이 단계(분류)를 다시 실행한다
          // 개선안 20261125034940_SELF_2(R218): 회차 안 = 처리 대상 행만 재는 해소 확인 재측정(S8.checklistSettle)만. rerunTask 가 전체 재검증 작업이면 회차 안에서는 settle 로 바꾸고, 전체 재검증은 반복이 끝나고 해소 게이트 통과 때 1회
          if (st.repair.rerunTask) {
            const rerunIn = REPAIR_FULL_RERUN.has(st.repair.rerunTask) ? 'S8.checklistSettle' : st.repair.rerunTask;
            if (rerunIn !== st.repair.rerunTask) this.out('task', `ℹ 회차 안 전체 재검증(${st.repair.rerunTask}) 대신 해소 확인 재측정(${rerunIn})만 실행. 전체 재검증은 반복이 끝나고 해소 게이트를 넘었을 때 1회\n`, 'warn');
            this.out('task', `↻ [${pos(i)}/${shownN()}] 보완 ${r} 뒤 해소 확인 재측정(처리 대상 행만): ${rerunIn}\n`, 'cmd');
            this.post({ type: 'fb', state: 'sub', id: fid, no, name: `해소 확인 재측정: ${rerunIn} ${((this.api.findTask(rerunIn) || {}).title || '').slice(0, 40)}`.trim(), prev: rr.ok ? 'done' : 'bad' });
            this.post({ type: 'fb', state: 'step', id: fid, no, status: 'RUN' });
            const rc = await this.runTaskStreaming(p, rerunIn, id, { noConfirm: true, inFlow: true });
            const okRc = rc === 0 || (Array.isArray(st.repair.rerunOkCodes) && st.repair.rerunOkCodes.includes(rc));
            if (!okRc) { this.out('task', `✖ 해소 확인 재측정 ${rerunIn} 실패(exit ${rc}). 분류는 직전 결과로 다시 실행\n`, 'bad'); }
            this.post({ type: 'fb', state: 'sub', id: fid, no, name: `다시 실행 (보완 ${r} 뒤)`, prev: okRc ? 'done' : 'bad' });
          } else this.post({ type: 'fb', state: 'sub', id: fid, no, name: `다시 실행 (보완 ${r} 뒤)`, prev: rr.ok ? 'done' : 'bad' });
          code = await runOnce();
        }
        // 개선안 20261125034940_SELF_2(R218): rerunTask 가 전체 재검증 작업이면 반복이 끝난 뒤 해소 게이트(checklist_run.py --gate) → 통과 때만 전체 재검증 1회 · 실패면 재검증 없이 남은 행·사유 출력
        if (repairs > 0 && !cancelled && !this.stopReq && REPAIR_FULL_RERUN.has(st.repair.rerunTask || '')) {
          this.out('task', `🚧 [${pos(i)}/${shownN()}] ${name}: 미검증 해소 반복 끝(${repairs}회) → 해소 게이트(S8.unverifiedGate --gate)\n`, 'cmd');
          this.post({ type: 'fb', state: 'sub', id: fid, no, name: '미검증 해소 게이트', prev: code === 0 ? 'done' : 'warn' });
          const gc = await this.runTaskStreaming(p, 'S8.unverifiedGate', id, { noConfirm: true, inFlow: true });
          if (gc == null || this.stopReq) cancelled = true;
          else if (gc === 0) {
            this.out('task', `↻ [${pos(i)}/${shownN()}] 해소 게이트 통과 → 전체 재검증 1회: ${st.repair.rerunTask}\n`, 'cmd');
            this.post({ type: 'fb', state: 'sub', id: fid, no, name: `전체 재검증 1회: ${st.repair.rerunTask} ${((this.api.findTask(st.repair.rerunTask) || {}).title || '').slice(0, 40)}`.trim(), prev: 'done' });
            this.post({ type: 'fb', state: 'step', id: fid, no, status: 'RUN' });
            const fc = await this.runTaskStreaming(p, st.repair.rerunTask, id, { noConfirm: true, inFlow: true });
            const okF = fc === 0 || (Array.isArray(st.repair.rerunOkCodes) && st.repair.rerunOkCodes.includes(fc));
            if (fc == null || this.stopReq) cancelled = true;
            else { if (!okF) this.out('task', `✖ 전체 재검증 ${st.repair.rerunTask} 실패(exit ${fc}). 분류는 직전 결과로 다시 실행\n`, 'bad'); code = await runOnce(); }
          } else {
            let left = '';
            try {
              const sj = JSON.parse(fs.readFileSync(path.join(verifyDirOf(p), id, 'unverified_settle.json'), 'utf8'));
              const rows = Array.isArray(sj.rows) ? sj.rows : [];
              left = `\n   사유: ${sj.why || '-'}\n   남은 행 ${rows.length}건${rows.length ? '\n' + rows.slice(0, 30).map(x => `   - ${x.row_id || '-'} ${x.rule_id || ''} ${x.class || ''} ${x.remedy || ''}`.trimEnd()).join('\n') + (rows.length > 30 ? `\n   … 외 ${rows.length - 30}건` : '') : ''}`;
            } catch (e) { left = `\n   남은 행·사유: ${verifyRelOf(p)}/${id}/unverified_settle.json 읽기 실패(${e.message})`; }
            this.out('task', `⛔ [${pos(i)}/${shownN()}] 해소 게이트 미통과(exit ${gc}) → 전체 재검증 안 함${left}\n`, 'bad');
            this.post({ type: 'fb', state: 'sub', id: fid, no, name: '해소 게이트 미통과, 재검증 안 함', prev: 'bad' });
            if (code === 0) { code = 3; failFrom = 'verify'; }
            failWhy = `해소 게이트 미통과(exit ${gc}) · 전체 재검증 안 함 · 남은 행 ${verifyRelOf(p)}/${id}/unverified_settle.json`;
          }
        }
      }
      // 개선안 20261129140132_VISION: st.gate { task, rounds } = 보완 단계가 끝난 뒤 화면 최종 게이트(check.js --final). UI/DB MODE 에서만, DB MODE 는 건너뜀을 결과에 기록.
      //   막힌 항목이 있으면 같은 보완 지시에 항목을 붙여 rounds 회까지 다시 보완. 그래도 막히거나 판정이 없으면 경고(WARN)로 남기고 다음 단계(CheckList 재판정)는 진행
      let gateNote = ''; let gateWarn = false; // okCodes(예 재판정 10)로 통과한 단계도 runOnce 가 code 를 0 으로 바꾸므로 게이트 실행
      if (code === 0 && !cancelled && !this.stopReq && st.gate && st.gate.task) {
        const gq = st.claudeOf ? all.find(x => x.label === st.claudeOf || x.label_en === st.claudeOf) : null; const gp = st.claude || (gq && gq.prompt);
        const gMax = Math.max(0, Number(st.gate.rounds == null ? 2 : st.gate.rounds)); const gSay = (t, cls) => this.out('task', `🚧 [${pos(i)}/${shownN()}] ${t}\n`, cls);
        if (workMode(p).db) { gateNote = '화면 최종 게이트 건너뜀(DB MODE)'; gSay(gateNote, 'warn'); }
        else for (let g = 0; ; g++) {
          const gd = gatePageDir(p, this.api, id);
          if (!gd.dir) { gateNote = `화면 최종 게이트 미판정(${gd.why})`; gateWarn = true; gSay(gateNote, 'warn'); break; }
          gSay(`화면 최종 게이트 ${g + 1}회차: ${st.gate.task} ${path.relative(p.root, gd.dir)}`, 'cmd');
          this.post({ type: 'fb', state: 'sub', id: fid, no, name: `화면 최종 게이트 ${g + 1}`, prev: 'done' });
          const gs = Date.now(); let gc = null; try { gc = await this.runTaskStreaming(p, st.gate.task, id, { noConfirm: true, inFlow: true, preset: { dir: gd.dir } }); } catch (e) { gc = -1; this.out('task', `예외: ${e.message}\n`, 'bad'); }
          if (gc == null || this.stopReq) { cancelled = true; break; }
          this.takeFail(gc); const gr = readGate(p, id, gs); // 게이트 실패 줄이 다음 단계 원인으로 남지 않게 비움
          if (gr.state === 'pass') { gateNote = `화면 최종 게이트 통과${g ? `(보완 ${g}회 뒤)` : ''}`; gSay(gateNote, 'ok'); break; }
          if (gr.state === 'error') { gateNote = `화면 최종 게이트 미판정(${gr.why}, exit ${gc})`; gateWarn = true; gSay(gateNote, 'bad'); break; }
          // 개선안 20261201160653_VISION_2: rounds 0 = CheckList 재판정 뒤 확인용. 고치지 않고(고치면 판정과 화면이 어긋남) 막힌 항목 수만 경고로 남김
          if (gMax === 0) { gateNote = `화면 최종 게이트 막힘 ${gr.items.length}건(재판정 뒤 확인, 보완 안 함, Doc/gen/${id}/CHECK.md)`; gateWarn = true; gSay(gateNote, 'bad'); break; }
          if (g >= gMax || !gp) { gateNote = `화면 최종 게이트 막힘 ${gr.items.length}건(보완 ${g}회 뒤, Doc/gen/${id}/CHECK.md)`; gateWarn = true; gSay(`${gateNote}. CheckList 재판정은 진행`, 'bad'); break; }
          repairs++; gSay(`막힌 항목 ${gr.items.length}건 → 보완 ${g + 1}/${gMax}\n${gr.items.slice(0, 10).map(x => '   - ' + x).join('\n')}`, 'warn');
          this.post({ type: 'fb', state: 'sub', id: fid, no, name: `게이트 항목 보완 ${g + 1}/${gMax}`, prev: 'warn' });
          this.post({ type: 'fb', state: 'step', id: fid, no, status: 'REPAIR', round: g + 1, rounds: gMax });
          const ga = `\n\n[화면 최종 게이트에서 막힌 항목 ${gr.items.length}건, 이번 보완 대상] 아래 항목을 먼저 보완한다. 판정 원문은 Doc/gen/${id}/CHECK.md 에 있다. 재판정(run_verify.py, check.js)은 이어지는 체인 단계가 실행하므로 이 보완에서는 실행하지 않는다.\n${gr.items.map((x, k) => `${k + 1}) ${x}`).join('\n')}`;
          const rr = await this.askClaudeWhenIdle(p, substQ(gp, { root: p.root, id, kind, step: name, round: g + 1 }) + ga, harness !== false, 60 * 60 * 1000, `게이트 항목 보완 ${g + 1}/${gMax}`);
          if (!rr || this.stopReq) { cancelled = true; break; }
          if (!rr.ok) gSay(`게이트 항목 보완 ${g + 1}/${gMax} AI Agent 오류(exit ${rr.code}). 게이트는 다시 실행`, 'bad');
          this.post({ type: 'fb', state: 'step', id: fid, no, status: 'RUN' });
        }
      }
      // 2026-10-26: 기대값 결함만 남아 WARN 으로 넘기는 것은 독립 판정이 근거를 확인했을 때만(화면·DB 결함 0 · 사람 확인 0 · 약화 0)
      if (code !== 0 && !cancelled && lastV && lastV.a === 0 && lastV.b === 0 && lastV.c > 0 && lastJ && lastJ.state === 'completed' && lastJ.summary && !lastJ.summary.screen && !lastJ.summary.db && !hold.length) expectOnly = lastV;
      const sec = Math.round((Date.now() - s0) / 1000); const ok = code === 0;
      // HOLD = 사람 확인 필요(근거 미확인 기대값 결함·판정 불가·테스트 약화 의심). 체인은 멈추지 않지만(사용자 지시 "E2E 오류로 멈추지 말 것") 완료로 세지 않는다.
      //   재시험이 통과해도 약화 의심이면 통과를 믿을 수 없으므로 HOLD.
      if (this.stopReq) cancelled = true;
      const status = cancelled ? 'CANCEL' : ok ? (weakened ? 'HOLD' : okCodeNote || gateWarn ? 'WARN' : 'OK') : hold.length ? 'HOLD' : (st.optional || expectOnly ? 'WARN' : 'FAIL');
      const note0 = status === 'CANCEL' ? (this.stopReq ? '취소 사유: 사용자 중지' : '취소 사유: AI Agent 사용 불가(다른 응답 미종료) 또는 입력 취소') : status === 'HOLD' ? `사람 확인 필요: ${hold.join(' · ')}` : expectOnly ? `기대값/측정 결함 ${expectOnly.c}건(독립 판정 근거 확인 · 보정 큐 Doc/e2e/_expectation_issues.md)` : '';
      const why = (status === 'FAIL' || status === 'WARN') && failWhy ? failWhy : ''; // 1.9.40: 실패 단계의 원인(로그 [FAIL]/[ERROR] 줄 · verify 사유)을 결과 note·FULLRUN.md·체인 요약에 남긴다
      const note = [note0, okCodeNote, gateNote, why ? `원인: ${why.split('\n')[0]}` : ''].filter(Boolean).join(' · ');
      res.push({ no, name: repairs ? `${name} (수선 ${repairs}회)` : name, status, code, sec, repairs, note, why });
      this.post({ type: 'fb', state: 'step', id: fid, no, status, code, sec, repairs }); lvRef.stepNow = ''; this.updateBusy();
      // 개선안 20261122130655_REVIEW_3: 단계 소요 통계 키 = task + '--' 로 시작하는 고정 인자(예 S8.checklistRun:--docs). 6단계 문서 생성을 1단계 CheckList 측정 표본과 나눈다
      const stepKey = (st.task || '') + (Array.isArray(st.args) ? st.args.map(String).filter(a => a.startsWith('--')).map(a => ':' + a).join('') : '');
      evt(p, 'step.end', Object.assign({ no, name, task: st.task || '', stepKey, actor: actorOf(st), status, exit: code, ms_run: Date.now() - s0, ms_wait: Math.max(0, (this._waitMs || 0) - sw0), repairs, failFrom: failFrom || '', why: String(failWhy || '').slice(0, 1200), sig: status === 'FAIL' && orchEv ? orchEv.signature(st.task || name, failWhy) : '', note: note.slice(0, 400), stopped: !!this.stopReq }, evCh)); // 개선안 20261120131344_SELF: 중지 표시(stopAll)를 끝 기록에 남겨 감시기가 시간 창 추정 없이 본다
      this.out('task', `${ok ? '✅' : status === 'WARN' ? '⚠' : '✖'} [${pos(i)}/${shownN()}] ${name} — ${status}${code != null ? ` (exit ${code})` : ''}${repairs ? ` · 수선 ${repairs}회` : ''} · ${sec}s\n`, ok ? 'ok' : status === 'WARN' ? 'warn' : 'bad');
      if (status === 'FAIL' || status === 'CANCEL') stopped = true;
      writeMd(false);
    }
    // 개선안 20261202043220_VISION: 스크립트 단계 실패(FAIL)로 끝나면 진행 기록을 failed 로 남겨 그 단계부터 이어서 실행. 사용자 중지, 취소(CANCEL), 확장 재시작은 종전대로
    { const f0 = res.find(r => r.status === 'FAIL' || r.status === 'CANCEL'); const k = f0 ? f0.no - 1 : -1;
      lvRef.failKeep = f0 && f0.status === 'FAIL' && !lvRef.aborted && !this.stopReq && !lvRef.stopBy && steps[k] && steps[k].task ? k : -1; }
    try { const vf = res.find(r => r.status === 'FAIL' || r.status === 'CANCEL'); const vdoc = res.find(r => /문서 갱신/.test(r.name || '')); vdt = runVerdict(p.root, item, id, fresh0, { docOk: !!vdoc && /^(OK|WARN)$/.test(vdoc.status), failStep: vf ? `${pos(vf.no - 1)}단계 '${vf.name}'` : '' }, p); /* 개선안 20261202043221_VISION_2: 문서 갱신 성공 여부와 첫 실패 단계 */ } catch (e) { require('./orch-errlog').note('workbench', 'runVerdict', e); }
    writeMd(true);
    const fail = res.find(r => r.status === 'FAIL' || r.status === 'CANCEL');
    if (this._chainHist === chHist) this._chainHist = null; if (chHist) try { history.finish(Object.assign({}, p, { pageDirOf: this.api.pageDirOf }), chHist, fail ? 1 : 0); } catch { } const okN = res.filter(r => r.status === 'OK').length; const total = Math.round((Date.now() - t0) / 1000);
    const repN = res.reduce((n, r) => n + (r.repairs || 0), 0);
    const holdN = res.filter(r => r.status === 'HOLD').length; // 2026-10-26: 사람 확인 단계가 있으면 '✅ 완료' 로 보고하지 않는다
    const summary = fail ? `✖ 체인 중단: ${pos(fail.no - 1)}/${shownN()} '${fail.name}' ${fail.status} · 완료 ${okN}단계${repN ? ` · 수선 ${repN}회` : ''}${holdN ? ` · 사람 확인 ${holdN}` : ''} · ${total}s${fail.why ? `\n원인:\n${fail.why}` : fail.note ? ` · ${fail.note}` : ''}` : `${holdN ? '⏸ 체인 종료(사람 확인 필요)' : '체인 완료'}: ${shownN()}단계 중 OK ${okN}${repN ? ` · 수선 ${repN}회` : ''}${holdN ? ` · 사람 확인 ${holdN}(Doc/e2e/_human_review.md)` : ''}${res.some(r => r.status === 'WARN') ? ` · 경고 ${res.filter(r => r.status === 'WARN').length}` : ''} · ${total}s`;
    // 2026-11-19 VMO P6: 체인 요약에 실행 주체 수(스크립트 · Claude 실행 · Claude 건너뜀)와 AI 검토(run_verify 안 Claude 호출) 사용을 적는다.
    //   10-28~11-17 CheckList 는 Claude 호출 0건으로 돌았는데 화면에서 구분되지 않았다 → 끝날 때마다 숫자로 보인다
    let actorNote = '';
    try {
      const ranRows = res.map((r, k) => ({ a: steps[k] && steps[k].task ? 'script' : 'claude', s: r.status })); const live = x => x.s !== 'SKIP' && x.s !== 'NOT_RUN';
      const sN = ranRows.filter(x => x.a === 'script' && live(x)).length, cN = ranRows.filter(x => x.a === 'claude' && live(x)).length + repN, cSkip = ranRows.filter(x => x.a === 'claude' && !live(x)).length;
      actorNote = `실행 주체: Script ${sN}단계 · AI Agent ${cN}회${cSkip ? ` · AI Agent 단계 건너뜀 ${cSkip}` : ''}`;
      const uf = path.join(verifyDirOf(p), id, 'llm_usage.csv'); const hj = require('./vibe-ctx').readHarnessOf(p);
      if (steps.some(st => /^S8\.(checklist|verify)/.test(st.task || ''))) {
        let calls = 0, rowsN = 0, cost = 0;
        if (fs.existsSync(uf)) { const rr = parseCsv(fs.readFileSync(uf, 'utf8').replace(/^﻿/, '')); const h = rr[0] || []; const iAt = h.indexOf('at'), iRows = h.indexOf('rows'), iCost = h.indexOf('cost_usd'), iCached = h.indexOf('cached');
          for (const r of rr.slice(1)) { const at = Date.parse(String(r[iAt] || '').replace(' ', 'T')); if (!(at >= t0 - 1000)) continue; if (String(r[iCached] || '').toUpperCase() === 'Y') continue; calls++; rowsN += Number(r[iRows] || 0); cost += Number(r[iCost] || 0); } }
        actorNote += ` · AI 검토 ${hj.llmReview === true ? '켬' : '끔'}${hj.llmReview === true ? `, 이번 실행 ${calls}회 호출 · ${rowsN}행 · ${cost.toFixed(2)} USD${Number(hj.llmReviewBudgetUsd) > 0 ? `(상한 ${hj.llmReviewBudgetUsd} USD)` : '(상한 없음)'}` : '(판정은 스크립트만)'}`;
      }
    } catch { }
    this.out('task', `\n${summary}\n${actorNote ? `   ${actorNote}\n` : ''}   → ${path.relative(p.root, mdPath)}\n`, fail ? 'bad' : 'ok');
    if (actorNote) this.post({ type: 'chat', role: 'meta', text: actorNote });
    this.lastRun = { ok: !fail && !holdN, fail: fail ? { no: fail.no, name: fail.name, status: fail.status, why: fail.why || '' } : null, hold: holdN, warn: res.filter(r => r.status === 'WARN').length, okN, repairs: repN, sec: total, summary, actorNote, verdict: vdt, md: path.relative(p.root, mdPath), steps: res.map(r => ({ no: r.no, status: r.status, code: r.code, sec: r.sec, note: r.note || '' })) };
    { // 2026-11-19 VMO P1: 체인 종료 사건 — 단계별 결과와 실행 주체 수(Claude 가 실제로 돈 단계 · 건너뛴 Claude 단계)
      const rows = res.map((r, k) => ({ no: r.no, task: (steps[k] || {}).task || '', actor: actorOf(steps[k] || {}), status: r.status, exit: r.code, sec: r.sec, repairs: r.repairs || 0 }));
      const ran = rows.filter(r => r.status !== 'SKIP' && r.status !== 'NOT_RUN');
      const lv = liveChains.get(evCh.runId) || lvRef; liveChains.delete(evCh.runId); this.updateBusy();
      if (lvRef.failKeep >= 0 && !lvRef.aborted) { // 개선안 20261202043220_VISION: 실패 단계부터 이어서 실행할 기록(자동 재개 목록 제외 · ownerPid 0, resumedFrom '' = 실행 중으로 읽히지 않음)
        const k = lvRef.failKeep; const sk = steps[k]; const pr = lvRef.prog;
        Object.assign(pr, { failedAt: history.nowLocal ? history.nowLocal() : new Date().toISOString(), cur: k, resumeFrom: k + 1, curActor: 'script', curTask: sk.task || '', curName: nameOf(sk), curArgs: Array.isArray(sk.args) ? sk.args.map(String) : [], failPos: pos(k), failName: fail ? fail.name : nameOf(sk), failWhy: String((fail && (fail.why || fail.note)) || '').split('\n')[0].slice(0, 300), sub: {}, res: res.slice(0, k).map((r, j) => ({ no: r.no, name: r.name, status: r.status, code: r.code, sec: r.sec, note: r.note || '', actor: actorOf(steps[j] || {}), task: (steps[j] || {}).task || '' })), shown: [...shown], loopRounds: Object.keys(loopSt).length ? Object.fromEntries(Object.entries(loopSt).map(([g, x]) => [g, x.rounds])) : pr.loopRounds, prevResumedFrom: pr.resumedFrom || '', resumedFrom: '', ownerPid: 0, pids: [], updatedMs: Date.now() });
        if (progWrite(p, pr)) evt(p, 'progress.failed', { runId: evCh.runId, screen: pr.screen || '', job: pr.job || '', resumeFrom: k + 1, failPos: pos(k), failName: pr.failName, resumeN: pr.resumeN || 0 });
      } else if (!lvRef.aborted) progDel(p, evCh.runId, 'normalEnd'); // 정상 종료·사용자 중지 = 재개 대상 아님
      if (!(lv && lv.aborted)) evt(p, 'chain.end', Object.assign({ ok: !fail && !holdN, failNo: fail ? fail.no : null, failPos: fail ? pos(fail.no - 1) : null, failName: fail ? fail.name : null, ms_run: Date.now() - t0, okN, /* 개선안 20261202043221_VISION: failNo = 기록 번호(판정용) · failPos, failName = 화면 번호와 단계 이름(보고용) */ repairs: repN, hold: holdN,
        claudeRan: ran.filter(r => r.actor === 'claude').length + repN, claudeSkipped: rows.filter(r => r.actor === 'claude' && (r.status === 'SKIP' || r.status === 'NOT_RUN')).length, scriptRan: ran.filter(r => r.actor === 'script').length,
        rows, md: path.relative(p.root, mdPath), stopped: !!this.stopReq || !!lvRef.stopBy, stopBy: lvRef.stopBy || (this.stopReq ? this.stopBy || '' : '') }, evCh)); } // 개선안 20261122000646_SELF: 중지 주체(endRun by)를 끝 기록에
    this.post({ type: 'fb', state: 'end', id: fid, ok: !fail && !holdN, warn: res.some(r => r.status === 'WARN' || r.status === 'HOLD'), summary, sec: total });
    if (!this.quiet) try { (fail || holdN ? vscode.window.showWarningMessage : vscode.window.showInformationMessage)(`VibeManager ${summary}`); } catch { }
    if (!this.headless) { this.post({ type: 'status', html: statusHtml(p, id) }); this.post({ type: 'flow', html: flow.innerHtml(p, '') }); } // P7: 창 없는 실행기는 화면 갱신용 HTML 을 만들지 않는다
    return res;
  }

  // 2026-12-04 R319: 작업 시작·중복 차단 알림 1번(창 없는 실행기 quiet 는 로그만)
  runNotice(text, warn) {
    this.out('task', `${warn ? '[WARN] ' : 'ℹ '}${text}\n`, warn ? 'bad' : 'cmd');
    if (!this.quiet) try { (warn ? vscode.window.showWarningMessage : vscode.window.showInformationMessage)(`VMU: ${text}`); } catch { }
  }

  async runTaskStreaming(p, taskId, id, opts = {}) {
    if (opts.inFlow || opts.rerun) return await this._runTaskStreaming(p, taskId, id, opts);
    // 개선안 20261217084040_SELF: 확장으로 넘기는 작업(agentBatch 등)은 runShell 이 같은 키를 1번 검사하므로 여기서 잡지 않음(S3.batch 자기 키에 막힘)
    { const t0 = this.api && this.api.findTask ? this.api.findTask(taskId) : null; if (t0 && !/^(node|python|powershell|cmd|claude)$/.test(t0.kind)) return await this._runTaskStreaming(p, taskId, id, opts); }
    const key = taskRunKey(taskId, id);
    if (runningTasks.has(key)) { this.runNotice(`이미 실행 중인 작업이라 다시 시작하지 않음: ${taskId}${id ? ` ${String(id).toUpperCase()}` : ''}`, true); return null; }
    runningTasks.add(key);
    try { return await this._runTaskStreaming(p, taskId, id, Object.assign({}, opts, { guarded: true })); } finally { runningTasks.delete(key); }
  }

  async _runTaskStreaming(p, taskId, id, opts = {}) {
    const api = this.api;
    const task0 = api.findTask(taskId); if (!task0) { this.out('task', `작업 없음: ${taskId}\n`, 'bad'); return null; }
    if (GEN_TASK.test(taskId) && dbModeBlock(p, `${taskId} ${task0.title || ''}`.trim(), t => this.out('task', t, 'bad'))) return null; // 2026-11-12: DB MODE = 일괄 생성 작업 차단
    // 2026-11-18 사용자: CheckList 를 단독으로 실행해도(Flow 단계 버튼 등) 미검증 해소까지 이어서 — quick.json 체인 'checklist'(CheckList → 미검증 분류·재측정 → 🧪 검사엔진 보완)로 실행
    if (taskId === 'S8.verify' && !opts.inFlow && !opts.plain && id) {
      const ch = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items).find(x => x.kind === 'chain' && x.chainId === 'checklist');
      if (ch) { this.out('task', `ℹ CheckList → 미검증 해소까지 이어서 실행(체인 ${ch.label})\n`, 'cmd'); await this.runChain(p, ch, id, effectiveHarness(undefined, null, ch, id)); return 0; }
    }
    const task = opts.noConfirm && task0.confirm ? Object.assign({}, task0, { confirm: '' }) : task0;
    if (task.kind === 'claude') {
      const vars0 = await api.collectInputs(task, { id, ids: id }); if (!vars0) return;
      if (opts.guarded) this.runNotice(`작업 시작: ${task.title || taskId}${id ? ` ${String(id).toUpperCase()}` : ''}`);
      const pf = path.join(p.promptsDir, task.prompt); if (!fs.existsSync(pf)) { this.out('task', `프롬프트 파일 없음: ${pf}\n`, 'bad'); return; }
      const rel = path.relative(p.root, pf).split(path.sep).join('/'); const sid = vars0.inputs.id || vars0.inputs.ids || id;
      const vrf = valRefOf(p, sid);
      this.askClaude(p, `${rel} 를 읽고 그 지시대로 화면 ${sid} 작업을 해주세요.${fs.existsSync(path.join(p.genDir, sid, 'GEN_NOTES.md')) ? ` 메모: Doc/gen/${sid}/GEN_NOTES.md.` : ''}${vrf ? ` VALIDATION 취합(검증 대조 원천): ${vrf}.` : ''} 룰은 tools/VibeManager/rules/10_RULES_KEEP.md 를 따르고, TODO(이식) 지점만 채우고 끝나면 __asis-mapping__.md 상태를 갱신하세요.`, true, { source: 'task', label: task.title || task.id });
      api.record(task.id, `${rel} ${sid}`); return;
    }
    if (!/^(node|python|powershell|cmd)$/.test(task.kind)) { await api.runTaskById(taskId, { id, ids: id, dir: id ? api.pageDirOf(id) : '' }); return 0; }
    // 1.9.1: 체인 안에서는 선택 입력(mode 등)을 묻지 않고 'auto'(users.json 화면 지정 → 메타 추정)
    const vars = await api.collectInputs(task, Object.assign({ id, ids: id, dir: id ? api.pageDirOf(id) : '' }, opts.inFlow ? { mode: 'auto' } : {}, opts.preset || {})); if (!vars) return null; // 1.9.10: opts.preset(수선 뒤 재실행 mode=auto 등)
    if (opts.guarded) this.runNotice(`작업 시작: ${task.title || taskId}${id ? ` ${String(id).toUpperCase()}` : ''}`); // 2026-12-04 R319: 입력 수집 뒤 시작 알림 1번
    // 1.9.4: 체인 단계가 인자를 직접 지정하면(st.args — 예: pipeline --phase N) 그 인자로 실행
    const extra = Array.isArray(opts.args) && opts.args.length ? opts.args.flatMap(a => { const v = api.subst(a, vars); return /\$\{input:/.test(a) && task.splitArgs ? v.split(/\s+/).filter(Boolean) : (v === '' ? [] : [v]); }) : null;
    // 2026-11-26 체인 단계 args 는 작업 정의 args 를 통째로 바꾼다. 체인 args 에 '--' 옵션이 하나도 없는데 작업 정의에는 있으면
    //   다른 동작으로 실행된다(SCP0005 J20261125_210634: --wl-round · --gate 누락 → CheckList 전체 2회 181.6분) → 작업 정의의 첫 '--' 옵션부터 끝까지 붙이고 알림
    if (extra && Array.isArray(task.args)) { const k = task.args.findIndex(a => String(a).startsWith('--')); if (k >= 0 && !extra.some(a => String(a).startsWith('--'))) { const tail = task.args.slice(k).map(a => api.subst(a, vars)).filter(v => v !== ''); extra.push(...tail); this.out('task', `[WARN] 체인 단계 인자에 작업 정의 옵션이 없어 붙임: ${task.id || taskId} ${tail.join(' ')}
`, 'bad'); } }
    if (opts.inFlow) return await this.execShell(p, task, vars, extra, id, { inFlow: true, resume: opts.resume || null });
    // 1.9.17: E2E 전체 4단계(steps.json splitKinds) — run-e2e all 1회 대신 kind 별 순차 실행 = Flow 보드 4단계(사용자 지시 2026-10-22: 4단계 중 어디인지·무슨 작업인지 안 보임)
    if (Array.isArray(task.splitKinds) && task.splitKinds.length) return await this.runSplitKinds(p, task, vars, id);
    // 1.8.9: 단일 작업도 1단계 Flow 보드로(체인 밖에서 메뉴/스테퍼로 실행한 경우) — 진행·결과가 텍스트 로그가 아니라 보드에 보이게
    const fid = ++flowSeq; const title = task.title || taskId; const s0 = Date.now();
    this.post({ type: 'fb', state: 'start', id: fid, title, screen: id || '', steps: [{ no: 1, name: title, kind: 'task', optional: false }], md: '' });
    this.post({ type: 'fb', state: 'step', id: fid, no: 1, status: 'RUN' });
    let code = null; try { code = await this.execShell(p, task, vars, null, id); } catch (e) { code = -1; this.out('task', `예외: ${e.message}\n`, 'bad'); }
    const sec = Math.round((Date.now() - s0) / 1000); const ok = code === 0;
    const fw = ok ? null : this.takeFail(code); // 1.9.40: Flow 보드 결과 줄에 실패 원인(로그 [FAIL]/[ERROR] 줄)을 그대로 붙인다 — 'exit 6' 만으로는 무엇이 실패했는지 알 수 없다
    this.post({ type: 'fb', state: 'step', id: fid, no: 1, status: ok ? 'OK' : 'FAIL', code, sec });
    const links = (this._links || []).filter(l => fs.existsSync(l.file)).map(l => ({ label: l.label, file: l.file, dir: (() => { try { return fs.statSync(l.file).isDirectory(); } catch { return false; } })() }));
    this.post({ type: 'fb', state: 'end', id: fid, ok, warn: false, summary: `${ok ? '✅ 완료' : '✖ 실패'}: ${title}${code != null ? ` (exit ${code})` : ''} · ${sec}s${fw ? `\n원인: ${fw.why}\n로그: ${fw.log}` : ''}`, sec, links });
    return code;
  }

  // 2026-10-22: FLOW ★ 끝까지 — 종전엔 S5.pipeline(새 화면 생성 7단계)이라 이미 만든 화면에서 '기존 생성분 삭제/중지' 확인창이 떴다.
  //   이제 페이지가 있으면 🚒 자동 보완 → 테스트·문서까지(chainId autofix-full), 없으면 🚀 ID 하나로 전체(chainId full).
  async flowEnd(p, id) {
    const ID = String(id || '').toUpperCase(); if (!ID) return;
    if (dbModeBlock(p, `FLOW Batch Run · ${ID}`, t => this.out('task', t, 'bad'))) return; // 2026-11-12: DB MODE = Batch Run 차단(기존 화면·새 화면 모두)
    const exists = findExistingPages(p, ID).length > 0; const cid = exists ? 'autofix-full' : 'full';
    const item = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items).find(x => x.kind === 'chain' && x.chainId === cid);
    if (!item) { this.out('task', `Batch Run: 체인 없음(quick.json chainId ${cid})\n`, 'bad'); return; }
    this.out('task', `Batch Run: ${ID} ${exists ? '기존 화면' : '새 화면'} → ${item.label}\n`, 'cmd');
    await this.runChain(p, item, ID, effectiveHarness(undefined, null, item, ID)); // 시작 알림 = runChain 검사 통과 뒤 1번(R319)
  }

  // 2026-10-22: 🩹 E2E 오류 보완(메뉴) — 사용자는 실패 상세를 몰라도 되게 한 번에 처리한다(사용자 지시).
  //   종류 = 최근 결과에서 실패한 첫 단계(smoke→crud→auth→authcrud) 자동 선택 · 보드 3단계:
  //   ① 화면·DB 점검·보완(item.prompt) ② 시험 기준 보정(item.expectPrompt — 판정에 E2E 기대값 결함이 있을 때만, 없으면 SKIP) ③ 재시험(item.afterTask)
  //   재시험이 통과하면 그 단계에 기대던 단계(E2E_DEPENDS — crud 뒤 authcrud)도 이어서 재시험. 결과는 통과/아직 실패만 알리고 상세는 E2E_REPAIR.md.
  async repairE2E(p, item, id, harness) {
    const kinds = ['smoke', 'crud', 'auth', 'authcrud'];
    let rows = []; try { rows = fs.readFileSync(e2eSummaryFile(p, id), 'utf8').split(/\r?\n/).filter(l => l.replace(/^﻿/, '').startsWith(`"${id}",`)); } catch { }
    const failed = kinds.filter(k => rows.some(l => l.startsWith(`"${id}","${k}"`) && l.includes('"FAIL"')));
    if (!failed.length) { this.out('task', `ℹ ${id}: 최근 E2E 결과에 실패가 없습니다. 보완할 것이 없습니다\n`, 'ok'); vscode.window.showInformationMessage(`VibeManager ${id}: 실패한 E2E 가 없습니다`); return; }
    const kind = failed[0]; const label = { smoke: '스모크', crud: 'CRUD', auth: '권한', authcrud: '권한별 CRUD' };
    let round = 1; try { round = (fs.readFileSync(path.join(p.genDir, id, 'E2E_REPAIR.md'), 'utf8').match(/^## 수선 /gm) || []).length + 1; } catch { }
    const vars = { root: p.root, id, kind, round, step: '수동 실행' };
    const fid = ++flowSeq; const t0 = Date.now();
    const names = [`화면·DB 점검·보완 (${label[kind]})`, '독립 판정 · 시험 기준 보정(근거 확인 항목만)', `재시험 (${label[kind]})`];
    try { this.panel.reveal(undefined, true); } catch { }
    this.post({ type: 'fb', state: 'start', id: fid, title: `🩹 E2E 오류 보완: ${id}`, screen: id, steps: names.map((name, i) => ({ no: i + 1, name, kind: i === 2 ? 'task' : 'claude', optional: i === 1 })), md: `Doc/gen/${id}/E2E_REPAIR.md` });
    const step = (no, status) => this.post({ type: 'fb', state: 'step', id: fid, no, status });
    const end = (ok, summary) => { this.post({ type: 'fb', state: 'end', id: fid, ok, warn: !ok, summary, sec: Math.round((Date.now() - t0) / 1000) }); this.out('task', `\n${summary}\n`, ok ? 'ok' : 'warn'); (ok ? vscode.window.showInformationMessage : vscode.window.showWarningMessage)(`VibeManager ${summary}`); };
    // ① 화면·DB
    step(1, 'RUN');
    const r1 = await this.askClaudeWhenIdle(p, substQ(item.prompt, vars), harness !== false, 60 * 60 * 1000, names[0]);
    if (!r1) { step(1, 'CANCEL'); [2, 3].forEach(n => step(n, 'NOT_RUN')); return end(false, `${id} E2E 오류 보완 취소. AI Agent 를 쓸 수 없습니다(다른 응답 진행 중)`); }
    step(1, r1.ok ? 'OK' : 'FAIL');
    const v = readRepairVerdict(p, id); const thisRound = v && (v.round == null || v.round === round) ? v : null;
    // ② 2026-10-26: 수선 세션이 기대값 결함(c)을 주장했거나 판정 기록이 없으면 독립 판정(새 세션·읽기 전용·근거 기계 확인) →
    //    근거가 확인된 기대값 결함만 시험 기준 보정(전후 테스트 약화 검사). 근거 미확인·판정 불가는 사람 확인 큐.
    const hold = []; let weakened = false;
    if (item.expectPrompt && (!thisRound || thisRound.c > 0)) {
      step(2, 'RUN');
      const jd = await this.judgeRepair(p, id, kind, round); let xids = [];
      if (jd.state === 'error') hold.push(`독립 판정 불가(${jd.why || '-'})`);
      else {
        xids = (jd.decision && jd.decision.expectFix) || [];
        const hn = ((jd.decision && jd.decision.human) || []).length;
        if (hn) hold.push(`근거 미확인 기대값 결함·판정 불가 ${hn}건(Doc/e2e/_human_review.md)`);
      }
      if (xids.length) {
        await this.weakenCheck(p, id, '--snapshot');
        const r2 = await this.askClaudeWhenIdle(p, substQ(item.expectPrompt, Object.assign({}, vars, { xids: xids.join(',') })), harness !== false, 60 * 60 * 1000, names[1]);
        const w = await this.weakenCheck(p, id, '--compare');
        if (w.state !== 'completed') { weakened = true; hold.push(w.state === 'error' ? `테스트 약화 검사 불가(${w.why || '-'})` : `테스트 약화 의심 ${(w.summary && w.summary.weakened) || '?'}건(Doc/gen/${id}/E2E_EXPECTFIX.result.json)`); }
        step(2, !r2 ? 'CANCEL' : weakened ? 'HOLD' : r2.ok ? 'OK' : 'FAIL');
      } else step(2, hold.length ? 'HOLD' : 'SKIP');
    } else step(2, 'SKIP');
    // ③ 재시험(+ 의존 단계)
    step(3, 'RUN');
    const tid = substQ(item.afterTask || 'S7.${kind}', vars);
    let code = await this.runTaskStreaming(p, tid, id, { noConfirm: true, inFlow: true, preset: { mode: 'auto' } });
    const dependents = code === 0 ? Object.keys(E2E_DEPENDS).filter(k => E2E_DEPENDS[k] === kind) : [];
    for (const k of dependents) { this.out('task', `\n↻ ${label[k] || k} 도 이어서 재시험 (${label[kind]} 통과)\n`, 'cmd'); const c2 = await this.runTaskStreaming(p, `S7.${k}`, id, { noConfirm: true, inFlow: true, preset: { mode: 'auto' } }); if (c2 !== 0) code = c2; }
    step(3, code === 0 ? (weakened ? 'HOLD' : 'OK') : hold.length ? 'HOLD' : 'FAIL');
    const rest = failed.slice(1).filter(k => !dependents.includes(k));
    if (code === 0 && weakened) end(false, `⏸ ${id} ${label[kind]} 재시험은 통과했지만 시험 기준 보정에서 테스트 약화가 의심됩니다. 사람 확인 후에만 통과로 인정(${hold.join(' · ')})`);
    else if (code !== 0 && hold.length) end(false, `⏸ ${id} ${label[kind]} 아직 실패. 사람 확인 필요: ${hold.join(' · ')}`);
    else if (code === 0) end(true, `${id} E2E 오류 보완 완료. ${label[kind]}${dependents.length ? '·' + dependents.map(k => label[k]).join('·') : ''} 재시험 통과${rest.length ? ` · 남은 실패: ${rest.map(k => label[k]).join('·')} → 🩹 한 번 더` : ''}`);
    else end(false, `${id} E2E 오류 보완 후에도 ${label[kind]} 실패. 🩹 를 한 번 더 실행하세요(반복되면 담당자 확인: Doc/gen/${id}/E2E_REPAIR.md)`);
    this.api.record('e2e-repair', `${id} ${kind} round ${round} → ${code === 0 && !weakened ? 'PASS' : hold.length ? 'HOLD' : 'FAIL'}`);
  }

  // 2026-10-26 (Atlas Studio 규약 이식 — 검토자 분리·근거 등급): 🩹 독립 판정.
  //   tools/Harness/e2e-judge.js = 새 Claude 세션(이전 대화 이어받지 않음)·읽기 전용 도구로 실패 원인을 다시 분류하고,
  //   판정 근거(경로:줄 + 원문 인용)를 evidence_check.py 가 기계로 확인 → Doc/gen/<ID>/E2E_REPAIR.result.json
  async judgeRepair(p, id, kind, round) {
    const js = path.join(path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'e2e-judge.js');
    // 2026-11-26 R130: 창에서 고른 모델을 그대로 씀(1664행 하네스 호출과 같은 방식)
    const model = this.getState().model || p.claudeModel;
    const env = this.api.claudeEnv ? this.api.claudeEnv(p, model) : Object.assign({ CLAUDE_BIN: p.claude || '' }, model ? { CLAUDE_MODEL: model } : {});
    await this.spawnStream(p, qArg(p.node || 'node'), [qArg(js), id, kind, ...(round ? ['--round', String(round)] : [])], { env }, 'task', `독립 판정 ${id} ${kind}`);
    const e = readEnvelope(p, path.join(p.genDir, id, 'E2E_REPAIR.result.json'));
    if (e.state !== 'error' && round && e.round && Number(e.round) !== Number(round)) return { state: 'error', why: `판정 회차 불일치(봉투 ${e.round} ≠ 수선 ${round})`, issues: [] };
    return e;
  }
  // 테스트 약화 검사(보정 전 --snapshot / 보정 후 --compare → Doc/gen/<ID>/E2E_EXPECTFIX.result.json)
  async weakenCheck(p, id, mode) {
    const py = path.join(path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'verify', 'weaken_check.py');
    await this.spawnStream(p, qArg(p.python || 'python'), [qArg(py), id, mode], {}, 'task', `테스트 약화 검사 ${mode}`);
    return mode === '--compare' ? readEnvelope(p, path.join(p.genDir, id, 'E2E_EXPECTFIX.result.json')) : null;
  }

  // 1.9.17: splitKinds 작업 = kind 마다 1단계(args[0] 을 kind 로 바꿔 실행). 테스트 실패(exit 1 등)는 다음 단계를 계속 돌리고,
  //   실행 환경 실패(2 node_modules 없음 · 4 다른 E2E 실행 중 · 5 BE/FE 미기동)는 나머지를 미실행으로 남긴다(같은 원인으로 전부 실패하므로).
  async runSplitKinds(p, task, vars, id) {
    const api = this.api; const kinds = task.splitKinds; const titles = task.splitTitles || {};
    const fid = ++flowSeq; const t0 = Date.now(); const sid = String(vars.inputs.ids || vars.inputs.id || id || '').trim();
    const names = kinds.map((k, i) => `E2E ${i + 1}/${kinds.length} ${titles[k] || k}`);
    this.post({ type: 'fb', state: 'start', id: fid, title: task.title || task.id, screen: sid, steps: names.map((name, i) => ({ no: i + 1, name, kind: 'task', optional: false })), md: 'Doc/e2e/results/_summary.md' });
    const res = []; let halt = null;
    for (let i = 0; i < kinds.length; i++) {
      const no = i + 1;
      if (halt) { res.push({ no, status: 'NOT_RUN', code: null }); this.post({ type: 'fb', state: 'step', id: fid, no, status: 'NOT_RUN' }); continue; }
      // 2026-10-22 사용자 지시: CRUD 가 실패하면 권한별 CRUD 는 실행하지 않고 SKIP(같은 저장 경로라 결과가 의미 없음)
      const dep = E2E_DEPENDS[kinds[i]]; const di = dep ? kinds.indexOf(dep) : -1;
      if (di >= 0 && di < i && res[di] && res[di].status !== 'OK') {
        res.push({ no, status: 'SKIP', code: null }); this.post({ type: 'fb', state: 'step', id: fid, no, status: 'SKIP', note: `${titles[dep] || dep} ${res[di].status} → 실행 안 함` });
        this.out('task', `\n⏭ [${no}/${kinds.length}] ${names[i]}, SKIP (${titles[dep] || dep} 실패 → 실행하지 않음)\n`, 'warn'); continue;
      }
      this.out('task', `\n── [${no}/${kinds.length}] ${names[i]}\n`, 'cmd');
      this.post({ type: 'fb', state: 'step', id: fid, no, status: 'RUN' });
      const tmpl = [kinds[i], ...(task.args || []).slice(1)];
      const extra = tmpl.flatMap(a => { const v = api.subst(a, vars); return /\$\{input:/.test(a) && task.splitArgs ? v.split(/\s+/).filter(Boolean) : (v === '' ? [] : [v]); });
      const s0 = Date.now(); let code = null;
      try { code = await this.execShell(p, task, vars, extra, id, { inFlow: true }); } catch (e) { code = -1; this.out('task', `예외: ${e.message}\n`, 'bad'); }
      const sec = Math.round((Date.now() - s0) / 1000); const status = code === 0 ? 'OK' : 'FAIL';
      res.push({ no, status, code });
      this.post({ type: 'fb', state: 'step', id: fid, no, status, code, sec });
      if ([2, 4, 5].includes(code)) { halt = code; this.out('task', `실행 환경 실패(exit ${code}). 나머지 E2E 단계는 실행하지 않습니다\n`, 'bad'); }
    }
    const okN = res.filter(r => r.status === 'OK').length; const failN = res.filter(r => r.status === 'FAIL').length; const sec = Math.round((Date.now() - t0) / 1000);
    const skipN = res.filter(r => r.status === 'SKIP').length;
    const summary = `${failN ? '✖' : '✅'} ${task.title || task.id} — OK ${okN} · 실패 ${failN}${skipN ? ` · SKIP ${skipN}` : ''}${halt ? ` · 미실행 ${kinds.length - okN - failN - skipN} (exit ${halt})` : ''} · ${sec}s`;
    this.post({ type: 'fb', state: 'end', id: fid, ok: !failN && !halt, warn: false, summary, sec });
    this.out('task', `\n${summary}\n`, failN || halt ? 'bad' : 'ok');
    const first = res.find(r => r.status !== 'OK'); return first ? (first.code == null ? halt : first.code) : 0;
  }

  // 1.9.17: run-e2e.cmd 는 Playwright 출력을 실행별 로그 파일(Doc/e2e/logs/run_<RUNID>_<kind>.log)로만 쓴다 → 화면에는 "output goes to the log file" 뿐이었다.
  //   stdout 의 'RUNID … - log <path>' 줄로 파일을 알아내 1초 간격으로 새로 붙은 줄을 Task Log·Flow 단계 카드로 흘린다(카드는 ok/x 줄로 테스트별 결과를 집계).
  logTailer() {
    const { StringDecoder } = require('string_decoder'); const dec = new StringDecoder('utf8');
    let file = null, pos = 0, rest = '', timer = null;
    const emit = ln => { const tx = ln.replace(/\x1b\[[0-9;]*[A-Za-z]/g, ''); if (!tx.trim()) return; this.out('task', `  │ ${tx}\n`, /^\s*(x|✘)\s+\d+\s/.test(tx) ? 'bad' : /^\s*(ok|✓)\s+\d+\s/.test(tx) ? 'ok' : ''); };
    const pump = () => {
      if (!file) return;
      try {
        const size = fs.statSync(file).size; if (size <= pos) return;
        const fd = fs.openSync(file, 'r'); const b = Buffer.alloc(size - pos); fs.readSync(fd, b, 0, b.length, pos); fs.closeSync(fd); pos = size;
        rest += dec.write(b); const lines = rest.split(/\r?\n/); rest = lines.pop(); lines.forEach(emit);
      } catch { }
    };
    return {
      onLine: ln => { if (file) return; const m = /^RUNID\s+\S+\s+-\s+log\s+(.+?)\s*$/.exec(ln); if (m) { file = m[1]; timer = setInterval(pump, 1000); } },
      stop: () => { if (timer) clearInterval(timer); pump(); rest += dec.end(); if (rest.trim()) emit(rest); rest = ''; }
    };
  }

  // 1.7.7: 스크립트 실행 본체 — 워크벤치 '작업 출력' 탭에 스트리밍 + 실제 exit code. 확장의 runShell(VS Code 작업 터미널) 도 여기로 위임.
  //   사유: 워크스페이스 터미널 프로파일(-NoExit · shellIntegration off)에서 VS Code 작업이 종료를 못 잡아 exit undefined(✗ 경고)·'실행 중' 고착 (2026-10-19 GAP/E2E).
  async execShell(p, task, vars, extraArgs, id, xopts = {}) {
    const api = this.api;
    const script = api.subst(task.script, vars); if (!fs.existsSync(script)) { this.out('task', `스크립트 없음: ${script}\n`, 'bad'); return; }
    // 1.9.14: 새 화면 생성 작업(steps.json newScreen:true) 단독 실행 — 기존 생성분 확인. 체인 안(inFlow)은 체인 시작 때 이미 물었다
    if (task.newScreen && !xopts.inFlow) { const sid = (vars.inputs.id || (vars.inputs.ids || '').split(/\s+/)[0] || id || '').toUpperCase(); if (sid && !(await this.confirmExistingPage(p, sid, task.title || task.id))) { api.record(task.id, `(중지, 기존 생성분) ${sid}`); return 4; } }
    const args = extraArgs || api.buildArgs(task, vars); const cwd = api.subst(task.cwd || path.dirname(script), vars);
    try { this.panel.reveal(undefined, true); this.post({ type: 'showTab', tab: 'log', auto: true }); } catch { }
    // 1.9.6: E2E(run-e2e.cmd · steps.json requireServers) 는 BE/FE 가 떠 있어야 한다 — 미기동이면 먼저 기동(메뉴·스테퍼·체인 모든 경로가 여기를 지난다)
    if ((task.requireServers || /run-e2e\.cmd$/i.test(script)) && process.env.VIBE_SKIP_SERVER_CHECK !== '1') { // VIBE_SKIP_SERVER_CHECK=1 은 모의(spawn 가로채기) 테스트 전용
      const ok = await this.ensureServers(p, Array.isArray(task.requireServers) ? task.requireServers.map(Number) : null);
      if (!ok) { api.record(task.id, `(선행 실패, BE/FE 미기동) ${path.basename(script)} ${args.join(' ')}`); api.afterTask(task.id, 5); return 5; }
    }
    const histId = (vars.inputs.id || (vars.inputs.ids || '').split(/\s+/)[0] || '').toUpperCase(); let hdir = null;
    try { hdir = history.begin(Object.assign({}, p, { pageDirOf: api.pageDirOf }), histId, task.id, `${path.basename(script)} ${args.join(' ')}`, null, { source: xopts && xopts.inFlow ? 'chain' : 'menu', label: task.title || task.id, job: this.jobId || '', win: this.free ? 'vma' : 'vmu' }); this.recBegin(hdir); } catch { }
    api.record(task.id, `${path.basename(script)} ${args.join(' ')}`);
    let cmd, a;
    if (task.kind === 'node') { cmd = p.node; a = [script, ...args]; }
    else if (task.kind === 'python') { cmd = p.python || 'python'; a = [script, ...args]; }
    else if (task.kind === 'powershell') { cmd = p.powershell || 'powershell'; a = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, ...args]; }
    else { cmd = 'cmd'; a = ['/c', script, ...args]; }
    // 1.7.5: 하네스(repair-loop 등)가 같은 최신 CLI·이 창의 모델 선택을 쓰도록 CLAUDE_BIN/CLAUDE_MODEL 전달
    const cenv = api.claudeEnv ? api.claudeEnv(p, this.getState().model || p.claudeModel) : {};
    const tail = /run-e2e\.cmd$/i.test(script) ? this.logTailer() : null; // 1.9.17: E2E 실행별 로그 실시간 이어 읽기
    if (this.stopReq && (this.chainN || 0) > 0) { this.out('task', `⏹ 중지 요청 뒤라 실행하지 않음: ${task.title || task.id}\n`, 'warn'); if (hdir) try { history.finish(Object.assign({}, p, { pageDirOf: api.pageDirOf }), hdir, null); } catch { } return null; } // 2026-11-20: 중지 직후 다음 단계 프로세스가 뜨던 빈틈(16:06:51 engine_gate)
    const renv = xopts.resume ? Object.assign({ VM_RESUME: '1', VM_RESUME_RUN: String(xopts.resume) }, xopts.resumeInner ? { VM_RESUME_INNER: String(xopts.resumeInner) } : {}) : {}; // 재개 원장: 원장에 둔 측정 도구 실행 ID(VM_RESUME_INNER)와 도구 진행 기록을 대조 if (xopts.resume) this.out('task', `↻ 단계 안 재개 신호 전달(VM_RESUME=1 · ${xopts.resume}). 스크립트가 지원하면 끊긴 지점부터\n`, 'warn'); // 2026-11-20
    const code = await this.spawnStream(p, cmd, a, { spawn: { cwd }, env: Object.assign({}, cenv, renv), onLine: tail ? tail.onLine : null, hist: hdir }, 'task', task.title);
    if (tail) tail.stop();
    if (hdir) try { history.finish(Object.assign({}, p, { pageDirOf: api.pageDirOf }), hdir, code); } catch { }
    api.afterTask(task.id, code);
    if (this.headless) { if (this.jobId) mirrorHistory(p); return code; } // P7: 창 없는 실행기는 화면 갱신(Status·FLOW HTML)을 하지 않는다. 업무 작업의 이력은 열린 VMU 창에 반영
    this.post({ type: 'status', html: statusHtml(p, histId || id || '') });
    // 작업 종료 후 FLOW/history 탭도 자동 갱신
    this.post({ type: 'flow', html: flow.innerHtml(p, '') });
    this.post({ type: 'history', view: 'rev', html: history.innerHtml(p, 'date', '', 'all', 'rev', this.free ? 'vma' : '') });
    this.post({ type: 'history', view: 'task', html: history.innerHtml(p, 'date', '', 'all', 'task', this.free ? 'vma' : '') });
    return code;
  }
}

// ── HTML ──
const REC_TYPES = new Set(['out', 'chat', 'fb', 'todos', 'run', 'claude', 'html', 'showTab']); // Console 녹화 대상 = Task Log, AI 대화, 흐름 보드, 할 일, 실행 끝, 결과 HTML
/** 녹화한 Console 을 Workbench 와 같은 화면으로 다시 보여 주는 창. 입력 칸은 숨기고, 이 창에서 누른 실행 단추는 무시(파일 열기, 링크만 처리) */
function openConsoleReplay(api, it) {
  const p = api.paths(); const msgs = history.recRead(it.dir);
  const panel = vscode.window.createWebviewPanel('vibeManager.consoleReplay', `🕒 Console 다시 보기 · ${(it.label || it.task || '').slice(0, 30)}`, vscode.ViewColumn.Active, { enableScripts: true, retainContextWhenHidden: true });
  let page = html({ claudeSession: '' }, p, { steps: api.loadSteps() });
  page = page.replace('</head>', '<style>#pbox{display:none!important}</style></head>');
  panel.webview.html = require('./tiptheme').inject(page);
  let started = false;
  const run = async () => {
    if (started) return; started = true;
    const head = { type: 'chat', role: 'meta', text: `🕒 다시 보기 · ${it.label || it.task} · ${history.fmtLocal(it.start)}${it.end ? ` → ${history.fmtLocal(it.end)}` : ''} · 실행 때 Console 창 녹화 ${msgs.length}건(입력, 실행 단추는 동작하지 않음)` };
    try { await panel.webview.postMessage(head); for (let i = 0; i < msgs.length; i += 200) { for (const x of msgs.slice(i, i + 200)) panel.webview.postMessage(x); await new Promise(r => setTimeout(r, 30)); } } catch { /* 창 닫힘 */ }
  };
  panel.webview.onDidReceiveMessage(m => {
    run();
    if (m && m.type === 'openExternal' && m.file) { try { openWithOS(p, null, m.file); } catch { } }
    else if (m && m.type === 'mdlink' && m.href) { try { let f = String(m.href).split('#')[0]; try { f = decodeURIComponent(f); } catch { } f = path.resolve(p.root, f); if (fs.existsSync(f)) vscode.window.showTextDocument(vscode.Uri.file(f), { preview: true }); else if (/^https?:/i.test(m.href)) vscode.env.openExternal(vscode.Uri.parse(m.href)); } catch { } }
  });
  setTimeout(run, 2500); // 웹뷰가 먼저 메시지를 보내지 않아도 2.5초 뒤 재생
  return panel;
}
// 2026-12-03 사용자 지시 'VMU Console 에도 VMA 와 같은 색, 글자 크기': VMA 덮어쓰기 규칙(body.vma ...)을 VMU 창(body.vmu)의 Console(#chat)과 입력 칸에 같은 값으로 붙임
//   규칙을 두 벌로 적지 않고 VMA 규칙에서 만들어 값이 늘 같음. Status 탭 카드(.kpi), 배경 빛(.vmo-aur), Log 탭(#log, .logbody)은 Console 밖이라 VMU 는 종전대로
// 2026-12-04 사용자 지시 'CONSOLE 창의 FONT 사이즈, BOLD, 윤곽 등 스타일을 VMU 에도': 선택자를 괄호 밖 쉼표에서만 나눔.
//   종전 split(',') 는 :is(b,strong,th,.mdh) 안에서 잘라 VMA 결론 굵기 400 규칙이 VMU 에서 깨진 선택자가 되어 버려짐(VMU 결론 700 그대로였음)
function selSplit(s) { const out = []; let d = 0, b = 0; for (let k = 0; k < s.length; k++) { const c = s[k]; if (c === '(') d++; else if (c === ')') d--; else if (c === ',' && d === 0) { out.push(s.slice(b, k)); b = k + 1; } } out.push(s.slice(b)); return out; }
function vmuCssOf(css) {
  const out = [];
  for (const rule of String(css).replace(/\/\*[\s\S]*?\*\//g, '').split('}')) {
    const i = rule.indexOf('{'); if (i < 0) continue; const sels = selSplit(rule.slice(0, i)).map(x => x.trim()).filter(x => /^body\.vma(?![\w-])/.test(x));
    if (!sels.length) continue; const m = [];
    for (const x of sels) {
      const rest = x.slice('body.vma'.length);
      if (/\.kpi|\.vmo-aur|#log|\.logbody|\.ccpin/.test(rest)) continue; // .ccpin = VMA 고정 프롬프트 모양(투명 + 눌린 모양, 12-03 VMA 지시)만 VMA 전용
      if (!rest) m.push('body.vmu #chat'); // 변수, 글자 크기 = Console 안만
      else if (/^[.:]/.test(rest)) { const sp = rest.indexOf(' '); m.push(sp < 0 ? `body.vmu${rest} #chat` : rest.slice(sp + 1).startsWith('#chat') ? `body.vmu${rest}` : `body.vmu${rest.slice(0, sp)} #chat ${rest.slice(sp + 1)}`); } // 테마 class(.vscode-dark)
      else if (/^ #chat/.test(rest)) m.push('body.vmu' + rest);
      else if (/^ \.pbox/.test(rest)) m.push('body.vmu' + rest); // 입력 칸
      else m.push('body.vmu #chat' + rest);
    }
    if (m.length) out.push(m.join(',') + '{' + rule.slice(i + 1) + '}');
  }
  return out.join('\n');
}
function html(wb, p, state) {
  const h = htmlCore(wb, p, state); const a = h.indexOf('<style>'), b = h.indexOf('</style></head>');
  if (a < 0 || b < 0) return h;
  return h.slice(0, b) + '\n/* VMU Console = VMA 와 같은 색, 글자 크기(vmuCssOf) */\n' + vmuCssOf(h.slice(a, b)) + '\n' + h.slice(b);
}
function htmlCore(wb, p, state) {
  // 1.7.4: 워크벤치 좌측 메뉴 영역 제거(사용자 지시 "메뉴 Layer 없어도 됨") — 전체 메뉴는 사이드바(vibeManager.menu) 하나로.
  //        sidebar 항목 실행은 vibeManager.runQuick → workbench.quick() → onMsg('quick') 경로 그대로.
  // 1.7.2: 모델 드롭다운 — 목록 = 설정 vibeManager.modelList (+ 전역 claudeModel · 세션 선택값이 목록에 없으면 추가)
  const modelList = (p.modelList && p.modelList.length ? p.modelList : []).filter(x => x && x.id).map(x => ({ id: String(x.id), label: String(x.label || x.id) }));
  for (const extra of [p.claudeModel, state.model]) if (extra && !modelList.some(x => x.id === extra)) modelList.push({ id: extra, label: extra });
  // 2026-12-07 표시 순서 = 등급(Fable → Opus → Sonnet → Haiku)·버전 높은 순(model-list.js order). 이미 저장된 목록도 같은 순서로
  try { const od = require('./model-list').order(modelList); modelList.splice(0, modelList.length, ...od); } catch { }
  // 2.0.0: 모델명은 짧게 — claude-fable-5-2 → Fable 5.2 · claude-3-5-sonnet-… → Sonnet 3.5 · 별칭(opus 등) → Opus · 그 외는 원문. 원래 ID 는 툴팁
  const defLabel = (p.language === 'ko' ? '기본' : 'Default'); // 설정 모델명은 옆의 사용 중 표시가 보여 준다(좁은 폭에서 겹쳐 잘리지 않게)
  const modelOpts = `<option value=""${!state.model ? ' selected' : ''}>${esc(defLabel)}</option>` +
    modelList.map(x => `<option value="${esc(x.id)}" title="${esc(x.id)}"${state.model === x.id ? ' selected' : ''}>${esc(x.label !== x.id ? x.label : mShort(x.id))}</option>`).join('') +
    `<option value="__custom__">${esc(String(t(p, 'model_custom')).replace(/^\P{L}+/u, ''))}</option>`;
  // 2.0.0: 프롬프트 창 아이콘 = 단일 색상 선 아이콘(컬러 이모지 배제) · 문구는 UI 사전에서 앞 이모지만 뗀다
  const pic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const PI = { plus: pic('<path d="M12 5v14M5 12h14"/>'), slash: pic('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M14 8l-4 8"/>'), pin: pic('<path d="M12 21.5s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10.5" r="2.3"/>'),
    newwin: pic('<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-1M9.5 13.5h4M11.5 11.5v4"/>'), phone: pic('<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.3h2"/>'),
    bolt: pic('<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>'), up: pic('<path d="M12 19V5.5M6 11.5l6-6 6 6"/>'), stop: pic('<rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/>'),
    trash: pic('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>'), refresh: pic('<path d="M20 11a8 8 0 0 0-14.5-3.5M4 4v4h4M4 13a8 8 0 0 0 14.5 3.5M20 20v-4h-4"/>'), pencil: pic('<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5zM14.5 6l3.5 3.5"/>'),
    compass: pic('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>') };
  // 2026-11-12 사용자: 상단 탭 아이콘 = VM 아이콘 색(테라코타) 단색. 고정 탭 6개 + 동적 탭(FLOW·비교·폴더·파일)
  const TI = { chat: pic('<path d="M12 3l1.8 5.7 5.7 1.8-5.7 1.8L12 18l-1.8-5.7-5.7-1.8 5.7-1.8z"/>'), logs: pic('<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7 9.5l3 2.5-3 2.5M12.5 14.5H17"/>'), log: pic('<path d="M8.5 7h11M8.5 12h11M8.5 17h11M4.5 7h.3M4.5 12h.3M4.5 17h.3"/>'), status: pic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'), hist: pic('<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>'), thist: pic('<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5v-1a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M8.5 10.5h7M8.5 14.5h7"/>'), flow: pic('<path d="M4 20h16M7 20v-7M12 20V6M17 20V10"/>'), diff: pic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>'), dir: pic('<path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>'), file: pic('<path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v4h4M9 12h6M9 16h6"/>') };
  const noEm = s => String(s).replace(/^(?:(?:\p{Extended_Pictographic}|[✎✴★])[\uFE0F\u200D]*\s*)+/u, '');
  const curMode = state.permissionMode || 'bypassPermissions';
  const FREE = !!(wb && wb.free); const FN = freeName(); // 2026-12-03 공통 작업 창(화면 ID 없음)
  // 2026-12-04 사용자 지시 'VMU 의 상단 프롬프트 고정은 Log 오른쪽': VMA = History 바로 옆(종전), VMU = Log 탭 오른쪽
  const PINBOX = '<span class="ccpin tpin" id="ccPin" hidden title="누르면 펼침, 두 번 누르면 그 프롬프트 위치로 이동"><span class="ccpb"></span></span>';
  // 2026-12-04 사용자 '작업 고르기 클릭 시 목록 읽는 중에 시간이 많이 소요': 웹뷰가 미리 만든 pick.json 을 직접 읽음(확장 프로세스가 멈춰 있어도 열림)
  let pickUrl = ''; try { // 2026-12-04 VMU 도 작업 고르기(UI 작업만)
    pickUrl = String(wb.panel.webview.asWebviewUri(vscode.Uri.file(require('./task-pick').pickPath(p.root)))); } catch { /* 창 없음(시험) = 확장 쪽 자료만 */ }
  const CCV = consoleStyle() === 'claude'; // 2026-12-03 Console = Claude Code 표시 방식(설정 vibeManager.consoleStyle)
  return `<!doctype html><html><head><meta charset="utf-8"><style>
:root{--b:var(--vscode-editorWidget-border,#444);--vm:#D77A56;--ok:${require('./webview-kit').OK_COLOR};--warn:var(--vscode-editorWarning-foreground,#d29922);--bad:var(--vscode-errorForeground,#f85149)}
body.vscode-light,body.vscode-high-contrast-light{--vm:#C55F3D}
body.vscode-dark,body.vscode-high-contrast{color-scheme:dark}body.vscode-light,body.vscode-high-contrast-light{color-scheme:light}
*{box-sizing:border-box}
body{font:12px var(--vscode-font-family);color:var(--vscode-foreground);margin:0;height:100vh;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:1fr auto;grid-template-areas:"top" "bottom"}
#top{grid-area:top;overflow:hidden;padding:6px 10px;display:flex;flex-direction:column;min-height:0}
#bottom{grid-area:bottom;border-top:1px solid var(--b);padding:6px 10px;min-width:0} /* 2026-11-22 사용자: 프롬프트에 긴 줄을 붙여넣어도 창 가로 스크롤 없음(body 열 minmax(0,1fr) + textarea 줄바꿈) */

/* 모델 표시 박스 (1.7: 하드코딩 셀렉트 제거 → Claude Code 공식 /model 사용 안내) */
.modelbox{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border:1px solid var(--b);border-radius:3px;font-size:11px;background:var(--vscode-editorWidget-background,transparent);user-select:text;max-width:220px;overflow:hidden}
.modelbox .mlbl{opacity:.65;font-weight:600}
.modelbox #modelName{font-family:var(--vscode-editor-font-family);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* 오른쪽 상단 탭 (언더라인) */
.rsbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:4px 0 6px;padding:7px 10px;border:1px solid var(--vscode-inputValidation-warningBorder,#d29922);border-radius:8px;background:rgba(210,153,34,.10);font-size:12px}.rsbar[hidden]{display:none}.rsbar .rs-t{flex:1;min-width:200px}.rsbar .rs-t b{font-weight:600}.rsbar .rs-m{color:var(--vscode-descriptionForeground)}.rsbar button{font:inherit;font-size:11.5px;padding:2px 10px;border-radius:5px;cursor:pointer;border:1px solid var(--b);background:transparent;color:inherit}.rsbar button.rs-go{background:var(--vscode-button-background);color:var(--vscode-button-foreground);border-color:transparent}
.rtabs{display:flex;gap:0;margin-bottom:4px;flex-wrap:wrap;align-items:center;border-bottom:1px solid var(--b)}
.rtabs .rtb{background:transparent;color:var(--vscode-foreground);border:0;border-bottom:2px solid transparent;padding:5px 12px;margin:0;cursor:pointer;border-radius:0;font-size:12px;opacity:.65;display:inline-flex;align-items:center;gap:5px}
.rtabs .rtb svg{width:14px;height:14px;fill:none;stroke:var(--vm);color:var(--vm);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}
.rtabs .rtb .ti{display:contents}
.rtabs .rtb:hover{opacity:1}
.rtabs .rtb.on{opacity:1;border-bottom-color:var(--vm);font-weight:700}
.pchip.tpon{background:var(--vscode-list-hoverBackground);border-color:var(--vscode-focusBorder,rgba(127,127,127,.5))}
/* 2026-12-04 VMA 작업 고르기 하단 POPUP(대분류 → 중분류 → 상세). 굵게 쓰지 않음 */
.tpick{position:fixed;z-index:60;background:var(--vscode-editorWidget-background,#252526);color:var(--vscode-foreground);border:1px solid var(--vscode-widget-border,rgba(127,127,127,.35));border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.35);font-size:12px;font-weight:400;max-width:calc(100vw - 16px);overflow:hidden}
.tpick *{font-weight:400}
.tpick .tph{display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--vscode-widget-border,rgba(127,127,127,.25))}
.tpick .tpm{opacity:.6;font-size:11px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tpick .tpr{background:transparent;border:1px solid var(--vscode-widget-border,rgba(127,127,127,.35));color:inherit;border-radius:5px;padding:1px 8px;cursor:pointer;font-size:11px}
.tpick .tpr:hover{background:var(--vscode-list-hoverBackground)}
.tpick .tpc{display:flex;max-height:min(55vh,420px)}
.tpick .tpcol{width:170px;flex:none;overflow:auto;padding:4px 0;border-right:1px solid var(--vscode-widget-border,rgba(127,127,127,.2))}
.tpick .tpcol:last-child{border-right:0}
/* 2026-12-04 사용자 지시 '하위 단계 목록이 길면 POPUP 이 위로 커지면서 앞 단계 목록 위치가 바뀜. 아래에서 열리므로 세로 하단 정렬': 열마다 항목을 아래로 붙임(넘치면 margin auto = 0 이라 스크롤 그대로) */
.tpick .tpcol{display:flex;flex-direction:column}
.tpick .tpcol>*{flex:none}
.tpick .tpcol>:first-child{margin-top:auto}
.tpick .tpcol.wide{width:440px;flex:1 1 440px;min-width:240px}
.tpick .tpi{display:flex;align-items:center;gap:8px;padding:5px 10px;cursor:pointer}
.tpick .tpi:hover{background:var(--vscode-list-hoverBackground)}
.tpick .tpi.sel{background:var(--vscode-list-activeSelectionBackground,rgba(0,120,212,.35));color:var(--vscode-list-activeSelectionForeground,inherit)}
.tpick .tpl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tpick .tpn,.tpick .tpa{opacity:.6;font-size:11px}
.tpick .tpd{flex-direction:column;align-items:stretch;gap:1px}
.tpick .tpx{opacity:.6;font-size:10.5px}
.tpick .tpe{padding:8px 10px;opacity:.75}
#chat.rpl{visibility:hidden}
.tpick .tps{display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--vscode-widget-border,rgba(127,127,127,.25))}
.tpick .tps input{flex:1;min-width:0;background:var(--vscode-input-background);color:var(--vscode-input-foreground,inherit);border:1px solid var(--vscode-input-border,rgba(127,127,127,.35));border-radius:5px;padding:3px 8px;font-size:12px;outline:none}
.tpick .tps input:focus{border-color:var(--vscode-focusBorder,rgba(0,120,212,.8))}
.tpick.tfon .tps{display:none}
.tpick .tff{width:min(640px,calc(100vw - 32px))}
.tpick .tff .tpt{white-space:nowrap}
.tpick .tfb{max-height:min(60vh,480px);overflow:auto;padding:4px 10px}
.tpick .tfr{padding:6px 0;border-bottom:1px solid var(--vscode-widget-border,rgba(127,127,127,.15))}
.tpick .tfl{opacity:.75;font-size:11px;margin-bottom:4px}
.tpick .tfi{width:100%;box-sizing:border-box;background:var(--vscode-input-background);color:var(--vscode-input-foreground,inherit);border:1px solid var(--vscode-input-border,rgba(127,127,127,.35));border-radius:5px;padding:3px 8px;font-size:12px;outline:none}
.tpick .tfi:focus{border-color:var(--vscode-focusBorder,rgba(0,120,212,.8))}
.tpick .tfo{max-height:150px;overflow:auto;margin-top:3px;border:1px solid var(--vscode-widget-border,rgba(127,127,127,.2));border-radius:5px}
.tpick .tfo.tfck{max-height:180px;margin-top:0}
.tpick .tfo1{display:flex;align-items:center;gap:8px;padding:3px 8px;cursor:pointer}
.tpick .tfo1:hover{background:var(--vscode-list-hoverBackground)}
.tpick .tfo1.sel{background:var(--vscode-list-activeSelectionBackground,rgba(0,120,212,.35));color:var(--vscode-list-activeSelectionForeground,inherit)}
.tpick .tfo1 .tpx{flex:none;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tpick .tfcs{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px}
.tpick .tfc{display:inline-flex;align-items:center;gap:4px;padding:1px 4px 1px 8px;border-radius:10px;background:var(--vscode-badge-background,rgba(127,127,127,.3));color:var(--vscode-badge-foreground,inherit);font-size:11px}
.tpick .tfx{cursor:pointer;padding:0 4px;opacity:.8}
.tpick .tfx:hover{opacity:1}
.tpick .tfrd{display:flex;gap:6px}
.tpick .tfrb{padding:2px 14px;border:1px solid var(--vscode-widget-border,rgba(127,127,127,.35));border-radius:12px;cursor:pointer}
.tpick .tfg{flex-wrap:wrap;gap:4px;margin-bottom:4px}
.tpick .tfw{padding:2px 0 4px;opacity:1;color:var(--vscode-editorWarning-foreground)}
.tpick .tfgb{padding:1px 10px;font-size:11px}
.tpick .tfrb.sel{background:var(--vscode-button-background,#0e639c);color:var(--vscode-button-foreground,#fff);border-color:transparent}
.tpick .tfa{display:flex;align-items:center;gap:8px;padding:6px 10px;border-top:1px solid var(--vscode-widget-border,rgba(127,127,127,.25))}
.tpick .tfmsg{flex:1;color:var(--vscode-errorForeground,#f48771);font-size:11px}
.tpick .tfok{background:var(--vscode-button-background,#0e639c);color:var(--vscode-button-foreground,#fff);border:0;border-radius:5px;padding:4px 12px;cursor:pointer;font-size:12px}
.tpick .tfok:hover{background:var(--vscode-button-hoverBackground,#1177bb)}
.tpick .tpsc{opacity:.6;font-size:11px;white-space:nowrap;max-width:240px;overflow:hidden;text-overflow:ellipsis}
.tpick .tpsep{height:1px;margin:4px 8px;background:var(--vscode-widget-border,rgba(127,127,127,.35))}
.tpick .tpat{opacity:.7;font-size:11px;margin-right:8px;font-variant-numeric:tabular-nums}
.tpick .tpcol.tlw{width:620px;flex:1 1 620px}
.rtabs .rtb .nb{display:inline-block;margin-left:5px;padding:0 4px;border-radius:7px;font-size:9px;font-weight:700;line-height:14px;vertical-align:top;background:var(--vscode-activityBarBadge-background,#d33);color:var(--vscode-activityBarBadge-foreground,#fff)}
#busy{display:none;align-items:center;gap:6px;margin-left:auto;padding-right:4px;font-size:11px;opacity:.9}
#busy.on{display:inline-flex}
#busy .label{opacity:.75;max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* 2026-12-04 사용자 지시 '응답 중 상단 스피너 대신 아이콘 색 이중 진자가 불규칙하게 움직이는 애니메이션': #busy 의 .spinner → svg.dpend(dpTick 이 실제 이중 진자 식으로 움직임) */
#busy .dpend{width:16px;height:16px;flex:none;overflow:visible;color:var(--vm)}
#busy .dpend line{stroke:currentColor;stroke-width:.7;stroke-linecap:round} /* 2026-12-04 13:19 사용자 지시 '이중진자의 동그라미 사이즈와 선 두께를 지금의 반으로': 선 1.4 → .7, 원 반지름 2.6, 3, 3, 1.3 → 1.3, 1.5, 1.5, .65 */
#busy .dpend circle{fill:currentColor}
#busy .dpend .dpv{opacity:1}
#busy .dpend .dpc{fill:#f4f6fb;opacity:.95} /* 2026-12-04 사용자 지시 '이중진자 시작점을 동그란 포인트, 가운데 화이트 계열 = VM 로고를 가지고 움직이는 모양': 시작점 = 아이콘 색 원(r 3). 13:0x 사용자 '끝이 흰색이 아닌 가운데가 흰색': 흰색 계열 점(r 1.3)은 두 팔이 만나는 가운데 관절(dpB1, r 3) 안에 두고 관절과 같이 움직임 */
/* 2026-12-04 사용자 지시 'VMA 의 이중진자 아이콘을 상단에서 제거하고 Console 맨 아래 Crafting 왼쪽 움직이는 아이콘 자리에': VMA 는 같은 svg(#dpend)를 진행 줄(.ccsp)의 ✻ 자리로 옮김(ccSpin) */
/* 2026-12-04 사용자 지시 'VMA 에 적용한 동작 스피너(이중 진자)를 VMU 에도': VMU 도 상단에서 숨기고 진행 줄로 옮김 */
#busy .dpend{display:none}
/* 2026-12-07 사용자 지시 '이중진자운동 아이콘을 지금의 1.5배 정도': 18px → 27px(viewBox 그대로라 팔, 원, 선 두께가 같이 1.5배). 글자 줄 가운데를 맞추려고 vertical-align -5px → -9px. VMA, VMU 공통 */
.dpwait{margin:2px 0 0 0}
/* 개선안 20261217100309_SELF: 크기, 선, 원, 가운데 흰색 = webview-kit.js dpCss(VMO Agent 탭과 같은 1벌). 진행 줄 전용 .dpv 만 여기 둠 */
${require('./webview-kit').dpCss(['.dpwait', '.ccsp'])}.ccsp .dpend .dpv{opacity:1}
.spinner{width:12px;height:12px;border:2px solid var(--vscode-foreground);border-right-color:transparent;border-radius:50%;animation:spin .8s linear infinite;display:inline-block;vertical-align:middle;opacity:.7}
@keyframes spin{to{transform:rotate(360deg)}}
.pulse{display:inline-block;opacity:.6;animation:pulse 1.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}

/* 일반 버튼 (필 스타일) */
button{background:var(--vscode-button-background);color:var(--vscode-button-foreground);border:0;padding:3px 10px;margin:1px;cursor:pointer;border-radius:3px;font-size:11px}
button.sec{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground)}

summary{cursor:pointer;font-weight:600;margin-top:6px}

#log,#chat,#status,#flow,#hist,#thist{flex:1;overflow:auto;background:var(--vscode-editor-background);border:1px solid var(--b);padding:6px;white-space:pre-wrap;font-family:var(--vscode-editor-font-family);font-size:12px;min-height:0}
/* 1.8.0: Log 탭 = BE Log | FE Log 2창 · Task Log 탭 */
#logs{flex:1;display:flex;flex-direction:column;min-height:0}
#logs .logpane{flex:1 1 0;display:flex;flex-direction:column;min-width:0;min-height:48px;overflow:hidden}
.lsplit{flex:none;height:7px;margin:1px 0;cursor:row-resize;position:relative;touch-action:none}
.lsplit::after{content:"";position:absolute;left:0;right:0;top:3px;height:1px;background:var(--b);transition:background .12s,height .12s,top .12s}
.lsplit:hover::after,.lsplit.drag::after{top:2px;height:3px;background:var(--vscode-sash-hoverBorder,var(--vscode-focusBorder))}
body.lsdrag{cursor:row-resize;user-select:none}
.loghead{display:flex;align-items:center;gap:6px;padding:2px 4px;font-size:11px}
.loghead .logttl{font-weight:700}
.loghead .logst{flex:1;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.loghead .latest{font-size:10px;padding:1px 6px;margin:0}
.logbody{flex:1;overflow:auto;background:var(--vscode-editor-background);border:1px solid var(--b);padding:6px;white-space:pre-wrap;font-family:var(--vscode-editor-font-family);font-size:12px;min-height:0}
#logwrap .loghead .latest{margin-left:auto}
/* 2026-11-18: Log 하위 탭(Task · FE · BE) + 공통 최신·지우기 */
.ltabs{display:flex;align-items:flex-end;gap:4px;padding:2px 2px 0;border-bottom:1px solid var(--b);flex:none}
.ltabs .ltl{flex:1;min-width:0;display:flex;gap:2px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.ltabs .ltl[hidden]{display:none}
.ltabs .ltl[hidden]+.latest{margin-left:auto}
.ltabs .ltb{background:transparent;color:var(--vscode-foreground);border:1px solid transparent;border-bottom:none;border-radius:4px 4px 0 0;padding:3px 10px;font-size:11px;cursor:pointer;opacity:.7;display:flex;align-items:center;gap:6px;margin:0;white-space:nowrap;flex:none}
.ltabs .ltb.on{opacity:1;font-weight:700;border-color:var(--b);background:var(--vscode-editor-background)}
.ltabs .ltb .logst{opacity:.65;font-weight:400;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ltabs .ltb .logst:empty{display:none}
.ltabs .ltb .nb{font-size:9px;background:var(--vscode-badge-background);color:var(--vscode-badge-foreground);border-radius:6px;padding:0 4px}
.ltabs .latest{font-size:10px;padding:1px 6px;margin:0 0 2px;white-space:nowrap;flex:none}
#logs .lpane{flex:1;min-height:0;border-top:none}
#history{flex:1;display:flex;flex-direction:column;min-height:0}
#history .hpane{border-top:none}
.htabs .ltb svg{width:12px;height:12px}
.htabs .latest.on{font-weight:700;outline:1px solid var(--vscode-focusBorder);outline-offset:-1px}
#chat,#status,#flow,#hist,#thist{white-space:normal;font-family:var(--vscode-font-family)}
.m{margin:4px 0;padding:4px 6px;border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere} /* 2026-11-22 사용자: 붙여넣은 긴 줄(경로·URL·SQL)이 창 가로 스크롤을 만들지 않게 줄바꿈 */
.m.user{background:var(--vscode-input-background);border-left:3px solid var(--vscode-focusBorder)}
.m.assistant{border-left:3px solid rgba(63,185,80,.35)}
.m.meta{opacity:.6;font-size:11px}
.m.mdet summary{cursor:pointer;white-space:normal}
.m.mdet .mb{white-space:pre-wrap;font-size:10.5px;margin:3px 0 0 14px;max-height:240px;overflow:auto;font-family:var(--vscode-editor-font-family)}
.m.htmlv{padding:0;border:1px solid var(--vscode-panel-border,#8884);border-radius:4px;white-space:normal;overflow:hidden;margin:6px 0}
.m.htmlv .hvh{display:flex;align-items:center;gap:8px;padding:3px 8px;background:var(--vscode-sideBarSectionHeader-background,#8882);font-size:11.5px}
.m.htmlv .hvh b{font-weight:600}.m.htmlv .hvh .hvt{opacity:.65}.m.htmlv .hvh .sp{flex:1}
.m.htmlv .hvh button{font-size:11px;padding:1px 8px;cursor:pointer}
.m.htmlv .hvh button.hvi{display:inline-flex;align-items:center;justify-content:center;width:22px;height:20px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--vscode-icon-foreground,var(--vscode-foreground));opacity:.75;cursor:pointer}.m.htmlv .hvh button.hvi:hover{opacity:1;background:var(--vscode-toolbar-hoverBackground,rgba(128,128,128,.2))}.m.htmlv .hvh button.hvi:focus-visible{outline:1px solid var(--vscode-focusBorder)}
.m.htmlv iframe{display:block;width:100%;height:480px;border:0;background:transparent}
.m.htmlv.fold iframe{display:none}
details.m{padding:3px 6px;background:transparent;opacity:1;max-height:none;overflow:visible}
details.m summary{cursor:pointer;list-style:revert;font-size:11px;opacity:.8;white-space:pre-wrap;font-weight:400}
details.m[open] summary{opacity:1;font-weight:600}
details.m .mb{white-space:pre-wrap;margin-top:4px;max-height:360px;overflow:auto;font-family:var(--vscode-editor-font-family);font-size:11px;background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.08));padding:4px 6px;border-radius:3px}
details.m.tool{border-left:3px solid var(--warn)}
details.m.result{border-left:3px solid color-mix(in srgb,var(--vscode-focusBorder) 40%,transparent)}

.cmd{color:#58a6ff}.ok{color:var(--ok)}.bad{color:var(--bad)}.warn{color:var(--warn)}.none{opacity:.35}
/* 1.8.4: Claude 상황판 (run 보드 + Step 카드) */
.run{margin:6px 0 14px}
details.runq{border-left:3px solid var(--vscode-focusBorder);background:var(--vscode-input-background)}
details.runq summary{font-weight:600;font-size:12px;opacity:1}
/* 1.9.30: 질문 줄 기본 한 줄(넘치면 …) · 펼치면 전문 */
.runq{border-left:3px solid var(--vscode-focusBorder);background:var(--vscode-input-background)}
.runq .rq1{font-weight:600;font-size:12px;opacity:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
details.runq[open]>summary.rq1{white-space:nowrap}
details.runq .mb{font-family:var(--vscode-font-family);font-size:12px}
/* 2026-11-17 사용자: 보드 반투명 — 상태색 --acc 하나로 면·선 틴트 · 배율 --kf(면 0.45)·--kl(선 0.85) · 미리보기에서 사용자가 고른 값 */
.board{--acc:88,166,255;--hl:255,255,255;--kf:.45;--kl:.85;position:relative;overflow:hidden;margin-top:8px;border:1px solid rgba(var(--hl),calc(.08*var(--kl)));border-radius:10px;
  background:linear-gradient(180deg,rgba(var(--acc),calc(.07*var(--kf))),rgba(var(--hl),calc(.02*var(--kf))) 40%,rgba(0,0,0,calc(.08*var(--kf))));
  box-shadow:inset 0 1px 0 rgba(var(--hl),calc(.06*var(--kl))),0 0 0 1px rgba(var(--acc),calc(.18*var(--kl))),0 6px 18px rgba(0,0,0,calc(.22*var(--kf)))}
.board.running{--acc:210,153,34}.board.done{--acc:63,185,80}.board.bad{--acc:248,81,73}
body.vscode-light .board,body.vscode-high-contrast-light .board{--hl:0,0,0;background:linear-gradient(180deg,rgba(var(--acc),calc(.06*var(--kf))),rgba(255,255,255,calc(.6*var(--kf))) 40%,rgba(0,0,0,calc(.015*var(--kf))));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 0 0 1px rgba(var(--acc),calc(.22*var(--kl))),0 4px 14px rgba(0,0,0,calc(.08*var(--kf)))}
/* 1.8.9: 로그용 색상 클래스(.bad/.ok/.warn)가 보드 전체 글자색으로 상속되지 않게 — 상태는 배지·테두리·번호만 */
.board,.board .step,.board .stext,.board .m,.board summary{color:var(--vscode-foreground)}
.board .sbody details.m.tool.bad>summary,.board .bk-st.bad,.board .m.meta.bad{color:var(--bad)}
.bhead{display:flex;align-items:center;gap:14px;padding:12px 14px;background:radial-gradient(120% 140% at 0% 0%,rgba(var(--acc),calc(.22*var(--kf))),rgba(var(--acc),calc(.04*var(--kf))) 55%,transparent 80%);border-bottom:1px solid rgba(var(--hl),calc(.05*var(--kl)))}
.bstep{display:flex;align-items:baseline;font-family:var(--vscode-editor-font-family);min-width:96px;flex:none}
.bstep .bcur{font-size:26px;font-weight:700;line-height:1;color:rgb(var(--acc));text-shadow:0 0 12px rgba(var(--acc),.35)}.bstep .bsl{font-size:16px;opacity:.6;margin:0 3px}.bstep .btot{font-size:16px;font-weight:600;opacity:.85}.bstep .bsll{font-size:10px;opacity:.65;margin-left:6px}
.bmid{flex:1;min-width:0}
.btitle{font-weight:700;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:15px}
.cltgt{font-size:11px;opacity:.9;margin:2px 0}.cltgt .clb{height:3px;border-radius:3px;background:rgba(var(--hl),calc(.07*var(--kf)));overflow:hidden;margin-top:2px}.cltgt .clb i{display:block;height:100%;background:var(--ok)}.cltgt.over{color:var(--vscode-editorWarning-foreground,#d29922)}.cltgt.over .clb i{background:var(--vscode-editorWarning-foreground,#d29922)}
.bbar{height:4px;border-radius:4px;background:rgba(var(--hl),calc(.07*var(--kf)));margin:6px 0 5px;overflow:hidden}
.bbar i{display:block;height:100%;width:0;border-radius:4px;transition:width .5s ease;background:linear-gradient(90deg,rgba(var(--acc),.65),rgb(var(--acc)));box-shadow:0 0 8px rgba(var(--acc),.55)}
.board.running .bbar i{background:linear-gradient(90deg,rgba(var(--acc),.5),rgb(var(--acc)),rgba(var(--acc),.5));background-size:200% 100%;animation:bshine 1.6s linear infinite}
@keyframes bshine{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.board.running .bbar i{animation:none}}
.bnow{font-size:11px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:14px}
.bkpis{display:flex;gap:10px;flex:none;align-items:center}
.bk{text-align:center;min-width:44px}.bk b{display:block;font-size:16px;font-family:var(--vscode-editor-font-family);line-height:1.1;font-variant-numeric:tabular-nums;font-weight:600}.bk span{font-size:10px;opacity:.5}
.bk .bk-st{opacity:1;font-size:11px;padding:3px 10px;border-radius:999px;font-family:var(--vscode-font-family);border:1px solid rgba(var(--acc),calc(.35*var(--kl)));background:rgba(var(--acc),calc(.14*var(--kf)));color:rgb(var(--acc))}
.board .bk-st.running{--acc:210,153,34}.board .bk-st.done{--acc:63,185,80}.board .bk-st.bad{--acc:248,81,73}
body.vscode-light .board .bk .bk-st{filter:saturate(1.2) brightness(.85)}
.bsteps{padding:8px 10px;display:flex;flex-direction:column;gap:6px}
details.step{border:1px solid rgba(var(--hl,255,255,255),calc(.06*var(--kl,1)));border-radius:8px;background:rgba(var(--hl,255,255,255),calc(.025*var(--kf,1)));transition:background .15s}
details.step:hover{background:rgba(var(--hl,255,255,255),calc(.045*var(--kf,1)))}
details.step[open]{background:rgba(var(--hl,255,255,255),calc(.035*var(--kf,1)))}
details.step>summary{display:flex;align-items:center;gap:8px;padding:6px 8px;cursor:pointer;list-style:none;font-size:12px}
details.step>summary::-webkit-details-marker{display:none}
details.step>summary::before{content:'▸';opacity:.5;font-size:11px;width:8px}details.step[open]>summary::before{content:'▾'}
.step .sno{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;font-size:11px;font-weight:700;flex:none;background:rgba(127,127,127,calc(.18*var(--kf,1)));box-shadow:inset 0 0 0 1px rgba(var(--hl,255,255,255),calc(.1*var(--kl,1)))}
.step.done .sno{background:color-mix(in srgb,var(--ok) calc(18%*var(--kf,1)),transparent);color:var(--ok);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ok) calc(55%*var(--kl,1)),transparent)}
.step.running .sno{background:rgba(210,153,34,calc(.18*var(--kf,1)));color:#e3b341;box-shadow:inset 0 0 0 1px rgba(210,153,34,calc(.55*var(--kl,1)))}
.step.bad .sno{background:rgba(248,81,73,calc(.18*var(--kf,1)));color:#ff7b72;box-shadow:inset 0 0 0 1px rgba(248,81,73,calc(.55*var(--kl,1)))}.step.wait{opacity:.6}
body.vscode-light .step.done .sno{color:#1a7f37}body.vscode-light .step.running .sno{color:#9a6700}body.vscode-light .step.bad .sno{color:#cf222e}
.step .sttl{flex:0 1 auto;min-width:0;max-width:55%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600} /* 2026-11-19 사용자: 제목은 글자만큼 · 남는 폭은 상태(slast)가 씀(공백 대신 상세 상태) */
.step .schips{display:flex;gap:4px;flex:none}.step .sc{font-size:10px;padding:1px 6px;border-radius:9px;opacity:.85;white-space:nowrap;border:1px solid rgba(var(--hl,255,255,255),calc(.1*var(--kl,1)));background:rgba(var(--hl,255,255,255),calc(.04*var(--kf,1)))}
.step .slast{font-size:10px;opacity:.6;flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.step[open] .slast{display:none}
.sbody{padding:4px 8px 8px 30px;border-top:1px solid rgba(var(--hl,255,255,255),calc(.05*var(--kl,1)))}
.stext{white-space:pre-wrap;font-size:12px;margin:4px 0;padding:4px 6px;border-left:3px solid rgba(63,185,80,.35)}
.sbody details.m.tool{margin:2px 0}
.sbody details.m.tool.bad{border-left-color:var(--bad)}
.mr{white-space:pre-wrap;margin-top:4px;max-height:260px;overflow:auto;font-family:var(--vscode-editor-font-family);font-size:11px;border-left:2px solid var(--vscode-focusBorder);padding:4px 6px;opacity:.9}
.bfoot{padding:4px 10px 10px}.bfoot .m.meta{margin:2px 0;opacity:.85}.bfoot:empty{display:none}
.bfoot .m.meta.sum{padding:6px 10px;border-radius:6px;background:rgba(var(--acc),calc(.06*var(--kf)));border:1px solid rgba(var(--acc),calc(.12*var(--kl)))}
.board .chip{border:1px solid rgba(88,166,255,calc(.25*var(--kl)));background:rgba(88,166,255,calc(.1*var(--kf)));color:var(--vscode-foreground);padding:3px 9px;transition:background .15s,border-color .15s}
.board .chip:hover{background:rgba(88,166,255,calc(.2*var(--kf)));border-color:rgba(88,166,255,calc(.45*var(--kl)))}
details.bfinal{border-top:1px solid var(--b);padding:6px 10px 8px}
details.bfinal summary{cursor:pointer;font-weight:700;font-size:12px}
/* 1.9.30: LITE 질의 = Step 상황판 없이 질문 + 결과만 */
.blite{display:none;padding:6px 10px;font-size:12px;opacity:.8}
.run.lite>.board>.bhead,.run.lite>.board>.bsteps{display:none}
.run.lite>.board.running>.blite{display:block}
.run.lite>.board>details.bfinal{border-top:0}
.run.lite>.board>details.bfinal>summary{display:none}
.run.lite>.board>details.bfinal .ft{max-height:none;margin-top:0}
/* 1.8.9: Flow 보드(체인·단일 작업) */
.fboard .step .sdur{font-size:10px;opacity:.7;flex:none;font-family:var(--vscode-editor-font-family)}
.fboard .step .slast{max-width:none}
.ftail{margin:0;padding:4px 6px;max-height:220px;overflow:auto;white-space:pre-wrap;font-family:var(--vscode-editor-font-family);font-size:11px;opacity:.85;background:rgba(0,0,0,calc(.18*var(--kf,1)));border:1px solid rgba(var(--hl,255,255,255),calc(.04*var(--kl,1)));border-radius:6px}
body.vscode-light .ftail{background:rgba(0,0,0,calc(.035*var(--kf,1)))}
.ftail:empty{display:none}
.e2elist{margin:0 0 4px;font-size:11px;max-height:240px;overflow:auto}
.subl{margin:2px 0 4px;font-size:11px}.subrow{padding:1px 0;opacity:.85}.subrow.run{opacity:1;font-weight:600}.subrow.bad{color:var(--vscode-errorForeground,#f85149)}.subrow.warn{color:var(--vscode-editorWarning-foreground,#d29922)}
.e2elist .e2ehead{font-weight:700;margin:2px 0 3px}
.e2elist .e2erow{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:1px 0}
.e2elist .e2erow.fail{color:var(--bad)}.e2elist .e2erow.flaky{color:var(--warn)}.e2elist .e2erow.skip{opacity:.6}
.fboard .sbody .run{margin:4px 0 2px}
.fboard .sbody .run .board{margin-top:4px}
/* 1.9.0: Workbench 내부 탭 뷰어 */
.rtabs .rtb.dyn{display:inline-flex;align-items:center;gap:6px;max-width:260px}
.rtabs .rtb.dyn .tl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rtabs .rtb.dyn .tx{opacity:.5;font-size:11px;padding:0 2px;border-radius:3px}.rtabs .rtb.dyn .tx:hover{opacity:1;background:var(--vscode-list-hoverBackground)}
.dtab{display:none;flex:1;min-height:0;flex-direction:column;border:1px solid var(--b);background:var(--vscode-editor-background)}
.dtb{display:flex;align-items:center;gap:6px;padding:4px 6px;border-bottom:1px solid var(--b);font-size:11px;background:var(--vscode-editorWidget-background,transparent)}
.dtb .dtp{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--vscode-editor-font-family);opacity:.8}
.dtb .dtsp{opacity:.6;white-space:nowrap}
.dtb button{font-size:10px;padding:1px 7px;margin:0}
.dtc{flex:1;overflow:auto;padding:8px 12px;white-space:normal;font-family:var(--vscode-font-family)}
table.codet td.ln{user-select:none} /* 2026-11-23 선택, 복사에서 줄 번호 제외 */
.dte{flex:1;min-height:0;width:100%;box-sizing:border-box;resize:none;border:0;padding:8px;font:12px var(--vscode-editor-font-family);background:var(--vscode-editor-background);color:var(--vscode-editor-foreground,var(--vscode-foreground))}
.mdv{max-width:1100px;line-height:1.5;font-size:12.5px}
.mdv h1{font-size:18px;margin:10px 0 8px;padding-bottom:4px;border-bottom:1px solid var(--b)}.mdv h2{font-size:15px;margin:14px 0 6px;padding-bottom:3px;border-bottom:1px solid var(--b)}.mdv h3{font-size:13px;margin:12px 0 4px}.mdv h4,.mdv h5,.mdv h6{font-size:12px;margin:10px 0 4px;opacity:.9}
.mdv p{margin:4px 0 8px}.mdv ul,.mdv ol{margin:2px 0 8px;padding-left:22px}.mdv li{margin:2px 0}
.mdv code{font-family:var(--vscode-editor-font-family);font-size:11.5px;background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.12));padding:0 4px;border-radius:3px}
.mdv pre.mdcode{background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.1));padding:8px 10px;border-radius:4px;overflow:auto;font-size:11.5px;line-height:1.4;white-space:pre}
.mdv pre.mdcode code{background:transparent;padding:0}
.mdv blockquote{margin:6px 0;padding:4px 10px;border-left:3px solid var(--vscode-focusBorder);opacity:.9;background:rgba(127,127,127,.06)}
.mdv hr{border:0;border-top:1px solid var(--b);margin:10px 0}
.mdv a{color:var(--vscode-textLink-foreground,#58a6ff);cursor:pointer;text-decoration:none}.mdv a:hover{text-decoration:underline}.mdv a.pth{opacity:.9;border-bottom:1px dotted currentColor}
.mdtw{overflow:auto;margin:6px 0 10px}.mdt{border-collapse:collapse;font-size:11.5px;min-width:50%}.mdt th,.mdt td{border:1px solid var(--b);padding:3px 8px;vertical-align:top}.mdt th{background:var(--vscode-editorWidget-background,rgba(127,127,127,.12));position:sticky;top:0}.mdt tbody tr:nth-child(even){background:rgba(127,127,127,.05)}.mdtn{font-size:10px;opacity:.5;margin-top:2px}
.okk{color:var(--ok)}.badd{color:var(--bad)}.warnn{color:var(--warn)}
.csvw,.folderw,.diffw{font-size:11.5px}.csvn{font-size:11px;opacity:.75;margin-bottom:6px;display:flex;gap:8px;align-items:center}.csvf{width:200px;font-size:11px;padding:2px 6px;background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,var(--b))}.csvf::placeholder{color:var(--vscode-input-placeholderForeground)}
table.csvt{border-collapse:collapse;white-space:nowrap}table.csvt th,table.csvt td{border:1px solid var(--b);padding:2px 7px;max-width:520px;overflow:hidden;text-overflow:ellipsis}table.csvt th{position:sticky;top:0;background:var(--vscode-editorWidget-background,#252526);z-index:1;text-align:left}table.csvt td.ln,table.csvt td.num{text-align:right;opacity:.6;font-family:var(--vscode-editor-font-family)}table.csvt td.mono{font-family:var(--vscode-editor-font-family);opacity:.75}table.csvt tbody tr:hover{background:var(--vscode-list-hoverBackground)}
table.csvt.folder a{cursor:pointer;color:var(--vscode-textLink-foreground,#58a6ff)}table.csvt.folder a:hover{text-decoration:underline}.folderw a{cursor:pointer;color:var(--vscode-textLink-foreground,#58a6ff)}
.codew{font-family:var(--vscode-editor-font-family);font-size:11.5px}table.codet{border-collapse:collapse;width:100%}table.codet td{padding:0 8px;vertical-align:top;white-space:pre;line-height:1.45}table.codet td.ln{text-align:right;opacity:.4;user-select:none;width:1%;border-right:1px solid var(--b)}table.codet tr.hl td{background:rgba(210,153,34,.18)}
table.difft tr.dadd td.cd{background:rgba(63,185,80,.15)}table.difft tr.ddel td.cd{background:rgba(248,81,73,.15)}table.difft tr.gap td{text-align:center;opacity:.45;font-size:10px;padding:2px}table.difft tr.ctxh{display:none}.diffw.all table.difft tr.ctxh{display:table-row}.diffw.all table.difft tr.gap{display:none}
.imgw{display:flex;justify-content:center;padding:10px}.imgw img{max-width:100%;border:1px solid var(--b)}
details.bfinal .ft{white-space:pre-wrap;font-size:12px;max-height:420px;overflow:auto;margin-top:6px;padding:6px 8px;border-left:3px solid rgba(63,185,80,.35);background:var(--vscode-editor-background)}
.md{white-space:normal;line-height:1.5}.md>:first-child{margin-top:0}.md>:last-child{margin-bottom:0}.md .mdp{margin:4px 0}.md .mdh{font-weight:700;margin:10px 0 4px}.md .mdh1{font-size:1.25em}.md .mdh2{font-size:1.15em}.md .mdh3{font-size:1.05em}.md .mdh4{font-size:1em}.md .mdlist{margin:3px 0;padding-left:22px}.md li{margin:2px 0}.md .mdc{font-family:var(--vscode-editor-font-family);font-size:.95em;padding:0 4px;border-radius:3px;background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.18))}.md .mdpre{margin:6px 0;padding:6px 8px;overflow:auto;border-radius:4px;background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.15));font-family:var(--vscode-editor-font-family);font-size:11px;white-space:pre}.md .mdtw{overflow:auto;margin:6px 0}.md .mdt{border-collapse:collapse;font-size:11.5px}.md .mdt th,.md .mdt td{border:1px solid var(--vscode-panel-border,rgba(127,127,127,.35));padding:3px 8px;text-align:left;vertical-align:top}.md .mdt th{font-weight:600;background:var(--vscode-editorWidget-background,rgba(127,127,127,.12))}.md .mdq{margin:4px 0;padding:2px 8px;border-left:3px solid var(--vscode-textBlockQuote-border,#888);opacity:.9}.md .mdhr{border:0;border-top:1px solid var(--vscode-panel-border,#8884);margin:8px 0}.md a.mdl{color:var(--vscode-textLink-foreground);cursor:pointer;text-decoration:none}.md a.mdl:hover{text-decoration:underline}.md b{font-weight:700}
details.bfinal .ft.md{white-space:normal}

/* 1.8.3: UI Status 대시보드 */
.dash{display:flex;flex-direction:column;gap:10px;padding:2px}
.dhead{display:flex;align-items:center;gap:14px;padding:10px 14px;border-radius:8px;background:linear-gradient(135deg,var(--vscode-button-background) 0%,var(--vscode-editorWidget-background,transparent) 140%);color:var(--vscode-foreground)}
.dhead .did{font-size:22px;font-weight:800;letter-spacing:.5px;font-family:var(--vscode-editor-font-family)}
.dhead .dname{font-size:14px;font-weight:600}.dhead .dsub{font-size:11px;opacity:.75;margin-top:2px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px}
.kpi{border:1px solid var(--b);border-radius:8px;padding:8px 10px;background:var(--vscode-editorWidget-background,transparent);border-left:4px solid var(--b)}
.kpi .kv{font-size:20px;font-weight:700;line-height:1.1;font-family:var(--vscode-editor-font-family)}.kpi .kl{font-size:11px;opacity:.75;margin-top:2px}.kpi .ks{font-size:10px;opacity:.55}
.kpi.ok{border-left-color:rgba(63,185,80,.35)}.kpi.mid{border-left-color:rgba(210,153,34,.35)}.kpi.bad{border-left-color:rgba(248,81,73,.35)}
.dcard{border:1px solid var(--b);border-radius:8px;padding:8px 10px;background:var(--vscode-editorWidget-background,transparent)}
.dcard .dct{display:flex;align-items:center;gap:6px;font-weight:700;font-size:12px;margin-bottom:6px}
.dcols{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media (max-width:900px){.dcols{grid-template-columns:1fr}}
.stepper{display:flex;align-items:center;flex-wrap:wrap;gap:2px}
.stp{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:14px;border:1px solid var(--b);cursor:pointer;font-size:11px;white-space:nowrap;background:var(--vscode-editor-background)}
.stp:hover{background:var(--vscode-list-hoverBackground)}
.stp .dot{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;font-size:9px;background:var(--b)}
.stp.ok{border-color:var(--ok)}.stp.ok .dot{background:var(--ok);color:#fff}.stp.warn{border-color:var(--warn)}.stp.warn .dot{background:var(--warn);color:#fff}.stp.bad{border-color:var(--bad)}.stp.bad .dot{background:var(--bad);color:#fff}.stp.none{opacity:.6}
.stp .sn{font-size:10px;opacity:.6}
.stc{display:inline-block;width:10px;height:1px;background:var(--b)}
.chips{display:flex;flex-wrap:wrap;gap:4px}
.chip{display:inline-block;padding:2px 8px;border-radius:10px;border:1px solid var(--b);font-size:11px;cursor:pointer;text-decoration:none;color:var(--vscode-foreground);background:var(--vscode-editor-background)}
.chip:hover{background:var(--vscode-list-hoverBackground)}
.tl{display:flex;flex-direction:column;gap:3px}
.tli{display:flex;align-items:center;gap:8px;font-size:11px;padding:2px 0;border-bottom:1px dotted var(--b)}
.tli .tlt{font-family:var(--vscode-editor-font-family);opacity:.65;min-width:84px}.tli a{cursor:pointer;text-decoration:underline;flex:1}.tli .tln{opacity:.65;font-size:10px}.tli .tln.ok{color:var(--ok)}.tli .tln.bad{color:var(--bad)}

/* 2.0.0: 프롬프트 창 = Claude Code 입력창 형태 — 둥근 상자 1개(입력 + 아래 도구 줄) · 테두리·모드 글자·전송 버튼이 모드 색을 같이 쓴다 */
.pbox{--mc:var(--vscode-descriptionForeground,#9d9d9d);--mb:var(--vscode-input-border,var(--b));--mf:var(--vscode-button-background);border:1px solid var(--mb);border-color:color-mix(in srgb,var(--mb) 35%,transparent);border-radius:12px;background:var(--vscode-input-background);padding:8px 10px 6px;transition:border-color .15s ease,box-shadow .15s ease}
/* 모드 색(사용자 지정 2026-11-11): 자동승인·자동(수용) = 주황 · PLAN = 파랑 · 수동 = 흰색(밝은 테마에서는 글자색) */
.pbox[data-mode=bypassPermissions],.pbox[data-mode=acceptEdits]{--mc:#e8833a;--mb:#e8833a;--mf:#e8833a}
.pbox[data-mode=plan]{--mc:#4a9eff;--mb:#4a9eff;--mf:#4a9eff}
.pbox[data-mode=default]{--mc:#fff;--mb:#fff;--mf:#fff}.vscode-light .pbox[data-mode=default]{--mc:var(--vscode-foreground);--mb:var(--vscode-foreground);--mf:var(--vscode-foreground)}
.pbox:focus-within{border-color:color-mix(in srgb,var(--mb) 75%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--mb) 12%,transparent),0 3px 12px color-mix(in srgb,var(--mb) 22%,transparent)} /* 2026-11-19 사용자: 평소 은은하게(35%) · 커서 있을 때 1px + 옅은 그림자 */
.pbox textarea{display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;overflow-x:hidden;white-space:pre-wrap;text-wrap-mode:wrap;overflow-wrap:anywhere;word-break:break-word;min-height:44px;max-height:40vh;resize:none;background:transparent;color:var(--vscode-input-foreground);border:0;outline:0;padding:2px 2px 6px;font:13px/1.45 var(--vscode-font-family)}
.pbar{display:flex;align-items:flex-end;gap:4px;position:relative}
.pbar .pl{display:flex;align-items:center;gap:4px;flex-wrap:wrap;flex:1;min-width:0}
.pbar .pr{display:flex;align-items:center;gap:4px;flex:none;margin-left:auto}
.pbar .pr #send{order:9}
.pbar svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}
.pbar button{margin:0}
.pbar .pi{width:26px;height:26px;padding:0;border-radius:6px;background:transparent;color:var(--vscode-descriptionForeground,#9d9d9d);display:inline-flex;align-items:center;justify-content:center}
.pbar .pi:hover,.pbar .pi[aria-expanded=true]{background:var(--vscode-toolbar-hoverBackground,rgba(128,128,128,.2));color:var(--vscode-foreground)}
.pbar .pchip{display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px;border-radius:11px;background:var(--vscode-toolbar-hoverBackground,rgba(128,128,128,.16));color:var(--vscode-foreground);font-size:9.2px;max-width:100%;min-width:0}
.pbar .pchip svg{width:13px;height:13px;color:var(--vscode-descriptionForeground,#9d9d9d)}
.pbar .idbtn{outline:0;font-weight:600;cursor:pointer}.pbar .idbtn:hover{background:var(--vscode-toolbar-activeBackground,rgba(128,128,128,.3))}
.pbar .pwmode{flex:none;gap:3px}.pbar .pwmode select.dd{width:auto;max-width:96px;font-weight:600;cursor:pointer}.pbar .pwmode select.dd option{background:var(--vscode-dropdown-background);color:var(--vscode-dropdown-foreground)}
.pbar select.dd{background:transparent;border:0;padding:0;font-size:9.2px;color:inherit;max-width:190px;text-overflow:ellipsis;outline:0}
.pbar select.dd:focus-visible,.pbar button:focus-visible{outline:1px solid var(--vscode-focusBorder);outline-offset:1px}
.pbar select.dd option{background:var(--vscode-dropdown-background,#252526);color:var(--vscode-dropdown-foreground,#ccc)}
/* 모델 선택 폭 = 종전의 절반(칩 기준 166px → 83px 안팎) — 사용자 지정 2026-11-11 */
.pbar .pmodel select.dd{width:68px;max-width:68px}
.pbar .pmodel .modelbox{border:0;background:transparent;padding:0;border-radius:0;max-width:90px;font-size:8.8px;opacity:.6}
.pbar .pmodel .modelbox .mlbl{display:none}.pbar .pmodel .modelbox #modelName{font-family:inherit}
.pbar .psp{flex:1;min-width:4px}
.pbar .pmode{display:inline-flex;align-items:center;gap:4px;color:var(--mc);font-size:9.2px;font-weight:600;padding:0 4px}
.pbar .pmode select.dd{color:var(--mc);font-weight:600;cursor:pointer}
/* 모드 선택 폭 = 종전의 절반 — 사용자 지정 2026-11-11 */
.pbar .pmode select.dd{width:62px;max-width:62px}
.pbar .pgo{width:28px;height:28px;padding:0;border-radius:8px;background:var(--mf);color:var(--vscode-button-foreground,#fff);display:inline-flex;align-items:center;justify-content:center}
.pbox[data-mode] .pgo{color:#1b1b1b}.vscode-light .pbox[data-mode=default] .pgo{color:var(--vscode-editor-background,#fff)}
.pbar .pgo svg{stroke-width:2.2}.pbar .pgo:hover{filter:brightness(1.1)}.pbar .pgo:disabled{opacity:.45;cursor:default}
.pbar #stop,.pbox[data-mode] .pbar #stop{display:none;background:transparent;color:var(--mc);border:1px solid var(--mb)}
.pbox.busy .pbar #stop,.pbox.resp .pbar #stop{display:inline-flex}
/* 2026-11-13: 실행 중에도 전송 버튼을 둔다(누르면 대기열) · 대기열은 입력창 아래 */
#pq{display:flex;flex-direction:column;gap:3px;margin:5px 0 0;max-height:min(120px,22vh);overflow-y:auto}#pq:empty{display:none}
#pq .pqh{flex:none;position:sticky;top:0;background:var(--vscode-editor-background);z-index:1;font-size:10.5px;color:var(--vscode-descriptionForeground)}
#pq .pqi{flex:none;display:flex;align-items:center;gap:6px;padding:3px 6px 3px 8px;border:1px solid var(--b);border-radius:6px;font-size:11.5px;background:var(--vscode-editorWidget-background,transparent)}
#pq .pqn{flex:none;color:var(--vscode-descriptionForeground);font-variant-numeric:tabular-nums}
#pq .pqt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pq .pqw{flex:none;font-size:10.5px;color:var(--vscode-descriptionForeground);font-variant-numeric:tabular-nums}
#pq .pqb{flex:none;margin:0;padding:1px 8px;height:20px;border-radius:10px;font-size:10.5px;cursor:pointer;border:1px solid var(--vm);background:transparent;color:var(--vm)}
#pq .pqb:hover{background:var(--vm);color:var(--vscode-editor-background)}#pq .pqb[disabled]{opacity:.4;cursor:not-allowed}
#pq .pqx{flex:none;margin:0;padding:0 5px;height:20px;border:0;background:transparent;color:var(--vscode-descriptionForeground);cursor:pointer;font-size:12px}#pq .pqx:hover{color:var(--vscode-foreground)}
.pmw{position:relative;display:inline-flex}
.pmenu{position:absolute;left:0;bottom:30px;z-index:20;min-width:170px;display:flex;flex-direction:column;gap:1px;padding:4px;border-radius:8px;background:var(--vscode-menu-background,var(--vscode-editorWidget-background,#252526));border:1px solid var(--vscode-menu-border,var(--b));box-shadow:0 4px 14px rgba(0,0,0,.35)}
.pmenu[hidden]{display:none}
.pmenu .pm{display:flex;align-items:center;gap:8px;width:100%;padding:5px 8px;border-radius:5px;background:transparent;color:var(--vscode-menu-foreground,var(--vscode-foreground));font-size:12px;text-align:left}
.pmenu .pm:hover{background:var(--vscode-menu-selectionBackground,var(--vscode-list-hoverBackground));color:var(--vscode-menu-selectionForeground,var(--vscode-foreground))}
.pmenu .pmi{padding:5px 8px 3px;border-top:1px solid var(--b);margin-top:3px}
@media (prefers-reduced-motion:reduce){.pbox{transition:none}}
textarea{width:100%;box-sizing:border-box;min-height:64px;resize:vertical;background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,transparent);padding:6px;font:12px var(--vscode-font-family)}
input[type=text]{width:92px;background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,transparent);padding:3px 5px;border-radius:2px}
select.dd{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border:1px solid var(--vscode-input-border,transparent);padding:3px 6px;border-radius:3px;font-size:11px;cursor:pointer}
.idbtn{font-weight:700;outline:1px solid var(--vscode-focusBorder)}
.vsep{display:inline-block;width:1px;height:16px;background:var(--b);margin:0 2px;vertical-align:middle}
.row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:3px 0}
.hint{opacity:.6;font-size:11px}
.stg span{display:inline-block;margin:2px 8px 2px 0}
.files a{display:inline-block;margin:2px 8px 2px 0;cursor:pointer;text-decoration:underline}
.hi a{cursor:pointer;text-decoration:underline}
h4{margin:8px 0 2px 0}

/* 첨부 칩 */
#attached{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}
#attached:empty{display:none}
.chip{display:inline-flex;align-items:center;gap:4px;background:var(--vscode-badge-background);color:var(--vscode-badge-foreground);padding:2px 6px;border-radius:10px;font-size:11px}
.chip .x{cursor:pointer;opacity:.7;padding:0 2px}
.chip .x:hover{opacity:1}
.chip button.x{border:0;margin:0;background:transparent;color:inherit;font:inherit;line-height:1;border-radius:3px}
.stp:focus-visible,a.chip:focus-visible,a[data-hist]:focus-visible,.chip button.x:focus-visible{outline:1px solid var(--vscode-focusBorder);outline-offset:1px} /* 2026-12-01 R282(개선안 20261130104054_SELF) */
.stp[aria-disabled="true"],.rsbar button:disabled{opacity:.5;cursor:default} /* 개선안 20261204134509_SELF(R319): 누른 뒤 잠긴 실행 단추 */
a[data-open]:focus-visible,a[data-ext]:focus-visible{outline:1px solid var(--vscode-focusBorder)} /* 2026-12-02 R282(개선안 20261201010418_SELF) */

/* FLOW inner */
/* 2.0.2: FLOW 스타일은 flow-panel.js FLOW_CSS 한 곳(독립 패널과 공용). 탭 안에서는 바깥 틀 스크롤을 끄고 표만 스크롤 → 요약·표 머리글 고정 */
${flow.FLOW_CSS}
.dtc:has(> #flow){overflow-x:hidden;overflow-y:auto;padding:0;display:flex;flex-direction:column} /* 2026-11-25 창이 낮아 표 최소 높이(220px)가 안 들어가면 탭 본문이 스크롤 */
.dtc button[data-action]:disabled{opacity:.45;cursor:progress}
.dtc > #flow{flex:1;min-height:0;overflow:visible;padding:0;border:0}
.dtc > #flow #flow-rf{display:none} /* 탭 머리줄에 새로고침이 이미 있다 */

/* 이력 inner */
.hist-root{display:flex;flex-direction:column;height:100%}
.hist-top{display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-bottom:4px}
.hist-cols{flex:1;display:grid;grid-template-columns:46% 54%;gap:6px;min-height:0}
.hist-l,.hist-r{overflow:auto;padding:4px 6px;border:1px solid var(--b);border-radius:3px}
.hkv{border-collapse:collapse;margin:4px 0 6px 0;font-size:11.5px}.hkv td{padding:1px 8px 1px 0;vertical-align:top}.hkv td:first-child{opacity:.65;white-space:nowrap}
.hpre{white-space:pre-wrap;word-break:break-all;max-height:320px;overflow:auto;font-size:11px;background:var(--vscode-textCodeBlock-background);padding:6px;border-radius:3px}
.hcon{max-height:480px;font-family:var(--vscode-editor-font-family);white-space:pre}.hlog{margin:6px 0}
.hist-top .hqw{display:inline-flex;align-items:center;gap:6px;margin-left:auto}
.hist-top .hq{width:220px;max-width:40vw;height:22px;padding:0 8px;border-radius:4px;border:1px solid var(--vscode-input-border,var(--b));background:var(--vscode-input-background);color:var(--vscode-input-foreground);font:inherit;font-size:11px}
.hist-top .hq:focus{outline:1px solid var(--vscode-focusBorder);outline-offset:-1px}
.hist-top .hqn{font-size:10px;opacity:.65;font-variant-numeric:tabular-nums;white-space:nowrap}
.hit{padding:3px 5px;border-radius:3px;cursor:pointer;margin:2px 0;font-size:11px}
.hit:hover{background:var(--vscode-list-hoverBackground)}
.hit.hsel{background:var(--vscode-list-activeSelectionBackground);color:var(--vscode-list-activeSelectionForeground)}
.hit .task{opacity:.8}.hit .when{opacity:.6;font-size:10px}.hit .n{opacity:.6;font-size:10px}
.hit .st.ok{color:var(--ok)}.hit .st.bad{color:var(--bad)}.hit .st.run{color:var(--warn)}
.hit:focus-visible,.hf:focus-visible,a.lk:focus-visible{outline:1px solid var(--vscode-focusBorder);outline-offset:-1px}
.hf{padding:2px 4px;cursor:pointer;font-size:11px}
/* 2026-12-17 개선안 20261213054408_SELF(R572): 줄별 단추는 줄 오른쪽 끝 같은 자리, 글이 길면 말줄임 · 검색 숨김은 style.display='none'(인라인)이라 아래 display 에 덮이지 않음 */
.hit{display:flex;align-items:center;gap:4px;min-width:0}.hit>*{flex:none}.hit .task{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hit .hwb{flex:none;margin-left:auto}
.hf{position:relative;padding-right:56px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hf .hlive{position:absolute;right:4px;top:50%;transform:translateY(-50%);margin:0}
.hf:hover{background:var(--vscode-list-hoverBackground)}
.hf .k{display:inline-block;width:14px}
.hf.added .k{color:var(--ok)}.hf.deleted .k{color:var(--bad)}.hf.modified .k{color:var(--warn)}
/* ── 2026-11-20 사용자: Workbench 프리미엄 글래스모피즘(은은한 색감) · VMO·VMW 와 같은 변수 ── */
:root{--fg:var(--vscode-foreground);--a1:color-mix(in srgb,var(--vscode-charts-blue,#3794ff) 58%,#8b93a7);--a2:color-mix(in srgb,var(--vscode-charts-purple,#a371f7) 55%,#8b93a7);--a3:color-mix(in srgb,var(--vscode-charts-green,#3fb9a8) 50%,#8b93a7);
  --gok:color-mix(in srgb,var(--ok) 72%,#8b93a7);--gwarn:color-mix(in srgb,var(--warn) 72%,#8b93a7);--gbad:color-mix(in srgb,var(--bad) 70%,#8b93a7);
  --b:color-mix(in srgb,var(--fg) 12%,transparent);
  --gx1:color-mix(in srgb,var(--fg) 7.5%,transparent);--gx0:color-mix(in srgb,var(--fg) 3%,transparent);--gxb:color-mix(in srgb,var(--fg) 12%,transparent);
  --gxh:inset 0 1px 0 rgba(255,255,255,.10),inset 0 -1px 0 rgba(255,255,255,.02);--gxs:0 16px 40px -18px rgba(0,0,0,.55),0 2px 6px rgba(0,0,0,.18)}
body.vscode-light,body.vscode-high-contrast-light{--gxh:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -1px 0 rgba(255,255,255,.3);--gxs:0 14px 36px -18px rgba(40,60,120,.26),0 2px 6px rgba(40,60,120,.06);--gx1:color-mix(in srgb,#fff 62%,transparent);--gx0:color-mix(in srgb,#fff 40%,transparent);--gxb:color-mix(in srgb,#fff 85%,transparent);--b:color-mix(in srgb,var(--fg) 14%,transparent)}
body{background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--vscode-editor-background) 92%,#24304d),var(--vscode-editor-background) 70%)}
.vmo-aur{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.vmo-aur i{position:absolute;border-radius:50%;filter:blur(90px);opacity:.24;animation:vmoDrift 30s ease-in-out infinite alternate}
.vmo-aur i:nth-child(1){width:600px;height:600px;left:-160px;top:-240px;background:var(--a1)}
.vmo-aur i:nth-child(2){width:520px;height:520px;right:-170px;top:-140px;background:var(--a2);animation-duration:36s}
.vmo-aur i:nth-child(3){width:440px;height:440px;left:36%;bottom:-260px;background:var(--a3);opacity:.14;animation-duration:42s}
.vscode-light .vmo-aur i{opacity:.14}.vscode-light .vmo-aur i:nth-child(3){opacity:.09}
@keyframes vmoDrift{to{transform:translate(50px,34px) scale(1.06)}}
@media (prefers-reduced-motion:reduce){.vmo-aur i{animation:none}}
/* 상단 탭 = 유리 막대 + 선택 탭 유리 조각 */
#top{padding:8px 10px 4px}
.rtabs{border:1px solid var(--gxb);border-radius:14px;padding:4px;gap:2px;margin-bottom:6px;background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);box-shadow:var(--gxs),var(--gxh);-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%)}
.rtabs .rtb{border:1px solid transparent;border-radius:9px;padding:4px 11px;opacity:.68}
.rtabs .rtb:hover{background:var(--gx0);opacity:.95}
.rtabs .rtb.on{opacity:1;border-color:var(--gxb);background:linear-gradient(160deg,color-mix(in srgb,var(--fg) 13%,transparent),color-mix(in srgb,var(--fg) 5%,transparent));box-shadow:0 3px 10px -5px rgba(0,0,0,.4),var(--gxh)}
body.vscode-light .rtabs .rtb.on{background:linear-gradient(160deg,#fff,color-mix(in srgb,#fff 70%,transparent))}
/* 탭 본문 = 유리 면 */
#chat,#status,#flow,#hist,#thist,.logbody,.dtab,.hist-l,.hist-r{background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);border:1px solid var(--gxb);border-radius:14px;box-shadow:var(--gxs),var(--gxh);-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%)}
#chat,#status,#flow,#hist,#thist{padding:8px 10px}
.dtab{overflow:hidden}
.dtb{background:var(--gx0);border-bottom-color:var(--gxb)}
.dte{background:transparent}
#logs .lpane,#history .hpane{border-top-left-radius:0}
.ltabs{border-bottom-color:var(--gxb)}
.ltabs .ltb{border-radius:8px 8px 0 0}
.ltabs .ltb.on{border-color:var(--gxb);background:var(--gx1);box-shadow:var(--gxh)}
.hist-cols{gap:8px}
.hit{border-radius:7px}
/* 대화 · 상황판 */
.m{border-radius:8px}
.m.user{background:var(--gx1);border-left-color:color-mix(in srgb,var(--a1) 70%,transparent);box-shadow:var(--gxh)}
.m.assistant{border-left-color:color-mix(in srgb,var(--gok) 40%,transparent)}
.runq,details.runq{background:var(--gx1);border-left-color:color-mix(in srgb,var(--a1) 70%,transparent);border-radius:8px}
.board{border-radius:14px;-webkit-backdrop-filter:blur(18px) saturate(150%);backdrop-filter:blur(18px) saturate(150%)}
details.step{border-radius:10px}
details.bfinal .ft,.ftail{border-radius:8px}
.cmd{color:var(--a1)}.ok,.okk{color:var(--gok)}.bad,.badd{color:var(--gbad)}.warn,.warnn{color:var(--gwarn)}
/* UI Status 대시보드 */
.dhead{border-radius:14px;border:1px solid var(--gxb);background:linear-gradient(135deg,color-mix(in srgb,var(--a1) 22%,transparent),var(--gx0) 70%);box-shadow:var(--gxs),var(--gxh)}
.kpi,.dcard{border-color:var(--gxb);border-radius:12px;background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);box-shadow:var(--gxs),var(--gxh)}
.kpi{border-left-width:3px}
.kpi.ok{border-left-color:color-mix(in srgb,var(--gok) 40%,transparent)}.kpi.mid{border-left-color:color-mix(in srgb,var(--gwarn) 40%,transparent)}.kpi.bad{border-left-color:color-mix(in srgb,var(--gbad) 40%,transparent)}
.stp{background:var(--gx0);border-color:var(--gxb);box-shadow:var(--gxh)}
.stp.ok{border-color:color-mix(in srgb,var(--gok) 60%,transparent)}.stp.ok .dot{background:var(--gok)}.stp.warn{border-color:color-mix(in srgb,var(--gwarn) 60%,transparent)}.stp.warn .dot{background:var(--gwarn)}.stp.bad{border-color:color-mix(in srgb,var(--gbad) 60%,transparent)}.stp.bad .dot{background:var(--gbad)}
.dash .chip{background:var(--gx0);border-color:var(--gxb)}
/* 입력창 */
#bottom{border-top:none;padding:4px 10px 8px}
.pbox{border-radius:16px;background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);box-shadow:var(--gxs),var(--gxh);-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%)}
.pbar .pchip{background:var(--gx1);box-shadow:var(--gxh)}
.pbar .pgo{border-radius:10px}
#pq .pqi{border-color:var(--gxb);background:var(--gx0);border-radius:8px}
.pmenu{border-radius:12px;-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%);background:color-mix(in srgb,var(--vscode-menu-background,var(--vscode-editorWidget-background,#252526)) 82%,transparent);box-shadow:var(--gxs),var(--gxh)}
.rsbar{border-radius:12px}
/* 버튼 · 입력 */
button{border-radius:7px}
button.sec{background:var(--gx1);border:1px solid var(--gxb);box-shadow:var(--gxh);color:var(--vscode-foreground)}
button.sec:hover{background:color-mix(in srgb,var(--fg) 12%,transparent)}
input[type=text],select.dd{border-radius:7px}
#chat::-webkit-scrollbar,#status::-webkit-scrollbar,.logbody::-webkit-scrollbar,.dtc::-webkit-scrollbar,.hist-l::-webkit-scrollbar,.hist-r::-webkit-scrollbar{width:8px;height:8px}
#chat::-webkit-scrollbar-thumb,#status::-webkit-scrollbar-thumb,.logbody::-webkit-scrollbar-thumb,.dtc::-webkit-scrollbar-thumb,.hist-l::-webkit-scrollbar-thumb,.hist-r::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--fg) 14%,transparent);border-radius:8px}
.dtc > #flow{background:transparent;box-shadow:none;border-radius:0;-webkit-backdrop-filter:none;backdrop-filter:none} /* FLOW 탭 = 안쪽 머리·표가 유리 면(flow-panel.js FLOW_CSS) · 바깥 틀은 겹치지 않게 */
@media (prefers-reduced-transparency:reduce){.vmo-aur{display:none}.rtabs,#chat,#status,#flow,#hist,#thist,.logbody,.dtab,.hist-l,.hist-r,.board,.pbox,.pmenu{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--vscode-editor-background)}}
.pchip[hidden],.pm[hidden],.rtb[hidden],.ltb[hidden]{display:none!important}.ctxpie{display:inline-flex;align-items:center;gap:4px;font-size:11px;cursor:default}.ctxpie .cpb{stroke:var(--vscode-editorWidget-border,rgba(127,127,127,.35));opacity:.45}.ctxpie #ctxPct{display:none} /* 2026-12-08 사용자 지시: 도넛, 퍼센트 글자 숨김(값은 마우스 올림 안내) */.ctxpie .cpa{stroke:var(--vscode-charts-blue,#4c8dff)}.ctxpie.mid .cpa{stroke:var(--vscode-charts-yellow,#d29922)}.ctxpie.hi .cpa{stroke:var(--vscode-charts-red,#f85149)} /* 2026-12-03 공통 작업 창: 화면 ID 단추, BATCH JOB 요청 단추 중 하나만 */
/* 2026-12-03 Console = Claude Code 표시 방식: 프롬프트 상자, 세로 타임라인(점 + 줄), IN/OUT 상자, 아래 진행 줄 */
.run.cc .board{display:none!important}
.run.cc{margin:10px 0 16px}
.ccu{border:1px solid var(--vscode-input-border,rgba(128,128,128,.35));border-radius:6px;padding:6px 10px;background:var(--vscode-input-background,rgba(128,128,128,.06));white-space:pre-wrap;word-break:break-word;cursor:pointer;line-height:1.45}
/* 2026-12-10 사용자 지시 '프롬프트 입력값 Console 표시 = 3줄 넘으면 3줄 + Show more, 누르면 펼침'(VMA, VMU 공통). 첨부 칩 줄은 줄 수에서 뺌 */
.ccu .ccut{display:block;max-height:calc(1.45em * 3);overflow:hidden}
.ccu.clip3 .ccut{-webkit-mask-image:linear-gradient(to bottom,#000 calc(1.45em * 2.2),transparent calc(1.45em * 3));mask-image:linear-gradient(to bottom,#000 calc(1.45em * 2.2),transparent calc(1.45em * 3))}
.ccu.open .ccut{max-height:none;-webkit-mask-image:none;mask-image:none}
.ccu .ccux{display:block;background:none;border:none;color:var(--vscode-textLink-foreground);cursor:pointer;font-size:11px;padding:2px 0 0}
/* 2026-12-10 사용자 지시 'VM 이 잠깐 멈춘 상태 표시'(A 멈춤 띠, B 입력 즉시 반응). VMA, VMU, VMO 공통 */
.vmfz{padding:4px 10px;font-size:12px;background:var(--vscode-inputValidation-warningBackground,rgba(200,150,0,.18));color:var(--vscode-foreground);border-bottom:1px solid var(--vscode-inputValidation-warningBorder,rgba(200,150,0,.6))}
.vmpend{display:inline-block;margin:4px 0 4px 18px;padding:2px 8px;font-size:11px;border:1px dashed var(--vscode-input-border,rgba(128,128,128,.5));border-radius:10px;opacity:.85}
.cct .ccu{margin:4px 0 8px 18px}
.cct{margin:8px 0 0 2px}
.cci{position:relative;padding:2px 0 8px 20px;line-height:1.5}
.cci::before{content:'';position:absolute;left:3px;top:.55em;width:7px;height:7px;border-radius:50%;background:var(--vscode-descriptionForeground,#888);opacity:.8}
.cci::after{content:'';position:absolute;left:6px;top:calc(.55em + 11px);bottom:-2px;width:1px;background:rgba(128,128,128,.28)}
.cct>.cci:last-child::after{display:none}
.cci.tx::before{background:var(--vscode-foreground);opacity:.55}
.cci.ok::before{background:#74c991;opacity:1}
.cci.bad::before{background:#c74e39;opacity:1}
.cci.stop::before,.cci.warn::before{background:#e1c08d;opacity:1}
.cci.run::before{background:var(--vscode-descriptionForeground,#888);animation:ccblink 1s ease-in-out infinite}
@keyframes ccblink{50%{opacity:.2}}
.cci.th,.cci.mt{color:var(--vscode-descriptionForeground)}
.cci.th summary{cursor:pointer;list-style:none}.cci.th summary::-webkit-details-marker{display:none}
.cci .ccmd>:first-child{margin-top:0}.cci .ccmd>:last-child{margin-bottom:0}
.cch{word-break:break-word}.cch b{font-weight:600;margin-right:6px}
.cch .ccs{color:var(--vscode-descriptionForeground)}
.cch .ccf{font-family:var(--vscode-editor-font-family);font-size:.92em;margin-right:6px}
.ccm{color:var(--vscode-descriptionForeground);font-size:11px;margin-top:1px}
.ccl{display:grid;grid-template-columns:auto 1fr;column-gap:5px;row-gap:1px}.ccl .cclh{grid-column:1/-1;margin-bottom:1px}.ccl .ccli{display:contents}.ccl .ccln{text-align:right;opacity:.8}.ccl .cclt{overflow-wrap:anywhere} /* 2026-12-04 작업 목록 세로 배열(ccMeta) */
.ccio{border:1px solid rgba(128,128,128,.3);border-radius:5px;margin-top:5px;overflow:hidden;font-family:var(--vscode-editor-font-family);font-size:12px}
.ccr{display:grid;grid-template-columns:38px minmax(0,1fr)}
.ccr+.ccr{border-top:1px solid rgba(128,128,128,.22)}
.ccr.out{background:rgba(128,128,128,.07)}
.ccl{color:var(--vscode-descriptionForeground);font-size:10px;padding:5px 0 0 8px;letter-spacing:.04em}
.ccv{padding:4px 8px;white-space:pre-wrap;word-break:break-all}
.ccv.clip{max-height:60px;overflow:hidden;-webkit-mask-image:linear-gradient(to bottom,#000 50px,transparent 60px);mask-image:linear-gradient(to bottom,#000 50px,transparent 60px)}
.ccv.clip.eclip{max-height:10em;-webkit-mask-image:linear-gradient(to bottom,#000 calc(10em - 10px),transparent 10em);mask-image:linear-gradient(to bottom,#000 calc(10em - 10px),transparent 10em)}
.ccvw{min-width:0;max-height:40vh;overflow:auto}
.ccr{position:relative}.ccr .ccx{grid-column:2;justify-self:start;margin:0 0 4px 8px;background:none;border:none;color:var(--vscode-textLink-foreground);cursor:pointer;font-size:11px;padding:0}
.cccp{position:absolute;top:3px;right:4px;opacity:0;background:var(--vscode-editor-background);border:1px solid rgba(128,128,128,.35);border-radius:4px;color:var(--vscode-foreground);cursor:pointer;font-size:11px;padding:0 5px;transition:opacity .15s}
.ccr:hover .cccp,.cccode:hover .cccp{opacity:1}
.ccdiff.num>div{padding:0 8px 0 0}.ccln{display:inline-block;min-width:3.2em;padding:0 6px;text-align:right;color:var(--vscode-editorLineNumber-foreground,#858585);user-select:none}.ccctx{opacity:.8}.cchs{color:var(--vscode-descriptionForeground);padding-left:8px}
.ccm.ccwarn{color:#e1c08d}.ccm.ccstat{font-family:var(--vscode-editor-font-family)}
.ccsub{margin:4px 0 0;padding-left:10px;border-left:1px solid rgba(128,128,128,.28);font-size:12px}.ccsr{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--vscode-descriptionForeground)}.ccsr b{font-weight:600;color:var(--vscode-foreground)}.ccsr.old{display:none}.ccsr.run b::after{content:' …'}.ccsr.bad b{color:#c74e39}.ccsn{color:var(--vscode-descriptionForeground);font-size:11px}.ccsn:empty{display:none}
.cci.grp summary,.cchk summary,.cci.cmp summary{cursor:pointer;list-style:none}.cci.grp summary::-webkit-details-marker,.cchk summary::-webkit-details-marker,.cci.cmp summary::-webkit-details-marker{display:none}.cci.grp summary{color:var(--vscode-descriptionForeground)}.cci.grp summary:hover,.cchk summary:hover{color:var(--vscode-foreground)}.ccgb{margin-top:4px}.ccgb>.cci::after{display:none}
.cccmp{font-style:italic}.cchk{border:1px solid rgba(128,128,128,.3);border-radius:4px;padding:6px 10px;background:var(--vscode-input-background,rgba(128,128,128,.06));color:var(--vscode-foreground)}
.cceb{border:1px solid #c74e39;border-radius:5px;padding:6px 10px;background:rgba(199,78,57,.12);color:var(--vscode-errorForeground,#f85149);white-space:pre-wrap;word-break:break-word}.cci.eb::before{background:#c74e39;opacity:1}
.ccintr{font-style:italic;color:var(--vscode-descriptionForeground)}
.ccch{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px}.ccchip{border:1px solid rgba(128,128,128,.35);border-radius:4px;padding:0 6px;font-size:11px;text-decoration:none}.ccu.slash .ccslash{font-family:var(--vscode-editor-font-family);color:#d97757;font-weight:600}
.ccmd .mdh{font-weight:600;margin:10px 0 4px}.ccmd .mdh1{font-size:1.3em}.ccmd .mdh2{font-size:1.15em}.ccmd .mdh3{font-size:1.05em}
.ccmd code.mdc{font-family:var(--vscode-editor-font-family);font-size:.9em;padding:1px 4px;border-radius:4px;background:var(--vscode-textCodeBlock-background,rgba(128,128,128,.15))}
.cccode{position:relative;border:1px solid rgba(128,128,128,.3);border-radius:6px;margin:6px 0;overflow:hidden}.cccodeh{display:flex;justify-content:space-between;align-items:center;padding:2px 8px;font-size:11px;color:var(--vscode-descriptionForeground);background:rgba(128,128,128,.08)}.cccodeh .cccp{position:static}.cccode pre.mdpre{margin:0;border:none;border-radius:0}
.ccmd table.mdt{border-collapse:collapse}.ccmd .mdt th,.ccmd .mdt td{border:1px solid rgba(128,128,128,.35);padding:3px 8px}.ccmd .mdt th{background:rgba(128,128,128,.1);font-weight:600}.ccmd .mdq{border-left:3px solid rgba(128,128,128,.4);margin:4px 0;padding-left:10px;color:var(--vscode-descriptionForeground)}
.ccr.bad .ccv{color:var(--vscode-errorForeground,#f85149)}
.ccpre,.ccdiff{border:1px solid rgba(128,128,128,.3);border-radius:5px;margin-top:5px;padding:4px 8px;font-family:var(--vscode-editor-font-family);font-size:12px;white-space:pre-wrap;word-break:break-all;max-height:220px;overflow:auto}
.ccdiff{padding:2px 0}.ccdiff>div{padding:0 8px}
.ccdel{background:rgba(248,81,73,.14)}.ccadd{background:rgba(63,185,80,.14)}
/* 2026-12-03 Edit 좌우 분할 · Bash IN/OUT 색 · 프롬프트 상단 고정(그 실행의 Console 줄이 보이는 동안 위에 붙음) */
.ccsplit{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:2px 0}.ccsplit>div{padding:0 8px 0 0;min-width:0}.ccsplit>.ccR{border-left:1px solid rgba(128,128,128,.3)}.ccsplit>.ccgap{grid-column:1/-1;padding-left:8px}.ccsplit>.ccemp{background:rgba(128,128,128,.05)}
@media (max-width:520px){.ccsplit{grid-template-columns:minmax(0,1fr)}.ccsplit>.ccemp{display:none}.ccsplit>.ccR{border-left:0}}
.ccr.sh .shc{color:#d97757;font-weight:600}.ccr.sh .shf{color:var(--vscode-charts-blue,#3794ff)}.ccr.sh .shs{color:#ce9178}.ccr.sh .shv{color:#c586c0}.ccr.sh .sho{color:var(--vscode-descriptionForeground);font-weight:600}.ccr.sh .shm{color:var(--vscode-descriptionForeground);font-style:italic}
.ccr.sh .ocerr{color:var(--vscode-errorForeground,#f85149)}.ccr.sh .ocwarn{color:#e1c08d}.ccr.sh .ocok{color:var(--ok)}
/* 2026-12-03 사용자 지시 '스크롤하면 프롬프트가 안 보임. 보이는 Console 의 마지막 프롬프트는 항상 고정': 실행 상자 안 sticky 대신 Console 위 고정 줄(#ccPin, 높이 0 이라 내용이 밀리지 않음) */
.ccpin{position:sticky;top:0;height:0;z-index:5;overflow:visible}.ccpin[hidden]{display:none}
.ccpin>.ccpb{border:1px solid var(--vscode-input-border,rgba(128,128,128,.35));border-radius:6px;padding:4px 10px;background:linear-gradient(var(--vscode-input-background,rgba(128,128,128,.06)),var(--vscode-input-background,rgba(128,128,128,.06))),var(--vscode-editor-background);box-shadow:0 2px 6px rgba(0,0,0,.25);white-space:pre-wrap;word-break:break-word;max-height:4.4em;overflow:hidden;cursor:pointer;line-height:1.45}
.ccpin>.ccpb.open{max-height:40vh;overflow:auto}
/* 2026-12-03 사용자 지시 '상단 고정 프롬프트가 2줄 넘으면 말줄임표, 필요할 때만 펼침, 펼쳐도 높으면 스크롤': 접힘 = 2줄 + 말줄임표, 펼침 = 최대 40% 높이 + 세로 스크롤 */
.ccpin>.ccpb:not(.open){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;max-height:none;overflow:hidden;text-overflow:ellipsis}
.ccpin>.ccpb.open{display:block;max-height:40vh;overflow-y:auto;overscroll-behavior:contain}
/* 2026-12-03 사용자 지시 'VMA 상단 고정 프롬프트 BOARD = 투명 + 3D 로 들어간 느낌': 배경 투명(뒤 Console 은 흐림으로 가려 글자 읽힘) · 안쪽 그림자로 눌린 모양 · 위 테두리 어둡게, 아래 테두리 밝게 */
body.vma .ccpin>.ccpb,body.vmu .ccpin>.ccpb{background:rgba(128,128,128,.05);-webkit-backdrop-filter:blur(6px) saturate(120%);backdrop-filter:blur(6px) saturate(120%);border:1px solid rgba(128,128,128,.18);border-top-color:rgba(0,0,0,.06);border-bottom-color:rgba(255,255,255,.08);box-shadow:inset 0 1px 3px rgba(0,0,0,.12),inset 0 -1px 0 rgba(255,255,255,.05),0 1px 0 rgba(255,255,255,.03)}
/* 2026-12-17 사용자 지시 R553 '반투명 패널의 눌림 테두리와 그림자는 배경, 글자와 같은 정도로 불투명도를 낮춤': orch-orbit.js 210~211 줄 값에 맞춤. 위 테두리 .38 → .06, 안쪽 그림자 0 3px 6px .42 → 0 1px 3px .12, 밝은 선 .07/.05 → .05/.03 */
/* 2026-12-04 사용자 지시 '상단 고정 프롬프트를 HISTORY 옆 1ROW 3D 눌림 박스로': 탭 줄 안 1줄 상자(말줄임) · 남은 폭 차지 · 누르면 그 자리에서 아래로 펼침(불투명 배경, 높이 40vh 넘으면 스크롤) */
.rtabs .ccpin.tpin{position:relative;top:auto;height:auto;z-index:6;flex:1 1 140px;min-width:80px;margin:0 6px;align-self:center;overflow:visible}
.rtabs .ccpin.tpin[hidden]{display:none}
.rtabs .ccpin.tpin>.ccpb{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-height:none;-webkit-line-clamp:unset;line-clamp:unset;padding:2px 9px;font-size:11px;line-height:17px;border-radius:7px;cursor:pointer}
.rtabs:has(.ccpin.tpin>.ccpb.open){position:relative;z-index:30} /* 2026-12-04 화면 확인: 펼친 상자 2번째 줄부터 Console 영역에 가려짐(탭 줄 흐림 효과가 따로 쌓임 순서를 만듦) → 펼친 동안 탭 줄을 Console 위로 */
.rtabs .ccpin.tpin>.ccpb.open{position:absolute;left:0;right:0;top:0;white-space:pre-wrap;word-break:break-word;max-height:40vh;overflow-y:auto;overscroll-behavior:contain;z-index:20;background:var(--vscode-editor-background)}
body.vma.vscode-light .ccpin>.ccpb,body.vmu.vscode-light .ccpin>.ccpb{border-top-color:rgba(0,0,0,.06);border-bottom-color:rgba(255,255,255,.35);box-shadow:inset 0 1px 3px rgba(0,0,0,.07),inset 0 -1px 0 rgba(255,255,255,.25),0 1px 0 rgba(255,255,255,.2)}
/* 2026-12-03 사용자 지시 'VMU, VMA console 창에서 Ctrl+스크롤 시 확대/축소': Console 안 내용만 배율(--cz, 60~200%). 상자 크기는 그대로 */
#chat>*,.logbody>*,.dtc>*{zoom:var(--cz,1)} /* 2026-12-14 개선안 20261210045803_SELF(R408): 로그 칸, 파일 탭도 같은 배율 규칙 */
.cztip{position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:50;padding:2px 10px;border-radius:10px;font-size:11px;background:var(--vscode-editorWidget-background,#252526);color:var(--vscode-foreground);border:1px solid rgba(128,128,128,.35);box-shadow:0 2px 8px rgba(0,0,0,.3);pointer-events:none}.cztip[hidden]{display:none}
.ccmore{color:var(--vscode-descriptionForeground);font-size:11px;margin-top:2px}
.cctd{margin-top:3px}.cctdi.done{text-decoration:line-through;opacity:.6}.cctdi.now{font-weight:600}
.ccsp{margin:2px 0 0 0;color:var(--vscode-descriptionForeground);font-size:12px}
.ccsp .ccst{display:inline-block;color:#d97757;animation:ccspin 2.4s linear infinite}
@keyframes ccspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.cci.run::before,.ccsp .ccst{animation:none}}
.fname{background:none;border:1px solid transparent;border-radius:4px;color:var(--vscode-foreground);font:inherit;font-weight:600;padding:1px 4px;cursor:text;max-width:60vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fname:hover{border-color:var(--vscode-input-border,rgba(128,128,128,.4))}.fname[hidden]{display:none}
.fname-in{font:inherit;font-weight:600;padding:1px 4px;border-radius:4px;border:1px solid var(--vscode-focusBorder);background:var(--vscode-input-background);color:var(--vscode-input-foreground);width:min(360px,60vw)} /* 2026-12-03 VMA 이름 = 눌러서 수정(Claude Code 대화 제목처럼) */
/* 2026-12-03 사용자 지시 'VMA FONT COLOR 초록색 계열 사용 안 함, FONT SIZE 클로드코드처럼 더 줄임': VMA 창(body.vma)만. VMU, VMO 는 그대로
   초록 → 파랑 회색(성공 표시), 추가 줄 배경 → 파랑. 글자 = 본문 11.5px(VS Code 글꼴), 코드, 입출력 상자 11px */
body.vma{--ok:color-mix(in srgb,var(--vscode-charts-blue,#3794ff) 55%,#8b93a7);--gok:var(--ok);--a3:color-mix(in srgb,var(--vscode-charts-blue,#3794ff) 45%,#8b93a7);font-size:11.5px}
body.vma .m.assistant{border-left-color:color-mix(in srgb,var(--ok) 40%,transparent)}
body.vma .board.done,body.vma .board .bk-st.done{--acc:110,140,190}
body.vma .step.done .sno{background:rgba(110,140,190,calc(.18*var(--kf,1)));color:var(--ok);box-shadow:inset 0 0 0 1px rgba(110,140,190,calc(.55*var(--kl,1)))}
body.vma .stext,body.vma details.bfinal .ft{border-left-color:rgba(110,140,190,.4)}
body.vma .kpi.ok{border-left-color:rgba(110,140,190,.4)}
body.vma .cltgt .clb i{background:var(--ok)}
body.vma .cci.ok::before{background:var(--ok)}
body.vma .flow-root{--fok:var(--ok)}body.vma .vmo-aur i:nth-child(3){background:var(--a3)}
body.vma .ccadd,body.vma table.difft tr.dadd td.cd{background:rgba(55,148,255,.14)}
body.vma #log,body.vma #chat,body.vma .logbody{font-size:11.5px}
body.vma .cct,body.vma .ccu{font-family:var(--vscode-font-family);font-size:11.5px}
body.vma .ccio,body.vma .ccpre,body.vma .ccdiff,body.vma .ccsub,body.vma .ccsp,body.vma .ccmd code.mdc{font-size:11px}
body.vma .ccm,body.vma .ccmore,body.vma .ccchip,body.vma .cccodeh{font-size:10.5px}
body.vma .ccmd .mdh1{font-size:1.15em}body.vma .ccmd .mdh2{font-size:1.07em}body.vma .ccmd .mdh3{font-size:1em}
body.vma .pbox textarea{font-size:11.5px}
.pbox textarea.sugg::placeholder{color:var(--vm);opacity:.75} /* 2026-12-04 남은 항목 진행 권장 글 = 아이콘 색 */
body.vscode-dark .pbox textarea.sugg::placeholder,body.vscode-high-contrast:not(.vscode-high-contrast-light) .pbox textarea.sugg::placeholder{color:#bdbdbd;opacity:.6} /* 2026-12-04 사용자 지시 '추천 프롬프트 색상은 BLOCK THEME 일 때 옅은 회색' = 어두운(검정 바탕) 테마에서 옅은 회색 */
/* 2026-12-03 사용자 지시 'font color 아직 green 계열. theme 에 맞게, black theme 은 white': 글자색 = 테마 글자색, 어두운 테마와 고대비 어두운 테마 = 흰색. 통과, 성공 글자도 같은 색
   'bash in/out, edit 좌/우 box 안 글자 더 작게': 11px → 10px */
body.vma{--vmafg:var(--vscode-foreground)}
body.vma.vscode-dark,body.vma.vscode-high-contrast:not(.vscode-high-contrast-light){--vmafg:#d4d4d4;--vmafgc:#fff}
body.vma #chat .cci.fin,body.vma #chat details.bfinal .ft{--vmafg:var(--vmafgc,var(--vscode-foreground))}
body.vma #chat,body.vma .cct,body.vma .ccu,body.vma .ccpb,body.vma .ccv,body.vma .ccmd,body.vma .cch,body.vma .ccsr b,body.vma .cchk,body.vma .ccdiff,body.vma .ccpre{color:var(--vmafg)}
body.vma .ok,body.vma .okk,body.vma .hit .st.ok,body.vma .ccr.sh .ocok{color:var(--vmafg)}
body.vma .ccio,body.vma .ccpre,body.vma .ccdiff{font-size:10px;line-height:1.4}
/* 2026-12-04 사용자 'Bash 의 In/out 이나 Edit 내 font bold 해제': 굵기 값은 400(#chat * 고정). 편집기 글꼴 Cascadia Code 가 10px 에서 획이 두꺼워 굵게 보임
   → 같은 글꼴의 얇은 판(SemiLight, 설치돼 있을 때만)을 먼저 씀. 없으면 종전 편집기 글꼴 */
body.vma .ccio,body.vma .ccpre,body.vma .ccdiff{font-family:'Cascadia Mono SemiLight','Cascadia Code SemiLight',var(--vscode-editor-font-family),Consolas,monospace}
body.vma .ccl{font-size:9px}
/* 2026-12-03 사용자 지시 '체인 단계를 더 간단한 형태로'(VMA, VMU 공통, Console 안): 카드 테두리, 배경, 빛, 큰 숫자를 빼고 한 줄 머리 + 세로 줄 목록 */
#chat .fboard{border:0;border-radius:0;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;overflow:visible;margin-top:4px}
#chat .fboard>.bhead{background:none;border-bottom:0;padding:2px 0 4px;gap:8px;align-items:center}
#chat .fboard .bstep{min-width:0;font-family:inherit;align-items:baseline}
#chat .fboard .bstep .bcur,#chat .fboard .bstep .bsl,#chat .fboard .bstep .btot{font-size:1em;text-shadow:none;margin:0;opacity:.75;color:inherit}
#chat .fboard .bstep .bsll{font-size:.9em;opacity:.55;margin-left:3px}
#chat .fboard .btitle{font-size:1em;min-height:0}
#chat .fboard .bbar{height:2px;margin:3px 0 2px;border-radius:0}
#chat .fboard .bbar i{box-shadow:none;animation:none;border-radius:0;background:rgb(var(--acc))}
#chat .fboard .bnow{font-size:.9em;opacity:.6;min-height:0}
#chat .fboard .bkpis{gap:8px}
#chat .fboard .bk{min-width:0;display:flex;align-items:baseline;gap:3px}
#chat .fboard .bk b{display:inline;font-size:.9em}
#chat .fboard .bk span{font-size:.85em}
#chat .fboard .bk .bk-st{padding:0;border:0;background:none;font-size:.9em}
#chat .fboard>.bsteps{padding:0 0 0 2px;gap:0}
#chat .fboard details.step{border:0;border-radius:0;background:none}
#chat .fboard details.step:hover{background:rgba(128,128,128,.07)}
#chat .fboard details.step>summary{padding:2px 4px;gap:6px;font-size:1em}
#chat .fboard details.step>summary::before{font-size:.8em;width:6px}
#chat .fboard .step .sno{width:auto;height:auto;min-width:12px;border-radius:0;background:none!important;box-shadow:none!important;font-size:.9em;opacity:.7}
#chat .fboard .step .skind{font-size:.85em;opacity:.5;flex:none}
#chat .fboard .sbody{padding:2px 4px 6px 12px;margin-left:10px;border-top:0;border-left:1px solid rgba(128,128,128,.28)}
#chat .fboard>.bfoot{padding:2px 0 4px}
#chat .fboard>.bfoot .m.meta.sum{padding:2px 0 2px 8px;border-radius:0;background:none;border:0;border-left:2px solid rgba(var(--acc),.5)}
/* 2026-12-03 사용자 지시 'VMA 와 VMU 의 Bold 가 과함, Bold 는 최종 결론쪽에만'(Console 안): 굵게 = 끝난 실행의 마지막 답변(.fin)과 보드 방식 최종 보고(bfinal)의 굵게, 제목, 표 머리만 */
#chat,#chat *{font-weight:400!important}
#chat .cci.fin :is(b,strong,th,.mdh),#chat details.bfinal .ft :is(b,strong,th,.mdh){font-weight:700!important}
/* 2026-12-04 사용자 지시 'VMA 프롬프트 결과 BOLD 와 윤곽 중 하나 빼기, 너무 진함': VMA 결론 굵게 뺌(윤곽, 밝은 글자색은 유지) */
body.vma #chat .cci.fin :is(b,strong,th,.mdh),body.vma #chat details.bfinal .ft :is(b,strong,th,.mdh){font-weight:400!important}
</style></head><body class="${wb && wb.free ? 'vma' : 'vmu'}">
<div class="vmo-aur" aria-hidden="true"><i></i><i></i><i></i></div>
<div id="top">
  ${projHeadHtml(p)}${FREE ? `<div id="freeHead" class="projhead" style="flex:none;font-size:11px;padding:0 8px 2px;display:flex;align-items:center;gap:6px"><button id="freeName" class="fname" data-t="" title="눌러서 이름 바꾸기. Enter 저장, Esc 취소. 비우고 저장하면 다음 프롬프트로 다시 붙임">${esc(FN)}</button><span style="opacity:.75">화면 ID 없이 VM, VMO, BATCH JOB, 도구 작업</span></div>` : ''}
  <!-- 1.8.0: '작업 출력' → Log. Log 탭 = BE Log | FE Log 두 창(서버 기동 스트림) · Task Log 탭 = 그 외 작업(gap.js·pipeline 등) 출력. 각 창에 ⤓ 최신 버튼 -->
  <div class="rtabs"><button class="rtb on" data-t="chat">${TI.chat}<span>Console</span></button><button class="rtb" data-t="status"${FREE ? ' hidden' : ''}>${TI.status}<span>Status</span></button><button class="rtb" data-t="history">${TI.hist}<span>History</span></button>${FREE ? PINBOX : ''}<span id="dtabs"></span><button class="rtb" data-t="logs"${FREE ? ' hidden' : ''}>${TI.logs}<span>Log</span></button>${FREE ? '' : `<span id="dtabsR"></span><button class="rtb" id="flowGo" title="FLOW: 화면별 단계 진척(파싱→…→E2E 4단계)">${TI.flow}<span>FLOW</span></button>`}${FREE ? '' : PINBOX}<span id="busy"><svg class="dpend" id="dpend" viewBox="-13 -13 26 26" aria-hidden="true"><line id="dpL1"/><line id="dpL2"/><circle id="dpB2" r="1.3"/><circle class="dpv" r="1.5"/><circle id="dpB1" r="1.5"/><circle class="dpc" id="dpB1c" r="0.65"/></svg><span class="label"></span></span></div>
  <div id="resumeBar" class="rsbar" hidden></div>
  <div id="vmfz" class="vmfz" role="status" aria-live="polite" hidden></div>
  <div id="chat" data-dbl-area>
    <div class="hint">${FREE ? (p.language === 'ko' ? '화면 ID 없이 VM, VMO, BATCH JOB, 도구 작업을 AI Agent 로 진행합니다. 입력 글을 VMO BATCH JOB 대기 줄에 넣으려면 아래 BATCH JOB 요청 단추. 화면 ID 가 필요한 메뉴는 VMU 창에서 실행됩니다.' : 'Work on VM, VMO, BATCH JOB and tools without a screen ID. Use the BATCH JOB request button to queue the typed text as a VMO BATCH JOB. Menu items that need a screen ID run in a VMU window.') : t(p, 'chat_hint')}</div>  </div>
  <!-- 2026-11-18 사용자: Log 탭 안 Task · FE · BE 를 하위 탭으로(세로 3칸·분할 막대 폐지) · ⤓ 최신 · 🧹 지우기 = 선택된 하위 탭에 공통 적용 -->
  <div id="logs" style="display:none">
    <div class="ltabs"><span class="ltl" role="tablist"><button class="ltb on" role="tab" data-lp="log">${t(p, 'tasklog')}</button><button class="ltb" role="tab" data-lp="rplog" id="rplogtab" style="display:none" title="${p.language === 'ko' ? 'History 에서 고른 실행의 Console 다시 보기' : 'Replay of a past run console'}">🕒 ${p.language === 'ko' ? '다시 보기' : 'Replay'}<span class="logst" id="rplogst"></span></button><button class="ltb" role="tab" data-lp="felog" style="display:none" hidden>${t(p, 'felog')}<span class="logst" id="felogst"></span></button><button class="ltb" role="tab" data-lp="belog" style="display:none" hidden>${t(p, 'belog')}<span class="logst" id="belogst"></span></button></span><button class="sec latest" id="logLatest" title="${p.language === 'ko' ? '선택한 로그의 마지막(최신) 줄로 이동' : 'Jump to the latest line of the selected log'}">${t(p, 'latest')}</button><button class="sec latest" id="logClear" title="${p.language === 'ko' ? '선택한 로그 지우기' : 'Clear the selected log'}">🧹 ${p.language === 'ko' ? '지우기' : 'Clear'}</button></div>
    <div id="log" class="logbody lpane"></div>
    <div id="rplog" class="logbody lpane" style="display:none"></div>
    <div id="felog" class="logbody lpane" style="display:none"></div>
    <div id="belog" class="logbody lpane" style="display:none"></div>
  </div>
  <div id="status" style="display:none">${FREE ? '' : statusHtml(p, state.id)}</div>
  <div id="flow" style="display:none"><div class="hint">${t(p, 'flow_hint')}</div></div>
  <!-- 2026-11-18 사용자: Revision · Task History 를 History 탭 하나로 — 안에 Revision · Task 하위 탭 -->
  <div id="history" style="display:none">
    <div class="ltabs htabs"><span class="ltl" role="tablist"${FREE ? ' style="display:none"' : ''}><button class="ltb on" role="tab" data-hp="hist"${FREE ? ' hidden' : ''}>${TI.hist}<span>Revision</span></button><button class="ltb" role="tab" data-hp="thist">${TI.thist}<span>Task</span></button></span><button class="sec latest" id="histOwn" aria-pressed="true" hidden></button><button class="sec latest on" data-hmode="date" title="${p.language === 'ko' ? '선택한 하위 탭 목록을 일자별로 묶기' : 'Group the selected list by date'}">📅 ${p.language === 'ko' ? '일자별' : 'By date'}</button><button class="sec latest" data-hmode="screen" title="${p.language === 'ko' ? '선택한 하위 탭 목록을 화면별로 묶기' : 'Group the selected list by screen'}">🗂 ${p.language === 'ko' ? '화면별' : 'By screen'}</button><button class="sec latest" id="histRf" title="${p.language === 'ko' ? '선택한 하위 탭 목록 새로 읽기' : 'Reload the selected list'}">🔁 ${p.language === 'ko' ? '새로고침' : 'Refresh'}</button></div>
    <div id="hist" class="hpane"><div class="hint">${t(p, 'hist_hint')}</div></div>
    <div id="thist" class="hpane" style="display:none"><div class="hint">Task 탭 선택 시 자동 로드됩니다…</div></div>
  </div>
</div>
<div id="bottom">
  <div id="attached"></div>
  <!-- 2.0.0: Claude Code 입력창 형태 — 도구 줄 = ＋첨부 · ／명령(지우기·새 세션·quick.json) · 모델 · 모드 · 전송/중지 + VM 전용 3개(화면 ID · 새 창 · 원격) -->
  <div class="pbox" id="pbox" data-mode="${esc(curMode)}">
    <textarea id="t" placeholder="${esc(String(t(p, 'ph')).replace(/\p{Extended_Pictographic}️?\s*/gu, ''))}"></textarea>
    <div class="pbar"><div class="pl">
      <button class="pi" id="attach" aria-label="${esc(noEm(t(p, 'attach')))}" title="파일 첨부: 선택한 파일을 AI Agent 에 @경로 로 전달. 이미지는 AI Agent 가 직접 읽습니다. 클립보드 이미지는 textarea 에 Ctrl+V 로 붙여넣기 가능.">${PI.plus}</button>
      <span class="pmw"><button class="pi" id="slash" aria-haspopup="menu" aria-expanded="false" aria-label="${p.language === 'ko' ? '명령' : 'Commands'}" title="${p.language === 'ko' ? '명령: 지우기, 새 세션, quick.json 편집, 새 창, 리모트' : 'Commands — clear · new session · edit quick.json · new window · remote'}">${PI.slash}</button>
        <div class="pmenu" id="pmenu" role="menu" hidden>
          <button class="pm" id="clear" role="menuitem" title="작업 출력·AI Agent 대화 지우기">${PI.trash}<span>${esc(noEm(t(p, 'clear')))}</span></button>
          <button class="pm" id="newS" role="menuitem" title="AI Agent 세션 리셋: 다음 전송부터 새 대화 (화면ID 유지)">${PI.refresh}<span>${esc(noEm(t(p, 'newsess')))}</span></button>
          <button class="pm" id="editQ" role="menuitem" title="quick.json 편집: 메뉴 그룹, 항목 바꾸기">${PI.pencil}<span>quick.json</span></button>
          <button class="pm" id="skillT" role="menuitem" title="환경설정 스킬 표: 필요, 설치됨, 없음, 판. 없는 스킬은 후보 보기와 설치 승인(누를 때마다 승인 기록)">${PI.pencil}<span>${p.language === 'ko' ? '스킬 표' : 'Skills'}</span></button>
          <button class="pm" id="newWin" role="menuitem" title="${esc(noEm(t(p, 'newwin')))}: VMU 를 하나 더 엶. 창마다 AI Agent 세션과 화면ID 가 따로라 여러 작업을 함께 할 수 있음">${PI.newwin}<span>${esc(noEm(t(p, 'newwin')))}</span></button>
          <button class="pm" id="newFree" role="menuitem"${FREE ? ' hidden' : ''} title="${esc(FN)}: 화면 ID 없이 BATCH JOB, VM·VMO 개선, 도구 작업을 하는 창을 엶">${PI.newwin}<span>${esc(FN)}</span></button>
          <button class="pm" id="remote" role="menuitem" title="${esc(noEm(t(p, 'remote')))}: 현재 AI Agent 세션 ID 를 모바일 Claude Code 로 이어받기 위한 세션 ID / --resume 명령 복사">${PI.phone}<span>${esc(noEm(t(p, 'remote')))}</span></button>
          <div class="pmi"><span id="sess" class="hint">${wb.claudeSession ? t(p, 'sess') + esc(wb.claudeSession.slice(0, 8)) : t(p, 'nosess')}</span></div>
        </div></span>
      <span class="pchip ctxpie" id="ctxPie" title="맥락 토큰 사용률: 세션 없음"><svg viewBox="0 0 36 36" width="18" height="18" aria-hidden="true"><circle class="cpb" cx="18" cy="18" r="14" fill="none" stroke-width="4" pathLength="100"/><circle id="ctxArc" class="cpa" cx="18" cy="18" r="14" fill="none" stroke-width="4" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 18 18)"/></svg><span id="ctxPct">0%</span></span>
      <button class="pchip idbtn" id="idBtn"${FREE ? ' hidden' : ''} title="화면 ID 확정: 유지/다른 ID 입력/AS-IS DB 목록에서 선택. 묵시적 재사용 금지(1.6 룰).">${PI.pin}<span id="idTxt">${esc(state.id || t(p, 'noid'))}</span></button>
      <button class="pchip idbtn" id="toBatch"${FREE ? '' : ' hidden'} title="입력 글을 VMO BATCH JOB 요청으로 등록(확인 창 뒤). 진행 중인 BATCH JOB 이 있으면 그 뒤 차례. 현황은 Status 탭">${PI.newwin}<span>BATCH JOB 요청</span></button>
      <span class="pchip pmodel"><select class="dd" id="model" title="Claude 모델 (--model). 다음 전송부터 적용(세션 유지). 목록은 VM 설정 modelList(매일 처음 VM 실행 때 Anthropic 모델 목록으로 다시 모음), 없는 모델은 '직접 입력…'">${modelOpts}</select>
        <span id="modelInfo" class="modelbox" title="현재 세션에서 응답한 모델 (Claude Code stream 의 model 필드)"><span class="mlbl">${t(p, 'inuse')}</span><span id="modelName" title="${esc(state.model || p.claudeModel || '')}">${esc(mShort(state.model || p.claudeModel || ''))}</span></span></span>
      <span class="pchip pwmode" title="작업 모드: DB Mode = DB, META 만 수정하고 FE, BE 는 가이드만. UI&amp;DB Mode = 제약 없음 (고르면 바로 바뀜, ${esc(path.relative(p.root || '', require('./vibe-ctx').harnessFileOf(p)).split(path.sep).join('/'))} repairScope)">${PI.compass}<select class="dd" id="wmode"><option value="DB_ONLY"${workMode(p).db ? ' selected' : ''}>DB Mode</option><option value="DB_FE"${workMode(p).db ? '' : ' selected'}>UI&amp;DB Mode</option></select></span>
      <button class="pchip idbtn" id="pickTask" title="${FREE ? '지난 프롬프트에서 작업 고르기(대분류 → 중분류 → 상세). 고르면 입력 칸에 채움' : '지난 프롬프트에서 화면 작업 고르기(대분류 → 중분류 → 상세). 고르면 입력 칸에 채우고 지난 글의 화면 ID 를 지금 화면 ID 로 바꿈'}">${TI.thist}<span>작업 고르기</span></button>
      <span class="psp"></span>
      </div><div class="pr">
      <span class="pmode" title="AI Agent 모드 (/mode): 자동(acceptEdits), 수동(default), PLAN, 전부허용(bypassPermissions)">${PI.bolt}<select class="dd" id="mode" aria-label="mode">
        <option value="acceptEdits" title="Auto: accept edits (acceptEdits)"${curMode === 'acceptEdits' ? ' selected' : ''}>Auto</option>
        <option value="default" title="Manual: ask each time (default)"${curMode === 'default' ? ' selected' : ''}>Manual</option>
        <option value="plan" title="Plan mode (plan)"${curMode === 'plan' ? ' selected' : ''}>Plan</option>
        <option value="bypassPermissions" title="Bypass: auto-approve all (bypassPermissions)"${curMode === 'bypassPermissions' ? ' selected' : ''}>Bypass</option>
      </select></span>
      <button class="pgo" id="stop" aria-label="${esc(noEm(t(p, 'stop')))}" title="실행 중인 자식 프로세스와 AI Agent 요청 중지">${PI.stop}</button>
      <button class="pgo" id="send" aria-label="${esc(noEm(t(p, 'send')))}" title="프롬프트를 AI Agent 에 전송 (Enter, 줄바꿈 Shift+Enter). AI Agent 응답 중이면 중지 없이 그 응답에 추가 지시로 반영(일괄 작업의 작업 단계 중이면 대기열)">${PI.up}</button>
    </div></div>
  </div>
  <div id="pq" aria-live="polite"></div>
</div>
<script>
const PQ_L=${JSON.stringify(p.language === 'en' ? { head: 'Queued — sent in order when the current run ends', now: 'Send now', nowTip: 'Add this prompt to the running response now (no stop)', del: 'Remove', wait: 'waiting', chain: 'Batch run in progress — queued prompts are sent after it ends' } : { head: '대기 중. 현재 작업이 끝나면 순서대로 자동 전송', now: '지금 보내기', nowTip: '진행 중인 응답을 멈추지 않고 이 프롬프트를 추가 지시로 바로 넣습니다', del: '삭제', wait: '대기', chain: '일괄 작업 중. 끝난 뒤 대기열을 보냅니다' })};
const vscode=acquireVsCodeApi();${require('./orch-errlog').webviewSnippet('vscode')}const $=i=>document.getElementById(i);
const UI_SEND=${JSON.stringify(t(p, 'send'))},UI_SENDING=${JSON.stringify(t(p, 'sending'))},UI_SESS=${JSON.stringify(t(p, 'sess'))},UI_NOSESS=${JSON.stringify(t(p, 'nosess'))},UI_NOID=${JSON.stringify(t(p, 'noid'))},UI_AFTERSEND=${JSON.stringify(t(p, 'after_send'))},UI_BD=${JSON.stringify(t(p, 'bd'))},UI_TB=${JSON.stringify(t(p, 'tb'))};
const UI_KO=${JSON.stringify(p.language === 'ko')};const FREE=${JSON.stringify(FREE)};const VMA_KEY=${JSON.stringify(String((wb && wb.vmaKey) || ''))};if(VMA_KEY){try{vscode.setState(Object.assign({},vscode.getState()||{},{vmaKey:VMA_KEY}));}catch(_){}}const CCV=${JSON.stringify(CCV)};let CUR_ID=${JSON.stringify(FREE ? '' : String(state.id || ''))};const SUGG_EX=${JSON.stringify(suggEx(p)).replace(/</g, '\\u003c')}; /* 사용자 제외 주제 낱말(R464). 창을 그릴 때 값 */
// 1.7.2: 모델 드롭다운 복원 — st() 에 model 포함 ('' = 기본).
let CUR_MODEL=$('model').value==='__custom__'?'':$('model').value;
const st=()=>({id:CUR_ID,permissionMode:$('mode').value,model:CUR_MODEL});
const save=()=>vscode.postMessage(Object.assign({type:'state'},st()));
$('mode').addEventListener('change',save);
// 2.0.0: 모드 색(테두리·모드 글자·전송 버튼) 동기 + ／ 명령 메뉴 열고 닫기
$('mode').addEventListener('change',()=>{$('pbox').dataset.mode=$('mode').value;});
(function(){const sb=$('slash'),pm=$('pmenu');const setM=o=>{pm.hidden=!o;sb.setAttribute('aria-expanded',o?'true':'false');};sb.onclick=e=>{e.stopPropagation();setM(pm.hidden);};pm.addEventListener('click',e=>{if(e.target.closest('button'))setM(false);});document.addEventListener('click',e=>{if(!pm.hidden&&!pm.contains(e.target))setM(false);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pm.hidden){setM(false);sb.focus();}});})();
const mShort=${mShort.toString()};
// 사용 중 모델 표시는 고른 항목과 이름이 다를 때만(같거나 아직 모르면 숨김)
function syncModelInfo(){const o=$('model').selectedOptions[0];const n=$('modelName').textContent;$('modelInfo').style.display=(!n||(o&&o.textContent===n))?'none':'';}
function addModelOpt(id,label){const sel=$('model');if(!id||[...sel.options].some(o=>o.value===id))return;const o=document.createElement('option');o.value=id;o.title=id;o.textContent=label||mShort(id);sel.insertBefore(o,sel.querySelector('option[value="__custom__"]'));}
$('model').addEventListener('change',()=>{const v=$('model').value;if(v==='__custom__'){$('model').value=CUR_MODEL;vscode.postMessage({type:'pickModel',cur:CUR_MODEL});return;}CUR_MODEL=v;save();syncModelInfo();});
syncModelInfo();
// 1.9.15: 자동 이벤트는 보고 있는 탭을 바꾸지 않고 그 탭 헤더에 'N' 표시(사용자 지시 2026-10-22). 탭을 열면 표시 제거
// 2026-12-04 사용자 지시 '이중진자 효과 아이콘이 불규칙하게 움직이는 애니메이션으로 스피너 대체': 이중 진자 운동 방정식을 화면 그림마다 적분(혼돈 운동이라 같은 모양이 되풀이되지 않음).
//   응답 중(#busy.on)에만 돌고 끝나면 멈춤.
//   2026-12-04 사용자 지시 '처음 떨어진 뒤 제대로 안 움직임 · 움직임이 계속되게 시작 자세 변경': 감쇠(0.9995/단계, 초당 속도 21% 감소) 삭제, RK4 적분,
//   시작 = 위쪽 근처(a1 ±0.62~0.9π, a2 ±0.5~1π)에서 처음 에너지 E0 를 정하고 매 그림마다 속도 크기를 맞춰 E0 유지(아래로 가라앉지 않음)
//   개선안 20261214082427_SELF: 운동식과 그리기 = webview-kit.js kitDp(VMO Agent 탭과 같은 1벌). 여기는 그릴 요소 id 와 켜고 끄기만 둠
const DPSVG=$('dpend'); // VMA, VMU(2026-12-04) 는 이 그림을 Console 진행 줄로 옮김(ccSpin). 진행 줄이 지워져도 다음 줄에 다시 붙임
const DPID={L1:'dpL1',L2:'dpL2',B1:'dpB1',C:'dpB1c',B2:'dpB2'},DPK=kitDp(k=>$(DPID[k])),DP=DPK.D;
function dpRun(on){DPK.run(on);}
/* 사용자 규칙 R429 '응답 대기 표시는 애니메이션 하나': 진행 줄(.ccsp)이 없는 응답 대기 구간 = Console 맨 아래 빈 줄(#dpWait)에 같은 그림만 둠. 진행 줄이 생기면 줄을 지움 */
let dpWaitOn=false;
function dpSeat(on){if(on!=null)dpWaitOn=on;let w=$('dpWait');if(!dpWaitOn||(RUN&&RUN.cc&&!RUN.done)){if(w)w.remove();return;}
  if(!w){w=document.createElement('div');w.id='dpWait';w.className='dpwait';}if(DPSVG&&DPSVG.parentNode!==w)w.appendChild(DPSVG);const c=$('chat');if(c.lastElementChild!==w)c.appendChild(w);}
function curTab(){const b=document.querySelector('.rtabs .rtb.on');return b?b.dataset.t:'';}
function markNew(t){if(t==='log')t='logs';if(t==='hist'||t==='thist')t='history';if(!t||curTab()===t)return;const b=document.querySelector('.rtabs .rtb[data-t="'+t+'"]');if(!b||b.querySelector('.nb'))return;const n=document.createElement('span');n.className='nb';n.textContent='N';b.appendChild(n);}
function showTab(t){
  if(t==='log')t='logs'; // 2026-11-17: Task Log 탭은 Log 탭 안으로 통합 — 기존 'log' 호출은 Log 탭으로
  if(FREE&&t==='logs')t='chat'; // 2026-12-03 사용자: VMA 창은 Log 탭 없음. Task Log 줄은 Console 안내 줄로 보임
  setTimeout(()=>{try{ccPinSch();}catch(_){}},0); // 2026-12-04(VMU 도 같음): 탭 줄 고정 프롬프트 = Console 탭으로 돌아오면 다시 보임, 다른 탭이면 숨김
  if(t==='hist'||t==='thist'){histPick(t);t='history';} // 2026-11-18: Revision·Task History → History 탭 하위 탭
  const nb=document.querySelector('.rtabs .rtb[data-t="'+t+'"] .nb');if(nb)nb.remove();
  // 2026-11-27 U26: 파일 탭 단추로 화면을 바꾸면 그 탭이 Ctrl+A 대상(단추 pointerdown 이 .dtab 밖이라 SEL_T 가 비던 것 · 편집 모드 안 누르고 Ctrl+A = Console 부터 프롬프트까지 선택). 다른 탭 = 대상 없음
  try{const T0=t.startsWith('t:')?TABS[t.slice(2)]:null;SEL_T=T0||null;SEL_L=null;if(T0)lookSoon('tab');/* 개선안 20261205144956_VISION U26 Ctrl+A 대상 보고 */}catch(e){/* 첫 그리기 때 SEL_T 선언 전 */}
  if(t.startsWith('t:')){showDynTab(t);if(t==='t:flow')vscode.postMessage(Object.assign({type:'flow:refresh',filter:''},st()));return;}
  document.querySelectorAll('.dtab').forEach(d=>d.style.display='none');
  document.querySelectorAll('.rtabs .rtb').forEach(x=>x.classList.toggle('on',x.dataset.t===t));
  [['logs','logs'],['chat','chat'],['status','status'],['history','history']].forEach(([k,el])=>$(el).style.display=k===t?'':'none');
  if(t==='logs'){scrollLatest(logCur());const n=document.querySelector('.ltabs .ltb.on .nb');if(n)n.remove();}
  if(t==='history'){if(!HSEL)histRf(HM);HSEL=false;}
  else if(t==='status') vscode.postMessage(Object.assign({type:'status'},st()));
}
document.querySelectorAll('.rtabs .rtb[data-t]').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
// 2026-12-04 VMA 작업 고르기 → 같은 날 사용자 지시 '선택 하단 POPUP 으로 대분류, 선택된 대분류의 중분류, 중분류에서 상세 목록까지'
//   버튼 아래 POPUP(열 3개: 대분류 → 중분류 → 상세). 대분류, 중분류는 누르거나 마우스를 올리면 다음 열. 상세를 누르면 입력 칸에 채우고 닫음(보내기는 사용자)
//   목록 자료 = 확장 쪽 pickTask → pickData(task-pick.js). 바깥 누름, Esc = 닫음
// 2026-12-04 사용자 '목록 읽는 중에 시간이 많이 소요 → 사전에 JSON 파일로, 당일 프롬프트도 바로 바로': 열 때 순서
//   1) 이 창에서 받은 적 있는 목록(tpCache)을 바로 그림 2) 없으면 pick.json(TPURL)을 웹뷰가 직접 읽음 3) 확장 쪽에 당일 글 추가 취합을 요청, 끝나면 새 목록으로 다시 그림(고른 대분류, 중분류 유지)
const TPURL=${JSON.stringify(pickUrl)};
let tpEl=null,tpData=null,tpI=-1,tpJ=-1,tpCache=null;
// 2026-12-04 사용자 지시 '작업 고르기 첫 메뉴 = Routine work / 구분선 / History / Timeline 3개. TIMELINE 밖 기존 대분류는 History 아래, Routine work = 자주 하는 정형업무'
//   tpR = 고른 첫 메뉴('rw' Routine work, 'hist' History, 'tl' Timeline, '' 없음). tpI, tpJ = 그 메뉴 목록(tpTree) 안 대분류, 중분류 위치
//   열 = 첫 메뉴 → 대분류 → 중분류 → 상세(Timeline 은 첫 메뉴 → 시간순 목록). Routine work 자료 = tpData.routine(routine_work.json)
let tpR='';
function tpTree(){return !tpData?[]:tpR==='rw'?(tpData.routine||[]):tpR==='hist'?(tpData.tree||[]):[];}
function tpFlat(T,rw){const L=[];(T||[]).forEach(function(t){(t.subs||[]).forEach(function(s){(s.items||[]).forEach(function(x){L.push(Object.assign({cat1:t.cat1,cat2:s.cat2,rw:rw},x));});});});return L;}
function tpRL(){return tpFlat(tpData&&tpData.routine,true);}
// 2026-12-04 사용자 지시 '작업 고르기 중 UI 전용에 대해서 VMU 에서 사용': VMU 는 화면 작업(item.ui)만 보임. ui 값이 없는 옛 pick.json 은 대분류로 가림
const TP_UI1=['화면 검증','DB·화면 보완','이관·검증 쿼리'];
function tpUi(t,x){return x.ui!=null?!!x.ui:TP_UI1.indexOf(t.cat1)>=0;}
function tpFil(tree){const T=[];(tree||[]).forEach(function(t){const S=[];(t.subs||[]).forEach(function(s){const I=(s.items||[]).filter(function(x){return tpUi(t,x);});if(I.length)S.push(Object.assign({},s,{items:I,n:I.length}));});if(S.length)T.push(Object.assign({},t,{subs:S,n:S.reduce(function(a,s){return a+s.n;},0)}));});return T;}
function tpView(d){if(FREE||!d)return d;return Object.assign({},d,{tree:tpFil(d.tree),routine:tpFil(d.routine)});} /* VMU = History, Routine work 둘 다 화면 작업만 */
// VMU 에서 고른 글의 화면 ID(지난 글 화면 1개)를 지금 화면 ID 로 바꿈. 화면이 여러 개인 글, 지금 화면 ID 가 없을 때는 그대로
function tpText(v){let t=v.text||'';if(t.indexOf('{화면ID}')>=0)return CUR_ID?t.split('{화면ID}').join(CUR_ID):t; /* Routine work 글의 화면 ID 자리 = VMU 지금 화면, VMA 는 그대로 둠 */if(FREE||!CUR_ID||!v.scr||v.scr.length!==1||v.scr[0]===CUR_ID)return t;return t.split(v.scr[0]).join(CUR_ID);}
function tpSet(d){d=tpView(d);const T0=tpTree();const c1=tpI>=0&&T0[tpI]?T0[tpI].cat1:'';const s0=c1&&T0[tpI].subs[tpJ];const c2=s0?s0.cat2:'';
  tpData=d;const T=tpTree();tpI=c1?T.findIndex(function(t){return t.cat1===c1;}):-1;if(tpI===-1&&tpR!=='tl'&&T.length===1)tpI=0;tpJ=tpI>=0&&c2?T[tpI].subs.findIndex(function(s){return s.cat2===c2;}):-1;tpRender();}
function tpRoot(r){tpR=r;tpI=-1;tpJ=-1;if(r!=='tl'&&tpTree().length===1)tpI=0;tpRender();}
// 2026-12-04 사용자 지시 '작업 고르기 대분류 맨 아래 TimeLine(위 대분류와 구분선 1개), 전체 목록을 시간순, 수행 일자 시간 표기': 전 대분류 상세를 at(한국 시각) 최근 순. at 없는 옛 pick.json 글은 맨 뒤
let tpTLd=null,tpTLc=null;
// 2026-12-04 사용자 지시 '작업 고르기 팝업 제일 상단에 현재 범위 하위의 모든 범위 내에서 검색(VMA, VMU 공통)': 범위 = 고른 대분류(고른 중분류가 있으면 그 중분류) 아래 상세 전부, 고른 것 없음, TimeLine = 전체
//   찾는 글 = 표시 글, 전체 글, 설명, 대분류, 중분류, 일자. 낱말 여러 개 = 모두 포함. 결과 = 시각 최근 순 한 열(최대 TPMAX 줄)
let tpQ='',tpSR=[];const TPMAX=300;
function tpScope(){const T=tpTree();const t=tpI>=0?T[tpI]:null;const s=t&&tpJ>=0?t.subs[tpJ]:null;const base=tpR==='rw'?tpRL():tpR?tpTL():tpRL().concat(tpTL());const nm=tpR==='rw'?'Routine work':tpR==='hist'?'History':tpR==='tl'?'Timeline':'전체';return {name:nm+(t?' › '+t.cat1+(s?' › '+s.cat2:''):''),list:base.filter(function(x){return (!t||x.cat1===t.cat1)&&(!s||x.cat2===s.cat2);})};} /* 범위 없음 = Routine work + History 전부 */
function tpMatch(x,ws){const h=[x.label,x.full,x.desc,x.cat1,x.cat2,x.at].join(' ').toLowerCase();return ws.every(function(w){return h.indexOf(w)>=0;});}
function tpBody(h,scope,n){const b=tpEl&&tpEl.querySelector('.tpbody');if(b)b.innerHTML=h;const sc=$('tpsc');if(sc)sc.textContent='범위: '+(scope!=null?scope:tpScope().name)+(n!=null?' · '+n+'건':'');tpPos();tpAlign();}
/* 2026-12-04 사용자 지시 '무조건 맨 밑으로 보내지 않고 자기 상위 단계(고른 항목)의 아래 끝에 맞춰 보여줌': 다음 열 마지막 항목의 아래 끝 = 앞 열에서 고른 항목의 아래 끝.
   맞추려고 POPUP 이 위로 커질 수 있음(아래 끝 고정이라 앞 열 위치 그대로). 목록 최대 높이를 넘으면 넘지 않는 만큼만 올림. 첫 열은 종전대로 아래 붙임 */
function tpAlign(){const c=tpEl&&tpEl.querySelector('.tpbody .tpc');if(!c)return;const cols=[].slice.call(c.children);cols.forEach(function(x){x.style.paddingBottom='';});
  for(let i=1;i<cols.length;i++){const col=cols[i];const p=cols[i-1].querySelector('.tpi.sel');const f=col.firstElementChild,l=col.lastElementChild;if(!p||!f||!l)continue;
    const cr=col.getBoundingClientRect(),pr=p.getBoundingClientRect();const base=4;const want=Math.round(cr.bottom-base-pr.bottom);
    const mx=parseFloat(getComputedStyle(c).maxHeight)||420;const free=Math.floor(mx-(l.getBoundingClientRect().bottom-f.getBoundingClientRect().top)-base*2);const up=Math.max(0,Math.min(want,free));
    if(up>0)col.style.paddingBottom=(base+up)+'px';}}
function tpTL(){if(tpTLd===tpData&&tpTLc)return tpTLc;const L=tpFlat(tpData&&tpData.tree,false);L.sort(function(a,b){return String(b.at||'').localeCompare(String(a.at||''));});tpTLd=tpData;tpTLc=L;return L;}
function tpEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function tpClose(){tfItem=null;if(tpEl){tpEl.remove();tpEl=null;}const b=$('pickTask');if(b)b.classList.remove('tpon');}
// 2026-12-04 사용자 지시 '위치도 상단이 아닌 프롬프트 하단의 MODE 선택 박스 옆': 버튼이 입력 칸 아래 줄이라 POPUP 은 버튼 위로 엶
//   왼쪽 끝 = 버튼 왼쪽(열 3개가 다 열린 폭 TPW 가 창을 넘으면 그만큼 당김). 열이 늘어도 앞 열이 움직이지 않음(마우스 아래 열이 밀리지 않게)
const TPW=960; // 2026-12-04 첫 메뉴 열(Routine work, History, Timeline) 170 추가
function tpPos(){const b=$('pickTask');if(!tpEl||!b)return;const r=b.getBoundingClientRect();const w=Math.min(TPW,window.innerWidth-16);tpEl.style.top='';tpEl.style.bottom=Math.round(window.innerHeight-r.top+6)+'px';tpEl.style.left=Math.max(8,Math.round(Math.min(r.left,window.innerWidth-8-w)))+'px';tpEl.style.maxWidth=w+'px';}
function tpHead(msg){return '<div class="tph"><span class="tpt">작업 고르기</span><span class="tpm">'+tpEsc(msg)+'</span><button class="tpr" data-a="re" title="지난 프롬프트 목록 다시 취합">↻ 다시 취합</button></div>';}
function tpRender(){
  if(tfItem){tfRender();return;} /* 입력 POPUP 이 열린 채 새 목록이 와도 입력 화면 유지 */
  if(!tpEl||!tpData)return;const T=tpData.tree||[];
  let h=tpHead([tpData.at?'취합 '+tpData.at:'',tpData.src||'',tpData.busy?'오늘 글 반영 중':''].filter(Boolean).join(' · '));
  if(tpData.err)h+='<div class="tpe">'+tpEsc(tpData.err)+'</div>';
  const R=tpData.routine||[];const ri=function(k,lb,n){return '<div class="tpi'+(tpR===k?' sel':'')+'" data-r="'+k+'"><span class="tpl">'+lb+'</span><span class="tpn">'+n+'</span><span class="tpa">›</span></div>';};const sum=function(X){return X.reduce(function(a,t){return a+(t.n||0);},0);};
  h+='<div class="tpc"><div class="tpcol tproot">'+ri('rw','Routine work',sum(R))+'<div class="tpsep"></div>'+ri('hist','History',sum(T))+ri('tl','Timeline',tpTL().length)+'</div>';
  if(tpQ.trim()){const sc=tpScope();const ws=tpQ.trim().toLowerCase().split(/ +/);tpSR=sc.list.filter(function(x){return tpMatch(x,ws);});h+='<div class="tpcol wide tlw">'+(tpSR.length?tpSR.slice(0,TPMAX).map(function(x,k){return '<div class="tpi tpd" data-s="'+k+'" title="'+tpEsc(x.full)+'"><span class="tpl"><span class="tpat">'+tpEsc(x.rw?'정형업무':(x.at||'시각 없음'))+'</span>'+tpEsc(x.label)+'</span><span class="tpx">'+tpEsc((x.rw?'Routine work › ':'')+x.cat1+' › '+x.cat2+(x.desc?' · '+x.desc:''))+'</span></div>';}).join('')+(tpSR.length>TPMAX?'<div class="tpe">'+tpSR.length+'건 중 '+TPMAX+'건 표시. 낱말을 더 넣어 좁히세요</div>':''):'<div class="tpe">찾은 작업 없음</div>')+'</div></div>';tpBody(h,sc.name,tpSR.length);return;}
  if(tpR==='tl'){const L=tpTL();h+='<div class="tpcol wide tlw">'+L.map(function(x,k){return '<div class="tpi tpd" data-t="'+k+'" title="'+tpEsc(x.full)+'"><span class="tpl"><span class="tpat">'+tpEsc(x.at||'시각 없음')+'</span>'+tpEsc(x.label)+'</span><span class="tpx">'+tpEsc(x.cat1+' › '+x.cat2+(x.desc?' · '+x.desc:''))+'</span></div>';}).join('')+'</div></div>';tpBody(h);return;}
  if(!tpR){h+='</div>';tpBody(h);return;}
  const C=tpTree();h+='<div class="tpcol">'+C.map(function(t,i){return '<div class="tpi'+(i===tpI?' sel':'')+'" data-i="'+i+'"><span class="tpl">'+tpEsc(t.cat1)+'</span><span class="tpn">'+t.n+'</span><span class="tpa">›</span></div>';}).join('')+(C.length||tpData.err?'':'<div class="tpe">'+(tpR==='rw'?'등록한 정형업무 없음':'고를 작업 없음')+'</div>')+'</div>';
  const S=tpI>=0&&C[tpI]?C[tpI].subs:null;
  if(S)h+='<div class="tpcol">'+S.map(function(s,j){return '<div class="tpi'+(j===tpJ?' sel':'')+'" data-j="'+j+'"><span class="tpl">'+tpEsc(s.cat2)+'</span><span class="tpn">'+s.n+'</span><span class="tpa">›</span></div>';}).join('')+'</div>';
  const I=S&&tpJ>=0&&S[tpJ]?S[tpJ].items:null;
  if(I)h+='<div class="tpcol wide">'+I.map(function(x,k){return '<div class="tpi tpd" data-k="'+k+'" title="'+tpEsc(x.full)+'"><span class="tpl">'+tpEsc(x.label)+'</span><span class="tpx">'+tpEsc(x.desc)+'</span></div>';}).join('')+'</div>';
  h+='</div>';tpBody(h);
}
function tpFill(v){if(!v)return;const ta=$('t');ta.value=tpText(v);taFit(ta);showTab('chat');tpClose();ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);ta.scrollTop=ta.scrollHeight;}
function tpPick(e,hover){
  if(tfItem){if(!hover)tfClick(e);return;} /* 입력 POPUP 이 열려 있으면 그쪽 누름만 */
  const x=e.target.closest('[data-r],[data-i],[data-j],[data-k],[data-t],[data-s],[data-a]');if(!x||!tpEl)return;
  if(x.dataset.r!=null){const r=x.dataset.r;if(tpQ.trim()){if(hover)return;if(r!==tpR||tpI>=0)tpRoot(r);return;}if(r!==tpR)tpRoot(r);return;} /* 첫 메뉴 = 마우스를 올리면 다음 열, 검색 중은 눌러야 범위 바꿈 */
  if(x.dataset.t!=null){if(!hover)tpFill(tpTL()[+x.dataset.t]);return;}
  if(x.dataset.s!=null){if(!hover){const v=tpSR[+x.dataset.s];if(v&&v.fields)tfOpen(v);else tpFill(v);}return;}
  if(x.dataset.a==='re'){if(hover)return;tpEl.querySelector('.tpm').textContent='목록 다시 취합 중';vscode.postMessage({type:'pickTask',rebuild:true});return;}
  if(x.dataset.i!=null){const i=+x.dataset.i;if(tpQ.trim()){if(hover)return;if(i!==tpI||tpJ>=0){tpI=i;tpJ=-1;tpRender();}return;}if(i!==tpI){tpI=i;tpJ=-1;tpRender();}return;} /* 검색 중 = 대분류는 눌러야 범위 바꿈(마우스가 지나가도 결과가 바뀌지 않게) */
  if(x.dataset.j!=null){const j=+x.dataset.j;if(j!==tpJ){tpJ=j;tpRender();}return;}
  if(x.dataset.k!=null&&!hover){const it=(((tpTree()[tpI]||{}).subs||[])[tpJ]||{}).items;const v=it&&it[+x.dataset.k];if(v&&v.fields)tfOpen(v);else tpFill(v);} /* fields 있는 정형업무 = 입력 POPUP */
}
// 2026-12-04 사용자 지시 'BATCH JOB 속도개선 = JOB NAME, PKG, SP 를 1개 또는 여러 개 입력, 입력이 아닌 선택도 가능 · UI 속도개선 = UI_ID, 조회/저장 구분, 어떤 부분인지 입력
//   · 앞으로 값 입력, 선택은 VS Code 상단 입력 상자를 쓰지 않고 POPUP 에서 직접': 정형업무 fields(routine_work.json) = 작업 고르기 POPUP 안 입력 화면(VMA, VMU 공통)
//   칸 = multi(여러 개 입력 Enter, 쉼표 또는 목록 누름) · one(1개 입력 또는 목록) · radio · checks(앞 칸 값으로 거른 목록) · text
//   선택 목록 = 확장 쪽 routineOpts(routine_options.json · 사내 DB 조회). 채우기 = text 의 {key} 자리에 값, 값이 빈 칸이 있는 줄은 뺌(task-pick.js fillText 와 같은 규칙)
let tfItem=null,tfVals={},tfQ={},tfGrp={},tfOpts=null,tfBusy=false,tfErr='',tfMsg='',tfFocus='';const TFNL=String.fromCharCode(10),TFMAX=300;
// 2026-12-04 사용자 지시 'BATCH JOB 팝업에 PKG 목록이 안 보임, UI 팝업에 SSP 화면 목록이 안 보임': 원인 = 이름 순 목록 앞 80건만 그림(첫 PKG 315번째, 첫 SSP 116번째)
//   보완 = 칸 groups(kind = 전체/JOB/PKG/SP, prefix = 전체/화면 모듈) 거르기 단추 + 그리는 건수 300. 단추 수 = 지금 입력 글자로 거른 건수
function tfOpen(v){tfItem=v;tfVals={};tfQ={};tfGrp={};tfMsg='';tfFocus='';(v.fields||[]).forEach(function(f){if(f.type==='multi'||f.type==='checks')tfVals[f.key]=[];if(f.default==='CUR_ID'&&CUR_ID){tfVals[f.key]=CUR_ID;tfQ[f.key]=CUR_ID;}});const f0=(v.fields||[]).filter(function(f){return f.type!=='radio'&&f.type!=='checks';})[0];if(f0)tfFocus=f0.key;if(tpEl)tpEl.classList.add('tfon');vscode.postMessage({type:'routineOpts'});tfRender();}
function tfBack(){tfItem=null;if(tpEl)tpEl.classList.remove('tfon');tpRender();const q=$('tpq');if(q)q.focus();}
function tfF(k){return ((tfItem&&tfItem.fields)||[]).filter(function(f){return f.key===k;})[0]||null;}
function tfG(vals,k){const x=vals[k];return Array.isArray(x)?x.filter(Boolean).join(', '):String(x==null?'':x).trim();}
function tfText(t,vals){return String(t||'').split(TFNL).filter(function(l){const m=l.match(/[{]([^{} ]+)[}]/g);return !m||m.every(function(s){return tfG(vals,s.slice(1,-1));});}).map(function(l){return l.replace(/[{]([^{} ]+)[}]/g,function(s,k){return tfG(vals,k);});}).join(TFNL);}
function tfList(f){const L=tfListAll(f);const g=tfGrp[f.key];return g?L.filter(function(x){return x.g===g;}):L;}
function tfGrpHtml(f){if(!f.groups)return '';const L=tfListAll(f);const n={};L.forEach(function(x){n[x.g]=(n[x.g]||0)+1;});const ks=f.groups==='kind'?['JOB','PKG','SP'].filter(function(k){return n[k];}):Object.keys(n).sort();const g=tfGrp[f.key]||'';const K=tpEsc(f.key);
  return ['<span class="tfrb tfgb'+(!g?' sel':'')+'" data-f="grp" data-key="'+K+'" data-v="">전체 '+L.length+'</span>'].concat(ks.map(function(k){return '<span class="tfrb tfgb'+(g===k?' sel':'')+'" data-f="grp" data-key="'+K+'" data-v="'+tpEsc(k)+'">'+tpEsc(k)+' '+n[k]+'</span>';})).join('');}
// 개선안 20261210001452_SELF(사용자 지시 R470): 목록 원천의 종류(JOB, PKG, SP), 화면 모듈이 0건이면 목록 위에 경고. 입력 글자, 고른 값으로 거르기 전 건수로 봄
//   JOB, PKG, SP = routine_options.json counts(DB 객체 건수), counts 가 없으면 목록 건수. 거르기 단추는 0건 종류를 그리지 않아 빠진 것이 안 보였음
const TFMODS=['COM','DMF','SCM','SCP','SDM','SSP','SYS'];
function tfZero(f,o){if(!o)return [];const c=o.counts||{};
  if(f.src==='batch')return [['JOB','jobs'],['PKG','packages'],['SP','procedures']].filter(function(p){return !(c[p[1]]!=null?c[p[1]]:(o.batch||[]).filter(function(x){return x.kind===p[0];}).length);}).map(function(p){return p[0];});
  if(f.src==='screens')return TFMODS.filter(function(m){return !(o.screens||[]).some(function(x){return (String(x.id).match(/^[A-Z]+/)||[''])[0]===m;});});
  return [];}
function tfZeroHtml(f){const z=tfZero(f,tfOpts);return z.length?'<div class="tpe tfw">'+tpEsc(z.map(function(k){return k+' 0건';}).join(', ')+', 사내 DB 조회 확인')+'</div>':'';}
function tfListAll(f){const o=tfOpts||{};const q=String(tfQ[f.key]||'').trim().toUpperCase();
  if(f.src==='batch'){const sel=tfVals[f.key]||[];return (o.batch||[]).filter(function(x){return sel.indexOf(x.name)<0&&(!q||x.name.indexOf(q)>=0||String(x.desc||'').toUpperCase().indexOf(q)>=0);}).map(function(x){return {v:x.name,t:'['+x.kind+'] '+x.name,d:x.desc||'',g:x.kind};});}
  if(f.src==='screens'){const cur=String(tfVals[f.key]||'').toUpperCase();return (o.screens||[]).filter(function(x){return !q||x.id.toUpperCase()===cur||x.id.toUpperCase().indexOf(q)>=0||String(x.name||'').toUpperCase().indexOf(q)>=0;}).map(function(x){return {v:x.id,t:x.id+'  '+(x.name||''),d:x.type==='POPUP'?'팝업':'',sel:x.id.toUpperCase()===cur,g:(x.id.match(/^[A-Z]+/)||[''])[0]};});}
  if(f.src==='parts'){const dp=f.dep||[];const id=String(tfVals[dp[0]]||'').toUpperCase();const k=dp[1]?tfVals[dp[1]]||'':'';const P=((o.parts||{})[id])||[];const P2=k?P.filter(function(x){return x.kind===k;}):P;const sel=tfVals[f.key]||[];return (P2.length?P2:P).map(function(x){const v=x.sht+' '+x.btn+(x.api?'('+x.api+')':'');return {v:v,t:x.sht+' · '+x.btn+(x.api?' · '+x.api:''),d:x.kind,sel:sel.indexOf(v)>=0};});}
  return [];}
function tfOptHtml(f){const L=tfList(f);const a=f.type==='multi'?'add':f.type==='one'?'set':'tog';
  if(!L.length)return '<div class="tpe">'+(f.src==='parts'?(tfVals[(f.dep||[])[0]]?'이 화면의 버튼 목록 없음. 아래 자세한 부분에 적어 주세요':'화면 ID 를 먼저 고르세요'):tfOpts?'맞는 항목 없음. 입력한 이름 그대로 Enter':tfBusy?'선택 목록 만드는 중':'선택 목록 없음. 직접 입력')+'</div>';
  return L.slice(0,f.type==='checks'?L.length:TFMAX).map(function(x){return '<div class="tfo1'+(x.sel?' sel':'')+'" data-f="'+a+'" data-key="'+tpEsc(f.key)+'" data-v="'+tpEsc(x.v)+'">'+(f.type==='checks'?'<span class="tfbox">'+(x.sel?'☑':'☐')+'</span>':'')+'<span class="tpl">'+tpEsc(x.t)+'</span><span class="tpx">'+tpEsc(x.d)+'</span></div>';}).join('')+(L.length>TFMAX&&f.type!=='checks'?'<div class="tpe">'+L.length+'건 중 '+TFMAX+'건 표시. 글자를 더 넣어 좁히세요</div>':'');}
function tfRender(){if(!tpEl||!tfItem)return;const v=tfItem;const o=tfOpts;
  let h='<div class="tff"><div class="tph"><button class="tpr" data-f="back" title="목록으로(Esc)">‹ 뒤로</button><span class="tpt">'+tpEsc(v.label)+'</span><span class="tpm">'+tpEsc(o?'선택 목록 '+(o.at||'')+(tfBusy?' · 새로 만드는 중':''):(tfBusy?'선택 목록 만드는 중':'선택 목록 없음'))+'</span><button class="tpr" data-f="ref" title="사내 DB 에서 선택 목록 다시 만들기">↻ 목록 새로</button></div>';
  if(tfErr)h+='<div class="tpe">'+tpEsc(tfErr)+'</div>';
  h+='<div class="tfb">';
  (v.fields||[]).forEach(function(f){const K=tpEsc(f.key);h+='<div class="tfr"><div class="tfl">'+tpEsc(f.label||f.key)+(f.required?' *':'')+'</div>';
    if(f.type==='multi')h+='<div class="tfcs">'+(tfVals[f.key]||[]).map(function(x){return '<span class="tfc">'+tpEsc(x)+'<span class="tfx" data-f="rm" data-key="'+K+'" data-v="'+tpEsc(x)+'" title="빼기">×</span></span>';}).join('')+'</div>';
    if(f.groups)h+='<div class="tfrd tfg" data-g="'+K+'">'+tfGrpHtml(f)+'</div>';
    if(f.type==='multi'||f.type==='one'||f.type==='text')h+='<input class="tfi" type="text" data-key="'+K+'" placeholder="'+tpEsc(f.placeholder||'')+'" value="'+tpEsc(f.type==='text'?(tfVals[f.key]||''):(tfQ[f.key]||''))+'" autocomplete="off" spellcheck="false">';
    h+=tfZeroHtml(f);
    if(f.type==='multi'||f.type==='one'||f.type==='checks')h+='<div class="tfo'+(f.type==='checks'?' tfck':'')+'" data-o="'+K+'">'+tfOptHtml(f)+'</div>';
    if(f.type==='radio')h+='<div class="tfrd">'+(f.choices||[]).map(function(c){return '<span class="tfrb'+(tfVals[f.key]===c?' sel':'')+'" data-f="rad" data-key="'+K+'" data-v="'+tpEsc(c)+'">'+tpEsc(c)+'</span>';}).join('')+'</div>';
    h+='</div>';});
  h+='</div><div class="tfa"><span class="tfmsg">'+tpEsc(tfMsg)+'</span><button class="tfok" data-f="ok">입력 칸에 채우기</button></div></div>';
  const b=tpEl.querySelector('.tpbody');if(b)b.innerHTML=h;tpPos();
  tpEl.querySelectorAll('.tff .tfi').forEach(function(i){i.addEventListener('input',function(){tfInput(i);});i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();tfEnter(i);}});});
  if(tfFocus){const i=tpEl.querySelector('.tff .tfi[data-key="'+tfFocus+'"]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}}}
function tfUpd(f){const c=tpEl&&tpEl.querySelector('.tff .tfo[data-o="'+f.key+'"]');if(c)c.innerHTML=tfOptHtml(f);const g=f.groups&&tpEl&&tpEl.querySelector('.tff .tfg[data-g="'+f.key+'"]');if(g)g.innerHTML=tfGrpHtml(f);}
function tfDeps(k){((tfItem&&tfItem.fields)||[]).forEach(function(f){if((f.dep||[]).indexOf(k)>=0){tfVals[f.key]=[];tfUpd(f);}});}
function tfInput(i){const k=i.dataset.key;const f=tfF(k);if(!f)return;tfFocus=k;tfMsg='';
  // 2026-12-04 사용자 지시 '여러 개 입력은 쉼표와 함께 공백도 나누는 글자로': 쉼표, 공백, 세미콜론을 치거나 붙여넣으면 앞 이름들을 바로 선택 칩으로 옮기고 마지막 글자만 입력 칸에 남김
  if(f.type==='multi'){const v=i.value;if(/[ ,;]/.test(v)){const ps=v.split(/[ ,;]+/);const last=ps.pop();tfAdd(k,ps.join(','));tfQ[k]=last;tfRender();return;}tfQ[k]=v;tfUpd(f);}
  else if(f.type==='one'){tfQ[k]=i.value;const nv=i.value.trim().toUpperCase();if(nv!==tfVals[k]){tfVals[k]=nv;tfDeps(k);}tfUpd(f);}
  else tfVals[k]=i.value;}
function tfAdd(k,s){const a=tfVals[k]||(tfVals[k]=[]);String(s||'').split(/[ ,;]+/).map(function(x){return x.trim().toUpperCase();}).filter(Boolean).forEach(function(x){if(a.indexOf(x)<0)a.push(x);});}
function tfEnter(i){const k=i.dataset.key;const f=tfF(k);if(!f)return;tfFocus=k;
  if(f.type==='multi'){tfAdd(k,i.value);tfQ[k]='';tfRender();}
  else if(f.type==='one'){const L=tfList(f);if(L.length===1&&!L[0].sel){tfVals[k]=L[0].v;tfQ[k]=L[0].v;tfDeps(k);}tfRender();}}
function tfClick(e){const x=e.target.closest('[data-f]');if(!x||!tfItem)return;const a=x.dataset.f,k=x.dataset.key,v=x.dataset.v;
  if(a==='back'){tfBack();return;}
  if(a==='ref'){tfBusy=true;tfErr='';vscode.postMessage({type:'routineOpts',refresh:true});tfRender();return;}
  if(a==='add'){tfAdd(k,v);tfQ[k]='';tfFocus=k;}
  else if(a==='rm'){tfVals[k]=(tfVals[k]||[]).filter(function(y){return y!==v;});}
  else if(a==='set'){tfVals[k]=v;tfQ[k]=v;tfDeps(k);tfFocus=k;}
  else if(a==='rad'){if(tfVals[k]!==v){tfVals[k]=v;tfDeps(k);}}
  else if(a==='grp'){tfGrp[k]=v||'';tfFocus=k;}
  else if(a==='tog'){const s=tfVals[k]||(tfVals[k]=[]);const p=s.indexOf(v);if(p>=0)s.splice(p,1);else s.push(v);}
  else if(a==='ok'){(tfItem.fields||[]).forEach(function(f){if(f.type==='multi'&&String(tfQ[f.key]||'').trim()){tfAdd(f.key,tfQ[f.key]);tfQ[f.key]='';}});
    const miss=(tfItem.fields||[]).filter(function(f){return f.required&&!tfG(tfVals,f.key);}).map(function(f){return f.label||f.key;});
    if(miss.length){tfMsg='빈 칸: '+miss.join(', ');tfRender();return;}
    const t=tfText(tfItem.text,tfVals);tfItem=null;if(tpEl)tpEl.classList.remove('tfon');tpFill({text:t});return;}
  else return;
  tfMsg='';tfRender();}
function tpOpen(){
  if(tpEl){tpClose();return;}
  const b=$('pickTask');if(b)b.classList.add('tpon');
  tpData=null;tpR='';tpI=-1;tpJ=-1;tfItem=null;tpEl=document.createElement('div');tpEl.className='tpick';tpEl.id='tpick';
  tpQ='';tpSR=[];tpEl.innerHTML='<div class="tps"><input id="tpq" type="text" placeholder="작업 찾기(지금 고른 범위 아래 전체, 낱말 여러 개 = 낱말이 다 든 작업)" autocomplete="off" spellcheck="false"><span class="tpsc" id="tpsc">범위: 전체</span></div><div class="tpbody">'+tpHead('목록 읽는 중')+'</div>';document.body.appendChild(tpEl);tpPos();
  {const q=$('tpq');q.addEventListener('input',function(){tpQ=q.value;tpRender();});setTimeout(function(){q.focus();},0);}
  tpEl.addEventListener('click',function(e){tpPick(e,false);});tpEl.addEventListener('mouseover',function(e){tpPick(e,true);});
  if(tpCache)tpSet(Object.assign({},tpCache,{busy:true}));
  else if(TPURL)fetch(TPURL+'?t='+Date.now()).then(function(r){return r.ok?r.json():null;}).then(function(j){if(j&&j.tree&&!tpCache){tpCache=j;if(tpEl&&!tpData)tpSet(Object.assign({},j,{busy:true}));}}).catch(function(){});
  vscode.postMessage({type:'pickTask'});
}
{const pk=$('pickTask');if(pk)pk.onclick=tpOpen;}
document.addEventListener('mousedown',function(e){if(tpEl&&!tpEl.contains(e.target)&&!e.target.closest('#pickTask'))tpClose();});
document.addEventListener('keydown',function(e){if(e.key!=='Escape'||!tpEl)return;if(tfItem){tfBack();return;} /* 입력 POPUP = Esc 로 목록에 돌아감 */const q=$('tpq');if(q&&q.value){q.value='';tpQ='';tpRender();q.focus();return;}tpClose();});
window.addEventListener('resize',tpPos);
// 2026-11-18: History 하위 탭(Revision · Task) — 선택은 웹뷰 상태(histTab)에 저장 · 고르면 그 목록을 새로 읽음
var HSEL=false;
function histCur(){const b=document.querySelector('#history .ltb.on');return b?b.dataset.hp:'hist';}
function histPick(id){if(id!=='thist')id='hist';if(FREE){id='thist';['rplog','rpHead'].forEach(k=>{const e=$(k);if(e)e.style.display='none';});} /* 2026-12-03 사용자: VMA 창 History = Task 만(Revision 숨김). 다시 보기를 닫고 목록으로 */document.querySelectorAll('#history .ltb').forEach(x=>{const on=x.dataset.hp===id;x.classList.toggle('on',on);x.setAttribute('aria-selected',on?'true':'false');});
  ['hist','thist'].forEach(k=>{const e=$(k);if(e)e.style.display=k===id?'':'none';});try{vscode.setState(Object.assign({},vscode.getState()||{},{histTab:id}));}catch(_){}}
document.querySelectorAll('#history .ltb').forEach(b=>b.onclick=()=>{histPick(b.dataset.hp);histRf(HM);});
try{histPick(((vscode.getState()||{}).histTab)||'hist');}catch(_){histPick('hist');}
// 2026-11-25 R103: 일자별 · 화면별 · 새로고침 = 상단 한 벌 → 고른 하위 탭(histTab)에 history:refresh · Task 출처 필터는 하위 탭 안에 둠
var HM='date';
function hmSet(m){HM=m==='screen'?'screen':'date';document.querySelectorAll('#history .htabs [data-hmode]').forEach(x=>x.classList.toggle('on',x.dataset.hmode===HM));}
function histRf(m){hmSet(m);const v=histCur()==='thist'?'task':'rev';const R=$(v==='task'?'thist':'hist');const s=R&&R.querySelector('[data-hsrc].on');vscode.postMessage(Object.assign({type:'history:refresh',view:v,mode:HM,src:s?s.dataset.hsrc:'all',sel:''},st()));}
document.querySelectorAll('#history .htabs [data-hmode]').forEach(b=>b.onclick=()=>histRf(b.dataset.hmode));
{const hrf=$('histRf');if(hrf)hrf.onclick=()=>histRf(HM);}
// 2026-11-30 사용자: History 는 기본으로 이 창의 화면 이력만. 필터를 끄면 전체. Revision, Task 에 같이 적용 · 화면을 바꾸면 다시 켜짐 · 화면이 정해지지 않은 창은 전체
var HOWN=true,HOWN_ID='';
function histOwnId(){return HOWN?String(CUR_ID||'').toUpperCase():'';}
function histOwnPaint(){const b=$('histOwn');if(!b)return;const id=String(CUR_ID||'').toUpperCase();if(id!==HOWN_ID){HOWN_ID=id;HOWN=true;}b.hidden=!id;b.classList.toggle('on',HOWN);b.setAttribute('aria-pressed',HOWN?'true':'false');
  b.textContent='🎯 '+(HOWN?id+(UI_KO?'만':' only'):(UI_KO?'전체':'All'));b.title=UI_KO?(HOWN?'이 화면 이력만 표시 중. 누르면 전체 이력을 봄':'전체 이력 표시 중. 누르면 '+id+' 이력만 봄'):(HOWN?'Showing this screen only. Click for all':'Showing all. Click for '+id+' only');}
function histOwnApply(){histOwnPaint();['hist','thist'].forEach(k=>{const R=$(k);if(R&&R.querySelector('.hist-l'))histFilter(R,HQ[k==='thist'?'task':'rev']);});}
{const ho=$('histOwn');if(ho)ho.onclick=()=>{HOWN=!HOWN;histOwnApply();};}
// 2026-11-18: Log 하위 탭 — 선택은 웹뷰 상태(logTab)에 저장 · 안 보이는 탭에 출력이 오면 N 표시 · ⤓ 최신·🧹 지우기는 선택된 탭에 적용
function logCur(){const b=document.querySelector('#logs .ltabs .ltb.on');return b?b.dataset.lp:'log';}
/* 2026-12-14 개선안 20261205202757_SELF(R421): 보이는 하위 탭이 1개면 탭 줄을 숨기고 최신, 지우기 단추만 남김. 하위 탭을 보이거나 숨긴 뒤 다시 부름 */
function logTabOn(b){return !!b&&!b.hidden&&b.style.display!=='none';}
function logTabsFit(){const l=document.querySelector('#logs .ltabs .ltl');if(l)l.hidden=[...l.querySelectorAll('.ltb')].filter(logTabOn).length<2;}
function logShow(id){if(!$(id)||!logTabOn(document.querySelector('#logs .ltabs .ltb[data-lp="'+id+'"]')))id='log';logTabsFit();document.querySelectorAll('#logs .ltabs .ltb').forEach(x=>{const on=x.dataset.lp===id;x.classList.toggle('on',on);x.setAttribute('aria-selected',on?'true':'false');if(on){const n=x.querySelector('.nb');if(n)n.remove();}});
  ['log','rplog','felog','belog'].forEach(k=>{const e=$(k);if(e)e.style.display=k===id?'':'none';});scrollLatest(id);
  try{vscode.setState(Object.assign({},vscode.getState()||{},{logTab:id}));}catch(_){}}
function logMark(id){if(logCur()===id&&curTab()==='logs')return;const b=document.querySelector('#logs .ltabs .ltb[data-lp="'+id+'"]');if(!b||b.querySelector('.nb'))return;const n=document.createElement('span');n.className='nb';n.textContent='N';b.appendChild(n);}
document.querySelectorAll('#logs .ltabs .ltb').forEach(b=>b.onclick=()=>{if(b.dataset.lp==='felog'||b.dataset.lp==='belog'){vscode.postMessage({type:'openOrch',tab:b.dataset.lp});return;}logShow(b.dataset.lp);}); /* 2026-11-19: FE/BE Log 는 VMO 창에서 본다(버튼 = 그 창으로 이동 · 옆 상태 표시는 전 창 공통) */
try{logShow(((vscode.getState()||{}).logTab)||'log');}catch(_){logShow('log');}
// 2026-12-03 사용자 'VMA 에는 LOG 필요 없음, History Revision 도': VMA 창은 Console 다시 보기(예전 로그)를 History 탭 안에서 열고 '← Task 목록' 으로 돌아감
function rpInHist(title){const h=$('history'),rp=$('rplog');if(!h||!rp)return;let hd=$('rpHead');
  if(!hd){hd=el('div','ltabs rphead');hd.id='rpHead';const b=el('button','sec latest',UI_KO?'← Task 목록':'← Task list');b.onclick=()=>{histPick('thist');};hd.appendChild(b);hd.appendChild(el('span','rpt',''));}
  if(hd.parentElement!==h)h.appendChild(hd);if(rp.parentElement!==h)h.appendChild(rp);
  hd.querySelector('.rpt').textContent=' 🕒 '+(title||'');['hist','thist'].forEach(k=>{const e=$(k);if(e)e.style.display='none';});hd.style.display='';rp.style.display='';showTab('history');rp.scrollTop=rp.scrollHeight;}
// VMA 창 Task Log 줄 = Console 안내 줄(nm = 같은 내용이 Console 로 따로 오는 줄은 빼고)
function taskToChat(m){if(!FREE||m.stream!=='task'||m.nm)return;const tx=String(m.text).replace(/\\s+$/,'');if(!tx.trim())return;const stick=chatStick();addMeta(tx.replace(/^\\n+/,''));chatScroll(stick);}


// 1.9.29(2026-10-29 사용자): 프롬프트 ↑/↓ 이력 — 캐럿이 첫 줄일 때 ↑ = 이전 명령, 마지막 줄일 때 ↓ = 다음 명령(마지막 다음은 작성 중이던 초안 복원). 창을 다시 열어도 유지(webview state, 최근 200건)
const PH={list:((vscode.getState()||{}).promptHist)||[],idx:-1,draft:''};
function phSave(){try{vscode.setState(Object.assign({},vscode.getState()||{},{promptHist:PH.list.slice(-200)}));}catch(_){}}
function phPush(t){t=String(t||'');if(!t.trim())return;if(PH.list[PH.list.length-1]!==t)PH.list.push(t);if(PH.list.length>200)PH.list.shift();PH.idx=-1;PH.draft='';phSave();}
function taFit(ta){if(!ta)return;ta.style.height='auto';const mx=Math.round(innerHeight*0.4);ta.style.height=Math.min(Math.max(ta.scrollHeight,44),mx)+'px';ta.style.overflowY=ta.scrollHeight>mx?'auto':'hidden';} /* 2026-11-23 사용자: 여러 줄 입력이 1줄 가로 스크롤로 보임. field-sizing:content 대신 높이를 스크립트로 맞추고 폭은 창 폭에 고정해 줄바꿈 */
function phShow(v){const ta=$('t');ta.value=v;taFit(ta);ta.setSelectionRange(v.length,v.length);ta.scrollTop=ta.scrollHeight;}
function phKey(e){
  const ta=$('t');
  if(e.key==='ArrowUp'&&!e.shiftKey&&!e.altKey&&!e.ctrlKey){
    if(ta.value.slice(0,ta.selectionStart).includes('\\n'))return;            // 첫 줄이 아니면 보통 커서 이동
    if(!PH.list.length)return;
    if(PH.idx===-1){PH.draft=ta.value;PH.idx=PH.list.length;}                 // 최신(작성 중)에서 올라가기 시작 — 초안 보관
    if(PH.idx>0){PH.idx--;phShow(PH.list[PH.idx]);}
    e.preventDefault();
  } else if(e.key==='ArrowDown'&&!e.shiftKey&&!e.altKey&&!e.ctrlKey){
    if(ta.value.slice(ta.selectionStart).includes('\\n'))return;              // 마지막 줄이 아니면 보통 커서 이동
    if(PH.idx===-1)return;                                                    // 이미 최신(초안)이면 아무것도 안 함
    e.preventDefault();PH.idx++;
    if(PH.idx>=PH.list.length){PH.idx=-1;phShow(PH.draft);PH.draft='';} else phShow(PH.list[PH.idx]);
  }
}
// 2026-12-04 사용자 지시 '남긴 작업이 있으면 프롬프트에 남은 항목 진행 권장 메시지를 먼저 보여 주고, 화살표나 탭을 누르면 프롬프트에 입력': 끝난 답변의 '남은 항목' 목록 → 입력 칸 안내 글(placeholder) · 빈 칸에서 Tab 또는 → = 그 글을 입력
let SUGG='';let PH0=null;let SUGG_SEQ=0,SUGG_REC=false; /* 2026-12-04 사용자 지시 '추천 프롬프트 = 추천받은 프롬프트를 제안'(VMA, VMU 공통): 기본 추천 글을 먼저 띄우고 next-prompt.js 가 만든 다음 지시문으로 바꿈 */
// 2026-12-04 사용자 지시 '남은 항목이나 추가 조치사항이 나오면 프롬프트에 연하게, 화살표나 TAB 이면 입력 · VMU 도 같은 기능': 머리 글(hd)이 같은 목록을 읽는 공용 함수
//   목록 읽기(suggRemain, suggAdd), 회신 대기(suggReply), 미확인(suggUn), Tab, → 판정(suggKey) = webview-kit.js 공용 함수(개선안 20261212203205_SELF, VMO 와 같이 씀)
function exHit(s){const w=typeof SUGG_EX==='undefined'?[]:SUGG_EX;const lo=String(s||'').toLowerCase();return w.some(x=>lo.includes(String(x).toLowerCase()));}
/* 2026-12-04 R407: 사용자가 할 일(클라우드 적용, 실행, 회신 준비)은 추천 글에 넣지 않음. 거른 뒤 0건이면 다음 단계(추가 조치, 기본 추천과 AI 추천)로 넘어감 */
function userOwn(s){return /클라우드(에|에서)?\\s*(적용|실행|반영)|\\(사용자\\)|사용자 (몫|실행|적용)|회신 준비|(넣을|적용할|실행할|반영할)까요/.test(String(s||''));}
/* 2026-12-17 R571(개선안 20261213054355_SELF): '다시 로드' 와 '확인' 이 같이 든 항목(창 다시 로드 뒤 확인)은 남은 항목, 추가 조치, 미확인 추천에서 뺌. 남은 항목이 그것뿐이면 다음 순서로 넘어감 */
function reloadChk(s){s=String(s||'');return /(다시 ?로드|리로드|reload)/i.test(s)&&/확인/.test(s);}
function remainItems(lines){return suggRemain(lines).filter(x=>!exHit(x)&&!userOwn(x)&&!reloadChk(x));}
function addItems(lines){return suggAdd(lines).filter(x=>!exHit(x)&&!userOwn(x)&&!reloadChk(x));}
// 2026-12-04 사용자 지시 '남은 항목이나 추가 조치사항이 없을 때도 VMA, VMU 둘 다 추천 프롬프트를 제안': 답변의 '미확인' 문장 1개 → 그 확인을 권함.
//   없으면 VMU(화면 ID 있음) = 그 화면 확인 + 다음 작업 추천, VMA = 결과 점검 + 다음 작업 추천
function suggRec(lines){const un=suggUn(lines,l=>exHit(l)||reloadChk(l));if(un)return un;
  if(!FREE&&CUR_ID)return CUR_ID+' 화면을 열어 이번 변경이 반영됐는지 조회, 저장으로 확인해 주세요';return '이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요';}
function remainLines(node){if(!node)return [];return [...node.querySelectorAll('p,li,h1,h2,h3,h4,h5')].filter(e=>e.tagName!=='LI'||!e.parentElement.closest('li')).map(e=>(e.tagName==='LI'?'- ':'')+(e.tagName==='LI'?[...e.childNodes].filter(n=>!(n.nodeType===1&&/^(UL|OL)$/.test(n.tagName))).map(n=>n.textContent).join(''):e.textContent).replace(/\\s+/g,' ').trim());}
function suggSet(items,head,tag){const ta=$('t');if(!ta)return;if(PH0===null)PH0=ta.placeholder;SUGG_REC=false;
  SUGG=suggJoin(head==null?'남은 항목 진행해 주세요. ':head,items);
  ta.placeholder=SUGG?((tag||'')+SUGG+'   [Tab 또는 → 누르면 입력]'):PH0;ta.classList.toggle('sugg',!!SUGG);}
function suggTake(e){const ta=$('t');if(!suggKey(e,SUGG,ta.value))return false;
  e.preventDefault();const v=SUGG;suggSet([]);phShow(v);return true;}
/* 2026-12-04 사용자 지시 '점검 쿼리를 생성한 후 다음 추천 프롬프트 = 점검 결과 회신합니다. 다음 스텝 추천은 작업 순서 무시': 결론에 클라우드, 점검(검증) 쿼리 결과 회신 대기가 있으면 남은 항목, AI 추천보다 먼저 회신 글을 추천(webview-kit.js suggReply) */
/* 2026-12-17 R576: 기본 추천, 남은 항목, 추가 조치 추천도 보이기 전에 최근 보낸 글(입력 이력 끝 5개, Console 글 끝 5개)과 대조함. 비교식은 next-prompt.js norm, similar, ECHO_MIN(0.6)과 같음 */
function suggNorm(t){t=String(t||'');const K=' \\u2014 참고 후: ';const i=t.indexOf(K);if(i>=0)t=t.slice(i+K.length);return t.replace(/\\[추가 요청[^\\]]*\\][^\\n]*\\n?/g,'').toLowerCase().replace(/[^0-9a-z가-힣]/g,'');}
function suggSim(a,b){const x=suggNorm(a),y=suggNorm(b);if(!x||!y)return 0;if(x===y)return 1;if(Math.min(x.length,y.length)>=8&&(x.includes(y)||y.includes(x)))return 1;
  const bg=t=>{const m=new Map();for(let i=0;i<t.length-1;i++){const k=t.slice(i,i+2);m.set(k,(m.get(k)||0)+1);}return m;};const A=bg(x),B=bg(y);let c=0;for(const [k,v] of A)c+=Math.min(v,B.get(k)||0);
  const dice=(2*c)/Math.max(1,x.length-1+y.length-1);const sh=Math.min(x.length,y.length);const cov=sh>=15?c/Math.max(1,sh-1):0;return cov>=0.8?Math.max(dice,cov):dice;}
function suggSent(){return [...document.querySelectorAll('#chat .ccu')].slice(-5).map(u=>u.textContent).concat(PH.list.slice(-5).map(t=>String(t)));}
function suggEcho(items,head){const s=items.length?((head==null?'남은 항목 진행해 주세요. ':head)+(items.length>1?items.map((x,i)=>(i+1)+') '+x).join(' '):items[0])):'';if(!s)return false;return suggSent().some(t=>suggSim(s,t)>=0.6);}
/* 2026-12-17 개선안 20261212183010_SELF(R479 화면 쪽): 결론의 .sql, .md 링크(data-href)를 중복 없이 5개까지 '[이름](경로)' 줄로 만들어 추천 요청 result 끝에 붙임. 링크 줄이 잘리지 않게 본문을 먼저 줄이고 합계 3500자 이하. VMA, VMU 공통 */
function suggLinks(f){const out=[],seen={};if(!f||!f.querySelectorAll)return out;for(const a of f.querySelectorAll('a.mdl[data-href]')){const h=(a.getAttribute('data-href')||'').trim();const b=h.split('#')[0].toLowerCase();if(!h||!(b.endsWith('.sql')||b.endsWith('.md'))||seen[b])continue;seen[b]=1;out.push('['+((a.textContent||'').trim()||h)+']('+h+')');if(out.length>=5)break;}return out;}
function suggResult(f,L){const body=L.length?L.join('\\n'):(f?f.textContent:'');const lk=suggLinks(f);const tail=lk.length?'\\n'+lk.join('\\n'):'';const room=3500-tail.length;return room>0?body.slice(-room)+tail:tail.slice(-3500);}
function suggFromRun(r){try{const f=r&&r.cct&&r.cct.querySelector('.cci.tx.fin');const L=remainLines(f);const rw=suggReply(L);if(rw&&!suggEcho([rw],'')){suggSet([rw],'','추천: ');return;}let it=remainItems(L);if(it.length&&!suggEcho(it)){suggSet(it);return;}
  it=addItems(L);if(it.length&&!suggEcho(it,'추가 조치 진행해 주세요. ')){suggSet(it,'추가 조치 진행해 주세요. ');return;}if(!(r&&r.intr)){const rc=suggRec(L);suggSet(suggEcho([rc],'')?[]:[rc],'','추천: ');SUGG_REC=true;const us=[...document.querySelectorAll('#chat .ccu')];vscode.postMessage({type:'sugg:ask',seq:++SUGG_SEQ,ask:us.length?us[us.length-1].textContent.slice(0,1500):'',recent:us.slice(-5).map(u=>u.textContent.slice(0,1500)).concat(PH.list.slice(-5).map(t=>String(t).slice(0,1500))) /* 2026-12-10 방금 보낸 글(Console 글, 입력 이력 각 5개)과 같거나 비슷한 추천은 버림 */,result:suggResult(f,L) /* 2026-12-17 개선안 20261212183010_SELF: 결론의 .sql, .md 링크를 끝에 붙임 · R448: 결론이 표, 코드 블록뿐이거나 결론 노드가 없어도 추천 글을 띄움. 빈 값은 실행 취소 때만 */,id:FREE?'':(CUR_ID||'')});}else suggSet([]);}catch(_){}}
function suggAi(m){const ta=$('t');if(!ta||m.seq!==SUGG_SEQ||!SUGG_REC||ta.value||!m.text)return false;suggSet([m.text],'','추천: ');SUGG_REC=true;return true;}
/* 2026-12-10 사용자 지시 'VM 이 잠깐 멈춘 상태 표시(A, B)': VM 확장이 멈춰도 이 화면은 따로 돎. VM 이 1초마다 hb 를 보내고, 10초 넘게 어떤 메시지도 없으면 맨 위 띠(A).
   전송, 첨부, 이미지 붙여넣기는 누른 즉시 칩을 붙이고 VM 메시지가 오면 지움. 1.5초 넘게 답이 없으면 칩을 'VM 대기 N초'로 바꿈(B, 12-10 'VM 멈춤' 에서 바꿈). 창이 가려진 동안은 판정 안 함 */
let HB=Date.now(),FZ=false,PEND=null;const FZ_MS=10000,PEND_MS=1500; /* 12-10 11:18 사용자 지시 '2.5초 기준 늘림': 12-10 확장 멈춤 1,199건 중 2.5초 초과 715건, 5초 초과 389건, 10초 초과 216건. 같은 날 사용자 지시로 10초 */
function vmAlive(m){HB=Date.now();if(FZ){FZ=false;document.body.classList.remove('vmfz');const b=$('vmfz');if(b)b.hidden=true;}if(!PEND||!m)return;const k=pendAi(m);if(k==='ai'||k==='keep'){PEND.ai=true;pendAiText(Date.now());const p0=PEND;setTimeout(()=>{const c=$('chat');if(PEND===p0&&c&&c.lastChild!==p0.el){c.appendChild(p0.el);c.scrollTop=c.scrollHeight;}},0);}else if(k==='end'){PEND.el.remove();PEND=null;}}
/* 2026-12-15 사용자 지시 'VMA 에서 프롬프트 입력 후 실제 실행 될 때까지 대기 메세지와 대기시간이 보여야 하는데 보이지 않음'. 원인 = 전송 직후 VM 이 보낸 글을 돌려보내는 chat(role user), 실행 시작(claude start), busy, attached 가 칩을 지움.
   그 뒤 Claude 첫 출력까지 빈 화면(12-15 14:12~17:01 VMA 세 세션 34번 중 30초 이상 6번, 최대 447초). 지금 = 보내는 중 칩은 이 메시지와 hook 출력에서 'AI 응답 대기 N초'(보낸 시각부터)로 바뀌어 맨 아래로 감.
   AI 첫 출력(답, 도구, 생각, 결과, 도구 진행), 안내(meta), 실행 끝, 대기열, 오류에서 지움. AI 응답 대기는 30분까지 보임. VMA, VMU 같은 웹뷰 */
/* 2026-12-17 R577(개선안 20261213170846_SELF): 칩은 그 조작의 응답에서만 지움. 진행 중 실행의 out, busy, run, 안내(meta)는 VM 대기 칩을 지우지 않음.
   보내는 중 = chat user, 추가 지시(inject), 대기열 안내(pend), pq, claude start / 첨부, 붙여넣기 = attached, prefill. 전송이 거절되면 확장이 pendEnd 1건을 보냄. 반환 ai = AI 응답 대기로 바꿈, keep = 그대로, end = 지움 */
function pendAi(m){if(!PEND)return '';if(m.type==='pendEnd')return 'end';if(PEND.kind!=='보내는 중')return PEND_REPLY_FILE.has(m.type)?'end':'';
  if(m.type==='chat'){if(m.role==='user'||(m.role==='cc'&&m.k==='hook'))return 'ai';if(m.role==='meta'&&/\\/compact/.test(String(m.text||'')))return 'ai';if(PEND.ai||(m.role==='meta'&&(m.inject||m.pend)))return 'end';return '';}
  if(m.type==='claude')return m.state==='start'?'ai':'end';if(PEND_AI_KEEP.has(m.type))return PEND.ai?'keep':'';if(m.type==='run')return PEND.ai?'end':'';return PEND_REPLY.has(m.type)?'end':'';}
const PEND_AI_KEEP=new Set(['busy','attached']);const PEND_REPLY_FILE=new Set(['attached','prefill']);
function pendAiText(now){if(PEND&&PEND.ai)PEND.el.textContent='AI 응답 대기 '+Math.round((now-PEND.t0)/1000)+'초';}
/* 2026-12-10 사용자 지시 '프롬프트 입력 후 반응 없을 때 Console 에 VM 대기가 나와야 하는데 안 나옴': 원인 = 1초 살아 있음 신호(hb)도 칩을 지워 응답 전에 칩이 사라짐. 지금 = 전송, 첨부, 붙여넣기에 대한 응답(PEND_REPLY)이 와야 지움. 1.5초 넘으면 hb 와 관계없이 'VM 대기 N초', 300초 넘으면 지움 */
const PEND_REPLY=new Set(['chat','claude','pq','freeBatchSent']); /* 12-17 R577: 보내는 중 칩의 응답 종류. out, busy, run 뺌 */
function vmPend(kind){if(PEND)PEND.el.remove();const c=$('chat');if(!c)return;const d=el('div','vmpend',kind);c.appendChild(d);c.scrollTop=c.scrollHeight;PEND={el:d,t0:Date.now(),kind};}
function vmFzTick(now){now=now||Date.now();if(document.visibilityState==='hidden'){HB=now;return;}const g=now-HB;
  /* 12-10 11:2x 사용자 지시 '멈춤 띠(A) 적용 제외, 입력 칩(B)만': 띠, 전송 단추 흐림 표시 안 함. 살아 있음 신호(hb)는 칩 판정에 씀 */
  if(PEND){const w=now-PEND.t0;if(w>(PEND.ai?1800000:300000)){PEND.el.remove();PEND=null;}else if(PEND.ai)pendAiText(now);else if(w>PEND_MS)PEND.el.textContent=PEND.kind+' · VM 대기 '+Math.round(w/1000)+'초';}} /* 2026-12-10 사용자 지시: 입력 반응 없을 때 'VM 멈춤' → 'VM 대기' */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')HB=Date.now();});setInterval(()=>vmFzTick(),500);
function send(){const text=$('t').value;if(!text.trim())return;if(SUGG)suggSet([]);phPush(text);vscode.postMessage(Object.assign({type:'prompt',text},st()));vmPend('보내는 중');$('t').value='';taFit($('t'));showTab('chat');}
$('send').onclick=send;
function chainText(c){return c.label+(c.total?' '+c.done+'/'+c.total:'')+(c.step?' '+c.step:'')+(c.wait?' ('+c.wait+')':'');}
/* 2026-12-15 사용자 지시 'VMA 에서 프롬프트 입력 후 실제 실행 될 때까지 대기 메세지와 대기시간': 대기 칸 줄마다 넣은 뒤 지난 시간(0.5초마다 갱신) */
function pqWait(w,now){const a=Number(w.pqAt)||0;if(!a){w.textContent='';return;}const s=Math.max(0,Math.round((now-a)/1000));w.textContent=PQ_L.wait+' '+(s<60?s+'초':Math.floor(s/60)+'분 '+(s%60)+'초');}
setInterval(()=>{const now=Date.now();document.querySelectorAll('#pq .pqw').forEach(w=>pqWait(w,now));},500);
function renderPQ(items,chain){const h=$('pq');const top=h.scrollTop;h.textContent='';if(!items||!items.length)return;const hd=document.createElement('div');hd.className='pqh';hd.textContent=(chain?PQ_L.chain:PQ_L.head)+' ('+items.length+')';h.appendChild(hd);
  items.forEach((it,i)=>{const r=document.createElement('div');r.className='pqi';const n=document.createElement('span');n.className='pqn';n.textContent=(i+1)+'.';const t=document.createElement('span');t.className='pqt';t.textContent=String(it.text||'').replace(/\\s+/g,' ');t.title=it.text||'';
    const b=document.createElement('button');b.className='pqb';b.textContent=PQ_L.now;b.title=chain?PQ_L.chain:PQ_L.nowTip;b.disabled=!!chain;b.onclick=()=>vscode.postMessage({type:'pq:now',qid:it.qid});
    const x=document.createElement('button');x.className='pqx';x.textContent='✕';x.title=PQ_L.del;x.setAttribute('aria-label',PQ_L.del);x.onclick=()=>vscode.postMessage({type:'pq:del',qid:it.qid});
    const w=document.createElement('span');w.className='pqw';w.pqAt=Number(it.at)||0;if(typeof pqWait==='function')pqWait(w,Date.now());r.appendChild(n);r.appendChild(t);r.appendChild(w);r.appendChild(b);r.appendChild(x);h.appendChild(r);});h.scrollTop=top;}
vscode.postMessage({type:'pq:get'});
// 1.9.30: Claude 와 같이 Enter = 전송 · Shift+Enter = 줄바꿈 · 한글 IME 조합 중 Enter(isComposing·229)는 조합 확정만
$('t').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.altKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send();return;}if(suggTake(e))return;phKey(e);});
$('t').addEventListener('input',()=>taFit($('t')));addEventListener('resize',()=>taFit($('t')));taFit($('t'));
$('t').addEventListener('paste',e=>{
  const items=(e.clipboardData||{}).items||[];
  for(const it of items){
    if(it.kind==='file'&&String(it.type||'').startsWith('image/')){
      const f=it.getAsFile();if(!f)continue;
      const rd=new FileReader();rd.onload=()=>{vscode.postMessage({type:'pastedImage',data:String(rd.result),mime:f.type||'image/png'});vmPend('이미지 붙이는 중');};rd.readAsDataURL(f);
      e.preventDefault();return;
    }
  }
});
$('attach').onclick=()=>{vscode.postMessage({type:'pickFiles'});vmPend('첨부 창 여는 중');};
$('newS').onclick=()=>{if($('clear').onclick)$('clear').onclick();vscode.postMessage({type:'newSession'});}; // 2026-12-08 사용자 '새 세션 진행 시 지우기도 같이': 화면 대화·로그와 다시 로드 복원 기록을 먼저 비우고 새 세션
$('idBtn').onclick=()=>vscode.postMessage(Object.assign({type:'pickId'},st()));
$('wmode').addEventListener('change',()=>{const s=$('wmode');s.disabled=true;vscode.postMessage({type:'setWorkMode',code:s.value});}); // 2026-11-19 사용자: 작업 모드 = 드롭다운으로 선택
$('remote').onclick=()=>vscode.postMessage({type:'remote'});
$('editQ').onclick=()=>vscode.postMessage({type:'editQuick'});
$('skillT').onclick=()=>vscode.postMessage({type:'skillTable'});
$('newWin').onclick=()=>vscode.postMessage({type:'newWindow'});
$('newFree').onclick=()=>vscode.postMessage({type:'newFree'});
function ctxPie(m){const el=document.getElementById('ctxPie'),a=document.getElementById('ctxArc'),tx=document.getElementById('ctxPct');if(!el||!a||!tx)return;const w=Number(m.win)||400000,c=Number(m.ctx)||0,pc=Math.min(100,Math.round(c*100/w)),lp=Math.round((Number(m.lim)||0)*100/w);a.setAttribute('stroke-dasharray',pc+' '+(100-pc));tx.textContent=pc+'%';el.classList.toggle('hi',pc>=lp&&lp>0);el.classList.toggle('mid',pc>=lp-15&&pc<lp);el.title=m.sess?('맥락 '+c.toLocaleString()+' / '+w.toLocaleString()+' 토큰 ('+pc+'%) · 자동 압축 '+lp+'% ('+(Number(m.lim)||0).toLocaleString()+' 토큰)에서 다음 전송 전'+(m.compacted?' · 마지막 응답 뒤 압축함':'')):'맥락 토큰 사용률: 세션 없음(기준 '+w.toLocaleString()+' 토큰, 자동 압축 '+lp+'%)';ctxFirst(m,w);} /* 2026-12-08 사용자 지시: 토큰 사용률 원그래프 */
let CTX1=0;function ctxFirst(m,w){if(CTX1||!m.sess)return;CTX1=1;if(m.compacted)return;setTimeout(()=>{const tx=document.getElementById('ctxPct');const v=tx?parseInt(tx.textContent,10):NaN;if(Number.isFinite(v))vscode.postMessage({type:'orch:uiStat',tab:'ctx',pct:v,sess:m.sess,winTok:w});},1000);} /* U94(개선안 20261214034751_SELF): 세션 있는 첫 값을 그린 1초 뒤 화면 글자 값을 창마다 1번 보고. compacted = 압축 전 토큰 비교라 보내지 않음 */
$('toBatch').onclick=()=>vscode.postMessage({type:'free:batch',text:$('t').value}); /* 2026-12-03 공통 작업 창: 입력 글 = BATCH JOB 요청 */
/* 2026-12-03 사용자 지시: VMA 이름 = 첫 프롬프트로 'VMA - 간단명칭'. 이름을 누르면 입력칸, Enter·칸 밖 누름 = 저장, Esc = 취소 */
function freeEdit(){const b=$('freeName');if(!b||$('freeIn'))return;const cur=b.dataset.t||'';const i=document.createElement('input');i.id='freeIn';i.className='fname-in';i.value=cur;i.maxLength=24;i.placeholder=UI_KO?'간단명칭(비우면 다음 프롬프트로 다시 붙임)':'Short name (empty = name from next prompt)';b.hidden=true;b.after(i);i.focus();i.select();let done=false;
  const end=ok=>{if(done)return;done=true;const v=i.value.trim();if(ok&&v!==cur)vscode.postMessage({type:'free:rename',name:v});i.remove();b.hidden=false;};
  i.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'){e.preventDefault();end(true);}else if(e.key==='Escape'){e.preventDefault();end(false);}};i.onblur=()=>end(true);}
if(FREE&&$('freeName'))$('freeName').onclick=freeEdit;
// 1.8.0: ⤓ 최신 = 해당 로그창 맨 아래로 · 🧹 = 그 창만 지우기
function scrollLatest(id){const b=$(id);if(b)b.scrollTop=b.scrollHeight;}
$('logLatest').onclick=()=>scrollLatest(logCur());
$('logClear').onclick=()=>{const b=$(logCur());if(b)b.innerHTML='';};
$('clear').onclick=()=>{if(VMA_KEY)vscode.postMessage({type:'vma:clear'}); /* 2026-12-04 VMU 도 같음(쌍둥이) */ /* 2026-12-03 VMA = 다시 로드 복원 기록도 비움 */if(RUN&&RUN.timer)clearInterval(RUN.timer);RUN=null;if(FLOW&&FLOW.timer)clearInterval(FLOW.timer);FLOW=null;$('log').innerHTML='';$('belog').innerHTML='';$('felog').innerHTML='';$('chat').innerHTML='<div class="hint">새 대화 (대화 지움). 전송하면 AI Agent 응답이 여기 표시됩니다.</div>';dpSeat();};
$('stop').onclick=()=>vscode.postMessage({type:'stop'});

// ── 1.8.4 Claude 상황판: 프롬프트 1회 = run 1개 → 헤더(현재 Step/전체 Step·진행바·경과) + Step 카드(접힘) + 최종 보고 ──
let RUN=null;
const TK={read:['Read'],edit:['Edit','MultiEdit','Write','NotebookEdit'],run:['Bash','PowerShell'],find:['Grep','Glob'],agent:['Agent','Task'],web:['WebFetch','WebSearch']};
const TKI={read:'📖',edit:'✏️',run:'▶',find:'🔎',agent:'🤖',web:'🌐',other:'🔧'};
function tkind(n){for(const k in TK)if(TK[k].includes(n))return k;return 'other';}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function fmtSec(s){s=Math.max(0,Math.round(s));return s<60?s+'s':Math.floor(s/60)+'m '+(s%60)+'s';}
function firstLine(t){return (String(t||'').split('\\n').find(x=>x.trim())||'').replace(/^[#>*\\-\\s]+/,'').replace(/\\*\\*/g,'').trim();}
// 2026-12-03 사용자 지시 'VMA Console 은 내용이 추가되면 마지막이 보이도록', 22:5x 'VMU Console 에도 같은 스크롤': 사용자가 위로 올려 보지 않은 동안(chatWasStick) 따라감(VMA, VMU 공통)
//   붙는 경로마다 거리를 다시 재지 않음(1초 갱신, 늦게 그려지는 글이 80px 를 넘으면 따라가기가 끊겼음). 체인 실행 중에는 내용이 붙는 실행 중 단계 카드(chatPin)를, 그 밖에는 맨 아래를 따라감
// 2026-12-04 사용자 지시 '리로드 후 vma 선택하면 scroll 이 한참 되네요. 바로 맨 마지막으로': 다시 로드 복원(vma:replay) 중에는 Console 을 가리고 따라가기 스크롤을 멈춤. 끝나면 맨 아래로 한 번 옮기고 보임. 끝 알림이 안 오면 20초 뒤 보임
let rplOn=false,rplT=0;
function rplSet(on){const c=$('chat');if(!c)return;clearTimeout(rplT);rplOn=on;c.classList.toggle('rpl',on);if(on){rplT=setTimeout(function(){rplSet(false);},20000);return;}
  chatPin=null;chatWasStick=true;c.scrollTop=c.scrollHeight;chatSelf=c.scrollTop;requestAnimationFrame(function(){if(chatWasStick){c.scrollTop=c.scrollHeight;chatSelf=c.scrollTop;}});}
function chatNear(){const c=$('chat');return c.scrollHeight-c.scrollTop-c.clientHeight<80;}
function chatStick(){return chatWasStick;}
function chatScroll(stick){if(!stick)return;if(chatPin&&chatReveal(chatPin.el,true))return;chatPin=null;const c=$('chat');c.scrollTop=c.scrollHeight;chatSelf=c.scrollTop;}
// 개선안 20261130173530_SELF_2(R311): 실행 중으로 바뀐 카드를 보이게 옮기고 그 위치를 기억(chatPin). 사용자가 스크롤하지 않은 동안은 stick 으로 보고, 맨 아래 대신 그 카드를 따라감
//   접힌 카드 안이면 접힌 카드를 보임. 탭이 가려져 높이가 0 이면 대상만 기억하고 다시 보일 때 옮김(stickWatch)
let chatPin=null;
function chatRel(e){return e.getBoundingClientRect().top-$('chat').getBoundingClientRect().top;}
function chatHeld(){const c=$('chat'),p=chatPin;if(!p||!p.el.isConnected)return false;return p.top==null||!c.clientHeight||Math.abs(c.scrollTop-p.top)<=2||Math.abs(chatRel(p.el)-p.rel)<=2;}
function chatReveal(e,follow){
  const c=$('chat');if(!e||!e.isConnected)return false;
  for(let d;e.parentElement&&(d=e.parentElement.closest('details:not([open])'));)e=d;
  if(!c.clientHeight){if(chatWasStick)chatPin={el:e,top:null,rel:0};return true;}
  const r=e.getBoundingClientRect();if(!r.height)return false;
  const top=c.getBoundingClientRect().top+c.clientTop,bot=top+c.clientHeight;
  if(r.height>c.clientHeight){if(!follow)c.scrollTop+=r.top-top;else if(r.bottom>bot)c.scrollTop+=r.bottom-bot;}
  else if(r.top<top)c.scrollTop+=r.top-top;else if(r.bottom>bot)c.scrollTop+=r.bottom-bot;
  chatPin={el:e,top:c.scrollTop,rel:chatRel(e)};chatSelf=c.scrollTop;return true;
}
// AI 실행이 끝나면 체인의 실행 중 단계 카드로, 체인이 없으면 맨 아래 따라가기로 되돌림
function chatUnpin(){if(chatPin)chatPin=FLOW&&!FLOW.done&&FLOW.active?{el:FLOW.active.el,top:chatPin.top,rel:chatPin.rel}:null;}
// 1.9.43(2026-11-06 사용자): 패널을 가로로 줄이면 내용이 세로로 길어져 맨 아래 항목(새 세션 줄 등)이 가려짐 — 바닥에 붙어 있던 상태면 크기가 바뀐 뒤 다시 맨 아래로(채팅·로그 상자 공통)
let chatWasStick=true,chatSelf=-1; /* chatSelf = 스크립트가 옮긴 위치(위로 옮겨도 사용자 스크롤로 보지 않음) */
function stickWatch(){const c=$('chat');if(!c||c._stickWatch)return;c._stickWatch=1;let lastTop=c.scrollTop;c.addEventListener('scroll',()=>{if(chatPin&&!chatHeld())chatPin=null;
    const up=c.scrollTop<lastTop-1&&Math.abs(c.scrollTop-chatSelf)>1&&c.scrollHeight-c.scrollTop-c.clientHeight>2;lastTop=c.scrollTop; /* 사용자가 위로 올린 스크롤 = 따라가기 멈춤(부드러운 스크롤 첫 칸이 80px 안이어도) */
    chatWasStick=!up&&(chatHeld()||chatNear());});
  {let q=0;const pinOnly=ms=>ms.every(x=>{const e=x.target.nodeType===1?x.target:x.target.parentElement;return !!(e&&e.closest&&e.closest('#ccPin'));}); /* 상단 고정 프롬프트 줄 갱신은 제외 */
    new MutationObserver(ms=>{if(q||rplOn||!chatWasStick||pinOnly(ms))return;q=requestAnimationFrame(()=>{q=0;if(chatWasStick)chatScroll(true);});}).observe(c,{childList:true,subtree:true,characterData:true});}
  const ro=new ResizeObserver(es=>{for(const e of es){const el=e.target;if(el===c){if(chatWasStick&&!rplOn)requestAnimationFrame(()=>chatScroll(true));}else if(el._ws!==false)requestAnimationFrame(()=>{el.scrollTop=el.scrollHeight;});}});
  ro.observe(c);for(const id of ['log','belog','felog']){const b=$(id);if(!b)continue;b._ws=true;b.addEventListener('scroll',()=>{b._ws=b.scrollHeight-b.scrollTop-b.clientHeight<40;});ro.observe(b);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',stickWatch);else stickWatch();
// 2026-12-03 사용자 지시 '보이는 Console 의 마지막 프롬프트는 항상 고정': Console 위 끝보다 위로 올라간 프롬프트 상자 중 마지막 것을 #ccPin 에 보임
//   대화 지우기(#chat 내용 교체) 뒤에도 다음 갱신 때 다시 붙임. 누르면 펼침, 두 번 누르면 그 프롬프트 위치로 이동
// 2026-12-04 사용자 지시 '상단 고정 프롬프트를 HISTORY 옆에 1ROW 3D 눌림 박스로 이동': VMA 창은 탭 줄(History 옆) 의 #ccPin.tpin 을 씀(Console 위로 옮기지 않음). 넘치는 글은 말줄임, 누르면 아래로 펼침
function ccPinBind(p){if(p._b)return;p._b=1;const b=p.firstChild;
  b.addEventListener('click',()=>{if(b.classList.contains('open')||b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)b.classList.toggle('open');});b.addEventListener('dblclick',e=>{e.preventDefault();ccPinJump(p);});}
function ccPinEl(){const c=$('chat');let p=$('ccPin');if(p&&p.classList.contains('tpin')){ccPinBind(p);return p;}if(p&&p.parentElement===c)return p;
  if(!p){p=el('div','ccpin');p.id='ccPin';p.hidden=true;const b=el('div','ccpb');p.appendChild(b);ccPinBind(p);}
  c.insertBefore(p,c.firstChild);return p;}
// 2026-12-03 사용자 지시 '상단 고정 프롬프트 더블클릭 = 프롬프트 입력 때부터의 Console 내역으로 이동': 그 프롬프트 상자 머리가 고정 줄 바로 아래 오게 옮기고, 자동 따라가기는 멈춤(맨 아래로 끌려가지 않게)
function ccPinJump(p){const t=p&&p._t;const c=$('chat');if(!t||!t.isConnected||!c)return false;const b=p.firstChild;b.classList.remove('open');
  const ph=p.classList.contains('tpin')?0:(b.getBoundingClientRect().height||0);chatPin=null;chatWasStick=false;
  c.scrollTop+=t.getBoundingClientRect().top-(c.getBoundingClientRect().top+c.clientTop)-ph-6;return true;}
function ccPinUpd(){const c=$('chat');if(!c||!CCV)return;const p=ccPinEl();if(!c.clientHeight){if(p.classList.contains('tpin'))p.hidden=true;return;} /* 탭 줄 고정 프롬프트 = Console 탭일 때만 */
  const top=c.getBoundingClientRect().top+c.clientTop+2;let t=null;
  for(const u of c.querySelectorAll('.run.cc>.ccu')){const r=u.getBoundingClientRect();if(r.height&&r.top<top)t=u;}
  if(!t){p.hidden=true;p._t=null;return;}
  if(p._t!==t){p._t=t;const b=p.firstChild;b.textContent=t.textContent;b.title=t.title||t.getAttribute('data-vmtip')||'';b.classList.remove('open');}
  p.hidden=false;}
let ccPinRaf=0;function ccPinSch(){if(ccPinRaf)return;ccPinRaf=requestAnimationFrame(()=>{ccPinRaf=0;ccPinUpd();});}
function ccPinWatch(){const c=$('chat');if(!c||c._ccPin)return;c._ccPin=1;c.addEventListener('scroll',ccPinSch,{passive:true});try{new ResizeObserver(ccPinSch).observe(c);}catch(e){/* ResizeObserver 없음 = 스크롤 때만 갱신 */}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ccPinWatch);else ccPinWatch();
// 2026-12-03 사용자 지시 'VMU, VMA 의 console 창에서 Ctrl+스크롤 시 확대/축소': 휠 위 = 10% 확대, 아래 = 10% 축소(60~200%). 배율은 창 상태에 저장해 다시 열어도 유지
//   2026-12-14 개선안 20261210045803_SELF(R408): 휠 처리 = webview-kit.js kitZoom. 로그 칸 4개와 파일 탭(openTabUI)에도 붙임. 종전 chatZoom 값은 kitZoom.chat 으로 옮김
//   R378 포인터 밑 글 자리 유지: 바닥에 붙어 있지 않으면 확대 전 포인터 자리 비율로 scrollTop 을 맞춤
function zoomBottom(b){return b.scrollHeight-b.scrollTop-b.clientHeight<40;}
function zoomWatch(){
  try{const s=vscode.getState()||{};if(s.chatZoom){const m=Object.assign({chat:s.chatZoom},s.kitZoom||{});const n=Object.assign({},s,{kitZoom:m});delete n.chatZoom;vscode.setState(n);}}catch(_){/* 상태 읽기 실패 = 100% 에서 시작 */}
  const c=$('chat');let zp=null;if(c)c.addEventListener('wheel',e=>{if(e.ctrlKey&&e.deltaY){const y=e.clientY-c.getBoundingClientRect().top;zp={y:y,r:(c.scrollTop+y)/(c.scrollHeight||1)};}},{capture:true,passive:true});
  kitZoom(vscode,'#chat','chat',{before:chatStick,after:stick=>{if(stick||!zp)chatScroll(stick);else c.scrollTop=zp.r*c.scrollHeight-zp.y;ccPinSch();}});
  for(const id of ['log','rplog','felog','belog'])kitZoom(vscode,'#'+id,id,{before:()=>zoomBottom($(id)),after:stick=>{if(stick)$(id).scrollTop=$(id).scrollHeight;}});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',zoomWatch);else zoomWatch();
// 1.9.30: LITE 질의(산출물 없는 질문·확인) = Step 상황판 숨김 → 질문 + 결과만.
//   시작 시 프롬프트로 예측(attach-context 훅과 같은 기준, 화면 컨텍스트 접두 제외) → 응답 첫 줄 [LITE] 면 LITE 확정,
//   [T# …] 표기·할 일 목록(TodoWrite) 이 오면 작업(FULL) 으로 확정해 상황판을 다시 보임.
const LITE_ACT=/만들|생성|작성|수정|변경|추가|삭제|적용|구현|변환|배포|이관|저장해|고쳐|바꿔|재작업|보완|리팩|정정|등록|반영|패치|컴파일|빌드|실행해|돌려|테스트\\s*케이스|분석서|설계서|패키지|\\b(create|implement|add|update|write|refactor|deploy|apply|migrate|fix|modify|change|generate|build|convert|register|patch|rework)\\b/i;
const LITE_Q=/\\?|뭐|무엇|어디|몇|왜|어떻게|알려|설명|확인만|보여|있나|인가|인지|맞나|차이|의미|뜻|\\b(what|where|which|why|how|explain|show)\\b/i;
/* 2026-12-10 사용자 지적 '입력하지 않은 프롬프트가 너무 많이 보임': 첨부 파일(@경로 줄)이 앞에 붙거나 화면 ID 없는 머리말이면 VM 머리말(대상, 룰, 링크 안내)을 걷어내지 못해 통째로 보였음. 첫 '— 참고 후: ' 앞을 걷어내고 @경로 줄은 남김(칩) */
function bareQ(t){t=String(t||'');const K=' — 참고 후: ';const m=/^((?:@\\S+[ \\t]*)+\\n)/.exec(t);const at=m?m[1]:'';const b=t.slice(at.length);const i=b.indexOf(K);return i>=0?at+b.slice(i+K.length):t;}
// 2026-12-04 R328(개선안 20261201113000_SELF_2): LITE 예측은 사람이 쓴 요청 문장만 봄. 코드 블록, 표, SQL, 로그, JSON, VM 자동 덧붙임 줄을 빼고 남은 줄에 길이, LITE_Q, LITE_ACT 를 검사함
const PASTE_FENCE=/\\x60{3}[\\s\\S]*?(?:\\x60{3}|$)/g;
const PASTE_AUTO=/^\\s*(?:\\[(?:실행 룰|작업 모드|보완 절차|지금 다른 작업|반영 뒤|검증|개선안|새 프롬프트)[^\\]\\n]*\\]|답변, 진행 보고, 알림 문장은)/;
const PASTE_SQL=/^\\s*(?:(?:SELECT|UPDATE|INSERT|DELETE|MERGE|FROM|WHERE|AND|OR|SET|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP BY|ORDER BY|HAVING|UNION|CREATE|ALTER|DROP|TRUNCATE|BEGIN|END|EXEC|EXECUTE|DECLARE|CURSOR|WITH|VALUES|COMMIT|ROLLBACK|CASE|WHEN|THEN|ELSE|LOOP|RETURN|GRANT)\\b|(?:select|update|insert\\s+into|delete\\s+from|merge\\s+into)\\s+[\\w"(*]|.*;\\s*$|\\/\\s*$|--\\s)/;
const PASTE_LOG=/^\\s*(?:\\d{4}[-.\\/]\\d{1,2}[-.\\/]\\d{1,2}[ T]\\d{1,2}:\\d{2}|\\[?\\d{1,2}:\\d{2}:\\d{2}|\\[(?:INFO|WARN|WARNING|ERROR|ERR|DEBUG|TRACE|FATAL|OK|FAIL|PASS)\\]|(?:INFO|WARN|WARNING|ERROR|DEBUG|TRACE|FATAL|PASS|FAIL|OK)\\s|at\\s+[\\w$.<>]+\\s*\\(|(?:ORA|PLS|DPY|SP2)-\\d{3,5}|[A-Za-z]:[\\\\\\/]|\\w+(?:Error|Exception)\\b)/;
const PASTE_TABLE=/^\\s*(?:\\||\\+[-=+]{2,}|[-=_]{4,}\\s*$|[{}\\[\\]],?\\s*$|[{\\[]\\s*["{\\[]|"[^"\\n]{1,80}"\\s*:|>)|\\t.*\\t|\\|.*\\|/;
function liteHuman(t){return String(t||'').replace(PASTE_FENCE,'\\n').split(/\\r?\\n/).filter(x=>{const l=x.trim();return l&&!PASTE_AUTO.test(l)&&!PASTE_SQL.test(l)&&!PASTE_LOG.test(l)&&!PASTE_TABLE.test(l);}).join('\\n').trim();}
function predictLite(t){const q=bareQ(t).trim();if(/^!lite\\b/i.test(q))return true;if(/^!full\\b/i.test(q))return false;const p=liteHuman(q.replace(/^!(full|lite)\\b\\s*/i,''));return p.length<300&&LITE_Q.test(p)&&!LITE_ACT.test(p);}
function setLite(r,on,fixed){if(!r||r.liteFixed)return;r.lite=!!on;if(fixed)r.liteFixed=true;r.el.classList.toggle('lite',r.lite);}
function liteMark(txt){const f=String(txt||'').trimStart();return /^\\[LITE\\]/i.test(f)?true:(/^\\[T\\d/i.test(f)?false:null);}
function newRun(promptText,ms){
  if(RUN&&!RUN.done)endRun(null,null,ms);
  const r={steps:[],cur:-1,todos:null,t0:ms||Date.now(),tools:0,edits:0,done:false,ok:null,lastText:'',totalHint:0,timer:null,lite:false,liteFixed:false};
  const mk=(String(promptText).match(/\\[\\s*\\d+\\s+[^\\]]{1,20}\\]/g)||[]);if(mk.length>=2)r.totalHint=new Set(mk).size;
  r.el=el('div','run');
  // 1.9.30: 질문 줄 = '💬 [화면 ID] : 질문 첫 줄'(컨텍스트 경로 접두 숨김 · 한 줄) · 여러 줄/긴 질문만 펼쳐서 전문 · 원문 전체(접두 포함)는 마우스 올리면
  {const q=bareQ(promptText).replace(/^\\s+|\\s+$/g,'');const sm=/^\\[화면 ([^\\]]+)\\]/.exec(String(promptText));const tag=(sm&&q!==String(promptText))?'[화면 '+sm[1]+'] : ':'';
   const lines=q.split('\\n').filter(x=>x.trim());const f1=(lines[0]||q).trim();const more=lines.length>1||f1.length>140;
   if(CCV){r.el.appendChild(ccUserBox(q,String(promptText)));}else{ /* Claude Code 방식 = 입력한 글 그대로(화면 ID 는 창 제목에 있음) */
   const u=el(more?'details':'div','m user runq');const us=el(more?'summary':'div','rq1','💬 '+tag+f1);us.title=String(promptText);u.appendChild(us);if(more)u.appendChild(el('div','mb',q));r.el.appendChild(u);}}
  const b=el('div','board running');
  b.innerHTML='<div class="bhead"><div class="bstep"><span class="bcur">0</span><span class="bsl">/</span><span class="btot">?</span><span class="bsll"></span></div><div class="bmid"><div class="btitle"></div><div class="bbar"><i></i></div><div class="bnow"></div></div><div class="bkpis"><div class="bk"><b class="bk-tools">0</b><span></span></div><div class="bk"><b class="bk-edits">0</b><span></span></div><div class="bk"><b class="bk-time">0s</b><span></span></div><div class="bk"><b class="bk-st running"></b></div></div></div><div class="blite">⏳ '+UI_BD.running+'</div><div class="bsteps"></div><div class="bfoot"></div>';
  b.querySelector('.bsll').textContent=UI_BD.step;
  const kl=b.querySelectorAll('.bk span');kl[0].textContent=UI_BD.tools;kl[1].textContent=UI_BD.edits;kl[2].textContent=UI_BD.elapsed;
  r.board=b;r.el.appendChild(b);setLite(r,predictLite(promptText),false);if(CCV)ccNew(r); /* 2026-12-03 Claude Code 방식: 단계 카드(board)는 숨기고 타임라인 */
  runContainer().appendChild(r.el);
  RUN=r;dpSeat();setStatus(UI_BD.running,'running');updateHead();
  r.timer=setInterval(()=>{if(RUN!==r||r.done){clearInterval(r.timer);return;}const sec=fmtSec((Date.now()-r.t0)/1000);r.board.querySelector('.bk-time').textContent=sec;r.board.querySelector('.blite').textContent='⏳ '+(r.pending?UI_BD.pending:UI_BD.running)+' · '+sec;if(r.cc)ccSpin(r);},1000);
  if(!FLOW||FLOW.done)chatPin=null;chatScroll(true);return r;
}
function setStatus(txt,cls){if(!RUN)return;const s=RUN.board.querySelector('.bk-st');s.textContent=txt;s.className='bk-st '+cls;RUN.board.className='board '+cls;}
function setStepStatus(st,s){st.status=s;st.el.className='step '+(s==='run'?'running':s);}
// 단계 이름은 칸 폭(55%)에서 잘리므로 마우스를 올리면 전체 이름을 보여 줌(사용자 지시 R8, 개선안 20261130071224_SELF)
function setStepTitle(st,t){st.sum.querySelector('.sttl').textContent=t;st.sum.title=t;}
function newStep(title,idx,isTodo){
  const r=RUN;if(!r)return null;
  const d=el('details','step');const s=el('summary');
  s.innerHTML='<span class="sno"></span><span class="sttl"></span><span class="schips"></span><span class="slast"></span>';
  d.appendChild(s);const body=el('div','sbody');d.appendChild(body);
  const st={el:d,sum:s,body:body,title:title||'',tools:[],kinds:{},status:'run',idx:idx!=null?idx:r.steps.length,todo:null};
  s.querySelector('.sno').textContent=st.idx+1;setStepTitle(st,st.title||UI_BD.prep);
  if(!isTodo){r.steps.forEach(x=>{if(x.status==='run'){setStepStatus(x,'done');x.sum.querySelector('.slast').textContent='';}});}
  r.steps.push(st);if(!isTodo)r.cur=r.steps.length-1;
  setStepStatus(st,isTodo?'wait':'run');
  r.board.querySelector('.bsteps').appendChild(d);
  return st;
}
function curStep(){const r=RUN;if(!r)return null;if(r.cur>=0&&r.steps[r.cur])return r.steps[r.cur];const st=newStep('',null,false);updateHead();return st;}
// 2026-11-19 사용자: 답변·작업 결과 = Claude Code 처럼 정리된 형태로(제목·굵게·목록·표·코드). Markdown 을 화면 요소로 그린다.
//   글 안의 HTML 은 모두 글자로 바꿔 그림(스크립트 실행 없음). 링크는 클릭하면 파일(줄 번호 #L)·URL 을 연다(mdlink)
//   2026-11-26 개선안 20261126164322_SELF: 변환 함수(mdEsc, mdInline, mdHtml), Ctrl+A 범위 함수 = webview-kit.js 공용 모듈
${require('./webview-kit').script(['md','sel','cl','dp','zoom','sugg'])}
const CL_TGT=${clTargetMinWb(p)}; /* 2026-11-27 개선안 20261127114237_VISION: CheckList 1판 목표(분) = harness.json orch.checklistTargetMin */
function mdEl(cls,txt){const d=el('div',cls+' md');d.innerHTML=mdHtml(txt);return d;}
document.addEventListener('click',e=>{const a=e.target&&e.target.closest?e.target.closest('a.mdl'):null;if(!a)return;e.preventDefault();vscode.postMessage({type:'mdlink',href:a.getAttribute('data-href')||''});});
/* 개선안 20261217194924_INC: 정정 걸린 영문 진행 문장 = 한국어 안내 한 줄로 접고 원문은 펼쳐 봄 */
function enFoldEl(txt,inj){const d=document.createElement('details');d.className='m enfold';const s=document.createElement('summary');s.textContent=inj?'영문 진행 문장 1건(한국어 정정 지시 넣음), 펼쳐 원문 보기':'영문 진행 문장 1건, 펼쳐 원문 보기';d.appendChild(s);d.appendChild(mdEl('m assistant',txt));return d;}
function addText(txt,fold){
  const r=RUN;if(!r)return;const f=firstLine(txt);r.lastText=txt;
  const lm=liteMark(txt);if(lm!==null)setLite(r,lm,true);
  if(r.cc){if(fold){ccItem(r,'tx').appendChild(enFoldEl(txt,fold.inj));return;}ccText(r,txt);return;}
  let st=r.cur>=0?r.steps[r.cur]:null;
  const marker=/^\\[?\\s*\\d+\\s*[\\].:)]\\s*\\S/.test(f)||/^(step|단계)\\s*\\d+/i.test(f);
  if(!r.todos&&(!st||st.tools.length>0||marker)){st=newStep(f.slice(0,90),null,false);}
  else if(!st){st=curStep();}
  else if(!st.title&&!st.todo){st.title=f.slice(0,90);setStepTitle(st,st.title);}
  st.body.appendChild(mdEl('stext',txt));
  st.sum.querySelector('.slast').textContent='💬 '+f.slice(0,80);
  r.board.querySelector('.bnow').textContent='💬 '+f.slice(0,120);
  updateHead();
}
function addTool(m){
  const r=RUN;if(!r)return;if(r.cc){ccTool(r,m);return;}const st=curStep();
  const k=tkind(m.name||'');r.tools++;if(k==='edit')r.edits++;st.kinds[k]=(st.kinds[k]||0)+1;
  const brief=m.brief||m.text||'';
  const d=el('details','m tool k-'+k);d.appendChild(el('summary',null,(TKI[k]||'🔧')+' '+brief));d.appendChild(el('div','mb',m.text));
  st.body.appendChild(d);st.tools.push(d);
  st.sum.querySelector('.slast').textContent='↻ '+brief;
  r.board.querySelector('.bnow').textContent='↻ '+brief;
  renderChips(st);updateHead();
}
function addResult(txt,m){
  const r=RUN;if(!r)return;if(r.cc){ccResult(r,Object.assign({},m||{},{text:txt}));return;}const st=r.cur>=0?r.steps[r.cur]:null;const last=st&&st.tools[st.tools.length-1];
  if(!last){const d=el('details','m result');d.appendChild(el('summary',null,'↳ '+firstLine(txt).slice(0,160)));d.appendChild(el('div','mb',txt));(st?st.body:lateHost()).appendChild(d);return;}
  let mr=last.querySelector('.mr');if(!mr){mr=el('div','mr');last.appendChild(mr);}
  mr.textContent=txt;
  if(/\\b(error|exception|traceback|failed|ORA-\\d+|PLS-\\d+)\\b|✖|✗|is not recognized/i.test(txt.slice(0,400)))last.classList.add('bad');
}
function renderChips(st){const c=st.sum.querySelector('.schips');c.innerHTML='';for(const k in st.kinds){const sp=el('span','sc k-'+k,(TKI[k]||'🔧')+' '+st.kinds[k]);sp.title=UI_BD.k[k]||k;c.appendChild(sp);}}
function updateHead(){
  const r=RUN;if(!r)return;const b=r.board;
  let tot,cur;
  if(r.todos){const ts=r.steps.filter(x=>x.todo);tot=ts.length;const done=ts.filter(x=>x.status==='done').length;cur=Math.min(tot,done+(ts.some(x=>x.status==='run')?1:0));}
  else{cur=r.steps.length;tot=Math.max(r.totalHint,cur);}
  b.querySelector('.bcur').textContent=cur;b.querySelector('.btot').textContent=tot||'?';
  const prog=r.done?(r.ok?tot:cur):Math.max(0,cur-0.5);
  b.querySelector('.bbar i').style.width=(tot?Math.round(100*prog/tot):0)+'%';
  b.querySelector('.bk-tools').textContent=r.tools;b.querySelector('.bk-edits').textContent=r.edits;
  const cs=r.steps[r.cur];const bt=b.querySelector('.btitle');bt.textContent=cs?((cs.idx+1)+'. '+(cs.title||UI_BD.prep)):'';bt.title=bt.textContent;
}
function applyTodos(items){
  const r=RUN;if(!r)return null;let go=null;setLite(r,false,true);if(r.cc){ccTodos(r,items);return null;}
  if(!r.todos){
    // 첫 할 일 목록 도착: 그 전까지의 동적 step 은 '0 준비' 하나로 합침
    if(r.steps.length){const keep=r.steps[0];for(let i=1;i<r.steps.length;i++){const x=r.steps[i];while(x.body.firstChild)keep.body.appendChild(x.body.firstChild);keep.tools=keep.tools.concat(x.tools);for(const k in x.kinds)keep.kinds[k]=(keep.kinds[k]||0)+x.kinds[k];x.el.remove();}
      r.steps=[keep];keep.idx=-1;keep.sum.querySelector('.sno').textContent='0';setStepTitle(keep,UI_BD.prep);keep.sum.querySelector('.slast').textContent='';renderChips(keep);setStepStatus(keep,'done');}
    r.todos=[];
  }
  items.forEach((td,i)=>{
    let st=r.steps.find(x=>x.todo&&x.todo.content===td.content);
    if(!st){st=newStep(td.content,i,true);st.todo={content:td.content};}
    st.idx=i;st.sum.querySelector('.sno').textContent=i+1;
    const ns=td.status==='completed'?'done':td.status==='in_progress'?'run':'wait';
    if(st.status!==ns){setStepStatus(st,ns);if(ns==='run')go=st.el;if(ns==='done')st.sum.querySelector('.slast').textContent='';}
  });
  r.todos=items;
  let ci=r.steps.findIndex(x=>x.todo&&x.status==='run');if(ci<0)ci=r.steps.findIndex(x=>x.todo&&x.status==='wait');if(ci<0)ci=r.steps.length-1;r.cur=ci;
  updateHead();return go;
}
function endRun(text,ok,ms){
  const r=RUN;if(!r||r.done)return;r.done=true;r.ok=ok;if(r.timer)clearInterval(r.timer);if(r.cc){ccEnd(r,text,ok);return;}
  r.board.querySelector('.bk-time').textContent=fmtSec(((ms||Date.now())-r.t0)/1000);
  r.steps.forEach(x=>{if(x.status==='run')setStepStatus(x,ok?'done':(ok===false?'bad':'wait'));x.sum.querySelector('.slast').textContent='';});
  setStatus(ok?UI_BD.done:(ok===false?UI_BD.error:UI_BD.stopped),ok?'done':'bad');
  r.board.querySelector('.bnow').textContent='';
  showFinal(r);
  if(text)addMeta(text);
  updateHead();
}
function showFinal(r){if(!r.lastText||r.finalShown)return;r.finalShown=true;const fd=el('details','bfinal');fd.open=true;fd.appendChild(el('summary',null,'📄 '+UI_BD.final));fd.appendChild(mdEl('ft',r.lastText));r.board.insertBefore(fd,r.board.querySelector('.bfoot'));}
// 1.9.30: 보고 완료 · 후속 작업 진행 중 — 최종 보고는 바로 펼치되 상태·경과 시계는 '진행 중' 으로 유지(끝나면 run done 이 마감)
/* 2026-12-03 사용자 지시: Console 진행 현황, 결과 = Claude Code 표시 방식(VMA 먼저, 이어서 Workbench).
   프롬프트 상자 → 세로 타임라인(점 + 줄): 답변 글, 도구(이름 굵게 + 설명이나 파일, IN/OUT 상자, Write 줄 수와 앞부분, Edit 지운 줄/넣은 줄), Thought for Ns, 할 일 목록 → 아래 진행 줄(✻ 동사… (경과)).
   점 색: 실행 중 = 깜빡임, 끝 = 초록, 오류(is_error) = 빨강. 설정 vibeManager.consoleStyle 'board' = 종전 단계 카드 */
const CC_VERB=['Thinking','Working','Spinning','Pondering','Crafting','Brewing','Computing','Musing'];
/* 2026-12-03 2차(사용자 지시 '클로드코드 CONSOLE 창에 보이는 모든 양식'): Claude Code 확장 webview(index.css 클래스 1078개) 목록 기준으로 넣은 양식
   긴 출력 자르기(60px, 오류 10em) + Show more/Show less · IN 복사 단추 · Read 'Read N lines' · Grep/Glob 'Found N files/lines' · Edit 줄 번호 diff + Added/removed 줄 수
   Bash 중단, 백그라운드, 시간 초과, 결과 해석 · 하위 에이전트(Agent) 안 도구 줄 + 'N tool uses' · WebFetch 'Received' · 연속 읽기/검색 묶음 접기(3개 이상)
   대화 압축(Compacted) · 생각 토큰(진행 줄 ↓ tokens) · 백그라운드 작업 줄 · hook 줄 · 권한 거부 줄 · 오류 띠 · 'Interrupted by user' · 첨부 파일 칩 · 슬래시 명령
   답변 글: 코드 블록 언어 이름 + 복사 단추, 기울임(*x*, _x_), 취소선(~~x~~), 제목, 표, 인라인 코드 */
const CC_SRCH=/^(Read|Grep|Glob|LS)$/;const CC_BT3=String.fromCharCode(96).repeat(3);
function ccItem(r,cls){if(!/\\bsrch\\b/.test(cls||''))ccGroup(r);const d=el('div','cci '+(cls||''));r.cct.appendChild(d);r.lastMs=Date.now();return d;}
function ccGroup(r){const kids=[...r.cct.children];let i=kids.length;while(i>0&&kids[i-1].classList.contains('srch')&&!kids[i-1].classList.contains('run'))i--;const run=kids.slice(i);if(run.length<3)return;
  let nr=0,ns=0;run.forEach(x=>{if(x.dataset.n==='Read')nr++;else ns++;});const parts=[];if(ns)parts.push('searched for '+ns+' pattern'+(ns>1?'s':''));if(nr)parts.push('read '+nr+' file'+(nr>1?'s':''));let t=parts.join(', ');t=t.charAt(0).toUpperCase()+t.slice(1);
  const g=el('div','cci grp '+(run.some(x=>x.classList.contains('bad'))?'bad':'ok'));const dt=el('details');dt.appendChild(el('summary',null,t));const box=el('div','ccgb');run.forEach(x=>box.appendChild(x));dt.appendChild(box);g.appendChild(dt);r.cct.appendChild(g);}
function ccFile(rel,full){const a=el('a','mdl ccf',rel||full||'');a.href='#';a.setAttribute('data-href',full||rel||'');a.title=full||rel||'';return a;}
function ccCopyBtn(get){const b=el('button','cccp','⧉');b.type='button';b.title='Copy';b.onclick=e=>{e.stopPropagation();const t=get();const okf=()=>{b.textContent='✓';setTimeout(()=>{b.textContent='⧉';},1200);};try{navigator.clipboard.writeText(t).then(okf,()=>{vscode.postMessage({type:'copyText',text:t});okf();});}catch(_){vscode.postMessage({type:'copyText',text:t});okf();}};return b;}
function ccClip(v,err){const t=v.textContent||'';const n=t.split('\\n').length;if(n<=(err?8:3)&&t.length<=(err?800:240))return;v.classList.add('clip');if(err)v.classList.add('eclip');
  const b=el('button','ccx','Show more');b.type='button';b.onclick=e=>{e.stopPropagation();const c=v.classList.toggle('clip');b.textContent=c?'Show more':'Show less';};v.parentNode.appendChild(b);}
function ccRow(box,k,v,cls){const w=el('div','ccr'+(cls?' '+cls:''));w.appendChild(el('span','ccl',k));const c=el('div','ccvw');const x=el('div','ccv',String(v));c.appendChild(x);w.appendChild(c);if(k==='IN')w.appendChild(ccCopyBtn(()=>String(v)));box.appendChild(w);ccClip(x,/\\bbad\\b/.test(cls||''));return w;}
function ccNew(r){r.cc=true;r.el.classList.add('cc');r.cct=el('div','cct');r.el.appendChild(r.cct);r.sp=el('div','ccsp');r.verb=CC_VERB[Math.floor(Math.random()*CC_VERB.length)];r.el.appendChild(r.sp);r.lastMs=Date.now();r.byId={};r.bgT={};r.ttok=0;r.status='';ccSpin(r);}
function ccTok(n){return n>=1000?(Math.round(n/100)/10)+'k':String(n);}
function ccSpin(r){if(!r||!r.sp)return;const sec=fmtSec((Date.now()-r.t0)/1000);r.sp.textContent='';r.sp.appendChild(DPSVG?DPSVG:el('span','ccst','✻')); /* 2026-12-04 VMU 도 같은 그림 */
  const verb=r.status==='compacting'?'Compacting conversation…':(r.pending?(UI_KO?'보고 완료, 후속 작업 진행 중':'Reported, follow-up running'):r.verb+'…');
  r.sp.appendChild(document.createTextNode(' '+verb+' ('+sec+(r.ttok?' · ↓ '+ccTok(r.ttok)+' tokens':'')+(r.tools?(UI_KO?' · 도구 ':' · tools ')+r.tools:'')+')'));}
function ccUserBox(text,full){const d=el('div','ccu');let t=String(text);const L=t.split('\\n');
  if(/^(@\\S+\\s*)+$/.test(L[0]||'')&&L.length>1){const ch=el('div','ccch');(L[0].match(/@\\S+/g)||[]).forEach(a=>{const f=a.slice(1);const c=ccFile(f.split('/').pop(),f);c.classList.add('ccchip');ch.appendChild(c);});d.appendChild(ch);t=L.slice(1).join('\\n');}
  const sm=/^\\/([\\w:-]+)(\\s[\\s\\S]*)?$/.exec(t);if(sm){d.classList.add('slash');const u=el('span','ccut');u.appendChild(el('b','ccslash','/'+sm[1]));if(sm[2])u.appendChild(document.createTextNode(sm[2]));d.appendChild(u);}else d.appendChild(el('span','ccut',t)); /* 2026-12-17 R567 '/명령' 글도 .ccut 안에 넣어 3줄 접기 */
  d.title=full||text;const tg=()=>{const o=d.classList.toggle('open');const b=d.querySelector('.ccux');if(b)b.textContent=o?'Show less':'Show more';};d.onclick=e=>{if(e.target.closest&&e.target.closest('a'))return;if(!d.querySelector('.ccux'))return;if(!getSelection().toString())tg();};
  const ck=()=>{const u=d.querySelector('.ccut');if(!u||d.querySelector('.ccux'))return;if(u.scrollHeight<=u.clientHeight+2)return;d.classList.add('clip3');const b=el('button','ccux','Show more');b.type='button';b.onclick=e=>{e.stopPropagation();tg();};d.appendChild(b);};requestAnimationFrame(()=>{ck();setTimeout(ck,300);});return d;}
function ccEmph(root){const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const ns=[];while(tw.nextNode()){const n=tw.currentNode;if(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('code,pre,a'))continue;if(/[*_~]/.test(n.nodeValue))ns.push(n);}
  ns.forEach(n=>{const RX=/(?<![\\w*])\\*(?![\\s*])([^*\\n]*?[^\\s*])\\*(?![\\w*])|(?<![\\w_])_(?![\\s_])([^_\\n]*?[^\\s_])_(?![\\w_])|~~([^~\\n]+)~~/g;const s=n.nodeValue;let m,last=0,hit=false;const f=document.createDocumentFragment();
    while((m=RX.exec(s))){hit=true;f.appendChild(document.createTextNode(s.slice(last,m.index)));const e=document.createElement(m[3]!=null?'s':'i');e.textContent=m[1]||m[2]||m[3];f.appendChild(e);last=RX.lastIndex;}
    if(!hit)return;f.appendChild(document.createTextNode(s.slice(last)));n.parentNode.replaceChild(f,n);});}
function ccMd(txt){const d=mdEl('ccmd',txt);const langs=[];let inF=false;String(txt).replace(/\\r/g,'').split('\\n').forEach(l=>{const t=l.trim();if(t.startsWith(CC_BT3)){if(!inF)langs.push(t.slice(3).trim());inF=!inF;}});
  [...d.querySelectorAll('pre.mdpre')].forEach((pre,i)=>{const w=el('div','cccode');pre.parentNode.insertBefore(w,pre);const h=el('div','cccodeh');h.appendChild(el('span','cclang',langs[i]||''));h.appendChild(ccCopyBtn(()=>pre.textContent));w.appendChild(h);w.appendChild(pre);});
  ccEmph(d);return d;}
function ccText(r,txt){const d=ccItem(r,'tx');d.appendChild(ccMd(txt));}
function ccPre(t,lines){const d=el('div','ccpre');d.textContent=t;if(lines>12)d.appendChild(el('div','ccmore','… +'+(lines-12)+' lines'));return d;}
/* 2026-12-03 사용자 지시 'EDIT 좌우 분할, 색 처리': 왼쪽 = 고치기 전(지운 줄), 오른쪽 = 고친 뒤(넣은 줄), 같은 줄은 양쪽. 좁은 창(520px 미만)은 한 줄씩 */
function ccSplit(rows,more){const d=el('div','ccdiff ccsplit');rows.forEach(rw=>{if(rw.gap){d.appendChild(el('div','cchs ccgap','⋯'));return;}[rw.l,rw.r].forEach((c,i)=>{const cell=el('div',(c?c.cls:'ccemp')+(i?' ccR':' ccL'));if(c){if(c.ln!=null)cell.appendChild(el('span','ccln',String(c.ln)));cell.appendChild(document.createTextNode(c.p+c.t));}d.appendChild(cell);});});
  if(more)d.appendChild(el('div','ccmore ccgap','… +'+more+' lines'));return d;}
function ccDiff(o,n){const L=(o==null||o==='')?[]:String(o).split('\\n').slice(0,40);const R=(n==null||n==='')?[]:String(n).split('\\n').slice(0,40);const rows=[];
  for(let i=0;i<Math.max(L.length,R.length);i++)rows.push({l:i<L.length?{cls:'ccdel',p:'- ',t:L[i]}:null,r:i<R.length?{cls:'ccadd',p:'+ ',t:R[i]}:null});return ccSplit(rows,0);}
function ccHunks(x){const rows=[];(x.hunks||[]).forEach((h,hi)=>{if(hi)rows.push({gap:true});let o=h.os||0,nn=h.ns||0;let D=[],A=[];
  const flush=()=>{for(let i=0;i<Math.max(D.length,A.length);i++)rows.push({l:D[i]||null,r:A[i]||null});D=[];A=[];};
  (h.lines||[]).forEach(l=>{const c=l.charAt(0);const t=l.slice(1);if(c==='-')D.push({cls:'ccdel',ln:o++,p:'- ',t});else if(c==='+')A.push({cls:'ccadd',ln:nn++,p:'+ ',t});else{flush();rows.push({l:{cls:'ccctx',ln:o++,p:'  ',t},r:{cls:'ccctx',ln:nn++,p:'  ',t}});}});flush();});
  const d=ccSplit(rows,x.more);d.classList.add('num');return d;}
/* 2026-12-03 사용자 지시 'BASH IN/OUT 색 처리': IN = 명령, 옵션, 문자열, 변수, 연결 기호, 주석 색 · OUT = 오류, 경고, 통과 줄 색 */
const CC_SH=/(^|\\s)(#[^\\n]*)|('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*")|(\\$\\{?[A-Za-z_][A-Za-z0-9_]*\\}?|\\$env:[A-Za-z_][A-Za-z0-9_]*|\\$\\()|(\\|\\||&&|[|;]|\\n|[0-9]?>>?|<)|(--?[A-Za-z][\\w-]*)|([^\\s|;&<>'"#$]+)/g;
function ccShHi(v){const s=v.textContent||'';if(!s||s.length>20000)return;const f=document.createDocumentFragment();let last=0,cmd=true,m;CC_SH.lastIndex=0;
  const put=(t,c)=>{if(!t)return;if(c){const e=el('span',c);e.textContent=t;f.appendChild(e);}else f.appendChild(document.createTextNode(t));};
  while((m=CC_SH.exec(s))){if(m[0]===''){CC_SH.lastIndex++;continue;}put(s.slice(last,m.index));
    if(m[2]!=null){put(m[1]);put(m[2],'shm');}else if(m[3])put(m[3],'shs');else if(m[4])put(m[4],'shv');else if(m[5]){put(m[5],'sho');cmd=true;}else if(m[6])put(m[6],'shf');else if(m[7]){put(m[7],cmd?'shc':'');cmd=false;}
    last=CC_SH.lastIndex;}
  put(s.slice(last));v.textContent='';v.appendChild(f);}
function ccOutHi(v){const s=v.textContent||'';if(!s||s.length>200000)return;const L=s.split('\\n');if(L.length>3000)return;const f=document.createDocumentFragment();
  L.forEach((ln,i)=>{if(i)f.appendChild(document.createTextNode('\\n'));const c=/(\\b(error|errors|fail|failed|failure|fatal|exception|traceback|denied|not found)\\b|ORA-\\d+|✖|❌)/i.test(ln)?'ocerr':/(\\bwarn(ing)?\\b|⚠)/i.test(ln)?'ocwarn':/(\\b(pass|passed|ok|success|succeeded|done)\\b|✓|✔|✅)/i.test(ln)?'ocok':'';
    if(c){const e=el('span',c);e.textContent=ln;f.appendChild(e);}else f.appendChild(document.createTextNode(ln));});v.textContent='';v.appendChild(f);}
function ccStats(x){const p=[];if(x.add)p.push('Added '+x.add+' line'+(x.add>1?'s':''));if(x.del)p.push((p.length?'removed ':'Removed ')+x.del+' line'+(x.del>1?'s':''));return p.join(', ');}
function ccSub(r,m){const pd=r.byId[m.parent];const c=m.cc||{name:m.name||''};let s=pd._subBox;if(!s){s=el('div','ccsub');pd.insertBefore(s,pd._io||null);pd._subBox=s;pd._subN=0;pd._subMore=el('div','ccsn');s.appendChild(pd._subMore);}
  pd._subN++;const row=el('div','ccsr run');row.appendChild(el('b',null,c.name||m.name||'Tool'));row.appendChild(document.createTextNode(' '+(c.desc||c.rel||firstLine(c.in||m.brief||'')).slice(0,160)));s.appendChild(row);row._sub=true;if(m.id)r.byId[m.id]=row;
  const rows=[...s.querySelectorAll('.ccsr')];rows.forEach((x,i)=>x.classList.toggle('old',i<rows.length-5));const hid=Math.max(0,rows.length-5);pd._subMore.textContent=hid?'+'+hid+' more tool use'+(hid>1?'s':''):'';ccSpin(r);}
function ccTool(r,m){
  if(m.parent){if(r.byId[m.parent])ccSub(r,m);return;}
  const c=m.cc||{name:m.name||''};const nm=c.name||m.name||'';r.tools++;if(tkind(nm)==='edit')r.edits++;
  const d=ccItem(r,'tl run'+(CC_SRCH.test(nm)?' srch':'')+(/^(Agent|Task)$/.test(nm)?' ag':''));d.dataset.n=nm;const h=el('div','cch');h.appendChild(el('b',null,nm||'Tool'));
  if(c.rel||c.file){h.appendChild(ccFile(c.rel,c.file));}
  if(c.desc)h.appendChild(el('span','ccs',c.desc));else if(!c.rel&&!c.file&&!c.in)h.appendChild(el('span','ccs',m.brief||firstLine(m.text)));
  d.appendChild(h);
  const meta=[];if(c.lines)meta.push(c.lines+' lines');if(c.range)meta.push(c.range);if(c.n)meta.push(c.n+' edits');if(c.all)meta.push('replace all');if(c.bg)meta.push('background');if(c.path)meta.push(c.path);
  if(meta.length)d.appendChild(el('div','ccm',meta.join(' · ')));
  if(c.preview!=null&&c.preview!=='')d.appendChild(ccPre(c.preview,c.lines||0));
  if(c.old!=null||c.new!=null)d.appendChild(ccDiff(c.old,c.new));
  if(c.in){const b=el('div','ccio');d.appendChild(b);d._io=b;const w=ccRow(b,'IN',c.in);if(/^(Bash|PowerShell|BashOutput)$/.test(nm)){w.classList.add('sh');ccShHi(w.querySelector('.ccv'));}}
  if(m.id)r.byId[m.id]=d;r.lastTool=d;ccSpin(r);
}
function ccNote(d,t,cls){if(t)d.insertBefore(el('div','ccm'+(cls?' '+cls:''),t),d._io||null);}
function ccResult(r,m){
  const txt=String(m.text||'');const bad=m.err===true;const x=m.x||{};const d=(m.id&&r.byId[m.id])||(!m.id&&!m.parent?r.lastTool:null);
  if(d&&d._sub){d.classList.remove('run');d.classList.add(bad?'bad':'ok');return;}
  if(m.parent)return;
  if(!d){const y=ccItem(r,'tl '+(bad?'bad':'ok'));const b=el('div','ccio');y.appendChild(b);ccRow(b,'OUT',txt,bad?'bad':'');return;}
  d.classList.remove('run');d.classList.add(bad?'bad':'ok');const nm=d.dataset.n||'';const pg=d.querySelector('.ccprog');if(pg)pg.remove();
  if(!bad&&/^(Edit|MultiEdit|Write|NotebookEdit)$/.test(nm)){
    if(x.hunks&&x.hunks.length){const od=d.querySelector('.ccdiff');const nd=ccHunks(x);if(od)od.replaceWith(nd);else d.appendChild(nd);}
    if(x.kind!=='create')ccNote(d,ccStats(x),'ccstat');return;}
  if(!bad&&nm==='Read'){ccNote(d,'Read '+(x.lines!=null?x.lines:(m.n||txt.split('\\n').length))+' lines'+(x.total&&x.total!==x.lines?' (of '+x.total+')':''));return;}
  if(!bad&&(nm==='Grep'||nm==='Glob')){const k=x.mode==='content'?(x.nlines!=null?x.nlines:m.n)+' line':x.mode==='count'?(x.nlines!=null?x.nlines:m.n)+' match':(x.files!=null?x.files:m.n)+' file';const nn=parseInt(k,10);ccNote(d,'Found '+k+(nn===1?'':(k.endsWith('match')?'es':'s'))+(x.trunc?' (truncated)':''));}
  if(/^(Agent|Task)$/.test(nm)&&x.uses!=null)ccNote(d,'Done ('+x.uses+' tool use'+(x.uses===1?'':'s')+(x.tok?' · '+ccTok(x.tok)+' tokens':'')+(x.ms?' · '+fmtSec(x.ms/1000):'')+')');
  if(nm==='WebFetch'&&x.http!=null)ccNote(d,'Received '+(x.bytes!=null?(x.bytes>=1024?(Math.round(x.bytes/102.4)/10)+'KB':x.bytes+'B'):'')+' ('+x.http+(x.httpText?' '+x.httpText:'')+')');
  if(nm==='WebSearch'&&x.hits!=null)ccNote(d,x.hits+' results');
  if(x.intr)ccNote(d,'Interrupted','ccwarn');if(x.bg)ccNote(d,'Running in background (ID: '+x.bg+')');if(x.tmo)ccNote(d,'Timed out after '+fmtSec(x.tmo/1000),'ccwarn');if(x.code)ccNote(d,x.code);
  if(x.saved){const s=el('div','ccm');s.appendChild(document.createTextNode('Output saved: '));s.appendChild(ccFile(x.saved.split(/[\\\\/]/).pop(),x.saved));d.insertBefore(s,d._io||null);}
  if(!txt)return;let b=d._io;if(!b){b=el('div','ccio');d.appendChild(b);d._io=b;}const ow=ccRow(b,'OUT',txt,'out'+(bad?' bad':''));if(!bad&&/^(Bash|PowerShell|BashOutput)$/.test(nm)){ow.classList.add('sh');ccOutHi(ow.querySelector('.ccv'));}
}
/* 2026-12-14 개선안 20261210040944_SELF: 다시 보기 상자(rplog). chat 이 있는 줄 = Console 카드(도구와 결과는 id 로 짝), 나머지 줄 = 글. 실행 중 Console(RUN)은 건드리지 않음. consoleStyle board = 글만 */
function rpDraw(box,lines){const on=CCV&&lines.some(x=>x.chat);const r={cct:on?el('div','cct'):document.createDocumentFragment(),byId:{},bgT:{},tools:0,edits:0};
  lines.forEach(x=>{const c=on?x.chat:null;const d=x.id?r.byId[x.id]:null;
    if(c&&c.role==='tool'&&(!c.parent||r.byId[c.parent])){ccTool(r,c);return;}
    if(c&&c.role==='result'&&(d||(!c.parent&&c.text))){ccResult(r,c);return;}
    if(on)ccGroup(r);if(d&&x.kind==='result'){d.classList.remove('run');d.classList.add(x.cls==='bad'?'bad':'ok');}
    const s=document.createElement('span');if(x.cls)s.className=x.cls;s.textContent=x.text;r.cct.appendChild(s);});
  if(on){ccGroup(r);r.cct.querySelectorAll('.run').forEach(x=>{x.classList.remove('run');x.classList.add('stop');});}
  box.appendChild(r.cct);}
function ccThink(r,m){const sec=Math.max(1,Math.round((Date.now()-(r.lastMs||r.t0))/1000));const t=String(m.text||'').trim();const lab='Thought for '+sec+'s';
  const d=ccItem(r,'th');if(t){const dt=el('details');dt.appendChild(el('summary',null,lab));dt.appendChild(ccMd(t));d.appendChild(dt);}else d.appendChild(el('span',null,lab));d.title=UI_KO?'직전 출력부터 이 생각 블록이 올 때까지':'Time since the previous output';}
function ccTodos(r,items){const d=ccItem(r,'tl ok td');const h=el('div','cch');h.appendChild(el('b',null,'Update Todos'));d.appendChild(h);const L=el('div','cctd');
  (items||[]).forEach(td=>{const s=td.status==='completed'?'☒':'☐';const x=el('div','cctdi'+(td.status==='completed'?' done':td.status==='in_progress'?' now':''),s+' '+(td.status==='in_progress'&&td.active?td.active:td.content));L.appendChild(x);});d.appendChild(L);}
function ccMeta(r,text){const d=ccItem(r,'mt');const L=String(text||'').split(String.fromCharCode(10));
  /* 2026-12-04 사용자 지시 '연속 프롬프트 때 보이는 작업 순서를 가로 나열에서 순번별 세로 배열로': 번호 줄('1. ')이 있는 여러 줄 글(요청 목록 카드, [작업 목록] 카드)은 줄마다 한 행, 번호 열 + 내용 열로 그림. .ccm 은 줄바꿈을 합쳐 한 줄로 보였음 */
  if(L.length>1&&L.some(x=>/^ *[0-9]+[.] /.test(x))){const w=el('div','ccm ccl');L.forEach(x=>{const m=/^ *([0-9]+[.]) (.*)$/.exec(x);if(m){const li=el('div','ccli');li.appendChild(el('span','ccln',m[1]));li.appendChild(el('span','cclt',m[2]));w.appendChild(li);}else if(x.trim())w.appendChild(el('div','cclh',x.trim()));});d.appendChild(w);return;}
  d.appendChild(el('div','ccm',text));}
function ccMetaDetail(r,text,detail){const d=ccItem(r,'mt');const dt=el('details','ccm');dt.appendChild(el('summary',null,text));dt.appendChild(el('div','mb',detail));d.appendChild(dt);}
function ccInject(r,text){ccGroup(r);r.cct.appendChild(ccUserBox(text));r.lastMs=Date.now();}
function ccEvent(r,m){const k=m.k;
  if(k==='compact'){r.status='';const d=ccItem(r,'mt cmp');const dt=el('details');dt.appendChild(el('summary','cccmp','✻ Conversation compacted'));dt.appendChild(el('div','ccm',(m.trigger||'')+(m.pre?' · '+m.pre.toLocaleString()+' → '+(m.post||0).toLocaleString()+' tokens':'')+(m.ms?' · '+fmtSec(m.ms/1000):'')));d.appendChild(dt);ccSpin(r);}
  else if(k==='status'){r.status=m.status||'';ccSpin(r);}
  else if(k==='ttok'){r.ttok=m.n||0;ccSpin(r);}
  else if(k==='prog'){const d=r.byId[m.id];if(d&&d.classList.contains('run')&&!d._sub){let g=d.querySelector('.ccprog');if(!g){g=el('div','ccm ccprog');d.insertBefore(g,d._io||null);}g.textContent='Running… '+fmtSec(m.sec||0);}}
  else if(k==='task'){if(m.ev==='task_started'&&m.bg){const d=ccItem(r,'tl run bgt');const h=el('div','cch');h.appendChild(el('b',null,'Background task'));h.appendChild(el('span','ccs',m.desc||m.task));d.appendChild(h);r.bgT[m.task]=d;}
    else if(m.ev==='task_notification'&&r.bgT[m.task]){const d=r.bgT[m.task];d.classList.remove('run');d.classList.add(m.status==='completed'?'ok':m.status==='failed'?'bad':'stop');ccNote(d,m.status+(m.ms?' · '+fmtSec(m.ms/1000):''));}}
  else if(k==='hook'){const d=ccItem(r,'mt hk');const box=el('details','cchk');const sm=el('summary',null,'Hook '+(m.name||m.ev)+(m.code!=null?' · exit '+m.code:''));box.appendChild(sm);if(m.out)box.appendChild(el('div','ccv',m.out));if(m.err)box.appendChild(el('div','ccv bad',m.err));d.appendChild(box);if(m.code)d.classList.add('warn');}
  else if(k==='deny'){(m.items||[]).forEach(it=>{const d=ccItem(r,'tl bad dn');const h=el('div','cch');h.appendChild(el('b',null,it.name||'Tool'));h.appendChild(el('span','ccs','Permission denied'));d.appendChild(h);if(it.in){const b=el('div','ccio');d.appendChild(b);d._io=b;ccRow(b,'IN',it.in);}});}
  else if(k==='err'){const d=ccItem(r,'eb');d.appendChild(el('div','cceb',(m.sub&&m.sub!=='success'?m.sub+': ':'')+(m.text||'Error')));}
}
// 2026-12-03 사용자 지시 'Bold 는 최종 결론쪽에만': 실행이 끝나거나 보고를 마친 때 마지막 답변 글(.cci.tx)에 fin 을 붙임. 굵게는 fin 안의 굵게, 제목, 표 머리만(CSS)
function ccFin(r){const a=[...r.cct.querySelectorAll('.cci.tx')];const t=a.pop();if(!t)return;a.forEach(x=>x.classList.remove('fin'));t.classList.add('fin');}
function ccEnd(r,text,ok){ccGroup(r);ccFin(r);suggFromRun(r);if(r.sp){r.sp.remove();r.sp=null;}r.cct.querySelectorAll('.cci.run,.ccsr.run').forEach(x=>{x.classList.remove('run');x.classList.add(ok===false&&!r.intr?'bad':'stop');});
  if(r.intr){const d=ccItem(r,'mt intr');d.appendChild(el('div','ccintr','Interrupted by user'));}if(text)ccMeta(r,text);}
function pendRun(text){
  const r=RUN;if(!r||r.done)return;if(r.cc){r.pending=true;ccFin(r);ccSpin(r);if(text)ccMeta(r,text);return;}r.pending=true;
  r.steps.forEach(x=>{if(x.status==='run'){setStepStatus(x,'done');x.sum.querySelector('.slast').textContent='';}});
  setStatus(UI_BD.pending,'running');r.board.querySelector('.bnow').textContent='';
  showFinal(r);if(text)addMeta(text);
}
// 2026-11-18: '@@HTML 라벨|경로' 로 받은 HTML 을 Console 안 틀(iframe)에 그린다. 스크립트 실행 없음(sandbox), 내용 높이에 맞춰 늘어남
// 2026-11-18(사용자: DARK THEME 일 때는 테마에 맞춰서 BACKCOLOR): 틀 안 HTML 은 OS 색 설정(prefers-color-scheme)만 따라 VS Code 테마와 어긋남.
//   VS Code 테마 종류를 html data-theme(dark·light)로 넘기고, 바탕·글자·선·흐린 글자 색을 VS Code 테마 색으로 덮는다. 테마를 바꾸면 열린 틀 전부 다시 맞춤
function hvMode(){const c=document.body.classList;return (c.contains('vscode-dark')||c.contains('vscode-high-contrast'))&&!c.contains('vscode-high-contrast-light')?'dark':'light';}
// 2026-11-19 사용자: Console 현황판 글자가 대화(12px)보다 큼(본문 13 · KPI 18px) → 화면 안 HTML 을 0.85 배로(본문 약 11 · KPI 약 15px). 브라우저로 열기는 원래 크기
const HV_ZOOM=0.85;
function hvTheme(fr){
  try{
    const d=fr.contentDocument;if(!d||!d.documentElement)return;
    const mode=hvMode();const cs=getComputedStyle(document.body);const v=(k,dv)=>(cs.getPropertyValue(k)||'').trim()||dv;
    const bg=v('--vscode-editor-background',mode==='dark'?'#1e1e1e':'#ffffff');const fg=v('--vscode-editor-foreground',mode==='dark'?'#d4d4d4':'#1f2328');
    const line=v('--vscode-panel-border',mode==='dark'?'#3c3c3c':'#e1e4e8');const soft=v('--vscode-editorWidget-background',mode==='dark'?'#252526':'#f6f8fa');const mut=v('--vscode-descriptionForeground',mode==='dark'?'#9d9d9d':'#6e7781');
    d.documentElement.setAttribute('data-theme',mode);
    let st=d.getElementById('vm-theme');if(!st){st=d.createElement('style');st.id='vm-theme';(d.head||d.documentElement).appendChild(st);}
    st.textContent=':root,:root[data-theme]{--bg:'+bg+';--fg:'+fg+';--line:'+line+';--soft:'+soft+';--mut:'+mut+';color-scheme:'+mode+'}html,body{background:'+bg+';color:'+fg+'}html{zoom:'+HV_ZOOM+'}';
  }catch(e){}
}
let HV_WATCH=null;
function hvWatch(){if(HV_WATCH||!window.MutationObserver)return;HV_WATCH=new MutationObserver(()=>document.querySelectorAll('.m.htmlv iframe').forEach(hvTheme));HV_WATCH.observe(document.body,{attributes:true,attributeFilter:['class']});}
const HV_IC={
  fold:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10l4-4 4 4"/></svg>',
  unfold:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',
  open:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h4v4"/><path d="M13 3L7.5 8.5"/><path d="M11 9.5V12.5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5H6.5"/></svg>'};
function addHtmlView(m){
  const stick=chatStick();
  const box=el('div','m htmlv','');const hd=el('div','hvh','');
  hd.appendChild(el('b',null,'📊 '+(m.label||'HTML')));hd.appendChild(el('span','hvt',(m.time||'')+' · '+(m.file||'')));hd.appendChild(el('span','sp',''));
  // 2026-11-19 사용자: 접기·브라우저로 열기 = 배경 없는 아이콘 버튼(설명은 툴팁)
  const bf=el('button','hvi');bf.innerHTML=HV_IC.fold;bf.title='접기';bf.setAttribute('aria-label','접기');
  bf.onclick=()=>{box.classList.toggle('fold');const f=box.classList.contains('fold');bf.innerHTML=f?HV_IC.unfold:HV_IC.fold;bf.title=f?'펼치기':'접기';bf.setAttribute('aria-label',bf.title);};
  const bo=el('button','hvi');bo.innerHTML=HV_IC.open;bo.title='브라우저로 열기';bo.setAttribute('aria-label','브라우저로 열기');bo.onclick=()=>vscode.postMessage({type:'openExternal',file:m.file});
  hd.appendChild(bf);hd.appendChild(bo);box.appendChild(hd);
  const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-same-origin');fr.title=m.label||'HTML';
  // 2026-11-19: 축소(zoom) 뒤에는 scrollHeight 가 줄지 않아 아래가 비므로 본문이 실제 그려진 높이로 맞춘다(Chrome 실측: zoom .85 에서 scrollHeight 708 · 본문 끝 602)
  const fit=()=>{try{const d=fr.contentDocument;if(!d||!d.documentElement||!d.body)return;const bb=d.body.getBoundingClientRect();const mb=parseFloat(getComputedStyle(d.body).marginBottom)||0;const h=Math.ceil(bb.bottom+mb*HV_ZOOM);if(h>0)fr.style.height=(h+4)+'px';}catch(e){}};
  fr.onload=()=>{hvTheme(fr);fit();try{const d=fr.contentDocument;if(d&&d.body&&window.ResizeObserver)new ResizeObserver(fit).observe(d.body);if(d)d.addEventListener('toggle',fit,true);}catch(e){}};
  fr.srcdoc=String(m.html||'');box.appendChild(fr);hvWatch();
  if(RUN){const ft=RUN.board.querySelector('.bfoot');RUN.board.insertBefore(box,ft);}else lateHost().appendChild(box);
  chatScroll(stick);
}
function addMeta(text){if(RUN&&RUN.cc&&(!RUN.done||!(FLOW&&!FLOW.done))){ccMeta(RUN,text);return;}const d=el('div','m meta',text);if(RUN&&(!RUN.done||!(FLOW&&!FLOW.done)))RUN.board.querySelector('.bfoot').appendChild(d);else lateHost().appendChild(d);   /* 체인 밖은 종전대로 */}
// 2026-11-19 사용자: 긴 안내(후속 작업 프로세스 목록 등) = 요약 한 줄만 보이고 클릭하면 상세
function addMetaDetail(text,detail){if(RUN&&RUN.cc&&(!RUN.done||!(FLOW&&!FLOW.done))){ccMetaDetail(RUN,text,detail);return;}const d=el('details','m meta mdet');const sm=el('summary',null,text);d.appendChild(sm);d.appendChild(el('div','mb',detail));if(RUN&&(!RUN.done||!(FLOW&&!FLOW.done)))RUN.board.querySelector('.bfoot').appendChild(d);else lateHost().appendChild(d);   /* 체인 밖은 종전대로 */}

// ── 1.8.9 Flow 보드: 체인/단일 작업 = 전체 Step 수·현재 Step·진행바·경과 + Step 카드(대기/진행/완료/실패/경고). Claude 단계의 상황판(run)은 그 Step 카드 안에 ──
let FLOW=null;
const FST={RUN:'running',REPAIR:'running',OK:'done',FAIL:'bad',WARN:'warn',HOLD:'warn',CANCEL:'bad',NOT_RUN:'wait',SKIP:'wait',WAIT:'wait'};
const FSI={RUN:'⏳',REPAIR:'🩹',OK:'✅',FAIL:'✖',WARN:'⚠',HOLD:'⏸',CANCEL:'⛔',NOT_RUN:'○',SKIP:'⏭',WAIT:'○'};
function flowStart(m){
  if(FLOW&&!FLOW.done)flowEnd({ok:false,summary:UI_BD.stopped,sec:0});
  const f={id:m.id,runId:m.runId||'',steps:[],cur:0,total:(m.steps||[]).length,t0:m.ms||Date.now(),done:false,timer:null,title:m.title||'',screen:m.screen||'',md:m.md||''};
  f.el=el('div','run flowrun');
  const b=el('div','board fboard running');
  b.innerHTML='<div class="bhead"><div class="bstep"><span class="bcur">0</span><span class="bsl">/</span><span class="btot">0</span><span class="bsll"></span></div><div class="bmid"><div class="btitle"></div><div class="bbar"><i></i></div><div class="bnow"></div></div><div class="bkpis"><div class="bk"><b class="bk-done">0</b><span></span></div><div class="bk"><b class="bk-time">0s</b><span></span></div><div class="bk"><b class="bk-st running"></b></div></div></div><div class="bsteps"></div><div class="bfoot"></div>';
  b.querySelector('.bsll').textContent=UI_BD.step;b.querySelector('.btot').textContent=f.total;
  const kl=b.querySelectorAll('.bk span');kl[0].textContent=UI_BD.done;kl[1].textContent=UI_BD.elapsed;
  b.querySelector('.btitle').textContent=shortT(f.title)+(f.screen?' · '+f.screen:'');b.querySelector('.btitle').title=f.title;
  b.querySelector('.bk-st').textContent=UI_BD.running;
  f.board=b;f.el.appendChild(b);
  if(/CheckList/i.test(f.title)){const ct=el('div','cltgt');const bm=b.querySelector('.bmid');if(bm){bm.appendChild(ct);f.cl=ct;}} // 2026-11-27 CheckList 1판 목표 대비 경과(paintCl)
  f.list=b.querySelector('.bsteps');
  (m.steps||[]).forEach(s=>flowCard(f,s));
  flowRenum(f);
  $('chat').appendChild(f.el);dpSeat();
  FLOW=f;flowHead();
  f.timer=setInterval(()=>{if(FLOW!==f||f.done){clearInterval(f.timer);return;}f.board.querySelector('.bk-time').textContent=fmtSec((Date.now()-f.t0)/1000);const a=f.active;if(a&&a.t0)a.sum.querySelector('.sdur').textContent=fmtSec((Date.now()-a.t0)/1000);paintCl(f);wbStat();},1000);
  chatPin=null;chatScroll(true);
}
// 2026-11-19 사용자: 단계 카드 = 실행할 단계만. 조건부 단계(검증 보완·재수행 회차)는 실행이 정해질 때 flowAdd 로 붙고 번호·총 STEP 수를 다시 센다
//   s.no = 체인 정의 순번(메시지 키) · 화면 번호 = 보드 안 위치(flowRenum)
function flowCard(f,s){
  const d=el('details','step wait');const sm=el('summary');
  sm.innerHTML='<span class="sno"></span><span class="sttl"></span><span class="skind"></span><span class="sdur"></span><span class="slast"></span>';
  /* 2026-12-03 사용자 지시 '체인 단계를 더 간단한 형태로': 이름 앞 그림 글자와 'AI Agent · ', 'Script · ' 를 빼고 실행 주체는 이름 뒤 작은 흐린 글자(AI, 스크립트) */
  sm.querySelector('.sttl').textContent=shortT(s.name);sm.querySelector('.skind').textContent=s.kind==='claude'?'AI':'스크립트'; /* 2026-11-19 P6: 단계마다 실행 주체 표시(AI Agent 가 도는 단계와 스크립트만 도는 단계 구분) */sm.title=s.name+(s.optional?' ('+UI_BD.optional+')':'');
  d.appendChild(sm);const body=el('div','sbody');const tail=el('pre','ftail');body.appendChild(tail);d.appendChild(body);
  const st={no:s.no,el:d,sum:sm,body:body,tail:tail,status:'WAIT',lines:[],kind:s.kind,name:String(s.name||'')};
  const k=f.steps.findIndex(x=>x.no>s.no);
  if(k<0){f.list.appendChild(d);f.steps.push(st);}else{f.list.insertBefore(d,f.steps[k].el);f.steps.splice(k,0,st);}
  return st;
}
function flowRenum(f){f.steps.forEach((s,k)=>{s.sum.querySelector('.sno').textContent=k+1;});f.total=f.steps.length;const t=f.board.querySelector('.btot');if(t)t.textContent=f.total;}
function flowAdd(m){
  const f=FLOW;if(!f||f.id!==m.id||!m.step||f.steps.some(x=>x.no===m.step.no))return;
  flowCard(f,m.step);flowRenum(f);flowHead();
}
function flowStepEl(no){return FLOW?FLOW.steps.find(s=>s.no===no):null;}
function flowStep(m){
  const f=FLOW;if(!f||f.id!==m.id)return;const s=flowStepEl(m.no);if(!s)return;
  const rkey=(m.round||1)+'/'+(m.rounds||1);const rnew=m.status==='REPAIR'&&(s.status!=='REPAIR'||s.rkey!==rkey);if(m.status==='REPAIR')s.rkey=rkey;
  const go=rnew||(m.status==='RUN'&&s.status!=='RUN');
  s.status=m.status;s.el.className='step '+(FST[m.status]||'wait');
  if((m.status==='RUN'||m.status==='REPAIR')&&!s.t0)s.t0=m.ms||Date.now(); else if(!(m.status==='RUN'||m.status==='REPAIR')){if(m.sec!=null)s.sec=m.sec;else if(s.t0&&s.sec==null)s.sec=((m.ms||Date.now())-s.t0)/1000;if(!f.clEnd&&m.status!=='SKIP'&&m.status!=='NOT_RUN'&&kitClDocStep(s.name))f.clEnd=m.ms||Date.now();}
  // 위 줄 clEnd: 2026-11-27 CheckList 1판 끝 = 첫 문서 단계 끝
  // 2026-11-18: 수선 시작 = 단계 카드 펼침(하위 Claude 실행이 보이게). 같은 회차에서 사용자가 접은 카드는 다시 펼치지 않음
  if(rnew&&!s.el.open)s.el.open=true;
  if(m.status==='RUN'||m.status==='REPAIR'){f.cur=m.no;f.active=s;s.sum.querySelector('.slast').textContent=m.status==='REPAIR'?('🩹 '+(UI_BD.fs&&UI_BD.fs.REPAIR||'repair')+' '+(m.round||1)+'/'+(m.rounds||1)):'';}
  else{if(f.active===s)f.active=null;subEnd(s,m.status==='OK'?'done':(m.status==='WARN'||m.status==='HOLD')?'warn':(m.status==='SKIP'||m.status==='NOT_RUN')?'done':'bad');s.sum.querySelector('.sdur').textContent=(m.sec!=null?fmtSec(m.sec):'')+(m.code!=null&&m.code!==0?' · exit '+m.code:'');s.sum.querySelector('.slast').textContent=FSI[m.status]+' '+(UI_BD.fs[m.status]||m.status)+(m.status==='SKIP'&&m.note?' · '+m.note:'')+(s.e2e?' · '+e2eSum(s):'');s.sum.querySelector('.slast').title=m.status==='SKIP'&&m.note?m.note:'';if(s.e2e)e2eRender(s);}
  flowHead();return go?s.el:null;
}
// 1.9.17: E2E 단계 카드 — Task Log 로 흘러온 Playwright 결과 줄(ok/x N [chromium] › spec › 제목 (시간))을 테스트별로 집계.
//   같은 제목이 다시 나오면 재시도(실패 뒤 ok = ⚠ flaky). 'Running N tests' = 그 단계의 전체 건수 → 진행바·카드 머리 'n/N'.
// 1.9.42(2026-11-06 사용자 지시): CheckList 진행 = 전체 단계 안의 위치 — 대분류 '[단계 i/N] 이름' · 중분류 '[세부 j/M] 도구'(run_verify.py·prereq.py 출력) ·
//   테스트 n/N 은 Playwright 실행('Running N tests')마다 따로 센다. 종전엔 한 작업 안에서 Playwright 가 여러 번 돌면(smoke 3 → 검증엔진 72 → 팝업·권한 9)
//   전체 수만 새 값으로 바뀌고 완료 목록은 누적돼 '73/9' 처럼 전체가 사라졌다. 테스트 목록은 실행(구간)별 머리줄로 나눠 보여 준다.
// 2026-11-19 사용자: 한 단계 안에서 다른 작업이 이어질 때(분류 → 🧪 보완 → CheckList 재검증 → 재분류 · checklist_run.py 의 run_verify → 미검증 분류)
//   단계 카드 안에 하위 단계 목록(번호 '단계-하위')을 두고, 진행 표시(단계·세부·테스트)는 지금 하위 단계 기준으로 다시 센다.
//   하위 단계 시작 = 백엔드 fb 'sub' 또는 작업 출력 '[작업 k/K] 이름' 줄
function subStart(s,name,prev){
  if(!s.subs){s.subs=[];s.subel=el('div','subl');s.body.insertBefore(s.subel,s.body.firstChild);}
  const e=s.e2e;
  if(!s.subs.length&&(prev||(e&&(e.order.length||e.stage))))s.subs.push({name:UI_BD.firstRun,st:prev||'done'});
  else if(s.subs.length){const x=s.subs[s.subs.length-1];if(x.st==='run')x.st=prev||'done';}
  s.subs.push({name:shortT(name),full:name,st:'run'});
  if(e){e.stage=null;e.sub=null;e.seg=null;}
  subRender(s);
}
function subEnd(s,st){if(!s.subs||!s.subs.length)return;const x=s.subs[s.subs.length-1];if(x.st==='run')x.st=st;subRender(s);}
function subRender(s){
  if(!s.subel)return;const ic={run:'⏳',done:'✅',bad:'✖',warn:'⚠'};const f=FLOW;const n=f?f.steps.indexOf(s)+1:0;
  s.subel.textContent='';
  s.subs.forEach((x,k)=>s.subel.appendChild(el('div','subrow '+x.st,(n?n+'-':'')+(k+1)+' '+ic[x.st]+' '+x.name)));
}
function subCur(s){return s.subs&&s.subs.length?s.subs[s.subs.length-1]:null;}
function flowSub(m){const s=flowStepEl(m.no);if(!s||(FLOW&&FLOW.id!==m.id))return;if(m.end)subEnd(s,m.end);else subStart(s,String(m.name||''),m.prev||'');if(FLOW&&FLOW.active===s){s.sum.querySelector('.slast').textContent='🧩 '+(s.subs.length)+' '+shortT(m.name||'');}flowHead();}
function e2eOf(s){if(!s.e2e){const d=el('div','e2elist');s.body.insertBefore(d,s.tail);s.e2e={tests:{},order:[],total:0,el:d,stage:null,sub:null,seg:null,segs:[]};}return s.e2e;}
function e2eStageName(e){return e.stage?shortT(e.stage.name.replace(/\\s+—\\s.*$/,'').replace(/\\s+·\\s.*$/,'')):'';}
// 2026-11-19 사용자: 보드 표시 이름에서 괄호 설명을 뺀다(하위 단계 상태가 잘리지 않게) — '(1/2)' 처럼 숫자/숫자 괄호는 진행 표시라 남긴다 · 전체 문구는 툴팁
function shortT(s){return String(s||'').replace(/\\s*[(（]([^()（）]*)[)）]/g,(m0,c)=>/^\\s*\\d+\\s*\\/\\s*\\d+\\s*$/.test(c)?m0:'').replace(/\\s{2,}/g,' ').trim();}
function e2eLine(s,ln){
  const L=String(ln).replace(/^\\s*│\\s?/,'');
  let m=/^\\s*\\[작업 (\\d+)\\/(\\d+)\\]\\s*(.*)$/.exec(L);
  if(m){e2eOf(s);subStart(s,m[3]+' ('+m[1]+'/'+m[2]+')','');e2eRender(s);return;}
  m=/^\\s*\\[단계 (\\d+)\\/(\\d+)\\]\\s*(.*)$/.exec(L);
  if(m){const e=e2eOf(s);e.stage={i:+m[1],n:+m[2],name:m[3]};e.sub=null;e.seg=null;e2eRender(s);return;}
  m=/^\\s*\\[세부 (\\d+)\\/(\\d+)\\]\\s*(.*)$/.exec(L);
  if(m){const e=e2eOf(s);e.sub={j:+m[1],m:+m[2],name:m[3]};e2eRender(s);return;}
  m=/^\\s*Running (\\d+) tests?/.exec(L);
  if(m){const e=e2eOf(s);const sc=subCur(s);e.seg={no:e.segs.length+1,total:+m[1],keys:[],label:(sc?'🧩 '+s.subs.length+' '+sc.name+(e.stage?' · ':''):'')+(e.stage?(UI_BD.stage+' '+e.stage.i+'/'+e.stage.n+' '+e2eStageName(e)):'')};e.segs.push(e.seg);e.total=e.seg.total;e2eRender(s);return;}
  m=/^\\s*(ok|x|✘|✓|-)\\s+\\d+\\s+\\[[^\\]]+\\]\\s+›\\s+(.+?)(?:\\s+\\(retry #(\\d+)\\))?(?:\\s+\\((\\d[\\d.]*(?:ms|s|m|h))\\))?\\s*$/.exec(L); // 소요시간 = 37.3s · 2.7m · 850ms
  if(!m)return;
  const e=e2eOf(s);if(!e.seg){e.seg={no:e.segs.length+1,total:0,keys:[],label:''};e.segs.push(e.seg);}
  const key=e.seg.no+'|'+m[2];const st=(m[1]==='ok'||m[1]==='✓')?'ok':m[1]==='-'?'skip':'fail';const prev=e.tests[key]; // 같은 제목이라도 다른 실행(구간)이면 다른 테스트
  if(!prev){e.order.push(key);e.seg.keys.push(key);}
  e.tests[key]={st:(prev&&prev.st==='fail'&&st==='ok')?'flaky':st,dur:m[4]||'',tries:m[3]?(+m[3]+1):(prev?prev.tries+1:1),title:m[2],seg:e.seg.no}; // Playwright 재시도 줄 = 제목 뒤 '(retry #N)'
  e2eRender(s);
}
function e2eCount(e,keys){const c={ok:0,fail:0,flaky:0,skip:0};(keys||e.order).forEach(k=>{c[e.tests[k].st]++;});return c;}
function e2eSum(s){
  const e=s.e2e;const c=e2eCount(e);const parts=[];
  const sc=subCur(s);if(sc&&sc.st==='run')parts.push('🧩 '+s.subs.length+' '+sc.name);
  if(e.stage)parts.push('📍 '+UI_BD.stage+' '+e.stage.i+'/'+e.stage.n+' '+e2eStageName(e));
  if(e.sub)parts.push(UI_BD.sub+' '+e.sub.j+'/'+e.sub.m+' '+shortT(e.sub.name));
  if(e.seg)parts.push('🧪 '+e.seg.keys.length+'/'+(e.seg.total||'?')+(e.segs.length>1?' ('+e.seg.no+UI_BD.runN+')':''));
  if(e.order.length)parts.push('✅'+c.ok+(c.flaky?' · ⚠'+c.flaky:'')+' · ✖'+c.fail+(c.skip?' · ○'+c.skip:''));
  return parts.join(' · ');
}
function e2eRender(s){
  const e=s.e2e;if(!e)return;const ic={ok:'✅',fail:'✖',flaky:'⚠',skip:'○'};
  const running=(s.status==='RUN'||s.status==='REPAIR');
  e.el.textContent='';e.el.appendChild(el('div','e2ehead',e2eSum(s)+(running?' · ⏳ '+UI_BD.running:'')));
  e.segs.forEach(g=>{
    if(!g.keys.length&&g!==e.seg)return;
    const gc=e2eCount(e,g.keys);
    if(e.segs.length>1||g.label)e.el.appendChild(el('div','e2ehead','▶ '+g.no+UI_BD.runN+(g.label?' · '+g.label:'')+' · 🧪 '+g.keys.length+'/'+(g.total||'?')+' · ✅'+gc.ok+' · ✖'+gc.fail));
    g.keys.forEach(k=>{const t=e.tests[k];e.el.appendChild(el('div','e2erow '+t.st,ic[t.st]+' '+t.title.replace(/^\\S+\\.spec\\.ts:\\d+:\\d+\\s+›\\s+/,'')+(t.dur?' ('+t.dur+')':'')+(t.tries>1?' · '+UI_BD.retry+' '+(t.tries-1):'')));});
  });
  if(running)s.sum.querySelector('.slast').textContent=e2eSum(s);
}
// 진행 비율 — 단계 표시가 있으면 (끝난 단계 + 지금 단계 안의 세부·테스트 비율) / 전체 단계, 없으면 종전대로 테스트 완료 비율
function e2ePart(e){
  if(!e)return 0.5;
  const inner=e.seg&&e.seg.total?e.seg.keys.length/e.seg.total:(e.sub&&e.sub.m?e.sub.j/e.sub.m:0);
  if(e.stage&&e.stage.n)return Math.min(0.95,((e.stage.i-1)+Math.min(1,inner))/e.stage.n);
  return e.total?Math.min(0.95,e.order.length/e.total):0.5;
}
// 2026-11-27 개선안 20261127114237_VISION(U2): CheckList 진행 판 = 1판 목표(CL_TGT 분) 대비 경과 막대. 목표 넘으면 경고 색 + 가장 오래 걸린 단계 이름(계산 = webview-kit kitClTarget)
function paintCl(f){if(!f||!f.cl)return;const r=kitClTarget({tgtMin:CL_TGT,startMs:f.t0,nowMs:Date.now(),endMs:f.clEnd||0,steps:f.steps.map(s=>({name:s.name,sec:s.sec,startMs:s.sec==null?s.t0:0}))});if(!r){f.cl.textContent='';return;}
  f.cl.className='cltgt'+(r.over?' over':'');f.cl.title='CheckList 1판 목표 '+r.tgtMin+'분 (harness.json orch.checklistTargetMin)';
  f.cl.innerHTML=mdEsc('1판 목표 '+r.tgtMin+'분 중 '+r.min+'분'+(f.clEnd?' (1판 끝)':'')+(r.over&&r.longest?' · 목표 넘음, 가장 오래: '+r.longest.name+' '+fmtSec(r.longest.sec):''))+'<div class="clb"><i style="width:'+r.pct+'%"></i></div>';}
function flowHead(){
  const f=FLOW;if(!f)return;const b=f.board;
  const done=f.steps.filter(s=>s.status==='OK'||s.status==='WARN').length;
  const cur=f.done?done:Math.min(f.total,done+(f.active?1:0));
  b.querySelector('.bcur').textContent=f.active?(f.steps.indexOf(f.active)+1):cur;b.querySelector('.bk-done').textContent=done;
  const ae=f.active&&f.active.e2e;const part=e2ePart(ae); // 1.9.17: E2E 단계는 테스트 완료 비율만큼 · 1.9.42: CheckList 는 단계·세부·테스트 비율
  const fin=f.steps.filter(s=>/^(OK|WARN|HOLD|SKIP|NOT_RUN)$/.test(s.status)).length; // 막대 진도 = jobs.js flowSt 와 같은 기준. 완료 수 칸은 OK, WARN
  const prog=f.done?fin:Math.max(0,fin+(f.active?part:0));
  b.querySelector('.bbar i').style.width=(f.total?Math.round(100*prog/f.total):0)+'%';
  b.querySelector('.bnow').textContent=f.active?('▶ '+f.active.sum.querySelector('.sttl').textContent+(ae&&ae.stage?' · '+e2eSum(f.active):'')):'';
  wbStat();
}
/* 개선안 20261121001943_SELF: 진행을 그린 체인 runId 를 감시(orch-usercheck noteUi tab wb, U23)에 보고. 같은 내용은 60초에 1번, 바뀌면 바로 */
let WBS=null;
function wbStat(){const f=FLOW;const ids=f&&!f.done&&f.runId?[f.runId]:[];const k=ids.join(',');const t=Date.now();if(WBS&&WBS.k===k&&t-WBS.t<60000)return;WBS={k:k,t:t};vscode.postMessage({type:'orch:uiStat',tab:'wb',received:ids.length,runIds:ids});}
/* 개선안 20261205144956_VISION: 표시 상태 보고(noteUi tab look). 보이는 알림 상자 중 글자 없는 것(U40), 글자색과 테마 글자색 차이(U12, U61), 어두운 테마의 밝은 입력칸 배경(U12), 파일 탭을 연 때 Ctrl+A 대상(U26)
   보내는 때 = 그린 뒤 1번, 테마가 바뀔 때, 알림 상자 표시가 바뀔 때, 파일 탭을 연 때(sel 포함). 같은 내용은 60초에 1번 */
const LOOK_BOX='#resumeBar,.notice,[role=alert]',LOOK_TXT='body,#chat,.logbody,.dtc';
let lookSent={k:'',t:0},lookQ=0,lookWhy='';
function lookRgb(s){const p=String(s||'').replace(/[^0-9.,]/g,'').split(',').filter(v=>v!=='').map(Number);return p.length>=3?p:null;}
function lookName(e){if(!e||!e.tagName)return '';if(e.id)return '#'+e.id;const c=typeof e.className==='string'?e.className.trim().split(/ +/).filter(Boolean).join('.'):'';return e.tagName.toLowerCase()+(c?'.'+c:'');}
function lookFg(){const d=document.createElement('span');d.style.color='var(--vscode-foreground)';document.body.appendChild(d);const c=getComputedStyle(d).color;d.remove();return c;}
function lookEmpty(){const out=[];document.querySelectorAll(LOOK_BOX).forEach(e=>{if(e.offsetHeight>0&&e.getClientRects().length&&!String(e.innerText||'').trim()&&!e.querySelector('img,svg,canvas,input,select,textarea,button'))out.push(lookName(e));});return out.slice(0,20);}
function lookBright(dark){if(!dark)return [];const out=[];document.querySelectorAll('input,select,textarea').forEach(e=>{if(e.offsetHeight<=0)return;const p=lookRgb(getComputedStyle(e).backgroundColor);if(p&&(p[3]==null||p[3]>=0.5)&&(p[0]+p[1]+p[2])/3>200)out.push(lookName(e));});return out.slice(0,20);}
function lookSel(){const file=Object.values(TABS).some(x=>selVisible(x));const target=kitSelVisible(SEL_L)?lookName(SEL_L):selVisible(SEL_T)?(lookName(SEL_T.pane)||'file'):'';return {file:file,target:target};}
function lookReport(why){try{const b=document.body;const dark=b.classList.contains('vscode-dark')||b.classList.contains('vscode-high-contrast');const th=lookRgb(lookFg());let diff=-1,worst='',fg='';
  document.querySelectorAll(LOOK_TXT).forEach(e=>{if(e!==b&&e.offsetHeight<=0)return;const p=lookRgb(getComputedStyle(e).color);if(!p||!th)return;const d=Math.max(Math.abs(p[0]-th[0]),Math.abs(p[1]-th[1]),Math.abs(p[2]-th[2]));if(d>diff){diff=d;worst=lookName(e);fg=p.slice(0,3).join(',');}});
  const m={src:'wb',theme:dark?'dark':'light',empty:lookEmpty(),fg:fg,themeFg:th?th.slice(0,3).join(','):'',diff:diff,worst:worst,bright:lookBright(dark)};if(why==='tab')m.sel=lookSel();
  const k=JSON.stringify(m);const t=Date.now();if(lookSent.k===k&&t-lookSent.t<60000)return;lookSent={k:k,t:t};
  vscode.postMessage(Object.assign({type:'orch:uiStat',tab:'look'},m));}catch(e){}}
function lookSoon(why){if(why==='tab')lookWhy='tab';if(lookQ)return;lookQ=setTimeout(()=>{lookQ=0;const w=lookWhy;lookWhy='';lookReport(w);},800);}
setTimeout(()=>lookSoon(''),1500);
try{new MutationObserver(()=>lookSoon('')).observe(document.body,{attributes:true,attributeFilter:['class']});document.querySelectorAll(LOOK_BOX).forEach(e=>new MutationObserver(()=>lookSoon('')).observe(e,{attributes:true,attributeFilter:['hidden','class','style'],childList:true}));}catch(e){}
function flowOut(text){
  const f=FLOW;if(!f||f.done||!f.active)return;const s=f.active;
  const parts=String(text).split('\\n');
  for(const ln of parts){if(!ln.trim())continue;s.lines.push(ln);if(s.lines.length>60)s.lines.shift();e2eLine(s,ln);}
  s.tail.textContent=s.lines.join('\\n');
  const last=s.lines.length?s.lines[s.lines.length-1].trim():'';
  if(last)s.sum.querySelector('.slast').textContent=s.e2e?e2eSum(s):'↻ '+last.slice(0,100);
  f.board.querySelector('.bnow').textContent='▶ '+s.sum.querySelector('.sttl').textContent+(s.e2e?' — '+e2eSum(s):(last?' — '+last.slice(0,80):''));
  flowHead();
}
function flowEnd(m){
  const f=FLOW;if(!f||f.done)return;f.done=true;if(f.timer)clearInterval(f.timer);
  f.board.querySelector('.bk-time').textContent=fmtSec(m.sec!=null?m.sec:(Date.now()-f.t0)/1000);
  const cls=m.ok?(m.warn?'warn':'done'):'bad';
  const st=f.board.querySelector('.bk-st');st.textContent=m.ok?(m.warn?UI_BD.warn:UI_BD.done):UI_BD.error;st.className='bk-st '+(cls==='warn'?'running':cls);
  f.board.className='board fboard '+(cls==='warn'?'running':cls);
  f.steps.forEach(s=>{if(s.status==='RUN'){s.status=m.ok?'OK':'FAIL';s.el.className='step '+FST[s.status];}});
  f.active=null;flowHead();f.board.querySelector('.bnow').textContent='';
  if(m.summary){const d=el('div','m meta sum',m.summary+(f.md?' · '+f.md:''));f.board.querySelector(':scope > .bfoot').appendChild(d);}
  if(m.links&&m.links.length){const d=el('div','m meta','');m.links.forEach(l=>{const a=document.createElement('a');a.className='chip';a.textContent=l.label;a.title=l.file;a.style.cursor='pointer';a.style.marginRight='6px';a.onclick=()=>vscode.postMessage(l.dir?{type:'openExternal',file:l.file}:{type:'show',file:l.file});d.appendChild(a);});f.board.querySelector(':scope > .bfoot').appendChild(d);}
}
// Claude 상황판(run)이 들어갈 컨테이너 — Flow 의 진행 중 Step 이 있으면 그 카드 안, 없으면 chat
function runContainer(){return (FLOW&&!FLOW.done&&FLOW.active&&(FLOW.active.kind==='claude'||FLOW.active.status==='REPAIR'))?FLOW.active.body:(FLOW&&!FLOW.done?lateHost():$('chat'));}   /* 2026-11-20 사용자: 체인 진행 중에는 어떤 행도 보드 아래로 나가지 않게 — 단계 카드 안 접는 묶음 */
// 2026-11-20 사용자: 체인 진행 중 AI Agent 단계가 보고를 한 번 끝낸 뒤 이어서 한 작업(도구·결과·문장)이 단계 카드 밖(보드 아래)에 쌓이던 문제 → 그 단계 카드 안 '이어진 작업' 접는 묶음으로
function lateHost(){
  if(!FLOW||FLOW.done)return $('chat');
  let s=(FLOW.active&&(FLOW.active.kind==='claude'||FLOW.active.status==='REPAIR'))?FLOW.active:null;
  if(!s){for(let i=FLOW.steps.length-1;i>=0;i--){const x=FLOW.steps[i];if(x.kind==='claude'&&x.status!=='WAIT'){s=x;break;}}}   // AI Agent 작업 행 = 마지막으로 돈 AI Agent 단계
  if(!s)s=FLOW.active||null;
  if(!s){for(let i=FLOW.steps.length-1;i>=0;i--){if(FLOW.steps[i].status!=='WAIT'){s=FLOW.steps[i];break;}}}   // 그 밖 = 지금(또는 마지막으로) 도는 단계
  if(!s&&FLOW.steps.length)s=FLOW.steps[0];
  if(!s)return $('chat');
  if(!s.late){const d=el('details','m late');const sm=el('summary');d.appendChild(sm);s.late={el:d,sum:sm,n:0};s.body.appendChild(d);}
  s.late.n++;s.late.sum.textContent='🔧 '+(UI_BD.late||'')+' '+s.late.n;
  return s.late.el;
} // 2026-11-18 사용자: 단계 수선(🧪 미검증 해소 등) Claude 실행도 그 단계 카드 안 하위로

// ── 1.9.0 Workbench 내부 탭(파일 뷰어/편집·폴더·diff) ──
const TABS={};
// 탭 제목 앞 이모지·기호는 아이콘으로 대신하므로 뗀다(원문은 툴팁)
function tabTitle(s){s=String(s||'');return s.replace(/^(?:(?:\\p{Extended_Pictographic}|[⇄✎✴★])[\\uFE0F\\u200D]*\\s*)+/u,'')||s;}
function tabIcon(m){return TAB_IC[m.kind==='flow'?'flow':m.kind==='diff'?'diff':m.isDir?'dir':'file'];}
const TAB_IC=${JSON.stringify({ flow: TI.flow, diff: TI.diff, dir: TI.dir, file: TI.file })};
function tabKey(k){return 'dt-'+String(k).replace(/[^a-z0-9]/gi,'_');}
function openTabUI(m){
  const id=tabKey(m.key);let T=TABS[m.key];
  if(!T){
    const btn=el('button','rtb dyn');btn.dataset.t='t:'+m.key;
    const ic=el('span','ti');ic.innerHTML=tabIcon(m);btn.appendChild(ic);
    const lb=el('span','tl',tabTitle(m.title));lb.title=m.title;const x=el('span','tx','✕');x.title=UI_TB.close;btn.appendChild(lb);btn.appendChild(x);
    x.onclick=ev=>{ev.stopPropagation();closeTab(m.key);};btn.onclick=()=>showTab('t:'+m.key);
    // 2026-12-07 사용자 'FLOW 진척의 경우 LOG 오른쪽에 표기': FLOW 탭 단추 = Log 오른쪽(#dtabsR). VMA 는 Log 가 없어 종전 자리
    (m.key==='flow'&&$('dtabsR')?$('dtabsR'):$('dtabs')).appendChild(btn);if(m.key==='flow'&&$('flowGo'))$('flowGo').hidden=true;
    const pane=el('div','dtab');pane.id=id;
    pane.innerHTML='<div class="dtb"><span class="dtp"></span><span class="dtsp"></span><button class="sec dt-reload"></button><button class="sec dt-edit"></button><button class="sec dt-save" style="display:none"></button><button class="sec dt-editor"></button><button class="sec dt-os"></button><button class="sec dt-exp"></button></div><div class="dtc"></div><textarea class="dte" style="display:none" spellcheck="false"></textarea>';
    pane.querySelector('.dt-reload').textContent='🔄 '+UI_TB.reload;pane.querySelector('.dt-edit').textContent='✏️ '+UI_TB.edit;pane.querySelector('.dt-save').textContent='💾 '+UI_TB.save;pane.querySelector('.dt-editor').textContent='📝 '+UI_TB.editor;pane.querySelector('.dt-os').textContent='↗ '+UI_TB.os;pane.querySelector('.dt-exp').textContent='📁 '+UI_TB.explorer;
    pane.querySelector('.dt-reload').onclick=()=>{if(T.kind==='html')vscode.postMessage({type:'tab:refresh',key:T.key});else vscode.postMessage({type:'tab:open',file:T.path,line:0});};
    pane.querySelector('.dt-editor').onclick=()=>vscode.postMessage({type:'tab:editor',file:T.path,line:T.line||0});
    pane.querySelector('.dt-os').onclick=()=>vscode.postMessage({type:'tab:os',file:T.path});
    pane.querySelector('.dt-exp').onclick=()=>vscode.postMessage({type:'tab:explorer',file:T.path}); /* 2026-12-10 사용자 지시: 링크 파일 보기 상단에 파일 위치를 탐색기로 여는 버튼(VMA, VMU 공통) */
    pane.querySelector('.dt-edit').onclick=()=>toggleEdit(T);
    pane.querySelector('.dt-save').onclick=()=>{vscode.postMessage({type:'tab:save',file:T.path,text:pane.querySelector('.dte').value});};
    $('top').appendChild(pane);
    T=TABS[m.key]={key:m.key,pane:pane,btn:btn,editing:false};
    kitZoom(vscode,'#'+id+' .dtc','file'); /* 2026-12-14 R408: 파일 탭 본문 Ctrl+휠 확대, 축소(배율은 파일 탭 공통으로 저장) */
  }
  Object.assign(T,{path:m.path,title:m.title,editable:!!m.editable,text:m.text||'',line:m.line||0,isDir:!!m.isDir,kind:m.kind||''});
  T.btn.querySelector('.tl').textContent=tabTitle(m.title);T.btn.querySelector('.tl').title=m.title||'';{const ti=T.btn.querySelector('.ti');if(ti)ti.innerHTML=tabIcon(m);}T.btn.title=m.sub||m.path||'';
  const pane=T.pane;pane.querySelector('.dtp').textContent=m.sub||m.path||'';pane.querySelector('.dtsp').textContent=m.meta||'';
  pane.querySelector('.dt-edit').style.display=m.editable?'':'none';pane.querySelector('.dt-editor').style.display=m.canEditor===false?'none':'';pane.querySelector('.dt-os').style.display=m.canOS===false?'none':'';pane.querySelector('.dt-exp').style.display=(m.canOS===false||!m.path)?'none':'';
  const c=pane.querySelector('.dtc');c.innerHTML=m.html||'';T.editing=false;pane.querySelector('.dte').style.display='none';c.style.display='';pane.querySelector('.dt-save').style.display='none';pane.querySelector('.dt-edit').textContent='✏️ '+UI_TB.edit;
  T.allLen=0;bindTabContent(T);
  showTab('t:'+m.key);SEL_T=T;SEL_L=null; // 2026-11-23 링크로 연 탭 = Ctrl+A 대상
  if(m.line){const r=c.querySelector('#L'+m.line);if(r)r.scrollIntoView({block:'center'});}
}
// 2026-11-23 사용자: 파일 탭 보기 모드에서 Ctrl+A = 그 파일 본문만 선택(종전 창 전체 선택). 선택한 채 Ctrl+C = 파일 원문 그대로 복사(줄 번호, 칸 구분 제외)
//   대상 탭 SEL_T = 마지막으로 누른 파일 탭 또는 링크로 연 탭. 입력칸, 편집 모드(textarea)는 브라우저 기본 동작
//   2026-11-23 R4: Log 탭의 로그 창(#log, #felog, #belog = .logbody)도 같은 대상. SEL_L = 마지막으로 누른 로그 창, 그 창 글만 선택
let SEL_T=null,SEL_L=null;
function selVisible(T){return !!(T&&T.pane&&T.pane.style.display!=='none'&&T.pane.isConnected&&!T.editing);}
document.addEventListener('pointerdown',e=>{const t=e.target;const p=t.closest&&t.closest('.dtab');SEL_T=p?Object.values(TABS).find(x=>x.pane===p)||null:null;
  SEL_L=(!p&&t.closest)?t.closest('.logbody'):null;},true);
function selFile(){if(kitSelVisible(SEL_L)){kitSelRange(SEL_L);return true;}
  const T=SEL_T;if(!selVisible(T))return false;const c=T.pane.querySelector('.dtc');if(!c)return false;
  const s=kitSelRange(c);T.allLen=s.toString().length;return true;}
// 2026-11-23 VS Code 웹뷰: Ctrl+A 는 페이지가 막아도 본체로 넘어가 본체가 전체 선택 명령을 부른다(VS Code pre/index.html handleInnerKeydown, forwardKeyEvent).
//   본체가 마지막 입력칸으로 포커스를 되돌린 뒤 부르므로 대상 판단은 SEL_L(마지막으로 누른 로그 창), SEL_T(마지막으로 누른 파일 탭, 링크로 연 탭)로 함
//   2026-11-26 개선안 20261126164322_SELF: 키 처리와 명령 가로채기 = webview-kit.js kitSelAll
kitSelAll(selFile);
document.addEventListener('copy',e=>{
  const T=Object.values(TABS).find(x=>selVisible(x));if(!T||!T.text)return; // 원문 복사 = 지금 선택이 본문 전체(Ctrl+A 때 길이)와 같을 때만
  const s=window.getSelection();const c=T.pane.querySelector('.dtc');if(!s||!s.rangeCount||!c||!T.allLen||s.toString().length!==T.allLen)return;
  const rg=s.getRangeAt(0);if(!(rg.commonAncestorContainer===c||c.contains(rg.commonAncestorContainer)))return;
  e.preventDefault();e.clipboardData.setData('text/plain',T.text);
});
${flow.RUN_LOCK_JS}
function bindTabContent(T){
  const c=T.pane.querySelector('.dtc');
  c.querySelectorAll('a[data-open]').forEach(a=>a.onclick=ev=>{ev.preventDefault();vscode.postMessage({type:'tab:open',file:a.dataset.open});});
  c.querySelectorAll('a[data-ext]').forEach(a=>a.onclick=ev=>{ev.preventDefault();vscode.postMessage({type:'tab:ext',url:a.dataset.ext});});
  // 2026-12-02 R282(개선안 20261201010418_SELF): href 없는 링크를 Enter, Space 로 엶
  c.querySelectorAll('a[data-open],a[data-ext]').forEach(a=>a.onkeydown=ev=>{if(ev.target!==a||(ev.key!=='Enter'&&ev.key!==' '))return;ev.preventDefault();if(!ev.repeat)a.click();});
  const f=c.querySelector('.csvf');if(f){f.oninput=()=>{const q=f.value.toLowerCase();c.querySelectorAll('table.csvt tbody tr').forEach(tr=>{tr.style.display=!q||tr.textContent.toLowerCase().includes(q)?'':'none';});};}
  const da=c.querySelector('.diffall');if(da){da.onchange=()=>c.querySelector('.diffw').classList.toggle('all',da.checked);}
  c.querySelectorAll('[data-action]').forEach(el=>el.onclick=ev=>{ev.preventDefault();const q={type:'tab:action',key:T.key,action:el.dataset.action,data:Object.assign({},el.dataset)};if(q.action==='run')rlSend(el,q);else vscode.postMessage(q);});
  rlPaint();
}
function toggleEdit(T){
  const pane=T.pane;const ta=pane.querySelector('.dte');const c=pane.querySelector('.dtc');
  T.editing=!T.editing;
  if(T.editing){ta.value=T.text;ta.style.display='';c.style.display='none';pane.querySelector('.dt-save').style.display='';pane.querySelector('.dt-edit').textContent='👁 '+UI_TB.view;}
  else{ta.style.display='none';c.style.display='';pane.querySelector('.dt-save').style.display='none';pane.querySelector('.dt-edit').textContent='✏️ '+UI_TB.edit;}
}
// 1.9.8: FLOW 탭을 닫으면 #flow 요소(탭 안으로 옮겨 둔 것)를 #top 으로 되돌린다 — pane 과 함께 제거되면 $('flow') 가 null 이 되어
//   showDynTab 이 예외로 죽고, 이후 모든 동적 탭이 '버튼만 생기고 내용은 안 보이는' 상태가 됐다(사용자 신고 2026-10-21).
// FLOW 탭: 기존 #flow 요소를 탭 안으로 옮겨 flow 메시지·bindFlow 가 그대로 동작. 메뉴(flowtab)와 Log 오른쪽 FLOW 단추(#flowGo, 2026-12-07)가 같이 씀
function flowTabUI(m){m=m||{};
  if(!TABS['flow']){openTabUI({key:'flow',title:m.title||'📊 FLOW',sub:m.sub||'FLOW: 화면별 단계 진척(파싱→…→E2E 4단계)',path:'',kind:'flow',html:'',editable:false,canEditor:false});const T=TABS['flow'];const c=T.pane.querySelector('.dtc');const fl=$('flow');fl.style.display='';c.appendChild(fl);T.pane.querySelector('.dt-os').style.display='none';T.pane.querySelector('.dt-reload').onclick=()=>vscode.postMessage(Object.assign({type:'flow:refresh',filter:''},st()));}
  showTab('t:flow');}
if($('flowGo'))$('flowGo').onclick=()=>flowTabUI();
function closeTab(key){const T=TABS[key];if(!T)return;const active=T.btn.classList.contains('on');if(key==='flow'){const fl=$('flow');if(fl){fl.style.display='none';$('top').appendChild(fl);}if($('flowGo'))$('flowGo').hidden=false;}T.btn.remove();T.pane.remove();delete TABS[key];if(T.kind==='html')vscode.postMessage({type:'tab:closed',key:key});if(active)showTab('chat');}
function showDynTab(t){
  const key=t.slice(2);
  document.querySelectorAll('.dtab').forEach(d=>d.style.display='none');
  // 1.9.8: 요소가 없어도 죽지 않게 + 탭 안에 들어가 있는 #flow 는 숨기지 않는다(FLOW 탭 내용이 비던 원인)
  ['logs','chat','status','flow','history'].forEach(id=>{const e=$(id);if(!e)return;if(id==='flow'&&e.closest('.dtab'))return;e.style.display='none';});
  const T=TABS[key];if(T)T.pane.style.display='flex';
  document.querySelectorAll('.rtabs .rtb').forEach(x=>x.classList.toggle('on',x.dataset.t===t));
}

// 개선안 20261201003853_SELF: 다시 그린 뒤 초점 되돌림. 같은 순번의 ✕, 없으면 마지막 ✕, 첨부가 없으면 입력칸. 초점이 상자 밖이거나 창에 초점이 없으면 옮기지 않음
function renderAttached(files){
  const box=$('attached');const a=document.activeElement;const n=a&&a!==box&&box.contains(a)&&document.hasFocus()?[...box.querySelectorAll('button.x')].indexOf(a):-1;box.innerHTML='';
  files.forEach((f,i)=>{const c=document.createElement('span');c.className='chip';c.innerHTML='';
    const em=document.createElement('span');em.textContent=f.isImage?'🖼️':'📄';c.appendChild(em);
    const nm=document.createElement('span');nm.textContent=f.name;nm.title=f.path;c.appendChild(nm);
    const x=document.createElement('button');x.type='button';x.className='x';x.textContent='✕';x.title='제거';x.setAttribute('aria-label',f.name+' 제거');x.onclick=()=>vscode.postMessage({type:'removeAttached',idx:i});c.appendChild(x);
    box.appendChild(c);
  });
  if(n>=0){const xs=box.querySelectorAll('button.x');(xs[n]||xs[xs.length-1]||$('t')).focus();}
}

function bindStatus(){
  document.querySelectorAll('#status .stp[data-task]').forEach(e=>e.onclick=()=>{if(e.dataset.task)vscode.postMessage(Object.assign({type:'task',task:e.dataset.task},st()));});
  document.querySelectorAll('#status a[data-f]').forEach(a=>a.onclick=()=>vscode.postMessage({type:'show',file:a.dataset.f}));
  document.querySelectorAll('#status a[data-open]').forEach(a=>a.onclick=()=>vscode.postMessage({type:'openExternal',file:a.dataset.open}));
  document.querySelectorAll('#status a[data-hist]').forEach(a=>a.onclick=()=>{HSEL=true;showTab('hist');vscode.postMessage({type:'history:refresh',view:'rev',mode:'date',sel:a.dataset.hist});});
  // 2026-12-01 R282(개선안 20261130104054_SELF): Tab 으로 고른 단계, 링크를 Enter, Space 로 엶. 누르고 있으면 1번
  document.querySelectorAll('#status .stp[data-task],#status a.chip,#status a[data-hist]').forEach(e=>e.onkeydown=ev=>{if(ev.target!==e||(ev.key!=='Enter'&&ev.key!==' '))return;ev.preventDefault();if(!ev.repeat)e.click();});
}
// 개선안 20261204134509_SELF(R319): Status 단계(CheckList 포함), 작업 재개 단추 잠금. 누름을 먼저 받아(capture) 잠그고 잠긴 동안 다시 누르면 요청을 보내지 않음. 실행이 끝나거나 중복, 취소로 돌아오면 확장이 startDone 을 보내 풂
//   누르는 중 button 을 disabled 로 바꾸면 그 누름의 onclick 이 불리지 않아 표시는 다음 차례에 바꿈. 다시 그려도 잠금 표시 유지(MutationObserver)
const SLK=new Set(),SL_Q='#status .stp[data-task],#resumeBar [data-rr]';
function slKey(e){return e.dataset.rr?'resumeRun|'+e.dataset.rr:e.dataset.task?'task|'+e.dataset.task+'|'+String(CUR_ID||'').toUpperCase():'';}
function slPaint(){document.querySelectorAll(SL_Q).forEach(e=>{const on=SLK.has(slKey(e));if(e.tagName==='BUTTON')e.disabled=on;e.setAttribute('aria-disabled',on?'true':'false');});}
function slDone(k){if(SLK.delete(k))slPaint();}
document.addEventListener('click',ev=>{const e=ev.target&&ev.target.closest?ev.target.closest(SL_Q):null;const k=e?slKey(e):'';if(!k)return;if(SLK.has(k)){ev.preventDefault();ev.stopImmediatePropagation();return;}SLK.add(k);setTimeout(slPaint,0);},true);
try{['status','resumeBar'].forEach(i=>{const b=$(i);if(b)new MutationObserver(()=>{if(SLK.size)slPaint();}).observe(b,{childList:true,subtree:true});});}catch(_){}
// R282: 다시 그린 뒤 초점 되돌림. 기준 = 태그, id, 첫 class, data-* 값. 같은 요소가 여럿이면 같은 순번. 초점이 상자 밖이거나 창에 초점이 없으면 옮기지 않음
function kfKey(e){return [e.tagName,e.id,(e.getAttribute('class')||'').split(' ')[0]].concat(['task','f','open','hist','dir','id','file','act','hsrc','wb'].map(k=>e.dataset[k]||'')).join('|');}
function kfDraw(box,html,bind){
  const a=document.activeElement;let k='',n=0,s=null;
  if(a&&a!==box&&box.contains(a)&&document.hasFocus()){k=kfKey(a);n=[...box.querySelectorAll(a.tagName)].filter(x=>kfKey(x)===k).indexOf(a);if(a.tagName==='INPUT'&&a.selectionStart!=null)s=[a.selectionStart,a.selectionEnd];}
  box.innerHTML=html;bind();if(!k)return;
  const m=[...box.querySelectorAll(a.tagName)].filter(x=>kfKey(x)===k);const t=m[n]||m[0];if(!t)return;
  t.focus();if(s)t.setSelectionRange(s[0],s[1]);
}
function bindFlow(){
  document.querySelectorAll('#flow td.fc').forEach(td=>td.onclick=()=>rlSend(td,{type:'flow:task',task:td.dataset.task,id:td.dataset.id}));
  document.querySelectorAll('#flow .fbtn[data-act]').forEach(b=>b.onclick=()=>rlSend(b,{type:'flow:'+b.dataset.act,id:b.dataset.id}));
  rlPaint();
  const ff=document.getElementById('flow-f');if(ff)ff.addEventListener('keydown',e=>{if(e.key==='Enter')vscode.postMessage({type:'flow:refresh',filter:e.target.value});});
  const frf=document.getElementById('flow-rf');if(frf)frf.onclick=()=>vscode.postMessage({type:'flow:refresh',filter:(document.getElementById('flow-f')||{}).value||''});
}
function bindHist(view){
  const v=view==='task'?'task':'rev'; const R=$(v==='task'?'thist':'hist'); if(!R)return;
  const hMode=()=>R.querySelector('.hist-top')?.dataset.mode||'date'; const hSrc=()=>R.querySelector('[data-hsrc].on')?.dataset.hsrc||'all';
  if(histCur()===(v==='task'?'thist':'hist'))hmSet(hMode());
  R.querySelectorAll('[data-hsrc]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'history:refresh',view:v,mode:hMode(),src:b.dataset.hsrc,sel:''}));
  R.querySelectorAll('.hit').forEach(e=>e.onclick=()=>vscode.postMessage({type:'history:select',view:v,dir:e.dataset.dir,mode:hMode(),src:hSrc()}));
  R.querySelectorAll('.hf').forEach(e=>e.onclick=ev=>{if(ev.target.classList.contains('hlive'))return;vscode.postMessage({type:'history:diff',dir:e.dataset.dir,file:e.dataset.file});});
  R.querySelectorAll('.hlive').forEach(b=>b.onclick=ev=>{ev.stopPropagation();vscode.postMessage({type:'history:diffLive',dir:b.dataset.dir,file:b.dataset.file});});
  R.querySelectorAll('.hit,.hf').forEach(e=>e.onkeydown=ev=>{if(ev.target!==e||(ev.key!=='Enter'&&ev.key!==' '))return;ev.preventDefault();e.click();}); // 2026-11-28 개선안 20261128200412_VISION: Tab 으로 고른 History 행을 Enter, Space 로 엶
  const od=R.querySelector('#hist-od');if(od)od.onclick=()=>vscode.postMessage({type:'openExternal',file:od.dataset.dir});
  R.querySelectorAll('.hist-log').forEach(b=>b.onclick=()=>vscode.postMessage({type:'history:replay',file:b.dataset.file,dir:b.dataset.dir}));
  R.querySelectorAll('.hist-rec').forEach(b=>b.onclick=()=>vscode.postMessage({type:'history:console',dir:b.dataset.dir}));
  R.querySelectorAll('pre.hcon').forEach(x=>{x.scrollTop=x.scrollHeight;});
  const del=R.querySelector('#hist-del');if(del)del.onclick=()=>vscode.postMessage({type:'history:delete',view:v,dir:del.dataset.dir,mode:hMode(),src:hSrc()});
  // 2026-11-17 사용자: Revision · Task History 검색 — 띄어쓰기로 나눈 단어가 모두 들어간 행만(대소문자 무시). 검색어는 탭별로 기억해 새로고침·선택 후 다시 그려도 유지
  const q=R.querySelector('.hq');if(q){q.value=HQ[v]||'';q.oninput=()=>{HQ[v]=q.value;histFilter(R,q.value);};q.onkeydown=e=>{if(e.key==='Escape'){q.value='';HQ[v]='';histFilter(R,'');}};histFilter(R,q.value);}
}
const HQ={rev:'',task:''};
function histFilter(R,text){
  const terms=String(text||'').toLowerCase().split(/\\s+/).filter(Boolean);let shown=0,total=0;histOwnPaint();const own=histOwnId();const fl=!!(terms.length||own);
  R.querySelectorAll('.hist-l details').forEach(d=>{let n=0;const rows=d.querySelectorAll('.hit');
    rows.forEach(r=>{const ok=(!own||r.dataset.id===own)&&(!terms.length||terms.every(t=>(r.dataset.s||'').includes(t)));r.style.display=ok?'':'none';if(ok)n++;});
    total+=rows.length;shown+=n;d.style.display=n||!fl?'':'none';
    const c=d.querySelector(':scope > summary > .n');if(c)c.textContent=fl?'('+n+'/'+rows.length+')':'('+rows.length+')';
    if(terms.length&&n)d.open=true;});
  const hn=R.querySelector('.hqn');if(hn)hn.textContent=fl?shown+'/'+total+'건':'';
  const L=R.querySelector('.hist-l');if(L){let e=L.querySelector('.hist-none');const need=fl&&total>0&&!shown;if(need&&!e){e=document.createElement('div');e.className='hint hist-none';L.appendChild(e);}if(e){e.hidden=!need;if(need)e.textContent=own?(UI_KO?own+' 이력 없음. 위 🎯 단추를 누르면 전체 이력이 나옵니다.':'No history for '+own+'. Use the 🎯 button to see all.'):(UI_KO?'검색 결과 없음':'No match');}}
}
bindStatus();

const procs={};
window.addEventListener('message',e=>{const m=e.data;vmAlive(m);if(m&&m.type==='hb')return;if(m&&m.type==='ctxUse'){ctxPie(m);return;}
 if(m.type==='out'){if(m.stream==='task')flowOut(m.text);taskToChat(m);const box=$(m.stream==='be'?'belog':m.stream==='fe'?'felog':'log');logMark(box.id);const stick=box.scrollHeight-box.scrollTop-box.clientHeight<40;const d=document.createElement('span');if(m.cls)d.className=m.cls;d.textContent=m.text;box.appendChild(d);while(box.childNodes.length>4000)box.removeChild(box.firstChild);if(stick)box.scrollTop=box.scrollHeight;markNew(m.stream==='be'||m.stream==='fe'?'logs':'log');}
 else if(m.type==='vma:replay'){rplSet(!!m.on);}
 else if(m.type==='replay'){const box=$('rplog');if(box){box.textContent='';rpDraw(box,m.lines||[]);}const tb=$('rplogtab');if(tb){tb.style.display='';tb.hidden=false;logTabsFit();}const st=$('rplogst');if(st)st.textContent=m.title||'';if(FREE){rpInHist(m.title);}else{showTab('logs');logShow('rplog');}}
 else if(m.type==='server'){const st=$(m.name&&/BE/i.test(m.name)?'belogst':'felogst');if(st)st.textContent=m.state==='stopped'?'⏹ 종료됨':(m.ok?'✅ 기동 완료 ':'✖ 실패 ')+(m.sec!=null?m.sec+'s':'');}
 else if(m.type==='html'){addHtmlView(m);}
 else if(m.type==='project'){const h=$('projHead');if(h)h.textContent='프로젝트: '+(m.name||m.id||'');Object.keys(TABS).forEach(closeTab);if('screenId' in m){CUR_ID=String(m.screenId||'').toUpperCase();$('idTxt').textContent=(CUR_ID||UI_NOID);histOwnApply();vscode.postMessage(Object.assign({type:'status'},st()));}}
 else if(m.type==='chat'){
   const stick=chatStick();
   if(m.role==='user'){newRun(String(m.text),m.ms);}
   else if(m.role==='assistant'){if(m.parent&&RUN&&RUN.cc){} /* 하위 에이전트 글은 Agent 결과(OUT)로 보임 */else if(RUN&&!RUN.done)addText(String(m.text),m.enFolded?{inj:m.enInj!==false}:null);else{lateHost().appendChild(m.enFolded?enFoldEl(String(m.text),m.enInj!==false):mdEl('m assistant',String(m.text)));}}
   else if(m.role==='tool'){if(RUN&&!RUN.done)addTool(m);else{const d=document.createElement('details');d.className='m tool';const sm=document.createElement('summary');sm.textContent='🔧 '+(m.brief||firstLine(m.text));d.appendChild(sm);const b=document.createElement('div');b.className='mb';b.textContent=m.text;d.appendChild(b);lateHost().appendChild(d);}}
   else if(m.role==='result'){if(RUN&&!RUN.done)addResult(String(m.text),m);else{const d=document.createElement('details');d.className='m result';const sm=document.createElement('summary');sm.textContent='↳ '+firstLine(m.text).slice(0,160);d.appendChild(sm);const b=document.createElement('div');b.className='mb';b.textContent=m.text;d.appendChild(b);lateHost().appendChild(d);}}
   else if(m.role==='thinking'){if(RUN&&!RUN.done&&RUN.cc)ccThink(RUN,m);}
   else if(m.role==='cc'){if(RUN&&!RUN.done&&RUN.cc)ccEvent(RUN,m);} /* 2026-12-03 Claude Code 방식 전용 사건(종전 방식은 표시 안 함) */ /* 2026-12-03 Thought for Ns(종전 방식은 표시 안 함) */
   else if(m.inject&&RUN&&!RUN.done&&RUN.cc){ccInject(RUN,String(m.inject));}
   else if(m.detail){addMetaDetail(String(m.text),String(m.detail));}
   else {addMeta(String(m.text));}
   chatScroll(stick||m.role==='user');
   markNew('chat');
 }
 else if(m.type==='fb'){const stick=chatStick();let go=null;if(m.state==='start')flowStart(m);else if(m.state==='add')flowAdd(m);else if(m.state==='sub')flowSub(m);else if(m.state==='step')go=flowStep(m);else if(m.state==='end'){flowEnd(m);if(!FLOW||FLOW.done)chatPin=null;}if(!(stick&&go&&chatReveal(go)))chatScroll(stick||m.state==='start');markNew('chat');}
 else if(m.type==='todos'){const stick=chatStick();const go=RUN&&!RUN.done?applyTodos(m.items||[]):null;if(!(stick&&go&&chatReveal(go)))chatScroll(stick);markNew('chat');}
 else if(m.type==='run'){const stick=chatStick();if(m.state==='done')endRun(m.text||'',m.ok!==false,m.ms);else if(m.state==='pending')pendRun(m.text||'');chatUnpin();chatScroll(stick);markNew('chat');}
 else if(m.type==='tab'){
   if(m.kind==='flow')flowTabUI(m); else openTabUI(m);
 }
 else if(m.type==='routineOpts'){if(m.data)tfOpts=m.data;tfBusy=!!m.busy;tfErr=m.err||'';if(tfItem)tfRender();}
 else if(m.type==='pickData'){const ok=m.tree&&m.tree.length;if(ok)tpCache=Object.assign({},m,{busy:false});if(tpEl)tpSet(ok||!tpCache?m:Object.assign({},tpCache,{err:m.err,busy:m.busy}));}
 else if(m.type==='prefill'){const ta=$('t');ta.value=m.text||'';taFit(ta);showTab('chat');ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);ta.scrollTop=ta.scrollHeight;}
 else if(m.type==='status'){kfDraw($('status'),m.html,bindStatus);}
 else if(m.type==='runDone'){rlDone(m.lock);}
 else if(m.type==='startDone'){slDone(m.lock);}
 else if(m.type==='flow'){kfDraw($('flow'),m.html,bindFlow);}
 else if(m.type==='history'){kfDraw($(m.view==='task'?'thist':'hist'),m.html,()=>bindHist(m.view));}
 else if(m.type==='session'){$('sess').textContent=m.id?(UI_SESS+m.id.slice(0,8)):UI_NOSESS;}
 else if(m.type==='clearView'){if($('clear').onclick)$('clear').onclick();} // 2026-12-08 사용자 '새 세션 진행 시 지우기도 같이': 긴 대화 넘겨주기, 긴 대화 지우기 = 창을 새 세션으로 바꿀 때 지우기 단추와 같이 비움
 else if(m.type==='workMode'){const s=$('wmode');if(s){if(m.code)s.value=m.code;s.disabled=false;}}
 else if(m.type==='model'){const el=$('modelName');if(el){el.textContent=mShort(m.name||'');el.title=m.name||'';}if(m.name)addModelOpt(m.name,mShort(m.name));syncModelInfo();}
 else if(m.type==='showTab'){if(m.auto)markNew(m.tab);else showTab(m.tab);}
 else if(m.type==='setMode'){if(m.mode&&$('mode')){$('mode').value=m.mode;$('pbox').dataset.mode=m.mode;}}
 else if(m.type==='setModel'){if(m.id||m.def){addModelOpt(m.id,mShort(m.id));$('model').value=m.id;CUR_MODEL=m.id;save();syncModelInfo();}}
 else if(m.type==='proc'){if(m.state==='start')procs[m.id]=m.label;else delete procs[m.id];}
 else if(m.type==='busy'){
   const on=m.procs>0||m.claude||!!m.bg||!!m.job||!!m.chain;
   const b=$('busy');b.classList.toggle('on',on);$('pbox').classList.toggle('busy',on);if(typeof dpRun==='function')dpRun(on);
   const lbl=b.querySelector('.label');
   /* 2026-12-04 사용자 지시 'AI Agent 응답 중 글자 제거': 이중 진자 그림만 보임. 글자는 마우스를 올렸을 때 풍선에만 */
   if(on){const parts=[];if(m.chain)parts.push(chainText(m.chain));if(m.bg)parts.push('AI 백그라운드 작업 계속(프롬프트 바로 입력 가능)');if(m.procs>0||m.job)parts.push((m.labels||[]).join(', ')||(m.procs+'개 실행'));lbl.textContent=parts.join(' · ');b.title=(m.claude?['AI Agent 응답 중']:[]).concat(parts).join(' · ');}
   if(typeof dpSeat==='function')dpSeat(!!m.claude); /* 2026-12-03 Claude Code 방식 = 실행 아래 진행 줄이 대신함. R429 = 진행 줄이 없으면 Console 맨 아래 진자 1곳만(t_webview_syntax.js 가 이 코드만 떼어 실행해 typeof 확인) */
 }
 else if(m.type==='pq'){renderPQ(m.items||[],!!m.chain);}
 else if(m.type==='claude'){$('pbox').classList.toggle('resp',m.state==='start');if(m.state==='end'&&RUN&&!RUN.done&&m.by)RUN.intr=true;if(m.state==='end'&&RUN&&!RUN.done)endRun(null,m.code===0?true:(m.code==null?null:false),m.ms);}
 else if(m.type==='resumeInfo'){var rb=document.getElementById('resumeBar');var it=(m.items||[]);if(m.screen)vscode.postMessage({type:'orch:uiStat',tab:'wbResume',screen:m.screen,received:it.length,runIds:it.map(function(v){return v.runId;})});if(!it.length){rb.hidden=true;rb.innerHTML='';}else{var x=it[0];var esc2=function(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};rb.hidden=false;rb.innerHTML='<span class="rs-t">↻ <b>'+esc2(x.label)+'</b> · '+esc2(x.screen)+' <span class="rs-m">'+esc2(x.at)+' 창 다시 로드로 끊김 · '+esc2(x.what||(x.from+'/'+x.of+' 단계부터'))+(x.job?' · VMW '+esc2(x.job):'')+(it.length>1?' · 외 '+(it.length-1)+'건':'')+'</span></span><button class="rs-go" data-rr="'+esc2(x.runId)+'" title="'+(x.restart?'끊긴 단계를 처음부터 다시 실행(이 단계는 단계 안 재개 미지원 · 앞 단계는 이전 결과 사용)':'끊긴 지점부터 이어서 실행(앞 단계는 이전 결과 사용)')+'">'+(x.restart?'작업 재시작':'작업 재개')+'</button><button data-rd="'+esc2(x.runId)+'" title="이 중단 기록을 지움. 다시 재개할 수 없음">삭제</button>';rb.querySelector('[data-rr]').onclick=function(){vscode.postMessage({type:'resumeRun',runId:x.runId});rb.hidden=true;};rb.querySelector('[data-rd]').onclick=function(){vscode.postMessage({type:'resumeDrop',runId:x.runId});};}}
 else if(m.type==='freeBatchSent'){$('t').value='';taFit($('t'));const d=el('div','m meta');const a=el('a','fvmo',UI_KO?'VMO 상황판 BATCH JOB 열기':'Open VMO BATCH JOB board');a.href='#';a.onclick=e=>{e.preventDefault();vscode.postMessage({type:'free:vmo'});};d.appendChild(a);lateHost().appendChild(d);} /* 2026-12-03 VMA Status 삭제 → 요청 뒤 VMO 링크 */
 else if(m.type==='sugg:rec'){suggAi(m);}
 else if(m.type==='freeTitle'){const b=$('freeName');if(b){b.textContent=m.full||'';b.dataset.t=m.name||'';b.title=(m.by==='user'?'사용자가 정한 이름':m.by==='ai'?'첫 프롬프트로 붙인 이름':m.by==='quick'?'첫 프롬프트 앞부분(이름 만드는 중)':'')+(m.by?'. ':'')+'눌러서 이름 바꾸기. Enter 저장, Esc 취소';}}
 else if(m.type==='setId'&&FREE){}
 else if(m.type==='setId'){CUR_ID=(m.id||'').toUpperCase();$('idTxt').textContent=(CUR_ID||UI_NOID);histOwnApply();vscode.postMessage(Object.assign({type:'state'},st()));vscode.postMessage(Object.assign({type:'status'},st()));}
 else if(m.type==='attached'){renderAttached(m.files||[]);}
});
</script></body></html>`;
}

// ── 1.6: 화면 ID 확정 유틸 (needsId quick 실행 전 반드시 호출) ──
//   사용자 지시: 묵시적 재사용 금지 — 항상 QuickPick 으로 명시 확인. "유지" 를 누를 때만 재사용.
async function pickFromAsisList(p, curId) {
  const script = path.join(p.root, 'tools', 'DbConn', 'list_asis_programs.py');
  if (!fs.existsSync(script)) {
    vscode.window.showWarningMessage('tools/DbConn/list_asis_programs.py 가 없어 목록 조회를 할 수 없습니다. ID 를 직접 입력하세요.');
    return null;
  }
  const data = await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: 'AS-IS DB 프로그램 목록 조회 중 (.env.asis)', cancellable: false },
    () => new Promise(res => {
      let buf = '';
      const child = cp.spawn(p.python || 'python', [script], { cwd: p.root, shell: process.platform === 'win32' });
      child.stdout.on('data', d => buf += d.toString('utf8'));
      child.stderr.on('data', d => buf += d.toString('utf8'));
      child.on('close', () => { try { res(JSON.parse(buf)); } catch { res({ ok: false, reason: (buf || '응답 없음').slice(0, 500) }); } });
      child.on('error', e => res({ ok: false, reason: `python 실행 실패: ${e.message}` }));
    })
  );
  if (!data.ok) { vscode.window.showWarningMessage(`AS-IS DB 조회 실패: ${data.reason || '사유 불명'}. 직접 입력으로 다시 시도하거나 .env.asis 를 확인하세요.`); return null; }
  const items = (data.items || []).map(it => ({
    label: `${it.id}  —  ${it.name || '(이름 없음)'}`,
    description: it.path || '',
    _id: it.id
  }));
  if (!items.length) { vscode.window.showInformationMessage('AS-IS 프로그램 목록이 비어 있습니다.'); return null; }
  const pick = await require('./vm-popup').showQuickPick(items, {
    title: `AS-IS 프로그램 목록 (${items.length.toLocaleString()}건) · TB_FX_ProgramInfo UseYN=Y`,
    placeHolder: '프로그램 ID 또는 이름/경로로 검색' + (curId ? ` · 현재 ID: ${curId}` : ''),
    matchOnDescription: true,
    ignoreFocusOut: true
  });
  return pick ? pick._id : null;
}

async function confirmScreenIdOrPick(wb, curId, actionLabel) {
  const items = [];
  if (curId) items.push({ label: `✅ 현재 ID 유지: ${curId}`, description: '명시적으로 확인 후 그대로 진행', _action: 'keep' });
  items.push({ label: '✏️ 다른 ID 직접 입력', description: '형식: 2~4자 영문 + 2~6자리 숫자 (예: DMF0052, SCP0096)', _action: 'input' });
  items.push({ label: '🔎 AS-IS DB 프로그램 목록에서 선택', description: 'TB_FX_ProgramInfo WHERE UseYN=\'Y\' (.env.asis 접속 필요)', _action: 'list' });
  items.push({ label: '⛔ 취소', description: '이 작업을 실행하지 않음', _action: 'cancel' });
  // 1.9.41(2026-11-05 사용자 "UI ID 미지정 상태에서 최초 UI ID 입력하면 반응하지 않고 한번 더 입력해야 입력됨"):
  //   이 QuickPick 의 입력칸은 '목록 필터' 라서 ID(예 SCP0084)를 바로 치면 맞는 항목이 0개 → Enter 무반응 → ✏️ 를 골라 입력창에 다시 쳐야 했다.
  //   보완: 입력값이 ID 형식이면 맨 위에 '✅ <ID> 로 지정' 항목을 즉시 만들어 Enter 한 번으로 확정한다(기존 4개 선택지는 그대로).
  const ID_RE = /^[A-Z]{2,4}[0-9]{2,6}$/;
  // 2026-12-07 사용자 '당장 UI 선택부터 상단 명령어 입력창 대신 자체 팝업': VM 입력 팝업(vm-popup). 입력칸에 화면 ID 를 치면 맨 위 '✅ <ID> 로 지정' 이 생겨 Enter 한 번으로 확정(1.9.41 동작 유지), 한글 자판도 영문 대문자(id-input)
  const pick = await require('./vm-popup').showQuickPick(items, {
    title: `VMU#${wb.inst} · "${actionLabel}" 실행 전 화면 ID 확정`,
    placeHolder: (curId ? `현재 저장된 ID: ${curId} · ` : '화면 ID 가 설정되지 않았습니다 · ') + '여기에 화면 ID 를 바로 입력하고 Enter(예: SCP0084) 또는 아래에서 선택',
    matchOnDescription: true, ignoreFocusOut: true,
    typed: { re: ID_RE, id: true, label: '✅ {v} 로 지정', desc: '입력한 화면 ID 로 바로 진행', make: v => ({ _action: 'typed', _id: v }) }
  });
  if (!pick || pick._action === 'cancel') return null;
  if (pick._action === 'typed') return pick._id;
  if (pick._action === 'keep') return curId;
  if (pick._action === 'input') {
    const nid = await require('./id-input').askId(vscode, { // 2026-11-23 한글 입력 상태에서도 영문 대문자 ID
      prompt: '화면 ID 입력',
      value: curId || '',
      placeHolder: 'DMF0052',
      ignoreFocusOut: true,
      validateInput: v => v && !/^[A-Z]{2,4}[0-9]{2,6}$/i.test(v.trim()) ? '형식: 2~4자 영문 + 2~6자리 숫자' : null
    });
    if (!nid || !nid.trim()) return null;
    return nid.trim().toUpperCase();
  }
  if (pick._action === 'list') {
    const picked = await pickFromAsisList(wb.api.paths(), curId);
    return picked;
  }
  return null;
}

// ── open: 패널 생성/활성화 ──
// 2026-12-03 사용자 지시 '오픈되어 있는 VMA 창은 리로드 시 리로드 이전 상태로 오픈'
//   창 키와 이름, 세션 저장 · 되살린 창이면 웹뷰가 첫 메시지를 보낸 뒤(준비됨) 저장한 Console 기록을 다시 보내고 이름, 세션을 맞춤
function vmaSaveMeta(wb, patch) { if (!wb || !wb.vmaKey) return; try { require('./vma-restore').saveMeta(wb.api.paths(), wb.vmaKey, Object.assign({ session: wb.claudeSession || '', title: wb.freeTitle || '', by: wb.freeTitleBy || '', id: wb.free || typeof wb.getState !== 'function' ? '' : String((wb.getState() || {}).id || '') }, patch || {})); } catch (e) { require('./orch-errlog').note('workbench', 'vmaSaveMeta', e); } }
/** 긴 대화 알림 대상 VMA, VMU 세션(2026-12-07 사용자 'vma도 포함'). 열린 창이 이어 쓰는 세션만 */
function longVm() { return [...panels].filter(w => w && !w.orch && !w.headless && w.claudeSession).map(w => ({ session: w.claudeSession, win: w.free ? 'VMA' : 'VMU', title: w.free ? (w.freeTitle || '') : (w.titleId || ''), wb: w.inst, busy: !!w.claudeProc })); } // 2026-12-08 busy = 응답 중인 창은 긴 대화 알림에서 뺌
function vmaAttach(wb, panel) {
  vmaSaveMeta(wb); if (!wb._vmaRestore) return;
  const sub = panel.webview.onDidReceiveMessage(() => { try { sub.dispose(); } catch { } vmaReplay(wb, panel); });
}
async function vmaReplay(wb, panel) {
  const vr = require('./vma-restore'); const p = wb.api.paths(); const list = vr.replayList(p, wb.vmaKey, vr.loadMeta(p, wb.vmaKey));
  // 2026-12-04 사용자 지시 '리로드 후 vma 선택하면 scroll 이 한참 되네요. 바로 맨 마지막으로': 복원 앞뒤를 알려 웹뷰가 복원 중 Console 을 가리고 끝에 한 번 맨 아래로 옮김
  try {
    panel.webview.postMessage({ type: 'vma:replay', on: true, n: list.length });
    for (let i = 0; i < list.length; i += 200) { for (const m of list.slice(i, i + 200)) panel.webview.postMessage(m); await new Promise(r => setTimeout(r, 20)); }
    panel.webview.postMessage({ type: 'vma:replay', on: false });
    if (wb.freeTitle) panel.webview.postMessage({ type: 'freeTitle', name: wb.freeTitle, full: freeLabel(wb), by: wb.freeTitleBy || '' });
    panel.webview.postMessage({ type: 'session', id: wb.claudeSession || '' });
    wb.ctxPost(); noteWv('out', wb, { type: 'session' }); // 2026-12-08 사용자 지시 '리로드 시 현재 세션의 컨텍스트 사용율을 즉시': 되살린 창은 세션을 창에 직접 보내 wb.post 의 원그래프 갱신을 거치지 않았음
  } catch { /* 창 닫힘 */ }
  wb._vmaRestore = false;
}
// 개선안 20261214005031_SELF: 새 VMU 창 기록(vmu.open). 파일 열기 출처는 extension.js openPath, vm-settings-panel.js openFile, envOpen 이 global.__vmLastFileOpen 에 남김
//   반환 = 기록할 값 또는 null(VMO 창, VMA 창, 다시 로드로 되살린 창). from = opts.from, 없으면 2초 안의 파일 열기 출처, 그 밖은 빈 값
function vmuOpenEvent(opts, kind, now, last) {
  opts = opts || {}; if (kind !== 'vmu' || opts.panel) return null;
  const lf = last && now - Number(last.ms || 0) >= 0 && now - Number(last.ms || 0) <= 2000 ? last : null;
  const from = opts.from ? String(opts.from) : lf ? String(lf.from || '') : '';
  return { from, file: !opts.from && lf ? String(lf.file || '') : '' };
}
function open(api, opts) {
  opts = opts || {};
  const fresh = !!opts.fresh;
  // 2026-11-19 VMO P2: opts.orchestra = VMO 창(1개 · 기능 + BE/FE Log + 감시). 같은 WB 실행기를 쓰되 화면(webview)만 다르고,
  //   Workbench 창 목록(panels)·현재 창(lastWB)·창 번호에는 넣지 않는다. 서버는 server-service.js 가 소유하므로 이 창을 닫아도 서버는 남는다.
  const orch = !!opts.orchestra;
  if (orch && orchWB && orchWB.panel) {
    try { orchWB.panel.reveal(undefined, !!opts.background); if (opts.tab) orchWB.post({ type: 'orchTab', tab: opts.tab }); return orchWB; } catch { orchWB = null; }
  }
  // 2026-12-03 opts.free = 공통 작업 창(WORKBENCH-UI비종속형). 새 창이 아니면 같은 종류의 열린 창(현재 창 먼저)을 앞으로. 일반 Workbench 명령이 공통 작업 창을 앞으로 가져오지 않게 종류를 나눔
  const free = !orch && !!opts.free;
  if (!orch && !fresh) {
    const pick = [lastWB, ...panels].find(w => w && w.panel && panels.has(w) && !!w.free === free);
    if (pick) { try { pick.panel.reveal(); lastWB = pick; return pick; } catch { } }
  }
  const wb = new WB(api);
  if (orch) { instSeq--; wb.inst = 0; wb.orch = true; }
  if (free) wb.free = true;
  // 2026-12-03 사용자 지시 '오픈되어 있는 VMA 창은 리로드 시 리로드 이전 상태로 오픈': 창 키(vmaKey) · 되살린 창(opts.panel)이면 저장한 이름, 대화 세션을 이어받음
  // 2026-12-04 사용자 지시 'VMU 와 VMA 는 쌍둥이. VMA 는 BATCH JOB, 일반 작업, VMU 는 UI 종속 작업이라는 차이만 두고 인터페이스, UI/UX 는 공통': 다시 로드 복원을 VMU 창에도 같게(VMU 는 화면 ID 도 저장, 복원)
  if (!orch) { const vr = require('./vma-restore'); wb.vmaKey = vr.okKey(opts.vmaKey) ? opts.vmaKey : vr.newKey(); wb._vmaRestore = !!opts.panel;
    const mt = opts.panel ? vr.loadMeta(api.paths(), wb.vmaKey) : null; if (mt) { wb.claudeSession = mt.session || null; if (free && mt.title) { wb.freeTitle = String(mt.title); wb.freeTitleBy = String(mt.by || ''); } if (!free && mt.id) wb._restoreId = String(mt.id); } }
  // 1.9.28+: 탭 명칭 = 열린 창 순서의 연속 번호 VM#1·VM#2…(생성 누적 번호 inst 는 상태 키용 — 닫은 창 번호가 비어 #3·#5 로 건너뛰던 결함 2026-10-28)
  // 1.9.31: 화면 ID 지정 후 = VM-<ID> · 같은 ID 창 2개 이상 = VM-<ID>#k — retitle() 이 열기·닫기·ID 변경 때 전 창 재계산
  const renumber = retitle;
  wb.num = panels.size + 1; const title = orch ? 'VMO' : free ? freeName() : `VMU#${wb.num}`;
  const column = orch ? { viewColumn: vscode.ViewColumn.Active, preserveFocus: !!opts.background } : ((fresh || free) && panels.size > 0) ? vscode.ViewColumn.Beside : vscode.ViewColumn.Active;
  // 2026-12-03 VMA 창 = 따로 된 종류(vibeManager.vma) · 다시 로드 때 VS Code 가 되살린 창(opts.panel)을 그대로 씀(extension.js 직렬화 복원)
  const panel = opts.panel || vscode.window.createWebviewPanel(orch ? 'vibeManager.orchestra' : free ? 'vibeManager.vma' : 'vibeManager.workbench', title, column, { enableScripts: true, retainContextWhenHidden: true });
  if (opts.panel) try { panel.webview.options = { enableScripts: true }; } catch { }
  const iconColor = vscode.Uri.file(path.join(api.ctx.extensionPath, 'media', 'vibe-color.svg'));
  const iconMono = vscode.Uri.file(path.join(api.ctx.extensionPath, 'media', 'vibe.svg'));
  try { panel.iconPath = { light: iconMono, dark: iconColor }; } catch { }
  { const iconDone = vscode.Uri.file(path.join(api.ctx.extensionPath, 'media', 'vibe-done.svg')); wb.icons = { base: { light: iconMono, dark: iconColor }, done: { light: iconDone, dark: iconDone } }; } // 2026-12-04 사용자 지시 '완료 표시 = CHECK 대신 로고에 색감을 주어 깜빡이는 효과': 완료 = 초록으로 깜빡이는 로고(media/vibe-done.svg)
  wb.panel = panel; if (orch) orchWB = wb; else { panels.add(wb); lastWB = wb; retitle(); }
  { const ve = vmuOpenEvent(opts, orch ? 'vmo' : free ? 'vma' : 'vmu', Date.now(), global.__vmLastFileOpen); if (ve && orchEv) try { orchEv.emit('vmu.open', { wb: wb.inst, key: wb.vmaKey, id: String((wb.getState() || {}).id || ''), from: ve.from, file: ve.file }); } catch { } } // 개선안 20261214005031_SELF
  // 2026-11-19 VMO P2: 서버 서비스 구독 — BE/FE 출력은 VMO 창에만, 서버 상태(기동·종료)는 전 창에 같은 값으로 보낸다
  const srvName = st => { const s = serverSvc.streamOf(st.port, ''); return s === 'be' ? 'BE' : s === 'fe' ? 'FE' : st.label; }; // 개선안 20261217230703_SELF: 포트 고정 대신 server-service 현재 BE_PORT, FE_PORT
  const isBeFe = st => serverSvc.streamOf(st.port, '') !== 'svc';
  // sync = 상태 맞추기용(창 머리 BE/FE 표시). 알림이 아니다. 종전에는 VMO 창이 이것도 '기동 완료' 알림으로 적어 포트 상태가 바뀔 때마다 BE, FE 알림이 겹쳐 나왔다(2026-11-20 사용자 보고)
  const srvMsg = st => ({ type: 'server', sync: true, name: srvName(st), ok: st.state !== 'down', state: st.state === 'down' ? 'stopped' : undefined, sec: st.bootSec != null ? st.bootSec : undefined });
  // 2026-11-20 사용자 지시: BE · FE Log 켜고 끄기(기본 BE · FE 모두 꺼짐 · 값은 globalState vibeManager.orch.logOn). 꺼 둔 로그는 VMO 창에 보내지 않고 VM 밖 서버 로그 파일도 읽지 않는다
  if (orch) { wb.logOn = Object.assign({ be: false, fe: false }, (api.ctx.globalState && api.ctx.globalState.get(skey(api, 'vibeManager.orch.logOn'))) || {}); try { for (const k of ['be', 'fe']) serverSvc.setLogOn(k, wb.logOn[k]); } catch (ex) { require('./orch-errlog').note('workbench', 'setLogOn', ex); } }
  const unsub = serverSvc.subscribe(m => {
    if (m.type === 'out') { if (orch && !((m.stream === 'be' || m.stream === 'fe') && wb.logOn && !wb.logOn[m.stream])) wb.post(m); return; }
    if (m.type === 'serverState') { if (orch) wb.post(m); for (const st of m.states) if (isBeFe(st)) wb.post(srvMsg(st)); return; }
    wb.post(m);
  });
  wb.syncServers = () => { try { const sts = serverSvc.stateList(); for (const st of sts) if (isBeFe(st)) wb.post(srvMsg(st)); if (orch) wb.post({ type: 'serverState', states: sts }); } catch { } };
  { const hbT = setInterval(() => { try { if (panel.visible) panel.webview.postMessage({ type: 'hb' }); } catch { } }, 1000); panel.onDidDispose(() => clearInterval(hbT)); } // 2026-12-10 사용자 지시 'VM 멈춤 표시(A)': 1초마다 살아 있음 신호. 확장이 멈추면 이 신호가 끊겨 화면 띠가 뜸
  panel.onDidDispose(() => { try { unsub(); } catch { } require('./vm-popup').detach(panel); if (orch) { if (orchWB === wb) orchWB = null; endRun(runIdOf(wb), { wb, by: '창 닫기', why: 'panel.dispose' }); return; } panels.delete(wb); endRun(runIdOf(wb), { wb, by: '창 닫기', why: 'panel.dispose' }); if (lastWB === wb) lastWB = [...panels][0] || null; renumber(); });
  // 1.9.28+: 여러 Workbench 창을 열면 명령(사이드바·빠른 실행·열기)이 '마지막에 만든 창' 으로 가던 결함 — 사용자가 보고 있는(활성) 창을 lastWB 로 따라간다(2026-10-28)
  panel.onDidChangeViewState(e => { try { if (e.webviewPanel.active && panels.has(wb)) lastWB = wb; if (e.webviewPanel.active && vscode.window.state.focused) doneClear(wb); } catch { } }); doneFocusWatch();

  if (wb._restoreId) { wb._mirrorFile = new Set([wb._restoreId.toUpperCase()]); wb.setState(Object.assign(wb.getState(), { id: wb._restoreId })); } // 되살린 VMU 창 = 저장한 화면 ID. 마지막 VMW 기록은 복원 Console 에 이미 있어 다시 붙이지 않음
  const s = wb.getState();
  panel.webview.html = require('./tiptheme').inject(require('./decide-popup').inject(require('./vm-popup').inject(orch ? orchHtml(api, opts) : html(wb, api.paths(), Object.assign({ steps: api.loadSteps() }, s))))); require('./vm-popup').attach(panel, orch ? 'VMO' : free ? 'VMA' : `VMU#${wb.inst}`); // 2026-12-04 사용자 지시 '사람 승인 필요 시 투명 팝업으로 바로 선택': VMO, VMA, VMU 창에 투명 팝업
  if (!orch) vmaAttach(wb, panel);
  setTimeout(() => wb.syncServers(), 800);
  if (!orch) setTimeout(() => mirrorAttach(wb), 1500); if (!orch) setTimeout(() => wb.postResume(), 2500); // 2026-11-20 작업 재개 띠 // 저장된 화면 ID 로 열린 창 = 그 화면의 업무 작업 내용을 바로 보인다
  if (orch) { // 상황판: 3초마다 현재 상태(실행 중 체인·대기·잠금·부하)를 보낸다. 창이 보일 때만
    const orchState = require('./orch-state'); orchState.init(api.paths());
    // P6: 상단에 AI 검토(CheckList 안 Claude 호출) 켬·끔과 화면 1회 비용 상한을 항상 표시 — harness.json 을 매번 다시 읽는다
    const boardData = () => { const d = orchState.snapshot(); try { d.resume = ledgerView(api.paths(), 'vmo').slice(0, 20).map(r => ({ runId: r.runId, screen: r.screen, label: r.label, from: r.resumeFrom, of: r.steps, at: dfmt.fmtDT(r.interruptedAt || ''), job: r.job || '', wb: r.wb })); } catch { d.resume = []; } /* 2026-11-20 재개 대기 */ try { const hj = require('./vibe-ctx').readHarnessOf(api.paths()); d.ai = { on: hj.llmReview === true, budget: Number(hj.llmReviewBudgetUsd) || 0, kinds: hj.llmReviewKinds || [] }; /* 2026-12-07 사용자 지시 '90% 상한이면 90%상한으로 표기': AI 사용률 상한(orch.aiWeeklyStopPct, aiSessionStopPct)과 지금 멈춤 여부 */ try { const gt = require('./ai-gate'); const cp0 = gt.caps(api.paths()); const L0 = gt.check(api.paths()); d.ai.cap = { weekly: cp0.weekly, session: cp0.session, sessionEff: cp0.sessionEff, text: gt.capText(cp0, true), textEn: gt.capText(cp0, false), stop: !!L0.stop, why: L0.why || '' }; } catch { d.ai.cap = null; } d.mode = workModeLabel(api.paths()); } catch { } try { d.timeline = orchState.timeline(wb.tlMin || 60); } catch (ex) { require('./orch-errlog').note('workbench', 'timeline', ex); } return d; }; // timeline = 상황판 하단 시간별 흐름(2026-11-20)
    const boardErr = new Set(); const postBoard = onlySeen => lagWrap('화면 전송 상황판', () => { try { if (onlySeen && !panel.visible) return; wb.post({ type: 'board', data: boardData() }); } catch (e) { const k = String((e && e.message) || e); if (!boardErr.has(k)) { boardErr.add(k); require('./orch-errlog').note('workbench', 'boardData', e); } } }); // 개선안 20261130212731_SELF: 같은 오류 문구는 창마다 1번만 기록
    const bt = setInterval(() => postBoard(true), 3000);
    let boardSeen = panel.visible; panel.onDidChangeViewState(e => { const v = !!e.webviewPanel.visible; if (v && !boardSeen) postBoard(); boardSeen = v; }); // 창이 다시 보이면 상황판을 바로 1번 보냄
    panel.onDidDispose(() => clearInterval(bt));
    setTimeout(postBoard, 1000);
    // 사건 탭: 감시기(orch-watch.js)가 사건을 만들거나 바꿀 때마다 목록을 다시 보낸다
    const orchWatch = require('./orch-watch');
    wb.postIncidents = fresh => lagWrap('화면 전송 사건', () => { try { const incPick = require('./orch-viewlist').pick('inc', orchWatch.listAll(), 150); try { require('./orch-usercheck').noteSent('inc', incPick.map(x => x.id)); } catch { } /* 개선안 20261202091417_SELF: 보낸 id → U8 누락 종류(cut, time) */ let incPg = null, incCur = ''; try { incPg = require('./orch-improve').get; incCur = require('./orch-agent').status().current || ''; } catch { } /* 개선안 20261214230649_VISION: 반영 대기 판정 재료 */ wb.post({ type: 'incidents', fresh: !!fresh, items: incPick.map(x => Object.assign(incWaitOf(x, incPg, incCur), { viewMs: require('./orch-viewlist').lastMsOf('inc', x) /* 개선안 20261202091416_SELF: 끝나지 않은 사건 전부 + 나머지 최근 활동 150건, 화면 시각 = viewMs */, notice: !!x.notice, id: x.id, at: x.at, lastAt: x.lastAt || '', ms: x.ms || 0, lastMs: x.lastMs || 0, rule: x.rule, ruleName: x.ruleName, title: x.title, screen: x.screen, count: x.count, status: x.status, userAsked: x.userAsked || '' /* R356 */, detail: x.detail, snap: x.snap || '', reverted: !!x.reverted, actions: (x.actions || []).slice(-4) })), needTop: (() => { try { return orchWatch.needUserTop ? orchWatch.needUserTop(5) : []; } catch { return []; } })() /* 2026-11-26 개선안 20261126164446_VISION: 요약 맨 위 사람 확인 줄 */ }); } catch { } });
    // 2026-12-07 토큰 보완 2 긴 대화 알림: 맥락이 harness.json orch.longSessTokens(기본 300000)를 넘은 사람 세션. 1분마다, 창이 보일 때만. 읽기 = 최근 기록 끝 1MB, 비동기
    { let lsBusy = false; const postLong = () => { if (lsBusy || !panel.visible) return; lsBusy = true; require('./orch-longsess').scan({ root: wb.api.paths().root, vibeDir: wb.api.paths().vibeDir, vm: longVm() }).then(items => wb.post({ type: 'longSess', items })).catch(e => require('./orch-errlog').note('workbench', 'longSess', e)).then(() => { lsBusy = false; }); };
      const lsT = setInterval(postLong, 60000); setTimeout(postLong, 4000); panel.onDidDispose(() => clearInterval(lsT)); }
    { const snT = setInterval(() => { try { orchWatch.wakeSnoozed(); } catch (e) { require('./orch-errlog').note('workbench', 'wakeSnoozed', e); } }, 60000); panel.onDidDispose(() => clearInterval(snT)); } // 2026-12-10 보류 1시간 지난 사람 확인 건을 1분마다 깨움(줄에 다시 보임)
    const unW = orchWatch.on((inc, isNew) => { wb.postIncidents(isNew && !inc.notice); if (isNew && inc.notice) wb.post({ type: 'chat', role: 'meta', text: `${inc.title}: ${String(inc.detail || '').split(String.fromCharCode(10)).slice(0, 4).join(', ')}` }); }); // 알림 사건 = 상황판 알림 칸에 1줄
    panel.onDidDispose(() => { try { unW(); } catch { } });
    // 에이전트 탭(P4): 조치 진행 출력과 상태
    const orchAgent = require('./orch-agent');
    const unA = orchAgent.on(m => { wb.post(m); orchDoneMark(wb, m); if (m.kind === 'start' || m.kind === 'end' || m.kind === 'note') wb.post({ type: 'agentStatus', status: orchAgent.status() }); });
    const at = setInterval(() => { try { if (panel.visible) wb.post({ type: 'agentStatus', status: orchAgent.status() }); } catch { } }, 10000);
    panel.onDidDispose(() => { try { unA(); } catch { } clearInterval(at); });
    // 개선안 탭(P5): 승인 대기·반영 결과 목록
    const orchImprove = require('./orch-improve'); let propSeen = -1;
    wb.postProposals = () => lagWrap('화면 전송 개선안', () => { try { const scq = require('./orch-selfcheck'); const vl = require('./orch-viewlist'); const sk = (() => { try { return scq.status().autoSkip; } catch { return null; } })(); /* 개선안 20261201090516_SELF: 자동 반영 대기 사유는 안마다 읽지 않고 1번만 */ const items = vl.pick('prop', orchImprove.listAll(), 100).map(x => { let e = { ok: false }; try { e = scq.autoEligible(x); } catch { } return Object.assign({}, x, { viewMs: vl.lastMsOf('prop', x) /* 개선안 20261202091416_SELF: 화면 시각 = 감지기 시각 */, autoTarget: !!e.ok && /^(pending|apply-failed|approved|applying|superseded)$/.test(x.status) && !x.reason && !x.needsUser, needsApproval: e.ok ? '' : (x.needsApproval || e.why || ''), waitNote: x.waitNote || (e.ok && e.kind === 'code' && x.status === 'pending' && sk ? `자동 반영 대기: ${sk.skipped}${sk.nextAt ? `, 다시 가능 ${dfmt.fmtDT(sk.nextAt)}` : ''}` : '') }); }); try { require('./orch-usercheck').noteSent('prop', items.map(x => x.id)); } catch { } /* 개선안 20261202091417_SELF: 보낸 id → U8 누락 종류 */ const pend = items.filter(x => x.status === 'pending' && !x.autoTarget && !x.auto).length; wb.post({ type: 'proposals', items, meta: orchImprove.meta(), fresh: propSeen >= 0 && pend > propSeen }); propSeen = pend; } catch { } });
    // 2026-12-14: 저장 알림을 1초 동안 모아 목록을 1번만 보냄. 종전엔 저장 1건마다 개선안 전체를 다시 읽어(1건 1.5초) 245건을 잇달아 저장할 때 VM 창이 4~14분 멈춤
    let propT = null; const unP0 = orchImprove.on(() => { if (propT) return; propT = setTimeout(() => { propT = null; wb.postProposals(); }, 1000); }); const unP = () => { clearTimeout(propT); propT = null; unP0(); };
    // 2026-11-20 큰 그림 점검(Overall Review · orch-vision.js): Overview 패널에 마지막 점검, 다음 점검, 적용 여부
    wb.postVision = () => { try { wb.post({ type: 'vision', meta: Object.assign({}, require('./orch-vision').meta(), { history: visionHistory(wb.api.paths()) }) }); } catch (ex) { require('./orch-errlog').note('workbench', 'postVision', ex); } }; // 2026-11-27 09:50 'p is not defined'(창 다시 로드 뒤 첫 호출): 이 위치에 p 없음 → wb.api.paths()
    try { require('./orch-consult').setOnDone(() => wb.postVision()); } catch (ex) { require('./orch-errlog').note('workbench', 'consultOnDone', ex); } // 2026-11-26 자동(주기) 컨설팅이 끝나도 카드 갱신
    wb.postBatch = extra => lagWrap('화면 전송 BATCH JOB', () => { try { const sc = require('./orch-selfcheck'); const bt = require('./orch-batch'); if (!bt.ready()) bt.init({ paths: () => wb.api.paths() }); const ag = require('./orch-agent'); let agent = null; try { const s = ag.status(); const fd = ag.feedList().filter(f => f && f.text).slice(-1)[0]; agent = { busy: !!s.busy, current: s.current || '', queued: s.queued || 0, last: fd ? { at: fd.at || '', text: String(fd.text).slice(0, 160) } : null }; } catch { agent = null; } let awake = null; try { const a = require('./orch-awake').status(); awake = { on: !!a.on, pid: a.pid || 0, why: a.why || '', n: (a.stalls && a.stalls.n) || 0, sec: (a.stalls && a.stalls.sec) || 0 }; } catch { awake = null; } const data = Object.assign(bt.view(sc.batchX()) || {}, { agent, awake }, extra || {}); if (!extra) { const k = JSON.stringify(data); if (k === wb._bjLast) return; wb._bjLast = k; } else wb._bjLast = ''; wb.post({ type: 'batch', data }); } catch (ex) { require('./orch-errlog').note('workbench', 'postBatch', ex); } }); // 2026-11-30 일괄 작업 카드 · 2026-12-16 R595: 5초 주기 전송은 직전 값과 같으면 보내지 않음(_bjLast, orch:ready 때 지움)
    { const bjT = setInterval(() => { try { if (panel.visible) wb.postBatch(); } catch { } }, 5000); panel.onDidDispose(() => clearInterval(bjT)); }
    // 2026-12-08 VMO 역할 담당자(orch-roles.js R9): 상황판 역할 줄, 역할 탭 자료. 바뀌면 0.5초 묶어 보내고, 보이는 동안 5초마다. 허용 출처 밖 스킬 설치는 VM 팝업으로 승인
    { const askedSk = new Set(); let rT = null;
      wb.postRoles = () => lagWrap('화면 전송 역할', () => { try { const v = require('./orch-roles').view(); { const k = JSON.stringify(v); if (k !== wb._rlLast) { wb._rlLast = k; wb.post({ type: 'roles', v }); } } // R595 직전 값과 같으면 보내지 않음
        for (const r of v.roles || []) for (const pd of r.pending || []) { const key = `${r.k}|${pd.pkg}`; if (askedSk.has(key)) continue; askedSk.add(key);
          require('./vm-popup').showQuickPick([{ label: '설치', _a: 'install' }, { label: '거절', _a: 'reject' }, { label: '나중에', _a: '' }], { title: `VMO Role ${r.en}: 허용 출처 밖 스킬 설치 승인`, placeHolder: `${pd.pkg}${pd.installs ? ` (${pd.installs})` : ''} · 받은 스킬 파일은 설치 전에 원장에 남김`, ignoreFocusOut: true })
            .then(pk => { if (!pk || !pk._a) return; const sk = require('./orch-skills'); return Promise.resolve(pk._a === 'install' ? sk.install(r.k, pd.pkg, { approved: true }) : sk.reject(r.k, pd.pkg)).then(x => { if (x && x.error) vscode.window.showInformationMessage(`VibeManager VMO 역할 스킬: ${x.error}`); wb.postRoles(); }); }, ex => require('./orch-errlog').note('workbench', 'roleSkillAsk', ex)); } } catch (ex) { require('./orch-errlog').note('workbench', 'postRoles', ex); } });
      const unR = require('./orch-roles').on(() => { if (rT) return; rT = setTimeout(() => { rT = null; wb.postRoles(); }, 500); });
      const rlT = setInterval(() => { try { if (panel.visible) wb.postRoles(); } catch { } }, 5000); setTimeout(() => wb.postRoles(), 300);
      panel.onDidDispose(() => { clearInterval(rlT); if (rT) clearTimeout(rT); try { unR(); } catch { } }); }
    const unV = require('./orch-vision').on(() => wb.postVision());
    panel.onDidDispose(() => { try { unV(); } catch { } });
    panel.onDidDispose(() => { try { unP(); } catch { } });
    // 2026-11-19 자가진단 · 이력 탭: 점검 결과 · 미확인 원장 · 이력 수집 상태를 보낸다
    try {
      const orchSelf = require('./orch-selfcheck'); const orchHist = require('./orch-history');
      wb.postSelf = extra => { try { const s = orchSelf.status(); try { s.desc = require('./orch-dict').S_DESC; const hf = path.join(api.paths().vibeDir, 'orch', 'selfcheck', 'history.jsonl'); s.hist = fs.readFileSync(hf, 'utf8').split(String.fromCharCode(10)).filter(l => l.trim()).slice(-14).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch { /* 설명·회차 없음 = 상세에 빈칸 */ } /* 2026-11-20 Health C 안: 항목 설명·주기(orch-dict S_DESC)와 최근 14회차 */ const led = orchSelf.ledger() || []; led.sort((a, b) => (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1) || String(b.date).localeCompare(String(a.date))); wb.post(Object.assign({ type: 'selfcheck', status: s, ledger: led.slice(0, 400) }, extra || {})); } catch (ex) { require('./orch-errlog').note('workbench', 'postSelf', ex); } };
      wb.postHist = extra => { try { const s = orchHist.status(); if (s.stats) s.stats = Object.assign({}, s.stats, { byFile: undefined, byDate: undefined, runsLog: undefined }); wb.post(Object.assign({ type: 'history', status: s, weeks: s.stats ? orchHist.weeks() : [] }, extra || {})); } catch (ex) { require('./orch-errlog').note('workbench', 'postHist', ex); } };
      const unS = orchSelf.on(m => { if (m.kind === 'auto') { wb.postSelf(); if (wb.postProposals) wb.postProposals(); return; } if (m.kind === 'progress') wb.postSelf({ progress: m.gate ? `반영 게이트(백그라운드) ${m.id} ${m.name}` : `${m.id} ${m.name}` }); else wb.postSelf({ fresh: !m.gate && m.kind === 'done' && m.summary && m.summary.failItems > 0 }); }); // 2026-12-10 반영 게이트 = 백그라운드(자가진단 탭 새 결과 표시 안 함)
      let histTick = 0; const unH = orchHist.on(m => { if (m.kind === 'progress') { if (Date.now() - histTick < 400) return; histTick = Date.now(); wb.postHist(); } else { wb.postHist({ done: m.kind === 'done' }); if (m.kind === 'done') wb.postSelf(); } });
      panel.onDidDispose(() => { try { unS(); unH(); } catch { } });
    } catch (ex) { require('./orch-errlog').note('workbench', 'selfHistInit', ex); }
  }

  const withCtx = (p, id, text, ctxCheck) => {
    // 자동 컨텍스트: 화면ID 가 있으면 체크 상태와 무관하게 attach
    // 2026-11-22 사용자: 답변의 파일은 링크로(10_RULES_KEEP A-11) · 검증 쿼리 요청은 A-12 순서(SYS0005 11분 39초 중 전체 grep 2건이 4분)
    const linkNote = '답변에서 파일은 [파일명](프로젝트 루트 기준 경로) 링크로 적고 경로를 백틱으로 감싸지 않는다(tools/VibeManager/rules/10_RULES_KEEP.md A-11)';
    const pcQ = projConf(p); const queryNote = '검증 쿼리·진단 SQL 요청은 10_RULES_KEEP.md A-12 순서를 따른다(Doc/tobefacts 자료와 사내 DB 메타 먼저, ' + `${pcQ.feDir || 'FE'}·${pcQ.beDir || 'BE'}` + ' 루트 전체 grep 금지, DB 조회 스크립트는 python -u 와 cx.call_timeout = 60000 으로 실행하고 쿼리별 초 출력, SCM_COM_SQL_LOG 는 log_seq 범위로 먼저 좁힘, 클라우드는 접속 경로 없음)';
    // 2026-11-23 사용자: DMF0082 최종보고 뒤 AS-IS 조회 백그라운드가 남아 '후속 작업 진행 중' 9분 → 보고 전 정리(10_RULES_KEEP H22)
    const bgNote = '최종보고 전에 이번 턴에 띄운 백그라운드 작업을 확인해 보고에 쓰지 않는 것은 멈추고, 멈추지 못하면 보고 첫 줄에 PID·명령을 적는다. 이 요청 결과에 필요한 백그라운드 작업은 끝날 때까지 기다려 최종 보고를 1회만 한다.다른 세션 작업을 지켜보는 감시처럼 이번 턴보다 오래 도는 작업은 run_in_background 로 띄우지 않고 PowerShell Start-Process 로 분리 실행한 뒤 PID 와 로그 경로를 보고한다(10_RULES_KEEP.md H22)';
    // 2026-12-03 공통 작업 창: 화면 문맥 대신 VM 작업 문맥(대상 범위, 룰, 문장 규칙)
    // 개선안 20261217201746_SELF: ' — 참고 후: ' 는 history.js, prompt-panel.js, next-prompt.js, bareQ 가 잘라 읽는 구분 표지라 값은 두고 머리말 문장과 나눔
    const freeHead = () => `[화면 ID 없음 · ${freeName()}] 대상 = VM(tools/VibeManager), VMO, BATCH JOB(.vibe/orch), 도구(tools/) 같은 화면 밖 작업 · 룰: tools/VibeManager/rules/10_RULES_KEEP.md · 문장 규칙(답변과 문서 문장 전부): tools/VibeManager/rules/50_DOC_STYLE.md`;
    if (wb.free) return `${freeHead()} · ${linkNote}${perfNote(text) ? ' · ' + perfNote(text) : ''} · ${bgNote} — 참고 후: ${text}`; // 개선안 20261216043948_SELF: VMA 창도 측정 생성기 안내
    if (!id) return `${linkNote}${perfNote(text) ? ' · ' + perfNote(text) : ''} · ${bgNote} — 참고 후: ${text}`;
    const bits = [`[화면 ${id}]`];
    for (const f of ['GEN_NOTES.md', 'CHECK.md', 'DOD.md', 'PIPELINE.md']) if (fs.existsSync(path.join(p.genDir, id, f))) bits.push(`Doc/gen/${id}/${f}`);
    if (fs.existsSync(path.join(p.outDir, 'screens', id, '__asis-actions__.md'))) bits.push(`AS-IS 액션 대조표: Doc/asisfacts/screens/${id}/__asis-actions__.md`);
    if (fs.existsSync(path.join(p.outDir, 'screens', id))) bits.push(`Doc/asisfacts/screens/${id}/`);
    const vr = valRefOf(p, id); if (vr) bits.push(`VALIDATION 취합(검증 작업 대조 원천): ${vr}`);
    bits.push('룰: tools/VibeManager/rules/10_RULES_KEEP.md');
    bits.push('문장 규칙(답변과 문서 문장 전부): 수식어 금지, 아는 주어 생략, 번역투 금지. tools/VibeManager/rules/50_DOC_STYLE.md'); // 2026-11-13 사용자 상시 지시
    bits.push(linkNote); bits.push(queryNote); const pfN = perfNote(text); if (pfN) bits.push(pfN); bits.push(bgNote); // 개선안 20261209232854_SELF: 조회 속도 개선 요청이면 측정 생성기 안내
    return `${bits.join(' · ')} — 참고 후: ${text}`;
  };

  const onMsg = async m => {
    if (panels.has(wb)) lastWB = wb;  // 1.9.28+: 웹뷰에서 조작한 창이 곧 현재 창
    const p = api.paths(); const id = (m.id || '').toUpperCase();
    try {
      switch (m.type) {
        case 'state': {
          const prev = wb.getState();
          wb.setState(Object.assign({}, prev, { id, permissionMode: m.permissionMode || prev.permissionMode, permVer: 2, model: m.model != null ? m.model : prev.model }));
          if (id) api.ctx.workspaceState.update(skey(api, 'vibeManager.lastId'), id);
          setTimeout(() => wb.postResume(), 300);
          break;
        }
        case 'resumeRun': { // 2026-11-20 작업 재개: VMW 작업이면 그 작업 재개, 아니면 이 창에서 끊긴 단계부터
          const rec = ledgerView(p, 'vmo').find(r => r.runId === m.runId); if (!rec) { vscode.window.showWarningMessage('VibeManager: 재개 기록이 없거나 24시간이 지났습니다'); wb.postResume(); break; }
          if (rec.single) { // 2026-11-20 체인 밖 AI 호출 재개 = 저장한 세션 이어받기 + 재개 문구 · 메뉴였으면 증명·후속 단계까지
            progDel(p, rec.runId, 'resume'); wb.claudeSession = (rec.sub && rec.sub.session) || null; wb.post({ type: 'session', id: wb.claudeSession || '' });
            wb.out('task', `\n↻ 작업 재개: ${resumePlan(p, api, rec).text}\n`, 'warn');
            let rr = await wb.askClaude(p, resumePrompt(rec.prompt || ''), rec.harness !== false, { source: rec.source || 'resume', label: rec.label, menu: rec.menu || '' });
            if (rr && !rr.ok && rr.resumeFail) { wb.claudeSession = null; wb.post({ type: 'session', id: '' }); wb.out('task', '↻ 이전 AI 세션을 이어받지 못함. 새 세션으로 같은 지시를 보냅니다\n', 'warn'); rr = await wb.askClaude(p, resumePrompt(rec.prompt || ''), rec.harness !== false, { source: rec.source || 'resume', label: rec.label, menu: rec.menu || '' }); }
            if (rec.menu && rec.screen) await claudeMenuAfter(wb, p, rec.menu, rr, rec.screen);
            break;
          }
          if (rec.job) { const jrm = require('./job-runner'); const jobsM = require('./jobs'); if (jobsM.dupBlocked(rec.job)) { wb.postResume(); break; } if (!jrm.start(rec.job, '사용자', 'VMU 작업재개 단추')) vscode.window.showWarningMessage(`VibeManager VMW ${rec.job}: 재개할 화면이 없거나 이미 실행 중입니다`); else { jobsM.notifyStart(jrm.get(rec.job), '작업재개'); vscode.commands.executeCommand('vibeManager.openJobs', rec.job).then(() => { }, () => { }); } break; }
          const item = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items || []).find(x => (x.chainId && x.chainId === rec.chainId && x.label === rec.label) || x.label === rec.label);
          if (!item) { vscode.window.showWarningMessage(`VibeManager: 메뉴에 '${rec.label}' 이 없어 재개할 수 없습니다`); break; }
          const chain = item.kind === 'chain' ? item : { label: item.label, chainId: item.flowId || 'menuFlow', steps: item.flow || [] };
          await wb.runChain(p, chain, rec.screen, effectiveHarness(undefined, null, item, rec.screen), { resume: rec }).catch(ex => require('./orch-errlog').note('workbench', 'resumeRun', ex));
          break;
        }
        case 'resumeDrop': { // 2026-11-20 사용자 지시: 삭제 = 기록을 지워 재개할 수 없게. 확인 뒤
          const rec = ledgerView(p, 'vmo').find(r => r.runId === m.runId); if (!rec) { wb.postResume(); break; }
          const a = await vscode.window.showWarningMessage(`중단된 체인 '${rec.label}' · ${rec.screen} 기록을 삭제합니다. 삭제하면 재개할 수 없습니다.`, { modal: true }, '삭제');
          if (a === '삭제') { progDel(p, rec.runId, 'userDrop'); wb.out('task', `🗑 중단 기록 삭제: ${rec.label} · ${rec.screen}\n`, 'warn'); } wb.postResume();
          break;
        }
        case 'pickTask': { // 2026-12-04 VMA 작업 고르기 → 같은 날 사용자 지시 '버튼 하단 POPUP 으로 대분류 → 중분류 → 상세(상단 고르기는 어려움)'
          //   POPUP 은 웹뷰가 그림(tpOpen). 여기는 목록 자료(task-pick.js pickData)만 보냄. m.rebuild = 목록 다시 취합 뒤 보냄
          // 2026-12-04 사용자 '목록 읽는 중에 시간이 많이 소요': 미리 만든 pick.json 을 바로 보내고(없으면 catalog.json 에서 만듦), 당일 글 추가 취합은 백그라운드(pickRefresh)
          //   m.rebuild = 전체 다시 취합(Doc 목록 문서 포함)
          const tp = require('./task-pick');
          if (!m.rebuild) {
            let j = tp.readPick(p.root); if (!j) try { j = tp.build(p.root); } catch { j = null; }
            try { wb.panel.webview.postMessage(Object.assign(j ? Object.assign({}, j, { busy: true }) : { type: 'pickData', at: '', err: '', src: '', tree: [], busy: true }, { routine: tp.routine(p.root) })); noteWv('out', wb, { type: 'pickData' }); } catch { /* 창 닫힘 */ } // routine = routine_work.json 최신(옛 pick.json 에 없어도 보임)
          }
          pickRefresh(p, { rebuild: !!m.rebuild });
          break;
        }
        case 'routineOpts': routineOpts(p, !!m.refresh); break; // 입력 POPUP 선택 목록(VMA, VMU 공통)
        case 'pickId': {
          if (wb.free) { wb.post({ type: 'chat', role: 'meta', text: `${freeName()} 창은 화면 ID 를 쓰지 않습니다. 화면 작업은 VMU 창에서 합니다` }); break; }
          const cur = id ||api.ctx.workspaceState.get(skey(api, 'vibeManager.lastId'), '');
          const picked = await confirmScreenIdOrPick(wb, cur, '화면 ID 확정');
          if (picked === null) break;
          const prev = wb.getState(); wb.setState(Object.assign({}, prev, { id: picked }));
          if (picked) api.ctx.workspaceState.update(skey(api, 'vibeManager.lastId'), picked);
          resetScreenSession(wb, (prev || {}).id, picked);
          wb.post({ type: 'setId', id: picked });
          wb.post({ type: 'chat', role: 'meta', text: picked ? `화면 ${picked}: 세션 리셋. 다음 전송부터 ${picked} 컨텍스트가 자동 붙습니다` : '화면ID 해제' });
          vscode.commands.executeCommand('vibeManager.refresh');
          break;
        }
        case 'pickModel': {
          const v = await require('./vm-popup').showInputBox({ prompt: 'Claude 모델 ID 또는 별칭 (--model 로 전달)', value: m.cur || '', placeHolder: 'claude-opus-5-5 · claude-fable-5-1 · sonnet …', ignoreFocusOut: true });
          if (v && v.trim()) wb.post({ type: 'setModel', id: v.trim() });
          break;
        }
        case 'remote': {
          // Claude Code 공식 /remote control CLI 플래그는 미공개 — 모바일 Claude Code 에서 동일 Anthropic 계정 로그인 후
          // 아래 세션 ID 로 'claude --resume <id>' 또는 "Resume session" 메뉴로 이어받는 흐름을 안내한다.
          const sid = wb.claudeSession || '';
          if (!sid) { vscode.window.showInformationMessage('현재 AI Agent 세션이 없습니다. 먼저 프롬프트를 한 번 보내면 세션이 생성됩니다.'); break; }
          const choice = await vscode.window.showInformationMessage(
            `📱 원격(모바일 Claude Code) 안내\n\n현재 세션 ID: ${sid}\n\n모바일 Claude Code 앱에서 동일 Anthropic 계정으로 로그인한 뒤 세션을 재개하면 이 작업을 이어서 확인·지시할 수 있습니다. 세션 ID 를 클립보드에 복사할까요?`,
            { modal: true }, '세션 ID 복사', 'claude --resume 명령 복사');
          if (choice === '세션 ID 복사') { await vscode.env.clipboard.writeText(sid); vscode.window.setStatusBarMessage(`세션 ID 복사됨: ${sid.slice(0, 12)}…`, 4000); }
          else if (choice === 'claude --resume 명령 복사') { await vscode.env.clipboard.writeText(`claude --resume ${sid}`); vscode.window.setStatusBarMessage('명령 복사됨', 4000); }
          break;
        }
        case 'skillTable': openSkillTable(api); break; // 개선안 20261204194551_SELF: 환경설정 스킬 표(VMU, VMA '／' 메뉴, VMO 환경설정 그룹 공통)
        case 'editQuick': {
          const f = path.join(p.root, 'tools', 'VibeManager', 'quick.json');
          if (fs.existsSync(f)) vscode.commands.executeCommand('vscode.open', vscode.Uri.file(f));
          else vscode.window.showWarningMessage(`quick.json 없음: ${f}`);
          break;
        }
        case 'status': if (!wb.free) wb.post({ type: 'status', html: statusHtml(p, id) }); break; // 2026-12-03 19:5x 사용자 지시 'VMA Status 필요성 확인': VMO 상황판 BATCH JOB 카드(진행, 대기와 취소, 지난 BATCH JOB)와 같은 원장이라 VMA 는 Status 없음
        case 'flow:refresh': wb.post({ type: 'flow', html: flow.innerHtml(p, m.filter || '') }); break;
        case 'history:refresh': wb.post({ type: 'history', view: m.view || 'rev', html: history.innerHtml(p, m.mode || 'date', m.sel || '', m.src || 'all', m.view || 'rev', wb.free ? 'vma' : '') }); break;
        case 'history:select': {
          const items = history.list(p); const meta = items.find(x => x.dir === m.dir);
          if (meta && !meta.afterMode) { try { history.finish(Object.assign({}, p, { pageDirOf: api.pageDirOf }), meta.dir, meta.exit, 'view'); } catch { } }
          wb.post({ type: 'history', view: m.view || 'rev', html: history.innerHtml(p, m.mode || 'date', m.dir, m.src || 'all', m.view || 'rev', wb.free ? 'vma' : '') });
          break;
        }
        case 'history:diff': {
          const b = path.join(m.dir, 'before', m.file), a = path.join(m.dir, 'after', m.file);
          // 1.9.0: VS Code diff 창 대신 Workbench diff 탭(수정전 ↔ 수정후). 1.8.0: 제목에 수정후의 실체(작업 종료 시점 vs 열람 시점 현재)를 명시
          let metaH = null; try { metaH = JSON.parse(fs.readFileSync(path.join(m.dir, 'meta.json'), 'utf8')); } catch { }
          const rd = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
          wb.openDiffTab(`${m.dir}|${m.file}`, `${path.basename(m.file)} (${path.basename(m.dir)})`, fs.existsSync(b) ? rd(b) : '', fs.existsSync(a) ? rd(a) : '', fs.existsSync(b) ? '수정전' : '(없음)', fs.existsSync(a) ? history.afterLabel(metaH) : '(삭제됨)', `${m.dir} · ${m.file}`);
          break;
        }
        case 'history:diffLive': {
          const b = path.join(m.dir, 'after', m.file);
          try {
            const meta = JSON.parse(fs.readFileSync(path.join(m.dir, 'meta.json'), 'utf8'));
            const src = (meta.sources || []).find(s => m.file.startsWith(s.name + path.sep) || m.file.startsWith(s.name + '/'));
            const live = src ? path.join(src.dir, m.file.slice(src.name.length + 1)) : '';
            if (live && fs.existsSync(live)) wb.openDiffTab(`${m.dir}|${m.file}|live`, `${path.basename(m.file)} (작업후 ↔ 현재)`, fs.existsSync(b) ? fs.readFileSync(b, 'utf8') : '', fs.readFileSync(live, 'utf8'), '작업후', '현재', `${b} ↔ ${live}`);
            else vscode.window.showWarningMessage('현재 파일 없음');
          } catch (e) { vscode.window.showErrorMessage(`diffLive 실패: ${e.message}`); }
          break;
        }
        case 'history:console': { // 2026-11-24 사용자: Console 창에 나왔던 결과를 같은 화면으로 다시 보기(녹화 재생)
          const it = history.list(p).find(x => x.dir === m.dir);
          if (!it || !history.hasRec(it.dir)) { vscode.window.showWarningMessage('이 이력은 Console 녹화가 없습니다'); break; }
          openConsoleReplay(api, it);
          break;
        }
        case 'history:replay': { // 2026-11-24 사용자: Console 클릭 = Console 에 보였던 내용 그대로(Log 탭 다시 보기). .vibe/logs 안 파일만
          const f = path.resolve(String(m.file || '')); const logs = path.resolve(p.vibeDir, 'logs');
          if (!(f.toLowerCase().startsWith(logs.toLowerCase() + path.sep) && fs.existsSync(f))) { vscode.window.showWarningMessage('Console 로그 파일이 없습니다'); break; }
          const it = history.list(p).find(x => x.dir === m.dir) || null;
          wb.post({ type: 'replay', title: `${it ? (it.label || it.task) : path.basename(f)} · ${it ? history.fmtLocal(it.start, 16) : ''}`.slice(0, 60), lines: replayCards(history.replayLines(p, it, f), p.root, p.language === 'ko') });
          break;
        }
        case 'history:openLog': { // 2026-11-24 Task History: 그 실행의 Console 로그 전체를 편집기로(.vibe/logs 안 파일만)
          const f = path.resolve(String(m.file || '')); const logs = path.resolve(p.vibeDir, 'logs');
          if (f.toLowerCase().startsWith(logs.toLowerCase() + path.sep) && fs.existsSync(f)) { try { const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(f)); await vscode.window.showTextDocument(doc, { preview: true, viewColumn: vscode.ViewColumn.Beside }); } catch (e) { vscode.window.showErrorMessage(`Console 로그 열기 실패: ${e.message}`); } }
          else vscode.window.showWarningMessage('Console 로그 파일이 없습니다');
          break;
        }
        case 'history:delete': {
          const ok = await vscode.window.showWarningMessage(`이력 삭제: ${path.basename(m.dir)}`, { modal: true }, '삭제');
          if (ok === '삭제') { try { fs.rmSync(m.dir, { recursive: true, force: true }); } catch { } wb.post({ type: 'history', view: m.view || 'rev', html: history.innerHtml(p, m.mode || 'date', '', m.src || 'all', m.view || 'rev', wb.free ? 'vma' : '') }); }
          break;
        }
        case 'flow:task': {
          const pd = (() => { try { const r = JSON.parse(fs.readFileSync(path.join(p.genDir, m.id, 'register.json'), 'utf8')); return path.join(p.tobeDir, 'features', r.feature, 'src', 'pages', r.pageDir); } catch { return ''; } })();
          await untilRunStart(k => k === taskRunKey(m.task, m.id), () => api.runTaskById(m.task, { id: m.id, ids: m.id, dir: pd }), () => wb.post({ type: 'runDone', lock: m.lock }));
          break;
        }
        case 'flow:pipeline': await untilRunStart(k => k === taskRunKey('chain', m.id), () => wb.flowEnd(p, m.id), () => wb.post({ type: 'runDone', lock: m.lock })); break; // ★ 끝까지 — 기존 화면 🚒 / 새 화면 🚀
        case 'flow:open': wb.openTab(p, path.join(p.genDir, m.id)); break; // 1.9.0: 폴더 탭
        case 'cmd': vscode.commands.executeCommand(m.command); break;
        case 'show': wb.openTab(p, m.file); break; // 1.9.0: UI Status 칩 → VMU 탭
        case 'tab:open': wb.openTab(p, m.file, { line: m.line || 0 }); break;
        case 'tab:closed': htmlTabs.delete(String(m.key || '').replace(/^html:/, '')); break;
        case 'tab:refresh': { const key = String(m.key || '').replace(/^html:/, ''); const h = htmlTabs.get(key); if (h) openHtmlTab(key, h.title, h.sub, h.render, h.onAction); break; } // 1.9.3 HTML 탭 다시 그리기
        case 'tab:action': { const key = String(m.key || '').replace(/^html:/, ''); const h = htmlTabs.get(key); const d = m.data || {};
          try { await untilRunStart(k => m.action === 'run' && k.startsWith(`${d.id}|`), async () => { if (h && h.onAction) await h.onAction(m.action, d); }, () => { if (m.lock) wb.post({ type: 'runDone', lock: m.lock }); }); } catch (e) { vscode.window.showErrorMessage(`탭 동작 실패: ${e.message}`); } break; }
        case 'tab:editor': { try { const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(m.file)); const ed = await vscode.window.showTextDocument(doc, { preview: false, viewColumn: vscode.ViewColumn.Beside }); if (m.line) { const pos = new vscode.Position(Math.max(0, m.line - 1), 0); ed.selection = new vscode.Selection(pos, pos); ed.revealRange(new vscode.Range(pos, pos)); } } catch (e) { vscode.window.showErrorMessage(`에디터 열기 실패: ${e.message}`); } break; }
        case 'tab:os': openWithOS(p, wb, m.file); break;
        case 'tab:explorer': revealInExplorer(wb, m.file); break;
        case 'tab:ext': if (/^https?:\/\//i.test(String(m.url || ''))) vscode.env.openExternal(vscode.Uri.parse(m.url)); break;
        case 'tab:save': { // 탭 안에서 저장 — 텍스트 파일만, 저장 후 같은 탭을 다시 렌더
          try { if (!m.file || !fs.existsSync(m.file) || fs.statSync(m.file).isDirectory()) throw new Error('파일이 아닙니다'); require('./fs-retry').writeFileSyncRetry(m.file, String(m.text == null ? '' : m.text), 'utf8'); wb.out('task', `💾 저장: ${path.relative(p.root, m.file)}\n`, 'ok'); wb.openTab(p, m.file); if (/quick\.json$/i.test(m.file)) vscode.commands.executeCommand('vibeManager.refresh'); }
          catch (e) { vscode.window.showErrorMessage(`저장 실패: ${e.message}`); }
          break;
        }
        case 'openExternal': openWithOS(p, wb, m.file); break;
        case 'setWorkMode': { // 2026-11-19 사용자: 프롬프트창 작업 모드 드롭다운 — 쓰기는 기존 메뉴와 같은 set_scope.py 하나로
          const cur = workMode(p); const code = m.code === 'DB_FE' ? 'DB_FE' : 'DB_ONLY';
          if (code === cur.code) { wb.post({ type: 'workMode', label: workModeLabel(p), code: cur.code }); break; }
          const sc = await wb.spawnStream(p, `"${p.python || 'python'}"`, [`"${require('./vm-settings-env').scriptOf(p, 'set_scope.py')}"`, code], { env: { PYTHONIOENCODING: 'utf-8' } }, 'task', '작업 모드 변경');
          const now = workMode(p); wb.post({ type: 'workMode', label: workModeLabel(p), code: now.code });
          if (sc === 0 && now.code === code) { wb.out('task', `🧭 작업 모드 → ${now.name}\n`, 'ok'); vscode.window.showInformationMessage(`VibeManager 🧭 작업 모드 → ${now.name}`); }
          else { wb.out('task', `✖ 작업 모드 변경 실패(exit ${sc}). 현재 ${now.name}\n`, 'bad'); vscode.window.showErrorMessage(`VibeManager 작업 모드 변경 실패. 현재 ${now.name}`); }
          api.record('quick', `🧭 작업 모드(드롭다운) ${cur.name}→${now.name}`); break;
        }
        case 'copyText': { await vscode.env.clipboard.writeText(String(m.text || '')); vscode.window.setStatusBarMessage('복사됨', 2000); break; } // 2026-12-03 Claude Code 방식 복사 단추(웹뷰 clipboard 가 막힌 때)
        case 'mdlink': { // 2026-11-19: 답변 Markdown 링크 — URL 은 브라우저, 파일은 프로젝트 기준 경로(#L줄 · #L줄-줄)로 연다
          const href = String(m.href || '').trim(); if (!href) break;
          if (/^https?:\/\//i.test(href)) { vscode.env.openExternal(vscode.Uri.parse(href)); break; }
          const mm = /^(.*?)(?:#L(\d+)(?:-L?\d+)?)?$/.exec(href); let fp = decodeURIComponent(mm[1] || '');
          if (!path.isAbsolute(fp)) fp = path.join(p.root, fp);
          wb.openTab(p, fp, { line: mm[2] ? Number(mm[2]) : 0 }); break;
        }
        case 'prompt': {
          // 2026-12-04 사용자 '/login': AI 에 보내지 않고(claude -p 안에서는 /login 이 동작하지 않음) VM 이 로그인 창을 엶(claude-login.js)
          if (/^\/login\s*$/i.test(String(m.text || '').trim())) { wb.post({ type: 'chat', role: 'user', text: '/login' }); authLogin(wb, p, null); wb.post({ type: 'pendEnd' }); break; }
          // 1.6: ctx/harness 체크박스 제거 — ID 가 있으면 자동 컨텍스트, 자동 하네스는 effectiveHarness 가 판정.
          const busyNow = !!wb.claudeProc || (wb.chainN || 0) > 0; wb.chainNotes = wb.chainNotes || [];
          const jd = require('./prompt-relate').judge(m.text, busyNow ? wb.relateCtx(id) : {});
          const pri = busyNow ? priorityOf(m.text) : ''; // 2026-12-04 맨 앞 '우선 ' = 하던 작업보다 먼저(PRI_PRE)
          const ptxt = pri || (/^[+>]/.test(String(m.text || '').trim()) && jd.text ? jd.text : m.text); const mkRun = t => async () => { const h = effectiveHarness(false, null, null, id); api.record('prompt', t.slice(0, 120)); let vq = null; // 2026-11-30 사용자: 검증 쿼리 요청은 생성기로 먼저 회신(vq-route.js)
            if (require('./vq-route').looks(t)) { wb.chainN = (wb.chainN || 0) + 1; try { vq = await require('./vq-route').prepare(wb, p, id, t); } catch (ex) { require('./orch-errlog').note('workbench', 'vqPrepare', ex); } finally { wb.chainN--; } }
            if (vq && vq.stopped) { wb.postQueue(); setTimeout(() => wb.drainQueue(), 500); return null; }
            return wb.askClaude(p, withCtx(p, id, t, true) + (vq ? vq.note : ''), h, { source: 'prompt', text: t }); };
          const prun = mkRun(ptxt);
          // 2026-11-18: Claude 가 응답 중이면 중지 없이 그 응답에 추가 지시로 넣는다(claudeInject). 입력이 이미 닫혔거나 작업(task) 단계만 도는 중이면 종전처럼 대기열
          // 2026-11-23 사용자: 실행 중 입력 = 기본 대기열. 현재 작업과 같은 안건(prompt-relate.judge)이면 응답 중이라도 그 작업에 바로 반영
          if (wb.free) freeTitleStart(wb, p, ptxt); // 2026-12-03 VMA 첫 프롬프트 = 창 이름
          if (!busyNow) { wb._turnAsks = [ptxt]; Promise.resolve(prun()).then(r => { if (r == null) wb.post({ type: 'pendEnd' }); }, () => wb.post({ type: 'pendEnd' })); } // 2026-12-17 R577: 전송이 거절되거나 실행하지 않고 끝나면 대기 칩 응답 1건 // 2026-12-04 이번 작업 요청 목록 시작(freeAskList)
          else if (pri && wb.claudeProc && wb.claudeInject && wb.claudeInject(ptxt, { pre: PRI_PRE })) { api.record('prompt:priority', ptxt.slice(0, 120)); wb.post({ type: 'chat', role: 'meta', pend: 1, text: `⏫ 우선 요청. 하던 작업을 잠깐 멈추고 이 요청을 먼저 처리합니다. 끝나면 결과와 파일 링크를 바로 보인 뒤 하던 작업을 이어 갑니다` }); (wb._turnAsks = wb._turnAsks || []).push('우선: ' + ptxt); const al = freeAskList(wb._turnAsks); if (al) wb.post({ type: 'chat', role: 'meta', text: al }); }
          else if (pri) wb.enqueuePrompt(ptxt, prun, { front: true, why: '우선 요청. 응답 입력이 닫혀 있어 대기열 맨 앞에 둠' });
          // 2026-12-03 사용자 'VMA 에서 프롬프트 추가 시 현재 작업에 추가해서 진행하고 한번에 결론': VMA 창은 안건 판단 없이 진행 중인 응답에 합침 지시와 함께 넣음.
          //   입력이 닫혀 넣지 못하면 대기열에 두고, 끝난 뒤 대기열 여러 건을 한 요청으로 묶어 보냄(drainQueue)
          // 2026-12-04 사용자 지시 'VMU 와 VMA 는 쌍둥이. VMA 는 BATCH JOB, 일반 작업, VMU 는 UI 종속 작업이라는 차이만 두고 인터페이스, UI/UX 는 공통': 진행 중인 응답에 합침 지시와 함께 넣기는 VMU 도 같음(안건 판단 없음)
          else if (wb.claudeProc && wb.claudeInject && wb.claudeInject(ptxt, { pre: FREE_MERGE_PRE })) { api.record('prompt:inject', ptxt.slice(0, 120)); wb.post({ type: 'chat', role: 'meta', pend: 1, text: '➕ 진행 중인 작업에 추가. AI Agent 가 남은 작업 순서를 먼저 정리해 보여 준 뒤 이어서 진행하고, 결론은 끝에 한 번에 보고합니다' }); (wb._turnAsks = wb._turnAsks || []).push(ptxt); const al = freeAskList(wb._turnAsks); if (al) wb.post({ type: 'chat', role: 'meta', text: al }); }
          else if (wb.free) wb.enqueuePrompt(ptxt, prun, { mk: mkRun, why: '응답 입력이 닫혀 있음. 끝난 뒤 대기열 요청을 한 번에 묶어 보냄' });
          else if (!jd.related) wb.enqueuePrompt(ptxt, prun, { why: `다른 안건으로 판단: ${jd.why}. 바로 넣으려면 대기열의 지금 보내기` });
          else if (wb.claudeProc && wb.claudeInject && wb.claudeInject(ptxt)) { api.record('prompt:inject', ptxt.slice(0, 120)); wb.post({ type: 'chat', role: 'meta', pend: 1, text: `같은 안건으로 판단(${jd.why}). 진행 중인 응답에 바로 반영` }); }
          else if ((wb.chainN || 0) > 0 && wb.chainAiLeft()) { wb.chainNotes.push({ text: ptxt, run: prun }); api.record('prompt:chainNote', ptxt.slice(0, 120)); wb.post({ type: 'chat', role: 'meta', pend: 1, text: `➕ 같은 안건으로 판단(${jd.why}). 일괄 작업의 다음 AI 단계 지시에 넣어 반영합니다: ${ptxt.replace(/\s+/g, ' ').slice(0, 80)}` }); }
          else wb.enqueuePrompt(ptxt, prun, { front: true, why: `같은 안건(${jd.why}), 지금은 응답 입력이 닫혀 있음` });
          break;
        }
        case 'pq:now': wb.sendQueuedNow(m.qid); break;
        case 'decide:answer': require('./decide-popup').answer(m); break; // 2026-12-04 사용자 지시 '사람 승인 필요 시 투명 팝업으로 바로 선택'
        case 'sugg:ask': { const seq = m.seq; require('./next-prompt').make(p, m.ask, m.result, { id: m.id, recent: Array.isArray(m.recent) ? m.recent.slice(0, 10) : [] }).then(t => { if (t) wb.post({ type: 'sugg:rec', seq, text: t }); }, ex => require('./orch-errlog').note('workbench', 'nextPrompt', ex)); break; } // 2026-12-04 사용자 지시 '추천 프롬프트 = 추천받은 프롬프트를 제안'(VMA, VMU 공통)
        case 'pq:del': wb.removeQueued(m.qid); break;
        case 'pq:get': wb.postQueue(); break;
        case 'vma:clear': if (wb.vmaKey) try { require('./vma-restore').clear(p, wb.vmaKey); } catch (e) { require('./orch-errlog').note('workbench', 'vmaClear', e); } break; // 2026-12-03 VMA Console 지우기 = 다시 로드 복원 기록도 비움
        case 'newSession': wb.claudeSession = null; wb._cpHist = []; /* 2026-12-07 Copilot 앞 대화도 비움 */ wb.post({ type: 'session', id: '' }); wb.post({ type: 'chat', role: 'meta', text: '새 세션. 다음 전송부터 새 대화' }); if (wb.free && wb.freeTitleBy !== 'user') freeTitleClear(wb); break; // 2026-12-03 VMA: 새 대화 = 다음 프롬프트로 이름 다시 붙임(사용자가 정한 이름은 유지)
        case 'free:rename': { if (!wb.free) break; const n = String(m.name || '').trim(); if (!n) freeTitleClear(wb); else freeTitleSet(wb, n, 'user'); break; } // 2026-12-03 VMA 이름 수정(빈 값 = 다음 프롬프트로 다시 붙임)
        case 'newScreen': {
          // 1.6: 하단에서는 'pickId' 가 호출된다. 이 핸들러는 외부(명령/트리뷰)에서 들어올 때 호환용.
          if (wb.free) { wb.post({ type: 'chat', role: 'meta', text: `${freeName()} 창은 화면 ID 를 쓰지 않습니다` }); break; }
          const cur = id ||api.ctx.workspaceState.get(skey(api, 'vibeManager.lastId'), '');
          const picked = await confirmScreenIdOrPick(wb, cur, '화면 ID 확정');
          if (picked === null) break;
          const prev = wb.getState(); wb.setState(Object.assign({}, prev, { id: picked }));
          if (picked) api.ctx.workspaceState.update(skey(api, 'vibeManager.lastId'), picked);
          resetScreenSession(wb, (prev || {}).id, picked);
          wb.post({ type: 'setId', id: picked });
          wb.post({ type: 'chat', role: 'meta', text: picked ? `화면 ${picked}: 세션 리셋. 다음 전송부터 ${picked} 컨텍스트가 자동 붙습니다` : '화면ID 해제' });
          vscode.commands.executeCommand('vibeManager.refresh');
          break;
        }
        case 'newWindow': {
          const nwb = open(api, { fresh: true, free: !!wb.free }); // 2026-12-03 공통 작업 창의 새 창 = 공통 작업 창
          wb.out('task', wb.free ? `➕ ${freeName()} 창 하나 더 열림. 독립 AI Agent 세션\n` : `➕ VMU#${nwb.inst} 열림. 독립 AI Agent 세션과 화면ID 로 작업\n`, 'ok');
          break;
        }
        case 'newFree': { open(api, { free: true }); break; } // 2026-12-03 VMU 명령 메뉴 → 공통 작업 창(열려 있으면 앞으로)
        case 'free:vmo': { vscode.commands.executeCommand('vibeManager.openOrchestra', 'board'); break; }
        case 'selectProject': { vscode.commands.executeCommand('vibeManager.selectProject'); break; } // 2026-12-18 머리 '프로젝트: <이름>' 클릭(PROJ_CLICK_JS)
        case 'free:batch': { // 2026-12-03 공통 작업 창: 입력 글을 VMO BATCH JOB 요청으로(orch-batch.request, VMO BATCH JOB 카드의 요청과 같은 줄)
          const text = String(m.text || '').trim(); if (!text) { wb.post({ type: 'chat', role: 'meta', text: 'BATCH JOB 요청 글이 비어 있습니다. 입력창에 할 일을 적은 뒤 누르세요' }); break; }
          const bt = require('./orch-batch'); if (!bt.ready()) bt.init({ paths: () => api.paths() });
          if (!bt.on()) { wb.post({ type: 'chat', role: 'meta', text: 'harness.json orch.batchMode 가 꺼져 있어 BATCH JOB 요청을 받지 않습니다' }); break; }
          const a = await vscode.window.showInformationMessage(`입력 글을 VMO BATCH JOB 요청으로 등록합니다. 진행 중인 BATCH JOB 이 있으면 그 뒤 차례입니다.\n\n${text.slice(0, 300)}`, { modal: true }, '등록', '등록(플랜 뒤 사람 확인)');
          if (!a) break;
          const r = bt.request({ text, confirm: a !== '등록' });
          if (r.error) { wb.post({ type: 'chat', role: 'meta', text: `BATCH JOB 요청 실패: ${r.error}` }); break; }
          api.record('free:batch', text.slice(0, 120));
          wb.post({ type: 'chat', role: 'meta', text: `BATCH JOB 요청 ${r.id} 등록${r.queued ? '. 진행 중인 BATCH JOB 마무리 뒤 시작' : ''}. 현황 = VMO 상황판 BATCH JOB 카드` }); wb.post({ type: 'freeBatchSent', id: r.id });
          try { require('./orch-selfcheck').autoApplyNext(false).then(() => { }, ex => require('./orch-errlog').note('workbench', 'freeBatch', ex)); } catch (ex) { require('./orch-errlog').note('workbench', 'freeBatch', ex); }
          break;
        }
        case 'stop': endRun(runIdOf(wb), { wb, by: '중지 단추', why: 'button' }); wb.out('task', mirrorStop(wb) ? '⏹️ 중지 요청(VMW 의 이 화면)\n' : '⏹️ 중지 요청\n', 'warn'); break;
        case 'task': await wb.runTaskStreaming(p, m.task, id); break;
        case 'pickFiles': {
          const uris = await vscode.window.showOpenDialog({ canSelectMany: true, canSelectFiles: true, canSelectFolders: false, openLabel: '첨부' });
          if (!uris || !uris.length) break;
          const files = uris.map(u => ({ path: u.fsPath, name: path.basename(u.fsPath), isImage: /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(u.fsPath) }));
          wb.attached.push(...files);
          wb.post({ type: 'attached', files: wb.attached });
          break;
        }
        case 'removeAttached': {
          wb.attached.splice(m.idx, 1);
          wb.post({ type: 'attached', files: wb.attached });
          break;
        }
        case 'pastedImage': {
          try {
            const dir = path.join(p.vibeDir, 'attached'); fs.mkdirSync(dir, { recursive: true });
            const ts = history.nowLocal().slice(0, 19).replace(/[:.]/g, '-');
            const ext = (String(m.mime || 'image/png').split('/')[1] || 'png').replace(/[^\w]/g, '');
            const file = path.join(dir, `paste-${ts}.${ext}`);
            const base64 = String(m.data || '').split(',')[1] || String(m.data || '');
            fs.writeFileSync(file, Buffer.from(base64, 'base64'));
            wb.attached.push({ path: file, name: path.basename(file), isImage: true });
            wb.post({ type: 'attached', files: wb.attached });
            wb.out('task', `📎 붙여넣기 이미지 저장: ${path.relative(p.root, file)}\n`, 'ok');
          } catch (e) { wb.out('task', `붙여넣기 저장 실패: ${e.message}\n`, 'bad'); }
          break;
        }
        // 2026-11-19 VMO P2: Workbench 의 FE/BE Log 버튼 · 서버 알림 = VMO 창 해당 탭으로
        case 'vmerr': require('./orch-errlog').fromWebview(orch ? 'orchestra' : 'workbench', m); break; // 2026-11-19 자가진단 Q1: 웹뷰 스크립트 오류를 .vibe/orch/vm_errors.jsonl 에 남긴다
        case 'openOrch': open(api, { orchestra: true, tab: m.tab || '' }); break;
        case 'orch:ready': { // VMO 창이 그려진 뒤 보관 로그·서버 상태·공통 메뉴·작업 모드를 보낸다
          wb._bjLast = ''; wb._rlLast = ''; // R595 창을 다시 그리면 BATCH JOB, 역할 자료를 첫 1회 보냄
          for (const sname of ['be', 'fe', 'svc']) { if (wb.logOn && wb.logOn[sname] === false) continue; const b = serverSvc.snapshot(sname); if (b.length) wb.post({ type: 'outBulk', stream: sname, items: b.slice(-2000) }); }
          wb.post({ type: 'logOn', on: wb.logOn || {} });
          wb.syncServers();
          const groups = quickByKind(promptPanel.loadQuick(p.extDir, p.root).groups, projectKind(p.root)).filter(g => g.area === 'common').map(g => ({ title: p.language === 'ko' ? g.title : (g.title_en || g.title), items: (g.items || []).filter(it => !it.needsId).concat(g.title === '환경설정' ? [SKILL_ITEM] : []).map(it => ({ label: it.label, show: p.language === 'ko' ? it.label : (it.label_en || it.label), hint: it.hint || '', kind: it.kind })) }));
          { // Log 탭의 가동·중지 아이콘이 누를 항목(server-service 현재 BE, FE 포트의 Start · Finish 메뉴 라벨 · 개선안 20261217230703_SELF)
            const allIt = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items || []); const onS = (x, s) => x.port != null && serverSvc.streamOf(Number(x.port), '') === s; const cmd = s => ({ start: (allIt.find(x => x.kind === 'terminal' && onS(x, s)) || {}).label || '', stop: (allIt.find(x => x.kind === 'server-stop' && onS(x, s)) || {}).label || '' });
            wb.post({ type: 'commonMenu', groups, server: { be: cmd('be'), fe: cmd('fe') } }); }
          wb.post({ type: 'workMode', label: workModeLabel(p), code: workMode(p).code });
          if (wb.postIncidents) wb.postIncidents(false);
          try { const ag = require('./orch-agent'); wb.post({ type: 'agentFeed', items: ag.feedList().slice(-200), status: ag.status() }); wb.post({ type: 'agentQueue', items: ag.queueList() }); } catch { }
          if (wb.postProposals) wb.postProposals(); if (wb.postVision) wb.postVision(); if (wb.postBatch) wb.postBatch(); if (wb.postRoles) wb.postRoles();
          if (wb.postSelf) wb.postSelf(); if (wb.postHist) wb.postHist(); // 2026-11-19 자가진단 · 이력 탭 첫 자료
          break;
        }
        case 'orch:incAgent': { orchAck(wb, `사건 ${m.id} 에이전트 조치`, () => (require('./orch-agent').enqueue(m.id, true) ? { ok: true } : { ok: false, why: `이미 대기열에 있거나 조치 중: ${m.id}` }), { queue: true }); break; } // 개선안 20261126192236_SELF(R256): 접수, 대기 순번과 사유, 실패를 에이전트 탭에
        case 'orch:incRevert': {
          const a = await vscode.window.showWarningMessage(`사건 ${m.id} 에서 에이전트가 고친 파일을 조치 전으로 되돌립니다.`, { modal: true }, '되돌리기');
          if (a === '되돌리기') { const r = require('./orch-agent').revert(m.id); vscode.window.showInformationMessage(r.ok ? `VibeManager 되돌리기 완료: ${r.done.length}개 파일` : `VibeManager 되돌리기 ${r.why || `일부 실패 ${r.fail.length}개`}`); }
          break;
        }
        // 개선안(P5): 승인한 것만 반영 · 반려는 사유 기록 · 반영 완료는 되돌리기 가능
        case 'orch:propApprove': {
          const im = require('./orch-improve'); const pr = im.get(m.id); if (!pr) break;
          const a = await vscode.window.showWarningMessage(`개선안을 승인하고 반영합니다.\n\n${pr.title}\n\n대상: ${(pr.targets || []).join(', ') || '(없음)'}\n변경: ${String(pr.before_after || '').slice(0, 300)}`, { modal: true }, '승인 · 반영');
          if (a === '승인 · 반영') im.approve(m.id, '사용자').then(r => { if (r && r.why === 'busy') vscode.window.showInformationMessage(r.queued ? 'VibeManager 개선안 승인을 접수했습니다. 에이전트가 다른 조치 중이라 끝나면 자동 반영합니다. 다시 승인하지 않아도 됩니다.' : 'VibeManager 개선안 반영 보류. 에이전트가 다른 조치 중입니다. 끝난 뒤 다시 승인하세요.'); });
          break;
        }
        case 'orch:propReject': {
          const im = require('./orch-improve'); const pr = im.get(m.id); if (!pr) break;
          const why = await require('./vm-popup').showInputBox({ title: `개선안 반려: ${pr.title}`.slice(0, 120), prompt: '반려 사유(같은 안은 다시 올라오지 않습니다)', ignoreFocusOut: true });
          if (why !== undefined) im.reject(m.id, why, '사용자');
          break;
        }
        case 'orch:propRevert': {
          const im = require('./orch-improve'); const pr = im.get(m.id); if (!pr) break;
          const a = await vscode.window.showWarningMessage(`반영한 개선안의 대상 파일을 반영 전으로 되돌립니다.\n\n${pr.title}\n\nDB 객체 변경은 되돌리지 않습니다(개선안의 되돌리기 절차 참고).`, { modal: true }, '되돌리기');
          if (a === '되돌리기') { const r = im.revert(m.id, '사용자'); vscode.window.showInformationMessage(r.ok ? `VibeManager 되돌리기 완료: ${r.done.length}개 파일` : `VibeManager 되돌리기 ${r.why || `일부 실패 ${(r.fail || []).length}개`}`); }
          break;
        }
        case 'orch:propOpen': api.openPath(path.join(p.vibeDir, 'orch', 'proposals', `${m.id}.json`)); break;
        case 'orch:propReview': require('./orch-improve').review(true); break;
        case 'orch:ladder': { const l = require('./orch-ladder'); if (!l.ready()) l.init({ paths: () => api.paths() }); orchAck(wb, '진단 사다리', () => l.tick({ manual: true })).then(r => { vscode.window.showInformationMessage(`VibeManager VMO 진단 사다리: 후보 ${r.cands}건 · 진단 ${r.ran.length}건${r.ran.length ? ` (${r.ran.map(x => `${x.level} ${x.ok ? '완료' : '실패'}`).join(', ')})` : ''}`); if (wb.postVision) wb.postVision(); if (wb.postProposals) wb.postProposals(); }, () => { }); break; } // 2026-11-20
        case 'orch:vision': orchAck(wb, 'Overall Review(큰 그림 점검)', () => require('./orch-vision').run(true)).then(r => { if (r && r.skipped) vscode.window.showInformationMessage(`VibeManager Overall Review(큰 그림 점검): ${r.skipped}`); if (wb.postVision) wb.postVision(); }, () => { if (wb.postVision) wb.postVision(); }); if (wb.postVision) setTimeout(wb.postVision, 300); break;
        case 'orch:consult': { // 2026-11-26 사용자 지적('VMO 에서 컨설팅의 결과를 어떻게 봐야 할지'): 주제 입력(비우면 VM 전체 진단) · 시작과 끝에 Overall Review 카드 갱신 · 끝나면 보고서 열기 단추가 있는 알림
          const cs = require('./orch-consult'); if (cs.meta().running) { orchAck(wb, '컨설팅', { skipped: '이미 검토 중. Role 탭 Consultant 블록에서 진행 확인' }, { noWait: true }); vscode.window.showInformationMessage('VibeManager VMO 컨설팅: 이미 검토 중입니다. Role 탭 Consultant 블록에서 진행을 볼 수 있습니다'); if (wb.postVision) wb.postVision(); break; }
          require('./vm-popup').showInputBox({ title: 'VMO 컨설팅 주제', prompt: '컨설팅할 주제를 적습니다. 비우면 VM 전체를 진단합니다(예: VMO 화면 UI 디자인 안 3개)', ignoreFocusOut: true }).then(topic => {
            if (topic === undefined) return; // 취소
            const pr = orchAck(wb, `컨설팅${topic ? ` · 주제 ${topic}` : ' · VM 전체 진단'}`, () => cs.run(true, topic)); setTimeout(() => { if (wb.postVision) wb.postVision(); }, 300); vscode.window.showInformationMessage(`VibeManager VMO 컨설팅 시작${topic ? ` · 주제 ${topic}` : ' · VM 전체 진단'}. 에이전트가 다른 일 중이면 자리가 날 때까지 기다립니다. 진행은 Role 탭 Consultant 블록에서 봅니다`);
            pr.then(r => { if (wb.postVision) wb.postVision(); const msg = `VibeManager VMO 컨설팅 검토: ${r && r.skipped ? r.skipped : r && r.ok ? `개선안 ${r.added || 0}건 등록, 중복 ${r.dups || 0}건, 보고 ${r.file}${r.batchReq ? `, BATCH JOB 요청 ${r.batchReq}로 진행` : ''}` : (r && r.why) || '실패'}`; // 2026-12-03 컨설팅 결과 할 일 = BATCH JOB 요청
              if (r && r.ok && r.file) vscode.window.showInformationMessage(msg, '보고서 열기').then(b => { if (b) openConsultReport(path.join(p.root, r.file)); }); else vscode.window.showInformationMessage(msg); },
              () => { if (wb.postVision) wb.postVision(); }); // 예외는 orchAck 가 errlog 와 에이전트 탭 줄로 남김
          });
          break; }
        case 'orch:visionOpen': { const f = String(m.file || ''); if (VISION_FILE_RE.test(f) && fs.existsSync(path.join(p.root, f))) api.openPath(path.join(p.root, f)); else vscode.window.showInformationMessage('VibeManager VMO 큰 그림 점검: 파일이 없습니다'); break; } // 2026-11-26 개선안 20261126182424_SELF(R255): 지난 결과, 개념 문서 열기(경로 범위 제한)
        case 'orch:consultOpen': { const f = (m.file && /^\.vibe\/orch\/consult\/\d{8}_\d{6}\.md$/.test(String(m.file))) ? String(m.file) : (require('./orch-consult').meta() || {}).file; /* m.file = 지난 보고서(목록에서 고름) */ if (f && fs.existsSync(path.join(p.root, f))) openConsultReport(path.join(p.root, f)); else vscode.window.showInformationMessage('VibeManager VMO 컨설팅: 보고서가 아직 없습니다'); break; }
        // 2026-11-30 사용자 지시: VMO BATCH JOB(요청 글, Claude 세션 작업 가져오기, 대기 개선안) 범위 확정 → 플랜 → 순차 → 마무리
        // 2026-12-08 VMO 역할 담당자(R9): 지금 점검, 작업 중지·다시, 스킬 설치 승인, 로그 열기. 작업 넣기와 담당자 수 단추는 없앰(사용자: 작업 넣기는 VMA, VMW, VMU 에서 · 인원은 자동 배정)
        case 'orch:roleScan': { const R = require('./orch-roles'); const s = R.scanDue({ force: true, only: String(m.role || '') || undefined }); if (!s.length) vscode.window.showInformationMessage('VibeManager VMO Role: 지금 점검을 시작하지 못함(AI 한도, 동시 실행 상한, 이미 점검 중 중 하나)'); wb.postRoles(); break; }
        case 'orch:roleTask': { const R = require('./orch-roles'); const r = m.act === 'stop' ? R.stopTask(String(m.role || ''), String(m.id || '')) : m.act === 'retry' ? R.retry(String(m.role || ''), String(m.id || '')) : null; if (r && r.error) vscode.window.showInformationMessage(`VibeManager VMO 역할: ${r.error}`); R.kick(); wb.postRoles(); break; }
        case 'orch:roleSkill': { const sk = require('./orch-skills'); const k = String(m.role || ''), pkg = String(m.pkg || ''); Promise.resolve(m.act === 'install' ? sk.install(k, pkg, { approved: true }) : sk.reject(k, pkg)).then(x => { if (x && x.error) vscode.window.showInformationMessage(`VibeManager VMO 역할 스킬: ${x.error}`); wb.postRoles(); }, ex => { require('./orch-errlog').note('workbench', 'roleSkill', ex); wb.postRoles(); }); break; }
        case 'orch:roleLog': { const f = path.resolve(p.root, String(m.file || '')); if (f.startsWith(path.resolve(p.root) + path.sep) && /\.(log|md|json)$/i.test(f) && fs.existsSync(f)) api.openPath(f); else vscode.window.showInformationMessage('VibeManager VMO 역할: 로그 파일이 없습니다'); break; }
        case 'orch:batchSessions': try { wb.postBatch({ sessions: require('./orch-busy').sessions(p.root).map(s => ({ id: s.id, title: s.title, ask: s.ask, at: s.at, editing: s.editing })) }); } catch (ex) { require('./orch-errlog').note('workbench', 'batchSessions', ex); } break;
        case 'orch:batchStart': {
          const bt = require('./orch-batch'); if (!bt.ready()) bt.init({ paths: () => api.paths() }); if (!bt.on()) { vscode.window.showInformationMessage('VibeManager VMO BATCH JOB: harness.json orch.batchMode 가 꺼져 있습니다'); wb.postBatch({ started: false }); break; }
          const pickIds = new Set((Array.isArray(m.sessions) ? m.sessions : []).map(String)); const ses = pickIds.size ? require('./orch-busy').sessions(p.root).filter(s => pickIds.has(s.id)) : [];
          const r = bt.request({ text: String(m.text || ''), sessions: ses.map(s => ({ id: s.id, title: s.title, file: s.file })), pending: !!m.pending, confirm: !!m.confirm });
          const live = ses.filter(s => s.editing); vscode.window.showInformationMessage(r.error ? `VibeManager VMO BATCH JOB: ${r.error}` : `VibeManager VMO BATCH JOB 접수${r.queued ? '(진행 중인 BATCH JOB 마무리 뒤 시작)' : ''}${live.length ? `. 최근 30분 안에 고친 세션 ${live.map(s => s.title).join(', ')} 은 그 세션이 멈춘 뒤 30분이 지나야 같은 파일을 반영합니다` : ''}`);
          wb.postBatch({ started: !r.error }); if (!r.error) { try { require('./orch-selfcheck').autoApplyNext(false).then(() => wb.postBatch(), () => { }); } catch (ex) { require('./orch-errlog').note('workbench', 'batchStart', ex); } } break; }
        case 'orch:batchCtl': { const bt = require('./orch-batch'); if (!bt.ready()) bt.init({ paths: () => api.paths() }); const sc = require('./orch-selfcheck');
          // 2026-12-01 사용자 지시: 동시 건수 선택 = 진행 중인 반영에 바로 적용하고 결과를 토스트와 카드에 보임
          if (m.act === 'par') { const p0 = bt.par(); bt.setPar(m.n); wb.postBatch(); if (bt.par() !== p0 || m.force) sc.parNow().then(t => { if (t) vscode.window.showInformationMessage(`VibeManager VMO BATCH JOB: ${t}`); wb.postBatch(); }, ex => { require('./orch-errlog').note('workbench', 'batchPar', ex); wb.postBatch(); }); break; }
          const go = () => { const r = m.act === 'cancelReq' ? { ok: bt.cancelRequest(String(m.id || '')) } : bt.control(String(m.act || ''), sc.batchX()); if (r.error) vscode.window.showInformationMessage(`VibeManager VMO BATCH JOB: ${r.error}`); wb.postBatch(); };
          if (m.act === 'close') vscode.window.showWarningMessage('이 BATCH JOB 을 여기서 마무리합니다. 남은 항목은 대기 개선안으로 남고 다음 BATCH JOB 에서 다시 진행합니다.', { modal: true }, '마무리').then(a => { if (a === '마무리') go(); }); else go(); break; }
        case 'orch:batchOpen': { const f = String(m.file || ''); if (/^\.vibe\/orch\/batches\/B[\w]+\.md$/.test(f) && fs.existsSync(path.join(p.root, f))) api.openPath(path.join(p.root, f)); break; }
        case 'orch:dict': try { wb.post({ type: 'dict', groups: require('./orch-dict').build(api.paths) }); } catch (ex) { require('./orch-errlog').note('workbench', 'orch:dict', ex); } break; // 2026-11-20 Dictionary 탭
        // 2026-12-02 VMO ORBIT 모드 음성 명령(orch-voice.js): 듣기 결과를 웹뷰로, 말하기는 결과 회신 없음
        case 'orch:voiceListen': try { require('./orch-voice').listen(String(m.lang || 'ko-KR'), r => { try { wb.post(Object.assign({ type: 'jvVoice' }, r)); } catch { } }); } catch (ex) { require('./orch-errlog').note('workbench', 'orch:voiceListen', ex); wb.post({ type: 'jvVoice', ok: false, why: String(ex.message || ex) }); } break;
        case 'orch:voiceSay': try { require('./orch-voice').say(String(m.text || ''), String(m.lang || 'ko-KR')); } catch (ex) { require('./orch-errlog').note('workbench', 'orch:voiceSay', ex); } break;
        case 'orch:logOn': { const k = m.stream === 'fe' ? 'fe' : 'be'; wb.logOn = Object.assign({}, wb.logOn, { [k]: !!m.on }); try { if (api.ctx.globalState) api.ctx.globalState.update(skey(api, 'vibeManager.orch.logOn'), wb.logOn); } catch { } try { serverSvc.setLogOn(k, !!m.on); } catch (ex) { require('./orch-errlog').note('workbench', 'orch:logOn', ex); }
          wb.post({ type: 'logOn', on: wb.logOn });
          if (m.on) setTimeout(() => { try { const b = serverSvc.snapshot(k); wb.post({ type: 'outBulk', stream: k, items: b.slice(-2000), reset: true }); } catch { } }, 1500); /* 켠 뒤 최근 부분을 읽을 시간 */
          break; }
        case 'orch:uiStat': if (m.tab === 'ctx') m.win = (wb.free ? 'VMA' : 'VMU') + wb.inst; /* U94: 창 구분 */ if (m.tab === 'ai' || m.tab === 'batch' || m.tab === 'self') m.visible = panel.visible; /* 개선안 20261130212731_SELF: 가려진 창의 옛 값 보고 구분. 20261202060314_SELF: batch 도 같음. 20261214035619_SELF: 자가진단 카드(self)도 같음 */ require('./orch-usercheck').noteUi(m); break; // 2026-11-20 사용자 지적 U8: VMO 화면이 받은 목록의 최신 활동 시각 보고 → 원본과 어긋나면 S13 실패
        // 2026-11-19 자가진단 · 이력 탭
        case 'orch:timeline': wb.tlMin = Math.max(10, Math.min(1440, Number(m.min) || 60)); try { const os_ = require('./orch-state'); const d = os_.snapshot(); wb.post({ type: 'board', data: Object.assign(d, { timeline: os_.timeline(wb.tlMin) }) }); } catch (ex) { require('./orch-errlog').note('workbench', 'orch:timeline', ex); } break; // 2026-11-27: orchState 는 if (orch) 블록 안 선언이라 여기서 정의 안 된 이름(S1 정의 안 된 이름 검사로 발견)
        case 'orch:jvDiag': jvDiagWrite(wb, path.join(p.vibeDir, 'orch'), m.d); break; // 2026-12-08 PULSE 회전 원인 확인용(orch-orbit.js 2초마다)
        case 'orch:selfGet': if (wb.postSelf) wb.postSelf(); break; // 2026-12-08 자가진단 카드 2분 무알림 = 창이 지금 상태를 다시 받음(orchestra.js etcRunCards)
        case 'orch:selfRun': orchAck(wb, '자가진단 지금 점검', () => require('./orch-selfcheck').run('all', '지금 점검 버튼'), { noWait: true }).then(() => wb.postSelf && wb.postSelf(), () => { }); if (wb.postSelf) wb.postSelf(); break;
        case 'orch:selfDiag': orchAck(wb, '자가진단 진단', () => require('./orch-selfcheck').diagnose(true)).then(r => { if (wb.postSelf) wb.postSelf(); if (wb.postProposals) wb.postProposals(); vscode.window.showInformationMessage(`VibeManager 자가진단: ${r && r.ok ? `개선안 ${r.added}건 등록` : r && r.busy ? '에이전트가 다른 일 처리 중' : r && r.skipped ? '어긋난 항목 0건이라 진단 생략' : '진단 실패(에이전트 탭 확인)'}`); }, () => { if (wb.postSelf) wb.postSelf(); }); break;
        case 'orch:selfSync': { const r = require('./orch-selfcheck').syncInstalled('사용자', null); vscode.window.showInformationMessage(r.ok === false && r.why ? `VibeManager 설치 폴더 동기화 안 함: ${r.why}` : `VibeManager 설치 폴더 동기화: ${r.copied.length}개 복사${r.fail.length ? `, 실패 ${r.fail.length}개` : ''}. 적용은 VS Code 창 다시 로드 뒤`); require('./orch-selfcheck').run(['S3'], '설치 폴더 동기화 뒤').then(() => wb.postSelf && wb.postSelf(), () => { }); break; }
        case 'orch:selfMark': require('./orch-selfcheck').markUnverified(String(m.key || ''), /^(confirmed|dropped|open)$/.test(m.status) ? m.status : 'open', '사용자', ''); require('./orch-selfcheck').run(['S6'], '미확인 처리').then(() => wb.postSelf && wb.postSelf(), () => { }); break;
        case 'orch:selfMarkLoaded': { const n = require('./orch-selfcheck').markLoadedAll('사용자'); vscode.window.showInformationMessage(`VibeManager 미확인 항목 ${n}건을 확인함으로 바꿈(창 로드 기록 있는 항목)`); require('./orch-selfcheck').run(['S6'], '미확인 일괄 확인').then(() => wb.postSelf && wb.postSelf(), () => { }); break; }
        case 'orch:ruleRelease': { const lg = require('./orch-ledger'); if (!lg.ready()) lg.init({ paths: () => api.paths() }); const okR = lg.release(String(m.rule || ''), '사용자'); vscode.window.showInformationMessage(okR ? `VibeManager VMO: ${m.rule} 관찰 모드 해제. 다시 개입합니다` : `VibeManager VMO: ${m.rule} 은 관찰 모드가 아닙니다`); require('./orch-selfcheck').run(['S14'], '관찰 모드 해제').then(() => wb.postSelf && wb.postSelf(), ex => require('./orch-errlog').note('workbench', 'ruleRelease', ex)); break; } // 2026-11-20
        case 'orch:selfOpen': api.openPath(path.join(p.vibeDir, 'orch', 'selfcheck', 'result.json')); break;
        case 'orch:histCollect': orchAck(wb, '작업 이력 수집', () => require('./orch-history').collect(), { noWait: true }).then(() => { if (wb.postHist) wb.postHist({ done: true }); }, () => { if (wb.postHist) wb.postHist({ done: true }); }); if (wb.postHist) wb.postHist(); break;
        case 'orch:histAuto': { const r = require('./orch-history').setAuto(!!m.on); if (!r.ok) vscode.window.showWarningMessage(`VibeManager 이력 자동 수집 설정 실패: ${r.why}`); if (wb.postHist) wb.postHist(); break; } // 2026-11-20 이력 탭 자동 수집 체크
        case 'orch:histList': { const r = require('./orch-history').list(m.filter || {}); wb.post({ type: 'histList', total: r.total, items: r.items.map(e => ({ id: e.id, date: e.date, time: e.timeRaw || e.time || '', kind: e.kind, area: e.area, title: e.title, screens: e.screens || [], files: (e.files || []).length, unverified: (e.unverified || []).length })) }); break; }
        case 'orch:histGet': wb.post({ type: 'histItem', item: require('./orch-history').get(String(m.id || '')) }); break;
        case 'orch:histOpenMd': api.openPath(path.join(p.root, 'tools', 'VibeManager', 'WORKLOG.md')); break;
        case 'orch:histSummary': wb.post({ type: 'histSummary', summary: require('./orch-history').summary(String(m.week || '')) }); break;
        case 'orch:histSummarize': orchAck(wb, `작업 이력 주간 정리 ${String(m.week || '')}`.trim(), () => require('./orch-history').summarize(String(m.week || ''), true)).then(r => { wb.post({ type: 'histSummary', summary: r.summary || null, text: r.busy ? '에이전트가 다른 일 처리 중이라 정리하지 못함' : r.empty ? '그 주 항목 0건' : r.error ? `정리 실패: ${r.error}` : '' }); if (wb.postHist) wb.postHist(); }, ex => { wb.post({ type: 'histSummary', summary: null, text: `정리 실패: ${ex && ex.message}` }); }); break; // errlog 는 orchAck 가 남김
        case 'orch:agentAsk': doneClear(wb); require('./orch-agent').ask(String(m.text || '')); break;
        case 'orch:agentStop': require('./orch-agent').stop(); break;
        // 2026-11-19 에이전트 프롬프트 대기열(Workbench 프롬프트 창과 같은 동작) · VMO 켜고 끄기
        case 'orch:agq:now': require('./orch-agent').sendQueuedNow(m.qid); break;
        case 'orch:agq:del': require('./orch-agent').removeQueued(m.qid); break;
        case 'orch:toggle': {
          const ag = require('./orch-agent'); const r = ag.setEnabled(!!m.on);
          if (!r.ok) vscode.window.showWarningMessage(`VibeManager VMO 켜고 끄기 실패: ${r.why}`);
          else vscode.window.showInformationMessage(m.on ? 'VibeManager VMO 켬: 감시, 자동 조치, 자동 분석' : 'VibeManager VMO 끔: 감시, 자동 조치, 자동 분석 멈춤(서버, 로그, 기능, 직접 지시는 그대로)');
          wb.post({ type: 'agentStatus', status: ag.status() });
          break;
        }
        case 'orch:resumeDrop': { // 2026-11-23 사용자: 화면 ID 가 없는 재개 대기(VMU 띠에 안 보임)도 VMO 에서 지움. 확인 뒤
          const rec = ledgerView(p, 'vmo').find(r => r.runId === m.runId); if (!rec) { vscode.window.showWarningMessage('VibeManager: 재개 기록이 없거나 이미 지워졌습니다'); break; }
          const a = await vscode.window.showWarningMessage(`중단된 실행 '${rec.label}'${rec.screen ? ` · ${rec.screen}` : ''} 기록을 삭제합니다. 삭제하면 재개할 수 없습니다.`, { modal: true }, '삭제');
          if (a === '삭제') progDel(p, rec.runId, 'userDrop'); break; }
        case 'orch:jobStop': { // 2026-11-26 R232(개선안 20261125211759_SELF_3): VMO 실행 카드 ⏹ = VMW 화면(stopScreen) 또는 작업(stop). VMU mirrorStop 과 같은 경로
          const jr = require('./job-runner'); if (m.screen) { const r = jr.stopScreen(String(m.screen).toUpperCase(), '사용자', 'VMO 창에서 중지'); if (!r || !r.job) vscode.window.showWarningMessage(`VibeManager: ${m.screen} 를 돌리는 VMW 작업이 없습니다`); } else if (m.job && /^J\d{8}_\d{6}/.test(String(m.job))) jr.stop(String(m.job)); break; }
        case 'orch:openWb': { openForScreen(api, m.screen, Number(m.wb)); break; } // 2026-11-20 상황판 ↗ = 같은 화면 창이면 그 창 Console, 없으면 새 창
        case 'orch:incOpen': { const x = require('./orch-watch').get(m.id); if (x) api.openPath(path.join(p.vibeDir, 'orch', 'incidents', `${m.id}.json`)); break; }
        case 'orch:handover': { // 2026-12-07 토큰 보완 2: 단추 1번 = 넘겨주기 문서(AI 호출 없음) + 새 대화 열고 이어받기 글 채움. 보내기 = 사람 승인. 기록 파일은 ~/.claude/projects 아래 .jsonl 만
          try { const LS = require('./orch-longsess'); const src = path.resolve(String(m.file || '')); const base = path.join(require('os').homedir(), '.claude', 'projects'); if (!src.toLowerCase().startsWith(base.toLowerCase() + path.sep) || !src.endsWith('.jsonl') || !fs.existsSync(src)) break;
            if (m.entrypoint === 'vm') { // 2026-12-07 사용자 'vma도 포함': VMA, VMU = 넘겨주기 문서 + 그 창을 새 세션으로 바꾸고 입력칸에 이어받기 글 채움. 보내기 = 사람 승인. 응답 중이면 하지 않음
              const sid = path.basename(src, '.jsonl'); const w = [...panels].find(x => x && !x.orch && x.claudeSession === sid && (m.wb == null || x.inst === m.wb)); const nm = w ? (w.free ? 'VMA' : 'VMU') : 'VMA';
              if (!w) { vscode.window.showWarningMessage('이 세션을 쓰는 VMA, VMU 창이 없습니다. 이미 새 세션으로 바뀌었거나 창이 닫혔습니다.'); wb.post({ type: 'longSess', items: await LS.scan({ root: wb.api.paths().root, vibeDir: wb.api.paths().vibeDir, vm: longVm() }) }); break; }
              if (w.claudeProc) { vscode.window.showWarningMessage(`${nm} 가 응답 중입니다. 응답이 끝난 뒤 다시 누르세요.`); break; }
              const rv = await LS.handover({ file: src, outDir: path.join(wb.api.paths().vibeDir, 'orch', 'handover'), ctx: Number(m.ctx) || null, keepModel: false }); // 창 모델 설정은 새 세션에도 그대로
              if (w.claudeProc || w.claudeSession !== sid) { vscode.window.showWarningMessage(`${nm} 세션이 그 사이 바뀌었습니다. 넘겨주기 문서만 만들었습니다.`); break; }
              w.post({ type: 'clearView' }); w.claudeSession = null; w._cpHist = []; w.post({ type: 'session', id: '' }); vmaSaveMeta(w, {}); w.post({ type: 'chat', role: 'meta', text: `긴 대화 넘겨주기: 새 세션으로 바꿈. 입력칸의 이어받기 글을 보내면 이어서 진행(문서 ${rv.file.replace(/\\/g, '/')})` }); w.post({ type: 'prefill', text: rv.prompt }); try { w.panel.reveal(undefined, false); } catch { }
              wb.post({ type: 'longSess', items: await LS.scan({ root: wb.api.paths().root, vibeDir: wb.api.paths().vibeDir, vm: longVm() }) });
              vscode.window.showInformationMessage(`${nm} 입력칸에 이어받기 글을 채웠습니다(요청 ${rv.requests}건, 고친 파일 ${rv.edits}개). 글을 확인하고 보내면 새 세션에서 이어집니다.`); break; }
            const ep = m.entrypoint === 'claude-vscode' ? 'claude-vscode' : 'claude-desktop';
            const r = await LS.handover({ file: src, outDir: path.join(wb.api.paths().vibeDir, 'orch', 'handover'), ctx: Number(m.ctx) || null, desktop: ep === 'claude-desktop' }); // 2026-12-08 데스크톱 = 새 세션이 작업 폴더를 먼저 옮기게 첫 줄에 적음
            const cwd = [r.folder, LS.winPath(m.cwd)].find(d => { try { return d && fs.statSync(String(d)).isDirectory(); } catch { return false; } }) || ''; // 2026-12-07 사용자 '프로젝트도 동일 프로젝트로 자동선택': 세션 첫 cwd 우선(마지막 cwd 는 cd 로 하위 폴더, /c/x 형태일 수 있음)
            const link = LS.openLink({ entrypoint: ep, cwd, prompt: r.prompt, scheme: vscode.env.uriScheme }); let opened = false; try { opened = await vscode.env.openExternal(link); } catch { opened = await vscode.env.openExternal(vscode.Uri.parse(link)); } // 문자열로 넘김 = 퍼센트 인코딩 그대로(Uri.parse 후 다시 문자열로 바꾸면 인코딩이 바뀔 수 있어 대비), 안 되면 Uri
            const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(r.file)); await vscode.window.showTextDocument(doc, { preview: false, preserveFocus: true });
            if (opened) { try { LS.markMoved({ vibeDir: wb.api.paths().vibeDir, file: src }); wb.post({ type: 'longSess', items: await LS.scan({ root: wb.api.paths().root, vibeDir: wb.api.paths().vibeDir, vm: longVm() }) }); } catch (e) { require('./orch-errlog').note('workbench', 'orch:handover moved', e); } } // 2026-12-07 사용자: 옮긴 세션은 VMO 알림에서 바로 뺌. 이전 대화를 다시 쓰면 다시 알림
            if (opened) vscode.window.showInformationMessage(`${ep === 'claude-vscode' ? 'VS Code' : '데스크톱'} 새 대화에 이어받기 글을 채웠습니다(요청 ${r.requests}건, 고친 파일 ${r.edits}개, 프로젝트 ${cwd || '미지정'}, 모델 ${r.model || '미확인'}). 글을 확인하고 보내면 옮겨지고, 모델이 다르면 새 대화가 먼저 이전 모델로 바꿉니다(앱이 바꿀지 물으면 허용). 이전 대화는 닫히지 않으니 더 쓰지 않습니다.`);
            else vscode.window.showWarningMessage(`새 대화를 열지 못했습니다. 열린 넘겨주기 문서 첫 줄을 새 대화에 붙여 넣으면 이어서 진행합니다.`);
          } catch (e) { require('./orch-errlog').note('workbench', 'orch:handover', e); vscode.window.showWarningMessage('넘겨주기를 하지 못했습니다: ' + ((e && e.message) || e)); } break; }
        // 2026-12-08 사용자 '새대화 옮기기 alert 이 보이지만 원하지 않을때 보류, 1시간 후 다시 확인' + '옮길 필요가 없을 경우 지우기나 새세션'
        //   보류 = .vibe/orch/handover/snooze.json 에 1시간 기록, 알림에서 뺌. 지우기 = 같은 창에서 앞 대화를 비움. 새 세션 = 이전 대화는 그대로 두고 빈 새 대화를 엶. 둘 다 넘겨주기 문서 없음
        case 'orch:longSnooze': case 'orch:longClear': case 'orch:longNew': {
          try { const LS = require('./orch-longsess'); const P0 = wb.api.paths(); const src = path.resolve(String(m.file || '')); const base = path.join(require('os').homedir(), '.claude', 'projects'); if (!src.toLowerCase().startsWith(base.toLowerCase() + path.sep) || !src.endsWith('.jsonl') || !fs.existsSync(src)) break;
            const rescan = async () => wb.post({ type: 'longSess', items: await LS.scan({ root: P0.root, vibeDir: P0.vibeDir, vm: longVm() }) });
            if (m.type === 'orch:longSnooze') { const z = LS.snooze({ vibeDir: P0.vibeDir, file: src }); const t = new Date(z.until); evt(P0, 'longsess.snooze', { file: path.basename(src), until: z.until }); await rescan(); vscode.window.showInformationMessage(`긴 대화 알림을 보류했습니다. ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')} 뒤에 다시 확인합니다.`); break; }
            const clear = m.type === 'orch:longClear'; const what = clear ? '지우기' : '새 세션';
            if (m.entrypoint === 'vm') { const sid = path.basename(src, '.jsonl'); const w = [...panels].find(x => x && !x.orch && x.claudeSession === sid && (m.wb == null || x.inst === m.wb)); const nm = w ? (w.free ? 'VMA' : 'VMU') : 'VMA';
              if (!w) { vscode.window.showWarningMessage('이 세션을 쓰는 VMA, VMU 창이 없습니다. 이미 새 세션으로 바뀌었거나 창이 닫혔습니다.'); await rescan(); break; }
              if (w.claudeProc) { vscode.window.showWarningMessage(`${nm} 가 응답 중입니다. 응답이 끝난 뒤 다시 누르세요.`); break; }
              if (clear) { w.post({ type: 'clearView' }); w.claudeSession = null; w._cpHist = []; w.post({ type: 'session', id: '' }); vmaSaveMeta(w, {}); w.post({ type: 'chat', role: 'meta', text: '긴 대화 지우기: 이 창을 새 세션으로 바꿈. 앞 대화는 넘기지 않음(이력 탭에 남음)' }); try { w.panel.reveal(undefined, false); } catch { } }
              else { const os = w.getState(); const nw = open(wb.api, { free: true, fresh: true }); // 12-08 fresh 없으면 열린 VMA 를 앞으로만 가져옴(4352줄)
                if (nw) { nw.setState(Object.assign(nw.getState(), { model: os.model || '', permissionMode: os.permissionMode })); setTimeout(() => { nw.post({ type: 'setMode', mode: os.permissionMode }); nw.post({ type: 'setModel', id: os.model || '', def: !os.model }); }, 900); } } // 개선안 20261214071618_SELF(R521): 원래 창 모델, 권한 모드 이어받음. setModel 이 웹뷰 상태를 저장하므로 setMode 를 먼저 보냄
              if (!clear) LS.snooze({ vibeDir: P0.vibeDir, file: src, ms: 24 * 3600000 }); // 새 세션 = 이전 창은 그대로라 같은 세션이 다시 뜨지 않게 하루 보류
              evt(P0, 'longsess.' + (clear ? 'clear' : 'new'), { file: path.basename(src), win: nm }); await rescan(); vscode.window.showInformationMessage(clear ? `${nm} 창을 새 세션으로 바꿨습니다. 앞 대화 내용은 넘기지 않았습니다.` : `새 VMA 창을 열었습니다. ${nm} 창의 이전 대화는 그대로 남아 있습니다.`); break; }
            const ep = m.entrypoint === 'claude-vscode' ? 'claude-vscode' : 'claude-desktop'; const app = ep === 'claude-vscode' ? 'VS Code' : '데스크톱';
            if (clear) { await vscode.env.clipboard.writeText('/clear'); LS.markMoved({ vibeDir: P0.vibeDir, file: src }); evt(P0, 'longsess.clear', { file: path.basename(src), app }); await rescan();
              vscode.window.showInformationMessage(`${app} 앱의 그 대화 입력칸에 붙여 넣고 보내세요(/clear 를 복사했습니다). 같은 대화 창에서 앞 내용을 비우고 새로 시작합니다. 앱 밖에서는 대화를 지울 수 없어 입력은 사람이 합니다.`); break; }
            const cwd = [LS.winPath(m.cwd)].find(d => { try { return d && fs.statSync(String(d)).isDirectory(); } catch { return false; } }) || '';
            let mNote = ''; { let td = ''; try { td = fs.mkdtempSync(path.join(require('os').tmpdir(), 'vmlong-')); const md = (await LS.handover({ file: src, outDir: td })).model; if (md) mNote = `이전 대화 모델 ${md}. 이 세션 모델이 다르면 다른 일보다 먼저 mcp__ccd_session_mgmt__set_session_model(session_id "self", model "${md}") 로 바꿈(도구가 없으면 사용자에게 /model ${md} 입력을 요청)`; } catch (e) { require('./orch-errlog').note('workbench', 'orch:longNew model', e); } if (td) try { fs.rmSync(td, { recursive: true, force: true }); } catch { } } // 개선안 20261214071618_SELF(R521): 모델 한 줄만 넘김. 대화 내용은 넘기지 않고 임시 문서는 지움
            const link = LS.openLink({ entrypoint: ep, cwd, prompt: mNote, scheme: vscode.env.uriScheme }); let opened = false; try { opened = await vscode.env.openExternal(link); } catch { opened = await vscode.env.openExternal(vscode.Uri.parse(link)); }
            if (opened) { LS.markMoved({ vibeDir: P0.vibeDir, file: src }); evt(P0, 'longsess.new', { file: path.basename(src), app }); await rescan(); vscode.window.showInformationMessage(`${app} 에서 빈 새 대화를 열었습니다. 이전 대화는 그대로 남고, 더 쓰면 다시 알림에 올라옵니다.`); }
            else vscode.window.showWarningMessage(`${app} 새 대화를 열지 못했습니다.`);
          } catch (e) { require('./orch-errlog').note('workbench', m.type, e); vscode.window.showWarningMessage('처리하지 못했습니다: ' + ((e && e.message) || e)); } break; }
        case 'orch:needAct': { /* 2026-12-10 사용자 지시: VMO 상단 사람 확인 필요 줄의 확인, 보류, 제거(한 건, 일괄). 확인 = 창 이동 없이 에이전트 조치 대기열(수동, userAsked 로 줄에서 빠짐), 보류 = 1시간 뒤 다시 알림(snoozeUntil, wakeSnoozed), 제거 = 사건 닫음 */
          const ow = require('./orch-watch'); const ids = (Array.isArray(m.ids) ? m.ids : []).map(String).slice(0, 200); const act = String(m.act || '');
          const live = ids.map(id => ow.get(id)).filter(x => x && x.status === 'need-user'); if (!live.length) break;
          if (act === 'confirm') { orchAck(wb, `사람 확인 ${live.length}건 확인 처리(조치 실행)`, () => { const ag = require('./orch-agent'); const miss = live.filter(x => !ag.enqueue(x.id, true)).map(x => x.id); return miss.length ? { ok: live.length > miss.length, why: `이미 대기열에 있거나 조치 중: ${miss.join(', ')}` } : { ok: true }; }, { queue: true }); }
          else if (act === 'snooze') { const until = Date.now() + 3600000; const hm = new Date(until).toTimeString().slice(0, 5); for (const x of live) ow.update(x.id, { snoozeUntil: until, snoozeN: (Number(x.snoozeN) || 0) + 1 }, { by: '사용자', what: `보류. ${hm} 에 확인 필요 줄에 다시 알림` }); }
          else if (act === 'remove') { for (const x of live) ow.update(x.id, { status: 'closed' }, { by: '사용자', what: '제거(확인 필요 줄)' }); }
          break; }
        case 'orch:needShown': { try { require('./orch-watch').markShown(Array.isArray(m.ids) ? m.ids : []); } catch (e) { require('./orch-errlog').note('workbench', 'orch:needShown', e); } break; } // 2026-11-26 개선안 20261126164446_VISION: 사람 확인 줄이 보인 시각
        case 'orch:incCloseMany': { const ow = require('./orch-watch'); for (const id of (Array.isArray(m.ids) ? m.ids : []).slice(0, 500)) { const x = ow.get(String(id)); if (x && (x.status === 'open' || x.status === 'need-user')) ow.update(x.id, { status: 'closed' }, { by: '사용자', what: '닫음(일괄)' }); } break; } // 2026-11-20 사건 일괄 닫기(조치 중, 해결, 닫은 사건은 건드리지 않음)
        case 'orch:incStatus': { require('./orch-watch').update(m.id, { status: m.status }, { by: '사용자', what: m.status === 'closed' ? '닫음' : m.status }); break; }
        case 'orch:quick': { // VMO 창 기능 버튼 — 라벨로 quick.json 항목을 찾아 실행
          if (m.label === SKILL_ITEM.label) { openSkillTable(api); break; } // 개선안 20261204194551_SELF: 환경설정 스킬 표(코드로 덧붙인 항목)
          const it = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items || []).find(x => x.label === m.label);
          if (!it) { wb.out('task', `기능 항목 없음: ${m.label}\n`, 'bad'); break; }
          if (it.kind === 'open' && wb.orch) { api.openPath(substQ(it.path, { root: p.root, id: '' })); break; }
          await onMsg({ type: 'quick', item: it, id: '' });
          break;
        }
        case 'quick': {
          const item = m.item;
          // 개선안 20261205162000_SELF(20261203133840_SELF): AS-IS 없는 프로젝트 = AS-IS 전용 메뉴(requiresAsis, 체인 asislive)는 실행하지 않고 해당없음 1줄
          { const cr = require('./chain-runner'); if (item && cr.needsAsis(item) && !cr.projectHasAsis(p.root)) { wb.out('task', `⏭ ${item.label || item.chainId || ''}: ${cr.ASIS_NA}\n`, 'warn'); evt(p, 'chain.block', { chain: item.chainId || '', label: item.label || '', why: 'noAsis', job: wb.jobId || '' }); break; } }
          if (!wb.orch && isCommonItem(p, item)) { // 기능은 VMO 창에서 실행
            const o = open(api, { orchestra: true, tab: /^(terminal|multi|server-stop|app)$/.test(item.kind) ? '' : 'task' });
            wb.out('task', `↪ 기능 "${item.label}", VMO 창에서 실행\n`, 'cmd');
            if (o && o.panel && o.panel._onQuick) await o.panel._onQuick({ type: 'quick', item, id: '' });
            break;
          }
          // 2026-12-03 공통 작업 창에서 화면 ID 가 필요한 메뉴 = 일반 Workbench 창(열린 창 먼저, 없으면 새 창)에서 실행
          if (wb.free && item && item.needsId) {
            const nw = open(api, {}); wb.out('task', `↪ "${item.label}" 은 화면 ID 가 필요해 VMU 창에서 실행\n`, 'cmd');
            if (nw && nw.panel && nw.panel._onQuick) await nw.panel._onQuick({ type: 'quick', item, id: String((nw.getState() || {}).id || '').toUpperCase() });
            break;
          }
          // 1.6: needsId 아이템은 묵시 재사용 금지 — 매번 QuickPick 로 명시 확인(유지/변경/목록선택/취소).
          let effId = id;
          if (item.needsId) {
            effId = await confirmScreenIdOrPick(wb, id || api.ctx.workspaceState.get(skey(api, 'vibeManager.lastId'), ''), item.label);
            if (!effId) { wb.out('task', `⛔ 취소됨 — "${item.label}"\n`, 'warn'); break; }
            if (effId !== id) {
              const s = wb.getState(); wb.setState(Object.assign({}, s, { id: effId }));
              api.ctx.workspaceState.update(skey(api, 'vibeManager.lastId'), effId);
              resetScreenSession(wb, id, effId);
              wb.post({ type: 'setId', id: effId });
              wb.post({ type: 'chat', role: 'meta', text: `화면 ID → ${effId} · 세션 리셋` });
            }
          }
          // 2026-10-28 사용자: 자동 보완 전 CheckList 가 최신이 아니면 먼저 실행 — quick 항목 preTask(예 S8.verifyIfStale, 최신이면 스크립트가 건너뜀).
          //   웹뷰가 보낸 item 에는 새 속성이 빠질 수 있어 quick.json 원본에서 다시 찾는다. 사전 단계가 실패해도 보완은 계속(CheckList 결과 없으면 기존 방식)
          {
            const src = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items).find(x => x.label === item.label) || item;
            // 2026-11-19 사용자: 메뉴 하나가 여러 작업(분류 → Claude 보완 → CheckList)을 하면 Flow 보드에 단계로 보이게 — quick 항목 flow(체인 steps 와 같은 형식)가 있으면 체인으로 실행
            if (Array.isArray(src.flow) && src.flow.length && item.kind === 'claude' && effId) {
              await wb.runChain(p, { label: item.label, chainId: src.flowId || 'menuFlow', steps: src.flow }, effId, effectiveHarness(m.harness, null, item, effId));
              break;
            }
            if (src.preTask && item.kind === 'claude' && effId) {
              wb.out('task', `\n── 사전 단계: ${src.preTask} (${effId}), ${item.label}\n`, 'cmd');
              const pc = await wb.runTaskStreaming(p, src.preTask, effId, { noConfirm: true, inFlow: true });
              if (pc == null) { wb.out('task', `사전 단계 취소. "${item.label}" 실행 안 함\n`, 'warn'); break; }
              // 2026-11-18 사용자: 자동 보완은 CheckList 기준으로만 — preTaskRequired 메뉴는 사전 단계 실패(종료코드≠0 · 4 = 같은 화면 CheckList 실행 중)나
              //   CheckList 결과(Doc/verify/<ID>/fixlist.csv) 없음이면 보완하지 않고 멈춘다. 그 밖 메뉴(🔗·🩺·🧾)는 종전대로 경고 후 계속
              const flp = path.join(verifyDirOf(p), effId, 'fixlist.csv');
              if (src.preTaskRequired && (pc !== 0 || !fs.existsSync(flp))) {
                const why = pc !== 0 ? `사전 단계 종료코드 ${pc}${pc === 4 ? '(같은 화면 CheckList 실행 중)' : ''}` : `CheckList 결과 없음(${path.relative(p.root, flp)})`;
                wb.out('task', `${why}. "${item.label}" 은 CheckList 조치 필요 행을 기준으로만 보완하므로 실행하지 않음. CheckList 를 먼저 정상 완료한 뒤 다시 실행\n`, 'warn');
                try { wb.post({ type: 'chat', role: 'meta', text: `⛔ ${item.label} 중단 — ${why}` }); } catch (e) { /* 표시 실패는 무시 */ }
                break;
              }
              if (pc !== 0) wb.out('task', `사전 단계 종료코드 ${pc}. CheckList 결과 없이(또는 직전 결과로) 보완을 계속합니다\n`, 'warn');
            }
          }
          const taskId = item.kind === 'task' ? item.task : null;
          // 1.9.36: 즉시 끝나는 메뉴(터미널·서버·Git·브라우저)는 실행 사실만 작업 이력에 남긴다
          if (/^(terminal|multi|server-stop|app|browser|git-common-sync|git-common-sync-be|git-upload-ui|git-upload|git-status|work-mode)$/.test(item.kind)) { try { history.event(Object.assign({}, p, { pageDirOf: api.pageDirOf }), effId, `menu_${item.kind}`, item.label); } catch { } }
          const h = effectiveHarness(m.harness, taskId, item, effId);
          if (item.kind === 'task') await wb.runTaskStreaming(p, item.task, effId);
          else if (item.kind === 'chain') { // 1.8.8: 순차 체인(파싱→…→문서 등)
            // 1.9.2: 화면 ID 확정(QuickPick) 뒤 두 번째 모달 확인창은 없앤다 — 바깥 클릭/Esc 로 조용히 취소돼 "실행이 안 된다" 로 보였음(사용자 지시 "신규 ID 넣으면 바로 진행").
            //        대신 비차단 알림으로 시작을 알리고, 내용(item.confirm)은 Task Log 에 남긴다. 중지는 워크벤치 ⏹ 중지.
            if (item.confirm) wb.out('task', `ℹ ${item.confirm}\n`, '');
            await wb.runChain(p, item, effId, h); // 시작 알림 = runChain 검사 통과 뒤 1번(R319)
          }
          else if (item.kind === 'claude' && item.prefill) {
            // 1.9.13: 사용자 입력이 필요한 프롬프트(🛠️ 기존 화면 보완)는 바로 보내지 않고 채팅 입력창에 채워 둔다 — 사용자가 [보완 요청] 을 적고 전송(사용자 신고 "입력하기 전에 실행됨")
            const text = substQ(item.prompt, { root: p.root, id: effId });
            wb.post({ type: 'prefill', text }); try { wb.panel.reveal(undefined, false); } catch { }
            wb.out('task', `📝 ${item.label}: 채팅 입력창에 프롬프트를 채웠습니다. 맨 아래 [보완 요청] 에 수정 내용을 적고 전송하세요(보내기 전에는 실행되지 않음)
`, 'cmd');
            vscode.window.showInformationMessage(`VibeManager 📝 ${item.label}: 채팅 입력창 맨 아래 [보완 요청] 에 내용을 적고 전송하세요`);
          }
          else if (item.kind === 'claude') {
            // 1.9.10: 🩹 E2E 오류 보완을 메뉴에서 직접 실행하면 ${kind}/${round}/${step} 이 치환되지 않은 채 전달됐다(수선 기록 15:38).
            //   프롬프트에 ${kind} 가 있으면 종류를 고르게 하고(기본 = 최근 FAIL 행의 종류), round = E2E_REPAIR.md 의 '## 수선' 수 + 1,
            //   끝나면 item.afterTask(예 "S7.${kind}")로 그 E2E 단계를 바로 재실행해 수선 효과를 확인한다(사용자 신고 "보완했는데 오류 지속").
            if (item.verdict === 'repair') {
              await wb.repairE2E(p, item, effId, h);
              const srcR = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items).find(x => x.label === item.label) || item;
              if (srcR.postTask && effId) { wb.out('task', `\n── 후속 단계: ${srcR.postTask} (${effId}), 클라우드 이관 파일 사전 생성\n`, 'cmd'); await wb.runTaskStreaming(p, srcR.postTask, effId, { noConfirm: true, inFlow: true }); }
              break;
            }
            const vars = { root: p.root, id: effId };
            if (/\$\{kind\}/.test(item.prompt || '')) {
              const kinds = ['smoke', 'crud', 'auth', 'authcrud'];
              let def = 'smoke'; try { const rows = fs.readFileSync(e2eSummaryFile(p, effId), 'utf8').split(/\r?\n/).filter(l => l.includes(`"${effId}"`) && l.includes('"FAIL"')); const m = rows.length && /^"[^"]*","([^"]*)"/.exec(rows[0]); if (m && kinds.includes(m[1])) def = m[1]; } catch { }
              const pick = await require('./vm-popup').showQuickPick(kinds.map(k => ({ label: k, description: k === def ? '최근 FAIL' : '' })).sort((a, b) => (a.label === def ? -1 : 0) - (b.label === def ? -1 : 0)), { placeHolder: `수선할 E2E 종류 (${effId})`, ignoreFocusOut: true });
              if (!pick) return;
              let round = 1; try { const md = fs.readFileSync(path.join(p.genDir, effId, 'E2E_REPAIR.md'), 'utf8'); round = (md.match(/^## 수선 /gm) || []).length + 1; } catch { }
              Object.assign(vars, { kind: pick.label, round, step: '수동 실행' });
            }
            const r = await wb.askClaude(p, substQ(item.prompt, vars), h, { source: 'menu', label: item.label, menu: item.label });
            // 2026-10-30 사용자: 생성·보완이 끝나면 클라우드 이관 파일을 미리 만들어 둔다 — quick 항목 postTask(예 S5.cloudStage). 실패해도 보완 결과에는 영향 없음
            await claudeMenuAfter(wb, p, item.label, r, effId); // 증명 · 후속 단계(재개 때도 같은 함수)
            const rerun = !!(item.afterTask && vars.kind && r && r.ok);
            if (rerun) { const tid = substQ(item.afterTask, vars); wb.out('task', `\n↻ 보완 뒤 재실행: ${tid} ${effId}\n`, 'cmd'); await wb.runTaskStreaming(p, tid, effId, { noConfirm: true, rerun: true, preset: { mode: 'auto' } }); }
            else if (item.afterTask && vars.kind && r && !r.ok) wb.out('task', `✖ 수선 AI Agent 오류(exit ${r.code}). 재실행 생략\n`, 'bad');
          }
          else if (item.kind === 'work-mode') { // 1.9.37: 🧭 작업 모드 — 쓰기는 set_scope.py 하나로
            const cur = workMode(p);
            const opts = [
              { label: 'UI/DB MODE', code: 'DB_FE', description: cur.code === 'DB_FE' ? '현재' : '', detail: '제약 없이 개발·수정, Git Download & Merge 때 로컬 소스 보호, 클라우드 이관 = DB + FE·BE' },
              { label: 'DB MODE', code: 'DB_ONLY', description: cur.code === 'DB_ONLY' ? '현재' : '', detail: 'DB·META 만 개발·수정, FE·BE 는 가이드만, Git Download & Merge 때 로컬 소스 보호 안 함, 클라우드 이관 = DB 만' }];
            const pick = await require('./vm-popup').showQuickPick(opts, { placeHolder: `작업 모드 선택 (현재 ${cur.name}). CheckList 는 모드와 무관하게 전체 수행`, ignoreFocusOut: true });
            if (!pick) break;
            if (pick.code === cur.code) { wb.out('task', `🧭 작업 모드 변경 없음: ${cur.name}\n`, ''); break; }
            const sc = await wb.spawnStream(p, `"${p.python || 'python'}"`, [`"${require('./vm-settings-env').scriptOf(p, 'set_scope.py')}"`, pick.code], { env: { PYTHONIOENCODING: 'utf-8' } }, 'task', '작업 모드 변경');
            const now = workMode(p);
            wb.post({ type: 'workMode', label: workModeLabel(p), code: workMode(p).code });
            if (sc === 0 && now.code === pick.code) { wb.out('task', `🧭 작업 모드 → ${now.name}\n`, 'ok'); vscode.window.showInformationMessage(`VibeManager 🧭 작업 모드 → ${now.name}`); }
            else { wb.out('task', `✖ 작업 모드 변경 실패(exit ${sc}). 현재 ${now.name}\n`, 'bad'); vscode.window.showErrorMessage(`VibeManager 작업 모드 변경 실패. 현재 ${now.name}`); }
            api.record('quick', `${item.label} ${cur.name}→${now.name}`);
          }
          else if (item.kind === 'command') vscode.commands.executeCommand(item.command);
          else if (item.kind === 'flowtab') { wb.post({ type: 'tab', key: 'flow', kind: 'flow', title: '📊 FLOW', sub: 'FLOW: 화면별 단계 진척(파싱→…→E2E 4단계)', editable: false, canEditor: false, canOS: false }); } // 1.9.0: FLOW = 고정 탭에서 제외, 메뉴로 여는 탭
          else if (item.kind === 'terminal' || item.kind === 'multi' || item.kind === 'server-stop' || item.kind === 'app') {
            const all = promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items);
            const items = item.kind === 'multi' ? item.items.map(l => all.find(x => x.label === l)).filter(Boolean) : [item];
            for (const it of items) {
              const name = it.name || it.label;
              if (it.kind === 'server-stop') { await wb.stopServer(p, it, name); continue; } // 1.8.1: Finish
              if (it.kind === 'app') { await wb.launchApp(p, it, name); continue; } // 2026-11-12: 창 프로그램 실행(As-Is 런처)
              const cwd = substQ(it.cwd, p);
              if (!fs.existsSync(cwd)) { wb.out('task', `폴더 없음: ${cwd}\n`, 'bad'); continue; }
              if (serverSvc.isRunning(name)) { wb.out('task', `${name} 이미 실행 중\n`, 'warn'); continue; }
              // 1.7.9: 포트 선점검 — 이미 LISTEN 이면 점유 프로세스 이름을 보여주고 기동하지 않는다(종료는 사용자 판단 · F5FltSrv 등 VPN 프로세스 보호)
              if (it.port) { const occ = portOwner(it.port); if (occ) { wb.out('task', `⏸ ${name} 기동 생략. 포트 ${it.port} 이미 사용 중: ${occ}\n   재기동하려면 그 프로세스를 먼저 종료하세요(VPN 관련 프로세스면 종료 금지).\n`, 'warn', 1); wb.post({ type: 'chat', role: 'meta', text: `⏸ ${name}: 포트 ${it.port} 이미 사용 중 (${occ}), 기동 생략` }); continue; } }
              wb.startServerStream(p, it, cwd, name);
            }
          }
          else if (item.kind === 'git-upload-ui') {
            // 1.8.2: 화면 하나의 FE 소스만 공통소스 Git(common) 에 올린다.
            //   방식 = common/<base> 트리 + 선택 파일만 얹은 커밋(임시 인덱스 · 작업 브랜치와 무관) → <fetch URL> 로 feat/<id>-<날짜> 푸시.
            //   원격 'common' 의 push URL(no_push) 은 바꾸지 않고 fetch URL 을 명시적으로 사용. 삭제 파일은 반영하지 않는다(추가·수정만).
            const cwd = substQ(item.cwd, p); const ID = (effId || '').toUpperCase(); const pcU = projConf(p); const feNm = pcU.feDir || 'FE';
            const git = (args, opts) => { const r = cp.spawnSync('git', args, Object.assign({ cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 }, opts || {})); return { code: r.status, out: ((r.stdout || '') + (r.stderr || '')).trim() }; };
            const rel = f => path.relative(cwd, f).split(path.sep).join('/');
            // ① 페이지 폴더 — register.json → 없으면 __asis-mapping__.md 에 ID 가 있는 pages 폴더 → 없으면 직접 입력
            let pageAbs = api.pageDirOf(ID) || '';
            if (!pageAbs || !fs.existsSync(pageAbs)) {
              pageAbs = '';
              const featRoot = path.join(cwd, 'features');
              try { for (const f of fs.readdirSync(featRoot)) { const pg = path.join(featRoot, f, 'src', 'pages'); if (!fs.existsSync(pg)) continue; for (const d of fs.readdirSync(pg)) { const mp = path.join(pg, d, '__asis-mapping__.md'); if (fs.existsSync(mp) && new RegExp(`\\b${ID}\\b`).test(fs.readFileSync(mp, 'utf8').slice(0, 4000))) { pageAbs = path.join(pg, d); break; } } if (pageAbs) break; } } catch { }
              // 2026-11-23 R3: 찾기(폴더 선택 창)로 고름 → nscm-fe 기준 상대경로로 바꿔 넣음. 직접 입력은 선택 창을 취소했을 때만.
              if (!pageAbs) {
                const picked = await vscode.window.showOpenDialog({ canSelectFolders: true, canSelectFiles: false, canSelectMany: false, defaultUri: vscode.Uri.file(fs.existsSync(featRoot) ? featRoot : cwd), openLabel: `${ID} 페이지 폴더 선택`, title: `${ID} 페이지 폴더 (${feNm} 아래)` });
                if (picked && picked[0]) { const relPick = path.relative(cwd, picked[0].fsPath).split(path.sep).join('/'); if (relPick.startsWith('..') || path.isAbsolute(relPick)) { wb.out('task', `${feNm} 밖 폴더: ${picked[0].fsPath}\n`, 'bad'); return; } pageAbs = path.join(cwd, relPick); }
                else { const v = await require('./vm-popup').showInputBox({ prompt: `${ID} 페이지 폴더 (${feNm} 기준 상대경로)`, placeHolder: 'features/supply/src/pages/xxx', ignoreFocusOut: true }); if (!v) return; pageAbs = path.join(cwd, v.trim()); }
              }
              if (!fs.existsSync(pageAbs)) { wb.out('task', `페이지 폴더 없음: ${pageAbs}\n`, 'bad'); return; }
            }
            const pageRel = rel(pageAbs); const pageBase = path.basename(pageAbs);
            const walkFiles = (dir, out = []) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name); if (e.isDirectory()) { if (!/node_modules|\.git/.test(e.name)) walkFiles(f, out); } else out.push(f); } return out; };
            const pageFiles = walkFiles(pageAbs).map(rel);
            // ② 그 화면을 참조하는 변경 파일(라우트 등록·feature index·i18n 등) — 경로/내용에 pageDir 이름 또는 ID
            const st = git(['status', '--porcelain', '-uall']).out.split(/\r?\n/).filter(Boolean).map(l => l.slice(3).replace(/^.* -> /, '').replace(/^"|"$/g, ''));
            //   경로 = pageDir 이름 또는 ID 포함 · 내용 = pageDir 이름(import 경로 등) 포함. 내용의 ID 만으로는 잡지 않는다(다른 화면의 대사표·문서가 ID 를 언급해 섞여 들어옴 — 2026-10-20 실측 shipment-working-day).
            //   다른 화면 폴더(src/pages/<다른 dir>/) 안의 파일은 이 화면의 소스가 아니므로 제외.
            const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const pathRe = new RegExp(`${escRe(pageBase)}|\\b${ID}\\b`, 'i'); const bodyRe = new RegExp(escRe(pageBase), 'i');
            const otherPage = f => /(^|\/)src\/pages\/[^/]+\//.test(f) && !f.startsWith(pageRel + '/');
            const related = st.filter(f => !f.startsWith(pageRel + '/') && f !== pageRel && !otherPage(f)).filter(f => { if (pathRe.test(f)) return true; try { const full = path.join(cwd, f); return fs.existsSync(full) && fs.statSync(full).size < 2 * 1024 * 1024 && bodyRe.test(fs.readFileSync(full, 'utf8')); } catch { return false; } });
            // ⛔ 업로드 금지 영역(사용자 지시 2026-10-20: Source Backup 이외에는 VibeManager 관련 소스 절대 업로드 금지) + 화면 소스 허용 영역
            //    금지: tools/ · VibeManager · Harness · .vibe · .claude · _artifacts · Doc/ · .husky · 루트 설정류   /   허용: features/ · apps/web/src/ · packages/ 아래 소스만
            const DENY_RE = /(^|\/)(tools|\.vibe|\.claude|_artifacts|Doc|\.husky|node_modules|dist|build)(\/|$)|VibeManager|Harness|\.vsix$|\.env(\.|$)/i;
            const ALLOW_RE = /^(features|apps\/web\/src|packages)\//;
            const guard = f => !DENY_RE.test(f) && ALLOW_RE.test(f);
            const relatedOk = related.filter(guard); const relatedDenied = related.filter(f => !guard(f));
            if (relatedDenied.length) wb.out('task', `ℹ 업로드 대상에서 제외(허용 영역 밖): ${relatedDenied.slice(0, 8).join(', ')}${relatedDenied.length > 8 ? ' …' : ''}\n`, 'warn');
            // 후보 = 이 화면의 페이지 폴더 + 이 화면을 참조하는 변경 파일 뿐 — 그 밖의 변경 파일은 선택지에 올리지 않는다("특정 UI ID 기준으로 작업된 소스만")
            const picks = [
              ...pageFiles.filter(guard).map(f => ({ label: f, description: '페이지 폴더', picked: true, _f: f })),
              ...relatedOk.map(f => ({ label: f, description: '이 화면 참조(변경됨)', picked: true, _f: f })),
            ];
            if (!picks.length) { wb.out('task', `⛔ 업로드할 화면 소스가 없음 (${pageRel})\n`, 'warn'); return; }
            const sel = await require('./vm-popup').showQuickPick(picks, { canPickMany: true, title: `Source Upload(UI) · ${ID} · ${pageRel}`, placeHolder: `업로드할 파일 선택: ${ID} 화면 소스만 (페이지 폴더 + 이 화면 참조 변경 파일)`, ignoreFocusOut: true, matchOnDescription: true });
            if (!sel || !sel.length) { wb.out('task', `⛔ 취소. 선택 파일 없음\n`, 'warn'); return; }
            const files = sel.map(x => x._f);
            const leak = files.filter(f => !guard(f));
            if (leak.length) { wb.out('task', `⛔ 업로드 중단. 허용 영역 밖 파일 포함: ${leak.join(', ')}\n`, 'bad'); vscode.window.showErrorMessage(`VibeManager ⛔ Source Upload(UI): VibeManager/도구 소스는 업로드할 수 없습니다 (${leak[0]})`); return; }
            // 2026-11-24 R10: 계정·원격 주소를 명시해 실행(PC 로컬 원격 설정·전역 git 계정에 기대지 않음). 기준 = 사용자 지시 2026-11-05 (Upload = gyucheollee297 · eunjoo-hwang/nscm-fe.git). quick.json url·credUser 가 있으면 그 값.
            //   개선안 20261202111246_SELF: 기본값 = 현재 프로젝트 설정(projConf feRepoUrl, feCredUser). 없으면 다른 프로젝트 주소로 대체하지 않고 멈춤
            const url = String(item.url || pcU.feRepoUrl || '').trim(); if (!url) { wb.out('task', `⛔ 화면 소스 올리기 중단: 프로젝트 ${pcU.id || '(id 없음)'} 의 FE 저장소 주소 설정 없음(vibe/project.json git.uploadUi.url 또는 harness.json project.feRepoUrl)\n`, 'bad'); vscode.window.showErrorMessage(`VibeManager ⛔ Source Upload(UI): 프로젝트 ${pcU.id || ''} FE 저장소 주소 설정 없음`); return; } if (!/^(https?:\/\/|ssh:\/\/|git@|file:\/\/|[A-Za-z]:[\\/]|\/)/.test(url)) { wb.out('task', `업로드 원격 URL 형식 오류: ${url}\n`, 'bad'); return; }
            const credUser = String(item.credUser || pcU.feCredUser || '').trim(); const credArgs = credUser ? ['-c', `credential.https://github.com.username=${credUser}`, '-c', 'credential.https://github.com.helper=manager'] : []; // 2026-12-15: PC 전역 github.com 자격 증명 도우미가 gh(계정 leekc297)로 바뀌어 gyucheollee297 토큰을 못 받음(could not read Password). Windows 자격 증명 관리자(manager)를 이 명령에만 뒤에 붙임. 전역 설정은 바꾸지 않음
           
            // 2026-12-07 VM 설정 화면 연결, 계정 묶음: 기준 브랜치 = vibe/project.json git.uploadUi.baseBranch 먼저(설정 화면에서 바꾼 값), 없으면 quick.json, 그다음 main
            const upB = String(require('./vm-settings-conn').gitConf(p, 'uploadUi').baseBranch || '').trim();
            const base = (upB && /^[A-Za-z0-9._\/-]{1,100}$/.test(upB) ? upB : '') || item.baseBranch || 'main'; const d = history.nowLocal().slice(0, 10).replace(/-/g, '');
            const tipRef = `refs/remotes/${item.remote || 'common'}/${base}`;
            // 1.9.17: 파일마다 '내 작업분'만 올린다(사용자 지시 2026-10-22) — 공통 최신을 받은 뒤 tools/CommonSync/common_sync.py --upload-prepare 가
            //   전체(신규·공통 무변경) / 내 수정분만 3-way(공통도 바뀜 · d.ts = 이 화면 메뉴 키 블록만 · locales = 키 단위) / 제외(동일·내 편집 없음·충돌) 를 판정해 올릴 내용을 만든다.
            //   종전엔 로컬 파일 전체를 공통 트리에 얹어 공통의 다른 사람 수정분을 덮을 수 있었고, 경로 접두(nscm-fe/)도 빠져 있었다.
            wb.post({ type: 'showTab', tab: 'log', auto: true });
            wb.out('task', `▶ Source Upload(UI) ${ID}: 공통 최신 받기, 파일별 내 작업분 판정\n`, 'cmd');
            const fr = git([...credArgs, 'fetch', url, `${base}:${tipRef}`]); wb.out('task', `$ git fetch ${base} (계정 ${credUser})\n${fr.out.split(/\r?\n/).slice(-3).join('\n')}\n`, fr.code === 0 ? '' : 'bad'); if (fr.code !== 0) { wb.out('task', `✖ 공통 최신 받기 실패. 업로드 중단\n`, 'bad'); return; }
            const stampU = history.nowLocal().slice(0, 19).replace(/[:T]/g, '').replace(/-/g, ''); const prepDir = path.join(p.root, '.vibe', 'upload', `${ID}_${stampU}`);
            fs.mkdirSync(prepDir, { recursive: true }); const listF = path.join(prepDir, 'files.txt'); const sumF = path.join(prepDir, 'summary.json');
            fs.writeFileSync(listF, files.join('\n'), 'utf8');
            const syncPy = path.join(p.root, 'tools', 'CommonSync', 'common_sync.py');
            const pr = cp.spawnSync(p.python || 'python', [syncPy, '--upload-prepare', '--fe', cwd, '--tip', tipRef, '--keys', ID, '--files-from', listF, '--out', prepDir, '--summary', sumF], { cwd: p.root, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
            wb.out('task', ((pr.stdout || '') + (pr.stderr || '')).trim() + '\n', pr.status === 0 ? '' : 'bad');
            let prep = null; try { prep = JSON.parse(fs.readFileSync(sumF, 'utf8')); } catch { }
            if (pr.status !== 0 || !prep || !prep.ok) { wb.out('task', `✖ 업로드 준비 실패. 중단 (${path.relative(p.root, prepDir)})\n`, 'bad'); return; }
            const upl = prep.files.filter(f => /^(whole-new|whole-mine|merged-mine)$/.test(f.mode));
            const byMode = m => prep.files.filter(f => f.mode === m);
            const conf = byMode('conflict'), notmine = byMode('skip-notmine');
            wb.openTab(p, path.join(prepDir, 'UPLOAD_PREP.md'));
            if (!upl.length) { wb.out('task', `⛔ 올릴 내 작업분이 없습니다. 선택 ${files.length}개가 동일/내 편집 없음/충돌${conf.length ? ` (충돌 ${conf.length}: ${path.relative(p.root, path.join(prepDir, 'conflicts'))})` : ''}\n`, 'warn'); return; }
            const sumTxt = `올릴 파일 ${upl.length}: 전체 ${byMode('whole-new').length + byMode('whole-mine').length}(신규 ${byMode('whole-new').length}·공통 무변경 ${byMode('whole-mine').length}) · 내 수정분만 병합 ${byMode('merged-mine').length}\n제외: 공통과 동일 ${byMode('skip-same').length} · 내 편집 없음(옛 판본) ${notmine.length} · 로컬 없음 ${byMode('skip-missing').length} · 충돌 ${conf.length}${conf.length ? `\n충돌(올리지 않음): ${conf.map(f => f.rel.split('/').pop()).slice(0, 6).join(', ')}` : ''}`;
            // 공통 저장소 이력(브랜치·커밋 메시지)에도 도구 이름·경로를 남기지 않는다
            const TRACE_RE = /Vibe_?Manager|VibeManager|Harness|TobeGen|Fact ?Pack|CommonSync|\.vibe\b|tools[/\\]|Doc[/\\](asisfacts|tobefacts|gen|gap|e2e|recon|golden)/i;
            const branch = await require('./vm-popup').showInputBox({ prompt: `푸시할 브랜치 (원격 ${url.replace(/\/\/[^@]+@/, '//')})`, value: `feat/${ID.toLowerCase()}-${d}`, ignoreFocusOut: true, validateInput: v => !/^[\w./-]+$/.test(v.trim()) ? '브랜치 이름 형식' : TRACE_RE.test(v) ? '쓸 수 없는 이름이 들어 있습니다' : null }); if (!branch) return;
            const msg = await require('./vm-popup').showInputBox({ prompt: '커밋 메시지', value: `feat(${ID}): ${pageBase} 화면 소스 업로드 (${upl.length} files)`, ignoreFocusOut: true, validateInput: v => TRACE_RE.test(v) ? '쓸 수 없는 이름이 들어 있습니다' : null }); if (!msg) return;
            const ok = await vscode.window.showWarningMessage(`${ID} → ${url.replace(/\/\/[^@]+@/, '//')} 의 ${branch.trim()} (base: ${base} ${String(prep.tip).slice(0, 9)})`, { modal: true, detail: `${sumTxt}\n\n공통 최신 위에 내 작업분만 얹은 커밋입니다(파일별 판정: UPLOAD_PREP.md 탭). 진행할까요?` }, '업로드');
            if (ok !== '업로드') return;
            wb.out('task', `▶ Source Upload(UI) ${ID}\n  repo ${cwd}\n  base ${item.remote}/${base} ${String(prep.tip).slice(0, 9)} · branch ${branch.trim()} · 올릴 파일 ${upl.length} / 선택 ${files.length} · 경로 접두 '${prep.prefix}'\n`, 'cmd');
            const step = (label, args, env) => { const r = git(args, env ? { env: Object.assign({}, process.env, env) } : undefined); wb.out('task', `$ git ${args.join(' ').slice(0, 160)}\n${r.out ? r.out.split(/\r?\n/).slice(-6).join('\n') + '\n' : ''}`, r.code === 0 ? '' : 'bad'); if (r.code !== 0) throw new Error(`${label} 실패 (exit ${r.code}): ${r.out.split(/\r?\n/).slice(-2).join(' ')}`); return r.out; };
            const idx = path.join(require('os').tmpdir(), `vibe_ui_upload_${Date.now()}.idx`); const genv = { GIT_INDEX_FILE: idx };
            // 푸시 전 게이트: nscm-fe 의 pre-push 훅은 `pnpm type-check`(이 PC 는 pnpm 금지 → 항상 실패)와 현재 작업 브랜치 이름만 보고,
            //   우리가 올리는 건 작업 트리가 아니라 'common/<base> + 선택 파일' 합성 커밋이다 → 훅 대신 하네스 게이트(check.js --final)를 페이지에 돌리고 --no-verify 로 푸시
            const checkJs = path.join(p.harnessDir || path.join(p.root, 'tools', 'Harness'), 'check.js');
            if (fs.existsSync(checkJs)) {
              const g = cp.spawnSync(p.node || 'node', [checkJs, '--page', pageAbs, '--id', ID, '--final', '--json'], { cwd: p.root, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
              const line = ((g.stdout || '') + '').split(/\r?\n/).find(l => l.startsWith('{')); let gate = null; try { gate = JSON.parse(line); } catch { }
              const blk = gate ? Number(gate.block || 0) : -1;
              wb.out('task', `게이트 check.js --final: ${gate ? `BLOCK ${gate.block} / WARN ${gate.warn}` : '판정 실패(출력 해석 불가)'}\n`, blk === 0 ? 'ok' : 'warn');
              if (blk !== 0) { const go = await vscode.window.showWarningMessage(`${ID} 하네스 게이트 ${gate ? `BLOCK ${gate.block}` : '판정 실패'}. 그래도 업로드할까요?`, { modal: true }, '그래도 업로드'); if (go !== '그래도 업로드') { wb.out('task', `⛔ 업로드 중단. 게이트 미통과 (Doc/gen/${ID}/CHECK.md 확인)\n`, 'warn'); return; } }
            }
            try {
              // 판정 때 받은 공통 최신(tipRef) 그대로 — 그 위에 준비된 내용(전체/내 수정분)만 공통 트리 경로(prefix + 상대경로)로 얹는다
              step('read-tree', ['read-tree', prep.tip], genv);
              const info = upl.map(f => { const sha = step('hash-object', ['hash-object', '-w', '--path', f.path, f.out]).trim(); return `100644 ${sha}\t${f.path}`; });
              const ui = cp.spawnSync('git', ['update-index', '--index-info'], { cwd, input: info.join('\n') + '\n', encoding: 'utf8', windowsHide: true, env: Object.assign({}, process.env, genv) });
              wb.out('task', `$ git update-index --index-info (${info.length}건)\n${((ui.stdout || '') + (ui.stderr || '')).trim()}\n`, ui.status === 0 ? '' : 'bad'); if (ui.status !== 0) throw new Error(`update-index 실패 (exit ${ui.status})`);
              const tree = step('write-tree', ['write-tree'], genv).trim();
              const changedN = git(['diff-tree', '-r', '--name-only', prep.tip, tree]).out.split(/\r?\n/).filter(Boolean);
              wb.out('task', `공통 최신 대비 바뀌는 파일 ${changedN.length}건${changedN.length ? ': ' + changedN.slice(0, 10).join(', ') : ''}\n`, changedN.length === upl.length ? 'ok' : 'warn');
              if (changedN.some(f => !upl.some(u => u.path === f))) throw new Error(`준비하지 않은 파일이 커밋에 섞임: ${changedN.filter(f => !upl.some(u => u.path === f)).slice(0, 5).join(', ')}`);
              const commit = step('commit-tree', ['commit-tree', tree, '-p', prep.tip, '-m', msg.trim()]).trim();
              step('push', [...credArgs, 'push', '--no-verify', url, `${commit}:refs/heads/${branch.trim()}`]); // pre-push(pnpm type-check·현재 브랜치명 검사)는 합성 커밋과 무관 → 위 하네스 게이트로 대체
              const web = url.replace(/\/\/[^@]+@/, '//').replace(/\.git$/, '') + `/tree/${branch.trim()}`;
              wb.out('task', `✅ 업로드 완료: ${upl.length}개 파일(선택 ${files.length}), 커밋 ${commit.slice(0, 10)}, ${web}\n   (로컬 작업 브랜치와 인덱스는 그대로, 판정 ${path.relative(p.root, path.join(prepDir, 'UPLOAD_PREP.md'))})\n`, 'ok');
              wb.post({ type: 'chat', role: 'meta', text: `✅ Source Upload(UI) ${ID} → ${branch.trim()} (${upl.length} files)` });
              Promise.resolve(vscode.window.showInformationMessage(`VibeManager ✅ ${ID} 소스 ${upl.length}개 → ${branch.trim()} 업로드 완료`, '브라우저로 열기')).then(a => { if (a) vscode.env.openExternal(vscode.Uri.parse(web)); }, () => { });
            } catch (e) {
              wb.out('task', `✖ ${e.message}\n   (권한 거부 403 이면 ${url.replace(/\/\/[^@]+@/, '//').replace(/\.git$/, '')} 에 push 권한이 없는 계정입니다. 저장소 소유자에게 요청)\n`, 'bad');
              vscode.window.showErrorMessage(`VibeManager ✖ Source Upload(UI) 실패: ${e.message.slice(0, 160)}`);
            } finally { try { fs.rmSync(idx, { force: true }); } catch { } }
            api.record('quick', `${item.label} ${ID} ${branch ? branch.trim() : ''}`);
            break;
          }
          else if (item.kind === 'git-upload') {
            const cwd = substQ(item.cwd, p);
            // 개선안 20261202133233_SELF(R341): VM 백업 계정, 원격 확인. 어긋나면 add, commit, push 전에 멈춤
            const bk = vmBackupTarget(item, vmBackupConf(p)); // 2026-12-07 project.json git.backup url, branch
            if (bk.err) { wb.out('task', `✖ ${item.label} 멈춤: ${bk.err}. 설정 위치 VM 설정 > 환경설정 > 연결, 계정(vibe/project.json git.backup), quick.json Source Backup credUser\n`, 'bad'); api.record('quick', `${item.label} backup target ${bk.err}`); vscode.window.showErrorMessage(`VibeManager ✖ ${item.label} 멈춤: ${bk.err}`); break; }
            // 1.9.9: autoMessage(quick.json, 예 "BACKUP_${ts}") 가 있으면 메시지 입력·확인 없이 바로 add → commit → push (사용자 지시 2026-10-21: Source Backup 은 "BACKUP_YYYYMMDD_HH24MISS" 로 자동)
            let msg, ok;
            if (item.autoMessage) {
              const d = new Date(); const pad = n => String(n).padStart(2, '0');
              const ts = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
              msg = substQ(item.autoMessage, { ts, id: effId || '' }); ok = 'push 실행';
              wb.out('task', `⬆️ ${item.label}: 커밋 메시지 "${msg}" (자동), push ${bk.url} ${bk.branch} (계정 ${bk.user})\n`, 'cmd');
            } else {
              msg = await require('./vm-popup').showInputBox({ prompt: `커밋 메시지 (${item.remote}/${bk.branch} 로 push). 화면 작업은 MNU_ID 명시 (예: feat(DMF0052): …)`, ignoreFocusOut: true });
              if (!msg) return;
              ok = await vscode.window.showWarningMessage(`전체 stage(.gitignore 적용) → commit → push ${bk.url} ${bk.branch} (계정 ${bk.user})`, { modal: true }, 'push 실행', 'status 만');
              if (!ok) return;
            }
            // 1.8.6: push 에만 자격증명 사용자명 1회 지정(credUser · 전역 git 설정 변경 없음) — 이 PC 전역 username 이 사내 계정이라 비대화 push 가 인증 실패하던 문제
            // 개선안 20261202133233_SELF: 계정은 VM_BACKUP 값만 씀(quick.json credUser 가 없어도 PC 전역 계정으로 가지 않음)
            const cred = bk.credArg;
            if (ok === 'status 만') { wb.spawnStream(p, 'cmd', ['/c', 'git status -s'], { spawn: { cwd }, env: { GIT_TERMINAL_PROMPT: '0' } }, 'task', item.label); break; }
            // 2.0.x(2026-11-17): git add -A 중 git.exe 2.56.0.4 가 0xC0000005(오프셋 0x15dcd6)로 비정상 종료해 .git/index.lock 이 남았고
            //   (Windows 이벤트 로그 Application 1000: 11-11 20:50·21:26 · 11-17 16:23), 이후 실행이 "index.lock: File exists" 로 실패했다.
            //   같은 조건 재현(임시 인덱스 · 11-17 16:36~16:45)에서는 충돌이 다시 나지 않았고, 실패 2회는 모두 add 도중 Doc/asislive/_cmd_* 파일이 사라진 것(AS-IS 런처 명령 대기열).
            //   보완: ① 실행 전 잠금 점검 ② 단계별 실행·종료코드 보고 ③ LF/CRLF 경고 억제 ④ _cmd_* 대기열 제외 ⑤ add 실패 시 잠금 정리 후 최대 3회 시도
            if ([...wb.procs.values()].some(x => x.label && x.label.startsWith(item.label))) { wb.out('task', `⏸ ${item.label} 이미 실행 중. 끝날 때까지 기다리세요\n`, 'warn'); break; }
            // 2026-11-25 R57: 잠금 점검을 공용 gitLockGate 로 뺐다(git-merge 와 같이 씀). 다른 git 쓰기 작업이 있으면 중단 대신 끝날 때까지 대기
            const clearLock = () => gitLockGate(wb, cwd, item.label);
            if (!(await clearLock())) break;
            wb.out('task', `ℹ git add -A 가 끝나기 전에 중지·창 닫기를 하면 index.lock 이 남습니다(다음 실행 때 자동 정리)\n`, '');
            const env = { GIT_TERMINAL_PROMPT: '0' };
            const run = (sub, args) => wb.spawnStream(p, 'cmd', ['/c', `git ${args}`], { spawn: { cwd }, env }, 'task', `${item.label} ${sub}`);
            const t0 = Date.now(); const sec = () => Math.round((Date.now() - t0) / 1000);
            // AS-IS 런처 명령 대기열(Doc/asislive/_cmd_*: 실행 중 파일 생성·삭제)은 백업 대상에서 제외 — add 도중 파일이 사라져 실패(fatal: adding files failed)하던 원인
            const EXCL = ':(exclude)Doc/asislive/_cmd_*';
            const why = c => c === 3221225477 || c === -1073741819 || c === 139 ? 'git.exe 비정상 종료(0xC0000005)' : c === 128 ? 'git 오류(파일 사라짐·잠금 등)' : `exit ${c}`;
            // 2026-11-17 사용자: 저장소 전체 한 번 add 대신 폴더 묶음별 add. 재현(임시 인덱스): 전체 add 2회 충돌(5.59s · 187s) · 폴더 48묶음 add 충돌 0.
            //   묶음 = git status -z 의 바뀐 경로(삭제 포함)를 최상위 폴더로 묶음 · Doc · _artifacts · tools 는 한 단계 더 나눔. 묶음마다 실패 시 잠금 정리 후 최대 3회.
            const stOut = cp.spawnSync('git', ['-c', 'core.quotepath=false', 'status', '--porcelain=v1', '-z', '-uall'], { cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 });
            if (stOut.status !== 0) { wb.out('task', `✖ ${item.label} 실패 — git status exit ${stOut.status}: ${String(stOut.stderr || '').trim().slice(0, 300)}\n`, 'bad'); api.record('quick', `${item.label} status exit ${stOut.status}`); break; }
            const grp = new Map(); const ent = String(stOut.stdout || '').split('\0');
            for (let i = 0; i < ent.length; i++) {
              const e = ent[i]; if (e.length < 4) continue; const xy = e.slice(0, 2); const fp = e.slice(3);
              if (xy[0] === 'R' || xy[0] === 'C') i++; // -z 의 이름 변경 항목은 다음 칸이 원래 경로
              if (/^Doc\/asislive\/_cmd_/.test(fp)) continue;
              const seg = fp.split('/'); const k = seg.length > 2 && /^(Doc|_artifacts|tools)$/.test(seg[0]) ? seg[0] + '/' + seg[1] : seg[0];
              grp.set(k, (grp.get(k) || 0) + 1);
            }
            const groups = [...grp.keys()].sort();
            const addLog = path.join(p.vibeDir, 'logs', `${history.nowLocal().slice(0, 19).replace(/[:.]/g, '-')}____Source_Backup_add_groups.log`);
            try { fs.mkdirSync(path.dirname(addLog), { recursive: true }); fs.writeFileSync(addLog, `Source Backup 폴더 묶음별 add, 묶음 ${groups.length}, 경로 ${[...grp.values()].reduce((a, b) => a + b, 0)}\n`); } catch { }
            const logA = s => { try { fs.appendFileSync(addLog, s); } catch { } };
            wb.out('task', `▶ ${item.label} 1/3 add: 폴더 묶음 ${groups.length}개, 바뀐 경로 ${[...grp.values()].reduce((a, b) => a + b, 0)}개 (Doc/asislive/_cmd_* 제외), 로그 ${path.basename(addLog)}\n`, 'cmd');
            const addOne = (g, skip) => new Promise(res => {
              const child = cp.spawn('git', ['-c', 'core.safecrlf=false', '-c', 'core.quotepath=false', 'add', '-A', '--', g, EXCL, ...skip.map(f => `:(exclude,literal)${f}`)], { cwd, windowsHide: true, env: Object.assign({}, process.env, env) });
              const key = `bkadd_${Date.now()}_${Math.random()}`; wb.procs.set(key, { child, label: `${item.label} add ${g}` }); wb.updateBusy();
              let err = ''; child.stderr.on('data', d => { err += d; }); child.stdout.on('data', () => { });
              const fin = c => { wb.procs.delete(key); wb.updateBusy(); res({ c, err: err.replace(/warning: (in the working copy of|LF will be replaced|CRLF will be replaced)[^\n]*\n?/g, '').trim() }); };
              child.on('error', e => { err += e.message; fin(-3); }); child.on('close', c => fin(c == null ? -4 : c));
            });
            // 2026-11-17 사용자: 수정 중(사라짐·잠김·읽기 실패)인 파일 때문에 실패하면 그 파일만 대상에서 빼고 나머지는 올린다.
            //   git 이 파일을 지목한 오류 = 그 파일만 제외하고 같은 묶음 다시(최대 20개) · 파일을 지목하지 못한 비정상 종료 = 3회 시도 후 그 묶음만 건너뜀 · 둘 다 끝에 목록 보고
            const badFiles = err => { const s = new Set(); const R = [/unable to index file '([^']+)'/g, /open\("([^"]+)"\)/g, /unable to stat '([^']+)'/g, /(?:short read|read error) while indexing (.+?)\s*$/gm, /failed to insert into database[\s\S]*?'([^']+)'/g];
              for (const re of R) { let m; while ((m = re.exec(err))) { const f = m[1].replace(/\\/g, '/').replace(/^\.\//, ''); if (f && !/index\.lock$/.test(f)) s.add(f); } } return [...s]; };
            const skipped = [], skippedGroups = []; let c1 = 0;
            for (let gi = 0; gi < groups.length && c1 !== -2; gi++) {
              const g = groups[gi]; const skip = []; let crash = 0, done = false;
              while (!done) {
                const g0 = Date.now(); const r = await addOne(g, skip); const gs = ((Date.now() - g0) / 1000).toFixed(1);
                logA(`${history.nowLocal().slice(11, 19)} [${gi + 1}/${groups.length}] ${g} (${grp.get(g)}) 제외 ${skip.length} exit ${r.c} ${gs}s${r.err ? '\n   ' + r.err.slice(0, 600).replace(/\n/g, '\n   ') : ''}\n`);
                if (r.c === 0) { wb.out('task', `  ✓ [${gi + 1}/${groups.length}] ${g} · ${grp.get(g)}개 · ${gs}s${skip.length ? ` · 수정 중 파일 ${skip.length}개 제외` : ''}${crash ? ` (재시도 ${crash})` : ''}\n`, ''); done = true; break; }
                const files = badFiles(r.err).filter(f => !skip.includes(f));
                if (files.length && skip.length + files.length <= 20) {
                  skip.push(...files); skipped.push(...files.map(f => ({ f, why: (r.err.match(new RegExp('[^\\n]*' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\n]*')) || [''])[0].trim().slice(0, 160) })));
                  wb.out('task', `  ⚠ [${gi + 1}/${groups.length}] ${g}: 수정 중 파일 제외 후 다시: ${files.join(', ').slice(0, 300)}\n`, 'warn');
                  api.record('quick', `${item.label} add ${g} skip ${files.length}`);
                  if (!(await clearLock())) { c1 = -2; break; } continue;
                }
                crash++;
                wb.out('task', `  ⚠ [${gi + 1}/${groups.length}] ${g} ${crash}회차 실패: ${why(r.c)}${r.err ? ' · ' + r.err.split('\n').pop().slice(0, 200) : ''}${crash < 3 ? ' · 잠금 정리 후 다시 시도' : ' · 이 묶음은 건너뜀'}\n`, 'warn');
                api.record('quick', `${item.label} add ${g} try${crash} exit ${r.c}`);
                await new Promise(rs => setTimeout(rs, 3000)); if (!(await clearLock())) { c1 = -2; break; }
                if (crash >= 3) { skippedGroups.push({ g, n: grp.get(g), why: why(r.c) }); done = true; }
              }
            }
            if (c1 === -2) { wb.out('task', `✖ ${item.label} 중단. index.lock 을 다른 git 작업이 사용 중 (${sec()}s), 로그 ${path.basename(addLog)}\n`, 'bad'); api.record('quick', `${item.label} add lock busy`); break; }
            if (skipped.length || skippedGroups.length) {
              const lines = [...skipped.map(s => `   - ${s.f}${s.why ? '  ← ' + s.why : ''}`), ...skippedGroups.map(s => `   - [묶음] ${s.g} (${s.n}개) ← ${s.why}`)];
              logA(`\n이번 백업에서 제외 ${skipped.length}개 파일 · ${skippedGroups.length}개 묶음:\n${lines.join('\n')}\n`);
              wb.out('task', `⚠ 이번 백업에서 제외: 수정 중 파일 ${skipped.length}개${skippedGroups.length ? ` · 건너뛴 묶음 ${skippedGroups.length}개` : ''} (다음 백업 때 다시 대상):\n${lines.slice(0, 30).join('\n')}${lines.length > 30 ? `\n   … 외 ${lines.length - 30}개 (로그 참조)` : ''}\n`, 'warn');
            }
            wb.out('task', `✅ 1/3 add 완료: 묶음 ${groups.length - skippedGroups.length}/${groups.length}개 (${sec()}s)\n`, 'ok');
            const staged = cp.spawnSync('git', ['diff', '--cached', '--quiet'], { cwd, windowsHide: true }).status; // 0 = 바뀐 것 없음 · 1 = 있음
            if (staged === 1) {
              const c2 = await run('2/3 commit', backupCommitArgs(msg)); // 2026-11-26 20261126165225_INC: 자동 정리 끔
              if (c2 !== 0) { wb.out('task', `✖ ${item.label} 실패 — 2/3 commit exit ${c2} (${sec()}s)\n`, 'bad'); api.record('quick', `${item.label} commit exit ${c2}`); break; }
            } else wb.out('task', `ℹ 2/3 commit 생략. 바뀐 파일 없음\n`, '');
            // 2026-11-23(20261123113703_INC): push 가 HTTP 500·sideband 끊김으로 실패하면 30초 뒤 1회 재시도 · 다시 실패하면 미push 커밋 파일 수와 대용량 경로 출력
            let pushErr = false; const PUSH_RETRY_RE = /HTTP 500|\b500\b.*(Internal|error)|sideband|unexpected disconnect|remote end hung up|early EOF|RPC failed/i;
            // 개선안 20261202133233_SELF: 원격 이름(origin) 대신 VM_BACKUP URL 을 명시해 push. 성공하면 원격 추적 기준(remote/branch)을 push 한 커밋으로 맞춤(push 전 검사, 실패 안내가 씀)
            const pushOnce = sub => wb.spawnStream(p, 'cmd', ['/c', `git ${cred}push ${bk.url} ${bk.branch}:refs/heads/${bk.branch}`], { spawn: { cwd }, env, onLine: ln => { if (PUSH_RETRY_RE.test(ln)) pushErr = true; } }, 'task', `${item.label} ${sub}`);
            { // 2026-11-26 개선안 20261126164857_INC(후 2): push 전 .gitignore 제외 경로, 100MB 넘는 파일 = 멈춤 · 50MB 넘는 파일 = 경고
              const pc = prePushCheck(cwd, `${item.remote}/${bk.branch}`); const mb = n => `${(n / 1048576).toFixed(1)}MB`;
              if (pc.skipped) wb.out('task', `ℹ push 전 검사 건너뜀: ${pc.skipped}\n`, '');
              if (pc.warn.length) wb.out('task', `⚠ push 전 검사: 50MB 넘는 파일 ${pc.warn.length}개(GitHub 경고 대상, push 는 진행)\n${pc.warn.slice(0, 20).map(x => `   - ${x.f} ${mb(x.size)}`).join('\n')}\n`, 'warn');
              if (!pc.ok) {
                const lines = [...pc.ignored.map(x => `   - [.gitignore 제외 경로] ${x.f} ${mb(x.size)}`), ...pc.stop.map(x => `   - [100MB 초과] ${x.f} ${mb(x.size)}`)];
                wb.out('task', `✖ ${item.label} push 멈춤: 미push 커밋(${item.remote}/${bk.branch}..HEAD)에 .gitignore 제외 경로 ${pc.ignored.length}개, 100MB 넘는 파일 ${pc.stop.length}개\n${lines.slice(0, 40).join('\n')}${lines.length > 40 ? `\n   … 외 ${lines.length - 40}개` : ''}\n   커밋에서 빼려면 git rm --cached 와 커밋 정리가 필요함(사용자 확인 뒤)\n`, 'bad');
                api.record('quick', `${item.label} push blocked ignored ${pc.ignored.length} big ${pc.stop.length}`); break;
              }
            }
            let c3 = await pushOnce('3/3 push');
            if (c3 !== 0 && pushErr) {
              wb.out('task', `⚠ 3/3 push exit ${c3}: HTTP 500·sideband 끊김. 30초 뒤 1회 다시 시도\n`, 'warn'); api.record('quick', `${item.label} push retry`);
              await new Promise(rs => setTimeout(rs, 30000)); pushErr = false; c3 = await pushOnce('3/3 push 재시도');
              if (c3 !== 0) {
                const up = `${item.remote}/${bk.branch}`;
                const nf = cp.spawnSync('git', ['-c', 'core.quotepath=false', 'diff', '--name-only', `${up}..HEAD`], { cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 });
                const files = String(nf.stdout || '').split(/\r?\n/).filter(Boolean);
                const big = new Map(); for (const f of files) { const sg = f.split('/'); const k = sg.slice(0, Math.min(sg.length - 1, 4)).join('/') || f; let sz = 0; try { sz = fs.statSync(path.join(cwd, f)).size; } catch { } const o = big.get(k) || { n: 0, sz: 0 }; o.n++; o.sz += sz; big.set(k, o); }
                const top = [...big.entries()].sort((a, b) => b[1].sz - a[1].sz).slice(0, 10).map(([k, o]) => `   - ${k}: ${o.n}파일 ${(o.sz / 1048576).toFixed(0)}M`);
                wb.out('task', `✖ 재시도도 실패. 미push 커밋(${up}..HEAD) 파일 ${files.length}개, 큰 경로 순:\n${top.join('\n')}\n   대용량 생성물은 .gitignore 추가와 git rm --cached 로 커밋에서 빼야 합니다\n`, 'bad');
              }
            }
            if (c3 !== 0) { wb.out('task', `✖ ${item.label} 실패: 3/3 push exit ${c3} (${sec()}s). 커밋은 로컬에 남아 있습니다(다시 실행하면 push 부터)\n`, 'bad'); api.record('quick', `${item.label} push exit ${c3}`); break; }
            { const ur = cp.spawnSync('git', ['update-ref', `refs/remotes/${item.remote}/${bk.branch}`, `refs/heads/${bk.branch}`], { cwd, encoding: 'utf8', windowsHide: true });
              if (ur.status !== 0) wb.out('task', `⚠ 원격 추적 기준 ${item.remote}/${bk.branch} 갱신 실패(exit ${ur.status}): ${String(ur.stderr || '').trim().slice(0, 200)}\n`, 'warn'); }
            const head = cp.spawnSync('git', ['log', '-1', '--format=%h %s'], { cwd, encoding: 'utf8', windowsHide: true }).stdout.trim();
            wb.out('task', `✅ ${item.label} 완료: ${head} → ${bk.url} ${bk.branch} (계정 ${bk.user}, ${sec()}s)\n`, 'ok');
            wb.out('task', `ℹ git 저장소 정리(git maintenance run)는 백업 밖에서 실행. 백업 commit 은 자동 정리를 끄고 함\n`, ''); // 2026-11-26 20261126165225_INC
            vscode.window.showInformationMessage(`VibeManager ✅ ${item.label} 완료 — ${head}`);
          }
          else if (item.kind === 'git-common-sync' || item.kind === 'git-common-sync-be') {
            // 1.9.17: ⬇️🔀 Source Download & Merge — 공통소스 다운로드 규칙(메모리 reference_repo_upload_download_commands §2 · 회차 README 08-25~10-14) 도구화.
            //   ① fetch + 미리보기(dry-run: 파일별 공통 채택 / 내 소스 유지 / 내 수정분 3-way / d.ts 블록 / locales 키 / 결정 대기) → ② 확인 → ③ 적용(같은 커밋일 때만) · 백업 · README · 기준선 갱신.
            //   git merge/pull 은 쓰지 않는다(사내 GitLab 이력과 섞임). 푸시 없음(remote common push URL = no_push 확인 후에만 진행).
            const syncPy = path.join(p.root, 'tools', 'CommonSync', 'common_sync.py'); const q = s => `"${s}"`;
            const sumDir = path.join(p.root, '.vibe', 'common_sync'); fs.mkdirSync(sumDir, { recursive: true });
            // 2.0.5: FE 와 BE 를 메뉴로 나눴다 — Source Download & Merge = FE(nscm-fe)만 · Source Download & Merge(BE) = BE(nscm-be/src)만(필요할 때만 받는다)
            const beOnly = item.kind === 'git-common-sync-be'; const arArg = ['--areas', beOnly ? 'be' : 'fe'];
            const sumF = path.join(sumDir, beOnly ? 'last_summary_be.json' : 'last_summary.json'); try { fs.rmSync(sumF, { force: true }); } catch { }
            // 1.9.37: 작업 모드 — DB MODE = 로컬 소스 보호 안 함(--overwrite-local) · UI/DB MODE = 기존 보호 병합. 미리보기·적용이 같은 값을 쓰도록 여기서 한 번만 읽는다
            // 2026-11-26 R115: 작업 모드 이름은 프롬프트 창 하단 보조 줄에만 표시. Console 에는 DB MODE 에서 실제 덮어쓴 파일이 있을 때만 건수 경고
            const wmSync = workMode(p); const owArg = wmSync.db ? ['--overwrite-local'] : [];
            // 2026-12-07 사용자 지시 '설정에 GIT DOWNLOAD 주소, 계정' → VM 설정 화면 연결, 계정 묶음이 쓰는 vibe/project.json git.download 값(url, branch, credUser, remote)을 common_sync.py 에 넘김. 값이 없으면 종전 기본(remote.common.url, main, gyucheollee297)
            const cn = require('./vm-settings-conn'); const dlC = cn.gitConf(p, 'download'); const dlArg = []; const okv = (k, v) => !!v && cn.checkVal(k, v) === '' && /^[^"&|<>^%\s]+$/.test(v); // 형식이 맞는 값만 넘김(명령 줄 특수 문자 차단)
            const dv = k => String(dlC[k] || '').trim();
            if (okv('url', dv('url'))) dlArg.push('--url', q(dv('url'))); if (okv('branch', dv('branch'))) dlArg.push('--branch', dv('branch'));
            if (okv('credUser', dv('credUser'))) dlArg.push('--cred-user', dv('credUser')); if (okv('branch', dv('remote'))) dlArg.push('--remote', dv('remote'));
            arArg.push(...dlArg);
            const env = { PYTHONIOENCODING: 'utf-8', GIT_TERMINAL_PROMPT: '0' };
            const pcS = projConf(p); const beSrcNm = `BE(${pcS.beDir ? pcS.beDir + '/src' : 'src'})`;
            wb.out('task', `▶ ${item.label} 1/2: 공통 최신 받기와 파일별 판정(${beOnly ? beSrcNm : pcS.feLabel}, 미리보기, 파일 변경 없음)\n`, 'cmd');
            const c1 = await wb.spawnStream(p, q(p.python || 'python'), [q(syncPy), '--dry-run', ...arArg, ...owArg, '--summary', q(sumF)], { env }, 'task', `${item.label} 미리보기`);
            let s1 = null; try { s1 = JSON.parse(fs.readFileSync(sumF, 'utf8')); } catch { }
            if (c1 !== 0 || !s1 || !s1.ok) { wb.out('task', `✖ 미리보기 실패(exit ${c1}). 적용하지 않습니다\n`, 'bad'); vscode.window.showErrorMessage(`VibeManager ✖ ${item.label}: 미리보기 실패. Task Log 확인`); break; }
            if (!s1.changed) { wb.out('task', `✅ 공통소스 새 변경 없음 (기준선 ${String(s1.base).slice(0, 9)})\n`, 'ok'); vscode.window.showInformationMessage(`VibeManager ✅ 공통소스${beOnly ? '(BE)' : ''} 새 변경 없음`); break; }
            if (s1.report) wb.openTab(p, s1.report);
            const A = s1.actions || {};
            // 2.0.4: BE(nscm-be/src)도 같은 규칙으로 받는다 — 확인창에 FE·BE 건수를 나눠 보여 준다(도구가 areas 를 주지 않으면 FE 만)
            const AR = s1.areas || {}; const arLine = k => { const x = AR[k]; if (!x) return ''; const a = x.actions || {}; return `${k === 'be' ? beSrcNm : pcS.feLabel}: 공통 원문 ${a.write || 0} · 병합 ${a.merge || 0} · 삭제 ${a.delete || 0} · 로컬 유지 ${a.keep || 0}${x.pending ? ` · 결정 대기 ${x.pending}` : ''}${k === 'be' && !x.base ? ' · 기준선 없음(첫 회차라 공통 최신과 직접 대조)' : ''}`; };
            const loginTxt = (s1.be_login || []).map(x => `${x.ok ? '✔' : '⛔'} 로컬 로그인 점검: ${x.msg}`).join('\n');
            const areaTxt = [arLine('fe'), arLine('be')].filter(Boolean).join('\n') + (AR.be ? '\nBE 보호: 환경 파일(application·config·mybatis-config·logback·CORS)과 로컬 필수 유지 소스는 로컬 그대로. 로컬 기동용 설정은 없는 키만 보충. 빌드 설정(build.gradle 등), 저장소, 빌드 산출물은 쓰기 차단. 로컬은 SSO 에 접속하지 않고 ID 로그인을 유지합니다.\n' + loginTxt + '\nBE 가 바뀌면 재기동해야 반영됩니다.' : '');
            const detail = `기준선 ${String(s1.base).slice(0, 9)} → ${s1.tip_info}${s1.ancestor ? '' : ' (⚠ force-push 재작성)'}\n공통 신규 커밋 ${s1.commits} · 대상 파일 ${s1.changed}\n\n공통 원문 적용(내가 안 고친 파일·신규) ${A.write || 0}\n내 수정분 유지 + 공통 병합(3-way·d.ts·locales) ${A.merge || 0}\n삭제(내가 안 고친 파일) ${A.delete || 0}\n내 소스 유지 ${A.keep || 0}  (그중 결정 대기 ${s1.pending || 0}: 충돌 등, 자동 적용 안 함)\n\n${areaTxt}\n\n적용 전 바뀌는 로컬 파일은 _artifacts/_backup 에 백업됩니다. 미리보기: 열린 탭(PLAN).`;
            const detailDb = `⚠ DB MODE: 로컬 소스를 보호하지 않습니다.\n기준선 ${String(s1.base).slice(0, 9)} → ${s1.tip_info}${s1.ancestor ? '' : ' (⚠ force-push 재작성)'}\n\n공통 원문으로 덮어쓰기(내 편집본 포함) ${A.write || 0}\n삭제(공통이 지운 파일 · 내 편집본 포함) ${A.delete || 0}\n공통에 없는 로컬 전용 파일 유지 ${s1.local_only || 0}\n\n${areaTxt}\n\n적용 전 바뀌는 로컬 파일은 _artifacts/_backup 에 백업됩니다. 미리보기: 열린 탭(PLAN).`;
            const go = await vscode.window.showWarningMessage(wmSync.db ? `DB MODE: 로컬 ${beOnly ? 'BE ' : ''}소스 ${s1.changed}건을 공통소스로 덮어쓸까요?` : `공통소스${beOnly ? '(BE)' : ''} ${s1.changed}건을 내 소스에 반영할까요?`, { modal: true, detail: wmSync.db ? detailDb : detail }, '적용');
            if (go !== '적용') { wb.out('task', `⏹ 적용 취소. 미리보기만 남김 (${s1.report ? path.relative(p.root, s1.report) : ''})\n`, 'warn'); break; }
            wb.out('task', `▶ ${item.label} 2/2 적용 (공통 ${String(s1.tip).slice(0, 9)})\n`, 'cmd');
            const c2 = await wb.spawnStream(p, q(p.python || 'python'), [q(syncPy), '--apply', '--no-fetch', ...arArg, ...owArg, '--target', s1.tip, '--summary', q(sumF)], { env }, 'task', `${item.label} 적용`);
            let s2 = null; try { s2 = JSON.parse(fs.readFileSync(sumF, 'utf8')); } catch { }
            if (s2 && s2.report) wb.openTab(p, s2.report);
            if (wmSync.db && c2 === 0 && s2 && s2.ok) { const a2 = s2.actions || A; const ow = (a2.write || 0) + (a2.delete || 0); if (ow > 0) wb.out('task', `⚠ 로컬 소스 ${ow}건을 공통 원문으로 덮어씀(덮어쓰기 ${a2.write || 0} · 삭제 ${a2.delete || 0}, 내 편집본 포함)\n`, 'warn'); }
            if (c2 === 0 && s2 && s2.ok) { wb.out('task', `✅ 반영 완료: 기준선 ${String(s1.base).slice(0, 9)} → ${String(s1.tip).slice(0, 9)}, 결정 대기 ${s1.pending || 0}, 보고 ${path.relative(p.root, s2.report)}\n   다음: 결정 대기 파일 확인(README). FE 소스가 바뀌었으면 "타입체크 해줘"${s1.areas && s1.areas.be && ((s1.areas.be.actions || {}).write || (s1.areas.be.actions || {}).merge || (s1.areas.be.actions || {}).delete) ? '. BE 소스가 바뀜, BE 재기동 필요' : ''}\n`, 'ok'); vscode.window.showInformationMessage(`VibeManager ✅ 공통소스 반영 완료. 결정 대기 ${s1.pending || 0}건 (README 확인)`); }
            else { wb.out('task', `✖ 적용 실패(exit ${c2})${c2 === 3 ? '. 미리보기 이후 공통이 바뀜: 다시 실행' : c2 === 4 ? '. 적용 후 검증 실패: 기준선 미갱신, 백업으로 원복 가능' : ''}\n`, 'bad'); vscode.window.showErrorMessage(`VibeManager ✖ ${item.label} 적용 실패(exit ${c2}). Task Log 확인`); }
            api.record('quick', `${item.label} ${String(s1.base).slice(0, 9)}→${String(s1.tip).slice(0, 9)} exit ${c2}`);
          }
          else if (item.kind === 'git-merge') {
            const cwd = substQ(item.cwd, p);
            const gt = gitRemoteTarget(p, item);
            if (gt.err) { wb.out('task', `⛔ ${item.label} 중단: ${gt.err}\n`, 'bad'); vscode.window.showErrorMessage(`VIBEMATE ⛔ ${item.label}: ${gt.err}`); break; }
            const br = await require('./vm-popup').showInputBox({ prompt: `${gt.remote} 의 병합할 브랜치`, value: item.branch || 'main', ignoreFocusOut: true });
            if (!br) return;
            if (require('./vm-settings-conn').checkVal('branch', br)) { wb.out('task', `⛔ ${item.label} 중단: 브랜치 형식이 다름(${br})\n`, 'bad'); break; }
            const ok = await vscode.window.showWarningMessage(`git merge --no-ff ${gt.remote}/${br}. 충돌 시 출력에 표시됩니다(공용 패키지 foundation/shared 는 Hard Boundary).`, { modal: true }, '병합');
            if (ok !== '병합') return;
            // 2026-11-25 R57: merge 는 index 를 쓴다. 실행 전 다른 git 쓰기 작업 대기 · 남은 index.lock 정리(git-upload 와 같은 함수)
            if (!(await gitLockGate(wb, cwd, item.label))) break;
            // 개선안 20261211092839_SELF(R10): 계정과 URL 을 명시하고 인자 배열로 실행(shell 없음). fetch 가 실패하면 merge 하지 않음
            const gOpt = { spawn: { cwd, shell: false }, env: { GIT_TERMINAL_PROMPT: '0' } };
            if (await wb.spawnStream(p, 'git', gitFetchArgs(gt, br), gOpt, 'task', `${item.label} 1/2 fetch (계정 ${gt.user})`) !== 0) break;
            await wb.spawnStream(p, 'git', ['merge', '--no-ff', `${gt.remote}/${br}`], gOpt, 'task', `${item.label} 2/2 merge`);
          }
          else if (item.kind === 'git-status' || item.kind === 'git-fetch') {
            const cwd = substQ(item.cwd, p);
            if (item.kind === 'git-status') wb.spawnStream(p, 'cmd', ['/c', 'git status -s && git log --oneline -5'], { spawn: { cwd } }, 'task', item.label);
            else {
              const gt = gitRemoteTarget(p, item);
              if (gt.err) { wb.out('task', `⛔ ${item.label} 중단: ${gt.err}\n`, 'bad'); vscode.window.showErrorMessage(`VIBEMATE ⛔ ${item.label}: ${gt.err}`); break; }
              const gOpt = { spawn: { cwd, shell: false }, env: { GIT_TERMINAL_PROMPT: '0' } };
              if (await wb.spawnStream(p, 'git', gitFetchArgs(gt, '*'), gOpt, 'task', `${item.label} 1/3 fetch (계정 ${gt.user})`) !== 0) break;
              if (await wb.spawnStream(p, 'git', ['branch', '-r', '--list', `${gt.remote}/*`], gOpt, 'task', `${item.label} 2/3 branch`) !== 0) break;
              await wb.spawnStream(p, 'git', ['log', '--oneline', `HEAD..${gt.remote}/main`, '-20'], gOpt, 'task', `${item.label} 3/3 log`);
            }
          }
          else if (item.kind === 'browser') vscode.env.openExternal(vscode.Uri.parse(item.url));
          else if (item.kind === 'open') wb.openTab(p, substQ(item.path, { root: p.root, id: effId })); // 1.9.0: VMU 탭(없으면 안내)
          api.record('quick', `${item.label} ${effId}`);
          break;
        }
      }
    } catch (e) { vscode.window.showErrorMessage(`VMU: ${e.message}`); wb.out('task', `오류: ${e.message}\n`, 'bad'); }
  };

  panel._onQuick = onMsg; panel._wb = wb;
  // 개선안 20261204134509_SELF(R319): Status 단계, 작업 재개 = 실행이 끝나거나 중복, 취소로 돌아오면 누른 단추를 풂. 잠금 값은 웹뷰 slKey 와 같은 식
  panel.webview.onDidReceiveMessage(async m => {
    noteWv('in', wb, m); const lock = m && m.type === 'task' ? `task|${m.task}|${String(m.id || '').toUpperCase()}` : m && m.type === 'resumeRun' ? `resumeRun|${m.runId}` : '';
    try { return await onMsg(m); } finally { if (lock) wb.post({ type: 'startDone', lock }); }
  });
  return wb;
}

function ask(text, harness) { if (!lastWB) return; lastWB.askClaude(lastWB.api.paths(), text, harness, { source: 'prompt', text }); }
// 1.7.7: 확장 runShell 위임 — 열린 워크벤치가 있으면 거기서 스트리밍 실행(true), 없으면 false(호출측이 VS Code 작업으로 fallback)
async function runShell(task, vars, extraArgs) {
  if (!lastWB || !lastWB.panel || !panels.has(lastWB)) return false;
  const sid = (vars.inputs && (vars.inputs.id || (vars.inputs.ids || '').split(/\s+/)[0]) || '').toUpperCase();
  const key = taskRunKey(task.id, sid); // 2026-12-04 R319: runTaskStreaming 과 같은 키
  if (runningTasks.has(key)) { lastWB.runNotice(`이미 실행 중인 작업이라 다시 시작하지 않음: ${task.id}${sid ? ` ${sid}` : ''}`, true); return true; }
  runningTasks.add(key);
  try { runStarted(key); lastWB.runNotice(`작업 시작: ${task.title || task.id}${sid ? ` ${sid}` : ''}`); await lastWB.execShell(lastWB.api.paths(), task, vars, extraArgs || null, sid); } finally { runningTasks.delete(key); }
  return true;
}
async function quick(item, id, harness) {
  if (!lastWB || !lastWB.panel) return;
  const own = String((lastWB.getState() || {}).id || '').toUpperCase(); if (own) id = own;  // 1.9.28+: 사이드바 실행은 현재 창의 ID 로(공용 lastId 가 다른 창 ID 를 덮던 결함)
  try { lastWB.panel.webview.postMessage({ type: 'noop' }); } catch { }
  await lastWB.panel._onQuick({ type: 'quick', item, id, harness });
}
// 2026-12-07 사용자 지시 'VM SOURCE BACKUP 시 VMU 가 기동됨. VMO TASK LOG 에 보이면 됨': 사이드바 메뉴(runQuick)는 VMU 창을 먼저 열고(openWorkbench)
//   그 창이 공통 기능을 VMO 로 넘겨, VMU 가 없을 때 빈 VMU 창이 새로 생겼음. 공통 기능(isCommonItem)은 VMU 를 거치지 않고 VMO 창 Task Log 에서 바로 실행
//   반환 true = VMO 로 실행함, false = 공통 기능 아님(호출 측이 종전대로 VMU 경로)
async function quickCommon(api, item) {
  const p = api.paths();
  if (!item || !isCommonItem(p, item)) return false;
  const o = open(api, { orchestra: true, tab: /^(terminal|multi|server-stop|app)$/.test(item.kind) ? '' : 'task' });
  if (!o || !o.panel || !o.panel._onQuick) return false;
  o.out('task', `↪ 기능 "${item.label}", 사이드바 메뉴에서 VMO 창으로 실행\n`, 'cmd');
  evt(p, 'quick.route', { label: item.label || '', kind: item.kind || '', to: 'VMO', from: 'sidebar' });
  await o.panel._onQuick({ type: 'quick', item, id: '' });
  return true;
}

// 1.9.0: 확장(사이드바·steps open)에서 Workbench 탭으로 열기 — 열린 Workbench 가 없으면 false(호출 측이 에디터로)
function openTab(file, opts) { if (!lastWB) return false; return lastWB.openTab(lastWB.api.paths(), file, opts || {}); }
// 1.9.3: HTML 탭(대시보드 등 확장이 만든 화면) — render() 가 본문 HTML 을 돌려주고, 본문의 [data-action] 클릭은 onAction(action, dataset) 으로 전달. 🔄 = 다시 render
const htmlTabs = new Map();
function openHtmlTab(key, title, sub, render, onAction) {
  if (!lastWB) return false;
  htmlTabs.set(key, { title, sub, render, onAction });
  let html = ''; try { html = String(render() || ''); } catch (e) { html = `<div class="hint">렌더 실패: ${tabview.esc(e.message)}</div>`; }
  lastWB.post({ type: 'tab', key: 'html:' + key, kind: 'html', title, sub: sub || '', path: '', html, editable: false, canEditor: false, canOS: false, meta: '' });
  try { lastWB.panel.reveal(undefined, true); } catch { }
  return true;
}
function refreshHtmlTab(key) { const h = htmlTabs.get(key); if (!h || !lastWB) return false; return openHtmlTab(key, h.title, h.sub, h.render, h.onAction); }
// 1.9.31(2026-10-30 사용자): 탭 명칭 — 화면 ID 미지정 = VM#n(열린 창 순서) · 지정 = VM-<ID> · 같은 ID 창 2개 이상 = VM-<ID>#k(그 ID 창끼리 열린 순서)
// 2026-12-03 사용자 지시 'VMA 작업 완료 시점에 FOCUS 가 다른 곳에 있으면 탭 명칭에 종료 표시': 실행 끝(finish) 때 VMA 창이 활성 탭이 아니거나 VS Code 창에 포커스가 없으면 탭 이름 앞에 DONE_MARK.
//   그 탭을 다시 보면(활성 + 창 포커스) 지움
// 2026-12-04 사용자 지시 'VMA 에 FOCUS 가 있더라도 결과를 제시할 때 완료 표시': 포커스와 상관없이 실행 끝마다 표시. 다음 프롬프트 시작 때 지움(다른 탭·창에서 돌아와 다시 볼 때 지우는 것은 그대로)
const DONE_MARK = ''; // 2026-12-04 사용자 지시 '완료 표시 = CHECK 대신 로고에 색감을 주어 깜빡이는 효과': 탭 이름 앞 '✔ ' 를 없애고 탭 로고로 표시(doneIcon)
// 2026-12-04 사용자 지시 'VMU 와 VMA 는 쌍둥이. VMA 는 BATCH JOB, 일반 작업, VMU 는 UI 종속 작업이라는 차이만 두고 인터페이스, UI/UX 는 공통': 완료 표시(✔)도 VMU 창에 같은 규칙
function doneIcon(wb) { try { if (wb && wb.panel && wb.icons) wb.panel.iconPath = wb.doneMark ? wb.icons.done : wb.icons.base; } catch { /* 창 닫힘 */ } } // 2026-12-04 사용자 지시 '완료 표시 = CHECK 대신 로고에 색감을 주어 깜빡이는 효과'
function doneMark(wb) { try { if (!wb || !wb.panel || !panels.has(wb)) return false; wb.doneMark = true; doneIcon(wb); retitle(); return true; } catch { return false; } }
function doneClear(wb) { if (!wb || !wb.doneMark) return false; wb.doneMark = false; doneIcon(wb); retitle(); return true; }
// 개선안 20261205202756_SELF(R419): VMO 창은 panels 에 없어 따로 표시. 에이전트 입력창 작업의 끝(id 없는 end)만 대상, 사건 조치와 반영의 끝(id 있음)은 제외. VMO 탭 활성과 관계없이 표시
function orchDoneMark(wb, m) { try { if (!m || m.kind !== 'end' || m.id || !wb || wb !== orchWB || !wb.panel) return false; /* 20261214131133_SELF(R419 포커스와 관계없이): 탭 활성이어도 표시, 다음 프롬프트(orch:agentAsk)에 지움 */ wb.doneMark = true; doneIcon(wb); return true; } catch { return false; } }
let doneFocusSub = null;
function doneFocusWatch() { if (doneFocusSub) return; try { doneFocusSub = vscode.window.onDidChangeWindowState(st => { if (!st.focused) return; for (const w of [...panels, orchWB]) { try { if (w.doneMark && w.panel && w.panel.active) doneClear(w); } catch { } } }); } catch { } }
function retitle() {
  // 2026-12-03 공통 작업 창 = 설정 이름, 2개 이상이면 이름#k. 일반 창 번호(VM#n)에서 뺌
  const fr = [...panels].filter(w => w.free).sort((a, b) => a.inst - b.inst); const fnm = freeName();
  // 2026-12-03 이름 = 'VMA - 간단명칭'(freeLabel). 같은 이름 창이 2개 이상이면 #k
  const cntF = {}; for (const w of fr) { const l = freeLabel(w); cntF[l] = (cntF[l] || 0) + 1; } const seenF = {}; void fnm;
  fr.forEach((w, i) => { w.num = i + 1; const l = freeLabel(w); const t = (w.doneMark ? DONE_MARK : '') + (cntF[l] > 1 ? `${l}#${(seenF[l] = (seenF[l] || 0) + 1)}` : l); try { if (w.panel && w.panel.title !== t) w.panel.title = t; } catch { } });
  const ws = [...panels].filter(w => !w.free).sort((a, b) => a.inst - b.inst);
  const idOf = w => (w.titleId != null ? w.titleId : String((w.getState() || {}).id || '').trim().toUpperCase());
  const cnt = {}; for (const w of ws) { const k = idOf(w); if (k) cnt[k] = (cnt[k] || 0) + 1; }
  const seen = {}; let n = 0;
  for (const w of ws) {
    const k = idOf(w); w.num = ++n;
    const t = (w.doneMark ? DONE_MARK : '') + (!k ? `VMU#${w.num}` : (cnt[k] > 1 ? `VMU-${k}#${(seen[k] = (seen[k] || 0) + 1)}` : `VMU-${k}`)); // 2026-12-03 사용자 지시 'VM WORKBENCH 명명 = VMU(UI 종속 작업)' · 2026-12-04 완료 표시 공통
    try { if (w.panel && w.panel.title !== t) w.panel.title = t; } catch { }
  }
}
function currentId() { return lastWB && panels.has(lastWB) ? String((lastWB.getState() || {}).id || '').toUpperCase() : ''; }  // 1.9.28+: 현재 창의 ID
function showTab(tab) { if (!lastWB) return false; lastWB.post({ type: 'showTab', tab }); try { lastWB.panel.reveal(undefined, true); } catch { } return true; }
function openDiff(key, title, aText, bText, aLabel, bLabel, sub) { if (!lastWB) return false; lastWB.openDiffTab(key, title, aText, bText, aLabel, bLabel, sub); return true; }
function openFlowTab() { if (!lastWB) return false; lastWB.post({ type: 'tab', key: 'flow', kind: 'flow', title: '📊 FLOW', sub: 'FLOW: 화면별 단계 진척(파싱→…→E2E 4단계)', editable: false, canEditor: false, canOS: false }); try { lastWB.panel.reveal(undefined, true); } catch { } return true; }
// FLOW 독립 패널(flow-panel.js)의 ★ 끝까지 — Workbench 를 열고 같은 판정으로 체인 실행
async function runFlowEnd(id) { await vscode.commands.executeCommand('vibeManager.openWorkbench'); if (!lastWB || !lastWB.panel) return false; await lastWB.flowEnd(lastWB.api.paths(), id); return true; }
// 2026-11-19 VMO P7: 창 없는 실행기 — Workbench 창과 같은 WB 실행기(체인·작업·Claude)를 창 없이 만든다(업무 작업창이 화면마다 1개씩 쓴다).
//   출력은 opts.sink(msg) 로 간다. 창 목록·창 번호·저장 상태(workspaceState)에는 넣지 않는다. 알림 창은 띄우지 않는다(quiet).
//   opts: id(화면) · sink · jobId · autoAnswer(askUser 단계 답 true|false) · model · permissionMode · name(로그·사건 표시 이름)
let runnerSeq = 0;
function createRunner(api, opts) {
  opts = opts || {};
  const wb = new WB(api); instSeq--; wb.inst = opts.name || `job${++runnerSeq}`;
  wb.headless = true; wb.quiet = opts.quiet !== false; wb.sink = typeof opts.sink === 'function' ? opts.sink : null; wb.jobId = opts.jobId || ''; wb.autoAnswer = opts.autoAnswer; wb.claudeGate = opts.claudeGate || null;
  wb._hstate = { id: String(opts.id || '').toUpperCase(), model: opts.model || '', permissionMode: opts.permissionMode || api.paths().permissionMode };
  wb.titleId = wb._hstate.id;
  return wb;
}
function openOrchestra(api, opts) { return open(api, Object.assign({ orchestra: true }, opts || {})); } // 2026-11-19 VMO 창(1개)
// 개선안 20261202171747_SELF: VMO 창 HTML(orchestra.js) body 첫 줄에 프로젝트 머리와 'project' 메시지 처리 스크립트를 넣음
function orchHtml(api, opts) {
  const p = api.paths(); const h = require('./orchestra').html(p, { tab: (opts && opts.tab) || '' });
  return h.replace(/<body([^>]*)>/i, (all) => all + projHeadHtml(p) + PROJ_HEAD_JS);
}
// 개선안 20261202171747_SELF: 프로젝트를 바꾼 뒤 전환 모듈이 부름. VM 창마다 머리 갱신, 열린 탭 닫기, 새 키로 상태 다시 읽기. VMO 창은 머리와 Log 켜기 값
//   패널 제목(VM#n, VM-<ID>, VMO) 규칙은 그대로 두고 화면 ID 만 새 상태로 다시 계산. 돌려주는 값 = 알린 창 수
function projectChanged(api) {
  const pj = projOf(api); let n = 0;
  for (const w of panels) {
    try {
      const s = w.getState(); w.titleId = String((s || {}).id || '').trim().toUpperCase();
      w.post({ type: 'project', id: pj.id, name: pj.name, screenId: s.id || '' }); n++;
    } catch (ex) { require('./orch-errlog').note('workbench', 'projectChanged', ex); }
  }
  retitle();
  if (orchWB && orchWB.panel) {
    try {
      orchWB.logOn = Object.assign({ be: false, fe: false }, (api.ctx.globalState && api.ctx.globalState.get(skey(api, 'vibeManager.orch.logOn'))) || {});
      for (const k of ['be', 'fe']) { try { serverSvc.setLogOn(k, orchWB.logOn[k]); } catch { } }
      orchWB.post({ type: 'project', id: pj.id, name: pj.name }); orchWB.post({ type: 'logOn', on: orchWB.logOn }); n++;
    } catch (ex) { require('./orch-errlog').note('workbench', 'projectChanged.orch', ex); }
  }
  return n;
}
module.exports = { openOrchestra, createRunner, effectiveHarness, isGenChain, verifyStep, workMode, docPaths, dbModeBlock, GEN_TASK, open, ask, quick, quickCommon, runShell, runFlowEnd, openTab, openDiff, openFlowTab, openHtmlTab, refreshHtmlTab, showTab, currentId };
module.exports.runningTasks = runningTasks; module.exports.taskRunKey = taskRunKey; module.exports.untilRunStart = untilRunStart; module.exports.runStarted = runStarted; // 개선안 20261210171308_SELF(R319): extension.js 의 VS Code 작업, claude 터미널 실행도 같은 실행 중 목록을 씀
module.exports._jobRunChanged = jobRunChanged;
module.exports._mirror = { updateBusy: WB.prototype.updateBusy, jobRunning, jobRunChanged, jobMirror, mirrorPost, mirrorAttach, mirrorLastJobLog, mirrorStop, panels: () => panels }; // 시험용(test/t_job_mirror.js)
module.exports.stopInst = (n, by) => { for (const w of panels) if (w.inst === n) { endRun(runIdOf(w), { wb: w, by, why: 'stopInst' }); return true; } return false; }; /* 개선안 20261122000646_SELF: endRun 하나로(by 없으면 errlog) */ /* 2026-11-20 by = 중지 주체(VMO 자가 복구가 멈추면 user.stop 에 그 이름) */ // 2026-11-20 R14 자가 복구(orch-heal.js): 창 번호로 그 창의 실행을 멈춘다
// 2026-11-20 사용자 지시 'VMO, VMW 에서 작업 단위를 클릭해서 WORKBENCH 를 오픈할 때, 동일 UI 가 열려 있으면 새창을 열지않고 열려있는 UI 의 WORKBENCH CONSOLE 을 띄워주세요'
//   같은 창 번호·화면 ID → 같은 화면 ID 창 순으로 찾아 앞으로 가져오고 Console 탭. 없으면 새 창에 화면 ID 지정 뒤 Console. 반환 { wb, reused }
function openForScreen(api, screen, inst) {
  const id = String(screen || '').toUpperCase(); if (!/^[A-Z]{2,4}\d{4}[A-Z0-9_]*$/.test(id)) return null; const n = Number(inst);
  let t = null; for (const w of panels) { if (w.panel && Number.isFinite(n) && n > 0 && w.inst === n && w.titleId === id) { t = w; break; } }
  if (!t) for (const w of panels) { if (w.panel && w.titleId === id) { t = w; break; } }
  if (t) { try { t.panel.reveal(undefined, false); lastWB = t; t.post({ type: 'showTab', tab: 'chat' }); return { wb: t, reused: true }; } catch { /* 닫힌 창 = 새 창 */ } }
  const nw = open(api, { fresh: true }); if (!nw) return null;
  try { nw.setState(Object.assign({}, nw.getState(), { id })); } catch { /* 상태 저장 실패 = 화면 ID 만 보냄 */ }
  setTimeout(() => { try { nw.post({ type: 'setId', id }); nw.post({ type: 'showTab', tab: 'chat' }); } catch { /* 창 닫힘 */ } }, 900);
  return { wb: nw, reused: false };
}
module.exports.openForScreen = openForScreen;
module.exports.openFree = (api, o) => open(api, Object.assign({}, o || {}, { free: true }));
module.exports._vma = { vmaAttach, vmaReplay, vmaSaveMeta }; // 시험용(test/t_vma_restore.js)
// 개선안 20261209232854_SELF: 조회 속도 개선 요청 글에만 붙는 측정 생성기 안내(시험 test/t_perf_note.js)
function perfNote(text) { return /조회\s*속도|속도\s*개선/.test(String(text || '')) ? 'PKG 조회 속도 개선은 python -u tools/Gen/pkg_perf_bench.py calls, dump, run, diff, plan 으로 호출 이력, 원문, 조건별 측정, 전후 대조, 자식 커서 실행 계획(plan <sql_id> [child])을 먼저 하고 AI 는 원인 SQL, 바꿀 문장, 적용, 패키지 작성만 함. run 은 --repeat N(되풀이 측정), --arraysize N(가져오기 행 수), --session "ALTER SESSION SET ..."(세션 설정, 여러 번)을 받음. 생성기가 종료 코드 1 이상이면 종전처럼 스크립트를 써서 진행. 배치 SP, 프로시저 속도 개선은 python -u tools/Gen/batch_perf_bench.py fetch, hist, run, diff 로 원문과 인자, 배치 이력과 ASH, 문장별 소요와 결과 해시(ROLLBACK), 전후 대조를 먼저 하고(Doc/routine/BATCHJOB_속도개선_작업매뉴얼.md) AI 는 원인 문장, 바꿀 문장, 적용, 패키지 작성만 함. 종료 코드 1 이상이면 종전처럼 스크립트를 써서 진행' : ''; } // 개선안 20261217205732_SELF: 배치 SP 측정 생성기 안내 추가
module.exports.quickByKind = quickByKind; module.exports.projectKind = projectKind; // 개선안 20261209030411_SELF: extension.js 메뉴도 같은 거르기를 씀(시험 t_quick_common.js)
module.exports._perfNote = perfNote;
module.exports._claudeArgs = claudeArgs; module.exports._KO_SYS_PROMPT = KO_SYS_PROMPT; module.exports._isEnAnswer = isEnAnswer; module.exports._koFixGate = koFixGate; module.exports._assistantMsg = assistantMsg; module.exports._KO_FIX_MSG = KO_FIX_MSG; // 시험용(test/t_claude_args_lang.js)
// 2026-12-04 사용자 지시 '사람 승인 필요 시 투명 팝업으로 바로 선택': 열린 VMO, VMA, VMU 창 전부에 팝업. 창이 없으면 null(호출 쪽이 VS Code 알림으로 물음)
// 2026-12-07 VM 설정 화면 환경설정 탭에서 작업 모드를 바꾼 뒤 열린 VM 창(VMU, VMA, VMO)의 작업 모드 표시를 맞춤
module.exports.hasOrch = () => !!(orchWB && orchWB.panel); // 2026-12-16 다시 로드 때 VMO 탭 중복 정리(vmo-tabs.js): 되살린 VMO 창이 있는지
module.exports.postOrch = msg => { try { if (orchWB && orchWB.panel) { orchWB.post(msg); return true; } } catch { } return false; }; // 2026-12-07 VM 설정 orbitAlien 바뀜 → 열린 VMO 창에 바로 알림
module.exports.broadcastWorkMode = p => { let n = 0; for (const w of [...panels, orchWB]) if (w && w.panel) { try { w.post({ type: 'workMode', label: workModeLabel(p), code: workMode(p).code }); n++; } catch { } } return n; };
module.exports.broadcastHistory = () => { let n = 0; for (const w of [orchWB]) if (w && w.panel && w.postHist) { try { w.postHist(); n++; } catch { } } return n; }; // 2026-12-17 설정 화면 orch.historyAuto, historyAutoMin 저장 → 열린 VMO 이력 탭 체크 상자 맞춤
module.exports.decideAsk = (text, buttons, o) => require('./decide-popup').ask([...panels, orchWB].filter(w => w && w.panel), text, buttons, o);
module.exports.restoreVmu = (api, panel, state) => open(api, { fresh: true, panel, vmaKey: state && state.vmaKey }); // 2026-12-04 사용자 지시 'VMU 와 VMA 는 쌍둥이. VMA 는 BATCH JOB, 일반 작업, VMU 는 UI 종속 작업이라는 차이만 두고 인터페이스, UI/UX 는 공통': 다시 로드 때 VS Code 가 되살린 VMU 창(extension.js 직렬화 복원)
module.exports.restoreFree = (api, panel, state) => open(api, { free: true, fresh: true, panel, vmaKey: state && state.vmaKey }); // 2026-12-03 다시 로드 때 VS Code 가 되살린 VMA 창(extension.js 직렬화 복원) // 2026-12-03 공통 작업 창(WORKBENCH-UI비종속형)
module.exports._free = { freeName, FREE_NAME_DEF, freeLabel, freeTitleSet, freeTitleClear, freeTitleStart, freeMergeText, FREE_MERGE_PRE, freeAskList, ORDER_MARK, priorityOf, PRI_PRE, PRI_MARK, OUT_MARK, cloudLinkCard }; // 시험용(test/t_wb_free.js)
module.exports.busyChains = busyChains; module.exports.projectChanged = projectChanged; module.exports._projHead = { projOf, projOfPaths, projHeadHtml, orchHtml, PROJ_HEAD_JS, skey }; // 개선안 20261202171747_SELF(전환 모듈, 시험 t_wb_project_head.js)
module.exports.abortRunningChains = abortRunningChains;
module.exports.endRun = endRun; module.exports.runIdOf = runIdOf; // 개선안 20261122000646_SELF: 실행 끝 기록 단일화(chain-runner.stop 이 부름)
module.exports.abortCounts = abortCounts;
module.exports._reapOrphans = reapOrphans; module.exports._leftoverSet = leftoverSet; module.exports.planPending = planPending; module.exports.resumable = resumable; module.exports.resumePlan = resumePlan; module.exports._resumePrompt = resumePrompt; module.exports.chainSig = chainSig; module.exports._progDel = progDel; module.exports.ledgerView = ledgerView; module.exports._progWrite = progWrite; // 2026-11-20 작업 재개 · 개선안 20261125000907_VISION 재개 원장 조회·쓰기 // 개선안 20261120005942_INC: extension.deactivate 가 부른다
module.exports._gitLockGate = gitLockGate; module.exports._gitWriters = gitWriters; module.exports._procList = procList; // 시험용(test/t_git_lock_gate.js · 개선안 20261212110406_SELF)
module.exports._liveChains = liveChains; // 시험용(test/t_chain_abort.js)
module.exports._stopMarkOf = stopMarkOf; // 시험용(test/t_wb_stopmark.js · 개선안 20261120042556_INC)
module.exports._visionHistory = visionHistory; module.exports._VISION_FILE_RE = VISION_FILE_RE; module.exports._prePushCheck = prePushCheck; module.exports._backupCommitArgs = backupCommitArgs; module.exports._vmBackupTarget = vmBackupTarget; module.exports._vmBackupConf = vmBackupConf; module.exports._VM_BACKUP = VM_BACKUP; module.exports._gitRemoteTarget = gitRemoteTarget; module.exports._gitFetchArgs = gitFetchArgs; // 시험용(test/t_backup_push.js)
module.exports.runVerdict = runVerdict; module.exports.mdLink = mdLink; // 개선안 20261130233510_VISION_2(job-runner SUMMARY.md, test/t_job_verdict.js)
/** PULSE 진단 표본 1개 쓰기(orch:jvDiag). 개선안 20261209070509_INC: 잠금 오류 코드는 표본을 건너뛰고 연속 실패 횟수만 셈, 5번째에 1건 기록. 다른 코드는 바로 기록 */
const JVDIAG_LOCK = new Set(['UNKNOWN', 'EBUSY', 'EPERM', 'EACCES']), JVDIAG_FAIL_N = 5, JVDIAG_MAX = 512000;
function jvDiagWrite(wb, od, data) {
  try {
    const d = Object.assign({ at: new Date().toISOString() }, data || {}); fs.writeFileSync(path.join(od, 'pulse_diag.json'), JSON.stringify(d, null, 1));
    const k = JSON.stringify([d.vis, d.focus, d.reduce, d.raf, d.ticks > 0, d.sels, d.drag, d.skyHold, d.ringHold, d.armed, d.tgY != null, d.idleIn > 0, d.view, d.zoomed, d.hover, d.ask]);
    // 개선안 20261214041513_SELF: 상한(512000바이트)을 넘으면 최근 절반 줄만 남기고 새 표본을 이어 씀(U96 회전 판정 유지)
    if (k !== wb._jvDiagK) { wb._jvDiagK = k; const jf = path.join(od, 'pulse_diag.jsonl'); let big = false; try { big = fs.statSync(jf).size > JVDIAG_MAX; } catch { } if (big) { const ls = fs.readFileSync(jf, 'utf8').split('\n').filter(Boolean); fs.writeFileSync(jf, ls.slice(Math.ceil(ls.length / 2)).map(l => l + '\n').join('')); } fs.appendFileSync(jf, JSON.stringify(d) + '\n'); }
    wb._jvDiagFail = 0;
  } catch (ex) {
    if (JVDIAG_LOCK.has(ex && ex.code)) { wb._jvDiagFail = (wb._jvDiagFail || 0) + 1; if (wb._jvDiagFail !== JVDIAG_FAIL_N) return; }
    require('./orch-errlog').note('workbench', 'jvDiag', ex);
  }
}
module.exports._jvDiagWrite = jvDiagWrite; // 시험용(test/t_jvdiag_write.js)
module.exports._orchAck = orchAck; // 시험용(test/t_wb_resultdone.js · 개선안 20261126192236_SELF)
module.exports._promptBrief = promptBrief; // 시험용(test/t_vma_vmo_label.js · 2026-12-04 VMO 카드 프롬프트 요약)
// 개선안 20261214230649_VISION: acting 사건 중 개선안 반영을 기다리는 건(handler.ref 안 = pending, approved, apply-failed, 에이전트가 지금 잡지 않음) = wait.
// applying, 개선안 파일 없음, handler 없음, 에이전트 current = 종전처럼 조치 중. 저장된 사건 상태는 바꾸지 않음
const INC_WAIT_ST = /^(pending|approved|apply-failed)$/;
function incWaitOf(x, propGet, curId) {
  const h = (x && x.handler) || null; const ref = h && h.ref ? String(h.ref) : '';
  const o = { handlerBy: h && h.by ? String(h.by) : '', handlerRef: ref, propStatus: '', wait: false, waitSince: '' };
  if (!x || x.status !== 'acting' || !ref) return o;
  let pr = null; try { pr = propGet ? propGet(ref) : null; } catch { pr = null; }
  o.propStatus = pr && pr.status ? String(pr.status) : '';
  o.wait = !!pr && INC_WAIT_ST.test(o.propStatus) && String(curId || '') !== String(x.id);
  if (o.wait) o.waitSince = String((h && h.at) || x.progressAt || x.lastAt || x.at || '');
  return o;
}
function incWaitSplit(items) { let acting = 0, wait = 0; for (const x of items || []) { if (x.status !== 'acting') continue; if (x.wait) wait++; else acting++; } return { acting, wait }; }
module.exports._incWaitOf = incWaitOf; module.exports._incWaitSplit = incWaitSplit; // 시험용(test/t_inc_wait_label.js)
module.exports._vmuOpenEvent = vmuOpenEvent; // 시험용(test/t_wb_vmu_twin.js · 개선안 20261214005031_SELF)
module.exports._WB = WB; // 시험용(test/t_wb_vma_resume.js · 2026-12-03 VMA 재개)
module.exports._replayCards = replayCards; // 시험용(test/t_hist_console.js)
module.exports._ccRes = ccRes; // 시험용(test/t_wb_ccview.js)
module.exports._html = html; // 시험용(test/t_webview_syntax.js 웹뷰 스크립트 구문 검사) · 동작 변경 없음
module.exports._substQ = substQ; module.exports._missingInput = missingInput; // 시험용(test/t_path_vars_subst.js · 개선안 20261218005519_SELF)
module.exports._done = { doneMark, doneClear, doneIcon, retitle, DONE_MARK, panels, orchDoneMark, doneFocusWatch, setOrch: w => { orchWB = w; } }; // 시험용(test/t_wb_donemark.js · 2026-12-03 VMA 종료 표시)
