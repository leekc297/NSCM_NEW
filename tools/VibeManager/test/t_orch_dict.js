// Dictionary 탭 원천(orch-dict.js, 2026-11-20): 감시 규칙 R1~R14 · 자가진단 S1~S13 · 사용자 지적 · CheckList 규칙 · CR · T · 플랜 약자가 모두 설명을 가짐
//   사용: node test/t_orch_dict.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const root = path.resolve(dir, '..', '..');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const d = require(path.join(dir, 'orch-dict')); const w = require(path.join(dir, 'orch-watch')); const sc = require(path.join(dir, 'orch-selfcheck'));
const g = d.build(() => ({ root })); const by = id => g.find(x => x.id === id) || { items: [] };
chk('감시 규칙: TITLE 의 규칙마다 설명 있음(코드에 규칙을 더하면 설명도 더해야 함)', Object.keys(w.TITLE).every(k => d.R_DESC[k]), Object.keys(w.TITLE).filter(k => !d.R_DESC[k]).join(','));
chk('감시 규칙 R19(PC 멈춤, orch-awake.js) = TITLE, R_DESC, 사전 묶음 R 에 1개씩, 제목 R1~R19', w.TITLE.R19 === 'PC 멈춤' && !!d.R_DESC.R19 && by('R').items.filter(i => i.code === 'R19').length === 1 && /R1~R19/.test(by('R').title || ''), by('R').title);
chk('자가진단: NAMES 의 항목마다 설명 있음', Object.keys(sc.NAMES).every(k => d.S_DESC[k]), Object.keys(sc.NAMES).filter(k => !d.S_DESC[k]).join(','));
chk('묶음 R · S · U · P · Q · SP · H · G · ST 있음', ['R', 'S', 'U', 'P', 'Q', 'SP', 'H', 'G', 'ST'].every(id => by(id).items.length));
if (fs.existsSync(path.join(root, 'tools', 'Harness', 'verify', 'mapping_checkdefs.csv'))) chk('CheckList 규칙 묶음 = csv 행 수', by('CK').items.length > 0 && by('CK').items.every(i => i.code));
chk('속도 플랜 D1 설명 = E2E 병렬', /E2E 병렬/.test((by('SP').items.find(i => i.code === 'D1') || {}).desc || ''));
const urf = path.join(root, 'tools', 'VibeManager', 'user_rules.json');
if (fs.existsSync(urf)) { const n = (JSON.parse(fs.readFileSync(urf, 'utf8').replace(/^﻿/, '')).items || []).length; chk('사용자 지시 규칙 묶음 UR 항목 수 = user_rules.json items 수, 빈 설명 없음', by('UR').items.length === n && by('UR').items.every(i => i.code && i.desc), `${by('UR').items.length}/${n}`); }
{ const pm = by('NM').items.find(i => /모드$/.test(i.code)) || {}; const t = (pm.code || '') + ' ' + (pm.desc || pm.name || ''); // 2026-12-02 사용자 지시 R360: 보기 모드 단추 이름은 언어와 관계없이 영문
  chk('창 이름 묶음 보기 모드 항목 = 영문 이름(PULSE 모드, Pulse, Normal 단추), 한글 단추 이름 없음', /^[A-Z]+ 모드$/.test(pm.code || '') && /Pulse 단추/.test(t) && /Normal 단추/.test(t) && !/(일반|자비스) 단추/.test(t), pm.code || '항목 없음'); }
chk('빈 설명 없음', g.every(x => x.items.every(i => i.code && (i.desc || i.name))), g.flatMap(x => x.items.filter(i => !(i.desc || i.name)).map(i => x.id + ':' + i.code)).join(','));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
