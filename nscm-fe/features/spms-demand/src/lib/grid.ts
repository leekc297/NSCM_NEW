// SDM 공통 — useCheckbox 그리드에서 체크된 row 를 모은다 (row.isSelected).
//   GridUtils.getSelectedRows(포커스 선택 기준)와 다르다 — 체크 대상 버튼 로직은 이것을 사용한다.
import {
  DataMap,
  SelectionMode,
  type CellRangeEventArgs,
  type FlexGrid,
  type FormatItemEventArgs,
} from '@mescius/wijmo.grid';
import type { ColumnFilter, FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { InputDate, InputDateTime } from '@mescius/wijmo.input';
import {
  createElement,
  memo,
  useCallback,
  useRef,
  type ComponentProps,
  type PointerEvent as ReactPointerEvent,
} from 'react';

import type { FlexGridColumnConfig } from '@foundation/models';
import { filterComboRowsByRowItem, GridAction } from '@foundation/utils';
import { DataGrid as SharedDataGrid } from '@shared/components';
import { useUIStore } from '@shared/stores';

import { toText } from './call-proc';
import { parseAnyDate, toDisplayDate } from './date';
import { formatThousands, formatPercent } from './number';

// ⭐ SPMS 공통 — 공용 DataGrid 는 부모 리렌더마다 columnGroups 를 통째로 재대입해 props 가
//   그대로여도 그리드 전체가 다시 그려진다(깜빡임). @shared 는 수정 금지 원칙이라 여기서 memo 로
//   감싸 **같은 이름으로** 재노출한다 — SPMS 화면은 DataGrid 를 @shared 가 아닌 lib/grid 에서
//   import 한다. props 참조가 전부 같으면 리렌더 자체를 건너뛴다.
//   ⚠ 호출부 의무: itemsSource 배열·formatItem/initialized 등 함수 props 는 참조 고정
//   (useMemo/useCallback/모듈 함수). 인라인 리터럴을 넘기면 memo 가 무력화된다
//   (memory: datagrid-rerender-flicker).
// ⭐ SPMS 공통 — 날짜 셀을 열었다 값 그대로 닫아도 수정(M)이 찍히는 문제 방지.
//   공용 EditTracker 는 원본(커서 ISO 문자열)과 에디터 커밋값(InputDate → Date)을 타입째 비교해
//   항상 "다름" 으로 본다. @foundation 은 수정 금지라 여기서 날짜가 같으면 커밋을 취소한다
//   (취소 시 셀 값이 원본 그대로라 EditTracker 가 M 을 켜지 않는다). InputDateTime 은 초 단위 비교.
const unchangedDateGuarded = new WeakSet<FlexGrid>();

const cancelUnchangedDateEdit = (grid: FlexGrid): void => {
  if (unchangedDateGuarded.has(grid)) return;
  unchangedDateGuarded.add(grid);
  grid.cellEditEnding.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
    const editor = s.columns[e.col]?.editor;
    if (!(editor instanceof InputDate)) return;
    const format = editor instanceof InputDateTime ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
    const oldValue = parseAnyDate(s.getCellData(e.row, e.col, false))?.format(format) ?? '';
    const newValue = parseAnyDate(s.activeEditor?.value ?? editor.value)?.format(format) ?? '';
    if (oldValue === newValue) e.cancel = true;
  });
};

const GuardedDataGrid = (props: ComponentProps<typeof SharedDataGrid>) => {
  const { initialized } = props;
  const handleInitialized = useCallback(
    (grid: FlexGrid) => {
      cancelUnchangedDateEdit(grid);
      initialized?.(grid as never);
    },
    [initialized]
  );
  return createElement(SharedDataGrid, { ...props, initialized: handleInitialized });
};

