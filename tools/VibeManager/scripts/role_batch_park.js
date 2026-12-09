#!/usr/bin/env node
// 2026-12-09 사용자 지시 'role 에서 생성한 batch job 은 project 생성, 보완 batch job 이 모두 종료되고 완성도 확인 뒤 진행. 지금은 멈추고 보관'
//   Role BATCH JOB 요청 보관과 일괄 되돌리기. 보관 파일 = .vibe/orch/roles/batch_parked.json
//   사용: node tools/VibeManager/scripts/role_batch_park.js list      보관 건수, 역할별 건수, 제목
//         node tools/VibeManager/scripts/role_batch_park.js park      줄(batch_requests.json)의 Role 요청을 보관 파일로 옮김
//         node tools/VibeManager/scripts/role_batch_park.js release   보관한 요청 전부를 줄 끝에 되돌림(일괄 진행). Role 작업 다시 켜기 = harness.json orch.roleEnabled true, orch.roleBatchPark false
//   --root <저장소 폴더> : 기본 = 이 파일 기준 ../../..
'use strict';
const path = require('path');
const args = process.argv.slice(2); const ri = args.indexOf('--root'); const root = path.resolve(ri >= 0 ? args[ri + 1] : path.join(__dirname, '..', '..', '..'));
const cmd = args.find((a, i) => !a.startsWith('--') && (ri < 0 || i !== ri + 1)) || 'list';
const B = require(path.join(__dirname, '..', 'orch-batch')); B.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe') }) });
if (cmd === 'park') { const r = B.parkRole(); console.log(`보관 ${r.moved}건, 줄에 남음 ${r.kept}건${r.ids ? ` · ${r.ids.join(', ')}` : ''}`); }
else if (cmd === 'release') { const r = B.releaseRole(); console.log(`되돌림 ${r.moved}건${r.ids ? ` · ${r.ids.join(', ')}` : ''}`); }
else if (cmd === 'list') { const p = B.parked(); const by = {}; for (const r of p) by[r.role] = (by[r.role] || 0) + 1; console.log(`보관 ${p.length}건 ${JSON.stringify(by)}`); for (const r of p) console.log(`- ${r.id} ${r.role} ${r.title}`); }
else { console.log('사용: role_batch_park.js list | park | release [--root <폴더>]'); process.exit(2); }
process.exit(0);
