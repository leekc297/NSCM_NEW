// VMO 진단 사다리(2026-11-20 플랜 K2~K4): 올림 조건 · 묶음 원장 · L3 구조 진단 · L4 개념 재정립 · 하루 상한 · S15
//   사용: node test/t_orch_ladder.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ladder-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
W('tools/Harness/harness.json', { orch: { ladderMaxPerDay: 10 } });
const p = { root, vibeDir };
const L = require(path.join(dir, 'orch-ladder'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const now = Date.now(); const loc = ms => require(path.join(dir, 'orch-events')).nowLocal(ms);
// 개선안(가짜): 재발 묶음용 2건(같은 대상 파일), 반영 실패 2건(같은 파일)
const props = [
  { id: 'P1', status: 'applied', title: '감시 조건 보완 1', targets: ['tools/VibeManager/orch-watch.js'], history: [] },
  { id: 'P2', status: 'applied', title: '감시 조건 보완 2', targets: ['tools/VibeManager/orch-watch.js'], history: [] },
  { id: 'P3', status: 'apply-failed', title: '표시 보완', targets: ['tools/VibeManager/workbench.js'], history: [{ at: loc(now - 3600000), what: '반영 실패. 게이트' }, { at: loc(now - 1800000), what: '반영 실패. 검증 실패' }] },
  { id: 'P4', status: 'applied', title: 'U9 동작 보완', selfKey: 'S13|U9|z', targets: ['tools/VibeManager/orch-watch.js'], history: [] }, // 개선안 20261123112024_SELF, 20261123122722_SELF: 결함 수정(kind fix) 개선안 표본(감지기 파일만 고친 안은 재발 근거 아님)
  // 개선안 20261122000421_SELF_2 재현: 대체된 안(실패 2건) → 고친 안 반영 완료 = 묶음 없음 · 고친 안 반영 실패 = 묶음 유지
  { id: '20261119232523_SELF', status: 'superseded', supersededBy: '20261120001936_SELF_2', title: '문장 검사 보완', targets: ['tools/Docs/doc_style.py'], history: [{ at: loc(now - 7200000), what: '반영 실패. 검증 실패' }, { at: loc(now - 3600000), what: '반영 실패. 게이트' }] },
  { id: '20261120001936_SELF_2', status: 'applied', title: '문장 검사 보완(고친 안)', targets: ['tools/Docs/doc_style.py'], history: [] },
  { id: 'S1', status: 'superseded', supersededBy: 'S2', title: '대체된 안', targets: ['tools/VibeManager/sup_fail.js'], history: [{ at: loc(now - 7200000), what: '반영 실패. 검증 실패' }, { at: loc(now - 3600000), what: '반영 실패. 게이트' }] },
  { id: 'S2', status: 'apply-failed', title: '고친 안(반영 실패)', targets: ['tools/VibeManager/sup_fail.js'], history: [] },
];
const added = [];
const improve = { list: () => props.concat(added), get: id => props.concat(added).find(x => x.id === id) || null, add: (o, src) => { const id = `N${added.length + 1}`; added.push(Object.assign({ id, status: 'pending', src }, o)); return { id }; } };
let calls = []; const reply = { L3: { summary: '공통 원인 1건', causes: [{ cause: '중지 판단 기준', evidence: 'orch-watch.js:202', refuted: '재개 체인에서도 같은 판정' }], proposals: [{ title: '중지 판단을 실행 ID 시작 시각 기준으로', impact: 'fix', level: 'L3', evidence: 'x', targets: ['tools/VibeManager/orch-watch.js'], before_after: 'a → b', verify: 'v', rollback: 'r', sig: 's1' }] },
  L4: { summary: '개념 재정립', doc: '# 개념 재정립: 시험\n## 목적(사용자 원문)\n...', proposal: { title: '개념 재정립: 중지와 재개', impact: 'fix', evidence: 'y', targets: ['tools/VibeManager/orch-watch.js'], before_after: 'c → d', verify: 'v', rollback: 'r', sig: 's2' } } };
const agent = { withLock: (k, fn) => fn(), say() { }, lastJsonBlock: t => { const m = /```json\n([\s\S]*?)\n```/.exec(t || ''); try { return m ? JSON.parse(m[1]) : null; } catch { return null; } },
  runClaude: async (prompt, o) => { calls.push({ prompt, o }); const lv = /L4 개념 재정립/.test(prompt) ? 'L4' : 'L3'; return { ok: true, text: '```json\n' + JSON.stringify(reply[lv]) + '\n```', log: 'x.log', ms: 1 }; } };
const ledger = { ready: () => true, init() { }, stats: () => ({ falses: [{ id: 'I1', at: loc(now - 7200000), rule: 'R14', kind: 'stop', screen: 'SCP0028', why: '중지 뒤 시작' }, { id: 'I2', at: loc(now - 3600000), rule: 'R14', kind: 'stop', screen: 'SSP0005', why: '중지 뒤 시작' }] }) };
L.init({ paths: () => p, improve, agent, ledger });
// 자가진단 결과(S8 재발 2건, S9 반복 수정, S13 지적 재발)
W('.vibe/orch/selfcheck/result.json', { checks: {
  S8: { items: [{ key: 'S8|P1', proposal: 'P1', what: '개선안 반영 뒤 같은 사건 2건', detail: 'd', ms: now - 60000 }, { key: 'S8|P2', proposal: 'P2', what: '자가 보완 뒤에도 남음', detail: 'd', ms: now - 60000 }] },
  S9: { items: [{ key: 'S9|file|workbench.js', what: 'workbench.js 7일 안 변경 기록 79건' }, { key: 'S9|file|orch-watch.js', what: 'orch-watch.js 7일 안 변경 기록 40건' }, { key: 'S9|file|run_all.js', what: 'run_all.js 7일 안 변경 기록 36건' }, { key: 'S9|file|orchestra.js', what: 'orchestra.js 7일 안 변경 기록 36건' }, { key: 'S9|file|a.js', what: 'a.js 7일 안 변경 기록 3건' }] },
  S13: { items: [{ key: 'S13|U9|z', uid: 'U9', level: 'fail', what: '중지 뒤 계속 실행 미해결', detail: 'd', ms: now - 60000 }] } } }); // 개선안 20261121000234_VISION: 재발 = 증상(fail) 사건 ms 있음
// Overall Review 3회 연속 같은 목적 어긋남(문구 조금씩 다름)
['20261118_100000', '20261119_100000', '20261120_100000'].forEach((n, k) => W(`.vibe/orch/vision/${n}.json`, { at: n, purposes: [{ purpose: k === 1 ? 'CheckList 화면 1개 10분, 길어야 30분 안에 끝남.' : 'CheckList 화면 1개 10분, 길어야 30분 안에 끝남', verdict: '어긋남', evidence: `실측 ${100 + k}분` }, { purpose: '감시는 체인 중에도 계속', verdict: k === 2 ? '어긋남' : '맞음' }] }));
// 같은 축 사용자 지적 3건(7일)
W('tools/VibeManager/user_checks.json', { items: [1, 2, 3].map(k => ({ id: `U${30 + k}`, at: loc(now - k * 86400000).slice(0, 16).replace('T', ' '), quote: `지적 ${k}`, detector: 'vmoCadence', status: 'active' })).concat([{ id: 'U40', at: loc(now).slice(0, 16).replace('T', ' '), quote: 'x', detector: 'logTabShown' }]) });
(async () => {
  const c1 = L.scan(); const keys = c1.map(x => x.key).sort();
  chk('L3 재발: 같은 대상 파일(orch-watch.js) 개선안 반영 뒤 재발 2건', keys.includes('L3|recur|orch-watch.js'), keys.join(','));
  chk('L3 반복 수정: 상위 3개 파일만(4건 미만 제외)', keys.filter(k => /^L3\|edits\|/.test(k)).length === 3 && keys.includes('L3|edits|workbench.js') && !keys.includes('L3|edits|a.js') && !keys.includes('L3|edits|orchestra.js'));
  chk('L3 오판 2건(R14)', keys.includes('L3|false|R14'));
  chk('L3 반영 실패 2건(workbench.js)', keys.includes('L3|applyfail|workbench.js'));
  chk('L3 반영 실패: 대체된 안의 고친 안이 반영 완료 = 묶음 없음(doc_style.py)', !keys.includes('L3|applyfail|doc_style.py'), keys.join(','));
  chk('L3 반영 실패: 고친 안이 반영 실패 = 묶음 유지(sup_fail.js)', keys.includes('L3|applyfail|sup_fail.js'), keys.join(','));
  chk('L3 사용자 지적 재발(U9 · 반영 완료 개선안 있음)', keys.includes('L3|usercheck|U9'));
  chk('L4 목적 어긋남 3회 연속(문구 차이 무시) · 1회 어긋남은 아님', keys.some(k => /^L4\|purpose\|CheckList화면1개10분/.test(k)) && !keys.some(k => /감시는체인/.test(k)), keys.filter(k => /^L4/.test(k)).join(','));
  chk('L4 같은 축 사용자 지적 3건(vmoCadence) · 1건 축은 아님', keys.includes('L4|useraxis|vmoCadence') && !keys.includes('L4|useraxis|logTabShown'));
  // 개선안 20261204090329_SELF: 같은 재발 사건 id 가 S8 항목 2개에 있으면 L3 재발 근거 1건(묶음 L3|recur|orch-improve.js 실제 사례 S8|20261202092744_INC, S8|20261202092745_INC)
  { const resF = path.join(od, 'selfcheck', 'result.json'); let res0 = null; try { res0 = fs.readFileSync(resF, 'utf8'); } catch { res0 = null; }
    W('tools/Harness/harness.json', { orch: { ladderMaxPerDay: 10, l3RepeatMin: 1 } });
    const DT = '개선안 x 반영 2026-12-04 · 재발 20261204_065527_R12_ALL, 20261204_070355_R12_ALL, 20261204_072239_R12_ALL';
    W('.vibe/orch/selfcheck/result.json', { checks: { S8: { items: [{ key: 'S8|P1', proposal: 'P1', what: '개선안 반영 뒤 같은 사건 3건', detail: DT, ms: now - 60000 }, { key: 'S8|P2', proposal: 'P2', what: '개선안 반영 뒤 같은 사건 3건', detail: DT.replace('개선안 x', '개선안 y'), ms: now - 60000 }] } } });
    const e1 = (L.scan().find(x => x.key === 'L3|recur|orch-watch.js') || { evidence: [] }).evidence;
    chk('L3 재발: 같은 재발 사건 id 의 S8 항목 2개 = 근거 1건', e1.length === 1, JSON.stringify(e1.map(e => e.proposal)));
    W('.vibe/orch/selfcheck/result.json', { checks: { S8: { items: [{ key: 'S8|P1', proposal: 'P1', what: 'a', detail: '재발 A1', ms: now - 60000 }, { key: 'S8|P2', proposal: 'P2', what: 'b', detail: '재발 B1', ms: now - 60000 }] } } });
    const e2 = (L.scan().find(x => x.key === 'L3|recur|orch-watch.js') || { evidence: [] }).evidence;
    chk('L3 재발: 재발 사건 id 가 다르면 근거 2건(종전)', e2.length === 2, JSON.stringify(e2.map(e => e.proposal)));
    W('tools/Harness/harness.json', { orch: { ladderMaxPerDay: 10 } }); if (res0 == null) fs.rmSync(resF, { force: true }); else fs.writeFileSync(resF, res0); }
  // 원장 · 진단(하루 상한 2 → L4 먼저)
  W('tools/Harness/harness.json', { orch: { ladderMaxPerDay: 2 } }); calls = [];
  const t1 = await L.tick();
  chk('하루 상한 2: 2건만 진단 · L4 먼저 · 나머지 대기', t1.ran.length === 2 && t1.ran.every(r => r.level === 'L4') && t1.skipped === c1.length - 2, JSON.stringify(t1.ran.map(r => r.key)));
  chk('진단 AI 호출 = 읽기 전용 + Skill 허용 + 개념 재정립 스킬 지시', calls.length === 2 && calls.every(x => /Skill,Read/.test(x.o.allowedTools) && x.o.permissionMode === 'default') && /vmo-concept-review/.test(calls[0].prompt), JSON.stringify(calls.map(x => x.o.allowedTools)));
  const l4p = added.filter(a => a.level === 'L4');
  chk('L4 결과: 개선안 impact core(AI 가 fix 라 해도) · level L4 · 출처 vision', l4p.length === 2 && l4p.every(a => a.impact === 'core' && a.src === 'vision'), JSON.stringify(l4p.map(a => [a.impact, a.level, a.src])));
  const docs = fs.readdirSync(path.join(od, 'vision')).filter(n => /^concept_/.test(n));
  chk('L4 결과: 개념 재정립 문서 저장', docs.length === 2 && /개념 재정립/.test(fs.readFileSync(path.join(od, 'vision', docs[0]), 'utf8')), docs.join(','));
  const t2 = await L.tick();
  chk('같은 날 상한 도달 = 더 진단 안 함', t2.ran.length === 0, JSON.stringify(t2));
  W('tools/Harness/harness.json', { orch: { ladderMaxPerDay: 20 } }); calls = [];
  const t3 = await L.tick();
  chk('상한을 올리면 남은 L3 진단 · 이미 진단한 L4 는 24시간 안 다시 안 함', t3.ran.length === c1.length - 2 && t3.ran.every(r => r.level === 'L3') && /L3 구조 진단/.test(calls[0].prompt) && /systematic-debugging/.test(calls[0].prompt), JSON.stringify(t3.ran.map(r => r.key)));
  chk('L3 결과: 개선안 level L3 · 출처 self', added.filter(a => a.level === 'L3').length >= 1 && added.filter(a => a.level === 'L3').every(a => a.src === 'self'));
  // L3 → L4: 그 묶음의 구조 개선안이 반영 완료됐는데 같은 묶음이 다시 참
  const lad = L.readLadder(); const rec = lad.bundles['L3|recur|orch-watch.js']; const pid = rec.runs.slice(-1)[0].proposal; const pr = added.find(a => a.id === pid); pr.status = 'applied'; pr.appliedMs = Date.now() - 3600000;
  const c2 = L.scan();
  chk('구조 개선 반영 뒤 같은 묶음 재발 = L4 로 올림', c2.some(x => x.key === 'L4|struct|recur|orch-watch.js' && x.level === 'L4' && /구조 개선안/.test(x.why)), c2.filter(x => /struct/.test(x.key)).map(x => x.key).join(','));
  // 사라진 묶음 = resolved
  W('.vibe/orch/selfcheck/result.json', { checks: {} }); L.update(L.scan());
  chk('조건이 사라진 묶음 = resolved', L.readLadder().bundles['L3|recur|orch-watch.js'].status === 'resolved');
  const sm = L.summary(); chk('요약(화면): 열린 묶음 수 · 오늘 진단 수', sm.open && typeof sm.open.L4 === 'number' && sm.dayRuns >= 2, JSON.stringify({ open: sm.open, day: sm.dayRuns }));
  // 개선안 20261122140537_VISION: L3 → L4 올림은 구조 개선안 효력 뒤 근거만 셈
  //   실사건 표본 ① ladder.json:522 doc_style.py(근거 11-19 23:44 · 23:54 반영 실패, 구조 개선안 반영 뒤 같은 묶음) ② needsReload 안 반영 뒤 창 로드 0회(activations 마지막 11-21 01:59)
  const fx = name => path.join(od, name); const ladW = lad2 => fs.writeFileSync(fx('ladder.json'), JSON.stringify(lad2));
  const VA = now - 3 * 3600000; // 구조 개선안 반영 시각
  props.push({ id: 'SV1', status: 'applied', title: '문장 검사 반영 구조 보완', appliedMs: VA, targets: ['tools/VibeManager/orch-improve.js'], history: [] });
  props.push({ id: 'V1', status: 'apply-failed', title: '문장 검사 보완(효력 전 실패)', targets: ['tools/Docs/doc_style2.py'], history: [{ at: loc(now - 5 * 3600000), what: '반영 실패. 검증 실패' }, { at: loc(now - 4 * 3600000), what: '반영 실패. 게이트' }] });
  { const l = L.readLadder(); l.bundles['L3|applyfail|doc_style2.py'] = { key: 'L3|applyfail|doc_style2.py', runs: [{ ms: now - 4 * 3600000, proposal: 'SV1' }], status: 'open' }; ladW(l); }
  const c4 = L.scan().filter(x => /doc_style2\.py$/.test(x.key));
  chk('① 근거 시각이 구조 개선안 효력 전인 반영 실패 묶음 = L4|struct 안 나옴 · L3 에 효력 뒤 재발 없음 기록', !c4.some(x => x.key === 'L4|struct|applyfail|doc_style2.py') && c4.some(x => x.key === 'L3|applyfail|doc_style2.py' && /효력\([^)]*\) 뒤 재발 없음/.test(x.why)), JSON.stringify(c4.map(x => [x.key, x.why])));
  props.find(x => x.id === 'V1').history.push({ at: loc(now - 2 * 3600000), what: '반영 실패. 검증 실패' }, { at: loc(now - 3600000), what: '반영 실패. 게이트' });
  const c5 = L.scan().filter(x => /doc_style2\.py$/.test(x.key)); const s5 = c5.find(x => x.key === 'L4|struct|applyfail|doc_style2.py');
  chk('② 효력 뒤 반영 실패 2건을 더하면 L4|struct 나옴 · 근거는 효력 뒤 2건 + 구조 개선안', !!s5 && s5.evidence.filter(e => e.src === 'apply').length === 2 && s5.evidence.some(e => e.src === 'struct'), JSON.stringify(c5.map(x => [x.key, x.evidence.length])));
  props.push({ id: 'SV2', status: 'applied', needsReload: true, title: '표시 구조 보완(창 다시 로드 필요)', appliedMs: VA, targets: ['tools/VibeManager/workbench.js'], history: [] });
  props.push({ id: 'V2', status: 'apply-failed', title: '표시 보완(효력 뒤 실패)', targets: ['tools/VibeManager/wb_reload.js'], history: [{ at: loc(now - 2 * 3600000), what: '반영 실패. 검증 실패' }, { at: loc(now - 3600000), what: '반영 실패. 게이트' }] });
  { const l = L.readLadder(); l.bundles['L3|applyfail|wb_reload.js'] = { key: 'L3|applyfail|wb_reload.js', runs: [{ ms: now - 4 * 3600000, proposal: 'SV2' }], status: 'open' }; ladW(l); }
  fs.writeFileSync(fx('activations.jsonl'), JSON.stringify({ ms: VA - 3600000, at: loc(VA - 3600000) }) + '\n');
  const c6 = L.scan().filter(x => /wb_reload\.js$/.test(x.key));
  chk('③ needsReload 안이고 반영 뒤 창 로드 없음 = L4 안 나옴 · L3 에 효력 전 기록', !c6.some(x => /^L4\|/.test(x.key)) && c6.some(x => x.key === 'L3|applyfail|wb_reload.js' && /효력 전/.test(x.why)), JSON.stringify(c6.map(x => [x.key, x.why])));
  fs.appendFileSync(fx('activations.jsonl'), JSON.stringify({ ms: VA + 600000, at: loc(VA + 600000) }) + '\n');
  const c7 = L.scan().filter(x => /wb_reload\.js$/.test(x.key));
  chk('③-보조 반영 뒤 창 로드가 생기고 그 뒤 반영 실패 2건 = L4|struct 나옴', c7.some(x => x.key === 'L4|struct|applyfail|wb_reload.js'), JSON.stringify(c7.map(x => x.key)));
  // 개선안 20261121000456_SELF_2: 사용자 지적 재발 = level fail 만 · norep/nomenu/err warn = nodata 묶음(L2) · 효력 뒤 2건 이상 = L3
  //   실사건 표본 result.json:1028 S13|U16|norep|J20261120_191752(warn) · 개선안 20261120151817_SELF 효력 11-20 16:11 · U23 fail(S13|U23|wb|…)
  { const effU = now - 5 * 3600000; fs.writeFileSync(fx('activations.jsonl'), JSON.stringify({ ms: effU }) + '\n');
    props.push({ id: 'U16P', status: 'applied', selfKey: 'S13|U16', needsReload: true, appliedMs: effU - 1200000, title: '사용자 지적 감지기 추가 U16', targets: ['tools/VibeManager/orch-usercheck.js'], history: [] });
    props.push({ id: 'U23P', status: 'applied', selfKey: 'S13|U23', appliedMs: effU, title: 'U23 재개 진행 표시 동작 보완', targets: ['tools/VibeManager/workbench.js'], history: [] }); // 개선안 20261123112024_SELF: 재발 판정 표본 = 동작 수정 개선안(P4 와 같은 정정)
    props.push({ id: 'U14P', status: 'applied', selfKey: 'S13|U14', appliedMs: effU, title: '사용자 지적 감지기 추가 U14', targets: ['tools/VibeManager/orch-usercheck.js'], history: [] });
    const u16 = { key: 'S13|U16|norep|J20261120_191752', uid: 'U16', level: 'warn', what: 'U16 VMW 재개 작업 표시 판정 못 함 J20261120_191752', detail: 'ui.json jobs 없음', ms: now - 3600000 };
    const u23 = { key: 'S13|U23|wb|SCP0028_1', uid: 'U23', level: 'fail', what: 'U23 WORKBENCH 재개 진행 표시 보고 없음 SCP0028', detail: 'ui.json wb 없음', ms: now - 3600000 };
    const u14a = { key: 'S13|U14|nomenu', uid: 'U14', level: 'warn', what: 'VMW 화면 명칭 판정 못 함', detail: '메뉴 파일 없음', ms: now - 3600000 };
    const u14b = { key: 'S13|U14|err', uid: 'U14', level: 'warn', what: '감지기 오류 x', detail: 'e', ms: now - 1800000 };
    const u9w = { key: 'S13|U9|other', uid: 'U9', level: 'warn', what: '주의(판정 자료 있음)', detail: 'd', ms: now - 60000 };
    W('.vibe/orch/selfcheck/result.json', { checks: { S13: { items: [u16, u23, u14a, u14b, u9w] } } });
    const c8 = L.scan(); const k8 = c8.map(x => `${x.key}:${x.level}`);
    chk('U16 norep warn = L3|usercheck|U16 없음 · nodata U16 1건(L2)', !c8.some(x => x.key === 'L3|usercheck|U16') && c8.filter(x => x.kind === 'nodata' && /\|U16$/.test(x.key)).length === 1 && c8.some(x => x.key === 'L2|nodata|U16' && x.level === 'L2'), k8.join(','));
    chk('U23 fail · 반영 개선안 효력 뒤 = L3|usercheck|U23 유지', c8.some(x => x.key === 'L3|usercheck|U23'), k8.join(','));
    chk('같은 감지기 nodata 반영 뒤 2건(U14 nomenu·err) = L3|nodata|U14', c8.some(x => x.key === 'L3|nodata|U14' && x.level === 'L3') && !c8.some(x => x.key === 'L2|nodata|U14'), k8.join(','));
    chk('nodata 키 아닌 warn(U9) = 재발도 nodata 도 아님', !c8.some(x => /\|U9$/.test(x.key)), k8.join(','));
    calls = []; const t8 = await L.tick({ manual: true }); chk('L2 nodata 묶음 = 원장 기록 · 구조 진단 안 함', !t8.ran.some(r => r.key === 'L2|nodata|U16') && L.readLadder().bundles['L2|nodata|U16'] && L.readLadder().bundles['L2|nodata|U16'].status === 'open', JSON.stringify(t8.ran.map(r => r.key))); }
  // 개선안 20261121120359_VISION_3: L4 사용자 지적 축 = 목적 키(purpose) 묶음 · 목적 키 없는 항목 = 감지기 이름
  //   실원장 표본 user_checks.json U2 chainTarget · U24 unverifiedResolveIncomplete · U25 partialRemeasureSlow(목적 키 checklistTime)
  //   U13 reloadResumeMissing · U16 U17 resumedJobShown · U18 resumeRestartFromStart · U23 workbenchResumeProgress(목적 키 reloadResume)
  { const at = k => loc(now - k * 3600000).slice(0, 16).replace('T', ' '); const ucf = path.join(root, 'tools/VibeManager/user_checks.json'); const keep = fs.readFileSync(ucf, 'utf8');
    const U = (id, detector, purpose, k, extra) => Object.assign({ id, at: at(k), quote: `지적 ${id}`, detector, status: 'active' }, purpose ? { purpose } : {}, extra || {});
    W('tools/VibeManager/user_checks.json', { items: [
      U('U2', 'chainTarget', 'checklistTime', 80), U('U24', 'unverifiedResolveIncomplete', 'checklistTime', 60), U('U25', 'partialRemeasureSlow', 'checklistTime', 59),
      U('U13', 'reloadResumeMissing', 'reloadResume', 72), U('U16', 'resumedJobShown', 'reloadResume', 70), U('U17', 'resumedJobShown', 'reloadResume', 69, { status: 'pending-detector' }), U('U18', 'resumeRestartFromStart', 'reloadResume', 68), U('U23', 'workbenchResumeProgress', 'reloadResume', 64),
      U('U3', 'vmoCadence', '', 80), U('U5', 'vmoCadence', '', 79), U('U7', 'vmoCadence', '', 75), // 목적 키 없음 = 감지기 이름으로 묶음
      U('U50', 'detA', 'twoOnly', 10), U('U51', 'detB', 'twoOnly', 9), // 같은 목적 키 2건 = 기준(3건) 미만
      U('U52', 'chainTarget', 'checklistTime', 9 * 24), // 7일 밖 = 세지 않음
      U('U12', '', '', 5, { status: 'no-detector' }), // 목적 키도 감지기도 없음 = 묶지 않음
    ] });
    const c9 = L.scan().filter(x => x.kind === 'useraxis'); const k9 = c9.map(x => x.key).sort(); const g = key => c9.find(x => x.key === key);
    chk('목적 키 checklistTime: 감지기가 다른 U2 U24 U25 = L4|useraxis|checklistTime 3건(7일 밖 U52 제외)', !!g('L4|useraxis|checklistTime') && g('L4|useraxis|checklistTime').level === 'L4' && g('L4|useraxis|checklistTime').evidence.length === 3 && ['U2', 'U24', 'U25'].every(id => g('L4|useraxis|checklistTime').evidence.some(e => e.what.startsWith(`${id} `))), k9.join(','));
    chk('목적 키 reloadResume: U13 U16 U17 U18 U23 = L4|useraxis|reloadResume 5건', !!g('L4|useraxis|reloadResume') && g('L4|useraxis|reloadResume').evidence.length === 5 && ['U13', 'U16', 'U17', 'U18', 'U23'].every(id => g('L4|useraxis|reloadResume').evidence.some(e => e.what.startsWith(`${id} `))), k9.join(','));
    chk('목적 키 없는 항목 = 감지기 이름이 목적 키(vmoCadence 3건 유지)', !!g('L4|useraxis|vmoCadence') && g('L4|useraxis|vmoCadence').evidence.length === 3, k9.join(','));
    chk('목적 키 묶음 3개만: 감지기 이름 묶음(chainTarget, resumedJobShown 등) 없음 · 2건 목적 키 없음', k9.join(',') === 'L4|useraxis|checklistTime,L4|useraxis|reloadResume,L4|useraxis|vmoCadence', k9.join(','));
    chk('묶음 근거에 감지기 이름 · 올림 사유에 목적 키 기준', /chainTarget/.test(g('L4|useraxis|checklistTime') ? g('L4|useraxis|checklistTime').evidence.map(e => e.what).join(' ') : '') && /같은 목적 키 지적 3건 ≥ 3/.test((g('L4|useraxis|checklistTime') || {}).why || ''), JSON.stringify(g('L4|useraxis|checklistTime')));
    // 학습기(orch-usercheck.js)가 새 원장 항목에 넣는 목적 키: 원장에 있는 키만 받음 → 같은 감지기 항목의 키 → 없음
    const UC = require(path.join(dir, 'orch-usercheck')); const led = JSON.parse(fs.readFileSync(ucf, 'utf8'));
    chk('사다리와 학습기의 목적 키 규칙 같음(purpose → 감지기 이름 → 빈 값)', led.items.every(u => L.purposeKey(u) === UC.purposeOf(u)) && UC.purposeOf({ detector: 'vmoCadence' }) === 'vmoCadence' && UC.purposeOf({ purpose: 'checklistTime', detector: 'chainTarget' }) === 'checklistTime' && UC.purposeOf({ detector: '' }) === '');
    chk('학습기 새 항목 목적 키: 원장에 있는 키 = 그대로 · 없는 키 = 같은 감지기 항목의 키 · 둘 다 없음 = 빈 값', UC.purposeFor(led, { purpose: 'reloadResume' }, 'newDet') === 'reloadResume' && UC.purposeFor(led, { purpose: 'madeUp' }, 'chainTarget') === 'checklistTime' && UC.purposeFor(led, { purpose: 'madeUp' }, 'vmoCadence') === '' && UC.purposeFor(led, {}, '') === '', JSON.stringify([UC.purposeFor(led, { purpose: 'reloadResume' }, 'newDet'), UC.purposeFor(led, { purpose: 'madeUp' }, 'chainTarget'), UC.purposeFor(led, { purpose: 'madeUp' }, 'vmoCadence')]));
    fs.writeFileSync(ucf, keep); }
  // 개선안 20261124000457_VISION: L4-2 = 같은 목적 L4 개선안 효력 뒤 근거(지적 · CheckList 1판 초과)만 셈 · 효력 뒤 실행 0건 = 실측 대기
  //   실원장 표본 U2 11-20 03:48 · U24 11-20 23:44 · U25 11-20 23:48(목적 키 checklistTime) · 20261123000419_VISION(L4, sig ln|purpose|checklisttime|…) 반영 11-23 15:58
  //   events.jsonl:2001 형식 chain.end(chain checklist · SCP0028 · runId · ms_run 18571542) · 7일 창 안에서 재현하려고 시각을 지금 기준 상대값으로 옮김(간격 순서 유지)
  { const H = 3600000; const EFF = now - 30 * H; const at = ms => loc(ms).slice(0, 16).replace('T', ' '); const ucf = path.join(root, 'tools/VibeManager/user_checks.json'); const keep = fs.readFileSync(ucf, 'utf8'); const evf = fx('events.jsonl');
    const U = (id, detector, ms) => ({ id, at: at(ms), quote: `지적 ${id}`, detector, purpose: 'checklistTime', status: 'active' });
    const base3 = [U('U2', 'chainTarget', now - 80 * H), U('U24', 'unverifiedResolveIncomplete', now - 60 * H), U('U25', 'partialRemeasureSlow', now - 59 * H)];
    props.push({ id: '20261123000419_VISION', status: 'applied', level: 'L4', impact: 'core', sig: 'ln|purpose|checklisttime|clock split first doc', appliedMs: EFF, title: '개념 재정립: CheckList 30분 목표 구간(측정 1회와 문서 1판)과 보완 회차 분리', evidence: '진단 사다리 묶음 L4|purpose|CheckList화면1개10분길어야30분안에', targets: ['tools/VibeManager/quick.json'], history: [] });
    const chainEnd = (endMs, runId, msRun) => ({ at: loc(endMs), ms: endMs, type: 'chain.end', src: 'vm', ok: true, ms_run: msRun, rows: [{ no: 1, task: 'S8.checklistRun', actor: 'script', status: 'OK', sec: 3954 }], screen: 'SCP0028', chain: 'checklist', chainLabel: '🔎 CheckList 전체기능 재점검', runId, job: 'J1' });
    const stepDoc = (ms, runId) => ({ ms, type: 'step.end', runId, status: 'OK', stepKey: 'checklist:2:--docs', task: 'S8.checklistRun', name: '문서 1판' });
    const evW = arr => fs.writeFileSync(evf, arr.map(x => JSON.stringify(x)).join('\n') + '\n');
    const uw = items => W('tools/VibeManager/user_checks.json', { items });
    const K = 'L4|useraxis|checklistTime'; const get = cs => cs.find(x => x.key === K);
    // ① 효력 전 지적 3건 + 효력 전 chain.end(2001 형식, 309.5분) · 효력 뒤 실행 0건 = L4 안 나옴 · 실측 대기
    uw(base3); evW([chainEnd(EFF - 3 * 24 * H, 'SCP0028_old', 18571542)]);
    const a1 = L.scan(); const g1 = get(a1);
    chk('L4-2 ① U2 U24 U25(효력 전) + 20261123000419_VISION 효력 = L4|useraxis|checklistTime 진단 대상 안 나옴 · 실측 대기 후보', !!g1 && g1.wait === true && /실측 대기/.test(g1.waitLabel) && /20261123000419_VISION 효력/.test(g1.why) && /효력 뒤 실행 0건/.test(g1.why), JSON.stringify(g1 && { wait: g1.wait, label: g1.waitLabel, why: g1.why }));
    const u1 = L.update(a1); const b1 = u1.ladder.bundles[K];
    chk('L4-2 ① 원장 = status wait · statusLabel 실측 대기 · 진단 목록(fresh)에 없음', b1 && b1.status === 'wait' && /^실측 대기: 다음 CheckList 1회 필요/.test(b1.statusLabel || '') && !u1.fresh.some(x => x.key === K), JSON.stringify(b1 && { st: b1.status, label: b1.statusLabel }));
    // ② 효력 뒤 지적 3건 = 나옴
    uw(base3.concat([U('U60', 'chainTarget', now - 10 * H), U('U61', 'partialRemeasureSlow', now - 9 * H), U('U62', 'remeasureWithoutResolve', now - 8 * H)]));
    const g2 = get(L.scan());
    chk('L4-2 ② 효력 뒤 지적 3건 = L4|useraxis|checklistTime 나옴 · 근거 = 효력 뒤 3건(효력 전 3건 제외)', !!g2 && !g2.wait && g2.evidence.filter(e => e.src === 'user').length === 3 && ['U60', 'U61', 'U62'].every(id => g2.evidence.some(e => String(e.what).startsWith(`${id} `))) && /효력 전 지적 3건 제외/.test(g2.why), JSON.stringify(g2 && { wait: g2.wait, ev: g2.evidence.map(e => e.what), why: g2.why }));
    // ③ 효력 전 지적 3건 + 효력 뒤 1판 초과 chain.end 1건(2001 형식, 1판 40분) = 나옴
    uw(base3); const R2 = now - 5 * H; const T0 = R2 - 18571542;
    evW([chainEnd(EFF - 3 * 24 * H, 'SCP0028_old', 18571542), stepDoc(T0 + 40 * 60000, 'SCP0028_new'), chainEnd(R2, 'SCP0028_new', 18571542)]);
    const g3 = get(L.scan()); const r3 = g3 ? g3.evidence.filter(e => e.src === 'run') : [];
    chk('L4-2 ③ 효력 뒤 1판 초과 chain.end 1건 = 나옴 · 근거 1판 40분(목표 30분)', !!g3 && !g3.wait && r3.length === 1 && /SCP0028 1판 40분\(목표 30분\)/.test(r3[0].what) && /1판 초과 1건/.test(g3.why), JSON.stringify(g3 && { wait: g3.wait, run: r3.map(e => e.what), why: g3.why }));
    // ④ 효력 뒤 실행 1건, 1판 20분(목표 안) · 효력 뒤 지적 0건 = 묶음 없음(실측으로 해소) · 원장 resolved
    evW([stepDoc(T0 + 20 * 60000, 'SCP0028_new'), chainEnd(R2, 'SCP0028_new', 18571542)]);
    const a4 = L.scan(); L.update(a4);
    chk('L4-2 ④ 효력 뒤 실행 1건 1판 20분 = 묶음 없음 · 원장 wait → resolved', !get(a4) && L.readLadder().bundles[K].status === 'resolved', JSON.stringify({ c: !!get(a4), st: L.readLadder().bundles[K].status }));
    // ⑤ 같은 목적 개선안이 없으면 종전대로 7일 지적 건수로 나옴(다른 축 영향 없음)
    props.find(x => x.id === '20261123000419_VISION').sig = 'ln|purpose|othertime'; evW([]);
    const g5 = get(L.scan());
    chk('L4-2 ⑤ 같은 목적 L4 개선안 없음 = 종전 기준(7일 지적 3건)으로 나옴', !!g5 && !g5.wait && g5.evidence.length === 3 && /같은 목적 반영 개선안 없음/.test(g5.why), JSON.stringify(g5 && g5.why));
    props.splice(props.findIndex(x => x.id === '20261123000419_VISION'), 1); fs.rmSync(evf, { force: true }); fs.writeFileSync(ucf, keep); }
  // 개선안 20261126173844_SELF(L4 원장 20261126001222_VISION 단계 2): 목적 원장 효력(원장 출처)과 VMO 개선안 효력 중 늦은 시각 · 남은 구현 1건 이상 = 구현 대기
  //   표본 = 이번 근거(U30 11-25 02:53 remeasureWithoutResolve, events 4401~4424 = 4화면 동시 체인 03:19 끝, 1판 없음 143분)와 원장 효력 11-25 21:00, 효력 뒤 1판 94분(SCP0005 21:06 시작 · 22:40 문서 1판). 시각은 지금 기준 상대값
  { const H = 3600000; const at = ms => loc(ms).slice(0, 16).replace('T', ' '); const ucf = path.join(root, 'tools/VibeManager/user_checks.json'); const keep = fs.readFileSync(ucf, 'utf8'); const evf = fx('events.jsonl'); const plf = path.join(od, 'purpose_ledger.json');
    const U = (id, detector, ms) => ({ id, at: at(ms), quote: `지적 ${id}`, detector, purpose: 'checklistTime', status: 'active' });
    const EFF = now - 100 * H; const LEFF = now - 40 * H; // VMO 안 효력(11-23 15:58 자리) · 원장 효력(11-25 21:00 자리)
    props.push({ id: '20261123000419_VISION', status: 'applied', level: 'L4', impact: 'core', sig: 'ln|purpose|checklisttime|clock split first doc', appliedMs: EFF, title: '개념 재정립: CheckList 30분 목표 구간', targets: ['tools/VibeManager/quick.json'], history: [] });
    W('tools/VibeManager/user_checks.json', { items: [U('U2', 'chainTarget', now - 150 * H), U('U24', 'unverifiedResolveIncomplete', now - 130 * H), U('U25', 'partialRemeasureSlow', now - 129 * H), U('U30', 'remeasureWithoutResolve', now - 58 * H)] });
    const chainEnd = (endMs, scr, runId, msRun) => ({ ms: endMs, type: 'chain.end', ok: false, ms_run: msRun, screen: scr, chain: 'checklist', runId, stopped: true });
    const old4 = ['SCP0005', 'SCP0028', 'SSP0005', 'SSP0014'].map((s, i) => chainEnd(now - 56 * H + i * 5000, s, `${s}_old`, 143 * 60000)); // 효력 사이(VMO 효력 뒤, 원장 효력 전) 4건 · 1판 없음 143분
    const evW = arr => fs.writeFileSync(evf, arr.map(x => JSON.stringify(x)).join('\n') + '\n');
    const led = (items, extra) => W('.vibe/orch/purpose_ledger.json', { purposes: { checklistTime: Object.assign({ title: 'CheckList 30분', concept: '행 단위 해소 + D0~D5', sources: [{ kind: 'plan', ref: 'plan.md', at: loc(LEFF) }], items }, extra || {}) } });
    const K = 'L4|useraxis|checklistTime'; const get = cs => cs.find(x => x.key === K);
    // ① 남은 구현 D2, D3, D4 = 구현 대기(진단 안 함)
    led([{ id: 'D2', status: 'open' }, { id: 'D3', status: 'open' }, { id: 'D4', status: 'open' }]); evW(old4);
    const a1 = L.scan(); const g1 = get(a1); const u1 = L.update(a1); const b1 = u1.ladder.bundles[K];
    chk('원장 단계 2 ① 남은 구현 3건 = 구현 대기 · 진단 목록에 없음 · 근거에 원장 줄', !!g1 && g1.wait === true && /^구현 대기: 남은 구현 3건\(D2, D3, D4\)/.test(g1.waitLabel) && g1.evidence.some(e => e.src === 'ledger') && b1 && b1.status === 'wait' && !u1.fresh.some(x => x.key === K), JSON.stringify(g1 && { label: g1.waitLabel, why: g1.why }));
    // ② 구현 끝 · 원장 효력 뒤 실행 0건 = 원장 효력 기준 실측 대기(VMO 효력 뒤였던 4화면 143분 체인은 원장 효력 전이라 제외)
    led([{ id: 'D2', status: 'done' }, { id: 'D3', status: 'done' }, { id: 'D4', status: 'done' }]);
    const g2 = get(L.scan());
    chk('원장 단계 2 ② 원장 효력(VMO 효력보다 늦음) 뒤 실행 0건 = 실측 대기 · 4401~4424 표본 4건과 U30 은 원장 효력 전이라 근거 아님', !!g2 && g2.wait === true && /실측 대기/.test(g2.waitLabel) && /목적 원장 checklistTime 효력/.test(g2.why) && /효력 뒤 실행 0건/.test(g2.why) && /효력 전 지적 4건 제외/.test(g2.why), JSON.stringify(g2 && { label: g2.waitLabel, why: g2.why }));
    // ③ 원장 효력 뒤 1판 94분 = 나옴
    const R = now - 10 * H; evW(old4.concat([{ ms: R - 335 * 60000 + 94 * 60000, type: 'step.end', runId: 'SCP0005_new', status: 'OK', stepKey: 'checklist:2:--docs' }, chainEnd(R, 'SCP0005', 'SCP0005_new', 335 * 60000)]));
    const g3 = get(L.scan()); const r3 = g3 ? g3.evidence.filter(e => e.src === 'run') : [];
    chk('원장 단계 2 ③ 원장 효력 뒤 1판 94분 1건 = L4|useraxis|checklistTime 나옴(효력 전 4건 제외)', !!g3 && !g3.wait && r3.length === 1 && /SCP0005 1판 94분\(목표 30분\)/.test(r3[0].what), JSON.stringify(g3 && { run: r3.map(e => e.what), why: g3.why }));
    // ④ 원장 출처가 창 로드 기다림(reload)이고 그 뒤 창 로드 없음 = 효력 대기
    led([], { sources: [{ kind: 'changelog', ref: 'x', at: loc(now - 1 * H), reload: true }] }); const actF = path.join(od, 'activations.jsonl'); const act0 = fs.existsSync(actF) ? fs.readFileSync(actF, 'utf8') : null; fs.writeFileSync(actF, JSON.stringify({ ms: now - 2 * H, pid: 1 }) + '\n');
    const g4 = get(L.scan());
    chk('원장 단계 2 ④ 원장 효력 전(reload 출처 뒤 창 로드 없음) = 효력 대기', !!g4 && g4.wait === true && /^효력 대기: 목적 원장/.test(g4.waitLabel), JSON.stringify(g4 && g4.waitLabel));
    if (act0 == null) fs.rmSync(actF, { force: true }); else fs.writeFileSync(actF, act0);
    // ⑤ 원장 없음 = 종전 경로(VMO 안 효력 기준, 4건 143분 1판 초과로 나옴)
    fs.rmSync(plf, { force: true }); const g5 = get(L.scan());
    chk('원장 단계 2 ⑤ 원장 없음 = 종전 경로(VMO 안 효력 기준 · 1판 94분 1건 = 초과 근거)', !!g5 && !g5.wait && g5.evidence.filter(e => e.src === 'run').length === 1 && /같은 목적 개선안 20261123000419_VISION/.test(g5.why), JSON.stringify(g5 && g5.why));
    // 개선안 20261126174143_SELF(단계 3): 사용자 중지(stopped)이면서 1판 없는 실행 = 1판 전 중지(초과 근거 아님, 표시는 남김) · 동시 실행 화면 수. 표본 = SSP0005_1795535760347 등 4화면 동시(11-25 00:56 시작, 03:19 중지, 143분)
    const st = g5 ? g5.evidence.filter(e => e.src === 'stop') : [];
    chk('원장 단계 3 1판 전 중지 4건(SSP0005 포함) = 초과 근거에서 빠지고 근거 표시에 남음 · 동시 실행 4화면 · 사유에 제외 건수', st.length === 4 && st.some(e => /SSP0005 1판 전 중지 · 체인 143분/.test(e.what) && /동시 실행 4화면/.test(e.what) && /초과 근거 아님/.test(e.what)) && /1판 전 중지 4건 제외/.test(g5.why), JSON.stringify(st.map(e => e.what)));
    evW(old4.map(x => Object.assign({}, x, { stopped: false })));
    const g6 = get(L.scan());
    chk('원장 단계 3 중지 아닌 1판 없는 143분 실행 = 종전대로 1판 초과 근거(4건)', !!g6 && g6.evidence.filter(e => e.src === 'run').length === 4 && !g6.evidence.some(e => e.src === 'stop'), JSON.stringify(g6 && g6.why));
    props.splice(props.findIndex(x => x.id === '20261123000419_VISION'), 1); fs.rmSync(evf, { force: true }); fs.writeFileSync(ucf, keep);
    { const lad = L.readLadder(); delete lad.bundles[K]; fs.writeFileSync(path.join(od, 'ladder.json'), JSON.stringify(lad)); } }
  // 개선안 20261126175507_SELF(L4 원장 20261126001222_VISION 단계 4): L4-1 도 원장 효력 거름 · 목적 문구 묶음과 같은 축 묶음을 원장 목적 키(aliases)로 1묶음
  //   표본 = 전역 Overall Review 3회(11-18~11-20, 'CheckList 화면 1개 10분, 길어야 30분 안에 끝남' 어긋남) + 같은 목적 키 지적 3건
  { const H = 3600000; const at = ms => loc(ms).slice(0, 16).replace('T', ' '); const ucf = path.join(root, 'tools/VibeManager/user_checks.json'); const keep = fs.readFileSync(ucf, 'utf8'); const plf = path.join(od, 'purpose_ledger.json');
    const PKEY = 'L4|purpose|CheckList화면1개10분길어야30분안에'; const K = 'L4|useraxis|checklistTime';
    const led = (items, effAt) => W('.vibe/orch/purpose_ledger.json', { purposes: { checklistTime: { title: 'CheckList 30분', concept: '행 단위 해소', aliases: ['CheckList 화면 1개 10분, 길어야 30분 안에 끝남'], sources: [{ kind: 'plan', ref: 'p', at: effAt }], items } } });
    const U = (id, ms) => ({ id, at: at(ms), quote: `지적 ${id}`, detector: 'chainTarget', purpose: 'checklistTime', status: 'active' });
    W('tools/VibeManager/user_checks.json', { items: [] });
    const g0 = L.scan(); chk('원장 단계 4 원장 없음 = 종전 목적 문구 묶음(L4|purpose|CheckList…)', g0.some(x => x.key === PKEY) && !g0.some(x => x.key === K), JSON.stringify(g0.filter(x => /^L4/.test(x.key)).map(x => x.key)));
    led([{ id: 'D2', status: 'open' }], '2026-11-17T09:00:00+09:00');
    const g1 = L.scan(); const b1 = g1.find(x => x.key === K);
    chk('원장 단계 4 ① 남은 구현 = 목적 문구 묶음이 원장 키 1묶음(구현 대기)으로 · L4|purpose 없음', !g1.some(x => x.key === PKEY) && b1 && b1.wait && /^구현 대기/.test(b1.waitLabel) && b1.evidence.some(e => e.src === 'vision') && b1.evidence.some(e => e.src === 'ledger'), JSON.stringify(b1 && { w: b1.waitLabel, ev: b1.evidence.map(e => e.src) }));
    led([{ id: 'D2', status: 'done' }], '2026-11-17T09:00:00+09:00'); W('tools/VibeManager/user_checks.json', { items: [U('U70', now - 30 * H), U('U71', now - 20 * H), U('U72', now - 10 * H)] });
    const g2 = L.scan(); const b2 = g2.filter(x => x.key === K);
    chk('원장 단계 4 ② 원장 효력(11-17) 뒤 목적 어긋남 3회 + 같은 축 지적 3건 = 2묶음이 1묶음 · 근거 vision 과 user 둘 다 · 사유 이어 붙임', b2.length === 1 && !g2.some(x => x.key === PKEY) && !b2[0].wait && b2[0].evidence.some(e => e.src === 'vision') && b2[0].evidence.some(e => e.src === 'user') && / \/ /.test(b2[0].why), JSON.stringify(b2[0] && { t: b2[0].title, why: b2[0].why }));
    led([], '2026-11-21T09:00:00+09:00'); W('tools/VibeManager/user_checks.json', { items: [] });
    const g3 = L.scan();
    chk('원장 단계 4 ③ 원장 효력(11-21)이 판정 3회 뒤 = 목적 묶음 없음(효력 전 판정 제외)', !g3.some(x => x.key === K || x.key === PKEY), JSON.stringify(g3.filter(x => /^L4/.test(x.key)).map(x => x.key)));
    fs.rmSync(plf, { force: true }); fs.writeFileSync(ucf, keep); }
  // 개선안 20261126131312_SELF(L4 원장 20261125000616_VISION 단계 1): 목적 연속 계산에서 같은 목적 반영 L4 안 효력 전 판정은 빼고 셈
  //   같은 목적 L4 안 연결 = plans.json 같은 목적 원장의 related(PV1). 시각은 지금 기준 상대값
  { const H = 3600000; const EFF = now - 40 * H; const PK = 'L4|purpose|VM고정문구가문장규칙을지킴'; const vd = path.join(od, 'vision'); const plf = path.join(vd, 'plans.json'); const plKeep = fs.existsSync(plf) ? fs.readFileSync(plf, 'utf8') : null; const made = [];
    const run = ms => { const s = loc(ms); const n = `${s.slice(0, 19).replace(/[-:]/g, '').replace('T', '_')}.json`; made.push(n); W(`.vibe/orch/vision/${n}`, { at: s, purposes: [{ purpose: 'VM 고정 문구가 문장 규칙을 지킴', verdict: '어긋남', evidence: `시험 ${n}` }, { purpose: 'CheckList 화면 1개 10분, 길어야 30분 안에 끝남', verdict: '어긋남' }] }); };
    [50, 49, 48, 47].forEach(h => run(now - h * H));
    W('.vibe/orch/vision/plans.json', { plans: { PL1: { id: 'PL1', proposal: 'PL1', axis: 'VM고정문구가문장규칙을지킴', keys: [PK], status: 'open', related: ['PV1'], absorbed: [], steps: [] } } });
    props.push({ id: 'PV1', status: 'applied', level: 'L4', impact: 'core', appliedMs: EFF, title: '개념 재정립: VM 고정 문구 문장 규칙 1차', evidence: '', targets: ['tools/Docs/doc_style.py'], history: [] });
    const g6 = L.scan().find(x => x.key === PK); const pv = props.splice(props.findIndex(x => x.id === 'PV1'), 1)[0]; const g6o = L.scan().find(x => x.key === PK); props.push(pv);
    chk('반영 L4 효력 전 판정 4건 → 묶음 안 올림', !g6 && !!g6o && /어긋남 4회 연속/.test(g6o.title), JSON.stringify({ with: g6 && g6.title, without: g6o && g6o.title }));
    [30, 29, 28].forEach(h => run(now - h * H));
    const g7 = L.scan().find(x => x.key === PK); const v7 = g7 ? g7.evidence.filter(e => e.src === 'vision') : [];
    chk('효력 뒤 어긋남 3건 → 올림', !!g7 && !g7.wait && v7.length === 3 && v7.every(e => e.ms > EFF) && /PV1 효력/.test(g7.why) && /효력 전 판정 4건 제외/.test(g7.why) && (g7.why.match(/·/g) || []).length <= 1, JSON.stringify(g7 && { title: g7.title, why: g7.why, n: v7.length }));
    props.splice(props.findIndex(x => x.id === 'PV1'), 1); for (const n of made) fs.rmSync(path.join(vd, n), { force: true }); if (plKeep != null) fs.writeFileSync(plf, plKeep); else fs.rmSync(plf, { force: true }); }
  // 개선안 20261123000946_VISION: 반영 완료와 효력 시작 분리 · 효력 시각은 orch-improve.js effectiveMsOf(공용)
  //   사례 1 = L4|struct|applyfail|doc_style.py: 근거 반영 실패 2건(232523_SELF 11-19 23:45, 23:55) · 구조 개선안 000421_SELF needsReload 반영 11-22 00:21 · 마지막 창 로드 11-21 01:59:17
  //   사례 3 = L4|struct|edits|workbench.js: S9 반복 수정 82건 · 구조 개선안 000646_SELF needsReload 반영 11-22 00:48 · 같은 창 로드
  //   7일 창 안에서 재현하려고 시각을 지금 기준 상대값으로 옮김(간격 유지: 실패 → 마지막 창 로드 → 반영)
  { const IM = require(path.join(dir, 'orch-improve')); improve.effectiveMsOf = IM.effectiveMsOf;
    const H = 3600000; const LD = now - 50 * H; const AP1 = now - 30 * H; const AP3 = AP1 + 27 * 60000;
    fs.writeFileSync(fx('activations.jsonl'), JSON.stringify({ ms: LD, pid: 1 }) + '\n' + JSON.stringify({ ms: AP3 + 60000, kind: 'lock.stopclean' }) + '\n');
    props.push({ id: 'C1S', status: 'applied', needsReload: true, appliedMs: AP1, title: 'verify 작성 규칙 공용화(000421_SELF)', targets: ['tools/VibeManager/orch-improve.js'], history: [] });
    props.push({ id: 'C3S', status: 'applied', needsReload: true, appliedMs: AP3, title: '반복 수정 결함 절 집계(000646_SELF)', targets: ['tools/VibeManager/orch-ladder.js'], history: [] });
    props.push({ id: 'C1F', status: 'apply-failed', title: '문장 검사 .js 주석 제외(232523_SELF)', targets: ['tools/Docs/doc_style.py'], history: [{ at: loc(now - 72 * H), what: '반영 실패. 검증 실패' }, { at: loc(now - 71 * H), what: '반영 실패. 게이트' }] });
    { const l = L.readLadder(); l.bundles['L3|applyfail|doc_style.py'] = { key: 'L3|applyfail|doc_style.py', runs: [{ ms: AP1 - 60000, proposal: 'C1S' }], status: 'open' }; l.bundles['L3|edits|workbench.js'] = { key: 'L3|edits|workbench.js', runs: [{ ms: AP3 - 60000, proposal: 'C3S' }], status: 'open' }; ladW(l); }
    W('.vibe/orch/selfcheck/result.json', { checks: { S9: { items: [{ key: 'S9|file|workbench.js', what: 'workbench.js 7일 안 변경 기록 82건' }] } } });
    const c10 = L.scan(); const k10 = c10.map(x => x.key); const why = k => (c10.find(x => x.key === k) || {}).why || '';
    chk('효력 (2) 사례 1, 3 근거 입력 → L4|struct|applyfail|doc_style.py, L4|struct|edits|workbench.js 없음 · L3 에 효력 전 보류', !k10.includes('L4|struct|applyfail|doc_style.py') && !k10.includes('L4|struct|edits|workbench.js') && /C1S .*효력 전/.test(why('L3|applyfail|doc_style.py')) && /C3S .*효력 전/.test(why('L3|edits|workbench.js')), k10.join(','));
    const LD2 = AP3 + 2 * H; fs.appendFileSync(fx('activations.jsonl'), JSON.stringify({ ms: LD2, pid: 2 }) + '\n');
    props.find(x => x.id === 'C1F').history.push({ at: loc(now - 20 * H), what: '반영 실패. 검증 실패' }, { at: loc(now - 19 * H), what: '반영 실패. 게이트' });
    const c11 = L.scan(); const s11 = c11.find(x => x.key === 'L4|struct|applyfail|doc_style.py');
    chk('효력 (2) 반대: 창 로드 뒤(효력 시작) 반영 실패 2건 입력 → L4|struct|applyfail|doc_style.py 유지 · 근거 = 효력 뒤 2건', !!s11 && s11.evidence.filter(e => e.src === 'apply').length === 2 && /효력/.test(s11.why), c11.map(x => x.key).join(','));
    // L4 원장 20261126001528_VISION 단계 3: edits 묶음 L4 올림 = 구조 개선안 재발 서명(recurSig) 기준 · 서명 없으면 L3 재진단 대상
    { const why3 = cs => (cs.find(x => x.key === 'L3|edits|workbench.js') || {}).why || '';
      const c12 = L.scan(); chk('단계 3: 서명 없는 구조 개선안 C3S = L4|struct|edits|workbench.js 없음 · L3 에 서명 없음 표시', !c12.some(x => x.key === 'L4|struct|edits|workbench.js') && /C3S 에 재발 서명 없음/.test(why3(c12)), why3(c12));
      const c3 = props.find(x => x.id === 'C3S'); c3.recurSig = { rules: ['R14'], funcs: [{ file: 'workbench.js', fn: 'endRun' }], events: [] };
      W('.vibe/orch/incidents/T_R14_before.json', { id: 'T_R14_before', rule: 'R14', ms: LD2 - 60000 });
      const c13 = L.scan(); chk('단계 3: 서명 있음 · 효력 전 R14 만 = 재발 0 → L4 없음 · why 서명 재발 0건', !c13.some(x => x.key === 'L4|struct|edits|workbench.js') && /서명 재발 0건/.test(why3(c13)), why3(c13));
      W('.vibe/orch/incidents/T_R14_after.json', { id: 'T_R14_after', rule: 'R14', ms: LD2 + 60000 }); W('.vibe/orch/incidents/T_R11_after.json', { id: 'T_R11_after', rule: 'R11', ms: LD2 + 120000 });
      // 개선안 20261210015831_SELF: 효력 뒤 1건 ≤ 효력 전 1건 = 재발 아님. 효력 뒤 2건이면 L4
      const c14a = L.scan(); chk('효력 뒤 R14 1건 ≤ 효력 전 1건 = L4 없음 · why 에 두 건수', !c14a.some(x => x.key === 'L4|struct|edits|workbench.js') && /효력 뒤 1건 ≤ 효력 전 1건/.test(why3(c14a)), why3(c14a));
      W('.vibe/orch/incidents/T_R14_after2.json', { id: 'T_R14_after2', rule: 'R14', ms: LD2 + 90000 });
      const c14 = L.scan(); const s14 = c14.find(x => x.key === 'L4|struct|edits|workbench.js');
      chk('단계 3: 효력 뒤 서명 규칙 R14 2건(효력 전 1건) = L4|struct|edits|workbench.js · 근거 = 재발 사건 2건 + 구조 개선안 · 서명 밖 R11 은 안 셈', !!s14 && s14.evidence.filter(e => e.src === 'recur').length === 2 && s14.evidence.slice(0, 2).every(e => /T_R14_after/.test(e.what)) && /서명 재발 2건\(R14 2\) · 효력 전 같은 길이 구간 1건/.test(s14.why), s14 ? s14.why : c14.map(x => x.key).join(','));
      // 개선안 20261202065759_SELF: funcs 만 있는 서명 = 재발 미측정 · 효력 뒤 올라온 안의 funcs 가 같은 파일:함수 = 함수 겹침 N건(표시만)
      c3.recurSig = { rules: [], funcs: ['workbench.js:endRun'], events: [] };
      const c15 = L.scan(); chk('서명 funcs 만 = why 재발 미측정 · 서명 재발 0건 없음 · L4 없음', !c15.some(x => x.key === 'L4|struct|edits|workbench.js') && /재발 미측정/.test(why3(c15)) && !/서명 재발 0건/.test(why3(c15)) && !/함수 겹침/.test(why3(c15)), why3(c15));
      props.push({ id: 'T99_SELF', status: 'open', ms: LD2 + 60000, title: '겹침 시험', recurSig: { rules: [], funcs: [{ file: 'workbench.js', fn: 'endRun' }], events: [] }, targets: ['tools/VibeManager/workbench.js'], history: [] });
      props.push({ id: 'T98_SELF', status: 'open', ms: LD2 - 60000, title: '효력 전 겹침', recurSig: { rules: [], funcs: ['workbench.js:endRun'], events: [] }, targets: ['tools/VibeManager/workbench.js'], history: [] });
      const c16 = L.scan(); chk('효력 뒤 안 1개 funcs 같은 파일:함수 = 함수 겹침 1건 · 효력 전 안 제외 · L4 없음', !c16.some(x => x.key === 'L4|struct|edits|workbench.js') && /함수 겹침 1건\(표시만\)/.test(why3(c16)), why3(c16));
      for (const id of ['T99_SELF', 'T98_SELF']) props.splice(props.findIndex(x => x.id === id), 1);
      chk('structPrompt 서명 지시에 R12| 포함', /R12\|/.test(L.structPrompt({ key: 'L3|edits|x.js' })), '');
      for (const n of ['T_R14_before', 'T_R14_after', 'T_R14_after2', 'T_R11_after']) try { fs.unlinkSync(path.join(root, '.vibe', 'orch', 'incidents', `${n}.json`)); } catch { }
      delete c3.recurSig; }
    // (3) 판정 코드가 설치본보다 오래됨(staleFiles 에 orch-ladder.js) → L3·L4 AI 진단 호출 0, dayRuns 증가 0, 원장 hold 기록
    improve.codeInfo = () => ({ staleFiles: [{ file: 'orch-ladder.js', mtime: 'x' }, { file: 'workbench.js', mtime: 'x' }] }); improve.reloadWait = () => ({ n: 17, oldestAt: '2026-11-21T02:10:00+09:00', ids: [] });
    const dr0 = L.readLadder().dayRuns; calls = [];
    const t9 = await L.tick({ manual: true }); const lad9 = L.readLadder(); const sm9 = L.summary();
    chk('효력 (3) staleFiles 에 orch-ladder.js → AI 진단 호출 0 · dayRuns 증가 0 · 보류 건수 > 0 · 원장 hold', calls.length === 0 && t9.ran.length === 0 && t9.held > 0 && lad9.dayRuns === dr0 && lad9.hold && lad9.hold.files.join(',') === 'orch-ladder.js' && /판정 코드/.test(t9.holdWhy || ''), JSON.stringify({ calls: calls.length, t9, dr0, dr: lad9.dayRuns, hold: lad9.hold }));
    chk('효력: 화면 요약에 로드 대기 건수 · 보류 표시', sm9.reload && sm9.reload.n === 17 && sm9.reload.oldestAt && sm9.hold && sm9.hold.files[0] === 'orch-ladder.js', JSON.stringify({ reload: sm9.reload, hold: sm9.hold }));
    improve.codeInfo = () => ({ staleFiles: [{ file: 'workbench.js', mtime: 'x' }] }); calls = [];
    const t10 = await L.tick({ manual: true });
    chk('효력 (3) 반대: 판정 코드 아닌 파일만 로드 대기 → 진단 진행 · hold 지움', calls.length > 0 && t10.ran.length > 0 && !t10.held && !L.readLadder().hold, JSON.stringify({ calls: calls.length, ran: t10.ran.map(r => r.key) }));
    delete improve.codeInfo; delete improve.reloadWait; }
  // 개선안 20261130063643_SELF: 원장에 있던 반복 수정 파일이 상위 3개 밖으로 밀림 = 대기(resolved 아님). 표본 = 11-29 19:29:21 facts_lockrules.py(README.md 에 밀림, 결함 14건)
  { const ladF = path.join(od, 'ladder.json'); const ladKeep = fs.readFileSync(ladF, 'utf8'); const resF = path.join(root, '.vibe/orch/selfcheck/result.json'); const resKeep = fs.readFileSync(resF, 'utf8'); const stF = path.join(root, '.vibe/orch/history/stats.json'); const KF = 'L3|edits|facts_lockrules.py';
    const s9W = o => W('.vibe/orch/selfcheck/result.json', { checks: { S9: { items: Object.entries(o).map(([f, n]) => ({ key: `S9|file|${f}`, what: `${f} 7일 안 변경 기록 ${n}건` })) } } });
    const AT = '2026-11-29T19:29:21+09:00'; const bk = (key, o) => Object.assign({ key, level: key.slice(0, 2), kind: 'edits', title: 't', evidence: [], status: 'open', firstAt: '2026-11-29T18:06:15+09:00', runs: [] }, o || {});
    const go = (bs, o) => { const l = { bundles: {} }; for (const b of bs) l.bundles[b.key] = b; ladW(l); s9W(o); const u = L.update(L.scan()); return { u, b: L.readLadder().bundles }; };
    const four = { 'workbench.js': 31, 'orch-usercheck.js': 17, 'README.md': 15, 'facts_lockrules.py': 14 };
    let r = go([bk(KF, { resolvedAt: AT })], four); let b = r.b[KF];
    chk('상위 3개 밖 ① 3위 → 4위 = status wait, resolvedAt 새로 쓰지 않음, 진단 목록에 없음', b.status === 'wait' && b.statusLabel === '상위 3개 밖' && b.resolvedAt === AT && !r.u.fresh.some(x => x.key === KF) && r.u.fresh.some(x => x.key === 'L3|edits|README.md') && /14건/.test(b.title), JSON.stringify(b));
    r = go([b], four); chk('상위 3개 밖 ①-2 다음 회차도 wait 유지', r.b[KF].status === 'wait');
    r = go([r.b[KF]], { 'workbench.js': 31, 'facts_lockrules.py': 16, 'README.md': 15, 'orch-usercheck.js': 14 }); chk('상위 3개 밖 ①-3 다시 상위 = open, 진단 목록에 있음, 표시 지움', r.b[KF].status === 'open' && !r.b[KF].statusLabel && r.u.fresh.some(x => x.key === KF));
    r = go([bk(KF)], Object.assign({}, four, { 'facts_lockrules.py': 3 })); chk('상위 3개 밖 ② 결함 수 3건(기준 4 아래) = resolved', r.b[KF].status === 'resolved' && !!r.b[KF].resolvedAt);
    r = go([], four); chk('상위 3개 밖 ③ 원장에 없던 4위 파일 = 묶음 없음', !r.b[KF] && !!r.b['L3|edits|README.md']);
    r = go([bk(KF, { status: 'resolved', resolvedAt: AT })], four); chk('상위 3개 밖 ③-2 resolved 묶음 = 다시 열지 않음', r.b[KF].status === 'resolved' && r.b[KF].resolvedAt === AT);
    props.push({ id: 'TOPS', status: 'applied', appliedMs: now - 5 * 3600000, title: '구조 보완', recurSig: { rules: ['R14'], funcs: [], events: [] }, targets: ['x.py'], history: [] }); W('.vibe/orch/incidents/T_R14_top.json', { id: 'T_R14_top', rule: 'R14', ms: now - 3600000 });
    const run = { runs: [{ ms: now - 48 * 3600000, proposal: 'TOPS' }] };
    r = go([bk(KF, run)], four); chk('상위 3개 밖 ④ 대기 후보는 L4 로 올리지 않음(서명 재발 있어도)', r.b[KF].status === 'wait' && !r.b[`L4|struct|edits|facts_lockrules.py`], Object.keys(r.b).join(','));
    r = go([bk('L4|struct|edits|facts_lockrules.py', run)], four); chk('상위 3개 밖 ④-2 L4|struct 로 열려 있던 파일도 wait(L4 유지)', r.b['L4|struct|edits|facts_lockrules.py'].status === 'wait' && r.b['L4|struct|edits|facts_lockrules.py'].level === 'L4' && !r.b[KF]);
    W('.vibe/orch/history/stats.json', { repeatFiles: [{ file: 'facts_lockrules.py', count: 7, defect: 7, request: 0, style: 0 }] }); const three = { 'workbench.js': 31, 'orch-usercheck.js': 17, 'README.md': 15 };
    r = go([bk(KF)], three); chk('상위 3개 밖 ⑤ S9 항목(12개까지) 밖, 이력 집계 결함 7건 = wait', r.b[KF].status === 'wait' && /7건/.test(r.b[KF].title));
    // 개선안 20261130112708_SELF: repeatFiles(결함 5건부터)에 없는 파일 = stats.json byFile 의 kindDays.defect 최근 7일 건수로 판정
    const back = n => { const d = new Date(); return loc(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 12).getTime()).slice(0, 10); };
    const stW = (defect, rep, ms) => W('.vibe/orch/history/stats.json', Object.assign({ repeatFiles: rep || [], byFile: { 'facts_lockrules.py': { days: defect, kindDays: { defect } } } }, ms ? { ms } : {}));
    stW({ [back(0)]: 1, [back(1)]: 1, [back(6)]: 2 }); r = go([bk(KF)], three); chk('결함 4건 ① repeatFiles 없음, 최근 7일 결함 4건, 원장 open = wait, 진단 목록에 없음', r.b[KF].status === 'wait' && r.b[KF].statusLabel === '반복 수정 표 밖' && /결함 수정 4건/.test(r.b[KF].title) && !r.u.fresh.some(x => x.key === KF), JSON.stringify(r.b[KF]));
    r = go([r.b[KF]], three); chk('결함 4건 ①-2 다음 회차도 wait 유지', r.b[KF].status === 'wait');
    stW({ [back(0)]: 1, [back(1)]: 2 }); r = go([bk(KF)], three); chk('결함 4건 ② 최근 7일 결함 3건 = resolved', r.b[KF].status === 'resolved' && !!r.b[KF].resolvedAt);
    stW({ [back(0)]: 3, [back(7)]: 5, '': 4 }); r = go([bk(KF)], three); chk('결함 4건 ③ 7일 밖과 일자 없는 절은 세지 않음 = resolved', r.b[KF].status === 'resolved');
    stW({ [back(20)]: 4 }, [], now - 20 * 86400000); r = go([bk(KF)], three); chk('결함 4건 ④ 집계가 오래됐어도 7일은 지금 기준 = resolved', r.b[KF].status === 'resolved');
    stW({ [back(0)]: 4 }); r = go([], three); chk('결함 4건 ⑤ 원장에 없던 파일 = 묶음 없음', !r.b[KF]);
    r = go([bk(KF, { status: 'resolved', resolvedAt: AT })], three); chk('결함 4건 ⑤-2 resolved 묶음 = 다시 열지 않음', r.b[KF].status === 'resolved' && r.b[KF].resolvedAt === AT);
    // 개선안 20261130114222_SELF: 이력 집계(stats.json)에 byFile, kindDays 가 있으면 후보와 결함 수를 집계에서만 얻음. 표본 = 11-30 11:37:10 집계, S9 문구 11:36:46(옛 12건). 일자는 11-30 기준 상대값
    const oldS9 = { 'orch-watch.js': 12, 'facts_lockrules.py': 14, 'orch-selfcheck.js': 11, 'orch-history.js': 11 }; const rep = [['facts_lockrules.py', 14], ['orch-selfcheck.js', 11], ['orch-history.js', 11]].map(([file, n]) => ({ file, count: n, defect: n, request: 0, style: 0 }));
    const watchBf = { 'orch-watch.js': { days: {}, kindDays: { defect: { [back(4)]: 3, [back(8)]: 1, [back(10)]: 8, [back(11)]: 2 } } } };
    const KO = 'L3|edits|orch-watch.js'; W('.vibe/orch/history/stats.json', { at: AT, repeatFiles: rep, byFile: watchBf }); r = go([bk(KO)], oldS9);
    chk('집계 한 곳 ① S9 문구 orch-watch.js 12건, 집계 최근 7일 결함 3건 = 후보 없음, 원장 resolved', r.b[KO].status === 'resolved' && !r.u.fresh.some(x => x.key === KO), JSON.stringify(r.b[KO]));
    chk('집계 한 곳 ② 대조: facts_lockrules.py 14건, orch-selfcheck.js 11건, orch-history.js 11건 = 후보 유지', rep.every(x => r.u.fresh.some(y => y.key === `L3|edits|${x.file}` && y.evidence[0].defect === x.defect)), JSON.stringify(r.u.fresh.filter(x => /edits/.test(x.key)).map(x => x.title)));
    W('.vibe/orch/history/stats.json', { byFile: Object.assign({ 'orch-history.js': { days: {}, kindDays: { defect: { [back(0)]: 6, [back(3)]: 5, [back(7)]: 9 }, request: { [back(1)]: 2 } } } }, watchBf) }); r = go([bk(KO)], oldS9);
    chk('집계 한 곳 ③ repeatFiles 없는 집계 = byFile 최근 7일 합(orch-history.js 11건, 요청 2건), orch-watch.js 후보 없음', r.b[KO].status === 'resolved' && r.u.fresh.filter(x => /^L3\|edits/.test(x.key)).map(x => x.title).join() === 'orch-history.js 7일 결함 수정 11건 · 요청 2건, 문구 0건(표시만)', JSON.stringify(r.u.fresh.filter(x => /edits/.test(x.key)).map(x => x.title)));
    fs.rmSync(stF, { force: true }); props.splice(props.findIndex(x => x.id === 'TOPS'), 1); fs.rmSync(path.join(root, '.vibe/orch/incidents/T_R14_top.json'), { force: true }); fs.writeFileSync(ladF, ladKeep); fs.writeFileSync(resF, resKeep); }
  // 개선안 20261130090553_SELF: 앞선 진단이 있는 L3 반복 수정 묶음 = 진단 다음 날부터의 결함 절이 기준 수 이상일 때만 다시 진단. 표본 = stats.json workbench.js kindDays.defect(11-30 08:34:50), 마지막 진단 2026-11-26 16:40:34
  { const ladF = path.join(od, 'ladder.json'); const ladKeep = fs.readFileSync(ladF, 'utf8'); const resF = path.join(root, '.vibe/orch/selfcheck/result.json'); const resKeep = fs.readFileSync(resF, 'utf8'); const KW = 'L3|edits|workbench.js';
    W('.vibe/orch/selfcheck/result.json', { checks: { S9: { items: [{ key: 'S9|file|workbench.js', what: 'workbench.js 7일 안 변경 기록 31건' }] } } });
    const D0 = { '2026-11-25': 3, '2026-11-26': 2, '2026-11-27': 2 }; const RUN = { ms: 1795678834413, level: 'L3', proposal: '20261126164030_SELF' };
    const go = (bs, byFile) => { L.init({ history: { stats: () => ({ byFile }) } }); const l = { bundles: {} }; for (const b of bs) l.bundles[b.key] = b; ladW(l); const u = L.update(L.scan()); return { u, b: L.readLadder().bundles[KW], all: L.readLadder().bundles }; };
    const bk = runs => ({ key: KW, level: 'L3', kind: 'edits', title: 't', evidence: [], status: 'open', firstAt: '2026-11-22T00:00:00+09:00', runs }); const F = (dd, kd) => ({ 'workbench.js': Object.assign({ days: dd }, kd === false ? {} : { kindDays: { defect: dd } }) });
    let r = go([bk([RUN])], F(D0)); chk('새 결함 ① 진단 뒤 결함 2건 = 진단 목록에 없음, wait, 표시', !r.u.fresh.some(x => x.key === KW) && r.b.status === 'wait' && r.b.statusLabel === '새 결함 2건(기준 4)', JSON.stringify(r.b));
    r = go([r.b], F(D0)); chk('새 결함 ①-2 다음 회차도 wait 유지(resolved 아님)', r.b.status === 'wait' && !r.b.resolvedAt && r.b.runs.length === 1);
    r = go([r.b], F(Object.assign({ '2026-11-28': 2 }, D0))); chk('새 결함 ② 11-28 2건을 더해 4건 = 진단 목록에 있음, open, 표시 지움', r.u.fresh.some(x => x.key === KW) && r.b.status === 'open' && !r.b.statusLabel, JSON.stringify(r.b));
    r = go([bk([{ ms: now - 3600000 }])], F({ '2099-01-01': 9 })); chk('새 결함 ②-2 기준 이상이어도 24시간 간격 조건은 종전', !r.u.fresh.some(x => x.key === KW) && r.b.status === 'open');
    r = go([bk([])], F(D0)); chk('새 결함 ③ 앞선 진단 없음 = 진단 목록에 있음', r.u.fresh.some(x => x.key === KW) && r.b.status === 'open');
    r = go([bk([RUN])], F(D0, false)); chk('새 결함 ④ 결함 절 일자 집계 없음 = 종전대로 진단', r.u.fresh.some(x => x.key === KW));
    r = go([bk([RUN])], {}); chk('새 결함 ④-2 파일 집계 없음 = 종전대로 진단', r.u.fresh.some(x => x.key === KW));
    props.push({ id: 'NEWD', status: 'applied', appliedMs: now - 5 * 3600000, title: '구조 보완', recurSig: { rules: ['R14'], funcs: [], events: [] }, targets: ['x.js'], history: [] }); W('.vibe/orch/incidents/T_R14_new.json', { id: 'T_R14_new', rule: 'R14', ms: now - 3600000 });
    r = go([bk([Object.assign({}, RUN, { proposal: 'NEWD' })])], F(D0)); chk('새 결함 ⑤ 재발 서명 R14 1건 = L4|struct 로 올라감', !!r.all['L4|struct|edits|workbench.js'] && r.u.fresh.some(x => x.key === 'L4|struct|edits|workbench.js'), Object.keys(r.all).join(','));
    r = go([bk([RUN]), Object.assign(bk([RUN]), { key: 'L3|recur|a.js' })], F(D0)); const ur = L.update([{ key: 'L3|recur|a.js', level: 'L3', kind: 'recur', title: 't', why: 'w', evidence: [] }]); chk('새 결함 ⑥ 다른 종류(recur) 묶음 = 종전대로 진단', ur.fresh.some(x => x.key === 'L3|recur|a.js'));
    props.splice(props.findIndex(x => x.id === 'NEWD'), 1); fs.rmSync(path.join(root, '.vibe/orch/incidents/T_R14_new.json'), { force: true });
    // 개선안 20261202065758_SELF: 재진단 기준 = 앞선 진단 시각과, 그 진단 개선안 중 반영 완료된 안의 효력 시각 중 늦은 쪽. 표본 = L3|edits|orch-selfcheck.js 진단 11-30 11:44:50, 20261130114449_SELF 효력 12-01 08:59:55
    { const T = s => Date.parse(s); const actF = path.join(od, 'activations.jsonl'); const act0 = fs.existsSync(actF) ? fs.readFileSync(actF, 'utf8') : null;
      const R2 = { ms: T('2026-11-30T11:44:50+09:00'), level: 'L3', proposal: 'EFFP', proposals: ['EFFP'] }; const EP = { id: 'EFFP', status: 'applied', needsReload: true, appliedMs: T('2026-11-30T20:00:00+09:00'), title: '자가진단 구조 보완', targets: ['x.js'], history: [] }; props.push(EP);
      fs.writeFileSync(actF, JSON.stringify({ ms: T('2026-12-01T08:59:55+09:00'), pid: 1 }) + '\n');
      r = go([bk([R2])], F({ '2026-12-01': 3, '2026-12-02': 2 })); chk('효력 기준 ① 진단 11-30, 효력 12-01, 결함 12-01 3건 12-02 2건 = 진단 목록에 없음, wait, 새 결함 2건', !r.u.fresh.some(x => x.key === KW) && r.b.status === 'wait' && r.b.statusLabel === '새 결함 2건(기준 4)', JSON.stringify(r.b));
      r = go([bk([R2])], F({ '2026-12-01': 3, '2026-12-02': 2, '2026-12-03': 2 })); chk('효력 기준 ② 효력 뒤 12-02, 12-03 합 4건 = 진단 목록에 있음', r.u.fresh.some(x => x.key === KW) && r.b.status === 'open', JSON.stringify(r.b));
      fs.writeFileSync(actF, ''); r = go([bk([R2])], F({ '2026-12-01': 3, '2026-12-02': 2 })); chk('효력 기준 ③ 반영 완료, 창 로드 기록 없음 = wait, 구조 개선안 효력 전', !r.u.fresh.some(x => x.key === KW) && r.b.status === 'wait' && r.b.statusLabel === '구조 개선안 효력 전', JSON.stringify(r.b));
      EP.status = 'pending'; r = go([bk([R2])], F({ '2026-12-01': 3, '2026-12-02': 2 })); chk('효력 기준 ④ 개선안 미반영 = 앞선 진단 시각 기준(5건) 진단 목록에 있음', r.u.fresh.some(x => x.key === KW) && r.b.status === 'open', JSON.stringify(r.b));
      props.splice(props.indexOf(EP), 1); if (act0 == null) fs.rmSync(actF, { force: true }); else fs.writeFileSync(actF, act0); }
    L.init({ history: { stats: () => null } }); fs.writeFileSync(ladF, ladKeep); fs.writeFileSync(resF, resKeep); }
  // 개선안 20261205140427_SELF: 재발은 걸린 항목 key 와 같은 key 의 반영 안만 셈 · 앞 진단 안 미반영이면 usercheck 묶음 대기
  //   실원장 표본: 항목 S13|U3|idleInc(fail, 12-05 13:47) · 반영 안 20261202051535_SELF selfKey S13|U3|propQueue(효력 12-03 07:24) · 앞 진단 안 20261204030244_SELF, 20261204030245_SELF pending
  { const T = s => Date.parse(s); const resF2 = path.join(od, 'selfcheck', 'result.json'); const ladF2 = path.join(od, 'ladder.json'); const res0 = fs.readFileSync(resF2, 'utf8'); const lad0 = fs.existsSync(ladF2) ? fs.readFileSync(ladF2, 'utf8') : null;
    const itMs = T('2026-12-05T13:47:00+09:00'); const effMs = T('2026-12-03T07:24:00+09:00');
    W('.vibe/orch/selfcheck/result.json', { checks: { S13: { items: [{ key: 'S13|U3|idleInc', uid: 'U3', level: 'fail', what: 'U3 대기 개선안 멈춤', detail: 'd', ms: itMs }] } } });
    const PQ = { id: '20261202051535_SELF', status: 'applied', selfKey: 'S13|U3|propQueue', appliedMs: effMs, title: 'U3 대기열 보완', targets: ['tools/VibeManager/orch-improve.js'], history: [] }; props.push(PQ);
    let cU = L.scan().filter(x => /\|U3$/.test(x.key));
    chk('같은 항목 (가) 항목 S13|U3|idleInc, 반영 안 selfKey S13|U3|propQueue = L3 0건, L2 같은 항목 반영 안 없음', !cU.some(x => x.level === 'L3') && cU.some(x => x.key === 'L2|usercheck|U3' && x.level === 'L2' && /같은 항목 반영 안 없음/.test(x.why)), JSON.stringify(cU.map(x => [x.key, x.why])));
    const IQ = { id: 'IDLEQ', status: 'applied', selfKey: 'S13|U3|idleInc', appliedMs: effMs, title: 'U3 idleInc 보완', targets: ['tools/VibeManager/orch-improve.js'], history: [] }; props.push(IQ);
    cU = L.scan().filter(x => /\|U3$/.test(x.key));
    chk('같은 항목 (나) selfKey S13|U3|idleInc 반영 안 추가 = L3|usercheck|U3 1건 유지', cU.filter(x => x.key === 'L3|usercheck|U3').length === 1 && !cU.some(x => x.key === 'L2|usercheck|U3'), JSON.stringify(cU.map(x => x.key)));
    chk('같은 항목 (나)-2 selfKey 앞부분(S13|U3) 안도 같은 항목으로 셈', (() => { IQ.selfKey = 'S13|U3'; const k = L.scan().map(x => x.key); IQ.selfKey = 'S13|U3|idleInc'; return k.includes('L3|usercheck|U3'); })());
    // (다) 앞 진단 runs[0].proposals pending 2건, 앞 진단 뒤 26시간
    const PP = ['20261204030244_SELF', '20261204030245_SELF'].map(id => ({ id, status: 'pending', title: '구조 개선안', targets: ['x.js'], history: [] })); props.push(...PP);
    const lastMs = now - 26 * 3600000; W('.vibe/orch/ladder.json', { bundles: { 'L3|usercheck|U3': { key: 'L3|usercheck|U3', level: 'L3', kind: 'usercheck', status: 'open', runs: [{ ms: lastMs, level: 'L3', proposal: PP[0].id, proposals: PP.map(x => x.id) }] } } });
    const evNew = [{ src: 'S13', what: 'w', ms: now - 60000, key: 'S13|U3|idleInc' }]; const cand = () => [{ key: 'L3|usercheck|U3', level: 'L3', kind: 'usercheck', title: 't', why: 'w', evidence: evNew }];
    let u = L.update(cand()); let bb = L.readLadder().bundles['L3|usercheck|U3'];
    chk('같은 항목 (다) 앞 진단 안 pending 2건, 26시간 뒤, 새 근거 1건 = fresh 0건, wait, 구조 개선안 반영 대기', !u.fresh.some(x => x.key === 'L3|usercheck|U3') && bb.status === 'wait' && bb.statusLabel === `구조 개선안 반영 대기(${PP.map(x => x.id).join(', ')})`, JSON.stringify(bb));
    PP[0].status = 'apply-failed'; PP[1].status = 'rejected'; u = L.update(cand());
    chk('같은 항목 (다)-2 앞 진단 안이 반영 실패, 반려뿐 = 반영 대기 아님(새 근거 1건 = 진단 목록)', u.fresh.some(x => x.key === 'L3|usercheck|U3'), JSON.stringify(L.readLadder().bundles['L3|usercheck|U3']));
    PP[0].status = 'applied'; PP[0].needsReload = true; PP[0].appliedMs = now - 3600000; const actF = path.join(od, 'activations.jsonl'); const act0 = fs.existsSync(actF) ? fs.readFileSync(actF, 'utf8') : null; fs.writeFileSync(actF, JSON.stringify({ ms: now - 7200000 }) + '\n');
    u = L.update(cand()); bb = L.readLadder().bundles['L3|usercheck|U3'];
    chk('같은 항목 (다)-3 앞 진단 안 반영 완료, 반영 뒤 창 로드 없음 = wait, 구조 개선안 효력 전', !u.fresh.some(x => x.key === 'L3|usercheck|U3') && bb.status === 'wait' && bb.statusLabel === '구조 개선안 효력 전', JSON.stringify(bb));
    PP[0].status = 'rejected'; PP[1].status = 'rejected'; u = L.update(cand());
    chk('같은 항목 (다)-4 앞 진단 안 모두 반려 = 종전대로 진단', u.fresh.some(x => x.key === 'L3|usercheck|U3'));
    for (const x of [PQ, IQ, ...PP]) props.splice(props.indexOf(x), 1);
    if (act0 == null) fs.rmSync(actF, { force: true }); else fs.writeFileSync(actF, act0);
    fs.writeFileSync(resF2, res0); if (lad0 == null) fs.rmSync(ladF2, { force: true }); else fs.writeFileSync(ladF2, lad0); }
  // 개선안 20261210130032_SELF: 진단 결과의 dupOf = 끝나지 않은 같은 대상 안이면 새 안 0건, 그 안 history 1줄. 표본 = 20261205141154_SELF(먼저 올린 안)와 20261205141707_SELF(같은 원인, sig 문구 다름)
  { const ladF3 = path.join(od, 'ladder.json'); const lad3 = fs.existsSync(ladF3) ? fs.readFileSync(ladF3, 'utf8') : null; const KH = 'L3|edits|orch-history.js'; const r3 = reply.L3; const save3 = improve.save; let saved = 0; improve.save = () => { saved++; };
    const FN = [{ file: 'orch-history.js', fn: 'buildStats' }, { file: 'orch-history.js', fn: 'applyRecords' }]; const T1 = ['tools/VibeManager/orch-history.js', 'tools/VibeManager/test/t_orch_history.js'];
    const OP = { id: '20261205141154_SELF', status: 'pending', title: '반복 수정 집계에서 VMO 되돌림 절을 빼고, 같은 개선안의 재반영은 파일마다 1번만 셈', sig: 'history count revert reapply', recurSig: { rules: [], funcs: FN, events: [] }, targets: T1, history: [] };
    const CL = Object.assign({}, OP, { id: 'CLOSED1', status: 'applied', history: [] }); const OT = { id: 'OTHERT', status: 'pending', title: '다른 파일 안', targets: ['tools/VibeManager/orch-watch.js', T1[1]], history: [] }; props.push(OP, CL, OT);
    const B = { key: KH, level: 'L3', kind: 'edits', file: 'orch-history.js', title: 't', why: 'w', evidence: [], status: 'open' };
    const go = async dupOf => { W('.vibe/orch/ladder.json', { bundles: { [KH]: Object.assign({ runs: [] }, B) } }); calls = []; saved = 0; const n0 = added.length;
      const o = { title: '같은 개선안 재반영과 되돌림 절을 반복 수정 결함 건수에서 1번만 셈', impact: 'fix', level: 'L3', evidence: 'orch-history.js buildStats', targets: T1, sig: 'ln|edits|reapply count' }; if (dupOf) o.dupOf = dupOf; reply.L3 = { summary: 's', causes: [], proposals: [o] };
      const d = await L.diagnose(B); return { d, n: added.length - n0, last: added[added.length - 1], run: L.readLadder().bundles[KH].runs[0] }; };
    let x = await go(OP.id); const hh = OP.history[0] || {};
    chk('dupOf ① 끝나지 않은 같은 대상 안 = 새 안 0건, 그 안 history 1줄, runs.proposals 와 runs.dupOf 에 그 id', x.n === 0 && saved === 1 && OP.history.length === 1 && /^진단 사다리 묶음 L3\|edits\|orch-history\.js 같은 원인/.test(hh.what) && hh.evidence === 'orch-history.js buildStats' && !!hh.at && x.run.proposals.join() === OP.id && (x.run.dupOf || []).join() === OP.id && x.d.proposals.join() === OP.id, JSON.stringify({ n: x.n, h: OP.history, run: x.run }));
    const pr = calls[0].prompt; const at = pr.indexOf('[같은 함수 또는 같은 대상'); const sec = at >= 0 ? pr.slice(at) : '';
    chk('dupOf ①-2 진단 입력 = 끝나지 않은 같은 대상 안 목록(id, sig, funcs, 대상)과 dupOf 칸. 닫힌 안, 대상이 안 겹치는 안은 없음', /"dupOf": ""/.test(pr) && sec.includes(`- ${OP.id} | `) && sec.includes('sig: history count revert reapply | funcs: orch-history.js:buildStats, orch-history.js:applyRecords | 대상: tools/VibeManager/orch-history.js') && !sec.includes('CLOSED1') && !sec.includes('OTHERT') && !/dupOf/.test(L.conceptPrompt(Object.assign({}, B, { level: 'L4' }))), sec.slice(0, 400));
    x = await go('CLOSED1'); chk('dupOf ② 닫힌 안(applied) = 종전대로 새 안 1건', x.n === 1 && !CL.history.length && saved === 0 && x.run.proposals.join() === x.last.id && !x.run.dupOf, JSON.stringify(x.run));
    x = await go('OTHERT'); chk('dupOf ③ 시험 파일만 겹치는 안 = 종전대로 새 안 1건', x.n === 1 && !OT.history.length && saved === 0 && !x.run.dupOf, JSON.stringify(x.run));
    x = await go(''); chk('dupOf ④ dupOf 없음 = 종전대로 새 안 1건', x.n === 1 && OP.history.length === 1 && saved === 0 && !x.run.dupOf, JSON.stringify(x.run));
    reply.L3 = r3; if (save3) improve.save = save3; else delete improve.save; for (const q of [OP, CL, OT]) props.splice(props.indexOf(q), 1); if (lad3 == null) fs.rmSync(ladF3, { force: true }); else fs.writeFileSync(ladF3, lad3); }
  // S15
  const sc =require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => p, vmDir: dir, timer: false, incidents: false, autoSync: false, inventory: false, docStyle: false });
  const r = await sc.run(['S15'], '시험'); const k = r.checks.S15;
  chk('S15: 개념 재정립 승인 대기 = 주의 · 집계', k && k.items.some(i => /^S15\|l4\|/.test(i.key) && i.level === 'warn') && k.info.total >= 1, JSON.stringify(k && { st: k.status, keys: k.items.map(i => i.key), info: k.info }));
  // 개선안 20261201022120_SELF_2: L2 묶음은 AI 진단을 하지 않음(orch-ladder.js 원장 기록만) = S15 진단 대기 항목 아님, info.recordOnly 로 셈 · L3 진단 대기는 종전
  { const ladF = path.join(od, 'ladder.json'); const lad0 = fs.existsSync(ladF) ? fs.readFileSync(ladF, 'utf8') : null; const ms = Date.now();
    W('.vibe/orch/ladder.json', { bundles: { 'L2|usercheck|U3': { key: 'L2|usercheck|U3', level: 'L2', kind: 'usercheck', title: 'U3 기록', why: 'w', status: 'open', lastSeenMs: ms, runs: [] }, 'L3|usercheck|U77': { key: 'L3|usercheck|U77', level: 'L3', kind: 'usercheck', title: 'U77 구조', why: 'w', status: 'open', lastSeenMs: ms - 1000, runs: [] } } });
    const r2 = await sc.run(['S15'], '시험'); const k2 = r2.checks.S15; const keys = k2 ? k2.items.map(i => i.key) : []; const dump = JSON.stringify(k2 && { keys, info: k2.info });
    chk('S15: runs 없는 L2 묶음 = S15|wait|L2| 항목 없음 · info.recordOnly 1 · recordOnlyKeys', !keys.some(x => /^S15\|wait\|L2\|/.test(x)) && k2.info.recordOnly === 1 && (k2.info.recordOnlyKeys || []).join() === 'L2|usercheck|U3', dump);
    chk('S15: runs 없는 L3 묶음 = S15|wait|L3| 항목 1건 유지', keys.filter(x => /^S15\|wait\|L3\|/.test(x)).length === 1, dump);
    if (lad0 == null) fs.rmSync(ladF, { force: true }); else fs.writeFileSync(ladF, lad0); }
  // 개선안 20261126165130_SELF(L4 원장 20261126001222_VISION 단계 1): 목적 원장 읽기 = 효력 시각(출처 중 가장 늦은 것, 창 로드 기다림) · 남은 구현 항목 수(원장 + plan_state 목적 키)
  { const T = s => Date.parse(s); const actF = path.join(od, 'activations.jsonl'); const act0 = fs.existsSync(actF) ? fs.readFileSync(actF, 'utf8') : null;
    W('.vibe/orch/purpose_ledger.json', { purposes: { checklistTime: { title: 'CheckList 30분', concept: '행 단위 해소 + D0~D5', sources: [{ kind: 'plan', ref: 'plan.md', at: '2026-11-25T19:00:27+09:00' }, { kind: 'changelog', ref: '체인 소요 개선 2~7', at: '2026-11-26T10:06:00+09:00', reload: true }], items: [{ id: 'D2', status: 'open' }, { id: 'D3', status: 'open' }, { id: 'D4', status: 'done' }] } } });
    fs.writeFileSync(actF, JSON.stringify({ ms: T('2026-11-25T20:55:34+09:00'), pid: 1 }) + '\n');
    let pl = L.purposeLedger(); let c = pl.checklistTime;
    chk('목적 원장: 창 로드 기록이 reload 출처보다 앞 = 효력 전(effMs null) · 남은 항목 D2, D3(done 제외)', c && c.effMs === null && c.effAt === '' && c.remainingN === 2 && c.remaining.join() === 'D2,D3', JSON.stringify(c));
    const actD = path.join(od, 'activations_20261126.jsonl'); // 개선안 20261213140145_SELF: 뒤 창 로드는 날짜 파일에만 있음
    fs.writeFileSync(actD, JSON.stringify({ ms: T('2026-11-26T16:29:09+09:00'), pid: 2 }) + '\n' + JSON.stringify({ kind: 'reload-mark', ms: T('2026-11-26T11:00:00+09:00') }) + '\n');
    c = L.purposeLedger().checklistTime;
    chk('목적 원장: reload 출처 뒤 첫 창 로드(16:29:09) = 효력 시각 · kind 있는 줄 제외', c.effMs === T('2026-11-26T16:29:09+09:00') && /^2026-11-26T16:29:09/.test(c.effAt) && c.sources[1].effMs === c.effMs && c.sources[0].effMs === T('2026-11-25T19:00:27+09:00'), JSON.stringify(c.sources));
    W('tools/Harness/plan_state.json', { plan: '시간 단축', purpose: 'checklistTime', items: [{ name: 'D2a', status: 'todo' }, { name: 'D2b', status: 'done' }] });
    c = L.purposeLedger().checklistTime;
    chk('목적 원장: plan_state 목적 키 같은 남은 항목 더함(3건)', c.remainingN === 3 && c.remaining.includes('plan_state:D2a') && !c.remaining.includes('plan_state:D2b'), JSON.stringify(c.remaining));
    W('tools/Harness/plan_state.json', { plan: '다른 계획', purpose: 'reloadResume', items: [{ name: 'X', status: 'todo' }] });
    chk('목적 원장: 다른 목적 키 계획은 세지 않음', L.purposeLedger().checklistTime.remainingN === 2);
    W('tools/Harness/harness.json', { orch: { ladderMaxPerDay: 10, purposeLedger: false } }); chk('목적 원장: orch.purposeLedger false = 빈 원장', Object.keys(L.purposeLedger()).length === 0);
    W('tools/Harness/harness.json', { orch: { ladderMaxPerDay: 10 } }); fs.rmSync(path.join(od, 'purpose_ledger.json')); chk('목적 원장 파일 없음 = 빈 원장', Object.keys(L.purposeLedger()).length === 0);
    if (act0 == null) fs.rmSync(actF, { force: true }); else fs.writeFileSync(actF, act0); fs.rmSync(actD, { force: true }); fs.rmSync(path.join(root, 'tools', 'Harness', 'plan_state.json'), { force: true }); }
  try { sc.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
