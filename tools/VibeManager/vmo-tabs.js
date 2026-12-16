// 2026-12-16 사용자 지적 '리로드 시 VMO 가 여러개 발생했다가 사라지는 현상'.
//   12:55:05 VS Code 저장 상태(workspaceStorage state.vscdb, memento/workbench.parts.editor)에 VMO 탭(vibeManager.orchestra) 2개가 남아 있었음.
//   다시 로드 때 VS Code 가 저장된 VMO 탭을 모두 되살리고, extension.js 되살리기(registerWebviewPanelSerializer)는 두 번째부터 닫음(보였다가 사라짐).
//   자동 열기(orch.autoOpen, 기동 1.5초 뒤)는 아직 되살리지 않은 VMO 탭이 있어도 orchWB 가 비어 있으면 새 탭을 만들어 다음 로드 때 저장 탭이 늘어남.
//   이 모듈: 열린 탭 목록에서 VMO 탭을 찾아 1개만 남기고 닫을 탭과 새로 만들지 여부를 정함. vscode 객체를 받아 시험에서 가짜 목록을 넣을 수 있음
'use strict';
const VMO_RE = /(?:^|[-.])vibeManager\.orchestra$/;
/** VMO 탭 목록 [{ tab, active }]. tabGroups 없음(옛 VS Code) = [] */
function vmoTabs(vscode) {
  const out = []; const tg = vscode && vscode.window && vscode.window.tabGroups; if (!tg || !Array.isArray(tg.all)) return out;
  const TI = vscode.TabInputWebview;
  for (const g of tg.all) for (const t of (g && g.tabs) || []) { const i = t && t.input; if (!i) continue; if (TI && !(i instanceof TI) && typeof i.viewType !== 'string') continue; if (VMO_RE.test(String(i.viewType || ''))) out.push({ tab: t, active: !!t.isActive }); }
  return out;
}
/** 자동 열기 판정. hasLive = 이미 되살린(또는 만든) VMO 창이 있음.
 *  반환 { close: 닫을 탭[], create: 새로 만들지, keep: 남길 탭 수 } */
function plan(tabs, hasLive) {
  const a = tabs || []; if (a.length <= 1) return { close: [], create: !hasLive && a.length === 0, keep: a.length };
  const keepIdx = Math.max(0, a.findIndex(x => x.active)); // 보이는 탭(되살린 창일 가능성이 큼)을 남김. 없으면 첫 탭
  return { close: a.filter((_, i) => i !== keepIdx).map(x => x.tab), create: false, keep: 1 };
}
/** 정리 실행. 반환 { found, closed, create } */
async function tidy(vscode, hasLive) {
  const tabs = vmoTabs(vscode); const p = plan(tabs, hasLive); let closed = 0;
  if (p.close.length) { try { await vscode.window.tabGroups.close(p.close, true); closed = p.close.length; } catch { closed = 0; } }
  return { found: tabs.length, closed, create: p.create };
}
module.exports = { vmoTabs, plan, tidy, VMO_RE };
