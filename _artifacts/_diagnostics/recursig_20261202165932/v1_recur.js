// 개선안 20261202165932_INC 검증 v1: 12-01 09:37 이후 사건으로 R12 전체 건수와 좁힌 건수 비교
const fs = require('fs'), p = require('path');
const root = process.argv[2] || process.cwd();
const rs = require(p.join(root, 'tools/VibeManager/orch-recursig.js'));
const d = p.join(root, '.vibe/orch/incidents'); const incs = [];
for (const n of fs.readdirSync(d)) { if (!n.endsWith('.json')) continue; try { incs.push(JSON.parse(fs.readFileSync(p.join(d, n), 'utf8'))); } catch { /* 깨진 파일 */ } }
const prop = JSON.parse(fs.readFileSync(p.join(root, '.vibe/orch/proposals/20261130131200_INC.json'), 'utf8'));
const since = Date.parse('2026-12-01T09:37:00+09:00'); const eff = prop.effectiveMs;
const show = (label, sig, s) => { const h = rs.hits(sig, { incidents: incs, events: [], sinceMs: s }); console.log(label, 'n=', h.n, JSON.stringify(h.rules), h.items.map(i => i.id).join(',')); };
console.log('incidents', incs.length, 'file sig =', JSON.stringify(prop.recurSig.rules), 'eff', prop.effectiveAt);
show('R12 전체 12-01 09:37 이후:', { rules: ['R12'] }, since);
show('좁힌 서명 12-01 09:37 이후:', { rules: ['R12|S13|U3|stuckProp'] }, since);
show('파일 서명 12-01 09:37 이후:', prop.recurSig, since);
show('파일 서명 효력 뒤:', prop.recurSig, eff);
console.log('norm 좁힌 서명:', JSON.stringify(rs.norm({ rules: ['R12|S13|U3|stuckProp'] })));
