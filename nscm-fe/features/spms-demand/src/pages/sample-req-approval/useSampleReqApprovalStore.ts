import { createSampleApprovalStore } from '../../components/sample-approval/createSampleApprovalStore';

import { MENU_ID } from './sample-req-approval.constants';

// SDM2050 화면 store — 상태 축(filters / selected / aprId / tempAprId / inProgressOnly / staticColumns)은
//   SDM2060 과 같아 공용 팩토리로 만든다 (components/sample-approval/createSampleApprovalStore).
export const useSampleReqApprovalStore = createSampleApprovalStore(MENU_ID, 'sample-req-approval');
