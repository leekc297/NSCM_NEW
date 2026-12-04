// orch-selfcheck.js: 실패 주입 4건(구문 · 설치본 차이 · 없는 작업 참조 · 등록 안 된 명령) → 사건 R12 · 고치면 사건 해결 · 설치 폴더 동기화 · 실행 오류 · 미확인 원장
//   사용: node test/t_orch_selfcheck.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'self-')); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'tools', 'VibeManager'); const inst = path.join(root, 'installed');
const mk = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); }; const NL = String.fromCharCode(10);
mk(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false, selfErrRepeat: 3, ghostKey: 1, tickSec: 30, hookOnlyKey: true, hookPsKey: 1, bakOnlyKey: 1 } }));
// 개선안 20261126190702_SELF: hook 스크립트에서만 읽는 orch 키 = 읽는 코드 있음(.bak_ 사본은 세지 않음)
mk(path.join(root, '.claude', 'hooks', 'auto-improve-on-stop.js'), 'const on = (h.orch || {}).hookOnlyKey !== false;' + NL);
mk(path.join(root, 'tools', 'Harness', 'hooks', 'gate.ps1'), '$k = $h.orch.hookPsKey' + NL);
mk(path.join(root, '.claude', 'hooks', 'old.js.bak_20261126_x'), 'bakOnlyKey');
mk(path.join(vmd, 'good.js'), "'use strict';\nconst x = require('./other');\nconst tickSec = 1; const agentEnabled = 1; const selfErrRepeat = 1;\nmodule.exports = { x, tickSec, agentEnabled, selfErrRepeat };\n");
mk(path.join(vmd, 'other.js'), 'module.exports = 1;\n');
mk(path.join(vmd, 'bad.js'), 'function broken( {\n');
mk(path.join(vmd, 'extension.js'), "const vscode = {}; vscode.commands = { registerCommand() {} };\nvscode.commands.registerCommand('vibeManager.one', () => {});\nconst gone = () => require('./missing-mod');\nconst c = cfg => cfg.get('usedSetting');\n");
mk(path.join(vmd, 'package.json'), JSON.stringify({ name: 'x', contributes: { commands: [{ command: 'vibeManager.one' }, { command: 'vibeManager.two' }], configuration: { properties: { 'vibeManager.usedSetting': {}, 'vibeManager.deadSetting': {} } } } }));
mk(path.join(vmd, 'steps.json'), JSON.stringify({ steps: [{ id: 'S1', tasks: [{ id: 'S1.run' }, { id: 'S8.verify' }] }] }));
mk(path.join(vmd, 'quick.json'), JSON.stringify({ groups: [{ items: [{ label: '🔎 CheckList', kind: 'chain', steps: [{ task: 'S8.verify' }, { task: 'S9.nope', claudeOf: '🧪 없는 메뉴' }] }, { label: 'A', task: 'S1.run', preTask: 'S1.run' }] }] }));
for (const f of ['good.js', 'other.js', 'bad.js', 'extension.js', 'package.json', 'steps.json', 'quick.json']) mk(path.join(inst, f), fs.readFileSync(path.join(vmd, f), 'utf8'));
mk(path.join(inst, 'other.js'), 'module.exports = 2; // 옛 판\n');
mk(path.join(vmd, 'CHANGELOG.md'), ['## (판 번호 없음, VM 저장소) 시험 절 (2026-11-19 10:00)', '- 확인(10:00 실행): 시험 3건. VS Code 실화면 미확인(창 다시 로드 필요).', '- 미확인: 실제 Claude 응답', '- 확인: node --check. VS Code 화면 미확인.'].join(NL));
mk(path.join(inst, 'CHANGELOG.md'), fs.readFileSync(path.join(vmd, 'CHANGELOG.md'), 'utf8'));