export const DataGrid = memo(GuardedDataGrid) as typeof SharedDataGrid;
const NUMBER_FORMAT = [
  'CONVERTER',
  'REQ_QTY_S_OUT',
  'REQ_QTY_T_INP',
  'REQ_QTY_T_OUT',
  'REQ_QTY_Z_OUT',
  'REQ_TOTAL_OUT',
] as const;
const PERCENT_FROMAT = ['YIELD_LOSS', 'YIELD_WITHOUT_LOSS'] as const;
const ERASE_FROMAT = ['GUBUN'] as const;

// ⭐ SPMS 공통 — 셀 콤보 드롭다운을 서버 순서(콤보 SQL ORDER BY, 보통 DISPLAY_SEQ)대로 유지한다.
//   공용 getDataMap(@foundation columnMapping sortComboDisplayNames)이 표시 목록을
//   숫자→영어→한글 사전순으로 재정렬해 서버 순서가 무시되는데, SPMS 화면은 등록 순서가 의미라
//   되돌린다. foundation 은 타 모듈 공용이라 건드리지 않고(SDM 로컬 공통 원칙) 여기서 감싼다.
//   방식: getDisplayValues 결과(좁힘·중복제거는 공용 로직 그대로)를 원본 행 순서
//   (dataMap.collectionView.items — 서버 응답 순서)로만 재정렬한다.
//   ⭐ ATTRIBUTE2 행 필터 콤보는 **그 행으로 좁힌 서버 행**의 순서를 기준으로 삼는다 —
//   전역 첫 등장 기준은 사업부 간 중복 NAME(예: SpmsSopPlantByDiv 의 DESCRIPTION)이
//   타 사업부 블록 인덱스로 당겨져 블록 내 순서가 섞인다. 좁힘은 공용 filterComboRowsByRowItem
//   재사용 — "드롭다운에 뜨는 값" 판정과 같은 함수라 후보 집합과 어긋나지 않는다.
//   dataMap 은 DataGrid 재렌더마다 재생성되므로 initialized 1회 wrap 으로는 부족하다 —
//   편집/붙여넣기 진입 이벤트마다 현재 인스턴스를 wrap 한다(WeakSet 중복 방지). 전 컬럼을
//   한 번에 wrap 해 cascade 첫 후보 자동입력(attachComboCascadeAutoFill)도 같은 순서를 본다.
const serverOrderApplied = new WeakSet<DataMap>();

const applyServerComboOrder = (dataMap: DataMap | null | undefined, attribute2?: string): void => {
  if (!dataMap || serverOrderApplied.has(dataMap)) return;
  serverOrderApplied.add(dataMap);
  const sorted = dataMap.getDisplayValues.bind(dataMap);
  dataMap.getDisplayValues = rowItem => {
    const items = (dataMap.collectionView?.items ?? []) as { NAME?: unknown }[];
    const scoped =
      rowItem && attribute2
        ? (filterComboRowsByRowItem(items as never, attribute2, rowItem as never) as {
            NAME?: unknown;
          }[])
        : items;
    const base = scoped.length > 0 ? scoped : items;
    const orderByName = new Map<string, number>();
    base.forEach((item, index) => {
      const name = toText(item?.NAME);
      if (!orderByName.has(name)) orderByName.set(name, index);
    });
    return [...sorted(rowItem)].sort(
      (a, b) =>
        (orderByName.get(a) ?? Number.MAX_SAFE_INTEGER) -
        (orderByName.get(b) ?? Number.MAX_SAFE_INTEGER)
    );
  };
};

// 콤보가 있는 SDM 그리드의 initialized 에 연결해 쓴다 (restoreMultiRangeSelection 과 동일 사용법).
//   getAttr2: 바인딩 → 컬럼 메타 ATTRIBUTE2 (행 필터 콤보의 좁힘 기준 — 화면 메타 ref 에서 읽는다).
//   생략 시 전역 items 첫 등장 기준(구 동작 — 행 필터 없는 콤보는 결과 동일).
const serverOrderGridApplied = new WeakSet<FlexGrid>();

