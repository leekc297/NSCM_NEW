import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { createPersistedStoreWithTab } from '@shared/stores';

import {
  CURRENT_VERSION,
  DEFAULT_RATE,
  EXRT_TYPE,
  MENU_ID,
  META_SHEETS,
  type META_SHEET,
  type RATE_SHEET,
  SHEETS,
} from './exchange-rate-report.constants';
import type { RateCondition, SearchParams } from './exchange-rate-report.types';
import { defaultPeriod } from './utils/exchange-rate-report.util';

type FiltersBySheet = {
  [SHEETS.BASE]?: ProcRequest<MENU_ID, SHEETS.BASE>;
  [SHEETS.COMP]?: ProcRequest<MENU_ID, SHEETS.COMP>;
};

type ColumnsBySheet = Record<META_SHEET, RawFlexGridColumnConfig[]>;

interface State {
  initialized: boolean;
  searchParams: SearchParams;
  filters: FiltersBySheet;
  openSearchArea: boolean;
  // 시트별 컬럼 메타(base · comp · diff · bizPlan). 사람별 칸 설정이 없어 메타 그대로 쓴다.
  staticColumns: ColumnsBySheet;
}

interface Action {
  reset: () => void;
  setSearchParams: (params: Partial<SearchParams>) => void;
  // 그리드 위 Exchange Rate Type 변경 — 이동계획이면 Version 을 Current 로 채우고, 아니면 비운다(설계서 [사업부별 분기] H5).
  setRateType: (sheet: RATE_SHEET, exrtType: string) => void;
  setFilters: () => void;
  clearFilters: () => void;
  setOpenSearchArea: (open?: boolean) => void;
  fetchStaticColumns: (divisionId?: string) => Promise<void>;
  restoreSearchConditions: () => Promise<void>;
}

const TYPE_KEY = { [SHEETS.BASE]: 'baseExrtType', [SHEETS.COMP]: 'compExrtType' } as const;
const VERSION_KEY = { [SHEETS.BASE]: 'baseVersionNo', [SHEETS.COMP]: 'compVersionNo' } as const;

export const rateConditionOf = (p: SearchParams, sheet: RATE_SHEET): RateCondition => ({
  exrtType: p[TYPE_KEY[sheet]],
  versionNo: p[VERSION_KEY[sheet]],
});

const makeInitSearchParams = (): SearchParams => {
  const { from, to } = defaultPeriod();
  return {
    divisionId: '',
    fromYyyymmdd: from,
    toYyyymmdd: to,
    baseExrtType: DEFAULT_RATE[SHEETS.BASE].exrtType,
    baseVersionNo: DEFAULT_RATE[SHEETS.BASE].versionNo,
    compExrtType: DEFAULT_RATE[SHEETS.COMP].exrtType,
    compVersionNo: DEFAULT_RATE[SHEETS.COMP].versionNo,
  };
};

const makeEmptyColumns = (): ColumnsBySheet =>
  Object.fromEntries(META_SHEETS.map(s => [s, []])) as unknown as ColumnsBySheet;

const makeInitState = (): State => ({
  initialized: false,
  searchParams: makeInitSearchParams(),
  filters: {},
  openSearchArea: true,
  staticColumns: makeEmptyColumns(),
});

// 프로시저 인자 — versionNo 는 이동계획일 때만 보내고 나머지는 빈 값(설계서 [query] B2).
const toRateFilters = (p: SearchParams, sheet: RATE_SHEET) => {
  const { exrtType, versionNo } = rateConditionOf(p, sheet);
  return {
    divisionId: p.divisionId,
    fromYyyymmdd: p.fromYyyymmdd,
    toYyyymmdd: p.toYyyymmdd,
    exrtType,
    versionNo: exrtType === EXRT_TYPE.MOVE ? versionNo : '',
  };
};

