# SCP0095 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0095 |
| 화면명 | Global PSI Elec |
| 폼 Text | "Shipment Request". 화면명과 다름, 확인 필요 |
| 메뉴 위치 | 확인 필요 |
| 도메인 | SCP |
| AS-IS 파일 | SCP0095_GlobalPSI_Elec.cs(1110줄), SCP0095_GlobalPSI_Elec.Designer.cs(1000줄) |
| 화면 유형 | 조회 전용. 저장, 삭제 없음 |
| 시트 | Global PSI Elec 1개 |

## 2. 화면 레이아웃

- SplitContainer 없음. Dock 으로 상하 분할함
- 상단 usrConditionPanel1 높이 92, 하단 spdMain 높이 557. 합 649 기준 14.2% / 85.8% 임
- layoutControlGroup2 높이 118 이 패널 높이 92 보다 큼. 스크롤, 접힘 동작 확인 필요
- LayoutControlItem Location 추출 없음. 항목 줄 배치 확인 필요. 아래 항목은 Designer 선언 순서임

```
Form SCP0095 (폭 1129)
├─ usrConditionPanel1   Dock Top   1129x92   14.2%   PanelType HidePanel
│   ├─ usrLayoutControl2   Dock Fill   1129x92   Text "usrLayoutControl2"
│   │   └─ layoutControlGroup2   1129x118
│   │       ├─ lblCombo1 "Division*"        195x25   ctl: cboDivision   140x20
│   │       ├─ PlanDate "Plan-date*"        195x25   ctl: cboPlanDate   130x20
│   │       ├─ layoutControlItem7 "Company" 212x25   ctl: cboCompany    153x21
│   │       ├─ layoutControlItem4 (Text 없음) 43x29   ctl: btnItem_Id    39x25
│   │       ├─ lblItemId "Elec Material"    260x24   ctl: txtItem_Id    184x21
│   │       ├─ emptySpaceItem18             10x50
│   │       ├─ emptySpaceItem20             10x50
│   │       ├─ layoutControlItem14 "Period" 260x26   ctl: dCalendar     217x22
│   │       ├─ lblBucket "Bucket"           65x26    ctl: cboBucketType 20x20
│   │       ├─ emptySpaceItem3              261x24
│   │       ├─ layoutControlItem9 (Text 없음) 261x26 ctl: chkSum "Sum"  257x22  Visible false
│   │       ├─ emptySpaceItem19             43x21
│   │       ├─ emptySpaceItem1              65x24
│   │       ├─ emptySpaceItem2              10x50
│   │       ├─ layoutControlItem1 "layoutControlItem10" 43x26 ctl: btnMeasure 39x25
│   │       ├─ emptySpaceItem4              43x24
│   │       ├─ esiPlanType  904x24  Text MSG00411 (InitPlanType:354)
│   │       ├─ lblCombo2 "Report Type*"     212x25   ctl: cboPlanType   127x20
│   │       ├─ emptySpaceItem7              1109x24
│   │       └─ emptySpaceItem5              205x24
│   └─ usrCheckBox1 "Sum"   1105x65   Visible false
├─ spdMain   Dock Fill   1129x557   85.8%
│   └─ spdMain_Sheet1   시트 Global PSI Elec (CreateSpread:403 AddSheet)
└─ usrButton1   parent 없음   75x23
```

| 영역 | 컨트롤 | 내용 |
|---|---|---|
| 조회조건 | usrConditionPanel1, usrLayoutControl2 | 조건 7개, Sum 체크, 팝업 버튼, Measure 버튼 |
| 버튼 | btnItem_Id, btnMeasure | 조회 버튼은 공통 툴바 FindButton 임 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 Global PSI Elec |
| 팝업 | btnItem_Id_Click 팝업 | 팝업 클래스 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당없음 | 없음 | 조회조건 그리드 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y | CboDivision_SelectedIndexChanged | wijmo ComboBox |
| cboPlanDate | UsrCombo | "Plan-date*" | 확인 필요 | Y | CboPlanDate_SelectedIndexChanged | wijmo ComboBox |
| cboCompany | UsrCheckedList | "Company" | 항목 biz:CommonData.CommonDataList [code=COMPANY_EE] | N | 없음 | wijmo MultiSelect |
| txtItem_Id | UsrMultiLineEditor | "Elec Material" | 빈값 | N | 없음 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 없음 | 해당없음 | 해당없음 | btnItem_Id_Click | 팝업 버튼 |
| dCalendar | UsrDateRangePicker3 | "Period" | SCM0001_GET_SCP_DAY_PERIOD 결과 | 확인 필요 | 없음 | wijmo InputDate 2개(시작, 종료) |
| cboBucketType | UsrCombo | "Bucket" | 항목 DM0003_GET_BUCKET_TYPE_CODE. 선택값 확인 필요 | 확인 필요 | CboBucketType_SelectedIndexChanged | wijmo ComboBox |
| chkSum | UsrCheckBox | "Sum" | Visible false, Checked 확인 필요 | N | chkSum_CheckedChanged | 체크박스. 노출 여부 확인 필요 |
| btnMeasure | UsrButton | 없음(LayoutItem Text "layoutControlItem10") | 해당없음 | 해당없음 | btnMeasure_Click | 버튼 |
| cboPlanType | UsrCombo | "Report Type*" | 항목 r1, r2 CODE, NAME | Y | 없음 | wijmo ComboBox |
| usrCheckBox1 | UsrCheckBox | "Sum" | Visible false | 해당없음 | 없음 | 미사용 |
| usrButton1 | UsrButton | 없음 | parent 없음 | 해당없음 | 없음 | 미사용 |
| spdMain | FpSpread | 없음 | Dock Fill | 해당없음 | SpdMain_TopChange, spdMain_CellDoubleClick | wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 Global PSI Elec | 해당없음 | 없음 | FlexGrid 1개 |

