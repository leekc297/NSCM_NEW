import { useMemo } from 'react';

import { useTabComboQueries } from '@shared/hooks';

import { COMBO, FIXED_DIVISION, MENU_ID } from '../demand-as-dashboard.constants';

const str = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';

// Div 콤보 옵션 — 메인 헤더와 AI Model 조정 팝업이 같은 콤보를 쓴다.
//   MyDivision(@sesUserId 권한) 중 대상 사업부(FIXED_DIVISION)만 남긴다(화면설계서: '81' 사업부만 표시).
//   권한이 없으면 빈 목록 → 화면이 Div 공란으로 두고 조회하지 않는다.
//   표시값은 NAME(= '{DIVISION_ID} {DIVISION_NAME}'), value 는 CODE.
export const useDivisionOptions = () => {
  const [divisions] = useTabComboQueries({
    filters: [{ comboId: COMBO.DIVISION, mnuId: MENU_ID }],
  });
  return useMemo(
    () =>
      (divisions ?? [])
        .filter(row => str(row.CODE) === FIXED_DIVISION)
        .map(row => ({ label: str(row.NAME) || str(row.CODE), value: str(row.CODE) })),
    [divisions]
  );
};
