=== FILE: business_analysis.md ===
# SCP0031 Global PSI 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0031 |
| 화면명 | Global PSI. 폼 Text 원문은 "Shipment Plan SEMI"(Designer.cs:938)이고, 메뉴 표시명은 확인 필요 |
| 클래스 | SCP0031_GlobalPSI. 같은 파일에 클래스 SCPPlan 이 있음 |
| 조회 원장 | SCP_ANL_PSI_GLOBAL. SCP0031_GET_GLOBAL_PSI 참조 객체 기준임 |
| 조회 단위 | 품목, From Site, To Site, Measure 행 × 날짜 컬럼. 고정 컬럼 19개(표시 15, 숨김 4), Measure 16행, 날짜 컬럼은 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행 수만큼 생성함 |
| 범위 | 조회 전용임. 저장, 수정, 삭제 엔드포인트 0건 |
| 엔드포인트 | 4종. `biz:CommonData.CommonDataList`, `SCP.SCP0031_GET_GLOBAL_PSI`, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| SP | SCP0031_GET_GLOBAL_PSI, DM0003_GET_BUCKET_TYPE_CODE, SCP0009_GET_SHEET_CALENDAR_3SPAN. CommonDataList 는 코드분기 SP 2개(UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP) 중 하나를 호출하며, 어느 SP 인지 확인 필요 |
| 업무 정의 | PSI 산출 기준, 업무 용도 문구는 Fact Pack 에 없음. 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls > GetBucketType 이 `DM.DM0003_GET_BUCKET_TYPE_CODE` 호출(805). InitControls > SetChangedControl 이 `biz:CommonData.CommonDataList` code=FromSiteByDivision(425), code=ToSiteByDivision(450) 호출. CreateSpread > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출(827) | Bucket 콤보, From Site 목록, To Site 목록, Global PSI 시트 헤더가 생성됨 |
| 2 | Division 변경 | CboDivision_SelectedIndexChanged > SetChangedControl 이 `biz:CommonData.CommonDataList` 2건 호출 | From Site, To Site 목록 갱신됨 |
| 3 | Plan-date, Plan-type, Seq 변경 | CboPlanDate_SelectedIndexChanged, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged 실행. 엔드포인트 추출 없음 | 확인 필요 |
| 4 | 조회 버튼 | FindButton > FindData_Main 이 GetCheckedListValue(532)로 CheckedList CODE 값을 모아 `SCP.SCP0031_GET_GLOBAL_PSI` 호출(575). InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | Global PSI 시트에 결과 표시됨. 두 호출 선후는 확인 필요 |
| 5 | Bucket 변경 | CboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출. chkAll 체크, siMain != null 이면 SetSpreadColumn 호출(869) | 날짜 헤더 재생성, D_, W_, M_ 컬럼 표시 재적용됨 |
| 6 | ALL 체크 변경 | ChkAll_CheckedChanged > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | 날짜 헤더 재생성됨 |
| 7 | Sum 체크 변경 | ChkSum_CheckedChanged 에서 siMain != null 이면 SetSpreadColumn 호출(880). 엔드포인트 없음 | W_, M_ 컬럼 표시 변경됨 |
| 8 | btnMeasure 클릭 | btnMeasure_Click > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | 날짜 헤더 재생성됨. 버튼 Text, 용도 확인 필요 |
| 9 | 품목 버튼 클릭 | BtnItem_Id_Click 이 txtItemId.Text = itemId 설정(935) | Material 입력란에 품목 값 들어감. 팝업 화면 확인 필요 |
| 10 | Grid 더블클릭 | SpdMain_CellDoubleClick 실행. 엔드포인트 추출 없음 | 확인 필요 |
| 11 | Grid 스크롤 | SpdMain_TopChange 실행. 엔드포인트 추출 없음 | 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  ├─ InitControls
  │    ├─ GetBucketType ─────────── DM.DM0003_GET_BUCKET_TYPE_CODE → cboBucketType
  │    └─ SetChangedControl ─────── biz:CommonData.CommonDataList (FromSiteByDivision) → clbFromSite
  │                                 biz:CommonData.CommonDataList (ToSiteByDivision)   → clbToSite
  └─ CreateSpread → InitSpread
       ├─ GetSpdTitle ───────────── SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN → dsSpdTitle
       ├─ SetSheetHeaderColumn ──── SCM_MST_SHEET_COLUMNS 메타 → 고정 컬럼, 헤더 3줄
       ├─ InitSpreadDateColumn ──── dsSpdTitle 행 루프 → 날짜 컬럼
       └─ SetSpreadColumn ───────── cboBucketType, chkSum → D_/W_/M_ 표시

[조건 입력] cboDivision 변경 → SetChangedControl → CommonDataList 2건 재호출
            cboPlanDate / cboPlanType / cboPlanSeq 변경 → 엔드포인트 미추출(확인 필요)

[조회] FindButton → FindData_Main
  ├─ GetCheckedListValue(532) → CODE 값
  ├─ SCP.SCP0031_GET_GLOBAL_PSI → 결과 바인딩
  └─ InitSpread → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN → 헤더 재생성

