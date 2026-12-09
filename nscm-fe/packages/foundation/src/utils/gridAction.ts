import { CollectionView, DataType, SortDescription } from '@mescius/wijmo';
import { AllowMerging, CellType, Column, type DataMap, type FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import type { IFlexGridXlsxOptions, XlsxFormatItemEventArgs } from '@mescius/wijmo.grid.xlsx';
import { FlexGridXlsxConverter } from '@mescius/wijmo.grid.xlsx';
import {
  BorderStyle,
  HAlign,
  VAlign,
  Workbook,
  WorkbookBorder,
  WorkbookBorderSetting,
  WorkbookCell,
  WorkbookColumn,
  WorkbookFill,
  WorkbookFont,
  WorkbookFrozenPane,
  WorkbookRow,
  WorkbookStyle,
  WorkSheet,
} from '@mescius/wijmo.xlsx';
import dayjs from 'dayjs';
 
import { apiClient } from '@foundation/apis';
import { CELL_CONTROL_TYPE, CELL_INPUT_EDIT_TYPE, CRUD_TYPE } from '@foundation/constants';
import type { FlexGridColumnConfig } from '@foundation/models';
 
import type { EditTracker } from './editTracker';
import { GridUtils } from './gridUtils';
import { CustomMergeManager } from './mergeManager';
 
/**
 * 필터가 걸린 상태에서 추가한 신규행이 화면에서 사라지는 문제 보정.
 *
 * FlexGridFilter._filter 는 `grid._newAddedRowsSet`(WeakSet) 에 든 행을 조건 검사 없이 통과시킨다
 * — 편집한 행이 필터 때문에 눈앞에서 사라지지 않게 하려는 Wijmo 자체 장치다.
 * 그런데 "행 추가" 쪽 등록은 FlexSheet 전용 `rowChanged` 이벤트에만 걸려 있어(FlexGrid 에는
 * 그 이벤트가 없음) FlexGrid 는 편집(cellEditEnded/rowEditEnding)만 등록된다. 그래서 값이 빈
 * 신규행은 필터 조건에 걸려 CollectionView.items 에서 제외되고 화면에 안 보인다.
 * → 추가 시점에 직접 등록한다.
 *
 * 등록은 FlexGridFilter.excludedRowsSet getter 와 같은 lazy 생성 규약을 따르므로, 필터가 나중에
 * 만들어져도 같은 WeakSet 을 공유한다. 필터가 없는 그리드에서는 아무 영향이 없다.
 *
 * 주의: 이후 사용자가 필터를 다시 적용하면 FlexGridFilter.apply() 가 이 Set 을 null 로 비워
 *   신규행이 다시 필터 대상이 된다(Wijmo 기본 동작). 행 자체는 sourceCollection·itemsAdded 에
 *   남아 저장 대상이지만 화면에서는 숨는다.
 */
export const keepRowVisibleUnderFilter = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  row: T
) => {
  const gridWithExcludedSet = grid as FlexGrid<T> & { _newAddedRowsSet?: WeakSet<object> };
  gridWithExcludedSet._newAddedRowsSet ??= new WeakSet<object>();
  gridWithExcludedSet._newAddedRowsSet.add(row);
};
 
/**
 * columnGroups 재대입으로 버려진 Column 을 붙들고 있는 필터를 현재 컬럼에 다시 묶는다.
 *
 * wijmo 의 `set columnGroups(e){ this.columns.clear(); this._grpHdl.createColumnGroups(...) }` 는
 * 대입할 때마다 Column 객체를 통째로 재생성한다. 공용 DataGrid 는 매 렌더 새 배열을 넘기므로
 * 이 재대입이 사실상 모든 리렌더에서 일어난다(폭/헤더높이/dataMap 을 updatedLayout 마다 다시
 * 적용하는 것과 같은 원인).
 *
 * FlexGridFilter 는 ColumnFilter 안에 Column 참조를 들고 있고, 재바인딩 훅
 * (_adjustBindingColumns)은 columns.collectionChanged 의 Reset 에서만 돈다. 그런데 Reset 은
 * columns.clear() 가 낸 것이라 그 시점엔 새 컬럼이 아직 하나도 없어 아무것도 못 하고,
 * 이어지는 컬럼 추가는 Add 라 훅이 돌지 않는다. 결과적으로 필터는 죽은 Column 을 붙든 채
 * _filters 에 남아 CollectionView 에서 계속 행을 걸러낸다. 사용자에게는 이렇게 보인다.
 *   - 헤더 필터 아이콘은 꺼져 있는데 행은 걸러진 상태 (재조회해도 필터된 항목만 보임)
 *   - 필터를 다시 열면 새 Column 용 ColumnFilter 가 새로 생기는데, 값 목록은 죽은 필터가
 *     통과시킨 행에서만 만들어진다 (getUniqueValues 는 자기 자신만 건너뛴다) -> 전체 항목이 안 나옴
 *   - Clear 를 눌러도 새 ColumnFilter 만 비워지고 죽은 필터는 그대로 -> 필터가 안 풀림
 *
 * filterDefinition 왕복(get 후 set)이면 wijmo 가 clear() 로 죽은 필터를 버리고 binding 으로
 * 현재 컬럼을 다시 찾아 필터를 재구성한다 — 공개 API 만으로 재바인딩이 끝나고 선택 값/조건도
 * 그대로 승계된다.
 *
 * 판정에 _filters 를 직접 보는 이유: 헤더가 한 번이라도 다시 그려지면 wijmo 가 새 Column 용
 *   ColumnFilter 를 따로 만들어 밀어넣는다(_formatItem -> getColumnFilter(col, true)). 그래서
 *   getColumnFilter(binding) 은 그 새 필터를 돌려주고, 죽은 필터는 공개 API 로는 보이지 않는다.
 *   "그리드에 없는 Column 을 붙든 필터가 남아 있는가" 가 유일하게 정확한 판정이다.
 *
 * 필수: 끊어진 필터가 있을 때만 왕복한다. 매번 왕복하면 apply() -> refresh -> updatedLayout 이
 *   다시 이 함수를 부르는 되먹임이 생긴다. 같은 binding 의 컬럼이 레이아웃에서 아예 빠진 필터는
 *   되살릴 대상에서 제외한다 — 되살려도 다음 호출에서 또 끊어진 것으로 보여 왕복이 반복된다.
 *
 * @returns 재바인딩을 실제로 했으면 true
 */
export const rebindFilterColumns = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  gridFilter?: FlexGridFilter | null
): boolean => {
  if (!gridFilter) return false;
 
  const columnFilters = (gridFilter as unknown as { _filters?: { column?: Column | null }[] })
    ._filters;
  if (!Array.isArray(columnFilters) || columnFilters.length === 0) return false;
 
  const hasStaleFilter = columnFilters.some(({ column }) => {
    if (!column?.binding) return false;
    return grid.columns.indexOf(column) < 0 && Boolean(grid.getColumn(column.binding));
  });
  if (!hasStaleFilter) return false;
 
  const definition = gridFilter.filterDefinition;
 
  // 필터 예외로 등록된 신규행(keepRowVisibleUnderFilter 참고)을 보존한다.
  //   FlexGridFilter.apply() 가 이 Set 을 무조건 비우므로, 재바인딩만으로 사용자가 방금 추가한
  //   행이 필터에 걸려 사라지면 안 된다. 되돌린 뒤엔 refresh 로 판정만 다시 시킨다.
  const gridWithExcludedSet = grid as FlexGrid<T> & { _newAddedRowsSet?: WeakSet<object> | null };
  const excludedRows = gridWithExcludedSet._newAddedRowsSet;
 
  gridFilter.filterDefinition = definition;
 
  if (excludedRows) {
    gridWithExcludedSet._newAddedRowsSet = excludedRows;
    grid.collectionView?.refresh();
  }
  return true;
};
 
/** filterDefinition JSON 중 이 파일이 다루는 부분만. 나머지 필드는 손대지 않고 그대로 넘긴다. */
interface FilterDefinition {
  filters?: { binding?: string }[];
}
 
/**
 * 조회로 데이터가 다시 실리기 직전의 컬럼 필터를 떠 둔다 (restoreGridFilter 와 한 쌍).
 *
 * wijmo 는 `itemsSourceChanged` 에서 필터를 통째로 비운다(FlexGridFilter 생성자가 clear 를
 * 직접 건다). 이 프로젝트는 "재조회해도 사용자가 건 필터는 유지" 가 요구사항이라, 비우기 전에
 * 떠 두었다가 비운 직후 되돌린다.
 *
 * @returns 걸린 필터가 있으면 filterDefinition JSON, 없으면 null
 */
export const captureGridFilter = (gridFilter?: FlexGridFilter | null): string | null => {
  if (!gridFilter) return null;
  const definition = gridFilter.filterDefinition;
  try {
    return (JSON.parse(definition) as FilterDefinition).filters?.length ? definition : null;
  } catch {
    return null;
  }
};
 
/**
 * captureGridFilter 로 떠 둔 필터를 새로 실린 데이터 위에 다시 적용한다.
 *
 * 지금 그리드에 없는 컬럼의 필터는 버린다. wijmo 는 binding 으로 컬럼을 못 찾으면 화면에 없는
 * Column 을 즉석에서 만들어 필터를 붙이는데(set filterDefinition), 그러면 사용자가 볼 수도
 * 풀 수도 없는 필터가 계속 행을 걸러낸다. division 전환처럼 컬럼 구성이 바뀌는 조회에서
 * 조회 결과가 통째로 사라지는 사고가 되므로 복원 대상에서 제외한다.
 *
 * @returns 되돌린 필터가 있으면 true
 */
export const restoreGridFilter = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  gridFilter: FlexGridFilter | null | undefined,
  definition: string | null
): boolean => {
  if (!gridFilter || !definition) return false;
 
  let parsed: FilterDefinition;
  try {
    parsed = JSON.parse(definition) as FilterDefinition;
  } catch {
    return false;
  }
 
  const filters = (parsed.filters ?? []).filter(
    columnFilter => columnFilter.binding && grid.getColumn(columnFilter.binding)
  );
  if (filters.length === 0) return false;
 
  gridFilter.filterDefinition = JSON.stringify({ ...parsed, filters });
  return true;
};

/**
 * 그리드에 붙어 있는 FlexGridFilter 들을 찾는다 (엑셀 다운로드의 필터 보존용).
 *
 * excelDownload 는 grid 만 받는데, 이를 부르는 화면이 공용 2곳 외에도 20곳이 넘어 필터를
 * 인자로 넘기게 바꾸기 어렵다. FlexGridFilter 는 생성 시 `grid.columns.collectionChanged` 에
 * 자기 자신을 self 로 핸들러를 건다(_adjustBindingColumns). 그 핸들러 목록에서 필터를 찾는다.
 * 화면이 안전망으로 두 번째 인스턴스를 만드는 경우가 있어(DemandManagerGrid 등) 전부 돌려준다.
 * wijmo 내부 필드(_handlers, _filters)를 읽으므로 판정은 모양으로만 한다 — 못 찾으면 빈 배열이고,
 * 그 경우 excelDownload 는 종전과 똑같이 동작한다.
 */
const findAttachedGridFilters = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>
): FlexGridFilter[] => {
  const handlers = (
    grid.columns?.collectionChanged as unknown as { _handlers?: { self?: unknown }[] } | undefined
  )?._handlers;
  if (!Array.isArray(handlers)) return [];
  const filters = handlers
    .map(handler => handler?.self)
    .filter(
      self =>
        self != null &&
        typeof self === 'object' &&
        Array.isArray((self as { _filters?: unknown })._filters) &&
        typeof (self as { filterDefinition?: unknown }).filterDefinition === 'string'
    ) as FlexGridFilter[];
  return [...new Set(filters)];
};

/** `captureGridSort` 가 뜬 정렬 한 항목. */
interface GridSortSnapshot {
  property: string;
  ascending: boolean;
}
 
/**
 * `itemsSource` 가 새 배열로 갈리기 직전, 사용자가 헤더 클릭으로 건 정렬을 떠 둔다
 * (`restoreGridSort` 와 한 쌍 — `captureGridFilter`/`restoreGridFilter` 의 정렬판).
 *
 * wijmo `FlexGrid.itemsSource` setter 는 배열 참조가 바뀌면 기존 `CollectionView` 를 버리고 새로 만든다.
 * 새 `CollectionView` 는 `sortDescriptions` 가 항상 비어 있어, 신규행 삽입처럼 화면이 `itemsSource` 를 새 배열로 갈아끼우는 화면에서는 헤더 클릭 정렬이 그때마다 풀린다.
 *
 * @returns 걸린 정렬이 있으면 스냅샷 배열, 없으면 null
 */
