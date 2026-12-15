// SDM2010 화면의 이름표 — 다른 모든 파일이 여기서 import 한다.

// 화면 고유 ID. BE API 경로(/admin/menu/SDM2010/column)와 procedures.d.ts 의
// RawProcedureMap 키의 기준이 된다.
export const MENU_ID = 'SDM2010' as const;
export type MENU_ID = typeof MENU_ID;

// SDM2010 Production Request (샘플 수요 > 샘플제작 요청 > 생산 요청 — ROUTE_PATH
// 'spms-demand/production-request').
//   ⭐ 정본 원천 = 화면설계서 `Doc/화면설계서_SDM/SDM2010_ProdReq_화면설계서_20260824.xlsx`
//     (AS-IS GSCM 대응 화면 부재 — 순수 신규).
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree 의 빌드 No. 선택이 곧 조회 트리거다.
//   구성 = Tree(샘플 현황) + ProcessFlow(샘플 현황 Process) + 샘플 빌드 등록 패널(조회/편집 모드)
//     + 샘플 수요 등록 그리드(Insert/Delete/Save).
//   SP 4본 = PKG_SDM2010 (P_SDM2010_GET_PJT_SAMPLE_TREE / GET_PJT_SAMPLE_PROCESS /
//     GET_PJT_SAMPLE_BUILD / SAVE_PJT_SAMPLE_BUILD).
//   ⚠ 설계서 정오 메모(개발 중 확정 필요):
//     - 샘플수요등록 시트의 조회 프로시저가 Tree SP(P_SDM2010_GET_PJT_SAMPLE_TREE)로 적혀 있음
//       (복붙 정황) — 수요 그리드 전용 GET/SAVE SP 는 시트명 'demand' 로 PROC_M 등재 시 확정.
//     - SAVE_PJT_SAMPLE_BUILD 의 IN 파라미터에 P_DPJT_BUILD_SEQ 가 2회(빌드/묶음) 등장 —
//       묶음 차수는 P_DPJT_BIND_SEQ 오기로 보고 bindSeq 로 전달한다.

// 서버로 보낼 sheet 이름(요청). PROC_M(API_ID 시트 토큰) 등재 기준 — 화면설계서 시트와 1:1:
//   TREE(샘플현황/샘플수요등록 시트) / PROCESS(Process 시트) / BUILD(샘플빌드등록 시트) /
//   DEMAND(샘플수요등록 그리드 — SP 미확정, 위 정오 메모).
export enum SHEETS {
  TREE = 'tree',
  PROCESS = 'process',
  BUILD = 'build',
  DEMAND = 'demand',
  PICUSER = 'picUserList',
  POPPIC = 'poppic',
  PIC = 'pic',
}

// 커서명 'data' (PROC_M 실등재 — SDM1020/SDM5010 RESPONSE_SET 용법 동일)
export enum RESPONSE_SET {
  DATA = 'data',
}

// 버튼 BTN_CD (SCM_ADM_MNU_BTN_MPG_M — 03_META §[6])
export const BTN = {
  /** 샘플 빌드 저장 — PKG_SDM2010.P_SDM2010_SAVE_PJT_SAMPLE_BUILD (단건 call-proc) */
  SAVE_BUILD: 'SAVEBUILD',
  /** 기존 빌드 특이사항 저장 — PKG_SDM2010.P_SDM2010_SAVE_PJT_SAMPLE_BUILD_NOTE (단건 call-proc) */
  SAVE_BUILD_NOTE: 'SAVENOTE',
  /** 샘플 수요 저장 — PKG_SDM2010.P_SDM2010_SAVE_PJT_SAMPLE_DEMAND
   *  (⭐ 행별 단건 call-proc — SDM1020 확정 계보: '^' bulk join 금지) */
  SAVE_DEMAND: 'SAVE',
  /** 권한 없는 PIC 권한(WRITE) 부여 — PKG_SDM2010.P_SDM2010_SAVE_PIC_AUTH (수요 저장 후 confirm 예) */
  SAVE_PIC_AUTH: 'SAVEAUTH',
  /** 삭제 — PKG_SDM2010.P_SDM2010_DELETE_PJT_SAMPLE_BUILD (수요 저장 후 confirm 예) */
  DELETE_PJT: 'DELETE',
} as const;

// 본 화면이 담당하는 프로세스 단계 코드 (lookup SPMS_DPJT_BUILD_PROCESS — ProcessFlow 선택 표시)
export const CURRENT_PROCESS = 'PROD_REQ' as const;

