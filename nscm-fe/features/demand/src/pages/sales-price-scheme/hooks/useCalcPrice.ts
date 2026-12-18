import { type MutableRefObject, useRef, useState } from 'react';

import type { EditTracker } from '@foundation/utils';
import { useMessageStore } from '@shared/stores';

import { BTN_CALC_PRICE, MSG } from '../sales-price-scheme.constants';
import type { SalesPriceSchemeRow } from '../sales-price-scheme.types';
import { postMainProc, showAlert } from '../utils/sales-price-scheme.util';

interface Params {
  editTrackerRef: MutableRefObject<EditTracker<SalesPriceSchemeRow> | undefined>;
  // 마지막으로 조회한 사업부 — 프로시저 인자 divisionId(82 가 아니면 프로시저가 MSG01523 으로 막는다).
  divisionId: string;
  onCalculated: () => void;
}

// 「Sales Price (LOC/kWh) Calculate」 (설계서 v3 [개요] 버튼 목록 · [메시지 · 검증], 2026-12-16 추가).
//   시스템 판가를 지금 주 기준으로 다시 계산해 판가 구성 테이블(현재 값)에 저장한다 — 입력 칸 값은 보내지 않는다.
//   ① 저장하지 않은 수정이 있으면 MSG00704 로 묻고, 확인이면 수정을 버린다(실행 뒤 다시 조회하므로)
//   ② MSG00033 「실행하시겠습니까?」 → 확인이면 main / CALC_PRICE 호출
//   ③ CODE 0 → 토스트 MSG01524 · 같은 조건으로 다시 조회 / 그 밖 → 응답 MSG 알림(비어 있으면 MSG00003)
//   ④ 실행 중 다시 누르면 MSG00137
export const useCalcPrice = ({ editTrackerRef, divisionId, onCalculated }: Params) => {
  const { t } = useTranslation();
  const runningRef = useRef(false);
  const [calculating, setCalculating] = useState(false);

  const handleCalcPrice = async () => {
    if (runningRef.current) {
      showAlert(t(MSG.BUSY, '_이전 작업이 아직 실행 중입니다. 잠시 후 다시 시도해주세요.'));
      return;
    }
    const { setAlert, setToast } = useMessageStore.getState();
    if (editTrackerRef.current?.hasChanges()) {
      const discard = await setAlert({
        type: 'confirm',
        content: t(MSG.PENDING_CHANGES, '_수정 중인 데이터가 있습니다. 조회 하시겠습니까?'),
      });
      if (!discard) return;
    }
    const confirmed = await setAlert({
      type: 'confirm',
      content: t(MSG.CONFIRM_RUN, '_실행하시겠습니까?'),
    });
    if (!confirmed) return;

    runningRef.current = true;
    setCalculating(true);
    try {
      const result = await postMainProc(
        BTN_CALC_PRICE,
        { divisionId },
        t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.')
      );
      if (!result.ok) {
        showAlert(result.message);
        return;
      }
      setToast({ type: 'success', message: t(MSG.CALC_DONE, '_판가 계산이 완료되었습니다.') });
      // 수정 확인(①)에서 버리기로 한 값과 함께 다시 조회 결과로 덮는다.
      editTrackerRef.current?.clearChanges();
      onCalculated();
    } finally {
      runningRef.current = false;
      setCalculating(false);
    }
  };

  return { handleCalcPrice, calculating };
};
