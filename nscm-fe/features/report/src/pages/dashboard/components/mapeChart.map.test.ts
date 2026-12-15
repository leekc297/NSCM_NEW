import { describe, expect, test } from 'vitest';

import { mapMapeTrend } from './mapeChart.map';

// 실제 o_rc1 컬럼(P_DMF0084_GET_MAPE_TREND): NICK_NAME·QTY_UNIT_CODE·MEASURE·M_NO·YYYYMM·QTY.
describe('mapMapeTrend', () => {
  test('제품을 월 × 측정마다 합산 · 빈 값은 null · M_NO 순', () => {
    const rows = [
      { NICK_NAME: 'LV9.8', QTY_UNIT_CODE: 'PACK', MEASURE: 'FCST_TOTAL', M_NO: 1, YYYYMM: '202601', QTY: 5 },
      { NICK_NAME: 'P39', QTY_UNIT_CODE: 'PACK', MEASURE: 'FCST_TOTAL', M_NO: 1, YYYYMM: '202601', QTY: 7 },
      { NICK_NAME: 'LV9.8', QTY_UNIT_CODE: 'PACK', MEASURE: 'ACT_TOTAL', M_NO: 0, YYYYMM: '202512', QTY: 3 },
      { NICK_NAME: 'LV9.8', QTY_UNIT_CODE: 'PACK', MEASURE: 'ACT_TOTAL', M_NO: 1, YYYYMM: '202601', QTY: null },
    ];
    const vm = mapMapeTrend(rows);
    expect(vm.unit).toBe('PACK');
    expect(vm.points.map(p => p.x)).toEqual(['2025-12', '2026-01']);
    expect(vm.points[0].ACT_TOTAL).toBe(3);
    expect(vm.points[0].FCST_TOTAL).toBeNull();
    expect(vm.points[1].FCST_TOTAL).toBe(12);
    expect(vm.points[1].ACT_TOTAL).toBeNull();
  });

  test('단위가 섞이면 단위 표시 없음 · 빈 응답은 빈 점', () => {
    const rows = [
      { QTY_UNIT_CODE: 'PACK', MEASURE: 'FCST_TOTAL', M_NO: 0, YYYYMM: '202512', QTY: 1 },
      { QTY_UNIT_CODE: 'CELL', MEASURE: 'FCST_TOTAL', M_NO: 0, YYYYMM: '202512', QTY: 1 },
    ];
    expect(mapMapeTrend(rows).unit).toBe('');
    expect(mapMapeTrend([])).toEqual({ points: [], unit: '' });
  });
});
