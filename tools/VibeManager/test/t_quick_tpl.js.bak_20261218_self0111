// quick.json 체인 단계 틀 시험(2026-11-26 개선안 20261126164547_SELF): quick-tpl.js expand, prompt-panel.js loadQuick
//   확인: ① { use } 가 모두 펼쳐짐(없는 틀 0) ② 틀을 쓰는 곳 수, rerunTask 'S8.checklistSettle' 원문 1곳
//         ③ 반영 전 사본(quick.json.bak_20261126_sw)이 있으면 체인마다 단계 수, 단계별 task, args, repair 와 단계 전체 내용이 같음
//         ④ loadQuick 이 펼친 결과를 돌려줌(VM 메뉴, 체인 실행, VMW 일괄 실행 공통) ⑤ 없는 틀 이름 = 그 단계 그대로 + 오류 기록
//   사용: node test/t_quick_tpl.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os');
const Module = require('module'); const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const tpl = require(path.join(dir, 'quick-tpl.js'));
const chains = o => o.groups.flatMap(g => g.items || []).filter(i => Array.isArray(i.steps));
// 변환기(quick_tpl_apply.js)를 임시 폴더의 사본에 돌려 변환 결과를 봄(저장소 quick.json 이 변환 전이든 뒤든 같은 시험)
//   설치 폴더에는 변환기를 두지 않음(설치본 quick.json 을 바꾸지 않게). 변환기가 없으면 ①~③ 건너뜀
if (!fs.existsSync(path.join(dir, 'quick_tpl_apply.js'))) { console.log('PASS 변환기 없는 폴더(설치 폴더) · ①~③ 건너뜀, ④⑤ 만 봄'); }
else (function convTest() {
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qtpl-conv-'));
for (const n of ['quick.json', 'quick_tpl_apply.js']) fs.copyFileSync(path.join(dir, n), path.join(tmp, n));
const conv = require('child_process').spawnSync(process.execPath, [path.join(tmp, 'quick_tpl_apply.js')], { encoding: 'utf8' });
const raw = rd(path.join(tmp, 'quick.json')); const q = tpl.expand(raw);
const uses = chains(raw).flatMap(c => c.steps.filter(s => s && s.use));
chk('① 변환 뒤 펼치면 { use } 0, 없는 틀 0', conv.status === 0 && chains(q).every(c => c.steps.every(s => !(s && s.use))) && !(q._tplErrors || []).length, `${String(conv.stdout).trim()} ${(q._tplErrors || []).join(' / ')}`);
const rawText = fs.readFileSync(path.join(tmp, 'quick.json'), 'utf8');
chk('② 틀 unverifiedLoop 1곳 정의, 체인이 부르는 곳 9, rerunTask S8.checklistSettle 원문 1곳', !!(raw.stepTemplates && raw.stepTemplates.unverifiedLoop) && uses.filter(s => s.use === 'unverifiedLoop').length === 9 && (rawText.match(/"rerunTask": "S8\.checklistSettle"/g) || []).length === 1, `use ${uses.length}, rerunTask ${(rawText.match(/"rerunTask": "S8\.checklistSettle"/g) || []).length}`);
const again = require('child_process').spawnSync(process.execPath, [path.join(tmp, 'quick_tpl_apply.js'), '--check'], { encoding: 'utf8' });
chk('② 변환 2번째 = 바꿀 곳 0(같은 결과)', /바꿀 곳 0|바꿀 묶음 없음/.test(again.stdout), String(again.stdout).trim());
// ③ 변환 전(저장소 quick.json 을 펼친 것)과 변환 뒤 펼친 것 비교
{
  const before = tpl.expand(rd(path.join(dir, 'quick.json'))); const bc = chains(before); const ac = chains(q); let diff = [];
  const strip = s => JSON.stringify(s);
  if (bc.length !== ac.length) diff.push(`체인 수 ${bc.length} → ${ac.length}`);
  for (const b of bc) { const a = ac.find(x => x.label === b.label); if (!a) { diff.push(`없어진 체인 ${b.label}`); continue; }
    if (a.steps.length !== b.steps.length) { diff.push(`${b.label} 단계 수 ${b.steps.length} → ${a.steps.length}`); continue; }
    b.steps.forEach((s, i) => { const t = a.steps[i]; if (s.task !== t.task || strip(s.args) !== strip(t.args) || strip(s.repair) !== strip(t.repair) || strip(s) !== strip(t)) diff.push(`${b.label} ${i + 1}단계`); }); }
  // 체인 밖 항목(메뉴 정의)은 틀 반영으로 바뀌지 않음: steps 를 뺀 나머지가 같음
  const noSteps = o => strip(o.groups.map(g => Object.assign({}, g, { items: (g.items || []).map(i => Object.assign({}, i, { steps: undefined })) })));
  if (noSteps(before) !== noSteps(q)) diff.push('체인 밖 항목 다름');
  chk(`③ 변환 전과 같음: 체인 ${bc.length}개, 단계 ${bc.reduce((n, c) => n + c.steps.length, 0)}개(단계 수, task, args, repair, 전체 내용)`, !diff.length, diff.slice(0, 5).join(' / '));
  if (diff.length || bc.length === 0) ok = false;
}
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* 임시 */ }
})();
const q = tpl.expand(rd(path.join(dir, 'quick.json')));
// ④ loadQuick
try { const pp = require(path.join(dir, 'prompt-panel.js')); const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qtpl-'));
  const lq = pp.loadQuick(dir, root); chk('④ prompt-panel.loadQuick = 펼친 결과', chains(lq).length === chains(q).length && chains(lq).every(c => c.steps.every(s => !(s && s.use))) && JSON.stringify(chains(lq).map(c => c.steps)) === JSON.stringify(chains(q).map(c => c.steps)));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 */ } } catch (e) { chk('④ prompt-panel 불러오기', false, e.message); }
