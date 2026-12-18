import { describe, expect, it } from 'vitest';

import { distributeWeeklyToDaily, isoWeek, sumValues, toNum } from './productionPlanLineDerive';
import { pivotKind } from './productionPlanLineEditLock';
import { buildRowPivotIndex, recomputePivotCell, type PivotRow } from './productionPlanLinePivotAgg';

// ===== 기존 per-cell 로직 복제 (ProductionPlanLineGrid cellEditEnded W/D 분기) = 등가성 기준 =====
const pivotTag = (b: string): string => b.slice(2).replace(/[^0-9]/g, '');
const dailyKeysOfWeek = (rowKeys: string[], weekBinding: string): string[] => {
  const tag = pivotTag(weekBinding);
  const ym = tag.slice(0, 6);
  const weekNum = Number(tag.slice(6)) || Number(tag.slice(4, 6));
  return rowKeys.filter(k => {
    if (pivotKind(k) !== 'D') return false;
    const d = pivotTag(k);
    return d.slice(0, 6) === ym && isoWeek(d) === weekNum;
  });
};
const dailyKeysOfMonth = (rowKeys: string[], ym: string): string[] =>
  rowKeys.filter(k => pivotKind(k) === 'D' && pivotTag(k).slice(0, 6) === ym);

// 기존 cellEditEnded 의 W/D 분기 그대로 (LINE_TOTAL/kind-null 가드는 호출부와 동일하게 테스트 외부에서 처리).
const referencePerCell = (
  row: PivotRow,
  binding: string,
  setCell: (key: string, value: number) => void
): void => {
  const kind = pivotKind(binding);
  if (kind === null || kind === 'B') return;
  const rowKeys = Object.keys(row);
  if (kind === 'W') {
    const weekTotal = toNum(row[binding]) ?? 0;
    const dayKeys = dailyKeysOfWeek(rowKeys, binding).sort((a, b) =>
      pivotTag(a) < pivotTag(b) ? -1 : pivotTag(a) > pivotTag(b) ? 1 : 0
    );
    if (dayKeys.length > 0) {
      if (weekTotal < 0) setCell(binding, sumValues(dayKeys.map(k => row[k])));
      else {
        const dist = distributeWeeklyToDaily(weekTotal, dayKeys.length);
        dayKeys.forEach((k, i) => setCell(k, dist[i]));
      }
    }
    const ym = pivotTag(binding).slice(0, 6);
    const monthKey = rowKeys.find(k => pivotKind(k) === 'M' && pivotTag(k).slice(0, 6) === ym);
    if (monthKey) {
      const weekKeysOfMonth = rowKeys.filter(k => pivotKind(k) === 'W' && pivotTag(k).slice(0, 6) === ym);
      setCell(monthKey, sumValues(weekKeysOfMonth.map(k => row[k])));
    }
  } else if (kind === 'D') {
    const dTag = pivotTag(binding);
    const ym = dTag.slice(0, 6);
    const weekNum = isoWeek(dTag);
    const weekKey = rowKeys.find(
      k =>
        pivotKind(k) === 'W' &&
        pivotTag(k).slice(0, 6) === ym &&
        (Number(pivotTag(k).slice(6)) || Number(pivotTag(k).slice(4, 6))) === weekNum
    );
    if (weekKey) setCell(weekKey, sumValues(dailyKeysOfWeek(rowKeys, weekKey).map(k => row[k])));
    const monthKey = rowKeys.find(k => pivotKind(k) === 'M' && pivotTag(k).slice(0, 6) === ym);
    if (monthKey) setCell(monthKey, sumValues(dailyKeysOfMonth(rowKeys, ym).map(k => row[k])));
  }
};

// ===== 테스트 행 생성 (월경계 partial week 포함: 2026-11-16 ~ 2027-01-10) =====
const buildRow = (): PivotRow => {
  const row: PivotRow = { MEASURE: 'PROD_PLAN_AMEND', DIVISION_ID: '82' };
  const weeks = new Set<string>();
  const months = new Set<string>();
  const start = Date.UTC(2026, 10, 16); // 2026-11-16
  for (let i = 0; i < 56; i++) {
    const d = new Date(start);
    d.setUTCDate(new Date(start).getUTCDate() + i);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    const ymd = `${y}${m}${day}`;
    row[`D_${ymd}`] = i + 1; // 서로 다른 초기값
    weeks.add(`${y}${m}${String(isoWeek(ymd)).padStart(2, '0')}`);
    months.add(`${y}${m}`);
  }
  for (const w of weeks) row[`W_${w}`] = 100;
  for (const m of months) row[`M_${m}`] = 1000;
  return row;
};

