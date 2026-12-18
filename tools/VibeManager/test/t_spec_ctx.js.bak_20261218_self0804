// t_spec_ctx.js : 맥락 해석기 기대값 원천, 단계 분기, TO-BE 원장 경로 시험 (개선안 20261205161947_SELF, 2026-12-05)
//   사용: node test/t_spec_ctx.js [VibeManager 폴더]
//   대상 = vibe-ctx.js resolve().project 의 specDir, expectDir, stages, tobeStack, tobeRules 와 stageApplies, 같은 값을 내는 tools/Harness/vibe_ctx.py
//   설정 = 빈 객체(사용자·작업 폴더 설정은 읽지 않음), env = 빈 객체, 목록 폴더 = 임시 폴더. 임시 폴더는 끝에 지움
//   사례
//     N1 NSCM 저장소: 35키(12-08 모델 키 claudeModelSet, planModel 포함), expectDir = outDir(Doc/asisfacts), 단계 10개 적용, tobeRules = 종전 tools/Harness/rules 파일, tobeStack = vibe/tobe_stack.json
//     G1 greenfield + paths.spec: specDir = paths.spec(원천 문서), expectDir = <doc>/spec(요구 원장), 단계 2 대상 아님(사유 '신규 프로젝트, 플랜 3.8.2'), 그 밖 단계 적용
//     G2 greenfield, paths.spec 없음: expectDir = <doc>/spec
//     G4 greenfield + paths.specLedger: expectDir = paths.specLedger, specDir = paths.spec. conversion 은 키가 있어도 expectDir = outDir(개선안 20261205180023_SELF)
//     G3 generative: 단계 2 대상 아님
//     V1 conversion 다른 layout + vibe/rules/tobe_rule_registry.csv 있음: tobeRules = 그 파일, expectDir = outDir
//     V2 maintenance: 단계 2 적용
//     S1 stageApplies: project.json 내용만 준 맥락, 모르는 단계 = 적용
//     M1 섞인 경우(개선안 20261205164437_SELF, 플랜 3.8.4): conversion + project.json screens.greenfield 화면 = 단계 2 대상 아님, 그 밖 화면과 화면ID 없음 = 적용
//     M2 conversion + 요구 원장 screens.csv kind greenfield 확정 행 = 대상 아님, 초안 행과 kind conversion 행 = 적용
//     P2 M1, M2 사례의 JS 값 = Python 값
//     P1 JS 값 = Python 값(사례 8개, 키 8개 + stage_applies 단계 2)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const REPO = path.resolve(VM, '..', '..');
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };

let vc;
try { vc = require(path.join(VM, 'vibe-ctx.js')); } catch (e) { console.log('LOAD_FAIL vibe-ctx.js ' + e.message); process.exit(1); }

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 't_spec_ctx_'));
const HOME = path.join(TMP, 'home'); fs.mkdirSync(HOME);
const writeFile = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const mkProj = (name, pj) => { const r = path.join(TMP, name); writeFile(path.join(r, 'vibe', 'project.json'), JSON.stringify(pj, null, 2)); return r; };
const run = cwd => vc.resolve({ cfg: {}, env: {}, cwd, home: HOME, registryHome: HOME, extensionPath: 'EXT' });
const KEYS35 = ['claudeModelSet', 'planModel','root', 'toolsDir', 'harnessDir', 'outDir', 'tobeDir', 'tobeOutDir', 'rulesDir', 'gapDir', 'genDir', 'vibeDir', 'extDir', 'promptsDir', 'dbconnDir', 'reconDir', 'e2eDir', 'dbOutDir', 'reconOutDir', 'e2eOutDir', 'goldenDir', 'checklistDir', 'python', 'powershell', 'node', 'claude', 'claudeModel', 'modelList', 'permissionMode', 'language', 'claudeDelay', 'agentDriver', 'agentModel', 'excludeScreens', 'envFiles', 'verifyDir', 'beDir']; // 12-17 verifyDir, beDir 추가(개선안 20261217230651_SELF) = 37키
const NEW_PJ_KEYS = ['specDir', 'expectDir', 'stages', 'tobeStack', 'tobeRules'];
const REASON = '신규 프로젝트, 플랜 3.8.2';
const stageNo = st => Object.keys(st).filter(k => !st[k].applies);

