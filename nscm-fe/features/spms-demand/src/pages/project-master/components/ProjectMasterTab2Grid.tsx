import type { FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { CellType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import {
  type MutableRefObject,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { apiClient } from '@foundation/apis';
import { BUTTON_TYPE } from '@foundation/constants';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { useSessionStore } from '@shared/stores';

import { colorTypeColumnOf, TagLayer, type TagLayerHandle } from '../../../components/tag-layer';
import { UserSearchPopup } from '../../../components/user-search-popup';
import { DataGrid, keepDateFilterDisplay, keepDivisionCodeDisplay } from '../../../lib/grid';
import {
  DISABLE_CHECK,
  DISABLE_YN_BINDING,
  MODAL_ATTR,
  TAG_ATTR,
  TAG_SOURCE,
  MGMT_ID_BINDING,
  MGMT_USER_BINDING,
  MGMT_DEPT_BINDING,
  REG_STR_BINDING,
  MENU_ID as SDM5010_MENU_ID,
  SHEETS as SDM5010_SHEETS,
  MOD_YN_BINDING,
} from '../project-master.constants';
import type { PopupUserRow } from '../project-master.types';
import type { Tab2Row } from '../project-master.types';
import styles from '../ProjectMaster.module.scss';
import {
  isCellEditableTab2,
  isDisableToggleable,
  isEditableInputTp,
} from '../utils/project-master.editLock';
import { toDisplayDate } from '../utils/project-master.validate';
import { toText } from '../utils/project-master.value';

// ⭐ SDM5010 TAB2 '프로젝트 Master 관리' 그리드 — 정적 24컬럼(계약 ④) admin 메타 100% 주도 (hook #113).
//   - 편집 = 개발현황(DPJT_DEVELOP_STATUS — FPComboBox `DpjtDevelopStatus`) + 비활성(DISABLE_YN —
//     FPCheckBox) **2컬럼만** (P-12 — 계약 ④ IO 재지정 축. 나머지 전 컬럼 'S' 잠금).
//   - 개발현황 콤보 편집 확정 = EditTracker 가 CRUD_TYPE 'M' 마킹 → [저장] 대상 축 (E19/E20).
//   - DISABLE_YN 체크 (계약 ⑥) : 서버 문자열 CHECKED/UNCHECKED 렌더 + 클릭 토글 + CRUD_TYPE 'M'
//     수동 마킹 (편집기 경유 금지 — beginningEdit cancel. 값은 서버 문자열 그대로 왕복).
//   - TAG/FPModal(권한관리 링크)/DATE 표시 = TAB1 동일 규약 (E08/E24).

interface Props {
  rows: Tab2Row[];
  gridRef: Ref<FlexGridType<Tab2Row>>;
  gridFilterRef?: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef?: MutableRefObject<EditTracker | undefined>;
  excludeFromDirtyCheck?: boolean;
  divisionId: string;
  staticColumns?: RawFlexGridColumnConfig[];
  onAuthRegCellClick?: (row: Tab2Row) => void;
  isEditable: boolean;
}

export const ProjectMasterTab2Grid = ({
  rows,
  gridRef,
  gridFilterRef,
  editTrackerRef,
  excludeFromDirtyCheck,
  divisionId,
  staticColumns,
  isEditable,
  onAuthRegCellClick,
}: Props) => {
  const { t } = useTranslation();
  const tagLayerRef = useRef<TagLayerHandle>(null);
  const isEditableRef = useRef(isEditable);
  isEditableRef.current = isEditable;

  // ⭐ 정적 컬럼 — admin 메타 100% 주도 (visible/display 2 boolean 만. FALLBACK 금지)
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );
  const staticBindingSet = useMemo(
    () => new Set(visibleColumns.map(c => c.colNm)),
    [visibleColumns]
  );

  // ===== Grid 콤보 — 메타(FPComboBox + cellCboDataTp) 기반, 공용 DataGrid 파이프라인 단일 원천
  //   (TAB1 동일 — comboParams 만 전달. DpjtDevelopStatus 는 독립 lookup CF-19,
  //   @divisionId 토큰 없는 콤보는 전달해도 무해).
  //   ⚠ 화면 자체 useTabComboQueries + updatedLayout dataMap 재대입(구 hook #93 방식)은 금지 —
  //   공용 파이프라인이 대입하는 dataMap 과 서로 덮어쓰며 invalidate 를 반복해 상태(TAG) 컬럼이
  //   pill ↔ raw 로 계속 깜빡였다 (2026-09-02 실증 — TAB2 에서만 재현되던 원인).
  const comboParams = useMemo(() => ({ divisionId: `'${divisionId || 'ALL'}'` }), [divisionId]);

  // ⭐ 메타 ref 미러 — 핸들러가 effect 안에서 등록되므로 최신 메타를 ref 로 본다
  const inputTpRef = useRef<Map<string, string | undefined>>(new Map());
  inputTpRef.current = new Map(
    visibleColumns.map(c => [c.colNm, c.inputTpCd as string | undefined])
  );
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));

  // ⭐ 페이지 콜백 ref 미러 — effect 의존성에서 빼 클릭→페이지 리렌더마다 핸들러 재등록 +
  //   invalidate(true) 전체 재그리기(깜빡임)가 나는 것을 막는다 (datagrid-rerender-flicker)
  const onAuthRegCellClickRef = useRef(onAuthRegCellClick);
  onAuthRegCellClickRef.current = onAuthRegCellClick;

  // ⭐ TAB1 동일 처방(#83-88) — gridRef.current 직접 참조 effect 는 재실행 타이밍에 그리드가
  //   미준비면 조용히 bail 해, cleanup 으로 지운 핸들러(formatItem TAG/편집색 포함)가 재등록되지
  //   않은 채 남는다(상태 pill ↔ raw 텍스트가 번갈아 보이던 원인). initialized 를 state 로 받아
  //   등록 effect 를 그 뒤에 다시 태운다.
  const [gridControl, setGridControl] = useState<FlexGridType<Tab2Row> | null>(null);

  const handleGridInitialized = useCallback(
    (grid: FlexGridType<Tab2Row>) => {
      keepDivisionCodeDisplay(grid); // 인스턴스당 1회 (WeakSet) — 여기서 등록
      // DATE 원형(FPDate* 메타) 컬럼 값 필터 목록도 셀 표시와 같은 'YYYY.MM.DD' (시분초 원문 노출 방지)
      keepDateFilterDisplay(gridFilterRef?.current, binding =>
        toText(colMetaRef.current.get(binding)?.cellCtrlObjTpCd).startsWith('FPDate')
      );
      setGridControl(grid);
    },
    [gridFilterRef]
  );
  const [picTarget, setPicTarget] = useState<{ row: number; col: number } | null>(null);
  const [picTargetDept, setPicTargetDept] = useState<string>('');

  // ===== grid 핸들러 =====
  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders || !g.columnHeaders.rows) return;

    if (g.alternatingRowStep !== 1) g.alternatingRowStep = 1; // zebra (#95)

    const toggleClass = (el: HTMLElement, cls: string, on: boolean) => {
      if (on) el.classList.add(cls);
      else el.classList.remove(cls);
    };
    // ===== PIC 담당자 — 붙여넣기/직접 입력으로 ID 가 들어오면 표시 이름(PIC_USER_NAME)을 맞춘다 =====
    //   셀 값 = ID(저장 대상), 표시는 formatItem 이 PIC_USER_NAME 을 그린다. 팝업 경로(handlePicSelect)만
    //   이름을 실었고 붙여넣기/타이핑은 이름이 없어 ID 가 그대로 보였다 (2026-09-09 리포트). 이전 이름은 즉시
    //   비운다(다른 ID 위에 옛 이름이 남는 사고 방지). 이름 원천 = ① 같은 그리드의 같은 ID 행(행 복사 시나리오)
    //   ② SDM1010 사용자 조회 SP(popupUser — UserSearchPopup 과 같은 SP) ID 검색. 못 찾으면 '' → ID 가 보인다
    //   (없는 ID 를 이름처럼 감추지 않는다).

    let alive = true;
    const resolvePicName = async (id: string): Promise<string> => {
      if (!id) return '';
      const source = (g.collectionView?.sourceCollection ?? []) as unknown as Tab2Row[];
      const local = source.find(
        r => toText(r[MGMT_ID_BINDING]) === id && toText(r[MGMT_USER_BINDING]) !== ''
      );
      if (local) return toText(local[MGMT_USER_BINDING]);
      try {
        const session = useSessionStore.getState().session;
        const response = await apiClient.callProc<SDM5010_MENU_ID, SDM5010_SHEETS.POPUP_USER>(
          SDM5010_MENU_ID,
          SDM5010_SHEETS.POPUP_USER,
          BUTTON_TYPE.SEARCH,
          {
            userInfo: id,
            deptId: '',
            adminUserId: '',
            includeAdminYn: 'Y',
            sesDivisionId: session.div ?? '',
            sesUserId: session.userId ?? '',
          }
        );
        const users = (response.result?.userList as unknown as PopupUserRow[] | undefined) ?? [];
        return toText(users.find(u => toText(u.USER_ID) === id)?.USER_NAME);
      } catch {
        return ''; // 조회 실패 — ID 표시 유지 (console 금지 룰)
      }
    };

    const formatHandler = (_s: FlexGridType<Tab2Row>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      if (!staticBindingSet.has(binding)) return;
      const rowItem = g.rows[e.row]?.dataItem as Tab2Row | undefined;
      const meta = colMetaRef.current.get(binding);
      if (!rowItem || !meta) return;
      const rec = rowItem as Record<string, unknown>;
      const ctrlType = (meta.cellCtrlObjTpCd as unknown as string) ?? '';

      // ⚠ 편집 중 셀은 건드리지 않는다 — 삽입된 편집기 <input> 이 지워지는 사고 방어 (DMF0044 계보)
      const isEditing = g.editRange?.contains(e.row, e.col) ?? false;
      const isTagColumn = meta.attribute1 === TAG_ATTR;

      if (!isTagColumn || isEditing) {
        tagLayerRef.current?.clear(e.cell);
      }
      toggleClass(
        e.cell,
        styles.authRegistrationLink,
        ctrlType === 'FPModal' && binding === REG_STR_BINDING && toText(rec[MOD_YN_BINDING]) === 'Y'
      );
      toggleClass(
        e.cell,
        styles.disableCheckboxCell,
        ctrlType === 'FPCheckBox' && toText(rec[MOD_YN_BINDING]) === 'Y'
      );

      // ⭐ TAG 렌더 — 표시 = TAG_SOURCE NAME 컬럼 / 색 = COLOR_TYPE 컬럼 데이터 주도 (TAB1 동일 규약)
      if (isTagColumn && !isEditing) {
        const src = TAG_SOURCE[binding];
        const text = toText(
          (src ? rec[src.name] : undefined) ?? rec[`${binding}_NAME`] ?? rec[binding] ?? ''
        );
        const colorType = toText(
          (src ? rec[src.color] : undefined) ?? rec[colorTypeColumnOf(binding)] ?? ''
        );
        if (text !== '') {
          tagLayerRef.current?.apply(e.cell, text, colorType);
        } else {
          tagLayerRef.current?.clear(e.cell);
        }
        return;
      }

      if (ctrlType === 'FPModal' && binding === MGMT_ID_BINDING) {
        toggleClass(e.cell, 'wj-cell-editable', toText(rec[MOD_YN_BINDING]) === 'Y');
        toggleClass(e.cell, 'wj-cell-popup', toText(rec[MOD_YN_BINDING]) === 'Y');
        if (toText(rec[MOD_YN_BINDING]) !== 'Y') {
          e.cancel = true;
        }
        return;
      }

      // ⭐ FPModal 셀 (권한관리 링크 — E08) : SP '권한관리' 리터럴 값 → 링크 렌더
      if (ctrlType === 'FPModal' && binding === REG_STR_BINDING) {
        toggleClass(e.cell, 'wj-cell-popup', rowItem[MOD_YN_BINDING] === 'Y');
        const label = toText(rec[binding]);
        e.cell.textContent = label;
        return;
      }

      // ⭐ FPCheckBox 셀 (DISABLE_YN — 계약 ⑥) : 서버 문자열 CHECKED/UNCHECKED 렌더 + 편집색
      if (ctrlType === 'FPCheckBox') {
        const v = toText(rec[binding]);
        e.cell.textContent = '';
        e.cell.style.textAlign = 'center';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = styles.disableCheckbox;
        cb.checked = v === DISABLE_CHECK.CHECKED;
        cb.disabled = !isDisableToggleable(v) || toText(rec[MOD_YN_BINDING]) !== 'Y';
        cb.tabIndex = -1;
        e.cell.appendChild(cb);
        toggleClass(
          e.cell,
          'wj-cell-editable',
          isDisableToggleable(v) && toText(rec[MOD_YN_BINDING]) === 'Y'
        ); // 편집 2컬럼 Yellow (#95)
        if (rowItem[MOD_YN_BINDING] !== 'Y') {
          e.cancel = true;
        }
        return;
      }

      // ⭐ DATE 원형(ISO 직렬화) 커서 컬럼 표시 — 'YYYY.MM.DD' (FPDate* 메타 — 하드코딩 목록 금지)
      if (ctrlType.startsWith('FPDate') && !isEditing) {
        const text = toDisplayDate(rec[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
        // 공용 setCellTooltip 은 이 핸들러보다 먼저 돌아 원문('YYYY-MM-DD HH:mm:ss')을 title 에
        //   박는다(useEffect 등록 = initialized 뒤). 툴팁도 표시값과 맞춘다 (SDM1020 동일 처방).
        if (text) e.cell.title = text;
        else e.cell.removeAttribute('title');
      }

      // ⭐ 편집 색 — 편집 게이트와 **같은 함수**(isCellEditableTab2) 사용 (#95 — P-12 2컬럼 Yellow)
      const inputTp = inputTpRef.current.get(binding);
      const editable = isCellEditableTab2(inputTp);
      toggleClass(e.cell, 'wj-cell-editable', editable && toText(rec[MOD_YN_BINDING]) === 'Y');
      toggleClass(e.cell, 'wj-cell-non-editable', isEditableInputTp(inputTp) && !editable);
    };

    g.formatItem.addHandler(formatHandler);
    // 편집 시작 — INPUT_TP_CD 단일 원천 (P-12). 링크/체크박스 셀은 편집기 자체 차단
    const beginningEditHandler = (
      s: FlexGridType<Tab2Row>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      const binding = s.columns[e.col]?.binding ?? '';
      if (!staticBindingSet.has(binding)) return;
      const meta = colMetaRef.current.get(binding);
      const ctrlType = (meta?.cellCtrlObjTpCd as unknown as string) ?? '';
      // FPModal/FPCheckBox 셀은 편집이 아니라 클릭 액션 (체크 토글이 편집기·EditTracker 를 타면
      //   문자열 계약(CHECKED/UNCHECKED)이 boolean 으로 오염 — 계약 ⑥ 보호)
      const rowItem = s.rows[e.row]?.dataItem as Tab2Row | undefined;
      if (ctrlType === 'FPCheckBox' || toText(rowItem?.[MOD_YN_BINDING]) !== 'Y') {
        e.cancel = true;
        return;
      }
      e.cancel = !isCellEditableTab2(inputTpRef.current.get(binding));
    };
    g.beginningEdit.addHandler(beginningEditHandler);
    g.pastingCell.addHandler(beginningEditHandler as never);

    // 클릭 라우팅 — FPModal(권한관리)/FPCheckBox(비활성 토글) 메타 소비 (바인딩 하드코딩 금지)
    const clickHandler = (ev: MouseEvent) => {
      const ht = g.hitTest(ev);
      if (!ht || ht.panel !== g.cells || ht.row < 0 || ht.col < 0) return;
      const binding = g.columns[ht.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      if (!meta) return;
      const row = g.rows[ht.row]?.dataItem as Tab2Row | undefined;
      if (!row) return;
      if (row?.[MOD_YN_BINDING] !== 'Y') {
        return;
      }
      const ctrlType = (meta.cellCtrlObjTpCd as unknown as string) ?? '';
      if (ctrlType === 'FPModal' && meta.attribute1 === MODAL_ATTR.AUTH_REG) {
        onAuthRegCellClickRef.current?.(row);
        return;
      }
      if (ctrlType === 'FPCheckBox' && binding === DISABLE_YN_BINDING) {
        const rec = row as Record<string, unknown>;
        const v = toText(rec[binding]);
        if (!isDisableToggleable(v)) return; // 계약 ⑥ — CHECKED/UNCHECKED 외 잠금
        const nextValue =
          v === DISABLE_CHECK.CHECKED ? DISABLE_CHECK.UNCHECKED : DISABLE_CHECK.CHECKED;
        editTrackerRef?.current?.storeChange(row, binding, v, nextValue);
        rec[binding] = nextValue;
        g.invalidate();
      }
    };
    g.hostElement.addEventListener('click', clickHandler);

    const handleDblClick = (event: MouseEvent) => {
      const ht = g.hitTest(event);
      if (ht.panel !== g.cells || ht.row < 0 || ht.col < 0) return;
      const binding = g.columns[ht.col]?.binding ?? '';
      if (binding === MGMT_ID_BINDING) {
        const row = g.rows[ht.row]?.dataItem as Tab2Row | undefined;
        if (row?.[MOD_YN_BINDING] === 'Y') {
          const rec = row as Record<string, unknown>;
          const v = toText(rec[MGMT_DEPT_BINDING]);
          setPicTargetDept(v);
          setPicTarget({ row: ht.row, col: ht.col });
        }
      }
    };
    g.hostElement.addEventListener('dblclick', handleDblClick);
    // No. 코너 헤더 정렬 보강 (hook #108 — 공용 TopLeft 'No' 승계 + 가운데 정렬)
    const cornerHandler = (_s: FlexGridType<Tab2Row>, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.TopLeft) return;
      e.cell.style.textAlign = 'center';
    };
    g.formatItem.addHandler(cornerHandler);
    const handlePicChanged = (
      sender: FlexGridType<Tab2Row>,
      event: { row: number; col: number }
    ) => {
      if ((sender.columns[event.col]?.binding ?? '') !== MGMT_ID_BINDING) return;
      const row = sender.rows[event.row]?.dataItem as Tab2Row | undefined;
      if (!row) return;
      const rec = row as Record<string, unknown>;
      //const id = toText(rec[MGMT_ID_BINDING]);
      //rec[MGMT_USER_BINDING] = '';
      sender.invalidate();
      /*
      void resolvePicName(id).then(name => {
        // 응답 사이에 셀이 또 바뀌었으면 버린다 (늦게 온 이름이 새 ID 위에 덮이는 사고 방지)
        if (!alive || toText(rec[MGMT_ID_BINDING]) !== id) return;
        rec[MGMT_USER_BINDING] = name;
        sender.invalidate();
      });
      */
    };
    g.cellEditEnded.addHandler(handlePicChanged as never);
    g.pastedCell.addHandler(handlePicChanged as never);
    g.invalidate(true);

    return () => {
      alive = false;
      try {
        g.formatItem?.removeHandler(formatHandler);
        g.formatItem?.removeHandler(cornerHandler);
        g.beginningEdit?.removeHandler(beginningEditHandler);
        g.pastingCell?.removeHandler(beginningEditHandler as never);
        g.hostElement?.removeEventListener('click', clickHandler);
        g.hostElement.removeEventListener('dblclick', handleDblClick);
        g.cellEditEnded?.removeHandler(handlePicChanged as never);
        g.pastedCell?.removeHandler(handlePicChanged as never);
      } catch {
        /* unmount race */
      }
    };
    // ⭐ 콜백은 ref 미러 — 의존성에서 제외해 페이지 리렌더마다 재등록 + invalidate(깜빡임) 방지
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridControl, visibleColumns]);

  const handlePicSelect = useCallback(
    (user: PopupUserRow) => {
      const g = (gridRef as { current: FlexGridType<Tab2Row> | null } | null)?.current;
      if (!g || !picTarget) return;
      const { row, col } = picTarget;
      const dataItem = g.rows[row]?.dataItem as Tab2Row | undefined;
      if (!dataItem) return;
      // storeChange 로 직접 등록 — programmatic setCellData 는 cellEditEnded 를 안 태워
      //   EditTracker 가 변경을 못 잡는다(더블클릭 선택 자체가 사용자 편집이 아니라서).
      const originalValue = g.getCellData(row, col, false) as WijmoPrimitive;
      const newValue = toText(user.USER_ID);
      editTrackerRef?.current?.storeChange(dataItem, MGMT_ID_BINDING, originalValue, newValue);
      // ⭐ 셀에 저장되는 값은 **ID** 다 (저장 payload picUserId 가 이 값을 그대로 보낸다).
      //   표시용 이름은 조회 커서와 같은 필드(PIC_USER_NAME)에 넣어 formatItem 이 한 경로로 그린다
      //   — 저장 payload 에 없는 표시 전용 값이라 EditTracker 에는 기록하지 않는다.
      (dataItem as Record<string, unknown>)[MGMT_USER_BINDING] = toText(user.USER_NAME);
      (dataItem as Record<string, unknown>)[MGMT_DEPT_BINDING] = toText(user.DEPT_ID);
      g.setCellData(row, col, newValue);
      g.invalidate();
    },
    [gridRef, editTrackerRef, picTarget]
  );

  // ⭐ hook #93 — 헤더 총 48px (n단 = 48/n 자동 분배. dataMap 재적용은 폐기 — 공용 파이프라인
  //   단일 원천, 위 콤보 주석 참조)
  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected) return;
    const applyHeaderHeight = () => {
      const headerRows = g.columnHeaders?.rows;
      if (!headerRows || headerRows.length === 0) return;
      const per = Math.round(48 / headerRows.length);
      if (
        Math.round(headerRows.defaultSize) === per &&
        Math.round(headerRows[0]?.height ?? 0) === per
      ) {
        return;
      }
      headerRows.defaultSize = per;
      for (let i = 0; i < headerRows.length; i++) headerRows[i].height = per;
    };
    g.updatedLayout.addHandler(applyHeaderHeight);
    applyHeaderHeight();
    return () => {
      try {
        g.updatedLayout?.removeHandler(applyHeaderHeight);
      } catch {
        /* unmount race */
      }
    };
  }, [visibleColumns, gridControl]);

  const colMetaByBinding = useMemo(
    () => new Map(visibleColumns.map(c => [c.colNm, c])),
    [visibleColumns]
  );
  const handleFormatItem = useCallback(
    (grid: FlexGridType<Tab2Row>, event: FormatItemEventArgs) => {
      if (event.panel.cellType !== CellType.Cell) return;
      const binding = grid.columns[event.col]?.binding ?? '';
      const meta = colMetaByBinding.get(binding);
      if (!meta) return;
      const isEditing = grid.editRange?.contains(event.row, event.col) ?? false;
      const ctrlType = String(meta.cellCtrlObjTpCd ?? '');
      const row = grid.rows[event.row]?.dataItem as Tab2Row | undefined;
      if (ctrlType.startsWith('FPDate') && !isEditing) {
        const text = toDisplayDate(row?.[binding]);
        if (event.cell.textContent !== text) event.cell.textContent = text;
      }
      // ⭐ 편집색(wj-cell-editable)은 여기서 건드리지 않는다 — formatItem prop 핸들러는 공용
      //   formatEditableColumns 보다 **먼저** 돌아 여기서 꺼도 뒤에서 컬럼 메타만 보고 다시 켠다.
      //   권한 반영은 initialized 뒤에 등록되는 formatModalIcon 이 맡는다.
      // ⭐ PIC 담당자 — 셀 값은 ID(저장 대상)이고 화면에는 이름을 보여준다.
      //   편집 중 셀은 건드리지 않는다 (편집기 <input> 보호 — DMF0044 계보).
      if (binding === MGMT_ID_BINDING && !isEditing) {
        const name = toText(row?.[MGMT_USER_BINDING]);
        if (name !== '' && event.cell.textContent !== name) event.cell.textContent = name;
      }
    },
    [colMetaByBinding]
  );

  return (
    <>
      <TagLayer ref={tagLayerRef} />
      <DataGrid
        key={visibleColumns.map(c => c.colNm).join(',')}
        className={styles.grid}
        gridRef={gridRef as never}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef as never}
        excludeFromDirtyCheck={excludeFromDirtyCheck}
        initialized={handleGridInitialized}
        staticColumns={visibleColumns}
        comboParams={comboParams}
        itemsSource={rows as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        allowSorting={true}
        formatItem={handleFormatItem}
      />
      <UserSearchPopup
        open={!!picTarget}
        serchDeptId={picTargetDept}
        onClose={() => setPicTarget(null)}
        onSelect={handlePicSelect}
      />
    </>
  );
};
