=== FILE: business_analysis.md ===
# SCP0130 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0130 |
| 클래스 | SCP0130_ScheduledRecieptInformation |
| 폼 Text | "Integration PSI" (Designer.cs:698) |
| 도메인 | SCP |
| 업무 대상 | 시트 2개에서 SCP_OPMZ_VIRTUAL_BOM, SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION 행을 조회, 저장함 |
| 업무 목적 원문 | Fact Pack 에 없음. 확인 필요 |
| 범위 | 조회조건 목록 SP 1개, 조회 SP 2개, 저장 SP 2개, 공통코드 1개 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.csproj |
| 배포 상태 | .sln 미등록 프로젝트임 (files.csv sln_registered=N). 운영 사용 여부 확인 필요 |
| 메뉴 위치 | TB_FX_MenuItemInfo 1행 있음. 메뉴 경로, 표시명 확인 필요 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load → InitControls:193 에서 cboValid 에 biz:CommonData.YesOrNo 바인딩함. InitSpread:444 에서 활성 시트를 "Virtual BOM" 으로 지정함 | cboValid 목록 표시, Virtual BOM 시트 활성 |
| 2 | 시트 탭 전환 | spdSub_ActiveSheetChanging 실행 뒤 SpdMain_ActiveSheetChanged → GetSearchInfo:245 에서 SCP.SCP0130_GET_SEARCH_INFO 호출함. btnItemId.Visible 을 true(1473) 또는 false(1488)로 바꿈. lblChildMaterial.Text 를 "Child Material"(1477) 또는 "Material"(1493)로 바꿈 | 조회조건 목록 갱신. 시트별 분기 조건 확인 필요 |
| 3 | Division 변경 | ClbDivision_SelectedIndexChanged 실행 | 본문 미추출. 확인 필요 |
| 4 | Plan Group 변경 | CboPlanGroup_SelectedIndexChanged 실행 | 본문 미추출. 확인 필요 |
| 5 | Parent Model 버튼 클릭 | btnItemId_Click:1462 에서 txtItemId.Text = itemId | txtItemId 값 채움. itemId 출처 확인 필요 |
| 6 | From Date 변경 | DatePicker_ValueChanged 실행 | 본문 미추출. 확인 필요 |
| 7 | 조회 | FindButton → FindData_Main. _sActiveSheetName == "Virtual BOM" 이면 ChangeSheet Virtual BOM(578), 아니면 ChangeSheet Scheduled Reciept Information(586) 실행함. 596, 597, 599, 602 줄에서 GetCheckedListValue 로 CODE 를 읽고 619 줄에서 SP 호출함 | 활성 시트 grid 에 결과 표시 |
| 8 | grid 에 붙여넣기 | SpdMain_ClipboardPasted:1435 에서 dtPlanGroup 의 NAME 이 붙여넣은 셀 Text 와 같은 행의 CODE 를 읽음 | Plan Group 이름 → 코드 변환 |
| 9 | 저장 | SaveButton → SaveData. 952 줄 SCP.SCP0130_SVAE_VIRTUAL_BOM, 1223 줄 SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION 호출 뒤 FindData_Main 재실행함 | 저장 뒤 재조회 결과 표시 |
| 10 | 편집 버튼 | EditButton:537 에서 GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) 호출함 | 뒤 처리 미추출. 확인 필요 |
| 11 | 셀 클릭, 더블클릭, 스크롤 | spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange 실행 | 본문 미추출. 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls:193 → biz:CommonData.YesOrNo (cboValid)
  CreateSpread:393~394 AddSheet "Virtual BOM", "Scheduled Reciept Information"
  InitSpread:433 SetSheetHeaderColumnSCP → InitSpread:444 활성 시트 "Virtual BOM"
        ↓
[시트 전환]
  spdSub_ActiveSheetChanging → SpdMain_ActiveSheetChanged
  → GetSearchInfo:245 → SCP.SCP0130_GET_SEARCH_INFO
  → btnItemId.Visible 변경, lblChildMaterial.Text 변경
        ↓
[조회조건 입력]
  cboDivision → ClbDivision_SelectedIndexChanged
  clbPlanGroup → CboPlanGroup_SelectedIndexChanged
  clbSite, clbChildMaterial, txtItemId (btnItemId_Click), datePicker (DatePicker_ValueChanged), cboValid
        ↓
