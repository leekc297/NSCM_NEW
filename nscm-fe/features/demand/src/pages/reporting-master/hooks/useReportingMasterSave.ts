import type { FlexGrid } from '@mescius/wijmo.grid';
import { type MutableRefObject, useRef, useState } from 'react';

import { apiClient } from '@foundation/apis';
import { BUTTON_TYPE, CRUD_TYPE } from '@foundation/constants';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { useInvalidateCombos, useSaveWithValidation } from '@shared/hooks';
import { useMessageStore } from '@shared/stores';

import { MENU_ID, MSG, SEARCH_COMBO, SHEETS } from '../reporting-master.constants';
import type { ReportingMasterRow, SavePayload } from '../reporting-master.types';
import { showAlert, toSavePayload } from '../utils/reporting-master.util';

interface Params {
  gridRef: MutableRefObject<FlexGrid<ReportingMasterRow> | null>;
  editTrackerRef: MutableRefObject<EditTracker<ReportingMasterRow> | undefined>;
  staticColumns: RawFlexGridColumnConfig[];
  onSaved: () => void;
}

type SaveResult = { ok: true } | { ok: false; message: string };

// main / SAVE 직접 호출 — 저장 인자가 CLOB 이라 공용 useProcMutation({ data: rows })로는 값이 실리지 않는다
//   (BE 는 DATA_TP_CD=JVARCHAR 인자만 행 배열을 '^' 로 접는다). STR-07 예외라 실패 분기를 바로 둔다.
//   프로시저 저장 검사(-1)는 responseInterceptor 가 MSG 로 Error 를 던지고, HTTP 500/403 은 status 로 잡는다.
const postSave = async (payload: SavePayload, fallbackMessage: string): Promise<SaveResult> => {
  try {
    const res = await apiClient.post<Record<string, unknown>, SavePayload>(
      `/${MENU_ID}/${SHEETS.MAIN}/${BUTTON_TYPE.SAVE}/call-proc`,
      payload
    );
    if (res.status >= 400 || Number(res.data?.code)) {
      return { ok: false, message: res.data?.message?.trim() || fallbackMessage };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, message: e instanceof Error && e.message ? e.message : fallbackMessage };
  }
};

// 그리드 Save (설계서 [개요] grid-1 수정 · 저장). 바뀐 행만 보내고, 입력 검사는 프로시저가 한다(사용자 결정 2026-12-10).
export const useReportingMasterSave = ({ gridRef, editTrackerRef, staticColumns, onSaved }: Params) => {
  const { t } = useTranslation();
  const { saveWithValidation } = useSaveWithValidation();
  const invalidateCombos = useInvalidateCombos();
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);

  const submit = async (rows: ReportingMasterRow[]) => {
    const confirmed = await useMessageStore
      .getState()
      .setAlert({ type: 'confirm', content: t(MSG.CONFIRM_SAVE, '_저장 하시겠습니까?') });
    if (!confirmed) return;

    savingRef.current = true;
    setSaving(true);
    try {
      const result = await postSave(toSavePayload(rows), t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'));
      if (!result.ok) {
        showAlert(result.message);
        return;
      }
      useMessageStore
        .getState()
        .setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다.') });
      editTrackerRef.current?.clearChanges();
      // 조회조건 Applied Cell 목록은 저장 테이블의 고유값이라 저장 뒤 다시 받는다.
      void invalidateCombos([SEARCH_COMBO.appliedCell]);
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
    const allRows = (g.collectionView?.sourceCollection as ReportingMasterRow[] | undefined) ?? [];
    // 행 추가가 없는 화면이라 저장 대상은 고친 행(M)뿐이다.
    const targetRows = allRows.filter(r => r.CRUD_TYPE === CRUD_TYPE.MODIFY);
    if (targetRows.length === 0) {
      useMessageStore
        .getState()
        .setToast({ type: 'error', message: t(MSG.NO_CHANGES, '_수정한 내용이 없습니다.') });
      return;
    }
    // 필수값(메타 M · IM, 라벨 *) 검증 — 이 화면은 필수 칸이 없지만 공용 경로를 거친다(STR-23).
    saveWithValidation(targetRows, staticColumns, () => void submit(targetRows));
  };

  return { handleSave, saving };
};
