// 2026-12-10 개선안 20261210181705_SELF 시험: selfcheck-s1.js hiddenScanSrc 가 CSS display 규칙이 hidden 속성을 덮어쓰는 결함을 잡는지 본다.
//   사용: node test/t_orch_selfcheck_hidden.js <VibeManager 폴더>
'use strict';
const path = require('path');
const fs = require('fs');
const dir = process.argv[2] || path.join(__dirname, '..');
const s = require('../selfcheck-s1');
let pass = 0, fail = 0;
const ok = (c, name, info) => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, info === undefined ? '' : JSON.stringify(info)); } };

// 12-02 orchestra.js 형태
const base = '<style>.needtop{border:1px solid red;display:flex;gap:4px}</style><div class="needtop" id="bNeed" hidden></div><div class="needtop" id="bEng" hidden></div>';
let r = s.hiddenScanSrc(base, 'o.js');
ok(r.length === 1 && r[0].cls === 'needtop' && r[0].ids.join(',') === 'bNeed,bEng', 'H1 .needtop{display:flex} + bNeed, bEng hidden = 1건 상세 bNeed, bEng', r);
ok(r[0] && r[0].display === 'flex' && r[0].line === 1, 'H1 display, 줄', r[0]);
r = s.hiddenScanSrc(base.replace('</style>', '.needtop[hidden]{display:none}</style>'), 'o.js');
ok(r.length === 0, 'H2 .needtop[hidden]{display:none} 있으면 0건', r);
r = s.hiddenScanSrc('<style>[hidden]{display:none}.x{display:flex}</style><span class="x" id="a" hidden></span>', 'o.js');
ok(r.length === 1, 'H3 앞에만 [hidden]{display:none}, 뒤에 .x{display:flex} = 1건', r);
r = s.hiddenScanSrc('<style>.x{display:flex}[hidden]{display:none}</style><span class="x" id="a" hidden></span>', 'o.js');
ok(r.length === 0, 'H4 클래스 규칙 뒤 [hidden]{display:none} = 0건', r);
r = s.hiddenScanSrc('<style>[hidden]{display:none!important}.x{display:flex}</style><span class="x" id="a" hidden></span>', 'o.js');
ok(r.length === 0, 'H5 [hidden]{display:none!important} = 0건', r);
r = s.hiddenScanSrc('<style>.x{display:inline-flex}</style><span class="x y" id="jx"></span><script>document.getElementById(\'jx\').hidden=true;</script>', 'o.js');
ok(r.length === 1 && r[0].ids[0] === 'jx', 'H6 getElementById(\'x\').hidden=true = 1건', r);
r = s.hiddenScanSrc('<style>.x{display:inline-flex}</style><span class="x" id="jx"></span><script>function p(){ const w=$(\'jx\'); w.hidden=!on; }</script>', 'o.js');
ok(r.length === 1, 'H7 변수에 받은 $(\'id\') 의 .hidden= = 1건', r);
r = s.hiddenScanSrc('<style>.x{display:flex}</style><span class="x" id="a" hidden style="display:none"></span>', 'o.js');
ok(r.length === 0, 'H8 태그 안 style="display:none" = 0건', r);
r = s.hiddenScanSrc('<style>.x{display:flex}</style><span class="x" id="a" aria-hidden="true"></span><script>if($(\'a\').hidden==true){}</script>', 'o.js');
ok(r.length === 0, 'H9 aria-hidden, .hidden== 비교 = 0건', r);
r = s.hiddenScanSrc('<style>.x{display:flex} /* 주석 */\n.x[hidden]{display:none}</style><span class="x" id="a" hidden></span>', 'o.js');
ok(r.length === 0, 'H10 앞 규칙 뒤 주석이 있어도 .x[hidden] 인식 = 0건', r);
r = s.hiddenScanSrc('<style>.x{color:red}</style><span class="x" id="a" hidden></span>', 'o.js');
ok(r.length === 0, 'H11 display 없는 클래스 = 0건', r);

// jobs.js jpar 사례: 막는 규칙을 빼면 1건
const jobs = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8');
r = s.hiddenScanSrc(jobs.replace('.mini[hidden]{display:none}', ''), 'jobs.js');
ok(r.length === 1 && r[0].ids.includes('jpar'), 'H12 jobs.js 에서 .mini[hidden] 빼면 jpar 1건', r);

// 지금 파일
for (const f of ['orchestra.js', 'workbench.js', 'jobs.js']) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  r = s.hiddenScanSrc(src, f);
  ok(r.length === 0, `H13 지금 ${f} 0건`, r);
}
const sc = s.scan({ vmDir: dir, root: path.join(dir, '..', '..'), undef: false });
ok(/^\d+건 · \d+ms$/.test(sc.hidden), 'H14 scan() 반환 hidden 칸', sc.hidden);
ok(sc.items.filter(i => /^S1\|hidden\|/.test(i.key)).length === 0, 'H14 scan() VM 전체 숨김 덮어씀 0건', sc.items.filter(i => /^S1\|hidden\|/.test(i.key)));

// 2026-12-14 개선안 20261210200115_SELF: 편집 직후 hook 이 고친 파일 1개의 정의 안 된 이름을 알림(사례 workbench.js 주석에 묻힌 const cwd)
{
  const os = require('os'); const cp = require('child_process'); const root = path.resolve(dir, '..', '..');
  const hook = path.join(root, '.claude', 'hooks', 'check-vm-doc-style.py');
  const bad = "'use strict';\n// 실행 폴더 const cwd = process.cwd();\nmodule.exports = () => cwd;\n";
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmundef-')); const td = path.join(tmp, 'tools', 'VibeManager'); fs.mkdirSync(td, { recursive: true });
  const f = path.join(td, 'sample.js'); fs.writeFileSync(f, bad);
  const u = s.undefFile(f, root);
  if (u.skip) console.log('SKIP U1~U3 정의 안 된 이름 검사', u.skip);
  else {
    ok(u.hits.length === 1 && u.hits[0].name === 'cwd' && u.hits[0].lines.join() === '3', 'U1 주석에 묻힌 const cwd = 1건, 3줄', u);
    const run = () => cp.spawnSync('python', [hook], { input: JSON.stringify({ tool_name: 'Edit', tool_input: { file_path: f, old_string: 'x', new_string: '실행 폴더' } }), encoding: 'utf8', timeout: 30000, windowsHide: true });
    if (!fs.existsSync(hook)) console.log('SKIP U2, U3 hook 파일 없음');
    else {
      let h = run(); ok(h.status === 0 && /정의 안 된 이름/.test(h.stdout) && /'cwd' 3줄/.test(h.stdout), "U2 hook 출력에 'cwd', 종료 코드 0", [h.status, h.stdout, h.stderr]);
      fs.writeFileSync(f, bad.replace('폴더 const', '폴더\nconst')); h = run();
      ok(h.status === 0 && !/정의 안 된 이름/.test(h.stdout), 'U3 선언을 주석 밖으로 빼면 알림 없음', [h.status, h.stdout, h.stderr]);
    }
  }
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
}

console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS  PASS ${pass}`);
process.exit(fail ? 1 : 0);
