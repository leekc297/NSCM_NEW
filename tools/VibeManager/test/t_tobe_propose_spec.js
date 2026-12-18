// 2026-12-05 개선안 20261205162006_SELF 시험: 요구 원장 screens.csv pattern 열 → 필요 기능(needsFromSpec) → propose 입력
//   표본 3화면(조회 그리드 1, 마스터-디테일 1, 계획 편집 + 조회 그리드 1) + 패턴 없는 화면, 모르는 패턴
//   사용: node test/t_tobe_propose_spec.js <VibeManager 폴더>
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const tp = require(path.join(dir, 'vm-tobe-propose'));

const CSV3 = '﻿screen_id,name,menu,auth_group,kind,pattern\r\n'
  + 'SC001,주문 조회,영업>주문,SALES,greenfield,조회 그리드\r\n'
  + 'SC002,주문 등록,영업>주문,SALES,greenfield,마스터-디테일\r\n'
  + 'SC003,"수요 계획, 주간",계획>수요,PLAN,greenfield,계획 편집;grid\r\n';

// 1) 표본 3화면: 패턴별 화면 수와 기능별 화면 수를 손으로 센 값과 대조
const s = tp.needsFromSpec(CSV3);
const pc = Object.fromEntries(s.patterns.map(p => [p.pattern, p.screens]));
chk('표본 3화면 화면 수', s.total === 3 && s.noPattern === 0, `total ${s.total}`);
chk('패턴별 화면 수(조회 그리드 2, 마스터-디테일 1, 계획 편집 1)', pc['조회 그리드'] === 2 && pc['마스터-디테일'] === 1 && pc['계획 편집'] === 1, JSON.stringify(pc));
const want = {};
for (const [n, c] of Object.entries(pc)) for (const f of tp.PATTERNS[n]) want[f] = (want[f] || 0) + c;
chk('필요 기능 수 0 초과', s.needs.length > 0, `${s.needs.length}개`);
chk('필요 기능 = 패턴 기능 합집합', s.needs.length === Object.keys(want).length && s.needs.every(n => want[n.id] === n.screens), s.needs.map(n => `${n.id}:${n.screens}`).join(','));
chk('필수 기준 = 3화면 20% 올림 1', s.requiredMin === 1 && s.needs.every(n => n.required), `requiredMin ${s.requiredMin}`);
chk('기능마다 근거(패턴, 화면 수)', s.needs.every(n => n.why && n.patterns.length > 0 && n.label), s.needs[0] && s.needs[0].why);

// 2) 필수 기준 바꾸면 쓰는 화면 2개 미만 기능은 선택
{
  const r = tp.needsFromSpec(CSV3, { requiredMin: 2 });
  const req = r.needs.filter(n => n.required).map(n => n.id).sort();
  const wantReq = Object.keys(want).filter(f => want[f] >= 2).sort();
  chk('requiredMin 2 = 2화면 이상 기능만 필수', req.join() === wantReq.join() && r.needs.some(n => !n.required), `필수 ${req.join(',')}`);
}

// 3) 경로 입력, 행 배열 입력 = CSV 글 입력과 같은 결과
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_tobe_spec_'));
  try {
    const f = path.join(tmp, 'screens.csv'); fs.writeFileSync(f, CSV3, 'utf8');
    const a = tp.needsFromSpec(f);
    chk('경로 입력 = CSV 글 입력', JSON.stringify(a) === JSON.stringify(s));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  const b = tp.needsFromSpec([{ pattern: '조회 그리드' }, { pattern: '마스터-디테일' }, { pattern: '계획 편집|grid' }]);
  chk('행 배열 입력 = CSV 글 입력', JSON.stringify(b.needs) === JSON.stringify(s.needs));
}

// 4) 패턴 없는 화면, 모르는 패턴은 기능으로 바꾸지 않고 따로 셈
{
  const r = tp.needsFromSpec([{ pattern: '조회 그리드' }, { pattern: '' }, { pattern: '지도' }, {}]);
  chk('패턴 없는 화면 noPattern 2', r.noPattern === 2, `noPattern ${r.noPattern}`);
  chk('모르는 패턴 unknown 기록', r.unknown.length === 1 && r.unknown[0].pattern === '지도' && r.unknown[0].screens === 1);
  chk('필요 기능 = 조회 그리드 기능만', r.needs.map(n => n.id).sort().join() === tp.PATTERNS['조회 그리드'].slice().sort().join());
  chk('빈 원장 = 필요 기능 0', tp.needsFromSpec('').needs.length === 0 && tp.needsFromSpec([]).total === 0);
}

