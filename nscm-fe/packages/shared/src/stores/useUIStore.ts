import type { Menu } from '@foundation/models';

import { createPersistedStore } from './createStore';

interface UIState {
  sidebarOpen: boolean;
  /**
   * 사이드바에 펼쳐둘 상단 도메인의 mnuId 만 보관한다(하위트리 스냅샷이 아님).
   * 실제 트리는 Sidebar 가 이 id 로 session.menus 에서 매번 찾아 그린다 — 그래야
   * 메뉴 관리(USE_YN 등) 변경이 새로고침(session.menus 재취득)만으로 사이드바에 반영된다.
   * 과거엔 Menu 하위트리 전체를 여기 영속(sessionStorage)해, 새로고침해도 옛 스냅샷이
   * 복원되어 사이드바가 상단 네비와 어긋났다(재클릭해야 갱신).
   */
  sidebarMenuId: string;
  /**
   * 사이드바에서 펼쳐둘 2레벨 그룹의 mnuId.
   * 새 탭이 열릴 때(openTab) 그 메뉴의 상위 그룹으로 설정되어 해당 그룹이 자동으로 펼쳐진다.
   * 사용자가 직접 접고 펴는 것과는 별개 — SidebarMenu 의 로컬 상태를 덮어쓰는 용도.
   */
  sidebarOpenGroupId?: string;
  progress: number;
  /** Page 영역(활성 탭 뷰) 전체화면 여부 — MainTitle 의 전체화면 아이콘이 토글, ViewContainer 가 적용 */
  pageFullscreen: boolean;
}

interface UIAction {
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarMenu: (menu: Menu) => void;
  /** 새 탭이 열릴 때 사이드바를 그 메뉴에 맞춰 전환한다(상단 메뉴 교체 + 그룹 펼침 + 열기) */
  syncSidebarToMenu: (rootMenu: Menu, groupId?: string) => void;
  setProgress: (progress: number) => void;
  setPageFullscreen: (fullscreen: boolean) => void;
  togglePageFullscreen: () => void;
}

const initUIState: UIState = {
  sidebarOpen: false,
  sidebarMenuId: '',
  sidebarOpenGroupId: undefined,
  progress: 0,
  pageFullscreen: false,
};

export const useUIStore = createPersistedStore<UIState & UIAction>(
  (set, _get) => ({
    ...initUIState,
    toggleSidebar: () => {
      set(state => {
        state.sidebarOpen = !!state.sidebarMenuId && !state.sidebarOpen;
      });
    },
    setSidebarOpen: open => {
      set(state => {
        state.sidebarOpen = open;
      });
    },
    setSidebarMenu: menu => {
      set(state => {
        state.sidebarMenuId = String(menu.mnuId);
      });
    },
    syncSidebarToMenu: (rootMenu, groupId) => {
      set(state => {
        state.sidebarMenuId = String(rootMenu.mnuId);
        state.sidebarOpenGroupId = groupId;
        state.sidebarOpen = true;
      });
    },
    setProgress: progress => {
      set(state => {
        if (progress < 100) state.progress = progress;
        else state.progress = 0;
      });
    },
    setPageFullscreen: fullscreen => {
      set(state => {
        state.pageFullscreen = fullscreen;
      });
    },
    togglePageFullscreen: () => {
      set(state => {
        state.pageFullscreen = !state.pageFullscreen;
      });
    },
  }),
  'UI-store'
);
