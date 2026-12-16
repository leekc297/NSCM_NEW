=== FILE: analysis.md ===
# SCM0014 Validation Shipment Result AS-IS 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCM0014 |
| 화면명 | Validation Shipment Result (Designer.cs:624 `this.Text`) |
| 도메인 | SCM (프로젝트 GSCM.SCM.Validation.UIL) |
| 클래스 | SCM0014_ValidationShipmentResult |
| current/only 파일 | 2건 |
| shared 파일 | 없음 |
| legacy 사본 | 없음 |

| 구분 | 파일 | 줄수 |
|---|---|---:|
| only | 06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs | 420 |
| only | 06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs | 687 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load > InitControls | 155 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | UP_FX_GetCommonDataList 코드분기 |
| event:this.Load | Form_Load > InitControls > GetDayRange | 165 | `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` | MATCH | [statement] foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql |
| button:FindButton | FindButton > Find_Data | 322 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` | MATCH | SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT |
| 진입점 미연결 | <field:dtDivision> | 38 | `biz:CommonData.CommonDataList` [code=MyDivision] | BIZ_MATCH | UP_FX_GetCommonDataList 코드분기 |

- 저장, 삭제 엔드포인트 없음. 조회 전용 화면임
- dtDivision 필드 초기화식(38줄)은 정적 분석에서 진입점과 연결되지 않음. 필드 초기화 시점 호출로 추정되나 실행 순서 확인 필요

## 3. 엔드포인트 전체
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` [code=MyDivision] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION |
| `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` | MATCH | 1 | [statement] SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql | FN_MULTY_TIME |
| `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` | MATCH | 1 | SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT | FN_GET_SHIPMENT_NO_DISPLAY, SCM_MST_ITEM_SN, FN_GET_ITEM_OPERATION_GROUP, SCM_DNM_INTRANSIT_C, SCP_MST_BOD_N_V, STRING_SPLIT |

- MyDivision 분기는 `UserInfoContext.Current.NowGroupID` 를 읽음 (38줄)
- 주석 처리됨 호출 0건

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 등록 위치 | 확인된 동작 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:123 | InitControls 호출, 공통코드와 기간 기본값 조회 |
| this.btnProjectID | Click | `BtnProject_Click` | InitEvent:137 | 410줄 txtProject.Text = sProjectCode |
| this.btnItemId | Click | `BtnItemId_Click` | InitEvent:138 | 393줄 txtItemId.Text = sItemId |
| this.cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:139 | 본문 동작 확인 필요 |

- FindButton 은 프레임워크 공통 버튼이며 Find_Data 로 연결됨
- Find_Data:301, SetChangedControl:174 에서 CString.GetCheckedListValue 호출, CODE 컬럼 읽음

## 5. Grid 구성 방식
구성 방식: `HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)`

| 구분 | 위치 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:183 | AddSheet "Validation Shipment Rsult", 인자 2, 1, 45 |
| 시트 전환 | CreateSpread:184~185 | GetSheetInfo(spdMain.Name, 0), ChangeSheet |
| 메타 컬럼 생성 | InitSpread_2:202~203 | InitSheet, SetSheetHeaderColumn(siMain, 2) |
| 하드코딩 컬럼 | InitSpread:216~241 | InitSheet 뒤 Add*Column 22건 |
| 헤더 병합 | InitSpread:244~271 | ColumnHeaderSpan 23건 |
| 헤더 스타일 | Designer.cs:590~593 | ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red |

- 메타 SCM_MST_SHEET_COLUMNS 25행 (기본 23, 숨김 2)
- 코드 추가 22컬럼. 메타에만 있는 컬럼 3건 (f_dest_eta_date2, NICK_NAME, pod_atd_date)
- 최종 표시 25컬럼
- InitSpread 와 InitSpread_2 중 실제 호출 경로 확인 필요

### division별 차이
| division | 메타 필수+기본/선택 | 최종 표시 |
|---|---|---:|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) | 23/0 | 25 |

- 14개 division 컬럼 구성 차이 없음
- 코드 분기 조건 0건

