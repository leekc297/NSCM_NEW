// ⭐ SDM4020 — 조회 FE 검증 + 기본값 순수함수 (테스트 대상 — SDM4010 validate 골격 승계).
import { isYmd } from '../../../lib/date';
import { dateRangeUntilToday } from '../../../lib/search';
import { MSG } from '../sample-demand.constants';
import type { SearchCondition, ValidationResult } from '../sample-demand.types';

// ⭐ 등록 요청일·생산 요청일 기본 구간 Y-1 ~ Today (설계서 개요 F19/F20 'Y-1 ~ Today').
//   설계서는 P_SDM1010_GET_PERIOD 호출을 적었지만 SDM1020/4010 과 같이 FE dayjs 로 직접 산출한다.
export const defaultReqDates = (): { fr: string; to: string } => dateRangeUntilToday(1, 'year');

const isValidRange = (fr: string, to: string): boolean => isYmd(fr) && isYmd(to) && fr <= to;

// 조회 검증 — Division 필수(MSG00097) → 등록 요청일 / 생산 요청일 필수·형식·역전(MSG00108 — 개요 H19/H20 "시작이 종료보다 클 수 없음").
export const validateSearch = (sc: SearchCondition): ValidationResult => {
  if (!sc.divisionId) return { ok: false, msgId: MSG.DIVISION_REQUIRED };
  if (!isValidRange(sc.prdReqDateFr, sc.prdReqDateTo))
    return { ok: false, msgId: MSG.DATE_INVERTED };
  return { ok: true };
};
