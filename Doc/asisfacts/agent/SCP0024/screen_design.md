# SCP0024 Production Plan Fix 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0024 |
| 화면명 | Production Plan Fix |
| 클래스 | SCP0024_ProductionPlanFix |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1건, 값 미추출) |
| Grid | spdMain 1개, 시트 Model 1개 |
| Grid 구성 방식 | HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경) |
| 컨트롤 | 36개 (LayoutControlItem 14, UsrButton 6, UsrCheckedList 3, UsrCombo 3, EmptySpaceItem 2, 기타 8) |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 없음. Dock 과 Size 로 상하 2단 고정 배치임. 비율은 높이 70, 579 기준(합 649).

```
SCP0024_ProductionPlanFix (Form, Text="Production Plan Fix")
├─ usrConditionPanel1   UsrConditionPanel   Dock=Top   1294x70   10.8%   UsrPanelType=HidePanel
│   └─ usrLayoutControl2   UsrLayoutControl   Dock=Fill   1294x70
│       ├─ layoutControlGroup2   1294x74   (parent 미추출)
│       ├─ 높이 29 항목 10개, 폭 합 1274
│       │    Division(271) cboDivision / layoutControlItem1(255) cboOperationGroup /
│       │    layoutControlItem2(219) txtItemId / layoutControlItem4(43) btnItemId /
│       │    layoutControlItem11(194) cboElectrode / layoutControlItem9(102) btnUnfix /
│       │    emptySpaceItem2(10) / layoutControlItem5(60) btnW26 /
│       │    layoutControlItem10(60) btnW52 / layoutControlItem12(60) btnWLast
│       └─ 높이 25 항목 6개, 폭 합 1274
│            layoutControlItem7(271) clbPlantSite / lblBucket(262) cboBucketType /
│            layoutControlItem3(255) clbLine / emptySpaceItem1(113) /
│            layoutControlItem8(113) chkSum / layoutControlItem13(260) dCalendar
└─ spdMain   FpSpread   Dock=Fill   1294x579   89.2%
    └─ spdMain_Sheet1   SheetView   → 코드에서 Model 시트로 사용 (CreateSpread:449)

부모 없음: usrButton1   UsrButton   75x23   (화면 표시 여부 확인 필요)
```

- 높이 29 항목과 높이 25 항목의 폭 합이 각각 1274 라서 2줄 배치로 나눔. 줄 배정과 좌우 순서는 Location 미추출, 확인 필요.

