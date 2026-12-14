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
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
