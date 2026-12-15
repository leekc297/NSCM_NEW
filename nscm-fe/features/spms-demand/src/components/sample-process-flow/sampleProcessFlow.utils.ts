// SPMS 공통 — 샘플 현황 Process 커서 순수함수 (테스트 대상 — JSX 없는 파일로 분리).
//   커서 계약 = P_SDMxxxx_GET_PJT_SAMPLE_PROCESS (사내 DB 실측 2026-08-31):
//   DPJT_BUILD_PROCESS(코드 — lookup SPMS_DPJT_BUILD_PROCESS) / DPJT_BUILD_PROCESS_NAME /
//   PROCESS_STATUS(DONE·INPROGRESS·STANDBY·DISABLED — 서버 확정값, FE 재파생 금지) / PROGRESS_CNT / TARGET_CNT /
//   ATTRIBUTE1(단계가 열리는 화면 메뉴 ID — 예 SDM2010 / SDM2020. 단계 클릭 이동의 단일 원천).
import type { ProcessTabDataProps } from '@shared/lges';

import { toText } from '../../lib/call-proc';

/** 샘플 현황 Process 커서 1행 */
export interface SampleProcessRow {
  DPJT_BUILD_PROCESS: string;
  DPJT_BUILD_PROCESS_NAME: string;
  PROCESS_STATUS: string;
  PROGRESS_CNT: string | number;
  TARGET_CNT: string | number;
  /** 단계가 열리는 화면 메뉴 ID — lookup SPMS_DPJT_BUILD_PROCESS.ATTRIBUTE1 (미등재 단계는 빈 값) */
  ATTRIBUTE1?: string;
  [key: string]: string | number | undefined;
}

export type StepStatus = ProcessTabDataProps['item']['status'];

// 서버 상태 문자열 → LGES ProcessTab status. 미지정/미지 값은 대기(standBy)
const STATUS_MAP: Record<string, StepStatus> = {
  DONE: 'done',
  INPROGRESS: 'inProgress',
  STANDBY: 'standBy',
  DISABLED: 'disabled',
};

export const toStepStatus = (status: unknown): StepStatus =>
  STATUS_MAP[toText(status).trim().toUpperCase()] ?? 'standBy';

// ⭐ 잠정 — DISABLED 단계도 클릭으로 이동시킨다 (요청 2026-09-04).
//   LGES ProcessTabItem 은 status==='disabled' 이면 onClick 자체를 호출하지 않는다(라이브러리 내부
//   `i && n !== 'disabled' && i()`). 클릭을 살리는 유일한 레버가 status 라서 표시 상태를 대기로 낮춘다.
//   ⚠ 그 결과 "해당 없음(disabled)"과 "대기(standBy)"가 화면에서 구분되지 않는다. 구분이 다시
//   필요해지면 이 매핑만 지우면 원복된다 (toStepStatus 는 서버 계약 그대로 유지).
const toClickableStatus = (status: StepStatus): StepStatus =>
  status === 'disabled' ? 'standBy' : status;

/** 커서 행 → LGES ProcessTab 데이터 (단계명·건수·상태 = 커서 단일 원천) */
export const toProcessTabData = (rows: SampleProcessRow[]): ProcessTabDataProps[] =>
  rows.map((row, index) => ({
    id: index,
    item: {
      status: toClickableStatus(toStepStatus(row.PROCESS_STATUS)),
      tabName: toText(row.DPJT_BUILD_PROCESS_NAME) || toText(row.DPJT_BUILD_PROCESS),
      currentAmount: Number(toText(row.PROGRESS_CNT) || '0'),
      totalAmount: Number(toText(row.TARGET_CNT) || '0'),
      delay: 0,
    },
    contents: null,
  }));

/**
 * 단계 → 그 단계가 열리는 화면 메뉴 ID (lookup SPMS_DPJT_BUILD_PROCESS.ATTRIBUTE1).
 * 값이 없으면 '' — 호출부는 이동하지 않는다 (메뉴가 아직 안 붙은 단계).
 */
export const toProcessMenuId = (row: SampleProcessRow | undefined): string =>
  toText(row?.ATTRIBUTE1).trim();

