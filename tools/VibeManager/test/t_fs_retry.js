// 파일 쓰기 재시도 시험(2026-11-26): UNKNOWN 등 일시 실패는 다시 쓰고, 다른 오류는 바로 던진다
//   사용: node test/t_fs_retry.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const r = require(path.join(dir, 'fs-retry'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const orig = fs.writeFileSync; const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fsr-')), 'a.txt');
try {
  let n = 0; fs.writeFileSync = (...a) => { if (++n < 3) { const e = new Error('UNKNOWN: unknown error, open'); e.code = 'UNKNOWN'; throw e; } return orig(...a); };
  r.writeFileSyncRetry(f, 'x', 'utf8'); chk('UNKNOWN 2번 뒤 3번째 성공', n === 3 && orig === orig && fs.readFileSync(f, 'utf8') === 'x', `시도 ${n}`);
  n = 0; fs.writeFileSync = () => { n++; const e = new Error('ENOENT'); e.code = 'ENOENT'; throw e; };
  let thrown = ''; try { r.writeFileSyncRetry(f, 'y'); } catch (e) { thrown = e.code; } chk('ENOENT = 다시 시도 안 하고 던짐', thrown === 'ENOENT' && n === 1, `시도 ${n}`);
  n = 0; fs.writeFileSync = () => { n++; const e = new Error('EBUSY'); e.code = 'EBUSY'; throw e; };
  let errObj = null; thrown = ''; try { r.writeFileSyncRetry(f, 'z', 'utf8', 4, 10); } catch (e) { thrown = e.code; errObj = e; } chk('계속 실패 = 정한 횟수만 시도하고 던짐', thrown === 'EBUSY' && n === 4, `시도 ${n}`);
  chk('재시도 끝 실패 = e.retry 에 시도 수와 걸린 시간(개선안 20261126190705_SELF)', errObj && errObj.retry && errObj.retry.tries === 4 && errObj.retry.ms >= 25, JSON.stringify(errObj && errObj.retry));
  { const el = require(path.join(dir, 'orch-errlog')); const rec = el.note('t_fs_retry', 'write', errObj); chk('오류 기록에 retry 필드(서명은 그대로)', rec && rec.retry && rec.retry.tries === 4 && rec.code === 'EBUSY', JSON.stringify(rec && { retry: rec.retry, sig: rec.sig })); }
} finally { fs.writeFileSync = orig; }
{ const origR = fs.renameSync; let n = 0; const t1 = f + '.t'; fs.writeFileSync(t1, 'r');
  try { fs.renameSync = (...a) => { if (++n < 2) { const e = new Error('EPERM'); e.code = 'EPERM'; throw e; } return origR(...a); }; r.renameSyncRetry(t1, f); } finally { fs.renameSync = origR; }
  chk('renameSyncRetry: EPERM 1번 뒤 성공', n === 2 && fs.readFileSync(f, 'utf8') === 'r', `시도 ${n}`); }
{ // 2026-12-01 개선안 20261130235424_SELF: writeFileAtomic = 임시 파일에 쓰고 바꾸기, 바꾸기 실패면 직접 쓰기 1번
  const origR = fs.renameSync; const left = () => fs.readdirSync(path.dirname(f)).filter(n => /\.t$/.test(n)).length; const err = c => { const e = new Error(c); e.code = c; return e; };
  fs.writeFileSync(f, 'old');
  let direct = 0; let threw = '';
  try { fs.writeFileSync = (p, ...a) => { if (p === f) { direct++; throw err('UNKNOWN'); } return orig(p, ...a); }; try { r.writeFileAtomic(f, 'n1', 'utf8'); } catch (e) { threw = e.code; } } finally { fs.writeFileSync = orig; }
  chk('writeFileAtomic: 대상 직접 열기가 UNKNOWN 이어도 바꾸기로 저장', !threw && direct === 0 && fs.readFileSync(f, 'utf8') === 'n1' && left() === 0, `직접 쓰기 ${direct}`);
  let rn = 0; direct = 0; threw = '';
  try { fs.renameSync = () => { rn++; throw err('EPERM'); }; fs.writeFileSync = (p, ...a) => { if (p === f) direct++; return orig(p, ...a); }; try { r.writeFileAtomic(f, 'n2', 'utf8'); } catch (e) { threw = e.code; } } finally { fs.renameSync = origR; fs.writeFileSync = orig; }
  chk('writeFileAtomic: 바꾸기가 계속 EPERM = 직접 쓰기 1번', !threw && rn === 6 && direct === 1 && fs.readFileSync(f, 'utf8') === 'n2' && left() === 0, `바꾸기 ${rn} 직접 쓰기 ${direct}`);
  rn = 0; direct = 0; let eo = null;
  try { fs.renameSync = () => { rn++; throw err('EPERM'); }; fs.writeFileSync = (p, ...a) => { if (p === f) { direct++; throw err('UNKNOWN'); } return orig(p, ...a); }; try { r.writeFileAtomic(f, 'n3', 'utf8'); } catch (e) { eo = e; } } finally { fs.renameSync = origR; fs.writeFileSync = orig; }
  chk('writeFileAtomic: 둘 다 실패 = e.retry 붙여 던짐, 임시 파일 0개, 종전 내용 그대로', !!eo && eo.code === 'UNKNOWN' && !!eo.retry && eo.retry.tries === 7 && direct === 1 && fs.readFileSync(f, 'utf8') === 'n2' && left() === 0, JSON.stringify(eo && eo.retry));
}
// 2026-11-27 개선안 20261127222932_SELF: 파일 안 어딘가에 재시도 문자열이 있는지만 보던 것을 쓰기 함수(writeJson, writeText, writeAll) 정의 줄 검사로 바꿈, orch-selfcheck.js 추가
for (const m of ['orch-improve.js', 'orch-history.js', 'orch-watch.js', 'orch-ladder.js', 'orch-usercheck.js', 'orch-userrule.js', 'orch-checkerscan.js', 'orch-consult.js', 'orch-worklist.js', 'orch-agent.js', 'history.js', 'workbench.js', 'orch-vision.js', 'orch-ledger.js', 'orch-selfcheck.js']) {
  const src = fs.readFileSync(path.join(dir, m), 'utf8');
  const defs = src.split(/\r?\n/).filter(l => /^\s*(const|function)\s+(writeJson|writeText|writeAll)\b/.test(l));
  const direct = defs.filter(l => /\bfs\.writeFileSync\(/.test(l));
  chk(`${m} 가 재시도 쓰기를 씀`, /require\('\.\/fs-retry'\)(?:\.writeFileSyncRetry|\.writeFileAtomic|; \(fr\.writeFileAtomic \|\| fr\.writeFileSyncRetry\)\()/.test(src) && direct.length === 0, `쓰기 함수 정의 ${defs.length}줄${direct.length ? ' · fs.writeFileSync 바로 씀 ' + direct.length + '줄' : ''}`);
}
// 2026-12-04 개선안 20261204012035_SELF: WORKLOG.md, interventions.jsonl, CHANGELOG.md 쓰기 = 임시 파일 쓰고 바꾸기(writeFileAtomic)
for (const [m, key, old] of [['orch-history.js', 'WORKLOG.md', "writeFileSyncRetry(path.join(vmDir(), 'WORKLOG.md')"], ['orch-ledger.js', 'interventions.jsonl', 'writeFileSyncRetry(file(), txt'], ['orch-improve.js', 'CHANGELOG.md', 'writeFileSyncRetry(f, top']]) {
  const lines = fs.readFileSync(path.join(dir, m), 'utf8').split(/\r?\n/);
  const atomic = lines.filter(l => /require\('\.\/fs-retry'\); \(fr\.writeFileAtomic \|\| fr\.writeFileSyncRetry\)\(/.test(l) && l.includes('fr.writeFileSyncRetry)' + old.slice('writeFileSyncRetry'.length))).length;
  const inplace = lines.filter(l => l.includes(old)).length;
  chk(`${m} ${key} 쓰기 = writeFileAtomic(제자리 쓰기 0줄)`, atomic === 1 && inplace === 0, `writeFileAtomic ${atomic}줄 · 제자리 쓰기 ${inplace}줄`);
}
{ // 2026-12-10 개선안 20261202015656_SELF_2: orch-ledger.js writeAll 정의 줄 = writeFileAtomic, 성공 여부 반환 · setMode, 재개 기록도 writeFileAtomic(제자리 쓰기 0줄)
  const lines = fs.readFileSync(path.join(dir, 'orch-ledger.js'), 'utf8').split(/\r?\n/);
  const wa = lines.filter(l => /^function writeAll\(/.test(l));
  const waOk = wa.length === 1 && /writeFileAtomic/.test(wa[0]) && /return true;/.test(wa[0]) && /return false;/.test(wa[0]);
  const sm = lines.filter(l => /^function setMode\(/.test(l)); const smOk = sm.length === 1 && /fr\.writeFileAtomic \|\| fr\.writeFileSyncRetry\)\(modeFile\(\)/.test(sm[0]);
  const rsOk = lines.filter(l => /fr\.writeFileAtomic \|\| fr\.writeFileSyncRetry\)\(pf,/.test(l)).length === 1;
  const inplace = lines.filter(l => /require\('\.\/fs-retry'\)\.writeFileSyncRetry\(/.test(l)).length;
  chk('orch-ledger.js writeAll 정의 줄 writeFileAtomic + 성공 여부 반환 · 관찰 모드, 재개 기록 writeFileAtomic', waOk && smOk && rsOk && inplace === 0, `writeAll ${waOk} · setMode ${smOk} · 재개 기록 ${rsOk} · 제자리 쓰기 ${inplace}줄`);
}
{ // 2026-11-27 개선안 20261127212408_SELF: orch-*.js 'const writeJson =' 정의 본문이 대상 파일을 fs.writeFileSync 로 바로 쓰면 FAIL(임시 '.t' 파일 쓰기 뒤 바꾸기는 허용)
  const bad = []; let seen = 0;
  for (const m of fs.readdirSync(dir).filter(x => /^orch-.*\.js$/.test(x)).sort()) {
    for (const ln of fs.readFileSync(path.join(dir, m), 'utf8').split(/\r?\n/).filter(l => /const writeJson\s*=/.test(l))) {
      seen++; const re = /fs\.writeFileSync\(([^,]+),/g; let mm;
      while ((mm = re.exec(ln))) if (!/\+\s*'\.t'\s*$/.test(mm[1].trim())) bad.push(`${m}: ${mm[1].trim()}`);
    }
  }
  chk('orch-*.js writeJson 정의가 대상 파일을 바로 쓰지 않음', seen > 0 && bad.length === 0, `정의 ${seen}개${bad.length ? ' · 바로 쓰기 ' + bad.join(', ') : ''}`);
}
{ // 2026-12-14 개선안 20261214183903_INC: orch-*.js 의 fs.writeFileSync( 호출 수(주석 줄 제외)가 파일별 상한을 넘으면 FAIL. 새 쓰기는 fs-retry 의 writeFileAtomic 을 씀. 목록에 없는 파일 상한 0
  const CAP = { 'orch-agent.js': 1, 'orch-batch.js': 0,'orch-decide.js': 1, 'orch-improve.js': 1, 'orch-ladder.js': 1, 'orch-longrun.js': 3, 'orch-longsess.js': 3, 'orch-replay.js': 3, 'orch-roles.js': 3, 'orch-skills.js': 1, 'orch-voice.js': 1 };
  const over = []; let files = 0;
  for (const m of fs.readdirSync(dir).filter(x => /^orch-.*\.js$/.test(x)).sort()) {
    files++; const n = fs.readFileSync(path.join(dir, m), 'utf8').split(/\r?\n/).filter(l => !/^\s*(\/\/|\/\*|\*)/.test(l)).reduce((s, l) => s + (l.match(/\bfs\.writeFileSync\(/g) || []).length, 0);
    if (n > (CAP[m] || 0)) over.push(`${m} ${n}(상한 ${CAP[m] || 0})`);
  }
  chk('orch-*.js 직접 쓰기 수가 파일별 상한 안', files > 0 && over.length === 0, `파일 ${files}개${over.length ? ' · 넘음 ' + over.join(', ') : ''}`);
}
{ // 개선안 20261213145525_SELF: orch-batch.js writeOpen(open_proposals.md), BATCH JOB 기록 md 는 writeFileAtomic 으로 씀. 소스에 fs.writeFileSync( 0곳
  const src = fs.readFileSync(path.join(dir, 'orch-batch.js'), 'utf8'); const m = src.match(/function writeOpen\(\)\s*\{[\s\S]*?\n\}/); const body = m ? m[0] : '';
  const direct = (src.match(/\bfs\.writeFileSync\(/g) || []).length;
  chk('orch-batch.js writeOpen 이 대상 파일을 직접 쓰지 않음(writeFileAtomic) · 소스 직접 쓰기 0곳', !!body && /writeFileAtomic\(openF\(\)/.test(body) && !/fs\.writeFileSync\(/.test(body) && direct === 0, `writeOpen ${body ? '있음' : '없음'} · 직접 쓰기 ${direct}곳`);
}
{ // 개선안 20261215023414_SELF: copyFileSyncRetry = UNKNOWN 2번 뒤 성공, ENOENT 는 1번에 던짐
  const origC = fs.copyFileSync; const src = f + '.src'; const dst = f + '.dst'; fs.writeFileSync(src, 'c'); let n = 0;
  try { fs.copyFileSync = (...a) => { if (++n < 3) { const e = new Error('UNKNOWN: unknown error, copyfile'); e.code = 'UNKNOWN'; throw e; } return origC(...a); }; r.copyFileSyncRetry(src, dst, 6, 10); } finally { fs.copyFileSync = origC; }
  chk('copyFileSyncRetry: UNKNOWN 2번 뒤 성공', n === 3 && fs.readFileSync(dst, 'utf8') === 'c', `시도 ${n}`);
  n = 0; let thrown = '';
  try { fs.copyFileSync = () => { n++; const e = new Error('ENOENT'); e.code = 'ENOENT'; throw e; }; try { r.copyFileSyncRetry(src, dst, 6, 10); } catch (e) { thrown = e.code; } } finally { fs.copyFileSync = origC; }
  chk('copyFileSyncRetry: ENOENT = 1번에 던짐', thrown === 'ENOENT' && n === 1, `시도 ${n}`);
}
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
