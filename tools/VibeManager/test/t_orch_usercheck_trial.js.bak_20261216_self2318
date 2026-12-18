// 개선안 20261213000637_SELF 시험: 새 감지기 시험 운영(orch-usercheck.js trialStage)과 감지기 판정 저장(orch-agent.js detectorVerdict)
//   표본 = 2026-12-09 ~ 12-13 사건의 key, 제목(.vibe/orch/incidents). 임시 폴더, 가짜 claude. Claude 호출 없음
//   사용: node test/t_orch_usercheck_trial.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uctrial-')); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'vm');
const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
W('tools/Harness/harness.json', { repairScope: 'DB_ONLY', orch: { agentMaxAttempts: 2, agentMaxPerHour: 60, agentTimeoutMin: 1, autoApplyAll: true, needUserAuto: false } }); W('.gitignore', '.vibe/\n');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
// 시각 이동: check() 가 Date.now 로 24시간을 잼
const realNow = Date.now; let shift = 0; Date.now = () => realNow() + shift; const H = 3600000;
let INC = [], PROP = []; const ITEMS = {};
const mods = { 'orch-watch': { list: () => INC }, 'orch-improve': { list: () => PROP, meta: () => ({}) }, 'orch-state': { snapshot: () => ({ chains: [], claudes: [] }) } };
const uc = require(path.join(dir, 'orch-usercheck'));
uc.init({ paths: () => ({ root, vibeDir }), vmDir: vmd, mods, events: () => [], sessionDirs: [] });
const det = u => ITEMS[u.id] || [];
for (const n of ['oldDet', 'gateT', 'humanT', 'cpuT', 'reportT', 'oneT', 'lateT']) uc.DETECTORS[n] = det;
const led = a => W('vm/user_checks.json', { items: a.map(([id, detector]) => ({ id, detector, status: 'active', quote: `${id} 지적 원문` })) });
const stF = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); const st = () => JSON.parse(fs.readFileSync(stF, 'utf8'));
const run = () => uc.check().items; const fails = (r, uid) => r.filter(i => i.level === 'fail' && (!uid || i.uid === uid)); const warns = (r, uid) => r.filter(i => i.level === 'warn' && i.uid === uid);
const it = (uid, rest, what, ms) => ({ level: 'fail', what, detail: `${what} 근거`, key: `S13|${uid}|${rest}`, ms });
const gate = [[1796740730582, 357], [1796753675749, 417], [1796761402227, 541], [1796763781399, 487], [1796764709665, 300], [1796775875188, 337], [1796802274032, 336]].map(([ms, s]) => it('U49', `|${ms}`, `개선안 반영 게이트 ${s}초(기준 300초) 안 id 없음`, ms));
const cpu = [1796754415985, 1796811218428, 1796755862604, 1796843679066, 1796802299472, 1796841913185, 1796853197567, 1796868411116, 1796889243097, 1796902273506, 1796967080205, 1797048707889, 1797140243877].map(ms => it('U51', ms, 'VMO CPU 값이 작업관리자 값과 15%p 이상 다름', ms));
const human = ['20261203090808_SELF', '20261205201938_INC', '20261204040426_SELF_2', '20261209021009_SELF', '20261210174116_INC', '20261211184853_SELF'].map(id => it('U50', id, '처리할 수 있는 개선안을 사람 판단 대기, 반려로 분류'));
const rep = uid => ['1|1796831859882', '1|1796832201177', '2|1796971772455'].map(k => it(uid, k, 'VMA 보고 뒤 사용자 입력 없는 결과', Number(k.split('|')[1])));
let nInc = 0; const inc = (uid, over) => { const ms = Date.now(); const i = Object.assign({ id: `I${++nInc}`, rule: 'R12', ms, status: 'open', sig: `R12|S13|${uid}|trial`, evidence: { check: 'S13', key: `S13|${uid}|trial` }, actions: [] }, over || {}); INC.unshift(i); return i; };
const step = ms => { shift += ms; };

