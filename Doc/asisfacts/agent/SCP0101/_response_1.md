=== FILE: analysis.md ===
# SCP0101 Inventory Trend AS-IS 분석서

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCP0101 |
| 클래스 | SCP0101_InventoryTrend |
| 도메인 | SCP, Report 폴더 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.csproj |
| Form Text | "SCP0101_InventoryTrend" (designer.cs:568) |
| 화면 유형 | 조회 전용임. 저장 엔드포인트 0건 |
| Grid | spdMain 1개, 시트 Inventory Trend 1개 |
| 엔드포인트 | 3건, 3건 MATCH |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성
| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs | 1023 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs | 622 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | - |
| legacy | 없음 | - |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 호출 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load → InitControls → GetMonthRange | 634 | `SCP.SCP0084_GET_MONTH_RANGE` | MATCH | SCP0084_GET_MONTH_RANGE |
| button:FindButton | FindButton → Find_Data | 301 | `SCP.SCP0101_GET_INVENTORY_TREND` | MATCH | SCP0101_GET_INVENTORY_TREND |
| button:ExcelButton | ExcelButton → ExportExcelData → SCM_SYS_LOG_BATCH | 659 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | PR_SCM_SYS_LOG_BATCH |

- GetMonthRange 결과를 SetMonthRange 가 읽음. MAX_YYYYMM(645, 647줄), MIN_YYYYMM(646줄) 사용함
- Find_Data 287, 288줄에서 GetCheckedListValue 2회 호출함. CODE 값을 읽음. 대상 컨트롤 2개는 확인 필요
- SetChangedControl 163줄에서 GetCheckedListValue 1회 호출함

## 3. 엔드포인트 전체
| 엔드포인트 | 상태 | 호출 수 | SP | 참조 물리 객체 | 임시 테이블 |
|---|---|---:|---|---|---:|
| `SCP.SCP0101_GET_INVENTORY_TREND` | MATCH | 1 | SCP0101_GET_INVENTORY_TREND | SELECT: SCP_ANL_LONG_TERM_STOCK, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, W_PLANT, W_EXTRA_SPEC, SCM_MST_ITEM_CLASS_M, W_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_MONTH_END_STOCK_R / INSERT: SCM_SYS_LOG_BATCH / EXEC: PR_SCM_SYS_LOG_BATCH / REF: STRING_SPLIT | 14 |
| `SCP.SCP0084_GET_MONTH_RANGE` | MATCH | 1 | SCP0084_GET_MONTH_RANGE | SELECT: SCP_ANL_LONG_TERM_STOCK | 0 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | PR_SCM_SYS_LOG_BATCH | INSERT: SCM_SYS_LOG_BATCH | 0 |

- SCP0101_GET_INVENTORY_TREND 임시 테이블 14개 목록은 oracle_migration.md 2장에 적음
- W_PLANT, W_EXTRA_SPEC, W_SI 는 # 접두어 없이 SELECT 대상으로 추출됨. 물리 테이블인지 WITH 절 이름인지 확인 필요

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 등록 위치 | Fact Pack 에 있는 동작 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:125 | InitControls → GetMonthRange 호출 |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:204 | 본문 확인 필요 |
| this.btnColumn | Click | `BtnColumn_Click` | InitEvent:205 | 본문 확인 필요 |
| this.btnItem_Id | Click | `BtnItem_Id_Click` | InitEvent:206 | 987줄에서 txtItem_Id.Text = sItemId 설정. sItemId 출처 확인 필요 |
| monthPicker | ValueChanged | `MonthPicker_ValueChanged` | InitEvent:207 | 본문 확인 필요 |
| chkDetail | CheckedChanged | `ChkDetail_CheckedChanged` | InitEvent:208 | SetLayout 이 chkDetail.Checked 값으로 컬럼 22개 표시 여부를 정함. 핸들러 안 SetLayout 호출 여부 확인 필요 |

- chkDetail 은 designer.cs:366 에서 Visible = false 임