// 빌드 차수 편집 모드 드롭다운 lookup 타입 (SCM0001_GET_LOOKUP_VALUES 도메인 — SDM1020 LOOKUP
//   소비 패턴 동일). ⚠ 설계서에 도메인 미기재 — lookup 원장 등재 시 타입명 확정 필요.
export const LOOKUP = {
  BUILD_TYPE: 'SPMS_DPJT_BUILD_TYPE', // 빌드 차수 구분 (A/B/…)
  BIND_TYPE: 'SPMS_DPJT_BIND_TYPE', // 묶음 차수 구분
  // 샘플 수요 등록 그리드 셀 콤보 2종 — LOOKUP_MASTER.LOOKUP_TYPE 직접 조회(admin/lookup).
  //   admin 메타 cellCboDataTp 경로(admin/combo → SCM_ADM_CMBO_SQL_M)는 이 컬럼들이 등록돼 있지
  //   않아 늘 0건이었다 — Division 만 공용 콤보(SCM_ADM_CMBO_SQL_M 'Division')라 정상 동작했다.
  //   요청공정(REQ_ROUTE)은 2026-11-06 콤보 SQL 등록으로 메타 경로로 전환 (reqRoute.ts 주석).
  USE_TYPE: 'SPMS_DPJT_USE_TYPE', // 용도구분
  PROC_TYPE: 'SPMS_SAMPLE_PROCESS_TYPE', // 처리 유형
} as const;

// 샘플 수요 등록 그리드 콤보 컬럼 binding -> LOOKUP_TYPE. SampleDemandGrid 가 이 컬럼들만은
//   admin 메타(cellCboDataTp)를 무시하고 LOOKUP_MASTER 를 직접 조회한다(위 LOOKUP 주석 참고).
//   ⚠ 키는 LOOKUP_TYPE 이름이 아니라 실제 그리드 컬럼 binding(=colNm, procedures.d.ts SDM2010.demand
//   커서 필드명)과 일치해야 한다 — 요청공정 컬럼은 REQ_ROUTE 다(LOOKUP.REQ_ROUTE 는 백엔드
//   LOOKUP_TYPE 값일 뿐 컬럼명이 아니다. 과거 두 이름이 달라(REQ_PROCESS) 착각해 키를 잘못 써서
//   요청공정 콤보가 항상 매칭 실패했었다).
//   ⭐ code/name 키는 타입마다 다르다 (2026-09-08 DB 실측). admin/lookup(PR_GET_LOOKUP_INFO_LIST)은
//   CODE/NAME 고정 컬럼을 내려주는 게 아니라, SCM_ADM_LOOKUP_MASTER 에 타입별로 적힌 이름으로
//   SEGMENT/ATTRIBUTE 를 피벗해 내려준다:
//     SPMS_DPJT_USE_TYPE      SEGMENT1=CODE     SEGMENT2=NAME
//     SPMS_SAMPLE_PROCESS_TYPE SEGMENT1=CODE    SEGMENT2=NAME
//     SPMS_REQ_OPERATION      SEGMENT1=DIVISION SEGMENT2=STACK_METHOD SEGMENT5=SP_OP
//                             ATTRIBUTE1=SP_OP_GROUP_NAME ATTRIBUTE2=OPERATION ATTRIBUTE3=OPERATION_NAME
//                             ATTRIBUTE6=UOM ATTRIBUTE7=수요입력 ATTRIBUTE8=수율
//   요청공정을 CODE/NAME 으로 읽어 80행이 전부 빈 항목으로 뜨던 사고를 여기서 막는다.
//   저장값(REQ_ROUTE)은 SP_OP(SEGMENT5) — PKG_SDM2030 이 SDM.REQ_ROUTE = LKD.SEGMENT5 로 조인한다.
export interface DemandLookupCombo {
  /** LOOKUP_MASTER.LOOKUP_TYPE */
  type: string;
  /** 셀에 저장되는 값의 키 */
  codeKey: string;
  /** 드롭다운에 보이는 이름의 키 */
  nameKey: string;
}

export const DEMAND_LOOKUP_COMBOS: Record<string, DemandLookupCombo> = {
  USE_TYPE: { type: LOOKUP.USE_TYPE, codeKey: 'CODE', nameKey: 'NAME' },
  PROC_TYPE: { type: LOOKUP.PROC_TYPE, codeKey: 'CODE', nameKey: 'NAME' },
};

// ⭐ 요청공정 콤보 SQL 행 좁힘/UOM 자동 채움 키 — 콤보 SQL 별칭과 일치해야 한다
//   (CODE=SEGMENT5, NAME=ATTRIBUTE3, STACK_METHOD=SEGMENT2, UOM=ATTRIBUTE6).
//   선택 빌드의 공법으로 좁힌다(reqRoute.ts). '수요입력'(ATTRIBUTE7)='Y' 는 콤보 SQL WHERE 에서 거른다.
export const REQ_ROUTE_STACK_METHOD_KEY = 'STACK_METHOD' as const;
export const REQ_ROUTE_UOM_KEY = 'UOM' as const;

