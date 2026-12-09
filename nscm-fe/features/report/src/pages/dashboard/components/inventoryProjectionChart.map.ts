// 재고 전망 — P_DMF0084_GET_INVENTORY_PROJECTION 의 Long o_rc1(CATEGORY·SERIES·VALUE·LABEL)을
//   Wide 포인트[{x, onHand, demand, inbound}] + 부족 마커로 피벗한다.
//   SERIES: 수치 3종 + shortageMark(VALUE 없음·LABEL 에 문구). 없는 값은 null 보존.
//   화면설계서: 재고·예상 수요·예정 입고 모두 당월부터 12개월 → 기준월 기준 12개월 연속 축.
//   안전재고는 표시하지 않기로 결정(화면설계서) — SP 가 내려줘도 무시한다.

import { buildMonths } from '../month-axis';

export type InventoryApiRow = Record<string, string | number | null | undefined>;

export interface InventoryPoint {
  x: string;
  onHand: number | null;
  demand: number | null;
  inbound: number | null;
}

export interface InventoryVm {
  points: InventoryPoint[];
  shortageMark: { x: string; label: string } | null;
}

type NumericSeries = 'onHand' | 'demand' | 'inbound';
const NUMERIC_SERIES: readonly NumericSeries[] = ['onHand', 'demand', 'inbound'];

const num = (v: string | number | null | undefined): number | null => {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
};

export const mapInventoryProjection = (rows: InventoryApiRow[], yyyymmdd: string): InventoryVm => {
  // 당월(오프셋 0)부터 12개월.
  const byCategory = new Map<string, InventoryPoint>(
    buildMonths(yyyymmdd, 0, 11).map(x => [x, { x, onHand: null, demand: null, inbound: null }])
  );
  let shortageMark: InventoryVm['shortageMark'] = null;

  for (const r of rows) {
    const series = String(r.SERIES);
    const category = r.CATEGORY == null ? '' : String(r.CATEGORY);
    // 12개월 범위 밖 데이터·부족 마커는 표시하지 않는다.
    if (!byCategory.has(category)) continue;
    if (series === 'shortageMark') {
      shortageMark = { x: category, label: r.LABEL == null ? '' : String(r.LABEL) };
      continue;
    }
    if (!NUMERIC_SERIES.includes(series as NumericSeries)) continue;
    byCategory.get(category)![series as NumericSeries] = num(r.VALUE);
  }

  return { points: [...byCategory.values()], shortageMark };
};
