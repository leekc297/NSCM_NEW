import { apiClient } from '@foundation/apis';
import dayjs from '@foundation/dayjs';

// Waterfall 3화면(SCP0016/17/18) 조회 기간 상한 = 선택 버전의 계획 구간 끝(SCM_MST_PLAN.HORIZON_END_DATE).
//   2026-12-03 테스트 이슈 "+371일 이상 조회되도록(Amend UI 는 52주 이상 조회되는데 Waterfall 만 제한)" 대응.
//   AS-IS Waterfall 은 DateUtil.Check_PeriodDate(from + 1년 + 7일 = 371일) 고정 상한이었으나, 수정 가능 화면
//   (Production Plan Line 등)처럼 계획 구간 끝까지 허용하도록 바꿨다(사용자 결정 2026-12-03 — AS-IS 와 의도적 차이).
//   계획 구간은 사업부·계획주마다 다르다(실측: 11-09 계획 → 2028-01-02 419일, 11-16 계획 → 2028-04-02 503일).

/** 계획 구간 조회 콤보 — @planName(계획 시작일 YYYYMMDD) + @divisionId → HORIZON_END_DATE / DIFF_WEEK. */
export const PLAN_HORIZON_COMBO_ID = 'SCPPlanPeriod_SCP';
/** 계획 구간 초과 안내 — "SCP구간 내 Plan 조회가 가능합니다\n(~계획수립주차 + {0}주 = {1})"(KO/EN/CN 등록 실측). */
export const PLAN_HORIZON_MSG = 'MSG00402';

export interface PlanHorizon {
  /** 계획 구간 끝(YYYYMMDD). */
  horizonEnd: string;
  /** 계획 시작주부터 구간 끝까지 주 수(안내 문구 {0}). */
  diffWeek: string;
}

/**
 * 버전 코드에서 계획 시작일(YYYYMMDD)만 뽑는다. 코드 형식은 'SP_W_20261116' / 'PP_W_20261116'(뒤 8자),
 *   Gap 모드는 두 버전을 콤마로 이은 값이 올 수 있어 콤마로 나눠 각각 본다. 중복은 제거한다.
 */
export const planStartsOfVersions = (versionNos: readonly string[]): string[] => {
  const starts = new Set<string>();
  for (const v of versionNos) {
    for (const piece of String(v ?? '').split(',')) {
      const m = /(\d{8})\s*$/.exec(piece.trim());
      if (m) starts.add(m[1]);
    }
  }
  return [...starts];
};

/**
 * 여러 버전의 계획 구간 중 **가장 늦게 끝나는 것**을 고른다(사용자 결정 2026-12-03).
 *   최신 버전일수록 구간이 길어, 짧은 쪽을 기준으로 하면 최신 버전 뒷부분이 다시 잘린다.
 *   유효한 구간이 하나도 없으면 null — 호출부가 기존 371일 상한으로 되돌아간다.
 */
export const pickLongestHorizon = (horizons: readonly (PlanHorizon | null)[]): PlanHorizon | null =>
  horizons.reduce<PlanHorizon | null>((best, h) => {
    if (!h || !/^\d{8}$/.test(h.horizonEnd)) return best;
    return !best || h.horizonEnd > best.horizonEnd ? h : best;
  }, null);

const scalar = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';

const fetchHorizon = async (divisionId: string, planName: string): Promise<PlanHorizon | null> => {
  try {
    const rows = await apiClient.getCombo({ comboId: PLAN_HORIZON_COMBO_ID, planName, divisionId });
    const row = rows?.[0] as Record<string, unknown> | undefined;
    if (!row) return null;
    const end = scalar(row.HORIZON_END_DATE).replace(/\D/g, '').slice(0, 8);
    return end ? { horizonEnd: end, diffWeek: scalar(row.DIFF_WEEK) } : null;
  } catch {
    // 조회 실패는 "구간 모름"으로 처리 — 호출부가 371일 상한으로 폴백한다.
    return null;
  }
};

/** 선택 버전들의 계획 구간 중 가장 긴 것. 버전·사업부가 없거나 하나도 못 찾으면 null. */
export const fetchLongestPlanHorizon = async (
  divisionId: string,
  versionNos: readonly string[]
): Promise<PlanHorizon | null> => {
  const starts = planStartsOfVersions(versionNos);
  if (!divisionId || starts.length === 0) return null;
  const horizons = await Promise.all(starts.map(s => fetchHorizon(divisionId, s)));
  return pickLongestHorizon(horizons);
};

/** 계획 구간을 못 찾았을 때의 상한 — 기존 AS-IS Check_PeriodDate(from + 1년 + 7일, 안내 인자 '371'). */
export const FALLBACK_MAX_PERIOD_DAYS = 371;

export type PlanHorizonCheck =
  | { kind: 'ok' }
  /** 종료일이 계획 구간 끝을 넘음 — 호출부가 종료일을 horizon.horizonEnd 로 보정하고 MSG00402 안내 후 조회 중단. */
  | { kind: 'overHorizon'; horizon: PlanHorizon }
  /** 계획 구간을 못 찾았고 종료일이 from + 1년 + 7일 이상 — 기존 MSG01187('371') 안내 후 조회 중단. */
  | { kind: 'overFallback' };

const toIsoDate = (yyyymmdd: string): string =>
  `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;

/**
 * 순수 판정 — 종료일(to)이 계획 구간(horizon) 안인지. horizon 이 없으면 371일 상한으로 판정한다.
 *   날짜는 YYYYMMDD(구분자 '-' 허용). 시작일 > 종료일 검증은 호출부가 먼저 한다(MSG01135).
 */
export const judgePeriodAgainstHorizon = (
  fromYyyymmdd: string,
  toYyyymmdd: string,
  horizon: PlanHorizon | null
): PlanHorizonCheck => {
  const from = fromYyyymmdd.replace(/\D/g, '');
  const to = toYyyymmdd.replace(/\D/g, '');
  if (horizon) {
    return Number(to) > Number(horizon.horizonEnd) ? { kind: 'overHorizon', horizon } : { kind: 'ok' };
  }
  const maxToExclusive = dayjs(toIsoDate(from)).add(1, 'year').add(7, 'day');
  if (maxToExclusive.isValid() && Number(to) >= Number(maxToExclusive.format('YYYYMMDD'))) {
    return { kind: 'overFallback' };
  }
  return { kind: 'ok' };
};

/** 선택 버전들의 계획 구간을 조회해 기간을 판정한다(조회 버튼 1회당 버전 수만큼 콤보 호출). */
export const checkPeriodAgainstPlanHorizon = async (p: {
  divisionId: string;
  versionNos: readonly string[];
  fromYyyymmdd: string;
  toYyyymmdd: string;
}): Promise<PlanHorizonCheck> => {
  const horizon = await fetchLongestPlanHorizon(p.divisionId, p.versionNos);
  return judgePeriodAgainstHorizon(p.fromYyyymmdd, p.toYyyymmdd, horizon);
};
