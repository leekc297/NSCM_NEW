import { describe, expect, it } from 'vitest';

import type { PlanRawRow, ResultRawRow, TeamRow } from '../shipment-allo-report.types';

import {
  applyGap,
  buildBaseRows,
  buildPivotMonths,
  fillPivotValues,
  insertSummaryRows,
  mergeMainWithGap,
  sortRowsAsis,
} from './shipment-allo-report.columns';

// 테스트 이슈 #245 재결함 회귀 — AS-IS SCP0055 RefreshGrid/MergeGrid/RefreshGridGAP 빈 칸·정렬 파리티.
const team = (site: string, nick: string, dept: string): TeamRow => ({
  SITE_NAME: site,
  SITE_ID: `${site}_ID`,
  EXTRA_SPEC: '21700',
  NICK_NAME: nick,
  DEPT_ID: dept ? `${dept}_ID` : '',
  DEPT_NAME: dept,
});
const qty = (site: string, nick: string, dept: string, ymd: string, q: number) => ({
  SITE_NAME: site,
  EXTRA_SPEC: '21700',
  NICK_NAME: nick,
  DEPT_ID: `${dept}_ID`,
  DEPT_NAME: dept,
  YYYYMMDD: ymd,
  QTY: q,
});

// 기간 2026-10 ~ 2026-12, 기준월 2026-11 → M_2610(Result) / M_2611_RESULT·PLAN·TOTAL / M_2612(Plan)
const months = buildPivotMonths('202610', '202612', '202611');

describe('SCP0055 빈 칸 규칙', () => {
  it('수량 없는 월 칸은 빈 칸, 소계는 숫자, Main 기준월 Total 은 항상 숫자', () => {
    const rows = fillPivotValues(
      buildBaseRows([team('NJ01', 'A', '팀1')]),
      [qty('NJ01', 'A', '팀1', '20261201', 10)] as PlanRawRow[],
      [] as ResultRawRow[],
      months,
      true
    );
    expect(rows[0].M_2610).toBeUndefined();
    expect(rows[0].M_2611_RESULT).toBeUndefined();
    expect(rows[0].M_2611_PLAN).toBeUndefined();
    expect(rows[0].M_2611_TOTAL).toBe(0);
    expect(rows[0].M_2612).toBe(10);
    expect(rows[0].SUBTOTAL).toBe(10);
  });

  it('Gap 시트는 기준월 Total 칸을 채우지 않는다', () => {
    const rows = fillPivotValues(
      buildBaseRows([team('NJ01', 'A', '팀1')]),
      [qty('NJ01', 'A', '팀1', '20261101', 5)] as PlanRawRow[],
      [] as ResultRawRow[],
      months,
      false
    );
    expect(rows[0].M_2611_PLAN).toBe(5);
    expect(rows[0].M_2611_TOTAL).toBeUndefined();
  });

  it('Gap 전용 행은 키만 Main 에 들어가고 월·소계는 빈 칸, GAP = -Gap소계, 요약에 Gap 수량이 섞이지 않는다', () => {
    const main = fillPivotValues(
      buildBaseRows([team('NJ01', 'A', '팀1')]),
      [qty('NJ01', 'A', '팀1', '20261201', 100)] as PlanRawRow[],
      [],
      months,
      true
    );
    const gap = fillPivotValues(
      buildBaseRows([team('NJ01', 'A', '팀1'), team('NJ01', 'A', '팀2')]),
      [qty('NJ01', 'A', '팀1', '20261201', 90), qty('NJ01', 'A', '팀2', '20261101', 650)] as PlanRawRow[],
      [],
      months,
      false
    );
    const merged = mergeMainWithGap(main, gap, months);
    const inserted = merged.find(r => r.TEAM_NAME === '팀2');
    expect(inserted?.M_2611_PLAN).toBeUndefined();
    expect(inserted?.SUBTOTAL).toBeUndefined();
    expect(inserted?.M_2611_TOTAL).toBe(0);

    const withGap = applyGap(merged, gap);
    expect(withGap.find(r => r.TEAM_NAME === '팀1')?.GAP).toBe(10);
    expect(withGap.find(r => r.TEAM_NAME === '팀2')?.GAP).toBe(-650);

    const summary = insertSummaryRows(withGap, months, true).find(r => r.IS_SUMMARY);
    expect(summary?.M_2611_PLAN).toBe(0);
    expect(summary?.SUBTOTAL).toBe(100);
    expect(summary?.GAP).toBe(-640);
  });

  it('Gap 시트에 같은 키 행이 없으면 GAP 은 빈 칸, 요약 GAP 합산에서는 0', () => {
    const main = fillPivotValues(
      buildBaseRows([team('NJ01', 'A', '팀1')]),
      [qty('NJ01', 'A', '팀1', '20261201', 100)] as PlanRawRow[],
      [],
      months,
      true
    );
    const withGap = applyGap(mergeMainWithGap(main, [], months), []);
    expect(withGap[0].GAP).toBeUndefined();
    const summary = insertSummaryRows(withGap, months, true).find(r => r.IS_SUMMARY);
    expect(summary?.GAP).toBe(0);
  });
});

describe('SCP0055 AS-IS 정렬', () => {
  it('영문이 한글보다 앞, 빈 팀명은 그룹 맨 뒤', () => {
    const rows = sortRowsAsis(
      buildBaseRows([
        team('NJ01', 'H15', ''),
        team('NJ01', 'H15', '소형.마케팅.FT.FT1팀'),
        team('NJ01', 'H15', '소형.PM.PM1팀'),
        team('NJ01', 'H15', 'ITM_KR_VN'),
        team('NJ01', 'H15', 'DONGHWAES_KR'),
      ])
    );
    expect(rows.map(r => r.TEAM_NAME)).toEqual([
      'DONGHWAES_KR',
      'ITM_KR_VN',
      '소형.PM.PM1팀',
      '소형.마케팅.FT.FT1팀',
      '',
    ]);
  });
});
