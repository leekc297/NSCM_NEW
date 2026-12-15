import { describe, expect, it } from 'vitest';

import {
  buildNoDisp,
  checkedMgmtNosInOrder,
  initialCheckedMgmtNos,
  isTempAprId,
  newTempAprId,
  pickCutoffVerId,
  renumberApprovers,
  renumberNotifiers,
  toApprovalLineListPayload,
  toApprovalLinePayload,
  toLoadedApprovalLine,
} from './sampleApproval.payload';
import type { ApprovalUserRow, CutoffRow, TargetRow } from './sampleApproval.types';

const target = (mgmtNo: string, checked: string): TargetRow =>
  ({ DPJT_MGMT_NO: mgmtNo, CNSN_REQ_CHO_YN: checked }) as unknown as TargetRow;

const user = (userId: string, aprOrd: string, aprDivs: string): ApprovalUserRow =>
  ({ USER_ID: userId, APR_ORD: aprOrd, APR_DIVS: aprDivs }) as unknown as ApprovalUserRow;

const context = { dpjtCode: 'P1', dpjtBuildNo: 'B1', aprId: 'B1 01', sesDivisionId: '81' };

describe('pickCutoffVerId', () => {
  const rows = [{ CUTOFF_VER_ID: '202646' }, { CUTOFF_VER_ID: '202647' }] as unknown as CutoffRow[];
  it('저장 Cutoff 가 라디오 목록에 있으면 그 값', () => {
    expect(pickCutoffVerId(rows, '202646')).toBe('202646');
  });
  it('NULL·지난 주차면 Current(마지막 행)', () => {
    expect(pickCutoffVerId(rows, undefined)).toBe('202647');
    expect(pickCutoffVerId(rows, '202644')).toBe('202647');
  });
  it('라디오 목록이 비면 빈 값', () => {
    expect(pickCutoffVerId([], '202646')).toBe('');
  });
});

describe('initialCheckedMgmtNos', () => {
  it("CNSN_REQ_CHO_YN 'Y' 행의 관리 No. 만 모은다", () => {
    const set = initialCheckedMgmtNos([target('M1', 'Y'), target('M2', 'N'), target('M3', 'y')]);
    expect([...set]).toEqual(['M1', 'M3']);
  });
});

describe('checkedMgmtNosInOrder', () => {
  it('체크 집합 순서가 아니라 그리드 행 순서를 따른다', () => {
    const rows = [target('M1', 'N'), target('M2', 'N'), target('M3', 'N')];
    expect(checkedMgmtNosInOrder(rows, new Set(['M3', 'M1']))).toEqual(['M1', 'M3']);
  });
});

describe('renumberApprovers', () => {
  it("기안자는 맨 위 고정, 나머지 1..n, 마지막은 '최종'", () => {
    const rows = [
      user('u2', '9', '0'),
      user('me', '기안', '기안'),
      user('u3', '', '6'),
      user('u4', '', '10'),
    ];
    const out = renumberApprovers(rows);
    expect(out.map(row => [row.USER_ID, row.APR_ORD])).toEqual([
      ['me', '기안'],
      ['u2', '1'],
      ['u3', '2'],
      ['u4', '최종'],
    ]);
  });

  it("결재자 1명이면 그 행이 '최종'", () => {
    const out = renumberApprovers([user('me', '기안', '기안'), user('u1', '', '0')]);
    expect(out[1].APR_ORD).toBe('최종');
  });

  it('기안자만 있으면 기안자만 남는다', () => {
    expect(renumberApprovers([user('me', '기안', '기안')]).map(row => row.USER_ID)).toEqual(['me']);
  });
});

describe('renumberNotifiers', () => {
  it('1..n 만 매긴다', () => {
    expect(
      renumberNotifiers([user('a', '', 'NOTI'), user('b', '', 'NOTI')]).map(r => r.APR_ORD)
    ).toEqual(['1', '2']);
  });
});

describe('toApprovalLinePayload', () => {
  it("행 컬럼을 '^' 벌크 1건으로 접고 키는 스칼라, 빈 값은 ' ' 센티널", () => {
    const payload = toApprovalLinePayload(
      [user('me', '기안', '기안'), user('u1', '최종', '')],
      context
    );
    expect(payload).toEqual({
      activeFlag: 'I^I',
      dpjtCode: 'P1',
      dpjtBuildNo: 'B1',
      aprId: 'B1 01',
      userId: 'me^u1',
      aprOrd: '기안^최종',
      aprDivs: '99^ ',
      sesDivisionId: '81',
    });
  });

  it('행 0건이면 null', () => {
    expect(toApprovalLinePayload([], context)).toBeNull();
  });
});

describe('newTempAprId', () => {
  it("'TEMP' 로 시작하는 36자, 매번 다른 값", () => {
    const a = newTempAprId();
    expect(a).toMatch(/^TEMP[0-9a-f]{32}$/);
    expect(a).toHaveLength(36);
    expect(newTempAprId()).not.toBe(a);
    expect(isTempAprId(a)).toBe(true);
    expect(isTempAprId('REQ_SAMPLE_B1_000001')).toBe(false);
    expect(isTempAprId(null)).toBe(false);
  });
});

describe('toApprovalLineListPayload', () => {
  it('기안 행은 빼고 결재자만 등록', () => {
    const payload = toApprovalLineListPayload(
      [user('me', '기안', '기안'), user('u1', '1', '0'), user('u2', '최종', '6')],
      '내 결재선',
      '81'
    );
    expect(payload).toEqual({
      activeFlag: 'I^I',
      aprLnNm: '내 결재선',
      userId: 'u1^u2',
      aprOrd: '1^최종',
      aprDivs: '0^6',
      sesDivisionId: '81',
    });
  });

  it('기안 행만 있으면 null', () => {
    expect(toApprovalLineListPayload([user('me', '기안', '기안')], 'x', '81')).toBeNull();
  });
});

describe('toLoadedApprovalLine', () => {
  it('첫 기안만 남기고 중복 기안 행은 버린 뒤 재번호', () => {
    const out = toLoadedApprovalLine([
      user('me', '기안', '기안'),
      user('me', '0', '기안'),
      user('u1', '1', '0'),
      user('u2', '최종', '6'),
    ]);
    expect(out.map(row => [row.USER_ID, row.APR_ORD, row.APR_DIVS])).toEqual([
      ['me', '기안', '기안'],
      ['u1', '1', '0'],
      ['u2', '최종', '6'],
    ]);
  });
});

describe('buildNoDisp', () => {
  it('구분+차수-묶음차수', () => {
    expect(
      buildNoDisp({ DPJT_BUILD_TYPE: 'B', DPJT_BUILD_SEQ: 2, DPJT_BIND_SEQ: 1 } as never)
    ).toBe('B2-1');
  });
  it('묶음차수가 없으면 구분+차수만', () => {
    expect(
      buildNoDisp({ DPJT_BUILD_TYPE: 'A', DPJT_BUILD_SEQ: '1', DPJT_BIND_SEQ: '' } as never)
    ).toBe('A1');
  });
  it('커서 없음 = 빈 문자열', () => {
    expect(buildNoDisp(undefined)).toBe('');
  });
});
