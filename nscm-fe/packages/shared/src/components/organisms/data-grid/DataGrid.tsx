import {
  type Control,
  type EventArgs,
  type ObservableArray,
  PopupPosition,
  Rect,
  setCss,
  type SortDescription,
  _updatePopupPosition,
} from '@mescius/wijmo';
import {
  AllowDragging,
  AllowMerging,
  AllowResizing,
  AllowSorting,
  CellRange,
  CellType,
  Column,
  DataMap,
  _EditHandler,
  _ImeHandler,
  SelectionMode,
  CellRangeEventArgs,
  type CellEditEndingEventArgs,
  type FlexGrid as TFlexGrid,
} from '@mescius/wijmo.grid';
import type { ColumnFilter } from '@mescius/wijmo.grid.filter';
import { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { FlexGrid, type FlexGridProps } from '@mescius/wijmo.react.grid';
import { UndoStack, type UndoActionEventArgs } from '@mescius/wijmo.undo';
import {
  memo,
  type MutableRefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { CELL_CONTROL_TYPE } from '@foundation/constants';
import { t } from '@foundation/i18n';
import {
  type ComboParam,
  type FlexGridColumnConfig,
  type RawFlexGridColumnConfig,
} from '@foundation/models';
import { useQueryClient } from '@foundation/query-client';
import {
  buildLeafColumnDataMap,
  captureGridFilter,
  captureGridSort,
  CustomMergeManager,
  clampNegativeCellToZero,
  EditTracker,
  ensureTopLeftMergeManager,
  fillEmptyCellWithZero,
  findStaleComboCells,
  comboKeyOfColumn,
  comboLookupType,
  findStaleRowParamComboCells,
  GridAction,
  getGridExportName,
  insertComboId,
  installInsertPinConverter,
  isRowParamCombo,
  isTypingAllowed,
  isValueAllowed,
  GridUtils,
  mapRawColumnsToWijmoColumns,
  normalizeDynamicColumns,
  type NumberInputRule,
  parseComboFilterBindings,
  rebindFilterColumns,
  resolveRowComboCode,
  restoreGridFilter,
  restoreGridSort,
  revertRowChanges,
  safeString,
} from '@foundation/utils';
import { useTabBtnPermissions, useTabComboQueryResults } from '@shared/hooks';
import {
  DialogScopeContext,
  registerDirtyCheck,
  registerDirtyReset,
  scopeDirtyKey,
  tabDirtyKey,
  useDialogStore,
  useMenuId,
  useMessageStore,
  useTabid,
  useUIStore,
} from '@shared/stores';

// 컬럼 설정 팝업 — 표시/숨김·순서·폭·색 편집. barrel 순환을 피해 상대 경로 import.
import type { ColumnLayoutRow } from '../../molecules/columnLayoutList/ColumnLayoutList';
import { ColumnLayoutModal } from '../../templates/modals/column-layout-modal/ColumnLayoutModal';
import { toColumnLayoutSettings } from '../../templates/modals/column-layout-modal/columnLayoutModal.utils';

import { useDataGridUtils } from './dataGridUtils';
import { GRID_COMBO_SRC } from './gridComboSrc';
import {
  attachGridContextMenu,
  type GridContextMenuContext,
  type GridContextMenuItem,
} from './gridContextMenu';
import {
  applyGridLayout,
  fetchGridLayout,
  getCachedColumnWidths,
  saveColumnWidths,
  saveTitleSet,
  type ColumnWidthAutoSave,
  type GridLayoutKey,
  type GridLayoutRow,
  type TitleSetSaveRow,
} from './titleSetApi';
import { useRowParamCombos } from './useRowParamCombos';

const initialIndexRowHeaderWidth = 50;

// 그리드 셀 콤보 드롭다운에 한 번에 보이는 항목 수.
// wijmo 는 _EditHandler._createListBox 에서 maxHeight 를 `renderHeight * _LB_PAGE_SIZE(=4)` 로
// 고정한다. 아래 _createListBox 오버라이드에서 이 값으로 다시 늘린다.
const GRID_COMBO_DROPDOWN_ROWS = 8;
const WIJMO_DEFAULT_DROPDOWN_ROWS = 4;

/**
 * 그리드 셀 콤보 드롭다운의 휠 스크롤을 항목 단위로 바꾼다.
 *
 * Wijmo 는 _CellEditHandler._createListBox 에서 목록 높이를 `4 * row.renderHeight`(약 84px)로
 * 고정하는데, 브라우저 휠 한 칸은 약 100px 이라 한 번 굴리면 한 화면보다 더 내려간다. 그래서
 * 중간 항목이 화면에 한 번도 안 뜨고 건너뛰어진다 (2026-08-19 Sales Plan Model 콤보 9건 중
 * 5번째가 안 보임 — 목록에는 9건이 다 들어 있었다). CSS scroll-snap 으로는 못 고친다.
 * 스냅은 멈출 경계만 고를 뿐 한 화면 넘게 내려가는 것 자체를 막지 못한다.
 *
 * 한 번에 (보이는 항목 수 - 1) 만큼만 내려 최소 한 항목이 겹치게 한다.
 * 드롭다운 패널은 그리드 밖(body)에 생성되므로 document 에 1회만 건다.
 */
let gridListBoxWheelInstalled = false;
const installGridListBoxWheelStep = () => {
  if (gridListBoxWheelInstalled) return;
  gridListBoxWheelInstalled = true;
  document.addEventListener(
    'wheel',
    event => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      const box = target?.closest<HTMLElement>('.wj-grid-listbox') ?? null;
      if (!box) return;
      const item = box.querySelector('.wj-listbox-item');
      const step = item instanceof HTMLElement ? item.offsetHeight : 0;
      if (step <= 0) return;
      const visible = Math.max(1, Math.floor(box.clientHeight / step));
      event.preventDefault();
      box.scrollTop += Math.sign(event.deltaY) * step * Math.max(1, visible - 1);
    },
    { passive: false, capture: true }
  );
};

/**
 * imeEnabled 그리드의 wijmo 기본 동작 보정 3건.
 *
 * 0) 포커스 이동 - wijmo 는 셀 선택이 바뀌면 IME 입력칸으로 포커스를 100ms 뒤에(_updateImeFocusAsync) 옮긴다.
 *    그 사이(클릭·Enter 직후)에는 포커스가 셀에 있어 빠르게 친 첫 글자가 IME 를 못 타 영문으로 들어간다.
 *    즉시 한 번 옮기고, 원래의 지연 호출도 그대로 둔다(마우스 기본 동작이 포커스를 뺏는 경우의 안전망).
 *
 * 1) 편집 종료 - _cellEditEnded 는 편집이 끝나면 포커스를 그리드로 잠깐 옮겼다가 돌려놓는다. 셀 편집
 *    중에 그리드 밖 입력칸(조회조건 등)을 눌러 편집이 끝난 경우에도 그래서, 그 입력칸에 focus/blur 가
 *    여러 번 발생한다. 포커스가 이미 그리드 밖이면 IME 입력칸만 비우고 숨긴다.
 *
 * 2) 편집 시작 - 셀 선택 상태에서 한글로 편집을 시작하면 wijmo 가 활성 편집기를 셀 편집기에서 IME
 *    입력칸(_tbx)으로 바꾼다. 화면이 prepareCellForEdit 에서 셀 편집기에 건 input/compositionend
 *    리스너(숫자만 남기기, 자유입력 콤보 등)가 돌지 않으므로, 같은 값으로 셀 편집기에 이벤트를 이어 준다.
 *    커스텀 편집기(InputNumber/InputDate) 컬럼은 컨트롤이 스스로 처리하므로 제외한다.
 *
 * 필수: 생성자가 메서드 참조를 이벤트에 등록하므로 imeEnabled 를 켜기 **전에** 설치한다.
 */
let imeHandlerPatchInstalled = false;
const installImeHandlerPatch = () => {
  if (imeHandlerPatchInstalled) return;
  imeHandlerPatchInstalled = true;

  // eslint-disable-next-line @typescript-eslint/unbound-method -- 호출은 항상 .call(this) 로 한다
  const originalUpdateImeFocusAsync = _ImeHandler.prototype._updateImeFocusAsync;
  _ImeHandler.prototype._updateImeFocusAsync = function (this: _ImeHandler) {
    this._updateImeFocus();
    originalUpdateImeFocusAsync.call(this);
  };

  // eslint-disable-next-line @typescript-eslint/unbound-method -- 위와 같은 이유
  const originalCellEditEnded = _ImeHandler.prototype._cellEditEnded;
  _ImeHandler.prototype._cellEditEnded = function (this: _ImeHandler) {
    if (this._g.hostElement.contains(document.activeElement)) {
      originalCellEditEnded.call(this);
      return;
    }
    this._tbx.value = '';
    setCss(this._tbx, _ImeHandler._cssHidden);
  };

  // IME 입력칸 -> 이번 편집의 셀 편집기. 리스너는 IME 입력칸마다 한 번만 건다.
  const cellEditors = new WeakMap<HTMLInputElement, HTMLInputElement | null>();
  const bridgeToCellEditor = (grid: TFlexGrid, imeInput: HTMLInputElement) => {
    const forward = (event: Event) => {
      const cellEditor = cellEditors.get(imeInput);
      if (!cellEditor || (grid.activeEditor as HTMLElement | null) !== imeInput) return;
      const typed = imeInput.value;
      cellEditor.value = typed;
      cellEditor.dispatchEvent(
        event instanceof CompositionEvent
          ? new CompositionEvent(event.type, { data: event.data })
          : new InputEvent(event.type, { isComposing: (event as InputEvent).isComposing })
      );
      const cleaned = cellEditor.value;
      cellEditor.value = ''; // IME 입력칸 아래에 같은 글자가 겹쳐 보이지 않게 비워 둔다
      // 조합 중에 값을 바꾸면 조합이 취소된다 - 화면이 정리한 값은 조합이 끝난 뒤에만 반영한다.
      const isComposing = event instanceof InputEvent && event.isComposing;
      if (!isComposing && cleaned !== typed) imeInput.value = cleaned;
    };
    imeInput.addEventListener('input', forward);
    imeInput.addEventListener('compositionend', forward);
  };

  // eslint-disable-next-line @typescript-eslint/unbound-method -- 위와 같은 이유
  const originalCompositionStart = _ImeHandler.prototype._compositionstart;
  _ImeHandler.prototype._compositionstart = function (this: _ImeHandler, event: unknown) {
    const grid = this._g;
    if (grid.activeEditor) {
      originalCompositionStart.call(this, event);
      return;
    }
    if (!cellEditors.has(this._tbx)) bridgeToCellEditor(grid, this._tbx);
    cellEditors.set(this._tbx, null);
    const captureCellEditor = (sender: TFlexGrid, e: CellRangeEventArgs) => {
      if (!sender.columns[e.col]?.editor) cellEditors.set(this._tbx, sender.activeEditor);
    };
    grid.prepareCellForEdit.addHandler(captureCellEditor);
    try {
      originalCompositionStart.call(this, event);
    } finally {
      grid.prepareCellForEdit.removeHandler(captureCellEditor);
    }
  };
};

/**
 * 콤보 편집기 글자를 다 지우고 편집을 끝내면 셀을 빈 값으로 커밋한다.
 *
 * wijmo finishEditing 은 드롭다운이 열려 있으면 편집기 값이 선택 항목의 앞부분이면(indexOf == 0)
 * 그 항목을 다시 커밋하는데, 빈 문자열은 모든 항목의 앞부분이라 지워도 원래 값(Y/N 등)이 되살아난다.
 * 한 번 클릭으로 드롭다운이 열리므로(openComboDropDownOnClick) Delete 는 늘 이 경로를 탄다.
 * 커밋 전에 드롭다운과 선택값을 치워 wijmo 가 편집기 값('')을 그대로 쓰게 한다.
 * 제외: 목록 밖 값을 허용하는 DataMap(isEditable), 필수 컬럼(wijmo 도 빈 값 커밋을 막는다).
 */
const clearEmptiedComboSelection = (editHandler: _EditHandler) => {
  const handler = editHandler as unknown as {
    _edt: HTMLInputElement | null;
    _map?: { isEditable?: boolean } | null;
    _g: TFlexGrid;
    _rng: { row: number; col: number } | null;
    _lbx_SelectedValue: unknown;
    _removeListBox: () => void;
  };
  const editor = handler._edt;
  if (!editor || editor.value.trim() !== '' || !handler._map || handler._map.isEditable) return;
  const range = handler._rng;
  if (!range) return;
  const column = handler._g.columns[range.col];
  const row = handler._g.rows[range.row];
  if (!column || !row || column.getIsRequired(row)) return;
  editor.value = '';
  handler._removeListBox();
  handler._lbx_SelectedValue = null;
};

/**
 * 편집기 텍스트를 드롭다운 원본 표기로 되돌린다 (대소문자만 다를 때).
 * 방향키로 옮긴 선택이 있으면 그 값이 우선이고, 없으면 후보 목록에서 앞부분 일치로 찾는다.
 * 콤보가 아닌 컬럼은 _lbx/_list 가 없어 그대로 통과한다.
 */
const restoreCanonicalComboText = (editHandler: _EditHandler) => {
  const editor = editHandler._edt;
  const typed = editor?.value;
  if (!editor || !typed) return;
  // 목록 밖 값을 허용하는 DataMap(isEditable)은 친 그대로가 곧 입력값이라 되돌리지 않는다.
  if (editHandler._map?.isEditable) return;

  const selectedValue: unknown = editHandler._lbx?.selectedValue;
  const candidates = [
    ...(typeof selectedValue === 'string' ? [selectedValue] : []),
    ...((editHandler._list as unknown[] | null) ?? []),
  ];

  const lowerTyped = typed.toLowerCase();
  // 부분일치(contains) - 친 글자가 표기 중간에 있어도 그 항목으로 커밋한다(검색 규칙과 동일, LIKE '%an%').
  //   selectedValue(현재 드롭다운 선택 = 타이핑 중 wijmo 가 옮겨 둔 contains 항목)를 후보 맨 앞에 둬
  //   화면에 하이라이트된 바로 그 항목으로 되돌린다. 종전엔 startsWith(접두)라 중간매칭은 커밋이 안 됐다.
  const canonical = candidates.find(
    (candidate): candidate is string =>
      typeof candidate === 'string' && candidate.toLowerCase().includes(lowerTyped)
  );
  if (canonical && canonical !== typed) editor.value = canonical;
};

/**
 * 그리드 셀 콤보의 타이핑 검색을 대소문자 구분 없이 한다 (표기는 사용자가 친 그대로 유지).
 *
 * wijmo 는 DataMap.search 콜백이 없으면 _EditHandler._keypress 에서 먼저 대소문자를 구분해
 * 찾고(_findString(list, text, true)), 거기서 못 찾을 때만 caseSensitiveSearch(기본 false)를 보고
 * 무시 검색으로 되돌아간다. 그래서 "ACE KR" 과 "acer" 가 함께 있는 목록에서 `ace` 를 치면 구분
 * 검색이 먼저 "acer" 를 잡아버려 "ACE KR" 로는 영영 갈 수 없다 (2026-08-22 리포트).
 * grid.caseSensitiveSearch 로는 못 고친다 - 이미 false 이고, 그 값은 구분 검색이 실패한 뒤에만 쓰인다.
 *
 * 세 군데를 함께 손봐야 한 동작이 된다.
 *
 * 1) 후보 찾기 - DataMap.search. 지정되면 wijmo 가 후보를 그 콜백으로만 훑는 공식 훅이라, 여기에
 *    무시 비교를 걸어 목록 순서대로 첫 일치 항목을 고르게 한다. prototype 에 걸어 화면이 직접 만든
 *    DataMap 까지 한 번에 적용하고, 인스턴스에 search 를 지정한 DataMap 은 그 값이 우선한다.
 *    주의: useFilter=true 인 DataMap 은 wijmo 가 후보를 객체째 넘겨 text 가 "[object Object]" 로
 *    들어오므로(현재 코드베이스에는 없음) 그런 DataMap 에는 인스턴스 search 를 따로 지정해야 한다.
 *
 * 2) 표시 - wijmo 는 일치 항목을 찾으면 편집기 값을 원본 표기로 통째로 덮어쓴다(`t.value = _`).
 *    그래서 `ace` 를 쳐도 `ACE KR` 로 바뀌어 보인다. 사용자가 친 앞부분은 친 표기 그대로 두고
 *    자동완성으로 붙는 뒷부분만 원본 표기로 남긴다 (브라우저 주소창과 같은 방식).
 *
 * 3) 커밋 - wijmo 는 편집기 텍스트가 드롭다운 선택값과 **대소문자까지 같을 때만** 그 항목의 키를
 *    셀에 넣는다(_keydown Enter / finishEditing 의 `sv.indexOf(t.value) == 0` 가드).
 *    2) 로 표기를 남겨두면 이 가드가 깨져 값이 안 들어가므로, 커밋 직전에 편집기 텍스트만 원본
 *    표기로 되돌린다. Enter/Tab/포커스이동/다른 셀 클릭이 모두 finishEditing 을 지나므로 여기 한
 *    곳이면 충분하다 (Enter 는 그 전에 드롭다운을 닫아 _lbx 가 없어지므로 _list 로도 찾는다).
 */
/**
 * 한글 조합 중 마지막 음절에서 종성을 뗀 형태. 종성이 없으면 null.
 *
 * 조합 문자열은 "파워" 를 칠 때 파 -> 팡 -> 파우 -> 파워 로 흐른다. 가운데 "팡" 단계는 다음 음절의
 * 초성(ㅇ)이 종성으로 잠깐 붙은 상태라, 그대로 찾으면 후보가 없어 반응이 끊긴다. 그때 종성을 뗀
 * "파" 로 한 번 더 찾으면 매 타건마다 후보가 이어진다.
 */
const HANGUL_FIRST = 0xac00;
const HANGUL_LASTChar = 0xd7a3;
const JONGSEONG_COUNT = 28;
const withoutTrailingJongseong = (text: string): string | null => {
  if (!text) return null;
  const code = text.charCodeAt(text.length - 1);
  if (code < HANGUL_FIRST || code > HANGUL_LASTChar) return null;
  const jongseong = (code - HANGUL_FIRST) % JONGSEONG_COUNT;
  if (jongseong === 0) return null;
  return text.slice(0, -1) + String.fromCharCode(code - jongseong);
};

/**
 * 조합 중 자동완성 미리보기 - 편집기 값 대신 화면에 겹쳐 그린다.
 *
 * 영문은 wijmo 가 매 타건마다 편집기 값을 후보로 채우고 뒷부분을 선택 상태로 둔다(ace -> ace KR).
 * 한글은 그렇게 할 수 없다 - 조합 중에 editor.value / selectionRange 를 건드리면 조합이 취소되고
 * 눌린 키가 영문 raw 로 확정된다(2026-09-07 실측). 그래서 값은 그대로 두고, 친 글자 바로 뒤에
 * 붙을 부분만 같은 글꼴로 겹쳐 그려 같은 모양을 만든다.
 *
 * 후보가 친 글자로 시작할 때만 그린다 - 종성 fallback("팡" -> "파" 로 찾은 경우)은 화면 글자와
 * 이어 붙지 않아 어색해지므로 그 순간에는 감춘다(다음 타건에서 다시 뜬다).
 */
let composingPreviewEl: HTMLDivElement | null = null;
let composingMeasureEl: HTMLSpanElement | null = null;
const hideComposingPreview = () => {
  if (composingPreviewEl) composingPreviewEl.hidden = true;
};
const showComposingPreview = (editor: HTMLInputElement, typed: string, candidate: string) => {
  if (!candidate.toLowerCase().startsWith(typed.toLowerCase())) return hideComposingPreview();
  const rest = candidate.slice(typed.length);
  if (!rest) return hideComposingPreview();

  composingPreviewEl ??= document.body.appendChild(document.createElement('div'));
  composingPreviewEl.className = 'wj-composing-preview';
  // 폭 측정용 - 편집기와 같은 글꼴로 친 글자의 실제 폭을 잰다.
  composingMeasureEl ??= document.body.appendChild(document.createElement('span'));
  composingMeasureEl.style.cssText =
    'position:fixed;visibility:hidden;white-space:pre;top:-9999px;left:0';

  const style = globalThis.getComputedStyle(editor);
  composingMeasureEl.style.font = style.font;
  composingMeasureEl.textContent = typed;
  const typedWidth = composingMeasureEl.getBoundingClientRect().width;

  const box = editor.getBoundingClientRect();
  const left = box.left + parseFloat(style.paddingLeft || '0') + typedWidth - editor.scrollLeft;
  composingPreviewEl.style.font = style.font;
  composingPreviewEl.style.left = `${left}px`;
  composingPreviewEl.style.top = `${box.top + parseFloat(style.paddingTop || '0')}px`;
  composingPreviewEl.style.lineHeight = `${box.height - parseFloat(style.paddingTop || '0') - parseFloat(style.paddingBottom || '0')}px`;
  // 배경은 안쪽 span 이 갖는다 - 바깥 div 에 주면 line-height 만큼(셀 높이) 블록이 커진다.
  const restEl =
    composingPreviewEl.firstElementChild ??
    composingPreviewEl.appendChild(document.createElement('span'));
  restEl.textContent = rest;
  // 편집기 오른쪽 경계를 넘어가면 그 부분은 감춘다(셀 밖으로 삐져나오지 않게).
  composingPreviewEl.style.maxWidth = `${Math.max(0, box.right - left - 2)}px`;
  composingPreviewEl.style.overflow = 'hidden';
  composingPreviewEl.hidden = false;
};

/**
 * 조합 중(IME) 후보 미리보기 - 편집기 값은 건드리지 않고 드롭다운 선택만 옮긴다.
 *
 * 한글은 다음 음절이 시작돼야 조합이 끝나므로(compositionend), 확정만 기다리면 반응이 한 음절씩
 * 늦다("파" 를 쳐도 무반응, "파워" 에서야 반응). 조합 중에도 후보를 짚어 주려면 compositionupdate
 * 를 봐야 하는데, 그 시점에 editor.value / selectionRange 를 건드리면 조합이 취소되고 눌린 키가
 * 영문 raw 로 확정된다. 그래서 여기서는 목록 선택만 옮긴다 - 값 자동완성은 조합이 끝난 뒤
 * (compositionend -> _keypress) 원본 로직이 그대로 한다.
 *
 * 검색어를 editor.value 에서 읽으면 안 된다 - compositionupdate 는 입력칸 값이 갱신되기 **전**에
 * 오므로 한 타건 뒤처진 문자열을 보게 된다("중" 을 쳐도 "주" 로 찾아 실패). 조합 문자열은
 * CompositionEvent.data 가 가지고 있으므로, 조합 시작 시점의 앞부분 + data 로 만들어 넘긴다.
 */
const highlightComposingCandidate = (editHandler: _EditHandler, typed: string) => {
  const editor = editHandler._edt;
  const listBox = editHandler._lbx;
  const list = editHandler._list as unknown[] | null;
  // listBox 는 없을 수 있다(드롭다운 미개방) - 후보 목록(_list)만 있으면 미리보기는 가능하다.
  if (!editor || !list || list.length === 0 || !typed) return;

  const map = editHandler._map;
  const search = editHandler._mapSearch;
  const displayOf = (item: unknown): string => {
    const raw =
      map?.useFilter && item && typeof item === 'object'
        ? (item as Record<string, unknown>)[map.displayMemberPath]
        : item;
    if (typeof raw === 'string') return raw;
    return typeof raw === 'number' || typeof raw === 'boolean' ? String(raw) : '';
  };

  // 검색 규칙은 아래 자동완성(_keypress)과 같은 것을 쓴다 - 미리보기와 확정 결과가 갈리면 안 된다.
  const findIndexOf = (text: string) => {
    const lower = text.toLowerCase();
    return list.findIndex(item =>
      search ? search(displayOf(item), text) : displayOf(item).toLowerCase().includes(lower)
    );
  };

  let index = findIndexOf(typed);
  if (index < 0) {
    // "팡" 처럼 다음 음절 초성이 종성으로 붙은 단계 - 종성을 떼고 다시 찾는다.
    const partial = withoutTrailingJongseong(typed);
    if (partial) index = findIndexOf(partial);
  }
  if (index < 0) {
    hideComposingPreview();
    return;
  }
  // 드롭다운이 열려 있으면 목록 선택도 함께 옮긴다(열려 있을 때의 기존 동작).
  if (listBox) listBox.selectedIndex = index;
  showComposingPreview(editor, typed, displayOf(list[index]));
};

/**
 * 붙여넣기(Ctrl+V)로 콤보 입력창에 들어온 값의 contains 후보로 드롭다운 선택을 옮긴다.
 *
 * 붙여넣기는 keypress 가 아니라 input/paste 이벤트라 wijmo 타입어헤드도, 우리 _keypress override 도
 * 돌지 않는다 → 드롭다운이 열려 있어도 선택(하이라이트)이 일치 후보로 이동하지 않는다(2026-11-25 리포트).
 * 타이핑과 동일하게 _list 에서 contains 일치 후보를 찾아 _lbx.selectedIndex 를 옮긴다. 선택이 옮겨지면
 * 커밋(finishEditing -> restoreCanonicalComboText)도 _lbx.selectedValue 를 우선해 그 후보로 들어간다.
 * 검색 규칙은 타입어헤드(_keypress)·커밋과 같은 contains 를 쓴다(DataMap.search = includes).
 */
const moveComboSelectionToPastedMatch = (editHandler: _EditHandler) => {
  const editor = editHandler._edt;
  const listBox = editHandler._lbx;
  const list = editHandler._list as unknown[] | null;
  // 드롭다운이 닫혀 있으면(_lbx 없음) 옮길 선택이 없다 - 열린 상태에서의 붙여넣기만 대상.
  if (!editor || !listBox || !list || list.length === 0) return;
  const typed = editor.value;
  if (!typed) return;

  const map = editHandler._map;
  const search = editHandler._mapSearch;
  const displayOf = (item: unknown): string => {
    const raw =
      map?.useFilter && item && typeof item === 'object'
        ? (item as Record<string, unknown>)[map.displayMemberPath]
        : item;
    if (typeof raw === 'string') return raw;
    return typeof raw === 'number' || typeof raw === 'boolean' ? String(raw) : '';
  };

  const lower = typed.toLowerCase();
  const index = list.findIndex(item =>
    search ? search(displayOf(item), typed) : displayOf(item).toLowerCase().includes(lower)
  );
  if (index >= 0) listBox.selectedIndex = index;
};

let comboCaseInsensitiveSearchInstalled = false;
const installComboCaseInsensitiveSearch = () => {
  if (comboCaseInsensitiveSearchInstalled) return;
  comboCaseInsensitiveSearchInstalled = true;

  // 1) 후보 찾기 - 부분일치(contains). 친 글자가 표기의 **어디에** 있어도 후보로 잡는다(LIKE '%an%').
  //   종전엔 접두일치(startsWith, LIKE 'an%')였으나 전역 요구로 부분일치로 바꿨다(2026-11-24).
  //   주의: 비접두 매칭(친 글자가 중간에 있는 경우)은 아래 2) tail 자동완성/미리보기가 접두 전제라
  //   건너뛴다(라인 408·271 가드) - wijmo 가 일치 표기로 편집기를 통째로 덮어써 커밋은 정상 동작한다.
  DataMap.prototype.search = (
    text: string | null | undefined,
    searchText: string | null | undefined
  ) => (text ?? '').toLowerCase().includes((searchText ?? '').toLowerCase());

  // 2) 표시
  // 원본을 보관해 감싸는 것이므로 언바운드 참조가 맞다 - 호출은 항상 .call(this, ...) 로 한다.
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const originalKeypress = _EditHandler.prototype._keypress;
  _EditHandler.prototype._keypress = function (this: _EditHandler, event: KeyboardEvent) {
    const editor = this._edt;

    // 4) 한글(IME) 자동완성 - wijmo 는 compositionend 도 이 핸들러로 넘기지만(_compositionendHandler)
    //    CompositionEvent 에는 key 가 없다. 그러면 내부에서 문자코드를 32(공백)로 잡고
    //    `if (e.target == t && i) o += String.fromCharCode(i)` 로 **검색어 뒤에 공백을 붙인다**
    //    ("서" -> "서 "). 그래서 한글은 후보를 절대 못 찾는다(영문은 e.key 가 실제 문자라 정상).
    //    target 을 편집기가 아닌 값으로 바꿔 그 공백 추가 분기만 건너뛰게 한다 - 검색어는
    //    "커서 앞 텍스트"(= 방금 조합이 끝난 글자까지) 그대로가 되어 영문과 같은 규칙으로 찾는다.
    //    아래 2) 표기 보정은 event.key 가 없어 자연히 건너뛴다(한글은 대소문자 개념이 없다).
    if (typeof CompositionEvent !== 'undefined' && event instanceof CompositionEvent) {
      const forwarded = {
        code: '',
        key: undefined,
        target: null,
        preventDefault: () => event.preventDefault(),
      } as unknown as KeyboardEvent;
      originalKeypress.call(this, forwarded);
      return;
    }

    // wijmo 가 검색어로 쓰는 값과 같은 계산 - 커서 앞 텍스트 + 방금 친 문자.
    //   셀 선택 상태에서 바로 타이핑해 편집이 시작된 첫 글자는 이벤트 대상이 편집기가 아니고
    //   그 글자가 이미 편집기 값에 들어 있다(_KeyboardHandler._keypress). 그때는 붙이지 않는다.
    const typed =
      editor && event.key?.length === 1
        ? editor.value.slice(0, editor.selectionStart ?? editor.value.length) +
          (event.target === editor ? event.key : '')
        : null;

    const beforeKeypress = editor?.value ?? null;
    originalKeypress.call(this, event);

    // wijmo 가 자동완성으로 편집기 값을 덮어쓴 경우에만 손댄다. 일치 항목이 없으면 값이 그대로라
    // (문자는 그 뒤 브라우저가 넣는다) 여기서 걸러지고, 일반 텍스트 컬럼도 같은 이유로 안 걸린다.
    if (typed === null || !editor || editor.value === beforeKeypress) return;
    const completed = editor.value;
    if (completed.startsWith(typed)) return; // 표기가 이미 같으면(=구분 일치) 손대지 않는다
    if (!completed.toLowerCase().startsWith(typed.toLowerCase())) {
      // contains(비접두) 매칭 - wijmo 는 일치 표기로 편집기를 통째로 덮어쓰고 커서를 친 글자 길이
      //   뒤부터 선택상태로 둔다. 친 글자가 접두가 아니면 그 덮어쓴 값을 두는 순간 다음 타건이
      //   선택영역을 덮어 입력이 깨진다("b"->"300MS BME SBS1", 이어서 "io"->"3io"). 친 글자만 남기고
      //   커서를 끝에 둬 계속 입력되게 한다. 드롭다운 선택은 wijmo 가 이미 contains 항목으로 옮겨 뒀고,
      //   커밋은 finishEditing->restoreCanonicalComboText(contains)가 전체 표기로 되돌려 값을 넣는다.
      editor.value = typed;
      editor.setSelectionRange(typed.length, typed.length);
      return;
    }

    editor.value = typed + completed.slice(typed.length);
    editor.setSelectionRange(typed.length, editor.value.length);
  };

  // 4-1) 조합 중 후보 미리보기 - 편집기가 만들어질 때 compositionupdate 를 한 번만 건다.
  //   편집기 DOM 은 재사용되기도 하므로 중복 등록을 요소 표식으로 막고, 이벤트 시점의 핸들러는
  //   요소에 심어 둔 최신 참조로 읽는다(편집기가 다른 그리드/컬럼에 재사용되는 경우 대비).
  const BOUND = '__nscmComposingBound';
  const HANDLER = '__nscmEditHandler';
  const PREFIX = '__nscmComposingPrefix';
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const originalStartEditing = _EditHandler.prototype.startEditing;
  _EditHandler.prototype.startEditing = function (
    this: _EditHandler,
    fullEdit?: boolean,
    r?: number,
    c?: number | string,
    focus?: boolean,
    evt?: unknown
  ) {
    const started = originalStartEditing.call(this, fullEdit, r, c, focus, evt);
    const editor = this._edt as (HTMLInputElement & Record<string, unknown>) | null;
    if (editor) {
      editor[HANDLER] = this;
      if (!editor[BOUND]) {
        editor[BOUND] = true;
        // 조합이 시작될 때의 '조합 구간 앞 텍스트'. 조합 문자열은 이 뒤에 붙는다.
        editor.addEventListener('compositionstart', () => {
          editor[PREFIX] = editor.value.slice(0, editor.selectionStart ?? 0);
        });
        editor.addEventListener('compositionupdate', event => {
          const handler = editor[HANDLER] as _EditHandler | undefined;
          if (!handler) return;
          const prefix = typeof editor[PREFIX] === 'string' ? editor[PREFIX] : '';
          highlightComposingCandidate(handler, prefix + (event.data ?? ''));
        });
        // 조합이 끝나거나 편집기를 벗어나면 미리보기를 닫는다. 조합 종료 시점에는 wijmo 가
        //   편집기 값을 후보로 자동완성하므로 미리보기를 계속 띄울 이유가 없다.
        editor.addEventListener('compositionend', () => hideComposingPreview());
        editor.addEventListener('blur', () => hideComposingPreview());
        editor.addEventListener('keydown', keyEvent => {
          // Esc / Enter / Tab 로 편집을 끝내는 경우도 즉시 닫는다.
          if (['Escape', 'Enter', 'Tab'].includes(keyEvent.key)) hideComposingPreview();
        });
        // 붙여넣기(Ctrl+V)는 keypress 를 발생시키지 않아 wijmo 타입어헤드도, 우리 _keypress override 도
        //   안 돌아 드롭다운 선택이 일치 후보로 안 옮겨지던 것을 보완한다(moveComboSelectionToPastedMatch).
        //   paste 이벤트로 잡는다 - input+inputType 은 wijmo 가 값을 프로그램적으로 넣으면 안 뜰 수 있다.
        //   paste 시점엔 아직 값이 안 들어와 있어(기본동작·wijmo 처리 전), 반영 뒤 다음 틱에 옮긴다.
        editor.addEventListener('paste', () => {
          const handler = editor[HANDLER] as _EditHandler | undefined;
          if (!handler) return;
          globalThis.setTimeout(() => moveComboSelectionToPastedMatch(handler), 0);
        });
      }
    }
    return started;
  };

  // 4-2) 드롭다운 열림 시 선택 하이라이트 보정 - 편집기 텍스트가 대소문자만 달라도 해당 항목을 선택.
  //   wijmo _createListBox 는 현재 편집기 값을 표시목록에서 isEqualValue(대소문자 구분, 9862)로 찾아
  //   selectedIndex 를 잡는다. "acer" 값인데 "ACER" 를 친 채로 열면 "ACER"!="acer" 로 못 찾아
  //   selectedValue=null 이 되어 파란 포커스가 비어 버린다(2026-10-12 리포트). 생성 직후 미선택이면
  //   대소문자 무시 '정확 일치'로만 다시 찾아 하이라이트한다 - 커밋/중복판정(isEqualValue)은 안 건드려
  //   부작용이 없고, prefix 가 아닌 정확 일치라 "acer" 를 "acer(개발)" 로 잘못 집지 않는다.
  const originalCreateListBox = (
    _EditHandler.prototype as unknown as {
      _createListBox: (this: _EditHandler) => unknown;
    }
  )._createListBox;
  (
    _EditHandler.prototype as unknown as {
      _createListBox: (this: _EditHandler) => unknown;
    }
  )._createListBox = function (this: _EditHandler) {
    const listBox = originalCreateListBox.call(this) as {
      selectedIndex: number;
      itemsSource?: unknown[];
      maxHeight?: number | null;
      hostElement?: HTMLElement;
    };
    // 드롭다운에 보이는 항목 수를 기본 4줄에서 GRID_COMBO_DROPDOWN_ROWS 줄로 늘린다.
    //   wijmo 가 maxHeight = renderHeight * 4 로 잡아 두므로, 한 줄 높이(현재 maxHeight / 4)를
    //   되살려 원하는 줄수만큼 다시 곱한다. maxHeight setter 가 hostElement.style.maxHeight 를
    //   갱신한다(값이 없으면=콤보 아님 건너뜀).
    if (listBox && typeof listBox.maxHeight === 'number' && listBox.maxHeight > 0) {
      const rowHeight = listBox.maxHeight / WIJMO_DEFAULT_DROPDOWN_ROWS;
      listBox.maxHeight = rowHeight * GRID_COMBO_DROPDOWN_ROWS;
    }
    // 세로 병합 셀은 드롭다운을 병합 블록 맨 아래가 아니라 콤보 버튼 바로 밑에 붙인다.
    //   wijmo 는 셀 요소(병합 블록 전체) 아래로 띄워, 블록이 길면 버튼과 목록이 멀리 떨어진다.
    //   폭·왼쪽은 셀 기준 그대로 두고 세로 기준만 버튼으로 바꾼다. 병합이 아닌 셀은 종전과 같다.
    //   기준 = 버튼 안 삼각형(.wj-glyph-down)의 세로 중심 ± 행 높이 반. 버튼 상자 자체는 셀(flex)에서 병합 블록
    //   높이 전체로 늘어날 수 있어 그 아래 = 블록 맨 아래가 된다 (앱에서 수정 후에도 블록 아래로 뜬 원인, 2026-12-17).
    const editRange = this._rng as CellRange | null;
    if (listBox?.hostElement && editRange && editRange.rowSpan > 1) {
      const cell = this._g.cells.getCellElement(editRange.row, editRange.col);
      const glyph =
        cell?.querySelector('.wj-elem-dropdown .wj-glyph-down') ??
        cell?.querySelector('.wj-elem-dropdown');
      if (cell && glyph) {
        const cellRect = cell.getBoundingClientRect();
        const glyphRect = glyph.getBoundingClientRect();
        const rowHeight = this._g.rows.defaultSize;
        const top = glyphRect.top + glyphRect.height / 2 - rowHeight / 2;
        _updatePopupPosition(
          listBox.hostElement,
          new Rect(cellRect.left, top, cellRect.width, rowHeight),
          PopupPosition.BelowLeft
        );
      }
    }
    if (listBox && listBox.selectedIndex < 0 && Array.isArray(listBox.itemsSource)) {
      const typed = this._edt?.value;
      if (typed) {
        const map = this._map;
        const displayOf = (item: unknown): string => {
          const raw =
            map?.useFilter && item && typeof item === 'object'
              ? (item as Record<string, unknown>)[map.displayMemberPath]
              : item;
          return typeof raw === 'string'
            ? raw
            : typeof raw === 'number' || typeof raw === 'boolean'
              ? String(raw)
              : '';
        };
        const lowerTyped = typed.toLowerCase();
        const index = listBox.itemsSource.findIndex(
          item => displayOf(item).toLowerCase() === lowerTyped
        );
        if (index >= 0) listBox.selectedIndex = index;
      }
    }
    return listBox;
  };

  // 3) 커밋
  // eslint-disable-next-line @typescript-eslint/unbound-method -- 위 2) 와 같은 이유
  const originalFinishEditing = _EditHandler.prototype.finishEditing;
  _EditHandler.prototype.finishEditing = function (this: _EditHandler, cancel?: boolean) {
    if (!cancel) {
      clearEmptiedComboSelection(this);
      restoreCanonicalComboText(this);
    }
    return originalFinishEditing.call(this, cancel);
  };
};

/**
 * 콤보(dataMap) 셀은 한 번 클릭으로 바로 편집에 들어가 드롭다운을 연다(사용자 지시 2026-11-19).
 *
 * wijmo 기본은 첫 클릭 = 셀 선택, 재클릭/더블클릭/F2 = 편집 진입이고 목록은 그 뒤 삼각형을 눌러야
 * 열려 콤보 하나 고르는 데 클릭이 2~3번 들었다. 클릭(mouseup 뒤)에 걸어 wijmo 의 mousedown 선택
 * 처리가 끝난 다음 동작한다.
 *
 * 편집 가능 판정은 따로 하지 않는다 — startEditing 이 beginningEdit(setEditableColumns 의
 * isEditableCell·MODAL 가드, 화면별 핸들러)을 거쳐 막히면 false 를 돌려주므로 그때는 아무것도 안 한다.
 *
 * 제외: 왼쪽 버튼이 아닌 클릭, 수식키 클릭(Ctrl/Shift 범위 선택), 드래그로 범위가 잡힌 경우,
 *   드롭다운 버튼 자체 클릭(wijmo 가 직접 연다), 이미 목록이 열린 상태(토글이라 다시 부르면 닫힌다).
 */
const openComboDropDownOnClick = (grid: TFlexGrid, event: MouseEvent) => {
  if (event.button !== 0 || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey)
    return;
  if (grid.isReadOnly) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('.wj-elem-dropdown')) return;

  const hit = grid.hitTest(event);
  if (hit.cellType !== CellType.Cell || hit.row < 0 || hit.col < 0) return;
  if (!grid.columns[hit.col]?.dataMap) return;

  const selection = grid.selection;
  if (!selection.isSingleCell || selection.row !== hit.row || selection.col !== hit.col) return;

  const editRange = grid.editRange;
  const isEditingThisCell = !!editRange && editRange.row === hit.row && editRange.col === hit.col;
  if (isEditingThisCell) {
    if (grid._edtHdl._lbx) return;
  } else if (!grid.startEditing(true, hit.row, hit.col)) {
    return;
  }
  grid.toggleDropDownList();
};