## 4. 그리드 명세

### 4-1. 시트 Global PSI Elec 고정 컬럼

| 컬럼 | 헤더 | 타입 | 출처 | Division별 표시 | 편집 |
|---|---|---|---|---|---|
| CELL_MODEL | Cell Material | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| COMPANY_ID | Company | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| ELEC_MODEL | Elec Material | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| ELECTRODE_TYPE | Elec Type | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| FROM_SITE | From Site | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| MEASURE_NAME | Measure | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| ORG_DIVISION_ID | Org.Div | 확인 필요 | META | 14개 Division 숨김 | 확인 필요 |
| PLANT_ID | plant | 확인 필요 | META | 14개 Division 숨김 | 확인 필요 |
| PSI | PSI | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| TO_SITE | To Site | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| UNIT | Unit | 확인 필요 | META | 14개 Division 숨김 | 확인 필요 |
| VALUE1 | Elec Stock<br>(Pancake) | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| VALUE2 | Elec Stock<br>(Assy) | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |

- 메타 SCM_MST_SHEET_COLUMNS 14행. 표시 11개, 숨김 3개
- 컬럼 순서 SORT_ORDER_NO 값 추출 없음, 확인 필요
- 타입, 편집 여부는 SetSheetHeaderColumn 이 CELL_CONTROL_OBJECT_TYPE_CODE 등 메타로 정함. 값 미추출
- 저장 호출이 없어 편집 결과를 저장하는 경로 없음

### 4-2. 날짜 컬럼(코드 DB루프)

| 조건 | 타입 | 폭 | 표시 | 출처 |
|---|---|---:|---|---|
| COLUMN_NAME IndexOf("B_") > 0 | 텍스트(AddTextColumn) | 0 | 숨김 | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| 그 외 | 숫자(AddNumColumn) | 70 | 표시 | SCP0009_GET_SHEET_CALENDAR_3SPAN |

- 헤더 3행(SetSheetHeaderColumn 인자 3)
- 0행 LARGE_CLASS_LABEL_NAME 병합, 높이 20
- 1행 SMALL_CLASS_LABEL_NAME 병합, 높이 20. 대분류 시작 컬럼에 "SUM" 2행 병합
- 2행 소분류 시작 컬럼에 "SUM". 높이 20 또는 30(486)
- DAY_CODE SAT 헤더 Blue, SUN 헤더 Red
- 헤더 스타일 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced(Designer.cs:873~876)

### 4-3. Measure 행

- SCM_MST_SHEET_MEASURE 10행. 14개 Division 필수+기본 8, 선택 1. 1행은 VISIBLE_FLAG 또는 VALID_YN 조건으로 제외됨
- 사용자 선택값 SCM_MST_TITLESET_USER 24행
- Measure 코드, 이름, 순서 추출 없음, 확인 필요

### 4-4. Bucket, Sum 표시

