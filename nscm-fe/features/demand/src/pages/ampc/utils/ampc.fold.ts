import type { FlexGrid } from '@mescius/wijmo.grid';

import { FOLD_BINDING, ROW_TP } from '../ampc.constants';
import type { AmpcRow } from '../ampc.types';

import { cellOf } from './ampc.util';

// AMPC 접기 · 펼치기 — Project 단계 하나(요청 2026-12-14).
//   Project Code 칸의 +/- 단추로 그 Project 의 Model 블록 줄을 숨기거나 보인다. 접으면 서버가 주는 Model 빈 줄
//   (Project 블록, ROW_TP PJT)만 남는다. 처음 열면 접혀 있다(사용자 결정 2026-12-10).
//   종전의 Team · End Customer 단계(대표 줄 합계)는 그 칸 단추를 지우라는 요청으로 없앴다.
//   Expand All = 모든 Project 펼침, Collapse All = 모두 접음.
//   데이터(itemsSource)는 바꾸지 않는다 — 줄 숨김만 바꾸므로 저장 · EditTracker 는 원래 값 그대로다.
//   펼침 상태는 키로 기억해 다시 조회해도 유지한다.

export type FoldState = 'collapsed' | 'expanded';

// Project 블록 키 = PJT 줄의 BLOCK_ID = MDL 줄의 PARENT_BLOCK_ID (Team | End Customer | Project).
const projectKeyOf = (row: AmpcRow) =>
  `${cellOf(row, 'DEPT_ID')}|${cellOf(row, 'END_CUSTOMER')}|${cellOf(row, 'PROJECT_CODE')}`;
const isModelRow = (row: AmpcRow) => cellOf(row, 'ROW_TP') === ROW_TP.MODEL;
const asRow = (row: unknown): AmpcRow | null =>
  row && typeof row === 'object' ? (row as AmpcRow) : null;

export class AmpcFold {
  private readonly expandedProjects = new Set<string>();
  // Project 키 → 그 Project 의 Model 줄 (Model 이 없으면 항목이 없다 = 단추 없음)
  private projectModels = new Map<string, AmpcRow[]>();

  /** 그리드 줄을 다시 묶고 숨김을 적용한다. loadedRows · 단추 클릭 뒤에 부른다. */
  apply(grid: FlexGrid): void {
    const rows = grid.rows;
    this.projectModels = new Map();
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i].dataItem as AmpcRow | undefined;
      if (!row || !isModelRow(row)) continue;
      const models = this.projectModels.get(projectKeyOf(row)) ?? [];
      models.push(row);
      this.projectModels.set(projectKeyOf(row), models);
    }
    rows.beginUpdate();
    try {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i].dataItem as AmpcRow | undefined;
        const want = !row || !isModelRow(row) || this.expandedProjects.has(projectKeyOf(row));
        if (rows[i].visible !== want) rows[i].visible = want;
      }
    } finally {
      rows.endUpdate();
    }
  }

  /** 단추 클릭 — 그 Project 를 접거나 편다. 바뀌었으면 true. */
  toggle(row: unknown, binding: string): boolean {
    const r = asRow(row);
    if (!r || !this.toggleState(r, binding)) return false;
    const key = projectKeyOf(r);
    if (this.expandedProjects.has(key)) this.expandedProjects.delete(key);
    else this.expandedProjects.add(key);
    return true;
  }

  /** 단추 상태 — Project Code 칸이고 그 Project 에 Model 이 있을 때만. 아니면 null. */
  toggleState(row: AmpcRow | undefined, binding: string): FoldState | null {
    if (!row || binding !== FOLD_BINDING) return null;
    if (!this.projectModels.has(projectKeyOf(row))) return null;
    return this.expandedProjects.has(projectKeyOf(row)) ? 'expanded' : 'collapsed';
  }

  /** Expand All — 모든 Project 를 편다(Model 블록까지 전부 보임). */
  expandAll(): void {
    for (const key of this.projectModels.keys()) this.expandedProjects.add(key);
  }

  /** Collapse All — 모든 Project 를 접는다(처음 연 모양). */
  collapseAll(): void {
    this.expandedProjects.clear();
  }

  /** 이 줄의 Project 가 펼쳐져(Model 블록이 보이는) 있는가 — Project 블록 줄 Total 칸 표시 판정에 쓴다. */
  isProjectExpanded(row: unknown): boolean {
    const r = asRow(row);
    if (!r) return false;
    return this.expandedProjects.has(projectKeyOf(r)) && this.projectModels.has(projectKeyOf(r));
  }

  /**
   * 이 줄 아래로 숨은 줄 중 고친 줄이 있는가 — 보이는 줄의 행 머리에 수정 표시(M)를 붙이는 데 쓴다.
   *   접힌 Project 블록 줄이면 그 Project 의 Model 줄을 본다.
   */
  hasHiddenDirty(row: unknown, isDirty: (r: AmpcRow) => boolean): boolean {
    const r = asRow(row);
    if (!r || isModelRow(r) || this.expandedProjects.has(projectKeyOf(r))) return false;
    return (this.projectModels.get(projectKeyOf(r)) ?? []).some(isDirty);
  }
}
