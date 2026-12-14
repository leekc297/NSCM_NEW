// share5xx 세션 공유 버림 사유(2026-12-01, 개선안 20261201021803_SELF) 자기 시험. 실패 1건이라도 있으면 exit 1
//   langlock.selftest.js 처럼 typescript 로 바꿔 올린다. 파일, 서버를 쓰지 않는다.
const fs = require('fs'), path = require('path');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(__dirname, '..', '..', '..', 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261203021531_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const src = fs.readFileSync(path.join(__dirname, 'share5xx.ts'), 'utf8');
const m = { exports: {} };
new Function('module', 'exports', 'require', '__dirname', ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020', esModuleInterop: true } }).outputText)(m, m.exports, require, __dirname);
const S = m.exports;
const cases = [];
const t = (name, ok) => cases.push([name, !!ok]);

const B = 'http://localhost:5173';
const NOTICE = B + '/api/notice/44/attachments';
const PROC = B + '/api/SCP0005/SEL_SCP0005/call-proc';

// 표본 5건(개선안 verify)
t('공지 첨부 GET 500 = 버리지 않음', S.shareDirty5xx([{ url: NOTICE, status: 500, method: 'GET' }]).length === 0 && S.shareDirtyReason([{ url: NOTICE, status: 500, method: 'GET' }]) === '');
t('같은 주소 POST 500 = 버림', S.shareDirty5xx([{ url: NOTICE, status: 500, method: 'POST' }]).length === 1);
t('SCP0005 call-proc 500 = 버림', S.shareDirty5xx([{ url: PROC, status: 500, method: 'POST' }]).length === 1);
const mix = [{ url: NOTICE, status: 500, method: 'GET' }, { url: PROC, status: 502, method: 'POST' }];
t('공지 첨부 GET 과 call-proc 섞임 = 버림(call-proc 1건)', S.shareDirty5xx(mix).length === 1 && S.shareDirty5xx(mix)[0].url === PROC);
t('메서드 없음 = 버림', S.shareDirty5xx([{ url: NOTICE, status: 500 }]).length === 1);

// 사유 문구와 경계
t('사유 = 서버 5xx <상태> <주소의 /api/ 뒤>', S.shareDirtyReason(mix) === '서버 5xx 502 SCP0005/SEL_SCP0005/call-proc');
t('사유는 종전 문구로 시작', S.shareDirtyReason([{ url: PROC, status: 500, method: 'POST' }]).startsWith('서버 5xx'));
t('쿼리 붙은 공지 첨부 GET = 버리지 않음', S.shareDirty5xx([{ url: NOTICE + '?t=1', status: 503, method: 'get' }]).length === 0);
t('공지 번호가 숫자가 아니면 버림', S.shareDirty5xx([{ url: B + '/api/notice/abc/attachments', status: 500, method: 'GET' }]).length === 1);
t('첨부 아래 경로(내려받기)는 버림', S.shareDirty5xx([{ url: NOTICE + '/7/download', status: 500, method: 'GET' }]).length === 1);
t('공지 목록 GET 은 버림', S.shareDirty5xx([{ url: B + '/api/notice/44', status: 500, method: 'GET' }]).length === 1);
t('다른 경로 뒤에 붙은 같은 꼴은 버림', S.shareDirty5xx([{ url: B + '/api/SCP0005/api/notice/44/attachments', status: 500, method: 'GET' }]).length === 1);
t('빈 목록 = 버릴 건 없음', S.shareDirty5xx([]).length === 0 && S.shareDirtyReason([]) === '');
t('주소 경로 꺼내기', S.apiPath(NOTICE + '?a=1#x') === '/api/notice/44/attachments' && S.apiPath('http://x/y') === '');

let bad = 0;
for (const [n, ok] of cases) { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) bad++; }
console.log(`selftest ${cases.length - bad}/${cases.length}`);
process.exit(bad ? 1 : 0);
