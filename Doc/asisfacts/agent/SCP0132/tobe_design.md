# SCP0132 TO-BE 설계

## 1. 조회조건

| 컨트롤 | 라벨 원문 | 입력 유형 | 필수 표시 | 값 출처 |
|---|---|---|---|---|
| cboDivision | Division* | 단일 선택 | 있음 | 확인 필요 |
| txtItemId | Model | 여러 줄 입력 | 없음 | btnItemId 클릭 결과 |
| dCalendar | Period* | 기간 | 있음 | 없음 |
| clbModelGroup | Model Group | 다중 선택 | 없음 | 확인 필요 |
| cboValid | Valid | 단일 선택 | 없음 | biz:CommonData.YesOrNo |
| clbStage | Stage | 다중 선택 | 없음 | 확인 필요 |
| clbPlanGroup | Plan Group | 다중 선택 | 없음 | 확인 필요 |
| clbFromSite | From Site | 다중 선택 | 없음 | 확인 필요 |
| clbToSite | To Site | 다중 선택 | 없음 | 확인 필요 |

- FindData_Main:440~442 에서 체크 목록 3개 값을 GetCheckedListValue 로 모음. 대상 컨트롤 3개 이름 확인 필요.
- 목록 컨트롤 값 출처 후보: SCP0132_GET_SEARCH_INFO (SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL 등 참조). 결과셋과 컨트롤 대응 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 |
|---|---|---|
| 화면 진입 | Form_Load > InitControls | YesOrNo 공통코드 조회 |
| 조회조건 목록 | GetSearchInfo | SCP0132_GET_SEARCH_INFO 기반 조회 API, 진입점 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | Refresh*ByDivision 5개 메서드 연동 여부 확인 필요 |
| 조회 | FindButton > FindData_Main | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY 기반 조회 API |
| 저장 | SaveButton > SaveData | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY 기반 저장 API, 저장 뒤 재조회 |
| 편집 | EditButton | 확인 필요 |
| Model 선택 | btnItemId_Click | txtItemId 값 채움, 팝업 여부 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | Plan Group 이름 → 코드 변환을 Grid 붙여넣기 처리에 넣음 |
| Grid 셀 이벤트 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_EditChange, SpdMain_KeyDown | 처리 내용 확인 필요 |

## 3. Division별 Grid 변형

| 시트 | Division 수 | 표시 컬럼 | 차이 |
|---|---:|---:|---|
| CONSTRAINT OF SHIPMENT QTY | 14 | 23 | 없음 |

- 메타 SCM_MST_SHEET_COLUMNS 23행으로 구성함. 코드 추가 컬럼 없음.

## 4. 권한(C/R/U/D)

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| dbo.TB_FX_GroupMenuAuth | 3 | 그룹별 C/R/U/D 값 확인 필요 |
| dbo.TB_FX_MenuItemInfo | 1 | 메뉴 등록 있음 |
| dbo.TB_FX_ProgramInfo | 1 | 프로그램 등록 있음 |
| dbo.TB_FX_Favorite | 1 | 즐겨찾기 1건 |

- 화면 버튼: FindButton, SaveButton, EditButton. 버튼별 권한 분기 코드 추출 0건.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | GetSearchInfo 호출 시점 |
| 2 | Division 변경 시 갱신되는 목록 범위 |
| 3 | 저장 대상 행 구분과 PRE_KEY_VALUES 사용 방식 |
| 4 | Grid 셀 이벤트 5개 처리 내용 |
| 5 | btnItemId 팝업 화면ID |
| 6 | TB_FX_GroupMenuAuth 3행 권한 값 |
| 7 | SIPM_MIN_QYT 컬럼명 유지 여부 |
| 8 | Grid 컬럼 순서, 폭, 셀 유형 (SCM_MST_SHEET_COLUMNS 원문 확인) |
