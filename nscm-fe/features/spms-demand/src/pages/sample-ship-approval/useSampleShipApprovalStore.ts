import { createSampleApprovalStore } from '../../components/sample-approval/createSampleApprovalStore';

import { APPROVAL_MENU_ID } from './sample-ship-approval.constants';

// SDM3010 화면 store — SDM2050/2060 과 같은 상태 축이라 공용 팩토리로 만든다 (components/sample-approval/createSampleApprovalStore).
//   [3.]·[4.] 편집 초안과 새 첨부파일은 페이지 state (서버 커서 도착마다 리셋 — 쿼리 캐시가 단일 원천).
export const useSampleShipApprovalStore = createSampleApprovalStore(
  APPROVAL_MENU_ID,
  'sample-ship-approval'
);
