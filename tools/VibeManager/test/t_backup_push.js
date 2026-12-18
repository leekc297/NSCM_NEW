// Source Backup 시험(2026-11-26 개선안 20261126165225_INC, 20261126164857_INC 후 2): workbench.js
//   ① 2/3 commit 명령에 -c maintenance.auto=false -c gc.auto=0 이 있고 실제 commit 단계가 그 명령을 씀, push 성공 뒤 정리 안내 1줄
//   ② push 전 검사(prePushCheck): 임시 git 저장소의 미push 커밋 표본으로 .gitignore 제외 경로, 상한 넘는 파일 = 멈춤, 경고 구간 = 경고만, 원격 기준 없음 = 건너뜀
//   임시 저장소만 씀(프로젝트 저장소 git 명령 없음). 상한은 시험용으로 작게 줌(실제 100MB, 50MB)
//   사용: node test/t_backup_push.js <VibeManager 폴더>
//   2026-12-15 개선안 20261215230914_INC: credArg 뒤에 -c credential.https://github.com.helper=manager 덧붙임(workbench.js vmBackupTarget) 반영
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const Module = require('module'); const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const wb = require(path.join(dir, 'workbench.js'));
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
// ①
const ca = wb._backupCommitArgs('BACKUP_"x"');
chk('① commit 명령에 maintenance.auto=false, gc.auto=0', /-c maintenance\.auto=false/.test(ca) && /-c gc\.auto=0/.test(ca) && /commit -q -m "BACKUP_'x'"/.test(ca), ca);
chk('① 2/3 commit 단계가 backupCommitArgs 를 씀(옛 명령 문자열 0)', /run\('2\/3 commit', backupCommitArgs\(msg\)\)/.test(src) && !/run\('2\/3 commit', `-c core\.safecrlf=false commit/.test(src));
chk('① push 성공 뒤 정리 안내 1줄', (src.match(/git maintenance run\)는 백업 밖에서 실행/g) || []).length === 1);
chk('② 3/3 push 앞에서 prePushCheck 를 부르고 멈춤(break)', /const pc = prePushCheck\(cwd, `\$\{item\.remote\}\/\$\{bk\.branch\}`\);[\s\S]{0,1500}push blocked[^\n]*break;[\s\S]{0,200}let c3 = await pushOnce\('3\/3 push'\)/.test(src));
// ③ 개선안 20261202133233_SELF(R341): VM 백업 계정, 원격은 VM_BACKUP 한 곳. credUser 없어도 leekc297, URL 명시, 어긋나면 멈춤
const VB = wb._VM_BACKUP; const vt = wb._vmBackupTarget;
chk('③ VM_BACKUP = leekc297, NSCM_NEW URL', VB.user === 'leekc297' && VB.url === 'https://github.com/leekc297/NSCM_NEW.git', JSON.stringify(VB));
let t = vt({}); chk('③ credUser 없음 = VM 계정으로 credential 지정', !t.err && t.credArg === '-c credential.https://github.com.username=leekc297 -c credential.https://github.com.helper=manager ' && t.url === VB.url, JSON.stringify(t));
t = vt({ credUser: 'leekc297' }); chk('③ credUser leekc297 = 통과', !t.err, JSON.stringify(t));
t = vt({ credUser: 'gyucheollee297' }); chk('③ credUser 다른 계정 = 멈춤', !!t.err && !t.credArg, JSON.stringify(t));
t = vt({}, { user: '', url: VB.url }); chk('③ 계정 빈 값 = 멈춤', !!t.err && !t.credArg, JSON.stringify(t));
t = vt({}, { user: 'other', url: VB.url }); chk('③ 계정 leekc297 아님 = 멈춤', !!t.err, JSON.stringify(t));
t = vt({}, { user: 'leekc297', url: '' }); chk('③ URL 빈 값 = 멈춤', !!t.err, JSON.stringify(t));
const blk = (src.match(/else if \(item\.kind === 'git-upload'\) \{[\s\S]*?else if \(item\.kind === 'git-common-sync'/) || [''])[0];
chk('③ Source Backup 이 add 전에 vmBackupTarget 확인 후 멈춤(break)', /const bk = vmBackupTarget\(item, vmBackupConf\(p\)\);[^\n]*\n\s*if \(bk\.err\) \{[^\n]*break; \}/.test(blk) && blk.indexOf('vmBackupTarget(item, vmBackupConf(p))') < blk.indexOf("'add', '-A'"));
chk('③ push = VM URL 명시, credUser 직접 사용 없음, 원격 이름 push 없음', /git \$\{cred\}push \$\{bk\.url\} \$\{bk\.branch\}:refs\/heads\/\$\{bk\.branch\}/.test(blk) && /const cred = bk\.credArg;/.test(blk) && !/item\.credUser \?/.test(blk) && !/push \$\{item\.remote\} \$\{item\.branch\}`/.test(blk));
chk('③ push 성공 뒤 원격 추적 기준 갱신', /'update-ref', `refs\/remotes\/\$\{item\.remote\}\/\$\{bk\.branch\}`/.test(blk));
// ② 임시 저장소
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bkpush-'));
const g = (...a) => cp.spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', ...a], { cwd: root, encoding: 'utf8', windowsHide: true });
g('init', '-q'); fs.writeFileSync(path.join(root, '.gitignore'), 'snap/\n*.webm\n'); fs.writeFileSync(path.join(root, 'a.txt'), 'a'); g('add', '-A'); g('commit', '-q', '-m', 'base');
g('update-ref', 'refs/remotes/origin/main', 'HEAD'); // 원격 기준 = 첫 커밋
const lim = { stopBytes: 3000, warnBytes: 1500 };
let r = wb._prePushCheck(root, 'origin/main', lim); chk('② 미push 커밋 없음 = 통과', r.ok && r.files === 0 && !r.skipped, JSON.stringify(r));
fs.writeFileSync(path.join(root, 'b.txt'), 'x'.repeat(2000)); fs.writeFileSync(path.join(root, 'c.bin'), 'y'.repeat(4000)); g('add', '-A'); g('commit', '-q', '-m', 'big');
r = wb._prePushCheck(root, 'origin/main', lim);
chk('② 상한 넘는 파일 = 멈춤, 경고 구간 = 경고', !r.ok && r.stop.map(x => x.f).join() === 'c.bin' && r.stop[0].size === 4000 && r.warn.map(x => x.f).join() === 'b.txt' && !r.ignored.length, JSON.stringify(r));
g('rm', '-q', '--cached', 'c.bin'); fs.unlinkSync(path.join(root, 'c.bin')); g('commit', '-q', '-m', 'drop');
fs.mkdirSync(path.join(root, 'snap')); fs.writeFileSync(path.join(root, 'snap', 's.json'), '{}'); g('add', '-f', 'snap/s.json'); g('commit', '-q', '-m', 'forced');
r = wb._prePushCheck(root, 'origin/main', lim);
chk('② .gitignore 제외 경로 파일(강제 추가) = 멈춤', !r.ok && r.ignored.map(x => x.f).join() === 'snap/s.json' && !r.stop.length, JSON.stringify(r));
chk('② 커밋에서 지운 대용량 파일은 대상 아님(blob 기준)', !r.stop.length && !r.warn.some(x => x.f === 'c.bin') === true);
g('rm', '-q', '--cached', 'snap/s.json'); g('commit', '-q', '-m', 'unforce');
r = wb._prePushCheck(root, 'origin/main', lim); chk('② 정리 뒤 = 통과(경고 b.txt 만)', r.ok && r.warn.length === 1, JSON.stringify(r));
r = wb._prePushCheck(root, 'origin/nope', lim); chk('② 원격 기준 없음 = 검사 건너뜀(통과, 사유 기록)', r.ok && /origin\/nope/.test(r.skipped || ''), JSON.stringify(r));
r = wb._prePushCheck(root, 'origin/main'); chk('② 기본 상한 100MB, 50MB = 작은 파일 경고 없음', r.ok && !r.warn.length && !r.stop.length);
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 */ }
// 2026-12-07 VM 설정 화면 연결, 계정: Source Backup url, branch = vibe/project.json git.backup. 계정은 leekc297 고정
{ const os = require('os'); const path = require('path'); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmbk-')); fs.mkdirSync(path.join(tmp, 'vibe'));
  const pj = b => fs.writeFileSync(path.join(tmp, 'vibe', 'project.json'), JSON.stringify({ git: { backup: b } }), 'utf8');
  pj({ url: 'https://github.com/leekc297/OTHER.git', branch: 'dev1', credUser: 'leekc297' });
  const c1 = wb._vmBackupConf({ root: tmp }); const t1 = vt({ credUser: 'leekc297', branch: 'main' }, c1);
  chk('④ project.json git.backup url, branch 사용', !t1.err && t1.url === 'https://github.com/leekc297/OTHER.git' && t1.branch === 'dev1', JSON.stringify(t1));
  pj({ url: 'https://github.com/x/y.git', branch: 'main', credUser: 'someone' });
  chk('④ project.json 계정이 leekc297 아님 = 멈춤', !!vt({ credUser: 'leekc297' }, wb._vmBackupConf({ root: tmp })).err);
  fs.rmSync(path.join(tmp, 'vibe', 'project.json'));
  const c3 = wb._vmBackupConf({ root: tmp }); const t3 = vt({ credUser: 'leekc297', branch: 'main' }, c3);
  chk('④ project.json 없음 = VM_BACKUP 값, quick.json 브랜치', !t3.err && t3.url === VB.url && t3.branch === 'main', JSON.stringify(t3));
  chk('④ 브랜치 형식 오류 = 멈춤', !!vt({ credUser: 'leekc297' }, { user: 'leekc297', url: VB.url, branch: 'a b' }).err);
  fs.rmSync(tmp, { recursive: true, force: true }); }
