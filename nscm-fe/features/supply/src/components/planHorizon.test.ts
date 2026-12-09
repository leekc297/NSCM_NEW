import { describe, expect, it } from 'vitest';

import { judgePeriodAgainstHorizon, pickLongestHorizon, planStartsOfVersions } from './planHorizon';

describe('judgePeriodAgainstHorizon', () => {
  const horizon = { horizonEnd: '20280402', diffWeek: '72' };

  it('계획 구간 끝까지는 371일을 넘어도 허용한다', () => {
    expect(judgePeriodAgainstHorizon('20261116', '20280402', horizon)).toEqual({ kind: 'ok' });
  });

  it('계획 구간 끝을 넘으면 overHorizon', () => {
    expect(judgePeriodAgainstHorizon('20261116', '20280403', horizon)).toEqual({
      kind: 'overHorizon',
      horizon,
    });
  });

  it('계획 구간을 모르면 기존 from + 1년 + 7일 상한으로 판정한다', () => {
    expect(judgePeriodAgainstHorizon('20261116', '20271122', null)).toEqual({ kind: 'ok' });
    expect(judgePeriodAgainstHorizon('20261116', '20271123', null)).toEqual({ kind: 'overFallback' });
  });

  it('구분자가 섞인 날짜도 처리한다', () => {
    expect(judgePeriodAgainstHorizon('2026-11-16', '2028-04-03', horizon).kind).toBe('overHorizon');
  });
});

describe('planStartsOfVersions', () => {
  it('버전 코드 뒤 8자리를 계획 시작일로 뽑고 중복을 없앤다', () => {
    expect(planStartsOfVersions(['SP_W_20261116', 'SP_W_20261109', 'SP_W_20261116'])).toEqual([
      '20261116',
      '20261109',
    ]);
  });

  it('Gap 모드의 콤마 연결 값도 나눠서 본다', () => {
    expect(planStartsOfVersions(['PP_W_20261109,PP_W_20261116'])).toEqual(['20261109', '20261116']);
  });

  it('날짜가 없는 값은 무시한다', () => {
    expect(planStartsOfVersions(['ALL', ''])).toEqual([]);
  });
});

describe('pickLongestHorizon', () => {
  it('가장 늦게 끝나는 계획 구간을 고른다', () => {
    expect(
      pickLongestHorizon([
        { horizonEnd: '20280102', diffWeek: '60' },
        { horizonEnd: '20280402', diffWeek: '72' },
      ])
    ).toEqual({ horizonEnd: '20280402', diffWeek: '72' });
  });

  it('못 찾은 버전(null)·형식 오류는 건너뛰고, 하나도 없으면 null', () => {
    expect(pickLongestHorizon([null, { horizonEnd: '', diffWeek: '' }])).toBeNull();
    expect(pickLongestHorizon([null, { horizonEnd: '20280102', diffWeek: '60' }])).toEqual({
      horizonEnd: '20280102',
      diffWeek: '60',
    });
  });
});
