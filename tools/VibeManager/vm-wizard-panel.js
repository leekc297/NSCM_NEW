// vm-wizard-panel.js : 프로젝트 생성 마법사 화면 1 (VM 멀티 프로젝트 P6, 개선안 20261204194549_SELF, 2026-12-04)
//   플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 5.2절. 이 화면 = 1 기본, 2 종류, 3 AS-IS, 5 개발 방식, 6 상속 미리보기, 8 생성, 9 점검.
//   4 TO-BE 는 화면 2 에서 하위 6화면으로 바꿈. 7 스킬은 화면 3 에서 스킬 표로 바꿈(아래 20261204194551_SELF)
//   단계 모델 = vm-wizard-model.js(steps, validate, scanAsis, inheritPreview). 생성, 점검 = vm-project-create.js(plan, apply, summary, check)
//   입력 = 창 안 POPUP(직접 입력 + 목록, 10_RULES_KEEP A-18). VS Code 상단 입력 상자를 쓰지 않음
//   종류별 단계 건너뜀 = wm.steps(kind). 신규(greenfield, generative)와 유지보수(전환 겸함 아님)는 3번이 단계 목록에 없음
//   8번은 생성 전에 파일 계획(새로 씀, 건너뜀, 차이)을 보여 주고 '생성' 단추로만 씀. 있는 파일은 덮지 않음(pc.apply 'wx')
//   오래 걸리는 일(3번 소스 폴더 훑기 30초 상한, 9번 점검 selftest 120초)은 자식 node 프로세스에서 돌려 확장 호스트를 막지 않음(runChild)
//   createController(opts) = VS Code API 없는 상태 기계. 시험(test/t_wizard_panel.js)이 메시지를 직접 넣고 받음
//   open(context, opts) = 웹뷰 패널. 확장 명령 vibeManager.newProject(extension.js newProject)가 열고, 생성 뒤 목록 추가와 전환은 afterProjectCreate
//   2026-12-04 개선안 20261204194550_SELF(마법사 화면 2): 4번 TO-BE 하위 6화면(플랜 3.11.4 0~5, 결정 D25)
//     0 필요 기능 체크박스(업무 분야 기본값, 필수·선택) → 1 안 카드 3(vm-tobe-propose.propose, 권장안 기본) → 2 항목별 라디오 + 직접 입력('팩 없음')
//     → 3 조합 경고(확정 막지 않음) → 4 계층 미리보기(layout, TO-BE RULE 목록) → 5 확정
//     TO-BE 소스 폴더가 있으면 '소스 분석'(vm-tobe-analyze, 자식 프로세스 60초)으로 읽은 값을 먼저 채움(출처 '분석')
//     확정 값은 4번 칸(FE, 그리드, BE, DB, 폴더 계층)에 넣고, 8번 생성 때 project.json tobe 와 vm-tobe-propose.commit 결과 파일을 씀
//   2026-12-04 개선안 20261204194551_SELF(마법사 화면 3): 7번 스킬 표(플랜 5.2-7, 5.4). 원천 = vm-skills.table(고른 팩 + project.json skills)
//     열 = 스킬, 필요(필수, 권장), 상태(설치됨, 없음), 설치 위치, 판, 단계, 선언. 없음 행 = '후보 보기'(vm-skills.candidates, 로컬 목록만)와 '설치 승인'
//     '설치 승인'을 누를 때마다 승인 기록 1줄(.vibe/skill_approvals.jsonl)을 남기고 그때만 vm-skills.install 을 부름. 내려받기 함수(run)를 넘기지 않아 계획만 돌려받음
//     같은 표를 환경설정에서 봄 = openSkills(workbench.js '／' 메뉴 '스킬 표', VMU, VMA 공통)
//   2026-12-05 개선안 20261205162007_SELF(20261204212629_SELF 와 같음): 설계 문서를 받는 신규(greenfield) 4-0 필요 기능 기본값
//     = 요구 원장 screens.csv 의 화면 패턴별 화면 수(플랜 3.11.7-1). 패턴 → 기능 = vm-tobe-propose.needsFromSpec
//     screens.csv 위치 = 2번 '요구 원천 문서 폴더'(specDir) 바로 아래. specDir 값이 .csv 파일이면 그 파일
//     원장 기능은 켬. 쓰는 화면 수가 필수 기준 이상이면 필수. 업무 분야 필수 기능과 겹치면 켬, 필수. 파일이 없으면 업무 분야 기본값만
//   2026-12-09 개선안 20261208230530_SELF: 2번 AI 생성 업무 분야 목록에 도메인 팩 유무, 모듈 선택지 = 도메인 팩 modules.csv(wm.domainModules)
//     모듈 칸이 비었으면 고른 규모 등급의 기본 포함 모듈을 POPUP 값으로 미리 채움
//   2026-12-13 개선안 20261204212628_SELF: 4-1 제안 후보에 같은 PC 다른 프로젝트 설정(플랜 3.11.3 원천 2, projectStacks) 포함
//   2026-12-13 개선안 20261204212627_SELF: 4-1 제안과 8번 구성 원장의 컴포넌트 기능표 = tools/catalog/components.json(catalogFile). 파일이 없거나 JSON 이 아니면 제안 엔진 초안
//   2026-12-13 개선안 20261209012512_SELF: 2번 업무 분야를 바꾸면 새 도메인 팩 모듈 목록에 없는 모듈 값을 빼고 안내 문구 표시(pruneModules)
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const wm = require('./vm-wizard-model');
const pc = require('./vm-project-create');
const tp = require('./vm-tobe-propose');
const ta = require('./vm-tobe-analyze');
const vsk = require('./vm-skills');

const CHILD_TIMEOUT = { scan: 40000, check: 300000, analyze: 60000 };

// 2번 종류별 입력 칸(모델 validate 와 같은 키)
const KIND_FIELDS = {
  conversion: [],
  greenfield: [{ key: 'specDir', label: '요구 원천 문서 폴더' }],
  generative: wm.GENERATIVE_INPUTS.map(g => ({ key: g.key, label: g.label, list: !!g.list })),
  maintenance: [{ key: 'techPack', label: '기술 팩' }, { key: 'maintSrc', label: '소스 폴더' }, { key: 'srcMode', label: '소스 관리 방식' },
    { key: 'buildTool', label: '빌드 도구 위치' }, { key: 'alsoConversion', label: '전환 겸함' }],
};
const STEP6_FIELDS = [{ key: 'exclude', label: '뺄 항목', list: true }, { key: 'include', label: '넣을 항목', list: true }];
const STEP9_FIELDS = [{ key: 'checkScreen', label: '파서 시험 화면 ID' }];
const LIST_KEYS = new Set([].concat(KIND_FIELDS.generative, STEP6_FIELDS).filter(f => f.list).map(f => f.key));
// 4번 칸 → 팩 축 폴더
const AXIS_OF = { asisLang: 'asis-lang', asisDb: 'asis-db', fe: 'tobe-fe', grid: 'tobe-grid', be: 'tobe-be', db: 'tobe-db', devMode: 'dev-mode' };
// 4번 하위 화면(플랜 3.11.4 0~5)과 화면마다 보이는 칸
const TOBE_SUBS = ['필요 기능', '안 고르기', '항목별 조정', '조합 검사', '계층 미리보기', '확정'];
const TOBE_SUB_FIELDS = { 0: ['tobeSrc'], 5: ['layers'] };
const TOBE_KEY_LABEL = { fe: 'FE', grid: '그리드', be: 'BE', db: 'DB', logic: '로직 위치', dataAccess: '데이터 접근', feTemplate: '화면 템플릿' };
const TOBE_SRC_TEXT = { analysis: '분석', proposal: '제안 선택', manual: '직접 입력' };
// 소스 분석 결과(vm-tobe-analyze) → 제안 항목 키
const ANALYSIS_KEY = { fe: ['fe', 'framework'], grid: ['fe', 'grid'], be: ['be', 'framework'], db: ['db', 'kind'], dataAccess: ['be', 'dataAccess'] };

// 7번 스킬 표
const NEED_TEXT = { required: '필수', recommended: '권장' };

const str = v => (v == null ? '' : String(v).trim());

