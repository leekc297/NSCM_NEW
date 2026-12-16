# SCP0101 Inventory Trend 업무분석서

## 1. 업무 목적과 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0101 |
| 클래스 | SCP0101_InventoryTrend |
| 소스 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs (1023줄), SCP0101_InventoryTrend.designer.cs (622줄) |
| 업무 목적 | 기준월과 앞 5개월의 재고 수량, 기준월 금액, 기준월 재고 상태(Available, Holding, QT, Blocked)를 Plant, Material 단위로 조회함 |
| 범위 | 조회, 엑셀 출력 |
| 저장 | 업무 데이터 저장 엔드포인트 0건 |
| 엔드포인트 | 3건, 3건 MATCH |
| 주석 처리된 호출 | 0건 |

- 업무 목적은 그리드 컬럼(QTY_MONTH1~5, QTY_MONTH_FOCUS, LONG_TERM_STOCK_AMOUNT, INV_STATUS_*)과 조회 SP 참조 테이블(SCP_ANL_LONG_TERM_STOCK, SCP_ANL_MONTH_END_STOCK_R) 기준으로 적음. 업무 담당 부서의 화면 용도 설명은 확인 필요

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 메뉴에서 화면을 엶 | Form_Load → InitControls → GetMonthRange 가 `SCP.SCP0084_GET_MONTH_RANGE` 를 호출함. SetMonthRange 가 MAX_YYYYMM, MIN_YYYYMM 을 읽음 | monthPicker 범위, 기본값 지정. 값 배정 방식 확인 필요 |
| 2 | Month, Division, Plant, Material 입력 | cboDivision, clbPlant 는 다중 선택임. 콤보 데이터 출처 확인 필요 | 조회 조건 준비 |
| 3 | btnItem_Id 클릭 | BtnItem_Id_Click 987줄에서 txtItem_Id.Text = sItemId | Material 입력란에 값 반영. sItemId 출처 확인 필요 |
| 4 | 조회 버튼 클릭 | FindButton → Find_Data 가 GetCheckedListValue 2회(287, 288줄)로 CODE 값을 읽고 301줄에서 `SCP.SCP0101_GET_INVENTORY_TREND` 를 호출함 | spdMain 시트 Inventory Trend 에 결과 표시. SetSpreadHeader 가 월 헤더 라벨을 바꿈 |
| 5 | Detail 체크 변경 | ChkDetail_CheckedChanged. SetLayout 이 chkDetail.Checked 값으로 컬럼 22개 표시를 바꿈 | 상세 컬럼 22개 표시 또는 숨김. 핸들러 안 SetLayout 호출 여부 확인 필요 |
| 6 | 엑셀 버튼 클릭 | ExcelButton → ExportExcelData 가 새 시트에 셀 Text 복사, Formula 비움, Footer 행 복사 후 SCM_SYS_LOG_BATCH 659줄에서 `SCP.PR_SCM_SYS_LOG_BATCH` 를 호출함 | 엑셀 파일 생성, SCM_SYS_LOG_BATCH 1행 기록 |

## 3. 업무 흐름

1. 화면 진입: Form_Load → InitControls → GetMonthRange(634줄) → SetMonthRange(645~647줄)
2. 조회 조건 입력: monthPicker, cboDivision, clbPlant, txtItem_Id
3. 조회: FindButton → Find_Data(287, 288줄 CODE 읽기) → `SCP.SCP0101_GET_INVENTORY_TREND`(301줄)
4. 결과 표시: spdMain 시트 Inventory Trend → SetSpreadHeader(365~394줄) → SetLayout(425~448줄)
5. 엑셀 출력: ExcelButton → ExportExcelData(800~858줄) → SetColumnFooterData(946줄) → `SCP.PR_SCM_SYS_LOG_BATCH`(659줄)