interface DataGridProps<T extends WijmoRowItem = WijmoRowItem> extends FlexGridProps {
  gridFilterRef?: MutableRefObject<FlexGridFilter | undefined>;
  gridRef?: MutableRefObject<TFlexGrid | undefined>;
  editTrackerRef?: MutableRefObject<EditTracker<T> | undefined>;
  /**
   * 셀 편집 Undo/Redo(Ctrl+Z / Ctrl+Y) — AS-IS Spread UndoManager 대응(입력상태 되돌리기). **기본 활성(전역)**.
   * wijmo UndoStack 이 FlexGrid 셀 편집을 기록하고 Ctrl+Z/Y 를 처리한다. 정렬/리사이즈/행추가·삭제는
   * 스택에서 제외하고 **셀 편집만** 되돌린다(NSCM 은 행 CRUD 를 수동 관리하므로 wijmo 의 trackChanges
   * 기반 행 undo 와 맞지 않는다). undo/redo 직후 EditTracker 로 CRUD_TYPE 를 재평가해 저장 정합을 맞춘다.
   * 특정 그리드에서 끄려면 `enableUndo={false}`(스택 미생성 → 종전과 100% 동일).
   */
  enableUndo?: boolean;
  /**
   * undo/redo 시 되돌린 셀의 cellEditEnded 를 재발화할지(기본 false — opt-in). 한 편집이 다른 셀을 함께
   * set 하는 **cascade(연동 편집) 그리드**에서, wijmo undo 가 직접 친 셀만 되돌리는 한계를 화면 자신의
   * 연동 로직을 재실행시켜 연동 셀까지 되돌려 메운다.
   *
   * **결정적(집계형) cascade 화면에만 켠다** — 예: DMF0003 MktFcst(W→D/M 집계는 되돌린 값으로 재계산하면
   * 원래대로 복원됨). **파괴적 cascade 화면에는 켜지 말 것** — 예: SCP0007 BOD(FROM 변경이 TO 를 ''로 지움)
   * 처럼 forward 연동이 "의존 셀 clear/재산정" 이면, undo 때 재발화가 원래 값 복원이 아니라 다시 지워 버려
   * 오히려 깨진다. 그런 화면은 끈 채로 둬 직접 친 셀만 되돌린다.
   */
  reapplyEditOnUndo?: boolean;
  itemsSource?: T[];
  staticColumns?: RawFlexGridColumnConfig[];
  dynamicColumns?: FlexGridColumnConfig[];
  useSummaryTooltip?: boolean;
  useCellTooptip?: boolean;
  useCheckbox?: boolean;
  useResultColumns?: boolean;
  useAggregationRow?: boolean;
  aggregationRowPlacement?: 'above' | 'below';
  /**
   * 편집 종료 시 비어 있는 셀을 '0' 으로 채울 컬럼 판정 (AS-IS spdMain_Changed L1295~1302 파리티).
   * binding 을 받아 true 면 채운다. 미지정이면 아무 동작 없음(기본).
   *
   * 화면이 직접 cellEditEnded 에 붙이지 말 것 — 이 처리는 **EditTracker 뒤에** 실행되어야 하고,
   * 화면 핸들러는 mount 후 등록이라 순서가 어긋나면 원복해도 수정상태(M)가 안 풀린다.
   * 그 순서 보장이 이 prop 의 존재 이유다 (foundation fillEmptyCellWithZero 주석 참고).
   */
  emptyCellAsZero?: (binding: string) => boolean;
  /**
   * 편집 종료 시 음수가 들어온 셀을 '0' 으로 보정할 컬럼 판정 (AS-IS Dsdm_Changed L1186~1193 파리티).
   * binding 을 받아 true 면 보정한다. 미지정이면 아무 동작 없음(기본).
   *
   * emptyCellAsZero 와 같은 이유로 화면에서 직접 cellEditEnded 에 붙이지 말 것 — EditTracker 뒤에
   * 실행돼야 원복 시 수정상태(M)가 바르게 풀린다 (foundation clampNegativeCellToZero 주석 참고).
   * 입력 자체를 막는 positiveOnly numberRule 과 다르다 — 이건 타이핑은 허용하고 커밋 시 교정한다.
   */
  negativeCellAsZero?: (binding: string) => boolean;
  /**
   * 정적 컬럼(admin 메타)의 숫자 입력 제한. 키는 컬럼 binding(colNm).
   * 메타에 없는 화면 선언이라 admin 이 관리하는 속성을 덮어쓰지 않는다. 동적 컬럼은 FlexGridColumnConfig 의
   * positiveOnly/integerOnly/decimalPlaces 로 직접 준다.
   *
   * 렌더마다 새 객체를 만들지 말고 모듈 상수로 넘긴다(ref 로 읽어 재등록은 없지만 불필요한 재렌더를 피한다).
   */
  numberRules?: Record<string, NumberInputRule>;
  /**
   * 자동 콤보(cellCtrlObjTpCd=COMBO)의 SQL 바인드 파라미터(@mnuId / @divisionId 등) 해소용 공통 파라미터.
   * comboId 와 함께 admin/combo 로 전달되어 @키 치환에 사용됨.
   * ⚠ BE makeComboQuery 는 raw 치환이므로 **문자열 리터럴 값은 작은따옴표로 감싸 전달**해야 함
   *   (예: { mnuId: "'DMF0048'" } → PROGRAM_ID = 'DMF0048'). BE resolveComboBoxDataMaps 와 동일 규약.
   * 미지정 시 기존 동작(파라미터 없는 콤보만 정상) — 회귀 0. 미사용 콤보는 여분 파라미터를 무시(무해).
   */
  comboParams?: Record<string, string>;
  /**
   * 그리드 시트명(admin SHEET_NAME). 지정 시 이 그리드의 셀 콤보 요청(자동 콤보 + 행파라미터 콤보)에
   * sheetName 이 함께 실려 콤보 SQL 의 @sheetName(SHEET_NAME 스코프)을 해소한다.
   * 화면 스코프 mnuId(콤보 훅이 자동 주입)와 짝이다 — mnuId 는 화면당 하나라 자동이지만, 시트는
   * 화면 안에 여럿이라 그 콤보가 속한 그리드가 값을 넘겨야 한다.
   * 미지정 시 layoutKey.sheetName 을 승계하며, 둘 다 없으면 sheetName 미전송(종전 동작, 회귀 0).
   */
  sheetName?: string;
  /**
   * 다단(2단/3단) 헤더 행 높이(px). 미지정(default)이면 Wijmo 기본 동작 — 기존 화면 무영향(회귀 0).
   * 지정 시 columnHeaders 의 모든 헤더 row 를 이 높이로 강제(예: 3단 헤더 총높이 48px → 16 전달).
   * 화면 useEffect/CSS 로는 wrapper 의 columnGroups 재적용에 덮여 무효 → wrapper-level 적용만 유효.
   */
  headerRowHeight?: number;
  /**
   * 미저장 변경(dirty) 집계에서 이 그리드를 제외한다.
   * 조회 전용인데도 코드가 CRUD_TYPE 를 임의로 세팅하는 등 오탐이 나는 그리드에만 사용.
   * (편집 불가 그리드는 CRUD_TYPE 이 생기지 않아 원칙적으로 지정할 필요가 없다.)
   */
  excludeFromDirtyCheck?: boolean;
  /**
   * 수정상태(CRUD) 표시용 rowHeader status 컬럼을 숨긴다(기본 false).
   * 저장이 없어 수정상태 표시가 무의미한데도 셀 편집(콤보 선택 등)이 필요해
   *   isReadOnly 로 만들 수 없는 그리드에만 사용(SCP0134 Plan Management).
   */
  hideStatusColumn?: boolean;
  /**
   * SAVE 권한 연동 — SAVE 권한이 없으면 그리드를 읽기전용으로 강제한다(AS-IS MODIFY 파리티).
   * 셀 편집 차단은 공용 dataGridUtils 가 grid.isReadOnly 하나로 수렴해 두어 isReadOnly 만 올리면 전 셀이 잠긴다.
   * 버튼 노출(툴바 SAVE/INSERT)은 종전 메뉴 단위 hasButton 유지 — 이 기능은 그리드 편집가부만 다룬다.
   * 실제 저장은 BE(PR_CHECK_MNU_BTN_AUTH)가 시트 단위로 최종 차단하므로 이건 UX 정합이다.
   *
   * 기본(미지정): menuId 를 MenuIdContext(useMenuId)에서 자동으로 읽어 **메뉴 단위**로 판정한다 —
   *   화면 수정 없이 전 그리드 자동 적용. 잠금 조건은 "메뉴에 SAVE 가 정의돼 있는데(saveDefined,
   *   mnuBtnDefs) 이 사용자에겐 없음". SAVE 정의가 아예 없는 화면(EXECUTE 저장 등)은 자동으로 빠진다.
   * - { sheetName } : 한 메뉴 안에서 시트별 SAVE 가 갈릴 때 **시트 단위**로 정밀 판정(menuId 생략 시 context).
   * - false : 이 그리드만 자동 잠금에서 제외(opt-out).
   *
   * sheetName 은 버튼 SHT_NM(=저장 라우팅 SHEETS 값)과 동일해야 하며 대소문자를 구분한다
   *   — 콤보용 sheetName prop(admin SHEET_NAME)과 값 공간이 다를 수 있어 자동 승계하지 않는다.
   */
  saveAuth?: { menuId?: string; sheetName?: string } | false;
  /** 공통 컨텍스트(우클릭) 메뉴 사용 여부 (기본 true) */
  useContextMenu?: boolean;
  /**
   * 그리드 레이아웃 개인화(컬럼 표시/순서/폭) 활성화 키 — GSCM TitleSet 승계(opt-in).
   * 지정 시: 진입할 때 저장된 레이아웃 자동 적용 + 컨텍스트 메뉴에 Save/Load/Reset Layout 항목.
   * ⚠️ sheetName 은 admin SHEET_NAME(컬럼 메타 조회 sheetNm 과 동일 값).
   * ⚠️ titleSet 을 자체 구현한 화면(sales-future-price 등)은 지정하지 말 것 — 이중 적용된다.
   */
  layoutKey?: GridLayoutKey;
  /**
   * 헤더 경계 드래그로 바꾼 정적 컬럼 폭을 개인화(titleSet)에 자동 저장한다(opt-in).
   * 키는 화면 ColumnLayoutModal 저장 키와 같아야 한다. 표시/순서/색은 저장본을 유지하고 폭만 바꾼다.
   */
  columnWidthAutoSave?: ColumnWidthAutoSave;
  /** 컨텍스트 메뉴 하단에 붙는 화면 전용 항목. 배열이면 항상 노출, 함수면 우클릭 지점 context 로
   *   셀 조건부(예: 특정 measure 행에서만) 반환. */
  contextMenuItems?:
    | GridContextMenuItem[]
    | ((context: GridContextMenuContext) => GridContextMenuItem[] | undefined);
  /** 컨텍스트 메뉴 Export 파일명 (SubTitle 의 excelFileName 과 동일 용도, 기본 'Excel File') */
  excelFileName?: string;
  /**
   * @deprecated
   * Wijmo 'Initialized' property is hard to handle rendering of component with other states or properties.
   * Add and remove handler with useEffect to set handler for wijmo component.
   */
  initialized?: (grid: TFlexGrid) => void;
  dblClick?: (mouseEvent: MouseEvent) => void;
  click?: (mouseEvent: MouseEvent) => void;
  gotFocus?: (sender: Control, args: EventArgs) => void;
}