// 저장 조회조건 복원 — Type 은 룩업 코드일 때만 되살리고, Version 은 이동계획일 때만 저장된 값을 쓴다.
//   Div 는 복원하지 않는다(82 고정, 화면 effect 가 넣어야 메타 조회가 걸린다). 기간은 저장 대상이 아니다(EXCLUDED_DATE_PARAM).
const TYPE_CODES: ReadonlySet<string> = new Set(Object.values(EXRT_TYPE));

export const useExchangeRateReportStore = createPersistedStoreWithTab<State & Action>(
  (set, get) => ({
    ...makeInitState(),
    reset: () => set(makeInitState()),

    setSearchParams: params => {
      const divisionChanged =
        params.divisionId !== undefined && params.divisionId !== get().searchParams.divisionId;
      set(state => {
        state.searchParams = { ...get().searchParams, ...params };
      });
      // 컬럼 메타는 division 으로 서버가 거른다(COL-07). set 커밋 뒤 새 값을 인자로 넘긴다(COL-04).
      if (divisionChanged && params.divisionId) void get().fetchStaticColumns(params.divisionId);
    },

    setRateType: (sheet, exrtType) =>
      set(state => {
        state.searchParams[TYPE_KEY[sheet]] = exrtType;
        state.searchParams[VERSION_KEY[sheet]] = exrtType === EXRT_TYPE.MOVE ? CURRENT_VERSION : '';
      }),

    // 조회 버튼 — grid-1 · grid-2 를 한 번에 조회한다(같은 프로시저, 그리드 위 Type · Version 만 다름).
    //   인자 이름 = SCM_ADM_PROC_M COL_NM (STR-12). sesUserId 는 BE 가 채운다.
    setFilters: () =>
      set(state => {
        const p = state.searchParams;
        state.filters = {
          [SHEETS.BASE]: toRateFilters(p, SHEETS.BASE),
          [SHEETS.COMP]: toRateFilters(p, SHEETS.COMP),
        };
      }),

    clearFilters: () =>
      set(state => {
        state.filters = {};
      }),

    setOpenSearchArea: open =>
      set(state => {
        state.openSearchArea = open ?? !state.openSearchArea;
      }),

    // 컬럼 메타 — 시트 4개를 함께 받는다. 응답이 같으면 set 하지 않는다(COL-04).
    fetchStaticColumns: async divisionId => {
      const division = divisionId ?? get().searchParams.divisionId;
      if (!division) return;
      try {
        const results = await Promise.all(
          META_SHEETS.map(sheetNm =>
            apiClient.post<RawFlexGridColumnConfig[]>(`/admin/menu/${MENU_ID}/column`, {
              sheetNm,
              divisionId: division,
            })
          )
        );
        set(state => {
          META_SHEETS.forEach((sheet, i) => {
            const next = results[i].data.result ?? [];
            if (JSON.stringify(state.staticColumns[sheet]) !== JSON.stringify(next)) {
              state.staticColumns[sheet] = next;
            }
          });
        });
      } catch (e) {
        console.error('[DMF0088] column meta', e);
      }
    },

    // F6 로 저장한 조회조건을 진입 때 한 번 복원한다(SRCH-12).
    restoreSearchConditions: async () => {
      if (get().initialized) return;
      set(state => {
        state.initialized = true;
      });
      try {
        const res = await apiClient.get<{ paramNm: string; paramCtn: string }[]>(
          `/admin/menu/${MENU_ID}/search-conditions`
        );
        const saved = new Map((res.data.result ?? []).map(r => [r.paramNm, r.paramCtn ?? '']));
        set(state => {
          for (const sheet of [SHEETS.BASE, SHEETS.COMP] as const) {
            const type = saved.get(TYPE_KEY[sheet]) ?? '';
            if (!TYPE_CODES.has(type)) continue;
            state.searchParams[TYPE_KEY[sheet]] = type;
            state.searchParams[VERSION_KEY[sheet]] =
              type === EXRT_TYPE.MOVE ? saved.get(VERSION_KEY[sheet]) || CURRENT_VERSION : '';
          }
        });
      } catch (e) {
        console.error('[DMF0088] search conditions', e);
      }
    },
  }),
  'exchange-rate-report'
);
