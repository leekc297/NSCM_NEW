import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { applyGridLayout, fetchGridLayout } from '@shared/components';
import { createPersistedStoreWithTab, useSessionStore } from '@shared/stores';

import type { SelectedBuild } from '../../components/sample-status-tree';

import { type ColumnSheet, MENU_ID, SHEETS } from './confirm-qty.constants';
import type { SelectedQty } from './confirm-qty.types';

// SP filter payload — useTabProcQuery enabled 가드 (store 보관 참조만 전달 — 인라인 객체 금지).
//   이 화면은 SearchArea 가 없다 — Tree 빌드 No. 선택이 process/build/demand 필터를 확정하고,
//   build 커서가 내려준 DPJT_KEY 로 qty 필터를 확정한다 (Tree 에는 DPJT_KEY 가 없다).
//   조회 결과 data 는 store 에 저장하지 않는다 (SSOT — 쿼리 캐시).
type FiltersBySheet = {
  [SHEETS.TREE]?: ProcRequest<MENU_ID, SHEETS.TREE>;
  [SHEETS.PROCESS]?: ProcRequest<MENU_ID, SHEETS.PROCESS>;
  [SHEETS.BUILD]?: ProcRequest<MENU_ID, SHEETS.BUILD>;
  [SHEETS.DEMAND]?: ProcRequest<MENU_ID, SHEETS.DEMAND>;
  [SHEETS.QTY]?: ProcRequest<MENU_ID, SHEETS.QTY>;
};

type ColumnSheetName = ColumnSheet;

interface State {
  filters: FiltersBySheet;
  /** Tree 에서 선택된 빌드 No. — null 이면 우측(Process/패널) 미조회 */
  selected: SelectedBuild | null;
  /** 우측 [2.] 조회 키 — build 커서 도착 후 확정. null 이면 [2.] 미조회 */
  qtyKey: SelectedQty | null;
  /** 진행 샘플 현황 스위치 (Tree 기본 On — 커서 IN_PROGRESS 필터) */
  inProgressOnly: boolean;
  // admin SHEET_COLUMNS 동적 메타 — 시트별 (컬럼명 배열 하드코딩 금지)
  staticColumns: Partial<Record<ColumnSheetName, RawFlexGridColumnConfig[]>>;
}

interface Action {
  reset: () => void;
  setTreeFilter: () => void;
  /** Tree 빌드 No. 선택 — process/build/demand 필터 확정 + qty 키·필터 해제 */
  selectBuild: (selected: SelectedBuild) => void;
  /** Tree 프로젝트 노드 클릭 — 선택 해제 (Tree 필터만 남기고 우측 전부 미조회 = 초기 상태) */
  clearBuild: () => void;
  /** build 커서의 DPJT_KEY 로 qty 필터 확정 (같은 키면 무시) */
  setQtyKey: (key: SelectedQty) => void;
  /** 선택 빌드 기준 재조회 (Process 진행 상태 + 좌측 그리드 + 진척률 + 우측 생산량) */
  refreshSelected: () => void;
  setInProgressOnly: (on: boolean) => void;
  fetchStaticColumns: (sheets: ColumnSheetName[]) => Promise<void>;
}

const initState: State = {
  filters: {},
  selected: null,
  qtyKey: null,
  inProgressOnly: true,
  staticColumns: {},
};

const sesDivisionId = () => useSessionStore.getState().session.div ?? '';

export const isSameQtyKey = (
  a: SelectedQty | null | undefined,
  b: SelectedQty | null | undefined
): boolean => a?.dpjtKey === b?.dpjtKey && a?.dpjtBuildNo === b?.dpjtBuildNo;

// 선택 빌드 기준 필터 3종(process/build/demand) — selectBuild/refreshSelected 공용 (항상 새 참조 = 쿼리 invalidate)
const buildSelectedFilters = (selected: SelectedBuild) => {
  const base = {
    dpjtCode: selected.dpjtCode,
    dpjtBuildNo: selected.dpjtBuildNo,
    sesDivisionId: sesDivisionId(),
  };
  return {
    [SHEETS.PROCESS]: { ...base },
    [SHEETS.BUILD]: { ...base },
    [SHEETS.DEMAND]: { ...base },
  };
};

const buildQtyFilter = (key: SelectedQty): ProcRequest<MENU_ID, SHEETS.QTY> => ({
  dpjtKey: key.dpjtKey,
  dpjtBuildNo: key.dpjtBuildNo,
  sesDivisionId: sesDivisionId(),
});

export const useConfirmQtyStore = createPersistedStoreWithTab<State & Action>(
  (set, get) => ({
    ...initState,
    reset: () => set(initState),
    setTreeFilter: () => {
      set(state => {
        state.filters[SHEETS.TREE] = { sesDivisionId: sesDivisionId() };
      });
    },
    selectBuild: selected => {
      set(state => {
        state.selected = selected;
        state.qtyKey = null;
        state.filters = {
          [SHEETS.TREE]: state.filters[SHEETS.TREE],
          ...buildSelectedFilters(selected),
        };
      });
    },
    clearBuild: () => {
      set(state => {
        state.selected = null;
        state.qtyKey = null;
        state.filters = { [SHEETS.TREE]: state.filters[SHEETS.TREE] };
      });
    },
    setQtyKey: key => {
      const { qtyKey, filters } = get();
      if (isSameQtyKey(qtyKey, key) && filters[SHEETS.QTY]) return;
      set(state => {
        state.qtyKey = key;
        state.filters[SHEETS.QTY] = buildQtyFilter(key);
      });
    },
    refreshSelected: () => {
      const { selected, qtyKey } = get();
      if (!selected) return;
      set(state => {
        state.filters = {
          ...state.filters,
          ...buildSelectedFilters(selected),
          ...(qtyKey ? { [SHEETS.QTY]: buildQtyFilter(qtyKey) } : {}),
        };
      });
    },
    setInProgressOnly: on => {
      set(state => {
        state.inProgressOnly = on;
      });
    },
    // ⭐ Column 동적 fetch (SHEET_COLUMNS — 시트별. 하드코딩 fallback 금지)
    fetchStaticColumns: async sheets => {
      const divisionId = sesDivisionId();
      await Promise.all(
        sheets.map(async sheet => {
          try {
            const [result, layout] = await Promise.all([
              // divisionId 미전송 (SDM1010/SDM2030 방식) — 보내면 SP 가 메타 행 DIVISION_ID 와 비교해 0건이 될 수 있다
              apiClient.post<RawFlexGridColumnConfig[]>(`/admin/menu/${MENU_ID}/column`, {
                sheetNm: sheet,
              }),
              fetchGridLayout({ menuId: MENU_ID, sheetName: sheet, columnType: 'C', divisionId }),
            ]);
            set(state => {
              state.staticColumns[sheet] = applyGridLayout(result.data.result ?? [], layout);
            });
          } catch {
            // BE 메타 미응답 시 silent — 기존 배열 유지 (console 금지 룰)
          }
        })
      );
    },
  }),
  'confirm-qty'
);
