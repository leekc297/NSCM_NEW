#!/usr/bin/env node
// 2026-12-08 사용자 승인 '토큰 보완 진행': VM 저장소 파일을 설치 폴더(~/.vscode/extensions/marisoft.vibe-manager-*)로 복사하고 바이트 비교를 한 번에 함.
//   근거 = S17 T4 12-07 20:33: 같은 명령 반복 334번 중 상위가 'cd VibeManager; cp ... && cmp ...' 와 python heredoc 복사. 파일마다 따로 부르던 것을 명령 1번으로 묶음.
//   사용: node scripts/sync_install.js <VM 기준 상대 경로>...   예) node scripts/sync_install.js orchestra.js test/t_tokwatch.js CHANGELOG.md
//   .js 는 복사 전에 node --check. 구문 오류 파일은 복사하지 않음. 결과 1줄 요약(같음 n / 다름 n / 구문 오류 n), 하나라도 실패면 종료 코드 1
//   --dry = 복사하지 않고 차이만 봄. 설치 폴더가 여러 개면 모두에 씀. 이름에 '..' 가 들거나 VM 밖 경로는 거부
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os'); const cp = require('child_process');
const vm = path.resolve(__dirname, '..');
function installDirs(home) { try { const d = path.join(home || os.homedir(), '.vscode', 'extensions'); return fs.readdirSync(d).filter(n => /^marisoft\.vibe-manager-/i.test(n)).map(n => path.join(d, n)); } catch { return []; } }
function sync(files, o) {
  o = o || {}; const dirs = o.dirs || installDirs(o.home); const out = { same: [], copied: [], diff: [], syntax: [], bad: [], dirs };
  if (!dirs.length) { out.bad.push('설치 폴더 없음'); return out; }
  for (const rel0 of files) {
    const rel = String(rel0).replace(/\\/g, '/'); const src = path.resolve(o.vm || vm, rel);
    if (/(^|\/)\.\.(\/|$)/.test(rel) || path.isAbsolute(rel) || !src.startsWith(path.resolve(o.vm || vm) + path.sep) || !fs.existsSync(src)) { out.bad.push(rel); continue; }
    if (/\.js$/.test(rel) && !o.noCheck) { const r = cp.spawnSync(process.execPath, ['--check', src], { encoding: 'utf8' }); if (r.status !== 0) { out.syntax.push(rel); continue; } }
    const a = fs.readFileSync(src);
    for (const d of dirs) {
      const dst = path.join(d, rel); let b = null; try { b = fs.readFileSync(dst); } catch { b = null; }
      if (b && Buffer.compare(a, b) === 0) { out.same.push(rel); continue; }
      if (o.dry) { out.diff.push(rel); continue; }
      fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, a);
      if (Buffer.compare(a, fs.readFileSync(dst)) === 0) out.copied.push(rel); else out.diff.push(rel);
    }
  }
  return out;
}
module.exports = { sync, installDirs };
if (require.main === module) {
  const args = process.argv.slice(2); const dry = args.includes('--dry'); const files = args.filter(x => x !== '--dry');
  if (!files.length) { console.log('사용: node scripts/sync_install.js [--dry] <파일>...'); process.exit(2); }
  const r = sync(files, { dry });
  const line = `설치 폴더 ${r.dirs.length}개 · 복사 후 같음 ${r.copied.length} · 이미 같음 ${r.same.length} · 다름 ${r.diff.length} · 구문 오류 ${r.syntax.length} · 거부 ${r.bad.length}`;
  console.log(line); for (const [k, a] of [['복사', r.copied], ['다름', r.diff], ['구문 오류', r.syntax], ['거부', r.bad]]) if (a.length) console.log(`${k}: ${a.join(', ')}`);
  process.exit(r.diff.length && !dry || r.syntax.length || r.bad.length ? 1 : 0);
}
