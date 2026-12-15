// ⭐ SDM4010 — 조회 FE 검증 + 기본값 순수함수 (테스트 대상 — SDM1020 validate 골격 승계).
import { isYmd } from '../../../lib/date';
import { dateRangeUntilToday } from '../../../lib/search';
import { MSG } from '../yearly-sample-demand.constants';
import type { SearchCondition, ValidationResult } from '../yearly-sample-demand.types';

// ⭐ 등록 완료일 기본 구간 Y-1 ~ Today (설계서 개요 F18 'Y-1 ~ Today').
//   설계서는 P_SDM1010_GET_PERIOD 호출을 적었지만 SDM1020 과 같이 FE dayjs 로 직접 산출한다
//   (SP 왕복 없이 같은 값 — 사용자 lovediea 하드코딩 예시도 세션 사용자와 무관한 달력 계산).
export const defaultRegCompDates = (): { fr: string; to: string } => dateRangeUntilToday(1, 'year');
const isValidRange = (fr: string, to: string): boolean => isYmd(fr) && isYmd(to) && fr <= to;
// 조회 검증 — Division 필수(MSG00097) → 등록 완료일 필수·형식·역전(MSG00108 — 개요 H18 "시작이 종료보다 클 수 없음").
export const validateSearch = (sc: SearchCondition): ValidationResult => {
  if (!sc.divisionId) return { ok: false, msgId: MSG.DIVISION_REQUIRED };
  if (!isValidRange(sc.planDateFr, sc.planDateTo)) return { ok: false, msgId: MSG.DATE_INVERTED };
  return { ok: true };
};
