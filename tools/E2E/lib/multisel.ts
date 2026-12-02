// 2026-12-02 T792(SSP0005 EG022 7행, EG271, EG024 'Div 선택 실패'): 다중 선택 조회조건에서 후보 하나만 고른다.
//   종전 방법(지우기 단추를 누르고 고름)은 지우기 단추가 칩 1개일 때 보이지 않아(visible=false) 눌리지 않았고, 앞 선택이 남은 채 후보를 누르면 선택이 더해지거나 빠졌다.
//   목록을 연 채 각 후보의 선택 표시(aria-selected)를 읽어 대상은 켜고 나머지는 끈 뒤, 목록을 닫는다. 화면 ID, 라벨을 고정하지 않는다.
import type { Locator, Page } from '@playwright/test';

export type OptState = { text: string; on: boolean };
const ALL_RX = /^\s*(select\s*)?all\s*$|^\s*전체(\s*선택)?\s*$/i;
/** 다음에 누를 후보 번호. 끝났으면 -1, 대상이 없으면 -2. SELECT ALL 이 켜져 있으면 그것부터 눌러 전부 끈다 */
export function nextClick(opts: OptState[], want: RegExp): number {
  const t = opts.findIndex(o => want.test(o.text) && !ALL_RX.test(o.text)); if (t < 0) return -2;
  const all = opts.findIndex(o => ALL_RX.test(o.text) && o.on); if (all >= 0 && opts.filter(o => !ALL_RX.test(o.text)).length > 1) return all;
  if (!opts[t].on) return t;
  return opts.findIndex((o, i) => i !== t && o.on && !ALL_RX.test(o.text));
}
const read = (p: Page): Promise<OptState[]> => p.getByRole('option').evaluateAll(es => es.map(e => ({ text: ((e as HTMLElement).innerText || '').trim(), on: e.getAttribute('aria-selected') === 'true' }))).catch(() => [] as OptState[]);
async function open(p: Page, item: Locator): Promise<boolean> {
  const seen = () => p.getByRole('option').first().isVisible().catch(() => false); if (await seen()) return true;
  const tries = [() => item.locator('[role="combobox"], input').first().click({ timeout: 3_000 }), () => item.locator('button[aria-label="Open"]').first().click({ timeout: 3_000, force: true }), () => item.locator('[role="combobox"], input').first().press('ArrowDown', { timeout: 3_000 })];
  for (const t of tries) { await t().catch(() => undefined); await p.getByRole('option').first().waitFor({ state: 'visible', timeout: 2_500 }).catch(() => undefined); if (await seen()) return true; }
  return false;
}
/** 다음에 누를 후보 번호(목표 묶음). 끝났으면 -1. want = 켜져 있어야 할 후보 글자 목록(빈 목록 = 전부 끔 = ALL) */
export function nextToSet(opts: OptState[], want: string[]): number {
  const w = new Set(want.map(z => z.trim())); const all = opts.findIndex(o => ALL_RX.test(o.text) && o.on);
  const real = opts.filter(o => !ALL_RX.test(o.text)); if (all >= 0 && real.some(o => !w.has(o.text))) return all;
  return opts.findIndex(o => !ALL_RX.test(o.text) && o.on !== w.has(o.text));
}
/** 2026-12-02 T822(SSP0005 EG-0e3461e7 조회 0행): Division 을 하나씩 골라 본 뒤 마지막 Division 이 남으면 다음 조건(Company) 순회가 그 Division 으로만 조회한다 → 순회 전 선택을 읽어 두었다가 되돌린다.
 *  multiState = 다중 선택 칸의 켜진 후보 글자(다중 선택이 아니면 null). setMulti = 그 묶음으로 맞춤(실측 결과 돌려줌) */
export async function multiState(p: Page, item: Locator): Promise<string[] | null> {
  if (!(await open(p, item))) return null;
  const s = await read(p); const multi = s.some(o => /^\s*select\s*all\s*$/i.test(o.text)) || await p.getByRole('option').evaluateAll(es => es.some(e => !!e.querySelector('input[type="checkbox"]'))).catch(() => false);
  await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(150);
  return multi ? s.filter(o => o.on && !ALL_RX.test(o.text)).map(o => o.text) : null;
}
export async function setMulti(p: Page, item: Locator, want: string[]): Promise<boolean> {
  let k = 0; let last = -2; for (; k < 60; k++) { if (!(await open(p, item))) break; last = nextToSet(await read(p), want); if (last < 0) break; await p.getByRole('option').nth(last).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(120); }
  await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(150); return last === -1;
}
/** null = 다중 선택 칸이 아님(목록을 닫고 돌려줌, 호출한 쪽의 종전 방법을 씀). true, false = 그 후보만 선택됐는지 실측 결과 */
export async function pickOnly(p: Page, item: Locator, want: RegExp): Promise<boolean | null> {
  if (!(await open(p, item))) return null;
  // 다른 칸의 목록이 열려 있으면 쓰지 않는다
  const multi = await p.getByRole('option').evaluateAll(es => es.some(e => !!e.querySelector('input[type="checkbox"]')) || es.some(e => /^\s*select\s*all\s*$/i.test((e as HTMLElement).innerText || ''))).catch(() => false);
  const close = async () => { await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(150); };
  if (!multi) { await close(); return null; }
  let last = -1;
  for (let k = 0; k < 60; k++) {
    if (!(await open(p, item))) break;
    last = nextClick(await read(p), want); if (last < 0) break;
    await p.getByRole('option').nth(last).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(120);
  }
  if (last === -1) { const s = await read(p); const on = s.filter(o => o.on && !ALL_RX.test(o.text)); last = on.length === 1 && want.test(on[0].text) ? -1 : -3; }
  await close();
  return last === -1;
}
