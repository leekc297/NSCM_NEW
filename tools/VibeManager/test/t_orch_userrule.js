// 사용자 지시 규칙 체계 시험(2026-11-23): learn 의 fix-request → user_rules.json · 그림 붙은 프롬프트 · 소급(rulesOnly) · 점검(sweep) → 개선안
//   사용: node test/t_orch_userrule.js <VibeManager 폴더>   (가짜 Claude, 가짜 개선안 모듈 · 실제 Claude 호출 없음)
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'urule-')); const vibeDir = path.join(root, '.vibe'); const vm = path.join(root, 'vm');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ orch: { userRuleEveryHours: 24 } }));
W('vm/user_checks.json', JSON.stringify({ about: '', coveredUntil: '', items: [{ id: 'U1', detector: 'progressShown', status: 'active', symptom: 's' }] }));
const rules0 = JSON.parse(fs.readFileSync(path.join(dir, 'user_rules.json'), 'utf8'));
W('vm/user_rules.json', JSON.stringify({ about: '', categories: rules0.categories, items: [] }));
// 세션 기록: 문자열 프롬프트 1, 그림 붙은 프롬프트(content 배열) 1, 도구 결과(제외) 1
const t0 = Date.parse('2026-11-23T07:00:00Z'); const line = (ms, content) => JSON.stringify({ type: 'user', entrypoint: 'claude-vscode', timestamp: new Date(ms).toISOString(), message: { role: 'user', content } });
W('sess/a.jsonl', [line(t0, 'VMW 의 작성일 칸만 흰 배경이라 튑니다. 보완해주세요'),
  line(t0 + 60000, [{ type: 'text', text: '하단의 캡처 파일 선택 부분이 잘립니다' }, { type: 'image', source: { type: 'base64', data: 'x' } }]),
  line(t0 + 120000, [{ type: 'tool_result', content: 'ok' }])].join('\n') + '\n');