```
+------------------------------------------------------------------------------------------------+
| [조회조건 usrConditionPanel1  1294x70]                                                          |
| Division*[cboDivision] Operation Group*[cboOperationGroup] Material[txtItemId][btnItemId]      |
|   Electrode[cboElectrode] [btnUnfix Unfix] [btnW26 W26][btnW52 W52][btnWLast W]                |
| Plant Site[clbPlantSite] Bucket[cboBucketType] Line[clbLine]  [chkSum Sum]  Period*[dCalendar]  |
+------------------------------------------------------------------------------------------------+
| [Grid spdMain  1294x579  Model 시트]                                                            |
| 헤더 3행 | 고정 컬럼 12 | 날짜 컬럼 (SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행 수)                  |
+------------------------------------------------------------------------------------------------+
팝업: btnItemId 팝업 여부 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (Division:723) | 확인 필요 | Y | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboOperationGroup | UsrCombo | "Operation Group*" (layoutControlItem1:734) | 확인 필요 | Y | CboOperationGroup_SelectedIndexChanged | Wijmo ComboBox |
| clbPlantSite | UsrCheckedList | "Plant Site" (layoutControlItem7:747) | 확인 필요 | N | ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" (layoutControlItem3:771) | 확인 필요 | N | 없음 | Wijmo MultiSelect |
| cboBucketType | UsrCombo | "Bucket" (lblBucket:760) | DM0003_GET_BUCKET_TYPE_CODE 결과 | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Material" (layoutControlItem2:782) | 빈 값 | N | 없음 (btnItemId_Click 이 값 대입) | 여러 줄 입력 |
| btnItemId | UsrButton | Text 없음 | | | btnItemId_Click | 버튼 |
| cboElectrode | UsrCheckedList | "Electrode" (layoutControlItem11:813) | 확인 필요. Enabled 전환 (SetChangedControl:836, 840) | N | 없음 | Wijmo MultiSelect |
| chkSum | UsrCheckBox | "Sum" (538) | Designer true (507), DefineProperty false (409) | N | chkSum_CheckedChanged | CheckBox |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem13:898) | SCM0001_GET_SCP_DAY_PERIOD 결과 | Y | 없음 | Wijmo InputDate 2개 (시작, 종료) |
| btnW26 | UsrButton | "W26" (320) | | | BtnW26_Click | 버튼 |
| btnW52 | UsrButton | "W52" (284) | | | BtnW52_Click | 버튼 |
| btnWLast | UsrButton | "W" (248). 실행 시 "W" + dailyPlanPeriod (444, 1116) | | | BtnWLast_Click | 버튼 (라벨 동적) |
| btnUnfix | UsrButton | "Unfix" (687) | | | BtnUnfix_Click | 버튼 |
| usrButton1 | UsrButton | Text 없음 | | | 없음 | 부모 없음. 전환 대상 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | Text 없음 | HidePanel | | 없음 | 조회 조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" (164) | | | 없음 | 조회 조건 배치 |
| spdMain | FpSpread | Text 없음 | | | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | Text 없음 | | | 없음 | FlexGrid 시트 Model |

- To-Be 컴포넌트 이름은 reference 화면 DMF0004~0006 공용 컴포넌트 기준으로 확정 필요.

## 4. 그리드 명세

### 4-1. Model 시트 고정 컬럼 (SCM_MST_SHEET_COLUMNS 12행)

| 컬럼 | 헤더 | 타입 | 출처 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 편집 |
|---|---|---|---|---|---|---|
| DIVISION_ID | Division | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| OPERATION_GROUP | Operation Group | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| SCM_SITE_ID | Plant Site | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| LINE_ID | Line | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| ITEM_ID | Material | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| OPERATION_ID | Operation ID | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | 확인 필요 | META + 코드 (InitSpread:475, 480) | 숨김 | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META + 코드 (InitSpread:476, 481) | 숨김 | 표시 | 확인 필요 |
| MEASURE | Measure | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| 표시 컬럼 수 | | | | 8 | 10 | |

- 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE, 편집은 메타 ATTRIBUTE, VISIBLE_FLAG 값 미추출, 확인 필요.
- 순서 SORT_ORDER_NO, 폭 COLUMN_WIDTH, 정렬 HORIZONTAL_ALIGN_CODE, 고정 FIXED_FLAG 값 확인 필요.
- MEASURE 값은 SCM_MST_SHEET_MEASURE PRODUCTION_PLAN_FIX 2행. 값 확인 필요.

### 4-2. Model 시트 날짜 컬럼

| 컬럼 | 헤더 | 타입 | 출처 | 폭, 표시 | 편집 |
|---|---|---|---|---|---|
| COLUMN_NAME 에 "B_" 가 1번째 자리 뒤에 있는 컬럼 | COLUMN_LABEL_NAME | Text (AddTextColumn) | DB_DRIVEN (SCP0009_GET_SHEET_CALENDAR_3SPAN) | 폭 0, 숨김 (520) | 확인 필요 |
| D_ 로 시작하는 컬럼 | COLUMN_LABEL_NAME | Text | DB_DRIVEN | 폭 70 (524). Bucket 규칙 4-3 | 확인 필요 |
| W_ 로 시작하는 컬럼 | COLUMN_LABEL_NAME | Text | DB_DRIVEN | 폭 70. Bucket 규칙 4-3 | 확인 필요 |
| M_ 로 시작하는 컬럼 | COLUMN_LABEL_NAME | Text | DB_DRIVEN | 폭 70. Bucket 규칙 4-3 | 확인 필요 |

- 헤더 3행 (AddSheet 인자 3, SetSheetHeaderColumn(spdInfo, 3)). 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합. 대분류 시작 컬럼 1~2행 "SUM" (536, 564), 소분류 시작 컬럼 2행 "SUM" (542, 551, 562).
- DAY_CODE "SAT" 파란색, "SUN" 빨간색 글자 (528).
- division 차이 없음.
- AddSheet 인자 1, 35 의미 확인 필요.
- Designer 헤더 스타일: HorizontalAlignment General (928), NoteIndicatorColor Red (929), Parent "ColumnHeaderDefaultEnhanced" (930), VerticalAlignment General (931).

### 4-3. Bucket, Sum 표시 규칙 (SetSpreadColumn)

| cboBucketType | D_ | W_ | M_ | 줄 |
|---|---|---|---|---|
| DAILY | 표시 | 719 표시 후 724 chkSum.Checked. 최종값 실행 확인 필요 | chkSum.Checked | 719, 724 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 731, 735, 740 |
| MONTHLY | 숨김 | 숨김 | 표시 | 747, 751 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls → RefreshBucketType → GetBucketType:765 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | cboBucketType 항목 |
| 화면 열기 | Form_Load | InitControls → GetLastRange:1177 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | btnWLast.Text (444) |
| 화면 열기 | Form_Load | InitControls → GetDayRange:1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 초기 기간 |
| 화면 열기 | Form_Load | CreateSpread → InitSpread → GetSpdTitle:1151 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Model 시트 날짜 컬럼, 헤더 |
| 조회 (FindButton) | FindData_Main | 메인 조회 후 Grid 재생성 | `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 데이터. GetMaxRowIndex() > 0 이면 SetSpreadColumn (919) |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | GetLastRange:1177 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | btnWLast.Text = "W" + dailyPlanPeriod (1116) |
| btnW26 클릭 | BtnW26_Click | GetDayRange:1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 범위 |
| btnW52 클릭 | BtnW52_Click | GetDayRange:1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 범위 |
| btnWLast 클릭 | BtnWLast_Click | GetDayRange:1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 범위 |
| btnUnfix 클릭 | BtnUnfix_Click | SaveData_FixInfo_U:1494 저장 행 13컬럼 전달 | `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix` | result_code, result_cnt, err_message 판정 |
| btnUnfix 클릭 | BtnUnfix_Click | SCM_SYS_LOG_BATCH:1553 화면 로그 | `SCP.PR_SCM_SYS_LOG_BATCH` | SCM_SYS_LOG_BATCH 1행 |
| btnUnfix 클릭 | BtnUnfix_Click | FindData_Main 재조회 | `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 갱신 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn (644) | 없음 | 4-3 표시 규칙 |
| chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn (706) | 없음 | 4-3 표시 규칙 |
| btnItemId 클릭 | btnItemId_Click | txtItemId.Text = itemId (660) | 없음 | txtItemId 값 |
| cboOperationGroup 변경 | CboOperationGroup_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| 진입점 미연결 | SaveData:1012, SaveData_FixInfo:1684 | 저장 SP 호출 | `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX` | 실행 경로 확인 필요 |
| 진입점 미연결 | <field:dtElectrodeType>:291 | LookupCommon 조회 | `biz:CommonData.CommonDataList` | cboElectrode 항목 출처 확인 필요 |

## 6. 검증, 메시지

| 대상 | 내용 |
|---|---|
| cboDivision, cboOperationGroup, dCalendar | 라벨 * 표시 있음. 검증 코드, 메시지 원문 미추출, 확인 필요 |
| btnUnfix | result_code 판정 2회 (1499, 1507). 실패 시 err_message (1509) 읽음. 메시지 표시 방식 확인 필요 |
| SaveData_FixInfo (미연결) | dtErr.Rows[0]["ERR_MESSAGE"] 읽음 (1719) |
| 조회 결과 0행 | SetSpreadColumn (919) 미호출. 안내 메시지 여부 확인 필요 |

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| C | 화면 전용 생성 버튼 없음 |
| R | 프레임워크 FindButton 사용 |
| U | btnUnfix 가 SCP_ANL_PRODUCTION_PLAN_FIX 를 INSERT, UPDATE, DELETE 함 |
| D | 화면 전용 삭제 버튼 없음 |
| 메타 | TB_FX_GroupMenuAuth 13건. 그룹별 값, btnUnfix 권한 제어 코드 확인 필요 |

## 8. To-Be 전환 메모

| No | AS-IS | TO-BE |
|---:|---|---|
| 1 | FpSpread 헤더 3행, ColumnHeaderSpan 병합 | FlexGrid columnHeaders 3행, allowMerging 으로 병합. "SUM" 헤더 위치 유지 |
| 2 | 조회마다 InitSpread 로 Grid 재생성 | SCP0009_GET_SHEET_CALENDAR_3SPAN 응답으로 날짜 컬럼 목록을 만들고 데이터 바인딩 |
| 3 | SetSpreadColumn 컬럼 Visible 전환 | FE 에서 cboBucketType, chkSum 값으로 D_, W_, M_ 컬럼 visible 계산. 재조회 없음 |
| 4 | DAY_CODE 글자색 (528) | FlexGrid formatItem 에서 헤더 글자색 지정 |
| 5 | InitSpread:475~481 EE 분기 | division 앞 2자리 "EE" 판정 유지. 메타 DIVISION_ID 분리 여부 확인 필요 |
| 6 | SCP0024_GET_PRODUCTION_PLAN_FIX STRING_SPLIT, #TBLDYNAMICPIVOT_SCP0024, 동적 SQL | Oracle 19c 변환 대상. STRING_SPLIT 은 MSSQL 키워드라 Oracle 함수로 바꿈. 피벗 컬럼 수 Oracle 1000 한도 미측정 |
| 7 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET #TBLDYNAMIC_SCP0013FIX, #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO | Oracle GTT 또는 PKG 내부 컬렉션으로 변환 |
| 8 | GeneralRunProcedureCustomTable 에 DataTable 13컬럼 전달 | BE 저장 API 요청 본문을 행 목록(13컬럼)으로 받음. 응답 result_code, result_cnt, err_message 유지 |
| 9 | chkSum 초기값 Designer true, DefineProperty false | AS-IS 실행값 확인 후 TO-BE 초기값 확정 |
| 10 | btnWLast 라벨 "W" + dailyPlanPeriod | division 변경 시 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 결과로 라벨 갱신 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 조회 조건 줄 배정, 좌우 순서 (Location 미추출) |
| 2 | usrButton1 표시 여부 |
| 3 | btnItemId 팝업 여부, itemId 출처 |
| 4 | cboElectrode 항목 출처, Enabled 전환 조건 (836, 840) |
| 5 | SpdMain_CellDoubleClick, SpdMain_TopChange, CboOperationGroup_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged 동작 |
| 6 | Model 시트 메타 컬럼 타입, 편집 여부, 폭, 순서 |
| 7 | DAILY 에서 W_ 컬럼 최종 표시값 |
| 8 | SaveData, SaveData_FixInfo 진입점과 SCP0024_SAVE_PRODUCTION_PLAN_FIX 전환 포함 여부 |
| 9 | 필수값 검증 메시지 원문 |
| 10 | 메뉴 위치 |
