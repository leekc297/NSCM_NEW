import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { applyGridLayout, fetchGridLayout } from '@shared/components';
import { createPersistedStoreWithTab, useSessionStore } from '@shared/stores';

import type { SelectedBuild } from '../sample-status-tree';

import { APPROVAL_SHEETS, type SampleApprovalMenuId } from './sampleApproval.constants';

// ⭐ SDM 샘플 품의 화면 store 팩토리 — SDM2050 / SDM2060 이 같은 상태 축을 쓴다 (화면마다 1회 호출 = 탭별 store 레지스트리 1개).
//   SP filter payload — useTabProcQuery enabled 가드 (store 보관 참조만 전달 — 인라인 객체 금지).
//   SearchArea 가 없다 — Tree 빌드 No. 선택이 process/aprList 필터를 확정하고,
//   [1.] 제목 클릭(또는 [신규품의 작성] = TEMP Key)이 approval 필터를 확정한다.
//   조회 결과 data 는 store 에 저장하지 않는다 (SSOT — 쿼리 캐시).
//   staticColumns = 화면이 넘긴 admin SHEET_COLUMNS 시트명별 메타.
// ⭐ export 필수 — 화면 store(useSample*ApprovalStore)의 타입 선언이 이 이름들을 참조한다 (미export 면 declaration 생성 TS4023)
export type FiltersBySheet = {
  [APPROVAL_SHEETS.TREE]?: ProcRequest<SampleApprovalMenuId, APPROVAL_SHEETS.TREE>;
  [APPROVAL_SHEETS.PROCESS]?: ProcRequest<SampleApprovalMenuId, APPROVAL_SHEETS.PROCESS>;
  [APPROVAL_SHEETS.APR_LIST]?: ProcRequest<SampleApprovalMenuId, APPROVAL_SHEETS.APR_LIST>;
  [APPROVAL_SHEETS.APPROVAL]?: ProcRequest<SampleApprovalMenuId, APPROVAL_SHEETS.APPROVAL>;
  [APPROVAL_SHEETS.CUTOFF]?: ProcRequest<SampleApprovalMenuId, APPROVAL_SHEETS.CUTOFF>;
};

export interface SampleApprovalState {
  filters: FiltersBySheet;
  /** Tree 에서 선택된 빌드 No. — null 이면 우측(Process/목록) 미조회 */
  selected: SelectedBuild | null;
  /** [1.] 에서 고른 품의 Key — null 미선택 / 'TEMP…' 신규품의 작성 / 그 외 기존 품의 */
  aprId: string | null;
  /** [신규품의 작성] 임시 Key ('TEMP' + 32 hex) — [1.] 목록에 '작성중' 행으로 붙는다. 빌드 변경·결재의뢰 작성 완료 시 해제 */
  tempAprId: string | null;
  /** [2.] Cutoff 라디오 값 (ISO_YYYYWW) — 품의 조회·저장 P_CUTOFF_VER_ID. 빌드 변경 시 '' → 화면이 CHECKED 기본값으로 채움 */
  cutoffVerId: string;
  /** 진행 샘플 현황 스위치 (Tree 기본 On — 커서 IN_PROGRESS 필터) */
  inProgressOnly: boolean;
  // admin SHEET_COLUMNS 동적 메타 — 시트별 (컬럼명 배열 하드코딩 금지)
  staticColumns: Partial<Record<string, RawFlexGridColumnConfig[]>>;
}

export interface SampleApprovalAction {
  reset: () => void;
  setTreeFilter: () => void;
  /** Tree 빌드 No. 선택 — process/aprList 필터 확정 + 품의 선택 해제 */
  selectBuild: (selected: SelectedBuild) => void;
  /** Tree 프로젝트 노드 클릭 — 선택 해제 (Tree 필터만 남기고 우측 전부 미조회 = 초기 상태) */
  clearBuild: () => void;
  /** [1.] 제목 클릭 / [신규품의 작성](TEMP Key) — approval 필터 확정 (같은 키라도 새 참조 = 재조회) */
  selectApproval: (aprId: string) => void;
  /** [1.] 제목 클릭 — 라디오를 그 품의의 Cutoff 로 맞추고 approval 조회 */
  selectNewApproval: (aprId: string, cutoffVerId: string) => void;
  /** Cutoff 라디오 변경 — 품의가 선택돼 있으면 그 Cutoff 로 재조회 */
  setCutoffVerId: (cutoffVerId: string) => void;
  setTempAprId: (tempAprId: string | null) => void;
  /** 선택 빌드·품의 기준 재조회 (Process 진행 상태 + 목록 + 품의 상세) */
  refreshSelected: () => void;
  setInProgressOnly: (on: boolean) => void;
  fetchStaticColumns: (sheets: string[]) => Promise<void>;
  refreshInfo: () => void;
}

const initState: SampleApprovalState = {
  filters: {},
  selected: null,
  aprId: null,
  tempAprId: null,
  cutoffVerId: '',
  inProgressOnly: true,
  staticColumns: {},
};

const sesDivisionId = () => useSessionStore.getState().session.div ?? '';

