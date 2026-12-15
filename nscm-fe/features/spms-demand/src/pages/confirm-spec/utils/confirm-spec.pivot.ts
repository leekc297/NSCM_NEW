// SDM2030 DOE 상세 팝업 — flat 셀 커서(P_SDM2030_GET_DOE_SHEET) ↔ 행렬 변환 순수함수.
//   커서 1행 = 행렬 1칸 (ROW_ID × COL_ID). 서식(색/정렬/너비/글자색/굵기)과 병합 지시도 셀에 실려 온다.
//   병합 계약 (설계서 DOE 상세 팝업 1.7/1.8/5.2):
//     COL_MERGE 값이 같으면 가로 병합, ROW_MERGE 값이 같으면 세로 병합, 둘 다 있으면 동시 적용.
//     값은 **병합 시작 Cell 의 "ROW_ID + '_' + COL_ID"** — 저장 시에도 같은 형식으로 되돌려준다.
import { toText } from '../../../lib/call-proc';
import { DOE, DOE_BOLD_ON } from '../confirm-spec.constants';
import type { DoeCellRow } from '../confirm-spec.types';

/** 병합 지시 값 = 병합 시작 셀 키 */
export const mergeKeyOf = (rowId: string, colId: string): string => `${rowId}_${colId}`;

// 행렬 좌표 키 — ROW_ID/COL_ID 에 쓰이지 않는 구분자
const KEY_SEP = '|';
const cellKey = (rowId: string, colId: string): string => `${rowId}${KEY_SEP}${colId}`;

/**
 * 자연 정렬 — ROW_ID 는 '1','2',…,'10' 숫자 문자열이라 사전순이면 1,10,2 로 섞인다.
 *   영문 열 ID(A..Z,AA..)도 사전순이면 A,AA,B 로 섞이므로 엑셀처럼 길이 먼저 본다.
 */
export const naturalCompare = (a: string, b: string): number => {
  const na = Number(a);
  const nb = Number(b);
  if (a.trim() !== '' && b.trim() !== '' && Number.isFinite(na) && Number.isFinite(nb)) {
    return na - nb;
  }
  if (/^[A-Z]+$/.test(a) && /^[A-Z]+$/.test(b) && a.length !== b.length) {
    return a.length - b.length;
  }
  return a < b ? -1 : a > b ? 1 : 0;
};

export interface DoeSpan {
  /** 병합 대표 셀이면 span, 아니면 1 */
  colSpan: number;
  rowSpan: number;
  /** 다른 셀에 흡수돼 그리지 않는 칸 */
  hidden: boolean;
}

export interface DoeMatrix {
  rowIds: string[];
  colIds: string[];
  /** (rowId, colId) → 커서 행 */
  get: (rowId: string, colId: string) => DoeCellRow | undefined;
  /** 열 너비 — 맨 위 행부터 처음 만나는 COL_WIDTH (설계서 1.4.1) */
  widths: Record<string, number>;
  /** (rowId, colId) → 병합 span */
  span: (rowId: string, colId: string) => DoeSpan;
}

const NO_SPAN: DoeSpan = { colSpan: 1, rowSpan: 1, hidden: false };

/** 행렬 인덱스 사각형 (양끝 포함) */
export interface DoeBox {
  r1: number;
  r2: number;
  c1: number;
  c2: number;
}

// 병합 — 지시 값(= 시작 셀 키)별 바운딩 박스. toDoeMatrix(span 계산)와 removeDoeAxes(제거 후 재병합)가 같은 규칙을 본다.
//   COL_MERGE(가로)·ROW_MERGE(세로)를 같은 박스에 합쳐 "동시 적용"(설계서 1.8.1)이 자연히 사각형이 된다.
const mergeBoxesOf = (
  cells: Iterable<DoeCellRow>,
  rowIndex: Map<string, number>,
  colIndex: Map<string, number>
): Map<string, DoeBox> => {
  const boxes = new Map<string, DoeBox>();
  const grow = (key: string, r: number, c: number) => {
    const box = boxes.get(key);
    if (!box) {
      boxes.set(key, { r1: r, r2: r, c1: c, c2: c });
      return;
    }
    box.r1 = Math.min(box.r1, r);
    box.r2 = Math.max(box.r2, r);
    box.c1 = Math.min(box.c1, c);
    box.c2 = Math.max(box.c2, c);
  };
  for (const cell of cells) {
    const r = rowIndex.get(toText(cell[DOE.ROW_ID]));
    const c = colIndex.get(toText(cell[DOE.COL_ID]));
    if (r === undefined || c === undefined) continue;
    for (const marker of [toText(cell[DOE.COL_MERGE]).trim(), toText(cell[DOE.ROW_MERGE]).trim()]) {
      if (!marker) continue;
      grow(marker, r, c);
      // 시작 셀이 지시 값을 안 실었을 수도 있어 마커가 가리키는 좌표도 박스에 넣는다 (그 축이 남아 있을 때만)
      const at = marker.indexOf('_');
      if (at <= 0) continue;
      const ar = rowIndex.get(marker.slice(0, at));
      const ac = colIndex.get(marker.slice(at + 1));
      if (ar !== undefined && ac !== undefined) grow(marker, ar, ac);
    }
  }
  return boxes;
};