// 2026-12-04 개선안 20261204224305_SELF: 설치 폴더(~/.vscode/extensions/...)에서 열면 __dirname 기준 팩, 기능표, 승인 기록, 하위 실행 위치가 프로젝트 밖을 가리킴
//   extension.js 가 고른 프로젝트 루트로 projectOpts 를 만들어 넘기고, 마법사는 opts 를 먼저 씀
//   2026-12-13 개선안 20261204215108_SELF: opts 가 없으면 맥락 해석기(wm.basePaths, vibe-ctx resolve)의 저장소 루트 기준
/** 프로젝트 루트 기준 마법사 경로. p = { root, packsDir(vibe-ctx packsDirOf), vibeDir }. root 없으면 빈 객체 */
function projectOpts(p) {
  const q = p || {}; const root = str(q.root); if (!root) return {};
  const packsDir = str(q.packsDir) || path.join(root, 'tools', 'packs');
  return { root, packsDir, scaleFile: path.join(path.dirname(packsDir), 'catalog', 'scale_profiles.json'), catalogFile: path.join(path.dirname(packsDir), 'catalog', 'components.json'), approvalLog: path.join(str(q.vibeDir) || path.join(root, '.vibe'), 'skill_approvals.jsonl') };
}
/** 마법사가 쓰는 경로(opts 우선, 없으면 맥락 해석기의 저장소 루트 기준) */
function pathsOf(opts) {
  const o = opts || {}; const b = wm.basePaths(); const d = projectOpts(b); const root = str(o.root) || b.root;
  const packsDir = o.packsDir || b.packsDir;
  return { root, packsDir, scaleFile: o.scaleFile || b.scaleFile, catalogFile: o.catalogFile || path.join(path.dirname(packsDir), 'catalog', 'components.json'), approvalLog: o.approvalLog || d.approvalLog, cwd: root };
}
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return null; } };
const packFolders = (packsDir, axis) => { try { return fs.readdirSync(path.join(packsDir, axis), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort(); } catch { return []; } };

// project.json packs 키 → 제안 항목 키
const PACK_ITEM = { tobeFe: 'fe', tobeGrid: 'grid', tobeBe: 'be', tobeDb: 'db' };
/**
 * 같은 PC 프로젝트 목록(~/.vibe-manager/projects.json) → 제안 후보(vm-tobe-propose opts.projects)
 *   항목 값 = project.json tobe.axes, 없는 항목은 packs. 컴포넌트 = vibe/tobe_stack.json patterns
 *   뺌: 루트 폴더 없음, 만들 프로젝트(같은 id 또는 루트), TO-BE 값 없음, 검증된 팩 조합과 값이 같음
 *   id 앞에 'project:' 를 붙여 팩 조합 id(NSCM, SAMWON)와 겹치지 않게 함
 * @param {{home?:string, id?:string, root?:string}} q home = 시험용 홈 폴더
 * @returns {{projects:object[], warnings:string[]}}
 */
function projectStacks(q) {
  const o = q || {}; const norm = p => path.resolve(p).toLowerCase();
  const reg = require('./vm-projects').list({ home: o.home }); const projects = []; const warnings = reg.warnings.slice();
  for (const p of reg.projects) {
    if (p.missing || (str(o.id) && str(p.id) === str(o.id)) || (str(o.root) && norm(p.root) === norm(str(o.root)))) continue;
    const pj = require('./vibe-ctx').loadProject(p.root); if (!pj) continue;
    if (pj.error) { warnings.push(`프로젝트 ${p.id} 설정 읽기 오류, 후보에서 뺌: ${pj.file} ${pj.error}`); continue; }
    const d = pj.data || {}; const items = {};
    for (const [k, to] of Object.entries(PACK_ITEM)) { const v = str((d.packs || {})[k]); if (v) items[to] = v; }
    const axes = (d.tobe && d.tobe.axes) || {};
    for (const k of tp.KEYS) { const v = str(axes[k] && axes[k].value); if (v) items[k] = v; }
    if (!Object.keys(items).length) continue;
    const stack = readJson(path.join(p.root, 'vibe', 'tobe_stack.json')) || {};
    const components = [...new Set([].concat(items.grid || [], ...(Array.isArray(stack.patterns) ? stack.patterns : []).map(x => (x && x.components) || [])))];
    if (tp.PACK_STACKS.some(s => Object.keys(items).every(k => s.items[k] === items[k]) && components.every(c => s.components.includes(c)))) continue;
    const c = { id: `project:${p.id}`, name: `프로젝트 ${str(d.name) || str(p.name) || p.id}`, items, components, why: `같은 PC 프로젝트 ${p.id} 설정` };
    if (str(d.scale)) c.scale = [str(d.scale)];
    if (str(d.tenancy)) c.tenancy = [str(d.tenancy)];
    projects.push(c);
  }
  return { projects, warnings };
}

// 자식 node 프로세스에서 모듈 함수 1개 실행(JSON 인자 → JSON 결과). 시간 제한 넘으면 끊고 오류
function runChild(modFile, fn, args, timeoutMs, cwd) {
  const cp = require('./proc-registry').cp('vm-wizard-panel');
  return new Promise(resolve => {
    const code = `const m=require(${JSON.stringify(modFile)});Promise.resolve(m[${JSON.stringify(fn)}](...${JSON.stringify(args)})).then(r=>process.stdout.write('\\nRESULT '+JSON.stringify(r)+'\\n'),e=>process.stdout.write('\\nRESULT '+JSON.stringify({__error:e.message})+'\\n'))`;
    let out = ''; let done = false; let ch;
    const end = r => { if (done) return; done = true; clearTimeout(tm); resolve(r); };
    try { ch = cp.spawn(process.execPath, ['-e', code], { windowsHide: true, cwd: cwd || wm.basePaths().root }); } catch (e) { return resolve({ __error: e.code || e.message }); }
    const tm = setTimeout(() => { try { ch.kill(); } catch { } end({ __error: `시간 제한 ${Math.round(timeoutMs / 1000)}초 초과` }); }, timeoutMs);
    ch.stdout.setEncoding('utf8'); ch.stdout.on('data', d => { if (out.length < 32 * 1024 * 1024) out += d; });
    if (ch.stderr) ch.stderr.on('data', () => { });
    ch.on('error', e => end({ __error: e.code || e.message }));
    ch.on('close', c => {
      const line = out.split(/\r?\n/).reverse().find(l => l.startsWith('RESULT '));
      if (!line) return end({ __error: `결과 줄 없음(종료 코드 ${c})` });
      try { end(JSON.parse(line.slice(7))); } catch (e) { end({ __error: `결과 읽기 오류 ${e.message}` }); }
    });
  });
}

/**
 * 스킬 표 상태(마법사 7번, 환경설정 스킬 표 공용)
 * @param o { skillsMod(vm-skills 대신 쓸 모듈, 시험용), skillOpt({ home, packs, packsDir }), approvalLog, recordApproval(rec), approver() }
 * view(ctx) = 화면 값. handle(msg, ctx) = 'skill:cand', 'skill:approve' 처리. 처리했으면 true
 * install 은 'skill:approve' 에서만 부름(누르지 않으면 0회)
 */
function createSkillCtl(o) {
  const c = o || {};
  const mod = c.skillsMod || vsk;
  const sopt = Object.assign({}, c.skillOpt);
  const s = { cands: {}, approvals: [] };
  // 2026-12-14 개선안 20261204225233_SELF: approvalLog 가 없으면 승인할 때 받은 맥락(workbench paths())의 vibeDir 에 기록. 표를 연 채 프로젝트를 바꿔도 지금 프로젝트에 남음
  const logFileOf = ctx => c.approvalLog || projectOpts(ctx).approvalLog || pathsOf().approvalLog;
  const record = typeof c.recordApproval === 'function' ? c.recordApproval
    : (rec, ctx) => { try { const logFile = logFileOf(ctx); fs.mkdirSync(path.dirname(logFile), { recursive: true }); fs.appendFileSync(logFile, JSON.stringify(rec) + '\n', 'utf8'); } catch (e) { rec.logError = e.code || e.message; } };
  const approver = typeof c.approver === 'function' ? c.approver : () => { try { return os.userInfo().username || '사용자'; } catch { return '사용자'; } };

  function view(ctx) {
    let t;
    try { t = mod.table(ctx || {}, sopt); } catch (e) { return { ok: false, errors: [`스킬 표 읽기 오류 ${e.message}`], rows: [], counts: { need: 0, installed: 0, missing: 0 }, installed: 0, drafts: [], approvals: s.approvals.slice(-50) }; }
    return {
      ok: true, errors: [], counts: t.counts, installed: t.installed.length,
      dirs: t.dirs.map(d => `${d.where} ${d.dir}`),
      rows: t.rows.map(r => ({
        name: r.name, need: NEED_TEXT[r.need] || r.need, status: r.status, where: r.places.map(x => x.where).join(', '), version: r.version,
        steps: r.steps.join(', '), from: r.from.map(f => (f.kind === 'pack' ? `팩 ${f.axis}/${f.pack}` : 'project.json')).join(', '),
        cands: s.cands[r.name] || null,
      })),
      drafts: t.drafts.map(d => d.title),
      approvals: s.approvals.slice(-50),
    };
  }
  function handle(m, ctx) {
    const name = str(m && m.name);
    if (m.type === 'skill:cand') {
      if (!name) return true;
      try {
        const list = mod.candidates(name, Object.assign({ ctx: ctx || {} }, sopt));
        s.cands[name] = list.length ? list.slice(0, 30).map(x => `${x.name} (${x.source}${x.description ? ', ' + x.description : ''})`) : ['후보 없음'];
      } catch (e) { s.cands[name] = [`후보 읽기 오류 ${e.message}`]; }
      return true;
    }
    if (m.type === 'skill:approve') {
      if (!name) return true;
      const approval = { approvedBy: approver(), at: new Date().toISOString() };
      let r;
      try { r = mod.install(name, approval, {}); } catch (e) { r = { ok: false, reason: e.message }; }
      const rec = { name, approvedBy: approval.approvedBy, at: approval.at, ok: !!r.ok, planned: !!r.planned, reason: r.reason || '' };
      s.approvals.push(rec); record(rec, ctx);
      return true;
    }
    return false;
  }
  return { view, handle, state: s };
}

/**
 * 마법사 상태 기계. handle(msg) 가 받은 메시지를 처리하고 post 로 화면에 보냄
 * @param {{post:function, root?:string, packsDir?:string, scaleFile?:string, approvalLog?:string, scaleProfiles?:object, inheritOpt?:object, checkOpt?:object, run?:function}} opts
 *   run(kind, args) = 오래 걸리는 일 실행기('scan' | 'check'). 기본 = 자식 node 프로세스
 */
function createController(opts) {
  const o = opts || {};
  const post = typeof o.post === 'function' ? o.post : () => { };
  // 개선안 20261213182247_SELF: TO-BE 확정한 사람 = OS 로그인 이름(시험은 o.committer 로 바꿈)
  const committer = typeof o.committer === 'function' ? o.committer : () => { try { return os.userInfo().username || ''; } catch { return ''; } };
  const pp = pathsOf(o);
  const packsDir = pp.packsDir;
  const scaleProfiles = o.scaleProfiles !== undefined ? o.scaleProfiles : readJson(pp.scaleFile);
  const catalog = readJson(pp.catalogFile);
  const run = o.run || ((kind, args) => kind === 'scan'
    ? runChild(path.join(__dirname, 'vm-wizard-model.js'), 'scanAsis', args, CHILD_TIMEOUT.scan, pp.cwd)
    : kind === 'analyze' ? runChild(path.join(__dirname, 'vm-tobe-analyze.js'), 'analyze', args, CHILD_TIMEOUT.analyze, pp.cwd)
      : runChild(path.join(__dirname, 'vm-project-create.js'), 'check', args, CHILD_TIMEOUT.check, pp.cwd));
  const newTobe = () => ({ sub: 0, needs: null, spec: null, analysis: null, prop: null, plan: '', items: {}, src: {}, result: null });
  const st = { cur: 1, input: {}, visited: [1], errors: [], note: '', busy: '', scan: null, preview: null, plan: null, created: null, check: null, tobe: newTobe() };

  // 7번 스킬 표: 팩 폴더는 마법사와 같은 곳
  const sk = createSkillCtl({ skillsMod: o.skillsMod, skillOpt: Object.assign({ packsDir }, o.skillOpt), approvalLog: pp.approvalLog, recordApproval: o.recordApproval, approver: o.approver });
  st.skill = sk.state;
  // 고른 팩(planInput packs, 빈 값 뺌) + 새 프로젝트라 project.json skills 없음
  const skillCtx = () => {
    const pk = planInput().packs; const packs = {};
    for (const k of Object.keys(pk)) if (pk[k]) packs[k] = pk[k];
    return { root: str(st.input.root), project: { packs, skills: {} } };
  };

  const kindOf = () => (wm.KINDS.includes(st.input.kind) ? st.input.kind : 'conversion');
  const stepList = () => wm.steps(kindOf(), { alsoConversion: st.input.alsoConversion === true });
  const ctx = () => ({ kind: st.input.kind, alsoConversion: st.input.alsoConversion === true, scaleProfiles });

  function fieldsOf(n) {
    const base = (wm.STEPS.find(s => s.n === n) || { fields: [] }).fields.map(f => ({ ...f }));
    if (n === 2) return base.concat(KIND_FIELDS[st.input.kind] || []);
    if (n === 6) return STEP6_FIELDS.map(f => ({ ...f }));
    if (n === 9) return st.input.kind === 'conversion' ? STEP9_FIELDS.map(f => ({ ...f })) : [];
    if (n === 4) return [{ key: 'tobeSrc', label: 'TO-BE 소스 폴더' }].concat(base);
    return base;
  }
  const show = v => (Array.isArray(v) ? v.join(', ') : v === true ? '예' : v === false ? '아니오' : str(v));

  // 목록 선택 값. 빈 배열 = 직접 입력만
  function optionsOf(key) {
    const lab = (v, l, note) => ({ value: v, label: l || v, note: note || '' });
    if (key === 'kind') return wm.KINDS.map(k => lab(k, wm.KIND_LABEL[k]));
    if (key === 'srcMode') return wm.SRC_MODES.map(k => lab(k, wm.SRC_MODE_LABEL[k]));
    if (key === 'devMode' && st.cur === 5) return wm.DEV_MODES.map(k => lab(k));
    if (key === 'workMode') return [lab('DB_ONLY', 'DB MODE', 'FE, BE 직접 수정 안 함'), lab('DB_FE', 'UI/DB MODE', 'FE, BE 직접 수정')];
    if (key === 'alsoConversion') return [lab('예'), lab('아니오')];
    if (key === 'techPack') return [].concat(...['asis-lang', 'tobe-fe', 'tobe-be'].map(a => packFolders(packsDir, a))).map(n => lab(n));
    if (key === 'scale' || key === 'tenancy') {
      const vals = key === 'scale' ? scaleValues() : (wm.GENERATIVE_INPUTS.find(g => g.key === key).values || []);
      return vals.map(v => lab(v));
    }
    // 2026-12-09 개선안 20261208230530_SELF: 업무 분야 = 팩 유무, 모듈 = 도메인 팩 modules.csv 모듈과 등급 기본 포함
    if (key === 'domain') return wm.domainChoices(scaleProfiles, packsDir).map(d => lab(d.value, d.value, d.pack ? `도메인 팩 있음(${d.pack})` : '도메인 팩 없음, 모듈 직접 입력'));
    if (key === 'modules') {
      const dm = wm.domainModules(st.input.domain, { packsDir }); const g = str(st.input.scale);
      return dm.modules.map(m => lab(m.id, `${m.name} (${m.id})`, `화면 ${m.screens}개, ` + (g && m.grade[g]
        ? `${g} 등급 ${m.defaultIn.includes(g) ? '기본 포함' : '기본 제외'}(필수 ${m.grade[g].필수}, 선택 ${m.grade[g].선택}, 제외 ${m.grade[g].제외})`
        : `기본 포함 등급 ${m.defaultIn.join(', ') || '없음'}`)));
    }
    if (key === 'asisLang') {
      const have = new Set(packFolders(packsDir, 'asis-lang'));
      const rec = st.scan && st.scan.recommend;
      const list = wm.ASIS_PACKS.map(p => lab(p.name, p.label, (have.has(p.name) ? '팩 있음' : '팩 없음') + (rec === p.name ? ', 훑기 추천' : '')));
      return rec ? list.sort((a, b) => (b.value === rec) - (a.value === rec)) : list;
    }
    if (AXIS_OF[key]) return packFolders(packsDir, AXIS_OF[key]).map(n => lab(n, n, '팩 있음'));
    return [];
  }
  function scaleValues() {
    const p = scaleProfiles && (scaleProfiles.profiles || scaleProfiles.scales || scaleProfiles.grades);
    if (Array.isArray(p)) { const ids = p.map(x => (x && (x.id || x.key || x.grade)) || x).filter(x => typeof x === 'string'); if (ids.length) return ids; }
    if (p && typeof p === 'object' && Object.keys(p).length) return Object.keys(p);
    return wm.GENERATIVE_INPUTS.find(g => g.key === 'scale').values;
  }

  function packNames() {
    const i = st.input;
    return [i.asisLang, i.asisDb, i.fe, i.grid, i.be, i.db, i.devMode].map(str).filter(Boolean);
  }
  function planInput() {
    const i = st.input; const kind = kindOf();
    const p = {
      root: str(i.root), id: str(i.id), name: str(i.name), kind,
      packs: { tobeFe: str(i.fe), tobeGrid: str(i.grid), tobeBe: str(i.be), tobeDb: str(i.db), devMode: str(i.devMode) },
      paths: {}, screenId: str(i.screenIdRule),
    };
    if (wm.hasAsis(kind, { alsoConversion: i.alsoConversion === true })) { p.packs.asisLang = str(i.asisLang); p.packs.asisDb = str(i.asisDb); p.paths.asisSrc = str(i.asisSrc); }
    if (kind === 'maintenance') { p.packs.maint = str(i.techPack); p.paths.maintSrc = str(i.maintSrc); }
    if (kind === 'greenfield') p.paths.spec = str(i.specDir);
    // AI 생성 입력 8개 전부(GENERATIVE_INPUTS). 목록 입력은 배열 그대로. project.json generative 칸으로 감(개선안 20261209030110_SELF)
    if (kind === 'generative') for (const g of wm.GENERATIVE_INPUTS) p[g.key] = g.list ? (Array.isArray(i[g.key]) ? i[g.key].map(str).filter(Boolean) : str(i[g.key]).split(/[,\n]/).map(str).filter(Boolean)) : str(i[g.key]);
    if (st.preview && st.preview.inherit) p.inherit = st.preview.inherit;
    // 4번 확정 값. 생성 계획이 project.json tobe 로 넣음(개선안 20261204212625_SELF)
    const r = st.tobe.result; if (r) p.tobe = { plan: r.plan, at: r.at, axes: r.axes };
    return p;
  }

  function computePreview() {
    try {
      const r = wm.inheritPreview(packNames(), kindOf(), Object.assign({ root: pp.root }, o.inheritOpt, { exclude: st.input.exclude || [], include: st.input.include || [] }));
      st.preview = r.counts ? { ok: r.ok, errors: r.errors, counts: r.counts, byPack: r.byPack, inherit: r.inherit,
        dropProject: r.dropped.project.slice(0, 200).map(x => `${x.key} ${x.title || ''}`.trim()),
        dropPack: r.dropped.pack.slice(0, 200).map(x => `${x.key} ${x.title || ''}`.trim()),
        spec: r.spec ? { draft: r.spec.draft.length, notTarget: r.spec.notTarget.length, none: r.spec.none.length,
          list: r.spec.draft.concat(r.spec.notTarget).slice(0, 200).map(x => `${x.key} → ${x.specFile || ''} ${x.state || ''}`.trim()) } : null }
        : { ok: false, errors: r.errors || ['미리보기 결과 없음'] };
    } catch (e) { st.preview = { ok: false, errors: [e.message] }; }
  }
  // 8번 계획 표 project.json 줄의 tobe 표시
  function tobeText(t) {
    if (!t) return '';
    const ks = t.keys.map(k => (k === 'plan' ? '고른 안' : TOBE_KEY_LABEL[k] || k)).join(', ');
    return t.state === '넣음' ? `tobe 넣음(${ks})` : t.state === '없음' ? `있는 파일에 tobe 없음(확정 값 ${ks})` : t.state === '다름' ? `tobe 다른 항목 ${ks}` : `tobe ${t.state}`;
  }
  function computePlan() {
    try {
      const pl = pc.plan(planInput());
      st.plan = { ok: true, root: pl.root, counts: pl.counts, summary: pc.summary(pl),
        items: pl.items.map(x => ({ rel: x.rel, action: x.action, diff: [x.diff ? (x.diff.error ? `읽기 오류 ${x.diff.error}` : `${x.diff.firstDiffLine}줄부터 다름(있는 파일 ${x.diff.haveLines}줄, 만들 내용 ${x.diff.genLines}줄)`) : '', tobeText(x.tobe)].filter(Boolean).join(', ') })),
        dirs: pl.dirs.map(d => ({ rel: d.rel, exists: d.exists })) };
      return pl;
    } catch (e) { st.plan = { ok: false, errors: [e.message] }; return null; }
  }

  // 4번 TO-BE 하위 화면 ------------------------------------------------------
  // 설계 문서를 받는 신규만 요구 원장 screens.csv 를 읽음. 다른 종류, specDir 빈 값 = null
  function specNeeds() {
    if (kindOf() !== 'greenfield') return null;
    const d = str(st.input.specDir); if (!d) return null;
    const file = /\.csv$/i.test(d) ? d : path.join(d, 'screens.csv');
    if (!fs.existsSync(file)) return { file, found: false };
    try { return Object.assign({ file, found: true }, tp.needsFromSpec(file)); } catch (e) { return { file, found: true, error: e.message }; }
  }
  // 0 필요 기능: 기능 전체를 체크박스로. 업무 분야(2번 domain) 기능은 켬, 필수는 도메인 팩 needs.json 구분. 요구 원장 기능은 켬, 필수 기준 이상이면 필수
  //   등급, 운영 형태, 고른 모듈, 팩 폴더를 넘김. 업무 분야 팩이 없으면 종전 상수(켬, 필수)(개선안 20261209011614_SELF)
  function tobeNeeds() {
    const t = st.tobe;
    if (!t.needs) {
      const i = st.input;
      const dom = new Map(tp.needsFor(i.domain, { scale: str(i.scale), tenancy: str(i.tenancy), modules: Array.isArray(i.modules) ? i.modules : [], packsDir: path.join(packsDir, 'domain') }).map(x => [x.id, x.required]));
      const sp = specNeeds();
      t.spec = sp ? { file: sp.file, found: sp.found, error: sp.error || '', total: sp.total || 0, requiredMin: sp.requiredMin || 0, noPattern: sp.noPattern || 0,
        patterns: sp.patterns || [], unknown: sp.unknown || [], needs: (sp.needs || []).length } : null;
      const sm = new Map(((sp && sp.needs) || []).map(n => [n.id, n]));
      t.needs = Object.keys(tp.FEATURES).map(id => {
        const s = sm.get(id);
        return { id, label: tp.FEATURES[id], on: dom.has(id) || !!s, required: !!dom.get(id) || !!(s && s.required), screens: s ? s.screens : 0, why: s ? s.why : '' };
      });
    }
    return t.needs;
  }
  const needsOn = () => tobeNeeds().filter(x => x.on).map(x => ({ id: x.id, required: x.required }));
  // 1 안 3개. 고른 안이 새 결과에 없으면 권장안으로 바꿈
  function tobePropose() {
    const t = st.tobe;
    if (!t.prop) {
      try {
        const ps = projectStacks({ home: o.home, id: st.input.id, root: st.input.root });
        // 2026-12-16 개선안 20261216123739_SELF: 소스 분석 값(toFixed 결과)을 fixed 로 넘겨 분석 값과 다른 팩 후보를 뺌
        const fixed = t.analysis && t.analysis.ok && t.analysis.fixed && Object.keys(t.analysis.fixed).length ? t.analysis.fixed : undefined;
        t.prop = tp.propose({ needs: needsOn(), scale: str(st.input.scale) || undefined, tenancy: str(st.input.tenancy) || undefined, fixed }, Object.assign({ projects: ps.projects, catalog }, o.proposeOpt));
        if (ps.warnings.length) t.prop.errors = ps.warnings;
      }
      catch (e) { t.prop = { plans: [], excluded: [], devOnly: [], errors: [e.message] }; }
      if (!t.prop.plans.some(p => p.id === t.plan)) { const rec = t.prop.plans.find(p => p.recommended); applyPlan(rec ? rec.id : ''); }
    }
    return t.prop;
  }
  // 분석 값이나 TO-BE 소스가 바뀌면 안을 다시 만듦. 고른 안이 새 결과에 있으면 그대로, 없으면 권장안
  function reproposeAfterAnalysis() {
    const t = st.tobe; const keep = t.plan; t.prop = null; tobePropose();
    if (t.prop.plans.some(p => p.id === keep)) applyPlan(keep);
  }
  function applyAnalysis() {
    const t = st.tobe; const a = t.analysis;
    if (a && a.values) for (const [k, v] of Object.entries(a.values)) { t.items[k] = v; t.src[k] = 'analysis'; }
  }
  // 안을 고르면 항목 값을 그 안 값으로 다시 채움. 분석 값은 그 위에 다시 씀
  function applyPlan(id) {
    const t = st.tobe; const p = ((t.prop && t.prop.plans) || []).find(x => x.id === id);
    t.plan = p ? p.id : ''; t.items = {}; t.src = {}; t.result = null;
    if (p) for (const k of tp.KEYS) if (p.items[k]) { t.items[k] = p.items[k]; t.src[k] = 'proposal'; }
    applyAnalysis();
  }
  function packText(k, v, manual) {
    if (!v) return '';
    if (manual) return '팩 없음';
    return AXIS_OF[k] ? (packFolders(packsDir, AXIS_OF[k]).includes(v) ? '팩 있음' : '팩 없음') : '';
  }
  // 2 항목별 라디오 후보: 분석 값 + 안 3개의 값(중복 하나로)
  function tobeCandidates(k) {
    const t = st.tobe; const out = [];
    const add = (v, from) => { if (!v) return; let c = out.find(x => x.value === v); if (!c) { c = { value: v, from: [] }; out.push(c); } c.from.push(from); };
    if (t.analysis && t.analysis.values) add(t.analysis.values[k], '분석');
    ((t.prop && t.prop.plans) || []).forEach(p => add(p.items[k], `안 ${p.rank}`));
    return out.map(c => Object.assign(c, { pack: packText(k, c.value, false) }));
  }
  // 후보에 없는 값 = 직접 입력(출처 '직접 입력', '팩 없음')
  function setTobeItem(k, raw) {
    const t = st.tobe; const v = str(raw); t.result = null;
    if (!v) { delete t.items[k]; delete t.src[k]; return; }
    t.items[k] = v;
    const a = t.analysis && t.analysis.values && t.analysis.values[k];
    t.src[k] = a === v ? 'analysis' : (tobeCandidates(k).some(c => c.value === v) ? 'proposal' : 'manual');
  }
  function ruleTitles(items, lay) {
    const r = tp.KEYS.filter(k => items[k]).map(k => `TO-BE ${TOBE_KEY_LABEL[k]} = ${items[k]}`);
    if (lay.fe) r.push(`FE 계층 의존 방향 ${lay.fe.text}`);
    if (lay.be) r.push(`BE 호출 방향 ${lay.be.text}`);
    return r.concat(lay.forbid.map(f => f.text));
  }
  function tobeView() {
    const t = st.tobe; const sub = t.sub;
    if (sub >= 1) tobePropose(); // 안을 먼저 만들어야 고른 안(권장안 기본)이 정해짐
    const v = { sub, subs: TOBE_SUBS, plan: t.plan, result: t.result,
      analysis: t.analysis ? { ok: t.analysis.ok, errors: t.analysis.errors || [], present: t.analysis.present || null, values: t.analysis.values || {}, unread: t.analysis.unread || 0 } : null };
    if (sub === 0) { v.needs = tobeNeeds(); v.domain = str(st.input.domain); v.spec = t.spec; }
    if (sub >= 1) {
      const pr = tobePropose();
      v.errors = pr.errors || []; v.short = pr.short || ''; v.excluded = (pr.excluded || []).length;
      v.planCount = (pr.plans || []).length; v.noPack = (pr.noPack || []).map(n => `${TOBE_KEY_LABEL[n.item] || n.item} ${n.key} ${n.value}`);
      v.devOnly = (pr.devOnly || []).map(x => x.label);
      if (sub === 1) v.plans = pr.plans.map(p => ({ id: p.id, rank: p.rank, recommended: p.recommended, name: p.name, reasons: p.reasons, pack: p.pack, paid: p.paid,
        coverage: p.coverage.text, unmet: p.coverage.unmet.map(u => u.label + (u.fix.type === 'dev' ? '(직접 개발)' : '(추가 컴포넌트 후보)')),
        items: tp.KEYS.filter(k => p.items[k]).map(k => `${TOBE_KEY_LABEL[k]} ${p.items[k]}`) }));
    }
    if (sub === 2 || sub === 5) v.items = tp.KEYS.map(k => ({ key: k, label: TOBE_KEY_LABEL[k], value: t.items[k] || '', src: t.src[k] || '', srcText: TOBE_SRC_TEXT[t.src[k]] || '',
      pack: packText(k, t.items[k], t.src[k] === 'manual'), options: sub === 2 ? tobeCandidates(k) : [] }));
    v.warnings = tp.check(t.items).warnings.map(w => ({ text: w.text, reason: w.reason }));
    if (sub === 4) {
      const lay = tp.layout(t.items);
      v.layout = { fe: lay.fe ? { text: lay.fe.text, dirs: lay.fe.dirs } : null, be: lay.be ? { text: lay.be.text, dirs: lay.be.dirs } : null };
      v.rules = ruleTitles(t.items, lay);
    }
    // 경고 수와 관계없이 항목 값이 1개 이상이면 확정할 수 있음(3.11.4-3)
    v.canCommit = Object.keys(t.items).length > 0;
    return v;
  }
  function tobeCommit() {
    const t = st.tobe;
    if (!Object.keys(t.items).length) { st.errors = [{ field: '', code: 'empty', msg: '확정 안 함: 항목 값 없음' }]; return; }
    const at = new Date().toISOString(); const lay = tp.layout(t.items);
    const axes = {};
    for (const k of Object.keys(t.items)) { const s = t.src[k] || 'manual'; axes[k] = { value: t.items[k], src: s, srcText: TOBE_SRC_TEXT[s] }; }
    const warn = tp.check(t.items).warnings.length;
    t.result = { ok: true, plan: t.plan, at, axes, warnings: warn };
    for (const k of ['fe', 'grid', 'be', 'db']) if (t.items[k]) st.input[k] = t.items[k];
    if (!str(st.input.layers)) st.input.layers = [lay.fe && `FE ${lay.fe.text}`, lay.be && `BE ${lay.be.text}`].filter(Boolean).join(', ');
    st.errors = []; st.note = `TO-BE 확정. 맞지 않는 조합 경고 ${warn}건`;
  }
  // 8번 생성 뒤: commit 으로 구성 원장, TO-BE RULE 초안, 폴더 틀을 씀(있는 파일은 덮지 않음). project.json tobe 는 생성 계획(planInput tobe)이 넣음
  //   projectJson 문구 = commit 뒤 c.added 에 vibe/project.json 이 있으면 '있는 파일에 tobe 더함', 생성 때 썼으면 'tobe 넣음', 나머지 '있는 파일이라 고치지 않음'
  function writeTobe(root, res) {
    const t = st.tobe; const r = t.result;
    try {
      const plans = (t.prop && t.prop.plans) || [];
      const src = {}; for (const k of Object.keys(r.axes)) src[k] = r.axes[k].src;
      const c = tp.commit(root, { plan: plans.find(p => p.id === r.plan) || r.plan, items: t.items, src, plans, needs: needsOn(), at: r.at, by: committer() }, { catalog: (o.proposeOpt && o.proposeOpt.catalog) || catalog });
      const pj = (c.added || []).includes('vibe/project.json') ? '있는 파일에 tobe 더함' : (res.written || []).includes('vibe/project.json') ? 'tobe 넣음' : '있는 파일이라 고치지 않음';
      return { ok: true, projectJson: pj, written: c.written, same: c.same, diffs: c.diffs.map(d => `${d.path} ${d.what}`), rules: c.rules };
    } catch (e) { return { ok: false, errors: [e.message] }; }
  }

  function view() {
    const list = stepList(); const n = st.cur; const def = wm.STEPS.find(s => s.n === n);
    return {
      type: 'wiz:state', cur: n, title: def.title, kind: st.input.kind || '', kindLabel: wm.KIND_LABEL[st.input.kind] || '',
      steps: list.map(s => ({ n: s.n, title: s.title, visited: st.visited.includes(s.n) })),
      skipped: wm.STEPS.filter(s => !list.some(x => x.n === s.n)).map(s => s.n),
      fields: fieldsOf(n).filter(f => n !== 4 || (TOBE_SUB_FIELDS[st.tobe.sub] || []).includes(f.key)).map(f => ({ key: f.key, label: f.label, value: show(st.input[f.key]), list: !!f.list, hasOptions: optionsOf(f.key).length > 0 })),
      errors: st.errors, note: st.note, busy: st.busy,
      first: list[0].n === n, last: list[list.length - 1].n === n,
      scan: n === 3 ? st.scan : null, preview: n === 6 ? st.preview : null,
      plan: n === 8 ? st.plan : null, created: n === 8 ? st.created : null, check: n === 9 ? st.check : null,
      tobe: n === 4 ? tobeView() : null,
      skills: n === 7 ? sk.view(skillCtx()) : null,
    };
  }
  const send = () => post(view());

  function enter(n) {
    st.cur = n; st.errors = []; st.note = '';
    if (!st.visited.includes(n)) st.visited.push(n);
    if (n === 6) computePreview();
    if (n === 8) computePlan();
  }

  // 업무 분야를 다른 값으로 바꾼 뒤: 새 도메인 팩 모듈 목록에 없는 모듈 값을 뺌. 팩이 없으면 목록이 비어 값을 다 뺌(개선안 20261209012512_SELF)
  function pruneModules() {
    const i = st.input; const have = Array.isArray(i.modules) ? i.modules : [];
    const ids = new Set(wm.domainModules(i.domain, { packsDir }).modules.map(x => x.id));
    const out = have.filter(x => !ids.has(x));
    if (out.length) i.modules = have.filter(x => ids.has(x));
    st.note = out.length ? `업무 분야 변경(${i.domain || '입력 없음'}): 모듈 목록에 없는 값 ${out.length}개 뺌(${out.join(', ')}). 모듈 선택 칸에서 다시 고름` : '';
  }

  function setField(key, raw) {
    if (String(key).startsWith('tobe.')) { setTobeItem(String(key).slice(5), raw); return; }
    const i = st.input; const before = i.kind; const beforeAlso = i.alsoConversion;
    let v = raw;
    if (LIST_KEYS.has(key)) v = Array.isArray(raw) ? raw.map(str).filter(Boolean) : str(raw).split(/[,\n]/).map(str).filter(Boolean);
    else if (key === 'alsoConversion') v = raw === true || str(raw) === '예' || str(raw) === 'true';
    else v = str(raw);
    const beforeDomain = str(i.domain);
    i[key] = v;
    if (key === 'domain' && beforeDomain && v !== beforeDomain) pruneModules();
    // 종류, 전환 겸함이 바뀌면 단계 목록이 바뀜. 2번 뒤 단계 방문 기록과 계산 결과를 지움
    if ((key === 'kind' && v !== before) || (key === 'alsoConversion' && v !== beforeAlso)) {
      st.visited = st.visited.filter(x => x <= 2); st.preview = null; st.plan = null; st.created = null; st.check = null;
    }
    if (key === 'asisSrc') st.scan = null;
    // 종류, 업무 분야, 요구 원천 문서 폴더, 규모, 운영 형태, 모듈이 바뀌면 필요 기능 기본값이 바뀜
    if (key === 'kind' && v !== before) st.tobe = newTobe();
    if (['domain', 'specDir', 'scale', 'tenancy', 'modules'].includes(key)) { st.tobe.needs = null; st.tobe.spec = null; st.tobe.prop = null; }
    // ID, 루트가 바뀌면 후보에서 빼는 프로젝트(만들 프로젝트)가 바뀜
    if (key === 'id' || key === 'root') st.tobe.prop = null;
    if (key === 'tobeSrc') { st.tobe.analysis = null; st.tobe.result = null; if (st.tobe.prop) reproposeAfterAnalysis(); }
    if (st.cur === 6 && (key === 'exclude' || key === 'include')) computePreview();
    st.errors = st.errors.filter(e => e.field !== key);
  }

  async function handle(msg) {
    const m = msg || {}; const list = stepList(); const idx = list.findIndex(s => s.n === st.cur);
    switch (m.type) {
      case 'wiz:init': return send();
      case 'wiz:set': setField(m.field, m.value); return send();
      case 'wiz:popup': {
        const tk = String(m.field || '').startsWith('tobe.') ? String(m.field).slice(5) : '';
        if (tk && st.cur === 4 && TOBE_KEY_LABEL[tk]) {
          return post({ type: 'wiz:popup', field: m.field, label: `${TOBE_KEY_LABEL[tk]} (목록에 없는 값은 직접 입력, 팩 없음)`, list: false, value: st.tobe.items[tk] || '',
            options: tobeCandidates(tk).map(c => ({ value: c.value, label: c.value, note: `${c.from.join(', ')}, ${c.pack || '팩 해당 없음'}` })) });
        }
        const f = fieldsOf(st.cur).find(x => x.key === m.field);
        if (!f) return post({ type: 'wiz:popup', field: m.field, error: `이 단계에 없는 칸: ${m.field}` });
        const opts = optionsOf(f.key);
        // 모듈 칸이 비었고 규모 등급이 있으면 그 등급 기본 포함 모듈을 미리 채움(개선안 20261208230530_SELF)
        let pv = show(st.input[f.key]);
        if (f.key === 'modules' && !pv && str(st.input.scale)) pv = wm.domainModules(st.input.domain, { packsDir }).modules.filter(x => x.defaultIn.includes(str(st.input.scale))).map(x => x.id).join(', ');
        return post({ type: 'wiz:popup', field: f.key, label: f.label + (f.key === 'modules' && !opts.length ? ' (도메인 팩 없음, 직접 입력)' : ''), list: !!f.list, value: pv, options: opts });
      }
      case 'wiz:next': {
        if (st.busy) return send();
        const r = wm.validate(st.cur, st.input, ctx());
        // 4번: 칸이 다 차지 않았으면 다음 = 다음 하위 화면. 5 확정 화면에서만 오류 표시
        if (!r.ok && st.cur === 4 && st.tobe.sub < TOBE_SUBS.length - 1) { st.tobe.sub++; st.errors = []; return send(); }
        if (!r.ok) { st.errors = r.errors; return send(); }
        if (r.derived && r.derived.srcMode && st.cur === 2) { st.input.srcModeUsed = r.derived.srcMode; st.note = r.derived.note || ''; }
        if (st.cur === 8 && !(st.created || (st.plan && st.plan.ok && st.plan.counts.new === 0))) {
          st.errors = [{ field: '', code: 'empty', msg: '생성 안 함: 생성 단추를 누른 뒤 다음으로 감' }]; return send();
        }
        if (idx < 0 || idx >= list.length - 1) return send();
        enter(list[idx + 1].n); return send();
      }
      case 'wiz:back': {
        if (idx > 0) enter(list[idx - 1].n);
        return send();
      }
      case 'wiz:goto': {
        const n = Number(m.n);
        if (list.some(s => s.n === n) && st.visited.includes(n)) enter(n);
        else st.note = `${n}번은 아직 가지 않은 단계라 이동 안 함`;
        return send();
      }
      case 'wiz:scan': {
        if (st.cur !== 3 || st.busy) return send();
        const dir = str(st.input.asisSrc);
        if (!dir) { st.errors = [{ field: 'asisSrc', code: 'empty', msg: '소스 폴더 입력 없음' }]; return send(); }
        st.busy = '소스 폴더 훑는 중'; send();
        const r = await run('scan', [dir, { packsDir }]);
        st.busy = '';
        st.scan = r && r.__error ? { ok: false, errors: [r.__error] } : r;
        if (st.scan && st.scan.recommend && !str(st.input.asisLang)) st.note = `추천 팩 ${st.scan.recommend}. 언어·UI 칸에서 고름`;
        return send();
      }
      case 'wiz:create': {
        if (st.cur !== 8 || st.busy) return send();
        const pl = computePlan();
        if (!pl) return send();
        try { const res = pc.apply(pl); st.created = { ok: true, written: res.written, skipped: res.skipped, raced: res.raced, dirsMade: res.dirsMade, summary: pc.summary(pl, res) };
          if (st.tobe.result) st.created.tobe = writeTobe(pl.root, res); }
        catch (e) { st.created = { ok: false, errors: [e.message] }; }
        return send();
      }
      case 'wiz:tobeSub': {
        const n = Number(m.sub);
        if (st.cur === 4 && n >= 0 && n < TOBE_SUBS.length) { st.tobe.sub = n; st.errors = []; }
        return send();
      }
      case 'wiz:tobeNeed': {
        const x = st.cur === 4 && tobeNeeds().find(y => y.id === m.id);
        if (x) {
          if (typeof m.on === 'boolean') { x.on = m.on; if (!m.on) x.required = false; }
          if (typeof m.required === 'boolean') { x.required = m.required; if (m.required) x.on = true; }
          st.tobe.prop = null; st.tobe.result = null;
        }
        return send();
      }
      case 'wiz:tobePlan': {
        if (st.cur === 4) { tobePropose(); applyPlan(str(m.id)); }
        return send();
      }
      case 'wiz:tobeAnalyze': {
        if (st.cur !== 4 || st.busy) return send();
        const dir = str(st.input.tobeSrc);
        if (!dir) { st.errors = [{ field: 'tobeSrc', code: 'empty', msg: 'TO-BE 소스 폴더 입력 없음' }]; return send(); }
        st.busy = 'TO-BE 소스 분석 중(60초 상한)'; send();
        const r = await run('analyze', [dir, {}, {}]);
        st.busy = '';
        if (!r || r.__error) st.tobe.analysis = { ok: false, errors: [r ? r.__error : '결과 없음'] };
        else {
          const values = {};
          for (const [k, [layer, item]] of Object.entries(ANALYSIS_KEY)) { const it = r.layers && r.layers[layer] && r.layers[layer][item]; if (it && it.display) values[k] = it.display; }
          st.tobe.analysis = { ok: true, present: r.present || null, values, fixed: ta.toFixed(r), unread: (r.unread || []).length };
          st.note = `TO-BE 소스 분석: 읽은 항목 ${Object.keys(values).length}개(${Object.keys(values).map(k => TOBE_KEY_LABEL[k]).join(', ') || '없음'}). 출처 '분석'으로 먼저 채움`;
        }
        if (st.tobe.prop) reproposeAfterAnalysis(); else applyAnalysis();
        st.tobe.result = null;
        return send();
      }
      case 'wiz:tobeCommit': {
        if (st.cur === 4) tobeCommit();
        return send();
      }
      case 'skill:cand':
      case 'skill:approve': {
        if (st.cur === 7) sk.handle(m, skillCtx());
        return send();
      }
      case 'wiz:check': {
        if (st.cur !== 9 || st.busy) return send();
        st.busy = '점검 중(팩 selftest 팩마다 120초 상한)'; send();
        const r = await run('check', [str(st.input.root), Object.assign({ screen: str(st.input.checkScreen), packsDir, repoRoot: pp.root }, o.checkOpt)]);
        st.busy = '';
        st.check = r && r.__error ? { ok: false, errors: [r.__error] } : Object.assign({ ok: true }, r);
        return send();
      }
      default: return undefined;
    }
  }
  return { handle, state: st, view, optionsOf, planInput, skillCtx };
}

// 웹뷰 스킬 표 그리기(마법사 7번, 환경설정 스킬 표 공용). el, errs, lines, table, send 를 쓰는 화면에 넣음
const SKILL_JS = `function skillTable(b,k){errs(b,k.errors);if(!k.ok)return;
 b.appendChild(el('div','note','필요 '+k.counts.need+'개, 설치됨 '+k.counts.installed+'개, 없음 '+k.counts.missing+'개. 설치 폴더의 스킬 '+k.installed+'개'));
 if(k.dirs)b.appendChild(lines('설치 폴더',k.dirs));
 if(!k.rows.length)b.appendChild(el('div','note','고른 팩과 project.json 에 선언된 스킬 없음'));
 else{const t=el('table');t.id='skillRows';const h=el('tr');['스킬','필요','상태','설치 위치','판','단계','선언',''].forEach(x=>h.appendChild(el('th','',x)));t.appendChild(h);
  k.rows.forEach(r=>{const tr=el('tr');[r.name,r.need,r.status,r.where,r.version,r.steps,r.from].forEach(x=>tr.appendChild(el('td','',x)));const a=el('td');
   if(r.status==='없음'){const c=el('button','sec','후보 보기');c.onclick=()=>send({type:'skill:cand',name:r.name});a.appendChild(c);
    const y=el('button','act','설치 승인');y.title='누를 때마다 승인 기록 1줄. 외부 내려받기는 매번 승인';y.onclick=()=>send({type:'skill:approve',name:r.name});a.appendChild(y);
    if(r.cands)a.appendChild(lines('후보',r.cands));}
   tr.appendChild(a);t.appendChild(tr);});b.appendChild(t);}
 (k.drafts||[]).forEach(x=>b.appendChild(el('div','note',x)));
 if(k.approvals&&k.approvals.length)b.appendChild(table(['스킬','승인한 사람','승인 시각','처리'],k.approvals.map(a=>[a.name,a.approvedBy,a.at,a.ok?(a.planned?'승인 기록, 받기 대기':'받음'):'거부 '+a.reason])));}`;

/**
 * 환경설정 스킬 표 상태 기계. ctx = vibe-ctx resolve 결과(workbench paths())
 * 받는 메시지 'skill:init', 'skill:cand', 'skill:approve'. 보내는 메시지 { type: 'skill:state', skills }
 */
function createSkillPanelController(opts) {
  const o = opts || {};
  const post = typeof o.post === 'function' ? o.post : () => { };
  const sk = createSkillCtl(o);
  const ctxOf = () => (typeof o.ctx === 'function' ? o.ctx() : o.ctx) || {};
  const send = () => post({ type: 'skill:state', skills: sk.view(ctxOf()) });
  async function handle(msg) {
    const m = msg || {};
    if (m.type === 'skill:init') return send();
    if (m.type === 'skill:cand' || m.type === 'skill:approve') { sk.handle(m, ctxOf()); return send(); }
    return undefined;
  }
  return { handle, state: sk.state, view: () => sk.view(ctxOf()) };
}

// 웹뷰 화면. 값은 전부 textContent 로 넣음(HTML 해석 안 함)
function html(nonce, csp) {
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${csp} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
body{font-family:var(--vscode-font-family);font-size:13px;color:var(--vscode-foreground);background:var(--vscode-editor-background);margin:0;padding:12px 16px}
.nav{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:12px}.nav button{border:1px solid var(--vscode-panel-border);background:transparent;color:inherit;padding:3px 8px;border-radius:3px;cursor:pointer}
.nav button.cur{background:var(--vscode-button-background);color:var(--vscode-button-foreground)}.nav button:disabled{opacity:.45;cursor:default}
h2{font-size:15px;margin:4px 0 10px}.row{display:flex;align-items:center;gap:8px;margin:6px 0}.row label{width:150px;flex:none}
.box{flex:1;min-height:22px;border:1px solid var(--vscode-input-border,#666);background:var(--vscode-input-background);padding:2px 6px;cursor:pointer;white-space:pre-wrap}
.box.empty{opacity:.6}.err{color:var(--vscode-errorForeground)}.note{opacity:.85;margin:6px 0}.foot{margin-top:14px;display:flex;gap:6px}
button.act{background:var(--vscode-button-background);color:var(--vscode-button-foreground);border:0;padding:4px 12px;cursor:pointer}
button.sec{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border:0;padding:4px 12px;cursor:pointer}
table{border-collapse:collapse;margin:6px 0}td,th{border:1px solid var(--vscode-panel-border);padding:2px 6px;text-align:left}
.pop{position:fixed;inset:0;background:rgba(0,0,0,.35);display:none;align-items:flex-start;justify-content:center;padding-top:60px}
.pop .in{background:var(--vscode-editorWidget-background);border:1px solid var(--vscode-panel-border);width:520px;max-height:70vh;overflow:auto;padding:10px}
.pop input{width:100%;box-sizing:border-box;padding:4px;background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,#666)}
.opt{padding:4px 6px;cursor:pointer;border-bottom:1px solid var(--vscode-panel-border)}.opt:hover{background:var(--vscode-list-hoverBackground)}.opt small{opacity:.7;margin-left:8px}
details{margin:6px 0}label.tb{display:block;margin:2px 0}.cards{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}
.card{flex:1;min-width:220px;border:1px solid var(--vscode-panel-border);padding:6px;cursor:pointer}.card.sel{border:2px solid var(--vscode-focusBorder)}.card small{display:block;opacity:.75}.card .ct{font-weight:600;margin-bottom:4px}
</style></head><body>
<div class="nav" id="nav"></div><h2 id="ttl"></h2><div id="body"></div><div class="foot" id="foot"></div>
<div class="pop" id="pop"><div class="in"><div id="pl"></div><input id="pv"><div id="pe" class="err"></div><div id="po"></div>
<div class="foot"><button class="act" id="pok">확인</button><button class="sec" id="pno">닫기</button></div></div></div>
<script nonce="${nonce}">
const vscode=acquireVsCodeApi();const $=id=>document.getElementById(id);let S=null,P=null;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
const send=m=>vscode.postMessage(m);
function table(head,rows){const t=el('table');const h=el('tr');head.forEach(x=>h.appendChild(el('th','',x)));t.appendChild(h);rows.forEach(r=>{const tr=el('tr');r.forEach(x=>tr.appendChild(el('td','',String(x))));t.appendChild(tr);});return t;}
function lines(title,arr){const d=el('details');d.appendChild(el('summary','',title+' '+arr.length+'건'));arr.forEach(x=>d.appendChild(el('div','',x)));return d;}
function errs(b,list){(list||[]).forEach(e=>b.appendChild(el('div','err',typeof e==='string'?e:e.msg)));}
function chk(label,on,fn){const l=el('label','tb');const c=el('input');c.type='checkbox';c.checked=!!on;c.onchange=()=>fn(c.checked);l.appendChild(c);l.appendChild(document.createTextNode(label));return l;}
${SKILL_JS}
function tobe(b,t){const sn=el('div','nav');t.subs.forEach((x,i)=>{const k=el('button',i===t.sub?'cur':'',i+' '+x);k.onclick=()=>send({type:'wiz:tobeSub',sub:i});sn.appendChild(k);});b.insertBefore(sn,b.firstChild);
 if(t.analysis){errs(b,t.analysis.errors);const v=t.analysis.values||{};if(t.analysis.ok)b.appendChild(el('div','note','소스 분석 값: '+(Object.keys(v).map(k=>k+' '+v[k]).join(', ')||'없음')+', 못 읽은 항목 '+t.analysis.unread+'개'));}
 errs(b,t.errors);if(t.short)b.appendChild(el('div','note',t.short));
 if(t.noPack&&t.noPack.length)b.appendChild(el('div','note','소스 분석 값에 맞는 팩 없음: '+t.noPack.join(', ')+'. 이 항목은 거르지 않음'));
 if(t.sub===1&&t.planCount===0){const z=el('div','note','만든 안 0개. 항목별 조정에서 값을 직접 고름');const zb=el('button','sec','항목별 조정으로 이동');zb.onclick=()=>send({type:'wiz:tobeSub',sub:2});z.appendChild(zb);b.appendChild(z);}
 if(t.sub===0){b.appendChild(el('div','note','업무 분야 '+(t.domain||'입력 없음')+'. 켜면 넣음, 필수를 끄면 선택 기능'));
  const sp=t.spec;if(sp){if(!sp.found)b.appendChild(el('div','note','요구 원장 화면 목록 없음 '+sp.file+'. 업무 분야 기본값만 씀'));else if(sp.error)errs(b,['요구 원장 읽기 오류 '+sp.error]);else{b.appendChild(el('div','note','요구 원장 '+sp.file+' 화면 '+sp.total+'개. 패턴별 화면 수 '+(sp.patterns.map(p=>p.pattern+' '+p.screens+'개').join(', ')||'없음')+'. 패턴 빈 화면 '+sp.noPattern+'개'+(sp.unknown.length?', 기능표에 없는 패턴 '+sp.unknown.map(p=>p.pattern+' '+p.screens+'개').join(', '):'')+'. 쓰는 화면 '+sp.requiredMin+'개 이상 기능은 필수'));}}
  const tb=el('table');const h=el('tr');['기능','넣음','필수'].forEach(x=>h.appendChild(el('th','',x)));tb.appendChild(h);
  t.needs.forEach(n=>{const tr=el('tr');const lc=el('td','',n.label+(n.screens?' (화면 '+n.screens+'개)':''));if(n.why)lc.title=n.why;tr.appendChild(lc);const a=el('td');a.appendChild(chk('',n.on,v=>send({type:'wiz:tobeNeed',id:n.id,on:v})));tr.appendChild(a);const r=el('td');r.appendChild(chk('',n.required,v=>send({type:'wiz:tobeNeed',id:n.id,required:v})));tr.appendChild(r);tb.appendChild(tr);});b.appendChild(tb);}
 if(t.sub===1){const w=el('div','cards');(t.plans||[]).forEach(p=>{const c=el('div','card'+(p.id===t.plan?' sel':''));c.appendChild(el('div','ct',p.rank+'. '+p.name+(p.recommended?' (권장)':'')));c.appendChild(el('div','','필요 기능 '+p.coverage+' 충족'));if(p.unmet.length)c.appendChild(el('div','','못 채운 기능: '+p.unmet.join(', ')));
  p.items.forEach(x=>c.appendChild(el('div','',x)));p.reasons.forEach(x=>c.appendChild(el('small','',x)));c.onclick=()=>send({type:'wiz:tobePlan',id:p.id});w.appendChild(c);});b.appendChild(w);
  if(t.excluded)b.appendChild(el('div','note','필수 기능, 운영 형태 조건으로 뺀 후보 '+t.excluded+'개'));if(t.devOnly&&t.devOnly.length)b.appendChild(el('div','note','컴포넌트 없는 기능(직접 개발): '+t.devOnly.join(', ')));}
 if(t.sub===2){(t.items||[]).forEach(it=>{const r=el('div','row');r.appendChild(el('label','',it.label));const g=el('div','box');
  it.options.forEach(o=>{const l=el('label','tb');const x=el('input');x.type='radio';x.name='r_'+it.key;x.checked=o.value===it.value;x.onchange=()=>send({type:'wiz:set',field:'tobe.'+it.key,value:o.value});l.appendChild(x);l.appendChild(document.createTextNode(o.value+' ('+o.from.join(', ')+(o.pack?', '+o.pack:'')+')'));g.appendChild(l);});
  const m=el('button','sec','직접 입력');m.onclick=()=>send({type:'wiz:popup',field:'tobe.'+it.key});g.appendChild(m);
  if(it.src==='manual')g.appendChild(el('small','',' 직접 입력 '+it.value+', '+it.pack));r.appendChild(g);b.appendChild(r);});}
 if(t.sub===3||t.sub===5){if(t.warnings.length)b.appendChild(table(['맞지 않는 조합','이유'],t.warnings.map(w=>[w.text,w.reason])));else b.appendChild(el('div','note','맞지 않는 조합 없음'));if(t.sub===3&&t.warnings.length)b.appendChild(el('div','note','경고가 있어도 확정할 수 있음'));}
 if(t.sub===4){const L=t.layout;if(L.fe)b.appendChild(lines('FE '+L.fe.text,L.fe.dirs));if(L.be)b.appendChild(lines('BE '+L.be.text,L.be.dirs));if(!L.fe&&!L.be)b.appendChild(el('div','note','FE, BE 값으로 정해지는 계층 없음'));b.appendChild(lines('생성될 TO-BE RULE',t.rules));}
 if(t.sub===5){b.appendChild(table(['항목','값','출처','팩'],(t.items||[]).filter(x=>x.value).map(x=>[x.label,x.value,x.srcText,x.pack])));if(t.result)b.appendChild(el('div','note','확정됨 '+t.result.at+'. 8번 생성 때 project.json tobe 와 구성 원장을 씀'));}}
function render(){const s=S;const nav=$('nav');nav.textContent='';
 s.steps.forEach(x=>{const b=el('button',x.n===s.cur?'cur':'',x.n+' '+x.title);b.disabled=!x.visited;b.onclick=()=>send({type:'wiz:goto',n:x.n});nav.appendChild(b);});
 $('ttl').textContent=s.cur+'. '+s.title+(s.kindLabel?' ('+s.kindLabel+')':'');
 const b=$('body');b.textContent='';
 if(s.skipped.length)b.appendChild(el('div','note','이 종류에서 건너뛰는 단계: '+s.skipped.join(', ')+'번'));
 s.fields.forEach(f=>{const r=el('div','row');r.appendChild(el('label','',f.label));const x=el('div','box'+(f.value?'':' empty'),f.value||(f.hasOptions?'눌러서 고르거나 입력':'눌러서 입력'));x.onclick=()=>send({type:'wiz:popup',field:f.key});r.appendChild(x);b.appendChild(r);});
 if(s.cur===7&&s.skills)skillTable(b,s.skills);
 if(s.note)b.appendChild(el('div','note',s.note));if(s.busy)b.appendChild(el('div','note',s.busy));
 errs(b,s.errors);
 if(s.cur===3){if(s.scan){if(s.scan.errors&&s.scan.errors.length)errs(b,s.scan.errors);if(s.scan.exts){b.appendChild(el('div','note','파일 '+s.scan.files+'개, '+Math.round((s.scan.elapsedMs||0)/100)/10+'초'+(s.scan.aborted?', '+s.scan.abortMsg:'')));b.appendChild(table(['확장자','파일 수'],s.scan.exts.slice(0,15).map(x=>[x.ext,x.count])));if(s.scan.packs.length)b.appendChild(table(['팩','상태','강한 확장자','약한 확장자','추천'],s.scan.packs.map(p=>[p.label,p.status,p.strong,p.weak,p.name===s.scan.recommend?'추천':''])));errs(b,s.scan.packs.filter(p=>p.name===s.scan.recommend&&!p.exists).map(p=>'팩 없음: 추천 팩 '+p.label+'('+p.name+') 폴더가 tools/packs/asis-lang 에 없음'));}}}
 if(s.cur===6&&s.preview){const p=s.preview;errs(b,p.errors);if(p.counts){const c=p.counts;b.appendChild(table(['구분','건수'],[['BASE',c.base],['BASE-TPL',c.baseTpl],['고른 팩의 룰',c.pack],['빠지는 NSCM 전용',c.dropProject],['팩 없어 빠짐',c.dropPack],['넣음',c.included],['뺌',c.excluded]]));
  b.appendChild(table(['팩','룰 수'],Object.keys(p.byPack||{}).map(k=>[k,p.byPack[k]])));b.appendChild(lines('빠지는 NSCM 전용',p.dropProject||[]));b.appendChild(lines('팩 없어 빠짐',p.dropPack||[]));
  if(p.spec){b.appendChild(el('div','note','요구 원장 판으로 바뀜 '+p.spec.draft+'건, 대상 아님 '+p.spec.notTarget+'건, 판 없음 '+p.spec.none+'건'));b.appendChild(lines('요구 원장 판 목록',p.spec.list));}}}
 if(s.cur===4&&s.tobe)tobe(b,s.tobe);
 if(s.cur===8&&s.created&&s.created.tobe){const t=s.created.tobe;errs(b,t.errors);if(t.ok)b.appendChild(el('div','note','TO-BE 결과: project.json '+t.projectJson+', 새로 씀 '+t.written.length+', 같음 '+t.same.length+', 차이 '+t.diffs.length+', TO-BE RULE 초안 '+t.rules+'건'));}
 if(s.cur===8&&s.plan){const p=s.plan;errs(b,p.errors);if(p.items){b.appendChild(el('div','note','루트 '+p.root+'. '+p.summary));b.appendChild(table(['파일','처리','차이'],p.items.map(x=>[x.rel,x.action==='new'?'새로 씀':'건너뜀',x.diff])));b.appendChild(table(['폴더','처리'],p.dirs.map(d=>[d.rel,d.exists?'있음':'새로 만듦'])));}}
 if(s.cur===8&&s.created){errs(b,s.created.errors);if(s.created.summary)b.appendChild(el('div','note','생성 결과: '+s.created.summary));}
 if(s.cur===9&&s.check){const c=s.check;errs(b,c.errors);if(c.summary){b.appendChild(el('div','note',c.summary));b.appendChild(table(['도구','상태','판'],(c.tools||[]).map(t=>[t.name,t.status,t.version||t.error||''])));b.appendChild(table(['축','팩','selftest','사유·결과'],(c.packs||[]).map(x=>[x.axis,x.name,x.selftest,x.reason||(x.code===0?'종료 코드 0':'종료 코드 '+x.code)])));b.appendChild(el('div','note','파서: '+c.parser.status+(c.parser.reason?' ('+c.parser.reason+')':'')+(c.build?', 빌드: '+c.build.status:'')+', DB: '+c.db.status));}}
 const ft=$('foot');ft.textContent='';
 if(!s.first){const x=el('button','sec','이전');x.onclick=()=>send({type:'wiz:back'});ft.appendChild(x);}
 if(s.cur===3){const x=el('button','sec','소스 폴더 훑기');x.onclick=()=>send({type:'wiz:scan'});ft.appendChild(x);}
 if(s.cur===4&&s.tobe&&s.tobe.sub===0){const x=el('button','sec','TO-BE 소스 분석');x.onclick=()=>send({type:'wiz:tobeAnalyze'});ft.appendChild(x);}
 if(s.cur===4&&s.tobe&&s.tobe.sub===5){const x=el('button','act','확정');x.id='tobeCommit';x.disabled=!s.tobe.canCommit;x.onclick=()=>send({type:'wiz:tobeCommit'});ft.appendChild(x);}
 if(s.cur===8){const x=el('button','act','생성');x.onclick=()=>send({type:'wiz:create'});ft.appendChild(x);}
 if(s.cur===9){const x=el('button','act','점검');x.onclick=()=>send({type:'wiz:check'});ft.appendChild(x);}
 if(!s.last){const x=el('button','act','다음');x.onclick=()=>send({type:'wiz:next'});ft.appendChild(x);}}
function popup(m){P=m;$('pe').textContent=m.error||'';$('pl').textContent=(m.label||m.field)+(m.list?' (여러 값은 쉼표로 나눔)':'');$('pv').value=m.value||'';
 const po=$('po');po.textContent='';(m.options||[]).forEach(o=>{const d=el('div','opt',o.label);if(o.label!==o.value)d.appendChild(el('small','',o.value));if(o.note)d.appendChild(el('small','',o.note));
 d.onclick=()=>{if(m.list){const v=$('pv').value.trim();$('pv').value=v?v+', '+o.value:o.value;}else{send({type:'wiz:set',field:m.field,value:o.value});close();}};po.appendChild(d);});
 $('pop').style.display='flex';$('pv').focus();}
function close(){$('pop').style.display='none';P=null;}
$('pok').onclick=()=>{if(P)send({type:'wiz:set',field:P.field,value:$('pv').value});close();};$('pno').onclick=close;
$('pv').addEventListener('keydown',e=>{if(e.key==='Enter'){$('pok').click();}else if(e.key==='Escape')close();});
window.addEventListener('message',e=>{const m=e.data||{};if(m.type==='wiz:state'){S=m;render();}else if(m.type==='wiz:popup')popup(m);});
send({type:'wiz:init'});
</script></body></html>`;
}

let panel = null;
/** 웹뷰 패널 열기. 이미 열려 있으면 앞으로 가져옴 */
function open(context, opts) {
  const vscode = require('vscode');
  if (panel) { panel.reveal(); return panel; }
  panel = vscode.window.createWebviewPanel('vibeManager.projectWizard', '새 프로젝트 만들기, VibeManager', vscode.ViewColumn.One, { enableScripts: true, retainContextWhenHidden: true });
  const nonce = require('crypto').randomBytes(16).toString('hex');
  const ctl = createController(Object.assign({}, opts, { post: m => { if (panel) panel.webview.postMessage(m); } }));
  panel.webview.html = require('./tiptheme').inject(html(nonce, panel.webview.cspSource || '')); // 2026-12-07 VM 전 창 공통(풍선 도움말, 빈 공간 더블클릭 스크롤)
  const sub = panel.webview.onDidReceiveMessage(m => Promise.resolve(ctl.handle(m)).catch(e => { if (panel) panel.webview.postMessage({ type: 'wiz:state', ...ctl.view(), errors: [{ field: '', code: 'error', msg: e.message }] }); }));
  panel.onDidDispose(() => { try { sub.dispose(); } catch { } panel = null; }, null, context && context.subscriptions);
  panel.__ctl = ctl;
  return panel;
}

// 환경설정 스킬 표 웹뷰. 값은 textContent 로 넣음
function skillsHtml(nonce, csp) {
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${csp} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
body{font-family:var(--vscode-font-family);font-size:13px;color:var(--vscode-foreground);background:var(--vscode-editor-background);margin:0;padding:12px 16px}
h2{font-size:15px;margin:4px 0 10px}.err{color:var(--vscode-errorForeground)}.note{opacity:.85;margin:6px 0}details{margin:6px 0}
button.act{background:var(--vscode-button-background);color:var(--vscode-button-foreground);border:0;padding:3px 10px;cursor:pointer;margin-left:4px}
button.sec{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border:0;padding:3px 10px;cursor:pointer}
table{border-collapse:collapse;margin:6px 0}td,th{border:1px solid var(--vscode-panel-border);padding:2px 6px;text-align:left}
</style></head><body><h2>스킬 표</h2><div class="foot"><button class="sec" id="rf">다시 읽기</button></div><div id="body"></div>
<script nonce="${nonce}">
const vscode=acquireVsCodeApi();const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
const send=m=>vscode.postMessage(m);
function table(head,rows){const t=el('table');const h=el('tr');head.forEach(x=>h.appendChild(el('th','',x)));t.appendChild(h);rows.forEach(r=>{const tr=el('tr');r.forEach(x=>tr.appendChild(el('td','',String(x))));t.appendChild(tr);});return t;}
function lines(title,arr){const d=el('details');d.appendChild(el('summary','',title+' '+arr.length+'건'));arr.forEach(x=>d.appendChild(el('div','',x)));return d;}
function errs(b,list){(list||[]).forEach(e=>b.appendChild(el('div','err',typeof e==='string'?e:e.msg)));}
${SKILL_JS}
$('rf').onclick=()=>send({type:'skill:init'});
window.addEventListener('message',e=>{const m=e.data||{};if(m.type==='skill:state'){const b=$('body');b.textContent='';skillTable(b,m.skills||{ok:false,errors:['값 없음']});}});
send({type:'skill:init'});
</script></body></html>`;
}

let skillPanel = null;
/** 환경설정 스킬 표 패널 열기. opts.ctx = vibe-ctx resolve 결과 또는 그 값을 돌려주는 함수. 이미 열려 있으면 앞으로 가져옴 */
function openSkills(context, opts) {
  const vscode = require('vscode');
  if (skillPanel) { skillPanel.reveal(); if (skillPanel.__ctl) skillPanel.__ctl.handle({ type: 'skill:init' }); return skillPanel; }
  skillPanel = vscode.window.createWebviewPanel('vibeManager.skillTable', '스킬 표, VibeManager', vscode.ViewColumn.One, { enableScripts: true, retainContextWhenHidden: true });
  const nonce = require('crypto').randomBytes(16).toString('hex');
  const ctl = createSkillPanelController(Object.assign({}, opts, { post: m => { if (skillPanel) skillPanel.webview.postMessage(m); } }));
  skillPanel.webview.html = require('./tiptheme').inject(skillsHtml(nonce, skillPanel.webview.cspSource || '')); // 2026-12-07 VM 전 창 공통
  const sub = skillPanel.webview.onDidReceiveMessage(m => Promise.resolve(ctl.handle(m)).catch(e => { if (skillPanel) skillPanel.webview.postMessage({ type: 'skill:state', skills: { ok: false, errors: [e.message] } }); }));
  skillPanel.onDidDispose(() => { try { sub.dispose(); } catch { } skillPanel = null; }, null, context && context.subscriptions);
  skillPanel.__ctl = ctl;
  return skillPanel;
}

module.exports = { createController, open, html, runChild, projectOpts, pathsOf, projectStacks,KIND_FIELDS, createSkillCtl, createSkillPanelController, skillsHtml, openSkills, SKILL_JS };
