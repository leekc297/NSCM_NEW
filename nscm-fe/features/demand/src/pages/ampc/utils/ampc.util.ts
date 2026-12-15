import { Globalize } from '@mescius/wijmo';

import dayjs from '@foundation/dayjs';
import { safeString } from '@foundation/utils';
import { useMessageStore } from '@shared/stores';

import { MEASURE_SCALE_ATTRIBUTE, MEASURE_SUFFIX, MONTH_PREFIX } from '../ampc.constants';
import type { AmpcRow, MeasureMetaRow } from '../ampc.types';

// 조회 기간 기본값 — 올해 1월 ~ 다음 해 3월(1Q) (요청 2026-12-14 "당해년도 1월 1일 ~ 내년 3월 말일").
//   기간 칸이 월 단위라 1일 · 말일은 프로시저가 시작 월 1일 ~ 종료 월 말일로 펼친다.
//   설계서 [개요] I12 · PKG_DMF0086 의 기본값(올해 1월 ~ 12월)은 인자가 비었을 때만 쓰이고, 화면은 늘 이 값을 보낸다.
export const defaultPeriod = (): { from: string; to: string } => {
  const thisYear = dayjs().startOf('year');
  return {
    from: thisYear.format('YYYYMM'),
    to: thisYear.add(1, 'year').month(2).format('YYYYMM'),
  };
};

// 다중 조회조건 → 프로시저 인자. 고른 값이 없으면 'ALL'(프로시저가 조건 없음으로 본다).
export const joinCodes = (values: readonly string[]): string => {
  const picked = values.map(v => v.trim()).filter(v => v !== '' && v.toUpperCase() !== 'ALL');
  return picked.length === 0 ? 'ALL' : picked.join('^');
};

export const cellOf = (row: AmpcRow | undefined, binding: string): string => {
  const v = row?.[binding];
  return v === null || v === undefined ? '' : String(v);
};

export const numberOf = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(safeString(v).replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
};

// 월 칸(입력 · 저장 대상)인가. Year Sum 칸(Y_)은 조회 전용이다.
export const isMonthBinding = (binding: string): boolean =>
  binding.startsWith(MONTH_PREFIX) && binding.length === MONTH_PREFIX.length + 6;

// Measure 메타 → Measure 별 소수 자릿수 (UI Category Setup Measure 탭 Column param2). 숫자가 아닌 값은 뺀다.
export const measureScalesOf = (metas: readonly MeasureMetaRow[] | undefined): Map<string, number> => {
  const scales = new Map<string, number>();
  for (const meta of metas ?? []) {
    const raw = safeString(meta[MEASURE_SCALE_ATTRIBUTE]).trim();
    if (/^\d+$/.test(raw)) scales.set(meta.colNm, Number(raw));
  }
  return scales;
};

// 자릿수가 정해지지 않은 Measure — 반올림하지 않고 받은 값 그대로(천 단위 쉼표만). 소수 끝자리는 JS 표현 한계까지 보인다.
const UNSCALED_MAX_DIGITS = 10;

// Measure 별 자릿수로 값을 글자로 — 행마다 Measure 가 달라 칸 format 대신 formatItem 이 쓴다.
export const formatMeasureValue = (
  measure: string,
  value: unknown,
  scales: ReadonlyMap<string, number>
): string => {
  const n = numberOf(value);
  if (n === null) return '';
  const scale = scales.get(measure);
  const body =
    scale === undefined
      ? n.toLocaleString('en-US', { maximumFractionDigits: UNSCALED_MAX_DIGITS })
      : Globalize.formatNumber(n, `n${scale}`);
  return body + (MEASURE_SUFFIX[measure] ?? '');
};

export const showAlert = (content: string): void =>
  void useMessageStore.getState().setAlert({ type: 'alert', content });
