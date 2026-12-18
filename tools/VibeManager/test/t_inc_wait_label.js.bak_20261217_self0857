'use strict';
// 개선안 20261214230649_VISION: VMO 사건 목록에서 '조치 중'과 '개선안 반영 대기'를 나눔
// workbench._incWaitOf = 사건 1건의 대기 판정 · _incWaitSplit = 요약 건수 · orchestra.js incWaitBtn = 대기 단추(이름 있음)
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const vm = require('vm');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'incwait-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
require(path.join(dir, 'orch-events')).init(vibeDir);
const wb = require(path.join(dir, 'workbench')); const W = wb._incWaitOf; const S = wb._incWaitSplit;
chk('0 시험 함수 있음', typeof W === 'function' && typeof S === 'function');

const props = { P1: { id: 'P1', status: 'pending' }, P2: { id: 'P2', status: 'applying' }, P3: { id: 'P3', status: 'approved' }, P4: { id: 'P4', status: 'apply-failed' }, P5: { id: 'P5', status: 'applied' } };
const pg = id => props[id] || null;
const inc = (id, status, ref) => ({ id, status, handler: ref === undefined ? undefined : { by: 'autoapply', ref, at: '2026-12-15 10:00:00' }, at: '2026-12-15 09:00:00' });

const a = W(inc('I0', 'acting'), pg, '');
chk('1 handler 없는 acting = 조치 중', a.wait === false && a.handlerRef === '', JSON.stringify(a));
const b = W(inc('I1', 'acting', 'P1'), pg, '');
chk('2 개선안 pending = 반영 대기, 기다린 시간 시작 = handler.at', b.wait === true && b.propStatus === 'pending' && b.waitSince === '2026-12-15 10:00:00' && b.handlerBy === 'autoapply', JSON.stringify(b));
chk('3 개선안 applying = 조치 중', W(inc('I2', 'acting', 'P2'), pg, '').wait === false);
chk('4 개선안 파일 없음 = 조치 중', W(inc('I3', 'acting', 'NOFILE'), pg, '').wait === false);
chk('5 approved, apply-failed = 반영 대기, applied = 조치 중', W(inc('I4', 'acting', 'P3'), pg, '').wait === true && W(inc('I5', 'acting', 'P4'), pg, '').wait === true && W(inc('I6', 'acting', 'P5'), pg, '').wait === false);
chk('6 에이전트가 지금 잡은 사건 = 조치 중', W(inc('I1', 'acting', 'P1'), pg, 'I1').wait === false);
chk('7 acting 아닌 사건 = 대기 아님', W(inc('I7', 'need-user', 'P1'), pg, '').wait === false && W(inc('I8', 'open', 'P1'), pg, '').wait === false);
chk('8 개선안 읽기 오류 = 조치 중', W(inc('I9', 'acting', 'P1'), () => { throw new Error('x'); }, '').wait === false);

const list = [inc('I0', 'acting'), inc('I1', 'acting', 'P1'), inc('I2', 'acting', 'P2'), inc('I3', 'acting', 'NOFILE'), inc('I4', 'acting', 'P3'), inc('I7', 'need-user', 'P1')].map(x => Object.assign(W(x, pg, ''), x));
const sp = S(list); const oldActing = list.filter(x => x.status === 'acting').length;
chk('9 요약 건수 합 = 종전 acting 건수', sp.acting + sp.wait === oldActing && sp.wait === 2 && sp.acting === 3, JSON.stringify(sp) + ' 종전 ' + oldActing);

// 웹뷰 단추: orchestra.js 의 incWaitBtn 원문을 떼어 돌림
const src = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
const m = src.match(/function incWaitSec\(x\)\{[^\n]*\n[^\n]*function incWaitBtn\(x\)\{[^\n]*\n/) || src.match(/function incWaitBtn\(x\)\{[^\n]*\n/);
const m2 = src.match(/function incWaitSec\(x\)\{[^\n]*\n/);
chk('10 웹뷰 함수 있음', !!m && !!m2);
if (m && m2) {
  const fnBtn = src.match(/function incWaitBtn\(x\)\{[^\n]*\n/)[0];
  const ctx = { KO: true, prKo: { pending: '승인 대기' }, esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), sec: n => Math.round(n) + '초', Date };
  vm.createContext(ctx); vm.runInContext(m2[0] + fnBtn + ';this.out=incWaitBtn(X);', Object.assign(ctx, { X: Object.assign({ status: 'acting', wait: true, handlerRef: 'P1', propStatus: 'pending' }, { waitSince: '' }) }));
  const h = String(ctx.out || '');
  chk('11 단추 = button 요소, 이름(aria-label) 있음, 개선안 id 연결', /^<button type="button" class="kwait" data-iw="P1" aria-label="[^"]+"/.test(h) && /개선안 반영 대기/.test(h), h);
}
chk('12 단추 누르면 개선안 줄 열기(data-iw → incGoProp)', /querySelectorAll\('\[data-iw\]'\)\.forEach\(b=>b\.onclick=e=>\{ e\.stopPropagation\(\); incGoProp\(b\.dataset\.iw\);/.test(src) && /function incGoProp\(id\)\{[^\n]*prQ='id:'\+id;[^\n]*show\('prop'\)/.test(src));
chk('13 workbench postIncidents 가 대기 판정을 함께 보냄', /items: incPick\.map\(x => Object\.assign\(incWaitOf\(x, incPg, incCur\)/.test(fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8')));
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
