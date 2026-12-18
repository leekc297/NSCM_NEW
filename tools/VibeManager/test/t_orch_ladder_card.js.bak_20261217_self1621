// VMO Overview 진단 사다리 카드 렌더 시험(개선안 20261126173142_SELF, L4 원장 20261125000242_VISION 단계 4)
//   orchestra.js html() 이 만든 웹뷰 스크립트에서 ladWaitRows 를 꺼내 표본 묶음으로 그려 본다(VS Code 없이)
//   사용: node test/t_orch_ladder_card.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const fnSrc = (js, name) => { const i = js.indexOf(`function ${name}(`); if (i < 0) return ''; let d = 0, j = js.indexOf('{', i); for (let k = j; k < js.length; k++) { if (js[k] === '{') d++; else if (js[k] === '}') { d--; if (!d) return js.slice(i, k + 1); } } return ''; };
for (const lang of ['ko', 'en']) {
  const html = require(path.join(dir, 'orchestra')).html({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: lang }, { tab: '' });
  const js = (html.match(/<script>([\s\S]*?)<\/script>/g) || []).map(s => s.replace(/^<script>|<\/script>$/g, '')).join('\n');
  const src = fnSrc(js, 'ladWaitRows');
  chk(`${lang}: 웹뷰 스크립트에 ladWaitRows 함수`, !!src);
  chk(`${lang}: paintVision 이 사다리 카드에 ladWaitRows(m.ladder) 를 그림`, /ladWaitRows\(m\.ladder\)/.test(fnSrc(js, 'paintVision')));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = new Function('esc', 'KO', `${src}; return ladWaitRows;`)(esc, lang === 'ko');
  const lad = { bundles: [
    { key: 'L4|useraxis|checklistTime', level: 'L4', title: '같은 축 사용자 지적 3건(checklistTime, 7일)', why: '효력 뒤 실행 0건', status: 'wait', statusLabel: '실측 대기: 다음 CheckList 1회 필요' },
    { key: 'L4|useraxis|vmoCadence', level: 'L4', title: '같은 축 지적', status: 'wait', statusLabel: '' },
    { key: 'L3|x', level: 'L3', title: '열린 묶음', status: 'open' },
    { key: 'L3|y', level: 'L3', title: '닫힌 묶음', status: 'resolved' }] };
  const out = f(lad);
  chk(`${lang}: 대기 묶음 2줄만(열린, 해결 묶음 제외)`, (out.match(/class="vs-kv"/g) || []).length === 2 && !/열린 묶음|닫힌 묶음/.test(out), out.length);
  chk(`${lang}: 실측 대기 문구와 근거(title) 표시`, out.includes('실측 대기: 다음 CheckList 1회 필요') && out.includes('title="효력 뒤 실행 0건"'));
  chk(`${lang}: 사유 없는 대기 = 기본 문구`, lang === 'ko' ? /같은 축 지적 · 대기</.test(out) : /같은 축 지적 · waiting</.test(out));
  chk(`${lang}: 묶음 없음 = 빈 문자열`, f({}) === '' && f(null) === '');
  // 개선안 20261126173842_SELF 후속: 효력 뒤 CheckList 1판 원장 줄(clEffRows)
  // 개선안 20261128125456_SELF: 일자 표시 = 웹뷰 fmtD(Windows 짧은 날짜 형식) · 같은 웹뷰 스크립트의 date-fmt snippet 을 함께 넣음
  const dfSnip = require(path.join(dir, 'date-fmt')).webviewSnippet();
  const ce = new Function('esc', 'KO', `${dfSnip}\n${fnSrc(js, 'clEffRows')}; return clEffRows;`)(esc, lang === 'ko');
  const fmtD = new Function(`${dfSnip}\nreturn fmtD;`)();
  chk(`${lang}: paintVision 이 clEffRows(m.checklistEffect) 를 그림`, /clEffRows\(m\.checklistEffect\)/.test(fnSrc(js, 'paintVision')));
  const runs = [{ runId: 'r0', screen: 'OLD', at: '2026-11-24T01:00:00+09:00', firstDocMin: 10, chainMin: 10 }, { runId: 'SCP0028_1795535760315', screen: 'SCP0028', at: '2026-11-25T03:19:27+09:00', firstDocMin: 79.7, chainMin: 143, stageMin: { diff: 16 }, outsidePct: 47.5, concurrent: 3 },
    { runId: 'SSP0005_1795535760347', screen: 'SSP0005', at: '2026-11-25T03:19:19+09:00', firstDocMin: null, chainMin: 143, outsidePct: null, concurrent: 0 },
    { runId: 'r3', screen: 'SCP0005', at: '2026-11-26T02:41:21+09:00', firstDocMin: 25, chainMin: 40, outsidePct: 5, concurrent: 0 }]; // 시간 순(events.jsonl 순서) · 가장 오래된 OLD 는 최근 3건 밖
  const o2 = ce({ proposal: '20261123000419_VISION', effAt: '2026-11-23T15:58:21+09:00', targetMin: 30, runsAfter: runs });
  const ko = lang === 'ko';
  chk(`${lang}: 머리 줄 + 최근 3건(오래된 OLD 제외)`, (o2.match(/class="vs-kv"/g) || []).length === 4 && !o2.includes('>OLD<') && o2.includes(ko ? '효력 뒤 4건' : 'after effect 4 runs'), o2.length);
  chk(`${lang}: 1판 초과, 단계 밖 비율 귀속 부족, 동시 실행 화면 수`, o2.includes(ko ? '1판 79.7분 (목표 30분) 초과, 단계 밖 47.5%(귀속 부족), 동시 4화면' : '1st 79.7m (target 30m) over, outside 47.5%(unattributed), concurrent 4'));
  chk(`${lang}: 1판 없음 = 체인 분 · 목표 이하 = 초과 표시 없음`, o2.includes(ko ? '1판 없음, 체인 143분' : 'no 1st doc, chain 143m') && o2.includes(ko ? '1판 25분 (목표 30분), 단계 밖 5%,' : '1st 25m (target 30m), outside 5%,'));
  chk(`${lang}: 실행 시각 = fmtD 형식(MM-DD 자르기 없음)`, o2.includes(', ' + fmtD('2026-11-26T02:41:21+09:00') + '</span>') && !o2.includes(', 11-26 02:41<'), fmtD('2026-11-26T02:41:21+09:00'));
  const o3 = ce({ proposal: 'P', effAt: '', targetMin: 30, runsAfter: [], note: '실측 대기: 효력 뒤 CheckList 0건' });
  chk(`${lang}: 효력 뒤 0건 = 사유 줄 1개`, (o3.match(/class="vs-kv"/g) || []).length === 1 && o3.includes('실측 대기: 효력 뒤 CheckList 0건') && ce(null) === '');
  // 개선안 20261130154212_SELF_2(R305): 승인된 안의 카드 meta 줄과 상세에 대기 사유, 다음 시도 시각
  const wm = new Function('esc', 'KO', `${dfSnip}\nfunction dtm(s){ return fmtD(s); }\nconst p2=n=>String(n).padStart(2,'0');\n${['hhmm', 'prWaitInfo', 'prWaitMeta', 'prWaitDet'].map(n => fnSrc(js, n)).join('\n')}; return { hhmm, meta: prWaitMeta, det: prWaitDet };`)(esc, ko);
  const pp = fnSrc(js, 'paintProp') || js; chk(`${lang}: paintProp 이 meta 줄과 상세 대기 줄에 그림`, /\+prWaitMeta\(x\)\+/.test(pp) && /prWaitDet\(x\)/.test(pp));
  const soon = Date.now() + 3600000, past = Date.now() - 3600000; const none = ko ? '대기 사유 기록 없음' : 'no wait reason recorded', late = ko ? ' 지남' : ' overdue';
  for (const status of ['pending', 'apply-failed']) {
    const x = { status, approvedWait: { why: '다른 조치 <중>', nextMs: soon } }; const m = wm.meta(x);
    chk(`${lang} ${status}: meta 줄 사유와 다음 시도 시:분, 시각 title`, m.includes('다른 조치 &lt;중&gt;') && m.includes('>' + (ko ? '다음 시도 ' : 'next try ') + wm.hhmm(soon) + '<') && /class="pr-next" title="[^"]*\d\d:\d\d"/.test(m), m);
    chk(`${lang} ${status}: 상세 대기 줄`, wm.det(x).includes('다른 조치 <중> · ') && wm.det(x).includes(wm.hhmm(soon)));
    chk(`${lang} ${status}: 지난 시각 표시`, wm.meta({ status, approvedWait: { why: 'a', nextMs: past } }).includes(wm.hhmm(past) + late));
    const e = { status, approvedWait: { by: '사용자', ms: 1 } }; chk(`${lang} ${status}: 값 없음 = 기록 없음 문구`, wm.meta(e).includes(none) && wm.det(e).includes(none) && !wm.meta(e).includes('NaN'));
    chk(`${lang} ${status}: why 없으면 waitNote`, wm.meta({ status, waitNote: 'W1', approvedWait: {} }).includes('W1'));
  }
  chk(`${lang}: 80자 넘는 사유 = 줄임, 전체는 title`, (m => m.includes('title="' + 'x'.repeat(200) + '"') && m.includes('x'.repeat(80) + '…<'))(wm.meta({ status: 'pending', approvedWait: { why: 'x'.repeat(200), nextMs: soon } })));
  chk(`${lang}: 승인 대기 아님 = meta 없음, pending waitNote 는 종전대로 상세에만`, wm.meta({ status: 'pending', waitNote: 'W' }) === '' && wm.det({ status: 'pending', waitNote: 'W' }) === 'W' && wm.det({ status: 'apply-failed', waitNote: 'W' }) === '' && wm.meta({ status: 'applied', approvedWait: { why: 'a' } }) === '');
}
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
