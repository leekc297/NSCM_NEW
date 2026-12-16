# SCP0030 BOD ITEM 단위테스트

공통 사전조건: 시험 계정 로그인, SCP0030 메뉴 권한 있음. 메시지 원문, 핸들러 본문이 미추출인 항목은 AS-IS 실측으로 기대값을 확정함.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0030-001 | 초기화 | 화면 닫힘 | SCP0030 메뉴 열기 | 없음 | spdMain 에 시트 탭 BOD ITEM, Excluded Item 2개 표시함. 두 시트 0행임 | Form_Load, CreateSpread:340, 341, BOD ITEM, Excluded Item |
| TC-SCP0030-002 | 초기화 | 화면 열림 | clbIncoterms, clbTransMode 목록 펼치기 | 없음 | 목록 값이 SCM_ADM_LOOKUP_MASTER_DETAIL LookupCommon 코드와 일치함. 바인딩 컨트롤 확인 필요 | `biz:CommonData.CommonDataList` [code=LookupCommon], 필드 dtIncoterms:55, dtTransMode:56 |
| TC-SCP0030-003 | 초기화 | 화면 열림 | cboValidYN 목록 펼치기 | 없음 | Y/N 목록 표시함. 바인딩 확인 필요 | `biz:CommonData.YesOrNo`, 필드 dtValidYN:57 |
| TC-SCP0030-004 | 초기화 | 화면 열림 | AS-IS 화면에서 GetSearchInfo 호출 시점 확인 뒤 같은 동작 수행 | 미정 | SCP0130_GET_SEARCH_INFO 결과가 조회조건 컨트롤에 반영됨. 반영 컨트롤 확인 필요 | `SCP.SCP0130_GET_SEARCH_INFO`, SCP0130_GET_SEARCH_INFO, GetSearchInfo:836 |
| TC-SCP0030-005 | 이벤트 | 화면 열림 | clbDivision 선택 값 변경 | 81 선택 → 82 추가 선택 | AS-IS 동작과 같음. 하위 조건 갱신 여부 확인 필요 | cboDivision_SelectedIndexChanged, InitEvent:178 |
| TC-SCP0030-006 | 이벤트 | 화면 열림 | btnItemId 클릭 뒤 값 선택 | AS-IS 시험 데이터 ITEM_ID 1건 | txtItemId 에 선택한 값 들어감 | btnItemId_Click, SCP0030_BOD_ITEM.cs:1656 |
| TC-SCP0030-007 | 조회 | 화면 열림 | clbDivision 선택, FindButton 클릭 | Division 81 | BOD ITEM 시트에 SP 결과 행 표시함. 행 수가 SP 직접 실행 결과와 같음 | `SCP.SCP0030_GET_BOD_ITEM`, SCP0030_GET_BOD_ITEM, FindData_Main:674, BOD ITEM |
| TC-SCP0030-008 | 조회 | TC-007 조건 | FindButton 클릭 뒤 Excluded Item 탭 선택 | Division 81 | Excluded Item 시트에 SP 결과 행 표시함. 행 수가 SP 직접 실행 결과와 같음 | `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM`, SCP0030_GET_BOD_EXCLUDED_ITEM, FindData_Sub:771, Excluded Item |
| TC-SCP0030-009 | 조회 | 화면 열림 | clbDivision, clbPlanGroup, clbFromSite, clbToSite, clbTransMode, clbIncoterms, cboValidYN, txtItemId, txtNickName 입력 뒤 FindButton 클릭 | 조건 9개 입력 | 두 시트 결과가 입력 조건과 일치함 | `SCP.SCP0030_GET_BOD_ITEM`, `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM`, FindData_Main:645~652 |
| TC-SCP0030-010 | 조회 | 화면 열림 | txtItemId 에 없는 값 입력, FindButton 클릭 | txtItemId "ZZZZ_NOT_EXIST" | 두 시트 0행. 안내 메시지 원문 확인 필요 | `SCP.SCP0030_GET_BOD_ITEM`, `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM`, BOD ITEM, Excluded Item |
| TC-SCP0030-011 | 조회 | SP 오류 상태 준비(시험 DB) | FindButton 클릭 | Division 81 | 오류 메시지 표시함. 메시지 원문 확인 필요 | `SCP.SCP0030_GET_BOD_ITEM`, SCP0030_GET_BOD_ITEM |
| TC-SCP0030-012 | 이벤트 | TC-007 조회 완료 | BOD ITEM 시트 LEAD_TIME 셀 값 변경 | LEAD_TIME 기존 값 + 1 | 행 변경 상태로 표시함. 표시 방식 확인 필요 | spdMain_Change, dsdm.Changed InitEvent:185, BOD ITEM |
| TC-SCP0030-013 | 이벤트 | TC-008 조회 완료 | Excluded Item 시트 VALID_YN 셀 값 변경 | Y → N | 행 변경 상태로 표시함. 표시 방식 확인 필요 | spdMain_Change, dsdmExcept.Changed InitEvent:192, Excluded Item |
| TC-SCP0030-014 | 저장 | TC-012 변경 1행 | SaveButton 클릭 | 변경 1행 | SCP_MST_BOD_ITEM 1행 갱신, SCP_MST_BOD_ITEM_H 1행 이상 추가, SCM_SYS_LOG_BATCH 1행 이상 추가함. BOD ITEM 시트 재조회함 | `SCP.SCP0030_SAVE_BOD_ITEM`, SCP0030_SAVE_BOD_ITEM, SaveData_Main:987, `SCP.SCP0030_GET_BOD_ITEM` |
| TC-SCP0030-015 | 저장 | Excluded Item 탭 선택 | Insert_Row 로 행 추가, '*' 컬럼 5개 입력, SaveButton 클릭 | From*, To*, BOD ID*, Division* 81, Model* | SCP_OPMZ_BOD_EXCLUDED_ITEM 1행 추가함. Excluded Item 시트 재조회함 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SCP0030_SAVE_BOD_EXCLUDED_ITEM, SaveData_Sub:1168, `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` |
| TC-SCP0030-016 | 저장 | TC-015 행 있음 | 같은 행 BOD_EX_TO_YYYYMMDD 변경, SaveButton 클릭 | To* 값 변경 | SCP_OPMZ_BOD_EXCLUDED_ITEM 1행 갱신함 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SCP0030_SAVE_BOD_EXCLUDED_ITEM, Excluded Item |
| TC-SCP0030-017 | 저장 | TC-015 행 있음 | 같은 행 삭제, SaveButton 클릭 | 삭제 1행 | SCP_OPMZ_BOD_EXCLUDED_ITEM 1행 삭제함. 삭제 방식 확인 필요 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SCP0030_SAVE_BOD_EXCLUDED_ITEM, Excluded Item |
| TC-SCP0030-018 | 저장 | Excluded Item 탭 선택 | Insert_Row 로 행 추가, Model* 비우고 SaveButton 클릭 | ITEM_ID 빈값 | 저장 안 함, 오류 메시지 표시함. 검증 위치와 메시지 원문 확인 필요 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SCP0030_SAVE_BOD_EXCLUDED_ITEM, Excluded Item |
| TC-SCP0030-019 | 저장 | BOD ITEM 시트만 변경 | SaveButton 클릭 | BOD ITEM 변경 1행 | SaveData_Sub 호출 여부를 AS-IS 와 비교함. 확인 필요 | `SCP.SCP0030_SAVE_BOD_ITEM`, `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM`, SaveData_Main, SaveData_Sub |
| TC-SCP0030-020 | 이벤트 | BOD ITEM 시트 변경 1행 | Excluded Item 탭 클릭 | 없음 | AS-IS 전환 전 처리와 같음. 처리 내용 확인 필요 | spdSub_ActiveSheetChanging, InitEvent:189 |
| TC-SCP0030-021 | 이벤트 | 조회 완료 | Excluded Item 탭 클릭 | 없음 | AS-IS 전환 뒤 처리와 같음. 처리 내용 확인 필요 | SpdMain_ActiveSheetChanged, InitEvent:188 |
| TC-SCP0030-022 | 이벤트 | 조회 완료 | spdMain 시트 탭 BOD ITEM 클릭 | 없음 | AS-IS 동작과 같음. 처리 내용 확인 필요 | spdMain_SheetTabClick, InitEvent:193 |
| TC-SCP0030-023 | 이벤트 | TC-007 조회 완료 | spdMain BOD ITEM 셀 1개 클릭 | 1행 ITEM_ID 셀 | AS-IS 동작과 같음. 처리 내용 확인 필요 | SpdMain_CellClick, InitEvent:181 |
| TC-SCP0030-024 | 이벤트 | TC-007 조회 완료 | spdMain BOD ITEM 셀 더블클릭 | 1행 ITEM_ID 셀 | dtItem OPERATION_GROUP 값 사용 동작이 AS-IS 와 같음. 조회 SP 확인 필요 | SpdMain_CellDoubleClick, SCP0030_BOD_ITEM.cs:1820 |
| TC-SCP0030-025 | 이벤트 | BOD ITEM 결과 행이 화면 높이보다 많음 | spdMain 세로 스크롤 | 없음 | AS-IS 동작과 같음. 처리 내용 확인 필요 | SpdMain_TopChange, InitEvent:180 |
| TC-SCP0030-026 | 그리드 | TC-007 조회 완료 | BOD ITEM 시트 헤더 확인 | 없음 | 표시 컬럼 32개, 헤더 1행. MERGE_DATE, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, RANK, SEQ 숨김 | BOD ITEM, SetSheetHeaderColumn InitSpread:384, SCM_MST_SHEET_COLUMNS |
| TC-SCP0030-027 | 그리드 | TC-008 조회 완료 | Excluded Item 시트 헤더 확인 | 없음 | 표시 컬럼 14개, 헤더 2행. PRE_KEY_VALUES 표시 | Excluded Item, SetSheetHeaderColumn InitSpread:399, SCM_MST_SHEET_COLUMNS |
| TC-SCP0030-028 | 그리드 | 조회 완료 | 두 시트 헤더 라벨 확인 | 없음 | BOD ITEM "FROM*", "TO*", Excluded Item "From*", "To*", "BOD ID*", "Division*", "Model*" 표시 | BOD ITEM, Excluded Item, grid_effective.csv |
| TC-SCP0030-029 | division | division별 시험 계정 | clbDivision 에 division 1개씩 선택, FindButton 클릭, 두 시트 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 모두 BOD ITEM 32개, Excluded Item 14개 표시 | BOD ITEM, Excluded Item, `SCP.SCP0030_GET_BOD_ITEM`, `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` |
| TC-SCP0030-030 | 권한 | TB_FX_GroupMenuAuth 12행 그룹별 계정 | 그룹별 계정으로 화면 열고 FindButton, SaveButton 사용 | 그룹 12개 | 그룹별 C/R/U/D 값과 버튼 사용 가능 여부 일치함. 값 확인 필요 | TB_FX_GroupMenuAuth, `SCP.SCP0030_SAVE_BOD_ITEM`, `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` |
| TC-SCP0030-031 | 저장 | 저장 SP 오류 상태 준비(시험 DB) | BOD ITEM 1행 변경, SaveButton 클릭 | 변경 1행 | 오류 메시지 표시, SCP_MST_BOD_ITEM 변경 없음. 메시지 원문 확인 필요 | `SCP.SCP0030_SAVE_BOD_ITEM`, SCP0030_SAVE_BOD_ITEM, BOD ITEM |

---

세 문서 썼습니다. 파일로 저장하지 않았고 위 출력이 전부입니다. 기계 검사도 돌리지 않았으며, 필수 문자열 대조는 쓰면서 눈으로만 했습니다.

- 사실 묶음에 없는 내용은 '미추출', '확인 필요', '미확인'으로 적었습니다.
    - 핸들러 8개 본문, 컨트롤 초기값과 필수 여부
    - 그리드 컬럼 타입, 편집 여부, 표시 순서
    - 메시지 원문, 권한 C/R/U/D 값
- 메타 기준으로 division 14개 사이 차이가 없습니다. 그래서 division 테스트는 14개를 차례로 돌리는 TC-SCP0030-029 1건으로 만들었습니다.
- 주석 처리된 호출은 0건이라 제외한 항목이 없습니다.
- 업무분석서 §5의 액션 ID(A02~A10)는 화면설계서 §5 액션 명세의 ID와 같습니다.
