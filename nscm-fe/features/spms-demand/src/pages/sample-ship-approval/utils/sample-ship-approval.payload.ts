// SDM3010 순수함수 — [3.] 출하 정보 편집 사본 / [4.] 편집 초안 / 결재의뢰 작성 IN 조립 / 수정 pending 판정 (테스트 대상).
//   공용 순수함수(체크 초기값·체크 순서·결재의뢰 초안)는 components/sample-approval/sampleApproval.payload.
import { TARGET_KEY_BINDING } from '../../../components/sample-approval/sampleApproval.constants';
import {
  checkedMgmtNosInOrder,
  initialCheckedMgmtNos,
  toReqApprovalDraft,
} from '../../../components/sample-approval/sampleApproval.payload';
import type {
  ReqApprovalDraft,
  ReqApprovalRow,
  SelectedApproval,
  TargetRow,
} from '../../../components/sample-approval/sampleApproval.types';
import { BULK_EMPTY, BULK_SEP } from '../../../lib/bulk-save';
import { toText } from '../../../lib/call-proc';
import { parseAnyDate } from '../../../lib/date';
import {
  type AttachSlotKey,
  SHIP_DATE_BINDINGS,
  SHIP_EDIT_COLUMNS,
  type ShipEditKey,
} from '../sample-ship-approval.constants';
import type { ShipDraft, ShipInfoRow, ShipTargetRow } from '../sample-ship-approval.types';

import type { CreateShipApprovalPayload } from './sample-ship-approval.api';

const keyOf = (row: TargetRow): string => toText(row[TARGET_KEY_BINDING]).trim();

/** 날짜 값(DATE 원형 ISO / 편집기 Date / 'YYYY-MM-DD' / 'YYYYMMDD') → 'YYYY-MM-DD' (빈 값 '') — SP 전달값 */
export const toDateInput = (value: unknown): string => {
  const d = parseAnyDate(value);
  return d ? d.format('YYYY-MM-DD') : '';
};

/** [3.] 편집 컬럼 값 — 날짜는 'YYYY-MM-DD' 로 맞춰 ISO 직렬화 ↔ 편집기 Date 차이를 없앤다 */
const editValue = (row: TargetRow | undefined, binding: string): string =>
  SHIP_DATE_BINDINGS.has(binding) ? toDateInput(row?.[binding]) : toText(row?.[binding]).trim();

/**
 * [3.] 편집 사본 — 서버 품의대상 행을 행마다 복사한다. 그리드 편집(wijmo)은 이 사본을 직접 고친다
 * (쿼리 캐시 원본은 [2.] 그리드와 수정 pending 판정의 기준으로 그대로 둔다).
 */
export const toShipRows = (rows: ShipTargetRow[]): ShipTargetRow[] => rows.map(row => ({ ...row }));

/** 목적지·수신인·비고에 '^' 가 있는 첫 체크 관리 No. — SP 가 '^' 로 split 하므로 결재의뢰 작성 전에 막는다 (없으면 null) */
export const findCaretShipText = (
  shipRows: ShipTargetRow[],
  checked: ReadonlySet<string>
): string | null =>
  shipRows.find(
    row =>
      checked.has(keyOf(row)) &&
      [row.SHIP_SITE, row.SHIP_RCV_USER, row.NOTE].some(v => toText(v).includes(BULK_SEP))
  )?.DPJT_MGMT_NO ?? null;

/** 샘플요청정보 커서 단건 → [4.] 편집 초안 (없으면 빈 값) */
export const toShipDraft = (info: ShipInfoRow | undefined): ShipDraft => ({
  shipEvalResult: toText(info?.SHIP_EVAL_RESULT),
  preTestPlan: toText(info?.PRE_TEST_PLAN),
  checkList: toText(info?.CHECK_LIST),
  etcMemo: toText(info?.ETC_MEMO),
  sampleTestFlag: toText(info?.SAMPLE_TEST_FLAG),
});

