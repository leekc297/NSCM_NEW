// 2026-12-02 사용자 지시 '백업 복사본 정리, 재발 방지': 반영 전 사본(backupTargets)이 생성물(로그, .bak_, 스냅샷)과 큰 파일을 복사하지 않는지. 임시 폴더
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bkgen-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true });
const setCfg = o => fs.writeFileSync(HJ, JSON.stringify({ orch: Object.assign({ busyCheck: false }, o || {}) }));
const mk = (rel, bytes) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.alloc(bytes, 0x61)); return rel; };
const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const pt = require(path.join(dir, 'orch-proptarget'));
ev.init(vibeDir); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } });
const snapFiles = id => { const d = path.join(vibeDir, 'orch', 'snap', `prop_${id}`, 'files'); const out = []; const walk = x => { if (!fs.existsSync(x)) return; for (const e of fs.readdirSync(x, { withFileTypes: true })) { const f = path.join(x, e.name); if (e.isDirectory()) walk(f); else out.push(path.relative(d, f).split(path.sep).join('/')); } }; walk(d); return out.sort(); };
setCfg({ backupMaxMB: 1 });
const code = mk('tools/VibeManager/zz_code.js', 2048);
const belog = mk('nscm-be/logs/nscm.20261114.log', 4096);
const bak = mk('nscm-be/logs/nscm.20261115.log.bak_20261123_self1121', 4096);
const vlog = mk('.vibe/logs/2026-11-23T11-24-48_NSCM_BE.log', 4096);
const big = mk('Doc/verify/X/big.csv', 1048576 + 10);
chk('isGen 내보냄: BE 로그, .bak_ 사본, VM 로그 = 생성물 · 코드 = 아님', pt.isGen(belog) && pt.isGen(bak) && pt.isGen(vlog) && !pt.isGen(code));
// 삭제 안 판정이 빗나가는 안(제목에 삭제 낱말 없음, deletes 칸 없음) = 11-27 사고와 같은 모양
const pr1 = { id: 'T1', title: '로그 정리 규칙 보완', targets: [code, belog, bak, vlog, big] };
chk('삭제 안 판정 = 아님(종전 noCopy 빈 목록)', !pt.isDelete(pr1) && pt.noCopy(pr1).length === 0);
const s1 = im._backupTargets(pr1);
chk('코드 파일만 사본', JSON.stringify(s1.kept) === JSON.stringify([code]) && JSON.stringify(snapFiles('T1')) === JSON.stringify([code]), { kept: s1.kept, files: snapFiles('T1') });
chk('생성물 3개, 큰 파일 1개 = 사본 안 만듦(skipped)', [belog, bak, vlog, big].every(x => s1.skipped.includes(x)), s1.skipped);
chk('사유 기록(생성물, 크기)', s1.skipWhy.some(x => /nscm\.20261114\.log\(생성물\)/.test(x)) && s1.skipWhy.some(x => /big\.csv\(1MB > 1MB\)|big\.csv\(\d+MB > 1MB\)/.test(x)), s1.skipWhy);
const before = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'snap', 'prop_T1', 'before.json'), 'utf8'));
chk('before.json 에 skipped, skipWhy', before.skipped.length === 4 && before.skipWhy.length === 4, before);
setCfg({ backupMaxMB: 0 }); const s2 = im._backupTargets({ id: 'T2', title: 'x', targets: [big] });
chk('backupMaxMB 0 = 크기 상한 없음(큰 파일 사본)', s2.kept.includes(big), s2);
setCfg({}); const s3 = im._backupTargets({ id: 'T3', title: 'x', targets: [code, big] });
chk('기본 상한 100MB = 1MB 파일 사본', s3.kept.includes(big) && s3.kept.includes(code), s3);
const s4 = im._backupTargets({ id: 'T4', title: '없는 대상', targets: ['tools/VibeManager/none.js'] });
chk('없는 대상 = absent 그대로(크기 확인이 막지 않음)', s4.absent.includes('tools/VibeManager/none.js') && !s4.skipped.length, s4);
// 개선안 20261202174940_SELF: 자동 반영 대상이 아닌 안의 반영 지시문이 AI 에게 대상 파일 사본(.bak_<yyyymmdd>_orchprop)을 만들라고 하지 않음 · 생성물, 큰 파일 제외 문구와 사본 제외 목록(skipWhy)을 넣음
{ const src = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8');
  chk('지시문에 _orchprop 사본 지시 없음', !/_orchprop 백업을 둔다/.test(src));
  chk('지시문에 .bak 사본 만들지 않음 · 생성물, backupMaxMB 제외 문구 · skipWhy 목록', /이미 떴으니 \.bak 사본을 만들지 않는다/.test(src) && /orch\.backupMaxMB\(기본 100MB\) 넘는 파일은 사본을 만들지 않는다/.test(src) && /사본 제외: \$\{snap\.skipWhy/.test(src)); }
{ // 개선안 20261215023414_SELF: 있는 파일 복사가 계속 EBUSY = absent 아님(skipped, skipWhy) · 없는 파일은 absent
  setCfg({ backupMaxMB: 0 }); const lk = mk('tools/VibeManager/zz_locked.js', 64); const origC = fs.copyFileSync; let s5;
  try { fs.copyFileSync = () => { const e = new Error('EBUSY: resource busy or locked, copyfile'); e.code = 'EBUSY'; throw e; }; s5 = im._backupTargets({ id: 'T5', title: 'x', targets: [lk, 'tools/VibeManager/none2.js'] }); } finally { fs.copyFileSync = origC; }
  chk('있는 파일 복사 계속 EBUSY = absent 에 없고 skipped, skipWhy 에 있음', !s5.absent.includes(lk) && s5.skipped.includes(lk) && s5.skipWhy.some(x => x.includes(lk) && /사본 실패 EBUSY/.test(x)), s5);
  chk('없는 파일 = 종전대로 absent', s5.absent.includes('tools/VibeManager/none2.js') && !s5.skipped.includes('tools/VibeManager/none2.js'), s5);
}
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
