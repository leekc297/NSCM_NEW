// ⭐ SPMS 공통 — 샘플 화면(SDM2010 생산요청 / SDM2020 계획수율) 좌측 패널 폭 단일 원천.
//   기준 = SDM2020 [1. 샘플 요청 법인] 그리드의 컬럼 폭 합(admin 메타 colWth + 사용자 Column Setting 폭).
//   두 화면의 좌측 패널이 같은 폭이어야 하는데(2026-09-09 사용자 요청) SDM2010 좌측엔 그리드가 없으므로
//   런타임 측정 대신 **같은 메타로 같은 식**으로 계산해 두 화면이 항상 같은 값을 낸다.
//   폭 = Σ 컬럼 폭 + 세로 스크롤바 예약(행이 넘칠 때 가로 스크롤이 생기지 않도록 항상 확보) + 호스트 테두리.
import { useEffect, useState } from 'react';

import { apiClient } from '@foundation/apis';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import { applyGridLayout, fetchGridLayout } from '@shared/components';
import { useSessionStore } from '@shared/stores';

import {
  MENU_ID as PLAN_YIELD_MENU_ID,
  SHEETS as PLAN_YIELD_SHEETS,
} from '../pages/plan-yield/plan-yield.constants';

/** 최초 1회(저장된 폭 없음) 컬럼 메타 도착 전 초기 폭 (scss .container width 와 동일) */
export const SAMPLE_PANEL_DEFAULT_WIDTH = 340;

// wijmo Column.width 미지정(colWth 없음) 시 기본 폭 = columns.defaultSize 100
const DEFAULT_COLUMN_WIDTH = 100;
// 세로 스크롤바(Windows 기본 17px) + 그리드 호스트 좌우 테두리 1px×2
const SCROLLBAR_RESERVE = 17;
const HOST_BORDER = 2;

// ⭐ 마지막으로 계산한 폭을 브라우저에 남긴다 — 다음 진입부터는 메타 도착 전에도 이 폭으로 시작해
//   340 → 좁은 폭으로 튀는 구간이 없다 ("줄인 폭이 기본값" — 2026-09-09 사용자 요청). 메타가 오면 재계산해 갱신.
const STORAGE_KEY = 'spms.samplePanelWidth';

/** 저장된 마지막 폭 — 없거나 읽기 실패면 SAMPLE_PANEL_DEFAULT_WIDTH */
export const readSamplePanelWidth = (): number => {
  try {
    const stored = Number(globalThis.localStorage?.getItem(STORAGE_KEY));
    return Number.isFinite(stored) && stored > 0 ? stored : SAMPLE_PANEL_DEFAULT_WIDTH;
  } catch {
    return SAMPLE_PANEL_DEFAULT_WIDTH;
  }
};

const storeSamplePanelWidth = (width: number): void => {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, String(width));
  } catch {
    /* 저장 불가 환경 — 다음 진입은 기본 폭에서 시작 */
  }
};

/** 표시 컬럼(visible/display) 폭 합으로 패널 폭 계산 — 컬럼이 없으면 저장된 마지막 폭(없으면 기본 폭) */
export const samplePanelWidth = (columns: RawFlexGridColumnConfig[] | undefined): number => {
  const visible = (columns ?? []).filter(c => c.visible !== false && c.display !== false);
  if (visible.length === 0) return readSamplePanelWidth();
  const total = visible.reduce((sum, c) => sum + (c.colWth ?? DEFAULT_COLUMN_WIDTH), 0);
  const width = Math.ceil(total + SCROLLBAR_RESERVE + HOST_BORDER);
  storeSamplePanelWidth(width);
  return width;
};

/** DOM 에 폭을 쓴다 (인라인 style prop 대신 — formatItem 셀 style 과 같은 방식) */
export const applySamplePanelWidth = (container: HTMLElement | null, width: number): void => {
  if (!container) return;
  const px = `${width}px`;
  if (container.style.width !== px) container.style.width = px;
};

/** SDM2020 plant 시트 컬럼 메타(+사용자 Column Setting) — usePlanYieldStore.fetchStaticColumns 와 같은 호출.
 *  SDM2010 이 자기 좌측 폭을 SDM2020 과 맞추기 위해 읽는다. 실패 시 undefined (호출부는 기본 폭 유지). */
export const fetchSamplePlantColumns = async (): Promise<RawFlexGridColumnConfig[] | undefined> => {
  const divisionId = useSessionStore.getState().session.div ?? '';
  try {
    const [result, layout] = await Promise.all([
      apiClient.post<RawFlexGridColumnConfig[]>(`/admin/menu/${PLAN_YIELD_MENU_ID}/column`, {
        sheetNm: PLAN_YIELD_SHEETS.PLANT,
        divisionId,
      }),
      fetchGridLayout({
        menuId: PLAN_YIELD_MENU_ID,
        sheetName: PLAN_YIELD_SHEETS.PLANT,
        columnType: 'C',
        divisionId,
      }),
    ]);
    return applyGridLayout(result.data.result ?? [], layout);
  } catch {
    return undefined; // BE 메타 미응답 시 silent — 기본 폭 유지 (console 금지 룰)
  }
};

/** 그리드 없는 좌측 패널(SDM2010) / 다른 그리드를 가진 좌측 패널(SDM2030)이 SDM2020 과 같은 폭을 쓰기 위한 훅.
 *  시작값 = 저장된 마지막 폭, 탭 진입마다 SDM2020 plant 메타를 읽어 재계산. 메타 미응답이면 시작값 유지.
 *  enabled=false 면 조회하지 않는다 (호출부가 메타를 이미 갖고 직접 계산하는 경우 — components/sample-left-panel). */
export const useSharedSamplePanelWidth = (tabId: unknown, enabled = true): number => {
  const [width, setWidth] = useState(readSamplePanelWidth);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void fetchSamplePlantColumns().then(columns => {
      if (alive && columns) setWidth(samplePanelWidth(columns));
    });
    return () => {
      alive = false;
    };
  }, [tabId, enabled]);
  return width;
};
