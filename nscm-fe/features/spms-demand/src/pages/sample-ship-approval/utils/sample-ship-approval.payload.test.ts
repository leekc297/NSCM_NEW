import { describe, expect, it } from 'vitest';

import type { ReqApprovalDraft } from '../../../components/sample-approval/sampleApproval.types';
import type { ShipInfoRow, ShipTargetRow } from '../sample-ship-approval.types';

import {
  findCaretShipText,
  hasShipDraftChanges,
  toCreateShipApprovalPayload,
  toDateInput,
  toShipDraft,
  toShipRows,
} from './sample-ship-approval.payload';

const target = (mgmtNo: string, saved: string, ship: Partial<ShipTargetRow> = {}): ShipTargetRow =>
  ({ DPJT_MGMT_NO: mgmtNo, CNSN_REQ_CHO_YN: saved, ...ship }) as unknown as ShipTargetRow;

const info = {
  SHIP_EVAL_RESULT: 'OK',
  PRE_TEST_PLAN: '',
  CHECK_LIST: '',
  ETC_MEMO: '',
  SAMPLE_TEST_FLAG: 'PASS',
} as unknown as ShipInfoRow;

const context = {
  dpjtCode: 'P1',
  dpjtBuildNo: 'B1',
  aprId: 'TEMP01',
  cutoffVerId: '202645',
  sesDivisionId: '81',
};
const noReq: ReqApprovalDraft = { aprTitNm: '', ctn: '' };

describe('toDateInput', () => {
  it("DATE 원형 ISO / 'YYYYMMDD' → 'YYYY-MM-DD', 빈 값은 ''", () => {
    expect(toDateInput('2027-05-31T00:00:00')).toBe('2027-05-31');
    expect(toDateInput('20270531')).toBe('2027-05-31');
    expect(toDateInput('')).toBe('');
    expect(toDateInput(undefined)).toBe('');
  });
});

describe('toCreateShipApprovalPayload', () => {
  it("체크 관리 No.(그리드 순서)와 그 행 출하 정보를 같은 순서 '^' 리스트로 (빈 값 ' '), 새 첨부가 없는 칸은 파일명·본문 ''", () => {
    const rows = [
      target('M1', 'N', { SHIP_QTY: 3000, PACK_TYPE: 'BOX', ETD: '2027-05-31T00:00:00', NOTE: '' }),
      target('M2', 'N'),
      target('M3', 'N', { SHIP_QTY: '20', PACK_TYPE: '', ETD: '', NOTE: '긴급' }),
    ];
    const shipRows = toShipRows(rows);
    const payload = toCreateShipApprovalPayload(
      rows,
      new Set(['M3', 'M1']),
      shipRows,
      toShipDraft(info),
      context
    );
    expect(payload?.activeFlag).toBe('M^M');
    expect(payload?.dpjtMgmtNo).toBe('M1^M3');
    expect(payload?.shipQty).toBe('3000^20');
    expect(payload?.packType).toBe('BOX^ ');
    expect(payload?.etd).toBe('2027-05-31^ ');
    expect(payload?.eta).toBe(' ^ ');
    expect(payload?.note).toBe(' ^긴급');
    expect(payload?.shipEvalResult).toBe('OK');
    expect(payload?.shipEvalResultANm).toBe('');
    expect(payload?.shipEvalResultAtch).toBe('');
    expect(payload?.checkListANm).toBe('cl.xlsx');
    expect(payload?.checkListAtch).toBe('QUJD');
    expect(payload?.sampleTestFlag).toBe('PASS');
    expect(payload?.aprId).toBe('TEMP01');
    expect(payload?.cutoffVerId).toBe('202645');
    expect(payload?.sesDivisionId).toBe('81');
  });

  it('체크 0건이면 null', () => {
    expect(
      toCreateShipApprovalPayload([target('M1', 'N')], new Set(), [], toShipDraft(info), context)
    ).toBeNull();
  });
});

describe('findCaretShipText', () => {
  it("체크한 행의 목적지·수신인·비고에 '^' 가 있으면 그 관리 No.", () => {
    const rows = [target('M1', 'N', { NOTE: 'a^b' }), target('M2', 'N', { SHIP_SITE: 'x^y' })];
    expect(findCaretShipText(rows, new Set(['M2']))).toBe('M2');
    expect(findCaretShipText(rows, new Set())).toBeNull();
  });
});

describe('hasShipDraftChanges', () => {
  const rows = [target('M1', 'Y', { ETD: '2027-05-31T00:00:00', SHIP_QTY: 10 }), target('M2', 'N')];
  const base = toShipDraft(info);
  const changes = (
    checked: Set<string>,
    shipRows: ShipTargetRow[],
    draft = base,
    hasNewFiles = false
  ) => hasShipDraftChanges(checked, rows, shipRows, draft, info, hasNewFiles, noReq, undefined);

  it('서버 값 그대로면 false (편집기 Date / 숫자 문자열 차이는 무시)', () => {
    expect(changes(new Set(['M1']), toShipRows(rows))).toBe(false);
    const edited = toShipRows(rows);
    edited[0].ETD = new Date(2027, 4, 31) as unknown as string;
    edited[0].SHIP_QTY = '10';
    expect(changes(new Set(['M1']), edited)).toBe(false);
  });

  it('체크 변경 / 출하 정보 변경 / [4.] 입력값 변경 / 새 첨부 = true', () => {
    expect(changes(new Set(), toShipRows(rows))).toBe(true);
    const edited = toShipRows(rows);
    edited[1].PAID_TYPE = 'FREE';
    expect(changes(new Set(['M1']), edited)).toBe(true);
    expect(changes(new Set(['M1']), toShipRows(rows), { ...base, etcMemo: 'x' })).toBe(true);
    expect(changes(new Set(['M1']), toShipRows(rows), base, true)).toBe(true);
  });
});
