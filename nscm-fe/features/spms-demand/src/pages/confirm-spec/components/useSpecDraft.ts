import { useEffect, useMemo, useState } from 'react';

import { toText } from '../../../lib/call-proc';
import type { SpecRow } from '../confirm-spec.types';

// SpecConfirmPanel.tsx 에서 분리 — 컴포넌트 파일이 훅을 같이 export 하면 Vite Fast Refresh 가 안 된다.

/**
 * 화면에서 수정 가능한 값 — 배치 수 환산자의 1batch 고형분량 3칸 (2026-10-07 레이아웃 최종안 "숫자 편집 가능하도록").
 *   음극 상층 M / 하층 N + 양극 Total A. [저장] = P_SDM2030_SAVE_SPEC_N_PROD_QTY 가 조회값과 함께 받는다.
 */
export interface SpecDraft {
  AN_1BATCH_TOP: string;
  AN_1BATCH_DOWN: string;
  CA_1BATCH_TOT: string;
  CELL_MOD_VAL: string;
  MOD_PAK_VAL: string;
}

const SPEC_DRAFT_KEYS: readonly (keyof SpecDraft)[] = [
  'AN_1BATCH_TOP',
  'AN_1BATCH_DOWN',
  'CA_1BATCH_TOT',
  'CELL_MOD_VAL',
  'MOD_PAK_VAL',
];

/** 조회 결과 → 편집 초안 (행이 바뀌면 초안을 서버값으로 되돌린다) */
export const useSpecDraft = (
  spec: SpecRow | undefined
): [SpecDraft, (draft: SpecDraft) => void, boolean] => {
  const serverDraft = useMemo<SpecDraft>(
    () => ({
      AN_1BATCH_TOP: toText(spec?.AN_1BATCH_TOP),
      AN_1BATCH_DOWN: toText(spec?.AN_1BATCH_DOWN),
      CA_1BATCH_TOT: toText(spec?.CA_1BATCH_TOT),
      CELL_MOD_VAL: toText(spec?.CELL_MOD_VAL),
      MOD_PAK_VAL: toText(spec?.MOD_PAK_VAL),
    }),
    [spec]
  );
  const [draft, setDraft] = useState<SpecDraft>(serverDraft);
  useEffect(() => {
    setDraft(serverDraft);
  }, [serverDraft]);
  const dirty = SPEC_DRAFT_KEYS.some(key => draft[key] !== serverDraft[key]);
  return [draft, setDraft, dirty];
};
