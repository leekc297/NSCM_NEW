import { CommunicationBookmarkIcon, FileAttatchIcon } from '@lges/design-system/icon';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

import type { Menu } from '@foundation/models';
import { useClearAppData, useTabComboQueries } from '@shared/hooks';
import { InputField, Button } from '@shared/lges';
import { useSessionStore } from '@shared/stores';

import { goSsoLogin, IS_SSO_ONLY } from '../core/ssoLogin';
import { useMDIStore } from '../mdi/useMDIStore';

import styles from './Home.module.scss';
import { useHomeNoticeAttachmentIds } from './noticeAttachments';
import { getNoticeTextPreview } from './noticeContent';
import { NoticePreviewModal } from './NoticePreviewModal';
import {
  useHomeNotices,
  formatNoticeDate,
  getTodayKey,
  isNoticeInPeriod,
  isPopupDismissedToday,
  dismissPopupForToday,
  type HomeNotice,
} from './useHomeNotices';
import { useSystemAdmins } from './useSystemAdmins';

type FavoriteMenu = Omit<Menu, 'children' | 'sortOrd'>;

interface FavoriteEntry {
  menu: Menu;
  /** 루트→상위 순서의 조상 메뉴 (breadcrumb 표시용) */
  path: Menu[];
}

/** 메뉴 트리를 순회하며 즐겨찾기 리프와 그 조상 경로를 함께 수집한다. */
const collectFavorites = (menus: Menu[]): FavoriteEntry[] => {
  const result: FavoriteEntry[] = [];

  const walk = (list: Menu[], trail: Menu[]) => {
    for (const menu of list) {
      if (menu.favorite) result.push({ menu, path: trail });
      if (menu.children?.length) walk(menu.children, [...trail, menu]);
    }
  };

  walk(menus, []);
  return result;
};

// ── 홈 자동 공지 팝업 바둑판식 배열 스타일 ──────────────────────────────
// 데모/비교 용도라 공유 SCSS 대신 인라인으로 자기완결하게 둔다.
const popupArrangeOverlayStyle: CSSProperties = { position: 'fixed', inset: 0, zIndex: 1000 };

const popupArrangeBackdropStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
  padding: 0,
  border: 'none',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  cursor: 'default',
};

const popupTiledAreaStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
  zIndex: 2,
  display: 'flex',
  flexWrap: 'wrap',
  gap: 16,
  alignContent: 'center',
  justifyContent: 'center',
  padding: 24,
  overflow: 'auto',
};

// 바둑판식 — 개수에 맞춰 열·높이를 자동 계산해 전부 한 화면에 들어오게(스크롤 없이) 한다.
//   1개=1열 전체높이 / 2개=2열 1행 / 3~4개=2열 2행 / 그 이상=2열 N행(이때만 스크롤).
//   폭은 뷰포트 비율(열 수 기준)로 유지해 많이 줄지 않고, 높이만 행 수로 나눈다.
//   영역 패딩 = 상하 각 24 = 48, 창 사이 gap = 16.
const tiledWindowStyle = (count: number): CSSProperties => {
  const cols = count <= 1 ? 1 : 2;
  const rows = Math.ceil(count / cols);
  return {
    position: 'static',
    // 1~2개처럼 여유가 많아도 원래 단일 팝업 크기(750)를 넘기지 않게 상한을 둔다.
    width: `calc(${100 / cols}% - ${((cols - 1) * 16) / cols}px)`,
    maxWidth: 750,
    height: `calc((100vh - 48px - ${(rows - 1) * 16}px) / ${rows})`,
    maxHeight: 750,
  };
};