const p = { root, vibeDir };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
let claudeOut = null; const prompts = []; const added = [];
const agent = { withLock: async (id, fn) => fn(), say: () => { }, lastJsonBlock: t => JSON.parse(t), runClaude: async pr => { prompts.push(pr); return { ok: true, code: 0, ms: 1000, log: 'x.log', text: JSON.stringify(claudeOut) }; } };
const imp = { add: (o, src) => { if (added.some(a => a.sig === o.sig)) return { dup: 'x' }; added.push(Object.assign({ src }, o)); return { id: `P${added.length}` }; } };
const ur = require(path.join(dir, 'orch-userrule')); ur.init({ paths: () => p, vmDir: vm, mods: { 'orch-agent': agent, 'orch-improve': imp } });
const uc = require(path.join(dir, 'orch-usercheck')); uc.init({ paths: () => p, vmDir: vm, sessionDirs: [path.join(root, 'sess')], mods: { 'orch-agent': agent, 'orch-improve': imp, 'orch-userrule': ur, 'orch-history': { redact: s => s } }, events: () => [] });
(async () => {
  // 1) 프롬프트 읽기: 그림 붙은 프롬프트 포함, 도구 결과 제외
  const ps = uc.pendingPrompts(0);
  chk('그림 붙은 프롬프트도 읽음(글 부분), 도구 결과 제외', ps.length === 2 && /잘립니다/.test(ps[1].text), JSON.stringify(ps.map(x => x.text)));
  // 2) learn: fix-request → 규칙, 지적 아님에 넣지 않음
  claudeOut = { items: [{ n: 1, kind: 'fix-request', category: 'ui-look', rule: '웹뷰 입력칸은 모든 type 이 테마 입력 배경을 씀', scope: 'VM 웹뷰 CSS', check: 'input[type=text] 만 꾸민 곳' },
    { n: 2, kind: 'fix-request', category: 'ui-space', rule: '영역 내용이 늘어도 잘리지 않고 영역 안에서 스크롤함', scope: 'VM 웹뷰', check: 'overflow hidden + 고정 높이' }] };
  const r1 = await uc.learn(true);
  const RL = ur.ledger(); const lj = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'usercheck', 'learn.json'), 'utf8'));
  chk('learn: 보완 지시 2건 = 규칙 R1, R2(유형 포함)', r1.rules === 2 && RL.items.length === 2 && RL.items[0].category === 'ui-look' && RL.items[1].id === 'R2', JSON.stringify(r1));
  chk('learn: 보완 지시는 지적 아님 목록에 없음', !(lj.excluded || []).length, JSON.stringify(lj.excluded));
  chk('learn 지시문: fix-request 분류, 규칙 유형, 기존 규칙 목록 포함', /fix-request/.test(prompts[0]) && /\[규칙 유형\]/.test(prompts[0]) && /ui-look/.test(prompts[0]));
  // 3) 같은 규칙 = 인용만 더함
  const d = ur.addRule({ at: '2026-11-23 17:00', quote: '다시 지적', rule: '웹뷰 입력칸은 모든 type 이 테마 입력 배경을 씀', category: 'ui-look' });
  chk('같은 규칙 = 새로 만들지 않고 인용 추가', d.dup && d.id === 'R1' && ur.ledger().items.length === 2 && ur.ledger().items[0].also.length === 1);
  // 4) 소급(rulesOnly): 지적 원장(U), coveredUntil 그대로
  const before = fs.readFileSync(path.join(vm, 'user_checks.json'), 'utf8');
  claudeOut = { items: [{ n: 1, kind: 'issue', detector: 'progressShown', rule: '작업 카드 진행 글은 로그가 늘면 같이 바뀜', category: 'flow', scope: 'jobs.js', check: '-' }] };
  const r2 = await uc.backfill(true);
  chk('소급: 규칙만 더하고 지적 원장, coveredUntil 그대로', r2.ok && r2.rules === 1 && fs.readFileSync(path.join(vm, 'user_checks.json'), 'utf8') === before && ur.ledger().items.length === 3, JSON.stringify(r2));
  // 5) 점검: 새 규칙 = 점검 대상 → 개선안(경로 처리)
  chk('점검 필요(새 규칙)', ur.sweepDue().due === true && ur.sweepDue().rules.length === 3);
  W('vm/orchestra.js', ''); W('tools/DbConn/x.py', '');
  claudeOut = { items: [{ rule: 'R1', file: 'orchestra.js', line: 120, quote: 'input[type=text]{', what: 'date 칸 기본 배경', fix: 'input[type=date] 도 같은 CSS' },
    { rule: 'R2', file: 'tools/DbConn/x.py', line: 3, quote: 'q', what: 'w', fix: 'f' },
    { rule: 'R1', file: 'CLAUDE.md', line: 9, what: '없는 파일' },
    { rule: 'R2', file: 'C:/abs/x.js', line: 1, what: '저장소 밖' }, { rule: 'R9', file: 'jobs.js', line: 1, what: '없는 규칙' }] };
  const s1 = await ur.sweep(false);
  chk('점검: 남은 곳 2건(저장소 밖, 없는 규칙 제외), 개선안 2건', s1.ok && s1.found === 2 && s1.added === 2, JSON.stringify(s1));
  chk('개선안 대상 경로: 파일 이름 = tools/VibeManager/, 저장소 경로 = 그대로', added[0].targets[0] === 'tools/VibeManager/orchestra.js' && added[1].targets[0] === 'tools/DbConn/x.py');
  const stSk = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'userrule', 'state.json'), 'utf8'));
  chk('없는 파일 = 개선안 제외, skipped 기록', !added.some(a => /CLAUDE\.md/.test(a.targets[0])) && (stSk.skipped || []).length === 1 && stSk.skipped[0].file === 'tools/VibeManager/CLAUDE.md' && stSk.skipped[0].why === '파일 없음', JSON.stringify(stSk.skipped));
  chk('개선안 = 자가진단(self) S13, selfKey S13|R1|파일, impact fix', added[0].src === 'self' && added[0].check === 'S13' && added[0].selfKey === 'S13|R1|tools/VibeManager/orchestra.js' && added[0].impact === 'fix');
  chk('점검 지시문: 규칙 유형 이름, 유형 점검 범위 포함', /화면 모양/.test(prompts[prompts.length - 1]) && /유형 점검 범위/.test(prompts[prompts.length - 1]));
  chk('점검 뒤 = 주기 전', ur.sweepDue().due === false && ur.sweepDue().why === '주기 전');
  const s2 = await ur.sweep(true); chk('같은 곳 다시 찾으면 개선안 중복 없음', s2.ok && s2.added === 0 && s2.dup === 2, JSON.stringify(s2));
  const st = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'userrule', 'state.json'), 'utf8')); st.lastMs = Date.now() - 25 * 3600000; fs.writeFileSync(path.join(vibeDir, 'orch', 'userrule', 'state.json'), JSON.stringify(st));
  chk('24시간 지나면 전체 다시 점검', ur.sweepDue().due === true && /주기/.test(ur.sweepDue().why));
  // 5-1) 개선안 20261218060120_SELF: orch-proptarget 에 feBeAlt 가 없어도(옛 판) sweep 이 끝까지 돌고 lastResult 를 씀
  { const ptf = require.resolve(path.join(dir, 'orch-proptarget')); const ptOld = require.cache[ptf];
    require.cache[ptf] = { id: ptf, filename: ptf, loaded: true, exports: {} };
    ur.init({ paths: () => p, vmDir: vm, mods: { 'orch-agent': agent, 'orch-improve': imp, 'orch-proptarget': {} } });
    claudeOut = { items: [{ rule: 'R1', file: 'orchestra.js', line: 7, quote: 'q', what: 'feBeAlt 없는 대역', fix: 'f' }] };
    let s3; try { s3 = await ur.sweep(true); } catch (e) { s3 = { thrown: e.message }; } finally { if (ptOld) require.cache[ptf] = ptOld; else delete require.cache[ptf]; }
    const st3 = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'userrule', 'state.json'), 'utf8'));
    chk('feBeAlt 없는 orch-proptarget 대역에서도 sweep ok, lastResult 기록', s3.ok === true && s3.found === 1 && /규칙 \d+개 점검: 남은 곳 1/.test(st3.lastResult || ''), `${JSON.stringify(s3)} ${st3.lastResult}`);
    ur.init({ paths: () => p, vmDir: vm, mods: { 'orch-agent': agent, 'orch-improve': imp } }); }
  // 6) 새 규칙 번호 = 마지막 번호 + 1(2026-11-30 개선안 20261130104103_SELF_2)
  const lf = path.join(vm, 'user_rules.json'); const setL = ids => fs.writeFileSync(lf, JSON.stringify({ about: '', items: ids.map(i => ({ id: i, rule: `규칙 ${i}`, status: 'active' })) }));
  setL(['R1', 'R3']); const g1 = ur.addRule({ rule: '빈 번호 뒤 새 규칙' });
  chk('번호를 건너뛴 원장(R1, R3) = R4', g1.id === 'R4', g1.id);
  setL(['R1', 'R2', 'R5']); const g2 = ur.addRule({ rule: '지운 항목 뒤 새 규칙' });
  chk('지운 항목이 있는 원장(R1, R2, R5) = R6', g2.id === 'R6', g2.id);
  // 첫 읽기 뒤 다른 창이 R3 을 넣은 상황
  setL(['R1', 'R2']); const rd = fs.readFileSync; let n = 0;
  fs.readFileSync = function (f) { const v = rd.apply(fs, arguments); if (String(f) === lf && ++n === 1) setL(['R1', 'R2', 'R3']); return v; };
  let g3; try { g3 = ur.addRule({ rule: '동시에 넣은 규칙' }); } finally { fs.readFileSync = rd; }
  chk('쓰기 직전 원장에 같은 번호 = 다시 정함, 다른 창 항목 유지', g3.id === 'R4' && ur.ledger().items.map(r => r.id).join() === 'R1,R2,R3,R4', `${g3.id} ${ur.ledger().items.map(r => r.id).join()}`);
  // 7) 원장이 있는데 못 읽으면 쓰지 않음(개선안 20261130120626_SELF)
  const errlog = require(path.join(dir, 'orch-errlog')); const note0 = errlog.note; const notes = []; errlog.note = (m, f) => { notes.push(`${m}.${f}`); return null; };
  const txt = () => rd.call(fs, lf, 'utf8'); const tryAdd = rule => { try { return ur.addRule({ rule }); } catch (e) { return { thrown: e.message }; } };
  const noWrite = (name, body, rule) => { fs.writeFileSync(lf, body); notes.length = 0; const r = tryAdd(rule); chk(name, !!r.error && !r.id && txt() === body && notes.includes('orch-userrule.addRule'), `${JSON.stringify(r)} ${notes.join()}`); };
  noWrite('깨진 JSON = 쓰지 않음, error, 오류 기록', '{"about":"","items":[{"id":"R1",', '깨진 원장에 넣는 규칙');
  noWrite('빈 파일 = 쓰지 않음', '', '빈 파일에 넣는 규칙');
  noWrite('items 가 배열이 아님 = 쓰지 않음', '{"items":{"R1":1}}', '형식이 다른 원장에 넣는 규칙');
  const failAt = (name, when) => { // when(n) = n번째 원장 읽기를 EBUSY 로 실패시킴
    setL(['R1', 'R2']); const b0 = txt(); let k = 0; notes.length = 0;
    fs.readFileSync = function (f) { if (String(f) === lf && when(++k)) { const e = new Error('EBUSY: resource busy'); e.code = 'EBUSY'; throw e; } return rd.apply(fs, arguments); };
    let r; try { r = tryAdd(`잠긴 원장 ${name}`); } finally { fs.readFileSync = rd; }
    chk(`${name} = 쓰지 않음, 기존 항목 유지`, !!r.error && !r.id && txt() === b0 && notes.length === 1, `${JSON.stringify(r)} ${notes.join()}`);
  };
  failAt('읽기 전부 실패', () => true); failAt('다시 읽기만 실패', k => k === 2);
  fs.unlinkSync(lf); notes.length = 0; const g4 = tryAdd('원장 파일 없음'); chk('원장 파일이 없으면 새로 만듦(R1)', g4.id === 'R1' && ur.ledger().items.length === 1 && !notes.length, JSON.stringify(g4));
  // 8) 개선안 20261201052848_SELF: 원장을 못 읽어 규칙이 안 들어가면 learn 이 새 규칙으로 세지 않고, 다음 학습 때 다시 넣음. 소급은 untilMs 를 넘기지 않음
  const ljf = path.join(vibeDir, 'orch', 'usercheck', 'learn.json'); const ljr = () => JSON.parse(rd.call(fs, ljf, 'utf8'));
  W('sess/b.jsonl', line(t0 + 600000, 'VMO 상황판 글자가 겹칩니다. 보완해주세요') + '\n');
  const broken = '{"about":"","items":[{"id":"R1",'; fs.writeFileSync(lf, broken); notes.length = 0;
  claudeOut = { items: [{ n: 1, kind: 'fix-request', category: 'ui-space', rule: '상황판 글자는 칸 안에서 겹치지 않음', scope: 'VMO 상황판', check: 'position absolute 겹침' }] };
  const bf0 = (ljr().backfill || {}).untilMs; const rb = await uc.backfill(true);
  chk('깨진 원장 소급 = ok false, backfill.untilMs 그대로, 원장 그대로', rb.ok === false && rb.ruleFail === 1 && rb.rules === 0 && ljr().backfill.untilMs === bf0 && txt() === broken, `${JSON.stringify({ ok: rb.ok, rules: rb.rules, ruleFail: rb.ruleFail, why: rb.why })} until ${bf0}→${ljr().backfill.untilMs}`);
  const u0 = ljr().untilMs; const rl = await uc.learn(true);
  chk('깨진 원장 learn = rules 0, 실패 건수 1 이상, 원장 그대로', rl.ok && rl.rules === 0 && rl.ruleFail >= 1 && txt() === broken, JSON.stringify(rl));
  chk('깨진 원장 learn = 실패 규칙을 ruleRetry 에 남김, 결과 글에 실패 표시', (ljr().ruleRetry || []).length === 1 && ljr().ruleRetry[0].rule === '상황판 글자는 칸 안에서 겹치지 않음' && /넣기 실패 1/.test(ljr().lastResult) && ljr().untilMs > u0, `${JSON.stringify(ljr().ruleRetry)} ${ljr().lastResult}`);
  setL(['R1']); const rl2 = await uc.learn(true);
  chk('원장이 고쳐진 뒤 학습 = 남긴 규칙을 넣고 ruleRetry 비움(새 프롬프트 없어도)', rl2.skipped === '새 프롬프트 없음' && ur.ledger().items.some(r => r.id === 'R2' && r.rule === '상황판 글자는 칸 안에서 겹치지 않음') && !(ljr().ruleRetry || []).length, `${JSON.stringify(rl2)} ${ur.ledger().items.map(r => r.id).join()}`);
  errlog.note = note0;
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
