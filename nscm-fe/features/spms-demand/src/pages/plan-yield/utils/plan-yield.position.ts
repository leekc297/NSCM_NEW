// ⭐ SDM2020 — 수율 템플릿 행의 Position 지시 (순수 함수 — 테스트 대상).
//   원천 = 데이터 체계 관리_20260831.xlsx "수율 관리 방안 예": 병합 Position '[from, to]' / 색상 Position '[from, to, 색]'.
//   Position = 그 행에서 그리드의 어느 컬럼부터 어느 컬럼까지(가로 구간)를 **컬럼 이름**으로 가리킨다.
//   커서 컬럼 ROW_MERGE / ROW_COLOR(lookup SPMS_YIELD_TABLE ATTRIBUTE14/15)로 내려온다.
//   토큰 정본 = 그리드 컬럼 binding. 모델링·시드 표기(LEVEL_3 / CONDITION / CHECKED / NOTE / 비고)는
//   POSITION_TOKEN_ALIASES 로 binding 에 잇는다. 한 토큰이라도 그리드에 없으면 지시 전체를 무시한다(부분 적용 없음).
import { toText } from '../../../lib/call-proc';
import { POSITION_COLOR_ALIASES, POSITION_TOKEN_ALIASES } from '../plan-yield.constants';

export interface PositionSpec {
  /** 정규화 토큰 (normalizePositionToken) */
  from: string;
  to: string;
  /** 색상 Position 3번째 원소 — CSS 색. 한글 별칭(회색/진회색)은 hex 로 치환 */
  color?: string;
}

/** 토큰 정규화 — 대문자, 공백/하이픈 → '_', 영문 바로 뒤 숫자 앞에 '_' (Level 3 / LEVEL3 / level_3 → LEVEL_3) */
export const normalizePositionToken = (raw: unknown): string =>
  toText(raw)
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_')
    .replace(/([A-Z])(\d)/g, '$1_$2')
    .replace(/_+/g, '_');

const normalizeColor = (raw: string): string => {
  const text = raw.trim();
  return POSITION_COLOR_ALIASES[text] ?? text;
};

/** '[from, to]' / '[from, to, 색]' → spec. 대괄호 없음·원소 수 2~3 아님·빈 원소 = null */
export const parsePosition = (text: unknown): PositionSpec | null => {
  const match = /^\s*\[(.*)\]\s*$/.exec(toText(text));
  if (!match) return null;
  const parts = match[1].split(',').map(part => part.trim());
  if (parts.length < 2 || parts.length > 3 || parts.some(part => part === '')) return null;
  const spec: PositionSpec = {
    from: normalizePositionToken(parts[0]),
    to: normalizePositionToken(parts[1]),
  };
  if (parts.length === 3) spec.color = normalizeColor(parts[2]);
  return spec;
};

// 원문 → spec 캐시. 렌더마다(셀마다) 파싱하지 않는다 — 원문 종류는 몇 가지뿐
const specCache = new Map<string, PositionSpec | null>();

/** 커서 셀 원문 → spec (캐시). 빈 값 = null */
export const positionSpecOf = (text: unknown): PositionSpec | null => {
  const key = toText(text);
  if (key.trim() === '') return null;
  let spec = specCache.get(key);
  if (spec === undefined) {
    spec = parsePosition(key);
    specCache.set(key, spec);
  }
  return spec;
};

/** 토큰 → 그리드 binding. binding 일치가 정본, 없으면 별칭 후보 순서대로. 못 찾으면 undefined */
export const resolvePositionToken = (
  token: string,
  hasBinding: (binding: string) => boolean
): string | undefined => {
  const candidates = [token, ...(POSITION_TOKEN_ALIASES[token] ?? [])];
  return candidates.find(hasBinding);
};

/**
 * spec → 컬럼 인덱스 구간 [from, to] (from ≤ to 로 정렬 — 표기 순서 무관).
 * 한 토큰이라도 그리드에 없으면 null (부분 적용 없음).
 */
export const resolvePositionRange = (
  spec: PositionSpec,
  indexOfBinding: (binding: string) => number | undefined
): [number, number] | null => {
  const has = (binding: string) => indexOfBinding(binding) !== undefined;
  const fromBinding = resolvePositionToken(spec.from, has);
  const toBinding = resolvePositionToken(spec.to, has);
  if (fromBinding === undefined || toBinding === undefined) return null;
  const from = indexOfBinding(fromBinding) as number;
  const to = indexOfBinding(toBinding) as number;
  return from <= to ? [from, to] : [to, from];
};

/**
 * 가로 병합 구간 안에서 col 이 속한 연속 구간 — 세로 병합(메타 MERGE) 컬럼은 건너뛴다
 * (좌측 트리 컬럼의 세로 블록을 가로 병합이 끊지 않도록). col 이 구간 밖이거나 세로 병합 컬럼이면 null,
 * 결과가 단일 셀이면 null.
 */
export const clipRowMergeRange = (
  range: [number, number],
  col: number,
  isVerticalMergeColumn: (index: number) => boolean
): [number, number] | null => {
  const [from, to] = range;
  if (col < from || col > to || isVerticalMergeColumn(col)) return null;
  let start = col;
  let end = col;
  while (start > from && !isVerticalMergeColumn(start - 1)) start--;
  while (end < to && !isVerticalMergeColumn(end + 1)) end++;
  return start === end ? null : [start, end];
};
