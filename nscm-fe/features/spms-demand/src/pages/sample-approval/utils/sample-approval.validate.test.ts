import { describe, expect, it } from 'vitest';

import { MSG } from '../sample-approval.constants';
import type { SearchCondition } from '../sample-approval.types';

import { defaultRegCompDates, validateSearch } from './sample-approval.validate';

const base: SearchCondition = {
  divisionId: '',
  endCustomers: 'ALL',
  dpjtName: '',
  apprTitle: '',
  reqUser: '',
  reqDateFr: '',
  reqDateTo: '',
};

describe('validateSearch', () => {
  it('정상', () => {
    expect(validateSearch(base)).toEqual({ ok: true });
  });

  it('Division 필수', () => {
    expect(validateSearch({ ...base, divisionId: '' })).toEqual({
      ok: false,
      msgId: MSG.DIVISION_REQUIRED,
    });
  });

  it('등록 완료일 빈 값 / 형식 / 역전 = MSG00108', () => {
    expect(validateSearch({ ...base, reqDateFr: '' }).msgId).toBe(MSG.DATE_INVERTED);
    expect(validateSearch({ ...base, reqDateTo: '2026-09-23' }).msgId).toBe(MSG.DATE_INVERTED);
    expect(validateSearch({ ...base, reqDateFr: '20260924', reqDateTo: '20260923' }).msgId).toBe(
      MSG.DATE_INVERTED
    );
  });
});

describe('defaultRegCompDates', () => {
  it('Y-1 ~ Today (yyyymmdd, fr <= to)', () => {
    const { fr, to } = defaultRegCompDates();
    expect(fr).toMatch(/^\d{8}$/);
    expect(to).toMatch(/^\d{8}$/);
    expect(Number(to.slice(0, 4)) - Number(fr.slice(0, 4))).toBe(1);
    expect(fr <= to).toBe(true);
  });
});