### 메타와 코드 라벨 차이
| 컬럼 | 메타 라벨 | 코드 라벨 |
|---|---|---|
| delivery_qty | Delivery Qty | Delivery_Qty |
| plant_issue_date | Ex-Factory Date | Plant Isuue Date |
| pol_atd_date | POL Date(Departure) | POL Date |
| pod_ata_date | POD Date(Arrive) | POD Date |
| f_dest_ata_date | F.Dest Date (메타 숨김) | F.Dest Date (코드 표시) |
| pod_eta_date | POD Date (ETA) (메타 숨김) | POD Date (ETA) (코드 표시) |

## 6. 확인 필요
| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | InitSpread, InitSpread_2 중 화면 표시에 쓰이는 메서드 | 두 메서드 호출 경로가 flow.csv 에 없음 |
| 2 | 메타 라벨과 코드 라벨 중 최종 헤더 | 5절 라벨 차이 6건 |
| 3 | 메타 전용 컬럼 f_dest_eta_date2, NICK_NAME, pod_atd_date 표시 여부 | SP 결과 컬럼 매칭 미실행 |
| 4 | CboDivision_SelectedIndexChanged 본문 동작 | Fact Pack 에 본문 없음 |
| 5 | BtnProject_Click, BtnItemId_Click 이 여는 팝업과 조회 SP | 결과 대입 줄만 추출됨 |
| 6 | dtDivision(MyDivision) 호출 시점과 사용처 | 진입점 미연결 |
| 7 | Find_Data 가 SP 에 넘기는 파라미터 목록 | Fact Pack 에 파라미터 없음 |
| 8 | cboResultType 콤보 데이터 출처 | LookupCommon 연결 여부 미확인 |

=== FILE: source_links.md ===
# SCM0014 소스 위치

