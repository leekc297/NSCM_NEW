import {
  HAlign,
  VAlign,
  Workbook,
  WorkbookCell,
  WorkbookColumn,
  WorkbookFill,
  WorkbookFont,
  WorkbookFrozenPane,
  WorkbookRow,
  WorkbookStyle,
  WorkSheet,
} from '@mescius/wijmo.xlsx';

import dayjs from '@foundation/dayjs';
import type { RawFlexGridColumnConfig } from '@foundation/models';

import { toText } from '../../lib/call-proc';
import { toDisplayDate } from '../../lib/date';

import {
  buildNewAxis,
  endBucketIndex,
  groupBuckets,
  isDarkColor,
  splitLanes,
  startBucketIndex,
  normalizeBucket,
  type GanttBucket,
} from './gantt.utils';
import type { GanttRow, GanttTask, GanttLabel } from './GanttGrid';

// ⭐ SPMS 공통 Gantt 엑셀 다운로드 — 공용 GridAction.excelDownload 는 셀 배경 미출력·줄바꿈 없음·칸 폭 64px 라
//   Gantt 가 글자 덩어리로 겹쳐 보인다 (2026-09-28 사용자 리포트). confirm-spec/doeExcel 과 같은 처방으로 wijmo.xlsx
//   Workbook 을 직접 조립한다. 시트 모양 = 화면과 동일:
//   좌측 고정열(admin 메타 표시 컬럼, 연속 같은 값 세로 병합 — 좌측 열 누적 키) + 연/월 2단 헤더(가로 병합) +
//   막대 = 걸치는 칸 가로 병합 + 배경색 + 가운데 3줄 텍스트(라벨 / 시작 ~ 종료 / 하단, 줄바꿈). 겹치는 막대는 줄(lane) 행.
//   같은 줄에서 앞 막대 끝 칸과 뒤 막대 시작 칸이 같으면 뒤 막대는 다음 칸부터 병합하고, 남는 칸이 없으면 앞 막대 셀에 글자를 잇는다.

type ExcelArgs = {
  /** 좌측 고정열 메타 (GanttGrid staticColumns 와 동일 — 표시 컬럼만 쓴다) */
  staticColumns?: RawFlexGridColumnConfig[];
  rows: GanttRow[];
  bucket: string;
  range?: { start: Date; end: Date };
  defaultColor?: string;
  fileName: string;
  ganttLabel: GanttLabel[] | undefined;
};

const HEAD_FILL = '#F2F4F7';
const DEFAULT_COLOR = '#EEEEEE';
const FONT_PX = 12;
/** 칸 폭 (px) — '2026.09.20 ~' 한 줄이 들어가는 폭 */
const BUCKET_WIDTH_PX = 96;
/** 막대 행 높이 (px) — 3줄 + 날짜 줄바꿈 여유 */
const ROW_HEIGHT_PX = 60;
const HEAD_HEIGHT_PX = 22;

const makeStyle = (opts: {
  bold?: boolean;
  fill?: string;
  hAlign?: HAlign;
  wrap?: boolean;
  fontColor?: string;
}): WorkbookStyle => {
  const style = new WorkbookStyle();
  style.font = new WorkbookFont();
  style.font.size = FONT_PX;
  style.font.bold = !!opts.bold;
  if (opts.fontColor) style.font.color = opts.fontColor;
  style.hAlign = opts.hAlign ?? HAlign.Center;
  style.vAlign = VAlign.Center;
  style.wordWrap = !!opts.wrap;
  if (opts.fill) {
    style.fill = new WorkbookFill();
    style.fill.color = opts.fill;
  }
  return style;
};

const headCell = (value: string): WorkbookCell => {
  const cell = new WorkbookCell();
  cell.value = value;
  cell.style = makeStyle({ bold: true, fill: HEAD_FILL, wrap: true });
  return cell;
};

const alignOf = (code?: string): HAlign =>
  code === 'L' ? HAlign.Left : code === 'R' ? HAlign.Right : HAlign.Center;

/** 막대 셀 텍스트 — 라벨 / 시작 ~ 종료 / 하단 (엑셀엔 막대 길이만으론 날짜를 못 읽는다) */
const textOf = (task: GanttTask): string =>
  [task.label, `${toDisplayDate(task.start)} ~ ${toDisplayDate(task.end)}`, task.subLabel ?? '']
    .filter(line => line !== '')
    .join('\n');

/**
 * 좌측 고정열 세로 병합 rowSpan — 화면(CustomMergeManager)과 같은 누적 키: c 열은 0..c 열 값이 모두 같은 연속 행만 병합.
 *   반환[c][r] = r 행이 대표면 병합 행 수, 흡수된 행이면 0. 빈 값은 병합하지 않는다 (화면과 동일).
 */
const mergeSpans = (values: string[][]): number[][] => {
  const rowCount = values.length;
  const colCount = values[0]?.length ?? 0;
  const keys = values.map(row => row.map((_, c) => row.slice(0, c + 1).join('|')));
  return Array.from({ length: colCount }, (_, c) => {
    const spans = new Array<number>(rowCount).fill(0);
    let head = 0;
    for (let r = 0; r < rowCount; r += 1) {
      if (r > 0 && values[r][c] !== '' && keys[r][c] === keys[head][c]) spans[head] += 1;
      else {
        head = r;
        spans[head] = 1;
      }
    }
    return spans;
  });
};

