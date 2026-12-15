import type { FlexGrid } from '@mescius/wijmo.grid';
import { type MutableRefObject, useRef, useState } from 'react';

import { CRUD_TYPE } from '@foundation/constants';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { useSaveWithValidation } from '@shared/hooks';
import { useMessageStore } from '@shared/stores';

import { MSG } from '../ampc.constants';
import type { AmpcRow, CellMeta } from '../ampc.types';
import { buildSaveEntries, postSave, toSavePayload } from '../utils/ampc.save';
import { showAlert } from '../utils/ampc.util';

interface Params {
  gridRef: MutableRefObject<FlexGrid<AmpcRow> | null>;
  editTrackerRef: MutableRefObject<EditTracker<AmpcRow> | undefined>;
  staticColumns: RawFlexGridColumnConfig[];
  cellMeta: Map<string, CellMeta>;
  onSaved: () => void;
}

// 그리드 Save (설계서 [개요] grid-1 수정 · 저장 · 삭제). 바뀐 월 칸만 보내고, 값 검사는 프로시저가 한다
//   (82 · 숫자 · 0 이상 · 한 쌍 · Share 금액 ≤ 수령금액 — 하나라도 걸리면 한 칸도 저장하지 않는다).
//   비율 · Total 은 화면에서 다시 계산하지 않는다 — 저장 뒤 다시 조회할 때 반영된다(사용자 결정 2026-12-10).
export const useAmpcSave = ({ gridRef, editTrackerRef, staticColumns, cellMeta, onSaved }: Params) => {
  const { t } = useTranslation();
  const { saveWithValidation } = useSaveWithValidation();
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);

  const submit = async (allRows: AmpcRow[]) => {
    const entries = buildSaveEntries(allRows, editTrackerRef.current?.getOriginalValues(), cellMeta);
    if (entries.length === 0) {
      useMessageStore
        .getState()
        .setToast({ type: 'error', message: t(MSG.NO_CHANGES, '_수정한 내용이 없습니다.') });
      return;
    }
    const confirmed = await useMessageStore
      .getState()
      .setAlert({ type: 'confirm', content: t(MSG.CONFIRM_SAVE, '_저장 하시겠습니까?') });
    if (!confirmed) return;

    savingRef.current = true;
    setSaving(true);
    try {
      const result = await postSave(toSavePayload(entries), t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'));
      if (!result.ok) {
        showAlert(result.message);
        return;
      }
      useMessageStore
        .getState()
        .setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다.') });
      editTrackerRef.current?.clearChanges();
      onSaved();
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const handleSave = () => {
    if (savingRef.current) {
      showAlert(t(MSG.BUSY, '_이전 작업이 아직 실행 중입니다. 잠시 후 다시 시도해주세요.'));
      return;
    }
    const g = gridRef.current;
    if (!g) return;
    g.finishEditing();
    const allRows = [...((g.collectionView?.sourceCollection as AmpcRow[] | undefined) ?? [])];
    // 행 추가가 없는 화면이라 저장 대상은 고친 줄(M)뿐이다.
    const targetRows = allRows.filter(r => r.CRUD_TYPE === CRUD_TYPE.MODIFY);
    if (targetRows.length === 0) {
      useMessageStore
        .getState()
        .setToast({ type: 'error', message: t(MSG.NO_CHANGES, '_수정한 내용이 없습니다.') });
      return;
    }
    // 필수값(메타 M · IM, 라벨 *) 검증 — 이 화면은 필수 칸이 없지만 공용 경로를 거친다(STR-23).
    saveWithValidation(targetRows, staticColumns, () => void submit(allRows), targetRows);
  };

  return { handleSave, saving };
};