## 5. Grid 구성 방식
구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:170 | AddSheet(spdMain, Inventory Trend, Inventory Trend, 2, 1, 30). 인자 2, 1, 30 의미 확인 필요 |
| 시트 정보 | CreateSpread:171, 173 | GetSheetInfo, ChangeSheet |
| 활성 시트 | InitSpread:182, 183 | ChangeSheet(0), ChangeActiveSheet(Inventory Trend) |
| 메타 컬럼 생성 | SetSpreadInit:190 | SpreadInfo.SetSheetHeaderColumn(spdInfo, 2). 컬럼 헤더 2행 |
| 헤더 라벨 변경 | SetSpreadHeader:365~394 | 월 라벨, 색상, 글꼴 변경 |
| 표시 여부 변경 | SetLayout:425~448 | chkDetail.Checked 값으로 22개 컬럼 표시 전환 |
| 엑셀 출력 | ExportExcelData:800~858 | 새 시트에 셀 Text 복사, Formula 비움, 헤더 스타일 지정 |
| Footer 복사 | SetColumnFooterData:946 | ColumnFooter 0행 Text 를 셀로 복사 |

### 5-1. 메타 기준
- SCM_MST_SHEET_COLUMNS 47행 (PROGRAM_ID SCP0101, 시트 Inventory Trend)
- 표시 41개, 숨김 6개 (AMOUNT_KRW, AMOUNT_XLS, CHK_QTY, LONG_TERM_STOCK_AMOUNT_XLS, UNIT_PRICE_KRW_XLS, UNIT_PRICE_XLS)
- 메타 표시 41개 중 필수 20개, 기본 21개. 선택 0개

### 5-2. 코드 변경
| 줄 | 컬럼 | 변경 |
|---:|---|---|
| 365, 368, 371, 374, 377 | QTY_MONTH1~5 | 헤더 1행 Text = month1~month5 |
| 380~382 | QTY_MONTH_FOCUS | 헤더 1행 Text = monthFocus, ForeColor = colorFocus, Font = fontFocus |
| 385, 386 | LONG_TERM_STOCK_AMOUNT | 헤더 0행 "Amount KRW", 1행 monthFocus |
| 394 | INV_STATUS_AVAILABLE, INV_STATUS_HOLDING, INV_STATUS_QT, INV_STATUS_BLOCKED | 헤더 0행 string.Format("{0} {1}", monthFocus, "Inventory Status") |
| 425~448 | 22개 | VisibleColumns(인덱스, chkDetail.Checked) |

- SetLayout 439줄은 INV_STATUS_HOLD 를 찾음. 메타 컬럼명은 INV_STATUS_HOLDING 임. GetColumnIndex("INV_STATUS_HOLD") 반환값 확인 필요

### 5-3. 최종 Grid 와 division별 차이
| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Inventory Trend | META+코드연결 | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) |

- 42 = 메타 표시 41 + 코드 전용 INV_STATUS_HOLD 1
- ?22 = chkDetail 값에 따라 표시가 바뀌는 컬럼 수
- division 14개 컬럼 구성 차이 없음. 메타에 DIVISION_ID 별 행 없음
- 코드 분기에 division 비교 0건

## 6. 확인 필요 항목
| No | 항목 | 근거 |
|---:|---|---|
| 1 | CboDivision_SelectedIndexChanged, BtnColumn_Click, MonthPicker_ValueChanged, ChkDetail_CheckedChanged 본문 | Fact Pack 에 본문 없음 |
| 2 | Find_Data 287, 288줄 GetCheckedListValue 대상 컨트롤 | 호출 위치만 추출됨 |
| 3 | SCP0101_GET_INVENTORY_TREND 입력 파라미터 목록 | Fact Pack 에 없음 |
| 4 | month1~5, monthFocus 계산식과 monthPicker 연관 | SetSpreadHeader 변수만 추출됨 |
| 5 | INV_STATUS_HOLD 와 INV_STATUS_HOLDING 이름 차이 | SetLayout:439, 메타 |
| 6 | chkDetail Visible = false 상태에서 SetLayout 결과 | designer.cs:366 |
| 7 | _XLS 컬럼 4개와 AMOUNT_KRW 숨김 컬럼의 엑셀 출력 사용 여부 | 메타 숨김, ExportExcelData 는 Visible 컬럼 기준 분기 |
| 8 | ColumnFooter 내용(합계 여부, 대상 컬럼) | SetColumnFooterData:946 |
| 9 | EditButton:227 동작과 버튼 노출 여부 | GetSheetInfo 호출만 추출됨 |
| 10 | W_PLANT, W_EXTRA_SPEC, W_SI 객체 종류 | SP 참조 추출 결과 |
| 11 | TB_FX_GroupMenuAuth 4행 권한 값 | 행 수만 있음 |

