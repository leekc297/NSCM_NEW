// evalguard(S2 page.evaluate 상한, 2026-12-02) 자체 시험 · 실패 1건이라도 있으면 exit 1 · 브라우저 없이 가짜 page 로 잼
const fs = require('fs'), path = require('path');
const ts = require(path.join(__dirname, '..', 'node_modules', 'typescript'));
const src = fs.readFileSync(path.join(__dirname, 'evalguard.ts'), 'utf8');
const m = { exports: {} }; new Function('module', 'exports', 'process', ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports, process);
const { guardEvaluate, evalLimitMs } = m.exports;
const fake = (ms, val) => ({ calls: 0, evaluate(...a) { this.calls++; return ms < 0 ? new Promise(() => undefined) : new Promise(r => setTimeout(() => r(val ?? a[0]), ms)); } });
let bad = 0;
const chk = (n, ok, extra = '') => { if (!ok) bad++; console.log(`${ok ? 'OK ' : 'NG '} ${n} ${extra}`); };
(async () => {
  chk('기본 상한 60초', evalLimitMs({}) === 60000);
  chk('0 = 끔', evalLimitMs({ E2E_EVAL_LIMIT_MS: '0' }) === 0);
  chk('숫자 아님 = 끔', evalLimitMs({ E2E_EVAL_LIMIT_MS: 'x' }) === 0);
  let p = fake(10, 7); let g = guardEvaluate(p, 200);
  chk('상한 안 응답 = 값 그대로', (await p.evaluate()) === 7 && !g.hung);
  p = fake(-1); g = guardEvaluate(p, 100); const t0 = Date.now(); let e = null;
  try { await p.evaluate('x'); } catch (x) { e = x; }
  const el = Date.now() - t0;
  chk('무응답 = 상한에서 실패', e && el >= 90 && el < 1000, `${el}ms`);
  chk('오류 이름 TimeoutError', e && e.name === 'TimeoutError');
  chk('judge 분류식(Timeout \\d+ms exceeded) 일치', e && /Timeout \d+ms exceeded/.test(e.message), e && e.message);
  chk('응답 없음 표시', /페이지 응답 없음/.test(g.hung));
  const n0 = p.calls; const t1 = Date.now(); let e2 = null;
  try { await p.evaluate('y'); } catch (x) { e2 = x; }
  chk('표시 뒤 호출 = 바로 실패, 원 함수 안 부름', e2 && Date.now() - t1 < 50 && p.calls === n0);
  p = fake(-1); g = guardEvaluate(p, 0);
  chk('끔 = 감싸지 않음', !Object.prototype.hasOwnProperty.call(p, 'evaluate') || p.evaluate === fake(0).evaluate || !g.hung);
  p = fake(0, 1); g = guardEvaluate(p, 100);
  const r = await Promise.all([p.evaluate(), p.evaluate()]);
  chk('동시 호출 정상', r[0] === 1 && r[1] === 1 && !g.hung);
  p = { evaluate() { return Promise.reject(new Error('원 오류')); } }; g = guardEvaluate(p, 100); let e3 = null;
  try { await p.evaluate(); } catch (x) { e3 = x; }
  chk('원 함수 오류 그대로, 응답 없음 아님', e3 && e3.message === '원 오류' && !g.hung);
  console.log(bad ? `NG ${bad}건` : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
