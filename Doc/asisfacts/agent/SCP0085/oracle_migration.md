# SCP0085 Oracle 전환 정리

## 1. 호출 SP 인벤토리

| SP | FoxQuery 키 | 호출 위치 | 참조 테이블 | 임시 테이블 | EXEC 체인 |
|---|---|---|---|---|---|
| SCP0084_GET_MONTH_RANGE | SCP.SCP0084_GET_MONTH_RANGE | GetMonthRange:498 | SCP_ANL_LONG_TERM_STOCK | 없음 | 자기 SP 1단계 |
| SCP0085_GET_ENDING_INVENTORY | SCP.SCP0085_GET_ENDING_INVENTORY | Find_Data:441 | SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, SCP_MST_FINAL_ITEM, W_SITE_LIST, SCP_ANL_MONTH_END_STOCK_R, W_ITEM_EE, W_CELL_ASSY_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CELL_PROD_ASSY_MAP, W_SCP_MST_CELL_PROD_ASSY_MAP | #W_CELL_CF, #W_CELL_CF_BOM, #W_SI, #TMP_LAST | 자기 SP 1단계 |
| SCP0085_GET_ENDING_INVENTORY_DAILY | SCP.SCP0085_GET_ENDING_INVENTORY_DAILY | Find_Data:441 | SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, W_SITE_LIST, SCP_ANL_MONTH_END_STOCK_R_D, SCP_MST_FINAL_ITEM, W_ITEM_EE, W_CELL_ASSY_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL | #TMP_SCP_MST_CELL_PROD_ASSY_MAP, #W_CELL_CF, #W_CELL_CF_BOM, #W_SI | 자기 SP 1단계 |

- 다른 SP 를 EXEC 하는 체인은 추출되지 않음
- SCP0085_GET_ENDING_INVENTORY 와 SCP0085_GET_ENDING_INVENTORY_DAILY 는 참조 테이블 12개가 같음. 다른 점은 재고 원천(SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_MONTH_END_STOCK_R_D)과 조립 매핑 처리(W_SCP_MST_CELL_PROD_ASSY_MAP, #TMP_SCP_MST_CELL_PROD_ASSY_MAP), 결과 임시 테이블 #TMP_LAST 유무임

## 2. 공통코드 분기

| 참조 | 사용 SP | code 값 |
|---|---|---|
| SCM_ADM_LOOKUP_MASTER_DETAIL | SCP0085_GET_ENDING_INVENTORY, SCP0085_GET_ENDING_INVENTORY_DAILY | Fact Pack에 code 값 없음. SP 원문 확인 필요 |

- 화면 코드에서 code=X 로 테이블을 고르는 분기는 추출되지 않음

## 3. FoxQuery 미등록, 직접 호출 SP

| 키 | 호출 위치 | 상태 | DB 확인 결과 |
|---|---|---|---|
| SCP.SCP0085_GET_SEARCH_INFO | GetSearchInfo:238 | NOT_IN_FOXQUERY | DB 객체(P) 존재. SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_MONTH_END_STOCK_R_D 를 SELECT 함 |

- 호출 진입점 5곳: Form_Load, rdButton_Changed(RdoMonth, RdoDate), DatePicker_ValueChanged, MonthPicker_ValueChanged
- FoxQuery 를 거치지 않는 호출 방식과 파라미터, 반환 컬럼 확인 필요
- Oracle 전환 대상 SP 명은 SCP0085_GET_SEARCH_INFO 로 두고 확인 필요

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 사실 | 확인할 것 |
|---:|---|---|---|
| 1 | #W_CELL_CF, #W_CELL_CF_BOM, #W_SI | 월별, 일별 SP 양쪽에서 INSERT 후 SELECT | GTT 또는 WITH 절 전환 방식 결정 필요 |
| 2 | #TMP_LAST | 월별 SP 에서 INSERT 후 SELECT | 결과 조립 단계. 전환 방식 결정 필요 |
| 3 | #TMP_SCP_MST_CELL_PROD_ASSY_MAP | 일별 SP 에서 SCP_MST_CELL_PROD_ASSY_MAP 적재 | 전환 방식 결정 필요 |
| 4 | STRING_SPLIT | 월별, 일별 SP 양쪽 참조 | MSSQL 전용 함수. Oracle 분리 함수로 바꿈. 다중 선택 값 4개(GetCheckedListValue) 연결 여부 확인 필요 |
| 5 | W_SITE_LIST, W_ITEM_EE, W_CELL_ASSY_SI, W_SCP_MST_CELL_PROD_ASSY_MAP | SELECT 대상 | 객체 유형(테이블, 뷰, 함수) 미확인 |
| 6 | _SN 접미 테이블 5개 | SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_PLANT_M_SN | Oracle 쪽 대응 객체명 확인 필요 |
| 7 | SCP0084_GET_MONTH_RANGE | 다른 화면 SCP0084 SP 를 공유 | MAX_YYYYMM 컬럼 반환. 공용 SP 로 둘지 확인 필요 |
| 8 | SCP0085_GET_SEARCH_INFO | FoxQuery 미등록 | 원문 확보 후 전환 필요 |

난이도 근거:
- 월별 SP: 참조 테이블 15개, 임시 테이블 4개, STRING_SPLIT 1건
- 일별 SP: 참조 테이블 14개, 임시 테이블 4개, STRING_SPLIT 1건
- SCP0084_GET_MONTH_RANGE: 참조 테이블 1개, 임시 테이블 없음
- SCP0085_GET_SEARCH_INFO: 원문 미확보라 난이도 미판단

## 5. 메타 데이터

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_MST_SHEET_COLUMNS | 99 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 133 |
| dbo.TB_FX_SearchCondition | 64 |
| dbo.TB_FX_Favorite | 37 |
| dbo.TB_FX_GroupMenuAuth | 10 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |

- SCM_MST_SHEET_COLUMNS 99행은 Ending Inventory Main 시트 1개 정의임
- SCM_ADM_DB_SCRIPT_BACKUP 133행 내용 확인 필요
