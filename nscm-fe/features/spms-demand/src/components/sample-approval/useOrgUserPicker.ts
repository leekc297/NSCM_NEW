import { useEffect, useMemo, useState } from 'react';

import { useTabProcQuery } from '@shared/hooks';
import { useSessionStore, useTabid } from '@shared/stores';

import {
  MENU_ID as SDM1010_MENU_ID,
  SHEETS as SDM1010_SHEETS,
} from '../../pages/project-registration/project-registration.constants';
import type {
  OrgTreeRow,
  PopupUserRow,
} from '../../pages/project-registration/project-registration.types';
import {
  buildOrgTree,
  collectDeptPathIds,
} from '../auth-management-popup/authManagementPopup.utils';
import { useAuthManagementPopupStore } from '../auth-management-popup/useAuthManagementPopupStore';

// ⭐ SDM 샘플 품의(SDM2050 / SDM2060) 결재자/통보자 지정 팝업 공용 — 조직도(부서 트리) + 사용자 목록 조회 (설계서 팝업 시트 프로시저 =
//   P_SDM1010_GET_POP_USER_ORG / P_SDM1010_GET_POP_USER_BY_DEPT). 팝업 SP·컬럼 메타 소유 = SDM1010 이므로
//   UserSearchPopup 과 같이 SDM1010 POPUP_ORG/POPUP_USER 시트 + useAuthManagementPopupStore(POPUP_USER 메타)를 재사용한다
//   (재사용 화면에서 MENU_ID 를 바꾸지 않는다 — memory user-search-popup-contract).
//   §확인 사항: 검색 버튼 = 사용자 조건만 넘겨 목록 조회(부서 해제) / 조직도 부서 클릭 = 부서만 넘겨 목록 조회(검색어 해제) /
//   조건이 없으면 목록을 비운다. 관리자 제외 파라미터는 미사용(P_INCLUDE_ADMIN_YN 'Y' = 전원).

export const useOrgUserPicker = (open: boolean) => {
  const tabId = useTabid();
  const sesDivisionId = useSessionStore(state => state.session.div ?? '');
  const sesUserId = useSessionStore(state => state.session.userId ?? '');

  const initialized = useAuthManagementPopupStore(state => state.initialized);
  const staticColumns = useAuthManagementPopupStore(state => state.staticColumns);
  const fetchStaticColumns = useAuthManagementPopupStore(state => state.fetchStaticColumns);

  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [userKeyword, setUserKeyword] = useState('');
  const [appliedUserKeyword, setAppliedUserKeyword] = useState('');

  const orgFilters = useMemo(() => ({ sesDivisionId, sesUserId }), [sesDivisionId, sesUserId]);
  const userFilters = useMemo(
    () => ({
      userInfo: appliedUserKeyword,
      deptId: selectedDeptId,
      adminUserId: '',
      includeAdminYn: 'Y',
      sesDivisionId,
      sesUserId,
    }),
    [appliedUserKeyword, selectedDeptId, sesDivisionId, sesUserId]
  );
  const hasUserCondition = !!selectedDeptId || !!appliedUserKeyword;

  const { data: orgData, isFetching: isOrgFetching } = useTabProcQuery<
    SDM1010_MENU_ID,
    SDM1010_SHEETS.POPUP_ORG
  >({
    menuId: SDM1010_MENU_ID,
    sheetName: SDM1010_SHEETS.POPUP_ORG,
    tabId,
    filters: orgFilters,
    enabled: open && !!sesDivisionId && !!sesUserId,
    queryOptions: { staleTime: 0 },
  });
  // 세션 사용자의 부서 — 조직도 기본 선택/펼침 기준 (AuthManagementPopup 동일)
  const sesDeptId = String(
    ((orgData?.orgList as unknown as OrgTreeRow[] | undefined) ?? [])[0]?.SES_DEPT_ID ?? ''
  ).trim();
  const { data: userData } = useTabProcQuery<SDM1010_MENU_ID, SDM1010_SHEETS.POPUP_USER>({
    menuId: SDM1010_MENU_ID,
    sheetName: SDM1010_SHEETS.POPUP_USER,
    tabId,
    filters: userFilters,
    enabled: open && !!sesDivisionId && !!sesUserId && hasUserCondition,
  });

  useEffect(() => {
    if (!open) return;
    if (!initialized) void fetchStaticColumns();
  }, [open, initialized, fetchStaticColumns]);

  // 열 때(재오픈 포함) 조건 리셋 — 부서는 세션 사용자 부서로 시작
  useEffect(() => {
    if (!open) return;
    setSelectedDeptId(sesDeptId);
    setUserKeyword('');
    setAppliedUserKeyword('');
  }, [open, sesDeptId]);

  const orgTree = useMemo(
    () => buildOrgTree((orgData?.orgList as unknown as OrgTreeRow[] | undefined) ?? [], sesDeptId),
    [orgData, sesDeptId]
  );
  const defaultExpandedDeptIds = useMemo(
    () => collectDeptPathIds(orgTree, sesDeptId),
    [orgTree, sesDeptId]
  );
  // 참조 고정 — 매 렌더 새 배열이면 DataGrid 가 컬렉션을 리로드해 깜빡인다
  const userRows = useMemo<PopupUserRow[]>(
    () =>
      hasUserCondition ? ((userData?.userList as unknown as PopupUserRow[] | undefined) ?? []) : [],
    [hasUserCondition, userData]
  );

  const handleSelectDept = (deptId: string) => {
    setSelectedDeptId(deptId);
    setUserKeyword('');
    setAppliedUserKeyword('');
  };

  /** 검색 — 검색어가 비면 false (호출부가 MSG00717 안내) */
  const applyUserKeyword = (): boolean => {
    const keyword = userKeyword.trim();
    if (!keyword) return false;
    setSelectedDeptId('');
    setAppliedUserKeyword(keyword);
    return true;
  };

  return {
    sesDivisionId,
    sesUserId,
    isOrgFetching,
    orgTree,
    defaultExpandedDeptIds,
    userRows,
    userColumns: staticColumns.userList,
    userKeyword,
    setUserKeyword,
    applyUserKeyword,
    handleSelectDept,
  };
};
