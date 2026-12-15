import {
  type ClipboardEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { CustomDialog } from '@shared/components';
import { Button } from '@shared/lges';
import { FileExceldownloadIcon } from '@shared/lges-icons';

import { toText } from '../../../lib/call-proc';
import {
  DOE,
  DOE_BOLD_ON,
  DOE_DEFAULT_COLS,
  DOE_DEFAULT_ROWS,
  LBL,
} from '../confirm-spec.constants';
import type { DoeCellRow } from '../confirm-spec.types';
import {
  type DoeBox,
  type DoePoint,
  emptyDoeCell,
  emptyDoeSheet,
  expandToMerges,
  mergeKeyOf,
  nextColId,
  nextRowId,
  parseClipboardMatrix,
  removeDoeAxes,
  stepDoeCell,
  toCellStyle,
  toClipboardText,
  toDoeMatrix,
} from '../utils/confirm-spec.pivot';

import { downloadDoeExcel } from './doeExcel';
import styles from './DoeSheetPopup.module.scss';

// ⭐ SDM2030 [2. DOE 상세] 팝업 — 설계서 [DOE 상세 팝업] 시트 / 목업 [DOE] 시트.
//   커서 1행 = 행렬 1칸이라 공용 DataGrid(컬럼 고정 그리드)가 아니라 Pivot 표를 직접 그린다
//   (셀마다 배경색·글자색·정렬·굵기·너비가 다르고, 가로/세로 병합이 데이터 지시라서).
//   확인 사항 대응:
//     1.1 Pivot Grid / 1.2 COL_COLOR / 1.3 COL_ALIGN / 1.4 COL_WIDTH(1.4.1 맨 위 행 값) /
//     1.5 FONT_COLOR / 1.6 FONT_BOLD / 1.7 COL_MERGE / 1.8 ROW_MERGE(1.8.1 동시 적용) / 1.9 엑셀 붙여넣기
//     2. 행추가 / 3. 열추가 (+ 행제거 / 열제거 — 2026-09-16 사용자 요청. 실제로 고른 칸이 걸친 축만 삭제 — 병합 확장 전 사각형 기준)
//     4. 기능 버튼(셀 색·글자 색·정렬·BOLD·Col 병합·Row 병합·엑셀 다운로드)
//     5.1 저장은 입력/수정/삭제 상관없이 전 행렬 전송 / 5.2 병합 값은 시작 셀 "ROW_ID_COL_ID"
//     + Ctrl+Z / Ctrl+Y(Ctrl+Shift+Z) 되돌리기·다시실행 — 팝업 안 초안 단위 (2026-09-16 사용자 요청)
//     + Delete = 선택 칸 값 비우기 (서식·병합 유지 — 2026-09-16 사용자 요청)
//     + 첫 등록(커서 0건) = 빈 A~G × 1~16 시트 자동 생성 (2026-09-16 사용자 요청)
//     + 엑셀식 입력/이동 (2026-09-17 사용자 요청) — 클릭 = 선택만, 편집은 글자 키(덮어쓰기)·F2·더블클릭(커서)으로 시작.
//       Enter/Tab = 확정 후 아래/오른쪽, Shift 는 반대, Alt+Enter = 칸 안 줄바꿈, Esc = 편집 취소, 편집 중 Ctrl+Z = 취소.
//       화살표/Home/End(+Ctrl 끝까지, +Shift 범위 확장), Shift+클릭 = 범위, Ctrl+클릭 = 칸 추가, Ctrl+C/X = 범위 TSV.
//       ⚠ 활성 칸 td 는 편집 전에도 contentEditable + 포커스(캐럿만 숨김) — 비편집 요소에 포커스가 있으면 IME 가 꺼져
//       한글 첫 타가 raw 영문('d')으로 들어간다. 키는 스크롤 div onKeyDown 이 버블로 받아 선택 모드에선 가로챈다.

const ALIGNS = ['LEFT', 'CENTER', 'RIGHT'] as const;

/** 되돌리기 스택 최대 단계 */
const UNDO_LIMIT = 100;

// 화살표/Home/End → (dr, dc). Home/End 는 그 축 끝까지(edge), Ctrl+Home/End 는 양 축 모두
const NAV_KEYS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  Home: [0, -1],
  End: [0, 1],
};

interface Selection {
  rowId: string;
  colId: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** 조회 커서 — 팝업이 열릴 때 이 배열을 편집 초안으로 복사한다 */
  rows: DoeCellRow[];
  /** 저장 대상 그리드 ID (= 빌드 No.) */
  gridId: string;
  canEdit: boolean;
  /** 전 행렬 저장 — 성공 여부를 돌려준다 */
  onSave: (cells: DoeCellRow[]) => Promise<boolean>;
}