// PIC 담당자 컬럼 binding — 콤보가 아니라 사용자 검색 팝업(UserSearchPopup) 더블클릭으로 채운다.
//   커서 실제 컬럼명(SDM2010.demand PIC_USER_ID)과 반드시 일치해야 더블클릭 판정이 매칭된다.
//   ⚠ 과거 'PIC' 로 잘못 적혀 있어(실제 colNm 은 PIC_USER_ID) 더블클릭이 한 번도 매칭되지
//   않았다(항상 무반응) — production-request.api.ts 의 row.PIC_USER_ID 사용과 대조해 확인.
export const DEMAND_PIC_BINDING = 'PIC_USER_ID' as const;
export const DEMAND_DEPT_BINDING = 'PIC_DEPT_ID' as const;
export const DEMAND_DEPT_NAME_BINDING = 'PIC_DEPT_NAME' as const;

// PIC 담당자 이름 컬럼 — 커서가 함께 내려주는 표시용 값(2026-09-08 SP 보완).
//   그리드 컬럼이 아니라 행 데이터에만 있어서 formatItem 이 PIC 셀 텍스트를 이 이름으로 덮는다
//   (셀에 저장되는 값 = 저장 payload 가 그대로 쓰는 ID 라 건드리지 않는다).
export const DEMAND_PIC_NAME_BINDING = 'PIC_USER_NAME' as const;

// 요청 공정 컬럼 binding — 선택 시 같은 행 UOM 자동 채움 대상 판정에 쓴다.
export const DEMAND_REQ_ROUTE_BINDING = 'REQ_ROUTE' as const;
// 단위(UOM) 컬럼 binding — 요청 공정 lookup 행의 UOM 값을 그대로 옮겨 담는다.
export const DEMAND_UOM_BINDING = 'UOM' as const;
export const DEMAND_STATUS_BINDING = 'STATUS' as const;
export const DEMAND_DIVISION_ID_BINDING = 'DIVISION_ID' as const;
// 생산코드(Item) 컬럼 binding — 콤보가 아니라 Model/Nickname 팝업(model-item-popup)
//   더블클릭으로 채운다(PIC 담당자와 같은 처방 — SDM2010.demand 컮넌명 ITEM_ID).
export const DEMAND_ITEM_ID_BINDING = 'ITEM_ID' as const;
export const REQ_ROUTE_BINDING = 'REQ_ROUTE' as const;

// 셀코드 컬럼 binding — 생산코드 팝업(model-item-popup)이 선택 행의 CELL_CODE 를 함께 내려주면
//   같은 행 셀코드 칸에 옮겨 담는다(요청 공정 → UOM 자동 채움과 같은 처방). 저장 payload cellId 원천.
export const DEMAND_CELL_ID_BINDING = 'CELL_ID' as const;
export const DEMAND_DATE_BINDING = ['PRDN_REQ_DTM', 'SHIP_REQ_DATE'] as const;
export const DEMAND_COL_BINDING = [
  'REQ_ROUTE',
  'DPJT_USE_TYPE_DETAIL',
  'REQ_QTY',
  'ITEM_ID',
] as const;
export const DEMAND_NOTE_BINDING = 'NOTE' as const;
export const DEMAND_OLD_NOTE_BINDING = 'OLD_NOTE' as const;

// MSG 매핑 — 전부 기존 코드 재사용 (설계서 메시지 코드 시트 미기재 — 신규 채번 없음)
export const MSG = {
  SAVE_CONFIRM: 'MSG00001', // 저장 confirm
  SAVED: 'MSG00002', // 저장 성공 (toast)
  SAVE_FAIL: 'MSG00003', // 저장 실패
  NO_CHANGES: 'MSG00004', // 수정된 내용 없음
  REQUIRED_INPUT: 'MSG00013', // 필수값 입력
  NO_SELECTION: 'MSG00014', // 선택 항목 없음
  PENDING_SEARCH_CONFIRM: 'MSG00703', // 수정 pending 중 재조회/트리 이동 confirm
  MISS_AUTH_CONFIRM: 'MSG01453', // ⚠ 채번 필요 — 권한 없는 PIC 권한 부여 confirm
  DELETE_CONFIRM: 'MSG00683',
  DELETE_FAIL: 'MSG01077',
  DELETE: 'MSG01064',
  REQUIRED_VALUE: 'MSG00429',
  SAVE_DATE_VALUE: 'MSG01476',
} as const;

// 수요 그리드 신규 행에 심는 키 컴럼 (Tree 선택 정보 — 다만 커서(SDM2010.demand)에는 DPJT_BUILD_NO 만 있다.
//   DPJT_CODE 는 어느 행에도 없어 그리드 컴럼 바인딩이 안 되므로 주입하지 않는다 —
//   저장 SP IN dpjtCode 는 selected(Tree 선택) 에서 직접 전달한다.)
export const DEMAND_KEY_BINDINGS = {
  DPJT_BUILD_NO: 'DPJT_BUILD_NO',
} as const;
