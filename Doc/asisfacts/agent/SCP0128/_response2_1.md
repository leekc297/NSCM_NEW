=== FILE: business_analysis.md ===
# SCP0128 Safety Stock 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0128 |
| 클래스 | SCP0128_SafetyStock |
| 폼 Text 원문 | "Integration PSI" (Designer.cs:683) |
| 업무 대상 | SCP_OPMZ_SAFETY_STOCK 테이블 조회, 저장 |
| 관리 항목 | Grid 컬럼 기준 DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, ITEM_ID, VALUE_TYPE, APL_QTY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN, VALUE_DESCRIPTION |
| 범위 | 조회 1건(SCP0128_GET_SAFETY_STOCK), 저장 1건(SCP0128_SAVE_SAFETY_STOCK), 저장 중 조회 1건(SCP0128_GET_SEARCH_INFO), 공통 콤보 1건(biz:CommonData.YesOrNo) |
| 업무 목적 원문 | 소스, 메타에 목적 기술 없음. 확인 필요 |
| 화면명 | 폼 Text "Integration PSI" 와 시트명 "Safety Stock" 이 다름. TB_FX_MenuItemInfo 1행 메뉴명 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load → InitControls:176 에서 `biz:CommonData.YesOrNo` 호출, UsrComboBox.DataBind 로 CODE, NAME 바인딩함 | Y/N 콤보 목록 채워짐. 대상 콤보(cboValid, cboStage, cboType 중) 확인 필요 |
| 2 | Division 변경 | ClbDivision_SelectedIndexChanged 실행 | 처리 내용 확인 필요. RefreshPlanGroupByDivision:255, RefreshSiteByDivision:262, RefreshStageByDivision:278 연결 확인 필요 |
| 3 | Model 버튼 클릭 | btnItemId_Click 실행, txtItemId.Text = itemId (줄 1107) | Model 입력란 값 바뀜. itemId 원천 확인 필요 |
| 4 | 조회 | FindButton → FindData_Main. ChangeSheet("SAFETY STOCK") (줄 402), GetCheckedListValue 3회 (줄 404, 405, 411), `SCP.SCP0128_GET_SAFETY_STOCK` 호출 (줄 432) | Safety Stock 시트에 결과 표시 |
| 5 | 행 추가 | Insert_Row:511 에서 GetCheckedListValue 호출 | 진입 버튼, 기본값 확인 필요 |
| 6 | 셀 붙여넣기 | SpdMain_ClipboardPasted:1123 에서 붙여넣은 셀 Text 를 dtPlanGroup NAME 과 비교해 CODE 로 바꿈 | Plan Group 셀에 CODE 저장 |
| 7 | 저장 | SaveButton → SaveData. SaveData:738 GetCheckedListValue, GetSearchInfo:205 `SCP.SCP0128_GET_SEARCH_INFO`, SaveData:800 `SCP.SCP0128_SAVE_SAFETY_STOCK`, FindData_Main:432 `SCP.SCP0128_GET_SAFETY_STOCK` | SCP_OPMZ_SAFETY_STOCK 등록, 수정, 삭제 후 재조회. 호출 순서 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls → biz:CommonData.YesOrNo → 콤보 바인딩

[조회]
  FindButton → FindData_Main
    → ChangeSheet("SAFETY STOCK")
    → GetCheckedListValue (줄 404, 405, 411)
    → SCP.SCP0128_GET_SAFETY_STOCK → SP SCP0128_GET_SAFETY_STOCK
    → Safety Stock 시트 표시

[저장]
  SaveButton → SaveData
    → GetCheckedListValue (줄 738)
    → GetSearchInfo → SCP.SCP0128_GET_SEARCH_INFO → SP SCP0128_GET_SEARCH_INFO
    → SCP.SCP0128_SAVE_SAFETY_STOCK → SP SCP0128_SAVE_SAFETY_STOCK
    → FindData_Main → SCP.SCP0128_GET_SAFETY_STOCK (재조회)
  (SaveData 안 3개 호출 순서는 flow.csv 에 없음. 확인 필요)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | 조회조건 Division, Period 라벨에 * 표시 있음 | props.csv lblCombo1 "Division*", lblPeriod "Period*" | 필수 검증 코드 미추출. 확인 필요 |
