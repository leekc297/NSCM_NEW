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
  // 기준년도 — 화면설계서 CALENDAR_YYYY(SCM_SYS_CALENDAR_M 연도 목록). 파라미터 없음. 기본값 당해 년도.
  BASE_YEAR: 'CALENDAR_YYYY',
  // 기준주차 — 화면설계서 DM_AS_FCST_BASE_WEEK. @year(기준년도) 의 월요일 주차 중 이번 주까지, 최신순.
  //   CODE=BASIS_YYYYMMDD(주차 월요일 8자리), NAME='YYYY-MM-DD (W##)'. buildBaseFilters 가 그대로 P_YYYYMMDD 로 넘긴다.
  BASE_WEEK: 'DM_AS_FCST_BASE_WEEK',
} as const;

// 현재 대시보드는 Div=81(Automotive Battery)로만 조회한다(화면설계서: '81' 사업부만 표시).
//   콤보는 선택 가능하지만 옵션을 81 하나로 한정한다. 사업부 확장 시 한정 필터를 풀고 값을 조회조건으로 옮긴다.
export const FIXED_DIVISION = '81';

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
} as const;

// ----- 조회조건 헤더 옵션 -----
//   기준년도·기준주차·BizType·OEM 옵션은 모두 콤보 SQL(COMBO.*)에서 로드한다(하드코딩 제거).
// 최근 업데이트 표시 — 현재는 고정 샘플. 후속으로 배치 실행시각(데이터) 연동.
export const LAST_UPDATED = '2025-05-12 08:30';