// ④-2 개선안 20261204092413_SELF(R399): 화면 ID 없는 보내기, 빠른 실행 = VMA 창(openWorkbenchFree), 화면 ID 있으면 VMU 창(openWorkbench)
const wbP = (async () => { const ppf = path.join(dir, 'prompt-panel.js'); const cmds = []; const rec = { commands: { executeCommand: async c => { cmds.push(c); } }, window: { showWarningMessage: () => { } }, env: {}, Uri: {} };
  const prev = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? rec : prev.call(this, r, ...a); };
  try { delete require.cache[require.resolve(ppf)]; const pp = require(ppf); const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qtpl-wb-'));
    chk('④-2 wbTarget: ID 없음 = VMA, ID 있음 = VMU', pp.wbTarget('').command === 'vibeManager.openWorkbenchFree' && pp.wbTarget('  ').free === true && pp.wbTarget('SCP0028').command === 'vibeManager.openWorkbench' && pp.wbTarget('SCP0028').free === false);
    const asks = []; const api = { paths: () => ({ root, genDir: path.join(root, 'g'), outDir: path.join(root, 'o'), extDir: dir }), workbenchAsk: (t) => asks.push(['vmu-or-last', t]), workbenchAskFree: (t) => asks.push(['free', t]), workbenchQuick: async () => { }, record: () => { } };
    const pv = new pp._LegacyPromptViewProvider({ workspaceState: { get: () => '', update: () => { } } }, api);
    await pv.onMessage({ type: 'send', id: '', text: 'BATCH JOB 진행' });
    await pv.onMessage({ type: 'send', id: 'scp0028', text: '화면 보완' });
    await pv.onMessage({ type: 'quick', id: '', item: { kind: 'claude', label: 'x', prompt: 'p' } });
    await pv.onMessage({ type: 'quick', id: 'SCP0028', item: { kind: 'task', label: 'y', task: 'S1' } });
    chk('④-2 보내기, 빠른 실행: ID 없음 = openWorkbenchFree, ID 있음 = openWorkbench', JSON.stringify(cmds) === JSON.stringify(['vibeManager.openWorkbenchFree', 'vibeManager.openWorkbench', 'vibeManager.openWorkbenchFree', 'vibeManager.openWorkbench']), cmds.join(', '));
    chk('④-2 보내기 글: ID 없음 = VMA ask 경로, ID 있음 = VMU ask 경로', asks.length === 2 && asks[0][0] === 'free' && asks[0][1] === 'BATCH JOB 진행' && asks[1][0] === 'vmu-or-last' && /^\[화면 SCP0028\]/.test(asks[1][1]), JSON.stringify(asks));
    // ④-3 개선안 20261204185543_SELF: gitAction 의 git-upload = runQuick 으로 넘김(터미널 push 없음), git-status 는 종전대로 터미널
    { const calls = [], sent = []; rec.commands.executeCommand = async (c, a) => { calls.push([c, a]); }; rec.window.terminals = []; rec.window.createTerminal = () => ({ name: 'Git (Vibe)', show: () => { }, sendText: s => sent.push(s) });
      fs.mkdirSync(path.join(root, '.git')); const up = { kind: 'git-upload', label: 'b', cwd: '${root}', remote: 'origin', branch: 'main' };
      await pp.gitAction({ root }, up);
      chk('④-3 git-upload = runQuick 1번, 터미널 명령 0', calls.length === 1 && calls[0][0] === 'vibeManager.runQuick' && calls[0][1] === up && sent.length === 0, JSON.stringify([calls, sent]));
      await pp.gitAction({ root }, { kind: 'git-status', cwd: '${root}' });
      chk('④-3 git-status = 터미널 실행', calls.length === 1 && sent.some(s => /^git status -s/.test(s)), JSON.stringify(sent));
      // ④-3b 개선안 20261214093810_SELF(R10): git-fetch, git-merge 도 runQuick 으로 넘김(터미널에 원격 이름만으로 fetch, merge 보내지 않음)
      const fe = { kind: 'git-fetch', label: 'f', cwd: '${root}', remote: 'origin' }, me = { kind: 'git-merge', label: 'm', cwd: '${root}', remote: 'origin', branch: 'main' };
      const n0 = sent.length; await pp.gitAction({ root }, fe); await pp.gitAction({ root }, me);
      chk('④-3b git-fetch, git-merge = runQuick, 터미널 명령 0', calls.length === 3 && calls[1][0] === 'vibeManager.runQuick' && calls[1][1] === fe && calls[2][0] === 'vibeManager.runQuick' && calls[2][1] === me && sent.length === n0 && !sent.some(s => /git (fetch|merge)/.test(s)), JSON.stringify([calls.map(c => c[0]), sent])); }
    // ④-4 개선안 20261212061648_SELF(R524): 새 Claude 터미널 = Plan 이면 최상위 Fable + 되돌림 단추, 그 밖은 최상위 Opus
    { let sent = [], notes = [], press = false; rec.window.terminals = []; rec.window.showInformationMessage = async (t, b) => { notes.push(t); return press ? b : undefined; };
      rec.window.createTerminal = () => { const t = { show: () => { }, dispose: () => { }, sendText: s => sent.push(s) }; rec.window.terminals.push(t); return t; };
      const run = async (o, click) => { sent = []; notes = []; press = !!click; pp.ensureClaude(Object.assign({ root, claude: 'claude', claudeModelSet: '', planModel: '', claudeModel: 'claude-opus-5-5', modelList: [{ id: 'claude-opus-5-5' }, { id: 'claude-fable-5-2' }, { id: 'claude-opus-4-8' }] }, o), { fresh: true }); await new Promise(r => setImmediate(r)); return JSON.stringify([sent, notes.length]); };
      const a = await run({ permissionMode: 'plan' }); chk('④-4 Plan = 최상위 Fable, 안내 1건, 단추를 안 누르면 /model 안 보냄', a === '[["claude --model claude-fable-5-2 --permission-mode plan"],1]' && notes[0].includes('/model claude-opus-5-5'), a);
      const b = await run({ permissionMode: 'plan' }, true); chk('④-4 단추 누름 = /model 최상위 Opus', b === '[["claude --model claude-fable-5-2 --permission-mode plan","/model claude-opus-5-5"],1]', b);
      const c = await run({ permissionMode: 'bypassPermissions' }); chk('④-4 Plan 아님 = 최상위 Opus, 안내 없음', c === '[["claude --model claude-opus-5-5 --permission-mode bypassPermissions"],0]', c);
      const d = await run({ permissionMode: 'plan', planModel: 'off' }); chk('④-4 planModel off = 기본 모델 그대로, 안내 없음', d === '[["claude --model claude-opus-5-5 --permission-mode plan"],0]', d); }
    try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 */ }
  } catch (e) { chk('④-2 prompt-panel 창 고르기', false, e.message); } finally { Module._load = prev; delete require.cache[require.resolve(ppf)]; }
})();
// ⑤ 없는 틀
{ const t = { stepTemplates: { a: { steps: [{ task: 'X' }, { task: 'Y' }] } }, groups: [{ items: [{ label: 'c', steps: [{ task: 'P' }, { use: 'a' }, { use: 'zz' }] }] }] };
  const e = tpl.expand(t); chk('⑤ 틀 펼침 순서 유지, 없는 틀은 그대로 + 오류 1건, 원본 안 바뀜', e.groups[0].items[0].steps.map(s => s.task || s.use).join() === 'P,X,Y,zz' && e._tplErrors.length === 1 && t.groups[0].items[0].steps.length === 3);
  const e2 = tpl.expand(t); e2.groups[0].items[0].steps[1].task = 'CHANGED'; chk('⑤ 펼친 단계는 사본(틀 원문 안 바뀜)', t.stepTemplates.a.steps[0].task === 'X'); }
