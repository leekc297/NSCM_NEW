import { describe, expect, it } from 'vitest';

import { normalizeShipmentDate } from './shipmentChangeRequestPlanDerive';

describe('normalizeShipmentDate', () => {
  it('FPDate 가 커밋하는 Date 객체를 YYYY-MM-DD 문자열로 정규화한다 (0행 New 빈값 전송 수정)', () => {
    // 로컬 타임존 기준 날짜 — dayjs(Date) 는 로컬 날짜를 그대로 포맷한다.
    expect(normalizeShipmentDate(new Date(2026, 6, 15))).toBe('2026-07-15');
  });

  it('YYYY-MM-DD 문자열은 그대로 반환한다', () => {
    expect(normalizeShipmentDate('2026-07-15')).toBe('2026-07-15');
  });

  it('YYYYMMDD 숫자형 문자열도 받는다', () => {
    expect(normalizeShipmentDate('20260715')).toBe('2026-07-15');
  });

  it('빈값·8자리 미만은 빈 문자열을 반환한다', () => {
    expect(normalizeShipmentDate('')).toBe('');
    expect(normalizeShipmentDate(undefined)).toBe('');
    expect(normalizeShipmentDate(null)).toBe('');
    expect(normalizeShipmentDate('202607')).toBe(''); // 8자리 미만
  });
});
