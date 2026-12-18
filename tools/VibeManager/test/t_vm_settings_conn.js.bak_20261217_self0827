'use strict';
// 2026-12-07 사용자 지시 '설정에 DB 연결 주소 및 계정정보(AS-IS, TO-BE), GIT DOWNLOAD, UPLOAD 주소, 계정, SOURCE BACKUP 주소 및 계정'
//   vm-settings-conn.js(읽기, 쓰기, 연결 확인) + 설정 화면 연결, 계정 묶음 + workbench 가 project.json 값을 쓰는지. 임시 폴더만 씀(실제 .env.asis, project.json 안 건드림)
const path = require('path'); const fs = require('fs'); const os = require('os');
process.env.VM_USER_SETTINGS = path.join(os.tmpdir(), `vmconn-us-${process.pid}.json`); // 실제 ~/.vibe-manager/user-settings.json 을 읽지도 쓰지도 않음
const dir = path.join(__dirname, '..');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const C = require(path.join(dir, 'vm-settings-conn'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmconn-'));
fs.mkdirSync(path.join(tmp, 'tools', 'DbConn'), { recursive: true }); fs.mkdirSync(path.join(tmp, 'vibe'));
const envF = path.join(tmp, '.env.asis');
fs.writeFileSync(path.join(tmp, 'tools', 'DbConn', 'dbconn.json'), JSON.stringify({ envFile: envF, connections: {
  asis: { title: 'As-is MSSQL', type: 'mssql', envPrefix: 'ASIS_DB', keys: { host: 'HOST', port: 'PORT', database: 'NAME', user: 'USER', password: 'PASS', driver: 'DRIVER' } },
  tobe: { title: 'To-Be Oracle', type: 'oracle', envPrefix: 'TOBE_DB', keys: { host: 'HOST', port: 'PORT', service: 'PDB', user: 'USER', password: 'PASS' }, schema: 'SCM_MGR' } } }), 'utf8');
const ENV0 = '# AS-IS\nASIS_DB_HOST=10.0.0.1\nASIS_DB_PORT=1433\nASIS_DB_NAME=DEVDB\nASIS_DB_USER=u1\nASIS_DB_PASS=secretA\nASIS_DB_DRIVER=ODBC Driver 17 for SQL Server\n\n# TO-BE\nTOBE_DB_HOST=10.0.0.2\nTOBE_DB_PORT=1521\nTOBE_DB_PDB=PDB1\nTOBE_DB_USER=sys1\n';
fs.writeFileSync(envF, ENV0, 'utf8');
const PJ0 = '{\n  "id": "T",\n  "git": {\n    "backup":   { "repo": ".", "remote": "origin", "url": "https://github.com/leekc297/NSCM_NEW.git", "branch": "main", "credUser": "leekc297" },\n    "download": {\n      "repo": "nscm-fe", "remote": "common",\n      "url": "https://github.com/a/fe.git",\n      "branch": "main",   "credUser": "gu1", "readOnly": true\n    },\n    "uploadUi": { "url": "https://github.com/a/fe.git", "baseBranch": "main", "credUser": "gu1" }\n  },\n  "paths": { "fe": "nscm-fe", "branch": "main" }\n}\n';
const pjF = path.join(tmp, 'vibe', 'project.json'); fs.writeFileSync(pjF, PJ0, 'utf8');
const p = { root: tmp, python: 'python' };

// 1. 읽기
const r = C.read(p);
chk('① 읽기 오류 없음, DB 2, Git 3', !r.err && r.db.length === 2 && r.git.length === 3, r.err);
const asis = r.db.find(d => d.id === 'asis'); const pw = asis.fields.find(f => f.name === 'password'); const tobePw = r.db.find(d => d.id === 'tobe').fields.find(f => f.name === 'password');
chk('① 비밀번호 값은 넣지 않음, 있음/없음만', pw.secret && pw.value === '' && pw.has === true && tobePw.has === false && !JSON.stringify(r).includes('secretA'));
chk('① DB 값 = .env.asis(<접두>_<키>)', asis.fields.find(f => f.name === 'host').value === '10.0.0.1' && asis.fields.find(f => f.name === 'driver').value === 'ODBC Driver 17 for SQL Server' && r.db[1].fields.find(f => f.name === 'service').envKey === 'TOBE_DB_PDB');
const bk = r.git.find(g => g.sec === 'backup');
chk('① Git 값 = project.json, Backup 계정 고정(ro)', r.git.find(g => g.sec === 'download').fields.find(f => f.key === 'credUser').value === 'gu1' && bk.fields.find(f => f.key === 'credUser').ro && bk.fields.find(f => f.key === 'credUser').value === 'leekc297');

// 2. DB 쓰기
let w = C.writeDb(p, 'asis', { host: '10.0.0.9', port: '1433', database: 'DEVDB', user: 'u1', password: '', driver: 'ODBC Driver 17 for SQL Server' });
let e1 = fs.readFileSync(envF, 'utf8');
chk('② 주소만 바뀜, 빈 비밀번호 = 그대로, 주석, 빈 줄 유지', !w.err && w.changed.join() === 'ASIS_DB_HOST' && e1 === ENV0.replace('10.0.0.1', '10.0.0.9'), JSON.stringify(w));
chk('② 그날 첫 저장 = 사본(원래 내용)', !!w.backup && fs.readFileSync(w.backup, 'utf8') === ENV0);
w = C.writeDb(p, 'tobe', { password: 'newPw!1' });
chk('② 없던 키(TOBE_DB_PASS) = 끝에 추가', !w.err && /\nTOBE_DB_PASS=newPw!1\n$/.test(fs.readFileSync(envF, 'utf8')) && !/\r/.test(fs.readFileSync(envF, 'utf8')), JSON.stringify(w));
chk('② 반환값에 비밀번호 값 없음', !JSON.stringify(w).includes('newPw!1'));
chk('② 포트 형식 오류 = 저장 안 함', !!C.writeDb(p, 'asis', { port: '14a' }).err && fs.readFileSync(envF, 'utf8').includes('ASIS_DB_PORT=1433'));
chk('② 줄바꿈 값 = 저장 안 함', !!C.writeDb(p, 'asis', { user: 'a\nX=1' }).err);
chk('② 주소 빈 값 = 저장 안 함', !!C.writeDb(p, 'asis', { host: '' }).err);
chk('② 모르는 항목 = 저장 안 함', !!C.writeDb(p, 'asis', { schema: 'x' }).err && !!C.writeDb(p, 'nope', {}).err);

// 3. Git 쓰기
w = C.writeGit(p, 'download', { url: 'https://github.com/a/fe.git', branch: 'dev2', credUser: 'gu1' });
const pj1 = fs.readFileSync(pjF, 'utf8');
chk('③ 바뀐 값 글자만 바꿈(줄 모양, 다른 블록 branch 그대로)', !w.err && w.changed.join() === 'branch' && pj1 === PJ0.replace('"branch": "main",   "credUser": "gu1"', '"branch": "dev2",   "credUser": "gu1"'), JSON.stringify(w));
chk('③ 다른 블록의 같은 키(paths.branch, backup.branch) 안 바뀜', JSON.parse(pj1).paths.branch === 'main' && JSON.parse(pj1).git.backup.branch === 'main');
chk('③ project.json 사본', !!w.backup && fs.readFileSync(w.backup, 'utf8') === PJ0);
chk('③ Backup 계정 바꾸기 = 거부', /바꿀 수 없음/.test(C.writeGit(p, 'backup', { credUser: 'other' }).err || ''));
chk('③ 주소 형식 오류 = 거부', !!C.writeGit(p, 'uploadUi', { url: 'http://x/y' }).err && !!C.writeGit(p, 'uploadUi', { url: 'https://github.com/a/b' }).err);
chk('③ 계정 형식 오류 = 거부', !!C.writeGit(p, 'uploadUi', { credUser: 'a b' }).err);
w = C.writeGit(p, 'uploadUi', { baseBranch: 'release/1' });
chk('③ uploadUi 기준 브랜치 저장', !w.err && JSON.parse(fs.readFileSync(pjF, 'utf8')).git.uploadUi.baseBranch === 'release/1');
chk('③ gitConf = 저장한 값', C.gitConf(p, 'download').branch === 'dev2' && C.gitConf(p, 'nope') && Object.keys(C.gitConf(p, 'nope')).length === 0);

(async () => {
  // 4. 연결 확인 = probe.py <id>
  fs.writeFileSync(path.join(tmp, 'tools', 'DbConn', 'probe.py'), '# fake\n', 'utf8');
  const calls = []; const api = { paths: () => p, _execFile: (f, a, o, cb) => { calls.push([f, a]); cb(null, '[성공] tobe: DB1 (0.2s)\n리포트: x.md\n', ''); } };
  const pr = await C.probe(api, 'tobe');
  chk('④ 연결 확인 = probe.py tobe, [ ] 줄 결과', pr.ok && path.basename(calls[0][1][0]) === 'probe.py' && calls[0][1][1] === 'tobe' && /^\[성공\]/.test(pr.line), JSON.stringify(pr));
  chk('④ 이름 형식 오류 = 실행 안 함', !(await C.probe(api, 'a;b')).ok && calls.length === 1);

  // 5. 설정 화면
  const pn = fs.readFileSync(path.join(dir, 'vm-settings-panel.js'), 'utf8');
  chk('⑤ 환경설정 탭에 연결, 계정 묶음', /h\+=renderConn\(E\.conn\);/.test(pn) && /<h2>연결, 계정<\/h2>/.test(pn) && /conn = require\('\.\/vm-settings-conn'\)\.read\(api\.paths\(\)\)/.test(pn));
  chk('⑤ 비밀번호 칸 = type=password, 값 비움', /<input type="password" autocomplete="new-password"[^]*?value="'\+esc\(cv\(g,f\.name,''\)\)/.test(pn));
  chk('⑤ 저장, 연결 확인 메시지 처리', /m\.type === 'connSave'/.test(pn) && /m\.type === 'connProbe'/.test(pn) && /m\.type==='connRes'/.test(pn));
  // 가짜 창으로 설정 화면을 열고(사용자 설정 파일은 VIBE_MANAGER_HOME 대신 읽기만) 저장 메시지를 보냄
  const posts = []; const fakePanel = { webview: { html: '', postMessage: m => { posts.push(m); return Promise.resolve(true); }, onDidReceiveMessage() { return { dispose() { } }; } }, onDidDispose() { }, reveal() { }, disposed: 0, dispose() { this.disposed++; } }; const cmds = [];
  const fakeVs = { ViewColumn: { Active: -1 }, Uri: { file: f => ({ fsPath: f }) }, window: { createWebviewPanel: () => fakePanel, showWarningMessage() { } }, workspace: { getConfiguration: () => ({ inspect: () => undefined, get: () => undefined }) }, ConfigurationTarget: { Global: 1 }, env: {}, commands: { executeCommand: async c => { cmds.push(c); } } };
  const Module = require('module'); const load0 = Module._load; Module._load = function (rq, ...a) { return rq === 'vscode' ? fakeVs : load0.call(this, rq, ...a); };
  try {
    const pnm = require(path.join(dir, 'vm-settings-panel')); const recs = [];
    const api = { paths: () => p, record: (k, t) => recs.push([k, t]), _execFile: (f, a, o, cb) => cb(null, '[실패] asis: timeout\n', '') };
    pnm.open({}, api);
    await pnm.onMsg({ type: 'connSave', g: 'db:asis', values: { host: '1.1.1.1', password: 'pwX9' } });
    const res = posts.filter(x => x.type === 'connRes').pop() || {}; const st = posts.filter(x => x.type === 'state').pop() || {};
    chk('⑤ 화면 저장 = .env.asis 반영, 결과 글', res.ok && res.saved && /저장함\(2개/.test(res.msg) && /ASIS_DB_HOST=1\.1\.1\.1/.test(fs.readFileSync(envF, 'utf8')) && /ASIS_DB_PASS=pwX9/.test(fs.readFileSync(envF, 'utf8')), JSON.stringify(res));
    chk('⑤ 화면으로 보낸 내용, 실행 기록에 비밀번호 값 없음', !JSON.stringify(posts).includes('pwX9') && !JSON.stringify(recs).includes('pwX9') && recs.length === 1 && /ASIS_DB_HOST, ASIS_DB_PASS/.test(recs[0][1]));
    chk('⑤ 다시 보낸 화면 값 = 새 주소', st.env && st.env.conn && st.env.conn.db.find(d => d.id === 'asis').fields.find(f => f.name === 'host').value === '1.1.1.1');
    await pnm.onMsg({ type: 'connSave', g: 'git:backup', values: { credUser: 'x1' } });
    chk('⑤ 화면 저장 Backup 계정 변경 = 거부 글', /저장 안 함/.test((posts.filter(x => x.type === 'connRes').pop() || {}).msg || ''));
    await pnm.onMsg({ type: 'connSave', g: 'zz:1', values: {} });
    chk('⑤ 모르는 묶음 = 거부', (posts.filter(x => x.type === 'connRes').pop() || {}).ok === false);
    await new Promise(r => setTimeout(r, 450));
    chk('⑦ 설정 화면 = 탭 대신 별도 창(보조 창)으로 이동, 그 창 간단 모드(탭 줄 없음)', cmds[0] === 'workbench.action.moveEditorToNewWindow' && cmds[1] === 'workbench.action.enableCompactAuxiliaryWindow', cmds.join());
    chk('⑦ 이름 = 설정(안쪽 탭 VM 설정과 겹치지 않음)', /<h1 id="mtitle">설정<\/h1>/.test(pn) && /createWebviewPanel\('vibeManager\.settings', '설정',/.test(pn));
    await pnm.onMsg({ type: 'connProbe', id: 'asis' });
    chk('⑤ 연결 확인 결과 글', /연결 확인/.test((posts.filter(x => x.type === 'connRes').pop() || {}).msg || '') && /\[실패\] asis/.test((posts.filter(x => x.type === 'connRes').pop() || {}).msg));
    await pnm.onMsg({ type: 'close' });
    chk('⑦ 닫기 메시지(✕, Esc) = 창 닫음', fakePanel.disposed === 1);
  } finally { Module._load = load0; }
  { const h = pn; const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
    chk('⑦ 모달 모양 = 어두운 바탕(mback) + 가운데 대화 상자(role=dialog, aria-modal) + ✕ 닫기 + Esc', /<div class="mback"><div class="modal" role="dialog" aria-modal="true"/.test(h) && /id="mclose"/.test(h) && h.includes("e.key==='Escape'") && h.includes('.mback{position:fixed;inset:0;background:rgba(0,0,0,.45)'));
    const rq = ext.slice(ext.indexOf("registerCommand('vibeManager.runQuick'")); const i1 = rq.indexOf("if (item.kind === 'command' && item.command === 'vibeManager.openSettings') { await vscode.commands.executeCommand(item.command); return; }"); const i2 = rq.indexOf("executeCommand('vibeManager.openWorkbench')");
    chk('⑦ 메뉴 ⚙️ 설정 = VMU 를 열지 않고 바로', i1 > 0 && i2 > i1); }

  // 6. workbench 가 project.json 값을 씀
  const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('⑥ Download & Merge = git.download url, branch, credUser, remote 를 common_sync.py 에', /gitConf\(p, 'download'\)/.test(wb) && /dlArg\.push\('--url', q\(dv\('url'\)\)\)/.test(wb) && /dlArg\.push\('--branch', dv\('branch'\)\)/.test(wb) && /dlArg\.push\('--cred-user', dv\('credUser'\)\)/.test(wb) && /arArg\.push\(\.\.\.dlArg\)/.test(wb));
  chk('⑥ Download 값 = 형식 검사 + 명령 줄 특수 문자 차단', /okv = \(k, v\) => !!v && cn\.checkVal\(k, v\) === '' && \/\^\[\^"&\|<>\^%\\s\]\+\$\/\.test\(v\)/.test(wb));
  chk('⑥ Upload(UI) 기준 브랜치 = git.uploadUi.baseBranch 먼저', /gitConf\(p, 'uploadUi'\)\.baseBranch/.test(wb) && /const base = \(upB && [^\n]*\) \|\| item\.baseBranch \|\| 'main'/.test(wb));
  chk('⑥ Source Backup = vmBackupConf(project.json git.backup), 계정 leekc297 검사 유지', /const bk = vmBackupTarget\(item, vmBackupConf\(p\)\);/.test(wb) && /else if \(user !== 'leekc297'\)/.test(wb));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
