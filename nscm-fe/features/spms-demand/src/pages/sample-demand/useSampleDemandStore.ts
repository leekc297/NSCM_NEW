import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { applyGridLayout, fetchGridLayout } from '@shared/components';
import { createPersistedStoreWithTab } from '@shared/stores';

import { toText } from '../../lib/call-proc';
import { ymdToDash } from '../../lib/date';
import { toMultiParam } from '../../lib/search';

import { type ColumnSheet, MENU_ID, SHEETS } from './sample-demand.constants';
import type { SearchCondition, SearchOld } from './sample-demand.types';
import { defaultReqDates } from './utils/sample-demand.validate';

// SP filter payload — useTabProcQuery enabled 가드 (store 보관 참조만 전달 — 인라인 객체 금지)
type FiltersBySheet = {
  [SHEETS.DEMAND]?: ProcRequest<MENU_ID, SHEETS.DEMAND>;
  [SHEETS.OLD_DEMAND]?: ProcRequest<MENU_ID, SHEETS.OLD_DEMAND>;
};

type ColumnSheetName = ColumnSheet;

interface State {
  initialized: boolean;
  filters: FiltersBySheet;
  searchCondition: SearchCondition;
  /** SearchArea 열림/닫힘 (MainTitle 우측 토글) */
  openSearchArea: boolean;
  searchOld: SearchOld;
  /** admin SHEET_COLUMNS 메타 (sdm4020/sql/03 — 시트 'Sample Demand'. 하드코딩 금지) */
  staticColumns: Partial<Record<ColumnSheetName, RawFlexGridColumnConfig[]>>;
  columnSettingOpen: boolean;
}

interface Action {
  fetchStaticColumns: (sheets: ColumnSheetName[]) => Promise<void>;
  reset: () => void;
  /** Search — 현재 조회조건을 demand filter 로 확정한다 (재조회 = 이 함수만. refetch 직접 호출 금지) */
  setFilter: () => void;
  clearFilters: () => void;
  setSearchCondition: (p: Partial<SearchCondition>) => void;
  setOpenSearchArea: (open?: boolean) => void;
  setColumnSettingOpen: (open: boolean) => void;
  setSearchOld: (p: Partial<SearchOld>) => void;
  clearSearchOld: () => void;
  /** 저장된 조회조건(F6 My Options) 복원 — 탭 최초 1회 */
  restoreSearchCondition: () => Promise<void>;
}

// 기본 조회조건 (설계서 개요 F열) — Division 은 MyDivision 첫 값 자동 보정(페이지 레벨) / 고객·Plant = 'ALL' /
//   Cut-Off 주차 = 최상단(첫 값 — 폼이 옵션 도착 후 보정, 빈 값은 'ALL' 로 전달) / 기간 2종 = Y-1 ~ Today / Version 스위치 2종 'Y'
const initSearch: SearchCondition = {
  divisionId: '',
  endCustomers: 'ALL',
  nickName: '',
  cutoffWeeks: '',
  plantIds: 'ALL',
  modelCode: '',
  prdReqDateFr: '',
  prdReqDateTo: '',
};

const initSearchOld: SearchOld = {
  cutoffVerId: '',
  dpjtKey: '',
  dpjtBuildNo: '',
};

const MULTI_KEYS: (keyof SearchCondition)[] = ['endCustomers', 'cutoffWeeks', 'plantIds'];

const resetSearch = (): SearchCondition => {
  const { fr, to } = defaultReqDates();
  return { ...initSearch, prdReqDateFr: '', prdReqDateTo: '' };
};

const toYn = (value: string): string => (value === 'N' ? 'N' : 'Y');

const initState: State = {
  initialized: false,
  filters: {},
  searchCondition: resetSearch(),
  openSearchArea: true,
  searchOld: initSearchOld,
  staticColumns: {},
  columnSettingOpen: false,
};

export const useSampleDemandStore = createPersistedStoreWithTab<State & Action>(
  (set, get) => ({
    ...initState,
    reset: () =>
      set(state => {
        state.filters = {};
        state.searchCondition = resetSearch();
        state.openSearchArea = true;
        state.columnSettingOpen = false;
      }),
    setSearchOld: p =>
      set(state => {
        state.filters[SHEETS.OLD_DEMAND] = { ...initSearchOld, ...p };
      }),
    clearSearchOld: () => {
      set(state => {
        state.filters[SHEETS.OLD_DEMAND] = undefined;
      });
    },
    // 키명 = PROC_M COL_NM (sesUserId 는 BE 세션 자동주입, payload 미포함)
    setSearchCondition: p =>
      set(state => {
        state.searchCondition = { ...state.searchCondition, ...p };
      }),
    // 키명 = PROC_M COL_NM (sesUserId 는 BE 세션 자동주입, payload 미포함)
    setFilter: () => {
      set(state => {
        const c: SearchCondition = { ...initSearch, ...state.searchCondition };
        // 멀티 3종 = 콤마 연결 or 'ALL' 무필터 센티널 (SP UF_FX_STRING_SPLIT 테이블화) /
        //   기간 = 'YYYY-MM-DD' (SP TO_DATE(SUBSTR(p,1,10),'YYYY-MM-DD') — 필수라 항상 전달)
        state.filters[SHEETS.DEMAND] = {
          divisionId: c.divisionId,
          endCustomer: toMultiParam(c.endCustomers),
          nickName: c.nickName.trim(),
          cutoffWeek: toMultiParam(c.cutoffWeeks),
          plantId: toMultiParam(c.plantIds),
          modelCode: c.modelCode.trim(),
          prdReqDateFr: ymdToDash(c.prdReqDateFr),
          prdReqDateTo: ymdToDash(c.prdReqDateTo),
        };
      });
    },
    clearFilters: () =>
      set(state => {
        state.filters = {};
      }),
    setOpenSearchArea: open =>
      set(state => {
        state.openSearchArea = open ?? !state.openSearchArea;
      }),
    setColumnSettingOpen: open =>
      set(state => {
        state.columnSettingOpen = open;
      }),
    // ⭐ 컬럼 메타 fetch (SHEET_COLUMNS — 조회조건 Division 기준 + 저장 레이아웃 적용. SDM4010 store 동형)
    fetchStaticColumns: async sheets => {
      const divisionId = get().searchCondition.divisionId;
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
    // 저장된 조회조건 복원 (SubTitle F6 저장분 — SDM4010 과 같은 계약)
    restoreSearchCondition: async () => {
      if (get().initialized) return;
      try {
        const response = await apiClient.get<
          { paramNm: keyof SearchCondition; paramCtn: string }[]
        >(`/admin/menu/${MENU_ID}/search-conditions`);
        const restored = (response.data.result ?? []).reduce(
          (acc, { paramNm, paramCtn }) => {
            if (!(paramNm in initSearch)) return acc;
            acc[paramNm] = MULTI_KEYS.includes(paramNm)
              ? toMultiParam(toText(paramCtn))
              : toText(paramCtn);
            return acc;
          },
          {} as Partial<Record<keyof SearchCondition, string>>
        );
        if (Object.keys(restored).length > 0) {
          set(state => {
            state.searchCondition = { ...state.searchCondition, ...restored };
          });
        }
      } catch {
        // 저장된 조회조건이 없거나 조회에 실패하면 현재 기본값을 유지한다.
      } finally {
        set(state => {
          state.initialized = true;
        });
      }
    },
  }),
  'sample-demand'
);