// 빈 기본값은 모듈 상수로 둔다 — 파라미터 기본값(`= []` / `= {}`)은 렌더마다 새 참조라
//   아래 normalizedDynamicColumns -> columnGroups memo 가 매 렌더 깨진다. 그러면 Wijmo 가 렌더마다
//   컬럼을 통째로 재생성하고 그때 col.dataMap 이 지워져, 콤보 셀이 드롭다운 대신 텍스트박스로
//   떨어진다 (2026-09-02 DMF0004 Sold-To Customer 리포트).
//   columnGroups 참조 안정이 콤보 dataMap 을 구조에서 분리한 설계의 전제다 — 그 전제를 여기서 지킨다.
const EMPTY_DYNAMIC_COLUMNS: FlexGridColumnConfig[] = [];
const EMPTY_COMBO_PARAMS: Record<string, string> = {};
// staticColumns 도 같은 이유로 모듈 상수 — 파라미터 기본값 `= []` 는 렌더마다 새 참조라,
//   staticColumns 를 생략한 동적전용 그리드(dynamicColumns 만 쓰는 저장 팝업 등)에서
//   `useEffect(() => setHiddenColumns(new Set()), [staticColumns])` 가 매 렌더 재실행 →
//   setHiddenColumns 가 매번 새 Set 을 넣어 무한 setState 루프("Maximum update depth exceeded")가
//   돈다. 콤보 dataMap 사후 주입도 이 재렌더 폭풍에 묻혀 드롭다운이 텍스트박스로 떨어진다
//   (2026-10-22 SSP0060 Shipment Request 팝업 Change Reason 콤보 실사고).
const EMPTY_STATIC_COLUMNS: RawFlexGridColumnConfig[] = [];

// 전역 단일 선택요약 바 — 모든 DataGrid 가 공유하는 하나의 요소(body 에 1개)로, 전체 화면 오른쪽 하단에
//   고정 표시한다. 각 그리드는 선택 시 이 바를 "점유"(owner)해 자기 요약을 띄우고, 자기 선택이 비면
//   자기가 owner 일 때만 숨긴다 — 그래서 여러 그리드가 있어도 "마지막에 선택한 그리드 하나만" 보인다.
//   (AS-IS 상태바 파리티. 그리드별 하단 바 대신 전역 1개라 각 그리드 레이아웃을 건드리지 않는다.)
let globalSummaryBarEl: HTMLDivElement | null = null;
let globalSummaryOwner: unknown = null;
const getGlobalSummaryBar = (): HTMLDivElement | null => {
  if (typeof document === 'undefined') return null;
  if (!globalSummaryBarEl) {
    globalSummaryBarEl = document.createElement('div');
    globalSummaryBarEl.className = 'grid-selection-summary-bar';
    globalSummaryBarEl.style.display = 'none';
    document.body.appendChild(globalSummaryBarEl);
  }
  return globalSummaryBarEl;
};
const setGlobalSummary = (owner: unknown, html: string): void => {
  const bar = getGlobalSummaryBar();
  if (!bar) return;
  if (html) {
    bar.innerHTML = html;
    bar.style.display = 'flex';
    globalSummaryOwner = owner;
  } else if (globalSummaryOwner === owner) {
    bar.innerHTML = '';
    bar.style.display = 'none';
    globalSummaryOwner = null;
  }
};
const clearGlobalSummaryIfOwner = (owner: unknown): void => {
  if (globalSummaryOwner === owner) setGlobalSummary(owner, '');
};

