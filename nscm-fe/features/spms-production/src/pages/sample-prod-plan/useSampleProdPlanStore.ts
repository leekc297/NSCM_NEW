import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { createPersistedStoreWithTab } from '@shared/stores';

import { MENU_ID, SHEETS } from './sample-prod-plan.constants';
import type { SearchCondition } from './sample-prod-plan.types';

interface State {
  // 조회 버튼으로 확정한 SP 파라미터 — useTabProcQuery enabled 가드 (store 보관 참조만 전달)
  filters?: ProcRequest<MENU_ID, SHEETS.MAIN>;
  searchCondition: SearchCondition;
  openSearchArea: boolean;
  staticColumns: RawFlexGridColumnConfig[];
}

interface Action {
  reset: () => void;
  setFilter: () => void;
  setSearchCondition: (p: Partial<SearchCondition>) => void;
  setOpenSearchArea: (open?: boolean) => void;
  /** 컬럼 메타 + 저장된 조회조건(F6) 복원 — 화면 진입 1회 */
  init: () => Promise<void>;
}

const ymdToDash = (ymd: string) =>
  /^\d{8}$/.test(ymd) ? `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}` : '';

// 등록일은 빈 값으로 시작 — 페이지가 period 시트(P_SDM1010_GET_PERIOD, 3개월) 결과로 채운다
const initSearch = (): SearchCondition => ({
  boardTitle: '',
  regDateFr: '',
  regDateTo: '',
});

export const useSampleProdPlanStore = createPersistedStoreWithTab<State & Action>(
  set => ({
    searchCondition: initSearch(),
    openSearchArea: true,
    staticColumns: [],
    reset: () =>
      set(state => {
        state.filters = undefined;
        state.searchCondition = initSearch();
      }),
    setFilter: () =>
      set(state => {
        const c = state.searchCondition;
        state.filters = {
          boardTitle: c.boardTitle.trim(),
          regDateFr: ymdToDash(c.regDateFr),
          regDateTo: ymdToDash(c.regDateTo),
        };
      }),
    setSearchCondition: p =>
      set(state => {
        state.searchCondition = { ...state.searchCondition, ...p };
      }),
    setOpenSearchArea: open =>
      set(state => {
        state.openSearchArea = open ?? !state.openSearchArea;
      }),
    init: async () => {
      // 메타는 사업부 구분 없이 등록돼 있어 divisionId 를 보내지 않는다 (spl1010/sql/03)
      const [columns, conditions] = await Promise.allSettled([
        apiClient.post<RawFlexGridColumnConfig[]>(`/admin/menu/${MENU_ID}/column`, {
          sheetNm: SHEETS.MAIN,
        }),
        apiClient.get<{ paramNm: string; paramCtn: string }[]>(
          `/admin/menu/${MENU_ID}/search-conditions`
        ),
      ]);
      set(state => {
        if (columns.status === 'fulfilled') state.staticColumns = columns.value.data.result ?? [];
        // 날짜 조건은 공용 F6 저장에서 제외되므로 제목만 돌아온다
        if (conditions.status === 'fulfilled') {
          const saved = conditions.value.data.result?.find(c => c.paramNm === 'boardTitle');
          if (saved) state.searchCondition.boardTitle = saved.paramCtn;
        }
      });
    },
  }),
  'sample-prod-plan'
);
