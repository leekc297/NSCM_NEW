// SDM2030 payload 순수함수 — call-proc IN 조립 (테스트 대상. JSX 없는 파일로 분리).
//   벌크 규약 = lib/bulk-save 와 동일: 컬럼별 '^' 조인 1건, 빈 값은 ' '(공백 1칸) 센티널.
//   ('' 는 SP 의 REGEXP_SUBSTR '[^\^]+' 파서가 건너뛰어 행 정렬이 밀린다)
import { BULK_EMPTY, BULK_SEP } from '../../../lib/bulk-save';
import { toText } from '../../../lib/call-proc';
import type { SpecDraft } from '../components/useSpecDraft';
import type { DemandRow, DoeCellRow, QtyRow, SelectedDemand, SpecRow } from '../confirm-spec.types';

import type {
  ConfirmSpecPayload,
  SaveDoePayload,
  SaveSpecPayload,
  SaveStockPayload,
} from './confirm-spec.api';

/** 셀 값 → '^' 토큰 (빈 값 = ' ' 센티널) */
const token = (value: unknown): string => {
  const text = toText(value).trim();
  return text === '' ? BULK_EMPTY : text;
};

/** 행 배열 → 한 컬럼의 '^' 조인 문자열 */
const joinBulk = <Row>(rows: Row[], pick: (row: Row) => unknown): string =>
  rows.map(row => token(pick(row))).join(BULK_SEP);

/** 좌측 수요행 + 선택 빌드 → 우측 [3.] 조회 키. 관리 No. 가 없으면 null (조회 트리거 아님) */
export const toSelectedDemand = (
  row: DemandRow | undefined,
  dpjtBuildNo: string
): SelectedDemand | null => {
  const dpjtMgmtNo = toText(row?.DPJT_MGMT_NO).trim();
  const dpjtKey = toText(row?.DPJT_KEY).trim();
  if (!dpjtMgmtNo || !dpjtKey || !dpjtBuildNo) return null;
  return { dpjtKey, dpjtBuildNo, dpjtMgmtNo };
};

/**
 * Spec. 저장 payload — 1batch 고형분량 3칸을 조회값(커서) / 입력값(화면 초안) 쌍으로 보낸다.
 * SP 가 두 값이 같으면 기존 값을 유지하고 다르면 입력값을 저장한다 (P_SDM2030_SAVE_SPEC_N_PROD_QTY).
 */
export const toSaveSpecPayload = (
  spec: SpecRow | undefined,
  draft: SpecDraft,
  sesDivisionId: string
): SaveSpecPayload | null => {
  if (!spec) return null;
  const dpjtMgmtNo = toText(spec.DPJT_MGMT_NO).trim();
  if (!dpjtMgmtNo) return null;
  return {
    dpjtKey: toText(spec.DPJT_KEY),
    dpjtBuildNo: toText(spec.DPJT_BUILD_NO),
    dpjtMgmtNo,
    an1batchTop: toText(spec.AN_1BATCH_TOP),
    an1batchTopUser: draft.AN_1BATCH_TOP.trim(),
    an1batchDown: toText(spec.AN_1BATCH_DOWN),
    an1batchDownUser: draft.AN_1BATCH_DOWN.trim(),
    ca1batchTot: toText(spec.CA_1BATCH_TOT),
    ca1batchTotUser: draft.CA_1BATCH_TOT.trim(),
    cellModVal: toText(spec.CELL_MOD_VAL),
    cellModValUser: draft.CELL_MOD_VAL.trim(),
    modPakVal: toText(spec.MOD_PAK_VAL),
    modPakValUser: draft.MOD_PAK_VAL.trim(),
    sesDivisionId,
  };
};

/**
 * Spec. 확정 payload — 조회 결과의 현재 c-DN 버전(VER_ID_CDN)을 확인 버전으로 확정한다 (P_SDM2030_CNF_SPEC_ONLY).
 */
export const toConfirmSpecPayload = (
  spec: SpecRow | undefined,
  sesDivisionId: string
): ConfirmSpecPayload | null => {
  if (!spec) return null;
  const dpjtMgmtNo = toText(spec.DPJT_MGMT_NO).trim();
  if (!dpjtMgmtNo) return null;
  return {
    dpjtKey: toText(spec.DPJT_KEY),
    dpjtBuildNo: toText(spec.DPJT_BUILD_NO),
    dpjtMgmtNo,
    verIdCdn: toText(spec.VER_ID_CDN),
    sesDivisionId,
  };
};

/**
 * 생산량 재고사용 저장 payload — 변경된 행만 '^' 벌크 1건 (CRUD_TYPE 마킹 행).
 * 변경 행이 없으면 null (호출부가 "수정한 내용이 없습니다" 안내).
 */
export const toSaveStockPayload = (
  rows: QtyRow[],
  sesDivisionId: string
): SaveStockPayload | null => {
  const changed = rows.filter(row => toText((row as { CRUD_TYPE?: unknown }).CRUD_TYPE) !== '');
  if (changed.length === 0) return null;
  return {
    activeFlag: joinBulk(changed, row => toText((row as { CRUD_TYPE?: unknown }).CRUD_TYPE) || 'M'),
    dpjtKey: joinBulk(changed, row => row.DPJT_KEY),
    dpjtBuildNo: joinBulk(changed, row => row.DPJT_BUILD_NO),
    dpjtMgmtNo: joinBulk(changed, row => row.DPJT_MGMT_NO),
    divisionId: joinBulk(changed, row => row.DIVISION_ID),
    stackMethod: joinBulk(changed, row => row.STACK_METHOD),
    mgmtType: joinBulk(changed, row => row.MGMT_TYPE),
    operationId: joinBulk(changed, row => row.OPERATION_ID),
    stockQty: joinBulk(changed, row => row.STOCK_QTY),
    sesDivisionId,
  };
};

/**
 * DOE 상세 저장 payload — 입력/수정/삭제 상관없이 **전 행렬**을 '^' 벌크 1건으로 보낸다
 * (설계서 DOE 상세 팝업 5.1). 빈 행렬이면 null.
 */
export const toSaveDoePayload = (
  cells: DoeCellRow[],
  context: { dpjtCode: string; sesDivisionId: string }
): SaveDoePayload | null => {
  if (cells.length === 0) return null;
  return {
    activeFlag: joinBulk(cells, cell => toText((cell as { CRUD_TYPE?: unknown }).CRUD_TYPE) || 'M'),
    dpjtCode: context.dpjtCode,
    dpjtBuildNo: joinBulk(cells, cell => cell.GRID_ID),
    rowId: joinBulk(cells, cell => cell.ROW_ID),
    colId: joinBulk(cells, cell => cell.COL_ID),
    colVal: joinBulk(cells, cell => cell.COL_VAL),
    colColor: joinBulk(cells, cell => cell.COL_COLOR),
    colAlign: joinBulk(cells, cell => cell.COL_ALIGN),
    colWidth: joinBulk(cells, cell => cell.COL_WIDTH),
    fontColor: joinBulk(cells, cell => cell.FONT_COLOR),
    fontBold: joinBulk(cells, cell => cell.FONT_BOLD),
    colMerge: joinBulk(cells, cell => cell.COL_MERGE),
    rowMerge: joinBulk(cells, cell => cell.ROW_MERGE),
    sesDivisionId: context.sesDivisionId,
  };
};
