// SDM2060 순수함수 — [4. 샘플 제작 정보] 편집 사본 / 결재의뢰 작성 IN 조립 / 공정표 행 짝짓기 / 수정 pending 판정 (테스트 대상).
//   공용 순수함수(체크 초기값·편집 초안·결재선 벌크)는 components/sample-approval/sampleApproval.payload.
import {
  FLAG_ON,
  TARGET_CHECK_BINDING,
  TARGET_KEY_BINDING,
} from '../../../components/sample-approval/sampleApproval.constants';
import { checkedMgmtNosInOrder } from '../../../components/sample-approval/sampleApproval.payload';
import type {
  DemandInfoDraft,
  SelectedApproval,
} from '../../../components/sample-approval/sampleApproval.types';
import { BULK_EMPTY } from '../../../lib/bulk-save';
import { toText } from '../../../lib/call-proc';
import { parseAnyDate } from '../../../lib/date';
import {
  PROD_CUST_EVAL_BINDING,
  PROD_EDIT_BINDINGS,
  PROD_PIC_ID_BINDING,
  PROD_PLAN_DATE_BINDING,
  PROD_PROCESS_TYPE_BINDING,
} from '../sample-prod-approval.constants';
import type { ProdOperationRow, ProdTargetRow } from '../sample-prod-approval.types';

import type { CreateProdApprovalPayload } from './sample-prod-approval.api';

const CREATE_SEP = '^' as const;

const keyOf = (row: ProdTargetRow): string => toText(row[TARGET_KEY_BINDING]).trim();

/** 처리 예정일 값(DATE 원형 ISO / 편집기 Date / 'YYYY-MM-DD') → 'YYYY-MM-DD' (빈 값 '') */
export const toPlanDateParam = (value: unknown): string => {
  const d = parseAnyDate(value);
  return d ? d.format('YYYY-MM-DD') : '';
};

/** ',' 리스트 토큰 — 빈 값은 ' ' 센티널 (빈 토큰 행밀림 방지) */
const listToken = (value: string): string => (value.trim() === '' ? BULK_EMPTY : value.trim());

/**
 * [4.] 편집 사본 — 서버 품의대상 행을 행마다 복사한다. 그리드 편집(wijmo)은 이 사본을 직접 고친다
 * (쿼리 캐시 원본은 [2.] 그리드와 수정 pending 판정의 기준으로 그대로 둔다).
 */
export const toProdRows = (rows: ProdTargetRow[]): ProdTargetRow[] => rows.map(row => ({ ...row }));

/** 고객 평가 예정 항목에 ',' 가 있는 첫 관리 No. — SP 가 ',' 로 split 하므로 결재의뢰 작성 전에 막는다 (없으면 null) */
export const findCommaCustEvalItem = (
  prodRows: ProdTargetRow[],
  checked: ReadonlySet<string>
): string | null =>
  prodRows.find(
    row => checked.has(keyOf(row)) && toText(row[PROD_CUST_EVAL_BINDING]).includes(CREATE_SEP)
  )?.DPJT_MGMT_NO ?? null;

/**
 * 결재의뢰 작성 payload — 체크된 관리 No.(그리드 행 순서)와 그 행들의 [4.] 편집값을 같은 순서의 ',' 리스트로.
 * 체크 0건이면 null (호출부 NO_SELECTION).
 */
export const toCreateProdApprovalPayload = (
  targetRows: ProdTargetRow[],
  checked: ReadonlySet<string>,
  prodRows: ProdTargetRow[],
  draft: DemandInfoDraft,
  context: SelectedApproval & { cutoffVerId: string; sesDivisionId: string }
): CreateProdApprovalPayload | null => {
  const mgmtNos = checkedMgmtNosInOrder(targetRows, checked);
  if (mgmtNos.length === 0) return null;
  const byKey = new Map(prodRows.map(row => [keyOf(row), row]));
  const column = (pick: (row: ProdTargetRow | undefined) => string) =>
    mgmtNos.map(key => listToken(pick(byKey.get(key)))).join(CREATE_SEP);
  return {
    activeFlag: mgmtNos.map(() => 'M').join(CREATE_SEP),
    aprId: context.aprId,
    dpjtCode: context.dpjtCode,
    dpjtBuildNo: context.dpjtBuildNo,
    dpjtMgmtNo: mgmtNos.join(CREATE_SEP),
    devSpCd: draft.devSpCd.trim(),
    custDevSpCd: draft.custDevSpCd.trim(),
    etcMatr: draft.etcMatr,
    custEvalItem: column(row => toText(row?.[PROD_CUST_EVAL_BINDING])),
    sampleProcessType: column(row => toText(row?.[PROD_PROCESS_TYPE_BINDING])),
    processPlanDate: column(row => toPlanDateParam(row?.[PROD_PLAN_DATE_BINDING])),
    picUserId: column(row => toText(row?.[PROD_PIC_ID_BINDING])),
    cutoffVerId: context.cutoffVerId,
    sesDivisionId: context.sesDivisionId,
  };
};

/** 편집 컬럼 비교값 — 날짜는 'YYYY-MM-DD' 로 맞춰 ISO 직렬화 ↔ 편집기 Date 차이를 무시한다 */
const editValue = (row: ProdTargetRow | undefined, binding: string): string =>
  binding === PROD_PLAN_DATE_BINDING
    ? toPlanDateParam(row?.[binding])
    : toText(row?.[binding]).trim();

/** [4.] 편집 사본이 서버 값과 다른가 — Tree 이동·품의 전환 pending confirm 판정 (그리드가 사본을 직접 고친다) */
export const hasProdDraftChanges = (
  prodRows: ProdTargetRow[],
  targetRows: ProdTargetRow[]
): boolean => {
  const serverByKey = new Map(targetRows.map(row => [keyOf(row), row]));
  return prodRows.some(row => {
    const server = serverByKey.get(keyOf(row));
    return PROD_EDIT_BINDINGS.some(
      binding => editValue(row, binding) !== editValue(server, binding)
    );
  });
};

/**
 * [4.] 하단 공정표 원천 행 — 관리 No. 로 찾는다.
 * mid2 커서에 DPJT_MGMT_NO 가 없으면(현 PKG) 행 순서로 짝짓는다: mid2 는 이 품의에 담긴 관리 No.
 * (품의대상 CNSN_REQ_CHO_YN 'Y' 행)만 같은 정렬(ORDER BY DPJT_MGMT_NO)로 내리므로 그 목록에서의 위치 = mid2 행 위치.
 */
export const findProdOperationRow = (
  operationRows: ProdOperationRow[],
  targetRows: ProdTargetRow[],
  mgmtNo: string
): ProdOperationRow | undefined => {
  if (!mgmtNo) return undefined;
  if (operationRows.some(row => toText(row.DPJT_MGMT_NO).trim() !== ''))
    return operationRows.find(row => toText(row.DPJT_MGMT_NO).trim() === mgmtNo);
  const savedKeys = targetRows
    .filter(row => toText(row[TARGET_CHECK_BINDING]).trim().toUpperCase() === FLAG_ON)
    .map(keyOf);
  const index = savedKeys.indexOf(mgmtNo);
  return index >= 0 ? operationRows[index] : undefined;
};
