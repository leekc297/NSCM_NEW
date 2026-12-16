# SCP0124 Plan Group Dashboard 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0124-001 | 초기화 | SCP0124 메뉴 권한 있음 | 화면 연다 | 없음 | cboCompleted 후보 콤보에 Y/N 목록 표시됨. 대상 컨트롤 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0124-002 | 초기화 | TC-001 완료 | spdMain 시트 확인 | 없음 | 시트 1개 Plan Group Dashboard 생성, 헤더 1행 | Plan Group Dashboard, Form_Load |
| TC-SCP0124-003 | 그리드 | TC-002 완료 | spdMain 헤더 13개 확인 | 없음 | Completed, Div., FP Target Y/N, Update time, Update User, Actv CD, Progress Status, Plan Group ID, Plan Group, Plan ID, Process CD, Owner, Plan Date 표시됨 | Plan Group Dashboard |
| TC-SCP0124-004 | 그리드 | TC-002 완료 | spdMain 헤더 스타일 확인 | 없음 | NoteIndicatorColor Red, 정렬 General 적용됨 | Plan Group Dashboard (Designer.cs:376~379) |
| TC-SCP0124-005 | division | division 14개 사용자 계정 준비 | division 별로 화면 열고 spdMain 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 13개 같음 | Plan Group Dashboard |
| TC-SCP0124-006 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | Division 값 1건 | ClbDivision_SelectedIndexChanged 실행됨. clbPlant, cboPlanGroup 목록 변경 여부는 핸들러 본문 확인 후 확정 | ClbDivision_SelectedIndexChanged |
| TC-SCP0124-007 | 이벤트 | cboPlanGroup 목록 있음 | cboPlanGroup 값 변경 | Plan Group 값 1건 | CboPlanGroup_SelectedIndexChanged 실행됨. 처리 결과는 핸들러 본문 확인 후 확정 | CboPlanGroup_SelectedIndexChanged |
| TC-SCP0124-008 | 조회 | GetSearchInfo:187 진입점 확인 완료 | 진입점 동작 실행 | Division 값 1건 | SP SCP0121_GET_SEARCH_INFO 결과 반환. 반영 컨트롤 확인 필요 | `SCP.SCP0121_GET_SEARCH_INFO`, SCP0121_GET_SEARCH_INFO |
| TC-SCP0124-009 | 조회 | dtProcessCdAll:46 사용처 확인 완료 | 사용처 동작 실행 | LookupCommon 코드 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL 목록 반환 | `biz:CommonData.CommonDataList` |
| TC-SCP0124-010 | 조회 | 데이터 있는 기간 준비 | dCalendar, clbPlant, cboPlanGroup, cboCompleted 입력 후 조회 | Period 기간, Plant 1건 이상 | spdMain 시트 Plan Group Dashboard 에 결과 행 표시됨 | FindData_Main, `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD`, SCP0124_GET_PLAN_GROUP_DASHBOARD, Plan Group Dashboard |
| TC-SCP0124-011 | 조회 | TC-001 완료 | clbPlant 2건 이상 체크 후 조회 | Plant 2건 | 체크 값 CODE 연결 문자열이 SP 파라미터로 전달됨. 파라미터 이름 확인 필요 | FindData_Main, `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` |
| TC-SCP0124-012 | 조회 | TC-001 완료 | dCalendar 비우고 조회 | Period 없음 | 조회 막힘. 메시지 원문 확인 필요 | FindData_Main, `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` |
| TC-SCP0124-013 | 조회 | 데이터 없는 기간 준비 | dCalendar 입력 후 조회 | 데이터 없는 Period | spdMain 0행 표시, 오류 없음 | `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD`, Plan Group Dashboard |
| TC-SCP0124-014 | 조회 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 오류 응답 상태 준비 | 조회 | Period 기간 | 오류 메시지 표시. 메시지 원문 확인 필요 | `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD`, SCP0124_GET_PLAN_GROUP_DASHBOARD |
| TC-SCP0124-015 | 권한 | TB_FX_GroupMenuAuth 3행 그룹 계정 준비 | 그룹별로 화면 열기 | 그룹 3개 | 조회 버튼 사용 가능, 저장, 삭제 버튼 없음. 그룹별 값 확인 필요 | FindData_Main |

TC 구성: 이벤트 핸들러 3개(Form_Load, ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged), 엔드포인트 4개, 시트 1개(Plan Group Dashboard)를 근거 열에 1건 이상씩 넣음. 주석 처리 호출 0건이라 해당 TC 없음.

---

Fact Pack 근거로 업무분석서, 화면설계서, 단위테스트 3개 문서를 썼습니다. 핸들러 2개(ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged)의 본문, 두 SP 의 본문과 파라미터, 권한 3행의 값은 Fact Pack 에 없습니다. 문서에는 '확인 필요'로 적었습니다.

진입점이 연결되지 않은 엔드포인트가 2개 있습니다. `SCP.SCP0121_GET_SEARCH_INFO`, `biz:CommonData.CommonDataList` 입니다. 엔드포인트마다 테스트를 1건 이상 두라는 조건이 있어 TC-008, TC-009 를 만들었습니다. 사전조건은 "진입점 확인 완료"로 두었습니다.

문서는 응답 본문으로만 출력했습니다. 파일 저장과 문장 규칙 검사(`tools/Docs/doc_style.py`)는 실행하지 않았습니다.
