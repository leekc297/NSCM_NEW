// 2026-12-04 개선안 20261204194549_SELF 시험: 프로젝트 생성 마법사 화면 1(vm-wizard-panel.js)
//   웹뷰 메시지 왕복(wiz:init, set, popup, next, back, goto, scan, create, check)으로 단계 이동. 신규 종류에서 3번 미표시
//   입력 = 창 안 POPUP(직접 입력 + 목록). VS Code 상단 입력 상자(showInputBox, showQuickPick) 호출 없음
//   8번 생성 전 파일 계획(새로 씀, 건너뜀, 차이). 쓰기는 임시 폴더만, 끝에 지움
//   2026-12-04 개선안 20261204194550_SELF: 4번 TO-BE 하위 6화면(필요 기능, 안 카드 3, 항목별 라디오와 직접 입력, 조합 경고, 계층 미리보기, 확정), 소스 분석 값 먼저 채움
//   2026-12-04 개선안 20261204194551_SELF: 7번 스킬 표 행 수 = vm-skills.table 행 수, 설치 승인 누르기 전 설치 호출 0, 누를 때마다 승인 기록, 환경설정 스킬 표 같은 표
//   2026-12-05 개선안 20261205162007_SELF: 설계 문서 신규 4-0 필요 기능 기본값 = 요구 원장 screens.csv 화면 패턴별 화면 수
//   사용: node test/t_wizard_panel.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const Module = require('module');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };

// 가짜 vscode: 웹뷰 패널 1개, 상단 입력 상자 호출 수를 셈
const calls = { inputBox: 0, quickPick: 0 };
let recv = null; const posted = []; let disposed = null;
const fakePanel = {
  webview: { html: '', cspSource: 'vscode-resource:', postMessage: m => { posted.push(m); return Promise.resolve(true); }, onDidReceiveMessage: f => { recv = f; return { dispose() { } }; } },
  reveal() { }, onDidDispose: f => { disposed = f; return { dispose() { } }; },
};
const vs = {
  window: { createWebviewPanel: () => fakePanel, showInputBox: () => { calls.inputBox++; }, showQuickPick: () => { calls.quickPick++; } },
  ViewColumn: { One: 1 },
};
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };

