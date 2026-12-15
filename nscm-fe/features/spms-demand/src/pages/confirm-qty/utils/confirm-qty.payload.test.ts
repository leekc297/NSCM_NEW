import { describe, expect, it } from 'vitest';

import type { QtyRow } from '../confirm-qty.types';

import { isQtyRowEditable, toConfirmQtyPayload } from './confirm-qty.payload';

const qtyRow = (patch: Partial<QtyRow> = {}): QtyRow =>
  ({
    DPJT_KEY: 'K1',
    DPJT_BUILD_NO: '26VW01-A1-N1',
    DPJT_MGMT_NO: 'S1-1',
    DIVISION_ID: '81',
    STACK_METHOD: 'ALS',
    MGMT_TYPE: 'C',
    OPERATION_ID: 'SP_A2000',
    MERGE_YN: 'N',
    REQ_QTY_S_OUT: '0.00000',
    REQ_QTY_T_INP: '0.00000',
    REQ_QTY_T_OUT: '0.00000',
    REQ_QTY_Z_OUT: '0.00000',
    LINE_ID: '',
    PROD_DATE: '',
    ...patch,
  }) as QtyRow;

const context = { dpjtKey: 'K1', dpjtBuildNo: '26VW01-A1-N1', sesDivisionId: '81' };

describe('isQtyRowEditable', () => {
  it('요청수량이 하나라도 0 보다 크면 편집 가능', () => {
    expect(isQtyRowEditable(qtyRow({ REQ_QTY_S_OUT: '10,000.00000' }))).toBe(true);
    expect(isQtyRowEditable(qtyRow({ REQ_QTY_T_INP: 40000 }))).toBe(true);
    expect(isQtyRowEditable(qtyRow())).toBe(false);
    expect(isQtyRowEditable(undefined)).toBe(false);
  });

  it('생산 배치수 행(MERGE_YN=Y)은 산식 텍스트가 와도 편집 불가', () => {
    expect(
      isQtyRowEditable(
        qtyRow({
          MERGE_YN: 'Y',
          REQ_QTY_S_OUT: '5,000 [m] X 3,500 [kg/m2] X 60 [m] / 1,500[kg] = 0.2',
        })
      )
    ).toBe(false);
  });
});

describe('toConfirmQtyPayload', () => {
  it('변경행만 캐럿으로 접고 키는 스칼라, 날짜는 YYYY-MM-DD 로 보낸다', () => {
    const payload = toConfirmQtyPayload(
      [
        qtyRow({
          MGMT_TYPE: 'C',
          LINE_ID: 'L1',
          PROD_DATE: '2026-09-20 00:00:00',
          CRUD_TYPE: 'M',
        } as Partial<QtyRow>),
        qtyRow({
          MGMT_TYPE: 'A',
          OPERATION_ID: 'SP_A3000',
          LINE_ID: '',
          PROD_DATE: new Date(2026, 8, 21) as unknown as string,
          CRUD_TYPE: 'M',
        } as Partial<QtyRow>),
        qtyRow({ MGMT_TYPE: 'P', LINE_ID: 'L9' }), // 미변경 — 제외
      ],
      context
    );
    expect(payload.activeFlag).toBe('M^M');
    expect(payload.dpjtKey).toBe('K1');
    expect(payload.dpjtBuildNo).toBe('26VW01-A1-N1');
    expect(payload.mgmtType).toBe('C^A');
    expect(payload.operationId).toBe('SP_A2000^SP_A3000');
    expect(payload.lineId).toBe('L1^ ');
    expect(payload.prodDate).toBe('2026-09-20^2026-09-21');
    expect(payload.sesDivisionId).toBe('81');
  });

  it('변경행이 없으면 행 컬럼은 공백 1토큰 — SP 루프 1회(MERGE 건너뜀) + 확정 플래그만', () => {
    const payload = toConfirmQtyPayload([qtyRow()], context);
    expect(payload.activeFlag).toBe(' ');
    expect(payload.mgmtType).toBe(' ');
    expect(payload.prodDate).toBe(' ');
    expect(payload.dpjtKey).toBe('K1');
  });
});
