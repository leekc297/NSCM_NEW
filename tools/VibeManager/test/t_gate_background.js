// 2026-12-10 사용자 지시 'BATCH JOB 이 개선안을 반영할 때마다 앞뒤로 도는 반영 게이트는 BACKGROUND 에서 돌도록' 시험
//   ① 게이트 회차 판정(why '개선안 반영 게이트…') ② 게이트 회차 프로세스 = 낮은 우선순위 ③ 화면: 게이트 중 자가진단 카드, 새 결과 표시 안 띄움 ④ 끄기 orch.gateBackground false
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gatebg-')); const p = { root, vibeDir: path.join(root, '.vibe') };
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true }); fs.writeFileSync(HJ, '{"orch":{}}');
const sc = require(path.join(dir, 'orch-selfcheck'));
sc.init({ paths: () => p, timer: false, incidents: false, autoSync: false, inventory: false, docStyle: false, vmDir: dir });
chk('1 게이트 문구 판정', sc._isGateWhy('개선안 반영 게이트') && sc._isGateWhy('개선안 반영 게이트(점검 중 VM 파일 변경, 다시 잼)') && !sc._isGateWhy('정기') && !sc._isGateWhy('VM 파일 변경'));
chk('2 기본 = 게이트 백그라운드 켬', sc._gateBg('개선안 반영 게이트') === true);
fs.writeFileSync(HJ, '{"orch":{"gateBackground":false}}'); chk('3 orch.gateBackground false = 끔', sc._gateBg('개선안 반영 게이트') === false); fs.writeFileSync(HJ, '{"orch":{}}');
const kid = ['-e', "setTimeout(()=>console.log('PRI '+require('os').getPriority()),700)"];
(async () => {
  const lo = await sc._shLow(process.execPath, kid, { timeoutSec: 20 }); const hi = await sc._sh(process.execPath, kid, { timeoutSec: 20 });
  const pr = r => Number((/PRI (-?\d+)/.exec(r.out) || [])[1]);
  const me = os.getPriority(); // run_all 이 낮은 우선순위로 띄우면 이 시험도 낮음. 보통 점검 자식은 부모와 같음
  chk('4 게이트 회차 프로세스 = 낮은 우선순위(BELOW_NORMAL 10 이하)', pr(lo) >= os.constants.priority.PRIORITY_BELOW_NORMAL && pr(lo) >= me, lo.out);
  chk('5 보통 점검 프로세스 = 부모와 같은 우선순위(낮추지 않음)', pr(hi) === me, hi.out + ' 부모 ' + me);
  const st = sc.status(); chk('6 점검 없을 때 status gateRun false, runWhy 빈값', st.gateRun === false && st.runWhy === '');
  const S = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8'), O = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8'), WB = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('7 run 이 게이트 회차에 low 전달, 진행과 끝 알림에 gate', /runCheck\(id, \{ low: bg(, undef: id === 'S1' && isGateWhy\(why\))?(, \.\.\.\(id === 'S2' && fpWatch \? \{ watch: fpWatch \} : \{\}\))?(, \.\.\.\(id === 'S2' && fz \? \{ freeze: \{ dir: fz\.dir, root: fz\.root \} \} : \{\}\))? \}\)/.test(S) && /say\('progress', \{ id, name: NAMES\[id\], gate: bg \}\)/.test(S) && /say\('done', \{ summary: res\.summary, gate: gateBg\(why\) \}\)/.test(S));
  chk('8 엔진 호출에도 low 전달', /\[id, \{ low: !!\(o && o\.low\)(, undef: !!\(o && o\.undef\))?(, \.\.\.\(o && o\.watch \? \{ watch: o\.watch \} : \{\}\))?(, \.\.\.\(o && o\.freeze \? \{ freeze: o\.freeze \} : \{\}\))? \}\]/.test(S));
  chk('8b 게이트 전용 호출(실패 시험만 다시, 문장 규칙, 엔진 자기점검, 화면 게이트) 4곳 낮은 우선순위', (S.match(/low: gateBg\('개선안 반영 게이트'\)/g) || []).length === 4 && /\(lowPri \|\| \(o && o\.low\)\) && child\.pid/.test(S));
  chk('9 화면: 게이트 중 자가진단 카드 안 띄움, 메타 문구', /rtAlive\(rtS,now\)&&!scSt\.gateRun\) card\('self'/.test(O) && /반영 게이트 백그라운드 점검 중/.test(O));
  chk('10 창: 게이트 끝은 자가진단 탭 새 결과 표시 안 함', /fresh: !m\.gate && m\.kind === 'done'/.test(WB));
  try { sc.dispose && sc.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
