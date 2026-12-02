import { DataType } from '@mescius/wijmo';
import { CellType, DataMap, type FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { GridUtils, type EditTracker } from '@foundation/utils';
import { DataGrid } from '@shared/components';

import {
  ADMIN_SHEET_NAME,
  BUCKET,
  COLUMN,
  DATE_DISPLAY_COLUMNS,
  DAY_OF_WEEK_LABELS,
  EXCEL_FILE_NAME,
  FIX_CANDIDATES,
  MENU_ID,
  NUMBER_CELL_MAX,
  SHEETS,
  type GridSheet,
} from '../opt-capa.constants';
import type {
  GridRow,
  LineRow,
  LineTypeRow,
  NoWorkTypeRow,
  OperationRow,
  PlantRow,
} from '../opt-capa.types';
import {
  buildLineCellCandidates,
  buildLineTypeCellCandidates,
  buildOperationCellCandidates,
  buildPlantCellCandidates,
  deriveLineName,
  deriveOperationByLine,
  rowPlantIdOf,
  shouldClearLineOnPlantChange,
  str,
} from '../utils/optCapa.candidates';
import {
  canInjectLineTypeCombo,
  isLockedByOptCapaRule,
  isRowConditionalLock,
} from '../utils/optCapa.editLock';

/** 입력값이 AS-IS 숫자 칸 상한을 넘는가 — 숫자가 아닌 값은 여기서 판정하지 않는다(저장 검증 몫). */
const exceedsNumberCellMax = (text: string): boolean => {
  const parsed = Number(text.replace(/,/g, '').trim());
  return !Number.isNaN(parsed) && Math.abs(parsed) > NUMBER_CELL_MAX;
};

/** 숫자 칸 입력 시점 차단 — 상한을 넘게 되는 키 입력을 취소한다. 삭제(`data` 없음)는 통과. */
const guardNumberCellMaxOnInput = (event: InputEvent) => {
  if (event.data == null) return;
  const input = event.target as HTMLInputElement;
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  const next = input.value.slice(0, start) + event.data + input.value.slice(end);
  if (exceedsNumberCellMax(next)) event.preventDefault();
};

export interface CellComboSources {
  plantAll: PlantRow[];
  lineAll: LineRow[];
  operationAll: OperationRow[];
  lineTypeAll: LineTypeRow[];
  /** `init` 응답 `o_rc6`(`NO_WORK_TYPE` lookup) — No Work 시트 `NO_WORK_TYPE` 셀 콤보 후보다. */
  noWorkTypeAll: NoWorkTypeRow[];
  /** 조회조건에서 확정된 Plant CODE 전개값 — `PLANT_ID` 셀 콤보의 2차 제한축이다(R-19). */
  selectedPlantCodes: string[];
  /** 조회조건 Plant/Line 후보 — `LINE_ID`→`OPERATION_ID` 2단 조회의 원천이다(R-09). */
  plantCandidates: PlantRow[];
  lineCandidates: LineRow[];
}

interface Props {
  sheet: GridSheet;
  /** No Work 탭 Bucket — Week 면 `WEEK_NAME` 이 편집 셀 콤보, Day 면 `NO_WORK_DATE`(기본)가 편집 셀. */
  bucket: BUCKET;
  data: GridRow[];
  gridRef: MutableRefObject<FlexGridType | undefined>;
  gridFilterRef: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef: MutableRefObject<EditTracker | undefined>;
  adminColumns: RawFlexGridColumnConfig[];
  /**
   * 편집 가능 여부 = `canEdit = hasButton('EDIT')`(mount 1회 권한, `useOptCapaActions`).
   * AS-IS Edit 잠금 토글(R-02·R-03)은 TO-BE 공통 결정으로 미채용 — 권한이 있으면 조회 직후 바로
   * 편집 가능하고, 없으면 이 값이 false 라 `editableAt` 첫 가드가 전 셀을 잠근다.
   */
  editMode: boolean;
  /** 확정 조회조건 division — 행/열 잠금·셀콤보 주입 가드의 입력값이다. */
  divisionId: string;
  comboSources: CellComboSources;
  /**
   * `ITEM_ID` 더블클릭 → 공용 Item 팝업(R-11). Daily Capa 는 호출되지 않는다.
   * 8탭이 동시 렌더되므로(persist) 어느 시트의 행인지 함께 넘긴다 — 부모가 그 시트의
   * EditTracker/grid 에 결과를 반영한다.
   */
  onItemCellDblClick: (row: GridRow, sheet: GridSheet) => void;
  /** `WEEK_NAME` 더블클릭 → 셀 바로 밑 달력. `anchor` 는 셀 아래쪽 좌표(viewport 기준)다. */
  onWeekCellDblClick: (row: GridRow, anchor: { top: number; left: number }) => void;
}

// Wijmo 는 셀 DOM 을 재사용하므로 조건 미해당 시에도 클래스를 반드시 해제한다(hook #95 §1-4).
const toggleClass = (element: HTMLElement, className: string, on: boolean): void => {
  if (on) element.classList.add(className);
  else element.classList.remove(className);
};

/** `YYYY-MM-DD` 표시값 → 요일 3글자 대문자. locale 의존 금지(AS-IS `InvariantCulture`, cs:3630). */
/** 달력 편집기 값(yyyy.MM.dd)을 조회 표시와 같은 yyyy-MM-dd 로 맞춘다. 8자리가 아니면 그대로 둔다. */
const toDisplayDate = (value: string): string => {
  const stored = value.replace(/\D/g, '');
  if (stored.length !== 8) return value;
  return `${stored.slice(0, 4)}-${stored.slice(4, 6)}-${stored.slice(6, 8)}`;
};

const dayOfWeekOf = (displayDate: string): string | undefined => {
  // 날짜 셀 표시 포맷이 'yyyy.MM.dd'(점)라 편집 시 점 구분자가 섞인다 — 숫자만 추려 8자리로 본다
  //   (저장 {@link toStoredDateValue} 와 동일 규약).
  const stored = displayDate.replace(/\D/g, '');
  if (!/^\d{8}$/.test(stored)) return undefined;
  const probe = new Date(
    Number(stored.slice(0, 4)),
    Number(stored.slice(4, 6)) - 1,
    Number(stored.slice(6, 8))
  );
  if (Number.isNaN(probe.getTime())) return undefined;
  return DAY_OF_WEEK_LABELS[probe.getDay()];
};

/**
 * 8탭 공통 그리드 1벌 — 컬럼셋은 `staticColumns[activeSheet]` 로 갈린다.
 * 시트별 그리드 컴포넌트 8개를 만들지 않는다(design 01 §7 hook #9 — 진입 Page ≤400라인 강제).
 *
 * 화면이 직접 담당하는 것:
 *   (a) 편집 잠금 — `beginningEdit`/`pastingCell` 최종 override (R-02·R-03·R-05·R-06)
 *   (b) 편집가능 셀 배경 — `formatItem` (hook #95)
 *   (c) 셀 콤보 6종 후보 주입 — AS-IS `SetComboDataRow` 이식 (R-07·R-19·R-20·R-21)
 *   (d) 파생 3종 + Plant 변경 cascade — `cellEditEnded` (R-08·R-09·R-10·R-13)
 *   (e) 붙여넣기 시 `LINE_NAME` 재파생 (R-12)
 *   (f) `ITEM_ID` 더블클릭 팝업 3중 가드 (R-11)
 *
 * 컬럼은 **전부 admin 메타 구동**이다 — `FlexGridColumn binding=` 직접 명세 금지,
 * `frozenColumns` 지정 금지(`FIXED_FLAG` 전건 `'-'`), 2단 헤더 `height` 지정 금지
 * (`Yield(Elec.)` 의 `SMALL_CLASS_LABEL_NAME` 메타가 완결한다 — design 03 §1.8 / hook #93).
 */
export const OptCapaGrid = ({
  sheet,
  bucket,
  data,
  gridRef,
  gridFilterRef,
  editTrackerRef,
  adminColumns,
  editMode,
  divisionId,
  comboSources,
  onItemCellDblClick,
  onWeekCellDblClick,
}: Props) => {
  // 셀 콤보 @토큰(@mnuId) 해소 — `VALID_YN`/`WIDE_YN` 의 `YesOrNo` 는 메타 구동이라 이 경로를 쓴다.
  const comboParams = useMemo(() => ({ mnuId: `'${MENU_ID}'` }), []);

  // 핸들러는 컬럼셋 변경 시 1회만 재등록하고, 최신 상태는 ref 로 읽는다(stale closure 방지).
  const editModeRef = useRef(editMode);
  editModeRef.current = editMode;
  const divisionIdRef = useRef(divisionId);
  divisionIdRef.current = divisionId;
  const bucketRef = useRef(bucket);
  bucketRef.current = bucket;
  const sourcesRef = useRef(comboSources);
  sourcesRef.current = comboSources;
  const itemDblClickRef = useRef(onItemCellDblClick);
  itemDblClickRef.current = onItemCellDblClick;
  const weekDblClickRef = useRef(onWeekCellDblClick);
  weekDblClickRef.current = onWeekCellDblClick;

  /**
   * (c) 셀 콤보 후보 — AS-IS `SpdMain_CellClick`(cs:3780-3828) `SetComboDataRow` 이식.
   *
   * 후보가 조회조건 division·선택 Plant·활성 시트·그 행 상위 셀에 동시에 종속되므로
   * `SCM_ADM_CMBO_SQL_M` 메타 콤보로는 등가가 안 된다(design 03 §6 Q6, 04 D-2). 그래서 FE 가
   * 후보를 계산하되, 과거처럼 `beginningEdit` 때만 주입하지 않고 **컬럼에 dataMap 을 상주**시켜
   * (아래 `cellDataMaps`) wijmo 가 비편집 셀에도 드롭다운 화살표를 그리게 한다(Type/VALID_YN 과
   * 동일). 공용 선례: `customer-model-mapping` `buildTeamDataMap`(상주 superset + getDisplayValues
   * 행 후보 좁힘). 셀 드롭다운은 **CODE 표시**다(AS-IS `NAME:=CODE`). `Daily Capa` 는 제외(cs:3780).
   */
  const cellCandidatesFor = useCallback(
    (binding: string, row: GridRow | undefined): string[] | undefined => {
      if (sheet === SHEETS.DAILY_CAPA) return undefined;
      const sources = sourcesRef.current;
      const division = divisionIdRef.current;
      switch (binding) {
        case COLUMN.PLANT_ID:
          return buildPlantCellCandidates(
            sources.plantAll,
            division,
            sources.selectedPlantCodes,
            sheet
          );
        case COLUMN.LINE_ID:
          // 그 행의 `PLANT_ID` 로 좁힌다 — 조회조건 Plant 선택이 아니다(R-20).
          return buildLineCellCandidates(sources.lineAll, division, rowPlantIdOf(row));
        case COLUMN.OPERATION_ID:
          return buildOperationCellCandidates(sources.operationAll, division, sheet);
        case COLUMN.LINE_TYPE:
          // `EE_UC` 한정이다(R-07, cs:3809-3817) — 그 외에는 후보가 없다(그 division 은 컬럼이 잠김).
          if (!canInjectLineTypeCombo(division)) return undefined;
          return buildLineTypeCellCandidates(sources.lineTypeAll, str(row?.[COLUMN.OPERATION_ID]));
        case COLUMN.FIX:
          // AS-IS 클라 리터럴 2행(공백/`Y`, cs:253-265). No Work 에만 있는 컬럼이다.
          return [...FIX_CANDIDATES];
        default:
          return undefined;
      }
    },
    [sheet]
  );

  // 콤보 컬럼별 상주 DataMap — superset(표시·역매핑용 전체 CODE) + getDisplayValues(행별 후보 좁힘).
  //   superset 내용은 표시 항등(CODE→CODE)이라 길이 시그니처로만 재생성한다(후보는 getDisplayValues
  //   가 ref 에서 실시간으로 읽으므로 division/선택Plant 변경에 재생성 불필요). Daily Capa 는 제외.
  const masterSig = [
    comboSources.plantAll.length,
    comboSources.lineAll.length,
    comboSources.operationAll.length,
    comboSources.lineTypeAll.length,
  ].join('|');
  const cellDataMaps = useMemo<Record<string, DataMap>>(() => {
    if (sheet === SHEETS.DAILY_CAPA) return {};
    const sources = sourcesRef.current;
    const superset: Record<string, string[]> = {
      [COLUMN.PLANT_ID]: sources.plantAll.map(r => str(r.CODE)),
      [COLUMN.LINE_ID]: sources.lineAll.map(r => str(r.CODE)),
      [COLUMN.OPERATION_ID]: sources.operationAll.map(r => str(r.CODE)),
      [COLUMN.LINE_TYPE]: sources.lineTypeAll.map(r => str(r.CODE)),
      [COLUMN.FIX]: [...FIX_CANDIDATES],
    };
    const maps: Record<string, DataMap> = {};
    for (const [binding, codes] of Object.entries(superset)) {
      const map = new DataMap(
        [...new Set(codes)].map(value => ({ value })),
        'value',
        'value'
      );
      // wijmo 는 편집 드롭다운 목록을 getDisplayValues(행)로 만든다 — 행 컨텍스트로 후보를 좁힌다.
      map.getDisplayValues = (rowItem?: unknown): string[] =>
        cellCandidatesFor(binding, (rowItem ?? undefined) as GridRow | undefined) ?? [];
      maps[binding] = map;
    }
    return maps;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet, masterSig, cellCandidatesFor]);

  // 그리드 인스턴스 준비 신호 — 아래 핸들러 effect 가 deps 로 들고 있다.
  //   Wijmo React wrapper 는 initialized 를 setTimeout 으로 미뤄 부르고 공용 DataGrid 는 그 콜백
  //   (`handleInitialized`)에서만 gridRef.current 를 채운다. 마운트 커밋의 effect 는 gridRef.current
  //   가 undefined 라 return 하고, adminColumns/sheet 가 이후 안 바뀌면 재실행되지 않아 편집 잠금·
  //   셀 콤보·배경색 핸들러가 영구 미설치가 된다(`BusinessPlanGrid` 동일 증상 선례).
  //   시도 횟수 상한은 그리드가 끝내 안 생길 때의 무한 루프 방지용이다.
  const [gridEpoch, setGridEpoch] = useState(0);
  useEffect(() => {
    if (gridRef.current) return;
    let attempts = 0;
    let timer = 0;
    const poll = () => {
      if (gridRef.current) {
        setGridEpoch(epoch => epoch + 1);
        return;
      }
      if (++attempts > 20) return;
      timer = window.setTimeout(poll, 0);
    };
    timer = window.setTimeout(poll, 0);
    return () => window.clearTimeout(timer);
  });

  // 상주 DataMap 적용 — `updatedLayout` 마다 재적용한다(columnGroups 재생성으로 col.dataMap 이
  //   지워져도 복구. 공용 선례 customer-model-mapping 과 동일). 비편집 셀 드롭다운 화살표가 이
  //   상주 dataMap 으로 그려진다. 메타 콤보(VALID_YN/TYPE 등)는 CBO 가 있어 공용 경로가 담당하므로
  //   여기 bindings 에 없다 — 서로 덮지 않는다.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const applyCellDataMaps = () => {
      for (const binding of Object.keys(cellDataMaps)) {
        const column = grid.getColumn(binding);
        if (column && column.dataMap !== cellDataMaps[binding]) {
          column.dataMap = cellDataMaps[binding];
        }
      }
    };
    grid.updatedLayout.addHandler(applyCellDataMaps);
    applyCellDataMaps();
    return () => {
      try {
        grid.updatedLayout?.removeHandler(applyCellDataMaps);
      } catch {
        /* unmount race */
      }
    };
  }, [gridRef, gridEpoch, cellDataMaps]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    /**
     * Yield(Elec.) `YYYYMM`(Month) 컬럼 — 공용 `columnMapping.getEditor` 는 메타 `FPDateMonth` 를
     * `FPDate` 와 같은 달력 피커(`InputDate`, 'yyyy-MM-dd')로 묶어 **일(day)까지 고를 수 있다**
     * (DMF0009 Production `START_YM`/`END_YM` 도 같은 메타를 공유하므로 공용 파일을 고치면 그 화면도
     * 바뀐다 — 이 화면만 바꾸기 위해 여기서 **이 화면 한정**으로 그리드 컬럼을 직접 덮어쓴다).
     * 달력 대신 `0000-00` 마스크 텍스트(연-월 6자리, 요일/일자 입력 칸 자체가 없음)로 바꾼다.
     */
    if (sheet === SHEETS.YLD_ELEC) {
      const monthColumn = grid.getColumn(COLUMN.YYYYMM);
      if (monthColumn) {
        monthColumn.format = 'yyyy-MM';
        monthColumn.mask = '0000-00';
        monthColumn.editor = null;
      }
    }

    /**
     * No Work `NO_WORK_DATE`(Day 모드 Date 칸) — AS-IS 는 달력 없이 직접 입력만 한다. 메타 `FPDate`
     * 가 붙이는 `InputDate`(셀 밑 드롭다운 달력)를 이 화면 한정으로 떼고 `0000-00-00` 마스크 텍스트로
     * 받는다(저장 시 `toStoredDateValue` 가 숫자만 추린다). Yield(Elec.) `YYYYMM` 과 같은 방식이다.
     */
    if (sheet === SHEETS.NO_WORK) {
      const dateColumn = grid.getColumn(COLUMN.NO_WORK_DATE);
      if (dateColumn) {
        dateColumn.mask = '0000-00-00';
        dateColumn.editor = null;
      }
    }

    const rowOf = (index: number): GridRow | undefined =>
      grid.rows[index]?.dataItem as GridRow | undefined;

    /**
     * 셀 편집 가능 판정 = **공용 메타 게이트 AND 화면 추가 잠금**.
     *
     *   ① `editMode`(=`canEdit` 권한) — 없으면 전 셀 잠금. AS-IS Edit 토글(R-02·R-03) 미채용이라
     *      권한이 있으면 조회 직후 바로 편집 가능(모드 해제 단계 없음).
     *   ② `GridUtils.isEditableCell` — `INPUT_TP_CD`(M/O/S) + `EDIT_FLAG` 메타 판정. **정본**이다.
     *      컬럼 단위 Lock 집합을 화면 상수배열로 다시 들지 않는다(hook #130).
     *   ③ `isLockedByOptCapaRule` — 메타로 못 쓰는 division·행 값 종속 잠금(R-05·R-06)만 추가.
     */
    const editableAt = (col: number, row: number): boolean => {
      if (!editModeRef.current) return false;
      if (!GridUtils.isEditableCell(grid, row, col)) return false;
      return !isLockedByOptCapaRule({
        sheet,
        binding: grid.columns[col]?.binding ?? '',
        row: rowOf(row),
        divisionId: divisionIdRef.current,
      });
    };

    // 셀 콤보 후보(`cellCandidatesFor`)와 상주 DataMap(`cellDataMaps`)은 컴포넌트 스코프로 옮겼다
    //   — 편집시 주입이 아니라 컬럼 상주 dataMap 이라야 비편집 셀에도 드롭다운 화살표가 뜬다.
    //   SOP/EOP TYPE·No Work NO_WORK_TYPE 는 메타 콤보(LookupCommon), WEEK_NAME 은 더블클릭 달력 팝업.

    /**
     * (b) 셀 배경 3색 — hook #95 §0/§3.3.
     *   · Yellow(`wj-cell-editable`)          = 지금 편집 가능
     *   · Gray  (`wj-cell-non-editable`)      = **메타상 편집 가능한데 행 조건으로 잠긴** 셀
     *   · 클래스 없음                          = 기본(White)
     *
     * Gray 대상은 `isRowConditionalLock` 이 참인 셀뿐이다(= R-06 Daily Capa × `EE_UC` × 행
     * `OPERATION_ID`). 컬럼 전체가 잠기는 R-05(`LINE_TYPE`)나 비편집 컬럼을 회색칠하면
     * hook #95 §2 안티패턴 #1·#2(조회 grid 통째 회색)가 된다 — 그 판정은
     * `optCapa.editLock.isRowConditionalLock` 주석에 근거를 뒀다.
     *
     * Wijmo 는 셀 DOM 을 재사용하므로 두 클래스를 **양쪽 모두 명시**해 해제한다(hook #95 §1-4).
     * iter-1~4 는 Gray 를 항상 `false` 로 둬 3색이 2색이었다(design `00_checklist.md:606` 이
     * "편집가능 Yellow / 편집-잠금 Gray 3색 구분 필요" 로 요구한 축).
     */
    const formatItemHandler = (
      sender: FlexGridType,
      e: { panel: unknown; row: number; col: number; cell: HTMLElement }
    ) => {
      if (e.panel !== sender.cells) return;
      const metaEditable =
        editModeRef.current && GridUtils.isEditableCell(grid, e.row, e.col);
      const grayed =
        metaEditable &&
        isRowConditionalLock({
          sheet,
          binding: grid.columns[e.col]?.binding ?? '',
          row: rowOf(e.row),
          divisionId: divisionIdRef.current,
        });
      // AS-IS 숫자 칸 음수 빨간 글자(NegativeRed) — 이 화면 그리드에만 적용한다.
      const cellValue = sender.getCellData(e.row, e.col, false);
      e.cell.style.color = typeof cellValue === 'number' && cellValue < 0 ? 'red' : '';
      toggleClass(e.cell, 'wj-cell-editable', editableAt(e.col, e.row));
      toggleClass(e.cell, 'wj-cell-non-editable', grayed);
      // `ITEM_ID` 는 메타 ctrlType 이 공백이라 공용 팝업 아이콘 조건에 걸리지 않는다. 더블클릭 팝업
      //   가드((f))와 같은 조건일 때만 `wj-cell-popup` 을 붙인다.
      toggleClass(
        e.cell,
        'wj-cell-popup',
        sheet !== SHEETS.DAILY_CAPA &&
          grid.columns[e.col]?.binding === COLUMN.ITEM_ID &&
          editableAt(e.col, e.row)
      );
    };
    grid.formatItem.addHandler(formatItemHandler);

    /**
     * (a)+(c) 편집 진입 — 잠금 판정이 먼저, 통과하면 그 행 컨텍스트로 후보를 계산해 주입한다.
     *
     * **단방향(잠그기만)** 이다: 공용 `defaultEditHandler`(`dataGridUtils.ts:370`)가 먼저 등록돼
     * 메타 `INPUT_TP_CD` 로 `cancel` 을 세워 두는데, 여기서 `false` 로 되돌리면 admin 메타를
     * 화면이 덮어쓰는 셈이 된다(CLAUDE.md §2 "속성 단위 덮어쓰기 금지"). 메타 정정이 적용된
     * 뒤(2026-09-26 iter-2)로는 되돌릴 이유도 없다 — 화면은 추가로 잠그는 역할만 한다.
     */
    const beginningEditHandler = (
      _sender: FlexGridType,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      // 셀 콤보 후보는 상주 dataMap(getDisplayValues)이 행별로 공급한다 — 여기선 편집 잠금만 강제한다.
      if (!editableAt(e.col, e.row)) e.cancel = true;
    };
    grid.beginningEdit.addHandler(beginningEditHandler);

    // 빈 날짜 칸을 열고 값 없이 벗어날 때 편집기 값(오늘 · 직전 값)이 들어가지 않게 한다.
    const prepareCellForEditHandler = (
      sender: FlexGridType,
      e: { row: number; col: number }
    ) => {
      const column = sender.columns[e.col];
      const binding = column?.binding ?? '';
      if (!DATE_DISPLAY_COLUMNS.includes(binding)) return;
      const editor = column?.editor as { isRequired: boolean; value: Date | null } | null;
      if (!editor) return;
      editor.isRequired = false;
      if (!str(rowOf(e.row)?.[binding])) editor.value = null;
    };
    grid.prepareCellForEdit.addHandler(prepareCellForEditHandler);

    /**
     * 숫자 칸 입력 상한 — AS-IS 는 모든 숫자 칸이 ±99,999,999,999,999 까지만 입력된다.
     * `InputNumber` 편집기 셀은 `activeEditor` 가 비어 있어 편집기의 `inputElement` 에 직접 단다.
     * 같은 함수 참조라 재등록해도 리스너가 쌓이지 않는다.
     */
    const prepareNumberCellHandler = (sender: FlexGridType, e: { col: number }) => {
      const column = sender.columns[e.col];
      if (column?.dataType !== DataType.Number) return;
      const input =
        (column.editor as { inputElement?: HTMLInputElement } | null)?.inputElement ??
        sender.activeEditor;
      input?.addEventListener('beforeinput', guardNumberCellMaxOnInput as EventListener, true);
    };
    grid.prepareCellForEdit.addHandler(prepareNumberCellHandler);

    /**
     * 파생 2종 — **편집 종료와 붙여넣기가 같은 함수를 쓴다**(iter-3 감사 G3-7).
     *
     * AS-IS 는 요일·Line 명 파생을 `DefaultSheetDataModel.Changed`(cs:3619-3636, 등록 cs:719-720)에
     * 걸어 셀 편집·붙여넣기·프로그램 SetValue 를 **모두** 포착한다. TO-BE 는 Wijmo 이벤트가
     * `cellEditEnded`/`pastedCell` 로 갈리므로 두 핸들러가 이 함수들을 공유해야 어긋나지 않는다
     * (경로마다 다른 코드를 두면 다시 갈라진다).
     * 반환값은 "값을 바꿨는가" = 호출부의 `invalidate()` 필요 여부다.
     */
    const applyLineNameDerivation = (row: GridRow): boolean => {
      const lineId = str(row[COLUMN.LINE_ID]);
      if (!lineId) return false;
      const lineName = deriveLineName(sourcesRef.current.lineAll, lineId);
      if (lineName === undefined) return false;
      row[COLUMN.LINE_NAME] = lineName;
      return true;
    };
    /** `NO_WORK_DATE` → `DAY_OF_WEEK`(R-13, 영문 3글자 대문자 고정 — locale 의존 금지). */
    const applyDayOfWeekDerivation = (row: GridRow): boolean => {
      const dayOfWeek = dayOfWeekOf(str(row[COLUMN.NO_WORK_DATE]));
      if (!dayOfWeek) return false;
      row[COLUMN.DAY_OF_WEEK] = dayOfWeek;
      return true;
    };

    /**
     * (d) 편집 종료 — 파생 3종 + Plant 변경 cascade.
     *   · `PLANT_ID` 변경 → 새 Line 후보에 현재 `LINE_ID` 가 **없을 때만** 클리어(R-10)
     *   · `LINE_ID` 변경 → `LINE_NAME`(R-08) + `OPERATION_ID`(R-09, 못 찾으면 공백이 정답)
     *   · `NO_WORK_DATE` 변경 → `DAY_OF_WEEK`(R-13, 영문 3글자 대문자)
     */
    const cellEditEndedHandler = (sender: FlexGridType, e: { row: number; col: number }) => {
      const binding = sender.columns[e.col]?.binding ?? '';
      const row = rowOf(e.row);
      if (!row) return;
      const sources = sourcesRef.current;
      const division = divisionIdRef.current;

      if (DATE_DISPLAY_COLUMNS.includes(binding) && str(row[binding])) {
        row[binding] = toDisplayDate(str(row[binding]));
      }

      if (binding === COLUMN.PLANT_ID) {
        const lineId = str(row[COLUMN.LINE_ID]);
        if (shouldClearLineOnPlantChange(sources.lineAll, division, rowPlantIdOf(row), lineId)) {
          row[COLUMN.LINE_ID] = '';
          row[COLUMN.LINE_NAME] = '';
        }
      } else if (binding === COLUMN.LINE_ID) {
        applyLineNameDerivation(row);
        // `OPERATION_ID` 는 값이 비어도 파생을 돌린다 — 못 찾으면 **공백이 정답**이다(R-09).
        row[COLUMN.OPERATION_ID] = deriveOperationByLine(
          sources.plantCandidates,
          sources.lineCandidates,
          str(row[COLUMN.DIVISION_ID]),
          str(row[COLUMN.PLANT_ID]),
          str(row[COLUMN.LINE_ID])
        );
      } else if (binding === COLUMN.NO_WORK_DATE && sheet === SHEETS.NO_WORK) {
        applyDayOfWeekDerivation(row);
      }
      sender.invalidate();
    };
    grid.cellEditEnded.addHandler(cellEditEndedHandler);

    // (a) 붙여넣기도 같은 게이트 — AS-IS 가 이미 잠근 셀에 값이 들어가면 안 된다.
    const pastingCellHandler = (
      sender: FlexGridType,
      e: { cancel: boolean; row: number; col: number; data?: unknown }
    ) => {
      if (!editableAt(e.col, e.row)) {
        e.cancel = true;
        return;
      }
      if (
        sender.columns[e.col]?.dataType === DataType.Number &&
        typeof e.data === 'string' &&
        exceedsNumberCellMax(e.data)
      ) {
        e.cancel = true;
      }
    };
    grid.pastingCell.addHandler(pastingCellHandler);

    /**
     * (e) 붙여넣기 완료 — `LINE_ID` 열이면 `LINE_NAME`(R-12, cs:3638-3661), `NO_WORK_DATE` 열이면
     * `DAY_OF_WEEK`(R-13) 재파생.
     *
     * 붙여넣기는 편집 세션을 거치지 않아 `cellEditEnded` 가 뜨지 않으므로 `pastedCell` 을 따로
     * 태운다(자매 선례 `business-plan`). AS-IS 는 범위를 순회하며 **텍스트가 빈 셀은 건너뛴다**.
     * `Daily Capa` 는 제외 대상이다(cs:3642).
     *
     * 요일 축을 빠뜨리면 날짜를 붙여넣어도 `DAY_OF_WEEK` 가 이전 값으로 남고, 그 컬럼은
     * `INPUT_TP_CD='S'` 라 사용자가 손으로 고칠 수도 없다(iter-3 감사 G3-7).
     */
    const pastedCellHandler = (sender: FlexGridType, e: { row: number; col: number }) => {
      if (sheet === SHEETS.DAILY_CAPA) return;
      const binding = sender.columns[e.col]?.binding ?? '';
      const row = rowOf(e.row);
      if (!row) return;
      let changed = false;
      if (binding === COLUMN.LINE_ID) changed = applyLineNameDerivation(row);
      else if (binding === COLUMN.NO_WORK_DATE && sheet === SHEETS.NO_WORK) {
        changed = applyDayOfWeekDerivation(row);
      }
      if (!changed) return;
      sender.invalidate();
    };
    grid.pastedCell.addHandler(pastedCellHandler);

    /**
     * (f) `ITEM_ID` 더블클릭 → 공용 Item 팝업. 가드 3중(cs:3732-3765):
     *   ① 헤더가 아니다 ② 편집권한 있음(`editMode`=`canEdit`) ③ 활성시트가 `Daily Capa` 가 아니다.
     * 팝업 셀은 더블클릭이 인라인 편집으로 먼저 빠지지 않게 진입을 취소한다(nscm-patterns §5-16).
     */
    const dblClickHandler = (event: MouseEvent) => {
      if (sheet === SHEETS.DAILY_CAPA) return;
      if (!editModeRef.current) return;
      const hit = grid.hitTest(event);
      if (hit.cellType !== CellType.Cell) return;
      const binding = grid.columns[hit.col]?.binding;
      const isWeekCell =
        binding === COLUMN.WEEK_NAME && sheet === SHEETS.NO_WORK && bucketRef.current === BUCKET.WEEK;
      if (binding !== COLUMN.ITEM_ID && !isWeekCell) return;
      const row = GridUtils.getRow(grid, hit.row) as GridRow | undefined;
      if (!row) return;
      grid.finishEditing(true);
      if (isWeekCell) {
        // 셀 DOM 은 Wijmo 가 재사용하므로 요소 대신 열 때의 좌표만 넘긴다.
        const cell = (event.target as HTMLElement).closest<HTMLElement>('.wj-cell');
        const rect = cell?.getBoundingClientRect();
        weekDblClickRef.current(row, {
          top: rect?.bottom ?? event.clientY,
          left: rect?.left ?? event.clientX,
        });
      } else itemDblClickRef.current(row, sheet);
    };
    grid.hostElement.addEventListener('dblclick', dblClickHandler);

    return () => {
      try {
        grid.formatItem?.removeHandler(formatItemHandler);
        grid.beginningEdit?.removeHandler(beginningEditHandler);
        grid.prepareCellForEdit?.removeHandler(prepareCellForEditHandler);
        grid.prepareCellForEdit?.removeHandler(prepareNumberCellHandler);
        grid.cellEditEnded?.removeHandler(cellEditEndedHandler);
        grid.pastingCell?.removeHandler(pastingCellHandler);
        grid.pastedCell?.removeHandler(pastedCellHandler);
        grid.hostElement?.removeEventListener('dblclick', dblClickHandler);
      } catch {
        /* unmount race */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminColumns, sheet, gridEpoch]);

  return (
    <DataGrid
      gridRef={gridRef}
      gridFilterRef={gridFilterRef}
      editTrackerRef={editTrackerRef}
      itemsSource={data as unknown as WijmoRowItem[]}
      staticColumns={adminColumns}
      comboParams={comboParams}
      sheetName={ADMIN_SHEET_NAME[sheet]}
      excelFileName={EXCEL_FILE_NAME}
    />
  );
};
