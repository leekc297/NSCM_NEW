import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { applyGridLayout, fetchGridLayout, type GridLayoutRow } from '@shared/components';
import { createPersistedStoreWithTab } from '@shared/stores';

import { BUCKET, BUCKET_CODES, MENU_ID, SHEETS, TITLESET_COLUMN_TYPE } from './ampc.constants';
import type { MeasureMetaRow, SearchParams } from './ampc.types';
import { defaultPeriod, joinCodes } from './utils/ampc.util';

type FiltersBySheet = { [SHEETS.MAIN]?: ProcRequest<MENU_ID, SHEETS.MAIN> };

interface State {
  initialized: boolean;
  searchParams: SearchParams;
  filters: FiltersBySheet;
  // 마지막 조회 때의 Bucket — 그리드 칸 · Save 는 조회한 모양을 따른다(조회조건만 바꾼 채로는 그대로).
  appliedBucket: BUCKET;
  openSearchArea: boolean;
  // 화면에 쓰는 고정 칸(개인화 적용) / admin 메타 원본(Column Setup Default 기준)
  staticColumns: { [SHEETS.MAIN]: RawFlexGridColumnConfig[] };
  originalStaticColumns: { [SHEETS.MAIN]: RawFlexGridColumnConfig[] };
  // Measure 메타 — 이 화면은 Measure 별 소수 자릿수(Column param2)만 쓴다
  staticMeasures: { [SHEETS.MAIN]: MeasureMetaRow[] };
  // 저장된 컬럼 개인화 — null = 아직 안 읽음/없음(admin 메타 그대로)
  gridLayout: GridLayoutRow[] | null;
}

interface Action {
  reset: () => void;
  setSearchParams: (params: Partial<SearchParams>) => void;
  setFilters: () => void;
  clearFilters: () => void;
  setOpenSearchArea: (open?: boolean) => void;
  fetchStaticColumns: (divisionId?: string) => Promise<void>;
  fetchStaticMeasures: (divisionId?: string) => Promise<void>;
  fetchGridLayout: (divisionId?: string) => Promise<void>;
  restoreSearchConditions: () => Promise<void>;
}

const makeInitSearchParams = (): SearchParams => {
  const { from, to } = defaultPeriod();
  return {
    divisionId: '',
    versionNo: '',
    fromYyyymm: from,
    toYyyymm: to,
    bucket: BUCKET.MONTHLY,
    deptIds: [],
    endCustomers: [],
    projectCodes: [],
    aplCels: [],
    itemTypes: [],
    bizTypes: [],
  };
};

const makeInitState = (): State => ({
  initialized: false,
  searchParams: makeInitSearchParams(),
  filters: {},
  appliedBucket: BUCKET.MONTHLY,
  openSearchArea: true,
  staticColumns: { [SHEETS.MAIN]: [] },
  originalStaticColumns: { [SHEETS.MAIN]: [] },
  staticMeasures: { [SHEETS.MAIN]: [] },
  gridLayout: null,
});

// 저장 조회조건 복원 — 배열 칸은 쉼표로 저장된다(SubTitle F6). 기간은 저장 대상이 아니다(EXCLUDED_DATE_PARAM).
//   Div 는 복원하지 않는다 — 82 고정이고, 화면의 사업부 선택 effect 가 setSearchParams 로 넣어야 메타 조회가 걸린다.
//   Version 도 복원하지 않는다 — 진입 때 최신 SP_W 로 채운다(설계서 [개요] I11). Bucket 은 한 값으로 되살린다.
const ARRAY_KEYS = new Set([
  'deptIds',
  'endCustomers',
  'projectCodes',
  'aplCels',
  'itemTypes',
  'bizTypes',
]);
const BUCKET_PARAM: keyof SearchParams = 'bucket';