/** flat 셀 배열 → 행렬 (행·열 축은 자연 정렬, 병합 span 은 COL_MERGE/ROW_MERGE 로 계산) */
export const toDoeMatrix = (cells: DoeCellRow[]): DoeMatrix => {
  const byKey = new Map<string, DoeCellRow>();
  const rowSet = new Set<string>();
  const colSet = new Set<string>();
  for (const cell of cells) {
    const rowId = toText(cell[DOE.ROW_ID]);
    const colId = toText(cell[DOE.COL_ID]);
    if (!rowId || !colId) continue;
    rowSet.add(rowId);
    colSet.add(colId);
    byKey.set(cellKey(rowId, colId), cell);
  }
  const rowIds = [...rowSet].sort(naturalCompare);
  const colIds = [...colSet].sort(naturalCompare);
  const rowIndex = new Map(rowIds.map((id, i) => [id, i]));
  const colIndex = new Map(colIds.map((id, i) => [id, i]));

  // 열 너비 — 위에서부터 처음 만나는 값 (설계서 1.4.1)
  const widths: Record<string, number> = {};
  for (const colId of colIds) {
    for (const rowId of rowIds) {
      const raw = Number(toText(byKey.get(cellKey(rowId, colId))?.[DOE.COL_WIDTH]));
      if (Number.isFinite(raw) && raw > 0) {
        widths[colId] = raw;
        break;
      }
    }
  }

  // 병합 박스 — 좌상단만 span 을 갖고 나머지는 hidden
  const boxes = mergeBoxesOf(byKey.values(), rowIndex, colIndex);

  const spanByKey = new Map<string, DoeSpan>();
  for (const box of boxes.values()) {
    const colSpan = box.c2 - box.c1 + 1;
    const rowSpan = box.r2 - box.r1 + 1;
    if (colSpan === 1 && rowSpan === 1) continue;
    for (let r = box.r1; r <= box.r2; r++) {
      for (let c = box.c1; c <= box.c2; c++) {
        const key = cellKey(rowIds[r], colIds[c]);
        const anchor = r === box.r1 && c === box.c1;
        spanByKey.set(
          key,
          anchor ? { colSpan, rowSpan, hidden: false } : { ...NO_SPAN, hidden: true }
        );
      }
    }
  }

  return {
    rowIds,
    colIds,
    widths,
    get: (rowId, colId) => byKey.get(cellKey(rowId, colId)),
    span: (rowId, colId) => spanByKey.get(cellKey(rowId, colId)) ?? NO_SPAN,
  };
};

/** 사각형이 병합 박스에 걸치면 그 박스를 통째로 품도록 넓힌다 (엑셀 범위 선택과 같다). 더 안 넓어질 때까지 반복 */
export const expandToMerges = (matrix: DoeMatrix, box: DoeBox): DoeBox => {
  const out = { ...box };
  for (let changed = true; changed; ) {
    changed = false;
    matrix.rowIds.forEach((rowId, r) =>
      matrix.colIds.forEach((colId, c) => {
        const { colSpan, rowSpan } = matrix.span(rowId, colId);
        if (colSpan === 1 && rowSpan === 1) return;
        const r2 = r + rowSpan - 1;
        const c2 = c + colSpan - 1;
        const touches = r <= out.r2 && r2 >= out.r1 && c <= out.c2 && c2 >= out.c1;
        if (!touches || (r >= out.r1 && r2 <= out.r2 && c >= out.c1 && c2 <= out.c2)) return;
        out.r1 = Math.min(out.r1, r);
        out.r2 = Math.max(out.r2, r2);
        out.c1 = Math.min(out.c1, c);
        out.c2 = Math.max(out.c2, c2);
        changed = true;
      })
    );
  }
  return out;
};

/** 셀 서식 → 인라인 style (배경/글자색/정렬/굵기). 값 없는 축은 건드리지 않는다 */
export const toCellStyle = (cell: DoeCellRow | undefined): Record<string, string> => {
  if (!cell) return {};
  const style: Record<string, string> = {};
  const background = toText(cell[DOE.COL_COLOR]).trim();
  if (background) style.backgroundColor = background;
  const color = toText(cell[DOE.FONT_COLOR]).trim();
  if (color) style.color = color;
  const align = toText(cell[DOE.COL_ALIGN]).trim().toLowerCase();
  if (align === 'left' || align === 'right' || align === 'center') style.textAlign = align;
  if (toText(cell[DOE.FONT_BOLD]).trim().toUpperCase() === DOE_BOLD_ON) style.fontWeight = '700';
  return style;
};

