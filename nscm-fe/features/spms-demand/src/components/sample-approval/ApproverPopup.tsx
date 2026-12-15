import type {
  CellRangeEventArgs,
  FlexGrid as FlexGridType,
  FormatItemEventArgs,
  HitTestInfo,
} from '@mescius/wijmo.grid';
import {
  AllowDragging,
  CellRange,
  CellType,
  HeadersVisibility,
  SelectionMode,
} from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomDialog, CustomDropdown } from '@shared/components';
import { useTabProcQuery } from '@shared/hooks';
import { Button, InputField, ProgressIndicator } from '@shared/lges';
import { FunctionSearchIcon } from '@shared/lges-icons';
import { useMessageStore, useTabid } from '@shared/stores';

import { toText } from '../../lib/call-proc';
import { collectCheckedRows, DataGrid, restoreMultiRangeSelection } from '../../lib/grid';
import type { PopupUserRow } from '../../pages/project-registration/project-registration.types';
import { OrgTree } from '../auth-management-popup/OrgTree';

import styles from './ApproverPopup.module.scss';
import {
  callDeleteApprovalLineList,
  callSaveApprovalLine,
  callSaveApprovalLineList,
  type CallProcResult,
} from './sampleApproval.api';
import {
  APPROVAL_LBL as LBL,
  APPROVAL_MSG as MSG,
  APPROVAL_SHEETS as SHEETS,
  APR_DIVS,
  APR_DIVS_BINDING,
  APR_DIVS_OPTIONS,
  type SampleApprovalMenuId,
} from './sampleApproval.constants';
import {
  isDrafterRow,
  renumberApprovers,
  toApprovalLineListPayload,
  toApprovalLinePayload,
  toLoadedApprovalLine,
} from './sampleApproval.payload';
import type { ApprovalUserRow, AprLineListRow, SelectedApproval } from './sampleApproval.types';
import { useOrgUserPicker } from './useOrgUserPicker';

/** wijmo _MouseHandler 비공개 필드 중 행 D&D 우회에 쓰는 것만 */
interface WijmoMouseHandler {
  _htDown: HitTestInfo | null;
  _dragSrc: Element | null;
  _hitTest: (e: MouseEvent) => HitTestInfo;
}

// ⭐ SDM 샘플 품의 공용 결재자 지정 팝업 (SDM2050 / SDM2060 — 두 설계서 같은 '공통 화면') — 설계서 [결재자지정 팝업]/[결재자지정] 시트.
//   menuId = 호출 화면 메뉴 — 그 메뉴의 aprLine / aprLineList / myAprLine 시트로 조회·저장한다 (SP 는 둘 다 PKG_SDM2050).
//   좌 = 조직도(공용 OrgTree) / 중 = 목록(사용자 그리드, 체크) / 결재방법 라디오 + ▶ ◀ / 우 = 결재선 정보
//   (사용자 결재선 콤보 + [삭제], 결재선 그리드(순서·구분·이름·직책·부서·ID), 결재선명 + [저장]) / 하단 [초기화][취소][저장].
//   - 결재선 초기값 = aprLine SEARCH (1순위 기안자 = 세션 사용자, SP 가 '기안' 리터럴). 기안 행은 고정(이동·삭제·구분 편집 불가 — 2.1)
//   - ▶ = 목록 체크 사용자를 결재방법(라디오) 구분으로 추가 (이미 있으면 MSG00715). ◀ = 결재선 체크 행 제거(기안 제외)
//   - 순번 = 추가/제거/이동 때마다 FE 재번호 — 1..n, 마지막 '최종' (2.2 — utils renumberApprovers)
//   - Drag & Drop 행 이동 (2.3) = wijmo AllowDragging.Rows (공용 DataGrid 는 None 으로 초기화하므로 initialized 에서 켠다).
//     기안 행 드래그는 취소, 드롭으로 기안 행이 밀려나면 맨 위로 되돌린 뒤 재번호.
//     본문 셀도 행 헤더와 똑같이 끌어 옮긴다 (mousemove 로 여러 행이 범위 선택되지 않음 — handleLineGridInitialized 의
//     mousedown _htDown 바꿔치기/_hitTest 우회 참고)
//   - 구분(APR_DIVS) 셀 = 메타 FPComboBox 'SpmsAprDivs'(INPUT_TP 'M') — 그리드 편집기로 바꾼다 (기안 행 제외)
//   - [저장] = aprLine SAVE (행 컬럼 '^' 벌크 1건, 전체 'I') → 성공 시 onSaved (페이지 재조회) + 닫기
//   - 결재선명 [저장] = aprLineList SAVE 'I' (기안 행 제외) / 사용자 결재선 [삭제] = aprLineList DELETE (P_SDM2050_DELETE_APPROVAL_LINE_LIST)
//     — 둘 다 성공 시 사용자 결재선 콤보(aprLineList SEARCH)를 다시 조회한다
//   - 사용자 결재선 콤보 선택 = myAprLine SEARCH (P_SDM2050_GET_MY_APPROVAL_LINE — 기안 + 저장된 결재자) 로 결재선 그리드를 바꾼다
//   ⚠ 목업의 [결재선 Guidance] 버튼은 대응 SP·문서가 없어 두지 않았다.

