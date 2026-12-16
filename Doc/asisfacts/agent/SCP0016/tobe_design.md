# SCP0016 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 필수 | 비고 |
|---:|---|---|---|---|---|
| 1 | Operation Group* | cboBizType | 콤보 | Y | SetOperationGroupByDivision:927 에서 Division 기준 값 설정 |
| 2 | Division* | cboDivision | 콤보 | Y | 변경 이벤트 CboDivision_SelectedIndexChanged, 동작 확인 필요 |
| 3 | Version* | clbVersion | 다중 선택 | Y | 변경 이벤트 ClbVersion_SelectedIndexChanged, 동작 확인 필요 |
| 4 | Period* | dCalendar | 기간 | Y | 변경 시 날짜 컬럼 재구성 |
| 5 | Bucket | cboBucketType | 콤보 | N | 값 DAILY, WEEKLY, WEEKLY_ISO, MONTHLY |
| 6 | Electrode | clbElecType | 다중 선택 | N | SetChangedControl:245, 249 에서 활성 전환 |
| 7 | Project | txtProject + btnProject | 여러 줄 입력 + 팝업 | N | 팝업 화면ID 확인 필요 |
| 8 | Model | txtItem_Id + btnItem_Id | 여러 줄 입력 + 팝업 | N | 팝업 화면ID 확인 필요 |
| 9 | Sum | chkSum | 체크박스 | N | Monthly 컬럼 표시 전환 |

- 조회조건 배치 순서는 Designer 위치 값 미추출. 화면 캡처 대조 필요
- TB_FX_SearchCondition SCP0016 63행 보유. 저장된 조회조건 복원 대상임

## 2. 액션별 API 후보

| 액션 | AS-IS 핸들러 | AS-IS 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load | biz:CommonData.CommonDataList [code=LookupCommon] 2회 | 공통 콤보 조회 API |
| 화면 열기 | Form_Load > CreateSpread | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는 SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 조회 API |
| 조회 | FindButton > FindData_Main | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | 메인 조회 API |
| 조회 | FindButton > FindData_Main | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | 피벗 헤더 조회 API. 메인 조회와 합칠지 확인 필요 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 날짜 헤더 SP | 날짜 헤더 조회 API 재호출 |
| Period 변경 | dCalendar_ValueChanged | 날짜 헤더 SP | 날짜 헤더 조회 API 재호출 |
| Sum 체크 | chkSum_CheckedChanged | 없음 | FE 컬럼 표시 전환 |
| Measure 버튼 | btnMeasure_Click | 날짜 헤더 SP | Measure 선택 팝업 + 헤더 재조회. 팝업 확인 필요 |
| Column 버튼 | BtnColumn_Click | 날짜 헤더 SP | 컬럼 설정 팝업 + 헤더 재조회. 팝업 확인 필요 |
| Project 버튼 | BtnProject_Click | 없음 | Project 팝업 |
| Model 버튼 | BtnItem_Id_Click | 없음 | Model 팝업 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 없음 | 동작 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 없음 | 동작 확인 필요 |

## 3. division별 Grid 변형

- 14개 division 표시 컬럼 20개로 같음. division 분기 Grid 없음
- 변형 요인은 Bucket 4종과 chkSum 값임
- WEEKLY_ISO 는 헤더 구성이 다름. 0줄 MMDD, 1줄 COLUMN_LABEL, 2줄 SUM
- 그 외 Bucket 은 LARGE_CLASS, SMALL_CLASS 병합 헤더 사용함
- 숨김 컬럼 8개(biz_type, bod_id, from_site, KEY_IDX, measure, measure_order_no, to_site, to_yyyymmdd)는 데이터 키로 유지 필요

## 4. 권한

| 항목 | 사실 |
|---|---|
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출 |
| 즐겨찾기 | TB_FX_Favorite 6행 |
| 코드 사용 권한 | 조회(R)만 사용함. 저장, 삭제, 엑셀 업로드 엔드포인트 없음 |

## 5. 미확정 사항

| 번호 | 내용 |
|---:|---|
| 1 | GetSpdTitle:1123 ISO, 비 ISO SP 선택 조건 |
| 2 | InitControls:207, 210 LookupCommon 대상 콤보 2개 |
| 3 | CboDivision_SelectedIndexChanged, ClbVersion_SelectedIndexChanged 동작 |
| 4 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 5 | btnMeasure, btnColumn, btnProject, btnItem_Id 가 여는 팝업 화면ID |
| 6 | SCM_MST_SHEET_MEASURE 시트 Shipment Plan FG 8행 사용처 |
| 7 | SetSpreadColumn DAILY 구간 Weekly 컬럼 최종 표시 값 |
| 8 | clbElecType 활성 전환 조건 |
| 9 | SP 실행 결과 컬럼과 메타 28행 대조 |
| 10 | TB_FX_GroupMenuAuth 13행 C/R/U/D 값 |
