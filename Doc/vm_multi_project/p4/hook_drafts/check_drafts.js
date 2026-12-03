// 초안 3개가 NSCM 에서 종전 경로와 같은 값을 내는지 확인. 원본 hook 은 읽기만 함(sha256 기록)
// 실행: node Doc/vm_multi_project/p4/hook_drafts/check_drafts.js
'use strict';
const fs = require('fs'); const path = require('path'); const crypto = require('crypto'); const { execFileSync } = require('child_process');
const repo = path.resolve(__dirname, '..', '..', '..', '..');
const ctxJs = path.join(repo, 'tools', 'VibeManager', 'vibe-ctx.js');
const ctx = require(ctxJs);
let fail = 0; const ck = (name, ok, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' | ' + detail : '')); if (!ok) fail++; };
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
// 1) 원본 sha256 (README 기록값과 비교)
const orig = {
  '.claude/hooks/auto-improve-on-stop.js': 'ed29619b726c57ef7da21dd741029931291d91f8f0794edc293d4cea196382fa',
  '.claude/hooks/check-work-mode.ps1': '16420c40fef9a9110587a2a1d72f87b8413c1415e25b549564cff6a13163a117',
  'tools/Harness/hooks/harness-stop-gate.ps1': '27923cdfae050c18e5bb76e4a0a83ef130f2ebd98fc47956953cce4d0258a503',
};
for (const [f, h] of Object.entries(orig)) { const now = sha(path.join(repo, f)); ck('원본 변경 없음 ' + f, now === h, now.slice(0, 12)); }
// 2) 초안 3개 있음
for (const f of ['auto-improve-on-stop.draft.md', 'check-work-mode.draft.md', 'harness-stop-gate.draft.md']) ck('초안 있음 ' + f, fs.existsSync(path.join(__dirname, f)));
// 3) auto-improve-on-stop: 해석기 경유 값 = 종전 값
const hookDir = path.join(repo, '.claude', 'hooks');
const oldRoot = path.resolve(hookDir, '..', '..');
const newRoot = ctx.projectRoot(undefined, oldRoot);
ck('auto-improve root 같음', path.resolve(newRoot).toLowerCase() === oldRoot.toLowerCase(), newRoot);
const oldHf = path.join(oldRoot, 'tools', 'Harness', 'harness.json');
ck('auto-improve harness.json 같음', path.resolve(ctx.harnessFileOf(newRoot)).toLowerCase() === oldHf.toLowerCase(), ctx.harnessFileOf(newRoot));
// 4) check-work-mode: node -e 한 줄이 돌려주는 값 = 종전 Join-Path 값
const oneLiner = 'process.stdout.write(require(process.argv[1]).harnessFileOf(process.argv[2]))';
const t0 = Date.now();
const cw = execFileSync(process.execPath, ['-e', oneLiner, ctxJs, repo], { encoding: 'utf8' });
const ms1 = Date.now() - t0;
ck('check-work-mode harness.json 같음', path.resolve(cw).toLowerCase() === oldHf.toLowerCase(), cw + ' (' + ms1 + 'ms)');
// 5) harness-stop-gate: resolve 값 = 종전 고정 경로
const gateLiner = 'const c=require(process.argv[1]).resolve({cwd:process.argv[2]});process.stdout.write(JSON.stringify({root:c.root,harnessDir:c.harnessDir,tobeDir:c.tobeDir,genDir:c.genDir,vibeDir:c.vibeDir}))';
const t1 = Date.now();
const g = JSON.parse(execFileSync(process.execPath, ['-e', gateLiner, ctxJs, repo], { encoding: 'utf8' }));
const ms2 = Date.now() - t1;
const exp = { root: 'C:\\Projects\\NSCM', harnessDir: 'C:\\Projects\\NSCM\\tools\\Harness', tobeDir: 'C:\\Projects\\NSCM\\nscm-fe', genDir: 'C:\\Projects\\NSCM\\Doc\\gen', vibeDir: 'C:\\Projects\\NSCM\\.vibe' };
for (const k of Object.keys(exp)) ck('harness-stop-gate ' + k + ' 같음', path.resolve(g[k]).toLowerCase() === exp[k].toLowerCase(), g[k] + ' (' + ms2 + 'ms)');
console.log(fail ? 'RESULT FAIL ' + fail : 'RESULT PASS');
process.exit(fail ? 1 : 0);
