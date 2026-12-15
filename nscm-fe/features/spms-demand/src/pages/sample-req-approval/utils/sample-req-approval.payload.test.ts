import { describe, expect, it } from 'vitest';

import type { TargetRow } from '../../../components/sample-approval/sampleApproval.types';

import { toCreateApprovalPayload } from './sample-req-approval.payload';

// 공용 순수함수(체크 초기값·결재선 벌크·순번 재번호·TEMP Key·빌드 차수 표시) 테스트는
//   components/sample-approval/sampleApproval.payload.test.ts 로 옮겼다.

const target = (mgmtNo: string, checked: string): TargetRow =>
  ({ DPJT_MGMT_NO: mgmtNo, CNSN_REQ_CHO_YN: checked }) as unknown as TargetRow;

const context = {
  dpjtCode: 'P1',
  dpjtBuildNo: 'B1',
  aprId: 'B1 01',
  cutoffVerId: '202645',
  sesDivisionId: '81',
};

describe('toCreateApprovalPayload', () => {
  it("체크된 관리 No. 를 그리드 순서대로 ',' 조인하고 activeFlag 는 같은 수의 'M'", () => {
    const rows = [target('M1', 'N'), target('M2', 'N'), target('M3', 'N')];
    const payload = toCreateApprovalPayload(
      rows,
      new Set(['M3', 'M1']),
      { devSpCd: 'DV', custDevSpCd: 'PV', etcMatr: '메모' },
      context
    );
    expect(payload).toEqual({
      activeFlag: 'M,M',
      aprId: 'B1 01',
      dpjtCode: 'P1',
      dpjtBuildNo: 'B1',
      dpjtMgmtNo: 'M1,M3',
      devSpCd: 'DV',
      custDevSpCd: 'PV',
      etcMatr: '메모',
      cutoffVerId: '202645',
      sesDivisionId: '81',
    });
  });

  it('체크 0건이면 null', () => {
    expect(
      toCreateApprovalPayload(
        [target('M1', 'N')],
        new Set(),
        { devSpCd: '', custDevSpCd: '', etcMatr: '' },
        context
      )
    ).toBeNull();
  });
});
