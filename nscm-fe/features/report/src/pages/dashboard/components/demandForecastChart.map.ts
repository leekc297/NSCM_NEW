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

// 24개월 축에서 예측 구간이 시작하는 인덱스(기준월 다음 달). 실적→예측 구분선 위치이기도 하다.
export const FORECAST_START_INDEX = 12;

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
  // 각 시리즈 자기 구간의 빈 달은 0 으로 채운다 — 실적 = 과거 12개월(인덱스 0~11, 기준월 포함),
  //   예측 = 미래 12개월(12~23). 값 없는 달이 null 이면 선이 아예 안 그려지거나 드문 점끼리 이어져
  //   꺾은선이 왜곡되므로, 수량 0 으로 바닥에 선을 둔다(검토 의견 2026-12-09). 구간 밖은 null 유지.
  return [...byCategory.values()].map((p, i) =>
    i < FORECAST_START_INDEX
      ? { ...p, actual: p.actual ?? 0 }
      : { ...p, mktFcst: p.mktFcst ?? 0, aiFcst: p.aiFcst ?? 0 }
  );
};