export const captureGridSort = (grid: FlexGrid): GridSortSnapshot[] | null => {
  const sortDescriptions = grid.collectionView?.sortDescriptions;
  if (!sortDescriptions || sortDescriptions.length === 0) return null;
  const snapshot: GridSortSnapshot[] = [];
  for (let i = 0; i < sortDescriptions.length; i++) {
    const sd = sortDescriptions[i];
    if (sd?.property) snapshot.push({ property: sd.property, ascending: sd.ascending });
  }
  return snapshot.length > 0 ? snapshot : null;
};
 
/**
 * `captureGridSort` 로 떠 둔 정렬을 새로 실린 데이터 위에 다시 적용한다.
 *
 * 지금 그리드에 없는 컬럼을 가리키는 정렬은 버린다 — division 전환처럼 컬럼 구성이 바뀌는 조회에서 존재하지 않는 컬럼을 정렬 대상으로 복원하면 보이지도 풀리지도 않는 정렬이 남는다
 * (`restoreGridFilter` 의 동일 가드와 같은 이유).
 *
 * @returns 되돌린 정렬이 있으면 true
 */
export const restoreGridSort = (grid: FlexGrid, snapshot: GridSortSnapshot[] | null): boolean => {
  if (!snapshot || snapshot.length === 0) return false;
  const valid = snapshot.filter(s => grid.getColumn(s.property));
  if (valid.length === 0) return false;
 
  grid.collectionView.sortDescriptions.clear();
  valid.forEach(s => {
    grid.collectionView.sortDescriptions.push(new SortDescription(s.property, s.ascending));
  });
  return true;
};
 
/**
 * 컬럼에 붙을 수 있는 dataMap 의 모든 형태.
 *   살아있는 `Column.dataMap` 은 `DataMap | null`, `columnGroups` 설정값은 `DataMap | string[] |
 *   undefined` 라 양쪽을 함께 다루려면 합집합이 필요하다.
 */
type ExportDataMap = DataMap | string[] | null | undefined;
 
/** 살아있는 그리드 컬럼에서 export 직전에 읽어야 하는 최소 형태. */
type LiveColumnLike = {
  binding?: string | null;
  visible?: boolean;
  dataMap?: ExportDataMap;
};
 
/** `collectLiveColumnExportMeta` 결과 — 컬럼을 갈아끼우기 전에 떠 둔 화면 상태. */
export interface LiveColumnExportMeta {
  /** 화면에 실제 표시중인 컬럼 binding 집합 (컬럼설정 팝업의 런타임 숨김까지 반영). */
  visibleBindings: Set<string>;
  /** binding → 그 컬럼에 실제로 붙어 있는 dataMap (콤보 CODE→NAME). */
  liveDataMaps: Map<string, NonNullable<ExportDataMap>>;
  /** export 컬럼에 붙일 dataMap 결정 — 살아있는 값 우선, 없으면 columnGroups 설정값. */
  resolveDataMap: (
    binding: string | null | undefined,
    fromColumnGroup: ExportDataMap
  ) => ExportDataMap;
}
 
/**
 * `grid.columns.clear()` 로 컬럼을 갈아끼우기 전에, 원본 컬럼에서 export 에 필요한 정보를 뜬다.
 *
 * ⭐ dataMap 스냅샷 (2026-08-11 사용자 요구 — 전체 화면 공통).
 *   콤보의 CODE→NAME dataMap 이 붙는 경로가 둘이다.
 *     ① 관리자 메타 경로 — `columnMapping` 이 columnGroups 설정 객체에 심는다.
 *     ② 화면 자체 경로 — 공용 DataGrid 가 매 렌더 columnGroups 를 재적용하며 `col.dataMap` 을
 *        undefined 로 덮으므로, 화면이 `updatedLayout` 마다 살아있는 컬럼에 직접 붙인다
 *        (Sales Price 의 Team=DEPT_ID, Sales Plan, Mkt Fcst, Business Plan, Sales Reports …).
 *   export 는 columnGroups **설정** 에서 컬럼을 새로 만들기 때문에 ② 경로는 설정에 흔적이 없어
 *   화면엔 명칭인데 엑셀에만 코드가 떨어졌다. 그래서 설정이 아니라 "화면에 실제로 붙어 있는"
 *   값을 뜬다 — 엑셀은 언제나 화면에 보이는 그대로.
 *
 *   승계 우선순위는 살아있는 값 → 설정값 폴백. ① 경로 화면은 살아있는 컬럼에도 같은 dataMap 이
 *   붙어 있어 결과가 같다(회귀 0).
 */
export const collectLiveColumnExportMeta = (
  columns: ReadonlyArray<LiveColumnLike>
): LiveColumnExportMeta => {
  const visibleBindings = new Set<string>();
  const liveDataMaps = new Map<string, NonNullable<ExportDataMap>>();
 
  for (const column of columns) {
    const binding = column?.binding;
    if (!binding) continue;
    if (column.visible) visibleBindings.add(binding);
    // 숨긴 컬럼도 dataMap 은 담아 둔다 — 담는 비용이 없고, 표시 여부 판정은 visibleBindings 전담.
    if (column.dataMap) liveDataMaps.set(binding, column.dataMap);
  }
 
  return {
    visibleBindings,
    liveDataMaps,
    resolveDataMap: (binding, fromColumnGroup) =>
      (binding ? liveDataMaps.get(binding) : undefined) ?? fromColumnGroup,
  };
};
 
/**
 * 그리드 없이 **데이터만으로** 미저장 변경을 되돌린다 — 신규행 제거 · 삭제/수정 마킹 해제 ·
 * 수정 셀 원본값 복원.
 *
 * 언마운트 시점처럼 wijmo 컨트롤이 이미 파괴됐을 수 있는 경로에서 쓰라고 분리했다.
 * rows 는 화면이 넘긴 배열 그 자체를 in-place 로 정리한다 — 새 배열로 갈면 화면·react-query
 * 캐시가 들고 있는 배열은 오염된 채 남는다.
 *
 * @returns 되돌린 변경이 있었으면 true
 */
export const revertRowChanges = <T extends WijmoRowItem = WijmoRowItem>(
  rows: T[] | null | undefined,
  editTracker?: EditTracker<T> | null
): boolean => {
  editTracker?.getOriginalValues().forEach((originalValues, row) => {
    Object.entries(originalValues).forEach(([binding, value]) => {
      (row as WijmoRowItem)[binding] = value;
    });
  });
  try {
    // clearChanges 는 내부에서 grid.invalidate() 를 부른다 — 언마운트 후엔 파괴된 컨트롤일 수 있다.
    editTracker?.clearChanges();
  } catch {
    // 값 복원은 위에서 이미 끝났고 남은 건 화면 갱신뿐 — 사라진 그리드라면 갱신할 것도 없다.
  }
 
  if (!rows) return false;
 
  let reverted = false;
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const crudType = rows[index]?.CRUD_TYPE;
    if (!crudType) continue;
    reverted = true;
    // 신규행은 조회 결과에 없던 행 — 통째로 제거. 기존 행은 마킹만 해제(값은 위에서 이미 원복).
    if (crudType === CRUD_TYPE.INSERT || crudType === CRUD_TYPE.CREATE) rows.splice(index, 1);
    else rows[index].CRUD_TYPE = undefined;
  }
 
  return reverted;
};
 
/**
 * 머지 블록에 포커스가 있을 때 행추가의 기준이 될 행 — 블록의 첫 행(top) 또는 마지막 행(bottom).
 *
 * 화면의 머지 셀은 사용자에게 "행 여러 개" 가 아니라 "묶음 하나" 로 보인다. 포커스 행 그대로
 * 끼워 넣으면 묶음 한가운데가 갈라져 같은 값이 위아래로 나뉘고 그 사이에 신규행이 낀다.
 * 기준행을 묶음의 경계로 밀어 주면 신규행이 그룹 앞(above)/뒤(below)에 서고 기존 머지는 그대로다.
 *
 * 머지가 아니거나(단일 셀 = null) 머지 매니저가 없으면 선택 행을 그대로 돌려준다. 판정 대상은
 * 포커스가 놓인 그 컬럼 한 곳이다 — 계층 머지(좌측 컬럼이 더 크게 묶이는 화면)에서 사용자가
 * 보고 있는 묶음이 곧 그 셀의 묶음이기 때문이다.
 *
 * 필수: 한 행씩 되짚어 올라간다(내려간다). 이 프로젝트의 머지 매니저는 뷰포트 sticky 머지를
 *   위해 결과를 panel.viewRange 로 잘라 돌려주므로(CustomMergeManager._getCellMergedRange),
 *   블록의 진짜 첫 행이 스크롤 위로 벗어나 있으면 한 번의 호출로는 "화면 맨 윗행" 만 나온다.
 *   경계 바로 바깥 행을 다시 물어 그 결과가 지금 블록까지 이어지면(= 같은 머지키) 계속 잇는다.
 *   이어지지 않으면(단일 셀이거나 다른 블록) 거기서 멈춘다. wijmo 의 clip 인자로는 못 푼다 —
 *   자르는 주체가 wijmo 가 아니라 우리 머지 매니저다.
 */
const mergeBoundaryRow = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  row: number,
  col: number,
  edge: 'top' | 'bottom'
): number => {
  if (row < 0 || col < 0) return row;
  if (grid.allowMerging === AllowMerging.None || !grid.mergeManager) return row;
 
  // 화면 자체 머지 매니저가 던져도 행추가 자체는 막지 않는다 — 보정 없이 선택 행 기준.
  const rangeAt = (targetRow: number): { row: number; row2: number } | null => {
    try {
      const merged = grid.getMergedRange(grid.cells, targetRow, col, false);
      return merged && merged.row2 > merged.row ? { row: merged.row, row2: merged.row2 } : null;
    } catch {
      return null;
    }
  };
 
  const focused = rangeAt(row);
  if (!focused) return row;
 
  if (edge === 'top') {
    let top = Math.min(focused.row, row);
    while (top > 0) {
      const above = rangeAt(top - 1);
      // row2 가 현재 블록까지 닿지 않으면 별개 블록 — 잇지 않는다.
      if (!above || above.row2 < top) break;
      top = Math.min(above.row, top - 1); // 매번 최소 1 감소 = 반드시 끝난다
    }
    return top;
  }
 
  const lastRow = grid.rows.length - 1;
  let bottom = Math.max(focused.row2, row);
  while (bottom < lastRow) {
    const below = rangeAt(bottom + 1);
    if (!below || below.row > bottom) break;
    bottom = Math.max(below.row2, bottom + 1);
  }
  return bottom;
};
 
export type GridRowPlacement = 'below' | 'top' | 'bottom' | 'above';
 
/**
 * pin(`pinInsertedRow`)이 걸린 신규행을 계속 타고 올라가 "진짜" 앵커(저장된 행, 또는 pin이
 * 없는 행)를 찾는다 — `installInsertPinConverter`의 `resolveSortValue`와 같은 목적의 재귀다.
 *
 * 필요한 이유: 사용자가 방금 추가한(아직 저장 전) 신규 세트를 다시 클릭해 그 위에 또
 * Insert하면, 그 세트는 아직 업무 키 값이 비어 있어 `groupKey`로 이웃 행과 묶이지 않는다.
 * 이때 이 신규 세트가 "누구의 앵커였는지"(pin.anchor)를 따라 진짜 앵커까지 올라가면, 그
 * 세트 전체를 하나의 묶음으로 취급해 세트 중간이 아니라 세트 옆에 다음 신규 세트를 놓을 수
 * 있다. seen 은 순환 참조 방지용 안전장치다.
 */
const chaseInsertPinAnchor = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  item: T,
  seen: Set<T> = new Set()
): T => {
  const pin = (grid as GridWithInsertPins<T>)._insertPins?.get(item);
  if (!pin || seen.has(item)) return item;
  seen.add(item);
  return chaseInsertPinAnchor(grid, pin.anchor, seen);
};
 
