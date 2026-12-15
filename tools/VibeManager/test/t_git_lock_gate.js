// git 쓰기 작업 조회 실패 때 index.lock 을 치우지 않는지 시험(개선안 20261212110406_SELF)
//   사용: node test/t_git_lock_gate.js <VibeManager 폴더> · 임시 git 저장소에서만 돈다
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const { _gitLockGate: gate } = require(path.join(dir, 'workbench'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gitlock-')); const git = path.join(root, '.git'); const lock = path.join(git, 'index.lock');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const stales = () => fs.readdirSync(git).filter(n => n.startsWith('index.lock.stale_'));
const reset = withLock => { for (const n of stales()) fs.unlinkSync(path.join(git, n)); if (fs.existsSync(lock)) fs.unlinkSync(lock); if (withLock) fs.writeFileSync(lock, 'x'); };
// seq 의 값을 차례로 돌려주고 끝나면 마지막 값을 되풀이. null = 조회 실패. locks = 조회 시점마다 index.lock 이 있었는지
const run = async (seq, opt) => {
  const s = { n: 0, locks: [], out: [] };
  const writers = async onFail => { s.locks.push(fs.existsSync(lock)); const v = seq[Math.min(s.n++, seq.length - 1)]; if (v === null) onFail('시간 초과 90초'); return v; };
  s.ret = await gate({ out: (ch, t) => s.out.push(t) }, root, '시험', Object.assign({ writers, pollMs: 20 }, opt)); s.text = s.out.join(''); return s;
};
(async () => {
  const gi = cp.spawnSync('git', ['init', '-q'], { cwd: root, encoding: 'utf8', windowsHide: true });
  if (gi.status !== 0) throw new Error(`git init 실패 ${gi.stderr || gi.error}`);
  let r;
  reset(true); r = await run([null, []]);
  chk('1 조회 실패 1번 뒤 빈 목록 = 2번째 조회 뒤에만 이름 변경, true', r.ret === true && r.n === 2 && r.locks.every(Boolean) && !fs.existsSync(lock) && stales().length === 1 && /조회 실패\(시간 초과 90초\), 다시 조회/.test(r.text), `조회 ${r.n}번`);
  reset(true); r = await run([null], { maxWaitMs: 300 });
  chk('2 조회 계속 실패 + index.lock 있음 = 상한 뒤 false, index.lock 그대로', r.ret === false && r.n > 1 && fs.existsSync(lock) && !stales().length && /중단.*시간 초과 90초/.test(r.text), `조회 ${r.n}번`);
  reset(false); r = await run([null]);
  chk('3 조회 실패 + index.lock 없음 = true', r.ret === true && r.n === 1, `조회 ${r.n}번`);
  reset(true); r = await run([[]]);
  chk('4 첫 조회가 빈 목록 = 이름 변경, true', r.ret === true && r.n === 1 && !fs.existsSync(lock) && stales().length === 1, `조회 ${r.n}번`);
  reset(false); r = await run([['123\tgit commit -m x'], []]);
  chk('5 쓰기 작업 1건이 사라지면 기다린 뒤 true', r.ret === true && r.n === 2 && /다른 git 작업 1개/.test(r.text), `조회 ${r.n}번`);
})().catch(e => { chk('예외', false, e.stack); }).then(() => {
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
});
