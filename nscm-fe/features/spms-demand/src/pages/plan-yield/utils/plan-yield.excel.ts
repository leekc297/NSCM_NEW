// ⭐ SDM2020 — Excel Upload 순수 함수 (테스트 대상).
//   의미 (2026-09-08 요청): 그리드 Excel Download 결과(또는 같은 포맷의 파일)를 올리면 파일의 행을 그리드 행에 맞춰
//   **편집 가능 컬럼(선택 / Delta (조정) / 비고 (조정사유))의 값만 그리드에 채운다**. 저장은 하지 않는다 — 사용자가 확인 후 [확정].
//   · 포맷 판정 = 그리드에 보이는 컬럼의 헤더 라벨이 파일 1행에 모두 있어야 한다 (열 순서 무관, 그 외 열은 무시).
//   · 행 매칭 = 편집 불가(정보) 컬럼 값 조합을 키로, 파일 순서대로 같은 키의 그리드 행을 차례로 소비한다.
//     동일 키 행(같은 조건 텍스트·기준값)은 파일 순서 = 다운로드 순서로 대응한다. 필터로 줄어든 파일도 된다.
//   · 값 규칙 = 선택: Y/CHECKED/TRUE/1/✓ → CHECKED, 빈칸/N/UNCHECKED/FALSE/0/X → UNCHECKED (NONE 행 = 체크 불가).
//     파일 표기는 Y/N 이다 (2026-09-08 사용자 요구 — Excel Download 가 checkMarkText 로 Y/N 을 쓰고 업로드가 되돌린다).
//     Delta (조정): 숫자 또는 '95%'(→ 0.95), 빈칸 = 지움. 비고: 문자열 그대로(양끝 공백 제거).
//   · Excel Download 는 FPNumber 컬럼을 화면 표기(formatYieldValue — '95.0%' / 천단위)로 쓴다 (2026-10-08 사용자 요구).
//     표기는 반올림이라(toFixed 1) 숫자 비교는 표기 기준 — 정보 컬럼 키는 표기를 숫자로 되읽은 값, Delta (조정)은
//     표기가 같으면 변경 아님 (원시값 0.9512 ↔ 파일 '95.1%' 를 변경으로 오인해 값이 깎이는 것 방지).
//     그 외 컬럼은 원시값 — 빈 문자열은 quotePrefix "'" 로 되돌아온다 → cellText 가 앞 아포스트로피 1개를 벗긴다.
import { CELL_CONTROL_TYPE } from '@foundation/constants';

import { toText } from '../../../lib/call-proc';
import { CHECK_STATE, isCheckToggleable, isEditableInputTp } from '../../../lib/grid';
import { YIELD_UOM_BINDING } from '../plan-yield.constants';

import { formatYieldValue, isGroupRow } from './plan-yield.editLock';

export type Cell = Record<string, unknown>;

/** check = FPCheckBox / number = FPNumber 편집형 / text = 그 외 편집형 / info = 편집 불가 (행 매칭 키) */
export type UploadColumnKind = 'check' | 'number' | 'text' | 'info';

export interface UploadColumn {
  binding: string;
  /** 파일 1행 헤더와 맞출 라벨 — 그리드 헤더 텍스트 ('*' 제거본) */
  header: string;
  kind: UploadColumnKind;
  /** FPNumber — 파일 값이 행 UOM 표기('95.0%' / '20,000') */
  numeric: boolean;
}

export interface UploadRecord {
  /** 엑셀 행 번호 (1 = 헤더) */
  row: number;
  /** binding → 파일 셀 원시값 */
  values: Record<string, unknown>;
}

export interface UploadError {
  row: number;
  message: string;
}

export interface UploadUpdate {
  row: Cell;
  binding: string;
  value: string | number | null;
}

export interface UploadMatchResult {
  updates: UploadUpdate[];
  errors: UploadError[];
  /** 매칭 + 검증 통과 행 수 (변경 없는 행 포함) */
  matched: number;
  total: number;
}

const REQUIRED_MARK = /[*＊]\s*$/;

/** 헤더 라벨 정규화 — 필수표시 '*' 제거 + trim (Excel Download 헤더 = Column.header = 라벨의 '*' 제거본) */
export const normalizeHeader = (raw: unknown): string =>
  toText(raw).replace(REQUIRED_MARK, '').trim();

/** 파일 셀 → 문자열. quotePrefix 아포스트로피 1개 제거, Date 는 YYYY-MM-DD, 그 외 toText */
export const cellText = (value: unknown): string => {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = toText(value);
  return text.startsWith("'") ? text.slice(1) : text;
};

