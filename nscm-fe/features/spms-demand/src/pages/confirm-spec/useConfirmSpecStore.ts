import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { applyGridLayout, fetchGridLayout } from '@shared/components';
import { createPersistedStoreWithTab, useSessionStore } from '@shared/stores';

import type { SelectedBuild } from '../../components/sample-status-tree';

import { type ColumnSheet, MENU_ID, SHEETS } from './confirm-spec.constants';
import type { SelectedDemand } from './confirm-spec.types';

// SP filter payload — useTabProcQuery enabled 가드 (store 보관 참조만 전달 — 인라인 객체 금지).
//   이 화면은 SearchArea 가 없다 — Tree 빌드 No. 선택이 process/demand/doeflag 필터를,
//   좌측 수요행의 생산코드 클릭이 spec 필터를 확정한다. DOE 팝업(doe)은 팝업을 열 때만 조회한다.
//   조회 결과 data 는 store 에 저장하지 않는다 (SSOT — 쿼리 캐시).
type FiltersBySheet = {
  [SHEETS.TREE]?: ProcRequest<MENU_ID, SHEETS.TREE>;
  [SHEETS.PROCESS]?: ProcRequest<MENU_ID, SHEETS.PROCESS>;
  [SHEETS.BUILD]?: ProcRequest<MENU_ID, SHEETS.BUILD>;
  [SHEETS.DEMAND]?: ProcRequest<MENU_ID, SHEETS.DEMAND>;
  [SHEETS.DOEFLAG]?: ProcRequest<MENU_ID, SHEETS.DOEFLAG>;
  [SHEETS.SPEC]?: ProcRequest<MENU_ID, SHEETS.SPEC>;
  [SHEETS.DOE]?: ProcRequest<MENU_ID, SHEETS.DOE>;
};

type ColumnSheetName = ColumnSheet;

interface State {
  filters: FiltersBySheet;
  /** Tree 에서 선택된 빌드 No. — null 이면 우측(Process/패널) 미조회 */
  selected: SelectedBuild | null;
  /** 좌측 그리드에서 선택된 수요행 — null 이면 [3.] 미조회 */
  selectedDemand: SelectedDemand | null;
  /** 진행 샘플 현황 스위치 (Tree 기본 On — 커서 IN_PROGRESS 필터) */
  inProgressOnly: boolean;
  // admin SHEET_COLUMNS 동적 메타 — 시트별 (컬럼명 배열 하드코딩 금지)
  staticColumns: Partial<Record<ColumnSheetName, RawFlexGridColumnConfig[]>>;
}

interface Action {
  reset: () => void;
  setTreeFilter: () => void;
  /** Tree 빌드 No. 선택 — process/demand/doeflag 필터 확정 + 수요행 선택·spec 필터 해제 */
  selectBuild: (selected: SelectedBuild) => void;
  /** Tree 프로젝트 노드 클릭 — 선택 해제 (Tree 필터만 남기고 우측 전부 미조회 = 초기 상태) */
  clearBuild: () => void;
  /** 좌측 수요행(생산코드) 선택 — spec 필터 확정 */
  selectDemand: (demand: SelectedDemand | null) => void;
  /** 선택 빌드 기준 재조회 (Process 진행 상태 + 좌측 그리드 + 진척률) */
  refreshSelected: () => void;
  /** [3.] 만 재조회 */
  refreshSpec: () => void;
  /** DOE 상세 팝업 조회 필터 확정/해제 (팝업 열림 동안만 유지) */
  setDoeFilter: (on: boolean) => void;
  setInProgressOnly: (on: boolean) => void;
  fetchStaticColumns: (sheets: ColumnSheetName[]) => Promise<void>;
}

const initState: State = {
  filters: {},
  selected: null,
  selectedDemand: null,
  inProgressOnly: true,
  staticColumns: {},
};

const sesDivisionId = () => useSessionStore.getState().session.div ?? '';

export const isSameDemand = (
  a: SelectedDemand | null | undefined,
  b: SelectedDemand | null | undefined
): boolean =>
  a?.dpjtKey === b?.dpjtKey && a?.dpjtBuildNo === b?.dpjtBuildNo && a?.dpjtMgmtNo === b?.dpjtMgmtNo;

// 선택 빌드 기준 필터 4종(process/build/demand/doeflag) — selectBuild/refreshSelected 공용 (항상 새 참조 = 쿼리 invalidate)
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
    [SHEETS.DOEFLAG]: { ...base },
  };
};

const buildSpecFilter = (demand: SelectedDemand): ProcRequest<MENU_ID, SHEETS.SPEC> => ({
  dpjtKey: demand.dpjtKey,
  dpjtBuildNo: demand.dpjtBuildNo,
  dpjtMgmtNo: demand.dpjtMgmtNo,
  sesDivisionId: sesDivisionId(),
});

export const useConfirmSpecStore = createPersistedStoreWithTab<State & Action>(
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
        state.selectedDemand = null;
        state.filters = {
          [SHEETS.TREE]: state.filters[SHEETS.TREE],
          ...buildSelectedFilters(selected),
        };
      });
    },
    clearBuild: () => {
      set(state => {
        state.selected = null;
        state.selectedDemand = null;
        state.filters = { [SHEETS.TREE]: state.filters[SHEETS.TREE] };
      });
    },
    selectDemand: demand => {
      const { selectedDemand } = get();
      if (isSameDemand(selectedDemand, demand)) return;
      set(state => {
        state.selectedDemand = demand;
        if (demand) state.filters[SHEETS.SPEC] = buildSpecFilter(demand);
        else delete state.filters[SHEETS.SPEC];
      });
    },
    refreshSelected: () => {
      const { selected, selectedDemand } = get();
      if (!selected) return;
      set(state => {
        state.filters = {
          ...state.filters,
          ...buildSelectedFilters(selected),
          ...(selectedDemand ? { [SHEETS.SPEC]: buildSpecFilter(selectedDemand) } : {}),
        };
      });
    },
    refreshSpec: () => {
      const { selectedDemand } = get();
      if (!selectedDemand) return;
      set(state => {
        state.filters[SHEETS.SPEC] = buildSpecFilter(selectedDemand);
      });
    },
    setDoeFilter: on => {
      const { selected } = get();
      set(state => {
        if (on && selected) {
          state.filters[SHEETS.DOE] = {
            dpjtCode: selected.dpjtCode,
            dpjtBuildNo: selected.dpjtBuildNo,
            sesDivisionId: sesDivisionId(),
          };
        } else {
          delete state.filters[SHEETS.DOE];
        }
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
              // divisionId 미전송 (SDM1010 방식) — SDM2030 메타는 DIVISION_ID 없이 등록. 보내면 SP 가 사업부 비교로 0건 (2026-09-10)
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
  'confirm-spec'
);
