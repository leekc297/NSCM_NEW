import { DataType } from '@mescius/wijmo';

import { CELL_INPUT_EDIT_TYPE } from '@foundation/constants';
import dayjs from '@foundation/dayjs';
import type { FlexGridColumnConfig, RawFlexGridColumnConfig } from '@foundation/models';
import { safeString } from '@foundation/utils';
import { useMessageStore } from '@shared/stores';

import {
  CURRENCY_BINDING,
  PERIOD_PREFIX,
  PERIOD_TYPE,
  VALUE_BINDING,
} from '../exchange-rate-report.constants';
import type {
  BizPlanResultRow,
  PeriodSlot,
  RateResultRow,
  RateRow,
  RateTable,
} from '../exchange-rate-report.types';

const text = (v: unknown): string => safeString(v).trim();

export const numberOf = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(text(v).replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
};

// 빼기에서 생기는 부동소수 끝자리를 테이블 자릿수(NUMBER(20,10))로 정리한다.
const tidy = (n: number): number => Number(n.toFixed(10));

// 조회 기간 기본값 — 올해 1월 1일 ~ 이번 달 + 6개월 말일(설계서 [개요] I11, 예 2026-12-14 → 20260101 ~ 20270630).
export const defaultPeriod = (): { from: string; to: string } => ({
  from: dayjs().startOf('year').format('YYYYMMDD'),
  to: dayjs().add(6, 'month').endOf('month').format('YYYYMMDD'),
});

// 사업계획 환율 팝업 기간 기본값 — 올해 1월 ~ 12월(설계서 popup-2 F42, 화면 Period 와 따로 움직임).
export const defaultBizPlanPeriod = (): { from: string; to: string } => {
  const year = dayjs().format('YYYY');
  return { from: `${year}01`, to: `${year}12` };
};

export const periodBindingOf = (key: string): string => `${PERIOD_PREFIX}${key}`;

// base · comp / SEARCH 결과(통화 x 칸 세로형) → 통화 한 행 · 기간 칸 가로형.
//   칸 순서 = 첫 통화의 행 순서, 다른 통화는 PERIOD_KEY 로 맞춰 넣는다(설계서 [개요] C71).
//   통화 행 순서 = 응답 순서(룩업 DMF0088_CURRENCY 표시 순서, 설계서 C79).
export const toRateTable = (raw: readonly RateResultRow[] | undefined): RateTable => {
  const rowsByCurrency = new Map<string, RateRow>();
  const slots: PeriodSlot[] = [];
  const slotKeys = new Set<string>();
  const actualKeys = new Set<string>();
  for (const r of raw ?? []) {
    const currency = text(r.CURRENCY);
    const key = text(r.PERIOD_KEY);
    if (!currency || !key) continue;
    let row = rowsByCurrency.get(currency);
    if (!row) {
      row = { [CURRENCY_BINDING]: currency };
      rowsByCurrency.set(currency, row);
    }
    row[periodBindingOf(key)] = numberOf(r.EXCHANGE_PRICE);
    if (!slotKeys.has(key)) {
      slotKeys.add(key);
      slots.push({ key, type: text(r.PERIOD_TYPE), yyyy: text(r.YYYY), name: text(r.PERIOD_NAME) });
    }
    if (text(r.ACT_YN) === 'Y') actualKeys.add(key);
  }
  return { rows: [...rowsByCurrency.values()], slots, actualKeys };
};

