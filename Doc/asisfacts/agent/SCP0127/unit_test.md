# SCP0127 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0127-001 | 초기화 | 로그인, SCP0127 권한 보유 | 화면 열기 | 없음 | cboValid 에 YesOrNo 항목 표시. 바인딩 대상 콤보 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0127-002 | 그리드 | TC-001 완료 | spdMain 헤더 확인 | 없음 | 시트 1개, 헤더 1행, 표시 컬럼 16개, OPMZ_PLAN_GR_NAME 숨김 | PRECEDE / SAFETY STOCK DAY, Form_Load |
| TC-SCP0127-003 | 그리드 | TC-001 완료 | spdMain 헤더 라벨 원문 대조 | 없음 | Division*, Plan Group*, SCM site*, Stage*, Model*, Type*, Day*, Valid From*, Valid To*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date 표시 | PRECEDE / SAFETY STOCK DAY |
| TC-SCP0127-004 | 조회 | 데이터 존재 조건 | cboDivision, dCalendar 입력 → clbSite, clbPlanGroup, cboStage 선택 → FindButton | Division, Period, 체크 항목 CODE | 조회 결과 행 표시. 결과 컬럼과 시트 컬럼 일치 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY`, SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY, PRECEDE / SAFETY STOCK DAY |
| TC-SCP0127-005 | 조회 | 데이터 없는 조건 | 조건 입력 → FindButton | 존재하지 않는 txtItemId 값 | 0행 표시, 오류 없음. 안내 메시지 원문 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-006 | 조회 | SP 오류 유도 환경 | FindButton | SP 오류 반환 | 오류 메시지 표시, 시트 기존 값 유지 여부 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-007 | 조회 | TC-001 완료 | cboDivision 비움 → FindButton | Division 없음 | 조회 차단. 메시지 원문 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-008 | 조회 | TC-001 완료 | dCalendar 비움 → FindButton | Period 없음 | 조회 차단. 메시지 원문 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-009 | 저장 | TC-004 완료 | 행 값 수정 → SaveButton | VALUE_DESCRIPTION 변경 | 저장 전 조회 호출. 호출 순서와 결과 반영 확인 필요 | `SCP.SCP0127_GET_SEARCH_INFO`, SCP0127_GET_SEARCH_INFO |
| TC-SCP0127-010 | 저장 | TC-004 완료 | 신규 행 입력 → SaveButton | `*` 컬럼 9개 값 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY INSERT 1건 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY`, SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY |
| TC-SCP0127-011 | 저장 | TC-004 완료 | 기존 행 수정 → SaveButton | TYPE_APPLY_DAY 변경 | UPDATE 반영, LAST_UPDATED_BY, LAST_UPDATE_DATE 갱신 여부 확인 필요 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-012 | 저장 | TC-004 완료, 삭제 진입점 확인 뒤 | 행 삭제 → SaveButton | 삭제 대상 1행 | DELETE 반영. 삭제 진입점 확인 필요 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-013 | 저장 | TC-010 완료 | 저장 뒤 결과 확인 | 없음 | 시트 재조회, 저장 값 표시. SCM_SYS_LOG_BATCH 로그 1건 이상 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY`, `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY`, PRECEDE / SAFETY STOCK DAY |
| TC-SCP0127-014 | 저장 | 필수 컬럼 비운 행 | SaveButton | FROM_YYYYMMDD 빈값 | 저장 차단 또는 SP 오류. 검증 위치, 메시지 원문 확인 필요 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-015 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | 다른 Division | clbSite, clbPlanGroup, cboStage 목록 갱신 여부 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0127-016 | 이벤트 | TC-001 완료 | btnItemId 클릭 → 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택 itemId 표시 | btnItemId_Click |
| TC-SCP0127-017 | 이벤트 | TC-004 완료 | spdMain Plan Group* 셀에 Plan Group 이름 붙여넣기 | dtPlanGroup NAME 값 | 셀 값이 해당 CODE 로 바뀜 | SpdMain_ClipboardPasted, PRECEDE / SAFETY STOCK DAY |
| TC-SCP0127-018 | 이벤트 | TC-004 완료 | spdMain 셀에 없는 이름 붙여넣기 | 목록에 없는 문자열 | 처리 결과 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0127-019 | 이벤트 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 오류 없음. 본문 동작 확인 필요 | SpdMain_TopChange |
| TC-SCP0127-020 | 이벤트 | TC-004 완료 | spdMain 셀 클릭 | 임의 셀 | 오류 없음. 본문 동작 확인 필요 | spdMain_CellClick |
| TC-SCP0127-021 | 이벤트 | TC-004 완료 | spdMain 셀 더블클릭 | 임의 셀 | 오류 없음. 본문 동작 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0127-022 | division | division 14개 계정 또는 선택 가능 | cboDivision 에 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 차례로 선택 → FindButton | division 14개 | division마다 표시 컬럼 16개 같음 | PRECEDE / SAFETY STOCK DAY, ClbDivision_SelectedIndexChanged |
| TC-SCP0127-023 | 권한 | TB_FX_GroupMenuAuth 3행 그룹별 계정 | 그룹별 로그인 → FindButton, SaveButton | 그룹 3개 | C/R/U/D 값대로 버튼 활성. 값 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY`, `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-024 | 초기화 | `biz:CommonData.YesOrNo` 오류 유도 환경 | 화면 열기 | 공통 코드 조회 오류 | 오류 메시지 표시, 화면 열림 여부 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |

- 주석 처리된 호출 0건으로 제외 대상 TC 없음
- EditButton, Insert_Row 는 진입 버튼 미확인으로 TC 없음

---

`[LITE]` 산출물 3개는 파일로 저장하지 않고 이 응답 본문으로만 냈습니다. 필수 조건 7개는 작성 후 문서 안 문자열을 직접 대조했습니다. 결과는 아래와 같습니다.
- 엔드포인트 4개, SP 3개: business_analysis.md §5 표에 원문대로 있음
- 컨트롤 14개, 시트명, 핸들러 7개: screen_design.md §3, §4, §5에 원문대로 있음
- unit_test.md 근거 열: 핸들러 7개, 엔드포인트 4개, 시트 1개에 TC가 1건 이상씩 있음
- 기계 검사기와 tools/Docs/doc_style.py는 실행하지 않았습니다.

Fact Pack에 없는 항목은 지어내지 않고 '확인 필요'로 남겼습니다. 메시지 원문, 그리드 셀 타입, 권한 C/R/U/D 값, SP 분기 조건이 여기에 해당합니다.
