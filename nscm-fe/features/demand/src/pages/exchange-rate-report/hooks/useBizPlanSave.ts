import type { FlexGrid } from '@mescius/wijmo.grid';
import { type MutableRefObject, useRef, useState } from 'react';

import { apiClient } from '@foundation/apis';
import { BUTTON_TYPE } from '@foundation/constants';
import type { EditTracker } from '@foundation/utils';
import { useMessageStore } from '@shared/stores';

import { CURRENCY_BINDING, MENU_ID, MSG, PERIOD_PREFIX, SHEETS } from '../exchange-rate-report.constants';
import type { BizPlanSavePayload, RateRow } from '../exchange-rate-report.types';
import {
  type BizPlanEntry,
  numberOf,
  showAlert,
  toBizPlanPayload,
} from '../utils/exchange-rate-report.util';

interface Params {
  gridRef: MutableRefObject<FlexGrid<RateRow> | null | undefined>;
  editTrackerRef: MutableRefObject<EditTracker<RateRow> | undefined>;
  divisionId: string;
  onSaved: () => void;
}

type SaveResult = { ok: true } | { ok: false; message: string };

// bizPlan / SAVE 직접 호출 — 저장 인자가 CLOB 이라 공용 useProcMutation({ data: rows })로는 값이 실리지 않는다
//   (BE 는 DATA_TP_CD=JVARCHAR 인자만 행 배열을 '^' 로 접는다). STR-07 예외라 실패 분기를 바로 둔다.
//   프로시저 저장 검사(-1)는 responseInterceptor 가 MSG 로 Error 를 던지고, HTTP 500/403 은 status 로 잡는다.
const postSave = async (payload: BizPlanSavePayload, fallbackMessage: string): Promise<SaveResult> => {
  try {
    const res = await apiClient.post<Record<string, unknown>, BizPlanSavePayload>(
      `/${MENU_ID}/${SHEETS.BIZ_PLAN}/${BUTTON_TYPE.SAVE}/call-proc`,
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

// 고친 월 칸 — 고친 기록(EditTracker)에 남은 칸만 한 건씩(설계서 [개요] C75 "고친 월 칸만 저장").
//   값을 지운 칸은 빈 값으로 보내 그 달 행을 지운다. 되돌린 칸은 기록에서 빠져 보내지 않는다.
const collectEntries = (editTracker: EditTracker<RateRow> | undefined): BizPlanEntry[] => {
  const entries: BizPlanEntry[] = [];
  for (const [row, originals] of editTracker?.getOriginalValues() ?? []) {
    const currency = String(row[CURRENCY_BINDING] ?? '');
    for (const binding of Object.keys(originals)) {
      if (!binding.startsWith(PERIOD_PREFIX)) continue;
      entries.push({
        currency,
        yyyymm: binding.slice(PERIOD_PREFIX.length),
        price: numberOf(row[binding]),
      });
    }
  }
  return entries;
};

// 팝업 Save (설계서 popup-2 B47). 값 검사(82 · 숫자 · 0 보다 큼 · 연월 · 통화)는 프로시저가 하고,
//   하나라도 걸리면 한 칸도 저장하지 않는다(설계서 [메시지 · 검증]). 성공하면 팝업을 같은 조건으로 다시 조회한다.
export const useBizPlanSave = ({ gridRef, editTrackerRef, divisionId, onSaved }: Params) => {
  const { t } = useTranslation();
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (savingRef.current) {
      showAlert(t(MSG.BUSY, '_이전 작업이 아직 실행 중입니다. 잠시 후 다시 시도해주세요.'));
      return;
    }
    gridRef.current?.finishEditing();
    const entries = collectEntries(editTrackerRef.current);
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
      const result = await postSave(
        toBizPlanPayload(divisionId, entries),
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
      onSaved();
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return { handleSave, saving };
};
