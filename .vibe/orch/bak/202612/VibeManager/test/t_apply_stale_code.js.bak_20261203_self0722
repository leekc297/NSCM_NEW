// 개선안 20261127190518_VISION 시험: 삭제 안은 반영 경로 코드(orch-improve.js, orch-selfcheck.js)가 창 로드 뒤 바뀌었으면 창 다시 로드 뒤로 반영을 미룸
//   임시 폴더 + 가짜 claude. 실제 Claude 호출 없음
//   (1) 설치본 수정 시각 > loadedAt + 삭제 안 = 반영 시작 안 함(Claude 0회, snap 없음), 이력 1회, 창 다시 로드 알림 1회, 승인 대기열이 고르지 않음
//   (2) 창 로드 뒤(설치본 수정 시각 < loadedAt) = 반영 시작, 생성물 사본 없음
//   (3) 삭제가 아닌 안 = 설치본이 바뀌어도 반영 시작
//   사용: node test/t_apply_stale_code.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stalecode-')); const vibeDir = path.join(root, '.vibe'); const inst = path.join(root, 'installed');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const NL = String.fromCharCode(10);
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { agentEnabled: false, agentTimeoutMin: 1, selfRepairEnabled: false } }));
W('tools/VibeManager/a.js', 'module.exports = { value: 1 };' + NL);
W('nscm-be/logs/a.log.bak_20261123_self1121', 'L'.repeat(100));
fs.mkdirSync(inst, { recursive: true });
for (const f of ['orch-improve.js', 'orch-selfcheck.js', 'workbench.js']) fs.writeFileSync(path.join(inst, f), '// 설치본' + NL);
fs.mkdirSync(vibeDir, { recursive: true });
const fake = path.join(vibeDir, 'fake_claude.js');
fs.writeFileSync(fake, [
  "const fs=require('fs'),path=require('path');let inp='';let done=false;",
  "process.stdin.on('data',d=>{inp+=d;go();});process.stdin.on('end',go);",
  "function go(){if(done)return;done=true;fs.appendFileSync(path.join('.vibe','calls.txt'),'call'+String.fromCharCode(10));",
  " const out=o=>console.log(JSON.stringify(o)); const j={applied:false,already_applied:true,verified:true,changed_files:[],verify_result:'시험',note:''};",
  " const fence=String.fromCharCode(96).repeat(3);",
  " out({type:'system',subtype:'init',session_id:'s'});",
  " out({type:'assistant',message:{content:[{type:'text',text:fence+'json'+String.fromCharCode(10)+JSON.stringify(j)+String.fromCharCode(10)+fence}]}});",
  " out({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0,session_id:'s'});setTimeout(()=>process.exit(0),50);}",
].join(NL));
const fakeCmd = path.join(vibeDir, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, extDir: inst, claude: process.platform === 'win32' ? fakeCmd : fake, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { }, pumpMs: 3600000 });
const reloads = [];
sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false, busy: () => false, notifyReload: (t, files) => reloads.push({ t, files }) });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const actF = path.join(vibeDir, 'orch', 'activations.jsonl');
const addLoad = ms => { fs.mkdirSync(path.dirname(actF), { recursive: true }); fs.appendFileSync(actF, JSON.stringify({ ms, pid: process.pid, extDir: inst, at: new Date(ms).toISOString() }) + NL); };
const setMtime = (f, ms) => fs.utimesSync(path.join(inst, f), new Date(ms), new Date(ms));
const calls = () => { try { return fs.readFileSync(path.join(vibeDir, 'calls.txt'), 'utf8').split(NL).filter(Boolean).length; } catch { return 0; } };
const snapDir = id => path.join(vibeDir, 'orch', 'snap', `prop_${id}`);
const walk = d => { try { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); } catch { return []; } };
const t0 = Date.now() - 3600000; const logRel = 'nscm-be/logs/a.log.bak_20261123_self1121';