export const keepServerComboOrder = (
  grid: FlexGrid,
  getAttr2?: (binding: string) => string | undefined
): void => {
  // 인스턴스당 1회 — useEffect 재실행(메타/dataMap 변경)에도 핸들러가 중복 등록되지 않는다
  if (serverOrderGridApplied.has(grid)) return;
  serverOrderGridApplied.add(grid);
  const wrapAllColumnDataMaps = (sender: FlexGrid) => {
    for (let i = 0; i < sender.columns.length; i++) {
      const column = sender.columns[i];
      applyServerComboOrder(column.dataMap, getAttr2?.(column.binding ?? ''));
    }
  };
  grid.beginningEdit.addHandler(wrapAllColumnDataMaps as never);
  grid.pastingCell.addHandler(wrapAllColumnDataMaps as never);
};

// ⭐ SPMS 공통 — 상위 셀(parentBinding)이 비어 있으면 하위 콤보(childBinding) 드롭다운을 비운다.
//   공용 좁힘(filterComboRowsByRowItem)은 상위가 비면 그 조건을 건너뛰어 모든 상위의 후보를 다
//   보여준다. 상위를 먼저 골라야 하는 콤보(셀 유형 → Stack 공법)에만 건다. 목록만 비우고 셀 값은
//   건드리지 않는다. dataMap 은 재렌더마다 재생성되므로 keepServerComboOrder 처럼 편집/붙여넣기
//   진입 때마다 현재 인스턴스를 wrap 한다. initialized 에서 1회 호출.
const parentRequiredApplied = new WeakSet<DataMap>();

export const requireComboParent = (
  grid: FlexGrid,
  childBinding: string,
  parentBinding: string
): void => {
  const wrapChildDataMap = (sender: FlexGrid) => {
    const dataMap = sender.getColumn(childBinding)?.dataMap;
    if (!dataMap || parentRequiredApplied.has(dataMap)) return;
    parentRequiredApplied.add(dataMap);
    const narrowed = dataMap.getDisplayValues.bind(dataMap);
    dataMap.getDisplayValues = rowItem =>
      rowItem && toText((rowItem as Record<string, unknown>)[parentBinding]).trim() === ''
        ? []
        : narrowed(rowItem);
  };
  grid.beginningEdit.addHandler(wrapChildDataMap as never);
  grid.pastingCell.addHandler(wrapChildDataMap as never);
};

// ⭐ SPMS 공통 — 사업부 셀은 콤보 dataMap NAME("81 Automotive Battery")이 아니라 코드("81")만
//   표시한다 (2026-08 협의 — 그리드 표시 축만. 편집 드롭다운 후보/조회조건 라벨은 NAME 그대로).
//   formatItem 으로 표시만 덮어쓰므로 저장값·cascade(ATTRIBUTE2)·dataMap 계약에는 영향 없다.
//   편집 중 셀은 건드리지 않는다 — 삽입된 편집기 <input> 이 지워지는 사고 방어 (DMF0044 계보).
//   그리드 인스턴스당 1회 등록(WeakSet) — initialized/effect 어디서 불러도 중복 등록되지 않는다.
const divisionCodeApplied = new WeakSet<FlexGrid>();

export const keepDivisionCodeDisplay = (grid: FlexGrid): void => {
  if (divisionCodeApplied.has(grid)) return;
  divisionCodeApplied.add(grid);
  grid.formatItem.addHandler((sender: FlexGrid, event: FormatItemEventArgs) => {
    if (event.panel !== sender.cells) return;
    const binding = sender.columns[event.col]?.binding;
    if (binding !== 'DIVISION_ID' && binding !== 'DIVISION_NAME') return;
    if (sender.editRange?.contains(event.row, event.col)) return;
    const row = sender.rows[event.row]?.dataItem as { DIVISION_ID?: unknown } | undefined;
    const code = toText(row?.DIVISION_ID);
    if (event.cell.textContent !== code) event.cell.textContent = code;
  });
};

