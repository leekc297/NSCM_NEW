import { IcMenu } from '@foundation/assets';
import { clsx } from '@shared/clsx';
import { useSessionStore, useUIStore } from '@shared/stores';

import { SidebarMenu } from './components/SidebarMenu';
import styles from './Sidebar.module.scss';

export const Sidebar = () => {
  const { t } = useTranslation();

  const sidebarOpen = useUIStore(state => state.sidebarOpen);
  const sidebarMenuId = useUIStore(state => state.sidebarMenuId);
  const toggleSidebar = useUIStore(state => state.toggleSidebar);
  // 하위트리를 스냅샷으로 들고 있지 않고 id 로 session.menus 에서 매번 찾아 그린다.
  //   session.menus 는 새로고침마다 서버에서 재취득되므로(fetchSession), 메뉴 관리 변경이
  //   사이드바에 바로 반영된다. 상단 도메인을 아직 고르지 않았으면 비어 있다.
  const menus = useSessionStore(state => state.session?.menus);
  const sidebarMenu = menus?.find(menu => String(menu.mnuId) === sidebarMenuId);

  return (
    <>
      <button className={styles.toggleButton} onClick={toggleSidebar}>
        <IcMenu className={styles.icon} />
      </button>
      <aside className={clsx(styles.sidebar, { [styles.isOpen]: sidebarOpen })}>
        <nav className={clsx(styles.nav)}>
          {sidebarMenu && (
            <p className={styles.pateTitle}>{t(sidebarMenu.mnuMsgId, sidebarMenu.mnuDesc)}</p>
          )}
          {sidebarMenu?.children?.map(menu => (
            <SidebarMenu key={menu.mnuId} menu={menu} />
          ))}
        </nav>
      </aside>
    </>
  );
};
