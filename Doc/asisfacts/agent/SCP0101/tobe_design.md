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