/** 빈 셀 — 행추가/열추가로 만드는 칸 (커서와 같은 모양이라 저장 payload 가 그대로 통한다) */
export const emptyDoeCell = (gridId: string, rowId: string, colId: string): DoeCellRow => ({
  GRID_ID: gridId,
  GRID_NAME: '',
  ROW_ID: rowId,
  COL_ID: colId,
  COL_VAL: '',
  COL_COLOR: '',
  COL_ALIGN: '',
  COL_WIDTH: '',
  FONT_COLOR: '',
  FONT_BOLD: '',
  COL_MERGE: '',
  ROW_MERGE: '',
});

/** 다음 행 ID — 축이 전부 숫자면 max+1, 아니면 개수 기반 */
export const nextRowId = (rowIds: string[]): string => {
  const numbers = rowIds.map(Number);
  return rowIds.length > 0 && numbers.every(Number.isFinite)
    ? String(Math.max(...numbers) + 1)
    : String(rowIds.length + 1);
};

/** n 번째(0 기준) 열 ID — A..Z, 이후 AA, AB … (설계서 목업 열 머리 A~G) */
export const colIdAt = (n: number): string => {
  let id = '';
  let rest = n;
  do {
    id = String.fromCharCode(65 + (rest % 26)) + id;
    rest = Math.floor(rest / 26) - 1;
  } while (rest >= 0);
  return id;
};

/** 다음 열 ID — 현재 열 개수 번째 글자 (이미 있으면 뒤에 1) */
export const nextColId = (colIds: string[]): string => {
  const id = colIdAt(colIds.length);
  return colIds.includes(id) ? `${id}1` : id;
};

/** 빈 행렬 — 행 1..rowCount × 열 A..(colCount) 의 신규(CRUD_TYPE 'I') 칸. 첫 등록(커서 0건) 기본 시트 */
export const emptyDoeSheet = (gridId: string, rowCount: number, colCount: number): DoeCellRow[] =>
  Array.from({ length: rowCount }, (_, r) => String(r + 1)).flatMap(rowId =>
    Array.from(
      { length: colCount },
      (_, c) => ({ ...emptyDoeCell(gridId, rowId, colIdAt(c)), CRUD_TYPE: 'I' }) as DoeCellRow
    )
  );

// 축 ID 재부여 — 전부 숫자면 1..n, 전부 영문이면 A..Z,AA.., 그 외(혼재)는 그대로 둔다.
//   (엑셀처럼 빈틈 없이 당긴다. SP 는 ROW_ID/COL_ID 를 숫자로 저장하므로 서버 축은 숫자, FE 열추가 축은 영문일 수 있다)
const renumberAxis = (ids: string[]): Map<string, string> => {
  const numeric = ids.every(id => /^\d+$/.test(id));
  const alpha = !numeric && ids.every(id => /^[A-Z]+$/.test(id));
  return new Map(ids.map((id, i) => [id, numeric ? String(i + 1) : alpha ? colIdAt(i) : id]));
};

/**
 * 행/열 제거 — 지정 축의 칸을 전부 지우고 남은 축 ID 를 다시 매긴다.
 *   축 단위 제거라 걸친 병합은 사각형이 유지된다 → 남은 칸으로 다시 병합하되 지시 값은 남은 칸의 좌상단 키로 다시 심고
 *   (설계서 5.2 — 값 = 병합 시작 셀 "ROW_ID_COL_ID"), 1칸으로 줄어든 병합은 푼다.
 *   저장은 전 행렬 전송(설계서 5.1)이라 초안에서 빠진 칸 = 삭제.
 */
