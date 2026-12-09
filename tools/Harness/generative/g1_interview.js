// G1 요구 인터뷰 모듈(개선안 20261208230516_SELF, 2026-12-08)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.3 생성 입력 표(240~250줄), 3.9.6 G1 행(286줄 '빈 입력 0')
//   입력 = <루트>/vibe/project.json 의 generative 칸(없으면 같은 키의 최상위 칸)
//   출력 = <루트>/vibe/gen/g1_input.json, <루트>/<paths.doc 또는 Doc>/gen_decisions.md
//   게이트 = 빈 입력 0, 값 오류 0. 하나라도 있으면 실패(CLI 종료 코드 1)
//   사용: node g1_interview.js <프로젝트 루트> [--json] · node g1_interview.js --selftest
//   마법사 입력 검사(tools/VibeManager/vm-wizard-model.js validate)는 형식만 봄. 질문 문구, 결정 목록, 게이트는 이 모듈이 맡음
'use strict';
const fs = require('fs');
const path = require('path');

// 3.9.3 표 순서. 키는 vm-wizard-model.js GENERATIVE_INPUTS 와 같음(t_gen_flow.js 가 대조)
const QUESTIONS = [
  { key: 'domain', label: '업무 분야', question: '만들 시스템의 업무 분야는 무엇입니까?', examples: 'MES, ERP(영업·구매·재고·회계), SCM, WMS, HR·급여, QMS, CRM', impact: '도메인 팩 선택(모듈, 엔터티, 프로세스, 화면 패턴)' },
  { key: 'industry', label: '세부 업종', question: '세부 업종(KSIC 분류)은 무엇입니까?', examples: '금속가공, 전자부품, 식품, 의약품', impact: '업종 변형(추적 단위, 공정 유형, 품질 체계, 규제)' },
  { key: 'scale', label: '규모 등급', question: '규모 등급은 무엇입니까?', examples: 'S 소규모, M 중소, L 중견, E 엔터프라이즈', impact: 'DB 구조, 권한, 이력, 화면 구성, 성능 대책', values: ['S', 'M', 'L', 'E'] },
  { key: 'tenancy', label: '운영 형태', question: '운영 형태는 무엇입니까?', examples: 'single 단일 회사, multi 다중 회사·사업장, saas 멀티테넌트', impact: '키 구조(회사·사업장 칸), 데이터 분리 방식', values: ['single', 'multi', 'saas'] },
  { key: 'modules', label: '모듈 선택', question: '도메인 팩 모듈 중 만들 모듈을 고르십시오.', examples: '도메인 팩 modules.csv 목록', impact: '범위 원장', list: true },
  { key: 'langCurrency', label: '언어·통화', question: '언어와 통화 범위는 무엇입니까?', examples: '한국어만, 다국어 n개, 다통화', impact: '다국어 테이블, 통화 칸' },
  { key: 'regulation', label: '규제', question: '따라야 할 규제를 고르십시오. 없으면 없음을 고릅니다.', examples: 'GMP, IATF16949, HACCP, ISO13485, 없음', impact: '전자서명, 감사 이력, 변경 통제', list: true },
  { key: 'tobeTech', label: 'TO-BE 기술', question: 'TO-BE 기술 팩은 무엇입니까?', examples: '3.2절 TO-BE 축 팩', impact: '생성 템플릿' },
];

const isEmpty = v => v === undefined || v === null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.filter(x => !isEmpty(x)).length);

// project.json 에서 답 모으기: generative 칸 우선, 없으면 최상위 같은 키
function collect(project) {
  const p = project || {};
  const g = (p.generative && typeof p.generative === 'object') ? p.generative : {};
  const answers = {};
  for (const q of QUESTIONS) answers[q.key] = g[q.key] !== undefined ? g[q.key] : p[q.key];
  return answers;
}

// 게이트: 빈 입력, 값 오류
function check(answers, opts) {
  const a = answers || {}; const o = opts || {};
  const empty = []; const bad = []; const items = [];
  for (const q of QUESTIONS) {
    const v = a[q.key];
    const vals = (o.values && o.values[q.key]) || q.values || null;
    let state = 'ok'; let why = '';
    if (isEmpty(v)) { state = 'empty'; why = '빈 입력'; empty.push(q.key); }
    else if (q.list && !Array.isArray(v)) { state = 'bad'; why = '목록 아님'; bad.push({ key: q.key, why }); }
    else if (!q.list && typeof v !== 'string') { state = 'bad'; why = '문자열 아님'; bad.push({ key: q.key, why }); }
    else if (vals && !vals.includes(v)) { state = 'bad'; why = `${vals.join(', ')} 중 하나 아님`; bad.push({ key: q.key, why }); }
    items.push({ key: q.key, label: q.label, question: q.question, examples: q.examples, impact: q.impact, answer: v === undefined ? null : v, state, why });
  }
  return { gate: !empty.length && !bad.length, empty, bad, items };
}