export const useAmpcStore = createPersistedStoreWithTab<State & Action>(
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
      if (divisionChanged && params.divisionId) {
        void get().fetchGridLayout(params.divisionId);
        void get().fetchStaticColumns(params.divisionId);
        void get().fetchStaticMeasures(params.divisionId);
      }
    },

    // 조회 버튼 — 조회조건을 프로시저 인자로 옮긴다. 인자 이름 = SCM_ADM_PROC_M COL_NM (STR-12).
    setFilters: () =>
      set(state => {
        const p = state.searchParams;
        state.filters = {
          [SHEETS.MAIN]: {
            divisionId: p.divisionId,
            versionNo: p.versionNo,
            fromYyyymm: p.fromYyyymm,
            toYyyymm: p.toYyyymm,
            deptId: joinCodes(p.deptIds),
            endCustomer: joinCodes(p.endCustomers),
            projectCode: joinCodes(p.projectCodes),
            aplCel: joinCodes(p.aplCels),
            itemType: joinCodes(p.itemTypes),
            bizType: joinCodes(p.bizTypes),
          },
        };
        state.appliedBucket = p.bucket;
      }),

    clearFilters: () =>
      set(state => {
        state.filters = {};
      }),

    setOpenSearchArea: open =>
      set(state => {
        state.openSearchArea = open ?? !state.openSearchArea;
      }),

    // 고정 칸 메타 — 응답이 같으면 set 하지 않는다(COL-04, 참조가 바뀌면 그리드 컬럼이 다시 만들어진다).
    fetchStaticColumns: async divisionId => {
      const division = divisionId ?? get().searchParams.divisionId;
      if (!division) return;
      try {
        const res = await apiClient.post<RawFlexGridColumnConfig[]>(`/admin/menu/${MENU_ID}/column`, {
          sheetNm: SHEETS.MAIN,
          divisionId: division,
        });
        const next = res.data.result ?? [];
        const applied = applyGridLayout(next, get().gridLayout);
        set(state => {
          if (JSON.stringify(state.staticColumns[SHEETS.MAIN]) !== JSON.stringify(applied)) {
            state.staticColumns[SHEETS.MAIN] = applied;
          }
          if (JSON.stringify(state.originalStaticColumns[SHEETS.MAIN]) !== JSON.stringify(next)) {
            state.originalStaticColumns[SHEETS.MAIN] = next;
          }
        });
      } catch (e) {
        console.error('[DMF0086] column meta', e);
      }
    },

    // Measure 메타 (SCM_MST_SHEET_MEASURE DMF0086/main) — Measure 행은 모두 사업부 82 로 등록돼 있어 사업부를 함께 보낸다.
    //   응답이 같으면 set 하지 않는다(COL-04).
    fetchStaticMeasures: async divisionId => {
      const division = divisionId ?? get().searchParams.divisionId;
      if (!division) return;
      try {
        const res = await apiClient.post<MeasureMetaRow[]>(`/admin/menu/${MENU_ID}/measure`, {
          sheetNm: SHEETS.MAIN,
          divisionId: division,
        });
        const next = res.data.result ?? [];
        set(state => {
          if (JSON.stringify(state.staticMeasures[SHEETS.MAIN]) !== JSON.stringify(next)) {
            state.staticMeasures[SHEETS.MAIN] = next;
          }
        });
      } catch (e) {
        console.error('[DMF0086] measure meta', e);
      }
    },

    // 컬럼 개인화 (SCM_MST_TITLESET_USER, SHEET_PRSL_YN DMF0086/main 등록). 읽은 뒤 현재 메타에 다시 적용한다.
    fetchGridLayout: async divisionId => {
      const division = divisionId ?? get().searchParams.divisionId;
      if (!division) return;
      const layout = await fetchGridLayout({
        menuId: MENU_ID,
        sheetName: SHEETS.MAIN,
        columnType: TITLESET_COLUMN_TYPE,
        divisionId: division,
      });
      set(state => {
        state.gridLayout = layout;
        const original = state.originalStaticColumns[SHEETS.MAIN];
        if (original.length > 0) state.staticColumns[SHEETS.MAIN] = applyGridLayout(original, layout);
      });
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
        const patch: Partial<Record<keyof SearchParams, string[]>> = {};
        let bucket: BUCKET | undefined;
        for (const { paramNm, paramCtn } of res.data.result ?? []) {
          const value = paramCtn ?? '';
          // Bucket 은 한 값 — 콤보에 있는 두 값일 때만 되살린다.
          if (paramNm === BUCKET_PARAM) {
            if (BUCKET_CODES.has(value)) bucket = value as BUCKET;
            continue;
          }
          if (!ARRAY_KEYS.has(paramNm)) continue;
          patch[paramNm as keyof SearchParams] = value ? value.split(',').filter(Boolean) : [];
        }
        set(state => {
          state.searchParams = {
            ...get().searchParams,
            ...(patch as Partial<SearchParams>),
            ...(bucket ? { bucket } : {}),
          };
        });
      } catch (e) {
        console.error('[DMF0086] search conditions', e);
      }
    },
  }),
  'ampc'
);
