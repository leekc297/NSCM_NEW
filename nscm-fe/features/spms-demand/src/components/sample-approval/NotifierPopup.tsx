import type { FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import { CellType } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomDialog } from '@shared/components';
import { useTabProcQuery } from '@shared/hooks';
import { Button, InputField, ProgressIndicator } from '@shared/lges';
import { FunctionSearchIcon } from '@shared/lges-icons';
import { useMessageStore, useTabid } from '@shared/stores';

import { toText } from '../../lib/call-proc';
import { collectCheckedRows, DataGrid, restoreMultiRangeSelection } from '../../lib/grid';
import type { PopupUserRow } from '../../pages/project-registration/project-registration.types';
import { OrgTree } from '../auth-management-popup/OrgTree';

import styles from './NotifierPopup.module.scss';
import { callSaveNotifierLine } from './sampleApproval.api';
import {
  APPROVAL_LBL as LBL,
  APPROVAL_MSG as MSG,
  APPROVAL_SHEETS as SHEETS,
  NOTIFIER_DIVS,
  type SampleApprovalMenuId,
} from './sampleApproval.constants';
import { renumberNotifiers, toApprovalLinePayload } from './sampleApproval.payload';
import type { ApprovalUserRow, SelectedApproval } from './sampleApproval.types';
import { useOrgUserPicker } from './useOrgUserPicker';

// ⭐ SDM 샘플 품의 공용 통보자 지정 팝업 (SDM2050 / SDM2060 — 두 설계서 같은 '공통 화면') — 설계서 [통보자지정 팝업]/[통보자지정] 시트.
//   menuId = 호출 화면 메뉴 — 그 메뉴의 notiLine 시트로 조회·저장한다 (SP 는 둘 다 PKG_SDM2050).
//   좌 = 조직도(공용 OrgTree) / 중 = 목록(사용자 그리드, 체크) / ▶ ◀ / 우 = 통보자 그리드(체크) / 하단 [초기화][취소][저장].
//   - 통보자 초기값 = notiLine SEARCH (⚠ SP 목업 — 세션 사용자 1행)
//   - ▶ = 목록 체크 사용자 추가(이미 있으면 MSG00715) / ◀ = 통보자 체크 행 제거. 순번 1..n (utils renumberNotifiers)
//   - [저장] = notiLine SAVE (행 컬럼 '^' 벌크 1건, 전체 'I', 구분 NOTI) → 성공 시 onSaved (페이지 재조회) + 닫기
//   ⚠ 설계서의 "(통보선 리스트 조회) P_SDM2050_GET_NOTIFIER_LINE_LIST" 는 PKG 에 없어 두지 않았다.

interface Props {
  /** 호출 화면 메뉴 (SDM2050 / SDM2060) */
  menuId: SampleApprovalMenuId;
  open: boolean;
  target: SelectedApproval | null;
  /** 'POP2 Approver List' 메타 */
  staticColumns?: RawFlexGridColumnConfig[];
  onClose: () => void;
  onSaved: () => void;
}