| R2 | Grid 컬럼 9개 라벨에 * 표시 있음: Division*, Plan Group*, SCM site*, Stage*, Model*, Type*, Qty*, Valid From*, Valid To* | grid_effective.csv | 저장 전 필수 검증 코드 미추출. 확인 필요 |
| R3 | Plan Group, SCM Site 다중 선택값은 CString.GetCheckedListValue 로 CODE 값 전달함 | 4-2 메타 소비 메서드 | 구분자, 파라미터명 확인 필요 |
| R4 | Grid 붙여넣기 때 OPMZ_PLAN_GR_ID 셀 Text 가 dtPlanGroup NAME 과 같으면 CODE 로 바꿈 | SpdMain_ClipboardPasted:1123 | 일치 항목 없을 때 처리 확인 필요 |
| R5 | 저장 SP 한 개가 SCP_OPMZ_SAFETY_STOCK INSERT, UPDATE, DELETE 처리함 | endpoints.csv SCP0128_SAVE_SAFETY_STOCK | 행 상태 구분 값 확인 필요 |
| R6 | 저장 SP 가 SCM_SYS_LOG_BATCH INSERT, PR_SCM_SYS_LOG_BATCH EXEC 함 | endpoints.csv | 로그 기록 조건 확인 필요 |
| R7 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함 | endpoints.csv | 배열 파라미터 형식 확인 필요 |
| R8 | 조회 SP 가 SCP_OPMZ_SAFETY_STOCK, SCP_OPMZ_PLAN_GR_M 을 읽고 STRING_SPLIT 참조함 | endpoints.csv SCP0128_GET_SAFETY_STOCK | 분기 조건 확인 필요 |
| R9 | 유효기간 컬럼은 FROM_YYYYMMDD, TO_YYYYMMDD 2개임 | grid_effective.csv | 기간 겹침 검증, 날짜 형식 검증 확인 필요 |
| R10 | Period 조회조건과 FROM_YYYYMMDD, TO_YYYYMMDD 비교 규칙 | 없음 | 확인 필요 |
| R11 | SP 분기 조건 | SP 본문 Fact Pack 미포함 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 기타 참조 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:176 | 없음 | 미추출 | 없음 | UsrComboBox.DataBind → Data.Common → Data.CallBizData |
| `SCP.SCP0128_GET_SEARCH_INFO` | GetSearchInfo:205 | SCP0128_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | STRING_SPLIT |
| `SCP.SCP0128_GET_SAFETY_STOCK` | FindData_Main:432 | SCP0128_GET_SAFETY_STOCK | SCP_OPMZ_SAFETY_STOCK, SCP_OPMZ_PLAN_GR_M | 없음 | STRING_SPLIT |
| `SCP.SCP0128_SAVE_SAFETY_STOCK` | SaveData:800 | SCP0128_SAVE_SAFETY_STOCK | SCP_OPMZ_SAFETY_STOCK | SCP_OPMZ_SAFETY_STOCK (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| Grid division 변형 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 16개로 같음. 필수 0, 기본 16, 선택 0 |
| 코드 division 분기 | 0건 |
| Division 연쇄 갱신 | RefreshPlanGroupByDivision:255, RefreshSiteByDivision:262, RefreshStageByDivision:278 있음. ClbDivision_SelectedIndexChanged 연결 확인 필요 |
| 권한 | TB_FX_GroupMenuAuth 3행 있음. 그룹, C/R/U/D 값 미추출 |
| 코드 권한 분기 | 미추출 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음. 저장 SP 의 SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH 는 내부 로그임.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 메뉴명과 폼 Text "Integration PSI" 대조 | Designer.cs:683, TB_FX_MenuItemInfo 1행 |
| 2 | SaveButton:379 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 SaveData(줄 738, 800)와 같은 메서드인지 | 4-2 메타 소비 메서드 |
| 3 | SaveData 안 GetSearchInfo, SCP0128_SAVE_SAFETY_STOCK, FindData_Main 호출 순서와 SCP0128_GET_SEARCH_INFO 결과 용도 | flow.csv |
| 4 | YesOrNo 바인딩 대상 콤보 | InitControls:176 |
| 5 | clbSite, clbPlanGroup, cboStage, cboType, cboDivision 데이터 원천 | endpoints.csv 에 없음 |
| 6 | 3개 SP 파라미터 목록, 분기 조건 | SP 본문 미포함 |
| 7 | 저장 전 필수값, 기간 검증 메시지 | 미추출 |
| 8 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 9 | SCM_ADM_DB_SCRIPT_BACKUP 40행 내용 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |

=== FILE: screen_design.md ===
# SCP0128 Safety Stock 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0128 |
| 화면 명칭 | Safety Stock (시트명 기준). 폼 Text 원문 "Integration PSI" |
| 클래스 | SCP0128_SafetyStock |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 소스 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\SCP0128_SafetyStock.cs (1136줄), SCP0128_SafetyStock.Designer.cs (746줄) |
| 시트 | Safety Stock 1개 (코드 시트명 "SAFETY STOCK") |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv Dock, Size 와 controls.csv parent 체인 기준임.

```
this (Form Text "Integration PSI")
├─ pnlCondition        UsrConditionPanel  Dock Top   1415x75  HidePanel
│   └─ usrLayoutControl2  UsrLayoutControl  Dock Fill  1415x75
│       └─ layoutControlGroup2 1415x78
│           ├─ lblCombo1      "Division*"          → cboDivision  182x20
│           ├─ lblPlanGroup   "Plan Group"         → clbPlanGroup 181x21
│           ├─ lblSite        "SCM Site"           → clbSite      184x21
│           ├─ lblStage       "Stage"              → cboStage     146x20
│           ├─ lblItemId      "Model"              → txtItemId    184x21
│           ├─ lblItemIdButton "layoutControlItem1" → btnItemId   35x24
│           ├─ lblType        "Type"               → cboType      208x20
│           ├─ lblValid       "Valid"              → cboValid     86x20
│           ├─ lblPeriod      "Period*"            → dCalendar    210x22
│           └─ emptySpaceItem2, 3, 5, 6, 7
├─ spdMain             FpSpread           Dock Fill  1415x574
│   └─ spdMain_Sheet1  SheetView (시트 "SAFETY STOCK")
└─ usrButton1          UsrButton  75x23  parent 없음
```

```
+--------------------------------------------------------------------------+
| [조회조건] pnlCondition / usrLayoutControl2            높이 75  (11.6%)  |
|  Division* [cboDivision]  Plan Group [clbPlanGroup]  SCM Site [clbSite]  |
|  Stage [cboStage]  Model [txtItemId][btnItemId]  Type [cboType]          |
|  Valid [cboValid]  Period* [dCalendar From ~ To]                         |
+--------------------------------------------------------------------------+
| [그리드] spdMain / spdMain_Sheet1 "Safety Stock"       높이 574 (88.4%)  |
|                                                                          |
+--------------------------------------------------------------------------+
| [버튼] FindButton, SaveButton, EditButton: 프레임워크 툴바. 위치 확인 필요 |
| [팝업] btnItemId 클릭 → Model 입력. 팝업 형태 확인 필요                  |
```

- 비율: 75 / (75 + 574) = 11.6%, 574 / 649 = 88.4%
- 조회조건 항목 줄, 열 위치(Location) 미추출. 위 배치 순서 확인 필요
- usrButton1 은 parent 없음. 화면 배치 여부 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | 없음 | 해당없음 | 해당없음 | 없음 | 조회조건 패널 (reference 화면 DMF0004~0006 공용 컴포넌트 확인 필요) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 해당없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | 라벨 * 있음 | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 확인 필요 | 없음 | 없음 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | 확인 필요 | 없음 | 없음 | Wijmo MultiSelect |
| cboStage | UsrComboBox | "Stage" | 확인 필요 | 없음 | 없음 | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Model" | 확인 필요 | 없음 | btnItemId_Click 결과 반영 | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" (표시 여부 확인 필요) | 해당없음 | 해당없음 | btnItemId_Click | 버튼 + 입력 팝업 |
| cboType | UsrComboBox | "Type" | 확인 필요 | 없음 | 없음 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" | 확인 필요 | 없음 | 없음 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 | 라벨 * 있음 | 없음 | Wijmo InputDate 2개 또는 기간 컴포넌트 |
| usrButton1 | UsrButton | 없음 | 해당없음 | 해당없음 | 없음 | 배치 여부 확인 필요 |
| spdMain | FpSpread | 없음 | 해당없음 | 해당없음 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 해당없음 | 해당없음 | 없음 | FlexGrid 시트 1개 |
| this | Form | "Integration PSI" | 해당없음 | 해당없음 | Form_Load | 화면 컴포넌트 |

- YesOrNo 바인딩(InitControls:176) 대상이 cboValid, cboStage, cboType 중 어느 것인지 확인 필요

## 4. 그리드 명세

### Safety Stock

| 항목 | 값 |
|---|---|
| 생성 | CreateSpread:286 AddSheet(spdMain, "SAFETY STOCK", 1, 1, 35). 인자 1, 1, 35 의미 확인 필요 |
| 메타 컬럼 생성 | InitSpread:311 SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| 연결 규칙 | META+코드연결 (메타 "Safety Stock", 코드 "SAFETY STOCK") |
| 헤더 스타일 | Designer 102~105: HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General |

| 번호 | 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DIVISION_ID | Division* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 2 | OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 (붙여넣기 때 NAME → CODE) | META | 14개 division 기본 | 확인 필요 |
| 3 | SCM_SITE_ID | SCM site* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 4 | STAGE | Stage* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 5 | ITEM_ID | Model* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 6 | VALUE_TYPE | Type* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 7 | APL_QTY | Qty* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 8 | FROM_YYYYMMDD | Valid From* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 9 | TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 10 | VALID_YN | Valid | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 11 | VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 12 | CREATED_BY | Create By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 13 | CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 14 | LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 15 | LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 16 | PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- HARDCODED 컬럼 0건, 코드 숨김 0건, 코드 라벨 변경 0건
- 표시 순서, 폭, 정렬, 셀 타입, 편집 여부는 SCM_MST_SHEET_COLUMNS 16행의 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG 원문 확인 필요
- division 대상: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls:176 콤보 바인딩 | `biz:CommonData.YesOrNo` | 콤보 CODE, NAME 목록 |
| FindButton | FindData_Main | ChangeSheet:402, GetCheckedListValue 404/405/411 | `SCP.SCP0128_GET_SAFETY_STOCK` | spdMain Safety Stock 시트 |
| SaveButton | SaveData | GetCheckedListValue:738, GetSearchInfo:205 | `SCP.SCP0128_GET_SEARCH_INFO` | 결과 용도 확인 필요 |
| SaveButton | SaveData | 저장 호출:800 | `SCP.SCP0128_SAVE_SAFETY_STOCK` | SCP_OPMZ_SAFETY_STOCK I/U/D |
| SaveButton | SaveData → FindData_Main | 재조회:432 | `SCP.SCP0128_GET_SAFETY_STOCK` | spdMain 갱신 |
| EditButton | EditButton:368 | if(spdMain != null) GetSheetInfo | 없음 | 확인 필요 |
| 행 추가 | Insert_Row:511 | GetCheckedListValue | 없음 | 진입 버튼 확인 필요 |
| spdMain TopChange | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| spdMain CellClick | spdMain_CellClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain CellDoubleClick | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain ClipboardPasted | SpdMain_ClipboardPasted | 셀 Text 를 dtPlanGroup NAME 과 비교 (줄 1123) | 없음 | 셀 값 CODE 로 변경 |
| btnItemId Click | btnItemId_Click | txtItemId.Text = itemId (줄 1107) | 없음 | txtItemId 값 변경 |
| cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 확인 필요 | 없음 | RefreshPlanGroupByDivision:255, RefreshSiteByDivision:262, RefreshStageByDivision:278 연결 확인 필요 |

- SaveData 안 3개 엔드포인트 호출 순서 확인 필요
- SaveButton:379 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 확인 필요

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 조회조건 필수 | Division*, Period* 라벨 표시만 있음. 검증 코드, 메시지 원문 미추출 |
| Grid 필수 | 컬럼 라벨 * 9개. 저장 전 검증 코드, 메시지 원문 미추출 |
| 붙여넣기 변환 | Plan Group NAME 일치 시 CODE 변환. 불일치 처리 확인 필요 |
| 저장 확인, 완료 메시지 | 미추출 |

## 7. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 3행. 그룹, 권한 값 미추출 |
| TB_FX_ProgramInfo | 1행 |
| R | FindButton → SCP0128_GET_SAFETY_STOCK |
| C/U/D | SaveButton → SCP0128_SAVE_SAFETY_STOCK 한 개가 INSERT, UPDATE, DELETE 처리 |
| 코드 권한 분기 | 미추출 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | TO-BE |
|---|---|---|
| Grid | FpSpread + SetSheetHeaderColumnSCP | Wijmo FlexGrid + SCM_MST_SHEET_COLUMNS 메타 컬럼 생성 |
| 조회조건 패널 | UsrConditionPanel HidePanel | 접이식 조회조건 패널 |
| 다중 선택 | UsrCheckedList, GetCheckedListValue CODE | Wijmo MultiSelect, CODE 배열 전달 |
| 기간 | UsrDateRangePicker3 | From, To 날짜 입력 |
| 붙여넣기 | ClipboardPasted 에서 NAME → CODE | FlexGrid pasted 이벤트에서 같은 변환 구현 |
| SP | MSSQL SP 3개, STRING_SPLIT 참조 | Oracle 19c PKG 전환. STRING_SPLIT 대체 필요 (절대 금지 ⑩) |
| 저장 배열 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 배열 분해 방식 확인 필요 |
| 저장 로그 | SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH | Oracle 로그 SP 대응 확인 필요 |
| 헤더 스타일 | NoteIndicatorColor Red | 메모 표시 사용 여부 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치, 메뉴명 |
| 2 | 조회조건 항목 배치 순서, 초기값 |
| 3 | YesOrNo 바인딩 대상 콤보와 나머지 콤보 데이터 원천 |
| 4 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick 동작 |
| 5 | ClbDivision_SelectedIndexChanged 연쇄 갱신 범위 |
| 6 | usrButton1 사용 여부 |
| 7 | Grid 컬럼 순서, 셀 타입, 편집 여부, PRE_KEY_VALUES 표시 여부 |
| 8 | 저장 흐름 호출 순서와 SaveButton:379 매칭 |
| 9 | TB_FX_GroupMenuAuth 3행 권한 값 |

=== FILE: unit_test.md ===
# SCP0128 Safety Stock 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0128-001 | 초기화 | 로그인, SCP0128 메뉴 권한 있음 | 화면을 연다. cboValid, cboStage, cboType 목록을 펼친다 | 없음 | YesOrNo CODE, NAME 목록이 콤보 1개에 바인딩됨. 대상 콤보 확인 필요 | Form_Load, InitControls:176, `biz:CommonData.YesOrNo` |
| TC-SCP0128-002 | 초기화 | YesOrNo 공통코드 응답 오류 상태 | 화면을 연다 | 없음 | 화면 오류 없이 열림. 오류 메시지 문구 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0128-003 | 그리드 | 화면 열림 | spdMain 헤더를 확인한다 | 없음 | Safety Stock 시트에 컬럼 16개 표시: Division*, Plan Group*, SCM site*, Stage*, Model*, Type*, Qty*, Valid From*, Valid To*, Valid, Description, Create By, Creation Date, Last Update By, Last Update Date, PRE_KEY_VALUES | Safety Stock, InitSpread:311 SetSheetHeaderColumnSCP |
| TC-SCP0128-004 | 그리드 | 화면 열림 | spdMain 헤더 스타일을 확인한다 | 없음 | 헤더 정렬 General, 메모 표시 색 Red 적용됨 | Safety Stock, InitializeComponent:102~105 |
| TC-SCP0128-005 | division | 14개 division 계정 준비 | division 별로 로그인 후 화면을 연다 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 16개 같음 | Safety Stock, grid_effective.csv |
| TC-SCP0128-006 | 조회 | 대상 데이터 있음 | cboDivision, dCalendar 입력 후 FindButton 클릭 | Division 81, Period 확인 필요 | spdMain Safety Stock 시트에 SCP_OPMZ_SAFETY_STOCK 조회 결과 표시 | FindData_Main:432, `SCP.SCP0128_GET_SAFETY_STOCK`, SCP0128_GET_SAFETY_STOCK |
| TC-SCP0128-007 | 조회 | 화면 열림 | clbPlanGroup, clbSite 다중 선택 후 FindButton 클릭 | Plan Group 2건, SCM Site 2건 | 선택 CODE 기준 결과만 표시 | FindData_Main:404/405/411 GetCheckedListValue, `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-008 | 조회 | 조건에 맞는 데이터 없음 | FindButton 클릭 | 없는 Model 값을 txtItemId 에 입력 | spdMain 0행 표시. 메시지 문구 확인 필요 | `SCP.SCP0128_GET_SAFETY_STOCK`, SCP0128_GET_SAFETY_STOCK |
| TC-SCP0128-009 | 조회 | SP 오류 응답 상태 | FindButton 클릭 | 정상 조건 | 오류 메시지 표시, 기존 Grid 유지 여부 확인 필요 | `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-010 | 조회 | 화면 열림 | cboDivision 비운 채 FindButton 클릭 | Division 없음 | 라벨 "Division*" 필수 검증. 메시지 원문 확인 필요 | FindData_Main, `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-011 | 조회 | 화면 열림 | dCalendar 비운 채 FindButton 클릭 | Period 없음 | 라벨 "Period*" 필수 검증. 메시지 원문 확인 필요 | FindData_Main, `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-012 | 저장 | 조회 완료 | 행 추가 후 9개 * 컬럼 입력, SaveButton 클릭 | Division*, Plan Group*, SCM site*, Stage*, Model*, Type*, Qty*, Valid From*, Valid To* 값 | SCP_OPMZ_SAFETY_STOCK INSERT 후 재조회 결과에 신규 행 표시 | SaveData:800, `SCP.SCP0128_SAVE_SAFETY_STOCK`, SCP0128_SAVE_SAFETY_STOCK, Insert_Row:511 |
| TC-SCP0128-013 | 저장 | 조회 결과 1행 이상 | APL_QTY 값 변경 후 SaveButton 클릭 | Qty 변경값 | SCP_OPMZ_SAFETY_STOCK UPDATE, LAST_UPDATED_BY, LAST_UPDATE_DATE 갱신 여부 확인 필요 | `SCP.SCP0128_SAVE_SAFETY_STOCK`, SCP0128_SAVE_SAFETY_STOCK |
| TC-SCP0128-014 | 저장 | 조회 결과 1행 이상 | 행 삭제 후 SaveButton 클릭 | 삭제 대상 1행 | SCP_OPMZ_SAFETY_STOCK DELETE. 삭제 표시 방법 확인 필요 | `SCP.SCP0128_SAVE_SAFETY_STOCK`, SCP0128_SAVE_SAFETY_STOCK |
| TC-SCP0128-015 | 저장 | 변경 행 있음 | SaveButton 클릭 후 호출 로그를 확인한다 | 변경 1행 | SCP0128_GET_SEARCH_INFO 호출됨. 호출 순서, 결과 용도 확인 필요 | GetSearchInfo:205, `SCP.SCP0128_GET_SEARCH_INFO`, SCP0128_GET_SEARCH_INFO |
| TC-SCP0128-016 | 저장 | SCP0128_GET_SEARCH_INFO 결과 0건 조건 | SaveButton 클릭 | 기준 정보 없는 Model | 처리 결과 확인 필요 | `SCP.SCP0128_GET_SEARCH_INFO` |
| TC-SCP0128-017 | 저장 | 저장 성공 | 저장 뒤 spdMain 을 확인한다 | 변경 1행 | 재조회 결과로 Grid 갱신됨 | SaveData → FindData_Main:432, `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-018 | 저장 | 저장 성공 | SCM_SYS_LOG_BATCH 를 조회한다 | 저장 1회 | 로그 행 INSERT 됨 | `SCP.SCP0128_SAVE_SAFETY_STOCK`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0128-019 | 저장 | SP 오류 응답 상태 | SaveButton 클릭 | 변경 1행 | 오류 메시지 표시, SCP_OPMZ_SAFETY_STOCK 변경 없음. 롤백 방식 확인 필요 | `SCP.SCP0128_SAVE_SAFETY_STOCK` |
| TC-SCP0128-020 | 저장 | 조회 완료 | * 컬럼 Qty 비운 채 SaveButton 클릭 | Qty 없음 | 필수 검증 여부, 메시지 확인 필요 | `SCP.SCP0128_SAVE_SAFETY_STOCK`, Safety Stock |
| TC-SCP0128-021 | 이벤트 | 조회 결과 50행 이상 | spdMain 을 세로 스크롤한다 | 없음 | 처리 내용 확인 필요 | SpdMain_TopChange, InitEvent:317 |
| TC-SCP0128-022 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 1개를 클릭한다 | 없음 | 처리 내용 확인 필요 | spdMain_CellClick, InitEvent:318 |
| TC-SCP0128-023 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 1개를 더블클릭한다 | 없음 | 처리 내용 확인 필요 | SpdMain_CellDoubleClick, InitEvent:319 |
| TC-SCP0128-024 | 이벤트 | 행 추가 상태 | Plan Group* 셀에 Plan Group NAME 을 붙여넣는다 | dtPlanGroup 에 있는 NAME 1건 | 셀 값이 같은 행 CODE 로 바뀜 | SpdMain_ClipboardPasted:1123, Safety Stock |
| TC-SCP0128-025 | 이벤트 | 행 추가 상태 | Plan Group* 셀에 없는 NAME 을 붙여넣는다 | 없는 NAME 1건 | 처리 결과 확인 필요 | SpdMain_ClipboardPasted:1123 |
| TC-SCP0128-026 | 이벤트 | 화면 열림 | btnItemId 클릭 후 Model 값 입력, 확인 | Model 2건 | txtItemId 에 입력값 반영됨 | btnItemId_Click:1107 |
| TC-SCP0128-027 | 이벤트 | 화면 열림 | cboDivision 값을 바꾼다 | 81 → EE | clbPlanGroup, clbSite, cboStage 목록 갱신 여부 확인 필요 | ClbDivision_SelectedIndexChanged, InitEvent:324 |
| TC-SCP0128-028 | 권한 | 조회 권한만 있는 그룹 계정 | 화면을 열고 FindButton, SaveButton 상태를 확인한다 | TB_FX_GroupMenuAuth 그룹 1건 | 권한 값 미추출. 기대결과 확인 필요 | TB_FX_GroupMenuAuth 3행, `SCP.SCP0128_GET_SAFETY_STOCK`, `SCP.SCP0128_SAVE_SAFETY_STOCK` |
