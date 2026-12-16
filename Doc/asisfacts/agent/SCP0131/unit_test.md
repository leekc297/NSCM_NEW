# SCP0131 Sales Site Priority 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0131-001 | 초기화 | 로그인, SCP0131 권한 있음 | 메뉴에서 화면 열기 | 없음 | `biz:CommonData.YesOrNo` 호출됨. cboValid 에 YesOrNo 항목(CODE, NAME) 표시됨. 대상 컨트롤 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0131-002 | 그리드 | 화면 열림 | spdMain 헤더 확인 | 없음 | 시트 "Sales Site Priority" 1개, 메타 14컬럼 헤더(Division*, Plan Group*, Model*, SCM site*, Priority*, Valid From*, Valid To*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date) 표시됨 | Sales Site Priority, SetSheetHeaderColumnSCP@InitSpread:315 |
| TC-SCP0131-003 | 조회 | 화면 열림, SCP_OPMZ_SALES_SITE_PRIORITY 에 대상 행 있음 | cboDivision 선택, dCalendar 기간 입력, 조회 | Division 81, 기간 확인 필요 | SP 결과 행이 spdMain 시트 "Sales Site Priority" 에 표시됨. 건수 SP 직접 실행 결과와 일치 | FindButton, `SCP.SCP0131_GET_SALES_SITE_PRIORITY`, SCP0131_GET_SALES_SITE_PRIORITY |
| TC-SCP0131-004 | 조회 | 화면 열림 | 결과 없는 조건으로 조회 | txtItemId 에 없는 Model 값 | spdMain 0행. 안내 메시지 원문 확인 필요 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY`, SCP0131_GET_SALES_SITE_PRIORITY |
| TC-SCP0131-005 | 조회 | 화면 열림 | cboDivision 비우고 조회 | Division 빈값 | 조회 중단 여부와 메시지 원문 확인 필요 | FindButton, `SCP.SCP0131_GET_SALES_SITE_PRIORITY` |
| TC-SCP0131-006 | 조회 | Division 선택됨 | clbPlanGroup, clbSite 에서 2개씩 체크 뒤 조회 | Plan Group 2건, SCM Site 2건 | 체크한 CODE 조건으로 조회됨. SP 직접 실행 결과와 건수 일치 | FindData_Main:409/410/417, `SCP.SCP0131_GET_SALES_SITE_PRIORITY` |
| TC-SCP0131-007 | 조회 | Division 선택됨 | txtItemId 에 Model 여러 줄 입력 뒤 조회 | Model 2건 줄바꿈 입력 | 입력한 Model 행만 표시됨. 분할 처리는 SP STRING_SPLIT 확인 필요 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY`, SCP0131_GET_SALES_SITE_PRIORITY |
| TC-SCP0131-008 | 저장 | 조회 완료 | 행 추가 뒤 필수 7컬럼 입력, 저장 | DIVISION_ID, OPMZ_PLAN_GR_ID, ITEM_ID, SCM_SITE_ID, PRIO_RANK, FROM_YYYYMMDD, TO_YYYYMMDD | SCP_OPMZ_SALES_SITE_PRIORITY 에 1행 INSERT, SCM_SYS_LOG_BATCH 에 로그 1행. 저장 뒤 재조회로 새 행 표시됨 | SaveButton, `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, SCP0131_SAVE_SALES_SITE_PRIORITY |
| TC-SCP0131-009 | 저장 | 조회 결과 1행 이상 | PRIO_RANK 값 변경 뒤 저장 | Priority 1 → 2 | 해당 행 UPDATE, LAST_UPDATED_BY, LAST_UPDATE_DATE 갱신 여부 확인 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, SCP0131_SAVE_SALES_SITE_PRIORITY |
| TC-SCP0131-010 | 저장 | 조회 결과 1행 이상 | 행 삭제 표시 뒤 저장 | 삭제 표시 방식 확인 필요 | 해당 행 DELETE | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, SCP0131_SAVE_SALES_SITE_PRIORITY |
| TC-SCP0131-011 | 저장 | 조회 완료 | 행 입력 뒤 저장 | 임의 신규 행 1건 | 저장 전 `SCP.SCP0128_GET_SEARCH_INFO` 호출됨. 결과 사용처와 호출 순서 확인 필요 | GetSearchInfo:199, `SCP.SCP0128_GET_SEARCH_INFO`, SCP0128_GET_SEARCH_INFO |
| TC-SCP0131-012 | 저장 | 조회 완료 | 저장 완료 뒤 그리드 확인 | TC-SCP0131-008 결과 | 재조회 호출되어 시트 "Sales Site Priority" 가 갱신됨 | SaveData > FindData_Main:434, `SCP.SCP0131_GET_SALES_SITE_PRIORITY`, Sales Site Priority |
| TC-SCP0131-013 | 저장 | 조회 완료 | 필수 컬럼 빈 행 저장 | PRIO_RANK 빈값 | SP 오류 또는 화면 검증 메시지. 원문 확인 필요. 테이블 변경 0행 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, SCP0131_SAVE_SALES_SITE_PRIORITY |
| TC-SCP0131-014 | 저장 | 조회 완료 | 키가 같은 행 2건 입력 뒤 저장 | 7컬럼 값 같은 행 2건 | 오류 응답 처리, 메시지 원문 확인 필요. SCM_SYS_LOG_BATCH 기록 여부 확인 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0131-015 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 81 → 82 | clbPlanGroup, clbSite 목록 갱신 여부 확인 | ClbDivision_SelectedIndexChanged, RefreshPlanGroupByDivision:249, RefreshSiteByDivision:256 |
| TC-SCP0131-016 | 이벤트 | 화면 열림 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택값 대입됨 | btnItemId_Click:969 |
| TC-SCP0131-017 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 클릭 | 1행 OPMZ_PLAN_GR_ID 셀 | 872줄 GetCheckedListValue 처리 결과 확인 필요 | spdMain_CellClick |
| TC-SCP0131-018 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 더블클릭 | 1행 임의 셀 | 처리 결과 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0131-019 | 이벤트 | 조회 결과가 spdMain 높이 531px 보다 많음 | spdMain 세로 스크롤 | 스크롤 1페이지 | 처리 결과 확인 필요 | SpdMain_TopChange |
| TC-SCP0131-020 | 이벤트 | 행 추가 완료 | Plan Group 셀에 Plan Group 이름 붙여넣기 | dtPlanGroup NAME 1건 | 셀 값이 해당 CODE 로 바뀜 | SpdMain_ClipboardPasted:1062 |
| TC-SCP0131-021 | 이벤트 | 행 추가 완료 | Plan Group 셀에 없는 이름 붙여넣기 | dtPlanGroup 에 없는 문자열 | 처리 결과와 메시지 확인 필요 | SpdMain_ClipboardPasted:1062 |
| TC-SCP0131-022 | 그리드 | 조회조건 Plan Group 체크 1건 | 행 추가 | 없음 | 새 행 1건 생성. 512줄 체크 CODE 기본값 채움 여부 확인 | Insert_Row:512, Sales Site Priority |
| TC-SCP0131-023 | 그리드 | 조회 완료 | 수정 버튼 클릭 | 없음 | 편집 상태 전환 확인 필요 | EditButton:373, Sales Site Priority |
| TC-SCP0131-024 | division | division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 사용자 준비 | division별로 화면 열고 헤더 확인 | 14개 division | 각 division 14컬럼 표시. 컬럼 차이 0건 | Sales Site Priority, grid_effective.csv |
| TC-SCP0131-025 | 권한 | TB_FX_GroupMenuAuth 3행 그룹 사용자 준비 | 그룹별로 조회, 저장 실행 | 그룹 3개 | 그룹별 C/R/U/D 값대로 버튼 사용 가능 여부 일치. 값 확인 필요 | FindButton, SaveButton, `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY` |

- 주석 처리된 호출 0건. 해당 TC 없음
- 기대 메시지 원문, 저장 호출 순서는 AS-IS 실행으로 확정 필요

---

엔드포인트 4개, SP 3개, 컨트롤 12개, 시트 1개, 핸들러 7개를 필수 조건대로 세 문서에 넣었습니다. 단위테스트는 25건이고 근거 열에 위 이름을 원문대로 적었습니다. 주석 처리된 호출은 0건이라 따로 반영할 것이 없습니다.

Fact Pack에 없는 아래 항목은 지어내지 않고 '확인 필요'로 두었습니다.
- 저장 때 3개 호출의 실행 순서
- 미추출 핸들러 3개의 본문: SpdMain_TopChange, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged
- 컬럼 순서, 너비, 편집 여부
- 메시지 원문
- 권한 C/R/U/D 값

조회조건 배치 순서는 Designer 선언 순서로 적었고, 그리드 컬럼 순서는 1차 분석서 web_components.md의 순서를 따랐습니다. 두 순서 모두 실제 화면과 맞는지 확인 필요로 표시했습니다.

파일로 저장하지 않았고 문장 규칙 검사기 doc_style.py도 돌리지 않았습니다. 그래서 문장 규칙 통과 여부는 미확인입니다.
