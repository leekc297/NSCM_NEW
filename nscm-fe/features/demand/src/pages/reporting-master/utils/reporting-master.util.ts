import { useMessageStore } from '@shared/stores';

import { SAVE_COLUMNS } from '../reporting-master.constants';
import type { ReportingMasterRow, SavePayload } from '../reporting-master.types';

// 다중 조회조건 → 프로시저 인자. 고른 값이 없으면 'ALL'(프로시저가 조건 없음으로 본다).
export const joinCodes = (values: readonly string[]): string => {
  const picked = values.map(v => v.trim()).filter(v => v !== '' && v.toUpperCase() !== 'ALL');
  return picked.length === 0 ? 'ALL' : picked.join('^');
};

const cellOf = (row: ReportingMasterRow, binding: string): string => {
  const v = row[binding];
  return v === null || v === undefined ? '' : String(v);
};

// 저장 인자 — 칸마다 행 값을 '^' 로 잇는다(같은 순번이 한 행). 저장 인자가 CLOB 이라 BE 가 행 배열을 접지 않는다.
//   빈 Team · End Customer 는 조회 때 이미 '/' 로 온다 — 그 값을 그대로 보내야 같은 키 행을 고친다.
export const toSavePayload = (rows: readonly ReportingMasterRow[]): SavePayload => {
  const payload = {} as Record<(typeof SAVE_COLUMNS)[number]['param'], string>;
  for (const { param, binding } of SAVE_COLUMNS) {
    payload[param] = rows.map(row => cellOf(row, binding)).join('^');
  }
  return payload;
};

export const showAlert = (content: string): void =>
  void useMessageStore.getState().setAlert({ type: 'alert', content });
