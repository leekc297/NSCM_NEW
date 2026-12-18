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
  // orch-improve 연결
  const src = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8');
  chk('orch-improve: 되돌림 3곳(묶음 끝, 묶음 게이트, 다른 작업 겹침)에서 restoreTargets 앞 보관', /keepReplay\(c, c\.result[^\n]*\n\s*const rs = restoreTargets\(c, e\.rsOpt\)/.test(src) && /keepReplay\(cur, out, r && r\.log, set\.aiNew, snap\.skipped\); const rsW = restoreTargets/.test(src) && /keepReplay\(cur, out, r && r\.log, set\.aiNew, snap\.skipped\); const rs0 = restoreTargets/.test(src));
  chk('orch-improve: 반영 시작 뒤 runClaude 앞에서 take', /orch-replay'\)\.take\([\s\S]{0,700}return agent\.runClaude\(/.test(src));
  chk('orch-improve: 안 자체 실패(waveBack 검증 실패) 경로는 보관 안 함', !/keepReplay\([^)]*\);\s*return waveBack/.test(src));
} catch (err) { chk('예외 없음', false, err && err.stack); }
process.exit(ok ? 0 : 1);