interface Props {
  /** 호출 화면 메뉴 (SDM2050 / SDM2060) */
  menuId: SampleApprovalMenuId;
  open: boolean;
  target: SelectedApproval | null;
  /** 'POP1 Approver List' 메타 */
  staticColumns?: RawFlexGridColumnConfig[];
  onClose: () => void;
  onSaved: () => void;
}

export const ApproverPopup = ({ menuId, open, target, staticColumns, onClose, onSaved }: Props) => {
  const { t } = useTranslation();
  const tabId = useTabid();
  const setAlert = useMessageStore(state => state.setAlert);
  const setToast = useMessageStore(state => state.setToast);
  const picker = useOrgUserPicker(open);
  const { sesDivisionId } = picker;

  const userGridRef = useRef<FlexGridType<PopupUserRow>>();
  const lineGridRef = useRef<FlexGridType<ApprovalUserRow>>();

  const [rows, setRows] = useState<ApprovalUserRow[]>([]);
  const [method, setMethod] = useState<string>(APR_DIVS.APPROVAL);
  const [lineCd, setLineCd] = useState('');
  const [lineName, setLineName] = useState('');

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
  // 결재선 정보 — 열 때마다 최신값 (기안자 + 저장된 결재선)
  const { data: lineData, isFetching: isLineFetching } = useTabProcQuery<
    SampleApprovalMenuId,
    SHEETS.APR_LINE
  >({
    menuId,
    sheetName: SHEETS.APR_LINE,
    tabId,
    filters: lineFilters,
    enabled: open && !!lineFilters,
    queryOptions: { staleTime: 0 },
  });
  const listFilters = useMemo(() => ({ sesDivisionId }), [sesDivisionId]);
  const { data: lineListData, refetch: refetchLineList } = useTabProcQuery<
    SampleApprovalMenuId,
    SHEETS.APR_LINE_LIST
  >({
    menuId,
    sheetName: SHEETS.APR_LINE_LIST,
    tabId,
    filters: listFilters,
    enabled: open,
    queryOptions: { staleTime: 0 },
  });
  // 선택한 사용자 결재선 불러오기 — 콤보 값이 바뀔 때마다 조회 (같은 값 재선택은 onChange 없음)
  const myLineFilters = useMemo(
    () => (lineCd ? { aprLnCd: lineCd, sesDivisionId } : undefined),
    [lineCd, sesDivisionId]
  );
  const { data: myLineData, isFetching: isMyLineFetching } = useTabProcQuery<
    SampleApprovalMenuId,
    SHEETS.MY_APR_LINE
  >({
    menuId,
    sheetName: SHEETS.MY_APR_LINE,
    tabId,
    filters: myLineFilters,
    enabled: open && !!myLineFilters,
    queryOptions: { staleTime: 0 },
  });
  useEffect(() => {
    // lineCd '' = 재오픈/초기화로 선택 해제 — 늦게 도착한 이전 결재선 응답이 결재선을 덮지 않게
    if (!myLineData || !lineCd) return;
    setRows(
      toLoadedApprovalLine((myLineData.data as unknown as ApprovalUserRow[] | undefined) ?? [])
    );
  }, [myLineData, lineCd]);

  const serverRows = useMemo<ApprovalUserRow[]>(
    () => renumberApprovers((lineData?.data as unknown as ApprovalUserRow[] | undefined) ?? []),
    [lineData]
  );
  const lineOptions = useMemo(
    () =>
      ((lineListData?.data as unknown as AprLineListRow[] | undefined) ?? []).map(row => ({
        value: toText(row.APR_LN_CD),
        label: toText(row.APR_LN_NM) || toText(row.APR_LN_CD),
      })),
    [lineListData]
  );

  // 열 때(재오픈 포함) + 서버 결재선 도착 시 초안 리셋
  useEffect(() => {
    if (!open) return;
    setRows(serverRows);
    setMethod(APR_DIVS.APPROVAL);
    setLineCd('');
    setLineName('');
  }, [open, serverRows]);

  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  /** 그리드가 지금 보여주는 순서·편집값 (구분 콤보 편집은 그리드 행에만 반영된다) */
  const readGridRows = (): ApprovalUserRow[] => {
    const g = lineGridRef.current;
    const items = g?.collectionView?.items ?? rows;
    return items.map(row => ({ ...row }));
  };

  const handleSearchUser = () => {
    if (!picker.applyUserKeyword()) {
      void setAlert({
        type: 'alert',
        content: t(MSG.USER_KEYWORD_REQUIRED, '_사용자ID 혹은 이름을 입력해주세요.'),
      });
    }
  };

  // ▶ — 목록 체크 사용자를 결재선에 추가 (결재방법 = 라디오 값)
  const addUsers = (checked: PopupUserRow[]) => {
    if (checked.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    const current = readGridRows();
    const existing = new Set(current.map(row => toText(row.USER_ID)));
    if (checked.some(user => existing.has(toText(user.USER_ID)))) {
      void setAlert({
        type: 'alert',
        content: t(MSG.USER_ALREADY_IN_LIST, '_사용자는 입력 리스트에 이미 존재합니다.'),
      });
      return;
    }
    const additions: ApprovalUserRow[] = checked.map(user => ({
      APR_ORD: '',
      APR_DIVS: method,
      USER_ID: toText(user.USER_ID),
      USER_NAME: toText(user.USER_NAME),
      JOB_CODE: toText(user.JOB_CODE),
      JOB_NAME: toText(user.JOB_NAME),
      DEPT_ID: toText(user.DEPT_ID),
      DEPT_NAME: toText(user.DEPT_NAME),
    }));
    setRows(renumberApprovers([...current, ...additions]));
  };

  // ◀ — 결재선 체크 행 제거 (기안 행 제외)
  const removeUsers = (checked: ApprovalUserRow[]) => {
    if (checked.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    const removeIds = new Set(checked.map(row => toText(row.USER_ID)));
    setRows(
      renumberApprovers(
        readGridRows().filter(row => isDrafterRow(row) || !removeIds.has(toText(row.USER_ID)))
      )
    );
  };

  // 처리 결과 공통 — 실패 alert / EVENT 0 = 처리된 건 없음 / 성공 = true
  const applyResult = (result: CallProcResult): boolean => {
    if (!result.ok) {
      void setAlert({
        type: 'alert',
        content: result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return false;
    }
    if (result.event === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_CHANGES, '_수정한 내용이 없습니다.') });
      return false;
    }
    setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
    return true;
  };

  // 사용자 결재선 [삭제] — aprLineList DELETE (결재선 코드) → 성공 시 콤보 재조회
  const handleDeleteLine = () => {
    if (!lineOptions.some(item => item.value === lineCd)) {
      void setAlert({
        type: 'alert',
        content: t(LBL.LINE_NOT_SELECTED, '_결재선을 선택해주세요.'),
      });
      return;
    }
    void (async () => {
      const confirmed = await setAlert({
        type: 'confirm',
        content: t(LBL.CONFIRM_DELETE_LINE, '_선택한 결재선을 삭제하시겠습니까?'),
      });
      if (!confirmed) return;
      const result = await callDeleteApprovalLineList(menuId, { aprLnCd: lineCd, sesDivisionId });
      if (!applyResult(result)) return;
      setLineCd('');
      void refetchLineList();
    })();
  };

  // 결재선명 [저장] — 현재 결재선 행을 이름과 함께 등록 (aprLineList SAVE 'I') → 성공 시 콤보 재조회
  const handleSaveLineName = () => {
    if (!lineName.trim()) {
      void setAlert({
        type: 'alert',
        content: t(LBL.LINE_NAME_REQUIRED, '_결재선명을 입력해주세요.'),
      });
      return;
    }
    const payload = toApprovalLineListPayload(readGridRows(), lineName, sesDivisionId);
    if (!payload) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    void (async () => {
      const result = await callSaveApprovalLineList(menuId, payload);
      if (!applyResult(result)) return;
      setLineName('');
      void refetchLineList();
    })();
  };

  // 하단 [저장] — 결재선 정보 저장 (aprLine SAVE) → 페이지 재조회 + 닫기
  const handleSave = () => {
    if (!target) return;
    const payload = toApprovalLinePayload(readGridRows(), { ...target, sesDivisionId });
    if (!payload) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    void (async () => {
      if (
        !(await setAlert({ type: 'confirm', content: t(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?') }))
      )
        return;
      const result = await callSaveApprovalLine(menuId, payload);
      if (!applyResult(result)) return;
      onSaved();
      onClose();
    })();
  };

  // [초기화] — 서버 결재선으로 되돌린다
  const handleReset = () => {
    setRows(serverRows);
    setMethod(APR_DIVS.APPROVAL);
    setLineCd('');
    setLineName('');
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

  // 드래그 시작 행 index — draggedRow 의 e.row 는 **드롭 위치**라 출발점은 여기서 기억한다
  const dragSrcRowRef = useRef<number>(-1);
  const handleLineGridInitialized = useCallback((grid: FlexGridType) => {
    const g = grid as FlexGridType<ApprovalUserRow>;
    // 행 단위 선택 — dragstart 가 안 뜨는 출발점(기안 행·체크박스 input)에서 끌어도 mousemove 범위 선택이 안 되게
    g.selectionMode = SelectionMode.Row;
    // ⭐ 행 Drag & Drop (설계서 2.3) — 공용 DataGrid 가 None 으로 두므로 여기서 켠다.
    //   wijmo 는 AllowDragging.Rows 가 켜지면 행 헤더 mousemove 로 여러 행을 범위 선택하는 경로를
    //   스스로 끊고(_MouseHandler._mousemove: RowHeader && Rows → 선택 확장 없음) 항상 **한 행**만 끈다.
    g.allowDragging = AllowDragging.Rows;
    // ⭐ 본문 셀 드래그 = 행 헤더 드래그와 동일 (범위 선택 대신 행 이동).
    //   wijmo _MouseHandler(5.20252.44 실측)는 _htDown 이 RowHeader 이면 mousemove 범위 선택을 건너뛰고
    //   (Rows 드래그 켜짐), _dragstart 도 _htDown 이 RowHeader 일 때만 행 D&D 를 탄다. 반면 Cell 이면
    //   mousemove 마다 _mouseSelect 로 **여러 행이 범위 선택**된다. 그래서 wijmo 의 mousedown 처리
    //   (클릭 행 선택) 직후 _htDown 을 같은 행의 행 헤더 hit 으로 바꿔치기한다 — 이후 mousemove·dragstart 가
    //   행 헤더에서 누른 것과 똑같이 굴러간다. _dragover·_drop 의 _hitTest 도 같은 방식으로 우회.
    //   편집 중인 셀은 wijmo 가 _htDown 을 안 세우므로 그대로 둔다.
    //   ponytail: wijmo FlexGrid._mouseHdl(_MouseHandler) 비공개 필드(_htDown/_hitTest/_dragSrc) 의존 — 버전 올릴 때 확인
    const mouseHandler = (g as unknown as { _mouseHdl: WijmoMouseHandler })._mouseHdl;
    // 같은 y, x 만 행 헤더 안으로 옮긴 hit — 그리드 자신의 hitTest 로 만든다 (page 좌표)
    const toRowHeaderHit = (e: MouseEvent): HitTestInfo =>
      g.hitTest(
        g.rowHeaders.hostElement.getBoundingClientRect().left + window.pageXOffset + 1,
        e.pageY
      );
    g.formatItem.addHandler((s: FlexGridType<ApprovalUserRow>, e: FormatItemEventArgs) => {
      if (e.panel !== s.cells) return;
      const draggable = !isDrafterRow(s.rows[e.row]?.dataItem as ApprovalUserRow | undefined);
      e.cell.setAttribute('draggable', draggable ? 'true' : 'false');
    });
    // wijmo 의 mousedown 리스너(같은 hostElement, 버블) 뒤에 등록되므로 wijmo 가 _htDown 을 세운 다음 돈다
    g.hostElement.addEventListener('mousedown', (e: MouseEvent) => {
      if (mouseHandler._htDown?.cellType === CellType.Cell)
        mouseHandler._htDown = toRowHeaderHit(e);
    });
    g.hostElement.addEventListener(
      'dragstart',
      (e: DragEvent) => {
        if (!mouseHandler._htDown) e.preventDefault(); // 편집 중 셀 안 드래그 등 — 브라우저 고스트 드래그 차단
      },
      true // wijmo 의 버블 리스너보다 먼저
    );
    const originalHitTest = mouseHandler._hitTest.bind(mouseHandler);
    mouseHandler._hitTest = (e: MouseEvent) => {
      const ht = originalHitTest(e);
      return mouseHandler._dragSrc && ht.cellType === CellType.Cell ? toRowHeaderHit(e) : ht;
    };
    g.draggingRow.addHandler((s: FlexGridType<ApprovalUserRow>, e: CellRangeEventArgs) => {
      // 기안 행은 고정 (2.1)
      if (isDrafterRow(s.rows[e.row]?.dataItem as ApprovalUserRow | undefined)) {
        e.cancel = true;
        return;
      }
      dragSrcRowRef.current = e.row;
      // 여러 행이 선택된 채 끌기 시작해도 끄는 행 하나로 선택을 접는다 — 여러 행이 함께 움직이는 것처럼 보이지 않게
      s.select(new CellRange(e.row, 0, e.row, Math.max(s.columns.length - 1, 0)), true);
    });
    // ⭐ wijmo 는 바인딩 그리드에서 Row 객체만 옮기고 collectionView.items(= itemsSource) 순서는 건드리지 않는다
    //   (RowCollection 에 moveElement 재정의 없음 — 5.20252 실측). 그래서 items 를 그대로 읽어 setRows 하면
    //   원래 순서로 다시 바인딩돼 드롭이 되돌아갔다. 출발/도착 index 로 React 행 배열을 직접 옮긴다.
    g.draggedRow.addHandler((s: FlexGridType<ApprovalUserRow>, e: CellRangeEventArgs) => {
      const src = dragSrcRowRef.current;
      const dst = e.row;
      dragSrcRowRef.current = -1;
      // initialized 1회 closure — React state(rows)는 닫혀 있으니 그리드 items(구분 콤보 편집 반영본)만 읽는다
      const current = ((s.collectionView?.items as ApprovalUserRow[] | undefined) ?? []).map(
        (row: ApprovalUserRow) => ({ ...row })
      );
      if (src < 0 || src >= current.length || dst < 0 || dst >= current.length) return;
      if (src !== dst) {
        const [moved] = current.splice(src, 1);
        current.splice(dst, 0, moved);
      }
      // 기안 행은 renumberApprovers 가 항상 맨 위로 되돌린다 (기안 위로 떨어뜨려도 순서만 1번이 된다)
      setRows(renumberApprovers(current));
    });
    // 구분 콤보만 편집 — 기안 행은 전부 잠금
    g.beginningEdit.addHandler((s: FlexGridType<ApprovalUserRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const row = s.rows[e.row]?.dataItem as ApprovalUserRow | undefined;
      if (binding !== APR_DIVS_BINDING || isDrafterRow(row)) e.cancel = true;
    });

    g.hostElement.addEventListener('dblclick', ev => {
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
    const checked = collectCheckedRows<ApprovalUserRow>(lineGridRef.current).filter(
      row => !isDrafterRow(row)
    );
    if (checked.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    removeUsers(checked);
  };

  return (
    <CustomDialog
      open={open}
      size={1240}
      height={760}
      disableScale
      // 구분 셀 콤보(dataMap) ListBox 가 다이얼로그 밖에 붙어 MUI 포커스 트랩이 선택값을 버린다 (CustomDialog 주석)
      disableEnforceFocus
      type='modal'
      position='basic'
      handleClose={onClose}
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{t(LBL.APPROVER_POPUP_TITLE, '_결재자 지정')}</h2>
        </div>
      }
      customContentArea={
        <div className={styles.wrapper}>
          <ProgressIndicator
            shape='circular'
            apprearance='infinite'
            open={picker.isOrgFetching || isLineFetching || isMyLineFetching}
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
            {/* 조직도 — 부서를 고르면 그 부서 사용자 목록이 가운데에 뜬다 */}
            <div className={styles.orgTreePanel}>
              <OrgTree
                nodes={picker.orgTree}
                onSelect={picker.handleSelectDept}
                defaultExpandedDeptIds={picker.defaultExpandedDeptIds}
                className={styles.orgTree}
              />
            </div>
            {/* 목록 — 체크 후 ▶ 로 결재선에 추가 */}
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
            {/* 결재방법 + 이동 버튼 */}
            <div className={styles.transferColumn}>
              <div className={styles.methodBox}>
                <div className={styles.methodTitle}>{t(LBL.APPROVAL_METHOD, '_결재방법')}</div>
                {APR_DIVS_OPTIONS.map(option => (
                  <label key={option.value} className={styles.methodOption}>
                    <input
                      type='radio'
                      name={`${menuId}-apr-method`}
                      value={option.value}
                      checked={method === option.value}
                      onChange={() => setMethod(option.value)}
                    />
                    {option.label}
                  </label>
                ))}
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
            </div>
            {/* 결재선 정보 */}
            <div className={styles.linePanel}>
              <div className={styles.panelTitle}>{t(LBL.APPROVAL_LINE_INFO, '_결재선 정보')}</div>
              <div className={styles.lineSelectRow}>
                <span className={styles.rowLabel}>
                  {t(LBL.USER_APPROVAL_LINE, '_사용자 결재선')}
                </span>
                <CustomDropdown
                  className={styles.lineCombo}
                  value={lineCd}
                  options={lineOptions}
                  placeholder={t(LBL.SELECT_PLACEHOLDER, '-- 선택 --')}
                  onChange={(_, value) => setLineCd(value)}
                />
                <Button
                  appearance='outlined'
                  priority='normal'
                  size='small'
                  buttonLabel={t(LBL.DELETE, '_삭제')}
                  onClick={handleDeleteLine}
                />
              </div>
              <div className={styles.hint}>
                {t(LBL.DRAG_HINT, '_ⓘ결재자 순서 변경은 Drag & Drop 으로 가능합니다.')}
              </div>
              <div className={styles.lineGrid}>
                {visibleColumns.length > 0 && (
                  <DataGrid<ApprovalUserRow>
                    key={visibleColumns.map(c => c.colNm).join(',')}
                    gridRef={lineGridRef}
                    itemsSource={rows}
                    staticColumns={visibleColumns}
                    useCheckbox
                    excludeFromDirtyCheck
                    allowSorting={false}
                    headersVisibility={HeadersVisibility.All}
                    initialized={handleLineGridInitialized}
                  />
                )}
              </div>
              <div className={styles.lineNameRow}>
                <span className={styles.rowLabel}>{t(LBL.APPROVAL_LINE_NAME, '_결재선명')}</span>
                <InputField
                  allowHangul
                  value={lineName}
                  size='small'
                  onChange={event => setLineName(event.target.value)}
                />
                <Button
                  appearance='outlined'
                  priority='normal'
                  size='small'
                  buttonLabel={t(LBL.SAVE, '_저장')}
                  onClick={handleSaveLineName}
                />
              </div>
            </div>
          </div>
          <div className={styles.buttonWrapper}>
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel={t(LBL.RESET, '_초기화')}
              onClick={handleReset}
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
