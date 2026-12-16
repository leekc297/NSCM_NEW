// 개선안 20261204085337_INC: 승인된 안의 저장소 밖 대상 상위 폴더를 반영 세션 작업 폴더(--add-dir)로 넘기는지. Claude 실행 없음, 임시 폴더만 씀
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'adddir-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true });
const setCfg = o => fs.writeFileSync(HJ, JSON.stringify({ orch: Object.assign({ busyCheck: false }, o || {}) }));
try {
  setCfg({});
  const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
  const ev = require(path.join(dir, 'orch-events')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
  ev.init(vibeDir); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } });
  const fwd = s => String(s).replace(/\\/g, '/'); const yes = by => [{ at: '2026-12-04T09:22:17+09:00', by, what: '승인' }];
  const dirs = (targets, history) => (im._applyPerm({ id: 'T', title: 'x', targets, history }).addDirs || []).map(fwd);
  const out = ['C:/Users/LG/p1_scratch', 'C:/Users/LG/p1_gs_end.txt'];
  chk('사용자 승인 안 = 상위 폴더 C:/Users/LG 1개', JSON.stringify(dirs(out, yes('사용자'))) === '["C:/Users/LG"]', dirs(out, yes('사용자')));
  chk('VMO 자동 승인 안 = 같은 폴더(사용자 지시 2026-12-04 전부 자동, 20261204121740_INC)', JSON.stringify(dirs(out, yes('VMO 자동(게이트 통과 조건)'))) === '["C:/Users/LG"]');
  chk('대기한 승인으로 시작한 안 = 같은 폴더', JSON.stringify(dirs(out, [{ by: '사용자', what: '대기한 승인으로 반영 시작' }])) === '["C:/Users/LG"]');
  chk('승인 없는 안 = 빈 목록', !dirs(out, []).length && !dirs(out, undefined).length && !dirs(out, [{ by: 'VMO', what: '승인 대기로 되돌림' }]).length);
  chk('임시 폴더 아래 = 빈 목록', !dirs([path.join(os.tmpdir(), 'p4_regate'), fwd(os.tmpdir()).toUpperCase() + '/a/b.js'], yes('사용자')).length);
  chk('저장소 안 대상 = 빈 목록', !dirs(['tools/VibeManager/orch-agent.js'], yes('사용자')).length);
  chk('드라이브 바로 아래 대상 = 드라이브 전체를 넘기지 않음', !dirs(['D:/x.txt'], yes('사용자')).length);
  setCfg({ outsideAutoRoots: ['D:/work'] });
  chk('outsideAutoRoots 아래 = 빈 목록, 이름 앞부분만 같은 폴더는 넘김', JSON.stringify(dirs(['D:/work/a/b.txt', 'D:/work2/c.txt'], yes('사용자'))) === '["D:/work2"]', dirs(['D:/work/a/b.txt', 'D:/work2/c.txt'], yes('사용자')));
  const pm = im._applyPerm({ id: 'T', title: 'x', targets: ['.claude/settings.json'], history: yes('사용자') });
  chk('.claude 대상 권한 모드는 그대로', pm.permissionMode === 'bypassPermissions' && !pm.addDirs, pm);
  const sa = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8'); const si = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8');
  chk('runClaude 가 opts.addDirs 를 --add-dir 로 더함', /opts\.addDirs\) \? opts\.addDirs : \[\]\)[^\n]*args\.push\('--add-dir', s\)/.test(sa));
  chk('반영 실행이 applyPerm 결과를 넘김', /agent\.runClaude\(prompt \+ preNote[^\n]*Object\.assign\(applyPerm\(pr\)/.test(si));
} catch (err) { chk('예외 없음', false, err && err.stack); }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
process.exit(ok ? 0 : 1);
