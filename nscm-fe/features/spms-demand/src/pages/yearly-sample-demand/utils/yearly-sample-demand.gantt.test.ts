import { describe, expect, it } from 'vitest';

import { DEFAULT_CHART_COLOR } from '../yearly-sample-demand.constants';
import type { GanttCursorRow } from '../yearly-sample-demand.types';

import { toGanttRows } from './yearly-sample-demand.gantt';

const row = (over: Partial<GanttCursorRow>): GanttCursorRow =>
  ({
    DPJT_KEY: 'P1',
    DPJT_CODE: 'D-P1',
    DPJT_SEQ: 1,
    DIVISION_ID: '40',
    END_CUSTOMER: 'FORD',
    END_CUSTOMER_NAME: 'Ford',
    DPJT_NAME: 'V710',
    BIZ_TYPE: 'MOD',
    BIZ_TYPE_NAME: 'Module',
    DPJT_BUILD_TYPE_DISP: 'B1',
    START_DATE: '2026-02-01 00:00:00',
    END_DATE: '2026-02-28 00:00:00',
    UOM: '셀',
    CHART_COLOR: '',
    DPJT_AUTH_TYPE: 'READ',
    ...over,
  }) as GanttCursorRow;

describe('toGanttRows', () => {
  it('같은 DPJT_KEY 는 한 행, 빌드마다 막대', () => {
    const rows = toGanttRows(
      [
        row({}),
        row({ DPJT_BUILD_TYPE_DISP: 'C', START_DATE: '2026-04-01', END_DATE: '2026-04-30' }),
      ],
      'TBD'
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].cells.END_CUSTOMER_NAME).toBe('Ford');
    expect(rows[0].cells.DPJT_NAME).toBe('V710');
    expect(rows[0].cells.BIZ_TYPE_NAME).toBe('Module');
    expect(rows[0].tasks.map(t => t.label)).toEqual(['B1', 'C']);
    expect(rows[0].tasks[1].start).toEqual(new Date('2026-04-01T00:00:00'));
  });

  it('상단 = CHART_NAME 우선, 없으면 DPJT_BUILD_TYPE_DISP / 하단 = 수량 천단위 + UOM, 없으면 TBD / 색 기본값', () => {
    const [r] = toGanttRows(
      [
        row({ CHART_NAME: 'B, C', REQ_QTY: 33000, CHART_COLOR: '#2F6FB2' }),
        row({ DPJT_BUILD_TYPE_DISP: 'D', START_DATE: '2026-05-01', END_DATE: '2026-05-31' }),
      ],
      'TBD'
    );
    expect(r.tasks[0].label).toBe('B, C');
    expect(r.tasks[0].subLabel).toBe('33,000 셀');
    expect(r.tasks[0].color).toBe('#2F6FB2');
    expect(r.tasks[1].label).toBe('D');
    expect(r.tasks[1].subLabel).toBe('TBD');
    expect(r.tasks[1].color).toBe(DEFAULT_CHART_COLOR);
  });

  it('고객별로 붙여 놓는다 (첫 등장 순서) — 세로 병합 전제', () => {
    const rows = toGanttRows(
      [
        row({ DPJT_KEY: 'P1', END_CUSTOMER_NAME: 'Ford', DPJT_NAME: 'V710' }),
        row({ DPJT_KEY: 'P2', END_CUSTOMER_NAME: 'Renault', DPJT_NAME: 'LFP' }),
        row({ DPJT_KEY: 'P3', END_CUSTOMER_NAME: 'Ford', DPJT_NAME: 'FHEV-C' }),
      ],
      'TBD'
    );
    expect(rows.map(r => r.cells.DPJT_NAME)).toEqual(['V710', 'FHEV-C', 'LFP']);
  });

  it('날짜를 못 읽는 빌드는 막대 없이 행만', () => {
    const rows = toGanttRows([row({ START_DATE: '' })], 'TBD');
    expect(rows).toHaveLength(1);
    expect(rows[0].tasks).toEqual([]);
  });

  it('빈 커서 = 빈 배열', () => {
    expect(toGanttRows([], 'TBD')).toEqual([]);
  });
});
