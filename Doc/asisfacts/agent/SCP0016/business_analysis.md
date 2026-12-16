# SCP0016 Waterfall Shipment Plan FG 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0016 |
| 클래스 | SCP0016_WaterfallShipmentPlanFG |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.csproj |
| 폼 Text 원문 | `",."` (Designer.cs:906) |
| 업무 목적 | 원문 문구 없음. 확인 필요 |
| 메뉴 위치 | TB_FX_MenuItemInfo 1행 있음. 경로 확인 필요 |
| 범위 | 조회 전용임. 저장, 삭제, 엑셀 업로드 엔드포인트 없음 |
| 소스 | SCP0016_WaterfallShipmentPlanFG.cs 1359줄, Designer.cs 975줄, AssemblyInfo.cs 34줄 |
| 활성 엔드포인트 | 5개, 호출 지점 6곳 |
| 주석 처리 호출 | 4건(267, 825, 1156, 1157줄). 현행 기능에서 제외함 |

## 2. 사용자 시나리오

| 순번 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls 가 `biz:CommonData.CommonDataList` [code=LookupCommon] 호출(207줄, 210줄). Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle 가 날짜 헤더 SP 호출(1123줄) | 콤보 2개 값 채움. 대상 컨트롤 확인 필요. Waterfall Shipment Plan 시트의 고정 컬럼, 날짜 컬럼 생성함 |
| 2 | Division 변경 | CboDivision_SelectedIndexChanged 실행. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |
| 3 | Version 체크 변경 | ClbVersion_SelectedIndexChanged 실행. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |
| 4 | Period 변경 | dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 날짜 컬럼 다시 생성함 |
| 5 | Bucket 변경 | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle. siMain 이 null 이 아니면 SetSpreadColumn(1202줄) | 날짜 컬럼 다시 생성, Bucket별 컬럼 표시 전환함 |
| 6 | Sum 체크 변경 | chkSum_CheckedChanged. siMain 이 null 이 아니면 SetSpreadColumn(1213줄) | Monthly 컬럼 표시 전환함 |
| 7 | Project 버튼 클릭 | BtnProject_Click | txtProject.Text = sProjectCode (1323줄). 팝업 화면ID 확인 필요 |
| 8 | Model 버튼 클릭 | BtnItem_Id_Click | txtItem_Id.Text = sItemId (1303줄). 팝업 화면ID 확인 필요 |
| 9 | Measure 버튼 클릭 | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 시트 다시 생성함. 팝업 여부 확인 필요 |
| 10 | Column 버튼 클릭 | BtnColumn_Click > InitSpread_2 > GetSpdTitle | 시트 다시 생성함. 팝업 여부 확인 필요 |
| 11 | 조회 | FindButton > FindData_Main 이 739줄 `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL`, 782줄 `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL` 호출. FindData_Main > InitSpread_2 > GetSpdTitle 로 날짜 헤더 SP 호출 | 결과 행 1건 이상이면 SetSpreadColumn 호출(901줄) |
| 12 | 그리드 셀 더블클릭 | SpdMain_CellDoubleClick. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |
| 13 | 그리드 스크롤 | SpdMain_TopChange. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  1. InitControls
     - biz:CommonData.CommonDataList [code=LookupCommon] (207줄)
     - biz:CommonData.CommonDataList [code=LookupCommon] (210줄)
  2. CreateSpread
     - AddSheet: Waterfall Shipment Plan, 인자 3, 1, 35 (294줄)
     - InitSpread_2
         GetSpdTitle (1123줄)
           SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는 SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
           선택 조건 확인 필요
         SetSheetHeaderColumn (308줄, 헤더 3줄, 메타 28행)
         InitSpreadDateColumn (310줄)
           cboBucketType = "WEEKLY_ISO" : InitSpreadDateColumnISO (554줄)
           그 외                         : InitSpreadDateColumnNotISO (558줄)

