// 2026-11-20 사용자 지시 'VMW 카드에도 미검증 건수 표기' — Workbench 회차 판단 줄 → job-runner unvOf → 화면 기록 unv → jobs.js 카드 한 줄
const path = require('path'); const Module = require('module');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const jr = require(path.join(dir, 'job-runner'));
let u = jr.unvOf('\n↻ 반복 1회차 진행: actionable = 13 · 미검증 30건 · 처리 대상 13건\n');
chk('진행 줄 → 건수', u && u.round === 1 && u.go === true && u.total === 30 && u.actionable === 13, JSON.stringify(u));
u = jr.unvOf('\n↻ 반복 3회차 없음(반복 끝): continue = 0 · 미검증 22건 · 처리 대상 0건\n');
chk('반복 끝 줄 → 마지막 건수', u && u.round === 3 && u.go === false && u.total === 22 && u.actionable === 0, JSON.stringify(u));
u = jr.unvOf('\n↻ 반복 2회차 진행: continue = 1 · 미검증 103건 · 처리 대상 13건 · 결정 7건 · 집계 40건 · 앞 회차 41건보다 62건 늘어남(새 행 64건, 사유 새 규칙 50)\n');
chk('R325 나눈 건수 줄 → 두 값 + 결정, 집계', u && u.round === 2 && u.total === 103 && u.actionable === 13 && u.decide === 7 && u.aggregate === 40, JSON.stringify(u));
// 개선안 20261204161208_SELF: 늘어난 사유 → u.added (jobs.js unvAdded 가 title 에 표시)
chk('R325 증가 사유 → added', u && u.added && u.added.prev === 41 && u.added.delta === 62 && u.added.rows === 64 && JSON.stringify(u.added.byReason) === '{"새 규칙":50}', JSON.stringify(u && u.added));
u = jr.unvOf('\n↻ 반복 2회차 진행: continue = 1 · 미검증 103건 · 처리 대상 13건 · 결정 7건 · 집계 40건 · 앞 회차 41건보다 62건 늘어남(새 행 64건, 사유 새 규칙 50, 부분 재측정 14, 유형 엔진 64)\n');
chk('R325 workbench 줄 = 사유만 담고 유형은 뺌', u && u.added && JSON.stringify(u.added.byReason) === '{"새 규칙":50,"부분 재측정":14}', JSON.stringify(u && u.added));
chk('R325 늘지 않은 줄 = added 없음', !('added' in jr.unvOf('↻ 반복 2회차 진행: x · 미검증 30건 · 처리 대상 13건 · 결정 7건 · 집계 10건')));
chk('R325 옛 줄 = 결정, 집계 없음',!('decide' in jr.unvOf('↻ 반복 1회차 진행: x · 미검증 30건 · 처리 대상 13건')));
chk('건수 없는 줄 = 없음', jr.unvOf('\n↻ 반복 2회차 없음(반복 끝): 직전 회차가 분류 결과를 갱신하지 않음\n') === null && jr.unvOf('[OK] 판정 끝') === null);
// 개선안 20261202043221_VISION_2: 해소 원장 회차 줄 → 열린 행, 닫힘, 전체
u = jr.unvOf('\n↻ 반복 1회차 진행: open = 3 · 해소 원장 열린 행 3건, 닫힘 148건, 전체 158건\n');
chk('해소 원장 줄 → 열린 행, 닫힘, 전체', u && u.wl === true && u.round === 1 && u.go === true && u.open === 3 && u.closed === 148 && u.all === 158 && u.total === 3 && u.actionable === 3, JSON.stringify(u));
u = jr.unvOf('\n↻ 반복 2회차 없음(반복 끝): continue = 0 · 해소 원장 열린 행 0건, 닫힘 158건, 전체 158건\n');
chk('해소 원장 반복 끝 줄', u && u.go === false && u.open === 0 && u.closed === 158, JSON.stringify(u));
const html = require(path.join(dir, 'jobs')).html({ language: 'ko' });
chk('VMW 카드 건수 줄 함수', /function unvLine\(u\)/.test(html) && html.includes('+unvLine(s.unv)'));
{ // 2026-12-04 R325 카드 = 처리 대상, 결정, 집계 나눠 표시 · 늘어난 사유는 title · 옛 기록 = 종전 표시
  const src = ['unvAdded', 'unvLine'].map(n => { const i = html.indexOf('function ' + n + '('); const j = html.indexOf('</div>\'; }', i); return i >= 0 && j > i ? html.slice(i, j + 10) : ''; }).join('\n');
  const mk = new Function('KO', 'esc', 'fmtD', src + '\nreturn unvLine;'); const esc = s => String(s).replace(/"/g, '&quot;'); const L = mk(true, esc, s => s), E = mk(false, esc, s => s);
  const r1 = L({ round: 2, go: true, total: 103, actionable: 13, decide: 7, aggregate: 40, at: 'x', added: { prev: 41, delta: 62, rows: 64, byReason: { '새 규칙': 50, '부분 재측정': 14 } } });
  chk('R325 카드 결정, 집계 표시', r1.includes('미검증 103건 · 처리 대상 13건 · 결정 7건 · 집계 40건'), r1);
  chk('R325 title 증가 사유', r1.includes('앞 회차 41건보다 62건 늘어남, 새 행 64건, 사유 새 규칙 50건, 부분 재측정 14건'), r1);
  const r0 = L({ round: 1, go: true, total: 30, actionable: 13, at: 'x' });
  chk('R325 옛 기록 = 종전 표시', />미검증 30건 · 처리 대상 13건<\/div>$/.test(r0) && !r0.includes('결정') && !r0.includes('늘어남'), r0);
  const r2 = E({ round: 2, go: false, total: 5, actionable: 1, decide: 2, aggregate: 2, at: 'x', added: '사유 문자열' });
  chk('R325 영문 + 문자열 사유', r2.includes(' · decide 2 · aggregate 2') && r2.includes('사유 문자열'), r2);
  const w1 = L({ round: 1, go: true, total: 3, actionable: 3, open: 3, closed: 148, all: 158, wl: true, at: 'x' });
  chk('해소 원장 카드 줄 1줄(열린 행, 닫힘/전체), 글자로 상태', />해소 원장 열린 행 3건\(닫힘 148\/전체 158\)<\/div>$/.test(w1) && w1.startsWith('<div class="unv"'), w1);
  chk('해소 원장 열린 행 0 = ok 표시', L({ round: 2, go: false, total: 0, actionable: 0, open: 0, closed: 158, all: 158, wl: true, at: 'x' }).startsWith('<div class="unv ok"'));
}
const wb = require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8');
chk('workbench 회차 줄 건수 = fresh 분류 결과일 때만(진행 여부 무관)', /const ucntLog = fresh && jo && jo\.after/.test(wb) && wb.includes("${ucntLog ? ` · ${ucntLog}` : ''}"));
chk('workbench 해소 원장 회차 줄과 chain.unv 사건', wb.includes('해소 원장 열린 행 ${wlN.open}건, 닫힘 ${wlN.closed}건, 전체 ${wlN.total}건') && /if \(fresh && wlN\) evt\(p, 'chain\.unv'/.test(wb));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
