// SDM 공통 — 숫자 표시 순수함수
import { toText } from './call-proc';

/**
 * 천단위 콤마 — 정수부만 3자리마다 ',' 를 넣고 소수부·부호는 원문 그대로 둔다.
 *   toLocaleString 은 소수 3자리에서 반올림해 NUMBER(20,5) 값(SDM2030 셀당 m)을 깎으므로 쓰지 않는다.
 *   이미 콤마가 있으면 걷어내고 다시 그룹핑. 빈 값·숫자로 읽히지 않는 값은 원문 그대로.
 */
export const formatThousands = (value: unknown): string => {
  const text = toText(value).trim();
  const plain = text.replace(/,/g, '');
  if (plain === '' || !Number.isFinite(Number(plain))) return text;
  const [integer, fraction] = plain.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
};

/**
 * 비율 → 백분율 문자열 — 0.98 → '98.00%' (소수 digits 자리 고정, 기본 2).
 *   SDM2030 기준수율 Loss 포함/미포함: SP 는 비율(OUT/INP)로 내리고 설계서는 98.00% 표기 (2026-09-16).
 *   빈 값·숫자로 읽히지 않는 값은 원문 그대로.
 */
export const formatPercent = (value: unknown, digits = 2): string => {
  const text = toText(value).trim();
  const n = Number(text.replace(/,/g, ''));
  if (text === '' || !Number.isFinite(n)) return text;
  return `${(n * 100).toFixed(digits)}%`;
};