/** 비교용 정규화 — 숫자로 읽히면 숫자 정규형('0.95' = 0.95 = '0.950', '20,000' = 20000), 아니면 trim 문자열 */
export const normalizeKeyValue = (value: unknown): string => {
  const text = cellText(value).trim();
  if (text === '') return '';
  const n = Number(text.replace(/,/g, ''));
  return Number.isFinite(n) ? String(n) : text;
};

const uploadKind = (
  ctrlType: string | undefined,
  inputTpCd: string | undefined
): UploadColumnKind => {
  if (ctrlType === (CELL_CONTROL_TYPE.CHECKBOX as string)) return 'check';
  if (!isEditableInputTp(inputTpCd)) return 'info';
  return ctrlType === (CELL_CONTROL_TYPE.NUMBER as string) ? 'number' : 'text';
};

/** 그리드 컬럼(보이는 순서) + 메타 → 업로드 컬럼. 편집 가능 여부는 메타(FPCheckBox / INPUT_TP_CD) 단일 원천 */
export const toUploadColumns = (
  columns: readonly {
    binding: string;
    header: string;
    ctrlType?: string;
    inputTpCd?: string;
  }[]
): UploadColumn[] =>
  columns
    .filter(c => c.binding !== '')
    .map(c => ({
      binding: c.binding,
      header: normalizeHeader(c.header),
      kind: uploadKind(c.ctrlType, c.inputTpCd),
      numeric: c.ctrlType === (CELL_CONTROL_TYPE.NUMBER as string),
    }));

/**
 * 시트 셀 행렬(1행 = 헤더) → 레코드. 헤더는 라벨로 찾는다 (열 순서 무관, 같은 라벨은 첫 열).
 * 그리드 컬럼 라벨이 하나라도 없으면 records 빈 배열 + missing 에 라벨. 값이 전부 빈 행은 건너뛴다.
 */
export const parseUploadSheet = (
  cells: readonly (readonly unknown[] | undefined)[],
  columns: readonly UploadColumn[]
): { records: UploadRecord[]; missing: string[] } => {
  const header = (cells[0] ?? []).map(normalizeHeader);
  const indexOf = new Map<string, number>();
  header.forEach((label, index) => {
    if (label !== '' && !indexOf.has(label)) indexOf.set(label, index);
  });
  const missing = columns.filter(c => !indexOf.has(c.header)).map(c => c.header);
  if (missing.length > 0) return { records: [], missing };

  const records: UploadRecord[] = [];
  cells.slice(1).forEach((line, i) => {
    const values: Record<string, unknown> = {};
    let hasValue = false;
    for (const c of columns) {
      const raw = line?.[indexOf.get(c.header) as number];
      values[c.binding] = raw;
      if (cellText(raw).trim() !== '') hasValue = true;
    }
    if (hasValue) records.push({ row: i + 2, values });
  });
  return { records, missing: [] };
};

const CHECKED_MARKS = new Set(['CHECKED', 'Y', 'YES', 'TRUE', '1', 'O', 'V', '✓', '✔', '☑', '■']);
const UNCHECKED_MARKS = new Set(['UNCHECKED', 'N', 'NO', 'FALSE', '0', '', 'X', '□', '☐']);
const NONE_MARK = 'NONE';

/** 선택 칸 표기 → 서버 문자열. 인식 불가 = null */
export const parseCheckMark = (text: string): string | null => {
  const mark = text.trim().toUpperCase();
  if (CHECKED_MARKS.has(mark)) return CHECK_STATE.CHECKED;
  if (UNCHECKED_MARKS.has(mark)) return CHECK_STATE.UNCHECKED;
  if (mark === NONE_MARK) return NONE_MARK;
  return null;
};

/** 서버 문자열 → 파일 표기. CHECKED→'Y', UNCHECKED→'N', 그 외(NONE·빈칸 등)는 원시값 그대로 (parseCheckMark 역방향) */
export const checkMarkText = (value: unknown): unknown => {
  const text = toText(value);
  if (text === CHECK_STATE.CHECKED) return 'Y';
  if (text === CHECK_STATE.UNCHECKED) return 'N';
  return value;
};

/** Delta (조정) 입력 → 저장값 문자열. 콤마 제거, '95%' 는 0.95 (그리드 저장값 = 소수), 빈칸 = '' (지움). 비수치 = null */
export const parseDeltaInput = (text: string): string | null => {
  const raw = text.replace(/,/g, '').trim();
  if (raw === '') return '';
  const percent = raw.endsWith('%');
  const n = Number(percent ? raw.slice(0, -1) : raw);
  if (!Number.isFinite(n)) return null;
  return String(percent ? Math.round((n / 100) * 1e10) / 1e10 : n);
};

