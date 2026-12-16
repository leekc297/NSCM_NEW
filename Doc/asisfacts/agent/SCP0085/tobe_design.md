# SCP0085 TO-BE 설계 기초

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 초기값, 동작 |
|---:|---|---|---|---|
| 1 | Division | cboDivision | 다중 선택 | 변경 시 CboDivision_SelectedIndexChanged |
| 2 | 월마감 기준 / 일별 기준 | RdoMonth, RdoDate | 라디오 | 초기값 월마감 기준. 변경 시 SCP.SCP0085_GET_SEARCH_INFO 호출 |
| 3 | Month | monthPicker | 월 선택 | 월마감 기준일 때 표시. 변경 시 datePicker 값 맞춤, SCP.SCP0085_GET_SEARCH_INFO 호출 |
| 4 | Date | datePicker | 일자 선택 | 일별 기준일 때 표시. 변경 시 monthPicker 값 맞춤, SCP.SCP0085_GET_SEARCH_INFO 호출 |
| 5 | Plant | clbPlant | 다중 선택 | 변경 시 clbPlant_SelectedIndexChanged |
| 6 | Material | txtItem_Id, btnItem_Id | 여러 줄 입력 + 버튼 | 버튼 결과를 txtItem_Id 에 넣음 |
| 7 | Profit Center | cboProfit | 다중 선택 | RefreshProfitByDivisionPlant 재조회 대상 여부 확인 필요 |
| 8 | Item Type | clbItemType | 다중 선택 | |
| 9 | Devaluation Age | chkDetail | 체크박스 | 초기 false, designer Visible false. M1~M13 컬럼 39개 표시 전환 |
| - | 안내 문구 | emptySpaceItem3 | 텍스트 | 월, 일 기준에 따라 MSG00378 또는 MSG00379 |

- 월 선택 최대값은 SCP0084_GET_MONTH_RANGE 결과 MAX_YYYYMM 으로 정함 (SetMonthRange:509, 511). 최소값 사용 여부 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 핸들러 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | SCP0084_GET_MONTH_RANGE, SCP0085_GET_SEARCH_INFO | 월 범위 조회, 조회 정보 조회 2건 |
| 월, 일 기준 전환 | rdButton_Changed | SCP0085_GET_SEARCH_INFO | 조회 정보 조회 |
| 월 변경 | MonthPicker_ValueChanged | SCP0085_GET_SEARCH_INFO | 조회 정보 조회 |
| 일자 변경 | DatePicker_ValueChanged | SCP0085_GET_SEARCH_INFO | 조회 정보 조회 |
| 조회 | FindButton > Find_Data | SCP0085_GET_ENDING_INVENTORY 또는 SCP0085_GET_ENDING_INVENTORY_DAILY | 메인 조회 1건. 월, 일 기준 값으로 SP 분기. 분기 조건 확인 필요 |
| Division 변경 | CboDivision_SelectedIndexChanged | 추출 없음 | Plant, Profit Center 재조회 여부 확인 필요 |
| Plant 변경 | clbPlant_SelectedIndexChanged | 추출 없음 | Profit Center 재조회 여부 확인 필요 |
| Material 버튼 | BtnItem_Id_Click | 추출 없음 | 품목 팝업 여부 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 추출 없음 | 동작 확인 필요 |
| Devaluation Age 체크 | ChkDetail_CheckedChanged | 추출 없음 | 화면 안 컬럼 표시 전환. API 호출 여부 확인 필요 |
| 엑셀 내보내기 | ExportExcelData | 없음 | 화면 컬럼 7개 숨기고 _XLS 컬럼 10개 표시해서 내보냄 |

## 3. Division별 Grid 변형

| Division | 최종 표시 컬럼 | 차이 |
|---|---:|---|
| 40 | 78 (판단불가 44) | CELL_TYPE_GR 표시 |
| 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 77 (판단불가 44) | CELL_TYPE_GR 숨김 |

Division 외 표시 전환:

| 조건 | 컬럼 |
|---|---|
| 월마감 기준 | VALUATION_TYPE 표시, YYYYMMDD 숨김 |
| 일별 기준 | YYYYMMDD 표시, VALUATION_TYPE 숨김 |
| Devaluation Age 체크 | M1~M13 QUANTITY, AMOUNT, AMOUNT_KRW 39개 |
| isHeaderViewDetail | UNRESTRICTED_QTY, BLOCKED_STOCK, IN_TRANSIT |

- TO-BE 는 메타 기본 컬럼 56개를 그대로 두고 위 조건을 화면 상태 값으로 처리함

## 4. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| 저장, 삭제 엔드포인트 | 없음. 엔드포인트 4건 전부 조회 |
| TB_FX_GroupMenuAuth | 10행. 그룹별 C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 버튼 | FindButton 사용 확인. 그 외 프레임워크 버튼(엑셀 등) 사용 여부 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 | 내용 |
|---:|---|---|
| 1 | SCP0085_GET_SEARCH_INFO | FoxQuery 미등록. 파라미터, 반환값, 화면 반영 위치 확인 필요 |
| 2 | 메인 조회 SP 분기 | Find_Data:441 의 월별, 일별 선택 조건 확인 필요 |
| 3 | 조회 파라미터 | GetCheckedListValue 4회(Find_Data:413~417)와 SP 파라미터 순서 확인 필요 |
| 4 | isHeaderViewDetail | 값 출처 확인 필요 |
| 5 | chkDetail 노출 | designer Visible false 에서 표시되는 조건 확인 필요 |
| 6 | 핸들러 5건 | CboDivision_SelectedIndexChanged, clbPlant_SelectedIndexChanged, BtnItem_Id_Click, SpdMain_CellDoubleClick, ChkDetail_CheckedChanged 동작 확인 필요 |
| 7 | Footer 합계 | 집계 컬럼 목록 확인 필요 |
| 8 | 조회 조건 배치 | 2줄 배치 좌표 확인 필요 |
| 9 | MSG00378, MSG00379 | 문구 원문 확인 필요 |
