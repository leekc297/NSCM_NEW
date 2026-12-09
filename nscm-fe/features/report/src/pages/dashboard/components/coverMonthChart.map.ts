// Cover Month 추이 — P_DMF0084_GET_COVER_TREND 의 Long o_rc1(CATEGORY·SERIES·VALUE)을
//   멀티라인 Wide 로 피벗한다. SERIES = 모델코드(동적). 바인딩 키는 인덱스(v0·v1…)를 쓰고
//   표시명만 모델코드로 둔다('N2.2A' 처럼 점 포함 코드가 wijmo 바인딩 경로로 분해되는 것을 피함).

import { buildMonths } from '../month-axis';

export type CoverTrendApiRow = Record<string, string | number | null | undefined>;

export interface CoverTrendSeries {
  key: string; // 바인딩 키 (v0, v1, …)
  name: string; // 표시명 (모델코드)
}

export interface CoverTrendVm {
  series: CoverTrendSeries[];
  points: Array<Record<string, string | number | null>>;
}

const num = (v: string | number | null | undefined): number | null => {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
};

export const mapCoverTrend = (rows: CoverTrendApiRow[], yyyymmdd: string): CoverTrendVm => {
  // 카테고리 = 당월부터 12개월 고정 축(재고 전망과 동일). 범위 밖 데이터는 표시하지 않는다.
  const categories = buildMonths(yyyymmdd, 0, 11);
  if (!categories.length) return { series: [], points: [] };
  const inRange = new Set(categories);

  // 1패스: 시리즈(모델코드)를 최초 등장 순서(SP 정렬 = 대상 품목 순서)로 수집.
  const keyByName = new Map<string, string>();
  const series: CoverTrendSeries[] = [];
  for (const r of rows) {
    if (!inRange.has(r.CATEGORY == null ? '' : String(r.CATEGORY))) continue;
    const name = String(r.SERIES);
    if (!keyByName.has(name)) {
      const key = `v${series.length}`;
      keyByName.set(name, key);
      series.push({ key, name });
    }
  }

  // 2패스: 카테고리별 포인트를 모든 시리즈 키 null 로 초기화 후 값 채움.
  const points = categories.map(category => {
    const point: Record<string, string | number | null> = { x: category };
    for (const s of series) point[s.key] = null;
    return point;
  });
  const indexByCategory = new Map(categories.map((c, i) => [c, i]));
  for (const r of rows) {
    const category = r.CATEGORY == null ? '' : String(r.CATEGORY);
    const key = keyByName.get(String(r.SERIES));
    const idx = indexByCategory.get(category);
    if (key && idx !== undefined) points[idx][key] = num(r.VALUE);
  }

  return { series, points };
};