=== FILE: source_links.md ===
# SCP0101 소스 링크

기준 폴더: AS-IS GSCM 소스 루트. 경로는 06.UIL 부터 적음.

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:301](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L301) | Find_Data | 301 | SCP.SCP0101_GET_INVENTORY_TREND 호출 |
| [SCP0101_InventoryTrend.cs:634](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L634) | GetMonthRange | 634 | SCP.SCP0084_GET_MONTH_RANGE 호출 |
| [SCP0101_InventoryTrend.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L659) | SCM_SYS_LOG_BATCH | 659 | SCP.PR_SCM_SYS_LOG_BATCH 호출 |

## 2. 이벤트 등록
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:125](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L125) | .ctor | 125 | this.Load += Form_Load |
| [SCP0101_InventoryTrend.cs:204](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L204) | InitEvent | 204 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0101_InventoryTrend.cs:205](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L205) | InitEvent | 205 | this.btnColumn.Click += BtnColumn_Click |
| [SCP0101_InventoryTrend.cs:206](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L206) | InitEvent | 206 | this.btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0101_InventoryTrend.cs:207](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L207) | InitEvent | 207 | monthPicker.ValueChanged += MonthPicker_ValueChanged |
| [SCP0101_InventoryTrend.cs:208](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L208) | InitEvent | 208 | chkDetail.CheckedChanged += ChkDetail_CheckedChanged |

## 3. 메타, 데이터 컬럼 읽기
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:163](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L163) | SetChangedControl | 163 | GetCheckedListValue (CODE) |
| [SCP0101_InventoryTrend.cs:287](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L287) | Find_Data | 287 | GetCheckedListValue (CODE) |
| [SCP0101_InventoryTrend.cs:288](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L288) | Find_Data | 288 | GetCheckedListValue (CODE) |
| [SCP0101_InventoryTrend.cs:645](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L645) | SetMonthRange | 645 | dtMonthRange.Rows[0]["MAX_YYYYMM"] |
| [SCP0101_InventoryTrend.cs:646](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L646) | SetMonthRange | 646 | dtMonthRange.Rows[0]["MIN_YYYYMM"] |
| [SCP0101_InventoryTrend.cs:647](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L647) | SetMonthRange | 647 | dtMonthRange.Rows[0]["MAX_YYYYMM"] |

## 4. Grid 생성, 변경
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:170](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L170) | CreateSpread | 170 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 2, 1, 30) |
| [SCP0101_InventoryTrend.cs:171](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L171) | CreateSpread | 171 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0101_InventoryTrend.cs:173](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L173) | CreateSpread | 173 | ChangeSheet |
| [SCP0101_InventoryTrend.cs:182](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L182) | InitSpread | 182 | ChangeSheet(0) |
| [SCP0101_InventoryTrend.cs:183](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L183) | InitSpread | 183 | ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0101_InventoryTrend.cs:190](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L190) | SetSpreadInit | 190 | SetSheetHeaderColumn(spdInfo, 2) |
| [SCP0101_InventoryTrend.cs:227](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L227) | EditButton | 227 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0101_InventoryTrend.cs:365](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L365) | SetSpreadHeader | 365~377 | QTY_MONTH1~5 헤더 1행 Text = month1~month5 |
| [SCP0101_InventoryTrend.cs:380](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L380) | SetSpreadHeader | 380~382 | QTY_MONTH_FOCUS Text, ForeColor, Font |
| [SCP0101_InventoryTrend.cs:385](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L385) | SetSpreadHeader | 385, 386 | LONG_TERM_STOCK_AMOUNT 헤더 "Amount KRW", monthFocus |
| [SCP0101_InventoryTrend.cs:394](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L394) | SetSpreadHeader | 394 | INV_STATUS_* 헤더 0행 "{monthFocus} Inventory Status" |
| [SCP0101_InventoryTrend.cs:425](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L425) | SetLayout | 425~448 | VisibleColumns 22건, chkDetail.Checked 기준 |
| [SCP0101_InventoryTrend.cs:439](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L439) | SetLayout | 439 | INV_STATUS_HOLD 참조 (메타명 INV_STATUS_HOLDING) |

