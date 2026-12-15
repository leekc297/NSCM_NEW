import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { createPersistedStoreWithTab, useSessionStore } from '@shared/stores';

import { MODAL_ITEM_BY_DIVISION, MODAL_NAME } from './item-by-division-modal.constants';

interface ItemByDivisionModalState {
  initialized: boolean;
  staticColumns: RawFlexGridColumnConfig[];
  divisionId?: string;
}

interface ItemByDivisionModalAction {
  reset: () => void;
  fetchStaticColumns: (divisionId?: string) => Promise<void>;
}

const initItemByDivisionModalState: ItemByDivisionModalState = {
  initialized: false,
  staticColumns: [],
  divisionId: useSessionStore.getState().session.div ?? '40',
} as const;

// spms-demand 의 다른 팝업 store 전부(auth-management-popup/my-work-popup 등)와 같은 관례 —
//   탭 스코프 멀티톤(createPersistedStoreWithTab). 원본(features/master)은 앱 전역 싱글톤인
//   createPersistedStore 를 썼지만, 이 패키지에서는 그 함수만 유일하게 타입 추론이 꼬여
//   (@typescript-eslint/no-unsafe-assignment 등 오탐) 정적 검사에 걸린다.
export const useItemByDivisionModalStore = createPersistedStoreWithTab<
  ItemByDivisionModalState & ItemByDivisionModalAction
>(
  set => ({
    ...initItemByDivisionModalState,
    reset: () => set(initItemByDivisionModalState),
    fetchStaticColumns: async (divisionId?: string) => {
      const regionColumns = await apiClient.post<RawFlexGridColumnConfig[]>(
        `/admin/menu/${MODAL_ITEM_BY_DIVISION}/column`,
        {
          sheetNm: MODAL_NAME,
          divisionId: divisionId === '40' ? '40' : undefined,
        }
      );
      set(state => {
        state.initialized = true;
        state.staticColumns = regionColumns.data.result;
        state.divisionId = divisionId;
      });
    },
  }),
  // createPersistedStoreWithTab 은 이 인자로 storage 에 영속화하지 않는다(탭 스코프 메모리 전용) —
  //   store 식별용 이름만 남긴다.
  'model-item-popup'
);
