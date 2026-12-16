# SCM0014 Validation Shipment Result 화면설계서

## 1. 화면 개요
| 항목 | 내용 |
|---|---|
| 화면ID | SCM0014 |
| 화면명 | Validation Shipment Result |
| 클래스 | SCM0014_ValidationShipmentResult |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1건 값 미확인) |
| 화면 유형 | 조회 전용. 조회조건 패널 1개, Grid 1개 |
| 시트 | Validation Shipment Rsult 1개 |

## 2. 화면 레이아웃
SplitContainer 없음(props.csv Orientation, SplitterDistance 0건). 분할은 Dock 기준임.

### 2-1. 부모 체인 트리
```
this (Text "Validation Shipment Result")
├─ usrConditionPanel1   UsrConditionPanel   Dock Top   976x70   UsrPanelType HidePanel   상 10.2%
│   └─ usrLayoutControl2   UsrLayoutControl   Dock Top   976x74   Text "usrLayoutControl2"
│       ├─ dCalendar, cboDivision, btnItemId, btnProjectID, txtProject,
│       │  txtItemId, cboResultType, txtPlantSite, txtSaleSite
│       └─ layoutControlGroup2 976x74 (parent 미추출, Size 일치)
└─ spdMain   FpSpread   Dock Fill   976x613   하 89.8%
    └─ spdMain_Sheet1   SheetView  (시트 Validation Shipment Rsult)

부모 미확인: usrLayoutControl1 (Dock Fill, 657x184), layoutControlGroup1 (657x184). 화면 표시 여부 확인 필요
```
- 상하 비율 70 : 613 = 10.2% : 89.8%
- usrLayoutControl2 높이 74 가 usrConditionPanel1 높이 70 보다 큼. 표시 잘림 여부 확인 필요

### 2-2. 텍스트 와이어프레임
LayoutControlItem 높이로 2줄 분류함. 두 줄 너비 합 956. 줄 안 순서는 Location 미추출로 확인 필요.
```
+--------------------------------------------------------------------------------------------------+
| usrConditionPanel1 (높이 70)                                                                     |
| 줄1 높이 29:                                                                                      |
|  [Project txtProject 148][btnProjectID 43][Model txtItemId 141][btnItemId 43]                    |
|  [Division cboDivision 215][빈칸 emptySpaceItem3 10][Plant Site txtPlantSite 173]                |
|  [Sales Site txtSaleSite 183]                                                                    |
| 줄2 높이 25:                                                                                      |
|  [Period* dCalendar 260][Result Type cboResultType 183][빈칸 emptySpaceItem2 385]                |
|  [빈칸 emptySpaceItem1 128]                                                                      |
+--------------------------------------------------------------------------------------------------+
| 버튼 영역: FindButton (프레임워크 공통 버튼, 화면 Designer 에 없음)                               |
+--------------------------------------------------------------------------------------------------+
| spdMain (Dock Fill, 높이 613)                                                                    |
|  헤더 1행: Result Date | Result Type | ERP_Shipment_Performance_Info(11) | SCM Info(3) | GTS Info(6) |
|  헤더 2행: (병합)      | (병합)      | Division ... Incoterms            | Plant Site..BOD | Plant Isuue Date..F.Dest Date (ETA) |
+--------------------------------------------------------------------------------------------------+
| 팝업: btnProjectID, btnItemId 가 여는 찾기 팝업 (종류 확인 필요)                                  |
+--------------------------------------------------------------------------------------------------+
```