export const HomeNscm = () => {
  const { t } = useTranslation();
  const [id, setId] = useState('');

  const isLogin = useSessionStore(state => state.isLogin);
  const login = useSessionStore(state => state.login);
  const logout = useSessionStore(state => state.logout);
  const session = useSessionStore(state => state.session);
  const toggleFavorite = useSessionStore(state => state.toggleFavorite);
  const openTab = useMDIStore(state => state.openTab);
  const { clearAllData } = useClearAppData();
  const allNotices = useHomeNotices();
  const notices = useMemo(
    () => allNotices.filter(notice => notice.MODULE_NM !== 'SPMS'),
    [allNotices]
  );

  // 로그아웃 — 서버 세션 종료(/user/logout)를 기다린 뒤 로컬 상태 전체 정리:
  //   열린 탭 전부 닫기(MDI 초기화) + 모든 페이지 스토어 reset + react-query 캐시 + sessionStorage 클리어.
  //   재로그인 시 이전 사용자 화면/데이터가 남지 않도록 한다.
  //   ※ await 필수 — 서버 세션이 살아있는 동안 캐시를 비우면, 그 직후 재조회되는 쿼리들이
  //     이전 계정 데이터로 캐시를 다시 채우고 sessionStorage 도 다시 기록된다.
  const handleLogout = async () => {
    await logout();
    await clearAllData();
  };
  const admins = useSystemAdmins();

  // Plan X 링크 노출 조건: SCP Planner 권한 보유 + 권한 Division 에 '40' 또는 'EE'로 시작하는 Division 포함.
  //   권한 Division 전체는 세션에 없다(session.div = 대표 div 1개뿐) → 콤보로 조회한다.
  //   MyDivisionInEE_SCP 는 @sesUserId(세션 유저)로 권한 Division 을 돌려주며 EE 계열(EE/EE_HD/EE_UC)을 포함한다.
  //   admin/combo 는 버튼/메뉴 권한 게이트(@AuthCheck)가 없어 Home 에서도 호출된다(SYS0014 call-proc 경로와 달리 권한 차단 없음).
  //   mnuId='ALL' 명시 필수: Home 탭은 MenuIdContext 로 mnuId='home' 을 주입(ViewContainer)하는데, 콤보 SQL 이
  //   `NVL(TRIM(@mnuId),'ALL')='ALL' OR (MNU_ID=@mnuId 로 그룹 좁힘)` 구조라 'home' 이면 메뉴-스코프 strict 분기를
  //   타 권한 Division 이 0건이 된다. 'ALL' 을 넘겨 전체 권한 Division 분기를 강제한다(DB 실측: 'home'→0건, 'ALL'→전체).
  //   추가로 env VITE_PLANX_VISIBLE='true' 일 때만 노출하고, 이동 URL 은 VITE_PLANX_URL 을 쓴다(환경별 .env*).
  const planXEnabled = import.meta.env.VITE_PLANX_VISIBLE === 'true' && !!import.meta.env.VITE_PLANX_URL;
  const isScpPlanner = (session?.groups ?? []).includes('SCP Planner');
  const [planXDivisions] = useTabComboQueries({
    filters: [{ comboId: 'MyDivisionInEE_SCP', mnuId: 'ALL' }],
    enabled: planXEnabled && isScpPlanner,
  });
  const showPlanX =
    planXEnabled &&
    isScpPlanner &&
    (planXDivisions ?? []).some(div => div.CODE === '40' || div.CODE.startsWith('EE'));

  const openPlanX = () => {
    window.open(
      import.meta.env.VITE_PLANX_URL,
      'planX',
      'width=1280,height=860,resizable=yes,scrollbars=yes'
    );
  };

  // 목록 클릭 상세 팝업(항상 열림, 체크박스 없음). listNotices 기준 인덱스 — 이전/다음 이동용
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  // 로드 시 자동 팝업 대상(POPUP_YN='Y' + 게시기간 내 + 당일 미차단)과 현재 노출 위치
  const [popupNotices, setPopupNotices] = useState<HomeNotice[]>([]);
  const popupSeededRef = useRef(false);

  const today = getTodayKey();
  // 목록: 게시기간(오늘 ∈ START~END) 내 공지 전체(최신순). 많으면 패널 안에서 스크롤된다
  const listNotices = notices.filter(notice => isNoticeInPeriod(notice, today));
  // 목록에 뜬 공지들의 첨부 유무(클립 아이콘용) — 활성·기간 내 공지만 대상이라 호출 수가 적다.
  const attachmentNoticeIds = useHomeNoticeAttachmentIds(listNotices.map(notice => notice.NOTICE_ID));

  useEffect(() => {
    if (popupSeededRef.current || notices.length === 0) return;
    popupSeededRef.current = true;
    setPopupNotices(
      notices.filter(
        notice =>
          notice.POPUP_YN === 'Y' &&
          isNoticeInPeriod(notice, today) &&
          !isPopupDismissedToday(notice.NOTICE_ID, today)
      )
    );
  }, [notices, today]);

  const favorites = collectFavorites(session?.menus ?? []);
  const authorities = session?.groups ?? [];

  const handleFavoriteClick = (menu: FavoriteMenu) => {
    // 좌측 메뉴(SidebarMenu)와 동일하게 MDI 탭으로 화면을 연다
    openTab(menu);
  };

  const handleDelete = (mnuId: string) => {
    toggleFavorite(mnuId, false);
  };

  // 미로그인(운영): ID 로그인 폼을 두지 않는다. 부팅 시 자동 SSO 이동이 막혔거나
  //   세션 만료로 로그아웃된 뒤 여기 남으므로 SSO 진입 버튼만 둔다(core/ssoLogin.ts).
  if (!isLogin && IS_SSO_ONLY) {
    return (
      <div className={styles.homeWrapper}>
        <div className={styles.devLogin}>
          <Button onClick={goSsoLogin}>SSO Login</Button>
        </div>
      </div>
    );
  }

  // 미로그인: 개발용 로그인 폼만 노출
  if (!isLogin) {
    return (
      <div className={styles.homeWrapper}>
        <form className={styles.devLogin} onSubmit={e => e.preventDefault()}>
          <InputField type='text' value={id} onChange={e => setId(e.target.value)} />
          <Button onClick={() => login(id)}>Login</Button>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.homeWrapper}>
      <div className={styles.topBar}>
        <span className={styles.welcome}>Hello! {session.userNm}</span>
        <div className={styles.topBarActions}>
          {/* Plan X — SCP Planner + Division 40/EE* 권한자에게만 노출. 클릭 시 외부 로그인 화면을 팝업으로 연다. */}
          {showPlanX && (
            <Button appearance='outlined' priority='normal' onClick={openPlanX}>
              Plan X
            </Button>
          )}
          {/* 운영(SSO 전용)은 Logout 버튼을 두지 않는다. /user/logout 은 NSCM 세션만 끊고
              SSO(NLS) 세션은 남아 SSO Login 한 번에 같은 계정으로 다시 들어온다(core/ssoLogin.ts). */}
          {!IS_SSO_ONLY && <Button onClick={() => void handleLogout()}>Logout</Button>}
        </div>
      </div>

      {/* 게스트는 대시보드(즐겨찾기/공지/권한/관리자) 숨김 — 권한요청만 하면 되므로 */}
      {!session?.guest && (
        <div className={styles.panelGrid}>
          {/* 좌: 즐겨찾기 (아이콘 없이 이름 + 경로). 길어지면 패널 내부 스크롤 */}
          <div className={styles.favoriteCell}>
            <section className={`${styles.panel} ${styles.favoritePanel}`}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>
                  <CommunicationBookmarkIcon
                    appearance='lined'
                    iconSize={16}
                    className={styles.favoriteStar}
                    aria-hidden='true'
                  />
                  Favorite Screens
                </span>
              </div>
              <div className={styles.panelBody}>
                {favorites.length === 0 ? (
                  <p className={styles.emptyText}>No favorites.</p>
                ) : (
                  favorites.map(({ menu, path }) => (
                    <div key={menu.mnuId} className={styles.favoriteRow}>
                      <button
                        type='button'
                        className={styles.favoriteLink}
                        onClick={() => handleFavoriteClick(menu)}
                      >
                        <span className={styles.favoriteTitle}>
                          {t(menu.mnuMsgId, menu.mnuDesc)}
                        </span>
                        {path.length > 0 && (
                          <span className={styles.favoritePath}>
                            {path.map(parent => t(parent.mnuMsgId, parent.mnuDesc)).join(' > ')}
                          </span>
                        )}
                      </button>
                      <button
                        type='button'
                        className={styles.favoriteDelete}
                        onClick={() => handleDelete(String(menu.mnuId))}
                        aria-label={`${menu.mnuDesc} delete`}
                      >
                        🗑️
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* 우: 공지 / 권한 / 관리자 */}
          <div className={styles.rightColumn}>
            {/* Announcements — 제목 + 등록일만 */}
            <section className={`${styles.panel} ${styles.noticePanel}`}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>Announcements</span>
              </div>
              <div className={styles.noticeBody}>
                {listNotices.length === 0 ? (
                  <p className={styles.emptyText}>No announcements.</p>
                ) : (
                  listNotices.map((notice, index) => {
                    // 제목 아래 한 줄 요약 — 내용 HTML 에서 태그를 걷어낸 텍스트
                    const summary = getNoticeTextPreview(notice.NOTICE_CONTENT);

                    return (
                      <div
                        key={notice.NOTICE_ID}
                        className={styles.noticeRow}
                        onClick={() => setPreviewIndex(index)}
                      >
                        <div className={styles.noticeHead}>
                          {notice.MODULE_NM && (
                            <span className={styles.noticeBadge}>{notice.MODULE_NM}</span>
                          )}
                          <span className={styles.noticeTitle}>{notice.NOTICE_TITLE}</span>
                          {attachmentNoticeIds.has(notice.NOTICE_ID) && (
                            <FileAttatchIcon
                              sx={{ fontSize: 18 }}
                              className={styles.noticeAttachIcon}
                              aria-label='첨부파일 있음'
                            />
                          )}
                        </div>
                        {/* 요약이 없어도 카드 높이가 들쭉날쭉하지 않도록 줄 자체는 항상 렌더 */}
                        <p className={styles.noticeSummary}>{summary}</p>
                        <span className={styles.noticeRegDate}>
                          {formatNoticeDate(notice.CREATION_DATE)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* My Authorities — session.groups (많으면 패널 안에서 스크롤) */}
            <section className={`${styles.panel} ${styles.authorityPanel}`}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>My Authorities</span>
              </div>
              <div className={styles.authorityBody}>
                {authorities.length === 0 ? (
                  <p className={styles.emptyText}>No authorities.</p>
                ) : (
                  authorities.map(group => (
                    <div key={group} className={styles.authorityItem}>
                      <span className={styles.authorityDot} />
                      <span className={styles.authorityName}>{group}</span>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* System Administrators — 목업 */}
            <section className={`${styles.panel} ${styles.adminPanel}`}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>System Administrators</span>
              </div>
              <div className={styles.panelBody}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>Module</th>
                      <th>Division</th>
                      <th>PIC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admins.length === 0 ? (
                      <tr>
                        <td colSpan={3} className={styles.adminEmpty}>
                          No administrators.
                        </td>
                      </tr>
                    ) : (
                      admins.map(admin => (
                        <tr key={`${admin.module}-${admin.division}-${admin.pic}`}>
                          <td>{admin.module}</td>
                          <td>{admin.division}</td>
                          <td>{admin.pic}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 목록 클릭 상세 — 무조건 열림, "오늘 하루 열지 않기" 없음. 목록 내에서 이전/다음 이동 */}
      {previewIndex !== null && listNotices[previewIndex] && (
        <NoticePreviewModal
          notice={listNotices[previewIndex]}
          onPrev={previewIndex > 0 ? () => setPreviewIndex(previewIndex - 1) : undefined}
          onNext={
            previewIndex < listNotices.length - 1
              ? () => setPreviewIndex(previewIndex + 1)
              : undefined
          }
          onClose={() => setPreviewIndex(null)}
        />
      )}

      {/* 로드 시 자동 팝업 — POPUP_YN='Y', "오늘 하루 열지 않기" 지원. 여러 건을 바둑판식으로 한 화면에
          배열한다(배경 1장 공유). 게스트는 제외. */}
      {!session?.guest && popupNotices.length > 0 && (
        <div style={popupArrangeOverlayStyle} role='dialog' aria-modal='true' aria-label='공지 팝업'>
          {/* 공유 반투명 배경 — 클릭 시 전체 닫기 */}
          <button
            type='button'
            aria-label='Close all'
            style={popupArrangeBackdropStyle}
            onClick={() => setPopupNotices([])}
          />
          {/* 창 영역 — 바둑판식 */}
          <div style={popupTiledAreaStyle}>
            {popupNotices.map(notice => (
              <NoticePreviewModal
                key={notice.NOTICE_ID}
                notice={notice}
                bare
                showHideToday
                windowStyle={tiledWindowStyle(popupNotices.length)}
                // 닫기: 체크 시 당일 차단. 해당 창만 목록에서 제거(나머지는 유지)
                onClose={hideToday => {
                  if (hideToday) dismissPopupForToday(notice.NOTICE_ID, today);
                  setPopupNotices(prev => prev.filter(n => n.NOTICE_ID !== notice.NOTICE_ID));
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
