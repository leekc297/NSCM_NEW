=== FILE: business_analysis.md ===
# SCM0014 Validation Shipment Result 업무분석서

## 1. 업무 목적, 범위
| 항목 | 내용 |
|---|---|
| 화면ID | SCM0014 |
| 화면명 | Validation Shipment Result (Designer.cs:624 this.Text) |
| 클래스 | SCM0014_ValidationShipmentResult (프로젝트 GSCM.SCM.Validation.UIL) |
| 대상 파일 | SCM0014_ValidationShipmentResult.cs 420줄, SCM0014_ValidationShipmentResult.Designer.cs 687줄 |
| 업무 목적 | 기간, Division, Result Type, Project, Model, Plant Site, Sales Site 조건으로 출하 검증 결과를 조회함. 화면명 기준이며 업무 정의 원문은 확인 필요 |
| 범위 | 조회 엔드포인트 1건(`SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`). 저장, 삭제 엔드포인트 0건. 조회 전용 화면임 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오
| 번호 | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | Form_Load > InitControls 가 `biz:CommonData.CommonDataList` [code=LookupCommon] 호출(155줄). InitControls > GetDayRange 가 `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 호출(165줄) | 공통코드, 기간 기본값 조회함. 공통코드를 채우는 컨트롤과 dCalendar 반영 줄은 미추출 |
| S2 | Division 목록 적재 | 필드 dtDivision 초기화식(38줄)이 `biz:CommonData.CommonDataList` [code=MyDivision] 호출, UserInfoContext.Current.NowGroupID 읽음 | 사용자 그룹 권한 Division 목록 조회함. 호출 시점과 바인딩 컨트롤 확인 필요 |
| S3 | Project 찾기 버튼 클릭 | BtnProject_Click 실행 | 410줄 txtProject.Text = sProjectCode. 여는 팝업과 조회 SP 확인 필요 |
| S4 | Model 찾기 버튼 클릭 | BtnItemId_Click 실행 | 393줄 txtItemId.Text = sItemId. 여는 팝업과 조회 SP 확인 필요 |
| S5 | Division 변경 | CboDivision_SelectedIndexChanged 실행 | 본문 미추출, 확인 필요 |
| S6 | 조회 버튼 클릭 | FindButton > Find_Data. 301줄 CString.GetCheckedListValue 로 CODE 수집. 322줄 `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 호출 | SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 결과를 spdMain 시트 Validation Shipment Rsult 에 표시함. 바인딩 줄 미추출 |

## 3. 업무 흐름도
```
[화면 열기]
 1. this.Load > Form_Load (.ctor:123 등록)
 2. InitControls:155  biz:CommonData.CommonDataList [code=LookupCommon]  (UP_FX_GetCommonDataList)
 3. InitControls > GetDayRange:165  SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH
 4. CreateSpread:183~185  AddSheet "Validation Shipment Rsult" > GetSheetInfo > ChangeSheet  (Form_Load 연결 경로 미추출)
 5. 컬럼 생성  InitSpread:216~271 (하드코딩 22컬럼, 헤더 병합 25건) 또는 InitSpread_2:202~203 (메타 SetSheetHeaderColumn)  호출 경로 미추출
 6. 필드 dtDivision:38  biz:CommonData.CommonDataList [code=MyDivision]  (진입점 미연결)

[조건 입력]
 7. btnProjectID 클릭 > BtnProject_Click > txtProject 값 설정
 8. btnItemId 클릭 > BtnItemId_Click > txtItemId 값 설정
 9. cboDivision 변경 > CboDivision_SelectedIndexChanged (본문 미추출)

[조회]
10. FindButton > Find_Data
11. Find_Data:301  GetCheckedListValue (CODE)
12. Find_Data:322  SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT  (SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT)
13. spdMain 시트 Validation Shipment Rsult 표시
```