/**
 * 신규행이 들어갈 원본 배열(sourceCollection) 인덱스를 계산한다 — 행추가 위치의 공통 규칙.
 *
 * 주의: grid.selection.row 는 필터·정렬을 거친 뷰(collectionView.items) 기준 인덱스인데
 *   삽입 대상은 원본 배열이다. 두 인덱스는 필터가 없을 때만 일치한다. 예전 코드는 뷰 인덱스를
 *   그대로 splice 에 넘겨, 필터가 걸리면 신규행이 원본 앞쪽에 박히고 그 앞 행들은 대부분
 *   숨겨져 있어 화면상 항상 맨 위에 붙은 것처럼 보였다(정렬도 같은 원인).
 *   선택 행을 아이템으로 잡아 원본에서의 위치를 역산한다. items 의 선언 타입은
 *   T | Partial<T>(wijmo 의 addNew 경로) 라 indexOf 대신 findIndex 로 참조 비교한다.
 *
 * 머지 셀에 포커스가 있으면 그 묶음의 경계로 기준행을 민다 (mergeBoundaryRow 주석 참고).
 *
 * options.groupKey 는 "화면이 아는 묶음" 을 알려 주는 통로다. 머지가 걸리지 않은 컬럼
 *   (예: DMF0068 의 월 컬럼)에 포커스가 있으면 머지 경계 보정이 걸리지 않아 한 건을 이루는
 *   여러 행 사이에 신규행이 끼어든다. 같은 키가 이어지는 구간까지 기준행을 밀어 이를 막는다.
 *
 *   그룹 경계는 정렬·필터가 반영된 표시 순서(collectionView.items)를 기준으로 walk 한다 —
 *   원본 배열(source) 순서로 walk 하면 정렬이 걸렸을 때 화면에는 붙어 보이는 세트의 두 행이
 *   원본 배열에서는 서로 떨어져 있어 경계를 잘못 잡는다. walk 가 끝난 뒤에만 그 지점의
 *   item 을 source 에서 findIndex 로 역산해 splice 인덱스로 쓴다.
 *
 *   walk 도중에 만나는 이웃이 미저장 신규행(CRUD_TYPE='C'/'I')이면 groupKey 값이 우연히
 *   같아도 항상 거기서 멈춘다 — ForecastPrice/SalesPlan/BusinessPlan 의 실제 테스트
 *   (findGroupTopIndex, "위쪽 신규행에서 멈춘다")가 이미 이 계약을 굳혀 두고 있다. 반면
 *   "클릭한 행 자체가 이미 등록된 pin(미저장 신규행)"인 경우는 다르게 처리한다 — 그
 *   신규행은 아직 업무 키가 비어 있어 groupKey 로 자기 세트의 형제 행과도 안 묶이므로,
 *   walk 를 시작하기 전에 그 pin이 기록해 둔 진짜 앵커로 즉시 치환하고 그 앵커의 현재
 *   위치에서 walk 를 새로 시작한다 — BusinessPlan.tsx 의 `groupTopRowOf`(클릭한 행이
 *   pending 이면 findGroupTopIndex 를 아예 안 부르고 그 pending 이 기록해 둔 앵커를
 *   그대로 쓰는 방식)와 동일 규약이다. 이러면 "방금 추가한 내 세트를 다시 클릭해 그 위에
 *   또 Insert"도 정상 동작하면서, walk 도중에 실제 저장된 행과 인접한 (남의) pending
 *   행을 같은 묶음으로 잘못 흡수하는 일도 없다.
 *
 * GridAction.addRow 가 이 함수를 쓰고, 배열을 직접 다루는 화면(useState + useMemo 로 rows 를
 *   만드는 화면)도 같은 규칙을 쓰도록 밖으로 내보낸다.
 *
 * 물리적으로 신규행과 인접하게 되는 원본 행(anchorItem)도 함께 돌려준다 — 정렬이 걸려 있을 때
 *   GridAction.addRow 가 그 값을 참고해 신규행을 화면상 앵커 옆에 고정시키는 데 쓴다
 *   (addRow 주석 참고).
 */
const resolveInsertAnchor = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  source: readonly T[],
  placement: GridRowPlacement = 'above',
  options?: { groupKey?: (row: T) => string }
): { index: number; anchorItem?: T } => {
  if (placement === 'top') return { index: 0 };
  if (placement === 'bottom') return { index: source.length };
 
  const view = grid.collectionView as CollectionView<T> | undefined;
  const selectedRow = grid.selection?.row ?? -1;
  const mergeRow =
    selectedRow < 0
      ? -1
      : mergeBoundaryRow(
          grid,
          selectedRow,
          grid.selection?.col ?? -1,
          placement === 'below' ? 'bottom' : 'top'
        );
  const clickedItem = mergeRow < 0 ? undefined : (view?.items?.[mergeRow] as T | undefined);
 
  // 클릭한 행 자체가 pin(미저장 신규행)이면 그 pin이 기록해 둔 진짜 앵커로 치환하고,
  // walk 시작 위치도 그 앵커의 현재 뷰 인덱스로 다시 잡는다 (위 주석 참고).
  const resolvedItem = clickedItem ? chaseInsertPinAnchor(grid, clickedItem) : undefined;
  const anchorRow =
    !resolvedItem || resolvedItem === clickedItem
      ? mergeRow
      : ((view?.items as (T | undefined)[] | undefined)?.findIndex(item => item === resolvedItem) ??
        -1);
 
  const selectedItem = anchorRow < 0 ? undefined : (resolvedItem ?? clickedItem);
  let index = selectedItem ? source.findIndex(item => item === selectedItem) : -1;
 
  // 선택이 없으면(-1) 맨 위 — 기존 동작 유지.
  if (index < 0) return { index: 0 };
 
  const groupKey = options?.groupKey;
  let anchorItem = source[index];
  if (groupKey && anchorItem && view) {
    const key = groupKey(anchorItem);
    const viewItemAt = (i: number): T | undefined => view.items?.[i] as T | undefined;
    const keyAt = (i: number): string | undefined => {
      const item = viewItemAt(i);
      return item ? groupKey(item) : undefined;
    };
    // walk 는 미저장 신규행(CRUD_TYPE='I'/'C')에서 groupKey 값이 우연히 같아도 항상 멈춘다 —
    //   업무 키를 아직 안 채운 신규행은 물론, 이미 채워 넣은 값이 이웃 실제 행과 같은 값이어도
    //   같은 묶음으로 흡수하지 않는다(ForecastPrice/SalesPlan/BusinessPlan 의 findGroupTopIndex
    //   가 이미 이렇게 동작함 — business-plan.insertAnchor.test.ts "위쪽 신규행에서 멈춘다").
    //   클릭한 행 자체가 신규행인 경우는 위에서 이미 진짜 앵커로 치환했으므로 여기서는
    //   "walk 도중에 만나는 이웃"만 걸러내면 된다.
    const isPendingInsert = (item: T | undefined): boolean =>
      item?.CRUD_TYPE === CRUD_TYPE.CREATE || item?.CRUD_TYPE === CRUD_TYPE.INSERT;
 
    if (key) {
      let viewRow = anchorRow;
      if (placement === 'below') {
        while (keyAt(viewRow + 1) === key && !isPendingInsert(viewItemAt(viewRow + 1))) viewRow++;
      } else {
        while (
          viewRow > 0 &&
          keyAt(viewRow - 1) === key &&
          !isPendingInsert(viewItemAt(viewRow - 1))
        )
          viewRow--;
      }
 
      // 그룹 경계까지 밀렸으면, 신규행과 실제로 물리적으로 인접하게 되는 행은 처음 선택했던
      // 행이 아니라 경계에 있는 행이다 — 그 item 을 원본 배열 인덱스로 역산한다.
      const boundaryItem = viewItemAt(viewRow);
      const boundaryIndex = boundaryItem ? source.findIndex(item => item === boundaryItem) : -1;
      if (boundaryItem && boundaryIndex >= 0) {
        index = boundaryIndex;
        anchorItem = boundaryItem;
      }
    }
  }
 
  return { index: placement === 'below' ? index + 1 : index, anchorItem };
};
 
/**
 * resolveInsertAnchor 의 index 만 돌려주는 얇은 래퍼 — 외부 공개 시그니처
 * (GridAction.resolveInsertIndex, ProjectRegistration.tsx 등 기존 호출부)를 그대로 유지하기
 * 위해서다.
 */
const resolveInsertIndex = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  source: readonly T[],
  placement: GridRowPlacement = 'above',
  options?: { groupKey?: (row: T) => string }
): number => resolveInsertAnchor(grid, source, placement, options).index;
 
interface InsertPin<T> {
  anchor: T;
}
 
type GridWithInsertPins<T extends WijmoRowItem> = FlexGrid<T> & {
  _insertPins?: WeakMap<T, InsertPin<T>>;
};
 
/**
 * 정렬이 걸린 그리드에서 신규행이 앵커(삽입 위치 계산에 쓰인 인접 행) 옆에 "계속" 붙어 있도록
 * pin(신규행 → 앵커)을 등록한다. 실제 정렬 비교에 개입하는 sortConverter 설치는
 * `installInsertPinConverter` 가 별도로 맡는다 — 이 함수는 Insert 시점에 한 번만 부르면 된다.
 *
 * pin 은 CollectionView 가 아니라 **grid(FlexGrid) 인스턴스**에 매단다. `GridAction.addRow` 처럼
 * 같은 CollectionView 를 계속 쓰는 화면뿐 아니라, 신규행을 React state 로 들고 있다가
 * `itemsSource` 를 Insert 마다 새 배열로 갈아끼우는 화면(그때마다 CollectionView 자체가 통째로
 * 새로 만들어진다)에서도 pin 이 살아남게 하기 위해서다 — grid 인스턴스는 화면이 언마운트되기
 * 전까지 바뀌지 않는다.
 *
 * 필수: pin은 사용자가 정렬 기준 컬럼 값을 직접 입력해도 풀리지 않는다 — Save(저장)/재조회로
 *   신규행 객체 참조 자체가 사라지기 전까지는 삽입 위치에 무조건 고정돼야 한다는 요구사항이다
 *   (installInsertPinConverter 주석 참고). 값 변경으로 자동 해제하는 판정 로직을 추가하지 말 것.
 *
 * `sortDescriptions` 유무와 무관하게 항상 등록한다 — wijmo 헤더 정렬(sortDescriptions)이 없어도
 *   `getInsertAnchor` 로 이 앵커를 조회하는 화면(예: forecast-price 의 표시-정렬 재적용)이 있다.
 *   `installInsertPinConverter` 의 `sortConverter` 는 wijmo 가 실제로 정렬을 수행할 때만 호출되므로
 *   sortDescriptions 가 비어 있으면 등록된 pin 이 있어도 정렬 비교에는 전혀 관여하지 않는다 — 이
 *   가드를 없애도 기존 동작(정렬된 그리드에서의 위치 고정)에는 영향이 없다.
 *
 * @param anchorItem 없으면(맨 위/맨 아래 삽입 등) 아무 것도 하지 않는다 — 고정할 대상이 없다.
 */
export const pinInsertedRow = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  newRow: T,
  anchorItem?: T
): void => {
  if (!anchorItem) return;
 
  const gridWithPins = grid as GridWithInsertPins<T>;
  gridWithPins._insertPins ??= new WeakMap<T, InsertPin<T>>();
  gridWithPins._insertPins.set(newRow, { anchor: anchorItem });
};
 
/**
 * `pinInsertedRow` 로 등록해 둔 앵커를 조회한다 — 이 행이 아직 저장 전 신규행이고 pin 이 걸려
 * 있으면 그 앵커 객체를, 아니면 `undefined` 를 돌려준다.
 *
 * 용도: 화면이 자체적으로 행 배열을 재정렬해야 하는 경우(예: forecast-price 의 컬럼 설정/Measure
 *   개인화 변경 시 표시 순서 재계산) 저장된 행만 정렬하고 신규행은 이 함수로 조회한 앵커 옆에
 *   다시 끼워 넣는 데 쓴다 — `resolveInsertAnchor`/`chaseInsertPinAnchor` 가 내부적으로 하는 일을
 *   화면이 직접 재현할 수 있게 하는 읽기 전용 창구다. 체인(신규행이 다른 신규행을 앵커로 잡은 경우)을
 *   끝까지 타려면 반환값이 다시 신규행일 수 있으므로 호출부가 순환 가드를 두고 반복 호출한다.
 */
export const getInsertAnchor = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>,
  row: T
): T | undefined => (grid as GridWithInsertPins<T>)._insertPins?.get(row)?.anchor;
 
