// 조회 속도 개선 요청 글에만 측정 생성기(tools/Gen/pkg_perf_bench.py) 안내가 붙는지(개선안 20261209232854_SELF)
//   사용: node test/t_perf_note.js <VibeManager 폴더>
const Module = require('module'); const path = require('path');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
try {
  const wbm = require(path.join(dir, 'workbench'));
  const f = wbm._perfNote;
  chk('perfNote 내보냄', typeof f === 'function');
  const a = typeof f === 'function' ? f('조회 속도 개선 요청') : '';
  chk("'조회 속도 개선 요청' = 생성기 안내 붙음", /tools\/Gen\/pkg_perf_bench\.py/.test(a), a.slice(0, 60));
  chk('plan 과 run 새 옵션 안내(개선안 20261212085717_SELF)', /diff, plan/.test(a) && /--repeat/.test(a) && /--arraysize/.test(a) && /--session/.test(a), a.slice(0, 80));
  // 개선안 20261217205732_SELF: 배치 SP 속도 개선 요청에 batch_perf_bench.py 안내
  const c = typeof f === 'function' ? f('시간소요량을 보면 ANL_PSI_GLOBAL_SMALL 의 경우에도 속도개선이 필요해 보이는데, 개선 요청 드립니다.') : '';
  chk('ANL_PSI_GLOBAL_SMALL 속도개선 요청 = batch_perf_bench.py 안내 붙음', /tools\/Gen\/batch_perf_bench\.py fetch, hist, run, diff/.test(c), c.slice(-80));
  const b = typeof f === 'function' ? f('SSP0046 버튼 오류') : 'x';
  chk("'SSP0046 버튼 오류' = 안내 없음", b === '', JSON.stringify(b));
  // 개선안 20261216043948_SELF: VMA 창(wb.free)과 화면 ID 없는 경로도 안내를 붙임
  const src = require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8').split(/\r?\n/);
  const freeLine = src.find((l) => /^\s*if \(wb\.free\) return /.test(l)) || '';
  chk('VMA 창 경로(if (wb.free) return) = perfNote(text) 붙임', /perfNote\(text\)/.test(freeLine), freeLine.trim().slice(0, 60));
  const noIdLine = src.find((l) => /^\s*if \(!id\) return `\$\{linkNote\}/.test(l)) || '';
  chk('화면 ID 없는 경로(if (!id) return) = perfNote(text) 붙임', /perfNote\(text\)/.test(noIdLine), noIdLine.trim().slice(0, 60));
} catch (e) { chk('workbench 불러오기', false, e && e.message); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