// 체인 단계 task 참조(S4 와 같은 기준): 펼친 뒤 모든 task 가 steps.json 에 있음
{ const steps = rd(path.join(dir, 'steps.json')); const ids = new Set(); (function walk(o) { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== 'object') return; if (typeof o.id === 'string' && (o.script || o.kind)) ids.add(o.id); Object.values(o).forEach(walk); })(steps);
  const miss = chains(q).flatMap(c => c.steps.filter(s => s.task && !ids.has(s.task)).map(s => `${c.label}:${s.task}`)); const rmiss = chains(q).flatMap(c => c.steps.filter(s => s.repair && s.repair.rerunTask && !ids.has(s.repair.rerunTask)).map(s => s.repair.rerunTask));
  chk('펼친 체인의 task, repair.rerunTask 가 steps.json 에 있음', !miss.length && !rmiss.length, miss.concat(rmiss).slice(0, 5).join(', ')); }
// ⑥ 틀 풀이 전 사본(test/fixtures/quick_chains_before_tpl_20261126.json = 17:47:12 변환 직전 quick.json 체인)과 대조
//   틀로 부르는 자리마다 펼친 단계가 변환 전 같은 자리 단계와 같음(task, args, title, optional, 조건 필드 ifJsonGt, ifMissing, okCodes, verify, repair, 단계 전체)
//   🚒 자동보완(chainId autofix-full) = 단계 수 15, 단계별 task 순서, 3~5단계와 10~12단계가 변환 전과 같음
{ const fx = path.join(__dirname, 'fixtures', 'quick_chains_before_tpl_20261126.json');
  if (!fs.existsSync(fx)) console.log('PASS ⑥ 변환 전 사본 없음(설치 폴더) · 건너뜀');
  else {
    const before = rd(fx).chains; const cur = tpl.expand(rd(path.join(dir, 'quick.json'))); const rawc = chains(rd(path.join(dir, 'quick.json')));
    const F = ['task', 'args', 'title', 'optional', 'ifJsonGt', 'ifMissing', 'okCodes', 'verify', 'repair'];
    const diff = [];
    for (const rc of rawc) { const b = before.find(x => x.label === rc.label); if (!b) continue;
      let ai = 0, bi = 0; // 원문 단계를 따라가며 틀 자리만 대조(틀 밖 단계는 두 쪽 모두 1칸)
      const ec = chains(cur).find(x => x.label === rc.label);
      for (const s of rc.steps) {
        const n = s && s.use ? ((cur.stepTemplates || {})[s.use] || rd(path.join(dir, 'quick.json')).stepTemplates[s.use]).steps.length : 1;
        if (s && s.use) for (let k = 0; k < n; k++) { const e = ec.steps[ai + k], o = b.steps[bi + k]; if (!o) { diff.push(`${rc.label} ${ai + k + 1}단계 변환 전에 없음`); continue; }
          for (const f of F) if (JSON.stringify(e[f]) !== JSON.stringify(o[f])) diff.push(`${rc.label} ${ai + k + 1}단계 ${f}`);
          if (JSON.stringify(e) !== JSON.stringify(o)) diff.push(`${rc.label} ${ai + k + 1}단계 전체`); }
        // 2026-12-09: 틀 밖 단계는 사본 bi 단계와 task(또는 claudeOf)가 같을 때만 bi 를 올림. 다르면 변환 뒤 끼운 단계(예 S8.uiGate)로 보고 bi 를 그대로 둠
        const kOf = x => x && (x.task || x.claudeOf);
        if (s && s.use) bi += n; else if (b.steps[bi] && kOf(b.steps[bi]) === kOf(s)) bi += 1;
        ai += n;
      } }
    const useN = rawc.reduce((n, c) => n + c.steps.filter(s => s && s.use).length, 0);
    chk(`⑥ 틀 자리 펼친 단계 = 변환 전 같은 자리(${useN}곳, 필드 ${F.join(', ')})`, !diff.length, diff.slice(0, 5).join(' / '));
    const af = chains(cur).find(c => c.chainId === 'autofix-full'); const ab = before.find(c => c.chainId === 'autofix-full');
    const pick = (c, i) => JSON.stringify(F.map(f => c.steps[i][f]));
    chk('⑥ 🚒 자동보완: 단계 수 15, task 순서 같음', !!af && !!ab && af.steps.length === 15 && ab.steps.length === 15 && af.steps.map(s => s.task || s.claudeOf).join() === ab.steps.map(s => s.task || s.claudeOf).join(), af && af.steps.map(s => s.task || s.claudeOf).join());
    chk('⑥ 🚒 자동보완: 3~5단계, 10~12단계 = 변환 전과 같음(S8.unverified, S8.unverifiedGate --gate, S8.verify 재검증 1회)', !!af && [2, 3, 4, 9, 10, 11].every(i => pick(af, i) === pick(ab, i) && JSON.stringify(af.steps[i]) === JSON.stringify(ab.steps[i])) && af.steps[3].args.join(' ') === '${input:ids} --gate' && af.steps[10].args.join(' ') === '${input:ids} --gate');
  } }
wbP.then(() => { console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); });
