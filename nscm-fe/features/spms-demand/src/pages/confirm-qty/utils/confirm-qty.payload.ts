// SDM2040 순수함수 — 편집 가능 행 판정 + call-proc IN 조립 (테스트 대상. JSX 없는 파일로 분리).
//   벌크 규약 = lib/bulk-save 와 동일: 컬럼별 '^' 조인 1건, 빈 값은 ' '(공백 1칸) 센티널.
//   ('' 는 SP 의 REGEXP_SUBSTR '[^\^]+' 파서가 건너뛰어 행 정렬이 밀린다)
import type { EditTracker } from '@foundation/utils';

import { BULK_EMPTY, BULK_SEP } from '../../../lib/bulk-save';
import { toText } from '../../../lib/call-proc';
import { parseAnyDate } from '../../../lib/date';
import {
  QTY_EOL_OPERATION,
  QTY_LINE_BINDING,
  QTY_MERGE_FLAG_ON,
  QTY_MOD_YN,
  QTY_PKG_OPERATION,
} from '../confirm-qty.constants';
import type { QtyRow, SelectedQty } from '../confirm-qty.types';

import type { ConfirmQtyPayload } from './confirm-qty.api';

/** 커서 수량 문자열('1,234.50000' / 숫자) → number. 파싱 불가·빈 값 = 0 */
const toNumber = (value: unknown): number => {
  const text = toText(value).replace(/,/g, '').trim();
  if (text === '') return 0;
  const n = Number(text);
  return Number.isFinite(n) ? n : 0;
};

/**
 * 라인·생산일 편집 가능 행 = "요청 수량이 입력된 행" (설계서 빌드생산총량확정 1.1).
 * 요청수량 4칸(고객샘플/내부검증 Input·Output/기타) 중 하나라도 0 보다 크면 참.
 * 생산 배치수 행(MERGE_YN='Y' — 요청수량 칸에 산식 텍스트가 온다)은 항상 거짓.
 */
export const isQtyRowEditable = (row: QtyRow | undefined): boolean => {
  if (!row) return false;
  return toText(row[QTY_MOD_YN]).trim().toUpperCase() === QTY_MERGE_FLAG_ON;
};

/** EOL(F6000) 행 — 라인은 PKG(A9000) 행 라인을 따라가는 조회 전용 */
export const isEolRow = (row: QtyRow | undefined): boolean =>
  toText(row?.OPERATION_ID).includes(QTY_EOL_OPERATION);

/**
 * EOL 행 라인을 같은 관리 No.·공법의 PKG 행 라인으로 맞춘다 (편집 가능 EOL 행만).
 * tracker 로 원본을 기록해 CRUD_TYPE=M 이 붙어야 확정 payload 에 실린다.
 */
export const syncEolLines = (rows: QtyRow[], tracker?: EditTracker): void => {
  const groupKey = (row: QtyRow) => `${toText(row.DPJT_MGMT_NO)}^${toText(row.STACK_METHOD)}`;
  const pkgLines = new Map<string, string>();
  rows.forEach(row => {
    if (toText(row.OPERATION_ID).includes(QTY_PKG_OPERATION))
      pkgLines.set(groupKey(row), toText(row.LINE_ID).trim());
  });
  rows.forEach(row => {
    if (!isEolRow(row) || !isQtyRowEditable(row)) return;
    const line = pkgLines.get(groupKey(row));
    if (line === undefined || toText(row.LINE_ID).trim() === line) return;
    const before = row.LINE_ID;
    row.LINE_ID = line;
    tracker?.storeChange(row as never, QTY_LINE_BINDING, before as never, line);
  });
};

/** 셀 값 → '^' 토큰 (빈 값 = ' ' 센티널) */
const token = (value: unknown): string => {
  const text = toText(value).trim();
  return text === '' ? BULK_EMPTY : text;
};

/** 날짜 셀(Date / ISO 문자열 / 'YYYY.MM.DD') → 'YYYY-MM-DD' 토큰 (SP TO_DATE(SUBSTR(…,1,10),'YYYY-MM-DD')). 빈 값 = ' ' */
const dateToken = (value: unknown): string => {
  const parsed = parseAnyDate(value);
  return parsed ? parsed.format('YYYY-MM-DD') : BULK_EMPTY;
};

/**
 * 빌드생산총량 확정 payload.
 * - 변경행(CRUD_TYPE 마킹)이 있으면 행 컬럼을 '^' 벌크 1건으로 접는다 (ACTIVE_FLAG 는 전부 'M' — SP 는 M 만 처리).
 * - 변경행이 없으면 행 컬럼 전부 ' ' 1토큰 — SP 루프가 1회 돌되 ACTIVE_FLAG NULL 이라 MERGE 를 건너뛰고
 *   QTY_CNF_FLAG='Y' 갱신만 한다 ('' 를 보내면 REGEXP_COUNT(NULL)+1 = NULL 로 FOR 범위가 깨진다).
 * - dpjtKey / dpjtBuildNo 는 스칼라 (SP 의 확정 UPDATE 가 스칼라 비교 — confirm-qty.api 주석).
 */
export const toConfirmQtyPayload = (
  rows: QtyRow[],
  context: SelectedQty & { sesDivisionId: string }
): ConfirmQtyPayload => {
  const changed = rows.filter(
    row => toText((row as { CRUD_TYPE?: unknown }).CRUD_TYPE).trim() !== ''
  );
  const bulk = (pick: (row: QtyRow) => unknown): string =>
    changed.length === 0 ? BULK_EMPTY : changed.map(row => token(pick(row))).join(BULK_SEP);
  return {
    activeFlag: changed.length === 0 ? BULK_EMPTY : changed.map(() => 'M').join(BULK_SEP),
    dpjtKey: context.dpjtKey,
    dpjtBuildNo: context.dpjtBuildNo,
    divisionId: bulk(row => row.DIVISION_ID),
    stackMethod: bulk(row => row.STACK_METHOD),
    mgmtType: bulk(row => row.MGMT_TYPE),
    operationId: bulk(row => row.OPERATION_ID),
    lineId: bulk(row => row.LINE_ID),
    prodDate:
      changed.length === 0
        ? BULK_EMPTY
        : changed.map(row => dateToken(row.PROD_DATE)).join(BULK_SEP),
    prodCompDate:
      changed.length === 0
        ? BULK_EMPTY
        : changed.map(row => dateToken(row.PROD_COMP_DATE)).join(BULK_SEP),
    sesDivisionId: context.sesDivisionId,
  };
};