## 4. 업무 규칙
| 번호 | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R1 | Period 필수 입력임 | layoutControlItem4 Text "Period*" (Designer.cs:559) | 라벨 `*` 기준. 검증 코드, 메시지 원문 확인 필요 |
| R2 | 기간 기본값은 `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 결과임 | GetDayRange:165, REF FN_MULTY_TIME | 명칭은 전일, 1개월 전을 가리킴. SQL 본문 미확인 |
| R3 | 다중 선택 값은 CODE 컬럼으로 모아 넘김 | CString.GetCheckedListValue, SetChangedControl:174, Find_Data:301 | 대상 컨트롤 확인 필요 |
| R4 | SP 가 STRING_SPLIT 로 문자열 파라미터를 분할함 | `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 참조 객체 REF:STRING_SPLIT | 분할 대상 파라미터, 구분자 확인 필요 |
| R5 | Division 목록은 로그인 사용자 그룹(NowGroupID) 권한 범위임 | dtDivision:38, TB_FX_USERGROUPAUTHEXTENTION | 호출 시점 확인 필요 |
| R6 | Project, Model 은 여러 줄 입력임 | txtProject, txtItemId 타입 UsrMultiLineEditor | 값 구분 규칙 확인 필요 |
| R7 | SP 분기 조건 | SP 본문 Fact Pack 미포함 | 확인 필요 |
| R8 | 조회 결과 출처는 SCM_DNM_INTRANSIT_C, SCM_MST_ITEM_SN, SCP_MST_BOD_N_V 이고 FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP 함수를 씀 | endpoints.csv Find_Data:322 objects | 컬럼별 출처 확인 필요 |
| R9 | 버킷, 집계 규칙 | Fact Pack 에 없음 | 확인 필요 |

