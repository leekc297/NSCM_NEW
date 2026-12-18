// 2026-12-16 사용자 지적 '리로드 시 VMO 가 여러개 발생했다가 사라지는 현상'. vmo-tabs.js 판정과 정리(가짜 탭 목록)
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const vt = require(path.join(dir, 'vmo-tabs'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
class TI { constructor(v) { this.viewType = v; } }
const tab = (v, act) => ({ input: new TI(v), isActive: !!act, label: v });
const mk = groups => { const closed = []; return { closed, vscode: { TabInputWebview: TI, window: { tabGroups: { all: groups.map(t => ({ tabs: t })), close: async (ts) => { closed.push(...ts); return true; } } } } }; };
(async () => {
  { const m = mk([[tab('mainThreadWebview-vibeManager.orchestra'), tab('mainThreadWebview-vibeManager.vma')], [tab('mainThreadWebview-vibeManager.orchestra', true)]]);
    const a = vt.vmoTabs(m.vscode); chk('VMO 탭 2개 찾음(VMA 탭 제외, 그룹 2개)', a.length === 2, a.length);
    const r = await vt.tidy(m.vscode, false); chk('2개 = 보이는 탭 남기고 1개 닫음, 새로 안 만듦', r.found === 2 && r.closed === 1 && !r.create && m.closed.length === 1 && !m.closed[0].isActive, r); }
  { const m = mk([[tab('mainThreadWebview-vibeManager.orchestra'), tab('vibeManager.orchestra'), tab('mainThreadWebview-vibeManager.orchestra')]]);
    const r = await vt.tidy(m.vscode, false); chk('3개, 보이는 탭 없음 = 첫 탭 남기고 2개 닫음', r.closed === 2 && m.closed.length === 2 && !m.closed.includes(m.vscode.window.tabGroups.all[0].tabs[0]), r); }
  { const m = mk([[tab('mainThreadWebview-vibeManager.orchestra')]]);
    const r = await vt.tidy(m.vscode, false); chk('1개 + 되살린 창 없음 = 닫지 않고 새로 안 만듦(되살리기 대기)', r.found === 1 && r.closed === 0 && r.create === false, r); }
  { const m = mk([[tab('mainThreadWebview-vibeManager.workbench')]]);
    const r = await vt.tidy(m.vscode, false); chk('0개 + 되살린 창 없음 = 새로 만듦', r.found === 0 && r.create === true, r);
    const r2 = await vt.tidy(m.vscode, true); chk('0개 + 되살린 창 있음 = 새로 안 만듦', r2.create === false, r2); }
  { const r = await vt.tidy({ window: {} }, false); chk('tabGroups 없는 VS Code = 종전대로 새로 만듦', r.found === 0 && r.create === true, r); }
  chk('다른 확장 orchestra 이름은 안 셈', !vt.VMO_RE.test('mainThreadWebview-other.orchestra') && vt.VMO_RE.test('vibeManager.orchestra'));
  { const src = require('fs').readFileSync(path.join(dir, 'extension.js'), 'utf8'); chk('extension.js 자동 열기가 tidy 결과로 새 창을 정함', /require\('\.\/vmo-tabs'\)\.tidy\(vscode, live\)/.test(src) && /if \(live \|\| r\.create\) workbench\.openOrchestra/.test(src)); }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
