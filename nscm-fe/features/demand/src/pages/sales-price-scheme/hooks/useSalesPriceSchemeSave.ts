import type { FlexGrid } from '@mescius/wijmo.grid';
import { type MutableRefObject, useRef, useState } from 'react';

import { apiClient } from '@foundation/apis';
import { BUTTON_TYPE, CRUD_TYPE } from '@foundation/constants';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { useSaveWithValidation } from '@shared/hooks';
import { useMessageStore } from '@shared/stores';

import { MENU_ID, MSG, SHEETS } from '../sales-price-scheme.constants';
import type { SalesPriceSchemeRow, SavePayload } from '../sales-price-scheme.types';
import { showAlert, toSavePayload } from '../utils/sales-price-scheme.util';

interface Params {
  gridRef: MutableRefObject<FlexGrid<SalesPriceSchemeRow> | null>;
  editTrackerRef: MutableRefObject<EditTracker<SalesPriceSchemeRow> | undefined>;
  staticColumns: RawFlexGridColumnConfig[];
  // 조회한 Version — 저장 인자 versionNo 로 보낸다(Current 가 아니면 프로시저가 MSG01519 로 막는다).
  versionNo: string;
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

// 그리드 Save (설계서 [개요] grid-1 수정 · 저장). 고친 행만 보내고, 값 검사(82 · Current · 숫자 · 사유 200자 · 키)는
//   프로시저가 한다 — 하나라도 걸리면 한 행도 저장하지 않는다(설계서 [메시지 · 검증]).
//   계산 칸(PRICE · Match · Difference)은 프로시저가 저장 때 다시 계산해 기록한다.
export const useSalesPriceSchemeSave = ({
  gridRef,
  editTrackerRef,
  staticColumns,
  versionNo,
  onSaved,
}: Params) => {
  const { t } = useTranslation();
  const { saveWithValidation } = useSaveWithValidation();
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);

  const submit = async (rows: SalesPriceSchemeRow[]) => {
    const confirmed = await useMessageStore
      .getState()
      .setAlert({ type: 'confirm', content: t(MSG.CONFIRM_SAVE, '_저장 하시겠습니까?') });
    if (!confirmed) return;

    savingRef.current = true;
    setSaving(true);
    try {
      const result = await postSave(
        toSavePayload(rows, versionNo),
        t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.')
      );
      if (!result.ok) {
        showAlert(result.message);
        return;
      }
      useMessageStore
        .getState()
        .setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다.') });
      editTrackerRef.current?.clearChanges();
      // 같은 조건으로 다시 조회한다(설계서 [메시지 · 검증] MSG00002 처리).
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
    const allRows = (g.collectionView?.sourceCollection as SalesPriceSchemeRow[] | undefined) ?? [];
    // 행 추가 · 삭제가 없는 화면이라 저장 대상은 고친 행(M)뿐이다(설계서 [사업부별 분기] G7).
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
