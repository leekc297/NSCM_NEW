import type {
  FlexGrid as FlexGridType,
  FormatItemEventArgs,
  CellRangeEventArgs,
} from '@mescius/wijmo.grid';
import { CellType, DataMap } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import * as wjInput from '@mescius/wijmo.input';
import {
  memo,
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
import type { ComboParam, RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { useTabComboQueries, useTabLookupQueries } from '@shared/hooks';
import { useSessionStore } from '@shared/stores';
import { useMessageStore } from '@shared/stores';

import { GridFootnotes, SDM2010_DEMAND_FOOTNOTES } from '../../../components/footnote';
import { ItemByDivisionModal } from '../../../components/model-item-popup';
import { UserSearchPopup } from '../../../components/user-search-popup';
import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import { DataGrid, restoreMultiRangeSelection } from '../../../lib/grid';
import {
  MENU_ID as SDM1010_MENU_ID,
  SHEETS as SDM1010_SHEETS,
} from '../../project-registration/project-registration.constants';
import type { PopupUserRow } from '../../project-registration/project-registration.types';
import {
  DEMAND_LOOKUP_COMBOS,
  DEMAND_CELL_ID_BINDING,
  DEMAND_ITEM_ID_BINDING,
  DEMAND_DEPT_BINDING,
  DEMAND_PIC_BINDING,
  DEMAND_PIC_NAME_BINDING,
  DEMAND_REQ_ROUTE_BINDING,
  DEMAND_UOM_BINDING,
  REQ_ROUTE_UOM_KEY,
  DEMAND_DATE_BINDING,
  DEMAND_NOTE_BINDING,
  DEMAND_STATUS_BINDING,
  REQ_ROUTE_BINDING,
  DEMAND_OLD_NOTE_BINDING,
  DEMAND_COL_BINDING,
  DEMAND_DIVISION_ID_BINDING,
  DEMAND_DEPT_NAME_BINDING,
  MSG,
} from '../production-request.constants';
import type { DemandRow } from '../production-request.types';
import { isDemandCellEditable } from '../utils/production-request.editLock';
import { type LookupRow, narrowReqRouteRows } from '../utils/production-request.reqRoute';

import styles from './SampleDemandGrid.module.scss';

// ⭐ SDM2010 샘플 수요 등록 그리드 — 설계서 GRID RIGHT 시트. admin 메타 100% 주도 (컬럼 하드코딩 금지).
//   - 셀 콤보(용도 구분/요청 공정/처리 유형) : admin 메타가 아니라 LOOKUP_MASTER.LOOKUP_TYPE 을
//     직접 조회한다(DEMAND_LOOKUP_COMBOS — admin/combo 는 이 3컬럼이 SCM_ADM_CMBO_SQL_M
//     에 등록돼 있지 않아 늘 0건이었다). Division 등 나머지 FPComboBox 컬럼은 기존대로 메타
//     cellCboDataTp 기반 dataMap(CODE→NAME) — division 종속 콤보 대비 divisionId 따옴표 전달
//     (SDM1020 ProjectListGrid 관례).
//   - PIC 담당자 : 콤보가 아니라 사용자 검색 팝업(UserSearchPopup) 더블클릭으로 채운다.
//   - DATE 원형 커서 컬럼(생산 요청일/출하 요청일 — FPDate* 메타) : 'YYYY.MM.DD' 표시.
//   - 체크박스 선택(useCheckbox) = 삭제(F9) 대상 수집.

const quoteCombo = (value?: string): string => `'${value && value.trim() !== '' ? value : 'ALL'}'`;
const DATE_SET = new Set<string>(DEMAND_DATE_BINDING);
const COL_SET = new Set<string>(DEMAND_COL_BINDING);
interface Props {
  rows: DemandRow[];
  gridRef: Ref<FlexGridType<DemandRow>>;
  gridFilterRef?: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef?: MutableRefObject<EditTracker | undefined>;
  divisionId: string;
  /** 선택 빌드의 Stack 공법 — 요청공정 lookup 을 이 공법 행으로 좁힌다 (없으면 좁히지 않는다) */
  stackMethod?: string;
  staticColumns?: RawFlexGridColumnConfig[];
  /** 프로젝트 단위 쓰기/수정 가능 권한 판단 변수 */
  isEditable: boolean;
}

export const SampleDemandGrid = memo(function SampleDemandGrid({
  rows,
  gridRef,
  gridFilterRef,
  editTrackerRef,
  divisionId,
  stackMethod,
  staticColumns,
  isEditable,
}: Props) {
  const { t } = useTranslation();
  const setAlert = useMessageStore.getState().setAlert;
  // beginningEdit/formatItem 핸들러는 등록 시점 이후에도 항상 최신 권한을 읽어야 하므로
  //   (등록 자체는 컬럼 메타가 바뀔 때만 재실행) ref 로 별도 보관한다.
  const isEditableRef = useRef(isEditable);
  isEditableRef.current = isEditable;

  // ⭐ PIC 담당자 — 셀 값은 ID(PIC_USER_ID, 저장 payload 가 그대로 쓴다)이고 화면에는 커서가 함께
  //   내려주는 이름(PIC_USER_NAME)을 보여준다. 이름은 그리드 컬럼이 아니라 행 데이터에만 있으므로
  //   formatItem 이 셀 텍스트만 덮는다. 팝업으로 고른 사람은 같은 행 필드에 기록해 경로를 하나로 둔다.

  // 정적 컬럼 — admin 메타 100% 주도 (visible/display 2 boolean 만. FALLBACK 금지)
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  // ⭐ 메타 ref 미러 — initialized 1회 등록 핸들러(keepServerComboOrder)도 최신 ATTRIBUTE2 를 본다
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));

  // ⭐ 메타 ref 미러 — 핸들러가 effect 안에서 등록되므로 최신 메타를 ref 로 본다
  const inputTpRef = useRef<Map<string, string | undefined>>(new Map());
  inputTpRef.current = new Map(
    visibleColumns.map(c => [c.colNm, c.inputTpCd as string | undefined])
  );

  // ===== Grid 콤보 — 메타(FPComboBox + cellCboDataTp) 기반(요청공정 포함). LOOKUP_MASTER 전용 컬럼
  //   (DEMAND_LOOKUP_COMBOS) 은 아래 별도 조회라 여기서는 제외한다 =====
  const comboColumns = useMemo(
    () =>
      visibleColumns.filter(
        c =>
          String(c.cellCtrlObjTpCd) === 'FPComboBox' &&
          !!c.cellCboDataTp &&
          !(c.colNm in DEMAND_LOOKUP_COMBOS)
      ),
    [visibleColumns]
  );
  const comboResults = useTabComboQueries({
    filters: comboColumns.map(
      (c): ComboParam => ({
        comboId: c.cellCboDataTp as string,
        divisionId: quoteCombo(divisionId),
      })
    ),
  });
  // ⚠ division 을 시그니처에 포함 — 미포함 시 division 전환 후 행수가 우연히 같으면
  //   이전 division 의 dataMap 이 잔존한다 (DMF0042 실측 계보)
  const comboSig = comboColumns
    .map((c, i) => `${c.colNm}@${divisionId}#${comboResults?.[i]?.length ?? 0}`)
    .join(',');

  // ===== 용도구분/처리 유형 — LOOKUP_MASTER.LOOKUP_TYPE 직접 조회(admin/lookup) =====
  const lookupComboColumns = useMemo(
    () => visibleColumns.filter(c => c.colNm in DEMAND_LOOKUP_COMBOS),
    [visibleColumns]
  );
  const lookupResults = useTabLookupQueries({
    filters: lookupComboColumns.map(c => DEMAND_LOOKUP_COMBOS[c.colNm].type),
  });
  const lookupSig = lookupComboColumns
    .map((c, i) => `${c.colNm}#${lookupResults?.[i]?.length ?? 0}`)
    .join(',');

  // ⭐ 요청공정 — 메타 콤보 SQL(comboColumns 경로) 행을 선택 빌드의 공법으로 좁힌다 (reqRoute.ts).
  //   순서는 콤보 SQL ORDER BY 그대로 (DataMap 직접 생성이라 재정렬 없음).
  const reqRouteRows = useMemo(() => {
    const idx = comboColumns.findIndex(c => c.colNm === DEMAND_REQ_ROUTE_BINDING);
    if (idx < 0) return [];
    return narrowReqRouteRows((comboResults[idx] ?? []) as LookupRow[], stackMethod, 'CODE');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comboSig, comboColumns, comboResults, stackMethod]);

  // 요청 공정 콤보 행의 코드 -> UOM — 선택 시 같은 행 UOM 자동 채움 전용(§ handleReqRouteChanged).
  //   dataMap 과 달리 UOM 은 표시/편집 대상이 아니라 콤보 SQL 원본 행에서만 얻을 수 있다.
  const reqRouteUomByCode = useMemo(
    () => new Map(reqRouteRows.map(r => [toText(r.CODE), toText(r[REQ_ROUTE_UOM_KEY])])),
    [reqRouteRows]
  );

  const dataMaps = useMemo<Record<string, DataMap | null>>(() => {
    const m: Record<string, DataMap | null> = {};
    comboColumns.forEach((c, i) => {
      const arr = c.colNm === DEMAND_REQ_ROUTE_BINDING ? reqRouteRows : (comboResults[i] ?? []);
      m[c.colNm] = new DataMap(arr.length > 0 ? arr : [{ CODE: '', NAME: '' }], 'CODE', 'NAME');
    });
    lookupComboColumns.forEach((c, i) => {
      // ⭐ code/name 키는 LOOKUP_TYPE 마다 다르다 (constants DEMAND_LOOKUP_COMBOS 주석).
      const { codeKey, nameKey } = DEMAND_LOOKUP_COMBOS[c.colNm];
      const arr = lookupResults[i] ?? [];
      m[c.colNm] =
        arr.length > 0
          ? new DataMap(arr, codeKey, nameKey)
          : new DataMap([{ [codeKey]: '', [nameKey]: '' }], codeKey, nameKey);
    });
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    comboSig,
    lookupSig,
    comboColumns,
    comboResults,
    lookupComboColumns,
    lookupResults,
    reqRouteRows,
  ]);

  // ⭐ rowHeader 는 공용 DataGrid 가 이미 다 그린다 — col 0 = 행번호(No), col 1 = 상태(I/M/D).
  //   (@shared dataGridUtils.formatEditableColumns / DataGrid 가 isReadOnly 아닐 때 상태 컬럼 push)
  //   여기서는 코너(TopLeft) 헤더 라벨만 채운다: col 0 = 'No', 상태 컬럼(col 1)은 제목 없음.
  //   ⚠ 공용 attachRowNoHeader 는 컬럼 구분 없이 **모든** TopLeft 셀에 라벨을 찍어 상태 컬럼 머리에도
  //     'No' 가 박힌다 (코너 병합은 같은 컬럼 안 세로 병합뿐이라 두 칸이 따로 그려진다 —
  //     foundation getTopLeftMergedRange). 그래서 쓰지 않고 col 0 만 직접 칠한다 (2026-09-08).
  const formatCornerHeader = useCallback(
    (_grid: FlexGridType<DemandRow>, event: FormatItemEventArgs) => {
      if (event.panel.cellType !== CellType.TopLeft) return;
      event.cell.textContent = event.col === 0 ? t('LBL00674', '_No') : '';
      event.cell.style.textAlign = 'center';
      event.cell.style.fontWeight = 'normal'; // 헤더 기본 bold 해제 (공용 attachRowNoHeader 관례)
    },
    [t]
  );

  const handleLoadedRows = useCallback(
    (grid: FlexGridType<DemandRow>) => {
      // loadedRows 가 DataGrid initialized 완료 전에 올 수 있어 상태 컬럼 생성 뒤로 미룬다.
      globalThis.queueMicrotask(() => {
        if (!grid.hostElement?.isConnected || grid.rowHeaders.columns.length < 2) return;
        grid.rowHeaders.columns[1].width = 24; // 상태(I/M/D) 표시 띠
        grid.formatItem.removeHandler(formatCornerHeader);
        grid.formatItem.addHandler(formatCornerHeader);
        grid.invalidate();
      });
    },
    [formatCornerHeader]
  );

  // DATE 원형(ISO 직렬화) 커서 컬럼 표시 — 'YYYY.MM.DD' (FPDate* 메타 — 하드코딩 목록 금지)
  const colMetaByBinding = useMemo(
    () => new Map(visibleColumns.map(c => [c.colNm, c])),
    [visibleColumns]
  );
  const handleFormatItem = useCallback(
    (grid: FlexGridType<DemandRow>, event: FormatItemEventArgs) => {
      if (event.panel.cellType !== CellType.Cell) return;
      const binding = grid.columns[event.col]?.binding ?? '';
      const meta = colMetaByBinding.get(binding);
      if (!meta) return;
      const isEditing = grid.editRange?.contains(event.row, event.col) ?? false;
      const ctrlType = String(meta.cellCtrlObjTpCd ?? '');
      const row = grid.rows[event.row]?.dataItem as DemandRow | undefined;
      if (ctrlType.startsWith('FPDate') && !isEditing) {
        const text = toDisplayDate(row?.[binding]);
        if (event.cell.textContent !== text) event.cell.textContent = text;
      }
      // ⭐ 편집색(wj-cell-editable)은 여기서 건드리지 않는다 — formatItem prop 핸들러는 공용
      //   formatEditableColumns 보다 **먼저** 돌아 여기서 꺼도 뒤에서 컬럼 메타만 보고 다시 켠다.
      //   권한 반영은 initialized 뒤에 등록되는 formatModalIcon 이 맡는다.
      // ⭐ PIC 담당자 — 셀 값은 ID(저장 대상)이고 화면에는 이름을 보여준다.
      //   편집 중 셀은 건드리지 않는다 (편집기 <input> 보호 — DMF0044 계보).
      if (binding === DEMAND_PIC_BINDING && !isEditing) {
        const name = toText(row?.[DEMAND_PIC_NAME_BINDING]);
        if (name !== '' && event.cell.textContent !== name) event.cell.textContent = name;
      }
      // ⭐ 모달 컬럼(생산코드/PIC)의 팝업 아이콘은 **플랫폼이 그린다** — admin 메타
      //   CELL_CONTROL_OBJECT_TYPE_CODE='FPModal' + INPUT_TP_CD='IO' 면 공용 formatEditableColumns 가
      //   'wj-cell-popup' 을 붙이고 @foundation _grid.scss 의 `.wj-cell-popup::after` 가
      //   OpenInNew 아이콘과 cursor:pointer 를 낸다 (메타 = sdm2010/sql/01). 여기서 직접 그리지 않는다.
    },
    [colMetaByBinding]
  );

  // ⭐ 편집색/팝업 아이콘 최종 보정 — 공용 formatEditableColumns 는 컬럼 메타만 보고 wj-cell-editable /
  //   wj-cell-popup 을 켜므로 이 화면 권한(isEditable)을 반영하려면 그 **뒤**에 등록된 핸들러가 다시
  //   판정해야 한다 (initialized 에서 등록 — formatItem prop 은 그보다 먼저 돌아 덮어써진다).
  //   READ 권한 = 편집색 없음 + 아이콘 없음. beginningEdit 게이트와 같은 함수(isDemandCellEditable).
  const formatModalIcon = useCallback(
    (grid: FlexGridType<DemandRow>, event: FormatItemEventArgs) => {
      if (event.panel.cellType !== CellType.Cell) return;
      const binding = grid.columns[event.col]?.binding ?? '';
      const isModalColumn = binding === DEMAND_ITEM_ID_BINDING || binding === DEMAND_PIC_BINDING;
      const meta = colMetaRef.current.get(binding);
      const row = grid.rows[event.row]?.dataItem as DemandRow | undefined;
      const editable = isDemandCellEditable(
        isEditableRef.current,
        meta?.inputTpCd,
        toText(row?.CRUD_TYPE)
      );
      const showIcon =
        isModalColumn && String(meta?.cellCtrlObjTpCd ?? '').trim() === 'FPModal' && editable;
      if (binding === DEMAND_NOTE_BINDING) {
        if (toText(row?.[DEMAND_STATUS_BINDING]) === 'Y' && toText(row?.CRUD_TYPE) !== 'I') {
          event.cell.classList.toggle('wj-cell-editable', editable);
        } else {
          event.cell.classList.toggle('wj-cell-editable', false);
        }
      } else {
        event.cell.classList.toggle('wj-cell-editable', editable);
      }
      event.cell.classList.toggle('wj-cell-popup', showIcon);
    },
    []
  );

  // ⭐ initialized 를 state 로 받는다 — gridRef.current 만 보는 effect 는 마운트 시점(그리드 미생성)에
  //   조용히 bail 해 핸들러가 영영 등록되지 않는다 (PIC 이름 보정이 안 걸리던 원인, 2026-09-09.
  //   ProjectListGrid/RequestPlantPanel 과 같은 처방).
  const [gridControl, setGridControl] = useState<FlexGridType<DemandRow> | null>(null);
  const handleGridInitialized = useCallback(
    (grid: FlexGridType<DemandRow>) => {
      restoreMultiRangeSelection(grid);
      // DataGrid 내부 formatEditableColumns 뒤에 등록해 최종 클래스가 덮어써지지 않게 한다.
      grid.formatItem.addHandler(formatModalIcon);
      grid.invalidate();
      setGridControl(grid);
    },
    [formatModalIcon]
  );

  // 편집 게이트 — grid.isReadOnly(native, rows 재조회 시 되돌아가는 사례가 있었다) 대신
  //   beginningEdit/pastingCell 에서 매 편집 시도마다 직접 판정한다 (plan-yield YieldLossGrid 관례).
  //   ⚠ gridRef.current 가 아니라 gridControl(initialized state)에 건다 — wijmo.react 는 initialized 를
  //   setTimeout 으로 늦게 부르고 공용 DataGrid 의 unmount cleanup 이 gridRef 를 비우므로, 메타 도착으로
  //   key 가 바뀌어 그리드가 재생성되는 커밋에서 gridRef 만 보는 이 effect 는 bail 했고 deps(메타)가
  //   다시 바뀌지 않아 게이트가 영영 안 걸렸다 (READ 권한인데 셀 편집이 되던 원인, 2026-09-10).
  useEffect(() => {
    const g = gridControl;
    if (!g) return;
    const editGateHandler = (
      sender: FlexGridType<DemandRow>,
      event: { cancel: boolean; row: number; col: number }
    ) => {
      const binding = sender.columns[event.col]?.binding ?? '';
      const meta = colMetaByBinding.get(binding);
      const row = sender.rows[event.row]?.dataItem as DemandRow | undefined;
      event.cancel = !isDemandCellEditable(
        isEditableRef.current,
        meta?.inputTpCd,
        toText(row?.CRUD_TYPE)
      );
    };
    g.beginningEdit.addHandler(editGateHandler);
    g.pastingCell.addHandler(editGateHandler as never);
    return () => {
      try {
        g.beginningEdit?.removeHandler(editGateHandler);
        g.pastingCell?.removeHandler(editGateHandler as never);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, colMetaByBinding]);

  // combo dataMap 적용 — 컬럼 재생성(itemsSource/메타 변경) 후에도 유지 (SDM1020 관례)
  useEffect(() => {
    const g = (gridRef as { current: FlexGridType<DemandRow> | null } | null)?.current;
    if (!g || !g.columns) return;

    const applyDataMaps = () => {
      for (let i = 0; i < g.columns.length; i++) {
        const col = g.columns[i];
        const dm = dataMaps[col.binding ?? ''];
        if (dm && col.dataMap !== dm) col.dataMap = dm;
      }
    };
    g.updatedLayout.addHandler(applyDataMaps);
    applyDataMaps();
    return () => {
      try {
        g.updatedLayout?.removeHandler(applyDataMaps);
      } catch {
        /* unmount race */
      }
    };
  }, [visibleColumns, dataMaps, gridRef]);

  // ===== 요청 공정 선택 -> 같은 행 UOM 자동 채움 (LOOKUP_MASTER 행의 UOM 값을 그대로 옮긴다) =====
  useEffect(() => {
    const g = (gridRef as { current: FlexGridType<DemandRow> | null } | null)?.current;
    if (!g) return;
    const handleReqRouteChanged = (
      sender: FlexGridType<DemandRow>,
      event: { row: number; col: number }
    ) => {
      if ((sender.columns[event.col]?.binding ?? '') !== DEMAND_REQ_ROUTE_BINDING) return;
      const row = sender.rows[event.row]?.dataItem as DemandRow | undefined;
      if (!row) return;
      const uom = reqRouteUomByCode.get(toText(row[DEMAND_REQ_ROUTE_BINDING])) ?? '';
      const original = toText(row[DEMAND_UOM_BINDING]);
      // 콤보 SQL 이 UOM 을 안 주면('' ) 기존 UOM 을 지우지 않는다
      if (!uom || uom === original) return;
      // 콤보 선택도 setCellData 프로그램틱 세팅과 동치라 cellEditEnded 가 안 태워지므로
      //   EditTracker 에 직접 기록한다(PIC 담당자와 같은 처방).
      editTrackerRef?.current?.storeChange(
        row,
        DEMAND_UOM_BINDING,
        original as WijmoPrimitive,
        uom as WijmoPrimitive
      );
      (row as Record<string, unknown>)[DEMAND_UOM_BINDING] = uom;
      sender.invalidate();
    };
    g.cellEditEnded.addHandler(handleReqRouteChanged as never);
    g.pastedCell.addHandler(handleReqRouteChanged as never);
    return () => {
      try {
        g.cellEditEnded?.removeHandler(handleReqRouteChanged as never);
        g.pastedCell?.removeHandler(handleReqRouteChanged as never);
      } catch {
        /* unmount race */
      }
    };
  }, [gridRef, editTrackerRef, reqRouteUomByCode]);

  // ===== PIC 담당자 — 붙여넣기/직접 입력으로 ID 가 들어오면 표시 이름(PIC_USER_NAME)을 맞춘다 =====
  //   셀 값 = ID(저장 대상), 표시는 formatItem 이 PIC_USER_NAME 을 그린다. 팝업 경로(handlePicSelect)만
  //   이름을 실었고 붙여넣기/타이핑은 이름이 없어 ID 가 그대로 보였다 (2026-09-09 리포트). 이전 이름은 즉시
  //   비운다(다른 ID 위에 옛 이름이 남는 사고 방지). 이름 원천 = ① 같은 그리드의 같은 ID 행(행 복사 시나리오)
  //   ② SDM1010 사용자 조회 SP(popupUser — UserSearchPopup 과 같은 SP) ID 검색. 못 찾으면 '' → ID 가 보인다
  //   (없는 ID 를 이름처럼 감추지 않는다).
  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    let alive = true;
    const resolvePicName = async (id: string): Promise<string> => {
      if (!id) return '';
      const source = (g.collectionView?.sourceCollection ?? []) as unknown as DemandRow[];
      const local = source.find(
        r => toText(r[DEMAND_PIC_BINDING]) === id && toText(r[DEMAND_PIC_NAME_BINDING]) !== ''
      );
      if (local) return toText(local[DEMAND_PIC_NAME_BINDING]);
      try {
        const session = useSessionStore.getState().session;
        const response = await apiClient.callProc<SDM1010_MENU_ID, SDM1010_SHEETS.POPUP_USER>(
          SDM1010_MENU_ID,
          SDM1010_SHEETS.POPUP_USER,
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
    const handlePicChanged = (
      sender: FlexGridType<DemandRow>,
      event: { row: number; col: number }
    ) => {
      if ((sender.columns[event.col]?.binding ?? '') !== DEMAND_PIC_BINDING) return;
      const row = sender.rows[event.row]?.dataItem as DemandRow | undefined;
      if (!row) return;
      const rec = row as Record<string, unknown>;
      const id = toText(rec[DEMAND_PIC_BINDING]);
      rec[DEMAND_PIC_NAME_BINDING] = '';
      sender.invalidate();
      void resolvePicName(id).then(name => {
        // 응답 사이에 셀이 또 바뀌었으면 버린다 (늦게 온 이름이 새 ID 위에 덮이는 사고 방지)
        if (!alive || toText(rec[DEMAND_PIC_BINDING]) !== id) return;
        rec[DEMAND_PIC_NAME_BINDING] = name;
        sender.invalidate();
      });
    };

    const editDataHandler = (s: FlexGridType<DemandRow>, e: CellRangeEventArgs) => {
      // 이전 날짜 선택 제한
      const binding = s.columns[e.col]?.binding ?? '';
      const col = s.columns[e.col];
      const row = g.rows[e.row]?.dataItem as DemandRow | undefined;
      if (!row) return;
      if (binding === 'SHIP_REQ_DATE') {
        if (col.editor instanceof wjInput.InputDate) {
          if (row?.PRDN_REQ_DTM !== undefined) {
            col.editor.min = new Date(row?.PRDN_REQ_DTM);
          } else {
            col.editor.min = null;
          }
        }
      }
      if (binding === 'PRDN_REQ_DTM') {
        if (col.editor instanceof wjInput.InputDate) {
          if (row?.SHIP_REQ_DATE !== undefined) {
            col.editor.max = new Date(row?.SHIP_REQ_DATE);
          } else {
            col.editor.max = null;
          }
        }
      }
    };

    g.cellEditEnded.addHandler(handlePicChanged as never);
    g.pastedCell.addHandler(handlePicChanged as never);
    g.prepareCellForEdit.addHandler(editDataHandler);
    return () => {
      alive = false;
      try {
        g.cellEditEnded?.removeHandler(handlePicChanged as never);
        g.pastedCell?.removeHandler(handlePicChanged as never);
        g.prepareCellForEdit.removeHandler(editDataHandler as never);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl]);

  // ===== PIC 담당자 — 콤보가 아니라 사용자 검색 팝업(UserSearchPopup) 더블클릭으로 채운다.
  //   생산코드(ITEM_ID) 도 같은 방식 — Model/Nickname 팝업(model-item-popup) 더블클릭으로 채운다.
  const [picTarget, setPicTarget] = useState<{ row: number; col: number } | null>(null);
  const [picTargetDept, setPicTargetDept] = useState<string>('');
  const [itemPopupTarget, setItemPopupTarget] = useState<{ row: number; col: number } | null>(null);

  useEffect(() => {
    // ⚠ gridRef.current 가 아니라 gridControl(initialized state) — 메타 도착/레이아웃으로 key 가 바뀌어
    //   그리드가 재생성돼도 새 그리드에 다시 건다 (생산코드·PIC 팝업이 간헐적으로 안 뜨던 원인, 2026-11-12).
    const g = gridControl;
    // 재생성으로 dispose 된 이전 그리드는 hostElement 가 null — initialized 로 새 그리드가 올 때 다시 건다
    const host = g?.hostElement;
    if (!g || !host || !isEditable) return;
    const handleDblClick = (event: MouseEvent) => {
      const ht = g.hitTest(event);
      if (ht.panel !== g.cells || ht.row < 0 || ht.col < 0) return;
      const binding = g.columns[ht.col]?.binding ?? '';
      if (binding === DEMAND_PIC_BINDING) {
        const row = g.rows[ht.row]?.dataItem as DemandRow | undefined;
        const rec = row as Record<string, unknown>;
        const v = toText(rec[DEMAND_DEPT_BINDING]);
        setPicTargetDept(v);
        setPicTarget({ row: ht.row, col: ht.col });
      } else if (binding === DEMAND_ITEM_ID_BINDING) {
        setItemPopupTarget({ row: ht.row, col: ht.col });
      }
    };
    const editChangeHandler = (s: FlexGridType<DemandRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const dataItem = g.rows[e.row]?.dataItem as DemandRow | undefined;
      const regex: RegExp = /-/g;
      if (!dataItem) return;
      let setNoteValue = false;
      let setDateValue = true;
      const newResult = s.activeEditor.value;
      if (DATE_SET.has(binding)) {
        if (binding === 'PRDN_REQ_DTM' && dataItem.SHIP_REQ_DATE !== undefined) {
          let shipDate = '';
          const textDtm = toText(dataItem.SHIP_REQ_DATE);
          if (textDtm === '' || textDtm === undefined) {
            const dateObj = new Date(dataItem.SHIP_REQ_DATE);
            const year = dateObj.getFullYear();
            const month = String(dateObj.getMonth() + 1).padStart(2, '0');
            const day = String(dateObj.getDate()).padStart(2, '0');
            shipDate = year + month + day;
          }
          const rowData = textDtm.split(' ');
          if (rowData[0].indexOf('-') > -1) {
            shipDate = rowData[0].replaceAll(regex, '');
          }
          if (rowData[0].indexOf('.') > -1) {
            shipDate = rowData[0].replaceAll(/\./g, '');
          }
          let prdnDate = '';
          if (newResult.indexOf('-') > -1) {
            prdnDate = newResult.replaceAll(regex, '');
          }
          if (Number(prdnDate) > Number(shipDate)) setDateValue = false;
          if (!setDateValue) {
            e.cancel = true;
            void setAlert({
              type: 'alert',
              content: t(MSG.SAVE_DATE_VALUE, '_생성요청일은 출하요청일 보다 이후 일 수 없습니다.'),
            });
            return;
          }
        }
        if (binding === 'SHIP_REQ_DATE' && dataItem.PRDN_REQ_DTM !== undefined) {
          let prdnDate = '';
          const textDtm = toText(dataItem.PRDN_REQ_DTM);
          if (textDtm === '' || textDtm === undefined) {
            const dateObj = new Date(dataItem.PRDN_REQ_DTM);
            const year = dateObj.getFullYear();
            const month = String(dateObj.getMonth() + 1).padStart(2, '0');
            const day = String(dateObj.getDate()).padStart(2, '0');
            prdnDate = year + month + day;
          }
          const rowData = textDtm.split(' ');
          if (rowData[0].indexOf('-') > -1) {
            prdnDate = rowData[0].replaceAll(regex, '');
          }
          if (rowData[0].indexOf('.') > -1) {
            prdnDate = rowData[0].replaceAll(/\./g, '');
          }
          let shipDate = '';
          if (newResult.indexOf('-') > -1) {
            shipDate = newResult.replaceAll(regex, '');
          }
          if (Number(prdnDate) > Number(shipDate)) setDateValue = false;
          if (!setDateValue) {
            e.cancel = true;
            void setAlert({
              type: 'alert',
              content: t(MSG.SAVE_DATE_VALUE, '_생성요청일은 출하요청일 보다 이후 일 수 없습니다.'),
            });
            return;
          }
        }
        if (toText(dataItem?.CRUD_TYPE) !== 'I') {
          const oldVal = s.getCellData(e.row, e.col, false) as WijmoPrimitive;
          let text = toText(oldVal);
          if (text.indexOf('.') > -1) {
            text = text.replaceAll(/\./g, '-');
          }
          const oldResult = text.split(' ');
          if (oldResult[0] !== newResult) {
            setNoteValue = true;
          }
        }
      }
      if (toText(dataItem?.CRUD_TYPE) !== 'I' && COL_SET.has(binding)) {
        const oldVal = s.getCellData(e.row, e.col, false) as WijmoPrimitive;
        const text = toText(oldVal);
        if (text !== newResult) {
          setNoteValue = true;
        }
      }
      if (toText(dataItem?.CRUD_TYPE) !== 'I' && setNoteValue) {
        (dataItem as Record<string, unknown>)[DEMAND_STATUS_BINDING] = toText('Y');
        (dataItem as Record<string, unknown>)[DEMAND_OLD_NOTE_BINDING] = toText(dataItem?.NOTE);
      }
    };
    g.cellEditEnding.addHandler(editChangeHandler);
    const beginningEditHandler = (s: FlexGridType<DemandRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as DemandRow | undefined;
      // 특정 조건에서 편집 막기 (예: 특정 열이거나 조건 불일치 시)
      if (binding === DEMAND_NOTE_BINDING) {
        e.cancel = true;
        if (toText(row?.[DEMAND_STATUS_BINDING]) === 'Y') {
          e.cancel = false;
        }
      }
    };

    const endGateHandler = (s: FlexGridType<DemandRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      let setDateValue = true;
      const regex: RegExp = /-/g;
      if (DATE_SET.has(binding)) {
        g.rows.forEach(item => {
          let rowDataValue = true;
          const dataItem = item.dataItem as DemandRow | undefined;
          if (dataItem?.SHIP_REQ_DATE !== undefined && dataItem?.PRDN_REQ_DTM !== undefined) {
            const newResult = toText(dataItem?.PRDN_REQ_DTM);
            let prdnDate = '';
            if (newResult === '' || newResult === undefined) {
              const dateObj = new Date(dataItem?.PRDN_REQ_DTM);
              const year = dateObj.getFullYear();
              const month = String(dateObj.getMonth() + 1).padStart(2, '0');
              const day = String(dateObj.getDate()).padStart(2, '0');
              prdnDate = year + month + day;
            }
            let shipDate = '';
            const textDtm = toText(dataItem?.SHIP_REQ_DATE);
            if (textDtm === '' || textDtm === undefined) {
              const dateObj = new Date(dataItem?.SHIP_REQ_DATE);
              const year = dateObj.getFullYear();
              const month = String(dateObj.getMonth() + 1).padStart(2, '0');
              const day = String(dateObj.getDate()).padStart(2, '0');
              shipDate = year + month + day;
            }
            const rowDataFrom = textDtm.split(' ');
            if (rowDataFrom[0].indexOf('-') > -1) {
              shipDate = rowDataFrom[0].replaceAll(regex, '');
            }
            if (rowDataFrom[0].indexOf('.') > -1) {
              shipDate = rowDataFrom[0].replaceAll(/\./g, '');
            }
            const rowDataTo = newResult.split(' ');
            if (rowDataTo[0].indexOf('-') > -1) {
              prdnDate = rowDataTo[0].replaceAll(regex, '');
            }
            if (rowDataTo[0].indexOf('.') > -1) {
              prdnDate = rowDataTo[0].replaceAll(/\./g, '');
            }
            if (Number(prdnDate) > Number(shipDate)) {
              setDateValue = false;
              rowDataValue = false;
            }
            if (!rowDataValue) (dataItem as Record<string, unknown>)[binding] = undefined;
          }
        });
        if (!setDateValue) {
          void setAlert({
            type: 'alert',
            content: t(MSG.SAVE_DATE_VALUE, '_생성요청일은 출하요청일 보다 이후 일 수 없습니다.'),
          });
          return;
        }
      }
    };

    g.beginningEdit.addHandler(beginningEditHandler);
    host.addEventListener('dblclick', handleDblClick);
    g.pasted.addHandler(endGateHandler as never);
    return () => {
      try {
        host.removeEventListener('dblclick', handleDblClick);
        g.beginningEdit.removeHandler(beginningEditHandler as never);
        g.cellEditEnding.removeHandler(editChangeHandler as never);
        g.pasted?.removeHandler(endGateHandler as never);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, isEditable]);

  const handlePicSelect = useCallback(
    (user: PopupUserRow) => {
      const g = (gridRef as { current: FlexGridType<DemandRow> | null } | null)?.current;
      if (!g || !picTarget) return;
      const { row, col } = picTarget;
      const dataItem = g.rows[row]?.dataItem as DemandRow | undefined;
      if (!dataItem) return;
      // storeChange 로 직접 등록 — programmatic setCellData 는 cellEditEnded 를 안 태워
      //   EditTracker 가 변경을 못 잡는다(더블클릭 선택 자체가 사용자 편집이 아니라서).
      const originalValue = g.getCellData(row, col, false) as WijmoPrimitive;
      const newValue = toText(user.USER_ID);
      editTrackerRef?.current?.storeChange(dataItem, DEMAND_PIC_BINDING, originalValue, newValue);
      // ⭐ 셀에 저장되는 값은 **ID** 다 (저장 payload picUserId 가 이 값을 그대로 보낸다).
      //   표시용 이름은 조회 커서와 같은 필드(PIC_USER_NAME)에 넣어 formatItem 이 한 경로로 그린다
      //   — 저장 payload 에 없는 표시 전용 값이라 EditTracker 에는 기록하지 않는다.
      (dataItem as Record<string, unknown>)[DEMAND_PIC_NAME_BINDING] = toText(user.USER_NAME);
      (dataItem as Record<string, unknown>)[DEMAND_DEPT_BINDING] = toText(user.DEPT_ID);
      (dataItem as Record<string, unknown>)[DEMAND_DEPT_NAME_BINDING] = toText(user.DEPT_NAME);

      g.setCellData(row, col, newValue);
      g.invalidate();
    },
    [gridRef, editTrackerRef, picTarget]
  );

  // ItemByDivisionModal.setSelectedValue(items, itemName, itemClassName, nickName, _, cellCode)
  //   중 items(ITEM_ID) 와 cellCode(CELL_CODE)만 쓴다 — SDM2010.demand 커서에 ITEM_NAME/
  //   ITEM_CLASS_NAME 컬럼이 없다. 셀코드는 선택 행이 실어 오면 같은 행 CELL_ID 칸에 옮겨 담는다
  //   (요청 공정 → UOM 자동 채움과 같은 처방). 저장 payload cellId 가 이 값을 그대로 보낸다.
  const handleItemSelect = useCallback(
    (
      itemId: string,
      _itemName?: string,
      _itemClassName?: string,
      _nickName?: string,
      _unused?: string,
      cellCode?: string
    ) => {
      const g = (gridRef as { current: FlexGridType<DemandRow> | null } | null)?.current;
      if (!g || !itemPopupTarget) return;
      const { row, col } = itemPopupTarget;
      const dataItem = g.rows[row]?.dataItem as DemandRow | undefined;
      if (!dataItem) return;
      const originalValue = g.getCellData(row, col, false) as WijmoPrimitive;
      const newValue = toText(itemId);
      editTrackerRef?.current?.storeChange(
        dataItem,
        DEMAND_ITEM_ID_BINDING,
        originalValue,
        newValue
      );
      g.setCellData(row, col, newValue);
      if (originalValue !== newValue)
        (dataItem as Record<string, unknown>)[DEMAND_STATUS_BINDING] = toText('Y');
      // 셀코드 — 팝업이 안 실어 주면(셀코드 없는 모델) 빈 값으로 덮어 이전 모델 셀코드가 남지 않게 한다.
      const cellValue = toText(cellCode);
      const originalCell = toText(dataItem[DEMAND_CELL_ID_BINDING]) as WijmoPrimitive;
      editTrackerRef?.current?.storeChange(
        dataItem,
        DEMAND_CELL_ID_BINDING,
        originalCell,
        cellValue as WijmoPrimitive
      );
      (dataItem as Record<string, unknown>)[DEMAND_CELL_ID_BINDING] = cellValue;
      g.invalidate();
    },
    [gridRef, editTrackerRef, itemPopupTarget]
  );

  // 팝업 재개방 시 기존 값으로 조회조건을 채우기 위해 클릭한 행을 다시 집는다(SalesSiteProjectModelGrid 관례).
  const itemPopupRow = itemPopupTarget
    ? ((gridRef as { current: FlexGridType<DemandRow> | null } | null)?.current?.rows[
        itemPopupTarget.row
      ]?.dataItem as DemandRow | undefined)
    : undefined;

  return (
    <>
      <DataGrid
        key={visibleColumns.map(c => c.colNm).join(',')}
        className={styles.grid}
        gridRef={gridRef as never}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef as never}
        staticColumns={visibleColumns}
        itemsSource={(rows ?? []) as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        allowSorting={true}
        // 쓰기 권한이 있을 때만 체크박스 노출
        useCheckbox={isEditable}
        initialized={handleGridInitialized}
        loadedRows={handleLoadedRows}
        formatItem={handleFormatItem}
      />
      <GridFootnotes grid={gridControl} footnotes={SDM2010_DEMAND_FOOTNOTES} />
      <UserSearchPopup
        open={!!picTarget}
        serchDeptId={picTargetDept}
        onClose={() => setPicTarget(null)}
        onSelect={handlePicSelect}
      />
      <ItemByDivisionModal
        open={!!itemPopupTarget}
        modalClose={() => setItemPopupTarget(null)}
        setSelectedValue={handleItemSelect}
        preSearchParams={{
          divisionId: toText(itemPopupRow?.[DEMAND_DIVISION_ID_BINDING]) || divisionId,
          endCustomer: 'ALL',
          itemId: toText(itemPopupRow?.[DEMAND_ITEM_ID_BINDING]),
          operationId: toText(itemPopupRow?.[REQ_ROUTE_BINDING]),
        }}
        singleDrag={true}
        callFromCell={true}
        modal={true}
      />
    </>
  );
});