(async () => {
  // 1) 첫 실행 = 그때 active 감지기는 done, 판정 그대로
  led([]); run(); chk('원장 active 0개 회차 = trialSeed 넣지 않음', !st().trialSeed);
  led([['U1', 'oldDet']]); ITEMS.U1 = [it('U1', 'a', '기존 감지기 항목'), it('U1', 'b', '기존 감지기 항목 2')];
  let r = run(); chk('첫 실행 기존 감지기 fail 유지', fails(r, 'U1').length === 2 && !r.some(i => /trial/.test(i.key)), JSON.stringify(r));
  chk('첫 실행 trialSeed, stage done 저장', !!st().trialSeed && st().trial.oldDet.stage === 'done');

  // 2) 새 감지기 = 시험 운영. 감지기마다 판정 fail 1건
  step(60000); led([['U1', 'oldDet'], ['U49', 'gateT'], ['U50', 'humanT'], ['U51', 'cpuT'], ['U67', 'reportT'], ['U68', 'reportT'], ['U90', 'oneT'], ['U91', 'lateT']]);
  ITEMS.U49 = gate; ITEMS.U50 = human; ITEMS.U51 = cpu; ITEMS.U67 = rep('U67').concat([it('U67', '1|1796832201178', 'VMA 보고 뒤 사용자 입력 없는 결과', 1796832201178)]); ITEMS.U68 = rep('U68'); ITEMS.U90 = [it('U90', 'x', '항목 1개')];
  r = run();
  for (const [uid, n] of [['U49', 7], ['U50', 6], ['U51', 13]]) { const f = fails(r, uid); chk(`${uid} ${n}건 = 개별 fail 0, 판정 fail 1`, f.length === 1 && f[0].key === `S13|${uid}|trial` && warns(r, uid).length === n, f.map(i => i.key).join(',')); }
  { const f = fails(r).filter(i => /^U6[78]$/.test(i.uid)); chk('U67 4건, U68 3건(같은 감지기) = 판정 fail 1', f.length === 1 && f[0].key === 'S13|U67|trial' && warns(r, 'U67').length === 4 && warns(r, 'U68').length === 3, f.map(i => i.key).join(',')); }
  { const f = fails(r, 'U49')[0]; chk('판정 fail detail = 지시문, 표본 5건', /detectorVerdict 를 real 또는 false/.test(f.detail) && (f.detail.match(/\(S13\|U49\|/g) || []).length === 5 && /U49 지적 원문/.test(f.detail), f.detail); }
  chk('경고 detail 앞 시험 운영, 추가 전 일 표시', warns(r, 'U49').every(i => /^시험 운영 · 감지기 추가 전 일/.test(i.detail)) && warns(r, 'U50').every(i => /^시험 운영 · 처리/.test(i.detail)));
  chk('항목 1개 = 판정 전, fail 0', fails(r, 'U90').length === 0 && warns(r, 'U90').length === 1);
  chk('기존 감지기 fail 그대로', fails(r, 'U1').length === 2); chk('hits 최대 20건 안', st().trial.cpuT.hits.length === 13);
  step(60000); r = run(); chk('판정 대기 중 다음 점검 = 같은 key 1건 유지', fails(r, 'U49').length === 1 && fails(r, 'U49')[0].key === 'S13|U49|trial');

  // 3) 판정 real
  inc('U51', { status: 'resolved', agent: { detectorVerdict: 'real' } }); step(60000); r = run();
  chk('판정 real = 같은 항목 fail, 판정 항목 없음', fails(r, 'U51').length === 13 && !r.some(i => i.key === 'S13|U51|trial') && st().trial.cpuT.stage === 'done');

  // 4) 판정 false → 고친 안 반영 → 다시 시작
  PROP = [{ id: 'PX', status: 'pending', ms: Date.now() }]; inc('U49', { status: 'acting', proposal: 'PX', agent: { detectorVerdict: 'false' } }); step(60000); r = run();
  chk('판정 false = fail 0, 경고 유지, wait-fix', fails(r, 'U49').length === 0 && warns(r, 'U49').length === 7 && st().trial.gateT.stage === 'wait-fix');
  step(30 * H); r = run(); chk('개선안 대기 30시간 = 다시 내지 않음', fails(r, 'U49').length === 0 && st().trial.gateT.stage === 'wait-fix');
  step(60000); PROP[0].status = 'applied'; PROP[0].appliedMs = Date.now(); const ap = PROP[0].appliedMs; ITEMS.U49 = [it('U49', '|new1', '게이트 새 항목', ap + 1000)]; step(60000); r = run();
  { const t = st().trial.gateT; chk('고친 안 applied = trial 다시 시작, since 반영 시각', t.stage === 'trial' && t.since === ap && t.hits.length === 1 && fails(r, 'U49').length === 0 && !/추가 전 일/.test(warns(r, 'U49')[0].detail), JSON.stringify(t)); }
  ITEMS.U49 = [1, 2, 3].map(n => it('U49', `|new${n}`, '게이트 새 항목', ap + n)); r = run(); chk('다시 시작 뒤 3건 = 판정 fail 1, 앞 판정 다시 읽지 않음', fails(r, 'U49').length === 1 && st().trial.gateT.stage === 'trial');

  // 5) 첫 항목 뒤 24시간, 판정 없음, 반려
  chk('항목 1개 24시간 뒤 = 판정 fail 1', fails(r, 'U90').length === 1 && fails(r, 'U90')[0].key === 'S13|U90|trial');
  inc('U90', { status: 'resolved', agent: { cause: '판정 안 적음' } }); step(60000); r = run(); chk('판정 없이 끝난 사건 = 24시간 안 다시 내지 않음', fails(r, 'U90').length === 0);
  step(24 * H); r = run(); chk('24시간 판정 없음 = 판정 사건 다시 냄', fails(r, 'U90').length === 1);
  step(60000); r = run(); chk('다시 낸 뒤 다음 점검 = 유지', fails(r, 'U90').length === 1);
  PROP.push({ id: 'PR', status: 'rejected' }); inc('U90', { status: 'resolved', proposal: 'PR', agent: { detectorVerdict: 'false' } }); step(60000); r = run(); chk('판정 false, 개선안 반려 = 바로는 내지 않음', fails(r, 'U90').length === 0);
  step(24 * H); r = run(); chk('개선안 반려 24시간 뒤 = 판정 사건 다시 냄', fails(r, 'U90').length === 1 && st().trial.oneT.stage === 'trial');
  PROP.push({ id: 'PO', status: 'applied', appliedMs: Date.now() - 50 * H }); inc('U90', { status: 'resolved', proposal: 'PO', agent: { detectorVerdict: 'false' } }); step(60000); r = run(); chk('사건보다 먼저 반영된 안 = 다시 시작하지 않음', st().trial.oneT.stage === 'wait-fix' && fails(r, 'U90').length === 0);

  // 6) 판정을 마친 감지기의 오판 = usercheck.trialMiss 1번
  const evs = () => { try { return fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(e => e.type === 'usercheck.trialMiss'); } catch { return []; } };
  const mi = inc('U51', { status: 'acting', sig: 'R12|S13|U51|1', evidence: { check: 'S13', key: 'S13|U51|1' }, agent: { detectorVerdict: 'false' } }); run(); chk('오판이나 아직 끝나지 않은 사건 = 이벤트 0', evs().length === 0);
  mi.status = 'resolved'; run(); run(); { const e = evs(); chk('오판으로 끝난 사건 = trialMiss 1번(두 번 점검)', e.length === 1 && e[0].uid === 'U51' && e[0].detector === 'cpuT' && e[0].incident === mi.id, JSON.stringify(e)); }
  chk('항목 없는 새 감지기 = trial 유지, 항목 0', st().trial.lateT.stage === 'trial' && !run().some(i => i.uid === 'U91'));

  // 7) orch-agent.js: 결과 JSON 의 detectorVerdict 를 사건 agent 칸에 저장
  Date.now = realNow;
  cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true });
  const fake = W('.vibe/fake_claude.js', `
const fs=require('fs'),path=require('path');let inp='',done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});
function go(){if(done)return;done=true;const out=o=>console.log(JSON.stringify(o));out({type:'system',subtype:'init',session_id:'s'});
 const j=fs.readFileSync(path.join('.vibe','res.json'),'utf8');out({type:'assistant',message:{content:[{type:'text',text:'\`\`\`json\\n'+j+'\\n\`\`\`'}]}});
 out({type:'result',is_error:false,num_turns:1,duration_ms:10,total_cost_usd:0,session_id:'s'});setTimeout(()=>process.exit(0),50);}
`);
  const p = { root, vibeDir, claude: W('.vibe/fake_claude.cmd', `@node "${fake}" %*\r\n`), claudeModel: '' };
  const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
  watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], notify: () => { }, restoreDelayMs: 600000 }); require(path.join(dir, 'orch-selfcheck')).init({ paths: () => p, timer: false });
  const waitFor = async fn => { const t0 = realNow(); while (realNow() - t0 < 20000) { if (fn()) return true; await new Promise(s => setTimeout(s, 100)); } return false; };
  let n = 0; const ask = async v => { n++; W('.vibe/res.json', Object.assign({ cause_class: 'engine', cause: 'c', actions: [], changed_files: [], verify: 'v', status: 'resolved', next_for_user: '', proposal: null }, v)); const i = watch.raise('R10', { screen: `TSTV${n}`, sig: `R10|V${n}`, title: `판정 저장 시험 ${n}`, evidence: { check: 'S13', key: `S13|U9${n}|trial` } }); await waitFor(() => watch.get(i.id).agent); return watch.get(i.id); };
  { const g = await ask({ detectorVerdict: ' False ' }); chk('detectorVerdict 저장(소문자로 맞춤), 조치 기록', g.agent && g.agent.detectorVerdict === 'false' && /감지기 판정 오판/.test(g.actions[g.actions.length - 1].what), JSON.stringify(g.agent)); }
  { const g = await ask({ detectorVerdict: '미확인' }); chk('정하지 않은 값 = 저장하지 않음', g.agent && g.agent.detectorVerdict === undefined, JSON.stringify(g.agent)); }
  { const a = agent.buildPrompt({ id: 'a', sig: 'x', evidence: { key: 'S13|U49|trial' } }); const b = agent.buildPrompt({ id: 'b', sig: 'y', evidence: { key: 'S2|t_x' } }); chk('S13 사건 지시문에만 감지기 판정 안내', /\[감지기 판정\]/.test(a) && !/\[감지기 판정\]/.test(b)); }
  console.log(ok ? 'ALL PASS' : 'FAILED'); try { agent.dispose(); } catch { /* 종료 */ } process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