try {
  // N1 NSCM 저장소
  const n = run(REPO);
  {
    const keys = Object.keys(n).filter(k => k !== 'project');
    ok(keys.length === KEYS35.length && KEYS35.every(k => keys.includes(k)), `N1 NSCM 반환 키 ${keys.length}개 = ${KEYS35.length}키(12-08 모델 키 2개, 12-17 verifyDir, beDir 포함)`);
    ok(n.project.id === 'NSCM' && n.project.kind === 'conversion' && n.project.layout === 'legacy-in-repo', `N1 NSCM id=${n.project.id} kind=${n.project.kind} layout=${n.project.layout}`);
    ok(n.outDir === path.join(REPO, 'Doc', 'asisfacts') && n.project.expectDir === n.outDir, `N1 NSCM expectDir = outDir ${n.project.expectDir}`);
    ok(Object.keys(n.project.stages).length === 10 && stageNo(n.project.stages).length === 0, `N1 NSCM 단계 10개 전부 적용 (대상 아님 ${stageNo(n.project.stages).length})`);
    const tr = path.join(REPO, 'tools', 'Harness', 'rules', 'tobe_rule_registry.csv');
    ok(n.project.tobeRules === tr && fs.existsSync(tr), `N1 NSCM tobeRules = 종전 파일 ${n.project.tobeRules}`);
    ok(n.project.tobeStack === path.join(REPO, 'vibe', 'tobe_stack.json') && n.project.specDir === path.join(REPO, 'Doc', 'spec'), `N1 NSCM tobeStack=${n.project.tobeStack} specDir=${n.project.specDir}`);
  }
  // G1 greenfield + paths.spec
  const g1 = mkProj('g1', { id: 'G1', kind: 'greenfield', layout: 'tools-outside', paths: { doc: 'docs', spec: 'req' } });
  {
    const r = run(g1);
    ok(r.project.specDir === path.join(g1, 'req') && r.project.expectDir === path.join(g1, 'docs', 'spec'), `G1 greenfield specDir = paths.spec ${r.project.specDir}, expectDir = <doc>/spec ${r.project.expectDir}`);
    const no = stageNo(r.project.stages);
    ok(no.length === 1 && no[0] === '2' && r.project.stages['2'].reason === REASON, `G1 greenfield 대상 아님 단계 = [${no.join(',')}] 사유 '${r.project.stages['2'].reason}'`);
    const s2 = vc.stageApplies(r, 2); const s3 = vc.stageApplies(r, '3');
    ok(s2.applies === false && s2.reason === REASON && s3.applies === true && s3.reason === '', `G1 stageApplies(2)=${s2.applies} stageApplies('3')=${s3.applies}`);
    ok(r.project.tobeStack === path.join(g1, 'vibe', 'tobe_stack.json') && r.project.tobeRules === path.join(r.rulesDir, 'tobe_rule_registry.csv'), `G1 tobeStack=${r.project.tobeStack} tobeRules(파일 없음 = 종전)=${r.project.tobeRules}`);
  }
  // G2 greenfield, paths.spec 없음
  const g2 = mkProj('g2', { id: 'G2', kind: 'greenfield', layout: 'tools-outside', paths: { doc: 'docs' } });
  { const r = run(g2); ok(r.project.expectDir === path.join(g2, 'docs', 'spec'), `G2 greenfield paths.spec 없음 expectDir = <doc>/spec ${r.project.expectDir}`); }
  // G3 generative
  const g3 = mkProj('g3', { id: 'G3', kind: 'generative', layout: 'tools-outside', paths: {} });
  { const r = run(g3); const no = stageNo(r.project.stages); ok(no.join(',') === '2' && r.project.expectDir === path.join(g3, 'Doc', 'spec'), `G3 generative 대상 아님 [${no.join(',')}] expectDir=${r.project.expectDir}`); }
  // G4 paths.specLedger
  const g4 = mkProj('g4', { id: 'G4', kind: 'greenfield', layout: 'tools-outside', paths: { doc: 'docs', spec: 'spec_src', specLedger: 'ledger/req' } });
  { const r = run(g4); ok(r.project.expectDir === path.join(g4, 'ledger', 'req') && r.project.specDir === path.join(g4, 'spec_src'), `G4 greenfield expectDir = paths.specLedger ${r.project.expectDir}, specDir ${r.project.specDir}`); }
  const c4 = mkProj('c4', { id: 'C4', kind: 'conversion', layout: 'tools-outside', paths: { specLedger: 'ledger/req' } });
  { const r = run(c4); ok(r.project.expectDir === r.outDir, `G4 conversion 은 paths.specLedger 를 쓰지 않음 expectDir = outDir ${r.project.expectDir}`); }
  // V1 conversion 다른 layout + vibe/rules/tobe_rule_registry.csv
  const v1 = mkProj('v1', { id: 'V1', kind: 'conversion', layout: 'tools-outside', paths: { doc: 'docs' } });
  writeFile(path.join(v1, 'vibe', 'rules', 'tobe_rule_registry.csv'), 'RULE_ID\n');
  {
    const r = run(v1);
    ok(r.project.tobeRules === path.join(v1, 'vibe', 'rules', 'tobe_rule_registry.csv'), `V1 vibe/rules 파일 있음 tobeRules=${r.project.tobeRules}`);
    ok(r.project.expectDir === path.join(v1, 'docs', 'asisfacts') && r.project.expectDir === r.outDir && stageNo(r.project.stages).length === 0, `V1 conversion expectDir = outDir ${r.project.expectDir}, 대상 아님 0`);
  }
  // V2 maintenance
  const v2 = mkProj('v2', { id: 'V2', kind: 'maintenance', layout: 'tools-outside', paths: {} });
  { const r = run(v2); ok(vc.stageApplies(r, 2).applies === true && r.project.expectDir === r.outDir, `V2 maintenance 단계 2 적용, expectDir = outDir`); }
  // S1 project.json 내용만 준 맥락, 모르는 단계
  {
    const a = vc.stageApplies({ project: { kind: 'greenfield' } }, 2); const b = vc.stageApplies({ project: { kind: 'greenfield' } }, 99); const c = vc.stageApplies(null, 2);
    ok(a.applies === false && a.reason === REASON && b.applies === true && c.applies === true, `S1 project.json 만 = ${a.applies}, 단계 99 = ${b.applies}, 맥락 없음 = ${c.applies}`);
  }
  // M1, M2 섞인 경우(전환 프로젝트 안 신규 화면)
  {
    const WHY = '전환 프로젝트의 신규 화면, 플랜 3.8.4';
    const m1 = mkProj('m1', { id: 'M1', kind: 'conversion', layout: 'tools-outside', paths: { doc: 'docs' }, screens: { greenfield: ['NEW001'] } });
    const m2 = mkProj('m2', { id: 'M2', kind: 'conversion', layout: 'tools-outside', paths: { specLedger: 'ledger/req' } });
    const m3 = mkProj('m3', { id: 'M3', kind: 'conversion', paths: {} });
    const csv = '﻿screen_id,name,kind,row_status,source_id,raw\r\nNEW002,"이름, 쉼표 ""따옴표""\n둘째 줄",greenfield,확정,S1,\r\nNEW003,초안 화면,greenfield,초안,S1,\r\nOLD001,전환 화면,conversion,확정,S1,\r\n';
    writeFile(path.join(m2, 'ledger', 'req', 'screens.csv'), csv);
    writeFile(path.join(m3, 'Doc', 'spec', 'screens.csv'), csv);
    // [프로젝트, 단계, 화면ID, 적용 여부]
    const want = [[m1, 2, 'NEW001', false], [m1, 2, 'new001', false], [m1, 2, 'OLD001', true], [m1, 2, undefined, true], [m1, 3, 'NEW001', true],
      [m2, 2, 'NEW002', false], [m2, 2, 'NEW003', true], [m2, 2, 'OLD001', true], [m2, 2, undefined, true], [m3, 2, 'NEW002', false], [m3, 5, 'NEW002', true],
      [g1, 2, 'ANY001', false], [REPO, 2, 'DMF0052', true]];
    const got = want.map(w => vc.stageApplies(run(w[0]), w[1], w[2]));
    want.forEach((w, i) => {
      const why = w[3] ? '' : (w[0] === g1 ? REASON : WHY);
      const tag = w[0] === m1 ? 'M1 screens.greenfield' : w[0] === m2 || w[0] === m3 ? 'M2 screens.csv' : 'M0';
      ok(got[i].applies === w[3] && got[i].reason === why, `${tag} ${path.basename(w[0])} 단계 ${w[1]} 화면 ${w[2] || '없음'} 적용=${got[i].applies} 사유 '${got[i].reason}'`);
    });
    const raw = { project: { kind: 'conversion', screens: { greenfield: ['NEW001'] } } };
    ok(vc.stageApplies(raw, 2, 'NEW001').applies === false && vc.stageApplies(raw, 2, 'NEW002').applies === true, 'M1 project.json 내용만 준 맥락(root 없음) = 목록만 봄');
    const py = path.join(TMP, 'spec_ctx_mix.py');
    fs.writeFileSync(py, [
      'import json, sys',
      'sys.path.insert(0, sys.argv[1])',
      'import vibe_ctx as v',
      'out = []',
      'for c, n, s in json.loads(sys.argv[3]):',
      "    r = v.resolve(cfg={}, env={}, cwd=c, home=sys.argv[2], registry_home=sys.argv[2], extension_path='EXT')",
      '    out.append(v.stage_applies(r, n, s))',
      'sys.stdout.write(json.dumps(out, ensure_ascii=False))', ''
    ].join('\n'));
    const res = cp.spawnSync('python', [py, path.join(REPO, 'tools', 'Harness'), HOME, JSON.stringify(want.map(w => [w[0], w[1], w[2] || null]))], { encoding: 'utf8', timeout: 30000, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', VIBE_PROJECT: '' }) });
    let po = null; try { po = JSON.parse(res.stdout); } catch { }
    const diff = want.filter((w, i) => !po || !po[i] || po[i].applies !== got[i].applies || po[i].reason !== got[i].reason).length;
    ok(diff === 0, `P2 섞인 경우 JS·Python 값 같음 ${want.length}건 (차이 ${diff}${res.stderr ? ', stderr ' + res.stderr.slice(-200) : ''})`);
  }
  // P1 JS = Python
  {
    const cases = [REPO, g1, g2, g3, g4, c4, v1, v2];
    const py = path.join(TMP, 'spec_ctx_py.py');
    fs.writeFileSync(py, [
      'import json, sys',
      'sys.path.insert(0, sys.argv[1])',
      'import vibe_ctx as v',
      'out = []',
      'for c in sys.argv[3:]:',
      "    r = v.resolve(cfg={}, env={}, cwd=c, home=sys.argv[2], registry_home=sys.argv[2], extension_path='EXT')",
      "    p = r['project']",
      "    o = dict((k, p[k]) for k in ('kind', 'specDir', 'expectDir', 'stages', 'tobeStack', 'tobeRules'))",
      "    o['outDir'] = r['outDir']; o['rulesDir'] = r['rulesDir']; o['s2'] = v.stage_applies(r, 2)",
      '    out.append(o)',
      "sys.stdout.write(json.dumps(out, ensure_ascii=False))", ''
    ].join('\n'));
    const res = cp.spawnSync('python', [py, path.join(REPO, 'tools', 'Harness'), HOME, ...cases], { encoding: 'utf8', timeout: 30000, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', VIBE_PROJECT: '' }) });
    let pyOut = null; try { pyOut = JSON.parse(res.stdout); } catch { }
    ok(Array.isArray(pyOut) && pyOut.length === cases.length, `P1 Python 실행 (사례 ${pyOut ? pyOut.length : 0}/${cases.length}${res.stderr ? ', stderr ' + res.stderr.slice(0, 200) : ''})`);
    const sortKeys = x => (Array.isArray(x) ? x.map(sortKeys) : x && typeof x === 'object' ? Object.keys(x).sort().reduce((a, k) => (a[k] = sortKeys(x[k]), a), {}) : x);
    const diffs = [];
    cases.forEach((c, i) => {
      const r = run(c); const p = r.project;
      const js = { kind: p.kind, specDir: p.specDir, expectDir: p.expectDir, stages: p.stages, tobeStack: p.tobeStack, tobeRules: p.tobeRules, outDir: r.outDir, rulesDir: r.rulesDir, s2: vc.stageApplies(r, 2) };
      const pv = pyOut && pyOut[i];
      for (const k of Object.keys(js)) if (!pv || JSON.stringify(sortKeys(js[k])) !== JSON.stringify(sortKeys(pv[k]))) diffs.push(`${path.basename(c)}.${k}`);
    });
    ok(diffs.length === 0, `P1 JS·Python 값 같음 사례 ${cases.length}개 x 키 9개 (차이 ${diffs.length}${diffs.length ? ': ' + diffs.slice(0, 5).join(',') : ''})`);
  }
  ok(NEW_PJ_KEYS.every(k => Object.prototype.hasOwnProperty.call(n.project, k)), `K1 project 새 키 ${NEW_PJ_KEYS.join(',')}`);
} catch (e) {
  ok(false, '시험 실행 오류 ' + (e && e.stack || e));
} finally {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { }
}
console.log(fails ? `SOME FAIL  PASS ${passes}  FAIL ${fails}` : `ALL PASS  ${passes}`);
process.exit(fails ? 1 : 0);
