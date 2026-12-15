// SDM 공통 — 조회조건 → SP 파라미터 순수함수 (project-list validate 의 toMultiParam/defaultRegCompDates 계보.
//   기존 화면의 import 경로는 건드리지 않고 새 화면부터 여기서 가져다 쓴다)
import dayjs from '@foundation/dayjs';

/** 멀티 콤보 → SP 파라미터 — 콤마 연결 문자열 그대로, 빈 선택 = 'ALL' 무필터 센티널 (SP OR 단락) */
export const toMultiParam = (value: string): string => value.trim() || 'ALL';

/**
 * 등록 완료일 기본 구간 1년(오늘의 12개월 전 같은 날 ~ 오늘) — period 시트(PKG_SDM1010.P_SDM1010_GET_PERIOD)
 * SEARCH 파라미터 (SDM1010/SDM1020). FR/TO 모두 M bucket + C(해당일) — GET_PERIOD 의 TO 'Y' 분기는
 * FR 값(P_FR_DATE_VAL/P_FR_BUCKET_TYPE)을 읽는 결함이 있어 Y bucket 을 쓰지 않는다.
 * 응답 data[0].YMD_FR / YMD_TO = 'YYYYMMDD'.
 */
export const ONE_YEAR_PERIOD_FILTERS = {
  frBucket: 'M',
  frDateVal: '-12',
  frBucketType: 'C',
  toBucket: 'M',
  toDateVal: '0',
  toBucketType: 'C',
} as const;

/** 기본 기간 — 오늘의 amount unit 전 같은 날 ~ 오늘 (yyyymmdd). 예: (1, 'year') = Y-1 ~ Today */
export const dateRangeUntilToday = (
  amount: number,
  unit: 'day' | 'month' | 'year'
): { fr: string; to: string } => ({
  fr: dayjs().subtract(amount, unit).format('YYYYMMDD'),
  to: dayjs().format('YYYYMMDD'),
});
