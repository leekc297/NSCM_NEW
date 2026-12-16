# SCP0023 Outsourcing Capacity 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0023 |
| 화면명 | Outsourcing Capacity |
| 클래스 | SCP0023_OutsourcingCapacity |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 프로그램 정보 | TB_FX_ProgramInfo 1행 |
| 화면 유형 | 조회조건 1행 + 단일 Grid |

## 2. 화면 레이아웃

- SplitContainer 없음. 분할은 Dock Top, Dock Fill 2개 영역임
- 높이 기준 602 (48 + 554). 조회조건 8%, Grid 92%
- 조회조건 항목 좌우 순서는 Location 미추출. 아래 순서는 controls.csv 선언 줄 순서이며 화면 순서 확인 필요

```
SCP0023 Form  Text "Outsourcing Capacity"
├─ usrConditionPanel1   Dock Top, 1084 x 48 (8%), HidePanel           [조회조건]
│   └─ usrLayoutControl2   Dock Fill, 1084 x 48
│       └─ layoutControlGroup2   1084 x 49 (parent 미추출)
│           ├─ Division             199 x 29 : cboDivision    144 x 20
│           ├─ layoutControlItem7   222 x 29 : clbPlantSite   163 x 21
│           ├─ emptySpaceItem1      226 x 29 : 여백
│           ├─ lblItemId            177 x 29 : txtItemId      136 x 21
│           ├─ layoutControlItem4    43 x 29 : btnItemId       39 x 25   [팝업 호출]
│           └─ layoutControlItem13  197 x 29 : txtNickName    131 x 25
├─ spdMain              Dock Fill, 1084 x 554 (92%)                   [그리드]
│   └─ spdMain_Sheet1   시트 Outsourcing Capacity
└─ usrButton1           75 x 23, parent 없음 (배치 확인 필요)

[버튼] FindButton, SaveButton, EditButton 은 공통 툴바 메서드. 툴바 위치 확인 필요
[팝업] btnItemId 클릭 시 Model 팝업. 팝업 화면ID 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y (라벨 *) | SelectedIndexChanged : CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlantSite | UsrCheckedList | "Plant Site" | Form_Load 시 목록 채움 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | "Model" | 없음 | 확인 필요 | 없음 (BtnItemId_Click 이 값 채움) | 다건 입력 텍스트 |
| btnItemId | UsrButton | 없음 | 없음 | 해당없음 | Click : BtnItemId_Click | 팝업 버튼 |
| txtNickName | TextBox | "Nick Name" | 없음 | 확인 필요 | 없음 | Input |
| spdMain | FpSpread | 없음 | 시트 1개 | 해당없음 | EditModeOff : SpdMain_EditModeOff, EditChange : SpdMain_EditChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트명 Outsourcing Capacity | 해당없음 | dsdmMain Changed : SpdMain_Changed | FlexGrid 데이터 |
| usrButton1 | UsrButton | 없음 | 없음 | 해당없음 | 없음 | 용도 확인 필요 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 없음 | 해당없음 | 없음 | 여백 |
| this (Form) | Form | "Outsourcing Capacity" | 없음 | 해당없음 | Load : Form_Load | 화면 컨테이너 |

## 4. 그리드 명세

### 시트 Outsourcing Capacity

- 구성 방식 META(프레임워크), 출처 SCM_MST_SHEET_COLUMNS 13행 (PROGRAM_ID SCP0023)
- 생성 순서 CreateSpread:142 AddSheet → InitSpread:165 InitSheet → InitSpread:167 SetSheetHeaderColumn (헤더 1행)
- 헤더 스타일 Designer.cs:393~396 HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General
- 컬럼 순서는 필드명 정렬임. 화면 순서, 폭, 타입은 메타 원문(COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE) 확인 필요

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| capa_order | Daily Capacity Order | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| created_by | Created By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| creation_date | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| daily_capa_qty | Daily Capacity* | 확인 필요 | META | 14개 division 기본 | 확인 필요 (라벨 *) |
| division_id | Division | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| item_id | Model | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| last_update_date | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| last_updated_by | Last Updated By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| nick_name | Nick Name | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| scm_site_id | Plant Site Code | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| valid_yn | valid_yn | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| vendor_code | Vendor Code | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| vendor_name | Vendor Name | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- HARDCODED 컬럼 0개, 코드 숨김 0개

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 로드 | Form_Load | InitControls > SetChangedControl | `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | clbPlantSite 목록 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | SetChangedControl | `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | clbPlantSite 목록 갱신 |
| btnItemId 클릭 | BtnItemId_Click | Model 팝업, sItemId 반환 | 없음 | txtItemId.Text (.cs:215) |
| 조회 | FindButton | FindData_Main | `SCP.SCP0023_GET_OUTSOURCING_CAPA` | spdMain 시트 Outsourcing Capacity |
| 저장 | SaveButton | SaveData > FindData_Main | `SCP.SCP0023_SAVE_OUTSOURCING_CAPA`, `SCP.SCP0023_GET_OUTSOURCING_CAPA` | 저장 뒤 spdMain 재조회 |
| 편집 | EditButton | GetSheetInfo (.cs:245) | 없음 | 동작 확인 필요 |
| 셀 편집 종료 | SpdMain_EditModeOff | 본문 미추출 | 없음 | 확인 필요 |
| 셀 값 입력 | SpdMain_EditChange | 본문 미추출 | 없음 | 확인 필요 |
| 데이터 변경 | SpdMain_Changed (dsdmMain Changed) | 본문 미추출 | 없음 | 확인 필요 |

## 6. 검증·메시지

| 대상 | 규칙 | 메시지 원문 |
|---|---|---|
| cboDivision | 라벨 "Division*" 필수 표시 | 미추출, 확인 필요 |
| daily_capa_qty | 라벨 "Daily Capacity*" 필수 표시 | 미추출, 확인 필요 |
| 저장, 조회 오류 | SP 오류 처리 | 미추출, 확인 필요 |

## 7. 권한 (C/R/U/D)

| 근거 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0023 13행. 그룹별 값 확인 필요 |
| 코드 버튼 | FindButton, SaveButton, EditButton 추출됨. 행 추가, 삭제 버튼 추출 없음 |

## 8. To-Be 전환 메모

| AS-IS | TO-BE |
|---|---|
| FpSpread spdMain, SetSheetHeaderColumn 메타 생성 | Wijmo FlexGrid, 컬럼 메타 조회(SCM_MST_SHEET_COLUMNS 이관분) |
| UsrCheckedList clbPlantSite | Wijmo MultiSelect, 체크 CODE 목록 전달 |
| UsrMultiLineEditor txtItemId | 다건 입력 텍스트 + Model 팝업 |
| usrConditionPanel1 HidePanel | 접기 가능 조회조건 패널 |
| STRING_SPLIT (UP_FX_GetCommonDataList, SCP0023_GET_OUTSOURCING_CAPA) | Oracle 분해 방식으로 변경. MSSQL 키워드 잔존 금지 |
| #TBLDYNAMICPIVOT_SCP0023_NICKITEM, #TBLDYNAMICPIVOT_SCP0023_PLANT 임시 테이블 | Oracle GTT 또는 WITH 절로 변경 |
| SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 문자열 배열 저장 | 행 단위 저장 파라미터 구성 확인 필요 |
| MERGE SCP_MST_OUTSOURCING_CAPA | Oracle MERGE 문법으로 변경 |
| 저장 뒤 FindData_Main 재조회 | 저장 성공 뒤 조회 API 재호출 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 조회조건 항목 좌우 순서, layoutControlGroup2 연결 |
| 2 | usrButton1 배치, 용도 |
| 3 | Grid 컬럼 순서, 폭, 타입, 편집 가능 컬럼 |
| 4 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed 본문 |
| 5 | EditButton 동작 |
| 6 | Model 팝업 화면ID |
| 7 | txtNickName 조회 반영 여부 |
| 8 | cboDivision 초기값, 콤보 데이터 출처 |
| 9 | AddSheet 인자 1, 1, 35 의미 (CreateSpread:142) |