const p = { root, vibeDir, extDir: inst };
const errlog = require(path.join(dir, 'orch-errlog')); const watch = require(path.join(dir, 'orch-watch')); const st = require(path.join(dir, 'orch-state'));
const hist = require(path.join(dir, 'orch-history')); const sc = require(path.join(dir, 'orch-selfcheck'));
watch.init(p, {}); hist.init({ paths: () => p, sessionDirs: [] }); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const keys = (r, id) => r.checks[id].items.map(i => i.key);
(async () => {
  let r = await sc.run(['S1', 'S3', 'S4'], '시험');
  chk('S1 구문 오류 1건(bad.js)', r.checks.S1.status === 'fail' && keys(r, 'S1').join() === 'S1|bad.js', JSON.stringify(r.checks.S1.items));
  chk('S3 설치본 차이 1건(other.js)', r.checks.S3.status === 'fail' && keys(r, 'S3').join() === 'S3|other.js' && r.checks.S3.info.compared === 8, JSON.stringify(r.checks.S3));
  const k4 = keys(r, 'S4');
  chk('S4 없는 작업 · 없는 메뉴 · 등록 안 된 명령 · 없는 모듈', k4.includes('S4|task|S9.nope') && k4.includes('S4|label|🧪 없는 메뉴') && k4.includes('S4|cmd|vibeManager.two') && k4.includes('S4|req|extension.js|./missing-mod') && k4.length === 4, JSON.stringify(k4));
  let incs = watch.list().filter(x => x.rule === 'R12');
  chk('사건 R12 6건(S1 1 · S3 1 · S4 4) · 제목에 항목 이름', incs.length === 6 && incs.every(x => x.status === 'open') && incs.some(x => /S1 구문: bad\.js/.test(x.title)), incs.map(x => x.title).join(' | '));
  r = await sc.run(['S1', 'S3', 'S4'], '시험 2회');
  chk('같은 실패 다시 점검 = 새 사건 없음', watch.list().filter(x => x.rule === 'R12').length === 6 && r.newIncidents.length === 0);
  // 고침: 구문 오류 제거 · 설치 폴더 동기화
  fs.writeFileSync(path.join(vmd, 'bad.js'), 'module.exports = 0;\n');
  const sy = sc.syncInstalled('시험', 'selftest');
  chk('동기화: 다른 파일 2개 복사 · 설치본 백업', sy.ok && sy.copied.sort().join() === 'bad.js,other.js' && fs.readdirSync(inst).filter(f => /^other\.js\.bak_\d{8}_selftest$/.test(f)).length === 1 && fs.readFileSync(path.join(inst, 'other.js'), 'utf8') === 'module.exports = 1;\n', JSON.stringify(sy));
  r = await sc.run(['S1', 'S3'], '시험 3회');
  incs = watch.list().filter(x => x.rule === 'R12');
  chk('고친 뒤 S1 · S3 통과 · 그 사건 2건 해결 · S4 사건 4건 그대로', r.checks.S1.status === 'ok' && r.checks.S3.status === 'ok' && incs.filter(x => x.status === 'resolved').length === 2 && incs.filter(x => x.status === 'open').length === 4, incs.map(x => `${x.evidence.check}:${x.status}`).join(','));
  // 개선안 20261201011251_SELF: raised.json 에 없는 열린 R12 사건도 이번 점검 결과로 닫음. 시험 사건은 확인 뒤 지움(뒤 시험의 R12 건수가 바뀌지 않게)
  { const orphan = (n, check, key, patch) => { const x = watch.raise('R12', { screen: '', sig: `R12|${key}|${n}`, key: check, title: n, detail: '', evidence: { check, key, file: '', result: '' } }); if (patch) watch.update(x.id, patch, null); return x.id; };
    const stOf = id => watch.get(id).status; const raisedF = path.join(vibeDir, 'orch', 'selfcheck', 'raised.json');
    const a = orphan('orphanA', 'S1', 'S1|gone.js'); const b = orphan('orphanB', 'S4', 'S4|task|S9.nope'); const c = orphan('orphanC', 'S2', 'S2|t_gone.js');
    const d = orphan('orphanD', 'S1', 'S1|gone2.js', { status: 'acting', handler: { by: 'autoapply', ref: 'P', at: '' } }); const e = orphan('orphanE', 'S1', 'S1|gone3.js', { status: 'need-user' });
    const rd0 = fs.readFileSync(raisedF, 'utf8'); r = await sc.run(['S1', 'S4'], '시험 장부에 없는 사건'); const rd1 = fs.readFileSync(raisedF, 'utf8');
    const la = (watch.get(a).actions || []).slice(-1)[0] || {};
    chk('(가) 장부에 없는 open R12 사건, 이번 결과에 키 없음 = resolved · 문구 같음', stOf(a) === 'resolved' && la.what === '다시 점검한 결과 S1 항목에서 사라짐', JSON.stringify([stOf(a), la]));
    chk('(나) 같은 키가 이번 결과에 fail 로 있음 = open 유지', keys(r, 'S4').includes('S4|task|S9.nope') && stOf(b) === 'open', stOf(b));
    chk('(다) 그 점검이 ran 에 없음 = open 유지', stOf(c) === 'open', stOf(c));
    chk('(라) handler autoapply 인 acting 사건 = acting 유지', stOf(d) === 'acting', stOf(d));
    chk('(마) need-user 사건 = need-user 유지 · raised.json 그대로', stOf(e) === 'need-user' && rd0 === rd1, stOf(e));
    for (const id of [a, b, c, d, e]) fs.rmSync(path.join(vibeDir, 'orch', 'incidents', `${id}.json`), { force: true }); }
  // S5 실행 오류: 새 서명 1건 → fail, 같은 서명 다시 점검 = 기준 미만이면 통과
  errlog.note('orch-watch', 'tick', new Error('boom 12'));
  r = await sc.run(['S5'], '시험'); chk('S5 새 오류 서명 = 실패 1건', r.checks.S5.status === 'fail' && r.checks.S5.count === 1 && /새 서명/.test(r.checks.S5.items[0].what), JSON.stringify(r.checks.S5.items));
  r = await sc.run(['S5'], '시험'); chk('S5 본 서명 1회 = 통과(3회 미만)', r.checks.S5.status === 'ok' && r.checks.S5.info.week === 1);
  // S6 미확인 원장
  r = await sc.run(['S6'], '시험'); chk('S6 이력 수집 전 = 건너뜀', r.checks.S6.status === 'skip');
  await hist.collect(); r = await sc.run(['S6', 'S9'], '시험');
  const rows = sc.ledger(); chk('S6 미확인 3건 · 다시 로드 필요 2건', r.checks.S6.status === 'warn' && rows.length === 3 && rows.filter(x => x.reload).length === 2 && r.checks.S6.info.open === 3 && r.checks.S6.info.reloadOpen === 2, JSON.stringify(rows.map(x => x.text)));
  const vsRow = rows.find(x => x.text === 'VS Code 화면 미확인.'); chk("'VS Code 화면 미확인.' 항목 = reload true(2026-11-19 SELF_2)", !!vsRow && vsRow.reload === true, JSON.stringify(vsRow));
  fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true }); fs.appendFileSync(path.join(vibeDir, 'orch', 'activations.jsonl'), JSON.stringify({ ms: Date.parse('2026-11-19T11:00:00+09:00') }) + NL);
  chk('창 로드 기록이 절 시각 뒤 = 로드 표시', sc.ledger().find(x => x.reload).loaded !== '');
  sc.markUnverified(rows[0].key, 'confirmed', '사용자', '확인함'); r = await sc.run(['S6'], '시험');
  chk('확인 처리 뒤 열림 2건', r.checks.S6.info.open === 2 && r.checks.S6.info.confirmed === 1);
  // S7 · S12
  watch.tick(); r = await sc.run(['S7', 'S12'], '시험');
  chk('S7 감시기 tick 시각 · 규칙별 건수', r.checks.S7.info.started === true && !!r.checks.S7.info.lastTickAt && r.checks.S7.info.byRule.R12 === 7 /* S1 1 · S3 1 · S4 4 · S5 1 */, JSON.stringify(r.checks.S7.info));
  const k12 = keys(r, 'S12'); chk('S12 읽는 코드 없는 설정 3건(hook 에서 읽는 hookOnlyKey, hookPsKey 제외 · .bak_ 사본에만 있는 bakOnlyKey 포함)', k12.includes('S12|orch|ghostKey') && k12.includes('S12|orch|bakOnlyKey') && k12.includes('S12|cfg|vibeManager.deadSetting') && !k12.includes('S12|orch|hookOnlyKey') && !k12.includes('S12|orch|hookPsKey') && k12.length === 3, JSON.stringify(k12));
  const g = await sc.gate(); chk('게이트: 시험 실행기 없음 = 통과 아님 · S4 실패 표시', g.ok === false && g.bad.includes('S4'), g.text);
  const h = fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'history.jsonl'), 'utf8').trim().split(NL);
  chk('회차 기록', h.length >= 9 && JSON.parse(h[0]).status.S1 === 'fail:1');
  // tick(): VM 파일을 바꾼 직후에는 가벼운 점검에서 S3 를 빼고, selfSettleSec 뒤 무거운 점검에서 판정한다
  const selfF = path.join(vibeDir, 'orch', 'selfcheck'); const resNow = () => JSON.parse(fs.readFileSync(path.join(selfF, 'result.json'), 'utf8')); const r12 = () => watch.list().filter(x => x.rule === 'R12').length;
  const setCfg = o => mk(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: Object.assign({ agentEnabled: false, selfErrRepeat: 3, tickSec: 30, selfDiagOnFail: false, selfAutoApply: false, selfLightMin: 0 }, o) }));
  mk(path.join(selfF, 'diag_meta.json'), JSON.stringify({ lastMs: Date.now() })); // 하루 1회 진단(Claude 호출)이 시험에서 돌지 않게 함
  setCfg({ selfSettleSec: 120 }); await sc.tick(); // 첫 tick = 무거운 점검(기준 지문 기록)
  let rn = resNow(); const ran1 = fs.readFileSync(path.join(selfF, 'history.jsonl'), 'utf8').trim().split(NL).slice(-2).map(l => JSON.parse(l).ran); // 첫 tick 은 무거운 점검 뒤 하루 1회 점검(S10 S6 S9)도 돌린다
  chk('tick 첫 회 = 무거운 점검 · S3 통과', ran1[0].includes('S1') && ran1[0].includes('S3') && ran1[1].join() === 'S10,S6,S9' && rn.checks.S3.status === 'ok', JSON.stringify(ran1));
  const n0 = r12(); const at0 = rn.checks.S3.at; await new Promise(x => setTimeout(x, 1100));
  fs.appendFileSync(path.join(vmd, 'good.js'), '// 수정 중\n'); await sc.tick(); rn = resNow();
  chk('파일 변경 직후 tick = S3 뺀 가벼운 점검 · R12 사건 수 그대로 · S3 시각 그대로', !rn.ran.includes('S3') && rn.ran.includes('S5') && !rn.ran.includes('S1') && r12() === n0 && rn.checks.S3.at === at0 && rn.checks.S3.status === 'ok', `${JSON.stringify(rn.ran)} R12 ${n0}→${r12()} S3 ${at0}→${rn.checks.S3.at}`);
  setCfg({ selfSettleSec: 0 }); await sc.tick(); rn = resNow();
  chk('selfSettleSec 지난 뒤 tick = 무거운 점검에서 S3 판정 · R12 1건 추가', rn.ran.includes('S1') && rn.ran.includes('S3') && rn.checks.S3.status === 'fail' && rn.checks.S3.items.map(i => i.key).join() === 'S3|good.js' && rn.checks.S3.at !== at0 && r12() === n0 + 1, `${JSON.stringify(rn.ran)} R12 ${n0}→${r12()} ${JSON.stringify(rn.checks.S3.items.map(i => i.key))}`);
  await sc.tick(); rn = resNow();
  chk('무거운 점검 뒤 tick = 가벼운 점검에 S3 포함 · 새 사건 없음', rn.ran.includes('S3') && !rn.ran.includes('S1') && r12() === n0 + 1, JSON.stringify(rn.ran));
  // S8 판정 범위(2026-11-20): 건수형(S11 등) 항목은 일부만 고치는 안도 정상이라 보지 않는다
  { const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true }); const t = new Date(Date.now() - 3600000).toISOString();
    for (const [id, key] of [['P_S11', 'S11|good.js'], ['P_S1', 'S1|bad.js'], ['P_S9', 'S9|file|a.js']]) fs.writeFileSync(path.join(pd, id + '.json'), JSON.stringify({ id, status: 'applied', self: true, selfKey: key, title: id, history: [{ at: t, what: '반영 완료' }] }));
    const res = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'result.json'), 'utf8')); res.checks.S11 = { at: new Date().toISOString(), items: [{ key: 'S11|good.js' }] }; res.checks.S1 = { at: new Date().toISOString(), items: [{ key: 'S1|bad.js' }] }; res.checks.S9 = { at: new Date().toISOString(), items: [{ key: 'S9|file|a.js' }] }; fs.writeFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'result.json'), JSON.stringify(res));
    const r8 = await sc.run(['S8'], '시험'); const k8 = r8.checks.S8.items.map(i => i.key);
    chk('S8: 건수형 S11 은 판정 안 함 · S1 은 남으면 판정', k8.includes('S8|P_S1') && !k8.includes('S8|P_S11'), JSON.stringify(k8));
    chk('S8: S9 누적 건수 key(S9|file|a.js)는 같은 key 가 다시 나와도 판정 안 함', !k8.includes('S8|P_S9') && k8.length === 1, JSON.stringify(k8));
    // 개선안 20261120225006_SELF: 원래 사건과 재발 사건의 agent.cause_class 가 둘 다 있고 다르면 재발 아님
    const id8 = path.join(vibeDir, 'orch', 'incidents'); fs.mkdirSync(id8, { recursive: true }); const tMs = Date.now() - 3600000;
    const inc8 = (id, sig, ms, cc) => fs.writeFileSync(path.join(id8, id + '.json'), JSON.stringify(Object.assign({ id, rule: 'R5', sig, ms, at: new Date(ms).toISOString(), status: 'open', title: id }, cc ? { agent: { cause_class: cc } } : {})));
    for (const [pid, sig, c1, c2] of [['P_CC_DIFF', 'R5|T8|diff', 'env', 'engine'], ['P_CC_SAME', 'R5|T8|same', 'env', 'env'], ['P_CC_NONE', 'R5|T8|none', '', 'engine']]) {
      inc8(`I8_${pid}_SRC`, sig, tMs - 600000, c1); inc8(`I8_${pid}_AGAIN`, sig, Date.now() - 600000, c2);
      fs.writeFileSync(path.join(pd, pid + '.json'), JSON.stringify({ id: pid, status: 'applied', incident: `I8_${pid}_SRC`, title: pid, history: [{ at: new Date(tMs).toISOString(), what: '반영 완료' }] })); }
    const k8c = (await sc.run(['S8'], '시험 원인 분류')).checks.S8.items.map(i => i.key);
    chk('S8: cause_class env → engine = 0건', !k8c.includes('S8|P_CC_DIFF'), JSON.stringify(k8c));
    chk('S8: cause_class 같음 = 1건', k8c.filter(k => k === 'S8|P_CC_SAME').length === 1, JSON.stringify(k8c));
    chk('S8: cause_class 없음 = 1건(종전대로)', k8c.filter(k => k === 'S8|P_CC_NONE').length === 1, JSON.stringify(k8c)); }
  // 2026-11-20 개선안 VISION_3: 자동 동기화 조건(S1 · S2 통과, S4 통과)이 맞으면 동기화를 먼저 하고 S3 를 다시 잰 뒤 사건을 연결한다
  { const vmd2 = path.join(root, 'vm2'); const inst2 = path.join(root, 'installed2');
    const runAll = okFlag => `console.log('RESULT ' + JSON.stringify({ files: [{ file: 't_x.js', ok: ${okFlag}, code: ${okFlag ? 0 : 1}, pass: 1, fail: ${okFlag ? 0 : 1}, failLines: [], last: '' }], pass: 1, fail: ${okFlag ? 0 : 1}, sec: 0, skipped: [] }));\n`;
    mk(path.join(vmd2, 'a.js'), 'module.exports = 1;\n'); mk(path.join(vmd2, 'package.json'), JSON.stringify({ name: 'y' })); mk(path.join(vmd2, 'quick.json'), JSON.stringify({ groups: [] })); mk(path.join(vmd2, 'steps.json'), JSON.stringify({ steps: [] })); mk(path.join(vmd2, 'test', 'run_all.js'), runAll(true));
    for (const f of ['package.json', 'quick.json', 'steps.json']) mk(path.join(inst2, f), fs.readFileSync(path.join(vmd2, f), 'utf8'));
    mk(path.join(inst2, 'a.js'), 'module.exports = 0; // 옛 판\n');
    sc.init({ paths: () => p, timer: false, autoSync: true, inventory: false, docStyle: false, vmDir: vmd2, extDir: inst2 });
    const s3Inc = f => watch.list(500).filter(x => x.rule === 'R12' && x.sig === `R12|S3|${f}`).length;
    let ra = await sc.run(['S1', 'S2', 'S3', 'S4'], '시험 동기화 조건 충족');
    chk('동기화 조건 충족 → 동기화 먼저 · S3 통과 · R12 S3 사건 0건', ra.checks.S1.status === 'ok' && ra.checks.S2.status === 'ok' && ra.checks.S4.status === 'ok' && ra.checks.S3.status === 'ok' && ra.autoSync && ra.autoSync.copied.join() === 'a.js' && s3Inc('a.js') === 0 && fs.readFileSync(path.join(inst2, 'a.js'), 'utf8') === 'module.exports = 1;\n', `S1 ${ra.checks.S1.status} S2 ${ra.checks.S2.status} S3 ${ra.checks.S3.status} S4 ${ra.checks.S4.status} sync ${JSON.stringify(ra.autoSync)} R12 S3 ${s3Inc('a.js')}`);
    mk(path.join(vmd2, 'a.js'), 'module.exports = 2;\n'); mk(path.join(vmd2, 'test', 'run_all.js'), runAll(false));
    ra = await sc.run(['S1', 'S2', 'S3', 'S4'], '시험 동기화 조건 미충족');
    chk('동기화 조건 미충족(S2 실패) → 동기화 안 함 · R12 S3 사건 1건', ra.checks.S2.status === 'fail' && ra.checks.S3.status === 'fail' && s3Inc('a.js') === 1 && fs.readFileSync(path.join(inst2, 'a.js'), 'utf8') === 'module.exports = 1;\n', `S2 ${ra.checks.S2.status} S3 ${ra.checks.S3.status} R12 S3 ${s3Inc('a.js')}`); }
  // 2026-11-23 개선안 20261123000643_VISION 단계 2: 문장 규칙 게이트. 위반 1건을 넣는 가짜 개선안 = 게이트 S11 새로 어긋남 → 대상 파일 되돌림 · 위반 없는 안 = 반영 완료
  { const docs = path.resolve(dir, '..', 'Docs'); const r3 = path.join(root, 'r3'); const v3 = path.join(r3, '.vibe'); const W3 = (rel, s) => mk(path.join(r3, rel), s);
    const A3 = 'module.exports = { msg: `작업 결과를 저장함` };\n';
    W3('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { agentEnabled: false, agentTimeoutMin: 1, selfTestTimeoutSec: 60, selfRepairEnabled: false } }));
    for (const f of ['doc_style.py', 'doc_style_rules.csv']) W3(`tools/Docs/${f}`, fs.readFileSync(path.join(docs, f), 'utf8'));
    W3('tools/VibeManager/a.js', A3); W3('tools/VibeManager/package.json', '{"name":"x"}'); W3('tools/VibeManager/quick.json', '{"groups":[]}'); W3('tools/VibeManager/steps.json', '{"steps":[]}');
    W3('tools/VibeManager/CHANGELOG.md', '## (판 번호 없음, VM 저장소) 종전 절 (2026-11-23 10:00)\n- 내용\n'); W3('tools/VibeManager/test/run_all.js', fs.readFileSync(path.join(dir, 'test', 'run_all.js'), 'utf8'));
    W3('tools/VibeManager/test/t_a.js', "console.log('PASS', 'a'); console.log('ALL PASS'); process.exit(0);\n"); W3('.gitignore', '.vibe/\n');
    require('child_process').execSync('git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -q -m init', { cwd: r3, windowsHide: true, stdio: 'ignore' });
    const fake = path.join(v3, 'fake_claude.js'); mk(fake, [
      "const fs=require('fs'),path=require('path');let inp='';let done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});",
      "function go(){if(done)return;done=true;const mode=fs.readFileSync(path.join('.vibe','mode.txt'),'utf8').trim();const out=o=>console.log(JSON.stringify(o));",
      " fs.writeFileSync(path.join('tools','VibeManager','a.js'), mode==='bad' ? 'module.exports = { msg: `작업 결과를 저장함 \\u2014 다음 단계로 넘어감` };\\n' : 'module.exports = { msg: `작업 결과를 저장함. 다음 단계로 넘어감` };\\n');",
      " const j={applied:true,verified:true,changed_files:['tools/VibeManager/a.js'],verify_result:'확인 명령 없음',note:''};",
      " out({type:'system',subtype:'init',session_id:'s'}); out({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:'tools/VibeManager/a.js'}},{type:'text',text:'```json\\n'+JSON.stringify(j)+'\\n```'}]}});",
      " out({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0,session_id:'s'});setTimeout(()=>process.exit(0),50);}"].join(NL));
    const fakeCmd = path.join(v3, 'fake_claude.cmd'); fs.writeFileSync(fakeCmd, `@node "${fake}" %*\r\n`);
    const p3 = { root: r3, vibeDir: v3, extDir: '', claude: fakeCmd, claudeModel: '' };
    const ev = require(path.join(dir, 'orch-events')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
    sc.dispose(); watch.dispose(); ev.init(v3); watch.init(p3, {}); agent.init({ paths: () => p3, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } });
    sc.init({ paths: () => p3, timer: false, autoSync: false, inventory: false, incidents: false });
    chk('styleTargets: VM .js 만 · 검사기 변경 안은 비교 안 함', sc.styleTargets(['tools/VibeManager/a.js', 'tools/Harness/x.py']).files.join() === 'a.js' && sc.styleTargets(['tools/Docs/doc_style.py', 'tools/VibeManager/a.js']).files.length === 0);
    const mode = m => fs.writeFileSync(path.join(v3, 'mode.txt'), m);
    const a = im.add({ title: 'a.js 문구 변경(위반 1건)', evidence: 'S11|a.js', targets: ['tools/VibeManager/a.js'], before_after: '문구 변경', verify: '', rollback: '', sig: 'style-bad', check: 'S11', selfKey: 'S11|a.js' }, 'self');
    mode('bad'); let rr = await im.approve(a.id, '시험'); let pa = im.get(a.id);
    chk('위반 1건 넣은 가짜 개선안 = 게이트 S11 새로 어긋남 · 반영 실패 · a.js 되돌림', rr.ok === false && pa.status === 'apply-failed' && pa.gate && (pa.gate.newBad || []).some(x => /^S11 a\.js 문장 규칙 위반 늘어남: 0 → 1/.test(x)) && fs.readFileSync(path.join(r3, 'tools', 'VibeManager', 'a.js'), 'utf8') === A3, JSON.stringify([pa.status, pa.gate, (pa.history || []).slice(-2).map(h => h.what)]));
    const b = im.add({ title: 'a.js 문구 변경(위반 없음)', evidence: 'S11|a.js', targets: ['tools/VibeManager/a.js'], before_after: '문구 변경', verify: '', rollback: '', sig: 'style-good', check: 'S11', selfKey: 'S11|a.js' }, 'self');
    mode('good'); rr = await im.approve(b.id, '시험'); const pb = im.get(b.id);
    chk('위반 없는 개선안 = 게이트 통과 · 게이트 기록에 문장 규칙 위반 0 → 0', rr.ok === true && pb.status === 'applied' && /문장 규칙 위반 0 → 0/.test(pb.gate.text), JSON.stringify([pb.status, pb.gate]));
    // 개선안 20261126132614_SELF: 게이트 밖에서 늘어난 문장 위반 = S11 점검이 L1 정리 개선안 1건으로 올림
    const l1s = () => im.list().filter(x => x.selfKey === 'S11|L1');
    const DASH = String.fromCharCode(0x2014); // 위반 표본 문자. 시험 소스에 직접 쓰면 이 파일도 문장 규칙 위반으로 셈
    W3('tools/VibeManager/a.js', 'module.exports = { msg: `작업 결과를 저장함 ' + DASH + ' 다음 단계로 넘어감` };\n');
    let rs = await sc.run(['S11'], '시험 L1 정리'); let L = l1s();
    chk('S11 위반 1건(기준선 0) = L1 정리 개선안 1건(fix, L1, 대상 a.js, verify 1 → 0)', rs.checks.S11.count === 1 && !!rs.styleL1 && !!rs.styleL1.added && L.length === 1 && L[0].impact === 'fix' && L[0].level === 'L1' && L[0].targets.includes('tools/VibeManager/a.js') && /문장 위반 1 → 0/.test(L[0].verify) && /a\.js: L\d+ /.test(L[0].evidence), JSON.stringify([rs.checks.S11, rs.styleL1, L.map(x => [x.sig, x.impact, x.level, x.targets, x.verify, x.evidence])]));
    chk('L1 정리 안 = 자동 반영 대상(code)', sc.autoEligible(L[0]).ok === true, JSON.stringify(sc.autoEligible(L[0])));
    rs = await sc.run(['S11'], '시험 L1 정리 2회'); chk('처리 중인 안 있음 = 새로 올리지 않음', l1s().length === 1 && rs.styleL1.open === L[0].id, JSON.stringify(rs.styleL1));
    const rj = im.get(L[0].id); rj.status = 'rejected'; im.save(rj);
    rs = await sc.run(['S11'], '시험 L1 반려 뒤'); chk('반려 = 그 건수를 기준선으로 받아들이고 새 안 없음', l1s().length === 1 && rs.styleL1.up.length === 0, JSON.stringify(rs.styleL1));
    W3('tools/VibeManager/a.js', 'module.exports = { msg: `작업 결과를 저장함 ' + DASH + ' 다음 단계로 넘어감`, m2: `저장을 끝냄 ' + DASH + ' 화면을 닫음` };\n');
    rs = await sc.run(['S11'], '시험 L1 다시 늘어남'); L = l1s();
    chk('기준선 1 → 2 늘어남 = 새 L1 안 1건(a.js:2)', L.length === 2 && rs.styleL1.up.join() === 'a.js 1 → 2' && L.some(x => /위반 정리 2건\(a\.js\)/.test(x.title)) && new Set(L.map(x => x.sig)).size === 2, JSON.stringify([rs.styleL1, L.map(x => [x.sig, x.title])]));
    W3('tools/VibeManager/a.js', A3); rs = await sc.run(['S11'], '시험 L1 정리 뒤');
    const bse = JSON.parse(fs.readFileSync(path.join(v3, 'orch', 'selfcheck', 'style_base.json'), 'utf8'));
    chk('위반 0 = 기준선 0 으로 내리고 새 안 없음', rs.checks.S11.status === 'ok' && (bse.per['a.js'] || 0) === 0 && l1s().length === 2, JSON.stringify([rs.checks.S11.status, bse]));
    agent.dispose && agent.dispose(); im.dispose && im.dispose(); }
  sc.dispose(); watch.dispose(); st.dispose(); await new Promise(x => setTimeout(x, 100)); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