/**
 * `pinInsertedRow` 로 등록해 둔 pin 을 지금 `grid.collectionView` 에 실제로 적용한다
 * (`sortConverter` 설치, 정렬 계산에만 쓰이는 값을 앵커 값으로 바꿔치기).
 *
 * CollectionView 가 바뀔 때마다(재조회, `itemsSource` 를 새 배열로 갈아끼우는 화면의 Insert 등)
 * 다시 불러야 한다 — pin 데이터 자체는 grid 에 계속 남아 있지만 `sortConverter` 는 CollectionView
 * 인스턴스 소속이라 교체되면 함께 사라진다. pin 이 하나도 없는(신규행 삽입이 없거나
 * `pinInsertedRow`/`addRow` 를 안 쓰는) 그리드에서 불러도 원래 값을 그대로 돌려줄 뿐 영향 없다.
 *
 * 왜 값을 실제로 바꿨다가 되돌리는 방식이 아닌가: refresh() 는 호출될 때마다 그 시점의 진짜
 *   저장값으로 전체를 다시 정렬한다. "맞췄다가 되돌리는" 방식은 그 직후의 refresh() 한 번에만
 *   유효하고, 그 다음 발생하는 어떤 refresh() 든(다음 Insert, 무관한 셀 편집 등) 신규행을 실제
 *   값(빈 값) 기준 위치로 다시 흩어버린다. sortConverter 는 값을 절대 바꾸지 않고, "정렬 비교에
 *   쓸 값만" 매 refresh() 마다 대신 돌려주는 공식 훅이라(@mescius/wijmo index.d.ts,
 *   ISortConverter) 설치돼 있는 한 몇 번째 refresh() 든 계속 적용된다. 화면에 보이는 셀 값·저장
 *   payload(item[property])는 전혀 건드리지 않는다.
 *
 * 필수: pin이 걸려 있는 한 사용자가 정렬 기준 컬럼 값을 직접 입력해도 anchor 값을 계속
 *   대신 쓴다 — "값을 실제로 입력하면 자기 값 기준으로 재정렬"하는 자동 해제 분기를 넣지
 *   않는다(Save/재조회 전까지 삽입 위치 무조건 고정 요구사항, pinInsertedRow 주석 참고).
 *
 * pin 등록은 WeakMap 이라 재조회로 신규행 객체 참조 자체가 소실되면 별도 정리 없이 자연히
 *   사라진다.
 */
export const installInsertPinConverter = <T extends WijmoRowItem = WijmoRowItem>(
  grid: FlexGrid<T>
): void => {
  const view = grid.collectionView as CollectionView<T> | undefined;
  if (!view) return;
  const pins = (grid as GridWithInsertPins<T>)._insertPins;
 
  // pin이 걸려 있으면(=아직 저장되지 않은 신규행이면) 항상 앵커의 값을 대신 쓴다. 앵커 자신도
  // 아직 저장 전 신규행(연속 Insert)이면 그 pin 을 따라 진짜 저장된 행까지 재귀적으로 타고
  // 올라간다 — seen 은 순환 참조 방지용 안전장치다.
  const resolveSortValue = (
    item: T,
    property: string,
    rawValue: unknown,
    seen: Set<T>
  ): unknown => {
    const pin = pins?.get(item);
    if (!pin || seen.has(item)) return rawValue;
    seen.add(item);
    const anchorRaw = (pin.anchor as Record<string, unknown>)[property];
    return resolveSortValue(pin.anchor, property, anchorRaw, seen);
  };
 
  view.sortConverter = (sd, item: T, value) =>
    resolveSortValue(item, sd.property, value, new Set<T>());
};
 
const EXCLUDED_DATE_PARAM = /(yyyymmdd|yyyymm|^yyyy$|^period(from|to)?$|date(fr|to))$/i;

// SubTitle(F2 Excel)과 DataGrid(우클릭 Export)가 같은 파일명을 쓰도록 공유하는 레지스트리.
//   화면이 excelFileName 을 SubTitle 에만 넘기는 경우가 많아, 그 이름을 그리드 인스턴스에 매달아
//   우클릭 Export(excelFileName prop 미지정)도 F2 와 같은 파일명으로 받게 한다.
const gridExportNames = new WeakMap<FlexGrid, string>();
export const setGridExportName = (
  grid: FlexGrid | null | undefined,
  name: string | null | undefined
): void => {
  if (grid && name) gridExportNames.set(grid, name);
};
export const getGridExportName = (grid: FlexGrid | null | undefined): string | undefined =>
  grid ? gridExportNames.get(grid) : undefined;

// fill 색이 "실제 화면색"인지(흰색/투명/빈값이 아닌지) 판정한다. includeStyles 는 공용 규칙
//   `.wj-cell{background:white}` 때문에 모든 셀에 흰 fill 을 넣으므로, 편집 노란색을 덮을지 가릴 때
//   흰색을 실색으로 오인하면 안 된다. rgb()/rgba()·#rgb·#rrggbb·#aarrggbb·키워드 전 형식을 흰색으로 환원.
const isMeaningfulFillColor = (color: string | null | undefined): boolean => {
  if (!color) return false;
  let value = color.trim().toLowerCase();
  const rgbMatch = /^rgba?\(([^)]+)\)$/.exec(value);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(',').map(part => part.trim());
    const alpha = parts.length > 3 ? Number(parts[3]) : 1;
    if (alpha === 0) return false;
    value =
      '#' +
      parts
        .slice(0, 3)
        .map(n =>
          Math.max(0, Math.min(255, Math.round(Number(n))))
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
  }
  if (value.startsWith('#')) {
    let hex = value.slice(1);
    if (hex.length === 8) hex = hex.slice(2); // wijmo ARGB(AARRGGBB) → RRGGBB
    else if (hex.length === 3) hex = hex.replace(/./g, ch => ch + ch);
    return hex.length === 6 && hex !== 'ffffff';
  }
  return value !== 'white' && value !== 'transparent';
};
 
