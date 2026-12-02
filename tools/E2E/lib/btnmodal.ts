// 2026-12-02 T793(SSP0005 E4 8행 'BtnInput_Click 경로 메시지 … 수동 검수', V-6f1aea63 오판): AS-IS 화면 입력 버튼(btnXxx_Click)의 안내를
//   TO-BE 버튼영역 전용 버튼 → 입력 팝업 → 확인 단추까지 눌러 잰다. 종전 검사는 팝업을 여는 단추만 누르고 확인 단추를 누르지 않았고,
//   '선택 없음' 시험은 값을 비운 채 확인을 눌러 값 미선택 안내를 선택 없음 안내로 셌다.
//   화면 ID, 버튼 이름, 칸 라벨을 고정하지 않는다. 저장은 하지 않고 끝나면 화면을 다시 읽어 바뀐 칸을 버린다. 순수 함수는 btnmodal.selftest.js
import type { Page } from '@playwright/test';

import type { Nscm } from './nscm';
import { probe } from './probe';
import { matchTpl } from './saveerr';

export type GuardKind = 'pre' | 'noval' | 'nosel' | '';
/** AS-IS 가드 글 → 종류. pre = 조회 전(또는 편집 모드 아님), noval = 입력 값 미선택, nosel = 그리드 선택 없음 */
export function guardKind(guard: string): GuardKind {
  const c = String(guard || '').split('▸').pop() || '';
  if (/\.Length\s*<\s*1|\.Length\s*==\s*0|GetSelections\(\)/.test(c)) return 'nosel';
  if (/\bcbo\w*\.(SelectedValue|EditValue|ControlValues?|SelectedItem)\s*==\s*null/i.test(c) || /IsNullOrEmpty\(\s*(this\.)?(cbo|lue|txt)\w*\./i.test(c)) return 'noval';
  if (/Visible\s*==\s*false|RowCount\s*==\s*0|Rows\.Count\s*==\s*0/.test(c)) return 'pre';
  return /Count\s*==\s*0|Count\s*<\s*1/.test(c) ? 'nosel' : '';
}
export type ModalRun = { btn: string; opened: boolean; alertAtOpen: string; okLabel: string; alertAtOk: string; closed: boolean; empties: string[]; filled: string[]; picked: string; rows: number; note: string };
/** 판정. tpls = AS-IS 문구와 짝 TO-BE 문구(비면 문구 비교 안 함), cmp = 문구를 비교하는가 */
export function judgeModalGuard(code: string, kind: GuardKind, run: ModalRun | null, tpls: string[], cmp: boolean): { result: 'PASS' | 'FAIL' | 'ERROR'; why: string } {
  if (!kind) return { result: 'ERROR', why: `[측정 경로 없음] ${code} 가드 조건 유형 미분류` };
  if (!run) return { result: 'ERROR', why: `[측정 경로 없음] ${code} 버튼영역에서 입력 팝업을 여는 전용 버튼을 못 찾음` };
  if (run.note) return { result: 'ERROR', why: `[측정 경로 없음] ${code} ${run.note}` };
  const nm = kind === 'pre' ? '조회 전' : kind === 'noval' ? `값 미선택(${run.empties.join(',')})` : `'${run.picked}' 선택, 값 ${run.filled.join(',') || '-'} 입력, 그리드 선택 없음`;
  const head = `${code} · ${nm} · '${run.btn}' → ${run.alertAtOpen ? `차단 알림 '${run.alertAtOpen.slice(0, 80)}'` : run.opened ? `팝업 열림 → '${run.okLabel}' → ${run.alertAtOk ? `차단 알림 '${run.alertAtOk.slice(0, 80)}'` : run.closed ? '알림 없이 팝업 닫힘(입력 진행)' : '알림 없음, 팝업 그대로'}` : '반응 없음'} · 조회 행 ${run.rows}`;
  const shown = run.alertAtOpen || run.alertAtOk;
  if (!run.opened && !run.alertAtOpen) return { result: 'ERROR', why: `[측정 경로 없음] ${head}` };
  if (!shown) return run.closed ? { result: 'FAIL', why: `${head} — AS-IS 는 안내 뒤 중단` } : { result: 'FAIL', why: `${head} — AS-IS 는 안내를 띄움` };
  if (!cmp || !tpls.length) return cmp ? { result: 'ERROR', why: `[측정 경로 없음] 기대 문구 미상 · ${head}` } : { result: 'PASS', why: `${head} — 입력 전에 차단(편집 모드 전환 단추가 없어 문구 축이 다름, CR-103)` };
  const m = matchTpl(tpls, [], [shown]);
  return m ? { result: 'PASS', why: `${head} — 문구 일치('${m.tpl.slice(0, 40)}')` } : { result: 'FAIL', why: `${head} — 다른 안내(기대 '${tpls[0].slice(0, 60)}')` };
}

const COMMONB = /^(Search|조회|Insert|Delete|Save|Sort|Filter|Condition|Reset Condition|Excel( Upload| Form| Download)?|Close( others| All)?|Home|OK|Cancel|Open|Open calendar|Scroll tabs (left|right)|Full screen|KOR|ENG|CHN|Columns?|Column Setting)(\s*\(F\d+\))?$/i;
const OK_RX = /^(OK|확인|Apply|적용|Confirm|Input|입력)$/i;
/** 버튼영역 전용 버튼 글자(공통 단추, 탭, 메뉴, 조회영역 제외) */
export async function dedicatedButtons(p: Page): Promise<string[]> {
  const t = await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !b.closest('header, nav, aside, [role="tablist"], [class*="header" i], [class*="tab" i], [class*="sidebar" i], [class*="breadcrumb" i], .wj-flexgrid, [role="dialog"], [class*="searchArea" i], [class*="SearchArea"]'); }).map(b => (b.innerText || '').trim()).filter(x => x && x.length <= 30)).catch(() => [] as string[]);
  return [...new Set(t)].filter(x => !COMMONB.test(x));
}
const modalOf = (p: Page) => p.locator('[role="dialog"]:visible').filter({ has: p.locator('[role="combobox"]') }).last();
/** 콤보 없는 보이는 대화상자 = 안내창 */
const alertOf = (p: Page) => p.evaluate(() => { const v = ([...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')] as HTMLElement[]).filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && !e.querySelector('[role="combobox"], input[type="text"]'); }); return v.map(e => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).pop() || ''; }).catch(() => '');
async function closeAll(nscm: Nscm): Promise<void> {
  const p = nscm.page; if (await alertOf(p)) { await nscm.closeAlert('ok').catch(() => false); await p.waitForTimeout(400); }
  const md = modalOf(p); if (await md.isVisible().catch(() => false)) { const c = md.getByRole('button', { name: /^(Cancel|취소|Close|닫기)$/i }).first(); if (await c.isVisible().catch(() => false)) await c.click({ timeout: 3_000 }).catch(() => undefined); else await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(400); }
}
/** 전용 버튼 1개를 눌러 입력 팝업의 안내를 잰다 */
export async function runBtnModal(nscm: Nscm, btn: string, kind: GuardKind): Promise<ModalRun> {
  const p = nscm.page; const r: ModalRun = { btn, opened: false, alertAtOpen: '', okLabel: '', alertAtOk: '', closed: false, empties: [], filled: [], picked: '', rows: await probe.rowCount(p).catch(() => -1), note: '' };
  if (kind !== 'pre' && r.rows <= 0) { r.note = '조회 0행(값 미선택, 선택 없음 안내는 조회 뒤에만 나옴)'; return r; }
  await p.getByRole('button', { name: btn, exact: true }).first().click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_200);
  r.alertAtOpen = await alertOf(p); const md = modalOf(p); r.opened = await md.isVisible().catch(() => false);
  if (!r.opened) { await closeAll(nscm); return r; }
  r.alertAtOpen = '';
  const cbs = md.locator('[role="combobox"]'); const n = Math.min(await cbs.count().catch(() => 0), 8);
  const lab = (i: number) => cbs.nth(i).evaluate(e => { const f = e.closest('[class*="formItem"], [class*="FormItem"]'); const l = f ? f.querySelector('label') : null; return ((l && l.textContent) || '').replace(/\*/g, '').trim(); }).catch(() => '');
  const val = (i: number) => cbs.nth(i).evaluate(e => ((e as HTMLInputElement).value ?? '').replace(/​/g, '').trim()).catch(() => '');
  const pick = async (i: number, rx: RegExp | null): Promise<string> => { await cbs.nth(i).click({ timeout: 3_000 }).catch(() => undefined); const o = p.locator('[role="listbox"] [role="option"]'); await o.first().waitFor({ state: 'visible', timeout: 3_000 }).catch(() => undefined); const t = (await o.allInnerTexts().catch(() => [] as string[])).map(z => z.trim()); const k = rx ? t.findIndex(z => rx.test(z)) : t.findIndex(z => z && !/^(select\s*)?all$|^select/i.test(z)); if (k < 0) { await p.keyboard.press('Escape').catch(() => undefined); return ''; } await o.nth(k).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); return t[k]; };
  if (kind === 'nosel') { for (let i = 0; i < n && !r.picked; i++) r.picked = await pick(i, /^select\s*day|^select(?!\s*all)/i); if (!r.picked) r.note = `'${btn}' 팝업에 선택 영역용 후보(Select …) 없음`; }
  for (let i = 0; i < n; i++) { if (await val(i)) continue; const l = (await lab(i)) || `칸 ${i + 1}`; r.empties.push(l); if (kind !== 'noval') { const v = await pick(i, null); if (v) r.filled.push(`${l}=${v}`); } }
  if (kind === 'noval' && !r.empties.length) r.note = `'${btn}' 팝업에 처음부터 비어 있는 칸 없음`;
  if (!r.note) {
    if (kind === 'nosel') await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) { try { c.select(-1, -1); } catch (e) { /* 선택 해제 미지원 */ } } })()`).catch(() => undefined);
    const ok = md.getByRole('button', { name: OK_RX }).last(); r.okLabel = ((await ok.innerText({ timeout: 3_000 }).catch(() => '')) || '').trim();
    if (!r.okLabel) r.note = `'${btn}' 팝업에 확인 단추 없음`;
    else { await ok.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(1_200); r.alertAtOk = await alertOf(p); r.closed = !(await modalOf(p).isVisible().catch(() => false)); }
  }
  await closeAll(nscm); return r;
}
/** 화면의 전용 버튼 중 입력 팝업(또는 안내)이 나오는 것 하나로 kind 시험. 여러 개면 note 로 알린다 */
export async function driveModalGuard(nscm: Nscm, kind: GuardKind): Promise<ModalRun | null> {
  const out: ModalRun[] = []; for (const nm of (await dedicatedButtons(nscm.page)).slice(0, 4)) { const r = await runBtnModal(nscm, nm, kind); if (r.opened || r.alertAtOpen || r.note.startsWith('조회 0행')) out.push(r); if (r.note.startsWith('조회 0행')) break; }
  const md = out.filter(r => r.opened); if (md.length === 1) return md[0]; if (md.length > 1) return { ...md[0], note: `입력 팝업을 여는 버튼 ${md.length}개(${md.map(x => x.btn).join(',')}), 대상 버튼 미상` };
  return out[0] || null;
}
