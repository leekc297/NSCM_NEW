#!/usr/bin/env node
// 2026-12-11 사용자 지시 'BATCH JOB 30분 이상 소요되는 케이스는 보류로 처리하고 차후 별도로 처리될 수 있도록 목록 관리'
//   시간 초과 보류 목록 보기와 보류 풀기. 목록 = .vibe/orch/batch_slow.json, batch_slow.md(orch-slow.js)
//   사용: node tools/VibeManager/scripts/batch_slow.js list             보류 건수, 구분별 건수, 안 목록
//         node tools/VibeManager/scripts/batch_slow.js release <id|all> 보류를 풀어 다시 반영 대기로 돌림(시도 시간 합도 0)
//   --root <저장소 폴더> : 기본 = 이 파일 기준 ../../..
'use strict';
const fs = require('fs'); const path = require('path');
const args = process.argv.slice(2); const ri = args.indexOf('--root'); const root = path.resolve(ri >= 0 ? args[ri + 1] : path.join(__dirname, '..', '..', '..'));
const pos = args.filter((a, i) => !a.startsWith('--') && (ri < 0 || i !== ri + 1)); const cmd = pos[0] || 'list';
const vibeDir = path.join(root, '.vibe'); const propDir = path.join(vibeDir, 'orch', 'proposals');
// 개선안 파일 직접 읽기, 쓰기(창 밖에서 orch-improve 를 띄우지 않음)
const imp = { get: id => { try { return JSON.parse(fs.readFileSync(path.join(propDir, `${id}.json`), 'utf8')); } catch { return null; } }, save: p => { fs.writeFileSync(path.join(propDir, `${p.id}.json`), JSON.stringify(p, null, 2)); return p; } };
const S = require(path.join(__dirname, '..', 'orch-slow')); S.init({ paths: () => ({ root, vibeDir }), imp: () => imp, timer: false, events: false });
if (cmd === 'list') { const a = S.list(); const by = {}; for (const r of a) by[r.kind] = (by[r.kind] || 0) + 1; console.log(`보류 ${a.length}건 ${JSON.stringify(by)}`); for (const r of a) console.log(`- ${r.at} ${r.id} ${S.KIND_KO[r.kind] || r.kind} ${Math.round((r.sec || 0) / 60)}분 ${r.title}`); }
else if (cmd === 'release') { if (!pos[1]) { console.log('release 뒤에 안 id 또는 all'); process.exit(2); } const r = S.release(pos[1]); console.log(`보류 풀기 ${r.length}건${r.length ? ` · ${r.join(', ')}` : ''}`); }
else { console.log('사용: batch_slow.js list | release <id|all> [--root <폴더>]'); process.exit(2); }
process.exit(0);