// ⭐ SPMS 공통 — 컬럼 헤더 도움말. getHelp(binding) 문구가 있는 컬럼은 라벨 옆에 ⓘ 를 붙이고
//   헤더 셀 전체에 title 툴팁을 단다 (공용 setCellTooltip 은 본문 셀만 다룬다).
//   대상은 라벨이 있는 leaf 헤더 — 판정은 공용 formatSortableColumns 와 같다(병합 범위 아래 끝 =
//   마지막 헤더 행): 세로 병합 고정열은 잡히고 상위 그룹 헤더는 빠진다. wijmo 는 헤더 셀 DOM 을
//   다른 컬럼에 재사용하므로 매번 이전 ⓘ/title 을 지운 뒤 다시 판정한다.
//   ⓘ 는 정렬 표시(◆/화살표) 앞에 끼우고 pointer-events 를 끊는다 — 헤더 클릭은 셀이 받고
//   (셀 자식 분리로 인한 클릭 유실 방지, useCellButtonPress 주석) 툴팁은 셀 title 이 띄운다.
//   아이콘은 lges Label tooltipIcon 과 같은 StatusInfoIcon(lined) — React 컴포넌트는 wijmo 헤더 DOM 에
//   못 넣으므로 @lges/design-system StatusInfoLinedSvg 의 path 를 옮겨 SVG 문자열로 박고, 색은
//   Label 과 같은 palette.semantic.color.commonTextLight(#5B5C5B), 크기는 헤더 높이에 맞춰 16px.
//   그리드 인스턴스당 1회 등록(WeakSet).
const HEADER_HELP_ICON_CLASS = 'spms-header-help-icon';
const HEADER_HELP_ICON_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
  '<path fill-rule="evenodd" clip-rule="evenodd" d="M12 20.8C16.8601 20.8 20.8 16.8601 20.8 12C20.8 7.13989 16.8601 3.2 12 3.2C7.13989 3.2 3.2 7.13989 3.2 12C3.2 16.8601 7.13989 20.8 12 20.8ZM12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/>' +
  '<path d="M11.25 11.25C11.25 10.8358 11.5858 10.5 12 10.5C12.4142 10.5 12.75 10.8358 12.75 11.25V15.75C12.75 16.1642 12.4142 16.5 12 16.5C11.5858 16.5 11.25 16.1642 11.25 15.75V11.25Z"/>' +
  '<path d="M13 8C13 8.55228 12.5523 9 12 9C11.4477 9 11 8.55228 11 8C11 7.44772 11.4477 7 12 7C12.5523 7 13 7.44772 13 8Z"/>' +
  '</svg>';
const headerHelpApplied = new WeakSet<FlexGrid>();

export const keepHeaderHelpTooltip = (
  grid: FlexGrid,
  getHelp: (binding: string) => string | undefined
): void => {
  if (headerHelpApplied.has(grid)) return;
  headerHelpApplied.add(grid);
  grid.formatItem.addHandler((sender: FlexGrid, event: FormatItemEventArgs) => {
    if (event.panel !== sender.columnHeaders) return;
    const cell = event.cell;
    cell.querySelector(`:scope > .${HEADER_HELP_ICON_CLASS}`)?.remove();
    cell.removeAttribute('title');
    const range = sender.getMergedRange(event.panel, event.row, event.col);
    if ((range?.row2 ?? event.row) !== event.panel.rows.length - 1) return;
    const help = getHelp(sender.columns[event.col]?.binding ?? '');
    if (!help) return;
    cell.title = help;
    const icon = document.createElement('span');
    icon.className = HEADER_HELP_ICON_CLASS;
    icon.innerHTML = HEADER_HELP_ICON_SVG;
    icon.style.display = 'inline-flex';
    icon.style.verticalAlign = 'middle';
    icon.style.marginLeft = '4px';
    icon.style.color = '#5B5C5B';
    icon.style.pointerEvents = 'none';
    cell.insertBefore(
      icon,
      cell.querySelector(
        ':scope > .wj-sort-unsorted-icon, :scope > .wj-glyph-up, :scope > .wj-glyph-down'
      )
    );
  });
};