기준 폴더: AS-IS GSCM `06.UIL\GSCM.SCM.Validation.UIL\`

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L38) | <field:dtDivision> | 38 | biz:CommonData.CommonDataList [code=MyDivision], NowGroupID 읽음 |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L123) | .ctor | 123 | this.Load += Form_Load |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L137) | InitEvent | 137 | btnProjectID.Click += BtnProject_Click |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L138) | InitEvent | 138 | btnItemId.Click += BtnItemId_Click |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L139) | InitEvent | 139 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L155) | InitControls | 155 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L165) | GetDayRange | 165 | SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L174) | SetChangedControl | 174 | CString.GetCheckedListValue (CODE) |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L183) | CreateSpread | 183~185 | AddSheet "Validation Shipment Rsult", GetSheetInfo, ChangeSheet |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L202) | InitSpread_2 | 202~203 | InitSheet, SetSheetHeaderColumn(siMain, 2) |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L216) | InitSpread | 216 | InitSheet(SpdSheet.shtMain) |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L220) | InitSpread | 220~241 | Add*Column 22건 |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L244) | InitSpread | 244~271 | ColumnHeaderSpan 23건 |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L301) | Find_Data | 301 | CString.GetCheckedListValue (CODE) |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L322) | Find_Data | 322 | SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L393) | BtnItemId_Click | 393 | txtItemId.Text = sItemId |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L410) | BtnProject_Click | 410 | txtProject.Text = sProjectCode |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L33) | 필드 선언 | 33~60 | 컨트롤 28개 |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L106) | InitializeComponent | 106~111 | usrConditionPanel1 Dock Top, 976x70, HidePanel |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L429) | InitializeComponent | 429~559 | 조회조건 라벨 Text 7건 |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L568) | InitializeComponent | 568~573 | spdMain Dock Fill, 976x613 |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L590) | InitializeComponent | 590~593 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L624) | InitializeComponent | 624 | this.Text "Validation Shipment Result" |

엔드포인트 호출 지점 4건: 38, 155, 165, 322줄.

=== FILE: web_components.md ===
# SCM0014 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 기간 선택 (시작~종료), 필수 |
| cboDivision | UsrCombo | Division | 167x20 | 콤보 |
| cboResultType | UsrCombo | Result Type | 109x20 | 콤보 |
| txtProject | UsrMultiLineEditor | Project | 100x21 | 여러 줄 입력 |
| btnProjectID | UsrButton | 라벨 없음 | 39x25 | Project 찾기 버튼 |
| txtItemId | UsrMultiLineEditor | Model | 100x21 | 여러 줄 입력 |
| btnItemId | UsrButton | 라벨 없음 | 39x25 | Model 찾기 버튼 |
| txtPlantSite | TextBox | Plant Site | 112x25 | 텍스트 입력 |
| txtSaleSite | TextBox | Sales Site | 122x25 | 텍스트 입력 |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 없음 | 976x613 | Wijmo FlexGrid |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 976x70 | 조회조건 영역, HidePanel 유형 |

- 라벨 출처 LayoutControlItem: lblProject, lblModel, lblCombo, layoutControlItem1, layoutControlItem4, layoutControlItem5, layoutControlItem6
- layoutControlItem2, layoutControlItem3 은 Text 없음
- 빈칸 EmptySpaceItem 3건 (emptySpaceItem1 128x25, emptySpaceItem2 385x25, emptySpaceItem3 10x29)
- usrLayoutControl1 (657x184, Dock Fill) 부모 미확인. 화면 표시 여부 확인 필요

## 2. 화면 배치
- SplitContainer 없음. 분할 컨트롤 없음
- 상단 usrConditionPanel1 Dock Top 높이 70, 하단 spdMain Dock Fill 높이 613
- 상하 비율 70 : 613 (10.2% : 89.8%)
- 조회조건 2줄 배치 (LayoutControlItem 높이 29, 25 두 종류)

## 3. 시트 Validation Shipment Rsult
연결 규칙: META+코드연결. 14개 division 표시 컬럼 25건 동일.

| 순서 | 필드 | 코드 헤더 | 메타 라벨 | 메타 | 코드 | 형식 | 폭 | 정렬 | 상위 헤더 |
|---:|---|---|---|---|---|---|---:|---|---|
| 1 | result_date | Result Date | Result Date | 기본 | 추가 | Date | 80 | Center | 2행 병합 |
| 2 | result_type | Result Type | Result Type | 기본 | 추가 | Text | 90 | Left | 2행 병합 |
| 3 | division_id | Division | Division | 기본 | 추가 | Text | 60 | Center | ERP_Shipment_Performance_Info |
| 4 | shipment_no | Shipment No | Shipment No | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 5 | project_code | Project Code | Project Code | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 6 | item_id | Model | Model | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 7 | plant | Plant | Plant | 기본 | 추가 | Text | 80 | Center | ERP_Shipment_Performance_Info |
| 8 | Trans_Mode | Trans Mode | Trans Mode | 기본 | 추가 | Text | 100 | Center | ERP_Shipment_Performance_Info |
| 9 | operation_group | Operation Group | Operation Group | 기본 | 추가 | Text | 100 | Center | ERP_Shipment_Performance_Info |
| 10 | delivery_qty | Delivery_Qty | Delivery Qty | 기본 | 추가 | Num | 100 | Right | ERP_Shipment_Performance_Info |
| 11 | customer_code | Sold-To | Sold-To | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 12 | shipto_code | Ship-To | Ship-To | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 13 | incoterms | Incoterms | Incoterms | 기본 | 추가 | Text | 80 | Center | ERP_Shipment_Performance_Info |
| 14 | from_scm_site_id | Plant Site | Plant Site | 기본 | 추가 | Text | 80 | Left | SCM Info |
| 15 | to_scm_site_id | Sales Site | Sales Site | 기본 | 추가 | Text | 140 | Left | SCM Info |
| 16 | bod_lead_time | BOD | BOD | 기본 | 추가 | Text | 80 | Right | SCM Info |
| 17 | plant_issue_date | Plant Isuue Date | Ex-Factory Date | 기본 | 추가 | Date | 80 | Center | GTS Info |
| 18 | pol_atd_date | POL Date | POL Date(Departure) | 기본 | 추가 | Date | 80 | Center | GTS Info |
| 19 | pod_ata_date | POD Date | POD Date(Arrive) | 기본 | 추가 | Date | 80 | Center | GTS Info |
| 20 | f_dest_ata_date | F.Dest Date | F.Dest Date | 숨김 | 추가 | Date | 80 | Center | GTS Info |
| 21 | pod_eta_date | POD Date (ETA) | POD Date (ETA) | 숨김 | 추가 | Date | 80 | Center | GTS Info |
| 22 | f_dest_eta_date | F.Dest Date (ETA) | F.Dest Date (ETA) | 기본 | 추가 | Date | 80 | Center | GTS Info |
| 23 | f_dest_eta_date2 | 없음 | Incoterms       F.Dest Date(ETA) | 기본 | 없음 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 |
| 24 | NICK_NAME | 없음 | Nick Name | 기본 | 없음 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 |
| 25 | pod_atd_date | 없음 | POD Date (Departure) | 기본 | 없음 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 |

- 순서 1~22는 코드 추가 순서임. 23~25 위치는 메타 순서 확인 필요
- 코드 컬럼 22건 Merge 값 FPMerge.Restricted
- 헤더 행 2줄. 상위 헤더 병합 ERP_Shipment_Performance_Info 11열, SCM Info 3열, GTS Info 6열
- 헤더 스타일 ColumnHeaderDefaultEnhanced, NoteIndicatorColor Red (Designer.cs:590~593)
- 메타 숨김 2건(f_dest_ata_date, pod_eta_date)은 코드에서 bVisible true 로 추가함

## 4. 시트 연결 규칙
- 시트 1개. 마스터-디테일 연결 없음
- 셀 클릭, 더블클릭 이벤트 배선 없음

=== FILE: oracle_migration.md ===
# SCM0014 Oracle 전환 점검

## 1. 호출 SP 인벤토리
| FoxQuery 키 | 객체 | 유형 | 참조 객체 | 호출 위치 |
|---|---|---|---|---|
| SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT | SCM0014_GET_VALIDATION_SHIPMENT_RESULT | SP | FN_GET_SHIPMENT_NO_DISPLAY, SCM_MST_ITEM_SN, FN_GET_ITEM_OPERATION_GROUP, SCM_DNM_INTRANSIT_C, SCP_MST_BOD_N_V, STRING_SPLIT | Find_Data:322 |
| SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH | foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql | statement | FN_MULTY_TIME | GetDayRange:165 |
| biz:CommonData.CommonDataList | UP_FX_GetCommonDataList | 공통 SP | 2절 코드분기 | InitControls:155, dtDivision:38 |

### SCM0014_GET_VALIDATION_SHIPMENT_RESULT 참조 객체
| 객체 | 구분 |
|---|---|
| SCM_MST_ITEM_SN | 테이블 SELECT |
| SCM_DNM_INTRANSIT_C | 테이블 SELECT |
| SCP_MST_BOD_N_V | 뷰 SELECT (이름 기준, 객체 유형 확인 필요) |
| FN_GET_SHIPMENT_NO_DISPLAY | 함수 |
| FN_GET_ITEM_OPERATION_GROUP | 함수 |
| STRING_SPLIT | MSSQL 내장 함수 |

- EXEC 체인: SCM0014_GET_VALIDATION_SHIPMENT_RESULT 자기 자신 1건. 하위 SP 호출 없음

## 2. 공통코드 분기
| code | 테이블 | 호출 위치 |
|---|---|---|
| LookupCommon | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | InitControls:155 |
| MyDivision | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION | <field:dtDivision>:38, NowGroupID 사용 |

## 3. FoxQuery 미등록, 직접 호출 SP
- FoxQuery 미등록 0건
- 직접 호출 SP 0건
- 주석 처리됨 호출 0건

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | STRING_SPLIT | MSSQL 키워드 잔존 금지 대상임. Oracle 분리 함수 또는 REGEXP_SUBSTR + CONNECT BY 로 바꿈. 분리 대상 파라미터는 Project, Model 여러 줄 입력으로 추정되며 SP 원문 확인 필요 |
| 2 | FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP | Oracle 이관 여부 확인 필요 |
| 3 | FN_MULTY_TIME | 기간 기본값 statement 가 사용함. Oracle 이관 여부 확인 필요 |
| 4 | SCP_MST_BOD_N_V | SCP 도메인 객체를 SCM SP 가 참조함. TO-BE 스키마 위치 확인 필요 |
| 5 | 결과 컬럼 | 코드 필드 22건, 메타 25건. SP 결과셋 컬럼명 대조 미실행 |
| 6 | 컬럼명 대소문자 | Trans_Mode, NICK_NAME 혼용. Oracle 별칭 대문자 처리 시 FE 바인딩 키 확인 필요 |

## 5. 난이도 근거
- 조회 SP 1건, 저장 SP 0건
- MSSQL 전용 함수 1건 (STRING_SPLIT)
- 사용자 함수 3건 (FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP, FN_MULTY_TIME)
- 동적 SQL 여부 미확인

=== FILE: tobe_design.md ===
# SCM0014 TO-BE 설계 입력

## 1. 조회조건
| 순서 | 라벨 원문 | AS-IS 컨트롤 | TO-BE 입력 | 필수 | 기본값 |
|---:|---|---|---|---|---|
| 1 | Period* | dCalendar | 기간 (시작~종료) | Y | SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH 결과 |
| 2 | Division | cboDivision | 콤보 | 확인 필요 | 확인 필요 |
| 3 | Result Type | cboResultType | 콤보 | 확인 필요 | 확인 필요 |
| 4 | Project | txtProject + btnProjectID | 여러 줄 입력 + 찾기 팝업 | 확인 필요 | 없음 |
| 5 | Model | txtItemId + btnItemId | 여러 줄 입력 + 찾기 팝업 | 확인 필요 | 없음 |
| 6 | Plant Site | txtPlantSite | 텍스트 | 확인 필요 | 없음 |
| 7 | Sales Site | txtSaleSite | 텍스트 | 확인 필요 | 없음 |

- Period 필수 여부는 라벨 끝 `*` 기준임. 검증 메시지 원문 확인 필요
- 다중 선택 값은 GetCheckedListValue 로 CODE 값을 모아 넘김 (SetChangedControl:174, Find_Data:301)

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 핸들러 | AS-IS 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > InitControls | biz:CommonData.CommonDataList [LookupCommon] | 공통코드 조회 API |
| 화면 진입 | Form_Load > InitControls > GetDayRange | SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH | 기간 기본값 조회 API |
| Division 목록 | <field:dtDivision> | biz:CommonData.CommonDataList [MyDivision] | 사용자 권한 Division 조회 API |
| 조회 | FindButton > Find_Data | SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT | SCM0014 메인 조회 API |
| Project 찾기 | BtnProject_Click | 확인 필요 | Project 팝업 공통 컴포넌트 |
| Model 찾기 | BtnItemId_Click | 확인 필요 | Model 팝업 공통 컴포넌트 |
| Division 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 확인 필요 |

## 3. division별 Grid 변형
- 시트 Validation Shipment Rsult 1개
- 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 25건 동일
- division 분기 코드 0건. division별 컬럼 변형 없음
- 헤더 2줄 병합 구조는 web_components.md 3절 기준으로 구현함

## 4. 권한 (C/R/U/D)
| 항목 | 사실 |
|---|---|
| 저장, 삭제 엔드포인트 | 0건 |
| 조회 엔드포인트 | SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT 1건 |
| TB_FX_GroupMenuAuth | SCM0014 행 11건. 그룹별 C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| Division 권한 | MyDivision 분기가 TB_FX_USERGROUPAUTHEXTENTION, NowGroupID 사용 |

## 5. 미확정 사항
| 번호 | 항목 |
|---:|---|
| 1 | InitSpread, InitSpread_2 중 실제 Grid 생성 경로 |
| 2 | 메타 라벨과 코드 라벨이 다른 6건 중 최종 헤더 |
| 3 | 메타 전용 컬럼 f_dest_eta_date2, NICK_NAME, pod_atd_date 표시 여부와 위치 |
| 4 | Find_Data SP 파라미터 목록과 STRING_SPLIT 대상 파라미터 |
| 5 | Project, Model 팝업 종류와 조회 SP |
| 6 | CboDivision_SelectedIndexChanged 동작 |
| 7 | cboResultType 콤보 값 출처 |
| 8 | TB_FX_GroupMenuAuth 11건 권한 값 |
| 9 | TB_FX_SearchCondition 34건 저장 조회조건 이관 여부 |