[표시 변경] cboBucketType 변경 / chkAll 변경 / btnMeasure 클릭 → InitSpread → SCP0009
            chkSum 변경 → SetSpreadColumn (엔드포인트 없음)
```

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| R01 | 필수값 | 라벨 끝에 "*" 가 붙은 조건 5개임. Division*, Period*, Plan-date*, Plan-type*, Seq* | props.csv Text 695, 873, 743, 755, 769 |
| R02 | 검증 | 필수값 미입력 검증 코드, 메시지 원문 추출 0건. 확인 필요 | Fact Pack 7장 0건 |
| R03 | 조회 파라미터 | FindData_Main 이 GetCheckedListValue 로 CheckedList 의 CODE 값을 모아 넘김. 대상 컨트롤, 파라미터 이름 확인 필요 | FindData_Main:532 |
| R04 | Site 목록 | From Site, To Site 목록 조회에 UserInfoContext.Current.NowGroupID 를 넘김. 코드분기 SP 가 TB_FX_USERGROUPAUTHEXTENTION 을 읽음 | SetChangedControl:425, 450 |
| R05 | 날짜 컬럼 생성 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 컬럼 1개 추가함. COLUMN_NAME 안 "B_" 위치 > 0 이면 텍스트 컬럼, 폭 0, 숨김. 그 외는 숫자 컬럼, 폭 70, 표시 | InitSpreadDateColumn:282, 286 |
| R06 | 요일 색 | DAY_CODE = "SAT" 이면 글자색 Blue, "SUN" 이면 Red | InitSpreadDateColumn:290 |
| R07 | 헤더 병합 | 헤더 0줄은 LARGE_CLASS_LABEL_NAME, 1줄은 SMALL_CLASS_LABEL_NAME 값이 바뀌는 지점마다 병합함. 대분류, 소분류 구간 시작 컬럼에 "SUM" 헤더를 넣음 | InitSpreadDateColumn:296~324 |
| R08 | Bucket DAILY | D_ 컬럼 표시. M_ 컬럼은 chkSum.Checked 값. W_ 컬럼은 357줄 true 설정 뒤 361줄 chkSum.Checked 로 다시 설정됨. 최종 값 실행 확인 필요 | SetSpreadColumn:357, 361 |
| R09 | Bucket WEEKLY | D_ 숨김, W_ 표시, M_ 은 chkSum.Checked 값 | SetSpreadColumn:366, 369, 373 |
| R10 | Bucket MONTHLY | D_, W_ 숨김, M_ 표시 | SetSpreadColumn:378, 382 |
| R11 | Bucket 변경 연동 | chkAll.Checked 이고 siMain != null 일 때 SetSpreadColumn 호출 | CboBucketType_SelectedIndexChanged:869 |
| R12 | Sum 연동 | siMain != null 일 때 SetSpreadColumn 호출 | ChkSum_CheckedChanged:880 |
| R13 | 합계 | Set_SumValues 가 결과의 measure 컬럼을 기준으로 합계 처리함. 합계 규칙 확인 필요 | Set_SumValues:634 |
| R14 | 기간 | SCPPlan.GetPeriodRange 가 HORIZON_END_DATE, DIFF_WEEK 를 읽음. Period 기본값과 연결 여부 확인 필요 | cs:1062~1063 |
| R15 | SP 분기 | SCP0031_GET_GLOBAL_PSI 는 동적 SQL(DYNAMIC@SCP0031_GET_GLOBAL_PSI)과 임시 테이블 9종을 씀. SP 내부 분기 조건은 본문 미포함으로 확인 필요 | endpoints.csv 575 |
| R16 | 버킷 코드 | cboBucketType 값은 DM0003_GET_BUCKET_TYPE_CODE 가 SCM_ADM_LOOKUP_MASTER_DETAIL 에서 읽음. 코드값 DAILY, WEEKLY, MONTHLY 는 SetSpreadColumn 비교값 기준임 | GetBucketType:805, SetSpreadColumn:357~382 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=FromSiteByDivision] | SetChangedControl:425 | 코드분기 UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP. 호출 SP 확인 필요 | SCM_MST_SITE, TB_FX_USERGROUPAUTHEXTENTION. STRING_SPLIT 참조 | 없음 |
| `biz:CommonData.CommonDataList` [code=ToSiteByDivision] | SetChangedControl:450 | 위와 같음 | SCM_MST_SITE, TB_FX_USERGROUPAUTHEXTENTION. STRING_SPLIT 참조 | 없음 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | GetBucketType:805 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | GetSpdTitle:827 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 |
| `SCP.SCP0031_GET_GLOBAL_PSI` | FindData_Main:575 | SCP0031_GET_GLOBAL_PSI | SCP_ANL_PSI_GLOBAL, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCP_ANL_WORKING_TIME, SCP_ANL_TACT_TIME, SCM_DNM_PRODUCT_RESULT_V, SCP_MST_FINAL_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_DNM_EXFACTORY_RESULT, DM_PLN_SALES_PLAN_RESULT, SCM_MST_DIVISION. FN_GET_DIVISION_DIV, UF_FX_STRING_SPLIT, STRING_SPLIT 참조 | 임시 테이블 9종만 씀. #TBLDYNAMICPIVOT_SCP0031, _NICKITEM, _RANK, _ITEM, _MEASURE, _RESULT, _TEMP, _LOAD, _FNL. UPDATE:A 대상 별칭 A 의 테이블 확인 필요 |

- 화면설계서 §5 액션 명세와 단위테스트 근거 열은 위 엔드포인트 이름을 그대로 씀
- 주석 처리된 호출 0건

## 6. Division, 권한별 변형

| 구분 | 내용 |
|---|---|
| 대상 division | 14개. 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
| SCM_MST_SHEET_COLUMNS | 14개 division 기본 15 / 선택 0 |
| SCM_MST_SHEET_MEASURE | 14개 division 기본 16 / 선택 0 |
| 최종 표시 컬럼 | 14개 division 15개. 차이 없음 |
| 코드 분기 | division 비교 분기 0건 |
| SP 내부 division 처리 | SCP0031_GET_GLOBAL_PSI 가 FN_GET_DIVISION_DIV, SCM_MST_DIVISION 을 참조함. 분기 내용 확인 필요 |
| 권한 | 조회(R)만 있음. TB_FX_GroupMenuAuth 12행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 권한 값 확인 필요 |
| 사용자 그룹 | From Site, To Site 목록은 NowGroupID 기준 TB_FX_USERGROUPAUTHEXTENTION 으로 거름 |
| 조회조건 저장 | TB_FX_SearchCondition 873행, TB_FX_Favorite 85행, SCM_MST_TITLESET_USER 128행 있음. TO-BE 반영 여부 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 호출 0건

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 메뉴 표시명. 폼 Text "Shipment Plan SEMI" 와 화면명 Global PSI 다름 | Designer.cs:938 |
| 2 | Plan-date, Plan-type, Seq 콤보 데이터 SP, 연쇄 갱신 순서 | RefreshPlanDate:390, RefreshPlanType:397~398, RefreshPlanSeq:407~409 |
| 3 | CommonDataList 코드분기 호출 SP | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP |
| 4 | SCP0031_GET_GLOBAL_PSI 파라미터 목록, 내부 분기 조건, UPDATE:A 대상 | SP 본문 미포함 |
| 5 | FindData_Main 에서 SCP0031, SCP0009 호출 선후 | FindData_Main:575, InitSpread |
| 6 | Period 기본값, GetPeriodRange 호출 SP, 사용처 | cs:1062~1063 |
| 7 | btnMeasure Text, 용도 | Designer.cs:399, 405 |
| 8 | BtnItem_Id_Click 팝업 화면 | cs:935 |
| 9 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 | InitEvent:331, 337 |
| 10 | Set_SumValues 합계 규칙 | cs:634 |
| 11 | Measure 16행 명칭, 순서, MEASURE_COLOR 값 | SCM_MST_SHEET_MEASURE CSV 원문 미포함 |
| 12 | DAILY 에서 W_ 컬럼 최종 표시값 | SetSpreadColumn:357, 361 |
| 13 | 필수값 검증 메시지 원문 | 추출 0건 |
| 14 | 업무 정의, PSI 산출 기준 | Fact Pack 없음 |

=== FILE: screen_design.md ===
# SCP0031 Global PSI 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0031 |
| 화면명 | Global PSI |
| 폼 Text 원문 | "Shipment Plan SEMI" |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 원문 미포함 |
| 도메인 | SCP Analysis |
| 화면 유형 | 조회 전용. 조회조건 패널 1개, Grid 1개(시트 `Global PSI`) |
| 화면 크기 | 폭 1415, 높이 649(pnlCondition 75 + spdMain 574) |

## 2. 화면 레이아웃

### 2-1. 분할 트리

- props.csv 에 SplitContainer 0건. 분할은 Dock 으로만 구성됨

```
this (폼, Text "Shipment Plan SEMI")
├─ pnlCondition        UsrConditionPanel  Dock=Top   1415×75   UsrPanelType=HidePanel   (상 11.6%)
│   └─ usrLayoutControl2  UsrLayoutControl  Dock=Fill  1415×75
│       └─ layoutControlGroup2  LayoutControlGroup  1415×75
│           ├─ 줄 A (높이 29, 폭 합 1395)
│           └─ 줄 B (높이 26, 폭 합 1395)
├─ spdMain             FpSpread  Dock=Fill  1415×574                              (하 88.4%)
│   └─ spdMain_Sheet1  SheetView (코드에서 AddSheet 로 "Global PSI" 생성)
└─ usrButton1          UsrButton  75×23  parent 없음, LayoutControlItem 연결 없음
```

- 비율 계산: 75 / 649 = 11.6%, 574 / 649 = 88.4%
- 줄 A, 줄 B 높이 합 55, 패널 높이 75. 차이 20 확인 필요

### 2-2. 조회조건 와이어프레임

- 좌우 순서는 Location 미추출로 확인 필요. 아래 칸 순서는 Designer 선언 순서임

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ 줄 A (h29)                                                                                               │
│ [Division* cboDivision][Material txtItemId][btnMeasure][btnItem_Id][   빈칸   ][Nick Name txtNickName]     │
│  237                    218                 43          43          241        142                       │
│ [To Site clbToSite][From Site clbFromSite]                                                                │
│  221                250                                                                                   │
├──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 줄 B (h26)                                                                                               │
│ [Plan-date* cboPlanDate][Plan-type* cboPlanType][Seq* cboPlanSeq][chkSum Sum][Bucket cboBucketType]      │
│  237                     218                     142              284         174                        │
│ [빈칸][chkAll ALL][Period* dCalendar]                                                                     │
│  43    37          260                                                                                    │
├──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ spdMain : 시트 Global PSI                                                                                 │
│ 헤더 3줄 │ 고정 컬럼 15(표시) │ 날짜 컬럼(SCP0009 결과) ... SUM ...                                        │
│ 행 = 품목 × Site × Measure 16행                                                                           │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

| 영역 | 구성 |
|---|---|
| 조회조건 | pnlCondition > usrLayoutControl2. LayoutControlItem 14개, EmptySpaceItem 2개 |
| 버튼 | btnMeasure, btnItem_Id 는 조회조건 줄 A 안에 있음. 조회 버튼은 프레임워크 FindButton 임. usrButton1 배치 확인 필요 |
| 그리드 | spdMain 1개, 시트 Global PSI 1개 |
| 팝업 | BtnItem_Id_Click 품목 팝업 1건. 팝업 화면ID 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 크기 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | Text 미추출 | 1415×75 | UsrPanelType=HidePanel | 해당없음 | 없음 | 접기 가능한 조회조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1415×75 | Dock=Fill | 해당없음 | 없음 | 조회조건 2줄 레이아웃 |
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 182×20 | InitControls 가 CODE, NAME 채움. 기본 선택값 확인 필요 | Y | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem7) | 210×22 | 확인 필요 | Y | 없음 | Wijmo InputDate 2개 기간 입력 |
| cboPlanDate | UsrCombo | "Plan-date*" (PlanDate) | 172×20 | 확인 필요 | Y | CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanType | UsrCombo | "Plan-type*" (PlanType) | 151×20 | 확인 필요 | Y | CboPlanType_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanSeq | UsrCombo | "Seq*" (SEQ) | 105×20 | 확인 필요 | Y | CboPlanSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Material" (lblItemId) | 168×21 | 빈값 확인 필요 | N | BtnItem_Id_Click 이 값 설정 | 여러 줄 입력 |
| btnItem_Id | UsrButton | Text 미추출 (layoutControlItem4 Text 없음) | 39×25 | 해당없음 | 해당없음 | BtnItem_Id_Click | 품목 팝업 버튼 |
| btnMeasure | UsrButton | Text 미추출 (layoutControlItem3 Text 없음) | 39×25 | 해당없음 | 해당없음 | btnMeasure_Click | 버튼. 용도 확인 필요 |
| txtNickName | TextBox | "Nick Name" (layoutControlItem13) | 76×25 | 확인 필요 | N | 없음 | Wijmo 텍스트 입력 |
| clbToSite | UsrCheckedList2 | "To Site" (lblToSite) | 162×21 | CommonDataList ToSiteByDivision 결과 | N | 없음 | Wijmo MultiSelect |
| clbFromSite | UsrCheckedList2 | "From Site" (layoutControlItem1) | 191×21 | CommonDataList FromSiteByDivision 결과 | N | 없음 | Wijmo MultiSelect |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 129×20 | DM0003 결과. 기본 선택값 확인 필요 | 확인 필요 | CboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| chkSum | UsrCheckBox | "Sum" | 280×20 | Checked 초기값 확인 필요 | N | ChkSum_CheckedChanged | 체크박스 |
| chkAll | UsrCheckBox | "ALL" | 33×20 | Checked 초기값 확인 필요 | N | ChkAll_CheckedChanged | 체크박스 |
| spdMain | FpSpread | 시트 `Global PSI` | 1415×574 | Dock=Fill | 해당없음 | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid, 컬럼 헤더 3줄 병합 |
| spdMain_Sheet1 | SheetView | Designer 시트. 코드는 AddSheet 로 "Global PSI" 생성(CreateSpread:232) | 해당없음 | 사용 여부 확인 필요 | 해당없음 | 없음 | FlexGrid 1개로 통합 |
| usrButton1 | UsrButton | Text 미추출 | 75×23 | parent 없음 | 해당없음 | 없음 | 사용 여부 확인 필요 |

- 화면 열기 이벤트 Form_Load 는 폼(this)에 연결됨(.ctor:151)
- 필수 여부는 라벨 끝 "*" 기준임

## 4. 그리드 명세

### 4-1. 시트 Global PSI 구성

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:232 | AddSheet(spdMain, "Global PSI", 3, 1, 20). 인자 3, 1, 20 의미 확인 필요 |
| 고정 컬럼 | InitSpread:244 | SetSheetHeaderColumn(spdInfo, 3). SCM_MST_SHEET_COLUMNS 메타, 헤더 3줄 |
| 날짜 컬럼 | InitSpread:245 | InitSpreadDateColumn. SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행 루프 |
| 표시 제어 | InitSpread:247 | SetSpreadColumn. cboBucketType, chkSum 값 기준 |
| 헤더 스타일 | Designer:892~895 | HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General |

### 4-2. 고정 컬럼

- 순서는 grid_effective.csv 행 순서임. SORT_ORDER_NO 기준 표시 순서 확인 필요
- 타입은 CELL_CONTROL_OBJECT_TYPE_CODE 값 미포함으로 확인 필요
- 편집 가능 여부는 확인 필요. 저장 엔드포인트 0건

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 (14개) | 편집 |
|---|---|---|---|---|---|
| CELL_ITEM_ID | Cell Item ID | 확인 필요 | META | 기본 | 확인 필요 |
| CELL_QTY_PACK | Cell qty/Pack | 확인 필요 | META | 기본 | 확인 필요 |
| DEPT_NAME | Team | 확인 필요 | META | 기본 | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 기본 | 확인 필요 |
| FROM_BOH_QTY | BOH (From Site) | 확인 필요 | META | 기본 | 확인 필요 |
| FROM_SITE_DESCRIPTION | From Site | 확인 필요 | META | 기본 | 확인 필요 |
| INCOTERMS | Incoterms | 확인 필요 | META | 기본 | 확인 필요 |
| ITEM_ID | Material | 확인 필요 | META | 기본 | 확인 필요 |
| LT_DAY | L/T(Day) | 확인 필요 | META | 기본 | 확인 필요 |
| measure | Measure | 확인 필요 | META | 숨김 | 확인 필요 |
| MEASURE_COLOR | MEASURE_COLOR | 확인 필요 | META | 숨김 | 확인 필요 |
| measure_label | Measure | 확인 필요 | META | 기본 | 확인 필요 |
| MEASURE_ORDER_NO | MEASURE_ORDER_NO | 확인 필요 | META | 숨김 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 기본 | 확인 필요 |
| OPERATION_GROUP | Operation Group | 확인 필요 | META | 숨김 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 확인 필요 | META | 기본 | 확인 필요 |
| TO_BOH_QTY | BOH (To Site) | 확인 필요 | META | 기본 | 확인 필요 |
| TO_SITE_DESCRIPTION | To Site | 확인 필요 | META | 기본 | 확인 필요 |
| TRANSPORT_MODE_LINE | Trans Mode or Line | 확인 필요 | META | 기본 | 확인 필요 |

- 메타 19행, 표시 15, 숨김 4. 14개 division 같음

### 4-3. 날짜 컬럼

| 조건 | API | 헤더 | 필드 | 폭 | 표시 | 출처 |
|---|---|---|---|---:|---|---|
| COLUMN_NAME 안 "B_" 위치 > 0 | AddTextColumn | COLUMN_LABEL_NAME | COLUMN_NAME | 0 | 숨김 | HARDCODED 규칙 + DB 루프 |
| 그 외 | AddNumColumn | COLUMN_LABEL_NAME | COLUMN_NAME | 70 | 표시 | HARDCODED 규칙 + DB 루프 |

| 헤더 줄 | 값 | 병합 |
|---:|---|---|
| 0 | LARGE_CLASS_LABEL_NAME | 값이 바뀌는 지점까지 가로 병합. 높이 20 |
| 1 | SMALL_CLASS_LABEL_NAME. 대분류 시작 컬럼은 "SUM" (1~2줄 세로 병합) | 값이 바뀌는 지점까지 가로 병합 |
| 2 | COLUMN_LABEL_NAME. 소분류 시작 컬럼은 "SUM" | 없음 |

- 글자색: DAY_CODE "SAT" Blue, "SUN" Red
- 헤더 병합 시작값에 dsSpdTitle.Tables[0].Rows[0][2] 를 씀

### 4-4. Bucket별 날짜 컬럼 표시

| cboBucketType | D_ | W_ | M_ | 줄 |
|---|---|---|---|---|
| DAILY | 표시 | 357줄 true, 361줄 chkSum.Checked. 최종값 확인 필요 | chkSum.Checked | 357, 361 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 366, 369, 373 |
| MONTHLY | 숨김 | 숨김 | 표시 | 378, 382 |

### 4-5. Measure 행

- SCM_MST_SHEET_MEASURE 16행, 14개 division 같음
- 명칭, 순서, MEASURE_COLOR 값 확인 필요
- Set_SumValues(634)가 measure 컬럼 기준으로 합계 처리함. 규칙 확인 필요

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls > GetBucketType | `DM.DM0003_GET_BUCKET_TYPE_CODE` | cboBucketType 목록 |
| 화면 열기 | Form_Load | InitControls > SetChangedControl | `biz:CommonData.CommonDataList` FromSiteByDivision, ToSiteByDivision | clbFromSite, clbToSite 목록 |
| 화면 열기 | Form_Load | CreateSpread > InitSpread > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 시트 Global PSI 헤더 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | SetChangedControl | `biz:CommonData.CommonDataList` FromSiteByDivision, ToSiteByDivision | clbFromSite, clbToSite 목록 갱신 |
| cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | 추출 없음 | 추출 없음 | 확인 필요 |
| cboPlanType 변경 | CboPlanType_SelectedIndexChanged | 추출 없음 | 추출 없음 | 확인 필요 |
| cboPlanSeq 변경 | CboPlanSeq_SelectedIndexChanged | 추출 없음 | 추출 없음 | 확인 필요 |
| 조회 버튼 | FindButton > FindData_Main | GetCheckedListValue(532) CODE 수집 후 조회 | `SCP.SCP0031_GET_GLOBAL_PSI` | spdMain 데이터 |
| 조회 버튼 | FindButton > FindData_Main | InitSpread > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 헤더 재생성 |
| cboBucketType 변경 | CboBucketType_SelectedIndexChanged | InitSpread > GetSpdTitle. chkAll 체크, siMain != null 이면 SetSpreadColumn(869) | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 헤더, D_/W_/M_ 표시 |
| chkAll 변경 | ChkAll_CheckedChanged | InitSpread > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 헤더 재생성 |
| chkSum 변경 | ChkSum_CheckedChanged | siMain != null 이면 SetSpreadColumn(880) | 없음 | W_, M_ 표시 |
| btnMeasure 클릭 | btnMeasure_Click | InitSpread > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 헤더 재생성 |
| btnItem_Id 클릭 | BtnItem_Id_Click | 품목 팝업 결과를 txtItemId.Text 에 설정(935) | 없음 | txtItemId 값 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 추출 없음 | 추출 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 추출 없음 | 추출 없음 | 확인 필요 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | Division*, Period*, Plan-date*, Plan-type*, Seq* 5개 |
| 필수값 검증 코드 | 추출 0건. 확인 필요 |
| 메시지 원문 | 추출 0건. 확인 필요 |
| 빈 결과 처리 | 확인 필요 |

## 7. 권한

| 권한 | 사실 |
|---|---|
| C | 엔드포인트 0건 |
| R | 엔드포인트 4종 |
| U | 엔드포인트 0건 |
| D | 엔드포인트 0건 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 12행. 그룹별 값 확인 필요 |
| 데이터 범위 | clbFromSite, clbToSite 목록은 NowGroupID 기준 TB_FX_USERGROUPAUTHEXTENTION 으로 거름 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread 헤더 3줄 + ColumnHeaderSpan 병합 | Wijmo FlexGrid columnHeaders 3줄, 병합 규칙 이관 |
| 2 | 날짜 컬럼 DB 루프 생성 | SCP0009 결과로 FlexGrid 컬럼 동적 생성. "B_" 컬럼 숨김, 폭 70 이관 |
| 3 | SetSpreadColumn D_/W_/M_ 표시 | 컬럼 binding 접두어 기준 visible 전환 |
| 4 | UsrCheckedList2 | Wijmo MultiSelect, CODE 값 목록을 조회 파라미터로 넘김 |
| 5 | UsrDateRangePicker3 | InputDate 2개 |
| 6 | UsrConditionPanel HidePanel | 접기 가능한 조회조건 영역 |
| 7 | STRING_SPLIT, UF_FX_STRING_SPLIT | Oracle 문자열 분리 방식으로 바꿈. 대상 함수 확인 필요 |
| 8 | 임시 테이블 9종 #TBLDYNAMICPIVOT_SCP0031* | Oracle GTT 또는 WITH 절로 바꿈 |
| 9 | 동적 피벗 DYNAMIC@SCP0031_GET_GLOBAL_PSI | Oracle 동적 SQL 로 바꿈. 날짜 컬럼 수가 Oracle 컬럼 1000개 한도를 넘는 기간 확인 필요 |
| 10 | CommonDataList 코드분기 SP 2개 | TO-BE 공통 콤보 조회 1개로 연결. 호출 SP 확인 필요 |
| 11 | SCM_DNM_PRODUCT_RESULT_V 뷰 | Oracle 뷰 존재 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치, 메뉴 표시명 |
| 2 | 조회조건 줄 안 좌우 순서, 줄 높이 합 55와 패널 75 차이 |
| 3 | btnMeasure, btnItem_Id Text |
| 4 | usrButton1 배치, 용도 |
| 5 | spdMain_Sheet1 과 AddSheet 시트 관계, AddSheet 인자 3, 1, 20 의미 |
| 6 | cboPlanDate, cboPlanType, cboPlanSeq 데이터 SP |
| 7 | 고정 컬럼 SORT_ORDER_NO 순서, 컬럼 타입 |
| 8 | DAILY W_ 최종 표시값 |
| 9 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 10 | dCalendar, cboBucketType, chkAll, chkSum 초기값 |

=== FILE: unit_test.md ===
# SCP0031 Global PSI 단위테스트

- 기대결과 "확인 필요" 행은 AS-IS 실행 결과를 기록해 기대값으로 확정함
- 절차 열의 컨트롤명은 화면설계서 §3 이름을 씀

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0031-001 | 초기화 | 로그인 완료 | 화면 열기 | 없음 | cboBucketType 에 버킷 코드 목록 표시됨. DAILY, WEEKLY, MONTHLY 포함 여부 확인 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0031-002 | 초기화 | 로그인 완료 | 화면 열기 후 clbFromSite, clbToSite 펼침 | 없음 | cboDivision 선택값 기준 From Site, To Site 목록 표시됨 | Form_Load, `biz:CommonData.CommonDataList` FromSiteByDivision, ToSiteByDivision |
| TC-SCP0031-003 | 초기화 | 로그인 완료 | 화면 열기 후 spdMain 헤더 확인 | 없음 | 시트 Global PSI 생성됨. 헤더 3줄, 고정 컬럼 15개 표시, 날짜 컬럼 생성됨 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Global PSI |
| TC-SCP0031-004 | 조회 | 필수 조건 5개 입력 | cboDivision, dCalendar, cboPlanDate, cboPlanType, cboPlanSeq 선택 후 조회 버튼 | Division 81, 기간, Plan-date, Plan-type, Seq 값 | spdMain 에 결과 행 표시됨. 품목마다 Measure 행 표시 | FindButton > FindData_Main, `SCP.SCP0031_GET_GLOBAL_PSI`, SCP0031_GET_GLOBAL_PSI, Global PSI |
| TC-SCP0031-005 | 조회 | TC-004 조건 | clbFromSite, clbToSite 1건씩 체크 후 조회 버튼 | From Site 1건, To Site 1건 | 체크한 Site 행만 표시됨. CODE 값 전달 확인 | FindData_Main:532 GetCheckedListValue, `SCP.SCP0031_GET_GLOBAL_PSI` |
| TC-SCP0031-006 | 조회 | TC-004 조건 | txtItemId 에 품목 2줄, txtNickName 입력 후 조회 버튼 | 품목 2건, Nick Name 1건 | 입력 품목, Nick Name 행만 표시됨. 파라미터 이름 확인 필요 | `SCP.SCP0031_GET_GLOBAL_PSI`, SCP0031_GET_GLOBAL_PSI |
| TC-SCP0031-007 | 조회 | TC-004 조건 | 조회 버튼 후 날짜 헤더 확인 | TC-004 값 | 날짜 헤더가 조회 기간 기준으로 다시 만들어짐 | FindButton > FindData_Main > InitSpread, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0031-008 | 조회 | 결과 없는 조건 준비 | 조회 버튼 | 존재하지 않는 품목 txtItemId | 데이터 행 0건. 메시지 표시 여부 확인 필요 | `SCP.SCP0031_GET_GLOBAL_PSI`, SCP0031_GET_GLOBAL_PSI |
| TC-SCP0031-009 | 조회 | DB 오류 유발 환경 | 조회 버튼 | TC-004 값 | 오류 메시지 표시, 화면 유지됨. 메시지 원문 확인 필요 | `SCP.SCP0031_GET_GLOBAL_PSI`, SCP0031_GET_GLOBAL_PSI |
| TC-SCP0031-010 | 조회 | 필수 조건 1개 비움 | cboPlanSeq 비우고 조회 버튼 | Seq 없음 | 필수값 검증 동작 확인 필요. 메시지 원문 추출 0건 | FindButton > FindData_Main, `SCP.SCP0031_GET_GLOBAL_PSI` |
| TC-SCP0031-011 | 조회 | 캘린더 결과 0건 기간 준비 | dCalendar 기간 지정 후 조회 버튼 | 캘린더 행 없는 기간 | 날짜 컬럼 0개 생성. 헤더 병합에 dsSpdTitle.Tables[0].Rows[0][2] 를 쓰므로 오류 여부 확인 필요 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0031-012 | 조회 | NowGroupID Site 권한 0건 그룹 | 화면 열기 후 clbFromSite 펼침 | 권한 Site 없는 그룹 | From Site, To Site 목록 0건. 처리 확인 필요 | `biz:CommonData.CommonDataList` FromSiteByDivision, ToSiteByDivision |
| TC-SCP0031-013 | 그리드 | 조회 완료 | 고정 컬럼 헤더 확인 | 없음 | 표시 15개: Division, Team, Material, Nick Name, Cell Item ID, Cell qty/Pack, From Site, To Site, BOH (From Site), BOH (To Site), Incoterms, L/T(Day), Trans Mode or Line, Operation Group, Measure. 숨김 4개: OPERATION_GROUP, measure, MEASURE_COLOR, MEASURE_ORDER_NO | Global PSI, SCM_MST_SHEET_COLUMNS, InitSpread:244 |
| TC-SCP0031-014 | 그리드 | 조회 완료 | 날짜 컬럼 폭, 표시 확인 | 없음 | COLUMN_NAME 에 "B_" 위치 > 0 인 컬럼 숨김, 폭 0. 그 외 숫자 컬럼 폭 70 | Global PSI, InitSpreadDateColumn:282, 286, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0031-015 | 그리드 | cboBucketType DAILY, 조회 완료 | 토요일, 일요일 컬럼 글자색 확인 | 없음 | SAT Blue, SUN Red | Global PSI, InitSpreadDateColumn:290 |
| TC-SCP0031-016 | 그리드 | 조회 완료 | 헤더 병합 확인 | 없음 | 0줄 대분류 병합, 1줄 소분류 병합, 구간 시작 컬럼 "SUM" 헤더 | Global PSI, InitSpreadDateColumn:296~324 |
| TC-SCP0031-017 | 그리드 | 조회 완료 | Measure 행 수 확인 | 없음 | 품목마다 Measure 16행 표시됨. 명칭, 순서 확인 필요 | Global PSI, SCM_MST_SHEET_MEASURE, `SCP.SCP0031_GET_GLOBAL_PSI` |
| TC-SCP0031-018 | 이벤트 | 조회 완료, chkAll 체크 | cboBucketType 을 DAILY 로 변경 | DAILY | D_ 표시, M_ 은 chkSum 값. W_ 최종값 기록(357, 361줄) | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Global PSI |
| TC-SCP0031-019 | 이벤트 | 조회 완료, chkAll 체크 | cboBucketType 을 WEEKLY 로 변경 | WEEKLY | D_ 숨김, W_ 표시, M_ 은 chkSum 값 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Global PSI |
| TC-SCP0031-020 | 이벤트 | 조회 완료, chkAll 체크 | cboBucketType 을 MONTHLY 로 변경 | MONTHLY | D_, W_ 숨김, M_ 표시 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Global PSI |
| TC-SCP0031-021 | 이벤트 | 조회 완료, chkAll 해제 | cboBucketType 을 WEEKLY 로 변경 | WEEKLY | 869줄 SetSpreadColumn 미호출. 컬럼 표시 결과 기록, 확인 필요 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0031-022 | 이벤트 | 조회 완료, cboBucketType WEEKLY | chkSum 체크 → 해제 | Sum 체크, 해제 | 체크 시 M_ 표시, 해제 시 M_ 숨김. 엔드포인트 호출 없음 | ChkSum_CheckedChanged, SetSpreadColumn:373, Global PSI |
| TC-SCP0031-023 | 이벤트 | 조회 완료, cboBucketType DAILY | chkSum 체크 → 해제 | Sum 체크, 해제 | M_ 이 chkSum 값으로 바뀜 | ChkSum_CheckedChanged, SetSpreadColumn:361, Global PSI |
| TC-SCP0031-024 | 이벤트 | 화면 열기 완료 | chkAll 체크 변경 | ALL 체크, 해제 | 날짜 헤더 재생성됨 | ChkAll_CheckedChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0031-025 | 이벤트 | 화면 열기 완료 | btnMeasure 클릭 | 없음 | 날짜 헤더 재생성됨. 버튼 용도 확인 필요 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0031-026 | 이벤트 | 화면 열기 완료 | btnItem_Id 클릭 → 팝업에서 품목 선택 | 품목 1건 | txtItemId 에 선택 품목 값 들어감. 팝업 화면 확인 필요 | BtnItem_Id_Click, cs:935 |
| TC-SCP0031-027 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 데이터 셀 1개 | 동작 확인 필요 | SpdMain_CellDoubleClick, Global PSI |
| TC-SCP0031-028 | 이벤트 | 조회 완료, 행 수가 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요 | SpdMain_TopChange, Global PSI |
| TC-SCP0031-029 | 이벤트 | 화면 열기 완료 | cboDivision 변경 | 81 → 82 | clbFromSite, clbToSite 목록이 82 기준으로 바뀜 | CboDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList` FromSiteByDivision, ToSiteByDivision |
| TC-SCP0031-030 | 이벤트 | 화면 열기 완료 | cboPlanDate 변경 | 다른 Plan-date | cboPlanType, cboPlanSeq 갱신 여부 확인 필요. 엔드포인트 추출 없음 | CboPlanDate_SelectedIndexChanged, RefreshPlanDate:390 |
| TC-SCP0031-031 | 이벤트 | 화면 열기 완료 | cboPlanType 변경 | 다른 Plan-type | cboPlanSeq 갱신 여부 확인 필요. 엔드포인트 추출 없음 | CboPlanType_SelectedIndexChanged, RefreshPlanType:397~398 |
| TC-SCP0031-032 | 이벤트 | 화면 열기 완료 | cboPlanSeq 변경 | 다른 Seq | 동작 확인 필요. 엔드포인트 추출 없음 | CboPlanSeq_SelectedIndexChanged, RefreshPlanSeq:407~409 |
| TC-SCP0031-033 | 권한 | Site 권한이 다른 그룹 2개 계정 | 계정별 화면 열기 후 clbFromSite 목록 비교 | 그룹 A, 그룹 B | 그룹별 TB_FX_USERGROUPAUTHEXTENTION Site 만 표시됨 | `biz:CommonData.CommonDataList`, SetChangedControl:425, 450 |
| TC-SCP0031-034 | 권한 | 조회 권한 계정 | 화면 버튼 확인 | 없음 | 저장, 삭제 동작 없음. 조회만 동작함 | `SCP.SCP0031_GET_GLOBAL_PSI`, TB_FX_GroupMenuAuth 12행 |
| TC-SCP0031-035 | division | 14개 division 계정 준비 | division 별 cboDivision 선택 후 조회 버튼 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 고정 표시 컬럼 15개, Measure 16행으로 같음 | Global PSI, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, `SCP.SCP0031_GET_GLOBAL_PSI` |

| 근거 | TC 건수 |
|---|---:|
| `biz:CommonData.CommonDataList` | 5 |
| `SCP.SCP0031_GET_GLOBAL_PSI` | 11 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | 1 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 10 |
| 핸들러 12개 | 핸들러마다 1건 이상 |
| 시트 Global PSI | 18 |
