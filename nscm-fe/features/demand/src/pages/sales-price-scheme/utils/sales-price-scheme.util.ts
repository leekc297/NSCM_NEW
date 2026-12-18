import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { safeString } from '@foundation/utils';
import { useMessageStore } from '@shared/stores';

import {
  CALC,
  CONTRACT_PARTS,
  EDIT_FLAG,
  EDIT_YN,
  MATCH_VALUE,
  MENU_ID,
  NUMBER_INPUTS,
  PRICE_COMPARE_SCALE,
  REASON_BINDING,
  SALES_EXTRA_PARTS,
  SAVE_INPUT_COLUMNS,
  SAVE_KEY_COLUMNS,
  SHEETS,
  TARIFF_BINDING_SET,
} from '../sales-price-scheme.constants';
import type { SalesPriceSchemeRow, SavePayload, TariffColumn } from '../sales-price-scheme.types';

// 다중 조회조건 → 프로시저 인자. 고른 값이 없으면 빈 값(프로시저가 빈 값 · 'ALL' 을 조건 없음으로 본다).
export const joinCodes = (values: readonly string[]): string =>
  values
    .map(v => v.trim())
    .filter(v => v !== '' && v.toUpperCase() !== 'ALL')
    .join('^');

export const cellOf = (row: SalesPriceSchemeRow | undefined, binding: string): string => {
  const v = row?.[binding];
  return v === null || v === undefined ? '' : String(v);
};

export const numberOf = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(safeString(v).replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : null;
};

// 더하기에서 생기는 부동소수 끝자리(0.1 + 0.2 = 0.30000000000000004)를 테이블 자릿수(NUMBER(30,10))로 정리한다.
const tidy = (n: number): number => Number(n.toFixed(10));

// 반올림 — Oracle ROUND 처럼 0 에서 먼 쪽으로 올린다(음수 -0.00005 → -0.0001).
const roundHalfAway = (n: number, scale: number): number => {
  const factor = 10 ** scale;
  const scaled = Number((Math.abs(n) * factor).toFixed(6));
  return (Math.sign(n) * Math.round(scaled)) / factor;
};

// 계산 칸 다시 계산 (설계서 [개요] C77) — 입력 칸을 고칠 때마다 같은 행에만 적용한다.
//   B = Base Price (A) + Price Adj. + AMPC, C = B + SW + Metal + Tariff + Warehousing + Logistics + Others (빈 칸은 0).
//   Match = Sales Price (LOC/kWh) 와 C 의 소수 넷째 자리 반올림 값이 같으면 TRUE, 아니면 FALSE.
//   Difference = |Sales Price (LOC/kWh) − C 반올림 값|. 숫자 입력 9칸이 모두 빈 행은 네 칸 모두 빈 칸.
//   Sales Price (LOC/kWh) 가 빈 행은 패키지와 같이 FALSE, Difference = |0 − C|
//   (PKG_DMF0087 P_DMF0087_GET_SCMA · P_DMF0087_SAVE_SCMA 의 NVL(PRICE, 0), 설계서에는 이 경우가 없다).
//   계산 칸은 행 값만 바꾸고 고친 표시(M)를 붙이지 않는다(설계서 [테스트 기준] E39).
export const recalcRow = (row: SalesPriceSchemeRow): void => {
  const values = NUMBER_INPUTS.map(b => numberOf(row[b]));
  if (values.every(v => v === null)) {
    row[CALC.CONTRACT] = null;
    row[CALC.SALES] = null;
    row[CALC.MATCH] = null;
    row[CALC.DIFF] = null;
    return;
  }
  const sumOf = (bindings: readonly string[]) =>
    bindings.reduce((acc, b) => acc + (numberOf(row[b]) ?? 0), 0);
  const contract = tidy(sumOf(CONTRACT_PARTS));
  const sales = tidy(contract + sumOf(SALES_EXTRA_PARTS));
  const salesRounded = roundHalfAway(sales, PRICE_COMPARE_SCALE);
  const price = numberOf(row[CALC.PRICE]);
  row[CALC.CONTRACT] = contract;
  row[CALC.SALES] = sales;
  row[CALC.MATCH] =
    price !== null && Math.abs(price - salesRounded) < 1e-9 ? MATCH_VALUE.TRUE : MATCH_VALUE.FALSE;
  row[CALC.DIFF] = tidy(Math.abs((price ?? 0) - salesRounded));
};

