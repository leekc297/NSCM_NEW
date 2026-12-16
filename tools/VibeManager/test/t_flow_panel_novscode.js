// 2026-12-10 개선안 20261210002528_INC: VS Code 밖 node(VMO 엔진 프로세스)에서 flow-panel 을 불러올 수 있어야 함.
//   ① require('./flow-panel') 이 throw 하지 않음
//   ② targets, stageStatus 는 함수, STAGES 는 배열
//   ③ 파일 맨 위(함수 밖)에서 require('vscode') 를 부르지 않음
//   사용: node test/t_flow_panel_novscode.js [VibeManager 폴더]
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
let fp = null; let err = '';
try { fp = require(path.join(dir, 'flow-panel')); } catch (e) { err = String(e && e.message || e).split('\n')[0]; }
chk('① VS Code 밖에서 불러오기', !!fp, err);
chk('② targets, stageStatus 함수 · STAGES 배열', !!fp && typeof fp.targets === 'function' && typeof fp.stageStatus === 'function' && Array.isArray(fp.STAGES));
const src = fs.readFileSync(path.join(dir, 'flow-panel.js'), 'utf8');
const top = src.split(/\r?\n/).filter(l => /^(const|let|var)\s+\w+\s*=\s*require\(['"]vscode['"]\)/.test(l));
chk('③ 맨 위 require(vscode) 없음', top.length === 0, top.join(' | '));
// 개선안 20261213170851_SELF(R584): 기준선 대조(gateBaseline)는 동기 git 실행을 쓰지 않고, 첫 호출 = 확인 중, 계산 끝 = 구독자 알림 뒤 바뀐 화면 폴더
const gbSrc = (/function gbCompute[\s\S]*?\nfunction gateBaseline[\s\S]*?\n}\n/.exec(src) || [''])[0];
chk('④ 기준선 대조에 execFileSync, readFileSync 해시 없음', !!gbSrc && !/execFileSync|readFileSync\(full\)/.test(gbSrc));
(async () => {
  if (fp && typeof fp.gateBaseline === 'function' && typeof fp.onGateBaseline === 'function') {
    const os = require('os'); const cpx = require('child_process');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_gb_'));
    try {
      cpx.execFileSync('git', ['init', '-q'], { cwd: tmp, windowsHide: true });
      const pg = path.join(tmp, 'features', 'a', 'src', 'pages', 'X'); fs.mkdirSync(pg, { recursive: true });
      fs.writeFileSync(path.join(pg, 'index.tsx'), 'x');
      const pg2 = path.join(tmp, 'features', 'a', 'src', 'pages', 'Y'); fs.mkdirSync(pg2, { recursive: true });
      fs.writeFileSync(path.join(pg2, 'index.tsx'), 'y');
      const sha = require('crypto').createHash('sha1').update('y').digest('hex');
      const bf = path.join(tmp, 'gate_baseline.tsv');
      fs.writeFileSync(bf, `# at=2026-12-16 11:00:00\n${sha}\tfeatures/a/src/pages/Y/index.tsx\n`);
      const p = { tobeDir: tmp };
      const got = new Promise(res => { const off = fp.onGateBaseline(v => { off(); res(v); }); setTimeout(() => res('timeout'), 20000); });
      const first = fp.gateBaseline(p, bf);
      chk('⑤ 첫 호출 = 확인 중(앞 값 없음)', !!first && first.pending === true, JSON.stringify(first));
      const v = await got;
      chk('⑥ 계산 끝 = 구독자 알림', v && v !== 'timeout' && v.dirs instanceof Set, v === 'timeout' ? 'timeout' : '');
      const second = fp.gateBaseline(p, bf);
      chk('⑦ 다음 호출 = 바뀐 폴더 X 만', !!second && !second.pending && second.dirs.has('features/a/src/pages/X') && !second.dirs.has('features/a/src/pages/Y') && second.at === '2026-12-16 11:00:00', second && second.dirs ? [...second.dirs].join(',') : '');
    } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
  } else chk('⑤ gateBaseline, onGateBaseline 내보냄', false);
  console.log(ok ? 'ALL PASS' : 'SOME FAIL');
  process.exit(ok ? 0 : 1);
})();