// ⑤ 개선안 20261211092839_SELF(R10): git-merge, git-fetch = 계정과 URL 명시, 인자 배열 실행. 로컬 임시 저장소만 씀(네트워크 없음)
{ const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmgm-')); fs.mkdirSync(path.join(tmp, 'vibe'));
  const pj = d => fs.writeFileSync(path.join(tmp, 'vibe', 'project.json'), JSON.stringify({ git: { download: d } }), 'utf8');
  const rt = it => wb._gitRemoteTarget({ root: tmp }, it); const U = 'https://github.com/a/fe.git';
  pj({ remote: 'common', url: U, credUser: 'gu1' });
  let x = rt({ remote: 'common' }); chk('⑤ project.json git.download 의 URL, 계정 사용', !x.err && x.url === U && x.credArgs.join(' ') === '-c credential.https://github.com.username=gu1', JSON.stringify(x));
  chk('⑤ fetch 인자 = 계정, URL, 받을 자리', wb._gitFetchArgs(x, 'main').join(' ') === `-c credential.https://github.com.username=gu1 fetch ${U} +refs/heads/main:refs/remotes/common/main`);
  x = rt({ remote: 'common', url: 'https://github.com/b/x.git', credUser: 'gu2' }); chk('⑤ quick.json url, credUser 먼저', !x.err && x.url === 'https://github.com/b/x.git' && x.user === 'gu2', JSON.stringify(x));
  x = rt({ remote: 'origin' }); chk('⑤ 다른 원격 이름 = 주소를 대신 쓰지 않고 멈춤', !!x.err && !x.credArgs.length, JSON.stringify(x));
  pj({ remote: 'common', url: U }); chk('⑤ 계정 없음 = 멈춤', !!rt({ remote: 'common' }).err);
  pj({ remote: 'common', credUser: 'gu1' }); chk('⑤ URL 없음 = 멈춤', !!rt({ remote: 'common' }).err);
  const gx = (cwd, ...a) => cp.spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd, encoding: 'utf8', windowsHide: true });
  const A = path.join(tmp, 'src'); const B = path.join(tmp, 'dst'); fs.mkdirSync(A); fs.mkdirSync(B);
  gx(A, 'init', '-q'); gx(A, 'commit', '-q', '--allow-empty', '-m', 'c1'); gx(A, 'branch', '-M', 'main'); gx(A, 'branch', 'dev'); gx(B, 'init', '-q');
  const f1 = gx(B, ...wb._gitFetchArgs({ url: A, remote: 'common', credArgs: ['-c', 'credential.https://github.com.username=gu1'] }, '*'));
  const refs = gx(B, 'for-each-ref', '--format=%(refname)', 'refs/remotes').stdout.trim().split(/\r?\n/).join();
  chk('⑤ 원격 등록 없이 URL 로 전체 브랜치 받기', f1.status === 0 && refs === 'refs/remotes/common/dev,refs/remotes/common/main', refs || f1.stderr);
  const mb = (src.match(/else if \(item\.kind === 'git-merge'\) \{[\s\S]*?else if \(item\.kind === 'browser'\)/) || [''])[0];
  chk('⑤ git-merge, git-fetch 실행부 = gitRemoteTarget, gitFetchArgs, shell 없음', (mb.match(/gitRemoteTarget\(p, item\)/g) || []).length === 2 && /gitFetchArgs\(gt, br\)/.test(mb) && /gitFetchArgs\(gt, '\*'\)/.test(mb) && (mb.match(/shell: false/g) || []).length === 2);
  chk('⑤ 원격 이름만 쓴 git fetch 문자열 0건', !/git fetch \$\{item\.remote\}/.test(src));
  fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
