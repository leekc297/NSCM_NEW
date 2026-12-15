export const MENU_ID = 'DMF0084' as const;
export type MENU_ID = typeof MENU_ID;

// 조회조건 Div 콤보 — 화면설계서 조회조건 표: MyDivision(@sesUserId), 단일, 기본 81, '81' 사업부만 표시.
//   MyDivision SQL 이 EE 제외(ATTRIBUTE3 <> 'EE')·사용자 권한을 이미 걸므로 FE 후처리는 81 한정만 한다.
export const COMBO = {
  DIVISION: 'MyDivision',
  // Biz Type — 화면설계서 DM_AS_FCST_BIZ_TYPE. CODE/NAME = MA01 Cell · MA02 Pack · MA03 Module. 파라미터 없음.
  //   CODE 를 그대로 P_BIZ_TYPE 로 넘긴다(PKG_DMF0084 이 BIZ_CD 로도 거른다 — DB 실측 2026-11-30).
  BIZ_TYPE: 'DM_AS_FCST_BIZ_TYPE',
  // OEM(End Customer) — 화면설계서: EndCustomerByDivisionDept(@divisionId·@deptId, @sesUserId 는 BE 주입).
  //   Div=81 고정 전달, 팀 조건이 없으므로 @deptId 는 'ALL'(무필터).
  END_CUSTOMER: 'EndCustomerByDivisionDept',
  // 기준년도 — DM_AS_FCST_BASE_YEAR(배치 결과 DM_ANL_DMD_AS_FCST_ITEM 의 ISO 주차 연도 + 당해 년도, 최신순).
  //   토큰 @divisionId(DB 실측 2026-12-07) — 미전달 시 '' 가 NULL 로 풀려 전 사업부 연도가 섞이므로 81 을 넘긴다.
  BASE_YEAR: 'DM_AS_FCST_BASE_YEAR',
  // 기준주차 — 화면설계서 DM_AS_FCST_BASE_WEEK. @year(기준년도) 의 월요일 주차 중 이번 주까지, 최신순.
  //   CODE=BASIS_YYYYMMDD(주차 월요일 8자리), NAME='YYYY-MM-DD (W##)'. buildBaseFilters 가 그대로 P_YYYYMMDD 로 넘긴다.
  BASE_WEEK: 'DM_AS_FCST_BASE_WEEK',
  // 수요 예측 추이 제품 — 화면설계서 DM_AS_FCST_NICK_NAME(관리품목대상 LOOKUP DMF0084_TARGET_ITEM), 단일.
  //   토큰 @divisionId(DB 실측 2026-12-03). CODE=NAME=NickName.
  NICK_NAME: 'DM_AS_FCST_NICK_NAME',
  // AI Model 조정 사유 — LOOKUP DMF0084_ADJ_REASON(SEGMENT1 CODE, SEGMENT2 NAME, DISPLAY_SEQ 순 — 기타 ETC 가 마지막).
  //   토큰 없음(DB 실측 2026-12-11).
  ADJ_REASON: 'DM_AS_FCST_ADJ_REASON',
} as const;

// Div 콤보 옵션 한정값(화면설계서: '81' 사업부만 표시) — useDivisionOptions 가 MyDivision 결과를 이 값으로 거른다.
//   조회·팝업은 이 상수가 아니라 콤보에서 선택한 값을 쓴다(권한이 없으면 옵션이 비어 조회하지 않는다).
//   사업부 확장 시 이 한정 필터만 풀면 된다.
export const FIXED_DIVISION = '81';

// AI 결과 엑셀 업로드 — 한 파일의 3시트를 '순서대로' 처리한다(파일 내 시트 라벨은 신뢰하지 않는다,
//   사용자 지시 2026-12-04). SCM_ADM_EXCEL_COLUMNS(PROGRAM_ID='DMF0084') SHEET_NAME 과 1:1 —
//   BE 가 파일 시트 index 0·1·2 를 이 순서에 매핑해 검증/적재한다(PKG_DMF0084.P_DMF0084_AI_EXCEL_UPLOAD).
export const AI_UPLOAD_SHEETS = ['aiModelResult', 'aiModelAccuracy', 'aiModelInfo'] as const;
// Excel Form 에서 날짜 서식(yyyy-mm-dd)을 걸 컬럼 — proc 가 날짜로 검증하는 칸
//   (aiModelResult RUN_DT·ADJ_UPDATE, aiModelAccuracy RUN_DT). 같은 헤더명은 시트 구분 없이 적용된다.
export const AI_UPLOAD_DATE_COLUMNS = ['RUN_DT', 'ADJ_UPDATE'] as const;
// 업로드/양식 버튼 권한·라우팅 코드(MNU_BTN) — 기존 등록 UPLOAD 버튼 재사용.
export const AI_UPLOAD_BTN = 'UPLOAD' as const;

// 위젯별 조회 프로시저 sheetName — 등록 SHT_NM(SCM_ADM_API_URL_M)과 글자 그대로 일치해야
//   BE 라우팅(menuId/sheetName/call-proc)이 맞는다. PKG_DMF0084.P_DMF0084_GET_* 에 1:1 대응.
export const SHEETS = {
  KPI: 'kpi',
  PRODUCT_STATUS: 'productStatus',
  RISK_HEATMAP: 'riskHeatmap',
  EXCESS: 'excess',
  FORECAST_INFO: 'forecastInfo',
  DEMAND_TREND: 'demandTrend',
  INVENTORY_PROJECTION: 'inventoryProjection',
  COVER_TREND: 'coverTrend',
  MAPE: 'mape',
  MAPE_TREND: 'mapeTrend', // 예측 정확도 꺾은선 — P_DMF0084_GET_MAPE_TREND(제품·단위·측정 × M0~M12 누적)
  // AI Model 조정 팝업 — P_DMF0084_GET_AI_MODEL_ADJ_TITLE(헤더) · P_DMF0084_GET_AI_MODEL_ADJ(데이터).
  AI_MODEL_ADJ_TITLE: 'aiModelAdjTitle',
  AI_MODEL_ADJ: 'aiModelAdj',
  // 「최근 업데이트」 — P_DMF0084_GET_LAST_UPDATE(사업부·기준주차의 집계 배치·AI 수신 일시 중 늦은 값)
  LAST_UPDATE: 'lastUpdate',
} as const;

// TEMP: [AI Model조정] 버튼·팝업 제목 — 라벨 코드 미등록. 등록 후 labels.ts 로 옮긴다.
export const AI_MODEL_ADJ_LABEL = 'AI Model조정';

// ----- 조회조건 헤더 옵션 -----
//   기준년도·기준주차·BizType·OEM 옵션은 모두 콤보 SQL(COMBO.*)에서 로드한다(하드코딩 제거).
