import { describe, expect, it } from 'vitest';

import type { DemandRow, QtyRow, SpecRow } from '../confirm-spec.types';

import {
  toConfirmSpecPayload,
  toSaveSpecPayload,
  toSaveStockPayload,
  toSelectedDemand,
} from './confirm-spec.payload';

const demandRow = (patch: Partial<DemandRow> = {}): DemandRow =>
  ({ DPJT_KEY: 'K1', DPJT_MGMT_NO: 'S1-1', ...patch }) as DemandRow;

const qtyRow = (patch: Partial<QtyRow> = {}): QtyRow =>
  ({
    DPJT_KEY: 'K1',
    DPJT_BUILD_NO: '26VW01-A1-N1',
    DPJT_MGMT_NO: 'S1-1',
    DIVISION_ID: '81',
    STACK_METHOD: 'ALS',
    MGMT_TYPE: '',
    STOCK_QTY: '',
    ...patch,
  }) as QtyRow;

describe('toSelectedDemand', () => {
  it('관리 No. 가 있어야 조회 키가 된다', () => {
    expect(toSelectedDemand(demandRow(), '26VW01-A1-N1')).toEqual({
      dpjtKey: 'K1',
      dpjtBuildNo: '26VW01-A1-N1',
      dpjtMgmtNo: 'S1-1',
    });
    expect(toSelectedDemand(demandRow({ DPJT_MGMT_NO: '' }), '26VW01-A1-N1')).toBeNull();
    expect(toSelectedDemand(demandRow(), '')).toBeNull();
    expect(toSelectedDemand(undefined, '26VW01-A1-N1')).toBeNull();
  });
});

describe('toSaveSpecPayload', () => {
  it('1batch 고형분량 3칸을 조회값·입력값 쌍으로 보낸다', () => {
    const spec = {
      DPJT_KEY: 'K1',
      DPJT_BUILD_NO: 'B1',
      DPJT_MGMT_NO: 'S1-1',
      AN_1BATCH_TOP: 100,
      AN_1BATCH_DOWN: 200,
      CA_1BATCH_TOT: 300,
    } as unknown as SpecRow;
    const draft = {
      AN_1BATCH_TOP: '110',
      AN_1BATCH_DOWN: '200',
      CA_1BATCH_TOT: ' 350 ',
      CELL_MOD_VAL: '0',
      MOD_PAK_VAL: '0',
    };
    expect(toSaveSpecPayload(spec, draft, '81')).toEqual({
      dpjtKey: 'K1',
      dpjtBuildNo: 'B1',
      dpjtMgmtNo: 'S1-1',
      an1batchTop: '100',
      an1batchTopUser: '110',
      an1batchDown: '200',
      an1batchDownUser: '200',
      ca1batchTot: '300',
      ca1batchTotUser: '350',
      sesDivisionId: '81',
    });
    expect(toSaveSpecPayload(undefined, draft, '81')).toBeNull();
  });
});

describe('toConfirmSpecPayload', () => {
  it('조회된 현재 c-DN 버전을 확인 버전으로 보낸다', () => {
    const spec = {
      DPJT_KEY: 'K1',
      DPJT_BUILD_NO: 'B1',
      DPJT_MGMT_NO: 'S1-1',
      VER_ID_CDN: '1.5',
    } as unknown as SpecRow;
    expect(toConfirmSpecPayload(spec, '81')).toEqual({
      dpjtKey: 'K1',
      dpjtBuildNo: 'B1',
      dpjtMgmtNo: 'S1-1',
      verIdCdn: '1.5',
      sesDivisionId: '81',
    });
    expect(toConfirmSpecPayload(undefined, '81')).toBeNull();
  });
});

describe('toSaveStockPayload', () => {
  it('변경행만 캐럿으로 접고 빈 값은 공백 센티널로 자리를 지킨다', () => {
    const payload = toSaveStockPayload(
      [
        qtyRow({ MGMT_TYPE: 'C', STOCK_QTY: 1000, CRUD_TYPE: 'M' } as Partial<QtyRow>),
        qtyRow({ MGMT_TYPE: 'A', STOCK_QTY: '', CRUD_TYPE: 'M' } as Partial<QtyRow>),
        qtyRow({ MGMT_TYPE: 'P', STOCK_QTY: 5 }), // 미변경 — 제외
      ],
      '81'
    );
    expect(payload?.activeFlag).toBe('M^M');
    expect(payload?.mgmtType).toBe('C^A');
    expect(payload?.stockQty).toBe('1000^ ');
    expect(payload?.sesDivisionId).toBe('81');
  });

  it('변경행이 없으면 null', () => {
    expect(toSaveStockPayload([qtyRow()], '81')).toBeNull();
  });
});
