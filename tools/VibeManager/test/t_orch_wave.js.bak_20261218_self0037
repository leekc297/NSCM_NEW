// 병렬 반영(orch-improve.js approveWave, 2026-11-30 사용자 지시) 시험. 임시 저장소 + 가짜 claude. 실제 Claude 호출 없음
//   편집은 동시에, 반영 전 게이트와 반영 뒤 게이트는 묶음당 1회, 어긋나면 이 묶음의 편집만 되돌리고 1건씩 다시
//   사용: node test/t_orch_wave.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wave-')); const vibeDir = path.join(root, '.vibe'); const inst = path.join(root, 'installed'); const NL = String.fromCharCode(10);
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }; const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { batchMode: true, busyCheck: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfRepairEnabled: false } }));
const A0 = 'module.exports = { value: 1 };' + NL;
for (const f of ['a.js', 'b.js', 'c.js']) W(`tools/VibeManager/${f}`, A0);
W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}'); W('tools/VibeManager/CHANGELOG.md', '## 종전 절' + NL);
fs.mkdirSync(path.join(root, 'tools', 'VibeManager', 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(root, 'tools', 'VibeManager', 'test', 'run_all.js'));
W('tools/VibeManager/test/t_all.js', "const path=require('path'),fs=require('fs');const ok=['a','b','c'].every(n=>require(path.join(process.argv[2],n+'.js')).value>0);console.log(ok?'PASS':'FAIL','값 양수');console.log(ok?'ALL PASS':'SOME FAIL');process.exit(ok?0:1);" + NL);
fs.mkdirSync(inst, { recursive: true }); for (const f of ['a.js', 'b.js', 'c.js', 'package.json', 'quick.json', 'steps.json', 'CHANGELOG.md']) fs.copyFileSync(path.join(root, 'tools', 'VibeManager', f), path.join(inst, f));
W('.gitignore', '.vibe/' + NL + 'installed/' + NL);
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
const fake = path.join(vibeDir, 'fake_claude.js'); fs.mkdirSync(vibeDir, { recursive: true });
fs.writeFileSync(fake, [
  "const fs=require('fs'),path=require('path');let inp='',done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes(String.fromCharCode(10)))go();});",
  "function go(){if(done)return;done=true;const t=JSON.parse(inp.split(String.fromCharCode(10))[0]).message.content[0].text;const i=t.indexOf('[개선안]');const j=t.slice(i);const f=/tools.VibeManager.([abcd])\\.js/.exec(j)[1];const mode=JSON.parse(fs.readFileSync(path.join('.vibe','modes.json'),'utf8'))[f];",
  "fs.writeFileSync(path.join('.vibe','prompt_'+f+'.txt'),t);const t0=Date.now();const file=path.join('tools','VibeManager',f+'.js');if(mode&&mode.side){fs.mkdirSync(path.dirname(mode.side),{recursive:true});fs.writeFileSync(mode.side,'x'+t0);}if(!(mode&&mode.keep))fs.writeFileSync(file,'module.exports = { value: '+(mode==='bad'?-5:2)+' };'+String.fromCharCode(10));",
  "setTimeout(()=>{const o=x=>console.log(JSON.stringify(x));const vi=mode&&mode.items;const r={applied:mode!=='no',verified:!vi,changed_files:[],verify_result:'ok',note:''};if(vi)r.verify_items=vi;if(mode&&mode.out)Object.assign(r,mode.out);fs.appendFileSync(path.join('.vibe','runs.txt'),f+' '+t0+' '+Date.now()+String.fromCharCode(10));",
  "o({type:'system',subtype:'init',session_id:'s'+f});o({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:'tools/VibeManager/'+f+'.js'}},{type:'text',text:'결과'+String.fromCharCode(10)+'```json'+String.fromCharCode(10)+JSON.stringify(r)+String.fromCharCode(10)+'```'}]}});o({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0,session_id:'s'+f});setTimeout(()=>process.exit(0),50);},1500);}"].join(NL));
const fakeCmd = path.join(vibeDir, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, extDir: inst, claude: fakeCmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const bt = require(path.join(dir, 'orch-batch'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } }); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false }); bt.init({ paths: () => p });
let gates = 0, gp = []; const g0 = sc.gate; sc.gate = o => { gates++; gp.push(String((o && o.propId) || '')); return g0(o); };
const evProp = () => fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').split(NL).filter(Boolean).map(l => JSON.parse(l)).filter(x => x.type === 'selfcheck' && /^개선안 반영 게이트/.test(x.why)).map(x => x.propId);
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x).slice(0, 400))); if (!c) ok = false; };
const modes = m => fs.writeFileSync(path.join(vibeDir, 'modes.json'), JSON.stringify(m)); const add = (n, s) => { const r = im.add({ title: `${n} 값 ${'zxyw'[s]}`, evidence: 'e', targets: [`tools/VibeManager/${n}.js`], before_after: 'x', sig: `wave ${n} ${'zxyw'[s]}`, check: 'S5' }, 'self'); const q = im.get(r.id); q.targets = [`tools/VibeManager/${n}.js`]; q.gated = true; im.save(q); return r.id; };
(async () => {
  modes({ a: 'good', b: 'good', c: 'good' }); const a1 = add('a', 1), b1 = add('b', 1);
  let r = await im.approveWave([a1, b1], 'VMO 자동'); const runs = fs.readFileSync(path.join(vibeDir, 'runs.txt'), 'utf8').trim().split(NL).map(l => l.split(' ').map((v, i) => (i ? Number(v) : v)));
  chk('2건 같이 반영 완료', r && r[a1].ok && r[b1].ok && im.get(a1).status === 'applied' && im.get(b1).status === 'applied', [r, im.get(a1).history.slice(-2)]);
  chk('AI 편집이 겹쳐 돎(늦은 시작 < 이른 끝)', runs.length === 2 && Math.max(runs[0][1], runs[1][1]) < Math.min(runs[0][2], runs[1][2]), runs);
  chk('게이트 = 반영 전 1회 + 반영 뒤 1회', gates === 2, gates);
  chk('묶음 게이트 propId = 묶음 안 id 목록(개선안 20261209162457_SELF)', gp.length === 2 && gp.every(x => x === `${a1},${b1}`) && evProp().length > 0 && evProp().every(x => x === `${a1},${b1}`), [gp, evProp()]);
  chk('설치 폴더 복사, CHANGELOG 절 2개, 실행 기록 파일 따로', /value: 2/.test(fs.readFileSync(path.join(inst, 'b.js'), 'utf8')) && (R('tools/VibeManager/CHANGELOG.md').match(/VMO 자가 보완/g) || []).length === 2 && fs.readdirSync(path.join(vibeDir, 'logs')).filter(f => /_claude_orch\.log$/.test(f)).length === 2);
  chk('대상 밖 변경에 같이 돈 안의 파일이 섞이지 않음', !im.get(a1).history.some(h => /대상 목록 밖 변경/.test(h.what) && /b\.js/.test(h.what)));
  chk('요청 글에 같이 도는 안과 전체 시험 금지', /tools\/VibeManager\/b\.js/.test(R('.vibe/prompt_a.txt')) && /전체 시험\(run_all\.js/.test(R('.vibe/prompt_a.txt')));
  // 한 건이 시험을 깨뜨림 → 둘 다 되돌리고 1건씩 다시
  for (const f of ['a', 'b']) W(`tools/VibeManager/${f}.js`, A0); modes({ a: 'good', b: 'bad' }); const a2 = add('a', 2), b2 = add('b', 2); gates = 0; r = await im.approveWave([a2, b2], 'VMO 자동');
  chk('게이트 어긋남 = 둘 다 대기로, 1건씩 표시, 실패로 세지 않음', [a2, b2].every(i => im.get(i).status === 'pending' && im.get(i).noWave && !im.get(i).autoTried), [im.get(a2).status, im.get(b2).status, im.get(a2).history.slice(-2)]);
  chk('편집 되돌림(저장소, 설치본은 앞 반영 값 그대로)', R('tools/VibeManager/a.js') === A0 && R('tools/VibeManager/b.js') === A0);
  // 다른 안 1건이 반영 중 상태로 남아 있어도 단건 게이트 기록의 propId 는 그 안 id 1개
  const c9 = im.add({ title: '반영 중으로 남은 표본', evidence: 'e', targets: ['tools/VibeManager/left.js'], before_after: 'x', sig: 'left applying', check: 'S5' }, 'self').id; { const q = im.get(c9); q.status = 'applying'; q.applyStartMs = Date.now(); im.save(q); } gp = []; const ev0 = evProp().length;
  modes({ a: 'good', b: 'good' }); r = await im.approve(a2, 'VMO 자동'); chk('되돌린 안을 1건씩 다시 = 반영', r.ok && im.get(a2).status === 'applied');
  { const L = evProp().slice(ev0); chk('단건 게이트 propId = 그 안 id 1개(다른 안이 반영 중이어도)', gp.length === 2 && gp.every(x => x === a2) && L.length > 0 && L.every(x => x === a2), [gp, L]); const q = im.get(c9); q.status = 'rejected'; im.save(q); }
  // 한 건이 고치지 못함 → 그 안만 되돌리고 나머지는 반영
  modes({ a: 'no', c: 'good' }); W('tools/VibeManager/a.js', A0); const a3 = add('a', 3), c3 = add('c', 3); r = await im.approveWave([a3, c3], 'VMO 자동');
  chk('고치지 못한 안만 대기, 나머지 반영', im.get(a3).status === 'pending' && im.get(a3).noWave && im.get(c3).status === 'applied' && R('tools/VibeManager/a.js') === A0 && /value: 2/.test(R('tools/VibeManager/c.js')), [im.get(a3).status, im.get(c3).status]);
  chk('자리를 놓음', agent.status().busy === false); chk('1건이면 병렬 아님', (await im.approveWave([a3], 'VMO 자동')) === null);
  // 개선안 20261201181002_SELF: 병렬에서 반영은 했고 검증 항목이 실패한 안 = 같은 안을 다시 반영하지 않고 반영 실패 진단으로(selfRepairEnabled true). false 면 종전대로 대기, 1건씩
  //   표본 = 병렬 되돌림 뒤 단독 시도도 실패한 4건의 verify_items 모양(20261201014325_SELF_2, 20261201015105_SELF, 20261130221219_SELF, 20261201015106_SELF)
  const VF = [
    [{ n: 1, result: 'fail', note: '안 문구 그대로의 표본 반영 전 None, 사본 None 으로 기대와 다름' }, { n: 2, result: 'pass', note: 'toolhealth_scan.py --selftest 20건 ALL PASS' }, { n: 3, result: 'pass', note: '93 → 93' }, { n: 5, result: 'blocked', note: '반영하지 않아 검사할 변경이 없음' }, { n: 6, result: 'blocked', note: '반영하지 않아 적을 반영 내용이 없음' }],
    [{ n: 1, result: 'fail', note: 'toolhealth_scan 93 → 92 차이 1' }],
    [{ n: 1, result: 'fail', note: "Grep 'T1~T[0-9]': README.md No matches found(기대와 다름)" }],
    [{ n: 1, result: 'fail', note: 'event 143/145, input 17/145 로 파일 행과 실행 분기가 다름' }]];
  const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const H0 = fs.readFileSync(hj, 'utf8'); const setRepair = on => { const h = JSON.parse(H0); h.orch.selfRepairEnabled = on; fs.writeFileSync(hj, JSON.stringify(h)); };
  const addV = (n, tag) => { const r0 = im.add({ title: `${n} 검증 ${tag}`, evidence: 'e', targets: [`tools/VibeManager/${n}.js`], before_after: 'x', sig: `vfail ${n} ${tag}`, check: 'S5' }, 'self'); const q = im.get(r0.id); q.targets = [`tools/VibeManager/${n}.js`]; q.gated = true; q.verify = '1) 항목 하나 확인. 2) 항목 둘 확인. 3) 항목 셋 확인. 4) 항목 넷 확인. 5) 항목 다섯 확인. 6) 항목 여섯 확인.'; im.save(q); return r0.id; };
  setRepair(true);
  for (let k = 0; k < VF.length; k++) {
    const tag = 'pqrs'[k].repeat(6); for (const f of ['a', 'c']) W(`tools/VibeManager/${f}.js`, A0); modes({ a: { items: VF[k] }, c: 'good' }); const av = addV('a', tag), cv = addV('c', tag); await im.approveWave([av, cv], 'VMO 자동'); const q = im.get(av);
    chk(`표본 ${k + 1} 검증 항목 실패, selfRepairEnabled true = 반영 실패 진단으로(apply-failed, 1건씩 표시, 결과 저장), 묶음의 다른 안은 반영`, q.status === 'apply-failed' && q.noWave === true && !!q.result && Array.isArray(q.result.verify_items) && q.result.verify_items.length === VF[k].length && q.history.some(h => /원인 진단으로 넘김/.test(h.what)) && im.get(cv).status === 'applied' && R('tools/VibeManager/a.js') === A0 && /value: 2/.test(R('tools/VibeManager/c.js')), [q.status, q.noWave, !!q.result, im.get(cv).status, q.history.slice(-1)]);
  }
  // 개선안 20261203065319_SELF: 진단은 반영했고 실행한 항목 실패 1건 이상일 때만. 반영 안 됨, 결과 없는 항목만 = selfRepairEnabled true 여도 대기, 1건씩
  for (const [k, md, nm] of [['uuuuuu', 'no', '반영 안 됨(applied false)'], ['vvvvvv', { items: [{ n: 1, result: 'pass', note: '1 확인' }] }, '결과 없는 항목만(v2~v6), 실패 0건']]) {
    for (const f of ['a', 'c']) W(`tools/VibeManager/${f}.js`, A0); modes({ a: md, c: 'good' }); const av = addV('a', k), cv = addV('c', k); await im.approveWave([av, cv], 'VMO 자동'); const q = im.get(av);
    chk(`${nm}, selfRepairEnabled true = 진단 아님, 대기, 1건씩, 묶음의 다른 안은 반영`, q.status === 'pending' && q.noWave === true && !q.result && !q.history.some(h => /원인 진단으로 넘김/.test(h.what)) && im.get(cv).status === 'applied' && R('tools/VibeManager/a.js') === A0, [q.status, q.noWave, !!q.result, im.get(cv).status, q.history.slice(-1)]);
  }
  setRepair(false); for (const f of ['a', 'c']) W(`tools/VibeManager/${f}.js`, A0); modes({ a: { items: VF[1] }, c: 'good' }); { const av = addV('a', 'tttttt'), cv = addV('c', 'tttttt'); await im.approveWave([av, cv], 'VMO 자동'); const q = im.get(av);
    chk('검증 항목 실패, selfRepairEnabled false = 종전대로 대기, 1건씩', q.status === 'pending' && q.noWave === true && !q.result && im.get(cv).status === 'applied', [q.status, q.noWave, !!q.result, im.get(cv).status]); }
  // 개선안 20261203230157_SELF: 병렬 게이트가 어긋나 대기로 돌아간 안 = 사람 승인은 approvedWait(by, why)로 남고, 자동 승인은 남지 않음
  for (const [by, tag, human] of [['사용자', 'hhhhhh', true], ['VMO 자동', 'kkkkkk', false]]) {
    for (const f of ['a', 'b']) W(`tools/VibeManager/${f}.js`, A0); modes({ a: 'good', b: 'bad' });
    const L2 = ['a', 'b'].map(n => { const r0 = im.add({ title: `${n} 승인 유지 ${tag}`, evidence: 'e', targets: [`tools/VibeManager/${n}.js`], before_after: 'x', sig: `keep ${n} ${tag}`, check: 'S5' }, 'self'); const q = im.get(r0.id); q.targets = [`tools/VibeManager/${n}.js`]; q.gated = true; im.save(q); return r0.id; });
    await im.approveWave(L2, by); const Q = L2.map(i => im.get(i)); const back = Q.every(q => q.status === 'pending' && q.noWave === true) && ['a', 'b'].every(n => R(`tools/VibeManager/${n}.js`) === A0); const seen = Q.map(q => [q.status, q.noWave, q.approvedWait]);
    if (human) chk("사람 승인 안 2건, 게이트 어긋남 = 대기, approvedWait.by '사용자'와 why(게이트 사유) 남음", back && Q.every(q => q.approvedWait && q.approvedWait.by === by && typeof q.approvedWait.why === 'string' && /게이트/.test(q.approvedWait.why)), seen);
    else chk('자동 승인 안 2건, 게이트 어긋남 = 대기, approvedWait 없음', back && Q.every(q => !q.approvedWait), seen);
    for (const q of Q) { q.status = 'rejected'; delete q.approvedWait; im.save(q); } // 남은 승인을 반영 차례가 다시 집어 뒤 시험에 섞이지 않게 함
  }
  // 개선안 20261212204450_SELF: 병렬 되돌림 줄에 반영할 수 없는 안 부류(wave, na)를 남기고 준비 확인이 그 줄을 읽음. 글은 실제 이력에서 옮김
  { const N = { // 20261203090809_SELF 12-10 07:00, 20261202070656_SELF 12-02 07:31, 20261204040426_SELF_2 12-10 06:49
      env: "코드 변경이 없는 실행형 개선안임. 로컬 AS-IS 서버(8086)가 꺼져 있어 실측하지 못함. 'AS-IS IIS Start' 로 서버를 켠 뒤 python tools/AsisLive/asis_live_run.py SCP0095, python tools/AsisLive/asis_live_run.py SCP0100 을 실행하고 새 run 폴더 run.json 의 dialogs, shots 건수를 확인해야 함. verify_items 1번은 서버 기동이 필요해 blocked 로 냄",
      noCode: '코드 변경 없음. 0건은 안전 확인 조건을 넣은 해석(글자대로 세면 0 아님). 02:50, 03:31 실행의 시험은 m_dead 분기가 아닌 규칙 소유 분석(row_run.py:127)이 고름. 검사기 수정 시각은 세션 기록의 편집 명령 시각으로 확인. 작업용 임시 파일 .vibe/tmp_rr_*.py 4개는 삭제',
      grow: "세션 기록 c--Projects-NSCM/d352ef74-32a9-40c9-b84f-aa40d517aa08.jsonl 에 '남은 것은 작업 8개' 문장이 1건 남아 있으나 탐지 입력 session_work.json 에는 없음(빠진 이유 미확인). 예외 원장 improve_discover_ignore.csv 는 개선안이 적은 18행이 아니고 12행(머리 줄 제외). 이 행을 더하면 improve_discover.py:17 규칙대로 가린 건수 0건 경고가 1건 늘어 반영하지 않음" };
    const back = async (tag, out) => { for (const f of ['a', 'c']) W(`tools/VibeManager/${f}.js`, A0); modes({ a: { out: Object.assign({ applied: false, verified: false }, out) }, c: 'good' }); const av = addV('a', tag), cv = addV('c', tag); await im.approveWave([av, cv], 'VMO 자동');
      const q = im.get(av); const h = q.history.filter(x => /^병렬 반영에서 합격하지 못함/.test(x.what)).pop() || {}; const pf = sc.preflight(q, { busyFiles: [] }); q.status = 'rejected'; im.save(q); return { q, h, pf, st: im.get(cv).status }; };
    const e = await back('dddddd', { note: N.env }); chk('병렬 되돌림 ① 서버 꺼짐 글 = wave true, na 환경 대기, 준비 확인 cannot 환경 대기', e.h.wave === true && e.h.na === '환경 대기' && e.pf.kind === 'cannot' && e.pf.sub === '환경 대기' && e.st === 'applied', [e.h.wave, e.h.na, e.pf, e.st]);
    const s = await back('eeeeee', { note: '앞선 안으로 해결됨', resolved_by: '20261210164625_INC' }); chk('병렬 되돌림 ② 바뀐 파일 0건, resolved_by 있음 = na 변경 없음, 준비 확인 cannot', s.h.wave === true && s.h.na === '변경 없음' && s.pf.kind === 'cannot' && s.pf.sub === '변경 없음', [s.h.wave, s.h.na, s.pf]);
    const free = r => !!r.h.what && !('wave' in r.h) && !('na' in r.h) && r.pf.kind !== 'cannot';
    const c = await back('ffffff', { note: N.noCode }); chk("병렬 되돌림 ③ 글에만 '코드 변경 없음'(resolved_by 없음) = wave, na 칸 없음, 막히지 않음", free(c), [c.h, c.pf]);
    const g = await back('gggggg', { note: N.grow }); chk("병렬 되돌림 ④ '늘어 반영하지 않음' 글 = wave, na 칸 없음, 막히지 않음", free(g), [g.h, g.pf]);
    const q2 = JSON.parse(JSON.stringify(e.q)); q2.history.push({ at: '2026-12-12T20:00:00+09:00', by: 'VMO', what: '반영 실패 진단: 환경 문제로 판단해 다시 시도. 원인 서버 미기동' }); const p2 = sc.preflight(q2, { busyFiles: [] }); chk('병렬 되돌림 ⑤ ① 뒤에 환경 문제로 다시 시도 판단 = 막히지 않음', p2.kind !== 'cannot', p2);
    const k = require(path.join(dir, 'orch-usercheck')).applyFailKind(e.h); chk('병렬 되돌림 ⑥ ① 이력의 applyFailKind = kind 빈 값(U21 이 세지 않음)', !!e.h.what && k.kind === '', k);
  }
  // 개선안 20261209194954_SELF: 먼저 반영된 안으로 이미 해결된 안 = AI 가 쓴 파일이 없으면 확인 완료(대체). 다른 작업과 검사 명령이 바꾼 파일, 여러 id, 9번째 앞선 반영은 막지 않음
  //   실례 20261210024620_INC(대상 밖 변경 orch-usercheck.js.style.csv 1개), 20261209011626_SELF(id 2개) = 반영 실패 뒤 AI 진단을 거쳐 반려됨
  { const prior = []; for (let i = 0; i < 9; i++) { const w = String.fromCharCode(0xAC00 + i * 600).repeat(5); const x = im.get(im.add({ title: w, evidence: 'e', targets: ['tools/VibeManager/a.js'], before_after: 'x', sig: `prior ${w}`, check: 'S5' }, 'self').id); x.targets = ['tools/VibeManager/a.js']; x.status = 'applied'; x.appliedMs = Date.now() + 600000 + i * 1000; im.save(x); prior.push(x.id); }
    const side = 'Doc/_doc_style/a.js.style.csv'; const FU = { title: '확인 완료 때 나온 추가 항목', evidence: 'e', targets: ['tools/VibeManager/left2.js'], newFiles: ['tools/VibeManager/left2.js'], before_after: 'x', verify: '', rollback: '', impact: 'fix' };
    const go = async (tag, m, solo) => { for (const f of ['a', 'c']) W(`tools/VibeManager/${f}.js`, A0); modes({ a: m, c: 'good' }); const av = addV('a', tag); let cs = '';
      if (solo) await im.approve(av, 'VMO 자동'); else { const cv = addV('c', tag); await im.approveWave([av, cv], 'VMO 자동'); cs = im.get(cv).status; }
      const q = im.get(av); if (/^(pending|apply-failed)$/.test(q.status)) im.save(Object.assign({}, q, { status: 'rejected' })); return { q, cs, bad: q.history.some(h => /^반영 실패|합격하지 못함/.test(h.what)), last: q.history.slice(-2).map(h => h.what) }; };
    const o = { applied: false, verified: true, resolved_by: `20200101000000_SELF, ${prior[0]}`, note: '앞선 안으로 해결됨' };
    const w = await go('hhhhhh', { keep: true, side, out: Object.assign({ followups: [FU] }, o) }); chk('확인 완료 ① 병렬: AI 가 쓴 파일 없음, 다른 파일 변경 있음, id 2개, 9번째 앞선 반영 = 대체, 실패 기록 없음, 묶음의 다른 안은 반영', w.q.status === 'superseded' && w.q.supersededBy === prior[0] && !w.bad && w.cs === 'applied', [w.q.status, w.q.supersededBy, w.cs, w.last]);
    const reg = fs.readdirSync(path.join(vibeDir, 'orch', 'proposals')).map(f => im.get(f.replace(/[.]json$/, ''))).filter(x => x && x.title === FU.title); chk('확인 완료 ② 보관한 추가 항목 1건 등록', reg.length === 1 && !w.q.heldFollowups, [reg.length, w.last]); for (const x of reg) im.save(Object.assign(x, { status: 'rejected' }));
    const n = await go('iiiiii', { keep: true, side, out: o }, true); chk('확인 완료 ③ 1건 반영도 같음', n.q.status === 'superseded' && n.q.supersededBy === prior[0] && !n.bad, [n.q.status, n.last]);
    const d = await go('jjjjjj', { out: o }, true); chk('확인 완료 ④ AI 가 대상 파일을 고쳤으면 대체하지 않음, 편집 되돌림', d.q.status === 'apply-failed' && R('tools/VibeManager/a.js') === A0, [d.q.status, d.last]);
    const u = await go('kkkkkk', { keep: true, side, out: Object.assign({}, o, { resolved_by: '20200101000000_SELF' }) }, true); chk('확인 완료 ⑤ 앞선 반영 목록에 없는 id = 종전대로 진단으로', u.q.status === 'apply-failed', [u.q.status, u.last]);
    chk('확인 완료 ⑥ 반영 지시문의 앞선 반영 줄은 8건까지', im._priorLines(u.q).filter(l => /^- 앞선 반영 /.test(l)).length === 8); for (const i of prior) im.save(Object.assign(im.get(i), { status: 'rejected' })); for (const f of ['a', 'c']) W(`tools/VibeManager/${f}.js`, A0); }
  // 묶는 기준
  const mk = (id, t, o) => Object.assign({ id, status: 'pending', title: id, targets: t }, o); const L = [mk('1', ['tools/a.js']), mk('2', ['tools/A.js']), mk('3', ['tools/b.js', 'Doc/verify/_ENGINE_MASTER.md']), mk('4', ['tools/c.js', 'Doc/verify/_ENGINE_MASTER.md']), mk('5', ['tools/d.js'], { noWave: true }), mk('6', ['tools/VibeManager/orch-improve.js']), mk('7', ['tools/e.js'])]; const S = { order: L.map(x => x.id), deps: { 7: ['3'] } };
  const ids = (m, e) => bt.group(S, L, m, e || (() => false)).map(x => x.id).join();
  chk('겹치는 대상(대소문자 무시) 제외, 기록 문서는 겹침 아님', ids(3) === '1,3,4', ids(3)); chk('선후 관계가 있으면 제외, 앞 항목이 끝나면 포함', !/7/.test(ids(6)) && /7/.test(ids(6, id => id === '3')), [ids(6), ids(6, id => id === '3')]);
  chk('되돌려진 안 = 1건씩, 반영 경로 파일 = 단독 아님(묶음에 1건), .claude, nscm-, AsisFacts = 단독', /1건씩/.test(bt.noPar(L[4])) && bt.noPar(L[5]) === '' && bt.isCore(L[5]) && ['.claude/hooks/x.js', 'nscm-fe/a.ts', 'tools/AsisFacts/src/a.cs'].every(t => /공용/.test(bt.noPar(mk('s', [t])))));
  { // 2026-12-10 사용자 지시 'BATCH JOB 단독 작업이 너무 많음, 부하가 허용하면 동시 수행을 더 활발하게': 반영 경로, 공용 파일 안은 묶음에 1건까지
    const C = [mk('c1', ['tools/VibeManager/orch-agent.js']), mk('c2', ['tools/VibeManager/workbench.js']), mk('n1', ['tools/n1.js']), mk('n2', ['tools/n2.js'])]; const CS = { order: C.map(x => x.id), deps: {} };
    chk('공용 파일 안 2건 + 일반 2건 = 묶음 c1, n1, n2(공용 1건)', bt.group(CS, C, 4, () => false).map(x => x.id).join() === 'c1,n1,n2', bt.group(CS, C, 4, () => false).map(x => x.id).join());
    chk('묶음 차례 = c1 묶음 뒤 c2', JSON.stringify(bt.waves(CS, C, 4, () => false)) === '[["c1","n1","n2"],["c2"]]', JSON.stringify(bt.waves(CS, C, 4, () => false)));
    chk('적게 묶인 사유 = 공용 파일 안은 묶음에 1건', /묶음에 1건/.test(bt.lessWhy(CS, C[1], [C[1]], [C[0]], new Set(CS.order))));
    { const bf = path.join(vibeDir, 'orch', 'batch.json'); const old = fs.existsSync(bf) ? fs.readFileSync(bf, 'utf8') : null; const p0 = bt.par(); fs.mkdirSync(path.dirname(bf), { recursive: true }); fs.writeFileSync(bf, JSON.stringify({ id: 'BCORE', phase: 'run', order: CS.order, deps: {} })); bt.setPar(4);
      const jn = bt.joinable(C.slice(1), { get: id => C.find(q => q.id === id), running: [C[0]], max: 4 }); chk('진행 중 공용 안 1건 + 더하기 = 공용 안 빼고 일반 안만 더함', jn.add.map(x => x.id).join() === 'n1,n2', JSON.stringify(jn));
      bt.setPar(p0 >= 2 ? p0 : 1); if (old != null) fs.writeFileSync(bf, old); else fs.unlinkSync(bf); }
    chk('coreClash = 공용 안끼리만', bt.coreClash(C[1], [C[0]]) && !bt.coreClash(C[2], [C[0]]) && !bt.coreClash(C[1], [C[2]]));
  }
  { // 개선안 20261210120347_INC: 자동으로 더한 시험(testsAdded)이 다른 안의 직접 대상이면 같은 묶음에 넣지 않음. 둘 다 자동으로 더한 시험이면 종전대로 같이
    const X = 'tools/VibeManager/test/t_x.js'; const A = mk('ta', ['tools/ta.js', X]); const B = mk('tb', ['tools/tb.js', X], { testsAdded: [X] }); const D = mk('td', ['tools/td.js', X], { testsAdded: [X] }); const TS = { order: ['ta', 'tb', 'td'], deps: {} }; const g = l => bt.group(TS, l, 4, () => false).map(x => x.id).join();
    chk('직접 대상과 자동 추가 시험이 겹침 = 묶음 1건(순서 무관)', g([A, B]) === 'ta' && g([B, A]) === 'tb', [g([A, B]), g([B, A])]); chk('자동 추가 시험끼리만 겹침 = 묶음 2건', g([B, D]) === 'tb,td', g([B, D]));
    const all = new Set(TS.order); chk('적게 묶인 사유: 직접 대상과 자동 추가 시험 겹침만 대상 파일 겹침', bt.lessWhy(TS, B, [B], [A], all) === '대상 파일 겹침' && bt.lessWhy(TS, A, [A], [B], all) === '대상 파일 겹침' && bt.lessWhy(TS, D, [D], [B], all) === '', [bt.lessWhy(TS, B, [B], [A], all), bt.lessWhy(TS, A, [A], [B], all), bt.lessWhy(TS, D, [D], [B], all)]);
    const bf = path.join(vibeDir, 'orch', 'batch.json'); const old = fs.existsSync(bf) ? fs.readFileSync(bf, 'utf8') : null; const p0 = bt.par(); fs.writeFileSync(bf, JSON.stringify({ id: 'BTA', phase: 'run', order: TS.order, deps: {} })); bt.setPar(4);
    const j = (pend, running, held) => bt.joinable(pend, { get: id => [A, B, D].find(q => q.id === id), running, held, max: 4 }).add.map(x => x.id).join(); const r1 = [j([B, D], [A]), j([A, D], [B]), j([A], [mk('tz', ['tools/tz.js'])], [B])];
    chk('더하기: 진행 중, 먼저 종료한 안과 같은 기준', r1.join('/') === '/td/', r1); bt.setPar(p0 >= 2 ? p0 : 1); if (old != null) fs.writeFileSync(bf, old); else fs.unlinkSync(bf);
  }
  { // 개선안 20261217155455_SELF: 폴더 대상(끝 / 없음)과 그 안 파일 대상은 겹침
    const PA = mk('pdir', ['tools/packs']); const PB = mk('pfile', ['tools/packs/x.json']); const PS = { order: ['pdir', 'pfile'], deps: {} };
    const gp = bt.group(PS, [PA, PB], 4, () => false).map(x => x.id).join(); chk('폴더 대상과 그 안 파일 대상 같은 묶음 아님', gp === 'pdir', gp);
    const cx = im._waveCtx([{ id: 'w1', targets: ['tools/packs'] }, { id: 'w2', targets: ['tools/other.js'] }]); chk('waveCtx others() 폴더 대상 아래 파일 겹침 true', cx.others('w2')('tools/packs/x.json') === true && cx.others('w1')('tools/packs/x.json') === false);
  } chk('플랜에 선후 관계가 없으면 순차',bt.group({ order: S.order }, L, 3, () => false).length === 1);
  { // 개선안 20261215000632_SELF: 목록 밖 급한 안이 줄 맨 앞이어도 파일이 겹치지 않는 목록 항목과 같이 묶음. 게이트를 막는 안(S1, S2, S4, 게이트를 막는 시험 고침)은 종전대로 단독
    const bf = path.join(vibeDir, 'orch', 'batch.json'); const old = fs.existsSync(bf) ? fs.readFileSync(bf, 'utf8') : null; const p0 = bt.par();
    const rf = path.join(vibeDir, 'orch', 'selfcheck', 'result.json'); const rOld = fs.existsSync(rf) ? fs.readFileSync(rf, 'utf8') : null; fs.mkdirSync(path.dirname(rf), { recursive: true }); fs.writeFileSync(rf, JSON.stringify({ checks: { S2: { items: [{ level: 'fail', key: 'S2|t_gb.js' }] } } }));
    const U = mk('u1', ['tools/u1.js'], { level: 'L3', recurSig: 'sig u1' }); const B1 = mk('b1', ['tools/b1.js']), B2 = mk('b2', ['tools/b2.js']), B3 = mk('b3', ['tools/u1.js']); const S2 = mk('s2', ['tools/s2.js'], { selfKey: 'S2|t_x.js' }); const G = mk('g1', ['tools/VibeManager/test/t_gb.js']);
    fs.writeFileSync(bf, JSON.stringify({ id: 'BURG', phase: 'run', order: ['b1', 'b2', 'b3'], deps: {} })); bt.setPar(4); const all = [U, B1, B2, B3, S2, G];
    const w = pend => { const g = bt.wave(pend, { get: id => all.find(q => q.id === id), max: 4 }); return g ? g.map(x => x.id).join() : null; };
    chk('급한 안 ① 목록 밖 급한 L3 안이 맨 앞 + 겹치지 않는 목록 항목 2건 = 급한 안을 첫 안으로 3건', bt.urgent(U) && w([U, B1, B2]) === 'u1,b1,b2', w([U, B1, B2]));
    chk('급한 안 ② 급한 안과 같은 파일인 목록 항목은 묶음에서 빠짐', w([U, B3, B1, B2]) === 'u1,b1,b2', w([U, B3, B1, B2]));
    chk('급한 안 ③ selfKey S2| 안이 맨 앞 = null, 줄 중간이면 묶음 후보에서 뺌', bt.urgent(S2) && w([S2, B1, B2]) === null && w([B1, S2, B2]) === 'b1,b2', [w([S2, B1, B2]), w([B1, S2, B2])]);
    chk('급한 안 ④ 게이트를 막는 시험 고침 안이 맨 앞 = null', bt.gateBlockFix(G) && w([G, B1, B2]) === null, [bt.gateBlockFix(G), w([G, B1, B2])]);
    chk('급한 안 ⑤ 급한 안이 없으면 종전과 같음', w([B1, B2, B3]) === 'b1,b2,b3', w([B1, B2, B3]));
    bt.setPar(p0 >= 2 ? p0 : 1); if (old != null) fs.writeFileSync(bf, old); else fs.unlinkSync(bf); if (rOld != null) fs.writeFileSync(rf, rOld); else fs.unlinkSync(rf);
  }
  { const all = new Set(L.map(p => p.id)); chk('적게 묶인 사유(R318): 대상 파일 겹침, 선후 관계, 사유 없음', bt.lessWhy(S, L[1], [L[1]], [L[0]], all) === '대상 파일 겹침' && bt.lessWhy(S, L[6], [L[6]], [L[0]], all) === '선후 관계' && bt.lessWhy(S, L[0], [L[0]], [], all) === '', [bt.lessWhy(S, L[1], [L[1]], [L[0]], all), bt.lessWhy(S, L[6], [L[6]], [L[0]], all)]); }
  chk('전체 차례 = 빠짐 없이 한 번씩', bt.waves(S, L, 3, () => false).flat().sort().join() === '1,2,3,4,5,6,7');
  chk('진행 방식 저장: 기본 순차, 2~10만', bt.par() === 1 && bt.setPar(2) === 2 && bt.par() === 2 && bt.setPar(10) === 10 && bt.par() === 10 && bt.setPar(11) === 1);
  const M = Array.from({ length: 12 }, (_, i) => mk(`m${i}`, [`tools/m${i}.js`])); const MS = { order: M.map(x => x.id), deps: {} }; const no = () => false;
  chk('겹치지 않는 12건 = 10건과 2건', bt.waves(MS, M, 10, no).map(g => g.length).join() === '10,2', bt.waves(MS, M, 10, no).map(g => g.length));
  M.slice(0, 10).forEach(p => { p.waveMax = 5; }); chk('되돌려진 10건 = 5건 이하 묶음, 빠짐 없음', bt.waves(MS, M, 10, no).every(g => g.length <= 5) && bt.waves(MS, M, 10, no).flat().length === 12, bt.waves(MS, M, 10, no).map(g => g.length));
  for (const n of 'abcd') W(`tools/VibeManager/${n}.js`, A0); modes({ a: 'good', b: 'bad', c: 'good', d: 'good' }); const w4 = ['a', 'b', 'c', 'd'].map(n => add(n, 0)); r = await im.approveWave(w4, 'VMO 자동');
  // 개선안 20261212134331_SELF: 실패한 t_all.js 가 읽는 a, b, c 안만 되돌리고, 게이트를 다시 실행해 0건이면 읽지 않는 d 안은 반영 완료 유지(종전 = 4건 되돌림)
  chk('4건 묶음 게이트 어긋남 = 관련된 3건 되돌림, 2건 이하 묶음으로 다시', w4.slice(0, 3).every(i => im.get(i).status === 'pending' && im.get(i).waveMax === 2 && !im.get(i).noWave) && ['a', 'b', 'c'].every(n => R(`tools/VibeManager/${n}.js`) === A0), w4.map(i => [im.get(i).status, im.get(i).waveMax, im.get(i).noWave]));
  chk('4건 묶음 게이트 어긋남 = 관련 없는 d 는 반영 완료 유지', im.get(w4[3]).status === 'applied' && R('tools/VibeManager/d.js') !== A0, [im.get(w4[3]).status, im.get(w4[3]).history.slice(-2)]);
  // 건수 선택 즉시 적용(2026-12-01 사용자 지시): 1건 반영 중 10건 선택 = 진행 중인 반영에 더함, 줄이면 AI 편집 전 안을 대기로
  const wait = async f => { for (let i = 0; i < 400 && !f(); i++) await new Promise(x => setTimeout(x, 25)); return f(); }; const seed = ns => { for (const n of 'abcd') W(`tools/VibeManager/${n}.js`, A0); fs.writeFileSync(path.join(vibeDir, 'runs.txt'), ''); for (const f of fs.readdirSync(path.join(vibeDir, 'orch', 'proposals'))) { const q = im.get(f.replace(/[.]json$/, '')); if (q && q.status === 'pending') { q.status = 'rejected'; im.save(q); } } const L = ns.map((n, i) => { const r0 = im.add({ title: `즉시 ${n} ${String.fromCharCode(96 + stamp).repeat(6)}`, evidence: 'e', targets: [`tools/VibeManager/${n}.js`], before_after: 'x', sig: `now ${n} ${String.fromCharCode(96 + stamp++).repeat(6)}`, check: 'S5' }, 'self'); const q = im.get(r0.id); q.targets = [`tools/VibeManager/${n}.js`]; q.gated = true; im.save(q); return r0.id; }); fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify({ id: 'B1', topic: '요청', phase: 'run', ids: L, order: L, deps: {}, ms: Date.now(), newMs: Date.now(), runMs: Date.now(), lastEndMs: Date.now(), deferred: [] })); return L; }; let stamp = 1;
  const apply = () => sc.autoApplyNext(false); const stt = i => im.get(i).status; const st0 = require(path.join(dir, 'orch-state')); const load0 = st0.load; st0.load = () => ({ cpu: 10, memFreeMB: 20000 });
  modes({ a: 'good', b: 'good', c: 'good', d: 'good' }); bt.setPar(1); let J = seed(['a', 'b', 'c', 'd']); gates = 0; let run = apply(); await wait(() => stt(J[0]) === 'applying');
  chk('순차 = 1건만 진행', im.waveLive().running.length === 1 && J.slice(1).every(i => stt(i) === 'pending')); bt.setPar(10); let msg = await sc.parNow();
  chk('10건 선택 = 끝을 기다리지 않고 3건을 더함', /3건을 더해 지금 4건 진행/.test(msg) && im.waveLive().running.length === 4 && J.slice(1).every(i => /^(approved|applying)$/.test(stt(i))), [msg, J.map(stt)]); chk('카드에 보일 처리 결과', bt.view(sc.batchX()).parNote === msg);
  await run; await wait(() => J.every(i => stt(i) === 'applied')); const rt = fs.readFileSync(path.join(vibeDir, 'runs.txt'), 'utf8').trim().split(NL).map(l => l.split(' '));
  chk('더한 안까지 4건 반영, 게이트 = 반영 전 1회 + 반영 뒤 1회', J.every(i => stt(i) === 'applied') && gates === 2 && rt.length === 4, [J.map(stt), gates, rt.length]); chk('자리를 놓음, 열린 묶음 없음', agent.status().busy === false && im.waveLive() === null);
  // 더한 안이 시험을 깨뜨리면 묶음 전체를 되돌리고 다시
  modes({ a: 'good', b: 'bad' }); bt.setPar(1); J = seed(['a', 'b']); run = apply(); await wait(() => stt(J[0]) === 'applying'); bt.setPar(2); msg = await sc.parNow(); await run;
  await wait(() => agent.status().busy === false); chk('더한 안이 게이트에서 어긋남 = 둘 다 되돌려 대기', /1건을 더해 지금 2건/.test(msg) && J.every(i => stt(i) === 'pending' && im.get(i).noWave) && R('tools/VibeManager/b.js') === A0 && R('tools/VibeManager/a.js') === A0, [msg, J.map(stt)]);
  // 줄이기: 반영 전 게이트 중이면 뒤 안을 대기로
  modes({ a: 'good', b: 'good', c: 'good', d: 'good' }); bt.setPar(4); J = seed(['a', 'b', 'c', 'd']); run = apply(); await wait(() => im.waveLive() && im.waveLive().running.length === 4 && J.every(i => stt(i) === 'approved')); bt.setPar(1); msg = await sc.parNow(); await run;
  chk('게이트 중 순차 선택 = 1건만 반영, 3건 대기(실패로 세지 않음)', /3건을 대기로 돌림/.test(msg) && stt(J[0]) === 'applied' && J.slice(1).every(i => stt(i) === 'pending' && !im.get(i).autoTried && !im.get(i).noWave && !im.get(i).waveMax), [msg, J.map(stt)]);
  // 1건을 열어 반영하다 실패해도 종전 1건 처리(1건씩 표시 없음)
  modes({ a: 'bad' }); J = seed(['a']); await apply(); chk('1건 실패 = 종전 처리(반영 실패)', stt(J[0]) === 'apply-failed' && !im.get(J[0]).noWave && R('tools/VibeManager/a.js') === A0, [stt(J[0]), im.get(J[0]).history.slice(-1)]);
  // 쉬는 중에 선택 = 다음 차례를 바로 시작, 단독 항목 반영 중이면 사유를 알림
  modes({ a: 'good', b: 'good' }); J = seed(['a', 'b']); bt.setPar(10); msg = await sc.parNow(); chk('쉬는 중 선택 = 바로 시작', /바로 시작/.test(msg) && await wait(() => J.every(i => stt(i) === 'applied')), [msg, J.map(stt)]); await wait(() => !sc.status().applying);
  modes({ a: 'good', b: 'good' }); J = seed(['a', 'b']); { const q = im.get(J[0]); q.noWave = true; im.save(q); } bt.setPar(1); run = apply(); await wait(() => stt(J[0]) === 'applying'); bt.setPar(10); msg = await sc.parNow(); chk('단독 항목 반영 중 = 저장하고 사유를 알림', /단독 항목/.test(msg) && stt(J[1]) === 'pending', msg); await run;
  // 적게 묶인 사유 카드 표시(R318): waveMax 5 인 7건, 10건 선택 = 5건과 2건, 행마다 '되돌려져 5건 이하 묶음'
  await wait(() => !sc.status().applying); J = seed(['a', 'b', 'c', 'd', 'e', 'f', 'g']); for (const i of J) { const q = im.get(i); q.waveMax = 5; im.save(q); } bt.setPar(10); { const vr = bt.view(sc.batchX()).prog ? bt.view(sc.batchX()).st.rows : [];
    chk('waveMax 5 행 = 되돌려져 5건 이하 묶음 사유', vr.length === 7 && vr.every(r => r.lessWhy === '되돌려져 5건 이하 묶음'), vr.map(r => [r.wave, r.lessWhy])); }
  // 개선안 20261202174939_SELF(R346): 병렬 반영 상한 하한 1, 빼는 기준 = max(jobLoadMemFreeMinMB, memReserveMB)
  { const hf = 'tools/Harness/harness.json'; const h0 = R(hf); const hj = JSON.parse(h0); Object.assign(hj.orch, { jobLoadCpuMax: 80, jobLoadMemFreeMinMB: 3072, memReserveMB: 6144, batchWaveMemMB: 600, batchMemHold: true }); W(hf, JSON.stringify(hj)); /* 2026-12-17: 메모리 셈은 batchMemHold true 일 때(종전 기준). 기본은 BATCH JOB 메모리 기준 없음 */
    st0.load = () => ({ cpu: 10, memFreeMB: 6500 }); const c1 = sc._waveCap({}, 0);
    st0.load = () => ({ cpu: 10, memFreeMB: 20000 }); const c2 = sc._waveCap({}, 0);
    chk('여유 메모리가 사용자 몫 바로 위 = 1건(종전 최소 3건)', c1 === 1, c1); chk('여유 메모리 20000MB = 1 + (20000-6144)/600 = 24건', c2 === 24, c2);
    { const h2 = JSON.parse(R(hf)); h2.orch.batchMemHold = false; W(hf, JSON.stringify(h2)); st0.load = () => ({ cpu: 10, memFreeMB: 500 }); const c3 = sc._waveCap({ PAR_MAX: 10 }, 0); chk('BATCH JOB 메모리 기준 없음(기본) = 여유 메모리 500MB 에도 상한 PAR_MAX 10', c3 === 10, c3); }
    W(hf, h0); }
  st0.load = load0;
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
