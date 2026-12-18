// AI 가 손대지 않은 대상 파일 되돌리기(개선안 20261213022554_INC)
//   종전: AI 가 끝난 뒤 다른 쪽이 고친 파일을 restoreSkipped 오류로 적고 pr.wrote 에 넣음(실례 20261205141942_INC, 대상 95개)
//   지금: AI 종료 때 지문(after.json sig)이 반영 전 사본과 같으면 그대로 두고 오류로 적지 않음
//   사용: node test/t_restore_untouched.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'untouched-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const sigOf = rel => { const st = fs.statSync(path.join(root, rel)); return `${st.size}|${Math.round(st.mtimeMs)}`; };
W('tools/Harness/harness.json', JSON.stringify({ orch: { agentEnabled: false } }));
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000 });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const snapDir = id => path.join(vibeDir, 'orch', 'snap', `prop_${id}`);
/** 대상 파일과 반영 전 사본(copyFileSync = 실제 반영과 같은 방법), 반영 중 개선안을 만듦 */
const mkProp = (id, rel, before) => {
  const f = W(rel, before); const t = new Date(Date.now() - 3600000); fs.utimesSync(f, t, t);
  const to = path.join(snapDir(id), 'files', rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(f, to);
  W(`.vibe/orch/snap/prop_${id}/before.json`, JSON.stringify({ at: '', kept: [rel], absent: [] }));
  W(`.vibe/orch/proposals/${id}.json`, JSON.stringify({ id, at: '', ms: Date.now(), source: 'self', self: true, gated: true, status: 'applying', title: '시험 개선안', targets: [rel], history: [{ at: '', by: 'VMO', what: '반영 시작' }], autoTries: 1, applyStartMs: Date.now() - 1000 }));
};
/** AI 실행 기록. edits = [[파일, 옛 글, 새 글]] */
const mkLog = (id, edits) => W(`.vibe/logs/${id}_claude_orch.log`, ['$ claude -p', '--- prompt ---', '{', `  "id": "${id}",`, '}', '--- output ---',
  ...edits.flatMap(([rel, o, n], i) => [
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: `t${i}`, name: 'Edit', input: { file_path: path.join(root, rel), old_string: o, new_string: n } }] } }),
    JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: `t${i}`, content: 'ok' }] } })])].join('\n') + '\n');
const mkAfter = (id, rel) => W(`.vibe/orch/snap/prop_${id}/after.json`, JSON.stringify({ at: '', sig: { [rel]: sigOf(rel) }, dirNew: [] }));
const errs = (id, fn) => { let t = ''; try { t = fs.readFileSync(path.join(vibeDir, 'orch', 'vm_errors.jsonl'), 'utf8'); } catch { } return t.split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(e => e.fn === fn && e.msg.startsWith(`${id} `)); };
const keeps = rel => { const f = path.join(root, rel); return fs.readdirSync(path.dirname(f)).filter(n => n.startsWith(`${path.basename(f)}.bak_prerestore_`)); };
try {
  // 1) AI 종료 때 지문 = 사본, 그 뒤 다른 쪽이 고침
  const a = 'tools/VibeManager/a.js'; mkProp('PA', a, 'const a = 1;\n'); mkLog('PA', []); mkAfter('PA', a);
  chk('1 준비: AI 종료 때 지문 = 사본 지문', sigOf(a) === sigOf(`.vibe/orch/snap/prop_PA/files/${a}`), sigOf(a));
  fs.writeFileSync(path.join(root, a), 'const a = 1;\nconst other = 2;\n');
  const ra = im.recoverInterrupted('PA'); const pa = im.get('PA'); const ea = errs('PA', 'restore');
  chk('1 restoreSkipped 0줄', errs('PA', 'restoreSkipped').length === 0, `${errs('PA', 'restoreSkipped').length}줄`);
  chk('1 info 아닌 restore 0줄', ea.filter(e => !e.info).length === 0, `${ea.filter(e => !e.info).length}줄`);
  chk('1 pr.wrote 없음', !(pa.wrote && pa.wrote.length), JSON.stringify(pa.wrote));
  chk('1 다른 쪽 편집 유지, 보관 파일 없음', R(a) === 'const a = 1;\nconst other = 2;\n' && keeps(a).length === 0);
  chk('1 안내 글 = AI 가 고치지 않은 대상 파일 1개', /AI 가 고치지 않은 대상 파일 1개는 다른 작업의 편집이라 그대로 둠/.test(ra.note) && !/폴더 대상 안에서/.test(ra.note), ra.note);

  // 2) AI 가 Edit 로 고치고 그 자리를 다른 쪽이 다시 고침 = 종전처럼 되돌리지 못함
  const b = 'tools/VibeManager/b.js'; mkProp('PB', b, 'let b = 1;\n'); fs.writeFileSync(path.join(root, b), 'let b = 22;\n'); mkLog('PB', [[b, 'let b = 1;', 'let b = 22;']]); mkAfter('PB', b);
  fs.writeFileSync(path.join(root, b), 'let b = 333;\n');
  im.recoverInterrupted('PB'); const pb = im.get('PB');
  chk('2 restoreSkipped 1줄 유지', errs('PB', 'restoreSkipped').length === 1, `${errs('PB', 'restoreSkipped').length}줄`);
  chk('2 pr.wrote 1개, 파일 그대로', (pb.wrote || []).join() === b && R(b) === 'let b = 333;\n', JSON.stringify(pb.wrote));

  // 3) after.json 없음 = 종전처럼 사본 복원, 덮기 전 파일 보관
  const c = 'tools/VibeManager/c.js'; mkProp('PC', c, 'let c = 1;\n'); mkLog('PC', []); fs.writeFileSync(path.join(root, c), 'let c = 9;\n');
  im.recoverInterrupted('PC'); const kc = keeps(c);
  chk('3 after.json 없음 = 사본 복원', R(c) === 'let c = 1;\n', JSON.stringify(R(c)));
  chk('3 덮기 전 파일 .bak_prerestore_ 보관', kc.length === 1 && R(`tools/VibeManager/${kc[0]}`) === 'let c = 9;\n', kc.join());
} catch (e) { chk('예외 없음', false, e.stack); }
try { agent.dispose(); } catch { } try { watch.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
