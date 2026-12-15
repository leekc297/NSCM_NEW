import { describe, expect, it } from 'vitest';

import type { ProdOperationRow, ProdTargetRow } from '../sample-prod-approval.types';

import {
  findCommaCustEvalItem,
  findProdOperationRow,
  hasProdDraftChanges,
  toCreateProdApprovalPayload,
  toPlanDateParam,
  toProdRows,
} from './sample-prod-approval.payload';

const target = (mgmtNo: string, saved: string, extra: Partial<ProdTargetRow> = {}): ProdTargetRow =>
  ({
    DPJT_MGMT_NO: mgmtNo,
    CNSN_REQ_CHO_YN: saved,
    CUST_EVAL_ITEM: '',
    SAMPLE_PROCESS_TYPE: '',
    PROCESS_PLAN_DATE: '',
    PRD_PIC_USER_ID: '',
    ...extra,
  }) as unknown as ProdTargetRow;

const context = {
  dpjtCode: 'P1',
  dpjtBuildNo: 'B1',
  aprId: 'TEMP01',
  cutoffVerId: '202645',
  sesDivisionId: '81',
};
const draft = { devSpCd: 'DV', custDevSpCd: 'PV', etcMatr: '메모' };

describe('toPlanDateParam', () => {
  it("ISO 직렬화 / Date / 'YYYY.MM.DD' → 'YYYY-MM-DD', 빈 값은 ''", () => {
    expect(toPlanDateParam('2027-05-31T00:00:00')).toBe('2027-05-31');
    expect(toPlanDateParam(new Date(2027, 4, 31))).toBe('2027-05-31');
    expect(toPlanDateParam('')).toBe('');
    expect(toPlanDateParam(null)).toBe('');
  });
});

describe('toCreateProdApprovalPayload', () => {
  it("체크 관리 No.(그리드 순서)와 행별 편집값을 같은 순서의 ',' 리스트로, 빈 값은 ' ' 센티널", () => {
    const rows = [target('M1', 'N'), target('M2', 'N'), target('M3', 'N')];
    const prodRows = toProdRows(rows);
    prodRows[0].CUST_EVAL_ITEM = 'Driving test';
    prodRows[0].SAMPLE_PROCESS_TYPE = 'SALE';
    prodRows[0].PROCESS_PLAN_DATE = new Date(2027, 4, 31) as unknown as string;
    prodRows[0].PRD_PIC_USER_ID = 'u1';
    prodRows[2].PRD_PIC_USER_ID = 'u3';
    const payload = toCreateProdApprovalPayload(
      rows,
      new Set(['M3', 'M1']),
      prodRows,
      draft,
      context
    );
    expect(payload).toEqual({
      activeFlag: 'M,M',
      aprId: 'TEMP01',
      dpjtCode: 'P1',
      dpjtBuildNo: 'B1',
      dpjtMgmtNo: 'M1,M3',
      devSpCd: 'DV',
      custDevSpCd: 'PV',
      etcMatr: '메모',
      custEvalItem: 'Driving test, ',
      sampleProcessType: 'SALE, ',
      processPlanDate: '2027-05-31, ',
      picUserId: 'u1,u3',
      cutoffVerId: '202645',
      sesDivisionId: '81',
    });
  });

  it('체크 0건이면 null', () => {
    const rows = [target('M1', 'N')];
    expect(
      toCreateProdApprovalPayload(rows, new Set(), toProdRows(rows), draft, context)
    ).toBeNull();
  });
});

describe('findCommaCustEvalItem', () => {
  it("체크된 행의 고객 평가 예정 항목에 ',' 가 있으면 그 관리 No.", () => {
    const rows = [
      target('M1', 'N', { CUST_EVAL_ITEM: 'a,b' }),
      target('M2', 'N', { CUST_EVAL_ITEM: 'c,d' }),
    ];
    expect(findCommaCustEvalItem(rows, new Set(['M2']))).toBe('M2');
    expect(findCommaCustEvalItem(rows, new Set())).toBeNull();
  });
});

describe('hasProdDraftChanges', () => {
  it('편집 컬럼만 비교하고 날짜는 형식 차이를 무시한다', () => {
    const rows = [target('M1', 'Y', { PROCESS_PLAN_DATE: '2027-05-31T00:00:00' })];
    const prodRows = toProdRows(rows);
    expect(hasProdDraftChanges(prodRows, rows)).toBe(false);
    prodRows[0].PROCESS_PLAN_DATE = new Date(2027, 4, 31) as unknown as string;
    expect(hasProdDraftChanges(prodRows, rows)).toBe(false);
    prodRows[0].CUST_EVAL_ITEM = 'x';
    expect(hasProdDraftChanges(prodRows, rows)).toBe(true);
  });
});

describe('findProdOperationRow', () => {
  const op = (label: string, mgmtNo?: string): ProdOperationRow =>
    ({ OP_NAME: label, DPJT_MGMT_NO: mgmtNo }) as unknown as ProdOperationRow;

  it('관리 No. 컬럼이 없으면 품의에 담긴(CNSN_REQ_CHO_YN Y) 행 순서로 짝짓는다', () => {
    const rows = [target('M1', 'Y'), target('M2', 'N'), target('M3', 'Y')];
    const ops = [op('first'), op('second')];
    expect(findProdOperationRow(ops, rows, 'M3')?.OP_NAME).toBe('second');
    expect(findProdOperationRow(ops, rows, 'M2')).toBeUndefined();
  });

  it('관리 No. 컬럼이 있으면 그 값으로 찾는다', () => {
    const rows = [target('M1', 'Y'), target('M3', 'Y')];
    const ops = [op('m3', 'M3'), op('m1', 'M1')];
    expect(findProdOperationRow(ops, rows, 'M1')?.OP_NAME).toBe('m1');
  });
});