// 선택 빌드 기준 필터 2종(process/aprList) — selectBuild/refreshSelected 공용 (항상 새 참조 = 쿼리 invalidate)
const buildSelectedFilters = (selected: SelectedBuild) => {
  const base = {
    dpjtCode: selected.dpjtCode,
    dpjtBuildNo: selected.dpjtBuildNo,
    sesDivisionId: sesDivisionId(),
  };
  return {
    [APPROVAL_SHEETS.PROCESS]: { ...base },
    [APPROVAL_SHEETS.APR_LIST]: { ...base },
    [APPROVAL_SHEETS.CUTOFF]: { ...base },
  };
};

const buildApprovalFilter = (
  selected: SelectedBuild,
  aprId: string,
  cutoffVerId: string
): ProcRequest<SampleApprovalMenuId, APPROVAL_SHEETS.APPROVAL> => ({
  dpjtCode: selected.dpjtCode,
  dpjtBuildNo: selected.dpjtBuildNo,
  aprId,
  cutoffVerId,
  sesDivisionId: sesDivisionId(),
});

const buildAprLinFilter = (
  selected: SelectedBuild,
  aprId: string
): ProcRequest<SampleApprovalMenuId, APPROVAL_SHEETS.APR_LINE> => ({
  dpjtCode: selected.dpjtCode,
  dpjtBuildNo: selected.dpjtBuildNo,
  aprId,
  sesDivisionId: sesDivisionId(),
});

const buildNotiLineFilter = (
  selected: SelectedBuild,
  aprId: string
): ProcRequest<SampleApprovalMenuId, APPROVAL_SHEETS.NOTI_LINE> => ({
  dpjtCode: selected.dpjtCode,
  dpjtBuildNo: selected.dpjtBuildNo,
  aprId,
  sesDivisionId: sesDivisionId(),
});

export const createSampleApprovalStore = (menuId: SampleApprovalMenuId, storageName: string) =>
  createPersistedStoreWithTab<SampleApprovalState & SampleApprovalAction>(
    (set, get) => ({
      ...initState,
      reset: () => set(initState),
      setTreeFilter: () => {
        set(state => {
          state.filters[APPROVAL_SHEETS.TREE] = { sesDivisionId: sesDivisionId() };
        });
      },
      selectBuild: selected => {
        set(state => {
          state.selected = selected;
          state.aprId = selected.aprId ?? null;
          state.tempAprId = null;
          state.cutoffVerId = '';
          state.filters = {
            [APPROVAL_SHEETS.TREE]: state.filters[APPROVAL_SHEETS.TREE],
            ...buildSelectedFilters(selected),
          };
        });
      },
      clearBuild: () => {
        set(state => {
          state.selected = null;
          state.aprId = null;
          state.tempAprId = null;
          state.cutoffVerId = '';
          state.filters = { [APPROVAL_SHEETS.TREE]: state.filters[APPROVAL_SHEETS.TREE] };
        });
      },
      selectApproval: aprId => {
        const { selected, cutoffVerId } = get();
        if (!selected) return;
        set(state => {
          state.aprId = aprId;
          state.filters[APPROVAL_SHEETS.APPROVAL] = buildApprovalFilter(
            selected,
            aprId,
            cutoffVerId
          );
        });
      },
      selectNewApproval: (aprId, cutoffVerId) => {
        const { selected } = get();
        if (!selected) return;
        set(state => {
          state.aprId = aprId;
          state.cutoffVerId = cutoffVerId;
          state.filters[APPROVAL_SHEETS.APPROVAL] = buildApprovalFilter(
            selected,
            aprId,
            cutoffVerId
          );
        });
      },
      setCutoffVerId: cutoffVerId => {
        const { selected, aprId } = get();
        set(state => {
          state.cutoffVerId = cutoffVerId;
          if (selected && aprId !== null)
            state.filters[APPROVAL_SHEETS.APPROVAL] = buildApprovalFilter(
              selected,
              aprId,
              cutoffVerId
            );
        });
      },
      setTempAprId: tempAprId => {
        set(state => {
          state.tempAprId = tempAprId;
        });
      },
      refreshSelected: () => {
        const { selected, aprId, cutoffVerId } = get();
        if (!selected) return;
        set(state => {
          state.filters = {
            ...state.filters,
            ...buildSelectedFilters(selected),
            ...(aprId !== null
              ? { [APPROVAL_SHEETS.APPROVAL]: buildApprovalFilter(selected, aprId, cutoffVerId) }
              : {}),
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
                // divisionId 미전송 (SDM1010/SDM2030/SDM2040 방식) — 보내면 SP 가 메타 행 DIVISION_ID 와 비교해 0건이 될 수 있다
                apiClient.post<RawFlexGridColumnConfig[]>(`/admin/menu/${menuId}/column`, {
                  sheetNm: sheet,
                }),
                fetchGridLayout({ menuId, sheetName: sheet, columnType: 'C', divisionId }),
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
      refreshInfo: () => {
        const { selected, aprId } = get();
        if (!selected) return;
        set(state => {
          state.filters = {
            ...state.filters,
            ...(aprId !== null
              ? {
                  [APPROVAL_SHEETS.APR_LINE]: buildAprLinFilter(selected, aprId),
                  [APPROVAL_SHEETS.NOTI_LINE]: buildNotiLineFilter(selected, aprId),
                }
              : {}),
          };
        });
      },
    }),
    storageName
  );
