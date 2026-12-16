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