[조건 변경]
  dCalendar 변경 → cboBucketType_SelectedIndexChanged → InitSpread_2 → SetSpreadColumn(siMain != null)
  cboBucketType 변경 → InitSpread_2 → SetSpreadColumn(siMain != null)
  chkSum 변경 → SetSpreadColumn(siMain != null)
  btnMeasure, btnColumn 클릭 → InitSpread_2

[조회] FindButton → FindData_Main
  1. GetCheckedListValue 로 CODE 값 읽음 (671, 674, 679, 680줄)
  2. SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL (739줄)
  3. SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL (782줄)
  4. InitSpread_2 → GetSpdTitle (1123줄). 호출 줄 확인 필요
  5. dsBinding.Tables[0].Rows.Count > 0 이면 SetSpreadColumn (901줄)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | 라벨 끝 `*` 4개: Operation Group*, Division*, Version*, Period*. 필수 검증 코드, 메시지 원문 미추출 | props.csv 711, 723, 804, 842줄 |
| R02 | 체크 리스트 값은 GetCheckedListValue 로 CODE 컬럼을 읽음. 대상 컨트롤과 SP 인자 연결 확인 필요 | FindData_Main 671, 674, 679, 680줄, SetChangedControl 232줄, SetOperationGroupByDivision 927줄, GetDayRange 1148줄 |
| R03 | 날짜 헤더 SP 2개가 GetSpdTitle 1123줄 한 곳에서 추출됨. ISO, 비 ISO 선택 조건 확인 필요 | endpoints.csv GetSpdTitle:1123 |
| R04 | 날짜 컬럼 생성 분기: cboBucketType 값 "WEEKLY_ISO" 이면 InitSpreadDateColumnISO, 그 외 InitSpreadDateColumnNotISO | InitSpreadDateColumn 554, 558줄 |
| R05 | ISO 날짜 컬럼: AddNumColumn, 너비 100. 헤더 0줄 MMDD_LABEL_NAME, 1줄 COLUMN_LABEL_NAME, 2줄 "SUM" | InitSpreadDateColumnISO 420, 426~428줄 |
| R06 | 비 ISO 날짜 컬럼: COLUMN_NAME.IndexOf("B_") > 0 이면 AddTextColumn 너비 0 숨김. 그 외 AddNumColumn 너비 70 | InitSpreadDateColumnNotISO 493, 501줄 |
| R07 | 비 ISO 헤더: 0줄 LARGE_CLASS_LABEL_NAME 병합, 1줄 SMALL_CLASS_LABEL_NAME 병합, 2줄 "SUM" | InitSpreadDateColumnNotISO 515~547줄 |
| R08 | 비 ISO 날짜 컬럼 글자색: DAY_CODE "SAT" 파랑, "SUN" 빨강 | InitSpreadDateColumnNotISO 507줄 |
| R09 | Bucket별 컬럼 표시 전환은 SetSpreadColumn 이 처리함. 아래 표 기준 | SetSpreadColumn 1235~1277줄 |
| R10 | SetSpreadColumn 호출 조건: 조회 결과 Rows.Count > 0, Bucket 변경과 Sum 변경 때 siMain != null | 901, 1202, 1213줄 |
| R11 | clbElecType Enabled 를 false(245줄), true(249줄)로 바꿈. 전환 조건 확인 필요 | SetChangedControl |
| R12 | 고정 컬럼은 SCM_MST_SHEET_COLUMNS 28행에서 만듦. 표시 20개, 숨김 8개 | InitSpread_2 308줄, grid_effective.csv |

Bucket별 표시 전환 (SetSpreadColumn)

| Bucket | 조건 | Visible 값 | 줄 |
|---|---|---|---:|
| DAILY | isDaily 또는 isWeekly | true | 1235 |
| DAILY | isMonthly 또는 isWeekly | chkSum.Checked | 1240 |
| WEEKLY | isDaily | false | 1249 |
| WEEKLY | isDaily 아니고 isWeekly | true | 1253 |
| WEEKLY | isMonthly | chkSum.Checked | 1258 |
| WEEKLY_ISO | 조건 없음 | isWeeklyISO | 1265 |
| MONTHLY | isDaily 또는 isWeekly | false | 1273 |
| MONTHLY | 그 외 | true | 1277 |

