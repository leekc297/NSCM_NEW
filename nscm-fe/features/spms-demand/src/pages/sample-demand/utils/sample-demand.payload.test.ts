import { describe, expect, it } from 'vitest';

import type { DemandRow } from '../sample-demand.types';

import { pickModifiedRows, toSavePayload } from './sample-demand.payload';

const row = (over: Partial<DemandRow>): DemandRow =>
  ({
    DPJT_KEY: 'K1',
    DPJT_MGMT_NO: 'M1',
    SAMPLE_VERSION: 'S1-1',
    CA_COAT_YN: 'O',
    AN_COAT_YN: 'X',
    PKG_YN: '-',
    MODULE_YN: 'O',
    ...over,
  }) as DemandRow;

describe('pickModifiedRows', () => {
  it("CRUD_TYPE 'M' 행만 고른다", () => {
    const rows = [row({ CRUD_TYPE: 'M' }), row({}), row({ CRUD_TYPE: 'I' })];
    expect(pickModifiedRows(rows)).toHaveLength(1);
  });
});

describe('toSavePayload', () => {
  it('SP IN 9키 스칼라 (sesUserId 제외)', () => {
    expect(toSavePayload(row({ DPJT_MGMT_NO: 'M9' }), '81')).toEqual({
      activeFlag: 'M',
      dpjtKey: 'K1',
      dpjtMgmtNo: 'M9',
      sampleVersion: 'S1-1',
      caCoatYn: 'O',
      anCoatYn: 'X',
      pkgYn: '-',
      moduleYn: 'O',
      sesDivisionId: '81',
    });
  });
  it('빈 값은 빈 문자열 (단건 호출 — 행밀림 없음)', () => {
    expect(toSavePayload(row({ SAMPLE_VERSION: undefined }), '81').sampleVersion).toBe('');
  });
});