// 조회 결과 → 그리드 행. 공용 편집 판정(GridUtils.isEditableCell)이 보는 EDIT_FLAG 에 응답 EDIT_YN 을 옮긴다
//   — 마감 버전 · Currency 가 빈 행은 입력 칸이 잠기고 노란 바탕도 빠진다(설계서 [개요] I61).
export const toGridRows = (
  raw: readonly Record<string, unknown>[] | undefined
): SalesPriceSchemeRow[] =>
  (raw ?? []).map(r => {
    const row = { ...r } as SalesPriceSchemeRow;
    row[EDIT_FLAG] = cellOf(row, EDIT_YN) === 'Y' ? 'Y' : 'N';
    return row;
  });

// 양극재 관세 칸 목록 — 룩업 행 순서 그대로, 데이터 칸(CAMR_DTY1 ~ 10)이 아닌 CODE 와 겹친 CODE 는 버린다
//   (설계서 [개요] C78 ⑥).
export const toTariffColumns = (
  lookupRows: readonly { CODE?: unknown; NAME?: unknown }[] | undefined
): TariffColumn[] => {
  const seen = new Set<string>();
  const columns: TariffColumn[] = [];
  for (const r of lookupRows ?? []) {
    const binding = safeString(r.CODE).trim();
    if (!TARIFF_BINDING_SET.has(binding) || seen.has(binding)) continue;
    seen.add(binding);
    columns.push({ binding, label: safeString(r.NAME).trim() || binding });
  }
  return columns;
};

// 그리드에 보일 양극재 관세 칸 메타 — 너비 · 소수 자리 · 입력 구분 · 머리글 위 단 라벨은 컬럼 메타의 같은 칸 값을 쓰고
//   (설계서 [개요] C78 ②), 칸 제목만 룩업 이름으로, 표시 여부(메타는 모두 N)는 보이게 바꾼다(C78 ③).
export const toTariffRawColumns = (
  meta: readonly RawFlexGridColumnConfig[],
  tariffs: readonly TariffColumn[]
): RawFlexGridColumnConfig[] =>
  tariffs.flatMap(({ binding, label }) => {
    const base = meta.find(c => c.colNm === binding);
    return base ? [{ ...base, colLblNm: label, visible: true, display: true }] : [];
  });

// 숫자를 저장 인자 글자로 — 지수 표기(1e-7) 없이, 천 단위 쉼표 없이.
const numberText = (v: unknown): string => {
  const n = numberOf(v);
  if (n === null) return '';
  return n.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 10 });
};

// 저장 인자 — 칸마다 행 값을 '^' 로 잇는다(같은 순번이 한 행, 설계서 [query] B11).
//   바뀐 칸만이 아니라 그 행의 입력 칸 20개를 모두 보낸다 — 빈 값으로 온 칸은 빈 값으로 저장되므로,
//   보이지 않는 양극재 관세 칸도 조회에서 받은 값을 그대로 보낸다(설계서 [개요] C78 ⑤).
//   기타 사유 안의 '^' 는 구분자와 겹치므로 지운다.
export const toSavePayload = (
  rows: readonly SalesPriceSchemeRow[],
  versionNo: string
): SavePayload => {
  const payload = { versionNo: rows.map(() => versionNo).join('^') } as Record<string, string>;
  for (const { param, binding } of SAVE_KEY_COLUMNS) {
    payload[param] = rows.map(row => cellOf(row, binding)).join('^');
  }
  for (const { param, binding } of SAVE_INPUT_COLUMNS) {
    payload[param] = rows
      .map(row =>
        binding === REASON_BINDING ? cellOf(row, binding).replace(/\^/g, '') : numberText(row[binding])
      )
      .join('^');
  }
  return payload as unknown as SavePayload;
};

export const showAlert = (content: string): void =>
  void useMessageStore.getState().setAlert({ type: 'alert', content });

export type ProcResult = { ok: true } | { ok: false; message: string };

// main 시트 실행 버튼(SAVE · CALC_PRICE) 직접 호출 — 결과 커서 CODE 0 = 성공, 그 밖은 실패(설계서 [개요] 처리 결과 판정).
//   프로시저 검사(-1)는 responseInterceptor 가 MSG 로 Error 를 던지고, HTTP 500/403 은 status 로 잡는다.
//   실패 문구는 응답 MSG, 비어 있으면 fallbackMessage(MSG00003).
export const postMainProc = async (
  button: string,
  payload: object,
  fallbackMessage: string
): Promise<ProcResult> => {
  try {
    const res = await apiClient.post<Record<string, unknown>, object>(
      `/${MENU_ID}/${SHEETS.MAIN}/${button}/call-proc`,
      payload
    );
    if (res.status >= 400 || Number(res.data?.code)) {
      return { ok: false, message: safeString(res.data?.message).trim() || fallbackMessage };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, message: e instanceof Error && e.message ? e.message : fallbackMessage };
  }
};
