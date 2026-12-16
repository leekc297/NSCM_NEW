# SCP0018 업무분석서 (Waterfall Shipment Plan SEMI)

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0018 |
| 폼 제목 | "Waterfall Shipment Plan SEMI" (Designer.cs:763) |
| 클래스 | SCP0018_WaterfallShipmentPlanSemi |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0018_WaterfallShipmentPlanSemi |
| 업무 목적 | SP SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL 결과를 Version, 날짜 Bucket 단위로 Grid 에 표시함. 현업 업무 정의 문서 미확인 |
| 범위 | 조회 엔드포인트 1개, 날짜 헤더 엔드포인트 2개, 공통코드 엔드포인트 1개(호출 3건) |
| 저장 기능 | 저장, 삭제, 엑셀 업로드 엔드포인트 0건 |
| 제외 | 주석 처리된 호출 2건(.cs 1024, 1025 줄). 현행 기능에서 뺌 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. InitControls:199, SetChangedControl:585, 590 에서 `biz:CommonData.CommonDataList` 호출. CreateSpread → InitSpread_2 → GetSpdTitle:999 에서 날짜 헤더 SP 호출 | 조회조건 콤보 값 채움. 시트 "Waterfall Shipment Plan" 헤더 3행 생성 |
| S2 | Division 선택 | CboDivision_SelectedIndexChanged1 실행 | 핸들러 본문 미추출. SetOperationGroupByDivision:852 메서드 있음, 호출 관계 확인 필요 |
| S3 | Version 선택 | ClbVersion_SelectedIndexChanged 실행 | 핸들러 본문 미추출 |
| S4 | Bucket 변경 | CboBucketType_SelectedIndexChanged → InitSpread_2 → GetSpdTitle:999 | 날짜 컬럼 다시 만듦 |
| S5 | Model 버튼 클릭 | BtnItem_Id_Click 실행 | txtItemId.Text = sItemId (1150). 띄우는 팝업과 sItemId 출처 미추출 |
| S6 | Measure 버튼 클릭 | btnMeasure_Click → InitSpread_2 → GetSpdTitle:999 | 날짜 컬럼 다시 만듦. Measure 선택 동작 미추출 |
| S7 | Sum 체크 변경 | chkSum_CheckedChanged(Designer.cs:272), ChkSum_CheckedChanged(InitEvent:494) 2개 실행 | SetSpreadColumn 529, 547 줄이 chkSum.Checked 를 읽음. 두 핸들러 본문 미추출 |
| S8 | 조회 버튼 클릭 | FindButton → FindData_Main. GetCheckedListValue 4건(653, 654, 661, 662)으로 다중 선택값을 만들고 `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` 호출(680). InitSpread_2 → GetSpdTitle:999 날짜 헤더 호출 | Grid 에 조회 결과 표시. 680 줄 호출과 InitSpread_2 호출의 순서 미추출 |
| S9 | Grid 셀 더블클릭 | SpdMain_CellDoubleClick 실행 | 본문 미추출 |
| S10 | Grid 세로 스크롤 | SpdMain_TopChange 실행 | 본문 미추출 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  1. InitControls                         biz:CommonData.CommonDataList (199)
  2. InitControls > SetChangedControl      biz:CommonData.CommonDataList (585, 590)
                                           clbElecType Enabled false(603) / true(607)
  3. CreateSpread                          AddSheet "Waterfall Shipment Plan" 헤더 3행, 높이 20 (212)
  4. CreateSpread > InitSpread_2           SetSheetHeaderColumn (226, SCM_MST_SHEET_COLUMNS 메타)
  5. InitSpread_2 > GetSpdTitle            SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는
                                           SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN (999)
  6. InitSpread_2 > InitSpreadDateColumn   WEEKLY_ISO 이면 ISO, 그 외 NotISO (477, 481)
  7. InitSpread_2 > SetSpreadColumn        Bucket, chkSum 기준 날짜 컬럼 표시 (230)
  8. InitSpread_2                          division 앞 2자리 "EE" 판정, 3개 컬럼 표시 전환 (238~246)