export const downloadGanttExcel = ({
  staticColumns = [],
  rows,
  bucket,
  range,
  defaultColor = DEFAULT_COLOR,
  fileName,
  ganttLabel,
}: ExcelArgs): Promise<void> => {
  const fixed = staticColumns.filter(
    column => column.visible !== false && column.display !== false
  );
  /* 20261014:변경전
  const buckets: GanttBucket[] = buildAxis(
    rows.flatMap(row => row.tasks),
    normalizeBucket(bucket),
    range
  );
  */
  const buckets: GanttBucket[] = buildNewAxis(ganttLabel, normalizeBucket(bucket));
  const groups = groupBuckets(buckets);
  const hasGroupRow = groups.some(group => group.label !== '');
  // 화면과 같은 행 = 프로젝트 × 줄(lane)
  const laneRows = rows.flatMap(row =>
    splitLanes(row.tasks).map(lane => ({ cells: row.cells, tasks: lane }))
  );
  const sheet = new WorkSheet();
  sheet.name = 'Gantt';
  for (const column of fixed) {
    const wbColumn = new WorkbookColumn();
    wbColumn.width = column.colWth || 80;
    sheet.columns.push(wbColumn);
  }
  for (let i = 0; i < buckets.length; i += 1) {
    const wbColumn = new WorkbookColumn();
    wbColumn.width = BUCKET_WIDTH_PX;
    sheet.columns.push(wbColumn);
  }

  // 머리행 — 고정열(그룹 행 있으면 2행 병합) + 그룹 헤더(colSpan) / 칸 헤더. 병합에 흡수된 칸은 자리만 지킨다
  const head1 = new WorkbookRow();
  head1.height = HEAD_HEIGHT_PX;
  for (const column of fixed) {
    const cell = headCell(column.colLblNm ?? column.colNm);
    if (hasGroupRow) cell.rowSpan = 2;
    head1.cells.push(cell);
  }
  if (hasGroupRow) {
    for (const group of groups) {
      const cell = headCell(group.label);
      if (group.span > 1) cell.colSpan = group.span;
      head1.cells.push(cell);
      for (let i = 1; i < group.span; i += 1) head1.cells.push(new WorkbookCell());
    }
    sheet.rows.push(head1);
    const head2 = new WorkbookRow();
    head2.height = HEAD_HEIGHT_PX;
    for (let i = 0; i < fixed.length; i += 1) head2.cells.push(new WorkbookCell());
    for (const b of buckets) head2.cells.push(headCell(b.label));
    sheet.rows.push(head2);
  } else {
    for (const b of buckets) head1.cells.push(headCell(b.label));
    sheet.rows.push(head1);
  }

  const fixedValues = laneRows.map(row => fixed.map(column => toText(row.cells[column.colNm])));
  const spans = mergeSpans(fixedValues);

  laneRows.forEach((row, r) => {
    const wbRow = new WorkbookRow();
    wbRow.height = ROW_HEIGHT_PX;
    fixed.forEach((column, c) => {
      const cell = new WorkbookCell();
      const span = spans[c][r];
      if (span > 0) {
        cell.value = fixedValues[r][c];
        if (span > 1) cell.rowSpan = span;
        cell.style = makeStyle({ hAlign: alignOf(column.horzAlgnCd), wrap: true });
      }
      wbRow.cells.push(cell);
    });

    // 막대 — 걸치는 칸 가로 병합 + 배경색, 시작 칸에 텍스트. 시작순으로 앞 막대와 칸이 겹치면 다음 칸부터
    const cellAt: (WorkbookCell | undefined)[] = buckets.map(() => undefined);
    let lastTo = -1;
    let lastCell: WorkbookCell | undefined;
    for (const task of [...row.tasks].sort((a, b) => a.start.getTime() - b.start.getTime())) {
      let from = startBucketIndex(buckets, task);
      const to = endBucketIndex(buckets, task);
      if (from < 0) continue;
      if (from <= lastTo) from = lastTo + 1;
      if (from > to) {
        if (lastCell) lastCell.value = `${toText(lastCell.value)}\n${textOf(task)}`;
        continue;
      }
      const color = task.color?.trim() || defaultColor;
      const fontColor = isDarkColor(color) ? '#FFFFFF' : undefined;
      const cell = new WorkbookCell();
      cell.value = textOf(task);
      cell.style = makeStyle({ fill: color, wrap: true, fontColor });
      if (to > from) cell.colSpan = to - from + 1;
      cellAt[from] = cell;
      for (let i = from + 1; i <= to; i += 1) {
        const filler = new WorkbookCell();
        filler.style = makeStyle({ fill: color });
        cellAt[i] = filler;
      }
      lastTo = to;
      lastCell = cell;
    }
    buckets.forEach((_, i) => wbRow.cells.push(cellAt[i] ?? new WorkbookCell()));
    sheet.rows.push(wbRow);
  });

  sheet.frozenPane = new WorkbookFrozenPane();
  sheet.frozenPane.rows = hasGroupRow ? 2 : 1;
  sheet.frozenPane.columns = fixed.length;

  const workbook = new Workbook();
  workbook.sheets.push(sheet);

  // ⭐ 저장은 saveAsync 필수 — Workbook.save() 는 JSZip 2.x 전용이라 현재 3.x 환경에서 동작하지 않는다 (doeExcel 과 동일)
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
