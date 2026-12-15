import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { applyGridLayout, fetchGridLayout } from '@shared/components';
import { createPersistedStoreWithTab } from '@shared/stores';

import { toText } from '../../lib/call-proc';
import { ymdToDash } from '../../lib/date';
import { toMultiParam } from '../../lib/search';

import { defaultRegCompDates } from './utils/yearly-sample-demand.validate';
import { DEFAULT_BUCKET, MENU_ID, SHEETS } from './yearly-sample-demand.constants';
import type { SearchCondition } from './yearly-sample-demand.types';

// SP filter payload — useTabProcQuery enabled 가드 (store 보관 참조만 전달 — 인라인 객체 금지)
type FiltersBySheet = {
  [SHEETS.GANTT]?: ProcRequest<MENU_ID, SHEETS.GANTT>;
};

interface State {
  initialized: boolean;
  filters: FiltersBySheet;
  searchCondition: SearchCondition;
  /** SearchArea 열림/닫힘 (MainTitle 우측 토글) */
  openSearchArea: boolean;
  /** admin SHEET_COLUMNS 메타 — 시트별 (sdm4010/sql/03. 좌측 고정열 = 공용 DataGrid 정적 컬럼. 하드코딩 금지) */
  staticColumns: Partial<Record<SHEETS, RawFlexGridColumnConfig[]>>;
  columnSettingOpen: boolean;
}

interface Action {
  fetchStaticColumns: (sheets: SHEETS[]) => Promise<void>;
  reset: () => void;
  /** Search — 현재 조회조건을 gantt filter 로 확정한다 (재조회 = 이 함수만. refetch 직접 호출 금지) */
  setFilter: () => void;
  clearFilters: () => void;
  setSearchCondition: (p: Partial<SearchCondition>) => void;
  setOpenSearchArea: (open?: boolean) => void;
  setColumnSettingOpen: (open: boolean) => void;
  /** 저장된 조회조건(F6 My Options) 복원 — 탭 최초 1회 */
  restoreSearchCondition: () => Promise<void>;
}

/*
P_DIVISION_ID               IN VARCHAR2
, P_CUTOFF_WEEK               IN VARCHAR2     -- Cut-Off 주차
, P_END_CUSTOMER              IN VARCHAR2     -- 고객
, P_DPJT_NAME                 IN VARCHAR2     -- Project 명
, P_PLAN_DATE_FR              IN VARCHAR2     -- 생산 Period (Start)
, P_PLAN_DATE_TO              IN VARCHAR2     -- 생산 Period (Finish)
, P_BUCKET                    IN VARCHAR2     -- 조회 Bucket
*/
// 기본 조회조건 (설계서 개요 F열) — Division 은 MyDivision 첫 값 자동 보정(페이지 레벨) / 멀티 2종 = 'ALL' /
//   등록 완료일 = Y-1 ~ Today / Bucket 'M' / My Team 'Y'
const initSearch: SearchCondition = {
  divisionId: '',
  cutoffWeeks: 'ALL',
  endCustomers: 'ALL',
  dpjtName: '',
  planDateFr: '',
  planDateTo: '',
  bucket: DEFAULT_BUCKET,
};

const MULTI_KEYS: (keyof SearchCondition)[] = ['endCustomers', 'cutoffWeeks'];

const resetSearch = (): SearchCondition => {
  const { fr, to } = defaultRegCompDates();
  return { ...initSearch, planDateFr: '', planDateTo: '' };
};

const initState: State = {
  initialized: false,
  filters: {},
  searchCondition: resetSearch(),
  openSearchArea: true,
  staticColumns: {},
  columnSettingOpen: false,
};

export const useYearlySampleDemandStore = createPersistedStoreWithTab<State & Action>(
  (set, get) => ({
    ...initState,
    reset: () =>
      set(state => {
        state.filters = {};
        state.searchCondition = resetSearch();
        state.openSearchArea = true;
      }),
    setSearchCondition: p =>
      set(state => {
        state.searchCondition = { ...state.searchCondition, ...p };
      }),
    // 키명 = PROC_M COL_NM (sesUserId 는 BE 세션 자동주입, payload 미포함)
    setFilter: () => {
      set(state => {
        const c: SearchCondition = { ...initSearch, ...state.searchCondition };
        // 멀티 2종 = 콤마 연결 or 'ALL' 무필터 센티널 (SP UF_FX_STRING_SPLIT 테이블화) /
        //   기간 = 'YYYY-MM-DD' (SP TO_DATE(SUBSTR(p,1,10),'YYYY-MM-DD') — 필수라 항상 전달)
        state.filters[SHEETS.GANTT] = {
          divisionId: c.divisionId,
          cutoffWeeks: toMultiParam(c.cutoffWeeks),
          endCustomer: toMultiParam(c.endCustomers),
          dpjtName: c.dpjtName.trim(),
          planDateFr: ymdToDash(c.planDateFr),
          planDateTo: ymdToDash(c.planDateTo),
          bucket: c.bucket || DEFAULT_BUCKET,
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
    // ⭐ 컬럼 메타 fetch (SHEET_COLUMNS — 시트별, 조회조건 Division 기준 + 저장 레이아웃 적용. SDM1020 store 동형)
    fetchStaticColumns: async sheets => {
      const divisionId = get().searchCondition.divisionId;
      await Promise.all(
        sheets.map(async sheet => {
          try {
            const [result, layout] = await Promise.all([
              apiClient.post<RawFlexGridColumnConfig[]>(`/admin/menu/${MENU_ID}/column`, {
                sheetNm: sheet,
                divisionId,
              }),
              fetchGridLayout({
                menuId: MENU_ID,
                sheetName: sheet,
                columnType: 'C',
                divisionId,
              }),
            ]);
            set(state => {
              state.staticColumns[sheet] = applyGridLayout(result.data.result ?? [], layout);
            });
          } catch {
            // BE 메타 미응답 시 silent — 기존 배열 유지 (console 금지 룰 · 하드코딩 fallback 금지)
          }
        })
      );
    },

    // 저장된 조회조건 복원 (SubTitle F6 저장분 — SDM1020 fetchStaticColumns 안의 복원 로직과 같은 계약)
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
  'yearly-sample-demand'
);