export const removeDoeAxes = (
  cells: DoeCellRow[],
  removed: { rowIds?: string[]; colIds?: string[] }
): DoeCellRow[] => {
  const rows = new Set(removed.rowIds ?? []);
  const cols = new Set(removed.colIds ?? []);
  const kept = cells.filter(
    cell => !rows.has(toText(cell[DOE.ROW_ID])) && !cols.has(toText(cell[DOE.COL_ID]))
  );
  // 남은 축(옛 ID, 자연 정렬) 기준으로 박스를 다시 구한다 — 사라진 축을 가리키는 시작 셀 좌표는 자연히 빠진다
  const { rowIds, colIds } = toDoeMatrix(kept);
  const rowIndex = new Map(rowIds.map((id, i) => [id, i]));
  const colIndex = new Map(colIds.map((id, i) => [id, i]));
  const boxes = mergeBoxesOf(kept, rowIndex, colIndex);
  const rowMap = renumberAxis(rowIds);
  const colMap = renumberAxis(colIds);
  const newRowId = (old: string) => rowMap.get(old) ?? old;
  const newColId = (old: string) => colMap.get(old) ?? old;
  // 옛 지시 값 → 남은 박스의 새 좌상단 키. 그 축으로 더 안 뻗으면 '' (해제)
  const rekey = (marker: string, axis: 'col' | 'row'): string => {
    const box = boxes.get(marker);
    if (!box) return '';
    const spans = axis === 'col' ? box.c2 > box.c1 : box.r2 > box.r1;
    return spans ? mergeKeyOf(newRowId(rowIds[box.r1]), newColId(colIds[box.c1])) : '';
  };
  return kept.map(cell => {
    const colMerge = toText(cell[DOE.COL_MERGE]).trim();
    const rowMerge = toText(cell[DOE.ROW_MERGE]).trim();
    return {
      ...cell,
      ROW_ID: newRowId(toText(cell[DOE.ROW_ID])),
      COL_ID: newColId(toText(cell[DOE.COL_ID])),
      COL_MERGE: colMerge ? rekey(colMerge, 'col') : '',
      ROW_MERGE: rowMerge ? rekey(rowMerge, 'row') : '',
    };
  });
};

/** 행렬 인덱스 한 자리 */
export interface DoePoint {
  r: number;
  c: number;
}

const clampIndex = (value: number, max: number): number => Math.max(0, Math.min(max, value));

/**
 * 키보드 이동 (엑셀 화살표/Tab/Enter/Home/End) — from 이 걸친 병합 박스의 가장자리에서 dr/dc 칸 간 자리의 **병합 대표 칸** 좌표.
 *   edge 면 그 축 끝까지(Ctrl+화살표/Home/End). 행렬 밖은 끝 칸에 멈춘다. dr=dc=0 이면 from 의 대표 칸.
 */
export const stepDoeCell = (
  matrix: DoeMatrix,
  from: DoePoint,
  dr: number,
  dc: number,
  edge = false
): DoePoint => {
  const maxR = matrix.rowIds.length - 1;
  const maxC = matrix.colIds.length - 1;
  const box = expandToMerges(matrix, { r1: from.r, r2: from.r, c1: from.c, c2: from.c });
  const r =
    edge && dr !== 0 ? (dr > 0 ? maxR : 0) : dr > 0 ? box.r2 + dr : dr < 0 ? box.r1 + dr : from.r;
  const c =
    edge && dc !== 0 ? (dc > 0 ? maxC : 0) : dc > 0 ? box.c2 + dc : dc < 0 ? box.c1 + dc : from.c;
  const cr = clampIndex(r, maxR);
  const cc = clampIndex(c, maxC);
  const target = expandToMerges(matrix, { r1: cr, r2: cr, c1: cc, c2: cc });
  return { r: target.r1, c: target.c1 };
};

// 엑셀 TSV 규칙 — 탭/개행/따옴표가 든 값은 "…" 로 감싸고 안의 " 는 "" 로
const quoteTsv = (value: string): string =>
  /[\t\n"]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

/** 사각형 범위 → 클립보드 TSV (엑셀 복사). 병합에 흡수된 칸은 빈 값 */
export const toClipboardText = (matrix: DoeMatrix, box: DoeBox): string =>
  matrix.rowIds
    .slice(box.r1, box.r2 + 1)
    .map(rowId =>
      matrix.colIds
        .slice(box.c1, box.c2 + 1)
        .map(colId => quoteTsv(toText(matrix.get(rowId, colId)?.[DOE.COL_VAL])))
        .join('\t')
    )
    .join('\n');

/** 클립보드 TSV → 2차원 배열 (엑셀 붙여넣기 — 설계서 1.9). "…" 로 감싼 값 안의 탭/개행은 값의 일부, "" 는 " */
export const parseClipboardMatrix = (text: string): string[][] => {
  const source = text.replace(/\r\n?/g, '\n');
  const rows: string[][] = [[]];
  let field = '';
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (source[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = false;
      continue;
    }
    if (ch === '"' && field === '') quoted = true;
    else if (ch === '\t' || ch === '\n') {
      rows[rows.length - 1].push(field);
      field = '';
      if (ch === '\n') rows.push([]);
    } else field += ch;
  }
  rows[rows.length - 1].push(field);
  // 끝 개행(엑셀 복사는 항상 붙는다) 이 만든 빈 마지막 행은 버린다
  const last = rows[rows.length - 1];
  if (rows.length > 1 && last.length === 1 && last[0] === '') rows.pop();
  return rows;
};