// 엑셀 내보내기는 동기 변환이 메인스레드를 수 초 막을 수 있다. 클릭 즉시 진행바를 켜고 한 프레임
//   양보해 실제로 그려진 뒤 작업을 시작한다 — 안 그러면 바가 뜨기도 전에 화면이 멈춘 듯 보인다.
//   진행바는 MDIContainer GlobalProgressBar(useUIStore.progress>0)가 그린다.
const runGridExport = async (exec: () => Promise<void>): Promise<void> => {
  const setProgress = useUIStore.getState().setProgress;
  setProgress(1);
  await new Promise<void>(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
  try {
    await exec();
  } finally {
    setProgress(100); // store 는 100 을 받으면 0 으로 리셋 → 진행바 숨김
  }
};

const DataGridComp = <T extends WijmoRowItem = WijmoRowItem>({
  gridFilterRef,
  gridRef,
  editTrackerRef,
  enableUndo = true,
  reapplyEditOnUndo = false,
  itemsSource = [],
  staticColumns = EMPTY_STATIC_COLUMNS,
  dynamicColumns = EMPTY_DYNAMIC_COLUMNS,
  useSummaryTooltip = true,
  useCellTooptip = true,
  useCheckbox = false,
  useResultColumns = false,
  useAggregationRow = false,
  aggregationRowPlacement = 'below',
  emptyCellAsZero,
  negativeCellAsZero,
  numberRules,
  excludeFromDirtyCheck = false,
  hideStatusColumn = false,
  saveAuth,
  isReadOnly,
  useContextMenu = true,
  contextMenuItems,
  excelFileName,
  layoutKey,
  columnWidthAutoSave,
  comboParams = EMPTY_COMBO_PARAMS,
  sheetName,
  allowMerging = AllowMerging.ColumnHeaders,
  selectionMode = SelectionMode.MultiRange,
  initialized,
  headerRowHeight,
  dblClick,
  click,
  // MergeManager 는 Wijmo 가 그리드 생성 시 deep-copy 하는 prop 경로(copy)로 넘기면 안 된다 —
  //   서브클래스의 own 속성(예: DivisionNameMergeManager.binding)을 기본 MergeManager 에 복사하려다
  //   "Unknown property binding" assertion 으로 그리드가 아예 안 뜬다(SCP0015 실사고). prop 에서 빼내
  //   initialized 핸들러에서 grid.mergeManager 로 직접 할당한다(아래).
  mergeManager,
  ...gridProps
}: DataGridProps<T>) => {
  const dblClickRef = useRef(dblClick);
  const clickRef = useRef(click);
  dblClickRef.current = dblClick;
  clickRef.current = click;
  // 컨텍스트 메뉴가 이벤트 시점에 참조할 최신값 (initialized 1회 closure 보완)
  const contextMenuItemsRef = useRef(contextMenuItems);
  contextMenuItemsRef.current = contextMenuItems;
  const excelFileNameRef = useRef(excelFileName);
  excelFileNameRef.current = excelFileName;
  const detachContextMenuRef = useRef<() => void>();
  // headerRowHeight 는 매 렌더 변경 가능 → ref 로 최신값 유지 (handleInitialized 1회 closure 보완).
  const headerRowHeightRef = useRef(headerRowHeight);
  headerRowHeightRef.current = headerRowHeight;
  const emptyCellAsZeroRef = useRef(emptyCellAsZero);
  emptyCellAsZeroRef.current = emptyCellAsZero;
  const negativeCellAsZeroRef = useRef(negativeCellAsZero);
  negativeCellAsZeroRef.current = negativeCellAsZero;
  const numberRulesRef = useRef(numberRules);
  numberRulesRef.current = numberRules;

  // 정렬 사용 여부 — 화면이 allowSorting 을 false/None 으로 주면 정렬 자체를 막는다.
  // wijmo 기본 정렬은 handleInitialized 에서 항상 None 이고 실제 정렬은 공용 헤더 클릭
  // 핸들러(setSortableColumnHeaderClick)가 담당하므로, 그 등록 여부가 곧 정렬 가능 여부다.
  // 주의: 컬럼 객체의 allowSorting 은 화면이 아니라 사용자가 F3 로 켜는 정렬 스위치라 여기 판정에 쓰지 않는다.
  //   정적 컬럼은 toLeafColumn 이 allowSorting:false 로 만들어 주므로 F3 전에는 꺼진 상태로 시작한다.
  const sortingEnabled =
    gridProps.allowSorting !== false && gridProps.allowSorting !== AllowSorting.None;

  // SAVE 권한 연동 — SAVE 권한이 없으면 그리드를 읽기전용으로 강제한다(AS-IS MODIFY 파리티).
  //   기본은 MenuIdContext(useMenuId)에서 menuId 를 자동으로 읽어 전 그리드에 메뉴 단위로 적용하고,
  //   saveAuth={{sheetName}} 면 시트 단위 정밀 판정, saveAuth={false} 면 opt-out.
  //   queryKey(['menu-auth', menuId])를 useTabBtnPermissions 와 공유하므로 화면이 이미 부른 경우
  //   추가 네트워크 호출 없이 react-query 캐시를 재사용한다.
  const contextMenuId = useMenuId();
  // saveAuth===false 면 opt-out(자동 잠금 제외), 객체면 그 설정, 미지정이면 context menuId 로 메뉴 단위 자동.
  const saveAuthConfig = saveAuth === false ? undefined : saveAuth;
  const resolvedMenuId = saveAuth === false ? undefined : (saveAuthConfig?.menuId ?? contextMenuId);
  const resolvedSheetName = saveAuthConfig?.sheetName;
  const {
    hasButton: hasSaveAuthButton,
    hasButtonDef: hasSaveAuthButtonDef,
    isLoading: isSaveAuthLoading,
  } = useTabBtnPermissions({
    menuId: resolvedMenuId ?? '',
    enabled: !!resolvedMenuId,
  });
  // 잠금 = (메뉴/시트에 SAVE 가 정의됨) AND (이 사용자에겐 SAVE 없음).
  //   saveDefined 가드가 핵심 — SAVE 정의가 없는 화면(EXECUTE 저장 등)은 자동 잠금에서 빠진다.
  //   권한 로딩 중에는 잠그지 않는다(편집 가능한 그리드를 잠깐 막는 오동작 방지 — 저장은 BE 가 최종 차단).
  const lacksSaveAuth =
    !!resolvedMenuId &&
    !isSaveAuthLoading &&
    hasSaveAuthButtonDef('SAVE', resolvedSheetName) &&
    !hasSaveAuthButton('SAVE', resolvedSheetName);
  // 반드시 boolean 으로 — 명시 prop 으로 넘기므로 undefined 면 wijmo isReadOnly setter 가
  //   asBoolean assert 로 터진다(화면이 isReadOnly 를 안 넘긴 그리드가 대부분). !!isReadOnly 로
  //   undefined→false(wijmo 기본값과 동일) 보정. 종전 {...gridProps} 경로의 default 와 등가.
  const effectiveReadOnly = lacksSaveAuth || !!isReadOnly;

  // 다이얼로그(팝업) 안이면 그 스코프 id, 페이지 최상위면 null. 팝업일 때만 F3/F4를 자동 등록한다.
  const scopeId = useContext(DialogScopeContext);
  const tabId = useTabid();
  // 스코프 단축키 핸들러가 이벤트 시점에 참조할 grid/filter 인스턴스.
  const internalGridRef = useRef<TFlexGrid<T>>();
  const internalFilterRef = useRef<FlexGridFilter>();
  // 되돌리기(discardChanges)가 셀 원본값을 읽어야 하므로, 화면이 editTrackerRef 를 안 넘겨도 보관한다.
  const internalEditTrackerRef = useRef<EditTracker<T>>();

  // 미저장 변경(dirty) 집계에 자동 등록 — 화면 코드 수정 없이 모든 그리드가 이탈 가드 대상이 된다.
  // 탭 키에는 항상, 다이얼로그 안이면 스코프 키에도 등록(다이얼로그 닫기 가드용).
  // 판정(check)과 함께 되돌리기(reset)도 등록한다 — confirm 에서 "확인"(버리고 진행)을 누르면
  // 실제로 편집분을 되돌려야 한다. 되돌리지 않으면 itemsSource 배열에 남아 재오픈 시 되살아난다.
  useEffect(() => {
    if (excludeFromDirtyCheck) return;
    const keys = [tabDirtyKey(tabId)];
    if (scopeId !== null) keys.push(scopeDirtyKey(scopeId));
    const unregisterCheck = registerDirtyCheck(keys, () =>
      GridUtils.isDirty(internalGridRef.current)
    );
    const unregisterReset = registerDirtyReset(keys, () => {
      GridAction.discardChanges(internalGridRef.current, internalEditTrackerRef.current);
    });
    return () => {
      unregisterCheck();
      unregisterReset();
    };
  }, [tabId, scopeId, excludeFromDirtyCheck]);

  /**
   * 언마운트 시 남아 있는 편집분 되돌리기 — confirm 을 거치지 않는 닫기 경로까지 덮는 안전망.
   *
   * 그리드가 언마운트되는 경우는 팝업이 닫혔거나 MDI 탭이 닫힌 순간, 이 둘뿐이다
   * (탭 전환은 ViewContainer 가 display 토글로만 숨기고, 조건부로 그리드를 렌더하는 화면은 없다).
   * 둘 다 "화면이 사라진다" = 편집분을 버린다는 뜻이므로 되돌리는 것이 맞다. 취소를 누른 경우엔
   * 애초에 닫히지 않아 언마운트도 없다.
   *
   * 되돌리지 않으면 화면이 넘긴 배열(화면 useMemo 결과 · react-query 캐시 배열)이 오염된 채
   * 남아 팝업 재오픈·탭 재진입 때 신규행이 되살아난다. 팝업의 자체 Close 버튼처럼 CustomDialog
   * 가드를 지나치는 경로는 confirm 이 없으므로 이 안전망이 유일한 정리 지점이다.
   *
   * 그리드가 아니라 배열·EditTracker 만으로 되돌린다 — 이 시점엔 wijmo 컨트롤이 이미 파괴됐을 수 있다.
   */
  const itemsSourceRef = useRef(itemsSource);
  itemsSourceRef.current = itemsSource;
  const excludeFromDirtyCheckRef = useRef(excludeFromDirtyCheck);
  excludeFromDirtyCheckRef.current = excludeFromDirtyCheck;
  useEffect(
    () => () => {
      if (excludeFromDirtyCheckRef.current) return;
      revertRowChanges(itemsSourceRef.current, internalEditTrackerRef.current);
    },
    []
  );

  // ⭐ 그리드 레이아웃 개인화 (layoutKey opt-in) — 진입 시 저장된 TitleSet 조회 후
  //   admin 컬럼 메타 위에 표시/순서/폭을 덮어써 렌더한다 (GSCM: 열 때 자동 적용).
  const [gridLayout, setGridLayout] = useState<GridLayoutRow[] | null>(null);
  const layoutKeyRef = useRef(layoutKey);
  layoutKeyRef.current = layoutKey;
  useEffect(() => {
    if (!layoutKey) return;
    let cancelled = false;
    void fetchGridLayout(layoutKey).then(layout => {
      if (!cancelled) setGridLayout(layout);
    });
    return () => {
      cancelled = true;
    };
    // 객체 리터럴 prop 재생성으로 매 렌더 refetch 되지 않도록 개별 필드를 deps 로 쓴다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey?.menuId, layoutKey?.sheetName, layoutKey?.columnType, layoutKey?.divisionId]);

  // 컨텍스트 메뉴 Hide Column 으로 숨긴 컬럼(런타임) — 재렌더에도 유지되도록 파이프라인에서 적용.
  //   layoutKey 화면은 Save Layout 시 이 상태까지 함께 저장된다(표시 목록에서 빠짐 = 숨김).
  const [hiddenColumns, setHiddenColumns] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    // 컬럼 메타가 바뀌면(division 전환/컬럼설정 저장) 런타임 숨김은 초기화 — 메타/레이아웃이 우선
    setHiddenColumns(new Set());
  }, [staticColumns]);

  // 폭 자동 저장 키 — sheetName 을 생략하면 이 그리드의 sheetName prop 을 쓴다. 둘 다 없으면 저장하지 않는다.
  const autoSaveSheetName = columnWidthAutoSave?.sheetName ?? sheetName;
  const autoSaveKey: GridLayoutKey | undefined =
    columnWidthAutoSave && autoSaveSheetName
      ? { ...columnWidthAutoSave, sheetName: autoSaveSheetName }
      : undefined;

  const layoutAppliedColumns = useMemo(() => {
    const layoutApplied = applyGridLayout(staticColumns, layoutKey ? gridLayout : null);
    // 드래그 자동 저장 폭 덮어쓰기 — 화면 store 가 저장 전 폭으로 컬럼을 다시 넘겨도 되돌아가지 않게
    //   (titleSetApi columnWidthCache 주석). 캐시는 컬럼이 다시 넘어올 때만 읽으면 된다 —
    //   저장 직후엔 그리드가 이미 드래그 폭으로 보이고 있다.
    const cachedWidths = autoSaveKey
      ? getCachedColumnWidths(autoSaveKey.menuId, autoSaveKey.sheetName)
      : undefined;
    const applied = cachedWidths
      ? layoutApplied.map(column =>
          cachedWidths[column.colNm] != null
            ? { ...column, colWth: cachedWidths[column.colNm] }
            : column
        )
      : layoutApplied;
    // 폭 0(또는 음수) 컬럼은 렌더하지 않는다. AS-IS(GSCM)에서 폭 0은 숨김 의도인데,
    //   표시한 채 폭만 0이면 셀이 겹쳐 보인다. VISIBLE_FLAG=N 으로 정비되지 못한 메타
    //   (개발 DB 다수)를 공용 단에서 숨김으로 흡수한다. display:false 로 접어 모든 렌더
    //   필터(column.display)에서 빠지게 한다. colWth 미지정(undefined)은 기본폭이므로 건드리지 않고,
    //   개인화(applyGridLayout)로 폭이 양수로 복원된 컬럼은 applied 반영 후라 그대로 표시된다.
    return applied.map(column => {
      if (typeof column.colWth === 'number' && column.colWth <= 0)
        return { ...column, display: false };
      if (hiddenColumns.has(column.colNm)) return { ...column, visible: false };
      return column;
    });
    // columnWidthAutoSave 는 객체 리터럴로 넘어올 수 있어 문자열 필드만 deps 로 쓴다(참조가 바뀌면 컬럼 재생성).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    staticColumns,
    gridLayout,
    layoutKey,
    hiddenColumns,
    autoSaveKey?.menuId,
    autoSaveKey?.sheetName,
  ]);
  const layoutAppliedRef = useRef(layoutAppliedColumns);
  layoutAppliedRef.current = layoutAppliedColumns;
  const staticColumnsRef = useRef(staticColumns);
  staticColumnsRef.current = staticColumns;
  const hiddenColumnsRef = useRef(hiddenColumns);
  hiddenColumnsRef.current = hiddenColumns;
  // 화면이 소유한 동적 컬럼 visible 재계산 이펙트(applyDynVisibility 류, sumYn/드릴다운 기반)가
  //   Hide Column 으로 숨긴 컬럼을 되살리지 않도록, 그리드 인스턴스에 직접 얹어 전달한다.
  //   Column 객체에 `_userHidden` 같은 커스텀 플래그를 심어도 전달이 안 된다 — wijmo Column
  //   생성자가 쓰는 `copy()` 유틸이 `_` 로 시작하는 키를 통째로 무시하기 때문(2026-09-01 실측).
  //   반면 grid 인스턴스 자체는 참조 공유라 임의 프로퍼티를 그대로 얹을 수 있다
  //   (`_newAddedRowsSet` 과 같은 기존 배선과 동일 패턴).
  useEffect(() => {
    const g = internalGridRef.current;
    if (!g) return;
    (g as TFlexGrid<T> & { _userHiddenColumns?: ReadonlySet<string> })._userHiddenColumns =
      hiddenColumns;
  }, [hiddenColumns]);

  /**
   * 사용자가 드래그로 조정한 컬럼 폭 (binding → px).
   *
   * wijmo 의 `set columnGroups(e){ this.columns.clear(); ... }` 는 대입할 때마다 Column 객체를
   * **통째로 재생성**한다. 그런데 아래 render 는 `columnGroups={[...a, ...b]}` 로 **매 렌더 새 배열**을
   * 넘기므로, react wrapper 의 참조 비교(`!==`)가 항상 성립해 재대입이 일어난다.
   * 결과: 드래그로 줄인 폭이 다음 리렌더에 설정값(colWth)으로 되돌아간다. colWth 가 라벨에 맞춰진
   *   값이면 "라벨 폭보다 더 줄일 수 없다" 로 보인다 (2026-08-04 리포트).
   * 헤더 행 높이·MEASURE dataMap 이 쓰는 것과 동일한 처방 — updatedLayout 마다 다시 적용한다.
   *
   * 컬럼 메타(staticColumns)가 바뀌면 비운다 — division 전환·컬럼셋팅 저장처럼 폭을 새로 정하는
   * 경우엔 설정값이 우선이어야 하기 때문. (조회로는 바뀌지 않아 조회 후에도 폭이 유지된다.)
   *
   * 선언 위치 주의: 아래 handleColumnSettingsSave / buildLayoutMenuItems 가 이 ref 를 참조하므로
   *   반드시 그보다 위에 있어야 한다 (@typescript-eslint/no-use-before-define).
   */
  const userColumnWidthsRef = useRef<Map<string, number>>(new Map());
  useEffect(() => {
    userColumnWidthsRef.current.clear();
  }, [staticColumns]);

  // 컬럼 설정 팝업 (컨텍스트 메뉴 Column Settings…) — 표시/숨김·순서·폭·색 편집
  const [columnSettingsOpen, setColumnSettingsOpen] = useState(false);
  const queryClient = useQueryClient();

  /**
   * 헤더 경계 드래그 폭 자동 개인화 저장(columnWidthAutoSave prop).
   *   드래그가 연달아 일어날 수 있어 마지막 드래그 후 일정 시간 뒤 한 번에 저장한다.
   *   정적 컬럼만 대상 — 동적(기간) 컬럼은 titleSet 저장 대상이 아니다.
   *   initialized 1회 closure 에서 호출되므로 ref 만 읽는다.
   */
  const columnWidthAutoSaveRef = useRef(autoSaveKey);
  columnWidthAutoSaveRef.current = autoSaveKey;
  const widthSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushColumnWidthSave = () => {
    if (widthSaveTimerRef.current) clearTimeout(widthSaveTimerRef.current);
    widthSaveTimerRef.current = null;
    const config = columnWidthAutoSaveRef.current;
    if (!config) return;
    const visibleStatic = (staticColumnsRef.current ?? []).filter(
      column => Boolean(column.display) && column.visible !== false
    );
    const widths: Record<string, number> = {};
    for (const column of visibleStatic) {
      const width = userColumnWidthsRef.current.get(column.colNm);
      if (width != null) widths[column.colNm] = Math.round(width);
    }
    if (Object.keys(widths).length === 0) return;
    const grid = internalGridRef.current;
    const fallbackRows: TitleSetSaveRow[] = visibleStatic.map(column => ({
      name: column.colNm,
      colWidth:
        widths[column.colNm] ??
        (grid?.getColumn(column.colNm)
          ? Math.round(grid.getColumn(column.colNm).renderWidth)
          : column.colWth),
      cellColor: column.cellColor ?? '',
      textColor: column.textColor ?? '',
    }));
    void saveColumnWidths({ key: config, widths, fallbackRows }).then(ok => {
      if (!ok) {
        void useMessageStore.getState().setAlert({
          type: 'alert',
          content: t('MSG_LAYOUT_SAVE_FAILED', '_레이아웃 저장에 실패했습니다.'),
        });
        return;
      }
      // 컬럼 설정 팝업의 titleSet 캐시(staleTime Infinity) 무효화 — 팝업에 새 폭이 보이도록
      void queryClient.invalidateQueries({ queryKey: [config.menuId] });
    });
  };
  const scheduleColumnWidthSave = (binding: string) => {
    if (!columnWidthAutoSaveRef.current) return;
    if (!(staticColumnsRef.current ?? []).some(column => column.colNm === binding)) return;
    if (widthSaveTimerRef.current) clearTimeout(widthSaveTimerRef.current);
    widthSaveTimerRef.current = setTimeout(flushColumnWidthSave, 800);
  };
  const flushColumnWidthSaveRef = useRef(flushColumnWidthSave);
  flushColumnWidthSaveRef.current = flushColumnWidthSave;
  // 저장 대기 중에 화면을 닫으면 즉시 저장한다
  useEffect(
    () => () => {
      if (widthSaveTimerRef.current) flushColumnWidthSaveRef.current();
    },
    []
  );

  // 팝업 OK — titleSet 저장(표시 컬럼만 1..n) 후 레이아웃 재조회·적용
  const handleColumnSettingsSave = (settings: ColumnLayoutRow[]) => {
    const key = layoutKeyRef.current;
    if (!key) return;
    const visibleRows = settings.filter(s => s.USER_FLAG === 'Y');
    void (async () => {
      const ok = await saveTitleSet({
        menuId: key.menuId,
        sheetName: key.sheetName,
        columnType: key.columnType ?? 'C',
        rows: visibleRows.map((s, i) => ({
          name: s.COLUMN_NAME,
          sortOrderNo: i + 1,
          colWidth: s.COL_WIDTH,
          cellColor: s.CELL_COLOR,
          textColor: s.TEXT_COLOR,
        })),
      });
      const { setToast, setAlert } = useMessageStore.getState();
      if (!ok) {
        void setAlert({
          type: 'alert',
          content: t('MSG_LAYOUT_SAVE_FAILED', '_레이아웃 저장에 실패했습니다.'),
        });
        return;
      }
      // 팝업의 titleSet 캐시(staleTime Infinity) 무효화 — 재진입 시 저장본이 보이도록
      void queryClient.invalidateQueries({ queryKey: [key.menuId, 'titleSet'] });
      userColumnWidthsRef.current.clear();
      setGridLayout(await fetchGridLayout(key));
      setToast({ message: t('MSG_LAYOUT_SAVED', '_레이아웃이 저장되었습니다.'), type: 'success' });
    })();
  };

  // 컨텍스트 메뉴의 Column Settings…/Save/Load/Reset Layout 항목 (layoutKey 지정 시에만).
  //   initialized 1회 closure 에서 호출되므로 렌더 가변값은 전부 ref 로 참조한다.
  const buildLayoutMenuItems = (): GridContextMenuItem[] | undefined => {
    const key = layoutKeyRef.current;
    if (!key) return undefined;

    const columnType = key.columnType ?? 'C';
    const { setToast, setAlert } = useMessageStore.getState();
    const fail = (message: string) => void setAlert({ type: 'alert', content: message });

    // 현재 그리드 상태 → 저장 rows. 계약(GSCM 원형 = 기존 화면들과 동일):
    //   **표시 컬럼만** 1..n 으로 저장 — 행 존재 = 표시. 폭은 실제 렌더 폭(드래그 반영).
    const collectRows = (
      columns: RawFlexGridColumnConfig[],
      useRenderWidth: boolean
    ): TitleSetSaveRow[] => {
      const grid = internalGridRef.current;
      const widthOf = (column: RawFlexGridColumnConfig): number | undefined => {
        if (useRenderWidth) {
          const wijmoColumn = grid?.getColumn(column.colNm);
          if (wijmoColumn) return Math.round(wijmoColumn.renderWidth);
        }
        return column.colWth;
      };
      return columns
        .filter(column => Boolean(column.display) && column.visible !== false)
        .map((column, i) => ({
          name: column.colNm,
          sortOrderNo: i + 1,
          colWidth: widthOf(column),
          cellColor: column.cellColor ?? '',
          textColor: column.textColor ?? '',
        }));
    };

    const persist = async (rows: TitleSetSaveRow[]): Promise<boolean> =>
      saveTitleSet({ menuId: key.menuId, sheetName: key.sheetName, columnType, rows });

    return [
      {
        label: t('CTX_COLUMN_SETTINGS', 'Column Settings…'),
        action: () => setColumnSettingsOpen(true),
      },
      {
        label: t('CTX_SAVE_LAYOUT', 'Save Layout'),
        separatorBefore: true,
        action: () => {
          void (async () => {
            const ok = await persist(collectRows(layoutAppliedRef.current, true));
            if (!ok) return fail(t('MSG_LAYOUT_SAVE_FAILED', '_레이아웃 저장에 실패했습니다.'));
            // 저장본을 다시 읽어 적용 상태와 동기화 (다음 진입과 동일한 값을 보게 됨)
            setGridLayout(await fetchGridLayout(key));
            setToast({
              message: t('MSG_LAYOUT_SAVED', '_레이아웃이 저장되었습니다.'),
              type: 'success',
            });
          })();
        },
      },
      {
        label: t('CTX_LOAD_LAYOUT', 'Load Layout'),
        action: () => {
          void (async () => {
            const layout = await fetchGridLayout(key);
            if (!layout) return fail(t('MSG_LAYOUT_NONE', '_저장된 레이아웃이 없습니다.'));
            userColumnWidthsRef.current.clear(); // 드래그 폭 기억보다 불러온 레이아웃 폭이 우선
            setGridLayout(layout);
            setToast({
              message: t('MSG_LAYOUT_LOADED', '_레이아웃을 불러왔습니다.'),
              type: 'success',
            });
          })();
        },
      },
      {
        label: t('CTX_RESET_LAYOUT', 'Reset Layout (Default)'),
        action: () => {
          void (async () => {
            // BE 에 사용자행 삭제 SP 가 없어 admin 기본값 세트를 그대로 저장한다
            //   (GSCM SET_DEFAULT_TITLESET 과 동일 효과 — 값이 기본과 같아져 원복된다).
            const ok = await persist(collectRows(staticColumnsRef.current, false));
            if (!ok) return fail(t('MSG_LAYOUT_RESET_FAILED', '_레이아웃 초기화에 실패했습니다.'));
            userColumnWidthsRef.current.clear();
            setGridLayout(null);
            setToast({
              message: t('MSG_LAYOUT_RESET', '_레이아웃이 기본값으로 초기화되었습니다.'),
              type: 'success',
            });
          })();
        },
      },
    ];
  };

  useEffect(
    () => () => {
      detachContextMenuRef.current?.();
      // 언마운트 시 이 그리드가 전역 요약 바를 물고 있으면 접는다(탭 닫힘/화면 이탈에 바가 남지 않게).
      clearGlobalSummaryIfOwner(internalGridRef.current);
      if (gridRef) gridRef.current = undefined;
      if (gridFilterRef) gridFilterRef.current = undefined;
      if (editTrackerRef) editTrackerRef.current = undefined;
      internalEditTrackerRef.current = undefined;
    },
    [gridRef, gridFilterRef, editTrackerRef]
  );

  const {
    getSelectionSummaryHTML,
    setCellTooltip,
    setAggregationRow,
    setCheckbox,
    formatEditableColumns,
    formatSortableColumns,
    formatPendingComboColumns,
    formatTextTypeColumns,
    formatSentinelColumns,
    setEditableColumns,
    setMoveCellByTab,
    setMoveByMetakey,
    setSortableColumnHeaderClick,
    setResultColumn,
    setHandleUppercase,
    setMultiColumnResize,
  } = useDataGridUtils<T>();

  // 자동 콤보 필터 — comboId + comboParams(@mnuId/@divisionId 등) 를 함께 전달해 파라미터 콤보 해소.
  //   (기존엔 comboId 만 전달 → @mnuId 필요 콤보가 빈 결과가 되던 문제 fix. comboParams 미지정 시 종전과 동일)
  //
  // 여러 컬럼이 같은 콤보(cellCboDataTp)를 쓰면 동일 queryKey 가 useQueries 에 중복 전달되어
  //   [QueriesObserver]: Duplicate Queries 경고 발생 → 중복 제거 필수.
  //   ⚠ 중복 제거는 반드시 문자열 comboId 단계에서 끝내고 그 뒤에 객체로 만든다.
  //     객체 상태에서 Set 을 쓰면 매번 새 참조라 하나도 걸러지지 않아 버그가 조용히 되살아난다.
  //   PARAM9(신규행 전용 콤보)도 같이 모은다 - 신규행만 그 콤보를 보므로 두 목록이 다 필요하다.
  //     PARAM10='D' 인 컬럼은 여기가 아니라 useRowParamCombos 가 행 조합별로 조회한다.
  //   캐시/조회 키는 comboId + PARAM1(lookupType) 복합키다 — 같은 범용 콤보(LookupCommon/LookupCommon3)를
  //   여러 컬럼이 서로 다른 lookupType(SHIPMENT_STATUS·MES_CHANGE_STATUS·SALES_TYPE_CODE 등)으로 공유하므로
  //   comboId 문자열로만 묶으면 한 코드셋만 떠버린다. PARAM1 없는 콤보는 comboId 그대로라 동작 불변.
  const comboFilterMap = new Map<string, ComboParam>();
  layoutAppliedColumns
    .filter(
      column =>
        column.display && column.cellCtrlObjTpCd === CELL_CONTROL_TYPE.COMBO && column.cellCboDataTp
    )
    .forEach(column => {
      const comboId = String(column.cellCboDataTp).trim();
      const lookupType = comboLookupType(column);
      const key = comboKeyOfColumn(column);
      if (comboId && !comboFilterMap.has(key)) {
        comboFilterMap.set(key, { comboId, ...(lookupType ? { lookupType } : {}), ...comboParams });
      }
      // PARAM9(신규행 전용 콤보) — 평범한 comboId 키(lookupType 미적용, 종전과 동일).
      const insId = insertComboId(column);
      if (insId && !comboFilterMap.has(insId)) {
        comboFilterMap.set(insId, { comboId: insId, ...comboParams });
      }
    });
  const comboFilterEntries = [...comboFilterMap.entries()];
  const comboFilters = comboFilterEntries.map(([, param]) => param);

  // 콤보에 실을 시트명 — 명시 prop 우선, 없으면 layoutKey 승계(둘 다 없으면 미전송). mnuId(자동)와
  //   짝인 시트 스코프로, 이 그리드의 자동 콤보와 행파라미터 콤보에 함께 실린다.
  const comboSheetName = sheetName ?? layoutKey?.sheetName;

  // src='grid' — Network 탭에서 `admin/combo?src=grid` 로 검색조건 콤보와 구분된다.
  //   화면이 따로 줄 필요 없이 그리드 셀 콤보 전부가 여기서 표식된다.
  const comboQueryResults = useTabComboQueryResults({
    filters: comboFilters,
    src: GRID_COMBO_SRC,
    sheetName: comboSheetName,
  });
  const comboQueries = comboQueryResults.map(item => item.data);
  const comboQueryMap = Object.fromEntries(
    comboFilterEntries.map(([key], i) => [key, comboQueries[i]])
  );
  // 상위 콤보 변경 시 하위 셀 정리용 — 핸들러는 grid 생성 시 한 번만 걸리므로 ref 로 최신값을 본다.
  const comboQueryMapRef = useRef(comboQueryMap);
  comboQueryMapRef.current = comboQueryMap;

  // 아직 응답이 안 온(그리고 영구 실패도 아닌) 콤보 컬럼의 binding 집합 — 초기 렌더에서 원본
  //   코드값이 잠깐(네트워크 지연 시엔 길게) 노출되는 걸 막기 위해 formatItem 이 이 컬럼들의
  //   셀 텍스트를 비운다(formatPendingComboColumns). 응답이 오면 comboMapSignature 가 바뀌어
  //   apply 이펙트가 dataMap 을 붙이고, 같은 렌더에서 이 Set 에서도 빠지므로 재도색 시 정상 값이
  //   보인다. 실패(isError)는 로딩과 구분해 제외한다 — 안 그러면 실패한 콤보 컬럼이 영원히
  //   빈 채로 남는다(이전엔 최소한 원본 코드는 보였으므로 그게 오히려 회귀).
  //   행-파라미터 콤보(PARAM10='D')는 편집 진입이 곧 조회 트리거라 이 초기 렌더 갭이 다른
  //   메커니즘(pendingComboColumnsRef)으로 이미 다뤄지고 있어 여기서 명시적으로 제외한다.
  const comboQueryStatusMap = Object.fromEntries(
    comboFilterEntries.map(([key], i) => [key, comboQueryResults[i]])
  );
  const pendingComboBindingsRef = useRef<Set<string>>(new Set());
  pendingComboBindingsRef.current = new Set(
    layoutAppliedColumns
      .filter(
        column =>
          column.display &&
          column.cellCtrlObjTpCd === CELL_CONTROL_TYPE.COMBO &&
          column.cellCboDataTp &&
          !isRowParamCombo(column)
      )
      .filter(column => {
        const status = comboQueryStatusMap[comboKeyOfColumn(column)];
        return status?.isPending && !status?.isError;
      })
      .map(column => column.colNm)
  );

  // 컬럼 메타 PARAM10='D' 인 콤보 — 행 값 조합마다 따로 조회한다(지연). 규칙은 useRowParamCombos 참조.
  const { rowParamRows, insertRowParamRows, registerTouchedRow } = useRowParamCombos({
    columns: layoutAppliedColumns.filter(column => column.display),
    sheetName: comboSheetName,
  });

  // 핸들러는 grid 생성 시 한 번만 걸리므로 ref 로 최신 콜백을 본다.
  const registerTouchedRowRef = useRef(registerTouchedRow);
  registerTouchedRowRef.current = registerTouchedRow;

  // 구조(binding/헤더/그룹/폭)만 만든다 — 콤보 dataMap 은 여기서 굽지 않고 아래 apply 이펙트가
  //   col.dataMap 으로만 반영한다. 이유: columnGroups 에 dataMap 을 실으면 콤보 응답마다
  //   columnGroups 가 새 배열이 되어 Wijmo 가 전 컬럼(다단 헤더 포함)을 통째로 재생성한다 →
  //   "헤더가 왔다 갔다" + 깜박임(행-파라미터 콤보가 행마다 조회되는 화면에서 특히 심함).
  //   구조만 넘기면 참조가 안정돼 재생성이 안 일어나고, 데이터는 dataMap 교체로만 갱신된다.
  //   memo 키에 콤보 데이터가 없으므로 콤보 응답이 와도 이 배열은 그대로 유지된다.
  const mappedStaticColumns = useMemo(
    () =>
      mapRawColumnsToWijmoColumns(layoutAppliedColumns.filter(column => column.display)).map(
        col => ({
          ...col,
          allowMerging: allowMerging !== AllowMerging.None,
        })
      ),
    [layoutAppliedColumns, allowMerging]
  );

  // 화면이 직접 만든 동적(주차/월/일) 컬럼을 공용 규약에 맞춘다 —
  //   Delete 키가 먹도록 isRequired 기본값(false)을 채우고, 정적 컬럼과 구분되게 _dynamic 을 표식한다.
  // 컨텍스트 메뉴 Hide Column 은 정적 컬럼(layoutAppliedColumns)에만 적용돼 동적 컬럼에서는 무동작이었다.
  //   동적 컬럼은 2/3단 그룹(columns 중첩)일 수 있어 leaf 까지 재귀로 내려가 hiddenColumns 를 적용한다.
  //   화면의 visible 재계산 이펙트(applyDynVisibility 류)가 이 숨김을 되살리지 않게 하는 처리는
  //   위 `_userHiddenColumns` 그리드 프로퍼티 배선이 담당한다(Column 커스텀 플래그로는 전달 불가).
  const normalizedDynamicColumns = useMemo(() => {
    const applyHiddenColumns = (columns: FlexGridColumnConfig[]): FlexGridColumnConfig[] =>
      columns.map(column => {
        if (column.columns) return { ...column, columns: applyHiddenColumns(column.columns) };
        const hidden = !!column.binding && hiddenColumns.has(column.binding);
        return hidden ? { ...column, visible: false } : column;
      });
    return applyHiddenColumns(normalizeDynamicColumns(dynamicColumns));
  }, [dynamicColumns, hiddenColumns]);

  // 2단/3단 헤더(TWO_DEPTH/THREE_DEPTH)에서는 mappedStaticColumns 최상위가 그룹 wrapper라 _fixed가
  //   leaf(columns 내부)에만 있음 — GridUtils.getColumn과 동일한 2단 flatMap으로 leaf까지 펼쳐서 찾는다.
  const flatStaticColumns = mappedStaticColumns
    .flatMap(largeGroup => largeGroup.columns ?? [largeGroup])
    .flatMap(smallGroup => smallGroup.columns ?? [smallGroup]);
  const frozenColumns = flatStaticColumns.findLastIndex(column => column._fixed) + 1;

  // Wijmo columnGroups — 구조가 안 바뀌면 참조를 유지한다. 콤보 응답으로는 바뀌지 않으므로(위
  //   mappedStaticColumns 주석) Wijmo 가 컬럼을 재생성하지 않아 다단 헤더가 흔들리지 않는다.
  const columnGroups = useMemo(
    () => [...mappedStaticColumns, ...normalizedDynamicColumns],
    [mappedStaticColumns, normalizedDynamicColumns]
  );

  // 콤보 데이터 변경 서명 — 콤보/행-파라미터 응답이 실제로 바뀌었을 때만 아래 apply 이펙트를 돌린다.
  //   length 만으로는 division 전환처럼 건수가 같고 내용만 다른 경우를 놓칠 수 있어 첫/끝 CODE 도 넣는다.
  const comboMapSignature = comboFilterEntries
    .map(([key], i) => {
      const rows = comboQueries[i] as Array<{ CODE?: string }> | undefined;
      const len = rows?.length ?? 'x';
      const first = rows?.[0]?.CODE ?? '';
      const last = rows && rows.length > 0 ? (rows[rows.length - 1]?.CODE ?? '') : '';
      return `${key}#${len}#${first}#${last}`;
    })
    .join(',');

  const rowParamRowsRef = useRef(rowParamRows);
  rowParamRowsRef.current = rowParamRows;
  const insertRowParamRowsRef = useRef(insertRowParamRows);
  insertRowParamRowsRef.current = insertRowParamRows;

  // 재조회형(PARAM10='D') 상위 콤보를 바꾼 뒤 하위 셀을 재검증할 행 큐.
  //   재조회는 비동기라 편집 직후엔 새 후보가 아직 없다 — 여기 담아 두고 후보가 도착하면(아래 이펙트)
  //   또는 이미 캐시돼 있으면(편집 핸들러의 즉시 drain) findStaleRowParamComboCells 로 판정해 비운다.
  //   필터형은 기존 clearStaleComboCellsHandler(동기)가 담당하므로 여기서는 재조회형만 다룬다.
  const pendingRowParamRevalRef = useRef<Array<{ row: T; changedBinding: string }>>([]);

  // 큐를 소진한다 — 후보가 도착한 하위는 비우거나(무효) 남기고(유효), 아직 미도착이면 다음 도착까지
  //   항목을 유지한다. 값을 비우면 EditTracker 에 기록해 저장/되돌림이 정확하다. refs 만 읽어 안정적이다.
  const drainRowParamReval = useCallback(() => {
    const grid = internalGridRef.current;
    const editTracker = internalEditTrackerRef.current;
    const pending = pendingRowParamRevalRef.current;
    if (!grid || !editTracker || pending.length === 0) return;
    // 편집 중(콤보 드롭다운 열림/셀 편집 진행)에는 미룬다. 여기서 grid.invalidate() 를 부르면
    //   refresh 가 finishEditing 을 불러 편집이 끝났다 다시 시작되는 루프가 되고(신규행에서
    //   드롭다운이 열렸다 닫히는 깜빡임 + 드롭다운 자동열기 취소), 최근 재조회형 하위값 자동비움
    //   경로가 이를 트리거한다. 큐는 유지되고, 편집이 실제로 끝나면 cellEditEnded 가 다시 drain 한다.
    if (grid.activeEditor) return;

    let applied = false;
    const remaining: Array<{ row: T; changedBinding: string }> = [];
    for (const entry of pending) {
      const { stale, awaiting } = findStaleRowParamComboCells(
        layoutAppliedRef.current,
        rowParamRowsRef.current,
        insertRowParamRowsRef.current,
        entry.row as unknown as WijmoRowItem,
        entry.changedBinding
      );
      stale.forEach(({ binding, previousValue }) => {
        editTracker.storeChange(entry.row, binding, previousValue, '');
        (entry.row as WijmoRowItem)[binding] = '';
        applied = true;
      });
      // 아직 후보가 안 온 하위가 남아 있으면 다음 도착까지 이 항목을 유지한다.
      if (awaiting.length > 0) remaining.push(entry);
    }
    pendingRowParamRevalRef.current = remaining;
    if (applied) grid.invalidate();
  }, []);
  // grid 초기화 클로저(핸들러)에서 최신 drain 을 부르기 위한 ref. drain 은 stable 이라 값은 고정이다.
  const drainRowParamRevalRef = useRef(drainRowParamReval);
  drainRowParamRevalRef.current = drainRowParamReval;

  // 편집 중(드롭다운 열림)에 그 셀 row-param 후보가 늦게 도착하면, 지금 비어 있는 열린 드롭다운만
  //   그 자리에서 채운다. row-param dataMap 은 스냅샷(getRowParamDataMap)이라 편집 시작 시점에 후보가
  //   없으면 빈 목록으로 열리고, applyComboDataMaps/invalidate 는 편집 중 finishEditing 을 불러
  //   드롭다운을 닫으므로(위 drainRowParamReval 주석) 쓸 수 없다. 그래서 라이브 rowParamRows 로 새
  //   dataMap 을 만들어 그 행 후보만 뽑아 열린 리스트박스(_lbx)·내부 목록(_list)에 직접 채운다.
  //   column.dataMap 은 건드리지 않는다 — row-param 커밋은 correctComboCommitHandler 가 라이브 ref 로
  //   처리하고, 셀 표시용 dataMap 재대입은 편집 종료 후 기존 경로(cellEditEnded→applyComboDataMaps)가
  //   따라잡는다. 안전판: 이미 차 있는 드롭다운(타이핑/필터 중)은 절대 건드리지 않고 '빈→채움'만 한다.
  const refreshOpenRowParamDropdown = useCallback(() => {
    const grid = internalGridRef.current;
    if (!grid) return;
    const editRange = grid.editRange;
    const editHandler = grid._edtHdl;
    const listBox = editHandler?._lbx;
    if (!editRange || !listBox) return; // 편집 중 + 드롭다운 열림일 때만
    const binding = grid.columns[editRange.col]?.binding ?? '';
    const rawColumn = binding
      ? layoutAppliedRef.current.find(column => column.colNm === binding)
      : undefined;
    if (!rawColumn || !isRowParamCombo(rawColumn)) return;
    const dataItem = grid.rows[editRange.row]?.dataItem as WijmoRowItem | undefined;
    if (!dataItem) return;

    const current = (listBox.itemsSource as unknown[] | undefined) ?? [];
    if (current.length > 0) return; // 이미 후보가 떠 있으면 건드리지 않는다(타이핑/필터 방해 금지)

    const insertId = insertComboId(rawColumn);
    const freshMap = buildLeafColumnDataMap({
      ...rawColumn,
      dataMap: comboQueryMapRef.current[comboKeyOfColumn(rawColumn)],
      insertDataMap: insertId ? comboQueryMapRef.current[insertId] : undefined,
      rowParamRows: rowParamRowsRef.current[rawColumn.colNm],
      insertRowParamRows: insertRowParamRowsRef.current[rawColumn.colNm],
    });
    const values = freshMap?.getDisplayValues(dataItem) ?? [];
    if (values.length === 0) return; // 아직 후보 0건(응답 전)이면 스킵 — 빈 걸 빈 걸로 덮지 않는다

    listBox.itemsSource = values;
    (editHandler as unknown as { _list?: unknown })._list = values;
  }, []);

  // 재조회 결과(rowParamRows)가 갱신되면 큐를 소진한다 — 부모를 바꿔 나간 조회가 도착하는 시점.
  //   편집 중이면 drain 은 미뤄지지만(에디터 보호), 열린 드롭다운이 비어 있으면 그 자리에서 채운다.
  useEffect(() => {
    drainRowParamReval();
    refreshOpenRowParamDropdown();
  }, [rowParamRows, insertRowParamRows, drainRowParamReval, refreshOpenRowParamDropdown]);

  // 편집 중이라 적용을 건너뛴 콤보 컬럼 — 편집이 끝나면 다시 적용한다.
  //   건너뛰고 끝내면 그 응답은 영영 반영되지 않는다. 이 이펙트는 dep 이 바뀔 때만 도는데,
  //   방금 도착한 응답이 곧 그 dep 이라 다시 돌 계기가 없기 때문이다. 행 파라미터 콤보
  //   (PARAM10='D')는 셀을 여는 그 동작이 조회를 트리거하므로 "응답이 편집 중에 도착" 이 예외가
  //   아니라 기본 경로다 — 그대로 두면 드롭다운이 빈 채로 굳고 다시 열어도 비어 있다
  //   (2026-09-02 리포트).
  const pendingComboColumnsRef = useRef<Set<string>>(new Set());

  // 마지막으로 적용한 dataMap (binding -> map). updatedLayout 재적용의 판정 기준이자 루프 방지책이다 —
  //   buildLeafColumnDataMap 은 부를 때마다 새 DataMap 을 만들므로, 같은 것을 다시 만들어 대입하면
  //   invalidate -> updatedLayout 이 끝없이 돈다. 캐시한 인스턴스와 참조가 다를 때만 대입한다.
  const appliedDataMapsRef = useRef<Map<string, DataMap | null>>(new Map());

  // ⭐ 콤보 dataMap 적용 (구조와 분리한 데이터 축). 콤보/행-파라미터 결과가 도착하면 각 콤보 컬럼의
  //   dataMap 만 교체한다 — columnGroups 재대입이 없으므로 헤더가 흔들리지 않는다.
  //   구조 재생성(columnGroups 변경) 뒤에는 dataMap 이 초기화되므로 columnGroups 도 dep 에 둬 재적용한다.
  //   편집 중 컬럼은 화면(beginningEdit)이 스왑한 편집 전용 dataMap 을 덮지 않도록 건너뛰되,
  //   위 pending 에 담아 편집 종료 후 반드시 따라잡는다.
  const applyComboDataMaps = useCallback((onlyBindings?: ReadonlySet<string>) => {
    const grid = internalGridRef.current;
    if (!grid) return;
    const editingCol = grid.editRange?.col ?? -1;
    // 편집 중에는 콤보 컬럼을 손대지 않고 전부 미룬다. dataMap 재대입도 grid.invalidate() 도
    //   refresh 를 예약하고 FlexGrid.refresh 는 finishEditing 을 부른다 — 편집 중인 셀에서 이게
    //   일어나면 편집이 끝났다 다시 시작되는 루프(신규행 콤보 드롭다운 깜빡임 + 자동열기 취소)가
    //   된다. 편집 종료 시 flushPendingComboDataMaps(cellEditEnded/pastedCell)가 따라잡는다.
    const isEditing = editingCol >= 0;
    for (const rawColumn of layoutAppliedRef.current) {
      if (
        !rawColumn.display ||
        rawColumn.cellCtrlObjTpCd !== CELL_CONTROL_TYPE.COMBO ||
        !rawColumn.cellCboDataTp
      )
        continue;
      if (onlyBindings && !onlyBindings.has(rawColumn.colNm)) continue;
      const wijmoColumn = grid.getColumn(rawColumn.colNm);
      if (!wijmoColumn) continue;
      if (isEditing || grid.columns.indexOf(wijmoColumn) === editingCol) {
        pendingComboColumnsRef.current.add(rawColumn.colNm);
        continue;
      }
      pendingComboColumnsRef.current.delete(rawColumn.colNm);
      const insertId = insertComboId(rawColumn);
      const dataMap =
        buildLeafColumnDataMap({
          ...rawColumn,
          dataMap: comboQueryMapRef.current[comboKeyOfColumn(rawColumn)],
          insertDataMap: insertId ? comboQueryMapRef.current[insertId] : undefined,
          rowParamRows: rowParamRowsRef.current[rawColumn.colNm],
          insertRowParamRows: insertRowParamRowsRef.current[rawColumn.colNm],
        }) ?? null;
      appliedDataMapsRef.current.set(rawColumn.colNm, dataMap);
      wijmoColumn.dataMap = dataMap;
    }
    if (!isEditing) grid.invalidate();
  }, []);

  useEffect(() => {
    applyComboDataMaps();
  }, [comboMapSignature, rowParamRows, insertRowParamRows, columnGroups, applyComboDataMaps]);

  const handleInitialized = (grid: TFlexGrid<T>) => {
    if (gridRef) gridRef.current = grid;
    internalGridRef.current = grid;
    // 콤보 dataMap 방어적 즉시 적용 — 아래 comboMapSignature 의존 이펙트는 "값이 바뀔 때만" 다시
    //   돈다. remount 시점에 콤보 쿼리가 이미 캐시에서 resolve 돼 있으면(gcTime 8h) mount 이펙트
    //   1회 실행 이후 signature 가 다시 안 바뀌어 재시도 계기가 없다 — 탭 전환으로 그리드가
    //   unmount 후 재생성되는 화면(예: SMS Setup Message/Receiver 탭)에서 이 그리드가 막 만들어진
    //   이 시점에 한 번 더 직접 불러 그 갭을 방어한다. grid 는 방금 생성돼 편집 중인 셀이 없으므로
    //   안전하고, 이미 적용됐으면 grid.invalidate() 만 도는 멱등 호출이다.
    applyComboDataMaps();
    // 위 hiddenColumns 동기화 이펙트가 아직 못 붙었을 수 있는 최초 렌더 대비 — 즉시 한 번 얹는다.
    (grid as TFlexGrid<T> & { _userHiddenColumns?: ReadonlySet<string> })._userHiddenColumns =
      hiddenColumnsRef.current;

    installGridListBoxWheelStep();
    installComboCaseInsensitiveSearch();
    // 셀을 선택만 한 상태에서 바로 한글을 쳐도 첫 글자부터 조합되게 한다. 끄면(wijmo 기본) 첫 타건이
    //   IME 를 못 타 영문으로 들어간다. 끄려는 화면은 initialized 에서 grid.imeEnabled = false.
    installImeHandlerPatch();
    grid.imeEnabled = true;

    /**
     * 재조회로 데이터가 다시 실려도 사용자가 건 컬럼 필터를 유지한다.
     *
     * wijmo 기본 동작은 반대다 — FlexGridFilter 생성자가 itemsSourceChanged 에 clear 를 직접
     * 걸어 데이터가 새로 실리면 필터를 통째로 비운다. Event 핸들러는 등록 순서대로 호출되므로
     * 비우기 전에 뜨는 핸들러를 FlexGridFilter 생성 **앞에**, 되돌리는 핸들러를 **뒤에** 건다.
     * 이 순서가 이 코드 위치의 이유다. 순서가 어긋나면 뜨는 시점에 이미 비워져 복원할 게 없다.
     *
     * 조회 결과가 직전과 완전히 같으면 react-query 구조 공유로 배열 참조가 그대로라
     * itemsSourceChanged 자체가 안 나는데, 그때는 필터도 그대로 남아 결과가 같다.
     */
    const getGridFilter = () => gridFilterRef?.current ?? internalFilterRef.current;
    const gridWithAddedRows = grid as TFlexGrid<T> & { _newAddedRowsSet?: WeakSet<object> | null };
    let filterBeforeReload: string | null = null;
    // 재조회 직후(1회) 스테일 값필터 정리를 돌릴지 표식 — itemsSourceChanged 에서 켜고,
    //   dataMap 재부착이 끝나는 updatedLayout 에서 소비한다(표시명 대조는 재부착 뒤라야 정확).
    let staleValueFilterCheckPending = false;
    // 필터 예외로 등록된 신규행 집합(keepRowVisibleUnderFilter)도 함께 뜬다.
    //   wijmo 의 clear()/apply() 가 이 집합을 null 로 비우는데, 아래 복원이 곧 apply() 라
    //   되돌려 놓지 않으면 "필터는 살아났는데 방금 추가한 신규행만 사라지는" 상태가 된다.
    let addedRowsBeforeReload: WeakSet<object> | null | undefined = null;
    grid.itemsSourceChanged.addHandler(() => {
      filterBeforeReload = captureGridFilter(getGridFilter());
      addedRowsBeforeReload = gridWithAddedRows._newAddedRowsSet;
    });

    /**
     * 재조회·신규행 삽입으로 `itemsSource` 배열 참조가 바뀌어도 사용자가 헤더 클릭으로 건
     * 정렬을 유지한다 (위 필터 캡처/복원과 같은 문제의 정렬판).
     *
     * 필터와 달리 정렬 상태는 grid 밖 별도 객체(FlexGridFilter)가 아니라
     * `grid.collectionView.sortDescriptions` 자체에 있다. wijmo `itemsSource` setter 는 배열
     * 참조가 바뀌면 **`itemsSourceChanged` 를 올리기 전에 이미** CollectionView 를 새 것으로
     * 갈아치우므로, 그 이벤트 핸들러 안에서 캡처하면 이전 정렬은 이미 사라진 뒤라 항상 늦는다.
     * 그래서 캡처를 이벤트 시점이 아니라 "정렬이 바뀔 때마다"(사용자 헤더 클릭) 즉시 해 두고,
     * itemsSourceChanged 에서는 그렇게 상시 보관해 둔 최신 값을 새 CollectionView 에 되돌리기만
     * 한다. 되돌린 뒤에는 새 CollectionView 의 sortDescriptions 로 추적 대상을 옮겨 붙인다
     * (CollectionView 가 교체될 때마다 sortDescriptions 도 새 인스턴스이므로).
     */
    let sortSnapshot: ReturnType<typeof captureGridSort> = null;
    let trackedSortDescriptions: ObservableArray<SortDescription> | null = null;
    let sortTrackingHandler: (() => void) | null = null;
    const trackCurrentSort = () => {
      const sortDescriptions = grid.collectionView?.sortDescriptions;
      if (!sortDescriptions || sortDescriptions === trackedSortDescriptions) return;
      if (trackedSortDescriptions && sortTrackingHandler)
        trackedSortDescriptions.collectionChanged.removeHandler(sortTrackingHandler);
      sortTrackingHandler = () => {
        sortSnapshot = captureGridSort(grid);
      };
      sortDescriptions.collectionChanged.addHandler(sortTrackingHandler);
      trackedSortDescriptions = sortDescriptions;
    };
    trackCurrentSort();
    grid.itemsSourceChanged.addHandler(() => {
      restoreGridSort(grid, sortSnapshot);
      trackCurrentSort();
      // 신규행이 앵커(삽입 위치) 옆에 고정되도록 등록해 둔 pin(pinInsertedRow)을 새
      //   CollectionView 에도 다시 적용한다 — sortConverter 는 CollectionView 소속이라 참조가
      //   바뀔 때마다 재설치해야 한다(pinInsertedRow/installInsertPinConverter 주석 참고).
      //   pin 이 없는 화면에서 불러도 원래 값을 그대로 돌려줄 뿐 영향 없다.
      installInsertPinConverter(grid);
    });

    // wijmo 컬럼필터 팝업의 Clear 버튼은 편집기(체크박스/조건 입력)만 비우고 실제 필터에는
    // 반영하지 않는다(clearEditor 문서: "without applying changes to the filter"). Apply 를
    // 따로 눌러야 하는데 사용자는 Clear 로 바로 풀릴 것을 기대하므로, 편집기가 비워지면
    // (isEditorClear) 그 즉시 apply() 를 호출해 실제 필터에도 반영한다.
    const filterOptions = {
      filterColumns: [''],
      // 엑셀 "필터에 현재 선택 내용 추가" 와 동일. 값 필터 드롭다운에 체크박스(기본 off)를 노출해,
      //   이미 일부 값으로 필터가 걸린 상태에서 텍스트 검색한 결과를 기존 선택을 지우지 않고 누적시킨다
      //   (wijmo 기본 showIncludeSelection=false 라 미노출이었다. 라벨은 culture 미로드라 영문
      //   "Include Current Selection" — 필터 메뉴의 다른 라벨들과 동일하게 영문으로 뜬다).
      showIncludeSelection: true,
      // 값 목록형 필터의 고유값 상한. wijmo 기본값 250 이라 그보다 고유값이 많은 컬럼은
      //   앞에서 250개만 목록에 실리고 나머지는 목록에 없는 값 = 체크 안 된 값 = 숨김이 된다
      //   (SYS0001 Message ID 702건 — 정렬상 LBL 이 250개를 채워 MNU 가 통째로 사라짐).
      editingFilter: (s: FlexGridFilter, e: CellRangeEventArgs) => {
        const column = e.getColumn();
        if (column) s.getColumnFilter(column, true).valueFilter.maxValues = 1_000_000;
      },
      filterChanging: (s: FlexGridFilter) => {
        const editor = s.activeEditor as unknown as { isEditorClear?: boolean } | null;
        if (!editor) return;
        s.activeEditor.buttonClicked.addHandler(() => {
          if (editor.isEditorClear) s.apply();
        });
      },
      // 필터 적용/해제로 행 수가 크게 바뀌면 스크롤 높이를 다시 계산해야 한다.
      //   wijmo 는 apply() 에서 collectionView.filter 만 재대입하고 레이아웃은 예전 행 수 기준으로
      //   남겨, 3행까지 좁혔다가 풀면 뷰포트에 들어가는 만큼(예: 51행)만 보이고 스크롤바가 생기지
      //   않는다(2026-09-11 SYS0001 Message 702건 실측 — 콘솔에서 invalidate() 하면 즉시 복구).
      //   refresh(false) 는 셀만 다시 그려 소용없고 invalidate() 라야 레이아웃까지 재계산한다.
      filterApplied: () => grid.invalidate(),
    };

    if (gridFilterRef) gridFilterRef.current = new FlexGridFilter(grid, filterOptions);
    // 팝업(다이얼로그 스코프)인데 외부 filter ref가 없으면 F4용 filter를 내부 생성.
    else if (scopeId !== null) internalFilterRef.current = new FlexGridFilter(grid, filterOptions);

    // wijmo 가 비운 필터를 새로 실린 데이터 위에 되돌린다 (위 캡처 핸들러 주석 참고).
    grid.itemsSourceChanged.addHandler(() => {
      const restored = restoreGridFilter(grid, getGridFilter(), filterBeforeReload);
      // 보존된 필터가 있으면, 재부착 뒤 1회 스테일 값필터 정리를 예약한다(아래 updatedLayout).
      if (restored) staleValueFilterCheckPending = true;
      // 복원(=apply)이 비운 신규행 예외 집합을 되돌리고 판정만 다시 시킨다.
      if (restored && addedRowsBeforeReload) {
        gridWithAddedRows._newAddedRowsSet = addedRowsBeforeReload;
        grid.collectionView?.refresh();
      }
      filterBeforeReload = null;
      addedRowsBeforeReload = null;
    });

    const editTracker = new EditTracker(grid);
    internalEditTrackerRef.current = editTracker;
    if (editTrackerRef) editTrackerRef.current = editTracker;

    // ── Undo/Redo (Ctrl+Z / Ctrl+Y) — AS-IS Spread UndoManager 대응(셀 입력상태 되돌리기). opt-in(enableUndo).
    if (enableUndo) {
      const undoStack = new UndoStack(grid.hostElement, { autoKeyboard: true });
      // 셀 편집(GridEditAction)만 스택에 쌓는다 — 정렬/리사이즈/행추가·삭제는 제외한다. NSCM 은 행 CRUD 를
      //   수동(CRUD_TYPE)으로 관리해 wijmo 의 trackChanges 기반 행 undo 와 맞지 않는다. GridEditAction 만
      //   dataItems(복수)를 가지므로 그걸로 가른다(행 액션은 dataItem 단수, 정렬/리사이즈는 없음).
      undoStack.addingAction.addHandler((_s: UndoStack, e: UndoActionEventArgs) => {
        const action = e.action as unknown as { dataItems?: unknown };
        if (!action || !Array.isArray(action.dataItems)) e.cancel = true;
      });
      // undo/redo 는 binding.setValue 로 값만 되돌리고 grid.cellEditEnded 를 발생시키지 않는다 →
      //   EditTracker 의 CRUD_TYPE 가 갱신되지 않아 "값은 원복인데 수정행으로 저장" 되는 불일치가 난다.
      //   그래서 undo/redo 직후 수정상태를 다시 맞춘다. 두 경로를 함께 쓴다:
      //   (A) 액션(부모+자식) 셀을 _oldState 기준으로 재평가 — redo 로 되살아난 셀 재표시용. wijmo 는 짧은
      //       간격의 편집(붙여넣기/연속편집)을 부모 액션 + 자식 액션으로 묶으므로 자식까지 순회해야 한다
      //       (종전엔 부모 셀만 봐서 묶인 여러 셀 수정 후 undo 시 status 가 안 풀렸다).
      //   (B) EditTracker 가 추적 중인 모든 셀을 현재값으로 재평가 — (A)가 못 짚는 셀/동적컬럼까지 포함해
      //       원복이면 M 해제, 아니면 유지. storeChange 가 보관한 최초 원본과 현재값을 비교한다.
      const resyncActionCells = (act: {
        dataItems?: T[];
        range?: { topRow: number; leftCol: number; rightCol: number };
        _oldState?: WijmoPrimitive;
        _actions?: unknown[];
      }) => {
        if (act && Array.isArray(act.dataItems) && act.range) {
          const { topRow, leftCol, rightCol } = act.range;
          act.dataItems.forEach((item, i) => {
            if (!item) return;
            const rowIdx = topRow + i; // undo 는 행 순서를 안 바꾸므로 액션 시점 인덱스가 유효하다.
            for (let c = leftCol; c <= rightCol; c++) {
              const binding = grid.columns[c]?.binding ?? '';
              if (!binding) continue;
              const current = (item as WijmoRowItem)[binding];
              editTracker.storeChange(item, binding, act._oldState as WijmoPrimitive, current);
              // 화면 cascade(한 편집이 다른 셀을 set 하는 연동 로직)도 함께 되돌린다 — 되돌린 셀의
              //   cellEditEnded 를 재발화해 화면 자신의 연동 로직이 되돌린 값으로 다시 전파하게 한다
              //   (연동 셀 W/D/M 집계 등이 기록되지 않아 안 돌아오던 문제. DMF0003 류 cascade 화면 대응).
              //   편집 중이 아니라(activeEditor 없음) editor 를 읽는 핸들러는 스스로 건너뛰고, UndoStack 의
              //   cellEditEnded 핸들러도 beginningEdit 이 없어 새 액션을 쌓지 않는다.
              if (reapplyEditOnUndo && rowIdx >= 0 && rowIdx < grid.rows.length)
                grid.cellEditEnded.raise(
                  grid,
                  new CellRangeEventArgs(grid.cells, new CellRange(rowIdx, c))
                );
            }
          });
        }
        if (act && Array.isArray(act._actions))
          for (const child of act._actions) resyncActionCells(child as typeof act);
      };
      const resyncCrudType = (_s: UndoStack, e: UndoActionEventArgs) => {
        resyncActionCells(e.action as unknown as Parameters<typeof resyncActionCells>[0]);
        // 추적 중인 전체 셀 재평가(스냅샷으로 떠서 순회 중 삭제 안전).
        for (const [item, originals] of [...editTracker.getOriginalValues().entries()]) {
          for (const binding of Object.keys(originals)) {
            editTracker.storeChange(
              item,
              binding,
              originals[binding],
              (item as WijmoRowItem)[binding]
            );
          }
        }
        grid.invalidate();
      };
      undoStack.undoneAction.addHandler(resyncCrudType);
      undoStack.redoneAction.addHandler(resyncCrudType);
    }

    // 빈 셀 '0' 채우기 — 반드시 EditTracker **직후**에 건다(Wijmo Event 는 등록 순서대로 호출).
    //   화면 useEffect 에서 붙이면 순서는 같지만 화면마다 중복 구현 + 순서 실수의 여지가 남는다.
    const emptyCellAsZeroHandler = (sender: TFlexGrid<T>, event: { row: number; col: number }) => {
      const binding = sender.columns[event.col]?.binding ?? '';
      if (!emptyCellAsZeroRef.current?.(binding)) return;
      const row = sender.rows[event.row]?.dataItem as T | undefined;
      if (!row) return;
      if (row[binding] == null || row[binding] === '')
        fillEmptyCellWithZero(row, binding, editTracker);
    };
    grid.cellEditEnded.addHandler(emptyCellAsZeroHandler as never);
    grid.pastedCell.addHandler(emptyCellAsZeroHandler as never);

    // 음수 '0' 보정 — emptyCellAsZero 와 같은 규약(EditTracker 직후, 등록 순서 보장).
    const negativeCellAsZeroHandler = (
      sender: TFlexGrid<T>,
      event: { row: number; col: number }
    ) => {
      const binding = sender.columns[event.col]?.binding ?? '';
      if (!negativeCellAsZeroRef.current?.(binding)) return;
      const row = sender.rows[event.row]?.dataItem as T | undefined;
      if (!row) return;
      clampNegativeCellToZero(row, binding, editTracker);
    };
    grid.cellEditEnded.addHandler(negativeCellAsZeroHandler as never);
    grid.pastedCell.addHandler(negativeCellAsZeroHandler as never);

    // 숫자 입력 제한(positiveOnly/integerOnly/decimalPlaces). 정적 컬럼은 numberRules prop, 동적 컬럼은
    //   Wijmo Column 에 그대로 실린 같은 이름의 속성에서 읽는다. 규칙이 없는 컬럼은 아무것도 하지 않는다.
    //   경고창은 띄우지 않는다: 타이핑은 입력 자체를 막고, 붙여넣기/확정은 값을 반영하지 않는 것으로 처리한다.
    const resolveNumberRule = (
      sender: TFlexGrid<T>,
      colIndex: number
    ): NumberInputRule | undefined => {
      const column = sender.columns[colIndex];
      if (!column) return undefined;
      const fromProp = column.binding ? numberRulesRef.current?.[column.binding] : undefined;
      const { positiveOnly, integerOnly, decimalPlaces } = column as unknown as NumberInputRule;
      const rule: NumberInputRule = {
        positiveOnly: fromProp?.positiveOnly ?? positiveOnly,
        integerOnly: fromProp?.integerOnly ?? integerOnly,
        decimalPlaces: fromProp?.decimalPlaces ?? decimalPlaces,
      };
      return rule.positiveOnly || rule.integerOnly || rule.decimalPlaces != null ? rule : undefined;
    };
    grid.prepareCellForEdit.addHandler((sender: TFlexGrid<T>, event: CellRangeEventArgs) => {
      const rule = resolveNumberRule(sender, event.col);
      const editor = sender.activeEditor;
      if (!rule || !editor) return;
      editor.addEventListener('beforeinput', (inputEvent: InputEvent) => {
        if (inputEvent.data == null) return;
        const { value, selectionStart, selectionEnd } = editor;
        const next =
          value.slice(0, selectionStart ?? value.length) +
          inputEvent.data +
          value.slice(selectionEnd ?? value.length);
        if (!isTypingAllowed(next, rule)) inputEvent.preventDefault();
      });
    });
    grid.cellEditEnding.addHandler((sender: TFlexGrid<T>, event: CellEditEndingEventArgs) => {
      const rule = resolveNumberRule(sender, event.col);
      const editor = sender.activeEditor;
      if (!rule || !editor || event.cancel) return;
      if (!isValueAllowed(editor.value, rule)) event.cancel = true;
    });
    grid.pastingCell.addHandler((sender: TFlexGrid<T>, event: CellRangeEventArgs) => {
      const rule = resolveNumberRule(sender, event.col);
      if (!rule || typeof event.data !== 'string') return;
      if (!isValueAllowed(event.data, rule)) event.cancel = true;
    });

    // 콤보 컬럼에 붙여넣은 값이 그 행의 드롭다운 후보 밖이면 셀을 비운다 (커밋 전 pastingCell 게이트).
    //   clearStaleComboCellsHandler 는 상위 변경으로 밀려난 하위 셀만 보고 붙여넣은 셀 자신은
    //   findStaleComboCells 가 제외한다("자기 자신은 대상이 아니다") — 그 갭을 여기서 메운다.
    //   판정 기준은 표시(getDisplayValues)와 같아 "드롭다운에 뜨는 값 = 셀에 남을 수 있는 값" 불변식을
    //   붙여넣은 셀에도 적용한다. 표시명·저장 코드 어느 쪽으로 붙여넣어도 유효하면 통과시킨다
    //   (셀 복사는 표시명, 외부 붙여넣기는 코드일 수 있다 — salesCompanyGuard.isCandidate 와 같은 규약).
    //
    //   필수: 후보 판정은 반드시 그 행 후보(getDisplayValues(row))로만 한다. 전역 getKeyValue(pasted)로
    //     코드 유효성을 보면 cascade 로 좁혀진 후보 밖이어도 "전체 목록에 있는 코드"면 통과해 버린다
    //     (SCM_SITE_ID 처럼 PARAM2 로 좁히는 콤보의 실사고 — cascade 4건 밖 사이트 코드가 붙었음).
    //     그래서 코드 검사도 후보 이름들을 코드로 되돌려(getKeyValue(name)) 그 집합 안인지로 판정한다.
    //
    //   재조회형 콤보(PARAM10='D')는 후보가 비동기로 도착한다(미도착 != 후보 0건). 후보가 아직 없으면
    //     여기서 동기 판정하면 정상 입력을 지우므로 건너뛴다(그 판정은 salesCompanyGuard 등 화면 가드가
    //     서버 재조회로 맡는다). 후보가 이미 실렸으면 그 후보로 붙여넣기도 판정한다.
    const clearOutOfListComboOnPaste = (
      sender: TFlexGrid<T>,
      event: CellRangeEventArgs & { data?: unknown; cancel: boolean }
    ) => {
      if (event.cancel) return; // 편집 불가 등으로 이미 막힌 셀은 손대지 않는다
      const binding = sender.columns[event.col]?.binding ?? '';
      if (!binding) return;
      const config = layoutAppliedRef.current.find(column => column.colNm === binding);
      if (!config || config.cellCtrlObjTpCd !== CELL_CONTROL_TYPE.COMBO) return;

      const pasted = safeString(event.data).trim();
      if (pasted === '') return; // 빈 값 붙여넣기는 지움 의도이므로 그대로 둔다

      const wijmoColumn = sender.getColumn(binding);
      const dataMap = wijmoColumn?.dataMap ?? undefined;
      // 목록 밖 값을 허용하는 DataMap(isEditable)은 친 그대로가 입력값이라 건드리지 않는다
      //   (restoreCanonicalComboText 와 같은 예외).
      if (dataMap?.isEditable) return;

      const row = sender.rows[event.row]?.dataItem as WijmoRowItem | undefined;
      // 그 행의 드롭다운 후보 표시명 — 후보 판정의 단일 원천 (salesCompanyGuard.candidateNamesOf 규약).
      const candidateNames = dataMap?.getDisplayValues(row) ?? [];
      // 재조회형은 후보가 아직 안 실렸으면(비동기 미도착) 판정을 미룬다 — 정상 입력 오삭제 방지.
      if (isRowParamCombo(config) && candidateNames.length === 0) return;

      const loweredPasted = pasted.toLowerCase();
      // 입력값이 그 행 후보인가 — 표시명·저장 코드 둘 다 그 후보 집합 안에서만 본다.
      //   코드 검사는 전역 색인(getKeyValue(pasted))이 아니라 후보 이름을 코드로 되돌려(getKeyValue(name))
      //   비교한다. 전역 색인은 cascade 밖 코드를 통과시킨다(위 주석 실사고).
      const isCandidate = candidateNames.some(name => {
        const trimmedName = safeString(name).trim();
        if (trimmedName.toLowerCase() === loweredPasted) return true;
        const codeOfName = dataMap ? safeString(dataMap.getKeyValue(trimmedName)).trim() : '';
        return codeOfName !== '' && codeOfName.toLowerCase() === loweredPasted;
      });
      if (isCandidate) return;

      // 부분일치(contains) 붙여넣기 - 정확일치 후보가 없으면 친 글자를 '포함'하는 첫 후보(표시명)로
      //   바꿔 넣는다. 타입어헤드(DataMap.search=includes)와 같은 규칙이라 입력 방식과 동작을 맞춘다
      //   (사용자 요구 2026-11-24). 반드시 전체 표시명으로 치환해야 wijmo 가 그 후보 코드로 커밋한다
      //   (부분 문자열 그대로는 getKeyValue 가 못 찾아 커밋이 안 된다). 정확일치는 위에서 이미 우선
      //   처리되므로 "81"처럼 정확 후보가 있으면 여기 오지 않는다(포함 후보 "813"로 바뀌지 않는다).
      const containsName = candidateNames
        .map(name => safeString(name).trim())
        .find(name => name !== '' && name.toLowerCase().includes(loweredPasted));
      if (containsName) {
        event.data = containsName;
        return;
      }

      // 정확·포함 어느 후보에도 안 걸리면(완전 불일치) 비운다 — 잘못된 값 유입 방지.
      //   후보 0건(getDataMap 이 undefined → dataMap 없음)으로 자유 입력이 되는 경로도 여기서 비운다.
      event.data = '';
    };
    grid.pastingCell.addHandler(clearOutOfListComboOnPaste as never);

    // 드롭다운으로 고른 콤보 값이 전역 첫 코드로 커밋되는 것을 그 행 후보 코드로 바로잡는다.
    //   Wijmo DataMap 의 표시명->코드 역변환(getKeyValue)은 컬럼 전역 색인 first-CODE-wins 라,
    //   서로 다른 코드가 같은 표시명을 쓰면(행/Division 맥락만 다른 경우) 드롭다운엔 그 행 후보만
    //   떠도 커밋 코드는 전역 첫 코드가 될 수 있다(사용자가 고른 것과 다른 코드 저장). resolveRowComboCode
    //   가 그 행 후보 기준으로 되맞춘다 — 붙여넣기 경로(clearOutOfListComboOnPaste)의 커밋 대응판이다.
    //   아래 clearStaleCombo·registerRowParam·queueRowParamReval 보다 먼저 걸어야 그 cascade 들이
    //   바로잡힌 코드를 본다. EditTracker 직후라 최초 원본(편집 전)이 이미 기록돼 storeChange 가 M 상태를
    //   정확히 유지한다(동명 교정이 원본과 같아지면 자동으로 수정표시가 풀린다).
    const correctComboCommitHandler = (
      sender: TFlexGrid<T>,
      event: { row: number; col: number }
    ) => {
      const binding = sender.columns[event.col]?.binding ?? '';
      if (!binding) return;
      const config = layoutAppliedRef.current.find(column => column.colNm === binding);
      if (!config || config.cellCtrlObjTpCd !== CELL_CONTROL_TYPE.COMBO) return;
      const row = sender.rows[event.row]?.dataItem as WijmoRowItem | undefined;
      if (!row) return;

      const committed = row[binding];
      const insertId = insertComboId(config);
      const corrected = resolveRowComboCode(
        {
          ...config,
          dataMap: comboQueryMapRef.current[comboKeyOfColumn(config)],
          insertDataMap: insertId ? comboQueryMapRef.current[insertId] : undefined,
          rowParamRows: rowParamRowsRef.current[config.colNm],
          insertRowParamRows: insertRowParamRowsRef.current[config.colNm],
        },
        row,
        committed
      );
      if (corrected === undefined || corrected === safeString(committed).trim()) return;

      editTracker.storeChange(row as T, binding, committed, corrected);
      row[binding] = corrected;
      sender.invalidate();
    };
    grid.cellEditEnded.addHandler(correctComboCommitHandler as never);
    grid.pastedCell.addHandler(correctComboCommitHandler as never);

    // 상위 콤보를 바꿔 하위 셀 값이 드롭다운 후보 밖이 되면 비운다 (컬럼 메타 ATTRIBUTE2 종속 기준).
    //   판정은 표시(getDataMap)와 같은 규칙 — "드롭다운에 뜨는 값 = 셀에 남을 수 있는 값" 불변식.
    //   EditTracker 직후에 걸어야 원본이 이미 기록된 상태라 storeChange 가 되돌림까지 정확히 판정한다.
    const clearStaleComboCellsHandler = (
      sender: TFlexGrid<T>,
      event: { row: number; col: number }
    ) => {
      const changedBinding = sender.columns[event.col]?.binding ?? '';
      if (!changedBinding) return;
      const row = sender.rows[event.row]?.dataItem as T | undefined;
      if (!row) return;

      const stale = findStaleComboCells(
        layoutAppliedRef.current,
        comboQueryMapRef.current,
        row,
        changedBinding
      );
      if (stale.length === 0) return;

      stale.forEach(({ binding, previousValue }) => {
        editTracker.storeChange(row, binding, previousValue, '');
        (row as WijmoRowItem)[binding] = '';
      });
      sender.invalidate();
    };
    grid.cellEditEnded.addHandler(clearStaleComboCellsHandler as never);
    grid.pastedCell.addHandler(clearStaleComboCellsHandler as never);

    // 행 파라미터 콤보(PARAM10='D')가 쓸 행 조합을 조회 대상에 올린다.
    //   wijmo 가 dataItem 을 제자리 수정해 itemsSource 참조가 안 바뀌므로 이 등록이 없으면
    //   방금 입력한 값으로는 조회가 영영 안 나가고 드롭다운이 빈 채로 남는다.
    const registerRowParamHandler = (sender: TFlexGrid<T>, event: { row: number; col: number }) => {
      const touchedBinding = sender.columns[event.col]?.binding ?? '';
      if (!touchedBinding) return;
      const row = sender.rows[event.row]?.dataItem as WijmoRowItem | undefined;
      if (!row) return;
      registerTouchedRowRef.current(touchedBinding, row);
    };
    grid.cellEditEnded.addHandler(registerRowParamHandler as never);
    grid.pastedCell.addHandler(registerRowParamHandler as never);

    // 재조회형(PARAM10='D') 상위 콤보를 바꾸면 하위 셀 재검증을 큐에 담는다. findStaleComboCells 는
    //   재조회형을 제외하므로(그 후보는 클라 비교가 아니라 서버 재조회라) 위 clearStaleComboCellsHandler
    //   가 못 비운다 — 이 경로가 그 갭을 메운다. 즉시 drain 은 이미 캐시된 조합을 바로 처리하고,
    //   새 조합은 registerRowParamHandler 가 띄운 조회가 도착할 때 위 이펙트가 처리한다.
    const queueRowParamRevalHandler = (
      sender: TFlexGrid<T>,
      event: { row: number; col: number }
    ) => {
      const changedBinding = sender.columns[event.col]?.binding ?? '';
      if (!changedBinding) return;
      const row = sender.rows[event.row]?.dataItem as T | undefined;
      if (!row) return;
      // 바뀐 셀이 재조회형 하위 콤보의 종속 키가 아니면 대상 없음.
      const hasRowParamDependent = layoutAppliedRef.current.some(
        column =>
          isRowParamCombo(column) &&
          column.colNm !== changedBinding &&
          changedBinding in parseComboFilterBindings(column.attribute2)
      );
      if (!hasRowParamDependent) return;
      // 같은 행·같은 변경 중복 제거 후 추가.
      pendingRowParamRevalRef.current = pendingRowParamRevalRef.current.filter(
        entry => !(entry.row === row && entry.changedBinding === changedBinding)
      );
      pendingRowParamRevalRef.current.push({ row, changedBinding });
      drainRowParamRevalRef.current();
    };
    grid.cellEditEnded.addHandler(queueRowParamRevalHandler as never);
    grid.pastedCell.addHandler(queueRowParamRevalHandler as never);

    // 편집 중이라 미뤄둔 콤보 dataMap 을 따라잡는다 (위 pendingComboColumnsRef 주석).
    //   한 박자 미루는 이유가 둘이다 — 이 시점엔 grid.editRange 가 아직 살아 있어 그대로 부르면
    //   또 건너뛴다. 그리고 화면이 cellEditEnded 에서 편집용 dataMap 을 되돌리는 경우 그 뒤에
    //   적용되어야 한다(화면 핸들러는 mount 후 등록이라 여기보다 나중에 불린다).
    const flushPendingComboDataMaps = () => {
      if (pendingComboColumnsRef.current.size === 0) return;
      const pending = new Set(pendingComboColumnsRef.current);
      globalThis.setTimeout(() => applyComboDataMaps(pending), 0);
    };
    grid.cellEditEnded.addHandler(flushPendingComboDataMaps);
    grid.pastedCell.addHandler(flushPendingComboDataMaps);

    // 편집이 시작되는 시점에도 올린다 — 편집 결과만으로는 못 메우는 경로가 있다.
    //   GridAction.addRow 는 source.splice 로 행을 끼워 넣을 뿐 React state 를 안 건드려
    //   렌더가 아예 안 난다. 그래서 신규행 조합은 렌더 시점에 읽는 itemsSource 에 안 잡히고,
    //   회사 코드를 안 채운 채 Sales Plant 를 열면 그 조합이 슬롯에 없어 드롭다운이 빈 채로 뜬다.
    //   여기서 올리면 조회가 돌아올 때 렌더가 나며 채워진다(첫 진입은 한 박자 늦을 수 있다).
    //   재렌더 폭주가 없는 근거: 이미 등록된 조합이면 훅이 prev 를 그대로 돌려준다.
    const registerRowParamOnEditHandler = (sender: TFlexGrid<T>, event: CellRangeEventArgs) => {
      // 공통 편집 가능 판정(setEditableColumns)이 이미 막은 셀이면 관여하지 않는다.
      if (event.cancel) return;
      registerRowParamHandler(sender, event);
    };

    grid.allowDragging = AllowDragging.None;
    grid.allowSorting = AllowSorting.None;
    // ⭐ Overflow 비트(8) 필수 — 없으면(ColumnsAllCells = 5) wijmo _MouseHandler._handleResizing 의
    //   `isFrozen(col) || !_canResizeOverflow()` 가드가 **항상 참**이 되어, 드래그 중 포인터가
    //   그리드 좌/우 경계를 벗어나는 순간 계산된 새 너비가 버려지고 현재 폭으로 고정된다
    //   (`a = Math.max(col.renderWidth + e, 0)`). deferResizing 이라 이 고정값이 mouseup 에
    //   그대로 커밋 → "컬럼 사이즈가 안 줄어든다" (2026-08-04 리포트).
    //   특히 우측 끝 컬럼은 핸들이 경계 ~5px+스크롤바 폭 안에 있어 시작부터 걸린다.
    //   ColumnsAllCellsOverflow(13) = 리사이즈가 그리드 폭을 넘어도 허용(가로 스크롤로 처리).
    grid.allowResizing = AllowResizing.ColumnsAllCellsOverflow;
    grid.deferResizing = true;
    grid.selectionMode = selectionMode as SelectionMode;
    // 세로 병합 셀 복사/붙여넣기 보정
    grid.expandSelectionOnCopyPaste = false;
    // 커스텀 MergeManager 는 여기서 직접 할당한다(prop copy 경로 금지 — 위 destructure 주석).
    if (mergeManager) grid.mergeManager = mergeManager;
    else if (allowMerging !== AllowMerging.None) grid.mergeManager = new CustomMergeManager(grid);
    // ⭐ rowHeader corner(No/Status) 세로병합 — 화면이 mergeManager 를 커스텀으로 덮어써도
    //   기존 매니저를 감싸 TopLeft 병합만 보강(위임 데코레이터). 공통 grid 전체 corner 병합 일관.
    ensureTopLeftMergeManager(grid);

    grid.formatItem.addHandler((_sender, e) => formatEditableColumns(grid, e, useCheckbox));
    grid.formatItem.addHandler(formatSortableColumns);
    // setCellTooltip(아래, 조건부 등록) 보다 반드시 먼저 걸어야 한다 — 그쪽이 event.cell.textContent
    //   를 그대로 읽어 title 로 쓰므로, 뒤에 걸면 셀 텍스트는 비워지는데 툴팁엔 원본 코드가 남는다.
    grid.formatItem.addHandler((_sender, e) =>
      formatPendingComboColumns(grid, e, pendingComboBindingsRef)
    );
    // 텍스트 셀(FPText/FPTextBox)로 내려온 숫자 원본값의 천단위 콤마 제거 — 표시만 교정.
    //   setCellTooltip 보다 먼저 등록해야 툴팁도 콤마 없는 텍스트를 읽는다.
    grid.formatItem.addHandler((_sender, e) => formatTextTypeColumns(grid, e));
    // 센티널 값('/' 단독) 전역 숨김 — 표시 텍스트만 비운다(저장값은 '/' 유지).
    //   setCellTooltip 보다 먼저 등록해야 툴팁도 비운 텍스트를 읽는다.
    grid.formatItem.addHandler((_sender, e) => formatSentinelColumns(grid, e));

    // 포커스 행 표시(No 컬럼) 갱신 - selection 만 바뀌면 RowHeader 셀의 바인딩 데이터는
    //   안 바뀌므로 Wijmo 가 formatItem(paintRowNoSelectionStyle)을 자동 재호출하지 않는다.
    //   종전엔 refresh(false) 로 전체 패널(넓은 데이터 셀 포함)을 다시 그렸는데, 넓은 그리드
    //   (예: SCP0005 39컬럼·셀콤보 10)에서 방향키를 누르고 있으면 매 선택 이동마다 전체 리페인트가
    //   나 버벅였다(2026-10-21 리포트). 선택에 따라 바뀌는 건 No 표시가 걸리는 '행'들뿐이므로,
    //   직전·현재 선택 행을 덮는 범위의 RowHeader 패널만 refreshRange 로 다시 그린다 — 넓은
    //   데이터 셀은 건드리지 않는다. 같은 행 내 좌우 이동(선택 행 집합 불변)은 다시 그릴 게 없어
    //   건너뛴다. 데이터 셀의 네이티브 선택 하이라이트(wj-state-selected)는 wijmo 가 따로 관리하므로
    //   이 축소와 무관하다.
    const selectedRowBounds = (): { min: number; max: number } | null => {
      let min = Infinity;
      let max = -Infinity;
      for (const range of grid.selectedRanges) {
        if (!range.isValid) continue;
        min = Math.min(min, range.topRow);
        max = Math.max(max, range.bottomRow);
      }
      return max < 0 ? null : { min, max };
    };
    let prevSelectedRowBounds: { min: number; max: number } | null = null;
    grid.selectionChanged.addHandler(() => {
      const curr = selectedRowBounds();
      const prev = prevSelectedRowBounds;
      prevSelectedRowBounds = curr;
      // 선택 행 집합이 그대로면(같은 행 내 좌우 이동) No 표시가 안 바뀌므로 건너뛴다.
      if (curr && prev && curr.min === prev.min && curr.max === prev.max) return;
      // 직전 행(해제) + 현재 행(강조)을 모두 덮는 범위. 화면에 렌더된 행만 DOM 이 있으므로
      //   뷰포트로 클램프해 점프 선택(Ctrl+End 등)에도 비용을 고정한다.
      let lo = Math.min(prev?.min ?? Infinity, curr?.min ?? Infinity);
      let hi = Math.max(prev?.max ?? -Infinity, curr?.max ?? -Infinity);
      if (!Number.isFinite(lo) || !Number.isFinite(hi)) return;
      const vr = grid.viewRange;
      lo = Math.max(lo, vr.topRow);
      hi = Math.min(hi, vr.bottomRow);
      if (hi < lo) return;
      const rightCol = Math.max(0, grid.rowHeaders.columns.length - 1);
      grid.refreshRange(new CellRange(lo, 0, hi, rightCol), grid.rowHeaders);
    });

    setEditableColumns(grid);
    // 위 setEditableColumns 뒤에 걸어야 한다 — wijmo Event 는 등록 순서대로 부르므로 앞에 걸면
    //   편집 가능 판정이 event.cancel 을 세우기 전에 돌아 그 가드가 무의미해진다.
    grid.beginningEdit.addHandler(registerRowParamOnEditHandler as never);

    // 셀에 포커스가 닿는 시점에 미리 올린다 — 편집 진입 전에 조회를 걸어 드롭다운이 첫 열림부터
    //   차 있게 한다. beginningEdit 만 있으면 조회가 편집 시작과 동시에 나가 첫 열림이 빈다.
    //   클릭과 화살표 이동 양쪽에서 뜨고, 이미 등록된 조합이면 훅이 prev 를 그대로 돌려주므로
    //   셀을 옮겨 다녀도 새 조합에서만 렌더가 난다.
    grid.selectionChanged.addHandler(registerRowParamHandler as never);
    setMoveCellByTab(grid);
    if (sortingEnabled) setSortableColumnHeaderClick(grid);
    setMoveByMetakey(grid, staticColumns.length);
    setHandleUppercase(grid);

    // 선택 영역 요약 — 커서 툴팁 대신 전체 화면 오른쪽 하단의 전역 단일 상태바(AS-IS 파리티)에 표시한다.
    //   선택이 바뀔 때마다 이 그리드가 전역 바를 점유해 요약을 띄우고(React 재렌더 없이 명령형), 선택이
    //   1셀 이하로 비면 자기가 owner 일 때 숨긴다 — 여러 그리드가 있어도 마지막에 선택한 그리드 하나만 보인다.
    //   집계는 _showAreaInfo(selectedRanges 전체: Ctrl 비연속·빈 셀 포함)로 getSelectionSummaryHTML 이 담당.
    if (useSummaryTooltip) {
      const updateSummaryBar = () => setGlobalSummary(grid, getSelectionSummaryHTML(grid));
      grid.selectionChanged.addHandler(updateSummaryBar);
      grid.cellEditEnded.addHandler(updateSummaryBar);
      grid.pastedCell.addHandler(updateSummaryBar);
      // 그리드를 벗어나면(다른 탭/영역으로) 자기 요약은 접는다 — 전역 바가 숨은 탭 요약을 물고 있지 않게.
      grid.lostFocus.addHandler(() => clearGlobalSummaryIfOwner(grid));
    }
    if (useCellTooptip) setCellTooltip(grid);
    if (useAggregationRow) setAggregationRow(grid, aggregationRowPlacement);
    if (useCheckbox) {
      setCheckbox(grid);
      // wijmo Selector 부착이 selectionMode 를 Cell 로 강제해 Ctrl+클릭/드래그 범위 선택이
      //   막힌다 — 체크박스 개별 클릭 선택은 그대로 둔 채 범위 선택만 복원한다. useCheckbox
      //   그리드 전부(호출부마다 반복 안 해도) 여기 한 곳에서 자동 적용.
      grid.selectionMode = SelectionMode.MultiRange;
    }
    if (useResultColumns) setResultColumn(grid);

    if (!isReadOnly && !hideStatusColumn)
      grid.rowHeaders.columns.push(new Column({ align: 'center' }));
    grid.rowHeaders.columns[0].width = initialIndexRowHeaderWidth;
    /**
     * TODO: wijmo 객체와 hostElement의 렌더링 시점 차이로 인해 hostElement 등에 핸들러를 추가하는 경우 다음과 같이 ref로 적용하였음.
     * keyboard event, mouse event 등은 다음과 같이 새로 추가하여 ref로 관리하는 방식 사용 필요 - 강민재
     */
    grid.hostElement.addEventListener('dblclick', e => dblClickRef.current?.(e));
    grid.hostElement.addEventListener('click', e => clickRef.current?.(e));
    grid.hostElement.addEventListener('click', e => openComboDropDownOnClick(grid as TFlexGrid, e));

    // 셀 선택 상태(편집기 없음)의 붙여넣기. wijmo 는 Ctrl+V 를 Clipboard.paste 로 처리하는데
    //   그 구현이 숨은 textarea + document.execCommand('paste') 라 Chromium 이 차단한다
    //   (페이지가 임의로 클립보드를 읽는 것을 막는다. copy 는 허용돼 Ctrl+C 는 정상).
    //   그래서 더블클릭으로 편집기를 연 뒤에는(네이티브 input) 되고 선택만 한 상태에서는 안 됐다.
    //
    //   필수: wijmo 의 Ctrl+V 처리를 **캡처 단계에서 먼저 끊는다**. 그대로 두면 wijmo 가 keydown
    //   시점에 그리드 **바깥**(hostElement 조상)에 임시 textarea 를 만들어 포커스를 옮기고, 브라우저는
    //   paste 를 그 textarea 로 보낸다 - 아래 리스너까지 오지 않는다(2026-09-07 실측:
    //   paste target = TEXTAREA[wj-clipboard], 그리드 밖). 끊어 두면 포커스가 그리드에 남아
    //   paste 가 hostElement 로 온다.
    //   편집 중에는 끊지 않는다 - 그때는 편집기(input)가 네이티브로 받아야 하고, 캡처 단계에서
    //   막으면 그 input 까지 이벤트가 못 간다.
    grid.hostElement.addEventListener(
      'keydown',
      event => {
        const isPasteKey = event.code === 'KeyV' || event.key === 'v' || event.key === 'V';
        if (!isPasteKey || !(event.ctrlKey || event.metaKey) || event.altKey) return;
        if (grid.isReadOnly || grid.activeEditor) return;
        event.stopImmediatePropagation();
      },
      true
    );

    //   paste 이벤트는 사용자 제스처로 오는 신뢰된 이벤트라 clipboardData 를 바로 읽을 수 있다.
    grid.hostElement.addEventListener('paste', event => {
      // 편집 중이면 네이티브 붙여넣기가 편집기에 직접 들어간다 - 건드리지 않는다.
      if (grid.isReadOnly || grid.activeEditor) return;
      const text = event.clipboardData?.getData('text/plain');
      if (!text) return;
      event.preventDefault();

      // 병합 셀은 좌상단 좌표에만 쓸 수 있다 - wijmo setClipString 의 셀 루프가
      //   `getMergedRange` 로 좌상단이 아닌 좌표를 **조용히 건너뛴다**. 화면에는 병합 블록이 한 칸으로
      //   보이므로 사용자가 그 안 어느 행을 눌렀는지는 알 수 없다 - 좌상단으로 보정해서 넘긴다
      //   (2026-09-07 실측: 병합 0,4~2,4 인데 선택이 1,4 라 붙여넣기가 무동작이었다).
      const selection = grid.selection;
      const merged = grid.getMergedRange(grid.cells, selection.row, selection.col, false);
      const target =
        merged && (merged.topRow !== selection.row || merged.leftCol !== selection.col)
          ? new CellRange(merged.topRow, merged.leftCol)
          : undefined;
      grid.setClipString(text, target);
    });

    // ⭐ 공통 컨텍스트(우클릭) 메뉴 — 헤더: Pin/Filter/Sort/Autosize, 바디: Copy/Export.
    //   화면 전용 항목은 contextMenuItems prop 으로 주입 (ref 로 최신값 참조).
    if (useContextMenu) {
      detachContextMenuRef.current = attachGridContextMenu(grid as TFlexGrid, {
        getFilter: () => gridFilterRef?.current ?? internalFilterRef.current,
        onExport: () =>
          void runGridExport(() =>
            GridAction.excelDownload(
              grid,
              excelFileNameRef.current ?? getGridExportName(grid) ?? 'Excel File',
              useUIStore.getState().setProgress
            )
          ),
        onExportStyled: () =>
          void runGridExport(() =>
            GridAction.excelDownloadStyled(
              grid,
              excelFileNameRef.current ?? getGridExportName(grid) ?? 'Excel File',
              useUIStore.getState().setProgress
            )
          ),
        getCustomItems: context => {
          const items = contextMenuItemsRef.current;
          return typeof items === 'function' ? items(context) : items;
        },
        getLayoutItems: buildLayoutMenuItems,
        // Autosize 결과를 사용자 폭 기억에 반영 — columnGroups 재대입 시에도 폭 유지 (위 주석 참조)
        onWidthChanged: (binding, width) => userColumnWidthsRef.current.set(binding, width),
        // 컬럼 숨기기 — 런타임 상태로 파이프라인에서 적용. layoutKey 화면은 Save Layout 시 함께 저장.
        onHideColumn: binding => setHiddenColumns(prev => new Set([...prev, binding])),
        onUnhideAllColumns: () => setHiddenColumns(new Set()),
        hasHiddenColumns: () => hiddenColumnsRef.current.size > 0,
      });
    }

    // 드래그로 확정된 폭을 기억해 둔다 (위 userColumnWidthsRef 주석 참고).
    //   rowHeaders 의 No/상태 컬럼은 binding 이 없어 자연히 제외된다.
    grid.resizedColumn.addHandler((_sender, e) => {
      const column = e.getColumn();
      if (column?.binding == null) return;
      userColumnWidthsRef.current.set(column.binding, column.renderWidth);
      scheduleColumnWidthSave(column.binding);
    });
    // 헤더 다중 선택(MultiRange) 상태에서 컬럼 하나를 리사이즈하면 선택된 다른 컬럼들도
    //   같은 비율로 함께 줄어들게 한다 (기본은 드래그한 컬럼 하나만 바뀜).
    setMultiColumnResize(grid, userColumnWidthsRef);

    /**
     * 재조회로 데이터가 다시 실린 뒤, **값 필터(체크박스)**의 체크값이 **단 하나도 현재 데이터에
     * 없으면(전부 사라짐)** 그 컬럼 필터를 **통째로 해제**한다. 하나라도 남아 있으면 유지한다
     * (사용자 지시 2026-10-27).
     *
     * 왜 — 보존 필터(restoreGridFilter)는 재조회해도 유지되는데, 조회 축(division 등)이 바뀌어
     * 체크값이 **전부** 새 데이터에 없으면 ① 전 행이 걸러져 그리드가 빈 채로 뜨고(SubTitle 건수도 0)
     * ② wijmo 드롭다운은 현재 데이터의 값만 나열해 사용자가 그 체크값을 해제할 길이 없다(막다른
     * 상태). 이 "전부 사라진" 경우만 깨진 필터로 보고 컬럼 단위로 리셋한다. 일부라도 남으면 그
     * 행들이 보여 막다름이 아니므로 유지한다(부분 prune 아님 — 통째 clear 하되 트리거는 "전부 부재").
     *
     * dataMap 컬럼은 체크값이 **표시명**으로 저장되므로(판정 시 CODE→표시명 환산) 현재 데이터의
     * CODE 를 dataMap 으로 표시명으로 바꿔 유효값 집합을 만든다 → dataMap 재부착 **뒤**에 호출해야
     * 정확하다(updatedLayout 의 재부착 직후 1회). 조건 필터(contains/≥ 등)는 '목록'이 없어 제외.
     * dataMap 없이 format 만 있는 컬럼은 wijmo 가 체크값을 **서식 문자열**로 저장해 원시값 대조가
     * 어긋날 수 있어(오해제 위험) 보수적으로 건너뛴다 — 그 경우는 사용자가 Clear 버튼으로 해제한다.
     */
    const clearStaleValueFilters = () => {
      const gridFilter = getGridFilter();
      const source = grid.collectionView?.sourceCollection as readonly unknown[] | undefined;
      // 데이터가 없으면(빈 조회) 판정 보류 — 어차피 빈 화면이고 전건 비교가 무의미하다.
      if (!gridFilter || !source || source.length === 0) return;
      const toClear: ColumnFilter[] = [];
      // wijmo FlexGridFilter 는 활성 필터 배열을 공개하지 않는다 — 컬럼을 순회하며
      //   getColumnFilter(col, false)로 기존 필터만 집어온다(create=false 면 없을 때 null).
      for (let i = 0; i < grid.columns.length; i++) {
        const column = grid.columns[i];
        const binding = column?.binding;
        if (!binding) continue;
        const columnFilter = gridFilter.getColumnFilter(column, false) as ColumnFilter | null;
        const valueFilter = columnFilter?.valueFilter;
        if (!columnFilter || !valueFilter?.isActive) continue; // 값 필터만 (조건 필터 제외)
        const checked = Object.keys(valueFilter.showValues as Record<string, unknown>);
        if (checked.length === 0) continue;
        if (!column.dataMap && column.format) continue; // 서식 컬럼은 보수적 제외(위 주석)
        const valid = new Set<string>();
        for (const item of source) {
          const raw = (item as Record<string, unknown>)[binding];
          const display = column.dataMap ? column.dataMap.getDisplayValue(raw) : raw;
          valid.add(safeString(display));
        }
        // 체크값이 하나라도 현재 데이터에 있으면 유지(일부라도 보이면 막다름 아님), 단 하나도
        //   없으면(전부 사라짐) 그 컬럼 필터를 통째로 해제한다 — 사용자 결정 2026-10-27.
        if (!checked.some(value => valid.has(value))) toClear.push(columnFilter);
      }
      if (toClear.length === 0) return;
      toClear.forEach(columnFilter => columnFilter.clear());
      gridFilter.apply();
    };

    // ⭐ 다단 헤더 행 높이 — columnGroups 재적용으로 헤더 row 높이가 리셋되므로
    //   updatedLayout(매 layout refresh 후)에 재적용. 미지정(undefined) 화면은 무영향(회귀 0).
    //   guard: 이미 목표 높이면 skip → 무한 루프 방지.
    grid.updatedLayout.addHandler(() => {
      ensureTopLeftMergeManager(grid);

      // columnGroups 재대입으로 끊어진 필터-컬럼 연결 복구 (rebindFilterColumns 주석 참고).
      //   끊어진 필터가 있을 때만 동작하므로 매 레이아웃 갱신마다 불러도 안전하다.
      rebindFilterColumns(grid, getGridFilter());

      // columnGroups 재대입으로 지워진 콤보 dataMap 을 되돌린다 (폭·필터 복원과 같은 이유).
      //   wijmo 의 `set columnGroups` 는 Column 을 통째로 재생성하므로 붙여둔 dataMap 이 사라진다.
      //   적용 이펙트는 구조 변경 1회당 1회만 도는데, 그 1회가 재생성보다 먼저 끝나면 되돌릴 기회가
      //   없어 콤보 컬럼이 통째로 텍스트로 떨어진다 (2026-09-02 행추가 리포트 — 행추가 렌더에서
      //   staticColumns 참조가 바뀌는 화면이 그 경우다).
      //   guard: 캐시한 인스턴스와 같으면 skip → updatedLayout 무한 루프 방지.
      let dataMapReattached = false;
      appliedDataMapsRef.current.forEach((dataMap, binding) => {
        const column = grid.getColumn(binding);
        if (!column || column.dataMap === dataMap) return;
        // 화면이 커스텀 dataMap 을 얹은 컬럼(예: DMF0006 Team = buildTeamDataMap)은 건드리지 않는다.
        //   이 복구는 columnGroups 재대입으로 dataMap 이 **지워진(null)** 경우만 되돌리는 안전망이다.
        //   현재 dataMap 이 다른 유효 맵이면 화면 override 이므로 덮으면 서로 되돌리며 무한 refresh
        //   루프가 된다(refresh→finishEditing 매 프레임 → 신규행 콤보 드롭다운이 열렸다 닫힘).
        if (column.dataMap) return;
        // 편집 중 컬럼은 화면이 스왑한 편집 전용 dataMap 을 덮지 않는다 — 편집 종료 후 따라잡는다.
        if (grid.columns.indexOf(column) === (grid.editRange?.col ?? -1)) {
          pendingComboColumnsRef.current.add(binding);
          return;
        }
        column.dataMap = dataMap;
        dataMapReattached = true;
      });

      // dataMap 컬럼의 값필터(ValueFilter)는 판정 시 행의 원시 CODE 를 dataMap 으로 표시명으로
      //   바꿔 체크값(표시명으로 저장됨)과 비교한다 → 판정 시점에 dataMap 이 붙어 있어야 매칭된다.
      //   그런데 재조회(columnGroups 재대입)로 dataMap 이 지워진 상태에서 보존 필터가 먼저
      //   재적용되면(위 rebindFilterColumns / itemsSourceChanged 의 restoreGridFilter) CODE↔표시명
      //   불일치로 전 행이 제외돼 "데이터는 왔는데 0건" 이 된다(DMF0082 Measure 필터 실사고).
      //   dataMap 을 방금 다시 붙였고 활성 필터가 있으면 필터를 한 번 다시 평가한다. 재부착은 위
      //   가드(이미 같은 맵이면 skip)로 1회성이라 다음 패스에서 반복되지 않는다(무한 루프 없음).
      if (dataMapReattached && grid.collectionView?.filter) grid.collectionView.refresh();

      // 재조회 직후 1회 — 현재 데이터에 없는 체크값이 남은 값필터를 정리한다(dataMap 재부착 뒤라야
      //   표시명 대조가 정확). one-shot 플래그라 매 updatedLayout 마다 돌지 않고, 플래그를 먼저
      //   끈 뒤 호출하므로 apply()→invalidate→재진입이 있어도 루프가 없다.
      if (staleValueFilterCheckPending) {
        staleValueFilterCheckPending = false;
        clearStaleValueFilters();
      }

      // columnGroups 재대입으로 되돌아간 폭을 사용자가 조정한 값으로 복원.
      //   guard: 이미 목표 폭이면 skip → updatedLayout 무한 루프 방지.
      userColumnWidthsRef.current.forEach((width, binding) => {
        const column = grid.getColumn(binding);
        if (column && column.width !== width) column.width = width;
      });

      // columnGroups 재대입으로 되돌아간 F3(GridAction.toggleColumnSort) allowSorting 을 복원.
      //   재대입은 Column 을 통째로 재생성해 메타 기본값(대개 false)으로 돌아간다 — 방치하면
      //   방금 F3 로 켠 정렬 스위치가 조용히 꺼져 재클릭이 씹히고, 동적(주차) 컬럼처럼 재대입이
      //   잦은 화면에서 정렬 화살표가 마지막 방향에 멈춘 것처럼 보인다(사용자 보고 2026-09-04).
      const sortState = grid as unknown as {
        _userSortEnabledBindings?: Set<string>;
        _userSortIconPendingBindings?: Set<string>;
      };
      sortState._userSortEnabledBindings?.forEach(binding => {
        const column = grid.getColumn(binding);
        if (column && !column.allowSorting) column.allowSorting = true;
      });

      const h = headerRowHeightRef.current;
      if (h == null) return;
      const headerRows = grid.columnHeaders?.rows;
      if (!headerRows || headerRows.length === 0) return;
      if (Math.round(headerRows.defaultSize) === h) return;
      headerRows.defaultSize = h;
    });

    // 상위에서 넘긴 initialized 는 내부 설정이 모두 끝난 뒤 마지막에 호출한다.
    initialized?.(grid as TFlexGrid);
  };

  // 팝업(다이얼로그 스코프) 안의 그리드에만 F3(Sort)/F4(Filter)를 자동 등록.
  // 메인화면 그리드는 scopeId === null 이라 등록하지 않는다(SubTitle이 담당).
  useEffect(() => {
    if (scopeId === null) return;

    const hotkeyHandler = (keyboardEvent: KeyboardEvent) => {
      // 현재 활성(최상위) 다이얼로그의 그리드에서, 그리고 그 그리드가 포커스일 때만 동작.
      if (!useDialogStore.getState().isActiveScope(scopeId)) return;
      const grid = internalGridRef.current;
      if (!grid?.containsFocus()) return;

      if (keyboardEvent.key === 'F3') {
        GridAction.toggleColumnSort(grid);
      } else if (keyboardEvent.key === 'F4') {
        const filter = gridFilterRef?.current ?? internalFilterRef.current;
        if (!filter) return;
        // F4에서 wijmo 기본 동작(datamap)이 열리므로 캡처 단계에서 차단 (SubTitle과 동일)
        keyboardEvent.preventDefault();
        keyboardEvent.stopImmediatePropagation();
        GridAction.toggleColumnFilter(grid, filter);
      }
    };

    globalThis.window.addEventListener('keydown', hotkeyHandler, true);
    return () => globalThis.window.removeEventListener('keydown', hotkeyHandler, true);
  }, [scopeId, gridFilterRef]);

  return (
    <>
      <FlexGrid
        style={{
          // flex 부모(페이지 .view 등) 안에서는 flex:1 1 0 이 우선 적용되어 "남은 높이"를 채우고,
          // block 부모(모달의 고정 높이 wrapper 등) 안에서는 flex 가 무시되고 height:100% 가 적용된다.
          // minHeight:0 은 flex 컨테이너에서 내용만큼 늘어나 페이지가 스크롤되는 것을 방지(스크롤은 그리드 내부에).
          height: '100%',
          flex: '1 1 0%',
          minHeight: 0,
        }}
        itemsSource={itemsSource}
        frozenColumns={frozenColumns}
        cloneFrozenCells
        columnGroups={columnGroups}
        initialized={handleInitialized}
        allowMerging={allowMerging}
        {...gridProps}
        isReadOnly={effectiveReadOnly}
      />
      {/* 컬럼 설정 팝업 — 컨텍스트 메뉴 Column Settings… (layoutKey 지정 그리드만) */}
      {layoutKey && (
        <ColumnLayoutModal
          open={columnSettingsOpen}
          modalClose={() => setColumnSettingsOpen(false)}
          menuId={layoutKey.menuId}
          sheetName={layoutKey.sheetName}
          columnType={layoutKey.columnType ?? 'C'}
          divisionId={layoutKey.divisionId}
          fallbackColumns={staticColumns
            .filter(column => column.visible !== false)
            .map(column => ({
              key: column.colNm,
              header: column.colLblNm ?? column.colNm,
              width: column.colWth,
            }))}
          // Default 원복 기준 = admin 메타 원본 (개인화 미적용 staticColumns)
          defaultSettings={toColumnLayoutSettings(staticColumns)}
          leftTitle='Invisible'
          rightTitle='Visible'
          onSave={handleColumnSettingsSave}
        />
      )}
    </>
  );
};

export const DataGrid = memo(DataGridComp) as typeof DataGridComp;