[조회] FindButton → FindData_Main
  _sActiveSheetName == "Virtual BOM" → ChangeSheet:578 → 619 → SCP.SCP0130_GET_VIRTUAL_BOM
  그 외                              → ChangeSheet:586 → 619 → SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION
  (619 줄 SP 선택 조건 확인 필요)
        ↓
[편집] grid 입력, 붙여넣기 SpdMain_ClipboardPasted (Plan Group NAME → CODE)
        ↓
[저장] SaveButton → SaveData
  952  → SCP.SCP0130_SVAE_VIRTUAL_BOM
  1223 → SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION
  → FindData_Main 재조회
```

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R01 | Division 라벨에 * 표시 있음 | lblCombo1 Text "Division*" (Designer.cs:387) | 필수 검증 코드 미추출. 확인 필요 |
| R02 | 조회 대상 시트는 _sActiveSheetName 값으로 고름 | FindData_Main:578 if(_sActiveSheetName == "Virtual BOM"), 586 else | 확인함 |
| R03 | 619 줄 1곳에서 SP 2개 매칭됨 | endpoints.csv 619 줄 2행 | 시트별 SP 선택 방식 확인 필요 |
| R04 | 시트 초기화는 시트 이름으로 분기함 | InitSpread:413 if(spreadInfo.SheetName == "Virtual BOM"), 424 if(spreadInfo.SheetName == "Scheduled Reciept Information") | 확인함 |
| R05 | 시트 전환 시 btnItemId 표시, lblChildMaterial 라벨이 바뀜 | SpdMain_ActiveSheetChanged 1473, 1477, 1488, 1493 | 분기 조건 미추출. 확인 필요 |
| R06 | 조회조건 다중 선택 값은 CODE 로 전달함 | FindData_Main 596, 597, 599, 602 GetCheckedListValue (CODE) | 각 줄의 대상 컨트롤 확인 필요 |
| R07 | 조회조건 연동 메서드 4개가 있음 | RefreshPlanGroupByDivision:322, RefreshSiteByPlanGroup:335, RefreshSiteByDivision:352, RefreshDivisionByItem:384 | 호출 핸들러 확인 필요 |
| R08 | Plant Site 목록 복사 시 CODE, NAME 을 읽음 | CopyPlantSite:306, 307 | 호출 위치 확인 필요 |
| R09 | 붙여넣은 Plan Group 이름을 코드로 바꿈 | SpdMain_ClipboardPasted:1435 | 일치 이름 없을 때 처리 확인 필요 |
| R10 | Virtual Bom 시트 라벨 * 컬럼 7개: DIVISION_ID, OPMZ_PLAN_GR_ID, PLANT_SITE_ID, ITEM_ID, ITEM_ID_CHILD, TO_EXPC_QTY, TO_YYYYMMDD | grid_effective.csv | 저장 전 필수 검증 코드 미추출. 확인 필요 |
| R11 | Scheduled Reciept Information 시트 라벨 * 컬럼 6개: DIVISION_ID, OPMZ_PLAN_GR_ID, PLANT_SITE_ID, ITEM_ID_CHILD, TO_EXPC_QTY, TO_YYYYMMDD | grid_effective.csv | 저장 전 필수 검증 코드 미추출. 확인 필요 |
| R12 | 저장 뒤 재조회함 | flow.csv SaveButton > SaveData > FindData_Main | 확인함 |
| R13 | 저장 SP 2개에 DELETE 문 있음. 행 삭제는 저장 SP 가 처리함 | endpoints.csv DELETE:SCP_OPMZ_VIRTUAL_BOM, DELETE:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION | 화면 삭제 표시 방식 확인 필요 |
| R14 | 저장 SP 2개가 PR_SCM_SYS_LOG_BATCH 실행, SCM_SYS_LOG_BATCH INSERT 함 | endpoints.csv | 로그 기록 조건 확인 필요 |
| R15 | SCP0130_SVAE_VIRTUAL_BOM 이 SCM_MST_ITEM_SN 을 읽고 SCP_OPMZ_VIRTUAL_BOM 에 MERGE 함 | endpoints.csv | SCM_MST_ITEM_SN 사용 목적 확인 필요 |
| R16 | 저장 SP 2개가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 문자열을 나눔 | endpoints.csv REF | 구분자, 인자 형식 확인 필요 |
| R17 | 조회 SP 2개가 STRING_SPLIT 을 참조함 | endpoints.csv REF:STRING_SPLIT | 분할 대상 파라미터 확인 필요 |
| R18 | 날짜 조건은 datePicker "From Date" 1개임. grid 날짜 컬럼은 TO_YYYYMMDD 이며 Virtual Bom "Valid To*", Scheduled Reciept Information "Arrival Date*" 라벨임 | props.csv 486, grid_effective.csv | From Date 비교 컬럼, 날짜 형식, 버킷 규칙 Fact Pack 에 없음. 확인 필요 |
| R19 | SP 내부 분기 조건 | SP 본문 Fact Pack 미포함 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 | 쓰기 | 기타 참조 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:193 | 없음 | 공통 Biz 데이터 (UsrComboBox.DataBind → Data.Common → Data.CallBizData) | 없음 | 없음 |
| `SCP.SCP0130_GET_SEARCH_INFO` | GetSearchInfo:245 | SCP0130_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM | 없음 | 없음 |
| `SCP.SCP0130_GET_VIRTUAL_BOM` | FindData_Main:619 | SCP0130_GET_VIRTUAL_BOM | SCP_OPMZ_VIRTUAL_BOM | 없음 | STRING_SPLIT |
| `SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION` | FindData_Main:619 | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SCP_OPMZ_VIRTUAL_BOM | 없음 | STRING_SPLIT |
| `SCP.SCP0130_SVAE_VIRTUAL_BOM` | SaveData:952 | SCP0130_SVAE_VIRTUAL_BOM | SCM_MST_ITEM_SN, C1, SCP_OPMZ_VIRTUAL_BOM | SCP_OPMZ_VIRTUAL_BOM (MERGE, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| `SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION` | SaveData:1223 | SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- C1 이 테이블인지 SP 안의 별칭인지 미확인.
- 주석 처리 호출 0건 (commented_calls.csv 0행).

## 6. division·권한별 변형

| 구분 | 내용 | 근거 |
|---|---|---|
| grid 컬럼 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 Scheduled Reciept Information 13컬럼, Virtual Bom 14컬럼 표시함. 차이 없음 | grid_effective.csv, Fact Pack 10장 |
| 코드 분기 | division 변수 비교 분기 0건 | Fact Pack 12장 |
| 메타 행 | SCM_MST_SHEET_COLUMNS 27행 = 13 + 14 | Fact Pack 8장 |
| 권한 | TB_FX_GroupMenuAuth 3행. C/R/U/D 값 미확인 | Fact Pack 8장 |
| 버튼 메서드 | FindButton, SaveButton, EditButton | flow.csv, grid_code.csv 537 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음.

## 8. 미확정·확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Integration PSI" 와 프로젝트명 ScheduledRecieptInformation 불일치. 메뉴 표시명 확인 필요 | Designer.cs:698, TB_FX_MenuItemInfo 1행 |
| 2 | .sln 미등록 프로젝트의 운영 배포 여부 | files.csv sln_registered=N |
| 3 | FindData_Main:619 의 시트별 SP 선택 조건 | endpoints.csv 619 줄 2행 |
| 4 | SaveData:952, 1223 호출 조건. 활성 시트 기준 1개 호출인지 2개 호출인지 미확인 | flow.csv |
| 5 | SaveButton:548 SaveData 를 파서가 PersonalSettingPopup.SaveData 로 매칭함. 오매칭 여부 | Fact Pack 4-2 |
| 6 | 코드 시트명 "Virtual BOM", 메타 시트명 "Virtual Bom" 대소문자 차이 | grid_code.csv 393, grid_effective.csv |
| 7 | SpdMain_ActiveSheetChanged 1473~1493 분기 조건 | props.csv |
| 8 | 핸들러 7개 본문과 Refresh* 메서드 4개 호출 관계 | events.csv |
| 9 | btnItemId_Click:1462 itemId 출처, 팝업 사용 여부 | props.csv |
| 10 | EditButton:537 GetSheetInfo 뒤 처리 | grid_code.csv |
| 11 | From Date 비교 컬럼, 날짜 버킷 규칙 | Fact Pack 에 없음 |
| 12 | C1 객체 종류 | endpoints.csv |
| 13 | TB_FX_GroupMenuAuth 3행 C/R/U/D 값 | Fact Pack 8장 |
| 14 | 메타 시트와 SP 실행 결과 매칭 시트 없음. grid 단계 미실행 | Fact Pack 10장 |

=== FILE: screen_design.md ===
# SCP0130 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0130 |
| 화면명 | Scheduled Reciept Information (프로젝트명 기준) |
| 폼 Text | "Integration PSI" (Designer.cs:698) |
| 클래스 | SCP0130_ScheduledRecieptInformation |
| 메뉴 위치 | 확인 필요 |
| 시트 | Virtual Bom, Scheduled Reciept Information |
| 컨트롤 | 29개 (controls.csv) |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 0건임. Dock 2단(Top + Fill) 구성임.

```
SCP0130 (this, Text "Integration PSI")
│
├─ pnlCondition ─ UsrConditionPanel, Dock Top, 1415 x 75, 높이 11.6%, PanelType.HidePanel
│   └─ usrLayoutControl2 ─ Dock Fill, 1415 x 75
│       └─ layoutControlGroup2 ─ 1415 x 78 (controls.csv parent 공란)
│           ┌──────────────────────────────────────────────────────────────────────────┐
│           │ Division* [cboDivision]  Plan Group [clbPlanGroup]  Plant Site [clbSite]  │
│           │ Child Material [clbChildMaterial]  Parent Model [txtItemId][btnItemId]    │
│           │ From Date [datePicker]  Valid [cboValid]                                  │
│           │ emptySpaceItem1, 3, 4, 5, 6 (높이 58), emptySpaceItem7, 8 (높이 29)       │
│           └──────────────────────────────────────────────────────────────────────────┘
│           항목 행, 열 위치는 Location 값 없음. 확인 필요
│
├─ spdMain ─ FpSpread, Dock Fill, 1415 x 574, 높이 88.4%
│   ├─ 탭 1 "Virtual BOM" (메타 Virtual Bom, 초기 활성 InitSpread:444)
│   └─ 탭 2 "Scheduled Reciept Information"
│   (spdMain_Sheet1 = Designer 기본 SheetView, parent 공란)
│
└─ usrButton1 ─ UsrButton, 75 x 23, parent 없음. 배치 위치 확인 필요
```

- 비율 계산: 75 / (75 + 574) = 11.6%, 574 / (75 + 574) = 88.4%.

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition, usrLayoutControl2, cboDivision, clbPlanGroup, clbSite, clbChildMaterial, txtItemId, btnItemId, datePicker, cboValid | 항목 높이 29 |
| 버튼 | FindButton, SaveButton, EditButton | 프레임워크 공통 버튼 메서드. 화면 배치 확인 필요 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 2개 |
| 팝업 | btnItemId_Click | 팝업 호출 여부 확인 필요 |

| LayoutControlItem | 연결 컨트롤 | Size |
|---|---|---|
| lblCombo1 | cboDivision | 250 x 29 |
| lblPlanGroup | clbPlanGroup | 250 x 29 |
| lblSite | clbSite | 270 x 29 |
| lblChildMaterial | clbChildMaterial | 270 x 29 |
| lblItemId | txtItemId | 270 x 29 |
| lblItemIdButton | btnItemId | 39 x 29 |
| layDate | datePicker | 180 x 29 |
| lblValid | cboValid | 180 x 29 |

## 3. 컨트롤 명세

라벨 열은 연결 LayoutControlItem 의 props.csv Text 원문임.

| 컨트롤명 | 타입 | 라벨 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | 없음 | PanelType.HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | 라벨 * 표시. 검증 코드 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | ComboBox 단일 선택 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 확인 필요 | 아님 | SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | MultiSelect |
| clbSite | UsrCheckedList | "Plant Site" | 확인 필요 | 아님 | 없음 | MultiSelect |
| clbChildMaterial | UsrCheckedList2 | "Child Material" | 확인 필요. 시트 전환 시 라벨 "Material" (1493) | 아님 | 없음 | MultiSelect, 라벨 시트별 변경 |
| txtItemId | UsrMultiLineEditor | "Parent Model" | 확인 필요 | 아님 | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" | Visible 시트별 true(1473), false(1488) | 해당 없음 | Click → btnItemId_Click | 버튼, 시트별 표시 |
| datePicker | UsrDatePicker | "From Date" | 확인 필요 | 아님 | ValueChanged → DatePicker_ValueChanged | InputDate |
| cboValid | UsrComboBox | "Valid" | biz:CommonData.YesOrNo 목록. 선택값 확인 필요 | 아님 | 없음 | ComboBox |
| usrButton1 | UsrButton | 없음 | 확인 필요 | 해당 없음 | 없음 | 용도 확인 필요 |
| spdMain | FpSpread | 없음 | 활성 시트 "Virtual BOM" | 해당 없음 | TopChange, CellClick, CellDoubleClick, ClipboardPasted, ActiveSheetChanged, ActiveSheetChanging | Wijmo FlexGrid + 탭 2개 |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | CreateSpread:393~394 시트와 관계 확인 필요 |

- lblItemIdButton 라벨 "layoutControlItem1" 의 화면 표시 여부 확인 필요 (Designer.cs:516).

## 4. 그리드 명세

- 출처: SCM_MST_SHEET_COLUMNS 메타. 코드 추가 컬럼 0건.
- 표 순서는 grid_effective.csv 순서임. 화면 표시 순서 확인 필요.
- 타입 열: CELL_CONTROL_OBJECT_TYPE_CODE 값이 Fact Pack 에 없음. 확인 필요.
- 편집 열: 편집 잠금 코드 Fact Pack 에 없음. 확인 필요.
- 헤더 스타일: ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red (Designer.cs:103~106).

### 4-1. Virtual Bom (14컬럼)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| CREATED_BY | Create By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| ITEM_ID | Parent Item* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| ITEM_ID_CHILD | Child Item* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PLANT_SITE_ID | Plant Site* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 기본. 화면 숨김 여부 확인 필요 | 확인 필요 |
| TO_EXPC_QTY | Consume Qty* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

### 4-2. Scheduled Reciept Information (13컬럼)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| CREATED_BY | Create By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| ITEM_ID_CHILD | Item* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PLANT_SITE_ID | Plant Site* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 기본. 화면 숨김 여부 확인 필요 | 확인 필요 |
| TO_EXPC_QTY | Qty* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| TO_YYYYMMDD | Arrival Date* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- 14개 division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. 표시 컬럼 수 차이 없음.

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | `Form_Load` | InitControls:193 YesOrNo 바인딩, InitSpread:444 활성 시트 지정 | `biz:CommonData.YesOrNo` | cboValid 목록, Virtual BOM 탭 활성 |
| spdMain.ActiveSheetChanging | `spdSub_ActiveSheetChanging` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.ActiveSheetChanged | `SpdMain_ActiveSheetChanged` | GetSearchInfo:245 호출, btnItemId.Visible 변경, lblChildMaterial.Text 변경 | `SCP.SCP0130_GET_SEARCH_INFO` | 조회조건 목록, btnItemId 표시, 라벨 "Child Material" 또는 "Material" |
| FindButton | FindData_Main | _sActiveSheetName 기준 ChangeSheet(578, 586), GetCheckedListValue 4회, 619 줄 SP 호출 | `SCP.SCP0130_GET_VIRTUAL_BOM`, `SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION` | 활성 시트 grid |
| SaveButton | SaveData | 952 줄, 1223 줄 SP 호출 뒤 FindData_Main | `SCP.SCP0130_SVAE_VIRTUAL_BOM`, `SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION` | 저장 뒤 재조회 |
| EditButton | EditButton | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex):537 | 없음 | 확인 필요 |
| cboDivision.SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | 본문 미추출 | 없음 | 확인 필요 |
| clbPlanGroup.SelectedIndexChanged | `CboPlanGroup_SelectedIndexChanged` | 본문 미추출 | 없음 | 확인 필요 |
| btnItemId.Click | `btnItemId_Click` | txtItemId.Text = itemId (1462) | 없음 | txtItemId 값 |
| datePicker.ValueChanged | `DatePicker_ValueChanged` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.TopChange | `SpdMain_TopChange` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.CellClick | `spdMain_CellClick` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.CellDoubleClick | `SpdMain_CellDoubleClick` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.ClipboardPasted | `SpdMain_ClipboardPasted` | dtPlanGroup NAME 일치 행 CODE 읽음 (1435) | 없음 | Plan Group 셀 코드 값 |

- 엔드포인트 이름은 업무분석서 §5 와 같음.

## 6. 검증·메시지

| No | 항목 | 내용 |
|---:|---|---|
| 1 | 조회조건 필수 | Division 라벨 "Division*". 검증 코드, 메시지 원문 Fact Pack 에 없음. 확인 필요 |
| 2 | grid 필수 | 헤더 * 컬럼 Virtual Bom 7개, Scheduled Reciept Information 6개. 저장 전 검증 코드 확인 필요 |
| 3 | 메시지 원문 | Fact Pack 추출 0건. 확인 필요 |

## 7. 권한

| 메타 테이블 | 화면ID 행 수 | C/R/U/D |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | 미확인 |
| TB_FX_ProgramInfo | 1 | 미확인 |
| TB_FX_MenuItemInfo | 1 | 미확인 |
| TB_FX_Favorite | 1 | 미확인 |

- 코드 버튼 메서드: FindButton, SaveButton, EditButton. 삭제 버튼 메서드 없음.

## 8. To-Be 전환 메모

| No | AS-IS | To-Be |
|---:|---|---|
| 1 | spdMain FpSpread 시트 2개 | Wijmo FlexGrid + 탭 2개. 초기 탭 Virtual BOM |
| 2 | SetSheetHeaderColumnSCP (InitSpread:433, SetSpreadInit:462) 메타 컬럼 생성 | SCM_MST_SHEET_COLUMNS 메타 27행 기준 컬럼 생성 |
| 3 | 코드 시트명 "Virtual BOM", 메타 시트명 "Virtual Bom" | Oracle 문자열 비교는 대소문자 구분함. 메타 조회 키 대소문자 처리 결정 필요 |
| 4 | UsrCheckedList, UsrCheckedList2 | MultiSelect. 전달 값 CODE |
| 5 | SpdMain_ClipboardPasted NAME → CODE 변환 | FlexGrid 붙여넣기 이벤트에서 FE 가 변환함 |
| 6 | 조회 SP 2개 STRING_SPLIT 참조 | MSSQL 함수임. Oracle 변환 대상 |
| 7 | 저장 SP 2개 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 함수 존재 여부 확인 필요 |
| 8 | SCP0130_SVAE_VIRTUAL_BOM MERGE 문 | Oracle MERGE 문법으로 변환 |
| 9 | SP명 철자 SVAE, RECIEPT | BE API 이름 유지 여부 결정 필요 |
| 10 | PRE_KEY_VALUES 기본 표시 | 숨김 처리 여부 결정 필요 |
| 11 | btnItemId, lblChildMaterial 시트별 변경 | 탭 전환 이벤트에서 버튼 표시, 라벨 변경 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 메뉴 위치, 표시명 |
| 2 | 조회조건 항목 행, 열 위치 |
| 3 | usrButton1 배치 위치, 용도 |
| 4 | spdMain_Sheet1 과 CreateSpread 시트 관계 |
| 5 | grid 컬럼 표시 순서, 셀 타입, 편집 가능 여부 |
| 6 | SpdMain_ActiveSheetChanged 분기별 시트 대응 |
| 7 | 핸들러 7개 본문 (ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged, SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, spdSub_ActiveSheetChanging, DatePicker_ValueChanged) |
| 8 | btnItemId_Click itemId 출처 |
| 9 | 저장 SP 2개 호출 조건 |
| 10 | TB_FX_GroupMenuAuth 3행 권한 값 |

=== FILE: unit_test.md ===
# SCP0130 단위테스트

- 기대결과에 "AS-IS 대조"로 적은 행은 AS-IS 본문이 미추출된 항목임. AS-IS 화면 실행 결과와 비교해 판정함.
- 시험 데이터 값(ITEM_ID, Plan Group 코드)은 확인 필요.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0130-001 | 초기화 | 로그인 완료 | SCP0130 화면 열기 | 없음 | cboValid 목록에 YesOrNo 공통코드 표시됨 | Form_Load, biz:CommonData.YesOrNo |
| TC-SCP0130-002 | 초기화 | 로그인 완료 | 화면 열기 뒤 spdMain 활성 탭 확인 | 없음 | Virtual BOM 탭 활성, 헤더 14개 표시됨 | Form_Load, Virtual Bom |
| TC-SCP0130-003 | 이벤트 | 화면 열림 | spdMain 탭을 Scheduled Reciept Information 으로 전환 | 없음 | SCP.SCP0130_GET_SEARCH_INFO 1회 호출됨. 조회조건 목록 갱신됨 | SpdMain_ActiveSheetChanged, SCP.SCP0130_GET_SEARCH_INFO, SCP0130_GET_SEARCH_INFO, Scheduled Reciept Information |
| TC-SCP0130-004 | 이벤트 | Scheduled Reciept Information 탭 활성 | spdMain 탭을 Virtual BOM 으로 전환 | 없음 | btnItemId 표시값, clbChildMaterial 라벨("Child Material" 또는 "Material")이 AS-IS 와 같음 | SpdMain_ActiveSheetChanged, Virtual Bom |
| TC-SCP0130-005 | 이벤트 | 화면 열림 | spdMain 탭 전환 직전 동작 확인 | 없음 | 전환 전 처리 결과 AS-IS 대조 | spdSub_ActiveSheetChanging |
| TC-SCP0130-006 | 이벤트 | 화면 열림 | cboDivision 값 변경 | cboDivision = 81 | clbPlanGroup, clbSite 목록 변화 AS-IS 대조 | ClbDivision_SelectedIndexChanged |
| TC-SCP0130-007 | 이벤트 | cboDivision 선택됨 | clbPlanGroup 항목 체크 변경 | Plan Group 1건 | clbSite 목록 변화 AS-IS 대조 | CboPlanGroup_SelectedIndexChanged |
| TC-SCP0130-008 | 이벤트 | Virtual BOM 탭 활성, btnItemId 표시 | btnItemId 클릭 | 없음 | txtItemId 에 itemId 값 입력됨 | btnItemId_Click |
| TC-SCP0130-009 | 이벤트 | 화면 열림 | datePicker 날짜 변경 | From Date = 2026-12-01 | 변경 뒤 처리 AS-IS 대조 | DatePicker_ValueChanged |
| TC-SCP0130-010 | 조회 | Virtual BOM 탭 활성 | cboDivision, clbPlanGroup, clbSite 선택 뒤 조회 버튼 클릭 | cboDivision = 81, 시험 Plan Group 1건 | SCP.SCP0130_GET_VIRTUAL_BOM 호출됨. 결과 행 수 SP 직접 실행 결과와 같음 | FindButton, SCP.SCP0130_GET_VIRTUAL_BOM, SCP0130_GET_VIRTUAL_BOM, Virtual Bom |
| TC-SCP0130-011 | 조회 | Scheduled Reciept Information 탭 활성 | 조회조건 입력 뒤 조회 버튼 클릭 | cboDivision = 81 | SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION 호출됨. 결과 행 수 SP 직접 실행 결과와 같음 | FindButton, SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION, SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION, Scheduled Reciept Information |
| TC-SCP0130-012 | 조회 | Virtual BOM 탭 활성 | txtItemId 에 없는 품목 입력 뒤 조회 | txtItemId = ZZZZ_NOT_EXIST | grid 0행, 오류 없음 | SCP.SCP0130_GET_VIRTUAL_BOM |
| TC-SCP0130-013 | 조회 | Scheduled Reciept Information 탭 활성 | 결과 없는 조건으로 조회 | clbChildMaterial 에서 SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION 에 없는 품목 1건 | grid 0행, 오류 없음 | SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| TC-SCP0130-014 | 조회 | 조회 API 오류 응답 설정 | 조회 버튼 클릭 | 없음 | 오류 메시지 표시, grid 기존 행 처리 AS-IS 대조 | SCP.SCP0130_GET_VIRTUAL_BOM |
| TC-SCP0130-015 | 조회 | 화면 열림 | cboDivision 미선택 뒤 조회 버튼 클릭 | cboDivision = 빈값 | 필수 검증 결과 AS-IS 대조 (메시지 원문 확인 필요) | FindButton, SCP.SCP0130_GET_VIRTUAL_BOM |
| TC-SCP0130-016 | 저장 | Virtual BOM 탭 조회 완료 | 행 추가, 필수 컬럼 7개 입력 뒤 저장 | DIVISION_ID 81, TO_EXPC_QTY 1, TO_YYYYMMDD 20261231 | SCP_OPMZ_VIRTUAL_BOM 1행 추가됨. SCM_SYS_LOG_BATCH 기록됨. 재조회 결과에 행 표시됨 | SaveButton, SCP.SCP0130_SVAE_VIRTUAL_BOM, SCP0130_SVAE_VIRTUAL_BOM, Virtual Bom |
| TC-SCP0130-017 | 저장 | Virtual BOM 탭 조회 완료 | 기존 행 TO_EXPC_QTY 수정 뒤 저장 | TO_EXPC_QTY 2 | SCP_OPMZ_VIRTUAL_BOM 해당 행 값 2로 바뀜 | SCP.SCP0130_SVAE_VIRTUAL_BOM |
| TC-SCP0130-018 | 저장 | Virtual BOM 탭 조회 완료 | 기존 행 삭제 표시 뒤 저장 | 삭제 1행 | SCP_OPMZ_VIRTUAL_BOM 해당 행 삭제됨 (삭제 표시 방식 확인 필요) | SCP.SCP0130_SVAE_VIRTUAL_BOM |
| TC-SCP0130-019 | 저장 | Scheduled Reciept Information 탭 조회 완료 | 행 추가, 필수 컬럼 6개 입력 뒤 저장 | DIVISION_ID 81, TO_EXPC_QTY 10, TO_YYYYMMDD 20261231 | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION 1행 추가됨. 재조회 결과에 행 표시됨 | SaveButton, SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, Scheduled Reciept Information |
| TC-SCP0130-020 | 저장 | Scheduled Reciept Information 탭 조회 완료 | 기존 행 수정, 1행 삭제 뒤 저장 | TO_EXPC_QTY 20, 삭제 1행 | 수정 행 UPDATE, 삭제 행 DELETE 반영됨 | SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |
| TC-SCP0130-021 | 저장 | Virtual BOM 탭 행 추가 | TO_EXPC_QTY 빈값으로 저장 | TO_EXPC_QTY = 빈값 | 필수 검증 결과 AS-IS 대조 | SCP.SCP0130_SVAE_VIRTUAL_BOM, Virtual Bom |
| TC-SCP0130-022 | 저장 | 저장 API 오류 응답 설정 | Scheduled Reciept Information 탭에서 저장 | 수정 1행 | 오류 메시지 표시, SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION 변경 여부 AS-IS 대조 | SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |
| TC-SCP0130-023 | 저장 | Virtual BOM 탭 수정 1행 | 저장 뒤 호출 순서 확인 | 수정 1행 | 저장 SP 호출 뒤 조회 SP 재호출됨. 호출 SP 개수 AS-IS 대조 | SaveButton, SCP.SCP0130_SVAE_VIRTUAL_BOM, SCP.SCP0130_GET_VIRTUAL_BOM |
| TC-SCP0130-024 | 그리드 | Virtual BOM 탭 활성 | spdMain 헤더 확인 | 없음 | 헤더 14개: Division*, Plan Group*, Plant Site*, Parent Item*, Child Item*, Consume Qty*, Valid To*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date | Virtual Bom |
| TC-SCP0130-025 | 그리드 | Scheduled Reciept Information 탭 활성 | spdMain 헤더 확인 | 없음 | 헤더 13개: Division*, Plan Group*, Plant Site*, Item*, Qty*, Arrival Date*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date | Scheduled Reciept Information |
| TC-SCP0130-026 | 이벤트 | Virtual BOM 탭 조회 완료 | Plan Group 셀에 Plan Group 이름 붙여넣기 | dtPlanGroup NAME 1건 | 셀 값이 같은 행 CODE 로 바뀜 | SpdMain_ClipboardPasted |
| TC-SCP0130-027 | 이벤트 | Virtual BOM 탭 조회 완료 | Plan Group 셀에 없는 이름 붙여넣기 | NAME = NOT_EXIST | 처리 결과 AS-IS 대조 | SpdMain_ClipboardPasted |
| TC-SCP0130-028 | 이벤트 | 조회 결과 30행 이상 | spdMain 세로 스크롤 | 없음 | 스크롤 뒤 처리 AS-IS 대조 | SpdMain_TopChange |
| TC-SCP0130-029 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 클릭 | 1행 DIVISION_ID 셀 | 클릭 뒤 처리 AS-IS 대조 | spdMain_CellClick |
| TC-SCP0130-030 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 더블클릭 | 1행 ITEM_ID_CHILD 셀 | 더블클릭 뒤 처리 AS-IS 대조 | SpdMain_CellDoubleClick |
| TC-SCP0130-031 | division | division 14개 계정 준비 | division 별로 화면 열고 탭 2개 헤더 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 에서 Virtual Bom 14컬럼, Scheduled Reciept Information 13컬럼 | Virtual Bom, Scheduled Reciept Information |
| TC-SCP0130-032 | 권한 | TB_FX_GroupMenuAuth 3행 권한 값 확인 | 그룹별 로그인 뒤 조회, 저장 버튼 활성 확인 | 권한 그룹 3개 | 버튼 활성 상태가 TB_FX_GroupMenuAuth C/R/U/D 값과 같음 | SCP.SCP0130_SVAE_VIRTUAL_BOM, SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |
