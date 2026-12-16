# SCP0097 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 필수 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | UsrCombo | 라벨 * 표시 있음. 코드 검증 로직 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged |
| 2 | Parent Item | txtParentID | UsrMultiLineEditor | 확인 필요 | 여러 줄 입력 |
| 3 | Child Item | txtChildID | UsrMultiLineEditor | 확인 필요 | 여러 줄 입력 |

- GET SP 가 STRING_SPLIT 을 사용함. Parent Item, Child Item 다건 입력과의 연결은 확인 필요.
- 조회조건 패널 유형 HidePanel 임.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 | 후속 처리 |
|---|---|---|---|
| 조회 | FindButton > Find_Data > FindData_Main | SCP.SCP0097_GET_SCP_BOM_ELEC | ChangeSheet(SpdSheet.shtMain) |
| 저장 | SaveButton > SaveData_Main | SCP.SCP0097_SAVE_SCP_BOM_ELEC | ERR_MESSAGE 확인 → FindData_Main 재조회 |
| 편집 | EditButton | 없음 | GetSheetInfo(:250), GetCheckedListValue(:253). 동작 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 없음 | 처리 내용 확인 필요 |
| Grid 편집 | SpdMain_EditChange, SpdMain_Changed (dsdmMain) | 없음 | 변경 행 표시 방식 확인 필요 |
| Grid 붙여넣기 | SpdMain_ClipboardPasted | 없음 | 처리 내용 확인 필요 |
| Grid 클릭 | SpdMain_CellClick, SpdMain_CellDoubleClick | 없음 | 처리 내용 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 없음 | 처리 내용 확인 필요 |
| 시트 전환 | SpdMain_ActiveSheetChanged | 없음 | 시트명 "SCP BOM Elec" 이면 ChangeSheet, ChangeActiveSheet |
| 화면 진입 | Form_Load, OnShown | 없음 | OnShown 이 NowGroupID, USER_ID 읽음 |

## 3. division별 Grid 변형

- 시트 SCP BOM Elec 1개, 13컬럼.
- 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 동일함.
- division 분기 코드 0건. 메타 1벌로 구성할 수 있음.

## 4. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0097 행 4건. 그룹별 권한 값 Fact Pack 에 없음, 확인 필요 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| 화면 버튼 | FindButton(R), SaveButton(C/U), EditButton 확인 |
| 삭제(D) | 삭제 전용 엔드포인트 없음. SAVE SP 의 MERGE 안 삭제 처리 여부 확인 필요 |
| 사용자 정보 | OnShown:585 에서 NowGroupID, USER_ID 사용 |

## 5. 미확정 사항

| 번호 | 항목 | 확인 대상 |
|---:|---|---|
| 1 | Division 필수 검증 위치 | 화면 코드 또는 GET SP |
| 2 | Parent Item, Child Item 다건 입력 구분자 | 화면 코드, GET SP STRING_SPLIT 인자 |
| 3 | 저장 대상 행 선정 기준 | SaveData_Main 본문 |
| 4 | 저장 SP 파라미터 구성 (다건 문자열 여부) | SAVE SP 의 UF_FX_STRING_SPLIT, #SPLIT_DATA |
| 5 | 저장 후 재조회 조건 | SaveData_Main 본문 |
| 6 | 편집 가능 컬럼 | SCM_MST_SHEET_COLUMNS CELL_CONTROL_OBJECT_TYPE_CODE 값 |
| 7 | EditButton 동작 | EditButton:250~253 본문 |
| 8 | Grid 이벤트 7개 처리 내용 | 각 핸들러 본문 |
| 9 | spdExcept_Sheet1 용도 | Designer.cs:49 이후 사용처 |
| 10 | 메타 컬럼 표시 순서와 폭 | SCM_MST_SHEET_COLUMNS 13행 |
| 11 | GET 결과 컬럼과 메타 13컬럼 일치 | GET SP 실행 결과 |
| 12 | 그룹별 C/R/U/D 값 | TB_FX_GroupMenuAuth 4행 |