/** 현재 화면 단계 코드 → 선택 인덱스 (없으면 undefined) */
export const findProcessIndex = (rows: SampleProcessRow[], menuId?: string): number | undefined => {
  if (!menuId) return undefined;
  const index = rows.findIndex(row => toText(row.ATTRIBUTE1) === menuId);
  return index >= 0 ? index : undefined;
};

// ⭐ 진입 직후 껍데기(빈 흐름 바, 2026-09-10 사용자 요청) — 빌드를 고르기 전에는 process SP 를 부를 수 없다
//   (P_SDM2010_GET_PJT_SAMPLE_PROCESS 는 빌드 필수 — 없으면 NO_DATA_FOUND). 단계 정의의 원천은 그 SP 와
//   같은 lookup SPMS_DPJT_BUILD_PROCESS(LOOKUP_MASTER_DETAIL SEGMENT1=코드, SEGMENT2=단계명)라 admin/lookup
//   으로 직접 읽어 전 단계를 대기(STANDBY)·0건으로 그린다. 메뉴(ATTRIBUTE1)는 싣지 않는다 — 빌드 없는
//   단계 클릭은 이동 없음(toProcessMenuId '' → 호출부 무시).
//   ⚠ admin/lookup 은 LOOKUP_MASTER 에 적힌 이름으로 SEGMENT 를 피벗해 내려준다(production-request.constants
//   DEMAND_LOOKUP_COMBOS 주석). 이 타입의 피벗 이름은 CODE/NAME 으로 가정 — DB 실측과 다르면 여기 키만 바꾼다.
export const PROCESS_LOOKUP = {
  type: 'SPMS_DPJT_BUILD_PROCESS',
  codeKey: 'CODE',
  nameKey: 'NAME',
  /** 단계 묶음 키 — 같은 값끼리 흐름 바에서 테두리로 묶는다 (2026-10-06, admin/lookup 실측 피벗명) */
  groupKey: 'PROCESS_GROUP',
  url: 'URL',
} as const;

/**
 * 단계 묶음 구간 — 같은 PROCESS_GROUP 이 연속된 단계 [시작, 끝] index (빈 그룹은 묶지 않음).
 * 그룹 원천 = 커서 행 PROCESS_GROUP 이 있으면 그 값, 없으면 lookup SPMS_DPJT_BUILD_PROCESS 의 같은 코드 행
 * (process SP 커서는 현재 PROCESS_GROUP 을 안 내린다).
 */
export const toProcessGroupRanges = (
  rows: SampleProcessRow[],
  lookupRows: Record<string, unknown>[] | undefined
): [number, number][] => {
  const groupByCode = new Map(
    (lookupRows ?? []).map(row => [
      toText(row[PROCESS_LOOKUP.codeKey]),
      toText(row[PROCESS_LOOKUP.groupKey]).trim(),
    ])
  );
  const groups = rows.map(
    row =>
      toText(row[PROCESS_LOOKUP.groupKey]).trim() ||
      groupByCode.get(toText(row.DPJT_BUILD_PROCESS)) ||
      ''
  );
  const ranges: [number, number][] = [];
  groups.forEach((group, index) => {
    if (!group) return;
    const last = ranges[ranges.length - 1];
    if (last && last[1] === index - 1 && groups[last[0]] === group) last[1] = index;
    else ranges.push([index, index]);
  });
  return ranges;
};

/** lookup 행 → 껍데기 커서 행 (전 단계 STANDBY / 0건 / 메뉴 없음) */
export const toShellProcessRows = (
  lookupRows: Record<string, unknown>[] | undefined
): SampleProcessRow[] =>
  (lookupRows ?? []).map(row => ({
    DPJT_BUILD_PROCESS: toText(row[PROCESS_LOOKUP.codeKey]),
    DPJT_BUILD_PROCESS_NAME: toText(row[PROCESS_LOOKUP.nameKey]),
    PROCESS_STATUS: 'STANDBY',
    PROGRESS_CNT: 0,
    TARGET_CNT: 0,
    ATTRIBUTE1: toText(row[PROCESS_LOOKUP.url]),
  }));