[조건 변경]
  cboBucketType 변경 > CboBucketType_SelectedIndexChanged > 4~8 단계 반복
  btnMeasure 클릭     > btnMeasure_Click > 4~8 단계 반복

[조회] FindButton > FindData_Main
  1. GetCheckedListValue 4건 (653, 654, 661, 662)
  2. SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL (680)
  3. InitSpread_2 > GetSpdTitle (999) 날짜 헤더 다시 만듦
  4. Grid 바인딩 (바인딩 메서드 미추출)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | cboBucketType.ControlValues 가 "WEEKLY_ISO" 이면 InitSpreadDateColumnISO, 그 외 InitSpreadDateColumnNotISO 로 날짜 컬럼 생성함 | InitSpreadDateColumn:477, 481 |
| R02 | GetSpdTitle:999 에서 SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP0009_GET_SHEET_CALENDAR_3SPAN 중 1개 호출함. 고르는 조건 미추출 | endpoints.csv 999 줄 2행 |
| R03 | ISO 날짜 컬럼은 GetSpdTitle 결과 행마다 숫자 컬럼 1개, 폭 100. 헤더 0행 MMDD_LABEL_NAME, 1행 COLUMN_LABEL_NAME, 2행 "SUM" | InitSpreadDateColumnISO:344, 350~352 |
| R04 | NotISO 날짜 컬럼은 COLUMN_NAME.IndexOf("B_") > 0 이면 텍스트 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70 표시함 | InitSpreadDateColumnNotISO:413, 421 |
| R05 | NotISO 헤더 0행은 LARGE_CLASS_LABEL_NAME, 1행은 SMALL_CLASS_LABEL_NAME 으로 병합함. 분류가 바뀌는 자리에 "SUM" 헤더 넣음 | 437~470 |
| R06 | NotISO 날짜 컬럼 DAY_CODE "SAT" 파랑, "SUN" 빨강 글자색 | 427 |
| R07 | Bucket 별 날짜 컬럼 표시는 4-1 표 기준 | SetSpreadColumn:524~566 |
| R08 | division 앞 2자리가 "EE" 가 아니면 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김. "EE" 이면 표시 | InitSpread_2:238~246 |
| R09 | 라벨에 * 표기 4건: "Division*", "Operation Group*", "Version*", "Period*". 조회 전 필수값 검증 코드 미추출 | props.csv 559, 580, 652, 699 |
| R10 | 다중 선택값은 CString.GetCheckedListValue 가 CODE 컬럼으로 만듦. FindData_Main 653, 654, 661, 662 줄별 대상 컨트롤 미추출 | Fact Pack 4-2 |
| R11 | clbElecType Enabled 를 false(603), true(607)로 전환함. 분기 조건 미추출 | SetChangedControl |
| R12 | 기간 기본값은 GetDayRange:1033 에서 정함. 산출식 미추출 | Fact Pack 4-2 |
| R13 | 고정 컬럼 헤더 3행 병합(ColumnHeaderSpan 21건), 높이 20 | InitSpread:278~298 |

### 4-1. Bucket 별 날짜 컬럼 표시 (SetSpreadColumn)

| Bucket | 조건 | Visible | 줄 |
|---|---|---|---:|
| DAILY | isDaily 또는 isWeekly | true | 524 |
| DAILY | isMonthly 또는 isWeekly | chkSum.Checked | 529 |
| WEEKLY | isDaily | false | 538 |
| WEEKLY | isWeekly | true | 542 |
| WEEKLY | isMonthly | chkSum.Checked | 547 |
| WEEKLY_ISO | 전체 컬럼 | isWeeklyISO | 554 |
| MONTHLY | isDaily 또는 isWeekly | false | 562 |
| MONTHLY | 그 외 | true | 566 |