export const GridAction = {
  GridAction: {},
 
  clear: <T extends WijmoRowItem = WijmoRowItem>(
    funcSetGridData: (gridData: CollectionView<T>) => void,
    funcSetDataCount: (dataCount: number) => void,
    grid: FlexGrid<T>,
    gridFilter?: FlexGridFilter
  ) => {
    funcSetGridData(new CollectionView());
    funcSetDataCount(0);
    grid.select(-1, -1);
    grid.mergeManager = new CustomMergeManager(grid);
    gridFilter?.clear();
  },
 
  // F1: Open manual
  getManual: (manualUrl: string) => {
    // TODO: 화면 별 manual file (pdf or ppt) - 강민재
    console.error(manualUrl);
  },
 
  // F2: Toggle edit mode - deprecated
  toggleEditMode: <T extends WijmoRowItem = WijmoRowItem>(grid: FlexGrid<T>) => {
    grid.isReadOnly = !grid.isReadOnly;
    grid.invalidate();
  },
 
  // F3: 선택한 컬럼의 "헤더클릭 정렬 가능 여부"를 토글한다.
  //   ⚠️ 2026-09-08 실측(Sales Future Price Model 컬럼) — 이 스위치는 실제 Wijmo
  //   `Column.allowSorting` 을 켜면 안 된다. `Column.allowSorting=true` 는 grid 레벨
  //   `allowSorting=AllowSorting.None` 과 무관하게 Wijmo 자체 내장 헤더클릭 정렬
  //   (`_MouseHandler._clickSort` → 자체 `toggleColumnSort`)을 동시에 켜 버려, 이 파일의
  //   `setSortableColumnHeaderClick` 3단 순환 로직과 같은 클릭에 서로 다른 `sortDescriptions`
  //   를 덮어쓰며 충돌한다 — 매 클릭 직후 Wijmo 내장 로직이 오름차순으로 되돌려 사용자에게는
  //   "정렬이 멈춰서 안 바뀐다"로 보인다(콘솔 스택트레이스로 확인: chunk-FBGV5QN2.js
  //   `_MouseHandler2._click`→`_clickSort`→내장 `toggleColumnSort`).
  //   그래서 실제 `column.allowSorting` 은 절대 true 로 바꾸지 않고(toLeafColumn 의 false 유지),
  //   "이 컬럼은 사용자가 정렬을 켰다"는 상태는 grid 인스턴스의 `_userSortEnabledBindings` Set
  //   (binding 문자열 집합)에만 적는다. 헤더클릭 핸들러/아이콘 렌더 모두 Column.allowSorting 이
  //   아니라 이 Set 을 읽는다 — `columnGroups` 재대입으로 Column 객체가 재생성돼도 Set 은
  //   grid 인스턴스 소유라 그대로 남는다(별도 복원 불필요, DataGrid.tsx 의 옛 allowSorting
  //   복원 로직도 함께 제거).
  //   sortDescriptions 는 건드리지 않으므로 이미 정렬된 컬럼에서 눌러도 행 순서·정렬 화살표는
  //   그대로 유지되고 "헤더클릭으로 재정렬 가능한지"만 꺼졌다 켜졌다 한다.
  //   꺼져 있던 걸 다시 켤 때는, 이미 정렬돼 있던 컬럼이라도 ◆(미정렬) 아이콘이 다시
  //   보여야 한다(재정렬 전까지) — sortIconPending 마킹은 dataGridUtils.formatSortableColumns가
  //   읽고, 헤더를 실제로 클릭해 재정렬하면 setSortableColumnHeaderClick 이 해제한다.
  toggleColumnSort: <T extends WijmoRowItem = WijmoRowItem>(grid: FlexGrid<T>) => {
    const selection = grid?.selection;
    const minCol = Math.min(selection.col, selection.col2);
    const maxCol = Math.max(selection.col, selection.col2);
 
    const gridWithSortState = grid as unknown as {
      _userSortEnabledBindings?: Set<string>;
      _userSortIconPendingBindings?: Set<string>;
    };
    gridWithSortState._userSortEnabledBindings ??= new Set();
    gridWithSortState._userSortIconPendingBindings ??= new Set();
    const enabledBindings = gridWithSortState._userSortEnabledBindings;
    const pendingBindings = gridWithSortState._userSortIconPendingBindings;
 
    for (let selectedCol = minCol; selectedCol <= maxCol; selectedCol++) {
      const column = grid.columns[selectedCol];
 
      const binding = column.binding;
      if (!binding) continue;
 
      const turningOn = !enabledBindings.has(binding);
      // Wijmo 내장 헤더클릭 정렬과의 충돌 방지 — 실제 allowSorting 은 항상 false 로 고정.
      column.allowSorting = false;
 
      if (turningOn) enabledBindings.add(binding);
      else enabledBindings.delete(binding);
 
      if (turningOn) {
        (column as unknown as { _sortIconPending?: boolean })._sortIconPending = true;
        pendingBindings.add(binding);
      }
    }
 
    grid.invalidate();
  },
 
  // F4 : Toggle filter
  toggleColumnFilter: <T extends WijmoRowItem = WijmoRowItem>(
    grid: FlexGrid<T>,
    gridFilter: FlexGridFilter
  ) => {
    const selection = grid.selection;
    const minCol = Math.min(selection.col, selection.col2);
    const maxCol = Math.max(selection.col, selection.col2);
 
    for (let selectedCol = minCol; selectedCol <= maxCol; selectedCol++) {
      const binding = grid.columns[selectedCol].binding ?? '';
      const bindingIndex = gridFilter.filterColumns.indexOf(binding);
 
      if (bindingIndex === -1) {
        gridFilter.filterColumns.push(binding);
        continue;
      }
 
      gridFilter.filterColumns.splice(bindingIndex, 1);
 
      // filterColumns 에서만 빼면 헤더 필터 아이콘만 사라질 뿐, 이미 걸린 필터 조건은
      // 그대로 남아 필터링된 데이터가 계속 표시된다 — 해당 컬럼의 조건도 함께 지운다.
      try {
        const definition = JSON.parse(gridFilter.filterDefinition) as FilterDefinition;
        const filters = (definition.filters ?? []).filter(f => f.binding !== binding);
        if (filters.length !== (definition.filters ?? []).length)
          gridFilter.filterDefinition = JSON.stringify({ ...definition, filters });
      } catch {
        // filterDefinition 파싱 실패 시엔 필터 목록(filterColumns) 갱신만 반영한다.
      }
    }
 
    grid.invalidate();
  },
 
  // F6: Save personalized condition
  //   ⚠️ BE SearchCondition.paramCtn 은 String — 값이 배열(multi-select)/불리언이면 그대로 보내면
  //      Jackson 역직렬화 실패(400)로 저장이 조용히 안 됨. → payload 는 항상 문자열로 coerce.
  //      (배열=콤마 join / null·undefined='' / 그 외 String). string 값 화면은 무변경(회귀 0).
  personalizeCondition: async (
    menuId: string,
    searchParam: Record<string, unknown>,
    includeKeys?: string[]
  ) => {
    await apiClient.post(
      `/admin/menu/${menuId}/search-conditions`,
      Object.entries(searchParam)
        // 기간/날짜 조회조건은 저장하지 않는다 - EXCLUDED_DATE_PARAM 주석 참조.
        //   저장 SP(P_SCM0000_SAVE_SRCH_COND)는 (USER_ID, MNU_ID) 전체 DELETE 후 재삽입이므로,
        //   이 필터가 걸린 뒤 한 번만 저장하면 기존에 저장돼 있던 날짜 행도 함께 정리된다.
        //   단 includeKeys 에 명시된 키는 날짜형이어도 저장한다 — 'plan date 선택'처럼 날짜 포맷이지만
        //   보존해야 하는 조회조건을 화면이 opt-in 으로 허용하는 통로(예: SCP0010 planStartYyyymmdd).
        .filter(([key]) => includeKeys?.includes(key) || !EXCLUDED_DATE_PARAM.test(key))
        .map(([key, data]) => {
          let paramCtn: string;
          if (Array.isArray(data)) paramCtn = data.join(',');
          else if (data == null) paramCtn = '';
          else paramCtn = String(data as string | number | boolean);
          return { paramNm: key, paramCtn };
        })
        // 빈값 제외 — 저장 SP(P_SCM0000_SAVE_SRCH_COND)가 빈 PRAM_CTN 을 어차피 skip 하므로 무손실.
        //   동시에 payload 축소로 SP 디버그 청크로깅(v_description VARCHAR2(500)) 오버플로(ORA-06502) 회피.
        .filter(item => item.paramCtn !== '')
    );
  },
 
  // 행추가 위치 계산 — 배열을 직접 다루는 화면이 addRow 와 같은 규칙을 쓰도록 공개한다.
  resolveInsertIndex,
 
  // F8: Add row set — 업무상 한 건이 여러 물리행(예: Measure N행 1세트)인 화면을 위한 원자적
  //   삽입. 앵커를 세트 전체에 대해 **한 번만** 계산해 한 번에 splice 한다 — 행마다 반복
  //   호출하면 addRow 가 grid.selection 을 옮기지 않아 두 번째 행부터도 같은(또는 낡은) 앵커를
  //   계산해, 호출 순서와 실제 삽입 순서가 어긋난다(2026-08-23 SalesFuturePrice.tsx 실측:
  //   LOC/USD/KRW/RTF 가 조회 순서와 반대로 들어감 — 삽입 후 source.indexOf 로 순서를 다시
  //   맞추는 수작업 보정이 있었다. addRowSet 도입으로 그 보정은 불필요해진다).
  //   options.groupKey 는 resolveInsertAnchor 로 그대로 전달한다 — "화면이 아는 묶음"이 있는
  //   화면(월 컬럼처럼 병합이 안 걸리는 컬럼에 포커스가 있는 경우 등)이 세트 사이에 신규
  //   세트가 끼어들지 않게 하는 통로다.
  addRowSet: <T extends WijmoRowItem = WijmoRowItem>(
    grid: FlexGrid<T>,
    defaultCopyPropsList: Partial<T>[],
    placement: GridRowPlacement = 'above',
    options?: {
      preserveMergeManager?: boolean;
      groupKey?: (row: T) => string;
      // 전 행이 EDIT_FLAG='N' 이면 추가를 막는 아래 가드를 건너뛴다(기본 false = 가드 유지, 기존 동작 불변).
      //   EDIT_FLAG='N' 을 "신규 미확정" 같은 정상 데이터 상태로 쓰는 화면(SSP0022 요청상세 — AS-IS InsertRow
      //   는 이런 가드가 없다)에서만 켠다. 다른 호출부는 미지정이라 가드가 그대로 유지된다.
      skipEditFlagGuard?: boolean;
    }
  ): T[] | undefined => {
    if (grid.isReadOnly || defaultCopyPropsList.length === 0) return undefined;
    const itemsSource = grid.itemsSource as T[];
    const editFlag = itemsSource.every(item => item?.EDIT_FLAG === 'N');
    // TODO: 조회 없이 (그리드에 데이터 없이) 추가할 때 handle 추가적으로 필요  - 강민재
    if (itemsSource.length !== 0 && editFlag && !options?.skipEditFlagGuard) return undefined;
 
    const view = grid.collectionView as CollectionView<T>;
    const source = view.sourceCollection as T[];
 
    const newRows = defaultCopyPropsList.map(
      defaultCopyProps => ({ ...defaultCopyProps, CRUD_TYPE: 'I' }) as unknown as T
    );
 
    // 삽입 위치 계산은 resolveInsertAnchor 한 곳에 모여 있다 — resolveInsertIndex 주석 참고.
    const { index: insertIndex, anchorItem } = resolveInsertAnchor(grid, source, placement, {
      groupKey: options?.groupKey,
    });
    source.splice(insertIndex, 0, ...newRows);
    const itemsAdded = (grid.collectionView as CollectionView).itemsAdded;
    newRows.forEach(row => {
      itemsAdded.push(row);
      // 필터가 걸려 있어도 신규행은 보여야 한다 — refresh 전에 필터 예외로 등록.
      keepRowVisibleUnderFilter(grid, row);
    });
 
    // 주의: 아래 한 줄뿐이다. 예전에는 같은 대입이 무조건 실행되는 줄이 하나 더 있어
    //   preserveMergeManager=true 로 넘겨도 화면 전용 머지 매니저가 매번 덮였다.
    if (!options?.preserveMergeManager) grid.mergeManager = new CustomMergeManager(grid);
 
    // 정렬이 걸려 있으면 세트 전체를 앵커 옆에 "계속" 고정한다 — pinInsertedRow/
    //   installInsertPinConverter 주석 참고. 세트의 모든 행이 같은 앵커 값으로 정렬 비교되므로
    //   서로 떨어지지 않는다. addRowSet 은 CollectionView 가 안 바뀌는 화면이라 즉시 한 번만
    //   설치하면 충분하다(참조가 바뀌는 화면은 DataGrid.tsx 가 itemsSourceChanged 마다
    //   재설치한다).
    newRows.forEach(row => pinInsertedRow(grid, row, anchorItem));
    installInsertPinConverter(grid);
 
    grid.collectionView.refresh();
    grid.invalidate();
    return newRows;
  },
 
  // F8: Add row — 단일 행 삽입은 addRowSet 의 1행짜리 특수형이다.
  addRow: <T extends WijmoRowItem = WijmoRowItem>(
    grid: FlexGrid<T>,
    defaultCopyProps: Partial<T>,
    placement: GridRowPlacement = 'above',
    preserveMergeManager = false
  ): T | undefined =>
    GridAction.addRowSet(grid, [defaultCopyProps], placement, { preserveMergeManager })?.[0],
 
  // F9: Remove row
  //   options.groupKey 는 addRowSet 과 대칭되는 세트 삭제 통로다 — 세트 중 병합 안 된
  //   컬럼(Measure/월 컬럼 등)을 클릭해 미저장 신규 세트의 한 행만 선택된 상태로 불려도,
  //   같은 groupKey 를 가진 다른 미저장 신규행까지 함께 지워 "세트 절반만 삭제" 되는
  //   일을 막는다. 이미 저장된(CRUD_TYPE 없음/D/M) 행에는 적용하지 않는다 — 저장된 행은
  //   화면이 명시적으로 선택한 것만 지운다는 기존 규약을 그대로 따른다.
  removeRow: <T extends WijmoRowItem = WijmoRowItem>(
    grid: FlexGrid<T>,
    deleteOnlyNew: boolean = false,
    preserveMergeManager: boolean = false,
    options?: { groupKey?: (row: T) => string }
  ) => {
    if (grid.isReadOnly) return false;
 
    const rows = GridUtils.getSelectedRows(grid);
    if (!rows?.length) return false;
 
    const isPendingInsert = (row: T): boolean =>
      row.CRUD_TYPE === CRUD_TYPE.CREATE || row.CRUD_TYPE === CRUD_TYPE.INSERT;
 
    const targets = new Set<T>(rows);
    const groupKey = options?.groupKey;
    if (groupKey) {
      const source = grid.collectionView?.sourceCollection as T[] | undefined;
      const keys = new Set(rows.filter(isPendingInsert).map(groupKey).filter(Boolean));
      source?.forEach(item => {
        if (isPendingInsert(item) && keys.has(groupKey(item))) targets.add(item);
      });
    }
 
    targets.forEach(row => {
      if (isPendingInsert(row)) grid.editableCollectionView.remove(row);
      else if (!deleteOnlyNew) {
        if (row['CRUD_TYPE'] !== 'D') {
          row['CRUD_TYPE'] = CRUD_TYPE.DELETE;
        } else {
          delete row['CRUD_TYPE'];
        }
      }
    });
 
    grid.editableCollectionView.commitEdit();
    // addRow 의 preserveMergeManager 와 동일 규약 — 화면이 컬럼 단위 예외를 둔 커스텀 mergeManager
    //   (ColumnInsertMergeManager 등)를 설치했다면 F9 삭제가 일반 CustomMergeManager 로 되돌리지 않게 한다.
    if (!preserveMergeManager) grid.mergeManager = new CustomMergeManager(grid);
    grid.invalidate();
 
    return true;
  },
 
  /**
   * 미저장 변경을 실제로 버린다 — 신규행 제거 · 삭제/수정 마킹 해제 · 수정 셀 원본값 복원.
   *
   * 배경(2026-08-11 리포트 — Contribution Version 팝업):
   *   "작업중인 데이터가 있습니다"(MSG00703/MSG00704) confirm 은 묻기만 하고 아무것도 버리지
   *   않았다. 그런데 addRow 는 `collectionView.sourceCollection.splice` 로 **화면이 넘긴 배열
   *   자체**를 변형한다. 그 배열은 화면의 useMemo 결과이거나(팝업) react-query 캐시 배열이라
   *   (Program 화면 등) 그리드만 언마운트되고 화면/캐시가 살아 있는 경로 — 팝업 재오픈, 탭 닫고
   *   재진입 — 에서 사용자가 버린 신규행이 그대로 되살아났다. 저장까지 되는 상태였다.
   *
   * 주의: sourceCollection 을 새 배열로 교체하지 말 것. in-place 로 정리해야 화면·캐시가 들고 있는
   *   같은 배열까지 함께 깨끗해진다. 배열 공유는 버그가 아니라 현재 저장 경로의 전제다
   *   (여러 화면이 자기 배열에서 `filter(item => item.CRUD_TYPE)` 로 payload 를 만든다).
   *
   * 신규행을 React state 로 관리하는 화면(useInsertedRows 등)은 그리드에서 지워도 다음 렌더에
   *   state 가 다시 밀어 넣는다 — 그런 화면은 useDirtyReset 으로 자기 state 초기화를 따로 등록한다.
   *
   * @returns 되돌린 변경이 있었으면 true
   */
  discardChanges: <T extends WijmoRowItem = WijmoRowItem>(
    grid: FlexGrid<T> | null | undefined,
    editTracker?: EditTracker<T> | null
  ): boolean => {
    if (!grid) return false;
 
    // 편집 중인 셀을 먼저 끝낸다 — 커밋되어야 EditTracker 가 원본을 기록하고, 그래야 아래에서 되돌린다.
    grid.finishEditing(true);
 
    const view = grid.collectionView as CollectionView<T> | undefined;
    const source = (view?.sourceCollection ?? []) as T[];
 
    const discarded = revertRowChanges(source, editTracker);
 
    // CollectionView 의 변경 추적 목록(itemsAdded/Edited/Removed)도 비운다 — 저장 경로가 참조한다.
    view?.clearChanges();
    grid.mergeManager = new CustomMergeManager(grid);
    view?.refresh();
    grid.invalidate();
 
    return discarded;
  },
 
  // F10: Reset personalized condition
  resetPersonalizedCondition: async (menuId: string) => {
    await apiClient.post(`/admin/menu/${menuId}/search-conditions/reset`);
  },
 
  // Excel Upload 양식 다운로드 — 그리드가 아닌 데이터에서 직접 만드는 평탄 헤더 1행 export.
  //   BE ExcelUtils.convertExcelToJson 은 엑셀 1행을 헤더 키로 사용(이름 기반 매핑)하므로
  //   2단 병합 헤더(하위명 중복)로는 업로드 매핑이 불가능하다.
  //   전 셀 문자열 — 숫자 셀이면 POI getNumericCellValue 가 '0.0' 을 돌려 SP 정수 검증에서 탈락한다.
  //   저장은 saveAsync 필수 — Workbook.save() 는 JSZip 2.x 전용이라 현재 3.x 환경에서 동작하지 않는다.
  //   ⭐ [2026-08-14] `cellFill` — 화면 미리보기의 셀 배경색을 **다운로드 파일에도 유지**한다.
  //     양식에서 배경색은 장식이 아니라 "여기에 입력하라"는 유일한 표식이다. 화면에만 칠하면
  //     사용자가 파일을 연 순간 입력 가능 컬럼을 알 수 없다(2026-08-14 사용자 보고).
  //     반환값 = `#RRGGBB` (undefined 면 채움 없음). 색상별 WorkbookStyle 은 캐시해 재사용한다
  //     — 셀마다 새 스타일을 만들면 수천 개가 생겨 xlsx 가 비대해진다.
  flatExcelDownload: (
    rows: ReadonlyArray<Record<string, string | number | null | undefined>>,
    columns: ReadonlyArray<{ header: string; key: string; width?: number }>,
    fileNamePrefix: string,
    cellFill?: (
      row: Record<string, string | number | null | undefined>,
      column: { header: string; key: string },
      rowIndex: number
    ) => string | undefined,
    // textColumns: 빈 입력칸까지 컬럼 전체를 텍스트 서식으로(날짜 자동변환 방지)
    options?: { textColumns?: boolean }
  ): Promise<void> => {
    const headerFont = new WorkbookFont();
    headerFont.family = 'Spoqa Han Sans Neo';
    headerFont.size = 12;
    headerFont.bold = true;
 
    // 본문 셀 폰트 — 그리드 F11 다운로드(excelDownload)와 동일(Spoqa 12, non-bold). 폼도 같은 서식을 쓴다.
    const bodyFont = new WorkbookFont();
    bodyFont.family = 'Spoqa Han Sans Neo';
    bodyFont.size = 12;
    bodyFont.bold = false;
 
    // Thin 검정 4변 테두리 — excelDownload 와 동일. 스타일마다 새 인스턴스를 만든다(공유 시 wijmo 가 오작동).
    const thinBorder = () => {
      const setting = () => {
        const s = new WorkbookBorderSetting();
        s.style = BorderStyle.Thin;
        s.color = '#000000';
        return s;
      };
      const b = new WorkbookBorder();
      b.top = setting();
      b.bottom = setting();
      b.left = setting();
      b.right = setting();
      return b;
    };
 
    // format '@' (텍스트) 필수 — 없으면 wijmo 가 '40' / '202607' / '0' 을 숫자 셀로 기록하고
    //   POI getNumericCellValue 가 '40.0' 을 돌려줘 업로드 검증(정수·날짜)에서 전량 탈락한다.
    const headerStyle = new WorkbookStyle();
    headerStyle.font = headerFont;
    headerStyle.hAlign = HAlign.Center;
    headerStyle.vAlign = VAlign.Center;
    headerStyle.format = '@';
    headerStyle.borders = thinBorder();
 
    const textStyle = new WorkbookStyle();
    textStyle.format = '@';
    textStyle.font = bodyFont;
    textStyle.vAlign = VAlign.Center;
    textStyle.borders = thinBorder();
 
    const toCell = (value: string, style: WorkbookStyle) => {
      const cell = new WorkbookCell();
      cell.value = value;
      cell.style = style;
      return cell;
    };
 
    // 색상별 스타일 캐시 — 같은 색이면 스타일 인스턴스를 공유한다(셀마다 생성 금지).
    const fillStyles = new Map<string, WorkbookStyle>();
    const filledStyle = (color: string) => {
      const cached = fillStyles.get(color);
      if (cached) return cached;
      const fill = new WorkbookFill();
      fill.color = color;
      const style = new WorkbookStyle();
      style.format = '@'; // 텍스트 유지 — 채움색을 넣어도 숫자 셀로 바뀌면 안 된다
      style.fill = fill;
      style.font = bodyFont;
      style.vAlign = VAlign.Center;
      style.borders = thinBorder();
      fillStyles.set(color, style);
      return style;
    };
 
    // cells / rows / sheets 는 readonly 배열 — 재할당이 아닌 push 로 채운다.
    const buildRow = (values: string[], styleAt: (index: number) => WorkbookStyle) => {
      const sheetRow = new WorkbookRow();
      values.forEach((value, index) => sheetRow.cells.push(toCell(value, styleAt(index))));
      return sheetRow;
    };
 
    const sheet = new WorkSheet();
    sheet.name = 'Sheet1';
    // 컬럼 단위 텍스트 서식 — 사용자가 새로 입력하는 칸에도 적용된다.
    const columnTextStyle = new WorkbookStyle();
    columnTextStyle.format = '@';
    // if (columns.some(column => column.width != null)) {
    if (options?.textColumns || columns.some(column => column.width != null)) {
      columns.forEach(column => {
        const workbookColumn = new WorkbookColumn();
        if (column.width != null) workbookColumn.width = column.width;
        if (options?.textColumns) workbookColumn.style = columnTextStyle;
        sheet.columns.push(workbookColumn);
      });
    }
    sheet.rows.push(
      buildRow(
        columns.map(column => column.header),
        () => headerStyle
      )
    );
    rows.forEach((row, rowIndex) =>
      sheet.rows.push(
        buildRow(
          columns.map(column => String(row[column.key] ?? '')),
          index => {
            const color = cellFill?.(row, columns[index], rowIndex);
            return color ? filledStyle(color) : textStyle;
          }
        )
      )
    );
 
    const workbook = new Workbook();
    workbook.sheets.push(sheet);
 
    return new Promise<void>((resolve, reject) => {
      workbook.saveAsync(
        `${fileNamePrefix}_${dayjs().format('YYYYMMDD_hhmmss')}.xlsx`,
        () => resolve(),
        (reason?: unknown) =>
          reject(
            reason instanceof Error
              ? reason
              : new Error(typeof reason === 'string' ? reason : 'xlsx save failed')
          )
      );
    });
  },
 
  // F11 : Excel download
  //   headerCellStyle — opt-in 헤더 셀 꾸밈(기본 undefined = 기존 화면 전부 무변화).
  //     border: 헤더 셀 4방향 테두리(Thin/검정). fillColor: 헤더 셀 배경색(#RRGGBB).
  //     bold: 헤더 폰트 굵기(미지정 시 기존 기본값 true 유지).
  excelDownload: <T extends WijmoRowItem = WijmoRowItem>(
    grid: FlexGrid<T>,
    menuName: string,
    setProgress?: (progress: number) => void,
    headerCellStyle?: { border?: boolean; fillColor?: string; bold?: boolean },
    options?: { captureCellColors?: boolean }
  ) => {
    const fileName = `${menuName}_${dayjs().format('YYYYMMDD_hhmmss')}`;
    // 색상 포함 Export(우클릭 "Export (with Colors)") — 본문 셀의 화면 배경·글자색을 그대로 담는다.
    //   기본 off = 기존 Export 와 100% 동일(2026-07-01 BACKCOLOR 제외 정책 유지).
    const captureCellColors = options?.captureCellColors ?? false;

    // 다운로드 뒤에도 사용자가 건 컬럼 필터를 유지한다 (2026-12-02 요청 — 전체 화면 공통).
    //   아래 컬럼 재구성과 원복은 grid.columns.clear() 를 부르는데, 그때 FlexGridFilter 가
    //   binding 으로 컬럼을 다시 찾다가(_adjustBindingColumns, Reset) 빈 컬럼 목록에서 못 찾은
    //   필터를 지운다. 그래서 다운로드 직후 다음 갱신 때 필터가 풀렸다.
    //   -> 재구성 전에 필터 조건을 떠 두고, 원복(resetGridProps) 직후 다시 적용한다.
    //   필터 예외로 보이게 해 둔 신규행(keepRowVisibleUnderFilter)도 함께 보존한다 —
    //   필터 재적용(apply)이 그 Set 을 비우기 때문이다(rebindFilterColumns 와 같은 처리).
    //   걸린 필터가 없는 그리드는 스냅샷이 비어 원복 때 아무것도 하지 않는다(종전 동작 그대로).
    const filterSnapshots = findAttachedGridFilters(grid)
      .map(gridFilter => ({ gridFilter, definition: captureGridFilter(gridFilter) }))
      .filter(snapshot => snapshot.definition != null);
    const gridWithExcludedSet = grid as FlexGrid<T> & {
      _newAddedRowsSet?: WeakSet<object> | null;
    };
    const excludedRowsBeforeExport = gridWithExcludedSet._newAddedRowsSet;

    const clonedAllowMerging = grid.allowMerging;
    // 일부 그리드(React FlexGrid + columnGroups 조합)는 control.columnGroups 가 export 시점에 비어 있고
    //   실제 컬럼은 grid.columns(평탄 leaf)에만 산다 — SCP0055 피벗 리포트 실측 2026-11-03: grid.columns 는
    //   16칸(폭·헤더 정상)인데 grid.columnGroups 는 []. 이 경우 아래 재구성이 0개가 돼 Wijmo 가 데이터로
    //   컬럼을 auto-generate 하면서 동적 컬럼이 폭 0 으로 떨어진다. columnGroups 가 비면 live grid.columns 로
    //   flat 컬럼 정의를 합성한다(폭·데이터 정상 복구). 주의: 월 group 2단 헤더는 이 경로에선 복원 못 하고
    //   leaf 헤더(Result/Plan/Total 등) 단일 행으로 평탄 export 된다 — 폭·값은 화면과 동일.
    const rawColumnGroups = grid.columnGroups as FlexGridColumnConfig[] | undefined;
    // 평탄 합성 시 각 컬럼 헤더는 헤더패널 전 행을 위→아래로 이어 붙인다(예 "26/08 Result") — 그래야
    //   다단 헤더(월 group)가 평탄 export 돼도 월 맥락이 안 사라진다. 정적 컬럼은 전 행이 같은 값이라 1개만.
    const headerPanel = grid.columnHeaders;
    const headerRowCount = headerPanel.rows.length;
    const combinedHeaderOf = (colIndex: number, fallback: string): string => {
      const parts: string[] = [];
      for (let r = 0; r < headerRowCount; r++) {
        const value = String(headerPanel.getCellData(r, colIndex, false) ?? '').trim();
        if (value && !parts.includes(value)) parts.push(value);
      }
      return parts.length ? parts.join(' ') : fallback;
    };
    const clonedColumnGroups: FlexGridColumnConfig[] =
      rawColumnGroups && rawColumnGroups.length
        ? [...rawColumnGroups]
        : Array.from({ length: grid.columns.length }, (_, i) => {
            const liveColumn: Column | undefined = grid.columns[i];
            const leafHeader =
              typeof liveColumn?.header === 'string'
                ? liveColumn.header
                : (liveColumn?.binding ?? '');
            // wijmo Column.width/renderWidth 는 d.ts 상 any — unknown 으로 받아 숫자만 좁힌다.
            const rawWidth: unknown = liveColumn?.width;
            const rawRender: unknown = liveColumn?.renderWidth;
            const width =
              typeof rawWidth === 'number' && rawWidth > 0
                ? rawWidth
                : typeof rawRender === 'number' && rawRender > 0
                  ? Math.round(rawRender)
                  : undefined;
            return {
              binding: liveColumn?.binding,
              header: combinedHeaderOf(i, leafHeader),
              align: liveColumn?.align as FlexGridColumnConfig['align'],
              width,
              visible: liveColumn?.visible,
              format: liveColumn?.format,
              _ctrlType:
                liveColumn?.dataType === DataType.Number ? CELL_CONTROL_TYPE.NUMBER : undefined,
            } as FlexGridColumnConfig;
          });
    // 다단 헤더 전체 행 높이 스냅샷 (2026-09-08 — DMF0082 등 다단 헤더 화면 리포트).
    //   복원 때 rows[0] 한 행만 되돌리면, columnGroups 재구성으로 새로 생긴 rows[1..] 이 export 중
    //   부풀린 헤더 높이(아래 columnHeaders.rows[0].height = 48)를 그대로 물려받아 헤더가 커진 채
    //   고정된다(엑셀 다운로드 후 헤더 48px -> 112px). 전 행을 떠서 그대로 되돌린다.
    const clonedColumnHeaderHeights: (number | null)[] = [];
    for (let i = 0; i < grid.columnHeaders.rows.length; i++) {
      clonedColumnHeaderHeights.push(grid.columnHeaders.rows[i].height);
    }
    // 화면에 실제 표시중인 컬럼 binding 집합 (grid.columns.clear() 이전 = 원본 상태).
    //   컬럼설정 팝업으로 런타임 숨김한 컬럼까지 정확히 반영(정적 display + 런타임 visible 모두).
    const visibleBindings = new Set<string>();
    // ⭐ [통합테스트 1st No.60-① 2026-08-12 — 전체 화면 공통] 콤보 컬럼 dataMap 승계용 채집.
    //   아래 컬럼 재구성(new Column)이 dataMap 을 복사하지 않아 엑셀에 표시명(Name) 대신
    //   Code 가 출력되던 결함 — 라이브 컬럼의 dataMap 을 binding 별로 보관했다가 재구성 시 주입.
    const liveDataMaps = new Map<string, unknown>();
    // 화면이 런타임에 바꾼 leaf 헤더(예 SCP0101 MONTH1 -> '26.04' 월 relabel) 승계용 채집.
    //   columnGroups 는 메타 라벨을 그대로 들고 있어, live 헤더를 안 쓰면 엑셀에 메타 라벨이 찍힌다.
    const liveHeaders = new Map<string, string>();
    for (let i = 0; i < grid.columns.length; i++) {
      const liveColumn = grid.columns[i];
      if (liveColumn?.visible && liveColumn.binding) visibleBindings.add(liveColumn.binding);
      if (liveColumn?.binding && liveColumn.dataMap) {
        liveDataMaps.set(liveColumn.binding, liveColumn.dataMap);
      }
      if (liveColumn?.binding && typeof liveColumn.header === 'string' && liveColumn.header) {
        liveHeaders.set(liveColumn.binding, liveColumn.header);
      }
    }
 
    // 숨김 컬럼까지 포함한 전체 flat 목록 — 화면 고정(DataGrid.tsx frozenColumns)이 이 "전체"
    //   기준으로 경계를 잡으므로, 엑셀 고정 경계를 화면과 맞추려면 걸러내기 전 목록도 필요하다.
    const fullFlatColumnGroups = clonedColumnGroups
      .flatMap(largeGroup => largeGroup.columns ?? [largeGroup])
      .flatMap(smallGroup => smallGroup.columns ?? [smallGroup]);
    const flatColumnGroups = fullFlatColumnGroups
      // 숨긴 컬럼은 엑셀 export 에서 제외 (2026-07-01 사용자 요구 — 전체 화면 공통).
      .filter(columnGroup => !columnGroup.binding || visibleBindings.has(columnGroup.binding));
 
    /**
     * TODO: 현재 Wijmo 버전에서는 columnGroups 사용시,
     * includeStyles: false, includeColumnHeaders: true
     * 위 속성들과 호환이 되지 않음 (컬럼헤더의 로우 개수만큼 데이터의 상위 n개가 엑셀에 불러와지지 않음... formatItem에서 애초에 index를 찍을 때 스킵되는 버그)
     */
    // beginUpdate 는 반드시 위 clonedColumnGroups 합성·dataMap·visible 채집 '이후'다 — 합성이 live
    //   grid.columns 의 width/renderWidth 를 읽으므로 그 전에 beginUpdate 로 레이아웃을 suspend 하면
    //   폭이 0 으로 읽힌다(SCP0055 엑셀 폭0 2026-11-03). 초입에 두지 말 것. endUpdate 는 resetGridProps
    //   에서 1회 호출돼 균형이 맞는다.
    grid.beginUpdate();
    grid.columns.clear();
    grid.columnGroups = [];
    // grid.columnHeaders.rows.clear();
 
    flatColumnGroups.forEach(columnGroup =>
      grid.columns.push(
        new Column({
          binding: columnGroup.binding,
          // live 헤더 승계는 columnGroups 경로에서만 — 평탄 합성 경로는 이미 다단 헤더를 이어 붙인 값이다.
          header:
            (rawColumnGroups?.length ? liveHeaders.get(columnGroup.binding ?? '') : undefined) ??
            columnGroup.header,
          align: columnGroup.align,
          allowMerging: false,
          // 바인딩 컬럼은 flatColumnGroups 에 남은 것 자체가 화면에 보인다는 뜻(visibleBindings) — 메타 visible
          //   (columnGroup.visible)이 false 여도 화면이 런타임에 켠 컬럼이면 보이게 내보낸다.
          visible: columnGroup.binding ? true : columnGroup.visible,
          width: columnGroup.width,
          // [No.60-①] 콤보 표시명(Name) 승계 — dataMap 없던 컬럼은 undefined 그대로 (회귀 0)
          dataMap: liveDataMaps.get(columnGroup.binding ?? '') as never,
        })
      )
    );
 
    // xlsx 컬럼 폭 보정 — 근본 원인은 FlexGridXlsxConverter 가 동적 컬럼(pivot/파생)에 WorkbookColumn.autoWidth=true
    //   를 걸어, Excel 이 명시 width(모델엔 정상 세팅됨)를 무시하고 내용 기준 자동맞춤 → 폭 0 으로 접히는 것이다
    //   (SCP0055 피벗 리포트 실측 2026-11-03: grid.columns·workbook 모델 둘 다 폭 정상인데 xlsx 만 동적 컬럼 폭 0.
    //   정적 텍스트 컬럼은 autoWidth 여도 0 이 안 됨). 해결: autoWidth 를 끄고(=명시 폭 사용) visible 을 보장한다.
    //   폭 자체가 비어있는 컬럼(드문 경우)만 grid 폭으로 채운다. resetGridProps(컬럼 clear) 이전에 호출해야 한다.
    const applyExcelColumnWidths = (workbook: Workbook) => {
      const widthSheet = workbook.sheets[0];
      if (!widthSheet) return;
      // WorkbookColumn.width 단위(px vs 문자)가 wijmo 버전마다 모호하다 — 변환기가 이미 올바른 단위로
      //   폭을 쓴 컬럼(정적 컬럼)에서 (Excel단위/grid px) 비율을 역산해 쓴다. 기준 컬럼이 없으면 Excel
      //   기본폰트 근사(1 char ≈ 7px)로 폴백. 폭이 비어있는(0) 컬럼만 채운다 — 정상 컬럼은 손대지 않음.
      // wijmo Column.width / WorkbookColumn.width 는 d.ts 상 any — unknown 으로 받아 숫자만 좁힌다.
      const gridPxOf = (i: number): number => {
        const raw: unknown = grid.columns[i]?.width;
        return typeof raw === 'number' ? raw : 0;
      };
      const existingOf = (i: number): number => {
        const raw: unknown = widthSheet.columns[i]?.width;
        return typeof raw === 'number' ? raw : 0;
      };
      let unitPerPx = 0;
      for (let i = 0; i < grid.columns.length; i++) {
        const gridPx = gridPxOf(i);
        const existing = existingOf(i);
        if (gridPx > 0 && existing > 0) {
          unitPerPx = existing / gridPx;
          break;
        }
      }
      if (!unitPerPx) unitPerPx = 1 / 7;
      for (let i = 0; i < grid.columns.length; i++) {
        const gridPx = gridPxOf(i);
        if (gridPx <= 0) continue;
        while (widthSheet.columns.length <= i) widthSheet.columns.push(new WorkbookColumn());
        const workbookColumn = widthSheet.columns[i];
        if (!(typeof workbookColumn.width === 'number' && workbookColumn.width > 0)) {
          workbookColumn.width = gridPx * unitPerPx;
        }
        // autoWidth=true 면 Excel 이 명시 width 를 무시하고 내용 기준 자동맞춤(동적 숫자 컬럼이 0 으로
        //   줄어드는 원인 후보). 명시 폭을 쓰도록 자동맞춤을 끄고 숨김도 방지한다.
        const col = workbookColumn as WorkbookColumn & { autoWidth?: boolean; visible?: boolean };
        col.autoWidth = false;
        col.visible = true;
      }
    };
 
    grid.allowMerging = AllowMerging.None;
    grid.columnHeaders.rows[0].height = 48;
 
    const headerFontStyle = new WorkbookFont();
    headerFontStyle.family = 'Spoqa Han Sans Neo';
    headerFontStyle.size = 12;
    headerFontStyle.bold = headerCellStyle?.bold ?? true;
 
    const fontStyle = new WorkbookFont();
    fontStyle.family = 'Spoqa Han Sans Neo';
    fontStyle.size = 12;
    fontStyle.bold = false;
 
    const columnHeaderStyle = new WorkbookStyle();
    columnHeaderStyle.wordWrap = true;
    columnHeaderStyle.vAlign = VAlign.Center;
    columnHeaderStyle.hAlign = HAlign.Center;
    columnHeaderStyle.font = headerFontStyle;
    if (headerCellStyle?.border) {
      const borderSetting = () => {
        const setting = new WorkbookBorderSetting();
        setting.style = BorderStyle.Thin;
        setting.color = '#000000';
        return setting;
      };
      const border = new WorkbookBorder();
      border.top = borderSetting();
      border.bottom = borderSetting();
      border.left = borderSetting();
      border.right = borderSetting();
      columnHeaderStyle.borders = border;
    }
    if (headerCellStyle?.fillColor) {
      const fill = new WorkbookFill();
      fill.color = headerCellStyle.fillColor;
      columnHeaderStyle.fill = fill;
    }
 
    const cellStyle = new WorkbookStyle();
    cellStyle.vAlign = VAlign.Center;
    cellStyle.font = fontStyle;
 
    // ⭐ 다단 헤더 depth (2026-07-04 사용자 요구 — 2단/3단 헤더 유지 다운로드).
    //   depth 1 = 기존 경로 그대로 (회귀 0). depth>1 = 데이터만 변환 후 헤더 행을 수동 구성(병합).
    //   (wijmo 변환기의 columnGroups+includeColumnHeaders 조합 버그 회피 — 아래 TODO 참조)
    const headerDepth = clonedColumnGroups.reduce((depth, group) => {
      const groupDepth = group.columns?.some(sub => !!sub.columns?.length)
        ? 3
        : group.columns?.length
          ? 2
          : 1;
      return Math.max(depth, groupDepth);
    }, 1);
 
    // Excel 틀고정 (2026-09-08 사용자 요구 — 전체 화면 공통):
    //   Header 행 + 좌측 고정(_fixed) 블록을 xlsx 창 고정으로 내보낸다 — 화면 고정과 같게 보이도록.
    //   frozenPane.rows 는 저장 경로별 실제 헤더 행 수(평탄 저장=1, 다단=headerDepth)를 인자로
    //   받아 데이터 행이 얼려지지 않게 한다.
    //
    //   고정 컬럼 수 계산: 화면 고정 경계(DataGrid.tsx frozenColumns)는 숨김 컬럼까지 포함한
    //   "전체" 컬럼 기준 findLastIndex(_fixed)+1 이다. 그런데 엑셀은 숨김 컬럼을 아예 내보내지
    //   않으므로(flatColumnGroups 는 visibleBindings 로 걸러진 목록), _fixed 가 숨김 컬럼에만 걸린
    //   화면(예: DMF0005 는 유일한 _fixed 가 숨김인 DEPT_ID)에서 걸러진 목록으로 findLastIndex 를
    //   돌리면 _fixed 가 하나도 안 남아 고정 수가 0 이 된다. → 전체 컬럼에서 화면과 같은 경계를
    //   구한 뒤, 그 경계 안에서 "실제로 내보내는(보이는)" 컬럼 수만 센다. 그래야 화면의 시각적
    //   고정 경계(숨김 컬럼은 0px 라 Div 까지만 고정돼 보이는 것)와 엑셀 고정이 일치한다.
    const frozenBoundary =
      fullFlatColumnGroups.findLastIndex(columnGroup => columnGroup._fixed) + 1;
    const frozenColumnCount = fullFlatColumnGroups
      .slice(0, frozenBoundary)
      .filter(
        columnGroup => !columnGroup.binding || visibleBindings.has(columnGroup.binding)
      ).length;
    const applyExcelFrozenPane = (workbook: Workbook, frozenRows: number) => {
      const sheet = workbook.sheets[0];
      if (!sheet) return;
      const frozenPane = new WorkbookFrozenPane();
      frozenPane.rows = frozenRows;
      frozenPane.columns = frozenColumnCount;
      sheet.frozenPane = frozenPane;
    };
 
    const convertOptions: IFlexGridXlsxOptions = {
      // 색상 포함 Export 는 wijmo 네이티브 스타일 복사(화면 formatItem 의 배경·글자색 포함). quickCellStyles
      //   기본 캐시가 "인라인+셀/행 클래스" 시그니처별로 1회만 계산해 대형 그리드도 얼지 않는다.
      //   기본 Export(색 없음)는 종전처럼 스타일 제외(2026-07-01 BACKCOLOR 제외 정책).
      includeStyles: captureCellColors,
      includeColumnHeaders: headerDepth === 1,
      includeRowHeaders: false,
      formatItem: (xlsxFormatItemEventArgs: XlsxFormatItemEventArgs) => {
        const cellType = xlsxFormatItemEventArgs.panel.cellType;
        const xlsxCell = xlsxFormatItemEventArgs.xlsxCell;
        const col = xlsxFormatItemEventArgs.col;
 
        /**
         * TODO: 느려지는 원인 (window에서 실제로 보이는 style을 가져오는 작업)
         * const cellEelement = xlsxFormatItemEventArgs.panel.getCellElement(row, col);
         * const computedStyle = window.getComputedStyle(cellEelement);
         */
 
        if (cellType === CellType.ColumnHeader)
          // 색상 포함 Export 는 화면 헤더색(예 요일 파랑/빨강)을 보존 — 공용 헤더스타일은 빈 속성만 보강.
          xlsxCell.style = captureCellColors
            ? { ...columnHeaderStyle, ...xlsxCell.style }
            : { ...xlsxCell.style, ...columnHeaderStyle };
        else if (cellType === CellType.Cell) {
          if (captureCellColors) {
            // 색상 포함 Export: wijmo includeStyles 가 복사한 화면 셀 스타일(배경·글자색·폰트)을 그대로
            //   보존하고 vAlign 만 보강한다. 공용 cellStyle(폰트)로 덮으면 화면 글자색까지 사라진다.
            xlsxCell.style = { vAlign: VAlign.Center, ...xlsxCell.style };

            // 수정가능 셀 노란 배경(화면 wj-cell-editable, #fff8cd) — export 는 columnGroups 를 비워
            //   isEditableCell 이 죽으므로(클래스 미적용), 보존한 flatColumnGroups 메타로 직접 판정해
            //   칠한다. 화면 formatItem 이 이미 실색을 칠한 셀(흰색 외 fill)은 그 색을 우선(조건부색 > 편집색).
            if (!grid.isReadOnly) {
              const inputEditType = flatColumnGroups[col]?._inputEditType;
              const rowItem = xlsxFormatItemEventArgs.panel.rows[xlsxFormatItemEventArgs.row]
                ?.dataItem as WijmoRowItem | undefined;
              const editFlag = rowItem?.EDIT_FLAG;
              const editable =
                inputEditType === CELL_INPUT_EDIT_TYPE.MANDATORY ||
                inputEditType === CELL_INPUT_EDIT_TYPE.OPTIONAL
                  ? editFlag !== 'N'
                  : (inputEditType === CELL_INPUT_EDIT_TYPE.MANDATORY_INSERT_ONLY ||
                      inputEditType === CELL_INPUT_EDIT_TYPE.OPTIONAL_INSERT_ONLY) &&
                    editFlag !== 'N' &&
                    rowItem?.CRUD_TYPE === CRUD_TYPE.INSERT;
              const hasRealFill = isMeaningfulFillColor(xlsxCell.style.fill?.color);
              if (editable && !hasRealFill) {
                const editFill = new WorkbookFill();
                editFill.color = '#fff8cd';
                xlsxCell.style = { ...xlsxCell.style, fill: editFill };
              }
            }
          } else {
            // BACKCOLOR 처리 제외 (2026-07-01 사용자 요구 — 전체 화면 공통): fill 미설정 → 셀 배경색 없음.
            xlsxCell.style = {
              ...xlsxCell.style,
              ...cellStyle,
            };
          }
 
          const dataType = flatColumnGroups[col]._ctrlType;
          // 날짜 컬럼(FPDate)이라도 셀 값이 실제 Date 객체일 때만 isDate 를 켠다.
          //   날짜 컬럼 값은 BE JSON 특성상 거의 항상 'YYYY-MM-DD' 문자열인데(getDataType 에 DATE
          //   매핑이 없어 Wijmo 가 Date 로 강제하지 않는다), isDate=true 이면 변환기가 그 문자열을
          //   new Date() 로 UTC 파싱해 로컬 오프셋만큼 어긋난 날짜 시리얼(예: 46234.375)로 쓰고
          //   날짜 서식도 못 붙여 Excel 에 원시 숫자로 보인다. 문자열은 isDate 를 끄고 텍스트 그대로
          //   내보낸다(화면 표시와 동일). 실제 Date 값만 종전처럼 날짜 셀로 변환된다.
          xlsxCell.isDate = dataType === CELL_CONTROL_TYPE.DATE && xlsxCell.value instanceof Date;
          xlsxCell.isNumber = dataType === CELL_CONTROL_TYPE.NUMBER;
 
          // 컬럼 전용 엑셀 서식(opt-in) — 변환기가 컬럼 format 에서 만든 서식을 그대로 덮어쓴다.
          //   AS-IS 스프레드 내려받기의 `#,##0.000;[Red]-#,##0.000`(음수 빨강) 같은 구간 서식은
          //   화면 format 으로 표현할 수 없어 여기서만 적용한다. 미지정 컬럼은 종전과 같다.
          //   숫자 셀에만 건다 — 편집으로 문자열이 섭인 셀에 숫자 서식을 걸어도 Excel 은 무시하지만
          //   의도를 분명히 하기 위해 값 타입을 본다.
          const excelFormat = flatColumnGroups[col]._excelFormat;
          // _excelFormat 을 준 컬럼은 숫자 문자열(SP 가 '1.000000' 처럼 문자로 준 값)도 숫자로 바꿔
          //   서식을 건다 — 텍스트 셀로 저장되지 않게. 미지정 컬럼은 종전과 같다.
          if (excelFormat && typeof xlsxCell.value === 'string' && xlsxCell.value.trim() !== '') {
            const n = Number(xlsxCell.value.replace(/,/g, ''));
            if (Number.isFinite(n)) {
              xlsxCell.value = n;
              xlsxCell.isNumber = true;
            }
          }
          if (excelFormat && typeof xlsxCell.value === 'number') {
            xlsxCell.style = { ...xlsxCell.style, format: excelFormat };
          }
        }
      },
    };
 
    let gridRestored = false;
    const resetGridProps = () => {
      if (gridRestored) return;
      gridRestored = true;
      grid.allowMerging = clonedAllowMerging;
      grid.columns.clear();
      grid.columnGroups = clonedColumnGroups;
      // 헤더 전체 행 높이 복원 — rows[0] 만이 아니라 뜬 전 행을 되돌린다(위 스냅샷 주석 참조).
      const restoredHeaderRows = grid.columnHeaders.rows;
      for (let i = 0; i < restoredHeaderRows.length && i < clonedColumnHeaderHeights.length; i++) {
        restoredHeaderRows[i].height = clonedColumnHeaderHeights[i];
      }
      grid.endUpdate();
      // 컬럼 재구성으로 지워진 필터를 되돌린다 (함수 초입 filterSnapshots 주석 참조).
      //   some 이 아니라 map 으로 전부 복원한 뒤 판정한다 — 앞 필터가 성공해도 뒤 필터를 건너뛰지 않게.
      const restoredAny = filterSnapshots
        .map(({ gridFilter, definition }) => restoreGridFilter(grid, gridFilter, definition))
        .includes(true);
      if (restoredAny && excludedRowsBeforeExport) {
        gridWithExcludedSet._newAddedRowsSet = excludedRowsBeforeExport;
        grid.collectionView?.refresh();
      }
    };
 
    const settleProgress = () => setProgress?.(100);
 
    // 기존 평탄화(1단 헤더) 저장 경로 — depth 1 기본 + 다단 구성 실패 시 공통 폴백.
    //   폴백은 헤더 포함 옵션으로 저장 (includeColumnHeaders:false 였다면 헤더 없는 파일 방지).
    const saveFlat = (resolve: () => void, reject: (reason?: unknown) => void) => {
      const fail = (reason: unknown) => {
        resetGridProps();
        settleProgress();
        reject(reason instanceof Error ? reason : new Error(String(reason)));
      };
      try {
        const workbook = FlexGridXlsxConverter.save(grid, {
          ...convertOptions,
          includeColumnHeaders: true,
        });
        applyExcelFrozenPane(workbook, 1); // 평탄 저장 = 헤더 1행 고정
        applyExcelColumnWidths(workbook); // 컬럼 폭 명시(변환기 폭 유실 보정) — resetGridProps 이전
        resetGridProps(); // 파일 생성 전에 원복 — 이후 리렌더는 workbook 에 영향 없음
        workbook.saveAsync(
          fileName,
          () => {
            settleProgress();
            resolve();
          },
          fail,
          setProgress
        );
      } catch (reason) {
        fail(reason);
      }
    };
 
    if (headerDepth > 1) {
      return new Promise<void>((resolve, reject) => {
        try {
          const workbook = FlexGridXlsxConverter.save(grid, convertOptions);
          const sheet = workbook.sheets[0];
          applyExcelColumnWidths(workbook); // 컬럼 폭 명시(변환기 다단 저장 시 동적 컬럼 폭 유실 보정)
 
          // WorkbookRow.cells 는 readonly lazy-init getter — 반환 배열을 index/push 로 변이해 채운다
          const headerRows: WorkbookRow[] = Array.from(
            { length: headerDepth },
            () => new WorkbookRow()
          );
          const makeCell = (value: string, colSpan: number, rowSpan: number): WorkbookCell => {
            const cell = new WorkbookCell();
            cell.value = value;
            if (colSpan > 1) cell.colSpan = colSpan;
            if (rowSpan > 1) cell.rowSpan = rowSpan;
            cell.style = columnHeaderStyle;
            return cell;
          };
          const visibleLeafCount = (node: FlexGridColumnConfig): number =>
            node.columns?.length
              ? node.columns.reduce((sum, child) => sum + visibleLeafCount(child), 0)
              : !node.binding || visibleBindings.has(node.binding)
                ? 1
                : 0;
 
          let colIdx = 0;
          // 단일 visible leaf 를 따라 내려가며 반환(분기=leaf 2개 이상이면 null).
          const singleVisibleLeaf = (node: FlexGridColumnConfig): FlexGridColumnConfig | null => {
            if (!node.columns?.length) return node;
            const vis = node.columns.filter(child => visibleLeafCount(child) > 0);
            if (vis.length !== 1) return null;
            return singleVisibleLeaf(vis[0]);
          };
          const walk = (node: FlexGridColumnConfig, level: number) => {
            const leafSpan = visibleLeafCount(node);
            if (leafSpan === 0) return; // 전부 숨김 그룹 — 헤더 미출력
            if (node.columns?.length) {
              // ⭐ 같은 라벨의 degenerate single-leaf 체인 = '실질 flat 컬럼'(예: UI Category Setup 에서
              //   LARGE(대분류) 라벨 공란 → SMALL=colLbl 만 존재 → single-leaf group 으로 매핑된 정적 컬럼)
              //   → 세로 병합 1셀로 collapse. UI(HierarchicalMergeManager content-merge)가 이미 세로 병합하므로
              //   export 도 동일하게 재현(라벨 값 유무 무관). leafSpan≥2 정상 다단 그룹은 미영향. 2026-07-07.
              const only = leafSpan === 1 ? singleVisibleLeaf(node) : null;
              if (only && String(only.header ?? '') === String(node.header ?? '')) {
                headerRows[level].cells[colIdx] = makeCell(
                  liveHeaders.get(only.binding ?? '') ?? String(node.header ?? ''),
                  1,
                  headerDepth - level // 남은 행 세로 병합
                );
                colIdx += 1;
                return;
              }
              headerRows[level].cells[colIdx] = makeCell(String(node.header ?? ''), leafSpan, 1);
              node.columns.forEach(child => walk(child, level + 1));
            } else {
              // leaf (얕은 정적 컬럼 포함) — 남은 행을 세로 병합. 화면 런타임 relabel 헤더 우선.
              headerRows[level].cells[colIdx] = makeCell(
                liveHeaders.get(node.binding ?? '') ?? String(node.header ?? ''),
                1,
                headerDepth - level
              );
              colIdx += 1;
            }
          };
          clonedColumnGroups.forEach(group => walk(group, 0));
 
          // 무결성 가드 — 헤더 leaf 수 ≠ 데이터 컬럼 수면 위치가 어긋나므로 폴백
          if (colIdx !== flatColumnGroups.length || !sheet) {
            saveFlat(resolve, reject);
            return;
          }
 
          // 병합 anchor 외 위치는 빈 셀로 densify (sparse 배열 직렬화 회피)
          headerRows.forEach(row => {
            for (let i = 0; i < colIdx; i++) {
              if (!row.cells[i]) {
                const empty = new WorkbookCell();
                empty.style = columnHeaderStyle;
                row.cells[i] = empty;
              }
            }
          });
 
          // WorkSheet.rows 도 readonly getter — unshift 로 헤더 행을 데이터 앞에 삽입
          sheet.rows.unshift(...headerRows);
          applyExcelFrozenPane(workbook, headerDepth); // 다단 = 헤더 depth 만큼 행 고정
          workbook.saveAsync(
            fileName,
            () => {
              resetGridProps();
              settleProgress();
              resolve();
            },
            () => {
              saveFlat(resolve, reject);
            },
            setProgress
          );
        } catch {
          saveFlat(resolve, reject);
        }
      });
    }
 
    return new Promise<void>((resolve, reject) => {
      saveFlat(resolve, reject);
    });
  },

  // 색상 포함 Export — 우클릭 "Export (with Colors)" 전용. excelDownload 와 동일하되 화면에 보이는
  //   셀 배경색·글자색을 그대로 담는다(captureCellColors). 기존 excelDownload(색 없음)는 그대로 둔다.
  excelDownloadStyled: <T extends WijmoRowItem = WijmoRowItem>(
    grid: FlexGrid<T>,
    menuName: string,
    setProgress?: (progress: number) => void
  ) => GridAction.excelDownload(grid, menuName, setProgress, undefined, { captureCellColors: true }),
};
 