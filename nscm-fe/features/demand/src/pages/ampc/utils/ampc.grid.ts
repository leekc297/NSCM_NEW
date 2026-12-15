import { CellRange, CellType, type FlexGrid, type GridPanel, MergeManager } from '@mescius/wijmo.grid';

import { ensureTopLeftMergeManager } from '@foundation/utils';

import type { AmpcRow } from '../ampc.types';

import { cellOf } from './ampc.util';

// AMPC 그리드 병합 — 설계서 [개요] 컬럼 정의 비고.
//   Team · End Customer · Project Code · Project = "Project 단위로 병합" (Project 블록 + 그 Model 블록 줄).
//   (2026-12-10 Team · End Customer 를 각자 단위로 크게 병합해 봤다가 접기 · 표시가 어지러워져 되돌렸다.)
//   Model · Applied Cell · Energy = "Model 블록 5행 병합" (블록 = BLOCK_ID, Project 블록은 Model 칸 「-」).
//   Measure · 월 칸은 병합하지 않는다.
//   화면에 보이는 행(viewRange) 안에서만 합쳐 스크롤해도 병합 칸의 값이 보인다(GRID-10, 스크롤 때 다시 그린다).

const projectKeyOf = (row: AmpcRow) =>
  `${cellOf(row, 'DEPT_ID')}|${cellOf(row, 'END_CUSTOMER')}|${cellOf(row, 'PROJECT_CODE')}`;

const MERGE_KEY: Record<string, (row: AmpcRow) => string> = {
  DEPT_NAME: projectKeyOf,
  END_CUSTOMER: projectKeyOf,
  PROJECT_CODE: projectKeyOf,
  PROJECT_NAME: projectKeyOf,
  ITEM_ID: row => cellOf(row, 'BLOCK_ID'),
  APL_CEL: row => cellOf(row, 'BLOCK_ID'),
  ENERGY_KWH: row => cellOf(row, 'BLOCK_ID'),
};

export class AmpcMergeManager extends MergeManager {
  getMergedRange(panel: GridPanel, r: number, c: number, _clip = true): CellRange | null {
    if (panel.cellType !== CellType.Cell) return null;
    const keyOf = MERGE_KEY[panel.columns[c]?.binding ?? ''];
    if (!keyOf) return null;
    const rowAt = (i: number) => (panel.rows[i] as unknown as { dataItem?: AmpcRow } | undefined)?.dataItem;
    const current = rowAt(r);
    if (!current) return null;
    const key = keyOf(current);
    const same = (i: number) => {
      const other = rowAt(i);
      return !!other && keyOf(other) === key;
    };
    let top = r;
    let bottom = r;
    while (top > panel.viewRange.row && same(top - 1)) top--;
    while (bottom < panel.viewRange.row2 && same(bottom + 1)) bottom++;
    return top === bottom ? null : new CellRange(top, c, bottom, c);
  }
}

// 화면 병합 관리자를 계속 유지한다.
//   공용 DataGrid 는 mergeManager prop 을 그리드 생성 때 한 번만 건다. 미저장 변경을 버리는 경로
//   (조회 전 확인 → GridAction.discardChanges)와 GridAction.clear 가 병합을 공용 CustomMergeManager 로
//   바꾸므로, 행을 다시 그리거나 레이아웃이 바뀔 때 화면이 건 병합이 아니면 다시 건다(DMF0083 과 같은 방식).
export const keepMergeManager = (grid: FlexGrid, manager: MergeManager): (() => void) => {
  let ours: MergeManager | null = null;
  const reassert = () => {
    if (ours !== null && grid.mergeManager === ours) return;
    grid.mergeManager = manager;
    ensureTopLeftMergeManager(grid);
    ours = grid.mergeManager;
    grid.invalidate();
  };
  reassert();
  grid.loadedRows.addHandler(reassert);
  grid.updatedLayout.addHandler(reassert);
  return () => {
    grid.loadedRows.removeHandler(reassert);
    grid.updatedLayout.removeHandler(reassert);
  };
};
