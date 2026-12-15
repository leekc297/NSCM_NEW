import { describe, expect, it } from 'vitest';

import { mapDemandTrend } from './demandForecastChart.map';

describe('mapDemandTrend', () => {
  it('기준월 포함 과거 12개월 ~ 미래 12개월 24개월 연속 축을 만든다', () => {
    const points = mapDemandTrend([], '20261130');
    expect(points).toHaveLength(24);
    expect(points[0].x).toBe('2025-12');
    expect(points[11].x).toBe('2026-11');
    expect(points[12].x).toBe('2026-12');
    expect(points[23].x).toBe('2027-11');
  });

  it('자기 구간의 데이터 없는 달은 0, 구간 밖은 null, 범위 밖 데이터는 버린다', () => {
    const points = mapDemandTrend(
      [
        { CATEGORY: '2026-05', SERIES: 'actual', VALUE: 168 },
        { CATEGORY: '2026-12', SERIES: 'aiFcst', VALUE: '100' },
        { CATEGORY: '2025-01', SERIES: 'actual', VALUE: 5 },
      ],
      '20261130'
    );
    expect(points).toHaveLength(24);
    expect(points.find(p => p.x === '2026-05')?.actual).toBe(168);
    // 실적 구간(기준월 포함 과거 12개월)의 빈 달은 0, 예측 구간에선 실적 null.
    expect(points.find(p => p.x === '2026-06')?.actual).toBe(0);
    expect(points.find(p => p.x === '2026-12')?.actual).toBeNull();
    // 예측 구간(미래 12개월)의 빈 달은 0, 실적 구간에선 예측 null.
    expect(points.find(p => p.x === '2026-12')?.aiFcst).toBe(100);
    expect(points.find(p => p.x === '2027-01')?.mktFcst).toBe(0);
    expect(points.find(p => p.x === '2026-11')?.mktFcst).toBeNull();
    expect(points.some(p => p.x === '2025-01')).toBe(false);
  });

  it('기준일이 비면 빈 배열', () => {
    expect(mapDemandTrend([{ CATEGORY: '2026-05', SERIES: 'actual', VALUE: 1 }], '')).toEqual([]);
  });
});