const dKeys = (row: PivotRow) => Object.keys(row).filter(k => pivotKind(k) === 'D');
const wKeys = (row: PivotRow) => Object.keys(row).filter(k => pivotKind(k) === 'W');
const mKeys = (row: PivotRow) => Object.keys(row).filter(k => pivotKind(k) === 'M');

// 현재 흐름: 셀마다 (raw set -> per-cell 핸들러). wijmo paste 와 동일.
const runCurrent = (row: PivotRow, pastes: { binding: string; raw: unknown }[]): PivotRow => {
  const r = structuredClone(row);
  const setCell = (k: string, v: number) => {
    r[k] = v;
  };
  for (const { binding, raw } of pastes) {
    r[binding] = raw;
    referencePerCell(r, binding, setCell);
  }
  return r;
};

// 배칭 흐름: 색인 1회 + (raw set -> indexed 핸들러) 순서 재생.
const runBatched = (row: PivotRow, pastes: { binding: string; raw: unknown }[]): PivotRow => {
  const r = structuredClone(row);
  const index = buildRowPivotIndex(r);
  const setCell = (k: string, v: number) => {
    r[k] = v;
  };
  for (const { binding, raw } of pastes) {
    r[binding] = raw;
    recomputePivotCell(r, binding, index, setCell);
  }
  return r;
};

const expectSame = (pastes: { binding: string; raw: unknown }[]) => {
  const row = buildRow();
  expect(runBatched(row, pastes)).toEqual(runCurrent(row, pastes));
};

describe('productionPlanLinePivotAgg — 배칭 재집계가 per-cell 재집계와 결과 동일', () => {
  it('① D_ 만 전체 붙여넣기', () => {
    const row = buildRow();
    expectSame(dKeys(row).map(binding => ({ binding, raw: 5 })));
  });

  it('② W_ 만 전체 붙여넣기 (하위 D_ 분배)', () => {
    const row = buildRow();
    expectSame(wKeys(row).map(binding => ({ binding, raw: 70 })));
  });

  it('③ D+W+M 전구간 붙여넣기 (컬럼 순서: D→W→M)', () => {
    const row = buildRow();
    const pastes = [...dKeys(row), ...wKeys(row), ...mKeys(row)].map(binding => ({ binding, raw: 1 }));
    expectSame(pastes);
  });

  it('④ D+W+M 전구간, W 를 D 보다 먼저 (순서 의존성 확인)', () => {
    const row = buildRow();
    const pastes = [...wKeys(row), ...dKeys(row), ...mKeys(row)].map(binding => ({ binding, raw: 3 }));
    expectSame(pastes);
  });

  it('⑤ 음수 W_ 입력 (분배 대신 일합계로 원복)', () => {
    const row = buildRow();
    expectSame(wKeys(row).map((binding, i) => ({ binding, raw: i === 0 ? -10 : 42 })));
  });

  it('⑥ 단일 D_ 셀 (월경계 주의 날짜)', () => {
    const row = buildRow();
    const lastNov = dKeys(row).find(k => pivotTag(k).slice(0, 6) === '202611' && pivotTag(k).endsWith('30'));
    expect(lastNov).toBeDefined();
    expectSame([{ binding: lastNov as string, raw: 99 }]);
  });

  it('⑦ 혼합 순서 (실제 복붙처럼 셀 단위 지그재그)', () => {
    const row = buildRow();
    const all = [...dKeys(row), ...wKeys(row), ...mKeys(row)];
    const zig = all.filter((_, i) => i % 2 === 0).concat(all.filter((_, i) => i % 2 === 1));
    expectSame(zig.map((binding, i) => ({ binding, raw: (i % 7) - 2 })));
  });
});

