import type { FlexGrid } from '@mescius/wijmo.grid';
import { type MutableRefObject, useMemo, useState } from 'react';

import { CRUD_MSG } from '@foundation/constants';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { type EditTracker, GridUtils } from '@foundation/utils';

import type { ProjectInputField } from '../components/modals/ProjectInputModal';
import { EDIT_FLAG, LBL, PROJECT_INPUT_BINDINGS } from '../sales-price-scheme.constants';
import type { SalesPriceSchemeRow, TariffColumn } from '../sales-price-scheme.types';
import { cellOf, recalcRow, showAlert } from '../utils/sales-price-scheme.util';

interface Params {
  gridRef: MutableRefObject<FlexGrid<SalesPriceSchemeRow> | null>;
  editTrackerRef: MutableRefObject<EditTracker<SalesPriceSchemeRow> | undefined>;
  // 칸 라벨 출처 — admin 컬럼 메타 원본(개인화로 숨긴 칸도 라벨은 있어야 한다)
  columnMeta: readonly RawFlexGridColumnConfig[];
  tariffs: readonly TariffColumn[];
}

const sameValue = (a: unknown, b: unknown) =>
  (a === null || a === undefined || a === '' ? null : a) ===
  (b === null || b === undefined || b === '' ? null : b);

// Project Input (설계서 popup-2) — 그리드에서 고른 행의 Project 로 창을 열고, Apply 하면 그리드에 보이는 같은 Project 의
//   모든 행(Model · Sales Site · Incoterms 가 달라도) 입력 칸에 값을 넣는다. EDIT_YN N 행은 빼고, 빈 칸은 바꾸지 않는다.
//   "보이는 행" = 지금 필터를 지난 행(collectionView.items)이다. 넣은 칸은 고친 기록(M)에 남고 저장은 그리드 Save 로 한다.
export const useProjectInput = ({ gridRef, editTrackerRef, columnMeta, tariffs }: Params) => {
  const { t } = useTranslation();
  const [target, setTarget] = useState<{ projectCode: string; projectName: string } | null>(null);

  // 입력 칸 — 순서는 설계서 popup-2 B59 ~ B68, 양극재 관세 칸은 룩업 순서(B69). 라벨은 그리드 머리글과 같은 메타 라벨.
  const fields = useMemo<ProjectInputField[]>(
    () => [
      ...PROJECT_INPUT_BINDINGS.map(binding => ({
        binding,
        label: columnMeta.find(c => c.colNm === binding)?.colLblNm ?? binding,
      })),
      ...tariffs.map(({ binding, label }) => ({ binding, label })),
    ],
    [columnMeta, tariffs]
  );

  // 그리드에서 행을 고르지 않고 누르면 MSG00429 ({0} = [Project]) 알림(설계서 popup-2 B4).
  const open = () => {
    const g = gridRef.current;
    const row = g && g.selection.row >= 0 ? (GridUtils.getRow(g, g.selection.row) as SalesPriceSchemeRow) : undefined;
    const projectCode = cellOf(row, 'PROJECT_CODE');
    if (!projectCode) {
      showAlert(
        t(CRUD_MSG.REQUIRED_FIELD.id, CRUD_MSG.REQUIRED_FIELD.fallback).replace(
          '{0}',
          `[${t(LBL.PROJECT, '_Project')}]`
        )
      );
      return;
    }
    setTarget({ projectCode, projectName: cellOf(row, 'PROJECT_NAME') });
  };

  const apply = (values: Record<string, number | string>) => {
    const g = gridRef.current;
    const tracker = editTrackerRef.current;
    if (!g || !target) return;
    const entries = Object.entries(values);
    if (entries.length === 0) return;
    const visibleRows = (g.collectionView?.items ?? []);
    g.deferUpdate(() => {
      for (const row of visibleRows) {
        if (cellOf(row, 'PROJECT_CODE') !== target.projectCode) continue;
        if (cellOf(row, EDIT_FLAG) !== 'Y') continue;
        let changed = false;
        for (const [binding, value] of entries) {
          const original = row[binding] ?? null;
          if (sameValue(original, value)) continue;
          row[binding] = value;
          tracker?.storeChange(row, binding, original, value);
          changed = true;
        }
        if (changed) recalcRow(row);
      }
    });
    g.invalidate();
  };

  return {
    openProjectInput: open,
    projectInput: {
      open: target !== null,
      close: () => setTarget(null),
      projectCode: target?.projectCode ?? '',
      projectName: target?.projectName ?? '',
      fields,
      onApply: apply,
    },
  };
};
