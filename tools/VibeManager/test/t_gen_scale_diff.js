// 규모 등급 변경 차이 원장 시험(개선안 20261208230529_SELF, 2026-12-09) · 대상 tools/Harness/generative/scale_diff.js
//   사용: node test/t_gen_scale_diff.js [VibeManager 폴더]
//   확인 = S → L 표본 추가 테이블 수 > 0 · 같은 등급 차이 0 · 칸, 화면, 권한, 영향 화면 · 원장 md, 재생성 요청 초안 파일
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const gen = path.join(vm, '..', 'Harness', 'generative');
const SD = require(path.join(gen, 'scale_diff.js'));
const G2 = require(path.join(gen, 'g2_scope.js'));
const G3 = require(path.join(gen, 'g3_model.js'));
const P = require(path.join(gen, 'profile.js'));
let pass = 0, fail = 0;
const ok = (c, name, detail) => { if (c) { pass++; console.log(`PASS ${name}`); } else { fail++; console.log(`FAIL ${name}${detail ? ' ' + detail : ''}`); } };

const answers = { domain: 'MES', modules: ['기준정보', '작업지시', '생산실적'], regulation: ['없음'] };
const pack = G3.loadPackModel('MES');

// ① S → L 표본
const up = SD.diff('S', 'L', null, { answers, pack });
ok(up.counts.tablesAdded > 0, `① S → L 추가 테이블 ${up.counts.tablesAdded}개 > 0`);
ok(up.direction === 'up' && !up.same, '① 방향 up, 차이 있음');
ok(up.tables.added.some(t => t.name === 'SYS_AUDIT_LOG') && up.tables.added.some(t => t.name === 'SYS_NUM_RULE') && up.tables.added.some(t => t.name === 'SYS_LANG'), '① 감사 로그, 번호 규칙, 언어 표 추가');
ok(up.tables.added.some(t => t.kind === 'hist') && up.tables.added.some(t => t.kind === 'lang'), '① 업무 표의 변경 이력, 다국어 표 추가');
ok(up.columns.added.some(c => c.col === 'PLANT_CD'), '① 조직 키 S → L = 사업장 칸 PLANT_CD 추가');
const s2 = G2.build(Object.assign({ scale: 'S' }, answers), pack); const l2 = G2.build(Object.assign({ scale: 'L' }, answers), pack);
ok(up.screens.fromCount === s2.rows.length && up.screens.toCount === l2.rows.length && up.counts.screensAdded === l2.rows.length - s2.rows.length, `① 화면 ${s2.rows.length} → ${l2.rows.length}, 추가 ${up.counts.screensAdded}`);
ok(['TB_ROLE_BUTTON', 'TB_ROLE_DATA_SCOPE', 'TB_APPR_DOC'].every(n => up.perm.tablesAdded.includes(n)), '① 권한 표 TB_ROLE_BUTTON, TB_ROLE_DATA_SCOPE, TB_APPR_DOC 추가', JSON.stringify(up.perm.tablesAdded));
ok(up.perm.rolesAdded.includes('VIEWER') && up.perm.rolesAdded.includes('APPROVER') && up.perm.dataScope === '추가', '① 역할 VIEWER, APPROVER, 데이터 범위 추가');
ok(up.counts.affectedScreens > 0 && up.affected.every(a => a.why.length > 0), `① 영향 받는 생성 화면 ${up.counts.affectedScreens}개, 사유 있음`);
ok(up.profile.length === 10 && up.profile.every(p => p.from === 'S' && p.to === 'L'), '① 등급 항목 10개 S → L');

// ② 같은 등급 차이 0
for (const g of P.GRADES) {
  const d = SD.diff(g, g, null, { answers, pack });
  ok(d.same && d.total === 0 && d.direction === 'same', `② ${g} → ${g} 차이 ${d.total}건`);
}
const sameOv = SD.diff('M', 'M', { audit: 'L' }, { answers, pack });
ok(sameOv.same, '② 같은 덮어쓰기로 같은 등급 = 차이 0');

// ③ 내리기 = 올리기의 반대
const down = SD.diff('L', 'S', null, { answers, pack });
ok(down.direction === 'down' && down.counts.tablesRemoved === up.counts.tablesAdded && down.counts.tablesAdded === up.counts.tablesRemoved, '③ L → S 삭제 테이블 수 = S → L 추가 수');
ok(down.counts.colsRemoved === up.counts.colsAdded && down.counts.screensRemoved === up.counts.screensAdded, '③ L → S 칸, 화면 삭제 수 = S → L 추가 수');

// ④ 덮어쓰기만 바뀜(같은 등급 M, 새 쪽 audit=L) = 감사 표만 추가, 화면 변화 없음
const ov = SD.diff('M', 'M', null, { answers, pack, toOverrides: { audit: 'L' } });
ok(ov.profile.length === 1 && ov.profile[0].key === 'audit', '④ 등급 항목 변화 = 이력·감사 1개');
ok(ov.tables.added.map(t => t.name).sort().join() === 'SYS_AUDIT_LOG,SYS_PRIV_ACCESS_LOG' && !ov.counts.screensAdded && !ov.counts.screensRemoved, '④ 감사 로그, 개인정보 접근 기록 표만 추가, 화면 변화 0', JSON.stringify(ov.tables.added.map(t => t.name)));

// ⑤ 원장 md, 재생성 요청 초안
const md = SD.renderMd(up, { id: 'T', domain: 'MES' });
ok(['## 건수', '## 테이블', '## 칸', '## 화면', '## 권한', '## 영향 받는 생성 화면'].every(h => md.includes(h)) && md.includes('SYS_AUDIT_LOG'), '⑤ 원장 md 절 6개, 추가 표 이름');
const dr = SD.batchDraft(up, { id: 'T' });
ok(dr.status === 'draft' && /S → L/.test(dr.title) && dr.text.includes('G7') && ['id', 'at', 'after', 'gate', 'title', 'text'].every(k => k in dr), '⑤ 재생성 요청 초안 = draft, BATCH JOB 요청 칸');
const drSame = SD.batchDraft(SD.diff('S', 'S', null, { answers, pack }), {});
ok(/할 일 없음/.test(drSame.text), '⑤ 차이 0 초안 = 할 일 없음');

// ⑥ run = 파일 3개, 오류 값
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_sd_'));
try {
  fs.mkdirSync(path.join(tmp, 'vibe'));
  fs.writeFileSync(path.join(tmp, 'vibe', 'project.json'), JSON.stringify({ id: 'TSD', kind: 'generative', generative: Object.assign({ scale: 'S' }, answers) }));
  const rr = SD.run(tmp, { to: 'L', db: 'mssql', at: '2026-12-09T00:00:00Z' });
  ok(rr.files.join() === 'Doc/gen/scale_diff_S_L.md,vibe/gen/scale_diff_S_L.json,vibe/gen/regen_batch_S_L.json' && rr.files.every(f => fs.existsSync(path.join(tmp, f))), '⑥ run 파일 3개');
  ok(rr.counts.tablesAdded === up.counts.tablesAdded, '⑥ run 방언 mssql 추가 테이블 수 = oracle19c 와 같음');
  const thrown = f => { try { f(); return false; } catch { return true; } };
  ok(thrown(() => SD.run(tmp, { to: 'X', db: 'oracle19c' })), '⑥ 새 등급 값 오류 = 예외');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS  PASS ${pass}`);
process.exit(fail ? 1 : 0);