export const DoeSheetPopup = ({ open, onClose, rows, gridId, canEdit, onSave }: Props) => {
  const { t } = useTranslation();

  // 편집 초안 — 조회 커서의 사본 (원본 쿼리 캐시를 건드리지 않는다)
  const [cells, setCells] = useState<DoeCellRow[]>([]);
  // 선택 = 병합 박스까지 넓힌 칸들 (서식·병합 버튼 대상, 강조 표시 — 엑셀 범위 선택과 같다)
  const [selection, setSelection] = useState<Selection[]>([]);
  // ⭐ 실제로 고른 자리(마우스가 누른/지난 행·열 — 병합 확장 없음) — 행제거/열제거의 축 기준.
  //   병합 셀 위를 눌러도 그 셀 전체가 아니라 마우스가 닿은 행/열만 지운다 (2026-09-16 사용자 요청)
  const [rawSelection, setRawSelection] = useState<Selection[]>([]);
  // 편집 중인 칸 — 그 td 만 contentEditable. ref 는 이벤트 핸들러(blur/keydown 순서)가 동기로 본다
  const [editing, setEditing] = useState<Selection | null>(null);
  const editingRef = useRef<Selection | null>(null);
  // 엑셀 활성 칸(anchor = 드래그/키 이동 시작 자리, 글자 입력·Shift 범위의 기준)과 범위 반대 끝(focus)
  const anchorRef = useRef<DoePoint | null>(null);
  const focusRef = useRef<DoePoint | null>(null);

  const clearSelection = () => {
    anchorRef.current = null;
    focusRef.current = null;
    setSelection([]);
    setRawSelection([]);
  };

  // ⭐ 되돌리기/다시실행 (Ctrl+Z / Ctrl+Y·Ctrl+Shift+Z — 2026-09-16 사용자 요청).
  //   초안(cells) 스냅샷 스택. 모든 초안 변경은 commit() 을 거친다 — cellsRef 가 동기 원천이라 "편집 중 칸 blur → 그 텍스트 확정 →
  //   바로 undo" 처럼 한 이벤트 안에서 이어지는 변경도 순서가 지켜진다 (setState 함수형 업데이트는 지연 실행이라 스택 순서가 꼬인다).
  const cellsRef = useRef<DoeCellRow[]>([]);
  const undoStack = useRef<DoeCellRow[][]>([]);
  const redoStack = useRef<DoeCellRow[][]>([]);
  // undo/redo 뒤 표를 새로 그린다 — contentEditable 이 바꿔 둔 DOM 텍스트를 버리고 초안 값으로 되돌리기 위해 (tbody key)
  const [tableVersion, setTableVersion] = useState(0);

  // ⭐ 첫 등록(커서 0건, 편집 가능)이면 빈 A~G × 1~16 시트를 미리 깔아 준다 (2026-09-16 사용자 요청) — 초안 시작점이라 undo 단계 아님.
  //   조회가 끝나기 전 팝업이 먼저 열려도 rows 가 바뀌면 이 effect 가 다시 돌아 실제 데이터로 교체된다.
  useEffect(() => {
    if (!open) return;
    const copy =
      rows.length === 0 && canEdit
        ? emptyDoeSheet(gridId, DOE_DEFAULT_ROWS, DOE_DEFAULT_COLS)
        : rows.map(row => ({ ...row }));
    cellsRef.current = copy;
    undoStack.current = [];
    redoStack.current = [];
    setCells(copy);
    anchorRef.current = null;
    focusRef.current = null;
    setSelection([]);
    setRawSelection([]);
  }, [open, rows, canEdit, gridId]);

  /** 초안 변경 1단계 — 이전 스냅샷을 undo 스택에 쌓고 redo 는 비운다. update 가 같은 배열을 돌려주면 변경 없음(스택 안 쌓음) */
  const commit = (update: (prev: DoeCellRow[]) => DoeCellRow[]) => {
    const prev = cellsRef.current;
    const next = update(prev);
    if (next === prev) return;
    undoStack.current.push(prev);
    if (undoStack.current.length > UNDO_LIMIT) undoStack.current.shift();
    redoStack.current = [];
    cellsRef.current = next;
    setCells(next);
  };

  const restore = useCallback((snapshot: DoeCellRow[]) => {
    cellsRef.current = snapshot;
    setCells(snapshot);
    anchorRef.current = null;
    focusRef.current = null;
    setSelection([]);
    setRawSelection([]);
    setTableVersion(v => v + 1);
  }, []);

  const undo = useCallback(() => {
    const prev = undoStack.current.pop();
    if (!prev) return;
    redoStack.current.push(cellsRef.current);
    restore(prev);
  }, [restore]);

  const redo = useCallback(() => {
    const next = redoStack.current.pop();
    if (!next) return;
    undoStack.current.push(cellsRef.current);
    restore(next);
  }, [restore]);

  // 단축키 핸들러가 볼 최신 선택/패치 함수 (effect 재구독 없이 — 참조 고정 패턴)
  const selectionRef = useRef<Selection[]>([]);
  selectionRef.current = selection;
  const clearSelectedRef = useRef<(() => void) | null>(null);
  const cancelEditRef = useRef<(() => void) | null>(null);

  // 팝업이 열려 있고 편집 가능할 때만 단축키 (표 밖에 포커스가 있어도 — window).
  //   Ctrl+Z / Ctrl+Y: 초안 단위로 한 단계씩 되돌린다. 편집 중이면 엑셀처럼 Ctrl+Z = 그 칸 편집 취소(Esc), Ctrl+Y 는 무시.
  //   Delete: 선택(강조)된 칸 전부의 값(COL_VAL)만 비운다 — 서식·병합은 유지 (엑셀 Delete 와 같다. 2026-09-16 사용자 요청).
  //     편집 중이면 칸 안 글자 지우기(브라우저 기본).
  useEffect(() => {
    if (!open || !canEdit) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Delete') {
        if (editingRef.current || selectionRef.current.length === 0) return;
        event.preventDefault();
        clearSelectedRef.current?.();
        return;
      }
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      const isUndo = key === 'z' && !event.shiftKey;
      const isRedo = key === 'y' || (key === 'z' && event.shiftKey);
      if (!isUndo && !isRedo) return;
      event.preventDefault();
      if (editingRef.current) {
        if (isUndo) cancelEditRef.current?.();
        return;
      }
      if (isUndo) undo();
      else redo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, canEdit, undo, redo]);

  const matrix = useMemo(() => toDoeMatrix(cells), [cells]);

  const cellAt = useCallback((rowId: string, colId: string) => matrix.get(rowId, colId), [matrix]);

  const isSelected = useCallback(
    (rowId: string, colId: string) => selection.some(s => s.rowId === rowId && s.colId === colId),
    [selection]
  );

  /** 선택 셀들에 patch 를 적용한다 (없는 칸은 만들어 넣는다 — 행/열 추가 직후 대비) */
  const patchSelected = (patch: Partial<DoeCellRow>, targets: Selection[] = selection) => {
    if (targets.length === 0) return;
    commit(prev => {
      const next = [...prev];
      for (const { rowId, colId } of targets) {
        const index = next.findIndex(
          c => toText(c[DOE.ROW_ID]) === rowId && toText(c[DOE.COL_ID]) === colId
        );
        if (index >= 0) next[index] = { ...next[index], ...patch, CRUD_TYPE: 'M' } as DoeCellRow;
        else
          next.push({
            ...emptyDoeCell(gridId, rowId, colId),
            ...patch,
            CRUD_TYPE: 'I',
          } as DoeCellRow);
      }
      return next;
    });
  };

  /** 선택 칸 값 비우기 (Delete) — 한 undo 단계. 표를 새로 그려 contentEditable 이 남긴 DOM 텍스트도 함께 지운다 */
  clearSelectedRef.current = () => {
    patchSelected({ COL_VAL: '' }, selectionRef.current);
    setTableVersion(v => v + 1);
  };

  // 드래그 선택 시작 칸 (행렬 인덱스). null = 드래그 중 아님
  const dragFrom = useRef<{ r: number; c: number } | null>(null);

  // 표 밖에서 버튼을 놓아도 드래그가 끝나야 한다
  useEffect(() => {
    const stop = () => {
      dragFrom.current = null;
    };
    window.addEventListener('mouseup', stop);
    return () => window.removeEventListener('mouseup', stop);
  }, []);

  const indexOf = (rowId: string, colId: string) => ({
    r: matrix.rowIds.indexOf(rowId),
    c: matrix.colIds.indexOf(colId),
  });

  /** 칸 목록을 감싸는 사각형 (병합 확장 없음) */
  const boxOf = (points: { r: number; c: number }[]): DoeBox => ({
    r1: Math.min(...points.map(p => p.r)),
    r2: Math.max(...points.map(p => p.r)),
    c1: Math.min(...points.map(p => p.c)),
    c2: Math.max(...points.map(p => p.c)),
  });

  /** 칸 목록을 감싸는 사각형 — 걸친 병합 박스까지 넓힌다 */
  const boundsOf = (points: { r: number; c: number }[]): DoeBox =>
    expandToMerges(matrix, boxOf(points));

  /** 사각형의 전 칸 (좌상단부터 행 우선) */
  const cellsIn = (box: DoeBox): Selection[] =>
    matrix.rowIds
      .slice(box.r1, box.r2 + 1)
      .flatMap(rowId => matrix.colIds.slice(box.c1, box.c2 + 1).map(colId => ({ rowId, colId })));

  /** 두 끝점을 잇는 사각형의 전 칸 — 걸친 병합은 통째로 들어온다 (엑셀 범위 선택과 같다) */
  const rectSelection = (from: { r: number; c: number }, to: { r: number; c: number }) =>
    cellsIn(boundsOf([from, to]));

  const tableRef = useRef<HTMLTableElement>(null);

  /**
   * ⭐ 마우스가 **실제로 누른 자리** — 병합 대표 칸은 td 하나가 여러 행/열을 덮으므로, 마우스 좌표를 행(tr)·열 머리(th)의
   * 화면 위치에 대입해 span 안의 정확한 행·열 인덱스를 구한다 (행제거/열제거가 "고른 부분"만 지우기 위한 원천).
   * 일반 칸이면 그 칸. 좌표가 어느 행/열에도 안 걸리면(높이 0 행 등) 대표 칸 자리로 둔다.
   */
  const pointAt = (event: MouseEvent, rowId: string, colId: string) => {
    const at = indexOf(rowId, colId);
    const { rowSpan, colSpan } = matrix.span(rowId, colId);
    const table = tableRef.current;
    if (!table || (rowSpan === 1 && colSpan === 1)) return at;
    const point = { ...at };
    const trs = table.tBodies[0]?.rows;
    for (let r = at.r; r < at.r + rowSpan; r++) {
      const rect = trs?.[r]?.getBoundingClientRect();
      if (rect && event.clientY >= rect.top && event.clientY < rect.bottom) {
        point.r = r;
        break;
      }
    }
    const ths = table.tHead?.rows[0]?.cells; // [0] = 모서리, [i + 1] = colIds[i]
    for (let c = at.c; c < at.c + colSpan; c++) {
      const rect = ths?.[c + 1]?.getBoundingClientRect();
      if (rect && event.clientX >= rect.left && event.clientX < rect.right) {
        point.c = c;
        break;
      }
    }
    return point;
  };

  /** 한 칸 토글 (Ctrl/Shift 다중 선택) */
  const toggleCell = (prev: Selection[], rowId: string, colId: string): Selection[] =>
    prev.some(s => s.rowId === rowId && s.colId === colId)
      ? prev.filter(s => !(s.rowId === rowId && s.colId === colId))
      : [...prev, { rowId, colId }];

  /**
   * 시작 자리~현재 자리 — 강조/서식용(selection)은 걸친 병합까지 넓힌 사각형 (엑셀 범위 선택).
   * 제거용(rawSelection)은 마우스가 실제로 지난 자리(pointAt)만 감싼 사각형 — 병합은 안 넓힌다.
   */
  const selectRange = (from: DoePoint, to: DoePoint) => {
    anchorRef.current = from;
    focusRef.current = to;
    setSelection(rectSelection(from, to));
    setRawSelection(cellsIn(boxOf([from, to])));
  };

  // 드래그 중 마지막 자리 — 같은 자리에서의 mousemove 는 무시 (병합 칸 안에서 움직일 때만 자리가 바뀐다)
  const lastTo = useRef<DoePoint | null>(null);

  /** 편집 중인 칸의 마우스는 브라우저 기본(커서 옮기기·글자 선택) */
  const isEditingCell = (rowId: string, colId: string) =>
    editingRef.current?.rowId === rowId && editingRef.current?.colId === colId;

  const scrollRef = useRef<HTMLDivElement>(null);

  const tdOf = (rowId: string, colId: string) =>
    tableRef.current?.querySelector<HTMLTableCellElement>(
      `td[data-row="${rowId}"][data-col="${colId}"]`
    ) ?? null;

  const handleCellInput = (rowId: string, colId: string, value: string) => {
    commit(prev => {
      const index = prev.findIndex(
        c => toText(c[DOE.ROW_ID]) === rowId && toText(c[DOE.COL_ID]) === colId
      );
      if (index < 0) {
        if (value === '') return prev; // 빈 칸에 빈 값 — 변경 아님 (undo 단계로 안 잡는다)
        return [
          ...prev,
          { ...emptyDoeCell(gridId, rowId, colId), COL_VAL: value, CRUD_TYPE: 'I' } as DoeCellRow,
        ];
      }
      if (toText(prev[index][DOE.COL_VAL]) === value) return prev; // 값 그대로 — 변경 아님
      const next = [...prev];
      next[index] = { ...next[index], COL_VAL: value, CRUD_TYPE: 'M' } as DoeCellRow;
      return next;
    });
  };

  /** 편집 종료 — 편집 칸의 DOM 텍스트를 확정(commit). 포커스는 그대로(선택 모드) */
  const finishEdit = () => {
    const current = editingRef.current;
    if (!current) return;
    const td = tdOf(current.rowId, current.colId);
    if (td) handleCellInput(current.rowId, current.colId, td.textContent ?? '');
    editingRef.current = null;
    setEditing(null);
  };

  // 클릭 = 선택만 (편집은 글자 키/F2/더블클릭 — 엑셀). 기본 동작(캐럿 놓기·글자 드래그 선택·포커스 이동)은 막고
  //   포커스는 활성 칸 effect 가 옮긴다. 편집 중이던 칸은 먼저 확정.
  const handleCellMouseDown = (event: MouseEvent, rowId: string, colId: string) => {
    if (isEditingCell(rowId, colId)) return;
    event.preventDefault();
    finishEdit();
    const at = pointAt(event, rowId, colId);
    // Shift+클릭 = 활성 칸~누른 칸 범위 (엑셀)
    if (event.shiftKey && anchorRef.current) {
      selectRange(anchorRef.current, at);
      return;
    }
    // Ctrl+클릭 = 한 칸씩 다중 선택 토글 (병합·서식 버튼의 대상 범위). 제거용은 실제로 누른 자리
    if (event.ctrlKey || event.metaKey) {
      anchorRef.current = at;
      focusRef.current = at;
      setSelection(prev => toggleCell(prev, rowId, colId));
      setRawSelection(prev => toggleCell(prev, matrix.rowIds[at.r], matrix.colIds[at.c]));
      return;
    }
    dragFrom.current = at;
    lastTo.current = at;
    selectRange(at, at);
  };

  /** 드래그 중 — 다른 칸에 들어오거나 병합 칸 안에서 다른 행/열 자리로 움직이면 시작 자리~현재 자리 사각형으로 넓힌다 */
  const handleCellMouseMove = (event: MouseEvent, rowId: string, colId: string) => {
    const from = dragFrom.current;
    if (!from) return;
    const to = pointAt(event, rowId, colId);
    if (lastTo.current?.r === to.r && lastTo.current?.c === to.c) return;
    lastTo.current = to;
    selectRange(from, to);
  };

  /** 활성 칸(anchor) 의 병합 대표 칸 — 글자 입력·F2 대상 */
  const activeCell = (): Selection | null => {
    const anchor = anchorRef.current;
    if (!anchor) return null;
    const { r, c } = stepDoeCell(matrix, anchor, 0, 0);
    return { rowId: matrix.rowIds[r], colId: matrix.colIds[c] };
  };

  // 활성 칸 — 편집 가능하면 그 td 가 항상 contentEditable + 포커스 (IME 가 첫 타부터 붙도록). 렌더마다 anchorRef 로 계산
  const active = activeCell();

  /**
   * 편집 시작 — 활성 칸(이미 포커스·editable)을 편집 모드로. replace(글자 키/Backspace) 면 내용을 비운다 —
   *   keydown 을 막지 않았으므로 누른 글자(한글 IME 조합 포함)가 이 칸에 들어간다. 아니면(F2/더블클릭) 커서를 끝에.
   */
  const startEdit = (replace: boolean) => {
    if (!canEdit || editingRef.current || !active) return;
    const td = tdOf(active.rowId, active.colId);
    if (!td) return;
    if (replace) td.textContent = '';
    else {
      const range = document.createRange();
      range.selectNodeContents(td);
      range.collapse(false);
      const native = window.getSelection();
      native?.removeAllRanges();
      native?.addRange(range);
    }
    editingRef.current = active;
    setEditing(active);
  };

  /** 편집 취소 (Esc / 편집 중 Ctrl+Z) — DOM 텍스트를 초안 값으로 되돌린 뒤 종료 → 확정이 "변경 없음" 이 된다 */
  const cancelEdit = () => {
    const current = editingRef.current;
    if (!current) return;
    const td = tdOf(current.rowId, current.colId);
    if (td) td.textContent = toText(cellAt(current.rowId, current.colId)?.[DOE.COL_VAL]);
    finishEdit();
  };
  cancelEditRef.current = cancelEdit;

  // 활성 칸이 바뀌면(마우스/키/표 재생성) 그 td 에 포커스 — 보이게 스크롤도 된다. 읽기 전용이면 스크롤 div (키 이동만)
  const activeRowId = active?.rowId;
  const activeColId = active?.colId;
  useEffect(() => {
    if (!open || activeRowId === undefined || activeColId === undefined) return;
    const target = canEdit
      ? tableRef.current?.querySelector<HTMLElement>(
          `td[data-row="${activeRowId}"][data-col="${activeColId}"]`
        )
      : scrollRef.current;
    if (target && document.activeElement !== target) target.focus();
  }, [open, canEdit, activeRowId, activeColId, tableVersion]);

  /** 키보드 이동 — extend(Shift) 면 anchor 고정·focus 만 옮겨 범위, 아니면 활성 칸 이동 */
  const moveActive = (dr: number, dc: number, extend: boolean, edge: boolean) => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const to = stepDoeCell(matrix, extend ? (focusRef.current ?? anchor) : anchor, dr, dc, edge);
    selectRange(extend ? anchor : to, to);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const { key } = event;
    const withCtrl = event.ctrlKey || event.metaKey;
    // contentEditable 기본 서식 단축키(Ctrl+B/I/U) 차단 — 값은 텍스트뿐
    if (withCtrl && ['b', 'i', 'u'].includes(key.toLowerCase())) {
      event.preventDefault();
      return;
    }
    if (editingRef.current) {
      if (key === 'Escape') {
        event.preventDefault();
        event.stopPropagation(); // 팝업 닫힘 방지
        cancelEdit();
        return;
      }
      if (key === 'Enter' && event.altKey) {
        event.preventDefault();
        document.execCommand('insertText', false, '\n'); // 칸 안 줄바꿈 (엑셀 Alt+Enter)
        return;
      }
      if (key === 'Enter' || key === 'Tab') {
        event.preventDefault();
        finishEdit();
        const dr = key === 'Enter' && !event.ctrlKey ? (event.shiftKey ? -1 : 1) : 0;
        const dc = key === 'Tab' ? (event.shiftKey ? -1 : 1) : 0;
        moveActive(dr, dc, false, false);
      }
      return; // 화살표·Home/End·Delete·Backspace = 칸 안 커서 편집 (브라우저 기본)
    }
    if (!anchorRef.current) return;
    // 선택 모드 — 포커스는 editable td 에 있으므로 Ctrl 조합은 복사/붙여넣기/잘라내기/되돌리기(window)만 통과
    if (withCtrl) {
      if (key.toLowerCase() === 'a') {
        event.preventDefault();
        selectRange({ r: 0, c: 0 }, { r: matrix.rowIds.length - 1, c: matrix.colIds.length - 1 });
      } else if (!['c', 'v', 'x', 'z', 'y'].includes(key.toLowerCase())) event.preventDefault();
      return;
    }
    const nav = NAV_KEYS[key];
    if (nav) {
      event.preventDefault(); // 스크롤 div 기본 스크롤 방지
      const homeEnd = key === 'Home' || key === 'End';
      const dr = event.ctrlKey && homeEnd ? nav[1] : nav[0];
      moveActive(dr, nav[1], event.shiftKey, event.ctrlKey || homeEnd);
      return;
    }
    if (key === 'Tab' || key === 'Enter') {
      event.preventDefault();
      const step = event.shiftKey ? -1 : 1;
      moveActive(key === 'Enter' ? step : 0, key === 'Tab' ? step : 0, false, false);
      return;
    }
    if (!canEdit) return;
    if (key === 'F2') {
      event.preventDefault();
      startEdit(false);
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      startEdit(true);
      return;
    }
    // 글자 키 = 덮어쓰기 편집 시작. 'Process' = IME 조합 키(한글 첫 타). preventDefault 안 함 — 글자가 이 칸에 들어간다
    if (!event.altKey && (key.length === 1 || key === 'Process')) startEdit(true);
  };

  /** 선택 범위 → 클립보드 TSV (엑셀 복사). 편집 중이면 칸 안 글자 복사(브라우저 기본) */
  const handleCopy = (event: ClipboardEvent) => {
    if (editingRef.current || selection.length === 0) return;
    event.preventDefault();
    const box = boundsOf(selection.map(({ rowId, colId }) => indexOf(rowId, colId)));
    event.clipboardData.setData('text/plain', toClipboardText(matrix, box));
  };

  /** 잘라내기 = 복사 + 선택 칸 값 비우기 (서식·병합 유지 — 한 undo 단계) */
  const handleCut = (event: ClipboardEvent) => {
    if (editingRef.current || !canEdit || selection.length === 0) return;
    handleCopy(event);
    clearSelectedRef.current?.();
  };

  // ⭐ 엑셀 붙여넣기 (설계서 1.9) — 선택 셀을 좌상단으로 삼아 TSV 를 펼쳐 넣는다.
  //   행렬 밖으로 넘치는 값은 버린다 (행/열 추가는 사용자가 명시적으로 한다 — 설계서 2/3)
  const handlePaste = (event: ClipboardEvent) => {
    if (!canEdit) return;
    const text = event.clipboardData.getData('text/plain');
    if (!text) return;
    event.preventDefault();
    // 편집 중 = 칸 안 커서 자리에 글자만 (HTML 서식 없이 — 엑셀 편집 모드 붙여넣기)
    if (editingRef.current) {
      document.execCommand('insertText', false, text);
      return;
    }
    const anchor = selection[0];
    if (!anchor) return;
    const table = parseClipboardMatrix(text);
    const rowStart = matrix.rowIds.indexOf(anchor.rowId);
    const colStart = matrix.colIds.indexOf(anchor.colId);
    if (rowStart < 0 || colStart < 0) return;
    commit(prev => {
      const next = [...prev];
      table.forEach((line, r) => {
        line.forEach((value, c) => {
          const rowId = matrix.rowIds[rowStart + r];
          const colId = matrix.colIds[colStart + c];
          if (!rowId || !colId) return;
          const index = next.findIndex(
            cell => toText(cell[DOE.ROW_ID]) === rowId && toText(cell[DOE.COL_ID]) === colId
          );
          if (index >= 0)
            next[index] = { ...next[index], COL_VAL: value, CRUD_TYPE: 'M' } as DoeCellRow;
          else
            next.push({
              ...emptyDoeCell(gridId, rowId, colId),
              COL_VAL: value,
              CRUD_TYPE: 'I',
            } as DoeCellRow);
        });
      });
      return next;
    });
  };

  /** 행추가 (설계서 2.1) — 현재 열 전부에 빈 칸을 만든다 */
  const handleAddRow = () => {
    const rowId = nextRowId(matrix.rowIds);
    const colIds = matrix.colIds.length > 0 ? matrix.colIds : ['A'];
    commit(prev => [
      ...prev,
      ...colIds.map(
        colId => ({ ...emptyDoeCell(gridId, rowId, colId), CRUD_TYPE: 'I' }) as DoeCellRow
      ),
    ]);
  };

  /** 열추가 (설계서 3.1) — 현재 행 전부에 빈 칸을 만든다 */
  const handleAddColumn = () => {
    const colId = nextColId(matrix.colIds);
    const rowIds = matrix.rowIds.length > 0 ? matrix.rowIds : ['1'];
    commit(prev => [
      ...prev,
      ...rowIds.map(
        rowId => ({ ...emptyDoeCell(gridId, rowId, colId), CRUD_TYPE: 'I' }) as DoeCellRow
      ),
    ]);
  };

  // ⭐ 행제거 / 열제거 — **실제로 고른 자리**(rawSelection — 마우스가 누른/지난 행·열, 병합 확장 없음)가 걸친 축만 지운다.
  //   병합 셀 위를 누르거나 병합에 걸쳐 골라도 병합 전체가 아니라 닿은 행/열만 빠지고 병합은 남은 칸으로 줄어든다 (2026-09-16 사용자 요청).
  //   남은 축은 1..n / A.. 로 재부여. 저장이 전 행렬 전송(설계서 5.1)이라 초안에서 빠진 칸이 곧 삭제.
  //   마지막 한 축은 남긴다 — 빈 행렬은 저장 payload 가 없다.
  const selectedRowIds = [...new Set<string>(rawSelection.map(s => s.rowId))];
  const selectedColIds = [...new Set<string>(rawSelection.map(s => s.colId))];
  const canRemoveRows = selectedRowIds.length > 0 && selectedRowIds.length < matrix.rowIds.length;
  const canRemoveCols = selectedColIds.length > 0 && selectedColIds.length < matrix.colIds.length;
  const handleRemoveRows = () => {
    if (!canRemoveRows) return;
    commit(prev => removeDoeAxes(prev, { rowIds: selectedRowIds }));
    clearSelection();
  };
  const handleRemoveColumns = () => {
    if (!canRemoveCols) return;
    commit(prev => removeDoeAxes(prev, { colIds: selectedColIds }));
    clearSelection();
  };

  // 병합 대상 사각형 = 선택 칸을 감싸는 사각형 (걸친 병합까지)
  const mergeBox =
    selection.length > 0
      ? boundsOf(selection.map(({ rowId, colId }) => indexOf(rowId, colId)))
      : null;
  // 선택 범위가 병합 박스 하나와 정확히 같을 때만 "해제" — 더 넓게 고르면 기존 병합을 품어 새로 병합한다 (엑셀과 같다)
  const mergeAnchorSpan = mergeBox
    ? matrix.span(matrix.rowIds[mergeBox.r1], matrix.colIds[mergeBox.c1])
    : null;
  const isMerged =
    !!mergeBox &&
    !!mergeAnchorSpan &&
    (mergeAnchorSpan.colSpan > 1 || mergeAnchorSpan.rowSpan > 1) &&
    mergeAnchorSpan.colSpan === mergeBox.c2 - mergeBox.c1 + 1 &&
    mergeAnchorSpan.rowSpan === mergeBox.r2 - mergeBox.r1 + 1;

  /**
   * 병합/해제 한 버튼 (설계서 4.5/4.6 + 5.2).
   *  - 선택이 병합 박스 하나면 그 박스의 지시 값을 지워 푼다.
   *  - 아니면 사각형을 병합 — 가로 2칸 이상이면 COL_MERGE, 세로 2칸 이상이면 ROW_MERGE 에
   *    시작 셀 키를 심는다 (둘 다면 동시 적용 — 설계서 1.8.1). 안에 있던 기존 병합 지시 값은 덮어쓴다.
   */
  const toggleMerge = () => {
    if (!mergeBox) return;
    if (isMerged) {
      patchSelected({ COL_MERGE: '', ROW_MERGE: '' }, cellsIn(mergeBox));
      return;
    }
    const { r1, r2, c1, c2 } = mergeBox;
    if (r1 === r2 && c1 === c2) return;
    const key = mergeKeyOf(matrix.rowIds[r1], matrix.colIds[c1]);
    patchSelected(
      { COL_MERGE: c2 > c1 ? key : '', ROW_MERGE: r2 > r1 ? key : '' },
      cellsIn(mergeBox)
    );
  };

  const handleSave = () => {
    void (async () => {
      const ok = await onSave(cells);
      if (ok) onClose();
    })();
  };

  const handleExcel = () => {
    void downloadDoeExcel(matrix, `DOE_${gridId}`);
  };

  const selectedCell = selection[0] ? cellAt(selection[0].rowId, selection[0].colId) : undefined;
  const currentAlign = toText(selectedCell?.[DOE.COL_ALIGN]).trim().toUpperCase();
  const currentBold = toText(selectedCell?.[DOE.FONT_BOLD]).trim().toUpperCase() === DOE_BOLD_ON;

  return (
    <CustomDialog
      open={open}
      size={1100}
      height={640}
      disableScale
      type='modal'
      position='basic'
      handleClose={onClose}
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{`${t(LBL.DOE_TITLE, '_DOE 상세')}`}</h2>
        </div>
      }
      customContentArea={
        <div className={styles.wrapper}>
          {/* 버튼 클릭에 표 포커스를 뺏기지 않는다 (엑셀 리본처럼 — 클릭 뒤 바로 키 이동/입력). 편집 중이던 값은 먼저 확정.
              색상 input 은 포커스가 있어야 선택기가 열리므로 제외 */}
          <div
            className={styles.toolbar}
            onMouseDown={event => {
              if ((event.target as HTMLElement).tagName === 'INPUT') return;
              event.preventDefault();
              finishEdit();
            }}
          >
            {canEdit && (
              <>
                {/* 4.1 Cell 색상 / 4.2 글자 색상 — 네이티브 색상 선택기 (추가 의존성 없이 색을 고른다) */}
                <label className={styles.colorButton}>
                  셀 색상
                  <input
                    type='color'
                    onChange={event => patchSelected({ COL_COLOR: event.target.value })}
                  />
                </label>
                <label className={styles.colorButton}>
                  글자 색상
                  <input
                    type='color'
                    onChange={event => patchSelected({ FONT_COLOR: event.target.value })}
                  />
                </label>
                {/* 4.3 Text 정렬 */}
                {ALIGNS.map(align => (
                  <Button
                    key={align}
                    size='small'
                    appearance={currentAlign === align ? 'contained' : 'outlined'}
                    priority='normal'
                    onClick={() => patchSelected({ COL_ALIGN: align })}
                  >
                    {align}
                  </Button>
                ))}
                {/* 4.4 BOLD */}
                <Button
                  size='small'
                  appearance={currentBold ? 'contained' : 'outlined'}
                  priority='normal'
                  onClick={() => patchSelected({ FONT_BOLD: currentBold ? '' : DOE_BOLD_ON })}
                >
                  B
                </Button>
                {/* 4.5 Col 병합 / 4.6 Row 병합 — 한 버튼으로 병합/해제 */}
                <Button
                  size='small'
                  appearance={isMerged ? 'contained' : 'outlined'}
                  priority='normal'
                  onClick={toggleMerge}
                >
                  {isMerged ? '병합 해제' : '병합'}
                </Button>
              </>
            )}
            {/* 4.7 엑셀 다운로드 */}
            <Button
              size='small'
              appearance='outlined'
              priority='normal'
              onClick={handleExcel}
              iconComponent={<FileExceldownloadIcon />}
            />
            <div className={styles.spacer} />
            {canEdit && (
              <>
                <Button size='small' appearance='outlined' priority='normal' onClick={handleAddRow}>
                  {t(LBL.ROW_ADD, '_행추가')}
                </Button>
                <Button
                  size='small'
                  appearance='outlined'
                  priority='normal'
                  onClick={handleRemoveRows}
                  disabled={!canRemoveRows}
                >
                  {t(LBL.ROW_REMOVE, '_행제거')}
                </Button>
                <Button
                  size='small'
                  appearance='outlined'
                  priority='normal'
                  onClick={handleAddColumn}
                >
                  {t(LBL.COL_ADD, '_열추가')}
                </Button>
                <Button
                  size='small'
                  appearance='outlined'
                  priority='normal'
                  onClick={handleRemoveColumns}
                  disabled={!canRemoveCols}
                >
                  {t(LBL.COL_REMOVE, '_열제거')}
                </Button>
                <Button size='small' appearance='contained' onClick={handleSave}>
                  {t(LBL.SAVE, '_저장')}
                </Button>
              </>
            )}
          </div>

          <div
            ref={scrollRef}
            className={styles.tableScroll}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onCopy={handleCopy}
            onCut={handleCut}
            onPaste={handlePaste}
          >
            <table ref={tableRef} className={styles.pivot}>
              <thead>
                <tr>
                  <th className={styles.corner} />
                  {matrix.colIds.map(colId => (
                    <th
                      key={colId}
                      className={styles.colHead}
                      style={matrix.widths[colId] ? { width: matrix.widths[colId] } : undefined}
                    >
                      {colId}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody key={tableVersion}>
                {matrix.rowIds.map(rowId => (
                  <tr key={rowId}>
                    <th className={styles.rowHead}>{rowId}</th>
                    {matrix.colIds.map(colId => {
                      const span = matrix.span(rowId, colId);
                      if (span.hidden) return null;
                      const cell = cellAt(rowId, colId);
                      const isActive = active?.rowId === rowId && active?.colId === colId;
                      const isEditing = editing?.rowId === rowId && editing?.colId === colId;
                      return (
                        <td
                          key={colId}
                          data-row={rowId}
                          data-col={colId}
                          colSpan={span.colSpan}
                          rowSpan={span.rowSpan}
                          style={toCellStyle(cell)}
                          className={[
                            styles.cell,
                            isSelected(rowId, colId) ? styles.selected : '',
                            isEditing ? styles.editing : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          onMouseDown={event => handleCellMouseDown(event, rowId, colId)}
                          onMouseMove={event => handleCellMouseMove(event, rowId, colId)}
                          onDoubleClick={() => startEdit(false)}
                          contentEditable={canEdit && isActive}
                          spellCheck={false}
                          suppressContentEditableWarning
                          onBlur={event => {
                            handleCellInput(rowId, colId, event.currentTarget.textContent ?? '');
                            if (isEditingCell(rowId, colId)) {
                              editingRef.current = null;
                              setEditing(null);
                            }
                          }}
                        >
                          {toText(cell?.[DOE.COL_VAL])}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }
    />
  );
};