export const NotifierPopup = ({ menuId, open, target, staticColumns, onClose, onSaved }: Props) => {
  const { t } = useTranslation();
  const tabId = useTabid();
  const setAlert = useMessageStore(state => state.setAlert);
  const setToast = useMessageStore(state => state.setToast);
  const picker = useOrgUserPicker(open);
  const { sesDivisionId } = picker;

  const userGridRef = useRef<FlexGridType<PopupUserRow>>();
  const notiGridRef = useRef<FlexGridType<ApprovalUserRow>>();
  const [rows, setRows] = useState<ApprovalUserRow[]>([]);

  // ⭐ 필터 참조 고정 — 의존성은 원시값(호출부가 target 객체를 매 렌더 새로 만들어도 쿼리 키가 안 바뀐다)
  const targetDpjtCode = target?.dpjtCode ?? '';
  const targetDpjtBuildNo = target?.dpjtBuildNo ?? '';
  const targetAprId = target?.aprId ?? '';
  const hasTarget = !!target;
  const lineFilters = useMemo(
    () =>
      hasTarget
        ? {
            dpjtCode: targetDpjtCode,
            dpjtBuildNo: targetDpjtBuildNo,
            aprId: targetAprId,
            sesDivisionId,
          }
        : undefined,
    [hasTarget, targetDpjtCode, targetDpjtBuildNo, targetAprId, sesDivisionId]
  );
  const { data: lineData, isFetching: isLineFetching } = useTabProcQuery<
    SampleApprovalMenuId,
    SHEETS.NOTI_LINE
  >({
    menuId,
    sheetName: SHEETS.NOTI_LINE,
    tabId,
    filters: lineFilters,
    enabled: open && !!lineFilters,
    queryOptions: { staleTime: 0 },
  });
  const serverRows = useMemo<ApprovalUserRow[]>(
    () =>
      renumberNotifiers(
        ((lineData?.data as unknown as Partial<ApprovalUserRow>[] | undefined) ?? []).map(row => ({
          APR_ORD: '',
          APR_DIVS: NOTIFIER_DIVS,
          USER_ID: toText(row.USER_ID),
          USER_NAME: toText(row.USER_NAME),
          JOB_CODE: toText(row.JOB_CODE),
          JOB_NAME: toText(row.JOB_NAME),
          DEPT_ID: toText(row.DEPT_ID),
          DEPT_NAME: toText(row.DEPT_NAME),
        }))
      ),
    [lineData]
  );

  useEffect(() => {
    if (!open) return;
    setRows(serverRows);
  }, [open, serverRows]);

  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  const handleSearchUser = () => {
    if (!picker.applyUserKeyword()) {
      void setAlert({
        type: 'alert',
        content: t(MSG.USER_KEYWORD_REQUIRED, '_사용자ID 혹은 이름을 입력해주세요.'),
      });
    }
  };

  const addUsers = (checked: PopupUserRow[]) => {
    if (checked.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    const existing = new Set(rows.map(row => toText(row.USER_ID)));
    if (checked.some(user => existing.has(toText(user.USER_ID)))) {
      void setAlert({
        type: 'alert',
        content: t(MSG.USER_ALREADY_IN_LIST, '_사용자는 입력 리스트에 이미 존재합니다.'),
      });
      return;
    }
    const additions: ApprovalUserRow[] = checked.map(user => ({
      APR_ORD: '',
      APR_DIVS: NOTIFIER_DIVS,
      USER_ID: toText(user.USER_ID),
      USER_NAME: toText(user.USER_NAME),
      JOB_CODE: toText(user.JOB_CODE),
      JOB_NAME: toText(user.JOB_NAME),
      DEPT_ID: toText(user.DEPT_ID),
      DEPT_NAME: toText(user.DEPT_NAME),
    }));
    setRows(renumberNotifiers([...rows, ...additions]));
  };

  const removeUsers = (checked: ApprovalUserRow[]) => {
    if (checked.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    const removeIds = new Set(checked.map(row => toText(row.USER_ID)));
    setRows(renumberNotifiers(rows.filter(row => !removeIds.has(toText(row.USER_ID)))));
  };

  const handleSave = () => {
    if (!target) return;
    const payload = toApprovalLinePayload(rows, { ...target, sesDivisionId });
    if (!payload) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    void (async () => {
      if (
        !(await setAlert({ type: 'confirm', content: t(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?') }))
      )
        return;
      const result = await callSaveNotifierLine(menuId, payload);
      if (!result.ok) {
        void setAlert({
          type: 'alert',
          content: result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        return;
      }
      if (result.event === 0) {
        void setAlert({ type: 'alert', content: t(MSG.NO_CHANGES, '_수정한 내용이 없습니다.') });
        return;
      }
      setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
      onSaved();
      onClose();
    })();
  };

  // 더블클릭 = 그 행 1명을 ▶ / ◀ — initialized 는 그리드당 1회라 최신 rows 로 도는 함수를 ref 로 부른다
  const addUsersRef = useRef(addUsers);
  addUsersRef.current = addUsers;
  const removeUsersRef = useRef(removeUsers);
  removeUsersRef.current = removeUsers;

  const handleUserGridInitialized = useCallback((grid: FlexGridType) => {
    restoreMultiRangeSelection(grid);
    grid.hostElement.addEventListener('dblclick', ev => {
      const ht = grid.hitTest(ev);
      if (ht.panel !== grid.cells || ht.row < 0) return;
      const user = grid.rows[ht.row]?.dataItem as ApprovalUserRow | undefined;
      if (user) addUsersRef.current([user]);
    });
    grid.hostElement.addEventListener('click', function (e) {
      const ht = grid.hitTest(e);
      if (ht.cellType === CellType.Cell) {
        const rowNum = Number(grid.selectedRanges[0].row);
        const rowNum2 = Number(grid.selectedRanges[0].row2);
        if (rowNum > rowNum2) {
          for (let i = rowNum2; i <= rowNum; i++) {
            const rowItem = grid.rows[i];
            rowItem.isSelected = !rowItem.isSelected;
          }
        } else if (rowNum2 > rowNum) {
          for (let i = rowNum; i <= rowNum2; i++) {
            const rowItem = grid.rows[i];
            rowItem.isSelected = !rowItem.isSelected;
          }
        } else {
          const rowItem = grid.rows[ht.row];
          rowItem.isSelected = !rowItem.isSelected;
        }
      }
    });
  }, []);

  const handleApprovalGridInitialized = useCallback((grid: FlexGridType) => {
    restoreMultiRangeSelection(grid);
    grid.hostElement.addEventListener('dblclick', ev => {
      const ht = grid.hitTest(ev);
      if (ht.panel !== grid.cells || ht.row < 0) return;
      const user = grid.rows[ht.row]?.dataItem as ApprovalUserRow | undefined;
      if (user) removeUsersRef.current([user]);
    });
    grid.hostElement.addEventListener('click', function (e) {
      const ht = grid.hitTest(e);
      if (ht.cellType === CellType.Cell) {
        const rowNum = Number(grid.selectedRanges[0].row);
        const rowNum2 = Number(grid.selectedRanges[0].row2);
        if (rowNum > rowNum2) {
          for (let i = rowNum2; i <= rowNum; i++) {
            const rowItem = grid.rows[i];
            rowItem.isSelected = !rowItem.isSelected;
          }
        } else if (rowNum2 > rowNum) {
          for (let i = rowNum; i <= rowNum2; i++) {
            const rowItem = grid.rows[i];
            rowItem.isSelected = !rowItem.isSelected;
          }
        } else {
          const rowItem = grid.rows[ht.row];
          rowItem.isSelected = !rowItem.isSelected;
        }
      }
    });
  }, []);

  const handleAdd = () => {
    const checked = collectCheckedRows<PopupUserRow>(userGridRef.current);
    if (checked.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    addUsers(checked);
  };

  const handleRemove = () => {
    const checked = collectCheckedRows<ApprovalUserRow>(notiGridRef.current);
    if (checked.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    removeUsers(checked);
  };

  return (
    <CustomDialog
      open={open}
      size={980}
      height={640}
      disableScale
      type='modal'
      position='basic'
      handleClose={onClose}
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{t(LBL.NOTIFIER_POPUP_TITLE, '_통보자 지정')}</h2>
        </div>
      }
      customContentArea={
        <div className={styles.wrapper}>
          <ProgressIndicator
            shape='circular'
            apprearance='infinite'
            open={picker.isOrgFetching || isLineFetching}
            placement='parent'
          />
          <div className={styles.searchBar}>
            <div className={styles.userSearch}>
              <span>{t(LBL.USER_SEARCH, '_User ID(Name)')}</span>
              <InputField
                allowHangul
                value={picker.userKeyword}
                onChange={event => picker.setUserKeyword(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter') handleSearchUser();
                }}
              />
            </div>
            <Button
              appearance='contained'
              priority='normal'
              size='medium'
              iconComponent={<FunctionSearchIcon appearance='lined' iconSize={20} />}
              onClick={handleSearchUser}
            >
              {t(LBL.SEARCH, 'Search')}
            </Button>
          </div>
          <div className={styles.workspace}>
            <div className={styles.orgTreePanel}>
              <OrgTree
                nodes={picker.orgTree}
                onSelect={picker.handleSelectDept}
                defaultExpandedDeptIds={picker.defaultExpandedDeptIds}
                className={styles.orgTree}
              />
            </div>
            <div className={styles.gridPanel}>
              <div className={styles.panelTitle}>{t(LBL.USER_LIST, '_User List')}</div>
              <DataGrid<PopupUserRow>
                gridRef={userGridRef}
                itemsSource={picker.userRows}
                staticColumns={picker.userColumns}
                useCheckbox
                isReadOnly
                excludeFromDirtyCheck
                initialized={handleUserGridInitialized}
              />
            </div>
            <div className={styles.transferButtons}>
              <Button
                appearance='outlined'
                priority='normal'
                size='small'
                buttonLabel='▶'
                aria-label='add'
                onClick={handleAdd}
              />
              <Button
                appearance='outlined'
                priority='normal'
                size='small'
                buttonLabel='◀'
                aria-label='remove'
                onClick={handleRemove}
              />
            </div>
            <div className={styles.gridPanel}>
              <div className={styles.panelTitle}>{t(LBL.NOTIFIER_LIST, '_통보자')}</div>
              {visibleColumns.length > 0 && (
                <DataGrid<ApprovalUserRow>
                  key={visibleColumns.map(c => c.colNm).join(',')}
                  gridRef={notiGridRef}
                  itemsSource={rows}
                  staticColumns={visibleColumns}
                  useCheckbox
                  isReadOnly
                  excludeFromDirtyCheck
                  allowSorting={false}
                  initialized={handleApprovalGridInitialized}
                />
              )}
            </div>
          </div>
          <div className={styles.buttonWrapper}>
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel={t(LBL.RESET, '_초기화')}
              onClick={() => setRows(serverRows)}
            />
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel={t(LBL.CANCEL, '_취소')}
              onClick={onClose}
            />
            <Button
              appearance='contained'
              priority='primary'
              size='medium'
              buttonLabel={t(LBL.SAVE, '_저장')}
              onClick={handleSave}
            />
          </div>
        </div>
      }
    />
  );
};