- SetSpreadHeader, SetLayout 을 부르는 위치는 Fact Pack 에 없음. 확인 필요

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회월 범위는 SCP_ANL_LONG_TERM_STOCK 기준 MIN_YYYYMM ~ MAX_YYYYMM 임 | SCP0084_GET_MONTH_RANGE SELECT 대상, SetMonthRange:645~647 |
| R2 | MAX_YYYYMM 을 2회(645, 647줄) 읽음. 기본값 지정에 쓰는지 확인 필요 | meta_reads.csv |
| R3 | Division, Plant 선택값은 CODE 값으로 SP 에 넘김 | Find_Data:287, 288 GetCheckedListValue (CODE) |
| R4 | SP 가 STRING_SPLIT 을 참조함. 분리 대상 파라미터 확인 필요 | SCP0101_GET_INVENTORY_TREND REF:STRING_SPLIT |
| R5 | 월 버킷은 QTY_MONTH1~5 와 QTY_MONTH_FOCUS 6개임. 헤더 1행 라벨은 month1~month5, monthFocus 값으로 바꿈 | SetSpreadHeader:365~380 |
| R6 | month1~5, monthFocus 계산식과 monthPicker 연관은 확인 필요 | SetSpreadHeader 변수만 추출됨 |
| R7 | 금액 컬럼 LONG_TERM_STOCK_AMOUNT 헤더 0행 "Amount KRW", 1행 monthFocus | SetSpreadHeader:385, 386 |
| R8 | 재고 상태 컬럼 4개 헤더 0행은 string.Format("{0} {1}", monthFocus, "Inventory Status") | SetSpreadHeader:394 |
| R9 | 상세 컬럼 22개는 chkDetail.Checked 값으로 표시함 | SetLayout:425~448 |
| R10 | chkDetail 은 Visible = false 임. 초기 Checked 값 확인 필요 | designer.cs:366 |
| R11 | SetLayout 439줄은 INV_STATUS_HOLD 를 찾음. 메타 컬럼명은 INV_STATUS_HOLDING 임. 반환값 확인 필요 | SetLayout:439, SCM_MST_SHEET_COLUMNS |
| R12 | 엑셀 출력은 Visible false 컬럼을 건너뛰고 Formula 를 비운 값만 남김 | ExportExcelData:816 분기 조건 |
| R13 | 엑셀 출력 때 ColumnFooter 0행 Text 를 셀 행으로 복사함 | SetColumnFooterData:946 |
| R14 | 조회 SP 가 내부에서 PR_SCM_SYS_LOG_BATCH 를 호출해 SCM_SYS_LOG_BATCH 에 기록함 | SCP0101_GET_INVENTORY_TREND EXEC:PR_SCM_SYS_LOG_BATCH |
| R15 | 필수 조회 조건과 입력 검증 메시지는 Fact Pack 에 없음 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 위치 |
|---|---|---|---|---|
| `SCP.SCP0084_GET_MONTH_RANGE` | SCP0084_GET_MONTH_RANGE | SCP_ANL_LONG_TERM_STOCK | 없음 | GetMonthRange:634 |
| `SCP.SCP0101_GET_INVENTORY_TREND` | SCP0101_GET_INVENTORY_TREND | SCP_ANL_LONG_TERM_STOCK, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_MONTH_END_STOCK_R, W_PLANT, W_EXTRA_SPEC, W_SI | SCM_SYS_LOG_BATCH (PR_SCM_SYS_LOG_BATCH 경유), 임시 테이블 14개 | Find_Data:301 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:659 |

SCP0101_GET_INVENTORY_TREND 임시 테이블 14개: #TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS, #TMP_SCP_ANL_LONG_TERM_STOCK_MONTH, #TMP_SCP_ANL_LONG_TERM_STOCK, #TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM, #W_CELL_CF, #W_CELL_CF_BOM, #SCP_MST_FINAL_ITEM, #TMP_ITEM_CLASS, #TMP_LONG_TERM_STOCK_FINISH, #TMP_MONTH_END_STOCK, #TMP_MONTH_END_STOCK_MONTH, #TMP_SCP_ANL_LONG_TERM_STOCK_JOIN, #TMP_MONTH_END_STOCK_JOIN, #TMP_MONTH_END_STOCK_FINISH

- W_PLANT, W_EXTRA_SPEC, W_SI 는 # 접두어 없이 추출됨. 물리 테이블인지 WITH 절 이름인지 확인 필요
- SCP0101_GET_INVENTORY_TREND 입력 파라미터 목록은 Fact Pack 에 없음. 확인 필요

## 6. Division, 권한별 변형

| 항목 | 사실 |
|---|---|
| Division 대상 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| 그리드 차이 | 14개 같음. 표시 42개, 그중 chkDetail 값으로 바뀌는 22개 |
| 메타 | SCM_MST_SHEET_COLUMNS 47행. DIVISION_ID 별 행 없음 |
| 코드 분기 | division 비교 0건 |
| 권한 | TB_FX_GroupMenuAuth 4행. 권한 값 확인 필요 |
| 호출 기준 C/R/U/D | R 2건 (SCP0084_GET_MONTH_RANGE, SCP0101_GET_INVENTORY_TREND), 로그 INSERT 1건 (PR_SCM_SYS_LOG_BATCH). 업무 C/U/D 0건 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 없음

## 8. 미확정 항목

| No | 항목 | 근거 |
|---:|---|---|
| 1 | CboDivision_SelectedIndexChanged, BtnColumn_Click, MonthPicker_ValueChanged, ChkDetail_CheckedChanged 본문 | Fact Pack 에 본문 없음 |
| 2 | Find_Data 287, 288줄 GetCheckedListValue 대상 컨트롤 | 호출 위치만 추출됨 |
| 3 | SetChangedControl:163 GetCheckedListValue 대상과 호출 시점 | 호출 위치만 추출됨 |
| 4 | SCP0101_GET_INVENTORY_TREND 입력 파라미터, STRING_SPLIT 대상 | Fact Pack 에 없음 |
| 5 | month1~5, monthFocus 계산식 | SetSpreadHeader 변수만 추출됨 |
| 6 | INV_STATUS_HOLD, INV_STATUS_HOLDING 이름 차이 | SetLayout:439 |
| 7 | chkDetail 초기 Checked 값, 숨김 유지 여부 | designer.cs:366 |
| 8 | 메타 숨김 6개(AMOUNT_KRW, AMOUNT_XLS, CHK_QTY, LONG_TERM_STOCK_AMOUNT_XLS, UNIT_PRICE_KRW_XLS, UNIT_PRICE_XLS)의 엑셀 출력 사용 여부 | ExportExcelData Visible 분기 |
| 9 | ColumnFooter 대상 컬럼, 계산 방식 | SetColumnFooterData:946 |
| 10 | W_PLANT, W_EXTRA_SPEC, W_SI 객체 종류 | SP 참조 추출 결과 |
| 11 | TB_FX_GroupMenuAuth 4행 권한 값 | 행 수만 있음 |
| 12 | 메뉴 위치 | TB_FX_MenuItemInfo 1행, 값 미추출 |
