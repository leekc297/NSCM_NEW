// 생성 흐름 시험(개선안 20261208230516_SELF, 2026-12-08) · 대상 tools/Harness/generative/g1_interview.js
//   사용: node test/t_gen_flow.js [VibeManager 폴더]
//   G1 표본: 빈 입력 1개 = 게이트 실패, 다 채움 = 게이트 통과. 출력 파일 vibe/gen/g1_input.json, Doc/gen_decisions.md 확인
//   G2 표본(개선안 20261208230517_SELF, g2_scope.js): MES S, L 화면 수 다름, 필수 화면 1개 빼면 게이트 실패
//   G3 표본(개선안 20261208230518_SELF, g3_model.js): 고아 엔터티 표본 = 게이트 실패, 순환 관계 표본 = 목록 표시
//   G3B 표본(개선안 20261208230519_SELF, g3b_tobe.js): MES S, L 권장안 또는 필요 기능 충족표 다름, 시험 모드 자동 확정, 승인 대기, G3 미통과 막힘
//   G5 표본(개선안 20261208230523_SELF_2, g5_api.js): MES S, M 흐름 DDL 대조 통과, 없는 칸 1개 넣은 표본 = 실패, G4 없음 = 막힘
//   G6 표본(개선안 20261208230524_SELF, g6_spec.js): MES S, L 흐름 요구 원장 8종 형식 검사 필수 열 누락 0, S 와 L 화면 수 차이 = 범위 원장 차이, 열 지운 표본 = 실패, G5 없음 = 막힘
//   G9 표본(개선안 20261208230527_SELF, g9_fix.js): G8 FAIL 2행 표본 = 보완 요청 항목 2건, 등록하지 않음
//   흐름 표본(개선안 20261208230528_SELF, flow.js): 승인 없으면 G4 진입 0, --test-confirm = 자동 확정 5곳 기록
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const vm = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const g1Path = path.join(vm, '..', 'Harness', 'generative', 'g1_interview.js');
const G1 = require(g1Path);
const W = require(path.join(vm, 'vm-wizard-model.js'));
let pass = 0, fail = 0;
const ok = (c, name, detail) => { if (c) { pass++; console.log(`PASS ${name}`); } else { fail++; console.log(`FAIL ${name}${detail ? ' ' + detail : ''}`); } };

// ① 질문 키 = 마법사 GENERATIVE_INPUTS(3.9.3 8종) 같은 순서
ok(G1.QUESTIONS.map(q => q.key).join() === W.GENERATIVE_INPUTS.map(i => i.key).join(), '① G1 질문 키 8개 = 마법사 생성 입력 8종', G1.QUESTIONS.map(q => q.key).join());
ok(G1.QUESTIONS.every(q => q.question && q.impact && q.examples), '① 질문마다 질문 문구, 값의 예, 영향 있음');

const full = { domain: 'MES', industry: '금속가공', scale: 'S', tenancy: 'single', modules: ['작업지시', '생산실적'], langCurrency: '한국어만', regulation: ['없음'], tobeTech: 'react18-springboot3-oracle19c' };