// ⭐ useCheckbox 그리드 드래그 선택 복원 — wijmo Selector 는 unbound 생성 시 grid.selectionMode 를
//   Cell(단일 셀)로 강제해(wijmo.grid.selector column setter) 드래그 범위 선택·범위 복사/붙여넣기가
//   막힌다. DataGrid 는 initialized 를 내부 설정(setCheckbox 포함)이 모두 끝난 뒤 마지막에 호출하므로
//   여기서 MultiRange 로 되돌린다. SDM useCheckbox 그리드의 initialized 에 연결해 쓴다.
export const restoreMultiRangeSelection = (grid: FlexGrid): void => {
  grid.selectionMode = SelectionMode.MultiRange;
};

// ⭐ SPMS 공통 — DATE 원형 커서 컬럼(BE Jackson 'yyyy-MM-dd HH:mm:ss' 문자열)의 값 필터 목록·판정을
//   그리드 표시('YYYY.MM.DD')와 맞춘다. wijmo ValueFilter 는 목록 텍스트(getUniqueValues)와 apply
//   판정 모두 `valueFilter.dataMap ? getDisplayValue(v) : Globalize.format(v, col.format)` 인데
//   문자열 값에는 column.format 이 안 먹어 원문(시분초)이 그대로 뜬다. DataMap 서브클래스로
//   getDisplayValue 만 덮어 valueFilter 에 붙인다(조건 필터는 원문 비교 그대로).
//   ColumnFilter 는 itemsSourceChanged 마다 wijmo 가 비우고(clear) 헤더 formatItem/filterDefinition
//   복원/에디터 오픈 때 getColumnFilter(col, true) 로 다시 만든다 — 내부 호출이 전부
//   this.getColumnFilter 라 인스턴스 메서드를 감싸면 생성 경로 전부에서 dataMap 이 붙는다.
//   filter 인스턴스당 1회(WeakSet). 그리드 initialized(공용 DataGrid 가 filter 를 만든 뒤)에서 부른다.
class DateDisplayMap extends DataMap {
  constructor() {
    super([]);
  }
  getDisplayValue(key: unknown): string {
    return toDisplayDate(key);
  }
}
const dateDisplayMap = new DateDisplayMap();
const dateFilterApplied = new WeakSet<FlexGridFilter>();

export const keepDateFilterDisplay = (
  filter: FlexGridFilter | null | undefined,
  isDateColumn: (binding: string) => boolean
): void => {
  if (!filter || dateFilterApplied.has(filter)) return;
  dateFilterApplied.add(filter);
  const original = filter.getColumnFilter.bind(filter);
  filter.getColumnFilter = (col, create): ColumnFilter => {
    const columnFilter = original(col, create);
    const binding = columnFilter?.column?.binding ?? '';
    if (columnFilter && isDateColumn(binding) && !columnFilter.valueFilter.dataMap) {
      columnFilter.valueFilter.dataMap = dateDisplayMap;
    }
    return columnFilter;
  };
};