const wp = require(path.join(dir, 'vm-wizard-panel'));
const pc = require(path.join(dir, 'vm-project-create'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_t_wizpanel_'));
const root = path.join(tmp, 'PRJ'); const asis = path.join(tmp, 'asis'); const emptyPacks = path.join(tmp, 'packs');
fs.mkdirSync(path.join(asis, 'sub'), { recursive: true }); fs.mkdirSync(emptyPacks);
['a.cs', 'b.cs', 'sub/c.cs', 'p.csproj', 'x.resx', 'r.txt'].forEach(f => fs.writeFileSync(path.join(asis, f), 'x'));
const rows = [
  { file: 'r/base.md', item_id: 'B1', title: '공통 룰', kind: 'rule', class: 'BASE', pack: '', asis_dep: 'N' },
  { file: 'r/tpl.md', item_id: 'T1', title: '틀', kind: 'rule', class: 'BASE-TPL', pack: '', asis_dep: 'Y' },
  { file: 'r/react.md', item_id: 'P1', title: 'React 룰', kind: 'rule', class: 'PACK', pack: 'react', asis_dep: 'N' },
  { file: 'r/nscm.md', item_id: 'N1', title: 'NSCM 전용', kind: 'rule', class: 'PROJECT', pack: '', asis_dep: 'N' },
];
const checkOpt = { skipTools: true, packsDir: emptyPacks };
const runs = [];
const run = (kind, args) => { runs.push(kind); return kind === 'scan' ? wp.runChild(path.join(dir, 'vm-wizard-model.js'), 'scanAsis', args, 40000) : Promise.resolve(pc.check(args[0], Object.assign({}, args[1], checkOpt))); };

const last = t => { for (let i = posted.length - 1; i >= 0; i--) if (!t || posted[i].type === t) return posted[i]; return null; };
const send = async m => { const n = posted.length; await recv(m); return posted.slice(n); };
const state = () => last('wiz:state');
const set = (field, value) => send({ type: 'wiz:set', field, value });

(async () => {
  try {
    const src = fs.readFileSync(path.join(dir, 'vm-wizard-panel.js'), 'utf8');
    chk('입력 = 창 안 POPUP. 상단 입력 상자 호출 코드 없음', !/showInputBox|showQuickPick|createQuickPick/.test(src) && /class="pop"/.test(src));
    wp.open({ subscriptions: [] }, { run, inheritOpt: { rows, specRows: [] } });
    chk('패널 열림, 웹뷰 스크립트 nonce, 첫 메시지 wiz:init', typeof recv === 'function' && /<script nonce="[0-9a-f]{32}">/.test(fakePanel.webview.html) && /send\(\{type:'wiz:init'\}\)/.test(fakePanel.webview.html));

    let s = (await send({ type: 'wiz:init' }))[0];
    chk('init → 1번 기본, 종류 고르기 전 단계 9개', s.type === 'wiz:state' && s.cur === 1 && s.steps.map(x => x.n).join() === '1,2,3,4,5,6,7,8,9', s.steps.map(x => x.n).join());
    s = (await send({ type: 'wiz:next' }))[0];
    chk('1번 빈 입력 다음 = 머묾, 오류 3건', s.cur === 1 && s.errors.length === 3, JSON.stringify(s.errors));
    await set('id', 'WIZT'); await set('name', '마법사 시험'); await set('root', root);
    s = (await send({ type: 'wiz:next' }))[0];
    chk('1번 → 2번 이동', s.cur === 2 && s.steps.find(x => x.n === 2).visited);
    const pop = (await send({ type: 'wiz:popup', field: 'kind' }))[0];
    chk('종류 POPUP = 직접 입력 값 + 목록 4개', pop.type === 'wiz:popup' && pop.options.length === 4 && pop.options.map(o => o.label).join('|').includes('신규(AI 생성)'), pop.options.map(o => o.value).join());
    chk('이 단계에 없는 칸 POPUP = 오류 문구', !!(await send({ type: 'wiz:popup', field: 'asisSrc' }))[0].error);

    // 신규(설계 문서 받음): 3번 미표시
    s = (await set('kind', 'greenfield'))[0];
    chk('신규 고름 → 단계 목록에 3번 없음, 건너뛴 단계 [3]', !s.steps.some(x => x.n === 3) && s.skipped.join() === '3' && s.fields.some(f => f.key === 'specDir'), s.steps.map(x => x.n).join());
    s = (await send({ type: 'wiz:next' }))[0];
    chk('신규 2번 요구 원천 문서 폴더 빈 값 = 머묾', s.cur === 2 && s.errors.some(e => e.field === 'specDir'));
    await set('specDir', path.join(tmp, 'spec'));
    s = (await send({ type: 'wiz:next' }))[0];
    chk('신규 2번 → 4번(3번 건너뜀)', s.cur === 4 && !s.steps.some(x => x.n === 3), String(s.cur));
    s = (await send({ type: 'wiz:back' }))[0];
    chk('이전 → 2번', s.cur === 2);
    s = (await send({ type: 'wiz:goto', n: 6 }))[0];
    chk('가지 않은 6번 goto = 이동 안 함', s.cur === 2 && /이동 안 함/.test(s.note));

    // 전환으로 바꿈: 3번 다시 나타남, 2번 뒤 방문 기록 지움
    s = (await set('kind', 'conversion'))[0];
    chk('전환 고름 → 3번 있음, 4번 방문 기록 지움', s.steps.some(x => x.n === 3) && !s.steps.find(x => x.n === 4).visited);
    s = (await send({ type: 'wiz:next' }))[0];
    chk('전환 2번 → 3번', s.cur === 3 && s.fields.map(f => f.key).join() === 'asisLang,asisSrc,asisDb');
    await set('asisSrc', asis);
    const sc = await send({ type: 'wiz:scan' });
    s = sc[sc.length - 1];
    chk('3번 훑기 = 진행 표시 뒤 결과(자식 프로세스)', sc.length === 2 && /훑는 중/.test(sc[0].busy) && s.busy === '' && runs[0] === 'scan');
    chk('훑기 결과 파일 6개, .cs 3개, 추천 csharp-winforms', s.scan && s.scan.files === 6 && s.scan.exts.find(e => e.ext === '.cs').count === 3 && s.scan.recommend === 'csharp-winforms', JSON.stringify(s.scan && { files: s.scan.files, rec: s.scan.recommend, err: s.scan.errors }));
    const lp = (await send({ type: 'wiz:popup', field: 'asisLang' }))[0];
    chk('언어·UI POPUP 첫 줄 = 훑기 추천 팩', lp.options[0].value === 'csharp-winforms' && /훑기 추천/.test(lp.options[0].note), lp.options[0].note);
    // 2026-12-16 개선안 20261214161436_SELF: 추천 팩 없는 폴더(.vb) = recommend visual-basic-net, exists false, 웹뷰 '팩 없음' 경고 줄
    {
      const vbDir = path.join(tmp, 'asis_vb'); fs.mkdirSync(vbDir);
      ['a.vb', 'b.vb', 'p.vbproj'].forEach(f => fs.writeFileSync(path.join(vbDir, f), 'x'));
      const vbScan = require(path.join(dir, 'vm-wizard-model.js')).scanAsis(vbDir, { packsDir: emptyPacks });
      const vp = (vbScan.packs || []).find(p => p.name === 'visual-basic-net');
      chk('추천 팩 없는 폴더 훑기 = recommend visual-basic-net, exists false, 상태 팩 없음, 웹뷰 경고 문구', vbScan.recommend === 'visual-basic-net' && vp && vp.exists === false && vp.status === '팩 없음' &&
        src.includes("errs(b,s.scan.packs.filter(p=>p.name===s.scan.recommend&&!p.exists).map(p=>'팩 없음: 추천 팩 '+p.label+'('+p.name+') 폴더가 tools/packs/asis-lang 에 없음'))"), JSON.stringify({ rec: vbScan.recommend, exists: vp && vp.exists, status: vp && vp.status }));
    }
    await set('asisLang', 'csharp-winforms'); await set('asisDb', 'mssql');
    s = (await send({ type: 'wiz:next' }))[0];
    chk('3번 → 4번, 하위 0 필요 기능 화면(칸 = TO-BE 소스 폴더)', s.cur === 4 && s.tobe && s.tobe.sub === 0 && s.tobe.subs.length === 6 && s.fields.map(f => f.key).join() === 'tobeSrc', s.tobe && s.fields.map(f => f.key).join());
    const fp = (await send({ type: 'wiz:popup', field: 'fe' }))[0];
    chk('FE POPUP 목록 = tools/packs/tobe-fe 폴더', fp.options.some(o => o.value === 'react18-nscm'), fp.options.map(o => o.value).join());
    await set('fe', 'react18-nscm'); await set('grid', 'wijmo-flexgrid'); await set('be', 'springboot35-mybatis'); await set('db', 'oracle19c'); await set('layers', 'foundation/shared/features');
    s = (await send({ type: 'wiz:next' }))[0];
    chk('4번 → 5번', s.cur === 5);
    const wpop = (await send({ type: 'wiz:popup', field: 'workMode' }))[0];
    chk('작업 모드 POPUP = 업무 이름(DB MODE, UI/DB MODE)', wpop.options.map(o => o.label).join() === 'DB MODE,UI/DB MODE');
    await set('devMode', 'db-first'); await set('workMode', 'DB_ONLY'); await set('screenIdRule', '^[A-Z]{3}\\d{4}$');
    s = (await send({ type: 'wiz:next' }))[0];
    chk('5번 → 6번 상속 미리보기 건수', s.cur === 6 && s.preview && s.preview.counts.base === 1 && s.preview.counts.baseTpl === 1 && s.preview.counts.pack === 1 && s.preview.counts.dropProject === 1, JSON.stringify(s.preview && s.preview.counts));
    s = (await set('exclude', 'P1'))[0];
    chk('6번 뺄 항목 입력 = 미리보기 다시 셈(팩 룰 1 → 0)', s.preview.counts.pack === 0 && s.preview.counts.excluded === 1);
    s = (await send({ type: 'wiz:next' }))[0];
    chk('6번 → 7번 스킬 표(입력 칸 없음)', s.cur === 7 && s.fields.length === 0 && s.skills && s.skills.ok && Array.isArray(s.skills.rows), JSON.stringify(s.skills && (s.skills.errors || s.skills.counts)));
    s = (await send({ type: 'wiz:next' }))[0];
    chk('7번 → 8번 파일 계획 = 새로 씀 6, 건너뜀 0', s.cur === 8 && s.plan.ok && s.plan.counts.new === 6 && s.plan.counts.skip === 0 && s.plan.items.every(x => x.action === 'new'), JSON.stringify(s.plan.counts || s.plan.errors));
    chk('생성 전 파일 쓰지 않음', !fs.existsSync(path.join(root, 'vibe', 'project.json')));
    s = (await send({ type: 'wiz:next' }))[0];
    chk('생성 안 하고 다음 = 머묾', s.cur === 8 && /생성 안 함/.test(s.errors[0].msg));
    s = (await send({ type: 'wiz:create' }))[0];
    const pj = JSON.parse(fs.readFileSync(path.join(root, 'vibe', 'project.json'), 'utf8'));
    chk('생성 = 6개 씀, project.json 종류 전환, 상속 뺌 반영', s.created.ok && s.created.written.length === 6 && pj.kind === 'conversion' && pj.packs.asisLang === 'csharp-winforms' && pj.inherit.exclude.join() === 'r/react.md#P1', s.created.summary);
    s = (await send({ type: 'wiz:next' }))[0];
    chk('8번 → 9번(마지막 단계, 다음 단추 없음)', s.cur === 9 && s.last && s.fields.some(f => f.key === 'checkScreen'));
    const ck = await send({ type: 'wiz:check' }); s = ck[ck.length - 1];
    chk('9번 점검 = project.json 읽고 결과 요약', s.check && s.check.ok && /파서 대상 아님/.test(s.check.summary) && s.check.db.status === '대상 아님', s.check && (s.check.summary || JSON.stringify(s.check.errors)));
    chk('상단 입력 상자 호출 0회', calls.inputBox === 0 && calls.quickPick === 0);

    // 같은 루트에 신규로 다시: 8번 계획 = 건너뜀과 차이
    const out2 = []; const c2 = wp.createController({ post: m => out2.push(m), run, inheritOpt: { rows, specRows: [] } });
    const go = async m => { await c2.handle(m); return out2[out2.length - 1]; };
    for (const [k, v] of [['id', 'WIZT'], ['name', '마법사 시험'], ['root', root], ['kind', 'greenfield'], ['specDir', path.join(tmp, 'spec')], ['fe', 'react18-nscm'], ['grid', 'wijmo-flexgrid'], ['be', 'springboot35-mybatis'], ['db', 'oracle19c'], ['layers', 'x'], ['devMode', 'db-first'], ['workMode', 'DB_FE'], ['screenIdRule', '^A']]) await go({ type: 'wiz:set', field: k, value: v });
    const trail = []; let v2 = await go({ type: 'wiz:init' });
    while (!v2.last && trail.length < 12) { trail.push(v2.cur); v2 = await go({ type: 'wiz:next' }); if (v2.errors.length) break; }
    trail.push(v2.cur);
    chk('신규 다음 경로 = 1,2,4,5,6,7,8(3번 없음)', trail.slice(0, 7).join() === '1,2,4,5,6,7,8', trail.join());
    chk('신규 6번 = 요구 원장 판 집계 있음(AS-IS 의존 1건 → 판 없음 1)', !!c2.state.preview.spec && c2.state.preview.spec.none === 1);
    const p2 = c2.state.plan;
    chk('있는 루트 계획 = 건너뜀 6, 내용 다른 파일 차이 표시, 새로 씀 0', p2.counts.new === 0 && p2.counts.skip === 6 && p2.items.find(x => x.rel === 'vibe/project.json').diff.includes('줄부터 다름'), JSON.stringify(p2.counts));
    v2 = await go({ type: 'wiz:next' });
    chk('새로 쓸 파일 0 = 생성 없이 9번', v2.cur === 9);

    // 유지보수: 전환 겸함 아니면 3번 없음, 겸함이면 있음. AI 생성: 3번 없음, 규모 등급 목록
    const c3 = wp.createController({ post: () => { }, run });
    await c3.handle({ type: 'wiz:set', field: 'kind', value: 'maintenance' });
    chk('유지보수 = 3번 없음', !c3.view().steps.some(x => x.n === 3));
    await c3.handle({ type: 'wiz:set', field: 'alsoConversion', value: '예' });
    chk('유지보수 + 전환 겸함 = 3번 있음', c3.view().steps.some(x => x.n === 3));
    c3.state.cur = 2; await c3.handle({ type: 'wiz:set', field: 'kind', value: 'generative' });
    const gv = c3.view();
    chk('AI 생성 = 3번 없음, 2번 생성 입력 8칸', !gv.steps.some(x => x.n === 3) && gv.fields.length === 9, String(gv.fields.length));
    const sp = []; const c4 = wp.createController({ post: m => sp.push(m), run }); c4.state.cur = 2; await c4.handle({ type: 'wiz:set', field: 'kind', value: 'generative' });
    await c4.handle({ type: 'wiz:popup', field: 'scale' });
    chk('규모 등급 POPUP 목록 있음', sp[sp.length - 1].options.length >= 1, sp[sp.length - 1].options.map(o => o.value).join());
    await c4.handle({ type: 'wiz:set', field: 'modules', value: '생산, 품질' });
    chk('목록 칸 = 쉼표로 나눠 배열', JSON.stringify(c4.state.input.modules) === '["생산","품질"]');
    // 개선안 20261209030110_SELF: planInput 이 AI 생성 입력 8개를 넘기고 project.json generative 칸에 들어감
    for (const [k, v] of [['domain', 'MES'], ['industry', '금속가공'], ['scale', 'S'], ['tenancy', 'single'], ['langCurrency', '한국어만'], ['regulation', '없음'], ['tobeTech', 'react18']]) await c4.handle({ type: 'wiz:set', field: k, value: v });
    const pi8 = c4.planInput();
    chk('AI 생성 planInput = 입력 8개', ['domain', 'industry', 'scale', 'tenancy', 'modules', 'langCurrency', 'regulation', 'tobeTech'].every(k => k in pi8) && JSON.stringify(pi8.regulation) === '["없음"]', JSON.stringify(pi8));
    const pg8 = require(path.join(dir, 'vm-project-create')).projectJson(Object.assign({}, pi8, { id: 'WIZG' })).generative || {};
    chk('AI 생성 project.json generative 칸 8개 채움', Object.keys(pg8).length === 8 && Object.values(pg8).every(v => Array.isArray(v) ? v.length : v), JSON.stringify(pg8));
    // 2026-12-09 개선안 20261208230530_SELF: 업무 분야 팩 유무, 모듈 선택지 = 도메인 팩 modules.csv, 등급 기본 포함 미리 채움
    {
      const wmm = require(path.join(dir, 'vm-wizard-model'));
      const realPacks = path.join(dir, '..', 'packs');
      const dmw = wmm.domainModules('MES', { packsDir: realPacks });
      const mp = []; const c7 = wp.createController({ post: m => mp.push(m), run }); c7.state.cur = 2;
      for (const [k, v] of [['kind', 'generative'], ['domain', 'MES'], ['scale', 'S']]) await c7.handle({ type: 'wiz:set', field: k, value: v });
      await c7.handle({ type: 'wiz:popup', field: 'domain' });
      const dpop = mp[mp.length - 1];
      chk('업무 분야 POPUP = 목록 + 도메인 팩 유무', dpop.options.length >= 2 && dpop.options.some(x => x.value === 'MES' && /도메인 팩 있음/.test(x.note)) && dpop.options.some(x => /도메인 팩 없음/.test(x.note)), dpop.options.map(x => x.value + ':' + x.note).join(' | '));
      await c7.handle({ type: 'wiz:popup', field: 'modules' });
      const mpop = mp[mp.length - 1];
      const defS = dmw.modules.filter(x => x.defaultIn.includes('S')).map(x => x.id).join(', ');
      chk(`MES 모듈 POPUP 선택지 ${mpop.options.length} = 도메인 팩 모듈 ${dmw.modules.length}, S 등급 포함 표시`, dmw.ok && mpop.options.length === dmw.modules.length && mpop.options.every(x => /S 등급 기본 (포함|제외)/.test(x.note)), mpop.options.map(x => x.value + ':' + x.note).join(' | '));
      chk('모듈 칸 비었음 = S 등급 기본 포함 모듈 미리 채움', !!defS && mpop.value === defS, mpop.value);
      await c7.handle({ type: 'wiz:set', field: 'domain', value: 'CRM' });
      await c7.handle({ type: 'wiz:popup', field: 'modules' });
      const npop = mp[mp.length - 1];
      chk('도메인 팩 없는 업무 분야 = 모듈 선택지 0, 직접 입력 안내', npop.options.length === 0 && /도메인 팩 없음/.test(npop.label), npop.label);
      // 2026-12-13 개선안 20261209012512_SELF: 업무 분야를 바꾸면 새 팩 모듈 목록에 없는 모듈 값을 빼고 안내
      const c8 = wp.createController({ post: () => { }, run }); c8.state.cur = 2;
      const s8 = (field, value) => c8.handle({ type: 'wiz:set', field, value });
      const mods8 = () => JSON.stringify(c8.state.input.modules);
      const scmIds = wmm.domainModules('SCM', { packsDir: realPacks }).modules.map(x => x.id);
      await s8('kind', 'generative'); await s8('modules', 'MD, WO, INV'); await s8('domain', 'MES');
      chk('업무 분야 첫 입력 = 먼저 넣은 모듈 값 그대로, 안내 없음', mods8() === '["MD","WO","INV"]' && !c8.view().note, mods8());
      await s8('domain', 'MES');
      chk('같은 업무 분야 다시 고름 = 모듈 값 그대로', mods8() === '["MD","WO","INV"]' && !c8.view().note, mods8());
      await s8('domain', 'SCM');
      chk('MES → SCM = SCM 팩에 없는 MD, WO 뺌, 있는 INV 남김', scmIds.includes('INV') && !scmIds.includes('MD') && mods8() === '["INV"]', mods8());
      chk('뺀 모듈 안내 문구', /MD, WO/.test(c8.view().note) && !/INV/.test(c8.view().note), c8.view().note);
      await s8('domain', 'CRM');
      chk('도메인 팩 없는 업무 분야로 바꿈 = 모듈 값 비움, 안내', mods8() === '[]' && /INV/.test(c8.view().note), c8.view().note);
      await s8('domain', 'MES');
      chk('뺄 모듈 없음 = 앞 안내 지움', mods8() === '[]' && !c8.view().note, c8.view().note);
      // 2026-12-13 개선안 20261209011614_SELF: 4-0 필요 기능 = 도메인 팩 needs.json 을 등급, 운영 형태, 모듈로 거름
      const tpm = require(path.join(dir, 'vm-tobe-propose.js')); const orgNf = tpm.needsFor; let nfOpts = null;
      tpm.needsFor = (d, opt) => { nfOpts = opt; return orgNf(d, opt); };
      try {
        const on9 = () => c8.view().tobe.needs.filter(n => n.on);
        const txt9 = () => on9().map(n => n.id + (n.required ? '*' : '')).join();
        await s8('tenancy', 'single'); await s8('modules', 'MD, WO'); await s8('scale', 'S'); c8.state.cur = 4;
        chk('MES 등급 S 필요 기능 3개(필수 2, 선택 1)', on9().length === 3 && on9().filter(n => n.required).length === 2, txt9());
        chk('needsFor 에 등급, 운영 형태, 모듈, 팩 폴더 넘김', !!nfOpts && nfOpts.scale === 'S' && nfOpts.tenancy === 'single' && JSON.stringify(nfOpts.modules) === '["MD","WO"]' && path.resolve(nfOpts.packsDir) === path.resolve(realPacks, 'domain'), JSON.stringify(nfOpts));
        await s8('scale', 'L');
        chk('등급 L 로 바꿈 = 필요 기능 다시 만듦, 12개(필수 7, 선택 5)', on9().length === 12 && on9().filter(n => n.required).length === 7, txt9());
        nfOpts = null; await s8('modules', 'MD'); on9();
        chk('모듈 바꿈 = 필요 기능 다시 만듦', !!nfOpts && JSON.stringify(nfOpts.modules) === '["MD"]', JSON.stringify(nfOpts));
        nfOpts = null; await s8('tenancy', 'multi'); on9();
        chk('운영 형태 바꿈 = 필요 기능 다시 만듦', !!nfOpts && nfOpts.tenancy === 'multi', JSON.stringify(nfOpts));
      } finally { tpm.needsFor = orgNf; }
    }

    // 2026-12-04 개선안 20261204194550_SELF: 4번 TO-BE 하위 6화면
    chk('웹뷰 확정 단추 = 경고와 관계없이 canCommit 으로만 막음', /x\.disabled=!s\.tobe\.canCommit/.test(fakePanel.webview.html) && /wiz:tobeCommit/.test(fakePanel.webview.html));
    const root5 = path.join(tmp, 'PRJ5'); const out5 = [];
    const c5 = wp.createController({ post: m => out5.push(m), run, inheritOpt: { rows, specRows: [] } });
    const g5 = async m => { await c5.handle(m); return out5[out5.length - 1]; };
    for (const [k, v] of [['id', 'WIZ5'], ['name', '시험5'], ['root', root5], ['kind', 'greenfield'], ['specDir', path.join(tmp, 'spec')], ['domain', 'SCM'], ['scale', 'L'], ['tenancy', 'single']]) await g5({ type: 'wiz:set', field: k, value: v });
    c5.state.cur = 4; c5.state.visited = [1, 2, 4];
    let v5 = await g5({ type: 'wiz:init' });
    // 2026-12-09 개선안 20261209042906_SELF: 기능 전체 수 = vm-tobe-propose FEATURES 키 수(12-09 grid.basic 추가로 27 → 28). 고정 숫자 대신 원장 수와 대조
    const featN = Object.keys(require(path.join(dir, 'vm-tobe-propose.js')).FEATURES).length;
    chk('4-0 필요 기능 = 기능 전체 체크박스, 업무 분야 SCM 팩 L 등급 15개 켬, 필수 8', v5.tobe.sub === 0 && v5.tobe.needs.length === featN && v5.tobe.needs.filter(n => n.on).length === 15 && v5.tobe.needs.filter(n => n.on && n.required).length === 8, `${v5.tobe.needs.length}, ${v5.tobe.needs.filter(n => n.on).map(n => n.id).join()}`);
    v5 = await g5({ type: 'wiz:tobeNeed', id: 'excel.io', required: false });
    const ex = v5.tobe.needs.find(n => n.id === 'excel.io');
    chk('필수 끔 = 넣음 유지, 선택 기능', ex.on && !ex.required);
    v5 = await g5({ type: 'wiz:next' });
    chk('다음 = 4-1 안 카드 3, 권장안 기본 선택', v5.cur === 4 && v5.tobe.sub === 1 && v5.tobe.plans.length === 3 && v5.tobe.plans.filter(p => p.recommended).length === 1 && v5.tobe.plan === v5.tobe.plans.find(p => p.recommended).id && /개 중 \d+개/.test(v5.tobe.plans[0].coverage), v5.tobe.plans.map(p => `${p.id}(${p.coverage})`).join(' | '));
    const p2id = v5.tobe.plans[1].id;
    v5 = await g5({ type: 'wiz:tobePlan', id: p2id });
    chk('안 2 고름', v5.tobe.plan === p2id, p2id);
    v5 = await g5({ type: 'wiz:next' });
    chk('4-2 항목별 라디오 = 항목 7개, 후보 있음, 출처 제안 선택', v5.tobe.sub === 2 && v5.tobe.items.length === 7 && v5.tobe.items.find(x => x.key === 'fe').options.length >= 1 && v5.tobe.items.find(x => x.key === 'fe').srcText === '제안 선택');
    const tpop = await g5({ type: 'wiz:popup', field: 'tobe.fe' });
    chk('직접 입력 POPUP = 후보 목록 + 직접 입력', tpop.type === 'wiz:popup' && tpop.field === 'tobe.fe' && tpop.options.length >= 1 && !tpop.error, tpop.options.map(o => o.value).join());
    v5 = await g5({ type: 'wiz:set', field: 'tobe.fe', value: 'my-fe-x' });
    const fe5 = v5.tobe.items.find(x => x.key === 'fe');
    chk('직접 입력 1개 = 출처 직접 입력, 팩 없음', fe5.value === 'my-fe-x' && fe5.src === 'manual' && fe5.srcText === '직접 입력' && fe5.pack === '팩 없음', JSON.stringify({ v: fe5.value, s: fe5.srcText, p: fe5.pack }));
    // 맞지 않는 조합 1개: 메타 구동 템플릿 + wijmo 아닌 그리드. 로직 app 으로 다른 경고 없앰
    await g5({ type: 'wiz:set', field: 'tobe.feTemplate', value: 'meta' }); await g5({ type: 'wiz:set', field: 'tobe.logic', value: 'app' });
    v5 = await g5({ type: 'wiz:set', field: 'tobe.grid', value: 'ag-grid-enterprise' });
    v5 = await g5({ type: 'wiz:next' });
    chk('4-3 조합 경고 1개(메타 구동 + 다른 그리드)', v5.tobe.sub === 3 && v5.tobe.warnings.length === 1 && /메타 구동/.test(v5.tobe.warnings[0].text), JSON.stringify(v5.tobe.warnings.map(w => w.text)));
    v5 = await g5({ type: 'wiz:next' });
    chk('4-4 계층 미리보기 = TO-BE RULE 목록에 직접 입력 값', v5.tobe.sub === 4 && v5.tobe.layout && v5.tobe.rules.includes('TO-BE FE = my-fe-x'), v5.tobe.rules.slice(0, 4).join(' / '));
    v5 = await g5({ type: 'wiz:next' });
    chk('4-5 확정 화면 = 경고 1개, 확정 버튼 사용 가능(canCommit)', v5.tobe.sub === 5 && v5.tobe.warnings.length === 1 && v5.tobe.canCommit === true && v5.fields.map(f => f.key).join() === 'layers');
    v5 = await g5({ type: 'wiz:next' });
    chk('확정 전 다음 = 4번 머묾, 칸 오류', v5.cur === 4 && v5.errors.length > 0);
    v5 = await g5({ type: 'wiz:tobeCommit' });
    const r5 = c5.state.tobe.result;
    chk('경고 1개 상태 확정 = 결과 tobe fe 출처 직접 입력, 경고 1건 기록', r5 && r5.ok && r5.warnings === 1 && r5.axes.fe.srcText === '직접 입력' && r5.axes.fe.src === 'manual' && c5.state.input.fe === 'my-fe-x' && !!c5.state.input.layers, JSON.stringify(r5 && r5.axes.fe));
    v5 = await g5({ type: 'wiz:next' });
    chk('확정 뒤 다음 = 5번', v5.cur === 5, String(v5.cur));
    for (const [k, v] of [['devMode', 'db-first'], ['workMode', 'DB_FE'], ['screenIdRule', '^A']]) await g5({ type: 'wiz:set', field: k, value: v });
    // 개선안 20261204212625_SELF: 생성 전 8번 계획에 tobe 표시, 생성 뒤에는 같음
    const pjRow = v => ((v.plan && v.plan.items) || []).find(x => x.rel === 'vibe/project.json') || {};
    c5.state.cur = 7; c5.state.visited = [1, 2, 4, 5, 6, 7, 8];
    v5 = await g5({ type: 'wiz:goto', n: 8 });
    chk('8번 계획 = project.json 줄에 tobe 넣음 표시, 파일 쓰기 전', pjRow(v5).action === 'new' && /^tobe 넣음\(.*FE/.test(pjRow(v5).diff) && !fs.existsSync(path.join(root5, 'vibe', 'project.json')), pjRow(v5).diff);
    v5 = await g5({ type: 'wiz:create' });
    const pj5 = JSON.parse(fs.readFileSync(path.join(root5, 'vibe', 'project.json'), 'utf8').replace(/^﻿/, ''));
    const sk5 = JSON.parse(fs.readFileSync(path.join(root5, 'vibe', 'tobe_stack.json'), 'utf8').replace(/^﻿/, ''));
    chk('생성 = project.json tobe fe 출처 직접 입력, 구성 원장 같은 값, project.json 같음', v5.created.ok && v5.created.tobe.ok && v5.created.tobe.projectJson === 'tobe 넣음' && pj5.tobe.axes.fe.srcText === '직접 입력' && pj5.kind === 'greenfield'
      && sk5.items.find(x => x.key === 'fe').src === '직접 입력' && v5.created.tobe.same.includes('vibe/project.json') && v5.created.tobe.rules > 0, JSON.stringify({ t: v5.created.tobe, fe: pj5.tobe && pj5.tobe.axes.fe }));
    // 개선안 20261213182247_SELF: 확정한 사람 = OS 로그인 이름. 결정 목록 마지막 줄 '미기재' 0줄, 구성 원장 by 채움
    const who5 = (() => { try { return os.userInfo().username || ''; } catch { return ''; } })();
    const dec5 = fs.readFileSync(path.join(root5, 'Doc', 'tobe_decisions.md'), 'utf8').split(/\r?\n/).filter(l => /^\| \d/.test(l));
    const last5 = dec5[dec5.length - 1] || ''; const by5 = (last5.split('|')[3] || '').trim();
    chk('생성 = 결정 목록 마지막 줄 확정한 사람 = OS 로그인 이름, 미기재 0줄, tobe_stack.json by 같음', !!who5 && by5 === who5 && dec5.filter(l => l.includes('미기재')).length === 0 && sk5.by === who5, JSON.stringify({ last5, by: sk5.by }));
    c5.state.cur = 7; v5 = await g5({ type: 'wiz:goto', n: 8 });
    chk('생성 뒤 8번 계획 = tobe 같음', pjRow(v5).action === 'skip' && pjRow(v5).diff === 'tobe 같음', pjRow(v5).diff);
    c5.state.tobe.result.axes.fe.value = 'other-fe'; c5.state.cur = 7; v5 = await g5({ type: 'wiz:goto', n: 8 });
    chk('확정 값이 바뀐 뒤 8번 계획 = tobe 다른 항목 FE', /줄부터 다름.*, tobe 다른 항목 FE$/.test(pjRow(v5).diff), pjRow(v5).diff);
    // 2026-12-16 개선안 20261213150846_SELF: tobe 없는 project.json 이 있는 루트에서 확정 → 생성 = commit 이 tobe 를 더하고 결과 문구 '있는 파일에 tobe 더함'
    const root6 = path.join(tmp, 'PRJ6'); fs.mkdirSync(path.join(root6, 'vibe'), { recursive: true });
    fs.writeFileSync(path.join(root6, 'vibe', 'project.json'), JSON.stringify({ id: 'WIZ5', name: '시험6' }, null, 2));
    await g5({ type: 'wiz:set', field: 'root', value: root6 });
    c5.state.cur = 7; c5.state.visited = [1, 2, 4, 5, 6, 7, 8]; await g5({ type: 'wiz:goto', n: 8 });
    v5 = await g5({ type: 'wiz:create' });
    const pj6 = JSON.parse(fs.readFileSync(path.join(root6, 'vibe', 'project.json'), 'utf8').replace(/^﻿/, ''));
    chk('tobe 없는 project.json 루트 생성 = 결과 문구 있는 파일에 tobe 더함, 파일에 tobe 들어감', v5.created && v5.created.tobe && v5.created.tobe.ok && v5.created.tobe.projectJson === '있는 파일에 tobe 더함' && !!pj6.tobe && pj6.name === '시험6', JSON.stringify({ t: v5.created && v5.created.tobe, keys: Object.keys(pj6) }));

    // 2026-12-05 개선안 20261205162007_SELF: 설계 문서 신규 4-0 필요 기능 = 요구 원장 screens.csv 화면 패턴별 화면 수
    //   화면 6개(조회 그리드 3, 마스터-디테일 1, 간트 1, 빈 패턴 1, 칸반 1) → 필수 기준 2개(6 x 20% 올림)
    //   조회 그리드 기능 4개 = 화면 3개 필수, 마스터-디테일 그리드, 간트 = 화면 1개 선택. 켬 6, 필수 4
    const spd = path.join(tmp, 'spec10'); fs.mkdirSync(spd);
    fs.writeFileSync(path.join(spd, 'screens.csv'), 'screen_id,name,pattern\nS1,가,조회 그리드\nS2,나,grid\nS3,다,조회 그리드;마스터-디테일\nS4,라,간트\nS5,마,\nS6,바,칸반\n', 'utf8');
    const out10 = []; const c10 = wp.createController({ post: m => out10.push(m), run });
    const g10 = async m => { await c10.handle(m); return out10[out10.length - 1]; };
    await g10({ type: 'wiz:set', field: 'kind', value: 'greenfield' }); await g10({ type: 'wiz:set', field: 'specDir', value: spd });
    c10.state.cur = 4; c10.state.visited = [1, 2, 4];
    let v10 = await g10({ type: 'wiz:init' });
    const on10 = v10.tobe.needs.filter(n => n.on); const rq10 = on10.filter(n => n.required).map(n => n.id).sort().join();
    chk('요구 원장 화면 패턴 → 필요 기능 켬 6, 필수 4(조회 그리드 기능), 마스터-디테일, 간트 선택', on10.length === 6 && rq10 === 'excel.io,grid.freeze,grid.multiHeader,grid.virtual'
      && !v10.tobe.needs.find(n => n.id === 'gantt').required && v10.tobe.needs.find(n => n.id === 'grid.masterDetail').on && v10.tobe.needs.find(n => n.id === 'grid.virtual').screens === 3, on10.map(n => `${n.id}${n.required ? '*' : ''}(${n.screens})`).join());
    const s10 = v10.tobe.spec;
    chk('요구 원장 요약 = 화면 6, 패턴 빈 화면 1, 기능표에 없는 패턴 칸반 1, 필수 기준 2', s10 && s10.found && s10.total === 6 && s10.noPattern === 1 && s10.requiredMin === 2 && s10.unknown.length === 1 && s10.unknown[0].pattern === '칸반'
      && s10.patterns.find(p => p.pattern === '조회 그리드').screens === 3, JSON.stringify(s10));
    // 2026-12-13 개선안 20261209011614_SELF: 업무 분야 기능 = SCM 팩 needs.json(등급 빈 값 = 전체 15, 필수 8). 종전 상수 6개에서 바뀜
    v10 = await g10({ type: 'wiz:set', field: 'domain', value: 'SCM' });
    const on10b = v10.tobe.needs.filter(n => n.on);
    chk('업무 분야 SCM 더함 = 켬 16(SCM 15 + 마스터-디테일), 필수 9(SCM 8 + 고정 열·행)', on10b.length === 16 && on10b.filter(n => n.required).length === 9, on10b.map(n => `${n.id}${n.required ? '*' : ''}`).join());
    v10 = await g10({ type: 'wiz:next' });
    chk('다음 = 안 카드 충족 수 분모 16(원장 기능이 제안 입력에 들어감)', v10.tobe.sub === 1 && v10.tobe.plans.length >= 1 && v10.tobe.plans.every(p => /^16개 중 /.test(p.coverage)), v10.tobe.plans.map(p => p.coverage).join(' | '));
    c10.state.tobe.sub = 0;
    v10 = await g10({ type: 'wiz:set', field: 'specDir', value: path.join(spd, 'screens.csv') });
    chk('요구 원천 값이 .csv 파일 = 그 파일을 읽음, 바꾸면 기본값 다시 만듦', v10.tobe.spec && v10.tobe.spec.found && v10.tobe.spec.total === 6 && v10.tobe.needs.filter(n => n.on).length === 16, JSON.stringify(v10.tobe.spec));
    v10 = await g10({ type: 'wiz:set', field: 'specDir', value: path.join(tmp, 'nospec10') });
    chk('screens.csv 없음 = 업무 분야 기본값만(켬 15), 없음 표시', v10.tobe.spec && v10.tobe.spec.found === false && v10.tobe.needs.filter(n => n.on).length === 15, JSON.stringify(v10.tobe.spec));
    const out11 = []; const c11 = wp.createController({ post: m => out11.push(m), run });
    await c11.handle({ type: 'wiz:set', field: 'specDir', value: spd }); c11.state.cur = 4; await c11.handle({ type: 'wiz:init' });
    const v11 = out11[out11.length - 1];
    chk('전환 종류 = 요구 원장 읽지 않음(켬 0)', v11.tobe.spec === null && v11.tobe.needs.filter(n => n.on).length === 0, JSON.stringify(v11.tobe.spec));
    const wsrc = (fakePanel.webview.html.match(/<script nonce="[0-9a-f]+">([\s\S]*?)<\/script>/) || [])[1] || '';
    let wsyn = ''; try { new Function(wsrc); } catch (e) { wsyn = e.message; }
    chk('웹뷰 스크립트 구문 정상, 요구 원장 요약 줄과 화면 수 표시 있음', wsrc.length > 0 && !wsyn && /요구 원장 화면 목록 없음/.test(wsrc) && /패턴별 화면 수/.test(wsrc) && /n\.screens\?/.test(wsrc), wsyn);

    // TO-BE 소스가 있으면 분석 값을 먼저 채움(자식 프로세스)
    const tsrc = path.join(tmp, 'tobesrc'); fs.mkdirSync(tsrc);
    fs.writeFileSync(path.join(tsrc, 'package.json'), JSON.stringify({ name: 'x', dependencies: { react: '^18.2.0', '@tanstack/react-table': '^8.10.0' } }));
    const run6 = (kind, args) => (kind === 'analyze' ? wp.runChild(path.join(dir, 'vm-tobe-analyze.js'), 'analyze', args, 60000) : run(kind, args));
    const out6 = []; const c6 = wp.createController({ post: m => out6.push(m), run: run6 });
    await c6.handle({ type: 'wiz:set', field: 'domain', value: 'SCM' }); c6.state.cur = 4;
    await c6.handle({ type: 'wiz:set', field: 'tobeSrc', value: tsrc });
    await c6.handle({ type: 'wiz:tobeAnalyze' });
    const a6 = out6[out6.length - 1];
    chk('TO-BE 소스 분석 = 진행 표시 뒤 값 FE react 18, 그리드 tanstack table', /분석 중/.test(out6[out6.length - 2].busy) && a6.tobe.analysis.ok && a6.tobe.analysis.values.fe === 'react 18' && /^tanstack table/.test(a6.tobe.analysis.values.grid),JSON.stringify(a6.tobe.analysis));
    // 2026-12-16 개선안 20261216123739_SELF: 분석 값(toFixed)을 제안 fixed 로 넘김. 대응표에 ibsheet8, realgrid2 추가
    //   업무 분야 SCM 필수 기능(행 그룹·소계 등)은 tanstack-table-v8 후보가 못 채워 안 0개 = '만든 안 0개' 이동 단추 표시
    await c6.handle({ type: 'wiz:tobeSub', sub: 1 });
    const v6 = out6[out6.length - 1].tobe; const p6 = c6.state.tobe.prop || { plans: [], excluded: [] };
    chk('분석 결과에 toFixed 값 저장(fe.grid)', /^tanstack table/.test((c6.state.tobe.analysis.fixed || {})['fe.grid'] || ''), JSON.stringify(c6.state.tobe.analysis.fixed));
    chk('분석 값과 달라 뺀 후보가 제외 목록에 있음(grid=ibsheet8, realgrid2 소스 분석 값과 다름)', ['ibsheet8', 'realgrid2'].every(g => p6.excluded.some(x => /소스 분석 값과 다름/.test(x.why) && x.why.includes(`grid=${g}(`))), String(p6.excluded.length));
    chk('tanstack table 8 분석 뒤 안 그리드 전부 tanstack-table-v8(SCM, 종전 ibsheet8, ibsheet8, realgrid2)', p6.plans.every(p => p.items.grid === 'tanstack-table-v8'), JSON.stringify(p6.plans.map(p => p.items.grid)));
    chk('SCM 필수 기능 + tanstack 분석 = 안 0개, planCount 0 전달, 웹뷰에 만든 안 0개 이동 단추', v6.planCount === 0 && /만든 안 0개/.test(fakePanel.webview.html) && /항목별 조정으로 이동/.test(fakePanel.webview.html), JSON.stringify({ planCount: v6.planCount, noPack: v6.noPack }));
    const out6b = []; const c6b = wp.createController({ post: m => out6b.push(m), run: run6 }); c6b.state.cur = 4;
    await c6b.handle({ type: 'wiz:set', field: 'tobeSrc', value: tsrc });
    await c6b.handle({ type: 'wiz:tobeAnalyze' });
    await c6b.handle({ type: 'wiz:tobeSub', sub: 2 });
    const i6 = out6b[out6b.length - 1].tobe.items;
    const p6b = c6b.state.tobe.prop || { plans: [], excluded: [] };
    chk('tanstack table 8 분석 뒤 만든 안 전부 fe react18-nscm', p6b.plans.length > 0 && p6b.plans.every(p => p.items.fe === 'react18-nscm'), JSON.stringify(p6b.plans.map(p => p.items.fe)));
    // 2026-12-18 개선안 20261216142413_SELF: 대응표에 handsontable 추가(7개) → 안 그리드 전부 tanstack-table-v8
    const gridView = require(path.join(dir, 'vm-tobe-analyze.js')).PACK_VIEW.grid;
    chk('대응표 그리드 팩 7개(handsontable 포함)', Object.keys(gridView).length === 7 && gridView.handsontable && gridView.handsontable['fe.grid'] === 'handsontable', JSON.stringify(Object.keys(gridView)));
    chk('업무 분야 없음 + tanstack 분석 = 안 그리드 전부 tanstack-table-v8', p6b.plans.length > 0 && p6b.plans.every(p => p.items.grid === 'tanstack-table-v8'), JSON.stringify(p6b.plans.map(p => p.items.grid)));
    chk('안을 만든 뒤에도 분석 값 우선(출처 분석), 라디오 후보 첫 줄 = 분석', i6.find(x => x.key === 'fe').value === 'react 18' && i6.find(x => x.key === 'fe').srcText === '분석' && i6.find(x => x.key === 'fe').options[0].from[0] === '분석' && i6.find(x => x.key === 'be').srcText === '제안 선택', JSON.stringify(i6.map(x => `${x.key}=${x.value}(${x.srcText})`)));

    // 2026-12-04 개선안 20261204194551_SELF: 7번 스킬 표, 후보 보기, 설치 승인. 같은 표를 환경설정에서 봄
    const pk7 = path.join(tmp, 'packs7'); const home7 = path.join(tmp, 'home7');
    fs.mkdirSync(path.join(pk7, 'tobe-fe', 'fe7'), { recursive: true });
    fs.writeFileSync(path.join(pk7, 'tobe-fe', 'fe7', 'pack.json'), JSON.stringify({ name: 'fe7', skills: { required: ['sk-a', 'sk-b'], recommended: ['sk-c'], steps: { 'TO-BE 개발': ['sk-a'] } } }));
    fs.mkdirSync(path.join(home7, '.claude', 'skills', 'sk-a'), { recursive: true });
    fs.writeFileSync(path.join(home7, '.claude', 'skills', 'sk-a', 'SKILL.md'), '---\nname: sk-a\nversion: 1.2\n---\n본문\n');
    const vskm = require(path.join(dir, 'vm-skills'));
    const calls7 = { install: 0, candidates: 0 };
    const spy = { table: (c, o) => vskm.table(c, o), candidates: (n, o) => { calls7.candidates++; return vskm.candidates(n, o); }, install: (n, a, o) => { calls7.install++; return vskm.install(n, a, o); } };
    const recs7 = []; const out7 = [];
    const c7 = wp.createController({ post: m => out7.push(m), run, packsDir: pk7, skillsMod: spy, skillOpt: { home: home7 }, recordApproval: r => recs7.push(r), approver: () => '시험자' });
    for (const [k, v] of [['id', 'WIZ7'], ['name', '시험7'], ['root', path.join(tmp, 'PRJ7')], ['kind', 'greenfield'], ['fe', 'fe7']]) await c7.handle({ type: 'wiz:set', field: k, value: v });
    c7.state.cur = 7; c7.state.visited = [1, 2, 4, 5, 6, 7];
    await c7.handle({ type: 'wiz:init' }); let v7 = out7[out7.length - 1];
    const t7 = vskm.table(c7.skillCtx(), { home: home7, packsDir: pk7 });
    chk('7번 표 행 수 = vm-skills.table 결과 행 수(3)', v7.skills.rows.length === t7.rows.length && t7.rows.length === 3, `${v7.skills.rows.length} / ${t7.rows.length}`);
    const ra = v7.skills.rows.find(r => r.name === 'sk-a'); const rb = v7.skills.rows.find(r => r.name === 'sk-b'); const rc = v7.skills.rows.find(r => r.name === 'sk-c');
    chk('sk-a 필수 설치됨 판 1.2 단계 TO-BE 개발, sk-b 필수 없음, sk-c 권장 없음', ra.need === '필수' && ra.status === '설치됨' && ra.version === '1.2' && ra.where === '사용자' && ra.steps === 'TO-BE 개발' && ra.from === '팩 tobeFe/fe7'
      && rb.need === '필수' && rb.status === '없음' && rc.need === '권장' && rc.status === '없음' && v7.skills.drafts.length === 1, JSON.stringify(v7.skills.rows));
    const dn7 = wp.createSkillCtl({ skillsMod: spy, skillOpt: { home: home7, packsDir: pk7 } }).view({ root: path.join(tmp, 'PRJ7'), project: { packs: { tobeFe: 'fe-none' }, skills: { required: ['sk-z'] } } }).drafts;
    chk('팩 없는 축, 프로젝트 필수 스킬 없음 = 초안 줄 2개', dn7.length === 2 && dn7.some(x => /tobeFe\/fe-none \(팩 없음\)/.test(x)) && dn7.some(x => /project\.json \(없는 스킬 sk-z\)/.test(x)), JSON.stringify(dn7));
    chk('승인 버튼 누르기 전 설치 호출 0', calls7.install === 0 && recs7.length === 0);
    await c7.handle({ type: 'skill:cand', name: 'sk-b' }); v7 = out7[out7.length - 1];
    const cb = v7.skills.rows.find(r => r.name === 'sk-b').cands;
    chk('후보 보기 = sk-b 후보 줄, 설치 호출 0', Array.isArray(cb) && cb.some(x => /^sk-b /.test(x)) && calls7.candidates === 1 && calls7.install === 0, JSON.stringify(cb));
    await c7.handle({ type: 'skill:approve', name: 'sk-b' }); await c7.handle({ type: 'skill:approve', name: 'sk-b' }); v7 = out7[out7.length - 1];
    chk('설치 승인 2번 = 승인 기록 2줄, 설치 호출 2, 내려받기 없이 계획만', recs7.length === 2 && calls7.install === 2 && v7.skills.approvals.length === 2 && v7.skills.approvals.every(a => a.ok && a.planned && a.approvedBy === '시험자' && !isNaN(Date.parse(a.at))), JSON.stringify(v7.skills.approvals));
    c7.state.cur = 8; await c7.handle({ type: 'skill:approve', name: 'sk-c' });
    chk('7번 밖에서 승인 메시지 = 설치 호출 없음', calls7.install === 2 && recs7.length === 2);
    const outS = []; const cs = wp.createSkillPanelController({ post: m => outS.push(m), ctx: () => c7.skillCtx(), skillsMod: spy, skillOpt: { home: home7, packsDir: pk7 }, recordApproval: r => recs7.push(r), approver: () => '시험자' });
    await cs.handle({ type: 'skill:init' });
    chk('환경설정 스킬 표 행 수 = vm-skills.table 행 수, 설치 호출 그대로', outS[0].type === 'skill:state' && outS[0].skills.rows.length === t7.rows.length && calls7.install === 2, String(outS[0].skills.rows.length));
    await cs.handle({ type: 'skill:approve', name: 'sk-c' });
    chk('환경설정 설치 승인 = 승인 기록 1줄 더, 설치 호출 3', outS[1].skills.approvals.length === 1 && recs7.length === 3 && calls7.install === 3);
    chk('웹뷰 2곳 같은 표 그리기(SKILL_JS), 승인 버튼 메시지 skill:approve', fakePanel.webview.html.includes(wp.SKILL_JS) && wp.skillsHtml('a'.repeat(32), 'x').includes(wp.SKILL_JS) && /설치 승인/.test(wp.SKILL_JS) && /skill:approve/.test(wp.SKILL_JS));
    const log7 = path.join(tmp, 'appr.jsonl'); const c8 = wp.createSkillCtl({ skillsMod: spy, skillOpt: { home: home7, packsDir: pk7 }, approvalLog: log7, approver: () => '시험자' });
    c8.handle({ type: 'skill:approve', name: 'sk-c' }, c7.skillCtx());
    const lg7 = fs.readFileSync(log7, 'utf8').trim().split('\n').map(x => JSON.parse(x));
    chk('기본 승인 기록 = 파일 1줄(스킬, 승인한 사람, 시각)', lg7.length === 1 && lg7[0].name === 'sk-c' && lg7[0].approvedBy === '시험자' && !!lg7[0].at, JSON.stringify(lg7));
    const wbSrc = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    chk('workbench 환경설정 연결 = ／ 메뉴 스킬 표, VMO 환경설정 그룹 항목, openSkills', /id="skillT"/.test(wbSrc) && /type:'skillTable'/.test(wbSrc) && /case 'skillTable'/.test(wbSrc) && /g\.title === '환경설정' \? \[SKILL_ITEM\]/.test(wbSrc) && /m\.label === SKILL_ITEM\.label/.test(wbSrc) && /openSkills\(/.test(wbSrc));

    // 2026-12-04 개선안 20261204224305_SELF: 설치 폴더에서 열어도 팩, 기능표, 승인 기록, 하위 실행 위치 = extension 이 넘긴 프로젝트 루트 기준
    // 2026-12-13 개선안 20261204215108_SELF: opts 없음 = vibe-ctx resolve 루트 기준(마법사 파일 위치와 상관없음)
    const vc8 = require(path.join(dir, 'vibe-ctx')); const rt8 = vc8.resolve({}).root; const p8 = wp.pathsOf({}); const pk8 = vc8.packsDirOf(vc8.resolve({}));
    chk('opts 없음 = 맥락 해석기 루트의 packs, catalog, .vibe', JSON.stringify(wp.projectOpts({})) === '{}' && p8.packsDir === pk8 && p8.scaleFile === path.join(pk8, '..', 'catalog', 'scale_profiles.json') && p8.approvalLog === path.join(rt8, '.vibe', 'skill_approvals.jsonl') && p8.cwd === rt8 && fs.existsSync(p8.packsDir), JSON.stringify(p8));
    const r9 = path.join(tmp, 'ROOT9'); const pk9 = path.join(r9, 'tools', 'packs'); const vb9 = path.join(r9, '.vibe');
    fs.mkdirSync(path.join(pk9, 'tobe-fe', 'fe9'), { recursive: true }); fs.mkdirSync(path.join(r9, 'tools', 'catalog'), { recursive: true });
    fs.writeFileSync(path.join(pk9, 'tobe-fe', 'fe9', 'pack.json'), JSON.stringify({ name: 'fe9' }));
    fs.writeFileSync(path.join(r9, 'tools', 'catalog', 'scale_profiles.json'), JSON.stringify({ small: {} }));
    const o9 = wp.projectOpts({ root: r9, packsDir: pk9, vibeDir: vb9 }); const p9 = wp.pathsOf(o9);
    chk('extension opts = 프로젝트 루트 tools/packs, tools/catalog/scale_profiles.json, .vibe/skill_approvals.jsonl, 하위 실행 위치 루트', p9.packsDir === pk9 && p9.scaleFile === path.join(r9, 'tools', 'catalog', 'scale_profiles.json') && p9.approvalLog === path.join(vb9, 'skill_approvals.jsonl') && p9.cwd === r9 && fs.existsSync(p9.packsDir) && fs.existsSync(p9.scaleFile), JSON.stringify(p9));
    const out9 = []; const c9 = wp.createController(Object.assign({ post: m => out9.push(m), run, skillsMod: spy, skillOpt: { home: home7 }, approver: () => '시험자' }, o9));
    c9.state.cur = 4; c9.state.visited = [1, 2, 4];
    const opt9 =await c9.handle({ type: 'wiz:popup', field: 'fe' }); const pop9 = out9.filter(m => m.type === 'wiz:popup').pop();
    chk('opts 팩 폴더의 팩이 4번 FE 목록에 보임', !!pop9 && JSON.stringify(pop9).includes('fe9'), JSON.stringify(pop9 || opt9 || null).slice(0, 300));
    c9.state.cur = 7; await c9.handle({ type: 'skill:approve', name: 'sk-a' });
    const lg9 = path.join(vb9, 'skill_approvals.jsonl');
    chk('opts 승인 기록 = 프로젝트 루트 .vibe/skill_approvals.jsonl 1줄', fs.existsSync(lg9) && fs.readFileSync(lg9, 'utf8').trim().split('\n').length === 1);
    // 2026-12-14 개선안 20261204225233_SELF: 환경설정 스킬 표 승인 기록 = 맥락(paths())의 vibeDir. 표를 연 채 프로젝트를 바꾸면 바꾼 프로젝트에 남음
    const vbA = path.join(tmp, 'PA', '.vibe'); const vbB = path.join(tmp, 'PB', 'vibe2'); let curP = { root: path.join(tmp, 'PA'), vibeDir: vbA };
    const cp9 = wp.createSkillPanelController({ ctx: () => curP, skillsMod: spy, skillOpt: { home: home7, packsDir: pk7 }, approver: () => '시험자' });
    const lines9 = d => { try { return fs.readFileSync(path.join(d, 'skill_approvals.jsonl'), 'utf8').trim().split('\n').length; } catch { return 0; } };
    await cp9.handle({ type: 'skill:approve', name: 'sk-c' }); const nA = [lines9(vbA), lines9(vbB)];
    curP = { root: path.join(tmp, 'PB'), vibeDir: vbB }; await cp9.handle({ type: 'skill:approve', name: 'sk-c' });
    chk('환경설정 승인 기록 = 지금 프로젝트 vibeDir 1줄, 전환 뒤 바꾼 프로젝트 1줄', nA.join() === '1,0' && lines9(vbA) === 1 && lines9(vbB) === 1, JSON.stringify([nA, lines9(vbA), lines9(vbB)]));
    const m9 = path.join(tmp, 'cwd_mod.js'); fs.writeFileSync(m9, 'exports.cwd = () => process.cwd();');
    const cw9 = await wp.runChild(m9, 'cwd', [], 20000, r9);
    chk('하위 실행 위치 = 넘긴 루트', typeof cw9 === 'string' && path.resolve(cw9).toLowerCase() === path.resolve(r9).toLowerCase(), JSON.stringify(cw9));
    // 2026-12-13 개선안 20261204212627_SELF: 4-1 제안 기능표 = 프로젝트 루트 tools/catalog/components.json. 없으면 초안
    const tp9 = require(path.join(dir, 'vm-tobe-propose.js')); const prop0 = tp9.propose; const got9 = [];
    tp9.propose = (inp, op) => { got9.push(op.catalog); return prop0(inp, op); };
    try {
      const go9 = async () => { const c = wp.createController(Object.assign({ post: () => { }, run, home: home7 }, o9)); c.state.cur = 4; c.state.visited = [1, 2, 4]; c.state.input.domain = 'SCM'; await c.handle({ type: 'wiz:next' }); return c.state.tobe.prop; };
      const a9 = await go9();
      const cat9 = { kinds: [{ key: 'grid', candidates: [{ name: 'Zed Grid', license: 'MIT', pack: 'zed-grid', features: { virtualRows: { support: '지원', status: '미확인' } } }] }] };
      fs.writeFileSync(p9.catalogFile, JSON.stringify(cat9));
      const b9 = await go9();
      const zed = r => r.excluded.some(x => /zed-grid/.test(x.id));
      chk('4-1 기능표 = components.json 내용, 파일 없으면 초안', got9.length === 2 && got9[0] === null && JSON.stringify(got9[1]) === JSON.stringify(cat9) && a9.plans.length === 3 && zed(b9) && !zed(a9), JSON.stringify(got9.map(x => !!x)));
    } finally { tp9.propose = prop0; }
    const extSrc = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
    chk('extension newProject = wp.open(ctx, wizardOpts(wp)), 팩 폴더 = vibe-ctx packsDirOf(paths())', /wp\.open\(ctx, wizardOpts\(wp\)\)/.test(extSrc) && /packsDirOf\(p\)/.test(extSrc) && /wp\.projectOpts\(\{ root: p\.root, packsDir, vibeDir: p\.vibeDir \}\)/.test(extSrc));

    if (disposed) disposed();
  } catch (e) { chk('예외 없음', false, e.stack); }
  finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { } }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL');
  process.exit(ok ? 0 : 1);
})();