- DAILY 에서 isWeekly 컬럼이 1235줄, 1240줄 조건에 같이 걸림. 최종 Visible 값 확인 필요

## 5. 데이터 흐름 표

| 엔드포인트 | SP | 호출 위치 | 읽기 객체 | 쓰기 객체 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList | InitControls 207, 210줄 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` | `SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` | FindData_Main 739줄 | SCM_MST_TITLESET_USER, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, 함수 FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT | 임시 테이블 #TMP_SCP0016_DATA1, #TMP_SCP0016_BOD_N_V, #TBLDYNAMICPIVOT_SCP0016. 동적 SQL 있음 |
| `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL` | `SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL` | FindData_Main 782줄 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, 함수 FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT | 임시 테이블 #TBLDYNAMICPIVOT_SCP0016. 동적 SQL 있음 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` | `SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` | GetSpdTitle 1123줄 | SCM_SYS_CALENDAR_M | 임시 테이블 #T_M, #T_W, #T_D, #T_WHOLE |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | `SCP0009_GET_SHEET_CALENDAR_3SPAN` | GetSpdTitle 1123줄 | SCM_SYS_CALENDAR_M | 없음 |

- 영구 테이블 쓰기 없음
- GetSpdTitle 결과에서 COLUMN_NAME, SORT_ORDER_NO, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, MMDD_LABEL_NAME 사용함
- 엔드포인트 이름은 화면설계서 §5, 단위테스트 근거 열과 같음

## 6. division·권한별 변형

| 항목 | 사실 |
|---|---|
| Grid 표시 컬럼 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 20개로 같음 |
| SCM_MST_SHEET_MEASURE | 시트 Shipment Plan FG, 14개 division 8행으로 같음 |
| 코드 분기 | division 비교 분기 없음 |
| SP 내부 | FN_GET_DIVISION_DIV, SCM_MST_DIVISION 참조함. SP 안 division 분기 내용 확인 필요 |
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출 |
| 코드 사용 권한 | 조회만 사용함 |
| 저장 조회조건 | TB_FX_SearchCondition 13행 아닌 63행 있음 |
| 사용자 타이틀 | SCM_MST_TITLESET_USER 20행. 메인 조회 SP 2개가 읽음 |
| 즐겨찾기 | TB_FX_Favorite 6행 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 인터페이스 사실 없음

## 8. 미확정·확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | GetSpdTitle 1123줄 | `SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP0009_GET_SHEET_CALENDAR_3SPAN` 선택 조건 |
| 2 | InitControls 207, 210줄 | LookupCommon 결과를 받는 콤보 2개 |
| 3 | CboDivision_SelectedIndexChanged, ClbVersion_SelectedIndexChanged | 처리 내용 |
| 4 | SpdMain_CellDoubleClick, SpdMain_TopChange | 처리 내용 |
| 5 | btnProject, btnItem_Id, btnMeasure, btnColumn | 여는 팝업 화면ID |
| 6 | SetChangedControl 245, 249줄 | clbElecType 활성 전환 조건 |
| 7 | SetSpreadColumn DAILY | isWeekly 컬럼 최종 Visible 값 |
| 8 | 필수 검증 | 조회 전 필수값 검증 코드, 메시지 원문 |
| 9 | SCM_MST_SHEET_MEASURE | 시트 Shipment Plan FG 8행과 btnMeasure 연결 여부 |
| 10 | AddSheet 인자 | 3, 1, 35 중 1, 35 의미 |
| 11 | SP 결과 컬럼 | SP 실행 결과와 메타 28행 대조. grid 단계 미실행 |
| 12 | 업무 목적 | 현업 정의 문구 |
| 13 | TB_FX_GroupMenuAuth | 13행 C/R/U/D 값 |
