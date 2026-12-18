// 2026-12-08 되돌린 반영의 AI 편집 결과 다시 쓰기(orch-replay.js) 시험. 임시 폴더만 씀
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const R = require(path.join(dir, 'orch-replay'));
const W = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v); };
const rd = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
function setup() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rpr-')); const snapDir = path.join(root, '.vibe', 'orch', 'snap', 'prop_P1');
  W(path.join(root, 'a.js'), 'old'); W(path.join(snapDir, 'files', 'a.js'), 'old');
  W(path.join(snapDir, 'before.json'), JSON.stringify({ kept: ['a.js'], absent: ['b.js'], skipped: [] }));
  const pr = { id: 'P1', targets: ['a.js', 'b.js'], before_after: 'x → y', verify: 'node a.js' };
  return { root, snapDir, pr };
}
const OUT = { applied: true, verified: true, changed_files: ['a.js', 'b.js'], verify_result: 'ok' };
const revert = s => { W(path.join(s.root, 'a.js'), 'old'); fs.rmSync(path.join(s.root, 'b.js'), { force: true }); };
try {
  let s = setup();
  chk('keep: 반영 결과 없음 = 보관 안 함', !R.keep(Object.assign({}, s, { out: { applied: false } })).kept);
  chk('keep: AI 가 대상 밖 파일 고침 = 보관 안 함', !R.keep(Object.assign({}, s, { out: OUT, aiNew: ['c.js'] })).kept);
  chk('keep: 사본 없는 대상 = 보관 안 함', !R.keep(Object.assign({}, s, { out: OUT, skipped: ['big.log'] })).kept);
  chk('keep: 대상 변경 없음 = 보관 안 함', !R.keep(Object.assign({}, s, { out: OUT })).kept);
  W(path.join(s.root, 'a.js'), 'new'); W(path.join(s.root, 'b.js'), 'created');
  const k = R.keep(Object.assign({}, s, { out: OUT, log: '.vibe/logs/x_claude_orch.log' }));
  chk('keep: 합격한 반영 보관(고친 파일, 새로 만든 파일)', k.kept && k.n === 2, JSON.stringify(k));
  revert(s);
  const t = R.take(Object.assign({}, s, { enabled: true }));
  chk('take: 대상 파일이 반영 전과 같으면 다시 씀', t.ok && t.replay && rd(path.join(s.root, 'a.js')) === 'new' && rd(path.join(s.root, 'b.js')) === 'created', JSON.stringify(t).slice(0, 200));
  chk('take: runClaude 모양(text 안 json, log)', /```json/.test(t.text) && JSON.parse(t.text.replace(/```json\n|\n```/g, '')).applied === true && t.log === '.vibe/logs/x_claude_orch.log' && t.ms === 0);
  chk('take: 쓴 뒤 보관본 지움(한 번만)', R.take(Object.assign({}, s, { enabled: true })).skip === '보관본 없음');
  chk('횟수 기록 replay_n.json', JSON.parse(rd(path.join(s.snapDir, 'replay_n.json'))).used === 1);
  // 대상 파일이 보관 뒤 바뀜
  s = setup(); W(path.join(s.root, 'a.js'), 'new'); R.keep(Object.assign({}, s, { out: OUT })); W(path.join(s.root, 'a.js'), 'other');
  let t2 = R.take(Object.assign({}, s, { enabled: true }));
  chk('take: 대상 파일이 바뀌면 쓰지 않고 보관본 지움', !t2.ok && /바뀜/.test(t2.skip) && rd(path.join(s.root, 'a.js')) === 'other' && !fs.existsSync(path.join(s.snapDir, 'replay')), t2.skip);
  // 개선안 변경 내용이 바뀜
  s = setup(); W(path.join(s.root, 'a.js'), 'new'); R.keep(Object.assign({}, s, { out: OUT })); W(path.join(s.root, 'a.js'), 'old');
  t2 = R.take(Object.assign({}, s, { pr: Object.assign({}, s.pr, { before_after: 'x → z' }), enabled: true }));
  chk('take: 개선안 before_after 가 바뀌면 쓰지 않음', !t2.ok && /개선안/.test(t2.skip) && rd(path.join(s.root, 'a.js')) === 'old');
  // 근거(evidence)만 더해진 것은 다시 씀
  s = setup(); W(path.join(s.root, 'a.js'), 'new'); R.keep(Object.assign({}, s, { out: OUT })); W(path.join(s.root, 'a.js'), 'old');
  t2 = R.take(Object.assign({}, s, { pr: Object.assign({}, s.pr, { evidence: '근거 더함' }), enabled: true }));
  chk('take: 근거만 바뀐 안은 다시 씀', t2.ok && rd(path.join(s.root, 'a.js')) === 'new');
  // 끔
  s = setup(); W(path.join(s.root, 'a.js'), 'new'); R.keep(Object.assign({}, s, { out: OUT })); W(path.join(s.root, 'a.js'), 'old');
  t2 = R.take(Object.assign({}, s, { enabled: false }));
  chk('take: orch.applyReplay false 면 쓰지 않음', !t2.ok && rd(path.join(s.root, 'a.js')) === 'old');
  // 보관본 손상
  s = setup(); W(path.join(s.root, 'a.js'), 'new'); R.keep(Object.assign({}, s, { out: OUT })); W(path.join(s.root, 'a.js'), 'old'); W(path.join(s.snapDir, 'replay', 'files', 'a.js'), 'broken');
  t2 = R.take(Object.assign({}, s, { enabled: true }));
  chk('take: 보관본 손상이면 아무 파일도 쓰지 않음', !t2.ok && /손상/.test(t2.skip) && rd(path.join(s.root, 'a.js')) === 'old');
  // 2026-12-12 개선안 20261211224115_SELF: 두 번째 파일 복사가 내용을 일부 쓴 채 계속 실패
  s = setup(); W(path.join(s.root, 'a.js'), 'new'); W(path.join(s.root, 'b.js'), 'created'); R.keep(Object.assign({}, s, { out: OUT })); revert(s);
  { const orig = fs.copyFileSync; let n = 0; let aMid = null; let err = null; t2 = {};
    fs.copyFileSync = (from, to, ...x) => { if (path.basename(to) !== 'b.js') return orig(from, to, ...x); n++; aMid = rd(path.join(s.root, 'a.js')); fs.writeFileSync(to, 'cre'); throw Object.assign(new Error('EBUSY: copyfile'), { code: 'EBUSY' }); };
    try { t2 = R.take(Object.assign({}, s, { enabled: true })); } catch (e) { err = e; } finally { fs.copyFileSync = orig; }
    chk('take: 두 번째 파일 복사 실패면 앞 파일을 반영 전 내용으로 되돌리고 skip', !err && !t2.ok && /^다시 쓰기 실패: b\.js/.test(t2.skip) && n === 6 && aMid === 'new' && rd(path.join(s.root, 'a.js')) === 'old' && !fs.existsSync(path.join(s.root, 'b.js')) && !fs.existsSync(path.join(s.snapDir, 'replay')), err ? err.message : `${t2.skip} · 복사 시도 ${n}번`); }
  // 대상 파일을 지운 반영(지금 남은 대상 0개)
  s = setup(); fs.rmSync(path.join(s.root, 'a.js'));
  { let k2 = {}; let err = null; try { k2 = R.keep(Object.assign({}, s, { out: OUT })); } catch (e) { err = e; }
    chk('keep: 지금 남은 대상 파일이 0개여도 예외 없이 보관', !err && k2.kept === true && fs.existsSync(path.join(s.snapDir, 'replay', 'replay.json')), err ? err.message : JSON.stringify(k2)); }
  // 개선안 20261210120347_INC: AI 가 끝난 직후 지문(after.json sig)과 지금 대상 파일이 다르면 보관 안 함
  { const sigOf = f => { try { const st = fs.statSync(f); return `${st.size}|${Math.round(st.mtimeMs)}`; } catch { return ''; } };
    const mark = x => W(path.join(x.snapDir, 'after.json'), JSON.stringify({ sig: { 'a.js': sigOf(path.join(x.root, 'a.js')), 'b.js': sigOf(path.join(x.root, 'b.js')) } }));
    const rp = x => fs.existsSync(path.join(x.snapDir, 'replay'));
    s = setup(); W(path.join(s.root, 'a.js'), 'new'); mark(s); let k3 = R.keep(Object.assign({}, s, { out: OUT }));
    chk('keep: after.json 지문과 같으면 보관(없는 파일 포함)', k3.kept === true && rp(s), JSON.stringify(k3));
    W(path.join(s.root, 'a.js'), 'new + 다른 안'); k3 = R.keep(Object.assign({}, s, { out: OUT }));
    chk('keep: 다른 쪽이 대상 파일을 고쳤으면 보관 안 함, 앞 보관본도 지움', k3.kept === false && k3.why === '보관 전 다른 쪽이 대상 파일을 고침(a.js)' && !rp(s), JSON.stringify(k3));
    s = setup(); W(path.join(s.root, 'a.js'), 'new'); mark(s); W(path.join(s.root, 'b.js'), '다른 안이 만듦'); k3 = R.keep(Object.assign({}, s, { out: OUT }));
    chk('keep: 없던 대상 파일을 다른 쪽이 만들었으면 보관 안 함', k3.kept === false && /고침\(b\.js\)/.test(k3.why), JSON.stringify(k3));
    W(path.join(s.snapDir, 'after.json'), JSON.stringify({ sig: {}, log: 'x' })); k3 = R.keep(Object.assign({}, s, { out: OUT }));
    chk('keep: 지문 기록이 없으면 종전대로 보관', k3.kept === true, JSON.stringify(k3));
    const im = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); chk('지문 모양이 orch-improve fileSig 와 같음', im.includes('return `${st.size}|${Math.round(st.mtimeMs)}`; } catch { return \'\'; }')); }
  // orch-improve 연결
  const src = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8');
  // 개선안 20261217111245_SELF: 되돌림 = undoApply(restoreTargets + revertOutside)
  chk('orch-improve: 되돌림 3곳(묶음 끝, 묶음 게이트, 다른 작업 겹침)에서 undoApply 앞 보관', /keepReplay\(c, c\.result[^\n]*\n(?:\s*\/\/[^\n]*\n)?\s*const rs = undoApply\(c, e\.files, \{ rsOpt: e\.rsOpt/.test(src) && /keepReplay\(cur, out, r && r\.log, set\.aiNew, snap\.skipped\); const rsW = undoApply/.test(src) && /keepReplay\(cur, out, r && r\.log, set\.aiNew, snap\.skipped\); const rs0 = undoApply/.test(src));
  chk('orch-improve: 반영 시작 뒤 runClaude 앞에서 take', /orch-replay'\)\.take\([\s\S]{0,700}return agent\.runClaude\(/.test(src));
  chk('orch-improve: 안 자체 실패(waveBack 검증 실패) 경로는 보관 안 함', !/keepReplay\([^)]*\);\s*return waveBack/.test(src));
} catch (err) { chk('예외 없음', false, err && err.stack); }
process.exit(ok ? 0 : 1);
