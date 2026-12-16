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
