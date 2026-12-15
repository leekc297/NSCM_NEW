// 개선안 20261201160653_VISION: 반영이 실패하거나 되돌려진 안의 추가 항목(followups)은 바로 등록하지 않고 안의 heldFollowups 에 보관,
//   성공(게이트 통과 뒤), 실패 진단 끝(revise = covered 를 뺀 나머지, stop = 전부), 반려 때 한 번만 등록. retry 는 다음 결과까지 보관
//   임시 폴더 + 가짜 claude. 실제 Claude 호출 없음. 사용: node test/t_followups_failed.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fufail-')); const vibeDir = path.join(root, '.vibe'); const inst = path.join(root, 'installed');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const A0 = 'module.exports = { value: 1 };\n';
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { noHumanStop: false, batchMode: false, agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfRepairEnabled: false } }));
W('tools/VibeManager/a.js', A0); W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}');
W('tools/VibeManager/CHANGELOG.md', '## (판 번호 없음, VM 저장소) 종전 절 (2026-11-19 10:00)\n- 내용\n');
fs.mkdirSync(path.join(root, 'tools', 'VibeManager', 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(root, 'tools', 'VibeManager', 'test', 'run_all.js'));
W('tools/VibeManager/test/t_a.js', "const a = require(require('path').join(process.argv[2], 'a.js')); const ok = typeof a.value === 'number' && a.value > 0; console.log(ok ? 'PASS' : 'FAIL', 'value 양수'); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);\n");
for (const f of ['a.js', 'package.json', 'quick.json', 'steps.json', 'CHANGELOG.md']) { fs.mkdirSync(inst, { recursive: true }); fs.copyFileSync(path.join(root, 'tools', 'VibeManager', f), path.join(inst, f)); }
W('.gitignore', '.vibe/\ninstalled/\n');
cp.execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: root, windowsHide: true, stdio: 'ignore' });
// 가짜 claude: 반영 = .vibe/apply.json 의 value 로 a.js 를 쓰고 followups 를 결과에 담음. 실패 진단 = .vibe/repair.json 그대로
function fakeMain() {
  const fs = require('fs'), path = require('path'); let inp = ''; let done = false;
  process.stdin.on('data', d => { inp += d; if (inp.includes('\n')) go(); });
  function go() {
    if (done) return; done = true; const out = o => console.log(JSON.stringify(o)); const B3 = '```';
    const rd = f => JSON.parse(fs.readFileSync(path.join('.vibe', f), 'utf8'));
    const say = (j, tools) => { out({ type: 'system', subtype: 'init', session_id: 's' }); out({ type: 'assistant', message: { content: [...(tools || []), { type: 'text', text: B3 + 'json\n' + JSON.stringify(j) + '\n' + B3 }] } }); out({ type: 'result', is_error: false, num_turns: 1, duration_ms: 5, total_cost_usd: 0.01, session_id: 's' }); setTimeout(() => process.exit(0), 50); };
    if (inp.includes('반영 실패한 개선안의 실패 원인 진단')) { fs.writeFileSync(path.join('.vibe', 'repair_prompt.txt'), inp); return say(rd('repair.json')); }
    const a = rd('apply.json'); fs.writeFileSync(path.join('tools', 'VibeManager', 'a.js'), 'module.exports = { value: ' + a.value + ' };\n');
    say({ applied: true, verified: true, changed_files: ['tools/VibeManager/a.js'], verify_result: '확인 명령 없음', note: '', followups: a.followups || [] }, [{ type: 'tool_use', name: 'Edit', input: { file_path: 'tools/VibeManager/a.js' } }]);
  }
}
const fake = path.join(vibeDir, 'fake_claude.js'); fs.mkdirSync(vibeDir, { recursive: true }); fs.writeFileSync(fake, `(${fakeMain.toString()})();\n`);
const fakeCmd = path.join(vibeDir, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
const setApply = (value, followups) => fs.writeFileSync(path.join(vibeDir, 'apply.json'), JSON.stringify({ value, followups }));
const setRepair = o => fs.writeFileSync(path.join(vibeDir, 'repair.json'), JSON.stringify(Object.assign({ cause: 'tools/VibeManager/test/t_a.js:1 value 양수 기대', reason: '' }, o)));
const p = { root, vibeDir, extDir: inst, claude: fakeCmd, claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const B = require(path.join(dir, 'orch-batch'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } });
sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x).slice(0, 600))); if (!c) ok = false; };
const pd = path.join(vibeDir, 'orch', 'proposals');
const props = () => { try { return fs.readdirSync(pd).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(pd, f), 'utf8'))); } catch { return []; } };
const fuOf = id => props().filter(x => x.selfKey === `FU|${id}`);
const fu = (title, targets) => ({ title, evidence: `근거: ${title}`, targets, before_after: 'a → b', verify: '', rollback: '', impact: 'fix' });
// 실제 사례 모양(추가 항목 제목, 대상)
const F_TAINT = fu('taint 검사에서 bad 를 함수 이름과 변수 이름으로 구분(141102_SELF 모양)', ['tools/VibeManager/orch-checkerscan.js']);
const F_WJ = fu('write_json 호출을 쓰기로 셈(142446_SELF, 145837_SELF 모양)', ['tools/VibeManager/orch-checkerscan.js']);
const F_OPT = fu('gen_candidate_scan.py 모르는 옵션 처리(145838_SELF 모양)', ['tools/Harness/gen_candidate_scan.py']);
const F_README = fu('README 표기 정리(153402_SELF 모양)', ['tools/VibeManager/README.md']);
// 개선안 서명 비교(orch-improve.js normSig)는 숫자를 같은 글자로 바꿈 = 사례 구분은 글자로
const TAG = ['가', '나', '다', '라', '마', '바']; let sigN = 0; const newProp = t => { const g = TAG[sigN++]; return im.add({ title: t, evidence: 'S5|시험', targets: ['tools/VibeManager/a.js'], before_after: 'value 1 → 2', verify: '', rollback: '', sig: `fufail-${g}`, check: 'S5', selfKey: `S5|fufail${g}` }, 'self').id; };
// 추가 항목 제목은 사례마다 다르게(같은 제목은 기존 등록 중복 판정에 걸림). 개선안 20261211160454_SELF: 다른 시각에 올라온 같은 출처 안도 제목 겹침 0.8 이상이면 붙으므로 사례마다 낱말 4개를 다르게 함
const T = (f, g) => Object.assign({}, f, { title: `${f.title} 사례${g} ${g}축 ${g}값 ${g}칸` });
const failApply = async (id, followups) => { setApply(-5, followups); await im.approve(id, '사용자'); return im.get(id); };
(async () => {
  try {
    // 1) 사례 014325_SELF_2 모양: 반영 실패(게이트) → 등록 0건, 보관 1건 → 진단 revise, covered = 그 제목 → 등록 0건, 고친 안 이력에 포함됨
    const a1 = T(F_TAINT, '가');
    const c1 = newProp('사례 가 taint 보완'); let x1 = await failApply(c1, [a1]);
    chk('사례1(014325_SELF_2 모양) 반영 실패 = 추가 항목 등록 0건, 보관 1건', x1.status === 'apply-failed' && fuOf(c1).length === 0 && (x1.heldFollowups || []).length === 1, [x1.status, fuOf(c1).length, x1.heldFollowups]);
    setRepair({ decision: 'revise', covered: [a1.title], proposal: { title: '사례 가 고친 안(taint 구분 포함)', evidence: 'e', targets: ['tools/VibeManager/a.js'], before_after: 'b', verify: '', rollback: '', sig: 'fufail-ra' } });
    let rr = await sc.repairFailedNext(true); x1 = im.get(c1); const nx = rr.next ? im.get(rr.next) : null;
    const rp = fs.existsSync(path.join(vibeDir, 'repair_prompt.txt')) ? fs.readFileSync(path.join(vibeDir, 'repair_prompt.txt'), 'utf8') : '';
    chk('진단 지시문에 heldFollowups, covered 설명', /heldFollowups = 실패한 반영이 범위 밖에서 찾은 추가 항목/.test(rp) && /covered/.test(rp), rp.slice(0, 300));
    const inF = path.join(vibeDir, 'orch', 'selfcheck', `repair_${c1}.json`); const inJ = fs.existsSync(inF) ? JSON.parse(fs.readFileSync(inF, 'utf8')) : {};
    chk('진단 입력 파일에 보관 항목 1건(제목, 근거, 대상)', Array.isArray(inJ.heldFollowups) && inJ.heldFollowups.length === 1 && inJ.heldFollowups[0].title === a1.title && inJ.heldFollowups[0].targets[0] === a1.targets[0], [inF, inJ.heldFollowups]);
    chk('사례1 revise covered = 등록 0건, 보관 비움, 고친 안 이력에 포함됨', rr.decision === 'revise' && x1.status === 'superseded' && fuOf(c1).length === 0 && !x1.heldFollowups && nx && nx.repairOf === c1 && (nx.history || []).some(h => /^추가 항목 1건 포함됨\(반영 실패한 /.test(h.what) && h.what.includes(a1.title)) && !(nx.history || []).some(h => /^반영 실패/.test(h.what)), [rr, fuOf(c1).length, x1.heldFollowups, nx && nx.history]);
    // 2) 사례 015105_SELF 모양: 실패 2번(같은 제목 2번, 다른 제목 1번) → 보관 2건 · revise covered = write_json 만 → 145838 모양 1건 등록
    const b1 = T(F_WJ, '나'); const b2 = T(F_OPT, '나');
    const c2 = newProp('사례 나 write_json 보완'); let x2 = await failApply(c2, [b1]);
    setRepair({ decision: 'retry' }); rr = await sc.repairFailedNext(true); x2 = im.get(c2);
    chk('사례2(015105_SELF 모양) retry = 다시 대기, 보관 유지, 등록 0건', rr.decision === 'retry' && x2.status === 'pending' && (x2.heldFollowups || []).length === 1 && fuOf(c2).length === 0, [rr, x2.status, x2.heldFollowups]);
    x2 = await failApply(c2, [b1, b2]);
    chk('사례2 두 번째 실패 = 같은 제목 1건만, 새 제목 더해 보관 2건, 등록 0건', x2.status === 'apply-failed' && (x2.heldFollowups || []).map(f => f.title).join('|') === [b1.title, b2.title].join('|') && fuOf(c2).length === 0, [x2.status, x2.heldFollowups]);
    setRepair({ decision: 'revise', covered: [b1.title], proposal: { title: '사례 나 고친 안(write_json 포함)', evidence: 'e', targets: ['tools/VibeManager/a.js'], before_after: 'b', verify: '', rollback: '', sig: 'fufail-rb' } });
    rr = await sc.repairFailedNext(true); x2 = im.get(c2); const f2 = fuOf(c2); const nx2 = rr.next ? im.get(rr.next) : null;
    chk('사례2 revise = covered 0건 등록, covered 밖(145838 모양) 1건 등록', rr.decision === 'revise' && nx2 && nx2.repairOf === c2 && f2.length === 1 && f2[0].title === b2.title && !x2.heldFollowups, [rr, f2.map(x => x.title)]);
    // 3) 사례 221219_SELF 모양: 실패 → 진단 stop → 보관분 전부 등록
    const d1 = T(F_README, '다'); const d2 = T(F_OPT, '다');
    const c3 = newProp('사례 다 README 보완'); let x3 = await failApply(c3, [d1, d2]);
    chk('사례3(221219_SELF 모양) 반영 실패 = 등록 0건, 보관 2건', x3.status === 'apply-failed' && fuOf(c3).length === 0 && (x3.heldFollowups || []).length === 2, [x3.status, x3.heldFollowups]);
    setRepair({ decision: 'stop', reason: '사람 판단 필요' }); rr = await sc.repairFailedNext(true); x3 = im.get(c3);
    chk('사례3 진단 stop = 보관분 2건 전부 등록, 보관 비움', rr.decision === 'stop' && fuOf(c3).map(x => x.title).sort().join('|') === [d1.title, d2.title].sort().join('|') && !x3.heldFollowups, [rr, fuOf(c3).map(x => x.title)]);
    // 4) retry 뒤 성공 = 보관분과 새 항목을 제목 1건씩 등록
    const e1 = T(F_README, '라'); const e2 = T(F_TAINT, '라');
    const c4 = newProp('성공 경로'); await failApply(c4, [e1]); setRepair({ decision: 'retry' }); await sc.repairFailedNext(true);
    setApply(2, [e1, e2]); const r4 = await im.approve(c4, '사용자'); const x4 = im.get(c4); const f4 = fuOf(c4).map(x => x.title).sort();
    chk('retry 뒤 성공 = 전부 등록(같은 제목 1건), 보관 비움', r4.ok === true && x4.status === 'applied' && f4.join('|') === [e1.title, e2.title].sort().join('|') && !x4.heldFollowups, [r4, x4.status, f4]);
    // 5) 반려 = 보관분 전부 등록
    const c5 = newProp('반려 경로'); await failApply(c5, [T(F_WJ, '마')]); im.reject(c5, '시험 반려', '사용자'); const x5 = im.get(c5);
    chk('반려 = 보관분 1건 등록', x5.status === 'rejected' && fuOf(c5).length === 1 && !x5.heldFollowups, [x5.status, fuOf(c5).length]);
    // 6) 병렬 되돌림(waveBack) 모양: 같은 제목이 2회 = 보관 1건, 등록 0건
    const cw = { id: 'W1' }; const n1 = B.holdFollowups({ followups: [F_OPT] }, cw); const n2 = B.holdFollowups({ followups: [F_OPT] }, cw);
    chk('waveBack 2회 같은 제목 = 보관 1건', n1 === 1 && n2 === 0 && cw.heldFollowups.length === 1);
    const ord = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); const iHold = ord.indexOf('holdFollowups(out, cur)'); const iWave = ord.indexOf('return waveBack(cur, rs,'); const iApplied = ord.indexOf("cur.status = 'applied'; cur.result = out;");
    // 개선안 20261209194954_SELF: applied 앞의 등록은 확인 완료(먼저 반영된 안으로 대체) 자리 1곳만
    const REL = 'releaseHeld(cur, { add, get, save })'; const iRel = ord.indexOf(REL, iApplied); const early = ord.slice(0, iApplied).split(REL); const iDone = ord.indexOf("cur.status = 'superseded'; cur.supersededBy = rb;");
    chk('반영 경로: 보관은 되돌림(waveBack) 앞, 등록은 applied 뒤와 확인 완료 자리 1곳, 반영 경로에 takeFollowups 직접 호출 없음', iHold > 0 && iHold < iWave && iApplied > 0 && iRel > iApplied && early.length === 2 && iDone > 0 && early[0].length > iDone && early[0].length < iWave &&!/takeFollowups\(out, cur/.test(ord), [iHold, iWave, iApplied, iRel]);
    // 7) covered 가 있어도 고친 안(into)이 없으면 전부 등록(대체, 같은 고친 안이 이미 있음)
    const adds = []; const imp = { add: o => { adds.push(o.title); return { id: `N${adds.length}` }; } }; const c7 = { id: 'C7', heldFollowups: [F_OPT, F_WJ] };
    B.releaseHeld(c7, imp, { covered: [F_OPT.title] }); chk('고친 안 없이 covered = 전부 등록', adds.length === 2 && !c7.heldFollowups, adds);
    // 8) 개선안 20261203071837_SELF: 다시 시도 상한 = BATCH JOB 재시도 상한(batchRetryMax 2), 횟수 = batchRetryN + retryN. 상한 뒤 실패 = 진단하지 않고 대기 사유와 사람 확인 표시
    const hf = path.join(root, 'tools', 'Harness', 'harness.json'); const hj = JSON.parse(fs.readFileSync(hf, 'utf8')); hj.orch.batchRetryMax = 2; fs.writeFileSync(hf, JSON.stringify(hj));
    const c8 = newProp('재시도 상한 경로'); await failApply(c8, []); setRepair({ decision: 'retry' }); rr = await sc.repairFailedNext(true); let x8 = im.get(c8);
    chk('상한 전(retryN 1, batchRetryN 0) = 진단해서 retry', rr.decision === 'retry' && x8.retryN === 1 && x8.status === 'pending', [rr, x8.retryN, x8.status]);
    x8 = await failApply(c8, []); x8 = im.get(c8); x8.batchRetryN = 1; im.save(x8);
    try { fs.unlinkSync(path.join(vibeDir, 'repair_prompt.txt')); } catch { /* 없으면 그대로 */ }
    rr = await sc.repairFailedNext(true); x8 = im.get(c8);
    chk('상한 뒤(retryN 1 + batchRetryN 1 = 2/2) 실패 = 진단 안 함, needsUser, BATCH JOB 과 같은 대기 사유', rr.decision === undefined && !fs.existsSync(path.join(vibeDir, 'repair_prompt.txt')) && x8.needsUser === true && x8.waitNote === 'BATCH JOB 재시도 2/2 뒤 3번째 실패, 사람 확인 필요' && x8.status === 'apply-failed', [rr, x8.needsUser, x8.waitNote, x8.status]);
    const h8 = (x8.history || []).filter(h => /반영 실패 진단 멈춤/.test(h.what)).length; await sc.repairFailedNext(true);
    chk('상한 뒤 다시 불러도 이력 1줄만', (im.get(c8).history || []).filter(h => /반영 실패 진단 멈춤/.test(h.what)).length === h8 && h8 === 1, h8);
  } catch (e) { chk('예외 없음', false, String(e && e.stack)); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