/** FPNumber 정보 컬럼 키 — 표기('95.0%' / '20,000')·원시값(0.95) 모두 같은 숫자로. 비수치 = trim 문자열 */
const numericKeyValue = (value: unknown): string => {
  const text = cellText(value);
  return parseDeltaInput(text) ?? text.trim();
};

const quote = (text: string): string => `"${text.trim()}"`;

/**
 * 파일 레코드를 그리드 행에 매칭하고 편집 컬럼 값을 검증해 반영 목록으로 만든다.
 *   · 정보 컬럼 값 조합이 같은 그리드 행을 파일 순서대로 소비 (없거나 소진 = 오류행)
 *   · 그룹 헤더행(IS_GROUP)은 매칭만 하고 값은 무시
 *   · 한 행에 오류가 하나라도 있으면 그 행의 값은 반영하지 않는다 (행 단위 원자성)
 *   · 현재 값과 같은 셀은 반영 목록에 넣지 않는다 (EditTracker 'M' 오염 방지)
 */
export const matchUploadRows = (
  records: readonly UploadRecord[],
  gridRows: readonly Cell[],
  columns: readonly UploadColumn[]
): UploadMatchResult => {
  const infoColumns = columns.filter(c => c.kind === 'info');
  const editColumns = columns.filter(c => c.kind !== 'info');
  const keyOf = (valueOf: (c: UploadColumn) => unknown): string =>
    infoColumns
      .map(c => (c.numeric ? numericKeyValue(valueOf(c)) : normalizeKeyValue(valueOf(c))))
      .join('');

  const pool = new Map<string, number[]>();
  gridRows.forEach((row, index) => {
    // FPNumber 는 파일과 같은 표기로 맞춘 뒤 키화 (표기 반올림 — 원시값 그대로면 0.9512 ≠ '95.1%')
    const key = keyOf(c =>
      c.numeric ? formatYieldValue(row[c.binding], row[YIELD_UOM_BINDING]) : row[c.binding]
    );
    const list = pool.get(key);
    if (list) list.push(index);
    else pool.set(key, [index]);
  });
  const cursor = new Map<string, number>();

  const updates: UploadUpdate[] = [];
  const errors: UploadError[] = [];
  let matched = 0;

  for (const record of records) {
    const key = keyOf(c => record.values[c.binding]);
    const list = pool.get(key) ?? [];
    const at = cursor.get(key) ?? 0;
    if (at >= list.length) {
      errors.push({ row: record.row, message: '그리드에 없는 행 (정보 컬럼 값이 그리드와 다름)' });
      continue;
    }
    cursor.set(key, at + 1);
    const row = gridRows[list[at]];
    if (isGroupRow(row)) {
      matched++;
      continue;
    }

    const rowUpdates: UploadUpdate[] = [];
    const rowErrors: UploadError[] = [];
    for (const c of editColumns) {
      const text = cellText(record.values[c.binding]);
      if (c.kind === 'check') {
        const next = parseCheckMark(text);
        const current = toText(row[c.binding]);
        if (next === null) {
          rowErrors.push({ row: record.row, message: `${c.header} 값 인식 불가 ${quote(text)}` });
        } else if (!isCheckToggleable(current)) {
          if (next === CHECK_STATE.CHECKED)
            rowErrors.push({ row: record.row, message: `${c.header} 대상이 아닌 행 (체크 없음)` });
        } else if (next !== NONE_MARK && next !== current) {
          rowUpdates.push({ row, binding: c.binding, value: next });
        }
      } else if (c.kind === 'number') {
        const parsed = parseDeltaInput(text);
        const uom = row[YIELD_UOM_BINDING];
        if (parsed === null) {
          rowErrors.push({ row: record.row, message: `${c.header} 숫자 아님 ${quote(text)}` });
        } else if (formatYieldValue(parsed, uom) !== formatYieldValue(row[c.binding], uom)) {
          rowUpdates.push({
            row,
            binding: c.binding,
            value: parsed === '' ? null : Number(parsed),
          });
        }
      } else {
        const next = text.trim();
        if (next !== toText(row[c.binding]).trim()) {
          rowUpdates.push({ row, binding: c.binding, value: next });
        }
      }
    }

    if (rowErrors.length > 0) errors.push(...rowErrors);
    else {
      updates.push(...rowUpdates);
      matched++;
    }
  }

  return { updates, errors, matched, total: records.length };
};
