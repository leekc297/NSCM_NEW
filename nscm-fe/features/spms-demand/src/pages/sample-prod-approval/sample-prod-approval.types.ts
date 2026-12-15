// SDM2060 커서 행 타입 — 서버 계약(procedures.d.ts SDM2060)의 화면측 별칭.
//   SDM2050 과 같은 커서(목록/샘플요청정보/결재의뢰/결재자·통보자)는 공용 components/sample-approval/sampleApproval.types.
import type { TargetRow } from '../../components/sample-approval/sampleApproval.types';

/** approval 시트 O_CURSOR — [2. 품의대상] 행 + [4. 샘플 제작 정보] 상단 편집 컬럼 (같은 커서) */
export interface ProdTargetRow extends TargetRow {
  PIC_DEPT_ID: string;
  PIC_DEPT_NAME: string;
  /** 고객 평가 예정 항목 — 편집 */
  CUST_EVAL_ITEM: string;
  /** 처리 유형 — 편집 (콤보 SampleProcessType) */
  SAMPLE_PROCESS_TYPE: string;
  SAMPLE_PROCESS_TYPE_NAME: string;
  /** 처리 예정일 — 편집 (DATE 원형 / 편집 후 Date) */
  PROCESS_PLAN_DATE: string;
  /** 관리자 담당자 — 편집 (사용자 검색 팝업. 기본 = 수요 PIC) */
  PRD_PIC_USER_ID: string;
  PRD_PIC_USER_NAME: string;
  PRD_PIC_DEPT_ID: string;
  PRD_PIC_DEPT_NAME: string;
}

/** approval 시트 O_CURSOR_MID2 — [4.] 하단 공정표 원천 (이 품의에 담긴 관리 No. 마다 1행, 라벨 포함) */
export interface ProdOperationRow {
  OP_NAME: string;
  OP_CA: string;
  OP_AN: string;
  OP_PK: string;
  OP_MD: string;
  OP_PA: string;
  PLANT_NM: string;
  LINE_NM: string;
  P_DATE_NM: string;
  /** 현 커서 미반환 — SP 에 추가되면 이 값으로 [4.] 상단 행과 짝짓는다 (없으면 행 순서) */
  DPJT_MGMT_NO?: string;
  [key: string]: string | number | undefined;
}

/** approval 시트 O_CURSOR_MID3 — [5. 샘플 규격 정보] 행 */
export interface SampleSpecRow {
  DPJT_MGMT_NO: string;
  ITEM_NAME: string;
  NICK_NAME: string;
  CASE_NO: string;
  REG_USER_ID: string;
  REG_USER_NAME: string;
  REG_DATE: string;
  ATCH_FILE_NAME: string;
  [key: string]: string | number | undefined;
}