## 5. 엑셀 출력, 기타
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:800](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L800) | ExportExcelData | 800, 810 | newSheet.Cells Text = sText |
| [SCP0101_InventoryTrend.cs:816](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L816) | ExportExcelData | 816 | Formula 있는 컬럼 Formula 비움 |
| [SCP0101_InventoryTrend.cs:858](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L858) | ExportExcelData | 858 | DefaultStyle = siNewColHeader |
| [SCP0101_InventoryTrend.cs:946](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L946) | SetColumnFooterData | 946 | ColumnFooter.Cells[0, col].Text 를 셀로 복사 |
| [SCP0101_InventoryTrend.cs:987](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L987) | BtnItem_Id_Click | 987 | txtItem_Id.Text = sItemId |

## 6. designer.cs
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.designer.cs:33](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L33) | 필드 선언 | 33~54 | 컨트롤 22개 |
| [SCP0101_InventoryTrend.designer.cs:78](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L78) | InitializeComponent | 78~83 | usrConditionPanel1 Dock Top, 1525x64, HidePanel |
| [SCP0101_InventoryTrend.designer.cs:364](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L364) | InitializeComponent | 364, 366 | chkDetail Text "Detail", Visible false |
| [SCP0101_InventoryTrend.designer.cs:397](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L397) | InitializeComponent | 397, 412, 425, 461 | 라벨 "Division", "Month", "Plant", "Material" |
| [SCP0101_InventoryTrend.designer.cs:503](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L503) | InitializeComponent | 503, 508 | spdMain Dock Fill, 1525x527 |
| [SCP0101_InventoryTrend.designer.cs:525](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L525) | InitializeComponent | 525~528 | 컬럼 헤더 스타일 General 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

=== FILE: web_components.md ===
# SCP0101 Web 컴포넌트 매핑

## 1. 컨트롤 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | - | 1525x64, Dock Top, HidePanel | 조회조건 패널 (접기 가능) |
| monthPicker | UsrMonthPicker | "Month" (layoutControlItem1) | 111x21 | 월 선택 InputDate (selectionMode Month) |
| cboDivision | UsrCheckedList2 | "Division" (layoutDivision1) | 165x21 | 다중 선택 MultiSelect |
| clbPlant | UsrCheckedList2 | "Plant" (layoutPlant1) | 167x21 | 다중 선택 MultiSelect |
| btnColumn | UsrButton | Text 확인 필요 | 30x25 | 아이콘 버튼. 동작 확인 필요 |
| txtItem_Id | UsrMultiLineEditor | "Material" (lblItemId) | 166x21 | 여러 줄 입력 |
| btnItem_Id | UsrButton | Text 확인 필요 | 39x25 | txtItem_Id 값 입력 버튼 (987줄) |
| chkDetail | UsrCheckBox | "Detail" | 85x25, Visible false | Checkbox. 숨김 유지 여부 확인 필요 |
| spdMain / spdMain_Sheet | FpSpread / SheetView | - | 1525x527, Dock Fill | Wijmo FlexGrid 1개 |

- usrLayoutControl2, layoutControlGroup2, LayoutControlItem 7개, EmptySpaceItem 3개는 배치용임
- layoutBtnColumn, layoutControlItem4, layoutDetail 의 Text 는 props.csv 에 없음

## 2. 화면 배치
- SplitContainer 없음. 상하 배치임
- 조건 영역 높이 64, Grid 높이 527 (designer 기준). 비율 64:527, 약 11:89
- 조건 영역 LayoutControlItem 7개와 emptySpaceItem2 너비 합 1505. emptySpaceItem1 너비 1505와 같아서 높이 29 한 줄 배치임

| 항목 | 컨트롤 | 너비 |
|---|---|---:|
| layoutControlItem1 | monthPicker | 153 |
| layoutDivision1 | cboDivision | 213 |
| layoutPlant1 | clbPlant | 203 |
| layoutBtnColumn | btnColumn | 34 |
| lblItemId | txtItem_Id | 216 |
| layoutControlItem4 | btnItem_Id | 43 |
| layoutDetail | chkDetail | 89 |
| emptySpaceItem2 | - | 554 |