// ⭐ SPMS 공통 — Excel Download 날짜 보정. 공용 GridAction.excelDownload 는 export 직전에 컬럼을
//   format 없이 재구성하고 셀 원시값(getCellData)을 쓴다 — 화면의 'YYYY.MM.DD' 는 formatItem DOM
//   치환이라 파일에 안 실린다. 그 결과 (실측 2026-09-21, wijmo.xlsx 직렬화 재현):
//     FPDate      : isDate=true → 문자열을 new Date() 로 바꿔 일련번호화하는데 서식이 General → '46253'
//     FPDateText 등: ISO 원문 텍스트('2026-08-19T00:00:00') 그대로
//   foundation 은 타 모듈 공용이라 건드리지 않고(SDM 로컬 공통 원칙) 여기서 감싼다. 변환
//   (FlexGridXlsxConverter.save)이 호출 안에서 동기로 끝나므로 (SDM2020 handleExcelDownload 와 같은 방식)
//   ① 날짜 셀 값을 잠시 표시 문자열로 ② 날짜 leaf 의 _ctrlType 을 잠시 비워(isDate 재변환 차단)
//   호출 직후 원복한다 — 파일만 'YYYY.MM.DD' 텍스트가 된다 (그리드 값·EditTracker 는 그대로).
//   gridAction 이 읽는 leaf 는 grid.columnGroups 의 같은 객체라 여기서 바꾼 값이 그대로 보인다.
//   ⚠ 다단 헤더 저장 실패 시의 비동기 평탄 폴백은 원복 뒤에 다시 변환하므로 보정이 빠진다.
//   ⚠ 그리드 우클릭 메뉴 Export 는 공용 DataGrid 가 GridAction 을 직접 불러 이 경로를 타지 않는다.
//   사용: SubTitle hotkeyConfig 의 excel 에 연결한다.
const collectDateLeaves = (groups: FlexGridColumnConfig[]): FlexGridColumnConfig[] =>
  groups.flatMap(group => {
    if (group.columns?.length) return collectDateLeaves(group.columns);
    return group.binding && toText(group._ctrlType).startsWith('FPDate') ? [group] : [];
  });

//   grid 는 행 타입 무관(FlexGrid 기본 제네릭) — 탭 화면은 탭별 행 타입 유니온 ref 를 그대로 넘긴다.
export const excelDownloadWithDisplayDates = (
  grid: FlexGrid | null | undefined,
  fileName: string
): void => {
  if (!grid) return;
  const leaves = collectDateLeaves((grid.columnGroups ?? []) as FlexGridColumnConfig[]);
  const bindings = leaves.map(leaf => leaf.binding as string);
  const items = (grid.collectionView?.items ?? []) as Record<string, unknown>[];
  const savedCtrlTypes = leaves.map(leaf => leaf._ctrlType);
  const savedValues = items.map(item => bindings.map(binding => item[binding]));
  leaves.forEach(leaf => {
    leaf._ctrlType = undefined;
  });

  items.forEach(item => {
    PERCENT_FROMAT.forEach(binding => {
      item[binding] = formatPercent(item[binding]);
    });
    NUMBER_FORMAT.forEach(binding => {
      item[binding] = formatThousands(item[binding]);
    });
    ERASE_FROMAT.forEach(binding => {
      if (item[binding] === '-') item[binding] = '';
    });
    bindings.forEach(binding => {
      item[binding] = toDisplayDate(item[binding]);
    });
  });
  try {
    void GridAction.excelDownload(grid as never, fileName, useUIStore.getState().setProgress);
  } finally {
    leaves.forEach((leaf, i) => {
      leaf._ctrlType = savedCtrlTypes[i];
    });
    items.forEach((item, i) => {
      bindings.forEach((binding, j) => {
        item[binding] = savedValues[i][j];
      });
    });
  }
};

export const collectCheckedRows = <T>(grid: FlexGrid<T> | null | undefined): T[] => {
  if (!grid) return [];
  const rows: T[] = [];
  for (const element of grid.rows) {
    if (element?.isSelected) rows.push(element.dataItem as T);
  }
  return rows;
};

// ⭐ 3상태 체크박스 서버 문자열 (REQ_CHECK/DISABLE_CHECK 사본 통합 — FE 재파생 금지, 값 그대로 왕복.
//   DISABLED = 편집 잠금 / CHECKED = 진행 중 / UNCHECKED = 선택 가능)
export const CHECK_STATE = {
  DISABLED: 'DISABLED',
  CHECKED: 'CHECKED',
  UNCHECKED: 'UNCHECKED',
} as const;

