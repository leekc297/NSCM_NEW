import { apiClient } from '@foundation/apis';
import { BUTTON_TYPE } from '@foundation/constants';
import { safeString } from '@foundation/utils';

import { MENU_ID, PAIR_MEASURE, ROW_TP, SHEETS } from '../ampc.constants';
import type { AmpcRow, CellMeta, SavePayload } from '../ampc.types';

import { cellKeyOf } from './ampc.pivot';
import { cellOf, isMonthBinding } from './ampc.util';

// AMPC 저장 건 만들기 (설계서 [사업부별 분기] H8, PKG_DMF0086 P_DMF0086_SAVE_AMPC).
//   한 건 = 월 칸 하나. 바뀐 월 칸만 보낸다(Year Sum 칸 · 조회 전용 Measure 는 편집이 막혀 기록이 없다).
//   빨간 칸(Model 블록인데 Project 값을 보여 주던 칸, SRC_TP P)을 고치면 같은 달 짝 Measure 도 Model 값으로 함께 보낸다 —
//   한쪽만 Model 로 넣으면 프로시저 한 쌍 검사(MSG01514)에 걸린다. 짝의 값은 화면에 보이던 값(Project 값) 그대로다.
//   값을 지운 칸은 qty 빈 값 = 그 행 삭제다.

interface SaveEntry {
  row: AmpcRow;
  binding: string;
}

const qtyOf = (v: unknown): string => safeString(v).trim();

export const buildSaveEntries = (
  rows: readonly AmpcRow[],
  originals: Map<AmpcRow, Record<string, WijmoPrimitive>> | undefined,
  cellMeta: Map<string, CellMeta>
): SaveEntry[] => {
  const byBlockMeasure = new Map<string, AmpcRow>();
  for (const row of rows) byBlockMeasure.set(`${cellOf(row, 'BLOCK_ID')}|${cellOf(row, 'MEASURE')}`, row);

  const entries: SaveEntry[] = [];
  const seen = new Set<string>();
  const push = (row: AmpcRow, binding: string) => {
    const key = cellKeyOf(cellOf(row, 'ROW_ID'), binding);
    if (seen.has(key)) return;
    seen.add(key);
    entries.push({ row, binding });
  };

  for (const [row, changed] of originals ?? []) {
    for (const binding of Object.keys(changed)) {
      if (!isMonthBinding(binding)) continue;
      push(row, binding);
      const fromProject = cellMeta.get(cellKeyOf(cellOf(row, 'ROW_ID'), binding))?.fromProject;
      if (cellOf(row, 'ROW_TP') !== ROW_TP.MODEL || !fromProject) continue;
      const pairMeasure = PAIR_MEASURE[cellOf(row, 'MEASURE')];
      const pair = pairMeasure ? byBlockMeasure.get(`${cellOf(row, 'BLOCK_ID')}|${pairMeasure}`) : undefined;
      if (pair) push(pair, binding);
    }
  }
  return entries;
};

// 저장 인자 — 칸마다 건 값을 '^' 로 잇는다(같은 순번이 한 건). 저장 인자가 CLOB 이라 BE 가 행 배열을 접지 않는다.
//   빈 Team · End Customer 는 조회 때 이미 '/' 로 온다 — 그 값을 그대로 보내야 같은 키 행을 고친다.
export const toSavePayload = (entries: readonly SaveEntry[]): SavePayload => {
  const col = (pick: (e: SaveEntry) => string) => entries.map(pick).join('^');
  return {
    levelTp: col(e => cellOf(e.row, 'ROW_TP')),
    divisionId: col(e => cellOf(e.row, 'DIVISION_ID')),
    deptId: col(e => cellOf(e.row, 'DEPT_ID')),
    endCustomer: col(e => cellOf(e.row, 'END_CUSTOMER')),
    projectCode: col(e => cellOf(e.row, 'PROJECT_CODE')),
    // Project 블록은 Model 칸이 화면 표시용 「-」라 빈 값으로 보낸다(프로시저는 MDL 일 때만 Model 을 본다).
    itemId: col(e => (cellOf(e.row, 'ROW_TP') === ROW_TP.MODEL ? cellOf(e.row, 'ITEM_ID') : '')),
    measure: col(e => cellOf(e.row, 'MEASURE')),
    yyyymm: col(e => e.binding.slice(2)),
    qty: col(e => qtyOf(e.row[e.binding])),
  };
};

type SaveResult = { ok: true } | { ok: false; message: string };

// main / SAVE 직접 호출 — 저장 인자가 CLOB 이라 공용 useProcMutation({ data: rows })로는 값이 실리지 않는다
//   (BE 는 DATA_TP_CD=JVARCHAR 인자만 행 배열을 '^' 로 접는다). STR-07 예외라 실패 분기를 바로 둔다.
//   프로시저 저장 검사(-1)는 responseInterceptor 가 MSG 로 Error 를 던지고, HTTP 500/403 은 status 로 잡는다.
export const postSave = async (payload: SavePayload, fallbackMessage: string): Promise<SaveResult> => {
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
