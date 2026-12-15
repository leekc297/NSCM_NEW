// 예측 정확도(MAPE) — P_DMF0084_GET_MAPE 의 o_rc1(NICK_NAME·MAPE·OVERALL_ACCURACY)을
//   { bars: 제품별 오차율, avg: 전체 정확도 }로. 전체 정확도는 SP 가 내려주는 별개 값(막대 평균 아님).

export type MapeApiRow = Record<string, string | number | null | undefined>;

export interface MapeVm {
  bars: { product: string; value: number }[];
  avg: string;
}

const num = (v: string | number | null | undefined): number => {
  if (v == null || v === '') return 0;
  const n = Number(v);
  return Number.isNaN(n) ? 0 : n;
};

export const mapMape = (rows: MapeApiRow[]): MapeVm => ({
  bars: rows.map(r => ({
    product: r.NICK_NAME == null ? '' : String(r.NICK_NAME),
    value: num(r.MAPE),
  })),
  // 전체 정확도는 행마다 동일하게 실려 온다 — 첫 행에서 취한다. 행이 없으면 빈 문자열.
  avg: rows.length === 0 ? '' : String(num(rows[0].OVERALL_ACCURACY)),
});

// 꺾은선 측정 — SP MEASURE 값 그대로(예측 누적 FCST_* · 실적 누적 ACT_*).
export const MAPE_TREND_MEASURES = [
  'FCST_TOTAL',
  'FCST_WARRANTY',
  'FCST_GENERAL',
  'ACT_TOTAL',
  'ACT_WARRANTY',
  'ACT_GENERAL',
] as const;
export type MapeTrendMeasure = (typeof MAPE_TREND_MEASURES)[number];

export type MapeTrendPoint = { x: string } & Record<MapeTrendMeasure, number | null>;

export interface MapeTrendVm {
  points: MapeTrendPoint[];
  unit: string; // 단위가 하나뿐이면 그 단위, 섞였거나 없으면 ''
}

// P_DMF0084_GET_MAPE_TREND 의 o_rc1(NICK_NAME·QTY_UNIT_CODE·MEASURE·M_NO·YYYYMM·QTY)을 M0~M12 꺾은선 점으로.
//   선택한 제품·단위 행을 월(M_NO) × 측정마다 더한다. 값이 하나도 없는 칸은 null(선이 끊김).
export const mapMapeTrend = (rows: MapeApiRow[]): MapeTrendVm => {
  const byMonth = new Map<number, MapeTrendPoint>();
  const units = new Set<string>();
  for (const r of rows) {
    const mNo = num(r.M_NO);
    const yyyymm = r.YYYYMM == null ? '' : String(r.YYYYMM);
    let point = byMonth.get(mNo);
    if (!point) {
      point = {
        x: `${yyyymm.slice(0, 4)}-${yyyymm.slice(4, 6)}`,
        FCST_TOTAL: null,
        FCST_WARRANTY: null,
        FCST_GENERAL: null,
        ACT_TOTAL: null,
        ACT_WARRANTY: null,
        ACT_GENERAL: null,
      };
      byMonth.set(mNo, point);
    }
    const measure = String(r.MEASURE ?? '') as MapeTrendMeasure;
    if (!MAPE_TREND_MEASURES.includes(measure) || r.QTY == null || r.QTY === '') continue;
    point[measure] = (point[measure] ?? 0) + num(r.QTY);
    if (r.QTY_UNIT_CODE) units.add(String(r.QTY_UNIT_CODE));
  }
  return {
    points: [...byMonth.entries()].sort(([a], [b]) => a - b).map(([, p]) => p),
    unit: units.size === 1 ? [...units][0] : '',
  };
};