/** 결재의뢰 작성 때 보낼 새 첨부 (파일명 + base64 본문) — 페이지가 File 을 읽어 만든다 */
export type EncodedAttachments = Partial<Record<AttachSlotKey, { name: string; base64: string }>>;

/**
 * 결재의뢰 작성 payload — 체크된 관리 No.(그리드 행 순서)와 그 행들의 [3.] 출하 정보를 같은 순서의 '^' 리스트로
 * + [4.] 스칼라 + 새 첨부. 빈 값 = ' ' 센티널 (빈 토큰 행밀림 방지).
 * 새 첨부가 없는 칸은 파일명·본문 '' (SP 가 기존 첨부 유지). 체크 0건이면 null (호출부 NO_SELECTION).
 */
export const toCreateShipApprovalPayload = (
  targetRows: TargetRow[],
  checked: ReadonlySet<string>,
  shipRows: ShipTargetRow[],
  draft: ShipDraft,
  context: SelectedApproval & { cutoffVerId: string; sesDivisionId: string }
): CreateShipApprovalPayload | null => {
  const mgmtNos = checkedMgmtNosInOrder(targetRows, checked);
  if (mgmtNos.length === 0) return null;
  const byKey = new Map(shipRows.map(row => [keyOf(row), row]));
  const shipLists = Object.fromEntries(
    SHIP_EDIT_COLUMNS.map(({ key, binding }) => [
      key,
      mgmtNos.map(no => editValue(byKey.get(no), binding) || BULK_EMPTY).join(BULK_SEP),
    ])
  ) as Record<ShipEditKey, string>;
  return {
    activeFlag: mgmtNos.map(() => 'M').join(BULK_SEP),
    aprId: context.aprId,
    dpjtCode: context.dpjtCode,
    dpjtBuildNo: context.dpjtBuildNo,
    dpjtMgmtNo: mgmtNos.join(BULK_SEP),
    ...shipLists,
    shipEvalResult: draft.shipEvalResult,
    shipEvalResultANm: '',
    shipEvalResultAtch: '',
    preTestPlan: draft.preTestPlan,
    preTestPlanANm: '',
    preTestPlanAtch: '',
    checkList: draft.checkList,
    checkListANm: '',
    checkListAtch: '',
    sampleTestFlag: draft.sampleTestFlag,
    etcMemo: draft.etcMemo,
    etcMemoANm: '',
    etcMemoAtch: '',
    cutoffVerId: context.cutoffVerId,
    sesDivisionId: context.sesDivisionId,
  };
};

/** [2.] 체크 / [3.] 출하 정보 사본 / [4.] 초안 / 새 첨부 / [결재의뢰] 제목·내용이 서버 값과 다른가 — Tree 이동·품의 전환 pending confirm 판정 */
export const hasShipDraftChanges = (
  checked: ReadonlySet<string>,
  targetRows: ShipTargetRow[],
  shipRows: ShipTargetRow[],
  draft: ShipDraft,
  info: ShipInfoRow | undefined,
  hasNewFiles: boolean,
  reqDraft: ReqApprovalDraft,
  req: ReqApprovalRow | undefined
): boolean => {
  const base = initialCheckedMgmtNos(targetRows);
  if (base.size !== checked.size || [...base].some(key => !checked.has(key))) return true;
  if (hasNewFiles) return true;
  const serverByKey = new Map(targetRows.map(row => [keyOf(row), row]));
  const shipChanged = shipRows.some(row => {
    const server = serverByKey.get(keyOf(row));
    return SHIP_EDIT_COLUMNS.some(
      ({ binding }) => editValue(row, binding) !== editValue(server, binding)
    );
  });
  if (shipChanged) return true;
  const shipBase = toShipDraft(info);
  if ((Object.keys(shipBase) as (keyof ShipDraft)[]).some(key => shipBase[key] !== draft[key]))
    return true;
  const reqBase = toReqApprovalDraft(req);
  return reqBase.aprTitNm !== reqDraft.aprTitNm || reqBase.ctn !== reqDraft.ctn;
};
