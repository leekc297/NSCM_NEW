import { describe, expect, it } from 'vitest';

import { mapInventoryProjection } from './inventoryProjectionChart.map';

describe('mapInventoryProjection', () => {
  it('당월부터 12개월 연속 축을 만든다', () => {
    const { points } = mapInventoryProjection([], '20261130');
    expect(points.map(p => p.x)).toEqual([
      '2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04',
      '2027-05', '2027-06', '2027-07', '2027-08', '2027-09', '2027-10',
    ]);
  });

  it('범위 밖 달·안전재고는 버리고 부족 마커는 범위 안일 때만 둔다', () => {
    const vm = mapInventoryProjection(
      [
        { CATEGORY: '2026-11', SERIES: 'onHand', VALUE: 1056 },
        { CATEGORY: '2026-12', SERIES: 'demand', VALUE: '100' },
        { CATEGORY: '2026-12', SERIES: 'safety', VALUE: 50 },
        { CATEGORY: '2027-11', SERIES: 'onHand', VALUE: 11 },
        { CATEGORY: '2027-03', SERIES: 'shortageMark', VALUE: null, LABEL: '예상 부족 시작 2027-03' },
      ],
      '20261130'
    );
    expect(vm.points).toHaveLength(12);
    expect(vm.points[0].onHand).toBe(1056);
    expect(vm.points[1].demand).toBe(100);
    expect(vm.points[1]).not.toHaveProperty('safety');
    expect(vm.points.some(p => p.x === '2027-11')).toBe(false);
    expect(vm.shortageMark).toEqual({ x: '2027-03', label: '예상 부족 시작 2027-03' });
  });

  it('부족 마커가 12개월 밖이면 표시하지 않는다', () => {
    const vm = mapInventoryProjection(
      [{ CATEGORY: '2027-11', SERIES: 'shortageMark', VALUE: null, LABEL: 'x' }],
      '20261130'
    );
    expect(vm.shortageMark).toBeNull();
  });
});