## 5. 데이터 흐름
| 엔드포인트 | 호출 위치 | SP / SQL | 읽기 객체 | 쓰기 객체 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | Form_Load > InitControls:155 | UP_FX_GetCommonDataList 코드분기 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `biz:CommonData.CommonDataList` [code=MyDivision] | <field:dtDivision>:38 | UP_FX_GetCommonDataList 코드분기 | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION | 없음 |
| `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` | Form_Load > InitControls > GetDayRange:165 | [statement] foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql | FN_MULTY_TIME | 없음 |
| `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` | FindButton > Find_Data:322 | SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` | SCM_MST_ITEM_SN, SCM_DNM_INTRANSIT_C, SCP_MST_BOD_N_V, FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP, STRING_SPLIT | 추출 0건 |

## 6. division, 권한별 변형
| 항목 | 사실 |
|---|---|
| Grid 컬럼 | division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 최종 표시 25컬럼 동일함 |
| 코드 division 분기 | 0건 |
| Division 목록 | MyDivision 분기가 NowGroupID, TB_FX_USERGROUPAUTHEXTENTION 기준으로 조회함 |
| 메뉴 권한 | TB_FX_GroupMenuAuth SCM0014 행 11건. 그룹별 C/R/U/D 값 미확인 |
| 메뉴, 프로그램 등록 | TB_FX_MenuItemInfo 1건, TB_FX_ProgramInfo 1건 |
| 저장 조회조건 | TB_FX_SearchCondition 34건, TB_FX_Favorite 45건 |

## 7. 외부 인터페이스
Fact Pack 에 외부 시스템 호출 없음. Grid 상위 헤더 ERP_Shipment_Performance_Info, GTS Info 데이터가 들어오는 인터페이스 테이블은 확인 필요.

## 8. 미확정, 확인 필요
| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 파라미터 목록, 분기 조건 | SP 본문 미포함 |
| 2 | STRING_SPLIT 분할 대상 파라미터와 구분자 | R4 |
| 3 | `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 반환 시작일, 종료일 | SQL 본문 미포함 |
| 4 | LookupCommon 결과를 채우는 컨트롤(cboResultType 여부) | 바인딩 줄 미추출 |
| 5 | dtDivision(MyDivision) 호출 시점과 cboDivision 연결 여부 | 진입점 미연결 |
| 6 | GetCheckedListValue 대상 컨트롤 | SetChangedControl:174, Find_Data:301 |
| 7 | CboDivision_SelectedIndexChanged 동작 | 본문 미추출 |
| 8 | BtnProject_Click, BtnItemId_Click 팝업과 조회 SP | 결과 대입 줄만 추출 |
| 9 | Period 필수 검증 메시지 원문 | R1 |
| 10 | TB_FX_GroupMenuAuth 11건 권한 값 | 6절 |
| 11 | TB_FX_SearchCondition 34건 이관 여부 | 6절 |
| 12 | SCM_ADM_LOOKUP_MASTER_DETAIL 1건, SCM_ADM_LOOKUP_MASTER_DETAIL_H 7건 용도 | 화면ID 값 포함 행 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCM0014 Validation Shipment Result 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCM0014-001 | 초기화 | SCM0014 조회 권한 사용자 로그인 | 메뉴에서 SCM0014 열기 | 없음 | 공통코드 조회 1회 호출됨. 응답 오류 없음 | Form_Load, InitControls:155, `biz:CommonData.CommonDataList` [code=LookupCommon], UP_FX_GetCommonDataList |
| TC-SCM0014-002 | 초기화 | TC-001 과 같음 | 화면 열기 뒤 dCalendar 값 확인 | 없음 | dCalendar 시작일, 종료일이 `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 결과와 일치함 | Form_Load, GetDayRange:165, `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` |
| TC-SCM0014-003 | 초기화 | 기간 기본값 조회가 오류를 반환하도록 설정 | 화면 열기 | 없음 | 오류 표시, 화면 진입 유지. 메시지 원문 확인 필요 | Form_Load, `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` |
| TC-SCM0014-004 | division | 사용자 그룹(NowGroupID)에 TB_FX_USERGROUPAUTHEXTENTION Division 권한 등록 | 화면 열기 뒤 cboDivision 목록 확인 | 없음 | 권한 Division 만 조회됨. cboDivision 바인딩 여부 확인 필요 | <field:dtDivision>:38, `biz:CommonData.CommonDataList` [code=MyDivision], SCM_MST_DIVISION |
| TC-SCM0014-005 | 조회 | dCalendar 기본값 설정됨 | FindButton 클릭 | dCalendar 기본값, 나머지 조건 빈값 | spdMain 시트 Validation Shipment Rsult 에 SP 결과 행 표시됨 | Find_Data:322, `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` |
| TC-SCM0014-006 | 조회 | 조회 결과가 있는 Project 2건 준비 | txtProject 에 Project 2건을 줄 나눠 입력, FindButton 클릭 | Project 2건 | 결과 project_code 가 입력 2건 안에서만 나옴. 분할 파라미터 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, STRING_SPLIT |
| TC-SCM0014-007 | 조회 | cboDivision, cboResultType 에 값 2건 이상 선택 가능 | 값 2건 선택 뒤 FindButton 클릭 | Division 2건, Result Type 2건 | 선택 CODE 가 SP 파라미터로 전달됨. 결과 division_id, result_type 이 선택값 안에서만 나옴 | Find_Data:301 GetCheckedListValue, `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` |
| TC-SCM0014-008 | 조회 | txtPlantSite, txtSaleSite 값에 맞는 데이터 준비 | txtPlantSite, txtSaleSite 입력 뒤 FindButton 클릭 | Plant Site 1건, Sales Site 1건 | 결과 from_scm_site_id, to_scm_site_id 가 입력값과 일치함. 조건 비교 방식 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` |
| TC-SCM0014-009 | 조회 | 결과 0건이 되는 기간 준비 | dCalendar 에 데이터 없는 기간 입력, FindButton 클릭 | 데이터 없는 기간 | spdMain 0행, 헤더 2행 유지. 0건 메시지 원문 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, Validation Shipment Rsult |
| TC-SCM0014-010 | 조회 | SP 오류를 반환하도록 설정 | FindButton 클릭 | 정상 조건 | 오류 표시, 기존 Grid 값 처리 방식 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` |
| TC-SCM0014-011 | 조회 | 화면 열기 완료 | dCalendar 값 지우고 FindButton 클릭 | Period 빈값 | 조회 중단, 필수 입력 메시지 표시. 메시지 원문 확인 필요 | Find_Data, layoutControlItem4 "Period*" |
| TC-SCM0014-012 | 이벤트 | 화면 열기 완료 | btnProjectID 클릭, 팝업에서 Project 선택 | Project 1건 | txtProject 에 선택 Project 코드 표시됨 | BtnProject_Click (InitEvent:137, 410줄) |
| TC-SCM0014-013 | 이벤트 | 화면 열기 완료 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택 Model 표시됨 | BtnItemId_Click (InitEvent:138, 393줄) |
| TC-SCM0014-014 | 이벤트 | 화면 열기 완료 | cboDivision 선택값 변경 | Division 1건 변경 | 동작 확인 필요 (핸들러 본문 미추출) | CboDivision_SelectedIndexChanged (InitEvent:139) |
| TC-SCM0014-015 | 그리드 | TC-005 결과 있음 | spdMain 헤더 확인 | 없음 | 헤더 2행. 상위 헤더 ERP_Shipment_Performance_Info 11열, SCM Info 3열, GTS Info 6열. result_date, result_type 세로 병합 | Validation Shipment Rsult, InitSpread:244~271 |
| TC-SCM0014-016 | 그리드 | TC-005 결과 있음 | spdMain_Sheet1 컬럼 22건 표시, 폭, 정렬 확인 | 없음 | 4절 순서 1~22 헤더, 폭, 정렬 일치. delivery_qty 숫자 Right, 날짜 7컬럼 Center | Validation Shipment Rsult, InitSpread:220~241 |
| TC-SCM0014-017 | 그리드 | TC-005 결과 있음 | 메타 숨김 컬럼 f_dest_ata_date, pod_eta_date 표시 확인 | 없음 | 2컬럼 표시됨 (코드 bVisible true) | Validation Shipment Rsult, SCM_MST_SHEET_COLUMNS |
| TC-SCM0014-018 | 그리드 | TC-005 결과 있음 | 메타 전용 컬럼 f_dest_eta_date2, NICK_NAME, pod_atd_date 표시 확인 | 없음 | 표시 여부와 위치 확인 필요. 결정 결과와 일치함 | Validation Shipment Rsult, SetSheetHeaderColumn@InitSpread_2:203 |
| TC-SCM0014-019 | 그리드 | TC-005 결과 있음 | 라벨 차이 6컬럼 헤더 확인 | 없음 | delivery_qty, plant_issue_date, pol_atd_date, pod_ata_date, f_dest_ata_date, pod_eta_date 헤더가 결정 라벨과 일치함. 최종 라벨 확인 필요 | Validation Shipment Rsult, InitSpread:229~240 |
| TC-SCM0014-020 | division | Division 권한 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 사용자 | Division 마다 cboDivision 선택, FindButton 클릭, 컬럼 수 확인 | Division 14개 | 14개 표시 컬럼 25건 동일함 | Validation Shipment Rsult, grid_effective.csv, CboDivision_SelectedIndexChanged |
| TC-SCM0014-021 | 권한 | TB_FX_GroupMenuAuth SCM0014 행 그룹 사용자 | 화면 열기, FindButton 클릭 | 정상 조건 | 조회 실행됨. 저장, 삭제 버튼 동작 0건. 그룹별 권한 값 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, TB_FX_GroupMenuAuth 11건 |

- 주석 처리 호출 0건. 해당 테스트 케이스 없음
