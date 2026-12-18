// CheckList 작업이 끝난 뒤 판정 줄 시험(개선안 20261130233510_VISION_2): 이번 봉투 = 건수, 지난 봉투와 봉투 없음 = 결과 없음, auth rc 6 = 실패 문구, 다른 업무 = 줄 없음, FULLRUN.md, SUMMARY.md, VMW 카드
//   사용: node test/t_job_verdict.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jobverdict-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === 'string' ? s : JSON.stringify(s)); return f; };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : x || ''); if (!c) ok = false; };
const wb = require(path.join(dir, 'workbench')); const jr = require(path.join(dir, 'job-runner'));
const two = n => String(n).padStart(2, '0'); const loc = ms => { const d = new Date(ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const OUT = ['Doc/UI_CHECKLIST/${id}_*_CheckList_v*.xlsx', 'Doc/UI_CHECKLIST/${id}_*_ActionItemList_v*.xlsx', 'Doc/UI_TEST(SCP&SSP)/t_${id}(*).xlsx'];
const item = { chainId: 'checklist', outputs: OUT }; const V = wb.runVerdict; const t0 = Date.now() - 60000;
const env = (id, ms, f, r, u) => W(`Doc/verify/${id}/run_verify.result.json`, { ts: new Date(ms).toISOString(), state: 'completed', summary: { FAIL: f, '판정필요': r, '미검증': u } });
const docs = (id, n) => { W(`Doc/UI_CHECKLIST/${id}_A_CheckList_v${n}.xlsx`, 'x'); W(`Doc/UI_CHECKLIST/${id}_A_ActionItemList_v${n}.xlsx`, 'x'); };
// 1) 판정 문구
env('VD0001', t0 + 30000, 55, 42, 4); docs('VD0001', 9); docs('VD0001', 15); const hm = loc(t0 + 30000).slice(11, 16);
let v = V(root, item, 'VD0001', t0);
chk('이번 봉투 = 건수와 봉투 시각', v.text === `판정 FAIL 55, 판정필요 42, 미검증 4 (결과 봉투 ${hm})`, v.text);
chk('다음 = 가장 큰 판의 ActionItemList', v.next === 'ActionItemList v15 열기' && v.file === 'Doc/UI_CHECKLIST/VD0001_A_ActionItemList_v15.xlsx', JSON.stringify(v));
chk('한 건이라도 남으면 ok 아님', v.ok === false);
env('VD0002', t0 - 3600000, 7, 0, 0); docs('VD0002', 3); v = V(root, item, 'VD0002', t0);
chk('지난 봉투 = 결과 없음, 건수와 문서 열기 없음', v.text === '이번 실행 판정 결과 없음' && v.counts === null && !v.file, JSON.stringify(v));
v = V(root, item, 'VD0003', t0); chk('봉투 없음 = 결과 없음', v.text === '이번 실행 판정 결과 없음' && v.docs.length === 0, JSON.stringify(v));
W('Doc/verify/VD0004/run_verify.result.json', { ts: new Date().toISOString(), state: 'error', verdict: null }); v = V(root, item, 'VD0004', t0);
chk('건수 없는 봉투(실행 오류) = 결과 없음, 0건으로 쓰지 않음', v.text === '이번 실행 판정 결과 없음' && !v.ok, v.text);
W('Doc/verify/VD0004/run_verify.result.json', '{깨짐'); chk('깨진 봉투 = 결과 없음', V(root, item, 'VD0004', t0).text === '이번 실행 판정 결과 없음');
W('Doc/verify/VD0004/run_verify.result.json', { summary: { FAIL: 1, '판정필요': 0, '미검증': 0 } }); chk('ts 없는 봉투 = 결과 없음', V(root, item, 'VD0004', t0).counts === null);
env('VD0005', Date.now(), 0, 0, 0); docs('VD0005', 2); v = V(root, item, 'VD0005', t0);
chk('남은 건 0 = CheckList 열기, ok', v.ok === true && v.next === 'CheckList v2 열기', JSON.stringify(v));
const old = path.join(root, 'Doc/UI_CHECKLIST/VD0006_A_ActionItemList_v1.xlsx'); env('VD0006', Date.now(), 1, 0, 0); docs('VD0006', 1); fs.utimesSync(old, new Date(t0 - 9e6), new Date(t0 - 9e6)); v = V(root, item, 'VD0006', t0);
chk('이번에 만들지 않은 문서는 열기 대상 아님', v.file === '' && v.next === '실행 기록에서 단계 결과 확인', JSON.stringify(v));
// 1-2) 진입 실패 봉투(개선안 20261202141409_VISION_2): open_check.json 의 at 이 이번 체인 뒤이고 ok false = 판정 줄 사유, 다음 = 진입 확인 결과
const OC = (id, ms, o) => W(`Doc/verify/${id}/open_check.json`, Object.assign({ ok: false, at: new Date(ms).toISOString(), url: 'http://127.0.0.1:5173/view/' + id, authorized: true, notFound: true, beDown: false, feError: '', user: 'u1' }, o || {}));
OC('VD0007', Date.now()); v = V(root, item, 'VD0007', t0);
chk('진입 실패 봉투 = 판정 줄 사유(run_verify.py 와 같은 문구)', v.text === `화면 진입 실패: 화면 없음(Not Found 표시 · 권한은 있음 · 사용자 u1 · http://127.0.0.1:5173/view/VD0007) · 메뉴 ROUTE_PATH 와 FE 화면 폴더 index.ts, FE 개발 서버 반영 확인` && v.ok === false, v.text);
chk('진입 실패 봉투 = 다음 진입 확인 결과 열기', v.next === '진입 확인 결과 열기' && v.file === 'Doc/verify/VD0007/open_check.json', JSON.stringify(v));
OC('VD0007', Date.now(), { route: { state: '폴더 없음', routePath: 'a/b', mnuUrl: '', menuCsvAt: '12-04 10:00' }, viteMissing: { missing: ['scp/x'], disk: 146, server: 145 } });
chk('진입 실패: 폴더 없음 사유와 Vite 꼬리', /· 폴더 없음\(ROUTE_PATH a\/b, MNU_URL 빈 값, nscm-fe\/features\/\*\/src\/pages 에 index\.ts 없음, menu\.csv 스냅샷 12-04 10:00\) · FE 개발 서버 화면 목록에 없음 scp\/x \(디스크 146, 서버 145\) → Vite 재시작 필요/.test(V(root, item, 'VD0007', t0).text));
OC('VD0007', Date.now(), { feError: 'Failed to resolve import x' }); chk('진입 실패: FE 변환 오류 우선', V(root, item, 'VD0007', t0).text === '화면 진입 실패: FE 변환 오류 Failed to resolve import x');
OC('VD0007', Date.now(), { authorized: false, notFound: false }); chk('진입 실패: 권한 없음 = 권한 문구', /^화면 진입 실패: 권한 안내 또는 Home 으로 돌아감\(사용자 u1 · /.test(V(root, item, 'VD0007', t0).text));
OC('VD0008', t0 - 3600000); v = V(root, item, 'VD0008', t0);
chk('지난 open_check 무시 = 결과 없음', v.text === '이번 실행 판정 결과 없음' && v.file === '' && !v.openFail, JSON.stringify(v));
OC('VD0009', Date.now(), { ok: true }); chk('열린 open_check = 결과 없음', V(root, item, 'VD0009', t0).text === '이번 실행 판정 결과 없음');
OC('VD0001', Date.now()); chk('이번 건수가 있으면 open_check 보지 않음', /^판정 FAIL 55/.test(V(root, item, 'VD0001', t0).text)); fs.unlinkSync(path.join(root, 'Doc/verify/VD0001/open_check.json'));
// 1-3) 개선안 20261202043221_VISION_2: 봉투 뒤 해소 원장 변경 + 문서 갱신 없음 = 해소 원장 값, 다음 = 실패 단계 확인 · 문서 갱신 성공 = 종전 · screen_sync error = 판정 줄 꼬리, ok false
const WL = (id, ms, o) => W(`Doc/verify/${id}/unverified_worklist.json`, Object.assign({ at: loc(ms), open: 3, closed: 148, total: 158, continue: 0 }, o || {}));
env('VD0010', t0 + 10000, 5, 2, 158); docs('VD0010', 1); WL('VD0010', t0 + 40000);
v = V(root, item, 'VD0010', t0, { docOk: false, failStep: "8단계 '퇴행 확인'" });
chk('봉투 뒤 원장 변경 + 문서 갱신 없음 = 해소 원장 값, 봉투 건수 없음', v.text === '보완 뒤 문서 갱신 전, 해소 원장 열린 행 3(닫힘 148/전체 158)' && v.counts === null && v.ok === false && !!v.stale, JSON.stringify(v));
chk('문서 갱신 전 다음 = 실패 단계 확인, 1판 문서 열기 아님', v.next === "8단계 '퇴행 확인' 실패 원인 확인" && v.file === '', JSON.stringify(v));
chk('문서 갱신 전 실패 단계 없음 = 실행 기록 확인', V(root, item, 'VD0010', t0).next === '실행 기록에서 단계 결과 확인');
v = V(root, item, 'VD0010', t0, { docOk: true });
chk('문서 갱신 성공 = 봉투 건수와 문서 열기', /^판정 FAIL 5, 판정필요 2, 미검증 158 \(결과 봉투 \d\d:\d\d\)$/.test(v.text) && v.next === 'ActionItemList v1 열기' && !v.stale, JSON.stringify(v));
WL('VD0010', t0 + 5000); chk('원장이 봉투보다 앞 = 종전 건수', /^판정 FAIL 5/.test(V(root, item, 'VD0010', t0).text));
const SS = (id, ms, st) => W(`Doc/verify/${id}/screen_sync.json`, { menu_id: id, at: loc(ms), state: st, step: 'dry-run', rc: 2 });
env('VD0011', Date.now(), 0, 0, 0); docs('VD0011', 2); SS('VD0011', t0 + 2000, 'error'); v = V(root, item, 'VD0011', t0);
chk('screen_sync error = 판정 줄 끝 꼬리, ok false', /^판정 FAIL 0, 판정필요 0, 미검증 0 \(결과 봉투 \d\d:\d\d\), 화면 소스 받기 실패, 로컬 소스로 측정$/.test(v.text) && v.ok === false, JSON.stringify(v));
SS('VD0011', t0 - 3600000, 'error'); chk('지난 실행 screen_sync error = 꼬리 없음, ok', V(root, item, 'VD0011', t0).ok === true);
SS('VD0011', t0 + 2000, 'ok'); chk('screen_sync ok = 꼬리 없음', !/소스 받기/.test(V(root, item, 'VD0011', t0).text));
// 2) E2E
const E = o => { W('Doc/verify/VD0001/e2e_suite.json', o); return V(root, item, 'VD0001', t0); }; const at = loc(t0 + 5000);
v = E({ crud: { at, ran: true, rc: 1 }, auth: { at, ran: false, rc: 6, reason: '실행 실패 rc=6' }, authcrud: { at, ran: true, rc: 0 } });
chk('auth rc 6 = 실패 문구 1개, 건수 유지', /미검증 4 \(결과 봉투 \d\d:\d\d\), E2E auth 실행 실패$/.test(v.text) && v.e2e.length === 1, v.text);
chk('ran true, rc 5 = 실패', E({ crud: { at, ran: true, rc: 5 } }).e2e.join() === 'E2E crud 실행 실패');
chk('ran false, rc 1(요약 갱신 안 됨) = 실패', E({ crud: { at, ran: false, rc: 1, fresh: false } }).e2e.join() === 'E2E crud 실행 실패');
chk('스펙 없음(rc 없음) = 실행 안 함', E({ crud: { at, ran: false, rc: null } }).e2e.join() === 'E2E crud 실행 안 함');
chk('최신 결과 재사용 = 실패 아님', E({ crud: { at, ran: false, rc: 1, reused: true }, auth: { at, ran: false, rc: 0, reason: '최신 결과 재사용(마지막 실행 11-30 22:11)' } }).e2e.length === 0);
chk('지난 실행의 E2E 실패 = 이번 문구에 없음', E({ auth: { at: loc(t0 - 3600000), ran: false, rc: 6 } }).e2e.length === 0);
// 3) 업무 구분
chk('수정분 재점검도 CheckList 업무', !!V(root, { chainId: 'checklist-delta', outputs: OUT }, 'VD0001', t0));
chk('CheckList 아닌 업무 = 없음', V(root, { chainId: 'uidesign', outputs: OUT }, 'VD0001', t0) === null && V(root, {}, 'VD0001', t0) === null && V(root, null, 'VD0001', t0) === null);
const quick = JSON.parse(fs.readFileSync(path.join(dir, 'quick.json'), 'utf8').replace(/^\uFEFF/, '')).groups.flatMap(g => g.items || []).filter(x => /^checklist(-|$)/.test(String(x.chainId || '')));
chk('quick.json CheckList 업무 2건 이상, ActionItemList 산출물 있음', quick.length >= 2 && quick.every(x => (x.outputs || []).some(o => /ActionItemList/.test(o))), quick.map(x => x.label).join());
// 4) 카드
const html = require(path.join(dir, 'jobs')).html({ language: 'ko' }); const cut = /function vdOn\(s\)[\s\S]*?(?=\/\* 카드를 다시 그려도)/.exec(html); const cutSt = /function isSlow\(s\)[\s\S]*?(?=const JK = )/.exec(html); // 개선안 20261216092312_SELF: vdSt 가 stName 사용
const card = new Function('KO', 'SK', 'esc', (cutSt ? cutSt[0] : '') + (cut ? cut[0] : '') + ';return {vdLine:vdLine,vdSt:vdSt};')(true, { done: '완료', fail: '실패' }, x => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'));
const vd = { text: '판정 FAIL 55 <b>', next: 'ActionItemList v15 열기', file: 'Doc/a.xlsx', ok: false };
const c1 = card.vdLine({ status: 'done', verdict: vd });
chk('카드 2줄: 판정, 다음 링크, 특수 문자 변환', /^<div class="vd" title="판정 FAIL 55 &lt;b>">판정 FAIL 55 &lt;b><\/div><div class="vdn">다음: <a class="lk"[^>]*data-out="Doc\/a\.xlsx"[^>]*>ActionItemList v15 열기<\/a><\/div>$/.test(c1), c1);
chk('카드 상태 글 = 실행 끝(CheckList 만), 다른 업무와 실패는 종전', card.vdSt({ status: 'done', verdict: vd }) === '실행 끝' && card.vdSt({ status: 'done' }) === '완료' && card.vdSt({ status: 'fail', verdict: vd }) === '실패');
chk('판정 없음, 실행 중, 다시 실행 대기 = 줄 없음', card.vdLine({ status: 'done' }) === '' && card.vdLine({ status: 'run', verdict: vd }) === '' && card.vdLine({ status: 'wait', verdict: vd }) === '');
chk('문서 없음 = 실행 기록 링크', /data-f="Doc\/gen\/X\/FULLRUN\.md"/.test(card.vdLine({ status: 'fail', md: 'Doc/gen/X/FULLRUN.md', verdict: { text: 't', next: 'n', file: '' } })));
chk('카드 그리기: 상태 줄 바로 아래, 산출물 위', html.indexOf("+vdLine(s)") > 0 && html.indexOf("+vdLine(s)") < html.indexOf('<div class="outs">'));
// 5) 체인 실행 → job.json, FULLRUN.md, SUMMARY.md
W('tools/Harness/harness.json', { repairScope: 'DB_FE', llmReview: false });
const mJs = W('tools/t/m.js', "const fs=require('fs');const id=process.argv[2];fs.mkdirSync('Doc/verify/'+id,{recursive:true});fs.mkdirSync('Doc/UI_CHECKLIST',{recursive:true});fs.mkdirSync('Doc/UI_TEST(SCP&SSP)',{recursive:true});fs.writeFileSync('Doc/verify/'+id+'/run_verify.result.json',JSON.stringify({ts:new Date().toISOString(),summary:{FAIL:55,'판정필요':42,'미검증':4}}));for(const k of ['CheckList','ActionItemList'])fs.writeFileSync('Doc/UI_CHECKLIST/'+id+'_A B_'+k+'_v15.xlsx','x');fs.writeFileSync('Doc/UI_TEST(SCP&SSP)/t_'+id+'(1).xlsx','x');");
const badJs = W('tools/t/bad.js', "console.log('[FAIL] 원인');process.exit(1);"); const okJs = W('tools/t/ok.js', "console.log('ok');");
const openJs = W('tools/t/open.js', "const fs=require('fs');const id=process.argv[2];fs.mkdirSync('Doc/verify/'+id,{recursive:true});fs.writeFileSync('Doc/verify/'+id+'/open_check.json',JSON.stringify({ok:false,at:new Date().toISOString(),url:'u',authorized:true,notFound:true,beDown:false,feError:'',user:'u1'}));console.log('[ERROR] [진입 실패] '+id);process.exit(1);");
const wlJs = W('tools/t/wl.js', "const fs=require('fs');const id=process.argv[2];const d='Doc/verify/'+id;fs.mkdirSync(d,{recursive:true});fs.mkdirSync('Doc/UI_CHECKLIST',{recursive:true});fs.writeFileSync(d+'/run_verify.result.json',JSON.stringify({ts:new Date().toISOString(),summary:{FAIL:5,'판정필요':2,'미검증':158}}));fs.writeFileSync('Doc/UI_CHECKLIST/'+id+'_A_ActionItemList_v1.xlsx','x');const t=new Date(Date.now()+5000),p=n=>String(n).padStart(2,'0');fs.writeFileSync(d+'/unverified_worklist.json',JSON.stringify({at:t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate())+' '+p(t.getHours())+':'+p(t.getMinutes())+':'+p(t.getSeconds()),open:3,closed:148,total:158,continue:0}));");
const T = (id, script, args) => ({ id, title: id, kind: 'node', script, args: args || [], cwd: root });
const tasks = { 'T.m': T('T.m', mJs, ['${input:ids}']), 'T.bad': T('T.bad', badJs), 'T.ok': T('T.ok', okJs), 'T.open': T('T.open', openJs, ['${input:ids}']), 'T.wl': T('T.wl', wlJs, ['${input:ids}']) };
const mk = (label, chainId, task) => ({ label, kind: 'chain', chainId, batch: true, outputs: chainId === 'checklist' ? OUT : undefined, steps: [{ task, title: '1. 측정', args: /^T\.(m|open)$/.test(task) ? ['${input:ids}'] : undefined }] });
const wlF = '${root}/Doc/verify/${id}/unverified_worklist.json'; // 개선안 20261202043221_VISION_2: 해소 원장 반복 + 문서 갱신 실패
const loopItem = { label: 'CL 반복', kind: 'chain', chainId: 'checklist', batch: true, outputs: OUT, steps: [{ task: 'T.wl', title: '1. CheckList 측정', args: ['${input:ids}'] }, { task: 'T.ok', title: '6. 해소 원장 점검', loop: 'fix' }, { task: 'T.bad', title: '9. 문서 갱신' }], loops: { fix: { first: { file: wlF, key: 'open', gt: 0 }, while: { file: wlF, key: 'continue', gt: 0 }, max: 3 } } };
const chains = [mk('CL 정상', 'checklist', 'T.m'), mk('CL 실패', 'checklist', 'T.bad'), mk('다른 업무', 'other', 'T.ok'), mk('CL 진입 실패', 'checklist', 'T.open'), loopItem];
W('.vibe/quick.json', { groups: [{ title: 'g', items: chains }] });
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''), openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
jr.init(api); const sleep = t => new Promise(r => setTimeout(r, t)); const rd = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const run = async (label, id) => { const j = jr.create({ itemLabel: label, screens: [id], onFail: 'continue', autoAnswer: false }); jr.start(j.id); const s0 = Date.now(); let g = jr.get(j.id); while (Date.now() - s0 < 40000 && /^(running|pausing)$/.test(g.status)) { await sleep(100); g = jr.get(j.id); } await sleep(150); return { j: j.id, s: JSON.parse(rd(`.vibe/jobs/${j.id}/job.json`)).screens[0], sum: rd(`.vibe/jobs/${j.id}/SUMMARY.md`).split('\n'), md: rd(`Doc/gen/${id}/FULLRUN.md`).split('\n') }; };
(async () => {
  let r = await run('CL 정상', 'VDR0001'); const re = /^판정 FAIL 55, 판정필요 42, 미검증 4 \(결과 봉투 \d\d:\d\d\)$/;
  chk('job.json: 상태 done 유지, 판정 저장', r.s.status === 'done' && r.s.verdict && re.test(r.s.verdict.text), JSON.stringify(r.s.verdict || r.s.summary));
  chk('FULLRUN.md: 제목 아래 판정 줄, 다음 링크', /^# FULLRUN VDR0001/.test(r.md[0]) && re.test(r.md[2]) && r.md[4].startsWith('다음: [ActionItemList v15 열기]('), r.md.slice(0, 8).join(' / '));
  chk('FULLRUN.md: 고정 문구 없음', !r.md.some(l => /Status 탭의 단계/.test(l)));
  const links = [...r.md.join('\n').matchAll(/\]\(([^)]+)\)/g)].map(m => decodeURI(m[1]).replace(/%28/g, '(').replace(/%29/g, ')'));
  chk('FULLRUN.md 링크 4개(다음 1, 산출물 3) 파일 있음', links.length === 4 && links.every(l => fs.existsSync(path.join(root, 'Doc', 'gen', 'VDR0001', l))), links.join(' | '));
  const sl = r.sum.find(l => l.startsWith('- VDR0001: ')) || ''; const sm = /\]\(([^)]+)\)/.exec(sl);
  chk('SUMMARY.md: 제목 바로 아래 판정 줄, 상태 줄보다 앞', r.sum[2] === '## 판정' && /판정 FAIL 55, 판정필요 42, 미검증 4/.test(r.sum[3]) && r.sum.findIndex(l => l.startsWith('- 상태:')) > 3, r.sum.slice(0, 7).join(' / '));
  chk('SUMMARY.md 다음 링크 파일 있음', !!sm && fs.existsSync(path.join(vibeDir, 'jobs', r.j, decodeURI(sm[1]))), sl);
  r = await run('CL 실패', 'VDR0002');
  chk('실패 체인: 결과 없음, 실패 단계 다음 할 일 유지', r.s.status === 'fail' && r.s.verdict.text === '이번 실행 판정 결과 없음' && r.md[2] === '이번 실행 판정 결과 없음' && r.md.some(l => /^다음 할 일: 1단계/.test(l)), r.md.join(' / '));
  r = await run('CL 진입 실패', 'VDR0004'); const ol = r.md.find(l => l.startsWith('다음: ')) || '';
  chk('진입 실패 체인 FULLRUN: 판정 줄 사유, 다음 링크 1줄', r.s.status === 'fail' && /^화면 진입 실패: 화면 없음\(Not Found 표시/.test(r.md[2]) && r.md[4] === ol && /^다음: \[진입 확인 결과 열기\]\(([^)]+)\)$/.test(ol), r.md.join(' / '));
  const om = /\]\(([^)]+)\)/.exec(ol); chk('진입 실패 링크 파일 있음', !!om && fs.existsSync(path.join(root, 'Doc', 'gen', 'VDR0004', decodeURI(om[1]))), ol);
  chk('진입 실패 체인: 아래쪽 다음 할 일 줄 없음(다음 행동 1줄)', !r.md.some(l => /^다음 할 일/.test(l)) && r.md.filter(l => /^다음/.test(l)).length === 1, r.md.join(' / '));
  r = await run('CL 반복', 'VDR0005'); const u5 = r.s.unv || {};
  chk('반복 판단 줄 해소 원장 건수 → 카드 기록(열린 행, 닫힘, 전체)', u5.wl === true && u5.open === 3 && u5.closed === 148 && u5.all === 158 && u5.round === 1 && u5.go === true, JSON.stringify(r.s.unv));
  chk('문서 갱신 실패 체인: 판정 줄 = 해소 원장 값', r.s.status === 'fail' && r.s.verdict && r.s.verdict.text === '보완 뒤 문서 갱신 전, 해소 원장 열린 행 3(닫힘 148/전체 158)' && r.md[2] === r.s.verdict.text, JSON.stringify(r.s.verdict) + ' / ' + r.md.slice(0, 6).join(' / '));
  chk('문서 갱신 실패 체인: 다음 = 실패 단계 확인 1줄, 1판 문서 링크 없음', /^\d+단계 '9\. 문서 갱신' 실패 원인 확인$/.test(r.s.verdict.next) && r.s.verdict.file === '' && r.md[4] === `다음: ${r.s.verdict.next}` && r.md.filter(l => /^다음/.test(l)).length === 1, r.md.join(' / '));
  r = await run('다른 업무', 'VDR0003');
  chk('CheckList 아닌 업무: 판정 줄 없음, 종전 문구', r.s.status === 'done' && !r.s.verdict && !r.sum.some(l => /판정/.test(l)) && r.md.some(l => /Status 탭의 단계/.test(l)) && !r.md.some(l => /판정/.test(l)), r.md.join(' / '));
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
