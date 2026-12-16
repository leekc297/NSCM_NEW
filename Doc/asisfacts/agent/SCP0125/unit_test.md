# SCP0125 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0125-001 | 초기화 | SCP0125 메뉴 권한 있음 | 화면 열기 | 없음 | 시트 탭 5개 생성. MKT FCST 탭 활성. Form_Load 처리 내용은 확인 뒤 기대값 추가 | Form_Load, MKT FCST (InitSpread:410) |
| TC-SCP0125-002 | 초기화 | 화면 열림 | MKT FCST 탭 FCST_TYPE_NAME 콤보 목록, Stock 탭 STOCK_TYPE_NAME 콤보 목록 확인 | 없음 | LookupCommon 공통코드 NAME 표시. 그룹 코드 값 확인 필요 | biz:CommonData.CommonDataList, UP_FX_GetCommonDataList |
| TC-SCP0125-003 | 초기화 | GetSearchInfo 호출 시점 확인 완료 | 호출 시점 동작 실행 후 결과 확인 | 확인 필요 | SP 오류 없이 결과 반환. 채우는 컨트롤 확인 필요 | SCP.SCP0125_GET_SEARCH_INFO, SCP0125_GET_SEARCH_INFO |
| TC-SCP0125-004 | 초기화 | 화면 열림 | dpPlanDate_Days 값 확인 | 없음 | 오늘 날짜 | RefreshPlanDate:268 |
| TC-SCP0125-005 | 이벤트 | 화면 열림 | cboDivision 선택값 변경 | division 40 → 81 | 오류 없음. cboVersion, cboPlanDate 갱신 여부 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0125-006 | 이벤트 | cboPlanDate 목록 있음 | cboPlanDate 선택값 변경 | 목록 2번째 값 | 오류 없음. 처리 결과 확인 필요 | CboPlanDate_SelectedIndexChanged |
| TC-SCP0125-007 | 이벤트 | dpPlanDate_Days 를 오늘 아닌 날짜로 바꿈 | spdMain 탭 MKT FCST → Stock 이동 | 2026-12-01 | dpPlanDate_Days 오늘 날짜로 바뀜 | SpdMain_ActiveSheetChanged (2039), Stock |
| TC-SCP0125-008 | 이벤트 | 화면 열림 | spdMain 탭 Stock → Elec. Demand 이동 | 없음 | 이동 전 처리 오류 없음. 이동 차단 조건 확인 필요 | spdSub_ActiveSheetChanging, Elec. Demand |
| TC-SCP0125-009 | 이벤트 | MKT FCST 조회 결과 1건 이상 | spdMain 셀 1개 클릭 | 1행 ITEM_ID 셀 | 오류 없음. 처리 결과 확인 필요 | spdMain_CellClick |
| TC-SCP0125-010 | 이벤트 | MKT FCST 조회 결과 1건 이상 | spdMain 셀 1개 더블클릭 | 1행 ITEM_ID 셀 | 오류 없음. 팝업 여부 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0125-011 | 그리드 | MKT FCST 탭, 행 1개 | FCST_TYPE_NAME 콤보에서 값 선택 | dtFcstType NAME 1개 | 같은 NAME 의 dtFcstType CODE 를 읽음. 저장 대상 컬럼 값 확인 | SpdMain_ComboSelChange (2306), MKT FCST |
| TC-SCP0125-012 | 그리드 | Stock 탭, 행 1개 | STOCK_TYPE_NAME 콤보에서 값 선택 | dtStockType NAME 1개 | 같은 NAME 의 dtStockType CODE 를 읽음. dtPlant.Rows[0] PLANT_ID 반영 컬럼 확인 | SpdMain_ComboSelChange (2315, 2328, 2347, 2369), STOCK |
| TC-SCP0125-013 | 그리드 | MKT FCST 탭, 행 1개 | FCST_TYPE_NAME 셀에 텍스트 붙여넣기 | dtFcstType NAME 1개 | 같은 NAME 의 CODE 를 읽음 | SpdMain_ClipboardPasted (2247), MKT FCST |
| TC-SCP0125-014 | 그리드 | Stock 탭, 행 1개 | STOCK_TYPE_NAME 셀에 공통코드에 없는 텍스트 붙여넣기 | "ZZZ" | 오류 처리 결과 확인 필요 (FirstOrDefault null) | SpdMain_ClipboardPasted (2264), STOCK |
| TC-SCP0125-015 | 조회 | MKT FCST 탭 활성 | cboDivision, cboVersion 선택 후 조회 | division 81, 버전 최신 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_MKT_FCST_ADJ, SCP0125_GET_MKT_FCST_ADJ, FindButton |
| TC-SCP0125-016 | 조회 | Stock 탭 활성 | cboDivision 선택 후 조회 | division 81 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ |
| TC-SCP0125-017 | 조회 | Stock 탭 활성, _UC SP 선택 조건 확인 완료 | 선택 조건 맞춘 뒤 조회 | 확인 필요 | SCP0125_GET_STOCK_ADJ_UC 호출, 결과 표시 | SCP.SCP0125_GET_STOCK_ADJ_UC, SCP0125_GET_STOCK_ADJ_UC |
| TC-SCP0125-018 | 조회 | Stock(Elec. Plant) 탭 활성 | cboDivision 선택 후 조회 | division 81 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT, Stock(Elec. Plant) |
| TC-SCP0125-019 | 조회 | Stock(Elec. Plant) 탭 활성, _UC SP 선택 조건 확인 완료 | 선택 조건 맞춘 뒤 조회 | 확인 필요 | SCP0125_GET_STOCK_ELEC_PLNT_UC 호출, 결과 표시 | SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC, SCP0125_GET_STOCK_ELEC_PLNT_UC |
| TC-SCP0125-020 | 조회 | Elec. Demand 탭 활성 | 조회 | dpPlanDate_Days 오늘 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND, SCP0125_GET_MKT_FCST_ELEC_DEMAND, Elec. Demand |
| TC-SCP0125-021 | 조회 | Stock(2nd OCV) 탭 활성 | txtNickName 입력 후 조회 | Nick Name 1개 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_STOCK_SECOND_OCV, SCP0125_GET_STOCK_SECOND_OCV, Stock(2nd OCV) |
| TC-SCP0125-022 | 조회 | MKT FCST 탭 활성 | txtItem 에 없는 모델 입력 후 조회 | "NOITEM999" | 0건 표시. 안내 메시지 문구 확인 필요 | SCP.SCP0125_GET_MKT_FCST_ADJ, MKT FCST |
| TC-SCP0125-023 | 저장 | MKT FCST 조회 결과 있음 | 행 추가, 기존 행 CHG_QTY 수정, 행 1개 삭제 후 저장 | CHG_QTY 100, CHG_RSN "TEST" | SCP_OPMZ_DMD_ADJ INSERT 1, UPDATE 1, DELETE 1 반영. SCM_SYS_LOG_BATCH 1건 이상 추가 | SCP.SCP0125_SAVE_MKT_FCST_ADJ, SCP0125_SAVE_MKT_FCST_ADJ, SaveButton |
| TC-SCP0125-024 | 저장 | Stock 조회 결과 있음 | 기존 행 CHG_QTY 수정 후 저장 | CHG_QTY 50 | SCP_OPMZ_INV_ADJ UPDATE 반영. SCM_SYS_LOG_BATCH 추가 | SCP.SCP0125_SAVE_STOCK_ADJ, SCP0125_SAVE_STOCK_ADJ, STOCK |
| TC-SCP0125-025 | 저장 | Elec. Demand 조회 결과 있음 | 기존 행 CHG_QTY 수정 후 저장 | CHG_QTY 10 | SCP_OPMZ_DMD_ELEC UPDATE 반영. SCM_SYS_LOG_BATCH 추가 | SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND, SCP0125_SAVE_MKT_FCST_ELEC_DEMAND, Elec. Demand |
| TC-SCP0125-026 | 저장 | Stock(2nd OCV) 조회 결과 있음 | 기존 행 CHG_QTY 수정 후 저장 | CHG_QTY 20 | SCP_OPMZ_INV_SECOND_OCV UPDATE 반영. 저장 뒤 재조회 결과에 수정값 표시 | SCP.SCP0125_SAVE_STOCK_SECOND_OCV, SCP0125_SAVE_STOCK_SECOND_OCV, SCP.SCP0125_GET_STOCK_SECOND_OCV, Stock(2nd OCV) |
| TC-SCP0125-027 | 저장 | Stock(Elec. Plant) 저장 SP 확인 완료 | 기존 행 수정 후 저장 | CHG_QTY 5 | 확인된 SP 대상 테이블 반영 | Stock(Elec. Plant) |
| TC-SCP0125-028 | 저장 | MKT FCST 조회 결과 있음 | 필수 헤더(* 표기) ITEM_ID 비운 행 저장 | ITEM_ID 빈값 | 오류 응답 표시. SCP_OPMZ_DMD_ADJ 변경 0건 확인. 메시지 문구, 롤백 범위 확인 필요 | SCP.SCP0125_SAVE_MKT_FCST_ADJ, MKT FCST |
| TC-SCP0125-029 | 그리드 | 화면 열림, division 81 | MKT FCST 탭 컬럼 헤더 확인 | 없음 | 메타 22개 중 21개 표시. PROJECT_CODE_40 숨김 | MKT FCST, SetVisibleSheetColumns:452, 453 |
| TC-SCP0125-030 | 그리드 | 화면 열림, division 81 | Stock 탭 컬럼 헤더 확인 | 없음 | 메타 22개 중 20개 표시. LINE_ID, BEFORE_DEGAS 숨김 | STOCK, SetVisibleSheetColumns:467, 468 |
| TC-SCP0125-031 | 그리드 | 화면 열림 | Stock(Elec. Plant) 탭 컬럼 헤더 확인 | division 81 | 21개 표시. LOCATION_CODE "Location*" 있음 | Stock(Elec. Plant) |
| TC-SCP0125-032 | 그리드 | 화면 열림 | Elec. Demand 탭 컬럼 헤더 확인 | division 81 | 18개 표시. LINE_ID 폭 100 | Elec. Demand, SetVisibleSheetColumns:473 |
| TC-SCP0125-033 | 그리드 | 화면 열림 | Stock(2nd OCV) 탭 컬럼 헤더 확인 | division 81 | 19개 표시. SECOND_OCV_DATE "2nd OCV Date", SECOND_OCV_TIME "2nd OCV Time" 있음 | Stock(2nd OCV) |
| TC-SCP0125-034 | division | MKT FCST 탭 | cboDivision 40 선택 후 조회 | division 40 | PROJECT_CODE 숨김, PROJECT_CODE_40 폭 100 표시. 21개 | MKT FCST, SetVisibleSheetColumns:447, 448 |
| TC-SCP0125-035 | division | Stock 탭 | cboDivision 81_UC 선택 후 조회 | division 81_UC | LINE_ID 폭 100, BEFORE_DEGAS 폭 80 표시. 22개 | STOCK, SetVisibleSheetColumns:461, 462 |
| TC-SCP0125-036 | division | Stock 탭 | cboDivision 40 선택 후 조회 | division 40 | LINE_ID, BEFORE_DEGAS 숨김. 20개 | STOCK, SetVisibleSheetColumns:467, 468 |
| TC-SCP0125-037 | division | Stock(Elec. Plant) 탭 | cboDivision 81_UC 선택 후 조회 | division 81_UC | 21개 표시, 변형 없음 | Stock(Elec. Plant), SetVisibleSheetColumns:467, 468 |
| TC-SCP0125-038 | division | MKT FCST 탭, cboDivision 다중 선택 가능 확인 | division 2개 선택 후 조회 | 40, 81 | PROJECT_CODE, PROJECT_CODE_40 표시 결과 기록. 기대값 확인 필요 | MKT FCST, SetVisibleSheetColumns:440 |
| TC-SCP0125-039 | 그리드 | MKT FCST 탭, cboVersion 선택 | 행 추가 | division 81, 버전 1개 | dtVersionNo 의 같은 DIVISION_ID, CODE 행 YYYYMMDD 를 새 행에 반영. 반영 컬럼 확인 필요 | Insert_Row:732, MKT FCST |
| TC-SCP0125-040 | 권한 | 조회 권한만 있는 그룹 계정 (TB_FX_GroupMenuAuth 행 확인 후) | 화면 열고 조회, 저장 실행 | 없음 | 조회 가능. 저장 버튼 상태 확인 필요 | TB_FX_GroupMenuAuth, SCP.SCP0125_GET_MKT_FCST_ADJ |

