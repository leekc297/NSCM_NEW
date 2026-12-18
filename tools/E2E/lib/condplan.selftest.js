// condplan(2026-12-02 20261202070652_SELF 조회조건 계획 먼저 적용) 자체 시험. 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..', '..', '..');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(ROOT, 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
// VMO 20261216165414_SELF: .ts 가 이 폴더에 없으면(CORE 로 옮긴 파일) VIBE_CORE, VIBE_PROJECT 의 tools/E2E/lib 에서 읽음
const libTs = f => { const own = path.join(__dirname, f); if (fs.existsSync(own)) return own; for (const v of [process.env.VIBE_CORE, process.env.VIBE_PROJECT]) { if (!v) continue; let r = v; try { if (fs.statSync(r).isFile()) r = path.dirname(path.dirname(r)); } catch { continue; } const p = path.join(r, 'tools', 'E2E', 'lib', f); if (fs.existsSync(p)) return p; } return own; };
const load = () => { const m = { exports: {} }; new Function('module', 'exports', 'require', '__dirname', ts.transpileModule(fs.readFileSync(libTs('condplan.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020', esModuleInterop: true } }).outputText)(m, m.exports, require, __dirname); return m.exports; };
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
  // 2026-12-02 20261202070652_SELF_2: 행 찾기 Division 순서, 팝업 필수 콤보 순서
  const bd = { by_div: { '81': { rows: 1 }, '40': { rows: 5 }, '82': { rows: 0 }, '81_UC': { rows: null } } };
  const d1 = c.divOrder(bd, ['81', '40', '82', '81_UC', '90']);
  chk('Division 순서 = 계획 행 많은 순 → 미측정·계획 없음(화면 순서) → 계획 0행 · 후보 수 같음', d1.codes.join(',') === '40,81,81_UC,90,82' && d1.planned.join(',') === '40,81' && d1.rows['40'] === 5);
  const d0 = c.divOrder(null, ['81', '40']); chk('계획 없음 = 화면 순서 그대로', d0.codes.join(',') === '81,40' && d0.planned.length === 0);
  const pplan = { menu_id: 'SSP0005', at: fmt(new Date()), sheets: { 'Popup Item': { user: 'u1', tried: [], by_cond: { Plant: { arg: 'plantId', items: [{ code: 'P1', text: 'Plant One', rows: 0 }, { code: 'P7', text: 'Plant Seven', rows: 4 }, { code: 'P3', text: 'Plant Three', rows: 9 }, { code: 'PX', text: 'Gone', rows: 5 }, { code: 'P2', text: 'Plant Two', rows: null }] } } } } };
  const it = c.popCondItems(pplan, ['', 'popup  item'], '* Plant');
  chk('팝업 계획 = 팝업 조회 시트 이름으로 찾고 콤보 라벨(별표 무시)로 값 목록', it.length === 5 && c.popCondItems(pplan, ['Other'], 'Plant').length === 0 && c.popCondItems(pplan, ['Popup Item'], 'plantId').length === 5 && c.popCondItems(null, ['Popup Item'], 'Plant').length === 0);
  const tx = ['SELECT ALL', 'Plant One', 'Plant Two', 'Plant Three', 'Plant Four', 'Plant Five', 'Plant Six', 'Plant Seven'];
  const po = c.popOrder(it, tx, [1, 2, 3, 4, 5, 6], true);
  chk('팝업 순서 = 계획 행 많은 순(목록 밖 6번 너머 값 포함, 목록에 없는 값 뺌) → 종전 순서 → 계획 0행 끝 · 종전 후보 빠짐 없음', po.order.join(',') === '3,7,2,4,5,6,1' && po.planned.join(',') === '3,7' && [1, 2, 3, 4, 5, 6].every(k => po.order.includes(k)));
  chk('팝업 SELECT ALL 0번은 계획 값과 같아도 고르지 않음', c.popOrder([{ code: 'ALL', text: 'SELECT ALL', rows: 3 }], tx, [1, 2], true).order.join(',') === '1,2');
  chk('팝업 계획 없음 = 종전 순서 그대로', c.popOrder([], tx, [2, 1, 3], true).order.join(',') === '2,1,3');
  const pk = fs.readFileSync(path.join(__dirname, 'popk3run.ts'), 'utf8');
  chk('popk3run: 계획 순서는 계획 값이 있을 때만 · 계획 없으면 6개 상한 유지', /if \(pItems\.length\) \{ const po = popOrder\(pItems, o\.texts, order, o\.hasAll\)/.test(pk) && /if \(!order && i >= 6\) break;/.test(pk) && /rows <= 0; i\+\+\)/.test(pk));
  chk('smoke-extra: findRowAcrossDivisions 가 계획 Division 순서를 씀', /const dor = divOrder\(planSheet\(loadPlan\(\), ls\.sheets\), codes0\); const codes = dor\.codes;/.test(se));
  // 2026-12-02 20261202070655_SELF_2: 계획 밖 순회 상한(미측정 있으면 상한 없음, 없으면 60초)
  { const full = { sheets: { A: { unmeasured: 0, tried: [{ rows: 0 }, { rows: 3 }], by_div: { '81': { rows: 0 } }, by_cond: { Company: { items: [{ code: 'X', rows: 1 }] } } }, B: { unmeasured: 0, tried: [] } } };
    const cp = (o) => JSON.parse(JSON.stringify(o));
    const m1 = cp(full); m1.sheets.A.unmeasured = 1; const m2 = cp(full); m2.sheets.A.tried[0].rows = null; const m3 = cp(full); m3.sheets.A.by_div['81'].rows = null;
    const m4 = cp(full); m4.sheets.A.by_cond.Company.items[0].rows = null; const m5 = cp(full); delete m5.sheets.B.unmeasured;
    chk('미측정 0 판정: 시트 전부 unmeasured 0, tried·by_div·by_cond rows null 없음일 때만', c.planComplete(full) && ![null, { sheets: {} }, m1, m2, m3, m4, m5].some(x => c.planComplete(x)));
    chk('상한 값 = 60초, 표시 문구', c.SWEEP_CAP_MS === 60_000 && c.SWEEP_CAP_TAG === '[조건 계획 밖 순회 60초 초과]');
    const o0 = {}; const b0 = c.sweepBudget(o0, null, 0); chk('계획 없음 = 상한 없음(3600초 지나도 over false)', !b0.capped && !b0.over(3_600_000));
    const b1 = c.sweepBudget({}, m1, 0); chk('미측정 있음 = 상한 없음', !b1.capped && !b1.over(3_600_000));
    const o2 = {}; const b2 = c.sweepBudget(o2, full, 1000);
    chk('미측정 0 = 60초 상한(59.999초 false, 60초 true)', b2.capped && !b2.over(60_999) && b2.over(61_000));
    const n2 = c.sweepBudget(o2, full, 5000); n2.end(50_000); chk('겹친 호출(ensureRows 안 sweepCondCombos)은 바깥 시간만 셈', !b2.over(60_999) && b2.over(61_000));
    b2.end(31_000); b2.end(99_000);
    const b3 = c.sweepBudget(o2, full, 500_000); chk('같은 시험 다음 순회 = 쓴 30초 이어서 셈(순회 사이 시간 안 셈), end 두 번 불러도 한 번만', !b3.over(529_999) && b3.over(530_000));
    b3.end(510_000); const b4 = c.sweepBudget({}, full, 0); chk('다른 시험 = 새로 60초', !b4.over(59_999)); b4.end(1);
    chk('smoke-extra: sweepCondCombos 칸 후보마다 상한 확인, 넘으면 표시 남기고 null, finally 에서 end',
      /const bud = sweepBudget\(nscm, loadPlan\(\)\);/.test(se) && /if \(bud\.over\(\)\) \{ tried\.push\(`\$\{SWEEP_CAP_TAG\} \$\{label\} \$\{idx \+ 1\}번째부터 순회 안 함`\); return null; \}/.test(se) && /\.\.\.before\);[^\n]*\n\s*bud\.end\(\);/.test(se));
    const er = se.slice(se.indexOf('export async function ensureRows'), se.indexOf('/** 화면 안 탭(시트) 클릭'));
    const ia = er.indexOf('const hit = await tryPlan('), ib = er.indexOf('const bud = sweepBudget(nscm, plan);');
    chk('smoke-extra: ensureRows 상한은 조건 계획 적용 뒤, 순회 단계 앞마다 확인(7곳), 대안 없음 메모 안 남김, finally end', ia > 0 && ib > ia && (er.match(/if \(bud\.over\(\)\) return (capOut\(\)|null);/g) || []).length === 7 && /\} finally \{ bud\.end\(\); \}/.test(er) && !/capOut[^\n]*none: true/.test(er));
    // 2026-12-03 20261202093226_SELF: gen-e2e 단독 콤보 순회가 60초 상한 멈춤을 '후보 전부 0행'으로 적지 않음
    const ge = fs.readFileSync(path.join(__dirname, '..', 'gen-e2e.js'), 'utf8');
    chk('gen-e2e: 단독 콤보 순회에 tried 를 넘기고 상한 표시가 있으면 그 문구와 남은 후보 미측정으로 적음',
      /import \{ SWEEP_CAP_TAG \} from '\$\{path\.relative\(specs, path\.join\(__dirname, 'lib', 'condplan'\)\)/.test(ge) && /const tr: string\[\] = \[\]; (let swErr = ''; )?const sw = await sweepCondCombos\(nscm, 1, tr\)/.test(ge) && /const cap = tr\.find\(t => t\.startsWith\(SWEEP_CAP_TAG\)\);/.test(ge) && /: cap \? cap \+ ' · 남은 후보 미측정' : '후보 전부 0행'/.test(ge) && !/sweepCondCombos\(nscm, 1\)\./.test(ge));
    // 2026-12-11 20261203125916_SELF: 순회 예외를 null 로 삼키고 '후보 전부 0행'으로 적지 않음
    chk('gen-e2e: 단독 콤보 순회 예외는 문구를 받아 순회 오류와 남은 후보 미측정으로 적음(후보 전부 0행보다 먼저)',
      !/sweepCondCombos\(nscm, 1, tr\)\.catch\(\(\) => null\)/.test(ge) && /sweepCondCombos\(nscm, 1, tr\)\.catch\(\(e: unknown\) => \{ swErr = /.test(ge) && /: swErr \? '순회 오류: ' \+ swErr \+ ' · 남은 후보 미측정' : cap \? cap/.test(ge)); }
  // 실제 계획 파일(읽기만): SSP0005 가 있으면 후보가 나오는지
  const real = path.join(ROOT, 'Doc', 'verify', 'SSP0005', 'cond_plan.json');
  if (fs.existsSync(real)) { process.env.COND_PLAN_FILE = real; c = load(); const rp = c.loadPlan(); const rs = c.planSheet(rp, ['Shipment Working Day']); const rc = c.planCands(rs, 2); const rz = c.planZero(rp, rs, rs && rs.user || '', Date.parse(String(rp.at).replace(' ', 'T')) + 60_000);
    console.log(`  SSP0005 실제 계획: minRows 2 후보 ${rc.map(x => `${x.id}:${x.rows}행:${x.steps.map(s => s.code || s.years).join('+')}`).join(', ')} · 0행 후보 ${rz.size}개`);
    chk('SSP0005 실제 계획 minRows 2 후보 있음, 0행 후보 있음', rc.length > 0 && rz.size > 0);
    const un = Object.values(rp.sheets).reduce((a, s) => a + (s.unmeasured || 0), 0);
    console.log(`  SSP0005 실제 계획: 미측정 ${un}건 · 계획 밖 순회 상한 ${c.planComplete(rp) ? '60초' : '없음'}`);
    chk('SSP0005 실제 계획 미측정 수와 상한 판정이 맞음', c.planComplete(rp) === (un === 0)); }
  fs.rmSync(dir, { recursive: true, force: true }); console.log(fail ? `SOME FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
};
run().catch(e => { console.log('FAIL 예외', e && e.stack || e); process.exit(1); });
