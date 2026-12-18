// SCP0013 pivot 재집계 - 행 색인 + 셀 단위 재집계 (대량 붙여넣기 배칭용).
//   기존 ProductionPlanLineGrid cellEditEnded 의 per-cell 재집계(Object.keys + find/filter + isoWeek 를
//   셀마다 재스캔)를 O(1) 색인 조회로 바꾼다. 붙여넣기 시 행당 색인 1회만 빌드해 재사용하면
//   비용이 "셀 수 x 컬럼 수" -> "행 수 x 컬럼 수(색인) + 셀 수(조회)" 로 떨어진다.
//   결과값은 기존 로직과 완전히 동일하다(productionPlanLinePivotAgg.test.ts 등가성 검증).

import { distributeWeeklyToDaily, isoWeek, sumValues, toNum } from './productionPlanLineDerive';
import { pivotKind } from './productionPlanLineEditLock';

export type PivotRow = Record<string, unknown>;

// D_ 셀 키 -> yyyymmdd / W_·M_ -> yyyymm(앞 6자리). (Grid.tsx pivotTag 와 동일)
const pivotTag = (binding: string): string => binding.slice(2).replace(/[^0-9]/g, '');

// 주 식별키: BASIS_YYYYMM + ISO 주차. partial week(월경계 주)는 달별로 분리된다 — 기존
//   dailyKeysOfWeek 의 매칭 규칙(d.slice(0,6)===ym && isoWeek(d)===weekNum)과 동일.
const weekTagKey = (ym: string, weekNum: number): string => `${ym}#${weekNum}`;

// W_ 바인딩의 (ym, weekNum) — 기존 dailyKeysOfWeek 와 동일 파싱(slice(6) 우선, 폴백 slice(4,6)).
const weekBindingTag = (binding: string): string => {
  const tag = pivotTag(binding);
  const ym = tag.slice(0, 6);
  const weekNum = Number(tag.slice(6)) || Number(tag.slice(4, 6));
  return weekTagKey(ym, weekNum);
};

export interface RowPivotIndex {
  dayKeysByWeek: Map<string, string[]>; // ym#isoWeek -> D_키[] (날짜 오름차순)
  dayKeysByMonth: Map<string, string[]>; // ym -> D_키[]
  weekKeysByMonth: Map<string, string[]>; // ym -> W_키[]
  weekKeyByTag: Map<string, string>; // ym#weekNum -> W_키
  monthKeyByYm: Map<string, string>; // ym -> M_키
}

const pushKey = (map: Map<string, string[]>, key: string, value: string): void => {
  const arr = map.get(key);
  if (arr) arr.push(value);
  else map.set(key, [value]);
};

// 행의 pivot 구조(키 묶음)를 1회 색인한다. 값이 아니라 '어느 D_ 가 어느 주/월에 속하는가' 만
//   담으므로 붙여넣기 중(컬럼 구조 불변) 행당 1회 빌드해 재사용해도 안전하다.
export const buildRowPivotIndex = (row: PivotRow): RowPivotIndex => {
  const dayKeysByWeek = new Map<string, string[]>();
  const dayKeysByMonth = new Map<string, string[]>();
  const weekKeysByMonth = new Map<string, string[]>();
  const weekKeyByTag = new Map<string, string>();
  const monthKeyByYm = new Map<string, string>();

  for (const key of Object.keys(row)) {
    const kind = pivotKind(key);
    if (kind === 'D') {
      const d = pivotTag(key);
      const ym = d.slice(0, 6);
      pushKey(dayKeysByWeek, weekTagKey(ym, isoWeek(d)), key);
      pushKey(dayKeysByMonth, ym, key);
    } else if (kind === 'W') {
      const ym = pivotTag(key).slice(0, 6);
      weekKeyByTag.set(weekBindingTag(key), key);
      pushKey(weekKeysByMonth, ym, key);
    } else if (kind === 'M') {
      monthKeyByYm.set(pivotTag(key).slice(0, 6), key);
    }
  }

  // W_ -> D_ 분배의 '나머지 마지막 날' 규칙 때문에 날짜 오름차순 정렬 (기존 dayKeys.sort 와 동일).
  for (const arr of dayKeysByWeek.values()) {
    arr.sort((a, b) => (pivotTag(a) < pivotTag(b) ? -1 : pivotTag(a) > pivotTag(b) ? 1 : 0));
  }

  return { dayKeysByWeek, dayKeysByMonth, weekKeysByMonth, weekKeyByTag, monthKeyByYm };
};

/**
 * 한 pivot 셀 편집/붙여넣기에 대한 재집계 (기존 cellEditEnded W/D 분기와 동일, 조회만 색인 사용).
 * - D_ 편집: 그 주 W_ 와 그 달 M_ 를 하위 D_ 합으로 재집계.
 * - W_ 편집: 하위 D_ 로 균등분배(음수면 D_ 합으로 원복) 후 그 달 M_ 를 주 합으로 재집계.
 * - M_/기타: 무동작.
 * 파생셀 쓰기는 onSet(key, value) 로 위임한다(호출부가 EditTracker 기록 + 대입).
 */
export const recomputePivotCell = (
  row: PivotRow,
  binding: string,
  index: RowPivotIndex,
  onSet: (key: string, value: number) => void
): void => {
  const kind = pivotKind(binding);

  if (kind === 'W') {
    const wtKey = weekBindingTag(binding);
    const ym = pivotTag(binding).slice(0, 6);
    const weekTotal = toNum(row[binding]) ?? 0;
    const dayKeys = index.dayKeysByWeek.get(wtKey) ?? [];
    if (dayKeys.length > 0) {
      if (weekTotal < 0) {
        // 음수 입력 -> 분배하지 않고 W_ 를 현재 일합계로 원복 (design 03 §3 #7).
        onSet(binding, sumValues(dayKeys.map(k => row[k])));
      } else {
        const dist = distributeWeeklyToDaily(weekTotal, dayKeys.length);
        dayKeys.forEach((k, i) => onSet(k, dist[i]));
      }
    }
    const monthKey = index.monthKeyByYm.get(ym);
    if (monthKey) {
      const weekKeysOfMonth = index.weekKeysByMonth.get(ym) ?? [];
      onSet(monthKey, sumValues(weekKeysOfMonth.map(k => row[k])));
    }
    return;
  }

  if (kind === 'D') {
    const dTag = pivotTag(binding);
    const ym = dTag.slice(0, 6);
    const wtKey = weekTagKey(ym, isoWeek(dTag));
    const weekKey = index.weekKeyByTag.get(wtKey);
    if (weekKey) {
      const dayKeysOfWeek = index.dayKeysByWeek.get(wtKey) ?? [];
      onSet(weekKey, sumValues(dayKeysOfWeek.map(k => row[k])));
    }
    const monthKey = index.monthKeyByYm.get(ym);
    if (monthKey) {
      const dayKeysOfMonth = index.dayKeysByMonth.get(ym) ?? [];
      onSet(monthKey, sumValues(dayKeysOfMonth.map(k => row[k])));
    }
  }
};
