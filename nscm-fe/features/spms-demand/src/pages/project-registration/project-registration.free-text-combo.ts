import type { CellEditEndingEventArgs, CellRangeEventArgs, FlexGrid } from '@mescius/wijmo.grid';

import type { EditTracker } from '@foundation/utils';

// 후보 밖 값도 친 그대로 남기는 콤보 컬럼 — 고객(END_CUSTOMER).
//   PKG 조회가 NVL(END_CUSTOMER_NAME, END_CUSTOMER) 라 마스터에 없는 값도 재조회 시 그대로 보인다.
const FREE_TEXT_COMBO_BINDINGS: ReadonlySet<string> = new Set(['END_CUSTOMER']);

/**
 * 콤보 셀에 후보에 없는 값을 타이핑해도 그 값을 셀에 남긴다 (SDM1010 고객 컬럼).
 *
 * wijmo 는 CODE≠NAME DataMap 에서 후보 밖 텍스트를 setCellData 가 거부해 원래 값으로 되돌린다.
 *   DataMap.isEditable 은 displayMemberPath==selectedValuePath 일 때만 통하므로 여기선 못 쓴다.
 *   그래서 편집기 텍스트를 기억했다가 cellEditEnded 에서 행에 직접 써 넣는다.
 *
 * 텍스트는 편집기 'input' 이벤트의 마지막 값으로 본다. 타이핑·자동완성·드롭다운 선택은 모두
 *   input 을 발생시키지만, 커밋 직전 공용 restoreCanonicalComboText(대소문자 복원)와 wijmo 의
 *   "드롭다운 선택값 앞부분 일치 → 그 항목 커밋" 은 input 없이 값을 바꾼다 — 자동완성 꼬리를
 *   지우고 확정한 "LG" 가 "LGES" 로 바뀌지 않게 하려면 input 값이 기준이어야 한다.
 *
 * 그 행 후보(표시명·코드, 대소문자 무시)와 같으면 손대지 않는다 — 정상 콤보 경로.
 * 붙여넣기는 대상이 아니다 (공용 DataGrid 가 후보 밖 붙여넣기를 비운다).
 * initialized 에서 호출 — 공용 EditTracker 의 cellEditEnded 뒤에 돌아야 원본 기록이 맞다.
 */
export const allowFreeTextCombo = <T extends WijmoRowItem>(
  grid: FlexGrid<T>,
  getEditTracker: () => EditTracker<T> | undefined
) => {
  let typedText: string | null = null;
  let pending: { row: number; col: number; text: string } | null = null;

  const handlePrepare = (sender: FlexGrid<T>, event: CellRangeEventArgs) => {
    typedText = null;
    pending = null;
    if (!FREE_TEXT_COMBO_BINDINGS.has(sender.columns[event.col]?.binding ?? '')) return;
    const editor = sender.activeEditor;
    if (!editor) return;
    editor.addEventListener('input', () => {
      typedText = editor.value;
    });
  };

  const handleEditEnding = (sender: FlexGrid<T>, event: CellEditEndingEventArgs) => {
    pending = null;
    if (event.cancel || typedText == null) return;
    const column = sender.columns[event.col];
    if (!column || !FREE_TEXT_COMBO_BINDINGS.has(column.binding ?? '')) return;
    const dataMap = column.dataMap;
    if (!dataMap) return; // 후보 0건이면 콤보가 없어 이미 자유 입력이다

    const text = typedText.trim();
    if (text === '') return; // 지움은 wijmo 기본 처리

    const row = sender.rows[event.row]?.dataItem as T | undefined;
    const lowered = text.toLowerCase();
    const isCandidate = dataMap.getDisplayValues(row).some(name => {
      const trimmedName = String(name ?? '').trim();
      if (trimmedName.toLowerCase() === lowered) return true;
      const code = String(dataMap.getKeyValue(trimmedName) ?? '').trim();
      return code !== '' && code.toLowerCase() === lowered;
    });
    if (!isCandidate) pending = { row: event.row, col: event.col, text };
  };

  const handleEditEnded = (sender: FlexGrid<T>, event: CellEditEndingEventArgs) => {
    const target = pending;
    pending = null;
    typedText = null;
    if (!target || event.cancel || target.row !== event.row || target.col !== event.col) return;
    const binding = sender.columns[event.col]?.binding ?? '';
    const row = sender.rows[event.row]?.dataItem as T | undefined;
    if (!binding || !row) return;

    const record = row as WijmoRowItem;
    const previous = record[binding];
    if (previous === target.text) return;
    getEditTracker()?.storeChange(row, binding, previous, target.text);
    record[binding] = target.text;
    sender.invalidate();
  };

  grid.prepareCellForEdit.addHandler(handlePrepare as never);
  grid.cellEditEnding.addHandler(handleEditEnding as never);
  grid.cellEditEnded.addHandler(handleEditEnded as never);
};
