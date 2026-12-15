// SDM2050 순수함수 — 결재의뢰 작성 IN 조립 (테스트 대상). 체크 초기값·편집 초안·결재선 벌크 등 공용 순수함수는
//   components/sample-approval/sampleApproval.payload (SDM2060 과 공유).
//   결재의뢰 작성 SP 는 ',' split 이라 이 payload 만 콤마 조인이다 (utils/sample-req-approval.api 주석).
import { checkedMgmtNosInOrder } from '../../../components/sample-approval/sampleApproval.payload';
import type {
  DemandInfoDraft,
  SelectedApproval,
  TargetRow,
} from '../../../components/sample-approval/sampleApproval.types';

import type { CreateApprovalPayload } from './sample-req-approval.api';

const CREATE_SEP = '^' as const;

/**
 * 결재의뢰 작성 payload — 체크된 관리 No. 만 ',' 리스트로 (SP UF_FX_STRING_SPLIT(…, ',')). 체크 0건이면 null (호출부 NO_SELECTION).
 * 관리 No. 순서는 그리드 행 순서를 따른다.
 */
export const toCreateApprovalPayload = (
  rows: TargetRow[],
  checked: ReadonlySet<string>,
  draft: DemandInfoDraft,
  context: SelectedApproval & { cutoffVerId: string; sesDivisionId: string }
): CreateApprovalPayload | null => {
  const mgmtNos = checkedMgmtNosInOrder(rows, checked);
  if (mgmtNos.length === 0) return null;
  return {
    activeFlag: mgmtNos.map(() => 'M').join(CREATE_SEP),
    aprId: context.aprId,
    dpjtCode: context.dpjtCode,
    dpjtBuildNo: context.dpjtBuildNo,
    dpjtMgmtNo: mgmtNos.join(CREATE_SEP),
    devSpCd: draft.devSpCd.trim(),
    custDevSpCd: draft.custDevSpCd.trim(),
    etcMatr: draft.etcMatr,
    cutoffVerId: context.cutoffVerId,
    sesDivisionId: context.sesDivisionId,
  };
};
