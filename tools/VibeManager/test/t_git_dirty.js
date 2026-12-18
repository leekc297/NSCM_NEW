// 개선안 20261212192216_VISION: gitDirty(동기)와 gitDirtyAsync(비동기, 500개씩 쉼)가 같은 값을 내는지. 임시 git 저장소
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gitdirty-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const git = (...a) => cp.execFileSync('git', a, { cwd: root, windowsHide: true, encoding: 'utf8' });
const put = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
git('init', '-q'); git('config', 'user.email', 't@t'); git('config', 'user.name', 't'); git('config', 'core.quotepath', 'true');
put('a.js', 'a'); put('old.js', 'o'); git('add', '-A'); git('commit', '-qm', 'i');
put('a.js', 'a2'); git('mv', 'old.js', 'new.js'); put('sp ace/b c.txt', 'x'); put('한글.txt', 'k');
const N = 1203; for (let i = 0; i < N; i++) put(`many/f${i}.txt`, String(i)); // 500개씩 나눔이 3번 쉼
let calls = 0; const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const agent = require(path.join(dir, 'orch-agent'));
ev.init(vibeDir); agent.init({ paths: () => { calls++; return p; }, serverSvc: null, loadQuick: () => [], needAutoMs: 0, restoreDelayMs: 600000 });
(async () => {
  calls = 0; const s = agent.gitDirty(); const cS = calls;
  calls = 0; const a = await agent.gitDirtyAsync(); const cA = calls;
  chk('동기 결과 있음, 파일 수 = 변경 4 + 새 파일 N', s && Object.keys(s).length === N + 4, s && Object.keys(s).length);
  chk('gitDirty 와 gitDirtyAsync 의 키와 값이 같음', s && a && JSON.stringify(Object.entries(s).sort()) === JSON.stringify(Object.entries(a).sort()));
  chk('경로 계산 1번(동기, 비동기 각각)', cS === 1 && cA === 1, { cS, cA });
  chk('이름 바꿈 = 새 이름만', s && ('new.js' in s) && !Object.keys(s).some(k => k.includes('->') || k === 'old.js'), Object.keys(s || {}).filter(k => !k.startsWith('many/')));
  chk('공백 경로 = 따옴표 벗김, 수정 시각 있음', s && s['sp ace/b c.txt'] > 0, s && s['sp ace/b c.txt']);
  chk('수정 시각 = 파일 mtime', s && s['a.js'] === fs.statSync(path.join(root, 'a.js')).mtimeMs);
  chk('따옴표 경로 이름 처리(_gitDirtyNames)', JSON.stringify(agent._gitDirtyNames('R  old.js -> new.js\n?? "sp ace/x.txt"\r\n M a.js\n')) === JSON.stringify(['new.js', 'sp ace/x.txt', 'a.js']));
  chk('나눔 단위 500', agent.GIT_STAT_CHUNK === 500);
  fs.rmSync(path.join(root, '.git'), { recursive: true, force: true }); p.root = path.join(root, 'none-dir');
  chk('git 실패 때 null(동기)', agent.gitDirty() === null); chk('git 실패 때 null(비동기)', (await agent.gitDirtyAsync()) === null);
  try { agent.dispose && agent.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
