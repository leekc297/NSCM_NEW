import { createSampleApprovalStore } from '../../components/sample-approval/createSampleApprovalStore';

import { MENU_ID } from './sample-prod-approval.constants';

// SDM2060 화면 store — SDM2050 과 같은 상태 축이라 공용 팩토리로 만든다 (components/sample-approval/createSampleApprovalStore).
//   [4.] 샘플 제작 정보 편집 사본은 페이지 state (서버 커서 도착마다 리셋 — 쿼리 캐시가 단일 원천).
export const useSampleProdApprovalStore = createSampleApprovalStore(
  MENU_ID,
  'sample-prod-approval'
);