function mkProject(gen, extra) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 't_gen_flow_'));
  fs.mkdirSync(path.join(dir, 'vibe'));
  fs.writeFileSync(path.join(dir, 'vibe', 'project.json'), JSON.stringify(Object.assign({ id: 'GENT', kind: 'generative', generative: gen }, extra || {}), null, 2));
  return dir;
}
const runCli = dir => cp.spawnSync(process.execPath, [g1Path, dir], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
const dirs = [];
try {
  // ② 다 채움 = 통과
  const d1 = mkProject(full); dirs.push(d1);
  const c1 = runCli(d1);
  ok(c1.status === 0, '② 다 채움 = 게이트 통과(종료 코드 0)', `status ${c1.status} ${c1.stdout}${c1.stderr}`);
  const in1 = JSON.parse(fs.readFileSync(path.join(d1, 'vibe', 'gen', 'g1_input.json'), 'utf8'));
  ok(in1.gate === true && in1.empty.length === 0 && in1.bad.length === 0 && in1.answers.domain === 'MES', '② g1_input.json gate true, 빈 입력 0, 값 오류 0');
  const md1 = fs.readFileSync(path.join(d1, 'Doc', 'gen_decisions.md'), 'utf8');
  ok(/게이트 통과/.test(md1) && (md1.match(/\| 확정 \|/g) || []).length === 8, '② gen_decisions.md 확정 8행');

  // ③ 빈 입력 1개 = 실패
  const d2 = mkProject(Object.assign({}, full, { langCurrency: '' })); dirs.push(d2);
  const c2 = runCli(d2);
  ok(c2.status === 1, '③ 빈 입력 1개(언어·통화) = 게이트 실패(종료 코드 1)', `status ${c2.status}`);
  const in2 = JSON.parse(fs.readFileSync(path.join(d2, 'vibe', 'gen', 'g1_input.json'), 'utf8'));
  ok(in2.gate === false && in2.empty.join() === 'langCurrency', '③ g1_input.json 빈 입력 목록 = langCurrency', in2.empty.join());
  const md2 = fs.readFileSync(path.join(d2, 'Doc', 'gen_decisions.md'), 'utf8');
  ok(/게이트 실패/.test(md2) && /답이 필요한 입력/.test(md2) && /언어·통화\(langCurrency\)/.test(md2), '③ gen_decisions.md 답이 필요한 입력에 언어·통화');

  // ④ 빈 목록(모듈 []) 도 빈 입력
  const r4 = G1.check(Object.assign({}, full, { modules: [] }));
  ok(!r4.gate && r4.empty.join() === 'modules', '④ 모듈 빈 목록 = 빈 입력');
  // ⑤ 값 오류(규모 등급 X) = 실패
  const r5 = G1.check(Object.assign({}, full, { scale: 'X' }));
  ok(!r5.gate && r5.bad.length === 1 && r5.bad[0].key === 'scale', '⑤ 규모 등급 X = 값 오류 실패');
  // ⑥ generative 칸 없이 최상위 키, paths.doc 지정
  const d3 = fs.mkdtempSync(path.join(os.tmpdir(), 't_gen_flow_')); dirs.push(d3);
  fs.mkdirSync(path.join(d3, 'vibe'));
  fs.writeFileSync(path.join(d3, 'vibe', 'project.json'), JSON.stringify(Object.assign({ id: 'GENT2', kind: 'generative', paths: { doc: 'Docs' } }, full)));
  const r6 = G1.run(d3);
  ok(r6.gate && fs.existsSync(path.join(d3, 'Docs', 'gen_decisions.md')), '⑥ 최상위 키 입력 + paths.doc = Docs/gen_decisions.md');
  // ⑦ 종류가 generative 아니면 오류
  const d4 = mkProject(full, { kind: 'conversion' }); dirs.push(d4);
  let thrown = false; try { G1.run(d4); } catch (e) { thrown = /generative 아님/.test(e.message); }
  ok(thrown, '⑦ 종류 conversion = 오류');
  // ⑧ 모듈 자가 시험
  const st = cp.spawnSync(process.execPath, [g1Path, '--selftest'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  ok(st.status === 0, '⑧ g1_interview.js --selftest 종료 코드 0', st.stdout);

  // G2 범위 원장(개선안 20261208230517_SELF): MES S, L 화면 수 다름, 필수 화면 1개 빼면 게이트 실패
  const g2Path = path.join(vm, '..', 'Harness', 'generative', 'g2_scope.js');
  const G2 = require(g2Path);
  const runG2 = (dir, more) => cp.spawnSync(process.execPath, [g2Path, dir].concat(more || []), { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  const mesMods = ['기준정보', '작업지시', '생산실적', '재고'];
  const dS = mkProject(Object.assign({}, full, { scale: 'S', modules: mesMods })); dirs.push(dS);
  const cS = runG2(dS);
  ok(cS.status === 0, '⑨ G2 MES S = 게이트 통과(종료 코드 0)', `status ${cS.status} ${cS.stdout}${cS.stderr}`);
  const jS = JSON.parse(fs.readFileSync(path.join(dS, 'vibe', 'gen', 'g2_scope.json'), 'utf8'));
  const csvS = fs.readFileSync(path.join(dS, 'vibe', 'gen', 'scope.csv'), 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
  ok(csvS[0] === '모듈,화면ID,이름,패턴,필수,등급 출처' && csvS.length - 1 === jS.screenCount, '⑨ scope.csv 머리글 6칸, 행 수 = g2_scope.json 화면 수', `${csvS[0]} rows ${csvS.length - 1} count ${jS.screenCount}`);
  const dL = mkProject(Object.assign({}, full, { scale: 'L', modules: mesMods })); dirs.push(dL);
  const cL = runG2(dL);
  const jL = JSON.parse(fs.readFileSync(path.join(dL, 'vibe', 'gen', 'g2_scope.json'), 'utf8'));
  ok(cL.status === 0 && jL.gate && jL.screenCount !== jS.screenCount && jL.screenCount > jS.screenCount, `⑩ MES L 화면 수 ${jL.screenCount} ≠ S ${jS.screenCount}`, `status ${cL.status}`);
  // 팩 원장과 대조: 필수 수 = 고른 모듈의 include_<등급> '필수' 행 수
  const packRows = G2.readCsv(path.join(G2.PACKS_DEFAULT, 'mes', 'modules.csv')).filter(r => ['MD', 'WO', 'PRD', 'INV'].includes(r.module_id));
  ok(jS.requiredCount === packRows.filter(r => r.include_S === '필수').length && jL.requiredCount === packRows.filter(r => r.include_L === '필수').length, '⑩ 필수 수 = 팩 modules.csv include_S, include_L 필수 행 수', `${jS.requiredCount}/${jL.requiredCount}`);
  // ⑪ 필수 화면 1개 빼면 실패(screensExclude)
  const drop = packRows.find(r => r.include_S === '필수').screen_key;
  const dX = mkProject(Object.assign({}, full, { scale: 'S', modules: mesMods, screensExclude: [drop] })); dirs.push(dX);
  const cX = runG2(dX);
  const jX = JSON.parse(fs.readFileSync(path.join(dX, 'vibe', 'gen', 'g2_scope.json'), 'utf8'));
  ok(cX.status === 1 && jX.gate === false && jX.missing.join() === drop, `⑪ 필수 화면 ${drop} 뺌 = 게이트 실패, 누락 목록 = ${drop}`, `status ${cX.status} missing ${jX.missing.join()}`);
  // ⑫ 사람이 scope.csv 에서 필수 행 1개 지운 뒤 --check = 실패
  const pS = path.join(dS, 'vibe', 'gen', 'scope.csv');
  fs.writeFileSync(pS, '﻿' + csvS.filter(l => !l.split(',')[1] || l.split(',')[1] !== drop).join('\r\n') + '\r\n', 'utf8');
  const cC = runG2(dS, ['--check']);
  const jC = JSON.parse(fs.readFileSync(path.join(dS, 'vibe', 'gen', 'g2_scope.json'), 'utf8'));
  ok(cC.status === 1 && jC.mode === 'check' && jC.missing.join() === drop, `⑫ scope.csv 필수 행 ${drop} 지움 --check = 실패`, `status ${cC.status} ${cC.stdout}`);
  // ⑬ 선택 화면은 screensAdd 에 있을 때만 들어감
  const opt = packRows.find(r => r.include_S === '선택').screen_key;
  const r13a = G2.build(Object.assign({}, full, { scale: 'S', modules: mesMods }), G2.loadPack('MES'));
  const r13b = G2.build(Object.assign({}, full, { scale: 'S', modules: mesMods }), G2.loadPack('MES'), { screensAdd: [opt] });
  ok(!r13a.rows.some(x => x['화면ID'] === opt) && r13b.rows.some(x => x['화면ID'] === opt) && r13b.rows.length === r13a.rows.length + 1, `⑬ 선택 화면 ${opt} = screensAdd 일 때만 범위`);
  // ⑭ 팩에 없는 모듈 = 실패, SCM 팩도 읽힘
  const r14 = G2.build(Object.assign({}, full, { modules: ['없는모듈'] }), G2.loadPack('MES'));
  ok(!G2.check(r14.rows, r14.required, r14.badModules).gate && r14.badModules.join() === '없는모듈', '⑭ 팩에 없는 모듈 = 실패');
  const scm = G2.loadPack('SCM');
  const r14b = G2.build({ scale: 'S', modules: [scm.rows[0].module_name] }, scm);
  ok(r14b.rows.length > 0 && G2.check(r14b.rows, r14b.required, r14b.badModules).gate, `⑭ SCM 팩 ${scm.rows[0].module_name} S = 통과 ${r14b.rows.length}개`);
  // ⑮ 모듈 자가 시험
  const st2 = cp.spawnSync(process.execPath, [g2Path, '--selftest'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  ok(st2.status === 0, '⑮ g2_scope.js --selftest 종료 코드 0', st2.stdout);

  // G3 도메인 모델(개선안 20261208230518_SELF, g3_model.js): 고아 표본 = 실패, 순환 표본 = 표시
  const g3Path = path.join(vm, '..', 'Harness', 'generative', 'g3_model.js');
  const runG3 = (dir, more) => cp.spawnSync(process.execPath, [g3Path, dir].concat(more || []), { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  // 표본 팩: TST 모듈 화면 3개. 엔터티 A, B(B → A), C(관계 없음) = 고아 C. CYC 모듈: X → Y → Z → X 순환
  const packs = fs.mkdtempSync(path.join(os.tmpdir(), 't_gen_flow_pack_')); dirs.push(packs);
  const pk = path.join(packs, 'tst'); fs.mkdirSync(path.join(pk, 'rules'), { recursive: true });
  const H = 'module_id,module_name,screen_key,screen_name,pattern,entities,process_step,include_S,include_M,include_L,include_E,row_status,note';
  fs.writeFileSync(path.join(pk, 'modules.csv'), [H,
    'TST,시험,T_A,A 관리,query_grid,A,1,필수,필수,필수,필수,초안,', 'TST,시험,T_B,B 관리,query_grid,B,1,필수,필수,필수,필수,초안,', 'TST,시험,T_C,C 관리,query_grid,C,1,필수,필수,필수,필수,초안,',
    'CYC,순환,C_X,X 관리,query_grid,X;Y;Z,1,필수,필수,필수,필수,초안,'].join('\r\n') + '\r\n', 'utf8');
  const EH = 'entity_id,entity_name,attr_id,attr_name,attr_type,attr_required,min_grade,rel_target,rel_kind,status_rule,row_status,note';
  fs.writeFileSync(path.join(pk, 'entities.csv'), [EH,
    'A,에이,,,,,S,,,,초안,', 'A,에이,A_CD,에이 코드,code,Y,S,,,,초안,', 'A,에이,A_STATUS,상태,code,Y,S,,,state_transitions.csv A,초안,', 'A,에이,A_M,중소 칸,text,,M,,,,초안,',
    'B,비,,,,,S,A,N:1,,초안,', 'C,씨,,,,,S,,,,초안,',
    'X,엑스,,,,,S,Y,N:1,,초안,', 'Y,와이,,,,,S,Z,N:1,,초안,', 'Z,제트,,,,,S,X,N:1,,초안,'].join('\r\n') + '\r\n', 'utf8');
  fs.writeFileSync(path.join(pk, 'rules', 'state_transitions.csv'), ['rule_key,entity_id,status_field,from_status,to_status,action,role,min_grade,row_status,note',
    'A_STATUS,A,A_STATUS,,대기,등록,담당,S,초안,', 'A_STATUS,A,A_STATUS,대기,확정,확정,담당,S,초안,', 'A_STATUS,A,A_STATUS,확정,대기,취소,담당,L,초안,'].join('\r\n') + '\r\n', 'utf8');
  const tst = Object.assign({}, full, { domain: 'TST', scale: 'S' });
  // ⑯ 고아 표본 = 실패
  const dO = mkProject(Object.assign({}, tst, { modules: ['시험'] })); dirs.push(dO);
  const cO = runG3(dO, ['--packs', packs]);
  const jO = JSON.parse(fs.readFileSync(path.join(dO, 'vibe', 'gen', 'model.json'), 'utf8'));
  ok(cO.status === 1 && jO.gate === false && jO.orphans.join() === 'C' && jO.entityCount === 3, '⑯ G3 고아 표본(C 관계 없음) = 게이트 실패(종료 코드 1), 고아 목록 = C', `status ${cO.status} ${cO.stdout}${cO.stderr}`);
  ok(/고아 엔터티 1건 \(C\)/.test(cO.stdout), '⑯ 출력 줄에 고아 엔터티 C', cO.stdout);
  // ⑰ 순환 표본 = 표시(게이트에 넣지 않음)
  const dY = mkProject(Object.assign({}, tst, { modules: ['순환'] })); dirs.push(dY);
  const cY = runG3(dY, ['--packs', packs]);
  const jY = JSON.parse(fs.readFileSync(path.join(dY, 'vibe', 'gen', 'model.json'), 'utf8'));
  ok(cY.status === 0 && jY.gate === true && jY.cycles.length === 1 && jY.cycles[0].slice().sort().join() === 'X,Y,Z', '⑰ G3 순환 표본(X → Y → Z → X) = 순환 1건 표시, 게이트 통과', `status ${cY.status} cycles ${JSON.stringify(jY.cycles)}`);
  ok(/순환 관계 1건 \(/.test(cY.stdout), '⑰ 출력 줄에 순환 관계 1건', cY.stdout);
  // ⑱ 속성 등급, 실효 프로필 추가 속성, 상태 전이 등급
  const dP = mkProject(Object.assign({}, tst, { modules: ['시험', '순환'] })); dirs.push(dP);
  runG3(dP, ['--packs', packs]);
  const jP = JSON.parse(fs.readFileSync(path.join(dP, 'vibe', 'gen', 'model.json'), 'utf8'));
  const eA = jP.entities.find(e => e.id === 'A');
  ok(eA && !eA.attrs.some(x => x.id === 'A_M') && eA.attrs.some(x => x.id === 'REG_ID' && x.source === 'profile:audit') && jP.transitionCount === 2, '⑱ S 등급 = M 속성 없음, 감사 칸 추가, 상태 전이 S 2건', `trans ${jP.transitionCount}`);
  const dPL = mkProject(Object.assign({}, tst, { modules: ['시험'], scale: 'L' })); dirs.push(dPL);
  runG3(dPL, ['--packs', packs]);
  const jPL = JSON.parse(fs.readFileSync(path.join(dPL, 'vibe', 'gen', 'model.json'), 'utf8'));
  const eAL = jPL.entities.find(e => e.id === 'A');
  ok(eAL.attrs.some(x => x.id === 'A_M') && eAL.attrs.some(x => x.id === 'COMPANY_CD' && x.source === 'profile:orgKey') && jPL.transitionCount === 3, '⑱ L 등급 = M 속성, 회사 코드 칸, 상태 전이 3건');
  // ⑲ 확정 2: 사람이 model.json 에 C → A 관계를 넣고 --check = 통과
  jO.relations.push({ from: 'C', to: 'A', kind: 'N:1' });
  fs.writeFileSync(path.join(dO, 'vibe', 'gen', 'model.json'), JSON.stringify(jO, null, 2));
  const cK = runG3(dO, ['--check']);
  const jK = JSON.parse(fs.readFileSync(path.join(dO, 'vibe', 'gen', 'model.json'), 'utf8'));
  ok(cK.status === 0 && jK.mode === 'check' && jK.orphans.length === 0, '⑲ model.json 관계 추가 뒤 --check = 고아 0 통과', `status ${cK.status} ${cK.stdout}${cK.stderr}`);
  // ⑳ 실제 MES 팩 M 등급 = 고아 0, 모듈 자가 시험
  const dM = mkProject(Object.assign({}, full, { scale: 'M', modules: mesMods })); dirs.push(dM);
  const cM = runG3(dM);
  ok(cM.status === 0, '⑳ MES M(기준정보, 작업지시, 생산실적, 재고) = 고아 0 통과', `${cM.stdout}${cM.stderr}`);
  const st3 = cp.spawnSync(process.execPath, [g3Path, '--selftest'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  ok(st3.status === 0, '⑳ g3_model.js --selftest 종료 코드 0', st3.stdout);

  // G3B TO-BE 구성 확정 승인 지점 3(개선안 20261208230519_SELF, g3b_tobe.js, 결정 D26)
  //   MES S 와 L = 권장안 또는 필요 기능 충족표 다름. 시험 모드 = 권장안 자동 확정 + tobe_stack.json, TO-BE RULE 초안
  //   S 등급은 모듈 '작업지시, 생산실적' 조합이 G3 통과
  const g3bPath = path.join(vm, '..', 'Harness', 'generative', 'g3b_tobe.js');
  const runG3B = (dir, more) => cp.spawnSync(process.execPath, [g3bPath, dir].concat(more || []), { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  const tbMods = ['작업지시', '생산실적'];
  const tb = {};
  for (const sc of ['S', 'L']) {
    const d = mkProject(Object.assign({}, full, { scale: sc, modules: tbMods, testMode: true })); dirs.push(d);
    const g3r = runG3(d);
    const c = runG3B(d);
    const j = JSON.parse(fs.readFileSync(path.join(d, 'vibe', 'gen', 'tobe_proposal.json'), 'utf8'));
    tb[sc] = { d, c, j, g3: g3r.status };
    ok(g3r.status === 0 && c.status === 0 && j.status === 'confirmed' && j.autoConfirmed === true && j.mode === 'test' && j.approvalPoint.no === 3,
      `㉑ G3B MES ${sc} 시험 모드 = 권장안 ${j.recommended} 자동 확정(승인 지점 3)`, `g3 ${g3r.status} status ${c.status} ${c.stdout}${c.stderr}`);
    const stack = path.join(d, 'vibe', 'tobe_stack.json'); const reg = path.join(d, 'vibe', 'rules', 'tobe_rule_registry.csv');
    const sj = fs.existsSync(stack) ? JSON.parse(fs.readFileSync(stack, 'utf8')) : null;
    const rl = fs.existsSync(reg) ? fs.readFileSync(reg, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean) : [];
    ok(sj && sj.plan === j.recommended && sj.by === '시험 모드 자동 확정' && rl.length > 1 && /^rule_id,/.test(rl[0]) && rl.slice(1).every(l => l.includes('초안')),
      `㉑ MES ${sc} commit = vibe/tobe_stack.json(안 ${sj && sj.plan}), TO-BE RULE 초안 ${rl.length - 1}행`);
  }
  const covKey = j => JSON.stringify(j.coverageTable.map(r => [r.id, r.required, Object.values(r.plans)]));
  ok(tb.S.j.recommended !== tb.L.j.recommended || covKey(tb.S.j) !== covKey(tb.L.j),
    `㉒ MES S 와 L 권장안 또는 필요 기능 충족표 다름(S ${tb.S.j.recommended} 기능 ${tb.S.j.coverageTable.length}개, L ${tb.L.j.recommended} 기능 ${tb.L.j.coverageTable.length}개)`);
  ok(tb.L.j.needs.some(n => n.id === 'audit' && n.required && /profile:audit/.test(n.source)) && !tb.S.j.needs.some(n => /profile:/.test(n.source)),
    '㉒ 실효 프로필 반영 = L 감사 이력 필수(profile:audit), S 프로필 기능 없음');
  // ㉓ 시험 모드 아님 = 승인 대기, tobe_stack.json 없음 → --commit <권장안> 로 사람 확정
  const dA = mkProject(Object.assign({}, full, { scale: 'L', modules: tbMods })); dirs.push(dA);
  runG3(dA);
  const cA = runG3B(dA);
  const jA = JSON.parse(fs.readFileSync(path.join(dA, 'vibe', 'gen', 'tobe_proposal.json'), 'utf8'));
  ok(cA.status === 0 && jA.status === 'pending' && jA.mode === 'approval' && !fs.existsSync(path.join(dA, 'vibe', 'tobe_stack.json')), '㉓ 시험 모드 아님 = 승인 대기, tobe_stack.json 만들지 않음', `${cA.stdout}${cA.stderr}`);
  const cA2 = runG3B(dA, ['--commit', jA.plans[1].id]);
  const sA = JSON.parse(fs.readFileSync(path.join(dA, 'vibe', 'tobe_stack.json'), 'utf8'));
  ok(cA2.status === 0 && sA.plan === jA.plans[1].id && sA.by === '사람 확정', `㉓ --commit 대안 ${jA.plans[1].id} = 사람 확정`, `${cA2.stdout}${cA2.stderr}`);
  // ㉔ G3 게이트 미통과(TST 표본 팩 = 고아 C) = 막힘(종료 코드 1), G3 없음 = 막힘
  const dB = mkProject(Object.assign({}, tst, { modules: ['시험'], testMode: true })); dirs.push(dB);
  runG3(dB, ['--packs', packs]);
  const cB = runG3B(dB);
  const jB = JSON.parse(fs.readFileSync(path.join(dB, 'vibe', 'gen', 'tobe_proposal.json'), 'utf8'));
  ok(cB.status === 1 && jB.status === 'blocked' && !fs.existsSync(path.join(dB, 'vibe', 'tobe_stack.json')), '㉔ G3 게이트 미통과 = 막힘(종료 코드 1), 확정 안 함', `${cB.stdout}${cB.stderr}`);
  // ㉔ MES S + 기준정보 시험 모드 = G3 통과(PROD_RESULT → PROCESS), G3B 권장안 자동 확정
  const dMS = mkProject(Object.assign({}, full, { scale: 'S', modules: mesMods, testMode: true })); dirs.push(dMS);
  const g3MS = runG3(dMS);
  const cMS = runG3B(dMS);
  const jMS = JSON.parse(fs.readFileSync(path.join(dMS, 'vibe', 'gen', 'tobe_proposal.json'), 'utf8'));
  ok(g3MS.status === 0 && cMS.status === 0 && jMS.status === 'confirmed' && jMS.autoConfirmed === true && fs.existsSync(path.join(dMS, 'vibe', 'tobe_stack.json')),
    '㉔ MES S + 기준정보 시험 모드 = G3 통과, G3B 권장안 자동 확정', `g3 ${g3MS.status} ${g3MS.stdout}${g3MS.stderr} g3b ${cMS.status} ${cMS.stdout}${cMS.stderr}`);
  const dN = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dN);
  ok(runG3B(dN).status === 1, '㉔ G3 model.json 없음 = 막힘(종료 코드 1)');
  const st4 = cp.spawnSync(process.execPath, [g3bPath, '--selftest'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  ok(st4.status === 0, '㉔ g3b_tobe.js --selftest 종료 코드 0', st4.stdout);

  // G5 API 계약(개선안 20261208230523_SELF_2, g5_api.js): MES 흐름 G3 → G4 → G5 = DDL 대조 통과, 없는 칸 1개 넣은 표본 = 실패
  const g4Path = path.join(vm, '..', 'Harness', 'generative', 'g4_db.js');
  const g5Path = path.join(vm, '..', 'Harness', 'generative', 'g5_api.js');
  const runG4 = dir => cp.spawnSync(process.execPath, [g4Path, dir], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  const runG5 = (dir, more) => cp.spawnSync(process.execPath, [g5Path, dir].concat(more || []), { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  const readApi = d => fs.readFileSync(path.join(d, 'vibe', 'gen', 'api.csv'), 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
  const readContract = d => JSON.parse(fs.readFileSync(path.join(d, 'vibe', 'gen', 'api_contract.json'), 'utf8'));
  const g5 = {};
  for (const [sc, mods] of [['S', tbMods], ['M', mesMods]]) {
    const d = mkProject(Object.assign({}, full, { scale: sc, modules: mods })); dirs.push(d);
    const s3 = runG3(d).status; const s4 = runG4(d).status; const c = runG5(d);
    const j = readContract(d); const lines = readApi(d);
    g5[sc] = { d, j, lines };
    ok(s3 === 0 && s4 === 0 && c.status === 0 && j.gate === true && j.missing.length === 0 && j.noApi.length === 0 && j.noTable.length === 0,
      `㉕ G5 MES ${sc} G3 → G4 → G5 = 게이트 통과, 화면 ${j.screenCount}개, API ${j.apiCount}개, SP ${j.procCount}개`, `g3 ${s3} g4 ${s4} g5 ${c.status} ${c.stdout}${c.stderr}`);
    ok(lines[0] === '화면ID,API,방식,입력 칸,출력 칸,SP 또는 SQL 이름' && lines.length - 1 === j.apiCount && j.screens.every(s => lines.some(l => l.startsWith(s.id + ','))),
      `㉕ MES ${sc} api.csv 머리글 6칸, 행 수 = API 수, 범위 화면마다 행 있음`, `${lines[0]} rows ${lines.length - 1}`);
  }
  // ㉖ 검증 항목 v1: 없는 칸 1개 넣은 표본 --check = 실패, 목록에 그 칸
  const dG = g5.S.d;
  const bad = g5.S.lines.slice();
  const cols = bad[1].split(',');
  cols[3] = (cols[3] ? cols[3] + ';' : '') + 'WORK_ORDER.NO_SUCH_COL';
  bad[1] = cols.join(',');
  fs.writeFileSync(path.join(dG, 'vibe', 'gen', 'api.csv'), '﻿' + bad.join('\r\n') + '\r\n', 'utf8');
  const cBad = runG5(dG, ['--check']);
  const jBad = readContract(dG);
  ok(cBad.status === 1 && jBad.gate === false && jBad.mode === 'check' && jBad.missing.length === 1 && jBad.missing[0].ref === 'WORK_ORDER.NO_SUCH_COL' && /칸 NO_SUCH_COL 없음/.test(jBad.missing[0].why),
    '㉖ api.csv 에 DDL 에 없는 칸 WORK_ORDER.NO_SUCH_COL 1개 = --check 게이트 실패(종료 코드 1), 없는 칸 목록 1건', `status ${cBad.status} ${cBad.stdout}${cBad.stderr}`);
  ok(/없는 칸 .*WORK_ORDER\.NO_SUCH_COL/.test(cBad.stdout), '㉖ 출력 줄에 없는 칸 WORK_ORDER.NO_SUCH_COL', cBad.stdout);
  // ㉗ 원래 api.csv 로 되돌리면 --check 통과
  fs.writeFileSync(path.join(dG, 'vibe', 'gen', 'api.csv'), '﻿' + g5.S.lines.join('\r\n') + '\r\n', 'utf8');
  ok(runG5(dG, ['--check']).status === 0 && readContract(dG).missing.length === 0, '㉗ 원래 api.csv --check = 통과');
  // ㉘ G4 db_design.json 없음 = 막힘
  const dZ = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dZ);
  runG3(dZ);
  const cZ = runG5(dZ);
  ok(cZ.status === 1 && readContract(dZ).status === 'blocked' && !fs.existsSync(path.join(dZ, 'vibe', 'gen', 'api.csv')), '㉘ G4 db_design.json 없음 = 막힘(종료 코드 1), api.csv 만들지 않음', `${cZ.stdout}${cZ.stderr}`);
  const st5 = cp.spawnSync(process.execPath, [g5Path, '--selftest'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  ok(st5.status === 0, '㉘ g5_api.js --selftest 종료 코드 0', st5.stdout);

  // G6 요구 원장(개선안 20261208230524_SELF, g6_spec.js): MES S, L 흐름 G2 → G3 → G4 → G5 → G6 = 형식 검사 필수 열 누락 0, S 와 L 화면 수 차이 = 범위 원장 차이
  const g6Path = path.join(vm, '..', 'Harness', 'generative', 'g6_spec.js');
  const G6 = require(g6Path);
  const runG6 = (dir, more) => cp.spawnSync(process.execPath, [g6Path, dir].concat(more || []), { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  const C6 = G6.loadContract();
  const readSpec = (d, f) => fs.readFileSync(path.join(d, 'Doc', 'spec', f), 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
  const g6 = {};
  for (const sc of ['S', 'L']) {
    const d = mkProject(Object.assign({}, full, { scale: sc, modules: tbMods })); dirs.push(d);
    const pre = [runG2(d).status, runG3(d).status, runG4(d).status, runG5(d).status];
    const c = runG6(d);
    const j = JSON.parse(fs.readFileSync(path.join(d, 'vibe', 'gen', 'spec_pack.json'), 'utf8'));
    const scope = fs.readFileSync(path.join(d, 'vibe', 'gen', 'scope.csv'), 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean).length - 1;
    g6[sc] = { d, j, scope, screens: readSpec(d, 'screens.csv').length - 1 };
    ok(pre.every(x => x === 0) && c.status === 0 && j.gate === true && j.status === 'pending' && j.approvalPoint.no === 5,
      `㉙ G6 MES ${sc} G2 → G3 → G4 → G5 → G6 = 형식 검사 통과, 확정 대기(승인 지점 5)`, `pre ${pre.join('/')} g6 ${c.status} ${c.stdout}${c.stderr}`);
    ok(j.missingCols.length === 0 && j.emptyCells.length === 0 && j.badValues.length === 0 && j.badSource.length === 0 && j.dupKeys.length === 0 && j.noFile.length === 0 && j.noSource.length === 0,
      `㉙ MES ${sc} 형식 검사 필수 열 누락 0, 필수 칸 빈 값 0, 허용 값 밖 0, 없는 원천 0, 키 중복 0, 원천 없는 행 0`, JSON.stringify({ m: j.missingCols, e: j.emptyCells.slice(0, 3), b: j.badValues.slice(0, 3) }));
    const heads = G6.FILES.every(f => readSpec(d, f)[0] === G6.columnsOf(C6, f).join(','));
    const draft = G6.FILES.filter(f => f !== 'sources.csv').every(f => G2.readCsv(path.join(d, 'Doc', 'spec', f)).every(x => x.row_status === '초안' && /^SRC\d{3}$/.test(x.source_id)));
    ok(heads && draft && G6.FILES.every(f => j.rowCount[f] > 0), `㉙ MES ${sc} 8종 머리글 = specpack_v1 열, 행마다 row_status 초안 + source_id, 8종 행 있음`, JSON.stringify(j.rowCount));
  }
  ok(g6.S.screens === g6.S.scope && g6.L.screens === g6.L.scope && g6.L.screens - g6.S.screens === g6.L.scope - g6.S.scope && g6.L.screens !== g6.S.screens,
    `㉚ MES S 와 L screens.csv 화면 수 차이 ${g6.L.screens - g6.S.screens} = 범위 원장 scope.csv 차이 ${g6.L.scope - g6.S.scope}(S ${g6.S.screens}, L ${g6.L.screens})`);
  // ㉛ 사람이 controls.csv 필수 열 label 을 지운 뒤 --check = 실패, 되돌리면 통과
  const ctlFile = path.join(g6.S.d, 'Doc', 'spec', 'controls.csv');
  const ctlOrig = fs.readFileSync(ctlFile, 'utf8');
  const ctlRows = G2.readCsv(ctlFile);
  const cols6 = G6.columnsOf(C6, 'controls.csv').filter(x => x !== 'label');
  fs.writeFileSync(ctlFile, G6.toCsv(cols6, ctlRows), 'utf8');
  const cDrop = runG6(g6.S.d, ['--check']);
  const jDrop = JSON.parse(fs.readFileSync(path.join(g6.S.d, 'vibe', 'gen', 'spec_pack.json'), 'utf8'));
  ok(cDrop.status === 1 && jDrop.mode === 'check' && jDrop.missingCols.length === 1 && jDrop.missingCols[0].file === 'controls.csv' && jDrop.missingCols[0].col === 'label',
    '㉛ controls.csv 필수 열 label 지움 --check = 실패(종료 코드 1), 열 누락 1건', `status ${cDrop.status} ${cDrop.stdout}`);
  fs.writeFileSync(ctlFile, ctlOrig, 'utf8');
  ok(runG6(g6.S.d, ['--check']).status === 0, '㉛ 원래 controls.csv --check = 통과');
  // ㉜ G5 api_contract.json 없음 = 막힘
  const dY6 = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dY6);
  runG3(dY6); runG4(dY6);
  const cY6 = runG6(dY6);
  ok(cY6.status === 1 && !fs.existsSync(path.join(dY6, 'Doc', 'spec', 'screens.csv')), '㉜ G5 api_contract.json 없음 = 막힘(종료 코드 1), 요구 원장 만들지 않음', `${cY6.stdout}${cY6.stderr}`);
  const st6 = cp.spawnSync(process.execPath, [g6Path, '--selftest'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  ok(st6.status === 0, '㉜ g6_spec.js --selftest 종료 코드 0', st6.stdout);

  // G9 보완 요청 초안(개선안 20261208230527_SELF, g9_fix.js): G8 FAIL 2행 표본 = 요청 항목 2건, 파일만 만들고 등록하지 않음
  const g9Path = path.join(vm, '..', 'Harness', 'generative', 'g9_fix.js');
  const d9 = mkProject(full); dirs.push(d9);
  fs.mkdirSync(path.join(d9, 'vibe', 'gen'), { recursive: true });
  fs.writeFileSync(path.join(d9, 'vibe', 'gen', 'test.json'), JSON.stringify({ step: 'G8', gate: false, screens: [{ id: 'WO_LIST', ok: true, steps: [{ name: '원장', code: 0 }, { name: '판정', code: 0 }, { name: 'CheckList 문서', code: 0 }] }] }));
  fs.mkdirSync(path.join(d9, 'Doc', 'verify', 'WO_LIST'), { recursive: true });
  fs.writeFileSync(path.join(d9, 'Doc', 'verify', 'WO_LIST', 'verify_ledger.csv'), 'row_id,method,result,target,expected\nR1,STATIC,PASS,조회,ok\nR2,STATIC,FAIL,저장 버튼,저장 뒤 재조회\nR3,"E2E, smoke",NOT_RUN,화면 열기,열림\nR4,META,FAIL,작업지시 그리드,"열 12개, 순서 같음"\n');
  const c9 = cp.spawnSync(process.execPath, [g9Path, d9], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  const j9 = JSON.parse(fs.readFileSync(path.join(d9, 'vibe', 'gen', 'fix_requests.json'), 'utf8'));
  const keys9 = ['id', 'at', 'after', 'gate', 'title', 'text', 'sessions', 'pending', 'confirm'];
  ok(c9.status === 1 && j9.status === 'draft' && j9.requests.length === 2 && j9.requests.map(x => x.row).join() === 'R2,R4' && j9.counts.e2eUnverifiedSkipped === 1,
    `㉝ G9 FAIL 2행 표본 = 요청 항목 2건(E2E 미검증 1행 제외)`, `status ${c9.status} ${c9.stdout}${c9.stderr} rows ${j9.requests.map(x => x.row).join()}`);
  ok(j9.requests.every(x => keys9.every(k => k in x) && /^BQ\d{8}_\d{6}_G9_\d{2}$/.test(x.id) && /g8_test\.js .* --screens WO_LIST/.test(x.text)) && j9.registered === null,
    '㉝ 요청 = batch_requests.json 형식, 끝난 기준 = 같은 G8 게이트, 등록 안 함');
  const st9 = cp.spawnSync(process.execPath, [g9Path, '--selftest'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  ok(st9.status === 0, '㉝ g9_fix.js --selftest 종료 코드 0', st9.stdout);

  // 생성 흐름 실행기(개선안 20261208230528_SELF, flow.js): 승인 없으면 G4 진입 0, --test-confirm = 자동 확정 5곳 기록
  const flowPath = path.join(vm, '..', 'Harness', 'generative', 'flow.js');
  const runFlow = (dir, more) => cp.spawnSync(process.execPath, [flowPath, dir].concat(more || []), { encoding: 'utf8', windowsHide: true, timeout: 120000 });
  const readState = d => JSON.parse(fs.readFileSync(path.join(d, 'vibe', 'gen', 'state.json'), 'utf8'));
  const readAppr = d => { const f = path.join(d, 'vibe', 'gen', 'approvals.jsonl'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)) : []; };
  const noG4 = d => !readState(d).steps.G4 && !fs.existsSync(path.join(d, 'vibe', 'gen', 'db', 'db_design.json'));
  const dF = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dF);
  const f1 = runFlow(dF);
  const s1 = readState(dF);
  ok(f1.status === 3 && s1.status === 'waiting' && s1.waiting.point === 1 && !s1.steps.G3 && noG4(dF), '㉞ flow 승인 없음 = 확정 1 범위 대기(종료 코드 3), G3, G4 진입 0', `status ${f1.status} ${f1.stdout}${f1.stderr}`);
  const f2 = runFlow(dF, ['--approve', '1', '--by', '시험자']);
  const f3 = runFlow(dF, ['--approve', '2', '--by', '시험자']);
  const s3 = readState(dF);
  ok(f2.status === 3 && f3.status === 3 && s3.waiting.point === 3 && s3.steps.G3B.status === 'done' && s3.steps.G3B.tobe.status === 'pending' && noG4(dF),
    '㉞ 확정 1, 2 뒤 TO-BE 구성 확정 3 대기 = G4 진입 0, DB 설계 파일 없음', `${f3.stdout}${f3.stderr}`);
  const a3 = readAppr(dF);
  ok(a3.length === 2 && a3.every(x => x.auto === false && x.by === '시험자' && x.at), '㉞ approvals.jsonl 사람 확정 2건(지점, 확정한 사람, 시각)');
  const dT = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dT);
  const fT = runFlow(dT, ['--test-confirm', '--until', 'G6']);
  const sT = readState(dT); const aT = readAppr(dT);
  ok(fT.status === 0 && aT.length === 5 && aT.map(x => x.point).join() === '1,2,3,4,5' && aT.every(x => x.auto === true && x.by === '시험 모드 자동 확정' && x.at),
    '㉟ flow --test-confirm = 자동 확정 5곳 기록(auto true)', `status ${fT.status} ${fT.stdout}${fT.stderr} points ${aT.map(x => x.point).join()}`);
  ok(['G1', 'G2', 'G3', 'G3B', 'G4', 'G4A', 'G5', 'G6'].every(k => sT.steps[k] && sT.steps[k].gate === true) && !sT.steps.G7 && sT.status === 'paused',
    '㉟ G1 ~ G6 게이트 통과, --until G6 = G7 진입 0', JSON.stringify(Object.fromEntries(Object.entries(sT.steps).map(([k, v]) => [k, v.status]))));
  const stF = cp.spawnSync(process.execPath, [flowPath, '--selftest'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  ok(stF.status === 0, '㉟ flow.js --selftest 종료 코드 0', stF.stdout);
  ok(sT.dbCompile && sT.dbCompile.status === 'unmeasured' && sT.dbCompile.code === 3, '㉟ 실제 g4_db.js --compile 컴파일 환경 결정 없음 = 미측정(종료 코드 3) 기록 뒤 G5 진행', JSON.stringify(sT.dbCompile));

  // ㊱ 지점 4 DB 설계 확정 직후 g4_db.js --compile 1회(개선안 20261213182737_SELF). 가짜 실행기로 종료 코드 바꿈
  const FLOW = require(flowPath);
  const fakeRun = (ran, compileCode) => (step, root, args) => {
    ran.push(step.id + (args.length ? ' ' + args.join(' ') : ''));
    if (step.id === 'G3B') {
      const f = path.join(root, 'vibe', 'gen', 'tobe_proposal.json');
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, JSON.stringify({ status: args.includes('--test') ? 'confirmed' : 'pending', recommended: 'P1', autoConfirmed: args.includes('--test') }));
    }
    return { code: args.includes('--compile') ? compileCode : 0, stdout: 'ok', stderr: '', ms: 1 };
  };
  const compileCalls = ran => ran.filter(x => x === 'G4 --compile').length;
  const dC0 = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dC0);
  const ranC0 = []; const rC0 = FLOW.run(dC0, { runStep: fakeRun(ranC0, 0), testConfirm: true, until: 'G6' });
  ok(rC0.code === 0 && compileCalls(ranC0) === 1 && ranC0.indexOf('G4 --compile') === ranC0.indexOf('G4A') + 1 && ranC0.includes('G5') && rC0.dbCompile.status === 'done',
    '㊱ 지점 4 확정 뒤 --compile 1회(G4A 다음, G5 앞), 종료 코드 0 = 통과 기록', ranC0.join());
  const ranC0b = []; FLOW.run(dC0, { runStep: fakeRun(ranC0b, 0), testConfirm: true, until: 'G6' });
  ok(compileCalls(ranC0b) === 0, '㊱ 같은 확정 재실행 = 컴파일 다시 호출 0', ranC0b.join());
  const dC1 = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dC1);
  const ranC1 = []; const rC1 = FLOW.run(dC1, { runStep: fakeRun(ranC1, 1), testConfirm: true, until: 'G6' });
  const sC1 = readState(dC1);
  ok(rC1.code === 1 && compileCalls(ranC1) === 1 && !ranC1.includes('G5') && !sC1.steps.G5 && sC1.status === 'blocked' && sC1.blocked.step === 'G4_COMPILE' && sC1.dbCompile.code === 1,
    '㊱ 컴파일 종료 코드 1 = G5 실행 0, 막힘(종료 코드 1), state.json dbCompile 기록', ranC1.join());
  const dC3 = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dC3);
  const ranC3 = []; const rC3 = FLOW.run(dC3, { runStep: fakeRun(ranC3, 3), testConfirm: true, until: 'G6' });
  ok(rC3.code === 0 && compileCalls(ranC3) === 1 && ranC3.includes('G5') && readState(dC3).dbCompile.status === 'unmeasured',
    '㊱ 컴파일 종료 코드 3 = 미측정 표시 뒤 G5 계속', ranC3.join());
  const dCw = mkProject(Object.assign({}, full, { scale: 'S', modules: tbMods })); dirs.push(dCw);
  const ranCw = []; FLOW.run(dCw, { runStep: fakeRun(ranCw, 0) }); ['1', '2', '3'].forEach(n => FLOW.run(dCw, { runStep: fakeRun(ranCw, 0), approve: [n], plan: 'P1' }));
  const wCw = readState(dCw);
  ok(wCw.waiting && wCw.waiting.point === 4 && compileCalls(ranCw) === 0, '㊱ 지점 4 확정 전 = 컴파일 호출 0', ranCw.join());
  FLOW.run(dCw, { runStep: fakeRun(ranCw, 0), approve: [4], until: 'G5' });
  ok(compileCalls(ranCw) === 1 && ranCw.indexOf('G4 --compile') < ranCw.indexOf('G5'), '㊱ --approve 4 사람 확정 = 컴파일 1회 뒤 G5', ranCw.join());
} finally {
  for (const d of dirs) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) { /* 임시 폴더 */ } }
}

console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
process.exit(fail ? 1 : 0);