// 5) 요구 원장 계약 옛 값 별칭(개선안 20261213092326_SELF): 조회 → 조회 그리드, 마스터디테일 → 마스터-디테일
{
  const r = tp.needsFromSpec([{ pattern: '조회' }, { pattern: '마스터디테일' }]);
  chk('옛 값 별칭 unknown 0', r.unknown.length === 0, JSON.stringify(r.unknown));
  chk('옛 값 별칭 patterns 2', r.patterns.length === 2, JSON.stringify(r.patterns));
}

// 6) 옛 값 조회저장 → 계획 편집, 팝업 → 기능 없는 팝업 패턴(개선안 20261216113800_SELF)
{
  const r = tp.needsFromSpec([{ pattern: '조회저장' }, { pattern: '팝업' }]);
  chk('조회저장, 팝업 unknown 0', r.unknown.length === 0, JSON.stringify(r.unknown));
  chk('조회저장 = 계획 편집 기능', r.needs.map(n => n.id).sort().join() === tp.PATTERNS['계획 편집'].slice().sort().join(), JSON.stringify(r.needs.map(n => n.id)));
  chk('팝업 = 화면 수만 셈', r.patterns.some(p => p.pattern === '팝업' && p.screens === 1), JSON.stringify(r.patterns));
}

// 5) propose 입력: spec 으로 안 3개와 coverage 계산
{
  const r = tp.propose({ spec: CSV3, scale: 'M', tenancy: 'single' });
  chk('spec 입력 propose needs = needsFromSpec 기능', r.needs.map(n => n.id).join() === s.needs.map(n => n.id).join(), `${r.needs.length}개`);
  chk('spec 입력 propose 안 3개', r.plans.length === 3, r.short || r.plans.map(p => p.id).join(' | '));
  chk('안 3개 coverage 계산(total = 필요 기능 수, met <= total)', r.plans.every(p => p.coverage.total === s.needs.length && p.coverage.met <= p.coverage.total && p.coverage.text === `${p.coverage.total}개 중 ${p.coverage.met}개`),
    r.plans.map(p => `${p.id} ${p.coverage.text}`).join(' | '));
  chk('필수 못 채운 후보 안에 0건', r.plans.every(p => !p.coverage.unmet.some(u => u.required && u.fix.type === 'component')));
  // 2026-12-13 20261205173513_SELF: 종전 권장 NSCM+ag-grid-enterprise(경고 1) → 경고 0 안
  chk('3화면 권장안 경고 0', r.plans[0].recommended && r.plans[0].warnings.length === 0, r.plans.map(p => `${p.id} 경고 ${p.warnings.length}`).join(' | '));
  chk('결과에 spec 요약', r.spec && r.spec.total === 3 && r.spec.patterns.length === 3);
  // inp.needs 와 같은 id 는 inp.needs 의 필수·선택을 씀
  const r2 = tp.propose({ needs: [{ id: 'pivot', required: false }], spec: CSV3, scale: 'M' });
  const pv = r2.needs.filter(n => n.id === 'pivot');
  chk('같은 id 는 needs 값 우선, 중복 없음', pv.length === 1 && pv[0].required === false && r2.needs.length === s.needs.length);
  const r3 = tp.propose({ needs: tp.needsFor('SCM'), scale: 'M' });
  chk('spec 없으면 종전과 같음(spec 요약 없음)', !('spec' in r3) && r3.needs.length === tp.needsFor('SCM').length);
  // 2026-12-09 20261208230514_SELF: 팩 원천 needs + spec = 같은 id 는 팩 값 우선, 중복 없음
  const pn = tp.needsFor('SCM', { scale: 'M' });
  const r4 = tp.propose({ needs: pn, spec: CSV3, scale: 'M' });
  const ids4 = r4.needs.map(n => n.id);
  chk('팩 needs + spec = id 중복 없음, 팩 행 앞', ids4.length === new Set(ids4).size && pn.every((n, i) => ids4[i] === n.id && r4.needs[i].required === n.required), `${pn.length} + spec → ${ids4.length}`);
}

console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
