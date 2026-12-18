// model-list.js 시험(네트워크 안 씀, 실제 ~/.vibe-manager 안 씀). 사용: node test/t_model_list.js <VibeManager 폴더>
// 2026-12-07 사용자 지시 'AI MODEL 의 경우 매일 최초 실행 시 최신 MODEL 목록을 재취합. 현재 설정된 MODEL 목록의 경우 최신 모델과는 다릅니다'
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmml-'));
process.env.VM_USER_SETTINGS = path.join(tmp, 'user-settings.json');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const vs = require(path.join(dir, 'vm-settings')); vs._reset(process.env.VM_USER_SETTINGS);
const ml = require(path.join(dir, 'model-list'));
// 로그인 정보 흉내(HOME 바꿈)
const home = path.join(tmp, 'home'); fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
fs.writeFileSync(path.join(home, '.claude', '.credentials.json'), JSON.stringify({ claudeAiOauth: { accessToken: 'T', expiresAt: Date.now() + 3600e3 } }));
const realHome = os.homedir; os.homedir = () => home;
const API = [{ id: 'claude-opus-5-5', display_name: 'Claude Opus 5.5', created_at: '2026-09-21T16:24:00Z' }, { id: 'claude-fable-5-2', display_name: 'Claude Fable 5.2', created_at: '2026-11-09T18:30:00Z' }];
let calls = 0; const pages = [];
const get = (tk, after, done) => { calls++; pages.push([tk, after]); if (!after) done(null, { data: [API[0]], has_more: true, last_id: 'claude-opus-5-5' }); else done(null, { data: [API[1]], has_more: false }); };
(async () => {
  vs.set('modelList', [{ id: 'claude-opus-5-5', label: 'Opus 5.5' }, { id: 'claude-fable-5-1', label: 'Fable 5.1' }, { id: 'opus', label: 'opus' }, { id: 'my-proxy-model', label: '사내 모델' }]);
  const r = await ml.refreshDaily({ get, now: new Date(2026, 11, 7, 9) });
  const list = vs.get('modelList'); const ids = list.map(x => x.id);
  chk('API 쪽 넘김(has_more → after_id) + 로그인 토큰 사용', calls === 2 && pages[0][0] === 'T' && pages[1][1] === 'claude-opus-5-5');
  chk('목록 = API 모델 최근 출시 순 + 별칭 + 사용자 항목(claude- 아님)', ids.join() === 'claude-fable-5-2,claude-opus-5-5,opus,sonnet,haiku,my-proxy-model', ids.join());
  chk('이름 = display_name 에서 Claude 뺌', list[0].label === 'Fable 5.2');
  chk('API 에 없는 claude- 모델은 뺌(fable-5-1), 결과에 추가·뺌 기록', r.ok && r.added.includes('claude-fable-5-2') && r.removed.includes('claude-fable-5-1'), JSON.stringify(r));
  const m = vs.meta('modelList'); chk('모은 날짜 = 로컬 날짜 기록', m.okDay === '2026-12-07' && m.n === 6 && m.api === 2);
  const r2 = await ml.refreshDaily({ get, now: new Date(2026, 11, 7, 18) }); chk('같은 날 두 번째 실행 = 안 모음', r2.ran === false && calls === 2);
  const r3 = await ml.refreshDaily({ get, now: new Date(2026, 11, 8, 8) }); chk('다음 날 처음 실행 = 다시 모음', r3.ran === true && calls === 4);
  const before = JSON.stringify(vs.get('modelList'));
  const r4 = await ml.refreshDaily({ get: (t, a, d) => d('모델 목록 HTTP 403'), now: new Date(2026, 11, 9, 8) });
  chk('실패 = 종전 목록 유지 + 오류 기록, 같은 날 다시 시도', !r4.ok && JSON.stringify(vs.get('modelList')) === before && vs.meta('modelList').err === '모델 목록 HTTP 403' && vs.meta('modelList').okDay === '2026-12-08');
  fs.writeFileSync(path.join(home, '.claude', '.credentials.json'), JSON.stringify({ claudeAiOauth: { accessToken: 'T', expiresAt: Date.now() - 1 } }));
  const r5 = await ml.refreshDaily({ get, now: new Date(2026, 11, 9, 9) }); chk('토큰 만료 = 조회 안 함', !r5.ok && /만료/.test(r5.why) && calls === 4);
  // 2026-12-07 사용자 지시 '최신모델, 고사양모델에서 낮은 순으로 SORT. 페이블이 먼저, OPUS, 그 이후'
  const mix = [{ id: 'claude-haiku-4-5-20251001', created_at: '2025-10-01' }, { id: 'claude-sonnet-5-5', created_at: '2026-12-01' }, { id: 'claude-opus-4-8', created_at: '2026-03-01' }, { id: 'claude-opus-5-5', created_at: '2026-09-21' }, { id: 'claude-fable-5', created_at: '2026-05-01' }, { id: 'claude-fable-5-2', created_at: '2026-11-09' }, { id: 'claude-3-7-sonnet-20250219', created_at: '2025-02-19' }, { id: 'opus' }, { id: 'my-proxy-model' }];
  const od = ml.order(mix).map(x => x.id).join();
  chk('정렬 = Fable → Opus → Sonnet → Haiku, 같은 등급은 버전 높은 순, 출시일보다 등급 먼저', od === 'claude-fable-5-2,claude-fable-5,claude-opus-5-5,claude-opus-4-8,claude-sonnet-5-5,claude-3-7-sonnet-20250219,claude-haiku-4-5-20251001,opus,my-proxy-model', od);
  const wbs = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('VMU·VMA 드롭다운도 같은 순서(저장된 목록 포함)', /require\('\.\/model-list'\)\.order\(modelList\)/.test(wbs));
  const pj = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).contributes.configuration;
  const defs = (Array.isArray(pj) ? pj : [pj]).map(c => c.properties['vibeManager.modelList']).find(Boolean).default.map(x => x.id);
  chk('package.json 기본 목록도 같은 순서', defs.join() === ml.order(defs.map(id => ({ id }))).map(x => x.id).join() && defs[0] === 'claude-fable-5-2', defs.join());
  const src = fs.readFileSync(path.join(dir, 'model-list.js'), 'utf8'), ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
  chk('토큰을 로그·파일에 남기지 않음(Authorization 헤더에만)', (src.match(/tk\.t|\btk\b/g) || []).length > 0 && !/log\([^)]*tk|writeFileSync\([^)]*tk/.test(src));
  chk('VM 시작 20초 뒤 refreshDaily', /setTimeout\(\(\) => \{ try \{ cfg\(\); require\('\.\/model-list'\)\.refreshDaily\(\)/.test(ext) && /\}, 20000\);/.test(ext));
  chk('설정 화면 = 지금 다시 모으기 단추', /id="mlNow"/.test(fs.readFileSync(path.join(dir, 'vm-settings-panel.js'), 'utf8')) && /type === 'modelsNow'/.test(fs.readFileSync(path.join(dir, 'vm-settings-panel.js'), 'utf8')));
  os.homedir = realHome; fs.rmSync(tmp, { recursive: true, force: true });
  // 2026-12-08 기본 모델 = 최상위 Opus, Plan = 최상위 Fable, 플랜 끝 = Opus
  { const L = [{ id: 'claude-fable-5-2' }, { id: 'claude-fable-5' }, { id: 'claude-opus-4-8' }, { id: 'claude-opus-5-5' }, { id: 'opus' }]; const P = { modelList: L };
    chk('기본 모델(설정 비움) = 최상위 Opus', ml.defaultModel(P) === 'claude-opus-5-5', ml.defaultModel(P));
    chk('Plan = 최상위 Fable, 창에서 고른 모델보다 먼저', ml.pick(P, 'plan', 'claude-opus-4-8') === 'claude-fable-5-2');
    chk('Plan 아님 = 고른 모델 → 없으면 최상위 Opus', ml.pick(P, 'acceptEdits', 'claude-opus-4-8') === 'claude-opus-4-8' && ml.pick(P, 'bypassPermissions', '') === 'claude-opus-5-5');
    chk('planModel off = Plan 도 Opus, planModel 지정 = 그 값', ml.pick(Object.assign({ planModel: 'off' }, P), 'plan', '') === 'claude-opus-5-5' && ml.pick(Object.assign({ planModel: 'x-m' }, P), 'plan', '') === 'x-m');
    chk('설정 claudeModel 있으면 그 값', ml.defaultModel(Object.assign({ claudeModelSet: 'sonnet' }, P)) === 'sonnet');
    chk('목록에 Fable 없음 = Plan 도 Opus', ml.pick({ modelList: [{ id: 'claude-opus-5-5' }] }, 'plan', '') === 'claude-opus-5-5'); }
  // 2026-12-14 R492 extension.js pathsLegacy 의 agentModel 도 고정 ID 없이 목록을 씀(vibe-ctx.js 와 같은 식). 원문 식을 떼어 실행
  { const m = ext.match(/agentModel: (\(\(\) => \{.*?\}\)\(\)),/); chk('extension.js agentModel 식 찾음, 고정 모델 ID 없음', !!m && !/claude-opus-/.test(m[1]));
    const am = o => (m ? new Function('c', 'require', `return ${m[1]};`)({ get: k => o[k] }, () => ml) : '');
    const L = [{ id: 'claude-opus-5-5' }, { id: 'claude-opus-9-1' }, { id: 'opus' }]; const v = [am({ agentModel: '', modelList: L }), am({ agentModel: '', modelList: [] }), am({ agentModel: 'sonnet', modelList: L })];
    chk('extension.js agentModel = 설정 비움 목록 최상위 Opus, 목록도 비움 opus, 설정 있으면 그 값', v.join() === 'claude-opus-9-1,opus,sonnet', v.join()); }
  // 개선안 20261212061650_SELF(R524): extension.js runClaude 의 모델 인자와 플랜 종료 뒤 Opus 되돌림. 함수 원문을 떼어 가짜 터미널과 임시 세션 기록으로 실행
  { const tp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmpl-')); const cfgOld = process.env.CLAUDE_CONFIG_DIR; process.env.CLAUDE_CONFIG_DIR = tp; fs.writeFileSync(path.join(tp, 'a.md'), 'x');
    const i0 = Math.max(0, ext.indexOf('function planSessionFile(')) || ext.indexOf('async function runClaude('), i1 = ext.indexOf('// 1.9.5: 드라이브 문자');
    const body = ext.slice(i0, i1).replace('ms || 2000', 'ms || 20'); const wait = ms => new Promise(r => setTimeout(r, ms));
    const run = async (mode, headless, over) => { const sent = []; const term = { show() { }, sendText: x => sent.push(x) }; const wins = [term];
      const p = Object.assign({ root: tp, promptsDir: tp, claude: 'claude', claudeDelay: 1, permissionMode: mode, claudeModelSet: '', planModel: '', modelList: [{ id: 'claude-fable-5-2' }, { id: 'claude-opus-5-5' }], get claudeModel() { return ml.defaultModel(this); } }, over);
      const vscode = { window: { terminals: wins, createTerminal: () => term, showErrorMessage() { } } };
      const rq = m => (m === './model-list' ? ml : m === './run-rule' ? { NOTE: '' } : m === './orch-errlog' ? { note() { } } : require(m));
      const rc = new Function('vscode', 'fs', 'path', 'require', 'paths', 'extRunBegin', 'extRunning', 'recordRun', 'tree', 'log', `${body}; return runClaude;`)(vscode, fs, path, rq, () => p, () => 'k', new Map(), () => { }, { refresh() { } }, () => { });
      await rc({ id: 'T', prompt: 'a.md', headless }, { inputs: { id: 'SCP0028' } }); await wait(30); const sid = (/--session-id (\S+)/.exec(sent[0]) || [])[1] || '';
      const file = path.join(tp, 'projects', tp.replace(/[^A-Za-z0-9]/g, '-'), `${sid}.jsonl`); fs.mkdirSync(path.dirname(file), { recursive: true });
      return { sent, wins, sid, add: async o => { fs.appendFileSync(file, typeof o === 'string' ? o : JSON.stringify(o) + '\n'); await wait(80); }, back: () => sent.filter(x => /^\/model /.test(x)).join() }; };
    const use = id => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'ExitPlanMode', id }] } }), res = (id, e) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: e }] } });
    const a = await run('plan', false); chk('R524 대화형 Plan = 최상위 Fable + 세션 ID', /--model claude-fable-5-2 --permission-mode plan --session-id [0-9a-f-]{36}$/.test(a.sent[0]), a.sent[0]);
    await a.add({ type: 'user', permissionMode: 'plan', message: { content: 'x' } }); await a.add(use('t1')); await a.add(res('t1', true)); chk('R524 플랜 진행 중, 거절된 플랜 = 모델 그대로', a.sent.length === 2 && a.back() === '', a.sent.length);
    const ln = JSON.stringify(res('t2')) + '\n'; await a.add(use('t2')); await a.add(ln.slice(0, 20)); const half = a.back(); await a.add(ln.slice(20)); chk('R524 플랜 승인(나눠 써진 줄 포함) = /model 최상위 Opus', half === '' && a.back() === '/model claude-opus-5-5', a.back());
    await a.add(use('t3')); await a.add(res('t3')); chk('R524 되돌림은 1번만', a.back() === '/model claude-opus-5-5', a.back());
    const b = await run('plan', false); await b.add({ type: 'user', permissionMode: 'plan' }); await b.add({ type: 'user', permissionMode: 'acceptEdits' }); chk('R524 권한 모드를 plan 에서 바꿈 = 되돌림', b.back() === '/model claude-opus-5-5', b.back());
    const c = await run('plan', false); c.wins.length = 0; await wait(60); await c.add(use('t4')); await c.add(res('t4')); chk('R524 터미널 닫힘 = 감시 멈춤', c.back() === '');
    const d = await run('acceptEdits', false), e = await run('plan', false, { planModel: 'off' }); chk('R524 Plan 아님, planModel off = 최상위 Opus, 세션 ID 없음', d.sent[0] === 'claude --model claude-opus-5-5 --permission-mode acceptEdits' && e.sent[0] === 'claude --model claude-opus-5-5 --permission-mode plan', `${d.sent[0]} | ${e.sent[0]}`);
    const h = await run('plan', true), g = await run('bypassPermissions', true); chk('R524 한 번 실행(-p) Plan = Fable, 그 밖 = Opus, 전송 1번', h.sent.length === 1 && /^claude -p --model claude-fable-5-2 --permission-mode plan "/.test(h.sent[0]) && g.sent.length === 1 && /^claude -p --model claude-opus-5-5 --permission-mode bypassPermissions "/.test(g.sent[0]), h.sent[0].slice(0, 80));
    if (cfgOld === undefined) delete process.env.CLAUDE_CONFIG_DIR; else process.env.CLAUDE_CONFIG_DIR = cfgOld; fs.rmSync(tp, { recursive: true, force: true }); }
  { // 2026-12-17 개선안 20261214035329_SELF: extension.js pathsLegacy 의 줄 중간 // 주석이 뒤 키 5개를 가리지 않음
    const src = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'); const s = src.indexOf('function pathsLegacy()'); const e = src.indexOf('\nfunction subst(', s);
    const mk = new Function('cfg', 'normDrive', 'findRoot', 'path', 'ctx', 'resolveClaude', 'require', src.slice(s, e) + '; return pathsLegacy;');
    const r = mk(() => ({ get: () => undefined }), x => x, () => tmp, path, { extensionPath: dir }, () => ({ file: 'claude' }), () => { throw new Error('no'); })();
    const keys = ['claudeModelSet', 'planModel', 'modelList', 'claudeModel', 'permissionMode'], miss = keys.filter(k => !(k in r));
    chk('pathsLegacy 반환값에 모델, 권한 모드 키 5개', miss.length === 0 && r.permissionMode === 'bypassPermissions', miss.join(','));
  }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