| 점검 대상 | 건수 | TC |
|---|---:|---|
| 이벤트 핸들러 | 9 | 001, 005~014 |
| 엔드포인트 | 13 | 002, 003, 015~026 |
| 시트 | 5 | 029~033 |
| division 변형 | 40, 81_UC, 그 외, 다중 선택 | 029, 030, 034~038 |
| 빈 결과, 오류 응답 | 2 | 022, 028 |

---

출력한 문서 3개를 정리합니다.

- 파일 저장, 문장 규칙 검사기(`tools/Docs/doc_style.py`), 필수 조건 13·12·11·5·9 항목 검사기는 실행하지 않았습니다. 응답 본문으로만 출력했습니다.
- 사실 묶음에 없는 내용은 확인 필요로 적었습니다. 셀 타입, 편집 가능 여부, Form_Load 등 핸들러 6개의 처리 내용, _UC SP 선택 조건, Stock(Elec. Plant) 저장 SP, 메시지 문구가 이에 해당합니다.
- 메타 시트명 STOCK 과 코드 시트명 Stock 은 대소문자가 다릅니다. 필수 조건 4번과 6번이 STOCK 을 요구하므로 화면설계서 §4-2 와 단위테스트 근거 열에는 STOCK 을 썼습니다.
- 그리드 명세 표의 타입 열과 편집 열은 콤보로 확인된 3곳을 빼면 전부 확인 필요입니다. 102행 중 99행이 이에 해당합니다.
