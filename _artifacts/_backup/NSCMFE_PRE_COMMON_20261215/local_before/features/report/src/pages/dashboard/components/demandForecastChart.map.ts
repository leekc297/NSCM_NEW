// 수요 예측 추이 — P_DMF0084_GET_DEMAND_TREND 의 Long o_rc1(CATEGORY·SERIES·VALUE)을
//   카테고리 공유 Wide 포인트[{x, actual, mktFcst, aiFcst}]로 피벗한다. SERIES 3종, 없는 값은 null 보존.
//   화면설계서: 실적 = 당월 포함 과거 12개월, 예측 = 미래 12개월 → 기준월 기준 24개월 연속 축을 만든다.
//   PSI 에 행이 없는 달도 축에 두어(값 null) 월 간격이 일정하게 보이게 한다.

import { buildMonths } from '../month-axis';

export type DemandTrendApiRow = Record<string, string | number | null | undefined>;

export interface DemandTrendPoint {
  x: string;
  actual: number | null;
  mktFcst: number | null;
  aiFcst: number | null;
}

type SeriesKey = 'actual' | 'mktFcst' | 'aiFcst';
const SERIES_KEYS: readonly SeriesKey[] = ['actual', 'mktFcst', 'aiFcst'];

const num = (v: string | number | null | undefined): number | null => {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
};

export const mapDemandTrend = (rows: DemandTrendApiRow[], yyyymmdd: string): DemandTrendPoint[] => {
  // 과거 12개월(당월 포함, 오프셋 -11~0) ~ 미래 12개월(1~12).
  const byCategory = new Map<string, DemandTrendPoint>(
    buildMonths(yyyymmdd, -11, 12).map(x => [x, { x, actual: null, mktFcst: null, aiFcst: null }])
  );
  for (const r of rows) {
    const category = r.CATEGORY == null ? '' : String(r.CATEGORY);
    const point = byCategory.get(category);
    if (!point) continue; // 24개월 범위 밖 데이터는 표시하지 않는다.
    const series = String(r.SERIES) as SeriesKey;
    if (SERIES_KEYS.includes(series)) point[series] = num(r.VALUE);
  }
  return [...byCategory.values()];
};
