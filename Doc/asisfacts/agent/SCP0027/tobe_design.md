# SCP0027 TO-BE 설계 입력

## 1. 조회조건

| AS-IS 컨트롤 | 라벨 | 값 출처 | 비고 |
|---|---|---|---|
| clbDivision | Division | 확인 필요 | 다중 선택. getDivision:46. 변경 시 ClbDivision_SelectedIndexChanged |
| clbPlantSite | Plant Site | 확인 필요 | 다중 선택. getPlantSite:60 |
| cboOperationGroup | Operation Group | 확인 필요 | getOperationGroup:74. 변경 시 cboOperationGroup_SelectedIndexChanged |
| txtItemId + btnItemId | Model | btnItemId_Click 결과 sItemId | 텍스트 입력 + 검색 버튼 |
| cboValid | Valid | CommonData.YesOrNo | InitControls:287 |

- Division 변경 시 Plant Site 목록 변경 여부는 핸들러 본문이 없어 확인 필요.
- TB_FX_SearchCondition 72행의 조회조건 저장 항목은 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS | TO-BE API 후보 |
|---|---|---|
| 화면 진입 | Form_Load > InitControls | 공통코드 YesOrNo, LookupCommon, PERIOD_ 조회 |
| 조회 | FindButton > FindDataMain:500 | SCP0027_GET_PROJECTROUTE_ELECTRODE 조회 API |
| 저장 | SaveButton > SaveData:698 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE 저장 API, 저장 뒤 재조회 |
| 행 추가 | InsertRow:554 | API 없음. DIVISION_ID 콤보 = GetDivisionWithoutEE 목록 |
| Model 검색 | btnItemId_Click:481 | 팝업 API 확인 필요 |
| 셀 클릭 | SpdMain_CellClick:1026 | PLANT_SITE_ID 콤보를 DIVISION_ID 로 거름. API 없음 |
| 셀 더블클릭 | spdMain_CellDoubleClick | 동작 확인 필요 |
| 셀 변경 | spdMain_Change:938 | nick_name 채움. 출처 DataTable 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted:816~821 | 붙여넣기 중 변경 이벤트 해제 처리 |
| 저장 전 검증 | checkValidN6:1486~1509 | VALID_YN, ORG_TO_YYYYMMDD, DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, ITEM_ID 기준 검증 |

## 3. division별 Grid 변형

14개 division 모두 표시 14개, 숨김 16개로 같음. division 분기 코드 0건. division별 변형 없음.

## 4. 권한

- 메타 행: TB_FX_GroupMenuAuth 12행, TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행.
- 버튼: FindButton (R), SaveButton (C/U). 삭제 엔드포인트 0건.
- 그룹별 C/R/U/D 값은 Fact Pack 에 없어 확인 필요.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | PERIOD_ 공통코드 SP, 테이블과 화면 사용처 |
| 2 | 조회조건 배치 순서와 기본값 |
| 3 | btnItemId 팝업 화면ID |
| 4 | spdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged, cboOperationGroup_SelectedIndexChanged 본문 동작 |
| 5 | IS_PASS_N1~N7 숨김 컬럼 용도와 checkValidN6 외 N1~N5, N7 검증 존재 여부 |
| 6 | 행 삭제 기능 유무 |
| 7 | 메타 31행과 Grid 30컬럼 차이 1건 |
| 8 | 4-2장 SaveData 가 PersonalSettingPopup.SaveData 로 해석된 건 |
