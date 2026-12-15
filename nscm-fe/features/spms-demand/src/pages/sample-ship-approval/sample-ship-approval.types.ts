// SDM3010 커서 행 / 편집 초안 타입 — 서버 계약(procedures.d.ts SDM3010 approval)의 화면측 별칭.
//   공용 커서 행(목록·품의대상·결재의뢰·결재자)은 components/sample-approval/sampleApproval.types.
import type {
  DemandInfoRow,
  TargetRow,
} from '../../components/sample-approval/sampleApproval.types';

import type { AttachSlotKey } from './sample-ship-approval.constants';

/** approval 시트 O_CURSOR — [2. 품의대상] 행 + [3. 샘플 요청정보] 하단 출하 정보 편집 컬럼 (같은 커서, 이 품의 AMN 값) */
export interface ShipTargetRow extends TargetRow {
  /** 수량 — 편집 (기본 = 요청수량, SP NVL) */
  SHIP_QTY: string | number;
  /** 포장방법 — 편집 (콤보 SpmsPackType) */
  PACK_TYPE: string;
  /** 운송방법 — 편집 (콤보 SpmsTransType) */
  TRANS_TYPE: string;
  /** 출하처 목적지 — 편집 */
  SHIP_SITE: string;
  /** 출하처 수신인 — 편집 */
  SHIP_RCV_USER: string;
  /** ETD — 편집 (DATE 원형 / 편집 후 Date) */
  ETD: string;
  /** ETA — 편집 (DATE 원형 / 편집 후 Date) */
  ETA: string;
  /** 유/무상 — 편집 (콤보 SpmsPaidType) */
  PAID_TYPE: string;
}

/** approval 시트 O_CURSOR_MID — [3. 샘플 요청정보] 상단 + [4. 출하 평가 결과] 단건 (빌드 헤더 + 출하품의 빌드 정보 ABD).
 *  SALES_PLANT_ID~SHIP_MEMO 는 커서에 남아 있지만 [변경] 시트 이후 화면 미사용 (출하 정보는 관리 No. 별 — ShipTargetRow) */
export interface ShipInfoRow extends DemandInfoRow {
  SALES_PLANT_ID: string;
  SHIP_TO: string;
  ETD: string;
  ETA: string;
  SHIP_MEMO: string;
  SHIP_EVAL_RESULT: string;
  ATCH_FILE_ID_01: string;
  ATCH_FILE_NM_01: string;
  PRE_TEST_PLAN: string;
  ATCH_FILE_ID_02: string;
  ATCH_FILE_NM_02: string;
  CHECK_LIST: string;
  ATCH_FILE_ID_03: string;
  ATCH_FILE_NM_03: string;
  ETC_MEMO: string;
  ATCH_FILE_ID_04: string;
  ATCH_FILE_NM_04: string;
  SAMPLE_TEST_FLAG: string;
}

/**
 * [4.] 편집 초안 — 결재의뢰 작성 SP IN (스칼라). [3.] 출하 정보는 관리 No. 별이라 그리드 편집 사본(ShipTargetRow)이 들고 있다.
 * 첨부 칸 내용(shipEvalResult/preTestPlan/checkList/etcMemo)은 AttachSlotKey 와 같은 이름.
 */
export interface ShipDraft extends Record<AttachSlotKey, string> {
  sampleTestFlag: string;
}

/** [4.] 새로 고른 첨부파일 — 결재의뢰 작성 때만 base64 로 보낸다 (없는 칸 = 기존 첨부 유지, SP NVL) */
export type ShipFiles = Partial<Record<AttachSlotKey, File[]>>;