isDaily, isWeekly, isMonthly, isWeeklyISO 판별식 미추출. DAILY 에서 isWeekly 가 524, 529 두 조건에 들어 있어 최종 값 확인 필요.

## 5. 데이터 흐름 표

| 엔드포인트 | 호출 위치 | SP | 읽기 | 쓰기 | 참조 함수 |
|---|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | InitControls:199, SetChangedControl:585, 590 | UP_FX_GetCommonDataList (코드분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` | FindData_Main:680 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, 동적 SQL | 임시 테이블 #TBLDYNAMICPIVOT_SCP0018 생성 | FN_GET_IN_STR, FN_SCM_SPLIT |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` | GetSpdTitle:999 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCM_SYS_CALENDAR_M | 임시 테이블 #T_M, #T_W, #T_D, #T_WHOLE | 없음 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | GetSpdTitle:999 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | 없음 |

프레임워크 메타 읽기는 SetSheetHeaderColumn(InitSpread_2:226)이 SCM_MST_SHEET_COLUMNS 를 읽음. 영구 테이블 쓰기 0건.

## 6. division·권한별 변형

| division | Grid 컬럼 수 (grid_effective) | 차이 |
|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 21 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 24 | 위 3개 표시 |

| 메타 테이블 | division 14개 값 | 차이 |
|---|---|---|
| SCM_MST_SHEET_COLUMNS 시트 Waterfall Shipment Plan | 14/0 | 없음 |
| SCM_MST_SHEET_MEASURE 시트 CELL | 5/0 | 없음 |
| SCM_MST_SHEET_MEASURE 시트 ELECTRODE | 8/0 | 없음 |

| 권한 항목 | 내용 |
|---|---|
| TB_FX_GroupMenuAuth | 13행. 그룹별 C/R/U/D 값 미추출 |
| 화면 기능 | R 만 있음. C, U, D 엔드포인트 0건 |
| TB_FX_SearchCondition | 27행. 컬럼 값 미추출 |
| TB_FX_Favorite | 3행 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 기록 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSpdTitle:999 에서 SCP0009 SP 2개 중 1개를 고르는 조건 | 같은 줄에 2개 기록 |
| 2 | InitSpread(하드코딩 21개)를 부르는 곳 | flow.csv 경로에는 InitSpread_2 만 있음 |
| 3 | 하드코딩 21개와 메타 24행 중 적용되는 경로 | InitSpread_2:226, InitSpread:255~275 |
| 4 | 메타 규칙 14개와 grid_effective 24행 차이 | SCM_MST_SHEET_COLUMNS 24행 |
| 5 | `biz:CommonData.CommonDataList` 3건이 채우는 컨트롤과 LOOKUP 코드값 | code=LookupCommon 만 추출 |
| 6 | InitSpread_2 의 division 변수 출처 | InitSpread_2:234 GetCheckedListValue |
| 7 | clbElecType Enabled 전환 조건 | SetChangedControl 603, 607 |
| 8 | chkSum_CheckedChanged, ChkSum_CheckedChanged 본문과 중복 실행 영향 | Designer.cs:272, InitEvent:494 |
| 9 | CboDivision_SelectedIndexChanged1, ClbVersion_SelectedIndexChanged, SpdMain_CellDoubleClick, SpdMain_TopChange 본문 | 엔드포인트 연결 0건 |
| 10 | BtnItem_Id_Click 팝업 종류, btnMeasure_Click 의 SCM_MST_SHEET_MEASURE(CELL 5행, ELECTRODE 8행) 사용 여부 | 코드 읽기 미추출 |
| 11 | 조회 전 필수값 검증 코드와 메시지 원문 | 미추출 |
| 12 | FN_GET_IN_STR, FN_SCM_SPLIT Oracle 대응 함수 유무 | SP 참조 |
| 13 | 동적 피벗 기간 컬럼 수와 Oracle 컬럼 1000개 한도 | #TBLDYNAMICPIVOT_SCP0018 |
