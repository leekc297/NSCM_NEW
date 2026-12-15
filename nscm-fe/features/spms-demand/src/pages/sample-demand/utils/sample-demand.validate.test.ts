import { describe, expect, it } from 'vitest';

import { MSG } from '../sample-demand.constants';
import type { SearchCondition } from '../sample-demand.types';

import { defaultReqDates, validateSearch } from './sample-demand.validate';

const base: SearchCondition = {
  divisionId: '81',
  endCustomers: 'ALL',
  nickName: '',
  cutoffWeeks: 'ALL',
  plantIds: 'ALL',
  modelCode: '',
  prdReqDateFr: '20250101',
  prdReqDateTo: '20260101',
};

describe('validateSearch', () => {
  it('정상 조건은 ok', () => {
    expect(validateSearch(base)).toEqual({ ok: true });
  });
  it('Division 없으면 MSG00097', () => {
    expect(validateSearch({ ...base, divisionId: '' }).msgId).toBe(MSG.DIVISION_REQUIRED);
  });
  it('생산 요청일 역전은 MSG00108', () => {
    expect(validateSearch({ ...base, prdReqDateFr: '20260102' }).msgId).toBe(MSG.DATE_INVERTED);
  });
});

describe('defaultReqDates', () => {
  it('Y-1 ~ Today yyyymmdd', () => {
    const { fr, to } = defaultReqDates();
    expect(fr).toMatch(/^\d{8}$/);
    expect(to).toMatch(/^\d{8}$/);
    expect(Number(to.slice(0, 4)) - Number(fr.slice(0, 4))).toBe(1);
  });
});