// 체크 토글 게이트 — 서버 2값(CHECKED/UNCHECKED)만 토글, 그 외(DISABLED 등) 잠금
export const isCheckToggleable = (value: unknown): boolean => {
  const s = toText(value);
  return s === CHECK_STATE.CHECKED || s === CHECK_STATE.UNCHECKED;
};

// INPUT_TP_CD 편집형 판정 (IM/IO/M/O — 'S'/미지정 = 불가. admin UI Category Setup 메타 단일 원천.
//   행 게이트(MOD_ROW_YN 등)는 화면별 editLock 몫 — 여기는 컬럼 축만)
export const isEditableInputTp = (inputTpCd: string | undefined): boolean =>
  inputTpCd === 'IM' || inputTpCd === 'IO' || inputTpCd === 'M' || inputTpCd === 'O';

// 체크 토글 다음 값 — CHECKED ↔ UNCHECKED 2값만 (그 외 값은 그대로 — 잠금은 isCheckToggleable 몫)
export const nextCheckState = (value: unknown): string => {
  const s = toText(value);
  if (s === CHECK_STATE.CHECKED) return CHECK_STATE.UNCHECKED;
  if (s === CHECK_STATE.UNCHECKED) return CHECK_STATE.CHECKED;
  return s;
};

// ⭐ SPMS 공통 — FPCheckBox 메타 셀 렌더 (SDM5010 TAB2 DISABLE_YN 인라인 구현 승격분).
//   서버 문자열(CHECKED/UNCHECKED/DISABLED)을 체크박스로 그린다. 편집기 경유 금지 — 클릭 토글은
//   화면 클릭 핸들러 몫(값 왕복은 문자열 그대로). 체크박스 자체는 pointer-events 를 끊어
//   (className 으로) 셀 클릭 한 곳으로 이벤트를 모은다. 편집 중 셀은 호출부가 건너뛴다.
export const renderCheckboxCell = (
  cell: HTMLElement,
  value: unknown,
  options: { className?: string; enabled?: boolean } = {}
): void => {
  const text = toText(value);
  cell.textContent = '';
  cell.style.textAlign = 'center';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  if (options.className) checkbox.className = options.className;
  checkbox.checked = text === CHECK_STATE.CHECKED;
  checkbox.disabled = !(options.enabled ?? isCheckToggleable(text));
  checkbox.tabIndex = -1;
  cell.appendChild(checkbox);
};

// ⭐ SPMS 공통 — wijmo 셀 안에 portal 로 앉힌 버튼의 첫 클릭 유실 방지 (SDM1010 원형 승격분).
//   버튼을 누르면(mousedown) wijmo 가 셀을 선택하고, 공용 DataGrid 의 selectionChanged →
//   refresh(false) 가 셀 내용을 비웠다가(wijmo updateCell: element 자식이 있으면 textContent='')
//   formatItem 이 컨테이너를 재부착한다. mousedown 대상이 그 사이 DOM 에서 빠져 브라우저가 click 을
//   보내지 않는다(두 번째 클릭은 선택이 같아 refresh 가 없어 정상). 그래서 onClick 대신 pointerup 에서
//   실행한다. 누른 버튼과 뗀 버튼이 같을 때만 — 드래그 선택을 버튼 위에서 놓는 경우 제외.
//   사용: const press = useCellButtonPress(); <Button {...press(`${rowKey}:approve`, () => ...)} />
//   pressKey 는 셀 안 버튼마다 고유해야 한다. 키보드(Enter/Space) 실행은 지원하지 않는다.
export const useCellButtonPress = () => {
  const pressedKeyRef = useRef<string | null>(null);
  return (pressKey: string, action: () => void) => ({
    onPointerDown: (event: ReactPointerEvent) => {
      pressedKeyRef.current = event.button === 0 ? pressKey : null;
    },
    onPointerUp: (event: ReactPointerEvent) => {
      if (event.button !== 0 || pressedKeyRef.current !== pressKey) return;
      pressedKeyRef.current = null;
      action();
    },
  });
};