## 3. 컨트롤 명세
| 컨트롤명 | 타입 | 라벨 (props.csv Text) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당없음 | 없음 | 부모 미확인. 이관 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 접힘 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 2줄 배치 영역 |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem4) | `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 결과 | Y | Form_Load > GetDayRange | Wijmo InputDate 시작~종료 |
| cboDivision | UsrCombo | "Division" (layoutControlItem1) | 확인 필요 | 확인 필요 | CboDivision_SelectedIndexChanged | Wijmo ComboBox 또는 MultiSelect (다중 선택 여부 확인 필요) |
| cboResultType | UsrCombo | "Result Type" (lblCombo) | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox 또는 MultiSelect (다중 선택 여부 확인 필요) |
| txtProject | UsrMultiLineEditor | "Project" (lblProject) | 빈값 | 확인 필요 | BtnProject_Click 결과 대입(410줄) | 여러 줄 입력 |
| btnProjectID | UsrButton | 없음 (layoutControlItem2 Text 없음) | 해당없음 | 해당없음 | BtnProject_Click (InitEvent:137) | 찾기 버튼, Project 팝업 |
| txtItemId | UsrMultiLineEditor | "Model" (lblModel) | 빈값 | 확인 필요 | BtnItemId_Click 결과 대입(393줄) | 여러 줄 입력 |
| btnItemId | UsrButton | 없음 (layoutControlItem3 Text 없음) | 해당없음 | 해당없음 | BtnItemId_Click (InitEvent:138) | 찾기 버튼, Model 팝업 |
| txtPlantSite | TextBox | "Plant Site" (layoutControlItem5) | 빈값 | 확인 필요 | 없음 | 텍스트 입력 |
| txtSaleSite | TextBox | "Sales Site" (layoutControlItem6) | 빈값 | 확인 필요 | 없음 | 텍스트 입력 |
| spdMain | FpSpread | 없음 | 빈 Grid | 해당없음 | 없음 | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 Validation Shipment Rsult | 해당없음 | 없음 | FlexGrid 컬럼 정의 |

- 빈칸 EmptySpaceItem 3건: emptySpaceItem1 128x25, emptySpaceItem2 385x25, emptySpaceItem3 10x29
- 빈값 초기값은 Designer 에 Text 설정 줄 없음 기준임

## 4. 그리드 명세
시트 Validation Shipment Rsult. 연결 규칙 META+코드연결. 구성 방식 HYBRID(메타 SetSheetHeaderColumn@InitSpread_2:203 + 하드코딩 InitSpread:220~241).

| 순서 | 컬럼 | 헤더(코드) | 메타 라벨 | 상위 헤더 | 타입 | 폭 | 정렬 | 출처 | 메타 표시 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---:|---|---|---|---|---|
| 1 | result_date | Result Date | Result Date | 2행 병합 | Date | 80 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 2 | result_type | Result Type | Result Type | 2행 병합 | Text | 90 | Left | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 3 | division_id | Division | Division | ERP_Shipment_Performance_Info | Text | 60 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 4 | shipment_no | Shipment No | Shipment No | ERP_Shipment_Performance_Info | Text | 100 | Left | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 5 | project_code | Project Code | Project Code | ERP_Shipment_Performance_Info | Text | 100 | Left | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 6 | item_id | Model | Model | ERP_Shipment_Performance_Info | Text | 100 | Left | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 7 | plant | Plant | Plant | ERP_Shipment_Performance_Info | Text | 80 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 8 | Trans_Mode | Trans Mode | Trans Mode | ERP_Shipment_Performance_Info | Text | 100 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 9 | operation_group | Operation Group | Operation Group | ERP_Shipment_Performance_Info | Text | 100 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 10 | delivery_qty | Delivery_Qty | Delivery Qty | ERP_Shipment_Performance_Info | Num | 100 | Right | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 11 | customer_code | Sold-To | Sold-To | ERP_Shipment_Performance_Info | Text | 100 | Left | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 12 | shipto_code | Ship-To | Ship-To | ERP_Shipment_Performance_Info | Text | 100 | Left | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 13 | incoterms | Incoterms | Incoterms | ERP_Shipment_Performance_Info | Text | 80 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 14 | from_scm_site_id | Plant Site | Plant Site | SCM Info | Text | 80 | Left | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 15 | to_scm_site_id | Sales Site | Sales Site | SCM Info | Text | 140 | Left | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 16 | bod_lead_time | BOD | BOD | SCM Info | Text | 80 | Right | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 17 | plant_issue_date | Plant Isuue Date | Ex-Factory Date | GTS Info | Date | 80 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 18 | pol_atd_date | POL Date | POL Date(Departure) | GTS Info | Date | 80 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 19 | pod_ata_date | POD Date | POD Date(Arrive) | GTS Info | Date | 80 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 20 | f_dest_ata_date | F.Dest Date | F.Dest Date | GTS Info | Date | 80 | Center | META+HARDCODED | 숨김 | 코드 bVisible true 로 표시 | 확인 필요 |
| 21 | pod_eta_date | POD Date (ETA) | POD Date (ETA) | GTS Info | Date | 80 | Center | META+HARDCODED | 숨김 | 코드 bVisible true 로 표시 | 확인 필요 |
| 22 | f_dest_eta_date | F.Dest Date (ETA) | F.Dest Date (ETA) | GTS Info | Date | 80 | Center | META+HARDCODED | 기본 | 14개 동일 표시 | 확인 필요 |
| 23 | f_dest_eta_date2 | 없음 | Incoterms       F.Dest Date(ETA) | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | META | 기본 | 메타 기준 14개 표시 | 확인 필요 |
| 24 | NICK_NAME | 없음 | Nick Name | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | META | 기본 | 메타 기준 14개 표시 | 확인 필요 |
| 25 | pod_atd_date | 없음 | POD Date (Departure) | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | META | 기본 | 메타 기준 14개 표시 | 확인 필요 |

- 순서 1~22 는 InitSpread 코드 추가 순서임. 23~25 위치는 메타 순서 확인 필요
- 하드코딩 22컬럼 Merge 값 FPMerge.Restricted, 세로 정렬 Center
- 헤더 2행. ColumnHeaderSpan 25건(InitSpread:244~271). 1차 분석서 23건 기재와 다름
- 상위 헤더 병합: ERP_Shipment_Performance_Info 11열(division_id ~ incoterms), SCM Info 3열(from_scm_site_id ~ bod_lead_time), GTS Info 6열(plant_issue_date ~ f_dest_eta_date). result_date, result_type 은 2행 세로 병합
- 헤더 행 높이: result_date, result_type 병합 20, 나머지 30
- 헤더 스타일 Parent ColumnHeaderDefaultEnhanced, 가로, 세로 정렬 General, NoteIndicatorColor Red (Designer.cs:590~593)
- AddSheet 인자 2, 1, 45 (CreateSpread:183) 의미 확인 필요
- 편집 가능 여부는 Fact Pack 에 Lock, ReadOnly 설정 없음. 확인 필요

## 5. 액션 명세
| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | Form_Load | InitControls 실행 | `biz:CommonData.CommonDataList` [code=LookupCommon] | 공통코드 적재. 대상 컨트롤 확인 필요 |
| this.Load | Form_Load | InitControls > GetDayRange | `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` | dCalendar 기간 기본값 |
| 필드 초기화 dtDivision | 없음 (진입점 미연결) | NowGroupID 기준 Division 조회 | `biz:CommonData.CommonDataList` [code=MyDivision] | 사용처 확인 필요 |
| btnProjectID Click | BtnProject_Click | 찾기 팝업 (종류 확인 필요) | 확인 필요 | txtProject.Text = sProjectCode (410줄) |
| btnItemId Click | BtnItemId_Click | 찾기 팝업 (종류 확인 필요) | 확인 필요 | txtItemId.Text = sItemId (393줄) |
| cboDivision SelectedIndexChanged | CboDivision_SelectedIndexChanged | 본문 미추출 | 확인 필요 | 확인 필요 |
| FindButton | Find_Data | GetCheckedListValue CODE 수집(301줄) 뒤 SP 호출(322줄) | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` (SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT`) | spdMain 시트 Validation Shipment Rsult 표시 |

## 6. 검증, 메시지
| 항목 | 내용 |
|---|---|
| Period 필수 | 라벨 "Period*" 기준 필수임. 검증 코드, 메시지 원문 미추출 |
| 기타 조건 필수 | 확인 필요 |
| 조회 0건 메시지 | 원문 미추출 |
| 오류 메시지 | 원문 미추출 |

## 7. 권한 (C/R/U/D)
| 항목 | 사실 |
|---|---|
| C, U, D | 저장, 삭제 엔드포인트 0건 |
| R | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 1건 |
| TB_FX_GroupMenuAuth | SCM0014 행 11건. 그룹별 값 미확인 |
| Division 권한 | MyDivision 분기가 NowGroupID, TB_FX_USERGROUPAUTHEXTENTION 사용 |

## 8. To-Be 전환 메모
| 번호 | AS-IS | TO-BE |
|---:|---|---|
| 1 | FarPoint spdMain, 헤더 2행 ColumnHeaderSpan 25건 | Wijmo FlexGrid 헤더 2행 병합. 상위 헤더 ERP_Shipment_Performance_Info 11열, SCM Info 3열, GTS Info 6열 동일 구성 |
| 2 | 메타 SetSheetHeaderColumn + 하드코딩 22컬럼 혼합 | 메타 SCM_MST_SHEET_COLUMNS 25행 기준 컬럼 정의. 라벨 차이 6건, 메타 전용 3건, 메타 숨김 2건 처리 결정 필요 |
| 3 | SP 내부 STRING_SPLIT (MSSQL) | Oracle 19c 문자열 분할 구문으로 변환. MSSQL 키워드 잔존 금지 |
| 4 | dbo 스키마 테이블, UP_FX_GetCommonDataList | Oracle 스키마 객체, TO-BE 공통코드 조회로 대체. 대상 객체명 확인 필요 |
| 5 | FN_MULTY_TIME, FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP | Oracle 함수 이관 여부 확인 필요 |
| 6 | UsrMultiLineEditor 여러 줄 입력 | 여러 값 입력 컴포넌트. 구분자 규칙 AS-IS 동일하게 맞춤 |
| 7 | usrConditionPanel1 HidePanel | 조회조건 접기 기능 유지 |
| 8 | 헤더 라벨 오탈자 "Plant Isuue Date", 시트명 "Validation Shipment Rsult" | AS-IS 원문 유지 여부 결정 필요 |

## 9. 미확정
| 번호 | 항목 |
|---:|---|
| 1 | InitSpread, InitSpread_2 중 화면 표시 메서드 |
| 2 | 메타 라벨과 코드 라벨이 다른 6건(delivery_qty, plant_issue_date, pol_atd_date, pod_ata_date, f_dest_ata_date, pod_eta_date) 최종 헤더 |
| 3 | 메타 전용 컬럼 f_dest_eta_date2, NICK_NAME, pod_atd_date 표시 여부와 위치 |
| 4 | 조회조건 줄 안 컨트롤 순서 (Location 미추출) |
| 5 | usrLayoutControl1, layoutControlGroup1 부모와 표시 여부 |
| 6 | cboDivision, cboResultType 데이터 출처와 다중 선택 여부 |
| 7 | CboDivision_SelectedIndexChanged 동작 |
| 8 | BtnProject_Click, BtnItemId_Click 팝업 종류 |
| 9 | 컬럼 편집 가능 여부 |
| 10 | 메뉴 위치 |
