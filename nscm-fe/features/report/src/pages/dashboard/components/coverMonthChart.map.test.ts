import { describe, expect, test } from 'vitest';

import { mapCoverTrend } from './coverMonthChart.map';

// 실제 o_rc1 = Long(CATEGORY·SERIES·VALUE). SERIES = 모델코드(동적). FE 가 멀티라인으로 피벗한다.
//   바인딩 키는 모델코드(점 포함 'N2.2A' 는 wijmo 경로로 깨짐)가 아니라 인덱스 키(v0·v1…)를 쓰고
//   표시명만 모델코드로 둔다. PRODUCT_COLORS 에 없는 미지 모델코드도 시리즈로 포함한다.
//   축은 기준월(당월)부터 12개월 고정.
const ROWS = [
  { CATEGORY: '2026-11', SERIES: 'P30B', VALUE: 24 },
  { CATEGORY: '2026-11', SERIES: 'N2.2A', VALUE: 16 },
  { CATEGORY: '2026-12', SERIES: 'P30B', VALUE: 22.8 },
  { CATEGORY: '2026-12', SERIES: 'ZZ9', VALUE: 5 },
  { CATEGORY: '2027-11', SERIES: 'OUT', VALUE: 1 },
];

describe('mapCoverTrend', () => {
  test('동적 모델코드 시리즈를 인덱스 키로 피벗 + 미지 코드 포함 + 없는 값 null', () => {
    const vm = mapCoverTrend(ROWS, '20261130');
    expect(vm.series).toEqual([
      { key: 'v0', name: 'P30B' },
      { key: 'v1', name: 'N2.2A' },
      { key: 'v2', name: 'ZZ9' },
    ]);
    expect(vm.points).toHaveLength(12);
    expect(vm.points[0]).toEqual({ x: '2026-11', v0: 24, v1: 16, v2: null });
    expect(vm.points[1]).toEqual({ x: '2026-12', v0: 22.8, v1: null, v2: 5 });
    expect(vm.points[11]).toEqual({ x: '2027-10', v0: null, v1: null, v2: null });
  });

  test('12개월 범위 밖 데이터만 있는 모델은 시리즈에서 빠진다', () => {
    const vm = mapCoverTrend(ROWS, '20261130');
    expect(vm.series.some(s => s.name === 'OUT')).toBe(false);
  });

  test('기준일이 비면 시리즈/포인트 모두 빈 배열', () => {
    expect(mapCoverTrend(ROWS, '')).toEqual({ series: [], points: [] });
  });
});
