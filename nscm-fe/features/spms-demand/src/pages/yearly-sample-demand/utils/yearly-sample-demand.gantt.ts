// ⭐ SDM4010 — 조회 커서(프로젝트 × 빌드 1행) → 공용 GanttGrid 행/막대 (순수함수 — 테스트 대상).

import type { GanttRow, GanttTask } from '../../../components/gantt-chart';
import { toText } from '../../../lib/call-proc';
import { parseAnyDate } from '../../../lib/date';
import { formatThousands } from '../../../lib/number';
import {
  DEFAULT_CHART_COLOR,
  GANTT_BINDING,
  SOP_DATE_BINDING,
} from '../yearly-sample-demand.constants';
import type { GanttCursorRow } from '../yearly-sample-demand.types';

// 행 = 프로젝트(DPJT_KEY) / 막대 = 빌드 (설계서 확인사항 1.1.1: START_DATE~END_DATE, 상단 CHART_NAME, 하단 REQ_QTY+UOM, 색 CHART_COLOR).
//   ⚠ 현 커서에 CHART_NAME / REQ_QTY 가 없다 (procedures.d.ts SDM4010 주석) — 상단은 DPJT_BUILD_TYPE_DISP, 하단은 tbdText.
//   고객사 세로 병합이 되도록 같은 고객의 프로젝트를 붙여 놓는다 (고객 첫 등장 순서 / 고객 안은 SP 순서 = DPJT_KEY).
//   행의 cells = 프로젝트 첫 커서 행 그대로 — 어떤 컬럼을 보일지는 admin SHEET_COLUMNS 메타(GanttGrid staticColumns)가 정한다.
//   시작·종료를 못 읽는 빌드는 막대를 만들지 않는다 (행은 남긴다 — 프로젝트는 보여야 한다).

const toGanttTask = (r: GanttCursorRow, id: string, tbdText: string): GanttTask | null => {
  const start = parseAnyDate(r[GANTT_BINDING.START]);
  const end = parseAnyDate(r[GANTT_BINDING.END]);
  if (!start || !end) return null;
  const label =
    toText(r[GANTT_BINDING.NAME]).trim() || toText(r[GANTT_BINDING.NAME_FALLBACK]).trim();
  const qty = toText(r[GANTT_BINDING.QTY]).trim();
  const subLabel =
    qty === '' ? tbdText : `${formatThousands(qty)} ${toText(r[GANTT_BINDING.UOM]).trim()}`.trim();
  return {
    id,
    start: start.toDate(),
    end: end.toDate(),
    label,
    subLabel,
    color: toText(r[GANTT_BINDING.COLOR]).trim() || DEFAULT_CHART_COLOR,
    tooltip: `${label}\n${start.format('YYYY.MM.DD')} ~ ${end.format('YYYY.MM.DD')}\n${subLabel}`,
  };
};

export const toGanttRows = (rows: GanttCursorRow[], tbdText: string): GanttRow[] => {
  const byKey = new Map<string, GanttRow>();
  for (const r of rows) {
    const key = toText(
      //r[GANTT_BINDING.KEY] +
      r[GANTT_BINDING.WEEK_NAME] +
        r[GANTT_BINDING.DIVISION_ID] +
        r[GANTT_BINDING.END_CUSTOMER_NAME] +
        r[GANTT_BINDING.DPJT_CODE] +
        r[GANTT_BINDING.BIZ_TYPE] +
        r[GANTT_BINDING.SOP_PLANT_ID] +
        r[GANTT_BINDING.SOP_DATE] +
        r[GANTT_BINDING.OPERATION_SEQ]
    );
    const sopDate = parseAnyDate(r[SOP_DATE_BINDING]);
    r.SOP_DATE = toText(sopDate?.format('YYYY.MM.DD'));
    let row = byKey.get(key);
    if (!row) {
      row = { id: key, cells: { ...r }, tasks: [] };
      byKey.set(key, row);
    }
    const task = toGanttTask(r, `${key}:${row.tasks.length}`, tbdText);
    if (task) row.tasks.push(task);
  }

  const byCustomer = new Map<string, GanttRow[]>();
  for (const row of byKey.values()) {
    const customer =
      toText(row.cells[GANTT_BINDING.WEEK_NAME]) +
      toText(row.cells[GANTT_BINDING.DIVISION_ID]) +
      toText(row.cells[GANTT_BINDING.END_CUSTOMER_NAME]) +
      toText(row.cells[GANTT_BINDING.DPJT_CODE]) +
      toText(row.cells[GANTT_BINDING.BIZ_TYPE]) +
      toText(row.cells[GANTT_BINDING.SOP_PLANT_ID]) +
      toText(row.cells[GANTT_BINDING.SOP_DATE]) +
      toText(row.cells[GANTT_BINDING.OPERATION_SEQ]);

    const bucket = byCustomer.get(customer);
    if (bucket) bucket.push(row);
    else byCustomer.set(customer, [row]);
  }
  return [...byCustomer.values()].flat();
};