(async () => {
  try {
    // 판정 함수
    chk('isDeleteProposal: 생성물 삭제 안 = true · 코드 삭제 안(제목에 파일 이름) = true · 고치는 안 = false · 삭제 목록 필드 = true',
      im.isDeleteProposal({ title: 'a.log.bak_20261123_self1121 파일 삭제', targets: [logRel] }) === true
      && im.isDeleteProposal({ title: 'x.js 파일 삭제', targets: ['tools/VibeManager/x.js'] }) === true
      && im.isDeleteProposal({ title: 'a.js 문구 고침', targets: ['tools/VibeManager/a.js'] }) === false
      && im.isDeleteProposal({ title: '정리', targets: ['tools/VibeManager/a.js'], deletes: ['tools/VibeManager/a.js'] }) === true);
    addLoad(t0); setMtime('orch-improve.js', t0 + 60000); setMtime('orch-selfcheck.js', t0 - 60000); setMtime('workbench.js', t0 + 60000);
    const delPr = { title: 'a.log.bak_20261123_self1121 파일 삭제', targets: [logRel] };
    const st1 = im.staleApplyCode(delPr).map(x => x.file);
    chk('staleApplyCode: 설치본 orch-improve.js 수정 시각 > loadedAt = [orch-improve.js] (workbench.js 는 반영 경로 아님)', JSON.stringify(st1) === '["orch-improve.js"]', JSON.stringify(st1));
    chk('staleApplyCode: 삭제가 아닌 안 = []', im.staleApplyCode({ title: 'a.js 문구 고침', targets: ['tools/VibeManager/a.js'] }).length === 0);

    // (1) 대기
    const d1 = im.add({ title: delPr.title, evidence: 'S10', targets: [logRel], before_after: 'b', sig: 'stale-del' }, 'review');
    const c0 = calls(); const r1 = await im.approve(d1.id, '사용자'); const x1 = im.get(d1.id);
    const hl = x => x.history.filter(h => /^창 다시 로드 대기\(반영 코드 바뀜: orch-improve\.js /.test(h.what)).length;
    chk('(1) 삭제 안 + 반영 코드 바뀜 = 반영 시작 안 함 · Claude 0회 · snap 없음 · 승인 유지 · 상태 pending', r1.reload === true && r1.held === true && calls() === c0 && !fs.existsSync(snapDir(d1.id)) && !!x1.approvedWait && x1.status === 'pending' && !x1.history.some(h => h.what === '반영 시작'), JSON.stringify({ r1, st: x1.status }));
    chk('(1) 이력 창 다시 로드 대기(파일명, 수정 시각) 1회 · 창 다시 로드 알림 1회(orch-improve.js)', hl(x1) === 1 && reloads.length === 1 && reloads[0].files.join() === 'orch-improve.js', JSON.stringify({ h: x1.history.map(h => h.what.slice(0, 90)), reloads }));
    const r2 = await im.approve(d1.id, '사용자'); const x2 = im.get(d1.id);
    chk('(1) 다시 승인 = 이력 1회 그대로 · 알림 1회 그대로 · Claude 0회', r2.reload === true && hl(x2) === 1 && reloads.length === 1 && calls() === c0, JSON.stringify({ n: hl(x2), reloads: reloads.length }));
    const pid1 = await im.pumpApprovals();
    chk('(1) 승인 대기열이 창 다시 로드 대기 안을 고르지 않음', pid1 !== d1.id && calls() === c0, JSON.stringify({ pid1 }));

    // 개선안 20261130154212_SELF: 대기 사유, 다음 시도 시각, 기록 횟수. 사유가 같으면 저장하지 않고, 사유가 없거나 바뀌면 적음
    const propF = path.join(vibeDir, 'orch', 'proposals', `${d1.id}.json`); const w2 = x2.approvedWait; const wp = im.get(d1.id).approvedWait;
    chk('(4) 보류 = approvedWait 사유(창 다시 로드 대기, 파일) · 다음 시도 시각 = 기록 시각 + pumpMs · 기록 2회 · 승인 시각 유지', /^창 다시 로드 대기\(반영 코드 바뀜: orch-improve\.js /.test(w2.why || '') && Math.abs(w2.nextMs - Date.now() - 3600000) < 60000 && w2.tries === 2 && w2.ms === x1.approvedWait.ms, JSON.stringify(w2));
    chk('(4) 대기열이 같은 사유로 건너뜀 = 저장 안 함', JSON.stringify(wp) === JSON.stringify(w2), JSON.stringify(wp));
    const old = im.get(d1.id); old.approvedWait = { by: '사용자', ms: w2.ms }; im.save(old); await im.pumpApprovals(); const w3 = im.get(d1.id).approvedWait;
    chk('(4) 사유 없는 대기(옛 기록) = 대기열이 사유, 다음 시도 시각을 적음', w3.why === w2.why && w3.nextMs > Date.now() && w3.tries === 1 && w3.ms === w2.ms, JSON.stringify(w3));
    const raw3 = fs.readFileSync(propF, 'utf8'); await im.pumpApprovals(); chk('(4) 다음 차례 같은 사유 = 파일 내용 그대로', fs.readFileSync(propF, 'utf8') === raw3);
    const s1 = im.add({ title: '세션 전용 대상 고침', evidence: 'x', targets: ['.claude/hooks/h.js'], before_after: 'b', sig: 'stale-session' }, 'review'); await im.approve(s1.id, '사용자'); await im.pumpApprovals(); const ws = im.get(s1.id).approvedWait;
    chk('(4) 준비 확인(session)으로 빠진 승인 = 준비 확인 사유', !!ws && ws.why === sc.preflight(im.get(s1.id)).why && ws.nextMs > Date.now(), JSON.stringify(ws));

    // (3) 삭제가 아닌 안 = 진행
    const n1 = im.add({ title: 'a.js 문구 고침', evidence: 'x', targets: ['tools/VibeManager/a.js'], before_after: 'b', sig: 'stale-fix' }, 'review');
    const c1 = calls(); await im.approve(n1.id, '사용자'); const y1 = im.get(n1.id);
    chk('(3) 삭제가 아닌 안 = 설치본이 바뀌어도 반영 시작(Claude 1회)', calls() === c1 + 1 && y1.history.some(h => h.what === '반영 시작') && !y1.history.some(h => /^창 다시 로드 대기/.test(h.what)), JSON.stringify({ calls: calls() - c1, h: y1.history.map(h => h.what.slice(0, 60)) }));

    // (2) 창 로드 뒤 = 진행
    addLoad(Date.now() + 1000);
    chk('(2) 창 로드 뒤 staleApplyCode = []', im.staleApplyCode(delPr).length === 0);
    const c2 = calls(); const pid2 = await im.pumpApprovals(); const x3 = im.get(d1.id);
    chk('(2) 창 로드 뒤 다음 차례(승인 대기열)에 반영 시작 · Claude 1회 · 생성물 사본 0개 · 대기 표시 지움', pid2 === d1.id && calls() === c2 + 1 && x3.history.some(h => h.what === '반영 시작') && walk(path.join(snapDir(d1.id), 'files')).length === 0 && !/^창 다시 로드 대기/.test(x3.lastBlock || '') && !x3.reloadAsked && hl(x3) === 1, JSON.stringify({ pid2, calls: calls() - c2, st: x3.status, lb: x3.lastBlock }));
  } catch (e) { chk('예외 없음', false, e && e.stack); }
  try { im.dispose(); } catch { } try { sc.dispose(); } catch { } try { watch.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
