import { describe, expect, it } from 'vitest';

import type { DoeCellRow } from '../confirm-spec.types';

import {
  emptyDoeCell,
  mergeKeyOf,
  naturalCompare,
  nextColId,
  nextRowId,
  parseClipboardMatrix,
  toCellStyle,
  toDoeMatrix,
} from './confirm-spec.pivot';

const cell = (rowId: string, colId: string, patch: Partial<DoeCellRow> = {}): DoeCellRow => ({
  ...emptyDoeCell('26VW01-A1-N1', rowId, colId),
  COL_VAL: `${rowId}${colId}`,
  ...patch,
});

describe('toDoeMatrix', () => {
  it('행·열 축을 자연 정렬한다 (1,2,10 — 사전순 1,10,2 아님)', () => {
    const matrix = toDoeMatrix([cell('10', 'A'), cell('2', 'B'), cell('1', 'A')]);
    expect(matrix.rowIds).toEqual(['1', '2', '10']);
    expect(matrix.colIds).toEqual(['A', 'B']);
    expect(matrix.get('2', 'B')?.COL_VAL).toBe('2B');
  });

  it('COL_WIDTH 는 맨 위 행부터 처음 만나는 값을 쓴다 (설계서 1.4.1)', () => {
    const matrix = toDoeMatrix([
      cell('1', 'A', { COL_WIDTH: '' }),
      cell('2', 'A', { COL_WIDTH: '150' }),
      cell('3', 'A', { COL_WIDTH: '999' }),
    ]);
    expect(matrix.widths.A).toBe(150);
  });

  it('COL_MERGE 가 같으면 가로 병합, 나머지 칸은 hidden', () => {
    const key = mergeKeyOf('1', 'A');
    const matrix = toDoeMatrix([
      cell('1', 'A', { COL_MERGE: key }),
      cell('1', 'B', { COL_MERGE: key }),
      cell('1', 'C'),
    ]);
    expect(matrix.span('1', 'A')).toEqual({ colSpan: 2, rowSpan: 1, hidden: false });
    expect(matrix.span('1', 'B').hidden).toBe(true);
    expect(matrix.span('1', 'C')).toEqual({ colSpan: 1, rowSpan: 1, hidden: false });
  });

  it('ROW_MERGE 가 같으면 세로 병합', () => {
    const key = mergeKeyOf('1', 'A');
    const matrix = toDoeMatrix([
      cell('1', 'A', { ROW_MERGE: key }),
      cell('2', 'A', { ROW_MERGE: key }),
    ]);
    expect(matrix.span('1', 'A')).toEqual({ colSpan: 1, rowSpan: 2, hidden: false });
    expect(matrix.span('2', 'A').hidden).toBe(true);
  });

  it('COL_MERGE·ROW_MERGE 동시 적용은 사각형이 된다 (설계서 1.8.1)', () => {
    const key = mergeKeyOf('1', 'A');
    const matrix = toDoeMatrix([
      cell('1', 'A', { COL_MERGE: key, ROW_MERGE: key }),
      cell('1', 'B', { COL_MERGE: key }),
      cell('2', 'A', { ROW_MERGE: key }),
      cell('2', 'B'),
    ]);
    expect(matrix.span('1', 'A')).toEqual({ colSpan: 2, rowSpan: 2, hidden: false });
    expect(matrix.span('2', 'B').hidden).toBe(true);
  });
});

describe('toCellStyle', () => {
  it('값이 있는 서식만 style 로 낸다', () => {
    expect(toCellStyle(cell('1', 'A', { COL_COLOR: '#DDEBF7', COL_ALIGN: 'RIGHT' }))).toEqual({
      backgroundColor: '#DDEBF7',
      textAlign: 'right',
    });
    expect(toCellStyle(cell('1', 'A', { FONT_BOLD: 'Y', FONT_COLOR: '#FF0000' }))).toEqual({
      color: '#FF0000',
      fontWeight: '700',
    });
    expect(toCellStyle(cell('1', 'A'))).toEqual({});
  });
});

describe('행/열 추가 ID', () => {
  it('숫자 축이면 max+1', () => {
    expect(nextRowId(['1', '2', '10'])).toBe('11');
    expect(nextRowId([])).toBe('1');
  });
  it('열은 A..Z 다음 AA', () => {
    expect(nextColId([])).toBe('A');
    expect(nextColId(['A', 'B'])).toBe('C');
    expect(nextColId(Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)))).toBe('AA');
  });
});

describe('parseClipboardMatrix', () => {
  it('TSV 를 행렬로 자른다 (끝 개행 무시)', () => {
    expect(parseClipboardMatrix('a\tb\r\nc\td\r\n')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });
});

describe('naturalCompare', () => {
  it('숫자 문자열은 값으로, 그 외는 사전순', () => {
    expect(['10', '2', '1'].sort(naturalCompare)).toEqual(['1', '2', '10']);
    expect(['C', 'A', 'B'].sort(naturalCompare)).toEqual(['A', 'B', 'C']);
  });
});
