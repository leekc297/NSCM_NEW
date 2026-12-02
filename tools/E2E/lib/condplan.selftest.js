// condplan(2026-12-02 20261202070652_SELF 조회조건 계획 먼저 적용) 자체 시험. 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..', '..', '..');
const ts = require(path.join(ROOT, 'nscm-fe', 'node_modules', 'typescript'));
const load = () => { const m = { exports: {} }; new Function('module', 'exports', 'require', '__dirname', ts.transpileModule(fs.readFileSync(path.join(__dirname, 'condplan.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020', esModuleInterop: true } }).outputText)(m, m.exports, require, __dirname); return m.exports; };
let fail = 0; const chk = (n, v) => { console.log(v ? 'PASS' : 'FAIL', n); if (!v) fail++; };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cplan-')); const F = path.join(dir, 'cond_plan.json');
delete process.env.CL_MUTATE; process.env.VERIFY_ID = 'SSP0005'; process.env.COND_PLAN_FILE = F;
const fmt = (d) => { const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
const ALL = '81,40,82,81_HG';
const U = (co, cot, dv, dvt, from = '20261201') => [{ label: 'Company', arg: 'companyId', code: co, text: cot }, { label: 'Div', arg: 'divisionId', code: dv, text: dvt }, { label: '', arg: 'fromYyyymmdd', code: from, text: from }, { label: '', arg: 'toYyyymmdd', code: '20271128', text: '20271128' }];
const T = (id, kind, rows, ui, extra = {}) => Object.assign({ id, kind, rows, ui, ui_ok: true, user: 'u1' }, extra);
const sheet = { user: 'u1', tried: [
  T('001', 'base', 0, U('AE00', 'LGES Arizona ESS Inc.', ALL, 'SELECT ALL')),
  T('010', 'one', 0, U('AE00', 'LGES Arizona ESS Inc.', ALL, 'SELECT ALL')),
  T('011', 'one', 0, U('AE00', 'LGES Arizona ESS Inc.', '81', '81 Automotive Battery')),
  T('012', 'one', 0, U('AU00', 'LG CHEM AUSTRAILIA PTY LT', ALL, 'SELECT ALL')),
  T('013', 'one', 0, U('AZ00', 'LGES Arizona, Inc.', ALL, 'SELECT ALL'), { user: 'u2' }),
  T('018', 'one', 1, U('GM00', 'Ultium Cells LLC', ALL, 'SELECT ALL')),
  T('026', 'one', 3, U('HQ00', 'LG Energy Solution', ALL, 'SELECT ALL')),
  T('035', 'div', 1, U('HQ00', 'LG Energy Solution', '81', '81 Automotive Battery')),
  T('040', 'rec', 5, U('AE00', 'LGES Arizona ESS Inc.', ALL, 'SELECT ALL', '20211201')),
  T('041', 'rec', 9, U('AE00', 'LGES Arizona ESS Inc.', '40', '40 Mobility', '20241201')),
  T('059', 'key', 2, U('HQ00', 'LG Energy Solution', '40,81', '40, 81')),
  T('060', 'one', 4, U('NA00', 'NA', ALL, 'SELECT ALL'), { ui_ok: false }),
  T('061', 'rec', 6, U('AE00', 'LGES Arizona ESS Inc.', ALL, 'SELECT ALL', '20271201')),
] };
const plan = (at) => ({ menu_id: 'SSP0005', at: fmt(at), sheets: { 'Shipment Working Day': sheet, calendar: { tried: [] } } });
let c = load();
// 계획 파일 없음 = 종전 순회(계획 함수가 비고 tryPlan 이 화면 동작을 하나도 부르지 않음)
const log = []; const ops = { snapshot: async (st) => { log.push('snap:' + st.length); return async () => { log.push('undo'); return true; }; }, widen: async (y) => { log.push('widen:' + y); return true; }, setDiv: async (d) => { log.push('div:' + d); return true; }, setReq: async (l, code) => { log.push('req:' + l + ':' + code); return code === 'XX' ? -1 : 4; }, search: async () => { log.push('search'); return rowsQ.shift() ?? 0; } };
let rowsQ = [];
{ const p = c.loadPlan(); const sh = c.planSheet(p, ['Shipment Working Day']); const z = c.planZero(p, sh, 'u1');
  chk('파일 없음 = 계획 null, 시트 null, 후보 0, 0행 후보 0', p === null && sh === null && c.planCands(sh, 1).length === 0 && z.size === 0 && !c.hasZeroReq(z, 'Company') && !c.zeroReq(z, 'Company', 'LGES Arizona ESS Inc.', sh)); }
const run = async () => {
  const t0 = []; const r0 = await c.tryPlan(c.planCands(null, 1), 1, ops, t0);
  chk('파일 없음 = tryPlan 화면 동작 0건, 시도 기록 0건(종전 경로와 호출 순서 같음)', r0 === null && log.length === 0 && t0.length === 0);
  // smoke-extra.ts 연결: 계획 동작은 후보가 있을 때만, 0행 후보는 계획이 있을 때만 쓴다
  const se = fs.readFileSync(path.join(__dirname, 'smoke-extra.ts'), 'utf8');
  chk('smoke-extra: 계획 적용은 if (cands.length) 안에서만', /const cands = planCands\(psh, minRows\);\s*\n\s*if \(cands\.length\) \{/.test(se));
  chk('smoke-extra: 콤보 순회 계획 인자는 0행 후보가 있을 때만', /pZero\.size \? \{ key, zero, pz: \{ zero: pZero, sh: psh \} \} : \{ key, zero \}/.test(se) && /if \(memo\?\.pz && hasZeroReq\(memo\.pz\.zero, label\)\)/.test(se) && /let pzOk = !!psh && !memo/.test(se));
  chk('smoke-extra: 계획이 없으면 Division 0행 후보는 종전 zeroSet 만', /const pZero = pzOk \? planZero\(plan, psh, nscm\.curUser\) : new Set<string>\(\);/.test(se));

  fs.writeFileSync(F, JSON.stringify(plan(new Date())), 'utf8'); c = load();
  const p = c.loadPlan(); const sh = c.planSheet(p, ['xx', 'shipment working  day']);
  chk('시트 이름 대소문자, 공백 무시하고 찾음', sh === p.sheets['Shipment Working Day']);
  chk('다른 화면 계획 = null', (process.env.VERIFY_ID = 'SSP0006', c = load(), c.loadPlan() === null)); process.env.VERIFY_ID = 'SSP0005'; c = load();
  chk('변이 시험 = null', (process.env.CL_MUTATE = '1', c.loadPlan() === null)); delete process.env.CL_MUTATE;
  const ids = (m) => c.planCands(sh, m).map(x => x.id).join(',');
  chk('minRows 1: 한 칸 바꾼 것, 행 적은 것 순 · 기준, 여러 Division 묶음, 화면 적용 실패, 기간 축소 뺌 · 최대 3개', ids(1) === '018,026,040');
  chk('minRows 3: 3행 이상만', ids(3) === '026,040,041');
  chk('minRows 6: 기간+Division 조건', ids(6) === '041');
  const c41 = c.planCands(sh, 6)[0]; chk('기간 확대 단계 = 년 수 · 먼저', JSON.stringify(c41.steps) === JSON.stringify([{ kind: 'years', years: 2 }, { kind: 'div', code: '40' }]));
  const z = c.planZero(p, sh, 'u1');
  chk('0행 후보 = 같은 계정, 한 칸만 바꾼 측정', z.has('div:81:0') && z.has('req:company:AU00') && !z.has('req:company:AZ00') && !z.has('req:company:GM00') && !z.has('req:company:AE00'));
  chk('다른 계정 = 0행 후보 없음', c.planZero(p, sh, 'u9').size === 0);
  chk('24시간 지난 계획 = 0행 후보 없음', c.planZero(plan(new Date(Date.now() - 25 * 3600_000)), sh, 'u1').size === 0 && c.planZero(plan(new Date(Date.now() - 23 * 3600_000)), sh, 'u1').size > 0);
  chk('화면 후보 글자로 0행 판정', c.hasZeroReq(z, '* Company') && c.zeroReq(z, 'Company', 'LG CHEM AUSTRAILIA PTY LT', sh) && !c.zeroReq(z, 'Company', 'LG Energy Solution', sh) && !c.zeroReq(z, 'Plant', 'LG CHEM AUSTRAILIA PTY LT', sh));
  chk('fillRequired 후보 번호(전체 선택 뺌)', c.reqIndex(['SELECT ALL', 'LGES Arizona ESS Inc.', ' LG  Energy Solution '], 'HQ00', 'LG Energy Solution') === 1 && c.reqIndex(['HQ00 Head'], 'HQ00', '') === 0 && c.reqIndex(['a'], 'HQ00', 'b') === -1);
  // tryPlan: 적용 순서, 미달이면 되돌리고 다음, 채택 메모
  log.length = 0; rowsQ = [2, 9]; const t1 = [];
  const h = await c.tryPlan([{ id: '026', rows: 3, steps: [{ kind: 'req', label: 'Company', code: 'HQ00', text: 'LG Energy Solution' }] }, c41], 3, ops, t1);
  chk('미달 후보 되돌림 → 다음 후보 기간, Division, 기간 재적용 순', log.join('>') === 'snap:1>req:Company:HQ00>search>undo>snap:2>widen:2>div:40>widen:2>search');
  chk('채택 메모 = 기간, Division', h && h.rows === 9 && h.memo.years === 2 && h.memo.div === '40' && !h.memo.req && /계획 041/.test(h.via) && t1.length === 2);
  log.length = 0; rowsQ = []; const t2 = [];
  const h2 = await c.tryPlan([{ id: '099', rows: 3, steps: [{ kind: 'req', label: 'Company', code: 'XX', text: '' }] }], 1, ops, t2);
  chk('적용 실패 = 조회 안 함, 되돌림', h2 === null && log.join('>') === 'snap:1>req:Company:XX>undo' && /적용 실패/.test(t2[0]));
  log.length = 0; rowsQ = [1]; const h3 = await c.tryPlan([{ id: '026', rows: 3, steps: [{ kind: 'req', label: 'Company', code: 'HQ00', text: 'x' }] }], 1, ops, []);
  chk('콤보 채택 메모 = 후보 번호', h3 && h3.memo.req.label === 'Company' && h3.memo.req.idx === 4);
  // 실제 계획 파일(읽기만): SSP0005 가 있으면 후보가 나오는지
  const real = path.join(ROOT, 'Doc', 'verify', 'SSP0005', 'cond_plan.json');
  if (fs.existsSync(real)) { process.env.COND_PLAN_FILE = real; c = load(); const rp = c.loadPlan(); const rs = c.planSheet(rp, ['Shipment Working Day']); const rc = c.planCands(rs, 2); const rz = c.planZero(rp, rs, rs && rs.user || '', Date.parse(String(rp.at).replace(' ', 'T')) + 60_000);
    console.log(`  SSP0005 실제 계획: minRows 2 후보 ${rc.map(x => `${x.id}:${x.rows}행:${x.steps.map(s => s.code || s.years).join('+')}`).join(', ')} · 0행 후보 ${rz.size}개`);
    chk('SSP0005 실제 계획 minRows 2 후보 있음, 0행 후보 있음', rc.length > 0 && rz.size > 0); }
  fs.rmSync(dir, { recursive: true, force: true }); console.log(fail ? `SOME FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
};
run().catch(e => { console.log('FAIL 예외', e && e.stack || e); process.exit(1); });