- 좌우 순서는 Fact Pack 에 Location 값이 없어서 확인 필요
- emptySpaceItem1 1505x15, emptySpaceItem6 90x10 위치 확인 필요

## 3. 시트별 Grid 컬럼: Inventory Trend
- 메타 SCM_MST_SHEET_COLUMNS 47행, 코드 전용 1개, 합계 48행
- 헤더 2행 (SetSheetHeaderColumn 인자 2)
- division 14개 (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음. 42 (?22)

### 3-1. 항상 표시 (메타 필수, 코드 변경 없음) 20개
| 컬럼 | 라벨 | 코드 헤더 변경 |
|---|---|---|
| YYYYMM | CutOff YY.MM | 없음 |
| DIVISION_ID | DIV | 없음 |
| REPORT_TYPE | Report Type | 없음 |
| PLANT_ID | Plant | 없음 |
| PLANT_DESCRIPTION | Plant Site | 없음 |
| ITEM_ID | Material | 없음 |
| ITEM_TYPE | Item Type | 없음 |
| ITEM_UOM | Unit | 없음 |
| INVENTORY_TYPE | Inventory Type | 없음 |
| INVENTORY_TYPE_DESC | Inv.Type Description | 없음 |
| PROCESS_GROUP | Process Group | 없음 |
| QTY_MONTH1 | MONTH1 | 헤더 1행 month1 |
| QTY_MONTH2 | MONTH2 | 헤더 1행 month2 |
| QTY_MONTH3 | MONTH3 | 헤더 1행 month3 |
| QTY_MONTH4 | MONTH4 | 헤더 1행 month4 |
| QTY_MONTH5 | MONTH5 | 헤더 1행 month5 |
| QTY_MONTH_FOCUS | MONTH FOCUS | 헤더 1행 monthFocus, ForeColor colorFocus, Font fontFocus |
| LONG_TERM_STOCK_AMOUNT | Month Amount | 헤더 0행 "Amount KRW", 1행 monthFocus |
| INV_STATUS_AVAILABLE | Available | 헤더 0행 "{monthFocus} Inventory Status" |
| INV_STATUS_HOLDING | Holding | 헤더 0행 "{monthFocus} Inventory Status" |

- 표 순서는 Fact Pack 정렬 기준임. 메타 컬럼 순번 확인 필요

### 3-2. chkDetail 값으로 표시 전환 22개
| 컬럼 | 라벨 | 메타 구분 | SetLayout 줄 |
|---|---|---|---:|
| ITEM_NAME | Description | 기본 | 425 |
| PROCESS_DETAIL | Material Group | 기본 | 426 |
| GPLM_CELL_MODEL | GPLM Cell Model | 기본 | 427 |
| MDM_NICK_NAME | MDM Project Nick name | 기본 | 428 |
| SCP_EXTRA_SPEC | Extra Spec | 기본 | 429 |
| GPLM_CELL_CONVERSION_FACTOR | GPLM Cell Conversion factor | 기본 | 430 |
| LEVEL_1_NAME | MDM class_Lv1 | 기본 | 431 |
| LEVEL_2_NAME | MDM class_Lv2 | 기본 | 432 |
| LEVEL_3_NAME | MDM class_Lv3 | 기본 | 433 |
| LEVEL_4_NAME | MDM class_Lv4 | 기본 | 434 |
| VALUATION_CLASS | Valuation class | 기본 | 435 |
| UNIT_PRICE_KRW | Unit Price(KRW) | 기본 | 436 |
| INV_STATUS_QT | QT | 필수 | 438 |
| INV_STATUS_HOLD | 메타 없음 | 코드 전용 | 439 |
| INV_STATUS_BLOCKED | Blocked | 필수 | 440 |
| CURRENCY | Currency | 기본 | 442 |
| AMOUNT | Amount | 기본 | 443 |
| UNIT_PRICE | Unit Price | 기본 | 444 |
| EX_TO_BAMT | Exchange Rate | 기본 | 445 |
| CELL_TYPE_GR | Cell Type Gr | 기본 | 446 |
| CELL_GROUP | CELL GROUP | 기본 | 447 |
| PACK_GROUP | PACK GROUP | 기본 | 448 |

- INV_STATUS_QT, INV_STATUS_BLOCKED 는 헤더 0행 "{monthFocus} Inventory Status" 변경도 받음
- INV_STATUS_HOLD 는 메타 INV_STATUS_HOLDING 과 이름이 다름. 실제 대상 컬럼 확인 필요
- chkDetail 이 Visible false 라서 초기 Checked 값이 그대로 적용됨. 초기값 확인 필요

### 3-3. 메타 숨김 6개
| 컬럼 | 라벨 |
|---|---|
| AMOUNT_KRW | AMOUNT KRW |
| AMOUNT_XLS | Amount |
| CHK_QTY | CHK_QTY |
| LONG_TERM_STOCK_AMOUNT_XLS | Amount(KRW) |
| UNIT_PRICE_KRW_XLS | Unit Price(KRW) |
| UNIT_PRICE_XLS | Unit Price |

### 3-4. 헤더 스타일
- HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" (designer.cs:525~528)
- ColumnFooter 사용함 (SetColumnFooterData:946). Footer 대상 컬럼 확인 필요

## 4. 시트 연결 규칙
| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Inventory Trend | META+코드연결 | AddSheet(CreateSpread:170) → ChangeActiveSheet(InitSpread:183) → SetSheetHeaderColumn(SetSpreadInit:190) |

- 시트 1개. 시트 사이 연결 없음

=== FILE: oracle_migration.md ===
# SCP0101 Oracle 전환 분석

## 1. 호출 SP 인벤토리
| SP | 호출 위치 | 상태 | EXEC 체인 | 읽는 객체 | 쓰는 객체 |
|---|---|---|---|---|---|
| SCP0101_GET_INVENTORY_TREND | Find_Data:301 | MATCH | SCP0101_GET_INVENTORY_TREND → PR_SCM_SYS_LOG_BATCH | 물리 14개 (아래 표) | SCM_SYS_LOG_BATCH (PR_SCM_SYS_LOG_BATCH 경유), 임시 테이블 14개 |
| SCP0084_GET_MONTH_RANGE | GetMonthRange:634 | MATCH | 없음 | SCP_ANL_LONG_TERM_STOCK | 없음 |
| PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:659 | MATCH | 없음 | 없음 | SCM_SYS_LOG_BATCH |

- PR_SCM_SYS_LOG_BATCH 는 화면 엑셀 출력에서 직접 호출 1회, SCP0101_GET_INVENTORY_TREND 안에서 EXEC 1회 호출됨
- SCP0084_GET_MONTH_RANGE 는 SCP0084 화면 SP 이름을 씀. SCP0101 이 공유해서 호출함
- SCP0084_GET_MONTH_RANGE 결과 컬럼 MAX_YYYYMM, MIN_YYYYMM 을 화면이 읽음

### 1-1. SCP0101_GET_INVENTORY_TREND 물리 참조 객체 14개
| 객체 | 작업 |
|---|---|
| SCP_ANL_LONG_TERM_STOCK | SELECT |
| SCP_ANL_MONTH_END_STOCK_R | SELECT |
| SCP_MST_ITEM_CELL_CF | SELECT |
| SCP_MST_FINAL_ITEM | SELECT |
| SCM_MODEL_COMP_TEMP_SN | SELECT |
| SCM_ITEM_M_SN | SELECT |
| SCM_MST_ITEM_SN | SELECT |
| SCM_MST_ITEM_CLASS_SN | SELECT |
| SCM_MST_ITEM_CLASS_M | SELECT |
| SCM_PLANT_M_SN | SELECT |
| SCM_ADM_LOOKUP_MASTER_DETAIL | SELECT |
| W_PLANT | SELECT. 객체 종류 확인 필요 |
| W_EXTRA_SPEC | SELECT. 객체 종류 확인 필요 |
| W_SI | SELECT. 객체 종류 확인 필요 |

## 2. 임시 테이블 14개 (SCP0101_GET_INVENTORY_TREND)
| 임시 테이블 | 작업 |
|---|---|
| #TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS | INSERT, SELECT |
| #TMP_SCP_ANL_LONG_TERM_STOCK_MONTH | INSERT, SELECT |
| #TMP_SCP_ANL_LONG_TERM_STOCK | INSERT, SELECT |
| #TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM | INSERT, SELECT |
| #W_CELL_CF | INSERT, SELECT |
| #W_CELL_CF_BOM | INSERT, SELECT |
| #SCP_MST_FINAL_ITEM | INSERT, SELECT |
| #TMP_ITEM_CLASS | INSERT, SELECT |
| #TMP_LONG_TERM_STOCK_FINISH | INSERT, SELECT |
| #TMP_MONTH_END_STOCK | CREATE, INSERT, SELECT |
| #TMP_MONTH_END_STOCK_MONTH | INSERT, SELECT |
| #TMP_SCP_ANL_LONG_TERM_STOCK_JOIN | INSERT, SELECT |
| #TMP_MONTH_END_STOCK_JOIN | INSERT, SELECT |
| #TMP_MONTH_END_STOCK_FINISH | INSERT, SELECT |

- #TMP_MONTH_END_STOCK 1개만 CREATE 로 추출됨. 나머지 13개는 SELECT INTO 또는 INSERT 대상임. 생성 방식 확인 필요

## 3. 공통코드 분기
| code | 테이블 | 근거 |
|---|---|---|
| 확인 필요 | SCM_ADM_LOOKUP_MASTER_DETAIL | SCP0101_GET_INVENTORY_TREND SELECT 참조. 조회 코드값은 Fact Pack 에 없음 |

- 화면 코드에서 GetCheckedListValue 3회(163, 287, 288줄)가 CODE 컬럼을 읽음. 콤보 데이터 출처 SP, SQL 확인 필요

## 4. FoxQuery 미등록, 직접 호출 SP
- 미등록 0건. 3건 MATCH
- 직접 SQL 호출 0건
- 주석 처리된 호출 0건

## 5. Oracle 전환 확인 포인트
| No | 대상 | 사실 | 전환 항목 |
|---:|---|---|---|
| 1 | SCP0101_GET_INVENTORY_TREND | REF:STRING_SPLIT 추출 | MSSQL STRING_SPLIT 대체 필요. 분리 대상 파라미터 확인 필요 (Division, Plant, Material 후보, 미확인) |
| 2 | SCP0101_GET_INVENTORY_TREND | # 임시 테이블 14개 | GTT 또는 WITH 절로 바꿈. 세션 단위 데이터 정리 방식 결정 필요 |
| 3 | SCP0101_GET_INVENTORY_TREND | EXEC PR_SCM_SYS_LOG_BATCH | PKG 안 프로시저 호출로 바꿈. 파라미터 확인 필요 |
| 4 | SCP0101_GET_INVENTORY_TREND | _SN 접미어 객체 5개 (SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_SN, SCM_PLANT_M_SN) | TO-BE 스키마 존재 여부 확인 필요 |
| 5 | SCP0101_GET_INVENTORY_TREND | W_PLANT, W_EXTRA_SPEC, W_SI | 물리 객체면 TO-BE 존재 확인, WITH 절이면 변환 대상 |
| 6 | SCP0084_GET_MONTH_RANGE | SELECT 1개 객체 | 결과 컬럼 MAX_YYYYMM, MIN_YYYYMM 유지 |
| 7 | PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH 1개 | 공용 로그 프로시저. TO-BE 공용 객체 재사용 여부 확인 필요 |
| 8 | 결과 컬럼 | 화면 메타 47컬럼 + INV_STATUS_HOLD | SP 결과 컬럼명과 메타 COLUMN_NAME 대조 필요. SP 실행 결과 매칭 시트 0건 (grid 단계 미실행) |

## 6. 난이도 근거
| SP | 근거 |
|---|---|
| SCP0101_GET_INVENTORY_TREND | 물리 객체 14개 읽음, 임시 테이블 14개, STRING_SPLIT 1건, EXEC 1건 |
| SCP0084_GET_MONTH_RANGE | 물리 객체 1개 SELECT |
| PR_SCM_SYS_LOG_BATCH | 물리 객체 1개 INSERT |

- SP 본문 줄수, MSSQL 함수 건수(STRING_SPLIT 외)는 Fact Pack 에 없어서 확인 필요

=== FILE: tobe_design.md ===
# SCP0101 TO-BE 설계 기초

## 1. 조회조건
| 라벨 원문 | AS-IS 컨트롤 | 유형 | TO-BE 컴포넌트 | 초기값, 제약 |
|---|---|---|---|---|
| Month | monthPicker | UsrMonthPicker | 월 선택 | SCP0084_GET_MONTH_RANGE 결과 MAX_YYYYMM, MIN_YYYYMM 로 범위, 기본값 지정. 645~647줄. 값 배정 방식 확인 필요 |
| Division | cboDivision | UsrCheckedList2 | 다중 선택 | 콤보 데이터 출처 확인 필요 |
| Plant | clbPlant | UsrCheckedList2 | 다중 선택 | Division 변경 연동 여부 확인 필요 |
| Material | txtItem_Id | UsrMultiLineEditor | 여러 줄 입력 | btnItem_Id 로 값 입력 (987줄) |
| Detail | chkDetail | UsrCheckBox | Checkbox | AS-IS Visible false. 컬럼 22개 표시 전환 |

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 경로 | SP | API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load → InitControls → GetMonthRange | SCP0084_GET_MONTH_RANGE | 조회월 범위 조회 GET 1건 |
| 조회 | FindButton → Find_Data | SCP0101_GET_INVENTORY_TREND | 재고 추이 조회 1건 |
| 엑셀 | ExcelButton → ExportExcelData → SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 엑셀 출력 로그 기록 1건. 파일 생성은 FE Grid 출력 |
| Division 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 확인 필요 |
| Month 변경 | MonthPicker_ValueChanged | 확인 필요 | 확인 필요 |
| Detail 변경 | ChkDetail_CheckedChanged | 없음 | FE 컬럼 표시 전환 |
| btnColumn 클릭 | BtnColumn_Click | 확인 필요 | 확인 필요 |
| btnItem_Id 클릭 | BtnItem_Id_Click | 확인 필요 | Material 값 입력 팝업 후보, 미확인 |

- 저장, 삭제 API 0건

## 3. Grid 변형 요약
- 시트 Inventory Trend 1개, 헤더 2행
- division 14개 변형 없음. 42 (?22)
- 항상 표시 20개, Detail 전환 22개, 메타 숨김 6개
- 헤더 라벨 동적 변경: QTY_MONTH1~5, QTY_MONTH_FOCUS, LONG_TERM_STOCK_AMOUNT, INV_STATUS_AVAILABLE, INV_STATUS_HOLDING, INV_STATUS_QT, INV_STATUS_BLOCKED
- QTY_MONTH_FOCUS 헤더 글자색, 글꼴 강조함
- ColumnFooter 있음. 엑셀 출력 때 Footer Text 를 행으로 복사함
- 엑셀 출력 때 Formula 를 비우고 값만 남김

## 4. 권한 (C/R/U/D) 관련 사실
| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 4행. 권한 값 확인 필요 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| SCM_MST_TITLESET_USER | 84행 |
| SCM_ADM_DB_SCRIPT_BACKUP | 107행 |
| 호출 기준 | R 조회 2건 (SCP0084_GET_MONTH_RANGE, SCP0101_GET_INVENTORY_TREND), 로그 INSERT 1건 (PR_SCM_SYS_LOG_BATCH). C/U/D 업무 저장 0건 |

## 5. 미확정 사항
| No | 항목 |
|---:|---|
| 1 | SCP0101_GET_INVENTORY_TREND 입력 파라미터와 STRING_SPLIT 대상 |
| 2 | month1~5, monthFocus 계산 규칙 |
| 3 | INV_STATUS_HOLD 와 INV_STATUS_HOLDING 대상 컬럼 |
| 4 | chkDetail 숨김 유지 여부와 초기 Checked 값 |
| 5 | btnColumn, btnItem_Id 버튼 Text 와 동작 |
| 6 | Division, Plant 콤보 데이터 출처와 연동 |
| 7 | ColumnFooter 대상 컬럼과 계산 방식 |
| 8 | _XLS 컬럼 4개, AMOUNT_KRW 의 엑셀 출력 사용 여부 |
| 9 | EditButton:227 노출 여부 |
| 10 | TB_FX_GroupMenuAuth 4행 권한 값 |
| 11 | 조건 영역 컨트롤 좌우 순서 |
