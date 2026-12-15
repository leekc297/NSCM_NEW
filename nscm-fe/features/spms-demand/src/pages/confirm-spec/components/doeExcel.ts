import {
  HAlign,
  Workbook,
  WorkbookCell,
  WorkbookFill,
  WorkbookFont,
  WorkbookRow,
  WorkbookStyle,
  WorkSheet,
} from '@mescius/wijmo.xlsx';

import dayjs from '@foundation/dayjs';

import { toText } from '../../../lib/call-proc';
import { DOE, DOE_BOLD_ON } from '../confirm-spec.constants';
import type { DoeMatrix } from '../utils/confirm-spec.pivot';

// ⭐ DOE 상세 엑셀 다운로드 (설계서 DOE 상세 팝업 4.7).
//   공용 GridAction.excelDownload 는 FlexGrid 를 받는데 이 화면은 Pivot 표(HTML)라 쓸 수 없다.
//   같은 라이브러리(wijmo.xlsx Workbook)로 직접 조립해 서식(배경/글자색/굵기/정렬)과 병합까지 옮긴다.

const H_ALIGN: Record<string, HAlign> = {
  LEFT: HAlign.Left,
  CENTER: HAlign.Center,
  RIGHT: HAlign.Right,
};

// '#RRGGBB' 는 그대로, 값이 없으면 undefined
const toColor = (value: unknown): string | undefined => {
  const text = toText(value).trim();
  return text === '' ? undefined : text;
};

export const downloadDoeExcel = (matrix: DoeMatrix, fileName: string): Promise<void> => {
  const sheet = new WorkSheet();

  // 머리행 (열 ID)
  const header = new WorkbookRow();
  header.cells.push(new WorkbookCell());
  for (const colId of matrix.colIds) {
    const cell = new WorkbookCell();
    cell.value = colId;
    cell.style = new WorkbookStyle();
    cell.style.font = new WorkbookFont();
    cell.style.font.bold = true;
    cell.style.hAlign = HAlign.Center;
    header.cells.push(cell);
  }
  sheet.rows.push(header);

  for (const rowId of matrix.rowIds) {
    const row = new WorkbookRow();
    const head = new WorkbookCell();
    head.value = rowId;
    head.style = new WorkbookStyle();
    head.style.hAlign = HAlign.Center;
    row.cells.push(head);

    for (const colId of matrix.colIds) {
      const cell = new WorkbookCell();
      const span = matrix.span(rowId, colId);
      const source = matrix.get(rowId, colId);
      // 병합에 흡수된 칸은 값 없이 자리만 지킨다 (colSpan/rowSpan 은 대표 셀이 갖는다)
      if (!span.hidden) {
        cell.value = toText(source?.[DOE.COL_VAL]);
        if (span.colSpan > 1) cell.colSpan = span.colSpan;
        if (span.rowSpan > 1) cell.rowSpan = span.rowSpan;
        const style = new WorkbookStyle();
        const background = toColor(source?.[DOE.COL_COLOR]);
        if (background) {
          style.fill = new WorkbookFill();
          style.fill.color = background;
        }
        const fontColor = toColor(source?.[DOE.FONT_COLOR]);
        const bold = toText(source?.[DOE.FONT_BOLD]).trim().toUpperCase() === DOE_BOLD_ON;
        if (fontColor || bold) {
          style.font = new WorkbookFont();
          if (fontColor) style.font.color = fontColor;
          if (bold) style.font.bold = true;
        }
        const align = H_ALIGN[toText(source?.[DOE.COL_ALIGN]).trim().toUpperCase()];
        if (align !== undefined) style.hAlign = align;
        cell.style = style;
      }
      row.cells.push(cell);
    }
    sheet.rows.push(row);
  }

  const workbook = new Workbook();
  workbook.sheets.push(sheet);

  // ⭐ 저장은 saveAsync 필수 — Workbook.save() 는 JSZip 2.x 전용이라 현재 3.x 환경에서 동작하지 않는다
  //   (공용 GridAction.flatExcelDownload 와 같은 처방)
  return new Promise<void>((resolve, reject) => {
    workbook.saveAsync(
      `${fileName}_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`,
      () => resolve(),
      (reason?: unknown) =>
        reject(
          reason instanceof Error
            ? reason
            : new Error(typeof reason === 'string' ? reason : 'xlsx save failed')
        )
    );
  });
};