| Bucket | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | chkSum.Checked (986 후 991 적용, 원문 확인 필요) | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| MONTHLY | 숨김 | 숨김 | 표시 |

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A-01 | 화면 Load | Form_Load | InitControls > GetBucketType, GetDayRange. CreateSpread > InitSpread > InitSpread_2 > GetSpdTitle | DM.DM0003_GET_BUCKET_TYPE_CODE, SCP.SCM0001_GET_SCP_DAY_PERIOD, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | cboBucketType 항목, dCalendar 기간, 시트 Global PSI Elec 헤더 |
| A-02 | 필드 초기화 | dtCompanyAll(52) | 공통 데이터 COMPANY_EE 조회 | biz:CommonData.CommonDataList [code=COMPANY_EE] | cboCompany 항목. 실행 시점 확인 필요 |
| A-03 | cboDivision 변경 | CboDivision_SelectedIndexChanged | 처리 내용 확인 필요 | 없음 | 확인 필요 |
| A-04 | cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | GetDayRange 실행 | SCP.SCM0001_GET_SCP_DAY_PERIOD | dCalendar 기간 |
| A-05 | cboBucketType 변경 | CboBucketType_SelectedIndexChanged | siMain != null 이면 SetSpreadColumn | 없음 | D_, W_, M_ 컬럼 표시 |
| A-06 | chkSum 변경 | chkSum_CheckedChanged | siMain != null 이면 SetSpreadColumn | 없음 | M_, W_ 컬럼 표시 |
| A-07 | btnItem_Id 클릭 | btnItem_Id_Click | 팝업 열기 후 pop.ItemId 반영 | 없음 | txtItem_Id.Text |
| A-08 | btnMeasure 클릭 | btnMeasure_Click | InitSpread 재실행 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 그리드 헤더, 날짜 컬럼 재구성 |
| A-09 | 조회(FindButton) | FindData > FindDataMain | 조회 SP 실행 후 바인딩, Set_SumValues | SCP.SCP0095_GET_GLOBAL_PSI_ELEC | spdMain 데이터 |
| A-10 | spdMain 스크롤 | SpdMain_TopChange | 처리 내용 확인 필요 | 없음 | 확인 필요 |
| A-11 | spdMain 셀 더블클릭 | spdMain_CellDoubleClick | SetManualCondition 5회(1100~1104) | 없음 | 다른 화면 열기. 대상 확인 필요 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | Division*, Plan-date*, Report Type* 라벨에 * 있음 |
| 조회 전 검증 | 검증 코드 추출 없음, 확인 필요 |
| 안내 문구 | esiPlanType Text = MessageHelper.GetMessageInfo("MSG00411", UserInfoContext.Current[UserInfoProperites.Language]). 문구 내용 확인 필요 |
| 오류 메시지 | 추출 없음, 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| C(생성) | 호출 없음 |
| R(조회) | SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| U(수정) | 호출 없음 |
| D(삭제) | 호출 없음 |
| TB_FX_GroupMenuAuth | 5행. 플래그 값 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FarPoint FpSpread, 헤더 3행, ColumnHeaderSpan 병합 | Wijmo FlexGrid columnHeaders 3행, allowMerging 으로 병합함 |
| 날짜 컬럼 | SCP0009 결과 행마다 Add*Column | 조회 결과로 columns 배열 동적 생성함. B_ 컬럼은 visible false |
| Bucket, Sum 전환 | SetSpreadColumn 이 Visible 변경 | FE 에서 컬럼 visible 만 바꿈. 서버 재조회 없음 |
| 요일 색 | 헤더 ForeColor Blue, Red | formatItem 에서 헤더 셀 클래스 지정함 |
| 조회 SP | MSSQL 임시 테이블 #T_SCP0095_* 23개, STRING_SPLIT | Oracle 19c 에서 GTT 또는 WITH 절로 바꿈. STRING_SPLIT 은 Oracle 분리 구문으로 바꿈 |
| 함수 | FN_SCM_SYS_NVL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE | Oracle 함수 존재 여부 확인 필요 |
| 로그 | EXEC PR_SCM_SYS_LOG_BATCH | Oracle 동일 프로시저 존재 여부 확인 필요 |
| 미사용 컨트롤 | usrCheckBox1, usrButton1 | 구현 제외 대상. 확인 필요 |
| 진입점 미연결 | FindDataMainParallel, AfterFindDataParallel | 현행 기능에서 뺌. 사용 여부 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치, TO-BE 메뉴명(Global PSI Elec, Shipment Request) |
| 2 | 조회조건 줄 배치(Location 미추출), layoutControlGroup2 높이 118 과 패널 92 차이 |
| 3 | cboDivision, cboPlanDate, cboPlanType 항목 출처와 초기값 |
| 4 | chkSum 노출 여부, 기본 Checked 값 |
| 5 | DAILY W_ 컬럼 986, 991 처리 순서. MONTHLY 1018 숨김 컬럼 표시 여부 |
| 6 | 고정 컬럼 SORT_ORDER_NO, 타입, 편집 여부 |
| 7 | Measure 10행 코드, 이름 |
| 8 | btnItem_Id_Click 팝업 클래스 |
| 9 | spdMain_CellDoubleClick 대상 화면, 조건 5개 |
| 10 | CboDivision_SelectedIndexChanged, SpdMain_TopChange 처리 내용 |
| 11 | AddSheet 인자 3, 1, 35 의미 |