// ===== EditTracker(dirty) 등가성: 배칭의 raw 복원이 현재 흐름과 '수정됨' 집합까지 동일해야 한다 =====
//   EditTracker 는 원본값만 보관하고 'current===원본'이면 엔트리를 삭제한다(editTracker.ts storeChange).
//   파생 재집계가 셀을 원본과 같게 만들면 엔트리가 삭제되는데, 현재 흐름은 '붙여넣기 직전값'을 원본으로
//   재포착해 복구된다 → 배칭도 raw 대입 '직전값'을 원본으로 넘겨야 동일(회귀 가드).
const isSame = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  const na = Number(a);
  const nb = Number(b);
  return Number.isFinite(na) && Number.isFinite(nb) && na === nb;
};
// editTracker.ts storeChange 의 원본보관/삭제 의미 복제.
const makeStore = () => {
  const orig = new Map<string, unknown>();
  const store = (binding: string, origArg: unknown, newVal: unknown) => {
    const has = orig.has(binding);
    const actualOrig = has ? orig.get(binding) : origArg;
    if (isSame(actualOrig, newVal)) orig.delete(binding);
    else if (!has) orig.set(binding, origArg);
  };
  return { orig, store };
};

type Paste = { binding: string; raw: unknown };

// 현재 흐름: 셀마다 (EditTracker 가 raw 기록) → (per-cell 핸들러가 파생 기록). 등록순서상 EditTracker 가 먼저.
const runCurrentTracked = (row0: PivotRow, pastes: Paste[]) => {
  const row = structuredClone(row0);
  const { orig, store } = makeStore();
  const setCell = (k: string, v: number) => {
    store(k, row[k], v);
    row[k] = v;
  };
  for (const { binding, raw } of pastes) {
    const captured = row[binding]; // EditTracker cellChanging (붙여넣기 직전)
    row[binding] = raw;
    store(binding, captured, raw); // EditTracker cellChanged
    referencePerCell(row, binding, setCell);
  }
  return { row, dirty: [...orig.keys()].sort() };
};

// 배칭 흐름: phase1(붙여넣기 중 EditTracker raw 기록) → phase2(flush: 직전값 원본으로 재확정 + 색인 재집계).
const runBatchedTracked = (row0: PivotRow, pastes: Paste[]) => {
  const row = structuredClone(row0);
  const { orig, store } = makeStore();
  // phase1: 실제 붙여넣기 (EditTracker 자체 훅이 raw 를 기록, 파생 없음)
  for (const { binding, raw } of pastes) {
    const captured = row[binding];
    row[binding] = raw;
    store(binding, captured, raw);
  }
  // phase2: grid.pasted flush (ProductionPlanLineGrid.pasteFlush 와 동일 로직)
  const index = buildRowPivotIndex(row);
  const setCell = (k: string, v: number) => {
    store(k, row[k], v);
    row[k] = v;
  };
  for (const { binding, raw } of pastes) {
    const prev = row[binding];
    row[binding] = raw;
    store(binding, prev, raw);
    recomputePivotCell(row, binding, index, setCell); // 배칭 phase2 재집계 = 구현과 동일
  }
  return { row, dirty: [...orig.keys()].sort() };
};

const expectSameTracked = (row0: PivotRow, pastes: Paste[]) => {
  const cur = runCurrentTracked(row0, pastes);
  const bat = runBatchedTracked(row0, pastes);
  expect(bat.row).toEqual(cur.row);
  expect(bat.dirty).toEqual(cur.dirty);
};

describe('productionPlanLinePivotAgg — EditTracker dirty 집합도 현재와 동일', () => {
  it('전구간(D→W→M) 붙여넣기 dirty 동일', () => {
    const row = buildRow();
    expectSameTracked(row, [...dKeys(row), ...wKeys(row), ...mKeys(row)].map(b => ({ binding: b, raw: 1 })));
  });

  it('엣지: 붙여넣은 일합계 == 원본 W 인데 붙여넣은 W 는 다름 (삭제-후-복구 경로)', () => {
    // 한 주(7일)만 구성: orig 일=1(합7), orig W=700, orig M=700. 일 7×100(합700=origW), W=5.
    const row: PivotRow = { MEASURE: 'PROD_PLAN_AMEND' };
    const start = Date.UTC(2026, 10, 16);
    const dOfWeek: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setUTCDate(new Date(start).getUTCDate() + i);
      const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
      row[`D_${ymd}`] = 1;
      dOfWeek.push(`D_${ymd}`);
    }
    const wkTag = `202611${String(isoWeek(pivotTag(dOfWeek[0]))).padStart(2, '0')}`;
    row[`W_${wkTag}`] = 700;
    row['M_202611'] = 700;
    const pastes: Paste[] = [
      ...dOfWeek.map(b => ({ binding: b, raw: 100 })),
      { binding: `W_${wkTag}`, raw: 5 },
      { binding: 'M_202611', raw: 700 },
    ];
    expectSameTracked(row, pastes);
  });
});
