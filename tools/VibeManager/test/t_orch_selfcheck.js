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
  // 개선안 20261215021135_SELF: 담당 autoapply 사건은 담당 안이 대체 안 끝까지 applied 면 종전 조건으로 닫음. 최신 400건 밖 open, acting R12 사건도 판정 대상
  { const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true }); const idir = path.join(vibeDir, 'orch', 'incidents');
    const wp = o => fs.writeFileSync(path.join(pd, `${o.id}.json`), JSON.stringify(o));
    wp({ id: 'TPA_OK', status: 'applied' }); wp({ id: 'TPA_SUP', status: 'superseded', supersededBy: 'TPA_NEXT' }); wp({ id: 'TPA_NEXT', status: 'applied' }); wp({ id: 'TPA_PEND', status: 'pending' });
    const orphan = (n, check, key, ref) => { const x = watch.raise('R12', { screen: '', sig: `R12|${key}|${n}`, key: check, title: n, detail: '', evidence: { check, key, file: '', result: '' } }); watch.update(x.id, { status: 'acting', handler: { by: 'autoapply', ref, at: '' } }, null); return x.id; };
    const stOf = id => watch.get(id).status;
    const f1 = orphan('autoA', 'S1', 'S1|auto1.js', 'TPA_OK'); const f2 = orphan('autoB', 'S1', 'S1|auto2.js', 'TPA_SUP'); const f3 = orphan('autoC', 'S1', 'S1|auto3.js', 'TPA_PEND'); const f4 = orphan('autoD', 'S4', 'S4|task|S9.nope', 'TPA_OK');
    r = await sc.run(['S1', 'S4'], '시험 autoapply 담당 사건');
    chk('(차) 담당 autoapply + 안 applied + 항목 없음 = resolved', stOf(f1) === 'resolved', stOf(f1));
    chk('(카) 담당 autoapply + 안 superseded, 이어진 안 applied = resolved', stOf(f2) === 'resolved', stOf(f2));
    chk('(타) 담당 autoapply + 안 pending = acting 유지', stOf(f3) === 'acting', stOf(f3));
    chk('(파) 안 applied 이고 같은 key 가 이번 결과에 있음 = acting 유지', keys(r, 'S4').includes('S4|task|S9.nope') && stOf(f4) === 'acting', stOf(f4));
    for (const id of [f1, f2, f3, f4]) fs.rmSync(path.join(idir, `${id}.json`), { force: true });
    const oldId = '20000101_000000_R12_ALL_T'; fs.writeFileSync(path.join(idir, `${oldId}.json`), JSON.stringify({ id: oldId, rule: 'R12', status: 'acting', at: '2000-01-01T00:00:00.000Z', ms: 946684800000, handler: { by: 'autoapply', ref: 'TPA_OK', at: '' }, evidence: { check: 'S1', key: 'S1|auto_old.js', file: '', result: '' }, actions: [] }));
    const fill = []; for (let i = 0; i < 401; i++) { const id = `99991231_${String(i).padStart(6, '0')}_X_ALL`; fill.push(id); fs.writeFileSync(path.join(idir, `${id}.json`), JSON.stringify({ id, rule: 'X', status: 'resolved' })); }
    r = await sc.run(['S1'], '시험 400건 밖 사건');
    chk('(하) 새 사건 401건 뒤의 오래된 acting 사건 + 안 applied = resolved', stOf(oldId) === 'resolved', stOf(oldId));
    for (const id of fill.concat([oldId])) fs.rmSync(path.join(idir, `${id}.json`), { force: true });
    for (const id of ['TPA_OK', 'TPA_SUP', 'TPA_NEXT', 'TPA_PEND']) fs.rmSync(path.join(pd, `${id}.json`), { force: true }); }
  // 개선안 20261210022410_INC: 원인 수정 개선안이 pending 인 사건은 항목이 사라져도 닫지 않고, 다시 나오면 횟수만 올림. 개선안이 applied 면 종전대로 닫음
  { const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true }); const pf = path.join(pd, 'TP_WAIT.json');
    fs.writeFileSync(pf, JSON.stringify({ id: 'TP_WAIT', status: 'pending', park: { group: '보완' } }));
    const x = watch.raise('R12', { screen: '', sig: 'R12|S1|gone4.js', key: 'S1', title: 'waitP', detail: '', evidence: { check: 'S1', key: 'S1|gone4.js', file: '', result: '' } });
    watch.update(x.id, { proposal: 'TP_WAIT', handler: { by: 'agent', ref: 'TP_WAIT', at: '' } }, null);
    const n0 = watch.list().filter(i => i.rule === 'R12').length;
    r = await sc.run(['S1'], '시험 개선안 대기'); let w = watch.get(x.id); const lw = (w.actions || []).slice(-1)[0] || {};
    chk('(바) 개선안 pending 사건, 항목 사라짐 = 닫지 않음 · 개선안 대기 기록', w.status === 'open' && w.gone === true && /개선안 TP_WAIT 대기/.test(lw.what || ''), JSON.stringify([w.status, w.gone, lw.what]));
    r = await sc.run(['S1'], '시험 개선안 대기 2'); w = watch.get(x.id);
    chk('(사) 다시 점검해도 대기 기록 1번만', (w.actions || []).filter(a => /개선안 대기/.test(a.what || '')).length === 1, String((w.actions || []).length));
    mk(path.join(vmd, 'gone4.js'), 'function broken( {\n'); r = await sc.run(['S1'], '시험 개선안 대기 재발'); w = watch.get(x.id);
    chk('(아) 같은 항목 재발 = 새 사건 없이 그 사건 횟수 2 · 대기 표시 풀림', keys(r, 'S1').includes('S1|gone4.js') && watch.list().filter(i => i.rule === 'R12').length === n0 && r.newIncidents.length === 0 && w.count === 2 && w.gone === false && w.status === 'open', JSON.stringify([w.count, w.gone, w.status, r.newIncidents]));
    fs.rmSync(path.join(vmd, 'gone4.js'), { force: true }); fs.writeFileSync(pf, JSON.stringify({ id: 'TP_WAIT', status: 'applied' }));
    r = await sc.run(['S1'], '시험 개선안 반영 뒤'); w = watch.get(x.id);
    chk('(자) 개선안 applied 뒤 항목 사라짐 = 종전대로 resolved', w.status === 'resolved' && ((w.actions || []).slice(-1)[0] || {}).what === '다시 점검한 결과 S1 항목에서 사라짐', w.status);
    fs.rmSync(path.join(vibeDir, 'orch', 'incidents', `${x.id}.json`), { force: true }); fs.rmSync(pf, { force: true }); }
  // 개선안 20261213134526_INC: 원인 수정이 효력을 낸 사건은 중복안이나 나중에 붙은 담당 안이 대기여도 닫음
  { const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true }); const H = 3600000; const t = Date.now();
    const wp = (id, o) => fs.writeFileSync(path.join(pd, `${id}.json`), JSON.stringify(Object.assign({ id }, o)));
    const mkI = (n, patch) => { const x = watch.raise('R12', { screen: '', sig: `R12|S1|${n}.js`, key: 'S1', title: n, detail: '', evidence: { check: 'S1', key: `S1|${n}.js`, file: '', result: '' } }); watch.update(x.id, patch, null); return x.id; };
    wp('TW_PARK1', { status: 'pending', park: { group: '보완' } }); wp('TW_PARK2', { status: 'pending', park: { group: '보완' } });
    wp('TW_FIX1', { status: 'applied', effectiveMs: t - 26 * H, recurSig: { rules: ['R12|S1|wfix1.js'] } }); wp('TW_FIX2', { status: 'applied', effectiveMs: t - 26 * H, recurSig: { rules: ['R12|S1|wfix2.js'] } });
    wp('TW_H', { status: 'pending' }); wp('TW_OWN3', { status: 'applied', effectiveMs: t - 60000 }); wp('TW_OWN4', { status: 'applied', effectiveMs: t - 60000 });
    wp('TW_OWN5', { status: 'applied' }); wp('TW_OWN6', { status: 'pending' });
    const i1 = mkI('wfix1', { ms: t - 30 * H, lastMs: t - 25 * H, proposal: 'TW_PARK1', handler: { by: 'agent', ref: 'TW_PARK1', at: '' } });
    const i2 = mkI('wfix2', { ms: t - 30 * H, lastMs: t - 23 * H, proposal: 'TW_PARK2', handler: { by: 'agent', ref: 'TW_PARK2', at: '' } });
    const i3 = mkI('wown3', { ms: t - 120000, proposal: 'TW_OWN3', handler: { by: 'agent', ref: 'TW_H', at: '' } });
    const i4 = mkI('wown4', { ms: t - 120000, lastMs: t - 1000, proposal: 'TW_OWN4', handler: { by: 'agent', ref: 'TW_H', at: '' } });
    const i5 = mkI('wown5', { ms: t - 120000, proposal: 'TW_OWN5', handler: { by: 'agent', ref: 'TW_H', at: '' } });
    const i6 = mkI('wown6', { ms: t - 120000, proposal: 'TW_OWN6', handler: { by: 'agent', ref: 'TW_OWN6', at: '' } });
    r = await sc.run(['S1'], '시험 효력 낸 안'); const so = id => watch.get(id).status; const lw = id => ((watch.get(id).actions || []).slice(-1)[0] || {}).what || '';
    chk('(차) 자기 안 pending(park) + 같은 서명을 고친 안 효력 + 마지막 발생 뒤 25시간 = 닫힘', so(i1) === 'resolved', JSON.stringify([so(i1), lw(i1)]));
    chk('(카) 같은 조건에서 마지막 발생 뒤 23시간 = 닫지 않음(TW_PARK2 대기)', so(i2) === 'open' && /TW_PARK2 대기/.test(lw(i2)), JSON.stringify([so(i2), lw(i2)]));
    chk('(타) 자기 안 applied, 효력이 마지막 발생 뒤 + 담당 안 pending = 닫힘', so(i3) === 'resolved', JSON.stringify([so(i3), lw(i3)]));
    chk('(파) 자기 안 효력 뒤 같은 항목이 다시 남 + 담당 안 pending = 닫지 않음(TW_H 대기)', so(i4) === 'open' && /TW_H 대기/.test(lw(i4)), JSON.stringify([so(i4), lw(i4)]));
    chk('(하) 자기 안 applied, effectiveMs 없음 + 담당 안 pending = 닫지 않음(TW_H 대기)', so(i5) === 'open' && /TW_H 대기/.test(lw(i5)), JSON.stringify([so(i5), lw(i5)]));
    chk('(거) 자기 안 pending, 고친 안 없음 = 종전대로 닫지 않음(TW_OWN6 대기)', so(i6) === 'open' && /TW_OWN6 대기/.test(lw(i6)), JSON.stringify([so(i6), lw(i6)]));
    for (const id of [i1, i2, i3, i4, i5, i6]) fs.rmSync(path.join(vibeDir, 'orch', 'incidents', `${id}.json`), { force: true });
    for (const id of ['TW_PARK1', 'TW_PARK2', 'TW_FIX1', 'TW_FIX2', 'TW_H', 'TW_OWN3', 'TW_OWN4', 'TW_OWN5', 'TW_OWN6']) fs.rmSync(path.join(pd, `${id}.json`), { force: true }); }
  // 개선안 20261212120631_INC: 감지기 수정 안 대기 중이면 같은 U 번호의 새 key 는 새 사건 없이 횟수만
  { const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true }); const ucf = path.join(vmd, 'user_checks.json');
    mk(ucf, JSON.stringify({ items: [{ id: 'U50', detector: 'humanWaitOverReject', status: 'active' }] }));
    const wp = (id, o) => fs.writeFileSync(path.join(pd, `${id}.json`), JSON.stringify(Object.assign({ id }, o)));
    const rf = path.join(vibeDir, 'orch', 'selfcheck', 'raised.json'); const r12 = () => watch.list(400).filter(i => i.rule === 'R12').length;
    const mkU = (key, pid) => { const x = watch.raise('R12', { screen: '', sig: `R12|${key}`, key: 'S13', title: key, detail: '', evidence: { check: 'S13', key, file: '', result: '' } }); watch.update(x.id, { proposal: pid, handler: { by: 'agent', ref: pid, at: '' } }, null); return x.id; };
    const res = key => ({ checks: { S13: { items: [{ level: 'fail', key, what: 'U50 사람 대기', detail: `d ${key}` }] } } });
    const clear = ids => { for (const id of ids) fs.rmSync(path.join(vibeDir, 'orch', 'incidents', `${id}.json`), { force: true }); fs.rmSync(rf, { force: true }); };
    // (1) funcs 에 감지기 있음 + 다른 key = 새 사건 0, count 2
    wp('TU_FIX', { status: 'pending', recurSig: { funcs: ['humanWaitOverReject'] } }); const a = mkU('S13|U50|P_OLD', 'TU_FIX'); fs.writeFileSync(rf, JSON.stringify({ 'S13|U50|P_OLD': a }));
    let n0 = r12(); let fr = sc._syncIncidents(res('S13|U50|P_NEW'), ['S13'], {}); let w = watch.get(a); const rj = JSON.parse(fs.readFileSync(rf, 'utf8'));
    chk('(U50-1) 감지기 수정 안 대기 + 다른 key = 새 사건 0건, count 2, 새 key 기록, gone 아님', fr.length === 0 && r12() === n0 && w.count === 2 && w.gone === false && w.status === 'open' && (w.evidence.keys || []).includes('S13|U50|P_NEW') && w.detail === 'd S13|U50|P_NEW' && rj['S13|U50|P_NEW'] === a && !rj['S13|U50|P_OLD'], JSON.stringify([fr, w.count, w.gone, w.status, w.evidence, rj]));
    clear([a]);
    // (2) funcs 없는 안 = 종전대로 새 사건 1건
    wp('TU_NOF', { status: 'pending' }); const b = mkU('S13|U50|P_OLD2', 'TU_NOF'); n0 = r12(); fr = sc._syncIncidents(res('S13|U50|P_NEW2'), ['S13'], {});
    chk('(U50-2) funcs 없는 안 = 새 사건 1건', fr.length === 1 && r12() === n0 + 1, JSON.stringify(fr));
    clear([b, ...fr]);
    // (3) 다른 감지기 함수 = 새 사건 1건
    wp('TU_OTH', { status: 'pending', recurSig: { funcs: ['otherDetector'] } }); const c = mkU('S13|U50|P_OLD3', 'TU_OTH'); n0 = r12(); fr = sc._syncIncidents(res('S13|U50|P_NEW3'), ['S13'], {});
    chk('(U50-3) funcs 의 함수가 다름 = 새 사건 1건', fr.length === 1 && r12() === n0 + 1, JSON.stringify(fr));
    clear([c, ...fr]);
    // (4) 안이 applied = 새 사건 1건
    wp('TU_APP', { status: 'applied', recurSig: { funcs: ['humanWaitOverReject'] } }); const d = mkU('S13|U50|P_OLD4', 'TU_APP'); n0 = r12(); fr = sc._syncIncidents(res('S13|U50|P_NEW4'), ['S13'], {});
    chk('(U50-4) 안 applied = 새 사건 1건', fr.length === 1 && r12() === n0 + 1, JSON.stringify(fr));
    clear([d, ...fr]);
    for (const id of ['TU_FIX', 'TU_NOF', 'TU_OTH', 'TU_APP']) fs.rmSync(path.join(pd, `${id}.json`), { force: true }); fs.rmSync(ucf, { force: true }); }
  // S5 실행 오류: 새 서명 1건 → fail, 같은 서명 다시 점검 = 기준 미만이면 통과
  errlog.note('orch-watch', 'tick', new Error('boom 12'));
  r = await sc.run(['S5'], '시험'); chk('S5 새 오류 서명 = 실패 1건', r.checks.S5.status === 'fail' && r.checks.S5.count === 1 && /새 서명/.test(r.checks.S5.items[0].what), JSON.stringify(r.checks.S5.items));
  r = await sc.run(['S5'], '시험'); chk('S5 본 서명 1회 = 통과(3회 미만)', r.checks.S5.status === 'ok' && r.checks.S5.info.week === 1);
  // 개선안 20261203065709_INC: S5 사건(20261203_041816_R12_ALL_2)이 항목에서 빠졌다고 닫혔으나 같은 서명 오류가 04:26:16 에 또 기록됨.
  //   같은 서명 오류가 사건 뒤(마지막으로 본 시각 뒤)에 또 기록됐으면 열린 채 두고, 새 기록이 없는 다음 점검에서 닫음
  { const ef = errlog.file(); const add = ms => fs.appendFileSync(ef, JSON.stringify({ at: new Date(ms).toISOString(), ms, mod: 'orch-selfcheck', fn: 'worklistCycle', msg: 'require(...).harnessFileOf is not a function', code: '', stack: [], sig: errlog.signature('orch-selfcheck', 'worklistCycle', 'require(...).harnessFileOf is not a function'), skipped: 0 }) + NL, 'utf8');
    const sKey = `S5|${errlog.signature('orch-selfcheck', 'worklistCycle', 'require(...).harnessFileOf is not a function')}`; const incOf = () => watch.list(400).find(i => i.rule === 'R12' && (i.evidence || {}).key === sKey);
    add(Date.now() - 1000); r = await sc.run(['S5'], '시험 S5 재발 04:18'); const i0 = incOf();
    chk('(S5-가) 새 서명 = 사건 open(04:18 사건)', !!i0 && i0.status === 'open' && keys(r, 'S5').includes(sKey), JSON.stringify(i0 && i0.status));
    add(Date.now() + 5); await new Promise(res => setTimeout(res, 20)); r = await sc.run(['S5'], '시험 S5 재발 04:26'); let i1 = watch.get(i0.id);
    chk('(S5-나) 항목에서 빠졌어도 같은 서명 오류가 사건 뒤 또 기록됨 = resolved 아님', !keys(r, 'S5').includes(sKey) && i1.status !== 'resolved', JSON.stringify([i1.status, (i1.actions || []).slice(-1)[0]]));
    r = await sc.run(['S5'], '시험 S5 새 기록 없음'); i1 = watch.get(i0.id);
    chk('(S5-다) 그 뒤 새 기록 없음 = resolved', i1.status === 'resolved' && /S5 항목에서 사라짐/.test(((i1.actions || []).slice(-1)[0] || {}).what || ''), i1.status);
    fs.rmSync(path.join(vibeDir, 'orch', 'incidents', `${i0.id}.json`), { force: true }); }
  // S6 미확인 원장
  r = await sc.run(['S6'], '시험'); chk('S6 이력 수집 전 = 건너뜀', r.checks.S6.status === 'skip');
  await hist.collect(); r = await sc.run(['S6', 'S9'], '시험');
  const rows = sc.ledger(); chk('S6 미확인 3건 · 다시 로드 필요 2건', r.checks.S6.status === 'warn' && rows.length === 3 && rows.filter(x => x.reload).length === 2 && r.checks.S6.info.open === 3 && r.checks.S6.info.reloadOpen === 2, JSON.stringify(rows.map(x => x.text)));
  const vsRow = rows.find(x => x.text === 'VS Code 화면 미확인.'); chk("'VS Code 화면 미확인.' 항목 = reload true(2026-11-19 SELF_2)", !!vsRow && vsRow.reload === true, JSON.stringify(vsRow));
  fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true }); fs.appendFileSync(path.join(vibeDir, 'orch', 'activations.jsonl'), JSON.stringify({ ms: Date.parse('2026-11-19T11:00:00+09:00') }) + NL);
  chk('창 로드 기록이 절 시각 뒤 = 로드 표시', sc.ledger().find(x => x.reload).loaded !== '');
  sc.markUnverified(rows[0].key, 'confirmed', '사용자', '확인함'); r = await sc.run(['S6'], '시험');
  chk('확인 처리 뒤 열림 2건', r.checks.S6.info.open === 2 && r.checks.S6.info.confirmed === 1);
  // 개선안 20261201055141_SELF: '반영 뒤 확인 N건:' 행은 그 절 개선안이 applied 이고 postChecks N건이 전부 closed 면 VMO 확인. 시험 뒤 CHANGELOG, 개선안을 되돌림
  { const clF = path.join(vmd, 'CHANGELOG.md'); const cl0 = fs.readFileSync(clF, 'utf8'); const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true });
    const sec = (n, id, cnt) => ['', `## (판 번호 없음, VM 저장소) 반영 뒤 확인 시험 ${n} (2026-11-20 1${n}:00)`, `- 개선안 ${id} 반영`, `- 미확인: 반영 뒤 확인 ${cnt}건: v1 가 화면 확인 / v2 나 화면 확인`].join(NL);
    const pc = (...s) => s.map((x, i) => x === 'closed' ? { n: i + 1, status: 'closed', closedAt: `2026-11-21 0${i + 1}:00`, closedBy: 'log', closedWhy: `근거 ${i + 1}` } : { n: i + 1, status: 'open' });
    const P5 = { A: ['20261201000001_SELF', 2, pc('closed', 'closed')], B: ['20261201000002_SELF', 2, pc('closed', 'open')], C: ['20261201000003_SELF', 3, pc('closed', 'closed')], D: ['20261201000004_SELF', 2, null], E: ['20261201000005_SELF', 2, pc('closed', 'closed')] };
    let n = 0; for (const [, [id, cnt, pcs]] of Object.entries(P5)) { n++; fs.appendFileSync(clF, sec(n, id, cnt)); if (pcs) fs.writeFileSync(path.join(pd, `${id}.json`), JSON.stringify({ id, status: 'applied', postChecks: pcs })); }
    await hist.collect(); const rowOf = id => (sc.ledger() || []).find(x => /^반영 뒤 확인/.test(x.text) && x.title.includes(`시험 ${Object.keys(P5).indexOf(id) + 1}`)) || {};
    const eKey = rowOf('E').key; if (eKey) sc.markUnverified(eKey, 'open', '사용자', '사람이 다시 봄');
    const a = rowOf('A'); chk('반영 뒤 확인: postChecks 전부 닫힘 = confirmed · VMO · 마지막 닫은 시각 · 닫은 근거', a.status === 'confirmed' && a.by === 'VMO' && a.at === '2026-11-21 02:00' && a.note === '근거 1 / 근거 2', JSON.stringify(a));
    chk('반영 뒤 확인: 일부만 닫힘 = open', rowOf('B').status === 'open', JSON.stringify(rowOf('B')));
    chk('반영 뒤 확인: 글의 건수와 postChecks 수 다름 = open', rowOf('C').status === 'open', JSON.stringify(rowOf('C')));
    chk('반영 뒤 확인: 개선안 파일 없음 = open', rowOf('D').status === 'open', JSON.stringify(rowOf('D')));
    chk('반영 뒤 확인: 사람이 open 으로 정함 = open(unverified.json 먼저)', !!eKey && rowOf('E').status === 'open' && rowOf('E').by === '사용자', JSON.stringify(rowOf('E')));
    fs.writeFileSync(clF, cl0); for (const [id] of Object.values(P5)) fs.rmSync(path.join(pd, `${id}.json`), { force: true }); await hist.collect(); }
  // S7 · S12
  watch.tick(); r = await sc.run(['S7', 'S12'], '시험');
  chk('S7 감시기 tick 시각 · 규칙별 건수', r.checks.S7.info.started === true && !!r.checks.S7.info.lastTickAt && r.checks.S7.info.byRule.R12 === 7 /* S1 1 · S3 1 · S4 4 · S5 1 */, JSON.stringify(r.checks.S7.info));
  // 개선안 20261215021137_SELF: 24시간 넘은 사건 중 안 대기 사건은 S7|stale|waiting 1줄, 그 밖은 오래된 순 · info.stale = staleWaiting + staleNoWait
  { const incD = path.join(vibeDir, 'orch', 'incidents'); const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true }); const before = new Set(fs.readdirSync(incD));
    const H = 3600000; const t = Date.now(); const wp = (id, st) => fs.writeFileSync(path.join(pd, `${id}.json`), JSON.stringify({ id, status: st }));
    const mk = (n, patch) => { const x = watch.raise('R12', { screen: '', sig: `R12|S1|${n}.js`, key: 'S1', title: n, detail: '', evidence: { check: 'S1', key: `S1|${n}.js`, file: '', result: '' } }); watch.update(x.id, patch, null); return x.id; };
    wp('TS7_WAIT', 'pending'); wp('TS7_DONE', 'applied');
    const ws = []; for (let i = 0; i < 12; i++) ws.push(mk(`s7w${i}`, { ms: t - (25 + i / 2) * H, proposal: 'TS7_WAIT', handler: { by: 'agent', ref: 'TS7_WAIT', at: '' } }));
    let rs = await sc.run(['S7'], '시험 S7 묶음'); let sk = keys(rs, 'S7').filter(k => /^S7\|stale/.test(k));
    chk('(S7-가) 안 pending 사건 12건 = S7|stale|waiting 1줄', sk.join() === 'S7|stale|waiting' && rs.checks.S7.info.staleWaiting === 12 && /12건 개선안 대기/.test(rs.checks.S7.items.find(i => i.key === 'S7|stale|waiting').what), JSON.stringify(sk));
    const old = mk('s7old', { ms: t - 40 * H, proposal: 'TS7_DONE', handler: { by: 'agent', ref: 'TS7_DONE', at: '' } }); const newer = mk('s7new', { ms: t - 24.5 * H });
    rs = await sc.run(['S7'], '시험 S7 순서'); sk = keys(rs, 'S7').filter(k => /^S7\|stale/.test(k)); const it0 = rs.checks.S7.items.find(i => i.key === sk[0]) || {};
    chk('(S7-나) 안 applied 인 오래된 사건 1건과 최신 대기 사건 12건 = 오래된 사건이 첫 줄 · 안 상태 적음', sk[0] === `S7|stale|${old}` && sk[1] === `S7|stale|${newer}` && sk[2] === 'S7|stale|waiting' && sk.length === 3 && /안 상태 TS7_DONE applied$/.test(it0.detail || ''), JSON.stringify(sk));
    const inf = rs.checks.S7.info; chk('(S7-다) info.stale = staleWaiting + staleNoWait', inf.stale === inf.staleWaiting + inf.staleNoWait && inf.staleWaiting === 12 && inf.staleNoWait === 2, JSON.stringify([inf.stale, inf.staleWaiting, inf.staleNoWait]));
    for (const f of fs.readdirSync(incD)) if (!before.has(f)) fs.rmSync(path.join(incD, f), { force: true });
    for (const id of ['TS7_WAIT', 'TS7_DONE']) fs.rmSync(path.join(pd, `${id}.json`), { force: true }); void ws; }
  const k12 = keys(r, 'S12'); chk('S12 읽는 코드 없는 설정 3건(hook 에서 읽는 hookOnlyKey, hookPsKey 제외 · .bak_ 사본에만 있는 bakOnlyKey 포함)', k12.includes('S12|orch|ghostKey') && k12.includes('S12|orch|bakOnlyKey') && k12.includes('S12|cfg|vibeManager.deadSetting') && !k12.includes('S12|orch|hookOnlyKey') && !k12.includes('S12|orch|hookPsKey') && k12.length === 3, JSON.stringify(k12));
  const g = await sc.gate(); chk('게이트: 시험 실행기 없음 = 통과 아님 · S4 실패 표시', g.ok === false && g.bad.includes('S4'), g.text);
  const h = fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'history.jsonl'), 'utf8').trim().split(NL);
  chk('회차 기록', h.length >= 9 && JSON.parse(h[0]).status.S1 === 'fail:1');
  // tick(): VM 파일을 바꾼 직후에는 가벼운 점검에서 S3 를 빼고, selfSettleSec 뒤 무거운 점검에서 판정한다
  const selfF = path.join(vibeDir, 'orch', 'selfcheck'); const resNow = () => JSON.parse(fs.readFileSync(path.join(selfF, 'result.json'), 'utf8')); const r12 = () => watch.list().filter(x => x.rule === 'R12').length;
  const setCfg = o => mk(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: Object.assign({ agentEnabled: false, selfErrRepeat: 3, tickSec: 30, selfDiagOnFail: false, selfAutoApply: false, selfLightMin: 0, selfIdleMin: 0 }, o) /* 2026-12-10 오류 없을 때 간격(selfIdleMin)도 0 = 매 tick 정기 점검 */ }));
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
    chk('S8: cause_class 없음 = 1건(종전대로)', k8c.filter(k => k === 'S8|P_CC_NONE').length === 1, JSON.stringify(k8c));
    // 개선안 20261202165931_INC: R12 사건은 detail 첫 ' · ' 앞 판정 사유(숫자 → #)가 둘 다 있고 다르면 재발 아님. 실제 사건 20261130_124536_R12_ALL, 20261202_152237_R12_ALL · 개선안 20261130131200_INC 반영 2026-12-01 09:37
    setCfg({ selfSettleSec: 0, selfRepeatWatchHours: 48 });
    const inc12 = (id, ms, detail) => fs.writeFileSync(path.join(id8, id + '.json'), JSON.stringify({ id, rule: 'R12', sig: 'R12|S13|U3|stuckProp', ms, at: new Date(ms).toISOString(), status: 'open', title: id, detail }));
    const D1 = '같은 안이 줄 맨 앞에서 58분(2주기 47분 넘음) · 최근 시도 2026-11-30 12:44 · 최근 간격 중앙값 24분(간격 40개 실측)';
    const D2 = '34분(최근 간격 x 2) 안에 반영 시도 기록 없음 · 최근 시도 2026-12-02 14:41 · 최근 간격 중앙값 17분(간격 72개 실측)';
    fs.writeFileSync(path.join(id8, 'R12REAL_SRC.json'), JSON.stringify({ id: 'R12REAL_SRC', rule: 'R12', sig: 'R12|S13|U3|stuckProp', ms: Date.parse('2026-11-30T12:45:36+09:00'), at: '2026-11-30T12:45:36+09:00', status: 'open', title: 'R12REAL_SRC', detail: D1, agent: { cause_class: 'engine' } }));
    inc12('R12REAL_AGAIN', Date.parse('2026-12-02T15:22:37+09:00'), D2);
    fs.writeFileSync(path.join(pd, 'P_R12_REAL.json'), JSON.stringify({ id: 'P_R12_REAL', status: 'applied', incident: 'R12REAL_SRC', title: 'P_R12_REAL', history: [{ at: '2026-12-01T09:37:18+09:00', what: '반영 완료' }] }));
    const tR = Date.now() - 3600000; inc12('R12SAME_SRC', tR - 600000, '같은 안이 줄 맨 앞에서 58분(2주기 47분 넘음) · 최근 시도 a'); inc12('R12SAME_AGAIN', Date.now() - 600000, '같은 안이 줄 맨 앞에서 71분(2주기 50분 넘음) · 최근 시도 b');
    fs.writeFileSync(path.join(pd, 'P_R12_SAME.json'), JSON.stringify({ id: 'P_R12_SAME', status: 'applied', incident: 'R12SAME_SRC', title: 'P_R12_SAME', history: [{ at: new Date(tR).toISOString(), what: '반영 완료' }] }));
    const r8r = await sc.run(['S8'], '시험 R12 사유'); const k8r = r8r.checks.S8.items.map(i => i.key);
    chk('S8: 실제 R12 사건 2건(맨 앞 정체 → 시도 기록 없음) = 0건', !k8r.includes('S8|P_R12_REAL'), JSON.stringify(k8r));
    chk('S8: R12 같은 사유 갈래, 숫자만 다름 = 1건', k8r.filter(k => k === 'S8|P_R12_SAME').length === 1, JSON.stringify(k8r));
    chk('S8: R5 분류 없음 = 1건(종전대로)', k8r.filter(k => k === 'S8|P_CC_NONE').length === 1, JSON.stringify(k8r));
    chk('S8: 사유가 달라 뺀 건수 info.diffReason = 1', r8r.checks.S8.info && r8r.checks.S8.info.diffReason === 1, JSON.stringify(r8r.checks.S8.info));
    // 개선안 20261204090329_SELF: 실제 사건 20261202_000107_R12_ALL 재현. 같은 원 사건의 다른 안(20261202092746_INC)이 pending 이면 재발로 세지 않음, recurSig 가 있으면 서명 건수로 셈
    { const SIG = 'R12|S13|U3|approvedWait'; const DU = '기준 30분 · 20261201155212_SELF DMF0020 TO-BE 지난 월 칸 잠금 조건의 AS-IS 차이 확인 (승인 뒤 58분 · pending';
      const incU = (id, at, cc) => fs.writeFileSync(path.join(id8, id + '.json'), JSON.stringify(Object.assign({ id, rule: 'R12', sig: SIG, ms: Date.parse(at), at, status: 'open', title: id, detail: DU }, cc ? { agent: { cause_class: cc } } : {})));
      const SRC = '20261202_000107_R12_ALL'; const AG = ['20261204_065527_R12_ALL', '20261204_070355_R12_ALL', '20261204_072239_R12_ALL'];
      incU(SRC, '2026-12-02T00:01:07+09:00', 'engine'); incU(AG[0], '2026-12-04T06:55:27+09:00'); incU(AG[1], '2026-12-04T07:03:55+09:00'); incU(AG[2], '2026-12-04T07:22:39+09:00', 'engine');
      const P44 = { id: '20261202092744_INC', status: 'applied', incident: SRC, needsReload: false, appliedMs: 1796319244769, title: '같은 사유로 막힌 승인 안의 다음 시도 시각 갱신', targets: ['tools/VibeManager/orch-improve.js'], history: [{ at: '2026-12-04T02:34:05+09:00', what: '반영 완료' }] };
      const P45 = { id: '20261202092745_INC', status: 'applied', incident: SRC, needsReload: true, appliedMs: 1796320091836, effectiveMs: 1796335873373, title: '작업 모드 대기 경로에서 사람 승인 이력 승인 줄을 남김', targets: ['tools/VibeManager/orch-improve.js'], history: [{ at: '2026-12-04T02:48:11+09:00', what: '반영 완료' }] };
      const P46 = { id: '20261202092746_INC', status: 'pending', incident: SRC, title: 'DMF0020 지난 월 칸 잠금 차이 확인을 화면별 보완 판정 항목으로 옮김', targets: ['nscm-fe/features/master/src/pages/sales-future-price/components/SalesFuturePriceGrid.tsx'], history: [] };
      const wp = o => fs.writeFileSync(path.join(pd, o.id + '.json'), JSON.stringify(o)); wp(P44); wp(P45); wp(P46);
      setCfg({ selfSettleSec: 0, selfRepeatWatchHours: 48 });
      const mine = k => k.filter(x => /^S8\|2026120209274[456]_INC$/.test(x));
      let r8u = await sc.run(['S8'], '시험 형제 안'); let ku = mine(r8u.checks.S8.items.map(i => i.key));
      chk('S8: 같은 원 사건 안 20261202092746_INC pending = 744, 745 항목 0건 · info.siblingPending', ku.length === 0 && ((r8u.checks.S8.info || {}).siblingPending || []).includes('20261202092746_INC'), JSON.stringify([ku, r8u.checks.S8.info]));
      wp(Object.assign({}, P46, { status: 'applied' })); r8u = await sc.run(['S8'], '시험 형제 안 반영'); ku = mine(r8u.checks.S8.items.map(i => i.key));
      chk('S8: 20261202092746_INC applied = 종전대로 2건(744, 745)', ku.sort().join() === 'S8|20261202092744_INC,S8|20261202092745_INC', JSON.stringify(ku));
      wp(P46); wp(Object.assign({}, P45, { recurSig: { rules: [SIG] } })); r8u = await sc.run(['S8'], '시험 재발 서명'); const it45 = r8u.checks.S8.items.filter(i => /^S8\|2026120209274[456]_INC$/.test(i.key));
      chk('S8: recurSig 있는 745 = 효력 07:11 뒤 1건, 기준 구간 2건이라 0건 · 서명 없는 744 = 형제 pending 이라 0건', it45.length === 0 && (r8u.checks.S8.info || {}).bySig === 1, JSON.stringify([it45, r8u.checks.S8.info]));
      wp(Object.assign({}, P45, { recurSig: { rules: [SIG] }, effectiveMs: Date.parse('2026-12-04T07:00:00+09:00') })); r8u = await sc.run(['S8'], '시험 재발 서명 기준 초과'); const it45b = r8u.checks.S8.items.filter(i => /^S8\|2026120209274[456]_INC$/.test(i.key));
      chk('S8: recurSig 있는 745 = 효력 07:00 뒤 2건, 기준 구간 1건이라 항목 1건, detail 에 두 건수', it45b.length === 1 && it45b[0].key === 'S8|20261202092745_INC' && it45b[0].level === 'fail' && /같은 사건 2건/.test(it45b[0].what) && /효력 뒤 2건, 기준 1건 /.test(it45b[0].detail) && /20261204_072239_R12_ALL/.test(it45b[0].detail), JSON.stringify(it45b));
      // 개선안 20261212214136_INC: 사건 20261212_212916_R12_ALL_2 재현. 20261210173840_INC 서명 R12|S13|U32, 효력 2026-12-12 17:05:12, 감시 24시간. 효력 뒤 1건(20261212_192044_R12_ALL_2), 기준 구간 1건이면 재발 아님
      { const S32 = 'R12|S13|U32'; const P73 = { id: '20261210173840_INC', status: 'applied', incident: '20261210_173646_R12_ALL_2', needsReload: true, appliedMs: 1797061785862, effectiveMs: 1797062712388, title: 'Role 이 멈춰 있으면 정기 컨설팅 타이머를 종전대로 띄움', targets: ['tools/VibeManager/orch-vision.js'], recurSig: { rules: [S32] }, history: [{ at: '2026-12-12T16:49:46+09:00', what: '반영 완료' }] };
        const inc32 = (id, at) => fs.writeFileSync(path.join(id8, id + '.json'), JSON.stringify({ id, rule: 'R12', sig: S32 + '|consult', ms: Date.parse(at), at, status: 'open', title: id }));
        const BASE32 = '20261212_090000_R12_ALL_9'; inc32('20261212_192044_R12_ALL_2', '2026-12-12T19:20:44+09:00'); inc32(BASE32, '2026-12-12T09:00:00+09:00'); wp(P73); setCfg({ selfSettleSec: 0, selfRepeatWatchHours: 24 });
        let i32 = (await sc.run(['S8'], '시험 U32 기준 1건')).checks.S8.items.filter(i => i.key === 'S8|20261210173840_INC');
        chk('S8: 서명 R12|S13|U32 효력 뒤 24시간 1건, 기준 구간 1건 = 0건', i32.length === 0, JSON.stringify(i32));
        fs.unlinkSync(path.join(id8, BASE32 + '.json')); i32 = (await sc.run(['S8'], '시험 U32 기준 0건')).checks.S8.items.filter(i => i.key === 'S8|20261210173840_INC');
        chk('S8: 서명 R12|S13|U32 효력 뒤 24시간 1건, 기준 구간 0건 = 1건, detail 에 두 건수', i32.length === 1 && /효력 뒤 1건, 기준 0건/.test(i32[0].detail) && /20261212_192044_R12_ALL_2/.test(i32[0].detail), JSON.stringify(i32));
        fs.unlinkSync(path.join(id8, '20261212_192044_R12_ALL_2.json')); fs.unlinkSync(path.join(pd, P73.id + '.json')); setCfg({ selfSettleSec: 0, selfRepeatWatchHours: 48 }); }
      // 개선안 20261212213929_INC: 이벤트 서명 selfcheck.autoapply. 사건 20261212_212916_R12_ALL 값(효력 뒤 12건, 기준 구간 22건)은 재발 아님
      { const evF = path.join(vibeDir, 'orch', 'events.jsonl'); const ev0 = fs.existsSync(evF) ? fs.readFileSync(evF) : null; const H = 3600000; const tA = Date.now() - 2 * H; const AID = '20261210202522_INC';
        const PA = { id: AID, status: 'applied', incident: SRC, needsReload: false, appliedMs: tA, title: '반영 실패 원인 분류', targets: ['tools/VibeManager/orch-usercheck.js'], recurSig: { events: [{ type: 'selfcheck.autoapply' }] }, history: [{ at: new Date(tA).toISOString(), what: '반영 완료' }] }; wp(PA);
        const s8ev = async (after, before, first) => { const L = []; const add = (type, ms) => L.push(JSON.stringify({ type, ms, at: new Date(ms).toISOString() })); if (first) add('vm.start', tA - 5 * H); for (let i = 0; i < before; i++) add('selfcheck.autoapply', tA - H + i * 60000); for (let i = 0; i < after; i++) add('selfcheck.autoapply', tA + 60000 + i * 60000);
          fs.writeFileSync(evF, L.join(NL) + NL); return (await sc.run(['S8'], '시험 이벤트 서명')).checks.S8.items.filter(i => i.key === `S8|${AID}`); };
        let ia = await s8ev(12, 22, true); chk('S8: selfcheck.autoapply 효력 뒤 12건, 기준 구간 22건 = 0건', ia.length === 0, JSON.stringify(ia));
        ia = await s8ev(23, 22, true); chk('S8: selfcheck.autoapply 효력 뒤 23건, 기준 구간 22건 = 실패 항목 1건', ia.length === 1 && ia[0].level === 'fail' && /효력 뒤 23건, 기준 22건 /.test(ia[0].detail), JSON.stringify(ia));
        ia = await s8ev(12, 0, false); chk('S8: 이벤트 기록이 기준 구간보다 늦게 시작 = 경고 항목 1건, 기준 건수 미확인', ia.length === 1 && ia[0].level === 'warn' && /기준 건수 미확인/.test(ia[0].detail), JSON.stringify(ia));
        // 개선안 20261213210557_INC: 20261211172330_INC 서명(R12 + 조건 없는 claude.end) = 넓은 조건뿐이라 셈에서 뺌. R7 서명은 종전대로 셈
        { const CID = '20261211172330_INC'; const PC = { id: CID, status: 'applied', incident: SRC, needsReload: false, appliedMs: tA, title: '보고 뒤 입력 없음 감지', targets: ['tools/VibeManager/orch-usercheck.js'], recurSig: { rules: ['R12'], events: [{ type: 'claude.end', noRunId: false, running: false }] }, history: [{ at: new Date(tA).toISOString(), what: '반영 완료' }] }; wp(PC);
          const ceRun = async (after, before) => { const L = [JSON.stringify({ type: 'vm.start', ms: tA - 5 * H })]; for (let i = 0; i < before; i++) L.push(JSON.stringify({ type: 'claude.end', ms: tA - H + i * 60000, source: 'orch', exit: 0 })); for (let i = 0; i < after; i++) L.push(JSON.stringify({ type: 'claude.end', ms: tA + 60000 + i * 60000, source: 'orch', exit: 0 }));
            fs.writeFileSync(evF, L.join(NL) + NL); return (await sc.run(['S8'], '시험 claude.end 서명')).checks.S8.items.filter(i => i.key === `S8|${CID}`); };
          let ic = await ceRun(23, 28); chk('S8: R12 + 조건 없는 claude.end 효력 뒤 23건, 기준 구간 28건 = 0건', ic.length === 0, JSON.stringify(ic));
          ic = await ceRun(23, 0); chk('S8: R12 + 조건 없는 claude.end 효력 뒤 23건, 기준 구간 0건 = 넓은 조건이라 0건', ic.length === 0, JSON.stringify(ic));
          fs.rmSync(path.join(pd, CID + '.json'), { force: true });
          const RID = '20261205142606_INC'; const PR = { id: RID, status: 'applied', incident: SRC, needsReload: false, appliedMs: tA, title: 'R7 재발 서명', targets: ['tools/VibeManager/orch-improve.js'], recurSig: { rules: ['R7'] }, history: [{ at: new Date(tA).toISOString(), what: '반영 완료' }] }; wp(PR);
          const r7 = ['20261216_000001_R7_A', '20261216_000002_R7_B']; r7.forEach((id, i) => { const ms = tA + (i + 1) * 60000; fs.writeFileSync(path.join(id8, id + '.json'), JSON.stringify({ id, rule: 'R7', sig: 'R7|x', ms, at: new Date(ms).toISOString(), status: 'open', title: id })); });
          const i7 = (await sc.run(['S8'], '시험 R7 서명')).checks.S8.items.filter(i => i.key === `S8|${RID}`);
          chk('S8: R7 서명 효력 뒤 2건, 기준 구간 0건 = 항목 1건', i7.length === 1 && /효력 뒤 2건, 기준 0건/.test(i7[0].detail), JSON.stringify(i7));
          r7.forEach(id => fs.rmSync(path.join(id8, id + '.json'), { force: true })); fs.rmSync(path.join(pd, RID + '.json'), { force: true }); }
        if (ev0) fs.writeFileSync(evF, ev0); else fs.rmSync(evF, { force: true }); fs.rmSync(path.join(pd, AID + '.json'), { force: true }); }
      for (const id of [P44.id, P45.id, P46.id]) fs.rmSync(path.join(pd, id + '.json'), { force: true }); for (const id of [SRC, ...AG]) fs.rmSync(path.join(id8, id + '.json'), { force: true }); }
    setCfg({ selfSettleSec: 0 }); }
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
  { // 2026-12-10 개선안 20261210014704_SELF 단계 3: 입장 판단 CPU 출처가 job-runner, orch-selfcheck, run_verify 에서 같은 파일
    const jrm = require(path.join(dir, 'job-runner'));
    const ctr = { now: 70, avg: 42.5, n: 30, at: Date.now(), stale: false };
    const Lc = { cpu: 95, cpuSource: 'counter', ctr }, Ls = { cpu: 95, cpuSource: 'counter', ctr: Object.assign({}, ctr, { stale: true }) }, Lo = { cpu: 33, cpuSource: 'oscpus', ctr };
    const a = [Lc, Ls, Lo, { cpu: 12, cpuSource: 'counter', ctr: null }].map(L => [jrm.admitCpu(L), sc.admitCpu(L)]);
    chk('단계 3 counter = 30초 평균, 두 모듈 같은 값과 출처', a[0][0].cpu === 42.5 && JSON.stringify(a[0][0]) === JSON.stringify(a[0][1]) && a[0][0].src.includes(jrm.CPU_FILE), JSON.stringify(a[0]));
    chk('단계 3 기록 멈춤 = 미측정, oscpus = 종전 값, 수집 꺼짐 = 종전 값', a[1][0].cpu === null && a[1][1].cpu === null && a[2][0].cpu === 33 && a[2][1].cpu === 33 && a[3][0].cpu === 12 && a[3][1].cpu === 12, JSON.stringify(a.slice(1)));
    chk('단계 3 CPU_FILE 같음(job-runner, orch-selfcheck)', jrm.CPU_FILE === sc.CPU_FILE && jrm.CPU_FILE === '.vibe/orch/cpu/samples.jsonl', jrm.CPU_FILE + ' ' + sc.CPU_FILE);
    const rv = path.resolve(dir, '..', 'Harness', 'verify'); const pr = fs.mkdtempSync(path.join(os.tmpdir(), 'cpu3-'));
    fs.mkdirSync(path.join(pr, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(pr, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { cpuSource: 'counter', cpuAvgSec: 30 } }));
    fs.mkdirSync(path.join(pr, '.vibe', 'orch', 'cpu'), { recursive: true }); const t0 = 1796834000000; const rows = [];
    for (let i = 0; i < 40; i++) rows.push(JSON.stringify({ ms: t0 + i * 1000, ctr: i < 10 ? 99 : 40 + (i % 2) * 2 }));
    fs.writeFileSync(path.join(pr, ...jrm.CPU_FILE.split('/')), rows.join('\n') + '\n');
    const py = "import sys,json;sys.path.insert(0,sys.argv[1]);import run_verify as R;R.ROOT=sys.argv[2];print(json.dumps([R.CPU_FILE,R.counter_avg(float(sys.argv[3])),R.counter_avg(float(sys.argv[3])+60000)]))";
    const o = require('child_process').spawnSync('python', ['-c', py, rv, pr, String(t0 + 39000 + 500)], { encoding: 'utf8', windowsHide: true, timeout: 60000 });
    let res = null; try { res = JSON.parse(String(o.stdout).trim().split(/\r?\n/).pop()); } catch { }
    chk('단계 3 run_verify 같은 CPU_FILE, 30초 평균 41, 기록 멈춤 = None', !!res && res[0] === jrm.CPU_FILE && res[1] && res[1][0] === 41 && res[1][1] === 30 && res[2] === null, String(o.stdout).slice(-300) + String(o.stderr).slice(-300));
    try { fs.rmSync(pr, { recursive: true, force: true }); } catch { } }
  // 개선안 20261201120857_SELF: 앞 500개 밖 끝나지 않은 안도 propList, 자가진단 입력 known 에 들어감
  { const pr5 = fs.mkdtempSync(path.join(os.tmpdir(), 'self-prop-')); const p5 = { root: pr5, vibeDir: path.join(pr5, '.vibe'), extDir: path.join(pr5, 'installed') }; mk(path.join(pr5, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
    sc.init({ paths: () => p5, timer: false, autoSync: false, inventory: false, incidents: false, docStyle: false }); const pd = path.join(p5.vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true }); const W = (id, o) => fs.writeFileSync(path.join(pd, `${id}.json`), JSON.stringify(Object.assign({ id, title: `안 ${id}`, targets: ['tools/VibeManager/x.js'] }, o)));
    for (let i = 0; i < 510; i++) W(`20991201${String(100000 + i)}_TA`, { status: 'applied' });
    W('20991130000000_OLDP', { status: 'pending', title: 'P'.repeat(300) }); W('20991129000000_OLDF', { status: 'apply-failed' }); W('20991128000000_OLDR', { status: 'rejected', reason: '할 일 없음' }); W('20991127000000_OLDA', { status: 'applied' });
    let t0 = Date.now(); const L1 = sc._propList(); const ms1 = Date.now() - t0; t0 = Date.now(); const L2 = sc._propList(); const ms2 = Date.now() - t0;
    const ids = new Set(L1.map(x => x.id));
    chk('propList: 앞 500개 밖 대기, 반영 실패 안 포함, 반영 완료 안 제외', ids.has('20991130000000_OLDP') && ids.has('20991129000000_OLDF') && !ids.has('20991127000000_OLDA') && !ids.has('20991128000000_OLDR') && L2.length === L1.length, `건수 ${L1.length} 첫 ${ms1}ms 둘째 ${ms2}ms`);
    const kn = sc._knownList(); const kp = kn.find(x => x.id === '20991130000000_OLDP');
    chk('known: 대기 안 전부(앞 500개 밖 포함), 제목 160자, 오래된 반려 안 사유 포함', !!kp && kp.title.length === 160 && kn.some(x => x.id === '20991129000000_OLDF') && kn.some(x => x.id === '20991128000000_OLDR' && x.reason === '할 일 없음') && !kn.some(x => x.status === 'applied') && kn.filter(x => /^(pending|approved|applying|apply-failed)$/.test(x.status)).length === L1.filter(x => /^(pending|approved|applying|apply-failed)$/.test(x.status)).length, `known ${kn.length}건`);
    await new Promise(x => setTimeout(x, 30)); W('20991130000000_OLDP', { status: 'applied', title: 'done' });
    chk('상태 캐시: 파일이 바뀌면 다시 읽음(반영 완료 → 제외)', !sc._propList().some(x => x.id === '20991130000000_OLDP'));
    t0 = Date.now(); let aq = null; try { aq = sc.applyQueue(sc._propList(), { chainBusy: false }); } catch (e) { aq = { err: String(e) }; }
    console.log(`INFO applyQueue 소요 ${Date.now() - t0}ms · propList 첫 ${ms1}ms 둘째 ${ms2}ms · ready ${aq && aq.ready ? aq.ready.length : '-'} blocked ${aq && aq.blocked ? aq.blocked.length : '-'}${aq && aq.err ? ' ' + aq.err : ''}`);
    try { fs.rmSync(pr5, { recursive: true, force: true }); } catch { } }
  // 개선안 20261210170823_INC: 시험 도중 VM 파일이 바뀌면 실패한 시험만 1번 다시 돌린 결과로 판정. 가짜 run_all.js 가 부른 인자를 calls.txt 에 남김
  { const r6 = fs.mkdtempSync(path.join(os.tmpdir(), 'self-edit-')); const v6 = path.join(r6, 'tools', 'VibeManager'); const p6 = { root: r6, vibeDir: path.join(r6, '.vibe'), extDir: path.join(r6, 'installed') };
    mk(path.join(r6, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false, selfTestTimeoutSec: 60, gateFreeze: false } })); const good = path.join(v6, 'good.js'); const calls = path.join(r6, 'calls.txt');
    const w6 = require(path.join(dir, 'orch-watch')); w6.init(p6, {}); sc.init({ paths: () => p6, timer: false, autoSync: false, inventory: false, docStyle: false });
    // 전체 실행 = t_e.js 실패, edit 면 good.js 를 고침. --only 실행 = again('ok' 통과, 'bad' 실패, 'none' 결과 줄 없음)
    const runner = (edit, again) => `const fs = require('fs'); const only = process.argv.includes('--only'); fs.appendFileSync(${JSON.stringify(calls)}, process.argv.slice(3).join(' ') + '\\n');
      if (!only && ${edit}) fs.writeFileSync(${JSON.stringify(good)}, 'module.exports = 22;'); const ok = only && ${JSON.stringify(again)} === 'ok'; const F = { file: 't_e.js', ok, code: ok ? 0 : 1, pass: 1, fail: ok ? 0 : 1, failLines: ok ? [] : [only ? 'FAIL 다시 잰 값' : 'FAIL 첫 값'], last: '', ms: 5 };
      const files = only ? [F] : [F, { file: 't_ok.js', ok: true, code: 0, pass: 1, fail: 0, failLines: [], last: 'ALL PASS', ms: 5 }]; if (!(only && ${JSON.stringify(again)} === 'none')) console.log('RESULT ' + JSON.stringify({ files, pass: files.length, fail: ok ? 0 : 1, sec: 1, skipped: [], parRerun: [] }));`;
    const go = async (edit, again) => { mk(good, 'module.exports = 1;'); mk(path.join(v6, 'test', 'run_all.js'), runner(edit, again)); fs.rmSync(calls, { force: true }); const r = await sc.run(['S2'], '시험 편집 도중'); const c = r.checks.S2; return { c, inc: r.newIncidents.length, k: c.items.map(i => i.key).join(), e: c.info.editedDuringRun, n: fs.readFileSync(calls, 'utf8').trim().split(/\r?\n/) }; };
    const a1 = await go(true, 'ok'); const x1 = (a1.e || [])[0] || {};
    chk('S2 편집 (1) 도중에 바뀌고 재실행 통과 = 항목 0건, 사건 0건, editedDuringRun 1건', a1.k === '' && a1.c.status === 'ok' && a1.inc === 0 && (a1.e || []).length === 1 && x1.file === 'good.js' && /^\d{4}-/.test(x1.at) && x1.rerun['t_e.js'] === '통과' && a1.c.info.ok === 2 && a1.c.info.fail === 0, JSON.stringify([a1.k, a1.inc, a1.e]));
    chk('S2 편집 (1) 재실행 1번, 실패한 시험만', a1.n.length === 2 && /--only t_e$/.test(a1.n[1]), JSON.stringify(a1.n));
    const a2 = await go(true, 'bad');
    chk('S2 편집 (2) 재실행에서도 실패 = S2|t_e.js 유지, 내용은 다시 잰 것, 재실행 1번', a2.k === 'S2|t_e.js' && a2.c.status === 'fail' && /다시 잰 값/.test(a2.c.items[0].detail) && a2.e[0].rerun['t_e.js'] === '실패' && a2.n.length === 2, JSON.stringify([a2.c.items, a2.e]));
    const a4 = await go(true, 'none');
    chk('S2 편집 (2) 재실행 결과 없음 = 종전 항목 유지', a4.k === 'S2|t_e.js' && /첫 값/.test(a4.c.items[0].detail) && a4.e[0].rerun === '결과 없음', JSON.stringify([a4.c.items, a4.e]));
    const a3 = await go(false, 'ok');
    chk('S2 편집 (3) 수정 시각 그대로 = 재실행 없음, S2|t_e.js 유지, editedDuringRun 없음', a3.k === 'S2|t_e.js' && a3.n.length === 1 && a3.e === undefined, JSON.stringify([a3.k, a3.n, a3.e]));
    try { fs.rmSync(r6, { recursive: true, force: true }); } catch { } }
  // 개선안 20261204202519_SELF: 자가진단 지시문 2번째 줄 = skillNote(P()). 선언 없으면 기본 문구, project.json skills.steps 선언이 있으면 끝 문장 추가
  { const base = require(path.join(dir, 'orch-agent')).SKILL_NOTE; const r7 = fs.mkdtempSync(path.join(os.tmpdir(), 'self7-')); const p7 = { root: r7, vibeDir: path.join(r7, '.vibe') };
    sc.init({ paths: () => p7, timer: false, autoSync: false, inventory: false, incidents: false, docStyle: false }); const l2 = () => sc.diagPrompt({ proposalMaxPerDiag: 5 }, 'x.json').split('\n')[1];
    const d0 = l2(); fs.mkdirSync(path.join(r7, 'vibe')); fs.writeFileSync(path.join(r7, 'vibe', 'project.json'), JSON.stringify({ skills: { steps: { 'vmo-diagnose': ['my-diag'] } } })); const d1 = l2();
    chk('자가진단 지시문 스킬: 선언 없음 = 기본 문구', d0 === base, d0.slice(-40));
    chk('자가진단 지시문 스킬: vmo-diagnose 선언 = 끝 문장에 my-diag', d1.startsWith(base) && d1.length > base.length && d1.includes('my-diag'), d1.slice(-60));
    try { fs.rmSync(r7, { recursive: true, force: true }); } catch { } }
  // 개선안 20261213160613_INC: 복사할 파일이 부르는 함수가 설치본 모듈에 없으면 그 모듈을 먼저 같이 복사
  { const r8 = fs.mkdtempSync(path.join(os.tmpdir(), 'self8-')); const v8 = path.join(r8, 'tools', 'VibeManager'); const i8 = path.join(r8, 'installed');
    sc.init({ paths: () => ({ root: r8, vibeDir: path.join(r8, '.vibe'), extDir: i8 }), timer: false, autoSync: false, inventory: false, incidents: false, docStyle: false });
    const two = (f, a, b) => { mk(path.join(v8, f), a + NL); mk(path.join(i8, f), b + NL); }; const call = f => { try { return String(require(path.join(i8, f)).go()); } catch (e) { return `오류 ${e.message}`; } };
    const logOf = () => JSON.parse(fs.readFileSync(path.join(r8, '.vibe', 'orch', 'selfcheck', 'sync_log.jsonl'), 'utf8').trim().split(NL).pop());
    two('orch-propstate.js', "const base = require('./orch-base'); const isParked = p => base.yes(p); module.exports = { stateOf: p => ({ a: 1, p }), isParked };", 'module.exports = { stateOf: p => ({ a: 1, p }) };');
    two('orch-base.js', 'module.exports.yes = p => !!p;', 'module.exports.no = 1;'); two('orch-other.js', 'module.exports = { n: 2, gone: 1 };', 'module.exports = { n: 1 };');
    two('orch-usercheck.js', "const ps = require('./orch-propstate'); const ot = require('./orch-other'); /* ot.gone 은 주석 */ module.exports = { go: () => `${ps.isParked(1)} ${ot.n} ot.gone` };", 'module.exports = { go: () => 0 };');
    const s8 = sc.syncInstalled('시험', 'dep8', ['orch-usercheck.js']); const c8 = call('orch-usercheck.js'); const l8 = logOf();
    chk('12-13 입력: 빠진 함수의 모듈을 먼저 복사(되풀이 포함), 주석과 글 안 이름은 세지 않음', s8.ok && s8.copied.join() === 'orch-base.js,orch-propstate.js,orch-usercheck.js', JSON.stringify(s8.copied));
    chk('12-13 입력: 복사 뒤 호출 오류 0건', c8 === 'true 1 ot.gone', c8);
    chk('sync_log deps 에 파일과 이름', JSON.stringify((l8.deps || []).map(x => [x.file, x.names.join()])) === '[["orch-base.js","yes"],["orch-propstate.js","isParked"]]', JSON.stringify(l8.deps));
    two('vibe-ctx.js', 'function harnessFileOf() { return 7; } module.exports = { cfg: 1, harnessFileOf };', 'module.exports = { cfg: 1 };'); two('orch-ladder.js', "module.exports = { go: () => require('./vibe-ctx').harnessFileOf() };", 'module.exports = { go: () => 0 };');
    const s9 = sc.syncInstalled('시험', 'dep9', ['orch-ladder.js']); const c9 = call('orch-ladder.js');
    chk('12-03 입력: harnessFileOf 를 부르는 파일 복사 = vibe-ctx.js 먼저, 호출 오류 0건', s9.copied.join() === 'vibe-ctx.js,orch-ladder.js' && c9 === '7', JSON.stringify([s9.copied, c9]));
    two('dyn.js', 'const o = { z: () => 1 }; module.exports = o;', 'module.exports = {};'); two('usedyn.js', "const d = require('./dyn'); module.exports = { go: () => d.z() };", 'module.exports = {};');
    const s10 = sc.syncInstalled('시험', 'dep10', ['usedyn.js']);
    chk('exports 를 정적으로 못 읽음 = 미확인 기록, 넘겨받은 파일만 복사', s10.copied.join() === 'usedyn.js' && JSON.stringify(logOf().depsUnknown) === '["usedyn.js: dyn.js"]', JSON.stringify([s10.copied, logOf().depsUnknown]));
    two('brk.js', 'module.exports = { q: 1 }; function (', 'module.exports = {};'); two('usebrk.js', "const b = require('./brk'); module.exports = { go: () => b.q };", 'module.exports = { go: () => 0 };');
    const s11 = sc.syncInstalled('시험', 'dep11', ['usebrk.js']);
    chk('같이 복사할 모듈에 구문 오류 = 둘 다 복사하지 않고 사유 기록', !s11.copied.length && s11.fail.length === 2 && call('usebrk.js') === '0', JSON.stringify(s11.fail));
    try { fs.rmSync(r8, { recursive: true, force: true }); } catch { } }
  // 개선안 20261216021337_SELF: S8 재발 판정 = 효력 뒤 근거 + 같은 실패 항목(sameCauseAfter)
  { const realInc = (id, detail, ms) => { try { const x = JSON.parse(fs.readFileSync(path.join(dir, '..', '..', '.vibe', 'orch', 'incidents', `${id}.json`), 'utf8')); if (x && x.detail) return x; } catch { } return { id, rule: 'R12', ms, detail }; };
    const a = realInc('20261212_093708_R12_ALL', 'exit 1 · PASS 750 · FAIL 1 · FAIL 원장 학습: U99 다음 새 항목 = U100, 개선안 selfKey 같은 번호  / SOME FAIL', 1797035828998);
    const b = realInc('20261213_071453_R12_ALL', 'exit 1 · PASS 786 · FAIL 1 · FAIL U62 check() 결과에 U62 실패  / SOME FAIL', 1797113693986);
    const pInc = { id: '20261212093842_INC', incident: a.id, title: 't_orch_usercheck.js 원장 학습 시험이 실제 원장 최대 번호(U99 미만)를 가정해 실패' };
    const r1 = sc.sameCauseAfter(pInc, { inc: b, src: a }, 1797040327004);
    chk('12-16 ① 원 사건 20261212_093708_R12_ALL(원장 학습)과 20261213_071453_R12_ALL(U62) = 다른 실패 항목, 재발 0건', r1 === 'diff', r1);
    const pSelf = { id: '20261215030342_SELF', selfKey: 'S2|flaky|t_orch_usercheck.js', title: 't_orch_usercheck.js 의 U62 시험이 같은 크기, 같은 수정 시각으로 다시 쓴 파일의 옛 값을 읽어 흔들리는 결함을 고침' };
    const item = { key: 'S2|flaky|t_orch_usercheck.js', what: 'S2 t_orch_usercheck.js 동시 실행에서 흔들림 5회', detail: '7일 안 5회(s2)' }; const tA = 1797348777360;
    const before = [{ file: 't_orch_usercheck.js', ms: 1797213015855, first: 'FAIL U62 graceSec 10 지정 = 멈춤 끝 10초 뒤 기록도 실패 ' }, { file: 't_orch_usercheck.js', ms: 1797228180213, first: 'FAIL U62 graceSec 10 지정 = 멈춤 끝 10초 뒤 기록도 실패 ' }, { file: 't_project_roundtrip.js', ms: tA + 5000, first: 'FAIL P3 다른 파일' }];
    const r2 = sc.sameCauseAfter(pSelf, { item, flaky: before, incs: [] }, tA);
    chk('12-16 ② flaky 줄이 모두 반영 전 = S8|20261215030342_SELF 재발 아님', r2 === 'none', r2);
    const r3 = sc.sameCauseAfter(pSelf, { item, flaky: before.concat([{ file: 't_orch_usercheck.js', ms: tA + 60000, first: 'FAIL U62 graceSec 10 지정' }]), incs: [] }, tA);
    chk('12-16 ③ 효력 뒤 FAIL U62 graceSec 10 지정 1건 = 재발', r3 === 'same', r3);
    const c1 = realInc('20261209_164752_R12_ALL', 'exit 1 · PASS 21 · FAIL 1 · FAIL VM js 에 child_process 직접 require 없음 ["msg-guard.js"] / SOME FAIL', 1796802472595);
    const c2 = realInc('20261211_115744_R12_ALL', 'exit 1 · PASS 22 · FAIL 1 · FAIL VM js 에 child_process 직접 require 없음 ["orch-awake.js"] / SOME FAIL', 1796957864286);
    const r4 = sc.sameCauseAfter({ id: 'pr', incident: c1.id, title: 't_proc_registry.js 실패' }, { inc: c2, src: c1 }, 1796802472595 + 1000);
    chk('12-16 ④ t_proc_registry.js 사건 20261209_164752_R12_ALL, 20261211_115744_R12_ALL = 재발 1건(종전 유지)', r4 === 'same', r4);
    // 개선안 20261216114403_SELF: 'FAIL 0' 건수 줄만 있는 구문 오류 사건 = 실패 항목 키 없음, 종전 판정(null)
    const d1 = 'exit 1 · PASS 0 · FAIL 0 · SyntaxError: Unexpected token / SOME FAIL'; const d2 = 'exit 1 · PASS 0 · FAIL 0 · SyntaxError: Unexpected token / SOME FAIL';
    const r5 = sc.sameCauseAfter({ id: 'p5', incident: 'i1', title: '구문 오류' }, { inc: { detail: d2 }, src: { id: 'i1', detail: d1 } }, 0);
    chk('12-16 ⑤ FAIL 0 구문 오류 사건 2건 = 실패 항목 키 없음, 종전 판정(null)', r5 === null, r5); }
  // 개선안 20261216020630_INC: VM 밖 파일 변경으로만 무효가 된 S2 = 그 파일을 읽는 시험만 다시 실행(읽기 표 s2_ext_deps.json)
  { const deps = { fp: 'F1', tests: { 't_checkerscan.js': { files: ['tools/Harness/verify/judge.py', 'tools/VibeManager/orch-checkerscan.js'], dirs: [] }, 't_x.js': { files: ['tools/VibeManager/CHANGELOG.md'], dirs: ['tools/docs/list'] }, 't_y.js': { files: ['_artifacts/_deploy_packages/P1/A_DB/a.sql'], dirs: [] } } };
    const a = { 'tools/Harness/verify/judge.py': 'h1', 'tools/Docs/_once/x.py': 'x1', cl: 'c1', 'pkg/P1': 'p1', 'tools/Docs/list/a.json': 'l1' };
    const p1 = sc.extRerunPlan(a, Object.assign({}, a, { 'tools/Harness/verify/judge.py': 'h2' }), deps, 'F1');
    chk('12-16 표본 1: judge.py 변경 → 다시 실행 t_checkerscan.js, 전체 아님', !p1.full && p1.tests.join() === 't_checkerscan.js', JSON.stringify(p1));
    const p2 = sc.extRerunPlan(a, Object.assign({}, a, { 'tools/Docs/_once/x.py': 'x2' }), deps, 'F1');
    chk('12-16 표본 2: tools/Docs/_once/x.py(읽는 시험 없음) → 다시 실행 0', !p2.full && p2.tests.length === 0, JSON.stringify(p2));
    const p3 = sc.extRerunPlan(a, Object.assign({}, a, { 'tools/Harness/verify/judge.py': 'h2' }), null, 'F1');
    chk('12-16 표본 3: 표 없음 → 전체', !!p3.full, JSON.stringify(p3));
    const p4 = sc.extRerunPlan(a, Object.assign({}, a, { 'tools/Harness/verify/judge.py': 'h2' }), deps, 'F2');
    chk('12-16 표 낡음(VM 지문 다름) → 전체', !!p4.full && /낡음/.test(p4.full), JSON.stringify(p4));
    const p5 = sc.extRerunPlan(a, Object.assign({}, a, { 'tools/Docs/list/b.json': 'n' }), deps, 'F1');
    chk('12-16 폴더 목록을 읽는 시험의 폴더 안 새 파일 → 전체', !!p5.full && /t_x\.js/.test(p5.full), JSON.stringify(p5));
    const p6 = sc.extRerunPlan(a, Object.assign({}, a, { 'zz/unknown': 'n' }), deps, 'F1');
    chk('12-16 표에 없는 항목 → 전체', !!p6.full && /표에 없는 항목/.test(p6.full), JSON.stringify(p6));
    const p7 = sc.extRerunPlan(a, Object.assign({}, a, { cl: 'c2', 'pkg/P1': 'p2' }), deps, 'F1');
    chk('12-16 CHANGELOG(cl), 배포 패키지 폴더(pkg/P1) → 읽은 시험 t_x.js, t_y.js', !p7.full && p7.tests.join() === 't_x.js,t_y.js', JSON.stringify(p7));
    // run_all.js --trace 실제 추적: node fs 읽기, env 를 따로 준 python 자식의 open, 폴더 목록
    const tr = fs.mkdtempSync(path.join(os.tmpdir(), 'vmtrace_')); const tvm = path.join(tr, 'tools', 'VibeManager');
    mk(path.join(tvm, 'test', 'run_all.js'), fs.readFileSync(path.join(dir, 'test', 'run_all.js'), 'utf8'));
    mk(path.join(tr, 'tools', 'Docs', 'a.json'), '{}'); mk(path.join(tr, 'tools', 'Harness', 'b.txt'), 'b'); mk(path.join(tr, 'tools', 'Docs', 'L', 'c.txt'), 'c');
    mk(path.join(tvm, 'test', 't_a.js'), `const fs=require('fs'),path=require('path'),cp=require('child_process');const root=path.resolve(process.argv[2],'..','..');fs.readFileSync(path.join(root,'tools','Docs','a.json'));fs.readdirSync(path.join(root,'tools','Docs','L'));const r=cp.spawnSync('python',['-c','open(r"'+path.join(root,'tools','Harness','b.txt')+'").read()'],{env:Object.assign({},process.env,{X_T:'1'})});console.log(r.status===0?'PASS py':'FAIL py '+String(r.stderr));\n`);
    const out = path.join(tr, 'deps.json'); const rr = require('child_process').spawnSync(process.execPath, [path.join(tvm, 'test', 'run_all.js'), tvm, '--json', '--only', 't_a', '--trace', out], { encoding: 'utf8', timeout: 60000 });
    let tb = null; try { tb = JSON.parse(fs.readFileSync(out, 'utf8')); } catch { }
    const ta = tb && tb.tests && tb.tests['t_a.js'];
    chk('12-16 run_all.js --trace: node 읽기 tools/Docs/a.json, python 자식 open tools/Harness/b.txt, 폴더 목록 tools/Docs/L 기록', !!ta && ta.files.includes('tools/Docs/a.json') && ta.files.includes('tools/Harness/b.txt') && ta.dirs.includes('tools/Docs/L') && rr.status === 0, `exit ${rr.status} ${JSON.stringify(ta)} ${String(rr.stdout).slice(-300)}`);
    try { fs.rmSync(tr, { recursive: true, force: true }); } catch { } }
  { // 2026-12-16 R595: daily.json 은 lastDaily 가 바뀐 때만 저장
    const df = path.join(root, 'daily_t.json'); sc._setDaily(1000, 0);
    const w1 = sc._saveDaily(df); const m1 = fs.statSync(df).mtimeMs; fs.utimesSync(df, new Date(1e12), new Date(1e12));
    const w2 = sc._saveDaily(df); const m2 = fs.statSync(df).mtimeMs;
    sc._setDaily(2000); const w3 = sc._saveDaily(df); const v3 = JSON.parse(fs.readFileSync(df, 'utf8')).ms;
    sc._setDaily(0, 0); const w4 = sc._saveDaily(df);
    chk('12-16 R595 daily.json: 첫 저장, 같은 값 다시 쓰지 않음, 바뀐 값 저장, 0 은 저장 안 함', w1 === true && w2 === false && m2 === 1e12 && w3 === true && v3 === 2000 && w4 === false, JSON.stringify({ w1, w2, m1, m2, w3, v3, w4 })); }
  { // 개선안 20261213170848_SELF(R583): 정기 점검 시각과 lightLast 를 period.json 에 남기고 창 다시 로드(init) 때 되살림
    const pf = path.join(root, 'period_t.json'); const now = Date.now(); const c0 = { selfLightMin: 10, selfIdleMin: 60 };
    fs.writeFileSync(pf, JSON.stringify({ light: now - 30 * 60000, heavy: now - 2 * 3600000, lightLast: { fail: 3, prevFail: 3, newInc: 0 } }));
    const g = sc._loadPeriod(pf, now);
    const why0 = sc._lightErrWhy(now, c0); // 앞 시험이 만든 열린 사건이 있으면 10분 간격. 되살린 실패 3 → 3, 새 사건 0 은 오류 사유가 아님
    const gapOk = !/실패|새 사건/.test(why0) && sc._lightGapMin(c0, now) === (why0 ? 10 : 60) && (why0 || now - g.light < 60 * 60000); // 오류 없으면 30분 전 점검 = 60분 간격 안이라 다시 돌지 않음
    const w1 = sc._savePeriod(pf); // 되살린 값 그대로 = 저장 안 함
    sc._noteLight({ summary: { fail: 4 }, newIncidents: [] }); const w2 = sc._savePeriod(pf); const v2 = JSON.parse(fs.readFileSync(pf, 'utf8'));
    const g2 = sc._loadPeriod(pf, now); const errGap = sc._lightGapMin(c0, now) === 10; // 되살린 실패 3 → 4 = 10분 간격
    fs.writeFileSync(pf, JSON.stringify({ light: now + 3600000, heavy: now + 3600000 })); const g3 = sc._loadPeriod(pf, now);
    fs.writeFileSync(pf, '{}'); const g4 = sc._loadPeriod(pf, now);
    chk('12-16 R583 period.json: 정기 점검 시각, 실패 수를 되살려 60분 간격 지킴, 바뀐 때만 저장, 미래 시각과 빈 파일은 0', g.light === now - 30 * 60000 && g.heavy >= now - 2 * 3600000 && gapOk && w1 === false && w2 === true && v2.lightLast.fail === 4 && v2.lightLast.prevFail === 3 && g2.lightLast.fail === 4 && errGap && g3.light === 0 && g4.light === 0 && g4.lightLast === null, JSON.stringify({ g, why0, gapOk, w1, w2, v2, g3, g4, errGap })); }
  { // 개선안 20261218022118_SELF: AI 지시 문구 속 경로 = 선택한 프로젝트 값. NSCM 은 종전 글자와 같음
    const repo = path.resolve(dir, '..', '..'); const wN = sc.pathWords('·', repo); const wC = sc.pathWords(undefined, repo);
    chk('12-18 pathWords NSCM 저장소 = 종전 글자(GSCM/, nscm-fe·nscm-be, nscm-be/logs)', wN.asis === 'GSCM/' && wN.febe === 'nscm-fe·nscm-be' && wC.febe === 'nscm-fe, nscm-be' && wN.beLog === 'nscm-be/logs', JSON.stringify(wN));
    const oth = path.join(root, 'proj_other'); mk(path.join(oth, 'vibe', 'project.json'), JSON.stringify({ name: 'OTHER', paths: { asisSrc: 'LEGACY_SRC', fe: path.join(oth, 'web-fe'), be: 'api-be/' } }));
    const wO = sc.pathWords(', ', oth);
    chk('12-18 pathWords 다른 프로젝트 = 그 프로젝트 경로(절대 경로는 상대 경로), BE 로그 빈 값 아님', wO.asis === 'LEGACY_SRC/' && wO.fe === 'web-fe' && wO.be === 'api-be' && wO.febe === 'web-fe, api-be' && !!wO.beLog && !/GSCM|nscm-fe/.test(wO.asis + wO.febe), JSON.stringify(wO));
    const emp = path.join(root, 'proj_empty'); fs.mkdirSync(emp, { recursive: true }); const wE = sc.pathWords(', ', emp);
    chk('12-18 pathWords project.json 없음 = NSCM 값', wE.asis === 'GSCM/' && wE.febe === 'nscm-fe, nscm-be' && wE.beLog === 'nscm-be/logs', JSON.stringify(wE));
  }
  sc.dispose(); watch.dispose(); st.dispose(); await new Promise(x => setTimeout(x, 100)); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