const fmt = v => (v === null || v === undefined) ? '' : Array.isArray(v) ? v.join(', ') : String(v);
const cell = s => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const STATE_TEXT = { ok: '확정', empty: '빈 입력, 답 필요', bad: '값 오류' };

function decisionsMd(res, meta) {
  const m = meta || {};
  const L = [
    `# 생성 결정 목록 G1 요구 인터뷰${m.id ? ' ' + m.id : ''}`, '',
    `- 생성 시각 ${m.at || ''}`,
    `- 입력 ${m.src || 'vibe/project.json'}`,
    `- 게이트 ${res.gate ? '통과' : '실패'}, 빈 입력 ${res.empty.length}건, 값 오류 ${res.bad.length}건`, '',
    '| 번호 | 입력 | 질문 | 값의 예 | 답 | 영향 | 상태 |',
    '|---|---|---|---|---|---|---|',
  ];
  res.items.forEach((it, i) => {
    const st = it.state === 'bad' ? `${STATE_TEXT.bad}(${it.why})` : STATE_TEXT[it.state];
    L.push(`| ${i + 1} | ${cell(it.label)} | ${cell(it.question)} | ${cell(it.examples)} | ${cell(fmt(it.answer))} | ${cell(it.impact)} | ${cell(st)} |`);
  });
  if (!res.gate) {
    L.push('', '## 답이 필요한 입력');
    for (const it of res.items.filter(x => x.state !== 'ok')) L.push(`- ${it.label}(${it.key}): ${it.state === 'empty' ? '빈 입력' : it.why}`);
  }
  L.push('');
  return L.join('\n');
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = JSON.parse(fs.readFileSync(pj, 'utf8').replace(/^﻿/, ''));
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  const answers = collect(project);
  const res = check(answers, o);
  const at = o.at || new Date().toISOString();
  const docDir = (project.paths && project.paths.doc) || 'Doc';
  const inputRel = path.join('vibe', 'gen', 'g1_input.json');
  const decRel = path.join(docDir, 'gen_decisions.md');
  const out = { step: 'G1', id: project.id || '', at, gate: res.gate, empty: res.empty, bad: res.bad, answers, items: res.items };
  fs.mkdirSync(path.join(r, 'vibe', 'gen'), { recursive: true });
  fs.writeFileSync(path.join(r, inputRel), JSON.stringify(out, null, 2) + '\n', 'utf8');
  fs.mkdirSync(path.dirname(path.join(r, decRel)), { recursive: true });
  fs.writeFileSync(path.join(r, decRel), decisionsMd(res, { id: project.id, at, src: 'vibe/project.json' }), 'utf8');
  return Object.assign({ inputFile: inputRel.replace(/\\/g, '/'), decisionsFile: decRel.replace(/\\/g, '/') }, out);
}

function selftest() {
  const os = require('os');
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const full = { domain: 'MES', industry: '금속가공', scale: 'S', tenancy: 'single', modules: ['생산'], langCurrency: '한국어만', regulation: ['없음'], tobeTech: 'react18' };
  ok(check(full).gate, 'S1 다 채움 = 통과');
  const r1 = check(Object.assign({}, full, { industry: '' }));
  ok(!r1.gate && r1.empty.join() === 'industry', 'S2 빈 입력 1개 = 실패');
  const r2 = check(Object.assign({}, full, { scale: 'X' }));
  ok(!r2.gate && r2.bad.length === 1, 'S3 규모 등급 값 오류 = 실패');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'g1st_'));
  try {
    fs.mkdirSync(path.join(tmp, 'vibe'));
    fs.writeFileSync(path.join(tmp, 'vibe', 'project.json'), JSON.stringify({ id: 'ST', kind: 'generative', generative: full }));
    const rr = run(tmp);
    ok(rr.gate && fs.existsSync(path.join(tmp, 'vibe', 'gen', 'g1_input.json')) && fs.existsSync(path.join(tmp, 'Doc', 'gen_decisions.md')), 'S4 파일 2개 생성');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const root = args.find(a => !a.startsWith('--'));
  if (!root) { console.error('사용: node g1_interview.js <프로젝트 루트> [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root);
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else {
      console.log(`G1 게이트 ${res.gate ? '통과' : '실패'} · 빈 입력 ${res.empty.length}건${res.empty.length ? ' (' + res.empty.join(', ') + ')' : ''} · 값 오류 ${res.bad.length}건`);
      console.log(`출력 ${res.inputFile}, ${res.decisionsFile}`);
    }
    process.exit(res.gate ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { QUESTIONS, collect, check, decisionsMd, run, selftest };