// ⭐ SPMS 공통 — 셀 세로 병합 대상 컬럼을 메타로 결정한다 (공용 DataGrid 는 allowMerging≠None 이면
//   전 컬럼 allowMerging=true 로 만든다 — 화면은 병합 컬럼만 남기고 나머지를 끈다).
//   isMergeColumn(binding) = 컬럼 메타 판정(예: ATTRIBUTE1='MERGE'). 컬럼은 itemsSource/메타 변경마다
//   재생성되므로 updatedLayout 에 걸어 쓴다 (호출부 effect cleanup 에서 반환 함수 호출).
export const keepMergeColumnsByMeta = (
  grid: FlexGrid,
  isMergeColumn: (binding: string) => boolean
): (() => void) => {
  const apply = () => {
    for (let i = 0; i < grid.columns.length; i++) {
      const column = grid.columns[i];
      const merge = isMergeColumn(column.binding ?? '');
      if (column.allowMerging !== merge) column.allowMerging = merge;
    }
  };
  grid.updatedLayout.addHandler(apply);
  apply();
  return () => {
    try {
      grid.updatedLayout?.removeHandler(apply);
    } catch {
      /* unmount race */
    }
  };
};

// ⭐ SPMS 공통 — 호스트 크기가 바뀐 뒤 wijmo 전체 레이아웃 갱신(_updateLayout)이 **반드시** 돌게 한다.
//
//   wijmo Control._handleResize 는 `_szCtl` 을 새 크기로 먼저 바꾸고 invalidate() 로 full refresh 를
//   10ms 타이머(Control._REFRESH_INTERVAL)에 예약한다. 그 10ms 안에 누가 refresh(false) 를 부르면
//   Control.refresh 가 타이머를 지우며 `_fullUpdate=false` 로 만들어 full refresh 가 사라진다.
//   `_szCtl` 은 이미 새 크기라 wijmo 는 재시도하지 않는다 → `_szClient`(hitTest 좌표 판정 캐시)가
//   예전 크기로 영구 고착 → 셀은 보이는데 클릭해도 cellType=None/row=-1 (창 리사이즈/줌 전까지).
//   refresh(false) 출처 = 공용 DataGrid 의 `selectionChanged → sender.refresh(false)`. selectionChanged 는
//   데이터 바인딩(_bindGrid → _syncSelection)에도 나므로, 빌드 클릭 한 번에 따로 오는 두 응답
//   (process → 상단 ProcessFlow 등장 = 리사이즈 / build → 행 바인딩 = refresh(false)) 이 10ms 안에
//   붙느냐로 "어떤 때는 되고 어떤 때는 안 되는" 증상이 갈렸다 (SDM2020 실측 2026-09-04).
//
//   처방 = 취소를 막는다. 이 인스턴스의 refresh(false) 는 full refresh 가 예약돼 있으면 full 로 승격.
//   (공용 층 정답은 DataGrid 가 refresh(false) 대신 invalidate(false) 를 쓰는 것 — @shared 수정 금지라
//   여기서 인스턴스 own property 로 감싼다. FlexGrid.prototype.refresh 의 super 호출은 prototype 을
//   직접 타므로 이중 처리 없음.) 이전의 "직전 크기와 비교 + rAF refresh(true)" 옵저버는 변화를
//   관측한 전이만 치유해 순서 의존이 남았다 — 삭제.
export const refreshLayoutOnHostResize = (grid: FlexGrid): (() => void) => {
  const g = grid as FlexGrid & { _toInv?: unknown; _fullUpdate?: boolean };
  const original = g.refresh.bind(g); // own property 부착 전 = prototype 메서드 (this 는 항상 이 인스턴스)
  const pendingFull = () => !!g._toInv && !!g._fullUpdate;
  const wrapped = (fullUpdate = true) => original(fullUpdate || pendingFull());
  g.refresh = wrapped;
  return () => {
    if (g.refresh === wrapped) Reflect.deleteProperty(g, 'refresh');
  };
};