// grid-3 = grid-1 − grid-2 (설계서 [개요] I60) — 같은 통화 · 같은 칸끼리 빼고, 한쪽이 빈 칸이면 빈 칸.
//   분기 · 연 평균도 평균끼리 뺀다. 칸 · 행 순서는 grid-1 을 따른다(두 그리드는 같은 기간이라 칸이 같다).
export const toDiffTable = (base: RateTable, comp: RateTable): RateTable => {
  const compByCurrency = new Map(comp.rows.map(r => [text(r[CURRENCY_BINDING]), r]));
  const rows = base.rows.map(baseRow => {
    const currency = text(baseRow[CURRENCY_BINDING]);
    const compRow = compByCurrency.get(currency);
    const row: RateRow = { [CURRENCY_BINDING]: currency };
    for (const { key } of base.slots) {
      const binding = periodBindingOf(key);
      const a = numberOf(baseRow[binding]);
      const b = numberOf(compRow?.[binding]);
      row[binding] = a === null || b === null ? null : tidy(a - b);
    }
    return row;
  });
  return { rows, slots: base.slots, actualKeys: new Set() };
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// bizPlan / SEARCH 결과(통화 x 달) → 통화 한 행 · 월 칸 가로형. 값이 없는 달도 행이 오므로 받은 YYYYMM 을 그대로 칸으로 쓴다
//   (설계서 [query] B14). 머리글은 그리드 3개와 같은 모양(위 단 연도 · 아래 단 Jan ~ Dec)이다.
export const toBizPlanTable = (raw: readonly BizPlanResultRow[] | undefined): RateTable => {
  const rowsByCurrency = new Map<string, RateRow>();
  const slots: PeriodSlot[] = [];
  const slotKeys = new Set<string>();
  for (const r of raw ?? []) {
    const currency = text(r.CURRENCY);
    const yyyymm = text(r.YYYYMM);
    if (!currency || yyyymm.length !== 6) continue;
    let row = rowsByCurrency.get(currency);
    if (!row) {
      row = { [CURRENCY_BINDING]: currency };
      rowsByCurrency.set(currency, row);
    }
    row[periodBindingOf(yyyymm)] = numberOf(r.EXCHANGE_PRICE);
    if (!slotKeys.has(yyyymm)) {
      slotKeys.add(yyyymm);
      slots.push({
        key: yyyymm,
        type: PERIOD_TYPE.MONTH,
        yyyy: yyyymm.slice(0, 4),
        name: MONTH_NAMES[Number(yyyymm.slice(4, 6)) - 1] ?? yyyymm,
      });
    }
  }
  return { rows: [...rowsByCurrency.values()], slots, actualKeys: new Set() };
};

// 머리글 2단 높이 — 공용 컬럼 매핑의 2단 한 줄 높이와 같다(UI-04, 48 / 2).
const TWO_DEPTH_ROW_HEIGHT = 24;
const ONE_DEPTH_ROW_HEIGHT = 48;

// 기간 칸 (설계서 [개요] B33 · C73). 칸 메타에 없는 동적 칸이라 화면이 만든다(COL-11) — 너비 · 소수 자리 · 입력 구분은
//   컬럼 메타 EXCHANGE_PRICE 행 값을 모든 칸에 쓴다(설계서 [셋팅] E7).
//   위 단 연도는 YYYY 가 같은 월 칸이 이어지는 동안 하나로 묶고, 분기 · 연 평균 칸은 두 단을 합쳐 한 칸으로 둔다.
export const buildPeriodColumns = (
  slots: readonly PeriodSlot[],
  meta: readonly RawFlexGridColumnConfig[]
): FlexGridColumnConfig[] => {
  const valueMeta = meta.find(c => c.colNm === VALUE_BINDING);
  const scale = valueMeta?.scale;
  const leafOf = (slot: PeriodSlot, height: number): FlexGridColumnConfig => ({
    binding: periodBindingOf(slot.key),
    header: slot.name || slot.key,
    align: 'right',
    dataType: DataType.Number,
    format: scale !== undefined && scale !== null ? `n${scale}` : undefined,
    width: valueMeta?.colWth ?? 80,
    height,
    allowDragging: false,
    allowMerging: false,
    allowResizing: true,
    allowSorting: false,
    visible: true,
    _inputEditType: valueMeta?.inputTpCd ?? CELL_INPUT_EDIT_TYPE.SEARCH_ONLY,
    _display: true,
  });

  const columns: FlexGridColumnConfig[] = [];
  let yearGroup: FlexGridColumnConfig | null = null;
  for (const slot of slots) {
    if (slot.type !== PERIOD_TYPE.MONTH) {
      yearGroup = null;
      columns.push(leafOf(slot, ONE_DEPTH_ROW_HEIGHT));
      continue;
    }
    if (!yearGroup || yearGroup.header !== slot.yyyy) {
      yearGroup = {
        header: slot.yyyy,
        align: 'center',
        height: TWO_DEPTH_ROW_HEIGHT,
        allowMerging: false,
        allowSorting: false,
        visible: true,
        columns: [],
      };
      columns.push(yearGroup);
    }
    yearGroup.columns?.push(leafOf(slot, TWO_DEPTH_ROW_HEIGHT));
  }
  return columns;
};

// 고정 칸 — 컬럼 메타에서 값 칸(EXCHANGE_PRICE)을 뺀 것. 값 칸은 기간 칸의 설정 원본일 뿐 그리드 칸이 아니다.
export const toFixedColumns = (meta: readonly RawFlexGridColumnConfig[]): RawFlexGridColumnConfig[] =>
  meta.filter(c => c.colNm !== VALUE_BINDING);

// bizPlan / SAVE 인자 한 건 — 고친 월 칸마다 한 건(설계서 [query] B23).
export interface BizPlanEntry {
  currency: string;
  yyyymm: string;
  price: number | null;
}

// 숫자를 저장 인자 글자로 — 지수 표기 없이, 천 단위 쉼표 없이. 빈 값은 그 달 행 삭제(설계서 [개요] C75).
const numberText = (n: number | null): string =>
  n === null ? '' : n.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 10 });

export const toBizPlanPayload = (divisionId: string, entries: readonly BizPlanEntry[]) => ({
  divisionId: entries.map(() => divisionId).join('^'),
  yyyymm: entries.map(e => e.yyyymm).join('^'),
  currency: entries.map(e => e.currency).join('^'),
  exchangePrice: entries.map(e => numberText(e.price)).join('^'),
});

export const showAlert = (content: string): void =>
  void useMessageStore.getState().setAlert({ type: 'alert', content });
